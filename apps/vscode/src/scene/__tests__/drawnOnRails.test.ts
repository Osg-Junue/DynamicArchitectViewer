// What is drawn on the rails once they are routed: numbered stops, arrowheads, badges and the
// loop of a group. None of it may change the layout or the routes.
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Layout, type Rect, rectOverlaps } from '../../layout';
import { unorderedPairKey } from '../../model/connections';
import { SAMPLE_TEMPLATES } from '../../samples';
import {
  edgeLabelArea,
  edgeLabelInk,
  nodeBody,
  nodeInk,
  zoneNameArea,
  zoneNameInk,
} from '../areas';
import { type Point, pointAt, type Rail, segmentIntersectsRect } from '../geometry';
import { ICON_SHAPES } from '../icons';
import { buildScene, type Packet, type ResolvedView, resolveView, type VElement } from '../index';
import { stopPlacements } from '../stops';
import { findAll, LARGE_DIAGRAMS, readGallery } from './helpers';

const STOP_RADIUS = 11;

const at = (x: number, y: number): Point => ({ x, y });

const views = (dsl: string) => {
  const doc = parse(dsl).document;
  const layout = computeLayout(doc);
  return [null, ...doc.steps.map((_, i) => i)].map((step) => resolveView(doc, layout, step));
};

/** The numbered stops as drawn, each with the packet whose number it shows. */
function drawnStops(view: ResolvedView): Array<{ packet: Packet; at: Point }> {
  const packets = view.phases.flat();
  return findAll(buildScene(view, ICON_SHAPES), (e) => e.attrs.class === 'dav-stop').flatMap(
    (g) => {
      const [circle, text] = g.children as VElement[];
      const packet = packets.find((p) => p.stopLabel === text?.children[0]);
      const at = { x: Number(circle?.attrs.cx), y: Number(circle?.attrs.cy) };
      return packet ? [{ packet, at }] : [];
    },
  );
}

/** The badges as drawn: each node's rectangle and text. */
function drawnBadges(view: ResolvedView): Map<string, { rect: Rect; text: string }> {
  const out = new Map<string, { rect: Rect; text: string }>();
  const scene = buildScene(view, ICON_SHAPES);
  for (const node of findAll(scene, (e) => String(e.attrs.class).split(' ').includes('dav-node'))) {
    const badge = node.children.find(
      (c): c is VElement => typeof c !== 'string' && c.attrs.class === 'dav-badge',
    );
    const [box, text] = (badge?.children ?? []) as VElement[];
    if (!box) continue;
    const { x, y, width, height } = box.attrs as Record<string, number>;
    out.set(String(node.attrs['data-id']), {
      rect: { x, y, width, height } as Rect,
      text: String(text?.children[0] ?? ''),
    });
  }
  return out;
}

const distanceToSegment = (p: Point, a: Point, b: Point): number => {
  const d = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const t =
    d === 0
      ? 0
      : Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / d));
  return Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y));
};

const distanceToRect = (p: Point, r: Rect): number =>
  Math.hypot(
    Math.max(r.x - p.x, 0, p.x - r.x - r.width),
    Math.max(r.y - p.y, 0, p.y - r.y - r.height),
  );

const DIAGRAMS = [
  ...SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const),
  ...LARGE_DIAGRAMS,
  // Rails side by side, run in opposite directions, in one row of stops (step 3).
  [
    'side by side',
    `group z0 "Zone 1" {
  node n00 "Node 1.1" [icon: server]
  node n01 "Node 1.2" [icon: server]
}
group z1 "Zone 2" {
  node n10 "Node 2.1" [icon: server]
  node n11 "Node 2.2" [icon: server]
}
group z2 "Zone 3" {
  node n20 "Node 3.1" [icon: server]
  node n21 "Node 3.2" [icon: server]
}
step "Step 1" {
  animate n00 --> n10 : "m0"
  animate n10 --> n20 : "m1"
  animate n10 --> n11 : "m2"
  animate n10 --> n21 : "m3"
}
step "Step 2" {
  animate n01 --> n00 : "m0"
  animate n01 --> n11 : "m1"
  animate n11 --> n21 : "m2"
  animate n11 --> n20 : "m3"
  animate n11 --> n10 : "m4"
  animate n10 --> n21 : "m5"
}
`,
  ] as const,
  [
    'four packets there and back on one upright rail',
    `title "There and back"
node user "User"
node api "API"
node db "Orders"
node pay "Payments"
step "Order" {
  animate user --> api : "Order"
  animate api --> db : "Write"
}
step "Pay" {
  animate api --> pay : "Reserve"
  animate api <-- pay : "Held"
  animate api --> pay : "Capture"
  animate api <-- pay : "Paid"
}
`,
  ] as const,
];

describe('numbered stops', () => {
  it.each(DIAGRAMS)('%s: no two stops cover each other', (_, dsl) => {
    for (const view of views(dsl)) {
      const stops = drawnStops(view);
      for (const [i, a] of stops.entries()) {
        for (const b of stops.slice(i + 1)) {
          expect(
            Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y),
            `step ${view.stepIndex}: ${a.packet.stopLabel} and ${b.packet.stopLabel}`,
          ).toBeGreaterThanOrEqual(2 * STOP_RADIUS);
        }
      }
    }
  });

  it.each(DIAGRAMS)('%s: a stop keeps off stations, labels and badges', (_, dsl) => {
    for (const view of views(dsl)) {
      for (const { packet, at } of drawnStops(view)) {
        const where = `step ${view.stepIndex}: stop ${packet.stopLabel}`;
        // A loop's stops sit under its own node's badge by design.
        const own = packet.from === packet.to ? packet.from : undefined;
        const badges = drawnBadges(view);
        for (const n of view.nodes) {
          const badge = n.id === own ? undefined : badges.get(n.id)?.rect;
          for (const r of [...nodeBody(n), ...(badge ? [badge] : [])]) {
            // The rim may graze it; the number stays clear.
            expect(distanceToRect(at, r), `${where} on ${n.id}`).toBeGreaterThan(STOP_RADIUS - 4);
          }
        }
      }
    }
  });

  it.each(DIAGRAMS)(
    "%s: a stop is not on another rail's crossing, corner or junction",
    (_, dsl) => {
      for (const view of views(dsl)) {
        for (const { packet, at } of drawnStops(view)) {
          if (!('points' in packet.path)) continue;
          const mine = packet.path.points;
          // The stretch of its own rail the stop is on.
          let level = true;
          let nearest = Number.POSITIVE_INFINITY;
          for (let i = 0; i + 1 < mine.length; i++) {
            const a = mine[i] as Point;
            const b = mine[i + 1] as Point;
            const d =
              Math.abs(a.y - b.y) < 0.5
                ? Math.abs(at.y - a.y) +
                  Math.max(0, Math.min(a.x, b.x) - at.x, at.x - Math.max(a.x, b.x))
                : Math.abs(at.x - a.x) +
                  Math.max(0, Math.min(a.y, b.y) - at.y, at.y - Math.max(a.y, b.y));
            if (d < nearest) {
              nearest = d;
              level = Math.abs(a.y - b.y) < 0.5;
            }
          }
          const pair = unorderedPairKey(packet.from, packet.to);
          for (const e of view.edges) {
            if (unorderedPairKey(e.from, e.to) === pair || !('points' in e.path)) continue;
            const pts = e.path.points;
            for (const [i, p] of pts.entries()) {
              const corner = i > 0 && i < pts.length - 1;
              if (corner) {
                expect(
                  Math.hypot(p.x - at.x, p.y - at.y),
                  `${e.id} turns under stop ${packet.stopLabel}`,
                ).toBeGreaterThanOrEqual(STOP_RADIUS);
              }
              const q = pts[i + 1];
              if (!q || Math.abs(p.y - q.y) < 0.5 === level) continue;
              // A stretch across the stop's own: where it crosses, it may not be under the disc.
              const across = level
                ? Math.abs(p.x - at.x) < STOP_RADIUS &&
                  Math.min(p.y, q.y) < at.y - 1.5 &&
                  Math.max(p.y, q.y) > at.y + 1.5
                : Math.abs(p.y - at.y) < STOP_RADIUS &&
                  Math.min(p.x, q.x) < at.x - 1.5 &&
                  Math.max(p.x, q.x) > at.x + 1.5;
              expect(across, `${e.id} crosses under stop ${packet.stopLabel}`).toBe(false);
            }
          }
        }
      }
    },
  );

  it('finds the only place on a short line between the names above it and a line across', () => {
    // 22 units, just what a stop takes, between the labels that end at 392 and the line across at 414.
    const rail = { points: [at(972, 394), at(972, 432)] };
    const next = { points: [at(1300, 300), at(1500, 300)] };
    const across = { points: [at(748, 414), at(1120, 414)] };
    const [stop] = stopPlacements([[{ path: rail }], [{ path: next }]], {
      rails: [rail, next, across],
      closed: [
        { x: 950, y: 352, width: 44, height: 40 },
        { x: 950, y: 434, width: 44, height: 44 },
      ],
      heads: [],
    });
    expect(stop?.at.y).toBeGreaterThanOrEqual(392 + STOP_RADIUS);
    expect(stop?.at.y).toBeLessThanOrEqual(414 - STOP_RADIUS);
  });
});

/** Points spread over the arrowheads drawn at the ends of a rail (tip 2.8 past the end, 14 long and wide). */
function heads(path: Rail, bothEnds: boolean): Point[][] {
  const pts = 'points' in path ? path.points : [path.p0, path.p1, path.p2, path.p3];
  const head = (from: Point, end: Point): Point[] => {
    const d = Math.hypot(end.x - from.x, end.y - from.y);
    const u = { x: (end.x - from.x) / d, y: (end.y - from.y) / d };
    const out: Point[] = [];
    for (let i = 0; i <= 10; i++) {
      for (let j = -5; j <= 5; j++) {
        const back = (14 * i) / 10;
        const across = (7 * back * j) / 14 / 5;
        out.push({
          x: end.x + u.x * (2.8 - back) - u.y * across,
          y: end.y + u.y * (2.8 - back) + u.x * across,
        });
      }
    }
    return out;
  };
  const out = [head(pts[pts.length - 2] as Point, pts[pts.length - 1] as Point)];
  if (bothEnds) out.push(head(pts[1] as Point, pts[0] as Point));
  return out;
}

const share = (points: readonly Point[], inside: (p: Point) => boolean): number =>
  points.filter(inside).length / points.length;

describe('arrowheads under badges and stops', () => {
  // On a short rail between stacked nodes, a badge that stays on the rail leaves the stops no
  // room but the heads.
  it.each(DIAGRAMS)('%s: no numbered stop covers half an arrowhead', (_, dsl) => {
    for (const view of views(dsl)) {
      for (const { packet, at } of drawnStops(view)) {
        for (const e of view.edges) {
          for (const head of heads(e.path, e.direction === 'bidirectional')) {
            const under = share(head, (p) => Math.hypot(p.x - at.x, p.y - at.y) < STOP_RADIUS);
            expect(
              under,
              `step ${view.stepIndex}: stop ${packet.stopLabel} over the head of ${e.id}`,
            ).toBeLessThan(0.5);
          }
        }
      }
    }
  });

  it.each(DIAGRAMS)('%s: no badge covers half an arrowhead', (_, dsl) => {
    for (const view of views(dsl)) {
      const badges = drawnBadges(view);
      for (const e of view.edges) {
        // A loop's head under its own node's badge is drawn so by design.
        if (e.from === e.to) continue;
        for (const head of heads(e.path, e.direction === 'bidirectional')) {
          for (const [id, { rect: r }] of badges) {
            const under = share(head, (p) => distanceToRect(p, r) === 0);
            expect(under, `step ${view.stepIndex}: head of ${e.id} under ${id}`).toBeLessThan(0.5);
          }
        }
      }
    }
  });

  it.each(DIAGRAMS)('%s: a badge stands at one place in every view', (_, dsl) => {
    const seen = new Map<string, Rect>();
    const middle = (r: Rect) => r.x + r.width / 2;
    for (const view of views(dsl)) {
      for (const [id, { rect }] of drawnBadges(view)) {
        const first = seen.get(id) ?? rect;
        seen.set(id, first);
        // The same middle above the station, or beside it the same inner edge, whatever the text.
        const same =
          Math.abs(middle(rect) - middle(first)) < 0.01 ||
          Math.abs(rect.x - first.x) < 0.01 ||
          Math.abs(rect.x + rect.width - first.x - first.width) < 0.01;
        expect(same && rect.y === first.y, `${id} in step ${view.stepIndex}`).toBe(true);
      }
    }
  });

  const cell = (x: number, y: number): Rect => ({ x, y, width: 176, height: 118 });

  /** A node with a badge below another zone, whose rail comes straight down into it. */
  const below = (badge: string) => `group top "Top" {
  node a "A"
  node a2 "A2"
}
group bottom like top "Bottom" {
  node b "B" [badge: "${badge}"]
  node b2 "B2"
}
step "Flow" {
  animate a --> a2
  animate b --> b2
  animate a --> b
}
`;

  it('ends a rail from above over the badge where it comes straight down far enough', () => {
    const step = views(below('ALERT'))[1];
    const edge = step?.edges.find((e) => e.id === 'a->b');
    const badge = step ? drawnBadges(step).get('b')?.rect : undefined;
    if (!edge || !('points' in edge.path) || !badge) throw new Error('no rail into a badge');
    const [start, end] = [edge.path.points[0], edge.path.points.at(-1)] as [Point, Point];
    expect(start.x).toBe(end.x);
    expect(end.y - start.y).toBeGreaterThan(40);
    expect(end.y).toBe(badge.y - 2);
    // Above the station, in the middle.
    expect(badge.x + badge.width / 2).toBe(end.x);
    // The packet still rides the whole rail, into the station.
    const whole = step?.phases.flat().find((p) => p.from === 'a' && p.to === 'b')?.path;
    expect(whole && 'points' in whole ? (whole.points[1] as Point).y : 0).toBe(end.y + 25);
  });

  it('moves the badge aside where the rail turns too close above it', () => {
    // Three nodes in a row: the dotted rail from the first to the last runs over the one between and
    // turns down into the last just above its station.
    const doc = parse(`node api "Order API" [icon: server]
node db_pri "Primary DB" [icon: database]
node db_sby "Standby DB" [icon: database, badge: "STANDBY"]
step "Write" {
  animate api --> db_pri
  animate db_pri --> db_sby
  static api ..> db_sby
}
`).document;
    const layout = {
      groups: {},
      nodes: { api: cell(40, 200), db_pri: cell(252, 200), db_sby: cell(464, 200) },
    };
    const view = resolveView(doc, layout as Layout, null);
    const edge = view.edges.find((e) => e.from === 'api' && e.to === 'db_sby');
    const badge = drawnBadges(view).get('db_sby')?.rect;
    if (!edge || !('points' in edge.path) || !badge) throw new Error('no rail into db_sby');
    const [turn, end] = edge.path.points.slice(-2) as [Point, Point];
    expect(turn.x).toBe(end.x);
    expect(end.y - turn.y).toBeLessThan(40);
    expect(badge.x >= end.x + 7 || badge.x + badge.width <= end.x - 7).toBe(true);
  });

  it.each([
    ['a long badge', 'CRITICAL ALERT'],
    ['a short badge', 'ALERT'],
  ])('tests a side for %s where the badge would stand there', (_, text) => {
    // The only rail into the top of `b`, from `a`, comes in 11 units left of its middle, so the
    // way past it on the right starts left of the middle. That way was tested where a badge on the
    // left would stand, on the rail: the long badge stayed in the middle, across the rail, and the
    // short one went left, the longer way.
    const doc = parse(
      `node a "A"
node b "B" [badge: "${text}"]
node c "C"
step "Flow" {
  animate a --> c
  animate a --> b
}
`,
    ).document;
    // b stands right below a, too near for the rail to end over the badge.
    const layout = structuredClone(computeLayout(doc));
    expect(layout.nodes.b?.x).toBe(layout.nodes.a?.x);
    (layout.nodes.b as Rect).x += 11;
    for (const step of [null, 0]) {
      const view = resolveView(doc, layout, step);
      const badge = drawnBadges(view).get('b')?.rect;
      const edge = view.edges.find((e) => e.from === 'a' && e.to === 'b');
      if (!badge || !edge || !('points' in edge.path)) throw new Error('no rail into a badge');
      const end = edge.path.points[edge.path.points.length - 1] as Point;
      const across = view.edges.filter((e) => {
        if (!('points' in e.path)) return false;
        const pts = e.path.points;
        return pts.slice(1).some((p, i) => segmentIntersectsRect(pts[i] as Point, p, badge));
      });
      expect(across.map((e) => e.id)).toEqual([]);
      // Right of the rail, the shorter way.
      expect(badge.x - end.x).toBeCloseTo(10);
    }
  });

  /** The heads ended over a badge that another rail of the view runs across, as drawn. */
  const headsTouched = (view: ResolvedView): string[] => {
    const badges = drawnBadges(view);
    const out: string[] = [];
    for (const e of view.edges) {
      if (!('points' in e.path)) continue;
      const pts = e.path.points;
      const ends = [
        pts[pts.length - 1] as Point,
        ...(e.direction === 'bidirectional' ? [pts[0] as Point] : []),
      ];
      for (const [k, head] of heads(e.path, e.direction === 'bidirectional').entries()) {
        const end = ends[k] as Point;
        const over = [...badges.values()].some(
          ({ rect }) => end.y === rect.y - 2 && end.x > rect.x && end.x < rect.x + rect.width,
        );
        if (!over) continue;
        for (const o of view.edges) {
          if (o === e || !('points' in o.path)) continue;
          const op = o.path.points;
          const touches = op.slice(1).some((b, i) => {
            const a = op[i] as Point;
            // A rail on the head's own line shares its way into the station.
            if (Math.abs(a.x - end.x) < 0.5 && Math.abs(b.x - end.x) < 0.5) return false;
            // A rail's stroke is 3 wide.
            return head.some((p) => distanceToSegment(p, a, b) < 1.5);
          });
          if (touches) out.push(`step ${view.stepIndex}: ${o.id} across the head of ${e.id}`);
        }
      }
    }
    return out;
  };

  it.each([
    [
      'a rail beside it into the same station',
      `node eb "Event Bus" [icon: router]
node sf "Workflow" [icon: server]
node sns "Alert Topic" [icon: queue]
step "Run" {
  state sf [badge: "RUNNING"]
  animate eb --> sf
  animate sf --> sns
}
`,
      { groups: {}, nodes: { eb: cell(40, 40), sf: cell(252, 260), sns: cell(464, 40) } },
    ],
    [
      'a rail that turns off its way just above the badge',
      `node ct "Org CloudTrail" [icon: audit]
node la "Log Archive" [icon: storage]
node gd "GuardDuty" [icon: shield]
node iam "IAM" [icon: user]
step "Deliver" {
  state la [badge: "WORM"]
  static ct ..> la
  static ct ..> gd
}
`,
      {
        groups: {},
        nodes: { ct: cell(40, 40), la: cell(40, 240), gd: cell(252, 240), iam: cell(252, 40) },
      },
    ],
  ] as const)('ends a rail over the badge only where %s keeps off its head', (_, dsl, layout) => {
    // On these rectangles the head over the badge sat on the other rail, 7 units beside it or
    // running level through it; the badge now moves aside, past both rails.
    const doc = parse(dsl).document;
    const view = resolveView(doc, layout as Layout, 0);
    expect(headsTouched(view)).toEqual([]);
    for (const e of view.edges) {
      for (const head of heads(e.path, false)) {
        for (const [id, { rect }] of drawnBadges(view)) {
          // The tip of a head that ends over a badge just touches it.
          expect(
            share(head, (p) => distanceToRect(p, rect) === 0),
            `${e.id} under ${id}`,
          ).toBeLessThan(0.1);
        }
      }
    }
  });

  it('keeps every head ended over a badge in the gallery off the other rails', () => {
    // Gallery 2-factory-large, step 2: the rail into the maintenance workflow ended over its badge
    // with the rail to the alert topic 7 units beside it, against the side of the head.
    const all = views(readGallery('2-factory-large.dav'));
    expect(all.flatMap(headsTouched)).toEqual([]);
  });

  it.each([
    [
      'a rail beside the head',
      `node eb "Event Bus" [icon: router]
node sf "Workflow" [icon: server]
node sns "Alert Topic" [icon: queue]
node db "Store" [icon: database]
step "Run" {
  animate eb --> sf
  animate sf --> sns
}
step "Stuck" {
  state sf [badge: "RUNNING"]
  animate sf --> db
}
`,
      {
        groups: {},
        nodes: { eb: cell(40, 40), sf: cell(252, 260), sns: cell(464, 40), db: cell(464, 260) },
      },
    ],
    [
      'a rail that turns too close above the badge',
      `node eb "Event Bus" [icon: router]
node sf "Workflow" [icon: server]
node db "Store" [icon: database]
step "Run" {
  animate eb --> sf
}
step "Stuck" {
  state sf [badge: "RUNNING"]
  animate sf --> db
}
`,
      { groups: {}, nodes: { eb: cell(40, 200), sf: cell(252, 260), db: cell(464, 260) } },
    ],
  ] as const)(
    'keeps a badge above its station for %s drawn only where the badge is not',
    (_, dsl, layout) => {
      // The badge shows in step 2 only, where only sf -> db is drawn: the rails of step 1 that keep
      // a head from ending above the badge are not there. The badge was moved aside for them.
      const doc = parse(dsl).document;
      const stuck = resolveView(doc, layout as Layout, 1);
      expect(stuck.nodes.find((n) => n.id === 'sf')?.badgeBeside).toBeUndefined();
    },
  );
});

describe('edge labels', () => {
  // Gallery 3-fintech-large, step 4: "Org Audit Log" was placed along its whole rail and then
  // covered the head moved over the archive's badge; 2-factory-large, step 3: "Multi-AZ Sync"
  // covered the head of its own rail at the standby database.
  it.each<readonly [string, string]>([
    ...DIAGRAMS,
    ['gallery 2-factory-large', readGallery('2-factory-large.dav')],
    ['gallery 3-fintech-large', readGallery('3-fintech-large.dav')],
  ])('%s: no label covers an arrowhead as drawn', (_, dsl) => {
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    for (const step of [null, ...doc.steps.map((__, i) => i)]) {
      for (const showLabels of [false, true]) {
        const view = resolveView(doc, layout, step, { showLabels });
        for (const e of view.edges) {
          if (!e.label || !e.labelAt) continue;
          const r = edgeLabelArea(e.label, e.labelAt);
          for (const o of view.edges) {
            for (const head of heads(o.path, o.direction === 'bidirectional')) {
              const under = head.filter(
                (p) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height,
              );
              expect(under, `step ${step}: "${e.label}" over the head of ${o.id}`).toEqual([]);
            }
          }
        }
      }
    }
  });

  // The overview with the labels shown, where some labels have no free place. Gallery
  // h4-streaming-aws (like): "Resolve api-use1 origin" was written over the station of Route 53;
  // l2-saas-gcp without its 21st step: "OIDC 認可リクエスト" over the name of テナント B の IdP once
  // the two lines into that node slid apart, and the two labels into SCIM 受付 over each other.
  // Each took a place over text before one that crosses a line and some frames. What is drawn is
  // measured, the glyphs of the texts and the stations, not the room kept round them. Each lays out
  // a diagram of 54 to 65 nodes, which is searched to its end: 22 and 42 s where this was written,
  // and more on a slow runner.
  it.each([
    ['gallery h4-streaming-aws.like', 'h4-streaming-aws.like.dav'],
    ['gallery l2-saas-gcp without step 21', 'l2-saas-gcp-without-step-21.dav'],
  ])(
    '%s: no label is written over a station, a text or another label',
    (_, file) => {
      const doc = parse(readGallery(file)).document;
      const layout = computeLayout(doc);
      const view = resolveView(doc, layout, null, { showLabels: true });
      const labels = view.edges.flatMap((e) =>
        e.label && e.labelAt
          ? [{ id: `${e.from}>${e.to}`, ink: edgeLabelInk(e.label, e.labelAt) }]
          : [],
      );
      expect(labels.length).toBeGreaterThan(20);
      const drawn = [
        ...view.nodes.flatMap((n) => (n.visible ? nodeInk(n).map((r) => ({ of: n.id, r })) : [])),
        ...view.groups.map((g) => ({ of: g.id, r: zoneNameInk(g.label, g.rect, Boolean(g.icon)) })),
      ];
      for (const { id, ink } of labels) {
        const under = [
          ...drawn.filter(({ r }) => rectOverlaps(ink, r)).map(({ of }) => of),
          ...labels.filter((o) => o.id !== id && rectOverlaps(ink, o.ink)).map((o) => o.id),
        ];
        expect(under, id).toEqual([]);
      }
    },
    150_000,
  );
});

describe('a loop on a group', () => {
  const rows = ['a', 'b', 'c', 'd']
    .map((r) => [1, 2, 3].map((c) => `  node ${r}${c} [icon: server]`).join('\n'))
    .join('\n');
  const dsl = `node client [icon: user]\ngroup vpc "VPC" {\n${rows}\n}\nstep "Flow" {\n${[
    'a',
    'b',
    'c',
    'd',
  ]
    .map((r) => `  animate client --> ${r}1\n  animate ${r}1 --> ${r}2\n  animate ${r}2 --> ${r}3`)
    .join('\n')}\n}\nstep "Rebalance" {\n  animate vpc --> vpc : "rebalance"\n}\n`;

  it('goes round the corner of its frame, outside it, over none of its nodes', () => {
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, 1, { showLabels: true });
    const loop = view.edges.find((e) => e.from === 'vpc' && e.to === 'vpc');
    const g = layout.groups.vpc as Rect;
    if (!loop) throw new Error('no loop');
    for (let i = 1; i < 100; i++) {
      const p = pointAt(loop.path, i / 100);
      const inside = p.x > g.x && p.x < g.x + g.width && p.y > g.y && p.y < g.y + g.height;
      expect(inside, `point ${i} of the loop`).toBe(false);
    }
    // It leaves the top of the frame and comes back into its right side, near the corner.
    const { p0, p3 } = loop.path as { p0: Point; p3: Point };
    expect(p0.y).toBe(g.y);
    expect(p3.x).toBe(g.x + g.width);
    expect(g.x + g.width - p0.x).toBeLessThan(30);
    expect(p3.y - g.y).toBeLessThan(30);
    // Its label above the curve, outside the group.
    expect(loop.labelAt && loop.labelAt.y < g.y).toBe(true);
  });

  it.each([
    // The subnet's right side stands 16 inside the VPC's: its loop goes round another corner.
    [
      'nested',
      `node user [icon: user]
group cloud {
  group vpc {
    group app {
      node a1 [icon: server]
      node a2 [icon: server]
      node a3 [icon: server]
      node a4 [icon: server]
    }
    node lb [icon: server]
  }
  node s3 [icon: storage]
}
step "S" {
  animate user --> lb
  animate lb --> a1
  animate lb --> a3 [parallel: true]
  animate a1 --> a2
  animate a3 --> a4
  animate a2 --> s3
}
step "L" {
  animate app --> app : "scale out"
}
`,
      'app',
    ],
    // A zone 32 to the right of the API tier.
    [
      'beside a zone',
      `node client [icon: user]
group api {
  node gw [icon: server]
  node auth [icon: server]
}
group workers {
  node w1 [icon: server]
  node w2 [icon: server]
  node w3 [icon: server]
}
group store {
  node db [icon: database]
  node cache [icon: database]
}
step "S" {
  animate client --> gw
  animate gw --> auth
  animate auth --> w1
  animate w1 --> db
  animate w2 --> cache
  animate w3 --> db
}
step "L" {
  animate api --> api
}
`,
      'api',
    ],
  ])('%s: stays inside the frame of its parent and off other zones', (_, text, id) => {
    const doc = parse(text).document;
    const layout = computeLayout(doc);
    const loop = resolveView(doc, layout, 1).edges.find((e) => e.from === id && e.to === id);
    if (!loop) throw new Error('no loop');
    const parent = doc.groups.find((g) => g.id === id)?.parentId;
    const inside = (p: Point, r: Rect) =>
      p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;
    for (let i = 0; i <= 100; i++) {
      const p = pointAt(loop.path, i / 100);
      for (const [other, r] of Object.entries(layout.groups)) {
        if (other === parent) expect(inside(p, r), `point ${i} in ${other}`).toBe(true);
        else if (other !== id && !(parent && other === 'cloud')) {
          expect(inside(p, r), `point ${i} in ${other}`).toBe(false);
        }
      }
    }
  });

  it('keeps clear of the loops of neighbouring groups', () => {
    // The two subgroups of g0 stand one beside the other, 32 apart: both loops took the gap
    // between them and crossed, their heads facing. The rectangles are given, as the layout laid
    // them out then, so that the loops are tested whichever picture the layout takes.
    const doc = parse(`group g0 "Zone g0" {
  node n0 "Node n0" [icon: server]
  group g0s0 "Sub g0s0" {
    node n1 "Node n1" [icon: queue]
    node n2 "Node n2" [icon: storage]
  }
  group g0s1 "Sub g0s1" {
    node n3 "Node n3" [icon: server]
    node n4 "Node n4" [icon: cdn]
  }
}
group g1 "Zone g1" {
  node n5 "Node n5" [icon: users]
  node n6 "Node n6" [icon: server]
  group g1s0 "Sub g1s0" {
    node n7 "Node n7" [icon: queue]
  }
}
step "Step 1" {
  animate n4 --> g0s1 : "call 0"
  animate n5 --> n7 : "call 1"
  animate n6 --> n0 : "call 2"
  animate g0 ..> g0 : "retry g0"
}
step "Step 2" {
  animate n7 --> g0 : "call 0"
  animate n1 --> g1s0 : "call 1"
  animate g1 --> g1 : "retry g1"
}
step "Step 3" {
  animate n1 --> n7 : "call 0"
  animate n4 --> n7 : "call 1"
  animate n1 --> n6 : "call 2"
  animate n2 --> n5 : "call 3"
  animate g0s0 --> g0s0 : "retry g0s0"
  animate g0s1 ..> g0s1 : "retry g0s1"
  animate g1 ..> g1 : "retry g1"
}
`).document;
    const at = (x: number, y: number, width = 176, height = 118): Rect => ({ x, y, width, height });
    const layout: Layout = {
      groups: {
        g0: at(40, 70, 480, 530),
        g0s0: at(296, 134, 208, 300),
        g0s1: at(56, 134, 208, 300),
        g1: at(584, 82, 240, 518),
        g1s0: at(600, 266, 208, 168),
      },
      nodes: {
        n0: at(328, 466),
        n1: at(312, 300),
        n2: at(312, 168),
        n3: at(72, 168),
        n4: at(72, 300),
        n5: at(600, 116),
        n6: at(600, 466),
        n7: at(616, 300),
      },
    };
    const loops = resolveView(doc, layout, null)
      .edges.filter((e) => e.from === e.to && layout.groups[e.from])
      .map((e) => ({
        id: e.from,
        at: Array.from({ length: 201 }, (_, i) => pointAt(e.path, i / 200)),
      }));
    expect(loops.map((l) => l.id).sort()).toEqual(['g0', 'g0s0', 'g0s1', 'g1']);
    for (const [i, a] of loops.entries()) {
      for (const b of loops.slice(i + 1)) {
        const near = Math.min(
          ...a.at.flatMap((p) => b.at.map((q) => Math.hypot(p.x - q.x, p.y - q.y))),
        );
        expect(near, `${a.id} and ${b.id}`).toBeGreaterThan(4);
      }
    }
  });

  it('keeps clear of the loops placed before it where no corner has room in its parent', () => {
    // G11 and G12 stand 32 apart in G9. G12's loop takes the gap between them; G11's has no
    // corner with room inside G9 and fell back to the upper right, across G12's loop. It now goes
    // round a corner clear of it, a little out of G9. Rectangles as laid out then.
    const doc = parse(`group g1 "G1" {
  group g9 "G9" {
    group g10 "G10" {
      node n7 "N7" [icon: api]
    }
    group g11 "G11" {
      node n8 "N8" [icon: queue]
    }
    group g12 "G12" {
      node n9 "N9" [icon: server]
    }
    group g13 "G13" {
      node n10 "N10" [icon: queue]
    }
  }
  group g17 "G17" {
    node n13 "N13" [icon: server]
  }
}
step "loops" {
  animate g12 --> g12
  animate n13 --> n10
}
step "static" {
  static g10 ..> g10
  static g11 ..> g11
}
`).document;
    const at = (x: number, y: number, width = 176, height = 118): Rect => ({ x, y, width, height });
    const layout: Layout = {
      groups: {
        g1: at(40, 40, 1232, 298),
        g17: at(56, 108, 208, 168),
        g9: at(296, 74, 960, 248),
        g13: at(312, 108, 208, 168),
        g12: at(1032, 138, 208, 168),
        g11: at(792, 138, 208, 168),
        g10: at(552, 138, 208, 168),
      },
      nodes: {
        n13: at(72, 142),
        n10: at(328, 142),
        n9: at(1048, 172),
        n8: at(808, 172),
        n7: at(568, 172),
      },
    };
    const loops = [0, 1].flatMap((step) =>
      resolveView(doc, layout, step)
        .edges.filter((e) => e.from === e.to)
        .map((e) => ({
          id: e.from,
          at: Array.from({ length: 201 }, (_, i) => pointAt(e.path, i / 200)),
        })),
    );
    expect(loops.map((l) => l.id).sort()).toEqual(['g10', 'g11', 'g12']);
    for (const [i, a] of loops.entries()) {
      for (const b of loops.slice(i + 1)) {
        const near = Math.min(
          ...a.at.flatMap((p) => b.at.map((q) => Math.hypot(p.x - q.x, p.y - q.y))),
        );
        expect(near, `${a.id} and ${b.id}`).toBeGreaterThan(4);
      }
    }
  });

  it.each([
    ['static', 'static', 1],
    ['animate, with the labels shown', 'animate', 1],
    ['two pods', 'static', 2],
    ['two pods, animate', 'animate', 2],
  ])('writes its label clear of the name of its parent: %s', (_, kind, pods) => {
    // The re-review's diagram (3-2 #4): the cluster's loop took the first corner with room for
    // itself, upper left, and its label stood over the name of the VPC, 47 by 15 units. With two
    // pods the cluster stands 16 from the VPC's right and bottom: no corner has room for the label
    // inside the VPC, and the loop and its label go round a corner out of it.
    const pod = (i: number) => `    node pod${i} "Worker Pod ${i}" [icon: container]\n`;
    const doc = parse(`group vpc "Production VPC (us-east-1)" [color: gray] {
  node alb "Application LB" [icon: lb, sub: "HTTPS Ingress"]
  group k8s "Kubernetes Cluster" [color: blue] {
${pod(1)}${pods > 1 ? pod(2) : ''}  }
  node db "Aurora DB" [icon: database]
}
step "Cluster health check" {
  animate alb --> k8s : "Dispatch"
  animate k8s --> db : "Write"
  ${kind} k8s --> k8s : "Heartbeat Check"
}
`).document;
    const layout = computeLayout(doc);
    const inside = (a: Rect, r: Rect) =>
      a.x >= r.x &&
      a.y >= r.y &&
      a.x + a.width <= r.x + r.width &&
      a.y + a.height <= r.y + r.height;
    for (const step of [null, 0]) {
      const view = resolveView(doc, layout, step, { showLabels: true });
      const loop = view.edges.find((e) => e.from === 'k8s' && e.to === 'k8s');
      if (!loop?.label || !loop.labelAt) throw new Error('no label');
      const area = edgeLabelArea(loop.label, loop.labelAt);
      for (const g of doc.groups) {
        const r = layout.groups[g.id] as Rect;
        const name = zoneNameArea(g.label, r, Boolean(g.icon));
        expect(rectOverlaps(area, name), `${step}: over the name of ${g.id}`).toBe(false);
        // Across no frame: wholly inside each group or wholly outside it.
        expect(!rectOverlaps(area, r) || inside(area, r), `${step}: across ${g.id}`).toBe(true);
      }
      // Inside the VPC wherever a corner has room for it there.
      if (pods === 1) expect(inside(area, layout.groups.vpc as Rect), `${step}`).toBe(true);
    }
  });

  it('keeps its label off the loops of other groups and their labels', () => {
    // A generated diagram (gen-c2 76): the loop of Zone 0 of Region 1 went round a corner out of
    // the region, its label against the label of Region 2's loop and across that loop's curve.
    const doc = parse(`node users "Users" [icon: users]
group r0 "Region 0" {
  group r0z0 "Zone 0" {
    node r0z0w "Web" [icon: server]
    group r0z0cache "Cache" {
      node r0z0cache0 "Redis" [icon: cache]
      node r0z0cache1 "Snapshots" [icon: storage]
    }
  }
}
group r1 like r0 "Region 1" {
  group r1z0 "Zone 0" [border: dashed] {
    node r1z0w "Web" [icon: server]
    group r1z0cache "Cache" {
      node r1z0cache0 "Redis" [icon: cache]
      node r1z0cache1 "Snapshots" [icon: storage]
    }
  }
}
group r2 like r0 "Region 2" {
  group r2z0 "Zone 0" {
    node r2z0w "Web" [icon: server]
    group r2z0web "Web" {
      node r2z0web0 "Web" [icon: server]
    }
    group r2z0app "App" {
      node r2z0app0 "API" [icon: container]
      node r2z0app1 "Worker" [icon: function]
    }
    group r2z0cache "Cache" {
      node r2z0cache0 "Redis" [icon: cache]
      node r2z0cache1 "Snapshots" [icon: storage]
    }
  }
}
step "Step 0 Health probe Rebalance" {
  static r2z0app1 ..> r1z0cache1 : "Rebalance Check replicate Rebalance"
  static r1z0cache1 <-> users : "Sync Check"
  animate r2z0app0 ..> r0z0cache1 : "Check SELECT replicate Rebalance"
  animate r0z0w --> r2z0app0 : "Rebalance drain Sync"
  static r2z0app ..> r2z0app : "Sync SELECT"
}
step "Step 1" {
  animate r1z0cache1 ..> r2z0web0 : "Heartbeat publish Heartbeat replicate"
  animate r0z0w ..> r2z0app0
  animate r2z0app0 --> r0z0cache0 : "Sync drain Rebalance Check"
  animate r2z0cache1 <-> r2z0app0 : "drain Heartbeat SELECT Heartbeat"
  animate r1z0 --> r1z0 : "Heartbeat SELECT Retry Heartbeat"
}
step "Step 2" {
  animate r1z0cache1 <-> r1z0cache0
  static r2z0w <-> r1z0cache0 : "Retry Retry"
  animate r2z0web0 --> users : "drain Heartbeat Health probe"
  static r2 --> r2 : "publish"
}
`).document;
    const layout = computeLayout(doc);
    for (const step of [null, ...doc.steps.map((_, i) => i)]) {
      const loops = resolveView(doc, layout, step, { showLabels: true }).edges.filter(
        (e) => e.from === e.to && layout.groups[e.from] && e.label && e.labelAt,
      );
      for (const a of loops) {
        const area = edgeLabelArea(a.label as string, a.labelAt as NonNullable<typeof a.labelAt>);
        for (const b of loops) {
          if (b === a) continue;
          const other = edgeLabelArea(
            b.label as string,
            b.labelAt as NonNullable<typeof b.labelAt>,
          );
          expect(rectOverlaps(area, other), `${step}: ${a.from} and ${b.from}`).toBe(false);
          const through = Array.from({ length: 101 }, (_, i) => pointAt(b.path, i / 100)).some(
            (p) =>
              p.x > area.x &&
              p.x < area.x + area.width &&
              p.y > area.y &&
              p.y < area.y + area.height,
          );
          expect(through, `${step}: ${b.from}'s loop through ${a.from}'s label`).toBe(false);
        }
      }
    }
  });

  it.each([
    ['animate', 'animate'],
    ['static', 'static'],
  ])('keeps other rails off the label it is placed for: %s', (_, kind) => {
    // The loops of two tiers side by side in a platform. The loop of the web tier was placed for
    // its label, written with `animate`, but the router kept room only for the labels written with
    // `static`, and the rail from the BFF to Postgres ran through "warm caches" with the labels
    // shown. Rectangles as laid out then.
    const doc = parse(`group platform "Platform" {
  group web "Web tier" {
    node fe "Frontend" [icon: browser]
    node bff "BFF" [icon: server]
  }
  group jobs "Batch tier" {
    node sched "Scheduler" [icon: function]
    node worker "Worker" [icon: container]
  }
}
group data "Data" {
  node pg "Postgres" [icon: database]
}
step "Serve" {
  animate fe --> bff : "render"
  animate bff --> pg : "query"
}
step "Housekeeping" {
  ${kind} web --> web : "warm caches"
  ${kind} jobs --> jobs : "retry failed jobs"
  animate worker --> pg : "write"
}
`).document;
    const at = (x: number, y: number, width = 176, height = 118): Rect => ({ x, y, width, height });
    const layout: Layout = {
      groups: {
        platform: at(40, 40, 692, 380),
        web: at(56, 104, 420, 168),
        jobs: at(508, 104, 208, 300),
        data: at(764, 104, 208, 168),
      },
      nodes: {
        fe: at(72, 138),
        bff: at(284, 138),
        worker: at(524, 138),
        sched: at(524, 270),
        pg: at(780, 138),
      },
    };
    let shown = 0;
    for (const step of [null, 0, 1]) {
      const edges = resolveView(doc, layout, step, { showLabels: true }).edges;
      for (const loop of edges) {
        if (loop.from !== loop.to || !loop.label || !loop.labelAt) continue;
        shown++;
        const area = edgeLabelArea(loop.label, loop.labelAt);
        for (const e of edges) {
          if (!('points' in e.path)) continue;
          const points = e.path.points;
          const over = points
            .slice(1)
            .some((p, i) => segmentIntersectsRect(points[i] as Point, p, area));
          expect(over, `${step}: ${e.from} to ${e.to} over "${loop.label}"`).toBe(false);
        }
      }
    }
    expect(shown).toBeGreaterThan(0);
  });
});
