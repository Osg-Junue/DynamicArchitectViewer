// What is drawn on the rails once they are routed: numbered stops, arrowheads, badges and the
// loop of a group. None of it may change the layout or the routes.
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Rect } from '../../layout';
import { unorderedPairKey } from '../../model/connections';
import { SAMPLE_TEMPLATES } from '../../samples';
import type { Point } from '../geometry';
import { ICON_SHAPES } from '../icons';
import { buildScene, type Packet, type ResolvedView, resolveView, type VElement } from '../index';
import { nodeBody } from '../rails';
import { findAll, LARGE_DIAGRAMS } from './helpers';

const STOP_RADIUS = 11;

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
});
