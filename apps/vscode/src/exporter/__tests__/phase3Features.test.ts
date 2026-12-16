import { describe, expect, it } from 'vitest';
import { computeCompletions, format, parse } from '../../dsl';
import { computeLayout, type Layout, type Rect, rectOverlaps, stationRect } from '../../layout';
import { CY, NW, PIN_CLEAR, PIN_CORNER } from '../../layout/flow/params';
import { buildModel, computeFlowLayout, DEFAULT_FLOW_PARAMS, Engine } from '../../layout/flow2d';
import { zoneMinWidth, zoneNeededWidth } from '../../layout/metrics';
import { ICON_META } from '../../model/icons';
import { ZONE_ICON_OFFSET, ZONE_LABEL_INSET } from '../../model/text';
import { type DavDocument, ICON_NAMES } from '../../model/types';
import { ancestorIds, parentMap } from '../../model/zones';
import { resolveView } from '../../scene';
import { ICON_SHAPES } from '../../scene/icons';
import { badgeArea, zoneNameArea } from '../../scene/rails';
import { collectUsedIcons } from '../icons';
import { exportSvg } from '../svg';

const PHASE3_CLOUD_DSL = `
title "AWS Cloud Phase 3 Showcase"

node users "Users" [icon: users]
node r53 "Route 53" [icon: dns]
node shield "AWS Shield" [icon: shield]

group vpc "Production VPC (10.0.0.0/16)" [color: blue] {
  node igw "Internet Gateway" [icon: router, mount: border]
  node alb "Application LB" [icon: lb]

  group az_a "Availability Zone A" [color: teal, border: dashed] {
    node nat_a "NAT Gateway A" [icon: nat]
    node app_a "Order Service" [icon: container]
    node bus "EventBridge" [icon: event]
  }

  group az_c "Availability Zone C" [color: teal, border: dashed] {
    node stream "Kinesis Stream" [icon: stream]
    node dw "Redshift" [icon: warehouse]
  }

  node vpce "VPC Endpoint" [icon: router, mount: border]
}

group managed "Managed Services" [color: gray] {
  node ecr "Amazon ECR" [icon: registry]
  node secrets "Secrets Manager" [icon: vault]
  node cw "CloudWatch" [icon: monitor]
  node trail "CloudTrail" [icon: audit]
}

step "Ingress and event pipeline" {
  animate users --> shield : "HTTPS"
  static users ..> r53 : "DNS"
  animate shield --> igw : "Origin"
  animate igw --> alb : "Forward"
  animate alb --> app_a : "Route"
  animate app_a --> bus : "OrderCreated"
  animate bus --> stream : "Ingest"
  animate stream --> dw : "Load"
  static app_a ..> nat_a : "Egress"
  static nat_a ..> igw : "Internet"
  static app_a ..> vpce : "PrivateLink"
  static vpce ..> ecr : "Pull Image"
  static vpce ..> secrets : "GetSecret"
  static vpc ..> cw : "VPC Flow Logs"
  static vpc ..> trail : "Audit Events"
}
`;

function must<T>(value: T | undefined, label: string): T {
  expect(value, label).toBeDefined();
  if (value === undefined) throw new Error(`Missing ${label}`);
  return value;
}

/** Each node and group a mounted node covers, other than the groups it stands in. */
function coveredByMounts(doc: DavDocument, layout: Layout): string[] {
  const parents = parentMap(doc.groups);
  const overlap = (a: Rect, b: Rect) =>
    Math.min(a.x + a.width, b.x + b.width) > Math.max(a.x, b.x) &&
    Math.min(a.y + a.height, b.y + b.height) > Math.max(a.y, b.y);
  return doc.nodes
    .filter((m) => m.mount === 'border')
    .flatMap((m) => {
      const rect = must(layout.nodes[m.id], m.id);
      const around = new Set(ancestorIds(parents, m.parentId));
      const nodes = doc.nodes.filter(
        (n) => n.id !== m.id && overlap(rect, must(layout.nodes[n.id], n.id)),
      );
      const groups = doc.groups.filter(
        (g) => !around.has(g.id) && overlap(rect, must(layout.groups[g.id], g.id)),
      );
      return [...nodes, ...groups].map((o) => `${m.id} covers ${o.id}`);
    });
}

describe('Phase 3 features: dashed borders, border mounts, group endpoints, new icons, and still labels', () => {
  it('parses all 9 new role icons, border: dashed, mount: border, and static group endpoints with zero diagnostics', () => {
    const parsed = parse(PHASE3_CLOUD_DSL);
    expect(parsed.diagnostics).toEqual([]);

    expect(ICON_NAMES).toEqual(
      expect.arrayContaining([
        'dns',
        'shield',
        'stream',
        'event',
        'nat',
        'registry',
        'warehouse',
        'vault',
        'audit',
      ]),
    );
    expect(parsed.document.groups.find((g) => g.id === 'az_a')?.border).toBe('dashed');
    expect(parsed.document.nodes.find((n) => n.id === 'igw')?.mount).toBe('border');
    expect(parsed.document.nodes.find((n) => n.id === 'vpce')?.mount).toBe('border');

    // Top-level mount: border warns with attribute-not-applicable and is ignored.
    const warn = parse('node orphan "Orphan" [mount: border]\nstep "s" {}');
    expect(warn.diagnostics.map((d) => d.code)).toEqual(['attribute-not-applicable']);
    expect(warn.document.nodes[0]?.mount).toBeUndefined();
  });

  it('completes border and mount attribute values cleanly', () => {
    const bText = 'group az "AZ" [border: ';
    const bRes = computeCompletions(bText, bText.length, true);
    expect(bRes?.items.map((i) => i.label)).toEqual(['solid', 'dashed']);

    const mText = 'group vpc "VPC" {\n  node igw [mount: ';
    const mRes = computeCompletions(mText, mText.length, true);
    expect(mRes?.items.map((i) => i.label)).toEqual(['border']);
  });

  it('mounts border nodes directly onto their parent group border facing external traffic', () => {
    const doc = parse(PHASE3_CLOUD_DSL).document;
    const layout = computeLayout(doc);
    const vpc = must(layout.groups.vpc, 'vpc');
    const igw = must(layout.nodes.igw, 'igw');
    const vpce = must(layout.nodes.vpce, 'vpce');

    const center = (r: { x: number; y: number; width: number; height: number }) => ({
      x: r.x + r.width / 2,
      y: r.y + r.height / 2,
    });
    /** The side of the VPC that the station of a mounted node stands on. */
    const sideOf = (node: typeof igw): string | undefined => {
      const c = center(stationRect(node, 'router'));
      const within = (a: number, lo: number, hi: number) => a >= lo - 1 && a <= hi + 1;
      const alongX = within(c.x, vpc.x, vpc.x + vpc.width);
      const alongY = within(c.y, vpc.y, vpc.y + vpc.height);
      if (alongY && Math.abs(c.x - vpc.x) <= 1) return 'left';
      if (alongY && Math.abs(c.x - (vpc.x + vpc.width)) <= 1) return 'right';
      if (alongX && Math.abs(c.y - vpc.y) <= 1) return 'top';
      if (alongX && Math.abs(c.y - (vpc.y + vpc.height)) <= 1) return 'bottom';
      return undefined;
    };
    /** The side of the VPC that looks at what stands at `to`: fully beyond that side of it. */
    const facing = (to: { x: number; y: number; width: number; height: number }): string[] => {
      const sides: string[] = [];
      if (to.x + to.width <= vpc.x) sides.push('left');
      if (to.x >= vpc.x + vpc.width) sides.push('right');
      if (to.y + to.height <= vpc.y) sides.push('top');
      if (to.y >= vpc.y + vpc.height) sides.push('bottom');
      return sides;
    };

    // Each stands on a side of the VPC, the side that looks at what it connects to outside:
    // IGW at AWS Shield, VPCE at the managed services (ECR / Secrets Manager).
    expect(facing(must(layout.nodes.shield, 'shield'))).toContain(sideOf(igw));
    expect(facing(must(layout.groups.managed, 'managed'))).toContain(sideOf(vpce));

    // Deterministic across runs.
    expect(computeLayout(doc)).toEqual(layout);
  });

  it('keeps border-mounted nodes aligned with in-band primary neighbors instead of jogging toward static returns or out-of-band nodes', () => {
    const dsl = `
title "Border Mount Alignment"
node edge "CloudFront" [icon: cdn]
group cloud "AWS Cloud" {
  group region "Region" {
    group vpc "Production VPC" {
      node igw "Internet Gateway" [icon: router, mount: border]
      node alb "ALB" [icon: lb]
      group az_a "AZ-a" [border: dashed] {
        group app_sub_a "App A" {
          node app_a "App A" [icon: container]
        }
        group pub_sub_a "Pub A" {
          node nat_a "NAT A" [icon: nat]
        }
      }
      group az_c "AZ-c" [border: dashed] {
        group app_sub_c "App C" {
          node app_c "App C" [icon: container]
        }
        group pub_sub_c "Pub C" {
          node nat_c "NAT C" [icon: nat]
        }
      }
    }
    group data_acct "Data Account" {
      group data_vpc "Analytics VPC" {
        node tgw_attach "TGW Attachment" [icon: hub, mount: border]
        group sub "Analytics Subnet" {
          node glue "AWS Glue" [icon: logic]
        }
      }
    }
  }
}
step "Traffic" {
  animate edge --> igw : "HTTPS"
  animate igw --> alb : "Forward"
  animate alb --> app_a : "HTTP"
  animate alb --> app_c : "HTTP" [parallel: true]
  animate app_a --> tgw_attach : "ETL"
  animate tgw_attach --> glue : "Extract"
  static app_a ..> nat_a : "Egress"
  static nat_a ..> igw : "Out"
  static app_c ..> nat_c : "Egress"
  static nat_c ..> igw : "Out"
}
`;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const igw = must(layout.nodes.igw, 'igw');
    const alb = must(layout.nodes.alb, 'alb');
    const edge = must(layout.nodes.edge, 'edge');
    const tgwAttach = must(layout.nodes.tgw_attach, 'tgw_attach');
    const glue = must(layout.nodes.glue, 'glue');
    // Primary chain `edge -> igw -> alb` stays horizontally straight despite `nat_a/nat_c` static returns below.
    expect(Math.abs(igw.y - alb.y)).toBeLessThanOrEqual(1);
    expect(Math.abs(igw.y - edge.y)).toBeLessThanOrEqual(1);
    // `tgw_attach` aligns straight with `glue` instead of clamping to the top border corner.
    expect(Math.abs(tgwAttach.y - glue.y)).toBeLessThanOrEqual(1);
  });

  it('expands a parent top border upward so a top-mounted node label clears an inner subnet header', () => {
    const dsl = `
title "Top Mount Header Clearance"
node user "User" [icon: users]
group cloud "Cloud" {
  group edge "Global Edge" {
    node cdn "CloudFront" [icon: cdn]
    node waf "WAF" [icon: firewall]
  }
  group acct "Control Account" {
    group vpc "Control VPC" {
      node igw "Control IGW" [icon: router, mount: border]
      group sub "Control Services Subnet" {
        node alb "Control ALB" [icon: lb]
        node router "Tenant Router" [icon: container]
      }
    }
    group side "Auth Tier" {
      node api "Control API" [icon: api]
      node db "Registry DB" [icon: database]
      node bus "Control Bus" [icon: event]
    }
  }
}
step "Flow" {
  animate user --> waf : "HTTPS"
  animate waf --> cdn
  animate cdn --> igw : "mTLS"
  animate igw --> alb
  animate alb --> router
  animate router --> db : "Lookup"
  animate api --> db
  animate api --> bus
}
`;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const igw = must(layout.nodes.igw, 'igw');
    const sub = must(layout.groups.sub, 'sub');
    const vpc = must(layout.groups.vpc, 'vpc');
    const igwStation = stationRect(igw, 'router');
    const igwCy = igwStation.y + igwStation.height / 2;

    // If mounted on the top border, `igw`'s full label box (`igw.y + igw.height`) must clear `sub.y`.
    if (Math.abs(igwCy - vpc.y) <= 1) {
      expect(igw.y + igw.height).toBeLessThanOrEqual(sub.y);
    }
  });

  it('lengthens a side that holds more mounted nodes than fit on it, keeping each on the border', () => {
    const doc = parse(`
group vpc "VPC" {
  node m1 "Gateway 1" [mount: border]
  node m2 "Gateway 2" [mount: border]
  node m3 "Gateway 3" [mount: border]
  node m4 "Gateway 4" [mount: border]
  node app "App"
}
node x "Internet"
step "s" {
  animate x --> m1
  animate x --> m2
  animate x --> m3
  animate x --> m4
  animate m1 --> app
}`).document;
    const layout = computeLayout(doc);
    const vpc = must(layout.groups.vpc, 'vpc');
    for (const id of ['m1', 'm2', 'm3', 'm4']) {
      const station = stationRect(must(layout.nodes[id], id), 'server');
      const cx = station.x + station.width / 2;
      const cy = station.y + station.height / 2;
      // Before, three of the four stood below the group, off its border.
      expect(
        Math.min(Math.abs(cx - vpc.x), Math.abs(cx - (vpc.x + vpc.width))),
      ).toBeLessThanOrEqual(1);
      expect(cy).toBeGreaterThan(vpc.y);
      expect(cy).toBeLessThan(vpc.y + vpc.height);
    }
    expect(coveredByMounts(doc, layout)).toEqual([]);
  });

  it('opens room so a mounted node covers no node or group it does not stand in', () => {
    // Before, the gateway covered the data subnet's frame and the replica beside it.
    const doc = parse(`
group vpc "Payment VPC" {
  group app_sub "Private App Subnet" {
    node engine "Payment Engine"
    node risk "Risk Orchestrator"
  }
  group data_sub "Isolated Data Subnet" {
    node db "Aurora Primary" [icon: database]
    node replica "Aurora Replica" [icon: database]
  }
  node vgw "Virtual Private GW" [icon: router, mount: border]
}
group dc "Corporate Data Center" {
  node cgw "Customer GW" [icon: router]
  node core "Core Banking"
}
step "Settle" {
  animate engine --> risk : "Score"
  animate risk --> db : "Write"
  static db ..> replica : "Replicate"
  animate engine --> vgw : "Private Route"
  animate vgw --> cgw : "Direct Connect"
  animate cgw --> core : "Post Ledger"
}`).document;
    const layout = computeLayout(doc);
    expect(coveredByMounts(doc, layout)).toEqual([]);
    const vpc = must(layout.groups.vpc, 'vpc');
    const vgw = stationRect(must(layout.nodes.vgw, 'vgw'), 'router');
    // Still on the border of its VPC, the side that faces the data center.
    expect(Math.abs(vgw.x + vgw.width / 2 - (vpc.x + vpc.width))).toBeLessThanOrEqual(1);
    expect(computeLayout(doc)).toEqual(layout);
  });

  it('routes static group-endpoint rails cleanly from the group border without entering interior nodes', () => {
    const doc = parse(PHASE3_CLOUD_DSL).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null);
    const vpc = must(layout.groups.vpc, 'vpc');

    const flowLogs = view.edges.find((e) => e.from === 'vpc' && e.to === 'cw');
    expect(flowLogs).toBeDefined();
    expect(flowLogs && 'points' in flowLogs.path).toBe(true);
    if (flowLogs && 'points' in flowLogs.path) {
      const start = must(flowLogs.path.points[0], 'start point');
      // Start point sits within 3px of one of `vpc`'s 4 border lines.
      const distToBorder = Math.min(
        Math.abs(start.x - vpc.x),
        Math.abs(start.x - (vpc.x + vpc.width)),
        Math.abs(start.y - vpc.y),
        Math.abs(start.y - (vpc.y + vpc.height)),
      );
      expect(distToBorder).toBeLessThanOrEqual(3);
    }
  });

  it('renders dashed group borders and optional edge labels on --still and --step --still SVGs', () => {
    const doc = parse(PHASE3_CLOUD_DSL).document;

    // Default still SVG has dashed AZ borders and NO edge labels.
    const defaultStill = exportSvg(doc, { animate: false });
    expect(defaultStill).toContain('stroke-dasharray="7 5"');
    expect(defaultStill).not.toContain('class="dav-edge-label"');

    // `--still --labels` draws representative overview labels including group-endpoint static labels.
    const labeledStill = exportSvg(doc, { animate: false, labels: true });
    expect(labeledStill).toContain('class="dav-edge-label"');
    expect(labeledStill).toContain('HTTPS');
    expect(labeledStill).toContain('OrderCreated');
    expect(labeledStill).toContain('VPC Flow Logs');

    // `--step 1 --still --labels` draws active animate labels alongside static labels.
    const labeledStep = exportSvg(doc, { animate: false, step: 0, labels: true });
    expect(labeledStep).toContain('HTTPS');
    expect(labeledStep).toContain('OrderCreated');
    expect(labeledStep).toContain('VPC Flow Logs');

    // Still SVG renders a visible title heading when the diagram declares a non-empty title.
    expect(defaultStill).toContain('class="dav-still-title"');
    expect(defaultStill).toContain('AWS Cloud Phase 3 Showcase');
    const untitledStill = exportSvg('node a\nnode b\nstep "S" {\n  animate a --> b\n}\n', {
      animate: false,
    });
    expect(untitledStill).not.toContain('class="dav-still-title"');
  });

  it('breaks the parent group border cleanly behind a border-mounted node label without an opaque patch', () => {
    const svg = exportSvg(PHASE3_CLOUD_DSL, { animate: false });
    expect(svg).not.toContain('dav-mount-mask');
    // `vpc` has a left-mounted `igw` whose label crosses the vertical left border.
    const borderMatch = /<path d="([^"]+)" fill="none" class="dav-group-border"/.exec(svg);
    expect(borderMatch).not.toBeNull();
    const d = borderMatch?.[1] ?? '';
    // Path must start with an absolute Move command and contain at least one gap jump (`M `).
    expect(d.startsWith('M ')).toBe(true);
    expect(d.split(' M ').length).toBeGreaterThanOrEqual(2);

    // Groups without border-mounted label intersections keep a single plain `<rect>`.
    const plain = exportSvg('group g "Plain" {\n  node a "A"\n}\nstep "S" {\n  focus a\n}\n', {
      animate: false,
    });
    expect(plain).not.toContain('dav-group-border');
  });

  it('keeps a clearly left-connected mounted gateway on the left border of a wide group', () => {
    const dsl = `
      node ext "External Peer" [icon: browser]
      group wide_vpc "Wide Production VPC (10.0.0.0/16)" [color: blue] {
        node igw "Internet Gateway" [icon: gateway, mount: border]
        node a "Stage 1"
        node b "Stage 2"
        node c "Stage 3"
        node d "Stage 4"
      }
      step "Flow" {
        animate ext --> igw : "HTTPS"
        animate igw --> a : "Route"
        animate a --> b : "Next"
        animate b --> c : "Next"
        animate c --> d : "Next"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const vpc = must(layout.groups.wide_vpc, 'wide_vpc');
    const igw = stationRect(must(layout.nodes.igw, 'igw'), 'gateway');
    const igwCx = igw.x + igw.width / 2;
    expect(Math.abs(igwCx - vpc.x)).toBeLessThanOrEqual(1);
  });

  it('supports optional [icon: ...] on groups, collects group icons, and preserves zero drift without icons', () => {
    const NEW_ROLE_ICONS = [
      'gateway',
      'endpoint',
      'nosql',
      'workflow',
      'pipeline',
      'alert',
      'region',
      'network',
      'account',
    ] as const;
    for (const icon of NEW_ROLE_ICONS) {
      expect(ICON_NAMES).toContain(icon);
      expect(ICON_META[icon]).toBeDefined();
      expect(ICON_SHAPES[icon]?.length).toBeGreaterThan(0);
    }

    const withIconDsl = [
      'group cloud "Cloud" [icon: cloud, color: orange] {',
      '  group net "VPC" [icon: NETWORK, color: teal, border: dashed] {',
      '    node wf "Workflow" [icon: workflow]',
      '    node db "NoSQL" [icon: nosql]',
      '  }',
      '}',
      'step "Run" {',
      '  animate wf --> db : "PutItem"',
      '}',
      '',
    ].join('\n');

    const parsed = parse(withIconDsl);
    expect(parsed.diagnostics).toEqual([]);
    expect(parsed.document.groups.find((g) => g.id === 'cloud')?.icon).toBe('cloud');
    expect(parsed.document.groups.find((g) => g.id === 'net')?.icon).toBe('network');

    // Formatting preserves group icon attributes cleanly.
    expect(format('group g "G" [icon: region, color: blue] {\n  node a\n}\nstep "S" {}\n')).toBe(
      'group g "G" [icon: region, color: blue] {\n  node a\n}\nstep "S" {}\n',
    );

    // Unknown icon on group reports unknown-icon with suggestion.
    const bad = parse('group g "G" [icon: netwrk] {\n  node a\n}\nstep "S" {}\n');
    expect(bad.diagnostics.map((d) => d.code)).toEqual(['unknown-icon']);
    expect(bad.diagnostics[0]?.args.suggestion).toBe('network');

    // Autocomplete offers icon names inside `group ... [icon: `.
    const compText = 'group vpc "VPC" [icon: net';
    const comp = computeCompletions(compText, compText.length, true);
    expect(comp?.items.map((i) => i.label)).toContain('network');

    // collectUsedIcons includes icons used solely on groups.
    const used = collectUsedIcons(parsed.document);
    expect(Object.keys(used)).toEqual(
      expect.arrayContaining(['cloud', 'network', 'workflow', 'nosql']),
    );

    // SVG renders .dav-group-icon and shifts .dav-group-label by ZONE_ICON_OFFSET.
    const layout = computeLayout(parsed.document);
    const svg = exportSvg(parsed.document, { animate: false });
    expect(svg).toContain('class="dav-group-icon"');
    const netRect = must(layout.groups.net, 'net');
    const expectedLabelX = netRect.x + ZONE_LABEL_INSET + ZONE_ICON_OFFSET;
    expect(svg).toContain(`x="${expectedLabelX}"`);

    // Narrow group expands to fit icon + label without truncation, and zoneNameArea covers the icon.
    const narrowBase = parse('group g "Production Account" {\n  node a\n}\nstep "S" {}\n').document;
    const narrowIcon = parse(
      'group g "Production Account" [icon: account] {\n  node a\n}\nstep "S" {}\n',
    ).document;
    const baseLayout = computeLayout(narrowBase);
    const iconLayout = computeLayout(narrowIcon);
    expect(must(iconLayout.groups.g, 'icon g').width).toBeGreaterThanOrEqual(
      zoneMinWidth('Production Account', true),
    );
    expect(
      zoneNameArea('Production Account', must(iconLayout.groups.g, 'icon g'), true).width,
    ).toBeGreaterThan(
      zoneNameArea('Production Account', must(baseLayout.groups.g, 'base g'), false).width,
    );

    // Zero drift: groups without `icon` keep identical layout.
    expect(computeLayout(narrowBase)).toEqual(baseLayout);
  });

  it('exports animate group endpoints cleanly across still, still-step, and animated SVG modes', () => {
    const dsl = `
title "Group Endpoint Animation"
node client "Client" [icon: user]
group vpc "Production VPC" [color: blue] {
  node app "Service" [icon: container]
}
group ops "Ops Platform" [color: gray] {
  node logs "Logs" [icon: monitor]
}
step "Traffic and telemetry" {
  animate client --> vpc : "HTTPS" [color: green]
  animate vpc ..> ops : "Flow Logs" [color: purple]
}
`;
    const parsed = parse(dsl);
    expect(parsed.diagnostics).toEqual([]);

    const still = exportSvg(parsed.document, { animate: false });
    expect(still).toContain('class="dav-rail"');
    expect(still).not.toContain('class="dav-flow"');

    const stepStill = exportSvg(parsed.document, { step: 0, animate: false, labels: true });
    expect(stepStill).toContain('class="dav-flow"');
    expect(stepStill).toContain('stroke="var(--dav-c-green)"');
    expect(stepStill).toContain('stroke="var(--dav-c-purple)"');
    expect(stepStill).toContain('HTTPS');
    expect(stepStill).toContain('Flow Logs');

    const animFollow = exportSvg(parsed.document, { camera: 'follow' });
    const animWhole = exportSvg(parsed.document, { camera: 'whole' });
    for (const svg of [animFollow, animWhole]) {
      expect(svg).toContain('<animateTransform');
      expect(svg).toContain('class="dav-packet-dot"');
      expect(svg).toContain('Production VPC');
      expect(svg).toContain('Ops Platform');
    }
  });

  it('keeps rendered width >= zoneMinWidth and reserves wrapped header room with left/right border mounts', () => {
    // Reproduces g2-both.dav: left + right border mounts with no interior nodes previously
    // collapsed the rendered frame below zoneMinWidth (324 -> 212).
    const bothDsl = `
title "G2b"
node user "User" [icon: user]
node ext "Partner API" [icon: api]
group vpc "Production Payment Processing Zone" [color: blue] {
  node igw "Gateway" [icon: gateway, mount: border]
  node nat "NAT" [icon: nat, mount: border]
}
step "s" {
  animate user --> igw : "HTTPS"
  animate igw --> nat : "egress"
  animate nat --> ext : "call"
}
`;
    const bothDoc = parse(bothDsl).document;
    const bothLayout = computeLayout(bothDoc);
    const bothVpc = must(bothLayout.groups.vpc, 'both vpc');
    const bothLabel = must(
      bothDoc.groups.find((g) => g.id === 'vpc'),
      'both vpc group',
    ).label;
    expect(bothVpc.width).toBeGreaterThanOrEqual(zoneMinWidth(bothLabel));
    expect(coveredByMounts(bothDoc, bothLayout)).toEqual([]);

    const igwStation = stationRect(must(bothLayout.nodes.igw, 'igw'), 'gateway');
    const natStation = stationRect(must(bothLayout.nodes.nat, 'nat'), 'nat');
    expect(Math.abs(igwStation.x + igwStation.width / 2 - bothVpc.x)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(natStation.x + natStation.width / 2 - (bothVpc.x + bothVpc.width)),
    ).toBeLessThanOrEqual(1);

    const bothHeader = zoneNameArea(bothLabel, bothVpc);
    expect(rectOverlaps(bothHeader, igwStation)).toBe(false);
    expect(rectOverlaps(bothHeader, natStation)).toBe(false);

    // Reproduces g2-longboth2.dav: left + right border mounts narrowed the rendered frame enough
    // to wrap the header to 2 lines without reserving 2-line headroom, overlapping top-row badges.
    const longBothDsl = `
title "G2a3"
node user "User" [icon: user]
node ext "Partner API" [icon: api]
group vpc "Production Payment Processing Platform Zone in the Tokyo Region West" [color: blue] {
  node igw "Gateway" [icon: gateway, mount: border]
  node api "Order API" [icon: api, badge: "PRIMARY ACTIVE"]
  node nat "NAT" [icon: nat, mount: border]
}
step "s" {
  animate user --> igw : "HTTPS"
  animate igw --> api : "forward"
  animate api --> nat : "egress"
  animate nat --> ext : "call"
}
`;
    const longDoc = parse(longBothDsl).document;
    const longLayout = computeLayout(longDoc);
    const longVpc = must(longLayout.groups.vpc, 'long vpc');
    const longLabel = must(
      longDoc.groups.find((g) => g.id === 'vpc'),
      'long vpc group',
    ).label;
    expect(longVpc.width).toBeGreaterThanOrEqual(zoneMinWidth(longLabel));
    expect(coveredByMounts(longDoc, longLayout)).toEqual([]);

    const longIgw = stationRect(must(longLayout.nodes.igw, 'long igw'), 'gateway');
    const longNat = stationRect(must(longLayout.nodes.nat, 'long nat'), 'nat');
    expect(Math.abs(longIgw.x + longIgw.width / 2 - longVpc.x)).toBeLessThanOrEqual(1);
    expect(
      Math.abs(longNat.x + longNat.width / 2 - (longVpc.x + longVpc.width)),
    ).toBeLessThanOrEqual(1);

    const longHeader = zoneNameArea(longLabel, longVpc);
    const longVpcKids = new Set(longDoc.nodes.filter((n) => n.parentId === 'vpc').map((n) => n.id));
    for (const stepIdx of [null, 0] as const) {
      const view = resolveView(longDoc, longLayout, stepIdx);
      for (const node of view.nodes) {
        if (!longVpcKids.has(node.id)) continue;
        expect(rectOverlaps(longHeader, stationRect(node.rect, node.icon))).toBe(false);
        for (const badge of badgeArea(node)) {
          expect(rectOverlaps(longHeader, badge)).toBe(false);
        }
      }
    }

    // Left-only border mount wrapping title to 2 lines (g2-longleft.dav) and right-only narrow zone.
    const longLeftDsl = `
node user "User" [icon: user]
group vpc "Production Payment Processing Platform Zone Tokyo" [color: blue] {
  node igw "Gateway" [icon: gateway, mount: border]
  node api "Order API" [icon: api, badge: "ACTIVE"]
}
step "s" {
  animate user --> igw : "HTTPS"
  animate igw --> api : "forward"
}
`;
    const leftDoc = parse(longLeftDsl).document;
    const leftLayout = computeLayout(leftDoc);
    const leftVpc = must(leftLayout.groups.vpc, 'left vpc');
    const leftLabel = must(
      leftDoc.groups.find((g) => g.id === 'vpc'),
      'left vpc group',
    ).label;
    expect(leftVpc.width).toBeGreaterThanOrEqual(zoneMinWidth(leftLabel));
    const leftHeader = zoneNameArea(leftLabel, leftVpc);
    const leftVpcKids = new Set(leftDoc.nodes.filter((n) => n.parentId === 'vpc').map((n) => n.id));
    for (const node of resolveView(leftDoc, leftLayout, 0).nodes) {
      if (!leftVpcKids.has(node.id)) continue;
      expect(rectOverlaps(leftHeader, stationRect(node.rect, node.icon))).toBe(false);
      for (const badge of badgeArea(node)) {
        expect(rectOverlaps(leftHeader, badge)).toBe(false);
      }
    }

    const rightOnlyDsl = `
node ext "Partner API" [icon: api]
group vpc "Production Payment Processing Zone" [color: blue] {
  node api "Order API" [icon: api, badge: "ACTIVE"]
  node nat "NAT" [icon: nat, mount: border]
}
step "s" {
  animate api --> nat : "egress"
  animate nat --> ext : "call"
}
`;
    const rightDoc = parse(rightOnlyDsl).document;
    const rightLayout = computeLayout(rightDoc);
    const rightVpc = must(rightLayout.groups.vpc, 'right vpc');
    const rightLabel = must(
      rightDoc.groups.find((g) => g.id === 'vpc'),
      'right vpc group',
    ).label;
    expect(rightVpc.width).toBeGreaterThanOrEqual(zoneMinWidth(rightLabel));
    const rightNat = stationRect(must(rightLayout.nodes.nat, 'right nat'), 'nat');
    expect(
      Math.abs(rightNat.x + rightNat.width / 2 - (rightVpc.x + rightVpc.width)),
    ).toBeLessThanOrEqual(1);
    expect(coveredByMounts(rightDoc, rightLayout)).toEqual([]);
    const rightHeader = zoneNameArea(rightLabel, rightVpc);
    const rightVpcKids = new Set(
      rightDoc.nodes.filter((n) => n.parentId === 'vpc').map((n) => n.id),
    );
    for (const node of resolveView(rightDoc, rightLayout, 0).nodes) {
      if (!rightVpcKids.has(node.id)) continue;
      expect(rectOverlaps(rightHeader, stationRect(node.rect, node.icon))).toBe(false);
      for (const badge of badgeArea(node)) {
        expect(rectOverlaps(rightHeader, badge)).toBe(false);
      }
    }
  });

  it('repairs top and bottom border pins onto the rendered edge, clear of corners and header names', () => {
    const assertAllBorderPinsValid = (dsl: string, label: string): Map<string, Set<string>> => {
      const doc = parse(dsl).document;
      const layout = computeLayout(doc);
      const sidesByGroup = new Map<string, Set<string>>();
      for (const gDecl of doc.groups) {
        const pins = doc.nodes.filter((n) => n.mount === 'border' && n.parentId === gDecl.id);
        if (pins.length === 0) continue;
        const g = must(layout.groups[gDecl.id], `${label} group ${gDecl.id}`);
        const nameEnd = zoneNeededWidth(gDecl.label, gDecl.icon !== undefined) - 12;
        const sides = new Set<string>();
        for (const n of pins) {
          const rr = must(layout.nodes[n.id], `${label} ${n.id}`);
          const cx = rr.x + NW / 2;
          const cy = rr.y + CY;
          const onL = Math.abs(cx - g.x) <= 0.5;
          const onR = Math.abs(cx - (g.x + g.width)) <= 0.5;
          const onT = Math.abs(cy - g.y) <= 0.5;
          const onB = Math.abs(cy - (g.y + g.height)) <= 0.5;
          const corner = (onL || onR) && (onT || onB);
          expect(corner, `${label} ${n.id} must not sit on a corner`).toBe(false);
          const side = onL ? 'L' : onR ? 'R' : onT ? 'T' : onB ? 'B' : '?';
          expect(side, `${label} ${n.id} must sit on a group border`).not.toBe('?');
          sides.add(side);
          if (side === 'T' || side === 'B') {
            expect(cx, `${label} ${n.id}@${side} >= left`).toBeGreaterThanOrEqual(g.x);
            expect(cx, `${label} ${n.id}@${side} <= right`).toBeLessThanOrEqual(g.x + g.width);
            expect(cx - g.x, `${label} ${n.id}@${side} left corner`).toBeGreaterThanOrEqual(
              PIN_CORNER - 0.5,
            );
            expect(
              g.x + g.width - cx,
              `${label} ${n.id}@${side} right corner`,
            ).toBeGreaterThanOrEqual(PIN_CORNER - 0.5);
            if (side === 'T') {
              expect(cx - g.x, `${label} ${n.id}@T clears header name`).toBeGreaterThanOrEqual(
                nameEnd + PIN_CLEAR - 0.5,
              );
            }
          } else {
            expect(cy, `${label} ${n.id}@${side} >= top`).toBeGreaterThanOrEqual(g.y);
            expect(cy, `${label} ${n.id}@${side} <= bottom`).toBeLessThanOrEqual(g.y + g.height);
          }
        }
        sidesByGroup.set(gDecl.id, sides);
      }
      return sidesByGroup;
    };

    const repros: ReadonlyArray<readonly [string, string]> = [
      [
        'pf-209',
        `title "pins fuzz 209"

node e0 "Ext 0" [icon: cache]
node e1 "Ext 1" [icon: server]
group g "A service zone with a rather long name for its header" {
  node p0 "Pin 0" [icon: gateway, mount: border]
  node p1 "Pin 1" [icon: gateway, mount: border]
  node p2 "Pin 2" [icon: gateway, mount: border]
  node p3 "Pin 3" [icon: gateway, mount: border]
  node c0 "Core 0" [icon: database]
  node c1 "Core 1" [icon: queue]
  node c2 "Core 2" [icon: api]
  node c3 "Core 3" [icon: database]
  node c4 "Core 4" [icon: storage]
}
step "Flow" {
  animate p0 --> e1
  animate p0 --> c0
  animate e0 --> p0
  animate p1 --> e0
  animate p1 --> c1
  animate p2 --> e1
  animate c2 --> p2
  animate p2 --> c4
  animate e0 --> p2
  animate p3 --> e0
  animate c3 --> p3
  animate c4 --> p3
  animate p3 --> c2
  animate c2 --> c3
  animate c3 --> c4
}
`,
      ],
      [
        'pf-272',
        `title "pins fuzz 272"

node e0 "Ext 0" [icon: queue]
node e1 "Ext 1" [icon: database]
group g "Service" {
  node p0 "Pin 0" [icon: gateway, mount: border]
  node p1 "Pin 1" [icon: gateway, mount: border]
  node p2 "Pin 2" [icon: gateway, mount: border]
  node p3 "Pin 3" [icon: gateway, mount: border]
  node c0 "Core 0" [icon: database]
  node c1 "Core 1" [icon: storage]
  node c2 "Core 2" [icon: database]
}
step "Flow" {
  animate p0 --> e0
  animate p0 --> c0
  animate p0 --> c2
  animate p1 --> e1
  animate p1 --> c1
  animate p2 --> e1
  animate p2 --> c1
  animate p3 --> e1
  animate p3 --> c1
  animate e0 <-> p3
  animate e0 --> c2
}
`,
      ],
      [
        'pf-13',
        `title "pins fuzz 13"

node e0 "Ext 0" [icon: server]
node e1 "Ext 1" [icon: server]
node e2 "Ext 2" [icon: server]
group g "A service zone with a rather long name for its header" {
  node p0 "Pin 0" [icon: gateway, mount: border]
  node p1 "Pin 1" [icon: gateway, mount: border]
  node p2 "Pin 2" [icon: gateway, mount: border]
  node c0 "Core 0" [icon: cache]
  node c1 "Core 1" [icon: function]
}
step "Flow" {
  animate p0 --> e2
  animate p0 --> c0
  animate p0 --> c1
  animate e1 --> p0
  animate p1 --> e1
  animate c0 --> p1
  animate e0 --> p2
  animate p2 --> c1
  animate c0 --> c1
  animate e1 --> c1
  animate e2 --> c1
  animate e0 --> e1
  animate e1 --> e2
}
`,
      ],
      [
        'pf-51',
        `title "pins fuzz 51"

node e0 "Ext 0" [icon: cache]
node e1 "Ext 1" [icon: cache]
group g "A service zone with a rather long name for its header" {
  node p0 "Pin 0" [icon: gateway, mount: border]
  node p1 "Pin 1" [icon: gateway, mount: border]
  node c0 "Core 0" [icon: queue]
  node c1 "Core 1" [icon: cache]
  node c2 "Core 2" [icon: storage]
}
step "Flow" {
  animate e1 --> p0
  animate p0 --> c1
  animate p0 --> c0
  animate p0 --> c2
  animate p1 --> e1
  animate c0 --> p1
  animate p1 --> c1
  animate c0 --> c1
  animate c1 --> c2
  animate e0 --> e1
}
`,
      ],
      [
        // The zone with the defect is in a separate part, laid out below the main piece, which has
        // none: only that part is repaired.
        'parts3',
        `title "parts 3: a defect only in a part, the main piece without one"

node a3 "A3" [icon: users]
group m0 "Main" {
  node a1 "A1" [icon: server]
  node a2 "A2" [icon: database]
}
node e0 "Ext 0" [icon: cache]
node e1 "Ext 1" [icon: server]
group g "A service zone with a rather long name for its header" {
  node p0 "Pin 0" [icon: gateway, mount: border]
  node p1 "Pin 1" [icon: gateway, mount: border]
  node p2 "Pin 2" [icon: gateway, mount: border]
  node p3 "Pin 3" [icon: gateway, mount: border]
  node c0 "Core 0" [icon: database]
  node c1 "Core 1" [icon: queue]
  node c2 "Core 2" [icon: api]
  node c3 "Core 3" [icon: database]
  node c4 "Core 4" [icon: storage]
}
step "Flow" {
  animate a3 --> a1
  animate a1 --> a2
  animate p0 --> e1
  animate p0 --> c0
  animate e0 --> p0
  animate p1 --> e0
  animate p1 --> c1
  animate c2 --> p2
  animate p2 --> c4
  animate e0 --> p2
  animate p3 --> e0
  animate c3 --> p3
  animate c4 --> p3
  animate p3 --> c2
  animate c2 --> c3
  animate c3 --> c4
}
`,
      ],
    ];

    for (const [name, dsl] of repros) {
      const sides = must(assertAllBorderPinsValid(dsl, name).get('g'), `${name} sides`);
      expect(
        (sides.has('T') || sides.has('B')) && (sides.has('L') || sides.has('R')),
        `${name} exercises both horizontal and vertical border pins`,
      ).toBe(true);
    }

    // Regression guards: diagrams without a pin defect keep the places they had at c0c30c2, which
    // the repair must not change (no over-constraining multi-pin sides as in p-180, no candidate
    // flip as in p-58 and p-2575). Those places were found without the rule of the arrows (`ahead`).
    // In p-58, drawn alike as two groups written `like`, the nodes on the borders keep their places;
    // since pictures are compared by what they ask of the reader, e2 and the nodes inside stand in
    // the picture with fewer crossings.
    const p180 = `title "r1-4 pins 180"

node e0 "Ext 0" [icon: function]
node e1 "Ext 1" [icon: server]
node e2 "Ext 2" [icon: database]
group g "A service zone with a rather long name for its header" {
  node gp0 "Pin g0" [icon: gateway, mount: border]
  node gp1 "Pin g1" [icon: gateway, mount: border]
  node gp2 "Pin g2" [icon: gateway, mount: border]
  node gc0 "Core g0" [icon: server]
  node gc1 "Core g1" [icon: cache]
  node gc2 "Core g2" [icon: function]
  node gc3 "Core g3" [icon: function]
}
step "Flow" {
  animate e1 --> gp0
  animate gp0 --> gc0
  animate gp1 --> e0
  animate gc3 --> gp1
  animate gp1 --> gc1
  animate gp1 --> gc0
  animate e1 --> gp2
  animate gp2 --> gc2
  animate gp2 --> gc3
  animate gc0 --> gc1
  animate gc1 --> gc2
  animate gc2 --> gc3
  animate e0 --> gc3
  animate e2 --> gc0
  animate e1 --> e2
}
`;
    expect(computeFlowLayout(parse(p180).document, { ahead: 0 })).toEqual({
      nodes: {
        e2: { x: 40, y: 326, width: 176, height: 118 },
        e1: { x: 40, y: 488, width: 176, height: 118 },
        e0: { x: 731, y: 40, width: 176, height: 118 },
        gc3: { x: 709, y: 356, width: 176, height: 118 },
        gc2: { x: 1345, y: 356, width: 176, height: 118 },
        gc1: { x: 1133, y: 356, width: 176, height: 118 },
        gc0: { x: 921, y: 356, width: 176, height: 118 },
        gp2: { x: 264, y: 488, width: 176, height: 118 },
        gp1: { x: 731, y: 224, width: 176, height: 118 },
        gp0: { x: 264, y: 356, width: 176, height: 118 },
      },
      groups: { g: { x: 352, y: 274, width: 1185, height: 348 } },
    });

    const p58 = `title "r1-4 pins 58"

node e0 "Ext 0" [icon: storage]
node e1 "Ext 1" [icon: queue]
node e2 "Ext 2" [icon: monitor]
node e3 "Ext 3" [icon: monitor]
group g "Service" {
  node gp0 "Pin g0" [icon: gateway, mount: border]
  node gp1 "Pin g1" [icon: gateway, mount: border]
  node gp2 "Pin g2" [icon: gateway, mount: border]
  node gp3 "Pin g3" [icon: gateway, mount: border]
  node gc0 "Core g0" [icon: storage]
  node gc1 "Core g1" [icon: database]
}
group h like g "Service" {
  node hp0 "Pin h0" [icon: gateway, mount: border]
  node hp1 "Pin h1" [icon: gateway, mount: border]
  node hp2 "Pin h2" [icon: gateway, mount: border]
  node hp3 "Pin h3" [icon: gateway, mount: border]
  node hc0 "Core h0" [icon: storage]
  node hc1 "Core h1" [icon: database]
}
step "Flow" {
  animate gp0 --> e2
  animate gp0 --> gc1
  animate gp0 --> gc0
  animate e3 --> gp0
  animate gp1 --> e3
  animate gc1 --> gp1
  animate gc0 --> gp1
  animate e1 --> gp1
  animate gp2 --> e0
  animate gp2 --> gc1
  animate e3 --> gp2
  animate gp3 --> e3
  animate gp3 --> gc0
  animate gp3 --> gc1
  animate hp0 --> e2
  animate hp0 --> hc1
  animate hp0 --> hc0
  animate e3 --> hp0
  animate hp1 --> e3
  animate hc1 --> hp1
  animate hc0 --> hp1
  animate e1 --> hp1
  animate hp2 --> e0
  animate hp2 --> hc1
  animate e3 --> hp2
  animate hp3 --> e3
  animate hp3 --> hc0
  animate hp3 --> hc1
  animate e0 --> gc1
  animate e1 --> gc1
  animate e2 --> gc0
  animate e3 --> gc1
  animate e0 --> e1
  animate e1 --> e2
}
`;
    expect(computeFlowLayout(parse(p58).document, { ahead: 0 })).toEqual({
      nodes: {
        // 12 crossings and 41 bends drawn; 18 and 44 before pictures were compared by `readingCost`.
        e3: { x: 345, y: 654, width: 176, height: 118 },
        e2: { x: 448, y: 40, width: 176, height: 118 },
        e1: { x: 40, y: 356, width: 176, height: 118 },
        e0: { x: 660, y: 40, width: 176, height: 118 },
        hc1: { x: 660, y: 1102, width: 176, height: 118 },
        hc0: { x: 557, y: 970, width: 176, height: 118 },
        hp3: { x: 345, y: 1102, width: 176, height: 118 },
        hp2: { x: 660, y: 838, width: 176, height: 118 },
        hp1: { x: 345, y: 970, width: 176, height: 118 },
        hp0: { x: 448, y: 838, width: 176, height: 118 },
        gc1: { x: 660, y: 488, width: 176, height: 118 },
        gc0: { x: 557, y: 356, width: 176, height: 118 },
        gp3: { x: 345, y: 488, width: 176, height: 118 },
        gp2: { x: 660, y: 224, width: 176, height: 118 },
        gp1: { x: 345, y: 356, width: 176, height: 118 },
        gp0: { x: 448, y: 224, width: 176, height: 118 },
      },
      groups: {
        h: { x: 433, y: 888, width: 419, height: 348 },
        g: { x: 433, y: 274, width: 419, height: 348 },
      },
    });

    const p2575 = `title "r1-4 pins 2575"

node e0 "Ext 0" [icon: storage]
node e1 "Ext 1" [icon: queue]
node e2 "Ext 2" [icon: cache]
node e3 "Ext 3" [icon: server]
group g "A service zone with a rather long name for its header" [icon: cloud] {
  node gp0 "Pin g0" [icon: gateway, mount: border]
  node gp1 "Pin g1" [icon: gateway, mount: border]
  node gp2 "Pin g2" [icon: gateway, mount: border]
  node gp3 "Pin g3" [icon: gateway, mount: border]
  node gp4 "Pin g4" [icon: gateway, mount: border]
  node gc0 "Core g0" [icon: function]
}
step "Flow" {
  animate gp0 --> e1
  animate gp0 --> gc0
  animate e0 --> gp0
  animate gp1 --> e3
  animate gp1 --> gc0
  animate e0 --> gp2
  animate gp2 --> gc0
  animate gp3 --> e0
  animate gc0 --> gp3
  animate gp4 --> e2
  animate gp4 --> gc0
}
`;
    expect(computeFlowLayout(parse(p2575).document, { ahead: 0 })).toEqual({
      nodes: {
        // No crossing drawn; one before lines back were judged round the boxes in their way.
        e3: { x: 1224, y: 654, width: 176, height: 118 },
        e2: { x: 1224, y: 40, width: 176, height: 118 },
        e1: { x: 567, y: 654, width: 176, height: 118 },
        e0: { x: 523, y: 40, width: 176, height: 118 },
        gc0: { x: 1224, y: 356, width: 176, height: 118 },
        gp4: { x: 1224, y: 224, width: 176, height: 118 },
        gp3: { x: 1012, y: 224, width: 176, height: 118 },
        gp2: { x: 523, y: 356, width: 176, height: 118 },
        gp1: { x: 1224, y: 488, width: 176, height: 118 },
        gp0: { x: 567, y: 488, width: 176, height: 118 },
      },
      groups: {
        g: { x: 611, y: 274, width: 805, height: 264 },
      },
    });

    // Deterministic multi-kind fuzz (single, nested, two groups, like twins, subgroup) confirming
    // 0 defects remaining and 0 drift on defect-free solves.
    const rng = (seed: number): (() => number) => {
      let a = seed >>> 0;
      return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    const icons = ['server', 'database', 'cache', 'queue', 'function', 'api', 'monitor', 'storage'];
    const longHeader = 'A service zone with a rather long name for its header';
    const makeMultiKind = (seed: number): string => {
      const r = rng(seed * 7919 + 13);
      const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)] as T;
      const kind = seed % 5;
      const nExt = 2 + Math.floor(r() * 3);
      const out: string[] = [`title "pins fuzz ${seed}"`, ''];
      for (let i = 0; i < nExt; i++) out.push(`node e${i} "Ext ${i}" [icon: ${pick(icons)}]`);
      const edges: Array<[string, string]> = [];
      const seen = new Set<string>();
      const edge = (a: string, b: string) => {
        if (a === b || seen.has(`${a}>${b}`) || seen.has(`${b}>${a}`)) return;
        seen.add(`${a}>${b}`);
        edges.push([a, b]);
      };
      const header = (id: string): string => {
        const lk = Math.floor(r() * 4);
        const label = lk === 0 ? 'Service' : lk === 1 ? longHeader : lk === 2 ? '' : longHeader;
        return `group ${id} "${label}"${lk === 3 ? ' [icon: cloud]' : ''} {`;
      };
      const body = (g: string, nPin: number, nCore: number, indent: string, sub: boolean): void => {
        for (let i = 0; i < nPin; i++)
          out.push(`${indent}node ${g}p${i} "Pin ${g}${i}" [icon: gateway, mount: border]`);
        for (let i = 0; i < nCore; i++)
          out.push(`${indent}node ${g}c${i} "Core ${g}${i}" [icon: ${pick(icons)}]`);
        if (sub) {
          out.push(`${indent}group ${g}s "Inner" {`);
          out.push(`${indent}  node ${g}s0 "Inner 0" [icon: database]`);
          out.push(`${indent}  node ${g}s1 "Inner 1" [icon: cache]`);
          out.push(`${indent}}`);
        }
        for (let i = 0; i < nPin; i++) {
          const p = `${g}p${i}`;
          const e = `e${Math.floor(r() * nExt)}`;
          if (r() < 0.5) edge(e, p);
          else edge(p, e);
          const k = 1 + Math.floor(r() * 3);
          for (let j = 0; j < k; j++) {
            const c =
              sub && r() < 0.3 ? `${g}s${Math.floor(r() * 2)}` : `${g}c${Math.floor(r() * nCore)}`;
            if (r() < 0.6) edge(p, c);
            else edge(c, p);
          }
          if (r() < 0.3) edge(`e${Math.floor(r() * nExt)}`, p);
          if (r() < 0.2) edge(p, `${g}p${Math.floor(r() * nPin)}`);
        }
        for (let i = 0; i + 1 < nCore; i++) if (r() < 0.6) edge(`${g}c${i}`, `${g}c${i + 1}`);
      };
      const nPin = 2 + Math.floor(r() * 5);
      const nCore = 1 + Math.floor(r() * 5);
      if (kind === 0 || kind === 4) {
        out.push(header('g'));
        body('g', nPin, nCore, '  ', kind === 4);
        out.push('}');
      } else if (kind === 1) {
        out.push('group o "Outer" {');
        out.push('  node oc0 "Outer 0" [icon: server]');
        out.push(`  ${header('g')}`);
        body('g', nPin, nCore, '    ', false);
        out.push('  }');
        out.push('}');
        edge('oc0', 'gc0');
        edge('e0', 'oc0');
      } else if (kind === 2) {
        out.push(header('g'));
        body('g', nPin, nCore, '  ', false);
        out.push('}');
        out.push(header('h'));
        body('h', 2 + Math.floor(r() * 4), 1 + Math.floor(r() * 3), '  ', false);
        out.push('}');
        edge('gc0', 'hc0');
        if (r() < 0.5) edge('gp0', 'hp0');
      } else {
        out.push(header('g'));
        body('g', nPin, nCore, '  ', false);
        out.push('}');
        const start = out.findIndex((l) => l.startsWith('group g '));
        const twin = out
          .slice(start + 1)
          .map((l) => l.replace(/\bg(p|c)(\d)/g, 'h$1$2').replace(/"(Pin|Core) g/g, '"$1 h'));
        const head = (out[start] as string).replace('group g ', 'group h like g ');
        out.push(head, ...twin.slice(0, -1), '}');
        const extra: Array<[string, string]> = [];
        for (const [a, b] of edges) {
          const ha = a.replace(/^g(p|c)/, 'h$1');
          const hb = b.replace(/^g(p|c)/, 'h$1');
          if (ha !== a || hb !== b) extra.push([ha, hb]);
        }
        for (const [a, b] of extra) edge(a, b);
      }
      for (let i = 0; i < nExt; i++) if (r() < 0.3) edge(`e${i}`, `gc${Math.floor(r() * nCore)}`);
      for (let i = 0; i + 1 < nExt; i++) if (r() < 0.3) edge(`e${i}`, `e${i + 1}`);
      out.push('step "Flow" {');
      for (const [a, b] of edges) out.push(`  animate ${a} --> ${b}`);
      out.push('}', '');
      return out.join('\n');
    };

    let mixedCount = 0;
    let defectFreeChecked = 0;
    let repairedCount = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const dsl = makeMultiKind(seed);
      const sidesMap = assertAllBorderPinsValid(dsl, `r1-seed-${seed}`);
      for (const sides of sidesMap.values()) {
        if ((sides.has('T') || sides.has('B')) && (sides.has('L') || sides.has('R'))) {
          mixedCount++;
          break;
        }
      }
      // Verify finish(true) is a strict no-op on every defect-free arrangement.
      const doc = parse(dsl).document;
      const prm = { ...DEFAULT_FLOW_PARAMS };
      const eng = new Engine(buildModel(doc, prm), prm);
      eng.arrangeAll();
      eng.improveAll();
      const raw = eng.finish(false);
      const repaired = eng.finish(true);
      if (!eng.hasPinDefect(raw)) {
        defectFreeChecked++;
        expect(repaired, `seed-${seed} defect-free drift`).toEqual(raw);
      } else {
        repairedCount++;
        expect(eng.hasPinDefect(repaired), `seed-${seed} repaired defect`).toBe(false);
      }
    }
    expect(mixedCount).toBeGreaterThan(0);
    expect(defectFreeChecked).toBeGreaterThan(0);
    expect(repairedCount).toBeGreaterThan(0);
    // some 70 diagrams laid out, most of them with lines back, each then tried a second way
  }, 15_000);
});
