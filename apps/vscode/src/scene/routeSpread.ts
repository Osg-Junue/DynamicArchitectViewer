import type { Rect } from '../layout';
import type { Point } from './geometry';
import {
  edgeHubRole,
  type RoutedRail,
  type RouteEdge,
  type RouteGroup,
  type RouteNode,
} from './route';
import {
  type Grid,
  headingOf,
  pointOf,
  RAIL_GAP,
  RAIL_WIDTH,
  stationCenter,
  stretchKey,
} from './routeGrid';

/** Distance between two routes on one line, and the most a group of them may take up. */
const GAP = RAIL_GAP;
/**
 * How far apart on a line two rails must be that are put on one trunk and may not share a track:
 * the straight piece of the trunk between them is as long as their two corners (9 units each).
 */
const JOIN_CLEAR = 18;
/** Preferred distance between crowded arrowheads on a 2–3 rail station face. */
const PORT_ARROW_GAP = 9;
/** Preferred distance between rails meeting the wider bottom label edge of a node. */
const BOTTOM_PORT_GAP = 10;
const PORT_WIDTH = 28;
const BUNDLE_WIDTH = 30;
/**
 * The least two rails of a group are set apart, where there are more of them than the group
 * has room for at `GAP`: a rail's width and one more, so that they stay lines of their own.
 */
const MIN_GAP = RAIL_WIDTH + 1;
/**
 * The most a group may take up where it meets a station, to keep its rails this near: further
 * out a rail would miss the station, which is 44 across.
 */
const PORT_WIDTH_AT_MOST = 40;
/** Wider port room available below a node's label block (where rails cut flat across `area`). */
const BOTTOM_PORT_WIDTH = 76;
const BOTTOM_PORT_WIDTH_AT_MOST = 96;
/** The same beside a loop, where the rails keep to one half of the station. */
const LOOP_SIDE_WIDTH = 18;
const LOOP_SIDE_WIDTH_AT_MOST = 20;
/** The least rails are set apart to keep them out of the nodes beside their line: half a unit clear. */
const TIGHT_GAP = RAIL_WIDTH + 0.5;
/** Minimum clearance kept between spread parallel rails and nearby zone borders. */
const BORDER_KEEP_OUT = 5;

/** A route as the search found it: on the lines of the grid, before any is moved aside. */
export interface Found {
  /** Start, corners and end. */
  corners: Point[];
  /** For each stretch between two corners, the stretches of the grid it runs on. */
  cover: string[][];
}

/** Each path as its corners, with the stretches of the grid between them. */
export function cornersOf(paths: ReadonlyMap<string, number[]>, grid: Grid): Map<string, Found> {
  const found = new Map<string, Found>();
  for (const [id, path] of paths) {
    const corners: Point[] = [];
    const cover: string[][] = [];
    path.forEach((point, k) => {
      const prev = path[k - 1];
      const next = path[k + 1];
      const straight = prev !== undefined && next !== undefined && point - prev === next - point;
      if (!straight) {
        corners.push(pointOf(grid, point));
        if (next !== undefined) cover.push([]);
      }
      if (next !== undefined) cover[cover.length - 1]?.push(stretchKey(point, next));
    });
    found.set(id, { corners, cover });
  }
  return found;
}

/**
 * Which of two routes goes on which side, wherever they run on the same line.
 *
 * Two routes that run together keep their sides for as long as they do, round every corner:
 * the one that turns off to the left at the end of the shared run is the left one all along.
 * The result maps `a|b|stretch` to where a goes from b: below zero nearer the line's start
 * (left of an upright line, above a level one), above zero further. The size says how much
 * the two ends of their run agree: 2 when both say so, 1 when one does or neither says
 * anything, 0.1 when they disagree and the far end has its way.
 */
export function sides(paths: ReadonlyMap<string, number[]>, W: number): Map<string, number> {
  const heading = (p: number, q: number) => headingOf(p, q, W);
  const intKey = (p: number, q: number): number =>
    Math.min(p, q) * 2 + (Math.abs(p - q) === 1 ? 0 : 1);
  const on = new Map<number, Array<{ id: string; at: number }>>();
  for (const [id, path] of paths) {
    for (let k = 0; k + 1 < path.length; k++) {
      const key = intKey(path[k] as number, path[k + 1] as number);
      let list = on.get(key);
      if (!list) {
        list = [];
        on.set(key, list);
      }
      list.push({ id, at: k });
    }
  }
  const rank = new Map([...paths.keys()].map((id, k) => [id, k]));
  const result = new Map<string, number>();
  // -1 when `out` leaves to the left of someone facing `facing`, 1 to the right, 0 straight on or not at all.
  const turn = (out: number | undefined, facing: number) =>
    out === undefined || out === facing ? 0 : out === (facing + 3) % 4 ? -1 : 1;
  for (const [a, pathA] of paths) {
    const rankA = rank.get(a) ?? 0;
    for (let k = 0; k + 1 < pathA.length; k++) {
      const ik = intKey(pathA[k] as number, pathA[k + 1] as number);
      const list = on.get(ik);
      if (!list || list.length <= 1) continue;
      const key = stretchKey(pathA[k] as number, pathA[k + 1] as number);
      for (let oi = 0; oi < list.length; oi++) {
        const other = list[oi] as { id: string; at: number };
        const b = other.id;
        if ((rank.get(b) ?? 0) <= rankA || result.has(`${a}|${b}|${key}`)) continue;
        const pathB = paths.get(b) as number[];
        // b may run along the shared stretch the other way.
        const step = pathB[other.at] === pathA[k] ? 1 : -1;
        const inB = (inA: number) => (step === 1 ? other.at : other.at + 1) + (inA - k) * step;
        let lo = k;
        let hi = k + 1;
        while (lo > 0 && pathB[inB(lo - 1)] === pathA[lo - 1]) lo--;
        while (hi + 1 < pathA.length && pathB[inB(hi + 1)] === pathA[hi + 1]) hi++;
        const from = (point: number, next: number | undefined) =>
          next === undefined ? undefined : heading(point, next);
        // Where each goes on from the far end of the run, as seen by someone travelling with a...
        const ahead = heading(pathA[hi - 1] as number, pathA[hi] as number);
        const far =
          turn(from(pathA[hi] as number, pathA[hi + 1]), ahead) -
          turn(from(pathA[hi] as number, pathB[inB(hi) + step]), ahead);
        // ...and where each came from, as seen by someone looking back: left and right swap.
        const back = heading(pathA[lo + 1] as number, pathA[lo] as number);
        const near =
          turn(from(pathA[lo] as number, pathB[inB(lo) - step]), back) -
          turn(from(pathA[lo] as number, pathA[lo - 1]), back);
        // Below zero: a is on the left of b, for someone travelling with a. With nothing to
        // tell them apart, any side will do, as long as it is the same one all along.
        const sf = Math.sign(far);
        const sn = Math.sign(near);
        const left =
          sf !== 0 && sn !== 0 && sf !== sn ? sf * 0.1 : sf && sn ? sf * 2 : sf || sn || -1;
        for (let m = lo; m < hi; m++) {
          const d = heading(pathA[m] as number, pathA[m + 1] as number);
          // Travelling right or up, the left is the side of the smaller coordinate.
          const sign = d === 0 || d === 3 ? left : -left;
          const shared = stretchKey(pathA[m] as number, pathA[m + 1] as number);
          result.set(`${a}|${b}|${shared}`, sign);
          result.set(`${b}|${a}|${shared}`, -sign);
        }
      }
    }
  }
  return result;
}

/** The piece of a route between two of its corners. */
interface Stretch {
  id: string;
  index: number;
  lo: number;
  hi: number;
  cover: string[];
  /** Which way the route turns off this stretch at each end: -1, 0 (it ends at a node) or 1. */
  lean: number;
  /**
   * Where the route goes from the end at `lo` and from the end at `hi`: the coordinate across
   * the line of the corner it turns to. Absent where the route ends.
   */
  leaves: readonly [number | undefined, number | undefined];
  /** Adjacent perpendicular stretches at the `lo` and `hi` ends, for post-spread endpoint coords. */
  adj: readonly [Stretch | undefined, Stretch | undefined];
  /** Ends at a station. */
  port: boolean;
  /** Starts at the edge's source station. */
  atStart: boolean;
  /** Ends at the edge's target station. */
  atEnd: boolean;
  /** Places an arrowhead at the `lo` end of this stretch. */
  arrowAtLo: boolean;
  /** Places an arrowhead at the `hi` end of this stretch. */
  arrowAtHi: boolean;
  /** Travel direction from `from -> to` along the stretch axis (`+1` ascending, `-1` descending). */
  travelDir: 1 | -1;
  /** Non-zero when merged into a shared-endpoint same-style trunk on its grid line. */
  trunkId: number;
  /** How far the stretch is moved off its line. */
  offset: number;
  shared: boolean;
}

/** Every route cut into its stretches, and the stretches that lie on each line of the grid. */
function stretchesOf(
  found: ReadonlyMap<string, Found>,
  byId: ReadonlyMap<string, RouteEdge>,
): {
  byRoute: Map<string, Stretch[]>;
  byLine: Map<string, { upright: boolean; fixed: number; stretches: Stretch[] }>;
} {
  const byLine = new Map<string, { upright: boolean; fixed: number; stretches: Stretch[] }>();
  const byRoute = new Map<string, Stretch[]>();
  for (const [id, { corners: points, cover }] of found) {
    const edge = byId.get(id);
    const own: Stretch[] = [];
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i] as Point;
      const b = points[i + 1] as Point;
      const upright = a.x === b.x;
      const fixed = upright ? a.x : a.y;
      const across = (other: Point | undefined) =>
        other ? (upright ? other.x : other.y) : undefined;
      const lean = (other: Point | undefined) =>
        other ? Math.sign((upright ? other.x : other.y) - fixed) : 0;
      const fromA = across(points[i - 1]);
      const fromB = across(points[i + 2]);
      const aAlong = upright ? a.y : a.x;
      const bAlong = upright ? b.y : b.x;
      const atStart = i === 0;
      const atEnd = i + 2 === points.length;
      const arrowAtA = atStart && Boolean(edge?.bothWays);
      const arrowAtB = atEnd;
      const stretch: Stretch = {
        id,
        index: i,
        lo: Math.min(aAlong, bAlong),
        hi: Math.max(aAlong, bAlong),
        cover: cover[i] ?? [],
        lean: lean(points[i - 1]) + lean(points[i + 2]),
        leaves: aAlong <= bAlong ? [fromA, fromB] : [fromB, fromA],
        adj: [undefined, undefined],
        port: atStart || atEnd,
        atStart,
        atEnd,
        arrowAtLo: aAlong <= bAlong ? arrowAtA : arrowAtB,
        arrowAtHi: aAlong <= bAlong ? arrowAtB : arrowAtA,
        travelDir: aAlong <= bAlong ? 1 : -1,
        trunkId: 0,
        offset: 0,
        shared: false,
      };
      own.push(stretch);
      const key = `${upright ? 'v' : 'h'}${fixed.toFixed(1)}`;
      const entry = byLine.get(key);
      if (entry) entry.stretches.push(stretch);
      else byLine.set(key, { upright, fixed, stretches: [stretch] });
    }
    for (let i = 0; i < own.length; i++) {
      const s = own[i] as Stretch;
      s.adj = s.travelDir === 1 ? [own[i - 1], own[i + 1]] : [own[i + 1], own[i - 1]];
    }
    byRoute.set(id, own);
  }
  return { byRoute, byLine };
}

/** One atomic track unit on a grid line: either a single stretch or a merged single-hub star trunk. */
interface TrunkUnit {
  stretches: Stretch[];
  lo: number;
  hi: number;
  lean: number;
  port: boolean;
  ends: Array<readonly [number, number]>;
}

/** Whether at least two distinct track units place arrowheads onto the same station face. */
function hasCrowdedArrowheads(
  units: readonly TrunkUnit[],
  byId: ReadonlyMap<string, RouteEdge>,
): boolean {
  const counts = new Map<number, number>();
  const bump = (nodeId: number): boolean => {
    const next = (counts.get(nodeId) ?? 0) + 1;
    counts.set(nodeId, next);
    return next >= 2;
  };
  for (const unit of units) {
    const seen = new Set<number>();
    for (const s of unit.stretches) {
      const edge = byId.get(s.id);
      if (!edge) continue;
      if (s.atEnd && !seen.has(edge.to)) {
        seen.add(edge.to);
        if (bump(edge.to)) return true;
      }
      if (s.atStart && edge.bothWays && !seen.has(edge.from)) {
        seen.add(edge.from);
        if (bump(edge.from)) return true;
      }
    }
  }
  return false;
}

/**
 * Available horizontal room below a node's label block when a vertical port group meets the
 * bottom of a station (and does not also touch the narrow top face of any station).
 */
function bottomPortSpan(
  group: readonly Stretch[],
  upright: boolean,
  fixed: number,
  nodes: readonly RouteNode[],
): number | undefined {
  if (!upright) return undefined;
  let touchesBottom = false;
  let maxSpan = Number.POSITIVE_INFINITY;
  for (const n of nodes) {
    if (n.groupBorder) continue;
    const c = stationCenter(n);
    if (Math.abs(fixed - c.x) > n.station.width / 2) continue;
    for (const s of group) {
      if (!s.port) continue;
      if (Math.abs(s.hi - c.y) < 1 && s.lo < c.y - 0.5) return undefined;
      if (Math.abs(fixed - c.x) < 1 && Math.abs(s.lo - c.y) < 1 && s.hi > c.y + 0.5) {
        touchesBottom = true;
        maxSpan = Math.min(maxSpan, n.area.width);
      }
    }
  }
  return touchesBottom && maxSpan > PORT_WIDTH_AT_MOST ? maxSpan : undefined;
}

/** Whether a spread group touches the top-right quadrant of a node that carries a self-loop. */
function loopBias(
  group: readonly Stretch[],
  upright: boolean,
  fixed: number,
  nodes: readonly RouteNode[],
): 'negative' | 'positive' | undefined {
  for (const n of nodes) {
    if (!n.hasLoop || n.groupBorder) continue;
    const c = stationCenter(n);
    if (
      upright &&
      Math.abs(fixed - c.x) < 1 &&
      group.some((s) => s.lo < c.y - 0.5 && Math.abs(s.hi - c.y) < 1)
    ) {
      return 'negative';
    }
    if (
      !upright &&
      Math.abs(fixed - c.y) < 1 &&
      group.some((s) => s.hi > c.x + 0.5 && Math.abs(s.lo - c.x) < 1)
    ) {
      return 'positive';
    }
  }
  return undefined;
}

/** What `sides` says of two routes whose run ends disagree: the far end has its way, weakly. */
const WEAK = 0.5;

const shareStation = (a?: readonly [number, number], b?: readonly [number, number]): boolean =>
  !!a && !!b && (a[0] === b[0] || a[0] === b[1] || a[1] === b[0] || a[1] === b[1]);

const unitSharesStation = (a: TrunkUnit, b: TrunkUnit): boolean =>
  a.ends.some((ea) => b.ends.some((eb) => shareStation(ea, eb)));

/**
 * Two routes whose run ends disagree cross either way; `sides` has the far end choose. Where
 * one of them is a rail of a bundle (rails that share a station) and the other is not, the
 * other goes on the side of the bundle it is on from the bundle's other rails, so that it
 * crosses the bundle instead of running inside it.
 */
function keepBundles(units: readonly TrunkUnit[], pref: number[][]): void {
  const n = units.length;
  const decided: Array<[number, number, number]> = [];
  for (let i = 0; i < n; i++) {
    const ui = units[i] as TrunkUnit;
    for (let j = 0; j < n; j++) {
      const w = (pref[i] as number[])[j] ?? 0;
      if (i === j || w === 0 || Math.abs(w) >= WEAK) continue;
      const uj = units[j] as TrunkUnit;
      if (unitSharesStation(ui, uj)) continue;
      let vote = 0;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j || !unitSharesStation(units[k] as TrunkUnit, uj)) continue;
        const v = (pref[i] as number[])[k] ?? 0;
        if (Math.abs(v) >= WEAK) vote += Math.sign(v);
      }
      if (vote !== 0) decided.push([i, j, Math.sign(vote) * Math.abs(w)]);
    }
  }
  for (const [i, j, w] of decided) {
    (pref[i] as number[])[j] = w;
    (pref[j] as number[])[i] = -w;
  }
}

/** True when neither stretch places an arrowhead strictly inside the other stretch's span. */
function noArrowCollision(a: Stretch, b: Stretch): boolean {
  if (a.arrowAtLo && b.lo < a.lo - 1 && b.hi > a.lo + 1) return false;
  if (a.arrowAtHi && b.lo < a.hi - 1 && b.hi > a.hi + 1) return false;
  if (b.arrowAtLo && a.lo < b.lo - 1 && a.hi > b.lo + 1) return false;
  if (b.arrowAtHi && a.lo < b.hi - 1 && a.hi > b.hi + 1) return false;
  return true;
}

/**
 * Partitions overlapping stretches on one grid line into atomic track units: same-style,
 * same-directionality stretches that share one common hub endpoint (forming a pure fan-out or
 * fan-in star) collapse onto a single shared trunk unit, while differing styles, unrelated edges,
 * and arrowhead-colliding runs remain separate tracks.
 */
function buildTrunkUnits(
  group: readonly Stretch[],
  nodes: readonly RouteNode[],
  ends: ReadonlyMap<string, readonly [number, number]>,
  byId: ReadonlyMap<string, RouteEdge>,
  beside: (s: Stretch, t: Stretch) => number,
  allocTrunkId: () => number,
): TrunkUnit[] {
  interface HubPool {
    hub: number;
    roleRank: number;
    indices: number[];
  }
  const pools = new Map<string, HubPool>();
  const addPool = (key: string, hub: number, roleRank: number, idx: number) => {
    let pool = pools.get(key);
    if (!pool) {
      pool = { hub, roleRank, indices: [] };
      pools.set(key, pool);
    }
    pool.indices.push(idx);
  };

  for (let i = 0; i < group.length; i++) {
    const s = group[i] as Stretch;
    const e = byId.get(s.id);
    if (!e?.style) continue;
    // Match by whether the edge places an arrowhead onto the shared hub (Mermaid/ELK port rule):
    // - `out:H`: unidirectional outgoing from H (no arrowhead at H)
    // - `in:H`: incoming to H or bidirectional touching H (arrowhead at H)
    // - `none`: arrowhead presence varies across steps -> never bundle at H
    const fromRole = edgeHubRole(e, false);
    const toRole = edgeHubRole(e, true);
    if (fromRole !== 'none') {
      addPool(`${e.style}|${fromRole}:${e.from}`, e.from, fromRole === 'in' ? 1 : 0, i);
    }
    if (toRole !== 'none' && (e.to !== e.from || toRole !== fromRole)) {
      addPool(`${e.style}|${toRole}:${e.to}`, e.to, toRole === 'in' ? 1 : 0, i);
    }
  }

  const ranked = [...pools.values()]
    .filter((p) => p.indices.length >= 2)
    .map((p) => {
      let minLo = Number.POSITIVE_INFINITY;
      let maxHi = Number.NEGATIVE_INFINITY;
      let touchesHub = 0;
      for (const idx of p.indices) {
        const s = group[idx] as Stretch;
        const e = byId.get(s.id);
        if (s.lo < minLo) minLo = s.lo;
        if (s.hi > maxHi) maxHi = s.hi;
        if (e && ((e.from === p.hub && s.atStart) || (e.to === p.hub && s.atEnd))) touchesHub = 1;
      }
      const center = nodes[p.hub] ? stationCenter(nodes[p.hub] as RouteNode) : { x: 0, y: 0 };
      return {
        ...p,
        touchesHub,
        span: maxHi - minLo,
        cx: center.x,
        cy: center.y,
      };
    })
    .sort(
      (a, b) =>
        b.indices.length - a.indices.length ||
        b.touchesHub - a.touchesHub ||
        b.span - a.span ||
        a.cx - b.cx ||
        a.cy - b.cy ||
        a.roleRank - b.roleRank,
    );

  const sameUnorderedPair = (ea: RouteEdge, eb: RouteEdge): boolean =>
    (ea.from === eb.from && ea.to === eb.to) || (ea.from === eb.to && ea.to === eb.from);

  const hubTravelDir = (s: Stretch, e: RouteEdge, hub: number, roleRank: number): 1 | -1 =>
    roleRank === 0 ? s.travelDir : e.to === hub ? s.travelDir : s.travelDir === 1 ? -1 : 1;

  const canShareTrack = (ia: number, ib: number, hub: number, roleRank: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    const ea = byId.get(sa.id);
    const eb = byId.get(sb.id);
    if (!ea || !eb || sa.id === sb.id) return false;
    if (sameUnorderedPair(ea, eb)) return false;
    // Do not merge opposite-heading loops on a shared corridor (e.g. `A --> H` moving left vs
    // `B <-> H` moving right, which would visually bridge `A` straight into `B`'s arrowhead).
    if (hubTravelDir(sa, ea, hub, roleRank) !== hubTravelDir(sb, eb, hub, roleRank)) return false;
    return noArrowCollision(sa, sb);
  };

  const canPair = (ia: number, ib: number, hub: number, roleRank: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    if (Math.min(sa.hi, sb.hi) - Math.max(sa.lo, sb.lo) <= 0.5) return false;
    return canShareTrack(ia, ib, hub, roleRank);
  };

  const assigned = new Uint8Array(group.length);
  const units: TrunkUnit[] = [];
  /** The stretches of each trunk, and which trunk a stretch is in (-1: none). */
  const comps: number[][] = [];
  const unitOf = new Int32Array(group.length).fill(-1);
  const makeUnit = (members: Stretch[]): TrunkUnit => {
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    let leanSum = 0;
    let port = false;
    const unitEnds: Array<readonly [number, number]> = [];
    for (const s of members) {
      if (s.lo < lo) lo = s.lo;
      if (s.hi > hi) hi = s.hi;
      leanSum += s.lean;
      if (s.port) port = true;
      const pair = ends.get(s.id);
      if (pair) unitEnds.push(pair);
    }
    return {
      stretches: members,
      lo,
      hi,
      lean: leanSum / members.length,
      port,
      ends: unitEnds,
    };
  };

  for (const pool of ranked) {
    const avail = pool.indices.filter((idx) => !assigned[idx]);
    if (avail.length < 2) continue;
    const availSet = new Set(avail);
    // Do not merge two branches across a rail that cannot join the same trunk unit and strictly
    // avoids crossing BOTH (`|w| >= WEAK` on opposite sides); weak `0.1` ties never split a trunk.
    const splitByStrictOther = (ia: number, ib: number): boolean => {
      const sa = group[ia] as Stretch;
      const sb = group[ib] as Stretch;
      for (let oi = 0; oi < group.length; oi++) {
        if (oi === ia || oi === ib) continue;
        if (
          availSet.has(oi) &&
          canShareTrack(ia, oi, pool.hub, pool.roleRank) &&
          canShareTrack(ib, oi, pool.hub, pool.roleRank)
        ) {
          continue;
        }
        const other = group[oi] as Stretch;
        const wa = beside(sa, other);
        if (Math.abs(wa) < WEAK) continue;
        const wb = beside(sb, other);
        if (Math.abs(wb) >= WEAK && Math.sign(wa) !== Math.sign(wb)) return true;
      }
      return false;
    };
    const visited = new Set<number>();
    for (const seed of avail) {
      if (visited.has(seed)) continue;
      const comp: number[] = [seed];
      visited.add(seed);
      for (let q = 0; q < comp.length; q++) {
        const cur = comp[q] as number;
        for (const cand of avail) {
          if (visited.has(cand)) continue;
          if (!canPair(cur, cand, pool.hub, pool.roleRank)) continue;
          if (
            !comp.every(
              (m) =>
                canShareTrack(m, cand, pool.hub, pool.roleRank) && !splitByStrictOther(m, cand),
            )
          ) {
            continue;
          }
          visited.add(cand);
          comp.push(cand);
        }
      }
      if (comp.length >= 2) {
        for (const idx of comp) {
          assigned[idx] = 1;
          unitOf[idx] = comps.length;
        }
        comps.push(comp);
      }
    }
  }

  // A stretch that runs from one hub to another belongs to the trunk at each of them: to the
  // rails that leave its start with it, and to the rails that come into its end with it. A trunk
  // made at one hub so takes in what joins one of its stretches at the other hub, where every two
  // of its stretches then either may share a track at a hub of their own, or lie beside each
  // other where the connections that reading implies are drawn, or lie a clear way apart with the
  // first leading on to where the later one goes. Without this, of `A --> X`, `A --> Y`, `B --> X`, `B --> Y` each target
  // got two arrowheads side by side: the rail that had left its source in a trunk could not join
  // the other rail into its target.
  const poolsOf: HubPool[][] = Array.from({ length: group.length }, () => []);
  for (const pool of ranked) for (const idx of pool.indices) (poolsOf[idx] as HubPool[]).push(pool);
  // Apart means a clear way apart, not end to end: where one rail turned off the line at the
  // place another came onto it, the two corners would read as one rail that runs on, from the
  // source of the rail that comes in to the target of the rail that leaves.
  const apartOnLine = (ia: number, ib: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    return Math.max(sa.lo, sb.lo) - Math.min(sa.hi, sb.hi) >= JOIN_CLEAR;
  };
  const shareAtSomeHub = (ia: number, ib: number): boolean =>
    (poolsOf[ia] as HubPool[]).some(
      (pool) => pool.indices.includes(ib) && canShareTrack(ia, ib, pool.hub, pool.roleRank),
    );
  // Two rails that run the same way on one track read as if the source of each led to the target
  // of the other as well. Where both of those connections are drawn too, in the same style, that
  // reading is true, and the two may lie on one track: `A --> Y` and `B --> X` beside `A --> X`
  // and `B --> Y`.
  const drawn = new Set<string>();
  for (const e of byId.values()) {
    if (!e.style) continue;
    drawn.add(`${e.style}|${e.from}>${e.to}`);
    if (e.bothWays) drawn.add(`${e.style}|${e.to}>${e.from}`);
  }
  const crossLinked = (ia: number, ib: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    const ea = byId.get(sa.id);
    const eb = byId.get(sb.id);
    if (!ea?.style || !eb || ea.style !== eb.style || sa.travelDir !== sb.travelDir) return false;
    if (ea.bothWays || eb.bothWays) return false;
    return (
      drawn.has(`${ea.style}|${ea.from}>${eb.to}`) &&
      drawn.has(`${ea.style}|${eb.from}>${ea.to}`) &&
      noArrowCollision(sa, sb)
    );
  };
  // Rails that lie a clear way apart on one track are still one line to the eye: what comes onto
  // it first seems to lead on to where the later one goes. That reading has to be true as well:
  // the two have one source or one target, or the connection from the source of the first to the
  // target of the later one is drawn. Without this, each pair of a chain could pass while its
  // ends did not: `A --> Y`, `D --> Y`, `D --> Z`, `B --> Z` and `B --> W` along one row read as
  // `A --> W`.
  const ledOn = (ia: number, ib: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    const aFirst = sa.travelDir === 1 ? sa.lo < sb.lo : sa.hi > sb.hi;
    const first = byId.get((aFirst ? sa : sb).id);
    const later = byId.get((aFirst ? sb : sa).id);
    if (!first?.style || !later) return false;
    return (
      first.from === later.from ||
      first.to === later.to ||
      drawn.has(`${first.style}|${first.from}>${later.to}`)
    );
  };
  const membersOf = (idx: number): number[] =>
    (unitOf[idx] as number) >= 0 ? (comps[unitOf[idx] as number] as number[]) : [idx];
  /** A rail outside the two trunks that keeps to one side of one stretch and to the other side of the other. */
  const splitBetween = (ia: number, ib: number, own: ReadonlySet<number>): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    for (let oi = 0; oi < group.length; oi++) {
      if (own.has(oi)) continue;
      const other = group[oi] as Stretch;
      const wa = beside(sa, other);
      if (Math.abs(wa) < WEAK) continue;
      const wb = beside(sb, other);
      if (Math.abs(wb) >= WEAK && Math.sign(wa) !== Math.sign(wb)) return true;
    }
    return false;
  };
  for (let grew = true; grew; ) {
    grew = false;
    for (const pool of ranked) {
      for (const i of pool.indices) {
        for (const j of pool.indices) {
          if (j <= i) continue;
          const ui = unitOf[i] as number;
          const uj = unitOf[j] as number;
          // two stretches that are in no trunk were tried at this hub already
          if ((ui < 0 && uj < 0) || (ui >= 0 && ui === uj)) continue;
          if (!canPair(i, j, pool.hub, pool.roleRank)) continue;
          const a = membersOf(i);
          const b = membersOf(j);
          if (
            !a.every((m) =>
              b.every(
                (c) =>
                  shareAtSomeHub(m, c) || crossLinked(m, c) || (apartOnLine(m, c) && ledOn(m, c)),
              ),
            )
          ) {
            continue;
          }
          const both = [...a, ...b];
          // Only rails that run one way, all the same way along the line: a rail with an
          // arrowhead at each end, or two fans that head for opposite ends of one rail, would
          // read as leading on to the far hub.
          const heading = (group[i] as Stretch).travelDir;
          if (
            !both.every((idx) => {
              const s = group[idx] as Stretch;
              return s.travelDir === heading && byId.get(s.id)?.bothWays !== true;
            })
          ) {
            continue;
          }
          if (splitBetween(i, j, new Set(both))) continue;
          let at = ui >= 0 ? ui : uj;
          if (ui >= 0 && uj >= 0) {
            comps[uj] = [];
            at = ui;
          }
          comps[at] = both;
          for (const idx of both) {
            unitOf[idx] = at;
            assigned[idx] = 1;
          }
          grew = true;
        }
      }
    }
  }

  for (const comp of comps) {
    if (comp.length < 2) continue;
    const tid = allocTrunkId();
    units.push(
      makeUnit(
        comp.map((idx) => {
          const s = group[idx] as Stretch;
          s.trunkId = tid;
          return s;
        }),
      ),
    );
  }
  for (let i = 0; i < group.length; i++) {
    if (!assigned[i]) units.push(makeUnit([group[i] as Stretch]));
  }
  return units;
}

/**
 * Gives the stretches that overlap on one line an offset each, so that they run side by side:
 * each as far over as the routes beside it ask, and those that never run beside each other by
 * which way they turn off.
 */
function spread(
  line: { upright: boolean; fixed: number; stretches: Stretch[] },
  side: ReadonlyMap<string, number>,
  nodes: readonly RouteNode[],
  ends: ReadonlyMap<string, readonly [number, number]>,
  byId: ReadonlyMap<string, RouteEdge>,
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  allocTrunkId: () => number,
): void {
  /** The sign of where `s` belongs relative to `t`; 0 when they do not run side by side. */
  const beside = (s: Stretch, t: Stretch): number => {
    const theirs = new Set(t.cover);
    const common = s.cover.find((key) => theirs.has(key));
    return common === undefined ? 0 : (side.get(`${s.id}|${t.id}|${common}`) ?? 0);
  };
  const besideUnits = (a: TrunkUnit, b: TrunkUnit): number => {
    let strongSum = 0;
    let strongCount = 0;
    let weakSum = 0;
    let weakCount = 0;
    for (const s of a.stretches) {
      for (const t of b.stretches) {
        const w = beside(s, t);
        if (w === 0) continue;
        if (Math.abs(w) >= WEAK) {
          strongSum += w;
          strongCount++;
        } else {
          weakSum += w;
          weakCount++;
        }
      }
    }
    if (strongCount > 0 && strongSum !== 0) return strongSum;
    return weakCount > 0 ? weakSum / weakCount : 0;
  };
  const settle = (group: Stretch[]) => {
    if (group.length < 2) return;
    const units = buildTrunkUnits(group, nodes, ends, byId, beside, allocTrunkId);
    for (const u of units) {
      if (u.stretches.length > 1) {
        for (const s of u.stretches) s.shared = true;
      }
    }
    const n = units.length;
    if (n < 2) return;
    const pref: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const w = besideUnits(units[i] as TrunkUnit, units[j] as TrunkUnit);
        (pref[i] as number[])[j] = w;
        (pref[j] as number[])[i] = -w;
      }
    }
    keepBundles(units, pref);
    const remaining = new Set(Array.from({ length: n }, (_, i) => i));
    const ordered: number[] = [];
    while (remaining.size > 0) {
      let bestIdx = -1;
      let bestIn = Number.POSITIVE_INFINITY;
      let bestNet = Number.POSITIVE_INFINITY;
      for (const i of remaining) {
        let inWeight = 0;
        let net = 0;
        for (const j of remaining) {
          if (i === j) continue;
          const w = (pref[i] as number[])[j] ?? 0;
          if (w > 0) inWeight += w;
          net += w;
        }
        const ui = units[i] as TrunkUnit;
        const ub = bestIdx >= 0 ? (units[bestIdx] as TrunkUnit) : undefined;
        if (
          inWeight < bestIn - 1e-9 ||
          (Math.abs(inWeight - bestIn) <= 1e-9 &&
            (net < bestNet - 1e-9 ||
              (Math.abs(net - bestNet) <= 1e-9 &&
                ub !== undefined &&
                (ui.lean - ub.lean || ui.lo - ub.lo) < 0)))
        ) {
          bestIdx = i;
          bestIn = inWeight;
          bestNet = net;
        }
      }
      remaining.delete(bestIdx);
      ordered.push(bestIdx);
    }
    for (let pass = 0; pass < n; pass++) {
      let swapped = false;
      for (let k = 0; k + 1 < n; k++) {
        const i = ordered[k] as number;
        const j = ordered[k + 1] as number;
        if (((pref[i] as number[])[j] ?? 0) > 1e-9) {
          ordered[k] = j;
          ordered[k + 1] = i;
          swapped = true;
        }
      }
      if (!swapped) break;
    }
    const sortedUnits = ordered.map((i) => units[i] as TrunkUnit);
    const tracks = new Array<number>(n).fill(0);
    let maxTrack = 0;
    for (let i = 0; i < n; i++) {
      const ui = sortedUnits[i] as TrunkUnit;
      let t = 0;
      for (let j = 0; j < i; j++) {
        const uj = sortedUnits[j] as TrunkUnit;
        if (Math.min(ui.hi, uj.hi) - Math.max(ui.lo, uj.lo) > -0.5) {
          t = Math.max(t, (tracks[j] as number) + 1);
        }
      }
      tracks[i] = t;
      if (t > maxTrack) maxTrack = t;
    }
    if (maxTrack === 0) return;
    const bias = loopBias(group, line.upright, line.fixed, nodes);
    const port = sortedUnits.some((u) => u.port);
    const bottomSpan =
      port && !bias ? bottomPortSpan(group, line.upright, line.fixed, nodes) : undefined;
    const room = bias
      ? Math.min(LOOP_SIDE_WIDTH_AT_MOST, Math.max(LOOP_SIDE_WIDTH, maxTrack * MIN_GAP))
      : bottomSpan !== undefined
        ? (() => {
            const maxRoom = Math.min(BOTTOM_PORT_WIDTH_AT_MOST, bottomSpan);
            return Math.min(
              maxRoom,
              Math.max(Math.min(BOTTOM_PORT_WIDTH, maxRoom), maxTrack * MIN_GAP),
            );
          })()
        : port
          ? Math.min(PORT_WIDTH_AT_MOST, Math.max(PORT_WIDTH, maxTrack * MIN_GAP))
          : Math.max(BUNDLE_WIDTH, maxTrack * MIN_GAP);
    const preferredGap =
      bottomSpan !== undefined
        ? BOTTOM_PORT_GAP
        : port && !bias && maxTrack <= 2 && hasCrowdedArrowheads(sortedUnits, byId)
          ? PORT_ARROW_GAP
          : GAP;
    let gap = Math.min(preferredGap, room / maxTrack);
    let shift = 0;
    if (!bias) {
      let minOff = -room;
      let maxOff = room;
      const gLo = Math.min(...group.map((s) => s.lo)) + 1;
      const gHi = Math.max(...group.map((s) => s.hi)) - 1;
      const axisSpan = (r: { x: number; y: number; width: number; height: number }) =>
        line.upright
          ? ([r.y, r.y + r.height, r.x, r.x + r.width] as const)
          : ([r.x, r.x + r.width, r.y, r.y + r.height] as const);
      for (const { area, labelArea, groupBorder } of nodes) {
        if (groupBorder) continue;
        for (const box of labelArea ? [area, labelArea] : [area]) {
          const [par0, par1, perp0, perp1] = axisSpan(box);
          if (gHi <= par0 || gLo >= par1) continue;
          if (perp1 <= line.fixed) minOff = Math.max(minOff, perp1 + 1.5 - line.fixed);
          else if (perp0 >= line.fixed) maxOff = Math.min(maxOff, perp0 - 1.5 - line.fixed);
        }
      }
      for (const { rect } of groups) {
        const [par0, par1, perp0, perp1] = axisSpan(rect);
        if (gHi <= par0 || gLo >= par1) continue;
        for (const b of [perp0, perp1]) {
          if (b < line.fixed) minOff = Math.max(minOff, b + BORDER_KEEP_OUT - line.fixed);
          else if (b > line.fixed) maxOff = Math.min(maxOff, b - BORDER_KEEP_OUT - line.fixed);
        }
      }
      for (const w of walls) {
        const [par0, par1, perp0, perp1] = axisSpan(w);
        if (gHi <= par0 || gLo >= par1) continue;
        if (perp1 <= line.fixed) minOff = Math.max(minOff, perp1 + 2 - line.fixed);
        else if (perp0 >= line.fixed) maxOff = Math.min(maxOff, perp0 - 2 - line.fixed);
      }
      if (port && bottomSpan === undefined) {
        const clampStation = (nd: RouteNode | undefined, s: Stretch) => {
          if (!nd || nd.groupBorder) return;
          const c = stationCenter(nd);
          if (line.upright && Math.abs(s.lo - c.y) < 1 && s.hi > c.y + 0.5) return;
          const p0 = (line.upright ? nd.station.x : nd.station.y) + 2;
          const p1 =
            (line.upright ? nd.station.x + nd.station.width : nd.station.y + nd.station.height) - 2;
          if (line.fixed >= p0 - 1 && line.fixed <= p1 + 1) {
            minOff = Math.max(minOff, p0 - line.fixed);
            maxOff = Math.min(maxOff, p1 - line.fixed);
          }
        };
        for (const s of group) {
          if (!s.port) continue;
          const edge = byId.get(s.id);
          if (!edge) continue;
          if (s.atStart) clampStation(nodes[edge.from], s);
          if (s.atEnd) clampStation(nodes[edge.to], s);
        }
      }
      if (maxOff - minOff >= maxTrack * (TIGHT_GAP + 0.05)) {
        gap = Math.max(TIGHT_GAP, Math.min(gap, (maxOff - minOff) / maxTrack));
        const half = (maxTrack * gap) / 2;
        if (-half < minOff) shift = minOff + half;
        else if (half > maxOff) shift = maxOff - half;
      }
    }
    sortedUnits.forEach((u, i) => {
      const k = tracks[i] as number;
      const offset =
        bias === 'negative'
          ? (k - maxTrack) * gap
          : bias === 'positive'
            ? k * gap
            : (k - maxTrack / 2) * gap + shift;
      for (const s of u.stretches) {
        s.offset = offset;
        s.shared = true;
      }
    });
  };
  line.stretches.sort((a, b) => a.lo - b.lo);
  let group: Stretch[] = [];
  let end = Number.NEGATIVE_INFINITY;
  for (const stretch of line.stretches) {
    if (stretch.lo < end - 0.5) group.push(stretch);
    else {
      settle(group);
      group = [stretch];
    }
    end = Math.max(end, stretch.hi);
  }
  settle(group);
}

/** Two stretches run beside each other where they overlap by more than this. */
const BESIDE = 6;
/** How often `separate` looks again for rails that moving others has brought too near. */
const SEPARATE_ROUNDS = 4;

/**
 * Positions no nearer to each other than `gaps` asks, in the order given, that are as near
 * to `wanted` as that allows (least squares): `gaps[i]` is kept between `i` and `i + 1`.
 */
function keepApart(wanted: readonly number[], gaps: readonly number[]): number[] {
  // With the gaps taken out, the positions only have to stay in order: runs that are out of
  // order are pooled into their mean.
  const before: number[] = [0];
  for (let i = 0; i + 1 < wanted.length; i++) {
    before.push((before[i] as number) + (gaps[i] as number));
  }
  const pools: Array<{ sum: number; count: number }> = [];
  wanted.forEach((at, i) => {
    let pool = { sum: at - (before[i] as number), count: 1 };
    for (;;) {
      const last = pools[pools.length - 1];
      if (!last || last.sum / last.count <= pool.sum / pool.count) break;
      pool = { sum: last.sum + pool.sum, count: last.count + pool.count };
      pools.pop();
    }
    pools.push(pool);
  });
  const result: number[] = [];
  for (const { sum, count } of pools) {
    for (let k = 0; k < count; k++) result.push(sum / count + (before[result.length] as number));
  }
  return result;
}

const stretchLo = (s: Stretch): number => s.lo + (s.adj[0]?.offset ?? 0);
const stretchHi = (s: Stretch): number => s.hi + (s.adj[1]?.offset ?? 0);

/**
 * Which side of rail `b` (at `bAt`) rail `a` has to be on not to cross it where one of them
 * turns off: below zero the side of the smaller coordinate, above zero the other, 0 when
 * neither turns off within the other's length, or the two ends disagree.
 */
function sideToTurnOff(a: Stretch, aAt: number, b: Stretch, bAt: number): number {
  let vote = 0;
  const aLo = stretchLo(a);
  const aHi = stretchHi(a);
  const bLo = stretchLo(b);
  const bHi = stretchHi(b);
  // A rail that turns off where the other runs on goes on the side of the other that it turns
  // towards: from the far side, its turn would cross the other.
  const from = (
    s: Stretch,
    sLo: number,
    sHi: number,
    otherLo: number,
    otherHi: number,
    otherAt: number,
    sign: number,
  ) => {
    [sLo, sHi].forEach((end, k) => {
      const to = s.leaves[k];
      if (to === undefined || end <= otherLo + 0.5 || end >= otherHi - 0.5) return;
      const way = Math.sign(to - otherAt);
      if (way === 0) return;
      vote += sign * way;
    });
  };
  from(a, aLo, aHi, bLo, bHi, bAt, 1);
  from(b, bLo, bHi, aLo, aHi, aAt, -1);
  // Two rails turning off at the exact same endpoint toward opposite sides avoid crossing when
  // each sits on the side it turns towards.
  for (const k of [0, 1] as const) {
    const endA = k === 0 ? aLo : aHi;
    const endB = k === 0 ? bLo : bHi;
    if (Math.abs(endA - endB) > 0.5) continue;
    const toA = a.leaves[k];
    const toB = b.leaves[k];
    if (toA === undefined || toB === undefined) continue;
    const wayA = Math.sign(toA - bAt);
    const wayB = Math.sign(toB - aAt);
    if (wayA !== 0 && wayB !== 0 && wayA !== wayB) {
      vote += wayA;
    }
  }
  return vote;
}

interface SepItem {
  stretches: Stretch[];
  ids: Set<string>;
  line: number;
  lo: number;
  hi: number;
}

function sideToTurnOffItems(a: SepItem, aAt: number, b: SepItem, bAt: number): number {
  let vote = 0;
  for (const sa of a.stretches) {
    for (const sb of b.stretches) {
      vote += sideToTurnOff(sa, aAt, sb, bAt);
    }
  }
  return Math.sign(vote);
}

/**
 * Lines of the grid can stand nearer to each other than rails are set apart, and each line
 * spreads its rails without looking at the next: a rail of one line can end up on a rail of
 * another. Moves such rails `GAP` apart, each as little as that takes, in the order they are
 * in. Rails of one line keep the distance `spread` gave them, and collapsed trunks stay atomic
 * as a single unit; a rail of another line is put between them in the order that keeps a rail
 * that turns off from crossing the others.
 */
function separate(
  lines: Iterable<{ upright: boolean; fixed: number; stretches: Stretch[] }>,
): void {
  const all = [...lines];
  for (const upright of [false, true]) {
    const items: SepItem[] = [];
    for (const line of all) {
      if (line.upright !== upright) continue;
      const byTrunk = new Map<number, Stretch[]>();
      for (const stretch of line.stretches) {
        if (stretch.trunkId > 0) {
          let list = byTrunk.get(stretch.trunkId);
          if (!list) {
            list = [];
            byTrunk.set(stretch.trunkId, list);
          }
          list.push(stretch);
        } else {
          items.push({
            stretches: [stretch],
            ids: new Set([stretch.id]),
            line: line.fixed,
            lo: stretch.lo,
            hi: stretch.hi,
          });
        }
      }
      for (const list of byTrunk.values()) {
        let lo = Number.POSITIVE_INFINITY;
        let hi = Number.NEGATIVE_INFINITY;
        const ids = new Set<string>();
        for (const s of list) {
          if (s.lo < lo) lo = s.lo;
          if (s.hi > hi) hi = s.hi;
          ids.add(s.id);
        }
        items.push({ stretches: list, ids, line: line.fixed, lo, hi });
      }
    }
    const at = (item: SepItem) => item.line + (item.stretches[0]?.offset ?? 0);
    const sharesRouteId = (a: SepItem, b: SepItem): boolean => {
      for (const id of a.ids) if (b.ids.has(id)) return true;
      return false;
    };
    for (let round = 0; round < SEPARATE_ROUNDS; round++) {
      items.sort((a, b) => at(a) - at(b) || a.line - b.line || a.lo - b.lo);
      // Rails that run beside each other within a gap form one cluster, which is solved as a
      // whole wherever two of its rails from different lines are too near.
      const cluster = items.map((_, i) => i);
      const root = (i: number): number => {
        let r = i;
        while (cluster[r] !== r) r = cluster[r] as number;
        cluster[i] = r;
        return r;
      };
      const tooNear = new Set<number>();
      items.forEach((a, i) => {
        for (let j = i + 1; j < items.length; j++) {
          const b = items[j] as SepItem;
          const distance = at(b) - at(a);
          if (distance > GAP + 0.01) break;
          const beside = Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo) > BESIDE;
          if (!beside || sharesRouteId(a, b)) continue;
          cluster[root(j)] = root(i);
          if (a.line !== b.line && distance < GAP - 0.01) tooNear.add(i);
        }
      });
      if (tooNear.size === 0) break;
      const solve = new Set([...tooNear].map(root));
      const members = new Map<number, number[]>();
      items.forEach((_, i) => {
        const r = root(i);
        if (!solve.has(r)) return;
        const list = members.get(r);
        if (list) list.push(i);
        else members.set(r, [i]);
      });
      for (const list of members.values()) {
        // Only rails of different lines change places: `spread` has set those of one line.
        // Allow an item to shift left past neutral different-line items when an earlier item asks
        // to sit after it, without disturbing the relative order of any two items on the same line.
        for (let pass = 0; pass < list.length; pass++) {
          let moved = false;
          for (let k = 1; k < list.length; k++) {
            const bIdx = list[k] as number;
            const b = items[bIdx] as SepItem;
            let target = -1;
            for (let j = k - 1; j >= 0; j--) {
              const a = items[list[j] as number] as SepItem;
              if (a.line === b.line) break;
              const pref = sideToTurnOffItems(a, at(a), b, at(b));
              if (pref < 0) break;
              if (pref > 0) target = j;
            }
            if (target >= 0) {
              list.splice(k, 1);
              list.splice(target, 0, bIdx);
              moved = true;
            }
          }
          if (!moved) break;
        }
        const wanted = list.map((i) => at(items[i] as SepItem));
        const gaps = list.slice(0, -1).map((i, k) => {
          const a = items[i] as SepItem;
          const b = items[list[k + 1] as number] as SepItem;
          return a.line === b.line ? (wanted[k + 1] as number) - (wanted[k] as number) : GAP;
        });
        keepApart(wanted, gaps).forEach((position, k) => {
          const item = items[list[k] as number] as SepItem;
          const nextOffset = position - item.line;
          for (const s of item.stretches) {
            s.offset = nextOffset;
            s.shared = true;
          }
        });
      }
    }
  }
}

/** Where a route that ends at `end`, coming from `towards`, stops: at the edge of the station; below a node, under its labels. */
function cutAtStation(end: Point, towards: Point, node: RouteNode): Point {
  const upright = end.x === towards.x;
  const way = Math.sign(upright ? towards.y - end.y : towards.x - end.x);
  if (node.groupBorder) {
    return upright ? { x: end.x, y: end.y + way * 2 } : { x: end.x + way * 2, y: end.y };
  }
  const center = stationCenter(node);
  if (upright && way > 0) return { x: end.x, y: node.area.y + node.area.height + 2 };
  const off = upright ? end.x - center.x : end.y - center.y;
  const round = node.station.width === node.station.height;
  const half = (upright ? node.station.height : node.station.width) / 2;
  const out = (round ? Math.sqrt(Math.max(half * half - off * off, 0)) : half) + 2;
  return upright ? { x: end.x, y: center.y + way * out } : { x: center.x + way * out, y: end.y };
}

/** Moves the routes that run on one line apart, and cuts each route at its stations' edges. */
export function apart(
  found: ReadonlyMap<string, Found>,
  side: ReadonlyMap<string, number>,
  edges: readonly RouteEdge[],
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[] = [],
  walls: readonly Rect[] = [],
): Map<string, RoutedRail> {
  const ends = new Map(edges.map((e) => [e.id, [e.from, e.to] as const]));
  const byId = new Map(edges.map((e) => [e.id, e]));
  const { byRoute, byLine } = stretchesOf(found, byId);
  let nextTrunkId = 1;
  const allocTrunkId = () => nextTrunkId++;
  for (const line of byLine.values())
    spread(line, side, nodes, ends, byId, groups, walls, allocTrunkId);
  separate(byLine.values());

  const routes = new Map<string, RoutedRail>();
  for (const [id, { corners: points }] of found) {
    const own = byRoute.get(id) ?? [];
    const edge = byId.get(id);
    if (!edge || own.length === 0) continue;
    // A corner moves with both of the stretches that meet in it.
    const moved = points.map((point, i) => {
      const result = { ...point };
      for (const stretch of [own[i - 1], own[i]]) {
        if (!stretch) continue;
        const a = points[stretch.index] as Point;
        const b = points[stretch.index + 1] as Point;
        if (a.x === b.x) result.x = a.x + stretch.offset;
        else result.y = a.y + stretch.offset;
      }
      return result;
    });
    const last = moved.length - 1;
    moved[0] = cutAtStation(moved[0] as Point, moved[1] as Point, nodes[edge.from] as RouteNode);
    moved[last] = cutAtStation(
      moved[last] as Point,
      moved[last - 1] as Point,
      nodes[edge.to] as RouteNode,
    );
    routes.set(id, { points: moved, shared: own.map((s) => s.shared) });
  }
  return routes;
}
