import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import type { Layout, Rect } from '../metrics';
import { extractMainFlow, flowViolTuple } from '../selectionRule';
import {
  classifyAllZoneRoles,
  classifyZoneRoles,
  findSharedBridgesForPairs,
  wedgingBridgeExemptionsOf,
} from '../zoneRoles';

const FIXTURES_DIR = resolve(__dirname, '../../scene/__tests__/fixtures');

function loadFixture(name: string, transform?: (src: string) => string): DavDocument {
  const raw = readFileSync(resolve(FIXTURES_DIR, name), 'utf8');
  const text = transform ? transform(raw) : raw;
  const parsed = parse(text);
  expect(parsed.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return parsed.document;
}

function parseDoc(src: string): DavDocument {
  const parsed = parse(src);
  expect(parsed.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return parsed.document;
}

/** Renames every group/node ID and strips semantic labels to prove 100% ID- & label-independence. */
function renameAllIdsAndLabels(doc: DavDocument): {
  renamed: DavDocument;
  idMap: Map<string, string>;
} {
  const idMap = new Map<string, string>();
  // Reverse-ordered opaque IDs so alphabetical order is inverted relative to declaration order.
  const total = doc.groups.length + doc.nodes.length;
  let seq = total;
  for (const g of doc.groups) idMap.set(g.id, `z_${String(seq--).padStart(3, '0')}`);
  for (const n of doc.nodes) idMap.set(n.id, `x_${String(seq--).padStart(3, '0')}`);
  const mapId = (id: string) => idMap.get(id) ?? id;

  const renamed: DavDocument = {
    title: 'Opaque',
    groups: doc.groups.map((g, i) => ({
      ...g,
      id: mapId(g.id),
      label: `G${i}`,
      ...(g.parentId !== undefined ? { parentId: mapId(g.parentId) } : {}),
      ...(g.like !== undefined ? { like: mapId(g.like) } : {}),
    })),
    nodes: doc.nodes.map((n, i) => ({
      ...n,
      id: mapId(n.id),
      label: `N${i}`,
      ...(n.sub !== undefined ? { sub: '' } : {}),
      ...(n.parentId !== undefined ? { parentId: mapId(n.parentId) } : {}),
    })),
    steps: doc.steps.map((st, si) => ({
      ...st,
      title: `S${si}`,
      description: '',
      focus: st.focus.map(mapId),
      states: st.states.map((s) => ({ ...s, target: mapId(s.target) })),
      animations: st.animations.map((a) => ({ ...a, from: mapId(a.from), to: mapId(a.to) })),
      statics: st.statics.map((s) => ({ ...s, from: mapId(s.from), to: mapId(s.to) })),
    })),
  };
  return { renamed, idMap };
}

describe('zoneRoles: automatic ID-independent role inference', () => {
  it('classifies 05-multi-region (without and with like: tokyo, including ab02 & -o_app1)', () => {
    const baseDoc = loadFixture('05-multi-region.dav');
    const likeDoc = loadFixture('05-multi-region.dav', (s) =>
      s.replace(
        'group osaka "大阪リージョン (副)" [color: green]',
        'group osaka "大阪リージョン (副)" [color: green, like: tokyo]',
      ),
    );
    const noApp1Doc = loadFixture('05-multi-region.dav', (s) =>
      s
        .replace(
          'group osaka "大阪リージョン (副)" [color: green]',
          'group osaka "大阪リージョン (副)" [color: green, like: tokyo]',
        )
        .split('\n')
        .filter((line) => !line.includes('o_app1'))
        .join('\n'),
    );

    for (const [idx, doc] of [baseDoc, likeDoc, noApp1Doc].entries()) {
      const roles = classifyZoneRoles(doc, null);
      expect(roles.blocks.get('global')?.role).toBe('external-in');
      expect(roles.externalIn.has('global')).toBe(true);
      expect(roles.blocks.get('shared')?.role).toBe('shared-twin-bridge');
      expect(roles.blocks.get('shared')?.isSharedFoundation).toBe(true);
      expect(roles.blocks.get('shared')?.isPureSharedBag).toBe(true);
      expect(roles.blocks.get('dr')?.role).toBe('pipeline');
      expect(roles.blocks.get('tokyo')?.role).toBe('pipeline');
      expect(roles.blocks.get('osaka')?.role).toBe('pipeline');

      expect(roles.pairedBridges).toHaveLength(1);
      const pb = roles.pairedBridges[0];
      expect(pb?.pairMembers).toEqual(['tokyo', 'osaka']);
      expect(pb?.explicitLike).toBe(idx > 0);
      expect(pb?.bridges.map((b) => b.groupId)).toEqual(['shared']);
      expect(pb?.upstreamSiblings).toEqual(['global']);
      expect(pb?.downstreamSiblings).toEqual(['dr']);
    }
  });

  it('classifies real fixture topologies without false positives', () => {
    const ec = classifyZoneRoles(loadFixture('01-ec-microservices.dav'), null);
    expect([...ec.externalIn]).toEqual(['clients']);
    expect([...ec.externalOut]).toEqual(['ext']);
    expect(ec.blocks.get('data')?.role).toBe('pipeline');

    const dp = classifyZoneRoles(loadFixture('02-data-pipeline.dav'), null);
    expect([...dp.externalIn]).toEqual(['sources']);
    expect([...dp.sharedFoundations]).toEqual(['ops']);

    // Main-flow transit hub (`hq`) must NOT be misclassified as a shared-twin-bridge of `tokyo+osaka`.
    const hub = classifyZoneRoles(loadFixture('03-hub-spoke-network.dav'), null);
    expect(hub.sharedTwinBridges.has('hq')).toBe(false);
    expect(hub.pairedBridges).toHaveLength(0);

    const cicd = classifyZoneRoles(loadFixture('06-cicd-feedback.dav'), null);
    expect([...cicd.sharedFoundations]).toEqual(['feedback']);
    expect(cicd.externalIn.size).toBe(0);
    expect(cicd.externalOut.size).toBe(0);

    const zt = classifyZoneRoles(loadFixture('07-zero-trust-nested.dav'), null);
    expect([...zt.externalIn]).toEqual(['users']);
    expect([...zt.sharedFoundations]).toEqual(['secops']);

    const mesh = classifyZoneRoles(loadFixture('09-dense-mesh.dav'), null);
    expect([...mesh.externalIn]).toEqual(['front']);
    expect([...mesh.sharedFoundations].sort()).toEqual(['obs', 'platform']);

    const bank = classifyZoneRoles(loadFixture('10-bank-unbalanced.dav'), null);
    expect([...bank.externalIn]).toEqual(['channels']);
    expect([...bank.externalOut]).toEqual(['networks']);
  });

  it('resolves nested group-level endpoints, late-step static telemetry, and excludes nested ingress tiers', () => {
    const doc = parseDoc(`
      title "Nested Multi-Region SaaS"
      group cust "Customers" {
        node browser "Browser" [icon: browser]
        node idp "Customer IdP" [icon: auth]
      }
      group cloud "Cloud" {
        group edge "Global Edge" {
          node lb "GLB" [icon: lb]
          node waf "WAF" [icon: firewall]
        }
        group reg_a "Region A" {
          group k8s_a "Cluster A" {
            node api_a "API A" [icon: api]
            node svc_a "Svc A" [icon: container]
          }
          node db_a "DB A" [icon: database]
        }
        group reg_b "Region B" [like: reg_a] {
          group k8s_b "Cluster B" {
            node api_b "API B" [icon: api]
            node svc_b "Svc B" [icon: container]
          }
          node db_b "DB B" [icon: database]
        }
        group shared_data "Global Data" {
          node spanner "Spanner" [icon: database]
          node bus "PubSub" [icon: queue]
        }
        group sec "Keys & Secrets" {
          node kms "KMS" [icon: key]
          node secret "SecretMgr" [icon: vault]
        }
        group ops "Monitoring & Logs" {
          node uptime "Uptime" [icon: endpoint]
          node logs "Logs" [icon: file]
          node mon "Monitor" [icon: monitor]
        }
      }
      group ext_saas "External SaaS" {
        node stripe "Stripe" [icon: payment]
        node mail "Mail" [icon: mail]
      }
      step "S1" {
        animate browser --> lb
        animate lb --> waf
        animate lb --> api_a
        animate api_a --> svc_a
        animate api_a <-> spanner
        animate api_a --> db_a
        animate svc_a --> stripe
        animate svc_a --> mail
        animate lb --> idp
      }
      step "S2" {
        animate lb --> api_b
        animate api_b --> svc_b
        animate api_b <-> spanner
        animate api_b --> db_b
        animate svc_b --> stripe
        animate api_a ..> bus
        animate bus ..> svc_a
        animate api_b ..> bus
        animate bus ..> svc_b
      }
      step "S3" {
        animate stripe ..> lb
      }
      step "S4" {
        animate uptime --> lb
        animate uptime ..> mon
      }
      step "S5" {
        static edge ..> logs
        static reg_a ..> logs
        static reg_b ..> logs
        static reg_a ..> mon
        static reg_b ..> mon
        static k8s_a ..> secret
        static k8s_b ..> secret
        static spanner ..> kms
      }
    `);

    const root = classifyZoneRoles(doc, null);
    expect([...root.externalIn]).toEqual(['cust']);
    expect([...root.externalOut]).toEqual(['ext_saas']);

    const cloud = classifyZoneRoles(doc, 'cloud');
    // Nested `edge` must NEVER be classified `external-in` or `shared-twin-bridge`.
    expect(cloud.externalIn.size).toBe(0);
    expect(cloud.externalOut.size).toBe(0);
    expect(cloud.blocks.get('edge')?.role).toBe('pipeline');

    // `ops` is recovered as `shared-foundation` despite Step-4 `uptime --> lb` and Step-5 late statics.
    expect(cloud.sharedFoundations.has('ops')).toBe(true);
    expect(cloud.sharedFoundations.has('sec')).toBe(true);

    // Group-endpoint bridges (`sec`, `ops`) + heavy bidirectional bridge (`shared_data`) ranked cleanly.
    expect(cloud.pairedBridges).toHaveLength(1);
    const pb = cloud.pairedBridges[0];
    expect(pb?.pairMembers).toEqual(['reg_a', 'reg_b']);
    expect(pb?.bridges[0]?.groupId).toBe('shared_data');
    expect(pb?.bridges.map((b) => b.groupId)).toContain('sec');
    expect(pb?.bridges.map((b) => b.groupId)).toContain('ops');
    expect(pb?.bridges.map((b) => b.groupId)).not.toContain('edge');
    expect(pb?.upstreamSiblings).toEqual(['edge']);
  });

  it('detects pure-animate shared-twin-bridge and handles 3-AZ border-mounted like classes', () => {
    const doc = parseDoc(`
      title "3 AZs + Pure Animate Shared Hub"
      node client "Client" [icon: browser]
      group vpc "VPC" {
        node igw "IGW" [icon: router, mount: border]
        node alb "ALB" [icon: lb]
        group az1 "AZ 1" {
          node app1 "App 1" [icon: container]
          node wrk1 "Worker 1" [icon: container]
        }
        group az2 "AZ 2" [like: az1] {
          node app2 "App 2" [icon: container]
          node wrk2 "Worker 2" [icon: container]
        }
        group az3 "AZ 3" [like: az1] {
          node app3 "App 3" [icon: container]
          node wrk3 "Worker 3" [icon: container]
        }
        group shared_hub "Shared Data" {
          node db "Primary DB" [icon: database]
          node cache "Redis" [icon: cache]
        }
      }
      node webhook "Webhook" [icon: external]
      step "Traffic" {
        animate client --> igw
        animate igw --> alb
        animate alb --> app1
        animate alb --> app2
        animate alb --> app3
        animate app1 --> wrk1
        animate app2 --> wrk2
        animate app3 --> wrk3
        animate wrk1 --> db
        animate wrk2 --> db
        animate wrk3 --> db
        animate app1 --> cache
        animate app2 --> cache
        animate app3 --> cache
        animate db --> webhook
      }
    `);

    const root = classifyZoneRoles(doc, null);
    expect([...root.externalIn]).toEqual(['client']);
    expect([...root.externalOut]).toEqual(['webhook']);

    const allBridges = findSharedBridgesForPairs(doc);
    expect(allBridges).toHaveLength(1);
    expect(allBridges[0]?.parentId).toBe('vpc');
    expect(allBridges[0]?.pairMembers).toEqual(['az1', 'az2', 'az3']);
    expect(allBridges[0]?.bridges.map((b) => b.groupId)).toEqual(['shared_hub']);
    expect(allBridges[0]?.bridges[0]?.staticOnlyToPair).toBe(false);
    expect(allBridges[0]?.upstreamSiblings).toEqual(['alb']);

    // Custom pair-spec lookup matches identical result.
    const explicitLookup = findSharedBridgesForPairs(doc, [
      { parentId: 'vpc', members: ['az1', 'az2', 'az3'], explicitLike: true },
    ]);
    expect(explicitLookup[0]?.bridges.map((b) => b.groupId)).toEqual(['shared_hub']);
  });

  it('guards ungrouped transit nodes, standby twins, and dashed failover returns without prior solid cycles', () => {
    const transitDoc = parseDoc(`
      title "Ungrouped Transit & Standby Twin Guard"
      node user "User" [icon: user]
      node wan "WAN Router" [icon: router]
      group vpc "VPC" {
        node alb "ALB" [icon: lb]
        group az_a "AZ A" {
          node app_a "App A" [icon: container]
          node db_a "DB A" [icon: database]
        }
        group az_b "AZ B" {
          node app_b "App B" [icon: container]
          node db_b "DB B" [icon: database]
        }
      }
      node sink "Partner" [icon: external]
      step "Flow" {
        animate user --> wan
        animate wan --> alb
        animate alb --> app_a
        animate app_a --> db_a
        animate db_a --> sink
        animate sink ..> user
        static alb ..> app_b
        static db_a ..> db_b
      }
    `);

    const root = classifyZoneRoles(transitDoc, null);
    expect(root.blocks.get('user')?.role).toBe('external-in');
    expect(root.blocks.get('wan')?.role).toBe('pipeline');
    expect(root.blocks.get('sink')?.role).toBe('external-out');

    // Standby twin `az_b` (static-only) must NOT be misclassified as `shared-foundation`.
    const vpcRoles = classifyZoneRoles(transitDoc, 'vpc');
    expect(vpcRoles.sharedFoundations.has('az_b')).toBe(false);
    expect(vpcRoles.blocks.get('az_b')?.isAuxiliary).toBe(false);
  });

  it('applies wedging exemptions E1 & E2 cleanly while preserving real wedging guards', () => {
    const doc = loadFixture('05-multi-region.dav', (s) =>
      s.replace(
        'group osaka "大阪リージョン (副)" [color: green]',
        'group osaka "大阪リージョン (副)" [color: green, like: tokyo]',
      ),
    );
    const mfEdges = extractMainFlow(doc).blockEdges;
    const exemptions = wedgingBridgeExemptionsOf(doc);

    const makeLayout = (groups: Record<string, Rect>): Layout => ({ nodes: {}, groups });

    // 1. Row-paired + vertical sandwich: [global] [tokyo] [shared] [osaka] [dr]
    const rowSandwich = makeLayout({
      global: { x: 40, y: 100, width: 300, height: 300 },
      tokyo: { x: 400, y: 100, width: 400, height: 400 },
      shared: { x: 860, y: 100, width: 200, height: 400 },
      osaka: { x: 1120, y: 100, width: 400, height: 400 },
      dr: { x: 1580, y: 100, width: 300, height: 300 },
    });
    expect(flowViolTuple(doc, rowSandwich, mfEdges)[0]).toBeGreaterThanOrEqual(2);
    expect(flowViolTuple(doc, rowSandwich, mfEdges, undefined, exemptions)).toEqual([0, 0]);

    // 2. Col-paired + horizontal sandwich: [global] [tokyo / shared / osaka] [dr]
    // Even when `global` and `dr` vertically overlap `shared`, E1 exempts `shared`.
    const colSandwich = makeLayout({
      global: { x: 40, y: 400, width: 300, height: 300 },
      tokyo: { x: 400, y: 40, width: 500, height: 360 },
      shared: { x: 400, y: 440, width: 500, height: 180 },
      osaka: { x: 400, y: 660, width: 500, height: 360 },
      dr: { x: 960, y: 400, width: 300, height: 300 },
    });
    expect(flowViolTuple(doc, colSandwich, mfEdges)[0]).toBeGreaterThanOrEqual(1);
    expect(flowViolTuple(doc, colSandwich, mfEdges, undefined, exemptions)).toEqual([0, 0]);

    // 3. Real wedge guard: [global] [shared] [tokyo] [osaka] [dr] MUST still fail!
    const badSharedWedge = makeLayout({
      global: { x: 40, y: 100, width: 300, height: 300 },
      shared: { x: 400, y: 100, width: 200, height: 400 },
      tokyo: { x: 660, y: 100, width: 400, height: 400 },
      osaka: { x: 1120, y: 100, width: 400, height: 400 },
      dr: { x: 1580, y: 100, width: 300, height: 300 },
    });
    expect(flowViolTuple(doc, badSharedWedge, mfEdges, undefined, exemptions)[0]).toBeGreaterThan(
      0,
    );

    // 4. Real wedge guard: [global] [osaka] [tokyo] [dr] MUST still fail (standby wedging upstream -> primary)!
    const badStandbyWedge = makeLayout({
      global: { x: 40, y: 100, width: 300, height: 300 },
      osaka: { x: 400, y: 100, width: 400, height: 400 },
      tokyo: { x: 860, y: 100, width: 400, height: 400 },
      shared: { x: 860, y: 600, width: 400, height: 180 },
      dr: { x: 1320, y: 100, width: 300, height: 300 },
    });
    expect(flowViolTuple(doc, badStandbyWedge, mfEdges, undefined, exemptions)[0]).toBeGreaterThan(
      0,
    );
  });

  it('is 100% invariant under arbitrary ID and label renaming across root and nested scopes', () => {
    const docs = [
      loadFixture('05-multi-region.dav', (s) =>
        s.replace(
          'group osaka "大阪リージョン (副)" [color: green]',
          'group osaka "大阪リージョン (副)" [color: green, like: tokyo]',
        ),
      ),
      loadFixture('07-zero-trust-nested.dav'),
      loadFixture('09-dense-mesh.dav'),
      loadFixture('10-bank-unbalanced.dav'),
    ];

    for (const orig of docs) {
      const { renamed, idMap } = renameAllIdsAndLabels(orig);
      const mapId = (id: string) => idMap.get(id) ?? id;
      const origAll = classifyAllZoneRoles(orig);
      const renAll = classifyAllZoneRoles(renamed);

      expect(renAll.size).toBe(origAll.size);
      for (const [scopeId, origScope] of origAll) {
        const renScope = renAll.get(scopeId === null ? null : mapId(scopeId));
        expect(renScope).toBeDefined();
        if (!renScope) continue;

        expect([...renScope.externalIn].sort()).toEqual(
          [...origScope.externalIn].map(mapId).sort(),
        );
        expect([...renScope.externalOut].sort()).toEqual(
          [...origScope.externalOut].map(mapId).sort(),
        );
        expect([...renScope.sharedTwinBridges].sort()).toEqual(
          [...origScope.sharedTwinBridges].map(mapId).sort(),
        );
        expect([...renScope.sharedFoundations].sort()).toEqual(
          [...origScope.sharedFoundations].map(mapId).sort(),
        );
        expect(renScope.pairedBridges.length).toBe(origScope.pairedBridges.length);

        for (let i = 0; i < origScope.pairedBridges.length; i++) {
          const opb = origScope.pairedBridges[i];
          const rpb = renScope.pairedBridges[i];
          expect(rpb?.pairMembers).toEqual(opb?.pairMembers.map(mapId));
          expect(rpb?.bridges.map((b) => b.groupId)).toEqual(
            opb?.bridges.map((b) => mapId(b.groupId)),
          );
          expect(rpb?.upstreamSiblings).toEqual(opb?.upstreamSiblings.map(mapId));
          expect(rpb?.downstreamSiblings).toEqual(opb?.downstreamSiblings.map(mapId));
        }

        for (const [bid, info] of origScope.blocks) {
          const rInfo = renScope.blocks.get(mapId(bid));
          expect(rInfo?.role).toBe(info.role);
          expect(rInfo?.isExternalIn).toBe(info.isExternalIn);
          expect(rInfo?.isExternalOut).toBe(info.isExternalOut);
          expect(rInfo?.isSharedTwinBridge).toBe(info.isSharedTwinBridge);
          expect(rInfo?.isSharedFoundation).toBe(info.isSharedFoundation);
          expect(rInfo?.isPureSharedBag).toBe(info.isPureSharedBag);
        }
      }
    }
  });
});
