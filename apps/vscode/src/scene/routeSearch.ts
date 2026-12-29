import { edgeHubRole, type HubRole, type RouteEdge, type RouteNode } from './route';
import {
  ALONG_BORDER,
  APART_AT_LEAST,
  BOTTOM_PORT_WIDTH,
  CLEAR_GAP,
  cornersClash,
  type Grid,
  HARD_CLEAR,
  HEAD_TRACKS,
  HEAD_WIDTH,
  headingOf,
  type Lane,
  LOOP_SIDE_WIDTH_AT_MOST,
  NODE_BOTTOM_CLEAR,
  occupy,
  PORT_WIDTH,
  PORT_WIDTH_AT_MOST,
  pathCrossesAt,
  stationCenter,
  UNDER_BADGE,
  unoccupy,
} from './routeGrid';

/**
 * What a turn costs, as a length. It and `CROSS` are weighed against length much as the reader weighs
 * them (`readingCost` in `layout/flow/judge.ts`), only with length counting more: a rail may go a
 * little out of its way for a crossing less, not around the whole diagram.
 */
const BEND = 300;
/** A length inside a zone the link has nothing to do with counts this many times. */
const THROUGH = 3;
/** Progressive cost for crowding multiple rails onto the same side of a node. */
const PORT_CROWD_COSTS = [0, 0, 0, 0, 0, 80, 150] as const;
/** Progressive cost on a 20px loop-halved port face (`UP` or `RIGHT` of a self-loop station). */
const LOOP_HALF_PORT_CROWD_COSTS = [0, 0, 0, 0, 0, 80, 420, 800] as const;
/** Mild cost for mixing incoming and outgoing rails on an already busy side of a node. */
const PORT_MIX_COST = 6;
/**
 * What each of the links of a trunk pays of what they have in common, where the link being led is one of
 * them and `n` others are there: links of one node are drawn as one line as far as they go the same
 * way, and the reader sees that line, its corners and its crossings once (`measureRailsFromEdges`). Where
 * links out of its start and links into its end run on one line of the grid, it is drawn as one with the
 * one lot or the other (`keepToStart` in `routeSpread.ts`), and shares with the larger of the two.
 */
const shareOf = (n: number): number => 1 / (n + 1);
/** What crossing another unrelated route costs, as a length. */
const CROSS = 480;
/**
 * What a rail costs for each lane its track has no room for, where it runs on a line beside other
 * rails: as far as it runs on that line, the line has the room that the stretches of the grid it
 * runs on all leave (`room0`, `room1`). A lane more than that room holds is set onto the frame or
 * against the station beside it (`SQUEEZED`, as much as a crossing); one more than the room left
 * even so (`firm0`, `firm1`) nearer to the next than rails are told apart (`CRAMMED`, rails on one
 * track, worse than any crossing it would take to go round).
 */
const SQUEEZED = CROSS;
const CRAMMED = 4 * CROSS;
/**
 * What an arrowhead and a bare start drawn alike on one side of a station cost, where the side has no
 * room to set them more than an arrowhead's width apart (`sideCost`): they read as one line that
 * passes the node, as much as a crossing.
 */
const BESIDE_READ = CROSS;
/**
 * The kinds of the ends of rails at a side of a node (`endKind`), counted for each side
 * (`#ends`): into the node solid, dashed; out of it solid, dashed; two-way solid, dashed; and ends of
 * rails drawn with no style, with an arrowhead and with none.
 */
const END_KINDS = 8;
/** A row (`level`) or a column of the grid. */
export interface GridLine {
  level: boolean;
  line: number;
}
/**
 * What going in or out of a zone the link has nothing to do with costs: a zone that a rail runs
 * through counts as a crossing to the reader (`readingCost`), however short the way through it is.
 */
const BORDER = CROSS / 2;
/**
 * Turning at a crossing where an unrelated rail turns, the two corners not one inside the other,
 * costs this many crossings: the drawing would read as a crossing, or as one rail running on.
 */
const CLASH = 1;
/**
 * A dotted rail that crosses another dotted rail right where it turns or ends, or right after, reads as
 * turning onto it, or coming off it: a gap cut in a dotted line takes out a dot. Such a crossing costs
 * this many crossings more: where two dotted rails part from a line they run along crossing each other
 * (a track from the corner of the one that turns off), and where a dotted link crosses a dotted rail
 * nearer than `DOTTED_CLEAR` to a corner of its own, or to an end.
 */
const DOTTED_JOINT = 2;
/**
 * How far along a dotted link a crossing with a dotted rail stands from a corner or an end of the link,
 * at least, to read as a crossing: a corner (9) and a dot (10), and half a track for where the rails are
 * set apart (`routeSpread.ts`).
 */
const DOTTED_CLEAR = 24;
/** What crossing a route that shares one station with the link costs, as a share of `CROSS`. */
const SHARED_CROSS = 0.5;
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
 * - The arrays read through a `...Run` array (crowding, friends, trunks, goals, straight crossings,
 *   the cheapest way to a crossing so far: what it costs, `poolCameFor`, and its heading, `poolCameBy`):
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
/**
 * For the way to a state, the line it runs on as far as it has: the interleaved room either side
 * (`[state*4 + 0..3]` = `room0, room1, firm0, firm1`) that all its stretches leave, and the most
 * lanes one of them takes.
 */
let poolLegRooms = new Float32Array(0);
let poolLegLanes = new Uint8Array(0);
let poolSize = 0;
let poolStraightCrossVal = new Float32Array(0);
let poolStraightCrossRun = new Uint32Array(0);
let poolFriendCrowdRun0 = new Uint32Array(0);
let poolFriendCrowdRun1 = new Uint32Array(0);
let poolFriendVertexRun = new Uint32Array(0);
let poolClosedRun0 = new Uint32Array(0);
let poolClosedRun1 = new Uint32Array(0);
/**
 * The links whose trunk the link being led can join, by the stretch and the heading the link would have
 * there (`stretch * 4 + heading`): how many are drawn as one line with it. One that runs the other way
 * is drawn beside it, and shares nothing.
 */
let poolTrunkRun = new Uint32Array(0);
let poolTrunkOn = new Uint16Array(0);
let poolTrunkInRun = new Uint32Array(0);
let poolTrunkIn = new Uint16Array(0);
let poolCrowd0 = new Float64Array(0);
let poolCrowd1 = new Float64Array(0);
let poolCrowdRun0 = new Uint32Array(0);
let poolCrowdRun1 = new Uint32Array(0);
let poolLanesRun0 = new Uint32Array(0);
let poolLanesRun1 = new Uint32Array(0);
let poolLanes0 = new Uint8Array(0);
let poolLanes1 = new Uint8Array(0);
let poolCameRun = new Uint32Array(0);
let poolCameBy = new Uint8Array(0);
let poolCameFor = new Float64Array(0);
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
let scSBoxX0 = 0;
let scSBoxX1 = -1;
let scSBoxY0 = 0;
let scSBoxY1 = -1;

// Each size is set after its arrays: an allocation that throws leaves the pool as it was.
function ensurePool(states: number, size: number, zones: number, W: number, H: number): void {
  if (states > poolStates) {
    poolBest = new Float64Array(states);
    poolCameFrom = new Int32Array(states);
    poolStamp = new Uint8Array(states);
    poolLegRooms = new Float32Array(states * 4);
    poolLegLanes = new Uint8Array(states);
    poolStates = states;
  }
  if (size > poolSize) {
    poolStraightCrossVal = new Float32Array(size * 2);
    poolStraightCrossRun = new Uint32Array(size * 2);
    poolFriendCrowdRun0 = new Uint32Array(size);
    poolFriendCrowdRun1 = new Uint32Array(size);
    poolFriendVertexRun = new Uint32Array(size);
    poolClosedRun0 = new Uint32Array(size);
    poolClosedRun1 = new Uint32Array(size);
    poolTrunkRun = new Uint32Array(size * 4);
    poolTrunkOn = new Uint16Array(size * 4);
    poolTrunkInRun = new Uint32Array(size * 4);
    poolTrunkIn = new Uint16Array(size * 4);
    poolCrowd0 = new Float64Array(size);
    poolCrowd1 = new Float64Array(size);
    poolCrowdRun0 = new Uint32Array(size);
    poolCrowdRun1 = new Uint32Array(size);
    poolLanesRun0 = new Uint32Array(size);
    poolLanesRun1 = new Uint32Array(size);
    poolLanes0 = new Uint8Array(size);
    poolLanes1 = new Uint8Array(size);
    poolCameRun = new Uint32Array(size);
    poolCameBy = new Uint8Array(size);
    poolCameFor = new Float64Array(size);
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
    poolTrunkRun.fill(0);
    poolTrunkInRun.fill(0);
    poolClosedRun0.fill(0);
    poolClosedRun1.fill(0);
    poolTrunkHasX.fill(0);
    poolTrunkHasY.fill(0);
    poolCrowdRun0.fill(0);
    poolCrowdRun1.fill(0);
    poolLanesRun0.fill(0);
    poolLanesRun1.fill(0);
    poolCameRun.fill(0);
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

/** How many of `lanes` lanes a track `width` across has no room for: one runs on the line itself. */
function overflow(width: number, lanes: number): number {
  return Math.max(0, lanes - 1 - Math.max(0, Math.floor(width / CLEAR_GAP + 1e-9)));
}

/** What a line costs a rail where its lanes, `lanes` of them, have `room` and `firm` across. */
function squeezeOf(room: number, firm: number, lanes: number): number {
  if (lanes <= 1) return 0;
  const need = (lanes - 1) * CLEAR_GAP;
  if (room >= need && firm >= need) return 0;
  return SQUEEZED * overflow(room, lanes) + CRAMMED * overflow(firm, lanes);
}

/**
 * The kind of the end of `edge` at its target (`atTo`) or at its source (`END_KINDS`). The ends into a
 * node drawn alike share one trunk and one arrowhead there, and so do those out of it; a two-way
 * rail's end is an arrowhead of its own (`edgeHubRole`).
 */
function endKind(edge: RouteEdge, atTo: boolean): number {
  const style = styleCode(edge.style);
  if (style === 0) return atTo || edge.bothWays ? 6 : 7;
  if (edge.bothWays) return 3 + style;
  return (atTo ? -1 : 1) + style;
}

/**
 * What the ends on a side of a station, `width` across (its arrowheads within `headRoom`), cost the
 * rails that meet it, counted
 * `ends[at .. at + END_KINDS]` and with one more of kind `more` (-1: none). The ends that stand apart
 * are the trunk in and the trunk out of each style (each of its rails, where ends of both kinds meet
 * the side), and each two-way end and each end of a rail with no style. The spread sets them a track apart, those with an arrowhead an arrowhead's width
 * (`HEAD_TRACKS`), and an arrowhead and a bare start drawn alike two tracks (`passesBy`), in the
 * order that takes the least room: the bare starts together, the arrowheads together. Where the side
 * has no room for that, they come nearer: an end costs as a lane more than a track holds at all where
 * the bare starts would stand nearer than `CLEAR_GAP` or an arrowhead more than half over the next,
 * and an arrowhead and a bare start drawn alike as a crossing where they cannot stand more than an
 * arrowhead's width apart (`APART_AT_LEAST`).
 */
function sideCost(
  ends: Uint8Array,
  at: number,
  more: number,
  width: number,
  headRoom: number,
): number {
  const n = (kind: number): number => (ends[at + kind] as number) + (kind === more ? 1 : 0);
  const inSolid = n(0) > 0 || n(4) > 0;
  const inDashed = n(1) > 0 || n(5) > 0;
  // where arrowheads and bare starts meet one side, the rails of a trunk may come to it on both sides of
  // a rail of the other kind, and stand apart: each is counted
  const mixed = n(0) + n(1) + n(4) + n(5) + n(6) > 0 && n(2) + n(3) + n(7) > 0;
  const trunk = (kind: number): number => (mixed ? n(kind) : n(kind) > 0 ? 1 : 0);
  const arrows = trunk(0) + trunk(1) + n(4) + n(5) + n(6);
  const bares = trunk(2) + trunk(3) + n(7);
  if (arrows + bares <= 1) return 0;
  const alike = (inSolid && n(2) > 0 ? 1 : 0) + (inDashed && n(3) > 0 ? 1 : 0);
  // the arrowheads next to the bare starts are drawn alike only where every one of either is
  const styles = (solid: boolean, dashed: boolean, none: boolean): number =>
    (solid ? 1 : 0) + (dashed ? 2 : 0) + (none ? 4 : 0);
  const arrowStyles = styles(inSolid, inDashed, n(6) > 0);
  const bareStyles = styles(n(2) > 0, n(3) > 0, n(7) > 0);
  const joined = arrowStyles === bareStyles && (arrowStyles & (arrowStyles - 1)) === 0;
  const both = arrows > 0 && bares > 0;
  const tracks =
    Math.max(0, bares - 1) +
    Math.max(0, arrows - 1) * HEAD_TRACKS +
    (both ? (joined ? 2 : HEAD_TRACKS) : 0);
  const least =
    Math.max(0, bares - 1) * CLEAR_GAP +
    (Math.max(0, arrows - 1) + (both ? 1 : 0)) * (HEAD_WIDTH / 2);
  // the arrowheads keep to the middle of the side, so that they stay on the station (`PORT_WIDTH`)
  const room = arrows > 0 ? Math.min(width, headRoom) : width;
  const packed = Math.ceil(Math.max(0, least - room - 1e-9) / CLEAR_GAP);
  const read = alike > 0 && tracks * APART_AT_LEAST > width + 1e-9 ? alike : 0;
  return (SQUEEZED + CRAMMED) * packed + BESIDE_READ * read;
}

/** The crossings of the way that led to a state. */
function wayTo(state: number): number[] {
  const path: number[] = [];
  for (let s = state; s !== -1; s = poolCameFrom[s] as number) path.push(s >> 2);
  return path.reverse();
}

/** For a crossing where a node's links may start or end: what each heading costs there. */
type Doors = Map<number, Float64Array>;

/** What a search, and the cost of a way that is there already, both need to know of a link. */
interface Prepared {
  run: number;
  starts: Doors;
  goals: Doors;
  startX: number;
  startY: number;
  goal: { x: number; y: number };
  goalX: number;
  goalY: number;
}

const styleCode = (s: RouteEdge['style']): number => (s === 'solid' ? 1 : s === 'dashed' ? 2 : 0);
/** `styleCode` of a dotted rail. */
const DOTTED = 2;
const roleCode = (r: HubRole): number => (r === 'in' ? 2 : r === 'out' ? 1 : 0);

/**
 * Whether link `edge` may run on from line `at` to line `next` of the grid through `blocker`, a station of
 * its own: only from the middle (`start`) out of the one it leaves, and in to the middle (`goal`) of the one
 * it enters. Otherwise it would be drawn across the station and its name. -1 is a middle that is not on
 * these lines.
 */
function throughOwn(
  edge: RouteEdge,
  blocker: number,
  at: number,
  next: number,
  start: number,
  goal: number,
): boolean {
  if (edge.from === edge.to) return true;
  return blocker === edge.from
    ? start < 0 || Math.abs(next - start) > Math.abs(at - start)
    : goal < 0 || Math.abs(next - goal) < Math.abs(at - goal);
}

/**
 * Finds the cheapest way over the grid for one link at a time (A*). A state is a crossing and the
 * heading it was reached with, numbered `crossing * 4 + heading`.
 */
export class RouteSearch {
  readonly #grid: Grid;
  readonly #nodes: readonly RouteNode[];
  readonly #edges: readonly RouteEdge[];
  readonly #edgeStyle: Uint8Array;
  readonly #edgeFromRole: Uint8Array;
  readonly #edgeToRole: Uint8Array;
  #hasTrunkSibs = false;
  /** The least share the link being led can pay of a stretch, a corner or a crossing (`shareOf`). */
  #leastShare = 1;
  /** The link being looked at is drawn dotted. */
  #dotted = false;
  /** The link being looked at has lines it may not run on (`close`), marked for this run. */
  #hasClosed = false;
  /** For each link, the lines of the grid it may not run on: a row (`level`) or a column, by number. */
  /** The lines a link may not run on: there it was drawn so that it read as what is not written. */
  readonly #closed = new Map<RouteEdge, GridLine[]>();
  readonly #adjEdges: number[][];
  readonly #edgePaths: Array<readonly number[] | undefined>;
  #run = 0;
  /** What each link paid when it was last looked at (`find`). */
  readonly #paid: Float64Array;
  /** When each link last got another way, and when it was last looked at: by `#clock`, one for each way. */
  readonly #ledAt: Int32Array;
  readonly #lookedAt: Int32Array;
  #clock = 0;
  readonly #friend: Uint8Array;
  /**
   * The ends of each link at which it may share a trunk, as a number for the node, its role there and
   * the link's style (`edgeHubRole`); -1 for none. Two links with one of them alike run in one lane.
   */
  readonly #outKey: Int32Array;
  readonly #inKey: Int32Array;
  /**
   * The trunks the link being led may split (`#lanesOn`), as the node and the role of their keys
   * (`#outKey >> 2`): out of the node it enters, and into the node it leaves.
   */
  #splitOut = -1;
  #splitIn = -1;
  readonly #sideUse: Uint8Array;
  readonly #sideInUse: Uint8Array;
  readonly #sideOutUse: Uint8Array;
  /** For each side of each node, how many ends of each kind meet it (`END_KINDS`). */
  readonly #ends: Uint8Array;
  /** For each node, how often the ends on its sides have changed: what its doors were worked out for. */
  readonly #endsAt: Uint32Array;
  /** Per-(node*2 + incoming) door cache invalidated lazily when that node's side-load signature changes. */
  readonly #doorCache: Array<Doors | undefined>;
  readonly #doorSig: Float64Array;

  constructor(grid: Grid, nodes: readonly RouteNode[], zones: number, edges: readonly RouteEdge[]) {
    const states = grid.W * grid.H * 4;
    ensurePool(states, grid.W * grid.H, zones, grid.W, grid.H);

    this.#grid = grid;
    this.#nodes = nodes;
    this.#edges = edges;
    this.#edgeStyle = Uint8Array.from(edges, (e) => styleCode(e.style));
    this.#edgeFromRole = Uint8Array.from(edges, (e) => roleCode(edgeHubRole(e, false)));
    this.#edgeToRole = Uint8Array.from(edges, (e) => roleCode(edgeHubRole(e, true)));
    this.#adjEdges = nodes.map(() => []);
    for (const [i, e] of edges.entries()) {
      this.#adjEdges[e.from]?.push(i);
      if (e.to !== e.from) this.#adjEdges[e.to]?.push(i);
    }
    this.#edgePaths = new Array(edges.length);
    this.#paid = new Float64Array(edges.length);
    this.#ledAt = new Int32Array(edges.length);
    this.#lookedAt = new Int32Array(edges.length);
    this.#friend = new Uint8Array(edges.length);
    this.#outKey = Int32Array.from(edges, (e, i) =>
      this.#edgeStyle[i] !== 0 && this.#edgeFromRole[i] !== 0
        ? (e.from * 4 + (this.#edgeFromRole[i] as number)) * 4 + (this.#edgeStyle[i] as number)
        : -1,
    );
    this.#inKey = Int32Array.from(edges, (e, i) =>
      this.#edgeStyle[i] !== 0 && this.#edgeToRole[i] !== 0
        ? (e.to * 4 + (this.#edgeToRole[i] as number)) * 4 + (this.#edgeStyle[i] as number)
        : -1,
    );
    this.#sideUse = new Uint8Array(nodes.length * 4);
    this.#sideInUse = new Uint8Array(nodes.length * 4);
    this.#sideOutUse = new Uint8Array(nodes.length * 4);
    this.#ends = new Uint8Array(nodes.length * 4 * END_KINDS);
    this.#endsAt = new Uint32Array(nodes.length);
    this.#doorCache = new Array(nodes.length * 2);
    this.#doorSig = new Float64Array(nodes.length * 2).fill(-1);
  }

  /** Puts link `i` on the grid along `way`: it makes what it runs on dearer for the others. */
  put(i: number, way: readonly number[]): void {
    occupy(this.#grid, way, i);
    this.#edgePaths[i] = way;
    this.#countPorts(i, way, 1);
  }

  /** Leads link `i` on no stretch of `line` from now on. */
  close(i: number, line: GridLine): void {
    const edge = this.#edges[i] as RouteEdge;
    this.#closed.set(edge, [...(this.#closed.get(edge) ?? []), line]);
  }

  /** Lets link `i` run on `line` again. */
  open(i: number, line: GridLine): void {
    const edge = this.#edges[i] as RouteEdge;
    const left = (this.#closed.get(edge) ?? []).filter((l) => l !== line);
    if (left.length > 0) this.#closed.set(edge, left);
    else this.#closed.delete(edge);
  }

  /** Takes link `i`, put along `way`, off the grid again. */
  take(i: number, way: readonly number[]): void {
    unoccupy(this.#grid, way, i);
    this.#edgePaths[i] = undefined;
    this.#countPorts(i, way, -1);
  }

  /**
   * How many lanes a stretch takes with the link being led on it: one for each link, and one for the
   * links of a trunk (`buildTrunkUnits` in `routeSpread.ts`), the led link's own siblings with it.
   * Not for a trunk into a node the led link leaves, or out of one it enters: there the led link
   * may have to run between the trunk's links, which then take a lane each.
   */
  #lanesOn(lane: Lane, isUp: 0 | 1, stretch: number): number {
    const list = lane.routes[stretch];
    if (!list) return 1;
    const len = list.length;
    const friend = this.#friend;
    if (len === 1) return (friend[list[0] as number] as number) >= 3 ? 1 : 2;
    const run = this.#run;
    const fcRun = isUp === 0 ? poolFriendCrowdRun0 : poolFriendCrowdRun1;
    if (fcRun[stretch] !== run) {
      if (lane.unrelLanesDirty[stretch] === 0) return lane.unrelLanes[stretch] as number;
      const outKey = this.#outKey;
      const inKey = this.#inKey;
      let count = 0;
      for (let a = 0; a < len; a++) {
        const ia = list[a] as number;
        const o = outKey[ia] as number;
        const n = inKey[ia] as number;
        let joins = false;
        for (let b = 0; b < a && !joins; b++) {
          const ib = list[b] as number;
          joins = (o >= 0 && outKey[ib] === o) || (n >= 0 && inKey[ib] === n);
        }
        if (!joins) count++;
      }
      const res = Math.min(255, count + 1);
      lane.unrelLanes[stretch] = res;
      lane.unrelLanesDirty[stretch] = 0;
      return res;
    }
    const known = isUp === 0 ? poolLanesRun0 : poolLanesRun1;
    const lanes = isUp === 0 ? poolLanes0 : poolLanes1;
    if (known[stretch] === run) return lanes[stretch] as number;
    const outKey = this.#outKey;
    const inKey = this.#inKey;
    let mine = 1;
    let count = 0;
    for (let a = 0; a < len; a++) {
      const ia = list[a] as number;
      if ((friend[ia] as number) >= 3) {
        mine = 0;
        continue;
      }
      const o = outKey[ia] as number;
      const n = inKey[ia] as number;
      const ok = o >= 0 && o >> 2 !== this.#splitOut;
      const nk = n >= 0 && n >> 2 !== this.#splitIn;
      let joins = false;
      for (let b = 0; b < a && !joins; b++) {
        const ib = list[b] as number;
        joins = (friend[ib] as number) < 3 && ((ok && outKey[ib] === o) || (nk && inKey[ib] === n));
      }
      if (!joins) count++;
    }
    lanes[stretch] = Math.min(255, count + mine);
    known[stretch] = run;
    return lanes[stretch] as number;
  }

  #countPorts(i: number, path: readonly number[], delta: 1 | -1): void {
    const edge = this.#edges[i] as RouteEdge;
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
    bump(this.#ends, fromSlot * END_KINDS + endKind(edge, false));
    bump(this.#ends, toSlot * END_KINDS + endKind(edge, true));
    this.#endsAt[edge.from] = (this.#endsAt[edge.from] as number) + 1;
    this.#endsAt[edge.to] = (this.#endsAt[edge.to] as number) + 1;
  }

  /** How wide a side of a station is for the ends of rails (`sideRoom` and the port room of `spread`). */
  #sideWidth(node: RouteNode, side: number): number {
    if (node.hasLoop && (side === UP || side === RIGHT)) return LOOP_SIDE_WIDTH_AT_MOST;
    // below a node rails begin under its name, which leaves them more room
    if (side === DOWN) return BOTTOM_PORT_WIDTH;
    const across = side === UP ? node.station.width : node.station.height;
    return Math.min(PORT_WIDTH_AT_MOST, across - 2 * HARD_CLEAR);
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
    const edgeFromRole = this.#edgeFromRole;
    const edgeToRole = this.#edgeToRole;
    const W = this.#grid.W;
    let mask = 0;
    for (let i = 0; i < list.length; i++) {
      const idx = list[i] as number;
      if ((friend[idx] as number) < 3) continue;
      const fp = edgePaths[idx];
      if (!fp || fp.length < 2) continue;
      const sibling = this.#edges[idx] as RouteEdge;
      if (sibling.from === k && edgeFromRole[idx] === wantRole) {
        mask |= 1 << headingOf(fp[0] as number, fp[1] as number, W);
      }
      if (sibling.to === k && edgeToRole[idx] === wantRole) {
        mask |=
          1 << ((headingOf(fp[fp.length - 2] as number, fp[fp.length - 1] as number, W) + 2) & 3);
      }
    }
    return mask;
  }

  #doors(k: number, incoming: boolean, edge: RouteEdge, freeSideMask = 0): Doors {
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
    // what the doors depend on: the ends on the node's sides, the trunks the link may join, its own end
    const mine = endKind(edge, incoming);
    const sig = ((this.#endsAt[k] as number) * 16 + effectiveFree) * END_KINDS + mine;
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
            const half = Boolean(node.hasLoop) && (side === UP || side === RIGHT);
            const table = half ? LOOP_HALF_PORT_CROWD_COSTS : PORT_CROWD_COSTS;
            extra += table[Math.min(table.length - 1, used)] ?? 0;
            const oppUsed = incoming ? (this.#sideOutUse[slot] ?? 0) : (this.#sideInUse[slot] ?? 0);
            if (oppUsed > 0 && used >= 3) extra += PORT_MIX_COST;
            const at = slot * END_KINDS;
            const width = this.#sideWidth(node, side);
            const heads = side === DOWN ? width : PORT_WIDTH;
            extra +=
              sideCost(this.#ends, at, mine, width, heads) -
              sideCost(this.#ends, at, -1, width, heads);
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
          count += shared !== 0 ? SHARED_CROSS : 1;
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
        const wList = vertexRoutes[walk >> 2];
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
        const into = walk & 3;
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
        const w =
          (shared !== 0 ? SHARED_CROSS : 1) +
          (this.#dotted && this.#edgeStyle[route] === DOTTED ? DOTTED_JOINT : 0);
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
    const edges = this.#edges;
    const edgeStyle = this.#edgeStyle;
    const edgeFromRole = this.#edgeFromRole;
    const edgeToRole = this.#edgeToRole;
    const eFrom = edge.from;
    const eTo = edge.to;
    const eStyle = styleCode(edge.style);
    this.#dotted = eStyle === DOTTED;
    const eFromRole = roleCode(edgeHubRole(edge, false));
    const eToRole = roleCode(edgeHubRole(edge, true));
    // the trunks into the node the link leaves and out of the node it enters (`#lanesOn`)
    this.#splitIn = eFrom * 4 + roleCode('in');
    this.#splitOut = eTo * 4 + roleCode('out');
    for (let idx = 0; idx < edges.length; idx++) {
      const { from: u, to: v } = edges[idx] as RouteEdge;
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
    const thX = poolTrunkHasX;
    const thY = poolTrunkHasY;
    const edgePaths = this.#edgePaths;
    let hasTrunk = false;
    let most = 0;
    /** One more link of the trunk being marked on a stretch: how many there are, or were of the other trunk. */
    const oneMore = (stretch: number, heading: number, into: boolean): void => {
      const at = stretch * 4 + heading;
      const before = poolTrunkRun[at] === run ? (poolTrunkOn[at] as number) : 0;
      poolTrunkRun[at] = run;
      if (into) {
        poolTrunkIn[at] = poolTrunkInRun[at] === run ? (poolTrunkIn[at] as number) + 1 : 1;
        poolTrunkInRun[at] = run;
        poolTrunkOn[at] = Math.max(before, poolTrunkIn[at] as number);
      } else poolTrunkOn[at] = before + 1;
      most = Math.max(most, poolTrunkOn[at] as number);
    };
    // the links out of the start first, then those into the end
    const markAdj = (list: readonly number[] | undefined, into: boolean) => {
      if (!list) return;
      for (let i = 0; i < list.length; i++) {
        const eIdx = list[i] as number;
        const fp = edgePaths[eIdx];
        if (!fp) continue;
        const isTrunk = (friend[eIdx] as number) >= 3;
        if (isTrunk) hasTrunk = true;
        // led the other way (`friend === 4`), it is one line with the link where the two run against one another
        const turned = friend[eIdx] === 4 ? 2 : 0;
        for (let k = 0; k + 1 < fp.length; k++) {
          const p = fp[k] as number;
          const q = fp[k + 1] as number;
          if (k > 0) fv[p] = run;
          const isLevel = Math.abs(p - q) === 1;
          const stretch = Math.min(p, q);
          if (isLevel) {
            fc0[stretch] = run;
            if (isTrunk) {
              oneMore(stretch, (q > p ? RIGHT : LEFT) ^ turned, into);
              thX[pToX[stretch] as number] = run;
            }
            const at = pToY[stretch] as number;
            if (at > 0 && nearRow[at - 1] === 1) fc0[stretch - W] = run;
            if (nearRow[at] === 1) fc0[stretch + W] = run;
          } else {
            fc1[stretch] = run;
            if (isTrunk) {
              oneMore(stretch, (q > p ? DOWN : UP) ^ turned, into);
              thY[pToY[stretch] as number] = run;
            }
            const at = pToX[stretch] as number;
            if (at > 0 && nearCol[at - 1] === 1) fc1[stretch - 1] = run;
            if (nearCol[at] === 1) fc1[stretch + 1] = run;
          }
        }
      }
    };
    markAdj(this.#adjEdges[eFrom], false);
    if (eTo !== eFrom) markAdj(this.#adjEdges[eTo], true);
    this.#hasTrunkSibs = hasTrunk;
    this.#leastShare = shareOf(most);
    const closed = this.#closed.get(edge);
    this.#hasClosed = closed !== undefined;
    for (const { level, line } of closed ?? []) {
      const H = this.#grid.H;
      if (level) for (let x = 0; x + 1 < W; x++) poolClosedRun0[line * W + x] = run;
      else for (let y = 0; y + 1 < H; y++) poolClosedRun1[y * W + line] = run;
    }
    return run;
  }

  /** Whether the way on from crossing `p` heading `d` runs further into node `k`'s closed area. */
  #inside(p: number, d: number, k: number): boolean {
    const { W, H, level, upright } = this.#grid;
    const iy = (p / W) | 0;
    const ix = p - iy * W;
    if (d === RIGHT) return ix + 1 < W && level.block[p] === k;
    if (d === LEFT) return ix > 0 && level.block[p - 1] === k;
    if (d === DOWN) return iy + 1 < H && upright.block[p] === k;
    return iy > 0 && upright.block[p - W] === k;
  }

  /** What the way `path` of `edge` costs, as the search counts it. */
  #priceOf(edge: RouteEdge, path: readonly number[], ctx: Prepared): number {
    const { run, starts, goals, startX, startY, goalX, goalY } = ctx;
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
    let cameZone = -1;
    // the line run on, as far as it has been: its room either side, and the most lanes on it
    let room0 = 0;
    let room1 = 0;
    let firm0 = 0;
    let firm1 = 0;
    let lanes = 0;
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
      // no turn inside the node it leaves, as in `#search`
      if (k > 0 && nd !== d && edge.from !== edge.to && this.#inside(p, d, edge.from)) {
        return Number.POSITIVE_INFINITY;
      }
      const blocker = lane.block[stretch] as number;
      if (blocker === -2) return Number.POSITIVE_INFINITY;
      if (blocker >= 0) {
        const own = blocker === edge.from || blocker === edge.to;
        if (!own || lane.door[stretch] === 0) return Number.POSITIVE_INFINITY;
        const at = level ? ix : iy;
        const next = level ? nx : ny;
        if (!throughOwn(edge, blocker, at, next, level ? startX : startY, level ? goalX : goalY)) {
          return Number.POSITIVE_INFINITY;
        }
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
      if (this.#hasClosed && (level ? poolClosedRun0 : poolClosedRun1)[stretch] === run)
        return Number.POSITIVE_INFINITY;
      const onTrunk = this.#hasTrunkSibs && poolTrunkRun[stretch * 4 + nd] === run;
      const trunkMult = onTrunk ? shareOf(poolTrunkOn[stretch * 4 + nd] as number) : 1;
      const zone = lane.zone[stretch] as number;
      if (k > 0 && this.#hasTrunkSibs && this.#meetsAgain(edge, p, (d + 2) & 3, nd)) {
        cost += CROSS * SHARED_CROSS;
      }
      const share = k > 0 && onTrunk ? shareOf(this.#alongAt(edge, p, (d + 2) & 3, nd)) : 1;
      if (k > 0 && zone !== cameZone) cost += share * this.#borderCost(cameZone, zone);
      cameZone = zone;
      let step =
        length *
        zoneMult *
        (lane.badge[stretch] === 1 ? UNDER_BADGE : 1) *
        (alongBorder ? ALONG_BORDER : 1) *
        trunkMult *
        ((lane.nearUse[stretch] as number) !== 0
          ? 1 + this.#crowding(lane, level ? 0 : 1, stretch)
          : 1);

      const here = lane.use[stretch] === 0 ? 1 : this.#lanesOn(lane, level ? 0 : 1, stretch);
      const was = k === 0 || nd !== d ? 0 : squeezeOf(room0 + room1, firm0 + firm1, lanes);
      const lr = lane.rooms;
      const s4 = stretch << 2;
      if (k === 0 || nd !== d) {
        room0 = lr[s4] as number;
        room1 = lr[s4 + 1] as number;
        firm0 = lr[s4 + 2] as number;
        firm1 = lr[s4 + 3] as number;
        lanes = here;
      } else {
        room0 = Math.min(room0, lr[s4] as number);
        room1 = Math.min(room1, lr[s4 + 1] as number);
        firm0 = Math.min(firm0, lr[s4 + 2] as number);
        firm1 = Math.min(firm1, lr[s4 + 3] as number);
        lanes = Math.max(lanes, here);
      }
      step += squeezeOf(room0 + room1, firm0 + firm1, lanes) - was;

      if (k > 0 && nd !== d) {
        step += share * BEND;
        const x = xs[ix] as number;
        const y = ys[iy] as number;
        // Deliberate difference from A*: `#priceOf` applies SHORT_END on any turn near an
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
            const parting = back === otherBack || back === otherOn;
            const crossed = !parting
              ? straightNd && otherOn === ((otherBack + 2) & 3)
              : pathCrossesAt(vertexRoutes, other, path, k, W, d, nd);
            if (crossed) {
              crossCnt += shared !== 0 ? SHARED_CROSS : 1;
              if (parting && this.#dotted && this.#edgeStyle[other >> 4] === DOTTED) {
                crossCnt += DOTTED_JOINT;
              }
            }
          }
          step += CROSS * share * crossCnt;
        }
      }
      if (k > 0 && this.#dotted) {
        step +=
          CROSS *
          DOTTED_JOINT *
          share *
          this.#dottedAlong(path, k, d, nd, d0, k === lastIdx - 1, edge);
      }
      const arrival = goals.get(q)?.[nd] ?? Number.POSITIVE_INFINITY;
      if (k === lastIdx - 1 && !Number.isFinite(arrival)) return Number.POSITIVE_INFINITY;
      if (Number.isFinite(arrival)) step += arrival + (!goalBorder && nd === UP ? OWN_LABELS : 0);
      if (k === 0 && !startNode.groupBorder && nd === DOWN) step += OWN_LABELS;
      cost += step;
      d = nd;
    }
    return cost;
  }

  /**
   * Whether link `edge`, led through crossing `p` from the arm `back` on by `nd`, meets one of its trunks
   * there again: it comes onto the line of a link out of its own start that came another way, or leaves
   * that of a link into its own end that goes on another way. A trunk is one line that parts on its way
   * out of a node, or gathers on its way into one; one that meets again leads the reader two ways round
   * to one place, and is a crossing of two links of one node (`measureRailsFromEdges`).
   */
  #meetsAgain(edge: RouteEdge, p: number, back: number, nd: number): boolean {
    const list = this.#grid.vertexRoutes[p];
    if (!list) return false;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      if (this.#friend[other >> 4] !== 3) continue;
      const sameBack = ((((other >> 2) & 3) + 2) & 3) === back;
      const sameOn = (other & 3) === nd;
      if (sameBack === sameOn) continue;
      const leaves = (this.#edges[other >> 4] as RouteEdge).from === edge.from;
      if (leaves ? sameOn : sameBack) return true;
    }
    return false;
  }

  /**
   * How many siblings whose trunk the link can join run through crossing `p` the way the link does, from
   * the arm `back` on by `nd`: what is drawn there, a corner or a crossing, they have in common. Of the
   * links out of its start and those into its end, the larger lot (`shareOf`).
   */
  #alongAt(edge: RouteEdge, p: number, back: number, nd: number): number {
    const list = this.#grid.vertexRoutes[p];
    if (!list) return 0;
    let out = 0;
    let into = 0;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      const shared = this.#friend[other >> 4] as number;
      if (shared < 3) continue;
      const otherBack = (((other >> 2) & 3) + 2) & 3;
      const otherOn = other & 3;
      if (
        shared === 3 ? otherBack === back && otherOn === nd : otherOn === back && otherBack === nd
      ) {
        if ((this.#edges[other >> 4] as RouteEdge).from === edge.from) out++;
        else into++;
      }
    }
    return Math.max(out, into);
  }

  /** What going from zone `a` into zone `b` (-1: the canvas) costs the link being led. */
  #borderCost(a: number, b: number): number {
    const foreign = (poolHomeMult[a + 1] as number) > 1 || (poolHomeMult[b + 1] as number) > 1;
    return foreign ? BORDER : 0;
  }

  #prepareEdgeContext(edge: RouteEdge): Prepared {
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
    const starts = this.#doors(
      edge.from,
      false,
      edge,
      this.#trunkFreeSides(edge.from, false, edge),
    );
    const goals = this.#doors(edge.to, true, edge, this.#trunkFreeSides(edge.to, true, edge));
    return { run, starts, goals, startX, startY, goal, goalX, goalY };
  }

  /**
   * The cheapest way from the start of link `i` to its end, as the crossings it passes; undefined when
   * there is none. The link itself must be off the grid (`take`).
   *
   * With `now`, the way it had, only a way that costs less. None is looked for where the link pays no
   * more than when it was last looked at and no sibling whose trunk it could join has got another way
   * since: there is hardly ever one, and looking in vain takes longest.
   */
  find(i: number, now?: readonly number[]): number[] | undefined {
    const edge = this.#edges[i] as RouteEdge;
    const ctx = this.#prepareEdgeContext(edge);
    const pays = now ? this.#priceOf(edge, now, ctx) : Number.POSITIVE_INFINITY;
    if (now && pays <= (this.#paid[i] as number) + 1e-6 && !this.#siblingMoved(i)) return undefined;
    const end = this.#search(edge, ctx, pays - 1e-7);
    this.#paid[i] = end < 0 ? pays : (poolBest[end] as number);
    if (end >= 0) this.#ledAt[i] = ++this.#clock;
    this.#lookedAt[i] = this.#clock;
    return end < 0 ? undefined : wayTo(end);
  }

  /** What link `i`, off the grid, would pay for `way` beside the links on it. */
  costOf(i: number, way: readonly number[]): number {
    const edge = this.#edges[i] as RouteEdge;
    return this.#priceOf(edge, way, this.#prepareEdgeContext(edge));
  }

  /** Whether a link whose trunk link `i` could join has got another way since `i` was looked at. */
  #siblingMoved(i: number): boolean {
    const { from, to } = this.#edges[i] as RouteEdge;
    const since = this.#lookedAt[i] as number;
    return [from, to].some((k) =>
      this.#adjEdges[k]?.some(
        (j) => (this.#friend[j] as number) >= 3 && (this.#ledAt[j] as number) > since,
      ),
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
    const hasTrunk = this.#hasTrunkSibs;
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
        out[i] = base + (hasArr[i] === run ? seg * this.#leastShare : seg);
      }
      for (let i = Math.max(0, iR + 1); i < len; i++) {
        const cur = coords[i] as number;
        const prev = i > 0 ? (coords[i - 1] as number) : hiVal;
        const seg = cur - Math.max(prev, hiVal);
        const base = i - 1 > iR ? (out[i - 1] as number) : 0;
        out[i] = base + (i > 0 && hasArr[i - 1] === run ? seg * this.#leastShare : seg);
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
    if (startNode.groupBorder) {
      scSBoxX0 = W;
      scSBoxX1 = -1;
      scSBoxY0 = H;
      scSBoxY1 = -1;
    } else {
      const xMin = startNode.labelArea
        ? Math.min(startNode.area.x, startNode.labelArea.x)
        : startNode.area.x;
      const xMax = startNode.labelArea
        ? Math.max(
            startNode.area.x + startNode.area.width,
            startNode.labelArea.x + startNode.labelArea.width,
          )
        : startNode.area.x + startNode.area.width;
      const yMin = startNode.labelArea
        ? Math.min(startNode.area.y, startNode.labelArea.y)
        : startNode.area.y;
      const yMax =
        (startNode.labelArea
          ? Math.max(
              startNode.area.y + startNode.area.height,
              startNode.labelArea.y + startNode.labelArea.height,
            )
          : startNode.area.y + startNode.area.height) + NODE_BOTTOM_CLEAR;
      scSBoxX0 = Math.max(0, lowerBound(xs, xMin) - 1);
      scSBoxX1 = Math.min(W - 1, lowerBound(xs, xMax + 1e-9));
      scSBoxY0 = Math.max(0, lowerBound(ys, yMin) - 1);
      scSBoxY1 = Math.min(H - 1, lowerBound(ys, yMax + 1e-9));
    }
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
    let heapSize = 0;

    for (const [start, costs] of starts) {
      const sy = pToY[start] as number;
      const sx = pToX[start] as number;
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
          h += more * BEND * this.#leastShare;
        }
        const f = cost + h;
        if (f > cutoff) continue;
        const state = start * 4 + d;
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
          crossCnt += shared !== 0 ? SHARED_CROSS : 1;
        }
      }
    }
    poolStraightCrossRun[scKey] = run;
    poolStraightCrossVal[scKey] = crossCnt;
    return poolStraightCrossVal[scKey] as number;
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

  /** How many dotted rails (not of the link's own pair of nodes) run straight through crossing `w` across heading `d`. */
  #dottedAcross(w: number, d: number): number {
    if (this.#grid.vertexUse[w] === 0) return 0;
    const list = this.#grid.vertexRoutes[w];
    if (!list) return 0;
    let count = 0;
    for (let m = 0; m < list.length; m++) {
      const other = list[m] as number;
      const route = other >> 4;
      if (this.#friend[route] === 2 || this.#edgeStyle[route] !== DOTTED) continue;
      const otherOn = other & 3;
      if (otherOn !== ((other >> 2) & 3) || (otherOn & 1) === (d & 1)) continue;
      count++;
    }
    return count;
  }

  /**
   * How far a rail drawn to node `k` reaches from the crossing of the grid it is led to: the edge of the
   * station and 2 (`cutAtStation`), the line under its labels where it meets the node from below, 2
   * from a zone's border. `heading`: the way the rail leaves the node (`arriving` false) or reaches it.
   */
  #endReach(k: number, heading: number, arriving: boolean): number {
    const n = this.#nodes[k] as RouteNode;
    if (n.groupBorder) return 2;
    if (arriving ? heading === UP : heading === DOWN) {
      return n.area.y + n.area.height + 2 - (n.station.y + n.station.height / 2);
    }
    return ((heading & 1) === 0 ? n.station.width : n.station.height) / 2 + 2;
  }

  /**
   * The dotted crossings (`#dottedAcross`) of a straight stretch of a dotted link that stand nearer than
   * `DOTTED_CLEAR` to where the stretch begins or ends: its corners, and the ends of the link as drawn
   * (`#endReach`). `leg`: the crossings of the stretch from its far end back to where it begins, its
   * first and last none of its own (a corner, or the start); `fromStart`: it begins at the start of the
   * link. `end`: the crossing the stretch ends at, -1 where it does not end there yet (it goes on, and
   * only `leg[0]` is new), the goal `goal` where the link ends there, heading `nd`. Each crossing is
   * counted once: at itself where it is near where the stretch begins, else where the stretch ends.
   */
  #dottedJoints(
    leg: readonly number[],
    fromStart: boolean,
    end: number,
    goal: boolean,
    d: number,
    nd: number,
    edge: RouteEdge,
  ): number {
    const { xs, ys, pToX, pToY } = this.#grid;
    const apart = (a: number, b: number): number =>
      Math.abs((xs[pToX[a] as number] as number) - (xs[pToX[b] as number] as number)) +
      Math.abs((ys[pToY[a] as number] as number) - (ys[pToY[b] as number] as number));
    const begin = leg[leg.length - 1] as number;
    const reachStart = fromStart ? this.#endReach(edge.from, d, false) : 0;
    const back = (w: number): number => apart(w, begin) - reachStart;
    let count = 0;
    if (end < 0) {
      const p = leg[0] as number;
      const c = this.#dottedAcross(p, d);
      if (c > 0 && back(p) < DOTTED_CLEAR) count += c;
      return count;
    }
    const reachEnd = goal ? this.#endReach(edge.to, nd, true) : 0;
    for (let j = end === leg[0] ? 1 : 0; j < leg.length - 1; j++) {
      const w = leg[j] as number;
      if (apart(w, end) - reachEnd >= DOTTED_CLEAR) break;
      const c = this.#dottedAcross(w, d);
      if (c > 0 && back(w) >= DOTTED_CLEAR) count += c;
    }
    return count;
  }

  /**
   * `#dottedJoints` for the search, at state `state` (crossing `p`, reached heading `d`) going on with
   * heading `nd`, to the goal `goal` where the link ends there (-1 where not): the stretch it is on,
   * back from `p` along the way that led there (`poolCameFrom`), as far as it matters.
   */
  #dottedHere(
    state: number,
    p: number,
    d: number,
    nd: number,
    goal: number,
    edge: RouteEdge,
  ): number {
    const { xs, ys, pToX, pToY } = this.#grid;
    const apart = (a: number, b: number): number =>
      Math.abs((xs[pToX[a] as number] as number) - (xs[pToX[b] as number] as number)) +
      Math.abs((ys[pToY[a] as number] as number) - (ys[pToY[b] as number] as number));
    const cameFrom = poolCameFrom;
    const straight = nd === d;
    if (straight && goal < 0) {
      if (this.#dottedAcross(p, d) === 0) return 0;
    } else if (!straight) {
      // nothing to count unless a dotted rail crosses the stretch near its end
      let near = false;
      for (let s = state; !near; ) {
        const prev = cameFrom[s] as number;
        if (prev === -1 || (prev & 3) !== d) break;
        const u = prev >> 2;
        if (apart(u, p) >= DOTTED_CLEAR) break;
        near = this.#dottedAcross(u, d) > 0;
        s = prev;
      }
      if (!near) return 0;
    }
    // the stretch back to where it begins; past `DOTTED_CLEAR` and the furthest an end reaches, where
    // it begins no longer matters
    const leg = [p];
    let fromStart = false;
    for (let s = state; ; ) {
      const prev = cameFrom[s] as number;
      if (prev === -1) {
        fromStart = true;
        break;
      }
      const u = prev >> 2;
      leg.push(u);
      if ((prev & 3) !== d || apart(u, p) > DOTTED_CLEAR + 200) break;
      s = prev;
    }
    let count = 0;
    if (straight) count += this.#dottedJoints(leg, fromStart, -1, false, d, nd, edge);
    if (!straight) count += this.#dottedJoints(leg, fromStart, p, false, d, nd, edge);
    else if (goal >= 0) count += this.#dottedJoints(leg, fromStart, goal, true, d, nd, edge);
    return count;
  }

  /**
   * `#dottedHere` for a way that is there (`#priceOf`): at its `k`th crossing, reached heading `d` and
   * left heading `nd`, the last before its goal where `last`; `d0` the heading it starts with.
   */
  #dottedAlong(
    path: readonly number[],
    k: number,
    d: number,
    nd: number,
    d0: number,
    last: boolean,
    edge: RouteEdge,
  ): number {
    const { xs, ys, pToX, pToY, W } = this.#grid;
    const apart = (a: number, b: number): number =>
      Math.abs((xs[pToX[a] as number] as number) - (xs[pToX[b] as number] as number)) +
      Math.abs((ys[pToY[a] as number] as number) - (ys[pToY[b] as number] as number));
    // the heading the way reached its `j`th crossing with, as the search keeps it (the start's: `d0`)
    const reached = (j: number): number =>
      j === 0 ? d0 : headingOf(path[j - 1] as number, path[j] as number, W);
    const p = path[k] as number;
    const straight = nd === d;
    if (straight && !last) {
      if (this.#dottedAcross(p, d) === 0) return 0;
    } else if (!straight) {
      let near = false;
      for (let j = k; !near && j > 0; j--) {
        if (reached(j - 1) !== d) break;
        const u = path[j - 1] as number;
        if (apart(u, p) >= DOTTED_CLEAR) break;
        near = this.#dottedAcross(u, d) > 0;
      }
      if (!near) return 0;
    }
    const leg = [p];
    let fromStart = false;
    for (let j = k; ; j--) {
      if (j === 0) {
        fromStart = true;
        break;
      }
      const u = path[j - 1] as number;
      leg.push(u);
      if (reached(j - 1) !== d || apart(u, p) > DOTTED_CLEAR + 200) break;
    }
    let count = 0;
    if (straight) count += this.#dottedJoints(leg, fromStart, -1, false, d, nd, edge);
    if (!straight) count += this.#dottedJoints(leg, fromStart, p, false, d, nd, edge);
    else if (last) {
      count += this.#dottedJoints(leg, fromStart, path[k + 1] as number, true, d, nd, edge);
    }
    return count;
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

  /** The state that ends the cheapest way for `edge` that costs no more than `maxCost`; -1 for none. */
  #search(edge: RouteEdge, ctx: Prepared, maxCost: number): number {
    const { run, starts, goals, startX, startY, goal, goalX, goalY } = ctx;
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
    const hasTrunk = this.#hasTrunkSibs;
    const leastShare = this.#leastShare;
    const hasClosed = this.#hasClosed;
    const dotted = this.#dotted;
    const legRooms = poolLegRooms;
    const legLanes = poolLegLanes;

    const cStartY = startNode.mountedAxis !== 'y' ? startY : -1;
    const cGoalY = goalNode.mountedAxis !== 'y' ? goalY : -1;
    const cStartX = startNode.mountedAxis !== 'x' ? startX : -1;
    const cGoalX = goalNode.mountedAxis !== 'x' ? goalX : -1;
    const eFrom = edge.from;
    const eTo = edge.to;
    const maxIx = W - 1;
    const maxIy = grid.H - 1;
    const bendUnit = BEND * leastShare;

    let heapSize = this.#seedStarts(starts, goalX, goalY, goalIsBorder, startOpenTag, cutoff);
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
          let ch = l;
          let cc = heapCost[l] as number;
          const rc = heapCost[l + 1] as number;
          if (rc < cc) {
            ch = l + 1;
            cc = rc;
          }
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

      const p = state >> 2;
      const iy = pToY[p] as number;
      const ix = pToX[p] as number;

      const d = state & 3;
      const cost = best[state] as number;
      const leaving = st === startOpenTag;
      if (
        !leaving &&
        goalRun[p] === run &&
        (goalIsBorder || ((d & 1) === 0 ? ix === goalX : iy === goalY)) &&
        Number.isFinite(poolGoalCost[p * 4 + d] as number)
      ) {
        return state;
      }

      const revD = (d + 2) & 3;
      const cameZone =
        (d & 1) === 0
          ? (lvlZone[d === RIGHT ? p - 1 : p] as number)
          : (upZone[d === DOWN ? p - W : p] as number);
      const rowIsCenter = iy === cStartY || iy === cGoalY;
      const colIsCenter = ix === cStartX || ix === cGoalX;
      const vUse = !leaving ? (vertexUse[p] as number) : 0;
      let splitDone = false;
      const isNearEnd =
        (ix >= scSEndX0 && ix <= scSEndX1 && iy >= scSEndY0 && iy <= scSEndY1) ||
        (ix >= scGEndX0 && ix <= scGEndX1 && iy >= scGEndY0 && iy <= scGEndY1);
      // still in the node it leaves: it turns only once out of it, so that it leaves by the side whose door it
      // paid for (a turn inside, on a line of the ports, would be drawn from that side's end)
      let inStart = false;
      if (
        !leaving &&
        eFrom !== eTo &&
        ix >= scSBoxX0 &&
        ix <= scSBoxX1 &&
        iy >= scSBoxY0 &&
        iy <= scSBoxY1
      ) {
        inStart =
          d === RIGHT
            ? ix < maxIx && lvlBlock[p] === eFrom
            : d === LEFT
              ? ix > 0 && lvlBlock[p - 1] === eFrom
              : d === DOWN
                ? iy < maxIy && upBlock[p] === eFrom
                : iy > 0 && upBlock[p - W] === eFrom;
      }

      const ndEnd = leaving ? d + 1 : 4;
      for (let nd = leaving ? d : 0; nd < ndEnd; nd++) {
        if (nd === revD || (inStart && nd !== d)) continue;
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
            if (ix <= 0) continue;
            nx = ix - 1;
            q = p - 1;
            stretch = p - 1;
          }
          const blocker = lvlBlock[stretch] as number;
          if (blocker !== -1) {
            if (
              blocker === -2 ||
              (blocker !== eFrom && blocker !== eTo) ||
              grid.level.door[stretch] === 0 ||
              !throughOwn(edge, blocker, ix, nx, startX, goalX)
            ) {
              continue;
            }
          }
          if (hasClosed && poolClosedRun0[stretch] === run) continue;
          step =
            ((rowIsCenter ? lvlPlain[stretch] : lvlFull[stretch]) as number) *
            (homeMult[(lvlZone[stretch] as number) + 1] as number);
          if (hasTrunk && poolTrunkRun[stretch * 4 + nd] === run)
            step *= shareOf(poolTrunkOn[stretch * 4 + nd] as number);
        } else {
          if (nd === DOWN) {
            if (iy >= maxIy) continue;
            ny = iy + 1;
            q = p + W;
            stretch = p;
          } else {
            if (iy <= 0) continue;
            ny = iy - 1;
            q = p - W;
            stretch = p - W;
          }
          const blocker = upBlock[stretch] as number;
          if (blocker !== -1) {
            if (
              blocker === -2 ||
              (blocker !== eFrom && blocker !== eTo) ||
              grid.upright.door[stretch] === 0 ||
              !throughOwn(edge, blocker, iy, ny, startY, goalY)
            ) {
              continue;
            }
          }
          if (hasClosed && poolClosedRun1[stretch] === run) continue;
          step =
            ((colIsCenter ? upPlain[stretch] : upFull[stretch]) as number) *
            (homeMult[(upZone[stretch] as number) + 1] as number);
          if (hasTrunk && poolTrunkRun[stretch * 4 + nd] === run)
            step *= shareOf(poolTrunkOn[stretch * 4 + nd] as number);
        }

        // the line the way runs on, as far as it has: the room its stretches leave, and its lanes
        const line = isUp === 0 ? grid.level : grid.upright;
        const here = line.use[stretch] === 0 ? 1 : this.#lanesOn(line, isUp, stretch);
        const lr = line.rooms;
        const s4 = stretch << 2;
        let room0 = lr[s4] as number;
        let room1 = lr[s4 + 1] as number;
        let firm0 = lr[s4 + 2] as number;
        let firm1 = lr[s4 + 3] as number;
        let lanes = here;
        let squeeze: number;
        if (leaving || nd !== d) {
          squeeze = lanes <= 1 ? 0 : squeezeOf(room0 + room1, firm0 + firm1, lanes);
        } else {
          const st4 = state << 2;
          const r0 = legRooms[st4] as number;
          const r1 = legRooms[st4 + 1] as number;
          const f0 = legRooms[st4 + 2] as number;
          const f1 = legRooms[st4 + 3] as number;
          const was = legLanes[state] as number;
          if (r0 < room0) room0 = r0;
          if (r1 < room1) room1 = r1;
          if (f0 < firm0) firm0 = f0;
          if (f1 < firm1) firm1 = f1;
          if (was > lanes) lanes = was;
          squeeze =
            lanes <= 1
              ? 0
              : squeezeOf(room0 + room1, firm0 + firm1, lanes) - squeezeOf(r0 + r1, f0 + f1, was);
        }

        // what the step costs beside its length: the room of its line, a border, a turn
        let extra = squeeze;
        const zone = (isUp === 0 ? lvlZone[stretch] : upZone[stretch]) as number;
        const share =
          vUse !== 0 && hasTrunk && poolTrunkRun[stretch * 4 + nd] === run
            ? shareOf(this.#alongAt(edge, p, revD, nd))
            : 1;
        if (
          vUse !== 0 &&
          hasTrunk &&
          poolFriendVertexRun[p] === run &&
          this.#meetsAgain(edge, p, revD, nd)
        ) {
          extra += CROSS * SHARED_CROSS;
        }
        if (zone !== cameZone && !leaving) extra += share * this.#borderCost(cameZone, zone);
        if (nd !== d) {
          extra += share * BEND;
          if (isNearEnd) extra += this.#endTurnExtra(eFrom, eTo, ix, iy, revD, nd);
        }
        let endExtra = 0;
        let isGoalHit = false;
        if (goalRun[q] === run && (goalIsBorder || (isUp === 0 ? nx === goalX : ny === goalY))) {
          const arrival = poolGoalCost[q * 4 + nd] as number;
          if (Number.isFinite(arrival)) {
            endExtra = arrival + (!goalIsBorder && nd === UP ? OWN_LABELS : 0);
            isGoalHit = true;
          }
        }
        if (leaving && !startIsBorder && nd === DOWN) endExtra += OWN_LABELS;

        let total = cost + (step + extra + endExtra);

        const next = (q << 2) | nd;
        const bestCap =
          (stamp[next] as number) >= startOpenTag
            ? (best[next] as number)
            : Number.POSITIVE_INFINITY;
        if (bestCap <= total) continue;
        // Where another way came to that crossing for less by what turning there can cost, all this one
        // could lead on to is had from that one for no more. Told without looking how the two go on,
        // so in one search of a thousand a way is missed that costs a little less.
        if (poolCameRun[q] === run && !isGoalHit) {
          const more = total - (poolCameFor[q] as number) - BEND;
          if (
            more >= 0 &&
            !(
              (nx >= scSEndX0 && nx <= scSEndX1 && ny >= scSEndY0 && ny <= scSEndY1) ||
              (nx >= scGEndX0 && nx <= scGEndX1 && ny >= scGEndY0 && ny <= scGEndY1)
            )
          ) {
            const by = poolCameBy[q] as number;
            const byZone =
              (by & 1) === 0 ? lvlZone[by === RIGHT ? q - 1 : q] : upZone[by === DOWN ? q - W : q];
            if (more >= (vertexUse[q] !== 0 ? CROSS : 0) + (byZone !== zone ? BORDER : 0)) continue;
          }
        }

        let bendRem = 0;
        if (!goalIsBorder && !isGoalHit) {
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
          bendRem = more * bendUnit;
        }
        const h = isGoalHit
          ? 0
          : (hDistX[nx] as number) + (hDistY[ny] as number) + minGoalExtra + bendRem;
        if (total + h > cutoff) continue;

        if ((isUp === 0 ? lvlNearUse[stretch] : upNearUse[stretch]) !== 0) {
          const crowd =
            (isUp === 0 ? poolFriendCrowdRun0 : poolFriendCrowdRun1)[stretch] !== run &&
            line.unrelCrowdDirty[stretch] === 0
              ? (line.unrelCrowd[stretch] as number)
              : this.#laneCrowd(isUp, stretch, run);
          step *= 1 + crowd;
          total = cost + (step + extra + endExtra);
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
              crossCnt = this.#crossingsAt(
                state,
                p,
                d,
                nd,
                (maxAllowed - total) / (CROSS * share) + 1e-9,
              );
            }
            if (nd !== d && !vStrOnly) crossCnt += CLASH * this.#clashesAt(p, d, nd);
            if (crossCnt > 0) {
              total = cost + (step + extra + CROSS * share * crossCnt + endExtra);
              if (total >= bestCap || total + h > cutoff) continue;
            }
          }
        }
        if (dotted && !leaving) {
          const dj = this.#dottedHere(state, p, d, nd, isGoalHit ? q : -1, edge);
          if (dj > 0) {
            total += CROSS * DOTTED_JOINT * share * dj;
            if (total >= bestCap || total + h > cutoff) continue;
          }
        }
        if (isGoalHit && total + 1e-6 < cutoff) cutoff = total + 1e-6;

        const f = total + h;
        stamp[next] = openTag;
        best[next] = total;
        cameFrom[next] = state;
        const n4 = next << 2;
        legRooms[n4] = room0;
        legRooms[n4 + 1] = room1;
        legRooms[n4 + 2] = firm0;
        legRooms[n4 + 3] = firm1;
        legLanes[next] = lanes;
        if (poolCameRun[q] !== run || total < (poolCameFor[q] as number)) {
          poolCameRun[q] = run;
          poolCameFor[q] = total;
          poolCameBy[q] = nd;
        }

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

    return -1;
  }
}
