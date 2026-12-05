import type { RailMeasure } from '../layout/routerHook';
import type { Point, Rail } from './geometry';

/** Horizontal pitch between adjacent columns (176px node + 36px gap), used for rail length units. */
const RAIL_PITCH = 212;

export interface RoutedEdgeLike {
  from: string;
  to: string;
  path: Rail;
}

function side(p: Point, q: Point, r: Point): number {
  return (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
}

function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/**
 * Measures drawn overview rail metrics (`crossings`, `sharedCrossings`, `railBends`, `railLen`,
 * `railLeft`, and `y1 = ln(crossings + 1) + ln(railBends + 1)`) from routed overview edges.
 */
export function measureRailsFromEdges(edges: readonly RoutedEdgeLike[]): Omit<RailMeasure, 'pin'> {
  const rails: Array<{
    from: string;
    to: string;
    pts: readonly Point[];
    x0: number;
    x1: number;
    y0: number;
    y1: number;
  }> = [];

  let railBends = 0;
  let length = 0;
  let left = 0;
  const tangled = new Map<string, number>();
  // the ends of the rails on each face of a node, by where they stand along the face
  const ends = new Map<string, number[]>();
  const end = (id: string, at: Point | undefined, next: Point | undefined): void => {
    if (!at || !next) return;
    const level = Math.abs(next.x - at.x) > Math.abs(next.y - at.y);
    const key = `${id}|${level ? (next.x > at.x ? 'r' : 'l') : next.y > at.y ? 'b' : 't'}`;
    let list = ends.get(key);
    if (!list) {
      list = [];
      ends.set(key, list);
    }
    list.push(level ? at.y : at.x);
  };

  for (const edge of edges) {
    if (!('points' in edge.path)) continue;
    const pts = edge.path.points;
    if (pts.length === 0) continue;
    const p0 = pts[0] as Point;
    let x0 = p0.x;
    let x1 = p0.x;
    let y0 = p0.y;
    let y1 = p0.y;
    railBends += Math.max(0, pts.length - 2);
    end(edge.from, pts[0], pts[1]);
    end(edge.to, pts[pts.length - 1], pts[pts.length - 2]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1] as Point;
      const b = pts[i] as Point;
      if (b.x < x0) x0 = b.x;
      if (b.x > x1) x1 = b.x;
      if (b.y < y0) y0 = b.y;
      if (b.y > y1) y1 = b.y;
      length += Math.hypot(b.x - a.x, b.y - a.y) / RAIL_PITCH;
      if (b.x < a.x) left += (a.x - b.x) / RAIL_PITCH;
    }
    rails.push({ from: edge.from, to: edge.to, pts, x0, x1, y0, y1 });
  }

  let crossings = 0;
  let sharedCrossings = 0;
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
      let count = 0;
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
                count++;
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
                count++;
              }
              continue;
            }
          }
          if (segmentsCross(a0, a1, b0, b1)) count++;
        }
      }
      if (shared === 0) crossings += count;
      else sharedCrossings += count;
      if (count > 0) {
        // each end of the one with each end of the other: two nodes whose rails cross
        for (const x of [a.from, a.to])
          for (const y of [b.from, b.to])
            if (x !== y) {
              const key = x < y ? `${x}|${y}` : `${y}|${x}`;
              tangled.set(key, (tangled.get(key) ?? 0) + count);
            }
      }
    }
  }

  // two ends at one point are one arrowhead of a shared trunk; closer than two rail widths, they nearly touch
  let crowdedEnds = 0;
  for (const list of ends.values()) {
    const at = [...new Set(list.map((v) => Math.round(v * 10) / 10))].sort((a, b) => a - b);
    for (let i = 1; i < at.length; i++)
      if ((at[i] as number) - (at[i - 1] as number) < 6) crowdedEnds++;
  }

  return {
    crossings,
    sharedCrossings,
    railBends,
    tangled,
    crowdedEnds,
    railLen: Math.round(length * 1000) / 1000,
    railLeft: Math.round(left * 1000) / 1000,
    y1: Math.log(crossings + 1) + Math.log(railBends + 1),
  };
}
