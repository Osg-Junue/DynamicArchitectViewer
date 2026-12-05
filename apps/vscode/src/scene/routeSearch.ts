import { edgeHubRole, type HubRole, type RouteEdge, type RouteNode } from './route';
import {
  ALONG_BORDER,
  cornersClash,
  type Grid,
  headingOf,
  type Lane,
  pathCrossesAt,
  stationCenter,
  UNDER_BADGE,
} from './routeGrid';

/** What the 1st, 2nd, and 3rd+ turns cost, as a length. */
const BEND_COSTS = [40, 52, 115] as const;
const BEND_REM = new Int32Array([
  0,
  0,
  0,
  0,
  BEND_COSTS[0],
  BEND_COSTS[1],
  BEND_COSTS[2],
  BEND_COSTS[2],
  BEND_COSTS[0] + BEND_COSTS[1],
  BEND_COSTS[1] + BEND_COSTS[2],
  BEND_COSTS[2] * 2,
  BEND_COSTS[2] * 2,
]);
/** A length inside a zone the link has nothing to do with counts this many times. */
const THROUGH = 4;
/** Progressive cost for crowding multiple rails onto the same side of a node. */
const PORT_CROWD_COSTS = [0, 0, 0, 0, 0, 80, 150] as const;
/** Mild cost for mixing incoming and outgoing rails on an already busy side of a node. */
const PORT_MIX_COST = 6;
/**
 * Default length multiplier during initial/crossing search (`1.0` keeps Pass 0/1/2 heuristic
 * exact and avoids trading bends/crossings for trunks before all siblings exist; Pass 2
 * consolidation passes `< 1` under strict zero-regression turn/crossing gates).
 */
const DEFAULT_TRUNK_MULT = 1.0;
/** What crossing another unrelated route costs, as a length. */
const CROSS = 160;
/**
 * Turning at a crossing where an unrelated rail turns, the two corners not one inside the other,
 * costs this many crossings: the drawing would read as a crossing, or as one rail running on.
 */
const CLASH = 1;
/**
 * What crossing a route that shares one station with the link costs in Pass 0, as a share of
 * `CROSS`. Kept low (`0.25`) during initial skeleton routing so rails do not take 3-turn
 * winding detours before siblings are placed; Pass 1/2 and Layer 2 raise this via
 * `REROUTE_SHARED_CROSS` under explicit turn/winding bounds.
 */
export const SHARED_STATION_CROSS = 0.25;
/**
 * Elevated shared-station crossing share used during bounded reroute / trunk consolidation
 * (`0.75 * 160 = 120px`, beating 1st/2nd bends `40`/`52px` and `0 -> 2` bends `92px`).
 */
export const REROUTE_SHARED_CROSS = 0.75;
/** What leaving a node downwards costs: that route starts below the node's labels, away from its station. */
const OWN_LABELS = 30;
/** Extra cost to use the top port of a node whose self-loop sits at its upper right. */
const LOOP_TOP_PORT_COST = 40;
/** Extra cost for a border-mounted node to leave/enter along its parent's border line instead of perpendicularly. */
const MOUNT_BORDER_PORT_COST = 55;
/**
 * The least a rail runs straight near a node's outline/labels before turning, so the arrowhead
 * and rounded corner have room, and what a turn nearer than that costs.
 */
const ARROW_ROOM = 18;
const SHORT_END = 180;
/** What each unit off the middle of a station costs a route that meets it there. */
const PORT_COST = 2;

const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const RIGHT = 0;
const DOWN = 1;
const LEFT = 2;
const UP = 3;

const SIDE_OF = new Int8Array(16);
for (let fwd = 0; fwd < 4; fwd++) {
  for (let arm = 0; arm < 4; arm++) {
    SIDE_OF[(arm << 2) | fwd] =
      arm === fwd || arm === ((fwd + 2) & 3) ? 0 : arm === ((fwd + 3) & 3) ? -1 : 1;
  }
}

/** Module-level grow-only typed-array pool to eliminate multi-MB allocations & GC pauses per search. */
const searchPool = {
  run: 0,
  states: 0,
  best: new Float64Array(0),
  cameFrom: new Int32Array(0),
  stamp: new Uint16Array(0),
  size: 0,
  straightCrossVal: new Float32Array(0),
  straightCrossRun: new Uint32Array(0),
  friendCrowdRun0: new Uint32Array(0),
  friendCrowdRun1: new Uint32Array(0),
  friendVertexRun: new Uint32Array(0),
  trunkRun0: new Uint32Array(0),
  trunkRun1: new Uint32Array(0),
  crowd0: new Float64Array(0),
  crowd1: new Float64Array(0),
  crowdRun0: new Uint32Array(0),
  crowdRun1: new Uint32Array(0),
  goalRun: new Uint32Array(0),
  goalCost: new Float64Array(0),
  zones: 0,
  homeRun: new Uint32Array(0),
  w: 0,
  uprightDoor: new Uint8Array(0),
  hDistX: new Float64Array(0),
  trunkHasX: new Uint32Array(0),
  h: 0,
  levelDoor: new Uint8Array(0),
  hDistY: new Float64Array(0),
  trunkHasY: new Uint32Array(0),
};
const heapPool = {
  cost: new Float64Array(32768),
  state: new Int32Array(32768),
};

function ensurePool(states: number, size: number, zones: number, W: number, H: number): void {
  if (states > searchPool.states) {
    searchPool.states = states;
    searchPool.best = new Float64Array(states);
    searchPool.cameFrom = new Int32Array(states);
    searchPool.stamp = new Uint16Array(states);
  }
  if (size > searchPool.size) {
    searchPool.size = size;
    searchPool.straightCrossVal = new Float32Array(size * 2);
    searchPool.straightCrossRun = new Uint32Array(size * 2);
    searchPool.friendCrowdRun0 = new Uint32Array(size);
    searchPool.friendCrowdRun1 = new Uint32Array(size);
    searchPool.friendVertexRun = new Uint32Array(size);
    searchPool.trunkRun0 = new Uint32Array(size);
    searchPool.trunkRun1 = new Uint32Array(size);
    searchPool.crowd0 = new Float64Array(size);
    searchPool.crowd1 = new Float64Array(size);
    searchPool.crowdRun0 = new Uint32Array(size);
    searchPool.crowdRun1 = new Uint32Array(size);
    searchPool.goalRun = new Uint32Array(size);
    searchPool.goalCost = new Float64Array(size * 4);
  }
  if (zones > searchPool.zones) {
    searchPool.zones = zones;
    searchPool.homeRun = new Uint32Array(zones);
  }
  if (W > searchPool.w) {
    searchPool.w = W;
    searchPool.uprightDoor = new Uint8Array(W);
    searchPool.hDistX = new Float64Array(W);
    searchPool.trunkHasX = new Uint32Array(W);
  }
  if (H > searchPool.h) {
    searchPool.h = H;
    searchPool.levelDoor = new Uint8Array(H);
    searchPool.hDistY = new Float64Array(H);
    searchPool.trunkHasY = new Uint32Array(H);
  }
}

function nextGlobalRun(): number {
  if (searchPool.run >= 32760) {
    searchPool.stamp.fill(0);
    searchPool.straightCrossRun.fill(0);
    searchPool.friendCrowdRun0.fill(0);
    searchPool.friendCrowdRun1.fill(0);
    searchPool.friendVertexRun.fill(0);
    searchPool.trunkRun0.fill(0);
    searchPool.trunkRun1.fill(0);
    searchPool.trunkHasX.fill(0);
    searchPool.trunkHasY.fill(0);
    searchPool.crowdRun0.fill(0);
    searchPool.crowdRun1.fill(0);
    searchPool.goalRun.fill(0);
    searchPool.homeRun.fill(0);
    searchPool.run = 0;
  }
  return ++searchPool.run;
}

/** The first of the sorted `values` that is no less than `value`; their number when none is. */
function lowerBound(values: readonly number[], value: number): number {
  let lo = 0;
  let hi = values.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((values[mid] as number) < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** For a crossing where a node's links may start or end: what each heading costs there. */
type Doors = Map<number, Float64Array>;

/** Optional per-edge trunk-compatibility metadata passed into `RouteSearch`. */
export interface RouteEdgeMeta {
  readonly style?: 'solid' | 'dashed';
  readonly bothWays?: boolean;
  readonly bundleFrom?: HubRole;
  readonly bundleTo?: HubRole;
}

const roleCode = (r: HubRole): number => (r === 'in' ? 2 : r === 'out' ? 1 : 0);

/**
 * Finds the cheapest way over the grid for one link at a time (A*). A state is a crossing,
 * the heading it was reached with, and the number of turns taken so far (capped at 3), numbered
 * `(crossing * 4 + heading) * 4 + turns`, so progressive bend costs stay exact.
 */
export class RouteSearch {
  readonly #grid: Grid;
  readonly #nodes: readonly RouteNode[];
  readonly #edgeEnds: ReadonlyArray<readonly [number, number]>;
  readonly #edgeStyle: Uint8Array;
  readonly #edgeFromRole: Uint8Array;
  readonly #edgeToRole: Uint8Array;
  readonly #best: Float64Array;
  readonly #cameFrom: Int32Array;
  readonly #stamp: Uint16Array;
  readonly #straightCrossVal: Float32Array;
  readonly #straightCrossRun: Uint32Array;
  readonly #friendCrowdRun0: Uint32Array;
  readonly #friendCrowdRun1: Uint32Array;
  readonly #friendVertexRun: Uint32Array;
  readonly #trunkRun0: Uint32Array;
  readonly #trunkRun1: Uint32Array;
  readonly #trunkHasX: Uint32Array;
  readonly #trunkHasY: Uint32Array;
  #hasTrunkSibs = false;
  #trunkMult = DEFAULT_TRUNK_MULT;
  #sharedCrossShare = SHARED_STATION_CROSS;
  #searchBox: readonly [number, number, number, number] | undefined = undefined;
  readonly #adjEdges: number[][];
  readonly #edgePaths: Array<readonly number[] | undefined>;
  #run = 0;
  readonly #friend: Uint8Array;
  readonly #crowd: readonly [Float64Array, Float64Array];
  readonly #crowdRun: readonly [Uint32Array, Uint32Array];
  readonly #goalRun: Uint32Array;
  readonly #goalCost: Float64Array;
  readonly #homeRun: Uint32Array;
  readonly #levelDoor: Uint8Array;
  readonly #uprightDoor: Uint8Array;
  readonly #hDistX: Float64Array;
  readonly #hDistY: Float64Array;
  readonly #nearRow: Uint8Array;
  readonly #nearColumn: Uint8Array;
  readonly #sideUse: Uint8Array;
  readonly #sideInUse: Uint8Array;
  readonly #sideOutUse: Uint8Array;
  /** Per-(node*2 + incoming) door cache invalidated lazily when that node's side-load signature changes. */
  readonly #doorCache: Array<Doors | undefined>;
  readonly #doorSig: Float64Array;

  // Per-search scalar scratch fields populated by `#setupGoalsAndBounds` (0 heap allocations).
  #minLevel = 0;
  #maxLevel = -1;
  #minUpright = 0;
  #maxUpright = -1;
  #minGoalExtra = 0.5;
  #sEndX0 = 0;
  #sEndX1 = -1;
  #sEndY0 = 0;
  #sEndY1 = -1;
  #gEndX0 = 0;
  #gEndX1 = -1;
  #gEndY0 = 0;
  #gEndY1 = -1;

  /** Exact optimal cost of the path returned by the most recent `find`/`reroute` call. */
  lastOptimalCost = Number.POSITIVE_INFINITY;

  constructor(
    grid: Grid,
    nodes: readonly RouteNode[],
    edgeEnds: ReadonlyArray<readonly [number, number]> = [],
    zoneCount?: number,
    edgeMeta?: readonly RouteEdgeMeta[],
  ) {
    const size = grid.W * grid.H;
    const states = size * 16;
    let zones = zoneCount ?? 0;
    if (zoneCount === undefined) {
      for (const lane of [grid.level, grid.upright]) {
        const zArr = lane.zone;
        for (let i = 0; i < zArr.length; i++) {
          const z = zArr[i] as number;
          if (z >= zones) zones = z + 1;
        }
      }
    }
    ensurePool(states, size, zones, grid.W, grid.H);

    this.#grid = grid;
    this.#nodes = nodes;
    this.#edgeEnds = edgeEnds;
    const edgeStyle = new Uint8Array(edgeEnds.length);
    const edgeFromRole = new Uint8Array(edgeEnds.length);
    const edgeToRole = new Uint8Array(edgeEnds.length);
    if (edgeMeta) {
      for (let i = 0; i < edgeEnds.length; i++) {
        const m = edgeMeta[i];
        if (!m) continue;
        edgeStyle[i] = m.style === 'solid' ? 1 : m.style === 'dashed' ? 2 : 0;
        edgeFromRole[i] = roleCode(edgeHubRole(m, false));
        edgeToRole[i] = roleCode(edgeHubRole(m, true));
      }
    }
    this.#edgeStyle = edgeStyle;
    this.#edgeFromRole = edgeFromRole;
    this.#edgeToRole = edgeToRole;
    this.#best = searchPool.best;
    this.#cameFrom = searchPool.cameFrom;
    this.#stamp = searchPool.stamp;
    this.#straightCrossVal = searchPool.straightCrossVal;
    this.#straightCrossRun = searchPool.straightCrossRun;
    this.#friendCrowdRun0 = searchPool.friendCrowdRun0;
    this.#friendCrowdRun1 = searchPool.friendCrowdRun1;
    this.#friendVertexRun = searchPool.friendVertexRun;
    this.#trunkRun0 = searchPool.trunkRun0;
    this.#trunkRun1 = searchPool.trunkRun1;
    this.#trunkHasX = searchPool.trunkHasX;
    this.#trunkHasY = searchPool.trunkHasY;
    const adjEdges: number[][] = Array.from({ length: nodes.length }, () => []);
    for (let i = 0; i < edgeEnds.length; i++) {
      const ends = edgeEnds[i] as readonly [number, number];
      adjEdges[ends[0]]?.push(i);
      if (ends[1] !== ends[0]) adjEdges[ends[1]]?.push(i);
    }
    this.#adjEdges = adjEdges;
    this.#edgePaths = new Array(edgeEnds.length);
    this.#friend = new Uint8Array(edgeEnds.length);
    this.#nearRow = grid.nearRow;
    this.#nearColumn = grid.nearCol;
    this.#sideUse = new Uint8Array(nodes.length * 4);
    this.#sideInUse = new Uint8Array(nodes.length * 4);
    this.#sideOutUse = new Uint8Array(nodes.length * 4);
    this.#doorCache = new Array(nodes.length * 2);
    this.#doorSig = new Float64Array(nodes.length * 2).fill(-1);
    this.#crowd = [searchPool.crowd0, searchPool.crowd1];
    this.#crowdRun = [searchPool.crowdRun0, searchPool.crowdRun1];
    this.#goalRun = searchPool.goalRun;
    this.#goalCost = searchPool.goalCost;
    this.#homeRun = searchPool.homeRun;
    this.#levelDoor = searchPool.levelDoor;
    this.#uprightDoor = searchPool.uprightDoor;
    this.#hDistX = searchPool.hDistX;
    this.#hDistY = searchPool.hDistY;
  }

  #adjustPorts(edge: RouteEdge, path: readonly number[], delta: 1 | -1, edgeIdx: number): void {
    if (edgeIdx >= 0) this.#edgePaths[edgeIdx] = delta > 0 ? path : undefined;
    if (path.length < 2) return;
    const W = this.#grid.W;
    const fromSlot = edge.from * 4 + headingOf(path[0] as number, path[1] as number, W);
    const toSlot =
      edge.to * 4 +
      ((headingOf(path[path.length - 2] as number, path[path.length - 1] as number, W) + 2) & 3);
    const bump = (arr: Uint8Array, slot: number): void => {
      const v = arr[slot] ?? 0;
      arr[slot] = delta > 0 ? Math.min(255, v + 1) : v > 0 ? v - 1 : 0;
    };
    bump(this.#sideUse, fromSlot);
    bump(this.#sideOutUse, fromSlot);
    bump(this.#sideUse, toSlot);
    bump(this.#sideInUse, toSlot);
  }

  recordPorts(edge: RouteEdge, path: readonly number[], edgeIdx = -1): void {
    this.#adjustPorts(edge, path, 1, edgeIdx);
  }

  removePorts(edge: RouteEdge, path: readonly number[], edgeIdx = -1): void {
    this.#adjustPorts(edge, path, -1, edgeIdx);
  }

  #portSig(k: number, incoming: boolean): number {
    const b = k * 4;
    const su = this.#sideUse;
    const opp = incoming ? this.#sideOutUse : this.#sideInUse;
    // Pack effective crowd tier (capped at 7) + mix bit (opp > 0 && used >= 3) across 4 sides into 16 bits.
    let sig = 0;
    for (let s = 0; s < 4; s++) {
      const u = su[b + s] as number;
      const tier = Math.min(u, 7);
      const mix = u >= 3 && (opp[b + s] as number) > 0 ? 8 : 0;
      sig = (sig << 4) | tier | mix;
    }
    return sig;
  }

  /** 4-bit mask of sides on node `k` already carrying a routed trunk-compatible sibling in the matching direction. */
  #trunkFreeSides(k: number, incoming: boolean, edge: RouteEdge): number {
    if (!this.#hasTrunkSibs || !edge.style) return 0;
    const wantRole = roleCode(edgeHubRole(edge, incoming));
    if (wantRole === 0) return 0;
    const list = this.#adjEdges[k];
    if (!list) return 0;
    const friend = this.#friend;
    const edgePaths = this.#edgePaths;
    const edgeEnds = this.#edgeEnds;
    const edgeFromRole = this.#edgeFromRole;
    const edgeToRole = this.#edgeToRole;
    const W = this.#grid.W;
    let mask = 0;
    for (let i = 0; i < list.length; i++) {
      const idx = list[i] as number;
      if ((friend[idx] as number) < 3) continue;
      const fp = edgePaths[idx];
      if (!fp || fp.length < 2) continue;
      const ends = edgeEnds[idx] as readonly [number, number];
      if (ends[0] === k && edgeFromRole[idx] === wantRole) {
        mask |= 1 << headingOf(fp[0] as number, fp[1] as number, W);
      }
      if (ends[1] === k && edgeToRole[idx] === wantRole) {
        mask |=
          1 << ((headingOf(fp[fp.length - 2] as number, fp[fp.length - 1] as number, W) + 2) & 3);
      }
    }
    return mask;
  }

  #doors(k: number, incoming: boolean, freeSideMask = 0): Doors {
    let effectiveFree = 0;
    if (freeSideMask !== 0) {
      const b = k * 4;
      for (let s = 0; s < 4; s++) {
        // A face that a sibling of the trunk already uses costs the rail nothing for its crowd:
        // it joins that trunk. Not where rails of the other direction use the face as well: they
        // lie between the siblings, which then need a track each, and the face fills up unseen.
        if (
          (freeSideMask & (1 << s)) !== 0 &&
          (this.#sideUse[b + s] as number) >= 3 &&
          ((incoming ? this.#sideOutUse : this.#sideInUse)[b + s] as number) === 0
        ) {
          effectiveFree |= 1 << s;
        }
      }
    }
    const cacheSlot = k * 2 + (incoming ? 1 : 0);
    const sig = (effectiveFree << 16) | this.#portSig(k, incoming);
    const cached = this.#doorCache[cacheSlot];
    if (cached && this.#doorSig[cacheSlot] === sig) return cached;

    const { ports, xIndex, yIndex, xs, ys, W, H, level, upright } = this.#grid;
    const node = this.#nodes[k] as RouteNode;
    let result: Doors;
    if (node.groupBorder) {
      const r = node.groupBorder;
      const right = r.x + r.width;
      const bottom = r.y + r.height;
      const cx = r.x + r.width / 2;
      const cy = r.y + r.height / 2;
      result = new Map();
      const addBorderDoor = (ix: number, iy: number, outwardDir: number, distFromMid: number) => {
        const nx = ix + (DX[outwardDir] as number);
        const ny = iy + (DY[outwardDir] as number);
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
        const isLevel = (outwardDir & 1) === 0;
        const lane = isLevel ? level : upright;
        const stretch = isLevel ? iy * W + Math.min(ix, nx) : Math.min(iy, ny) * W + ix;
        if ((lane.block[stretch] as number) === -2) return;
        const way = incoming ? (outwardDir + 2) & 3 : outwardDir;
        const p = iy * W + ix;
        const costs = result.get(p) ?? new Float64Array(4).fill(Number.POSITIVE_INFINITY);
        const slot = k * 4 + outwardDir;
        const used = (effectiveFree & (1 << outwardDir)) !== 0 ? 0 : (this.#sideUse[slot] ?? 0);
        const crowd = PORT_CROWD_COSTS[Math.min(PORT_CROWD_COSTS.length - 1, used)] ?? 0;
        costs[way] = Math.min(costs[way] as number, distFromMid * 0.02 + crowd);
        result.set(p, costs);
      };
      const ixL = xIndex.get(r.x);
      const ixR = xIndex.get(right);
      const iyT = yIndex.get(r.y);
      const iyB = yIndex.get(bottom);
      for (let iy = 0; iy < H; iy++) {
        const y = ys[iy] as number;
        if (y < r.y + 18 || y > bottom - 12) continue;
        if (ixL !== undefined) addBorderDoor(ixL, iy, LEFT, Math.abs(y - cy));
        if (ixR !== undefined) addBorderDoor(ixR, iy, RIGHT, Math.abs(y - cy));
      }
      for (let ix = 0; ix < W; ix++) {
        const x = xs[ix] as number;
        if (x < r.x + 14 || x > right - 14) continue;
        if (iyT !== undefined) addBorderDoor(ix, iyT, UP, Math.abs(x - cx));
        if (iyB !== undefined) addBorderDoor(ix, iyB, DOWN, Math.abs(x - cx));
      }
    } else {
      const c = stationCenter(node);
      result = new Map();
      const door = (x: number, y: number, ways: readonly number[]) => {
        const ix = xIndex.get(x);
        const iy = yIndex.get(y);
        if (ix === undefined || iy === undefined) return;
        const costs = new Float64Array(4).fill(Number.POSITIVE_INFINITY);
        for (const way of ways) {
          let extra = 0;
          if (node.hasLoop && ((incoming && way === DOWN) || (!incoming && way === UP))) {
            extra += LOOP_TOP_PORT_COST;
          }
          const side = incoming ? (way + 2) & 3 : way;
          if (
            (node.mountedAxis === 'x' && (side === UP || side === DOWN)) ||
            (node.mountedAxis === 'y' && (side === LEFT || side === RIGHT))
          ) {
            extra += MOUNT_BORDER_PORT_COST;
          }
          if ((effectiveFree & (1 << side)) === 0) {
            const slot = k * 4 + side;
            const used = this.#sideUse[slot] ?? 0;
            extra += PORT_CROWD_COSTS[Math.min(PORT_CROWD_COSTS.length - 1, used)] ?? 0;
            const oppUsed = incoming ? (this.#sideOutUse[slot] ?? 0) : (this.#sideInUse[slot] ?? 0);
            if (oppUsed > 0 && used >= 3) extra += PORT_MIX_COST;
          }
          costs[way] = (Math.abs(x - c.x) + Math.abs(y - c.y)) * PORT_COST + extra;
        }
        result.set(iy * W + ix, costs);
      };
      for (const y of ports[k]?.ys ?? []) if (y !== c.y) door(c.x, y, [0, 2]);
      for (const x of ports[k]?.xs ?? []) if (x !== c.x) door(x, c.y, [1, 3]);
      door(c.x, c.y, [0, 1, 2, 3]);
    }
    this.#doorCache[cacheSlot] = result;
    this.#doorSig[cacheSlot] = sig;
    return result;
  }

  #calcCrowd(lane: Lane, which: 0 | 1, stretch: number, checkFriends: boolean): number {
    const { W, pToX, pToY } = this.#grid;
    const near = which === 0 ? this.#nearRow : this.#nearColumn;
    const at = (which === 0 ? pToY[stretch] : pToX[stretch]) as number;
    const step = which === 0 ? W : 1;
    const used = lane.use[stretch] as number;
    const list = lane.routes[stretch];
    const friend = this.#friend;
    let friendly = 0;
    let trunkFriendly = 0;
    let unrelated = 0;
    if (list) {
      if (checkFriends) {
        for (let i = 0; i < list.length; i++) {
          const f = friend[list[i] as number] as number;
          if (f >= 3) trunkFriendly++;
          else if (f !== 0) friendly++;
        }
      }
      unrelated = list.length - friendly - trunkFriendly;
    }
    const addSide = (adj: number): void => {
      const oList = lane.routes[adj];
      if (!oList) return;
      if (!checkFriends && !list) {
        unrelated += oList.length;
        return;
      }
      for (let i = 0; i < oList.length; i++) {
        const idx = oList[i] as number;
        if ((!checkFriends || friend[idx] === 0) && !list?.includes(idx)) unrelated++;
      }
    };
    if (at > 0 && near[at - 1] === 1) addSide(stretch - step);
    if (near[at] === 1) addSide(stretch + step);
    const uCost = unrelated <= 2 ? unrelated * 0.35 : 0.7 + (unrelated - 2) * 0.65;
    if (!list) return (used <= 2 ? used * 0.05 : 0.1 + (used - 2) * 0.5) + uCost;
    if (!checkFriends) return uCost;
    const fCost = friendly <= 3 ? friendly * 0.06 : 0.18 + (friendly - 3) * 0.25;
    return fCost + uCost;
  }

  #computeUnrelCrowd(lane: Lane, which: 0 | 1, stretch: number): number {
    const cost = this.#calcCrowd(lane, which, stretch, false);
    lane.unrelCrowd[stretch] = cost;
    lane.unrelCrowdDirty[stretch] = 0;
    return cost;
  }

  #crowding(lane: Lane, which: 0 | 1, stretch: number): number {
    if (this.#crowdRun[which][stretch] === this.#run) return this.#crowd[which][stretch] as number;
    const cost = this.#calcCrowd(lane, which, stretch, true);
    this.#crowdRun[which][stretch] = this.#run;
    this.#crowd[which][stretch] = cost;
    return cost;
  }

  #crossingsAt(state: number, p: number, d: number, nd: number, maxCount: number): number {
    const vertexRoutes = this.#grid.vertexRoutes;
    const list = vertexRoutes[p];
    if (!list) return 0;
    const friend = this.#friend;
    const cameFrom = this.#cameFrom;
    const back = (d + 2) & 3;
    const straightNd = nd === d;
    const ndSide = SIDE_OF[(nd << 2) | d] as number;
    let count = 0;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      const route = other >> 4;
      const shared = friend[route];
      if (shared === 2) continue;
      const otherBack = (((other >> 2) & 3) + 2) & 3;
      const otherOn = other & 3;
      if (nd === otherBack || nd === otherOn) continue;
      if (back !== otherBack && back !== otherOn) {
        if (straightNd && otherOn === ((otherBack + 2) & 3)) {
          count += shared !== 0 ? this.#sharedCrossShare : 1;
          if (count > maxCount) return count;
        }
        continue;
      }
      // Splitting off a trunk-compatible sibling forms a collinear T-junction only when both
      // share the same hub travel direction (matching `routeSpread.ts:canShareTrack`):
      // `shared === 3` (same-orientation hub match) merges on same grid direction (`back === otherBack`),
      // `shared === 4` (reversed-orientation hub match, e.g. `A --> H` + `H <-> B`) on opposite (`back === otherOn`).
      if ((shared === 3 && back === otherBack) || (shared === 4 && back === otherOn)) continue;
      const otherArm = otherBack === back ? otherOn : otherBack;
      const parting = ndSide - (SIDE_OF[(otherArm << 2) | d] as number);
      let forward = d;
      let walk = cameFrom[state] as number;
      let crossed = false;
      while (walk !== -1) {
        const wList = vertexRoutes[walk >> 4];
        let there = -1;
        if (wList) {
          for (let k = 0; k < wList.length; k++) {
            const entry = wList[k] as number;
            if (entry >> 4 === route) {
              there = entry;
              break;
            }
          }
        }
        if (there < 0) break;
        const into = (walk >> 2) & 3;
        const cameArm = (into + 2) & 3;
        const thereBack = (((there >> 2) & 3) + 2) & 3;
        const otherFrom = thereBack === forward ? there & 3 : thereBack;
        if (cameArm !== otherFrom) {
          const joinDiff =
            (SIDE_OF[(cameArm << 2) | forward] as number) -
            (SIDE_OF[(otherFrom << 2) | forward] as number);
          crossed =
            (joinDiff > 0 ? 1 : joinDiff < 0 ? -1 : 0) !== (parting > 0 ? 1 : parting < 0 ? -1 : 0);
          break;
        }
        forward = into;
        walk = cameFrom[walk] as number;
      }
      if (crossed) {
        count += shared !== 0 ? this.#sharedCrossShare : 1;
        if (count > maxCount) return count;
      }
    }
    return count;
  }

  #turnsAtEnd(k: number, x: number, y: number, way: number): boolean {
    const { station, area } = this.#nodes[k] as RouteNode;
    const inX = x >= station.x && x <= station.x + station.width;
    const inY = y >= station.y && y <= station.y + station.height;
    if (inX && inY) return true;
    const bottom = area.y + area.height;
    if (inX) {
      if (way === UP) return y >= bottom && y - (bottom + 2) < ARROW_ROOM;
      if (way === DOWN) return y <= station.y && station.y - 2 - y < ARROW_ROOM;
    }
    if (inY) {
      if (way === LEFT) {
        const right = station.x + station.width;
        return x >= right && x - (right + 2) < ARROW_ROOM;
      }
      if (way === RIGHT) return x <= station.x && station.x - 2 - x < ARROW_ROOM;
    }
    return false;
  }

  #prepareRun(edge: RouteEdge): number {
    const run = nextGlobalRun();
    this.#run = run;
    const friend = this.#friend;
    const edgeEnds = this.#edgeEnds;
    const edgeStyle = this.#edgeStyle;
    const edgeFromRole = this.#edgeFromRole;
    const edgeToRole = this.#edgeToRole;
    const eFrom = edge.from;
    const eTo = edge.to;
    const eStyle = edge.style === 'solid' ? 1 : edge.style === 'dashed' ? 2 : 0;
    const eFromRole = roleCode(edgeHubRole(edge, false));
    const eToRole = roleCode(edgeHubRole(edge, true));
    for (let idx = 0; idx < edgeEnds.length; idx++) {
      const ends = edgeEnds[idx] as readonly [number, number];
      const u = ends[0];
      const v = ends[1];
      if ((u === eFrom && v === eTo) || (u === eTo && v === eFrom)) friend[idx] = 2;
      else if (u === eFrom || u === eTo || v === eFrom || v === eTo) {
        const sFromRole = edgeFromRole[idx] as number;
        const sToRole = edgeToRole[idx] as number;
        const sameDirHub =
          (u === eFrom && eFromRole !== 0 && sFromRole === eFromRole) ||
          (v === eTo && eToRole !== 0 && sToRole === eToRole);
        const revDirHub =
          (u === eTo && eToRole !== 0 && sFromRole === eToRole) ||
          (v === eFrom && eFromRole !== 0 && sToRole === eFromRole);
        const trunkCompat = eStyle !== 0 && edgeStyle[idx] === eStyle && (sameDirHub || revDirHub);
        friend[idx] = trunkCompat ? (sameDirHub ? 3 : 4) : 1;
      } else friend[idx] = 0;
    }
    const homeRun = this.#homeRun;
    for (const zone of edge.home) if (zone < homeRun.length) homeRun[zone] = run;

    // Mark stretches & vertices touched by friendly edges (sharing eFrom or eTo) so the other
    // ~97% of the grid reads O(1) precomputed `unrelCrowd` and `vertexStraightH/V` directly,
    // and mark stretches occupied by trunk-compatible siblings (`friend === 3`) for admissible
    // trunk-sharing attraction.
    const { W, pToX, pToY, nearRow, nearCol } = this.#grid;
    const fc0 = this.#friendCrowdRun0;
    const fc1 = this.#friendCrowdRun1;
    const fv = this.#friendVertexRun;
    const tr0 = this.#trunkRun0;
    const tr1 = this.#trunkRun1;
    const thX = this.#trunkHasX;
    const thY = this.#trunkHasY;
    const edgePaths = this.#edgePaths;
    const box = this.#searchBox;
    const bx0 = box ? box[0] : 0;
    const bx1 = box ? box[1] : W - 1;
    const by0 = box ? box[2] : 0;
    const by1 = box ? box[3] : this.#grid.H - 1;
    let hasTrunk = false;
    const markAdj = (list: readonly number[] | undefined) => {
      if (!list) return;
      for (let i = 0; i < list.length; i++) {
        const eIdx = list[i] as number;
        const fp = edgePaths[eIdx];
        if (!fp) continue;
        const isTrunk = (friend[eIdx] as number) >= 3;
        if (isTrunk) hasTrunk = true;
        for (let k = 0; k + 1 < fp.length; k++) {
          const p = fp[k] as number;
          const q = fp[k + 1] as number;
          if (k > 0) fv[p] = run;
          const isLevel = Math.abs(p - q) === 1;
          const stretch = Math.min(p, q);
          if (isLevel) {
            fc0[stretch] = run;
            if (isTrunk) {
              tr0[stretch] = run;
              const sx = pToX[stretch] as number;
              const sy = pToY[stretch] as number;
              if (sy >= by0 && sy <= by1 && sx >= bx0 && sx < bx1) thX[sx] = run;
            }
            const at = pToY[stretch] as number;
            if (at > 0 && nearRow[at - 1] === 1) fc0[stretch - W] = run;
            if (nearRow[at] === 1) fc0[stretch + W] = run;
          } else {
            fc1[stretch] = run;
            if (isTrunk) {
              tr1[stretch] = run;
              const sx = pToX[stretch] as number;
              const sy = pToY[stretch] as number;
              if (sx >= bx0 && sx <= bx1 && sy >= by0 && sy < by1) thY[sy] = run;
            }
            const at = pToX[stretch] as number;
            if (at > 0 && nearCol[at - 1] === 1) fc1[stretch - 1] = run;
            if (nearCol[at] === 1) fc1[stretch + 1] = run;
          }
        }
      }
    };
    markAdj(this.#adjEdges[eFrom]);
    if (eTo !== eFrom) markAdj(this.#adjEdges[eTo]);
    this.#hasTrunkSibs = hasTrunk;
    return run;
  }

  #evalPathPrepared(
    edge: RouteEdge,
    path: readonly number[],
    run: number,
    starts: Doors,
    goals: Doors,
    startX: number,
    startY: number,
    goalX: number,
    goalY: number,
  ): number {
    if (path.length < 2) return Number.POSITIVE_INFINITY;
    const grid = this.#grid;
    const { xs, ys, W, vertexUse, vertexRoutes } = grid;
    const startNode = this.#nodes[edge.from] as RouteNode;
    const goalNode = this.#nodes[edge.to] as RouteNode;
    const goalBorder = goalNode.groupBorder;

    const p0 = path[0] as number;
    const p1 = path[1] as number;
    const d0 = headingOf(p0, p1, W);
    let cost = starts.get(p0)?.[d0] ?? Number.POSITIVE_INFINITY;
    if (!Number.isFinite(cost)) return Number.POSITIVE_INFINITY;

    const homeRun = this.#homeRun;
    const friend = this.#friend;
    let d = d0;
    let turns = 0;
    const lastIdx = path.length - 1;
    for (let k = 0; k < lastIdx; k++) {
      const p = path[k] as number;
      const q = path[k + 1] as number;
      const nd = headingOf(p, q, W);
      const iy = (p / W) | 0;
      const ix = p - iy * W;
      const ny = (q / W) | 0;
      const nx = q - ny * W;
      const level = (nd & 1) === 0;
      const lane = level ? grid.level : grid.upright;
      const stretch = level ? iy * W + Math.min(ix, nx) : Math.min(iy, ny) * W + ix;
      const blocker = lane.block[stretch] as number;
      if (blocker === -2) return Number.POSITIVE_INFINITY;
      if (blocker >= 0) {
        const own = blocker === edge.from || blocker === edge.to;
        if (!own || lane.door[stretch] === 0) return Number.POSITIVE_INFINITY;
      }
      const length = level
        ? Math.abs((xs[nx] as number) - (xs[ix] as number))
        : Math.abs((ys[ny] as number) - (ys[iy] as number));
      const zone = lane.zone[stretch] as number;
      const foreign = zone >= 0 ? homeRun[zone] !== run : edge.contained === true;
      const onEndpointCenterline = level
        ? (iy === startY && startNode.mountedAxis !== 'y') ||
          (iy === goalY && goalNode.mountedAxis !== 'y')
        : (ix === startX && startNode.mountedAxis !== 'x') ||
          (ix === goalX && goalNode.mountedAxis !== 'x');
      const alongBorder = lane.border[stretch] === 1 && !onEndpointCenterline;
      const trunkMult =
        this.#hasTrunkSibs && (level ? this.#trunkRun0 : this.#trunkRun1)[stretch] === run
          ? this.#trunkMult
          : 1;
      let step =
        length *
        (foreign ? THROUGH : 1) *
        (lane.badge[stretch] === 1 ? UNDER_BADGE : 1) *
        (alongBorder ? ALONG_BORDER : 1) *
        trunkMult *
        ((lane.nearUse[stretch] as number) !== 0
          ? 1 + this.#crowding(lane, level ? 0 : 1, stretch)
          : 1);

      let nextTurns = turns;
      if (k > 0 && nd !== d) {
        step += BEND_COSTS[Math.min(2, turns)] as number;
        nextTurns = Math.min(3, turns + 1);
        const x = xs[ix] as number;
        const y = ys[iy] as number;
        if (this.#turnsAtEnd(edge.to, x, y, nd)) step += SHORT_END;
        if (this.#turnsAtEnd(edge.from, x, y, (d + 2) & 3)) step += SHORT_END;
      }
      if (k > 0 && vertexUse[p] !== 0) {
        const vList = vertexRoutes[p];
        if (vList) {
          const back = (d + 2) & 3;
          const straightNd = nd === d;
          let crossCnt = 0;
          for (let m = 0; m < vList.length; m++) {
            const other = vList[m] as number;
            const shared = friend[other >> 4];
            if (shared === 2) continue;
            const otherBack = (((other >> 2) & 3) + 2) & 3;
            const otherOn = other & 3;
            if (shared === 0 && cornersClash(back, nd, otherBack, otherOn)) crossCnt += CLASH;
            if (nd === otherBack || nd === otherOn) continue;
            if ((shared === 3 && back === otherBack) || (shared === 4 && back === otherOn)) {
              continue;
            }
            const crossed =
              back !== otherBack && back !== otherOn
                ? straightNd && otherOn === ((otherBack + 2) & 3)
                : pathCrossesAt(vertexRoutes, other, path, k, W, d, nd);
            if (crossed) {
              crossCnt += shared !== 0 ? this.#sharedCrossShare : 1;
            }
          }
          step += CROSS * crossCnt;
        }
      }
      const arrival = goals.get(q)?.[nd] ?? Number.POSITIVE_INFINITY;
      if (k === lastIdx - 1 && !Number.isFinite(arrival)) return Number.POSITIVE_INFINITY;
      if (Number.isFinite(arrival)) step += arrival + (!goalBorder && nd === UP ? OWN_LABELS : 0);
      if (k === 0 && !startNode.groupBorder && nd === DOWN) step += OWN_LABELS;
      cost += step;
      d = nd;
      turns = nextTurns;
    }
    return cost;
  }

  #prepareEdgeContext(edge: RouteEdge) {
    const grid = this.#grid;
    const startNode = this.#nodes[edge.from] as RouteNode;
    const goalNode = this.#nodes[edge.to] as RouteNode;
    const startCenter = stationCenter(startNode);
    const goal = stationCenter(goalNode);
    const startX = startNode.groupBorder ? -1 : (grid.xIndex.get(startCenter.x) ?? -1);
    const startY = startNode.groupBorder ? -1 : (grid.yIndex.get(startCenter.y) ?? -1);
    const goalX = goalNode.groupBorder ? -1 : (grid.xIndex.get(goal.x) ?? 0);
    const goalY = goalNode.groupBorder ? -1 : (grid.yIndex.get(goal.y) ?? 0);
    const run = this.#prepareRun(edge);
    const starts = this.#doors(edge.from, false, this.#trunkFreeSides(edge.from, false, edge));
    const goals = this.#doors(edge.to, true, this.#trunkFreeSides(edge.to, true, edge));
    return { run, starts, goals, startX, startY, goal, goalX, goalY };
  }

  /**
   * Combined exact reroute check + search: shares `#prepareRun` and cached `#doors`, skips A*
   * when Pass-1 monotone optimality holds, and bounds A* by `oldCost` otherwise.
   * Returns `{ skipped: true }` when `oldPath` is provably still optimal without running A*.
   */
  reroute(
    edge: RouteEdge,
    oldPath: readonly number[],
    lastOptCost: number,
    canSkipMono: boolean,
    outMask?: Uint32Array,
    maskOff = 0,
    tilesW = 0,
    maskWords = 0,
    useStrictCutoff = false,
    trunkMult = DEFAULT_TRUNK_MULT,
    maxTurns = 255,
    searchBox?: readonly [number, number, number, number],
    sharedCrossShare = SHARED_STATION_CROSS,
  ): { skipped: true } | { skipped: false; path: number[] | undefined; oldCost: number } {
    this.#trunkMult = trunkMult;
    this.#sharedCrossShare = sharedCrossShare;
    this.#searchBox = searchBox;
    const ctx = this.#prepareEdgeContext(edge);
    const oldCost = this.#evalPathPrepared(
      edge,
      oldPath,
      ctx.run,
      ctx.starts,
      ctx.goals,
      ctx.startX,
      ctx.startY,
      ctx.goalX,
      ctx.goalY,
    );
    if (canSkipMono && oldCost <= lastOptCost + 1e-9) return { skipped: true };
    if (outMask && maskWords > 0) outMask.fill(0, maskOff, maskOff + maskWords);
    const path = this.#findPrepared(
      edge,
      ctx.run,
      ctx.starts,
      ctx.goals,
      ctx.startX,
      ctx.startY,
      ctx.goal,
      ctx.goalX,
      ctx.goalY,
      useStrictCutoff ? oldCost - 1e-7 : Number.POSITIVE_INFINITY,
      outMask,
      maskOff,
      tilesW,
      maxTurns,
      searchBox,
    );
    return { skipped: false, path, oldCost };
  }

  /** The crossings a route passes, from its start to its end; undefined when there is no way. */
  find(
    edge: RouteEdge,
    outMask?: Uint32Array,
    maskOff = 0,
    tilesW = 0,
    maskWords = 0,
    trunkMult = DEFAULT_TRUNK_MULT,
  ): number[] | undefined {
    this.#trunkMult = trunkMult;
    this.#sharedCrossShare = SHARED_STATION_CROSS;
    this.#searchBox = undefined;
    const ctx = this.#prepareEdgeContext(edge);
    if (outMask && maskWords > 0) outMask.fill(0, maskOff, maskOff + maskWords);
    return this.#findPrepared(
      edge,
      ctx.run,
      ctx.starts,
      ctx.goals,
      ctx.startX,
      ctx.startY,
      ctx.goal,
      ctx.goalX,
      ctx.goalY,
      Number.POSITIVE_INFINITY,
      outMask,
      maskOff,
      tilesW,
      255,
      undefined,
    );
  }

  #setupGoalsAndBounds(
    edge: RouteEdge,
    run: number,
    goals: Doors,
    goal: { x: number; y: number },
  ): void {
    const { xs, ys, W, H, pToX, pToY } = this.#grid;
    const startNode = this.#nodes[edge.from] as RouteNode;
    const goalNode = this.#nodes[edge.to] as RouteNode;
    const goalBorder = goalNode.groupBorder;
    const goalRun = this.#goalRun;
    const goalCost = this.#goalCost;
    const levelDoor = this.#levelDoor;
    const uprightDoor = this.#uprightDoor;
    const hDistX = this.#hDistX;
    const hDistY = this.#hDistY;
    levelDoor.fill(0, 0, H);
    uprightDoor.fill(0, 0, W);

    // Compute exact admissible 1D distances BEFORE scanning goal ports so off-center port
    // `minGoalExtra` uses the same weighted 1D metric (exact triangle inequality).
    const hasTrunk = this.#hasTrunkSibs && this.#trunkMult < 1;
    const tMult = this.#trunkMult;
    const thX = this.#trunkHasX;
    const thY = this.#trunkHasY;
    const fill1D = (
      out: Float64Array,
      coords: readonly number[],
      len: number,
      hasArr: Uint32Array,
      loVal: number,
      hiVal: number,
    ): void => {
      if (!hasTrunk) {
        for (let i = 0; i < len; i++) {
          const v = coords[i] as number;
          out[i] = v < loVal ? loVal - v : v > hiVal ? v - hiVal : 0;
        }
        return;
      }
      const iL = lowerBound(coords, loVal);
      const iR = lowerBound(coords, hiVal + 1e-9) - 1;
      for (let i = Math.max(0, iL); i <= Math.min(len - 1, iR); i++) out[i] = 0;
      for (let i = Math.min(len - 1, iL - 1); i >= 0; i--) {
        const cur = coords[i] as number;
        const next = i + 1 < len ? (coords[i + 1] as number) : loVal;
        const seg = Math.min(next, loVal) - cur;
        const base = i + 1 < iL ? (out[i + 1] as number) : 0;
        out[i] = base + (hasArr[i] === run ? seg * tMult : seg);
      }
      for (let i = Math.max(0, iR + 1); i < len; i++) {
        const cur = coords[i] as number;
        const prev = i > 0 ? (coords[i - 1] as number) : hiVal;
        const seg = cur - Math.max(prev, hiVal);
        const base = i - 1 > iR ? (out[i - 1] as number) : 0;
        out[i] = base + (i > 0 && hasArr[i - 1] === run ? seg * tMult : seg);
      }
    };
    if (goalBorder) {
      fill1D(hDistX, xs, W, thX, goalBorder.x, goalBorder.x + goalBorder.width);
      fill1D(hDistY, ys, H, thY, goalBorder.y, goalBorder.y + goalBorder.height);
    } else {
      fill1D(hDistX, xs, W, thX, goal.x, goal.x);
      fill1D(hDistY, ys, H, thY, goal.y, goal.y);
    }

    let minLevel = H;
    let maxLevel = -1;
    let minUpright = W;
    let maxUpright = -1;

    let minGoalExtra = Number.POSITIVE_INFINITY;
    for (const [q, costs] of goals) {
      goalRun[q] = run;
      const base4 = q * 4;
      const c0 = costs[0] as number;
      const c1 = costs[1] as number;
      const c2 = costs[2] as number;
      const c3 = costs[3] as number;
      goalCost[base4] = c0;
      goalCost[base4 + 1] = c1;
      goalCost[base4 + 2] = c2;
      goalCost[base4 + 3] = c3;
      const qy = pToY[q] as number;
      const qx = pToX[q] as number;
      const minC = Math.min(c0, c1, c2, c3);
      if (goalBorder) {
        if (minC < minGoalExtra) minGoalExtra = minC;
      } else {
        const net = minC - ((hDistX[qx] as number) + (hDistY[qy] as number));
        if (net < minGoalExtra) minGoalExtra = net;
      }
      if (Number.isFinite(c0)) {
        levelDoor[qy] = 1;
        if (qy < minLevel) minLevel = qy;
        if (qy > maxLevel) maxLevel = qy;
      }
      if (Number.isFinite(c1)) {
        uprightDoor[qx] = 1;
        if (qx < minUpright) minUpright = qx;
        if (qx > maxUpright) maxUpright = qx;
      }
    }
    if (!Number.isFinite(minGoalExtra) || minGoalExtra < 0) minGoalExtra = 0;

    const reachEnd = ARROW_ROOM + 2;
    const endBox = (node: RouteNode): readonly [number, number, number, number] =>
      node.groupBorder
        ? [W, -1, H, -1]
        : [
            lowerBound(xs, node.station.x - reachEnd),
            lowerBound(xs, node.station.x + node.station.width + reachEnd + 1e-9) - 1,
            lowerBound(ys, node.station.y - reachEnd),
            lowerBound(ys, node.area.y + node.area.height + reachEnd + 1e-9) - 1,
          ];
    [this.#sEndX0, this.#sEndX1, this.#sEndY0, this.#sEndY1] = endBox(startNode);
    [this.#gEndX0, this.#gEndX1, this.#gEndY0, this.#gEndY1] = endBox(goalNode);
    this.#minLevel = minLevel;
    this.#maxLevel = maxLevel;
    this.#minUpright = minUpright;
    this.#maxUpright = maxUpright;
    this.#minGoalExtra = minGoalExtra;
  }

  #growHeap(): void {
    const nextCap = heapPool.cost.length * 2;
    const nc = new Float64Array(nextCap);
    nc.set(heapPool.cost);
    const ns = new Int32Array(nextCap);
    ns.set(heapPool.state);
    heapPool.cost = nc;
    heapPool.state = ns;
  }

  #seedStarts(
    starts: Doors,
    goalX: number,
    goalY: number,
    goalIsBorder: boolean,
    openTag: number,
    cutoff: number,
    maxTurns: number,
    minIx: number,
    maxIx: number,
    minIy: number,
    maxIy: number,
  ): number {
    const { pToX, pToY } = this.#grid;
    const best = this.#best;
    const cameFrom = this.#cameFrom;
    const stamp = this.#stamp;
    const levelDoor = this.#levelDoor;
    const uprightDoor = this.#uprightDoor;
    const hDistX = this.#hDistX;
    const hDistY = this.#hDistY;
    const minLevel = this.#minLevel;
    const maxLevel = this.#maxLevel;
    const minUpright = this.#minUpright;
    const maxUpright = this.#maxUpright;
    const minGoalExtra = this.#minGoalExtra;
    const b0 = BEND_COSTS[0];
    const b1 = BEND_COSTS[1];
    const limitTurns = maxTurns <= 3;
    let heapSize = 0;

    for (const [start, costs] of starts) {
      const sy = pToY[start] as number;
      const sx = pToX[start] as number;
      if (sx < minIx || sx > maxIx || sy < minIy || sy > maxIy) continue;
      const baseDist = (hDistX[sx] as number) + (hDistY[sy] as number) + minGoalExtra;
      for (let d = 0; d < 4; d++) {
        const cost = costs[d] as number;
        if (!Number.isFinite(cost)) continue;
        let h = baseDist;
        if (!goalIsBorder) {
          const more =
            d === RIGHT
              ? levelDoor[sy] === 1 && goalX >= sx
                ? 0
                : maxUpright >= sx
                  ? 1
                  : 2
              : d === LEFT
                ? levelDoor[sy] === 1 && goalX <= sx
                  ? 0
                  : minUpright <= sx
                    ? 1
                    : 2
                : d === DOWN
                  ? uprightDoor[sx] === 1 && goalY >= sy
                    ? 0
                    : maxLevel >= sy
                      ? 1
                      : 2
                  : uprightDoor[sx] === 1 && goalY <= sy
                    ? 0
                    : minLevel <= sy
                      ? 1
                      : 2;
          if (limitTurns && more > maxTurns) continue;
          if (more === 1) h += b0;
          else if (more === 2) h += b0 + b1;
        }
        const f = cost + h;
        if (f > cutoff) continue;
        const state = (start * 4 + d) * 4;
        best[state] = cost;
        cameFrom[state] = -1;
        stamp[state] = openTag;
        if (heapSize >= heapPool.cost.length) this.#growHeap();
        const hc = heapPool.cost;
        const hs = heapPool.state;
        let hi = heapSize++;
        while (hi > 0) {
          const par = (hi - 1) >> 1;
          const pc = hc[par] as number;
          if (pc <= f) break;
          hc[hi] = pc;
          hs[hi] = hs[par] as number;
          hi = par;
        }
        hc[hi] = f;
        hs[hi] = state;
      }
    }
    return heapSize;
  }

  #laneCrowd(isUp: 0 | 1, stretch: number, run: number): number {
    const lane = isUp === 0 ? this.#grid.level : this.#grid.upright;
    const fcRun = isUp === 0 ? this.#friendCrowdRun0 : this.#friendCrowdRun1;
    if (fcRun[stretch] !== run) {
      return lane.unrelCrowdDirty[stretch] === 0
        ? (lane.unrelCrowd[stretch] as number)
        : this.#computeUnrelCrowd(lane, isUp, stretch);
    }
    const cRun = this.#crowdRun[isUp];
    return cRun[stretch] === run
      ? (this.#crowd[isUp][stretch] as number)
      : this.#crowding(lane, isUp, stretch);
  }

  #friendlyStraightCross(p: number, nd: number, isUp: 0 | 1, run: number): number {
    const scKey = (p << 1) | isUp;
    if (this.#straightCrossRun[scKey] === run) {
      return this.#straightCrossVal[scKey] as number;
    }
    let crossCnt = 0;
    const vList = this.#grid.vertexRoutes[p];
    if (vList) {
      const friend = this.#friend;
      for (let m = 0; m < vList.length; m++) {
        const other = vList[m] as number;
        const shared = friend[other >> 4];
        if (shared === 2) continue;
        const otherBack = (((other >> 2) & 3) + 2) & 3;
        const otherOn = other & 3;
        if (nd !== otherBack && nd !== otherOn && otherOn === ((otherBack + 2) & 3)) {
          crossCnt += shared !== 0 ? this.#sharedCrossShare : 1;
        }
      }
    }
    this.#straightCrossRun[scKey] = run;
    this.#straightCrossVal[scKey] = crossCnt;
    return crossCnt;
  }

  #extractPath(state: number, cost: number): number[] {
    const cameFrom = this.#cameFrom;
    const path: number[] = [];
    for (let s = state; s !== -1; s = cameFrom[s] as number) path.push(s >> 4);
    this.lastOptimalCost = cost;
    return path.reverse();
  }

  #endTurnExtra(
    eFrom: number,
    eTo: number,
    ix: number,
    iy: number,
    revD: number,
    nd: number,
  ): number {
    const x = this.#grid.xs[ix] as number;
    const y = this.#grid.ys[iy] as number;
    let extra = 0;
    if (this.#turnsAtEnd(eTo, x, y, nd)) extra += SHORT_END;
    if (this.#turnsAtEnd(eFrom, x, y, revD)) extra += SHORT_END;
    return extra;
  }

  /** The corners of unrelated rails at crossing `p` that a turn from heading `d` to `nd` stands against. */
  #clashesAt(p: number, d: number, nd: number): number {
    const list = this.#grid.vertexRoutes[p];
    if (!list) return 0;
    const friend = this.#friend;
    const back = (d + 2) & 3;
    let count = 0;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      if (
        friend[other >> 4] === 0 &&
        cornersClash(back, nd, (((other >> 2) & 3) + 2) & 3, other & 3)
      ) {
        count++;
      }
    }
    return count;
  }

  #vertexCrossCnt(
    state: number,
    p: number,
    d: number,
    nd: number,
    isUp: 0 | 1,
    vMask: number,
    revDBit: number,
    run: number,
    maxCount: number,
  ): number {
    if ((vMask & revDBit) !== 0) {
      return this.#crossingsAt(state, p, d, nd, maxCount);
    }
    if (nd !== d) return 0;
    if (this.#friendVertexRun[p] !== run) {
      return isUp === 0
        ? (this.#grid.vertexStraightV[p] as number)
        : (this.#grid.vertexStraightH[p] as number);
    }
    return (vMask & (1 << ((d + 1) & 3))) !== 0 ? this.#friendlyStraightCross(p, nd, isUp, run) : 0;
  }

  #findPrepared(
    edge: RouteEdge,
    run: number,
    starts: Doors,
    goals: Doors,
    startX: number,
    startY: number,
    goal: { x: number; y: number },
    goalX: number,
    goalY: number,
    maxCost: number,
    outMask: Uint32Array | undefined,
    maskOff: number,
    tilesW: number,
    maxTurns = 255,
    searchBox?: readonly [number, number, number, number],
  ): number[] | undefined {
    const grid = this.#grid;
    const { W, H, vertexUse, vertexDirs, pToX, pToY } = grid;
    const startNode = this.#nodes[edge.from] as RouteNode;
    const goalNode = this.#nodes[edge.to] as RouteNode;
    const goalIsBorder = Boolean(goalNode.groupBorder);
    const startIsBorder = Boolean(startNode.groupBorder);

    this.#setupGoalsAndBounds(edge, run, goals, goal);

    const best = this.#best;
    const cameFrom = this.#cameFrom;
    const stamp = this.#stamp;
    const openTag = run * 2;
    const closedTag = openTag + 1;
    const goalRun = this.#goalRun;
    const goalCost = this.#goalCost;
    const homeRun = this.#homeRun;
    const levelDoor = this.#levelDoor;
    const uprightDoor = this.#uprightDoor;
    const hDistX = this.#hDistX;
    const hDistY = this.#hDistY;
    const minLevel = this.#minLevel;
    const maxLevel = this.#maxLevel;
    const minUpright = this.#minUpright;
    const maxUpright = this.#maxUpright;
    const minGoalExtra = this.#minGoalExtra;
    const sEndX0 = this.#sEndX0;
    const sEndX1 = this.#sEndX1;
    const sEndY0 = this.#sEndY0;
    const sEndY1 = this.#sEndY1;
    const gEndX0 = this.#gEndX0;
    const gEndX1 = this.#gEndX1;
    const gEndY0 = this.#gEndY0;
    const gEndY1 = this.#gEndY1;

    const b0 = BEND_COSTS[0];
    const b1 = BEND_COSTS[1];
    const b2 = BEND_COSTS[2];
    const bendRem0 = BEND_REM;
    let cutoff = maxCost;

    const lvlBlock = grid.level.block;
    const lvlDoorArr = grid.level.door;
    const lvlZone = grid.level.zone;
    const lvlPlain = grid.level.plainBase;
    const lvlFull = grid.level.fullBase;
    const lvlNearUse = grid.level.nearUse;
    const lvlTrunkRun = this.#trunkRun0;
    const upBlock = grid.upright.block;
    const upDoorArr = grid.upright.door;
    const upZone = grid.upright.zone;
    const upPlain = grid.upright.plainBase;
    const upFull = grid.upright.fullBase;
    const upNearUse = grid.upright.nearUse;
    const upTrunkRun = this.#trunkRun1;
    const hasTrunk = this.#hasTrunkSibs && this.#trunkMult < 1;
    const tMult = this.#trunkMult;

    const startNotMountedY = startNode.mountedAxis !== 'y';
    const goalNotMountedY = goalNode.mountedAxis !== 'y';
    const startNotMountedX = startNode.mountedAxis !== 'x';
    const goalNotMountedX = goalNode.mountedAxis !== 'x';
    const contained = edge.contained === true;
    const eFrom = edge.from;
    const eTo = edge.to;
    const minIx = searchBox ? searchBox[0] : 0;
    const maxIx = searchBox ? searchBox[1] : W - 1;
    const minIy = searchBox ? searchBox[2] : 0;
    const maxIy = searchBox ? searchBox[3] : H - 1;
    const limitTurns = maxTurns <= 3;

    let heapSize = this.#seedStarts(
      starts,
      goalX,
      goalY,
      goalIsBorder,
      openTag,
      cutoff,
      maxTurns,
      minIx,
      maxIx,
      minIy,
      maxIy,
    );
    let heapCost = heapPool.cost;
    let heapState = heapPool.state;
    let heapCap = heapCost.length;

    while (heapSize > 0) {
      if ((heapCost[0] as number) > cutoff) break;
      const state = heapState[0] as number;
      const last = --heapSize;
      if (last > 0) {
        const lc = heapCost[last] as number;
        const ls = heapState[last] as number;
        let i = 0;
        for (;;) {
          let ch = (i << 1) + 1;
          if (ch >= last) break;
          if (ch + 1 < last && (heapCost[ch + 1] as number) < (heapCost[ch] as number)) ch++;
          const cc = heapCost[ch] as number;
          if (cc >= lc) break;
          heapCost[i] = cc;
          heapState[i] = heapState[ch] as number;
          i = ch;
        }
        heapCost[i] = lc;
        heapState[i] = ls;
      }

      if (stamp[state] === closedTag) continue;
      stamp[state] = closedTag;

      const p = state >> 4;
      const iy = pToY[p] as number;
      const ix = pToX[p] as number;
      if (outMask !== undefined) {
        const ti = (iy >> 2) * tilesW + (ix >> 2);
        const wi = maskOff + (ti >> 5);
        outMask[wi] = (outMask[wi] as number) | (1 << (ti & 31));
      }

      const d = (state >> 2) & 3;
      const turns = state & 3;
      const cost = best[state] as number;
      const leaving = turns === 0 && cameFrom[state] === -1;
      if (!leaving && goalRun[p] === run && Number.isFinite(goalCost[p * 4 + d] as number)) {
        return this.#extractPath(state, cost);
      }

      const revD = (d + 2) & 3;
      const rowIsCenter = (iy === startY && startNotMountedY) || (iy === goalY && goalNotMountedY);
      const colIsCenter = (ix === startX && startNotMountedX) || (ix === goalX && goalNotMountedX);
      const vMask = !leaving && vertexUse[p] !== 0 ? (vertexDirs[p] as number) : 0;
      const revDBit = 1 << revD;
      const isNearEnd =
        (ix >= sEndX0 && ix <= sEndX1 && iy >= sEndY0 && iy <= sEndY1) ||
        (ix >= gEndX0 && ix <= gEndX1 && iy >= gEndY0 && iy <= gEndY1);

      for (let nd = 0; nd < 4; nd++) {
        if (nd === revD || (leaving && nd !== d)) continue;
        let nx = ix;
        let ny = iy;
        let q: number;
        let stretch: number;
        let step: number;
        let hasCrowd: boolean;
        const isUp: 0 | 1 = (nd & 1) as 0 | 1;
        if (isUp === 0) {
          if (nd === RIGHT) {
            if (ix >= maxIx) continue;
            nx = ix + 1;
            q = p + 1;
            stretch = p;
          } else {
            if (ix <= minIx) continue;
            nx = ix - 1;
            q = p - 1;
            stretch = p - 1;
          }
          const blocker = lvlBlock[stretch] as number;
          if (blocker === -2) continue;
          if (
            blocker >= 0 &&
            ((blocker !== eFrom && blocker !== eTo) || lvlDoorArr[stretch] === 0)
          ) {
            continue;
          }
          step = (rowIsCenter ? lvlPlain[stretch] : lvlFull[stretch]) as number;
          const zone = lvlZone[stretch] as number;
          if (zone >= 0 ? homeRun[zone] !== run : contained) step *= THROUGH;
          if (hasTrunk && lvlTrunkRun[stretch] === run) step *= tMult;
          hasCrowd = lvlNearUse[stretch] !== 0;
        } else {
          if (nd === DOWN) {
            if (iy >= maxIy) continue;
            ny = iy + 1;
            q = p + W;
            stretch = p;
          } else {
            if (iy <= minIy) continue;
            ny = iy - 1;
            q = p - W;
            stretch = p - W;
          }
          const blocker = upBlock[stretch] as number;
          if (blocker === -2) continue;
          if (
            blocker >= 0 &&
            ((blocker !== eFrom && blocker !== eTo) || upDoorArr[stretch] === 0)
          ) {
            continue;
          }
          step = (colIsCenter ? upPlain[stretch] : upFull[stretch]) as number;
          const zone = upZone[stretch] as number;
          if (zone >= 0 ? homeRun[zone] !== run : contained) step *= THROUGH;
          if (hasTrunk && upTrunkRun[stretch] === run) step *= tMult;
          hasCrowd = upNearUse[stretch] !== 0;
        }

        let bendExtra = 0;
        let nextTurns = turns;
        if (nd !== d) {
          if (limitTurns && turns >= maxTurns) continue;
          bendExtra = turns === 0 ? b0 : turns === 1 ? b1 : b2;
          nextTurns = limitTurns ? turns + 1 : turns < 2 ? turns + 1 : 2;
          if (isNearEnd) bendExtra += this.#endTurnExtra(eFrom, eTo, ix, iy, revD, nd);
        }
        let endExtra = 0;
        let isGoalHit = false;
        if (goalRun[q] === run) {
          const arrival = goalCost[q * 4 + nd] as number;
          if (Number.isFinite(arrival)) {
            endExtra = arrival + (!goalIsBorder && nd === UP ? OWN_LABELS : 0);
            isGoalHit = true;
          }
        }
        if (leaving && !startIsBorder && nd === DOWN) endExtra += OWN_LABELS;

        let total = cost + (step + bendExtra + endExtra);
        if (total > cutoff) continue;

        const rawD = (hDistX[nx] as number) + (hDistY[ny] as number);
        if (!isGoalHit && total + rawD + minGoalExtra > cutoff) continue;

        const next = (q << 4) | (nd << 2) | nextTurns;
        let bestCap =
          (stamp[next] as number) >= openTag ? (best[next] as number) : Number.POSITIVE_INFINITY;
        if (bestCap <= total) continue;

        if (nextTurns > 0) {
          const f0 = next - nextTurns;
          if ((stamp[f0] as number) >= openTag && cameFrom[f0] !== -1) {
            const c0 = best[f0] as number;
            if (c0 < bestCap) bestCap = c0;
          }
          if (nextTurns >= 2 && (stamp[f0 + 1] as number) >= openTag) {
            const c1 = best[f0 + 1] as number;
            if (c1 < bestCap) bestCap = c1;
          }
          if (nextTurns === 3 && (stamp[f0 + 2] as number) >= openTag) {
            const c2 = best[f0 + 2] as number;
            if (c2 < bestCap) bestCap = c2;
          }
          if (bestCap <= total) continue;
        }

        let bendRem = 0;
        if (!goalIsBorder && !isGoalHit) {
          let more: number;
          if (nd === RIGHT)
            more = levelDoor[ny] === 1 && goalX >= nx ? 0 : maxUpright >= nx ? 1 : 2;
          else if (nd === LEFT)
            more = levelDoor[ny] === 1 && goalX <= nx ? 0 : minUpright <= nx ? 1 : 2;
          else if (nd === DOWN)
            more = uprightDoor[nx] === 1 && goalY >= ny ? 0 : maxLevel >= ny ? 1 : 2;
          else more = uprightDoor[nx] === 1 && goalY <= ny ? 0 : minLevel <= ny ? 1 : 2;
          if (limitTurns && nextTurns + more > maxTurns) continue;
          if (more !== 0) bendRem = bendRem0[(more << 2) | nextTurns] as number;
        }
        const h = isGoalHit ? 0 : rawD + minGoalExtra + bendRem;
        if (total + h > cutoff) continue;

        if (hasCrowd) {
          step *= 1 + this.#laneCrowd(isUp, stretch, run);
          total = cost + (step + bendExtra + endExtra);
          if (total >= bestCap || total + h > cutoff) continue;
        }
        step += bendExtra;

        if (vMask !== 0) {
          const maxAllowed = Math.min(cutoff - h, bestCap);
          let crossCnt = this.#vertexCrossCnt(
            state,
            p,
            d,
            nd,
            isUp,
            vMask,
            revDBit,
            run,
            (maxAllowed - total) / CROSS + 1e-9,
          );
          if (nd !== d) crossCnt += CLASH * this.#clashesAt(p, d, nd);
          if (crossCnt > 0) {
            step += CROSS * crossCnt;
            total = cost + (step + endExtra);
            if (total >= bestCap || total + h > cutoff) continue;
          }
        }
        total = cost + (step + endExtra);
        if (isGoalHit && total + 1e-6 < cutoff) cutoff = total + 1e-6;

        const f = total + h;
        stamp[next] = openTag;
        best[next] = total;
        cameFrom[next] = state;

        if (heapSize >= heapCap) {
          this.#growHeap();
          heapCost = heapPool.cost;
          heapState = heapPool.state;
          heapCap = heapCost.length;
        }
        let hi = heapSize++;
        while (hi > 0) {
          const par = (hi - 1) >> 1;
          const pc = heapCost[par] as number;
          if (pc <= f) break;
          heapCost[hi] = pc;
          heapState[hi] = heapState[par] as number;
          hi = par;
        }
        heapCost[hi] = f;
        heapState[hi] = next;
      }
    }

    this.lastOptimalCost = Number.POSITIVE_INFINITY;
    return undefined;
  }
}
