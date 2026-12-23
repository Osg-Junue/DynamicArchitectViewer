import { LONG, type RailMeasure } from '../layout/routerHook';
import type { Point, Rail } from './geometry';

/** What the length of rails is counted in, as it is foretold (`UNIT` in `layout/flow/estimate.ts`). */
const RAIL_UNIT = 212;

export interface RoutedEdgeLike {
  from: string;
  to: string;
  path: Rail;
  /** Its line, and whether it has an arrowhead at each end: what tells the rails of a trunk. */
  style?: string;
  bothWays?: boolean;
}

function side(p: Point, q: Point, r: Point): number {
  return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
}

function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** Rails that run as one line are drawn on the same place: places are told apart by eighths of a px. */
const PLACE = 8;
const placeOf = (v: number): number => Math.round(v * PLACE);
/** A point as one number. */
const spotOf = (x: number, y: number): number => placeOf(x) * 0x2000000 + placeOf(y);

/** A straight piece of a rail, from one of its points to the next. */
export type Piece = readonly [Point, Point];

/**
 * How long the pieces are as they are drawn: a stretch that several run on counts once, as the eye
 * sees one line there (the rails of a trunk).
 */
export function drawnLength(pieces: Iterable<Piece>): number {
  let length = 0;
  const lines = new Map<number, Array<[number, number]>>();
  for (const [a, b] of pieces) {
    const level = a.y === b.y;
    if (!level && a.x !== b.x) {
      length += Math.hypot(b.x - a.x, b.y - a.y);
      continue;
    }
    const line = level ? 2 * placeOf(a.y) : 2 * placeOf(a.x) + 1;
    const [p, q] = level ? [a.x, b.x] : [a.y, b.y];
    const stretch: [number, number] = p < q ? [p, q] : [q, p];
    const list = lines.get(line);
    if (list) list.push(stretch);
    else lines.set(line, [stretch]);
  }
  for (const list of lines.values()) {
    if (list.length > 1) list.sort((s, t) => s[0] - t[0]);
    let reached = Number.NEGATIVE_INFINITY;
    for (const [from, to] of list) {
      if (to > reached) length += to - Math.max(from, reached);
      reached = Math.max(reached, to);
    }
  }
  return length;
}

/** The way from `p` to `q`, as one bit: right, left, down or up. */
const wayBit = (p: Point, q: Point): number =>
  q.x > p.x ? 1 : q.x < p.x ? 2 : q.y > p.y ? 4 : q.y < p.y ? 8 : 0;

/**
 * Where rail `b` comes onto rail `a` anew, both followed from the node they have in common: the places
 * where they begin to run on one another after each has gone another way.
 */
function meetsAgain(a: readonly Point[], b: readonly Point[]): Point[] {
  const found: Point[] = [];
  const near = (p: Point, q: Point): boolean =>
    Math.abs(p.x - q.x) < 1 / PLACE && Math.abs(p.y - q.y) < 1 / PLACE;
  // how far the two have run on one another: at first, as far as where both begin
  let along = near(a[0] as Point, b[0] as Point) ? (a[0] as Point) : undefined;
  for (let i = 1; i < a.length; i++) {
    const p = a[i - 1] as Point;
    const q = a[i] as Point;
    const level = p.y === q.y;
    if (!level && p.x !== q.x) continue;
    const at = (o: Point): number => (level ? o.x : o.y);
    const off = (o: Point): number => Math.abs(level ? o.y - p.y : o.x - p.x);
    const sign = Math.sign(at(q) - at(p));
    const runs: Array<[number, number]> = [];
    for (let j = 1; j < b.length; j++) {
      const s = b[j - 1] as Point;
      const t = b[j] as Point;
      if (off(s) >= 1 / PLACE || off(t) >= 1 / PLACE || (at(t) - at(s)) * sign <= 0) continue;
      const lo = Math.max(at(p) * sign, at(s) * sign);
      const hi = Math.min(at(q) * sign, at(t) * sign);
      if (hi - lo >= 1) runs.push([lo * sign, hi * sign]);
    }
    runs.sort((u, v) => (u[0] - v[0]) * sign);
    for (const [from, to] of runs) {
      const place = (v: number): Point => (level ? { x: v, y: p.y } : { x: p.x, y: v });
      if (!along || !near(along, place(from))) found.push(place(from));
      along = place(to);
    }
  }
  return found;
}

/**
 * Measures drawn overview rail metrics (`crossings`, `sharedCrossings`, `railBends`,
 * `railWinds`, `railLen`, `railLong`, `railLeft`, and `y1 = ln(crossings + 1) + ln(railBends + 1)`) from routed overview edges.
 *
 * Counted is what is drawn: the rails of a trunk are one line as far as they run on one another, so a
 * stretch, a corner and a crossing that several of them have in common count once.
 */
export function measureRailsFromEdges(
  edges: readonly RoutedEdgeLike[],
): Omit<RailMeasure, 'zonesPassed'> {
  const rails: Array<{
    from: string;
    to: string;
    pts: readonly Point[];
    /** The rails of one node, one line and one way lie on one trunk; none for a two-way rail. */
    line: string | undefined;
    x0: number;
    x1: number;
    y0: number;
    y1: number;
  }> = [];

  const pieces: Piece[] = [];
  let long = 0;
  const corners = new Set<number>();
  const winding = new Set<number>();

  for (const edge of edges) {
    if (!('points' in edge.path)) continue;
    const pts = edge.path.points;
    if (pts.length === 0) continue;
    const p0 = pts[0] as Point;
    let x0 = p0.x;
    let x1 = p0.x;
    let y0 = p0.y;
    let y1 = p0.y;
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1] as Point;
      const b = pts[i] as Point;
      if (b.x < x0) x0 = b.x;
      if (b.x > x1) x1 = b.x;
      if (b.y < y0) y0 = b.y;
      if (b.y > y1) y1 = b.y;
      pieces.push([a, b]);
      run += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
      const c = pts[i + 1];
      if (c) {
        // a corner is the place and the two ways it joins: a trunk that parts to both sides has two
        const corner = spotOf(b.x, b.y) * 16 + (wayBit(b, a) | wayBit(b, c));
        corners.add(corner);
        if (i > 2) winding.add(corner);
      }
    }
    long += Math.max(0, run / RAIL_UNIT - LONG);
    const line = edge.bothWays ? undefined : edge.style;
    rails.push({ from: edge.from, to: edge.to, pts, line, x0, x1, y0, y1 });
  }

  // where two rails cross, and whether two without a common end do there
  const spots = new Map<number, boolean>();
  for (let i = 0; i < rails.length; i++) {
    const a = rails[i] as (typeof rails)[number];
    const pa = a.pts;
    for (let j = i + 1; j < rails.length; j++) {
      const b = rails[j] as (typeof rails)[number];
      if (a.x1 < b.x0 || b.x1 < a.x0 || a.y1 < b.y0 || b.y1 < a.y0) continue;
      let shared = 0;
      if (b.from === a.from || b.from === a.to) shared++;
      if (b.to === a.from || b.to === a.to) shared++;
      if (shared === 2) continue;
      const cross = (x: number, y: number): void => {
        const spot = spotOf(x, y);
        if (shared === 0) spots.set(spot, true);
        else if (!spots.has(spot)) spots.set(spot, false);
      };
      if (a.line !== undefined && a.line === b.line && (a.from === b.from || a.to === b.to)) {
        const way =
          a.from === b.from ? [a.pts, b.pts] : [[...a.pts].reverse(), [...b.pts].reverse()];
        const [one, other] = way as [readonly Point[], readonly Point[]];
        for (const { x, y } of meetsAgain(one, other)) cross(x, y);
      }
      const pb = b.pts;
      for (let s = 1; s < pa.length; s++) {
        const a0 = pa[s - 1] as Point;
        const a1 = pa[s] as Point;
        const aH = a0.y === a1.y;
        const aV = a0.x === a1.x;
        const ax0 = Math.min(a0.x, a1.x);
        const ax1 = Math.max(a0.x, a1.x);
        const ay0 = Math.min(a0.y, a1.y);
        const ay1 = Math.max(a0.y, a1.y);
        if (ax1 < b.x0 || ax0 > b.x1 || ay1 < b.y0 || ay0 > b.y1) continue;
        for (let t = 1; t < pb.length; t++) {
          const b0 = pb[t - 1] as Point;
          const b1 = pb[t] as Point;
          if (aH) {
            if (b0.y === b1.y) continue;
            if (b0.x === b1.x) {
              if (
                b0.x > ax0 &&
                b0.x < ax1 &&
                a0.y > Math.min(b0.y, b1.y) &&
                a0.y < Math.max(b0.y, b1.y)
              ) {
                cross(b0.x, a0.y);
              }
              continue;
            }
          } else if (aV) {
            if (b0.x === b1.x) continue;
            if (b0.y === b1.y) {
              if (
                a0.x > Math.min(b0.x, b1.x) &&
                a0.x < Math.max(b0.x, b1.x) &&
                b0.y > ay0 &&
                b0.y < ay1
              ) {
                cross(a0.x, b0.y);
              }
              continue;
            }
          }
          if (segmentsCross(a0, a1, b0, b1)) {
            const on = side(b0, b1, a0) / (side(b0, b1, a0) - side(b0, b1, a1));
            cross(a0.x + on * (a1.x - a0.x), a0.y + on * (a1.y - a0.y));
          }
        }
      }
    }
  }
  let crossings = 0;
  for (const unrelated of spots.values()) if (unrelated) crossings++;

  const units = (length: number): number => Math.round((length / RAIL_UNIT) * 1000) / 1000;
  return {
    crossings,
    sharedCrossings: spots.size - crossings,
    railBends: corners.size,
    railWinds: winding.size,
    railLong: long,
    railLen: units(drawnLength(pieces)),
    railLeft: units(drawnLength(pieces.filter(([a, b]) => b.x < a.x))),
    y1: Math.log(crossings + 1) + Math.log(corners.size + 1),
  };
}
