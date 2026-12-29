/**
 * The boxes of an arrangement packed to the top left, as the search needs them many thousand times
 * over: by the rules of `rules.ts`, worked out box by box and kept (`packing.test.ts` holds the two
 * to the same places).
 *
 * What is kept, and when it holds (a wrong reuse changes costs, and so pictures):
 * - `updateX`/`updateY` keep the size and the places of the children of each box until it is marked
 *   (`Arrangement.reindex`).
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
 * - Which piles stand as one column (`columnLive`) is worked out again from the orders at hand
 *   by every packing that ties them and by `finish` (`liveColumns`): it is never reused.
 */
import { EMPTY_GROUP_CONTENT, GROUP_HEADER } from '../metrics';
import { BOX_LINKED, LINKED, type Model } from './model';
import { insertionSortIdx, sortIdxByKey } from './order';
import type { FlowParams } from './params';
import * as P from './params';
import { Rules } from './rules';

// Module copies of the constants the inner loops read. Read as imports, they made the search about a
// fifth slower where the code runs unbundled, as in the tests and in measurements; bundled code
// (preview, CLI) is the same either way.
const CY = P.CY;
const NH = P.NH;
const NW = P.NW;
const BODY = P.BODY;
const PAD = P.PAD;

/** From so many children a box is sorted by counting (`activeInOrder`). */
const COUNT_KIDS = 16;

/** Optional switches for the engine, used by tests to exercise the reference packing paths. */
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
 * `solve(s)` packs the subtree of `s` into `gx`, `gr` (left, right) and `gy`, `gb` (top, bottom), with
 * `s` at 0, 0.
 */
export class Packing extends Rules {
  readonly gx: Float64Array;
  readonly gr: Float64Array;
  readonly gy: Float64Array;
  readonly gb: Float64Array;
  /**
   * Whether the search may pack boxes the fast way (`updateX`, `updateY`, `rulesXFast`,
   * `blockedFast`) instead of by the full rules (`consX`, `consY`, `rulesX`, `blocked`), which
   * must give the same places: the gaps are whole numbers, and for X none is so large that the
   * per-group cache would miss a rule. True with the default gaps. (No line ends at a phantom: the
   * ids of the empty places kept for groups drawn alike cannot be written in a line.)
   */
  protected readonly intGapY: boolean;
  protected readonly fastX: boolean;
  private readonly yH: Float64Array;
  private readonly yRel: Float64Array;
  private readonly yOrdBuf: Int32Array;
  /** Where the children at each place of `pp` start in `yOrdBuf` (`activeInOrder`). */
  private readonly ordAt: Int32Array;
  private readonly xW: Float64Array;
  private readonly xRel: Float64Array;
  private readonly xHasIn: Uint8Array;
  /** Contiguous arena for intra-group X constraints (`vStart[v]..vEnd[v]`), avoiding per-vertex group indirection. */
  private xArenaH: Int32Array;
  private xArenaL: Float64Array;
  private readonly xGroupBase: Int32Array;
  private readonly xGroupCap: Int32Array;
  private xArenaUsed = 0;
  private readonly vStart: Int32Array;
  private readonly vEnd: Int32Array;
  protected readonly listBuf: Int32Array;
  private readonly boxSt: Int32Array;
  protected listLen = 0;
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
  protected readonly byYId: Int32Array;
  protected readonly byYTop: Float64Array;
  protected readonly byYLeft: Float64Array;
  protected readonly byXId: Int32Array;
  protected readonly byXLeft: Float64Array;
  protected readonly byXTop: Float64Array;
  protected nNodes = 0;
  protected readonly nodeYLo: Int32Array;
  protected readonly nodeYHi: Int32Array;
  protected readonly nodeXLo: Int32Array;
  protected readonly nodeXHi: Int32Array;
  /** Exact reuse state across consecutive solve()/cost() calls when node geometry is unchanged. */
  private lastSolveS = -1;
  private lastSolveLen = -1;
  private filledStamp = -1;
  /**
   * Of the boxes last listed by `fillBoxes`: how many are nodes, and the groups other than the
   * subtree's own with no active child (`emptyBuf`, `nEmpty`).
   */
  protected listNodes = 0;
  protected readonly emptyBuf: Int32Array;
  protected nEmpty = 0;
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
  evals = 0;

  constructor(m: Model, prm: FlowParams, options?: EngineOptions) {
    super(m, prm, options?.verifyCaches === true);
    const n = m.n;
    const nv = 2 * n;
    this.gx = new Float64Array(n);
    this.gr = new Float64Array(n);
    this.gy = new Float64Array(n);
    this.gb = new Float64Array(n);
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
    this.yH = new Float64Array(n);
    this.yRel = new Float64Array(n);
    this.yOrdBuf = new Int32Array(n);
    this.ordAt = new Int32Array(2 * n + 2);
    this.xW = new Float64Array(n);
    this.xRel = new Float64Array(n);
    this.xHasIn = new Uint8Array(n);
    const initArena = Math.min(65536, Math.max(64, 8 * n));
    this.xArenaH = new Int32Array(initArena);
    this.xArenaL = new Float64Array(initArena);
    this.xGroupBase = new Int32Array(n);
    this.xGroupCap = new Int32Array(n);
    this.vStart = new Int32Array(nv);
    this.vEnd = new Int32Array(nv);
    this.listBuf = new Int32Array(n);
    this.boxSt = new Int32Array(n);
    this.emptyBuf = new Int32Array(n);
    const maxE = Math.max(1, m.edges.length);
    this.flowBuf = new Int32Array(maxE);
    this.tripBuf = new Int32Array(maxE);
    this.stillBuf = new Int32Array(maxE);
    this.rxX = new Float64Array(nv);
    this.rxMark = new Int32Array(nv);
    let qCap = 1;
    while (qCap < nv + 1) qCap <<= 1;
    this.rxSt = new Int32Array(qCap);
    this.rxInSt = new Int32Array(nv);
    this.rxExtraHead = new Int32Array(nv);
    this.rxExtraMark = new Int32Array(nv);
    // the extra rules of a packing: one for each line, two for each pair of a column's variables
    const tieRules = this.columns.reduce((sum, c) => sum + c.vars.length, 0);
    this.rxExtraTo = new Int32Array(maxE + tieRules);
    this.rxExtraLen = new Float64Array(maxE + tieRules);
    this.rxExtraNext = new Int32Array(maxE + tieRules);
    this.nodeMark = new Int32Array(n);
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
  }

  /** Ensures group `g` has a slice of at least `need` slots in `xArenaH`/`xArenaL`; returns its start. */
  private ensureXSlice(g: number, need: number): number {
    const cur = this.xGroupCap[g] as number;
    if (cur >= need) return this.xGroupBase[g] as number;
    const maxK = (this.m.kids[g] as number[]).length;
    const maxNeed = maxK === 0 ? 1 : Math.floor((maxK * (maxK - 1)) / 2) + 2 * maxK;
    const alloc = maxNeed <= 262144 ? Math.max(need, maxNeed) : Math.max(need, 2 * cur, 16);
    const base = this.xArenaUsed;
    const end = base + alloc;
    if (end > this.xArenaH.length) {
      let cap = this.xArenaH.length * 2;
      while (cap < end) cap *= 2;
      const nextH = new Int32Array(cap);
      nextH.set(this.xArenaH.subarray(0, base));
      this.xArenaH = nextH;
      const nextL = new Float64Array(cap);
      nextL.set(this.xArenaL.subarray(0, base));
      this.xArenaL = nextL;
    }
    this.xGroupBase[g] = base;
    this.xGroupCap[g] = alloc;
    this.xArenaUsed = end;
    return base;
  }

  /**
   * Computes relative child lefts, total width, and Hasse-reduced intra-group X constraints for group g,
   * stored directly in per-vertex contiguous slices (`vStart[v]..vEnd[v]` into `xArenaH`/`xArenaL`).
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
    const nk = this.activeInOrder(kids);
    const pad = g === 0 ? 0 : PAD;
    const xW = this.xW;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const g2 = 2 * g;
    const g2r = g2 + 1;
    if (nk === 0) {
      const w = g === 0 ? 0 : EMPTY_GROUP_CONTENT.width + 2 * PAD;
      xW[g] = w;
      if (w > 0) {
        const base = this.ensureXSlice(g, 1);
        this.xArenaH[base] = g2r;
        this.xArenaL[base] = w;
        vStart[g2] = base;
        vEnd[g2] = base + 1;
      } else {
        vStart[g2] = 0;
        vEnd[g2] = 0;
      }
      dirty[g] = 0;
      return;
    }
    const base = this.ensureXSlice(g, Math.floor((nk * (nk - 1)) / 2) + 2 * nk);
    const eh = this.xArenaH;
    const el = this.xArenaL;
    let ec = base;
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
    const pairs = m.pairs;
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
      const aRow = a * mn;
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
            ? ((pairs[aRow + b] as number) & BOX_LINKED) !== 0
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

  /**
   * Writes the active children of a box into `yOrdBuf` in the order of `pp`, those with the same
   * place from the last of `kids` to the first; returns how many: as each inserted, from the last,
   * after those with no later place. A box of many children is sorted by counting, which takes a
   * step for each child where the insertion can take one for each pair.
   */
  private activeInOrder(kids: readonly number[]): number {
    const ord = this.yOrdBuf;
    const pp = this.pp;
    const active = this.active;
    let nk = 0;
    let most = -1;
    let least = 0;
    if (kids.length >= COUNT_KIDS) {
      for (let i = 0; i < kids.length; i++) {
        const k = kids[i] as number;
        if (!active[k]) continue;
        const pk = pp[k] as number;
        if (pk > most) most = pk;
        if (pk < least) least = pk;
      }
    }
    if (most < 0 || least < 0 || most + 2 > this.ordAt.length) {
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
      return nk;
    }
    // where the children of each place start, then each put there, from the last
    const at = this.ordAt;
    at.fill(0, 0, most + 2);
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const next = (pp[k] as number) + 1;
      at[next] = (at[next] as number) + 1;
    }
    for (let p = 1; p <= most + 1; p++) at[p] = (at[p] as number) + (at[p - 1] as number);
    for (let i = kids.length - 1; i >= 0; i--) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const p = pp[k] as number;
      ord[at[p] as number] = k;
      at[p] = (at[p] as number) + 1;
      nk++;
    }
    return nk;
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
   * Zero-allocation fast path for rulesX during search.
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
    if (this.columns.length > 0) {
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
    const free = this.free;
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
        } else if (kind !== 1 && !free[ei]) {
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

    if (exStamp === 0) exStamp = ++this.rxExtraStamp;
    for (let fi = 0; fi < nFlow; fi++) {
      const ei = flowBuf[fi] as number;
      const from = 2 * (eU[ei] as number);
      const to = 2 * (eV[ei] as number);
      const up = (pp[eCv[ei] as number] as number) < (pp[eCu[ei] as number] as number);
      const step = ahead && eWork[ei] === 1 && up ? pitch : 0;
      // Only where the end stands no further on can a way lead from it back to the start.
      if ((x[to] as number) <= (x[from] as number) && this.leadsTo(to, from, s, exStamp)) continue;
      this.addRule(exLen++, from, to, step, exStamp);
      if ((x[to] as number) < (x[from] as number) + step) {
        x[to] = (x[from] as number) + step;
        this.raiseInf(to, s, exStamp);
      }
    }
    return x;
  }

  /** Adds rule `i` of the `rxExtra` ones of `stamp`: `to` stands at least `len` further on than `from`. */
  private addRule(i: number, from: number, to: number, len: number, stamp: number): void {
    this.rxExtraTo[i] = to;
    this.rxExtraLen[i] = len;
    this.rxExtraNext[i] =
      this.rxExtraMark[from] === stamp ? (this.rxExtraHead[from] as number) : -1;
    this.rxExtraMark[from] = stamp;
    this.rxExtraHead[from] = i;
  }

  /**
   * Whether the rules across of the subtree of s, with the extra ones of `stamp`, lead from variable
   * `from` to `to`. x is packed under all of them: what leads to `to` stands no further on than it.
   */
  private leadsTo(from: number, to: number, s: number, stamp: number): boolean {
    const { rxX: x, rxMark: mark, rxSt: st, xArenaH: heads, vStart, vEnd } = this;
    const { rxExtraHead, rxExtraMark, rxExtraTo, rxExtraNext } = this;
    const seen = ++this.rxReachStamp;
    const limit = x[to] as number;
    const stop = 2 * s + 1;
    let top = 0;
    st[top++] = from;
    mark[from] = seen;
    while (top > 0) {
      const v = st[--top] as number;
      if (v !== stop) {
        const end = vEnd[v] as number;
        for (let k = vStart[v] as number; k < end; k++) {
          const h = heads[k] as number;
          if (h === to) return true;
          if (mark[h] === seen) continue;
          mark[h] = seen;
          if ((x[h] as number) <= limit) st[top++] = h;
        }
      }
      if (rxExtraMark[v] !== stamp) continue;
      for (let i = rxExtraHead[v] as number; i !== -1; i = rxExtraNext[i] as number) {
        const h = rxExtraTo[i] as number;
        if (h === to) return true;
        if (mark[h] === seen) continue;
        mark[h] = seen;
        if ((x[h] as number) <= limit) st[top++] = h;
      }
    }
    return false;
  }

  /** Unbounded fast path of `raise` (zero step-counter overhead, power-of-2 ring mask). */
  private raiseInf(v0: number, s: number, stamp: number): void {
    const { rxX: x, rxSt: q, rxInSt: waits, xArenaH: heads, xArenaL: lens, vStart, vEnd } = this;
    const { rxExtraHead, rxExtraMark, rxExtraTo, rxExtraLen, rxExtraNext } = this;
    const mask = q.length - 1;
    const stop = 2 * s + 1;
    const now = ++this.rxRaiseStamp;
    let qHead = 0;
    let qTail = 1;
    q[0] = v0;
    waits[v0] = now;
    while (qHead !== qTail) {
      const v = q[qHead] as number;
      qHead = (qHead + 1) & mask;
      waits[v] = 0;
      const xv = x[v] as number;
      if (v !== stop) {
        const end = vEnd[v] as number;
        for (let k = vStart[v] as number; k < end; k++) {
          const h = heads[k] as number;
          const least = xv + (lens[k] as number);
          if ((x[h] as number) >= least) continue;
          x[h] = least;
          if (waits[h] === now) continue;
          waits[h] = now;
          q[qTail] = h;
          qTail = (qTail + 1) & mask;
        }
      }
      if (rxExtraMark[v] !== stamp) continue;
      for (let i = rxExtraHead[v] as number; i !== -1; i = rxExtraNext[i] as number) {
        const h = rxExtraTo[i] as number;
        const least = xv + (rxExtraLen[i] as number);
        if ((x[h] as number) >= least) continue;
        x[h] = least;
        if (waits[h] === now) continue;
        waits[h] = now;
        q[qTail] = h;
        qTail = (qTail + 1) & mask;
      }
    }
  }

  /**
   * Sets on what variable `v0`, just set further on, pushes by the rules across of the subtree of s
   * and the extra ones of `stamp`, in breadth-first FIFO order so diamond joins relax downstream
   * subgraphs in waves rather than DFS cascades. Returns the steps left of `steps`: below 0 where
   * they ran out.
   */
  private raise(v0: number, s: number, stamp: number, steps = Number.POSITIVE_INFINITY): number {
    const { rxX: x, rxSt: q, rxInSt: waits, xArenaH: heads, xArenaL: lens, vStart, vEnd } = this;
    const { rxExtraHead, rxExtraMark, rxExtraTo, rxExtraLen, rxExtraNext } = this;
    const mask = q.length - 1;
    const stop = 2 * s + 1;
    const now = ++this.rxRaiseStamp;
    let left = steps;
    let qHead = 0;
    let qTail = 1;
    q[0] = v0;
    waits[v0] = now;
    while (qHead !== qTail) {
      if (--left < 0) return left;
      const v = q[qHead] as number;
      qHead = (qHead + 1) & mask;
      waits[v] = 0;
      const xv = x[v] as number;
      if (v !== stop) {
        const end = vEnd[v] as number;
        for (let k = vStart[v] as number; k < end; k++) {
          const h = heads[k] as number;
          const least = xv + (lens[k] as number);
          if ((x[h] as number) >= least) continue;
          x[h] = least;
          if (waits[h] === now) continue;
          waits[h] = now;
          q[qTail] = h;
          qTail = (qTail + 1) & mask;
        }
      }
      if (rxExtraMark[v] !== stamp) continue;
      for (let i = rxExtraHead[v] as number; i !== -1; i = rxExtraNext[i] as number) {
        const h = rxExtraTo[i] as number;
        const least = xv + (rxExtraLen[i] as number);
        if ((x[h] as number) >= least) continue;
        x[h] = least;
        if (waits[h] === now) continue;
        waits[h] = now;
        q[qTail] = h;
        qTail = (qTail + 1) & mask;
      }
    }
    return left;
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
    const nk = this.activeInOrder(kids);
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
    const gapFlowY = this.prm.gapFlowY;
    const gapPeerY = this.prm.gapPeerY;
    const gapBox = this.prm.gapBox;
    const gapLinked = this.prm.gapLinked;
    const bandOf = this.bandOf;
    const pm = this.pm;
    const pairs = m.pairs;
    const mn = m.n;
    let maxBot = 0;
    for (let i = 0; i < nk; i++) {
      const a = ord[i] as number;
      const aGrp = isGroup[a] !== 0;
      const aBot = (ry[a] as number) + (aGrp ? (yH[a] as number) : NH);
      const botPad = aBot + pad;
      if (botPad > maxBot) maxBot = botPad;
      const pmA = pm[a] as number;
      const aRow = a * mn;
      for (let j = i + 1; j < nk; j++) {
        const b = ord[j] as number;
        if (pmA < (pm[b] as number)) continue;
        let gap: number;
        if (aGrp || isGroup[b]) {
          gap = ((pairs[aRow + b] as number) & BOX_LINKED) !== 0 ? gapLinked : gapBox;
        } else if (isLay) {
          gap = orientG === 1 || bandOf[a] !== bandOf[b] ? gapFlowY : gapPeerY;
        } else {
          gap = ((pairs[aRow + b] as number) & LINKED) !== 0 ? gapFlowY : gapPeerY;
        }
        const cand = aBot + gap + (loop[b] as number);
        if (cand > (ry[b] as number)) ry[b] = cand;
      }
    }
    yH[g] = maxBot;
    dirty[g] = 0;
  }

  /**
   * The packing of the search (`rulesXFast`), with x placed from the caches: each column that
   * stands as one is packed as one, its members and every box inside them at the places across of
   * the first member, as `finish` draws them. Writes the two-way rules into the extra rules of
   * `rulesXFast` (stamp `exStamp`), raises what stands further left to its mate, and returns how
   * many extra rules it wrote (-1 where it gave the columns up: x is then to be placed again).
   */
  private tieColumns(s: number, x: Float64Array, exStamp: number): number {
    const { memb, membId } = this;
    if (!this.liveColumns((q) => memb[q] === membId)) return 0;
    /** The variables that are one, two by two. */
    const pairs: number[] = [];
    for (const [i, { vars }] of this.columns.entries()) {
      if (!this.columnLive[i]) continue;
      for (let k = 0; k < vars.length; k += 2) {
        const a = vars[k] as number;
        const b = vars[k + 1] as number;
        if (memb[a >> 1] === membId && memb[b >> 1] === membId) pairs.push(a, b);
      }
    }
    for (let k = 0; k < pairs.length; k += 2) {
      this.addRule(k, pairs[k] as number, pairs[k + 1] as number, 0, exStamp);
      this.addRule(k + 1, pairs[k + 1] as number, pairs[k] as number, 0, exStamp);
    }
    // The rules of a column never turn in a circle (its members share one arrangement and stand
    // one above the other). A raise without end would be a defect: it stops, and the box is
    // packed without its columns (-1), or with an error where the caches are verified (tests).
    let steps = 4 * (x.length + 1) * (x.length + pairs.length + 1);
    for (let k = 0; k < pairs.length; k += 2) {
      const a = pairs[k] as number;
      const b = pairs[k + 1] as number;
      if (x[a] === x[b]) continue;
      const behind = (x[a] as number) < (x[b] as number) ? a : b;
      x[behind] = Math.max(x[a] as number, x[b] as number);
      steps = this.raise(behind, s, exStamp, steps);
      if (steps >= 0) continue;
      if (this.verifyCaches)
        throw new Error(`the columns of ${this.m.ids[s] || 'the root'} turn in a circle`);
      return -1;
    }
    return pairs.length;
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
    if (this.fastX && this.intGapY) {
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
    const x = this.rulesX(s, list);
    const x0 = x[2 * s] as number;
    for (const b of list) {
      gx[b] = (x[2 * b] as number) - x0;
      gr[b] = isGroup[b] ? (x[2 * b + 1] as number) - x0 : (x[2 * b] as number) - x0 + NW;
    }
    if (this.intGapY) {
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
      const y = this.longest(this.consY(list));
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
  protected ensureNodeIndex(): void {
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
        const xFrom = xCenter - NW / 2 - BODY;
        const xTo = xCenter - NW / 2 + BODY;
        while (loX < nn && (byXLeft[loX] as number) <= xFrom) loX++;
        while (hiX < nn && (byXLeft[hiX] as number) < xTo) hiX++;
      }
      nodeXLo[idX] = loX;
      nodeXHi[idX] = hiX;
    }
  }

  /** How many times too large for the screen the subtree of s is, after solve(s): 1 when it fits. */
  over(s: number): number {
    const w = (this.gr[s] as number) - (this.gx[s] as number);
    const h = (this.gb[s] as number) - (this.gy[s] as number);
    return Math.max(1, w / this.prm.fitW, h / this.prm.fitH);
  }
}
