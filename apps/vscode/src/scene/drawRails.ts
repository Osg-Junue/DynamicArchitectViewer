/**
 * The rails of a scene: each edge's path with its arrowheads, a gap where it passes under another,
 * one path for rails that run on one trunk, and the flows that run along dashed rails.
 */
import { type Point, type Route, round, routePieces, svgPath } from './geometry';
import { paint, THEME_COLOR } from './paint';
import { DEFAULT_FLOW_COLOR, type ResolvedEdge } from './resolve';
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
/** Keep arrowheads, station ports, and rounded corners intact beside a crossing gap. */
const CROSSING_ARROW_CLEAR = 11;
const CROSSING_PORT_CLEAR = 3;
const CROSSING_CORNER_CLEAR = 0.5;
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
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  if (Math.hypot(dx, dy) <= 0.05) return [`L ${fmtPt(p1)}`];
  const axis: 'h' | 'v' | null = Math.abs(dy) <= 0.05 ? 'h' : Math.abs(dx) <= 0.05 ? 'v' : null;
  if (!axis) return [`L ${fmtPt(p1)}`];
  const fixedKey = Math.round((axis === 'h' ? p0.y : p0.x) * 10);
  const crossings = gapsByLine.get(crossingGapKey(emphasized, style, axis, fixedKey));
  if (!crossings || crossings.length === 0) return [`L ${fmtPt(p1)}`];

  const start = axis === 'h' ? p0.x : p0.y;
  const end = axis === 'h' ? p1.x : p1.y;
  const dir = end >= start ? 1 : -1;
  const lo = Math.min(start, end);
  const hi = Math.max(start, end);
  const marginLo = dir > 0 ? marginStart : marginEnd;
  const marginHi = dir > 0 ? marginEnd : marginStart;

  const rawGaps: Array<[number, number]> = [];
  for (const c of crossings) {
    const a = c - CROSSING_GAP_HALF;
    const b = c + CROSSING_GAP_HALF;
    if (a < lo + marginLo || b > hi - marginHi) continue;
    if (protectedIntervals?.some(([pLo, pHi]) => a < pHi && b > pLo)) continue;
    rawGaps.push([a, b]);
  }
  if (rawGaps.length === 0) return [`L ${fmtPt(p1)}`];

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
  if (solids.length === 0) return [`L ${fmtPt(p1)}`];
  if (dir < 0) solids.reverse();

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

function formatOrthogonalRoute(e: ResolvedEdge, gapsByLine: CrossingGaps): string {
  if (!('points' in e.path) || e.path.points.length < 2) return svgPath(e.path);
  const route = e.path as Route;
  const pieces = routePieces(route);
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
    const marginStart =
      i === 0
        ? e.direction === 'bidirectional'
          ? CROSSING_ARROW_CLEAR
          : CROSSING_PORT_CLEAR
        : pieces[i - 1]?.via
          ? CROSSING_CORNER_CLEAR
          : CROSSING_PORT_CLEAR;
    const marginEnd =
      i === pieces.length - 1
        ? CROSSING_ARROW_CLEAR
        : pieces[i + 1]?.via
          ? CROSSING_CORNER_CLEAR
          : CROSSING_PORT_CLEAR;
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
}

interface OrthogonalEdgeInfo {
  edgeIdx: number;
  edge: ResolvedEdge;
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
  return { edgeIdx, edge, straights, corners, arrows };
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

/**
 * Finds strict interior orthogonal crossings across all rail components (including perpendicular
 * passes across rounded `Q` corner arcs) and assigns each crossing's pass-under gap
 * deterministically (colored static rails over neutral; solid over dashed; horizontal over
 * vertical when both match). T-junctions and corner vertices are never broken.
 */
function computeCrossingGaps(
  comps: ReadonlyMap<number, readonly OrthogonalEdgeInfo[]>,
  compStraights: ReadonlyMap<number, readonly MergedStraight[]>,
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

  const gaps = new Map<string, number[]>();
  const addGap = (key: string, coord: number) => {
    let list = gaps.get(key);
    if (!list) {
      list = [];
      gaps.set(key, list);
    }
    list.push(coord);
  };

  for (const hSeg of horiz) {
    const cy = hSeg.fixedKey / 10;
    for (const vSeg of vert) {
      const cx = vSeg.fixedKey / 10;
      const hOver = overPasses(hSeg.style, hSeg.emphasized, vSeg.style, vSeg.emphasized, true);
      const hLoTol = hOver && hSeg.hasCornerLo ? -0.05 : CROSSING_END_TOL;
      const hHiTol = hOver && hSeg.hasCornerHi ? -0.05 : CROSSING_END_TOL;
      const vLoTol = !hOver && vSeg.hasCornerLo ? -0.05 : CROSSING_END_TOL;
      const vHiTol = !hOver && vSeg.hasCornerHi ? -0.05 : CROSSING_END_TOL;
      if (cx <= hSeg.lo + hLoTol || cx >= hSeg.hi - hHiTol) continue;
      if (cy <= vSeg.lo + vLoTol || cy >= vSeg.hi - vHiTol) continue;
      if (
        hSeg.compId === vSeg.compId &&
        cornerViasByComp.get(hSeg.compId)?.has(`${vSeg.fixedKey},${hSeg.fixedKey}`)
      ) {
        continue;
      }
      const vHead = headAt(vSeg.compId, true, cx, cy);
      if (vHead !== headAt(hSeg.compId, false, cy, cx) ? !vHead : hOver) {
        addGap(crossingGapKey(vSeg.emphasized, vSeg.style, 'v', vSeg.fixedKey), cy);
      } else {
        addGap(crossingGapKey(hSeg.emphasized, hSeg.style, 'h', hSeg.fixedKey), cx);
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
      for (const vSeg of vert) {
        const cx = vSeg.fixedKey / 10;
        if (cx <= xMin + 0.05 || cx >= xMax - 0.05) continue;
        if (!overPasses(c.style, c.emphasized, vSeg.style, vSeg.emphasized, true)) continue;
        const u = 1 - Math.sqrt((cx - vx) / (hx - vx));
        const cy = vy + u * u * (vyEnd - vy);
        if (cy <= vSeg.lo + CROSSING_END_TOL || cy >= vSeg.hi - CROSSING_END_TOL) continue;
        addGap(crossingGapKey(vSeg.emphasized, vSeg.style, 'v', vSeg.fixedKey), cy);
      }
    }
    if (yMax - yMin > 0.1) {
      for (const hSeg of horiz) {
        const cy = hSeg.fixedKey / 10;
        if (cy <= yMin + 0.05 || cy >= yMax - 0.05) continue;
        if (!overPasses(c.style, c.emphasized, hSeg.style, hSeg.emphasized, false)) continue;
        const u = Math.sqrt((cy - vy) / (vyEnd - vy));
        const cx = vx + (1 - u) * (1 - u) * (hx - vx);
        if (cx <= hSeg.lo + CROSSING_END_TOL || cx >= hSeg.hi - CROSSING_END_TOL) continue;
        addGap(crossingGapKey(hSeg.emphasized, hSeg.style, 'h', hSeg.fixedKey), cx);
      }
    }
  }
  return gaps;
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
    cmds.push(
      ...emitStraightCmds(
        seg.p0,
        seg.p1,
        style,
        emphasized,
        marginStart,
        marginEnd,
        gapsByLine,
        interiorProt && interiorProt.length > 0 ? interiorProt : undefined,
      ),
    );
  }
  return cmds.join(' ');
}

const flowStroke = (e: ResolvedEdge): string =>
  e.flowColor ? paint(e.flowColor) : DEFAULT_FLOW_COLOR;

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

/**
 * Renders a connected component of overlapping same-`(style, color)` rails with collinear trunk
 * segments, shared rounded corners, and coincident arrowheads deduplicated so dashed/dotted
 * trunks (`stroke-dasharray: 1 9`) stay evenly spaced with zero double-ink overlap.
 */
function mergedTrunkElement(
  infos: readonly OrthogonalEdgeInfo[],
  mergedStraights: readonly MergedStraight[],
  gapsByLine: CrossingGaps,
  flows: VElement[],
): VElement {
  const first = infos[0] as OrthogonalEdgeInfo;
  const { style, color } = first.edge;
  const dashed = style === 'dashed';
  const activeDashed = dashed ? infos.filter((i) => i.edge.active) : [];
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
  const stubPaths: VElement[] = [];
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
  const stroke = paint(color);
  const emphasized = color !== THEME_COLOR.edge;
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
      const tail: Point = { x: a.tip.x - a.dir[0] * 0.1, y: a.tip.y - a.dir[1] * 0.1 };
      const isH = a.dir[1] === 0;
      const lineKey = `${isH ? 'h' : 'v'}:${Math.round((isH ? a.tip.y : a.tip.x) * 10)}`;
      const tipCoord = isH ? a.tip.x : a.tip.y;
      const dirSign = isH ? a.dir[0] : a.dir[1];
      addProtected(lineKey, tipCoord - dirSign * CROSSING_ARROW_CLEAR, tipCoord);
      const stubD = `M ${fmtPt(tail)} L ${fmtPt(a.tip)}`;
      stubPaths.push(railPath(stubD, stroke, false, ARROW));
      for (const act of activeDashed) {
        if (act.arrows.some((ia) => ia.tipKey === a.tipKey && sameDir(ia.dir, a.dir))) {
          flows.push(railPath(stubD, flowStroke(act.edge), false, ARROW, undefined, act.edge.id));
        }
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

/**
 * Builds the `dav-layer-edges` elements: unmerged edges emit individually as `<g class="dav-edge">`,
 * while edges of identical `(style, color)` that overlap collinearly along a shared trunk are
 * deduplicated per connected component so dashed/solid trunks render crisply once.
 */
export function edgeLayerElements(edges: readonly ResolvedEdge[]): {
  edges: VElement[];
  flows: VElement[];
} {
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
  for (const [root, comp] of comps) {
    compStraights.set(root, mergeComponentStraights(root, comp));
  }
  const gapsByLine = computeCrossingGaps(comps, compStraights);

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
    const comp = orthByIdx.has(idx) ? comps.get(r) : undefined;
    if (!comp || comp.length < 2) {
      const d = comp ? formatOrthogonalRoute(e, gapsByLine) : svgPath(e.path);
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
      out.push(mergedTrunkElement(comp, compStraights.get(r) ?? [], gapsByLine, flows));
    }
    if (e.style !== 'dashed') pushFlow(e);
  });
  return { edges: out, flows };
}
