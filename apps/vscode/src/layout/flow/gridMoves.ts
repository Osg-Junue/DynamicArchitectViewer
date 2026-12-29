/**
 * Elastic grid-native moves (`W2`) and 0-try flow-respecting terminal-propagation `dagRemake`.
 *
 * Every move operates directly on integer grid cells (`GridState`), preserving all invariants
 * (`like` twins & stacked piles, `mount: border` pins, nested containment, non-overlap) via O(K^2)
 * local elastic push-compaction (`legalizeFrom`) — zero `Packing.solve`, zero `networkSimplex`.
 */
import { type GridState, isInside, type SiblingUnit } from './gridState';
import { GZ } from './gz';

/** Fast deterministic xorshift32 PRNG (identical across platforms and threads). */
export class Rng {
  private s: number;

  constructor(seed: number) {
    this.s = seed | 0 || 0x6d2b79f5;
  }

  /** Unsigned 32-bit integer. */
  u32(): number {
    let x = this.s;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.s = x;
    return x >>> 0;
  }

  /** Uniform integer in `[0, n)`. */
  int(n: number): number {
    return n <= 1 ? 0 : this.u32() % n;
  }

  /** Uniform float in `[0, 1)`. */
  next(): number {
    return this.u32() / 4294967296;
  }
}

/** Reusable zero-alloc scratch buffers for `dagRemakeLocal`. */
let DR_EXT_SP = new Float64Array(64);
let DR_EXT_WP = new Float64Array(64);
let DR_EXT_SR = new Float64Array(64);
let DR_EXT_WR = new Float64Array(64);
let DR_P = new Float64Array(64);
let DR_LC = new Int32Array(64);
let DR_LR = new Int32Array(64);
let DR_ORD = new Int32Array(64);
let DR_SLOTS = new Int32Array(64);

function ensureDagScratch(k: number): void {
  if (k <= DR_P.length) return;
  const cap = k * 2;
  DR_EXT_SP = new Float64Array(cap);
  DR_EXT_WP = new Float64Array(cap);
  DR_EXT_SR = new Float64Array(cap);
  DR_EXT_WR = new Float64Array(cap);
  DR_P = new Float64Array(cap);
  DR_LC = new Int32Array(cap);
  DR_LR = new Int32Array(cap);
  DR_ORD = new Int32Array(cap);
  DR_SLOTS = new Int32Array(cap);
}

/**
 * Computes internal flow-DAG stages + 4-sweep 1D Gauss-Seidel harmonic terminal propagation for
 * leaf group `g`, placing its core leaves at integer offsets starting at `(baseC, baseR)` and
 * aligning its border pins. Does NOT legalize ancestors yet (call `st.legalizeFrom(parent[g])`
 * after, or use `dagRemake`).
 */
export function dagRemakeLocal(
  st: GridState,
  g: number,
  orient: 0 | 1,
  peerWidth = 0,
  useExternalCoords = true,
): void {
  const { meta } = st;
  const { m, coreKids, edgesOfBox } = meta;
  const kids = coreKids[g] as number[];
  const k = kids.length;
  if (k === 0 || meta.lockedGroups[g]) return;

  const baseC =
    Number.isFinite(st.c0[g]) && (st.c1[g] as number) >= (st.c0[g] as number)
      ? (st.c0[g] as number)
      : 0;
  const baseR =
    Number.isFinite(st.r0[g]) && (st.r1[g] as number) >= (st.r0[g] as number)
      ? (st.r0[g] as number)
      : 0;

  if (k === 1) {
    const only = kids[0] as number;
    st.col[only] = baseC;
    st.row[only] = baseR;
    st.c0[only] = st.c1[only] = baseC;
    st.r0[only] = st.r1[only] = baseR;
    st.alignPins(g);
    return;
  }

  const dag = meta.leafDag[g];
  if (!dag) return;
  const { maxRank, adjAt, adjList, stageAt, stageNodes } = dag;

  ensureDagScratch(k);
  const extSumPerp = DR_EXT_SP;
  const extWtPerp = DR_EXT_WP;
  const extSumPar = DR_EXT_SR;
  const extWtPar = DR_EXT_WR;
  extSumPerp.fill(0, 0, k);
  extWtPerp.fill(0, 0, k);
  extSumPar.fill(0, 0, k);
  extWtPar.fill(0, 0, k);

  if (useExternalCoords) {
    for (let i = 0; i < k; i++) {
      const u = kids[i] as number;
      const es = edgesOfBox[u] as Int32Array;
      let sp = 0;
      let wp = 0;
      let sr = 0;
      let wr = 0;
      for (let j = 0; j < es.length; j++) {
        const e = m.edges[es[j] as number] as (typeof m.edges)[number];
        const other = e.u === u ? e.v : e.u;
        if (isInside(m, other, g)) continue;
        const oc = ((st.c0[other] as number) + (st.c1[other] as number)) * 0.5;
        const or = ((st.r0[other] as number) + (st.r1[other] as number)) * 0.5;
        if (!Number.isFinite(oc) || oc < -(1 << 27)) continue;
        const w = e.kind === 0 ? 3.0 : 1.5;
        const perp = orient === 0 ? or - baseR : oc - baseC;
        const par = orient === 0 ? oc - baseC : or - baseR;
        sp += w * perp;
        wp += w;
        sr += w * par;
        wr += w;
      }
      extSumPerp[i] = sp;
      extWtPerp[i] = wp;
      extSumPar[i] = sr;
      extWtPar[i] = wr;
    }
  }

  const p = DR_P;
  for (let i = 0; i < k; i++) {
    const wt = extWtPerp[i] as number;
    const tie = (m.flowIdx[kids[i] as number] as number) * 1e-4 + i * 1e-6;
    p[i] = wt > 0 ? (extSumPerp[i] as number) / wt : i * 0.5 + tie;
  }

  for (let sweep = 0; sweep < 4; sweep++) {
    for (let i = 0; i < k; i++) {
      let num = (extSumPerp[i] as number) + 0.08 * ((m.flowIdx[kids[i] as number] as number) % 32);
      let den = (extWtPerp[i] as number) + 0.08;
      const to = adjAt[i + 1] as number;
      for (let j = adjAt[i] as number; j < to; j++) {
        num += p[adjList[j] as number] as number;
        den += 1.0;
      }
      p[i] = num / den;
    }
  }

  const localC = DR_LC;
  const localR = DR_LR;

  if (maxRank === 0) {
    // Peer pool (no internal flow edges): arrange in a grid of `W` columns (orient 0) or rows (orient 1)
    const order = DR_ORD;
    for (let i = 0; i < k; i++) order[i] = i;
    const horizRow = orient === 0 && (peerWidth >= k || (peerWidth === 0 && k <= 4));
    const cmpPeer = (a: number, b: number): number => {
      const pa =
        (extWtPar[a] as number) > 0 ? (extSumPar[a] as number) / (extWtPar[a] as number) : 0;
      const pb =
        (extWtPar[b] as number) > 0 ? (extSumPar[b] as number) / (extWtPar[b] as number) : 0;
      if (horizRow) {
        if (Math.abs(pa - pb) > 0.05) return pa - pb;
        const da = (p[a] as number) - (p[b] as number);
        if (Math.abs(da) > 0.05) return da;
      } else {
        const da = (p[a] as number) - (p[b] as number);
        if (Math.abs(da) > 0.05) return da;
        if (Math.abs(pa - pb) > 0.05) return pa - pb;
      }
      return (
        (m.flowIdx[kids[a] as number] as number) - (m.flowIdx[kids[b] as number] as number) || a - b
      );
    };
    for (let i = 1; i < k; i++) {
      const key = order[i] as number;
      let j = i - 1;
      while (j >= 0 && cmpPeer(order[j] as number, key) > 0) {
        order[j + 1] = order[j] as number;
        j--;
      }
      order[j + 1] = key;
    }
    const span =
      peerWidth > 0 ? Math.max(1, Math.min(k, peerWidth)) : Math.max(1, Math.ceil(Math.sqrt(k)));
    for (let pos = 0; pos < k; pos++) {
      const idx = order[pos] as number;
      if (orient === 0) {
        localC[idx] = pos % span;
        localR[idx] = Math.floor(pos / span);
      } else {
        localR[idx] = pos % span;
        localC[idx] = Math.floor(pos / span);
      }
    }
  } else {
    // Multi-stage internal flow DAG!
    const numStages = maxRank + 1;
    let maxH = 1;
    for (let s = 0; s < numStages; s++) {
      const len = (stageAt[s + 1] as number) - (stageAt[s] as number);
      if (len > maxH) maxH = len;
    }
    // Sort each stage's slice in scratch `DR_ORD` (indexed identically to `stageNodes`)
    const sortedNodes = DR_ORD;
    for (let s = 0; s < numStages; s++) {
      const from = stageAt[s] as number;
      const to = stageAt[s + 1] as number;
      for (let i = from; i < to; i++) sortedNodes[i] = stageNodes[i] as number;
      for (let i = from + 1; i < to; i++) {
        const key = sortedNodes[i] as number;
        const pk = p[key] as number;
        const fk = m.flowIdx[kids[key] as number] as number;
        let j = i - 1;
        while (j >= from) {
          const prev = sortedNodes[j] as number;
          const pp = p[prev] as number;
          if (
            pp > pk ||
            (pp === pk &&
              ((m.flowIdx[kids[prev] as number] as number) > fk ||
                ((m.flowIdx[kids[prev] as number] as number) === fk && prev > key)))
          ) {
            sortedNodes[j + 1] = prev;
            j--;
          } else {
            break;
          }
        }
        sortedNodes[j + 1] = key;
      }
    }

    if (orient === 0 && peerWidth >= 2 && peerWidth < numStages && maxH <= 2) {
      for (let s = 0; s < numStages; s++) {
        const band = Math.floor(s / peerWidth);
        const colInBand = s % peerWidth;
        const from = stageAt[s] as number;
        const to = stageAt[s + 1] as number;
        for (let i = from; i < to; i++) {
          const idx = sortedNodes[i] as number;
          localC[idx] = colInBand;
          localR[idx] = band * maxH + (i - from);
        }
      }
    } else {
      let pMin = Number.POSITIVE_INFINITY;
      let pMax = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < k; i++) {
        const pi = p[i] as number;
        if (pi < pMin) pMin = pi;
        if (pi > pMax) pMax = pi;
      }
      const pSpan = pMax - pMin;
      const slots = DR_SLOTS;

      for (let s = 0; s < numStages; s++) {
        const from = stageAt[s] as number;
        const mLen = (stageAt[s + 1] as number) - from;
        if (mLen === maxH || maxH === 1) {
          for (let j = 0; j < mLen; j++) slots[j] = j;
        } else {
          for (let j = 0; j < mLen; j++) {
            const idx = sortedNodes[from + j] as number;
            const norm =
              pSpan > 1e-6
                ? (((p[idx] as number) - pMin) / pSpan) * (maxH - 1)
                : (j * (maxH - 1)) / Math.max(1, mLen - 1);
            let want = Math.max(0, Math.min(maxH - 1, Math.round(norm)));
            if (j > 0 && want <= (slots[j - 1] as number)) want = (slots[j - 1] as number) + 1;
            slots[j] = want;
          }
          const overflow = (slots[mLen - 1] as number) - (maxH - 1);
          if (overflow > 0) {
            for (let j = mLen - 1; j >= 0; j--) {
              const lim = maxH - 1 - (mLen - 1 - j);
              if ((slots[j] as number) > lim) slots[j] = lim;
            }
          }
        }
        for (let j = 0; j < mLen; j++) {
          const idx = sortedNodes[from + j] as number;
          if (orient === 0) {
            localC[idx] = s;
            localR[idx] = slots[j] as number;
          } else {
            localR[idx] = s;
            localC[idx] = slots[j] as number;
          }
        }
      }
    }
  }

  for (let i = 0; i < k; i++) {
    const u = kids[i] as number;
    const c = baseC + (localC[i] as number);
    const r = baseR + (localR[i] as number);
    st.col[u] = c;
    st.row[u] = r;
    st.c0[u] = st.c1[u] = c;
    st.r0[u] = st.r1[u] = r;
  }
  st.alignPins(g);
}

/** Runs `dagRemakeLocal` on leaf group `g` and legalizes all ancestors & written `like` copies. */
export function dagRemake(st: GridState, g: number, orient: 0 | 1, peerWidth = 0): boolean {
  const { meta } = st;
  if (meta.inWrittenFollower[g]) return false;
  dagRemakeLocal(st, g, orient, peerWidth, true);
  return st.legalizeFrom(meta.m.parent[g] as number, meta.unitIdxOf[g] as number, -1);
}

/** Bounds of a sibling unit in `st`. */
function unitBounds(
  st: GridState,
  u: SiblingUnit,
): { c0: number; c1: number; r0: number; r1: number } {
  let c0 = 1 << 29;
  let c1 = -(1 << 29);
  let r0 = 1 << 29;
  let r1 = -(1 << 29);
  for (const mb of u.members) {
    if ((st.c0[mb] as number) < c0) c0 = st.c0[mb] as number;
    if ((st.c1[mb] as number) > c1) c1 = st.c1[mb] as number;
    if ((st.r0[mb] as number) < r0) r0 = st.r0[mb] as number;
    if ((st.r1[mb] as number) > r1) r1 = st.r1[mb] as number;
  }
  return { c0, c1, r0, r1 };
}

/** Reusable zero-alloc scratch buffers for `alongAxis` and `carryUnit`. */
let AA_WAITS = new Int32Array(64);
let AA_ORDER = new Int32Array(64);
let AA_LEAST = new Int32Array(64);
let AA_LAST = new Int32Array(64);
let CU_C0 = new Int32Array(64);
let CU_R0 = new Int32Array(64);
let CU_W = new Int32Array(64);
let CU_H = new Int32Array(64);
let CU_WANTC = new Int32Array(64);
let CU_WANTR = new Int32Array(64);
let CU_ATC = new Int32Array(64);
let CU_ATR = new Int32Array(64);
let CU_DIFF = new Int32Array(64);
let CU_LEFT = new Uint8Array(64 * 64);
let CU_ABOVE = new Uint8Array(64 * 64);

function ensureCarryScratch(k: number): void {
  if (k > CU_C0.length) {
    const cap = k * 2;
    AA_WAITS = new Int32Array(cap);
    AA_ORDER = new Int32Array(cap);
    AA_LEAST = new Int32Array(cap);
    AA_LAST = new Int32Array(cap);
    CU_C0 = new Int32Array(cap);
    CU_R0 = new Int32Array(cap);
    CU_W = new Int32Array(cap);
    CU_H = new Int32Array(cap);
    CU_WANTC = new Int32Array(cap);
    CU_WANTR = new Int32Array(cap);
    CU_ATC = new Int32Array(cap);
    CU_ATR = new Int32Array(cap);
    CU_DIFF = new Int32Array(cap);
  }
  if (k * k > CU_LEFT.length) {
    const cap2 = k * k * 2;
    CU_LEFT = new Uint8Array(cap2);
    CU_ABOVE = new Uint8Array(cap2);
  }
}

/**
 * Where the units of a box stand along one axis, from which of them must stand before which
 * (`before[i * k + j]`: `i` wholly before `j`): each as near as it can be to where it is wanted, inside
 * the least extent the order allows. A unit that is wanted where it stood stays there unless another
 * has to pass, or the box can be shorter.
 */
function alongAxis(
  k: number,
  before: Uint8Array,
  size: Int32Array,
  want: Int32Array,
  out: Int32Array,
): boolean {
  const waits = AA_WAITS;
  const order = AA_ORDER;
  const least = AA_LEAST;
  const last = AA_LAST;
  waits.fill(0, 0, k);
  for (let i = 0; i < k; i++) {
    const rowOff = i * k;
    for (let j = 0; j < k; j++) if (before[rowOff + j]) waits[j] = (waits[j] as number) + 1;
  }
  let n = 0;
  for (let i = 0; i < k; i++) if (waits[i] === 0) order[n++] = i;
  for (let h = 0; h < n; h++) {
    const i = order[h] as number;
    const rowOff = i * k;
    for (let j = 0; j < k; j++) {
      if (!before[rowOff + j]) continue;
      const wj = (waits[j] as number) - 1;
      waits[j] = wj;
      if (wj === 0) order[n++] = j;
    }
  }
  if (n < k) return false;
  least.fill(0, 0, k);
  let extent = 0;
  for (let h = 0; h < k; h++) {
    const i = order[h] as number;
    const end = (least[i] as number) + (size[i] as number);
    if (end > extent) extent = end;
    const rowOff = i * k;
    const nextStart = end + 1;
    for (let j = 0; j < k; j++) {
      if (before[rowOff + j] && nextStart > (least[j] as number)) least[j] = nextStart;
    }
  }
  for (let h = k - 1; h >= 0; h--) {
    const i = order[h] as number;
    const si = size[i] as number;
    let hi = extent - si;
    const rowOff = i * k;
    for (let j = 0; j < k; j++) {
      if (before[rowOff + j]) {
        const cand = (last[j] as number) - si - 1;
        if (cand < hi) hi = cand;
      }
    }
    last[i] = hi;
  }
  for (let h = 0; h < k; h++) {
    const i = order[h] as number;
    let lo = 0;
    for (let j = 0; j < k; j++) {
      if (before[j * k + i]) {
        const cand = (out[j] as number) + (size[j] as number) + 1;
        if (cand > lo) lo = cand;
      }
    }
    const w = want[i] as number;
    const hi = last[i] as number;
    out[i] = w < lo ? lo : w > hi ? hi : w;
  }
  return true;
}

/** Zero-alloc median shift helper for `carryUnit`. */
function medianShift(k: number, ui: number, at: Int32Array, want: Int32Array): number {
  const d = CU_DIFF;
  let m = 0;
  for (let i = 0; i < k; i++) {
    if (i !== ui) d[m++] = (at[i] as number) - (want[i] as number);
  }
  for (let i = 1; i < m; i++) {
    const v = d[i] as number;
    let j = i - 1;
    while (j >= 0 && (d[j] as number) > v) {
      d[j + 1] = d[j] as number;
      j--;
    }
    d[j + 1] = v;
  }
  return d[(m - 1) >> 1] as number;
}

/**
 * Carries sibling unit `ui` of group `g` to the place beside its sibling `vi` (`side`: 0 right of it,
 * 1 below, 2 left, 3 above), past whatever stands between them.
 */
export function carryUnit(st: GridState, g: number, ui: number, vi: number, side: number): boolean {
  const { meta } = st;
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;
  if (k < 2 || ui === vi || ui >= k || vi >= k) return false;
  ensureCarryScratch(k);
  const c0 = CU_C0;
  const r0 = CU_R0;
  const w = CU_W;
  const h = CU_H;
  const stC0 = st.c0;
  const stC1 = st.c1;
  const stR0 = st.r0;
  const stR1 = st.r1;
  for (let i = 0; i < k; i++) {
    const ms = (units[i] as SiblingUnit).members;
    let lc = 1 << 29;
    let rc = -(1 << 29);
    let tr = 1 << 29;
    let br = -(1 << 29);
    for (let mi = 0; mi < ms.length; mi++) {
      const mb = ms[mi] as number;
      if ((stC0[mb] as number) < lc) lc = stC0[mb] as number;
      if ((stC1[mb] as number) > rc) rc = stC1[mb] as number;
      if ((stR0[mb] as number) < tr) tr = stR0[mb] as number;
      if ((stR1[mb] as number) > br) br = stR1[mb] as number;
    }
    c0[i] = lc;
    r0[i] = tr;
    w[i] = rc - lc;
    h[i] = br - tr;
  }
  const left = CU_LEFT;
  const above = CU_ABOVE;
  left.fill(0, 0, k * k);
  above.fill(0, 0, k * k);
  for (let i = 0; i < k; i++) {
    if (i === ui) continue;
    const c0i = c0[i] as number;
    const r0i = r0[i] as number;
    const wi = w[i] as number;
    const hi = h[i] as number;
    for (let j = i + 1; j < k; j++) {
      if (j === ui) continue;
      const c0j = c0[j] as number;
      const r0j = r0[j] as number;
      const gx1 = c0j - c0i - wi;
      const gx2 = c0i - c0j - (w[j] as number);
      const gapX = (gx1 > gx2 ? gx1 : gx2) - 1;
      const gy1 = r0j - r0i - hi;
      const gy2 = r0i - r0j - (h[j] as number);
      const gapY = (gy1 > gy2 ? gy1 : gy2) - 1;
      if (gapX < 0 && gapY < 0) return false;
      if (gapX >= 0 && (gapY < 0 || gapX >= gapY)) {
        if (c0i < c0j) left[i * k + j] = 1;
        else left[j * k + i] = 1;
      } else if (r0i < r0j) above[i * k + j] = 1;
      else above[j * k + i] = 1;
    }
  }
  if (ui >= 0) {
    const uOff = ui * k;
    const vOff = vi * k;
    for (let x = 0; x < k; x++) {
      if (x === ui || x === vi) continue;
      left[uOff + x] = left[vOff + x] as number;
      left[x * k + ui] = left[x * k + vi] as number;
      above[uOff + x] = above[vOff + x] as number;
      above[x * k + ui] = above[x * k + vi] as number;
    }
    if (side === 0) left[vOff + ui] = 1;
    else if (side === 1) above[vOff + ui] = 1;
    else if (side === 2) left[uOff + vi] = 1;
    else above[uOff + vi] = 1;
  }
  const pilesHere = meta.pileUnits.get(g);
  if (pilesHere) {
    for (let pi = 0; pi < pilesHere.length; pi++) {
      const us = pilesHere[pi] as number[];
      const uiInPile = us.includes(ui);
      for (let x = 0; x < k; x++) {
        if (us.includes(x)) continue;
        let l = 0;
        let r = 0;
        if (uiInPile) {
          l = left[ui * k + x] as number;
          r = left[x * k + ui] as number;
        } else {
          for (let i = 0; i < us.length; i++) {
            const u = us[i] as number;
            l |= left[u * k + x] as number;
            r |= left[x * k + u] as number;
          }
        }
        for (let i = 0; i < us.length; i++) {
          const u = us[i] as number;
          left[u * k + x] = l;
          left[x * k + u] = r;
        }
      }
      for (let i = 0; i < us.length; i++) {
        const a = us[i] as number;
        for (let j = i + 1; j < us.length; j++) {
          const b = us[j] as number;
          above[a * k + b] = 1;
          above[b * k + a] = 0;
          left[a * k + b] = 0;
          left[b * k + a] = 0;
        }
      }
    }
  }

  let baseC = 1 << 29;
  let baseR = 1 << 29;
  for (let i = 0; i < k; i++) {
    if (i === ui) continue;
    if ((c0[i] as number) < baseC) baseC = c0[i] as number;
    if ((r0[i] as number) < baseR) baseR = r0[i] as number;
  }
  const wantC = CU_WANTC;
  const wantR = CU_WANTR;
  for (let i = 0; i < k; i++) {
    wantC[i] = (c0[i] as number) - baseC;
    wantR[i] = (r0[i] as number) - baseR;
  }
  if (ui >= 0) {
    const u = units[ui] as SiblingUnit;
    const ms = u.members;
    let sumC = 0;
    let sumR = 0;
    let wt = 0;
    for (let i = 0; i < u.leaves.length; i++) {
      const l = u.leaves[i] as number;
      const es = meta.edgesOfBox[l] as Int32Array;
      for (let j = 0; j < es.length; j++) {
        const e = meta.m.edges[es[j] as number] as (typeof meta.m.edges)[number];
        const other = e.u === l ? e.v : e.u;
        let inside = false;
        for (let mi = 0; mi < ms.length; mi++) {
          if (isInside(meta.m, other, ms[mi] as number)) {
            inside = true;
            break;
          }
        }
        if (inside) continue;
        const wgt = e.kind === 0 ? 2 : 1;
        sumC += wgt * (((stC0[other] as number) + (stC1[other] as number)) * 0.5);
        sumR += wgt * (((stR0[other] as number) + (stR1[other] as number)) * 0.5);
        wt += wgt;
      }
    }
    wantC[ui] =
      wt > 0 ? Math.round(sumC / wt - (w[ui] as number) * 0.5) - baseC : (wantC[vi] as number);
    wantR[ui] =
      wt > 0 ? Math.round(sumR / wt - (h[ui] as number) * 0.5) - baseR : (wantR[vi] as number);
  }

  if (pilesHere && ui >= 0) {
    for (let pi = 0; pi < pilesHere.length; pi++) {
      const us = pilesHere[pi] as number[];
      if (us.includes(ui)) {
        const wcu = wantC[ui] as number;
        for (let i = 0; i < us.length; i++) wantC[us[i] as number] = wcu;
      }
    }
  }

  const atC = CU_ATC;
  const atR = CU_ATR;
  if (!alongAxis(k, left, w, wantC, atC) || !alongAxis(k, above, h, wantR, atR)) return false;

  const backC = medianShift(k, ui, atC, wantC);
  const backR = medianShift(k, ui, atR, wantR);
  let moved = false;
  for (let i = 0; i < k; i++) {
    const dc = (atC[i] as number) - backC + baseC - (c0[i] as number);
    const dr = (atR[i] as number) - backR + baseR - (r0[i] as number);
    if (dc === 0 && dr === 0) continue;
    st.shiftLeaves((units[i] as SiblingUnit).leaves, dc, dr);
    moved = true;
  }
  if (!moved) return false;
  return st.legalizeFrom(g, ui, ui >= 0 ? vi : -1);
}

/** Fast check whether cell `(c, r)` is occupied by another active leaf in `st`. */
function leafAtCell(st: GridState, c: number, r: number, exclude = -1): number {
  const { leaves } = st.meta;
  const { col, row } = st;
  for (let i = 0; i < leaves.length; i++) {
    const l = leaves[i] as number;
    if (l !== exclude && col[l] === c && row[l] === r) return l;
  }
  return -1;
}

/**
 * Local Node Slide: moves a single non-follower non-pin leaf node `u` to an empty or sibling-swap
 * cell nearby or aligned with a connected neighbor's `col` or `row`.
 */
function moveNodeSlide(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.movableNodes.length === 0) return false;
  const u = meta.movableNodes[rng.int(meta.movableNodes.length)] as number;
  const g = meta.m.parent[u] as number;
  const uc = st.col[u] as number;
  const ur = st.row[u] as number;

  let tc = uc;
  let tr = ur;

  const es = meta.edgesOfBox[u] as Int32Array;
  if (es.length > 0 && rng.int(10) < 5) {
    // Align with a connected partner's column or row!
    const e = meta.m.edges[es[rng.int(es.length)] as number] as (typeof meta.m.edges)[number];
    const other = e.u === u ? e.v : e.u;
    const oc = Math.round(((st.c0[other] as number) + (st.c1[other] as number)) * 0.5);
    const or = Math.round(((st.r0[other] as number) + (st.r1[other] as number)) * 0.5);
    const mode = rng.int(3);
    if (mode === 0) {
      // Snap row to partner's row (straight horizontal line!)
      tr = or;
      tc = uc + (rng.int(3) - 1);
    } else if (mode === 1) {
      // Snap col to partner's col (straight vertical line!)
      tc = oc;
      tr = ur + (rng.int(3) - 1);
    } else {
      // Step right/below/left/above partner
      const dir = rng.int(4);
      tc = oc + (dir === 0 ? 1 : dir === 1 ? -1 : 0);
      tr = or + (dir === 2 ? 1 : dir === 3 ? -1 : 0);
    }
    // Clamp reasonably close to parent group bounds so we don't jump across the whole canvas
    const gc0 = st.c0[g] as number;
    const gc1 = st.c1[g] as number;
    const gr0 = st.r0[g] as number;
    const gr1 = st.r1[g] as number;
    if (g > 0) {
      tc = Math.max(gc0 - 1, Math.min(gc1 + 1, tc));
      tr = Math.max(gr0 - 1, Math.min(gr1 + 1, tr));
    }
  } else {
    // Local ±1..±2 cell step
    const dc = rng.int(5) - 2;
    const dr = rng.int(5) - 2;
    tc = uc + dc;
    tr = ur + dr;
  }

  if (tc === uc && tr === ur) return false;

  // Check if target cell is occupied by a sibling non-pin core leaf in the same group -> instant swap!
  const hit = leafAtCell(st, tc, tr, u);
  if (hit >= 0) {
    if (
      (meta.m.parent[hit] as number) === g &&
      !meta.isPin[hit] &&
      !meta.inWrittenFollower[hit] &&
      !meta.m.phantom[hit]
    ) {
      st.col[u] = tc;
      st.row[u] = tr;
      st.col[hit] = uc;
      st.row[hit] = ur;
      st.c0[u] = st.c1[u] = tc;
      st.r0[u] = st.r1[u] = tr;
      st.c0[hit] = st.c1[hit] = uc;
      st.r0[hit] = st.r1[hit] = ur;
      if (meta.writtenLikes.length > 0) {
        st.syncWrittenLike();
        return st.validate() === '';
      }
      return true;
    }
    // Occupied by non-sibling or pin: shift & legalize
  }

  const prevGc0 = st.c0[g] as number;
  const prevGc1 = st.c1[g] as number;
  const prevGr0 = st.r0[g] as number;
  const prevGr1 = st.r1[g] as number;
  const hasPinsInG = (meta.pinsOf[g] as number[]).length > 0;
  const inWrittenLeader = meta.writtenLikes.length > 0;

  st.col[u] = tc;
  st.row[u] = tr;

  // Fast path: stayed strictly inside g's previous non-pin bounds, target was empty, no written like sync needed
  if (
    hit < 0 &&
    !hasPinsInG &&
    !inWrittenLeader &&
    tc >= prevGc0 &&
    tc <= prevGc1 &&
    tr >= prevGr0 &&
    tr <= prevGr1 &&
    tc >= 0 &&
    tr >= 0
  ) {
    st.c0[u] = st.c1[u] = tc;
    st.r0[u] = st.r1[u] = tr;
    // Check if u collided with any sibling group box inside g
    const kids = meta.kids[g] as number[];
    let boxHit = false;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (k === u || meta.isLeaf[k]) continue;
      if (
        tc >= (st.c0[k] as number) &&
        tc <= (st.c1[k] as number) &&
        tr >= (st.r0[k] as number) &&
        tr <= (st.r1[k] as number)
      ) {
        boxHit = true;
        break;
      }
    }
    if (!boxHit) {
      st.recomputeSpans();
      st.compressEmpty(true);
      return st.validate(g) === '';
    }
  }

  if (!st.legalizeFrom(g, meta.unitIdxOf[u] as number, -1)) return false;
  return st.validate(g) === '';
}

/** Local Node Swap: swaps two distinct non-pin core leaf siblings inside the same group (zero-alloc). */
function moveNodeSwap(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.movableNodes.length < 2) return false;
  const u = meta.movableNodes[rng.int(meta.movableNodes.length)] as number;
  const g = meta.m.parent[u] as number;
  const sibs = meta.coreLeafSibs[g] as Int32Array;
  const len = sibs.length;
  if (len < 2) return false;
  // Exact RNG draw parity with `[c of cores where c !== u]`:
  let uPos = -1;
  for (let i = 0; i < len; i++) {
    if (sibs[i] === u) {
      uPos = i;
      break;
    }
  }
  const pick = rng.int(uPos >= 0 ? len - 1 : len);
  const v = sibs[uPos >= 0 && pick >= uPos ? pick + 1 : pick] as number;
  const uc = st.col[u] as number;
  const ur = st.row[u] as number;
  const vc = st.col[v] as number;
  const vr = st.row[v] as number;
  st.col[u] = vc;
  st.row[u] = vr;
  st.col[v] = uc;
  st.row[v] = ur;
  st.c0[u] = st.c1[u] = vc;
  st.r0[u] = st.r1[u] = vr;
  st.c0[v] = st.c1[v] = uc;
  st.r0[v] = st.r1[v] = ur;
  const hasPins = (meta.pinsOf[g] as number[]).length > 0;
  if (meta.writtenLikes.length > 0) {
    st.syncWrittenLike();
    if (hasPins) {
      st.alignPins(g);
      st.recomputeSpans();
      st.syncWrittenLike();
    }
    return st.validate() === '';
  }
  if (hasPins) {
    st.alignPins(g);
    st.recomputeSpans();
    return st.validate(g) === '';
  }
  return true;
}

/**
 * Picks a macro-group weighted by its sibling count and depth priority (precomputed cumulative weights).
 */
function pickMacroGroup(st: GridState, rng: Rng): number {
  const { meta } = st;
  const groups = meta.macroGroups;
  if (groups.length === 1) return groups[0] as number;
  const pick = rng.int(meta.macroGroupTotalW);
  const cumW = meta.macroGroupCumW;
  for (let i = 0; i < groups.length; i++) {
    if (pick < (cumW[i] as number)) return groups[i] as number;
  }
  return groups[0] as number;
}

/**
 * Elastic Zone Macro-Relocate (`W2`): places sibling unit `U` flush against sibling unit `V`'s
 * `RIGHT / BELOW / LEFT / ABOVE` face (aligned to top/left, center, bottom/right, or a shared
 * edge), legalizes ONLY overlapping siblings in O(K^2), and optionally runs `dagRemake` on `U`!
 */
function moveZoneRelocate(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.macroGroups.length === 0) return false;
  const g = pickMacroGroup(st, rng);
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;
  if (k < 2) return false;

  const ui = rng.int(k);
  const u = units[ui] as SiblingUnit;
  const adj = meta.unitAdj.get(g)?.[ui] ?? [];

  let vi: number;
  let flowDir = 0;
  if (adj.length > 0 && rng.int(10) < 7) {
    const pick = adj[rng.int(adj.length)] as { to: number; weight: number; flowDir: number };
    vi = pick.to;
    flowDir = pick.flowDir; // >0 means u -> v (u upstream of v); <0 means v -> u (u downstream of v)
  } else {
    vi = rng.int(k - 1);
    if (vi >= ui) vi++;
  }
  const v = units[vi] as SiblingUnit;

  const bu = unitBounds(st, u);
  const bv = unitBounds(st, v);
  const uw = bu.c1 - bu.c0;
  const uh = bu.r1 - bu.r0;

  // Choose face of V to place U against: 0=RIGHT, 1=BELOW, 2=LEFT, 3=ABOVE
  // Bias toward flow-respecting faces while keeping all 4 reachable!
  let face: number;
  if (flowDir > 0 && rng.int(4) < 3) {
    // u -> v: u prefers LEFT (2) or ABOVE (3) of v
    face = rng.int(2) === 0 ? 2 : 3;
  } else if (flowDir < 0 && rng.int(4) < 3) {
    // v -> u: u prefers RIGHT (0) or BELOW (1) of v
    face = rng.int(2) === 0 ? 0 : 1;
  } else {
    face = rng.int(4);
  }

  const alignMode = rng.int(3); // 0=start, 1=center, 2=end
  let targetC0: number;
  let targetR0: number;
  if (face === 0) {
    // RIGHT of v
    targetC0 = bv.c1 + 1;
    targetR0 =
      alignMode === 0
        ? bv.r0
        : alignMode === 1
          ? Math.round((bv.r0 + bv.r1 - uh) * 0.5)
          : bv.r1 - uh;
  } else if (face === 1) {
    // BELOW v
    targetR0 = bv.r1 + 1;
    targetC0 =
      alignMode === 0
        ? bv.c0
        : alignMode === 1
          ? Math.round((bv.c0 + bv.c1 - uw) * 0.5)
          : bv.c1 - uw;
  } else if (face === 2) {
    // LEFT of v
    targetC0 = bv.c0 - 1 - uw;
    targetR0 =
      alignMode === 0
        ? bv.r0
        : alignMode === 1
          ? Math.round((bv.r0 + bv.r1 - uh) * 0.5)
          : bv.r1 - uh;
  } else {
    // ABOVE v
    targetR0 = bv.r0 - 1 - uh;
    targetC0 =
      alignMode === 0
        ? bv.c0
        : alignMode === 1
          ? Math.round((bv.c0 + bv.c1 - uw) * 0.5)
          : bv.c1 - uw;
  }

  const dc = targetC0 - bu.c0;
  const dr = targetR0 - bu.r0;
  if (dc === 0 && dr === 0) return false;

  st.shiftLeaves(u.leaves, dc, dr);
  if (!st.legalizeFrom(g, ui, vi)) return false;

  // Coupled interior adaptation: if U is a leaf group (or pile whose head is a leaf group), snap its interior!
  if (rng.int(2) === 0) {
    const head = u.members[0] as number;
    if (meta.isLeafGroup[head]) {
      const curW = (st.c1[head] as number) - (st.c0[head] as number);
      const curH = (st.r1[head] as number) - (st.r0[head] as number);
      const orient: 0 | 1 = curW >= curH ? 0 : 1;
      dagRemakeLocal(st, head, orient, 0, true);
      if (!st.legalizeFrom(g, ui, vi)) return false;
    }
    st.alignNodesToPartners(-1);
  }
  return st.validate() === '';
}

/**
 * Zone carry: a sibling unit is carried to the place beside another (`carryUnit`), more often beside
 * one it has lines with, and on the side its lines ask for.
 */
function moveZoneCarry(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.macroGroups.length === 0) return false;
  const g = pickMacroGroup(st, rng);
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;
  if (k < 2) return false;
  const ui = rng.int(k);
  const adj = meta.unitAdj.get(g)?.[ui] ?? [];
  let vi: number;
  let flowDir = 0;
  if (adj.length > 0 && rng.int(10) < 7) {
    const pick = adj[rng.int(adj.length)] as { to: number; weight: number; flowDir: number };
    vi = pick.to;
    flowDir = pick.flowDir;
  } else {
    vi = rng.int(k - 1);
    if (vi >= ui) vi++;
  }
  let side: number;
  if (flowDir > 0 && rng.int(4) < 3) side = rng.int(2) === 0 ? 2 : 3;
  else if (flowDir < 0 && rng.int(4) < 3) side = rng.int(2) === 0 ? 0 : 1;
  else side = rng.int(4);
  return carryUnit(st, g, ui, vi, side) && st.validate(g) === '';
}

/** Elastic Sibling Swap: swaps two sibling units in parent `g` + elastic push-compaction. */
function moveZoneSwap(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.macroGroups.length === 0) return false;
  const g = pickMacroGroup(st, rng);
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;
  if (k < 2) return false;

  const ui = rng.int(k);
  let vi = rng.int(k - 1);
  if (vi >= ui) vi++;
  const u = units[ui] as SiblingUnit;
  const v = units[vi] as SiblingUnit;

  const bu = unitBounds(st, u);
  const bv = unitBounds(st, v);
  st.shiftLeaves(u.leaves, bv.c0 - bu.c0, bv.r0 - bu.r0);
  st.shiftLeaves(v.leaves, bu.c0 - bv.c0, bu.r0 - bv.r0);

  if (!st.legalizeFrom(g, ui, vi)) return false;
  return st.validate(g) === '';
}

/**
 * Leaf Group Reshape / `turn` / Harmonic `dagRemake`: flips orientation (`0 <-> 1`), tries a
 * different grid width/fold, or snaps internal nodes to current external neighbors!
 */
function moveLeafReshape(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.leafGroups.length === 0) return false;
  const g = meta.leafGroups[rng.int(meta.leafGroups.length)] as number;
  const mCount = (meta.coreKids[g] as number[]).length;
  const curW = (st.c1[g] as number) - (st.c0[g] as number) + 1;
  const curH = (st.r1[g] as number) - (st.r0[g] as number) + 1;

  const mode = rng.int(4);
  let orient: 0 | 1;
  let width = 0;
  if (mode === 0) {
    // Flip orientation (horizontal <-> vertical)
    orient = curW >= curH ? 1 : 0;
    width = 1 + rng.int(Math.min(mCount, Math.max(2, Math.ceil(Math.sqrt(mCount)) + 1)));
  } else if (mode === 1) {
    // Full single horizontal row (span = mCount, orient = 0) — critical for bus/data/networks strips!
    orient = 0;
    width = mCount;
  } else if (mode === 2) {
    // Re-optimize interior in current orientation using current external partners
    orient = curW >= curH ? 0 : 1;
    width = 0;
  } else {
    // Specific aspect width (1..mCount)
    orient = rng.int(2) === 0 ? 0 : 1;
    width = 1 + rng.int(mCount);
  }
  if (!dagRemake(st, g, orient, width)) return false;
  st.alignNodesToPartners(g);
  return st.validate(g) === '';
}

/** Compact Pull: shifts a sibling unit 1–2 cells toward its connected partners to close dead space. */
function moveCompactPull(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.macroGroups.length === 0) return false;
  const g = pickMacroGroup(st, rng);
  const units = meta.unitsOf[g] as SiblingUnit[];
  const ui = rng.int(units.length);
  const u = units[ui] as SiblingUnit;
  const bu = unitBounds(st, u);
  const uc = (bu.c0 + bu.c1) * 0.5;
  const ur = (bu.r0 + bu.r1) * 0.5;

  // Weighted centroid of external partners of u's leaves
  let sumC = 0;
  let sumR = 0;
  let wt = 0;
  const ms = u.members;
  for (let i = 0; i < u.leaves.length; i++) {
    const l = u.leaves[i] as number;
    const es = meta.edgesOfBox[l] as Int32Array;
    for (let j = 0; j < es.length; j++) {
      const e = meta.m.edges[es[j] as number] as (typeof meta.m.edges)[number];
      const other = e.u === l ? e.v : e.u;
      let inside = false;
      for (let mi = 0; mi < ms.length; mi++) {
        if (isInside(meta.m, other, ms[mi] as number)) {
          inside = true;
          break;
        }
      }
      if (inside) continue;
      const w = e.kind === 0 ? 2 : 1;
      sumC += w * (((st.c0[other] as number) + (st.c1[other] as number)) * 0.5);
      sumR += w * (((st.r0[other] as number) + (st.r1[other] as number)) * 0.5);
      wt += w;
    }
  }
  if (wt === 0) return false;
  const tc = sumC / wt;
  const tr = sumR / wt;
  const dc = tc > uc + 0.5 ? 1 : tc < uc - 0.5 ? -1 : 0;
  const dr = tr > ur + 0.5 ? 1 : tr < ur - 0.5 ? -1 : 0;
  if (dc === 0 && dr === 0) return false;

  const stepC = rng.int(2) === 0 ? dc : 0;
  const stepR = stepC === 0 ? dr : rng.int(2) === 0 ? dr : 0;
  if (stepC === 0 && stepR === 0) return false;

  st.shiftLeaves(u.leaves, stepC, stepR);
  if (!st.legalizeFrom(g, ui, -1)) return false;
  return st.validate(g) === '';
}

/** Border Pin Flip: switches a `mount: border` pin to another face (0/1/2/3) of its group. */
function movePinFlip(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.movablePins.length === 0) return false;
  const p = meta.movablePins[rng.int(meta.movablePins.length)] as number;
  const cur = st.side[p] as number;
  const next = (cur + 1 + rng.int(3)) % 4;
  st.side[p] = next;
  const g = meta.m.parent[p] as number;
  st.alignPins(g);
  if (!st.legalizeFrom(g, -1, -1)) return false;
  return st.validate(g) === '';
}

/** Straight-line alignment move: pulls leaf nodes inside a group (or all leaf groups) straight to partner columns. */
function moveAlignNodes(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.leafGroups.length === 0) return false;
  const target =
    rng.int(3) === 0 ? -1 : (meta.leafGroups[rng.int(meta.leafGroups.length)] as number);
  if (!st.alignNodesToPartners(target)) return false;
  return st.validate(target) === '';
}

/**
 * Applies one random move from the unified grid-native portfolio directly onto `st`.
 * Returns `true` if a valid move was applied (state may still match backup hash; caller checks),
 * or `false` if the move could not be applied (caller MUST restore `st` from backup on `false`!).
 */
export function applyRandomMove(st: GridState, rng: Rng, zones = -1): boolean {
  const { meta } = st;
  if (zones >= 0) {
    // The share of the moves of zones is given (of 100): the others keep their shares among themselves.
    if (rng.int(100) < zones && meta.macroGroups.length > 0) {
      const z = rng.int(38);
      const carry = Math.round(((GZ.saCarry ?? 0) * 38) / 38);
      if (z < carry) return moveZoneCarry(st, rng);
      if (z < 24) return moveZoneRelocate(st, rng);
      if (z < 34) return moveZoneSwap(st, rng);
      return moveCompactPull(st, rng);
    }
    const q = rng.int(62);
    if (meta.movablePins.length > 0 && q < 4) return movePinFlip(st, rng);
    if (q < 30 && meta.movableNodes.length > 0) return moveNodeSlide(st, rng);
    if (q < 44 && meta.movableNodes.length >= 2) return moveNodeSwap(st, rng);
    if (q < 56 && meta.leafGroups.length > 0) return moveLeafReshape(st, rng);
    if (meta.leafGroups.length > 0) return moveAlignNodes(st, rng);
    return moveNodeSlide(st, rng);
  }
  const r = rng.int(100);
  if (meta.movablePins.length > 0 && r < 4) return movePinFlip(st, rng);
  if (r < 30 && meta.movableNodes.length > 0) return moveNodeSlide(st, rng);
  if (r < 44 && meta.movableNodes.length >= 2) return moveNodeSwap(st, rng);
  if (r < 44 + (GZ.saCarry ?? 0) && meta.macroGroups.length > 0) return moveZoneCarry(st, rng);
  if (r < 68 && meta.macroGroups.length > 0) return moveZoneRelocate(st, rng);
  if (r < 78 && meta.macroGroups.length > 0) return moveZoneSwap(st, rng);
  if (r < 90 && meta.leafGroups.length > 0) return moveLeafReshape(st, rng);
  if (r < 96 && meta.leafGroups.length > 0) return moveAlignNodes(st, rng);
  if (meta.macroGroups.length > 0) return moveCompactPull(st, rng);
  return moveNodeSlide(st, rng);
}

/**
 * Generates deterministic high-leverage single-move neighbor states from `base` for greedy tail
 * polishing and Phase-3 drawn polish (`moves` jobs).
 */
export function generateDeterministicMoves(base: GridState, limit: number): GridState[] {
  const { meta } = base;
  const out: GridState[] = [];
  const seen = new Set<number>([base.hash()]);
  const work = base.clone();

  const emit = (): void => {
    if (work.validate() !== '') return;
    const h = work.hash();
    if (seen.has(h)) return;
    seen.add(h);
    out.push(work.clone());
  };

  // 1. Leaf group harmonic dagRemake (both orientations)
  for (const g of meta.leafGroups) {
    if (out.length >= limit) return out;
    for (const orient of [0, 1] as const) {
      work.copyFrom(base);
      if (dagRemake(work, g, orient, 0)) emit();
      if (out.length >= limit) return out;
    }
  }

  // 2. Border pin flips
  for (const p of meta.movablePins) {
    if (out.length >= limit) return out;
    const cur = base.side[p] as number;
    const g = meta.m.parent[p] as number;
    for (let s = 0; s < 4; s++) {
      if (s === cur) continue;
      work.copyFrom(base);
      work.side[p] = s;
      work.alignPins(g);
      if (work.legalizeFrom(g, -1, -1)) emit();
      if (out.length >= limit) return out;
    }
  }

  // 3. Connected sibling unit face shifts (RIGHT / BELOW / LEFT / ABOVE)
  for (const g of meta.macroGroups) {
    const units = meta.unitsOf[g] as SiblingUnit[];
    const adjAll = meta.unitAdj.get(g);
    if (!adjAll) continue;
    for (let ui = 0; ui < units.length; ui++) {
      const u = units[ui] as SiblingUnit;
      const bu = unitBounds(base, u);
      const uw = bu.c1 - bu.c0;
      const uh = bu.r1 - bu.r0;
      const nbrs = adjAll[ui] ?? [];
      for (let ni = 0; ni < Math.min(2, nbrs.length); ni++) {
        const vi = (nbrs[ni] as { to: number }).to;
        const bv = unitBounds(base, units[vi] as SiblingUnit);
        const targets: Array<readonly [number, number]> = [
          [bv.c1 + 1, bv.r0],
          [bv.c0, bv.r1 + 1],
          [bv.c0 - 1 - uw, bv.r0],
          [bv.c0, bv.r0 - 1 - uh],
        ];
        for (const [tc0, tr0] of targets) {
          if (tc0 === bu.c0 && tr0 === bu.r0) continue;
          work.copyFrom(base);
          work.shiftLeaves(u.leaves, tc0 - bu.c0, tr0 - bu.r0);
          if (work.legalizeFrom(g, ui, vi)) emit();
          if (out.length >= limit) return out;
        }
      }
    }
  }

  // 4. Local node slides (partner-aligned & cardinal ±1 steps) and sibling swaps
  for (const u of meta.movableNodes) {
    if (out.length >= limit) return out;
    const g = meta.m.parent[u] as number;
    const uc = base.col[u] as number;
    const ur = base.row[u] as number;
    const cands: Array<readonly [number, number]> = [
      [uc + 1, ur],
      [uc - 1, ur],
      [uc, ur + 1],
      [uc, ur - 1],
    ];
    for (const [tc, tr] of cands) {
      work.copyFrom(base);
      const hit = leafAtCell(work, tc, tr, u);
      if (
        hit >= 0 &&
        (meta.m.parent[hit] as number) === g &&
        !meta.isPin[hit] &&
        !meta.inWrittenFollower[hit] &&
        !meta.m.phantom[hit]
      ) {
        work.col[u] = tc;
        work.row[u] = tr;
        work.col[hit] = uc;
        work.row[hit] = ur;
        work.recomputeSpans();
        if (meta.writtenLikes.length > 0) work.syncWrittenLike();
        emit();
      } else if (hit < 0) {
        work.col[u] = tc;
        work.row[u] = tr;
        if (work.legalizeFrom(g, meta.unitIdxOf[u] as number, -1)) emit();
      }
      if (out.length >= limit) return out;
    }
  }

  return out;
}
