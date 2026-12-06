import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Layout } from '../../layout';
import { buildModel } from '../../layout/flow/model';
import { DEFAULT_FLOW_PARAMS } from '../../layout/flow/params';
import { polishOrder } from '../../layout/flow/polish';
import { computeFlowLayout, flowLines } from '../../layout/flow2d';
import {
  type RouteEdge,
  type RouteNode,
  routeEdges,
  routeEdgesKeeping,
  routesOnGrid,
} from '../route';
import { LARGE_DIAGRAMS, readExample } from './helpers';

const EXAMPLES = readdirSync(resolve(__dirname, '../../../../../examples')).sort();

describe('the order inside a group, judged on the drawn lines', () => {
  it('puts the two publishers that also register a schema at the top of 04-event-bus', () => {
    // Chosen on straight lines, the payment API stood fourth of the five publishers, and its
    // dashed line to the schema registry ran round the whole group. With the payment and the
    // order API at the top, their dashed lines run side by side into the registry and their
    // lines into the broker join from above.
    const dsl = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const layout = computeLayout(parse(dsl).document);
    const top = ['p_order', 'p_pay', 'p_user', 'p_stock', 'p_click']
      .map((id) => [id, layout.nodes[id]?.y as number] as const)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 2)
      .map(([id]) => id)
      .sort();
    expect(top).toEqual(['p_order', 'p_pay']);
  });

  it('does not swap a self-loop node across rows with a node lacking loop headroom', () => {
    const base = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const dsl = base.replace(
      '  animate p_click --> broker : "PageViewed" [parallel: true]\n}',
      '  animate p_click --> broker : "PageViewed" [parallel: true]\n  animate p_user --> p_user : "retry"\n}',
    );
    const doc = parse(dsl).document;
    const plain = computeFlowLayout(doc, { polish: 0 });
    const polished = computeLayout(doc);

    const uPlain = plain.nodes.p_user;
    const uPolished = polished.nodes.p_user;
    const group = polished.groups.producers;
    expect(uPlain && uPolished && group).toBeTruthy();
    if (!uPlain || !uPolished || !group) return;

    // p_user must not trade rows with a non-loop sibling and lose its 30 px self-loop headroom.
    expect(uPolished.y).toBe(uPlain.y);

    const siblingsAbove = ['p_order', 'p_pay', 'p_stock', 'p_click']
      .map((id) => polished.nodes[id])
      .filter(
        (r): r is NonNullable<typeof r> =>
          r !== undefined && Math.abs(r.x - uPolished.x) < 1 && r.y < uPolished.y,
      );
    const clearance =
      siblingsAbove.length > 0
        ? Math.min(...siblingsAbove.map((r) => uPolished.y - (r.y + r.height)))
        : uPolished.y - group.y;
    expect(clearance).toBeGreaterThanOrEqual(44);
  });

  it('allows swapping a self-loop node across rows when the destination already has >= 44 px clearance', () => {
    // End-to-end: adding static p_order --> p_pay puts p_pay in its own column with open room
    // above it; p_user (with a self-loop) is allowed to swap into that row.
    const base = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const dsl = base.replace(
      '  animate p_click --> broker : "PageViewed" [parallel: true]\n}',
      '  animate p_click --> broker : "PageViewed" [parallel: true]\n  animate p_user --> p_user : "retry"\n  static p_order --> p_pay\n}',
    );
    const doc = parse(dsl).document;
    const plain = computeFlowLayout(doc, { polish: 0 });
    const polished = computeLayout(doc);
    expect(polished.nodes.p_user?.y).not.toBe(plain.nodes.p_user?.y);

    // Direct polishOrder check on a single column:
    // - 44 px below sibling above (gapPeerY + SELF_LOOP_ROOM) -> safe swap allowed
    // - 14 px below sibling above -> blocked
    // - top of group at relY = 34 (< PAD + GROUP_HEADER + 30 = 64) -> blocked
    const colDsl = `
group g "Hub" {
  node a "A" [icon: server]
  node b "B" [icon: server]
  node c "C" [icon: server]
}
step "S" {
  animate a --> a : "retry"
}
`;
    const colDoc = parse(colDsl).document;
    const colModel = buildModel(colDoc, DEFAULT_FLOW_PARAMS);
    const makeDrawn = (wantTopId: string) => (lay: Layout) => {
      const top = lay.nodes[wantTopId]?.y ?? 0;
      const crossings = top < 200 ? 0 : 2;
      return {
        over: 1,
        lines: {
          crossings,
          sharedCrossings: 0,
          railBends: 0,
          railLen: 100,
          railLeft: 0,
          y1: 0,
          tangled: new Map([['a|c', 2]]),
        },
      };
    };

    // Safe: a (y=104, relY=64) -> c (y=428, 44 px below b's bottom 384).
    const safeLayout: Layout = {
      groups: { g: { x: 40, y: 40, width: 208, height: 522 } },
      nodes: {
        a: { x: 56, y: 104, width: 176, height: 118 },
        b: { x: 56, y: 266, width: 176, height: 118 },
        c: { x: 56, y: 428, width: 176, height: 118 },
      },
    };
    const safeRes = polishOrder(
      colDoc,
      DEFAULT_FLOW_PARAMS,
      safeLayout,
      makeDrawn('c'),
      undefined,
      colModel,
    );
    expect(safeRes.taken).toBe(1);
    expect(safeRes.layout.nodes.a?.y).toBe(428);
    expect(safeRes.layout.nodes.c?.y).toBe(104);

    // Unsafe (tight sibling): c at y=398 is only 14 px below b's bottom 384 -> blocked.
    const tightLayout: Layout = {
      groups: { g: { x: 40, y: 40, width: 208, height: 492 } },
      nodes: {
        a: { x: 56, y: 104, width: 176, height: 118 },
        b: { x: 56, y: 266, width: 176, height: 118 },
        c: { x: 56, y: 398, width: 176, height: 118 },
      },
    };
    const tightRes = polishOrder(
      colDoc,
      DEFAULT_FLOW_PARAMS,
      tightLayout,
      makeDrawn('c'),
      undefined,
      colModel,
    );
    expect(tightRes.taken).toBe(0);
    expect(tightRes.layout.nodes.a?.y).toBe(104);

    // Unsafe (tight header): a starts at y=368 (44 px below b), c at y=74 (relY=34 < 64) -> blocked.
    const tightHeaderLayout: Layout = {
      groups: { g: { x: 40, y: 40, width: 208, height: 462 } },
      nodes: {
        c: { x: 56, y: 74, width: 176, height: 118 },
        b: { x: 56, y: 206, width: 176, height: 118 },
        a: { x: 56, y: 368, width: 176, height: 118 },
      },
    };
    const headerRes = polishOrder(
      colDoc,
      DEFAULT_FLOW_PARAMS,
      tightHeaderLayout,
      makeDrawn('a'),
      undefined,
      colModel,
    );
    expect(headerRes.taken).toBe(0);
    expect(headerRes.layout.nodes.a?.y).toBe(368);
  });

  it('refuses a swap that crowds a self-loop only where it would be kept', () => {
    // A refused swap is drawn as any other, so the work left for the other swaps is what it is
    // without the rule, and a picture that never kept such a swap does not change.
    const column = (loop: boolean) =>
      parse(`
group g "Hub" {
  node a "A" [icon: server]
  node b "B" [icon: server]
  node c "C" [icon: server]
}
step "S" {
  animate ${loop ? 'a --> a : "retry"' : 'a --> b'}
}
`).document;
    // c sits 14 px below b: a, with its loop, has no room there
    const tight: Layout = {
      groups: { g: { x: 40, y: 40, width: 208, height: 492 } },
      nodes: {
        a: { x: 56, y: 104, width: 176, height: 118 },
        b: { x: 56, y: 266, width: 176, height: 118 },
        c: { x: 56, y: 398, width: 176, height: 118 },
      },
    };
    // with c on top the lines cross less, so a and c trading places is better
    const drawn = (l: Layout) => ({
      over: 1,
      lines: {
        crossings: (l.nodes.c?.y ?? 0) < 200 ? 0 : 2,
        sharedCrossings: 0,
        railBends: 0,
        railLen: 100,
        railLeft: 0,
        y1: 0,
        tangled: new Map([['a|c', 2]]),
      },
    });
    const run = (loop: boolean) => {
      const doc = column(loop);
      const model = buildModel(doc, DEFAULT_FLOW_PARAMS);
      return polishOrder(doc, DEFAULT_FLOW_PARAMS, tight, drawn, undefined, model);
    };
    // without the loop the swap is kept
    expect(run(false).taken).toBe(1);
    // with it, the swap is still drawn in full, and then not kept
    const withLoop = run(true);
    expect(withLoop.tried).toBe(1);
    expect(withLoop.taken).toBe(0);
    expect(withLoop.layout.nodes.a?.y).toBe(104);
  });

  it('never turns a line of the flow, or a static line, to point left', () => {
    // Here the telemetry database and the digital twin trade places for one crossing and three
    // bends fewer, but the twin's line into the database then points left, back against the flow.
    // An end that comes to stand above its start is let be: the line runs up and on to the right.
    const twin = `
group cloud "Cloud" {
  group vpc "VPC" {
    node endpoint "VPC Endpoints" [icon: nat, mount: border]
    group zone_a "Zone A" [border: dashed] {
      group app "App" {
        node api "Digital Twin API" [icon: container]
      }
    }
    group zone_b "Zone B" [border: dashed] {
      group data "Data" {
        node standby "Asset DB Standby" [icon: database]
      }
    }
  }
  group stream "Streaming" {
    node kinesis "Telemetry Stream" [icon: stream]
    node flink "Stream Analytics" [icon: logic]
    node metrics "Telemetry DB" [icon: database]
    node lake "Data Lake" [icon: storage]
    node twin "Digital Twin" [icon: hub]
  }
  group ops "Operations" {
    node bus "Event Bus" [icon: event]
    node workflow "Maint. Workflow" [icon: logic]
    node queue "Work Order Queue" [icon: queue]
    node logs "CloudWatch" [icon: monitor]
  }
}
step "Ingest" {
  animate kinesis --> flink : "Window"
  animate kinesis --> lake : "Archive" [parallel: true]
  animate flink --> metrics : "Metrics"
}
step "Work order" {
  animate flink --> bus : "Alert"
  animate bus --> workflow : "Start"
  animate workflow --> queue : "Enqueue"
  animate queue --> endpoint : "Poll"
  animate endpoint <-> api : "API"
}
step "Twin view" {
  static api ..> logs : "Telemetry"
  animate endpoint --> twin : "State"
  animate twin --> metrics : "Sensor data"
  animate twin --> lake : "Models" [parallel: true]
}
`;
    type Box = { x: number; y: number; width: number; height: number };
    const left = (layout: Layout, from: string, to: string): boolean => {
      const a: Box | undefined = layout.nodes[from] ?? layout.groups[from];
      const b: Box | undefined = layout.nodes[to] ?? layout.groups[to];
      if (!a || !b) return false;
      const dx = b.x + b.width / 2 - (a.x + a.width / 2);
      return dx * 2 <= -Math.min(a.width, b.width);
    };
    const turned: string[] = [];
    for (const [id, dsl] of [
      ['twin', twin] as const,
      ...EXAMPLES.map((f) => [f, readExample(f)] as const),
      ...LARGE_DIAGRAMS,
    ]) {
      const doc = parse(dsl).document;
      const plain = computeFlowLayout(doc, { polish: 0 });
      const polished = computeLayout(doc);
      for (const line of flowLines(doc)) {
        if (line.kind === 'return') continue;
        if (!left(plain, line.from, line.to) && left(polished, line.from, line.to))
          turned.push(`${id}: ${line.from} > ${line.to}`);
      }
    }
    expect(turned).toEqual([]);
  });
});

describe('routing again only some links', () => {
  /** A node whose station is centered on the point, with its labels below. */
  const node = (x: number, y: number): RouteNode => ({
    station: { x: x - 22, y: y - 22, width: 44, height: 44 },
    area: { x: x - 48, y: y - 34, width: 96, height: 102 },
    badge: { x: x - 48, y: y - 55, width: 96, height: 28 },
  });
  const edge = (id: string, from: number, to: number): RouteEdge => ({
    id,
    from,
    to,
    home: new Set(),
  });
  const nodes = [node(100, 100), node(500, 100), node(100, 400), node(500, 400), node(300, 250)];
  const edges = [edge('ab', 0, 1), edge('cd', 2, 3), edge('ad', 0, 3), edge('ec', 4, 2)];

  it('draws the routes of the full routing where it keeps them all', () => {
    const full = routeEdges(nodes, [], [], edges);
    const kept = routeEdgesKeeping(
      nodes,
      [],
      [],
      edges,
      routesOnGrid(full) ?? new Map(),
      new Set(),
    );
    for (const e of edges) expect(kept.get(e.id)?.points).toEqual(full.get(e.id)?.points);
  });

  it('routes a link again to where its node stands now, and keeps the others', () => {
    const full = routeEdges(nodes, [], [], edges);
    // the fifth node has moved down
    const moved = [...nodes.slice(0, 4), node(300, 520)];
    const kept = routeEdgesKeeping(
      moved,
      [],
      [],
      edges,
      routesOnGrid(full) ?? new Map(),
      new Set(['ec']),
    );
    const start = kept.get('ec')?.points[0] as { x: number; y: number };
    expect(Math.abs(start.x - 300) + Math.abs(start.y - 520)).toBeLessThan(60);
    expect(kept.get('ab')?.points).toEqual(full.get('ab')?.points);
  });
});
