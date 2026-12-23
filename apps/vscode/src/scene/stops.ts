/**
 * Where the numbered stops of a step are drawn on their rails: clear of nodes, arrowheads,
 * crossings and one another.
 */
import type { Rect } from '../layout';
import { badgeArea, nodeBody } from './areas';
import {
  clamp,
  type Point,
  pointAt,
  type Rail,
  type Route,
  railEnds,
  railLength,
} from './geometry';
import type { ResolvedEdge, ResolvedNode } from './resolve';

/** Wider than a stop's diameter, because a chord across a tight loop is shorter than its arc. */
const STOP_SPACING = 32;
/** Stops whose rails pass this close at their middles would overlap; they are set out in a row. */
const STOP_REACH = 24;
/** A numbered stop's radius, as drawn (`build.ts`). */
export const STOP_RADIUS = 11;
/** Two stops nearer than this cover each other. */
const STOP_APART = 2 * STOP_RADIUS + 2;
/**
 * What a stop pays for what it covers: a station, a node's labels, a badge or a zone's name; a
 * whole arrowhead (a part of one in proportion); another stop; another rail's crossing, corner or
 * junction; a stretch it shares with another rail, which leaves open which rail it numbers.
 */
const STOP_ON_NODE = 100;
const STOP_ON_HEAD = 100;
const STOP_ON_STOP = 80;
const STOP_ON_CROSSING = 50;
const STOP_ON_SHARED = 20;
/**
 * Kept round a stop beyond what it covers: of another stop, an arrowhead, another rail's junction
 * or crossing. Weighed lightly, it only chooses between places that cover as much.
 */
const STOP_MARGIN = 4;
const STOP_MARGIN_WEIGHT = 0.1;
/** How deep a stop reaches into a node or a badge before it pays in full. */
const STOP_GRAZE = 4;
/** How many steps a row of stops is slid either way along its rails, and what a step costs. */
const STOP_SLIDES = 24;
const STOP_SLIDE_COST = 0.25;

/** What is drawn in a view that its numbered stops are not to cover. */
export interface StopSurroundings {
  /** Every rail of the view, as drawn. */
  rails: readonly Rail[];
  /** The stations, labels and badges of the nodes shown, and the names of the zones. */
  closed: readonly Rect[];
  /** Ten points spread over each arrowhead drawn. */
  heads: ReadonlyArray<readonly Point[]>;
  /** The box of each of `heads`, to pass over the heads far from a stop at once. */
  headBoxes?: readonly Bounds[];
  /** The box of each of `rails` that has points, to pass over the rails far from a stop at once. */
  railBoxes?: ReadonlyArray<Bounds | undefined>;
}

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boundsOf(points: readonly Point[]): Bounds {
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of points) {
    if (p.x < b.minX) b.minX = p.x;
    if (p.x > b.maxX) b.maxX = p.x;
    if (p.y < b.minY) b.minY = p.y;
    if (p.y > b.maxY) b.maxY = p.y;
  }
  return b;
}

/** Ten points spread over the arrowhead drawn where a rail comes from `from` to its `end`. */
function headPoints(from: Point, end: Point): Point[] {
  const d = Math.hypot(end.x - from.x, end.y - from.y) || 1;
  const ux = (end.x - from.x) / d;
  const uy = (end.y - from.y) / d;
  const points: Point[] = [];
  // In rows from the tip, 2.8 past the end, to the base, 11.2 before it and 14 wide (`buildDefs`).
  for (let row = 0; row < 4; row++) {
    const along = 2.8 - 3.5 * (row + 0.5);
    for (let k = 0; k <= row; k++) {
      const across = row === 0 ? 0 : 7 * ((row + 0.5) / 4) * ((2 * k) / row - 1);
      points.push({ x: end.x + ux * along - uy * across, y: end.y + uy * along + ux * across });
    }
  }
  return points;
}

/** What the stops of a view keep clear of: its rails as drawn, its nodes, zone names and arrowheads. */
export function stopSurroundings(
  edges: ReadonlyArray<Pick<ResolvedEdge, 'path' | 'direction'>>,
  nodes: readonly ResolvedNode[],
  zoneNames: readonly Rect[],
): StopSurroundings {
  const heads: Point[][] = [];
  // Lines that share a trunk end under one arrowhead: it is covered once.
  const drawn = new Set<string>();
  const way = (v: number): number => Math.sign(Math.round(v));
  const head = (from: Point, end: Point): void => {
    const key = `${Math.round(end.x)},${Math.round(end.y)},${way(end.x - from.x)},${way(end.y - from.y)}`;
    if (drawn.has(key)) return;
    drawn.add(key);
    heads.push(headPoints(from, end));
  };
  for (const { path, direction } of edges) {
    const p = 'points' in path ? path.points : [path.p0, path.p1, path.p2, path.p3];
    const [a, b] = [p[p.length - 2], p[p.length - 1]];
    if (a && b) head(a, b);
    const [c, d] = [p[1], p[0]];
    if (direction === 'bidirectional' && c && d) head(c, d);
  }
  const rails = edges.map((e) => e.path);
  return {
    rails,
    closed: [...nodes.flatMap((n) => [...nodeBody(n), ...badgeArea(n)]), ...zoneNames],
    heads,
    headBoxes: heads.map(boundsOf),
    railBoxes: rails.map((r) => ('points' in r ? boundsOf(r.points) : undefined)),
  };
}

/** How much of what a stop covers it pays for, by how deep it reaches into it (`STOP_GRAZE`). */
const grazed = (depth: number): number => clamp(depth / STOP_GRAZE, 0, 1);

function distanceToStretch(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** What a stop at `at` on the route `own` covers of its view, its disc grown by `grow`. */
function stopCost(at: Point, own: Route, around: StopSurroundings, grow = 0): number {
  const radius = STOP_RADIUS + grow / 2;
  let cost = 0;
  for (const r of around.closed) {
    // `Math.hypot(dx, dy)` is never less than either: a rect that far on one axis is not reached.
    const dx = Math.max(r.x - at.x, 0, at.x - r.x - r.width);
    if (dx >= radius) continue;
    const dy = Math.max(r.y - at.y, 0, at.y - r.y - r.height);
    if (dy >= radius) continue;
    // In full from a few units in; the rim of the disc only grazing it, a little.
    const depth = radius - Math.hypot(dx, dy);
    if (depth > 0) cost += STOP_ON_NODE * Math.min(1, depth / STOP_GRAZE);
  }
  const heads = around.heads;
  const headBoxes = around.headBoxes;
  for (let h = 0; h < heads.length; h++) {
    const head = heads[h] as readonly Point[];
    const box = headBoxes?.[h];
    // A head whose every point lies `radius` or more away on one axis has none covered (+0).
    if (
      box &&
      (box.minX - at.x >= radius ||
        at.x - box.maxX >= radius ||
        box.minY - at.y >= radius ||
        at.y - box.maxY >= radius)
    ) {
      continue;
    }
    let covered = 0;
    for (const p of head) if (Math.hypot(p.x - at.x, p.y - at.y) < radius) covered++;
    cost += (STOP_ON_HEAD * covered) / head.length;
  }
  // Whether the stop's own stretch runs level, to tell another rail across it from one along it.
  let level = true;
  let nearest = Number.POSITIVE_INFINITY;
  for (let i = 0; i + 1 < own.points.length; i++) {
    const a = own.points[i] as Point;
    const b = own.points[i + 1] as Point;
    const d = distanceToStretch(at, a, b);
    if (d < nearest) {
      nearest = d;
      level = Math.abs(a.y - b.y) < 0.5;
    }
  }
  const reach = radius + 1.5;
  const ends = railEnds(own);
  // The same rail, drawn in the other direction or ending above a badge (`resolve.ts`).
  const same = (p: Point, q: Point): boolean =>
    Math.abs(p.x - q.x) < 0.5 && Math.abs(p.y - q.y) < 30;
  const railBoxes = around.railBoxes;
  for (let ri = 0; ri < around.rails.length; ri++) {
    const rail = around.rails[ri] as Rail;
    if (!('points' in rail) || rail === own) continue;
    // A rail whose box is more than `reach` (and a unit for rounding) away has no stretch within
    // reach: it adds nothing.
    const rb = railBoxes?.[ri];
    if (
      rb &&
      (rb.minX - at.x > reach + 1 ||
        at.x - rb.maxX > reach + 1 ||
        rb.minY - at.y > reach + 1 ||
        at.y - rb.maxY > reach + 1)
    ) {
      continue;
    }
    const other = railEnds(rail);
    if (
      (same(other.start, ends.start) && same(other.end, ends.end)) ||
      (same(other.start, ends.end) && same(other.end, ends.start))
    ) {
      continue;
    }
    const pts = rail.points;
    let worst = 0;
    for (let i = 0; i + 1 < pts.length && worst < STOP_ON_CROSSING; i++) {
      const a = pts[i] as Point;
      const b = pts[i + 1] as Point;
      const d = distanceToStretch(at, a, b);
      if (d >= reach) continue;
      // As with a node, the rim of the disc only grazing a crossing or a junction pays a little.
      if (Math.abs(a.y - b.y) < 0.5 !== level) {
        worst = Math.max(worst, STOP_ON_CROSSING * grazed(reach - d));
      } else if (d < 1.5) {
        // A shared stretch; where the other rail turns off it under the stop, a junction.
        const turn = Math.min(
          i > 0 ? Math.hypot(at.x - a.x, at.y - a.y) : Number.POSITIVE_INFINITY,
          i + 2 < pts.length ? Math.hypot(at.x - b.x, at.y - b.y) : Number.POSITIVE_INFINITY,
        );
        worst = Math.max(worst, STOP_ON_SHARED, STOP_ON_CROSSING * grazed(reach - turn));
      }
    }
    cost += worst;
  }
  return cost;
}

/**
 * Where a row of stops lies on one of its rails: the share of the rail's length nearest the
 * middle of the row's first rail, and whether the rail runs the same way there (1) or not (-1).
 * Measured on the straight stretches, which the rounded corners shorten by a few units.
 */
function rowSlot(path: Rail, origin: Point, leadDir: Point, leadStart: Point) {
  const length = railLength(path);
  const { start, end } = railEnds(path);
  // Counted from the end where the first rail starts.
  let way =
    Math.hypot(start.x - leadStart.x, start.y - leadStart.y) <=
    Math.hypot(end.x - leadStart.x, end.y - leadStart.y)
      ? 1
      : -1;
  let share = 0.5;
  let dir = { x: 0, y: 0 };
  if (!('points' in path)) return { share, way, length, dir };
  const pts = path.points;
  const lengths = pts.slice(1).map((b, i) => {
    const a = pts[i] as Point;
    return Math.hypot(b.x - a.x, b.y - a.y);
  });
  const total = lengths.reduce((sum, l) => sum + l, 0);
  let nearest = Number.POSITIVE_INFINITY;
  let before = 0;
  lengths.forEach((l, i) => {
    const a = pts[i] as Point;
    const b = pts[i + 1] as Point;
    const d = distanceToStretch(origin, a, b);
    if (l > 0 && d < nearest - 1e-6) {
      nearest = d;
      const t = clamp(
        ((origin.x - a.x) * (b.x - a.x) + (origin.y - a.y) * (b.y - a.y)) / l ** 2,
        0,
        1,
      );
      share = (before + t * l) / total;
      dir = { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
    }
    before += l;
  });
  // Rails side by side tell their way by their direction there; across each other, by their ends.
  const along = dir.x * leadDir.x + dir.y * leadDir.y;
  if (Math.abs(along) > 0.5) way = along > 0 ? 1 : -1;
  return { share, way, length, dir };
}

/**
 * Where the numbered stops of a step of several phases are drawn. Stops of rails that share their
 * middle, or run side by side there, are set out in a row across the middle of the first rail,
 * each on its own rail. A row that covers something of its view (`stopCost`) is slid along its
 * rails to where it covers least, or set closer together. Shared by the labels (`resolve.ts`),
 * the callouts and the drawing (`build.ts`).
 */
export function stopPlacements<T extends { path: Rail }>(
  phases: ReadonlyArray<readonly T[]>,
  surroundings: StopSurroundings,
): Array<{ packet: T; phase: number; at: Point }> {
  if (phases.length < 2) return [];
  // Phases that share a rail, or ride rails that run side by side, would stack their numbers
  // at the middle, in either direction.
  const places: Array<{ at: Point; stops: Array<{ packet: T; phase: number }> }> = [];
  phases.forEach((packets, phase) => {
    for (const packet of packets) {
      const mid = pointAt(packet.path, 0.5);
      let place = places.find((p) => Math.hypot(p.at.x - mid.x, p.at.y - mid.y) < STOP_REACH);
      if (!place) {
        place = { at: mid, stops: [] };
        places.push(place);
      }
      place.stops.push({ packet, phase });
    }
  });
  const taken: Point[] = [];
  // A stop lies within its rail's box: an area a disc grown by `STOP_MARGIN` (and a unit for
  // rounding) does not reach from there adds nothing to what it covers, and is passed over.
  const byRail = new Map<Rail, StopSurroundings>();
  /** The surroundings of the stops of a rail. */
  const around = (path: Route): StopSurroundings => {
    let cut = byRail.get(path);
    if (!cut) {
      const b = boundsOf(path.points);
      const by = STOP_RADIUS + STOP_MARGIN / 2 + 1;
      const closed = surroundings.closed.filter(
        (r) =>
          r.x - b.maxX < by &&
          b.minX - r.x - r.width < by &&
          r.y - b.maxY < by &&
          b.minY - r.y - r.height < by,
      );
      cut = { ...surroundings, closed };
      byRail.set(path, cut);
    }
    return cut;
  };
  return places.flatMap(({ at: origin, stops }) => {
    const [first] = stops;
    if (!first) return [];
    const leadStart = railEnds(first.packet.path).start;
    const lead = rowSlot(first.packet.path, origin, { x: 0, y: 0 }, leadStart);
    const leadLength = lead.length;
    const slots = stops.map(({ packet }, i) =>
      i === 0 ? { ...lead, share: 0.5, way: 1 } : rowSlot(packet.path, origin, lead.dir, leadStart),
    );
    const spaced = (apart: number) => stops.map((_, i) => (i - (stops.length - 1) / 2) * apart);
    // Evenly spaced around the middle, on a short rail within the middle four fifths of it.
    const offsets = spaced(
      stops.length > 1 ? Math.min(STOP_SPACING, (0.8 * leadLength) / (stops.length - 1)) : 0,
    );
    const sharesAt = (at: readonly number[], shift: number) =>
      slots.map(({ share, way, length }, i) => share + (way * ((at[i] ?? 0) + shift)) / length);
    const row = (at: readonly number[], shift: number) => {
      const shares = sharesAt(at, shift);
      return stops.map(({ packet, phase }, i) => ({
        packet,
        phase,
        at: pointAt(packet.path, shares[i] ?? 0.5),
      }));
    };
    const costOf = (placed: ReturnType<typeof row>): number => {
      let cost = 0;
      placed.forEach(({ packet, at }, i) => {
        if ('points' in packet.path) {
          cost +=
            stopCost(at, packet.path, around(packet.path)) +
            STOP_MARGIN_WEIGHT * stopCost(at, packet.path, around(packet.path), STOP_MARGIN);
        }
        const near = (other: Point): void => {
          const d = Math.hypot(other.x - at.x, other.y - at.y);
          if (d < STOP_APART + STOP_MARGIN) {
            cost += STOP_ON_STOP * (d < STOP_APART ? 1 : STOP_MARGIN_WEIGHT);
          }
        };
        for (const other of taken) near(other);
        for (let k = 0; k < i; k++) near((placed[k] as (typeof placed)[number]).at);
      });
      return cost;
    };
    let best = row(offsets, 0);
    let bestCost = costOf(best);
    // A row that covers less than a shared stretch stays where it is.
    if (bestCost >= STOP_ON_SHARED && 'points' in first.packet.path) {
      // Along the rails both ways from the middle, a unit at a time (more on a long rail): between a
      // node's labels and a line across there may be just the room a stop takes.
      const step = Math.max(1, (leadLength * 0.42) / STOP_SLIDES);
      const search = (at: readonly number[], extra: number): void => {
        for (let k = extra > 0 ? 0 : 1; k <= STOP_SLIDES && k * STOP_SLIDE_COST < bestCost; k++) {
          for (const shift of k === 0 ? [0] : [k * step, -k * step]) {
            if (sharesAt(at, shift).some((s) => s < 0.06 || s > 0.94)) continue;
            const placed = row(at, shift);
            const cost = costOf(placed) + k * STOP_SLIDE_COST + extra;
            if (cost < bestCost) {
              best = placed;
              bestCost = cost;
            }
          }
        }
      };
      search(offsets, 0);
      // A row that still covers something: its stops closer together, just apart.
      if (stops.length > 1) search(spaced(STOP_APART), 1);
    }
    for (const { at } of best) taken.push(at);
    return best;
  });
}
