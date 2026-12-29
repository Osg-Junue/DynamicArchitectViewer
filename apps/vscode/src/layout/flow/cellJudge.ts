/**
 * Visually-faithful fast incremental cell-space Pass-0 + trunk-sharing + port-face judge (`B1`).
 *
 * Supports three 100%-deterministic inner-loop engines via `GZ.cjMode` (or constructor `mode`):
 * - `'vanilla'`: Bit-exact W5 Pass-0 + T1 zero-alloc / `shapeLowerBound` optimizations.
 * - `'sym'` (`SymCellJudge + Cut`): Exact symmetric pair-crossing accounting (ZERO algebraic drift,
 *   exact integer crossing counters, symmetric gutter-stub T-crossings when `GZ.symCorner !== 0`),
 *   shift-invariant `(originC, originR)`, incremental `leafGrid`/`latOwner`, CSR dirty seeding,
 *   O(deg) exact `incFloors`, O(moved) `abortTrial`, AND exact-telescoping mid-routing `over()` cut!
 * - `'t4'` (`T4-FastRank`): Same shift-invariant + incremental geom + CSR + O(deg) `incFloors` +
 *   O(moved) `abortTrial` + mid-routing `over()` cut, with `0-hop` fixed `edgeRank` during trial
 *   (full sync every `GZ.t4Sync ?? 64` commits).
 */
import { type GridMeta, type GridState, isInside } from './gridState';
import { GZ } from './gz';
import { NH, NW } from './params';

export type CellJudgeMode = 'vanilla' | 'sym' | 't4';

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

/** The cells walked so far to count ways: with the tries, what the time of a chain goes by. */
export const walked = { cells: 0 };

/** Lexicographic comparator matching DAV's `byRules` then `cost`. */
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

function resolveMode(explicit?: CellJudgeMode): CellJudgeMode {
  if (explicit) return explicit;
  const m = GZ.cjMode;
  if (m === 'sym' || m === 't4' || m === 'vanilla') return m;
  return 'vanilla';
}

export class CellJudge {
  readonly mode: CellJudgeMode;
  private readonly symCorner: boolean;
  private readonly t4SyncEvery: number;
  private readonly meta: GridMeta;
  private readonly E: number;
  private readonly n: number;
  /** Calibrated fixed half-cell pixel steps for zero-drift Pass-0 routing. */
  private readonly stepPxX: number;
  private readonly stepPxY: number;

  // Compact edge & incidence tables
  private readonly lineU: Int32Array;
  private readonly lineV: Int32Array;
  private readonly lineSrc: Int32Array;
  private readonly lineDst: Int32Array;
  private readonly lineFlow: Uint8Array;
  private readonly lineWorkFlow: Uint8Array;
  private readonly lineIsWork: Uint8Array;
  private readonly lineLca: Int32Array;
  private readonly lineFan: Int32Array;
  private readonly lineLeafEnds: Uint8Array;
  private readonly parentOf: Int32Array;
  private readonly workU: Int32Array;
  private readonly workV: Int32Array;
  private readonly nWork: number;
  private readonly incStart: Int32Array;
  private readonly incList: Int32Array;
  private readonly nz: number;
  private readonly zoneBoxes: Int32Array;

  // Dynamic lattice sizing (grown only when needed)
  private capCells = 0;
  private capLat = 0;
  private leafGrid = new Int32Array(0);
  private latOwner = new Int32Array(0);
  private baseLatOwner = new Int32Array(0);
  private hHead = new Int32Array(0);
  private vHead = new Int32Array(0);
  /** Bend-corner heads for exact symmetric gutter-stub T-crossings in `'sym'` mode (`symCorner`). */
  private hcHead = new Int32Array(0);
  private vcHead = new Int32Array(0);

  // Calibrated pixel coordinate scratch (for exact `over`, `room`, `down`)
  private borderX = new Int32Array(64);
  private borderY = new Int32Array(64);
  private colX = new Float64Array(64);
  private rowY = new Float64Array(64);
  private edgeX = new Uint8Array(0);
  private edgeY = new Uint8Array(0);
  private edgeW = 0;
  private sizedC = -1;
  private sizedR = -1;
  private readonly sizedSpans: Int32Array;

  // Doubly-linked segment occupancy pool (zero-alloc insert & O(1) remove)
  // `poolVert`: 0 = H-interior, 1 = V-interior, 2 = H-corner (sym), 3 = V-corner (sym)
  private poolCap = 8192;
  private poolEdge = new Int32Array(8192);
  private poolCell = new Int32Array(8192);
  private poolVert = new Uint8Array(8192);
  private poolPrev = new Int32Array(8192);
  private poolNext = new Int32Array(8192);
  private poolFree = new Int32Array(8192);
  private poolEdgeNext = new Int32Array(8192);
  private freeTop = 0;

  // Per-edge slot list & laid way state (indexed by 0..E-1)
  private readonly edgeSlotHead: Int32Array;
  private readonly edgeOrder: Int32Array;
  private readonly edgeRank: Int32Array;
  private readonly edgeSpan: Int32Array;
  private readonly wayPts: Int32Array; // 8 ints per edge
  private readonly waySegs: Int8Array;
  private readonly wayOutFace: Int8Array;
  private readonly wayInFace: Int8Array;
  private readonly wayCost: Float64Array; // vanilla / t4: total rank-ordered cost; sym: intrinsic self-cost

  // Exact symmetric crossing counters (EXACT integers -> ZERO algebraic/FP drift!)
  private totSelfCost = 0;
  private totCrossInt = 0;
  private totCrossCorner = 0;
  private totSharedInt = 0;
  private totSharedCorner = 0;
  private savedTotSelf = 0;
  private savedTotCrossInt = 0;
  private savedTotCrossCorner = 0;
  private savedTotSharedInt = 0;
  private savedTotSharedCorner = 0;
  private readonly remEdgeCost: Float64Array;
  private reInsertedCount = 0;
  private remFloorSum = 0;

  // Port-face tracking per box (4 faces per box)
  private readonly faceIn: Int32Array;
  private readonly faceOut: Int32Array;
  private readonly faceFlowIn: Int32Array;
  private readonly faceFlowOut: Int32Array;

  // Reusable candidate evaluation scratch (hoisted zero-closure!)
  private readonly candPts = new Int32Array(8);
  private readonly bestPts = new Int32Array(8);
  private readonly zoneMark: Int32Array;
  private zoneStamp = 1;
  private readonly edgeAncMark: Int32Array;
  private ancStamp = 1;
  private readonly crossMark: Int32Array;
  private readonly crossKind: Uint8Array;
  private crossStamp = 1;

  // Hoisted layEdge scratch (avoids per-call closure allocation)
  private _leBestCost = 0;
  private _leBestSelf = 0;
  private _leBestSegs = 1;
  private _leMyRank = 0;
  private _leU = 0;
  private _leV = 0;
  private _leIsFlow = false;
  private _leSrcTrunk = 0;
  private _leDstTrunk = 0;
  private _leAncMark = 0;
  private _lastSelfCost = 0;
  private _lastCrossInt = 0;
  private _lastCrossCorner = 0;
  private _lastSharedInt = 0;
  private _lastSharedCorner = 0;
  private _leBestCrossInt = 0;
  private _leBestCrossCorner = 0;
  private _leBestSharedInt = 0;
  private _leBestSharedCorner = 0;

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
  private readonly fanKeep0: Int32Array;
  private readonly fanKeep1: Int32Array;

  // Floor & early-cut state
  private readonly baseCost: Float64Array;
  private readonly baseFloor: Float64Array;
  private readonly trialFloor: Float64Array;
  private readonly floorMark: Int32Array;
  private floorStamp = 1;
  private readonly modFloorK: Int32Array;
  private modFloorCnt = 0;
  /** 0 = not computed for trial, 1 = incremental (modFloorK), 2 = full trialFloor */
  private floorMode = 0;
  private trialFloorNeedsSync = false;
  private baseFloorSum = 0;
  private trialFloorSum = 0;

  private limitHard = Number.POSITIVE_INFINITY;
  private limitSoft = Number.POSITIVE_INFINITY;
  private guess = 0;
  private floorNow = 0;
  private cut = false;
  private told: { unstacked: number; astray: number; shapeCost: number } | undefined;

  // Incremental base state
  private hasBase = false;
  private baseC = 0;
  private baseR = 0;
  private baseLW = 0;
  private baseLH = 0;
  private originC = 0;
  private originR = 0;
  private baseOriginC = 0;
  private baseOriginR = 0;
  private readonly baseLeafCol: Int32Array;
  private readonly baseLeafRow: Int32Array;
  private readonly baseGroupSpan: Int32Array;
  private baseTotalWayCost = 0;
  private commitsSinceSync = 0;

  // Dirty-cascade & shift scratch
  private readonly dirtyMark: Int32Array;
  private dirtyStamp = 1;
  private readonly dirtyList: Int32Array;
  private readonly movedLeaf: Uint8Array;
  private readonly movedList: Int32Array;
  private readonly movedTrialCell: Int32Array;
  private readonly movedBaseCell: Int32Array;
  private movedCountLast = 0;
  private _incGroupChanged = false;
  private _zMinX = 0;
  private _zMaxX = 0;
  private _zMinY = 0;
  private _zMaxY = 0;
  private oldCellsBuf = new Int32Array(256);
  private oldVertBuf = new Uint8Array(256);
  private readonly _sampDC = new Int32Array(9);
  private readonly _sampDR = new Int32Array(9);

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
  private trialActive = false;
  private trialWasFull = false;
  private scratchAlt: CellJudge | undefined;
  private strideLW = 0;
  private strideLH = 0;

  // Current lattice dims during eval
  private curC = 0;
  private curR = 0;
  private gridCols = 0;
  private gridRows = 0;
  private curLW = 0;
  private curLH = 0;
  private curTotW = 0;
  private curTotH = 0;
  private eux = 0;
  private euy = 0;
  private evx = 0;
  private evy = 0;

  // Zero-alloc internal scratch returns for rulesOf / foresee
  private readonly _rulesOut = { unstacked: 0, astray: 0 };
  private readonly _toldOut = { unstacked: 0, astray: 0, shapeCost: 0 };

  /** Diagnostic counters. */
  evalCount = 0;
  fullEvalCount = 0;
  incEvalCount = 0;
  cutAtOnce = 0;
  cutLaying = 0;
  relaidEdgesTotal = 0;

  constructor(meta: GridMeta, explicitMode?: CellJudgeMode) {
    this.mode = resolveMode(explicitMode);
    this.symCorner = (GZ.symCorner ?? 1) !== 0;
    this.t4SyncEvery = Math.max(1, GZ.t4Sync ?? 64);
    this.meta = meta;
    this.n = meta.n;
    this.E = meta.activeEdges.length;

    const lineOf = (ei: number) => meta.m.edges[ei] as (typeof meta.m.edges)[number];
    this.lineU = Int32Array.from({ length: this.E }, (_, k) =>
      lineOf(meta.activeEdges[k] as number).u,
    );
    this.lineV = Int32Array.from({ length: this.E }, (_, k) =>
      lineOf(meta.activeEdges[k] as number).v,
    );
    this.lineSrc = Int32Array.from(
      { length: this.E },
      (_, k) => meta.edgeSrcTrunk[meta.activeEdges[k] as number] as number,
    );
    this.lineDst = Int32Array.from(
      { length: this.E },
      (_, k) => meta.edgeDstTrunk[meta.activeEdges[k] as number] as number,
    );
    this.lineFlow = Uint8Array.from({ length: this.E }, (_, k) =>
      lineOf(meta.activeEdges[k] as number).kind === 0 ? 1 : 0,
    );
    this.lineWorkFlow = Uint8Array.from({ length: this.E }, (_, k) => {
      const e = lineOf(meta.activeEdges[k] as number);
      return e.kind === 0 && e.work ? 1 : 0;
    });
    this.lineIsWork = Uint8Array.from(
      { length: this.E },
      (_, k) => meta.edgeIsWork[meta.activeEdges[k] as number] as number,
    );
    this.lineLca = Int32Array.from({ length: this.E }, (_, k) =>
      lineOf(meta.activeEdges[k] as number).lca,
    );
    this.lineFan = Int32Array.from(
      { length: this.E },
      (_, k) => meta.edgeFan[meta.activeEdges[k] as number] as number,
    );
    this.lineLeafEnds = Uint8Array.from({ length: this.E }, (_, k) => {
      const e = lineOf(meta.activeEdges[k] as number);
      return !meta.m.isGroup[e.u] && !meta.m.isGroup[e.v] ? 1 : 0;
    });
    this.parentOf = Int32Array.from(meta.m.parent);

    // Compact work-edge list for fast rulesOf
    const workIdx: number[] = [];
    for (let k = 0; k < this.E; k++) if (this.lineIsWork[k]) workIdx.push(k);
    this.workU = Int32Array.from(workIdx, (k) => this.lineU[k] as number);
    this.workV = Int32Array.from(workIdx, (k) => this.lineV[k] as number);
    this.nWork = workIdx.length;

    // CSR incident active edges per box (leaf or group)
    const incBuckets: number[][] = Array.from({ length: this.n }, () => []);
    for (let k = 0; k < this.E; k++) {
      (incBuckets[this.lineU[k] as number] as number[]).push(k);
      (incBuckets[this.lineV[k] as number] as number[]).push(k);
    }
    this.incStart = new Int32Array(this.n + 1);
    let totInc = 0;
    for (let b = 0; b < this.n; b++) {
      this.incStart[b] = totInc;
      totInc += (incBuckets[b] as number[]).length;
    }
    this.incStart[this.n] = totInc;
    this.incList = new Int32Array(totInc);
    for (let b = 0; b < this.n; b++) {
      const arr = incBuckets[b] as number[];
      const off = this.incStart[b] as number;
      for (let j = 0; j < arr.length; j++) this.incList[off + j] = arr[j] as number;
    }

    const gs = meta.groupsShallow;
    this.nz = Math.max(0, gs.length - 1);
    this.zoneBoxes = new Int32Array(this.nz);
    for (let z = 0; z < this.nz; z++) this.zoneBoxes[z] = gs[z + 1] as number;

    const hasGroups = gs.length > 1;
    this.stepPxX = (NW + (hasGroups ? 62 : 36)) * 0.5;
    this.stepPxY = (NH + (hasGroups ? 72 : 22)) * 0.5;

    this.sizedSpans = new Int32Array(4 * gs.length).fill(-1);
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
    this.remEdgeCost = new Float64Array(this.E);

    this.baseCost = new Float64Array(this.E);
    this.baseFloor = new Float64Array(this.E);
    this.trialFloor = new Float64Array(this.E);
    this.floorMark = new Int32Array(this.E);
    this.modFloorK = new Int32Array(this.E);

    this.faceIn = new Int32Array(this.n * 4);
    this.faceOut = new Int32Array(this.n * 4);
    this.faceFlowIn = new Int32Array(this.n * 4);
    this.faceFlowOut = new Int32Array(this.n * 4);

    this.zoneMark = new Int32Array(this.n);
    this.edgeAncMark = new Int32Array(this.n);
    this.crossMark = new Int32Array(this.E);
    this.crossKind = new Uint8Array(this.E);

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
    this.fanKeep0 = new Int32Array(meta.fans.length).fill(-1);
    this.fanKeep1 = new Int32Array(meta.fans.length).fill(-1);

    this.baseLeafCol = new Int32Array(this.n);
    this.baseLeafRow = new Int32Array(this.n);
    this.baseGroupSpan = new Int32Array(4 * this.nz).fill(-1);
    this.dirtyMark = new Int32Array(this.E);
    this.dirtyList = new Int32Array(this.E);
    this.movedLeaf = new Uint8Array(this.n);
    this.movedList = new Int32Array(this.n);
    this.movedTrialCell = new Int32Array(this.n);
    this.movedBaseCell = new Int32Array(this.n);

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
    const growU8 = (a: Uint8Array): Uint8Array<ArrayBuffer> => {
      const b = new Uint8Array(newCap);
      b.set(a);
      return b;
    };
    this.poolEdge = growI32(this.poolEdge);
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
    const shiftPad = this.mode === 'vanilla' ? 0 : 6;
    const needLW = 2 * (C + shiftPad) + 1;
    const needLH = 2 * (R + shiftPad) + 1;
    let LW = needLW;
    let LH = needLH;
    if (allowReuseStride && this.strideLW >= needLW && this.strideLH >= needLH) {
      LW = this.strideLW;
      LH = this.strideLH;
    } else {
      LW = needLW + 8;
      LH = needLH + 8;
      this.strideLW = LW;
      this.strideLH = LH;
    }
    const gC = this.mode === 'vanilla' ? C : (LW - 1) >> 1;
    const gR = this.mode === 'vanilla' ? R : (LH - 1) >> 1;
    const cells = gC * gR;
    if (cells > this.capCells) {
      this.capCells = Math.max(cells, this.capCells * 2, 512);
      this.leafGrid = new Int32Array(this.capCells);
    }
    const lat = LW * LH;
    if (lat > this.capLat) {
      this.capLat = Math.max(lat, this.capLat * 2, 2048);
      this.latOwner = new Int32Array(this.capLat);
      this.baseLatOwner = new Int32Array(this.capLat);
      this.hHead = new Int32Array(this.capLat).fill(-1);
      this.vHead = new Int32Array(this.capLat).fill(-1);
      if (this.mode === 'sym' && this.symCorner) {
        this.hcHead = new Int32Array(this.capLat).fill(-1);
        this.vcHead = new Int32Array(this.capLat).fill(-1);
      }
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
    this.gridCols = gC;
    this.gridRows = gR;
    this.curLW = LW;
    this.curLH = LH;
  }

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

  private addBorders(gc0: number, gc1: number, gr0: number, gr1: number): void {
    const { edgeX, edgeY, edgeW, borderX, borderY } = this;
    let l = borderX[gc0] as number;
    let r = borderX[gc1 + 1] as number;
    for (let y = gr0, at = gr0 * edgeW; y <= gr1; y++, at += edgeW) {
      const a = ++(edgeX[at + gc0] as number);
      if (a > l) l = a;
      const b = ++(edgeX[at + gc1 + 1] as number);
      if (b > r) r = b;
    }
    borderX[gc0] = l;
    borderX[gc1 + 1] = r;
    let t = borderY[gr0] as number;
    let u = borderY[gr1 + 1] as number;
    const top = gr0 * edgeW;
    const low = (gr1 + 1) * edgeW;
    for (let x = gc0; x <= gc1; x++) {
      const a = ++(edgeY[top + x] as number);
      if (a > t) t = a;
      const b = ++(edgeY[low + x] as number);
      if (b > u) u = b;
    }
    borderY[gr0] = t;
    borderY[gr1 + 1] = u;
  }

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

  private buildGeometry(st: GridState, reuseStride = false, skipSizeUp = false): void {
    const C = Math.max(1, st.cols);
    const R = Math.max(1, st.rows);
    this.ensureLattice(C, R, reuseStride);
    if (!reuseStride) {
      if (this.mode === 'vanilla') {
        this.originC = 0;
        this.originR = 0;
      } else {
        this.originC = -3;
        this.originR = -3;
      }
    }
    const { leaves, groupsShallow } = this.meta;
    const { col, row, c0, c1, r0, r1 } = st;
    const LW = this.curLW;
    const LH = this.curLH;
    const gC = this.gridCols;
    const gR = this.gridRows;
    const oC = this.originC;
    const oR = this.originR;

    this.leafGrid.fill(-1, 0, gC * gR);
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      this.leafGrid[((row[l] as number) - oR) * gC + ((col[l] as number) - oC)] = l;
    }

    this.latOwner.fill(0, 0, LW * LH);
    for (let gi = 1; gi < groupsShallow.length; gi++) {
      const g = groupsShallow[gi] as number;
      const gc0 = c0[g] as number;
      const gc1 = c1[g] as number;
      const gr0 = r0[g] as number;
      const gr1 = r1[g] as number;
      if (gc1 < gc0 || gr1 < gr0) continue;
      const x0 = 2 * (gc0 - oC) + 1;
      const x1 = 2 * (gc1 - oC) + 1;
      const y0 = 2 * (gr0 - oR) + 1;
      const y1 = 2 * (gr1 - oR) + 1;
      for (let ty = y0; ty <= y1; ty++) {
        const base = ty * LW;
        for (let tx = x0; tx <= x1; tx++) this.latOwner[base + tx] = g;
      }
    }
    if (!skipSizeUp) this.sizeUp(st);
  }

  private edgeEndpoints(st: GridState, k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const oC2 = this.originC * 2;
    const oR2 = this.originR * 2;
    const scU = (st.c0[u] as number) + (st.c1[u] as number);
    const srU = (st.r0[u] as number) + (st.r1[u] as number);
    const scV = (st.c0[v] as number) + (st.c1[v] as number);
    const srV = (st.r0[v] as number) + (st.r1[v] as number);
    this.eux = (scU | 1) + ((scU & 1) << 1) - oC2;
    this.euy = (srU | 1) + ((srU & 1) << 1) - oR2;
    this.evx = (scV | 1) + ((scV & 1) << 1) - oC2;
    this.evy = (srV | 1) + ((srV & 1) << 1) - oR2;
  }

  private edgeFloor(st: GridState, k: number): number {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const dx =
      (((st.c0[v] as number) + (st.c1[v] as number) + 1) & ~1) -
      (((st.c0[u] as number) + (st.c1[u] as number) + 1) & ~1);
    const dy =
      (((st.r0[v] as number) + (st.r1[v] as number) + 1) & ~1) -
      (((st.r0[u] as number) + (st.r1[u] as number) + 1) & ~1);
    const w = (dx < 0 ? -dx : dx) * (this.stepPxX / UNIT_PX);
    const h = (dy < 0 ? -dy : dy) * (this.stepPxY / UNIT_PX);
    const len = w + h;
    let f = (this.mode === 'sym' ? W_LEN : W_LEN - 0.05) * len;
    if (len > 3) f += W_LONG * (len - 3);
    if (this.lineFlow[k]) {
      if (dx < 0) f += W_AGAINST * w;
      if (dy < 0) f += W_AGAINST * h;
    }
    if (dx !== 0 && dy !== 0) f += W_BEND;
    return f;
  }

  private floors(st: GridState, out: Float64Array): number {
    let sum = 0;
    const { lineU, lineV, lineFlow } = this;
    const { c0, c1, r0, r1 } = st;
    const px = this.stepPxX / UNIT_PX;
    const py = this.stepPxY / UNIT_PX;
    const lenCoeff = this.mode === 'sym' ? W_LEN : W_LEN - 0.05;
    for (let k = 0; k < this.E; k++) {
      const u = lineU[k] as number;
      const v = lineV[k] as number;
      const dx =
        (((c0[v] as number) + (c1[v] as number) + 1) & ~1) -
        (((c0[u] as number) + (c1[u] as number) + 1) & ~1);
      const dy =
        (((r0[v] as number) + (r1[v] as number) + 1) & ~1) -
        (((r0[u] as number) + (r1[u] as number) + 1) & ~1);
      const w = (dx < 0 ? -dx : dx) * px;
      const h = (dy < 0 ? -dy : dy) * py;
      const len = w + h;
      let f = lenCoeff * len;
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

  /**
   * Computes `this.trialFloor` and `this.trialFloorSum`, using exact O(deg) incremental updates
   * (propagating up ancestor chains so group-endpoint edges are 100% exact!) when <= 8 leaves moved.
   */
  private computeTrialFloors(st: GridState): number {
    if (this.mode !== 'vanilla' && this.hasBase) {
      const { leaves } = this.meta;
      let mc = 0;
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i] as number;
        if (st.col[l] !== this.baseLeafCol[l] || st.row[l] !== this.baseLeafRow[l]) {
          this.movedList[mc++] = l;
          if (mc > 8) break;
        }
      }
      if (mc === 0) {
        if (this.trialFloorNeedsSync) {
          this.trialFloor.set(this.baseFloor);
          this.trialFloorNeedsSync = false;
        }
        this.modFloorCnt = 0;
        this.floorMode = 1;
        this.trialFloorSum = this.baseFloorSum;
        return this.trialFloorSum;
      }
      if (mc <= 8) {
        if (this.trialFloorNeedsSync) {
          this.trialFloor.set(this.baseFloor);
          this.trialFloorNeedsSync = false;
        }
        const fStamp = ++this.floorStamp;
        let sum = this.baseFloorSum;
        let modCnt = 0;
        const { parentOf, incStart, incList, floorMark, baseFloor, trialFloor, modFloorK } = this;
        for (let i = 0; i < mc; i++) {
          for (let box = this.movedList[i] as number; box > 0; box = parentOf[box] as number) {
            const to = incStart[box + 1] as number;
            for (let j = incStart[box] as number; j < to; j++) {
              const k = incList[j] as number;
              if (floorMark[k] === fStamp) continue;
              floorMark[k] = fStamp;
              const nf = this.edgeFloor(st, k);
              sum += nf - (baseFloor[k] as number);
              trialFloor[k] = nf;
              modFloorK[modCnt++] = k;
            }
          }
        }
        this.modFloorCnt = modCnt;
        this.floorMode = 1;
        this.trialFloorSum = sum;
        return sum;
      }
    }
    this.trialFloorSum = this.floors(st, this.trialFloor);
    this.floorMode = 2;
    return this.trialFloorSum;
  }

  private undoTrialFloors(): void {
    if (this.floorMode === 1) {
      const { modFloorK, trialFloor, baseFloor } = this;
      for (let i = 0; i < this.modFloorCnt; i++) {
        const k = modFloorK[i] as number;
        trialFloor[k] = baseFloor[k] as number;
      }
      this.modFloorCnt = 0;
      this.floorMode = 0;
    } else if (this.floorMode === 2) {
      this.trialFloorNeedsSync = true;
      this.floorMode = 0;
    }
  }

  private commitTrialFloors(st: GridState): void {
    if (this.floorMode === 1) {
      const { modFloorK, trialFloor, baseFloor } = this;
      for (let i = 0; i < this.modFloorCnt; i++) {
        const k = modFloorK[i] as number;
        baseFloor[k] = trialFloor[k] as number;
      }
      this.baseFloorSum = this.trialFloorSum;
      this.modFloorCnt = 0;
      this.floorMode = 0;
    } else if (this.floorMode === 2) {
      this.baseFloor.set(this.trialFloor);
      this.baseFloorSum = this.trialFloorSum;
      this.trialFloorNeedsSync = false;
      this.floorMode = 0;
    } else {
      this.baseFloorSum = this.floors(st, this.baseFloor);
      this.trialFloor.set(this.baseFloor);
      this.trialFloorNeedsSync = false;
    }
  }

  /** Fast exact `astray` and `unstacked` rule check (zero allocations). */
  rulesOf(st: GridState): { unstacked: number; astray: number } {
    const { alikePairs, ahead } = this.meta;
    const { c0, c1, r0, r1 } = st;
    let unstacked = 0;
    for (let i = 0; i < alikePairs.length; i++) {
      const pair = alikePairs[i] as readonly [number, number];
      const a = pair[0];
      const b = pair[1];
      if ((r1[a] as number) >= (r0[b] as number) || c0[a] !== c0[b] || c1[a] !== c1[b]) unstacked++;
    }
    let astray = 0;
    if (ahead > 0) {
      const wu = this.workU;
      const wv = this.workV;
      const nw = this.nWork;
      for (let i = 0; i < nw; i++) {
        const u = wu[i] as number;
        const v = wv[i] as number;
        if ((r0[v] as number) > (r1[u] as number)) continue;
        if (
          (c1[v] as number) < (c0[u] as number) ||
          ((c0[v] as number) <= (c1[u] as number) && (r1[v] as number) < (r0[u] as number))
        ) {
          astray++;
        }
      }
    }
    this._rulesOut.unstacked = unstacked;
    this._rulesOut.astray = astray;
    return this._rulesOut;
  }

  /** Exact lower bound on `shapeCost` (`over + room`, since all remaining shape terms are >= 0). */
  private shapeLowerBound(): number {
    const { fitW, fitH } = this.meta;
    const wide = this.curTotW / fitW;
    const tall = this.curTotH / fitH;
    const over = Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - WIDE) : wide);
    const room = (this.curTotW * this.curTotH) / (fitW * fitH);
    return PER_SCREEN * (over - 1) + PER_ROOM * room;
  }

  private computeShapeAndRules(
    st: GridState,
    rules?: { unstacked: number; astray: number },
  ): { unstacked: number; astray: number; shapeCost: number } {
    const { meta, colX, rowY } = this;
    const { m, leaves, softTwinPairs, fitW, fitH } = meta;
    const { col, row, c0, c1, r0, r1 } = st;
    const rObj = rules ?? this.rulesOf(st);

    const wide = this.curTotW / fitW;
    const tall = this.curTotH / fitH;
    const over = Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - WIDE) : wide);
    const room = (this.curTotW * this.curTotH) / (fitW * fitH);

    const stamp = ++this.shapeStamp;
    let tracks = 0;
    const colSeen = this.colSeen;
    const rowSeen = this.rowSeen;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      if (m.isGroup[l] || m.phantom[l]) continue;
      const c = col[l] as number;
      const r = row[l] as number;
      if (colSeen[c] !== stamp) {
        colSeen[c] = stamp;
        tracks++;
      }
      if (rowSeen[r] !== stamp) {
        rowSeen[r] = stamp;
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

    const vals = this.fanVals;
    const countDistinct = (arr: Int32Array, vertical: boolean): number => {
      const len = arr.length;
      if (len <= 1) return 1;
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

    let parted = 0;
    const { fans } = meta;
    for (let fi = 0; fi < fans.length; fi++) {
      const fan = fans[fi] as (typeof fans)[number];
      const lAside = Math.min(countDistinct(fan.aside, false), countDistinct(fan.aside, true));
      const lTo = Math.min(countDistinct(fan.to, false), countDistinct(fan.to, true));
      const chosen = lAside < lTo ? fan.aside : fan.to;
      const lMin = lAside < lTo ? lAside : lTo;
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
        this.fanKeep0[fi] = near;
        let extra = -1;
        if (fan.to.length > chosen.length) {
          for (let i = 0; i < fan.to.length; i++) {
            const v = fan.to[i] as number;
            let inC = false;
            for (let j = 0; j < chosen.length; j++) {
              if (chosen[j] === v) {
                inC = true;
                break;
              }
            }
            if (!inC) {
              extra = v;
              break;
            }
          }
        }
        this.fanKeep1[fi] = extra;
      } else {
        this.fanKeep0[fi] = -2;
        this.fanKeep1[fi] = -2;
      }
    }

    let down = 0;
    let countedBoxes = 0;
    const {
      downArr,
      sideArr,
      boxList,
      lineU,
      lineV,
      lineWorkFlow,
      lineLeafEnds,
      lineLca,
      lineFan,
      fanKeep0,
      fanKeep1,
    } = this;
    for (let k = 0; k < this.E; k++) {
      if (!lineWorkFlow[k] || !lineLeafEnds[k]) continue;
      const u = lineU[k] as number;
      const v = lineV[k] as number;
      const fi = lineFan[k] as number;
      if (fi >= 0) {
        const k0 = fanKeep0[fi] as number;
        if (k0 >= -1 && v !== k0 && v !== (fanKeep1[fi] as number)) continue;
      }
      const ax = colX[col[u] as number] as number;
      const ay = rowY[row[u] as number] as number;
      const bx = colX[col[v] as number] as number;
      const by = rowY[row[v] as number] as number;
      const side = Math.abs(bx - ax);
      if (ay - by > side) {
        down++;
        continue;
      }
      const lca = lineLca[k] as number;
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
      const aw = asksWork[i] as { from: number; to: number; lines: number };
      if ((r1[aw.to] as number) < (r0[aw.from] as number)) down += aw.lines;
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
          const pair = tp.parts[j] as readonly [number, number];
          const ka = pair[0];
          const kb = pair[1];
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

    this._toldOut.unstacked = rObj.unstacked;
    this._toldOut.astray = rObj.astray;
    this._toldOut.shapeCost =
      PER_SCREEN * (over - 1) +
      PER_ROOM * room +
      PER_TRACK * tracks +
      PER_TURNED * turned +
      PER_PARTED * parted +
      PER_DOWN * down +
      PER_UNLIKE * unlike;
    return this._toldOut;
  }

  /** The rules and the shape of `st`, told before a line of it is laid. */
  foresee(
    st: GridState,
    rules: { unstacked: number; astray: number },
  ): { unstacked: number; astray: number; shapeCost: number } {
    this.sizeUp(st);
    this.computeTrialFloors(st);
    return this.computeShapeAndRules(st, rules);
  }

  /**
   * Combined fast SA entry: `rulesOf` -> `sizeUp` -> `computeTrialFloors` -> `shapeLowerBound`
   * early cut BEFORE `computeShapeAndRules` -> `weigh`. Zero allocation when cut!
   */
  weighSA(
    st: GridState,
    curE: number,
    worse: number,
    wAstray: number,
    basePort: number,
    margin: number,
  ): CellScore | undefined {
    const rules = this.rulesOf(st);
    this.sizeUp(st);
    const floor = this.computeTrialFloors(st);
    const guess = this.baseTotalWayCost + floor - this.baseFloorSum + basePort;

    const shLB = this.shapeLowerBound();
    const maxLim = curE + worse - wAstray * rules.astray - 100 * rules.unstacked - shLB;
    if (floor > maxLim + 1e-6 || guess > maxLim + margin) {
      this.cutAtOnce++;
      this.undoTrialFloors();
      return undefined;
    }

    const told = this.computeShapeAndRules(st, rules);
    const lim = curE + worse - wAstray * told.astray - 100 * told.unstacked - told.shapeCost;
    return this.weighPrepared(st, told, lim, floor, guess, margin);
  }

  /**
   * Combined fast steepest-descent entry (for `bestMoveForPart`): rule check -> `sizeUp` ->
   * `computeTrialFloors` -> `shapeLowerBound` early cut BEFORE `computeShapeAndRules` -> `weigh`.
   */
  weighPart(
    st: GridState,
    bestUnstacked: number,
    bestAstray: number,
    bestCost: number,
    allowSoftAstray: boolean,
    gainEps: number,
    basePort: number,
    margin: number,
  ): CellScore | undefined {
    const rules = this.rulesOf(st);
    if (
      !allowSoftAstray &&
      (rules.unstacked > bestUnstacked ||
        (rules.unstacked === bestUnstacked && rules.astray > bestAstray))
    ) {
      return undefined;
    }
    this.sizeUp(st);
    const floor = this.computeTrialFloors(st);
    const guess = this.baseTotalWayCost + floor - this.baseFloorSum + basePort;

    let maxLim = Number.POSITIVE_INFINITY;
    if (allowSoftAstray) {
      const bestE = bestCost + 12 * bestAstray + 100 * bestUnstacked;
      maxLim =
        bestE - gainEps - 12 * rules.astray - 100 * rules.unstacked - this.shapeLowerBound();
    } else if (rules.unstacked === bestUnstacked && rules.astray === bestAstray) {
      maxLim = bestCost - gainEps - this.shapeLowerBound();
    }
    if (floor > maxLim + 1e-6 || guess > maxLim + margin) {
      this.cutAtOnce++;
      this.undoTrialFloors();
      return undefined;
    }

    const told = this.computeShapeAndRules(st, rules);
    let lim = Number.POSITIVE_INFINITY;
    if (allowSoftAstray) {
      const bestE = bestCost + 12 * bestAstray + 100 * bestUnstacked;
      lim = bestE - gainEps - 12 * told.astray - 100 * told.unstacked - told.shapeCost;
    } else if (told.unstacked === bestUnstacked && told.astray === bestAstray) {
      lim = bestCost - gainEps - told.shapeCost;
    }
    return this.weighPrepared(st, told, lim, floor, guess, margin);
  }

  /**
   * As `evalTrial`, for a trial that is not to be the base: `undefined` as soon as its lines and ports
   * cannot come under `limit`, or, with a `margin`, are foretold to stay over it by more than that.
   */
  weigh(
    st: GridState,
    told: { unstacked: number; astray: number; shapeCost: number },
    limit: number,
    basePort: number,
    margin: number,
  ): CellScore | undefined {
    const floor = this.trialFloorSum;
    const guess = this.baseTotalWayCost + floor - this.baseFloorSum + basePort;
    return this.weighPrepared(st, told, limit, floor, guess, margin);
  }

  private weighPrepared(
    st: GridState,
    told: { unstacked: number; astray: number; shapeCost: number },
    limit: number,
    floor: number,
    guess: number,
    margin: number,
  ): CellScore | undefined {
    const hard = limit + 1e-6;
    const soft = limit + margin;
    if (floor > hard || guess > soft) {
      this.cutAtOnce++;
      this.undoTrialFloors();
      return undefined;
    }
    this.limitHard = hard;
    this.limitSoft = soft;
    this.guess = guess;
    this.floorNow = floor;
    this.told = told;
    this.cut = false;
    const sc = this.evalTrial(st);
    this.told = undefined;
    this.limitHard = this.limitSoft = Number.POSITIVE_INFINITY;
    if (this.cut) {
      this.cutLaying++;
      return undefined;
    }
    return sc;
  }

  // =========================================================================
  // Rank-ordered (`vanilla` / `t4`) edge insertion & removal
  // =========================================================================

  private insertEdgeRank(k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const wf = this.lineWorkFlow[k] as number;
    const segs = this.waySegs[k] as number;
    const base = k * 8;
    const LW = this.curLW;

    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) + 1;
      if (wf) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) + 1;
    }
    if (inf >= 0) {
      const idx = v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) + 1;
      if (wf) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) + 1;
    }

    const { wayPts, hHead, vHead } = this;
    let head = -1;
    for (let s = 0; s < segs; s++) {
      const x1 = wayPts[base + s * 2] as number;
      const y1 = wayPts[base + s * 2 + 1] as number;
      const x2 = wayPts[base + (s + 1) * 2] as number;
      const y2 = wayPts[base + (s + 1) * 2 + 1] as number;
      if (y1 === y2) {
        const dist = x2 > x1 ? x2 - x1 : x1 - x2;
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = x2 > x1 ? 1 : -1;
        const rowOff = y1 * LW;
        const { poolEdge, poolCell, poolVert, poolPrev, poolNext, poolEdgeNext, poolFree } = this;
        for (let step = 1; step < dist; step++) {
          const cell = rowOff + x1 + dir * step;
          const slot = poolFree[--this.freeTop] as number;
          poolEdge[slot] = k;
          poolCell[slot] = cell;
          poolVert[slot] = 0;
          const oldHead = hHead[cell] as number;
          poolPrev[slot] = -1;
          poolNext[slot] = oldHead;
          if (oldHead >= 0) poolPrev[oldHead] = slot;
          hHead[cell] = slot;
          poolEdgeNext[slot] = head;
          head = slot;
        }
      } else {
        const dist = y2 > y1 ? y2 - y1 : y1 - y2;
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = y2 > y1 ? 1 : -1;
        const { poolEdge, poolCell, poolVert, poolPrev, poolNext, poolEdgeNext, poolFree } = this;
        for (let step = 1; step < dist; step++) {
          const cell = (y1 + dir * step) * LW + x1;
          const slot = poolFree[--this.freeTop] as number;
          poolEdge[slot] = k;
          poolCell[slot] = cell;
          poolVert[slot] = 1;
          const oldHead = vHead[cell] as number;
          poolPrev[slot] = -1;
          poolNext[slot] = oldHead;
          if (oldHead >= 0) poolPrev[oldHead] = slot;
          vHead[cell] = slot;
          poolEdgeNext[slot] = head;
          head = slot;
        }
      }
    }
    this.edgeSlotHead[k] = head;
  }

  private removeEdgeRank(k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const wf = this.lineWorkFlow[k] as number;
    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) - 1;
      if (wf) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) - 1;
    }
    if (inf >= 0) {
      const idx = v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) - 1;
      if (wf) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) - 1;
    }

    const { poolEdgeNext, poolCell, poolPrev, poolNext, poolVert, hHead, vHead, poolFree } = this;
    for (let slot = this.edgeSlotHead[k] as number; slot >= 0; ) {
      const nextEdgeSlot = poolEdgeNext[slot] as number;
      const cell = poolCell[slot] as number;
      const prev = poolPrev[slot] as number;
      const next = poolNext[slot] as number;
      if (poolVert[slot]) {
        if (prev >= 0) poolNext[prev] = next;
        else vHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      } else {
        if (prev >= 0) poolNext[prev] = next;
        else hHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      }
      poolFree[this.freeTop++] = slot;
      slot = nextEdgeSlot;
    }
    this.edgeSlotHead[k] = -1;
  }

  // =========================================================================
  // Exact symmetric (`sym`) edge insertion & removal (EXACT algebraic inverse!)
  // =========================================================================

  /** Current exact symmetric lines cost (`totSelfCost + W_CROSS * ... + W_SHARED_CROSS * ...`). */
  private symLinesCostNow(): number {
    return (
      this.totSelfCost +
      W_CROSS * (this.totCrossInt + CORNER * this.totCrossCorner) +
      W_SHARED_CROSS * (this.totSharedInt + CORNER * this.totSharedCorner)
    );
  }

  /**
   * Fast symmetric edge insertion using precomputed crossing deltas from `layEdge` (or zeros when
   * restoring on `abortTrial`, where saved global totals are restored directly). ZERO crossing scans!
   */
  private insertEdgeSymFast(
    k: number,
    dCrossInt: number,
    dCrossCorner: number,
    dSharedInt: number,
    dSharedCorner: number,
    updateTotals: boolean,
  ): number {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const wf = this.lineWorkFlow[k] as number;
    const segs = this.waySegs[k] as number;
    const base = k * 8;
    const LW = this.curLW;
    const useCorner = this.symCorner;

    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) + 1;
      if (wf) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) + 1;
    }
    if (inf >= 0) {
      const idx = v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) + 1;
      if (wf) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) + 1;
    }

    const { wayPts, hHead, vHead, hcHead, vcHead } = this;
    let head = -1;

    for (let s = 0; s < segs; s++) {
      const x1 = wayPts[base + s * 2] as number;
      const y1 = wayPts[base + s * 2 + 1] as number;
      const x2 = wayPts[base + (s + 1) * 2] as number;
      const y2 = wayPts[base + (s + 1) * 2 + 1] as number;
      if (x1 === x2 && y1 === y2) continue;

      if (useCorner && s > 0) {
        while (this.freeTop < 1) this.growPool();
        const cornerCell = y1 * LW + x1;
        const isH = y1 === y2;
        const { poolEdge, poolCell, poolVert, poolPrev, poolNext, poolEdgeNext, poolFree } = this;
        const slot = poolFree[--this.freeTop] as number;
        poolEdge[slot] = k;
        poolCell[slot] = cornerCell;
        poolVert[slot] = isH ? 2 : 3;
        const cHead = isH ? hcHead : vcHead;
        const oldHead = cHead[cornerCell] as number;
        poolPrev[slot] = -1;
        poolNext[slot] = oldHead;
        if (oldHead >= 0) poolPrev[oldHead] = slot;
        cHead[cornerCell] = slot;
        poolEdgeNext[slot] = head;
        head = slot;
      }

      if (y1 === y2) {
        const dist = x2 > x1 ? x2 - x1 : x1 - x2;
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = x2 > x1 ? 1 : -1;
        const rowOff = y1 * LW;
        const { poolEdge, poolCell, poolVert, poolPrev, poolNext, poolEdgeNext, poolFree } = this;
        for (let step = 1; step < dist; step++) {
          const cell = rowOff + x1 + dir * step;
          const slot = poolFree[--this.freeTop] as number;
          poolEdge[slot] = k;
          poolCell[slot] = cell;
          poolVert[slot] = 0;
          const oldHead = hHead[cell] as number;
          poolPrev[slot] = -1;
          poolNext[slot] = oldHead;
          if (oldHead >= 0) poolPrev[oldHead] = slot;
          hHead[cell] = slot;
          poolEdgeNext[slot] = head;
          head = slot;
        }
      } else {
        const dist = y2 > y1 ? y2 - y1 : y1 - y2;
        if (dist <= 1) continue;
        while (this.freeTop < dist) this.growPool();
        const dir = y2 > y1 ? 1 : -1;
        const { poolEdge, poolCell, poolVert, poolPrev, poolNext, poolEdgeNext, poolFree } = this;
        for (let step = 1; step < dist; step++) {
          const cell = (y1 + dir * step) * LW + x1;
          const slot = poolFree[--this.freeTop] as number;
          poolEdge[slot] = k;
          poolCell[slot] = cell;
          poolVert[slot] = 1;
          const oldHead = vHead[cell] as number;
          poolPrev[slot] = -1;
          poolNext[slot] = oldHead;
          if (oldHead >= 0) poolPrev[oldHead] = slot;
          vHead[cell] = slot;
          poolEdgeNext[slot] = head;
          head = slot;
        }
      }
    }
    this.edgeSlotHead[k] = head;
    if (!updateTotals) return 0;
    const self = this.wayCost[k] as number;
    this.totSelfCost += self;
    this.totCrossInt += dCrossInt;
    this.totCrossCorner += dCrossCorner;
    this.totSharedInt += dSharedInt;
    this.totSharedCorner += dSharedCorner;
    return (
      self +
      W_CROSS * (dCrossInt + CORNER * dCrossCorner) +
      W_SHARED_CROSS * (dSharedInt + CORNER * dSharedCorner)
    );
  }

  /** Fast unlink-only removal for `abortTrial` in `'sym'` mode (ZERO crossing scans!). */
  private removeEdgeSymNoCount(k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const wf = this.lineWorkFlow[k] as number;
    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) - 1;
      if (wf) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) - 1;
    }
    if (inf >= 0) {
      const idx = v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) - 1;
      if (wf) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) - 1;
    }

    const { poolEdgeNext, poolCell, poolPrev, poolNext, poolVert, hHead, vHead, hcHead, vcHead, poolFree } =
      this;
    for (let slot = this.edgeSlotHead[k] as number; slot >= 0; ) {
      const nextEdgeSlot = poolEdgeNext[slot] as number;
      const cell = poolCell[slot] as number;
      const prev = poolPrev[slot] as number;
      const next = poolNext[slot] as number;
      const kind = poolVert[slot] as number;
      if (kind === 0) {
        if (prev >= 0) poolNext[prev] = next;
        else hHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      } else if (kind === 1) {
        if (prev >= 0) poolNext[prev] = next;
        else vHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      } else if (kind === 2) {
        if (prev >= 0) poolNext[prev] = next;
        else hcHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      } else {
        if (prev >= 0) poolNext[prev] = next;
        else vcHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
      }
      poolFree[this.freeTop++] = slot;
      slot = nextEdgeSlot;
    }
    this.edgeSlotHead[k] = -1;
  }

  /** Exact algebraic inverse of `insertEdgeSym(k)`: unlinks `k` and returns the exact lines cost removed. */
  private removeEdgeSym(k: number): number {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    const wf = this.lineWorkFlow[k] as number;
    const srcT = this.lineSrc[k] as number;
    const dstT = this.lineDst[k] as number;
    const useCorner = this.symCorner;
    const of = this.wayOutFace[k] as number;
    const inf = this.wayInFace[k] as number;
    if (of >= 0) {
      const idx = u * 4 + of;
      this.faceOut[idx] = (this.faceOut[idx] as number) - 1;
      if (wf) this.faceFlowOut[idx] = (this.faceFlowOut[idx] as number) - 1;
    }
    if (inf >= 0) {
      const idx = v * 4 + inf;
      this.faceIn[idx] = (this.faceIn[idx] as number) - 1;
      if (wf) this.faceFlowIn[idx] = (this.faceFlowIn[idx] as number) - 1;
    }

    const {
      poolEdgeNext,
      poolEdge,
      poolCell,
      poolPrev,
      poolNext,
      poolVert,
      hHead,
      vHead,
      hcHead,
      vcHead,
      poolFree,
      lineU,
      lineV,
      lineSrc,
      lineDst,
      crossMark,
      crossKind,
    } = this;
    const cStamp = ++this.crossStamp;
    let dCrossInt = 0;
    let dCrossCorner = 0;
    let dSharedInt = 0;
    let dSharedCorner = 0;

    for (let slot = this.edgeSlotHead[k] as number; slot >= 0; ) {
      const nextEdgeSlot = poolEdgeNext[slot] as number;
      const cell = poolCell[slot] as number;
      const prev = poolPrev[slot] as number;
      const next = poolNext[slot] as number;
      const kind = poolVert[slot] as number;

      // Unlink first
      if (kind === 0) {
        if (prev >= 0) poolNext[prev] = next;
        else hHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
        const vh = vHead[cell] as number;
        if (vh >= 0) {
          for (let sl = vh; sl >= 0; sl = poolNext[sl] as number) {
            const ok = poolEdge[sl] as number;
            if (ok === k || crossMark[ok] === cStamp) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            crossMark[ok] = cStamp;
            crossKind[ok] = 1;
            if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
              dSharedInt++;
            } else {
              dCrossInt++;
            }
          }
        }
        if (useCorner) {
          const hch = hcHead[cell] as number;
          if (hch >= 0) {
            for (let sl = hch; sl >= 0; sl = poolNext[sl] as number) {
              const ok = poolEdge[sl] as number;
              if (ok === k) continue;
              if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
              const shared =
                lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
              if (crossMark[ok] !== cStamp) {
                crossMark[ok] = cStamp;
                crossKind[ok] = 2;
                if (shared) dSharedCorner++;
                else dCrossCorner++;
              } else if (crossKind[ok] === 1) {
                crossKind[ok] = 2;
                if (shared) {
                  dSharedInt--;
                  dSharedCorner++;
                } else {
                  dCrossInt--;
                  dCrossCorner++;
                }
              }
            }
          }
        }
      } else if (kind === 1) {
        if (prev >= 0) poolNext[prev] = next;
        else vHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
        const hh = hHead[cell] as number;
        if (hh >= 0) {
          for (let sl = hh; sl >= 0; sl = poolNext[sl] as number) {
            const ok = poolEdge[sl] as number;
            if (ok === k || crossMark[ok] === cStamp) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            crossMark[ok] = cStamp;
            crossKind[ok] = 1;
            if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
              dSharedInt++;
            } else {
              dCrossInt++;
            }
          }
        }
        if (useCorner) {
          const vch = vcHead[cell] as number;
          if (vch >= 0) {
            for (let sl = vch; sl >= 0; sl = poolNext[sl] as number) {
              const ok = poolEdge[sl] as number;
              if (ok === k) continue;
              if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
              const shared =
                lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
              if (crossMark[ok] !== cStamp) {
                crossMark[ok] = cStamp;
                crossKind[ok] = 2;
                if (shared) dSharedCorner++;
                else dCrossCorner++;
              } else if (crossKind[ok] === 1) {
                crossKind[ok] = 2;
                if (shared) {
                  dSharedInt--;
                  dSharedCorner++;
                } else {
                  dCrossInt--;
                  dCrossCorner++;
                }
              }
            }
          }
        }
      } else if (kind === 2) {
        if (prev >= 0) poolNext[prev] = next;
        else hcHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
        const hh = hHead[cell] as number;
        if (hh >= 0) {
          for (let sl = hh; sl >= 0; sl = poolNext[sl] as number) {
            const ok = poolEdge[sl] as number;
            if (ok === k) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            const shared =
              lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
            if (crossMark[ok] !== cStamp) {
              crossMark[ok] = cStamp;
              crossKind[ok] = 2;
              if (shared) dSharedCorner++;
              else dCrossCorner++;
            } else if (crossKind[ok] === 1) {
              crossKind[ok] = 2;
              if (shared) {
                dSharedInt--;
                dSharedCorner++;
              } else {
                dCrossInt--;
                dCrossCorner++;
              }
            }
          }
        }
      } else {
        if (prev >= 0) poolNext[prev] = next;
        else vcHead[cell] = next;
        if (next >= 0) poolPrev[next] = prev;
        const vh = vHead[cell] as number;
        if (vh >= 0) {
          for (let sl = vh; sl >= 0; sl = poolNext[sl] as number) {
            const ok = poolEdge[sl] as number;
            if (ok === k) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            const shared =
              lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
            if (crossMark[ok] !== cStamp) {
              crossMark[ok] = cStamp;
              crossKind[ok] = 2;
              if (shared) dSharedCorner++;
              else dCrossCorner++;
            } else if (crossKind[ok] === 1) {
              crossKind[ok] = 2;
              if (shared) {
                dSharedInt--;
                dSharedCorner++;
              } else {
                dCrossInt--;
                dCrossCorner++;
              }
            }
          }
        }
      }
      poolFree[this.freeTop++] = slot;
      slot = nextEdgeSlot;
    }
    this.edgeSlotHead[k] = -1;
    const self = this.wayCost[k] as number;
    this.totSelfCost -= self;
    this.totCrossInt -= dCrossInt;
    this.totCrossCorner -= dCrossCorner;
    this.totSharedInt -= dSharedInt;
    this.totSharedCorner -= dSharedCorner;
    return (
      self +
      W_CROSS * (dCrossInt + CORNER * dCrossCorner) +
      W_SHARED_CROSS * (dSharedInt + CORNER * dSharedCorner)
    );
  }

  // =========================================================================
  // Candidate scoring & edge laying (hoisted zero-closure!)
  // =========================================================================

  private scoreCandidateRank(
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
    const gC = this.gridCols;
    const {
      leafGrid,
      latOwner,
      hHead,
      vHead,
      stepPxX,
      stepPxY,
      lineU,
      lineV,
      lineSrc,
      lineDst,
      parentOf,
      edgeRank,
      crossMark,
      poolEdge,
      poolNext,
      edgeAncMark,
      zoneMark,
    } = this;

    const bends = segs - 1;
    const winds = bends > 2 ? bends - 2 : 0;
    const baseBendCost = W_BEND * (bends + winds);
    if (baseBendCost >= cutoff) return 1e9;
    let lenAll = 0;
    let backAll = 0;
    let cells = segs;
    for (let s = 0; s < segs; s++) {
      const dx = (pts[s * 2 + 2] as number) - (pts[s * 2] as number);
      const dy = (pts[s * 2 + 3] as number) - (pts[s * 2 + 1] as number);
      if (dy === 0) {
        const adx = dx < 0 ? -dx : dx;
        cells += adx;
        const by = adx * stepPxX;
        lenAll += by;
        if (dx < 0) backAll += by;
      } else {
        const ady = dy < 0 ? -dy : dy;
        cells += ady;
        const by = ady * stepPxY;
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
    walked.cells += cells;

    const maxCredit = 0.05 * wayUnits;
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

      if (s > 0) {
        const cornerCell = y1 * LW + x1;
        if ((x1 & 1) === 1 && (y1 & 1) === 1) {
          const lf = leafGrid[(y1 >> 1) * gC + (x1 >> 1)] as number;
          if (lf >= 0 && lf !== u && lf !== v) {
            nodeHits++;
            if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
          }
        }
        const og = latOwner[cornerCell] as number;
        if (og > 0 && edgeAncMark[og] !== ancMark) {
          let topZ = og;
          let p = parentOf[topZ] as number;
          while (p > 0 && edgeAncMark[p] !== ancMark) {
            topZ = p;
            p = parentOf[topZ] as number;
          }
          if (zoneMark[topZ] !== zStamp) {
            zoneMark[topZ] = zStamp;
            zones++;
          }
        }
        const sameAxisHead =
          y1 === y2 ? (hHead[cornerCell] as number) : (vHead[cornerCell] as number);
        if (sameAxisHead >= 0) {
          for (let slot = sameAxisHead; slot >= 0; slot = poolNext[slot] as number) {
            const ok = poolEdge[slot] as number;
            if ((edgeRank[ok] as number) >= myRank || crossMark[ok] === cStamp) continue;
            if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
              continue;
            }
            crossMark[ok] = cStamp;
            if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
              sharedCross += CORNER;
            } else {
              crossings += CORNER;
            }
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
        const cellROff = (y1 >> 1) * gC;

        for (let step = 1; step < dist; step++) {
          const tx = x1 + dir * step;
          const cell = rowOff + tx;
          if (oddRow && (tx & 1) === 1) {
            const lf = leafGrid[cellROff + (tx >> 1)] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }
          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (zoneMark[topZ] !== zStamp) {
              zoneMark[topZ] = zStamp;
              zones++;
            }
          }
          const vh = vHead[cell] as number;
          if (vh >= 0) {
            for (let slot = vh; slot >= 0; slot = poolNext[slot] as number) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank || crossMark[ok] === cStamp) continue;
              if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                continue;
              }
              crossMark[ok] = cStamp;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
                sharedCross++;
              } else {
                crossings++;
              }
            }
          }
          if (trunkCredit < maxCredit) {
            const hh = hHead[cell] as number;
            if (hh >= 0) {
              for (let slot = hh; slot >= 0; slot = poolNext[slot] as number) {
                const ok = poolEdge[slot] as number;
                if ((edgeRank[ok] as number) >= myRank) continue;
                if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                  trunkCredit += W_TRUNK_CREDIT;
                  break;
                }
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
            const lf = leafGrid[(ty >> 1) * gC + cellC] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (baseBendCost + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }
          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (zoneMark[topZ] !== zStamp) {
              zoneMark[topZ] = zStamp;
              zones++;
            }
          }
          const hh = hHead[cell] as number;
          if (hh >= 0) {
            for (let slot = hh; slot >= 0; slot = poolNext[slot] as number) {
              const ok = poolEdge[slot] as number;
              if ((edgeRank[ok] as number) >= myRank || crossMark[ok] === cStamp) continue;
              if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                continue;
              }
              crossMark[ok] = cStamp;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
                sharedCross++;
              } else {
                crossings++;
              }
            }
          }
          if (trunkCredit < maxCredit) {
            const vh = vHead[cell] as number;
            if (vh >= 0) {
              for (let slot = vh; slot >= 0; slot = poolNext[slot] as number) {
                const ok = poolEdge[slot] as number;
                if ((edgeRank[ok] as number) >= myRank) continue;
                if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                  trunkCredit += W_TRUNK_CREDIT;
                  break;
                }
              }
            }
          }
        }
      }
      const pen =
        W_CROSS * crossings +
        W_SHARED_CROSS * sharedCross +
        W_ZONE * zones +
        W_NODE_HIT * nodeHits;
      if (baseBendCost + pen + 0.05 * (pxLen / UNIT_PX) >= cutoff || sure + pen >= cutoff) {
        return 1e9;
      }
    }

    const lenUnits = pxLen / UNIT_PX;
    const longUnits = lenUnits > 3 ? lenUnits - 3 : 0;
    const againstUnits = pxAgainst / UNIT_PX;
    const cappedCredit = trunkCredit < 0.05 * lenUnits ? trunkCredit : 0.05 * lenUnits;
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

  private scoreCandidateSym(
    segs: number,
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
    const gC = this.gridCols;
    const useCorner = this.symCorner;
    const {
      leafGrid,
      latOwner,
      hHead,
      vHead,
      hcHead,
      vcHead,
      stepPxX,
      stepPxY,
      lineU,
      lineV,
      lineSrc,
      lineDst,
      parentOf,
      crossMark,
      crossKind,
      poolEdge,
      poolNext,
      edgeAncMark,
      zoneMark,
    } = this;

    const bends = segs - 1;
    const winds = bends > 2 ? bends - 2 : 0;
    const baseBendCost = W_BEND * (bends + winds);
    if (baseBendCost >= cutoff) return 1e9;
    let lenAll = 0;
    let backAll = 0;
    let cells = segs;
    for (let s = 0; s < segs; s++) {
      const dx = (pts[s * 2 + 2] as number) - (pts[s * 2] as number);
      const dy = (pts[s * 2 + 3] as number) - (pts[s * 2 + 1] as number);
      if (dy === 0) {
        const adx = dx < 0 ? -dx : dx;
        cells += adx;
        const by = adx * stepPxX;
        lenAll += by;
        if (dx < 0) backAll += by;
      } else {
        const ady = dy < 0 ? -dy : dy;
        cells += ady;
        const by = ady * stepPxY;
        lenAll += by;
        if (dy < 0) backAll += by;
      }
    }
    const wayUnits = lenAll / UNIT_PX;
    const sure =
      baseBendCost +
      W_LEN * wayUnits +
      (wayUnits > 3 ? W_LONG * (wayUnits - 3) : 0) +
      (isWork ? W_AGAINST * (backAll / UNIT_PX) : 0) -
      1e-9;
    if (sure >= cutoff) return 1e9;

    const zStamp = ++this.zoneStamp;
    const cStamp = ++this.crossStamp;
    walked.cells += cells;

    let zones = 0;
    let nodeHits = 0;
    let crossInt = 0;
    let crossCorner = 0;
    let sharedInt = 0;
    let sharedCorner = 0;
    let lastOg = 0;

    for (let s = 0; s < segs; s++) {
      const x1 = pts[s * 2] as number;
      const y1 = pts[s * 2 + 1] as number;
      const x2 = pts[(s + 1) * 2] as number;
      const y2 = pts[(s + 1) * 2 + 1] as number;
      if (x1 === x2 && y1 === y2) continue;

      if (s > 0) {
        const cornerCell = y1 * LW + x1;
        if ((x1 & 1) === 1 && (y1 & 1) === 1) {
          const lf = leafGrid[(y1 >> 1) * gC + (x1 >> 1)] as number;
          if (lf >= 0 && lf !== u && lf !== v) {
            nodeHits++;
            if (sure + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
          }
        }
        const og = latOwner[cornerCell] as number;
        if (og > 0 && edgeAncMark[og] !== ancMark) {
          let topZ = og;
          let p = parentOf[topZ] as number;
          while (p > 0 && edgeAncMark[p] !== ancMark) {
            topZ = p;
            p = parentOf[topZ] as number;
          }
          if (zoneMark[topZ] !== zStamp) {
            zoneMark[topZ] = zStamp;
            zones++;
          }
        }
        if (useCorner) {
          const sameHead = y1 === y2 ? (hHead[cornerCell] as number) : (vHead[cornerCell] as number);
          if (sameHead >= 0) {
            for (let sl = sameHead; sl >= 0; sl = poolNext[sl] as number) {
              const ok = poolEdge[sl] as number;
              if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                continue;
              }
              const shared =
                lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
              if (crossMark[ok] !== cStamp) {
                crossMark[ok] = cStamp;
                crossKind[ok] = 2;
                if (shared) sharedCorner++;
                else crossCorner++;
              } else if (crossKind[ok] === 1) {
                crossKind[ok] = 2;
                if (shared) {
                  sharedInt--;
                  sharedCorner++;
                } else {
                  crossInt--;
                  crossCorner++;
                }
              }
            }
          }
        }
      }

      if (y1 === y2) {
        const dx = x2 - x1;
        const dist = dx < 0 ? -dx : dx;
        if (dist <= 1) continue;
        const dir = dx > 0 ? 1 : -1;
        const rowOff = y1 * LW;
        const oddRow = (y1 & 1) === 1;
        const cellROff = (y1 >> 1) * gC;
        for (let step = 1; step < dist; step++) {
          const tx = x1 + dir * step;
          const cell = rowOff + tx;
          if (oddRow && (tx & 1) === 1) {
            const lf = leafGrid[cellROff + (tx >> 1)] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (sure + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }
          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (zoneMark[topZ] !== zStamp) {
              zoneMark[topZ] = zStamp;
              zones++;
            }
          }
          const vh = vHead[cell] as number;
          if (vh >= 0) {
            for (let sl = vh; sl >= 0; sl = poolNext[sl] as number) {
              const ok = poolEdge[sl] as number;
              if (crossMark[ok] === cStamp) continue;
              if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                continue;
              }
              crossMark[ok] = cStamp;
              crossKind[ok] = 1;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
                sharedInt++;
              } else {
                crossInt++;
              }
            }
          }
          if (useCorner) {
            const hch = hcHead[cell] as number;
            if (hch >= 0) {
              for (let sl = hch; sl >= 0; sl = poolNext[sl] as number) {
                const ok = poolEdge[sl] as number;
                if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                  continue;
                }
                const shared =
                  lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
                if (crossMark[ok] !== cStamp) {
                  crossMark[ok] = cStamp;
                  crossKind[ok] = 2;
                  if (shared) sharedCorner++;
                  else crossCorner++;
                } else if (crossKind[ok] === 1) {
                  crossKind[ok] = 2;
                  if (shared) {
                    sharedInt--;
                    sharedCorner++;
                  } else {
                    crossInt--;
                    crossCorner++;
                  }
                }
              }
            }
          }
        }
      } else {
        const dy = y2 - y1;
        const dist = dy < 0 ? -dy : dy;
        if (dist <= 1) continue;
        const dir = dy > 0 ? 1 : -1;
        const oddCol = (x1 & 1) === 1;
        const cellC = x1 >> 1;
        for (let step = 1; step < dist; step++) {
          const ty = y1 + dir * step;
          const cell = ty * LW + x1;
          if (oddCol && (ty & 1) === 1) {
            const lf = leafGrid[(ty >> 1) * gC + cellC] as number;
            if (lf >= 0 && lf !== u && lf !== v) {
              nodeHits++;
              if (sure + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
            }
          }
          const og = latOwner[cell] as number;
          if (og !== lastOg && og > 0 && edgeAncMark[og] !== ancMark) {
            lastOg = og;
            let topZ = og;
            let p = parentOf[topZ] as number;
            while (p > 0 && edgeAncMark[p] !== ancMark) {
              topZ = p;
              p = parentOf[topZ] as number;
            }
            if (zoneMark[topZ] !== zStamp) {
              zoneMark[topZ] = zStamp;
              zones++;
            }
          }
          const hh = hHead[cell] as number;
          if (hh >= 0) {
            for (let sl = hh; sl >= 0; sl = poolNext[sl] as number) {
              const ok = poolEdge[sl] as number;
              if (crossMark[ok] === cStamp) continue;
              if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                continue;
              }
              crossMark[ok] = cStamp;
              crossKind[ok] = 1;
              if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) {
                sharedInt++;
              } else {
                crossInt++;
              }
            }
          }
          if (useCorner) {
            const vch = vcHead[cell] as number;
            if (vch >= 0) {
              for (let sl = vch; sl >= 0; sl = poolNext[sl] as number) {
                const ok = poolEdge[sl] as number;
                if (srcTrunk === (lineSrc[ok] as number) || dstTrunk === (lineDst[ok] as number)) {
                  continue;
                }
                const shared =
                  lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
                if (crossMark[ok] !== cStamp) {
                  crossMark[ok] = cStamp;
                  crossKind[ok] = 2;
                  if (shared) sharedCorner++;
                  else crossCorner++;
                } else if (crossKind[ok] === 1) {
                  crossKind[ok] = 2;
                  if (shared) {
                    sharedInt--;
                    sharedCorner++;
                  } else {
                    crossInt--;
                    crossCorner++;
                  }
                }
              }
            }
          }
        }
      }
      const crossCost =
        W_CROSS * (crossInt + CORNER * crossCorner) +
        W_SHARED_CROSS * (sharedInt + CORNER * sharedCorner);
      if (sure + crossCost + W_ZONE * zones + W_NODE_HIT * nodeHits >= cutoff) return 1e9;
    }

    const selfCost =
      baseBendCost +
      W_LEN * wayUnits +
      (wayUnits > 3 ? W_LONG * (wayUnits - 3) : 0) +
      (isWork ? W_AGAINST * (backAll / UNIT_PX) : 0) +
      W_ZONE * zones +
      W_NODE_HIT * nodeHits;
    this._lastSelfCost = selfCost;
    this._lastCrossInt = crossInt;
    this._lastCrossCorner = crossCorner;
    this._lastSharedInt = sharedInt;
    this._lastSharedCorner = sharedCorner;
    return (
      selfCost +
      W_CROSS * (crossInt + CORNER * crossCorner) +
      W_SHARED_CROSS * (sharedInt + CORNER * sharedCorner)
    );
  }

  private _try1(x0: number, y0: number, x1: number, y1: number): void {
    const pts = this.candPts;
    pts[0] = x0;
    pts[1] = y0;
    pts[2] = x1;
    pts[3] = y1;
    const c =
      this.mode === 'sym'
        ? this.scoreCandidateSym(
            1,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          )
        : this.scoreCandidateRank(
            1,
            this._leMyRank,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          );
    if (c < this._leBestCost) {
      this._leBestCost = c;
      this._leBestSelf = this._lastSelfCost;
      this._leBestCrossInt = this._lastCrossInt;
      this._leBestCrossCorner = this._lastCrossCorner;
      this._leBestSharedInt = this._lastSharedInt;
      this._leBestSharedCorner = this._lastSharedCorner;
      this._leBestSegs = 1;
      const b = this.bestPts;
      b[0] = x0;
      b[1] = y0;
      b[2] = x1;
      b[3] = y1;
    }
  }

  private _try2(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number): void {
    const pts = this.candPts;
    pts[0] = x0;
    pts[1] = y0;
    pts[2] = x1;
    pts[3] = y1;
    pts[4] = x2;
    pts[5] = y2;
    const c =
      this.mode === 'sym'
        ? this.scoreCandidateSym(
            2,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          )
        : this.scoreCandidateRank(
            2,
            this._leMyRank,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          );
    if (c < this._leBestCost) {
      this._leBestCost = c;
      this._leBestSelf = this._lastSelfCost;
      this._leBestCrossInt = this._lastCrossInt;
      this._leBestCrossCorner = this._lastCrossCorner;
      this._leBestSharedInt = this._lastSharedInt;
      this._leBestSharedCorner = this._lastSharedCorner;
      this._leBestSegs = 2;
      const b = this.bestPts;
      b[0] = x0;
      b[1] = y0;
      b[2] = x1;
      b[3] = y1;
      b[4] = x2;
      b[5] = y2;
    }
  }

  private _try3(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
  ): void {
    const pts = this.candPts;
    pts[0] = x0;
    pts[1] = y0;
    pts[2] = x1;
    pts[3] = y1;
    pts[4] = x2;
    pts[5] = y2;
    pts[6] = x3;
    pts[7] = y3;
    const c =
      this.mode === 'sym'
        ? this.scoreCandidateSym(
            3,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          )
        : this.scoreCandidateRank(
            3,
            this._leMyRank,
            this._leU,
            this._leV,
            this._leIsFlow,
            this._leSrcTrunk,
            this._leDstTrunk,
            this._leAncMark,
            this._leBestCost,
          );
    if (c < this._leBestCost) {
      this._leBestCost = c;
      this._leBestSelf = this._lastSelfCost;
      this._leBestCrossInt = this._lastCrossInt;
      this._leBestCrossCorner = this._lastCrossCorner;
      this._leBestSharedInt = this._lastSharedInt;
      this._leBestSharedCorner = this._lastSharedCorner;
      this._leBestSegs = 3;
      const b = this.bestPts;
      b[0] = x0;
      b[1] = y0;
      b[2] = x1;
      b[3] = y1;
      b[4] = x2;
      b[5] = y2;
      b[6] = x3;
      b[7] = y3;
    }
  }

  private layEdge(st: GridState, k: number): void {
    const u = this.lineU[k] as number;
    const v = this.lineV[k] as number;
    this.edgeEndpoints(st, k);
    const ux = this.eux;
    const uy = this.euy;
    const vx = this.evx;
    const vy = this.evy;
    const isFlow = this.lineFlow[k] === 1;
    const ancMark = ++this.ancStamp;
    const parentOf = this.parentOf;
    for (let x = u; x > 0; x = parentOf[x] as number) this.edgeAncMark[x] = ancMark;
    for (let x = v; x > 0; x = parentOf[x] as number) this.edgeAncMark[x] = ancMark;

    this._leMyRank = this.edgeRank[k] as number;
    this._leU = u;
    this._leV = v;
    this._leIsFlow = isFlow;
    this._leSrcTrunk = this.lineSrc[k] as number;
    this._leDstTrunk = this.lineDst[k] as number;
    this._leAncMark = ancMark;
    this._leBestCost = Number.POSITIVE_INFINITY;
    this._leBestSelf = 0;
    this._leBestCrossInt = 0;
    this._leBestCrossCorner = 0;
    this._leBestSharedInt = 0;
    this._leBestSharedCorner = 0;
    this._leBestSegs = 1;

    const strideLW = this.curLW;
    const minGX = 2 * (0 - this.originC);
    const maxGX = minGX + 2 * this.curC + 1;
    const minGY = 2 * (0 - this.originR);
    const maxGY = minGY + 2 * this.curR + 1;
    const best = this.bestPts;

    const manPx = Math.abs(vx - ux) * this.stepPxX + Math.abs(vy - uy) * this.stepPxY;
    const manUnits = manPx / UNIT_PX;
    const minAgainst = isFlow
      ? ((vx < ux ? (ux - vx) * this.stepPxX : 0) + (vy < uy ? (uy - vy) * this.stepPxY : 0)) /
        UNIT_PX
      : 0;
    const lbLen =
      W_LEN * manUnits + W_LONG * (manUnits > 3 ? manUnits - 3 : 0) + W_AGAINST * minAgainst;

    if (ux === vx && uy === vy) {
      this._leBestCost = 0;
      this._leBestSelf = 0;
      this._leBestSegs = 1;
      best[0] = ux;
      best[1] = uy;
      best[2] = vx;
      best[3] = vy;
    } else if (uy === vy) {
      this._try1(ux, uy, vx, vy);
      if (this._leBestCost > lbLen + 0.2) {
        if (uy - 1 >= minGY) this._try3(ux, uy, ux, uy - 1, vx, uy - 1, vx, vy);
        if (uy + 1 < maxGY) this._try3(ux, uy, ux, uy + 1, vx, uy + 1, vx, vy);
      }
    } else if (ux === vx) {
      this._try1(ux, uy, vx, vy);
      if (this._leBestCost > lbLen + 0.2) {
        if (ux - 1 >= minGX) this._try3(ux, uy, ux - 1, uy, ux - 1, vy, vx, vy);
        if (ux + 1 < maxGX) this._try3(ux, uy, ux + 1, uy, ux + 1, vy, vx, vy);
      }
    } else {
      this._try2(ux, uy, vx, uy, vx, vy);
      if (this._leBestCost > lbLen + W_BEND + 0.02) {
        this._try2(ux, uy, ux, vy, vx, vy);
      }
      if (this._leBestCost > lbLen + W_BEND * 2 + 0.02) {
        const dx = vx > ux ? 1 : -1;
        const dy = vy > uy ? 1 : -1;
        const mx1 = ux + dx;
        const mx2 = vx - dx;
        const rawMidX = (ux + vx) >> 1;
        const mxMid = (rawMidX < minGX ? minGX : rawMidX >= maxGX ? maxGX - 1 : rawMidX) & ~1;
        this._try3(ux, uy, mx1, uy, mx1, vy, vx, vy);
        if (this._leBestCost > lbLen + W_BEND * 2 + 0.02 && mx2 !== mx1) {
          this._try3(ux, uy, mx2, uy, mx2, vy, vx, vy);
        }
        if (this._leBestCost > lbLen + W_BEND * 2 + 0.02 && mxMid !== mx1 && mxMid !== mx2) {
          this._try3(ux, uy, mxMid, uy, mxMid, vy, vx, vy);
        }
        if (this._leBestCost > lbLen + W_BEND * 2 + 0.02) {
          const my1 = uy + dy;
          const my2 = vy - dy;
          const rawMidY = (uy + vy) >> 1;
          const myMid = (rawMidY < minGY ? minGY : rawMidY >= maxGY ? maxGY - 1 : rawMidY) & ~1;
          this._try3(ux, uy, ux, my1, vx, my1, vx, vy);
          if (this._leBestCost > lbLen + W_BEND * 2 + 0.02 && my2 !== my1) {
            this._try3(ux, uy, ux, my2, vx, my2, vx, vy);
          }
          if (this._leBestCost > lbLen + W_BEND * 2 + 0.02 && myMid !== my1 && myMid !== my2) {
            this._try3(ux, uy, ux, myMid, vx, myMid, vx, vy);
          }
        }
      }
    }

    if (this._leBestCost > lbLen + W_BEND * 2 + 0.5 && (ux !== vx || uy !== vy)) {
      const p0 = this.latOwner[uy * strideLW + vx] as number;
      const p1 = this.latOwner[vy * strideLW + ux] as number;
      const p2 = this.latOwner[((uy + vy) >> 1) * strideLW + ((ux + vx) >> 1)] as number;
      let tz0 = -1;
      let tz1 = -1;
      for (let pi = 0; pi < 3; pi++) {
        const og = pi === 0 ? p0 : pi === 1 ? p1 : p2;
        if (og <= 0 || this.edgeAncMark[og] === ancMark) continue;
        let z = og;
        let p = parentOf[z] as number;
        while (p > 0 && this.edgeAncMark[p] !== ancMark) {
          z = p;
          p = parentOf[z] as number;
        }
        if (z === tz0 || z === tz1) continue;
        if (tz0 < 0) tz0 = z;
        else if (tz1 < 0) tz1 = z;
        const zl = 2 * ((st.c0[z] as number) - this.originC);
        const zr = 2 * ((st.c1[z] as number) - this.originC) + 2;
        const zt = 2 * ((st.r0[z] as number) - this.originR);
        const zb = 2 * ((st.r1[z] as number) - this.originR) + 2;
        if (zl >= minGX && zl < maxGX) this._try3(ux, uy, zl, uy, zl, vy, vx, vy);
        if (zr >= minGX && zr < maxGX) this._try3(ux, uy, zr, uy, zr, vy, vx, vy);
        if (zt >= minGY && zt < maxGY) this._try3(ux, uy, ux, zt, vx, zt, vx, vy);
        if (zb >= minGY && zb < maxGY) this._try3(ux, uy, ux, zb, vx, zb, vx, vy);
      }
    }

    const bestSegs = this._leBestSegs;
    const base = k * 8;
    for (let i = 0; i < (bestSegs + 1) * 2; i++) this.wayPts[base + i] = best[i] as number;
    this.waySegs[k] = bestSegs;
    this.wayCost[k] = this.mode === 'sym' ? this._leBestSelf : this._leBestCost;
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

  private runFullPass0(st: GridState, from?: CellJudge): number {
    this.fullEvalCount++;
    const E = this.E;
    const LW = this.curLW;
    const LH = this.curLH;

    this.hHead.fill(-1, 0, LW * LH);
    this.vHead.fill(-1, 0, LW * LH);
    if (this.mode === 'sym' && this.symCorner) {
      this.hcHead.fill(-1, 0, LW * LH);
      this.vcHead.fill(-1, 0, LW * LH);
    }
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

    if (this.mode === 'sym') {
      this.totSelfCost = 0;
      this.totCrossInt = 0;
      this.totCrossCorner = 0;
      this.totSharedInt = 0;
      this.totSharedCorner = 0;
      let remFl = from ? from.trialFloorSum : 0;
      for (let r = 0; r < E; r++) {
        const k = order[r] as number;
        this.layEdge(st, k);
        this.insertEdgeSymFast(
          k,
          this._leBestCrossInt,
          this._leBestCrossCorner,
          this._leBestSharedInt,
          this._leBestSharedCorner,
          true,
        );
        if (from) {
          remFl -= from.trialFloor[k] as number;
          if (this.symLinesCostNow() + remFl > from.limitHard) {
            from.cut = true;
            this.relaidEdgesTotal += r + 1;
            return this.symLinesCostNow();
          }
        }
      }
      this.relaidEdgesTotal += E;
      return this.symLinesCostNow();
    }

    let total = 0;
    for (let r = 0; r < E; r++) {
      const k = order[r] as number;
      this.layEdge(st, k);
      this.insertEdgeRank(k);
      total += this.wayCost[k] as number;
      if (from?.overRank(k, this.wayCost[k] as number)) {
        this.relaidEdgesTotal += r + 1;
        return total;
      }
    }
    this.relaidEdgesTotal += E;
    return total;
  }

  private computePortCost(): number {
    const { leaves } = this.meta;
    const { faceIn, faceOut, faceFlowIn, faceFlowOut } = this;
    let cost = 0;
    for (let i = 0; i < leaves.length; i++) {
      const base = (leaves[i] as number) * 4;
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

  private overRank(k: number, cost: number): boolean {
    const f = this.trialFloor[k] as number;
    this.floorNow += cost - f;
    this.guess += cost - ((this.baseCost[k] as number) + f - (this.baseFloor[k] as number));
    if (this.floorNow <= this.limitHard && this.guess <= this.limitSoft) return false;
    this.cut = true;
    return true;
  }

  private saveBaseSpans(st: GridState): void {
    const oC = this.originC;
    const oR = this.originR;
    for (let z = 0, at = 0; z < this.nz; z++, at += 4) {
      const g = this.zoneBoxes[z] as number;
      this.baseGroupSpan[at] = (st.c0[g] as number) - oC;
      this.baseGroupSpan[at + 1] = (st.c1[g] as number) - oC;
      this.baseGroupSpan[at + 2] = (st.r0[g] as number) - oR;
      this.baseGroupSpan[at + 3] = (st.r1[g] as number) - oR;
    }
  }

  private layAll(st: GridState, from: CellJudge): CellScore | undefined {
    this.buildGeometry(st, false, true);
    const linesCost = this.runFullPass0(st, from);
    if (from.cut) return undefined;
    this.baseTotalWayCost = linesCost;
    const portCost = this.computePortCost();
    const { unstacked, astray, shapeCost } = from.told as NonNullable<typeof from.told>;
    return {
      unstacked,
      astray,
      cost: linesCost + portCost + shapeCost,
      linesCost,
      shapeCost,
      portCost,
    };
  }

  /** Evaluates `st` from scratch and sets it as the new incremental base state. */
  setBase(st: GridState): CellScore {
    this.evalCount++;
    this.trialActive = false;
    this.commitsSinceSync = 0;
    this.buildGeometry(st, false, false);
    const linesCost = this.runFullPass0(st);
    const portCost = this.computePortCost();
    const { unstacked, astray, shapeCost } = this.computeShapeAndRules(st);

    this.hasBase = true;
    this.baseC = this.curC;
    this.baseR = this.curR;
    this.baseLW = this.curLW;
    this.baseLH = this.curLH;
    this.baseOriginC = this.originC;
    this.baseOriginR = this.originR;
    this.baseTotalWayCost = linesCost;
    if (this.mode !== 'sym') this.baseCost.set(this.wayCost.subarray(0, this.E));
    this.baseFloorSum = this.floors(st, this.baseFloor);
    this.trialFloor.set(this.baseFloor);
    this.trialFloorNeedsSync = false;
    this.floorMode = 0;
    this.baseLeafCol.set(st.col);
    this.baseLeafRow.set(st.row);
    this.saveBaseSpans(st);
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
   * Evaluates a trial mutation `st` from the current base state using incremental Pass-0
   * whenever lattice dimensions fit and <= 1/3 of leaves moved, else runs full Pass-0 on `scratchAlt`.
   */
  evalTrial(st: GridState): CellScore {
    this.evalCount++;
    if (!this.hasBase) {
      const s = this.setBase(st);
      this.trialActive = false;
      return s;
    }

    if (this.mode === 'vanilla') return this.evalTrialVanilla(st);
    return this.evalTrialFast(st);
  }

  /** Bit-exact vanilla incremental Pass-0 path. */
  private evalTrialVanilla(st: GridState): CellScore {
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
      this.fullEvalCount++;
      this.trialActive = true;
      this.trialWasFull = true;
      this.scratchAlt ??= new CellJudge(this.meta, this.mode);
      const score = this.told
        ? (this.scratchAlt.layAll(st, this) ?? NONE)
        : this.scratchAlt.setBase(st);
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
    this.buildGeometry(st, true, this.told !== undefined);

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
    const totalLat = LW * LH;
    const { latOwner, baseLatOwner, hHead, vHead } = this;
    for (let cell = 0; cell < totalLat; cell++) {
      if (latOwner[cell] !== baseLatOwner[cell]) {
        if ((hHead[cell] as number) >= 0 || (vHead[cell] as number) >= 0) markEdgesAtCell(cell);
      }
    }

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

    let linesCost = this.baseTotalWayCost;
    let relaid = 0;
    for (let bestR = 0; bestR < this.E; bestR++) {
      const bestK = order[bestR] as number;
      if (this.dirtyMark[bestK] !== dStamp) continue;
      relaid++;

      this.undoEdges[this.undoCount++] = bestK;
      const base = bestK * 8;
      for (let i = 0; i < 8; i++) this.savedPts[base + i] = this.wayPts[base + i] as number;
      this.savedSegs[bestK] = this.waySegs[bestK] as number;
      this.savedOutFace[bestK] = this.wayOutFace[bestK] as number;
      this.savedInFace[bestK] = this.wayInFace[bestK] as number;
      this.savedCost[bestK] = this.wayCost[bestK] as number;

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
      this.removeEdgeRank(bestK);
      this.layEdge(st, bestK);
      this.insertEdgeRank(bestK);
      linesCost += (this.wayCost[bestK] as number) - oldC;
      if (this.told && this.overRank(bestK, this.wayCost[bestK] as number)) {
        this.relaidEdgesTotal += relaid;
        return NONE;
      }

      let same = this.waySegs[bestK] === this.savedSegs[bestK];
      if (same) {
        const len = ((this.waySegs[bestK] as number) + 1) * 2;
        for (let i = 0; i < len; i++) {
          if (this.wayPts[base + i] !== this.savedPts[base + i]) {
            same = false;
            break;
          }
        }
      }
      if (!same) {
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

  /** Fast incremental Pass-0 for `'sym'` (`SymCellJudge+Cut`) and `'t4'` (`T4-FastRank`). */
  private evalTrialFast(st: GridState): CellScore {
    const C = Math.max(1, st.cols);
    const R = Math.max(1, st.rows);
    const { leaves } = this.meta;
    const nL = leaves.length;

    // Detect constant translation shift (eliminates 53-74% of fullEval fallbacks on .like diagrams!)
    let shiftC = 0;
    let shiftR = 0;
    if (nL >= 3) {
      const nSamp = nL < 9 ? nL : 9;
      const dcs = this._sampDC;
      const drs = this._sampDR;
      for (let i = 0; i < nSamp; i++) {
        const l = leaves[((i * (nL - 1)) / (nSamp - 1)) | 0] as number;
        dcs[i] = (st.col[l] as number) - (this.baseLeafCol[l] as number);
        drs[i] = (st.row[l] as number) - (this.baseLeafRow[l] as number);
      }
      let bestCnt = 0;
      for (let i = 0; i < nSamp; i++) {
        let cnt = 0;
        const ci = dcs[i] as number;
        const ri = drs[i] as number;
        for (let j = 0; j < nSamp; j++) {
          if (dcs[j] === ci && drs[j] === ri) cnt++;
        }
        if (cnt > bestCnt) {
          bestCnt = cnt;
          shiftC = ci;
          shiftR = ri;
        }
      }
      if (bestCnt < 2) {
        shiftC = 0;
        shiftR = 0;
      }
    }

    const trialOriginC = this.baseOriginC + shiftC;
    const trialOriginR = this.baseOriginR + shiftR;
    const fitsStride =
      0 - trialOriginC >= 0 &&
      2 * (C - trialOriginC) + 1 <= this.baseLW &&
      0 - trialOriginR >= 0 &&
      2 * (R - trialOriginR) + 1 <= this.baseLH;

    let movedCount = 0;
    if (fitsStride) {
      for (let i = 0; i < nL; i++) {
        const l = leaves[i] as number;
        if (
          (st.col[l] as number) - (this.baseLeafCol[l] as number) !== shiftC ||
          (st.row[l] as number) - (this.baseLeafRow[l] as number) !== shiftR
        ) {
          this.movedList[movedCount++] = l;
        }
      }
    }

    const useIncremental =
      fitsStride && this.E > 0 && movedCount > 0 && movedCount * 3 <= Math.max(6, nL);

    if (!useIncremental) {
      this.fullEvalCount++;
      this.trialActive = true;
      this.trialWasFull = true;
      this.scratchAlt ??= new CellJudge(this.meta, this.mode);
      const score = this.told
        ? (this.scratchAlt.layAll(st, this) ?? NONE)
        : this.scratchAlt.setBase(st);
      return score;
    }

    this.incEvalCount++;
    this.trialActive = true;
    this.trialWasFull = false;
    this.undoCount = 0;
    this.reInsertedCount = 0;
    this.movedCountLast = movedCount;
    this.savedTotalWayCost = this.baseTotalWayCost;
    if (this.mode === 'sym') {
      this.savedTotSelf = this.totSelfCost;
      this.savedTotCrossInt = this.totCrossInt;
      this.savedTotCrossCorner = this.totCrossCorner;
      this.savedTotSharedInt = this.totSharedInt;
      this.savedTotSharedCorner = this.totSharedCorner;
    }
    this.originC = trialOriginC;
    this.originR = trialOriginR;
    this.curC = C;
    this.curR = R;
    if (!this.told) this.sizeUp(st);

    const LW = this.baseLW;
    const gC = this.gridCols;
    const oC = trialOriginC;
    const oR = trialOriginR;
    const boC = this.baseOriginC;
    const boR = this.baseOriginR;

    const dStamp = ++this.dirtyStamp;
    let dCount = 0;
    const { dirtyMark, dirtyList, hHead, vHead, hcHead, vcHead, poolNext, poolEdge } = this;
    const useSymCorner = this.mode === 'sym' && this.symCorner;
    const markDirty = (k: number): void => {
      if (dirtyMark[k] === dStamp) return;
      dirtyMark[k] = dStamp;
      dirtyList[dCount++] = k;
    };
    const markEdgesAtCell = (cell: number): void => {
      for (let slot = hHead[cell] as number; slot >= 0; slot = poolNext[slot] as number) {
        markDirty(poolEdge[slot] as number);
      }
      for (let slot = vHead[cell] as number; slot >= 0; slot = poolNext[slot] as number) {
        markDirty(poolEdge[slot] as number);
      }
      if (useSymCorner) {
        for (let slot = hcHead[cell] as number; slot >= 0; slot = poolNext[slot] as number) {
          markDirty(poolEdge[slot] as number);
        }
        for (let slot = vcHead[cell] as number; slot >= 0; slot = poolNext[slot] as number) {
          markDirty(poolEdge[slot] as number);
        }
      }
    };

    // O(movedCount) leafGrid update + CSR dirty seeding
    for (let i = 0; i < movedCount; i++) {
      const l = this.movedList[i] as number;
      const oc = (this.baseLeafCol[l] as number) - boC;
      const or = (this.baseLeafRow[l] as number) - boR;
      const bCell = or * gC + oc;
      this.movedBaseCell[i] = bCell;
      if (this.leafGrid[bCell] === l) this.leafGrid[bCell] = -1;
      markEdgesAtCell((2 * or + 1) * LW + (2 * oc + 1));
    }
    for (let i = 0; i < movedCount; i++) {
      const l = this.movedList[i] as number;
      const nc = (st.col[l] as number) - oC;
      const nr = (st.row[l] as number) - oR;
      const tCell = nr * gC + nc;
      this.movedTrialCell[i] = tCell;
      this.leafGrid[tCell] = l;
      markEdgesAtCell((2 * nr + 1) * LW + (2 * nc + 1));
      const to = this.incStart[l + 1] as number;
      for (let j = this.incStart[l] as number; j < to; j++) markDirty(this.incList[j] as number);
    }

    // Incremental latOwner dirty-box update
    let anyGroupChanged = false;
    let zMinX = 1 << 29;
    let zMaxX = -(1 << 29);
    let zMinY = 1 << 29;
    let zMaxY = -(1 << 29);
    for (let z = 0, at = 0; z < this.nz; z++, at += 4) {
      const g = this.zoneBoxes[z] as number;
      const nc0 = (st.c0[g] as number) - oC;
      const nc1 = (st.c1[g] as number) - oC;
      const nr0 = (st.r0[g] as number) - oR;
      const nr1 = (st.r1[g] as number) - oR;
      const oc0 = this.baseGroupSpan[at] as number;
      const oc1 = this.baseGroupSpan[at + 1] as number;
      const or0 = this.baseGroupSpan[at + 2] as number;
      const or1 = this.baseGroupSpan[at + 3] as number;
      if (nc0 !== oc0 || nc1 !== oc1 || nr0 !== or0 || nr1 !== or1) {
        anyGroupChanged = true;
        const to = this.incStart[g + 1] as number;
        for (let j = this.incStart[g] as number; j < to; j++) markDirty(this.incList[j] as number);
        const x0 = 2 * (nc0 < oc0 ? nc0 : oc0) + 1;
        const x1 = 2 * (nc1 > oc1 ? nc1 : oc1) + 1;
        const y0 = 2 * (nr0 < or0 ? nr0 : or0) + 1;
        const y1 = 2 * (nr1 > or1 ? nr1 : or1) + 1;
        if (x0 < zMinX) zMinX = x0;
        if (x1 > zMaxX) zMaxX = x1;
        if (y0 < zMinY) zMinY = y0;
        if (y1 > zMaxY) zMaxY = y1;
      }
    }
    this._incGroupChanged = anyGroupChanged;
    if (anyGroupChanged) {
      const { latOwner, baseLatOwner } = this;
      for (let ty = zMinY; ty <= zMaxY; ty++) {
        const rowOff = ty * LW;
        for (let tx = zMinX; tx <= zMaxX; tx++) latOwner[rowOff + tx] = 0;
      }
      const gs = this.meta.groupsShallow;
      for (let gi = 1; gi < gs.length; gi++) {
        const g = gs[gi] as number;
        const x0 = 2 * ((st.c0[g] as number) - oC) + 1;
        const x1 = 2 * ((st.c1[g] as number) - oC) + 1;
        const y0 = 2 * ((st.r0[g] as number) - oR) + 1;
        const y1 = 2 * ((st.r1[g] as number) - oR) + 1;
        if (x1 < zMinX || x0 > zMaxX || y1 < zMinY || y0 > zMaxY) continue;
        const cx0 = x0 < zMinX ? zMinX : x0;
        const cx1 = x1 > zMaxX ? zMaxX : x1;
        const cy0 = y0 < zMinY ? zMinY : y0;
        const cy1 = y1 > zMaxY ? zMaxY : y1;
        for (let ty = cy0; ty <= cy1; ty++) {
          const rowOff = ty * LW;
          for (let tx = cx0; tx <= cx1; tx++) latOwner[rowOff + tx] = g;
        }
      }
      for (let ty = zMinY; ty <= zMaxY; ty++) {
        const rowOff = ty * LW;
        for (let tx = zMinX; tx <= zMaxX; tx++) {
          const cell = rowOff + tx;
          if (latOwner[cell] !== baseLatOwner[cell]) {
            if (
              (hHead[cell] as number) >= 0 ||
              (vHead[cell] as number) >= 0 ||
              (useSymCorner && ((hcHead[cell] as number) >= 0 || (vcHead[cell] as number) >= 0))
            ) {
              markEdgesAtCell(cell);
            }
          }
        }
      }
      this._zMinX = zMinX;
      this._zMaxX = zMaxX;
      this._zMinY = zMinY;
      this._zMaxY = zMaxY;
    }

    if (this.mode === 'sym') {
      // 1. Compute trial span for dirty edges & sort shortest-first (deterministic tie-break by k)
      for (let i = 0; i < dCount; i++) {
        const k = dirtyList[i] as number;
        this.edgeEndpoints(st, k);
        this.edgeSpan[k] = Math.abs(this.evx - this.eux) + Math.abs(this.evy - this.euy);
      }
      for (let i = 1; i < dCount; i++) {
        const key = dirtyList[i] as number;
        const ks = this.edgeSpan[key] as number;
        let j = i - 1;
        while (
          j >= 0 &&
          ((this.edgeSpan[dirtyList[j] as number] as number) > ks ||
            ((this.edgeSpan[dirtyList[j] as number] as number) === ks &&
              (dirtyList[j] as number) > key))
        ) {
          dirtyList[j + 1] = dirtyList[j] as number;
          j--;
        }
        dirtyList[j + 1] = key;
      }

      // 2. Save undo & compute exact remaining floor sum
      let remFl = 0;
      for (let i = 0; i < dCount; i++) {
        const k = dirtyList[i] as number;
        this.undoEdges[this.undoCount++] = k;
        const base = k * 8;
        for (let j = 0; j < 8; j++) this.savedPts[base + j] = this.wayPts[base + j] as number;
        this.savedSegs[k] = this.waySegs[k] as number;
        this.savedOutFace[k] = this.wayOutFace[k] as number;
        this.savedInFace[k] = this.wayInFace[k] as number;
        this.savedCost[k] = this.wayCost[k] as number;
        if (this.told) remFl += this.trialFloor[k] as number;
      }

      // 3. Reverse rip-up: `remEdgeCost[i]` is the EXACT marginal lines cost edge `dl[i]` added
      //    on top of `{undirtied} U {dl[0..i-1]}` in base -> exact telescoping `guess`!
      for (let i = dCount - 1; i >= 0; i--) {
        this.remEdgeCost[i] = this.removeEdgeSym(dirtyList[i] as number);
      }
      this.remFloorSum = remFl;

      // 4. Forward re-route & re-insert with exact-telescoping mid-routing `over()` cut!
      //    Uses exact crossing counts already computed in `layEdge` -> ZERO crossing re-scan on insert!
      for (let i = 0; i < dCount; i++) {
        const k = dirtyList[i] as number;
        this.layEdge(st, k);
        const insCost = this.insertEdgeSymFast(
          k,
          this._leBestCrossInt,
          this._leBestCrossCorner,
          this._leBestSharedInt,
          this._leBestSharedCorner,
          true,
        );
        this.reInsertedCount = i + 1;
        if (this.told) {
          const tf = this.trialFloor[k] as number;
          this.remFloorSum -= tf;
          const hardNow = this.symLinesCostNow() + this.remFloorSum;
          this.guess +=
            insCost - ((this.remEdgeCost[i] as number) + tf - (this.baseFloor[k] as number));
          if (hardNow > this.limitHard || this.guess > this.limitSoft) {
            this.cut = true;
            this.relaidEdgesTotal += i + 1;
            return NONE;
          }
        }
      }

      this.relaidEdgesTotal += dCount;
      const linesCost = this.symLinesCostNow();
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

    // `'t4'` (`T4-FastRank`): sort ONLY the `dCount` dirty edges by existing `edgeRank` -> NO O(E) scan!
    const er = this.edgeRank;
    for (let i = 1; i < dCount; i++) {
      const key = dirtyList[i] as number;
      const kr = er[key] as number;
      let j = i - 1;
      while (j >= 0 && (er[dirtyList[j] as number] as number) > kr) {
        dirtyList[j + 1] = dirtyList[j] as number;
        j--;
      }
      dirtyList[j + 1] = key;
    }

    let linesCost = this.baseTotalWayCost;
    for (let di = 0; di < dCount; di++) {
      const bestK = dirtyList[di] as number;
      this.undoEdges[this.undoCount++] = bestK;
      const base = bestK * 8;
      for (let i = 0; i < 8; i++) this.savedPts[base + i] = this.wayPts[base + i] as number;
      this.savedSegs[bestK] = this.waySegs[bestK] as number;
      this.savedOutFace[bestK] = this.wayOutFace[bestK] as number;
      this.savedInFace[bestK] = this.wayInFace[bestK] as number;
      this.savedCost[bestK] = this.wayCost[bestK] as number;

      const oldC = this.wayCost[bestK] as number;
      this.removeEdgeRank(bestK);
      this.layEdge(st, bestK);
      this.insertEdgeRank(bestK);
      linesCost += (this.wayCost[bestK] as number) - oldC;
      if (this.told && this.overRank(bestK, this.wayCost[bestK] as number)) {
        this.relaidEdgesTotal += di + 1;
        return NONE;
      }
    }

    this.relaidEdgesTotal += dCount;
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
      const other = this.scratchAlt as CellJudge;
      other.scratchAlt = this;
      this.floorMode = 0;
      this.trialFloorNeedsSync = true;
      other.hasBase = true;
      other.trialActive = false;
      other.trialWasFull = false;
      other.commitsSinceSync = 0;
      other.baseC = other.curC;
      other.baseR = other.curR;
      other.baseLW = other.curLW;
      other.baseLH = other.curLH;
      other.baseOriginC = other.originC;
      other.baseOriginR = other.originR;
      other.baseLeafCol.set(st.col);
      other.baseLeafRow.set(st.row);
      other.saveBaseSpans(st);
      other.baseLatOwner.set(other.latOwner.subarray(0, other.curLW * other.curLH));
      if (other.mode === 'sym') {
        other.baseTotalWayCost = other.symLinesCostNow();
      } else {
        other.baseCost.set(other.wayCost.subarray(0, other.E));
      }
      other.baseFloorSum = other.floors(st, other.baseFloor);
      other.trialFloor.set(other.baseFloor);
      other.trialFloorNeedsSync = false;
      other.floorMode = 0;
      other.undoCount = 0;
      return other;
    }

    if (this.mode === 't4') {
      this.commitsSinceSync++;
      if (this.commitsSinceSync >= this.t4SyncEvery) {
        this.setBase(st);
        return this;
      }
    }

    this.hasBase = true;
    this.baseC = this.curC;
    this.baseR = this.curR;
    this.baseLW = this.curLW;
    this.baseLH = this.curLH;
    this.baseOriginC = this.originC;
    this.baseOriginR = this.originR;
    this.baseLeafCol.set(st.col);
    this.baseLeafRow.set(st.row);
    if (this.mode === 'vanilla') {
      this.baseLatOwner.set(this.latOwner.subarray(0, this.curLW * this.curLH));
      this.baseCost.set(this.wayCost.subarray(0, this.E));
    } else {
      this.saveBaseSpans(st);
      if (this._incGroupChanged) {
        const LW = this.curLW;
        for (let ty = this._zMinY; ty <= this._zMaxY; ty++) {
          const rowOff = ty * LW;
          for (let tx = this._zMinX; tx <= this._zMaxX; tx++) {
            this.baseLatOwner[rowOff + tx] = this.latOwner[rowOff + tx] as number;
          }
        }
      }
      if (this.mode === 'sym') {
        this.baseTotalWayCost = this.symLinesCostNow();
      } else {
        // Only update modified edges in `baseCost`!
        for (let i = 0; i < this.undoCount; i++) {
          const k = this.undoEdges[i] as number;
          this.baseCost[k] = this.wayCost[k] as number;
        }
      }
    }
    this.commitTrialFloors(st);
    this.undoCount = 0;
    this.reInsertedCount = 0;
    return this;
  }

  /** Aborts the last `evalTrial` and restores the previous base state. */
  abortTrial(baseSt: GridState): void {
    this.undoTrialFloors();
    if (!this.trialActive) return;
    this.trialActive = false;
    if (this.trialWasFull) {
      void baseSt;
      return;
    }

    if (this.mode === 'vanilla') {
      for (let i = this.undoCount - 1; i >= 0; i--) {
        this.removeEdgeRank(this.undoEdges[i] as number);
      }
      for (let i = 0; i < this.undoCount; i++) {
        const k = this.undoEdges[i] as number;
        const base = k * 8;
        for (let j = 0; j < 8; j++) this.wayPts[base + j] = this.savedPts[base + j] as number;
        this.waySegs[k] = this.savedSegs[k] as number;
        this.wayOutFace[k] = this.savedOutFace[k] as number;
        this.wayInFace[k] = this.savedInFace[k] as number;
        this.wayCost[k] = this.savedCost[k] as number;
        this.insertEdgeRank(k);
      }
      this.edgeOrder.set(this.savedOrder);
      this.edgeRank.set(this.savedRank);
      this.edgeSpan.set(this.savedSpan);
      this.baseTotalWayCost = this.savedTotalWayCost;
      this.undoCount = 0;
      return;
    }

    // O(movedCount) leafGrid & incremental latOwner rollback
    for (let i = 0; i < this.movedCountLast; i++) {
      this.leafGrid[this.movedTrialCell[i] as number] = -1;
    }
    for (let i = 0; i < this.movedCountLast; i++) {
      this.leafGrid[this.movedBaseCell[i] as number] = this.movedList[i] as number;
    }
    if (this._incGroupChanged) {
      const LW = this.baseLW;
      for (let ty = this._zMinY; ty <= this._zMaxY; ty++) {
        const rowOff = ty * LW;
        for (let tx = this._zMinX; tx <= this._zMaxX; tx++) {
          this.latOwner[rowOff + tx] = this.baseLatOwner[rowOff + tx] as number;
        }
      }
    }
    this.originC = this.baseOriginC;
    this.originR = this.baseOriginR;
    this.curC = this.baseC;
    this.curR = this.baseR;

    if (this.mode === 'sym') {
      // Remove ONLY the edges that were actually re-inserted (handles mid-routing `over()` cut!),
      // then re-link saved routes with ZERO crossing scans and restore exact saved integer totals!
      for (let i = this.reInsertedCount - 1; i >= 0; i--) {
        this.removeEdgeSymNoCount(this.undoEdges[i] as number);
      }
      for (let i = 0; i < this.undoCount; i++) {
        const k = this.undoEdges[i] as number;
        const base = k * 8;
        for (let j = 0; j < 8; j++) this.wayPts[base + j] = this.savedPts[base + j] as number;
        this.waySegs[k] = this.savedSegs[k] as number;
        this.wayOutFace[k] = this.savedOutFace[k] as number;
        this.wayInFace[k] = this.savedInFace[k] as number;
        this.wayCost[k] = this.savedCost[k] as number;
        this.insertEdgeSymFast(k, 0, 0, 0, 0, false);
      }
      this.totSelfCost = this.savedTotSelf;
      this.totCrossInt = this.savedTotCrossInt;
      this.totCrossCorner = this.savedTotCrossCorner;
      this.totSharedInt = this.savedTotSharedInt;
      this.totSharedCorner = this.savedTotSharedCorner;
      this.baseTotalWayCost = this.savedTotalWayCost;
      this.undoCount = 0;
      this.reInsertedCount = 0;
      return;
    }

    // `'t4'` rollback
    for (let i = this.undoCount - 1; i >= 0; i--) {
      this.removeEdgeRank(this.undoEdges[i] as number);
    }
    for (let i = 0; i < this.undoCount; i++) {
      const k = this.undoEdges[i] as number;
      const base = k * 8;
      for (let j = 0; j < 8; j++) this.wayPts[base + j] = this.savedPts[base + j] as number;
      this.waySegs[k] = this.savedSegs[k] as number;
      this.wayOutFace[k] = this.savedOutFace[k] as number;
      this.wayInFace[k] = this.savedInFace[k] as number;
      this.wayCost[k] = this.savedCost[k] as number;
      this.insertEdgeRank(k);
    }
    this.baseTotalWayCost = this.savedTotalWayCost;
    this.undoCount = 0;
  }

  /** Stateless from-scratch evaluation (used for verification and independent candidate scoring). */
  evalScratch(st: GridState): CellScore {
    this.hasBase = false;
    this.trialActive = false;
    return this.setBase(st);
  }

  /**
   * Verifies exact algebraic drift of `SymCellJudge` running counters against a direct scan of
   * every currently laid edge in `hHead`/`vHead`/`hcHead`/`vcHead`. Must return all exact zeros!
   */
  verifyAlgebraicDrift(): {
    dSelf: number;
    dCrossInt: number;
    dCrossCorner: number;
    dSharedInt: number;
    dSharedCorner: number;
  } {
    let selfSum = 0;
    for (let k = 0; k < this.E; k++) selfSum += this.wayCost[k] as number;
    let cInt2 = 0;
    let cCor2 = 0;
    let sInt2 = 0;
    let sCor2 = 0;
    const useCorner = this.symCorner;
    const {
      poolEdge,
      poolNext,
      poolCell,
      poolVert,
      hHead,
      vHead,
      hcHead,
      vcHead,
      lineU,
      lineV,
      lineSrc,
      lineDst,
      crossMark,
      crossKind,
    } = this;
    for (let k = 0; k < this.E; k++) {
      const cStamp = ++this.crossStamp;
      const u = lineU[k] as number;
      const v = lineV[k] as number;
      const srcT = lineSrc[k] as number;
      const dstT = lineDst[k] as number;
      for (
        let sl = this.edgeSlotHead[k] as number;
        sl >= 0;
        sl = this.poolEdgeNext[sl] as number
      ) {
        const cell = poolCell[sl] as number;
        const kind = poolVert[sl] as number;
        if (kind === 0 || kind === 1) {
          const opp = kind === 0 ? (vHead[cell] as number) : (hHead[cell] as number);
          for (let s2 = opp; s2 >= 0; s2 = poolNext[s2] as number) {
            const ok = poolEdge[s2] as number;
            if (ok === k || crossMark[ok] === cStamp) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            crossMark[ok] = cStamp;
            crossKind[ok] = 1;
            if (lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v) sInt2++;
            else cInt2++;
          }
          if (useCorner) {
            const ch = kind === 0 ? (hcHead[cell] as number) : (vcHead[cell] as number);
            for (let s2 = ch; s2 >= 0; s2 = poolNext[s2] as number) {
              const ok = poolEdge[s2] as number;
              if (ok === k) continue;
              if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
              const shared =
                lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
              if (crossMark[ok] !== cStamp) {
                crossMark[ok] = cStamp;
                crossKind[ok] = 2;
                if (shared) sCor2++;
                else cCor2++;
              } else if (crossKind[ok] === 1) {
                crossKind[ok] = 2;
                if (shared) {
                  sInt2--;
                  sCor2++;
                } else {
                  cInt2--;
                  cCor2++;
                }
              }
            }
          }
        } else {
          const same = kind === 2 ? (hHead[cell] as number) : (vHead[cell] as number);
          for (let s2 = same; s2 >= 0; s2 = poolNext[s2] as number) {
            const ok = poolEdge[s2] as number;
            if (ok === k) continue;
            if (srcT === (lineSrc[ok] as number) || dstT === (lineDst[ok] as number)) continue;
            const shared =
              lineU[ok] === u || lineU[ok] === v || lineV[ok] === u || lineV[ok] === v;
            if (crossMark[ok] !== cStamp) {
              crossMark[ok] = cStamp;
              crossKind[ok] = 2;
              if (shared) sCor2++;
              else cCor2++;
            } else if (crossKind[ok] === 1) {
              crossKind[ok] = 2;
              if (shared) {
                sInt2--;
                sCor2++;
              } else {
                cInt2--;
                cCor2++;
              }
            }
          }
        }
      }
    }
    return {
      dSelf: Math.abs(selfSum - this.totSelfCost),
      dCrossInt: Math.abs(cInt2 / 2 - this.totCrossInt),
      dCrossCorner: Math.abs(cCor2 / 2 - this.totCrossCorner),
      dSharedInt: Math.abs(sInt2 / 2 - this.totSharedInt),
      dSharedCorner: Math.abs(sCor2 / 2 - this.totSharedCorner),
    };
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
