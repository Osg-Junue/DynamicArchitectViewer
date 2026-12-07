import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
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
