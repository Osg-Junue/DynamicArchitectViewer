/**
 * Visually-faithful fast incremental cell-space Pass-0 + trunk-sharing + port-face judge (`B1`).
 *
 * Operates directly on integer grid cells (`GridState`) mapped to a double-integer lattice
 * `(LW = 2*C + 1) × (LH = 2*R + 1)` where:
 * - Node cells `(c, r)` stand at odd lattice points `(2*c + 1, 2*r + 1)`.
 * - Inter-cell corridors and outer zone-perimeter tracks stand at even lattice points `2*c`, `2*r`.
 *
 * Design invariants for BOTH high visual fidelity AND zero-drift incremental speed:
 * 1. Strictly-interior lattice segment occupancy (`step = 1 .. dist - 1`): horizontal and vertical
 *    segments intersect iff they genuinely cross (zero phantom L/Z corner crossings).
 * 2. Realistic multi-rail gutter modeling (`W_OVERLAP = 0.03`, `W_OVERLAP_OPP = 0.06`): unrelated
 *    lines share inter-column gutters cheaply (as DAV's real router does), while trunk-mates
 *    sharing `(hub, role)` receive `0` overlap + mild trunk-sharing credit and `0` shared crossings.
 * 3. Fixed calibrated lattice step pitch (`stepPxX`, `stepPxY`) inside Pass-0 routing so moving a
 *    node in Zone A never perturbs lengths of untouched edges in Zone B -> exact `0.0000` drift
 *    between incremental dirty-cascade Pass-0 and from-scratch Pass-0!
 * 4. Post-Pass-0 port-face crowding + `in`-beside-`out` penalty + `flowTurns`, plus exact
 *    pixel-calibrated `shapeCost` (`over`, `room`, `tracks`, `turned`, `parted`, `down`, `climb`,
 *    `above`, `unlike`) and exact arrow-rule `astray` & `like`-rule `unstacked`.
 */
import { GZ } from './gz';
import { type GridMeta, type GridState, isInside } from './gridState';
import { NH, NW } from './params';

const UNIT_PX = 212;
const WIDE = 0.7;

// Reading cost weights (aligned with `judge.ts` `readingCost` & `shapeCost`)
const W_CROSS = (GZ as { wCross?: number }).wCross ?? 0.35;
const W_SHARED_CROSS = (GZ as { wShared?: number }).wShared ?? 0.15;
const W_ZONE = (GZ as { wZone?: number }).wZone ?? 0.95;
const W_BEND = (GZ as { wBend?: number }).wBend ?? 0.46;
const W_LEN = (GZ as { wLen?: number }).wLen ?? 0.05;
const W_LONG = (GZ as { wLong?: number }).wLong ?? 0.27;
const W_AGAINST = (GZ as { wAgainst?: number }).wAgainst ?? 0.45;
const W_TURN = (GZ as { wTurn?: number }).wTurn ?? 0.19;
const CORNER = (GZ as { corner?: number }).corner ?? 1.4;
const GAP_X = (GZ as { gX?: number }).gX ?? 44;
const GAP_Y = (GZ as { gY?: number }).gY ?? 24;
const GAP_BX = (GZ as { gBX?: number }).gBX ?? 56;
const GAP_BY = (GZ as { gBY?: number }).gBY ?? 52;
const GAP_BX2 = (GZ as { gBX2?: number }).gBX2 ?? 16;
const GAP_BY2 = (GZ as { gBY2?: number }).gBY2 ?? 28;
const W_NODE_HIT = (GZ as { wHit?: number }).wHit ?? 0.7;
const W_TRUNK_CREDIT = 0.02;
const W_IN_OUT_FACE = (GZ as { wInOut?: number }).wInOut ?? 0.02;
const W_FACE_CROWD = (GZ as { wCrowd?: number }).wCrowd ?? 0.02;

// Shape weights (exact match to `judge.ts`)
const PER_SCREEN = 12;
const PER_ROOM = 5;
const PER_TRACK = 0.3;
const PER_TURNED = 0.25;
const PER_PARTED = 0.5;
const PER_DOWN = 0.3;
const PER_UNLIKE = 0.5;

/** Full score returned by `CellJudge`. */
export interface CellScore {
  /** Hard rule violations (must be minimized before `cost`, matching `byRules`). */
  unstacked: number;
  astray: number;
  /** Combined visual reading cost proxy (`lines + shape + ports`). */
  cost: number;
  /** Breakdown for diagnostics & tuning. */
  linesCost: number;
  shapeCost: number;
  portCost: number;
}

/** Lexicographic comparator matching DAV's `byRules` then `cost`. */
/** The cells walked so far to count ways: with the tries, what the time of a chain goes by. */
export const walked = { cells: 0 };

export function compareCellScore(a: CellScore, b: CellScore): number {
  return a.unstacked - b.unstacked || a.astray - b.astray || a.cost - b.cost;
}

/** Direction codes for port faces: 0=L, 1=R, 2=T, 3=B. */
function faceOfStep(dx: number, dy: number): number {
  if (dx < 0) return 0;
  if (dx > 0) return 1;
  return dy < 0 ? 2 : 3;
}

/** Opposite face (L<->R, T<->B). */
function oppFace(f: number): number {
  return f ^ 1;
}

export class CellJudge {
  private readonly meta: GridMeta;
  private readonly E: number;
  private readonly n: number;
  /** Calibrated fixed half-cell pixel steps for zero-drift Pass-0 routing. */
  private readonly stepPxX: number;
  private readonly stepPxY: number;

  // Dynamic lattice sizing (grown only when needed)
  private capCells = 0;
  private capLat = 0;
  private leafGrid = new Int32Array(0);
  private latOwner = new Int32Array(0);
  private baseLatOwner = new Int32Array(0);
  private hHead = new Int32Array(0);
  private vHead = new Int32Array(0);

  // Calibrated pixel coordinate scratch (for exact `over`, `room`, `down`)
  private borderX = new Int32Array(64);
  private borderY = new Int32Array(64);
  private colX = new Float64Array(64);
  private rowY = new Float64Array(64);

  // Doubly-linked segment occupancy pool (zero-alloc insert & O(1) remove)
  private poolCap = 8192;
  private poolEdge = new Int32Array(8192);
  private poolDir = new Int8Array(8192);
  private poolCell = new Int32Array(8192);
  private poolVert = new Uint8Array(8192);
  private poolPrev = new Int32Array(8192);
  private poolNext = new Int32Array(8192);
  private poolFree = new Int32Array(8192);
  private freeTop = 0;

  // Per-edge slot list linked by `poolEdgeNext` (ZERO `new Int32Array` per edge insert!)
  private poolEdgeNext = new Int32Array(8192);
  private readonly edgeSlotHead: Int32Array;

  // Per-edge laid way state (indexed by 0..E-1)
  private readonly edgeOrder: Int32Array;
  private readonly edgeRank: Int32Array;
  private readonly edgeSpan: Int32Array;
  private readonly wayPts: Int32Array; // 8 ints per edge
  private readonly waySegs: Int8Array;
  private readonly wayOutFace: Int8Array;
  private readonly wayInFace: Int8Array;
  private readonly wayCost: Float64Array;

  // Port-face tracking per box (4 faces per box)
  private readonly faceIn: Int32Array;
  private readonly faceOut: Int32Array;
  private readonly faceFlowIn: Int32Array;
  private readonly faceFlowOut: Int32Array;

  // Reusable candidate evaluation scratch
  private readonly candPts = new Int32Array(8);
  private readonly bestPts = new Int32Array(8);
  private readonly zoneMark: Int32Array;
  private zoneStamp = 1;
  private readonly edgeAncMark: Int32Array;
  private ancStamp = 1;
  private readonly crossMark: Int32Array;
  private crossStamp = 1;

  // Shape scratch (zero alloc)
  private readonly colSeen = new Int32Array(256);
  private readonly rowSeen = new Int32Array(256);
  private shapeStamp = 1;
  private readonly downArr: Int32Array;
  private readonly sideArr: Int32Array;
  private readonly boxList: Int32Array;
  private readonly branchXs: Float64Array;
  private readonly branchYs: Float64Array;
  private readonly branchKept: Int32Array;
  private readonly branchBefore: Int32Array;
  private readonly branchLast: Int32Array;
  private readonly branchTold: Int32Array;
  private readonly branchMost: Int32Array;
  private readonly fanVals = new Int32Array(64);
  private readonly fanMet: Array<Int32Array | undefined>;
  private readonly fanMetBufs: Int32Array[];

  // Incremental state tracking for base state
  private hasBase = false;
  private baseLW = 0;
  private baseLH = 0;
  private readonly baseLeafCol: Int32Array;
  private readonly baseLeafRow: Int32Array;
  private baseTotalWayCost = 0;

  // Dirty-cascade scratch (zero alloc!)
  private readonly dirtyMark: Int32Array;
  private dirtyStamp = 1;
  private readonly dirtyList: Int32Array;
  private readonly procMark: Int32Array;
  private procStamp = 1;
  private readonly movedLeaf: Uint8Array;
  private oldCellsBuf = new Int32Array(256);
  private oldVertBuf = new Uint8Array(256);

  // Undo buffer for fast trial rollback
  private readonly undoEdges: Int32Array;
  private undoCount = 0;
  private readonly savedPts: Int32Array;
  private readonly savedSegs: Int8Array;
  private readonly savedOutFace: Int8Array;
  private readonly savedInFace: Int8Array;
  private readonly savedCost: Float64Array;
  private readonly savedRank: Int32Array;
  private readonly savedSpan: Int32Array;
  private readonly savedOrder: Int32Array;
  private savedTotalWayCost = 0;
  /** Whether `evalTrial` ran incrementally on this instance (`false` if delegated to `scratch`). */
  private trialActive = false;
  private trialWasFull = false;
  /** Optional sibling scratch judge used for rare full-recompute trials without wiping `base`! */
  private scratchAlt: CellJudge | undefined;
  /** Padded lattice stride so ±2 column/row changes stay incremental without re-indexing! */
  private strideLW = 0;
  private strideLH = 0;

  // Current lattice dims during eval
  private curC = 0;
  private curR = 0;
  private curLW = 0;
  private curLH = 0;
  private curTotW = 0;
  private curTotH = 0;

  /** Diagnostic counters. */
  evalCount = 0;
  fullEvalCount = 0;
  incEvalCount = 0;
  relaidEdgesTotal = 0;

  constructor(meta: GridMeta) {
    this.meta = meta;
    this.n = meta.n;
    this.E = meta.activeEdges.length;
    this.baseFloor = new Float64Array(this.E);
    const endsOf = (f: (ei: number) => number): Int32Array =>
      Int32Array.from({ length: this.E }, (_, k) => f(meta.activeEdges[k] as number));
    const lineOf = (ei: number) => meta.m.edges[ei] as (typeof meta.m.edges)[number];
    this.lineU = endsOf((ei) => lineOf(ei).u);
    this.lineV = endsOf((ei) => lineOf(ei).v);
    this.lineSrc = endsOf((ei) => meta.edgeSrcTrunk[ei] as number);
    this.lineDst = endsOf((ei) => meta.edgeDstTrunk[ei] as number);
    this.lineFlow = Uint8Array.from(endsOf((ei) => (lineOf(ei).kind === 0 ? 1 : 0)));
    this.parentOf = Int32Array.from(meta.m.parent);
    this.trialFloor = new Float64Array(this.E);
    this.sizedSpans = new Int32Array(4 * meta.groupsShallow.length).fill(-1);
    this.baseCost = new Float64Array(this.E);

    // Average column/row pixel pitch calibrated once from group density (fixed across moves -> 0 drift!)
    const hasGroups = meta.groupsShallow.length > 1;
    this.stepPxX = (NW + (hasGroups ? 62 : 36)) * 0.5;
    this.stepPxY = (NH + (hasGroups ? 72 : 22)) * 0.5;

    this.edgeOrder = new Int32Array(this.E);
    this.edgeRank = new Int32Array(this.E);
    this.edgeSpan = new Int32Array(this.E);
    for (let i = 0; i < this.E; i++) {
      this.edgeOrder[i] = i;
      this.edgeRank[i] = i;
    }
    this.wayPts = new Int32Array(this.E * 8);
    this.waySegs = new Int8Array(this.E);
    this.wayOutFace = new Int8Array(this.E).fill(-1);
    this.wayInFace = new Int8Array(this.E).fill(-1);
    this.wayCost = new Float64Array(this.E);
    this.edgeSlotHead = new Int32Array(this.E).fill(-1);

    this.faceIn = new Int32Array(this.n * 4);
    this.faceOut = new Int32Array(this.n * 4);
    this.faceFlowIn = new Int32Array(this.n * 4);
    this.faceFlowOut = new Int32Array(this.n * 4);

    this.zoneMark = new Int32Array(this.n);
    this.edgeAncMark = new Int32Array(this.n);
    this.crossMark = new Int32Array(this.E);

    this.downArr = new Int32Array(this.n);
    this.sideArr = new Int32Array(this.n);
    this.boxList = new Int32Array(this.n);

    const blen = meta.branchFrom.length;
    this.branchXs = new Float64Array(blen);
    this.branchYs = new Float64Array(blen);
    this.branchKept = new Int32Array(blen);
    this.branchBefore = new Int32Array(blen);
    this.branchLast = new Int32Array(meta.branchWays);
    this.branchTold = new Int32Array(meta.branchWays);
    this.branchMost = new Int32Array(meta.branchWays);
    this.fanMet = new Array(meta.fans.length);
    this.fanMetBufs = meta.fans.map((f) => new Int32Array(1 + f.to.length));

    this.baseLeafCol = new Int32Array(this.n);
    this.baseLeafRow = new Int32Array(this.n);
    this.dirtyMark = new Int32Array(this.E);
    this.dirtyList = new Int32Array(this.E);
    this.procMark = new Int32Array(this.E);
    this.movedLeaf = new Uint8Array(this.n);

    this.undoEdges = new Int32Array(this.E);
    this.savedPts = new Int32Array(this.E * 8);
    this.savedSegs = new Int8Array(this.E);
    this.savedOutFace = new Int8Array(this.E);
    this.savedInFace = new Int8Array(this.E);
    this.savedCost = new Float64Array(this.E);
    this.savedRank = new Int32Array(this.E);
    this.savedSpan = new Int32Array(this.E);
    this.savedOrder = new Int32Array(this.E);

    this.resetPool();
  }

  private resetPool(): void {
    this.freeTop = this.poolCap;
    for (let i = 0; i < this.poolCap; i++) this.poolFree[i] = this.poolCap - 1 - i;
  }

  private growPool(): void {
    const oldCap = this.poolCap;
    const newCap = oldCap * 2;
    const growI32 = (a: Int32Array): Int32Array<ArrayBuffer> => {
      const b = new Int32Array(newCap);
      b.set(a);
      return b;
    };
    const growI8 = (a: Int8Array): Int8Array<ArrayBuffer> => {
      const b = new Int8Array(newCap);
      b.set(a);
      return b;
    };
    const growU8 = (a: Uint8Array): Uint8Array<ArrayBuffer> => {
      const b = new Uint8Array(newCap);
      b.set(a);
      return b;
    };
    this.poolEdge = growI32(this.poolEdge);
    this.poolDir = growI8(this.poolDir);
    this.poolCell = growI32(this.poolCell);
    this.poolVert = growU8(this.poolVert);
    this.poolPrev = growI32(this.poolPrev);
    this.poolNext = growI32(this.poolNext);
    this.poolEdgeNext = growI32(this.poolEdgeNext);
    const nf = new Int32Array(newCap);
    nf.set(this.poolFree);
    for (let i = oldCap; i < newCap; i++) nf[this.freeTop++] = i;
    this.poolFree = nf;
    this.poolCap = newCap;
  }

  private ensureLattice(C: number, R: number, allowReuseStride = false): void {
    const cells = C * R;
    if (cells > this.capCells) {
      this.capCells = Math.max(cells, this.capCells * 2, 256);
      this.leafGrid = new Int32Array(this.capCells);
    }
    const needLW = 2 * C + 1;
    const needLH = 2 * R + 1;
    let LW = needLW;
    let LH = needLH;
    if (allowReuseStride && this.strideLW >= needLW && this.strideLH >= needLH) {
      LW = this.strideLW;
      LH = this.strideLH;
    } else {
      // Pad stride by +8 lattice units (+4 cols/rows): fast lattice scan AND covers normal expansions!
      LW = needLW + 8;
      LH = needLH + 8;
      this.strideLW = LW;
      this.strideLH = LH;
    }
    const lat = LW * LH;
    if (lat > this.capLat) {
      this.capLat = Math.max(lat, this.capLat * 2, 1024);
      this.latOwner = new Int32Array(this.capLat);
      this.baseLatOwner = new Int32Array(this.capLat);
      this.hHead = new Int32Array(this.capLat).fill(-1);
      this.vHead = new Int32Array(this.capLat).fill(-1);
    }
    if (C + 2 > this.borderX.length) {
      const nc = Math.max(C + 2, this.borderX.length * 2);
      this.borderX = new Int32Array(nc);
      this.colX = new Float64Array(nc);
    }
    if (R + 2 > this.borderY.length) {
      const nr = Math.max(R + 2, this.borderY.length * 2);
      this.borderY = new Int32Array(nr);
      this.rowY = new Float64Array(nr);
    }
    this.curC = C;
    this.curR = R;
    this.curLW = LW;
    this.curLH = LH;
  }

  /** Builds `leafGrid`, `latOwner`, and calibrated pixel coords `colX/rowY` for `st`. */
  private buildGeometry(st: GridState, reuseStride = false): void {
    const C = Math.max(1, st.cols);
    const R = Math.max(1, st.rows);
    this.ensureLattice(C, R, reuseStride);
    const { leaves, groupsShallow } = this.meta;
    const { col, row, c0, c1, r0, r1 } = st;
    const LW = this.curLW;
    const LH = this.curLH;

    this.leafGrid.fill(-1, 0, C * R);
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      this.leafGrid[(row[l] as number) * C + (col[l] as number)] = l;
    }

    this.latOwner.fill(0, 0, LW * LH);
    this.borderX.fill(0, 0, C + 1);
    this.borderY.fill(0, 0, R + 1);
    this.clearBorders(C, R);
    this.zonesStand(st, C, R);
    for (let gi = 1; gi < groupsShallow.length; gi++) {
      const g = groupsShallow[gi] as number;
      const gc0 = c0[g] as number;
      const gc1 = c1[g] as number;
      const gr0 = r0[g] as number;
      const gr1 = r1[g] as number;
      if (gc1 < gc0 || gr1 < gr0) continue;
      this.addBorders(gc0, gc1, gr0, gr1);

      const x0 = 2 * gc0 + 1;
      const x1 = 2 * gc1 + 1;
      const y0 = 2 * gr0 + 1;
      const y1 = 2 * gr1 + 1;
      for (let ty = y0; ty <= y1; ty++) {
        const base = ty * LW;
        for (let tx = x0; tx <= x1; tx++) this.latOwner[base + tx] = g;
      }
    }

    const { borderX, borderY, colX, rowY } = this;
    colX[0] = (borderX[0] as number) * 18;
    for (let c = 1; c < C; c++) {
      const bx = borderX[c] as number;
      colX[c] = (colX[c - 1] as number) + NW + (bx > 0 ? GAP_BX + (bx - 1) * GAP_BX2 : GAP_X);
    }
    rowY[0] = (borderY[0] as number) * 32;
    for (let r = 1; r < R; r++) {
      const by = borderY[r] as number;
      rowY[r] = (rowY[r - 1] as number) + NH + (by > 0 ? GAP_BY + (by - 1) * GAP_BY2 : GAP_Y);
    }
    this.curTotW = (colX[C - 1] as number) + NW + (borderX[C] as number) * 18;
    this.curTotH = (rowY[R - 1] as number) + NH + (borderY[R] as number) * 16;
  }

  /** Endpoints of active edge `k` (`ei = activeEdges[k]`) on the double-integer lattice. */
  private edgeEndpoints(st: GridState, k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    // `c0 + c1 | 1` is `2 * round((c0 + c1) / 2) + 1` for whole numbers from nought.
    this.eux = ((st.c0[u] as number) + (st.c1[u] as number)) | 1;
    this.euy = ((st.r0[u] as number) + (st.r1[u] as number)) | 1;
    this.evx = ((st.c0[v] as number) + (st.c1[v] as number)) | 1;
    this.evy = ((st.r0[v] as number) + (st.r1[v] as number)) | 1;
    if (((st.c0[u] as number) + (st.c1[u] as number)) & 1) this.eux += 2;
    if (((st.r0[u] as number) + (st.r1[u] as number)) & 1) this.euy += 2;
    if (((st.c0[v] as number) + (st.c1[v] as number)) & 1) this.evx += 2;
    if (((st.r0[v] as number) + (st.r1[v] as number)) & 1) this.evy += 2;
  }
  private eux = 0;
  private euy = 0;
  private evx = 0;
  private evy = 0;

  private readonly baseFloor: Float64Array;
  private readonly lineU: Int32Array;
  private readonly lineV: Int32Array;
  private readonly lineSrc: Int32Array;
  private readonly lineDst: Int32Array;
  private readonly lineFlow: Uint8Array;
  private readonly parentOf: Int32Array;
  private readonly trialFloor: Float64Array;
  private trialFloorSum = 0;
  private baseFloorSum = 0;

  /** No less than each line of `st` can cost: straight, or with one turn, and meeting nothing. */
  private floors(st: GridState, out: Float64Array): number {
    let sum = 0;
    const { lineU, lineV, lineFlow } = this;
    const { c0, c1, r0, r1 } = st;
    const px = this.stepPxX / UNIT_PX;
    const py = this.stepPxY / UNIT_PX;
    for (let k = 0; k < this.E; k++) {
      const u = lineU[k] as number;
      const v = lineV[k] as number;
      let a = (c0[u] as number) + (c1[u] as number);
      let b = (c0[v] as number) + (c1[v] as number);
      const dx = ((b + 1) & ~1) - ((a + 1) & ~1);
      a = (r0[u] as number) + (r1[u] as number);
      b = (r0[v] as number) + (r1[v] as number);
      const dy = ((b + 1) & ~1) - ((a + 1) & ~1);
      const w = (dx < 0 ? -dx : dx) * px;
      const h = (dy < 0 ? -dy : dy) * py;
      const len = w + h;
      let f = (W_LEN - 0.05) * len;
      if (len > 3) f += W_LONG * (len - 3);
      if (lineFlow[k]) {
        if (dx < 0) f += W_AGAINST * w;
        if (dy < 0) f += W_AGAINST * h;
      }
      if (dx !== 0 && dy !== 0) f += W_BEND;
      out[k] = f;
      sum += f;
    }
    return sum;
  }

  /** The size of `st` as drawn, without its lattice: `colX`, `rowY` and the whole. */
  private edgeX = new Uint8Array(0);
  private edgeY = new Uint8Array(0);
  private edgeW = 0;
  private clearBorders(C: number, R: number): void {
    const W = C + 1;
    const most = W * (R + 1);
    if (this.edgeX.length < most) {
      this.edgeX = new Uint8Array(most * 2);
      this.edgeY = new Uint8Array(most * 2);
    } else {
      this.edgeX.fill(0, 0, most);
      this.edgeY.fill(0, 0, most);
    }
    this.edgeW = W;
  }
  /** A zone's four sides; at each gap the most that stand beyond one another in one row or column of it count. */
  private addBorders(gc0: number, gc1: number, gr0: number, gr1: number): void {
    const { edgeX, edgeY, edgeW, borderX, borderY } = this;
    let l = borderX[gc0] as number;
    let r = borderX[gc1 + 1] as number;
    for (let y = gr0, at = gr0 * edgeW; y <= gr1; y++, at += edgeW) {
      const a = ++(edgeX as Uint8Array)[at + gc0]!;
      if (a > l) l = a;
      const b = ++(edgeX as Uint8Array)[at + gc1 + 1]!;
      if (b > r) r = b;
    }
    borderX[gc0] = l;
    borderX[gc1 + 1] = r;
    let t = borderY[gr0] as number;
    let u = borderY[gr1 + 1] as number;
    const top = gr0 * edgeW;
    const low = (gr1 + 1) * edgeW;
    for (let x = gc0; x <= gc1; x++) {
      const a = ++(edgeY as Uint8Array)[top + x]!;
      if (a > t) t = a;
      const b = ++(edgeY as Uint8Array)[low + x]!;
      if (b > u) u = b;
    }
    borderY[gr0] = t;
    borderY[gr1 + 1] = u;
  }
  private sizedC = -1;
  private sizedR = -1;
  private readonly sizedSpans: Int32Array;
  /** Whether the zones of `st` stand where they stood when the sizes were last worked out; else that is noted. */
  private zonesStand(st: GridState, C: number, R: number): boolean {
    const { groupsShallow } = this.meta;
    const { c0, c1, r0, r1 } = st;
    const was = this.sizedSpans;
    let same = C === this.sizedC && R === this.sizedR;
    for (let gi = 1, at = 0; gi < groupsShallow.length; gi++, at += 4) {
      const g = groupsShallow[gi] as number;
      const a = c0[g] as number;
      const b = c1[g] as number;
      const c = r0[g] as number;
      const d = r1[g] as number;
      if (was[at] !== a || was[at + 1] !== b || was[at + 2] !== c || was[at + 3] !== d) {
        same = false;
        was[at] = a;
        was[at + 1] = b;
        was[at + 2] = c;
        was[at + 3] = d;
      }
    }
    this.sizedC = C;
    this.sizedR = R;
    return same;
  }
  private sizeUp(st: GridState): void {
    const C = Math.max(1, st.cols);
    const R = Math.max(1, st.rows);
    if (this.zonesStand(st, C, R)) return;
    if (C + 2 > this.borderX.length) {
      const nc = Math.max(C + 2, this.borderX.length * 2);
      this.borderX = new Int32Array(nc);
      this.colX = new Float64Array(nc);
    }
    if (R + 2 > this.borderY.length) {
      const nr = Math.max(R + 2, this.borderY.length * 2);
      this.borderY = new Int32Array(nr);
      this.rowY = new Float64Array(nr);
    }
    const { groupsShallow } = this.meta;
    const { c0, c1, r0, r1 } = st;
    const { borderX, borderY, colX, rowY } = this;
    borderX.fill(0, 0, C + 1);
    borderY.fill(0, 0, R + 1);
    this.clearBorders(C, R);
    for (let gi = 1; gi < groupsShallow.length; gi++) {
      const g = groupsShallow[gi] as number;
      const gc0 = c0[g] as number;
      const gc1 = c1[g] as number;
      const gr0 = r0[g] as number;
      const gr1 = r1[g] as number;
      if (gc1 < gc0 || gr1 < gr0) continue;
      this.addBorders(gc0, gc1, gr0, gr1);
    }
    colX[0] = (borderX[0] as number) * 18;
    for (let c = 1; c < C; c++) {
      const bx = borderX[c] as number;
      colX[c] = (colX[c - 1] as number) + NW + (bx > 0 ? GAP_BX + (bx - 1) * GAP_BX2 : GAP_X);
    }
    rowY[0] = (borderY[0] as number) * 32;
    for (let r = 1; r < R; r++) {
      const by = borderY[r] as number;
      rowY[r] = (rowY[r - 1] as number) + NH + (by > 0 ? GAP_BY + (by - 1) * GAP_BY2 : GAP_Y);
    }
    this.curTotW = (colX[C - 1] as number) + NW + (borderX[C] as number) * 18;
    this.curTotH = (rowY[R - 1] as number) + NH + (borderY[R] as number) * 16;
  }

  /** The rules and the shape of `st`, told before a line of it is laid. */
  foresee(st: GridState, rules: { unstacked: number; astray: number }): { unstacked: number; astray: number; shapeCost: number } {
    this.sizeUp(st);
    this.trialFloorSum = this.floors(st, this.trialFloor);
    return this.computeShapeAndRules(st, rules);
  }

  cutAtOnce = 0;
  cutLaying = 0;

  /**
   * As `evalTrial`, for a trial that is not to be the base: `undefined` as soon as its lines and ports
   * cannot come under `limit`, or, with a `margin`, are foretold to stay over it by more than that.
   * What is foretold of a line not laid yet is its cost in the base and the change of its floor.
   */
  weigh(
    st: GridState,
    told: { unstacked: number; astray: number; shapeCost: number },
    limit: number,
    basePort: number,
    margin: number,
  ): CellScore | undefined {
    const E = this.E;
    let floor = this.trialFloorSum;
    let guess = this.baseTotalWayCost + this.trialFloorSum - this.baseFloorSum + basePort;
    const hard = limit + 1e-6;
    const soft = limit + margin;
    if (floor > hard || guess > soft) {
      this.cutAtOnce++;
      return undefined;
    }
    this.limitHard = hard;
    this.limitSoft = soft;
    this.guess = guess;
    this.floorNow = floor;
    this.told = told;
    this.cut = false;
    void E;
    floor = guess = 0;
    const sc = this.evalTrial(st);
    this.told = undefined;
    this.limitHard = this.limitSoft = Number.POSITIVE_INFINITY;
    if (this.cut) {
      this.cutLaying++;
      return undefined;
    }
    return sc;
  }
  private limitHard = Number.POSITIVE_INFINITY;
  private limitSoft = Number.POSITIVE_INFINITY;
  private guess = 0;
  private floorNow = 0;
  private cut = false;
  private told: { unstacked: number; astray: number; shapeCost: number } | undefined;

  /**
   * Inserts edge `k`'s laid way into the lattice segment grid (STRICTLY INTERIOR points of each
   * segment `step = 1 .. dist - 1`, preventing phantom bend-corner crossings!) and updates port
   * counters. ZERO heap allocations!
   */
  private insertEdge(k: number): void {
    const ei = this.meta.activeEdges[k] as number;
    const e = this.meta.m.edges[ei] as (typeof this.meta.m.edges)[number];
    const segs = this.waySegs[k] as number;
    const base = k * 8;
    const LW = this.curLW;

    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = e.u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) + 1;
      if (e.kind === 0 && e.work) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) + 1;
    }
    if (inf >= 0) {
      const idx = e.v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) + 1;
      if (e.kind === 0 && e.work) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) + 1;
    }

    let head = -1;
    for (let s = 0; s < segs; s++) {
      const x1 = this.wayPts[base + s * 2] as number;
      const y1 = this.wayPts[base + s * 2 + 1] as number;
      const x2 = this.wayPts[base + (s + 1) * 2] as number;
      const y2 = this.wayPts[base + (s + 1) * 2 + 1] as number;
      if (y1 === y2) {
        const dist = Math.abs(x2 - x1);
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = x2 > x1 ? 1 : -1;
        const rowOff = y1 * LW;
        for (let step = 1; step < dist; step++) {
          const cell = rowOff + x1 + dir * step;
          const slot = this.poolFree[--this.freeTop] as number;
          this.poolEdge[slot] = k;
          this.poolDir[slot] = dir;
          this.poolCell[slot] = cell;
          this.poolVert[slot] = 0;
          const oldHead = this.hHead[cell] as number;
          this.poolPrev[slot] = -1;
          this.poolNext[slot] = oldHead;
          if (oldHead >= 0) this.poolPrev[oldHead] = slot;
          this.hHead[cell] = slot;
          this.poolEdgeNext[slot] = head;
          head = slot;
        }
      } else {
        const dist = Math.abs(y2 - y1);
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = y2 > y1 ? 1 : -1;
        for (let step = 1; step < dist; step++) {
          const cell = (y1 + dir * step) * LW + x1;
          const slot = this.poolFree[--this.freeTop] as number;
          this.poolEdge[slot] = k;
          this.poolDir[slot] = dir;
          this.poolCell[slot] = cell;
          this.poolVert[slot] = 1;
          const oldHead = this.vHead[cell] as number;
          this.poolPrev[slot] = -1;
          this.poolNext[slot] = oldHead;
          if (oldHead >= 0) this.poolPrev[oldHead] = slot;
          this.vHead[cell] = slot;
          this.poolEdgeNext[slot] = head;
          head = slot;
        }
      }
    }
    this.edgeSlotHead[k] = head;
  }

  /** Removes edge `k`'s currently laid way from the lattice segment grid & port counters in O(span). */
  private removeEdge(k: number): void {
    const ei = this.meta.activeEdges[k] as number;
    const e = this.meta.m.edges[ei] as (typeof this.meta.m.edges)[number];
    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = e.u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) - 1;
      if (e.kind === 0 && e.work) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) - 1;
    }
    if (inf >= 0) {
      const idx = e.v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) - 1;
      if (e.kind === 0 && e.work) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) - 1;
    }

    for (let slot = this.edgeSlotHead[k] as number; slot >= 0; ) {
      const nextEdgeSlot = this.poolEdgeNext[slot] as number;
      const cell = this.poolCell[slot] as number;
      const prev = this.poolPrev[slot] as number;
      const next = this.poolNext[slot] as number;
      if (this.poolVert[slot]) {
        if (prev >= 0) this.poolNext[prev] = next;
        else this.vHead[cell] = next;
        if (next >= 0) this.poolPrev[next] = prev;
      } else {
        if (prev >= 0) this.poolNext[prev] = next;
        else this.hHead[cell] = next;
        if (next >= 0) this.poolPrev[next] = prev;
      }
      this.poolFree[this.freeTop++] = slot;
      slot = nextEdgeSlot;
    }
    this.edgeSlotHead[k] = -1;
  }

  /**
   * Evaluates one candidate orthogonal polyline in `this.candPts` (`segs` in 1..3) against all laid
   * edges whose `edgeRank < myRank`. Uses fixed calibrated `(stepPxX, stepPxY)` for zero drift!
   */
  private scoreCandidate(
    segs: number,
    myRank: number,
    u: number,
    v: number,
    isWork: boolean,
    srcTrunk: number,
    dstTrunk: number,
    ancMark: number,
    cutoff: number,
  ): number {
    const pts = this.candPts;
    const LW = this.curLW;
    const C = this.curC;
    const { leafGrid, latOwner, hHead, vHead, stepPxX, stepPxY } = this;
    const { lineU, lineV, lineSrc, lineDst, parentOf, edgeRank, crossMark, poolEdge, poolNext } = this;

    const bends = segs - 1;
    const winds = bends > 2 ? bends - 2 : 0;
    const baseBendCost = W_BEND * (bends + winds);
    if (baseBendCost >= cutoff) return 1e9;
    let lenAll = 0;
    let backAll = 0;
    for (let s = 0; s < segs; s++) {
      const dx = (pts[s * 2 + 2] as number) - (pts[s * 2] as number);
      const dy = (pts[s * 2 + 3] as number) - (pts[s * 2 + 1] as number);
      if (dy === 0) {
        const by = (dx < 0 ? -dx : dx) * stepPxX;
        lenAll += by;
        if (dx < 0) backAll += by;
      } else {
        const by = (dy < 0 ? -dy : dy) * stepPxY;
        lenAll += by;
        if (dy < 0) backAll += by;
      }
    }
    const wayUnits = lenAll / UNIT_PX;
    const sure =
      baseBendCost +
      (W_LEN - 0.05) * wayUnits +
      (wayUnits > 3 ? W_LONG * (wayUnits - 3) : 0) +
      (isWork ? W_AGAINST * (backAll / UNIT_PX) : 0) -
      1e-9;
    if (sure >= cutoff) return 1e9;

    const zStamp = ++this.zoneStamp;
    const cStamp = ++this.crossStamp;
    let cells = segs;
    for (let s = 0; s < segs; s++) {
      cells +=
        Math.abs((pts[s * 2 + 2] as number) - (pts[s * 2] as number)) +
        Math.abs((pts[s * 2 + 3] as number) - (pts[s * 2 + 1] as number));
    }
    walked.cells += cells;

    let pxLen = 0;
    let pxAgainst = 0;
    let zones = 0;
    let nodeHits = 0;
    let crossings = 0;
    let sharedCross = 0;
    let trunkCredit = 0;
    let lastOg = 0;

    for (let s = 0; s < segs; s++) {
      const x1 = pts[s * 2] as number;
      const y1 = pts[s * 2 + 1] as number;
      const x2 = pts[(s + 1) * 2] as number;
      const y2 = pts[(s + 1) * 2 + 1] as number;
      if (x1 === x2 && y1 === y2) continue;

      // Check bend corner (x1, y1) ONCE for node hit, foreign zone, AND gutter-stub T-crossings!
      if (s > 0) {
        const cornerCell = y1 * LW + x1;
        if ((x1 & 1) === 1 && (y1 & 1) === 1) {
          const lf = leafGrid[(y1 >> 1) * C + (x1 >> 1)] as number;
          if (lf >= 0 && lf !== u && lf !== v) {
            nodeHits++;
            if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
          }
        }
        const og = latOwner[cornerCell] as number;
        if (og > 0 && this.edgeAncMark[og] !== ancMark) {
          let topZ = og;
          let p = parentOf[topZ] as number;
          while (p > 0 && this.edgeAncMark[p] !== ancMark) {
            topZ = p;
            p = parentOf[topZ] as number;
          }
          if (this.zoneMark[topZ] !== zStamp) {
            this.zoneMark[topZ] = zStamp;
            zones++;
          }
        }
        // Gutter-stub T-crossing: when turning into a horizontal gutter (y1 === y2) from a vertical
        // stub, any earlier horizontal edge passing strictly THROUGH x1 in gutter y1 crosses our
        // stub with high probability (fixes invisible interleaving bus crossings on 04-event-bus/mount)!
        const sameAxisHead =
          y1 === y2 ? (hHead[cornerCell] as number) : (vHead[cornerCell] as number);
        if (sameAxisHead >= 0) {
          for (let slot = sameAxisHead; slot >= 0; slot = poolNext[slot] as number) {
            const ok = poolEdge[slot] as number;
            if ((edgeRank[ok] as number) >= myRank) continue;
            if (crossMark[ok] === cStamp) continue;
            if (
              srcTrunk === (lineSrc[ok] as number) ||
              dstTrunk === (lineDst[ok] as number)
            ) {
              continue;
            }
            crossMark[ok] = cStamp;
            if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) sharedCross += CORNER;
            else crossings += CORNER;
          }
        }
      }

      if (y1 === y2) {
        const dx = x2 - x1;
        const dist = dx < 0 ? -dx : dx;
        const absPx = dist * stepPxX;
        pxLen += absPx;
        if (isWork && dx < 0) pxAgainst += absPx;
        if (dist <= 1) continue;

        const dir = dx > 0 ? 1 : -1;
        const rowOff = y1 * LW;
        const oddRow = (y1 & 1) === 1;
        const cellR = y1 >> 1;

        for (let step = 1; step < dist; step++) {
          const tx = x1 + dir * step;
          const cell = rowOff + tx;

          if (oddRow && (tx & 1) === 1) {
            const lf = leafGrid[cellR * C + (tx >> 1)] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }

          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && this.edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && this.edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (this.zoneMark[topZ] !== zStamp) {
              this.zoneMark[topZ] = zStamp;
              zones++;
            }
          }

          if ((vHead[cell] as number) >= 0) {
            for (
              let slot = vHead[cell] as number;
              slot >= 0;
              slot = poolNext[slot] as number
            ) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank) continue;
              if (crossMark[ok] === cStamp) continue;
              if (
                srcTrunk === (lineSrc[ok] as number) ||
                dstTrunk === (lineDst[ok] as number)
              ) {
                continue;
              }
              crossMark[ok] = cStamp;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) sharedCross++;
              else crossings++;
            }
          }

          if ((hHead[cell] as number) >= 0) {
            for (
              let slot = hHead[cell] as number;
              slot >= 0;
              slot = poolNext[slot] as number
            ) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank) continue;
              if (
                srcTrunk === (lineSrc[ok] as number) ||
                dstTrunk === (lineDst[ok] as number)
              ) {
                trunkCredit += W_TRUNK_CREDIT;
                break;
              }
            }
          }
        }
      } else {
        const dy = y2 - y1;
        const dist = dy < 0 ? -dy : dy;
        const absPx = dist * stepPxY;
        pxLen += absPx;
        if (isWork && dy < 0) pxAgainst += absPx;
        if (dist <= 1) continue;

        const dir = dy > 0 ? 1 : -1;
        const oddCol = (x1 & 1) === 1;
        const cellC = x1 >> 1;

        for (let step = 1; step < dist; step++) {
          const ty = y1 + dir * step;
          const cell = ty * LW + x1;

          if (oddCol && (ty & 1) === 1) {
            const lf = leafGrid[(ty >> 1) * C + cellC] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }

          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && this.edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && this.edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (this.zoneMark[topZ] !== zStamp) {
              this.zoneMark[topZ] = zStamp;
              zones++;
            }
          }

          if ((hHead[cell] as number) >= 0) {
            for (
              let slot = hHead[cell] as number;
              slot >= 0;
              slot = poolNext[slot] as number
            ) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank) continue;
              if (crossMark[ok] === cStamp) continue;
              if (
                srcTrunk === (lineSrc[ok] as number) ||
                dstTrunk === (lineDst[ok] as number)
              ) {
                continue;
              }
              crossMark[ok] = cStamp;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) sharedCross++;
              else crossings++;
            }
          }

          if ((vHead[cell] as number) >= 0) {
            for (
              let slot = vHead[cell] as number;
              slot >= 0;
              slot = poolNext[slot] as number
            ) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank) continue;
              if (
                srcTrunk === (lineSrc[ok] as number) ||
                dstTrunk === (lineDst[ok] as number)
              ) {
                trunkCredit += W_TRUNK_CREDIT;
                break;
              }
            }
          }
        }
      }
      // Branch-and-bound early abort after each segment
      if (
        baseBendCost +
          W_CROSS * crossings +
          W_SHARED_CROSS * sharedCross +
          W_ZONE * zones +
          W_NODE_HIT * nodeHits +
          0.05 * (pxLen / UNIT_PX) >=
          cutoff ||
        sure +
          W_CROSS * crossings +
          W_SHARED_CROSS * sharedCross +
          W_ZONE * zones +
          W_NODE_HIT * nodeHits >=
          cutoff
      ) {
        return 1e9;
      }
    }

    const lenUnits = pxLen / UNIT_PX;
    const longUnits = lenUnits > 3 ? lenUnits - 3 : 0;
    const againstUnits = pxAgainst / UNIT_PX;
    const cappedCredit = Math.min(trunkCredit, 0.05 * lenUnits);

    return (
      W_CROSS * crossings +
      W_SHARED_CROSS * sharedCross +
      W_ZONE * zones +
      baseBendCost +
      W_LEN * lenUnits +
      W_LONG * longUnits +
      W_AGAINST * againstUnits +
      W_NODE_HIT * nodeHits -
      cappedCredit
    );
  }

  /** Chooses the minimum-cost orthogonal lattice way for active edge `k` and writes it into `wayPts[k*8..]`. */
  private layEdge(st: GridState, k: number): void {
    const { meta } = this;
    const ei = meta.activeEdges[k] as number;
    const e = meta.m.edges[ei] as (typeof meta.m.edges)[number];
    const u = e.u;
    const v = e.v;
    this.edgeEndpoints(st, k);
    const ux = this.eux;
    const uy = this.euy;
    const vx = this.evx;
    const vy = this.evy;

    const myRank = this.edgeRank[k] as number;
    // Matches `doer.ts` (`flowAgainst` counts ALL `e.kind === 0` flow lines, including two-way lines!)
    const isFlow = e.kind === 0;
    const srcTrunk = meta.edgeSrcTrunk[ei] as number;
    const dstTrunk = meta.edgeDstTrunk[ei] as number;

    const ancMark = ++this.ancStamp;
    for (let x = u; x > 0; x = meta.m.parent[x] as number) this.edgeAncMark[x] = ancMark;
    for (let x = v; x > 0; x = meta.m.parent[x] as number) this.edgeAncMark[x] = ancMark;

    const strideLW = this.curLW;
    const LW = 2 * this.curC + 1;
    const LH = 2 * this.curR + 1;
    const pts = this.candPts;
    const best = this.bestPts;
    let bestCost = Number.POSITIVE_INFINITY;
    let bestSegs = 1;

    const try1 = (x0: number, y0: number, x1: number, y1: number): void => {
      pts[0] = x0;
      pts[1] = y0;
      pts[2] = x1;
      pts[3] = y1;
      const c = this.scoreCandidate(1, myRank, u, v, isFlow, srcTrunk, dstTrunk, ancMark, bestCost);
      if (c < bestCost) {
        bestCost = c;
        bestSegs = 1;
        best[0] = x0;
        best[1] = y0;
        best[2] = x1;
        best[3] = y1;
      }
    };

    const try2 = (x0: number, y0: number, x1: number, y1: number, x2: number, y2: number): void => {
      pts[0] = x0;
      pts[1] = y0;
      pts[2] = x1;
      pts[3] = y1;
      pts[4] = x2;
      pts[5] = y2;
      const c = this.scoreCandidate(2, myRank, u, v, isFlow, srcTrunk, dstTrunk, ancMark, bestCost);
      if (c < bestCost) {
        bestCost = c;
        bestSegs = 2;
        best[0] = x0;
        best[1] = y0;
        best[2] = x1;
        best[3] = y1;
        best[4] = x2;
        best[5] = y2;
      }
    };

    const try3 = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number,
    ): void => {
      pts[0] = x0;
      pts[1] = y0;
      pts[2] = x1;
      pts[3] = y1;
      pts[4] = x2;
      pts[5] = y2;
      pts[6] = x3;
      pts[7] = y3;
      const c = this.scoreCandidate(3, myRank, u, v, isFlow, srcTrunk, dstTrunk, ancMark, bestCost);
      if (c < bestCost) {
        bestCost = c;
        bestSegs = 3;
        best[0] = x0;
        best[1] = y0;
        best[2] = x1;
        best[3] = y1;
        best[4] = x2;
        best[5] = y2;
        best[6] = x3;
        best[7] = y3;
      }
    };

    const evenClamp = (val: number, maxExclusive: number): number => {
      const clamped = Math.max(0, Math.min(maxExclusive - 1, val));
      return clamped & ~1;
    };

    // Exact geometric lower bound for any 1-bend / 2-bend Manhattan way (early exit when optimal!)
    const manPx = Math.abs(vx - ux) * this.stepPxX + Math.abs(vy - uy) * this.stepPxY;
    const manUnits = manPx / UNIT_PX;
    const minAgainst = isFlow
      ? ((vx < ux ? (ux - vx) * this.stepPxX : 0) + (vy < uy ? (uy - vy) * this.stepPxY : 0)) /
        UNIT_PX
      : 0;
    const lbLen =
      W_LEN * manUnits + W_LONG * (manUnits > 3 ? manUnits - 3 : 0) + W_AGAINST * minAgainst;

    if (ux === vx && uy === vy) {
      bestCost = 0;
      bestSegs = 1;
      best[0] = ux;
      best[1] = uy;
      best[2] = vx;
      best[3] = vy;
    } else if (uy === vy) {
      try1(ux, uy, vx, vy);
      if (bestCost > lbLen + 0.2) {
        if (uy - 1 >= 0) try3(ux, uy, ux, uy - 1, vx, uy - 1, vx, vy);
        if (uy + 1 < LH) try3(ux, uy, ux, uy + 1, vx, uy + 1, vx, vy);
      }
    } else if (ux === vx) {
      try1(ux, uy, vx, vy);
      if (bestCost > lbLen + 0.2) {
        if (ux - 1 >= 0) try3(ux, uy, ux - 1, uy, ux - 1, vy, vx, vy);
        if (ux + 1 < LW) try3(ux, uy, ux + 1, uy, ux + 1, vy, vx, vy);
      }
    } else {
      try2(ux, uy, vx, uy, vx, vy);
      if (bestCost > lbLen + W_BEND + 0.02) {
        try2(ux, uy, ux, vy, vx, vy);
      }

      // Only try 2-bend Z-paths if neither L-path hit the geometric 1-bend optimum (0 cross, 0 zone, 0 hit)!
      if (bestCost > lbLen + W_BEND * 2 + 0.02) {
        const dx = vx > ux ? 1 : -1;
        const dy = vy > uy ? 1 : -1;
        const mx1 = ux + dx;
        const mx2 = vx - dx;
        const mxMid = evenClamp((ux + vx) >> 1, LW);
        try3(ux, uy, mx1, uy, mx1, vy, vx, vy);
        if (bestCost > lbLen + W_BEND * 2 + 0.02 && mx2 !== mx1)
          try3(ux, uy, mx2, uy, mx2, vy, vx, vy);
        if (bestCost > lbLen + W_BEND * 2 + 0.02 && mxMid !== mx1 && mxMid !== mx2) {
          try3(ux, uy, mxMid, uy, mxMid, vy, vx, vy);
        }

        if (bestCost > lbLen + W_BEND * 2 + 0.02) {
          const my1 = uy + dy;
          const my2 = vy - dy;
          const myMid = evenClamp((uy + vy) >> 1, LH);
          try3(ux, uy, ux, my1, vx, my1, vx, vy);
          if (bestCost > lbLen + W_BEND * 2 + 0.02 && my2 !== my1)
            try3(ux, uy, ux, my2, vx, my2, vx, vy);
          if (bestCost > lbLen + W_BEND * 2 + 0.02 && myMid !== my1 && myMid !== my2) {
            try3(ux, uy, ux, myMid, vx, myMid, vx, vy);
          }
        }
      }
    }

    // Zone-boundary detour tracks around foreign zones ONLY if best way still exceeds clean Z-path bound
    if (bestCost > lbLen + W_BEND * 2 + 0.5 && (ux !== vx || uy !== vy)) {
      const p0 = this.latOwner[uy * strideLW + vx] as number;
      const p1 = this.latOwner[vy * strideLW + ux] as number;
      const p2 = this.latOwner[((uy + vy) >> 1) * strideLW + ((ux + vx) >> 1)] as number;
      let tz0 = -1;
      let tz1 = -1;
      for (let pi = 0; pi < 3; pi++) {
        const og = pi === 0 ? p0 : pi === 1 ? p1 : p2;
        if (og <= 0 || this.edgeAncMark[og] === ancMark) continue;
        let z = og;
        let p = meta.m.parent[z] as number;
        while (p > 0 && this.edgeAncMark[p] !== ancMark) {
          z = p;
          p = meta.m.parent[z] as number;
        }
        if (z === tz0 || z === tz1) continue;
        if (tz0 < 0) tz0 = z;
        else if (tz1 < 0) tz1 = z;
        const zl = 2 * (st.c0[z] as number);
        const zr = 2 * (st.c1[z] as number) + 2;
        const zt = 2 * (st.r0[z] as number);
        const zb = 2 * (st.r1[z] as number) + 2;
        if (zl >= 0 && zl < LW) try3(ux, uy, zl, uy, zl, vy, vx, vy);
        if (zr >= 0 && zr < LW) try3(ux, uy, zr, uy, zr, vy, vx, vy);
        if (zt >= 0 && zt < LH) try3(ux, uy, ux, zt, vx, zt, vx, vy);
        if (zb >= 0 && zb < LH) try3(ux, uy, ux, zb, vx, zb, vx, vy);
      }
    }

    const base = k * 8;
    for (let i = 0; i < (bestSegs + 1) * 2; i++) this.wayPts[base + i] = best[i] as number;
    this.waySegs[k] = bestSegs;
    this.wayCost[k] = bestCost;
    if (ux === vx && uy === vy) {
      this.wayOutFace[k] = -1;
      this.wayInFace[k] = -1;
    } else {
      this.wayOutFace[k] = faceOfStep(
        (best[2] as number) - (best[0] as number),
        (best[3] as number) - (best[1] as number),
      );
      const lb = (bestSegs - 1) * 2;
      this.wayInFace[k] = oppFace(
        faceOfStep(
          (best[lb + 2] as number) - (best[lb] as number),
          (best[lb + 3] as number) - (best[lb + 1] as number),
        ),
      );
    }
  }

  /** Full from-scratch Pass-0 evaluation of `st`. */
  private runFullPass0(st: GridState, from?: CellJudge): number {
    this.fullEvalCount++;
    const E = this.E;
    const LW = this.curLW;
    const LH = this.curLH;

    this.hHead.fill(-1, 0, LW * LH);
    this.vHead.fill(-1, 0, LW * LH);
    this.faceIn.fill(0);
    this.faceOut.fill(0);
    this.faceFlowIn.fill(0);
    this.faceFlowOut.fill(0);
    this.edgeSlotHead.fill(-1);
    this.resetPool();

    for (let k = 0; k < E; k++) {
      this.edgeEndpoints(st, k);
      this.edgeSpan[k] = Math.abs(this.evx - this.eux) + Math.abs(this.evy - this.euy);
      this.edgeOrder[k] = k;
    }
    const order = this.edgeOrder;
    const span = this.edgeSpan;
    for (let i = 1; i < E; i++) {
      const key = order[i] as number;
      const ks = span[key] as number;
      let j = i - 1;
      while (
        j >= 0 &&
        ((span[order[j] as number] as number) > ks ||
          ((span[order[j] as number] as number) === ks && (order[j] as number) > key))
      ) {
        order[j + 1] = order[j] as number;
        j--;
      }
      order[j + 1] = key;
    }
    for (let r = 0; r < E; r++) this.edgeRank[order[r] as number] = r;

    let total = 0;
    for (let r = 0; r < E; r++) {
      const k = order[r] as number;
      this.layEdge(st, k);
      this.insertEdge(k);
      total += this.wayCost[k] as number;
      if (from?.over(k, this.wayCost[k] as number)) return total;
    }
    this.relaidEdgesTotal += E;
    return total;
  }

  /** Computes port-face crowding, `in`-beside-`out`, and `flowTurns` directly from `faceIn/faceOut`. */
  private computePortCost(): number {
    const { leaves } = this.meta;
    const { faceIn, faceOut, faceFlowIn, faceFlowOut } = this;
    let cost = 0;
    for (let i = 0; i < leaves.length; i++) {
      const u = leaves[i] as number;
      const base = u * 4;
      let inF = -1;
      let outF = -1;
      for (let f = 0; f < 4; f++) {
        const fi = faceIn[base + f] as number;
        const fo = faceOut[base + f] as number;
        if (fi > 0 && fo > 0) cost += W_IN_OUT_FACE;
        const tot = fi + fo;
        if (tot > 4) cost += W_FACE_CROWD * (tot - 4);
        if ((faceFlowIn[base + f] as number) > 0 && inF === -1) inF = f;
        if ((faceFlowOut[base + f] as number) > 0 && outF === -1) outF = f;
      }
      if (inF >= 0 && outF >= 0 && inF >> 1 !== outF >> 1) {
        cost += W_TURN;
      }
    }
    return cost;
  }

  /** Exact cell-space `shapeCost`, `astray`, and `unstacked` (zero allocations). */
  rulesOf(st: GridState): { unstacked: number; astray: number } {
    const { meta } = this;
    const { m, activeEdges, alikePairs, ahead } = meta;
    const { c0, c1, r0, r1 } = st;
    let unstacked = 0;
    for (let i = 0; i < alikePairs.length; i++) {
      const [a, b] = alikePairs[i] as readonly [number, number];
      if ((r1[a] as number) >= (r0[b] as number) || c0[a] !== c0[b] || c1[a] !== c1[b]) unstacked++;
    }
    let astray = 0;
    if (ahead > 0) {
      for (let i = 0; i < activeEdges.length; i++) {
        const ei = activeEdges[i] as number;
        if (!meta.edgeIsWork[ei]) continue;
        const e = m.edges[ei] as (typeof m.edges)[number];
        const u = e.u;
        const v = e.v;
        if ((r0[v] as number) > (r1[u] as number)) continue;
        if (
          (c1[v] as number) < (c0[u] as number) ||
          ((c0[v] as number) <= (c1[u] as number) && (r1[v] as number) < (r0[u] as number))
        ) {
          astray++;
        }
      }
    }
    return { unstacked, astray };
  }

  private computeShapeAndRules(st: GridState, rules?: { unstacked: number; astray: number }): {
    unstacked: number;
    astray: number;
    shapeCost: number;
  } {
    const { meta, colX, rowY } = this;
    const { m, leaves, activeEdges, alikePairs, softTwinPairs, fitW, fitH, ahead } = meta;
    const { col, row, c0, c1, r0, r1 } = st;

    const { unstacked, astray } = rules ?? this.rulesOf(st);

    const wide = this.curTotW / fitW;
    const tall = this.curTotH / fitH;
    const over = Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - WIDE) : wide);
    const room = (this.curTotW * this.curTotH) / (fitW * fitH);

    const stamp = ++this.shapeStamp;
    let tracks = 0;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      if (m.isGroup[l] || m.phantom[l]) continue;
      const c = col[l] as number;
      const r = row[l] as number;
      if (this.colSeen[c] !== stamp) {
        this.colSeen[c] = stamp;
        tracks++;
      }
      if (this.rowSeen[r] !== stamp) {
        this.rowSeen[r] = stamp;
        tracks++;
      }
    }

    const { branchFrom, branchTo, branchWays } = meta;
    let turned = 0;
    if (branchWays > 0) {
      this.branchLast.fill(-1);
      this.branchTold.fill(0);
      this.branchMost.fill(0);
      for (let i = 0; i < branchFrom.length; i++) {
        const to = branchTo[i] as number;
        const way = branchFrom[i] as number;
        const x = ((c0[to] as number) + (c1[to] as number)) * 0.5;
        const y = ((r0[to] as number) + (r1[to] as number)) * 0.5;
        let at = 1;
        for (let b = this.branchLast[way] as number; b >= 0; b = this.branchBefore[b] as number) {
          const dy = y - (this.branchYs[b] as number);
          const after = Math.abs(dy) > 0.01 ? dy > 0 : x >= (this.branchXs[b] as number);
          if (after && (this.branchKept[b] as number) + 1 > at) {
            at = (this.branchKept[b] as number) + 1;
          }
        }
        this.branchBefore[i] = this.branchLast[way] as number;
        this.branchLast[way] = i;
        this.branchXs[i] = x;
        this.branchYs[i] = y;
        this.branchKept[i] = at;
        this.branchTold[way] = (this.branchTold[way] as number) + 1;
        if (at > (this.branchMost[way] as number)) this.branchMost[way] = at;
      }
      for (let w = 0; w < branchWays; w++) {
        turned += (this.branchTold[w] as number) - (this.branchMost[w] as number);
      }
    }

    const countDistinct = (arr: Int32Array, vertical: boolean): number => {
      const len = arr.length;
      if (len <= 1) return 1;
      const vals = this.fanVals;
      for (let i = 0; i < len; i++) {
        const b = arr[i] as number;
        vals[i] = vertical
          ? (r0[b] as number) + (r1[b] as number)
          : (c0[b] as number) + (c1[b] as number);
      }
      for (let i = 1; i < len; i++) {
        const v = vals[i] as number;
        let j = i - 1;
        while (j >= 0 && (vals[j] as number) > v) {
          vals[j + 1] = vals[j] as number;
          j--;
        }
        vals[j + 1] = v;
      }
      let lines = 1;
      for (let i = 1; i < len; i++) {
        if (vals[i] !== vals[i - 1]) lines++;
      }
      return lines;
    };

    const linesInFan = (arr: Int32Array): number =>
      Math.min(countDistinct(arr, false), countDistinct(arr, true));

    let parted = 0;
    const { fans, edgeFan } = meta;
    for (let fi = 0; fi < fans.length; fi++) {
      const fan = fans[fi] as (typeof fans)[number];
      const lAside = linesInFan(fan.aside);
      const lTo = linesInFan(fan.to);
      const chosen = lAside < lTo ? fan.aside : fan.to;
      const lMin = Math.min(lAside, lTo);
      parted += lMin - 1;
      if (lMin <= 1) {
        const fc = ((c0[fan.from] as number) + (c1[fan.from] as number)) * 0.5;
        const fr = ((r0[fan.from] as number) + (r1[fan.from] as number)) * 0.5;
        let near = -1;
        let bestD = Number.POSITIVE_INFINITY;
        for (let i = 0; i < chosen.length; i++) {
          const v = chosen[i] as number;
          const d =
            Math.abs(((c0[v] as number) + (c1[v] as number)) * 0.5 - fc) +
            Math.abs(((r0[v] as number) + (r1[v] as number)) * 0.5 - fr);
          if (d < bestD) {
            bestD = d;
            near = v;
          }
        }
        const buf = this.fanMetBufs[fi] as Int32Array;
        buf[0] = near;
        let mi = 1;
        if (fan.to.length > chosen.length) {
          for (let i = 0; i < fan.to.length; i++) {
            const v = fan.to[i] as number;
            if (!chosen.includes(v)) buf[mi++] = v;
          }
        }
        this.fanMet[fi] = buf.subarray(0, mi);
      } else {
        this.fanMet[fi] = undefined;
      }
    }

    let down = 0;
    let countedBoxes = 0;
    const { downArr, sideArr, boxList } = this;
    for (let i = 0; i < activeEdges.length; i++) {
      const ei = activeEdges[i] as number;
      const e = m.edges[ei] as (typeof m.edges)[number];
      if (e.kind !== 0 || !e.work || m.isGroup[e.u] || m.isGroup[e.v]) continue;
      const fi = edgeFan[ei] as number;
      if (fi >= 0) {
        const met = this.fanMet[fi];
        if (met && !met.includes(e.v)) continue;
      }
      const ax = colX[col[e.u] as number] as number;
      const ay = rowY[row[e.u] as number] as number;
      const bx = colX[col[e.v] as number] as number;
      const by = rowY[row[e.v] as number] as number;
      const side = Math.abs(bx - ax);
      if (ay - by > side) {
        down++;
        continue;
      }
      const lca = e.lca;
      if (downArr[lca] === 0 && sideArr[lca] === 0) boxList[countedBoxes++] = lca;
      if (by - ay > side) downArr[lca] = (downArr[lca] as number) + 1;
      else sideArr[lca] = (sideArr[lca] as number) + 1;
    }
    for (let i = 0; i < countedBoxes; i++) {
      const box = boxList[i] as number;
      down += Math.min(downArr[box] as number, (sideArr[box] as number) + 1);
      downArr[box] = 0;
      sideArr[box] = 0;
    }

    const { reachStarts, reachTargets } = meta;
    for (let i = 0; i < reachStarts.length; i++) {
      const s = reachStarts[i] as number;
      const sr = row[s] as number;
      let topR = sr;
      const targets = reachTargets[i] as Int32Array;
      for (let j = 0; j < targets.length; j++) {
        const tr = row[targets[j] as number] as number;
        if (tr < topR) topR = tr;
      }
      if (sr > topR) down += sr - topR;
    }

    const { asksWork } = meta;
    for (let i = 0; i < asksWork.length; i++) {
      const { from, to, lines } = asksWork[i] as { from: number; to: number; lines: number };
      if ((r1[to] as number) < (r0[from] as number)) down += lines;
    }

    let unlike = 0;
    for (let i = 0; i < softTwinPairs.length; i++) {
      const tp = softTwinPairs[i] as (typeof softTwinPairs)[number];
      const ac0 = c0[tp.a] as number;
      const ar0 = r0[tp.a] as number;
      const bc0 = c0[tp.b] as number;
      const br0 = r0[tp.b] as number;
      let same = (c1[tp.a] as number) - ac0 === (c1[tp.b] as number) - bc0;
      if (same) {
        for (let j = 0; j < tp.parts.length; j++) {
          const [ka, kb] = tp.parts[j] as readonly [number, number];
          if (
            (c0[ka] as number) - ac0 !== (c0[kb] as number) - bc0 ||
            (r0[ka] as number) - ar0 !== (r0[kb] as number) - br0 ||
            (c1[ka] as number) - (c0[ka] as number) !== (c1[kb] as number) - (c0[kb] as number)
          ) {
            same = false;
            break;
          }
        }
      }
      if (!same) unlike++;
    }

    const shapeCost =
      PER_SCREEN * (over - 1) +
      PER_ROOM * room +
      PER_TRACK * tracks +
      PER_TURNED * turned +
      PER_PARTED * parted +
      PER_DOWN * down +
      PER_UNLIKE * unlike;

    return { unstacked, astray, shapeCost };
  }

  /** Line `k` of the trial is laid and costs `cost`: whether the trial can be given up. */
  over(k: number, cost: number): boolean {
    const f = this.trialFloor[k] as number;
    this.floorNow += cost - f;
    this.guess += cost - ((this.baseCost[k] as number) + f - (this.baseFloor[k] as number));
    if (this.floorNow <= this.limitHard && this.guess <= this.limitSoft) return false;
    this.cut = true;
    return true;
  }
  /** What each line costs in the base. */
  private readonly baseCost: Float64Array;

  /** Evaluates `st` on this judge, all of it, for the trial of `from`. */
  private layAll(st: GridState, from: CellJudge): CellScore | undefined {
    this.buildGeometry(st);
    const linesCost = this.runFullPass0(st, from);
    if (from.cut) return undefined;
    this.baseTotalWayCost = linesCost;
    const portCost = this.computePortCost();
    const { unstacked, astray, shapeCost } = from.told as NonNullable<typeof from.told>;
    return { unstacked, astray, cost: linesCost + portCost + shapeCost, linesCost, shapeCost, portCost };
  }

  /** Evaluates `st` from scratch and sets it as the new incremental base state. */
  setBase(st: GridState): CellScore {
    this.evalCount++;
    this.trialActive = false;
    this.buildGeometry(st);
    const linesCost = this.runFullPass0(st);
    const portCost = this.computePortCost();
    const { unstacked, astray, shapeCost } = this.computeShapeAndRules(st);

    this.hasBase = true;
    this.baseLW = this.curLW;
    this.baseLH = this.curLH;
    this.baseTotalWayCost = linesCost;
    this.baseCost.set(this.wayCost.subarray(0, this.E));
    this.baseFloorSum = this.floors(st, this.baseFloor);
    this.baseLeafCol.set(st.col);
    this.baseLeafRow.set(st.row);
    this.baseLatOwner.set(this.latOwner.subarray(0, this.curLW * this.curLH));

    return {
      unstacked,
      astray,
      cost: linesCost + portCost + shapeCost,
      linesCost,
      shapeCost,
      portCost,
    };
  }

  /**
   * Evaluates a trial mutation `st` from the current base state using incremental dirty-cascade
   * Pass-0 whenever lattice dimensions match and <= 25% of leaves moved, else runs full Pass-0.
   */
  evalTrial(st: GridState): CellScore {
    this.evalCount++;
    if (!this.hasBase) {
      const s = this.setBase(st);
      this.trialActive = false;
      return s;
    }

    const C = Math.max(1, st.cols);
    const R = Math.max(1, st.rows);
    const { leaves } = this.meta;

    let movedCount = 0;
    const fitsStride = 2 * C + 1 <= this.baseLW && 2 * R + 1 <= this.baseLH;
    if (fitsStride) {
      this.movedLeaf.fill(0);
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i] as number;
        if (st.col[l] !== this.baseLeafCol[l] || st.row[l] !== this.baseLeafRow[l]) {
          this.movedLeaf[l] = 1;
          movedCount++;
        }
      }
    }

    const useIncremental =
      fitsStride && this.E > 0 && movedCount > 0 && movedCount * 3 <= Math.max(6, leaves.length);

    if (!useIncremental) {
      // Evaluate on dedicated sibling scratch judge so a rejected full trial NEVER wipes `this` base!
      this.fullEvalCount++;
      this.trialActive = true;
      this.trialWasFull = true;
      this.scratchAlt ??= new CellJudge(this.meta);
      const score = this.told
        ? (this.scratchAlt.layAll(st, this) ?? NONE)
        : this.scratchAlt.setBase(st);
      this.relaidEdgesTotal += this.E;
      return score;
    }

    this.incEvalCount++;
    this.trialActive = true;
    this.trialWasFull = false;
    this.undoCount = 0;
    this.savedTotalWayCost = this.baseTotalWayCost;
    this.savedOrder.set(this.edgeOrder);
    this.savedRank.set(this.edgeRank);
    this.savedSpan.set(this.edgeSpan);

    const LW = this.baseLW;
    const LH = this.baseLH;
    this.buildGeometry(st, true);

    const dStamp = ++this.dirtyStamp;
    let dCount = 0;
    const markDirty = (k: number): void => {
      if (this.dirtyMark[k] === dStamp) return;
      this.dirtyMark[k] = dStamp;
      this.dirtyList[dCount++] = k;
    };

    const markEdgesAtCell = (cell: number): void => {
      for (let slot = this.hHead[cell] as number; slot >= 0; slot = this.poolNext[slot] as number) {
        markDirty(this.poolEdge[slot] as number);
      }
      for (let slot = this.vHead[cell] as number; slot >= 0; slot = this.poolNext[slot] as number) {
        markDirty(this.poolEdge[slot] as number);
      }
    };

    // 1. Seed dirty edges touching vacated/newly-occupied leaf cells
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      if (!this.movedLeaf[l]) continue;
      const oc = this.baseLeafCol[l] as number;
      const or = this.baseLeafRow[l] as number;
      const nc = st.col[l] as number;
      const nr = st.row[l] as number;
      markEdgesAtCell((2 * or + 1) * LW + (2 * oc + 1));
      markEdgesAtCell((2 * nr + 1) * LW + (2 * nc + 1));
    }
    // 2. Seed edges whose endpoints changed
    for (let k = 0; k < this.E; k++) {
      this.edgeEndpoints(st, k);
      const ux = this.eux;
      const uy = this.euy;
      const vx = this.evx;
      const vy = this.evy;
      const oldPtsBase = k * 8;
      const oldSegs = this.waySegs[k] as number;
      if (
        ux !== this.wayPts[oldPtsBase] ||
        uy !== this.wayPts[oldPtsBase + 1] ||
        vx !== this.wayPts[oldPtsBase + oldSegs * 2] ||
        vy !== this.wayPts[oldPtsBase + oldSegs * 2 + 1]
      ) {
        markDirty(k);
        this.edgeSpan[k] = Math.abs(vx - ux) + Math.abs(vy - uy);
      }
    }
    // 3. Seed edges passing through any lattice cell whose zone owner changed
    const totalLat = LW * LH;
    const { latOwner, baseLatOwner, hHead, vHead } = this;
    for (let cell = 0; cell < totalLat; cell++) {
      if (latOwner[cell] !== baseLatOwner[cell]) {
        if ((hHead[cell] as number) >= 0 || (vHead[cell] as number) >= 0) markEdgesAtCell(cell);
      }
    }

    // Re-sort edgeOrder/edgeRank if any dirty edge changed span
    const order = this.edgeOrder;
    const span = this.edgeSpan;
    let rankShifted = false;
    for (let i = 1; i < this.E; i++) {
      const key = order[i] as number;
      const ks = span[key] as number;
      let j = i - 1;
      if (
        (span[order[j] as number] as number) > ks ||
        ((span[order[j] as number] as number) === ks && (order[j] as number) > key)
      ) {
        rankShifted = true;
        while (
          j >= 0 &&
          ((span[order[j] as number] as number) > ks ||
            ((span[order[j] as number] as number) === ks && (order[j] as number) > key))
        ) {
          order[j + 1] = order[j] as number;
          j--;
        }
        order[j + 1] = key;
      }
    }
    if (rankShifted) {
      for (let r = 0; r < this.E; r++) this.edgeRank[order[r] as number] = r;
      // Only dirty perpendicular crossings (not unrelated parallel gutter mates!) of dirty edges
      for (let di = 0; di < dCount; di++) {
        const k = this.dirtyList[di] as number;
        for (
          let slot = this.edgeSlotHead[k] as number;
          slot >= 0;
          slot = this.poolEdgeNext[slot] as number
        ) {
          const cell = this.poolCell[slot] as number;
          const oppHead = this.poolVert[slot]
            ? (this.hHead[cell] as number)
            : (this.vHead[cell] as number);
          for (let s2 = oppHead; s2 >= 0; s2 = this.poolNext[s2] as number) {
            markDirty(this.poolEdge[s2] as number);
          }
        }
      }
    }

    const saveEdge = (k: number): void => {
      this.undoEdges[this.undoCount++] = k;
      const base = k * 8;
      for (let i = 0; i < 8; i++) this.savedPts[base + i] = this.wayPts[base + i] as number;
      this.savedSegs[k] = this.waySegs[k] as number;
      this.savedOutFace[k] = this.wayOutFace[k] as number;
      this.savedInFace[k] = this.wayInFace[k] as number;
      this.savedCost[k] = this.wayCost[k] as number;
    };

    const waySame = (k: number): boolean => {
      if (this.waySegs[k] !== this.savedSegs[k]) return false;
      const base = k * 8;
      const len = ((this.waySegs[k] as number) + 1) * 2;
      for (let i = 0; i < len; i++) {
        if (this.wayPts[base + i] !== this.savedPts[base + i]) return false;
      }
      return true;
    };

    const pStamp = ++this.procStamp;
    let linesCost = this.baseTotalWayCost;
    let relaid = 0;

    for (let bestR = 0; bestR < this.E; bestR++) {
      const bestK = order[bestR] as number;
      if (this.dirtyMark[bestK] !== dStamp) continue;
      this.procMark[bestK] = pStamp;
      relaid++;

      saveEdge(bestK);
      // Record old lattice cells & orientations into reusable scratch buffers (zero alloc!)
      let oldLen = 0;
      for (
        let slot = this.edgeSlotHead[bestK] as number;
        slot >= 0;
        slot = this.poolEdgeNext[slot] as number
      ) {
        if (oldLen >= this.oldCellsBuf.length) {
          const grownC = new Int32Array(this.oldCellsBuf.length * 2);
          grownC.set(this.oldCellsBuf);
          this.oldCellsBuf = grownC;
          const grownV = new Uint8Array(this.oldVertBuf.length * 2);
          grownV.set(this.oldVertBuf);
          this.oldVertBuf = grownV;
        }
        this.oldCellsBuf[oldLen] = this.poolCell[slot] as number;
        this.oldVertBuf[oldLen] = this.poolVert[slot] as number;
        oldLen++;
      }

      const oldC = this.wayCost[bestK] as number;
      this.removeEdge(bestK);
      this.layEdge(st, bestK);
      this.insertEdge(bestK);
      linesCost += (this.wayCost[bestK] as number) - oldC;
      if (this.told && this.over(bestK, this.wayCost[bestK] as number)) {
        this.relaidEdgesTotal += relaid;
        return NONE;
      }

      if (!waySame(bestK)) {
        // Cascade ONLY to strictly later edges that perpendicularly crossed old or new cells!
        for (let i = 0; i < oldLen; i++) {
          const cell = this.oldCellsBuf[i] as number;
          const oppHead = this.oldVertBuf[i]
            ? (this.hHead[cell] as number)
            : (this.vHead[cell] as number);
          for (let slot = oppHead; slot >= 0; slot = this.poolNext[slot] as number) {
            const ok = this.poolEdge[slot] as number;
            if ((this.edgeRank[ok] as number) > bestR) markDirty(ok);
          }
        }
        for (
          let slot = this.edgeSlotHead[bestK] as number;
          slot >= 0;
          slot = this.poolEdgeNext[slot] as number
        ) {
          const cell = this.poolCell[slot] as number;
          const oppHead = this.poolVert[slot]
            ? (this.hHead[cell] as number)
            : (this.vHead[cell] as number);
          for (let s2 = oppHead; s2 >= 0; s2 = this.poolNext[s2] as number) {
            const ok = this.poolEdge[s2] as number;
            if ((this.edgeRank[ok] as number) > bestR) markDirty(ok);
          }
        }
      }
    }

    this.relaidEdgesTotal += relaid;
    this.baseTotalWayCost = linesCost;
    const portCost = this.computePortCost();
    const { unstacked, astray, shapeCost } = this.told ?? this.computeShapeAndRules(st);

    return {
      unstacked,
      astray,
      cost: linesCost + portCost + shapeCost,
      linesCost,
      shapeCost,
      portCost,
    };
  }

  /** Commits the last `evalTrial(st)` as the new incremental base state. */
  commitTrial(st: GridState): CellJudge {
    if (!this.trialActive) return this;
    this.trialActive = false;
    if (this.trialWasFull) {
      // The judge that worked the trial out has it as its base from here on; this one stands in for it.
      const other = this.scratchAlt as CellJudge;
      other.scratchAlt = this;
      other.trialActive = true;
      other.trialWasFull = false;
      other.commitTrial(st);
      return other;
    }
    this.hasBase = true;
    this.baseLW = this.curLW;
    this.baseLH = this.curLH;
    this.baseLeafCol.set(st.col);
    this.baseLeafRow.set(st.row);
    this.baseLatOwner.set(this.latOwner.subarray(0, this.curLW * this.curLH));
    this.baseCost.set(this.wayCost.subarray(0, this.E));
    this.baseFloorSum = this.floors(st, this.baseFloor);
    this.undoCount = 0;
    return this;
  }

  /** Aborts the last `evalTrial` and restores the previous base state (`0 µs` on full trials!). */
  abortTrial(baseSt: GridState): void {
    if (!this.trialActive) return;
    this.trialActive = false;
    if (this.trialWasFull) {
      // `this` base was NEVER touched (scratchAlt did the work!) -> 0 µs rollback!
      void baseSt;
      return;
    }
    for (let i = this.undoCount - 1; i >= 0; i--) {
      this.removeEdge(this.undoEdges[i] as number);
    }
    for (let i = 0; i < this.undoCount; i++) {
      const k = this.undoEdges[i] as number;
      const base = k * 8;
      for (let j = 0; j < 8; j++) this.wayPts[base + j] = this.savedPts[base + j] as number;
      this.waySegs[k] = this.savedSegs[k] as number;
      this.wayOutFace[k] = this.savedOutFace[k] as number;
      this.wayInFace[k] = this.savedInFace[k] as number;
      this.wayCost[k] = this.savedCost[k] as number;
      this.insertEdge(k);
    }
    this.edgeOrder.set(this.savedOrder);
    this.edgeRank.set(this.savedRank);
    this.edgeSpan.set(this.savedSpan);
    this.baseTotalWayCost = this.savedTotalWayCost;
    this.undoCount = 0;
  }

  /** Stateless from-scratch evaluation (used for verification and independent candidate scoring). */
  evalScratch(st: GridState): CellScore {
    this.hasBase = false;
    this.trialActive = false;
    return this.setBase(st);
  }
}

/** What a trial given up is told to cost: nobody reads it. */
const NONE: CellScore = {
  unstacked: 0,
  astray: 0,
  cost: Number.POSITIVE_INFINITY,
  linesCost: 0,
  shapeCost: 0,
  portCost: 0,
};

export { isInside };
