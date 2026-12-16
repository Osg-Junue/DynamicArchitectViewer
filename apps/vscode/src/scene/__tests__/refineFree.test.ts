import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { likeBroken } from '../../layout/__tests__/drawnAlike';
import {
  buildModel,
  computeFlowLayout,
  DEFAULT_FLOW_PARAMS,
  type FlowLayoutStats,
} from '../../layout/flow2d';
import { measureRoutedRails } from '../layoutRouter';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';

const NONE = { notAlike: [], apart: [], beside: [] };

const flowOf = (dsl: string) => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  const model = buildModel(document, DEFAULT_FLOW_PARAMS);
  const flow = model.edges
    .filter((e) => e.kind === 0)
    .map((e) => [model.ids[e.u] as string, model.ids[e.v] as string] as const);
  return { document, flow };
};

describe('post-search drawn-rail refinement of free-layout boxes (refineFree)', () => {
  // Two accounts written `like` one another plus a shared governance bar: the leader holds
  // `mlops_orch` + `training_vpc` and phantom slots for the copy's `waf -> api_gw -> infer_igw`
  // and side branch `api_gw <-> bedrock_gw`. Under top-left-packed search `cost(0)`, `bedrock_gw`
  // sits right of `api_gw` (obstructing `api_gw -> infer_igw` with a 3-bend hop and causing an
  // S-kink on `api_gw <-> bedrock_gw`) and `waf` pins `mlops_orch` below `sm_train_a`.
  const dualAccountMlops = `
group edge_fleet "Edge Fleet" {
  node edge_sensors "Sensors" [icon: device]
  node greengrass "Greengrass" [icon: runtime]
}
node data_scientists "ML Engineers" [icon: users]
node app_clients "Clients" [icon: users]
group aws_cloud "AWS Cloud" {
  group region "Region" {
    group ingestion_account "Ingestion" {
      node iot_core "IoT Core" [icon: wifi]
      node kinesis "Kinesis" [icon: stream]
      node firehose "Firehose" [icon: stream]
      node s3_lake "S3 Lake" [icon: storage]
      node glue "Glue" [icon: logic]
      node tgw "TGW" [icon: hub]
    }
    group training_account "Training Account" {
      group training_vpc "Training VPC" {
        node train_tgw "TGW Attach" [icon: hub, mount: border]
        group train_az_a "AZ-a" {
          group compute_a "Compute A" {
            node sm_train_a "SageMaker A" [icon: ai]
          }
          group feat_a "Feature A" {
            node aurora_pri "Aurora Pri" [icon: database]
            node redis_pri "Redis Pri" [icon: cache]
          }
        }
        group train_az_c like train_az_a "AZ-c" {
          group compute_c "Compute C" {
            node sm_train_c "SageMaker C" [icon: ai]
          }
          group feat_c "Feature C" {
            node aurora_rep "Aurora Rep" [icon: database]
            node redis_rep "Redis Rep" [icon: cache]
          }
        }
        node train_vpce "VPC Endpoint" [icon: hub, mount: border]
      }
      group mlops_orch "MLOps" {
        node eb_ml "EventBridge" [icon: event]
        node sfn_ml "Step Functions" [icon: logic]
        node ecr_models "ECR" [icon: registry]
        node s3_models "S3 Models" [icon: storage]
      }
    }
    group inference_account like training_account "Inference Account" {
      node waf "WAF" [icon: firewall]
      node api_gw "API Gateway" [icon: api]
      node bedrock_gw "Bedrock" [icon: ai]
      group inference_vpc "Inference VPC" {
        node infer_igw "IGW" [icon: router, mount: border]
        node infer_alb "ALB" [icon: lb]
        group infer_az_a "AZ-a" {
          group infer_sub_a "Subnet A" {
            node endpoint_a "Endpoint A" [icon: ai]
          }
        }
        group infer_az_c like infer_az_a "AZ-c" {
          group infer_sub_c "Subnet C" {
            node endpoint_c "Endpoint C" [icon: ai]
          }
        }
      }
    }
    group governance_account "Governance" {
      node guard_duty "GuardDuty" [icon: shield]
      node kms "KMS" [icon: key]
      node secrets "Secrets" [icon: vault]
      node cloudwatch "CloudWatch" [icon: monitor]
      node cloudtrail "CloudTrail" [icon: audit]
    }
  }
}
step "Ingest" {
  animate edge_sensors --> greengrass
  animate greengrass --> iot_core
  animate iot_core --> kinesis
  animate kinesis --> firehose
  animate firehose --> s3_lake
  animate s3_lake <-> glue
  animate glue --> tgw
}
step "Train" {
  animate data_scientists --> sfn_ml
  animate tgw <-> train_tgw
  animate train_tgw --> aurora_pri
  animate sfn_ml --> sm_train_a
  animate sfn_ml --> sm_train_c [parallel: true]
  animate sm_train_a <-> aurora_pri
  animate sm_train_a --> redis_pri [parallel: true]
  animate sm_train_c --> aurora_rep [parallel: true]
  static aurora_pri ..> aurora_rep
  static redis_pri ..> redis_rep
  animate sm_train_c --> train_vpce
  animate ecr_models <-- train_vpce
  animate s3_models <-- train_vpce [parallel: true]
}
step "Serve" {
  animate app_clients --> waf
  animate waf --> api_gw
  animate api_gw --> infer_igw
  animate api_gw <-> bedrock_gw [parallel: true]
  animate infer_igw --> infer_alb
  animate infer_alb --> endpoint_a
  animate infer_alb --> endpoint_c [parallel: true]
  static s3_models ..> endpoint_a
  static cloudwatch ..> eb_ml
  animate eb_ml --> sfn_ml
}
step "Audit" {
  static training_vpc ..> cloudwatch
  static inference_vpc ..> cloudwatch
  static inference_vpc ..> cloudtrail
  static kms ..> training_vpc
  static secrets ..> inference_vpc
  static guard_duty ..> inference_vpc
}
`;

  it('clears the obstructing side-branch and releases the tight alignment pin on like accounts', () => {
    const { document, flow } = flowOf(dualAccountMlops);
    // Without the rule of the arrows (`ahead`): with it, another picture of this diagram is taken,
    // in which nothing is left to refine.
    const statsOff: FlowLayoutStats = {};
    const layoutOff = computeFlowLayout(document, { ahead: 0, refineFree: 0 }, statsOff);
    const statsOn: FlowLayoutStats = {};
    const layoutOn = computeFlowLayout(document, { ahead: 0 }, statsOn);

    expect(likeBroken(document, layoutOn)).toEqual(NONE);
    expect(statsOn.unstacked).toBe(0);
    expect(statsOn.refined?.taken).toBeGreaterThanOrEqual(1);

    const rmOff = measureRoutedRails(document, layoutOff, flow);
    const rmOn = measureRoutedRails(document, layoutOn, flow);
    expect(rmOn.crossings).toBeLessThanOrEqual(rmOff.crossings);
    expect(rmOn.railBends).toBeLessThan(rmOff.railBends);
    expect(rmOn.flowAgainst ?? 0).toBeLessThan(rmOff.flowAgainst ?? 0);

    // WAF, API Gateway, and Bedrock form a clean vertical column with zero S-kink;
    // API Gateway lines up straight with Internet Gateway, and Step Functions with SageMaker A.
    const waf = layoutOn.nodes.waf;
    const api = layoutOn.nodes.api_gw;
    const bed = layoutOn.nodes.bedrock_gw;
    const igw = layoutOn.nodes.infer_igw;
    const sfn = layoutOn.nodes.sfn_ml;
    const smA = layoutOn.nodes.sm_train_a;
    expect(waf && api && bed && igw && sfn && smA).toBeTruthy();
    if (!waf || !api || !bed || !igw || !sfn || !smA) return;
    expect(waf.x).toBe(api.x);
    expect(bed.x).toBe(api.x);
    expect(api.y).toBe(igw.y);
    expect(sfn.y).toBe(smA.y);

    // Determinism and cache verification match identically, under the rule of the arrows as well.
    const verified = { verifyCaches: true };
    expect(computeFlowLayout(document, { ahead: 0 }, undefined, verified)).toEqual(layoutOn);
    expect(computeFlowLayout(document, {}, undefined, verified)).toEqual(
      computeFlowLayout(document),
    );
  });

  it('does not move an intermediate pipeline stage out of the corridor for a skip-edge', () => {
    const dsl = `
node user "User" [icon: users]
node apigw "API Gateway" [icon: api]
group core "Async Core" {
  node queue "Queue" [icon: queue]
  node worker "Worker" [icon: server]
  node s3 "S3" [icon: storage]
}
step "Flow" {
  animate user --> apigw
  animate apigw --> queue
  animate queue --> worker
  animate worker --> s3
  animate user --> s3
}
`;
    const { document } = flowOf(dsl);
    const layout = computeLayout(document);
    const user = layout.nodes.user;
    const apigw = layout.nodes.apigw;
    const queue = layout.nodes.queue;
    expect(user && apigw && queue).toBeTruthy();
    if (!user || !apigw || !queue) return;
    // `apigw` remains horizontally between `user` and `queue` on the same row.
    expect(apigw.x).toBeGreaterThan(user.x);
    expect(apigw.x).toBeLessThan(queue.x);
    expect(Math.abs(apigw.y - user.y)).toBeLessThanOrEqual(1);
  });

  it('relocates a backwards-flow hub cleanly between like AZs in a free-layout VPC', () => {
    const dsl = `
group pay_vpc "Payment VPC" {
  node igw "IGW" [icon: router, mount: border]
  node alb "ALB" [icon: lb]
  node msk "Payment MSK" [icon: stream]
  group az_a "AZ-a" {
    node api_a "API A" [icon: api]
    node redis_a "Redis A" [icon: cache]
    node db_a "DB A" [icon: database]
    node settle_a "Settle A" [icon: server]
  }
  group az_b like az_a "AZ-b" {
    node api_b "API B" [icon: api]
    node redis_b "Redis B" [icon: cache]
    node db_b "DB B" [icon: database]
    node settle_b "Settle B" [icon: server]
  }
  node tgw "TGW" [icon: hub, mount: border]
}
node ext "Client" [icon: users]
node hub "Hub" [icon: hub]
step "Pay" {
  animate ext --> igw
  animate igw --> alb
  animate alb --> api_a
  animate alb --> api_b [parallel: true]
  animate api_a --> redis_a
  animate api_a --> db_a [parallel: true]
  animate api_a --> msk
  animate msk --> settle_a
  animate msk --> settle_b [parallel: true]
  animate api_b --> redis_b
  animate api_b --> db_b [parallel: true]
  static redis_a ..> redis_b
  static db_a ..> db_b
  animate api_a --> tgw
  animate api_b --> tgw [parallel: true]
  animate tgw --> hub
}
`;
    const { document, flow } = flowOf(dsl);
    const layoutOff = computeFlowLayout(document, { refineFree: 0 });
    const layoutOn = computeFlowLayout(document);
    expect(likeBroken(document, layoutOn)).toEqual(NONE);
    const rmOff = measureRoutedRails(document, layoutOff, flow);
    const rmOn = measureRoutedRails(document, layoutOn, flow);
    expect(rmOn.crossings).toBeLessThanOrEqual(rmOff.crossings);
    expect(rmOn.railBends).toBeLessThanOrEqual(rmOff.railBends);
  });

  it('preserves multi-piece isolation when an unrelated disconnected system is added', () => {
    const extra = `
group zz_other "Unrelated System" {
  group zz_a "Part A" {
    node zz_a1 "A1" [icon: server]
    node zz_a2 "A2" [icon: server]
  }
  group zz_b "Part B" {
    node zz_b1 "B1" [icon: database]
  }
}
step "Other" {
  animate zz_a1 --> zz_a2
  animate zz_a2 --> zz_b1
}
`;
    const alone = parse(dualAccountMlops).document;
    const plus = parse(`${dualAccountMlops}\n${extra}\n`).document;
    const layAlone = computeLayout(alone);
    const layPlus = computeLayout(plus);
    for (const id of Object.keys(layAlone.nodes)) {
      expect(layPlus.nodes[id], id).toEqual(layAlone.nodes[id]);
    }
    for (const id of Object.keys(layAlone.groups)) {
      expect(layPlus.groups[id], id).toEqual(layAlone.groups[id]);
    }
  });

  it('preserves piece-0 free-group detection when root 0 is the only free group with reach: 0 and an isolated top-level node', () => {
    // Root 0 is the only free group (its children are nodes + two layered `like` AZ groups),
    // and `msk` gets relocated by `refineFree`. Adding an isolated top-level node puts a
    // second layered piece last on `eng`; with `reach: 0`, piece 0 must still refine identically.
    const base = `
node alb "ALB" [icon: lb]
node msk "Payment MSK" [icon: stream]
group az_a "AZ-a" {
  node api_a "API A" [icon: api]
  node redis_a "Redis A" [icon: cache]
  node db_a "DB A" [icon: database]
  node settle_a "Settle A" [icon: server]
}
group az_b like az_a "AZ-b" {
  node api_b "API B" [icon: api]
  node redis_b "Redis B" [icon: cache]
  node db_b "DB B" [icon: database]
  node settle_b "Settle B" [icon: server]
}
step "Pay" {
  animate alb --> api_a
  animate alb --> api_b [parallel: true]
  animate api_a --> redis_a
  animate api_a --> db_a [parallel: true]
  animate api_a --> msk
  animate msk --> settle_a
  animate msk --> settle_b [parallel: true]
  animate api_b --> redis_b
  animate api_b --> db_b [parallel: true]
  static redis_a ..> redis_b
  static db_a ..> db_b
}
`;
    const withIso = `${base}\nnode zz_orphan "Orphan" [icon: file]\n`;
    const docBase = parse(base).document;
    const docIso = parse(withIso).document;
    const statsBase: FlowLayoutStats = {};
    const statsIso: FlowLayoutStats = {};
    const layBase = computeFlowLayout(docBase, { reach: 0 }, statsBase);
    const layIso = computeFlowLayout(docIso, { reach: 0 }, statsIso);
    expect(statsIso.refined).toEqual(statsBase.refined);
    for (const id of Object.keys(layBase.nodes)) {
      expect(layIso.nodes[id], id).toEqual(layBase.nodes[id]);
    }
    for (const id of Object.keys(layBase.groups)) {
      expect(layIso.groups[id], id).toEqual(layBase.groups[id]);
    }
  });

  it('never moves an unconnected isolated child out of the bottom row inside a refined free group', () => {
    const dsl = `
group cloud "Cloud" {
  node waf "WAF" [icon: firewall]
  node api "API" [icon: api]
  node side "Side" [icon: ai]
  group vpc "VPC" {
    node igw "IGW" [icon: router, mount: border]
    node app "App" [icon: server]
  }
  node lonely "Unused" [icon: file]
}
step "Flow" {
  animate waf --> api
  animate api --> igw
  animate api <-> side [parallel: true]
  animate igw --> app
}
`;
    const { document } = flowOf(dsl);
    const layout = computeLayout(document);
    const lonely = layout.nodes.lonely;
    const api = layout.nodes.api;
    const waf = layout.nodes.waf;
    expect(lonely && api && waf).toBeTruthy();
    if (!lonely || !api || !waf) return;
    // Unconnected sibling stays in the bottom isolated row below connected siblings.
    expect(lonely.y).toBeGreaterThan(waf.y);
    expect(lonely.y).toBeGreaterThan(api.y);
  });
});
