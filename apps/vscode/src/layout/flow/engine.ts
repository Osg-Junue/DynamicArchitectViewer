/**
 * The search for an arrangement, and the final coordinates (`Engine`).
 *
 * Where things are, by method (the class keeps them in this order only roughly):
 * - Set up once from the model: the fields and the `constructor` (copies, groups written `like`,
 *   shared boxes, peers, nodes on borders, and the switches of the fast packing).
 * - The arrangement: `reindex` (the one way a box's two orders become places `pp`/`pm`),
 *   `partsOf` (which box of a copy stands for which of the head of its leaders), `setLayered`,
 *   `setVariant`, `flatten`, `keep` (note and bring back), `usePiece`, `rel`, `unstacked`,
 *   `leftRing`, `crossed`, `stackLike` and `stackRuns` (groups written `like` that the search left
 *   beside one another, piles that cross or stand in a ring), `liveColumns` (the piles that stand
 *   as the one column each is),
 *   `inside`, `alikePairs`, `hasPin`, `kidsOf`, `coreKids`, `boxesOf`, `setMembers`, `has`.
 * - Packing the fast way, from caches kept per box: `fillBoxes`, `setActive`, `verifyBoxes`,
 *   `updateX`, `rulesXFast` (with `tieColumns`: a pile packed as one column), `updateY`,
 *   `dirtyYGroup`, `ensureXCap`; the full rules it stands for: `gapX`, `gapY`, `consX`, `consY`,
 *   `rulesX`, `longest` (`packing.test.ts` holds the two to the same places).
 * - Solving and judging a subtree: `solve`, `ensureNodeIndex`, `rebuildNodeIndex`, `indexByY`,
 *   `indexByX`; `cost` (with `directionCost`, `astrayCost`, `isTurn`: which way a line leads),
 *   `roundabout`, `cut`, `blockedFast`, `blocked`, `hitH`, `hitV`, `deadRoom`; `evaluate` (both),
 *   `over`.
 * - The search: `arrangeAll`, `arrangeRoot`, `arrangeFree`, `arrangeLayered`, `tryPlaces`,
 *   `candidates`, `fitOrder`, `flowOrder`, `stagesOf`, `variants`, `mayTurn`, `foldToFit`;
 *   `improveAll`, `improveFree`, `improveLayered`, `improvePins`, `foldIfTooLarge`; the longest
 *   line tried shorter, a child `held` where it stands: `reachLines`, `turnTowards`, `nodesIn`.
 * - The final coordinates: `finish` (network simplex, labels, groups drawn alike: a pile one
 *   variable across from the start, `columnRep`; nodes on borders; rectangles).
 *
 * What the caches assume (a wrong reuse changes costs, and so pictures):
 * - A change to what `solve` reads of a box (its two orders, which children are active, its
 *   direction, the sides of its border nodes) is followed by `reindex` before the next `solve`,
 *   directly or through `setLayered` and `setVariant`; `reindex` marks the box and its ancestors
 *   dirty (`dirtyYGroup`). `usePiece` and `arrangeFree` mark them themselves, and the function
 *   `keep` returns marks every box. Without that, `updateX`/`updateY` results that no longer hold
 *   stay in use.
 * - `fillBoxes` compares the boxes of a subtree with those of the last fast `solve` of the same
 *   subtree (`lastSolveS`, `lastSolveLen`, `listBuf`). With the same boxes and no node moved,
 *   `solve` returns early and the node index (`byY*`, `byX*`, `node*Lo/Hi`) stays as it is; with the
 *   same boxes, the index is to be sorted again along the axes nodes moved on; otherwise it is to
 *   be rebuilt. A fast `solve` only notes which (`nodeIndexDirty`, `pending*`), and the index is
 *   brought up to date where it is read (`ensureNodeIndex`: by `cost` before it counts the nodes a
 *   line runs through, and by `hitH`, `hitV`), so that a cost cut short never builds it. A reader
 *   of the index that does not call `ensureNodeIndex` first reads the nodes of an older solution.
 * - `active` is written by `setActive` alone, which counts the changes (`activeStamp`). While the
 *   count is the one `fillBoxes` last listed the boxes of the same subtree at (`filledStamp`), it
 *   answers "the same boxes" without walking them, and `cost` takes the unused room from what it
 *   noted of them (`listNodes`, `emptyBuf`, `nEmpty`), exact after a fast `solve` only, where every
 *   side is a whole number. A write of `active` past `setActive` leaves a stale list in use: the
 *   option `verifyCaches` (tests) walks the boxes again and adds the room up box by box, and throws
 *   where either differs.
 * - `cost` reuses what it worked out per line (`lastHit`), the crossings (`lastCrossings`) and
 *   what the lines back cost (`lastRound`) only when it last ran on the same subtree after a fast
 *   `solve`, and no node has moved since (`lastCostValid`, `lastCostS`): `solve` clears that
 *   whenever a node moves or the boxes differ, `rulesX` clears it with `lastSolveFast`, and a line
 *   that turns between rows (`sweepTurnMark`, `curHasSweepTurn`, set by `rulesX`/`rulesXFast`)
 *   stops the reuse.
 * - The order of segments of the last cost (`ordBuf`, `lastSegS`, `lastSegN`) is only where the
 *   next sort starts: any order is right, the speed depends on it.
 * - `cost` with a cutoff (`evaluate(s, cutoff)`, the cost a caller takes an arrangement under)
 *   returns infinity as soon as what it has added and a bound of the rest pass the cutoff (`cut`):
 *   right only while every term of the cost is nonnegative (every parameter is, and so are the
 *   unused room and the coordinates the hints read) and the bounds (`tailLB`, `edgeLB`) repeat the
 *   terms of the cost as it adds them. A new term that can be negative, or a bound changed apart
 *   from its term, throws away arrangements as good as the one kept, and changes pictures: with
 *   `verifyCaches`, every cut works the whole cost out again and throws where it is not above the
 *   cutoff. A cut cost leaves nothing to reuse (`lastCostValid` false).
 * - Which piles stand as one column (`columnLive`) is worked out again from the orders at hand
 *   by every packing that ties them and by `finish` (`liveColumns`): it is never reused.
 * - `prm.likeOff`, `prm.usePeers`, `prm.useShared`, `prm.ahead` and `prm.aheadFix` are switched
 *   while another picture is made (`layoutWith`): read them where they are used, never once ahead.
 *   Nothing kept depends on them: `updateX`/`updateY` read none, and `cost` reuses of a line only
 *   what stands in its way and what it crosses, never what it pays for its direction.
 */
import {
  EMPTY_GROUP_CONTENT,
  GROUP_HEADER,
  groupHeaderHeight,
  type Layout,
  ORIGIN,
  type Rect,
  rectRecord,
  zoneNeededWidth,
} from '../metrics';
import { type TwinPair, topPieces } from './alike';
import { leadsAstray } from './judge';
import type { Edge, Model } from './model';
import { networkSimplex } from './networkSimplex';
import {
  acrossOrder,
  downOrder,
  foldRows,
  insertionSortIdx,
  insertionSortIdxBounded,
  quicksortIdx,
  sortIdxByKey,
} from './order';
import type { FlowParams } from './params';
import * as P from './params';

// Module copies of the constants the inner loops read. Read as imports, they made the search about a
// fifth slower where the code runs unbundled, as in the tests and in measurements; bundled code
// (preview, CLI) is the same either way.
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const CY = P.CY;
const LEFT = P.LEFT;
const NH = P.NH;
const NW = P.NW;
const PAD = P.PAD;
const PIN_CLEAR = P.PIN_CLEAR;
const PIN_CORNER = P.PIN_CORNER;
const PIN_INSET = P.PIN_INSET;
const RIGHT = P.RIGHT;

interface Cons {
  tail: number[];
  head: number[];
  len: number[];
  /** 1 where the constraint keeps a child from its box's near border. */
  nearBorder: number[];
  /** 1 where the constraint is the width or height of a box. */
  extent: number[];
  /**
   * 1 where the constraint only asks that a line between two boxes standing one above the other
   * does not end to the left of its start. Such a rule gives way to groups drawn alike.
   */
  soft: number[];
}

/**
 * A pile of groups written `like` one another as the one column it is drawn as, in its parent or in
 * a box drawn like that parent (`Engine.columns`).
 */
interface Column {
  box: number;
  /** In the order written: the first stands on top. */
  members: number[];
  /**
   * The variables across that are one in the column, as `first, other, ...`: the left (and the
   * right of a group) of each member and of every box inside it, with those of the first member.
   */
  vars: Int32Array;
}

/** Optional switches for `Engine`, used by tests to exercise the reference packing paths. */
export interface EngineOptions {
  /** Set `false` to disable the cached X packing (`updateX`, `rulesXFast`, `blockedFast`). */
  fastX?: boolean;
  /** Set `false` to disable the integer-gap Y packing (`updateY`, exact integer crossing checks). */
  intGapY?: boolean;
  /**
   * Set `true` to work out again what the caches of the fast packing answer with (the boxes of a
   * subtree, the unused room) and throw where the two differ. Slow; for tests only.
   */
  verifyCaches?: boolean;
}

/**
 * The search for an arrangement. Each box (a group, or the root 0) orders its children twice, as a
 * sequence pair: `P[g]` and `M[g]`, with `pp[c]` and `pm[c]` a child's places in them. A child that
 * comes first in both stands left of the other, one that comes first in `P` only stands above it
 * (`rel`). A box may instead be laid in stages (`layered[g]`, the stages in `ranks[g]`), in the
 * direction `orient[g]` (see `setLayered`), its two orders then written from the stages.
 * `solve(s)` packs the subtree of `s` from these orders into `gx`, `gr` (left, right) and `gy`,
 * `gb` (top, bottom), with `s` at 0, 0; `cost(s)` judges the result, and the search keeps the
 * orders that cost least. `finish` works the final rectangles out, the labels counted.
 */
export class Engine {
  readonly m: Model;
  readonly prm: FlowParams;
  readonly P: number[][];
  readonly M: number[][];
  readonly pp: Int32Array;
  readonly pm: Int32Array;
  readonly layered: Uint8Array;
  readonly orient: Uint8Array;
  readonly ranks: number[][][];
  /** Which boxes take part in the packing: written by `setActive` alone. */
  private readonly active: Uint8Array;
  readonly gx: Float64Array;
  readonly gr: Float64Array;
  readonly gy: Float64Array;
  readonly gb: Float64Array;
  readonly axisBuf: Uint8Array;
  readonly areaBuf: Float64Array;
  readonly rootIso: Uint8Array;
  readonly piece: Int32Array;
  pieces: number[][] = [];
  pieceLined: boolean[] = [];
  readonly memb: Int32Array;
  membId = 0;
  /** Names and labels only count for the final coordinates, so that typing one rearranges nothing. */
  withLabels = false;
  /** 1 for a box with a line of the flow between two of its own direct nodes. */
  readonly hasInnerFlow: Uint8Array;
  /** For a node on the border of its group: 0 left, 1 right, 2 top, 3 bottom; -1 for all other boxes. */
  readonly pinSide: Int8Array;
  /** The row a child stands in, when its box is folded into rows; whether it starts or ends that row. */
  readonly bandOf: Int32Array;
  readonly rowHead: Uint8Array;
  readonly rowTail: Uint8Array;
  /** A box of groups that is laid in stages folded into rows, and its children without any line. */
  readonly rowsOfGroups: Uint8Array;
  readonly isoOf: Array<number[] | undefined>;
  /** How many boxes hold a single line of children too large for the screen: what can be folded. */
  lines = 0;
  /** A child that the improvement passes leave where it stands (-1: none). */
  held = -1;
  /** True when at least one border-mounted node exists in the model. */
  private readonly hasAnyPin: boolean;
  readonly pinsOf: Array<number[] | undefined>;
  /** Pairs of sibling groups built the same way that stand at the same stage of the flow, the one written first named first. */
  readonly copies: Array<[number, number]> = [];
  /** Pairs of sibling groups written `like` one another, the one written first named first. */
  readonly alike: Array<[number, number]> = [];
  /**
   * The groups written `like` one another under one parent of which every pair is in `alike`, in
   * the order written: each pile is to stand as one column.
   */
  readonly piles: number[][] = [];
  /** Two piles of one box (indexes into `piles`): their columns must not cross (`crossed`). */
  private readonly pilePairs: Array<[number, number]> = [];
  /**
   * Each pile as one column, in its parent and in every box drawn like that parent: the search
   * packs it as one (`tieColumns`), and `finish` makes its variables one (`columnRep`), wherever
   * it stands as a column (`liveColumns`).
   */
  private readonly columns: Column[] = [];
  /** Two columns of one box (indexes into `columns`). */
  private readonly columnPairs: Array<[number, number]> = [];
  /** 1 for a column whose members stand one above the other in order, as one column can. */
  private readonly columnLive: Uint8Array;
  /**
   * How many times the last `finish` drew the rule of groups written `like` broken, read on its
   * rectangles (`misdrawnAlike`): a pair not drawn at one size with the same inside, a pair that
   * stands one above the other out of one column. `flow2d.ts` counts it with `unstacked`.
   */
  misdrawn = 0;
  /**
   * How many lines of the flow the last `finish` drew against the rule of the arrows
   * (`FlowParams.ahead`): to the left or straight up, read on its rectangles.
   */
  astray = 0;
  /** The boxes shared by sibling groups drawn alike, each with the groups that share it. */
  readonly sharedBoxes: Array<{ box: number; users: number[] }> = [];
  /** For a shared box, and for each line between it and one of its groups: its number, from 1. */
  readonly isShared: Int32Array;
  readonly sharedLine: Int32Array;
  /** The group each follower follows (`Model.followers`); -1 for a box that follows none. */
  readonly leadOf: Int32Array;
  /** For a group drawn alike with others: each of the others, and which child stands for which. */
  readonly peers = new Map<
    number,
    Array<{ box: number; to: Map<number, number>; written: boolean }>
  >();
  readonly ordBuf: Int32Array;
  readonly minxBuf: Float64Array;
  /**
   * Whether the search may pack boxes the fast way (`updateX`, `updateY`, `rulesXFast`,
   * `blockedFast`) instead of by the full rules (`consX`, `consY`, `rulesX`, `blocked`), which
   * must give the same places: the gaps are whole numbers, and for X none is so large that the
   * per-group cache would miss a rule. True with the default gaps. (No line ends at a phantom: the
   * ids of the empty places kept for groups drawn alike cannot be written in a line.)
   */
  private readonly intGapY: boolean;
  private readonly fastX: boolean;
  /** Pre-allocated scratch buffers for hierarchical Y/X solves and zero-alloc rulesX. */
  private readonly yDirty: Uint8Array;
  private readonly yH: Float64Array;
  private readonly yRel: Float64Array;
  private readonly yOrdBuf: Int32Array;
  private readonly xDirty: Uint8Array;
  private readonly xW: Float64Array;
  private readonly xRel: Float64Array;
  private readonly xHasIn: Uint8Array;
  private readonly xEdgeH: Array<Int32Array | undefined>;
  private readonly xEdgeL: Array<Float64Array | undefined>;
  private readonly vOwner: Int32Array;
  private readonly vStart: Int32Array;
  private readonly vEnd: Int32Array;
  private readonly listBuf: Int32Array;
  private readonly boxSt: Int32Array;
  private listLen = 0;
  /**
   * The lines inside a folded box that turn from the end of a row to the start of the next: marked
   * with the current `sweepStamp` by rulesX and rulesXFast, read by cost.
   */
  private readonly sweepTurnMark: Int32Array;
  private sweepStamp = 0;
  private readonly flowBuf: Int32Array;
  private readonly tripBuf: Int32Array;
  private readonly stillBuf: Int32Array;
  private readonly rxX: Float64Array;
  private readonly rxMark: Int32Array;
  private rxReachStamp = 0;
  private readonly rxSt: Int32Array;
  private readonly rxInSt: Int32Array;
  private rxRaiseStamp = 0;
  private readonly rxExtraHead: Int32Array;
  private readonly rxExtraMark: Int32Array;
  private readonly rxExtraTo: Int32Array;
  private readonly rxExtraLen: Float64Array;
  private readonly rxExtraNext: Int32Array;
  private rxExtraStamp = 0;
  /** Packed sorted node arrays and O(1) per-node two-pointer band ranges for hitH / hitV. */
  private readonly nodesBuf: Int32Array;
  private readonly byYId: Int32Array;
  private readonly byYTop: Float64Array;
  private readonly byYLeft: Float64Array;
  private readonly byXId: Int32Array;
  private readonly byXLeft: Float64Array;
  private readonly byXTop: Float64Array;
  private nNodes = 0;
  private readonly nodeYLo: Int32Array;
  private readonly nodeYHi: Int32Array;
  private readonly nodeXLo: Int32Array;
  private readonly nodeXHi: Int32Array;
  /** Pre-allocated scratch buffers for cost() axis tracking and packed crossing sweep. */
  private readonly touchedBuf: Int32Array;
  private readonly segAy: Float64Array;
  private readonly segBy: Float64Array;
  private readonly segMaxX: Float64Array;
  private readonly pMinX: Float64Array;
  private readonly pMaxX: Float64Array;
  private readonly pMinY: Float64Array;
  private readonly pMaxY: Float64Array;
  private readonly pAy: Float64Array;
  private readonly pBy: Float64Array;
  private readonly pDx: Float64Array;
  private readonly pDy: Float64Array;
  private readonly pC: Float64Array;
  private lastSegS = -1;
  private lastSegN = -1;
  /** Exact reuse state across consecutive solve()/cost() calls when node geometry is unchanged. */
  private lastSolveS = -1;
  private lastSolveLen = -1;
  private lastSolveFast = false;
  /** Counts the changes to `active` (`setActive`); `fillBoxes` notes the count it last listed the boxes at. */
  private activeStamp = 0;
  private filledStamp = -1;
  /**
   * Of the boxes last listed by `fillBoxes`: how many are nodes, and the groups other than the
   * subtree's own with no active child (`emptyBuf`, `nEmpty`).
   */
  private listNodes = 0;
  private readonly emptyBuf: Int32Array;
  private nEmpty = 0;
  /** Every box of the subtree was listed by the last `fillBoxes`: both ends of a line inside it are in `memb`. */
  private allListed = false;
  private readonly verifyCaches: boolean;
  private curHasSweepTurn = false;
  private lastCostValid = false;
  private lastCostS = -1;
  private lastCrossings = 0;
  private readonly lastHit: Int32Array;
  /** The lines back of the last cost, and what they cost besides their length (`roundabout`). */
  private readonly backBuf: Int32Array;
  private lastRound = 0;
  /**
   * What the node index needs since the last `solve`, done where it is read (`ensureNodeIndex`):
   * to be built anew from the `pendingNN` nodes listed at `pendingStamp`, or sorted again along
   * the axes nodes moved on.
   */
  private nodeIndexDirty = false;
  private pendingRebuild = false;
  private pendingNN = 0;
  private pendingStamp = 0;
  private pendingSortY = false;
  private pendingSortX = false;
  /** Which nodes were in the last solution. */
  readonly nodeMark: Int32Array;
  nodeStamp = 0;
  /** True while a solution is only searched for: rules are then written without what `finish` reads. */
  lean = false;
  /**
   * While `finish` runs: for each pair of groups written `like` that it will make the same, the
   * box of the original that each box of the copy takes the place of (`shareRules`).
   */
  private copyMaps: Array<Map<number, number>> | undefined;
  evals = 0;

  constructor(m: Model, prm: FlowParams, options?: EngineOptions) {
    this.m = m;
    this.prm = prm;
    const n = m.n;
    this.nodeMark = new Int32Array(n);
    this.P = Array.from({ length: n }, () => []);
    this.M = Array.from({ length: n }, () => []);
    this.pp = new Int32Array(n);
    this.pm = new Int32Array(n);
    this.layered = new Uint8Array(n);
    this.orient = new Uint8Array(n);
    this.ranks = Array.from({ length: n }, () => []);
    this.active = new Uint8Array(n).fill(1);
    this.emptyBuf = new Int32Array(n);
    this.gx = new Float64Array(n);
    this.gr = new Float64Array(n);
    this.gy = new Float64Array(n);
    this.gb = new Float64Array(n);
    this.axisBuf = new Uint8Array(4 * n);
    this.areaBuf = new Float64Array(n);
    this.memb = new Int32Array(n);
    this.hasInnerFlow = new Uint8Array(n);
    for (const e of m.edges) {
      if (e.kind === 0 && e.cu === e.u && e.cv === e.v && !m.isGroup[e.u] && !m.isGroup[e.v])
        this.hasInnerFlow[e.lca] = 1;
    }
    this.leadOf = new Int32Array(n).fill(-1);
    for (const [a, list] of m.followers) for (const f of list) this.leadOf[f.target] = a;
    for (const [a, list] of m.followers) {
      const members = [
        { box: a, fromLead: new Map((m.kids[a] as number[]).map((k) => [k, k])), written: true },
        ...list.map((f) => ({ box: f.target, fromLead: f.map, written: f.written })),
      ];
      for (const x of members) {
        const toLead = new Map<number, number>();
        for (const [ka, kx] of x.fromLead) toLead.set(kx, ka);
        const others = this.peers.get(x.box) ?? [];
        for (const y of members) {
          if (y === x) continue;
          const to = new Map<number, number>();
          for (const [kx, ka] of toLead) {
            const ky = y.fromLead.get(ka);
            if (ky !== undefined) to.set(kx, ky);
          }
          others.push({ box: y.box, to, written: x.written && y.written });
        }
        this.peers.set(x.box, others);
      }
    }
    {
      // The stage of a child in its box: one after the last sibling that feeds it. A static line or a
      // response feeds only a child that no line of the flow reaches.
      const fedBy: number[][] = Array.from({ length: n }, () => []);
      const reached = new Uint8Array(n);
      const between = (e: Edge): boolean => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
      for (const e of m.edges) if (e.kind === 0 && between(e)) reached[e.cv] = 1;
      // Every sibling a line comes from, whatever the line and as it is written (`feeds`): two
      // copies fed from the same place stand at the same stage, even when a line also runs from
      // one copy to the other, the place answers a copy by the other half of a two-way line, or by
      // a line written back, or a line from a copy closes a loop.
      const sources: Array<Set<number>> = Array.from({ length: n }, () => new Set<number>());
      for (const [cu, cv] of m.feeds) (sources[cv] as Set<number>).add(cu);
      // The siblings a line of the flow comes from, the way the flow runs: a static line makes no
      // stage of a pipeline, nor does the way back of a two-way line, kept where the way it is
      // written closes a loop (`reply`).
      const flowFrom: number[][] = Array.from({ length: n }, () => []);
      for (const e of m.edges) {
        if (e.kind === 1 || !between(e)) continue;
        if (e.kind === 0 && !e.reply) (flowFrom[e.cv] as number[]).push(e.cu);
        if (e.kind !== 0 && reached[e.cv]) continue;
        (fedBy[e.cv] as number[]).push(e.cu);
      }
      const stage = new Int32Array(n).fill(-1);
      const depth = (c: number): number => {
        if ((stage[c] as number) >= 0) return stage[c] as number;
        stage[c] = 0; // a child met again on its own way back counts as the start
        let d = 0;
        for (const f of fedBy[c] as number[]) d = Math.max(d, depth(f) + 1);
        stage[c] = d;
        return d;
      };
      /** Whether the flow leads from `earlier` to `later`, straight or by way of other siblings. */
      const follows = (later: number, earlier: number): boolean => {
        const seen = new Set<number>([later]);
        const queue = [later];
        for (let h = 0; h < queue.length; h++) {
          for (const f of flowFrom[queue[h] as number] as number[]) {
            if (f === earlier) return true;
            if (!seen.has(f)) {
              seen.add(f);
              queue.push(f);
            }
          }
        }
        return false;
      };
      /** Stages of a pipeline: one only follows the other in the flow, and nothing feeds both. */
      const serial = (a: number, b: number): boolean =>
        ![...(sources[a] as Set<number>)].some(
          (c) => c !== b && (sources[b] as Set<number>).has(c),
        ) &&
        (follows(a, b) || follows(b, a));
      /**
       * Box p and every box drawn like it (its leader, and every box that follows one of them),
       * each as the map from the children of p to its own. With `copies`, only the boxes a `like`
       * makes so (copies, copies of copies, their counterparts inside copies): not twins.
       */
      const drawnLike = (p: number, copies = false): Array<Map<number, number>> => {
        let up = new Map<number, number>((m.kids[p] as number[]).map((k) => [k, k]));
        let root = p;
        for (
          let lead = this.leadOf[root] as number;
          lead >= 0;
          lead = this.leadOf[root] as number
        ) {
          const entry = (m.followers.get(lead) ?? []).find((f) => f.target === root);
          if (copies && !entry?.written) break;
          const back = new Map<number, number>();
          for (const [kl, kf] of entry?.map ?? []) back.set(kf, kl);
          const next = new Map<number, number>();
          for (const [k, at] of up) {
            const to = back.get(at);
            if (to !== undefined) next.set(k, to);
          }
          up = next;
          root = lead;
        }
        const out: Array<Map<number, number>> = [];
        const down = (box: number, map: Map<number, number>): void => {
          out.push(map);
          for (const f of m.followers.get(box) ?? []) {
            if (copies && !f.written) continue;
            const next = new Map<number, number>();
            for (const [k, at] of map) {
              const to = f.map.get(at);
              if (to !== undefined) next.set(k, to);
            }
            down(f.target, next);
          }
        };
        down(root, up);
        return out;
      };
      this.isShared = new Int32Array(n);
      this.sharedLine = new Int32Array(Math.max(1, m.edges.length));
      const classes = new Map<number, number[]>();
      const written = new Set<number>();
      const found: Array<{ box: number; users: number[]; lines: number[] }> = [];
      for (const tp of m.twinPairs) {
        if (!tp.siblings) continue;
        const members = classes.get(tp.a) ?? [tp.a];
        members.push(tp.b);
        classes.set(tp.a, members);
        if (tp.written) written.add(tp.a);
      }
      // Copies of one original that stand under one parent, the original elsewhere, stand there as
      // copies of one another do: they are a class of their own in that parent.
      const apart = new Map<string, number[]>();
      for (const tp of m.twinPairs) {
        if (tp.siblings || !tp.written) continue;
        const key = `${tp.a} ${m.parent[tp.b]}`;
        apart.set(key, [...(apart.get(key) ?? []), tp.b]);
      }
      for (const list of apart.values()) {
        if (list.length < 2) continue;
        const key = -1 - (list[0] as number);
        classes.set(key, list);
        written.add(key);
      }
      for (const [lead, members] of classes) {
        // in the order they are written: the first stands on top
        members.sort((a, b) => a - b);
        let drawnAlike = false;
        // Groups written `like` one another stand in a row only where every two of them are
        // stages of a pipeline, under their parent and under every box drawn like it where both
        // are (a box that lacks one of the two asks nothing of them); otherwise all of them stand
        // one above the other.
        let pile = written.has(lead) && prm.likeStack > 0;
        if (pile) {
          // a twin of the parent is no copy: its lines make no stage of a pipeline here
          const maps = drawnLike(m.parent[members[0] as number] as number, true);
          // The order is that of the box where their likes are written, whichever box leads:
          // a copy takes them with the rest of its original's inside.
          for (const map of maps) {
            const there = members.map((x) => map.get(x) ?? -1);
            if (there.some((x) => x < 0 || m.phantom[x])) continue;
            if (!there.some((x) => (m.likeOf[x] as number) >= 0)) continue;
            const at = new Map(members.map((x, i) => [x, there[i] as number]));
            members.sort((a, b) => (at.get(a) as number) - (at.get(b) as number));
            break;
          }
          let row = true;
          for (let i = 0; row && i < members.length; i++) {
            for (let j = i + 1; row && j < members.length; j++) {
              for (const map of maps) {
                const a = map.get(members[i] as number);
                const b = map.get(members[j] as number);
                if (a === undefined || b === undefined || m.phantom[a] || m.phantom[b]) continue;
                if (!serial(a, b)) {
                  row = false;
                  break;
                }
              }
            }
          }
          pile = !row;
        }
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const a = members[i] as number;
            const b = members[j] as number;
            if (pile) {
              this.alike.push([a, b]);
              drawnAlike = true;
            } else {
              const shared = [...(sources[a] as Set<number>)].some(
                (c) => c !== b && (sources[b] as Set<number>).has(c),
              );
              if (shared || depth(a) === depth(b)) {
                this.copies.push([a, b]);
                drawnAlike = true;
              }
            }
          }
        }
        if (pile) this.piles.push(members.slice());
        if (!drawnAlike || prm.shared <= 0) continue;
        // A sibling that two or more of them have lines with, and that feeds none of them.
        const inClass = new Set(members);
        const users = new Map<number, Set<number>>();
        const feeds = new Set<number>();
        const ends = (e: Edge): [number, number] | undefined => {
          if (!between(e)) return undefined;
          if (inClass.has(e.cu) && !inClass.has(e.cv)) return [e.cv, e.cu];
          if (inClass.has(e.cv) && !inClass.has(e.cu)) return [e.cu, e.cv];
          return undefined;
        };
        for (const e of m.edges) {
          const pair = ends(e);
          if (!pair) continue;
          const set = users.get(pair[0]) ?? new Set<number>();
          set.add(pair[1]);
          users.set(pair[0], set);
          if (e.kind === 0 && e.cu === pair[0]) feeds.add(pair[0]);
        }
        for (let ei = 0; ei < m.edges.length; ei++) {
          const pair = ends(m.edges[ei] as Edge);
          if (!pair || feeds.has(pair[0])) continue;
          const [box] = pair;
          const set = users.get(box) as Set<number>;
          if (set.size < 2) continue;
          let entry = found.find((f) => f.box === box);
          if (!entry) {
            entry = { box, users: [...set].sort((a, b) => a - b), lines: [] };
            found.push(entry);
          }
          if (entry.users.includes(pair[1])) entry.lines.push(ei);
        }
      }
      // Each shared box costs a layout and a drawing of the lines: those with the most lines first.
      found.sort((a, b) => b.lines.length - a.lines.length || a.box - b.box);
      for (const f of found.slice(0, prm.sharedTries)) {
        this.sharedBoxes.push({ box: f.box, users: f.users });
        this.isShared[f.box] = this.sharedBoxes.length;
        for (const ei of f.lines) this.sharedLine[ei] = this.sharedBoxes.length;
      }
      // Each pile is one column, in its parent and in every box drawn like that parent.
      for (const pile of this.piles) {
        for (const map of drawnLike(m.parent[pile[0] as number] as number)) {
          const members = pile.map((x) => map.get(x));
          if (members.some((x) => x === undefined)) continue;
          const of = (members as number[]).map((x) => this.partsOf(x));
          const first = of[0] as { root: number; parts: Map<number, number> };
          if (of.some((o) => o.root !== first.root)) continue;
          const vars: number[] = [];
          for (const [r, a] of first.parts) {
            for (let k = 1; k < of.length; k++) {
              const b = (of[k] as { parts: Map<number, number> }).parts.get(r);
              if (b === undefined || b === a) continue;
              vars.push(2 * a, 2 * b);
              if (m.isGroup[a]) vars.push(2 * a + 1, 2 * b + 1);
            }
          }
          const box = m.parent[members[0] as number] as number;
          this.columns.push({ box, members: members as number[], vars: Int32Array.from(vars) });
        }
      }
      for (let i = 0; i < this.columns.length; i++) {
        for (let j = i + 1; j < this.columns.length; j++) {
          if ((this.columns[i] as Column).box === (this.columns[j] as Column).box)
            this.columnPairs.push([i, j]);
        }
      }
    }
    this.columnLive = new Uint8Array(this.columns.length);
    for (let i = 0; i < this.piles.length; i++) {
      for (let j = i + 1; j < this.piles.length; j++) {
        const pi = this.piles[i] as number[];
        const pj = this.piles[j] as number[];
        if (m.parent[pi[0] as number] === m.parent[pj[0] as number]) this.pilePairs.push([i, j]);
      }
    }
    this.bandOf = new Int32Array(n);
    this.rowHead = new Uint8Array(n);
    this.rowTail = new Uint8Array(n);
    this.rowsOfGroups = new Uint8Array(n);
    this.isoOf = new Array(n).fill(undefined);
    // A node on the border stands outermost in its group, on the side its lines leave by.
    this.pinSide = new Int8Array(n).fill(-1);
    this.pinsOf = new Array(n).fill(undefined);
    let anyPin = false;
    for (let k = 1; k < n; k++) {
      if (!m.mounted[k]) continue;
      anyPin = true;
      const g = m.parent[k] as number;
      let ins = 0;
      let outs = 0;
      for (const e of m.edges) {
        if (e.kind !== 0) continue;
        if (e.v === k && !this.inside(e.u, g)) ins++;
        if (e.u === k && !this.inside(e.v, g)) outs++;
      }
      this.pinSide[k] = outs > ins ? 1 : 0;
      const list = this.pinsOf[g] ?? [];
      list.push(k);
      this.pinsOf[g] = list;
    }
    for (const list of this.pinsOf)
      list?.sort((a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b);
    // A group drawn like another takes the sides of its border nodes from that group (reindex).
    // Where the like is written, they stand on one side in that group's order too, whatever the
    // order of their own lines. Groups that are only found to be copies give no rule up: their
    // border nodes keep the order of their own lines.
    if (anyPin && m.followers.size > 0) {
      const done = new Uint8Array(n);
      const orderPins = (a: number): void => {
        if (done[a]) return;
        done[a] = 1;
        const lead = this.pinsOf[a];
        for (const f of m.followers.get(a) ?? []) {
          const pins = this.pinsOf[f.target];
          if (f.written && lead && pins) {
            const at = new Map<number, number>();
            lead.forEach((k, i) => {
              const kb = f.map.get(k);
              if (kb !== undefined) at.set(kb, i);
            });
            pins.sort((p, q) => (at.get(p) ?? lead.length) - (at.get(q) ?? lead.length));
          }
          orderPins(f.target);
        }
      };
      for (const a of m.followers.keys()) if (!m.isFollower[a]) orderPins(a);
    }
    this.hasAnyPin = anyPin;
    this.ordBuf = new Int32Array(Math.max(1, m.edges.length));
    this.minxBuf = new Float64Array(Math.max(1, m.edges.length));
    this.verifyCaches = options?.verifyCaches === true;
    this.intGapY =
      options?.intGapY !== false &&
      Number.isInteger(prm.gapLinked) &&
      Number.isInteger(prm.gapBox) &&
      Number.isInteger(prm.gapFlowY) &&
      Number.isInteger(prm.gapPeerY);
    const minGapX = Math.min(prm.gapBox, prm.gapLinked, prm.gapFlowX, prm.gapPeerX);
    const maxGapX = Math.max(prm.gapBox, prm.gapLinked, prm.gapFlowX, prm.gapPeerX);
    this.fastX =
      options?.fastX !== false &&
      Number.isInteger(prm.gapLinked) &&
      Number.isInteger(prm.gapBox) &&
      Number.isInteger(prm.gapFlowX) &&
      Number.isInteger(prm.gapPeerX) &&
      minGapX >= 0 &&
      NW + minGapX >= maxGapX;
    this.yDirty = new Uint8Array(n).fill(1);
    this.yH = new Float64Array(n);
    this.yRel = new Float64Array(n);
    this.yOrdBuf = new Int32Array(n);
    this.xDirty = new Uint8Array(n).fill(1);
    this.xW = new Float64Array(n);
    this.xRel = new Float64Array(n);
    this.xHasIn = new Uint8Array(n);
    this.xEdgeH = new Array(n).fill(undefined);
    this.xEdgeL = new Array(n).fill(undefined);
    const nv = 2 * n;
    this.vOwner = new Int32Array(nv);
    this.vStart = new Int32Array(nv);
    this.vEnd = new Int32Array(nv);
    for (let b = 0; b < n; b++) {
      if (m.isGroup[b]) {
        this.vOwner[2 * b] = b;
        if (b > 0) this.vOwner[2 * b + 1] = m.parent[b] as number;
      } else {
        this.vOwner[2 * b] = m.parent[b] as number;
      }
    }
    this.listBuf = new Int32Array(n);
    this.boxSt = new Int32Array(n);
    const maxE = Math.max(1, m.edges.length);
    this.sweepTurnMark = new Int32Array(maxE);
    this.flowBuf = new Int32Array(maxE);
    this.tripBuf = new Int32Array(maxE);
    this.stillBuf = new Int32Array(maxE);
    this.rxX = new Float64Array(nv);
    this.rxMark = new Int32Array(nv);
    this.rxSt = new Int32Array(nv);
    this.rxInSt = new Int32Array(nv);
    this.rxExtraHead = new Int32Array(nv);
    this.rxExtraMark = new Int32Array(nv);
    // the extra rules of a packing: one for each line, two for each pair of a column's variables
    const tieRules = this.columns.reduce((sum, c) => sum + c.vars.length, 0);
    this.rxExtraTo = new Int32Array(maxE + tieRules);
    this.rxExtraLen = new Float64Array(maxE + tieRules);
    this.rxExtraNext = new Int32Array(maxE + tieRules);
    this.nodesBuf = new Int32Array(n);
    this.byYId = new Int32Array(n);
    this.byYTop = new Float64Array(n);
    this.byYLeft = new Float64Array(n);
    this.byXId = new Int32Array(n);
    this.byXLeft = new Float64Array(n);
    this.byXTop = new Float64Array(n);
    this.nodeYLo = new Int32Array(n);
    this.nodeYHi = new Int32Array(n);
    this.nodeXLo = new Int32Array(n);
    this.nodeXHi = new Int32Array(n);
    this.touchedBuf = new Int32Array(n);
    this.segAy = new Float64Array(maxE);
    this.segBy = new Float64Array(maxE);
    this.segMaxX = new Float64Array(maxE);
    this.pMinX = new Float64Array(maxE);
    this.pMaxX = new Float64Array(maxE);
    this.pMinY = new Float64Array(maxE);
    this.pMaxY = new Float64Array(maxE);
    this.pAy = new Float64Array(maxE);
    this.pBy = new Float64Array(maxE);
    this.pDx = new Float64Array(maxE);
    this.pDy = new Float64Array(maxE);
    this.pC = new Float64Array(maxE);
    this.lastHit = new Int32Array(maxE);
    this.backBuf = new Int32Array(maxE);
    // Top-level parts joined by lines form one piece; each piece is laid out on its own. Parts
    // that hold groups written alike stay together, so that the groups can be made the same. The
    // rule is the one twins are found by (`topPieces`): twins at the top level share a piece.
    this.rootIso = new Uint8Array(n);
    this.piece = new Int32Array(n).fill(-1);
    {
      const root = m.kids[0] as number[];
      const top = topPieces(n, m.parent, m.edges, m.twinPairs);
      const byLead = new Map<number, number[]>();
      for (const c of root) {
        const r = top[c] as number;
        const l = byLead.get(r) ?? [];
        l.push(c);
        byLead.set(r, l);
      }
      const lined = (members: number[]): boolean => members.some((c) => m.connected[c]);
      // The diagram is the first piece in which lines join top-level parts. A part that stands
      // alone, with lines inside it only, comes after, so that adding one moves nothing; then the
      // bare parts by name.
      const order = (members: number[]): number =>
        !lined(members) ? 2 : members.length > 1 ? 0 : 1;
      this.pieces = [...byLead.values()].sort((x, y) => {
        const lx = order(x);
        const ly = order(y);
        if (lx !== ly) return lx - ly;
        if (lx < 2) return (x[0] as number) - (y[0] as number);
        return (m.ids[x[0] as number] as string) < (m.ids[y[0] as number] as string) ? -1 : 1;
      });
      this.pieceLined = this.pieces.map(lined);
      this.pieces.forEach((members, i) => {
        for (const c of members) this.piece[c] = i;
      });
      this.usePiece(0);
    }
  }

  private dirtyYGroup(g: number): void {
    const parent = this.m.parent;
    const yd = this.yDirty;
    const xd = this.xDirty;
    for (let x = g; x >= 0 && (!yd[x] || !xd[x]); x = parent[x] as number) {
      yd[x] = 1;
      xd[x] = 1;
    }
  }

  private ensureXCap(g: number, need: number): void {
    const cur = this.xEdgeH[g];
    if (cur && cur.length >= need) return;
    let cap = cur ? cur.length * 2 : 16;
    while (cap < need) cap *= 2;
    this.xEdgeH[g] = new Int32Array(cap);
    this.xEdgeL[g] = new Float64Array(cap);
  }

  /**
   * Computes relative child lefts, total width, and Hasse-reduced intra-group X constraints for group g,
   * stored directly in per-vertex contiguous slices (vStart[v]..vEnd[v] into xEdgeH[g]/xEdgeL[g]).
   */
  private updateX(g: number): void {
    const m = this.m;
    const kids = m.kids[g] as number[];
    const active = this.active;
    const isGroup = m.isGroup;
    const dirty = this.xDirty;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (active[k] && isGroup[k] && dirty[k]) this.updateX(k);
    }
    const ord = this.yOrdBuf;
    const pp = this.pp;
    let nk = 0;
    for (let i = kids.length - 1; i >= 0; i--) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const pk = pp[k] as number;
      let j = nk - 1;
      while (j >= 0 && (pp[ord[j] as number] as number) > pk) {
        ord[j + 1] = ord[j] as number;
        j--;
      }
      ord[j + 1] = k;
      nk++;
    }
    const pad = g === 0 ? 0 : PAD;
    const xW = this.xW;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const g2 = 2 * g;
    const g2r = g2 + 1;
    if (nk === 0) {
      const w = g === 0 ? 0 : EMPTY_GROUP_CONTENT.width + 2 * PAD;
      xW[g] = w;
      vStart[g2] = 0;
      if (w > 0) {
        this.ensureXCap(g, 1);
        (this.xEdgeH[g] as Int32Array)[0] = g2r;
        (this.xEdgeL[g] as Float64Array)[0] = w;
        vEnd[g2] = 1;
      } else {
        vEnd[g2] = 0;
      }
      dirty[g] = 0;
      return;
    }
    this.ensureXCap(g, ((nk * (nk - 1)) >> 1) + 2 * nk);
    const eh = this.xEdgeH[g] as Int32Array;
    const el = this.xEdgeL[g] as Float64Array;
    let ec = 0;
    const rx = this.xRel;
    const hasIn = this.xHasIn;
    for (let i = 0; i < nk; i++) {
      rx[ord[i] as number] = pad;
      hasIn[i] = 0;
    }
    const pm = this.pm;
    const nodeGap = this.layered[g] && this.orient[g] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
    const gapBox = this.prm.gapBox;
    const gapLinked = this.prm.gapLinked;
    const boxLinked = m.boxLinked;
    const mn = m.n;
    let maxRight = 0;
    for (let i = 0; i < nk; i++) {
      const a = ord[i] as number;
      const aGrp = isGroup[a] !== 0;
      const aRight = (rx[a] as number) + (aGrp ? (xW[a] as number) : NW);
      const rightPad = aRight + pad;
      if (rightPad > maxRight) maxRight = rightPad;
      const srcA = aGrp ? 2 * a + 1 : 2 * a;
      const sPos = ec;
      vStart[srcA] = sPos;
      const pmA = pm[a] as number;
      let minPm = 0x7fffffff;
      for (let j = i + 1; j < nk; j++) {
        const b = ord[j] as number;
        const pmB = pm[b] as number;
        if (pmA >= pmB) continue;
        if (pmB > minPm) continue;
        minPm = pmB;
        hasIn[j] = 1;
        const gap =
          aGrp || isGroup[b]
            ? boxLinked.has(a < b ? a * mn + b : b * mn + a)
              ? gapLinked
              : gapBox
            : nodeGap;
        eh[ec] = 2 * b;
        el[ec] = aGrp ? gap : NW + gap;
        ec++;
        const cand = aRight + gap;
        if (cand > (rx[b] as number)) rx[b] = cand;
      }
      if (ec === sPos) {
        eh[ec] = g2r;
        el[ec] = aGrp ? pad : NW + pad;
        ec++;
      }
      vEnd[srcA] = ec;
    }
    vStart[g2] = ec;
    for (let i = 0; i < nk; i++) {
      if (!hasIn[i]) {
        eh[ec] = 2 * (ord[i] as number);
        el[ec] = pad;
        ec++;
      }
    }
    vEnd[g2] = ec;
    xW[g] = maxRight;
    dirty[g] = 0;
  }

  /** Writes active boxes of subtree s into listBuf (preorder) and marks memb[]; returns true iff identical to last fast solve. */
  private fillBoxes(s: number): boolean {
    const m = this.m;
    const isGroup = m.isGroup;
    const kids = m.kids;
    const active = this.active;
    const list = this.listBuf;
    const st = this.boxSt;
    const memb = this.memb;
    // No box was set aside or taken back since the last fast solve of this subtree: its list,
    // `memb` and `membId` stand as they are (only `rulesX` writes them otherwise, and it clears
    // `lastSolveFast`).
    if (this.lastSolveFast && s === this.lastSolveS && this.filledStamp === this.activeStamp) {
      if (this.verifyCaches) this.verifyBoxes(s);
      return true;
    }
    const id = ++this.membId;
    let sameList = this.lastSolveFast && s === this.lastSolveS;
    const prevLen = this.lastSolveLen;
    const empty = this.emptyBuf;
    let nEmpty = 0;
    let nodes = 0;
    let top = 0;
    let len = 0;
    st[top++] = s;
    while (top > 0) {
      const g = st[--top] as number;
      if (sameList && (len >= prevLen || list[len] !== g)) sameList = false;
      list[len++] = g;
      memb[g] = id;
      if (isGroup[g]) {
        const kg = kids[g] as number[];
        const before = top;
        for (let i = 0; i < kg.length; i++) {
          const c = kg[i] as number;
          if (active[c]) st[top++] = c;
        }
        if (top === before && g !== s) empty[nEmpty++] = g;
      } else {
        nodes++;
      }
    }
    if (len !== prevLen) sameList = false;
    this.listLen = len;
    this.listNodes = nodes;
    this.nEmpty = nEmpty;
    this.allListed = len === ((m.tout[s] as number) - (m.tin[s] as number) + 1) >> 1;
    this.filledStamp = this.activeStamp;
    return sameList;
  }

  /** Sets a box aside (`0`) or takes it back (`1`): the one place `active` is written. */
  private setActive(b: number, on: 0 | 1): void {
    if (this.active[b] === on) return;
    this.active[b] = on;
    this.activeStamp++;
  }

  /** `verifyCaches`: the boxes of `s` listed again, against what `fillBoxes` kept of the last list. */
  private verifyBoxes(s: number): void {
    const m = this.m;
    const list = this.boxesOf(s);
    const nodes = list.filter((b) => !m.isGroup[b]).length;
    const empty = list.filter(
      (b) => b !== s && m.isGroup[b] && !(m.kids[b] as number[]).some((c) => this.active[c]),
    );
    const kept = Array.from(this.listBuf.subarray(0, this.listLen));
    const keptEmpty = Array.from(this.emptyBuf.subarray(0, this.nEmpty));
    if (
      kept.length !== list.length ||
      kept.some((b, i) => b !== list[i] || this.memb[b] !== this.membId) ||
      nodes !== this.listNodes ||
      this.allListed !==
        (list.length === ((m.tout[s] as number) - (m.tin[s] as number) + 1) >> 1) ||
      keptEmpty.length !== empty.length ||
      keptEmpty.some((b, i) => b !== empty[i])
    )
      throw new Error(`fillBoxes kept the boxes of ${m.ids[s] || 'the root'} after they changed`);
  }

  /**
   * Zero-allocation fast path for rulesX during search (lean=true, withLabels=false).
   * Uses hierarchical cached Hasse-reduced X-constraints and skips CSR/reach/raise whenever all
   * vertical flow/static edges already satisfy x[2*v] >= x[2*u] (a pitch more for a line of work
   * that leads up). `s` is a group (the root is one).
   */
  private rulesXFast(s: number, listLen: number): Float64Array {
    const m = this.m;
    const isGroup = m.isGroup;
    const parent = m.parent;
    const list = this.listBuf;
    const x = this.rxX;
    if (this.xDirty[s]) this.updateX(s);
    const xW = this.xW;
    const xRel = this.xRel;
    x[2 * s] = 0;
    x[2 * s + 1] = xW[s] as number;
    for (let idx = 1; idx < listLen; idx++) {
      const b = list[idx] as number;
      const xb = (x[2 * (parent[b] as number)] as number) + (xRel[b] as number);
      x[2 * b] = xb;
      if (isGroup[b]) x[2 * b + 1] = xb + (xW[b] as number);
    }
    // Groups written `like` that stand one above the other are packed as the one column they are
    // drawn as, before the lines ask anything.
    let exStamp = 0;
    let exLen = 0;
    if (this.columns.length > 0 && this.prm.likeOff <= 0) {
      exStamp = ++this.rxExtraStamp;
      exLen = this.tieColumns(s, x, exStamp);
      if (exLen < 0) {
        // given up: placed again from the caches, without the columns
        for (let idx = 1; idx < listLen; idx++) {
          const b = list[idx] as number;
          const xb = (x[2 * (parent[b] as number)] as number) + (xRel[b] as number);
          x[2 * b] = xb;
          if (isGroup[b]) x[2 * b + 1] = xb + (xW[b] as number);
        }
        x[2 * s + 1] = xW[s] as number;
        exStamp = ++this.rxExtraStamp;
        exLen = 0;
      }
    }

    const swStamp = ++this.sweepStamp;
    let hasTurn = false;
    const sweepTurnMark = this.sweepTurnMark;
    const rules = m.rulesEdges[s] as Int32Array;
    const eU = m.eU;
    const eV = m.eV;
    const eCu = m.eCu;
    const eCv = m.eCv;
    const eLca = m.eLca;
    const eKind = m.eKind;
    const memb = this.memb;
    const mId = this.membId;
    const pp = this.pp;
    const pm = this.pm;
    const layered = this.layered;
    const orient = this.orient;
    const bandOf = this.bandOf;
    const rowTail = this.rowTail;
    const rowHead = this.rowHead;
    const useShared = this.prm.useShared;
    const sharedLine = this.sharedLine;
    const staticRule = this.prm.staticRule;
    const flowBuf = this.flowBuf;
    const tripBuf = this.tripBuf;
    const stillBuf = this.stillBuf;
    const eWork = m.eWork;
    const ahead = this.prm.ahead > 0;
    const pitch = NW + this.prm.gapFlowX;
    let nFlow = 0;
    let nTrip = 0;
    let nStill = 0;
    let needRaise = false;
    // The lines of `rules` lie inside `s`: with every box of it listed, all of them count.
    const allListed = this.allListed;
    for (let ri = 0; ri < rules.length; ri++) {
      const ei = rules[ri] as number;
      const cu = eCu[ei] as number;
      const cv = eCv[ei] as number;
      if (
        (pp[cu] as number) < (pp[cv] as number)
          ? (pm[cu] as number) < (pm[cv] as number)
          : (pm[cv] as number) < (pm[cu] as number)
      )
        continue;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      if (!allListed && (memb[u] !== mId || memb[v] !== mId)) continue;
      const box = eLca[ei] as number;
      if (
        layered[box] &&
        (orient[box] as number) >= 2 &&
        (bandOf[cv] as number) > (bandOf[cu] as number)
      ) {
        if (bandOf[cv] === (bandOf[cu] as number) + 1 && rowTail[cu] === 1 && rowHead[cv] === 1) {
          sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (useShared > 0 && sharedLine[ei] === useShared) {
      } else {
        const kind = eKind[ei] as number;
        if (kind === 0) {
          let end = x[2 * u] as number;
          if (ahead && eWork[ei] === 0) tripBuf[nTrip++] = ei;
          else {
            flowBuf[nFlow++] = ei;
            // a line written one way that leads up ends a pitch to the right
            if (ahead && (pp[cv] as number) < (pp[cu] as number)) end += pitch;
          }
          if ((x[2 * v] as number) < end) needRaise = true;
        } else if (kind !== 1 && staticRule > 0) {
          stillBuf[nStill++] = ei;
          let end = x[2 * u] as number;
          if (ahead && eWork[ei] === 1 && (pp[cv] as number) < (pp[cu] as number)) end += pitch;
          if ((x[2 * v] as number) < end) needRaise = true;
        }
      }
    }
    this.curHasSweepTurn = hasTurn;
    if (!needRaise) return x;
    for (let i = 0; i < nTrip; i++) flowBuf[nFlow++] = tripBuf[i] as number;
    for (let i = 0; i < nStill; i++) flowBuf[nFlow++] = stillBuf[i] as number;

    // Traverse cached per-vertex contiguous adjacency directly (no CSR build).
    const xEdgeH = this.xEdgeH;
    const xEdgeL = this.xEdgeL;
    const vOwner = this.vOwner;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const stopV = 2 * s + 1;
    const mark = this.rxMark;
    const st = this.rxSt;
    const inSt = this.rxInSt;
    const extraHead = this.rxExtraHead;
    const extraMark = this.rxExtraMark;
    const extraTo = this.rxExtraTo;
    const extraLen = this.rxExtraLen;
    const extraNext = this.rxExtraNext;
    if (exStamp === 0) exStamp = ++this.rxExtraStamp;
    let rStamp = this.rxReachStamp;
    let qStamp = this.rxRaiseStamp;

    for (let fi = 0; fi < nFlow; fi++) {
      const ei = flowBuf[fi] as number;
      const a = 2 * (eU[ei] as number);
      const b = 2 * (eV[ei] as number);
      const xa = x[a] as number;
      const xb = x[b] as number;
      const step =
        ahead &&
        eWork[ei] === 1 &&
        (pp[eCv[ei] as number] as number) < (pp[eCu[ei] as number] as number)
          ? pitch
          : 0;
      if (xb <= xa) {
        // Inline reach(b, a): check if a is reachable from b without exceeding x[a].
        rStamp++;
        let top = 0;
        st[top++] = b;
        mark[b] = rStamp;
        let found = false;
        while (top > 0) {
          const v = st[--top] as number;
          if (v !== stopV) {
            const kStart = vStart[v] as number;
            const kEnd = vEnd[v] as number;
            if (kStart < kEnd) {
              const eh = xEdgeH[vOwner[v] as number] as Int32Array;
              for (let k = kStart; k < kEnd; k++) {
                const h = eh[k] as number;
                if (h === a) {
                  found = true;
                  break;
                }
                if (mark[h] !== rStamp) {
                  mark[h] = rStamp;
                  if ((x[h] as number) <= xa) st[top++] = h;
                }
              }
              if (found) break;
            }
          }
          if (extraMark[v] === exStamp) {
            for (let idx = extraHead[v] as number; idx !== -1; idx = extraNext[idx] as number) {
              const h = extraTo[idx] as number;
              if (h === a) {
                found = true;
                break;
              }
              if (mark[h] !== rStamp) {
                mark[h] = rStamp;
                if ((x[h] as number) <= xa) st[top++] = h;
              }
            }
            if (found) break;
          }
        }
        if (found) continue;
      }
      const idx = exLen++;
      extraTo[idx] = b;
      extraLen[idx] = step;
      extraNext[idx] = extraMark[a] === exStamp ? (extraHead[a] as number) : -1;
      extraMark[a] = exStamp;
      extraHead[a] = idx;
      if (xb < xa + step) {
        x[b] = xa + step;
        // Inline raise(b) with inSt dedup (guarantees top <= nv and avoids duplicate propagation).
        qStamp++;
        let top = 0;
        st[top++] = b;
        inSt[b] = qStamp;
        while (top > 0) {
          const v = st[--top] as number;
          inSt[v] = 0;
          const xv = x[v] as number;
          if (v !== stopV) {
            const kStart = vStart[v] as number;
            const kEnd = vEnd[v] as number;
            if (kStart < kEnd) {
              const own = vOwner[v] as number;
              const eh = xEdgeH[own] as Int32Array;
              const el = xEdgeL[own] as Float64Array;
              for (let k = kStart; k < kEnd; k++) {
                const h = eh[k] as number;
                const cand = xv + (el[k] as number);
                if ((x[h] as number) < cand) {
                  x[h] = cand;
                  if (inSt[h] !== qStamp) {
                    inSt[h] = qStamp;
                    st[top++] = h;
                  }
                }
              }
            }
          }
          if (extraMark[v] === exStamp) {
            for (let ei2 = extraHead[v] as number; ei2 !== -1; ei2 = extraNext[ei2] as number) {
              const h = extraTo[ei2] as number;
              const cand = xv + (extraLen[ei2] as number);
              if ((x[h] as number) < cand) {
                x[h] = cand;
                if (inSt[h] !== qStamp) {
                  inSt[h] = qStamp;
                  st[top++] = h;
                }
              }
            }
          }
        }
      }
    }
    this.rxReachStamp = rStamp;
    this.rxRaiseStamp = qStamp;
    return x;
  }

  /** Computes relative child tops and total height of group g and any dirty active descendant groups. */
  private updateY(g: number): void {
    const m = this.m;
    const kids = m.kids[g] as number[];
    const active = this.active;
    const isGroup = m.isGroup;
    const dirty = this.yDirty;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (active[k] && isGroup[k] && dirty[k]) this.updateY(k);
    }
    // Topological order u ≺ v for ABOVE/BELOW: pp[u] < pp[v], breaking ties by higher kids index.
    const ord = this.yOrdBuf;
    const pp = this.pp;
    let nk = 0;
    for (let i = kids.length - 1; i >= 0; i--) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const pk = pp[k] as number;
      let j = nk - 1;
      while (j >= 0 && (pp[ord[j] as number] as number) > pk) {
        ord[j + 1] = ord[j] as number;
        j--;
      }
      ord[j + 1] = k;
      nk++;
    }
    const pad = g === 0 ? 0 : PAD;
    const header = g === 0 ? 0 : GROUP_HEADER;
    const yH = this.yH;
    if (nk === 0) {
      yH[g] = g === 0 ? 0 : header + 2 * PAD + EMPTY_GROUP_CONTENT.height;
      dirty[g] = 0;
      return;
    }
    const ry = this.yRel;
    const loop = m.loop;
    const baseTop = pad + header;
    for (let i = 0; i < nk; i++) {
      const k = ord[i] as number;
      ry[k] = baseTop + (loop[k] as number);
    }
    const isLay = this.layered[g] !== 0;
    const orientG = this.orient[g] as number;
    const tightRows = this.prm.tightRows;
    const gapFlowY = this.prm.gapFlowY;
    const gapPeerY = this.prm.gapPeerY;
    const gapBox = this.prm.gapBox;
    const gapLinked = this.prm.gapLinked;
    const bandOf = this.bandOf;
    const pm = this.pm;
    const mn = m.n;
    const boxLinked = m.boxLinked;
    const linked = m.linked;
    let maxBot = 0;
    for (let i = 0; i < nk; i++) {
      const a = ord[i] as number;
      const aGrp = isGroup[a] !== 0;
      const aBot = (ry[a] as number) + (aGrp ? (yH[a] as number) : NH);
      const botPad = aBot + pad;
      if (botPad > maxBot) maxBot = botPad;
      const pmA = pm[a] as number;
      for (let j = i + 1; j < nk; j++) {
        const b = ord[j] as number;
        if (pmA < (pm[b] as number)) continue;
        let gap: number;
        if (aGrp || isGroup[b]) {
          gap = boxLinked.has(a < b ? a * mn + b : b * mn + a) ? gapLinked : gapBox;
        } else if (isLay) {
          gap = orientG === 1 || bandOf[a] !== bandOf[b] ? gapFlowY : gapPeerY;
        } else {
          gap =
            tightRows === 0 || linked.has(a < b ? a * mn + b : b * mn + a) ? gapFlowY : gapPeerY;
        }
        const cand = aBot + gap + (loop[b] as number);
        if (cand > (ry[b] as number)) ry[b] = cand;
      }
    }
    yH[g] = maxBot;
    dirty[g] = 0;
  }

  inside(b: number, s: number): boolean {
    const m = this.m;
    return (
      (m.tin[s] as number) <= (m.tin[b] as number) && (m.tout[b] as number) <= (m.tout[s] as number)
    );
  }

  /**
   * A group and a node inside it, as they stand in every group drawn alike with one that holds
   * the group: what one of them needs, the others are given too, so that they stay the same.
   */
  alikePairs(g: number, node: number): Array<[number, number]> {
    const m = this.m;
    const out: Array<[number, number]> = [];
    for (let q = g; q > 0; q = m.parent[q] as number) {
      const others = this.peers.get(q);
      if (!others) continue;
      const path: number[] = [];
      for (let x = node; x !== q; x = m.parent[x] as number) path.push(x);
      path.reverse();
      for (const other of others) {
        let to: Map<number, number> | undefined = other.to;
        let gTwin = q === g ? other.box : -1;
        let twin = -1;
        for (const x of path) {
          const y: number | undefined = to?.get(x);
          if (y === undefined) {
            twin = -1;
            break;
          }
          if (x === g) gTwin = y;
          twin = y;
          to = this.peers.get(x)?.find((e) => e.box === y)?.to;
        }
        if (gTwin > 0 && twin > 0 && this.has(gTwin) && this.has(twin)) out.push([gTwin, twin]);
      }
    }
    return out;
  }

  /** Whether a node stands on that side of the group (0 left, 1 right, 2 top, 3 bottom). */
  hasPin(g: number, side: number): boolean {
    const pins = this.pinsOf[g];
    if (!pins) return false;
    for (const k of pins) if (this.pinSide[k] === side) return true;
    return false;
  }

  /**
   * Horizontal span `[l, r]` of group `g` after left/right border-mounted nodes pull its sides
   * inward to their station centers, widened back within `g`'s solved footprint when needed so
   * the rendered frame stays at least `m.minW[g]` wide. Shared by `consY` (header wrapping) and
   * `finish` (final borders and pin placement) so header headroom always matches rendered width.
   */
  private renderedSpanX(
    g: number,
    left: Float64Array,
    right: Float64Array,
  ): { l: number; r: number; lefts: number[]; rights: number[] } {
    const pins = this.pinsOf[g];
    const lefts: number[] = [];
    const rights: number[] = [];
    if (pins && g > 0) {
      for (const k of pins) {
        if (!this.active[k]) continue;
        const side = this.pinSide[k];
        if (side === 0) lefts.push(k);
        else if (side === 1) rights.push(k);
      }
    }
    const baseL = left[g] as number;
    const baseR = right[g] as number;
    let l = baseL;
    let r = baseR;
    if (lefts.length > 0) {
      let x = left[lefts[0] as number] as number;
      for (let i = 1; i < lefts.length; i++) {
        const kx = left[lefts[i] as number] as number;
        if (kx < x) x = kx;
      }
      l = x + NW / 2;
    }
    if (rights.length > 0) {
      let x = left[rights[0] as number] as number;
      for (let i = 1; i < rights.length; i++) {
        const kx = left[rights[i] as number] as number;
        if (kx > x) x = kx;
      }
      r = x + NW / 2;
    }
    const minW = g === 0 ? 0 : (this.m.minW[g] as number);
    if (r - l < minW) {
      const maxR = baseR - (rights.length > 0 ? PIN_INSET : 0);
      if (rights.length > 0 && r < maxR) {
        r = Math.min(maxR, l + minW);
      }
      if (r - l < minW && lefts.length > 0) {
        const minL = baseL + PIN_INSET;
        l = Math.max(minL, r - minW);
      }
    }
    return { l, r, lefts, rights };
  }

  /**
   * The box at the head of the leaders of box x (x itself where it follows none), and for each box
   * of that one's subtree the box of x's subtree that stands for it: the arrangement x takes from
   * its leaders (`reindex`), child for child.
   */
  partsOf(x: number): { root: number; parts: Map<number, number> } {
    const m = this.m;
    const chain = [x];
    for (let l = this.leadOf[x] as number; l >= 0; l = this.leadOf[l] as number) chain.push(l);
    const root = chain[chain.length - 1] as number;
    let parts = new Map<number, number>();
    const all = (b: number): void => {
      parts.set(b, b);
      if (m.isGroup[b]) for (const k of m.kids[b] as number[]) all(k);
    };
    all(root);
    for (let i = chain.length - 2; i >= 0; i--) {
      const step = new Map<number, number>();
      const walk = (ga: number, gb: number): void => {
        step.set(ga, gb);
        const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
        for (const ka of entry ? (m.kids[ga] as number[]) : []) {
          const kb = entry?.map.get(ka);
          if (kb !== undefined) walk(ka, kb);
        }
      };
      walk(chain[i + 1] as number, chain[i] as number);
      const next = new Map<number, number>();
      for (const [r, at] of parts) {
        const to = step.get(at);
        if (to !== undefined) next.set(r, to);
      }
      parts = next;
    }
    return { root, parts };
  }

  /**
   * Whether the passes arrange the inside of box g: a follower is never arranged, it takes the
   * arrangement of its leader (`reindex`).
   */
  arranges(g: number): boolean {
    return this.leadOf[g] === -1;
  }

  /**
   * Writes the places `pp`/`pm` of the children of g from its two orders, and hands them to the
   * groups that follow g. A follower takes its arrangement from its leader whatever a pass wrote
   * into its own orders: it is indexed from the leader of its leader, so no pass can draw a copy
   * otherwise than its original.
   */
  reindex(g: number): void {
    let lead = g;
    while ((this.leadOf[lead] as number) >= 0) lead = this.leadOf[lead] as number;
    this.index(lead);
  }

  private index(g: number): void {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const pins = this.pinsOf[g];
    if (pins) {
      // tops above everything, bottoms below, lefts and rights beside the rest
      const tops: number[] = [];
      const lefts: number[] = [];
      const rights: number[] = [];
      const bottoms: number[] = [];
      for (const k of pins) {
        const sd = this.pinSide[k];
        (sd === 0 ? lefts : sd === 1 ? rights : sd === 2 ? tops : bottoms).push(k);
      }
      let i = 0;
      for (const k of tops) this.pp[k] = i++;
      for (const k of lefts) this.pp[k] = i++;
      for (const k of P) this.pp[k] = i++;
      for (const k of rights) this.pp[k] = i++;
      for (const k of bottoms) this.pp[k] = i++;
      i = 0;
      for (const k of bottoms) this.pm[k] = i++;
      for (let j = lefts.length - 1; j >= 0; j--) this.pm[lefts[j] as number] = i++;
      for (const k of M) this.pm[k] = i++;
      for (let j = rights.length - 1; j >= 0; j--) this.pm[rights[j] as number] = i++;
      for (const k of tops) this.pm[k] = i++;
    } else {
      for (let i = 0; i < P.length; i++) this.pp[P[i] as number] = i;
      for (let i = 0; i < M.length; i++) this.pm[M[i] as number] = i;
    }
    this.dirtyYGroup(g);
    const fl = this.m.followers.get(g);
    if (!fl) return;
    for (const f of fl) {
      const to = (k: number): number => f.map.get(k) as number;
      if (pins) {
        for (const k of pins) {
          const kb = f.map.get(k);
          if (kb !== undefined && (this.pinSide[kb] as number) >= 0)
            this.pinSide[kb] = this.pinSide[k] as number;
        }
      }
      this.layered[f.target] = this.layered[g] as number;
      this.orient[f.target] = this.orient[g] as number;
      for (const k of P) {
        const t = to(k);
        this.bandOf[t] = this.bandOf[k] as number;
        this.rowHead[t] = this.rowHead[k] as number;
        this.rowTail[t] = this.rowTail[k] as number;
      }
      this.rowsOfGroups[f.target] = this.rowsOfGroups[g] as number;
      this.isoOf[f.target] = this.isoOf[g]?.map(to);
      this.ranks[f.target] = (this.ranks[g] as number[][]).map((r) => r.map(to));
      this.P[f.target] = P.map(to);
      this.M[f.target] = M.map(to);
      this.index(f.target);
    }
  }

  /**
   * Puts the nodes of a box of nodes in one rank, where no line of the flow runs between them: a
   * shared box is no stage of the flow, so its nodes stand in one row or one column.
   */
  flatten(c: number): void {
    if (!this.layered[c] || this.rowsOfGroups[c] || (this.orient[c] as number) > 1) return;
    if (this.hasInnerFlow[c]) return;
    const ranks = this.ranks[c] as number[][];
    if (ranks.length < 2) return;
    this.ranks[c] = [ranks.flat()];
    this.setLayered(c);
  }

  /** Notes the arrangement as it stands; the function returned brings it back. */
  keep(): () => void {
    const lists = (from: number[][]): number[][] => from.map((a) => a.slice());
    const P = lists(this.P);
    const M = lists(this.M);
    const ranks = this.ranks.map(lists);
    const iso = this.isoOf.map((a) => a?.slice());
    const arrays = [
      this.pp,
      this.pm,
      this.layered,
      this.orient,
      this.pinSide,
      this.bandOf,
      this.rowHead,
      this.rowTail,
      this.rowsOfGroups,
    ];
    const kept = arrays.map((a) => a.slice());
    return () => {
      for (let g = 0; g < P.length; g++) {
        this.P[g] = (P[g] as number[]).slice();
        this.M[g] = (M[g] as number[]).slice();
        this.ranks[g] = lists(ranks[g] as number[][]);
        this.isoOf[g] = iso[g]?.slice();
      }
      arrays.forEach((a, i) => {
        a.set(kept[i] as typeof a);
      });
      this.yDirty.fill(1);
      this.xDirty.fill(1);
    };
  }

  /** How sibling a stands to sibling b. */
  rel(a: number, b: number): number {
    if ((this.pp[a] as number) < (this.pp[b] as number)) {
      return (this.pm[a] as number) < (this.pm[b] as number) ? LEFT : ABOVE;
    }
    return (this.pm[b] as number) < (this.pm[a] as number) ? RIGHT : BELOW;
  }

  /**
   * How many pairs of groups written `like` one another, among the boxes being laid out, do not
   * stand one above the other, and how many pairs of piles of one box cannot both be columns
   * (`crossed`). Breaking that rule costs more than any diagram's lines (`likeStack`), but the
   * search looks at a limited number of places: it can end so.
   */
  unstacked(): number {
    if (this.alike.length === 0) return 0;
    const placed = new Set(this.boxesOf(0));
    let apart = 0;
    for (const [a, b] of this.alike) {
      if (placed.has(a) && placed.has(b) && this.rel(a, b) !== ABOVE) apart++;
    }
    return apart + this.crossed((b) => placed.has(b));
  }

  /** Whether the groups of a pile that are present stand one above the other in the order written. */
  private inOrder(pile: readonly number[], present: (b: number) => boolean): boolean {
    let last = -1;
    for (const x of pile) {
      if (!present(x)) continue;
      if (last >= 0 && this.rel(last, x) !== ABOVE) return false;
      last = x;
    }
    return true;
  }

  /**
   * Which of the piles `lists` that stand in order (`ordered`), two of one box paired in `pairs`,
   * cannot all be columns. A pile leads to another where one of its groups stands left of one of
   * the other's: as columns it would stand left of the other. Piles that lead to one another,
   * straight (two that cross) or round a ring of three or more, would each stand left of itself:
   * their rules across would turn in a circle. Returns `reach`, with `reach[i * k + j]` 1 where
   * pile i leads to pile j, straight or through others; undefined where no pile leads back to
   * itself, as in every arrangement that keeps the rule.
   */
  private leftRing(
    lists: readonly (readonly number[])[],
    pairs: ReadonlyArray<readonly [number, number]>,
    ordered: ArrayLike<number | boolean>,
    present: (b: number) => boolean,
  ): Uint8Array | undefined {
    const k = lists.length;
    const next: Array<number[] | undefined> = [];
    const into = new Int32Array(k);
    let leads = 0;
    const lead = (from: number, to: number): void => {
      const list = next[from];
      if (list) list.push(to);
      else next[from] = [to];
      into[to] = (into[to] as number) + 1;
      leads++;
    };
    for (const [i, j] of pairs) {
      if (!ordered[i] || !ordered[j]) continue;
      let ij = false;
      let ji = false;
      for (const a of lists[i] as readonly number[]) {
        if (!present(a)) continue;
        for (const b of lists[j] as readonly number[]) {
          if (!present(b)) continue;
          const r = this.rel(a, b);
          if (r === LEFT) ij = true;
          else if (r === RIGHT) ji = true;
        }
        if (ij && ji) break;
      }
      if (ij) lead(i, j);
      if (ji) lead(j, i);
    }
    if (leads < 2) return undefined;
    // piles that nothing leads to, taken away one by one: all go where none leads back to itself
    const free: number[] = [];
    for (let i = 0; i < k; i++) if (into[i] === 0) free.push(i);
    for (let f = 0; f < free.length; f++) {
      for (const j of next[free[f] as number] ?? []) {
        into[j] = (into[j] as number) - 1;
        if (into[j] === 0) free.push(j);
      }
    }
    if (free.length === k) return undefined;
    const reach = new Uint8Array(k * k);
    for (let s = 0; s < k; s++) {
      const stack = [...(next[s] ?? [])];
      while (stack.length > 0) {
        const v = stack.pop() as number;
        if (reach[s * k + v]) continue;
        reach[s * k + v] = 1;
        for (const w of next[v] ?? []) stack.push(w);
      }
    }
    return reach;
  }

  /**
   * How many pairs of piles of one box, among the boxes present, cannot both be columns: they lead
   * to one another (`leftRing`), straight or round a ring of piles.
   */
  crossed(present: (b: number) => boolean): number {
    if (this.pilePairs.length === 0) return 0;
    const ordered = this.piles.map((p) => this.inOrder(p, present));
    const reach = this.leftRing(this.piles, this.pilePairs, ordered, present);
    if (!reach) return 0;
    const k = this.piles.length;
    let count = 0;
    for (const [i, j] of this.pilePairs) if (reach[i * k + j] && reach[j * k + i]) count++;
    return count;
  }

  /**
   * Which columns stand as one column in the arrangement at hand (`columnLive`), among the boxes
   * for which `present` holds: the members present stand one above the other in the order written,
   * and the column does not lead back to itself through other columns of the box (`leftRing`).
   * Returns whether any does.
   */
  private liveColumns(present: (b: number) => boolean): boolean {
    const live = this.columnLive;
    let any = false;
    for (let i = 0; i < this.columns.length; i++) {
      const c = this.columns[i] as Column;
      live[i] = present(c.box) && this.inOrder(c.members, present) ? 1 : 0;
      if (live[i]) any = true;
    }
    if (!any || this.columnPairs.length === 0) return any;
    const reach = this.leftRing(
      this.columns.map((c) => c.members),
      this.columnPairs,
      live,
      present,
    );
    if (!reach) return true;
    const k = this.columns.length;
    any = false;
    for (let i = 0; i < k; i++) {
      if (reach[i * k + i]) live[i] = 0;
      if (live[i]) any = true;
    }
    return any;
  }

  /**
   * For `finish`: the one variable each variable across stands as, among the boxes being laid
   * out. The variables of a column that stands as one are one (those of its first member), and
   * so are those `pinRep` sets in line. `pinRep` itself where there is no such column.
   */
  private columnRep(pinRep: Int32Array | undefined): Int32Array | undefined {
    if (this.columns.length === 0 || !this.liveColumns((b) => this.has(b))) return pinRep;
    const nv = 2 * this.m.n;
    const up = new Int32Array(nv);
    for (let v = 0; v < nv; v++) up[v] = pinRep ? (pinRep[v] as number) : v;
    const find = (v0: number): number => {
      let v = v0;
      while (up[v] !== v) v = up[v] as number;
      return v;
    };
    for (let i = 0; i < this.columns.length; i++) {
      if (!this.columnLive[i]) continue;
      const vars = (this.columns[i] as Column).vars;
      for (let k = 0; k < vars.length; k += 2) {
        const va = vars[k] as number;
        const vb = vars[k + 1] as number;
        if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
        const ra = find(va);
        const rb = find(vb);
        if (ra !== rb) up[rb] = ra;
      }
    }
    for (let v = 0; v < nv; v++) up[v] = find(v);
    return up;
  }

  /**
   * The packing of the search (`rulesXFast`), with x placed from the caches: each column that
   * stands as one is packed as one, its members and every box inside them at the places across of
   * the first member, as `finish` draws them. Writes the two-way rules into the extra rules of
   * `rulesXFast` (stamp `exStamp`), raises what stands further left to its mate, and returns how
   * many extra rules it wrote (-1 where it gave the columns up: x is then to be placed again).
   */
  private tieColumns(s: number, x: Float64Array, exStamp: number): number {
    const memb = this.memb;
    const mId = this.membId;
    if (!this.liveColumns((q) => memb[q] === mId)) return 0;
    const extraHead = this.rxExtraHead;
    const extraMark = this.rxExtraMark;
    const extraTo = this.rxExtraTo;
    const extraLen = this.rxExtraLen;
    const extraNext = this.rxExtraNext;
    let exLen = 0;
    const add = (a: number, b: number): void => {
      const idx = exLen++;
      extraTo[idx] = b;
      extraLen[idx] = 0;
      extraNext[idx] = extraMark[a] === exStamp ? (extraHead[a] as number) : -1;
      extraMark[a] = exStamp;
      extraHead[a] = idx;
    };
    const live = this.columnLive;
    for (let i = 0; i < this.columns.length; i++) {
      if (!live[i]) continue;
      const vars = (this.columns[i] as Column).vars;
      for (let k = 0; k < vars.length; k += 2) {
        const va = vars[k] as number;
        const vb = vars[k + 1] as number;
        if (memb[va >> 1] !== mId || memb[vb >> 1] !== mId) continue;
        add(va, vb);
        add(vb, va);
      }
    }
    const xEdgeH = this.xEdgeH;
    const xEdgeL = this.xEdgeL;
    const vOwner = this.vOwner;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const stopV = 2 * s + 1;
    const st = this.rxSt;
    const inSt = this.rxInSt;
    let qStamp = this.rxRaiseStamp;
    // The rules of a column never turn in a circle (its members share one arrangement and stand
    // one above the other). A raise without end would be a defect: it stops, and the box is
    // packed without its columns (-1), or with an error where the caches are verified (tests).
    let steps = 0;
    const most = 4 * (x.length + 1) * (x.length + exLen + 1);
    for (let i = 0; i < this.columns.length; i++) {
      if (!live[i]) continue;
      const vars = (this.columns[i] as Column).vars;
      for (let k = 0; k < vars.length; k += 2) {
        const va = vars[k] as number;
        const vb = vars[k + 1] as number;
        if (memb[va >> 1] !== mId || memb[vb >> 1] !== mId) continue;
        const xa = x[va] as number;
        const xb = x[vb] as number;
        if (xa === xb) continue;
        const v0 = xa < xb ? va : vb;
        x[v0] = Math.max(xa, xb);
        qStamp++;
        let top = 0;
        st[top++] = v0;
        inSt[v0] = qStamp;
        while (top > 0) {
          if (++steps > most) {
            if (this.verifyCaches)
              throw new Error(`the columns of ${this.m.ids[s] || 'the root'} turn in a circle`);
            this.rxRaiseStamp = qStamp;
            return -1;
          }
          const v = st[--top] as number;
          inSt[v] = 0;
          const xv = x[v] as number;
          if (v !== stopV) {
            const kStart = vStart[v] as number;
            const kEnd = vEnd[v] as number;
            if (kStart < kEnd) {
              const own = vOwner[v] as number;
              const eh = xEdgeH[own] as Int32Array;
              const el = xEdgeL[own] as Float64Array;
              for (let e = kStart; e < kEnd; e++) {
                const h = eh[e] as number;
                const cand = xv + (el[e] as number);
                if ((x[h] as number) < cand) {
                  x[h] = cand;
                  if (inSt[h] !== qStamp) {
                    inSt[h] = qStamp;
                    st[top++] = h;
                  }
                }
              }
            }
          }
          if (extraMark[v] === exStamp) {
            for (let e = extraHead[v] as number; e !== -1; e = extraNext[e] as number) {
              const h = extraTo[e] as number;
              if ((x[h] as number) < xv) {
                x[h] = xv;
                if (inSt[h] !== qStamp) {
                  inSt[h] = qStamp;
                  st[top++] = h;
                }
              }
            }
          }
        }
      }
    }
    this.rxRaiseStamp = qStamp;
    return exLen;
  }

  /**
   * Stands each group written `like` below those written before it that it is to stand below,
   * where it does not stand so: directly below the lowest of them. They are taken in the order
   * they are written, so each has only groups that already stand right to go below, and one pass
   * leaves no pair apart. A box laid in stages keeps its stages, and a copy takes its arrangement
   * from its original: nothing is moved in those. Returns whether a group was moved.
   */
  stackLike(): boolean {
    if (this.alike.length === 0) return false;
    const m = this.m;
    const placed = new Set(this.boxesOf(0));
    const before = new Map<number, number[]>();
    for (const [a, b] of this.alike) {
      if (!placed.has(a) || !placed.has(b)) continue;
      const list = before.get(b);
      if (list) list.push(a);
      else before.set(b, [a]);
    }
    let moved = false;
    for (const b of [...before.keys()].sort((x, y) => x - y)) {
      const above = before.get(b) as number[];
      if (above.every((a) => this.rel(a, b) === ABOVE)) continue;
      const g = m.parent[b] as number;
      if (this.layered[g] || !this.arranges(g)) continue;
      const P = this.P[g] as number[];
      const M = this.M[g] as number[];
      const oi = P.indexOf(b);
      const oj = M.indexOf(b);
      if (oi < 0 || oj < 0) continue;
      P.splice(oi, 1);
      M.splice(oj, 1);
      // below every one of them: after the last in the one order, before the first in the other
      let after = 0;
      let ahead = M.length;
      for (const a of above) {
        after = Math.max(after, P.indexOf(a) + 1);
        ahead = Math.min(ahead, M.indexOf(a));
      }
      P.splice(after, 0, b);
      M.splice(ahead, 0, b);
      this.reindex(g);
      moved = true;
    }
    return moved;
  }

  /**
   * Makes each pile that does not stand as one column (a pair out of order, or other piles of its
   * box that keep it from being one: `leftRing`) one run of the box, in the order written,
   * where its first member stands: every other child then stands on one side of the whole pile,
   * and two such runs never cross. A box laid in stages, and a copy, are left as they are.
   * Returns whether a group was moved.
   */
  stackRuns(): boolean {
    if (this.piles.length === 0) return false;
    const m = this.m;
    const placed = new Set(this.boxesOf(0));
    const present = (b: number): boolean => placed.has(b);
    const runs = new Set<number>();
    const k = this.piles.length;
    const ordered = this.piles.map((p) => this.inOrder(p, present));
    const reach = this.leftRing(this.piles, this.pilePairs, ordered, present);
    for (let i = 0; i < k; i++) {
      if (!ordered[i] || reach?.[i * k + i]) runs.add(i);
    }
    let moved = false;
    for (const i of [...runs].sort((x, y) => x - y)) {
      const members = (this.piles[i] as number[]).filter(present);
      const g = m.parent[members[0] as number] as number;
      if (members.length < 2 || this.layered[g] || !this.arranges(g)) continue;
      const inPile = new Set(members);
      const first = members[0] as number;
      for (const [order, run] of [
        [this.P[g] as number[], members],
        [this.M[g] as number[], [...members].reverse()],
      ] as Array<[number[], number[]]>) {
        let at = 0;
        for (const k of order) {
          if (k === first) break;
          if (!inPile.has(k)) at++;
        }
        const rest = order.filter((k) => !inPile.has(k));
        rest.splice(at, 0, ...run);
        order.length = 0;
        order.push(...rest);
      }
      this.reindex(g);
      moved = true;
    }
    return moved;
  }

  /**
   * Writes the two orders of a layered box from its ranks and its direction: 0 columns from left
   * to right, 1 rows from top to bottom, 2 and more the columns folded into that many rows.
   */
  setLayered(g: number): void {
    const ranks = this.ranks[g] as number[][];
    const code = this.orient[g] as number;
    for (const stage of ranks) {
      for (const c of stage) {
        this.bandOf[c] = 0;
        this.rowHead[c] = 0;
        this.rowTail[c] = 0;
      }
    }
    let order: { P: number[]; M: number[] };
    if (code === 1) {
      order = downOrder(ranks);
    } else {
      const rows = foldRows(ranks, code);
      if (rows.length > 1) {
        for (let b = 0; b < rows.length; b++) {
          const row = rows[b] as number[][];
          for (const col of row) for (const c of col) this.bandOf[c] = b;
          for (const c of row[0] as number[]) this.rowHead[c] = 1;
          for (const c of row[row.length - 1] as number[]) this.rowTail[c] = 1;
        }
      }
      order = acrossOrder(rows);
    }
    // Children without any line go in a row below the rest.
    const iso = this.isoOf[g];
    this.P[g] = iso ? [...order.P, ...iso] : order.P;
    this.M[g] = iso ? [...iso, ...order.M] : order.M;
    this.reindex(g);
  }

  gapX(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return m.boxLinked.has(a < b ? a * m.n + b : b * m.n + a)
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    const base = this.layered[g]
      ? this.orient[g] !== 1
        ? this.prm.gapFlowX
        : this.prm.gapPeerX
      : this.prm.gapFlowX;
    if (m.labelNeed.size === 0 || !this.withLabels) return base;
    const need = m.labelNeed.get(a < b ? a * m.n + b : b * m.n + a);
    return need !== undefined && need > base ? need : base;
  }

  /** Makes one piece the thing being laid out: the top-level parts of every other piece are set aside. */
  usePiece(i: number): void {
    for (const c of this.m.kids[0] as number[]) {
      const on = this.piece[c] === i;
      this.rootIso[c] = on ? 0 : 1;
      this.setActive(c, on ? 1 : 0);
    }
    this.dirtyYGroup(0);
  }

  /** Arranges the top-level parts of the piece in use. */
  arrangeRoot(): void {
    // A piece holds one top-level part at least, and the root has no border to stand on.
    const ks = this.coreKids(0);
    if (ks.every((c) => !this.m.isGroup[c])) this.arrangeLayered(0);
    else this.arrangeFree(0);
  }

  /** The children that the search arranges: not the nodes that stand on the border. */
  coreKids(g: number): number[] {
    const ks = this.kidsOf(g);
    return this.pinsOf[g] ? ks.filter((c) => (this.pinSide[c] as number) < 0) : ks;
  }

  /** Tries each side of the group for each node on its border; keeps the one that is best for the whole diagram. */
  improvePins(g: number): boolean {
    const pins = this.pinsOf[g];
    if (!pins) return false;
    let changed = false;
    let base = this.evaluate(0);
    for (const k of pins) {
      const was = this.pinSide[k] as number;
      let best = was;
      for (let sd = 0; sd < 4; sd++) {
        if (sd === was) continue;
        this.pinSide[k] = sd;
        this.reindex(g);
        const cost = this.evaluate(0);
        if (cost < base - 1e-6) {
          base = cost;
          best = sd;
        }
      }
      this.pinSide[k] = best;
      this.reindex(g);
      if (best !== was) changed = true;
    }
    return changed;
  }

  /** The children of a box that are arranged with the others: a top-level part with no line to any other is not. */
  kidsOf(g: number): number[] {
    const all = this.m.kids[g] as number[];
    return g === 0 ? all.filter((c) => !this.rootIso[c]) : all;
  }

  setMembers(list: number[]): void {
    this.allListed = false;
    this.membId++;
    for (const b of list) this.memb[b] = this.membId;
  }

  has(b: number): boolean {
    return this.memb[b] === this.membId;
  }

  gapY(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return m.boxLinked.has(a < b ? a * m.n + b : b * m.n + a)
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    if (this.layered[g]) {
      // rows of a folded box stand apart like the stages of a flow that runs down
      return this.orient[g] === 1 || this.bandOf[a] !== this.bandOf[b]
        ? this.prm.gapFlowY
        : this.prm.gapPeerY;
    }
    // Two nodes one above the other keep the pitch of a row unless a line runs between them.
    return this.prm.tightRows === 0 || m.linked.has(a < b ? a * m.n + b : b * m.n + a)
      ? this.prm.gapFlowY
      : this.prm.gapPeerY;
  }

  /** The boxes of a subtree that are placed, the box itself first. */
  boxesOf(s: number): number[] {
    const m = this.m;
    const list: number[] = [];
    const st = [s];
    while (st.length > 0) {
      const g = st.pop() as number;
      list.push(g);
      if (m.isGroup[g]) for (const c of m.kids[g] as number[]) if (this.active[c]) st.push(c);
    }
    return list;
  }

  /**
   * A copy takes the places of its original (`finish`), so the original must keep every rule of
   * its copies: each hard rule between two boxes of a copy is asked of the original's boxes too,
   * whatever it comes from (a gap for a line, a loop, a label, a name to clear, a width). A rule
   * so added is passed on in turn, as where an original is itself inside a copy. Where the added
   * rules cannot hold together with the others, none is added.
   */
  private shareRules(c: Cons): void {
    const maps = this.copyMaps;
    if (!maps || maps.length === 0 || this.lean) return;
    const nv = 2 * this.m.n;
    const before = c.tail.length;
    const most = new Map<number, number>();
    for (let e = 0; e < before; e++) {
      if (c.soft[e]) continue;
      const key = (c.tail[e] as number) * nv + (c.head[e] as number);
      const l = c.len[e] as number;
      if (l > (most.get(key) ?? Number.NEGATIVE_INFINITY)) most.set(key, l);
    }
    for (let e = 0; e < c.tail.length; e++) {
      if (c.soft[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      const l = c.len[e] as number;
      for (const map of maps) {
        const bt = map.get(t >> 1);
        const bh = map.get(h >> 1);
        if (bt === undefined || bh === undefined) continue;
        const t2 = 2 * bt + (t & 1);
        const h2 = 2 * bh + (h & 1);
        const key = t2 * nv + h2;
        if ((most.get(key) ?? Number.NEGATIVE_INFINITY) >= l) continue;
        most.set(key, l);
        c.tail.push(t2);
        c.head.push(h2);
        c.len.push(l);
        c.nearBorder.push(0);
        c.extent.push(0);
        c.soft.push(0);
      }
    }
    if (c.tail.length === before) return;
    // the hard rules must still not turn in a circle
    const indeg = new Int32Array(nv);
    const outs: number[][] = [];
    let used = 0;
    const seen = new Uint8Array(nv);
    for (let e = 0; e < c.tail.length; e++) {
      if (c.soft[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      if (t === h) continue;
      indeg[h] = (indeg[h] as number) + 1;
      const o = outs[t];
      if (o) o.push(h);
      else outs[t] = [h];
      if (!seen[t]) {
        seen[t] = 1;
        used++;
      }
      if (!seen[h]) {
        seen[h] = 1;
        used++;
      }
    }
    const q: number[] = [];
    for (let v = 0; v < nv; v++) if (seen[v] && indeg[v] === 0) q.push(v);
    for (let hq = 0; hq < q.length; hq++) {
      for (const y of outs[q[hq] as number] ?? []) {
        indeg[y] = (indeg[y] as number) - 1;
        if (indeg[y] === 0) q.push(y);
      }
    }
    if (q.length === used) return;
    c.tail.length = before;
    c.head.length = before;
    c.len.length = before;
    c.nearBorder.length = before;
    c.extent.length = before;
    c.soft.length = before;
  }

  consX(list: number[], repairGroups?: ReadonlySet<number>): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [], nearBorder: [], extent: [], soft: [] };
    const lean = this.lean;
    const add = (t: number, h: number, l: number, nb = 0, ex = 0): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(nb);
      c.extent.push(ex);
      c.soft.push(0);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minW =
        g === 0
          ? 0
          : Math.max(
              this.withLabels ? (m.minW[g] as number) : 0,
              ks.length === 0 ? EMPTY_GROUP_CONTENT.width + 2 * PAD : 0,
            );
      // A side that carries nodes is drawn through their stations, half a node further in.
      const inL = this.withLabels && this.hasPin(g, 0) ? PIN_INSET : 0;
      const inR = this.withLabels && this.hasPin(g, 1) ? PIN_INSET : 0;
      const repairHere = Boolean(this.withLabels && repairGroups?.has(g));
      let firstL = -1;
      let firstR = -1;
      if (repairHere) {
        const pins = this.pinsOf[g];
        if (pins) {
          for (const q of pins) {
            if (!this.active[q]) continue;
            const qs = this.pinSide[q] as number;
            if (qs === 0 && firstL < 0) firstL = q;
            else if (qs === 1 && firstR < 0) firstR = q;
          }
        }
      }
      add(2 * g, 2 * g + 1, minW > 0 ? minW + inL + inR : 0, 0, 1);
      for (const k of ks) {
        add(2 * g, 2 * k, pad, 1);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NW + pad);
        const side = this.pinSide[k] as number;
        if (this.withLabels && side >= 2) {
          // A node on the top or bottom side keeps clear of the corners, and of the group's name.
          const name = side === 2 ? (m.titleEnd[g] as number) + PIN_CLEAR - PIN_CORNER : 0;
          const clear = Math.max(PIN_CORNER, PIN_CORNER + name);
          const fromLeft = inL + clear - NW / 2;
          if (fromLeft > pad) add(2 * g, 2 * k, fromLeft);
          const fromRight = inR + PIN_CORNER + NW / 2;
          if (fromRight > NW + pad) add(2 * k, 2 * g + 1, fromRight);
          if (repairHere) {
            // During pin repair, all pins on a vertical side are tied to firstL/firstR: keep
            // top/bottom pins between those drawn edges, clear of corners and the zone name.
            if (firstL >= 0) add(2 * firstL, 2 * k, clear);
            if (firstR >= 0) add(2 * k, 2 * firstR, PIN_CORNER);
          }
        }
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === LEFT) {
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, this.gapX(g, a, b));
            else add(2 * a, 2 * b, NW + this.gapX(g, a, b));
          } else if (r === RIGHT) {
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, this.gapX(g, a, b));
            else add(2 * b, 2 * a, NW + this.gapX(g, a, b));
          }
        }
      }
    }
    return c;
  }

  consY(list: number[], left: Float64Array, right: Float64Array): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [], nearBorder: [], extent: [], soft: [] };
    const lean = this.lean;
    const add = (t: number, h: number, l: number, nb = 0, ex = 0): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(nb);
      c.extent.push(ex);
      c.soft.push(0);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      let header = GROUP_HEADER;
      if (g === 0) {
        header = 0;
      } else if (this.withLabels) {
        const { l, r } = this.renderedSpanX(g, left, right);
        const w = r - l;
        header = groupHeaderHeight(m.labels[g] as string, w, m.hasIcon[g] === 1);
        if (m.inLike[g] && this.peers.has(g)) {
          const seen = new Set<number>([g]);
          const q = [g];
          for (let qi = 0; qi < q.length; qi++) {
            for (const p of this.peers.get(q[qi] as number) ?? []) {
              if (!p.written || seen.has(p.box) || !this.has(p.box)) continue;
              seen.add(p.box);
              q.push(p.box);
              const ph = groupHeaderHeight(m.labels[p.box] as string, w, m.hasIcon[p.box] === 1);
              if (ph > header) header = ph;
            }
          }
        }
      }
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minH =
        g === 0 ? 0 : ks.length === 0 ? header + 2 * PAD + EMPTY_GROUP_CONTENT.height : 0;
      add(2 * g, 2 * g + 1, minH, 0, 1);
      for (const k of ks) {
        add(2 * g, 2 * k, pad + header + (m.loop[k] as number), 1);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NH + pad);
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === ABOVE) {
            const gap = this.gapY(g, a, b) + (m.loop[b] as number);
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, gap);
            else add(2 * a, 2 * b, NH + gap);
          } else if (r === BELOW) {
            const gap = this.gapY(g, a, b) + (m.loop[a] as number);
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, gap);
            else add(2 * b, 2 * a, NH + gap);
          }
        }
      }
    }
    if (this.withLabels) this.shareRules(c);
    return c;
  }

  /**
   * The rules across (x) for the placed boxes of the subtree of s, packed to the left. Besides the
   * rules of the arrangement: a line coming down into a group passes to the right of the group's
   * name, and a line between two boxes standing one above the other does not end to the left of
   * its start, one written one way that leads up (`Edge.work`) ends a pitch to the right of it (the
   * lines of work are asked first, then the round trips, then the static ones and the responses). A
   * rule of the last kind that cannot hold together with the others is left out. `circle` where the
   * variables made one (`pinRep`) turn the rules in a circle: the rules are then not worked out to
   * the end.
   */
  rulesX(
    s: number,
    list: number[],
    repairGroups?: ReadonlySet<number>,
    pinRep?: Int32Array,
  ): { cons: Cons; x: Float64Array; circle?: true } {
    const m = this.m;
    const c = this.consX(list, repairGroups);
    const lean = this.lean;
    const push = (t: number, h: number, l: number): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(0);
      c.extent.push(0);
      c.soft.push(0);
    };
    const flow: number[] = [];
    /** Round trips between two such boxes, which may run either way: asked after the lines of work. */
    const trips: number[] = [];
    /** Static lines and responses between two such boxes: asked after the lines of the flow. */
    const still: number[] = [];
    const ahead = this.prm.ahead > 0;
    const swStamp = ++this.sweepStamp;
    let hasTurn = false;
    this.lastSolveFast = false;
    this.lastCostValid = false;
    this.setMembers(list);
    const rules = m.rulesEdges[s] as Int32Array;
    for (let ri = 0; ri < rules.length; ri++) {
      const ei = rules[ri] as number;
      const e = m.edges[ei] as Edge;
      if (!this.has(e.u) || !this.has(e.v)) continue;
      const r = this.rel(e.cu, e.cv);
      if (r !== ABOVE && r !== BELOW) continue;
      if (this.withLabels) {
        const lower = r === ABOVE ? e.v : e.u;
        const stop = r === ABOVE ? e.cv : e.cu;
        for (
          let g = stop === lower ? 0 : (m.parent[lower] as number);
          g > 0;
          g = m.parent[g] as number
        ) {
          const need =
            (m.titleEnd[g] as number) + 10 - NW / 2 + (this.hasPin(g, 0) ? PIN_INSET : 0);
          if (need > PAD) {
            push(2 * g, 2 * lower, need);
            for (const [g2, k2] of this.alikePairs(g, lower)) push(2 * g2, 2 * k2, need);
          }
          if (g === stop) break;
        }
      }
      const box = e.lca;
      if (
        this.layered[box] &&
        (this.orient[box] as number) >= 2 &&
        (this.bandOf[e.cv] as number) > (this.bandOf[e.cu] as number)
      ) {
        // A folded box is read like a text: a line to a lower row runs with the reading, and its
        // end need not stand under its start. From the end of a row to the start of the next, it
        // is the turn of the line.
        if (this.isTurn(ei)) {
          this.sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (this.prm.useShared > 0 && this.sharedLine[ei] === this.prm.useShared) {
      } else if (e.kind === 0) (ahead && !e.work ? trips : flow).push(ei);
      else if (e.kind !== 1 && this.prm.staticRule > 0) still.push(ei);
    }
    this.curHasSweepTurn = hasTurn;
    for (const ei of trips) flow.push(ei);
    for (const ei of still) flow.push(ei);
    if (this.withLabels) this.shareRules(c);
    // Pack to the left, then add the flow rules one by one, keeping the packing up to date.
    const nv = 2 * m.n;
    const nBase = c.tail.length;
    const rep = (v: number): number => (pinRep ? (pinRep[v] as number) : v);
    const start = new Int32Array(nv + 1);
    const indeg = new Int32Array(nv);
    for (let e = 0; e < nBase; e++) {
      const t = rep(c.tail[e] as number);
      const h = rep(c.head[e] as number);
      if (t === h) continue;
      start[t + 1] = (start[t + 1] as number) + 1;
      indeg[h] = (indeg[h] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    const outE = new Int32Array(start[nv] as number);
    {
      const fill = start.slice(0, nv);
      for (let e = 0; e < nBase; e++) {
        const t = rep(c.tail[e] as number);
        const h = rep(c.head[e] as number);
        if (t === h) continue;
        outE[fill[t] as number] = e;
        fill[t] = (fill[t] as number) + 1;
      }
    }
    const x = new Float64Array(nv);
    {
      const q: number[] = [];
      for (const b of list) {
        if ((!pinRep || pinRep[2 * b] === 2 * b) && indeg[2 * b] === 0) q.push(2 * b);
        if (m.isGroup[b] && (!pinRep || pinRep[2 * b + 1] === 2 * b + 1) && indeg[2 * b + 1] === 0)
          q.push(2 * b + 1);
      }
      for (let hq = 0; hq < q.length; hq++) {
        const v = q[hq] as number;
        for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
          const e = outE[k] as number;
          const h = rep(c.head[e] as number);
          const cand = (x[v] as number) + (c.len[e] as number);
          if (cand > (x[h] as number)) x[h] = cand;
          indeg[h] = (indeg[h] as number) - 1;
          if (indeg[h] === 0) q.push(h);
        }
      }
    }
    // The search packs each column that stands as one as one (`tieColumns`); `finish` has made
    // their variables one already (`pinRep`).
    const tied =
      !this.withLabels &&
      this.columns.length > 0 &&
      this.prm.likeOff <= 0 &&
      this.liveColumns((b) => this.has(b));
    if (flow.length > 0 || tied) {
      /** The rules of the lines so far, by the end they start from: the other end, then how far. */
      const extra: Array<number[] | undefined> = [];
      const mark = new Int32Array(nv);
      let stamp = 0;
      const st: number[] = [];
      const reach = (a: number, b: number): boolean => {
        stamp++;
        st.length = 0;
        st.push(a);
        mark[a] = stamp;
        // x is the packing under all the rules so far: what leads to b stands no further right
        const limit = x[b] as number;
        while (st.length > 0) {
          const v = st.pop() as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const h = rep(c.head[outE[k] as number] as number);
            if (h === b) return true;
            if (mark[h] !== stamp) {
              mark[h] = stamp;
              if ((x[h] as number) <= limit) st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
              if (h === b) return true;
              if (mark[h] !== stamp) {
                mark[h] = stamp;
                if ((x[h] as number) <= limit) st.push(h);
              }
            }
          }
        }
        return false;
      };
      /** Raises what v0 pushes. Returns the steps left of `budget`: below 0 where it ran out. */
      const raise = (v0: number, budget = Number.POSITIVE_INFINITY): number => {
        const st = [v0];
        let left = budget;
        while (st.length > 0) {
          if (--left < 0) return left;
          const v = st.pop() as number;
          const xv = x[v] as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const e = outE[k] as number;
            const h = rep(c.head[e] as number);
            if ((x[h] as number) < xv + (c.len[e] as number)) {
              x[h] = xv + (c.len[e] as number);
              st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
              const cand = xv + (ex[k + 1] as number);
              if ((x[h] as number) < cand) {
                x[h] = cand;
                st.push(h);
              }
            }
          }
        }
        return left;
      };
      if (tied) {
        const pairs: number[] = [];
        for (let i = 0; i < this.columns.length; i++) {
          if (!this.columnLive[i]) continue;
          const vars = (this.columns[i] as Column).vars;
          for (let k = 0; k < vars.length; k += 2) {
            const va = vars[k] as number;
            const vb = vars[k + 1] as number;
            if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
            pairs.push(va, vb);
            for (const [from, to] of [
              [va, vb],
              [vb, va],
            ] as Array<[number, number]>) {
              const l = extra[from];
              if (l) l.push(to, 0);
              else extra[from] = [to, 0];
            }
          }
        }
        // as `tieColumns`: rules of columns in a circle would be a defect; the box is then
        // packed without its columns, or the error is thrown where the caches are verified
        const before = x.slice();
        let left = 4 * (nv + 1) * (nv + pairs.length + 1);
        for (let k = 0; k < pairs.length && left >= 0; k += 2) {
          const va = pairs[k] as number;
          const vb = pairs[k + 1] as number;
          if ((x[va] as number) < (x[vb] as number)) {
            x[va] = x[vb] as number;
            left = raise(va, left);
          } else if ((x[vb] as number) < (x[va] as number)) {
            x[vb] = x[va] as number;
            left = raise(vb, left);
          }
        }
        if (left < 0) {
          if (this.verifyCaches)
            throw new Error(`the columns of ${m.ids[s] || 'the root'} turn in a circle`);
          x.set(before);
          extra.length = 0;
        }
      }
      let budget = pinRep ? 4 * (nv + 1) * (nv + c.tail.length + 1) : Number.POSITIVE_INFINITY;
      for (const ei of flow) {
        const e = m.edges[ei] as Edge;
        const a = rep(2 * e.u);
        const b = rep(2 * e.v);
        if (a === b) continue;
        // A way from b back to a would mean x[a] >= x[b]; only then it has to be searched for.
        if ((x[b] as number) <= (x[a] as number) && reach(b, a)) continue;
        // a line written one way that leads up ends a pitch to the right
        const step = ahead && e.work && this.rel(e.cu, e.cv) === BELOW ? NW + this.prm.gapFlowX : 0;
        push(2 * e.u, 2 * e.v, step);
        if (!lean) c.soft[c.soft.length - 1] = 1;
        let l = extra[a];
        if (!l) {
          l = [];
          extra[a] = l;
        }
        l.push(b, step);
        if ((x[b] as number) < (x[a] as number) + step) {
          x[b] = (x[a] as number) + step;
          budget = raise(b, budget);
          // Variables made one (`pinRep`: the columns of `finish`) whose rules across turn in a
          // circle would be raised without end: `finish` solves again without the columns.
          if (budget < 0) return { cons: c, x, circle: true };
        }
      }
    }
    return { cons: c, x };
  }

  longest(c: Cons): Float64Array {
    const nv = 2 * this.m.n;
    const x = new Float64Array(nv);
    const m = c.tail.length;
    const start = new Int32Array(nv + 1);
    const indeg = new Int32Array(nv);
    for (let e = 0; e < m; e++) {
      start[(c.tail[e] as number) + 1] = (start[(c.tail[e] as number) + 1] as number) + 1;
      indeg[c.head[e] as number] = (indeg[c.head[e] as number] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    const outE = new Int32Array(m);
    const fill = start.slice(0, nv);
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      outE[fill[t] as number] = e;
      fill[t] = (fill[t] as number) + 1;
    }
    const q: number[] = [];
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      if (indeg[t] === 0 && (fill[t] as number) > 0) {
        q.push(t);
        fill[t] = -1;
      }
    }
    for (let hq = 0; hq < q.length; hq++) {
      const v = q[hq] as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = outE[k] as number;
        const h = c.head[e] as number;
        const cand = (x[v] as number) + (c.len[e] as number);
        if (cand > (x[h] as number)) x[h] = cand;
        indeg[h] = (indeg[h] as number) - 1;
        if (indeg[h] === 0) q.push(h);
      }
    }
    return x;
  }

  /**
   * Packs the subtree of s to the top left; the result is in gx, gr, gy, gb, with s at 0, 0. `s` is
   * a group: the search only ever solves boxes, and the root counts as one.
   */
  solve(s: number): void {
    const m = this.m;
    const isGroup = m.isGroup;
    const phantom = m.phantom;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    if (!this.withLabels && this.fastX && this.intGapY) {
      const sameList = this.fillBoxes(s);
      const listLen = this.listLen;
      const list = this.listBuf;
      const x = this.rulesXFast(s, listLen);
      let nodeXChanged = !sameList;
      for (let idx = 0; idx < listLen; idx++) {
        const b = list[idx] as number;
        const xb = x[2 * b] as number;
        if (isGroup[b]) {
          gx[b] = xb;
          gr[b] = x[2 * b + 1] as number;
        } else {
          if (!nodeXChanged && (gx[b] as number) !== xb) nodeXChanged = true;
          gx[b] = xb;
          gr[b] = xb + NW;
        }
      }
      let nodeYChanged = !sameList;
      if (sameList) {
        if (this.yDirty[s]) this.updateY(s);
        const yH = this.yH;
        const yRel = this.yRel;
        const parent = m.parent;
        gy[s] = 0;
        gb[s] = yH[s] as number;
        for (let idx = 1; idx < listLen; idx++) {
          const b = list[idx] as number;
          const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
          if (isGroup[b]) {
            gy[b] = y;
            gb[b] = y + (yH[b] as number);
          } else {
            if (!nodeYChanged && (gy[b] as number) !== y) nodeYChanged = true;
            gy[b] = y;
            gb[b] = y + NH;
          }
        }
        if (!nodeXChanged && !nodeYChanged) {
          if (this.curHasSweepTurn) this.lastCostValid = false;
          this.evals++;
          return;
        }
        this.lastCostValid = false;
        // The same nodes: the index is sorted again along the axis they moved on, where it is
        // read next (`ensureNodeIndex`).
        if (nodeYChanged) this.pendingSortY = true;
        if (nodeXChanged) this.pendingSortX = true;
        this.nodeIndexDirty = true;
        this.evals++;
        return;
      }
      this.lastCostValid = false;
      this.lastSolveS = s;
      this.lastSolveLen = listLen;
      this.lastSolveFast = true;
      const nodes = this.nodesBuf;
      let nn = 0;
      this.nodeStamp++;
      const stamp = this.nodeStamp;
      const nodeMark = this.nodeMark;
      if (this.yDirty[s]) this.updateY(s);
      const yH = this.yH;
      const yRel = this.yRel;
      const parent = m.parent;
      gy[s] = 0;
      gb[s] = yH[s] as number;
      for (let idx = 1; idx < listLen; idx++) {
        const b = list[idx] as number;
        const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
        gy[b] = y;
        if (isGroup[b]) {
          gb[b] = y + (yH[b] as number);
        } else {
          gb[b] = y + NH;
          if (!phantom[b]) {
            nodes[nn++] = b;
            nodeMark[b] = stamp;
          }
        }
      }
      // Other nodes: the index is built anew from them where it is read next.
      this.pendingRebuild = true;
      this.pendingNN = nn;
      this.pendingStamp = stamp;
      this.nodeIndexDirty = true;
      this.evals++;
      return;
    }
    this.lastCostValid = false;
    this.lastSolveFast = false;
    const nodes = this.nodesBuf;
    let nn = 0;
    this.nodeStamp++;
    const stamp = this.nodeStamp;
    const nodeMark = this.nodeMark;
    const list = this.boxesOf(s);
    this.listLen = list.length;
    for (let i = 0; i < list.length; i++) this.listBuf[i] = list[i] as number;
    // Only the places are wanted here: what the final coordinates read of a rule is left out.
    this.lean = true;
    const x = this.rulesX(s, list).x;
    const x0 = x[2 * s] as number;
    for (const b of list) {
      gx[b] = (x[2 * b] as number) - x0;
      gr[b] = isGroup[b] ? (x[2 * b + 1] as number) - x0 : (x[2 * b] as number) - x0 + NW;
    }
    if (!this.withLabels && this.intGapY) {
      this.lean = false;
      if (this.yDirty[s]) this.updateY(s);
      const yH = this.yH;
      const yRel = this.yRel;
      const parent = m.parent;
      gy[s] = 0;
      gb[s] = yH[s] as number;
      for (let idx = 1; idx < list.length; idx++) {
        const b = list[idx] as number;
        const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
        gy[b] = y;
        if (isGroup[b]) {
          gb[b] = y + (yH[b] as number);
        } else {
          gb[b] = y + NH;
          if (!phantom[b]) {
            nodes[nn++] = b;
            nodeMark[b] = stamp;
          }
        }
      }
    } else {
      const cy = this.consY(list, gx, gr);
      this.lean = false;
      const y = this.longest(cy);
      const y0 = y[2 * s] as number;
      for (const b of list) {
        gy[b] = (y[2 * b] as number) - y0;
        gb[b] = isGroup[b] ? (y[2 * b + 1] as number) - y0 : (y[2 * b] as number) - y0 + NH;
        if (!isGroup[b] && !phantom[b]) {
          nodes[nn++] = b;
          nodeMark[b] = stamp;
        }
      }
    }
    this.rebuildNodeIndex(nn, stamp);
    this.nodeIndexDirty = false;
    this.pendingRebuild = false;
    this.pendingSortY = false;
    this.pendingSortX = false;
    this.evals++;
  }

  /**
   * Brings the node index up to the last `solve`, as `solve` did at once before: built anew from
   * the nodes it listed, or sorted again along each axis nodes moved on since, the other order
   * only taking the coordinate that changed. Every reader of the index calls it first.
   */
  private ensureNodeIndex(): void {
    if (!this.nodeIndexDirty) return;
    if (this.pendingRebuild) {
      this.rebuildNodeIndex(this.pendingNN, this.pendingStamp);
    } else {
      const nn = this.nNodes;
      const gx = this.gx;
      const gy = this.gy;
      if (this.pendingSortY) {
        insertionSortIdx(this.byYId, nn, gy);
        this.indexByY(nn);
      } else if (this.pendingSortX) {
        const byYId = this.byYId;
        const byYLeft = this.byYLeft;
        for (let i = 0; i < nn; i++) byYLeft[i] = gx[byYId[i] as number] as number;
      }
      if (this.pendingSortX) {
        insertionSortIdx(this.byXId, nn, gx);
        this.indexByX(nn);
      } else if (this.pendingSortY) {
        const byXId = this.byXId;
        const byXTop = this.byXTop;
        for (let i = 0; i < nn; i++) byXTop[i] = gy[byXId[i] as number] as number;
      }
    }
    this.nodeIndexDirty = false;
    this.pendingRebuild = false;
    this.pendingSortY = false;
    this.pendingSortX = false;
  }

  private rebuildNodeIndex(nn: number, stamp: number): void {
    const gx = this.gx;
    const gy = this.gy;
    const nodes = this.nodesBuf;
    const nodeMark = this.nodeMark;
    const byYId = this.byYId;
    const byXId = this.byXId;
    let same = nn === this.nNodes;
    for (let i = 0; same && i < nn; i++) same = nodeMark[byYId[i] as number] === stamp;
    if (same) {
      insertionSortIdx(byYId, nn, gy);
      insertionSortIdx(byXId, nn, gx);
    } else {
      for (let i = 0; i < nn; i++) {
        const b = nodes[i] as number;
        byYId[i] = b;
        byXId[i] = b;
      }
      this.nNodes = nn;
      sortIdxByKey(byYId, nn, gy);
      sortIdxByKey(byXId, nn, gx);
    }
    this.indexByY(nn);
    this.indexByX(nn);
  }

  /**
   * From the nodes in order of their tops (`byYId`): their tops and lefts in that order, and for each
   * node the stretch of the order whose tops lie in its band across (`nodeYLo`, `nodeYHi`).
   */
  private indexByY(nn: number): void {
    const gx = this.gx;
    const gy = this.gy;
    const byYId = this.byYId;
    const byYTop = this.byYTop;
    const byYLeft = this.byYLeft;
    const nodeYLo = this.nodeYLo;
    const nodeYHi = this.nodeYHi;
    for (let i = 0; i < nn; i++) {
      const idY = byYId[i] as number;
      byYTop[i] = gy[idY] as number;
      byYLeft[i] = gx[idY] as number;
    }
    let loY = 0;
    let hiY = 0;
    let prevTop = Number.NaN;
    for (let i = 0; i < nn; i++) {
      const idY = byYId[i] as number;
      const top = byYTop[i] as number;
      if (top !== prevTop) {
        prevTop = top;
        const yCenter = top + CY;
        const yFrom = yCenter - NH + 8;
        const yTo = yCenter - 8;
        while (loY < nn && (byYTop[loY] as number) <= yFrom) loY++;
        while (hiY < nn && (byYTop[hiY] as number) < yTo) hiY++;
      }
      nodeYLo[idY] = loY;
      nodeYHi[idY] = hiY;
    }
  }

  /** As `indexByY`, down: the nodes in order of their lefts (`byXId`), and their bands down. */
  private indexByX(nn: number): void {
    const gx = this.gx;
    const gy = this.gy;
    const byXId = this.byXId;
    const byXLeft = this.byXLeft;
    const byXTop = this.byXTop;
    const nodeXLo = this.nodeXLo;
    const nodeXHi = this.nodeXHi;
    for (let i = 0; i < nn; i++) {
      const idX = byXId[i] as number;
      byXLeft[i] = gx[idX] as number;
      byXTop[i] = gy[idX] as number;
    }
    let loX = 0;
    let hiX = 0;
    let prevLeft = Number.NaN;
    for (let i = 0; i < nn; i++) {
      const idX = byXId[i] as number;
      const left = byXLeft[i] as number;
      if (left !== prevLeft) {
        prevLeft = left;
        const xCenter = left + NW / 2;
        const xFrom = xCenter - NW + 40;
        const xTo = xCenter - 40;
        while (loX < nn && (byXLeft[loX] as number) <= xFrom) loX++;
        while (hiX < nn && (byXLeft[hiX] as number) < xTo) hiX++;
      }
      nodeXLo[idX] = loX;
      nodeXHi[idX] = hiX;
    }
  }

  /**
   * What a line costs for its direction: `dx`, `dy` from the station it starts from to that it ends
   * at, `r` how the two boxes it joins stand to each other. See `FlowParams.ahead`.
   */
  directionCost(ei: number, dx: number, dy: number, r: number): number {
    const back = dx < -8;
    if (!back && r !== BELOW) return 0;
    const { m, prm } = this;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const kind = m.eKind[ei] as number;
    if (prm.ahead > 0 && kind !== 3) {
      if (m.eWork[ei] === 0) return 0;
      // a pitch to the right is where the rules across put the end of a line that leads up
      if (back || dx < px / 2) return this.astrayCost(kind, back ? -dx / px : Math.abs(dy) / py);
    }
    let cost = 0;
    if (back) cost += prm.leftFix + (prm.leftPer * -dx) / px;
    if (r === BELOW) cost += prm.upFix + (prm.upPer * Math.abs(dy)) / py;
    return kind === 0 ? cost : prm.staticDir * cost;
  }

  /** What a line pays that stands against the rule of the arrows, `far` pitches from its start. */
  private astrayCost(kind: number, far: number): number {
    const { ahead, aheadFix, aheadPer, aheadStatic } = this.prm;
    return ahead * (kind === 0 ? 1 : aheadStatic) * (aheadFix + aheadPer * far);
  }

  /**
   * Whether a line turns from the end of a row to the start of the next, in a box folded into rows:
   * it runs with the reading, and is under no rule.
   */
  private isTurn(ei: number): boolean {
    const { eLca, eCu, eCv } = this.m;
    const box = eLca[ei] as number;
    const cu = eCu[ei] as number;
    const cv = eCv[ei] as number;
    return (
      this.layered[box] === 1 &&
      (this.orient[box] as number) >= 2 &&
      this.bandOf[cv] === (this.bandOf[cu] as number) + 1 &&
      this.rowTail[cu] === 1 &&
      this.rowHead[cv] === 1
    );
  }

  /**
   * How long and how unnatural the lines of the subtree of s are, after solve(s). Lines that
   * leave the subtree are judged by a hint: entries on the left, exits on the right.
   *
   * With a `cutoff` (after a fast `solve`), it stops as soon as the terms added so far and a bound
   * of those still to come pass the cutoff, and returns infinity: the arrangement costs more than
   * the cutoff, which every caller passes as the cost to beat, and is rejected as it would be with
   * its cost. The bounds are terms of the cost worked out alone (`tailLB`: the room, the size, the
   * shape of the root, groups drawn alike and copies; `edgeLB`: each line's length, its direction
   * and the hints), and every term left out is nonnegative (see the header). Uncut, the cost is
   * added up as without a cutoff, in the same order.
   */
  cost(s: number, cutoff = Number.POSITIVE_INFINITY): number {
    const m = this.m;
    const prm = this.prm;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    let total = 0;
    const segAy = this.segAy;
    const segBy = this.segBy;
    const segMinX = this.minxBuf;
    const segMaxX = this.segMaxX;
    const maxSeg = segAy.length;
    let ns = 0;
    const touched = this.touchedBuf;
    let nTouched = 0;
    const axis = this.axisBuf;
    const eU = m.eU;
    const eV = m.eV;
    const eCu = m.eCu;
    const eCv = m.eCv;
    const eKind = m.eKind;
    const eMain = m.eMain;
    const eWork = m.eWork;
    const ahead = prm.ahead > 0;
    const eBack = m.eBack;
    const round = prm.round > 0 && m.hasBack;
    const backBuf = this.backBuf;
    let nBack = 0;
    const eW = m.eW;
    const subEdges = m.subtreeEdges[s] as Int32Array;
    const subMask = m.subtreeEdgeMask[s] as Uint8Array;
    // An end inside `s` is in `memb` when every box of `s` was listed (`fillBoxes`).
    const allListed = this.allListed;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    const memb = this.memb;
    const mId = this.membId;
    const pp = this.pp;
    const pm = this.pm;
    const pinSide = this.pinSide;
    const mountTurn = prm.mountTurn;
    const checkMount = mountTurn > 0 && this.hasAnyPin;
    const sweepTurnMark = this.sweepTurnMark;
    const swStamp = this.sweepStamp;
    const hasTurn = this.curHasSweepTurn;
    const reuseGeom = this.lastCostValid && this.lastCostS === s && !hasTurn;
    const useBlockedFast = this.fastX && this.intGapY;
    const lastHit = this.lastHit;
    const useShared = prm.useShared;
    const sharedLine = this.sharedLine;
    const prmMu = prm.mu;
    const prmBlock = prm.block;
    const prmMain = prm.main;
    const prmSweepLen = prm.sweepLen;
    // A bound added up in another order than the cost may come out a few units in the last place
    // above it: it cuts only past this margin, 1e-5 or, for a cutoff as large as many broken
    // `likeStack`s (1e6 each), a relative 1e-11 of it, far above the rounding of a sum of a few
    // thousand terms.
    const hasCutoff = cutoff < Number.POSITIVE_INFINITY && this.lastSolveFast;
    const cutLimit = cutoff + Math.max(1e-5, cutoff * 1e-11);
    /** The terms of the cost that do not depend on the lines, as they are added up at its end. */
    let tailLB = 0;
    if (hasCutoff) {
      let deadLB = 0;
      if (this.listLen > 1) {
        deadLB =
          ((gr[s] as number) - (gx[s] as number)) * ((gb[s] as number) - (gy[s] as number)) -
          this.listNodes * (NW * NH);
        const empty = this.emptyBuf;
        for (let i = 0; i < this.nEmpty; i++) {
          const b = empty[i] as number;
          deadLB -=
            ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
        }
      }
      tailLB += (prm.dead * deadLB) / (px * py);
      const sw = (gr[s] as number) - (gx[s] as number);
      const sh = (gb[s] as number) - (gy[s] as number);
      tailLB += prm.area * (sw / px + (prmMu * sh) / py);
      if (s === 0) {
        if (sh > 0 && sw > 2400 && sw / sh > prm.wide) tailLB += prm.strip * (sw / sh - prm.wide);
        if (sw > 0 && sh > 1800 && sh / sw > prm.tall)
          tailLB += prm.strip * 3 * (sh / sw - prm.tall);
      }
      if (prm.likeOff <= 0) {
        for (const [a, b] of this.alike) {
          if (!this.has(a) || !this.has(b)) continue;
          if (this.rel(a, b) !== ABOVE) tailLB += prm.likeStack;
          else if (prm.likeStack > 0)
            tailLB += Math.abs((gx[a] as number) - (gx[b] as number)) / px;
        }
      }
      if (prm.usePeers > 0) {
        for (const [a, b] of this.copies) {
          if (!this.has(a) || !this.has(b)) continue;
          if (this.rel(a, b) !== ABOVE) tailLB += prm.peerCost;
        }
      }
      if (tailLB > cutLimit) return this.cut(s, cutoff);
      // The terms of each line that need no node index: its length, `main`, `left`, `up` and the
      // hints, as the loop below adds them; not its turns at border nodes, blocks or `mix`.
      if (!reuseGeom) {
        let edgeLB = tailLB;
        for (let si = 0; si < subEdges.length; si++) {
          const ei = subEdges[si] as number;
          const mask = subMask[si] as number;
          const u = eU[ei] as number;
          const v = eV[ei] as number;
          if (mask === 19) {
            if (!allListed && (memb[u] !== mId || memb[v] !== mId)) continue;
            const kind = eKind[ei] as number;
            const dx = (gx[v] as number) - (gx[u] as number);
            const dy = (gy[v] as number) - (gy[u] as number);
            const turn = hasTurn && sweepTurnMark[ei] === swStamp;
            edgeLB +=
              (eW[ei] as number) *
              (((turn ? prmSweepLen : 1) * Math.abs(dx)) / px + (prmMu * Math.abs(dy)) / py);
            if (kind !== 1) {
              const cu = eCu[ei] as number;
              const cv = eCv[ei] as number;
              const r =
                (pp[cu] as number) < (pp[cv] as number)
                  ? (pm[cu] as number) < (pm[cv] as number)
                    ? LEFT
                    : ABOVE
                  : (pm[cv] as number) < (pm[cu] as number)
                    ? RIGHT
                    : BELOW;
              if (kind === 0 && eMain[ei] && r === ABOVE) edgeLB += prmMain;
              if (!turn && !(useShared > 0 && sharedLine[ei] === useShared))
                edgeLB += this.directionCost(ei, dx, dy, r);
            }
          } else {
            const inU = (mask & 1) !== 0;
            const inV = (mask & 2) !== 0;
            if (!allListed && ((inU && memb[u] !== mId) || (inV && memb[v] !== mId))) continue;
            const kind = eKind[ei] as number;
            const uGrp = (mask & 4) !== 0;
            const vGrp = (mask & 8) !== 0;
            if (!inU) {
              if (kind === 0 && !vGrp)
                edgeLB += prm.hint * (eW[ei] as number) * ((gx[v] as number) / px);
              continue;
            }
            if (!inV) {
              if (kind === 0 && !uGrp) {
                edgeLB +=
                  prm.hint *
                  (eW[ei] as number) *
                  (((gr[s] as number) - (gx[u] as number) - NW) / px);
              }
              continue;
            }
            const ux = uGrp
              ? ((gx[u] as number) + (gr[u] as number)) / 2
              : (gx[u] as number) + NW / 2;
            const uy = uGrp ? ((gy[u] as number) + (gb[u] as number)) / 2 : (gy[u] as number) + CY;
            const vx = vGrp
              ? ((gx[v] as number) + (gr[v] as number)) / 2
              : (gx[v] as number) + NW / 2;
            const vy = vGrp ? ((gy[v] as number) + (gb[v] as number)) / 2 : (gy[v] as number) + CY;
            const turn = hasTurn && sweepTurnMark[ei] === swStamp;
            edgeLB +=
              (eW[ei] as number) *
              (((turn ? prmSweepLen : 1) * Math.abs(vx - ux)) / px +
                (prmMu * Math.abs(vy - uy)) / py);
          }
          if (edgeLB > cutLimit) return this.cut(s, cutoff);
        }
      }
    }
    // Here, and not in `solve`, the node index is brought up to date: a cost cut above reads none.
    if (!reuseGeom) this.ensureNodeIndex();
    for (let si = 0; si < subEdges.length; si++) {
      const ei = subEdges[si] as number;
      const mask = subMask[si] as number;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      if (mask === 19) {
        // Common fast path: both endpoints active nodes strictly inside s (inU && inV && !uGrp && !vGrp && cu!=lca && cv!=lca).
        if (!allListed && (memb[u] !== mId || memb[v] !== mId)) continue;
        const kind = eKind[ei] as number;
        const cu = eCu[ei] as number;
        const cv = eCv[ei] as number;
        let r = -1;
        if (checkMount) {
          const su = pinSide[u] as number;
          const sv = pinSide[v] as number;
          if (su >= 0 || sv >= 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
            const fromV = r === LEFT ? 0 : r === RIGHT ? 1 : r === ABOVE ? 2 : 3;
            if (su >= 0 && cu !== u) {
              const seen = fromV ^ 1;
              total += su === seen ? 0 : (su ^ 1) === seen ? 4 * mountTurn : mountTurn;
            }
            if (sv >= 0 && cv !== v) {
              total += sv === fromV ? 0 : (sv ^ 1) === fromV ? 4 * mountTurn : mountTurn;
            }
          }
        }
        if (kind !== 1) {
          if (r < 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
          }
          if (kind === 0) {
            const vertical = r === ABOVE || r === BELOW ? 1 : 0;
            const ku = 4 * cu;
            if (axis[ku] === 0 && axis[ku + 1] === 0 && axis[ku + 2] === 0 && axis[ku + 3] === 0)
              touched[nTouched++] = cu;
            axis[ku + 2 + vertical] = 1;
            const kv = 4 * cv;
            if (axis[kv] === 0 && axis[kv + 1] === 0 && axis[kv + 2] === 0 && axis[kv + 3] === 0)
              touched[nTouched++] = cv;
            axis[kv + vertical] = 1;
            if (eMain[ei] && r === ABOVE) total += prmMain;
          }
        }
        const ux = (gx[u] as number) + NW / 2;
        const uy = (gy[u] as number) + CY;
        const vx = (gx[v] as number) + NW / 2;
        const vy = (gy[v] as number) + CY;
        const dx = vx - ux;
        const dy = vy - uy;
        const turn = hasTurn && sweepTurnMark[ei] === swStamp;
        total +=
          (eW[ei] as number) *
          (((turn ? prmSweepLen : 1) * Math.abs(dx)) / px + (prmMu * Math.abs(dy)) / py);
        if (!turn && round && eBack[ei] === 1) {
          backBuf[nBack++] = ei;
        } else if (!turn) {
          let hit: number;
          if (reuseGeom) {
            hit = lastHit[si] as number;
          } else {
            hit = useBlockedFast
              ? this.blockedFast(u, v, ux, uy, vx, vy)
              : this.blocked(u, v, ux, uy, vx, vy);
            lastHit[si] = hit;
          }
          if (hit > 0) {
            total += prmBlock * (1 + 0.25 * (hit - 1));
            // The lines still to come add no less than nothing.
            if (hasCutoff && total + tailLB > cutLimit) {
              // `axis` is left as the next cost needs it: all zero.
              for (let ti = 0; ti < nTouched; ti++) {
                const k = 4 * (touched[ti] as number);
                axis[k] = 0;
                axis[k + 1] = 0;
                axis[k + 2] = 0;
                axis[k + 3] = 0;
              }
              return this.cut(s, cutoff);
            }
          }
          if (!reuseGeom && ns < maxSeg) {
            if (ux <= vx) {
              segMinX[ns] = ux;
              segAy[ns] = uy;
              segMaxX[ns] = vx;
              segBy[ns] = vy;
            } else {
              segMinX[ns] = vx;
              segAy[ns] = vy;
              segMaxX[ns] = ux;
              segBy[ns] = uy;
            }
            ns++;
          }
        }
        if (kind !== 1 && !turn && !(useShared > 0 && sharedLine[ei] === useShared))
          total += this.directionCost(ei, dx, dy, r);
        continue;
      }
      const inU = (mask & 1) !== 0;
      const inV = (mask & 2) !== 0;
      if (!allListed && ((inU && memb[u] !== mId) || (inV && memb[v] !== mId))) continue;
      const kind = eKind[ei] as number;
      let ux: number;
      let uy: number;
      let vx: number;
      let vy: number;
      // Here at least one end is a group or outside s: a line between two nodes of s has both
      // ends strictly below their common box (mask 19), and takes the path above.
      if ((mask & 19) === 19) {
        const cu = eCu[ei] as number;
        const cv = eCv[ei] as number;
        let r = -1;
        if (checkMount) {
          const su = pinSide[u] as number;
          const sv = pinSide[v] as number;
          if (su >= 0 || sv >= 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
            const fromV = r === LEFT ? 0 : r === RIGHT ? 1 : r === ABOVE ? 2 : 3;
            if (su >= 0 && cu !== u) {
              const seen = fromV ^ 1;
              total += su === seen ? 0 : (su ^ 1) === seen ? 4 * mountTurn : mountTurn;
            }
            if (sv >= 0 && cv !== v) {
              total += sv === fromV ? 0 : (sv ^ 1) === fromV ? 4 * mountTurn : mountTurn;
            }
          }
        }
        if (kind !== 1) {
          if (r < 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
          }
          if (kind === 0) {
            const vertical = r === ABOVE || r === BELOW ? 1 : 0;
            const ku = 4 * cu;
            if (axis[ku] === 0 && axis[ku + 1] === 0 && axis[ku + 2] === 0 && axis[ku + 3] === 0)
              touched[nTouched++] = cu;
            axis[ku + 2 + vertical] = 1;
            const kv = 4 * cv;
            if (axis[kv] === 0 && axis[kv + 1] === 0 && axis[kv + 2] === 0 && axis[kv + 3] === 0)
              touched[nTouched++] = cv;
            axis[kv + vertical] = 1;
            if (eMain[ei] && r === ABOVE) total += prmMain;
          }
        }
      }
      const uGrp = (mask & 4) !== 0;
      const vGrp = (mask & 8) !== 0;
      if (inU) {
        ux = uGrp ? ((gx[u] as number) + (gr[u] as number)) / 2 : (gx[u] as number) + NW / 2;
        uy = uGrp ? ((gy[u] as number) + (gb[u] as number)) / 2 : (gy[u] as number) + CY;
      } else {
        if (kind === 0 && !vGrp) total += prm.hint * (eW[ei] as number) * ((gx[v] as number) / px);
        continue;
      }
      if (inV) {
        vx = vGrp ? ((gx[v] as number) + (gr[v] as number)) / 2 : (gx[v] as number) + NW / 2;
        vy = vGrp ? ((gy[v] as number) + (gb[v] as number)) / 2 : (gy[v] as number) + CY;
      } else {
        if (kind === 0 && !uGrp) {
          total +=
            prm.hint * (eW[ei] as number) * (((gr[s] as number) - (gx[u] as number) - NW) / px);
        }
        continue;
      }
      // A line with a group at an end: its length counts here, and for a line of the flow whether it
      // stands against the rule of the arrows, read on the sides of the group (`leadsAstray`); not
      // obstacles. A static line meets the border of a group on whichever side is nearest.
      const dx = vx - ux;
      const dy = vy - uy;
      if (
        ahead &&
        kind === 0 &&
        eWork[ei] === 1 &&
        (mask & 16) !== 0 &&
        !(useShared > 0 && sharedLine[ei] === useShared) &&
        !this.isTurn(ei)
      ) {
        const back = (gr[v] as number) <= (gx[u] as number) + 1;
        const under = (gb[v] as number) <= (gy[u] as number) + 1;
        if (back) total += this.astrayCost(kind, -dx / px);
        else if (under && (gx[v] as number) < (gr[u] as number) - 1)
          total += this.astrayCost(kind, -dy / py);
      }
      const turn = hasTurn && sweepTurnMark[ei] === swStamp;
      total +=
        (eW[ei] as number) *
        (((turn ? prmSweepLen : 1) * Math.abs(dx)) / px + (prmMu * Math.abs(dy)) / py);
    }
    for (let ti = 0; ti < nTouched; ti++) {
      const k = 4 * (touched[ti] as number);
      const hin = axis[k] as number;
      const vin = axis[k + 1] as number;
      const hout = axis[k + 2] as number;
      const vout = axis[k + 3] as number;
      total += prm.mix * (hin * vout + vin * hout + hout * vout + hin * vin);
      axis[k] = 0;
      axis[k + 1] = 0;
      axis[k + 2] = 0;
      axis[k + 3] = 0;
    }
    // Every term of the lines is added but their crossings.
    if (hasCutoff && total + tailLB > cutLimit) return this.cut(s, cutoff);
    // Lines that cross: only pairs whose spans across overlap are looked at.
    if (reuseGeom) {
      if (prm.cross > 0 && this.lastCrossings > 0) total += prm.cross * this.lastCrossings;
    } else if (prm.cross > 0 && ns > 1) {
      const ord = this.ordBuf;
      if (ns === this.lastSegN && s === this.lastSegS) {
        if (!insertionSortIdxBounded(ord, ns, segMinX, 4 * ns)) {
          quicksortIdx(ord, 0, ns - 1, segMinX);
        }
      } else {
        for (let i = 0; i < ns; i++) ord[i] = i;
        sortIdxByKey(ord, ns, segMinX);
        this.lastSegS = s;
        this.lastSegN = ns;
      }
      const pMinX = this.pMinX;
      const pMaxX = this.pMaxX;
      const pMinY = this.pMinY;
      const pMaxY = this.pMaxY;
      const pAy = this.pAy;
      const pBy = this.pBy;
      const pDx = this.pDx;
      const pDy = this.pDy;
      const pC = this.pC;
      for (let oi = 0; oi < ns; oi++) {
        const i = ord[oi] as number;
        const ax = segMinX[i] as number;
        const bx = segMaxX[i] as number;
        const ay = segAy[i] as number;
        const by = segBy[i] as number;
        const dx = bx - ax;
        const dy = by - ay;
        pMinX[oi] = ax;
        pMaxX[oi] = bx;
        pMinY[oi] = Math.min(ay, by);
        pMaxY[oi] = Math.max(ay, by);
        pAy[oi] = ay;
        pBy[oi] = by;
        pDx[oi] = dx;
        pDy[oi] = dy;
        pC[oi] = dy * ax - dx * ay;
      }
      let crossings = 0;
      const exactInt =
        this.fastX && this.intGapY && (gr[s] as number) < 1e7 && (gb[s] as number) < 1e7;
      for (let oi = 0; oi < ns - 1; oi++) {
        const amaxx = pMaxX[oi] as number;
        if ((pMinX[oi + 1] as number) >= amaxx) continue;
        const aminy = pMinY[oi] as number;
        const amaxy = pMaxY[oi] as number;
        const ax = pMinX[oi] as number;
        const ay = pAy[oi] as number;
        const by = pBy[oi] as number;
        const abx = pDx[oi] as number;
        const aby = pDy[oi] as number;
        if (exactInt) {
          if (aby === 0) {
            // Horizontal segment (abx > 0 since pMinX[oi+1] < amaxx): strict Y straddle excludes shared endpoints and guarantees d1*d2 < 0.
            for (let oj = oi + 1; oj < ns; oj++) {
              if ((pMinX[oj] as number) >= amaxx) break;
              if (((pMaxY[oj] as number) - aminy) * (amaxy - (pMinY[oj] as number)) <= 0) continue;
              const cdy = pDy[oj] as number;
              const d3 = (pDx[oj] as number) * ay - cdy * ax + (pC[oj] as number);
              const d4 = d3 - cdy * abx;
              if (d3 * d4 >= 0) continue;
              crossings++;
            }
          } else {
            // Shared endpoints automatically satisfy d1 === 0 or d2 === 0 -> d1 * d2 === 0 >= 0.
            const cA = pC[oi] as number;
            for (let oj = oi + 1; oj < ns; oj++) {
              const cx = pMinX[oj] as number;
              if (cx >= amaxx) break;
              if (((pMaxY[oj] as number) - aminy) * (amaxy - (pMinY[oj] as number)) <= 0) continue;
              const d1 = abx * (pAy[oj] as number) - aby * cx + cA;
              const d2 = abx * (pBy[oj] as number) - aby * (pMaxX[oj] as number) + cA;
              if (d1 * d2 >= 0) continue;
              const cdx = pDx[oj] as number;
              const cdy = pDy[oj] as number;
              const cC = pC[oj] as number;
              const d3 = cdx * ay - cdy * ax + cC;
              const d4 = cdx * by - cdy * amaxx + cC;
              if (d3 * d4 >= 0) continue;
              crossings++;
            }
          }
          // The crossings counted so far, after each segment's: the rest add no less than nothing.
          if (hasCutoff && total + prm.cross * crossings + tailLB > cutLimit) {
            return this.cut(s, cutoff);
          }
        } else {
          for (let oj = oi + 1; oj < ns; oj++) {
            const cx = pMinX[oj] as number;
            if (cx >= amaxx) break;
            if ((pMaxY[oj] as number) <= aminy || (pMinY[oj] as number) >= amaxy) continue;
            const cy = pAy[oj] as number;
            const d1 = abx * (cy - ay) - aby * (cx - ax);
            const d2 = abx * ((pBy[oj] as number) - ay) - aby * ((pMaxX[oj] as number) - ax);
            if ((d1 <= 0 && d2 <= 0) || (d1 >= 0 && d2 >= 0)) continue;
            const cdx = pDx[oj] as number;
            const cdy = pDy[oj] as number;
            const d3 = cdx * (ay - cy) - cdy * (ax - cx);
            const d4 = cdx * (by - cy) - cdy * (amaxx - cx);
            if ((d3 <= 0 && d4 <= 0) || (d3 >= 0 && d4 >= 0)) continue;
            crossings++;
          }
        }
      }
      this.lastCrossings = crossings;
      total += prm.cross * crossings;
    } else {
      this.lastCrossings = 0;
    }
    if (nBack > 0) {
      if (!reuseGeom) this.lastRound = this.roundabout(nBack, ns);
      total += this.lastRound;
    }
    // Groups written `like` one another stand one above the other, the first on top.
    for (const [a, b] of this.alike) {
      if (prm.likeOff > 0) break;
      if (!this.has(a) || !this.has(b)) continue;
      if (this.rel(a, b) !== ABOVE) total += prm.likeStack;
      // They are set in line afterwards: what stands beside one of them only pushes all aside.
      else if (prm.likeStack > 0)
        total += Math.abs((this.gx[a] as number) - (this.gx[b] as number)) / px;
    }
    // Two piles of one box that cannot both be columns break the rule as well.
    if (this.pilePairs.length > 0 && prm.likeOff <= 0 && prm.likeStack > 0) {
      total += prm.likeStack * this.crossed((b) => this.has(b));
    }
    // The shared box that is being tried stands between two of the groups that share it.
    const sb = prm.useShared > 0 ? this.sharedBoxes[prm.useShared - 1] : undefined;
    if (sb && this.has(sb.box)) {
      let between = false;
      for (const a of sb.users) {
        if (between || !this.has(a)) continue;
        const r = this.rel(a, sb.box);
        if (r !== ABOVE && r !== LEFT) continue;
        for (const b of sb.users)
          if (b !== a && this.has(b) && this.rel(sb.box, b) === r) between = true;
      }
      if (!between) total += prm.shared;
    }
    // Copies at the same stage of the flow stand one above the other, the first on top.
    if (prm.usePeers > 0) {
      for (const [a, b] of this.copies) {
        if (!this.has(a) || !this.has(b)) continue;
        if (this.rel(a, b) !== ABOVE) total += prm.peerCost;
      }
    }
    // Unused room inside the boxes.
    if (this.lastSolveFast) {
      // After a fast solve every side is a whole number, so the sums below are exact in any order:
      // the room of each box less that of its children adds up to the subtree's own room less its
      // nodes and its empty groups (`deadRoom` adds it up box by box).
      let dead = 0;
      if (this.listLen > 1) {
        dead =
          ((gr[s] as number) - (gx[s] as number)) * ((gb[s] as number) - (gy[s] as number)) -
          this.listNodes * (NW * NH);
        const empty = this.emptyBuf;
        for (let i = 0; i < this.nEmpty; i++) {
          const b = empty[i] as number;
          dead -= ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
        }
      }
      if (this.verifyCaches && dead !== this.deadRoom(s))
        throw new Error(
          `the unused room of ${m.ids[s]} is ${dead}, box by box ${this.deadRoom(s)}`,
        );
      total += (prm.dead * dead) / (px * py);
    } else {
      total += (prm.dead * this.deadRoom(s)) / (px * py);
    }
    total +=
      prm.area *
      (((gr[s] as number) - (gx[s] as number)) / px +
        (prm.mu * ((gb[s] as number) - (gy[s] as number))) / py);
    if (s === 0) {
      const w = (gr[0] as number) - (gx[0] as number);
      const h = (gb[0] as number) - (gy[0] as number);
      if (h > 0 && w > 2400 && w / h > prm.wide) total += prm.strip * (w / h - prm.wide);
      if (w > 0 && h > 1800 && h / w > prm.tall) total += prm.strip * 3 * (h / w - prm.tall);
    }
    if (this.lastSolveFast && !hasTurn) {
      this.lastCostValid = true;
      this.lastCostS = s;
    } else {
      this.lastCostValid = false;
    }
    return total;
  }

  /**
   * What the lines back cost besides their length, for `cost`: what they run through (`block`) and
   * the lines they cross (`cross`).
   *
   * A line of the flow mostly joins neighbours and is drawn straight, so it is judged as a straight
   * line. A line back leads over several stages of the flow, whose boxes stand in its way, and is
   * drawn round them. So it is judged the way that costs least: straight or with one turn, over
   * the upper of its ends, or under the lower.
   */
  private roundabout(nBack: number, ns: number): number {
    const { m, prm, gx, gy, segAy, segBy, segMaxX } = this;
    const segMinX = this.minxBuf;
    const py = NH + prm.gapFlowY;
    /** The lines of the flow and the static ones that a stretch across at height y crosses. */
    const across = (y: number, x0: number, x1: number): number => {
      let c = 0;
      for (let i = 0; i < ns; i++) {
        const ay = segAy[i] as number;
        const by = segBy[i] as number;
        if ((ay - y) * (by - y) >= 0) continue;
        const ax = segMinX[i] as number;
        const x = ax + ((y - ay) / (by - ay)) * ((segMaxX[i] as number) - ax);
        if (x > x0 && x < x1) c++;
      }
      return c;
    };
    /** Those that a stretch down at x crosses. */
    const down = (x: number, ya: number, yb: number): number => {
      const y0 = Math.min(ya, yb);
      const y1 = Math.max(ya, yb);
      let c = 0;
      for (let i = 0; i < ns; i++) {
        const ax = segMinX[i] as number;
        const bx = segMaxX[i] as number;
        if (ax >= x || bx <= x) continue;
        const ay = segAy[i] as number;
        const y = ay + ((x - ax) / (bx - ax)) * ((segBy[i] as number) - ay);
        if (y > y0 && y < y1) c++;
      }
      return c;
    };
    const price = (blocks: number, crossings: number): number =>
      (blocks > 0 ? prm.block * (1 + 0.25 * (blocks - 1)) : 0) + prm.cross * crossings;
    let sum = 0;
    for (let k = 0; k < nBack; k++) {
      const ei = this.backBuf[k] as number;
      const u = m.eU[ei] as number;
      const v = m.eV[ei] as number;
      const ux = (gx[u] as number) + NW / 2;
      const uy = (gy[u] as number) + CY;
      const vx = (gx[v] as number) + NW / 2;
      const vy = (gy[v] as number) + CY;
      const x0 = Math.min(ux, vx);
      const x1 = Math.max(ux, vx);
      /** From u up or down to height y, across to v's column, and from there to v. */
      const by = (y: number): number =>
        price(
          this.hitV(u, v, ux, uy, y) + this.hitH(u, v, y, x0, x1) + this.hitV(u, v, vx, y, vy),
          down(ux, uy, y) + across(y, x0, x1) + down(vx, y, vy),
        );
      let best = by(uy);
      if (best > 0 && uy !== vy) best = Math.min(best, by(vy));
      if (best > 0 && x0 !== x1) {
        const over = Math.min(uy, vy) - CY - 8;
        const under = Math.max(uy, vy) - CY + NH + 8;
        // there and back, besides the height between the two ends
        best = Math.min(
          best,
          (2 * prm.mu * (CY + 8)) / py + by(over),
          (2 * prm.mu * (NH - CY + 8)) / py + by(under),
        );
      }
      sum += best;
    }
    return sum;
  }

  /**
   * What `cost` returns where it stops at its cutoff: infinity, what it worked out not kept for the
   * next one. Under `verifyCaches` the whole cost is worked out again, and must lie above the
   * cutoff: at or below it, a bound took a term that can be negative or counted one otherwise than
   * the cost does, and an arrangement as good was thrown away.
   */
  private cut(s: number, cutoff: number): number {
    this.lastCostValid = false;
    if (this.verifyCaches) {
      const whole = this.cost(s);
      this.lastCostValid = false;
      if (whole <= cutoff) {
        const box = this.m.ids[s] || 'the diagram';
        throw new Error(`the cost of ${box} was cut at ${cutoff}, but it is ${whole}`);
      }
    }
    return Number.POSITIVE_INFINITY;
  }

  /**
   * Fast exact obstacle count for non-phantom active node pair (u, v) using precomputed O(1) band ranges.
   * Avoids reading node IDs by subtracting the exact count (1 or 2) of endpoints inside each band,
   * and aborts the second L-path as soon as its count reaches the first path's count `a`.
   */
  private blockedFast(
    u: number,
    v: number,
    ux: number,
    uy: number,
    vx: number,
    vy: number,
  ): number {
    const dy = vy - uy;
    const dyAbs = Math.abs(dy);
    if (dyAbs <= 8) {
      const s = this.nodeYLo[u] as number;
      const e = this.nodeYHi[u] as number;
      if (e - s <= 2) return 0;
      const bxLo = Math.min(ux, vx) - (NW - 40);
      const bxHi = Math.max(ux, vx) - 40;
      const byYLeft = this.byYLeft;
      let c = -2;
      for (let i = s; i < e; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0) c++;
      }
      return c;
    }
    const dxAbs = Math.abs(ux - vx);
    if (dxAbs <= 8) {
      const s = this.nodeXLo[u] as number;
      const e = this.nodeXHi[u] as number;
      if (e - s <= 2) return 0;
      const byLo = Math.min(uy, vy) - (NH - 8);
      const byHi = Math.max(uy, vy) - 8;
      const byXTop = this.byXTop;
      let c = -2;
      for (let i = s; i < e; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0) c++;
      }
      return c;
    }
    const yBandLo = CY - NH + 8;
    const yBandHi = CY - 8;
    const subHu = dy > yBandLo && dy < yBandHi ? 2 : 1;
    const subHv = -dy > yBandLo && -dy < yBandHi ? 2 : 1;
    const subV = dxAbs < NW / 2 - 40 ? 2 : 1;
    const bxLo = Math.min(ux, vx) - (NW - 40);
    const bxHi = Math.max(ux, vx) - 40;
    const byLo = Math.min(uy, vy) - (NH - 8);
    const byHi = Math.max(uy, vy) - 8;
    const byYLeft = this.byYLeft;
    const byXTop = this.byXTop;
    const nodeYLo = this.nodeYLo;
    const nodeYHi = this.nodeYHi;
    const nodeXLo = this.nodeXLo;
    const nodeXHi = this.nodeXHi;
    let a = 0;
    const hs1 = nodeYLo[u] as number;
    const he1 = nodeYHi[u] as number;
    if (he1 - hs1 > subHu) {
      a = -subHu;
      for (let i = hs1; i < he1; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0) a++;
      }
    }
    const vs1 = nodeXLo[v] as number;
    const ve1 = nodeXHi[v] as number;
    if (ve1 - vs1 > subV) {
      a -= subV;
      for (let i = vs1; i < ve1; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0) a++;
      }
    }
    if (a === 0) return 0;
    let b = 0;
    const vs2 = nodeXLo[u] as number;
    const ve2 = nodeXHi[u] as number;
    if (ve2 - vs2 > subV) {
      b = -subV;
      for (let i = vs2; i < ve2; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0 && ++b >= a) return a;
      }
    }
    const hs2 = nodeYLo[v] as number;
    const he2 = nodeYHi[v] as number;
    if (he2 - hs2 > subHv) {
      b -= subHv;
      for (let i = hs2; i < he2; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0 && ++b >= a) return a;
      }
    }
    return b;
  }

  /** How many nodes a line across at height y, from x1 to x2, runs through; u and v are its ends. */
  hitH(u: number, v: number, y: number, x1: number, x2: number): number {
    this.ensureNodeIndex();
    const byYTop = this.byYTop;
    const byYLeft = this.byYLeft;
    const byYId = this.byYId;
    const nn = this.nNodes;
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    // nodes whose top is in (y - NH + 8, y - 8)
    const from = y - NH + 8;
    const to = y - 8;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byYTop[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byYTop[i] as number) >= to) break;
      const bx = byYLeft[i] as number;
      if (hi <= bx + 40 || lo >= bx + (NW - 40)) continue;
      const nd = byYId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  /** How many nodes a line down at x, from y1 to y2, runs through; u and v are its ends. */
  hitV(u: number, v: number, x: number, y1: number, y2: number): number {
    this.ensureNodeIndex();
    const byXLeft = this.byXLeft;
    const byXTop = this.byXTop;
    const byXId = this.byXId;
    const nn = this.nNodes;
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    const from = x - NW + 40;
    const to = x - 40;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byXLeft[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byXLeft[i] as number) >= to) break;
      const by = byXTop[i] as number;
      if (hi <= by + 8 || lo >= by + (NH - 8)) continue;
      const nd = byXId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  /** How many nodes stand in the way of the straight (or once-bent) line from u to v. */
  blocked(u: number, v: number, ux: number, uy: number, vx: number, vy: number): number {
    if (Math.abs(uy - vy) <= 8) return this.hitH(u, v, uy, ux, vx);
    if (Math.abs(ux - vx) <= 8) return this.hitV(u, v, ux, uy, vy);
    const a = this.hitH(u, v, uy, ux, vx) + this.hitV(u, v, vx, uy, vy);
    if (a === 0) return 0;
    const b1 = this.hitV(u, v, ux, uy, vy);
    if (b1 >= a) return a;
    const b = b1 + this.hitH(u, v, vy, ux, vx);
    return Math.min(a, b);
  }

  /** The room inside the boxes of the last list of `s` that none of their children takes. */
  private deadRoom(s: number): number {
    const isGroup = this.m.isGroup;
    const parent = this.m.parent;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    const area = this.areaBuf;
    const list = this.listBuf;
    const listLen = this.listLen;
    for (let i = 0; i < listLen; i++) area[list[i] as number] = 0;
    for (let i = 0; i < listLen; i++) {
      const b = list[i] as number;
      if (b === s) continue;
      const p = parent[b] as number;
      area[p] =
        (area[p] as number) +
        ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
    }
    let dead = 0;
    for (let i = 0; i < listLen; i++) {
      const b = list[i] as number;
      if (!isGroup[b] || (area[b] as number) === 0) continue;
      dead +=
        ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number)) -
        (area[b] as number);
    }
    return dead;
  }

  /** solve(s) and cost(s): infinity where the cost is above `cutoff` (which see). */
  evaluate(s: number, cutoff = Number.POSITIVE_INFINITY): number {
    this.solve(s);
    return this.cost(s, cutoff);
  }

  /** How many times too large for the screen the subtree of s is, after solve(s): 1 when it fits. */
  over(s: number): number {
    const w = (this.gr[s] as number) - (this.gx[s] as number);
    const h = (this.gb[s] as number) - (this.gy[s] as number);
    return Math.max(1, w / this.prm.fitW, h / this.prm.fitH);
  }

  /** The two directions of a layered child are tried where it is placed. A folded box keeps its rows. */
  variants(c: number): number[] {
    if (!this.arranges(c) || this.rowsOfGroups[c] || (this.orient[c] as number) >= 2) return [-1];
    return this.layered[c] && this.mayTurn(c) ? [0, 1] : [-1];
  }

  /**
   * Folds a single line of children into rows where the subtree of s then fits the screen better
   * than `over` and, with not fitting counted in, reads better than `plain`: into the number of
   * rows that does so best. Returns false, and changes nothing, when no number of rows will do.
   * A box that follows g outside the subtree of s is folded with it: the groups written `like` in
   * it that its fold leaves out of their column count as well (`apartInFollowers`).
   */
  foldToFit(g: number, s: number, over: number, plain: number): boolean {
    const was = this.orient[g] as number;
    const stages = (this.ranks[g] as number[][]).length;
    const followers = this.followersOutside(g, s);
    let code = -1;
    let least = plain + this.apartInFollowers(followers) + this.prm.fit * over;
    for (let k = 1; k <= Math.min(stages, 12); k++) {
      this.orient[g] = k === 1 ? 0 : k;
      this.setLayered(g);
      const cost = this.evaluate(s) + this.apartInFollowers(followers);
      const o = this.over(s);
      if (o < over - 1e-6 && cost + this.prm.fit * o < least - 1e-6) {
        least = cost + this.prm.fit * o;
        code = this.orient[g] as number;
      }
    }
    this.orient[g] = code >= 0 ? code : was;
    this.setLayered(g);
    return code >= 0;
  }

  /**
   * The boxes that take their arrangement from g, also by way of others (`reindex`), outside the
   * subtree of s and holding groups written `like` one another; undefined where there are none.
   */
  private followersOutside(g: number, s: number): Set<number> | undefined {
    if (this.alike.length === 0 || !this.m.followers.has(g)) return undefined;
    const out = new Set<number>();
    const todo = [g];
    while (todo.length > 0) {
      for (const f of this.m.followers.get(todo.pop() as number) ?? []) {
        if (out.has(f.target)) continue;
        out.add(f.target);
        todo.push(f.target);
      }
    }
    for (const b of out) if (this.inside(b, s)) out.delete(b);
    const parent = this.m.parent;
    return this.alike.some(([a]) => out.has(parent[a] as number)) ? out : undefined;
  }

  /**
   * What breaking the rule of groups written `like` costs in the boxes `inside` (`cost`, which
   * sees only the subtree it judges): pairs that do not stand one above the other, and pairs of
   * piles that cannot both be columns.
   */
  private apartInFollowers(inside: Set<number> | undefined): number {
    const prm = this.prm;
    if (!inside || prm.likeOff > 0 || prm.likeStack <= 0) return 0;
    const parent = this.m.parent;
    const present = (b: number): boolean => inside.has(parent[b] as number);
    let apart = 0;
    for (const [a, b] of this.alike) if (present(a) && this.rel(a, b) !== ABOVE) apart++;
    return prm.likeStack * (apart + this.crossed(present));
  }

  /**
   * Whether a box of nodes may be laid top to bottom instead of left to right: only when no line of
   * the flow runs between two of its own nodes. A chain inside a group reads left to right.
   */
  mayTurn(g: number): boolean {
    if ((this.m.kids[g] as number[]).length <= 1) return false;
    if (this.prm.chainRows === 0) return true;
    return !this.hasInnerFlow[g];
  }

  setVariant(c: number, v: number): void {
    if (v < 0 || this.orient[c] === v) return;
    this.orient[c] = v;
    this.setLayered(c);
  }

  /** Positions at which a child is tried in an order of length len. */
  candidates(g: number, c: number, order: number[], full: boolean): number[] {
    const len = order.length;
    if (full) {
      const all: number[] = [];
      for (let i = len; i >= 0; i--) all.push(i);
      return all;
    }
    const set = new Set<number>([len, 0]);
    const m = this.m;
    for (const e of m.edges) {
      if (e.lca !== g) continue;
      const other = e.cu === c ? e.cv : e.cv === c ? e.cu : -1;
      if (other < 0) continue;
      const p = order.indexOf(other);
      if (p < 0) continue;
      set.add(p);
      set.add(p + 1);
    }
    return [...set].sort((a, b) => b - a);
  }

  /**
   * Orders the nodes in each rank of a box of nodes by where their lines to the outside lead, as
   * the diagram stands after the last evaluate. Returns the order of before, or nothing when the
   * nodes already stand so.
   */
  fitOrder(c: number): number[][] | undefined {
    const m = this.m;
    const o = this.orient[c] as number;
    if (!this.layered[c] || this.rowsOfGroups[c] || o > 1) return undefined;
    const ranks = this.ranks[c] as number[][];
    if (ranks.every((rank) => rank.length < 2)) return undefined;
    // nodes of a rank stand one above the other in a box laid across, and side by side in one laid down
    const at = (b: number): number =>
      o === 0
        ? m.isGroup[b]
          ? ((this.gy[b] as number) + (this.gb[b] as number)) / 2
          : (this.gy[b] as number) + CY
        : m.isGroup[b]
          ? ((this.gx[b] as number) + (this.gr[b] as number)) / 2
          : (this.gx[b] as number) + NW / 2;
    const sum = new Map<number, number>();
    const lines = new Map<number, number>();
    for (const e of m.edges) {
      const mine = m.parent[e.u] === c ? e.u : m.parent[e.v] === c ? e.v : -1;
      const other = mine === e.u ? e.v : e.u;
      if (mine < 0 || this.inside(other, c)) continue;
      sum.set(mine, (sum.get(mine) ?? 0) + at(other));
      lines.set(mine, (lines.get(mine) ?? 0) + 1);
    }
    const key = (k: number): number =>
      lines.has(k) ? (sum.get(k) as number) / (lines.get(k) as number) : at(k);
    const fitted = ranks.map((rank) => {
      const order = rank.map((k, i) => ({ k, i, at: key(k) }));
      order.sort((a, b) => a.at - b.at || a.i - b.i);
      return order.map((x) => x.k);
    });
    if (fitted.every((rank, r) => rank.every((k, i) => k === (ranks[r] as number[])[i])))
      return undefined;
    this.ranks[c] = fitted;
    this.setLayered(c);
    return ranks;
  }

  /**
   * Tries child c of g at every allowed place; calls back with the cost of each. With `refit`, a
   * box of nodes is also tried with its nodes ordered for the place, and where that is better the
   * callback is given that order. `getCutoff` gives the cost the callback takes a place under, as
   * it stands before each place: a place that costs more may be given as infinity (`cost`).
   */
  tryPlaces(
    g: number,
    c: number,
    scope: number,
    cb: (cost: number, i: number, j: number, v: number, ranks?: number[][]) => void,
    refit = false,
    skipI = -1,
    skipJ = -1,
    skipV = -2,
    getCutoff?: () => number,
  ): void {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const full = P.length < this.prm.fullSearchKids;
    const ci = this.candidates(g, c, P, full);
    const cj = this.candidates(g, c, M, full);
    this.setActive(c, 1);
    for (const v of this.variants(c)) {
      this.setVariant(c, v);
      const sameV = skipI >= 0 && (v < 0 || v === skipV);
      for (const i of ci) {
        P.splice(i, 0, c);
        const sameVI = sameV && i === skipI;
        for (const j of cj) {
          if (sameVI && j === skipJ) continue;
          M.splice(j, 0, c);
          this.reindex(g);
          const cut = getCutoff ? getCutoff() : Number.POSITIVE_INFINITY;
          let cost = this.evaluate(scope, cut);
          let ranks: number[][] | undefined;
          const was = refit ? this.fitOrder(c) : undefined;
          if (was) {
            const fitted = this.evaluate(scope, Math.min(cut, cost));
            if (fitted < cost - 1e-9) {
              cost = fitted;
              ranks = this.ranks[c] as number[][];
            }
            this.ranks[c] = was;
            this.setLayered(c);
          }
          cb(cost, i, j, v, ranks);
          M.splice(j, 1);
        }
        P.splice(i, 1);
      }
    }
  }

  /** The children in the order of the flow: what feeds a child comes before it, then reading order. */
  flowOrder(g: number, list: number[]): number[] {
    const m = this.m;
    const indeg = new Map<number, number>(list.map((c) => [c, 0]));
    const out = new Map<number, number[]>(list.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      if (!indeg.has(e.cu) || !indeg.has(e.cv)) continue;
      (out.get(e.cu) as number[]).push(e.cv);
      indeg.set(e.cv, (indeg.get(e.cv) as number) + 1);
    }
    const byReading = (a: number, b: number): number =>
      (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b;
    const left = new Set(list);
    const order: number[] = [];
    while (left.size > 0) {
      const ready = [...left].filter((c) => (indeg.get(c) as number) <= 0).sort(byReading);
      const next =
        ready.length > 0 ? (ready[0] as number) : ([...left].sort(byReading)[0] as number);
      left.delete(next);
      order.push(next);
      for (const d of out.get(next) as number[]) indeg.set(d, (indeg.get(d) as number) - 1);
    }
    return order;
  }

  /**
   * The children of a box in stages: a child stands one stage after the last that feeds it.
   * Inside a stage the children are ordered to keep their lines from crossing.
   */
  stagesOf(g: number, conn: number[]): number[][] {
    const m = this.m;
    const at = new Map<number, number>(conn.map((c, i) => [c, i]));
    const feeds = new Map<number, number[]>(conn.map((c) => [c, []]));
    const fed = new Map<number, number[]>(conn.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      const iu = at.get(e.cu);
      const iv = at.get(e.cv);
      if (iu === undefined || iv === undefined || iu >= iv) continue;
      (feeds.get(e.cu) as number[]).push(e.cv);
      (fed.get(e.cv) as number[]).push(e.cu);
    }
    const stage = new Map<number, number>();
    for (const c of conn) {
      let r = 0;
      for (const a of fed.get(c) as number[]) r = Math.max(r, (stage.get(a) as number) + 1);
      stage.set(c, r);
    }
    const depth = Math.max(0, ...stage.values()) + 1;
    const stages: number[][] = Array.from({ length: depth }, () => []);
    for (const c of conn) (stages[stage.get(c) as number] as number[]).push(c);
    const place = new Map<number, number>();
    const settle = (st: number[]): void => {
      for (let i = 0; i < st.length; i++) place.set(st[i] as number, i);
    };
    for (const st of stages) settle(st);
    const sweep = (towards: Map<number, number[]>, order: number[][]): void => {
      for (const st of order) {
        const key = new Map<number, number>();
        for (const c of st) {
          const ns = towards.get(c) as number[];
          key.set(
            c,
            ns.length === 0
              ? (place.get(c) as number)
              : ns.reduce((sum, x) => sum + (place.get(x) as number), 0) / ns.length,
          );
        }
        st.sort(
          (a, b) =>
            (key.get(a) as number) - (key.get(b) as number) ||
            (at.get(a) as number) - (at.get(b) as number),
        );
        settle(st);
      }
    };
    sweep(fed, stages);
    sweep(feeds, [...stages].reverse());
    sweep(fed, stages);
    return stages;
  }

  /** First arrangement of a box whose children are not all nodes: a few best partial arrangements are kept. */
  arrangeFree(g: number): void {
    const m = this.m;
    const all = this.coreKids(g);
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    const iso = all.filter((c) => !m.connected[c]);
    for (const c of all) this.setActive(c, 0);
    this.dirtyYGroup(g);
    interface State {
      P: number[];
      M: number[];
      orient: Array<[number, number]>;
      cost: number;
      /** Where the children stand: two arrangements that draw the same picture are one. */
      sig: string;
    }
    let beam: State[] = [{ P: [], M: [], orient: [], cost: 0, sig: '' }];
    for (const c of conn) {
      const next: State[] = [];
      for (const st of beam) {
        this.P[g] = [...st.P];
        this.M[g] = [...st.M];
        for (const [k, o] of st.orient) this.setVariant(k, o);
        const found: Array<{ cost: number; i: number; j: number; v: number; sig: string }> = [];
        this.tryPlaces(g, c, g, (cost, i, j, v) => {
          let sig = '';
          for (const k of this.P[g] as number[])
            sig += `${k}:${this.gx[k]},${this.gy[k]},${this.gr[k]},${this.gb[k]};`;
          found.push({ cost, i, j, v, sig });
        });
        found.sort((a, b) => a.cost - b.cost);
        const seenHere = new Set<string>();
        for (const f of found) {
          if (seenHere.has(f.sig)) continue;
          seenHere.add(f.sig);
          if (seenHere.size > this.prm.beam) break;
          const P = [...st.P];
          const M = [...st.M];
          P.splice(f.i, 0, c);
          M.splice(f.j, 0, c);
          next.push({
            P,
            M,
            orient: f.v < 0 ? st.orient : [...st.orient, [c, f.v]],
            cost: f.cost,
            sig: f.sig,
          });
        }
      }
      next.sort((a, b) => a.cost - b.cost);
      {
        const seen = new Set<string>();
        beam = [];
        for (const st of next) {
          if (seen.has(st.sig)) continue;
          seen.add(st.sig);
          beam.push(st);
          if (beam.length >= this.prm.beam) break;
        }
      }
    }
    const best = beam[0] as State;
    for (const [k, o] of best.orient) this.setVariant(k, o);
    let stages: number[][] = [];
    /** The box is laid in stages, folded into rows (rows: 0 for one row, else how many). */
    let folded = false;
    let rows = 0;
    const acrossKids: Array<[number, number]> = [];
    if (conn.length > 2) {
      stages = this.stagesOf(g, conn);
      const consider = (cand: { P: number[]; M: number[] }): void => {
        this.P[g] = [...cand.P];
        this.M[g] = [...cand.M];
        this.reindex(g);
        const cost = this.evaluate(g);
        if (cost < best.cost - 1e-6) {
          best.cost = cost;
          best.P = cand.P;
          best.M = cand.M;
        }
      };
      // The children in stages, as a box of nodes is laid out: kept where the whole reads better.
      if (this.prm.staged > 0 && stages.length >= 2 && stages.length < conn.length) {
        consider(acrossOrder([stages]));
        consider(downOrder(stages));
      }
      // Folding is for the screen's sake: a single line of children that does not fit the screen
      // is laid in stages, each child across, and folded into rows, read like the lines of a text,
      // where that fits better and does not cost more to read than it gains. Children that branch
      // are never folded.
      if (stages.length >= 2 && stages.length === conn.length) {
        this.P[g] = [...best.P];
        this.M[g] = [...best.M];
        this.reindex(g);
        this.solve(g);
        const over = this.over(g);
        if (over > 1 + 1e-6) this.lines++;
        if (this.prm.fold > 0 && over > 1 + 1e-6) {
          for (const c of conn) if (this.variants(c).length > 1) acrossKids.push([c, 0]);
          for (const [k, o] of acrossKids) this.setVariant(k, o);
          this.layered[g] = 1;
          this.rowsOfGroups[g] = 1;
          this.ranks[g] = stages;
          this.isoOf[g] = iso;
          this.orient[g] = 0;
          folded = this.foldToFit(g, g, over, best.cost);
          rows = this.orient[g] as number;
          this.layered[g] = 0;
          this.rowsOfGroups[g] = 0;
          this.isoOf[g] = undefined;
          this.orient[g] = 0;
          if (!folded) for (const [k, o] of best.orient) this.setVariant(k, o);
        }
      }
    }
    for (const c of all) this.setActive(c, 1);
    if (folded) {
      for (const [k, o] of acrossKids) this.setVariant(k, o);
      this.layered[g] = 1;
      this.rowsOfGroups[g] = 1;
      this.ranks[g] = stages;
      this.isoOf[g] = iso;
      this.orient[g] = rows;
      this.setLayered(g);
      return;
    }
    // Children without any line go in a row below the rest.
    this.P[g] = [...best.P, ...iso];
    this.M[g] = [...iso, ...best.M];
    this.reindex(g);
  }

  /** First arrangement of a box that holds nodes only: columns (or rows) in the order of the flow. */
  arrangeLayered(g: number): void {
    const m = this.m;
    const all = [...this.coreKids(g)].sort(
      (a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b,
    );
    // Two nodes share a rank unless the flow leads from one to the other.
    const member = new Set(all);
    const before = new Map<number, number[]>(all.map((c) => [c, []]));
    // The boxes met from each child, marked with its place in `all`: no set for each child.
    const met = new Int32Array(m.n).fill(-1);
    for (const [i, a] of all.entries()) {
      met[a] = i;
      const st = [a];
      while (st.length > 0) {
        const x = st.pop() as number;
        for (const y of m.dag[x] as number[]) {
          if (met[y] === i) continue;
          met[y] = i;
          st.push(y);
          if (member.has(y)) (before.get(y) as number[]).push(a);
        }
      }
    }
    const rankOf = new Map<number, number>();
    for (const c of [...all].sort((a, b) => (m.grank[a] as number) - (m.grank[b] as number))) {
      let r = 0;
      for (const a of before.get(c) as number[]) r = Math.max(r, (rankOf.get(a) ?? 0) + 1);
      rankOf.set(c, r);
    }
    const depth = Math.max(0, ...rankOf.values()) + 1;
    const ranks: number[][] = Array.from({ length: depth }, () => []);
    for (const c of all) (ranks[rankOf.get(c) as number] as number[]).push(c);
    this.ranks[g] = ranks;
    this.layered[g] = 1;
    this.orient[g] = 0;
    this.setLayered(g);
    if (g === 0 && this.mayTurn(g)) {
      let best = 0;
      let bestCost = this.evaluate(g);
      for (const v of this.variants(g)) {
        if (v <= 0) continue;
        this.orient[g] = v;
        this.setLayered(g);
        const cost = this.evaluate(g);
        if (cost < bestCost) {
          bestCost = cost;
          best = v;
        }
      }
      this.orient[g] = best;
      this.setLayered(g);
    }
    // A single line of nodes that is wider than the screen is folded into rows.
    if (
      ranks.every((rank) => rank.length === 1) &&
      ranks.length * (NW + this.prm.gapFlowX) + 2 * PAD > this.prm.fitW
    )
      this.lines++;
    if (this.prm.fold > 0 && this.orient[g] === 0 && ranks.every((rank) => rank.length === 1)) {
      const plain = this.evaluate(g);
      const over = this.over(g);
      if (over > 1 + 1e-6) this.foldToFit(g, g, over, plain);
    }
  }

  /**
   * Arranges every box, the inside first, in the order written; the leader of a follower before
   * the box that holds the follower, which is arranged with the follower at the size its leader
   * gives it: so the picture does not depend on which of two boxes is written first.
   */
  arrangeAll(): void {
    const m = this.m;
    const seen = new Uint8Array(m.n);
    const walk = (g: number): void => {
      if (seen[g]) return;
      seen[g] = 1;
      for (const c of m.kids[g] as number[]) if (m.isGroup[c]) walk(c);
      if (!this.arranges(g)) {
        walk(this.leadOf[g] as number);
        return;
      }
      const ks = this.coreKids(g);
      if (ks.length === 0) {
        this.reindex(g);
        return;
      }
      if (ks.every((c) => !m.isGroup[c])) this.arrangeLayered(g);
      else this.arrangeFree(g);
    };
    walk(0);
  }

  /** Takes each child out and puts it back where the whole diagram is best. */
  improveFree(g: number): boolean {
    const m = this.m;
    let changed = false;
    let base = this.evaluate(0);
    for (const c of [...(this.P[g] as number[])]) {
      if (!m.connected[c] || c === this.held) continue;
      const P = this.P[g] as number[];
      const M = this.M[g] as number[];
      const oi = P.indexOf(c);
      const oj = M.indexOf(c);
      const ov = this.layered[c] ? (this.orient[c] as number) : -1;
      P.splice(oi, 1);
      M.splice(oj, 1);
      let bi = oi;
      let bj = oj;
      let bv = ov;
      let bestCost = base - 1e-6;
      let found = false;
      let order: number[][] | undefined;
      const refit = this.prm.useShared > 0 && this.isShared[c] === this.prm.useShared;
      this.tryPlaces(
        g,
        c,
        0,
        (cost, i, j, v, ranks) => {
          if (cost < bestCost - 1e-9) {
            bestCost = cost;
            bi = i;
            bj = j;
            bv = v;
            order = ranks;
            found = true;
          }
        },
        refit,
        refit ? -1 : oi,
        refit ? -1 : oj,
        refit ? -2 : ov,
        // Only a place under the best one is taken: one dearer is not worked out to the end.
        () => bestCost,
      );
      this.setVariant(c, bv);
      if (order) {
        this.ranks[c] = order;
        this.setLayered(c);
      }
      P.splice(bi, 0, c);
      M.splice(bj, 0, c);
      this.reindex(g);
      if (found) {
        base = bestCost;
        changed = true;
      }
    }
    return changed;
  }

  /**
   * Folds a box whose children stand in a single line into rows when the whole diagram, as it is
   * arranged now, does not fit the screen and fits better with the box folded.
   */
  foldIfTooLarge(g: number): boolean {
    if (this.prm.fold <= 0 || this.layered[g] || this.held >= 0) return false;
    const m = this.m;
    const all = this.coreKids(g);
    if (all.length <= 2) return false;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    if (conn.length <= 2) return false;
    const stages = this.stagesOf(g, conn);
    if (stages.length < 2 || stages.length !== conn.length) return false;
    const plain = this.evaluate(0);
    const over = this.over(0);
    if (over <= 1 + 1e-6) return false;
    const P0 = this.P[g] as number[];
    const M0 = this.M[g] as number[];
    const was: Array<[number, number]> = [];
    for (const c of conn) {
      if (this.variants(c).length <= 1) continue;
      was.push([c, this.orient[c] as number]);
      this.setVariant(c, 0);
    }
    this.layered[g] = 1;
    this.rowsOfGroups[g] = 1;
    this.ranks[g] = stages;
    this.isoOf[g] = all.filter((c) => !m.connected[c]);
    this.orient[g] = 0;
    if (this.foldToFit(g, 0, over, plain)) return true;
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    this.orient[g] = 0;
    for (const [c, o] of was) this.setVariant(c, o);
    this.P[g] = P0;
    this.M[g] = M0;
    this.reindex(g);
    return false;
  }

  improveLayered(g: number): boolean {
    const ranks = this.ranks[g] as number[][];
    const o = this.orient[g] as number;
    const vars = this.variants(g);
    let hasOtherVar = false;
    for (let i = 0; i < vars.length; i++) {
      const v = vars[i] as number;
      if (v >= 0 && v !== o) {
        hasOtherVar = true;
        break;
      }
    }
    let hasMultiRank = false;
    for (let i = 0; i < ranks.length; i++) {
      if ((ranks[i] as number[]).length >= 2) {
        hasMultiRank = true;
        break;
      }
    }
    if (!hasOtherVar && !hasMultiRank) return false;
    let changed = false;
    let base = this.evaluate(0);
    if (hasOtherVar) {
      let best = o;
      for (const v of vars) {
        if (v < 0 || v === o) continue;
        this.orient[g] = v;
        this.setLayered(g);
        // Taken only under `base`: a dearer one is cut short (`cost`), as below.
        const cost = this.evaluate(0, base);
        if (cost < base - 1e-6) {
          base = cost;
          best = v;
        }
      }
      this.orient[g] = best;
      this.setLayered(g);
      if (best !== o) changed = true;
    }
    if (hasMultiRank) {
      // A flattened shared box with no internal flow takes its node order from where its outside
      // lines lead (`fitOrder`), rather than swapping on the search's left-packed coordinates.
      if (
        this.prm.useShared > 0 &&
        this.isShared[g] === this.prm.useShared &&
        !this.hasInnerFlow[g]
      ) {
        if (hasOtherVar) this.solve(0);
        if (this.fitOrder(g)) changed = true;
        return changed;
      }
      for (let pass = 0; pass < 2; pass++) {
        let moved = false;
        for (const rank of ranks) {
          for (let i = 0; i + 1 < rank.length; i++) {
            const a = rank[i] as number;
            rank[i] = rank[i + 1] as number;
            rank[i + 1] = a;
            this.setLayered(g);
            const cost = this.evaluate(0, base);
            if (cost < base - 1e-6) {
              base = cost;
              moved = true;
              changed = true;
            } else {
              rank[i + 1] = rank[i] as number;
              rank[i] = a;
              this.setLayered(g);
            }
          }
        }
        if (!moved) break;
      }
    }
    return changed;
  }

  /**
   * The improvement passes, top down over the boxes: at most `most` rounds, and none more once a
   * round changes nothing. `only`: the boxes that take part (all where not given).
   */
  improveAll(most = this.prm.rounds, only?: ReadonlySet<number>): void {
    const m = this.m;
    const order: number[] = [];
    const q = [0];
    for (let h = 0; h < q.length; h++) {
      const g = q[h] as number;
      if (this.kidsOf(g).length > 0 && this.arranges(g) && (!only || only.has(g))) order.push(g);
      for (const c of this.kidsOf(g)) if (m.isGroup[c]) q.push(c);
    }
    for (let round = 0; round < most; round++) {
      let any = false;
      for (const g of order) {
        let changed =
          this.coreKids(g).length === 0
            ? false
            : this.layered[g]
              ? this.improveLayered(g)
              : this.improveFree(g);
        if (this.improvePins(g)) changed = true;
        if (this.foldIfTooLarge(g)) changed = true;
        if (changed) any = true;
      }
      if (!any) break;
    }
  }

  /**
   * Turns the boxes on the way down from b to the node `end` towards where the rest stands: top
   * down, the child of each on that way goes to its best place in it (in a box laid in stages, to
   * its best place in its stage), where the whole then costs less. One move each.
   */
  turnTowards(b: number, end: number): void {
    const m = this.m;
    const way: number[] = [];
    for (let x = end; x > 0 && x !== b; x = m.parent[x] as number) way.push(x);
    if (way.length === 0 || m.parent[way[way.length - 1] as number] !== b) return;
    way.reverse();
    let box = b;
    for (const c of way) {
      if (!this.arranges(box)) break;
      if (!this.layered[box]) {
        const P = this.P[box] as number[];
        const M = this.M[box] as number[];
        const oi = P.indexOf(c);
        const oj = M.indexOf(c);
        if (oi >= 0 && oj >= 0) {
          const ov = this.layered[c] ? (this.orient[c] as number) : -1;
          let least = this.evaluate(0) - 1e-6;
          let bi = oi;
          let bj = oj;
          let bv = ov;
          P.splice(oi, 1);
          M.splice(oj, 1);
          this.tryPlaces(
            box,
            c,
            0,
            (cost, i, j, v) => {
              if (cost < least - 1e-9) {
                least = cost;
                bi = i;
                bj = j;
                bv = v;
              }
            },
            false,
            oi,
            oj,
            ov,
            // A place is taken only under `least`, as a rank below: dearer ones are cut short.
            () => least,
          );
          this.setVariant(c, bv);
          P.splice(bi, 0, c);
          M.splice(bj, 0, c);
          this.reindex(box);
        }
      } else if (!this.rowsOfGroups[box]) {
        const rank = (this.ranks[box] as number[][]).find((r) => r.includes(c));
        if (rank && rank.length > 1) {
          let least = this.evaluate(0) - 1e-6;
          const at = rank.indexOf(c);
          let best = at;
          rank.splice(at, 1);
          for (let k = 0; k <= rank.length; k++) {
            if (k === at) continue;
            rank.splice(k, 0, c);
            this.setLayered(box);
            const cost = this.evaluate(0, least);
            if (cost < least - 1e-9) {
              least = cost;
              best = k;
            }
            rank.splice(k, 1);
          }
          rank.splice(best, 0, c);
          this.setLayered(box);
        }
      }
      box = c;
    }
  }

  /** How many nodes stand inside b (1 for a node). */
  nodesIn(b: number): number {
    const m = this.m;
    if (!m.isGroup[b]) return 1;
    let k = 0;
    for (let x = 1; x < m.n; x++) if (!m.isGroup[x] && !m.phantom[x] && this.inside(x, b)) k++;
    return k;
  }

  /**
   * Tries to make the longest lines shorter where the improvement passes cannot. The passes move
   * one child at a time, so a line from a small box to a node deep inside a large one stays long
   * where it would only get short with the small box on the near side of the large one and the
   * boxes inside that one turned towards it: no single move pays for that.
   *
   * After one more round of the passes, for each of the `count` longest lines (as the cost counts
   * them) between two children of a box laid out freely, the smaller of the two is stood on each
   * side of the other in turn, at its best place there. The boxes on the way down to both ends of
   * the line turn towards it (`turnTowards`), and it is held while the passes run over those boxes
   * (`most` rounds at most). Where the whole then costs less than before, it is let go and they run
   * again. The arrangement that costs least is kept, and every box then settles round it. Returns
   * whether the arrangement changed.
   */
  reachLines(count: number, most: number): boolean {
    const m = this.m;
    const prm = this.prm;
    const start = this.evaluate(0);
    this.improveAll(most);
    let base = this.evaluate(0);
    let changed = base < start - 1e-6;
    // the lines, longest first, as the cost counts their length
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const lines: Array<{ a: number; b: number; u: number; v: number; g: number; len: number }> = [];
    /** For a copy: the box at the head of its leaders, and the box of that one for each of its own. */
    const leadsOf = new Map<number, { root: number; back: Map<number, number> }>();
    for (const e of m.edges) {
      if (e.kind === 1 || e.cu === e.cv || this.layered[e.lca]) continue;
      if (m.isGroup[e.u] || m.isGroup[e.v] || m.phantom[e.u] || m.phantom[e.v]) continue;
      // the places of another piece are those of its last layout, not of this one
      if (!this.has(e.u) || !this.has(e.v)) continue;
      const dx = (this.gx[e.v] as number) - (this.gx[e.u] as number);
      const dy = (this.gy[e.v] as number) - (this.gy[e.u] as number);
      const len = e.w * (Math.abs(dx) / px + (prm.mu * Math.abs(dy)) / py);
      if (this.arranges(e.lca)) {
        lines.push({ a: e.cu, b: e.cv, u: e.u, v: e.v, g: e.lca, len });
        continue;
      }
      // A line inside a copy is tried in the box its copy is arranged as: what moves there moves
      // in every copy of it.
      let lead = leadsOf.get(e.lca);
      if (!lead) {
        const { root, parts } = this.partsOf(e.lca);
        lead = { root, back: new Map([...parts].map(([r, x]) => [x, r])) };
        leadsOf.set(e.lca, lead);
      }
      const [a, b, u, v] = [e.cu, e.cv, e.u, e.v].map((x) => lead.back.get(x) ?? -1) as number[];
      if ((a as number) < 0 || (b as number) < 0 || (u as number) < 0 || (v as number) < 0)
        continue;
      lines.push({
        a: a as number,
        b: b as number,
        u: u as number,
        v: v as number,
        g: lead.root,
        len,
      });
    }
    lines.sort((p, q) => q.len - p.len);
    const seen = new Set<number>();
    let left = count;
    for (const line of lines) {
      if (left <= 0) break;
      const g = line.g;
      const mover = this.nodesIn(line.a) < this.nodesIn(line.b) ? line.a : line.b;
      const other = mover === line.a ? line.b : line.a;
      if (seen.has(mover * m.n + other)) continue;
      seen.add(mover * m.n + other);
      const P = this.P[g] as number[];
      const M = this.M[g] as number[];
      const oi = P.indexOf(mover);
      const oj = M.indexOf(mover);
      if (oi < 0 || oj < 0) continue;
      left--;
      // the best place on each side of the other
      const ov = this.layered[mover] ? (this.orient[mover] as number) : -1;
      P.splice(oi, 1);
      M.splice(oj, 1);
      const sides: Array<{ i: number; j: number; v: number; cost: number } | undefined> = [];
      this.tryPlaces(
        g,
        mover,
        0,
        (cost, i, j, v) => {
          const r = this.rel(mover, other);
          const s = sides[r];
          if (!s || cost < s.cost) sides[r] = { i, j, v, cost };
        },
        false,
        oi,
        oj,
        ov,
        // The best place so far on the side the place tried is on (`reindex` has placed it): one
        // dearer is cut short; none is, while that side has no place yet.
        () => sides[this.rel(mover, other)]?.cost ?? Number.POSITIVE_INFINITY,
      );
      P.splice(oi, 0, mover);
      M.splice(oj, 0, mover);
      this.setVariant(mover, ov);
      this.reindex(g);
      // the boxes that take part: g, and those on the way down from g to both ends of the line
      const part = new Set<number>([g]);
      for (const end of [line.u, line.v]) {
        for (let b = m.parent[end] as number; b > 0 && b !== g; b = m.parent[b] as number) {
          part.add(b);
        }
      }
      let best: (() => void) | undefined;
      for (const s of sides) {
        if (!s) continue;
        const back = this.keep();
        const P2 = this.P[g] as number[];
        const M2 = this.M[g] as number[];
        P2.splice(P2.indexOf(mover), 1);
        M2.splice(M2.indexOf(mover), 1);
        P2.splice(s.i, 0, mover);
        M2.splice(s.j, 0, mover);
        this.setVariant(mover, s.v);
        this.reindex(g);
        this.turnTowards(other, mover === line.a ? line.v : line.u);
        this.turnTowards(mover, mover === line.a ? line.u : line.v);
        this.held = mover;
        this.improveAll(most, part);
        this.held = -1;
        if (this.evaluate(0) < base - 1e-6) {
          this.improveAll(most, part);
          base = this.evaluate(0);
          best = this.keep();
        }
        back();
      }
      if (best) {
        best();
        changed = true;
      }
    }
    // every box settles round what moved
    if (changed) this.improveAll(most);
    return changed;
  }

  /**
   * Groups in `list` where a rendered border-mounted node stands outside the drawn frame, on or
   * within `PIN_CORNER` of a corner, or inside a top border's zone-name clearance.
   */
  private defectivePinGroups(
    list: number[],
    left: Float64Array,
    right: Float64Array,
    top: Float64Array,
    bottom: Float64Array,
  ): number[] {
    const m = this.m;
    const bad: number[] = [];
    for (const g of list) {
      const pins = this.pinsOf[g];
      if (!pins || g === 0) continue;
      const gl = left[g] as number;
      const gr = right[g] as number;
      const gt = top[g] as number;
      const gb = bottom[g] as number;
      const nameEnd = zoneNeededWidth(m.labels[g] as string, m.hasIcon[g] === 1) - 12;
      for (const k of pins) {
        if (!this.active[k] || m.phantom[k]) continue;
        const cx = (left[k] as number) + NW / 2;
        const cy = (top[k] as number) + CY;
        if (this.pinAmiss(this.pinSide[k] as number, cx, cy, gl, gr, gt, gb, nameEnd)) {
          bad.push(g);
          break;
        }
      }
    }
    return bad;
  }

  /** Whether any active border-mounted node in `layout` has a corner, span, or header-name defect. */
  hasPinDefect(layout: Layout): boolean {
    const m = this.m;
    for (const g of this.boxesOf(0)) {
      const pins = this.pinsOf[g];
      if (!pins || g === 0) continue;
      const gr = layout.groups[m.ids[g] as string];
      if (!gr) continue;
      const nameEnd = zoneNeededWidth(m.labels[g] as string, m.hasIcon[g] === 1) - 12;
      const right = gr.x + gr.width;
      const bottom = gr.y + gr.height;
      for (const k of pins) {
        if (!this.active[k] || m.phantom[k]) continue;
        const rr = layout.nodes[m.ids[k] as string];
        if (!rr) continue;
        const side = this.pinSide[k] as number;
        if (this.pinAmiss(side, rr.x + NW / 2, rr.y + CY, gr.x, right, gr.y, bottom, nameEnd))
          return true;
      }
    }
    return false;
  }

  /**
   * Whether a node on a border of its box stands amiss (`defectivePinGroups`, `hasPinDefect`):
   * on the top or bottom, within `PIN_CORNER` of a corner or past it, or on the top under the box's
   * name (which ends at `nameEnd`); on the left or right, above or below the frame. `cx`, `cy` are
   * the middle of its station; the frame spans `l` to `r` across and `t` to `b` down.
   */
  private pinAmiss(
    side: number,
    cx: number,
    cy: number,
    l: number,
    r: number,
    t: number,
    b: number,
    nameEnd: number,
  ): boolean {
    if (side === 2 || side === 3)
      return (
        cx - l < PIN_CORNER - 0.5 ||
        r - cx < PIN_CORNER - 0.5 ||
        (side === 2 && cx - l < nameEnd + PIN_CLEAR - 0.5)
      );
    if (side === 0 || side === 1) return cy < t - 0.5 || cy > b + 0.5;
    return false;
  }

  /**
   * How many times the finished rectangles break the rule of groups written `like`, whatever the
   * ties of `finish` were meant to make: a pair written `like` not drawn at one size, or with a
   * part of the copy elsewhere in it than its counterpart in the original; a pair that is to stand
   * one above the other and does, but not in one column (a pair out of order is `unstacked`). A
   * group drawn with no size (rules that could not be solved) is drawn like no other.
   */
  private misdrawnAlike(
    left: Float64Array,
    right: Float64Array,
    top: Float64Array,
    bottom: Float64Array,
  ): number {
    const m = this.m;
    const near = (x: number, y: number): boolean => Math.abs(x - y) < 0.5;
    const w = (g: number): number => (right[g] as number) - (left[g] as number);
    const h = (g: number): number => (bottom[g] as number) - (top[g] as number);
    const drawn = (g: number): boolean => w(g) >= 0.5 && h(g) >= 0.5;
    let broken = 0;
    for (const tp of m.twinPairs) {
      const { a, b } = tp;
      if (!tp.written || !this.has(a) || !this.has(b)) continue;
      let same = drawn(a) && drawn(b) && near(w(a), w(b)) && near(h(a), h(b));
      const walk = (ga: number, gb: number): void => {
        const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
        if (!entry) return;
        for (const ka of m.kids[ga] as number[]) {
          const kb = entry.map.get(ka);
          // an empty place is drawn nowhere: only what both draw is compared
          if (kb === undefined || !this.has(ka) || !this.has(kb)) continue;
          if (m.isGroup[ka]) walk(ka, kb);
          if (m.phantom[ka] || m.phantom[kb]) continue;
          same &&=
            near(
              (left[ka] as number) - (left[a] as number),
              (left[kb] as number) - (left[b] as number),
            ) &&
            near(
              (top[ka] as number) - (top[a] as number),
              (top[kb] as number) - (top[b] as number),
            ) &&
            near(w(ka), w(kb)) &&
            near(h(ka), h(kb));
        }
      };
      walk(a, b);
      if (!same) broken++;
    }
    for (const [a, b] of this.alike) {
      if (!this.has(a) || !this.has(b) || this.rel(a, b) !== ABOVE) continue;
      const inColumn =
        drawn(a) &&
        drawn(b) &&
        near(left[a] as number, left[b] as number) &&
        near(right[a] as number, right[b] as number);
      if (!inColumn || (bottom[a] as number) > (top[b] as number) + 0.5) broken++;
    }
    return broken;
  }

  /**
   * How many lines of the flow stand against the rule of the arrows (`FlowParams.ahead`) in these
   * rectangles (`leadsAstray`).
   */
  private linesAstray(
    left: Float64Array,
    right: Float64Array,
    top: Float64Array,
    bottom: Float64Array,
  ): number {
    const m = this.m;
    if (this.prm.ahead <= 0) return 0;
    const rect = (b: number): Rect => ({
      x: left[b] as number,
      y: top[b] as number,
      width: (right[b] as number) - (left[b] as number),
      height: (bottom[b] as number) - (top[b] as number),
    });
    let count = 0;
    for (const [ei, { u, v, work, kind }] of m.edges.entries()) {
      if (!work || kind !== 0 || !this.has(u) || !this.has(v) || this.isTurn(ei)) continue;
      if (this.inside(u, v) || this.inside(v, u)) continue;
      if (leadsAstray(rect(u), rect(v), !m.isGroup[u] && !m.isGroup[v])) count++;
    }
    return count;
  }

  /**
   * The final coordinates: the same rules, with the total length of the lines made minimal. Then
   * groups built the same way are given exactly the same inside, deepest first.
   *
   * When `repairPins` is true (called only on the winning candidate if its first solve had a
   * border-pin defect), any defective group is re-solved with its vertical-side pins tied to one x
   * and its top/bottom pins constrained between those drawn edges, clear of corners and the name.
   */
  finish(repairPins = false): Layout {
    const m = this.m;
    const n = m.n;
    const list = this.boxesOf(0);
    const WF = 300;
    const WMAIN = this.prm.mainAlign;
    const WO = 100;
    const WBOX = 20;
    const WROOT = 5;
    const WNEAR = 1;
    const WTWIN = 60;
    /**
     * A box folded into rows was folded to fit the screen: across, it keeps the width it was
     * folded to, whatever its lines would gain by drawing the rows apart.
     */
    const WFOLD = 1e7;
    const foldedBox = new Uint8Array(n);
    for (const b of list) {
      if (b === 0 || (this.bandOf[b] as number) === 0) continue;
      const g = m.parent[b] as number;
      if (this.layered[g] && (this.orient[g] as number) >= 2) foldedBox[g] = 1;
    }
    /** The lines inside copies, as lines between the boxes of their originals: [u, v, weight]. */
    const copyLines: Array<[number, number, number]> = [];
    const self = (): Int32Array => {
      const a = new Int32Array(2 * n);
      for (let v = 0; v < 2 * n; v++) a[v] = v;
      return a;
    };
    const depthOf = (b: number): number => {
      let d = 0;
      for (let x = b; x > 0; x = m.parent[x] as number) d++;
      return d;
    };
    /**
     * Sets v at distance d from base, with everything that already stands at a fixed distance from
     * v: false, and nothing changed, where v already stands at another distance from base. Each
     * variable hangs on an anchor that hangs on none (`anc[anc[v]] === anc[v]`), so a tie never
     * loosens one made before.
     */
    const tie = (
      anc: Int32Array,
      off: Float64Array,
      v: number,
      base: number,
      d: number,
    ): boolean => {
      const from = anc[v] as number;
      const to = anc[base] as number;
      const want = (off[base] as number) + d;
      if (from === to) return Math.abs((off[v] as number) - want) < 1e-6;
      const shift = want - (off[v] as number);
      for (let x = 0; x < anc.length; x++) {
        if (anc[x] !== from) continue;
        anc[x] = to;
        off[x] = (off[x] as number) + shift;
      }
      return true;
    };

    const solveOnce = (
      repairGroups?: ReadonlySet<number>,
      noColumns = false,
    ): {
      left: Float64Array;
      right: Float64Array;
      top: Float64Array;
      bottom: Float64Array;
    } => {
      let pinRep: Int32Array | undefined;
      if (repairGroups && repairGroups.size > 0) {
        pinRep = self();
        for (const g of repairGroups) {
          const pins = this.pinsOf[g];
          if (!pins || g === 0) continue;
          let firstL = -1;
          let firstR = -1;
          for (const k of pins) {
            if (!this.active[k]) continue;
            const sd = this.pinSide[k] as number;
            if (sd === 0) {
              if (firstL < 0) firstL = k;
              else pinRep[2 * k] = 2 * firstL;
            } else if (sd === 1) {
              if (firstR < 0) firstR = k;
              else pinRep[2 * k] = 2 * firstR;
            }
          }
        }
      }
      // Each pile that stands as one column is one: its variables across are one from the start.
      const rep = noColumns ? pinRep : this.columnRep(pinRep);
      let ancX = rep ? rep.slice() : self();
      let offX = new Float64Array(2 * n);
      let ancY = self();
      let offY = new Float64Array(2 * n);
      const left = new Float64Array(n);
      const right = new Float64Array(n);
      const top = new Float64Array(n);
      const bottom = new Float64Array(n);
      this.withLabels = true;
      const rx = this.rulesX(0, list, repairGroups, rep);
      if (rx.circle && !noColumns && rep !== pinRep) return solveOnce(repairGroups, true);
      const cx = rx.cons;
      /** rulesX has marked the lines that turn from the end of a row to the start of the next. */
      const turnStamp = this.sweepStamp;
      /** The soft rules of cx that were given up for groups drawn alike. */
      const dropped = new Uint8Array(cx.tail.length);
      /** anchor[v], off[v]: variable v stands at a fixed distance from another variable. */
      /**
       * The positions under the rules of c, with each variable v at `off[v]` from `anchor[v]`.
       * Where `yielded` is given, a soft rule both of whose ends hang on one anchor and that does
       * not hold there is left out and noted in it: the ties of groups written `like` come first.
       */
      const run = (
        c: Cons,
        vertical: boolean,
        anchor: Int32Array,
        off: Float64Array,
        yielded?: number[],
      ): Float64Array | null => {
        const tail: number[] = [];
        const head: number[] = [];
        const len: number[] = [];
        const weight: number[] = [];
        let broken = false;
        let rule = -1;
        const push = (t: number, h: number, l: number, w: number): void => {
          const at = t < 2 * n ? (anchor[t] as number) : t;
          const ah = h < 2 * n ? (anchor[h] as number) : h;
          if (at === ah) {
            // both ends hang on the same variable: the rule either holds already or cannot hold
            if (
              (h < 2 * n ? (off[h] as number) : 0) - (t < 2 * n ? (off[t] as number) : 0) <
              l - 1e-6
            ) {
              if (yielded && rule >= 0 && c.soft[rule]) {
                yielded.push(rule);
                return;
              }
              broken = true;
            }
            return;
          }
          tail.push(at);
          head.push(ah);
          len.push(l + (t < 2 * n ? (off[t] as number) : 0) - (h < 2 * n ? (off[h] as number) : 0));
          weight.push(w);
        };
        for (let e = 0; e < c.tail.length; e++) {
          if (c.soft[e] && dropped[e]) continue;
          rule = e;
          const w = c.extent[e]
            ? !vertical && foldedBox[(c.tail[e] as number) >> 1]
              ? WFOLD
              : c.tail[e] === 0
                ? WROOT
                : WBOX
            : c.nearBorder[e]
              ? WNEAR
              : 0;
          push(c.tail[e] as number, c.head[e] as number, c.len[e] as number, w);
        }
        rule = -1;
        let aux = 2 * n;
        const pushLine = (u: number, v: number, w: number): void => {
          const gEnd = m.isGroup[v] && !m.isGroup[u] ? v : m.isGroup[u] && !m.isGroup[v] ? u : -1;
          if (gEnd > 0) {
            const nd = gEnd === v ? u : v;
            if (!this.inside(nd, gEnd)) {
              // Pull `nd` into `gEnd`'s rendered border span instead of its top-left corner,
              // using two pure-source hinge variables so no cycle or group stretch can arise.
              const margin = 20;
              let lo: number;
              let hi: number;
              if (!vertical) {
                const lIn = this.hasPin(gEnd, 0) ? PIN_INSET : 0;
                const rIn = this.hasPin(gEnd, 1) ? PIN_INSET : 0;
                lo = lIn + margin - NW / 2;
                hi = rIn + margin + NW / 2;
              } else {
                const tIn = this.hasPin(gEnd, 2) ? CY + PAD : 0;
                const bIn = this.hasPin(gEnd, 3) ? NH - CY + PAD : 0;
                lo = tIn + margin - CY;
                hi = bIn + margin + CY;
              }
              const s1 = aux++;
              const s2 = aux++;
              push(s1, 2 * nd, 0, 0);
              push(s1, 2 * gEnd, -lo, w);
              push(s2, 2 * nd, 0, w);
              push(s2, 2 * gEnd + 1, hi, 0);
              return;
            }
          }
          const s = aux++;
          push(s, 2 * u, 0, w);
          push(s, 2 * v, 0, w);
        };
        for (let ei = 0; ei < m.edges.length; ei++) {
          const e = m.edges[ei] as Edge;
          if (!this.has(e.u) || !this.has(e.v)) continue;
          // In a folded line of nodes the turn leads back to the start of the next row (the eye
          // jumps there): across, it does not draw that row towards the end of this one.
          if (!vertical && this.sweepTurnMark[ei] === turnStamp && !this.rowsOfGroups[e.lca])
            continue;
          pushLine(e.u, e.v, e.kind === 0 ? (e.main ? WMAIN : WF) : WO);
        }
        for (const tp of m.twinPairs) {
          if (!tp.siblings || !this.has(tp.a) || !this.has(tp.b)) continue;
          const r = this.rel(tp.a, tp.b);
          const stacked = r === ABOVE || r === BELOW;
          if (stacked === vertical) continue;
          for (const [na, nb] of tp.nodes) {
            push(aux, 2 * na, 0, WTWIN);
            push(aux, 2 * nb, 0, WTWIN);
            aux++;
          }
        }
        for (const [u, v, w] of copyLines) {
          pushLine(u, v, w);
        }
        if (broken) return null;
        const used = new Int32Array(aux).fill(-1);
        let nv = 0;
        const id = (v: number): number => {
          if ((used[v] as number) < 0) used[v] = nv++;
          return used[v] as number;
        };
        id(0);
        const t2 = tail.map(id);
        const h2 = head.map(id);
        // The rules must not turn in a circle once boxes are made rigid; groups written `like`
        // are rigid, so rules may turn in a circle no longer than 0 there.
        const x = networkSimplex(nv, t2, h2, len, weight, 4 * nv + 200, !yielded);
        if (!x) return null;
        const out = new Float64Array(2 * n);
        for (let v = 0; v < 2 * n; v++) {
          const av = anchor[v] as number;
          if ((used[av] as number) >= 0)
            out[v] = (x[used[av] as number] as number) + (off[v] as number);
        }
        const x0 = out[0] as number;
        for (let v = 0; v < 2 * n; v++) out[v] = (out[v] as number) - x0;
        return out;
      };
      /**
       * The rules down of the last solve, and what they were made from: they read the places
       * across only through the width each group is drawn (`renderedSpanX`, for the room of its
       * name). Where every width is the same again, so are the rules (each pair of groups built
       * alike is solved again, most with the same widths).
       */
      let rulesY: { labels: boolean; widths: Float64Array; cons: Cons } | undefined;
      const solveBoth = (
        aX: Int32Array,
        oX: Float64Array,
        aY: Int32Array,
        oY: Float64Array,
        yielded?: number[],
      ): boolean => {
        const x = run(cx, false, aX, oX, yielded);
        if (!x) return false;
        const l2 = new Float64Array(n);
        const r2 = new Float64Array(n);
        for (const b of list) {
          l2[b] = x[2 * b] as number;
          r2[b] = m.isGroup[b] ? (x[2 * b + 1] as number) : (x[2 * b] as number) + NW;
        }
        const labels = this.withLabels;
        const widths = new Float64Array(list.length);
        for (let i = 0; labels && i < list.length; i++) {
          const b = list[i] as number;
          if (b === 0 || !m.isGroup[b]) continue;
          const { l, r } = this.renderedSpanX(b, l2, r2);
          widths[i] = r - l;
        }
        const same =
          rulesY !== undefined &&
          rulesY.labels === labels &&
          rulesY.widths.every((w, i) => w === widths[i]);
        const cyNow = same ? (rulesY as { cons: Cons }).cons : this.consY(list, l2, r2);
        if (!same) rulesY = { labels, widths, cons: cyNow };
        const y = run(cyNow, true, aY, oY);
        if (!y) return false;
        for (const b of list) {
          left[b] = l2[b] as number;
          right[b] = r2[b] as number;
          top[b] = y[2 * b] as number;
          bottom[b] = m.isGroup[b] ? (y[2 * b + 1] as number) : (y[2 * b] as number) + NH;
        }
        return true;
      };
      // Columns that `liveColumns` let through and whose rules turn in a circle all the same would
      // leave every rectangle at the origin with no size: drawn without the columns instead.
      if (!solveBoth(ancX, offX, ancY, offY) && !noColumns && rep !== pinRep) {
        return solveOnce(repairGroups, true);
      }

      /**
       * Tries `hold` again with soft rules given up for groups written `like` one another: a line
       * that touches the two need not keep its end from standing left of its start; where that is
       * not enough, nor one that touches a group set in line with them before. A copy's parts
       * stand where the inside it takes puts them, and a line between one of them and a box
       * outside can then not hold with the rest. The rules given up stay so where it holds.
       */
      const giveUpFor = (a: number, b: number, hold: () => boolean): boolean => {
        const inPair = (v: number): boolean => this.inside(v >> 1, a) || this.inside(v >> 1, b);
        const inColumn = (v: number): boolean =>
          inPair(v) || ancX[v] === ancX[2 * a] || ancX[v] === ancX[2 * b];
        for (const touches of [inPair, inColumn]) {
          const given: number[] = [];
          for (let e = 0; e < cx.tail.length; e++) {
            if (!cx.soft[e] || dropped[e]) continue;
            if (touches(cx.tail[e] as number) || touches(cx.head[e] as number)) given.push(e);
          }
          if (given.length === 0) continue;
          for (const e of given) dropped[e] = 1;
          if (hold()) return true;
          for (const e of given) dropped[e] = 0;
        }
        return false;
      };
      // Groups built the same way: both take the inside of the box at the head of the leaders of
      // the one that leads (`partsOf`), which every group drawn like them takes. Deepest pairs
      // first, and a pair with a group inside a group of another pair, or inside the box whose
      // inside that pair takes, before that pair: the inside it gives is then the same already.
      const byDepth = m.twinPairs
        .filter((tp) => this.has(tp.a) && this.has(tp.b))
        .sort((p, q) => depthOf(q.a) - depthOf(p.a));
      const insides = new Map<TwinPair, { root: number; parts: Array<[number, number, number]> }>();
      for (const tp of byDepth) {
        const pa = this.partsOf(tp.a);
        const pb = this.partsOf(tp.b);
        const root = pa.root === pb.root ? pa.root : tp.a;
        /** [a box of root, the box of a and the box of b that stand for it (-1: none)] */
        const parts: Array<[number, number, number]> = [];
        if (root === tp.a) {
          const walk = (ga: number, gb: number): void => {
            const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
            if (!entry) return;
            for (const ka of m.kids[ga] as number[]) {
              const kb = entry.map.get(ka) ?? -1;
              parts.push([ka, ka, kb]);
              if (m.isGroup[ka] && kb >= 0) walk(ka, kb);
            }
          };
          walk(tp.a, tp.b);
        } else {
          const walk = (g: number): void => {
            for (const k of m.kids[g] as number[]) {
              parts.push([k, pa.parts.get(k) ?? -1, pb.parts.get(k) ?? -1]);
              if (m.isGroup[k]) walk(k);
            }
          };
          walk(root);
        }
        insides.set(tp, { root, parts });
      }
      const within = (p: TwinPair, q: TwinPair): boolean => {
        const outer = [q.a, q.b, (insides.get(q) as { root: number }).root];
        return [p.a, p.b].some((x) => outer.some((y) => x !== y && this.inside(x, y)));
      };
      const pairs: TwinPair[] = [];
      {
        const done = new Uint8Array(byDepth.length);
        while (pairs.length < byDepth.length) {
          let next = -1;
          for (let i = 0; i < byDepth.length && next < 0; i++) {
            if (done[i]) continue;
            const q = byDepth[i] as TwinPair;
            if (byDepth.every((p, j) => done[j] || j === i || !within(p, q))) next = i;
          }
          // groups that stand inside one another both ways round cannot be: in depth order then
          if (next < 0) next = done.indexOf(0);
          done[next] = 1;
          pairs.push(byDepth[next] as TwinPair);
        }
      }
      const piled = new Set(this.alike.map(([a, b]) => Math.min(a, b) * n + Math.max(a, b)));
      for (const tp of pairs) {
        const { root, parts } = insides.get(tp) as {
          root: number;
          parts: Array<[number, number, number]>;
        };
        const attempt = (align: boolean): boolean => {
          const aX = ancX.slice();
          const oX = offX.slice();
          const aY = ancY.slice();
          const oY = offY.slice();
          const r = tp.siblings ? this.rel(tp.a, tp.b) : LEFT;
          const stacked = r === ABOVE || r === BELOW;
          let ok = true;
          // The frames of sibling twins line up: one above the other, or side by side. A pile
          // stands in line as the one column it is where it can (`columnRep`), and nowhere else.
          if (align && tp.siblings && !piled.has(Math.min(tp.a, tp.b) * n + Math.max(tp.a, tp.b))) {
            if (stacked) ok &&= tie(aX, oX, 2 * tp.b, 2 * tp.a, 0);
            else ok &&= tie(aY, oY, 2 * tp.b, 2 * tp.a, 0);
          }
          const w = (right[root] as number) - (left[root] as number);
          const h = (bottom[root] as number) - (top[root] as number);
          for (const g of root === tp.a ? [tp.a, tp.b] : [root, tp.a, tp.b]) {
            ok &&= tie(aX, oX, 2 * g + 1, 2 * g, w);
            ok &&= tie(aY, oY, 2 * g + 1, 2 * g, h);
          }
          // box (inside base) takes the place that `from` has inside the root
          const fix = (box: number, base: number, from: number): void => {
            const dx = (left[from] as number) - (left[root] as number);
            const dy = (top[from] as number) - (top[root] as number);
            ok &&= tie(aX, oX, 2 * box, 2 * base, dx);
            ok &&= tie(
              aX,
              oX,
              2 * box + 1,
              2 * base,
              (right[from] as number) - (left[root] as number),
            );
            ok &&= tie(aY, oY, 2 * box, 2 * base, dy);
            ok &&= tie(
              aY,
              oY,
              2 * box + 1,
              2 * base,
              (bottom[from] as number) - (top[root] as number),
            );
          };
          for (const [k, ka, kb] of parts) {
            if (root !== tp.a) fix(k, root, k);
            if (ka >= 0) fix(ka, tp.a, k);
            if (kb >= 0) fix(kb, tp.b, k);
          }
          // A line inside the two that its ends' places in the root's inside point back keeps
          // no rule: the groups written `like` are drawn as one.
          const yielded: number[] = [];
          if (!ok || !solveBoth(aX, oX, aY, oY, tp.written ? yielded : undefined)) return false;
          for (const e of yielded) dropped[e] = 1;
          ancX = aX;
          offX = oX;
          ancY = aY;
          offY = oY;
          return true;
        };
        // A pile stands in line as the one column it is (`columnRep`); the frames of other twins
        // line up where they can, and are made the same in any case.
        if (attempt(true)) continue;
        if (attempt(false)) continue;
        if (tp.written) giveUpFor(tp.a, tp.b, () => attempt(false));
      }
      this.withLabels = false;
      // A node on a border: the nodes of one side stand in line, and the side is drawn through the
      // middle of their stations. An empty place kept for a group drawn alike counts as a node.
      for (const g of list) {
        const pins = this.pinsOf[g];
        if (!pins || g === 0) continue;
        const { l, r, lefts, rights } = this.renderedSpanX(g, left, right);
        if (lefts.length > 0) {
          const x = l - NW / 2;
          for (const k of lefts) left[k] = x;
          left[g] = l;
        }
        if (rights.length > 0) {
          const x = r - NW / 2;
          for (const k of rights) left[k] = x;
          right[g] = r;
        }
        const on = (side: number): number[] =>
          pins.filter((k) => this.pinSide[k] === side && this.has(k));
        const tops = on(2);
        if (tops.length > 0) {
          const y = Math.min(...tops.map((k) => top[k] as number));
          for (const k of tops) top[k] = y;
          top[g] = y + CY;
        }
        const bottoms = on(3);
        if (bottoms.length > 0) {
          const y = Math.max(...bottoms.map((k) => top[k] as number));
          for (const k of bottoms) top[k] = y;
          bottom[g] = y + CY;
        }
      }
      return { left, right, top, bottom };
    };

    // Each copy's boxes against its original's, as the pairs are made the same below.
    this.setMembers(list);
    this.copyMaps = [];
    for (const tp of m.twinPairs) {
      // twins too where one of them is drawn like another: the head of its leaders then asks
      // what every copy asks
      const kin = tp.written || m.inLike[tp.a] === 1 || m.inLike[tp.b] === 1;
      if (!kin || !this.has(tp.a) || !this.has(tp.b)) continue;
      const map = new Map<number, number>([[tp.b, tp.a]]);
      const walk = (ga: number, gb: number): void => {
        const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
        if (!entry) return;
        for (const ka of m.kids[ga] as number[]) {
          const kb = entry.map.get(ka);
          if (kb === undefined) continue;
          map.set(kb, ka);
          if (m.isGroup[ka]) walk(ka, kb);
        }
      };
      walk(tp.a, tp.b);
      this.copyMaps.push(map);
    }
    // A copy takes the places of its original, so its own lines pull on the original's boxes as
    // well, and on those of the original's original in turn.
    for (const e of m.edges) {
      if (!this.has(e.u) || !this.has(e.v)) continue;
      copyLines.push([e.u, e.v, e.kind === 0 ? (e.main ? WMAIN : WF) : WO]);
    }
    {
      const own = copyLines.length;
      for (let i = 0; i < copyLines.length && copyLines.length < 64 * (own + 1); i++) {
        const [u, v, w] = copyLines[i] as [number, number, number];
        for (const map of this.copyMaps) {
          const u2 = map.get(u);
          const v2 = map.get(v);
          if (u2 !== undefined && v2 !== undefined) copyLines.push([u2, v2, w]);
        }
      }
      copyLines.splice(0, own);
    }
    let solved = solveOnce();
    if (repairPins) {
      const repairGroups = new Set<number>();
      while (true) {
        const bad = this.defectivePinGroups(
          list,
          solved.left,
          solved.right,
          solved.top,
          solved.bottom,
        );
        if (bad.length === 0) break;
        let added = false;
        const addWithTwins = (g: number): void => {
          if (repairGroups.has(g)) return;
          repairGroups.add(g);
          added = true;
          for (const f of m.followers.get(g) ?? []) {
            if (this.has(f.target)) addWithTwins(f.target);
          }
          for (const [lead, listF] of m.followers) {
            if (!this.has(lead)) continue;
            for (const f of listF) {
              if (f.target === g) addWithTwins(lead);
            }
          }
        };
        for (const g of bad) addWithTwins(g);
        if (!added) break;
        solved = solveOnce(repairGroups);
      }
    }
    this.copyMaps = undefined;
    const { left, right, top, bottom } = solved;
    this.misdrawn = this.misdrawnAlike(left, right, top, bottom);
    this.astray = this.linesAstray(left, right, top, bottom);
    const nodes = rectRecord();
    const groups = rectRecord();
    for (const b of list) {
      if (b === 0 || m.phantom[b]) continue;
      const id = m.ids[b] as string;
      if (m.isGroup[b]) {
        groups[id] = {
          x: ORIGIN.x + (left[b] as number),
          y: ORIGIN.y + (top[b] as number),
          width: (right[b] as number) - (left[b] as number),
          height: (bottom[b] as number) - (top[b] as number),
        };
      } else {
        // Every node is as wide: the layout key reads a node's texts at this width
        // (`RailTextReader`), the rails at the width of the rectangle.
        nodes[id] = {
          x: ORIGIN.x + (left[b] as number),
          y: ORIGIN.y + (top[b] as number),
          width: NW,
          height: NH,
        };
      }
    }
    return { nodes, groups };
  }
}
