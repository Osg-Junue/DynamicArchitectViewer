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

/**
 * Arrays reused from one search to the next, so that a search allocates nothing; they only grow
 * (`ensurePool`). One search runs at a time: a search started inside another would overwrite them.
 *
 * How an entry is known to belong to the search under way:
 * - `poolBest`, `poolCameFrom`: where `poolStamp` holds the tag of this search (`nextStampTag`,
 *   steps of 4 so that 2 more tags fit; all cleared before the byte would overflow).
 * - The arrays read through a `...Run` array (crowding, friends, trunks, goals, straight crossings):
 *   where that array holds the number of this run (`nextGlobalRun`, once per edge searched). Growth
 *   fills them with 0, which no run has. An array added to these must also be cleared in
 *   `nextGlobalRun`, where the counter starts again.
 * - `poolHomeMult`, the door rows and the 1D distances: filled again for every search.
 * - `poolStraightCrossVal` is a Float32Array, and a value is read back from it on the first call
 *   as on later ones, so that a crossing share a float cannot hold does not make the first call of a
 *   run differ from the others.
 * - `heapCostPool[0]` is a sentinel (-Infinity) that `growHeapPool` keeps.
 * - `vCross*` and `sc*`: what the crossing check and `#setupGoalsAndBounds` give back, read right
 *   after the call.
 */
let poolRun = 0;
let poolStampTag = 0;
let poolStates = 0;
let poolBest = new Float64Array(0);
let poolCameFrom = new Int32Array(0);
let poolStamp = new Uint8Array(0);
let poolSize = 0;
let poolStraightCrossVal = new Float32Array(0);
let poolStraightCrossRun = new Uint32Array(0);
let poolFriendCrowdRun0 = new Uint32Array(0);
let poolFriendCrowdRun1 = new Uint32Array(0);
let poolFriendVertexRun = new Uint32Array(0);
let poolTrunkRun0 = new Uint32Array(0);
let poolTrunkRun1 = new Uint32Array(0);
let poolCrowd0 = new Float64Array(0);
let poolCrowd1 = new Float64Array(0);
let poolCrowdRun0 = new Uint32Array(0);
let poolCrowdRun1 = new Uint32Array(0);
let poolGoalRun = new Uint32Array(0);
let poolGoalCost = new Float64Array(0);
let poolZones = 0;
let poolHomeMult = new Float64Array(0);
let poolW = 0;
let poolUprightDoor = new Uint8Array(0);
let poolHDistX = new Float64Array(0);
let poolTrunkHasX = new Uint32Array(0);
let poolH = 0;
let poolLevelDoor = new Uint8Array(0);
let poolHDistY = new Float64Array(0);
let poolTrunkHasY = new Uint32Array(0);
let heapCostPool = new Float64Array(32768);
heapCostPool[0] = Number.NEGATIVE_INFINITY;
let heapStatePool = new Int32Array(32768);
let vCrossL = 0;
let vCrossR = 0;
let scMinLevel = 0;
let scMaxLevel = -1;
let scMinUpright = 0;
let scMaxUpright = -1;
let scMinGoalExtra = 0.5;
let scSEndX0 = 0;
let scSEndX1 = -1;
let scSEndY0 = 0;
let scSEndY1 = -1;
let scGEndX0 = 0;
let scGEndX1 = -1;
let scGEndY0 = 0;
let scGEndY1 = -1;

// Each size is set after its arrays: an allocation that throws leaves the pool as it was.
function ensurePool(states: number, size: number, zones: number, W: number, H: number): void {
  if (states > poolStates) {
    poolBest = new Float64Array(states);
    poolCameFrom = new Int32Array(states);
    poolStamp = new Uint8Array(states);
    poolStates = states;
  }
  if (size > poolSize) {
    poolStraightCrossVal = new Float32Array(size * 2);
    poolStraightCrossRun = new Uint32Array(size * 2);
    poolFriendCrowdRun0 = new Uint32Array(size);
    poolFriendCrowdRun1 = new Uint32Array(size);
    poolFriendVertexRun = new Uint32Array(size);
    poolTrunkRun0 = new Uint32Array(size);
    poolTrunkRun1 = new Uint32Array(size);
    poolCrowd0 = new Float64Array(size);
    poolCrowd1 = new Float64Array(size);
    poolCrowdRun0 = new Uint32Array(size);
    poolCrowdRun1 = new Uint32Array(size);
    poolGoalRun = new Uint32Array(size);
    poolGoalCost = new Float64Array(size * 4);
    poolSize = size;
  }
  if (zones + 1 > poolZones) {
    poolHomeMult = new Float64Array(zones + 1);
    poolZones = zones + 1;
  }
  if (W > poolW) {
    poolUprightDoor = new Uint8Array(W);
    poolHDistX = new Float64Array(W);
    poolTrunkHasX = new Uint32Array(W);
    poolW = W;
  }
  if (H > poolH) {
    poolLevelDoor = new Uint8Array(H);
    poolHDistY = new Float64Array(H);
    poolTrunkHasY = new Uint32Array(H);
    poolH = H;
  }
}

function nextGlobalRun(): number {
  if (poolRun >= 0xfffffff0) {
    poolStraightCrossRun.fill(0);
    poolFriendCrowdRun0.fill(0);
    poolFriendCrowdRun1.fill(0);
    poolFriendVertexRun.fill(0);
    poolTrunkRun0.fill(0);
    poolTrunkRun1.fill(0);
    poolTrunkHasX.fill(0);
    poolTrunkHasY.fill(0);
    poolCrowdRun0.fill(0);
    poolCrowdRun1.fill(0);
    poolGoalRun.fill(0);
    poolRun = 0;
  }
  return ++poolRun;
}

function nextStampTag(): number {
  if (poolStampTag >= 252) {
    poolStamp.fill(0);
    poolStampTag = 0;
  }
  poolStampTag += 4;
  return poolStampTag;
}

function growHeapPool(): void {
  const nextCap = heapCostPool.length * 2;
  const nc = new Float64Array(nextCap);
  nc.set(heapCostPool);
  const ns = new Int32Array(nextCap);
  ns.set(heapStatePool);
  heapCostPool = nc;
  heapStatePool = ns;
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
  #hasTrunkSibs = false;
  #trunkMult = DEFAULT_TRUNK_MULT;
  #sharedCrossShare = SHARED_STATION_CROSS;
  #searchBox: readonly [number, number, number, number] | undefined = undefined;
  readonly #adjEdges: number[][];
  readonly #edgePaths: Array<readonly number[] | undefined>;
  #run = 0;
  readonly #friend: Uint8Array;
  readonly #sideUse: Uint8Array;
  readonly #sideInUse: Uint8Array;
  readonly #sideOutUse: Uint8Array;
  /** Per-(node*2 + incoming) door cache invalidated lazily when that node's side-load signature changes. */
  readonly #doorCache: Array<Doors | undefined>;
  readonly #doorSig: Float64Array;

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
    const adjEdges: number[][] = Array.from({ length: nodes.length }, () => []);
    for (let i = 0; i < edgeEnds.length; i++) {
      const ends = edgeEnds[i] as readonly [number, number];
      adjEdges[ends[0]]?.push(i);
      if (ends[1] !== ends[0]) adjEdges[ends[1]]?.push(i);
    }
    this.#adjEdges = adjEdges;
    this.#edgePaths = new Array(edgeEnds.length);
    this.#friend = new Uint8Array(edgeEnds.length);
    this.#sideUse = new Uint8Array(nodes.length * 4);
    this.#sideInUse = new Uint8Array(nodes.length * 4);
    this.#sideOutUse = new Uint8Array(nodes.length * 4);
    this.#doorCache = new Array(nodes.length * 2);
    this.#doorSig = new Float64Array(nodes.length * 2).fill(-1);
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
    const { W, pToX, pToY, nearRow, nearCol } = this.#grid;
    const near = which === 0 ? nearRow : nearCol;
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
      if (!list) {
        for (let i = 0; i < oList.length; i++) {
          if (friend[oList[i] as number] === 0) unrelated++;
        }
        return;
      }
      for (let i = 0; i < oList.length; i++) {
        const idx = oList[i] as number;
        if ((!checkFriends || friend[idx] === 0) && !list.includes(idx)) unrelated++;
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
    const cRun = which === 0 ? poolCrowdRun0 : poolCrowdRun1;
    const cVal = which === 0 ? poolCrowd0 : poolCrowd1;
    if (cRun[stretch] === this.#run) return cVal[stretch] as number;
    const cost = this.#calcCrowd(lane, which, stretch, true);
    cRun[stretch] = this.#run;
    cVal[stretch] = cost;
    return cost;
  }

  #crossingsAt(state: number, p: number, d: number, nd: number, maxCount: number): number {
    const vertexRoutes = this.#grid.vertexRoutes;
    const list = vertexRoutes[p];
    if (!list) {
      vCrossL = 0;
      vCrossR = 0;
      return 0;
    }
    const friend = this.#friend;
    const cameFrom = poolCameFrom;
    const back = (d + 2) & 3;
    const splitBoth = nd < 0;
    const straightNd = nd === d;
    const ndSide = splitBoth ? 0 : (SIDE_OF[(nd << 2) | d] as number);
    let count = 0;
    let cL = 0;
    let cR = 0;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      const route = other >> 4;
      const shared = friend[route];
      if (shared === 2) continue;
      const otherBack = (((other >> 2) & 3) + 2) & 3;
      const otherOn = other & 3;
      if (!splitBoth && (nd === otherBack || nd === otherOn)) continue;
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
      let joinDiff = 9;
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
          joinDiff =
            (SIDE_OF[(cameArm << 2) | forward] as number) -
            (SIDE_OF[(otherFrom << 2) | forward] as number);
          break;
        }
        forward = into;
        walk = cameFrom[walk] as number;
      }
      if (joinDiff !== 9) {
        const w = shared !== 0 ? this.#sharedCrossShare : 1;
        if (splitBoth) {
          if (joinDiff >= 0) cL += w;
          if (joinDiff <= 0) cR += w;
        } else if (
          (joinDiff > 0 ? 1 : joinDiff < 0 ? -1 : 0) !== (parting > 0 ? 1 : parting < 0 ? -1 : 0)
        ) {
          count += w;
          if (count > maxCount) return count;
        }
      }
    }
    if (splitBoth) {
      vCrossL = cL;
      vCrossR = cR;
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
    const homeMult = poolHomeMult;
    homeMult.fill(THROUGH, 0, poolZones);
    if (edge.contained !== true) homeMult[0] = 1;
    for (const zone of edge.home) if (zone + 1 < homeMult.length) homeMult[zone + 1] = 1;

    // Mark stretches & vertices touched by friendly edges (sharing eFrom or eTo) so the other
    // ~97% of the grid reads O(1) precomputed `unrelCrowd` and `vertexStraightH/V` directly,
    // and mark stretches occupied by trunk-compatible siblings (`friend === 3`) for admissible
    // trunk-sharing attraction.
    const { W, pToX, pToY, nearRow, nearCol } = this.#grid;
    const fc0 = poolFriendCrowdRun0;
    const fc1 = poolFriendCrowdRun1;
    const fv = poolFriendVertexRun;
    const tr0 = poolTrunkRun0;
    const tr1 = poolTrunkRun1;
    const thX = poolTrunkHasX;
    const thY = poolTrunkHasY;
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

    const homeMult = poolHomeMult;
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
      const zoneMult = homeMult[(lane.zone[stretch] as number) + 1] as number;
      const onEndpointCenterline = level
        ? (iy === startY && startNode.mountedAxis !== 'y') ||
          (iy === goalY && goalNode.mountedAxis !== 'y')
        : (ix === startX && startNode.mountedAxis !== 'x') ||
          (ix === goalX && goalNode.mountedAxis !== 'x');
      const alongBorder = lane.border[stretch] === 1 && !onEndpointCenterline;
      const trunkMult =
        this.#hasTrunkSibs && (level ? poolTrunkRun0 : poolTrunkRun1)[stretch] === run
          ? this.#trunkMult
          : 1;
      let step =
        length *
        zoneMult *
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
        // Deliberate difference from A*: #evalPathPrepared applies SHORT_END on any turn near an
        // endpoint, whereas A* leaves `endBox` empty for group borders (skipping `#endTurnExtra`).
        // Left unaligned on purpose: aligning moved rails on 5 of 745 test diagrams with no gain
        // and one slight regression (shared crossings 0 -> 1).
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
    const goalRun = poolGoalRun;
    const goalCost = poolGoalCost;
    const levelDoor = poolLevelDoor;
    const uprightDoor = poolUprightDoor;
    const hDistX = poolHDistX;
    const hDistY = poolHDistY;
    levelDoor.fill(0, 0, H);
    uprightDoor.fill(0, 0, W);

    // Compute exact admissible 1D distances BEFORE scanning goal ports so off-center port
    // `minGoalExtra` uses the same weighted 1D metric (exact triangle inequality).
    const hasTrunk = this.#hasTrunkSibs && this.#trunkMult < 1;
    const tMult = this.#trunkMult;
    const thX = poolTrunkHasX;
    const thY = poolTrunkHasY;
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
    [scSEndX0, scSEndX1, scSEndY0, scSEndY1] = endBox(startNode);
    [scGEndX0, scGEndX1, scGEndY0, scGEndY1] = endBox(goalNode);
    scMinLevel = minLevel;
    scMaxLevel = maxLevel;
    scMinUpright = minUpright;
    scMaxUpright = maxUpright;
    scMinGoalExtra = minGoalExtra;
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
    const best = poolBest;
    const cameFrom = poolCameFrom;
    const stamp = poolStamp;
    const levelDoor = poolLevelDoor;
    const uprightDoor = poolUprightDoor;
    const hDistX = poolHDistX;
    const hDistY = poolHDistY;
    const minLevel = scMinLevel;
    const maxLevel = scMaxLevel;
    const minUpright = scMinUpright;
    const maxUpright = scMaxUpright;
    const minGoalExtra = scMinGoalExtra;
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
        if (heapSize + 1 >= heapCostPool.length) growHeapPool();
        const hc = heapCostPool;
        const hs = heapStatePool;
        let hi = ++heapSize;
        let par = hi >> 1;
        let pc = hc[par] as number;
        while (pc > f) {
          hc[hi] = pc;
          hs[hi] = hs[par] as number;
          hi = par;
          par = hi >> 1;
          pc = hc[par] as number;
        }
        hc[hi] = f;
        hs[hi] = state;
      }
    }
    return heapSize;
  }

  #laneCrowd(isUp: 0 | 1, stretch: number, run: number): number {
    const lane = isUp === 0 ? this.#grid.level : this.#grid.upright;
    const fcRun = isUp === 0 ? poolFriendCrowdRun0 : poolFriendCrowdRun1;
    if (fcRun[stretch] !== run) {
      return lane.unrelCrowdDirty[stretch] === 0
        ? (lane.unrelCrowd[stretch] as number)
        : this.#computeUnrelCrowd(lane, isUp, stretch);
    }
    const cRun = isUp === 0 ? poolCrowdRun0 : poolCrowdRun1;
    return cRun[stretch] === run
      ? ((isUp === 0 ? poolCrowd0 : poolCrowd1)[stretch] as number)
      : this.#crowding(lane, isUp, stretch);
  }

  #friendlyStraightCross(p: number, nd: number, isUp: 0 | 1, run: number): number {
    const scKey = (p << 1) | isUp;
    if (poolStraightCrossRun[scKey] === run) {
      return poolStraightCrossVal[scKey] as number;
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
    poolStraightCrossRun[scKey] = run;
    poolStraightCrossVal[scKey] = crossCnt;
    return poolStraightCrossVal[scKey] as number;
  }

  #extractPath(state: number, cost: number): number[] {
    const cameFrom = poolCameFrom;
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
    const { W, vertexUse, pToX, pToY } = grid;
    const startNode = this.#nodes[edge.from] as RouteNode;
    const goalNode = this.#nodes[edge.to] as RouteNode;
    const goalIsBorder = Boolean(goalNode.groupBorder);
    const startIsBorder = Boolean(startNode.groupBorder);

    this.#setupGoalsAndBounds(edge, run, goals, goal);

    const best = poolBest;
    const cameFrom = poolCameFrom;
    const stamp = poolStamp;
    const startOpenTag = nextStampTag();
    const openTag = startOpenTag + 2;
    const goalRun = poolGoalRun;
    const homeMult = poolHomeMult;
    const levelDoor = poolLevelDoor;
    const uprightDoor = poolUprightDoor;
    const hDistX = poolHDistX;
    const hDistY = poolHDistY;
    const minLevel = scMinLevel;
    const maxLevel = scMaxLevel;
    const minUpright = scMinUpright;
    const maxUpright = scMaxUpright;
    const minGoalExtra = scMinGoalExtra;
    const bendRem0 = BEND_REM;
    let cutoff = maxCost;

    const lvlBlock = grid.level.block;
    const lvlZone = grid.level.zone;
    const lvlPlain = grid.level.plainBase;
    const lvlFull = grid.level.fullBase;
    const lvlNearUse = grid.level.nearUse;
    const upBlock = grid.upright.block;
    const upZone = grid.upright.zone;
    const upPlain = grid.upright.plainBase;
    const upFull = grid.upright.fullBase;
    const upNearUse = grid.upright.nearUse;
    const hasTrunk = this.#hasTrunkSibs && this.#trunkMult < 1;
    const tMult = this.#trunkMult;

    const cStartY = startNode.mountedAxis !== 'y' ? startY : -1;
    const cGoalY = goalNode.mountedAxis !== 'y' ? goalY : -1;
    const cStartX = startNode.mountedAxis !== 'x' ? startX : -1;
    const cGoalX = goalNode.mountedAxis !== 'x' ? goalX : -1;
    const eFrom = edge.from;
    const eTo = edge.to;
    const minIx = searchBox ? searchBox[0] : 0;
    const maxIx = searchBox ? searchBox[1] : W - 1;
    const minIy = searchBox ? searchBox[2] : 0;
    const maxIy = searchBox ? searchBox[3] : grid.H - 1;
    const limitTurns = maxTurns <= 3;

    let heapSize = this.#seedStarts(
      starts,
      goalX,
      goalY,
      goalIsBorder,
      startOpenTag,
      cutoff,
      maxTurns,
      minIx,
      maxIx,
      minIy,
      maxIy,
    );
    let heapCost = heapCostPool;
    let heapState = heapStatePool;
    let heapCap = heapCost.length;

    while (heapSize > 0) {
      if ((heapCost[1] as number) > cutoff) break;
      const state = heapState[1] as number;
      const last = heapSize--;
      if (last > 1) {
        const lc = heapCost[last] as number;
        const ls = heapState[last] as number;
        heapCost[last] = Number.POSITIVE_INFINITY;
        let i = 1;
        const half = heapSize >> 1;
        while (i <= half) {
          const l = i << 1;
          const ch = l + Number((heapCost[l + 1] as number) < (heapCost[l] as number));
          const cc = heapCost[ch] as number;
          if (cc >= lc) break;
          heapCost[i] = cc;
          heapState[i] = heapState[ch] as number;
          i = ch;
        }
        heapCost[i] = lc;
        heapState[i] = ls;
      }

      const st = stamp[state] as number;
      if ((st & 1) !== 0) continue;
      stamp[state] = st + 1;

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
      const leaving = st === startOpenTag;
      if (
        !leaving &&
        (goalIsBorder || ((d & 1) === 0 ? ix === goalX : iy === goalY)) &&
        goalRun[p] === run &&
        Number.isFinite(poolGoalCost[p * 4 + d] as number)
      ) {
        return this.#extractPath(state, cost);
      }

      const revD = (d + 2) & 3;
      const rowIsCenter = iy === cStartY || iy === cGoalY;
      const colIsCenter = ix === cStartX || ix === cGoalX;
      const vUse = !leaving ? (vertexUse[p] as number) : 0;
      let splitDone = false;
      const isNearEnd =
        (ix >= scSEndX0 && ix <= scSEndX1 && iy >= scSEndY0 && iy <= scSEndY1) ||
        (ix >= scGEndX0 && ix <= scGEndX1 && iy >= scGEndY0 && iy <= scGEndY1);

      const ndEnd = leaving ? d + 1 : 4;
      for (let nd = leaving ? d : 0; nd < ndEnd; nd++) {
        if (nd === revD) continue;
        let nx = ix;
        let ny = iy;
        let q: number;
        let stretch: number;
        let step: number;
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
          if (blocker !== -1) {
            if (
              blocker === -2 ||
              (blocker !== eFrom && blocker !== eTo) ||
              grid.level.door[stretch] === 0
            ) {
              continue;
            }
          }
          step =
            ((rowIsCenter ? lvlPlain[stretch] : lvlFull[stretch]) as number) *
            (homeMult[(lvlZone[stretch] as number) + 1] as number);
          if (hasTrunk && poolTrunkRun0[stretch] === run) step *= tMult;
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
          if (blocker !== -1) {
            if (
              blocker === -2 ||
              (blocker !== eFrom && blocker !== eTo) ||
              grid.upright.door[stretch] === 0
            ) {
              continue;
            }
          }
          step =
            ((colIsCenter ? upPlain[stretch] : upFull[stretch]) as number) *
            (homeMult[(upZone[stretch] as number) + 1] as number);
          if (hasTrunk && poolTrunkRun1[stretch] === run) step *= tMult;
        }

        let bendExtra = 0;
        let nextTurns = turns;
        if (nd !== d) {
          if (limitTurns && turns >= maxTurns) continue;
          // BEND_COSTS written out: change both together
          bendExtra = turns === 0 ? 40 : turns === 1 ? 52 : 115;
          nextTurns = limitTurns ? turns + 1 : turns < 2 ? turns + 1 : 2;
          if (isNearEnd) bendExtra += this.#endTurnExtra(eFrom, eTo, ix, iy, revD, nd);
        }
        let endExtra = 0;
        let isGoalHit = false;
        if ((goalIsBorder || (isUp === 0 ? nx === goalX : ny === goalY)) && goalRun[q] === run) {
          const arrival = poolGoalCost[q * 4 + nd] as number;
          if (Number.isFinite(arrival)) {
            endExtra = arrival + (!goalIsBorder && nd === UP ? OWN_LABELS : 0);
            isGoalHit = true;
          }
        }
        if (leaving && !startIsBorder && nd === DOWN) endExtra += OWN_LABELS;

        let total = cost + (step + bendExtra + endExtra);

        const next = (q << 4) | (nd << 2) | nextTurns;
        let bestCap =
          (stamp[next] as number) >= startOpenTag
            ? (best[next] as number)
            : Number.POSITIVE_INFINITY;
        if (bestCap <= total) continue;

        if (nextTurns > 0) {
          const f0 = next - nextTurns;
          if ((stamp[f0] as number) >= openTag) {
            const c0 = best[f0] as number;
            if (c0 <= total) continue;
            if (c0 < bestCap) bestCap = c0;
          }
          if (nextTurns >= 2) {
            if ((stamp[f0 + 1] as number) >= openTag) {
              const c1 = best[f0 + 1] as number;
              if (c1 <= total) continue;
              if (c1 < bestCap) bestCap = c1;
            }
            if (nextTurns === 3 && (stamp[f0 + 2] as number) >= openTag) {
              const c2 = best[f0 + 2] as number;
              if (c2 <= total) continue;
              if (c2 < bestCap) bestCap = c2;
            }
          }
        }

        let bendRem = 0;
        if (!goalIsBorder && !isGoalHit) {
          // The turns still needed to reach the goal (0, 1, 2), as `#seedStarts` counts them for
          // a start: the two must count alike for the estimate to stay below the true cost.
          const more =
            isUp === 0
              ? nd === RIGHT
                ? levelDoor[iy] === 1 && goalX >= nx
                  ? 0
                  : maxUpright >= nx
                    ? 1
                    : 2
                : levelDoor[iy] === 1 && goalX <= nx
                  ? 0
                  : minUpright <= nx
                    ? 1
                    : 2
              : nd === DOWN
                ? uprightDoor[ix] === 1 && goalY >= ny
                  ? 0
                  : maxLevel >= ny
                    ? 1
                    : 2
                : uprightDoor[ix] === 1 && goalY <= ny
                  ? 0
                  : minLevel <= ny
                    ? 1
                    : 2;
          if (limitTurns && nextTurns + more > maxTurns) continue;
          bendRem = bendRem0[(more << 2) | nextTurns] as number;
        }
        const h = isGoalHit
          ? 0
          : (hDistX[nx] as number) + (hDistY[ny] as number) + minGoalExtra + bendRem;
        if (total + h > cutoff) continue;

        if ((isUp === 0 ? lvlNearUse[stretch] : upNearUse[stretch]) !== 0) {
          const lane = isUp === 0 ? grid.level : grid.upright;
          // The first case of `#laneCrowd` written out. `unrelCrowd` is only read past the check
          // above: on a grid taken again from the pool it keeps old values marked clean, and a
          // stretch gets a `nearUse` only through `bumpNear`, which marks it dirty.
          const crowd =
            (isUp === 0 ? poolFriendCrowdRun0 : poolFriendCrowdRun1)[stretch] !== run &&
            lane.unrelCrowdDirty[stretch] === 0
              ? (lane.unrelCrowd[stretch] as number)
              : this.#laneCrowd(isUp, stretch, run);
          step *= 1 + crowd;
          total = cost + (step + bendExtra + endExtra);
          if (total >= bestCap || total + h > cutoff) continue;
        }

        if (vUse !== 0) {
          const vMask = grid.vertexDirs[p] as number;
          if (vMask !== 0) {
            const vStrH = grid.vertexStraightH[p] as number;
            const vStrV = grid.vertexStraightV[p] as number;
            const vStrOnly = vUse < 255 && vUse === vStrH + vStrV;
            const revDBit = 1 << revD;
            let crossCnt: number;
            if (nd === d && (vStrOnly || (vMask & revDBit) === 0)) {
              const perpStr = isUp === 0 ? vStrV : vStrH;
              crossCnt =
                perpStr === 0 && vUse < 255
                  ? 0
                  : poolFriendVertexRun[p] !== run
                    ? perpStr
                    : this.#friendlyStraightCross(p, nd, isUp, run);
            } else if ((vMask & revDBit) === 0) {
              crossCnt = 0;
            } else if (vStrOnly) {
              if (!splitDone) {
                this.#crossingsAt(state, p, d, -1, 0);
                splitDone = true;
              }
              crossCnt = nd === ((d + 3) & 3) ? vCrossL : vCrossR;
            } else {
              const maxAllowed = Math.min(cutoff - h, bestCap);
              crossCnt = this.#crossingsAt(state, p, d, nd, (maxAllowed - total) / CROSS + 1e-9);
            }
            if (nd !== d && !vStrOnly) crossCnt += CLASH * this.#clashesAt(p, d, nd);
            if (crossCnt > 0) {
              total = cost + (step + bendExtra + CROSS * crossCnt + endExtra);
              if (total >= bestCap || total + h > cutoff) continue;
            }
          }
        }
        if (isGoalHit && total + 1e-6 < cutoff) cutoff = total + 1e-6;

        const f = total + h;
        stamp[next] = openTag;
        best[next] = total;
        cameFrom[next] = state;

        if (heapSize + 1 >= heapCap) {
          growHeapPool();
          heapCost = heapCostPool;
          heapState = heapStatePool;
          heapCap = heapCost.length;
        }
        let hi = ++heapSize;
        let par = hi >> 1;
        let pc = heapCost[par] as number;
        while (pc > f) {
          heapCost[hi] = pc;
          heapState[hi] = heapState[par] as number;
          hi = par;
          par = hi >> 1;
          pc = heapCost[par] as number;
        }
        heapCost[hi] = f;
        heapState[hi] = next;
      }
    }

    this.lastOptimalCost = Number.POSITIVE_INFINITY;
    return undefined;
  }
}
