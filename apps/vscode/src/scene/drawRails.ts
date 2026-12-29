/**
 * The rails of a scene: each edge's path with its arrowheads, a gap where it passes under another,
 * one path for rails that run on one trunk, and the flows that run along dashed rails.
 */
import { type Point, type Route, type RoutePiece, round, routePieces, svgPath } from './geometry';
import { paint, THEME_COLOR } from './paint';
import type { ResolvedEdge } from './resolve';
import { h, type VElement } from './vnode';

export type Interval = readonly [start: number, end: number];

/** Removes `gaps` from `[lo, hi]`, returning remaining solid intervals in ascending order. */
export function subtractIntervals(lo: number, hi: number, gaps: readonly Interval[]): Interval[] {
  if (hi <= lo) return [];
  const clamped: Array<[number, number]> = [];
  for (const [a, b] of gaps) {
    const s = Math.max(lo, a);
    const e = Math.min(hi, b);
    if (e > s) clamped.push([s, e]);
  }
  if (clamped.length === 0) return [[lo, hi]];
  clamped.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [clamped[0] as [number, number]];
  for (let i = 1; i < clamped.length; i++) {
    const prev = merged[merged.length - 1] as [number, number];
    const curr = clamped[i] as [number, number];
    if (curr[0] <= prev[1]) prev[1] = Math.max(prev[1], curr[1]);
    else merged.push(curr);
  }
  const out: Interval[] = [];
  let cursor = lo;
  for (const [s, e] of merged) {
    if (s > cursor) out.push([cursor, s]);
    cursor = Math.max(cursor, e);
  }
  if (cursor < hi) out.push([cursor, hi]);
  return out;
}

const ARROW = 'url(#dav-arrow)';

/** Half-width of a crossing gap along the under-passing rail (3 px rail + 1.5 px round caps => 3 px clear air on each side). */
const CROSSING_GAP_HALF = 6;
/** Merge consecutive crossing gaps closer than this so short solid specks never appear between parallel rails. */
const CROSSING_GAP_MERGE = 6;
/** Minimum distance from a segment endpoint to count as an interior crossing (excludes T-junctions & corners). */
const CROSSING_END_TOL = 1.5;
/** A rail that ends this near beside another touches it with its round cap (half a rail's width). */
const TOUCH = 1.5;
/** Keep arrowheads, station ports, and rounded corners intact beside a crossing gap. */
const CROSSING_ARROW_CLEAR = 11;
const CROSSING_PORT_CLEAR = 3;
const CROSSING_CORNER_CLEAR = 0.5;
/**
 * A solid piece between two gaps shorter than this reads as a dash, and the rail as a dashed one: three
 * gaps' length.
 */
const DASH = 6 * CROSSING_GAP_HALF;
/** How far back from its tip an arrowhead reaches along its rail (`buildDefs`). */
const HEAD_LENGTH = 14;

type CrossingGaps = ReadonlyMap<string, readonly number[]>;

function arrowStart(e: ResolvedEdge): string | undefined {
  return e.direction === 'bidirectional' ? ARROW : undefined;
}

function crossingGapKey(
  emphasized: boolean,
  style: ResolvedEdge['style'],
  axis: 'h' | 'v',
  fixedKey: number,
): string {
  return `${emphasized ? 1 : 0}|${style}|${axis}:${fixedKey}`;
}

function overPasses(
  aStyle: ResolvedEdge['style'],
  aEmph: boolean,
  bStyle: ResolvedEdge['style'],
  bEmph: boolean,
  aIsHoriz: boolean,
): boolean {
  if (aEmph !== bEmph) return aEmph;
  if (aStyle !== bStyle) return aStyle === 'solid';
  return aIsHoriz;
}

/**
 * Whether the gap of a crossing at `c` can be cut in a straight stretch drawn from `lo` to `hi`: clear of
 * its ends by their margins (a port, a corner, an arrowhead), and of what is kept whole on it (where a
 * branch joins, the stem of an arrowhead).
 */
function gapFits(
  c: number,
  lo: number,
  hi: number,
  marginLo: number,
  marginHi: number,
  kept?: readonly Interval[],
): boolean {
  const a = c - CROSSING_GAP_HALF;
  const b = c + CROSSING_GAP_HALF;
  if (a < lo + marginLo || b > hi - marginHi) return false;
  return !kept?.some(([pLo, pHi]) => a < pHi && b > pLo);
}

function straightSolids(
  p0: Point,
  p1: Point,
  style: ResolvedEdge['style'],
  emphasized: boolean,
  marginStart: number,
  marginEnd: number,
  gapsByLine: CrossingGaps,
  protectedIntervals?: readonly Interval[],
): { axis: 'h' | 'v'; dir: 1 | -1; solids: Interval[] } | undefined {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  if (Math.hypot(dx, dy) <= 0.05) return undefined;
  const axis: 'h' | 'v' | null = Math.abs(dy) <= 0.05 ? 'h' : Math.abs(dx) <= 0.05 ? 'v' : null;
  if (!axis) return undefined;
  const fixedKey = Math.round((axis === 'h' ? p0.y : p0.x) * 10);
  const crossings = gapsByLine.get(crossingGapKey(emphasized, style, axis, fixedKey));
  if (!crossings || crossings.length === 0) return undefined;

  const start = axis === 'h' ? p0.x : p0.y;
  const end = axis === 'h' ? p1.x : p1.y;
  const dir: 1 | -1 = end >= start ? 1 : -1;
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  const marginLo = dir > 0 ? marginStart : marginEnd;
  const marginHi = dir > 0 ? marginEnd : marginStart;

  const rawGaps: Array<[number, number]> = [];
  for (const c of crossings) {
    if (!gapFits(c, lo, hi, marginLo, marginHi, protectedIntervals)) continue;
    rawGaps.push([c - CROSSING_GAP_HALF, c + CROSSING_GAP_HALF]);
  }
  if (rawGaps.length === 0) return undefined;

  rawGaps.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const mergedGaps: Array<[number, number]> = [rawGaps[0] as [number, number]];
  for (let i = 1; i < rawGaps.length; i++) {
    const prev = mergedGaps[mergedGaps.length - 1] as [number, number];
    const curr = rawGaps[i] as [number, number];
    const bridgesProtected =
      protectedIntervals?.some(([pLo, pHi]) => pLo <= curr[0] && pHi >= prev[1]) ?? false;
    if (curr[0] <= prev[1] + CROSSING_GAP_MERGE && !bridgesProtected) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      mergedGaps.push(curr);
    }
  }

  const solids = subtractIntervals(lo, hi, mergedGaps);
  if (solids.length === 0) return undefined;
  if (dir < 0) solids.reverse();
  return { axis, dir, solids };
}

function emitStraightCmds(
  p0: Point,
  p1: Point,
  style: ResolvedEdge['style'],
  emphasized: boolean,
  marginStart: number,
  marginEnd: number,
  gapsByLine: CrossingGaps,
  protectedIntervals?: readonly Interval[],
): string[] {
  const split = straightSolids(
    p0,
    p1,
    style,
    emphasized,
    marginStart,
    marginEnd,
    gapsByLine,
    protectedIntervals,
  );
  if (!split) return [`L ${fmtPt(p1)}`];
  const { axis, dir, solids } = split;
  const pt = (along: number): Point =>
    axis === 'h' ? { x: along, y: p0.y } : { x: p0.x, y: along };
  const cmds: string[] = [];
  solids.forEach(([a, b], idx) => {
    const segStart = dir > 0 ? a : b;
    const segEnd = dir > 0 ? b : a;
    if (idx > 0) cmds.push(`M ${fmtPt(pt(segStart))}`);
    cmds.push(idx === solids.length - 1 ? `L ${fmtPt(p1)}` : `L ${fmtPt(pt(segEnd))}`);
  });
  return cmds;
}

const roundPt = (p: Point): Point => ({ x: round(p.x), y: round(p.y) });

function appendStraightPieces(
  out: DrawnPiece[],
  at: Point,
  p0: Point,
  p1: Point,
  style: ResolvedEdge['style'],
  emphasized: boolean,
  marginStart: number,
  marginEnd: number,
  gapsByLine: CrossingGaps,
  protectedIntervals?: readonly Interval[],
): Point {
  const split = straightSolids(
    p0,
    p1,
    style,
    emphasized,
    marginStart,
    marginEnd,
    gapsByLine,
    protectedIntervals,
  );
  if (!split) {
    const to = roundPt(p1);
    out.push({ from: at, to });
    return to;
  }
  const { axis, dir, solids } = split;
  const ry = round(p0.y);
  const rx = round(p0.x);
  const pt = (along: number): Point =>
    axis === 'h' ? { x: round(along), y: ry } : { x: rx, y: round(along) };
  let cur = at;
  const last = solids.length - 1;
  for (let idx = 0; idx < solids.length; idx++) {
    const [a, b] = solids[idx] as Interval;
    const segStart = dir > 0 ? a : b;
    const segEnd = dir > 0 ? b : a;
    if (idx > 0) cur = pt(segStart);
    const to = idx === last ? roundPt(p1) : pt(segEnd);
    out.push({ from: cur, to });
    cur = to;
  }
  return cur;
}

/**
 * A straight stretch of a rail as it is drawn, and where a crossing gap may be cut in it: no nearer
 * its ends than their margins, and not over what is kept whole on it.
 */
interface Run {
  /** The line it lies on: `h:` or `v:` and where, in tenths. */
  line: string;
  lo: number;
  hi: number;
  marginLo: number;
  marginHi: number;
  kept?: readonly Interval[] | undefined;
}

function runOf(
  from: Point,
  to: Point,
  marginStart: number,
  marginEnd: number,
  kept?: readonly Interval[],
): Run | undefined {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (Math.hypot(dx, dy) <= 0.05) return undefined;
  const level = Math.abs(dy) <= 0.05;
  if (!level && Math.abs(dx) > 0.05) return undefined;
  const start = level ? from.x : from.y;
  const end = level ? to.x : to.y;
  const ahead = end >= start;
  return {
    line: `${level ? 'h' : 'v'}:${Math.round((level ? from.y : from.x) * 10)}`,
    lo: Math.min(start, end),
    hi: Math.max(start, end),
    marginLo: ahead ? marginStart : marginEnd,
    marginHi: ahead ? marginEnd : marginStart,
    kept,
  };
}

/** How far a crossing gap keeps from the two ends of the `i`th piece of a route drawn on its own. */
function routeMargins(
  e: ResolvedEdge,
  pieces: readonly RoutePiece[],
  i: number,
): [start: number, end: number] {
  return [
    i === 0
      ? e.direction === 'bidirectional'
        ? CROSSING_ARROW_CLEAR
        : CROSSING_PORT_CLEAR
      : pieces[i - 1]?.via
        ? CROSSING_CORNER_CLEAR
        : CROSSING_PORT_CLEAR,
    i === pieces.length - 1
      ? CROSSING_ARROW_CLEAR
      : pieces[i + 1]?.via
        ? CROSSING_CORNER_CLEAR
        : CROSSING_PORT_CLEAR,
  ];
}

/** The straight stretches of a route drawn on its own. */
function routeRuns(e: ResolvedEdge, pieces?: readonly RoutePiece[]): Run[] {
  if (!('points' in e.path) || e.path.points.length < 2) return [];
  const ps = pieces ?? routePieces(e.path as Route);
  const runs: Run[] = [];
  ps.forEach((piece, i) => {
    if (piece.via) return;
    const run = runOf(piece.from, piece.to, ...routeMargins(e, ps, i));
    if (run) runs.push(run);
  });
  return runs;
}

function formatOrthogonalRoute(
  e: ResolvedEdge,
  gapsByLine: CrossingGaps,
  cachedPieces?: readonly RoutePiece[],
): string {
  if (!('points' in e.path) || e.path.points.length < 2) return svgPath(e.path);
  const route = e.path as Route;
  const pieces = cachedPieces ?? routePieces(route);
  const first = pieces[0];
  if (!first) return svgPath(route);
  const emphasized = e.color !== THEME_COLOR.edge;
  const cmds = [`M ${fmtPt(first.from)}`];
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i] as (typeof pieces)[number];
    if (piece.via) {
      cmds.push(`Q ${fmtPt(piece.via)} ${fmtPt(piece.to)}`);
      continue;
    }
    const [marginStart, marginEnd] = routeMargins(e, pieces, i);
    cmds.push(
      ...emitStraightCmds(
        piece.from,
        piece.to,
        e.style,
        emphasized,
        marginStart,
        marginEnd,
        gapsByLine,
      ),
    );
  }
  return cmds.join(' ');
}

function railPath(
  d: string,
  stroke: string,
  dashed: boolean,
  markerEnd: string | undefined,
  markerStart?: string,
  edge?: string,
  dashOffset?: number,
): VElement {
  return h('path', {
    d,
    fill: 'none',
    stroke,
    'stroke-dasharray': dashed ? '1 9' : undefined,
    'stroke-dashoffset': dashOffset,
    'stroke-linecap': 'round',
    'marker-end': markerEnd,
    'marker-start': markerStart,
    class: edge ? 'dav-flow' : 'dav-rail',
    'data-edge': edge,
  });
}

type AxisDir = readonly [dx: number, dy: number];
const sameDir = (a: AxisDir, b: AxisDir): boolean => a[0] === b[0] && a[1] === b[1];
const revDir = (d: AxisDir): AxisDir => [d[0] === 0 ? 0 : -d[0], d[1] === 0 ? 0 : -d[1]];
const ptKey = (p: Point): string => `${Math.round(p.x * 10)},${Math.round(p.y * 10)}`;
const fmtPt = (p: Point): string => `${round(p.x)} ${round(p.y)}`;
const cornerKey = (a: Point, v: Point, b: Point): string => {
  const ka = ptKey(a);
  const kb = ptKey(b);
  return ka <= kb ? `${ka}|${ptKey(v)}|${kb}` : `${kb}|${ptKey(v)}|${ka}`;
};

interface StraightSeg {
  axis: 'h' | 'v';
  fixedKey: number;
  lo: number;
  hi: number;
  edgeIdx: number;
}

interface CornerArc {
  from: Point;
  via: Point;
  to: Point;
}

interface ArrowTip {
  tip: Point;
  tipKey: string;
  dir: AxisDir;
}

interface DrawPrim {
  p0: Point;
  via?: Point | undefined;
  p1: Point;
  k0: string;
  k1: string;
  out0: AxisDir;
  in1: AxisDir;
}

interface DrawnChain {
  segs: DrawPrim[];
  startKey: string;
  startOutDir: AxisDir;
  endKey: string;
  endInDir: AxisDir;
  markerStart?: string;
  markerEnd?: string;
}

interface MergedStraight {
  compId: number;
  axis: 'h' | 'v';
  fixedKey: number;
  lo: number;
  hi: number;
  style: ResolvedEdge['style'];
  emphasized: boolean;
  hasCornerLo: boolean;
  hasCornerHi: boolean;
  /** Where gaps are cut in it (`computeCrossingGaps`). */
  cuts?: number[];
}

interface OrthogonalEdgeInfo {
  edgeIdx: number;
  edge: ResolvedEdge;
  pieces: readonly RoutePiece[];
  straights: StraightSeg[];
  corners: CornerArc[];
  arrows: ArrowTip[];
}

function extractOrthogonalEdge(edgeIdx: number, edge: ResolvedEdge): OrthogonalEdgeInfo | null {
  if (!('points' in edge.path) || edge.path.points.length < 2) return null;
  const route = edge.path as Route;
  const pieces = routePieces(route);
  const straights: StraightSeg[] = [];
  const corners: CornerArc[] = [];
  for (const piece of pieces) {
    if (piece.via) {
      corners.push({ from: piece.from, via: piece.via, to: piece.to });
      continue;
    }
    const dx = piece.to.x - piece.from.x;
    const dy = piece.to.y - piece.from.y;
    if (Math.hypot(dx, dy) <= 0.05) continue;
    if (Math.abs(dy) <= 0.05) {
      straights.push({
        axis: 'h',
        fixedKey: Math.round(piece.from.y * 10),
        lo: Math.min(piece.from.x, piece.to.x),
        hi: Math.max(piece.from.x, piece.to.x),
        edgeIdx,
      });
    } else if (Math.abs(dx) <= 0.05) {
      straights.push({
        axis: 'v',
        fixedKey: Math.round(piece.from.x * 10),
        lo: Math.min(piece.from.y, piece.to.y),
        hi: Math.max(piece.from.y, piece.to.y),
        edgeIdx,
      });
    } else {
      return null;
    }
  }
  const arrows: ArrowTip[] = [];
  const pts = route.points;
  for (let i = pts.length - 1; i >= 1; i--) {
    const end = pts[i] as Point;
    const prev = pts[i - 1] as Point;
    if (Math.hypot(end.x - prev.x, end.y - prev.y) > 0.05) {
      arrows.push({
        tip: end,
        tipKey: ptKey(end),
        dir: [Math.sign(end.x - prev.x), Math.sign(end.y - prev.y)],
      });
      break;
    }
  }
  if (edge.direction === 'bidirectional') {
    for (let i = 0; i + 1 < pts.length; i++) {
      const start = pts[i] as Point;
      const next = pts[i + 1] as Point;
      if (Math.hypot(start.x - next.x, start.y - next.y) > 0.05) {
        arrows.push({
          tip: start,
          tipKey: ptKey(start),
          dir: [Math.sign(start.x - next.x), Math.sign(start.y - next.y)],
        });
        break;
      }
    }
  }
  return { edgeIdx, edge, pieces, straights, corners, arrows };
}

/**
 * Merges collinear `[lo, hi]` straight intervals within a 0.15 px tolerance and drops slivers
 * of length <= 0.05 px.
 */
export function mergeStraightIntervals(
  segs: readonly (readonly [number, number])[],
): Array<[number, number]> {
  const sorted = segs.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: Array<[number, number]> = [];
  for (const [lo, hi] of sorted) {
    const prev = merged[merged.length - 1];
    if (prev && lo <= prev[1] + 0.15) prev[1] = Math.max(prev[1], hi);
    else merged.push([lo, hi]);
  }
  return merged.filter(([lo, hi]) => hi - lo > 0.05);
}

function mergeComponentStraights(
  compId: number,
  infos: readonly OrthogonalEdgeInfo[],
): MergedStraight[] {
  const first = infos[0];
  if (!first) return [];
  const style = first.edge.style;
  const emphasized = first.edge.color !== THEME_COLOR.edge;
  const cornerEnds = new Set<string>();
  const byLine = new Map<
    string,
    { axis: 'h' | 'v'; fixedKey: number; segs: Array<[number, number]> }
  >();
  for (const info of infos) {
    for (const c of info.corners) {
      cornerEnds.add(ptKey(c.from));
      cornerEnds.add(ptKey(c.to));
    }
    for (const s of info.straights) {
      const key = `${s.axis}:${s.fixedKey}`;
      let entry = byLine.get(key);
      if (!entry) {
        entry = { axis: s.axis, fixedKey: s.fixedKey, segs: [] };
        byLine.set(key, entry);
      }
      entry.segs.push([s.lo, s.hi]);
    }
  }
  const out: MergedStraight[] = [];
  for (const { axis, fixedKey, segs } of byLine.values()) {
    const fixed = fixedKey / 10;
    for (const [lo, hi] of mergeStraightIntervals(segs)) {
      const pLo: Point = axis === 'h' ? { x: lo, y: fixed } : { x: fixed, y: lo };
      const pHi: Point = axis === 'h' ? { x: hi, y: fixed } : { x: fixed, y: hi };
      out.push({
        compId,
        axis,
        fixedKey,
        lo,
        hi,
        style,
        emphasized,
        hasCornerLo: cornerEnds.has(ptKey(pLo)),
        hasCornerHi: cornerEnds.has(ptKey(pHi)),
      });
    }
  }
  return out;
}

/** A connection as the rails say it: in a style, from one node to another. */
const sayKey = (style: ResolvedEdge['style'], from: string, to: string): string =>
  `${style}|${from}>${to}`;

/**
 * Finds strict interior orthogonal crossings across all rail components (including perpendicular
 * passes across rounded `Q` corner arcs) and assigns each crossing's pass-under gap
 * deterministically (colored static rails over neutral; solid over dashed; horizontal over
 * vertical when both match). T-junctions and corner vertices are never broken.
 *
 * Two rails drawn alike (one style, both neutral or both coloured) that cross or touch with no gap
 * read as joined there: a reader turns from the one onto the other, and takes the first to lead to
 * where the second does. So between two such rails
 * - the gap is cut in the other one where it cannot be cut in the one that should pass under (it
 *   would reach a corner, a port, an arrowhead or the place where a branch joins: `runs`);
 * - a straight rail gets a gap where it runs through the rounded corner of another, whichever of the
 *   two should pass under, as a corner cannot be cut;
 * - a rail that ends on the other, or within a rail's width of it, counts as crossing it;
 * - two rails of one trunk that cross where a third turns from the one onto the other (a four-way
 *   junction) get their gap like any two, the corner joining what is joined; only in a trunk every
 *   one of whose rails' sources leads to every one of their targets (`drawn`) the junction stays
 *   whole, as every way through it is a connection that is drawn.
 */
function computeCrossingGaps(
  comps: ReadonlyMap<number, readonly OrthogonalEdgeInfo[]>,
  compStraights: ReadonlyMap<number, readonly MergedStraight[]>,
  runs: ReadonlyMap<number, readonly Run[]>,
  drawn: ReadonlySet<string>,
): CrossingGaps {
  const cornerViasByComp = new Map<number, Set<string>>();
  const allCorners: Array<CornerArc & { style: ResolvedEdge['style']; emphasized: boolean }> = [];
  for (const [compId, infos] of comps) {
    const first = infos[0];
    if (!first) continue;
    const style = first.edge.style;
    const emphasized = first.edge.color !== THEME_COLOR.edge;
    const seen = new Set<string>();
    let compVias = cornerViasByComp.get(compId);
    for (const info of infos) {
      for (const c of info.corners) {
        if (!compVias) {
          compVias = new Set();
          cornerViasByComp.set(compId, compVias);
        }
        compVias.add(ptKey(c.via));
        const canon = cornerKey(c.from, c.via, c.to);
        if (seen.has(canon)) continue;
        seen.add(canon);
        allCorners.push({ ...c, style, emphasized });
      }
    }
  }
  const horiz: MergedStraight[] = [];
  const vert: MergedStraight[] = [];
  for (const list of compStraights.values()) {
    for (const s of list) {
      if (s.axis === 'h') horiz.push(s);
      else vert.push(s);
    }
  }

  // Whether a component's rail ends in an arrowhead on the line `fixed` that reaches back over
  // `along`: the rail crossing there passes under it, or the head reads as an arrow into that rail.
  const headAt = (compId: number, upright: boolean, fixed: number, along: number): boolean =>
    (comps.get(compId) ?? []).some(({ arrows }) =>
      arrows.some(({ tip, dir }) => {
        const d = upright ? dir[1] : dir[0];
        if (d === 0 || Math.abs((upright ? tip.x : tip.y) - fixed) > 0.1) return false;
        const back = ((upright ? tip.y : tip.x) - along) * d;
        return back >= -1 && back <= HEAD_LENGTH;
      }),
    );

  // Index runs by compId -> line for O(1) fits() lookup instead of scanning every run in the component.
  const runsByCompLine = new Map<number, Map<string, Run[]>>();
  for (const [compId, list] of runs) {
    const byLine = new Map<string, Run[]>();
    for (const r of list) {
      let arr = byLine.get(r.line);
      if (!arr) {
        arr = [];
        byLine.set(r.line, arr);
      }
      arr.push(r);
    }
    runsByCompLine.set(compId, byLine);
  }

  /** Whether the gap of a crossing at `at` can be cut in a rail's straight stretch. */
  const fits = (seg: MergedStraight, at: number): boolean => {
    const line = `${seg.axis}:${seg.fixedKey}`;
    const list = runsByCompLine.get(seg.compId)?.get(line);
    if (!list) return false;
    for (let i = 0; i < list.length; i++) {
      const r = list[i] as Run;
      if (gapFits(at, r.lo, r.hi, r.marginLo, r.marginHi, r.kept)) return true;
    }
    return false;
  };
  // Whether every way through a trunk is a connection that is drawn: from where each of its rails
  // comes from to where each of them leads.
  const wholeOf = new Map<number, boolean>();
  const whole = (compId: number): boolean => {
    let known = wholeOf.get(compId);
    if (known === undefined) {
      const infos = comps.get(compId) ?? [];
      known = infos.every(({ edge: a }) =>
        infos.every(({ edge: b }) => a.from === b.to || drawn.has(sayKey(a.style, a.from, b.to))),
      );
      wholeOf.set(compId, known);
    }
    return known;
  };

  const cut = (seg: MergedStraight, at: number) => {
    seg.cuts ??= [];
    seg.cuts.push(at);
  };
  // the crossings whose gap may be cut in either rail: the rail it is cut in and where, then the other
  const free: Array<[MergedStraight, number, MergedStraight, number]> = [];

  // Sort copies of `vert` and `horiz` by `fixedKey` for O(log N + k) range queries while preserving
  // exact original `vert` iteration order in `free` and `cuts`.
  const vertByX = vert
    .map((seg, idx) => ({ seg, idx }))
    .sort((a, b) => a.seg.fixedKey - b.seg.fixedKey || a.idx - b.idx);
  const horizByY = horiz
    .map((seg, idx) => ({ seg, idx }))
    .sort((a, b) => a.seg.fixedKey - b.seg.fixedKey || a.idx - b.idx);
  const lowerBoundSeg = (
    arr: ReadonlyArray<{ seg: MergedStraight; idx: number }>,
    fk: number,
  ): number => {
    let lo = 0;
    let hi = arr.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((arr[mid] as { seg: MergedStraight }).seg.fixedKey < fk) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const vCand: Array<{ seg: MergedStraight; idx: number }> = [];

  for (const hSeg of horiz) {
    const cy = hSeg.fixedKey / 10;
    // Maximum outward tolerance on hSeg is TOUCH (1.5)
    const minFk = Math.floor((hSeg.lo - TOUCH) * 10) - 1;
    const maxFk = Math.ceil((hSeg.hi + TOUCH) * 10) + 1;
    let vi = lowerBoundSeg(vertByX, minFk);
    vCand.length = 0;
    for (; vi < vertByX.length; vi++) {
      const item = vertByX[vi] as { seg: MergedStraight; idx: number };
      if (item.seg.fixedKey > maxFk) break;
      // Fast reject vertical span (max outward tolerance is TOUCH = 1.5)
      if (cy <= item.seg.lo - TOUCH - 0.05 || cy >= item.seg.hi + TOUCH + 0.05) continue;
      vCand.push(item);
    }
    if (vCand.length > 1) vCand.sort((a, b) => a.idx - b.idx);
    for (let ci = 0; ci < vCand.length; ci++) {
      const vSeg = (vCand[ci] as { seg: MergedStraight }).seg;
      const cx = vSeg.fixedKey / 10;
      const hOver = overPasses(hSeg.style, hSeg.emphasized, vSeg.style, vSeg.emphasized, true);
      const alike = hSeg.style === vSeg.style && hSeg.emphasized === vSeg.emphasized;
      const endTolLoH = hSeg.hasCornerLo
        ? hOver || alike
          ? -0.05
          : CROSSING_END_TOL
        : alike
          ? -TOUCH
          : CROSSING_END_TOL;
      const endTolHiH = hSeg.hasCornerHi
        ? hOver || alike
          ? -0.05
          : CROSSING_END_TOL
        : alike
          ? -TOUCH
          : CROSSING_END_TOL;
      if (cx <= hSeg.lo + endTolLoH || cx >= hSeg.hi - endTolHiH) continue;
      const endTolLoV = vSeg.hasCornerLo
        ? !hOver || alike
          ? -0.05
          : CROSSING_END_TOL
        : alike
          ? -TOUCH
          : CROSSING_END_TOL;
      const endTolHiV = vSeg.hasCornerHi
        ? !hOver || alike
          ? -0.05
          : CROSSING_END_TOL
        : alike
          ? -TOUCH
          : CROSSING_END_TOL;
      if (cy <= vSeg.lo + endTolLoV || cy >= vSeg.hi - endTolHiV) continue;
      if (
        hSeg.compId === vSeg.compId &&
        cornerViasByComp.get(hSeg.compId)?.has(`${vSeg.fixedKey},${hSeg.fixedKey}`) &&
        whole(hSeg.compId)
      ) {
        continue;
      }
      const vHead = headAt(vSeg.compId, true, cx, cy);
      const hHead = headAt(hSeg.compId, false, cy, cx);
      let cutV = vHead !== hHead ? !vHead : hOver;
      if (
        alike &&
        !fits(cutV ? vSeg : hSeg, cutV ? cy : cx) &&
        fits(cutV ? hSeg : vSeg, cutV ? cx : cy)
      ) {
        cutV = !cutV;
      }
      const pair: [MergedStraight, number, MergedStraight, number] = cutV
        ? [vSeg, cy, hSeg, cx]
        : [hSeg, cx, vSeg, cy];
      cut(pair[0], pair[1]);
      if (
        alike &&
        vHead === hHead &&
        hSeg.compId !== vSeg.compId &&
        fits(vSeg, cy) &&
        fits(hSeg, cx)
      ) {
        free.push(pair);
      }
    }
  }

  // Also intersect straight rails crossing perpendicular rounded `Q` corner arcs (e.g. a parallel
  // track `RAIL_GAP = 7 px` beside a turn vertex, where the trimmed straight stopped 9 px early).
  for (const c of allCorners) {
    const fromIsH = Math.abs(c.from.y - c.via.y) <= 0.05 && Math.abs(c.to.x - c.via.x) <= 0.05;
    const fromIsV = Math.abs(c.from.x - c.via.x) <= 0.05 && Math.abs(c.to.y - c.via.y) <= 0.05;
    if (!fromIsH && !fromIsV) continue;
    const hx = fromIsH ? c.from.x : c.to.x;
    const vy = c.via.y;
    const vx = c.via.x;
    const vyEnd = fromIsH ? c.to.y : c.from.y;
    const xMin = Math.min(hx, vx);
    const xMax = Math.max(hx, vx);
    const yMin = Math.min(vy, vyEnd);
    const yMax = Math.max(vy, vyEnd);

    if (xMax - xMin > 0.1) {
      const minFk = Math.floor((xMin + 0.05) * 10);
      const maxFk = Math.ceil((xMax - 0.05) * 10);
      for (let vi = lowerBoundSeg(vertByX, minFk); vi < vertByX.length; vi++) {
        const vSeg = (vertByX[vi] as { seg: MergedStraight }).seg;
        if (vSeg.fixedKey > maxFk) break;
        const cx = vSeg.fixedKey / 10;
        if (cx <= xMin + 0.05 || cx >= xMax - 0.05) continue;
        if (
          !(c.style === vSeg.style && c.emphasized === vSeg.emphasized) &&
          !overPasses(c.style, c.emphasized, vSeg.style, vSeg.emphasized, true)
        ) {
          continue;
        }
        const u = 1 - Math.sqrt((cx - vx) / (hx - vx));
        const cy = vy + u * u * (vyEnd - vy);
        if (cy <= vSeg.lo + CROSSING_END_TOL || cy >= vSeg.hi - CROSSING_END_TOL) continue;
        cut(vSeg, cy);
      }
    }
    if (yMax - yMin > 0.1) {
      const minFk = Math.floor((yMin + 0.05) * 10);
      const maxFk = Math.ceil((yMax - 0.05) * 10);
      for (let hi = lowerBoundSeg(horizByY, minFk); hi < horizByY.length; hi++) {
        const hSeg = (horizByY[hi] as { seg: MergedStraight }).seg;
        if (hSeg.fixedKey > maxFk) break;
        const cy = hSeg.fixedKey / 10;
        if (cy <= yMin + 0.05 || cy >= yMax - 0.05) continue;
        if (
          !(c.style === hSeg.style && c.emphasized === hSeg.emphasized) &&
          !overPasses(c.style, c.emphasized, hSeg.style, hSeg.emphasized, false)
        ) {
          continue;
        }
        const u = Math.sqrt((cy - vy) / (vyEnd - vy));
        const cx = vx + (1 - u) * (1 - u) * (hx - vx);
        if (cx <= hSeg.lo + CROSSING_END_TOL || cx >= hSeg.hi - CROSSING_END_TOL) continue;
        cut(hSeg, cx);
      }
    }
  }

  // A solid rail cut by gaps a short way apart reads as a dashed one, which says another kind of
  // connection. Where a gap stands a dash from the next one in its rail (not so near that the two are
  // drawn as one gap), it is cut in the rail that crosses there instead, if that rail gets no dash by it.
  const dashes = (seg: MergedStraight, at: number) =>
    seg.style === 'solid' &&
    seg.cuts?.some((g) => {
      const apart = Math.abs(g - at) - 2 * CROSSING_GAP_HALF;
      return apart > CROSSING_GAP_MERGE && apart < DASH;
    });
  for (let again = true; again; ) {
    again = false;
    for (const pair of free) {
      const [from, at, to, there] = pair;
      if (!dashes(from, at) || dashes(to, there)) continue;
      from.cuts?.splice(from.cuts.indexOf(at), 1);
      cut(to, there);
      pair.splice(0, 4, to, there, from, at);
      again = true;
    }
  }
  const gaps = new Map<string, number[]>();
  for (const seg of [...horiz, ...vert]) {
    if (!seg.cuts) continue;
    const key = crossingGapKey(seg.emphasized, seg.style, seg.axis, seg.fixedKey);
    gaps.set(key, [...(gaps.get(key) ?? []), ...seg.cuts]);
  }
  return gaps;
}

/**
 * How far a crossing gap keeps from the two ends of the `i`th piece of a chain of a trunk, and what
 * is kept whole on the piece.
 */
function chainMargins(
  chain: DrawnChain,
  i: number,
  protectedByLine: ReadonlyMap<string, readonly Interval[]>,
): [start: number, end: number, kept: readonly Interval[] | undefined] {
  const seg = chain.segs[i] as DrawPrim;
  const marginStart =
    i === 0
      ? chain.markerStart
        ? CROSSING_ARROW_CLEAR
        : CROSSING_PORT_CLEAR
      : chain.segs[i - 1]?.via
        ? CROSSING_CORNER_CLEAR
        : CROSSING_PORT_CLEAR;
  const marginEnd =
    i === chain.segs.length - 1
      ? chain.markerEnd
        ? CROSSING_ARROW_CLEAR
        : CROSSING_PORT_CLEAR
      : chain.segs[i + 1]?.via
        ? CROSSING_CORNER_CLEAR
        : CROSSING_PORT_CLEAR;
  const isH = Math.abs(seg.p1.y - seg.p0.y) <= 0.05;
  const lineKey = `${isH ? 'h' : 'v'}:${Math.round((isH ? seg.p0.y : seg.p0.x) * 10)}`;
  const segLo = isH ? Math.min(seg.p0.x, seg.p1.x) : Math.min(seg.p0.y, seg.p1.y);
  const segHi = isH ? Math.max(seg.p0.x, seg.p1.x) : Math.max(seg.p0.y, seg.p1.y);
  const lineProt = protectedByLine.get(lineKey);
  const interiorProt = lineProt?.filter(([pLo, pHi]) => pHi > segLo + 0.5 && pLo < segHi - 0.5);
  return [
    marginStart,
    marginEnd,
    interiorProt && interiorProt.length > 0 ? interiorProt : undefined,
  ];
}

function formatChainPath(
  chain: DrawnChain,
  style: ResolvedEdge['style'],
  emphasized: boolean,
  gapsByLine: CrossingGaps,
  protectedByLine: ReadonlyMap<string, readonly Interval[]>,
): string {
  const first = chain.segs[0];
  if (!first) return '';
  const cmds = [`M ${fmtPt(first.p0)}`];
  for (let i = 0; i < chain.segs.length; i++) {
    const seg = chain.segs[i] as DrawPrim;
    if (seg.via) {
      cmds.push(`Q ${fmtPt(seg.via)} ${fmtPt(seg.p1)}`);
      continue;
    }
    const [marginStart, marginEnd, kept] = chainMargins(chain, i, protectedByLine);
    cmds.push(
      ...emitStraightCmds(
        seg.p0,
        seg.p1,
        style,
        emphasized,
        marginStart,
        marginEnd,
        gapsByLine,
        kept,
      ),
    );
  }
  return cmds.join(' ');
}

/** The flow's colour where none is given: the accent (`DEFAULT_FLOW_COLOR`). */
const flowStroke = (e: ResolvedEdge): string =>
  e.flowColor ? paint(e.flowColor) : THEME_COLOR.accent;

/**
 * Emits phase-aligned `.dav-flow` overlays for one active edge `info` along an unsplit dashed
 * trunk path `d`, resetting cumulative arc length at each crossing-gap `M` subpath and setting
 * `stroke-dashoffset` so colored dots cover the resting grey dots with zero phase drift.
 */
function emitDashedEdgeFlows(
  info: OrthogonalEdgeInfo,
  d: string,
  chain: DrawnChain,
  flows: VElement[],
): void {
  const stroke = flowStroke(info.edge);
  const t = d.split(' ');
  let i = 0;
  let cx = 0;
  let cy = 0;
  let s = 0;
  let mStart = chain.markerStart;
  let path = '';
  let startS = 0;

  const flush = (end?: boolean) => {
    if (!path) return;
    flows.push(
      railPath(
        path,
        stroke,
        true,
        end ? chain.markerEnd : undefined,
        !startS ? mStart : undefined,
        info.edge.id,
        round(startS % 10) || undefined,
      ),
    );
    path = '';
  };
  const push = (from: string, cmd: string, atS: number) => {
    if (!path) {
      startS = atS;
      path = `M ${from}`;
    }
    path += ` ${cmd}`;
  };
  const num = () => Number(t[i++]);

  while (i < t.length) {
    const cmd = t[i++];
    let nx = num();
    let ny = num();
    if (cmd === 'M') {
      if (i > 3) {
        flush();
        mStart = undefined;
        s = 0;
      }
    } else if (cmd === 'Q') {
      const vx = nx;
      const vy = ny;
      nx = num();
      ny = num();
      const ck = cornerKey({ x: cx, y: cy }, { x: vx, y: vy }, { x: nx, y: ny });
      if (info.corners.some((cr) => cornerKey(cr.from, cr.via, cr.to) === ck)) {
        push(`${cx} ${cy}`, `Q ${vx} ${vy} ${nx} ${ny}`, s);
      } else {
        flush();
      }
      // Orthogonal rounded `Q` corner arc length: `(|nx-cx| + |ny-cy|) / 2 * (1 + ln(1+sqrt(2))/sqrt(2))`.
      s += (Math.abs(nx - cx) + Math.abs(ny - cy)) * 0.81161262;
    } else {
      const isH = ny === cy;
      const fix = isH ? cy : cx;
      const fk = Math.round(fix * 10);
      const c0 = isH ? cx : cy;
      const c1 = isH ? nx : ny;
      const dir = c1 < c0 ? -1 : 1;
      const lo = Math.min(c0, c1);
      const hi = Math.max(c0, c1);
      const pt = (v: number) => (isH ? `${v} ${fix}` : `${fix} ${v}`);
      let hit = false;
      for (const sg of info.straights
        .filter((sg) => sg.axis === (isH ? 'h' : 'v') && sg.fixedKey === fk)
        .sort((a, b) => (a.lo - b.lo) * dir)) {
        const a = Math.max(lo, round(sg.lo));
        const b = Math.min(hi, round(sg.hi));
        if (b - a <= 0.05) continue;
        hit = true;
        const s0 = dir < 0 ? b : a;
        const s1 = dir < 0 ? a : b;
        const ds = Math.abs(s0 - c0);
        if (ds > 0.05) flush();
        push(pt(s0), `L ${pt(s1)}`, s + ds);
        if (Math.abs(c1 - s1) > 0.05) flush();
      }
      if (!hit) flush();
      s += hi - lo;
    }
    cx = nx;
    cy = ny;
  }
  flush(true);
}

/** A trunk as it is drawn: its chains with their arrowheads, the arrowheads that end no chain, and what no gap may cut. */
interface TrunkShape {
  chains: DrawnChain[];
  /** Arrowheads in the middle of a chain: each is drawn on a stub of its own. */
  stubs: ArrowTip[];
  protectedByLine: Map<string, Interval[]>;
}

/**
 * The shape of a connected component of overlapping same-`(style, color)` rails: collinear trunk
 * segments merged, shared rounded corners and coincident arrowheads deduplicated, so dashed/dotted
 * trunks (`stroke-dasharray: 1 9`) stay evenly spaced with zero double-ink overlap.
 */
function trunkShape(
  infos: readonly OrthogonalEdgeInfo[],
  mergedStraights: readonly MergedStraight[],
): TrunkShape {
  const prims: DrawPrim[] = [];
  for (const { axis, fixedKey, lo, hi } of mergedStraights) {
    const fixed = fixedKey / 10;
    const p0: Point = axis === 'h' ? { x: round(lo), y: fixed } : { x: fixed, y: round(lo) };
    const p1: Point = axis === 'h' ? { x: round(hi), y: fixed } : { x: fixed, y: round(hi) };
    const dir: AxisDir = axis === 'h' ? [1, 0] : [0, 1];
    prims.push({ p0, p1, k0: ptKey(p0), k1: ptKey(p1), out0: dir, in1: dir });
  }

  const seenCorners = new Set<string>();
  for (const info of infos) {
    for (const c of info.corners) {
      const canon = cornerKey(c.from, c.via, c.to);
      if (seenCorners.has(canon)) continue;
      seenCorners.add(canon);
      const out0: AxisDir = [Math.sign(c.via.x - c.from.x), Math.sign(c.via.y - c.from.y)];
      const in1: AxisDir = [Math.sign(c.to.x - c.via.x), Math.sign(c.to.y - c.via.y)];
      prims.push({
        p0: c.from,
        via: c.via,
        p1: c.to,
        k0: ptKey(c.from),
        k1: ptKey(c.to),
        out0,
        in1,
      });
    }
  }

  const adj = new Map<string, number[]>();
  const addAdj = (k: string, idx: number) => {
    let list = adj.get(k);
    if (!list) {
      list = [];
      adj.set(k, list);
    }
    list.push(idx);
  };
  prims.forEach((p, i) => {
    addAdj(p.k0, i);
    addAdj(p.k1, i);
  });

  const orient = (idx: number, fromStart: boolean) => {
    const p = prims[idx] as DrawPrim;
    if (fromStart) {
      return {
        p0: p.p0,
        via: p.via,
        p1: p.p1,
        k0: p.k0,
        k1: p.k1,
        out0: p.out0,
        in1: p.in1,
      };
    }
    return {
      p0: p.p1,
      via: p.via,
      p1: p.p0,
      k0: p.k1,
      k1: p.k0,
      out0: revDir(p.in1),
      in1: revDir(p.out0),
    };
  };

  const matchAt = (
    curIdx: number,
    endKey: string,
    inDir: AxisDir,
    used?: Uint8Array,
  ): { idx: number; fromStart: boolean } | undefined => {
    const list = adj.get(endKey);
    if (list?.length !== 2) return undefined;
    const other = list[0] === curIdx ? (list[1] as number) : (list[0] as number);
    if (other === curIdx || used?.[other]) return undefined;
    const op = prims[other] as DrawPrim;
    const fromStart = op.k0 === endKey;
    const o = orient(other, fromStart);
    return sameDir(inDir, o.out0) ? { idx: other, fromStart } : undefined;
  };

  const used = new Uint8Array(prims.length);
  const chains: DrawnChain[] = [];
  const walk = (startIdx: number, fromStart: boolean) => {
    const firstSeg = orient(startIdx, fromStart);
    used[startIdx] = 1;
    const segs: DrawPrim[] = [firstSeg];
    let curIdx = startIdx;
    let curEndKey = firstSeg.k1;
    let curInDir = firstSeg.in1;
    for (;;) {
      const nxt = matchAt(curIdx, curEndKey, curInDir, used);
      if (!nxt) break;
      used[nxt.idx] = 1;
      const seg = orient(nxt.idx, nxt.fromStart);
      segs.push(seg);
      curIdx = nxt.idx;
      curEndKey = seg.k1;
      curInDir = seg.in1;
    }
    chains.push({
      segs,
      startKey: firstSeg.k0,
      startOutDir: firstSeg.out0,
      endKey: curEndKey,
      endInDir: curInDir,
    });
  };

  // Pass 1: open chains starting from any endpoint that does not smoothly continue at degree 2.
  for (let i = 0; i < prims.length; i++) {
    if (used[i]) continue;
    const p = prims[i] as DrawPrim;
    if (!matchAt(i, p.k0, revDir(p.out0))) {
      walk(i, true);
    } else if (!matchAt(i, p.k1, p.in1)) {
      walk(i, false);
    }
  }
  // Pass 2: any closed cycles.
  for (let i = 0; i < prims.length; i++) {
    if (!used[i]) walk(i, true);
  }

  // Deduplicate arrowheads and attach to matching chain endpoints.
  const seenArrows = new Set<string>();
  const stubs: ArrowTip[] = [];
  const protectedByLine = new Map<string, Interval[]>();
  const addProtected = (lineKey: string, lo: number, hi: number) => {
    let list = protectedByLine.get(lineKey);
    if (!list) {
      list = [];
      protectedByLine.set(lineKey, list);
    }
    list.push([Math.min(lo, hi), Math.max(lo, hi)]);
  };
  // Protect interior branch corner-attachment points on the trunk so crossing gaps or merges
  // never sever a branch joining a straight trunk segment midway.
  for (const p of prims) {
    if (!p.via) continue;
    for (const [endPt, dir] of [
      [p.p0, p.out0],
      [p.p1, p.in1],
    ] as const) {
      const isH = dir[1] === 0;
      const lineKey = `${isH ? 'h' : 'v'}:${Math.round((isH ? endPt.y : endPt.x) * 10)}`;
      const coord = isH ? endPt.x : endPt.y;
      addProtected(lineKey, coord - CROSSING_CORNER_CLEAR, coord + CROSSING_CORNER_CLEAR);
    }
  }
  for (const info of infos) {
    for (const a of info.arrows) {
      const aKey = `${a.tipKey}|${a.dir[0]},${a.dir[1]}`;
      if (seenArrows.has(aKey)) continue;
      seenArrows.add(aKey);
      const endMatch = chains.find(
        (c) => !c.markerEnd && c.endKey === a.tipKey && sameDir(c.endInDir, a.dir),
      );
      if (endMatch) {
        endMatch.markerEnd = ARROW;
        continue;
      }
      const startMatch = chains.find(
        (c) => !c.markerStart && c.startKey === a.tipKey && sameDir(c.startOutDir, revDir(a.dir)),
      );
      if (startMatch) {
        startMatch.markerStart = ARROW;
        continue;
      }
      const isH = a.dir[1] === 0;
      const lineKey = `${isH ? 'h' : 'v'}:${Math.round((isH ? a.tip.y : a.tip.x) * 10)}`;
      const tipCoord = isH ? a.tip.x : a.tip.y;
      const dirSign = isH ? a.dir[0] : a.dir[1];
      addProtected(lineKey, tipCoord - dirSign * CROSSING_ARROW_CLEAR, tipCoord);
      stubs.push(a);
    }
  }
  return { chains, stubs, protectedByLine };
}

/** The straight stretches of a trunk as they are drawn. */
function trunkRuns({ chains, protectedByLine }: TrunkShape): Run[] {
  const runs: Run[] = [];
  for (const chain of chains) {
    chain.segs.forEach((seg, i) => {
      if (seg.via) return;
      const run = runOf(seg.p0, seg.p1, ...chainMargins(chain, i, protectedByLine));
      if (run) runs.push(run);
    });
  }
  return runs;
}

/** Renders a trunk (`trunkShape`) with the gaps of its crossings, and the flows along its dashed rails. */
function mergedTrunkElement(
  infos: readonly OrthogonalEdgeInfo[],
  { chains, stubs, protectedByLine }: TrunkShape,
  gapsByLine: CrossingGaps,
  flows: VElement[],
): VElement {
  const first = infos[0] as OrthogonalEdgeInfo;
  const { style, color } = first.edge;
  const dashed = style === 'dashed';
  const activeDashed = dashed ? infos.filter((i) => i.edge.active) : [];
  const stroke = paint(color);
  const emphasized = color !== THEME_COLOR.edge;
  const stubPaths: VElement[] = [];
  for (const a of stubs) {
    const tail: Point = { x: a.tip.x - a.dir[0] * 0.1, y: a.tip.y - a.dir[1] * 0.1 };
    const stubD = `M ${fmtPt(tail)} L ${fmtPt(a.tip)}`;
    stubPaths.push(railPath(stubD, stroke, false, ARROW));
    for (const act of activeDashed) {
      if (act.arrows.some((ia) => ia.tipKey === a.tipKey && sameDir(ia.dir, a.dir))) {
        flows.push(railPath(stubD, flowStroke(act.edge), false, ARROW, undefined, act.edge.id));
      }
    }
  }

  const railPaths = chains.map((c) => {
    const d = formatChainPath(c, style, emphasized, gapsByLine, protectedByLine);
    for (const info of activeDashed) emitDashedEdgeFlows(info, d, c, flows);
    return railPath(d, stroke, dashed, c.markerEnd, c.markerStart);
  });

  return h(
    'g',
    { class: 'dav-edge dav-edge-trunk', 'data-ids': infos.map((i) => i.edge.id).join(',') },
    ...railPaths,
    ...stubPaths,
  );
}

/**
 * Arrow-at-hub trunk compatibility in the rendered view: ensures unrelated or step-divergent
 * edges with tiny collinear grazes never merge into one trunk or borrow another edge's arrowhead.
 */
function resolvedEdgesTrunkCompat(a: ResolvedEdge, b: ResolvedEdge): boolean {
  if (a.style !== b.style || a.color !== b.color) return false;
  if ((a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from)) return false;
  // A two-way edge runs on no trunk (`edgeHubRole`).
  if (a.direction === 'bidirectional' || b.direction === 'bidirectional') return false;
  return a.from === b.from || a.to === b.to;
}

function prepareEdgeComponents(edges: readonly ResolvedEdge[]) {
  const buckets = new Map<string, OrthogonalEdgeInfo[]>();
  const orthByIdx = new Map<number, OrthogonalEdgeInfo>();
  edges.forEach((e, idx) => {
    const info = extractOrthogonalEdge(idx, e);
    if (!info) return;
    orthByIdx.set(idx, info);
    const key = `${e.style}\0${e.color}`;
    let list = buckets.get(key);
    if (!list) {
      list = [];
      buckets.set(key, list);
    }
    list.push(info);
  });

  // Union-find edges within each `(style, color)` bucket that overlap collinearly by > 0.1 px.
  const parent = edges.map((_, i) => i);
  const find = (i: number): number => {
    let r = i;
    while (parent[r] !== r) r = parent[r] as number;
    parent[i] = r;
    return r;
  };
  const unite = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      if (ra < rb) parent[rb] = ra;
      else parent[ra] = rb;
    }
  };

  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const byLine = new Map<string, StraightSeg[]>();
    for (const info of list) {
      for (const s of info.straights) {
        const key = `${s.axis}:${s.fixedKey}`;
        let segs = byLine.get(key);
        if (!segs) {
          segs = [];
          byLine.set(key, segs);
        }
        segs.push(s);
      }
    }
    for (const segs of byLine.values()) {
      if (segs.length < 2) continue;
      segs.sort((a, b) => a.lo - b.lo || a.hi - b.hi);
      for (let i = 0; i < segs.length; i++) {
        const a = segs[i] as StraightSeg;
        for (let j = i + 1; j < segs.length; j++) {
          const b = segs[j] as StraightSeg;
          if (b.lo >= a.hi - 0.1) break;
          if (
            a.edgeIdx !== b.edgeIdx &&
            resolvedEdgesTrunkCompat(
              edges[a.edgeIdx] as ResolvedEdge,
              edges[b.edgeIdx] as ResolvedEdge,
            )
          ) {
            unite(a.edgeIdx, b.edgeIdx);
          }
        }
      }
    }
  }

  const comps = new Map<number, OrthogonalEdgeInfo[]>();
  for (const [idx, info] of orthByIdx) {
    const r = find(idx);
    let comp = comps.get(r);
    if (!comp) {
      comp = [];
      comps.set(r, comp);
    }
    comp.push(info);
  }

  const compStraights = new Map<number, MergedStraight[]>();
  const shapes = new Map<number, TrunkShape>();
  const runs = new Map<number, Run[]>();
  for (const [root, comp] of comps) {
    const straights = mergeComponentStraights(root, comp);
    compStraights.set(root, straights);
    if (comp.length < 2) {
      const single = comp[0] as OrthogonalEdgeInfo;
      runs.set(root, routeRuns(single.edge, single.pieces));
    } else {
      const shape = trunkShape(comp, straights);
      shapes.set(root, shape);
      runs.set(root, trunkRuns(shape));
    }
  }
  const drawn = new Set<string>();
  for (const e of edges) {
    drawn.add(sayKey(e.style, e.from, e.to));
    if (e.direction === 'bidirectional') drawn.add(sayKey(e.style, e.to, e.from));
  }
  const gapsByLine = computeCrossingGaps(comps, compStraights, runs, drawn);
  return { orthByIdx, find, comps, shapes, gapsByLine };
}

/**
 * Builds the `dav-layer-edges` elements: unmerged edges emit individually as `<g class="dav-edge">`,
 * while edges of identical `(style, color)` that overlap collinearly along a shared trunk are
 * deduplicated per connected component so dashed/solid trunks render crisply once.
 */
export function edgeLayerElements(edges: readonly ResolvedEdge[]): {
  edges: VElement[];
  flows: VElement[];
} {
  const { orthByIdx, find, comps, shapes, gapsByLine } = prepareEdgeComponents(edges);
  const emitted = new Set<number>();
  const out: VElement[] = [];
  const flows: VElement[] = [];
  const pushFlow = (e: ResolvedEdge, d?: string) => {
    if (!e.active) return;
    flows.push(
      railPath(
        d ?? svgPath(e.path),
        flowStroke(e),
        e.style === 'dashed',
        ARROW,
        arrowStart(e),
        e.id,
      ),
    );
  };
  edges.forEach((e, idx) => {
    const r = find(idx);
    const info = orthByIdx.get(idx);
    const comp = info ? comps.get(r) : undefined;
    if (!comp || comp.length < 2) {
      const d = comp ? formatOrthogonalRoute(e, gapsByLine, info?.pieces) : svgPath(e.path);
      out.push(
        h(
          'g',
          { class: 'dav-edge', 'data-id': e.id },
          railPath(d, paint(e.color), e.style === 'dashed', ARROW, arrowStart(e)),
        ),
      );
      pushFlow(e, e.style === 'dashed' ? d : undefined);
      return;
    }
    if (!emitted.has(r)) {
      emitted.add(r);
      out.push(mergedTrunkElement(comp, shapes.get(r) as TrunkShape, gapsByLine, flows));
    }
    if (e.style !== 'dashed') pushFlow(e);
  });
  return { edges: out, flows };
}

/** A piece of a drawn line: a straight stretch from `from` to `to`, or the rounded corner through `via`. */
export interface DrawnPiece {
  from: Point;
  via?: Point;
  to: Point;
}

/** A line as `edgeLayerElements` draws it: the rails it is drawn for, how, and its pieces. */
export interface DrawnLine {
  ids: readonly string[];
  style: ResolvedEdge['style'];
  color: string;
  pieces: DrawnPiece[];
}

function parseSvgPathPieces(d: string, pieces: DrawnPiece[]): void {
  const t = d.split(' ');
  const num = (k: number): number => Number(t[k]);
  let at: Point | undefined;
  for (let i = 0; i < t.length; ) {
    const cmd = t[i];
    if (cmd === 'M') {
      at = { x: num(i + 1), y: num(i + 2) };
      i += 3;
    } else if (cmd === 'L') {
      const to = { x: num(i + 1), y: num(i + 2) };
      if (at) pieces.push({ from: at, to });
      at = to;
      i += 3;
    } else if (cmd === 'Q') {
      const via = { x: num(i + 1), y: num(i + 2) };
      const to = { x: num(i + 3), y: num(i + 4) };
      if (at) pieces.push({ from: at, via, to });
      at = to;
      i += 5;
    } else break;
  }
}

/**
 * The lines of rails as they are drawn (`edgeLayerElements`): a rail on its own, or the rails of a
 * trunk as one line; their straight stretches between the gaps cut where they pass under another, and
 * their rounded corners. Rails that are not routes (loops) are left out.
 */
export function drawnLines(edges: readonly ResolvedEdge[]): DrawnLine[] {
  const { orthByIdx, find, comps, shapes, gapsByLine } = prepareEdgeComponents(edges);
  const emitted = new Set<number>();
  const out: DrawnLine[] = [];
  for (let idx = 0; idx < edges.length; idx++) {
    const e = edges[idx] as ResolvedEdge;
    const r = find(idx);
    const info = orthByIdx.get(idx);
    const comp = info ? comps.get(r) : undefined;
    if (!comp || comp.length < 2) {
      if (!('points' in e.path)) continue;
      const pieces: DrawnPiece[] = [];
      if (comp && info && info.pieces.length > 0) {
        const emphasized = e.color !== THEME_COLOR.edge;
        const ps = info.pieces;
        let at = roundPt((ps[0] as RoutePiece).from);
        for (let i = 0; i < ps.length; i++) {
          const piece = ps[i] as RoutePiece;
          if (piece.via) {
            const to = roundPt(piece.to);
            pieces.push({ from: at, via: roundPt(piece.via), to });
            at = to;
            continue;
          }
          const [marginStart, marginEnd] = routeMargins(e, ps, i);
          at = appendStraightPieces(
            pieces,
            at,
            piece.from,
            piece.to,
            e.style,
            emphasized,
            marginStart,
            marginEnd,
            gapsByLine,
          );
        }
      } else {
        parseSvgPathPieces(svgPath(e.path), pieces);
      }
      out.push({ ids: [e.id], style: e.style, color: e.color, pieces });
      continue;
    }
    if (emitted.has(r)) continue;
    emitted.add(r);
    const first = (comp[0] as OrthogonalEdgeInfo).edge;
    if (!('points' in first.path)) continue;
    const { chains, stubs, protectedByLine } = shapes.get(r) as TrunkShape;
    const emphasized = first.color !== THEME_COLOR.edge;
    const pieces: DrawnPiece[] = [];
    for (const c of chains) {
      const seg0 = c.segs[0];
      if (!seg0) continue;
      let at = roundPt(seg0.p0);
      for (let i = 0; i < c.segs.length; i++) {
        const seg = c.segs[i] as DrawPrim;
        if (seg.via) {
          const to = roundPt(seg.p1);
          pieces.push({ from: at, via: roundPt(seg.via), to });
          at = to;
          continue;
        }
        const [marginStart, marginEnd, kept] = chainMargins(c, i, protectedByLine);
        at = appendStraightPieces(
          pieces,
          at,
          seg.p0,
          seg.p1,
          first.style,
          emphasized,
          marginStart,
          marginEnd,
          gapsByLine,
          kept,
        );
      }
    }
    for (const a of stubs) {
      const tail: Point = { x: a.tip.x - a.dir[0] * 0.1, y: a.tip.y - a.dir[1] * 0.1 };
      pieces.push({ from: roundPt(tail), to: roundPt(a.tip) });
    }
    out.push({
      ids: comp.map((i) => i.edge.id),
      style: first.style,
      color: first.color,
      pieces,
    });
  }
  return out;
}
