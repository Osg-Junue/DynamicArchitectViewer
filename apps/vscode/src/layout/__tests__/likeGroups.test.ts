import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeCompletions, format, parse } from '../../dsl';
import { buildModel } from '../flow/model';
import { DEFAULT_FLOW_PARAMS } from '../flow/params';
import { computeLayout, type Layout, type Rect, rectContains } from '../index';
import { resolveLikeClasses } from '../likeGroups';
import { STATION_CENTER } from '../metrics';
import { checkStructure, isTwinAligned } from '../structure';

const ROOT = resolve(__dirname, '../../../../..');

function relPos(layout: Layout, groupId: string, nodeId: string): readonly [number, number] {
  const g = layout.groups[groupId];
  const n = layout.nodes[nodeId];
  expect(g, `group ${groupId}`).toBeDefined();
  expect(n, `node ${nodeId}`).toBeDefined();
  return [(n?.x ?? 0) - (g?.x ?? 0), (n?.y ?? 0) - (g?.y ?? 0)];
}

function expectSameFrameSize(layout: Layout, a: string, b: string, tol = 1): void {
  const ra = layout.groups[a];
  const rb = layout.groups[b];
  expect(ra, `group ${a}`).toBeDefined();
  expect(rb, `group ${b}`).toBeDefined();
  expect(Math.abs((ra?.width ?? 0) - (rb?.width ?? 0))).toBeLessThanOrEqual(tol);
  expect(Math.abs((ra?.height ?? 0) - (rb?.height ?? 0))).toBeLessThanOrEqual(tol);
}

function expectSameRelPos(
  layout: Layout,
  gA: string,
  nA: string,
  gB: string,
  nB: string,
  tol = 1,
): void {
  const [ax, ay] = relPos(layout, gA, nA);
  const [bx, by] = relPos(layout, gB, nB);
  expect(Math.abs(ax - bx), `${gA}.${nA} vs ${gB}.${nB} dx`).toBeLessThanOrEqual(tol);
  expect(Math.abs(ay - by), `${gA}.${nA} vs ${gB}.${nB} dy`).toBeLessThanOrEqual(tol);
}

describe('group like attribute: DSL, diagnostics, completion, formatting', () => {
  it('parses forward and backward group like references cleanly', () => {
    const dsl = `
group osaka "Osaka" [color: green, like: tokyo] {
  node o_api "API" [icon: api]
}
group tokyo "Tokyo" [color: blue] {
  node t_api "API" [icon: api]
}
step "Flow" {
  animate t_api --> o_api : "sync"
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    expect(document.groups.find((g) => g.id === 'osaka')?.like).toBe('tokyo');
    expect(document.groups.find((g) => g.id === 'tokyo')?.like).toBeUndefined();
  });

  it('reports diagnostics for invalid like targets and ignores them', () => {
    const foot = '\nstep "S" {}\n';

    const undef = parse(`group a [like: ghost] { node x }${foot}`);
    expect(undef.diagnostics.map((d) => d.code)).toEqual(['undefined-reference']);
    expect(undef.document.groups[0]?.like).toBeUndefined();

    const kindErr = parse(`node n\ngroup a [like: n] { node x }${foot}`);
    expect(kindErr.diagnostics.map((d) => d.code)).toEqual(['reference-kind-mismatch']);
    expect(kindErr.document.groups[0]?.like).toBeUndefined();

    const badVal = parse(`group a [like: "b"] { node x }\ngroup b { node y }${foot}`);
    expect(badVal.diagnostics.map((d) => d.code)).toEqual(['invalid-attribute-value']);
    expect(badVal.document.groups[0]?.like).toBeUndefined();

    const selfRef = parse(`group a [like: a] { node x }${foot}`);
    expect(selfRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(selfRef.diagnostics[0]?.severity).toBe('warning');
    expect(selfRef.document.groups[0]?.like).toBeUndefined();

    const ancRef = parse(`group p {\n  group c [like: p] { node x }\n}${foot}`);
    expect(ancRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(ancRef.document.groups.find((g) => g.id === 'c')?.like).toBeUndefined();

    const descRef = parse(`group p [like: c] {\n  group c { node x }\n}${foot}`);
    expect(descRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(descRef.document.groups.find((g) => g.id === 'p')?.like).toBeUndefined();
  });

  it('formats like attribute canonically and completes group IDs excluding self', () => {
    const raw =
      'group tokyo "Tokyo" {}\ngroup osaka "Osaka" [ color: green , like: tokyo ] {}\nstep "S" {}\n';
    expect(format(raw)).toBe(
      'group tokyo "Tokyo" {}\ngroup osaka "Osaka" [color: green, like: tokyo] {}\nstep "S" {}\n',
    );

    const text = 'group tokyo "Tokyo" {}\ngroup osaka "Osaka" [like: \nstep "S" {}\n';
    const pos = text.indexOf('[like: ') + '[like: '.length;
    const comp = computeCompletions(text, pos, true, 'en');
    expect(comp?.items.map((i) => i.label)).toEqual(['tokyo']);
  });
});

describe('group like layout: matching, union template, and binding enforcement', () => {
  it('matches duplicate-icon nodes by connectivity when the first node is missing (leaving its slot empty)', () => {
    const dsl = `
group ext "Users" {
  node user "User" [icon: user]
}
group tokyo "Tokyo" [color: blue] {
  node t_alb "ALB" [icon: lb]
  node t_app1 "App A" [icon: container]
  node t_app2 "App B" [icon: container]
  node t_q "Queue" [icon: queue]
  node t_cache "Cache" [icon: cache]
  node t_db "DB" [icon: database]
}
group osaka "Osaka" [color: green, like: tokyo] {
  node o_alb "ALB" [icon: lb]
  node o_app2 "App B" [icon: container]
  node o_cache "Cache" [icon: cache]
  node o_db "DB" [icon: database]
}
step "Main" {
  animate user --> t_alb
  animate t_alb --> t_app1
  animate t_alb --> t_app2
  animate t_app1 --> t_q
  animate t_app1 --> t_db
  animate t_app2 --> t_cache
  animate t_app2 --> t_db
  animate user --> o_alb
  animate o_alb --> o_app2
  animate o_app2 --> o_cache
  animate o_app2 --> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    // Verify mapping paired o_app2 -> t_app2 (NOT t_app1!)
    const [cls] = resolveLikeClasses(document);
    expect(cls).toBeDefined();
    expect(cls?.mapping.nodeSlotByActual.get('o_app2')?.slotId).toBe(
      cls?.mapping.nodeSlotByActual.get('t_app2')?.slotId,
    );
    expect(cls?.mapping.nodeSlotByActual.get('o_app2')?.slotId).not.toBe(
      cls?.mapping.nodeSlotByActual.get('t_app1')?.slotId,
    );

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_alb', 'osaka', 'o_alb');
    expectSameRelPos(layout, 'tokyo', 't_app2', 'osaka', 'o_app2');
    expectSameRelPos(layout, 'tokyo', 't_cache', 'osaka', 'o_cache');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('breaks connectivity ties by declaration order and is invariant to ID renames', () => {
    const makeDsl = (p: string) => `
group ${p}a "A" {
  node ${p}a_lb "LB" [icon: lb]
  node ${p}a_w1 "Worker 1" [icon: container]
  node ${p}a_w2 "Worker 2" [icon: container]
  node ${p}a_db "DB" [icon: database]
}
group ${p}b "B" [like: ${p}a] {
  node ${p}b_lb "LB" [icon: lb]
  node ${p}b_w1 "Worker 1" [icon: container]
  node ${p}b_w2 "Worker 2" [icon: container]
  node ${p}b_db "DB" [icon: database]
}
step "Flow" {
  animate ${p}a_lb --> ${p}a_w1
  animate ${p}a_lb --> ${p}a_w2
  animate ${p}a_w1 --> ${p}a_db
  animate ${p}a_w2 --> ${p}a_db
  animate ${p}b_lb --> ${p}b_w1
  animate ${p}b_lb --> ${p}b_w2
  animate ${p}b_w1 --> ${p}b_db
  animate ${p}b_w2 --> ${p}b_db
  static ${p}a_db ..> ${p}b_db : "repl"
}
`;
    const r1 = parse(makeDsl(''));
    const r2 = parse(makeDsl('zzz_'));
    const l1 = computeLayout(r1.document);
    const l2 = computeLayout(r2.document);
    expect(checkStructure(r1.document, l1)).toEqual([]);
    expectSameRelPos(l1, 'a', 'a_w1', 'b', 'b_w1');
    expectSameRelPos(l1, 'a', 'a_w2', 'b', 'b_w2');
    // Rename invariance
    for (const id of ['a_lb', 'a_w1', 'a_w2', 'a_db', 'b_lb', 'b_w1', 'b_w2', 'b_db']) {
      expect(l2.nodes[`zzz_${id}`]).toEqual(l1.nodes[id]);
    }
  });

  it('supports union template with unique nodes on BOTH sides and 1-node extreme subset', () => {
    const dsl = `
group tokyo "Tokyo" {
  node t_lb "LB" [icon: lb]
  node t_api "API" [icon: api]
  node t_db "DB" [icon: database]
  node t_batch "Batch" [icon: schedule]
}
group osaka "Osaka" [like: tokyo] {
  node o_lb "LB" [icon: lb]
  node o_api "API" [icon: api]
  node o_db "DB" [icon: database]
  node o_archive "Archive" [icon: storage]
}
group dr "Cold DR" [like: tokyo] {
  node d_db "DB" [icon: database]
}
step "Flow" {
  animate t_lb --> t_api
  animate t_api --> t_db
  animate t_batch --> t_db
  animate o_lb --> o_api
  animate o_api --> o_db
  animate o_db --> o_archive
  static t_db ..> o_db
  static o_db ..> d_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);

    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'tokyo', 'dr');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expect(isTwinAligned(layout, 'tokyo', 'dr')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
    expectSameRelPos(layout, 'tokyo', 't_db', 'dr', 'd_db');
  });

  it('enforces alignment even when external crossings increase (hard rule)', () => {
    const dsl = `
group left_a "Left A" {
  node la1 "L1" [icon: user]
  node la2 "L2" [icon: user]
}
group right_b "Right B" {
  node rb1 "R1" [icon: external]
  node rb2 "R2" [icon: external]
}
group primary "Primary" [color: blue] {
  node p_api "API" [icon: api]
  node p_cache "Cache" [icon: cache]
  node p_db "DB" [icon: database]
}
group secondary "Secondary" [color: green, like: primary] {
  node s_api "API" [icon: api]
  node s_db "DB" [icon: database]
}
step "CrissCross" {
  animate la1 --> p_api
  animate p_api --> p_cache
  animate p_api --> p_db
  animate p_db --> rb2
  animate la2 --> s_api
  animate s_api --> s_db
  animate s_db --> rb1
  static p_db ..> s_db
}
`;
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'primary', 'secondary');
    expect(isTwinAligned(layout, 'primary', 'secondary')).toBe(true);
    expectSameRelPos(layout, 'primary', 'p_api', 'secondary', 's_api');
    expectSameRelPos(layout, 'primary', 'p_db', 'secondary', 's_db');
  });

  it('handles recursive nested subgroups (including missing child subgroup)', () => {
    const dsl = `
group cloud "Cloud" {
  node edge "Edge" [icon: cdn]
  group tokyo "Tokyo" [color: blue] {
    group gke_t "GKE" {
      node t_web "Web" [icon: screen]
      node t_api "API" [icon: api]
      node t_job "Export" [icon: container]
    }
    group data_t "Data" {
      node t_cache "Redis" [icon: cache]
      node t_db "SQL" [icon: database]
    }
  }
  group osaka "Osaka" [color: green, like: tokyo] {
    group gke_o "GKE" {
      node o_web "Web" [icon: screen]
      node o_api "API" [icon: api]
    }
    group data_o "Data" {
      node o_db "SQL" [icon: database]
    }
  }
}
step "Flow" {
  animate edge --> t_web
  animate t_web --> t_api
  animate t_api --> t_job
  animate t_api --> t_cache
  animate t_api --> t_db
  animate edge --> o_web
  animate o_web --> o_api
  animate o_api --> o_db
  static t_db ..> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'gke_t', 'gke_o');
    expectSameFrameSize(layout, 'data_t', 'data_o');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_web', 'osaka', 'o_web');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('aligns internals of cousin groups across different parents without breaking parent containment', () => {
    const dsl = `
group reg_a "Region A" {
  node a_gw "GW" [icon: gateway]
  group svc_a "Service A" {
    node a_api "API" [icon: api]
    node a_cache "Cache" [icon: cache]
    node a_db "DB" [icon: database]
  }
}
group reg_b "Region B" {
  node b_gw "GW" [icon: gateway]
  group svc_b "Service B" [like: svc_a] {
    node b_api "API" [icon: api]
    node b_db "DB" [icon: database]
  }
}
step "Flow" {
  animate a_gw --> a_api
  animate a_api --> a_cache
  animate a_api --> a_db
  animate b_gw --> b_api
  animate b_api --> b_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'svc_a', 'svc_b');
    expectSameRelPos(layout, 'svc_a', 'a_api', 'svc_b', 'b_api');
    expectSameRelPos(layout, 'svc_a', 'a_db', 'svc_b', 'b_db');
  });

  it('keeps serial intermediate group intact while matching internals of staging -> mid -> prod [like: staging]', () => {
    const dsl = `
group staging "Staging" {
  node s_api "API" [icon: api]
  node s_cache "Cache" [icon: cache]
  node s_db "DB" [icon: database]
}
group gate "Approval Gate" {
  node approver "Approver" [icon: user]
}
group prod "Production" [like: staging] {
  node p_api "API" [icon: api]
  node p_db "DB" [icon: database]
}
step "Release" {
  animate s_api --> s_cache
  animate s_api --> s_db
  animate s_db --> approver
  animate approver --> p_api
  animate p_api --> p_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'staging', 'prod');
    expectSameRelPos(layout, 'staging', 's_api', 'prod', 'p_api');
    expectSameRelPos(layout, 'staging', 's_db', 'prod', 'p_db');
    // `gate` remains cleanly between staging and prod
    expect(layout.groups.gate?.x).toBeGreaterThan(layout.groups.staging?.x ?? 0);
    expect(layout.groups.prod?.x).toBeGreaterThan(layout.groups.gate?.x ?? 0);
  });

  it('handles flat single-top-level group (computeColumnLayout path) and border mounts', () => {
    const dsl = `
group vpc "VPC" {
  node alb "ALB" [icon: lb, mount: border]
  group az_a "AZ-A" {
    node a_api "API" [icon: api]
    node a_cache "Cache" [icon: cache]
    node a_db "DB" [icon: database]
  }
  group az_b "AZ-B" [like: az_a] {
    node b_api "API" [icon: api]
    node b_db "DB" [icon: database]
  }
}
step "Flow" {
  animate alb --> a_api
  animate a_api --> a_cache
  animate a_api --> a_db
  animate alb --> b_api
  animate b_api --> b_db
  static a_db ..> b_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'az_a', 'az_b');
    expect(isTwinAligned(layout, 'az_a', 'az_b')).toBe(true);
    expectSameRelPos(layout, 'az_a', 'a_api', 'az_b', 'b_api');
    expectSameRelPos(layout, 'az_a', 'a_db', 'az_b', 'b_db');
  });

  it('handles missing entire child subgroup inside recursive nested like groups', () => {
    const dsl = `
group cloud "Cloud" {
  node edge "Edge" [icon: cdn]
  group tokyo "Tokyo" [color: blue] {
    group web_t "Web" {
      node t_web "Web" [icon: screen]
      node t_api "API" [icon: api]
    }
    group batch_t "Batch" {
      node t_sched "Cron" [icon: schedule]
      node t_job "Job" [icon: container]
    }
    group data_t "Data" {
      node t_db "DB" [icon: database]
    }
  }
  group osaka "Osaka" [color: green, like: tokyo] {
    group web_o "Web" {
      node o_web "Web" [icon: screen]
      node o_api "API" [icon: api]
    }
    group data_o "Data" {
      node o_db "DB" [icon: database]
    }
  }
}
step "Flow" {
  animate edge --> t_web
  animate t_web --> t_api
  animate t_api --> t_db
  animate t_sched --> t_job
  animate t_job --> t_db
  animate edge --> o_web
  animate o_web --> o_api
  animate o_api --> o_db
  static t_db ..> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'web_t', 'web_o');
    expectSameFrameSize(layout, 'data_t', 'data_o');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_web', 'osaka', 'o_web');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('handles chained and mutual like declarations and border mounts inside like groups', () => {
    const dsl = `
group az1 "AZ 1" [like: az2] {
  node gw1 "GW" [icon: gateway, mount: border]
  node api1 "API" [icon: api]
  node cache1 "Cache" [icon: cache]
  node db1 "DB" [icon: database]
}
group az2 "AZ 2" [like: az1] {
  node gw2 "GW" [icon: gateway, mount: border]
  node api2 "API" [icon: api]
  node db2 "DB" [icon: database]
}
group az3 "AZ 3" [like: az2] {
  node gw3 "GW" [icon: gateway, mount: border]
  node api3 "API" [icon: api]
  node db3 "DB" [icon: database]
}
node client "Client" [icon: user]
step "Traffic" {
  animate client --> gw1
  animate gw1 --> api1
  animate api1 --> cache1
  animate api1 --> db1
  animate client --> gw2
  animate gw2 --> api2
  animate api2 --> db2
  animate client --> gw3
  animate gw3 --> api3
  animate api3 --> db3
  static db1 ..> db2
  static db2 ..> db3
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'az1', 'az2');
    expectSameFrameSize(layout, 'az1', 'az3');
    expect(isTwinAligned(layout, 'az1', 'az2')).toBe(true);
    expect(isTwinAligned(layout, 'az1', 'az3')).toBe(true);
    expectSameRelPos(layout, 'az1', 'api1', 'az2', 'api2');
    expectSameRelPos(layout, 'az1', 'db1', 'az2', 'db2');
    expectSameRelPos(layout, 'az1', 'api1', 'az3', 'api3');
    expectSameRelPos(layout, 'az1', 'db1', 'az3', 'db3');
  });

  it('invalidates layout cache cleanly when toggling like on and off', () => {
    const base = `
group g1 "G1" {
  node a1 "A" [icon: api]
  node c1 "C" [icon: cache]
  node d1 "D" [icon: database]
}
group g2 "G2"__LIKE__ {
  node d2 "D" [icon: database]
}
step "S" {
  animate a1 --> c1
  animate c1 --> d1
  static d1 ..> d2
}
`;
    const withoutLike = computeLayout(parse(base.replace('__LIKE__', '')).document);
    const withLike = computeLayout(parse(base.replace('__LIKE__', ' [like: g1]')).document);
    const withoutAgain = computeLayout(parse(base.replace('__LIKE__', '')).document);

    expect(withLike.groups.g2?.width).toBe(withLike.groups.g1?.width);
    expect(withLike.groups.g2?.width).toBeGreaterThan(withoutLike.groups.g2?.width ?? 0);
    expect(withoutAgain).toEqual(withoutLike);
  });

  it('fixes the previously unaligned 05-multi-region 1-node deletion cases (ab02/ab04/ab05/-o_app1) with like: tokyo', () => {
    const baseDsl = readFileSync(
      join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures/05-multi-region.dav'),
      'utf8',
    );
    const withLike = baseDsl.replace(
      /group osaka ("[^"]*") \[([^\]]*)\]/,
      'group osaka $1 [$2, like: tokyo]',
    );
    expect(withLike).toContain('like: tokyo');

    const removeNode = (src: string, nid: string): string =>
      src
        .split(/\r?\n/)
        .filter((line) => !new RegExp(`\\b${nid}\\b`).test(line))
        .join('\n');

    for (const delId of ['o_cache', 't_cache', 'o_app2', 'o_app1']) {
      const mod = removeNode(withLike, delId);
      const { document, diagnostics } = parse(mod);
      expect(
        diagnostics.filter((d) => d.severity === 'error'),
        delId,
      ).toEqual([]);
      const layout = computeLayout(document);
      expect(checkStructure(document, layout), delId).toEqual([]);
      expectSameFrameSize(layout, 'tokyo', 'osaka');
      expect(isTwinAligned(layout, 'tokyo', 'osaka'), `${delId} aligned`).toBe(true);
      expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
      expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
      if (delId === 'o_app1') {
        expectSameRelPos(layout, 'tokyo', 't_app2', 'osaka', 'o_app2');
      }
      if (delId === 'o_app2') {
        expectSameRelPos(layout, 'tokyo', 't_app1', 'osaka', 'o_app1');
      }
    }
  });

  it('places bridging shared service between like-aligned tokyo and osaka in 05-multi-region', () => {
    const baseDsl = readFileSync(
      join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures/05-multi-region.dav'),
      'utf8',
    );
    const withLike = baseDsl.replace(
      /group osaka ("[^"]*") \[([^\]]*)\]/,
      'group osaka $1 [$2, like: tokyo]',
    );
    const { document, diagnostics } = parse(withLike);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');

    const tokyo = layout.groups.tokyo;
    const osaka = layout.groups.osaka;
    const shared = layout.groups.shared;
    expect(tokyo && osaka && shared).toBeTruthy();
    if (!tokyo || !osaka || !shared) return;
    expect(shared.width).toBeGreaterThan(shared.height);
    const topEnd = Math.min(tokyo.y + tokyo.height, osaka.y + osaka.height);
    const botStart = Math.max(tokyo.y, osaka.y);
    const sharedCy = shared.y + shared.height / 2;
    expect(sharedCy).toBeGreaterThanOrEqual(topEnd - 8);
    expect(sharedCy).toBeLessThanOrEqual(botStart + 8);
  });

  it('keeps twin alignment and border placement when like groups have mount: border phantoms or mismatches', () => {
    const isOnBorder = (layout: Layout, groupId: string, nodeId: string): boolean => {
      const g = layout.groups[groupId];
      const n = layout.nodes[nodeId];
      if (!g || !n) return false;
      const cx = n.x + n.width / 2;
      const cy = n.y + STATION_CENTER;
      return (
        Math.abs(cx - g.x) <= 1 ||
        Math.abs(cx - (g.x + g.width)) <= 1 ||
        Math.abs(cy - g.y) <= 1 ||
        Math.abs(cy - (g.y + g.height)) <= 1
      );
    };

    // Case A: leader has a border-mounted gateway; follower lacks it (border phantom in follower).
    const caseA = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
}
`).document;
    const layoutA = computeLayout(caseA);
    expect(checkStructure(caseA, layoutA)).toEqual([]);
    expectSameFrameSize(layoutA, 'a', 'b');
    expect(isTwinAligned(layoutA, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutA, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutA, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutA, 'a', 'a_gw')).toBe(true);

    // Case B: leader has a border-mounted gateway; follower has an unmounted gateway of the same icon.
    const caseB = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_gw "Gateway" [icon: gateway]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const [clsB] = resolveLikeClasses(caseB);
    expect(clsB?.mapping.nodeSlotByActual.get('a_gw')?.slotId).not.toBe(
      clsB?.mapping.nodeSlotByActual.get('b_gw')?.slotId,
    );
    const layoutB = computeLayout(caseB);
    expect(checkStructure(caseB, layoutB)).toEqual([]);
    expectSameFrameSize(layoutB, 'a', 'b');
    expect(isTwinAligned(layoutB, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutB, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutB, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutB, 'a', 'a_gw')).toBe(true);
    expect(isOnBorder(layoutB, 'b', 'b_gw')).toBe(false);
    expect(rectContains(layoutB.groups.b as Rect, layoutB.nodes.b_gw as Rect)).toBe(true);

    // Case E: follower has a border-mounted gateway lacking in leader (border phantom in leader).
    const caseE = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
  node a_cache "Cache" [icon: cache]
}
group b "Zone B" [like: a] {
  node b_gw "Gateway" [icon: gateway, mount: border]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate a_app --> a_cache
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const layoutE = computeLayout(caseE);
    expect(checkStructure(caseE, layoutE)).toEqual([]);
    expectSameFrameSize(layoutE, 'a', 'b');
    expect(isTwinAligned(layoutE, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutE, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutE, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutE, 'b', 'b_gw')).toBe(true);
    expect(rectContains(layoutE.groups.a as Rect, layoutE.nodes.a_cache as Rect)).toBe(true);

    // Control Case D: both gateways are border-mounted and pair together.
    const caseD = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_gw "Gateway" [icon: gateway, mount: border]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const [clsD] = resolveLikeClasses(caseD);
    expect(clsD?.mapping.nodeSlotByActual.get('a_gw')?.slotId).toBe(
      clsD?.mapping.nodeSlotByActual.get('b_gw')?.slotId,
    );
    const layoutD = computeLayout(caseD);
    expect(checkStructure(caseD, layoutD)).toEqual([]);
    expectSameFrameSize(layoutD, 'a', 'b');
    expect(isTwinAligned(layoutD, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutD, 'a', 'a_gw', 'b', 'b_gw');
    expectSameRelPos(layoutD, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutD, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutD, 'a', 'a_gw')).toBe(true);
    expect(isOnBorder(layoutD, 'b', 'b_gw')).toBe(true);
  });

  it('keeps twin alignment when a follower has a self-loop, longer static label, or two-line header', () => {
    const cases: Array<[string, string]> = [
      [
        'follower self-loop',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
  animate b_app --> b_app : "retry"
}
`,
      ],
      [
        'follower static label',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  static b_app --> b_db : "Nightly batch export of every order"
}
`,
      ],
      [
        'follower two-line header',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B: the disaster recovery standby zone in the second region, kept warm" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
}
`,
      ],
    ];

    for (const [label, dsl] of cases) {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics, label).toEqual([]);
      const layout = computeLayout(document);
      expect(checkStructure(document, layout), label).toEqual([]);
      expectSameFrameSize(layout, 'a', 'b');
      expect(isTwinAligned(layout, 'a', 'b'), label).toBe(true);
      expectSameRelPos(layout, 'a', 'a_app', 'b', 'b_app');
      expectSameRelPos(layout, 'a', 'a_db', 'b', 'b_db');
    }
  });

  it('does not equalize nested found-twin chains to a fixpoint (h4-found-chain-lb)', () => {
    const dsl = `
node user "User" [icon: users]
node lb "LB" [icon: lb]
group az1 "AZ 1" {
  group s1a "Subnet 1a" {
    node a1 "App" [icon: server]
    node b1 "Worker" [icon: server]
  }
  group s1b "Subnet 1b" {
    node a2 "App" [icon: server]
    node b2 "Worker" [icon: server]
  }
}
group az2 "AZ 2" {
  group s2a "Subnet 2a" {
    node a3 "App" [icon: server]
    node b3 "Worker" [icon: server]
  }
  group s2b "Subnet 2b, the private subnet of the batch workers" {
    node a4 "App" [icon: server]
    node b4 "Worker" [icon: server]
  }
}
step "Requests" {
  animate user --> lb
  animate lb --> a1
  animate lb --> b1
  animate lb --> a2
  animate lb --> b2
  animate lb --> a3
  animate lb --> b3
  animate lb --> a4
  animate lb --> b4
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const i1a = model.ids.indexOf('s1a');
    const i2b = model.ids.indexOf('s2b');
    expect(model.minW[i1a]).toBeLessThan(model.minW[i2b] as number);
    expect(model.titleEnd[i1a]).toBeLessThan(model.titleEnd[i2b] as number);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    const az1 = layout.groups.az1;
    const az2 = layout.groups.az2;
    expect(az1 && az2).toBeTruthy();
    if (!az1 || !az2) return;
    // az1 and az2 stay stacked vertically, not pushed side-by-side by fixpoint title inflation.
    expect(az1.x).toBe(az2.x);
    expect(az2.y).toBeGreaterThan(az1.y + az1.height);
    expect(layout.groups.s1a?.width).toBeLessThan(layout.groups.s2b?.width ?? 0);
  });

  it('does not push leader self-loop or static-label room down to written like followers', () => {
    const loopDsl = `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate a_app --> a_app : "retry"
  animate user --> b_app
  animate b_app --> b_db
}
`;
    const loopDoc = parse(loopDsl).document;
    const loopModel = buildModel(loopDoc, DEFAULT_FLOW_PARAMS);
    expect(loopModel.loop[loopModel.ids.indexOf('a_app')]).toBe(30);
    expect(loopModel.loop[loopModel.ids.indexOf('b_app')]).toBe(0);

    const loopLayout = computeLayout(loopDoc);
    expect(checkStructure(loopDoc, loopLayout)).toEqual([]);
    expectSameFrameSize(loopLayout, 'a', 'b');
    expect(isTwinAligned(loopLayout, 'a', 'b')).toBe(true);
    expectSameRelPos(loopLayout, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(loopLayout, 'a', 'a_db', 'b', 'b_db');

    const labelDsl = `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b "Zone B" [like: a] {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  static a_app --> a_db : "Nightly batch export of every order"
  animate user --> b_app
  animate b_app --> b_db
}
`;
    const labelDoc = parse(labelDsl).document;
    const labelModel = buildModel(labelDoc, DEFAULT_FLOW_PARAMS);
    const pairKey = (u: number, v: number): number =>
      u < v ? u * labelModel.n + v : v * labelModel.n + u;
    const aKey = pairKey(labelModel.ids.indexOf('a_app'), labelModel.ids.indexOf('a_db'));
    const bKey = pairKey(labelModel.ids.indexOf('b_app'), labelModel.ids.indexOf('b_db'));
    expect(labelModel.labelNeed.get(aKey)).toBeGreaterThan(0);
    expect(labelModel.labelNeed.get(bKey)).toBeUndefined();

    const labelLayout = computeLayout(labelDoc);
    expect(checkStructure(labelDoc, labelLayout)).toEqual([]);
    expectSameFrameSize(labelLayout, 'a', 'b');
    expect(isTwinAligned(labelLayout, 'a', 'b')).toBe(true);
    expectSameRelPos(labelLayout, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(labelLayout, 'a', 'a_db', 'b', 'b_db');
  });

  it('keeps written like room propagation isolated from found twins in outer groups', () => {
    // outer1 and outer2 are auto-detected found twins (no `like` between them), each containing
    // its own written `like` pair. Only outer2's written pair has a self-loop and a two-line
    // header; outer1's written pair must not pull loop or header room across the found-twin link.
    const dsl = `
node user "User" [icon: users]
group outer1 "Region 1" {
  group s1a "Zone 1A" {
    node a1 "App" [icon: server]
    node d1 "DB" [icon: database]
  }
  group s1b "Zone 1B" [like: s1a] {
    node a2 "App" [icon: server]
    node d2 "DB" [icon: database]
  }
}
group outer2 "Region 2" {
  group s2a "Zone 2A" {
    node a3 "App" [icon: server]
    node d3 "DB" [icon: database]
  }
  group s2b "Zone 2B: the disaster recovery standby zone in the second region, kept warm" [like: s2a] {
    node a4 "App" [icon: server]
    node d4 "DB" [icon: database]
  }
}
step "Requests" {
  animate user --> a1
  animate a1 --> d1
  animate user --> a2
  animate a2 --> d2
  animate user --> a3
  animate a3 --> d3
  animate user --> a4
  animate a4 --> d4
  animate a4 --> a4 : "retry"
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    // Confirm outer1 -> outer2 was auto-detected as a found twin and linked s1a -> s2a as written:false.
    expect(model.twinPairs.some((tp) => !tp.written)).toBe(true);
    const s1aIdx = model.ids.indexOf('s1a');
    const s2aIdx = model.ids.indexOf('s2a');
    expect(model.followers.get(s1aIdx)?.some((f) => f.target === s2aIdx && !f.written)).toBe(true);

    // Loop room propagates from s2b (a4) -> s2a (a3), but NEVER across the found link to s1a (a1).
    expect(model.loop[model.ids.indexOf('a4')]).toBe(30);
    expect(model.loop[model.ids.indexOf('a3')]).toBe(30);
    expect(model.loop[model.ids.indexOf('a1')]).toBe(0);
    expect(model.loop[model.ids.indexOf('a2')]).toBe(0);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // Each written `like` pair aligns internally, while s1a stays shorter than s2a (no loop/2-line header leak).
    expectSameFrameSize(layout, 's1a', 's1b');
    expectSameFrameSize(layout, 's2a', 's2b');
    expect(layout.groups.s1a?.height).toBeLessThan(layout.groups.s2a?.height ?? 0);
  });
});
