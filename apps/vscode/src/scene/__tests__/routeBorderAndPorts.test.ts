import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, rectOverlaps, stationRect } from '../../layout';
import { edgeLabelArea, nodeBody } from '../areas';
import { calloutRect, computePacketCalloutBox } from '../callout';
import { wholeDiagramFrame } from '../framing';
import { type Point, type Route, segmentIntersectsRect } from '../geometry';
import { resolveView } from '../resolve';
import { type RouteEdge, type RouteGroup, type RouteNode, routeEdges } from '../route';
import { textCuts } from '../textCuts';
import { LARGE_DIAGRAMS } from './helpers';

const makeNode = (cx: number, cy: number, areaWidth = 96): RouteNode => ({
  station: { x: cx - 22, y: cy - 22, width: 44, height: 44 },
  area: { x: cx - areaWidth / 2, y: cy - 22, width: areaWidth, height: 84 },
  badge: { x: cx - areaWidth / 2, y: cy - 55, width: areaWidth, height: 20 },
});

const makeEdge = (id: string, from: number, to: number, home: number[] = []): RouteEdge => ({
  id,
  from,
  to,
  home: new Set(home),
});

function must<T>(value: T | undefined, label: string): T {
  expect(value, label).toBeDefined();
  if (value === undefined) throw new Error(`Missing ${label}`);
  return value;
}

describe('routing border clearance, port spacing, framing, and dimmed callout avoidance', () => {
  it('avoids running routed segments parallel within < 5px of nested group borders', () => {
    const dsl = `
      title "Nested Border Clearance"
      group outer "Outer Account" {
        group mid_a "Zone A" {
          group sub_a1 "Subnet A1 (10.0.1.0/24)" {
            node a1 "Service A1" [icon: server]
          }
          group sub_a2 "Subnet A2 (10.0.2.0/24)" {
            node a2 "Service A2" [icon: server]
          }
        }
        group mid_b "Zone B" {
          group sub_b1 "Subnet B1 (10.0.3.0/24)" {
            node b1 "Database B1" [icon: database]
          }
          group sub_b2 "Subnet B2 (10.0.4.0/24)" {
            node b2 "Database B2" [icon: database]
          }
        }
      }
      step "Cross-zone traffic" {
        animate a1 --> b1 : "Primary"
        animate a1 --> b2 : "Secondary"
        animate a2 --> b1 : "Failover"
        animate a2 --> b2 : "Replica"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null);

    let borderHugs = 0;
    for (const e of view.edges) {
      if (!('points' in e.path)) continue;
      const pts = e.path.points;
      const fromNode = must(
        view.nodes.find((n) => n.id === e.from),
        e.from,
      );
      const toNode = must(
        view.nodes.find((n) => n.id === e.to),
        e.to,
      );
      const fc = stationRect(fromNode.rect, fromNode.icon);
      const tc = stationRect(toNode.rect, toNode.icon);
      const fcy = fc.y + fc.height / 2;
      const tcy = tc.y + tc.height / 2;
      const fcx = fc.x + fc.width / 2;
      const tcx = tc.x + tc.width / 2;

      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        if (!a || !b) continue;
        const horiz = Math.abs(a.y - b.y) < 0.5;
        const vert = Math.abs(a.x - b.x) < 0.5;
        for (const g of view.groups) {
          const r = g.rect;
          if (horiz) {
            if (Math.abs(a.y - fcy) < 1 || Math.abs(a.y - tcy) < 1) continue;
            const ov =
              Math.min(Math.max(a.x, b.x), r.x + r.width) - Math.max(Math.min(a.x, b.x), r.x);
            if (ov >= 20 && (Math.abs(a.y - r.y) < 5 || Math.abs(a.y - (r.y + r.height)) < 5)) {
              borderHugs++;
            }
          } else if (vert) {
            if (Math.abs(a.x - fcx) < 1 || Math.abs(a.x - tcx) < 1) continue;
            const ov =
              Math.min(Math.max(a.y, b.y), r.y + r.height) - Math.max(Math.min(a.y, b.y), r.y);
            if (ov >= 20 && (Math.abs(a.x - r.x) < 5 || Math.abs(a.x - (r.x + r.width)) < 5)) {
              borderHugs++;
            }
          }
        }
      }
    }

    expect(borderHugs).toBe(0);
  });

  it('keeps spread bundles outside parallel group borders and spaces crowded arrowheads apart', () => {
    // 3 sources entering the left side of target node 3 (walls above and below node 3 funnel
    // all 3 arrivals onto the left face so arrowhead spacing is exercised directly).
    const nodes: RouteNode[] = [
      makeNode(100, 100),
      makeNode(100, 260),
      makeNode(100, 420),
      makeNode(500, 260),
    ];
    const groups: RouteGroup[] = [{ rect: { x: 250, y: 40, width: 140, height: 460 }, depth: 0 }];
    const walls = [
      { x: 460, y: 120, width: 100, height: 80 },
      { x: 460, y: 340, width: 100, height: 80 },
    ];
    const edges = [makeEdge('e0', 0, 3, [0]), makeEdge('e1', 1, 3, [0]), makeEdge('e2', 2, 3, [0])];
    const rails = routeEdges(nodes, groups, walls, edges);

    // Collect arrival y-coordinates on the left side of node 3.
    const leftArrivals = [...rails.values()]
      .flatMap((r) => {
        const last = r.points[r.points.length - 1];
        const prev = r.points[r.points.length - 2];
        return last && prev && Math.abs(last.y - prev.y) < 0.5 && prev.x < last.x ? [last.y] : [];
      })
      .sort((a, b) => a - b);

    expect(leftArrivals.length).toBe(3);
    for (let i = 1; i < leftArrivals.length; i++) {
      expect(
        must(leftArrivals[i], 'y') - must(leftArrivals[i - 1], 'prev y'),
      ).toBeGreaterThanOrEqual(8.5);
    }

    // 4 rails leaving the bottom of node 0 into 4 targets below (walls block left/right/top
    // departures so all 4 exit the bottom face and exercise the wider bottom port span >= 9.5px).
    const fanNodes: RouteNode[] = [
      makeNode(400, 100),
      makeNode(160, 400),
      makeNode(320, 400),
      makeNode(480, 400),
      makeNode(640, 400),
    ];
    const fanWalls = [
      { x: 260, y: 20, width: 70, height: 150 },
      { x: 470, y: 20, width: 70, height: 150 },
      { x: 330, y: 20, width: 140, height: 40 },
    ];
    const fanEdges = [
      makeEdge('b1', 0, 1),
      makeEdge('b2', 0, 2),
      makeEdge('b3', 0, 3),
      makeEdge('b4', 0, 4),
    ];
    const fanRails = routeEdges(fanNodes, [], fanWalls, fanEdges);
    const bottomDepartures = [...fanRails.values()]
      .flatMap((r) => {
        const p0 = r.points[0];
        const p1 = r.points[1];
        return p0 && p1 && Math.abs(p0.x - p1.x) < 0.5 && p1.y > p0.y ? [p0.x] : [];
      })
      .sort((a, b) => a - b);

    expect(bottomDepartures.length).toBe(4);
    for (let i = 1; i < bottomDepartures.length; i++) {
      expect(
        must(bottomDepartures[i], 'x') - must(bottomDepartures[i - 1], 'prev x'),
      ).toBeGreaterThanOrEqual(9.5);
    }
  });

  it('distributes high-degree hub fan-out across multiple sides once a face fills up', () => {
    const hub = makeNode(120, 420);
    const targets = Array.from({ length: 7 }, (_, i) => makeNode(520, 60 + i * 120));
    const nodes = [hub, ...targets];
    const edges = targets.map((_, i) => makeEdge(`e${i}`, 0, i + 1));
    const rails = routeEdges(nodes, [], [], edges);

    const sidesUsed = new Map<string, number>();
    for (const r of rails.values()) {
      const a = r.points[0];
      const b = r.points[1];
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const side = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U';
      sidesUsed.set(side, (sidesUsed.get(side) ?? 0) + 1);
    }

    expect(sidesUsed.size).toBeGreaterThanOrEqual(2);
    expect(Math.max(...sidesUsed.values())).toBeLessThanOrEqual(5);
  });

  it('does not squeeze the siblings of a trunk onto a face where rails of the other direction keep them apart', () => {
    // The broker of `04-event-bus` sends rails out to its right and takes rails in there. The
    // rails out cannot all lie on one track with rails in between them. Counted as riders of
    // one trunk, they once filled that face with five tracks 4.5 units apart.
    const dsl = must(
      LARGE_DIAGRAMS.find(([id]) => id === '04-event-bus.dav'),
      'the 04-event-bus fixture',
    )[1];
    const doc = parse(dsl).document;
    const view = resolveView(doc, computeLayout(doc), null);
    const faces = new Map<string, Set<number>>();
    for (const e of view.edges) {
      if (!('points' in e.path)) continue;
      const points = e.path.points;
      const ends: Array<[string, Point | undefined, Point | undefined]> = [
        [e.from, points[0], points[1]],
        [e.to, points.at(-1), points.at(-2)],
      ];
      for (const [id, at, next] of ends) {
        if (id !== 'broker' || !at || !next) continue;
        const level = Math.abs(next.x - at.x) > Math.abs(next.y - at.y);
        const face = level ? (next.x > at.x ? 'right' : 'left') : next.y > at.y ? 'bottom' : 'top';
        const tracks = faces.get(face) ?? new Set<number>();
        tracks.add(Math.round((level ? at.y : at.x) * 10) / 10);
        faces.set(face, tracks);
      }
    }
    expect(faces.size).toBeGreaterThan(0);
    // The broker has a loop at its top right corner: beside a loop the rails of a face keep to one half
    // of it, above and on the right.
    expect(view.edges.some((e) => e.from === 'broker' && e.to === 'broker')).toBe(true);
    for (const [face, tracks] of faces) {
      const apart = face === 'top' || face === 'right' ? 6 : 7;
      const sorted = [...tracks].sort((a, b) => a - b);
      for (let i = 1; i < sorted.length; i++) {
        expect(
          (sorted[i] as number) - (sorted[i - 1] as number),
          `tracks on the ${face} face of the broker`,
        ).toBeGreaterThanOrEqual(apart - 0.01);
      }
    }
  });

  it('reports zero text cuts for long subnet CIDR group labels and 2-line node labels', () => {
    const dsl = `
      title "Long Cloud Labels"
      group vpc "Production VPC (10.0.0.0/16)" {
        group pub "Public Subnet A (10.0.1.0/24)" {
          node alb "Application Load Balancer" [icon: lb, sub: "HTTPS :443"]
        }
        group priv "Private App Subnet A (10.0.11.0/24)" {
          node tgw "AWS Transit Gateway" [icon: router, sub: "Hub Router"]
        }
      }
      step "Route" {
        animate alb --> tgw : "Forward"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    expect(textCuts(doc, layout)).toEqual([]);
  });

  it('omits extra speech-bubble headroom in overview framing while keeping badges and rails inside', () => {
    const dsl = `
      title "Tight Overview Framing"
      node a "Ingress" [icon: client]
      node b "Backend" [icon: server]
      step "Request" {
        animate a --> b : "GET /"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const overview = resolveView(doc, layout, null);
    const frame = wholeDiagramFrame(layout, overview).rect;
    const minContentY = Math.min(...Object.values(layout.nodes).map((r) => r.y));

    // Top margin should be SCENE_PADDING (48), not SCENE_PADDING + BUBBLE_HEADROOM (124).
    expect(minContentY - frame.y).toBeLessThan(64);
    expect(minContentY - frame.y).toBeGreaterThanOrEqual(48 - 1e-6);
  });

  it('avoids placing a step callout over a dimmed node when free space exists on the other side of the rail', () => {
    const dsl = `
      title "Dimmed Node Avoidance"
      node src "Client" [icon: client]
      node dst "Target" [icon: server]
      node bystander "Customer Gateway" [icon: router]
      step "Background link" {
        static src --> bystander : "Backup"
        static bystander --> dst : "Backup"
      }
      step "Primary call" {
        focus src, dst
        animate src --> dst : "Direct HTTPS" [desc: "Routes directly from Client to Target without covering the dimmed bystander node"]
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    // Position `bystander` directly above the midpoint of `src -> dst` so a naive callout above the rail would cover it.
    const srcR = must(layout.nodes.src, 'src');
    const dstR = must(layout.nodes.dst, 'dst');
    layout.nodes.bystander = {
      x: (srcR.x + dstR.x) / 2,
      y: Math.min(srcR.y, dstR.y) - 130,
      width: srcR.width,
      height: srcR.height,
    };

    const view = resolveView(doc, layout, 1);
    const dimmed = must(
      view.nodes.find((n) => n.id === 'bystander'),
      'bystander',
    );
    expect(dimmed.dimmed).toBe(true);

    const pkt = view.phases[0]?.[0];
    expect(pkt).toBeDefined();
    const box = pkt ? computePacketCalloutBox(pkt) : undefined;
    expect(box).toBeDefined();
    if (box) {
      const cr = calloutRect(box);
      const overlapsDimmed = nodeBody(dimmed).some((body) => rectOverlaps(cr, body));
      expect(overlapsDimmed).toBe(false);
    }
  });

  it('keeps intra-group routes inside their shared LCA container (both nested and top-level)', () => {
    const buildBody = (wrapped: boolean) => {
      const inner = `
        group pay_vpc "Payment VPC" {
          node tgw "TGW Attach" [icon: router, mount: border]
          node alb "Application LB" [icon: lb]
          group az_a "AZ-a" {
            node pay_a "Payment API A" [icon: container]
            node settle_a "Settlement A" [icon: container]
          }
          group az_b "AZ-b" {
            node pay_b "Payment API B" [icon: container]
          }
        }
        node hub "Transit Hub" [icon: hub]
        step "Route" {
          animate alb --> pay_a : "Route A"
          animate alb --> pay_b : "Route B" [parallel: true]
          animate pay_a --> tgw : "Check A"
          animate settle_a --> tgw : "Clear A"
          animate pay_b --> tgw : "Check B"
          animate tgw --> hub : "Mesh"
        }
      `;
      return wrapped
        ? `title "Nested VPC"\ngroup org "AWS Org" {\n${inner}\n}`
        : `title "Top-Level VPC"\n${inner}`;
    };

    for (const wrapped of [true, false]) {
      const doc = parse(buildBody(wrapped)).document;
      const layout = computeLayout(doc);
      const view = resolveView(doc, layout, null);
      const vpc = must(
        view.groups.find((g) => g.id === 'pay_vpc'),
        `pay_vpc (wrapped=${wrapped})`,
      ).rect;
      const intra = ['alb->pay_b', 'pay_a->tgw', 'settle_a->tgw', 'pay_b->tgw'];
      for (const pair of intra) {
        const [from, to] = pair.split('->');
        const edge = must(
          view.edges.find(
            (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from),
          ),
          `${pair} (wrapped=${wrapped})`,
        );
        expect('points' in edge.path).toBe(true);
        if (!('points' in edge.path)) continue;
        for (const pt of edge.path.points) {
          expect(pt.x, `${pair} x inside vpc`).toBeGreaterThanOrEqual(vpc.x - 2);
          expect(pt.x, `${pair} x inside vpc`).toBeLessThanOrEqual(vpc.x + vpc.width + 2);
          expect(pt.y, `${pair} y inside vpc`).toBeGreaterThanOrEqual(vpc.y - 2);
          expect(pt.y, `${pair} y inside vpc`).toBeLessThanOrEqual(vpc.y + vpc.height + 2);
        }
      }
    }
  });

  it('keeps spread parallel rails clear of wide node labelArea boxes', () => {
    // Obstacle node 0 has a wide labelArea (160px wide, x: 220..380) wider than its 96px area.
    // Five vertical routes share the grid line just left of labelArea (x = 208) and spread apart;
    // none may shift right into labelArea (x >= 220).
    const obstacle: RouteNode = {
      station: { x: 278, y: 278, width: 44, height: 44 },
      area: { x: 252, y: 266, width: 96, height: 84 },
      labelArea: { x: 220, y: 322, width: 160, height: 32 },
      badge: { x: 252, y: 245, width: 96, height: 20 },
    };
    const topSources = Array.from({ length: 5 }, (_, i) => makeNode(100, 60 + i * 30));
    const botTargets = Array.from({ length: 5 }, (_, i) => makeNode(480, 420 + i * 30));
    const nodes: RouteNode[] = [obstacle, ...topSources, ...botTargets];
    // Funnel all 5 routes through the gap between x=170 and obstacle's wide labelArea (x=220).
    const walls = [
      { x: 140, y: 240, width: 30, height: 140 },
      { x: 390, y: 240, width: 160, height: 140 },
    ];
    const edges = topSources.map((_, i) => makeEdge(`r${i}`, 1 + i, 6 + i));
    const rails = routeEdges(nodes, [], walls, edges);

    const la = must(obstacle.labelArea, 'labelArea');
    for (const [id, rail] of rails) {
      for (let i = 0; i + 1 < rail.points.length; i++) {
        const a = rail.points[i];
        const b = rail.points[i + 1];
        if (!a || !b) continue;
        const minX = Math.min(a.x, b.x);
        const maxX = Math.max(a.x, b.x);
        const minY = Math.min(a.y, b.y);
        const maxY = Math.max(a.y, b.y);
        const overlapsLabel =
          maxX > la.x + 0.5 &&
          minX < la.x + la.width - 0.5 &&
          maxY > la.y + 0.5 &&
          minY < la.y + la.height - 0.5;
        expect(overlapsLabel, `${id} segment must not enter wide labelArea`).toBe(false);
      }
    }
  });

  it('avoids placing edge labels over group border lines when clear space exists along the rail', () => {
    const dsl = `
      title "Border-Clear Edge Labels"
      node client "Client" [icon: client]
      group vpc "Payment VPC" {
        node api "Payment API" [icon: api]
        node db "Ledger DB" [icon: database]
      }
      step "Flow" {
        static client --> api : "TLS"
        static api --> db : "Persist"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, 0);
    const vpc = must(
      view.groups.find((g) => g.id === 'vpc'),
      'vpc',
    ).rect;
    const ingress = must(
      view.edges.find((e) => e.from === 'client' && e.to === 'api'),
      'client->api',
    );
    const spot = must(ingress.labelAt, 'labelAt');
    // Label should sit clearly to the left or right of vpc's left border rather than straddling x = vpc.x.
    const { x, width } = edgeLabelArea('TLS', spot);
    expect(x + width <= vpc.x || x >= vpc.x).toBe(true);
  });

  it('never places a label across an intervening parallel rail in overview --labels mode', () => {
    const dsl = `
      title "Parallel Cross-Connect Labels"
      group clients "Clients" {
        node patient "Patient App" [icon: mobile]
        node doctor "Doctor Portal" [icon: browser]
      }
      group cloud "AWS Cloud" {
        node edge "CloudFront" [icon: cdn]
        node auth "Cognito MFA" [icon: lock]
      }
      step "Access" {
        animate patient --> edge : "Submit Intake"
        animate patient --> auth : "MFA Login" [parallel: true]
        animate doctor --> edge : "Review Chart"
        animate doctor --> auth : "Clinician SSO" [parallel: true]
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null, { showLabels: true });

    const rails = view.edges.filter((e): e is typeof e & { path: Route } => 'points' in e.path);
    const segsOf = (route: Route) =>
      route.points.slice(0, -1).map((a, i) => ({ a, b: route.points[i + 1] as Point }));

    for (const edge of rails) {
      if (!edge.label || !edge.labelAt) continue;
      const box = edgeLabelArea(edge.label, edge.labelAt);
      const boxMidX = box.x + box.width / 2;
      const boxMidY = box.y + box.height / 2;
      // Find the nearest segment of this edge's own rail to the label center.
      const ownSegs = segsOf(edge.path);
      const distToSeg = (a: Point, b: Point) => {
        if (Math.abs(a.y - b.y) < 0.5) {
          const dx = Math.max(Math.min(a.x, b.x) - boxMidX, 0, boxMidX - Math.max(a.x, b.x));
          return Math.hypot(dx, boxMidY - a.y);
        }
        const dy = Math.max(Math.min(a.y, b.y) - boxMidY, 0, boxMidY - Math.max(a.y, b.y));
        return Math.hypot(boxMidX - a.x, dy);
      };
      const host = ownSegs.reduce((best, s) =>
        distToSeg(s.a, s.b) < distToSeg(best.a, best.b) ? s : best,
      );
      const hostHoriz = Math.abs(host.a.y - host.b.y) < 0.5;

      for (const other of rails) {
        if (other === edge) continue;
        for (const s of segsOf(other.path)) {
          // No foreign rail may pierce the label box.
          expect(
            segmentIntersectsRect(s.a, s.b, box),
            `"${edge.label}" must not be pierced by ${other.id}`,
          ).toBe(false);
          // No foreign parallel rail may sit between the host span and the label.
          if (hostHoriz && Math.abs(s.a.y - s.b.y) < 0.5) {
            if (Math.max(s.a.x, s.b.x) > box.x && Math.min(s.a.x, s.b.x) < box.x + box.width) {
              const lo = Math.min(host.a.y, boxMidY);
              const hi = Math.max(host.a.y, boxMidY);
              expect(
                s.a.y > lo + 0.5 && s.a.y < hi - 0.5,
                `"${edge.label}" jumped over parallel rail ${other.id}`,
              ).toBe(false);
            }
          } else if (!hostHoriz && Math.abs(s.a.x - s.b.x) < 0.5) {
            if (Math.max(s.a.y, s.b.y) > box.y && Math.min(s.a.y, s.b.y) < box.y + box.height) {
              const lo = Math.min(host.a.x, boxMidX);
              const hi = Math.max(host.a.x, boxMidX);
              expect(
                s.a.x > lo + 0.5 && s.a.x < hi - 0.5,
                `"${edge.label}" jumped over parallel vertical rail ${other.id}`,
              ).toBe(false);
            }
          }
        }
      }
    }
  });

  it('slides an edge label clear of a perpendicular crossing rail on a tight horizontal span', () => {
    const dsl = `
      title "Orthogonal Crossing Slide"
      group az_a "AZ A" {
        group app_a "App A" {
          node api_a "FHIR API A" [icon: container]
          node dicom_a "DICOM A" [icon: container]
        }
        group data_a "Data A" {
          node cache_a "Cache A" [icon: cache]
          node db_a "DB Writer" [icon: database]
        }
      }
      group az_b "AZ B" {
        group app_b "App B" {
          node api_b "FHIR API B" [icon: container]
          node dicom_b "DICOM B" [icon: container]
        }
        group data_b "Data B" {
          node cache_b "Session Cache B" [icon: cache]
          node db_b "DB Standby" [icon: database]
        }
      }
      node vpce "VPC Endpoint" [icon: shield]
      step "Flow" {
        animate api_a <-> cache_a : "Session Cache"
        animate api_a <-> db_a : "EHR Read/Write"
        animate dicom_a --> vpce : "Store DICOM"
        animate api_b <-> cache_b : "Read Session"
        animate api_b --> db_a : "EHR Write B"
        animate dicom_b --> vpce : "Store DICOM B"
        static cache_a ..> cache_b : "Cache Sync"
        static db_a ..> db_b : "Sync Replicate"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null, { showLabels: true });
    const rails = view.edges.filter((e): e is typeof e & { path: Route } => 'points' in e.path);
    const readSession = must(
      rails.find((e) => e.label === 'Read Session'),
      'Read Session edge',
    );
    const box = edgeLabelArea(readSession.label as string, must(readSession.labelAt, 'labelAt'));
    for (const other of rails) {
      if (other === readSession) continue;
      for (let i = 0; i + 1 < other.path.points.length; i++) {
        expect(
          segmentIntersectsRect(
            other.path.points[i] as Point,
            other.path.points[i + 1] as Point,
            box,
          ),
          `"Read Session" label must not be pierced by ${other.id}`,
        ).toBe(false);
      }
    }
  });

  it('lifts edge labels above endpoint stations on tight border-mounted spans', () => {
    const dsl = `
      title "Tight Border-Mounted Span Label"
      group onprem "On-Premises" {
        node erp "On-Prem MES/ERP" [icon: server]
        node cgw "Customer GW" [icon: router, mount: border]
      }
      group cloud "AWS Cloud" {
        node dxgw "Direct Connect" [icon: router]
      }
      step "Sync" {
        animate dxgw <-> cgw : "Direct Connect"
        animate cgw <-> erp : "Work Order ERP"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null, { showLabels: true });
    const wo = must(
      view.edges.find((e) => e.label === 'Work Order ERP'),
      'Work Order ERP edge',
    );
    const box = edgeLabelArea(wo.label as string, must(wo.labelAt, 'labelAt'));
    for (const n of view.nodes) {
      for (const body of nodeBody(n)) {
        expect(rectOverlaps(box, body), `label must not overlap ${n.id}`).toBe(false);
      }
    }
  });

  it('routes outgoing vertical rails from a border-mounted node clear of its parent group border', () => {
    const dsl = `
      title "Border-Mounted Vertical Fan-Out"
      group acct "Account" [color: purple] {
        group vpc "Workload VPC" [color: teal] {
          node app "App Server" [icon: container]
          node vpce "VPC Endpoints" [icon: endpoint, mount: border]
        }
        node s3 "Object Storage" [icon: storage]
        node logs "Log Store" [icon: monitor]
        node vault "Secret Vault" [icon: vault]
      }
      step "Flow" {
        animate app --> vpce : "PrivateLink"
        animate vpce --> s3 : "PutObject"
        animate vpce --> logs : "Emit Logs"
        animate vpce --> vault : "Fetch Secret"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null, { showLabels: true });
    const vpc = must(
      view.groups.find((g) => g.id === 'vpc'),
      'vpc',
    ).rect;
    const vpcRight = vpc.x + vpc.width;

    for (const target of ['s3', 'logs', 'vault']) {
      const edge = must(
        view.edges.find((e) => e.from === 'vpce' && e.to === target),
        `vpce->${target}`,
      );
      expect('points' in edge.path).toBe(true);
      if (!('points' in edge.path)) continue;
      for (let i = 0; i + 1 < edge.path.points.length; i++) {
        const a = edge.path.points[i] as Point;
        const b = edge.path.points[i + 1] as Point;
        // Vertical segments must not travel collinearly along the parent VPC's right border: one
        // straight down from the node only leaves the border behind, within a few units.
        if (Math.abs(a.x - b.x) < 0.5 && Math.abs(a.x - vpcRight) <= 4) {
          const along =
            Math.min(Math.max(a.y, b.y), vpc.y + vpc.height) - Math.max(Math.min(a.y, b.y), vpc.y);
          expect(along, `vpce->${target} runs along the right border of the vpc`).toBeLessThan(16);
        }
      }
    }
  });

  it('slides edge labels clear of intersecting nested group borders when room exists', () => {
    const dsl = `
      title "Cross-Account Border Label Slide"
      group net_acct "Network Account" [color: pink] {
        node tgw "Transit Gateway" [icon: gateway]
      }
      group work_acct "Workload Account" [color: purple] {
        group vpc "Workload VPC" [color: teal] {
          node attach "TGW Attachment" [icon: gateway, mount: border]
          node alb "Internal ALB" [icon: lb]
        }
      }
      step "Transit" {
        animate tgw <-> attach : "VPN"
        animate attach --> alb : "Forward"
      }
    `;
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, null, { showLabels: true });
    const edge = must(
      view.edges.find((e) => e.label === 'VPN'),
      'VPN edge',
    );
    const box = edgeLabelArea(edge.label as string, must(edge.labelAt, 'labelAt'));
    for (const g of view.groups) {
      const r = g.rect;
      const borders: Array<[Point, Point]> = [
        [
          { x: r.x, y: r.y },
          { x: r.x + r.width, y: r.y },
        ],
        [
          { x: r.x, y: r.y + r.height },
          { x: r.x + r.width, y: r.y + r.height },
        ],
        [
          { x: r.x, y: r.y },
          { x: r.x, y: r.y + r.height },
        ],
        [
          { x: r.x + r.width, y: r.y },
          { x: r.x + r.width, y: r.y + r.height },
        ],
      ];
      for (const [a, b] of borders) {
        expect(segmentIntersectsRect(a, b, box), `"VPN" must not cross border of ${g.id}`).toBe(
          false,
        );
      }
    }
  });

  it('keeps foreign horizontal rails off a node bottom boundary and its downward port', () => {
    // Node 0 at (260, 100) has area bottom y = 162 and downward rail to node 1 starting at y = 164.
    // A horizontal edge between nodes aligned at y = 162 (exact bottom) or y = 164 (downward port)
    // must detour around node 0 instead of grazing its label or forming a false T-junction.
    for (const alignY of [162, 164]) {
      const nodes: RouteNode[] = [
        makeNode(260, 100), // area y: 78..162, x: 212..308
        makeNode(260, 262),
        makeNode(60, alignY),
        makeNode(460, alignY),
      ];
      const edges: RouteEdge[] = [makeEdge('down', 0, 1), makeEdge('across', 2, 3)];
      const routed = routeEdges(nodes, [], [], edges);
      const across = must(routed.get('across'), `across at y=${alignY}`).points;
      const area = (nodes[0] as RouteNode).area;
      const areaBottom = area.y + area.height;
      for (let i = 0; i + 1 < across.length; i++) {
        const a = across[i] as Point;
        const b = across[i + 1] as Point;
        if (Math.abs(a.y - b.y) > 0.5) continue;
        const x0 = Math.min(a.x, b.x);
        const x1 = Math.max(a.x, b.x);
        if (x1 <= area.x || x0 >= area.x + area.width) continue;
        expect(
          a.y >= area.y && a.y <= areaBottom + 3.5,
          `horizontal rail at y=${a.y} (alignY=${alignY}) must not graze node bottom ${areaBottom} or downward port ${areaBottom + 2}`,
        ).toBe(false);
      }
    }
  });

  describe('the border of a zone that is an end of a connection', () => {
    // A zone 200 wide between two nodes that stand level with its top border, and a node above it that
    // the zone itself leads to: the border is a line of the grid, for the zone's doors.
    const zone = { x: 300, y: 200, width: 200, height: 200 };
    const zoneEnd: RouteNode = { station: zone, area: zone, badge: zone, groupBorder: zone };
    const groups: RouteGroup[] = [{ rect: zone, depth: 0 }];
    /** The level pieces of a rail above or below the zone's top border, by how far off it they run. */
    const besideTopBorder = (points: readonly Point[]): number[] => {
      const off: number[] = [];
      for (let i = 0; i + 1 < points.length; i++) {
        const a = points[i] as Point;
        const b = points[i + 1] as Point;
        if (Math.abs(a.y - b.y) > 0.5) continue;
        if (
          Math.min(Math.max(a.x, b.x), zone.x + zone.width) > Math.max(Math.min(a.x, b.x), zone.x)
        ) {
          off.push(Math.abs(a.y - zone.y));
        }
      }
      return off;
    };

    it('is no track for the rails of other connections', () => {
      // straight on from one node to the other is along the zone's top border, across the door by which
      // the zone's own rail leaves it: led there, the rail was moved a track off the frame and crossed
      // that rail 8 units after its start, where no gap can be cut
      const nodes: RouteNode[] = [
        makeNode(100, 200),
        makeNode(700, 200),
        makeNode(400, 40),
        zoneEnd,
      ];
      const edges: RouteEdge[] = [makeEdge('across', 0, 1), makeEdge('own', 3, 2)];
      const routed = routeEdges(nodes, groups, [], edges);
      const across = must(routed.get('across'), 'across').points;
      expect(across.length).toBeGreaterThan(2);
      for (const off of besideTopBorder(across)) expect(off).toBeGreaterThanOrEqual(12);
      // the zone's own rail leaves it at a right angle
      const own = must(routed.get('own'), 'own').points;
      expect((own[0] as Point).y).toBe(zone.y - 2);
      expect((own[0] as Point).x).toBe((own[1] as Point).x);
    });

    it('is one for a rail where the zone is an end of none, and the rail is moved off the frame', () => {
      const nodes: RouteNode[] = [makeNode(100, 200), makeNode(700, 200)];
      const routed = routeEdges(nodes, groups, [], [makeEdge('across', 0, 1)]);
      const across = must(routed.get('across'), 'across').points;
      expect(across.length).toBe(2);
      expect(besideTopBorder(across)).toEqual([10]);
    });

    it('stays open on a side that a node is mounted on, whose rails may leave along it', () => {
      const mounted: RouteNode = { ...makeNode(400, 200), mountedAxis: 'y' };
      const nodes: RouteNode[] = [mounted, makeNode(700, 200), makeNode(400, 560), zoneEnd];
      const edges: RouteEdge[] = [makeEdge('along', 0, 1), makeEdge('own', 3, 2)];
      const routed = routeEdges(nodes, groups, [], edges);
      // level from the mounted node to the node beside the zone, with no turn (and moved off the frame)
      const along = must(routed.get('along'), 'along').points;
      expect(along.length).toBe(2);
      expect((along[0] as Point).y).toBe((along[1] as Point).y);
    });
  });
});
