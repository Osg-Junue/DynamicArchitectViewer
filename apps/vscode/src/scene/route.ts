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
  type Grid,
  headingOf,
  occupy,
  pathCrossesAt,
  stationCenter,
  unoccupy,
} from './routeGrid';
import { RouteSearch, SHARED_STATION_CROSS } from './routeSearch';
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
}

export interface RoutedRail {
  /** Start, corners and end. */
  points: Point[];
  /** For each stretch between two points: another route runs beside it. */
  shared: boolean[];
}

const MAX_REROUTE_PASSES = 2;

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
): { score: number; gridCrossings: number; turnsByEdge: Int32Array; crossingsByEdge: Int32Array } {
  const { xs, ys, W, vertexRoutes } = grid;
  const turnsByEdge = new Int32Array(edges.length);
  const crossingsByEdge = new Int32Array(edges.length);
  let windingCount = 0;
  let totalTurns = 0;
  let totalLength = 0;
  let gridCrossings = 0;

  for (const [id, path] of paths) {
    const idx = edgeIndex.get(id) ?? -1;
    if (idx < 0) continue;
    const h = edges[idx] as RouteEdge;
    const turns = pathTurns(path);
    turnsByEdge[idx] = turns;
    totalTurns += turns;
    if (turns >= 3) windingCount++;
    for (let k = 0; k + 1 < path.length; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      totalLength +=
        Math.abs((xs[q % W] as number) - (xs[p % W] as number)) +
        Math.abs((ys[(q / W) | 0] as number) - (ys[(p / W) | 0] as number));
      if (k === 0) continue;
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
        if (nd === otherBack || nd === otherOn) continue;
        const crossed =
          back !== otherBack && back !== otherOn
            ? straightNd && otherOn === ((otherBack + 2) & 3)
            : pathCrossesAt(vertexRoutes, entry, path, k, W, d, nd);
        if (crossed) {
          const shares = h.from === v.from || h.from === v.to || h.to === v.from || h.to === v.to;
          gridCrossings += shares ? SHARED_STATION_CROSS : 1;
          crossingsByEdge[idx] = (crossingsByEdge[idx] ?? 0) + 1;
          crossingsByEdge[vi] = (crossingsByEdge[vi] ?? 0) + 1;
        }
      }
    }
  }

  return {
    score: windingCount * 400 + gridCrossings * 250 + totalTurns * 40 + totalLength * 0.05,
    gridCrossings,
    turnsByEdge,
    crossingsByEdge,
  };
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

  let paths = new Map<string, number[]>();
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

  for (let pass = 0; pass < MAX_REROUTE_PASSES; pass++) {
    const isLastPass = pass === MAX_REROUTE_PASSES - 1;
    const candidates = edges
      .map((edge, idx) => {
        const turns = current.turnsByEdge[idx] ?? 0;
        const crosses = current.crossingsByEdge[idx] ?? 0;
        return { edge, idx, turns, crosses };
      })
      .filter(({ edge, turns, crosses }) =>
        paths.has(edge.id) && (isLastPass ? crosses > 0 : turns >= 3 || crosses > 0),
      )
      .sort((a, b) => {
        const pa = (a.turns >= 3 ? 1000 : 0) + a.crosses * 300 + a.turns * 40 + span(a.edge);
        const pb = (b.turns >= 3 ? 1000 : 0) + b.crosses * 300 + b.turns * 40 + span(b.edge);
        return pb - pa || a.idx - b.idx;
      });
    if (candidates.length === 0) break;

    const snapshot = new Map(paths);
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

      const canSkipMono = !isAffected(edgeMasks, eOff, ef, et, Math.max(lastV, 0), remMasks);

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
      );
      if (res.skipped) {
        occupy(grid, oldPath, idx);
        search.recordPorts(edge, oldPath, idx);
        searchedAt[idx] = changes;
        continue;
      }

      const nextPath = res.path ?? oldPath;
      occupy(grid, nextPath, idx);
      search.recordPorts(edge, nextPath, idx);
      paths.set(edge.id, nextPath);
      lastCost[idx] = res.path ? search.lastOptimalCost : res.oldCost;

      if (nextPath.length !== oldPath.length || nextPath.some((p, k) => p !== oldPath[k])) {
        const rm = new Uint32Array(maskWords);
        markPathTilesAt(rm, 0, oldPath);
        const mm = new Uint32Array(rm);
        markPathTilesAt(mm, 0, nextPath);
        remMasks.push(rm);
        mutMasks.push(mm);
        mutFrom.push(ef);
        mutTo.push(et);
        pathMasks.fill(0, eOff, eOff + maskWords);
        markPathTilesAt(pathMasks, eOff, nextPath);
        changes++;
      }
      searchedAt[idx] = changes;
    }
    const nextEval = evaluatePaths(paths, grid, edges, edgeIndex);
    if (nextEval.score < current.score) {
      const crossDropped = nextEval.gridCrossings < current.gridCrossings - 1e-9;
      current = nextEval;
      if (!isLastPass && !crossDropped) break;
    } else {
      paths = snapshot;
      break;
    }
  }

  return apart(cornersOf(paths, grid), sides(paths, grid.W), edges, nodes, groups);
}
