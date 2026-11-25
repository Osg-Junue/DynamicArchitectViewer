import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { optimizeExternalBoundaryGroups, reshapeSharedFoundations } from '../boundaryOptimize';
import { computeLayout, getRailEvaluator, type Layout } from '../index';
import { reshapeSharedLeafGroup } from '../leafReshape';
import { checkStructure, cloneLayout, DEFAULT_RULE_CONFIG, isTwinAligned } from '../selectionRule';
import { alignSiblingTwins } from '../twinAlign';

const ROOT = join(__dirname, '../../../../..');
const FIX_05 = join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures/05-multi-region.dav');

function addLikeToGroup(src: string, gid: string, target: string): string {
  return src.replace(
    new RegExp(`(group ${gid} "[^"]*")\\s*(?:\\[([^\\]]*)\\])?\\s*\\{`),
    (_m, head: string, attrs: string | undefined) =>
      attrs?.trim()
        ? `${head} [${attrs.trim()}, like: ${target}] {`
        : `${head} [like: ${target}] {`,
  );
}

function removeNode(src: string, nid: string): string {
  return src
    .split(/\r?\n/)
    .filter((line) => !new RegExp(`\\b${nid}\\b`).test(line))
    .join('\n');
}

function expectSameFrameSize(layout: Layout, a: string, b: string): void {
  const ra = layout.groups[a];
  const rb = layout.groups[b];
  expect(ra).toBeDefined();
  expect(rb).toBeDefined();
  if (!ra || !rb) return;
  expect(Math.abs(ra.width - rb.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(ra.height - rb.height)).toBeLessThanOrEqual(1);
}

function expectSameRelPos(layout: Layout, ga: string, na: string, gb: string, nb: string): void {
  const rga = layout.groups[ga];
  const rna = layout.nodes[na];
  const rgb = layout.groups[gb];
  const rnb = layout.nodes[nb];
  expect(rga && rna && rgb && rnb).toBeTruthy();
  if (!rga || !rna || !rgb || !rnb) return;
  expect(Math.abs(rna.x - rga.x - (rnb.x - rgb.x))).toBeLessThanOrEqual(1);
  expect(Math.abs(rna.y - rga.y - (rnb.y - rgb.y))).toBeLessThanOrEqual(1);
}

function isBetweenPaired(layout: Layout, a: string, b: string, bridge: string): boolean {
  const ra = layout.groups[a];
  const rb = layout.groups[b];
  const rs = layout.groups[bridge];
  if (!ra || !rb || !rs) return false;
  const cx = rs.x + rs.width / 2;
  const cy = rs.y + rs.height / 2;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const colAligned = Math.abs(ra.x - rb.x) <= tol;
  const rowAligned = Math.abs(ra.y - rb.y) <= tol;
  if (colAligned) {
    const topEnd = Math.min(ra.y + ra.height, rb.y + rb.height);
    const botStart = Math.max(ra.y, rb.y);
    return cy >= topEnd - tol && cy <= botStart + tol;
  }
  if (rowAligned) {
    const leftEnd = Math.min(ra.x + ra.width, rb.x + rb.width);
    const rightStart = Math.max(ra.x, rb.x);
    return cx >= leftEnd - tol && cx <= rightStart + tol;
  }
  return false;
}

describe('sharedBridgeArrange: flexible shared-group reshaping and paired-bridge placement', () => {
  it('reshapes shared horizontally between tokyo and osaka on 05-multi-region (no like)', () => {
    const dsl = readFileSync(FIX_05, 'utf8');
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);

    const shared = layout.groups.shared;
    const global = layout.groups.global;
    const dr = layout.groups.dr;
    const tokyo = layout.groups.tokyo;
    const osaka = layout.groups.osaka;
    expect(shared && global && dr && tokyo && osaka).toBeTruthy();
    if (!shared || !global || !dr || !tokyo || !osaka) return;

    // `shared` reshaped horizontally (横長) and sandwiched between `tokyo` and `osaka`
    expect(shared.width).toBeGreaterThan(shared.height);
    expect(isBetweenPaired(layout, 'tokyo', 'osaka', 'shared')).toBe(true);
    // External entry (`global`) stays outer-left; external exit (`dr`) stays outer-right
    expect(global.x).toBeLessThan(Math.min(tokyo.x, osaka.x, shared.x));
    expect(dr.x + dr.width).toBeGreaterThan(
      Math.max(tokyo.x + tokyo.width, osaka.x + osaka.width, shared.x + shared.width),
    );

    const railEval = getRailEvaluator();
    expect(railEval).toBeDefined();
    if (railEval) {
      const m = railEval(document, layout);
      expect(m.crossings).toBeLessThanOrEqual(8);
      expect(m.y1).toBeLessThan(5.6);
    }
  });

  it('places and reshapes shared cleanly on 05-multi-region with like: tokyo (6v6, ab02, -o_app1)', () => {
    const baseDsl = readFileSync(FIX_05, 'utf8');
    const likeDsl = addLikeToGroup(baseDsl, 'osaka', 'tokyo');
    const railEval = getRailEvaluator();
    expect(railEval).toBeDefined();

    const cases: Array<{ name: string; src: string; maxY1: number }> = [
      { name: '6v6', src: likeDsl, maxY1: 6.45 },
      { name: 'ab02(-o_cache)', src: removeNode(likeDsl, 'o_cache'), maxY1: 6.2 },
      { name: '-o_app1', src: removeNode(likeDsl, 'o_app1'), maxY1: 5.9 },
    ];

    for (const c of cases) {
      const { document, diagnostics } = parse(c.src);
      expect(
        diagnostics.filter((d) => d.severity === 'error'),
        c.name,
      ).toEqual([]);

      const layout = computeLayout(document);
      expect(checkStructure(document, layout), c.name).toEqual([]);
      expectSameFrameSize(layout, 'tokyo', 'osaka');
      expect(isTwinAligned(layout, 'tokyo', 'osaka'), c.name).toBe(true);
      expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
      expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');

      const shared = layout.groups.shared;
      expect(shared, c.name).toBeDefined();
      if (!shared) continue;
      expect(shared.width, `${c.name} shared horizontal/compact`).toBeGreaterThan(shared.height);
      expect(isBetweenPaired(layout, 'tokyo', 'osaka', 'shared'), `${c.name} sandwiched`).toBe(
        true,
      );

      if (railEval) {
        const m = railEval(document, layout);
        expect(m.y1, `${c.name} Y1`).toBeLessThan(c.maxY1);
      }
    }
  });

  it('reshapeSharedLeafGroup supports horizontal (4x1), 2x2, vertical (1x4), peer ordering, and DAG monotonicity', () => {
    const dsl = `
group left_z "Left" {
  node l1 "L1" [icon: api]
}
group right_z "Right" {
  node r1 "R1" [icon: database]
}
group hub "Hub" {
  node s1 "S1" [icon: cache]
  node s2 "S2" [icon: queue]
  node s3 "S3" [icon: storage]
  node s4 "S4" [icon: monitor]
}
step "Links" {
  static l1 ..> s4
  static l1 ..> s3
  static s2 ..> r1
  static s1 ..> r1
}
`;
    const { document } = parse(dsl);
    const base = computeLayout(document);
    // Place left_z far left, right_z far right so barycenter ordering is unmistakable
    const peerL = cloneLayout(base);
    if (peerL.nodes.l1) peerL.nodes.l1.x = 40;
    if (peerL.nodes.r1) peerL.nodes.r1.x = 1400;

    // Horizontal 4x1 strip
    const horiz = cloneLayout(peerL);
    expect(
      reshapeSharedLeafGroup(document, horiz, 'hub', {
        cols: 4,
        x: 300,
        y: 400,
        peerLayout: peerL,
      }),
    ).toBe(true);
    const hHub = horiz.groups.hub;
    expect(hHub).toBeDefined();
    if (hHub) expect(hHub.width).toBeGreaterThan(hHub.height * 2);
    // Nodes connected to left peer (`s3`, `s4`) must sit to the left of nodes connected to right peer (`s1`, `s2`)
    expect(Math.max(horiz.nodes.s3?.x ?? 0, horiz.nodes.s4?.x ?? 0)).toBeLessThan(
      Math.min(horiz.nodes.s1?.x ?? 0, horiz.nodes.s2?.x ?? 0),
    );

    // Vertical 1x4 strip
    const vert = cloneLayout(peerL);
    expect(
      reshapeSharedLeafGroup(document, vert, 'hub', { cols: 1, x: 700, y: 100, peerLayout: peerL }),
    ).toBe(true);
    const vHub = vert.groups.hub;
    expect(vHub).toBeDefined();
    if (vHub) expect(vHub.height).toBeGreaterThan(vHub.width * 2);

    // 2x2 grid
    const grid = cloneLayout(peerL);
    expect(
      reshapeSharedLeafGroup(document, grid, 'hub', { cols: 2, x: 500, y: 200, peerLayout: peerL }),
    ).toBe(true);
    const gHub = grid.groups.hub;
    expect(gHub).toBeDefined();
    if (gHub && hHub && vHub) {
      expect(gHub.width).toBeLessThan(hHub.width);
      expect(gHub.height).toBeLessThan(vHub.height);
    }

    // Intra-group DAG: allows 1-row (4x1) and 1-col (1x4) with strict monotonic order, rejects 2x2 wrap
    const dagDsl = `
group pipe "Pipe" {
  node p1 "P1" [icon: api]
  node p2 "P2" [icon: container]
  node p3 "P3" [icon: queue]
  node p4 "P4" [icon: database]
}
step "Flow" {
  animate p1 --> p2
  animate p2 --> p3
  animate p3 --> p4
}
`;
    const { document: dagDoc } = parse(dagDsl);
    const dagBase = computeLayout(dagDoc);
    const dagHoriz = cloneLayout(dagBase);
    expect(reshapeSharedLeafGroup(dagDoc, dagHoriz, 'pipe', { cols: 4, x: 40, y: 40 })).toBe(true);
    expect(dagHoriz.nodes.p1?.x ?? 0).toBeLessThan(dagHoriz.nodes.p2?.x ?? 0);
    expect(dagHoriz.nodes.p2?.x ?? 0).toBeLessThan(dagHoriz.nodes.p3?.x ?? 0);
    expect(dagHoriz.nodes.p3?.x ?? 0).toBeLessThan(dagHoriz.nodes.p4?.x ?? 0);

    const dagVert = cloneLayout(dagBase);
    expect(reshapeSharedLeafGroup(dagDoc, dagVert, 'pipe', { cols: 1, x: 40, y: 40 })).toBe(true);
    expect(dagVert.nodes.p1?.y ?? 0).toBeLessThan(dagVert.nodes.p2?.y ?? 0);
    expect(dagVert.nodes.p2?.y ?? 0).toBeLessThan(dagVert.nodes.p3?.y ?? 0);
    expect(dagVert.nodes.p3?.y ?? 0).toBeLessThan(dagVert.nodes.p4?.y ?? 0);

    const dag2x2 = cloneLayout(dagBase);
    expect(reshapeSharedLeafGroup(dagDoc, dag2x2, 'pipe', { cols: 2, x: 40, y: 40 })).toBe(false);
  });

  it('handles top-down paired zones with shared bridge flexibly (vertical or horizontal sandwich)', () => {
    const dsl = `
group entry "Entry" {
  node user "Users" [icon: user]
  node dns "DNS" [icon: dns]
}
group az_a "AZ A" [color: blue] {
  node a_gw "GW" [icon: gateway]
  node a_api "API" [icon: api]
  node a_db "DB" [icon: database]
}
group az_b "AZ B" [color: green, like: az_a] {
  node b_gw "GW" [icon: gateway]
  node b_api "API" [icon: api]
  node b_db "DB" [icon: database]
}
group shared_bus "Shared Bus" [color: gray] {
  node s_auth "Auth" [icon: auth]
  node s_bus "Bus" [icon: queue]
  node s_log "Logs" [icon: monitor]
}
step "Traffic" {
  animate user --> dns
  animate dns --> a_gw
  animate dns --> b_gw
  animate a_gw --> a_api
  animate a_api --> a_db
  animate b_gw --> b_api
  animate b_api --> b_db
  static a_api ..> s_auth
  static b_api ..> s_auth
  static a_api ..> s_bus
  static b_api ..> s_bus
  static a_db ..> s_log
  static b_db ..> s_log
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'az_a', 'az_b');
    expect(isTwinAligned(layout, 'az_a', 'az_b')).toBe(true);
    expectSameRelPos(layout, 'az_a', 'a_gw', 'az_b', 'b_gw');
    expectSameRelPos(layout, 'az_a', 'a_api', 'az_b', 'b_api');
    expectSameRelPos(layout, 'az_a', 'a_db', 'az_b', 'b_db');

    // `entry` remains on outer edge (never wedged inside between paired zones)
    const entry = layout.groups.entry;
    const a = layout.groups.az_a;
    const b = layout.groups.az_b;
    expect(entry && a && b).toBeTruthy();
    if (entry && a && b) {
      const outerLeft = entry.x <= Math.min(a.x, b.x) + 8;
      const outerTop = entry.y <= Math.min(a.y, b.y) + 8;
      expect(outerLeft || outerTop).toBe(true);
    }
  });

  it('handles nested cloud with 2 like regions and nested shared bridge cleanly', () => {
    const dsl = `
group cloud "Cloud" {
  group ingress "Ingress" {
    node edge "Edge" [icon: cdn]
  }
  group reg_a "Region A" [color: blue] {
    node a_lb "LB" [icon: lb]
    node a_app "App" [icon: container]
    node a_db "DB" [icon: database]
  }
  group reg_b "Region B" [color: green, like: reg_a] {
    node b_lb "LB" [icon: lb]
    node b_app "App" [icon: container]
    node b_db "DB" [icon: database]
  }
  group reg_shared "Shared Services" [color: gray] {
    node sh_iam "IAM" [icon: auth]
    node sh_kms "KMS" [icon: key]
    node sh_obs "Obs" [icon: monitor]
  }
}
step "Main" {
  animate edge --> a_lb
  animate edge --> b_lb
  animate a_lb --> a_app
  animate a_app --> a_db
  animate b_lb --> b_app
  animate b_app --> b_db
  static a_app ..> sh_iam
  static b_app ..> sh_iam
  static a_db ..> sh_kms
  static b_db ..> sh_kms
  static a_app ..> sh_obs
  static b_app ..> sh_obs
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'reg_a', 'reg_b');
    expect(isTwinAligned(layout, 'reg_a', 'reg_b')).toBe(true);
    expectSameRelPos(layout, 'reg_a', 'a_lb', 'reg_b', 'b_lb');
    expectSameRelPos(layout, 'reg_a', 'a_app', 'reg_b', 'b_app');
    expectSameRelPos(layout, 'reg_a', 'a_db', 'reg_b', 'b_db');
  });

  it('handles 3-AZ like groups + shared hub + mount: border with zero structural errors', () => {
    const dsl = `
group az1 "AZ 1" [color: blue] {
  node gw1 "GW" [icon: gateway, mount: border]
  node api1 "API" [icon: api]
  node db1 "DB" [icon: database]
}
group az2 "AZ 2" [color: green, like: az1] {
  node gw2 "GW" [icon: gateway, mount: border]
  node api2 "API" [icon: api]
  node db2 "DB" [icon: database]
}
group az3 "AZ 3" [color: purple, like: az1] {
  node gw3 "GW" [icon: gateway, mount: border]
  node api3 "API" [icon: api]
  node db3 "DB" [icon: database]
}
group shared_ctrl "Control Plane" [color: gray] {
  node c_auth "Auth" [icon: auth]
  node c_cfg "Config" [icon: storage]
  node c_mon "Monitor" [icon: monitor]
}
node client "Client" [icon: user]
step "Traffic" {
  animate client --> gw1
  animate client --> gw2
  animate client --> gw3
  animate gw1 --> api1
  animate api1 --> db1
  animate gw2 --> api2
  animate api2 --> db2
  animate gw3 --> api3
  animate api3 --> db3
  static api1 ..> c_auth
  static api2 ..> c_auth
  static api3 ..> c_auth
  static api1 ..> c_cfg
  static api2 ..> c_cfg
  static api3 ..> c_cfg
  static db1 ..> c_mon
  static db2 ..> c_mon
  static db3 ..> c_mon
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'az1', 'az2');
    expectSameFrameSize(layout, 'az1', 'az3');
    expect(isTwinAligned(layout, 'az1', 'az2')).toBe(true);
    expect(isTwinAligned(layout, 'az1', 'az3')).toBe(true);
    expectSameRelPos(layout, 'az1', 'api1', 'az2', 'api2');
    expectSameRelPos(layout, 'az1', 'api1', 'az3', 'api3');
    expectSameRelPos(layout, 'az1', 'db1', 'az2', 'db2');
    expectSameRelPos(layout, 'az1', 'db1', 'az3', 'db3');
  });

  it('reshapes non-twin cross-cutting shared-foundation horizontally across 3 stages', () => {
    const dsl = `
group stage1 "Ingest" [color: blue] {
  node s1_gw "Gateway" [icon: gateway]
  node s1_q "Queue" [icon: queue]
}
group stage2 "Process" [color: green] {
  node s2_wrk "Worker" [icon: container]
  node s2_ml "Scorer" [icon: container]
}
group stage3 "Serve" [color: orange] {
  node s3_api "API" [icon: api]
  node s3_db "Store" [icon: database]
}
group foundation "Shared Platform" [color: gray] {
  node f_iam "IAM" [icon: auth]
  node f_kms "KMS" [icon: key]
  node f_log "Logs" [icon: monitor]
  node f_met "Metrics" [icon: monitor]
}
step "Pipeline" {
  animate s1_gw --> s1_q
  animate s1_q --> s2_wrk
  animate s2_wrk --> s2_ml
  animate s2_ml --> s3_api
  animate s3_api --> s3_db
  static s1_gw ..> f_iam
  static s1_q ..> f_kms
  static s2_wrk ..> f_kms
  static s2_ml ..> f_log
  static s3_api ..> f_log
  static s3_db ..> f_met
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    const f = layout.groups.foundation;
    expect(f).toBeDefined();
    if (f) {
      // Must be horizontal (横長) rather than a tall 1x4 vertical pole
      expect(f.width).toBeGreaterThan(f.height);
    }
  });

  it('flattens a dangling 4-node shared-foundation pole under a wide 3-stage pipeline even when W/H > 4', () => {
    const dsl = `
group stage1 "Stage 1 Ingest" [color: blue] {
  node s1_a "Edge" [icon: cdn]
  node s1_b "Gateway" [icon: gateway]
  node s1_c "Auth" [icon: auth]
}
group stage2 "Stage 2 Process" [color: green] {
  node s2_a "Ingest" [icon: api]
  node s2_b "Queue" [icon: queue]
  node s2_c "Worker" [icon: container]
}
group stage3 "Stage 3 Serve" [color: orange] {
  node s3_a "API" [icon: api]
  node s3_b "Cache" [icon: cache]
  node s3_c "Store" [icon: database]
}
group platform_shared "Shared Platform" [color: gray] {
  node p_iam "IAM" [icon: auth]
  node p_kms "KMS" [icon: key]
  node p_log "Logs" [icon: monitor]
  node p_met "Metrics" [icon: monitor]
}
step "Wide Pipeline" {
  animate s1_a --> s1_b
  animate s1_b --> s1_c
  animate s1_c --> s2_a
  animate s2_a --> s2_b
  animate s2_b --> s2_c
  animate s2_c --> s3_a
  animate s3_a --> s3_b
  animate s3_b --> s3_c
  static s1_b ..> p_iam
  static s1_c ..> p_kms
  static s2_b ..> p_kms
  static s2_c ..> p_log
  static s3_a ..> p_log
  static s3_c ..> p_met
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    const p = layout.groups.platform_shared;
    expect(p).toBeDefined();
    if (p) {
      expect(p.width).toBeGreaterThan(p.height);
    }
    const railEval = getRailEvaluator();
    if (railEval) {
      expect(railEval(document, layout).crossings).toBe(0);
    }
  });

  it('alignSiblingTwins aligns automatic sibling twins across an intervening shared-twin-bridge', () => {
    const dsl = `
group reg1 "Region 1" {
  node a1 "API" [icon: api]
  node d1 "DB" [icon: database]
}
group reg2 "Region 2" {
  node a2 "API" [icon: api]
  node d2 "DB" [icon: database]
}
group bridge "Shared" {
  node sh1 "Auth" [icon: auth]
  node sh2 "Logs" [icon: monitor]
}
step "Flow" {
  animate a1 --> d1
  animate a2 --> d2
  static sh1 ..> a1
  static sh1 ..> a2
  static d1 ..> sh2
  static d2 ..> sh2
}
`;
    const { document } = parse(dsl);
    const base = computeLayout(document);
    // Construct a layout where `reg1` and `reg2` are stacked with `bridge` in between,
    // and `reg2` is slightly offset horizontally (`+32px`) so `detectAxis` must cross `bridge` to align them.
    const raw = cloneLayout(base);
    const r1 = raw.groups.reg1;
    const r2 = raw.groups.reg2;
    const rb = raw.groups.bridge;
    expect(r1 && r2 && rb).toBeTruthy();
    if (!r1 || !r2 || !rb) return;

    const shiftG = (gid: string, nids: string[], dx: number, dy: number) => {
      const rg = raw.groups[gid];
      if (rg) {
        rg.x += dx;
        rg.y += dy;
      }
      for (const nid of nids) {
        const rn = raw.nodes[nid];
        if (rn) {
          rn.x += dx;
          rn.y += dy;
        }
      }
    };
    shiftG('reg1', ['a1', 'd1'], 40 - r1.x, 40 - r1.y);
    shiftG('bridge', ['sh1', 'sh2'], 40 - rb.x, 40 + r1.height + 34 - rb.y);
    shiftG('reg2', ['a2', 'd2'], 72 - r2.x, 40 + r1.height + 34 + rb.height + 34 - r2.y);

    expect(isTwinAligned(raw, 'reg1', 'reg2')).toBe(false);
    const aligned = alignSiblingTwins(document, raw, true);
    expect(checkStructure(document, aligned)).toEqual([]);
    expect(isTwinAligned(aligned, 'reg1', 'reg2')).toBe(true);
  });

  it('is 100% ID-rename invariant on 05-multi-region with like: tokyo (0.0 px drift)', () => {
    const baseDsl = readFileSync(FIX_05, 'utf8');
    const srcA = addLikeToGroup(baseDsl, 'osaka', 'tokyo');
    const { document: docA } = parse(srcA);
    const layoutA = computeLayout(docA);

    // Scramble every group & node ID in reverse lexicographical order to stress tie-breaking
    const idMap = new Map<string, string>();
    const allIds = [...docA.groups.map((g) => g.id), ...docA.nodes.map((n) => n.id)];
    const prefixes = [
      'zz',
      'ya',
      'xm',
      'wk',
      'vj',
      'uh',
      'tg',
      'sf',
      're',
      'qd',
      'pc',
      'ob',
      'na',
      'mz',
      'ly',
      'kx',
      'jw',
      'iv',
      'hu',
      'gt',
      'fs',
      'er',
      'dq',
      'cp',
      'bo',
      'an',
    ];
    for (let i = 0; i < allIds.length; i++) {
      idMap.set(
        allIds[i] as string,
        `${prefixes[i % prefixes.length]}_${String(allIds.length - i).padStart(2, '0')}`,
      );
    }
    const remapId = (id: string): string => idMap.get(id) ?? id;
    const docB: DavDocument = {
      ...docA,
      groups: docA.groups.map((g) => ({
        ...g,
        id: remapId(g.id),
        ...(g.parentId !== undefined ? { parentId: remapId(g.parentId) } : {}),
        ...(g.like !== undefined ? { like: remapId(g.like) } : {}),
      })),
      nodes: docA.nodes.map((n) => ({
        ...n,
        id: remapId(n.id),
        ...(n.parentId !== undefined ? { parentId: remapId(n.parentId) } : {}),
      })),
      steps: docA.steps.map((s) => ({
        ...s,
        animations: s.animations.map((a) => ({ ...a, from: remapId(a.from), to: remapId(a.to) })),
        statics: s.statics.map((st) => ({ ...st, from: remapId(st.from), to: remapId(st.to) })),
      })),
    };
    const layoutB = computeLayout(docB);
    expect(checkStructure(docB, layoutB)).toEqual([]);

    for (const g of docA.groups) {
      const ra = layoutA.groups[g.id];
      const rb = layoutB.groups[idMap.get(g.id) as string];
      expect(ra && rb).toBeTruthy();
      if (!ra || !rb) continue;
      expect(Math.abs(ra.x - rb.x), `group ${g.id} x`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.y - rb.y), `group ${g.id} y`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.width - rb.width), `group ${g.id} w`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.height - rb.height), `group ${g.id} h`).toBeLessThanOrEqual(0.01);
    }
    for (const n of docA.nodes) {
      const ra = layoutA.nodes[n.id];
      const rb = layoutB.nodes[idMap.get(n.id) as string];
      expect(ra && rb).toBeTruthy();
      if (!ra || !rb) continue;
      expect(Math.abs(ra.x - rb.x), `node ${n.id} x`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.y - rb.y), `node ${n.id} y`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.width - rb.width), `node ${n.id} w`).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.height - rb.height), `node ${n.id} h`).toBeLessThanOrEqual(0.01);
    }
  });

  it('reorders external-in leaf nodes in place to eliminate crossed wires without breaking outer boundaries', () => {
    const dsl = `
group ext_in "External Sources" [color: blue] {
  node src_a "Source A" [icon: user]
  node src_b "Source B" [icon: user]
  node src_c "Source C" [icon: user]
  node src_d "Source D" [icon: user]
}
group core_top "Top Service" [color: green] {
  node top_in "Top In" [icon: api]
  node top_db "Top DB" [icon: database]
}
group core_bot "Bottom Service" [color: orange] {
  node bot_in "Bot In" [icon: api]
  node bot_db "Bot DB" [icon: database]
}
step "Flow" {
  animate src_a --> bot_in
  animate src_b --> bot_in
  animate src_c --> top_in
  animate src_d --> top_in
  animate top_in --> top_db
  animate bot_in --> bot_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const base = computeLayout(document);
    expect(checkStructure(document, base)).toEqual([]);

    // Deliberately scramble `ext_in` node order so top slots target `bot_in` and bottom slots target `top_in`.
    const scrambled = cloneLayout(base);
    const inRects = ['src_a', 'src_b', 'src_c', 'src_d']
      .map((id) => ({ ...(scrambled.nodes[id] as NonNullable<Layout['nodes'][string]>) }))
      .sort((a, b) => a.y - b.y);
    const topY = base.groups.core_top?.y ?? 0;
    const botY = base.groups.core_bot?.y ?? 0;
    const crossOrd =
      topY < botY ? ['src_a', 'src_b', 'src_c', 'src_d'] : ['src_c', 'src_d', 'src_a', 'src_b'];
    for (let i = 0; i < crossOrd.length; i++) {
      scrambled.nodes[crossOrd[i] as string] = { ...(inRects[i] as (typeof inRects)[number]) };
    }
    expect(checkStructure(document, scrambled)).toEqual([]);

    const ev = getRailEvaluator();
    expect(ev).toBeDefined();
    if (!ev) return;

    const beforeM = ev(document, scrambled);
    const optimized = optimizeExternalBoundaryGroups(document, scrambled, ev);
    expect(checkStructure(document, optimized)).toEqual([]);
    const afterM = ev(document, optimized);
    expect(afterM.crossings).toBeLessThan(beforeM.crossings);
    expect(afterM.y1).toBeLessThan(beforeM.y1);

    // Outer-left boundary invariant preserved
    const gIn = optimized.groups.ext_in;
    const gTop = optimized.groups.core_top;
    const gBot = optimized.groups.core_bot;
    expect(gIn && gTop && gBot).toBeTruthy();
    if (gIn && gTop && gBot) {
      expect(gIn.x).toBeLessThanOrEqual(Math.min(gTop.x, gBot.x) + 8);
    }
  });

  it('coordinates dual shared-twin-bridge groups cleanly with aligned like regions and 0.0 px ID-rename invariance', () => {
    const dsl = `
group edge "Edge" [color: purple] {
  node cdn "CDN" [icon: cdn]
}
group region_a "Region A" [color: blue] {
  node a_api "API" [icon: api]
  node a_wrk "Worker" [icon: container]
  node a_db "DB" [icon: database]
}
group region_b "Region B" [color: green, like: region_a] {
  node b_api "API" [icon: api]
  node b_wrk "Worker" [icon: container]
  node b_db "DB" [icon: database]
}
group shared_sec "Shared Security" [color: gray] {
  node s_iam "IAM" [icon: auth]
  node s_kms "KMS" [icon: key]
}
group shared_obs "Shared Observability" [color: orange] {
  node s_log "Logs" [icon: monitor]
  node s_met "Metrics" [icon: monitor]
}
group dr "DR Backup" [color: red] {
  node dr_vault "Vault" [icon: storage]
}
step "Main" {
  animate cdn --> a_api
  animate cdn --> b_api
  animate a_api --> a_wrk
  animate a_wrk --> a_db
  animate b_api --> b_wrk
  animate b_wrk --> b_db
  static a_api ..> s_iam
  static b_api ..> s_iam
  static a_db ..> s_kms
  static b_db ..> s_kms
  static a_wrk ..> s_log
  static b_wrk ..> s_log
  static a_wrk ..> s_met
  static b_wrk ..> s_met
  static a_db ..> b_db : "repl"
  static b_db ..> dr_vault : "backup"
}
`;
    const { document: docA, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layoutA = computeLayout(docA);
    expect(checkStructure(docA, layoutA)).toEqual([]);
    expectSameFrameSize(layoutA, 'region_a', 'region_b');
    expect(isTwinAligned(layoutA, 'region_a', 'region_b')).toBe(true);
    expectSameRelPos(layoutA, 'region_a', 'a_api', 'region_b', 'b_api');
    expectSameRelPos(layoutA, 'region_a', 'a_wrk', 'region_b', 'b_wrk');
    expectSameRelPos(layoutA, 'region_a', 'a_db', 'region_b', 'b_db');

    // Verify 0.0 px ID-rename invariance under reverse alphabetical renaming
    const allIds = [...docA.groups.map((g) => g.id), ...docA.nodes.map((n) => n.id)];
    const idMap = new Map<string, string>();
    for (let i = 0; i < allIds.length; i++) {
      idMap.set(allIds[i] as string, `z${String(allIds.length - i).padStart(2, '0')}_id`);
    }
    const remap = (id: string) => idMap.get(id) ?? id;
    const docB: DavDocument = {
      ...docA,
      groups: docA.groups.map((g) => ({
        ...g,
        id: remap(g.id),
        ...(g.parentId !== undefined ? { parentId: remap(g.parentId) } : {}),
        ...(g.like !== undefined ? { like: remap(g.like) } : {}),
      })),
      nodes: docA.nodes.map((n) => ({
        ...n,
        id: remap(n.id),
        ...(n.parentId !== undefined ? { parentId: remap(n.parentId) } : {}),
      })),
      steps: docA.steps.map((s) => ({
        ...s,
        animations: s.animations.map((a) => ({ ...a, from: remap(a.from), to: remap(a.to) })),
        statics: s.statics.map((st) => ({ ...st, from: remap(st.from), to: remap(st.to) })),
      })),
    };
    const layoutB = computeLayout(docB);
    expect(checkStructure(docB, layoutB)).toEqual([]);
    for (const g of docA.groups) {
      const ra = layoutA.groups[g.id];
      const rb = layoutB.groups[remap(g.id)];
      expect(ra && rb).toBeTruthy();
      if (!ra || !rb) continue;
      expect(Math.abs(ra.x - rb.x)).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.y - rb.y)).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.width - rb.width)).toBeLessThanOrEqual(0.01);
      expect(Math.abs(ra.height - rb.height)).toBeLessThanOrEqual(0.01);
    }
  });

  it('compacts nested 3-AZ like + shared_hub + mount: border cleanly with strong crossing reduction', () => {
    const dsl = `
node user "End User" [icon: user]
node ext_dns "Route 53" [icon: dns]

group vpc "Production VPC" [icon: network, color: blue] {
  node igw "API Gateway" [icon: gateway, mount: border]

  group az1 "AZ 1" [color: teal] {
    node az1_lb "AZ1 ALB" [icon: lb, mount: border]
    node az1_api "App 1" [icon: api]
    node az1_cache "Cache 1" [icon: cache]
    node az1_db "DB 1" [icon: database]
  }

  group az2 "AZ 2" [color: green, like: az1] {
    node az2_lb "AZ2 ALB" [icon: lb, mount: border]
    node az2_api "App 2" [icon: api]
    node az2_cache "Cache 2" [icon: cache]
    node az2_db "DB 2" [icon: database]
  }

  group az3 "AZ 3" [color: purple, like: az1] {
    node az3_lb "AZ3 ALB" [icon: lb, mount: border]
    node az3_api "App 3" [icon: api]
    node az3_db "DB 3" [icon: database]
  }

  group shared_hub "Shared VPC Hub" [color: orange] {
    node hub_kms "KMS" [icon: key]
    node hub_reg "ECR Registry" [icon: registry]
    node hub_obs "Observability" [icon: monitor]
    node hub_cfg "Config Store" [icon: file]
  }
}

step "Multi-AZ Traffic" {
  static hub_kms ..> az1_api : "keys"
  static hub_kms ..> az2_api : "keys"
  static hub_kms ..> az3_api : "keys"
  static hub_reg ..> az1_api : "image"
  static hub_reg ..> az2_api : "image"
  static hub_reg ..> az3_api : "image"
  static az1_api ..> hub_obs : "metrics"
  static az2_api ..> hub_obs : "metrics"
  static az3_api ..> hub_obs : "metrics"
  static hub_cfg ..> az1_api : "flags"
  static hub_cfg ..> az2_api : "flags"
  static hub_cfg ..> az3_api : "flags"
  animate user --> ext_dns : "lookup"
  animate user --> igw : "HTTPS"
  animate igw --> az1_lb : "33%"
  animate igw --> az2_lb : "33%" [parallel: true]
  animate igw --> az3_lb : "33%" [parallel: true]
  animate az1_lb --> az1_api : "HTTP"
  animate az1_api --> az1_cache : "get"
  animate az1_api --> az1_db : "write"
  animate az2_lb --> az2_api : "HTTP"
  animate az2_api --> az2_cache : "get"
  animate az2_api --> az2_db : "write"
  animate az3_lb --> az3_api : "HTTP"
  animate az3_api --> az3_db : "write"
  static az1_db ..> az2_db : "sync"
  static az2_db ..> az3_db : "sync"
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);

    expectSameFrameSize(layout, 'az1', 'az2');
    expectSameFrameSize(layout, 'az1', 'az3');
    expect(isTwinAligned(layout, 'az1', 'az2')).toBe(true);
    expect(isTwinAligned(layout, 'az1', 'az3')).toBe(true);
    expectSameRelPos(layout, 'az1', 'az1_api', 'az2', 'az2_api');
    expectSameRelPos(layout, 'az1', 'az1_api', 'az3', 'az3_api');
    expectSameRelPos(layout, 'az1', 'az1_db', 'az2', 'az2_db');
    expectSameRelPos(layout, 'az1', 'az1_db', 'az3', 'az3_db');

    const sh = layout.groups.shared_hub;
    expect(sh).toBeDefined();
    if (sh) {
      expect(sh.width).toBeGreaterThan(sh.height);
    }

    const ev = getRailEvaluator();
    if (ev) {
      const m = ev(document, layout);
      expect(m.crossings).toBeLessThanOrEqual(10);
      expect(m.sharedCrossings).toBe(0);
      expect(m.y1).toBeLessThan(6.0);
    }
  });

  it('reorders shared-foundation leaf nodes in place without resizing to eliminate crossings', () => {
    const dsl = `
group stage1 "Stage 1" {
  node a1 "Ingest" [icon: api]
}
group stage2 "Stage 2" {
  node b1 "Process" [icon: server]
}
group stage3 "Stage 3" {
  node c1 "Serve" [icon: server]
}
group shared_base "Shared Platform" {
  node s1 "Auth" [icon: database]
  node s2 "Metrics" [icon: monitor]
  node s3 "Audit" [icon: storage]
  node s4 "Cache" [icon: cache]
}
step "Flow" {
  animate a1 --> b1
  animate b1 --> c1
  static a1 ..> s1
  static a1 ..> s2
  static b1 ..> s2
  static b1 ..> s3
  static c1 ..> s3
  static c1 ..> s4
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const ev = getRailEvaluator();
    expect(ev).toBeDefined();
    if (!ev) return;

    const base = computeLayout(document);
    const sg = base.groups.shared_base;
    expect(sg).toBeDefined();
    if (!sg) return;

    // Force a horizontal 4x1 strip with deliberately scrambled (crossed) internal node slots.
    const scrambled = cloneLayout(base);
    expect(
      reshapeSharedLeafGroup(document, scrambled, 'shared_base', {
        cols: 4,
        x: sg.x,
        y: sg.y,
        peerLayout: base,
      }),
    ).toBe(true);
    const ids = ['s1', 's2', 's3', 's4'] as const;
    const sortedSlots = ids
      .map((id) => ({ ...(scrambled.nodes[id] as NonNullable<Layout['nodes'][string]>) }))
      .sort((a, b) => a.x - b.x);
    // Reverse order: s4 on the far left (under stage1) and s1 on the far right (under stage3).
    const revOrder = ['s4', 's3', 's2', 's1'] as const;
    for (let i = 0; i < revOrder.length; i++) {
      scrambled.nodes[revOrder[i] as string] = { ...(sortedSlots[i] as (typeof sortedSlots)[0]) };
    }
    expect(checkStructure(document, scrambled)).toEqual([]);

    const beforeM = ev(document, scrambled);
    const beforeFrame = {
      ...(scrambled.groups.shared_base as NonNullable<Layout['groups'][string]>),
    };

    const after = reshapeSharedFoundations(document, scrambled, ev);
    expect(checkStructure(document, after)).toEqual([]);

    // Zero-resize in-place contract: group frame is untouched while nodes untangle cleanly.
    expect(after.groups.shared_base).toEqual(beforeFrame);
    const afterM = ev(document, after);
    expect(afterM.crossings).toBeLessThan(beforeM.crossings);
    expect(afterM.y1).toBeLessThan(beforeM.y1);
    expect(after.nodes.s1?.x ?? 0).toBeLessThan(after.nodes.s4?.x ?? 0);
  });
});
