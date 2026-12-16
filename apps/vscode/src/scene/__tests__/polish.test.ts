import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Layout } from '../../layout';
import { likeBroken } from '../../layout/__tests__/drawnAlike';
import { buildModel } from '../../layout/flow/model';
import { DEFAULT_FLOW_PARAMS } from '../../layout/flow/params';
import { polishOrder } from '../../layout/flow/polish';
import { computeFlowLayout, type FlowLayoutStats, flowLines } from '../../layout/flow2d';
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
    // lines into the broker join from above. (Under the rule of the arrows the registry stands
    // after the broker, and no order of the five reads better than the one drawn.)
    const dsl = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const layout = computeFlowLayout(parse(dsl).document, { ahead: 0 });
    const top = ['p_order', 'p_pay', 'p_user', 'p_stock', 'p_click']
      .map((id) => [id, layout.nodes[id]?.y as number] as const)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 2)
      .map(([id]) => id)
      .sort();
    expect(top).toEqual(['p_order', 'p_pay']);
  });

  it('swaps the same two publishers where a copy of the group keeps an empty place for one', () => {
    // The copy has no user API: an empty place stands for it, which is in no layout, so the swap
    // was refused, in the original too, and a crossing stayed.
    const base = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const copy = [
      'group producers_copy like producers "Publishers (spare)" [color: teal] {',
      '  node pc_order "Order API" [icon: api, sub: "REST"]',
      '  node pc_pay "Payment API" [icon: payment, sub: "REST"]',
      '  node pc_stock "Stock batch" [icon: schedule, sub: "hourly"]',
      '  node pc_click "Click log" [icon: browser, sub: "SDK"]',
      '}',
    ].join('\n');
    const doc = parse(`${base}\n${copy}\n`).document;
    const stats: FlowLayoutStats = {};
    const layout = computeFlowLayout(doc, { ahead: 0 }, stats);
    expect(stats.polished?.swaps).toContain('p_pay|p_user');
    // the copy stands as its original does: its payment API where its empty place stood
    expect(likeBroken(doc, layout)).toEqual({ notAlike: [], apart: [], beside: [] });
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
    const plain = computeFlowLayout(doc, { ahead: 0, polish: 0 });
    const polished = computeFlowLayout(doc, { ahead: 0 });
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
  animate ${loop ? 'a --> a : "retry"' : 'a <-> b'}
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

  it('keeps all four nested zones aligned after polish on pol-1128', () => {
    const pol1128 = `title "polish fuzz 1128 mode 2"

node u0 "Ext 0" [icon: users]
node u1 "Ext 1" [icon: users]
node u2 "Ext 2" [icon: users]
node u3 "Ext 3" [icon: users]
group r1 "Region 1" {
  group z1a "Zone 1a" {
    node n1a0 "Node 1a0" [icon: queue]
    node n1a1 "Node 1a1" [icon: cache]
    node n1a2 "Node 1a2" [icon: server]
    node n1a3 "Node 1a3" [icon: queue]
  }
  group z1b like z1a "Zone 1b" {
    node n1b0 "Node 1b0" [icon: queue]
    node n1b1 "Node 1b1" [icon: cache]
    node n1b2 "Node 1b2" [icon: server]
    node n1b3 "Node 1b3" [icon: queue]
  }
}
group r2 like r1 "Region 2" {
  group z2a "Zone 2a" {
    node n2a0 "Node 2a0" [icon: queue]
    node n2a1 "Node 2a1" [icon: cache]
    node n2a2 "Node 2a2" [icon: server]
    node n2a3 "Node 2a3" [icon: queue]
  }
  group z2b "Zone 2b" {
    node n2b0 "Node 2b0" [icon: queue]
    node n2b1 "Node 2b1" [icon: cache]
    node n2b2 "Node 2b2" [icon: server]
    node n2b3 "Node 2b3" [icon: queue]
  }
}
step "Flow" {
  animate u0 --> n1a3
  animate u3 --> n1a2
  animate u2 --> n1a1
  animate u3 --> n1b0
  animate u0 --> n1b3
  animate n1b1 --> n1b2
  animate u1 --> n2a2
  animate u2 --> n2a1
  animate u1 --> n2a0
  animate n2a0 --> n2a2
  animate n2a0 --> n2a1
  animate n2a0 --> n2a3
  animate n2a3 --> u0
  animate u2 --> n2b3
  animate u1 --> n2b3
  animate u0 --> n2b1
  animate n2b2 --> n2b1
  animate n2b3 --> n2b1
  animate n2b0 --> n2b2
  animate n2b0 --> u0
}
`;
    const doc = parse(pol1128).document;
    const layout = computeLayout(doc);

    const relOf = (zone: string, prefix: string) => {
      const g = layout.groups[zone];
      expect(g, zone).toBeDefined();
      return [0, 1, 2, 3].map((i) => {
        const n = layout.nodes[`${prefix}${i}`];
        expect(n, `${prefix}${i}`).toBeDefined();
        return { x: (n?.x ?? 0) - (g?.x ?? 0), y: (n?.y ?? 0) - (g?.y ?? 0) };
      });
    };
    const base = relOf('z1a', 'n1a');
    expect(relOf('z1b', 'n1b')).toEqual(base);
    expect(relOf('z2a', 'n2a')).toEqual(base);
    expect(relOf('z2b', 'n2b')).toEqual(base);

    // Direct check that a beneficial swap on a 2x2 nested twin hierarchy moves all 4 zones,
    // including the 2-hop transitive follower z2b.
    const nestedDsl = `
group r1 "Region 1" {
  group z1a "Zone 1a" {
    node a0 "A0" [icon: server]
    node a1 "A1" [icon: server]
  }
  group z1b like z1a "Zone 1b" {
    node b0 "B0" [icon: server]
    node b1 "B1" [icon: server]
  }
}
group r2 like r1 "Region 2" {
  group z2a "Zone 2a" {
    node c0 "C0" [icon: server]
    node c1 "C1" [icon: server]
  }
  group z2b "Zone 2b" {
    node d0 "D0" [icon: server]
    node d1 "D1" [icon: server]
  }
}
step "S" {
  focus a0, a1, b0, b1, c0, c1, d0, d1
}
`;
    const nestedDoc = parse(nestedDsl).document;
    const nestedModel = buildModel(nestedDoc, DEFAULT_FLOW_PARAMS);
    const startLayout = computeFlowLayout(nestedDoc, { polish: 0 });
    const a0StartY = startLayout.nodes.a0?.y as number;
    const a1StartY = startLayout.nodes.a1?.y as number;
    const d0StartY = startLayout.nodes.d0?.y as number;
    const d1StartY = startLayout.nodes.d1?.y as number;
    const a0StartX = startLayout.nodes.a0?.x as number;
    const a1StartX = startLayout.nodes.a1?.x as number;
    const d0StartX = startLayout.nodes.d0?.x as number;
    const d1StartX = startLayout.nodes.d1?.x as number;
    const res = polishOrder(
      nestedDoc,
      DEFAULT_FLOW_PARAMS,
      startLayout,
      (lay) => ({
        over: 1,
        lines: {
          crossings: lay.nodes.a0?.x === a1StartX && lay.nodes.a0?.y === a1StartY ? 0 : 2,
          sharedCrossings: 0,
          railBends: 0,
          railLen: 100,
          railLeft: 0,
          y1: 0,
          tangled: new Map([['a0|a1', 2]]),
        },
      }),
      undefined,
      nestedModel,
    );
    expect(res.taken).toBe(1);
    expect(res.layout.nodes.a0).toMatchObject({ x: a1StartX, y: a1StartY });
    expect(res.layout.nodes.a1).toMatchObject({ x: a0StartX, y: a0StartY });
    expect(res.layout.nodes.b0).toMatchObject({
      x: startLayout.nodes.b1?.x,
      y: startLayout.nodes.b1?.y,
    });
    expect(res.layout.nodes.b1).toMatchObject({
      x: startLayout.nodes.b0?.x,
      y: startLayout.nodes.b0?.y,
    });
    expect(res.layout.nodes.c0).toMatchObject({
      x: startLayout.nodes.c1?.x,
      y: startLayout.nodes.c1?.y,
    });
    expect(res.layout.nodes.c1).toMatchObject({
      x: startLayout.nodes.c0?.x,
      y: startLayout.nodes.c0?.y,
    });
    expect(res.layout.nodes.d0).toMatchObject({ x: d1StartX, y: d1StartY });
    expect(res.layout.nodes.d1).toMatchObject({ x: d0StartX, y: d0StartY });
  });

  it('keeps like zones alike when their regions are found twins, which reach a twin twice', () => {
    // The zones of Region 2 are written like those of Region 1, and the two regions are found
    // twins, so a zone reaches its twin both directly and through the regions. Listed twice, the
    // twin was swapped twice and stayed where it was, while its leader moved.
    const dup376 = `title "dup 376"

node u0 "Ext 0" [icon: users]
node u1 "Ext 1" [icon: users]
node u2 "Ext 2" [icon: users]
node u3 "Ext 3" [icon: users]
group r1 "Region 1" {
  group a10 "AZ 0" {
    node n100 "Node 100" [icon: queue]
    node n101 "Node 101" [icon: queue]
    node n102 "Node 102" [icon: server]
  }
  group a11 "AZ 1" {
    node n110 "Node 110" [icon: queue]
    node n111 "Node 111" [icon: queue]
    node n112 "Node 112" [icon: server]
  }
}
group r2 "Region 2" {
  group a20 like a10 "AZ 0" {
    node n200 "Node 200" [icon: queue]
    node n201 "Node 201" [icon: queue]
    node n202 "Node 202" [icon: server]
  }
  group a21 like a11 "AZ 1" {
    node n210 "Node 210" [icon: queue]
    node n211 "Node 211" [icon: queue]
    node n212 "Node 212" [icon: server]
  }
}
step "Flow" {
  animate u1 --> n100
  animate u0 --> n102
  animate u2 --> n110
  animate u0 --> n111
  animate u3 --> n111
  animate n110 --> n112
  animate n111 --> n110
  animate u1 --> n200
  animate u3 --> n200
  animate u3 --> n201
  animate n202 --> u2
  animate u3 --> n212
  animate u3 --> n211
}
`;
    const layout = computeLayout(parse(dup376).document);
    // Where each kind of node stands in its zone: alike zones give the same list.
    const cells = (zone: string, icons: Record<string, string>) => {
      const g = layout.groups[zone];
      expect(g, zone).toBeDefined();
      return Object.entries(icons)
        .map(([id, icon]) => {
          const n = layout.nodes[id];
          expect(n, id).toBeDefined();
          return `${icon} ${(n?.x ?? 0) - (g?.x ?? 0)},${(n?.y ?? 0) - (g?.y ?? 0)}`;
        })
        .sort();
    };
    expect(cells('a20', { n200: 'queue', n201: 'queue', n202: 'server' })).toEqual(
      cells('a10', { n100: 'queue', n101: 'queue', n102: 'server' }),
    );
    expect(cells('a21', { n210: 'queue', n211: 'queue', n212: 'server' })).toEqual(
      cells('a11', { n110: 'queue', n111: 'queue', n112: 'server' }),
    );
  });

  it('propagates polish swaps transitively across nested 2x2 twin hierarchies (written like and auto-detected)', () => {
    const rng = (seed: number): (() => number) => {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    const icons = ['server', 'database', 'cache', 'queue'];
    const makeNestedTwins = (seed: number): string => {
      const r = rng(seed);
      const mode = Math.floor(r() * 3);
      const k = 2 + Math.floor(r() * 3);
      const nExt = 2 + Math.floor(r() * 3);
      const ic = Array.from({ length: k }, () => icons[Math.floor(r() * icons.length)] as string);
      const out = [`title "polish fuzz ${seed} mode ${mode}"`, ''];
      for (let i = 0; i < nExt; i++) out.push(`node u${i} "Ext ${i}" [icon: users]`);
      const zones: string[][] = [];
      for (const reg of [1, 2]) {
        const like = reg === 2 && mode > 0 ? ' like r1' : '';
        out.push(`group r${reg}${like} "Region ${reg}" {`);
        for (const z of ['a', 'b']) {
          const inner =
            z === 'b' && (mode === 1 || (mode === 2 && reg === 1)) ? ` like z${reg}a` : '';
          out.push(`  group z${reg}${z}${inner} "Zone ${reg}${z}" {`);
          const ids: string[] = [];
          for (let i = 0; i < k; i++) {
            const id = `n${reg}${z}${i}`;
            ids.push(id);
            out.push(`    node ${id} "Node ${reg}${z}${i}" [icon: ${ic[i]}]`);
          }
          zones.push(ids);
          out.push('  }');
        }
        out.push('}');
      }
      out.push('step "Flow" {');
      const seen = new Set<string>();
      const edge = (a: string, b: string) => {
        if (a === b || seen.has(`${a}>${b}`) || seen.has(`${b}>${a}`)) return;
        seen.add(`${a}>${b}`);
        out.push(`  animate ${a} --> ${b}`);
      };
      for (const ids of zones) {
        const m = 1 + Math.floor(r() * 3);
        for (let j = 0; j < m; j++)
          edge(`u${Math.floor(r() * nExt)}`, ids[Math.floor(r() * k)] as string);
        for (let j = 0; j < k; j++)
          if (r() < 0.5)
            edge(ids[Math.floor(r() * k)] as string, ids[Math.floor(r() * k)] as string);
        if (r() < 0.3) edge(ids[Math.floor(r() * k)] as string, `u${Math.floor(r() * nExt)}`);
      }
      out.push('}', '');
      return out.join('\n');
    };

    const unlike = (m: ReturnType<typeof buildModel>, layout: Layout): Map<number, string[]> => {
      const res = new Map<number, string[]>();
      m.twinPairs.forEach((tp, i) => {
        const ga = layout.groups[m.ids[tp.a] as string];
        const gb = layout.groups[m.ids[tp.b] as string];
        if (!ga || !gb) return;
        const bad: string[] = [];
        for (const [na, nb] of tp.nodes) {
          const ra = layout.nodes[m.ids[na] as string];
          const rb = layout.nodes[m.ids[nb] as string];
          if (!ra || !rb) continue;
          if (ra.x - ga.x !== rb.x - gb.x || ra.y - ga.y !== rb.y - gb.y)
            bad.push(`${m.ids[na]}/${m.ids[nb]}`);
        }
        if (bad.length > 0) res.set(i, bad);
      });
      return res;
    };

    // Regression seeds across all 3 modes (0: auto-detected twins, 1: written like at both levels,
    // 2: outer written like + inner written like in r1) plus a deterministic sweep of seeds 1..40.
    // Seeds 169, 209 and 406 keep a swap in mode 0, seeds 98, 112 and 275 in mode 1, where outer and
    // inner written `like` both stack, and seeds 196, 198 and 410 in mode 2.
    const seeds = [
      89,
      92,
      98,
      112,
      123,
      169,
      196,
      198,
      209,
      275,
      406,
      410,
      1041,
      1128,
      2191,
      2784,
      3468,
      4028,
      5350,
      5847,
      ...Array.from({ length: 40 }, (_, i) => i + 1),
    ];
    const broken: string[] = [];
    const modesWithSwaps = new Set<number>();
    for (const seed of seeds) {
      const text = makeNestedTwins(seed);
      const doc = parse(text).document;
      const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
      const stats: { polished?: { taken: number; swaps: string[] } } = {};
      const after = computeFlowLayout(doc, {}, stats as never);
      const before = computeFlowLayout(doc, { polish: 0 });
      if ((stats.polished?.taken ?? 0) > 0) {
        const mode = Number(/mode (\d)/.exec(text)?.[1]);
        modesWithSwaps.add(mode);
      }
      const ub = unlike(m, before);
      const ua = unlike(m, after);
      for (const [i, bad] of ua) {
        if (ub.has(i)) continue;
        const tp = m.twinPairs[i] as (typeof m.twinPairs)[number];
        broken.push(`seed ${seed} ${m.ids[tp.a]}~${m.ids[tp.b]}: ${bad.join(' ')}`);
      }
    }
    expect(broken).toEqual([]);
    // Confirm we exercised polish swaps in both auto-detected (0) and written-like (1, 2) modes.
    expect(modesWithSwaps.has(0)).toBe(true);
    expect(modesWithSwaps.has(1)).toBe(true);
    expect(modesWithSwaps.has(2)).toBe(true);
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
