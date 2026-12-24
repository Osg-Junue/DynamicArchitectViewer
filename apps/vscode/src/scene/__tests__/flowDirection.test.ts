import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';
import { turnsToNextRow } from '../../layout/__tests__/arrows';
import { leadsAstray } from '../../layout/flow/judge';
import { ABOVE, BELOW, LEFT, NH, NW, RIGHT } from '../../layout/flow/params';
import {
  buildModel,
  computeFlowLayout,
  DEFAULT_FLOW_PARAMS,
  Engine,
  type FlowLayoutStats,
  type FlowParams,
  loopClosers,
} from '../../layout/flow2d';
import type { Layout, Rect } from '../../layout/metrics';

/**
 * The rule of the arrows (docs/layout/rules.md): `-->` moves the work on and leads to the right,
 * down to either side, or up on its way to the right; `<--` is a response and runs back; `<->` is a request and
 * its answer in one, and may run either way.
 */

const PITCH = NW + DEFAULT_FLOW_PARAMS.gapFlowX;

const docOf = (text: string) => {
  const { document, diagnostics } = parse(text);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return document;
};
const laidOut = (text: string, params: Partial<FlowParams> = {}) => {
  const document = docOf(text);
  const stats: FlowLayoutStats = {};
  const layout = computeFlowLayout(document, params, stats);
  return { document, layout, stats };
};
const rect = (layout: Layout, id: string): Rect => {
  const r = layout.nodes[id] ?? layout.groups[id];
  if (!r) throw new Error(`nothing drawn for ${id}`);
  return r;
};
/** The lines of work of a diagram, as its picture draws them. */
const work = (document: ReturnType<typeof docOf>, layout: Layout) => {
  const m = buildModel(document, DEFAULT_FLOW_PARAMS);
  return m.edges
    .filter((e) => e.kind === 0 && e.work)
    .map((e) => ({
      line: `${m.ids[e.u]} --> ${m.ids[e.v]}`,
      u: m.ids[e.u] as string,
      v: m.ids[e.v] as string,
      from: rect(layout, m.ids[e.u] as string),
      to: rect(layout, m.ids[e.v] as string),
      nodes: !m.isGroup[e.u] && !m.isGroup[e.v],
    }));
};
const astray = (document: ReturnType<typeof docOf>, layout: Layout): string[] =>
  work(document, layout)
    .filter(
      (l) => leadsAstray(l.from, l.to, l.nodes) && !turnsToNextRow(document, layout, l.u, l.v),
    )
    .map((l) => l.line);

const EXAMPLES = resolve(__dirname, '../../../../../examples');
const FIXTURES = resolve(__dirname, 'fixtures');
const diagrams = [EXAMPLES, FIXTURES].flatMap((dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.dav'))
    .sort()
    .map((f) => [f, readFileSync(resolve(dir, f), 'utf8')] as const),
);

describe('a line written -->', () => {
  it.each(diagrams)(
    '%s: none leads to the left without leading down, or straight up',
    (_, text) => {
      const { document, layout, stats } = laidOut(text);
      expect(astray(document, layout)).toEqual([]);
      expect(stats.astray).toBe(0);
      // One that leads up ends a pitch or more to the right of its start.
      for (const { line, from, to, nodes } of work(document, layout))
        if (nodes && to.y < from.y - NH)
          expect(to.x + to.width / 2 - from.x - from.width / 2, line).toBeGreaterThanOrEqual(PITCH);
    },
  );

  it('is held to it by the rule: without it some would lead astray', () => {
    const without = diagrams.filter(([, text]) => {
      const { document, layout } = laidOut(text, { ahead: 0 });
      return astray(document, layout).length > 0;
    });
    expect(without.length).toBeGreaterThan(2);
  }, 75_000);

  it('is looked for harder where every picture still breaks it', () => {
    // With the rule left out of the costs, and no last moves, some pictures break it: they are put
    // right from the starts that hold to it harder (`FlowParams.strict`).
    const lax: Partial<FlowParams> = { aheadFix: 0, aheadPer: 0, starts: [], settle: 0, shake: 0 };
    const broken = (more: Partial<FlowParams>) =>
      diagrams.map(([, text]) => laidOut(text, { ...lax, ...more }).stats.astray);
    expect(broken({ strict: [] }).filter((n) => n !== 0).length).toBeGreaterThan(1);
    expect(broken({}).filter((n) => n !== 0)).toEqual([]);
  }, 60_000);

  it('keeps the way it is first written where the steps write it both ways', () => {
    const { document, layout } = laidOut(`
node a
node b
node c
step "Go" {
  animate a --> b
  animate b --> c
}
step "Retry" {
  animate c --> b
  animate b --> a
}
`);
    expect(astray(document, layout)).toEqual([]);
    expect(rect(layout, 'a').x).toBeLessThan(rect(layout, 'b').x);
    expect(rect(layout, 'b').x).toBeLessThan(rect(layout, 'c').x);
  });

  it('turns from the end of a row to the start of the next in a folded line', () => {
    const ids = Array.from({ length: 16 }, (_, i) => `n${i}`);
    const { layout, stats } = laidOut(
      [
        ...ids.map((id) => `node ${id}`),
        'step "Run" {',
        ...ids.slice(1).map((id, i) => `  animate ${ids[i]} --> ${id}`),
        '}',
      ].join('\n'),
    );
    // folded into rows, and the one line that turns is no line astray
    expect(new Set(ids.map((id) => rect(layout, id).y)).size).toBe(2);
    expect(stats.astray).toBe(0);
  });
});

describe('which connections set the order', () => {
  it('reads the lines of work before the round trips, whichever step they are written in', () => {
    // Read in the order of the steps, the round trip would set a before b, and c --> a close a loop.
    const { document, layout } = laidOut(`
node a
node b
node c
step "Ask" {
  animate a <-> b
}
step "Work" {
  animate b --> c
  animate c --> a
}
`);
    expect(loopClosers(document)).toEqual([]);
    expect(astray(document, layout)).toEqual([]);
    expect(rect(layout, 'b').x).toBeLessThan(rect(layout, 'a').x);
  });

  it('takes a pair written <-> in one step and --> in another as a round trip', () => {
    const m = buildModel(
      docOf(`
node a
node b
node c
step "S" {
  animate a --> b
  animate b <-> a
  animate b --> c
}
`),
      DEFAULT_FLOW_PARAMS,
    );
    expect(m.edges.map((e) => [m.ids[e.u], m.ids[e.v], e.kind, e.work])).toEqual([
      ['a', 'b', 0, false],
      ['b', 'c', 0, true],
    ]);
  });

  /** The lines as the layout reads them: from, to, kind, and whether held to the rule of the arrows. */
  const read = (text: string) => {
    const m = buildModel(docOf(text), DEFAULT_FLOW_PARAMS);
    return m.edges.map((e) => [m.ids[e.u], m.ids[e.v], e.kind, e.work]);
  };
  const closers = (text: string) => loopClosers(docOf(text)).map((l) => `${l.from} --> ${l.to}`);

  it('reads the --> of such a pair in its place among the lines of work', () => {
    // A pipeline, and in its last step a pull back along one of its lines, with a way back to the
    // start. Were the pair left to the round trips, `registry --> deployer` would be out of the
    // order when `chat --> dev` is read: that line would close no loop, the deployer would stand
    // before the developer, and the flow would turn round.
    const text = `
node dev
node repo
node build
node registry
node deployer
node prod
node chat
step "Build" {
  animate dev --> repo
  animate repo --> build
  animate build --> registry
}
step "Deploy" {
  animate registry --> deployer
  animate deployer --> prod
}
step "Roll back" {
  animate deployer <-> registry
  animate deployer --> prod
  animate deployer --> chat
  animate chat --> dev
}
`;
    // still a round trip, held to no arrow, from the registry to the deployer
    expect(read(text)).toContainEqual(['registry', 'deployer', 0, false]);
    expect(closers(text)).toEqual(['chat --> dev']);
    const { document, layout } = laidOut(text);
    expect(astray(document, layout)).toEqual([]);
    const across = ['dev', 'repo', 'build', 'registry', 'deployer', 'prod'].map(
      (id) => rect(layout, id).x,
    );
    expect(across).toEqual([...across].sort((a, b) => a - b));
    expect(new Set(across).size).toBe(6);
  });

  it('reads it so whichever of the two is written first', () => {
    const text = `
node user
node api
node db
node mail
step "Read" {
  animate api <-> db
}
step "Write" {
  animate user --> api
  animate api --> db
  animate db --> mail
  animate mail --> user
}
`;
    expect(read(text)).toContainEqual(['api', 'db', 0, false]);
    expect(closers(text)).toEqual(['mail --> user']);
    const { layout } = laidOut(text);
    const across = ['user', 'api', 'db', 'mail'].map((id) => rect(layout, id).x);
    expect(across).toEqual([...across].sort((a, b) => a - b));
  });

  it('gives a --> no say where it only runs against the <-> its pair is first written with', () => {
    // The app asks the API first; the push that the API sends later runs back along that line, and
    // does not set the API before the app.
    const text = `
node user
node app
node api
node db
step "Ask" {
  animate user --> app
  animate app <-> api
  animate api <-> db
}
step "Push" {
  animate api --> app
  animate app --> user
}
`;
    expect(read(text)).toEqual([
      ['user', 'app', 0, true],
      ['app', 'api', 0, false],
      ['api', 'db', 0, false],
    ]);
    const { layout } = laidOut(text);
    const across = ['user', 'app', 'api', 'db'].map((id) => rect(layout, id).x);
    expect(across).toEqual([...across].sort((a, b) => a - b));
  });

  it('lets the --> of such a pair close no loop', () => {
    const text = `
node a
node b
node c
step "Go" {
  animate a --> b
  animate b --> c
}
step "Check" {
  animate a <-> c
  animate c --> a
}
`;
    expect(read(text)).toEqual([
      ['a', 'b', 0, true],
      ['b', 'c', 0, true],
      ['a', 'c', 0, false],
    ]);
    expect(closers(text)).toEqual([]);
  });
});

describe('what a line pays for its direction', () => {
  const m = buildModel(
    docOf(`
node a
node b
node c
node d
node e
step "S" {
  animate a --> b
  animate b <-> c
  animate c <-- d
  static d ..> e
}
`),
    DEFAULT_FLOW_PARAMS,
  );
  const cost = (from: string, to: string, dx: number, dy: number, r: number, ahead = 1) => {
    const eng = new Engine(m, { ...DEFAULT_FLOW_PARAMS, ahead });
    const ei = m.edges.findIndex((e) => m.ids[e.u] === from && m.ids[e.v] === to);
    expect(ei).toBeGreaterThanOrEqual(0);
    return eng.directionCost(ei, dx, dy, r);
  };
  const down = NH + DEFAULT_FLOW_PARAMS.gapFlowY;

  it('is nothing to the right or down', () => {
    for (const [a, b] of [['a', 'b'] as const, ['b', 'c'] as const, ['c', 'd'] as const]) {
      expect(cost(a, b, PITCH, 0, LEFT)).toBe(0);
      expect(cost(a, b, 0, down, ABOVE)).toBe(0);
    }
  });

  it('is most for a line of work to the left or straight up, and little up to the right', () => {
    expect(cost('a', 'b', -PITCH, 0, RIGHT)).toBe(205);
    expect(cost('a', 'b', 0, -down, BELOW)).toBe(205);
    expect(cost('a', 'b', PITCH, -down, BELOW)).toBe(4);
    // down to the left it keeps the rule, and pays for its direction only
    expect(cost('a', 'b', -PITCH, down, ABOVE)).toBe(11);
    // a static line pays a fifth of it
    expect(cost('d', 'e', -PITCH, 0, RIGHT)).toBe(41);
  });

  it('is nothing for a round trip, whichever way it runs', () => {
    expect(cost('b', 'c', -PITCH, 0, RIGHT)).toBe(0);
    expect(cost('b', 'c', 0, -down, BELOW)).toBe(0);
  });

  it('is the same for all lines of the flow without the rule', () => {
    expect(cost('a', 'b', -PITCH, 0, RIGHT, 0)).toBe(11);
    expect(cost('b', 'c', -PITCH, 0, RIGHT, 0)).toBe(11);
  });
});

describe('a line between two nodes', () => {
  const at = (x: number, y: number): Rect => ({ x, y, width: NW, height: NH });
  const from = at(500, 500);

  it('may lead down to either side, but neither level nor up to the left, nor straight up', () => {
    expect(leadsAstray(from, at(200, 800), true)).toBe(false);
    expect(leadsAstray(from, at(500, 800), true)).toBe(false);
    expect(leadsAstray(from, at(800, 800), true)).toBe(false);
    expect(leadsAstray(from, at(200, 500), true)).toBe(true);
    expect(leadsAstray(from, at(200, 200), true)).toBe(true);
    expect(leadsAstray(from, at(500, 200), true)).toBe(true);
    expect(leadsAstray(from, at(800, 200), true)).toBe(false);
  });
});

describe('a line with a group at an end', () => {
  const box = (x: number, y: number, width: number, height: number): Rect => ({
    x,
    y,
    width,
    height,
  });
  const node = box(500, 500, NW, NH);

  it('leads astray where the group stands wholly to the left and not below, or wholly above and not further right', () => {
    expect(leadsAstray(node, box(100, 400, 300, 400), false)).toBe(true);
    expect(leadsAstray(node, box(100, 700, 300, 400), false)).toBe(false);
    expect(leadsAstray(node, box(450, 100, 400, 300), false)).toBe(true);
    expect(leadsAstray(node, box(700, 100, 400, 300), false)).toBe(false);
    // beside it, under it, or reaching round it
    expect(leadsAstray(node, box(700, 400, 300, 400), false)).toBe(false);
    expect(leadsAstray(node, box(100, 700, 900, 300), false)).toBe(false);
    expect(leadsAstray(node, box(100, 400, 600, 400), false)).toBe(false);
  });
});

describe('the pictures a diagram is chosen from', () => {
  const large = diagrams.find(([f]) => f === '04-event-bus.dav')?.[1] as string;

  it('include arrangements found without the rule, of which those that keep the rules best are drawn', () => {
    const { stats } = laidOut(large, { settle: 0 });
    expect(stats.settled?.from).toBeGreaterThan(3);
    // the first as it was arranged, and others
    expect(stats.judged?.length).toBeGreaterThan(2);
    expect(stats.judged?.some((t) => t.taken)).toBe(true);
  });

  it('are the same with every kept cost worked out again', () => {
    const document = docOf(large);
    expect(computeFlowLayout(document, {}, undefined, { verifyCaches: true })).toEqual(
      computeFlowLayout(document),
    );
  });
});
