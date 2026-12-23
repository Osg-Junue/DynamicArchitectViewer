import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { Places } from '../flow/alignment';
import { buildModel, computeFlowLayout, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';
import { computeLayout, type Layout } from '../index';
import { likeBroken } from './drawnAlike';

/** Lays a diagram out and states the rules of `like` on its rectangles (`likeBroken`). */
function broken(dsl: string): ReturnType<typeof likeBroken> {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return likeBroken(document, computeLayout(document));
}

/** The groups and nodes of a layout drawn with no width or no height. */
const unsized = (layout: Layout): string[] =>
  Object.entries({ ...layout.groups, ...layout.nodes })
    .filter(([, r]) => r.width < 0.5 || r.height < 0.5)
    .map(([id]) => id);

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

  it.each([
    [
      'the way back of a two-way line',
      'step "S1" {\n  animate n1 <-> hub\n  animate hub --> n0\n}',
    ],
    [
      'a line written back',
      'step "Ask" {\n  animate n1 --> hub\n}\nstep "Answer" {\n  animate hub --> n1\n  animate hub --> n0\n}',
    ],
    [
      'a line that closes a loop',
      'step "S1" {\n  animate m1 --> n1\n  animate n1 --> hub\n  animate hub --> n0\n  animate n0 --> m0\n}\nstep "S2" {\n  animate hub --> m1\n}',
    ],
  ])('stands two copies fed from one box in one column where it feeds one by %s', (_, steps) => {
    // The box was taken for a stage between the copies: the copy it feeds only by that line was
    // drawn left of it, the other right of it.
    const dsl = `group g0 "G0" {
  node n0 "N0"
  node m0 "M0"
}
group g1 like g0 "G1" {
  node n1 "N1"
  node m1 "M1"
}
node hub "Hub"
${steps}
`;
    expect(broken(dsl)).toEqual(NONE);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(layout.groups.g1?.x).toBe(layout.groups.g0?.x);
  });

  it('stands two copies in one column where only the way back of a two-way line leads from one to the other', () => {
    // The way back of a two-way line is no stage of a pipeline: n0 <-> hub runs from g0 to the
    // hub as written, and nothing leads from g1 to g0 or from g0 to g1 one way.
    const dsl = `group g0 "G0" {
  node n0 "N0"
}
group g1 like g0 "G1" {
  node n1 "N1"
}
node hub "Hub"
step "S1" {
  animate n0 <-> hub
  animate n1 --> hub
}
`;
    expect(broken(dsl)).toEqual(NONE);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(layout.groups.g1?.x).toBe(layout.groups.g0?.x);
  });

  it('stands three copies in one column where the flow keeps a two-way line its way back', () => {
    // nb leads to nc by way of x, so `nc <-> nb` as written would close a loop: the flow keeps it
    // from nb to nc, its way back, which made b and c stages of a pipeline, a b c in a row.
    const dsl = `group p "P" {
  group a "A" {
    node na "a"
  }
  group b like a "B" {
    node nb "b"
  }
  group c like a "C" {
    node nc "c"
  }
}
node x "X"
step "s1" {
  animate na --> nb
  animate nb --> x
  animate x --> nc
  animate nc <-> nb
}
`;
    expect(broken(dsl)).toEqual(NONE);
    const { document } = parse(dsl);
    const { groups } = computeLayout(document);
    expect([groups.b?.x, groups.c?.x]).toEqual([groups.a?.x, groups.a?.x]);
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

  // Three piles of one box, each pair standing one way only: d1 left of q0, q1 left of w0, w1 left
  // of d0. As columns each would stand left of itself. Only two piles that cross were seen: the
  // three columns were made one each, the rules across turned in a circle, and every rectangle
  // was left at the origin with no size, counted as drawn alike.
  const ring = `
node user "User" [icon: users]
group box "Box" {
  group d0 "D 0" {
    node d0_n "d0" [icon: database]
  }
  group d1 like d0 "D 1" {
    node d1_n "d1" [icon: database]
  }
  group q0 "Q 0" {
    node q0_n "q0" [icon: queue]
  }
  group q1 like q0 "Q 1" {
    node q1_n "q1" [icon: queue]
  }
  group w0 "W 0" {
    node w0_n "w0" [icon: server]
  }
  group w1 like w0 "W 1" {
    node w1_n "w1" [icon: server]
  }
}
step "Flow" {
  animate user --> d0_n
  animate user --> q0_n
  animate user --> w0_n
  animate d1_n --> q1_n
  animate q1_n --> w0_n
  animate w0_n --> d1_n
}
`;

  /** The engine of `ring`, its box arranged by hand with the three piles in a ring. */
  const inRing = (): Engine => {
    const model = buildModel(parse(ring).document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    const box = model.ids.indexOf('box');
    const order = (ids: string): number[] => ids.split(' ').map((id) => model.ids.indexOf(id));
    eng.P[box] = order('q0 d0 d1 w0 w1 q1');
    eng.M[box] = order('w1 q1 d1 w0 q0 d0');
    eng.reindex(box);
    return eng;
  };

  it('counts three piles of one box that stand in a ring, and makes each one run of it', () => {
    const eng = inRing();
    expect(eng.unstacked()).toBe(3);
    const layout = eng.finish();
    expect(unsized(layout)).toEqual([]);
    expect(eng.misdrawn).toBeGreaterThan(0);
    expect(eng.stackRuns()).toBe(true);
    expect(eng.unstacked()).toBe(0);
    expect(unsized(eng.finish())).toEqual([]);
    expect(eng.misdrawn).toBe(0);
  });

  it('draws every box with a size where columns turn in a circle all the same', () => {
    // A defect that lets every column through: the rules across turn in a circle. The boxes are
    // drawn without the columns, and the rule is counted broken.
    const eng = inRing();
    const inner = eng as unknown as { columnLive: Uint8Array; liveColumns: () => boolean };
    inner.liveColumns = () => {
      inner.columnLive.fill(1);
      return true;
    };
    expect(unsized(eng.finish())).toEqual([]);
    expect(eng.misdrawn).toBeGreaterThan(0);
  });

  it('counts no group drawn with no size as drawn alike or in a column', () => {
    const eng = inRing();
    eng.stackRuns();
    eng.finish();
    expect(eng.misdrawn).toBe(0);
    const none = new Float64Array(eng.m.n);
    const inner = eng as unknown as { misdrawnAlike: (places: Places) => number };
    // three copies not drawn alike, three pairs not in one column
    expect(inner.misdrawnAlike({ left: none, right: none, top: none, bottom: none })).toBe(6);
  });

  it('draws a picture where columns in a circle meet the rules of the flow', () => {
    // A defect that lets every pile through (`leftRing` blind): the columns of c0 cross. The rules
    // of the flow were raised round their circle without end, before the first solve could fail:
    // an error after seconds. The boxes are drawn without the columns instead.
    const dsl = `
group c0 "c0" {
  group a0 "A0" {
  }
  group a1 like a0 "A1" {
    node n9 "n9" [icon: function]
  }
  group b0 "B0" {
  }
  group b1 like b0 "B1" {
    node n12 "n12" [icon: storage]
    node n13 "n13" [icon: server]
  }
}
group d0 "d0" {
  group e0 "E0" {
  }
  group e1 like e0 "E1" {
    node n20 "n20" [icon: queue]
  }
  group f0 "F0" {
  }
  group f1 like f0 "F1" {
  }
}
step "S0" {
  animate n13 --> n9
  animate n20 --> n12
}
`;
    const inner = Engine.prototype as unknown as { leftRing: () => undefined };
    const keep = inner.leftRing;
    inner.leftRing = () => undefined;
    try {
      const stats: { unstacked?: number } = {};
      // the one picture the search leaves so: among several, one without such columns is taken
      const layout = computeFlowLayout(parse(dsl).document, { starts: [], settle: 0 }, stats);
      expect(unsized(layout)).toEqual([]);
      expect(stats.unstacked).toBeGreaterThan(0);
    } finally {
      inner.leftRing = keep;
    }
  });

  it.each([
    ['three piles of one box', ring],
    [
      'piles in a box and in its copy',
      `
node user "User" [icon: users]
group c0 "Cloud" {
  group ag0 "Zone 1" {
    node an0 "an0" [icon: storage]
    node an1 "an1" [icon: database]
    group ag1 "Inner" {
      node an2 "an2" [icon: cache]
    }
  }
  group ag2 like ag0 "Zone 2" {
    node an3 "an3" [icon: storage]
    node an4 "an4" [icon: database]
    group ag3 "Inner" {
      node an5 "an5" [icon: cache]
    }
  }
  group ag4 "Tier 1" {
    node an6 "an6" [icon: lb]
    node an7 "an7" [icon: database]
    node an8 "an8" [icon: monitor]
  }
  group ag5 like ag4 "Tier 2" {
    node an9 "an9" [icon: lb]
  }
  group ag6 "Cell 1" {
    node an12 "an12" [icon: storage]
    node an13 "an13" [icon: cache]
    node an14 "an14" [icon: cache]
  }
  group ag7 like ag6 "Cell 2" {
    node an15 "an15" [icon: storage]
  }
  node an18 "an18" [icon: database]
}
group c1 like c0 "Cloud 2" {
  group bg0 "Zone 1" {
    node bn0 "bn0" [icon: function]
  }
  group bg2 "Zone 2" {
    node bn4 "bn4" [icon: function]
    node bn5 "bn5" [icon: monitor]
    group bg3 "Inner" {
      node bn7 "bn7" [icon: cache]
    }
  }
  group bg4 "Tier 1" {
    node bn8 "bn8" [icon: queue]
    node bn9 "bn9" [icon: lb]
  }
  group bg5 "Tier 2" {
    node bn10 "bn10" [icon: queue]
    node bn11 "bn11" [icon: lb]
  }
  group bg6 "Tier 3" {
    node bn12 "bn12" [icon: queue]
    node bn13 "bn13" [icon: lb]
  }
}
step "Flow" {
  animate user --> an0
  animate an0 --> an1
  static an1 ..> an2
  animate user --> an6
  animate an6 --> an7
  animate an7 --> an8
  animate user --> an9
  animate user --> an12
  animate an12 --> an13
  animate user --> an15
  static an4 ..> an9
  animate an5 --> an18
  animate an8 --> an18
  animate an14 --> an18
  animate user --> bn0
  animate user --> bn4
  animate user --> bn10
  animate user --> bn12
}
`,
    ],
  ])(
    'keeps piles out of a ring of columns: %s',
    (_name, dsl) => {
      const { document } = parse(dsl);
      const layout = computeLayout(document);
      expect(unsized(layout)).toEqual([]);
      expect(likeBroken(document, layout)).toEqual(NONE);
      // the search packs no column that the caches would find in a ring
      expect(computeFlowLayout(document, {}, undefined, { verifyCaches: true })).toEqual(
        computeFlowLayout(document),
      );
    },
    45_000,
  );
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

  it('moves nothing inside a copy for a line of its own: the copy keeps the inside of its original', () => {
    // A move once put the copy's storage next to its edge, and the copy was no longer alike.
    const { document } = parse(dsl);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    eng.improveAll();
    const back = eng.keep();
    const moves = eng.moves();
    expect(moves.length).toBeGreaterThan(5);
    for (const move of moves) {
      move.apply();
      const broken = likeBroken(document, eng.finish());
      expect(broken.notAlike).toEqual([]);
      expect(eng.misdrawn).toBe(0);
      // A move may set the copy beside its original, and is then known to break the rule.
      if (broken.apart.length + broken.beside.length > 0)
        expect(eng.unstacked()).toBeGreaterThan(0);
      back();
    }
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
  it('counts where the group the copy is arranged as is arranged', () => {
    // Only the DR site has the line gw2 --> arch2. Without it the archive stands after the database.
    const dsl = `
node staff "Staff" [icon: users]
group main "Main site" {
  node gw1 "Gateway" [icon: gateway]
  node app1 "App" [icon: server]
  node db1 "DB" [icon: database]
  node arch1 "Archive" [icon: storage]
}
group dr like main "DR site" {
  node gw2 "Gateway" [icon: gateway]
  node app2 "App" [icon: server]
  node db2 "DB" [icon: database]
  node arch2 "Archive" [icon: storage]
}
step "Daily work" {
  animate staff --> gw1
  animate gw1 --> app1
  animate app1 --> db1
}
step "At the DR site" {
  animate staff --> gw2
  animate gw2 --> app2
  animate gw2 --> arch2
}
`;
    const { document } = parse(dsl);
    const layout = computeFlowLayout(document);
    expect(likeBroken(document, layout)).toEqual(NONE);
    for (const n of [1, 2]) {
      expect(layout.nodes[`arch${n}`]?.x).toBe(layout.nodes[`gw${n}`]?.x);
      expect(layout.nodes[`arch${n}`]?.y).toBeGreaterThan(layout.nodes[`gw${n}`]?.y as number);
    }
    const without = computeFlowLayout(parse(dsl.replace('  animate gw2 --> arch2\n', '')).document);
    expect(without.nodes.arch2?.y).toBe(without.nodes.gw2?.y);
  });
});

describe('copies inside copies are drawn alike', () => {
  // Three generated diagrams of copies inside copies that were drawn otherwise than written.
  it('draws a copy inside a copy alike where a pair around it is made alike after it (fuzz M 267)', () => {
    // g2 is written like g7 and stands in g1, which g4 is written like. Tying g4 to g1 hung the
    // parts of g2 on another variable one by one, and so loosened them from g7: no tie may
    // loosen one made before.
    const dsl = `
node user "User" [icon: users]
group g0 "Cloud" {
  group g1 "Region 1" {
    node n0 "n0" [icon: server]
    group g2 like g7 "A" {
      node n1 "n1" [icon: monitor]
      node n2 "n2" [icon: database]
      node n3 "n3" [icon: queue]
    }
    group g3 "Standby zone with a longer name" {
      node n4 "n4" [icon: storage]
      node n5 "n5" [icon: cache]
    }
  }
  group g4 like g1 "Region 2" {
    node n6 "n6" [icon: server]
    group g5 like g6 "A" {
      node n7 "n7" [icon: queue]
      node n8 "n8" [icon: monitor]
      node n9 "n9" [icon: database]
    }
    group g6 "Standby zone with a longer name" {
      node n10 "n10" [icon: storage]
      node n11 "n11" [icon: cache]
      node n12 "n12" [icon: storage]
      node n13 "n13" [icon: cache]
    }
  }
}
group g7 "Shared" {
  node n14 "n14" [icon: monitor]
  node n15 "n15" [icon: function]
}
step "Flow" {
  animate user --> n14
  animate n14 --> n15
  animate user --> n0
  animate n0 --> n1
  animate n1 --> n2
  animate n2 --> n3
  static n3 ..> n4
  animate n4 --> n5
  animate user --> n6
  animate n6 --> n7
  animate n7 --> n8
  static n8 ..> n9
  animate n9 --> n10
  animate n10 --> n11
  static n11 ..> n12
  animate n12 --> n13
  static n2 ..> n7 : "Async replication"
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });

  it('makes a pair alike before a pair that holds one of its groups, however deep (fuzz M 106)', () => {
    // g2 (inside g1) is written like g8; g3 is written like g1. The pair g1, g3 stands deeper
    // than the pair g8, g2 and was made alike first, with g2 not yet like g8.
    const dsl = `
node user "User" [icon: users]
group g0 "Cloud" {
  group g1 "Region 1" {
    node n0 "n0" [icon: database]
    node n1 "n1" [icon: function]
    group g2 like g8 "A" {
      node n2 "n2" [icon: storage]
      node n3 "n3" [icon: queue]
    }
  }
  group g3 like g1 "Region 2" {
    node n4 "n4" [icon: database]
    node n5 "n5" [icon: function]
    group g4 "A" {
      node n6 "n6" [icon: storage]
      node n7 "n7" [icon: queue]
    }
  }
}
group g5 "Other" {
  group g6 "Left" {
    node n8 "n8" [icon: monitor]
    node n9 "n9" [icon: cache]
    node n10 "n10" [icon: storage]
  }
  group g7 like g6 "Right" {
    node n11 "n11" [icon: monitor]
    node n12 "n12" [icon: cache]
    node n13 "n13" [icon: storage]
    node n14 "n14" [icon: cache]
  }
}
group g8 "Shared" {
  node n15 "n15" [icon: queue]
  group g9 "Primary zone" {
    node n16 "n16" [icon: cache]
  }
  group g10 "Primary zone" {
    node n17 "n17" [icon: cache]
    node n18 "n18" [icon: server]
    node n19 "n19" [icon: storage]
  }
}
step "Flow" {
  animate user --> n8
  animate n8 --> n9
  animate n8 --> n10
  animate user --> n11
  animate n11 --> n12
  animate n12 --> n13
  animate n13 --> n14
  animate user --> n15
  static n15 ..> n16
  animate n15 --> n17
  animate n18 --> n19
  animate user --> n0
  animate n0 --> n1
  animate n1 --> n2
  animate n2 --> n3
  animate user --> n4
  animate n4 --> n5
  animate n5 --> n6
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });

  it('gives both groups of a pair the inside of the head of their leaders (fuzz M 153)', () => {
    // g9 leads g19 and is itself led by g16 (inside g12): g9 and g19 used to take the inside g9
    // had before it was made like g16.
    const dsl = `
node user "User" [icon: users]
group g0 "Cloud" {
  group g1 like g8 "Region 1" {
    group g2 "B" {
      node n0 "n0" [icon: lb]
      node n1 "n1" [icon: queue]
      node n2 "n2" [icon: cache]
      group g3 "Zone" {
        node n3 "n3" [icon: lb]
      }
      group g4 like g3 "Standby zone with a longer name" {
        node n4 "n4" [icon: server]
        node n5 "n5" [icon: lb]
      }
    }
    group g5 like g2 "Primary zone" {
      node n6 "n6" [icon: function]
      node n7 "n7" [icon: monitor]
      group g6 "Standby zone with a longer name" {
        node n8 "n8" [icon: queue]
      }
      group g7 "B" {
        node n9 "n9" [icon: server]
        node n10 "n10" [icon: queue]
      }
    }
  }
  group g8 like g1 "Region 2" {
    node n11 "n11" [icon: queue]
    group g9 like g19 "Primary zone" {
      node n12 "n12" [icon: monitor]
      group g10 "Standby zone with a longer name" {
        node n13 "n13" [icon: queue]
        node n14 "n14" [icon: server]
      }
      group g11 "B" {
        node n15 "n15" [icon: server]
        node n16 "n16" [icon: queue]
        node n17 "n17" [icon: queue]
      }
    }
  }
  group g12 like g8 "Region 3" {
    group g13 "B" {
      node n18 "n18" [icon: lb]
      node n19 "n19" [icon: queue]
      node n20 "n20" [icon: cache]
      group g14 "Zone" {
        node n21 "n21" [icon: cache]
        node n22 "n22" [icon: lb]
      }
      group g15 "Standby zone with a longer name" {
        node n23 "n23" [icon: server]
      }
    }
    group g16 like g13 "Primary zone" {
      node n24 "n24" [icon: function]
      node n25 "n25" [icon: monitor]
      node n26 "n26" [icon: cache]
      group g17 "Standby zone with a longer name" {
        node n27 "n27" [icon: queue]
      }
      group g18 like g17 "B" {
        node n28 "n28" [icon: server]
        node n29 "n29" [icon: queue]
        node n30 "n30" [icon: queue]
      }
    }
  }
}
group g19 "Shared" {
  node n31 "n31" [icon: storage]
  node n32 "n32" [icon: monitor]
}
step "Flow" {
  animate user --> n31
  animate n31 --> n32
  animate user --> n0
  animate n0 --> n1
  animate n1 --> n2
  animate n3 --> n4
  animate n0 --> n5
  animate n0 --> n6
  animate n6 --> n7
  animate n7 --> n8
  static n8 ..> n9
  animate n9 --> n10
  animate user --> n11
  animate n11 --> n12
  animate n12 --> n13
  animate n16 --> n17
  animate user --> n18
  static n18 ..> n19
  animate n19 --> n20
  animate n21 --> n22
  animate n22 --> n23
  animate n23 --> n24
  animate n24 --> n25
  animate n25 --> n26
  animate n26 --> n27
  animate n23 --> n28
  animate n29 --> n30
}
`;
    expect(broken(dsl)).toEqual(NONE);
  });
  it('makes no copy wider than its parts ask where a tie is made around an earlier one (rand 235)', () => {
    // g3 is written like g2 inside g4, which g6 is written like. A tie that hung one variable
    // on another alone left g4 and g6 alike but 876 wide, with 228 of room right of their parts
    // and 16 left of them.
    const dsl = `
node user "User" [icon: users]
group g6 like g4 "G" {
  node n10 "database" [icon: database]
  node n11 "api" [icon: api]
  group g5 "G" {
    node n12 "container" [icon: container]
    node n13 "container" [icon: container]
    node n14 "storage" [icon: storage]
  }
}
group g0 "G" {
  node n0 "server" [icon: server]
}
group g1 like g0 "G" {
  node n1 "server" [icon: server]
}
group g4 "G" {
  node n2 "database" [icon: database]
  node n3 "api" [icon: api]
  group g2 "G" {
    node n4 "container" [icon: container]
    node n5 "container" [icon: container]
    node n6 "storage" [icon: storage]
  }
  group g3 like g2 "G" {
    node n7 "container" [icon: container]
    node n8 "container" [icon: container]
    node n9 "storage" [icon: storage]
  }
}
node ext "Ext" [icon: external]
step "Flow" {
  animate n10 --> n13
  animate n12 --> n13
  animate n13 --> n14
  animate n2 --> n3
  animate n2 --> n6
  animate n2 --> n9
  animate n4 --> n5
  animate n5 --> n6
  animate n7 --> n8
  animate user --> n10
  animate user --> n0
  animate user --> n1
  animate user --> n2
  animate n2 --> n12
  animate n10 --> n11
  animate n10 --> n14
  animate n8 --> n9
}
`;
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(likeBroken(document, layout)).toEqual(NONE);
    for (const g of ['g4', 'g6']) {
      const frame = layout.groups[g];
      const parts = [
        ...document.nodes.filter((n) => n.parentId === g).map((n) => layout.nodes[n.id]),
        ...document.groups.filter((k) => k.parentId === g).map((k) => layout.groups[k.id]),
      ];
      expect(frame && parts.every((r) => r)).toBe(true);
      if (!frame) continue;
      const left = Math.min(...parts.map((r) => (r?.x ?? 0) - frame.x));
      const right = Math.min(
        ...parts.map((r) => frame.x + frame.width - (r?.x ?? 0) - (r?.width ?? 0)),
      );
      expect(right, g).toBe(left);
    }
  });

  it('lets a line inside a copy give way where the inside the copy takes points it back (fuzz M 162)', () => {
    // With the inside of the head of its leaders, a line of g1's own failed the tie of g1 to g19,
    // and g1 was drawn 1198 wide against 1084.
    const dsl = `
node user "User" [icon: users]
group g0 "Region 1" {
  node n0 "n0" [icon: server]
  group g1 like g19 "Standby zone with a longer name" {
    node n1 "n1" [icon: cache]
    group g2 "Data tier" {
      node n2 "n2" [icon: queue]
    }
    group g3 like g2 "Standby zone with a longer name" {
      node n3 "n3" [icon: database]
      node n4 "n4" [icon: storage]
    }
  }
  group g4 like g1 "A" {
    node n5 "n5" [icon: function]
    node n6 "n6" [icon: storage]
    node n7 "n7" [icon: function]
  }
}
group g5 like g0 "Region 2" {
  node n8 "n8" [icon: server]
  node n9 "n9" [icon: function]
  group g6 like g9 "Standby zone with a longer name" {
    node n10 "n10" [icon: cache]
    node n11 "n11" [icon: database]
    group g7 "Data tier" {
      node n12 "n12" [icon: queue]
    }
    group g8 "Standby zone with a longer name" {
      node n13 "n13" [icon: storage]
    }
  }
  group g9 "A" {
    node n14 "n14" [icon: function]
    node n15 "n15" [icon: storage]
  }
}
group g10 like g0 "Region 3" {
  node n16 "n16" [icon: server]
  group g11 like g13 "Standby zone with a longer name" {
    node n17 "n17" [icon: cache]
    group g12 "Standby zone with a longer name" {
      node n18 "n18" [icon: database]
    }
  }
  group g13 "A" {
    node n19 "n19" [icon: function]
    node n20 "n20" [icon: storage]
    node n21 "n21" [icon: function]
  }
}
group g14 "Other" {
  group g15 "Left" {
    node n22 "n22" [icon: cache]
    node n23 "n23" [icon: queue]
    node n24 "n24" [icon: storage]
  }
  group g16 like g15 "Right" {
    node n25 "n25" [icon: cache]
    node n26 "n26" [icon: queue]
  }
}
group g17 "Twin 1" {
  node n27 "n27" [icon: lb]
  node n28 "n28" [icon: server]
}
group g18 "Twin 2" {
  node n29 "n29" [icon: lb]
  node n30 "n30" [icon: server]
}
group g19 "Shared" {
  node n31 "n31" [icon: function]
  node n32 "n32" [icon: queue]
  node n33 "n33" [icon: monitor]
  group g20 "B" {
    node n34 "n34" [icon: database]
  }
  group g21 "Standby zone with a longer name" {
    node n35 "n35" [icon: monitor]
    node n36 "n36" [icon: database]
  }
}
step "Flow" {
  animate user --> n22
  animate n22 --> n23
  static n23 ..> n24
  animate user --> n25
  animate n25 --> n26
  animate user --> n27
  animate n27 --> n28
  animate user --> n29
  animate n29 --> n30
  animate user --> n31
  animate n31 --> n32
  animate n33 --> n34
  animate n34 --> n35
  animate n34 --> n36
  static n36 ..> n31 : "Replication to the start"
  animate user --> n0
  animate n1 --> n2
  static n2 ..> n3
  animate n3 --> n4
  animate n4 --> n5
  animate n6 --> n7
  animate user --> n8
  animate n8 --> n9
  animate n9 --> n10
  animate n10 --> n11
  animate n9 --> n12
  animate n12 --> n13
  static n13 ..> n14
  animate user --> n16
  animate n17 --> n18
  animate n17 --> n19
  animate n19 --> n20
  animate n20 --> n21
  static n21 ..> n16 : "Replication to the start"
  static n2 ..> n13 : "Async replication"
}
`;
    expect(broken(dsl)).toEqual(NONE);
  }, 80_000);

  /**
   * `az2` is written like `az1`, and Region B like Region A: `az1` is in two classes. It lacks the
   * cache (`part`, a node or a group) that `az2` and its counterpart `bz1` have, and was given an
   * empty place for each class: two places, so every zone kept room for two caches.
   */
  const lacking = (part: (n: string) => string, line: (n: string) => string): string => `
node users "Users" [icon: users]
group region_a "Region A" {
  group az1 "AZ 1" {
    node a1web "Web" [icon: server]
    node a1db "DB" [icon: database]
    ${part('a1')}
  }
  group az2 like az1 "AZ 2" {
    node a2web "Web" [icon: server]
    node a2db "DB" [icon: database]
    ${part('a2')}
  }
}
group region_b like region_a "Region B" {
  group bz1 "AZ 1" {
    node b1web "Web" [icon: server]
    node b1db "DB" [icon: database]
    ${part('b1')}
  }
  group bz2 "AZ 2" {
    node b2web "Web" [icon: server]
    node b2db "DB" [icon: database]
    ${part('b2')}
  }
}
step "Requests" {
  animate users --> a1web
  animate a1web --> a1db
  ${line('a1')}
  animate users --> a2web
  animate a2web --> a2db
  ${line('a2')}
  animate users --> b1web
  animate b1web --> b1db
  ${line('b1')}
  animate users --> b2web
  animate b2web --> b2db
  ${line('b2')}
}
`;

  /** The size of a zone, and where the parts of it, whose ids start with `own`, stand in it. */
  const inside = (layout: Layout, zone: string, own: string) => {
    const at = layout.groups[zone];
    if (!at) throw new Error(`nothing drawn for ${zone}`);
    const parts = Object.entries({ ...layout.groups, ...layout.nodes }).filter(
      ([id]) => id !== zone && id.startsWith(own),
    );
    return {
      size: [at.width, at.height],
      parts: Object.fromEntries(
        parts.map(([id, r]) => [id, [r.x - at.x, r.y - at.y, r.width, r.height]]),
      ),
    };
  };

  it.each([
    ['a node', (n: string) => `node ${n}cache "Cache" [icon: cache]`],
    [
      'a group',
      (n: string) => `group ${n}tier "Cache tier" { node ${n}cache "Cache" [icon: cache] }`,
    ],
  ])('keeps one empty place for %s that a group in two classes lacks', (_, part) => {
    const line = (n: string) => `animate ${n}db --> ${n}cache`;
    const without = (make: (n: string) => string) => (n: string) => (n === 'a1' ? '' : make(n));
    const drawn = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      return computeLayout(document);
    };
    const asWritten = drawn(lacking(without(part), without(line)));
    // Drawn as if az1 had the cache: the empty place stands where it would.
    const whole = drawn(lacking(part, line));
    for (const [zone, own] of [
      ['az1', 'a1'],
      ['az2', 'a2'],
      ['bz1', 'b1'],
      ['bz2', 'b2'],
    ] as const) {
      const { size, parts } = inside(asWritten, zone, own);
      const full = inside(whole, zone, own);
      expect(size, zone).toEqual(full.size);
      expect(Object.keys(parts).length, zone).toBeGreaterThanOrEqual(2);
      for (const [id, at] of Object.entries(parts)) expect(at, id).toEqual(full.parts[id]);
    }
  });

  it('keeps one empty place where a group and the sibling written like it both lack the part', () => {
    // R0_Z1 is written like R0_Z0, and R1 like R0; the zones of R0 lack the queue that the
    // zones of R1 have. The region's class gave each zone of R0 a place, kin of the queue of
    // another zone of R1, and each zone was given a place for the other queue too: 300 high
    // instead of 168 (a generated case, 308).
    const regions = (queue: boolean): string => {
      const zone = (r: number, z: number, has: boolean, like?: string) =>
        `  group R${r}_Z${z}${like ? ` like ${like}` : ''} "Z" {
    node R${r}_Z${z}_n0 "database" [icon: database]
${has ? `    node R${r}_Z${z}_n1 "queue" [icon: queue]\n` : ''}  }`;
      const line = (r: number, z: number, has: boolean) =>
        `  animate users --> R${r}_Z${z}_n0${has ? `\n  animate R${r}_Z${z}_n0 --> R${r}_Z${z}_n1` : ''}`;
      return `node users "Users" [icon: users]
group R0 "R0" {
${zone(0, 0, queue)}
${zone(0, 1, queue, 'R0_Z0')}
}
group R1 like R0 "R1" {
${zone(1, 0, true)}
${zone(1, 1, true)}
}
step "Run" {
${line(0, 0, queue)}
${line(0, 1, queue)}
${line(1, 0, true)}
${line(1, 1, true)}
}
`;
    };
    const drawn = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      return computeLayout(document);
    };
    const asWritten = drawn(regions(false));
    const whole = drawn(regions(true));
    for (const zone of ['R0_Z0', 'R0_Z1', 'R1_Z0', 'R1_Z1']) {
      const { size, parts } = inside(asWritten, zone, zone);
      const full = inside(whole, zone, zone);
      expect(size, zone).toEqual(full.size);
      expect(Object.keys(parts).length, zone).toBeGreaterThanOrEqual(1);
      for (const [id, at] of Object.entries(parts)) expect(at, id).toEqual(full.parts[id]);
    }
  });

  /** A tier of one node, written in a zone. */
  const tier = (id: string, name: string, icon: string) =>
    `    group ${id} "${name}" {\n      node ${id}n "${name}" [icon: ${icon}]\n    }\n`;
  it.each([
    [
      // The zones of region_a are a class that leaves az1 without a DB tier; region_b's class
      // gives each zone of region_a a place for its queue tier and for its DB tiers.
      'the place of an earlier class',
      (first: string, second: string) => `group region_a "Region A" {
  group az1 "AZ 1" {
    node a1web "Web" [icon: server]
  }
  group az2 like az1 "AZ 2" {
    node a2web "Web" [icon: server]
${tier('a2db', 'DB Tier', 'database')}  }
}
group region_b like region_a "Region B" {
  group bz1 "BZ 1" {
    node b1web "Web" [icon: server]
${first}${second}  }
  group bz2 "BZ 2" {
    node b2web "Web" [icon: server]
${tier('b2db', 'DB Tier', 'database')}  }
}
step "Look" {
  focus a1web
}
`,
    ],
    [
      // Only the outer class gives the zones of r0 places, which are then made one (`joinApart`).
      'two places made one',
      (first: string, second: string) => `group r0 "R0" {
  group r0z0 "Z0" {
    node r0z0w "Web" [icon: server]
  }
  group r0z1 like r0z0 "Z1" {
    node r0z1w "Web" [icon: server]
  }
}
group r1 like r0 "R1" {
  group r1z0 "Z0" {
    node r1z0w "Web" [icon: server]
${first}${second}  }
  group r1z1 "Z1" {
    node r1z1w "Web" [icon: server]
${tier('r1z1db', 'DB Tier', 'database')}  }
}
step "Look" {
  focus r0z0w
}
`,
    ],
  ])('takes the empty place of a group by its contents: %s', (_, write) => {
    // A zone of the second region holds a queue tier and a DB tier, the other zones a DB tier at
    // most. The empty place of the DB tier was taken for the queue tier's, whatever it held, where
    // the queue tier was written first: every zone 212 wider, the DB tiers out of line.
    const queue = tier('qt', 'Queue Tier', 'queue');
    const db = tier('dbt', 'DB Tier', 'database');
    const drawn = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      return computeLayout(document);
    };
    const queueFirst = drawn(write(queue, db));
    const dbFirst = drawn(write(db, queue));
    const sizes = (layout: Layout) =>
      Object.fromEntries(
        Object.entries(layout.groups).map(([id, r]) => [id, [r.width, r.height] as const]),
      );
    expect(sizes(queueFirst)).toEqual(sizes(dbFirst));
    // Every DB tier stands at the same place in its zone.
    const zoneOf = new Map(parse(write(queue, db)).document.groups.map((g) => [g.id, g.parentId]));
    for (const layout of [queueFirst, dbFirst]) {
      const at = Object.keys(layout.groups)
        .filter((id) => id.endsWith('db') || id === 'dbt')
        .map((id) => {
          const r = layout.groups[id] as Layout['groups'][string];
          const z = layout.groups[zoneOf.get(id) as string] as Layout['groups'][string];
          return r.x - z.x;
        });
      expect(at.length).toBeGreaterThan(1);
      expect(new Set(at).size).toBe(1);
    }
  });

  it('gives the empty place of a group with no node to a group that holds nodes, as like pairs them', () => {
    // `like` lets a group with no node stand with any group: r1z1's DB tier stands with r0z1's
    // empty group. Its place was refused for holding none of the DB tier's nodes: the DB tiers
    // of the two zones of r1 stood apart, and every zone 16 units wider.
    const dsl = `group r0 "R0" {
  group r0z0 "Z0" {
    node r0z0w "Web" [icon: server]
  }
  group r0z1 like r0z0 "Z1" {
    node r0z1w "Web" [icon: server]
    group e0 "Empty" {
    }
  }
}
group r1 like r0 "R1" {
  group r1z0 "Z0" {
    node r1z0w "Web" [icon: server]
    group d1 "DB" {
      node d1n "db" [icon: database]
    }
    group e1 "Empty" {
    }
  }
  group r1z1 "Z1" {
    node r1z1w "Web" [icon: server]
    group d2 "DB" {
      node d2n "db" [icon: database]
    }
  }
}
step "Look" {
  focus r0z0w
}
`;
    expect(broken(dsl)).toEqual(NONE);
    const { groups } = computeLayout(parse(dsl).document);
    const at = (id: string, zone: string) => (groups[id]?.x ?? 0) - (groups[zone]?.x ?? 0);
    expect(at('d2', 'r1z1')).toBe(at('d1', 'r1z0'));
    expect(groups.r1z0?.width).toBe(groups.r0z0?.width);
  });

  it('keeps one empty place for a tier whichever zone is written first', () => {
    // r0's zones are a class, and r1 is written like r0. r0z0 has no tier: it keeps one place for
    // the tiers of the other zones, which r1's class makes kin. Where r0z0 was written first, r1's
    // class took that place by the kin of r0z1's tier before it had joined them with r1z1's: a
    // cache tier was apart from a DB tier, r0z0 kept a second place, and every zone stood 240
    // units wider, with r1z0's tier out of line.
    const write = (z1First: boolean) => {
      const r0z0 = `  group r0z0${z1First ? ' like r0z1' : ''} "Z0" {
    node r0z0w "Web" [icon: server]
  }
`;
      const r0z1 = `  group r0z1${z1First ? '' : ' like r0z0'} "Z1" {
    node r0z1w "Web" [icon: server]
    group t_a "Data Tier" {
      node na "Cache" [icon: cache]
    }
  }
`;
      const r1z0 = `  group r1z0 "Z0" {
    node r1z0w "Web" [icon: server]
    group t_b "Data Tier" {
      node nb "DB" [icon: database]
    }
  }
`;
      const r1z1 = `  group r1z1 "Z1" {
    node r1z1w "Web" [icon: server]
    group t_c "Data Tier" {
      node nc1 "Cache" [icon: cache]
      node nc2 "DB" [icon: database]
    }
  }
`;
      return `group r0 "R0" {
${z1First ? r0z1 + r0z0 : r0z0 + r0z1}}
group r1 like r0 "R1" {
${z1First ? r1z1 + r1z0 : r1z0 + r1z1}}
step "Look" {
  focus r0z0w
}
`;
    };
    const drawn = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      return computeLayout(document);
    };
    const z0First = drawn(write(false));
    const z1First = drawn(write(true));
    const sizes = (layout: Layout) =>
      Object.fromEntries(
        Object.entries(layout.groups).map(([id, r]) => [id, [r.width, r.height] as const]),
      );
    expect(sizes(z0First)).toEqual(sizes(z1First));
    const zoneOf = { t_a: 'r0z1', t_b: 'r1z0', t_c: 'r1z1' };
    for (const { groups } of [z0First, z1First]) {
      const at = Object.entries(zoneOf).map(
        ([id, zone]) => (groups[id]?.x ?? 0) - (groups[zone]?.x ?? 0),
      );
      expect(new Set(at).size).toBe(1);
    }
  });

  it('gives the place a zone keeps to the tier most alike to it, whichever comes first', () => {
    // Region B's zones hold a Data tier (a DB and its backup) and a Cache tier (Redis and its
    // snapshots), both with storage; in region A only Zone 2 holds a tier, the cache. Zone 1 keeps
    // a place for it, which B's Data tier, coming first and sharing the storage, took: Data and
    // Cache stood in each other's place in B's zones, every zone 1536 units wide instead of 688.
    // So at ce07b72 with Zone 2 written first, and in either order where the first tier not apart
    // from a place takes it, once the kin of each slot are joined before.
    const tierOf = (zone: string, kind: 'd' | 'c') =>
      kind === 'd'
        ? `    group ${zone}d "Data" {\n      node ${zone}d1 "DB" [icon: database]\n      node ${zone}d2 "Backup" [icon: storage]\n    }\n`
        : `    group ${zone}c "Cache" {\n      node ${zone}c1 "Redis" [icon: cache]\n      node ${zone}c2 "Snapshots" [icon: storage]\n    }\n`;
    const write = (z2First: boolean) => {
      const z1 = `  group r0z0${z2First ? ' like r0z1' : ''} "Zone 1" {\n    node r0z0w "Web" [icon: server]\n  }\n`;
      const z2 = `  group r0z1${z2First ? '' : ' like r0z0'} "Zone 2" {\n    node r0z1w "Web" [icon: server]\n    group r0z1c "Cache" {\n      node r0z1c1 "Redis" [icon: cache]\n    }\n  }\n`;
      const b = (z: string, name: string) =>
        `  group ${z} "${name}" {\n    node ${z}w "Web" [icon: server]\n${tierOf(z, 'd')}${tierOf(z, 'c')}  }\n`;
      return `group r0 "Region A" {\n${z2First ? z2 + z1 : z1 + z2}}\ngroup r1 like r0 "Region B" {\n${b('r1z0', 'Zone 1')}${b('r1z1', 'Zone 2')}}\nstep "Look" {\n  focus r0z0w\n}\n`;
    };
    const drawn = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      return computeLayout(document);
    };
    const z1First = drawn(write(false));
    const z2First = drawn(write(true));
    const sizes = (layout: Layout) =>
      Object.fromEntries(
        Object.entries(layout.groups).map(([id, r]) => [id, [r.width, r.height] as const]),
      );
    expect(sizes(z1First)).toEqual(sizes(z2First));
    for (const { groups } of [z1First, z2First]) {
      const at = (ids: string[]) =>
        new Set(ids.map((id) => (groups[id]?.x ?? 0) - (groups[id.slice(0, 4)]?.x ?? 0)));
      expect(at(['r0z1c', 'r1z0c', 'r1z1c']).size).toBe(1);
      expect(at(['r1z0d', 'r1z1d']).size).toBe(1);
    }
  });

  /** A tier of a DB and its backup, or of Redis and its snapshots: both hold storage. */
  const storageTier = (id: string, kind: 'data' | 'cache') =>
    kind === 'data'
      ? `    group ${id} "Data" {\n      node ${id}1 "DB" [icon: database]\n      node ${id}2 "Backup" [icon: storage]\n    }\n`
      : `    group ${id} "Cache" {\n      node ${id}1 "Redis" [icon: cache]\n      node ${id}2 "Snapshots" [icon: storage]\n    }\n`;
  it.each([
    [
      // The re-review's diagram (2-2 #1): only the zones of the copy hold tiers.
      'two regions',
      (secondFirst: boolean) => {
        const z1 = `  group r1z0 "Zone 1" {\n    node r1z0w "Web" [icon: server]\n${storageTier('r1z0d', 'data')}${storageTier('r1z0c', 'cache')}  }\n`;
        const z2 = `  group r1z1 "Zone 2" {\n    node r1z1w "Web" [icon: server]\n${storageTier('r1z1c', 'cache')}  }\n`;
        return `group r0 "Region A" {
  group r0z1 "Zone 2" {
    node r0z1w "Web" [icon: server]
  }
  group r0z0 like r0z1 "Zone 1" {
    node r0z0w "Web" [icon: server]
  }
}
group r1 like r0 "Region B" {
${secondFirst ? z2 + z1 : z1 + z2}}
step "Look" {
  focus r0z0w
}
`;
      },
      ['r1z0c', 'r1z1c'],
    ],
    [
      // The same in the shape of the specification's Tokyo and Osaka, with lines.
      'Tokyo and Osaka',
      (secondFirst: boolean) => {
        const a = `  group o_a "AZ a" [border: dashed] {\n    node o_a_web "Web" [icon: server]\n${storageTier('o_a_cache', 'cache')}  }\n`;
        const c = `  group o_c "AZ c" [border: dashed] {\n    node o_c_web "Web" [icon: server]\n${storageTier('o_c_data', 'data')}${storageTier('o_c_cache', 'cache')}  }\n`;
        return `title "Two regions"
node users "Users" [icon: users]
group tokyo "Tokyo" {
  group t_a "AZ a" [border: dashed] {
    node t_a_web "Web" [icon: server]
  }
  group t_c like t_a "AZ c" [border: dashed] {
    node t_c_web "Web" [icon: server]
  }
}
group osaka like tokyo "Osaka" {
${secondFirst ? c + a : a + c}}
step "Requests" {
  animate users --> t_a_web : "GET /"
  animate users --> o_a_web : "GET /"
  animate users --> o_c_web : "GET /"
}
step "Osaka data" {
  animate o_a_web --> o_a_cache1 : "GET"
  animate o_c_web --> o_c_data1 : "SELECT"
  animate o_c_web --> o_c_cache1 : "GET"
}
`;
      },
      ['o_a_cache', 'o_c_cache'],
    ],
  ])(
    'makes the tiers of the zones of a copy one by contents, whichever is written first: %s',
    (_, write, caches) => {
      // In the copy, one zone holds a Data tier and a Cache tier, the other a Cache tier; the zones
      // of the original hold none. The places the original's zones keep were made one first come:
      // with the zone of the Cache tier alone written first, its Cache took the Data tier's, and
      // every zone stood 1324 units wide instead of 688, the Cache tiers out of line.
      const drawn = (dsl: string) => {
        const { document, diagnostics } = parse(dsl);
        expect(diagnostics).toEqual([]);
        return { document, layout: computeLayout(document) };
      };
      const asNamed = drawn(write(false));
      const other = drawn(write(true));
      const sizes = (layout: Layout) =>
        Object.fromEntries(
          Object.entries(layout.groups).map(([id, r]) => [id, [r.width, r.height] as const]),
        );
      expect(sizes(asNamed.layout)).toEqual(sizes(other.layout));
      for (const { document, layout } of [asNamed, other]) {
        const zoneOf = new Map(document.groups.map((g) => [g.id, g.parentId as string]));
        const at = new Set(
          caches.map((id) => {
            const r = layout.groups[id] as Layout['groups'][string];
            const z = layout.groups[zoneOf.get(id) as string] as Layout['groups'][string];
            return `${r.x - z.x},${r.y - z.y}`;
          }),
        );
        expect(at.size).toBe(1);
        expect(likeBroken(document, layout)).toEqual(NONE);
      }
    },
    60_000,
  );

  it('arranges parts connected only in a written copy with the flow instead of pinning them at the bottom', () => {
    const dsl = `
node client "Client" [icon: users]
group acct_a "Account A" {
  group orch "Orchestrator" {
    node sched "Scheduler" [icon: logic]
    node reg "Registry" [icon: storage]
  }
  group vpc_a "VPC A" {
    node gw_a "TGW" [icon: hub, mount: border]
    node train_a "Train A" [icon: ai]
    node train_b "Train B" [icon: ai]
    node vpce "VPCE" [icon: hub, mount: border]
  }
}
group acct_b like acct_a "Account B" {
  node waf "WAF" [icon: firewall]
  node api "API GW" [icon: api]
  group vpc_b "VPC B" {
    node igw "IGW" [icon: router, mount: border]
    node alb "ALB" [icon: lb]
    node serve_a "Serve A" [icon: ai]
  }
}
step "Train" {
  animate sched --> train_a
  animate sched --> train_b
  animate train_b --> vpce
  animate vpce --> reg
}
step "Serve" {
  animate client --> waf
  animate waf --> api
  animate api --> igw
  animate igw --> alb
  animate alb --> serve_a
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    expect(likeBroken(document, layout)).toEqual(NONE);
    const client = layout.nodes.client as Layout['nodes'][string];
    const waf = layout.nodes.waf as Layout['nodes'][string];
    const igw = layout.nodes.igw as Layout['nodes'][string];
    const vpcB = layout.groups.vpc_b as Layout['groups'][string];
    // Copy-only ingress nodes stand upstream of the copy's VPC (never trapped below it running up).
    expect(client.x).toBeLessThan(waf.x);
    expect(waf.x).toBeLessThan(igw.x);
    expect(waf.y).toBeLessThan(vpcB.y + vpcB.height);
  });
});
