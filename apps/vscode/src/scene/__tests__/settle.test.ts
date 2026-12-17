import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Layout } from '../../layout';
import { likeBroken } from '../../layout/__tests__/drawnAlike';
import { byRules, type Drawn, readingCost, readsBetter, shapeOf } from '../../layout/flow/judge';
import {
  buildModel,
  computeFlowLayout,
  DEFAULT_FLOW_PARAMS,
  Engine,
  type FlowLayoutStats,
  type FlowParams,
} from '../../layout/flow2d';
import { measureRoutedRails } from '../layoutRouter';
import { LARGE_DIAGRAMS } from './helpers';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';

const NONE = { notAlike: [], apart: [], beside: [] };
/** A gain less than a bend is not seen (`SEEN` in `settle.ts`). */
const SEEN_FOR_TEST = 0.25;

const flowOf = (dsl: string) => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  const model = buildModel(document, DEFAULT_FLOW_PARAMS);
  const flow = model.edges
    .filter((e) => e.kind === 0)
    .map((e) => [model.ids[e.u] as string, model.ids[e.v] as string] as const);
  return { document, flow, model };
};
/** The lines and the shape of a layout, as pictures are compared by them. */
const drawnOf = ({ document, flow, model }: ReturnType<typeof flowOf>, layout: Layout): Drawn => ({
  lines: measureRoutedRails(document, layout, flow),
  ...shapeOf(model, layout, DEFAULT_FLOW_PARAMS),
  unlike: 0,
});

describe('the last moves, judged on the drawn lines', () => {
  it('make the pictures of the large diagrams easier to read, and break no rule for it', () => {
    let before = 0;
    let after = 0;
    let moved = 0;
    for (const [, dsl] of LARGE_DIAGRAMS) {
      const diagram = flowOf(dsl);
      const was: FlowLayoutStats = {};
      const is: FlowLayoutStats = {};
      before += readingCost(
        drawnOf(diagram, computeFlowLayout(diagram.document, { settle: 0 }, was)),
      );
      after += readingCost(drawnOf(diagram, computeFlowLayout(diagram.document, {}, is)));
      expect(byRules(is, was)).toBeLessThanOrEqual(0);
      if (is.settled?.taken) moved++;
    }
    expect(moved).toBeGreaterThan(LARGE_DIAGRAMS.length / 3);
    expect(after).toBeLessThan(before);
  }, 60_000);

  it('may set a node into any other place, or a stage of its own', () => {
    const { document } = flowOf(`
node a
node b
node c
step "S" {
  animate a --> b
  animate b --> c
  animate a --> c
}
`);
    const eng = new Engine(buildModel(document, DEFAULT_FLOW_PARAMS), { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    const back = eng.keep();
    const seen = new Set<string>();
    for (const move of eng.moves(1000, 1000)) {
      move.apply();
      const { nodes } = eng.finish();
      seen.add(
        ['a', 'b', 'c'].map((id) => `${id} ${nodes[id]?.x ?? ''},${nodes[id]?.y ?? ''}`).join(' '),
      );
      back();
    }
    const rows = [...seen].map((s) => new Set(s.match(/,\d+/g)).size);
    // with two of them one above the other, and all three so; not in one row in another order, which
    // would only turn lines of work back
    expect(new Set(rows)).toEqual(new Set([2, 3]));
  });

  it.each([
    [5, 1],
    [9, 1],
    [14, 1],
    [16, 2],
    [32, 3],
  ])('do not bend a single row of work (%i nodes): it stays %i row(s)', (count, rows) => {
    const ids = Array.from({ length: count }, (_, i) => `n${i}`);
    const steps = ids.slice(1).map((id, i) => `  animate n${i} --> ${id}`);
    const { document } = flowOf(
      `${ids.map((id) => `node ${id}`).join('\n')}\nstep "S" {\n${steps.join('\n')}\n}\n`,
    );
    const { nodes } = computeLayout(document);
    expect(new Set(ids.map((id) => nodes[id]?.y)).size).toBe(rows);
  });

  it('may move a node together with what follows it', () => {
    const { document } = flowOf(`
node a
node b
node c
node d
node e
step "S" {
  animate a --> b
  animate b --> c
  animate b --> d
  animate d --> e
}
`);
    const eng = new Engine(buildModel(document, DEFAULT_FLOW_PARAMS), { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    const back = eng.keep();
    /** Whether d stands in the stage of b, and e in the next one, with c. */
    const moved = (): boolean => {
      const { nodes } = eng.finish();
      const at = (id: string): number => nodes[id]?.x ?? Number.NaN;
      return at('d') === at('b') && at('e') === at('c') && at('b') < at('c');
    };
    expect(moved()).toBe(false);
    const found = eng.moves(1000, 1000).some((move) => {
      move.apply();
      const is = moved();
      back();
      return is;
    });
    expect(found).toBe(true);
  });

  it('start from more than one picture, as the best before them need not be the best after', () => {
    let one = 0;
    let all = 0;
    for (const [, dsl] of LARGE_DIAGRAMS.slice(0, 3)) {
      const diagram = flowOf(dsl);
      const asks = (prm: Partial<FlowParams>): number =>
        readingCost(drawnOf(diagram, computeFlowLayout(diagram.document, prm)));
      // shaking, which comes after it, would find some of it from one start as well
      one += asks({ starts: [], shake: 0 });
      all += asks({ shake: 0 });
    }
    expect(all).toBeLessThan(one - 1);
  });

  it('shake the best picture, and take what is seen to be better by it', () => {
    let before = 0;
    let after = 0;
    let better = 0;
    for (const [id, dsl] of LARGE_DIAGRAMS) {
      const diagram = flowOf(dsl);
      const was: FlowLayoutStats = {};
      const is: FlowLayoutStats = {};
      const still = computeFlowLayout(diagram.document, { shake: 0 }, was);
      const shaken = computeFlowLayout(diagram.document, {}, is);
      expect(was.settled?.shaken, id).toEqual({ rounds: 0, tried: 0, taken: 0 });
      expect(is.settled?.shaken.rounds, id).toBeGreaterThan(0);
      expect(byRules(is, was), id).toBeLessThanOrEqual(0);
      if (JSON.stringify(shaken) === JSON.stringify(still)) continue;
      expect(is.settled?.shaken.taken, id).toBeGreaterThan(0);
      better++;
      before += readingCost(drawnOf(diagram, still));
      after += readingCost(drawnOf(diagram, shaken));
    }
    expect(better).toBeGreaterThan(LARGE_DIAGRAMS.length / 4);
    expect(after).toBeLessThan(before - better / 4);
  }, 60_000);

  it('shake no picture where no last moves are made', () => {
    const { document } = flowOf(LARGE_DIAGRAMS[0]?.[1] ?? '');
    const stats: FlowLayoutStats = {};
    computeFlowLayout(document, { settle: 0 }, stats);
    expect(stats.settled?.shaken.rounds).toBe(0);
  });

  it('look around the parts shaken: beside them, inside and around them, and along their lines', () => {
    const { document } = flowOf(`
group g {
  node a
  node b
  group h {
    node c
  }
}
group k {
  node d
  node e
}
node f
node z
step "S" {
  animate a --> d
  animate e --> f
  animate f --> z
}
`);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    const of = (...ids: string[]): string[] =>
      [...eng.around(ids.map((id) => model.ids.indexOf(id)))].map((b) => model.ids[b] ?? '').sort();
    expect(of('a')).toEqual(['a', 'b', 'd', 'g', 'h', 'k']);
    expect(of('h')).toEqual(['a', 'b', 'c', 'g', 'h']);
    expect(of('d', 'e')).toEqual(['a', 'd', 'e', 'f', 'g', 'k']);
  });

  it('take the picture that reads as fewer connections that are not written, whatever its lines', () => {
    const says = (misread: number, cost: number) => ({ misread, cost });
    expect(readsBetter(says(0, 40), says(1, 10), SEEN_FOR_TEST)).toBe(true);
    expect(readsBetter(says(1, 10), says(0, 40), SEEN_FOR_TEST)).toBe(false);
    // as few: the one that asks less, by more than is seen
    expect(readsBetter(says(1, 9), says(1, 10), SEEN_FOR_TEST)).toBe(true);
    expect(readsBetter(says(1, 9.9), says(1, 10), SEEN_FOR_TEST)).toBe(false);
  });

  it('keep the first of two nodes that one leads on to straight ahead of it', () => {
    const { document } = flowOf(`
node user
node api
node primary
node standby [visible: false]
step "Normal" {
  animate user --> api
  animate api --> primary
}
step "Failover" {
  animate api --> standby
}
`);
    const { user, api, primary, standby } = computeLayout(document).nodes;
    expect(user?.y).toBe(api?.y);
    expect(primary?.y).toBe(api?.y);
    expect(standby?.y).toBeGreaterThan(api?.y ?? 0);
  });

  it('leave a node with a loop the room its loop needs', () => {
    const base = LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav')?.[1] as string;
    const layout = computeLayout(
      parse(
        base.replace(
          '  animate p_click --> broker : "PageViewed" [parallel: true]\n}',
          '  animate p_click --> broker : "PageViewed" [parallel: true]\n  animate p_user --> p_user : "retry"\n}',
        ),
      ).document,
    );
    const user = layout.nodes.p_user;
    const group = layout.groups.producers;
    expect(user && group).toBeTruthy();
    if (!user || !group) return;
    const above = ['p_order', 'p_pay', 'p_stock', 'p_click']
      .map((id) => layout.nodes[id])
      .filter((r) => r !== undefined && Math.abs(r.x - user.x) < r.width && r.y < user.y)
      .map((r) => user.y - ((r?.y ?? 0) + (r?.height ?? 0)));
    expect(Math.min(user.y - group.y, ...above)).toBeGreaterThanOrEqual(44);
  });

  it('does not move an intermediate pipeline stage out of the corridor for a skip-edge', () => {
    const dsl = `
node user "User" [icon: users]
node apigw "API Gateway" [icon: api]
group core "Async Core" {
  node queue "Queue" [icon: queue]
  node worker "Worker" [icon: server]
  node s3 "S3" [icon: storage]
}
step "Flow" {
  animate user --> apigw
  animate apigw --> queue
  animate queue --> worker
  animate worker --> s3
  animate user --> s3
}
`;
    const { document } = flowOf(dsl);
    const layout = computeLayout(document);
    const user = layout.nodes.user;
    const apigw = layout.nodes.apigw;
    const queue = layout.nodes.queue;
    expect(user && apigw && queue).toBeTruthy();
    if (!user || !apigw || !queue) return;
    // `apigw` remains horizontally between `user` and `queue` on the same row.
    expect(apigw.x).toBeGreaterThan(user.x);
    expect(apigw.x).toBeLessThan(queue.x);
    expect(Math.abs(apigw.y - user.y)).toBeLessThanOrEqual(1);
  });

  it('leave a node without any line in the row below the others', () => {
    const dsl = `
group cloud "Cloud" {
  node waf "WAF" [icon: firewall]
  node api "API" [icon: api]
  node side "Side" [icon: ai]
  group vpc "VPC" {
    node igw "IGW" [icon: router, mount: border]
    node app "App" [icon: server]
  }
  node lonely "Unused" [icon: file]
}
step "Flow" {
  animate waf --> api
  animate api --> igw
  animate api <-> side [parallel: true]
  animate igw --> app
}
`;
    const { document } = flowOf(dsl);
    const layout = computeLayout(document);
    const lonely = layout.nodes.lonely;
    const api = layout.nodes.api;
    const waf = layout.nodes.waf;
    expect(lonely && api && waf).toBeTruthy();
    if (!lonely || !api || !waf) return;
    // Unconnected sibling stays in the bottom isolated row below connected siblings.
    expect(lonely.y).toBeGreaterThan(waf.y);
    expect(lonely.y).toBeGreaterThan(api.y);
  });
});

describe('groups drawn alike, after the last moves', () => {
  it('stay alike in zones inside regions written alike', () => {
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
  });

  it('keeps like zones alike when their regions are found twins, which reach a twin twice', () => {
    // The zones of Region 2 are written like those of Region 1, and the two regions are found
    // twins, so a zone reaches its twin both directly and through the regions. Moved
    // once for each way, the twin would stay where it was while its leader moves.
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

  it('stay alike two levels deep, written `like` or found to be copies', () => {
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
      const out = [`title "twins ${seed} mode ${mode}"`, ''];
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

    // Seeds of all 3 modes (0: found to be copies, 1: written like at both levels, 2: outer written
    // like, and inner in r1), in which a move once left a copy behind, and a sweep of seeds 1..40.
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
    /** Groups written `like` one another that are not drawn alike. */
    const broken: string[] = [];
    /** How many pairs found to be copies are not, before the moves and after them. */
    const copies = { before: 0, after: 0 };
    const modesWithMoves = new Set<number>();
    for (const seed of seeds) {
      const text = makeNestedTwins(seed);
      const doc = parse(text).document;
      const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
      const stats: FlowLayoutStats = {};
      const after = computeFlowLayout(doc, {}, stats);
      const before = computeFlowLayout(doc, { settle: 0 });
      const mode = Number(/mode (\d)/.exec(text)?.[1]);
      if ((stats.settled?.taken ?? 0) > 0) modesWithMoves.add(mode);
      const ua = unlike(m, after);
      if (mode === 0) {
        // The pictures go on from several starts, so it may be another pair than before, and now and
        // then one more, where that spares the reader more than it costs: not more on the whole.
        copies.before += unlike(m, before).size;
        copies.after += ua.size;
        continue;
      }
      for (const [i, bad] of ua) {
        const tp = m.twinPairs[i] as (typeof m.twinPairs)[number];
        broken.push(`seed ${seed} ${m.ids[tp.a]}~${m.ids[tp.b]}: ${bad.join(' ')}`);
      }
    }
    expect(broken).toEqual([]);
    expect(copies.after).toBeLessThanOrEqual(copies.before);
    // Moves were taken in every mode, or this proves nothing.
    expect(modesWithMoves.has(0)).toBe(true);
    expect(modesWithMoves.has(1)).toBe(true);
    expect(modesWithMoves.has(2)).toBe(true);
  }, 60_000);

  // Two accounts written `like` one another and a shared governance bar: the original keeps empty
  // places for the copy's gateways, and the copy for the original's training network.
  const dualAccountMlops = `
group edge_fleet "Edge Fleet" {
  node edge_sensors "Sensors" [icon: device]
  node greengrass "Greengrass" [icon: runtime]
}
node data_scientists "ML Engineers" [icon: users]
node app_clients "Clients" [icon: users]
group aws_cloud "AWS Cloud" {
  group region "Region" {
    group ingestion_account "Ingestion" {
      node iot_core "IoT Core" [icon: wifi]
      node kinesis "Kinesis" [icon: stream]
      node firehose "Firehose" [icon: stream]
      node s3_lake "S3 Lake" [icon: storage]
      node glue "Glue" [icon: logic]
      node tgw "TGW" [icon: hub]
    }
    group training_account "Training Account" {
      group training_vpc "Training VPC" {
        node train_tgw "TGW Attach" [icon: hub, mount: border]
        group train_az_a "AZ-a" {
          group compute_a "Compute A" {
            node sm_train_a "SageMaker A" [icon: ai]
          }
          group feat_a "Feature A" {
            node aurora_pri "Aurora Pri" [icon: database]
            node redis_pri "Redis Pri" [icon: cache]
          }
        }
        group train_az_c like train_az_a "AZ-c" {
          group compute_c "Compute C" {
            node sm_train_c "SageMaker C" [icon: ai]
          }
          group feat_c "Feature C" {
            node aurora_rep "Aurora Rep" [icon: database]
            node redis_rep "Redis Rep" [icon: cache]
          }
        }
        node train_vpce "VPC Endpoint" [icon: hub, mount: border]
      }
      group mlops_orch "MLOps" {
        node eb_ml "EventBridge" [icon: event]
        node sfn_ml "Step Functions" [icon: logic]
        node ecr_models "ECR" [icon: registry]
        node s3_models "S3 Models" [icon: storage]
      }
    }
    group inference_account like training_account "Inference Account" {
      node waf "WAF" [icon: firewall]
      node api_gw "API Gateway" [icon: api]
      node bedrock_gw "Bedrock" [icon: ai]
      group inference_vpc "Inference VPC" {
        node infer_igw "IGW" [icon: router, mount: border]
        node infer_alb "ALB" [icon: lb]
        group infer_az_a "AZ-a" {
          group infer_sub_a "Subnet A" {
            node endpoint_a "Endpoint A" [icon: ai]
          }
        }
        group infer_az_c like infer_az_a "AZ-c" {
          group infer_sub_c "Subnet C" {
            node endpoint_c "Endpoint C" [icon: ai]
          }
        }
      }
    }
    group governance_account "Governance" {
      node guard_duty "GuardDuty" [icon: shield]
      node kms "KMS" [icon: key]
      node secrets "Secrets" [icon: vault]
      node cloudwatch "CloudWatch" [icon: monitor]
      node cloudtrail "CloudTrail" [icon: audit]
    }
  }
}
step "Ingest" {
  animate edge_sensors --> greengrass
  animate greengrass --> iot_core
  animate iot_core --> kinesis
  animate kinesis --> firehose
  animate firehose --> s3_lake
  animate s3_lake <-> glue
  animate glue --> tgw
}
step "Train" {
  animate data_scientists --> sfn_ml
  animate tgw <-> train_tgw
  animate train_tgw --> aurora_pri
  animate sfn_ml --> sm_train_a
  animate sfn_ml --> sm_train_c [parallel: true]
  animate sm_train_a <-> aurora_pri
  animate sm_train_a --> redis_pri [parallel: true]
  animate sm_train_c --> aurora_rep [parallel: true]
  static aurora_pri ..> aurora_rep
  static redis_pri ..> redis_rep
  animate sm_train_c --> train_vpce
  animate ecr_models <-- train_vpce
  animate s3_models <-- train_vpce [parallel: true]
}
step "Serve" {
  animate app_clients --> waf
  animate waf --> api_gw
  animate api_gw --> infer_igw
  animate api_gw <-> bedrock_gw [parallel: true]
  animate infer_igw --> infer_alb
  animate infer_alb --> endpoint_a
  animate infer_alb --> endpoint_c [parallel: true]
  static s3_models ..> endpoint_a
  static cloudwatch ..> eb_ml
  animate eb_ml --> sfn_ml
}
step "Audit" {
  static training_vpc ..> cloudwatch
  static inference_vpc ..> cloudwatch
  static inference_vpc ..> cloudtrail
  static kms ..> training_vpc
  static secrets ..> inference_vpc
  static guard_duty ..> inference_vpc
}
`;

  it('stay alike in two accounts of different contents, with lines no harder to read', () => {
    const diagram = flowOf(dualAccountMlops);
    const was: FlowLayoutStats = {};
    const is: FlowLayoutStats = {};
    const before = computeFlowLayout(diagram.document, { settle: 0 }, was);
    const after = computeFlowLayout(diagram.document, {}, is);
    expect(likeBroken(diagram.document, after)).toEqual(NONE);
    expect(is.unstacked).toBe(0);
    expect(byRules(is, was)).toBeLessThanOrEqual(0);
    expect(readingCost(drawnOf(diagram, after))).toBeLessThanOrEqual(
      readingCost(drawnOf(diagram, before)),
    );
    expect(computeFlowLayout(diagram.document, {}, undefined, { verifyCaches: true })).toEqual(
      after,
    );
  });

  it('stay alike where a node with lines to both moves, with lines no harder to read', () => {
    const dsl = `
group pay_vpc "Payment VPC" {
  node igw "IGW" [icon: router, mount: border]
  node alb "ALB" [icon: lb]
  node msk "Payment MSK" [icon: stream]
  group az_a "AZ-a" {
    node api_a "API A" [icon: api]
    node redis_a "Redis A" [icon: cache]
    node db_a "DB A" [icon: database]
    node settle_a "Settle A" [icon: server]
  }
  group az_b like az_a "AZ-b" {
    node api_b "API B" [icon: api]
    node redis_b "Redis B" [icon: cache]
    node db_b "DB B" [icon: database]
    node settle_b "Settle B" [icon: server]
  }
  node tgw "TGW" [icon: hub, mount: border]
}
node ext "Client" [icon: users]
node hub "Hub" [icon: hub]
step "Pay" {
  animate ext --> igw
  animate igw --> alb
  animate alb --> api_a
  animate alb --> api_b [parallel: true]
  animate api_a --> redis_a
  animate api_a --> db_a [parallel: true]
  animate api_a --> msk
  animate msk --> settle_a
  animate msk --> settle_b [parallel: true]
  animate api_b --> redis_b
  animate api_b --> db_b [parallel: true]
  static redis_a ..> redis_b
  static db_a ..> db_b
  animate api_a --> tgw
  animate api_b --> tgw [parallel: true]
  animate tgw --> hub
}
`;
    const diagram = flowOf(dsl);
    const before = computeFlowLayout(diagram.document, { settle: 0 });
    const after = computeFlowLayout(diagram.document);
    expect(likeBroken(diagram.document, after)).toEqual(NONE);
    expect(readingCost(drawnOf(diagram, after))).toBeLessThanOrEqual(
      readingCost(drawnOf(diagram, before)),
    );
  });
});

describe('a part that nothing joins to the diagram', () => {
  it('moves nothing of it, where it has zones and lines of its own', () => {
    const text = LARGE_DIAGRAMS.find(([id]) => id === '01-ec-microservices.dav')?.[1] as string;
    const { document } = flowOf(text);
    const extra = [
      'group zz_far "Unrelated system" {',
      ...['a', 'm', 'b'].flatMap((part, i) => [
        `  group zz_${part} "Part ${i + 1}" {`,
        ...[1, 2, 3, 4].map((k) => `    node zz_${part}${k} "N${k}" [icon: server]`),
        '  }',
      ]),
      '}',
      'step "Unrelated flow" {',
      ...['a1', 'a2', 'a3', 'a4', 'm1', 'm2', 'm3', 'm4', 'b1', 'b2', 'b3'].map(
        (id, i, all) => `  animate zz_${id} --> zz_${all[i + 1] ?? 'b4'}`,
      ),
      '  animate zz_a1 --> zz_b4',
      '}',
    ].join('\n');
    const plus = parse(`${text}\n${extra}\n`);
    expect(plus.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const alone = computeLayout(document);
    const withPart = computeLayout(plus.document);
    for (const id of Object.keys(alone.nodes))
      expect(withPart.nodes[id], id).toEqual(alone.nodes[id]);
    for (const id of Object.keys(alone.groups))
      expect(withPart.groups[id], id).toEqual(alone.groups[id]);
  });

  it('moves nothing of it, where it is a single node', () => {
    const base = `
node alb "ALB" [icon: lb]
node msk "Payment MSK" [icon: stream]
group az_a "AZ-a" {
  node api_a "API A" [icon: api]
  node redis_a "Redis A" [icon: cache]
  node db_a "DB A" [icon: database]
  node settle_a "Settle A" [icon: server]
}
group az_b like az_a "AZ-b" {
  node api_b "API B" [icon: api]
  node redis_b "Redis B" [icon: cache]
  node db_b "DB B" [icon: database]
  node settle_b "Settle B" [icon: server]
}
step "Pay" {
  animate alb --> api_a
  animate alb --> api_b [parallel: true]
  animate api_a --> redis_a
  animate api_a --> db_a [parallel: true]
  animate api_a --> msk
  animate msk --> settle_a
  animate msk --> settle_b [parallel: true]
  animate api_b --> redis_b
  animate api_b --> db_b [parallel: true]
  static redis_a ..> redis_b
  static db_a ..> db_b
}
`;
    const withIso = `${base}\nnode zz_orphan "Orphan" [icon: file]\n`;
    const docBase = parse(base).document;
    const docIso = parse(withIso).document;
    const statsBase: FlowLayoutStats = {};
    const statsIso: FlowLayoutStats = {};
    const layBase = computeFlowLayout(docBase, {}, statsBase);
    const layIso = computeFlowLayout(docIso, {}, statsIso);
    expect(statsIso.settled).toEqual(statsBase.settled);
    for (const id of Object.keys(layBase.nodes)) {
      expect(layIso.nodes[id], id).toEqual(layBase.nodes[id]);
    }
    for (const id of Object.keys(layBase.groups)) {
      expect(layIso.groups[id], id).toEqual(layBase.groups[id]);
    }
  });
});

describe('comparing two pictures', () => {
  const pic = (
    crossings: number,
    bends: number,
    railLen: number,
    over = 1,
    flowTurns = 0,
    zonesPassed = 0,
    tracks = 10,
    turned = 0,
    down = 0,
    unlike = 0,
  ): Drawn => ({
    lines: {
      crossings,
      sharedCrossings: 0,
      zonesPassed,
      railBends: bends,
      railWinds: 0,
      railLen,
      railLeft: 0,
      flowAgainst: 0,
      flowTurns,
      y1: 0,
    },
    over,
    tracks,
    turned,
    down,
    unlike,
  });

  it('counts a zone that a line runs through with neither of its ends in it', () => {
    // a tall zone between a and b: the way round it is longer than a line goes to keep out of it
    const at = (x: number, y: number) => ({ x, y, width: 176, height: 126 });
    const passed = (line: string): number => {
      const { document, flow } = flowOf(
        `node a\ngroup mid {\n  node m\n}\nnode b\nstep "S" {\n  ${line}\n}`,
      );
      const layout: Layout = {
        nodes: { a: at(0, 600), m: at(340, 1000), b: at(680, 600) },
        groups: { mid: { x: 300, y: 0, width: 256, height: 1300 } },
      };
      return measureRoutedRails(document, layout, flow).zonesPassed;
    };
    expect(passed('animate a --> b')).toBe(1);
    expect(passed('animate a --> m')).toBe(0);
    expect(passed('animate m --> b')).toBe(0);
  });

  it('counts the rows and columns the nodes stand in, and the branches out of their order, the lines down', () => {
    const { model } = flowOf(
      'node a\nnode b\nnode c\nnode d\nstep "S" {\n  animate a --> b\n  animate a --> c\n  animate a --> d\n}',
    );
    const at = (x: number, y: number) => ({ x, y, width: 176, height: 126 });
    const shape = (b: number, c: number, d: number) => {
      const nodes = { a: at(0, 0), b: at(300, b), c: at(300, c), d: at(300, d) };
      const { tracks, turned, down } = shapeOf(model, { nodes, groups: {} }, DEFAULT_FLOW_PARAMS);
      return { tracks, turned, down };
    };
    expect(shape(0, 200, 400)).toEqual({ tracks: 5, turned: 0, down: 1 });
    // b, told first, stands last: one branch to move
    expect(shape(400, 0, 200)).toEqual({ tracks: 5, turned: 1, down: 1 });
    expect(shape(400, 200, 0)).toEqual({ tracks: 5, turned: 2, down: 1 });
    // a few units off a row are not seen
    expect(shape(8, 200, 400)).toEqual({ tracks: 5, turned: 0, down: 1 });
    expect(shape(40, 200, 400)).toEqual({ tracks: 6, turned: 0, down: 1 });
  });

  it('adds up what a whole picture asks of its reader', () => {
    // a crossing is worth four bends, or ten node pitches of line
    expect(readingCost(pic(5, 13, 100))).toBeLessThan(readingCost(pic(6, 10, 100)));
    expect(readingCost(pic(5, 14, 100))).toBe(readingCost(pic(6, 10, 100)));
    // as much as a line through a zone it has nothing to do with
    expect(readingCost(pic(5, 10, 100, 1, 0, 1))).toBe(readingCost(pic(6, 10, 100)));
    expect(readingCost(pic(5, 10, 111))).toBeGreaterThan(readingCost(pic(6, 10, 100)));
    // a picture a tenth over the screen asks for a little more than half a crossing
    expect(readingCost(pic(5, 10, 100, 1.1))).toBeCloseTo(readingCost(pic(5, 10, 100)) + 0.6);
    // ten rows or columns more to stand in ask for as much as a crossing
    expect(readingCost(pic(5, 10, 100, 1, 0, 0, 20))).toBeCloseTo(readingCost(pic(6, 10, 100)));
    // a branch out of the order it is told in asks for as much as a bend
    expect(readingCost(pic(5, 10, 100, 1, 0, 0, 10, 1))).toBe(readingCost(pic(5, 11, 100)));
    // two groups built alike and not drawn so ask for as much as two
    expect(readingCost(pic(5, 10, 100, 1, 0, 0, 10, 0, 0, 1))).toBe(readingCost(pic(5, 12, 100)));
    // and a line of the flow that leads down, not to the right, for a little more than one
    expect(readingCost(pic(5, 10, 100, 1, 0, 0, 10, 0, 5))).toBeCloseTo(
      readingCost(pic(5, 16, 100)),
    );
    // the flow turning at a node asks for as much as a bend
    expect(readingCost(pic(5, 10, 100, 1, 1))).toBe(readingCost(pic(5, 11, 100)));
  });

  it('puts the rules before the lines: groups written `like` first, then the arrows', () => {
    expect(byRules({ unstacked: 0, astray: 3 }, { unstacked: 1, astray: 0 })).toBeLessThan(0);
    expect(byRules({ unstacked: 0, astray: 1 }, { unstacked: 0, astray: 0 })).toBeGreaterThan(0);
    expect(byRules({}, { unstacked: 0, astray: 0 })).toBe(0);
  });
});
