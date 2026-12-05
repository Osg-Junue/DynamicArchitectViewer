import type { RailMeasure } from '../layout/routerHook';
import type { Point, Rail } from './geometry';

/** Horizontal pitch between adjacent columns (176px node + 36px gap), used for rail length units. */
const RAIL_PITCH = 212;

type Pt = readonly [number, number];

export interface RoutedEdgeLike {
  from: string;
  to: string;
  path: Rail;
}

function side(p: Pt, q: Pt, r: Pt): number {
  return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
}

function segmentsCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/**
 * Measures drawn overview rail metrics (`crossings`, `sharedCrossings`, `railBends`, `railLen`,
 * `railLeft`, and `y1 = ln(crossings + 1) + ln(railBends + 1)`) from routed overview edges.
 */
export function measureRailsFromEdges(edges: readonly RoutedEdgeLike[]): Omit<RailMeasure, 'pin'> {
  const rails: Array<{ from: string; to: string; pts: Pt[] }> = [];
  for (const edge of edges) {
    if ('points' in edge.path && edge.path.points.length > 0) {
      rails.push({
        from: edge.from,
        to: edge.to,
        pts: edge.path.points.map((p: Point): Pt => [p.x, p.y]),
      });
    }
  }

  let railBends = 0;
  let length = 0;
  let left = 0;
  const tangled = new Map<string, number>();
  // the ends of the rails on each face of a node, by where they stand along the face
  const ends = new Map<string, number[]>();
  const end = (id: string, at: Pt | undefined, next: Pt | undefined): void => {
    if (!at || !next) return;
    const level = Math.abs(next[0] - at[0]) > Math.abs(next[1] - at[1]);
    const side = level ? (next[0] > at[0] ? 'r' : 'l') : next[1] > at[1] ? 'b' : 't';
    const key = `${id}|${side}`;
    const list = ends.get(key) ?? [];
    list.push(level ? at[1] : at[0]);
    ends.set(key, list);
  };
  for (const rail of rails) {
    const { pts } = rail;
    railBends += Math.max(0, pts.length - 2);
    end(rail.from, pts[0], pts[1]);
    end(rail.to, pts[pts.length - 1], pts[pts.length - 2]);
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      if (!p0 || !p1) continue;
      length += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / RAIL_PITCH;
      if (p1[0] < p0[0]) left += (p0[0] - p1[0]) / RAIL_PITCH;
    }
  }

  let crossings = 0;
  let sharedCrossings = 0;
  for (let i = 0; i < rails.length; i++) {
    const a = rails[i];
    if (!a) continue;
    for (let j = i + 1; j < rails.length; j++) {
      const b = rails[j];
      if (!b) continue;
      let shared = 0;
      if (b.from === a.from || b.from === a.to) shared++;
      if (b.to === a.from || b.to === a.to) shared++;
      if (shared === 2) continue;
      let count = 0;
      const pa = a.pts;
      const pb = b.pts;
      for (let s = 1; s < pa.length; s++) {
        const a0 = pa[s - 1];
        const a1 = pa[s];
        if (!a0 || !a1) continue;
        for (let t = 1; t < pb.length; t++) {
          const b0 = pb[t - 1];
          const b1 = pb[t];
          if (b0 && b1 && segmentsCross(a0, a1, b0, b1)) count++;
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
