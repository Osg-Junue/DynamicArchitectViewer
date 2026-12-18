import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, stationRect } from '../../layout';
import { nodeInk } from '../areas';
import { resolveView } from '../index';
import { LARGE_DIAGRAMS, readExample } from './helpers';
import { countDefects, type Quality, qualityOf } from './quality';

describe('how readable a diagram is in v2', () => {
  /**
   * What no picture may have. Other numbers, such as crossings, bends or the width to height of a
   * picture, are not held to fixed values: a change to the layout is judged by looking at what it
   * draws, with tools/layout-eval (docs/maintainers/layout-evaluation.md).
   */
  const MAX_ASPECT = 6.5;

  const examples = readdirSync(resolve(__dirname, '../../../../../examples')).sort();
  const diagrams = [
    ...examples.map((file) => [file, readExample(file)] as const),
    ...LARGE_DIAGRAMS,
  ];

  it.each(diagrams)('%s: draws none of the defects', (_, dsl) => {
    const now: Quality = qualityOf(dsl);
    expect(now.overlappingStations, 'stations that overlap').toBe(0);
    expect(now.railsOverStations, 'rails over a station that is not one of their ends').toBe(0);
    expect(now.railsOverNames, 'rails over the name of a node').toBe(0);
    expect(now.coveredLabels, 'overview labels written over something').toBe(0);
    expect(now.stepCalloutCollisions, 'overlapping callouts in a step phase').toBe(0);
    expect(now.stepCoveredLabels, 'step static labels covered by rails or labels').toBe(0);
    expect(now.aspect, 'width to height maximum (a ribbon)').toBeLessThanOrEqual(MAX_ASPECT);
    expect(now.flowCrossings).toBeLessThanOrEqual(now.crossings);
    expect(now.flowWinding).toBeLessThanOrEqual(now.winding);
  });

  it('counts a rail over a station, and one over a name, as defects', () => {
    const { document } = parse(
      'node a "A"\nnode b "Billing service"\nnode c "C"\nstep "S" {\n  animate a --> c : "Go"\n}\n',
    );
    const view = resolveView(document, computeLayout(document), null);
    const edge = view.edges.find((e) => e.from === 'a' && e.to === 'c');
    const [a, b, c] = ['a', 'b', 'c'].map((id) => view.nodes.find((n) => n.id === id));
    if (!edge || !a || !b || !c) throw new Error('the diagram was not laid out');
    const mid = (r: { x: number; y: number; width: number; height: number }) => ({
      x: r.x + r.width / 2,
      y: r.y + r.height / 2,
    });
    const [sa, sb, sc] = [a, b, c].map((n) => mid(stationRect(n.rect, n.icon)));
    const name = nodeInk(b)[1];
    if (!sa || !sb || !sc || !name) throw new Error('no station or name');
    // through the middle of the station of b, which is not one of its ends
    const through = countDefects(view, [
      {
        edge,
        stretches: [
          [sa, sb],
          [sb, sc],
        ],
        role: 'flow',
      },
    ]);
    // and straight across the name of b, below its station
    const y = name.y + name.height / 2;
    const overName = countDefects(view, [
      {
        edge,
        stretches: [
          [
            { x: name.x - 20, y },
            { x: name.x + name.width + 20, y },
          ],
        ],
        role: 'flow',
      },
    ]);
    expect(through.railsOverStations).toBeGreaterThanOrEqual(1);
    expect(overName.railsOverNames).toBe(1);
    expect(overName.railsOverStations).toBe(0);
  });

  it('draws none of the large diagrams taller than wide', () => {
    for (const [id, dsl] of LARGE_DIAGRAMS) expect(qualityOf(dsl).aspect, id).toBeGreaterThan(1);
  }, 60_000);

  it('leaves a line that closes a loop out of flowForward, and static lines out of flowCrossings', () => {
    const dsl = `
group g1 "Upstream" {
  node a "A"
  node b "B"
}
group g2 "Midstream" {
  node c "C"
  node d "D"
}
group g3 "Downstream" {
  node e "E"
  node f "F"
}
step "Forward" {
  static a ..> f : "Telemetry"
  static b ..> e : "Config"
  animate a --> c : "Req 1"
  animate b --> d : "Req 2" [parallel: true]
  animate c --> e : "Next 1"
  animate d --> f : "Next 2" [parallel: true]
  animate e --> a : "Callback"
}
`;
    const q = qualityOf(dsl);
    // The callback runs back to the start, against the reading, and does not count.
    expect(q.flowForward).toBe(1);
    expect(q.forward).toBe(1);
    // The two static lines cross each other; no line of the flow crosses another.
    expect(q.flowCrossings).toBe(0);
    expect(q.stepCoveredLabels).toBe(0);
    expect(q.coveredLabels).toBe(0);
  });

  it('allows sequential callouts on the same rail without flagging phase collisions', () => {
    const dsl = `
node a "A"
node b "B"
step "Ping-Pong" {
  animate a --> b : "Send" [desc: "First phase message"]
  animate b --> a : "Reply" [desc: "Second phase reply"]
}
`;
    const q = qualityOf(dsl);
    expect(q.stepCalloutCollisions).toBe(0);
    expect(q.flowForward).toBe(1);
  });

  it('does not count a straddling shared-trunk inter-zone Y-fork as misalignment jogs', () => {
    const dsl = `
group left "Left" {
  node hub "Hub"
}
group right "Right" {
  node up "Up"
  node down "Down"
}
step "Fork" {
  animate hub --> up : "Upper"
  animate hub --> down : "Lower" [parallel: true]
}
`;
    const q = qualityOf(dsl);
    expect(q.jogs).toBe(0);
    expect(q.sharedCrossings).toBe(0);
  });
});
