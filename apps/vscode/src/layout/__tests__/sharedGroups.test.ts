import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { computeLayout, getRailEvaluator, type Layout } from '../index';
import { checkStructure, isTwinAligned } from '../structure';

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

describe('groups shared by groups drawn alike', () => {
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
      // crossings of two lines, and places where lines that run together are crossed
      expect(m.crossings + m.sharedCrossings).toBeLessThanOrEqual(10);
    }
  });
});
