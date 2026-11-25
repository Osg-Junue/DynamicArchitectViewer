import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { polishBoundaryAlignment } from '../externalActorAlign';
import { computeLayout } from '../index';
import {
  adjustEnclosingAncestors,
  areGroupMembersAligned,
  bboxSize,
  directChildrenOfParent,
  getLayoutTreeIndex,
  isOneWaySerialPair,
  normalizeOrigin,
  pushOverlappingSiblings,
  rectOfItem,
  shiftSubtree,
  stampBlockAt,
} from '../layoutGeom';
import { GROUP_PADDING, groupHeaderHeight, type Layout, ORIGIN, rectOverlaps } from '../metrics';

const FIXTURES_DIR = resolve(__dirname, '../../scene/__tests__/fixtures');

function parseDoc(src: string): DavDocument {
  const parsed = parse(src);
  expect(parsed.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return parsed.document;
}

function renameDocIds(
  doc: DavDocument,
  reverse: boolean,
): { renamed: DavDocument; idMap: Map<string, string> } {
  const allGroups = doc.groups.map((g) => g.id);
  const allNodes = doc.nodes.map((n) => n.id);
  const total = allGroups.length + allNodes.length;
  const idMap = new Map<string, string>();
  let idx = 0;
  for (const id of [...allGroups, ...allNodes]) {
    const num = reverse ? total - idx : idx + 1;
    idMap.set(id, `id_${String(num).padStart(4, '0')}`);
    idx++;
  }
  const m = (id: string) => idMap.get(id) ?? id;
  const renamed: DavDocument = {
    ...doc,
    groups: doc.groups.map((g) => ({
      ...g,
      id: m(g.id),
      ...(g.parentId !== undefined ? { parentId: m(g.parentId) } : {}),
      ...(g.like !== undefined ? { like: m(g.like) } : {}),
    })),
    nodes: doc.nodes.map((n) => ({
      ...n,
      id: m(n.id),
      ...(n.parentId !== undefined ? { parentId: m(n.parentId) } : {}),
    })),
    steps: doc.steps.map((st) => ({
      ...st,
      focus: st.focus.map(m),
      states: st.states.map((s) => ({ ...s, target: m(s.target) })),
      animations: st.animations.map((a) => ({ ...a, from: m(a.from), to: m(a.to) })),
      statics: st.statics.map((s) => ({ ...s, from: m(s.from), to: m(s.to) })),
    })),
  };
  return { renamed, idMap };
}

describe('layoutGeom: shared layout geometry and serial-pair helpers', () => {
  it('builds and caches LayoutTreeIndex with border-mount filtering', () => {
    const doc = parseDoc(`
group cloud "Cloud" {
  node gw "GW" [mount: border]
  group sub "Sub" {
    node a "A"
    node b "B"
  }
}
node ext "Ext"
step "s1" {
  animate ext --> gw
  animate gw --> a
  animate a --> b
}
`);
    const idx1 = getLayoutTreeIndex(doc);
    const idx2 = getLayoutTreeIndex(doc);
    expect(idx1).toBe(idx2);
    expect(idx1.hasBorderMounts).toBe(true);
    expect(idx1.childGroups.get('cloud')).toEqual(['sub']);
    expect(idx1.directNonMountNodes.get('cloud')).toEqual([]);
    expect(idx1.descGroups.get('cloud')).toEqual(['cloud', 'sub']);
    expect(idx1.descNodeIds.get('cloud')).toEqual(['gw', 'a', 'b']);
    expect(idx1.declOrder.get('cloud')).toBeLessThan(idx1.declOrder.get('sub') ?? -1);
  });

  it('computes bboxSize, rectOfItem, directChildrenOfParent, shiftSubtree, stampBlockAt, and normalizeOrigin', () => {
    const doc = parseDoc(`
group outer "Outer" {
  node bdr "BDR" [mount: border]
  group inner "Inner" { node n1 "N1" }
}
node free "Free"
step "s1" { animate free --> n1 }
`);
    expect(bboxSize({ nodes: {}, groups: {} })).toEqual({
      x: 0,
      y: 0,
      width: 0,
      height: 0,
      area: 0,
    });

    const layout: Layout = {
      groups: {
        outer: { x: 100, y: 100, width: 300, height: 220 },
        inner: { x: 120, y: 140, width: 180, height: 120 },
      },
      nodes: {
        bdr: { x: 90, y: 180, width: 140, height: 60 },
        n1: { x: 140, y: 170, width: 140, height: 60 },
        free: { x: -20, y: 10, width: 140, height: 60 },
      },
    };
    const idx = getLayoutTreeIndex(doc);
    expect(directChildrenOfParent(doc, layout, null)).toEqual(['outer', 'free']);
    expect(directChildrenOfParent(doc, layout, 'outer')).toEqual(['inner']);
    expect(rectOfItem(layout, 'inner', idx.groupById)?.x).toBe(120);
    expect(rectOfItem(layout, 'free', idx.groupById)?.x).toBe(-20);

    shiftSubtree(layout, idx, 'outer', 50, -25);
    expect(layout.groups.outer?.x).toBe(150);
    expect(layout.groups.inner?.x).toBe(170);
    expect(layout.nodes.n1?.x).toBe(190);
    expect(layout.nodes.n1?.y).toBe(145);
    expect(layout.nodes.free?.x).toBe(-20);

    normalizeOrigin(layout);
    expect(bboxSize(layout).x).toBe(ORIGIN.x);
    expect(bboxSize(layout).y).toBe(ORIGIN.y);

    stampBlockAt(
      layout,
      'inner',
      {
        width: 200,
        height: 150,
        groups: new Map([['inner', { x: 0, y: 0, width: 200, height: 150 }]]),
        nodes: new Map([['n1', { x: 20, y: 40, width: 140, height: 60 }]]),
      },
      300,
      400,
    );
    expect(layout.groups.inner).toEqual({ x: 300, y: 400, width: 200, height: 150 });
    expect(layout.nodes.n1).toEqual({ x: 320, y: 440, width: 140, height: 60 });
  });

  it('checks areGroupMembersAligned on row, column, misaligned, and overlapping rects', () => {
    const rowLayout: Layout = {
      groups: {
        a: { x: 40, y: 100, width: 200, height: 300 },
        b: { x: 300, y: 104, width: 220, height: 302 },
      },
      nodes: {},
    };
    expect(areGroupMembersAligned(rowLayout, ['a', 'b'], 8)).toBe(true);
    expect(areGroupMembersAligned(rowLayout, ['a', 'b'], 2)).toBe(false);

    const colLayout: Layout = {
      groups: {
        a: { x: 100, y: 40, width: 240, height: 180 },
        b: { x: 103, y: 260, width: 242, height: 200 },
      },
      nodes: {},
    };
    expect(areGroupMembersAligned(colLayout, ['a', 'b'], 8)).toBe(true);

    const overlapLayout: Layout = {
      groups: {
        a: { x: 100, y: 100, width: 200, height: 200 },
        b: { x: 200, y: 100, width: 200, height: 200 },
      },
      nodes: {},
    };
    expect(areGroupMembersAligned(overlapLayout, ['a', 'b'], 8)).toBe(false);
  });

  it('pushes overlapping siblings respecting lockedIds, externalIn, and externalOut', () => {
    const doc = parseDoc(`
group ext_in "In" { node u "U" }
group core "Core" { node c "C" }
group ext_out "Out" { node d "D" }
step "s1" {
  animate u --> c
  animate c --> d
}
`);
    const layout: Layout = {
      groups: {
        ext_in: { x: 220, y: 100, width: 180, height: 160 },
        core: { x: 200, y: 100, width: 240, height: 160 },
        ext_out: { x: 210, y: 100, width: 180, height: 160 },
      },
      nodes: {
        u: { x: 240, y: 140, width: 140, height: 60 },
        c: { x: 240, y: 140, width: 140, height: 60 },
        d: { x: 240, y: 140, width: 140, height: 60 },
      },
    };
    pushOverlappingSiblings(doc, layout, null, new Set(['core']), 'x', {
      externalIn: new Set(['ext_in']),
      externalOut: new Set(['ext_out']),
    });
    const rIn = layout.groups.ext_in;
    const rCore = layout.groups.core;
    const rOut = layout.groups.ext_out;
    expect(rCore).toEqual({ x: 200, y: 100, width: 240, height: 160 });
    expect(rIn && rCore && rIn.x + rIn.width).toBeLessThan(rCore?.x ?? 0);
    expect(rOut && rCore && rOut.x).toBeGreaterThan((rCore?.x ?? 0) + (rCore?.width ?? 0));
    expect(rIn && rCore && rectOverlaps(rIn, rCore)).toBe(false);
    expect(rOut && rCore && rectOverlaps(rOut, rCore)).toBe(false);
  });

  it('expands and shrinks enclosing ancestors while clearing uncle siblings', () => {
    const doc = parseDoc(`
group parent "Parent" {
  group child "Child" { node a "A" }
}
group uncle "Uncle" { node b "B" }
step "s1" { animate a --> b }
`);
    const layout: Layout = {
      groups: {
        parent: { x: 40, y: 40, width: 260, height: 180 },
        child: { x: 56, y: 80, width: 420, height: 220 },
        uncle: { x: 340, y: 60, width: 200, height: 160 },
      },
      nodes: {
        a: { x: 80, y: 120, width: 140, height: 60 },
        b: { x: 360, y: 100, width: 140, height: 60 },
      },
    };
    adjustEnclosingAncestors(doc, layout, 'parent', { allowShrink: false });
    const p = layout.groups.parent;
    const u = layout.groups.uncle;
    expect(p?.width).toBeGreaterThanOrEqual(420 + GROUP_PADDING * 2);
    expect(p && u && rectOverlaps(p, u)).toBe(false);

    // Shrink back after child shrinks
    if (layout.groups.child) {
      layout.groups.child.width = 180;
      layout.groups.child.height = 100;
    }
    adjustEnclosingAncestors(doc, layout, 'parent', { allowShrink: true });
    const pShrunk = layout.groups.parent;
    const hdr = groupHeaderHeight('Parent', pShrunk?.width ?? 0, false);
    expect(pShrunk?.width).toBeLessThan(400);
    expect(pShrunk?.height).toBe(hdr + GROUP_PADDING * 2 + 100);
  });

  it('classifies direct, transitive, static-linked, and fan-in pairs via isOneWaySerialPair', () => {
    const doc = parseDoc(`
group a "A" { node a1 "A1" }
group b "B" { node b1 "B1" }
group c "C" { node c1 "C1" }
group d "D" { node d1 "D1" }
group e "E" { node e1 "E1" }
step "s1" {
  animate a1 --> b1
  animate b1 --> c1
  static a1 ..> d1
  animate a1 --> d1
  animate e1 --> c1
}
`);
    // Direct one-way serial pipeline with no external fan-in into b
    expect(isOneWaySerialPair(doc, 'a', 'b')).toBe(true);
    expect(isOneWaySerialPair(doc, 'b', 'a')).toBe(true);
    // Transitive a -> b -> c is NOT strictly serial because e also feeds c from outside a's cone
    expect(isOneWaySerialPair(doc, 'a', 'c')).toBe(false);
    // Static edge between a and d disqualifies strict serial pipeline
    expect(isOneWaySerialPair(doc, 'a', 'd')).toBe(false);
  });
});

describe('nestedZone Subcase 1 ID-rename invariance', () => {
  it('produces identical layouts under forward and reverse ID renames for disconnected composite containers', () => {
    const fixture = readFileSync(resolve(FIXTURES_DIR, '07-zero-trust-nested.dav'), 'utf8');
    const docs = [
      parseDoc(fixture),
      parseDoc(`
group cust "Customer" {
  group it "IT" {
    node i1 "I1"
    node i2 "I2"
    node i3 "I3"
  }
  group usr "Users" {
    node u1 "U1"
    node u2 "U2"
  }
}
group cloud "Cloud" {
  group idp "IdP" { node id1 "ID1" }
  group edge "Edge" { node e1 "E1" }
  group data "Data" { node d1 "D1" }
  group ana "Ana" { node a1 "A1" }
}
step "s1" {
  animate u1 --> e1
  animate u2 --> e1
  animate u1 --> id1
  animate u2 --> d1
  animate u2 --> a1
  animate i1 --> id1
  animate i2 --> id1
  animate i3 --> e1
  animate i3 --> d1
  animate id1 --> e1
  animate e1 --> d1
  animate d1 --> a1
}
step "s2" {
  animate id1 --> i1
  animate id1 --> i2
}
`),
    ];

    for (const doc of docs) {
      const base = computeLayout(doc);
      for (const reverse of [false, true]) {
        const { renamed, idMap } = renameDocIds(doc, reverse);
        const ren = computeLayout(renamed);
        for (const g of doc.groups) {
          const r1 = base.groups[g.id];
          const r2 = ren.groups[idMap.get(g.id) ?? ''];
          expect(r1).toBeDefined();
          expect(r2).toEqual(r1);
        }
        for (const n of doc.nodes) {
          const r1 = base.nodes[n.id];
          const r2 = ren.nodes[idMap.get(n.id) ?? ''];
          expect(r1).toBeDefined();
          expect(r2).toEqual(r1);
        }
      }
    }
  });
});

describe('polishBoundaryAlignment: reversed external actors and corridor intrusion nudges', () => {
  it('relocates an ungrouped actor stranded left of its primary feeder group to a right-edge slot', () => {
    const doc = parseDoc(`
group office "Office" {
  node core "Core"
  node utm "UTM"
}
group branch "Branch" { node br "BR" }
node wan "WAN"
node backup "Backup"
step "s1" {
  animate br --> wan
  animate wan --> utm
  animate utm --> core
}
step "s2" {
  animate utm ..> backup
  animate backup ..> wan
}
`);
    const layout: Layout = {
      groups: {
        branch: { x: 40, y: 200, width: 240, height: 168 },
        office: { x: 40, y: 400, width: 520, height: 220 },
      },
      nodes: {
        br: { x: 70, y: 240, width: 176, height: 118 },
        core: { x: 70, y: 440, width: 176, height: 118 },
        utm: { x: 350, y: 440, width: 176, height: 118 },
        wan: { x: 276, y: 52, width: 176, height: 118 },
        backup: { x: 40, y: 52, width: 176, height: 118 },
      },
    };
    const polished = polishBoundaryAlignment(doc, layout);
    const utmR = polished.nodes.utm;
    const backupR = polished.nodes.backup;
    expect(utmR).toBeDefined();
    expect(backupR).toBeDefined();
    expect((backupR?.x ?? 0) + (backupR?.width ?? 0) / 2).toBeGreaterThan(
      (utmR?.x ?? 0) + (utmR?.width ?? 0) / 2,
    );
  });

  it('lifts a top-band group overhanging a primary corridor by <= 48 px and flush-aligns same-stage columns', () => {
    const liftDoc = parseDoc(`
group app "App" {
  node a1 "A1"
  node a2 "A2"
}
group db "DB" { node d1 "D1" }
group ext "Ext" { node e1 "E1" }
step "s1" {
  animate a1 --> d1
  static a2 <-> e1
}
`);
    const liftLayout: Layout = {
      groups: {
        app: { x: 40, y: 278, width: 420, height: 220 },
        db: { x: 520, y: 242, width: 208, height: 320 },
        ext: { x: 280, y: 82, width: 208, height: 168 }, // bottom=250 overhangs db.y=242 by 8px
      },
      nodes: {
        a1: { x: 60, y: 318, width: 176, height: 118 },
        a2: { x: 260, y: 318, width: 176, height: 118 },
        d1: { x: 536, y: 282, width: 176, height: 118 },
        e1: { x: 296, y: 116, width: 176, height: 118 },
      },
    };
    const lifted = polishBoundaryAlignment(liftDoc, liftLayout);
    expect((lifted.groups.ext?.y ?? 999) + (lifted.groups.ext?.height ?? 0)).toBeLessThanOrEqual(
      lifted.groups.db?.y ?? 0,
    );

    const flushDoc = parseDoc(`
group spoke1 "Spoke 1" { node s1 "S1" }
group spoke2 "Spoke 2" { node s2 "S2" }
group hub "Hub" { node h1 "H1" }
step "s1" {
  animate s1 --> h1
  animate s2 --> h1
}
`);
    const flushLayout: Layout = {
      groups: {
        spoke1: { x: 184, y: 46, width: 320, height: 200 },
        spoke2: { x: 210, y: 300, width: 320, height: 200 }, // +26px right of spoke1
        hub: { x: 640, y: 180, width: 320, height: 220 },
      },
      nodes: {
        s1: { x: 200, y: 86, width: 176, height: 118 },
        s2: { x: 226, y: 340, width: 176, height: 118 },
        h1: { x: 656, y: 220, width: 176, height: 118 },
      },
    };
    const flushed = polishBoundaryAlignment(flushDoc, flushLayout);
    expect(flushed.groups.spoke2?.x).toBe(184);
  });

  it('lays out animate group endpoints cleanly across single-group, multi-group, nested, and self-loop cases', () => {
    const singleGroupDoc = parseDoc(`
node ext "External"
node orphan "Orphan"
group vpc "VPC" {
  node api "API"
  node db "DB"
}
node sink "Sink"
step "Flow" {
  animate ext --> vpc : "Ingress"
  animate api --> db : "Query"
  animate vpc --> sink : "Audit"
}
`);
    const singleLay = computeLayout(singleGroupDoc);
    expect(singleLay.nodes.ext && singleLay.groups.vpc && singleLay.nodes.sink).toBeDefined();
    expect((singleLay.nodes.ext?.x ?? 9999) + (singleLay.nodes.ext?.width ?? 0)).toBeLessThan(
      singleLay.groups.vpc?.x ?? 0,
    );
    expect((singleLay.groups.vpc?.x ?? 9999) + (singleLay.groups.vpc?.width ?? 0)).toBeLessThan(
      singleLay.nodes.sink?.x ?? 0,
    );
    expect(
      rectOverlaps(
        singleLay.nodes.ext as NonNullable<typeof singleLay.nodes.ext>,
        singleLay.groups.vpc as NonNullable<typeof singleLay.groups.vpc>,
      ),
    ).toBe(false);
    expect(
      rectOverlaps(
        singleLay.nodes.orphan as NonNullable<typeof singleLay.nodes.orphan>,
        singleLay.groups.vpc as NonNullable<typeof singleLay.groups.vpc>,
      ),
    ).toBe(false);

    const multiGroupDoc = parseDoc(`
node client "Client"
node orphan "Orphan"
group app "App" {
  node web "Web"
  group worker "Worker" {
    node job "Job"
  }
}
group store "Store" {
  node db "DB"
}
step "Flow" {
  animate client --> app : "Request"
  animate web --> worker : "Dispatch"
  animate app --> store : "Persist"
  animate store --> store : "Compact"
}
`);
    const multiLay = computeLayout(multiGroupDoc);
    const rClient = multiLay.nodes.client;
    const rApp = multiLay.groups.app;
    const rStore = multiLay.groups.store;
    const rWorker = multiLay.groups.worker;
    expect(rClient && rApp && rStore && rWorker).toBeDefined();
    expect((rClient?.x ?? 9999) + (rClient?.width ?? 0)).toBeLessThan(rApp?.x ?? 0);
    expect((rApp?.x ?? 9999) + (rApp?.width ?? 0)).toBeLessThan(rStore?.x ?? 0);
    expect(
      rectOverlaps(rApp as NonNullable<typeof rApp>, rStore as NonNullable<typeof rStore>),
    ).toBe(false);
  });
});
