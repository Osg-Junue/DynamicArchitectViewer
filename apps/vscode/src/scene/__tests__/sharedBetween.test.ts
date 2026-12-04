import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';

const layoutOf = (dsl: string) => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return computeLayout(document);
};

describe('a group shared by groups drawn alike', () => {
  // Two zones written alike, and a bus that both have lines with. The bus is no stage of the
  // flow. Laid out for the count of the lines alone it stands to the right of the zones, and its
  // lines wind round them.
  const twoZonesAndBus = `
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

  it('stands between them, its nodes in one row under and over the nodes they have lines with', () => {
    const layout = layoutOf(twoZonesAndBus);
    const a = layout.groups.az_a;
    const b = layout.groups.az_b;
    const bus = layout.groups.shared_bus;
    expect(a && b && bus).toBeTruthy();
    if (!a || !b || !bus) return;
    expect(a.y + a.height).toBeLessThanOrEqual(bus.y);
    expect(bus.y + bus.height).toBeLessThanOrEqual(b.y);
    const row = ['s_auth', 's_bus', 's_log'].map((id) => layout.nodes[id]?.y);
    expect(new Set(row).size).toBe(1);
    const across = (id: string): number => layout.nodes[id]?.x ?? Number.NaN;
    expect(Math.abs(across('s_bus') - across('a_api'))).toBeLessThanOrEqual(16);
    expect(Math.abs(across('s_log') - across('a_db'))).toBeLessThanOrEqual(16);
  });

  it('leaves what feeds the groups where the flow puts it', () => {
    const layout = layoutOf(twoZonesAndBus);
    const entry = layout.groups.entry;
    const a = layout.groups.az_a;
    expect(entry && a).toBeTruthy();
    if (entry && a) expect(entry.x + entry.width).toBeLessThanOrEqual(a.x);
  });

  // Two regions written alike inside a cloud, and services both have lines with. Between the
  // regions the lines are a third shorter, though one of them bends once more: short lines come
  // first.
  const twoRegionsAndServices = `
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

  it('stands between them where the lines get much shorter, even with a bend more', () => {
    const layout = layoutOf(twoRegionsAndServices);
    const a = layout.groups.reg_a;
    const b = layout.groups.reg_b;
    const shared = layout.groups.reg_shared;
    expect(a && b && shared).toBeTruthy();
    if (!a || !b || !shared) return;
    expect(a.y + a.height).toBeLessThanOrEqual(shared.y);
    expect(shared.y + shared.height).toBeLessThanOrEqual(b.y);
  });
});
