import { beforeEach, describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { topLevelGroups } from '../../model/zones';
import {
  adoptLayout,
  bareLayout,
  computeLayout,
  type Layout,
  NODE_SIZE,
  pendingLayout,
  planLayout,
  type Rect,
  rectContains,
  rectOverlaps,
  STATION_SIZE,
  stationRect,
  WINDOW_SIZE,
} from '../index';
import { crossingsOf, primaryCrossingsOf, type Segment } from '../links';
import { enclosingRect, STATION_CENTER, selfLoopRoom } from '../metrics';

function assertValidLayout(doc: DavDocument, layout: Layout): void {
  const loops = selfLoopRoom(doc);
  const nodeVisual = (id: string, r: Rect): Rect => {
    const room = loops.get(id) ?? 0;
    return { x: r.x, y: r.y - room, width: r.width, height: r.height + room };
  };
  for (const n of doc.nodes) {
    const r = layout.nodes[n.id];
    expect(r, `missing node ${n.id}`).toBeDefined();
    if (!r) continue;
    expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true);
    expect(r.width).toBeGreaterThan(0);
    expect(r.height).toBeGreaterThan(0);
    if (n.parentId) {
      const g = layout.groups[n.parentId];
      expect(g, `missing parent group ${n.parentId}`).toBeDefined();
      if (g) expect(rectContains(g, nodeVisual(n.id, r))).toBe(true);
    }
  }
  for (const g of doc.groups) {
    const r = layout.groups[g.id];
    expect(r, `missing group ${g.id}`).toBeDefined();
    if (!r) continue;
    expect(Number.isFinite(r.x) && Number.isFinite(r.y)).toBe(true);
    if (g.parentId) {
      const p = layout.groups[g.parentId];
      expect(p, `missing parent group ${g.parentId}`).toBeDefined();
      if (p) expect(rectContains(p, r)).toBe(true);
    }
  }
  for (let i = 0; i < doc.nodes.length; i++) {
    const a = doc.nodes[i];
    if (!a) continue;
    const ra = layout.nodes[a.id];
    if (!ra) continue;
    const va = nodeVisual(a.id, ra);
    for (let j = i + 1; j < doc.nodes.length; j++) {
      const b = doc.nodes[j];
      if (!b) continue;
      const rb = layout.nodes[b.id];
      if (!rb) continue;
      expect(rectOverlaps(va, nodeVisual(b.id, rb)), `${a.id} overlaps ${b.id}`).toBe(false);
    }
  }
  const topIds = topLevelGroups(doc.groups).map((g) => g.id);
  for (let i = 0; i < topIds.length; i++) {
    const a = topIds[i];
    if (!a) continue;
    const ra = layout.groups[a];
    if (!ra) continue;
    for (let j = i + 1; j < topIds.length; j++) {
      const b = topIds[j];
      if (!b) continue;
      const rb = layout.groups[b];
      if (!rb) continue;
      expect(rectOverlaps(ra, rb), `top groups ${a} and ${b} overlap`).toBe(false);
    }
  }
}

describe('Tier 5 adversarial hardening: Challenger #1 (T5-A1..T5-A11)', () => {
  beforeEach(() => adoptLayout('', undefined));

  it('T5-A4: tall stage columns split into sub-columns when unsplit aspect < 1.35', () => {
    const doc = parse(`
group hub "Hub" { node h0; node h1 }
group s0 "S0" { node s0a; node s0b }
group s1 "S1" { node s1a; node s1b }
group s2 "S2" { node s2a; node s2b }
group s3 "S3" { node s3a; node s3b }
group tail "Tail" { node t0; node t1 }
step "S0" {
  animate h0 --> s0a
  animate h0 --> s1a
  static s0b ..> t0
  static s1b ..> t0
  static h1 ..> s2a
  static h1 ..> s3a
  animate s2b --> t1
  animate s3b --> t1
}
`).document;
    const layout = computeLayout(doc);
    assertValidLayout(doc, layout);
    // The four stage zones do not stand in one tall column, and all stand after the hub and
    // before the tail: to the right of the hub or straight below it, to the left of the tail or
    // straight above it.
    const stages = ['s0', 's1', 's2', 's3'].map((id) => layout.groups[id] as Rect);
    expect(new Set(stages.map((r) => r.x)).size).toBeGreaterThanOrEqual(2);
    const hub = layout.groups.hub as Rect;
    const tail = layout.groups.tail as Rect;
    for (const r of stages) {
      expect(r.x > hub.x || (r.x === hub.x && r.y > hub.y)).toBe(true);
      expect(r.x < tail.x || (r.x === tail.x && r.y < tail.y)).toBe(true);
    }

    const fanDoc = parse(`
group root "Root" { node r }
${Array.from({ length: 12 }, (_, i) => `group g${i} "G${i}" { node n${i} }`).join('\n')}
step "Fan" {
  ${Array.from({ length: 12 }, (_, i) => `animate r --> n${i}`).join('\n  ')}
}
`).document;
    const fanLayout = computeLayout(fanDoc);
    assertValidLayout(fanDoc, fanLayout);
    const leafXs = Array.from({ length: 12 }, (_, i) => fanLayout.groups[`g${i}`]?.x ?? 0);
    expect(new Set(leafXs).size).toBeGreaterThanOrEqual(2);
  });
});

describe('Tier 5 adversarial hardening: Challenger #2 Sections A & B', () => {
  beforeEach(() => adoptLayout('', undefined));

  describe('Section A: zoneBlocks.ts & columns.ts', () => {
    it('0-group single self-loop and multi-row self-loops preserve 0.0-px drift and loop headroom', () => {
      const base1 = parse(`
node a_loop
step "S" { animate a_loop --> a_loop }
`).document;
      const ext1 = parse(`
node a_loop
node z_plain
step "S" { animate a_loop --> a_loop }
`).document;
      const lBase1 = computeLayout(base1);
      const lExt1 = computeLayout(ext1);
      assertValidLayout(ext1, lExt1);
      expect(lExt1.nodes.a_loop).toEqual(lBase1.nodes.a_loop);

      const nodes12 = Array.from(
        { length: 12 },
        (_, i) => `node n${String(i).padStart(2, '0')}`,
      ).join('\n');
      const loops12 = ['00', '03', '06', '09']
        .map((id) => `  animate n${id} --> n${id}`)
        .join('\n');
      const base12 = parse(`${nodes12}\nstep "S" {\n${loops12}\n}`).document;
      const ext12 = parse(
        `${nodes12}\nnode z_last_loop\nstep "S" {\n${loops12}\n  animate z_last_loop --> z_last_loop\n}`,
      ).document;
      const lBase12 = computeLayout(base12);
      const lExt12 = computeLayout(ext12);
      assertValidLayout(ext12, lExt12);
      for (let i = 0; i < 12; i++) {
        const id = `n${String(i).padStart(2, '0')}`;
        expect(lExt12.nodes[id]).toEqual(lBase12.nodes[id]);
      }
    });

    it('>= 2 mode preserves 0.0-px drift across all-isolated, multi-row wrap, aux-above, and isolated-animate cases', () => {
      // All-isolated >= 2 groups
      const isoBase = parse(`
group g1 { group g1_in { node x } }
group g2 { group g2_in {} }
step "S" { animate x --> x }
`).document;
      const isoExt = parse(`
group g1 { group g1_in { node x } }
group g2 { group g2_in {} }
node z_iso_loop
step "S" { animate x --> x; animate z_iso_loop --> z_iso_loop }
`).document;
      const lIsoB = computeLayout(isoBase);
      const lIsoE = computeLayout(isoExt);
      assertValidLayout(isoExt, lIsoE);
      expect(lIsoE.nodes.x).toEqual(lIsoB.nodes.x);
      expect(lIsoE.groups).toEqual(lIsoB.groups);

      // Multi-row isolated wrapping (10 isolated nodes with alternating self-loops)
      const iso10Nodes = Array.from({ length: 10 }, (_, i) => `node i${i}`).join('\n');
      const iso10Loops = Array.from(
        { length: 5 },
        (_, i) => `  animate i${i * 2} --> i${i * 2}`,
      ).join('\n');
      const wrapBase = parse(
        `group g0 { node a }\ngroup g1 { node b }\n${iso10Nodes}\nstep "S" {\n  animate a --> b\n${iso10Loops}\n}`,
      ).document;
      const wrapExt = parse(
        `group g0 { node a }\ngroup g1 { node b }\n${iso10Nodes}\nnode z_new_loop\nstep "S" {\n  animate a --> b\n${iso10Loops}\n  animate z_new_loop --> z_new_loop\n}`,
      ).document;
      const lWrapB = computeLayout(wrapBase);
      const lWrapE = computeLayout(wrapExt);
      assertValidLayout(wrapExt, lWrapE);
      for (const id of Object.keys(lWrapB.nodes))
        expect(lWrapE.nodes[id]).toEqual(lWrapB.nodes[id]);
      expect(lWrapE.groups).toEqual(lWrapB.groups);

      // Auxiliary band above primary + append z_loop
      const auxBase = parse(`
group s { node s0; node s1 }
group d { node d0; node d1 }
group aux_top { node at }
step "S" {
  animate s0 --> d0
  animate s1 --> d1
  static s0 ..> at
  static d0 ..> at
}
`).document;
      const auxExt = parse(`
group s { node s0; node s1 }
group d { node d0; node d1 }
group aux_top { node at }
node z_loop
step "S" {
  animate s0 --> d0
  animate s1 --> d1
  static s0 ..> at
  static d0 ..> at
  animate z_loop --> z_loop
}
`).document;
      const lAuxB = computeLayout(auxBase);
      const lAuxE = computeLayout(auxExt);
      assertValidLayout(auxExt, lAuxE);
      for (const id of Object.keys(lAuxB.nodes)) expect(lAuxE.nodes[id]).toEqual(lAuxB.nodes[id]);
      expect(lAuxE.groups).toEqual(lAuxB.groups);

      // Isolated animated group appended to static-only connected zones
      const statBase = parse(`
group g0 { node n0 }
group g1 { node n1 }
group g2 { node n2 }
group g3 { node n3 }
step "S" {
  static n0 --> n1
  static n1 --> n2
  static n2 --> n3
}
`).document;
      const statExt = parse(`
group g0 { node n0 }
group g1 { node n1 }
group g2 { node n2 }
group g3 { node n3 }
group iso_anim { node ia; node ib }
step "S" {
  static n0 --> n1
  static n1 --> n2
  static n2 --> n3
  animate ia --> ib
}
`).document;
      const lStatB = computeLayout(statBase);
      const lStatE = computeLayout(statExt);
      assertValidLayout(statExt, lStatE);
      for (const id of ['n0', 'n1', 'n2', 'n3']) expect(lStatE.nodes[id]).toEqual(lStatB.nodes[id]);
      for (const id of ['g0', 'g1', 'g2', 'g3'])
        expect(lStatE.groups[id]).toEqual(lStatB.groups[id]);
    });

    it('handles prototype-keyed IDs (__proto__, constructor, toString, valueOf) safely in both modes', () => {
      const protoDocs: DavDocument[] = [
        {
          title: 'Proto1',
          groups: [{ id: '__proto__', label: 'P' }],
          nodes: [
            { id: 'constructor', label: 'C', icon: 'server', visible: true, parentId: '__proto__' },
            { id: 'toString', label: 'T', icon: 'server', visible: true },
            { id: 'valueOf', label: 'V', icon: 'server', visible: true },
          ],
          steps: [
            {
              index: 0,
              title: 'S',
              description: '',
              focus: [],
              states: [],
              animations: [
                {
                  from: 'constructor',
                  to: 'toString',
                  style: 'solid',
                  direction: 'forward',
                  parallel: false,
                },
              ],
              statics: [],
            },
          ],
        },
        {
          title: 'Proto2',
          groups: [
            { id: '__proto__', label: 'P1' },
            { id: 'constructor', label: 'P2' },
          ],
          nodes: [
            { id: 'toString', label: 'T', icon: 'server', visible: true, parentId: '__proto__' },
            { id: 'valueOf', label: 'V', icon: 'server', visible: true, parentId: 'constructor' },
          ],
          steps: [
            {
              index: 0,
              title: 'S',
              description: '',
              focus: [],
              states: [],
              animations: [
                {
                  from: 'toString',
                  to: 'valueOf',
                  style: 'solid',
                  direction: 'forward',
                  parallel: false,
                },
              ],
              statics: [],
            },
          ],
        },
      ];
      for (const doc of protoDocs) {
        const lay = computeLayout(doc);
        assertValidLayout(doc, lay);
        for (const n of doc.nodes) expect(Object.hasOwn(lay.nodes, n.id)).toBe(true);
        for (const g of doc.groups) expect(Object.hasOwn(lay.groups, g.id)).toBe(true);
        expect(({} as Record<string, unknown>).polluted).toBeUndefined();
      }
    });

    it('gives prototype-keyed IDs back their plain keys in a layout copied by a worker or JSON', () => {
      const rect = { x: 1, y: 2, width: 3, height: 4 };
      const json = JSON.stringify(rect);
      const copies: Layout[] = [
        structuredClone({ nodes: { a: rect }, groups: { constructor: rect } }),
        JSON.parse(`{"nodes":{"a":${json}},"groups":{"constructor":${json},"__proto__":${json}}}`),
      ];
      for (const copy of copies) {
        // a plain object answers for names it does not hold
        expect(copy.nodes.toString).toBeDefined();
        const bare = bareLayout(copy);
        expect(bare.nodes.toString).toBeUndefined();
        expect(bare.nodes.constructor).toBeUndefined();
        expect(bare.nodes.a).toEqual(rect);
        expect(bare.groups.constructor).toEqual(rect);
      }
      expect(Object.hasOwn(bareLayout(copies[1] as Layout).groups, '__proto__')).toBe(true);

      // what the preview adopts from its worker
      const nodes = Array.from({ length: 9 }, (_, i) => `  node n${i} "N${i}" [icon: server]`);
      const doc = parse(`group constructor "C" {\n${nodes.join('\n')}\n}\n`).document;
      const job = pendingLayout(doc);
      expect(job).toBeDefined();
      adoptLayout(job?.key ?? '', structuredClone(planLayout(doc)));
      const adopted = computeLayout(doc);
      expect(adopted.nodes.toString).toBeUndefined();
      expect(Object.hasOwn(adopted.groups, 'constructor')).toBe(true);
      adoptLayout('', undefined);
    });
  });

  describe('Section B: flow.ts, index.ts, ranks.ts, links.ts, metrics.ts', () => {
    it('links.ts treats collinear overlaps and T-junctions as 0 crossings, and primaryCrossingsOf ignores non-primary', () => {
      const colA: Segment = { from: 'a', to: 'b', ax: 0, ay: 0, bx: 100, by: 0 };
      const colB: Segment = { from: 'c', to: 'd', ax: 20, ay: 0, bx: 120, by: 0 };
      expect(crossingsOf([colA, colB])).toBe(0);

      const tA: Segment = { from: 'a', to: 'b', ax: 0, ay: 50, bx: 100, by: 50 };
      const tB: Segment = { from: 'c', to: 'd', ax: 50, ay: 0, bx: 50, by: 50 };
      expect(crossingsOf([tA, tB])).toBe(0);

      const lay: Layout = {
        nodes: {
          a: { x: 0, y: 0, ...NODE_SIZE },
          b: { x: 400, y: 200, ...NODE_SIZE },
          c: { x: 0, y: 200, ...NODE_SIZE },
          d: { x: 400, y: 0, ...NODE_SIZE },
        },
        groups: {},
      };
      expect(
        primaryCrossingsOf(
          [
            { from: 'a', to: 'b', role: 'static' },
            { from: 'c', to: 'd', role: 'return' },
          ],
          lay,
        ),
      ).toBe(0);
      expect(
        primaryCrossingsOf(
          [
            { from: 'a', to: 'b', role: 'primary' },
            { from: 'c', to: 'd', role: 'primary' },
          ],
          lay,
        ),
      ).toBe(1);
    });

    it('metrics.ts stationRect, enclosingRect, rectOverlaps, and rectContains boundaries', () => {
      const node: Rect = { x: 100, y: 200, ...NODE_SIZE };
      const scr = stationRect(node, 'screen');
      expect(scr.width).toBe(WINDOW_SIZE.width);
      expect(scr.height).toBe(WINDOW_SIZE.height);
      const mdl = stationRect(node, 'modal');
      expect(mdl.width).toBe(WINDOW_SIZE.width);
      const srv = stationRect(node, 'server');
      expect(srv.width).toBe(STATION_SIZE);
      expect(srv.height).toBe(STATION_SIZE);
      expect(scr.y + scr.height / 2).toBe(node.y + STATION_CENTER);

      expect(enclosingRect([])).toEqual({ x: 40, y: 40, width: 0, height: 0 });
      expect(
        rectOverlaps(
          { x: 0, y: 0, width: 100, height: 100 },
          { x: 100, y: 0, width: 100, height: 100 },
        ),
      ).toBe(false);
      expect(
        rectContains(
          { x: 10, y: 20, width: 100, height: 50 },
          { x: 10, y: 20, width: 100, height: 50 },
        ),
      ).toBe(true);
    });
  });
});
