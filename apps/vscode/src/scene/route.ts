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
  close,
  cornersClash,
  firstAbove,
  type Grid,
  headingOf,
  linesOf,
  nodeCloseBox,
  occupy,
  type Ports,
  pathCrossesAt,
  portsOf,
  unoccupy,
} from './routeGrid';
import { REROUTE_SHARED_CROSS, RouteSearch } from './routeSearch';
import { spreadPaths } from './routeSpread';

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

function evaluatePaths(
  pathByIdx: ReadonlyArray<number[] | undefined>,
  grid: Grid,
  edges: readonly RouteEdge[],
): { turnsByEdge: Int32Array; crossingsByEdge: Int32Array } {
  const { W, vertexUse, vertexRoutes } = grid;
  const turnsByEdge = new Int32Array(edges.length);
  const crossingsByEdge = new Int32Array(edges.length);

  for (let idx = 0; idx < edges.length; idx++) {
    const path = pathByIdx[idx];
    if (!path || path.length < 2) continue;
    const h = edges[idx] as RouteEdge;
    let turns = 0;
    let d = headingOf(path[0] as number, path[1] as number, W);
    for (let k = 1; k + 1 < path.length; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      const nd = headingOf(p, q, W);
      if (nd !== d) turns++;
      if ((vertexUse[p] as number) > 1) {
        const vList = vertexRoutes[p];
        if (vList) {
          const back = (d + 2) & 3;
          const straightNd = nd === d;
          for (let m = 0; m < vList.length; m++) {
            const entry = vList[m] as number;
            const vi = entry >> 4;
            // A pair is counted once, from the route that comes first.
            if (vi <= idx) continue;
            const v = edges[vi] as RouteEdge;
            if ((h.from === v.from && h.to === v.to) || (h.from === v.to && h.to === v.from)) {
              continue;
            }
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
      d = nd;
    }
    turnsByEdge[idx] = turns;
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

/** Gives routes found elsewhere (`routesOnGrid` there) their places on the grid here. */
export function keepRoutesOnGrid(
  found: Map<string, RoutedRail>,
  onGrid: ReadonlyMap<string, GridCorners>,
): void {
  gridCornersOf.set(found, new Map(onGrid));
}

function withGridCorners(
  found: Map<string, RoutedRail>,
  paths: ReadonlyMap<string, number[]>,
  grid: Grid,
): Map<string, RoutedRail> {
  const { xs, ys, pToX, pToY } = grid;
  const all = new Map<string, GridCorners>();
  for (const [id, path] of paths) {
    const corners: Array<readonly [number, number]> = [];
    for (let k = 0; k < path.length; k++) {
      const p = path[k] as number;
      const prev = path[k - 1];
      const next = path[k + 1];
      if (prev === undefined || next === undefined || p - prev !== next - p)
        corners.push([xs[pToX[p] as number] as number, ys[pToY[p] as number] as number]);
    }
    all.set(id, corners);
  }
  gridCornersOf.set(found, all);
  return found;
}

function edgeSpan(nodes: readonly RouteNode[], e: RouteEdge): number {
  const a = (nodes[e.from] as RouteNode).station;
  const b = (nodes[e.to] as RouteNode).station;
  return (
    Math.abs(a.x + a.width / 2 - (b.x + b.width / 2)) +
    Math.abs(a.y + a.height / 2 - (b.y + b.height / 2))
  );
}

interface QuickBaseGrid {
  grid: Grid;
  xs: number[];
  ys: number[];
  nodes: readonly RouteNode[];
  ports: Ports[];
  groups: readonly RouteGroup[];
  walls: readonly Rect[];
  stationLines: { xs: ReadonlySet<number>; ys: ReadonlySet<number> };
  edgeIds: string[];
  edgeFrom: Int32Array;
  edgeTo: Int32Array;
  baseLvlBlock: Int32Array;
  baseLvlDoor: Uint8Array;
  baseUpBlock: Int32Array;
  baseUpDoor: Uint8Array;
  basePaths: Array<number[] | undefined>;
  pMinX: Uint16Array;
  pMaxX: Uint16Array;
  pMinY: Uint16Array;
  pMaxY: Uint16Array;
  stampL: Uint32Array;
  stampU: Uint32Array;
  stampTag: number;
  lastMissXs?: number[];
  lastMissYs?: number[];
}

const quickBaseCache = new WeakMap<ReadonlyMap<string, GridCorners>, QuickBaseGrid>();

const sameNumArr = (a: readonly number[], b: readonly number[]): boolean => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
};

const sameRect = (a: Rect, b: Rect): boolean =>
  a === b || (a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height);

const sameOptRect = (a: Rect | undefined, b: Rect | undefined): boolean =>
  a === b || (a !== undefined && b !== undefined && sameRect(a, b));

const sameNumSet = (a: ReadonlySet<number>, b: ReadonlySet<number>): boolean => {
  if (a.size !== b.size) return false;
  for (const v of a) if (!b.has(v)) return false;
  return true;
};

const samePorts = (a: Ports, b: Ports): boolean => sameNumSet(a.xs, b.xs) && sameNumSet(a.ys, b.ys);

const rectsHitSpan = (r: Rect, x0: number, x1: number, y0: number, y1: number): boolean =>
  r.x < x1 && r.x + r.width > x0 && r.y < y1 && r.y + r.height > y0;

function onGridPath(grid: Grid, edge: RouteEdge, corners: GridCorners): number[] | undefined {
  const { xIndex, yIndex, W } = grid;
  const lvlBlock = grid.level.block;
  const upBlock = grid.upright.block;
  const path: number[] = [];
  const eFrom = edge.from;
  const eTo = edge.to;
  let lx = 0;
  let ly = 0;
  let last = 0;
  for (let k = 0; k < corners.length; k++) {
    const c = corners[k] as readonly [number, number];
    const ix = xIndex.get(c[0]);
    const iy = yIndex.get(c[1]);
    if (ix === undefined || iy === undefined) return undefined;
    const p = iy * W + ix;
    if (k === 0) {
      path.push(p);
    } else if (ly === iy) {
      const step = ix > lx ? 1 : -1;
      for (let q = last; q !== p; q += step) {
        const n = q + step;
        const block = lvlBlock[step > 0 ? q : n] as number;
        if (block === -2 || (block >= 0 && block !== eFrom && block !== eTo)) return undefined;
        path.push(n);
      }
    } else if (lx === ix) {
      const step = iy > ly ? W : -W;
      for (let q = last; q !== p; q += step) {
        const n = q + step;
        const block = upBlock[step > 0 ? q : n] as number;
        if (block === -2 || (block >= 0 && block !== eFrom && block !== eTo)) return undefined;
        path.push(n);
      }
    } else {
      return undefined;
    }
    lx = ix;
    ly = iy;
    last = p;
  }
  return path.length >= 2 ? path : undefined;
}

function pathStillOpen(grid: Grid, edge: RouteEdge, path: readonly number[]): boolean {
  const lvlBlock = grid.level.block;
  const upBlock = grid.upright.block;
  const eFrom = edge.from;
  const eTo = edge.to;
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i] as number;
    const q = path[i + 1] as number;
    const block = (Math.abs(p - q) === 1 ? lvlBlock : upBlock)[Math.min(p, q)] as number;
    if (block === -2 || (block >= 0 && block !== eFrom && block !== eTo)) return false;
  }
  return true;
}

function buildQuickBase(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
  keep: ReadonlyMap<string, GridCorners>,
): QuickBaseGrid {
  const grid = buildGrid(nodes, groups, walls, edges, false);
  const size = grid.W * grid.H;
  const stationLines = { xs: new Set<number>(), ys: new Set<number>() };
  for (const n of nodes) {
    if (n.groupBorder) continue;
    stationLines.xs.add(n.station.x + n.station.width / 2);
    stationLines.ys.add(n.station.y + n.station.height / 2);
  }
  const edgeIds = new Array<string>(edges.length);
  const edgeFrom = new Int32Array(edges.length);
  const edgeTo = new Int32Array(edges.length);
  const basePaths: Array<number[] | undefined> = new Array(edges.length);
  const pMinX = new Uint16Array(edges.length);
  const pMaxX = new Uint16Array(edges.length);
  const pMinY = new Uint16Array(edges.length);
  const pMaxY = new Uint16Array(edges.length);
  const { pToX, pToY } = grid;
  for (let idx = 0; idx < edges.length; idx++) {
    const e = edges[idx] as RouteEdge;
    edgeIds[idx] = e.id;
    edgeFrom[idx] = e.from;
    edgeTo[idx] = e.to;
    const corners = keep.get(e.id);
    if (!corners) continue;
    const path = onGridPath(grid, e, corners);
    if (path) {
      occupy(grid, path, idx);
      basePaths[idx] = path;
      let x0 = 65535;
      let x1 = 0;
      let y0 = 65535;
      let y1 = 0;
      for (let k = 0; k < path.length; k++) {
        const p = path[k] as number;
        const px = pToX[p] as number;
        const py = pToY[p] as number;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
      pMinX[idx] = x0;
      pMaxX[idx] = x1;
      pMinY[idx] = y0;
      pMaxY[idx] = y1;
    }
  }
  return {
    grid,
    xs: grid.xs,
    ys: grid.ys,
    nodes,
    ports: grid.ports,
    groups,
    walls,
    stationLines,
    edgeIds,
    edgeFrom,
    edgeTo,
    baseLvlBlock: new Int32Array(grid.level.block),
    baseLvlDoor: new Uint8Array(grid.level.door),
    baseUpBlock: new Int32Array(grid.upright.block),
    baseUpDoor: new Uint8Array(grid.upright.door),
    basePaths,
    pMinX,
    pMaxX,
    pMinY,
    pMaxY,
    stampL: new Uint32Array(size),
    stampU: new Uint32Array(size),
    stampTag: 0,
  };
}

function matchQuickBase(
  cached: QuickBaseGrid,
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
  ports: readonly Ports[],
  xs: readonly number[],
  ys: readonly number[],
): number[] | undefined {
  if (!sameNumArr(cached.xs, xs) || !sameNumArr(cached.ys, ys)) return undefined;
  if (
    cached.groups.length !== groups.length ||
    cached.walls.length !== walls.length ||
    cached.nodes.length !== nodes.length ||
    cached.edgeIds.length !== edges.length
  ) {
    return undefined;
  }
  for (let i = 0; i < groups.length; i++) {
    const a = cached.groups[i] as RouteGroup;
    const b = groups[i] as RouteGroup;
    if (a.depth !== b.depth || !sameRect(a.rect, b.rect)) return undefined;
  }
  for (let i = 0; i < walls.length; i++) {
    if (!sameRect(cached.walls[i] as Rect, walls[i] as Rect)) return undefined;
  }
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i] as RouteEdge;
    if (cached.edgeIds[i] !== e.id || cached.edgeFrom[i] !== e.from || cached.edgeTo[i] !== e.to) {
      return undefined;
    }
  }
  const dirty: number[] = [];
  for (let k = 0; k < nodes.length; k++) {
    const a = cached.nodes[k] as RouteNode;
    const b = nodes[k] as RouteNode;
    if (Boolean(a.groupBorder) !== Boolean(b.groupBorder)) return undefined;
    if (a.groupBorder && b.groupBorder) {
      if (!sameRect(a.groupBorder, b.groupBorder)) return undefined;
      continue;
    }
    if (
      !sameRect(a.station, b.station) ||
      !sameRect(a.area, b.area) ||
      !sameOptRect(a.labelArea, b.labelArea) ||
      !sameRect(a.badge, b.badge) ||
      !samePorts(cached.ports[k] as Ports, ports[k] as Ports)
    ) {
      dirty.push(k);
      if (dirty.length > 16) return undefined;
    }
  }
  if (dirty.length > 0) {
    // Verify badges and station centers of dirty nodes form identical multisets so `badge`,
    // `plainBase`, `fullBase`, and wall `stationLines` stay 100% bit-for-bit identical.
    const usedB = new Uint8Array(dirty.length);
    const usedC = new Uint8Array(dirty.length);
    for (let i = 0; i < dirty.length; i++) {
      const nb = nodes[dirty[i] as number] as RouteNode;
      const ncx = nb.station.x + nb.station.width / 2;
      const ncy = nb.station.y + nb.station.height / 2;
      let okB = false;
      let okC = false;
      for (let j = 0; j < dirty.length; j++) {
        const ob = cached.nodes[dirty[j] as number] as RouteNode;
        if (!okB && !usedB[j] && sameRect(ob.badge, nb.badge)) {
          usedB[j] = 1;
          okB = true;
        }
        if (
          !okC &&
          !usedC[j] &&
          ob.station.x + ob.station.width / 2 === ncx &&
          ob.station.y + ob.station.height / 2 === ncy
        ) {
          usedC[j] = 1;
          okC = true;
        }
      }
      if (!okB || !okC) return undefined;
    }
  }
  return dirty;
}

function sameQuickNodeBoxes(
  cached: QuickBaseGrid,
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
): boolean {
  if (
    cached.groups.length !== groups.length ||
    cached.walls.length !== walls.length ||
    cached.nodes.length !== nodes.length ||
    cached.edgeIds.length !== edges.length
  ) {
    return false;
  }
  for (let i = 0; i < groups.length; i++) {
    const a = cached.groups[i] as RouteGroup;
    const b = groups[i] as RouteGroup;
    if (a.depth !== b.depth || !sameRect(a.rect, b.rect)) return false;
  }
  for (let i = 0; i < walls.length; i++) {
    if (!sameRect(cached.walls[i] as Rect, walls[i] as Rect)) return false;
  }
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i] as RouteEdge;
    if (cached.edgeIds[i] !== e.id || cached.edgeFrom[i] !== e.from || cached.edgeTo[i] !== e.to) {
      return false;
    }
  }
  const moved: number[] = [];
  for (let k = 0; k < nodes.length; k++) {
    const a = cached.nodes[k] as RouteNode;
    const b = nodes[k] as RouteNode;
    if (Boolean(a.groupBorder) !== Boolean(b.groupBorder)) return false;
    if (a.groupBorder && b.groupBorder) {
      if (!sameRect(a.groupBorder, b.groupBorder)) return false;
      continue;
    }
    if (
      !sameRect(a.station, b.station) ||
      !sameRect(a.area, b.area) ||
      !sameOptRect(a.labelArea, b.labelArea) ||
      !sameRect(a.badge, b.badge)
    ) {
      moved.push(k);
      if (moved.length > 16) return false;
    }
  }
  if (moved.length === 0) return true;
  const used = new Uint8Array(moved.length);
  for (let i = 0; i < moved.length; i++) {
    const nb = nodes[moved[i] as number] as RouteNode;
    let found = false;
    for (let j = 0; j < moved.length; j++) {
      if (used[j]) continue;
      const ob = cached.nodes[moved[j] as number] as RouteNode;
      if (
        sameRect(ob.station, nb.station) &&
        sameRect(ob.area, nb.area) &&
        sameOptRect(ob.labelArea, nb.labelArea) &&
        sameRect(ob.badge, nb.badge)
      ) {
        used[j] = 1;
        found = true;
        break;
      }
    }
    if (!found) return false;
  }
  return true;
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
  if (keep.size >= 8) {
    let cached = quickBaseCache.get(keep);
    let ports: Ports[];
    let xs: number[];
    let ys: number[];
    let dirty: number[] | undefined;
    if (!cached) {
      cached = buildQuickBase(nodes, groups, walls, edges, keep);
      quickBaseCache.set(keep, cached);
      ports = cached.ports;
      xs = cached.xs;
      ys = cached.ys;
      dirty = [];
    } else {
      ports = portsOf(nodes, edges, walls);
      if (sameQuickNodeBoxes(cached, nodes, groups, walls, edges)) {
        xs = cached.xs;
        ys = cached.ys;
      } else {
        ({ xs, ys } = linesOf(nodes, groups, walls, ports));
      }
      dirty = matchQuickBase(cached, nodes, groups, walls, edges, ports, xs, ys);
      if (
        !dirty &&
        cached.lastMissXs &&
        cached.lastMissYs &&
        sameNumArr(cached.lastMissXs, xs) &&
        sameNumArr(cached.lastMissYs, ys)
      ) {
        cached = buildQuickBase(nodes, groups, walls, edges, keep);
        quickBaseCache.set(keep, cached);
        ports = cached.ports;
        xs = cached.xs;
        ys = cached.ys;
        dirty = [];
      }
    }
    if (!dirty) {
      cached.lastMissXs = xs;
      cached.lastMissYs = ys;
    } else {
      const g = cached.grid;
      const { W, H } = g;
      const tag = ++cached.stampTag;
      if (tag >= 0x7fffffff) {
        cached.stampL.fill(0);
        cached.stampU.fill(0);
        cached.stampTag = 1;
      }
      const curTag = cached.stampTag;
      const dirtyCellL: number[] = [];
      const dirtyCellU: number[] = [];
      const dirtySpans: Array<readonly [number, number, number, number]> = [];
      const dirtyIdxSpans: Array<readonly [number, number, number, number]> = [];
      const clearBox = (box: Rect) => {
        const right = box.x + box.width;
        const bottom = box.y + box.height;
        const firstX = Math.max(0, firstAbove(xs, box.x) - 1);
        const firstY = Math.max(0, firstAbove(ys, box.y) - 1);
        let maxIx = firstX;
        let maxIy = firstY;
        for (let iy = firstY; iy < H; iy++) {
          const y = ys[iy] as number;
          if (y >= bottom) break;
          maxIy = iy;
          const doL = y > box.y;
          const doU = iy < H - 1 && (ys[iy + 1] as number) > box.y;
          for (let ix = firstX; ix < W; ix++) {
            const x = xs[ix] as number;
            if (x >= right) break;
            if (ix > maxIx) maxIx = ix;
            const i = iy * W + ix;
            if (doL && ix < W - 1 && (xs[ix + 1] as number) > box.x) {
              if (cached.stampL[i] !== curTag) {
                cached.stampL[i] = curTag;
                dirtyCellL.push(i);
                g.level.block[i] = -1;
                g.level.door[i] = 0;
              }
            }
            if (doU && x > box.x) {
              if (cached.stampU[i] !== curTag) {
                cached.stampU[i] = curTag;
                dirtyCellU.push(i);
                g.upright.block[i] = -1;
                g.upright.door[i] = 0;
              }
            }
          }
        }
        const gx1Idx = Math.min(W - 1, maxIx + 1);
        const gy1Idx = Math.min(H - 1, maxIy + 1);
        const gx0 = xs[firstX] as number;
        const gx1 = xs[gx1Idx] as number;
        const gy0 = ys[firstY] as number;
        const gy1 = ys[gy1Idx] as number;
        dirtySpans.push([gx0, gx1, gy0, gy1]);
        dirtyIdxSpans.push([firstX, gx1Idx, firstY, gy1Idx]);
      };

      const unocc: number[] = [];
      const extraOcc: Array<{ idx: number; path: number[] }> = [];
      const freshRouted: Array<{ idx: number; path: number[] }> = [];
      try {
        if (dirty.length > 0) {
          for (const k of dirty) {
            const oldN = cached.nodes[k] as RouteNode;
            const newN = nodes[k] as RouteNode;
            clearBox(nodeCloseBox(oldN.area));
            if (oldN.labelArea) clearBox(nodeCloseBox(oldN.labelArea));
            clearBox(nodeCloseBox(newN.area));
            if (newN.labelArea) clearBox(nodeCloseBox(newN.labelArea));
          }
          const touchesDirty = (r: Rect): boolean => {
            for (const s of dirtySpans) if (rectsHitSpan(r, s[0], s[1], s[2], s[3])) return true;
            return false;
          };
          for (let j = 0; j < nodes.length; j++) {
            const n = nodes[j] as RouteNode;
            if (n.groupBorder) continue;
            const areaBox = nodeCloseBox(n.area);
            if (touchesDirty(areaBox)) close(g, areaBox, j, ports[j]);
            if (n.labelArea) {
              const labelBox = nodeCloseBox(n.labelArea);
              if (touchesDirty(labelBox)) close(g, labelBox, j, ports[j]);
            }
          }
          for (const w of walls) {
            const padW = { x: w.x - 4, y: w.y - 4, width: w.width + 8, height: w.height + 8 };
            if (!touchesDirty(padW)) continue;
            close(g, w, -2);
            close(g, padW, -2, undefined, cached.stationLines);
          }
        }

        g.ports = ports;
        const search = new RouteSearch(
          g,
          nodes,
          edges.map((e) => [e.from, e.to] as const),
          groups.length,
          edges,
        );
        const paths = new Map<string, number[]>();
        const fresh: Array<{ edge: RouteEdge; idx: number; span: number }> = [];
        for (let idx = 0; idx < edges.length; idx++) {
          const edge = edges[idx] as RouteEdge;
          const bp = cached.basePaths[idx];
          if (redo.has(edge.id)) {
            if (bp) {
              unoccupy(g, bp, idx);
              unocc.push(idx);
            }
            fresh.push({ edge, idx, span: edgeSpan(nodes, edge) });
            continue;
          }
          if (bp) {
            let needsCheck = false;
            if (dirtyIdxSpans.length > 0) {
              const x0 = cached.pMinX[idx] as number;
              const x1 = cached.pMaxX[idx] as number;
              const y0 = cached.pMinY[idx] as number;
              const y1 = cached.pMaxY[idx] as number;
              for (const s of dirtyIdxSpans) {
                if (x0 <= s[1] && x1 >= s[0] && y0 <= s[3] && y1 >= s[2]) {
                  needsCheck = true;
                  break;
                }
              }
            }
            if (!needsCheck || pathStillOpen(g, edge, bp)) {
              search.recordPorts(edge, bp, idx);
              paths.set(edge.id, bp);
            } else {
              unoccupy(g, bp, idx);
              unocc.push(idx);
              fresh.push({ edge, idx, span: edgeSpan(nodes, edge) });
            }
          } else {
            const corners = keep.get(edge.id);
            const path = corners ? onGridPath(g, edge, corners) : undefined;
            if (path) {
              occupy(g, path, idx);
              extraOcc.push({ idx, path });
              search.recordPorts(edge, path, idx);
              paths.set(edge.id, path);
            } else {
              fresh.push({ edge, idx, span: edgeSpan(nodes, edge) });
            }
          }
        }
        fresh.sort((a, b) => a.span - b.span);
        for (const { edge, idx } of fresh) {
          const path = search.find(edge);
          if (!path) continue;
          occupy(g, path, idx);
          freshRouted.push({ idx, path });
          search.recordPorts(edge, path, idx);
          paths.set(edge.id, path);
        }
        return spreadPaths(paths, g, edges, nodes, groups, walls);
      } finally {
        for (const { idx, path } of freshRouted) unoccupy(g, path, idx);
        for (const { idx, path } of extraOcc) unoccupy(g, path, idx);
        for (const idx of unocc) occupy(g, cached.basePaths[idx] as number[], idx);
        for (const i of dirtyCellL) {
          g.level.block[i] = cached.baseLvlBlock[i] as number;
          g.level.door[i] = cached.baseLvlDoor[i] as number;
        }
        for (const i of dirtyCellU) {
          g.upright.block[i] = cached.baseUpBlock[i] as number;
          g.upright.door[i] = cached.baseUpDoor[i] as number;
        }
        g.ports = cached.ports;
      }
    }
  }

  const grid = buildGrid(nodes, groups, walls, edges, true);
  const search = new RouteSearch(
    grid,
    nodes,
    edges.map((e) => [e.from, e.to] as const),
    groups.length,
    edges,
  );
  const paths = new Map<string, number[]>();
  const fresh: Array<{ edge: RouteEdge; idx: number; span: number }> = [];
  for (let idx = 0; idx < edges.length; idx++) {
    const edge = edges[idx] as RouteEdge;
    const corners = redo.has(edge.id) ? undefined : keep.get(edge.id);
    const path = corners ? onGridPath(grid, edge, corners) : undefined;
    if (!path) {
      fresh.push({ edge, idx, span: edgeSpan(nodes, edge) });
      continue;
    }
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
  }
  fresh.sort((a, b) => a.span - b.span);
  for (const { edge, idx } of fresh) {
    const path = search.find(edge);
    if (!path) continue;
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
  }
  return spreadPaths(paths, grid, edges, nodes, groups, walls);
}

export function routeEdges(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
): Map<string, RoutedRail> {
  const grid = buildGrid(nodes, groups, walls, edges, true);
  const search = new RouteSearch(
    grid,
    nodes,
    edges.map((e) => [e.from, e.to] as const),
    groups.length,
    edges,
  );
  const nEdges = edges.length;
  const spans = new Float64Array(nEdges);
  for (let i = 0; i < nEdges; i++) spans[i] = edgeSpan(nodes, edges[i] as RouteEdge);
  // Short links first: they have the least room to give way. A link with no way at all gets
  // no route, and is drawn straight.
  const { W, H, pToX, pToY } = grid;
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
      const cx = pToX[c] as number;
      const cy = pToY[c] as number;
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
  const pathByIdx: Array<number[] | undefined> = new Array(nEdges);
  const order = Array.from({ length: nEdges }, (_, i) => i).sort(
    (a, b) => (spans[a] as number) - (spans[b] as number),
  );
  for (const idx of order) {
    const edge = edges[idx] as RouteEdge;
    const path = search.find(edge, edgeMasks, idx * maskWords, tilesW, maskWords);
    if (!path) continue;
    occupy(grid, path, idx);
    search.recordPorts(edge, path, idx);
    paths.set(edge.id, path);
    pathByIdx[idx] = path;
    lastCost[idx] = search.lastOptimalCost;
    markPathTilesAt(pathMasks, idx * maskWords, path);
  }

  let current = evaluatePaths(pathByIdx, grid, edges);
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
    minVtxUse: number,
  ): {
    sharedLen: number;
    unsharedLen: number;
    unrelCross: number;
    sharedCross: number;
    turns: number;
  } => {
    const { xs, ys, vertexUse, vertexRoutes, level, upright } = grid;
    let sharedLen = 0;
    let unsharedLen = 0;
    let unrelCross = 0;
    let sharedCross = 0;
    let turns = 0;
    let prevNd = 0;
    for (let k = 0; k + 1 < path.length; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      const isLevel = Math.abs(p - q) === 1;
      const len = isLevel
        ? Math.abs((xs[pToX[q] as number] as number) - (xs[pToX[p] as number] as number))
        : Math.abs((ys[pToY[q] as number] as number) - (ys[pToY[p] as number] as number));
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
      const nd = headingOf(p, q, W);
      if (k > 0) {
        if (nd !== prevNd) turns++;
        if ((vertexUse[p] as number) > minVtxUse) {
          const vList = vertexRoutes[p];
          if (vList) {
            const d = prevNd;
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
      prevNd = nd;
    }
    return { sharedLen, unsharedLen, unrelCross, sharedCross, turns };
  };

  for (let pass = 0; pass < MAX_REROUTE_PASSES; pass++) {
    const isLastPass = pass === MAX_REROUTE_PASSES - 1;
    const candidates = edges
      .map((edge, idx) => ({
        edge,
        idx,
        turns: current.turnsByEdge[idx] ?? 0,
        crosses: current.crossingsByEdge[idx] ?? 0,
      }))
      .filter(
        ({ idx, turns, crosses }) =>
          pathByIdx[idx] !== undefined && (isLastPass ? crosses > 0 : turns >= 3 || crosses > 0),
      )
      .sort((a, b) => {
        const pa =
          (a.turns >= 3 ? 1000 : 0) + a.crosses * 300 + a.turns * 40 + (spans[a.idx] as number);
        const pb =
          (b.turns >= 3 ? 1000 : 0) + b.crosses * 300 + b.turns * 40 + (spans[b.idx] as number);
        return pb - pa || a.idx - b.idx;
      });
    if (candidates.length === 0) break;

    let passAccepted = 0;
    let passCrossDropped = false;
    for (const { edge, idx } of candidates) {
      const oldPath = pathByIdx[idx];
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

      const before = measurePathStats(edge, idx, oldPath, false, 1);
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
        const after = measurePathStats(edge, idx, candPath, false, 0);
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
      pathByIdx[idx] = chosen;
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
    current = evaluatePaths(pathByIdx, grid, edges);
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

  const measurePathTrunk = (
    edge: RouteEdge,
    edgeIdx: number,
    path: readonly number[],
    minVtxUse: number,
  ) => measurePathStats(edge, edgeIdx, path, true, minVtxUse);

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
      const x = xs[pToX[p] as number] as number;
      const y = ys[pToY[p] as number] as number;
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
      const p = pathByIdx[i];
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
    starCands.sort((a, b) => (spans[a.idx] as number) - (spans[b.idx] as number) || a.idx - b.idx);
    for (const { edge, idx } of starCands) {
      const oldPath = pathByIdx[idx];
      const oldInfo = spanInfo[idx];
      if (!oldPath || !oldInfo || !hasNearbyUnsharedTrunk(idx, oldInfo)) continue;
      const before = measurePathTrunk(edge, idx, oldPath, 1);
      const beforeLen = before.sharedLen + before.unsharedLen;
      if (before.unsharedLen < Math.max(24, beforeLen * 0.12)) continue;
      const oldTurns = before.turns;
      if (oldTurns === 0 && before.unrelCross === 0 && before.sharedCross === 0) continue;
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
        const after = measurePathTrunk(edge, idx, res.path, 0);
        const nextTurns = after.turns;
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
      pathByIdx[idx] = chosen;
      if (chosen !== oldPath) spanInfo[idx] = computePathSpan(chosen);
    }
  }

  return withGridCorners(spreadPaths(paths, grid, edges, nodes, groups, walls), paths, grid);
}
