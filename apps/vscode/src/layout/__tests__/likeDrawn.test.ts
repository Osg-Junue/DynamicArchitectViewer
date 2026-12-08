import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';
import { computeLayout } from '../index';
import { likeBroken } from './drawnAlike';

/** Lays a diagram out and states the rules of `like` on its rectangles (`likeBroken`). */
function broken(dsl: string): ReturnType<typeof likeBroken> {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return likeBroken(document, computeLayout(document));
}

const NONE = { notAlike: [], apart: [], beside: [] };

describe('a group written like another is drawn as it is written', () => {
  it('draws the copy alike where it has a line between two parts that its original lacks', () => {
    // The copy's line n3 --> n4 asks n3 and n4 a line's gap apart; the original's n0 and n1
    // have no line between them. The copy used to be drawn 14 taller, n3 and n4 162 apart
    // against 132.
    const dsl = `
node user "User" [icon: users]
group g0 "Region 1" {
  node n0 "n0" [icon: queue]
  node n1 "n1" [icon: server]
  group g1 "B" {
    node n2 "n2" [icon: database]
  }
}
group g2 like g0 "Region 2" {
  node n3 "n3" [icon: queue]
  node n4 "n4" [icon: server]
  group g3 "B" {
    node n5 "n5" [icon: database]
  }
}
step "Flow" {
  animate user --> n0
  animate n1 --> n2
  animate user --> n3
  animate n3 --> n4
  animate n3 --> n5
  static n1 ..> n3 : "Async replication"
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });

  it('draws a recovery site like its headquarters where only the copy has some lines', () => {
    // Written before it was ever laid out (one of twenty such diagrams, three of which broke
    // the rule): the recovery site was 448 tall against 364.
    const dsl = `
title "Headquarters and recovery site"
node emp "Employees" [icon: users]
group hq "Headquarters" {
  node vpn1 "VPN" [icon: shield]
  group srv1 "Servers" {
    node erp1 "ERP" [icon: server]
    node mail1 "Mail" [icon: mail]
  }
  group sto1 "Storage" {
    node san1 "SAN" [icon: storage]
    node tape1 "Tape" [icon: vault]
  }
  node mon1 "Monitoring" [icon: monitor]
}
group rec like hq "Recovery site" {
  node vpn2 "VPN" [icon: shield]
  group srv2 "Servers" {
    node erp2 "ERP" [icon: server]
    node mail2 "Mail" [icon: mail]
  }
  group sto2 "Storage" {
    node san2 "SAN" [icon: storage]
    node tape2 "Tape" [icon: vault]
  }
  node mon2 "Monitoring" [icon: monitor]
}
step "Work" {
  animate emp --> vpn1
  animate vpn1 --> erp1
  animate vpn1 --> mail1
  animate erp1 --> san1
  animate mail1 --> san1
}
step "Protect" {
  animate san1 --> tape1
  static san1 ..> san2 : "replicate"
}
step "Watch" {
  static mon1 ..> erp1
  static mon2 ..> san2
  animate mon2 --> vpn2
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });

  it('draws a copy of a copy like the first original, whose name is shorter', () => {
    // rb copies ra, which holds a2 like a1: rb's b2 is a copy of a copy. The line into y2 must
    // clear the name of b2, and so of a2 and a1: a2 was drawn 208 wide against 294.
    const dsl = `
node user "User" [icon: users]
group ra "Region A" {
  group a1 "Availability zone one" {
    node x1 "Balancer" [icon: lb]
  }
  group a2 like a1 "Availability zone two" {
    node x2 "Balancer" [icon: lb]
  }
}
group rb like ra "Region B" {
  group b1 "Availability zone one" {
    node y1 "Balancer" [icon: lb]
  }
  group b2 "Availability zone two" {
    node y2 "Balancer" [icon: lb]
  }
}
step "Flow" {
  animate user --> x1
  animate user --> y1
  animate y1 --> y2
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });
});

describe('the lines inside copies pull on the arrangement the copies share', () => {
  it('draws the lines two copies have straight, where their original has other lines too', () => {
    // EU and AP take the inside of US, which also feeds its zone b: their lines into zone a and
    // on to the regional database stepped aside, as US's own lines pulled the arrangement.
    const dsl = `
node user "User" [icon: users]
node dns "DNS" [icon: dns]
group us "US" {
  node edge1 "Regional LB" [icon: lb]
  group aza1 "Zone a" {
    node web_a1 "Web" [icon: server]
    node api_a1 "API" [icon: api]
  }
  group azb1 "Zone b" {
    node web_b1 "Web" [icon: server]
    node api_b1 "API" [icon: api]
  }
  node store1 "Regional DB" [icon: database]
}
group eu like us "EU" {
  node edge2 "Regional LB" [icon: lb]
  group aza2 "Zone a" {
    node web_a2 "Web" [icon: server]
    node api_a2 "API" [icon: api]
  }
  group azb2 "Zone b" {
    node web_b2 "Web" [icon: server]
    node api_b2 "API" [icon: api]
  }
  node store2 "Regional DB" [icon: database]
}
group ap like us "AP" {
  node edge3 "Regional LB" [icon: lb]
  group aza3 "Zone a" {
    node web_a3 "Web" [icon: server]
    node api_a3 "API" [icon: api]
  }
  group azb3 "Zone b" {
    node web_b3 "Web" [icon: server]
    node api_b3 "API" [icon: api]
  }
  node store3 "Regional DB" [icon: database]
}
step "Routing" {
  animate user --> dns
  animate dns --> edge1
  animate dns --> edge2
  animate dns --> edge3
}
step "US" {
  animate edge1 --> web_a1
  animate edge1 --> web_b1
  animate web_a1 --> api_a1
  animate web_b1 --> api_b1
  animate api_a1 --> store1
  animate api_b1 --> store1
}
step "EU and AP" {
  animate edge2 --> web_a2
  animate web_a2 --> api_a2
  animate api_a2 --> store2
  animate edge3 --> web_a3
  animate web_a3 --> api_a3
  animate api_a3 --> store3
}
step "Replication" {
  static store1 ..> store2 : "async"
  static store1 ..> store3 : "async"
}
`;
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(likeBroken(document, layout)).toEqual(NONE);
    const inLine = (a: string, b: string): boolean => {
      const p = layout.nodes[a];
      const q = layout.nodes[b];
      if (!p || !q) return false;
      return (
        Math.abs(p.x + p.width / 2 - (q.x + q.width / 2)) < 0.5 ||
        Math.abs(p.y + p.height / 2 - (q.y + q.height / 2)) < 0.5
      );
    };
    for (const [a, b] of [
      ['edge2', 'web_a2'],
      ['web_a2', 'api_a2'],
      ['api_a2', 'store2'],
    ] as const) {
      expect(inLine(a, b), `${a} --> ${b}`).toBe(true);
    }
  });
});

describe('groups written like one another stand in one column', () => {
  it('stands ten stores fed by one user in one column', () => {
    // The fourth store stood left of the column, the user in its place: setting it in line failed
    // on the lines of the stores set in line before it, which were not given up.
    const stores = Array.from({ length: 10 }, (_, i) =>
      [
        `group s${i}${i > 0 ? ' like s0' : ''} "Store ${i + 1}" {`,
        `  node s${i}_0 "POS" [icon: monitor]`,
        '}',
      ].join('\n'),
    );
    const lines = Array.from({ length: 10 }, (_, i) => `  animate user --> s${i}_0`);
    const dsl = ['node user "User" [icon: users]', ...stores, 'step "Flow" {', ...lines, '}'].join(
      '\n',
    );
    expect(broken(dsl)).toEqual(NONE);
  });

  it('stands three zones in one column where an outside node has lines into two of them', () => {
    // Three copies are enough: zone 3 stood left of the other two.
    const dsl = `
node user "User" [icon: browser]
node extra "Monitor" [icon: desktop]
group az1 "Zone 1" {
  node n1_0 "Web" [icon: server]
  node n1_1 "App" [icon: container]
}
group az2 like az1 "Zone 2" {
  node n2_0 "Web" [icon: server]
  node n2_1 "App" [icon: container]
}
group az3 like az1 "Zone 3" {
  node n3_0 "Web" [icon: server]
  node n3_1 "App" [icon: container]
}
step "Flow" {
  animate user --> n1_0
  animate user --> n2_0
  animate user --> n3_0
  animate n1_0 --> n1_1
  animate n2_0 --> n2_1
  animate n3_0 --> n3_1
}
step "More" {
  static extra ..> n2_1
  static n3_0 ..> extra
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });

  it('counts two piles of one box that cannot both be columns, and makes each one run of it', () => {
    const dsl = `
node user "User" [icon: users]
group a1 "A 1" {
  node a1n "App" [icon: server]
}
group a2 like a1 "A 2" {
  node a2n "App" [icon: server]
}
group b1 "B 1" {
  node b1n "DB" [icon: database]
}
group b2 like b1 "B 2" {
  node b2n "DB" [icon: database]
}
step "Flow" {
  animate user --> a1n
  animate user --> a2n
  animate user --> b1n
  animate user --> b2n
}
`;
    const { document } = parse(dsl);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    const [user, a1, a2, b1, b2] = ['user', 'a1', 'a2', 'b1', 'b2'].map((id) =>
      model.ids.indexOf(id),
    );
    expect(eng.piles).toEqual([
      [a1, a2],
      [b1, b2],
    ]);
    eng.arrangeAll();
    expect(eng.unstacked()).toBe(0);
    // by hand: each pile in order, a1 left of b1 and b2 left of a2: the two columns cross
    eng.P[0] = [user, a1, b1, b2, a2] as number[];
    eng.M[0] = [user, b2, a2, a1, b1] as number[];
    eng.reindex(0);
    expect(eng.unstacked()).toBe(1);
    const layout = eng.finish();
    expect(likeBroken(document, layout).beside.length).toBeGreaterThan(0);
    expect(eng.misdrawn).toBeGreaterThan(0);
    // each made one run of the box, in the order written: two such runs never cross
    expect(eng.stackRuns()).toBe(true);
    expect(eng.unstacked()).toBe(0);
    eng.finish();
    expect(eng.misdrawn).toBe(0);
    // the search itself keeps the two columns apart
    expect(likeBroken(document, computeLayout(document))).toEqual(NONE);
  });
});

describe('no pass arranges a copy otherwise than its original', () => {
  // The copy has one long line of its own, from its first subgroup to its last.
  const dsl = `
group lead "Site A" {
  group l_edge "Edge" {
    node l_cdn "CDN" [icon: cdn]
    node l_waf "WAF" [icon: firewall]
  }
  group l_app "App" {
    node l_api "API" [icon: api]
  }
  group l_data "Data" {
    node l_db "DB" [icon: database]
  }
  group l_store "Storage" {
    node l_s3 "Bucket" [icon: storage]
    node l_log "Logs" [icon: storage]
  }
}
group fol like lead "Site B" {
  group f_edge "Edge" {
    node f_cdn "CDN" [icon: cdn]
    node f_waf "WAF" [icon: firewall]
  }
  group f_app "App" {
    node f_api "API" [icon: api]
  }
  group f_data "Data" {
    node f_db "DB" [icon: database]
  }
  group f_store "Storage" {
    node f_s3 "Bucket" [icon: storage]
  }
}
step "Static files in site B" {
  animate f_cdn --> f_s3
}
`;

  it('keeps the arrangement of the leader in a follower, whatever is written into its own orders', () => {
    const { document } = parse(dsl);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    const lead = model.ids.indexOf('lead');
    const fol = model.ids.indexOf('fol');
    expect(eng.arranges(lead)).toBe(true);
    expect(eng.arranges(fol)).toBe(false);
    const theirs = (): string[] => (eng.P[fol] as number[]).map((k) => model.ids[k] as string);
    const asLead = theirs();
    // a pass that forgets the follower: its last subgroup put first
    const P = eng.P[fol] as number[];
    const M = eng.M[fol] as number[];
    P.unshift(P.pop() as number);
    M.unshift(M.pop() as number);
    eng.reindex(fol);
    expect(theirs()).toEqual(asLead);
  });

  it('tries no line inside a copy shorter: the copy keeps the inside of its original', () => {
    // The trial moved the copy's storage next to its edge, and the copy was no longer alike.
    const { document } = parse(dsl);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    eng.improveAll();
    eng.reachLines(DEFAULT_FLOW_PARAMS.reach, DEFAULT_FLOW_PARAMS.reachRounds);
    expect(likeBroken(document, eng.finish())).toEqual(NONE);
    expect(eng.misdrawn).toBe(0);
  });
});

describe('the picture does not depend on which of two boxes is written first', () => {
  // Service B leads (it has a stage more): with region A written first, region A was arranged
  // around Service A before Service B, and so Service A, was arranged at all.
  const regionA = `group reg_a "Region A" {
  node a_in "in" [icon: router]
  node a_auth "auth" [icon: auth]
  node a_cache "cache" [icon: cache]
  node a_queue "queue" [icon: queue]
  node a_mon "mon" [icon: desktop]
  node a_log "log" [icon: storage]
  node a_db "db" [icon: database]
  node a_out "out" [icon: external]
  group svc_a "Service A" {
    node sa1 "Stage 1" [icon: container]
    node sa2 "Stage 2" [icon: container]
    node sa3 "Stage 3" [icon: container]
    node sa4 "Stage 4" [icon: container]
    node sa5 "Stage 5" [icon: container]
  }
}`;
  const regionB = `group reg_b "Region B" {
  node b_in "in" [icon: router]
  group svc_b like svc_a "Service B" {
    node sb1 "Stage 1" [icon: container]
    node sb2 "Stage 2" [icon: container]
    node sb3 "Stage 3" [icon: container]
    node sb4 "Stage 4" [icon: container]
    node sb5 "Stage 5" [icon: container]
    node sb6 "Stage 6" [icon: container]
  }
  node b_out "out" [icon: external]
}`;
  const steps = `step "Region A" {
  animate user --> a_in
  animate a_in --> a_auth
  animate a_auth --> sa1
  animate sa1 --> sa2
  animate sa2 --> sa3
  animate sa3 --> sa4
  animate sa4 --> sa5
  animate sa5 --> a_out
  animate sa5 --> a_cache
  animate sa4 --> a_queue
  animate a_queue --> a_db
  static sa2 ..> a_log
  static a_queue ..> a_mon
  animate a_cache --> a_db
}
step "Region B" {
  animate user --> b_in
  animate b_in --> sb1
  animate sb1 --> sb2
  animate sb2 --> sb3
  animate sb3 --> sb4
  animate sb4 --> sb5
  animate sb5 --> sb6
  animate sb6 --> b_out
}`;

  it('arranges the leader of a copy before the box that holds the copy', () => {
    const user = 'node user "User" [icon: browser]';
    const ab = parse([user, regionA, regionB, steps].join('\n')).document;
    const ba = parse([user, regionB, regionA, steps].join('\n')).document;
    const sorted = (layout: ReturnType<typeof computeLayout>): string =>
      JSON.stringify([
        Object.entries(layout.nodes).sort(([x], [y]) => (x < y ? -1 : 1)),
        Object.entries(layout.groups).sort(([x], [y]) => (x < y ? -1 : 1)),
      ]);
    expect(sorted(computeLayout(ab))).toBe(sorted(computeLayout(ba)));
  });
});

describe('a line that only a copy has', () => {
  it('is tried shorter in the group the copy is arranged as', () => {
    // Only the DR site has the lines fw2 --> bak2 and bak2 --> erpdb2. No line inside a copy was
    // tried shorter (a copy takes the arrangement of its original): the backup stood a row below
    // the database, apart from the firewall it is fed by.
    const dsl = `
node staff "Staff" [icon: users]
group main "Main site" {
  node fw1 "Firewall" [icon: firewall]
  group dmz1 "DMZ" {
    node proxy1 "Proxy" [icon: gateway]
  }
  group inside1 "Internal" {
    node erp1 "ERP" [icon: server]
    node erpdb1 "ERP DB" [icon: database]
  }
  node bak1 "Backup" [icon: storage]
}
group dr like main "DR site" {
  node fw2 "Firewall" [icon: firewall]
  group dmz2 "DMZ" {
    node proxy2 "Proxy" [icon: gateway]
  }
  group inside2 "Internal" {
    node erp2 "ERP" [icon: server]
    node erpdb2 "ERP DB" [icon: database]
  }
  node bak2 "Backup" [icon: storage]
}
step "Daily work" {
  animate staff --> fw1
  animate fw1 --> proxy1
  animate proxy1 --> erp1
  animate erp1 --> erpdb1
}
step "Backup" {
  animate erpdb1 --> bak1
  static bak1 ..> bak2 : "nightly copy"
}
step "Restore at the DR site" {
  animate bak2 --> erpdb2
  animate fw2 --> bak2
}
`;
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(likeBroken(document, layout)).toEqual(NONE);
    expect(layout.nodes.bak2?.y).toBe(layout.nodes.fw2?.y);
  });
});
