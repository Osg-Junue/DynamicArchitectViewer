import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Layout, rectContains } from '../../layout';
import { railBox } from '../geometry';
import {
  automaticPoses,
  calmFrame,
  calmMove,
  followFrame,
  framePose,
  packetsOnScreen,
  placesFrame,
  type ResolvedView,
  resolveView,
  stepFrame,
  stillDiagramFrame,
  visibleWorld,
  wholeDiagramFrame,
} from '../index';
import { badgeArea, edgeLabelArea } from '../rails';
import { readExample } from './helpers';

const CANVAS = { width: 960, height: 540 };

function stepOf(dsl: string, index: number): { layout: Layout; view: ResolvedView } {
  const { document } = parse(dsl);
  const layout = computeLayout(document);
  return { layout, view: resolveView(document, layout, index) };
}

function need<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new Error(`no ${what}`);
  return value;
}

/** Ten nodes in a row; the second step plays at one end, at both ends at once, then mid-row. */
const ROW_OF_TEN = `title "Row"
node a1 "One"
node a2 "Two"
node a3 "Three"
node a4 "Four"
node a5 "Five"
node a6 "Six"
node a7 "Seven"
node a8 "Eight"
node a9 "Nine"
node a10 "Ten"
step "Chain" {
  static a1 --> a2
  static a2 --> a3
  static a3 --> a4
  static a4 --> a5
  static a5 --> a6
  static a6 --> a7
  static a7 --> a8
  static a8 --> a9
  static a9 --> a10
}
step "Ends far apart, then close" {
  animate a1 --> a2
  animate a1 --> a2
  animate a9 --> a10 [parallel: true]
  animate a5 --> a6
}
`;

/** A node outside any zone sends into a zone wider than the room kept around it. */
const INTO_A_ZONE = `title "Into a zone"
node a "Outside"
group z "Zone" {
  node b "B"
  node c "C"
  node d "D"
}
step "In" {
  animate a --> b
  animate b --> c
  animate c --> d
}
`;

/** Six nodes in one zone; its frame can be read, though not by much. */
const LONG_ZONE = `title "Long zone"
group z "Zone" {
  node n1 "One"
  node n2 "Two"
  node n3 "Three"
  node n4 "Four"
  node n5 "Five"
  node n6 "Six"
}
step "Along" {
  static n1 --> n2
  static n2 --> n3
  animate n3 --> n4
  static n4 --> n5
  static n5 --> n6
}
`;

describe('the calm camera', () => {
  it('closes in again on a phase it holds too small to read, once that phase can be read', () => {
    const { layout, view } = stepOf(ROW_OF_TEN, 1);
    const mid = need(view.phases[2], 'third phase');
    const poses = automaticPoses(CANVAS, layout, view);
    const wide = need(poses[1], 'second pose');

    // Both ends of the row at once are only shown small, and the next phase lies within that view.
    expect(wide.zoom).toBeLessThan(0.6);
    expect(packetsOnScreen(layout, mid, visibleWorld(CANVAS, wide))).toBe(true);
    const own = framePose(CANVAS, need(calmFrame(CANVAS, layout, mid), 'frame'));
    expect(own.zoom).toBeGreaterThanOrEqual(0.6);
    // The camera does not stay out there: it moves to that phase's own frame.
    expect(poses[2]).toEqual(own);
    view.phases.forEach((packets, i) => {
      const pose = need(poses[i], 'pose');
      expect(packetsOnScreen(layout, packets, visibleWorld(CANVAS, pose))).toBe(true);
    });
  });

  it('closes in only where it shows the phase clearly larger', () => {
    const { layout, view } = stepOf(LONG_ZONE, 0);
    const packets = need(view.phases[0], 'phase');
    const frame = need(calmFrame(CANVAS, layout, packets), 'frame');
    const own = framePose(CANVAS, frame).zoom;
    expect(own).toBeGreaterThanOrEqual(0.6);
    expect(own).toBeLessThan(0.7);
    const heldAt = (zoom: number) => framePose(CANVAS, { rect: frame.rect, maxZoom: zoom });

    // From 58%, the phase's own frame would show it only a tenth larger: the camera stays.
    expect(packetsOnScreen(layout, packets, visibleWorld(CANVAS, heldAt(0.58)))).toBe(true);
    expect(calmMove(CANVAS, layout, packets, heldAt(0.58))).toBeNull();
    // From a quarter smaller than that frame, it closes in.
    expect(calmMove(CANVAS, layout, packets, heldAt(own / 1.25))).toEqual(frame);
  });

  it('stays while a phase is on screen and large enough to read', () => {
    const { layout, view } = stepOf(INTO_A_ZONE, 0);
    const poses = automaticPoses(CANVAS, layout, view);
    const first = need(poses[0], 'pose');
    expect(first.zoom).toBeGreaterThanOrEqual(0.6);
    expect(poses[1]).toBe(first);
    expect(poses[2]).toBe(first);
    expect(calmMove(CANVAS, layout, need(view.phases[1], 'phase'), first)).toBeNull();
  });

  it('frames an end outside every zone along with the zone at the other end', () => {
    const { layout, view } = stepOf(INTO_A_ZONE, 0);
    const packets = need(view.phases[0], 'phase');
    expect(packets.map((p) => [p.from, p.fromZone ?? null, p.toZone])).toEqual([['a', null, 'z']]);
    const frame = need(calmFrame(CANVAS, layout, packets), 'frame');
    const world = visibleWorld(CANVAS, framePose(CANVAS, frame));
    expect(rectContains(world, need(layout.nodes.a, 'node a'))).toBe(true);
    expect(packetsOnScreen(layout, packets, world)).toBe(true);
    // From a view of the zone alone, which leaves the outside end off screen, it moves there.
    const zone = framePose(CANVAS, { rect: need(layout.groups.z, 'zone'), maxZoom: 1.25 });
    expect(packetsOnScreen(layout, packets, visibleWorld(CANVAS, zone))).toBe(false);
    expect(calmMove(CANVAS, layout, packets, zone)).toEqual(frame);
  });
});

describe('the whole-diagram frame', () => {
  it('holds the label of a self-loop at the rim of a step that plays', () => {
    const { layout, view } = stepOf(
      `title "frame"
node a "Client"
node b "Gateway"
node c "Orders"
node d "Queue"
node worker "Worker"
step "Run" {
  animate a --> b
  animate b --> c
  animate c --> d
  animate d --> worker
  static worker --> worker : "retry with backoff, at most five times"
}
`,
      0,
    );
    expect(view.phases.length).toBeGreaterThan(0);
    const loop = need(
      view.edges.find((e) => e.from === 'worker' && e.to === 'worker'),
      'self-loop',
    );
    const label = edgeLabelArea(need(loop.label, 'label'), need(loop.labelAt, 'label spot'));
    const whole = wholeDiagramFrame(layout, view).rect;
    expect(rectContains(whole, label)).toBe(true);
    expect(rectContains(whole, railBox(loop.path))).toBe(true);
    // Whatever the still picture of the step frames, the whole frame holds too.
    expect(rectContains(whole, stillDiagramFrame(layout, view).rect)).toBe(true);
  });
});

describe('the frame of a step', () => {
  it('holds the badge of a node it is about, moved aside', () => {
    // Example 01: the badge of the standby database stands left of the rail into its top.
    const dsl = `${readExample('01-infra-ha-failover.dav')}
step "Standby" {
  focus db_sby
  state db_sby [badge: "VERY LONG CRITICAL BADGE"]
}
`;
    const { document } = parse(dsl);
    const { layout, view } = stepOf(dsl, document.steps.length - 1);
    const node = need(
      view.nodes.find((n) => n.id === 'db_sby'),
      'db_sby',
    );
    expect(node.badgeBeside).toBeDefined();
    const [badge] = badgeArea(node);
    expect(rectContains(stepFrame(CANVAS, layout, view).rect, need(badge, 'badge'))).toBe(true);
  });

  it('holds the rails the step draws and their labels, and the camera a playing rail', () => {
    const { layout, view } = stepOf(
      `title "frame"
node a "Client"
node b "Gateway"
step "Run" {
  animate a --> b : "call"
  static b --> a : "audit trail of every call, kept"
}
`,
      0,
    );
    const a = need(layout.nodes.a, 'a');
    const b = need(layout.nodes.b, 'b');
    // A rail from a to b that runs far round other boxes, above and to the left.
    const far = { x: Math.min(a.x, b.x) - 2000, y: Math.min(a.y, b.y) - 1200 };
    const from = { x: a.x + a.width / 2, y: a.y };
    const to = { x: b.x + b.width / 2, y: b.y };
    const detour = {
      points: [
        from,
        { x: from.x, y: far.y },
        far,
        { x: far.x, y: to.y - 40 },
        { x: to.x, y: to.y - 40 },
        to,
      ],
    };
    const edge = need(view.edges[0], 'edge');
    const drawn = { ...view, edges: [{ ...edge, path: detour }, ...view.edges.slice(1)] };
    const frame = stepFrame(CANVAS, layout, drawn).rect;
    expect(rectContains(frame, railBox(detour))).toBe(true);
    for (const e of drawn.edges) {
      if (e.label && e.labelAt)
        expect(rectContains(frame, edgeLabelArea(e.label, e.labelAt))).toBe(true);
    }
    // While the step plays: both nodes on screen, the packet's rail far off it.
    const packet = { ...need(view.phases[0]?.[0], 'packet'), path: detour };
    const ends = {
      x: Math.min(a.x, b.x) - 100,
      y: Math.min(a.y, b.y) - 100,
      width: Math.max(a.x + a.width, b.x + b.width) - Math.min(a.x, b.x) + 200,
      height: Math.max(a.y + a.height, b.y + b.height) - Math.min(a.y, b.y) + 200,
    };
    const held = framePose(CANVAS, { rect: ends, maxZoom: 1 });
    expect(packetsOnScreen(layout, [packet], visibleWorld(CANVAS, held))).toBe(false);
  });
});

describe('a layout that has been through a structured clone or JSON', () => {
  // Such a layout is made of plain objects again, where `nodes[id]` finds what every object has
  // for an ID the record does not hold: a group named `constructor`, looked for among the nodes.
  const dsl = `
group constructor "Edge" {
  node toString "Gateway"
  node valueOf "Service"
}
group hasOwnProperty "Data" {
  node __proto__ "Primary"
  node isPrototypeOf "Replica"
}
node toLocaleString "User" [icon: user]

step "Groups as ends" {
  animate toLocaleString --> toString : "call"
  animate toString --> valueOf : "forward"
  animate constructor --> hasOwnProperty : "sync"
  animate hasOwnProperty --> hasOwnProperty : "compact"
  static valueOf ..> __proto__ : "replicate"
  animate __proto__ --> isPrototypeOf : "copy"
}
`;
  const canvas = { width: 900, height: 600 };

  it('frames packets between groups named after what every object has as a bare layout does', () => {
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const bare = computeLayout(document);
    const frames = (layout: Layout) => {
      const view = resolveView(document, layout, 0);
      return JSON.stringify([
        placesFrame(layout, view),
        view.phases.map((packets) => [
          followFrame(layout, packets),
          calmFrame(canvas, layout, packets),
          packetsOnScreen(layout, packets, { x: 0, y: 0, width: 4000, height: 4000 }),
        ]),
        automaticPoses(canvas, layout, view),
      ]);
    };
    const expected = frames(bare);
    // JSON writes NaN as null: every frame of the bare layout is made of numbers.
    expect(expected).not.toContain('null');
    for (const copy of [structuredClone(bare), JSON.parse(JSON.stringify(bare)) as Layout]) {
      expect(Object.getPrototypeOf(copy.nodes)).not.toBeNull();
      expect(frames(copy)).toBe(expected);
    }
  });
});
