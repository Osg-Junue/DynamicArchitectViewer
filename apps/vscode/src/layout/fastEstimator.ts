// High-speed V8-optimized exact-parity rail estimator for Stage 3B product integration.
// 100% bit-exact parity with locked `stage1/rev2/estimator/estimator.py` (SHA 34ba6fb8...7e1f2)
// and `fast_estimator.mjs` (SHA 53fe7829...00b): exact same estCross, estBends, estLen, estY1,
// rankShortlist, and pure-structural predictStructuralCosts.
//
// Layering: imports ONLY `../model/types` and `./metrics` (zero `scene/` imports).

import type { DavDocument } from '../model/types';
import type { Layout } from './metrics';

export interface EstStructureEntry {
  readonly groups: ReadonlyArray<{ readonly id: string; readonly parent?: string | null }>;
  readonly nodes: ReadonlyArray<{ readonly id: string; readonly parent?: string | null }>;
  readonly links: ReadonlyArray<{
    readonly from: string;
    readonly to: string;
    readonly animate?: boolean;
  }>;
}

export interface FastEstimate {
  readonly estY1: number;
  readonly estCross: number;
  readonly estBends: number;
  readonly estLen: number;
}

export interface RankShortlistItem {
  readonly key: string;
  readonly estY1: number;
  readonly twins: number;
  readonly estLen: number;
}

export interface StructuralCosts {
  readonly tHeadLayoutMs: number;
  readonly tHeadRouteMs: number;
  readonly tEstPerCandMs: number;
}

interface PreparedLink {
  readonly ea: number;
  readonly eb: number;
  readonly ai: number;
  readonly bi: number;
  readonly agi: number;
  readonly bgi: number;
  readonly aIg: number;
  readonly bIg: number;
  readonly fg: Int32Array;
}

interface NodeAxisView {
  readonly id: Int32Array;
  readonly c0: Float64Array;
  readonly c1: Float64Array;
  readonly o0: Float64Array;
  readonly o1: Float64Array;
}

interface BorderAxisView {
  count: number;
  readonly coord: Float64Array;
  readonly o0: Float64Array;
  readonly o1: Float64Array;
}

interface CandSegAxis {
  count: number;
  readonly start: Int32Array;
  readonly cnt: Uint8Array;
  readonly coord: Float64Array;
  readonly lo: Float64Array;
  readonly hi: Float64Array;
  readonly s0: Int8Array;
  readonly s1: Int8Array;
}

interface ActiveSegAxis {
  readonly cnt: Uint8Array;
  readonly coord: Float64Array;
  readonly lo: Float64Array;
  readonly hi: Float64Array;
  readonly s0: Int8Array;
  readonly s1: Int8Array;
  readonly ea: Int32Array;
  readonly eb: Int32Array;
  readonly ei: Int32Array;
  readonly bin: Int32Array;
  readonly prev: Int32Array;
  readonly next: Int32Array;
  readonly binHead: Int32Array;
  readonly masks: Int32Array;
  min: number;
  invBin: number;
}

export interface PreparedEstStructure {
  readonly maxE: number;
  readonly nNodes: number;
  readonly nGroups: number;
  readonly directedLinkCount: number;
  readonly nids: readonly string[];
  readonly gids: readonly string[];
  readonly lEa: Int32Array;
  readonly lEb: Int32Array;
  readonly lAi: Int32Array;
  readonly lBi: Int32Array;
  readonly lAgi: Int32Array;
  readonly lBgi: Int32Array;
  readonly lAIg: Int32Array;
  readonly lBIg: Int32Array;
  readonly lFgStart: Int32Array;
  readonly lFgLen: Int32Array;
  readonly fgFlat: Int32Array;
  readonly lFgMaskLo: Int32Array;
  readonly lFgMaskHi: Int32Array;
  readonly gYBinLo: Int32Array;
  readonly gYBinHi: Int32Array;
  readonly gXBinLo: Int32Array;
  readonly gXBinHi: Int32Array;
  readonly binOcc: Int32Array;
  readonly ncx: Float64Array;
  readonly ncy: Float64Array;
  readonly nbValid: Uint8Array;
  nValidCount: number;
  readonly ny: NodeAxisView;
  readonly nx: NodeAxisView;
  readonly gx0: Float64Array;
  readonly gy0: Float64Array;
  readonly gx1: Float64Array;
  readonly gy1: Float64Array;
  readonly grx0: Float64Array;
  readonly gry0: Float64Array;
  readonly grx1: Float64Array;
  readonly gry1: Float64Array;
  readonly gValid: Uint8Array;
  readonly hb: BorderAxisView;
  readonly vb: BorderAxisView;
  E: number;
  readonly rIdx: Int32Array;
  readonly rSpan: Float64Array;
  readonly rXlo: Float64Array;
  readonly rYlo: Float64Array;
  readonly rXhi: Float64Array;
  readonly rYhi: Float64Array;
  readonly rX1: Float64Array;
  readonly rY1: Float64Array;
  readonly rX2: Float64Array;
  readonly rY2: Float64Array;
  readonly rLinkIdx: Int32Array;
  readonly ePoolStart: Int32Array;
  readonly ePoolEnd: Int32Array;
  readonly ePoolExtraStart: Int32Array;
  readonly ePoolExtraEnd: Int32Array;
  readonly eChosen: Int32Array;
  readonly eExpanded: Uint8Array;
  nCands: number;
  readonly cSc: Float64Array;
  readonly cLen: Float64Array;
  readonly cBends: Int32Array;
  readonly cNh: Int32Array;
  readonly cFl: Float64Array;
  readonly ch: CandSegAxis;
  readonly cv: CandSegAxis;
  readonly ah: ActiveSegAxis;
  readonly av: ActiveSegAxis;
  maxNodeH: number;
  readonly rrScore: Float64Array;
  readonly rrXc: Float64Array;
  readonly rrEi: Int32Array;
  readonly rrOrder: Int32Array;
  readonly eXc: Float64Array;
  readonly eXu: Int32Array;
}

// Locked estimator geometry & cost constants (100% parity with rev2/estimator/estimator.py)
const STATION_CENTER = 50.0;
const PORT_REACH = 12.0;
const RAIL_GAP = 7.0;
const NODE_HALF_W = 48.0;
const NODE_BOX_W = NODE_HALF_W * 2.0;
const NODE_TOP_OFF = 34.0;
const DETOUR_PAD = 14.0;
const SHRINK = 4.0;
const BORDER_CLEARANCE = 5.0;
const UNIT_PITCH = 212.0;

const BEND_COST = 45.0;
const THROUGH_EXTRA = 3.0;
const ALONG_BORDER_EXTRA = 1.5;
const CROSS_COST = 160.0;
const SHARED_CROSS_COST = 40.0;
const OWN_LABELS_COST = 30.0;
const NODE_BLOCK_COST = 5000.0;
const MAX_REROUTE_PASSES = 2;

const N_BINS = 64;
const BIN_MAX = N_BINS - 1;

// Module-level scalar return & active-edge registers (0 array allocation in hot loop)
let _xc = 0.0;
let _xu = 0;
let _li = 0;
let _ai = -1;
let _bi = -1;
let _fgS = 0;
let _fgE = 0;
let _fgMaskLo = 0;
let _fgMaskHi = 0;
let _x1 = 0.0;
let _y1 = 0.0;
let _x2 = 0.0;
let _y2 = 0.0;

function loadEdgeCtx(st: PreparedEstStructure, ei: number): void {
  const ri = st.rIdx[ei] as number;
  const li = st.rLinkIdx[ri] as number;
  _li = li;
  _ai = st.lAi[li] as number;
  _bi = st.lBi[li] as number;
  _fgS = st.lFgStart[li] as number;
  _fgE = _fgS + (st.lFgLen[li] as number);
  _fgMaskLo = st.lFgMaskLo[li] as number;
  _fgMaskHi = st.lFgMaskHi[li] as number;
  _x1 = st.rX1[ri] as number;
  _y1 = st.rY1[ri] as number;
  _x2 = st.rX2[ri] as number;
  _y2 = st.rY2[ri] as number;
}

// Tiny fixed buffers for unique sorted detour coordinates (max 16 per edge)
const _tmpX = new Float64Array(16);
const _tmpY = new Float64Array(16);

const makeNodeView = (n: number): NodeAxisView => ({
  id: new Int32Array(n),
  c0: new Float64Array(n),
  c1: new Float64Array(n),
  o0: new Float64Array(n),
  o1: new Float64Array(n),
});

const makeBorderView = (n: number): BorderAxisView => ({
  count: 0,
  coord: new Float64Array(n),
  o0: new Float64Array(n),
  o1: new Float64Array(n),
});

const makeCandSegAxis = (maxCands: number, maxCSegs: number): CandSegAxis => ({
  count: 0,
  start: new Int32Array(maxCands),
  cnt: new Uint8Array(maxCands),
  coord: new Float64Array(maxCSegs),
  lo: new Float64Array(maxCSegs),
  hi: new Float64Array(maxCSegs),
  s0: new Int8Array(maxCSegs),
  s1: new Int8Array(maxCSegs),
});

const makeActiveSegAxis = (maxE: number, maxSlots: number): ActiveSegAxis => ({
  cnt: new Uint8Array(maxE),
  coord: new Float64Array(maxSlots),
  lo: new Float64Array(maxSlots),
  hi: new Float64Array(maxSlots),
  s0: new Int8Array(maxSlots),
  s1: new Int8Array(maxSlots),
  ea: new Int32Array(maxSlots),
  eb: new Int32Array(maxSlots),
  ei: new Int32Array(maxSlots),
  bin: new Int32Array(maxSlots),
  prev: new Int32Array(maxSlots),
  next: new Int32Array(maxSlots),
  binHead: new Int32Array(N_BINS),
  masks: new Int32Array(4),
  min: 0.5,
  invBin: 1.5,
});

function addUniqueSorted(buf: Float64Array, len: number, val: number): number {
  for (let i = 0; i < len; i++) {
    if ((buf[i] as number) === val) return len;
  }
  if (len >= buf.length) return len;
  let pos = len;
  while (pos > 0 && (buf[pos - 1] as number) > val) {
    buf[pos] = buf[pos - 1] as number;
    pos--;
  }
  buf[pos] = val;
  return len + 1;
}

function parallelCross(
  lo: number,
  hi: number,
  s0: number,
  s1: number,
  hlo: number,
  hhi: number,
  hs0: number,
  hs1: number,
): boolean {
  return (
    (lo < hlo - 1e-6 &&
      hlo < hi - 1e-6 &&
      hi < hhi - 1e-6 &&
      hs0 !== 0 &&
      s1 !== 0 &&
      hs0 === s1) ||
    (hlo < lo - 1e-6 &&
      lo < hhi - 1e-6 &&
      hhi < hi - 1e-6 &&
      s0 !== 0 &&
      hs1 !== 0 &&
      s0 === hs1) ||
    (lo < hlo - 1e-6 && hhi < hi - 1e-6 && hs0 !== 0 && hs1 !== 0 && hs0 === -hs1) ||
    (hlo < lo - 1e-6 && hi < hhi - 1e-6 && s0 !== 0 && s1 !== 0 && s0 === -s1)
  );
}

/**
 * Extracts an `EstStructureEntry` from a `DavDocument`, deduplicating directed `from>to` links
 * across `doc.steps` (animations + statics), matching `worker_entry.ts:buildStructJson`.
 */
export function buildEstEntryFromDoc(doc: DavDocument): EstStructureEntry {
  const links = new Map<string, { from: string; to: string; animate: boolean }>();
  for (const s of doc.steps) {
    for (const a of s.animations) {
      links.set(`${a.from}>${a.to}`, { from: a.from, to: a.to, animate: true });
    }
    for (const st of s.statics) {
      const k = `${st.from}>${st.to}`;
      if (!links.has(k)) links.set(k, { from: st.from, to: st.to, animate: false });
    }
  }
  return {
    groups: doc.groups.map((g) => ({ id: g.id, parent: g.parentId ?? null })),
    nodes: doc.nodes.map((n) => ({ id: n.id, parent: n.parentId ?? null })),
    links: [...links.values()],
  };
}

export function prepareStructure(entry: EstStructureEntry): PreparedEstStructure {
  const gparent = new Map<string, string | null>(entry.groups.map((g) => [g.id, g.parent ?? null]));
  const nparent = new Map<string, string | null>(entry.nodes.map((n) => [n.id, n.parent ?? null]));
  const nids = entry.nodes.map((n) => n.id);
  const gids = entry.groups.map((g) => g.id);
  const nNodes = nids.length;
  const nGroups = gids.length;
  const nIdx = new Map<string, number>(nids.map((id, i) => [id, i]));
  const gIdx = new Map<string, number>(gids.map((id, i) => [id, i]));
  const epIdx = new Map<string, number>([
    ...[...nIdx.entries()],
    ...[...gIdx.entries()].map(([id, i]) => [id, nNodes + i] as const),
  ]);

  const ancestors = (id: string): Set<string> => {
    const out = new Set<string>();
    for (
      let g: string | null = gparent.has(id) ? id : (nparent.get(id) ?? null);
      g !== null;
      g = gparent.get(g) ?? null
    ) {
      out.add(g);
    }
    return out;
  };
  const descGroups = (gid: string): Set<string> => {
    const out = new Set<string>();
    const todo: string[] = [gid];
    while (todo.length > 0) {
      const g = todo.pop() as string;
      for (const [c, p] of gparent) {
        if (p === g && !out.has(c)) {
          out.add(c);
          todo.push(c);
        }
      }
    }
    return out;
  };

  const seen = new Set<string>();
  const links: PreparedLink[] = [];
  let fgTotal = 0;
  for (const l of entry.links) {
    const { from: a, to: b } = l;
    if (a === b) continue;
    const k = a < b ? `${a}\0${b}` : `${b}\0${a}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const ea = epIdx.get(a);
    const eb = epIdx.get(b);
    if (ea === undefined || eb === undefined) continue;
    const own = new Set<string>([...ancestors(a), ...ancestors(b)]);
    if (gparent.has(a)) for (const d of descGroups(a)) own.add(d);
    if (gparent.has(b)) for (const d of descGroups(b)) own.add(d);
    const fg: number[] = [];
    for (let gi = 0; gi < nGroups; gi++) {
      if (!own.has(gids[gi] as string)) fg.push(gi);
    }
    const ai = nIdx.get(a) ?? -1;
    const bi = nIdx.get(b) ?? -1;
    const agi = gIdx.get(a) ?? -1;
    const bgi = gIdx.get(b) ?? -1;
    const aPar = ai >= 0 ? (nparent.get(a) ?? null) : null;
    const bPar = bi >= 0 ? (nparent.get(b) ?? null) : null;
    fgTotal += fg.length;
    links.push({
      ea,
      eb,
      ai,
      bi,
      agi,
      bgi,
      aIg: aPar !== null ? (gIdx.get(aPar) ?? agi) : agi,
      bIg: bPar !== null ? (gIdx.get(bPar) ?? bgi) : bgi,
      fg: Int32Array.from(fg),
    });
  }

  const maxE = links.length;
  const lEa = new Int32Array(maxE);
  const lEb = new Int32Array(maxE);
  const lAi = new Int32Array(maxE);
  const lBi = new Int32Array(maxE);
  const lAgi = new Int32Array(maxE);
  const lBgi = new Int32Array(maxE);
  const lAIg = new Int32Array(maxE);
  const lBIg = new Int32Array(maxE);
  const lFgStart = new Int32Array(maxE);
  const lFgLen = new Int32Array(maxE);
  const fgFlat = new Int32Array(fgTotal);
  const lFgMaskLo = new Int32Array(maxE);
  const lFgMaskHi = new Int32Array(maxE);
  let foff = 0;
  for (let i = 0; i < maxE; i++) {
    const l = links[i] as PreparedLink;
    lEa[i] = l.ea;
    lEb[i] = l.eb;
    lAi[i] = l.ai;
    lBi[i] = l.bi;
    lAgi[i] = l.agi;
    lBgi[i] = l.bgi;
    lAIg[i] = l.aIg;
    lBIg[i] = l.bIg;
    lFgStart[i] = foff;
    lFgLen[i] = l.fg.length;
    fgFlat.set(l.fg, foff);
    if (nGroups <= 64) {
      let mLo = 0;
      let mHi = 0;
      for (let j = 0; j < l.fg.length; j++) {
        const gi = l.fg[j] as number;
        if (gi < 32) mLo |= 1 << gi;
        else mHi |= 1 << (gi - 32);
      }
      lFgMaskLo[i] = mLo;
      lFgMaskHi[i] = mHi;
    }
    foff += l.fg.length;
  }

  const maxCands = Math.max(64, maxE * 24 + 64);
  const maxCSegs = maxCands * 2;
  const maxActiveSlots = Math.max(4, maxE * 2);
  const maxBorders = Math.max(2, nGroups * 2);

  return {
    maxE,
    nNodes,
    nGroups,
    directedLinkCount: entry.links.length,
    nids,
    gids,
    lEa,
    lEb,
    lAi,
    lBi,
    lAgi,
    lBgi,
    lAIg,
    lBIg,
    lFgStart,
    lFgLen,
    fgFlat,
    lFgMaskLo,
    lFgMaskHi,
    gYBinLo: new Int32Array(N_BINS),
    gYBinHi: new Int32Array(N_BINS),
    gXBinLo: new Int32Array(N_BINS),
    gXBinHi: new Int32Array(N_BINS),
    binOcc: new Int32Array(8),
    ncx: new Float64Array(nNodes),
    ncy: new Float64Array(nNodes),
    nbValid: new Uint8Array(nNodes),
    nValidCount: 0,
    ny: makeNodeView(nNodes),
    nx: makeNodeView(nNodes),
    gx0: new Float64Array(nGroups),
    gy0: new Float64Array(nGroups),
    gx1: new Float64Array(nGroups),
    gy1: new Float64Array(nGroups),
    grx0: new Float64Array(nGroups),
    gry0: new Float64Array(nGroups),
    grx1: new Float64Array(nGroups),
    gry1: new Float64Array(nGroups),
    gValid: new Uint8Array(nGroups),
    hb: makeBorderView(maxBorders),
    vb: makeBorderView(maxBorders),
    E: 0,
    rIdx: new Int32Array(maxE),
    rSpan: new Float64Array(maxE),
    rXlo: new Float64Array(maxE),
    rYlo: new Float64Array(maxE),
    rXhi: new Float64Array(maxE),
    rYhi: new Float64Array(maxE),
    rX1: new Float64Array(maxE),
    rY1: new Float64Array(maxE),
    rX2: new Float64Array(maxE),
    rY2: new Float64Array(maxE),
    rLinkIdx: new Int32Array(maxE),
    ePoolStart: new Int32Array(maxE),
    ePoolEnd: new Int32Array(maxE),
    ePoolExtraStart: new Int32Array(maxE),
    ePoolExtraEnd: new Int32Array(maxE),
    eChosen: new Int32Array(maxE),
    eExpanded: new Uint8Array(maxE),
    nCands: 0,
    cSc: new Float64Array(maxCands),
    cLen: new Float64Array(maxCands),
    cBends: new Int32Array(maxCands),
    cNh: new Int32Array(maxCands),
    cFl: new Float64Array(maxCands),
    ch: makeCandSegAxis(maxCands, maxCSegs),
    cv: makeCandSegAxis(maxCands, maxCSegs),
    ah: makeActiveSegAxis(maxE, maxActiveSlots),
    av: makeActiveSegAxis(maxE, maxActiveSlots),
    maxNodeH: 0.0,
    rrScore: new Float64Array(maxE),
    rrXc: new Float64Array(maxE),
    rrEi: new Int32Array(maxE),
    rrOrder: new Int32Array(maxE),
    eXc: new Float64Array(maxE),
    eXu: new Int32Array(maxE),
  };
}

function binOf(val: number, minV: number, invBin: number): number {
  const b = ((val - minV) * invBin) | 0;
  return b < 0 ? 0 : Math.min(b, BIN_MAX);
}

function upperBound(arr: Float64Array, count: number, val: number): number {
  let l = 0;
  let r = count;
  while (l < r) {
    const m = (l + r) >>> 1;
    if ((arr[m] as number) <= val) l = m + 1;
    else r = m;
  }
  return l;
}

function emitSeg(
  ax: CandSegAxis,
  coord: number,
  p1: number,
  p2: number,
  endS1: number,
  endS2: number,
): number {
  const idx = ax.count++;
  ax.coord[idx] = coord;
  if (p1 < p2) {
    ax.lo[idx] = p1;
    ax.hi[idx] = p2;
    ax.s0[idx] = endS1;
    ax.s1[idx] = endS2;
  } else {
    ax.lo[idx] = p2;
    ax.hi[idx] = p1;
    ax.s0[idx] = endS2;
    ax.s1[idx] = endS1;
  }
  return idx;
}

let _cLen = 0.0;
let _cNh = 0;
let _cFl = 0.0;
let _cBl = 0.0;

function scanCandAxis(
  st: PreparedEstStructure,
  isH: boolean,
  cStart: number,
  cCnt: number,
): void {
  const seg = isH ? st.ch : st.cv;
  const segCoord = seg.coord;
  const segLo = seg.lo;
  const segHi = seg.hi;
  const nv = isH ? st.ny : st.nx;
  const nvC0 = nv.c0;
  const nvC1 = nv.c1;
  const nvO0 = nv.o0;
  const nvO1 = nv.o1;
  const nvId = nv.id;
  const nValid = st.nValidCount;
  const bv = isH ? st.hb : st.vb;
  const bvCoord = bv.coord;
  const bvO0 = bv.o0;
  const bvO1 = bv.o1;
  const bvCount = bv.count;
  const nodeCutSpan = isH ? st.maxNodeH : NODE_BOX_W;
  const gC0 = isH ? st.gy0 : st.gx0;
  const gC1 = isH ? st.gy1 : st.gx1;
  const gO0 = isH ? st.gx0 : st.gy0;
  const gO1 = isH ? st.gx1 : st.gy1;
  const fgFlat = st.fgFlat;
  const end1 = isH ? _y1 : _x1;
  const end2 = isH ? _y2 : _x2;
  const nvFirst = nValid > 0 ? (nvC0[0] as number) : Number.POSITIVE_INFINITY;
  const bvFirst = bvCount > 0 ? (bvCoord[0] as number) : Number.POSITIVE_INFINITY;
  const bvLast = bvCount > 0 ? (bvCoord[bvCount - 1] as number) : Number.NEGATIVE_INFINITY;
  const ax = isH ? st.ah : st.av;
  const cMin = ax.min;
  const cInv = ax.invBin;
  const useGroupMask = st.nGroups <= 64;
  const gBinLo = isH ? st.gYBinLo : st.gXBinLo;
  const gBinHi = isH ? st.gYBinHi : st.gXBinHi;
  const binOcc = st.binOcc;
  const bOccLo = (isH ? binOcc[0] : binOcc[2]) as number;
  const bOccHi = (isH ? binOcc[1] : binOcc[3]) as number;
  const nOccLo = (isH ? binOcc[4] : binOcc[6]) as number;
  const nOccHi = (isH ? binOcc[5] : binOcc[7]) as number;
  const fgMLo = _fgMaskLo;
  const fgMHi = _fgMaskHi;

  for (let k = cStart, kend = cStart + cCnt; k < kend; k++) {
    const c = segCoord[k] as number;
    const lo = segLo[k] as number;
    const hi = segHi[k] as number;
    _cLen += hi - lo;
    let cb = ((c - cMin) * cInv) | 0;
    if (cb < 0) cb = 0;
    else if (cb > BIN_MAX) cb = BIN_MAX;
    const cbBit = cb < 32 ? 1 << cb : 1 << (cb - 32);
    if (nValid > 0 && ((cb < 32 ? nOccLo : nOccHi) & cbBit) !== 0 && c > nvFirst) {
      const l = upperBound(nvC0, nValid, c - nodeCutSpan - 1e-6);
      for (let ni = l; ni < nValid; ni++) {
        if ((nvC0[ni] as number) >= c) break;
        if (c < (nvC1[ni] as number) && (nvO1[ni] as number) > lo && (nvO0[ni] as number) < hi) {
          const id = nvId[ni] as number;
          if (id !== _ai && id !== _bi) _cNh++;
        }
      }
    }
    if (useGroupMask) {
      for (let half = 0; half < 2; half++) {
        let bits =
          half === 0
            ? fgMLo & (gBinLo[cb] as number)
            : fgMHi !== 0
              ? fgMHi & (gBinHi[cb] as number)
              : 0;
        const off = half === 0 ? 0 : 32;
        while (bits !== 0) {
          const bit = 31 - Math.clz32(bits);
          bits ^= 1 << bit;
          const gi = off + bit;
          if ((gC0[gi] as number) < c && c < (gC1[gi] as number)) {
            const ov = Math.min(hi, gO1[gi] as number) - Math.max(lo, gO0[gi] as number);
            if (ov > 0) _cFl += ov;
          }
        }
      }
    } else {
      for (let j = _fgS; j < _fgE; j++) {
        const gi = fgFlat[j] as number;
        if ((gC0[gi] as number) < c && c < (gC1[gi] as number)) {
          const ov = Math.min(hi, gO1[gi] as number) - Math.max(lo, gO0[gi] as number);
          if (ov > 0) _cFl += ov;
        }
      }
    }
    if (
      bvCount > 0 &&
      (cb < 32 ? bOccLo & (1 << cb) : bOccHi & (1 << (cb - 32))) !== 0 &&
      c + BORDER_CLEARANCE > bvFirst &&
      c - BORDER_CLEARANCE < bvLast &&
      Math.abs(c - end1) >= 1e-3 &&
      Math.abs(c - end2) >= 1e-3
    ) {
      const l = upperBound(bvCoord, bvCount, c - BORDER_CLEARANCE);
      const cMax = c + BORDER_CLEARANCE;
      for (let j = l; j < bvCount; j++) {
        if ((bvCoord[j] as number) >= cMax) break;
        const ov = Math.min(hi, bvO1[j] as number) - Math.max(lo, bvO0[j] as number);
        if (ov > 0) _cBl += ov;
      }
    }
  }
}

function commitCand(
  st: PreparedEstStructure,
  hStart: number,
  hCnt: number,
  vStart: number,
  vCnt: number,
  bends: number,
  own: number,
): number {
  _cLen = 0.0;
  _cNh = 0;
  _cFl = 0.0;
  _cBl = 0.0;
  if (hCnt > 0) scanCandAxis(st, true, hStart, hCnt);
  if (vCnt > 0) scanCandAxis(st, false, vStart, vCnt);

  const ci = st.nCands++;
  st.cSc[ci] =
    _cLen +
    bends * BEND_COST +
    _cNh * NODE_BLOCK_COST +
    _cFl * THROUGH_EXTRA +
    _cBl * ALONG_BORDER_EXTRA +
    own;
  st.cLen[ci] = _cLen;
  st.cBends[ci] = bends;
  st.cNh[ci] = _cNh;
  st.cFl[ci] = _cFl;
  st.ch.start[ci] = hStart;
  st.ch.cnt[ci] = hCnt;
  st.cv.start[ci] = vStart;
  st.cv.cnt[ci] = vCnt;
  return ci;
}

function pushU(st: PreparedEstStructure, isH: boolean, u: number): number {
  const p1 = isH ? _x1 : _y1;
  const p2 = isH ? _x2 : _y2;
  const q1 = isH ? _y1 : _x1;
  const q2 = isH ? _y2 : _x2;
  const mAx = isH ? st.ch : st.cv;
  const cAx = isH ? st.cv : st.ch;
  const dp = p1 < p2 ? 1 : -1;
  const ms = emitSeg(mAx, u, p1, p2, q1 > u ? 1 : -1, q2 > u ? 1 : -1);
  const cs = cAx.count;
  let cc = 0;
  if (Math.abs(u - q1) > 1e-6) {
    emitSeg(cAx, p1, q1, u, 0, dp);
    cc++;
  }
  if (Math.abs(u - q2) > 1e-6) {
    emitSeg(cAx, p2, q2, u, 0, -dp);
    cc++;
  }
  const own = isH ? (u > _y1 ? OWN_LABELS_COST : 0) + (_y2 < u ? OWN_LABELS_COST : 0) : 0;
  return commitCand(st, isH ? ms : cs, isH ? 1 : cc, isH ? cs : ms, isH ? cc : 1, 2, own);
}

function pushL(st: PreparedEstStructure, hFirst: boolean): number {
  const dy = _y2 > _y1 ? 1 : -1;
  const dx = _x2 > _x1 ? 1 : -1;
  const hs = emitSeg(st.ch, hFirst ? _y1 : _y2, _x1, _x2, hFirst ? 0 : -dy, hFirst ? dy : 0);
  const vs = emitSeg(st.cv, hFirst ? _x2 : _x1, _y1, _y2, hFirst ? -dx : 0, hFirst ? 0 : dx);
  return commitCand(st, hs, 1, vs, 1, 1, (hFirst ? _y2 < _y1 : _y2 > _y1) ? OWN_LABELS_COST : 0);
}

function pushZ(st: PreparedEstStructure, hEnds: boolean, mid: number): number {
  const p1 = hEnds ? _x1 : _y1;
  const p2 = hEnds ? _x2 : _y2;
  const q1 = hEnds ? _y1 : _x1;
  const q2 = hEnds ? _y2 : _x2;
  const eAx = hEnds ? st.ch : st.cv;
  const mAx = hEnds ? st.cv : st.ch;
  const dq = q2 > q1 ? 1 : -1;
  const es = eAx.count;
  let ec = 0;
  if (Math.abs(mid - p1) > 1e-6) {
    emitSeg(eAx, q1, p1, mid, 0, dq);
    ec++;
  }
  if (Math.abs(p2 - mid) > 1e-6) {
    emitSeg(eAx, q2, mid, p2, -dq, 0);
    ec++;
  }
  const ms = emitSeg(mAx, mid, q1, q2, mid > p1 ? -1 : 1, p2 > mid ? 1 : -1);
  const own = hEnds ? 0 : (mid > _y1 ? OWN_LABELS_COST : 0) + (_y2 < mid ? OWN_LABELS_COST : 0);
  return commitCand(st, hEnds ? es : ms, hEnds ? ec : 1, hEnds ? ms : es, hEnds ? 1 : ec, 2, own);
}

function addActiveAxis(
  cAx: CandSegAxis,
  aAx: ActiveSegAxis,
  ci: number,
  ea: number,
  eb: number,
  ei: number,
): void {
  const baseSlot = ei << 1;
  const cnt = cAx.cnt[ci] as number;
  aAx.cnt[ei] = cnt;
  const start = cAx.start[ci] as number;
  for (let k = 0; k < cnt; k++) {
    const slot = baseSlot + k;
    const src = start + k;
    const c = cAx.coord[src] as number;
    aAx.coord[slot] = c;
    aAx.lo[slot] = cAx.lo[src] as number;
    aAx.hi[slot] = cAx.hi[src] as number;
    aAx.s0[slot] = cAx.s0[src] as number;
    aAx.s1[slot] = cAx.s1[src] as number;
    aAx.ea[slot] = ea;
    aAx.eb[slot] = eb;
    aAx.ei[slot] = ei;
    const b = binOf(c, aAx.min, aAx.invBin);
    aAx.bin[slot] = b;
    const head = aAx.binHead[b] as number;
    aAx.prev[slot] = -1;
    aAx.next[slot] = head;
    const masks = aAx.masks;
    if (head !== -1) aAx.prev[head] = slot;
    else if (b < 32) masks[0] = (masks[0] as number) | (1 << b);
    else masks[1] = (masks[1] as number) | (1 << (b - 32));
    if (b < 32) masks[2] = (masks[2] as number) | (1 << b);
    else masks[3] = (masks[3] as number) | (1 << (b - 32));
    aAx.binHead[b] = slot;
  }
}

function removeActiveAxis(aAx: ActiveSegAxis, ei: number): void {
  const baseSlot = ei << 1;
  const cnt = aAx.cnt[ei] as number;
  const masks = aAx.masks;
  for (let k = 0; k < cnt; k++) {
    const slot = baseSlot + k;
    const prev = aAx.prev[slot] as number;
    const next = aAx.next[slot] as number;
    const b = aAx.bin[slot] as number;
    if (b < 32) masks[2] = (masks[2] as number) | (1 << b);
    else masks[3] = (masks[3] as number) | (1 << (b - 32));
    if (prev !== -1) aAx.next[prev] = next;
    else {
      aAx.binHead[b] = next;
      if (next === -1) {
        if (b < 32) masks[0] = (masks[0] as number) & ~(1 << b);
        else masks[1] = (masks[1] as number) & ~(1 << (b - 32));
      }
    }
    if (next !== -1) aAx.prev[next] = prev;
  }
  aAx.cnt[ei] = 0;
}

function halfMask(b0: number, b1: number, occLo: number, occHi: number, half: number): number {
  if (half === 0) {
    if (b0 >= 32) return 0;
    const hi0 = Math.min(b1, 31);
    return occLo & (-1 >>> (31 - hi0)) & (-1 << b0);
  }
  if (b1 < 32) return 0;
  const lo32 = b0 > 32 ? b0 - 32 : 0;
  return occHi & (-1 >>> (31 - (b1 - 32))) & (-1 << lo32);
}

function rangeIntersectsMask(b0: number, b1: number, maskLo: number, maskHi: number): boolean {
  return (
    halfMask(b0, b1, maskLo, maskHi, 0) !== 0 || halfMask(b0, b1, maskLo, maskHi, 1) !== 0
  );
}

function candAxisTouchesDirty(
  cAx: CandSegAxis,
  sAx: ActiveSegAxis,
  oAx: ActiveSegAxis,
  ci: number,
  sDirtyLo: number,
  sDirtyHi: number,
  oDirtyLo: number,
  oDirtyHi: number,
): boolean {
  const cStart = cAx.start[ci] as number;
  const kend = cStart + (cAx.cnt[ci] as number);
  const oMin = oAx.min;
  const oInv = oAx.invBin;
  const sMin = sAx.min;
  const sInv = sAx.invBin;
  for (let k = cStart; k < kend; k++) {
    const ob0 = binOf(cAx.lo[k] as number, oMin, oInv);
    const ob1 = binOf(cAx.hi[k] as number, oMin, oInv);
    if (rangeIntersectsMask(ob0, ob1, oDirtyLo, oDirtyHi)) return true;
    const c = cAx.coord[k] as number;
    const sb0 = binOf(c - RAIL_GAP, sMin, sInv);
    const sb1 = binOf(c + RAIL_GAP, sMin, sInv);
    if (rangeIntersectsMask(sb0, sb1, sDirtyLo, sDirtyHi)) return true;
  }
  return false;
}

function candTouchesDirty(
  st: PreparedEstStructure,
  ci: number,
  ahDirtyLo: number,
  ahDirtyHi: number,
  avDirtyLo: number,
  avDirtyHi: number,
): boolean {
  return (
    candAxisTouchesDirty(st.ch, st.ah, st.av, ci, ahDirtyLo, ahDirtyHi, avDirtyLo, avDirtyHi) ||
    candAxisTouchesDirty(st.cv, st.av, st.ah, ci, avDirtyLo, avDirtyHi, ahDirtyLo, ahDirtyHi)
  );
}

function scanCrossAxis(
  cAx: CandSegAxis,
  sAx: ActiveSegAxis,
  oAx: ActiveSegAxis,
  ci: number,
  ea: number,
  eb: number,
  skipEi: number,
  limit: number,
): boolean {
  const cStart = cAx.start[ci] as number;
  const kend = cStart + (cAx.cnt[ci] as number);
  const cCoord = cAx.coord;
  const cLo = cAx.lo;
  const cHi = cAx.hi;
  const cS0 = cAx.s0;
  const cS1 = cAx.s1;
  const oMin = oAx.min;
  const oInv = oAx.invBin;
  const oHead = oAx.binHead;
  const oNext = oAx.next;
  const oEi = oAx.ei;
  const oCoord = oAx.coord;
  const oLo = oAx.lo;
  const oHi = oAx.hi;
  const oEa = oAx.ea;
  const oEb = oAx.eb;
  const sMin = sAx.min;
  const sInv = sAx.invBin;
  const sHead = sAx.binHead;
  const sNext = sAx.next;
  const sEi = sAx.ei;
  const sCoord = sAx.coord;
  const sLo = sAx.lo;
  const sHi = sAx.hi;
  const sS0 = sAx.s0;
  const sS1 = sAx.s1;
  const sEa = sAx.ea;
  const sEb = sAx.eb;
  const oOccLo = oAx.masks[0] as number;
  const oOccHi = oAx.masks[1] as number;
  const sOccLo = sAx.masks[0] as number;
  const sOccHi = sAx.masks[1] as number;

  for (let k = cStart; k < kend; k++) {
    const c = cCoord[k] as number;
    const lo = cLo[k] as number;
    const hi = cHi[k] as number;
    const s0 = cS0[k] as number;
    const s1 = cS1[k] as number;
    if ((oOccLo | oOccHi) !== 0) {
      const ob0 = binOf(lo, oMin, oInv);
      const ob1 = binOf(hi, oMin, oInv);
      for (let half = 0; half < 2; half++) {
        let bits = halfMask(ob0, ob1, oOccLo, oOccHi, half);
        const off = half === 0 ? 0 : 32;
        while (bits !== 0) {
          const bit = 31 - Math.clz32(bits);
          bits ^= 1 << bit;
          const b = off + bit;
          for (let m = oHead[b] as number; m !== -1; m = oNext[m] as number) {
            if ((oEi[m] as number) !== skipEi) {
              const oc = oCoord[m] as number;
              if (lo < oc && oc < hi && (oLo[m] as number) < c && c < (oHi[m] as number)) {
                const mea = oEa[m] as number;
                const meb = oEb[m] as number;
                if (mea === ea || mea === eb || meb === ea || meb === eb) _xc += SHARED_CROSS_COST;
                else {
                  _xc += CROSS_COST;
                  _xu++;
                }
                if (_xc >= limit) return true;
              }
            }
          }
        }
      }
    }
    if ((sOccLo | sOccHi) !== 0) {
      const sb0 = binOf(c - RAIL_GAP, sMin, sInv);
      const sb1 = binOf(c + RAIL_GAP, sMin, sInv);
      for (let b = sb0; b <= sb1; b++) {
        if ((b < 32 ? sOccLo & (1 << b) : sOccHi & (1 << (b - 32))) === 0) continue;
        for (let m = sHead[b] as number; m !== -1; m = sNext[m] as number) {
          if ((sEi[m] as number) !== skipEi) {
            const dc = c - (sCoord[m] as number);
            if (
              dc > -RAIL_GAP &&
              dc < RAIL_GAP &&
              (sHi[m] as number) > lo + 1e-6 &&
              hi > (sLo[m] as number) + 1e-6 &&
              parallelCross(
                lo,
                hi,
                s0,
                s1,
                sLo[m] as number,
                sHi[m] as number,
                sS0[m] as number,
                sS1[m] as number,
              )
            ) {
              const mea = sEa[m] as number;
              const meb = sEb[m] as number;
              if (mea === ea || mea === eb || meb === ea || meb === eb) _xc += SHARED_CROSS_COST;
              else {
                _xc += CROSS_COST;
                _xu++;
              }
              if (_xc >= limit) return true;
            }
          }
        }
      }
    }
  }
  return false;
}

function crossScoreCand(
  st: PreparedEstStructure,
  ci: number,
  ea: number,
  eb: number,
  skipEi: number,
  limit: number,
): void {
  _xc = 0.0;
  _xu = 0;
  const hc = st.ch.cnt[ci] as number;
  if (hc > 0 && scanCrossAxis(st.ch, st.ah, st.av, ci, ea, eb, skipEi, limit)) return;
  if ((st.cv.cnt[ci] as number) > 0) {
    scanCrossAxis(st.cv, st.av, st.ah, ci, ea, eb, skipEi, limit);
  }
}

let _obsLo = Number.POSITIVE_INFINITY;
let _obsHi = Number.NEGATIVE_INFINITY;

function scanObsAxis(
  st: PreparedEstStructure,
  isH: boolean,
  cVal: number,
  oLo: number,
  oHi: number,
): void {
  const nv = isH ? st.ny : st.nx;
  const gC0 = isH ? st.gy0 : st.gx0;
  const gC1 = isH ? st.gy1 : st.gx1;
  const gO0 = isH ? st.gx0 : st.gy0;
  const gO1 = isH ? st.gx1 : st.gy1;
  const nodeCutSpan = isH ? st.maxNodeH : NODE_BOX_W;
  let bLo = Number.POSITIVE_INFINITY;
  let bHi = Number.NEGATIVE_INFINITY;
  if (st.nValidCount > 0) {
    const l = upperBound(nv.c0, st.nValidCount, cVal - nodeCutSpan - 1e-6);
    for (let ni = l; ni < st.nValidCount; ni++) {
      const c0 = nv.c0[ni] as number;
      if (c0 >= cVal) break;
      const c1 = nv.c1[ni] as number;
      if (cVal < c1 && (nv.o1[ni] as number) > oLo && (nv.o0[ni] as number) < oHi) {
        const id = nv.id[ni] as number;
        if (id !== _ai && id !== _bi) {
          if (c0 < bLo) bLo = c0;
          if (c1 > bHi) bHi = c1;
        }
      }
    }
  }
  for (let j = _fgS; j < _fgE; j++) {
    const gi = st.fgFlat[j] as number;
    if (
      (gC0[gi] as number) < cVal &&
      cVal < (gC1[gi] as number) &&
      (gO1[gi] as number) > oLo &&
      (gO0[gi] as number) < oHi
    ) {
      if ((gC0[gi] as number) < bLo) bLo = gC0[gi] as number;
      if ((gC1[gi] as number) > bHi) bHi = gC1[gi] as number;
    }
  }
  _obsLo = bLo;
  _obsHi = bHi;
}

let _detourNX = 0;
let _detourNY = 0;

function addBorderDetourCoords(st: PreparedEstStructure, ig: number, px: number, py: number): void {
  if (px > (st.grx1[ig] as number))
    _detourNX = addUniqueSorted(_tmpX, _detourNX, (st.grx1[ig] as number) + DETOUR_PAD);
  else if (px < (st.grx0[ig] as number))
    _detourNX = addUniqueSorted(_tmpX, _detourNX, (st.grx0[ig] as number) - DETOUR_PAD);
  if (py > (st.gry1[ig] as number))
    _detourNY = addUniqueSorted(_tmpY, _detourNY, (st.gry1[ig] as number) + DETOUR_PAD);
  else if (py < (st.gry0[ig] as number))
    _detourNY = addUniqueSorted(_tmpY, _detourNY, (st.gry0[ig] as number) - DETOUR_PAD);
}

function buildExtraFor(st: PreparedEstStructure, ei: number): void {
  loadEdgeCtx(st, ei);
  const li = _li;
  const startC = st.nCands;

  if (Math.abs(_y2 - _y1) <= PORT_REACH) {
    const ym = (_y1 + _y2) * 0.5;
    scanObsAxis(st, true, ym, Math.min(_x1, _x2), Math.max(_x1, _x2));
    const byLo = Number.isFinite(_obsLo) ? _obsLo : ym - NODE_TOP_OFF;
    const byHi = Number.isFinite(_obsLo) ? _obsHi : ym + 68.0;
    pushU(st, true, byLo - DETOUR_PAD);
    pushU(st, true, byHi + DETOUR_PAD);
  } else if (Math.abs(_x2 - _x1) <= PORT_REACH) {
    const xm = (_x1 + _x2) * 0.5;
    scanObsAxis(st, false, xm, Math.min(_y1, _y2), Math.max(_y1, _y2));
    const bxLo = Number.isFinite(_obsLo) ? _obsLo : xm - NODE_HALF_W;
    const bxHi = Number.isFinite(_obsLo) ? _obsHi : xm + NODE_HALF_W;
    pushU(st, false, bxLo - DETOUR_PAD);
    pushU(st, false, bxHi + DETOUR_PAD);
  } else {
    pushZ(st, true, (_x1 + _x2) * 0.5);
    pushZ(st, false, (_y1 + _y2) * 0.5);
    const xlo = Math.min(_x1, _x2);
    const xhi = Math.max(_x1, _x2);
    const ylo = Math.min(_y1, _y2);
    const yhi = Math.max(_y1, _y2);
    let nX = 0;
    let nY = 0;
    for (let leg = 0; leg < 2; leg++) {
      scanObsAxis(st, false, leg === 0 ? _x1 : _x2, ylo, yhi);
      if (Number.isFinite(_obsLo)) {
        nX = addUniqueSorted(
          _tmpX,
          addUniqueSorted(_tmpX, nX, _obsLo - DETOUR_PAD),
          _obsHi + DETOUR_PAD,
        );
      }
      scanObsAxis(st, true, leg === 0 ? _y1 : _y2, xlo, xhi);
      if (Number.isFinite(_obsLo)) {
        nY = addUniqueSorted(
          _tmpY,
          addUniqueSorted(_tmpY, nY, _obsLo - DETOUR_PAD),
          _obsHi + DETOUR_PAD,
        );
      }
    }
    const aIg = st.lAIg[li] as number;
    const bIg = st.lBIg[li] as number;
    _detourNX = nX;
    _detourNY = nY;
    if (aIg >= 0 && aIg !== bIg && (st.gValid[aIg] as number) !== 0) {
      addBorderDetourCoords(st, aIg, _x2, _y2);
    }
    if (bIg >= 0 && bIg !== aIg && (st.gValid[bIg] as number) !== 0) {
      addBorderDetourCoords(st, bIg, _x1, _y1);
    }
    for (let i = 0; i < _detourNX; i++) pushZ(st, true, _tmpX[i] as number);
    for (let i = 0; i < _detourNY; i++) pushZ(st, false, _tmpY[i] as number);
  }
  st.ePoolExtraStart[ei] = startC;
  st.ePoolExtraEnd[ei] = st.nCands;
  st.eExpanded[ei] = 1;
}

function insertNodeView(
  nv: NodeAxisView,
  nvc: number,
  id: number,
  c0: number,
  c1: number,
  o0: number,
  o1: number,
): void {
  let j = nvc;
  while (j > 0 && (nv.c0[j - 1] as number) > c0) {
    nv.id[j] = nv.id[j - 1] as number;
    nv.c0[j] = nv.c0[j - 1] as number;
    nv.c1[j] = nv.c1[j - 1] as number;
    nv.o0[j] = nv.o0[j - 1] as number;
    nv.o1[j] = nv.o1[j - 1] as number;
    j--;
  }
  nv.id[j] = id;
  nv.c0[j] = c0;
  nv.c1[j] = c1;
  nv.o0[j] = o0;
  nv.o1[j] = o1;
}

function insertBorderPair(
  bv: BorderAxisView,
  cA: number,
  cB: number,
  o0: number,
  o1: number,
): void {
  for (let k = 0; k < 2; k++) {
    const cv = k === 0 ? cA : cB;
    let j = bv.count++;
    while (j > 0 && (bv.coord[j - 1] as number) > cv) {
      bv.coord[j] = bv.coord[j - 1] as number;
      bv.o0[j] = bv.o0[j - 1] as number;
      bv.o1[j] = bv.o1[j - 1] as number;
      j--;
    }
    bv.coord[j] = cv;
    bv.o0[j] = o0;
    bv.o1[j] = o1;
  }
}

const closestIntervalPts = (
  a0: number,
  a1: number,
  b0: number,
  b1: number,
): readonly [number, number] => {
  const lo = Math.max(a0, b0);
  const hi = Math.min(a1, b1);
  if (lo <= hi) {
    const m = (lo + hi) * 0.5;
    return [m, m];
  }
  return a1 < b0 ? [a1, b0] : [a0, b1];
};

function sortRoutedEdges(st: PreparedEstStructure, E: number): void {
  const { rIdx, rSpan, rXlo, rYlo, rXhi, rYhi } = st;
  for (let i = 1; i < E; i++) {
    const key = rIdx[i] as number;
    const kSpan = rSpan[key] as number;
    const kXlo = rXlo[key] as number;
    const kYlo = rYlo[key] as number;
    const kXhi = rXhi[key] as number;
    const kYhi = rYhi[key] as number;
    let j = i - 1;
    while (j >= 0) {
      const o = rIdx[j] as number;
      const cmp =
        (rSpan[o] as number) - kSpan ||
        (rXlo[o] as number) - kXlo ||
        (rYlo[o] as number) - kYlo ||
        (rXhi[o] as number) - kXhi ||
        (rYhi[o] as number) - kYhi;
      if (cmp > 0) {
        rIdx[j + 1] = o;
        j--;
      } else {
        break;
      }
    }
    rIdx[j + 1] = key;
  }
}

function rerouteEstimatedEdges(st: PreparedEstStructure, E: number, reroute: number): void {
  let prevAhDirtyLo = -1;
  let prevAhDirtyHi = -1;
  let prevAvDirtyLo = -1;
  let prevAvDirtyHi = -1;
  for (let pass = 0; pass < reroute; pass++) {
    let changed = false;
    let nRR = 0;
    for (let ei = 0; ei < E; ei++) {
      const ri = st.rIdx[ei] as number;
      const li = st.rLinkIdx[ri] as number;
      const curCi = st.eChosen[ei] as number;
      if (
        pass === 0 ||
        candTouchesDirty(st, curCi, prevAhDirtyLo, prevAhDirtyHi, prevAvDirtyLo, prevAvDirtyHi)
      ) {
        crossScoreCand(st, curCi, st.lEa[li] as number, st.lEb[li] as number, ei, 1e18);
        st.eXc[ei] = _xc;
        st.eXu[ei] = _xu;
      } else {
        _xc = st.eXc[ei] as number;
        _xu = st.eXu[ei] as number;
      }
      if (_xu > 0) {
        st.rrScore[nRR] = -(
          _xu * 300.0 +
          (st.cBends[curCi] as number) * 40.0 +
          (st.rSpan[ri] as number)
        );
        st.rrXc[nRR] = _xc;
        st.rrEi[nRR] = ei;
        st.rrOrder[nRR] = nRR;
        nRR++;
      }
    }
    for (let i = 1; i < nRR; i++) {
      const k = st.rrOrder[i] as number;
      const ks = st.rrScore[k] as number;
      const kei = st.rrEi[k] as number;
      let j = i - 1;
      while (j >= 0) {
        const o = st.rrOrder[j] as number;
        if (
          (st.rrScore[o] as number) > ks ||
          ((st.rrScore[o] as number) === ks && (st.rrEi[o] as number) > kei)
        ) {
          st.rrOrder[j + 1] = o;
          j--;
        } else {
          break;
        }
      }
      st.rrOrder[j + 1] = k;
    }

    st.ah.masks[2] = 0;
    st.ah.masks[3] = 0;
    st.av.masks[2] = 0;
    st.av.masks[3] = 0;

    for (let oi = 0; oi < nRR; oi++) {
      const slot = st.rrOrder[oi] as number;
      const ei = st.rrEi[slot] as number;
      const li = st.rLinkIdx[st.rIdx[ei] as number] as number;
      const ea = st.lEa[li] as number;
      const eb = st.lEb[li] as number;
      const curCi = st.eChosen[ei] as number;
      let curXc: number;
      if (
        changed &&
        candTouchesDirty(
          st,
          curCi,
          st.ah.masks[2] as number,
          st.ah.masks[3] as number,
          st.av.masks[2] as number,
          st.av.masks[3] as number,
        )
      ) {
        crossScoreCand(st, curCi, ea, eb, ei, 1e18);
        if (_xu === 0) continue;
        curXc = _xc;
      } else {
        curXc = st.rrXc[slot] as number;
      }
      if ((st.eExpanded[ei] as number) === 0) buildExtraFor(st, ei);

      let bestTot = (st.cSc[curCi] as number) + curXc;
      let bestCi = curCi;
      for (let passPool = 0; passPool < 2; passPool++) {
        const s0 = (passPool === 0 ? st.ePoolStart[ei] : st.ePoolExtraStart[ei]) as number;
        const s1 = (passPool === 0 ? st.ePoolEnd[ei] : st.ePoolExtraEnd[ei]) as number;
        for (let ci = s0; ci < s1; ci++) {
          if (ci === curCi) continue;
          const sc = st.cSc[ci] as number;
          if (sc >= bestTot) continue;
          crossScoreCand(st, ci, ea, eb, ei, bestTot - sc);
          if (sc + _xc < bestTot) {
            bestTot = sc + _xc;
            bestCi = ci;
          }
        }
      }
      if (bestCi !== curCi) {
        st.eChosen[ei] = bestCi;
        removeActiveAxis(st.ah, ei);
        removeActiveAxis(st.av, ei);
        addActiveAxis(st.ch, st.ah, bestCi, ea, eb, ei);
        addActiveAxis(st.cv, st.av, bestCi, ea, eb, ei);
        changed = true;
      }
    }
    if (!changed) break;
    prevAhDirtyLo = st.ah.masks[2] as number;
    prevAhDirtyHi = st.ah.masks[3] as number;
    prevAvDirtyLo = st.av.masks[2] as number;
    prevAvDirtyHi = st.av.masks[3] as number;
  }
}

export function estimate(
  layout: Layout,
  st: PreparedEstStructure,
  reroute = MAX_REROUTE_PASSES,
): FastEstimate {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  // 1. Extract node rects + build sorted Y & X node views
  let nvc = 0;
  let maxNodeH = 0.0;
  for (let i = 0; i < st.nNodes; i++) {
    const r = layout.nodes[st.nids[i] as string];
    if (!r) {
      st.nbValid[i] = 0;
      continue;
    }
    const cx = r.x + r.width * 0.5;
    const cy = r.y + STATION_CENTER;
    const x0 = cx - NODE_HALF_W;
    const y0 = cy - NODE_TOP_OFF;
    const x1 = cx + NODE_HALF_W;
    const y1 = r.y + r.height;
    if (y1 - y0 > maxNodeH) maxNodeH = y1 - y0;
    st.ncx[i] = cx;
    st.ncy[i] = cy;
    st.nbValid[i] = 1;
    if (x0 < minX) minX = x0;
    if (x1 > maxX) maxX = x1;
    if (y0 < minY) minY = y0;
    if (y1 > maxY) maxY = y1;
    insertNodeView(st.ny, nvc, i, y0, y1, x0, x1);
    insertNodeView(st.nx, nvc, i, x0, x1, y0, y1);
    nvc++;
  }
  st.nValidCount = nvc;
  st.maxNodeH = maxNodeH;

  // 2. Extract group rects + insertion-sorted borders
  st.hb.count = 0;
  st.vb.count = 0;
  for (let i = 0; i < st.nGroups; i++) {
    const r = layout.groups[st.gids[i] as string];
    if (!r) {
      st.gValid[i] = 0;
      st.gx0[i] = Number.POSITIVE_INFINITY;
      st.gy0[i] = Number.POSITIVE_INFINITY;
      st.gx1[i] = Number.NEGATIVE_INFINITY;
      st.gy1[i] = Number.NEGATIVE_INFINITY;
      continue;
    }
    const x0 = r.x;
    const y0 = r.y;
    const x1 = x0 + r.width;
    const y1 = y0 + r.height;
    st.grx0[i] = x0;
    st.gry0[i] = y0;
    st.grx1[i] = x1;
    st.gry1[i] = y1;
    st.gx0[i] = x0 + SHRINK;
    st.gy0[i] = y0 + SHRINK;
    st.gx1[i] = x1 - SHRINK;
    st.gy1[i] = y1 - SHRINK;
    st.gValid[i] = 1;
    if (x0 < minX) minX = x0;
    if (x1 > maxX) maxX = x1;
    if (y0 < minY) minY = y0;
    if (y1 > maxY) maxY = y1;
    insertBorderPair(st.hb, y0, y1, x0, x1);
    insertBorderPair(st.vb, x0, x1, y0, y1);
  }

  if (!Number.isFinite(minX)) [minX, maxX, minY, maxY] = [0, 1000, 0, 1000];
  st.av.min = minX - 100.0;
  st.ah.min = minY - 100.0;
  st.av.invBin = N_BINS / Math.max(1.0, maxX - minX + 200.0);
  st.ah.invBin = N_BINS / Math.max(1.0, maxY - minY + 200.0);
  st.ah.binHead.fill(-1);
  st.av.binHead.fill(-1);
  st.ah.masks.fill(0);
  st.av.masks.fill(0);

  // Populate 64-bin group-span masks & border-clearance occupancy masks for O(1) scanCandAxis.
  const ahMin = st.ah.min;
  const ahInv = st.ah.invBin;
  const avMin = st.av.min;
  const avInv = st.av.invBin;
  let hbOccLo = 0;
  let hbOccHi = 0;
  let vbOccLo = 0;
  let vbOccHi = 0;
  if (st.nGroups <= 64) {
    st.gYBinLo.fill(0);
    st.gYBinHi.fill(0);
    st.gXBinLo.fill(0);
    st.gXBinHi.fill(0);
    for (let gi = 0; gi < st.nGroups; gi++) {
      if ((st.gValid[gi] as number) === 0) continue;
      const yb0 = binOf(st.gy0[gi] as number, ahMin, ahInv);
      const yb1 = binOf(st.gy1[gi] as number, ahMin, ahInv);
      const xb0 = binOf(st.gx0[gi] as number, avMin, avInv);
      const xb1 = binOf(st.gx1[gi] as number, avMin, avInv);
      if (gi < 32) {
        const bit = 1 << gi;
        for (let b = yb0; b <= yb1; b++) st.gYBinLo[b] = (st.gYBinLo[b] as number) | bit;
        for (let b = xb0; b <= xb1; b++) st.gXBinLo[b] = (st.gXBinLo[b] as number) | bit;
      } else {
        const bit = 1 << (gi - 32);
        for (let b = yb0; b <= yb1; b++) st.gYBinHi[b] = (st.gYBinHi[b] as number) | bit;
        for (let b = xb0; b <= xb1; b++) st.gXBinHi[b] = (st.gXBinHi[b] as number) | bit;
      }
    }
  }
  for (let j = 0, hc = st.hb.count; j < hc; j++) {
    const c = st.hb.coord[j] as number;
    const b0 = binOf(c - BORDER_CLEARANCE, ahMin, ahInv);
    const b1 = binOf(c + BORDER_CLEARANCE, ahMin, ahInv);
    for (let b = b0; b <= b1; b++) {
      if (b < 32) hbOccLo |= 1 << b;
      else hbOccHi |= 1 << (b - 32);
    }
  }
  for (let j = 0, vc = st.vb.count; j < vc; j++) {
    const c = st.vb.coord[j] as number;
    const b0 = binOf(c - BORDER_CLEARANCE, avMin, avInv);
    const b1 = binOf(c + BORDER_CLEARANCE, avMin, avInv);
    for (let b = b0; b <= b1; b++) {
      if (b < 32) vbOccLo |= 1 << b;
      else vbOccHi |= 1 << (b - 32);
    }
  }
  st.binOcc[0] = hbOccLo;
  st.binOcc[1] = hbOccHi;
  st.binOcc[2] = vbOccLo;
  st.binOcc[3] = vbOccHi;
  let nyOccLo = 0;
  let nyOccHi = 0;
  let nxOccLo = 0;
  let nxOccHi = 0;
  for (let i = 0; i < nvc; i++) {
    const yb0 = binOf(st.ny.c0[i] as number, ahMin, ahInv);
    const yb1 = binOf(st.ny.c1[i] as number, ahMin, ahInv);
    for (let b = yb0; b <= yb1; b++) {
      if (b < 32) nyOccLo |= 1 << b;
      else nyOccHi |= 1 << (b - 32);
    }
    const xb0 = binOf(st.nx.c0[i] as number, avMin, avInv);
    const xb1 = binOf(st.nx.c1[i] as number, avMin, avInv);
    for (let b = xb0; b <= xb1; b++) {
      if (b < 32) nxOccLo |= 1 << b;
      else nxOccHi |= 1 << (b - 32);
    }
  }
  st.binOcc[4] = nyOccLo;
  st.binOcc[5] = nyOccHi;
  st.binOcc[6] = nxOccLo;
  st.binOcc[7] = nxOccHi;

  // 3. Resolve link endpoints & sort shortest span first
  let E = 0;
  for (let i = 0; i < st.maxE; i++) {
    const ai = st.lAi[i] as number;
    const bi = st.lBi[i] as number;
    const agi = st.lAgi[i] as number;
    const bgi = st.lBgi[i] as number;
    let x1: number;
    let y1: number;
    let x2: number;
    let y2: number;
    if (ai >= 0 && bi >= 0) {
      if ((st.nbValid[ai] as number) === 0 || (st.nbValid[bi] as number) === 0) continue;
      x1 = st.ncx[ai] as number;
      y1 = st.ncy[ai] as number;
      x2 = st.ncx[bi] as number;
      y2 = st.ncy[bi] as number;
    } else if (ai >= 0 && bgi >= 0) {
      if ((st.nbValid[ai] as number) === 0 || (st.gValid[bgi] as number) === 0) continue;
      x1 = st.ncx[ai] as number;
      y1 = st.ncy[ai] as number;
      x2 = Math.max(st.grx0[bgi] as number, Math.min(x1, st.grx1[bgi] as number));
      y2 = Math.max(st.gry0[bgi] as number, Math.min(y1, st.gry1[bgi] as number));
    } else if (bi >= 0 && agi >= 0) {
      if ((st.nbValid[bi] as number) === 0 || (st.gValid[agi] as number) === 0) continue;
      x2 = st.ncx[bi] as number;
      y2 = st.ncy[bi] as number;
      x1 = Math.max(st.grx0[agi] as number, Math.min(x2, st.grx1[agi] as number));
      y1 = Math.max(st.gry0[agi] as number, Math.min(y2, st.gry1[agi] as number));
    } else if (agi >= 0 && bgi >= 0) {
      if ((st.gValid[agi] as number) === 0 || (st.gValid[bgi] as number) === 0) continue;
      [x1, x2] = closestIntervalPts(
        st.grx0[agi] as number,
        st.grx1[agi] as number,
        st.grx0[bgi] as number,
        st.grx1[bgi] as number,
      );
      [y1, y2] = closestIntervalPts(
        st.gry0[agi] as number,
        st.gry1[agi] as number,
        st.gry0[bgi] as number,
        st.gry1[bgi] as number,
      );
    } else {
      continue;
    }
    st.rSpan[E] = Math.abs(x2 - x1) + Math.abs(y2 - y1);
    st.rXlo[E] = Math.min(x1, x2);
    st.rXhi[E] = Math.max(x1, x2);
    st.rYlo[E] = Math.min(y1, y2);
    st.rYhi[E] = Math.max(y1, y2);
    st.rX1[E] = x1;
    st.rY1[E] = y1;
    st.rX2[E] = x2;
    st.rY2[E] = y2;
    st.rLinkIdx[E] = i;
    st.rIdx[E] = E;
    E++;
  }
  st.E = E;
  sortRoutedEdges(st, E);

  st.nCands = 0;
  st.ch.count = 0;
  st.cv.count = 0;

  // 4. Initial greedy placement
  for (let ei = 0; ei < E; ei++) {
    loadEdgeCtx(st, ei);
    const li = _li;
    const ea = st.lEa[li] as number;
    const eb = st.lEb[li] as number;
    const pStart = st.nCands;
    if (Math.abs(_y2 - _y1) <= PORT_REACH) {
      const hs = emitSeg(st.ch, (_y1 + _y2) * 0.5, _x1, _x2, 0, 0);
      commitCand(st, hs, 1, st.cv.count, 0, 0, 0);
    } else if (Math.abs(_x2 - _x1) <= PORT_REACH) {
      const vs = emitSeg(st.cv, (_x1 + _x2) * 0.5, _y1, _y2, 0, 0);
      commitCand(st, st.ch.count, 0, vs, 1, 0, OWN_LABELS_COST);
    } else {
      pushL(st, true);
      pushL(st, false);
    }
    const pEnd = st.nCands;
    st.ePoolStart[ei] = pStart;
    st.ePoolEnd[ei] = pEnd;
    st.ePoolExtraStart[ei] = pEnd;
    st.ePoolExtraEnd[ei] = pEnd;
    st.eExpanded[ei] = 0;

    let bestTot = 1e18;
    let bestCi = pStart;
    let bestXu = 0;
    let bestNh = 0;
    let bestFl = 0.0;
    for (let ci = pStart; ci < pEnd; ci++) {
      crossScoreCand(st, ci, ea, eb, ei, 1e18);
      const tot = (st.cSc[ci] as number) + _xc;
      if (tot < bestTot) {
        bestTot = tot;
        bestCi = ci;
        bestXu = _xu;
        bestNh = st.cNh[ci] as number;
        bestFl = st.cFl[ci] as number;
      }
    }
    if (bestNh > 0 || bestFl > 0 || bestXu > 0) {
      buildExtraFor(st, ei);
      for (
        let ci = st.ePoolExtraStart[ei] as number, ce = st.ePoolExtraEnd[ei] as number;
        ci < ce;
        ci++
      ) {
        const sc = st.cSc[ci] as number;
        if (sc >= bestTot) continue;
        crossScoreCand(st, ci, ea, eb, ei, bestTot - sc);
        if (sc + _xc < bestTot) {
          bestTot = sc + _xc;
          bestCi = ci;
        }
      }
    }
    st.eChosen[ei] = bestCi;
    addActiveAxis(st.ch, st.ah, bestCi, ea, eb, ei);
    addActiveAxis(st.cv, st.av, bestCi, ea, eb, ei);
  }

  // 5. Most-crossed-first reroute passes
  rerouteEstimatedEdges(st, E, reroute);

  // 6. Final bends, length, and unrelated crossings (using spatial bins)
  let totalBends = 0;
  let totalLen = 0.0;
  let totalCross = 0;
  const { ah, av } = st;

  const countParallel = (aAx: ActiveSegAxis, a: number, ei: number): void => {
    const c = aAx.coord[a] as number;
    const lo = aAx.lo[a] as number;
    const hi = aAx.hi[a] as number;
    const s0 = aAx.s0[a] as number;
    const s1 = aAx.s1[a] as number;
    const ea = aAx.ea[a] as number;
    const eb = aAx.eb[a] as number;
    for (
      let b = binOf(c - RAIL_GAP, aAx.min, aAx.invBin),
        b1 = binOf(c + RAIL_GAP, aAx.min, aAx.invBin);
      b <= b1;
      b++
    ) {
      for (let m = aAx.binHead[b] as number; m !== -1; m = aAx.next[m] as number) {
        if (m <= a || (aAx.ei[m] as number) === ei) continue;
        const bea = aAx.ea[m] as number;
        const beb = aAx.eb[m] as number;
        if (bea === ea || bea === eb || beb === ea || beb === eb) continue;
        const dc = c - (aAx.coord[m] as number);
        if (
          dc > -RAIL_GAP &&
          dc < RAIL_GAP &&
          (aAx.hi[m] as number) > lo + 1e-6 &&
          hi > (aAx.lo[m] as number) + 1e-6 &&
          parallelCross(
            lo,
            hi,
            s0,
            s1,
            aAx.lo[m] as number,
            aAx.hi[m] as number,
            aAx.s0[m] as number,
            aAx.s1[m] as number,
          )
        ) {
          totalCross++;
        }
      }
    }
  };

  for (let ei = 0; ei < E; ei++) {
    const ch = st.eChosen[ei] as number;
    totalBends +=
      (st.cBends[ch] as number) +
      ((st.cNh[ch] as number) > 0 || (st.cFl[ch] as number) > 0 ? 2 : 0);
    totalLen += st.cLen[ch] as number;

    const baseSlot = ei << 1;
    const avOccLo = av.masks[0] as number;
    const avOccHi = av.masks[1] as number;
    for (let k = 0, hc = ah.cnt[ei] as number; k < hc; k++) {
      const a = baseSlot + k;
      const hy = ah.coord[a] as number;
      const hlo = ah.lo[a] as number;
      const hhi = ah.hi[a] as number;
      const hea = ah.ea[a] as number;
      const heb = ah.eb[a] as number;
      if ((avOccLo | avOccHi) !== 0) {
        const b0 = binOf(hlo, av.min, av.invBin);
        const b1 = binOf(hhi, av.min, av.invBin);
        for (let half = 0; half < 2; half++) {
          let bits = halfMask(b0, b1, avOccLo, avOccHi, half);
          const off = half === 0 ? 0 : 32;
          while (bits !== 0) {
            const bit = 31 - Math.clz32(bits);
            bits ^= 1 << bit;
            const b = off + bit;
            for (let m = av.binHead[b] as number; m !== -1; m = av.next[m] as number) {
              if ((av.ei[m] as number) !== ei) {
                const vx = av.coord[m] as number;
                if (hlo < vx && vx < hhi && (av.lo[m] as number) < hy && hy < (av.hi[m] as number)) {
                  const vea = av.ea[m] as number;
                  const veb = av.eb[m] as number;
                  if (vea !== hea && vea !== heb && veb !== hea && veb !== heb) totalCross++;
                }
              }
            }
          }
        }
      }
      countParallel(ah, a, ei);
    }
    for (let k = 0, vc = av.cnt[ei] as number; k < vc; k++) countParallel(av, baseSlot + k, ei);
  }

  return {
    estY1: Math.log(totalCross + 1) + Math.log(totalBends + 1),
    estCross: totalCross,
    estBends: totalBends,
    estLen: Math.round((totalLen / UNIT_PITCH) * 1000) / 1000,
  };
}

export function rankShortlist(
  items: readonly RankShortlistItem[],
  headEstY1: number | null = null,
  margin = 0.2,
): string[] {
  const first = items[0];
  if (!first) return [];
  const cmpKey = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
  let anchorItem = first;
  let bestEy = first.estY1;
  let maxEy = first.estY1;
  for (let i = 1; i < items.length; i++) {
    const x = items[i] as RankShortlistItem;
    if (x.estY1 < bestEy) bestEy = x.estY1;
    if (x.estY1 > maxEy) maxEy = x.estY1;
    if (
      x.estY1 < anchorItem.estY1 ||
      (x.estY1 === anchorItem.estY1 &&
        (x.twins > anchorItem.twins ||
          (x.twins === anchorItem.twins &&
            (x.estLen < anchorItem.estLen ||
              (x.estLen === anchorItem.estLen && cmpKey(x.key, anchorItem.key) < 0)))))
    ) {
      anchorItem = x;
    }
  }
  const anchor = anchorItem.key;
  const headEy = headEstY1 === null ? maxEy + margin + 1.0 : headEstY1;
  const bt = items
    .filter((x) => x.estY1 < headEy - margin - 1e-12)
    .map((x) => x.estY1)
    .sort((a, b) => a - b);
  const q25 = bt.length > 0 ? (bt[Math.floor(bt.length / 4)] as number) : null;
  const med = bt.length > 0 ? (bt[Math.floor(bt.length / 2)] as number) : null;
  const hasT0Bt = items.some(
    (x) => x.estY1 <= bestEy + margin + 1e-12 && x.estY1 < headEy - margin - 1e-12,
  );

  const tierOf = (x: RankShortlistItem): number => {
    if (x.key === anchor) return -1;
    if (x.estY1 <= bestEy + margin + 1e-12 && (!hasT0Bt || x.estY1 < headEy - margin - 1e-12))
      return 0;
    if (q25 !== null && x.estY1 < headEy - margin - 1e-12 && x.estY1 <= q25 + 1e-12) return 1;
    if (med !== null && x.estY1 < headEy - margin - 1e-12 && x.estY1 <= med + 1e-12) return 2;
    if (x.estY1 < headEy - margin - 1e-12) return 3;
    if (x.estY1 < headEy - 1e-12) return 4;
    return 5;
  };

  return [...items]
    .sort((a, b) => {
      const ta = tierOf(a);
      const tb = tierOf(b);
      if (ta !== tb) return ta - tb;
      if (ta === -1) return cmpKey(a.key, b.key);
      if (ta <= 4) {
        return (
          b.twins - a.twins || a.estLen - b.estLen || a.estY1 - b.estY1 || cmpKey(a.key, b.key)
        );
      }
      return a.estY1 - b.estY1 || b.twins - a.twins || a.estLen - b.estLen || cmpKey(a.key, b.key);
    })
    .map((x) => x.key);
}

/**
 * Pure-structural deterministic cost model strictly from `(N, E)`.
 * Zero wall-clock nondeterminism; 100% ID-rename and sibling-swap invariant.
 */
export function predictStructuralCosts(
  entry: EstStructureEntry | PreparedEstStructure,
): StructuralCosts {
  const n = 'nNodes' in entry ? entry.nNodes : entry.nodes.length;
  const e = 'directedLinkCount' in entry ? entry.directedLinkCount : entry.links.length;
  return {
    tHeadLayoutMs: Math.max(0.2, 0.0035 * e * e + 0.05 * n),
    tHeadRouteMs: Math.max(0.2, 0.0045 * e * e * Math.sqrt(e)),
    tEstPerCandMs: Math.max(0.002, 4.5e-5 * e * e + 3.0e-4 * e),
  };
}
