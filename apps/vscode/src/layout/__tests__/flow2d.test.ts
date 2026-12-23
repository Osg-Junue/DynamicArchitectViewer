import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { ABOVE } from '../flow/params';
import {
  buildModel,
  computeFlowLayout,
  DEFAULT_FLOW_PARAMS,
  Engine,
  type FlowLayoutStats,
  type FlowParams,
} from '../flow2d';

const layoutOf = (dsl: string, params: Partial<FlowParams> = {}) => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return computeFlowLayout(document, params);
};

describe('groups written like one another', () => {
  // The standby zone is reached by static lines only: a standby route, and the sync from the
  // primary. It still stands under the primary, drawn alike.
  const standby = `
node user "User" [icon: users]
group vpc "VPC" {
  node alb "ALB" [icon: lb]
  group az_a "Zone A" {
    node app_a "App" [icon: container]
    node db_a "DB" [icon: database]
    node cache_a "Cache" [icon: cache]
  }
  group az_b like az_a "Zone B" {
    node app_b "App" [icon: container]
    node db_b "DB" [icon: database]
  }
}
step "Request" {
  animate user --> alb
  animate alb --> app_a
  animate app_a --> db_a
  animate app_a --> cache_a
  static alb ..> app_b : "Standby"
  static db_a ..> db_b : "Sync"
  animate app_b --> db_b
}
`;

  // Two zones behind one load balancer, each with three subnets, and lines that go back to the
  // gateway: laid out for the lines alone, the zones stand side by side.
  const twoZones = `
title "Multi-AZ Web Application Architecture"

node users "Shoppers" [icon: users]
node waf "AWS WAF" [icon: firewall]
node cf "Amazon CloudFront" [icon: cdn]

group vpc "Production VPC (10.0.0.0/16)" {
  node igw "Internet Gateway" [icon: router]
  node alb "Application Load Balancer" [icon: lb]

  group az1 "Availability Zone A" {
    group pub1 "Public Subnet A (10.0.1.0/24)" {
      node nat1 "NAT Gateway A" [icon: router]
    }
    group app1 "Private App Subnet A (10.0.11.0/24)" {
      node ecs1 "ECS Fargate Tasks (AZ-A)" [icon: container]
    }
    group data1 "Private Data Subnet A (10.0.21.0/24)" {
      node db1 "Aurora Primary" [icon: database]
      node cache1 "ElastiCache Primary" [icon: cache]
    }
  }

  group az2 like az1 "Availability Zone C" {
    group pub2 "Public Subnet C (10.0.2.0/24)" {
      node nat2 "NAT Gateway C" [icon: router]
    }
    group app2 "Private App Subnet C (10.0.12.0/24)" {
      node ecs2 "ECS Fargate Tasks (AZ-C)" [icon: container]
    }
    group data2 "Private Data Subnet C (10.0.22.0/24)" {
      node db2 "Aurora Replica" [icon: database]
      node cache2 "ElastiCache Replica" [icon: cache]
    }
  }

  node vpce "VPC Interface Endpoints" [icon: router]
}

node secrets "AWS Secrets Manager" [icon: auth]
node cw "Amazon CloudWatch" [icon: monitor]

step "Customer checkout" {
  focus users, waf, cf, igw, alb, ecs1, ecs2, db1, cache1, db2, cache2
  animate users --> waf : "HTTPS"
  animate waf --> cf : "Allowed"
  animate cf --> igw : "Origin"
  animate igw --> alb : "Forward"
  animate alb --> ecs1 : "AZ-A"
  animate alb --> ecs2 : "AZ-C"
  animate ecs1 --> db1 : "Write"
  animate ecs1 --> cache1 : "Read"
  animate ecs2 --> db2 : "Read"
  animate ecs2 --> cache2 : "Read"
  static db1 --> db2 : "Replication"
  static cache1 --> cache2 : "Replication"
}

step "Outbound egress and observability" {
  focus ecs1, ecs2, nat1, nat2, igw, vpce, secrets, cw
  static ecs1 --> nat1 : "Egress"
  static nat1 --> igw : "Internet"
  static ecs2 --> nat2 : "Egress"
  static nat2 --> igw : "Internet"
  static ecs1 --> vpce : "PrivateLink"
  static ecs2 --> vpce : "PrivateLink"
  static vpce --> secrets : "Secrets"
  static vpce --> cw : "Logs"
}
`;

  it('stand one above the other in the order they are written', () => {
    // It is a rule, not the outcome of comparing pictures: it holds with that turned off.
    const layout = layoutOf(twoZones, { starts: [], settle: 0 });
    const a = layout.groups.az1;
    const b = layout.groups.az2;
    expect(a && b).toBeTruthy();
    if (!a || !b) return;
    expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    expect(b.x).toBe(a.x);
    expect(b.width).toBe(a.width);
    expect(b.height).toBe(a.height);
  });

  it('stand so when the second is reached by static lines only', () => {
    const layout = layoutOf(standby);
    const a = layout.groups.az_a;
    const b = layout.groups.az_b;
    expect(a && b).toBeTruthy();
    if (a && b) expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  });

  it('keep that order when the flow reaches the second one first', () => {
    const layout = layoutOf(
      standby
        .replace('animate alb --> app_a', 'animate alb --> app_b')
        .replace('static alb ..> app_b : "Standby"', 'static alb ..> app_a : "Standby"'),
    );
    const a = layout.groups.az_a;
    const b = layout.groups.az_b;
    expect(a && b).toBeTruthy();
    if (a && b) expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  });

  // Three zones written alike, each with a node on its border and static lines to a shared hub.
  // The rule that a static line between stacked boxes does not end left of its start used to keep
  // the third zone from being made like the first.
  const threeZones = `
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

  group az2 like az1 "AZ 2" [color: green] {
    node az2_lb "AZ2 ALB" [icon: lb, mount: border]
    node az2_api "App 2" [icon: api]
    node az2_cache "Cache 2" [icon: cache]
    node az2_db "DB 2" [icon: database]
  }

  group az3 like az1 "AZ 3" [color: purple] {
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

  it('are the same size and stand in line, whatever the lines to a shared group ask for', () => {
    const layout = layoutOf(threeZones);
    const [a, b, c] = [layout.groups.az1, layout.groups.az2, layout.groups.az3];
    expect(a && b && c).toBeTruthy();
    if (!a || !b || !c) return;
    for (const other of [b, c]) {
      expect(other.width).toBe(a.width);
      expect(other.height).toBe(a.height);
      expect(other.x).toBe(a.x);
    }
    expect(a.y + a.height).toBeLessThanOrEqual(b.y);
    expect(b.y + b.height).toBeLessThanOrEqual(c.y);
  });

  it('put matching nodes at the same place inside each group', () => {
    const layout = layoutOf(standby);
    const at = (group: string, node: string) => {
      const g = layout.groups[group];
      const n = layout.nodes[node];
      return g && n ? { x: n.x - g.x, y: n.y - g.y } : undefined;
    };
    expect(at('az_b', 'app_b')).toEqual(at('az_a', 'app_a'));
    expect(at('az_b', 'db_b')).toEqual(at('az_a', 'db_a'));
  });

  // A zone and its replica: the scheduler outside the network starts both, and the only lines
  // from the first to the second are static ones that keep the replica in step. Such a line is a
  // relation, not a step of the flow: the two are no stages of a pipeline.
  const replica = `
node sched "Scheduler" [icon: runtime]
group vpc "VPC" {
  node gw "Attachment" [icon: gateway]
  group az_a "Zone A" {
    node train_a "Training" [icon: container]
    node db_a "Features" [icon: database]
    node cache_a "Cache" [icon: cache]
  }
  group az_c like az_a "Zone C" {
    node train_c "Evaluation" [icon: container]
    node db_c "Replica" [icon: database]
    node cache_c "Cache" [icon: cache]
  }
  node out "Artifacts" [icon: storage]
}
step "Train" {
  animate gw --> db_a
  animate sched --> train_a
  animate sched --> train_c
  animate train_a --> db_a
  animate train_a --> cache_a
  animate train_c --> db_c
  static db_a ..> db_c : "Sync"
  static cache_a ..> cache_c : "Repl"
  animate train_c --> out
}
`;

  it('stand so when only static lines lead from one to the other', () => {
    const layout = layoutOf(replica);
    const a = layout.groups.az_a;
    const c = layout.groups.az_c;
    expect(a && c).toBeTruthy();
    if (a && c) {
      expect(a.y + a.height).toBeLessThanOrEqual(c.y);
      expect(c.x).toBe(a.x);
    }
  });

  // Stores built the same way, each sending its sales to the head office. The search looks at a
  // limited number of places: with twelve or thirteen stores it ended with a store beside the
  // others or with two the wrong way round, and the pictures that did had the shorter lines.
  const stores = (count: number): string => {
    const lines = ['node buyer "Buyer" [icon: user]'];
    for (let i = 1; i <= count; i++) {
      lines.push(
        `group store${i}${i > 1 ? ' like store1' : ''} "Store ${i}" {`,
        `  node pos${i} "POS" [icon: payment]`,
        `  node srv${i} "Store server" [icon: container]`,
        `  node db${i} "Stock DB" [icon: database]`,
        '}',
      );
    }
    lines.push(
      'group hq "Head office" {',
      '  node api "Sales API" [icon: api]',
      '  node dwh "Sales DWH" [icon: database]',
      '  node bi "Dashboard" [icon: monitor]',
      '}',
      'step "Each store sends its sales" {',
    );
    for (let i = 1; i <= count; i++) {
      lines.push(
        `  animate pos${i} --> srv${i}`,
        `  animate srv${i} --> db${i}`,
        `  animate srv${i} --> api`,
      );
    }
    lines.push(
      '}',
      'step "The head office adds them up" {',
      '  animate api --> dwh',
      '  animate dwh --> bi',
      '  animate bi --> buyer',
      '}',
    );
    return lines.join('\n');
  };

  it.each([12, 13])('stand so when there are %i of them', (count) => {
    const { document, diagnostics } = parse(stores(count));
    expect(diagnostics).toEqual([]);
    const stats: FlowLayoutStats = {};
    const layout = computeFlowLayout(document, {}, stats);
    expect(stats.alike).toBe((count * (count - 1)) / 2);
    expect(stats.unstacked).toBe(0);
    for (let i = 1; i < count; i++) {
      const upper = layout.groups[`store${i}`];
      const lower = layout.groups[`store${i + 1}`];
      expect(upper && lower).toBeTruthy();
      if (!upper || !lower) return;
      expect(upper.y + upper.height, `store${i} above store${i + 1}`).toBeLessThanOrEqual(lower.y);
      expect(lower.x, `store${i + 1} in line`).toBe(upper.x);
    }
  });

  it('stand so on a large diagram whose lines would gain by breaking the rule', () => {
    // 70 nodes, five piles of four groups in bx and three copies of bx. Breaking the rule cost
    // 1000 a pair, less than the lines gained: the passes after the piles were stood right put bc2
    // beside bc1 again, and five pairs apart in all.
    const dsl = readFileSync(resolve(__dirname, 'fixtures/like-piles-traded.dav'), 'utf8');
    const stats: FlowLayoutStats = {};
    const layout = computeFlowLayout(parse(dsl).document, {}, stats);
    expect(stats.unstacked).toBe(0);
    const [upper, ...lower] = ['bx', 'bc1', 'bc2', 'bc3'].map((id) => layout.groups[id]);
    lower.reduce((above, below) => {
      expect(below?.x).toBe(above?.x);
      expect(below?.y).toBeGreaterThanOrEqual((above?.y ?? 0) + (above?.height ?? 0));
      return below;
    }, upper);
  }, 300_000);

  // Three groups written alike, of which the second only follows the first in the flow while the
  // third is fed on its own: not every two of them are stages of a pipeline, so all three stand
  // one above the other in the order written, the pipeline as well.
  const pipelineAndTwin = `
node user "User" [icon: users]
group a "A" {
  node a1 "App" [icon: server]
  node a2 "DB" [icon: database]
}
group b like a "B" {
  node b1 "App" [icon: server]
  node b2 "DB" [icon: database]
}
group c like a "C" {
  node c1 "App" [icon: server]
  node c2 "DB" [icon: database]
}
step "Flow" {
  animate user --> a1
  animate a1 --> a2
  animate a2 --> b1
  animate b1 --> b2
  animate user --> c1
  animate c1 --> c2
}
`;

  it('are stood below every group they are to stand below, where the search left one beside them', () => {
    const { document } = parse(pipelineAndTwin);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
    eng.arrangeAll();
    const a = model.ids.indexOf('a');
    const b = model.ids.indexOf('b');
    const c = model.ids.indexOf('c');
    expect(eng.alike).toEqual([
      [a, b],
      [a, c],
      [b, c],
    ]);
    expect(eng.unstacked()).toBe(0);
    expect(eng.stackLike()).toBe(false);
    // by hand: the third to the right of everything
    for (const order of [eng.P[0], eng.M[0]] as number[][]) {
      order.splice(order.indexOf(c), 1);
      order.push(c);
    }
    eng.reindex(0);
    expect(eng.unstacked()).toBe(2);
    expect(eng.stackLike()).toBe(true);
    expect(eng.rel(a, b)).toBe(ABOVE);
    expect(eng.rel(a, c)).toBe(ABOVE);
    expect(eng.rel(b, c)).toBe(ABOVE);
    expect(eng.unstacked()).toBe(0);
    expect(eng.stackLike()).toBe(false);
  });
});

describe('the final places', () => {
  it('set nodes in one row and one column that nothing holds apart, though no line joins them', () => {
    // y stands below x, beside the group x is in; z below u. Neither pair has a line.
    const { nodes } = layoutOf(`
node u "User" [icon: users]
node w "Web" [icon: server]
group g "Data" {
  group h "Inner" {
    node x "X" [icon: database]
  }
  node y "Y" [icon: database]
}
node z "Z" [icon: server]
step "Go" {
  animate u --> w
  animate w --> x
  animate w --> y
  animate u --> z
}
`);
    const at = (id: string) => nodes[id] as { x: number; y: number };
    expect(at('y').x).toBe(at('x').x);
    expect(at('z').y).toBe(at('y').y);
  });

  it('keep the line straight that leads most of the work on, not the one told first', () => {
    const { document } = parse(`
node api "API" [icon: server]
node log "Log" [icon: database]
node queue "Queue" [icon: queue]
node worker "Worker" [icon: server]
node store "Store" [icon: database]
step "Go" {
  animate api --> log
  animate api --> queue
  animate queue --> worker
  animate worker --> store
}
`);
    const { ids, edges } = buildModel(document, DEFAULT_FLOW_PARAMS);
    const main = edges.filter((e) => e.main).map((e) => `${ids[e.u]} ${ids[e.v]}`);
    expect(main.sort()).toEqual(['api queue', 'queue worker', 'worker store']);
  });
});

describe('a line folded into rows', () => {
  it('is drawn at the width it was folded to, its rows starting together', () => {
    // Sixteen nodes in one line are folded into two rows. The rows were drawn apart, the second
    // starting under the end of the first (3144 wide for a fold of two rows of eight), as the
    // line turning from one row to the next pulled them together.
    const ids = Array.from({ length: 16 }, (_, i) => `n${i}`);
    const dsl = [
      ...ids.map((id) => `node ${id} "${id.toUpperCase()}" [icon: server]`),
      'step "Flow" {',
      ...ids.slice(1).map((id, i) => `  animate ${ids[i]} --> ${id}`),
      '}',
    ].join('\n');
    const layout = layoutOf(dsl);
    const rects = ids.map((id) => layout.nodes[id] as { x: number; y: number; width: number });
    const rows = [...new Set(rects.map((r) => r.y))].sort((a, b) => a - b);
    expect(rows.length).toBe(2);
    const startOf = (y: number): number =>
      Math.min(...rects.filter((r) => r.y === y).map((r) => r.x));
    expect(startOf(rows[1] as number)).toBe(startOf(rows[0] as number));
    const width = Math.max(...rects.map((r) => r.x + r.width)) - Math.min(...rects.map((r) => r.x));
    // eight nodes and seven gaps a row
    expect(width).toBeLessThanOrEqual(8 * 176 + 7 * 36 + 1);
  });

  // Site t holds a line of six members, too long for the screen; site p holds six members written
  // `like` one another, built as t's are, so p follows t. Folding t into rows folded p as well:
  // the six stood in a grid of three by two. The fold was judged on t alone. With a line of 40
  // more nodes beside, the whole picture was then laid out unfolded, the 40 in one row.
  it.each([0, 40])(
    'keeps groups written like in one column where a box they follow is folded (%i nodes more)',
    (more) => {
      const site = (s: string, like: boolean): string[] => [
        `group ${s} "Site ${s}" {`,
        `  node ${s}gw "GW" [icon: gateway]`,
        ...Array.from({ length: 6 }, (_, i) => [
          `  group ${s}m${i}${like && i > 0 ? ` like ${s}m0` : ''} "Member ${i + 1}" {`,
          `    node ${s}m${i}_0 "q" [icon: queue]`,
          `    node ${s}m${i}_1 "s" [icon: server]`,
          '  }',
        ]).flat(),
        '}',
      ];
      const lines = [
        'user --> tgw',
        'tgw --> tm0_0',
        ...Array.from({ length: 5 }, (_, i) => `tm${i}_1 --> tm${i + 1}_0`),
        ...Array.from({ length: 6 }, (_, i) => `tm${i}_0 --> tm${i}_1`),
        ...Array.from({ length: 6 }, (_, i) => `pm${i}_0 --> pm${i}_1`),
        'user --> pgw',
        ...Array.from({ length: 6 }, (_, i) => `pgw --> pm${i}_0`),
        ...Array.from({ length: more }, (_, i) =>
          i === 0 ? 'user --> l0' : `l${i - 1} --> l${i}`,
        ),
      ];
      const dsl = [
        'node user "User" [icon: users]',
        ...site('t', false),
        ...site('p', true),
        ...(more > 0
          ? [
              'group L "Long pipeline" {',
              ...Array.from(
                { length: more },
                (_, i) => `  node l${i} "Stage ${i}" [icon: function]`,
              ),
              '}',
            ]
          : []),
        'step "Flow" {',
        ...lines.map((l) => `  animate ${l}`),
        '}',
      ].join('\n');
      const { document } = parse(dsl);
      const stats: FlowLayoutStats = {};
      const layout = computeFlowLayout(document, {}, stats);
      expect(stats.unstacked).toBe(0);
      const members = Array.from({ length: 6 }, (_, i) => layout.groups[`pm${i}`]);
      expect(new Set(members.map((r) => r?.x)).size).toBe(1);
      // folded to fit the screen all the same: t into rows, and the 40 into rows
      const rects = [...Object.values(layout.groups), ...Object.values(layout.nodes)];
      const width =
        Math.max(...rects.map((r) => r.x + r.width)) - Math.min(...rects.map((r) => r.x));
      const height =
        Math.max(...rects.map((r) => r.y + r.height)) - Math.min(...rects.map((r) => r.y));
      // (alone, the six of p stand two nodes high each, for lines that all run straight)
      expect(Math.max(width / 2400, height / 1500)).toBeLessThan(1.5);
    },
  );
});
