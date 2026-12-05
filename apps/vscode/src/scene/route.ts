/**
 * Right-angled routes for rails.
 *
 * Every route runs on a grid made of the lines that pass through each station and beside each
 * node and zone (`routeGrid.ts`). A route is the cheapest way over that grid, where turning,
 * crossing another route, passing through a zone it has nothing to do with, running level
 * through the room of a node's badge and turning right before the node it ends at all cost
 * extra (`routeSearch.ts`). Routes that end up on the same line are then moved apart, so each
 * rail stays a line of its own (`routeSpread.ts`).
 */
import type { Rect } from '../layout';
import type { Point } from './geometry';
import {
  buildGrid,
  cornersClash,
  type Grid,
  headingOf,
  occupy,
  pathCrossesAt,
  stationCenter,
  unoccupy,
} from './routeGrid';
import { REROUTE_SHARED_CROSS, RouteSearch } from './routeSearch';
import { apart, cornersOf, sides } from './routeSpread';

export interface RouteNode {
  /** The station symbol: a route starts and ends at its center. */
  station: Rect;
  /** The station with its labels: no other node's route may enter it. */
  area: Rect;
  /** The rendered label rectangle below the station (may be wider than `area`). */
  labelArea?: Rect;
  /** Whether the node carries a self-loop at its upper right. */
  hasLoop?: boolean;
  /** The room above the station that its badge is written in, whenever a step gives it one. */
  badge: Rect;
  /** When present, this endpoint is a group's outer boundary rather than a station node. */
  groupBorder?: Rect;
  /** Axis on which a border-mounted node's centerline coincides with its parent group border. */
  mountedAxis?: 'x' | 'y';
}
export interface RouteGroup {
  rect: Rect;
  depth: number;
}
export type HubRole = 'in' | 'out' | 'none';

export interface RouteEdge {
  id: string;
  from: number;
  to: number;
  /** The zones around either end: passing through any other zone costs extra. */
  home: ReadonlySet<number>;
  /** Both ends share an enclosing zone (the LCA in `home`): leaving it for open canvas also costs extra. */
  contained?: boolean;
  /** The rail has an arrowhead at its start too. */
  bothWays?: boolean;
  /** Visual rail style used for same-style trunk bundling; omit to keep all rails separate. */
  style?: 'solid' | 'dashed';
  /**
   * Optional per-endpoint hub-bundling role override (`'none'` suppresses bundling at an endpoint
   * whose arrowhead presence varies across individual steps, preventing step-view misreads).
   */
  bundleFrom?: HubRole;
  bundleTo?: HubRole;
}

export function edgeHubRole(
  edge: Pick<RouteEdge, 'bothWays' | 'bundleFrom' | 'bundleTo'>,
  isTo: boolean,
): HubRole {
  return isTo ? (edge.bundleTo ?? 'in') : (edge.bundleFrom ?? (edge.bothWays ? 'in' : 'out'));
}

export interface RoutedRail {
  /** Start, corners and end. */
  points: Point[];
  /** For each stretch between two points: another route runs beside it. */
  shared: boolean[];
}

const MAX_REROUTE_PASSES = 2;
const EDGE_UNREL_CROSS_W = 250;
/**
 * A crossing of two rails that share a station weighs as much as one of unrelated rails when a
 * reroute is judged. At less (165), two such crossings weighed less than one rail with three
 * turns, and a rail left the trunk it shared to run across its own siblings.
 */
const EDGE_SHARED_CROSS_W = 250;
const EDGE_WINDING_W = 400;
const EDGE_TURN_W = 40;
const EDGE_LEN_W = 0.05;

function edgeLocalScore(
  unrelCross: number,
  sharedCross: number,
  turns: number,
  len: number,
): number {
  return (
    unrelCross * EDGE_UNREL_CROSS_W +
    sharedCross * EDGE_SHARED_CROSS_W +
    (turns >= 3 ? EDGE_WINDING_W : 0) +
    turns * EDGE_TURN_W +
    len * EDGE_LEN_W
  );
}

/**
 * Trunk compatibility between two edges sharing a hub:
 * - `0`: not compatible
 * - `1`: same-orientation hub match (merges when travelling in the same grid direction)
 * - `2`: reversed-orientation hub match (e.g. `A --> H` + `H <-> B`, merges on opposite grid dir)
 */
function trunkCompatMode(a: RouteEdge, b: RouteEdge): 0 | 1 | 2 {
  if (!a.style || a.style !== b.style) return 0;
  if ((a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from)) return 0;
  const aFrom = edgeHubRole(a, false);
  const aTo = edgeHubRole(a, true);
  const bFrom = edgeHubRole(b, false);
  const bTo = edgeHubRole(b, true);
  if (
    (a.from === b.from && aFrom !== 'none' && aFrom === bFrom) ||
    (a.to === b.to && aTo !== 'none' && aTo === bTo)
  ) {
    return 1;
  }
  if (
    (a.from === b.to && aFrom !== 'none' && aFrom === bTo) ||
    (a.to === b.from && aTo !== 'none' && aTo === bFrom)
  ) {
    return 2;
  }
  return 0;
}

function isTrunkCompat(a: RouteEdge, b: RouteEdge): boolean {
  return trunkCompatMode(a, b) !== 0;
}

function trunkMergesAt(
  a: RouteEdge,
  b: RouteEdge,
  back: number,
  otherBack: number,
  otherOn: number,
): boolean {
  const mode = trunkCompatMode(a, b);
  return (mode === 1 && back === otherBack) || (mode === 2 && back === otherOn);
}

/** The two rails have no station in common. */
function unrelated(a: RouteEdge, b: RouteEdge): boolean {
  return a.from !== b.from && a.from !== b.to && a.to !== b.from && a.to !== b.to;
}

function pathTurns(path: readonly number[]): number {
  let turns = 0;
  for (let k = 1; k + 1 < path.length; k++) {
    const a = path[k - 1] as number;
    const b = path[k] as number;
    const c = path[k + 1] as number;
    if (b - a !== c - b) turns++;
  }
  return turns;
}

function evaluatePaths(
  paths: ReadonlyMap<string, number[]>,
  grid: Grid,
  edges: readonly RouteEdge[],
  edgeIndex: ReadonlyMap<string, number>,
): { turnsByEdge: Int32Array; crossingsByEdge: Int32Array } {
  const { W, vertexRoutes } = grid;
  const turnsByEdge = new Int32Array(edges.length);
  const crossingsByEdge = new Int32Array(edges.length);

  for (const [id, path] of paths) {
    const idx = edgeIndex.get(id) ?? -1;
    if (idx < 0) continue;
    const h = edges[idx] as RouteEdge;
    turnsByEdge[idx] = pathTurns(path);
    for (let k = 1; k + 1 < path.length; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      const vList = vertexRoutes[p];
      if (!vList) continue;
      const d = headingOf(path[k - 1] as number, p, W);
      const nd = headingOf(p, q, W);
      const back = (d + 2) & 3;
      const straightNd = nd === ((back + 2) & 3);
      for (let m = 0; m < vList.length; m++) {
        const entry = vList[m] as number;
        const vi = entry >> 4;
        // A pair is counted once, from the route that comes first.
        if (vi <= idx) continue;
        const v = edges[vi] as RouteEdge;
        if ((h.from === v.from && h.to === v.to) || (h.from === v.to && h.to === v.from)) continue;
        const otherBack = (((entry >> 2) & 3) + 2) & 3;
        const otherOn = entry & 3;
        if (cornersClash(back, nd, otherBack, otherOn) && unrelated(h, v)) {
          crossingsByEdge[idx] = (crossingsByEdge[idx] ?? 0) + 1;
          crossingsByEdge[vi] = (crossingsByEdge[vi] ?? 0) + 1;
        }
        if (nd === otherBack || nd === otherOn) continue;
        if (trunkMergesAt(h, v, back, otherBack, otherOn)) continue;
        const crossed =
          back !== otherBack && back !== otherOn
            ? straightNd && otherOn === ((otherBack + 2) & 3)
            : pathCrossesAt(vertexRoutes, entry, path, k, W, d, nd);
        if (crossed) {
          crossingsByEdge[idx] = (crossingsByEdge[idx] ?? 0) + 1;
          crossingsByEdge[vi] = (crossingsByEdge[vi] ?? 0) + 1;
        }
      }
    }
  }

  return { turnsByEdge, crossingsByEdge };
}

/** The corners of a route on the grid, before the routes on one line were moved apart. */
export type GridCorners = ReadonlyArray<readonly [number, number]>;

const gridCornersOf = new WeakMap<Map<string, RoutedRail>, Map<string, GridCorners>>();

/** The routes as they were found on the grid, before they were moved apart. */
export function routesOnGrid(
  found: Map<string, RoutedRail>,
): ReadonlyMap<string, GridCorners> | undefined {
  return gridCornersOf.get(found);
}

function withGridCorners(
  found: Map<string, RoutedRail>,
  paths: ReadonlyMap<string, number[]>,
  grid: Grid,
): Map<string, RoutedRail> {
  const { xs, ys, W } = grid;
  const all = new Map<string, GridCorners>();
  for (const [id, path] of paths) {
    const corners: Array<readonly [number, number]> = [];
    for (let k = 0; k < path.length; k++) {
      const p = path[k] as number;
      const prev = path[k - 1];
      const next = path[k + 1];
      if (prev === undefined || next === undefined || p - prev !== next - p)
        corners.push([xs[p % W] as number, ys[(p / W) | 0] as number]);
    }
    all.set(id, corners);
  }
  gridCornersOf.set(found, all);
  return found;
}

/**
 * Routes again only the links in `redo`; every other link keeps the route it had on the grid
 * (`keep`), where that route still runs on lines of this grid and through no node it may not.
 * Nothing is searched a second time and no trunk is gathered: a quick picture of what moving a
 * few nodes does to the lines, to choose what is worth routing in full.
 */
export function routeEdgesKeeping(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
  keep: ReadonlyMap<string, GridCorners>,
  redo: ReadonlySet<string>,
): Map<string, RoutedRail> {
  const grid = buildGrid(nodes, groups, walls, edges, true);
  const edgeIndex = new Map(edges.map((e, i) => [e.id, i]));
  const search = new RouteSearch(
    grid,
    nodes,
    edges.map((e) => [e.from, e.to] as const),
    groups.length,
    edges.map((e) => ({
      ...(e.style ? { style: e.style } : {}),
      ...(e.bothWays ? { bothWays: true } : {}),
      ...(e.bundleFrom ? { bundleFrom: e.bundleFrom } : {}),
      ...(e.bundleTo ? { bundleTo: e.bundleTo } : {}),
    })),
  );
  const { xIndex, yIndex, W, level, upright } = grid;
  /** The route through these corners on this grid, if it runs on its lines and is open to the link. */
  const onGrid = (edge: RouteEdge, corners: GridCorners): number[] | undefined => {
    const path: number[] = [];
    for (let k = 0; k < corners.length; k++) {
      const [x, y] = corners[k] as readonly [number, number];
      const ix = xIndex.get(x);
      const iy = yIndex.get(y);
      if (ix === undefined || iy === undefined) return undefined;
      const p = iy * W + ix;
      if (k === 0) {
        path.push(p);
        continue;
      }
      const last = path[path.length - 1] as number;
      const lx = last % W;
      const ly = (last / W) | 0;
      if (lx !== ix && ly !== iy) return undefined;
      const step = lx !== ix ? Math.sign(ix - lx) : Math.sign(iy - ly) * W;
      for (let q = last; q !== p; q += step) {
        const n = q + step;
        const lane = Math.abs(step) === 1 ? level : upright;
        const block = lane.block[Math.min(q, n)] as number;
        if (block === -2 || (block >= 0 && block !== edge.from && block !== edge.to))
          return undefined;
        path.push(n);
      }
    }
    return path.length >= 2 ? path : undefined;
  };
  const paths = new Map<string, number[]>();
  const fresh: RouteEdge[] = [];
  for (const edge of edges) {
    const corners = redo.has(edge.id) ? undefined : keep.get(edge.id);
    const path = corners ? onGrid(edge, corners) : undefined;
    if (!path) {
      fresh.push(edge);
      continue;
    }
    const idx = edgeIndex.get(edge.id) ?? -1;
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
  }
  const span = (e: RouteEdge): number => {
    const a = stationCenter(nodes[e.from] as RouteNode);
    const b = stationCenter(nodes[e.to] as RouteNode);
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  };
  for (const edge of fresh.sort((a, b) => span(a) - span(b))) {
    const path = search.find(edge);
    if (!path) continue;
    const idx = edgeIndex.get(edge.id) ?? -1;
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
  }
  return apart(cornersOf(paths, grid), sides(paths, grid.W), edges, nodes, groups, walls);
}

export function routeEdges(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
): Map<string, RoutedRail> {
  const grid = buildGrid(nodes, groups, walls, edges, true);
  const edgeIndex = new Map(edges.map((e, i) => [e.id, i]));
  const search = new RouteSearch(
    grid,
    nodes,
    edges.map((e) => [e.from, e.to] as const),
    groups.length,
    edges.map((e) => ({
      ...(e.style ? { style: e.style } : {}),
      ...(e.bothWays ? { bothWays: true } : {}),
      ...(e.bundleFrom ? { bundleFrom: e.bundleFrom } : {}),
      ...(e.bundleTo ? { bundleTo: e.bundleTo } : {}),
    })),
  );
  const span = (e: RouteEdge): number => {
    const a = stationCenter(nodes[e.from] as RouteNode);
    const b = stationCenter(nodes[e.to] as RouteNode);
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  };
  // Short links first: they have the least room to give way. A link with no way at all gets
  // no route, and is drawn straight.
  const nEdges = edges.length;
  const W = grid.W;
  const H = grid.H;
  const tilesW = (W + 3) >> 2;
  const tilesH = (H + 3) >> 2;
  const maskWords = Math.max(1, (tilesW * tilesH + 31) >> 5);
  const edgeMasks = new Uint32Array(nEdges * maskWords);
  const pathMasks = new Uint32Array(nEdges * maskWords);
  const lastCost = new Float64Array(nEdges).fill(Number.POSITIVE_INFINITY);
  const lastCostExact = new Uint8Array(nEdges).fill(1);

  const markPathTilesAt = (dst: Uint32Array, off: number, p: readonly number[]): void => {
    for (let k = 0; k < p.length; k++) {
      const c = p[k] as number;
      const cy = (c / W) | 0;
      const cx = c - cy * W;
      const tx0 = cx >= 2 ? (cx - 2) >> 2 : 0;
      const tx1 = cx + 2 < W ? (cx + 2) >> 2 : tilesW - 1;
      const ty0 = cy >= 2 ? (cy - 2) >> 2 : 0;
      const ty1 = cy + 2 < H ? (cy + 2) >> 2 : tilesH - 1;
      for (let ty = ty0; ty <= ty1; ty++) {
        const rowT = ty * tilesW;
        for (let tx = tx0; tx <= tx1; tx++) {
          const t = rowT + tx;
          dst[off + (t >> 5)] = (dst[off + (t >> 5)] as number) | (1 << (t & 31));
        }
      }
    }
  };

  const paths = new Map<string, number[]>();
  for (const edge of [...edges].sort((a, b) => span(a) - span(b))) {
    const idx = edgeIndex.get(edge.id) ?? -1;
    const path =
      idx >= 0
        ? search.find(edge, edgeMasks, idx * maskWords, tilesW, maskWords)
        : search.find(edge);
    if (!path) continue;
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
    if (idx >= 0) {
      lastCost[idx] = search.lastOptimalCost;
      markPathTilesAt(pathMasks, idx * maskWords, path);
    }
  }

  let current = evaluatePaths(paths, grid, edges, edgeIndex);
  let changes = 0;
  const searchedAt = new Int32Array(nEdges).fill(-1);
  const mutMasks: Uint32Array[] = [];
  const remMasks: Uint32Array[] = [];
  const mutFrom: number[] = [];
  const mutTo: number[] = [];

  const masksOverlap = (src: Uint32Array, eOff: number, m: Uint32Array): boolean => {
    for (let w = 0; w < maskWords; w++) {
      if (((src[eOff + w] as number) & (m[w] as number)) !== 0) return true;
    }
    return false;
  };

  const isAffected = (
    src: Uint32Array,
    eOff: number,
    ef: number,
    et: number,
    startChange: number,
    list: readonly Uint32Array[],
  ): boolean => {
    for (let c = startChange; c < changes; c++) {
      const mf = mutFrom[c] as number;
      const mt = mutTo[c] as number;
      if (
        mf === ef ||
        mf === et ||
        mt === ef ||
        mt === et ||
        masksOverlap(src, eOff, list[c] as Uint32Array)
      ) {
        return true;
      }
    }
    return false;
  };

  const measurePathStats = (
    edge: RouteEdge,
    edgeIdx: number,
    path: readonly number[],
    withTrunkLen: boolean,
  ): {
    sharedLen: number;
    unsharedLen: number;
    unrelCross: number;
    sharedCross: number;
    turns: number;
  } => {
    const { xs, ys, vertexRoutes, level, upright } = grid;
    let sharedLen = 0;
    let unsharedLen = 0;
    let unrelCross = 0;
    let sharedCross = 0;
    let turns = 0;
    for (let k = 0; k + 1 < path.length; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      const isLevel = Math.abs(p - q) === 1;
      const len = isLevel
        ? Math.abs((xs[q % W] as number) - (xs[p % W] as number))
        : Math.abs((ys[(q / W) | 0] as number) - (ys[(p / W) | 0] as number));
      let shared = false;
      if (withTrunkLen) {
        const stretch = Math.min(p, q);
        const rList = (isLevel ? level : upright).routes[stretch];
        if (rList) {
          for (let m = 0; m < rList.length; m++) {
            const oi = rList[m] as number;
            if (oi !== edgeIdx && isTrunkCompat(edge, edges[oi] as RouteEdge)) {
              shared = true;
              break;
            }
          }
        }
      }
      if (shared) sharedLen += len;
      else unsharedLen += len;
      if (k > 0) {
        if (p - (path[k - 1] as number) !== q - p) turns++;
        const vList = vertexRoutes[p];
        if (vList) {
          const d = headingOf(path[k - 1] as number, p, W);
          const nd = headingOf(p, q, W);
          const back = (d + 2) & 3;
          const straightNd = nd === d;
          for (let m = 0; m < vList.length; m++) {
            const entry = vList[m] as number;
            const vi = entry >> 4;
            if (vi === edgeIdx) continue;
            const v = edges[vi] as RouteEdge;
            if (
              (edge.from === v.from && edge.to === v.to) ||
              (edge.from === v.to && edge.to === v.from)
            ) {
              continue;
            }
            const otherBack = (((entry >> 2) & 3) + 2) & 3;
            const otherOn = entry & 3;
            if (cornersClash(back, nd, otherBack, otherOn) && unrelated(edge, v)) unrelCross++;
            if (nd === otherBack || nd === otherOn) continue;
            if (trunkMergesAt(edge, v, back, otherBack, otherOn)) continue;
            const crossed =
              back !== otherBack && back !== otherOn
                ? straightNd && otherOn === ((otherBack + 2) & 3)
                : pathCrossesAt(vertexRoutes, entry, path, k, W, d, nd);
            if (crossed) {
              if (unrelated(edge, v)) unrelCross++;
              else sharedCross++;
            }
          }
        }
      }
    }
    return { sharedLen, unsharedLen, unrelCross, sharedCross, turns };
  };

  for (let pass = 0; pass < MAX_REROUTE_PASSES; pass++) {
    const isLastPass = pass === MAX_REROUTE_PASSES - 1;
    const candidates = edges
      .map((edge, idx) => {
        const turns = current.turnsByEdge[idx] ?? 0;
        const crosses = current.crossingsByEdge[idx] ?? 0;
        return { edge, idx, turns, crosses };
      })
      .filter(
        ({ edge, turns, crosses }) =>
          paths.has(edge.id) && (isLastPass ? crosses > 0 : turns >= 3 || crosses > 0),
      )
      .sort((a, b) => {
        const pa = (a.turns >= 3 ? 1000 : 0) + a.crosses * 300 + a.turns * 40 + span(a.edge);
        const pb = (b.turns >= 3 ? 1000 : 0) + b.crosses * 300 + b.turns * 40 + span(b.edge);
        return pb - pa || a.idx - b.idx;
      });
    if (candidates.length === 0) break;

    let passAccepted = 0;
    let passCrossDropped = false;
    for (const { edge, idx } of candidates) {
      const oldPath = paths.get(edge.id);
      if (!oldPath) continue;
      const lastV = searchedAt[idx] as number;
      if (lastV === changes) continue;

      const eOff = idx * maskWords;
      const ef = edge.from;
      const et = edge.to;

      // Pass-2 path-touched skip: only re-search crossing edges whose actual path or endpoints
      // overlap a Pass-1 mutation since `lastV`.
      if (lastV >= 0) {
        const maskSrc = isLastPass ? pathMasks : edgeMasks;
        if (!isAffected(maskSrc, eOff, ef, et, lastV, mutMasks)) {
          searchedAt[idx] = changes;
          continue;
        }
      }

      const before = measurePathStats(edge, idx, oldPath, false);
      const maxCrossSave =
        before.unrelCross * EDGE_UNREL_CROSS_W + before.sharedCross * EDGE_SHARED_CROSS_W;
      const rerouteMaxTurns =
        before.turns <= 2 && maxCrossSave <= EDGE_WINDING_W + EDGE_TURN_W ? 2 : 255;
      const canSkipMono =
        lastCostExact[idx] === 1 &&
        !isAffected(edgeMasks, eOff, ef, et, Math.max(lastV, 0), remMasks);

      unoccupy(grid, oldPath, idx);
      search.removePorts(edge, oldPath, idx);

      const res = search.reroute(
        edge,
        oldPath,
        lastCost[idx] as number,
        canSkipMono,
        isLastPass ? undefined : edgeMasks,
        eOff,
        tilesW,
        maskWords,
        isLastPass,
        1.0,
        rerouteMaxTurns,
        undefined,
        REROUTE_SHARED_CROSS,
      );
      if (res.skipped) {
        occupy(grid, oldPath, idx);
        search.recordPorts(edge, oldPath, idx);
        searchedAt[idx] = changes;
        continue;
      }

      const candPath = res.path;
      const differs =
        candPath !== undefined &&
        (candPath.length !== oldPath.length || candPath.some((p, k) => p !== oldPath[k]));
      let chosen = oldPath;
      if (differs) {
        const after = measurePathStats(edge, idx, candPath, false);
        const beforeScore = edgeLocalScore(
          before.unrelCross,
          before.sharedCross,
          before.turns,
          before.unsharedLen,
        );
        const afterScore = edgeLocalScore(
          after.unrelCross,
          after.sharedCross,
          after.turns,
          after.unsharedLen,
        );
        const sameTopologyCleaner =
          after.unrelCross === before.unrelCross &&
          after.sharedCross === before.sharedCross &&
          after.turns <= before.turns &&
          after.unsharedLen <= before.unsharedLen + 1e-6 &&
          search.lastOptimalCost < res.oldCost - 1e-6;
        if (
          after.unrelCross <= before.unrelCross &&
          (after.unrelCross < before.unrelCross || after.sharedCross <= before.sharedCross) &&
          (afterScore < beforeScore - 1e-6 || sameTopologyCleaner)
        ) {
          chosen = candPath;
          if (after.unrelCross < before.unrelCross || after.sharedCross < before.sharedCross) {
            passCrossDropped = true;
          }
        }
      }

      occupy(grid, chosen, idx);
      search.recordPorts(edge, chosen, idx);
      paths.set(edge.id, chosen);
      if (rerouteMaxTurns === 255) {
        lastCost[idx] = candPath ? search.lastOptimalCost : res.oldCost;
        lastCostExact[idx] = 1;
      } else {
        lastCostExact[idx] = 0;
      }

      if (chosen !== oldPath) {
        const rm = new Uint32Array(maskWords);
        markPathTilesAt(rm, 0, oldPath);
        const mm = new Uint32Array(rm);
        markPathTilesAt(mm, 0, chosen);
        remMasks.push(rm);
        mutMasks.push(mm);
        mutFrom.push(ef);
        mutTo.push(et);
        pathMasks.fill(0, eOff, eOff + maskWords);
        markPathTilesAt(pathMasks, eOff, chosen);
        changes++;
        passAccepted++;
      }
      searchedAt[idx] = changes;
    }
    if (passAccepted === 0) break;
    current = evaluatePaths(paths, grid, edges, edgeIndex);
    if (!isLastPass && !passCrossDropped) break;
  }

  // Layer 2: bounded single-pass trunk consolidation for edges belonging to a hub-style star
  // of size >= 2 whose Pass-0 order ran before longer siblings laid down their shared trunk.
  const trunkSibs: number[][] = Array.from({ length: nEdges }, () => []);
  for (let i = 0; i < nEdges; i++) {
    const ei = edges[i] as RouteEdge;
    if (!ei.style) continue;
    for (let j = i + 1; j < nEdges; j++) {
      if (isTrunkCompat(ei, edges[j] as RouteEdge)) {
        trunkSibs[i]?.push(j);
        trunkSibs[j]?.push(i);
      }
    }
  }

  const measurePathTrunk = (edge: RouteEdge, edgeIdx: number, path: readonly number[]) =>
    measurePathStats(edge, edgeIdx, path, true);

  interface PathSpanInfo {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    /** Maximal horizontal stretches of length >= 16: [y, xLo, xHi]. */
    hSegs: Array<readonly [number, number, number]>;
    /** Maximal vertical stretches of length >= 16: [x, yLo, yHi]. */
    vSegs: Array<readonly [number, number, number]>;
  }

  const MIN_TRUNK_SEG = 16;
  const CORRIDOR_MARGIN = 140;

  const computePathSpan = (path: readonly number[]): PathSpanInfo => {
    const { xs, ys } = grid;
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    const hSegs: Array<readonly [number, number, number]> = [];
    const vSegs: Array<readonly [number, number, number]> = [];

    let runAxis: 0 | 1 | -1 = -1;
    let runFixed = 0;
    let runLo = 0;
    let runHi = 0;
    const flushRun = (): void => {
      if (runAxis === 0 && runHi - runLo >= MIN_TRUNK_SEG) hSegs.push([runFixed, runLo, runHi]);
      else if (runAxis === 1 && runHi - runLo >= MIN_TRUNK_SEG)
        vSegs.push([runFixed, runLo, runHi]);
      runAxis = -1;
    };

    let prevX = 0;
    let prevY = 0;
    for (let k = 0; k < path.length; k++) {
      const p = path[k] as number;
      const x = xs[p % W] as number;
      const y = ys[(p / W) | 0] as number;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (k > 0) {
        const axis: 0 | 1 = y === prevY ? 0 : 1;
        const fixed = axis === 0 ? y : x;
        const a = axis === 0 ? prevX : prevY;
        const b = axis === 0 ? x : y;
        const lo = Math.min(a, b);
        const hi = Math.max(a, b);
        if (runAxis === axis && runFixed === fixed && lo <= runHi + 1e-6 && hi >= runLo - 1e-6) {
          if (lo < runLo) runLo = lo;
          if (hi > runHi) runHi = hi;
        } else {
          flushRun();
          runAxis = axis;
          runFixed = fixed;
          runLo = lo;
          runHi = hi;
        }
      }
      prevX = x;
      prevY = y;
    }
    flushRun();
    return { minX, maxX, minY, maxY, hSegs, vSegs };
  };

  const hasUncoveredSpan = (
    fixed: number,
    oLo: number,
    oHi: number,
    ownSegs: readonly (readonly [number, number, number])[],
  ): boolean => {
    let rem = oHi - oLo;
    if (rem < MIN_TRUNK_SEG) return false;
    for (let m = 0; m < ownSegs.length; m++) {
      const seg = ownSegs[m] as readonly [number, number, number];
      if (seg[0] !== fixed) continue;
      const cLo = Math.max(oLo, seg[1]);
      const cHi = Math.min(oHi, seg[2]);
      if (cHi > cLo) {
        rem -= cHi - cLo;
        if (rem < MIN_TRUNK_SEG) return false;
      }
    }
    return rem >= MIN_TRUNK_SEG;
  };

  const spanInfo: Array<PathSpanInfo | undefined> = new Array(nEdges);
  const starCands: Array<{ edge: RouteEdge; idx: number }> = [];
  for (let i = 0; i < nEdges; i++) {
    const e = edges[i] as RouteEdge;
    if ((trunkSibs[i]?.length ?? 0) > 0) {
      const p = paths.get(e.id);
      if (p) {
        spanInfo[i] = computePathSpan(p);
        starCands.push({ edge: e, idx: i });
      }
    }
  }

  const hasNearbyUnsharedTrunk = (idx: number, info: PathSpanInfo): boolean => {
    const sibs = trunkSibs[idx];
    if (!sibs) return false;
    const xLo = info.minX - CORRIDOR_MARGIN;
    const xHi = info.maxX + CORRIDOR_MARGIN;
    const yLo = info.minY - CORRIDOR_MARGIN;
    const yHi = info.maxY + CORRIDOR_MARGIN;
    for (let s = 0; s < sibs.length; s++) {
      const sib = spanInfo[sibs[s] as number];
      if (!sib) continue;
      if (sib.maxX < xLo || sib.minX > xHi || sib.maxY < yLo || sib.minY > yHi) continue;
      for (let m = 0; m < sib.hSegs.length; m++) {
        const [sy, sx0, sx1] = sib.hSegs[m] as readonly [number, number, number];
        if (sy < yLo || sy > yHi) continue;
        const oLo = Math.max(info.minX, sx0);
        const oHi = Math.min(info.maxX, sx1);
        if (hasUncoveredSpan(sy, oLo, oHi, info.hSegs)) return true;
      }
      for (let m = 0; m < sib.vSegs.length; m++) {
        const [sx, sy0, sy1] = sib.vSegs[m] as readonly [number, number, number];
        if (sx < xLo || sx > xHi) continue;
        const oLo = Math.max(info.minY, sy0);
        const oHi = Math.min(info.maxY, sy1);
        if (hasUncoveredSpan(sx, oLo, oHi, info.vSegs)) return true;
      }
    }
    return false;
  };

  const findLo = (arr: readonly number[], v: number): number => {
    let lo = 0;
    let hi = arr.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if ((arr[mid] as number) < v) lo = mid + 1;
      else hi = mid;
    }
    return lo > 0 && (arr[lo] as number) > v ? lo - 1 : lo;
  };
  const findHi = (arr: readonly number[], v: number): number => {
    let lo = 0;
    let hi = arr.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((arr[mid] as number) > v) hi = mid - 1;
      else lo = mid;
    }
    return lo + 1 < arr.length && (arr[lo] as number) < v ? lo + 1 : lo;
  };

  const CONSOLIDATE_TRUNK_MULT = 0.62;
  if (starCands.length > 0) {
    starCands.sort((a, b) => span(a.edge) - span(b.edge) || a.idx - b.idx);
    for (const { edge, idx } of starCands) {
      const oldPath = paths.get(edge.id);
      const oldInfo = spanInfo[idx];
      if (!oldPath || !oldInfo) continue;
      const before = measurePathTrunk(edge, idx, oldPath);
      const beforeLen = before.sharedLen + before.unsharedLen;
      if (before.unsharedLen < Math.max(24, beforeLen * 0.12)) continue;
      const oldTurns = pathTurns(oldPath);
      if (oldTurns === 0 && before.unrelCross === 0 && before.sharedCross === 0) continue;
      if (!hasNearbyUnsharedTrunk(idx, oldInfo)) continue;
      const hasAnyCross = before.unrelCross > 0 || before.sharedCross > 0;
      const canWind = before.unrelCross > 0 || before.sharedCross >= 3;
      const searchMaxTurns = hasAnyCross ? Math.max(oldTurns, canWind ? 3 : 2) : oldTurns;
      const fromSt = (nodes[edge.from] as RouteNode).station;
      const toSt = (nodes[edge.to] as RouteNode).station;
      const searchBox: readonly [number, number, number, number] = [
        findLo(grid.xs, Math.min(oldInfo.minX - CORRIDOR_MARGIN, fromSt.x, toSt.x)),
        findHi(
          grid.xs,
          Math.max(oldInfo.maxX + CORRIDOR_MARGIN, fromSt.x + fromSt.width, toSt.x + toSt.width),
        ),
        findLo(grid.ys, Math.min(oldInfo.minY - CORRIDOR_MARGIN, fromSt.y, toSt.y)),
        findHi(
          grid.ys,
          Math.max(oldInfo.maxY + CORRIDOR_MARGIN, fromSt.y + fromSt.height, toSt.y + toSt.height),
        ),
      ];

      unoccupy(grid, oldPath, idx);
      search.removePorts(edge, oldPath, idx);

      const res = search.reroute(
        edge,
        oldPath,
        lastCost[idx] as number,
        false,
        undefined,
        0,
        0,
        0,
        true,
        CONSOLIDATE_TRUNK_MULT,
        searchMaxTurns,
        searchBox,
        REROUTE_SHARED_CROSS,
      );
      let chosen = oldPath;
      if (!res.skipped && res.path) {
        const nextTurns = pathTurns(res.path);
        const after = measurePathTrunk(edge, idx, res.path);
        const afterLen = after.sharedLen + after.unsharedLen;
        const improvedTrunk = after.sharedLen > before.sharedLen + 1;
        const improvedCross =
          after.unrelCross < before.unrelCross ||
          (after.unrelCross === before.unrelCross && after.sharedCross < before.sharedCross);
        const maxTurns = improvedCross
          ? (after.unrelCross < before.unrelCross || before.sharedCross - after.sharedCross >= 3) &&
            after.sharedLen > before.sharedLen + 100 &&
            after.sharedLen >= afterLen * 0.45
            ? Math.max(oldTurns, 3)
            : after.sharedLen > before.sharedLen + 1
              ? Math.max(oldTurns, 2)
              : oldTurns
          : oldTurns;
        if (
          (improvedTrunk || improvedCross) &&
          after.unrelCross <= before.unrelCross &&
          after.sharedCross <= before.sharedCross &&
          nextTurns <= maxTurns &&
          afterLen <= beforeLen * 1.25 + 100
        ) {
          chosen = res.path;
        }
      }
      occupy(grid, chosen, idx);
      search.recordPorts(edge, chosen, idx);
      paths.set(edge.id, chosen);
      if (chosen !== oldPath) spanInfo[idx] = computePathSpan(chosen);
    }
  }

  return withGridCorners(
    apart(cornersOf(paths, grid), sides(paths, grid.W), edges, nodes, groups, walls),
    paths,
    grid,
  );
}
