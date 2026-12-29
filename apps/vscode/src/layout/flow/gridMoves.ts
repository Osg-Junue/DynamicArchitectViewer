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

/**
 * Computes internal flow-DAG stages + 4-sweep 1D Gauss-Seidel harmonic terminal propagation for
 * leaf group `g`, placing its core leaves at integer offsets starting at `(baseC, baseR)` and
 * aligning its border pins. Does NOT legalize ancestors yet (call `st.legalizeFrom(parent[g])`
 * after, or use `dagRemake`).
 *
 * - `orient = 0`: stages run left-to-right (columns), perpendicular harmonic pull along rows.
 * - `orient = 1`: stages run top-to-bottom (rows), perpendicular harmonic pull along columns.
 * - `peerWidth > 0`: for a peer pool (1 internal stage) or folded DAG, target number of columns
 *   (`orient = 0`) or rows (`orient = 1`).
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

  const idxOf = new Map<number, number>();
  for (let i = 0; i < k; i++) idxOf.set(kids[i] as number, i);

  // Build internal flow DAG among core kids (work edges; break any cycle by flowIdx)
  const out: number[][] = Array.from({ length: k }, () => []);
  const inp: number[][] = Array.from({ length: k }, () => []);
  const indeg = new Int32Array(k);
  const internalAdj: number[][] = Array.from({ length: k }, () => []);
  const seenEdge = new Set<number>();

  const addInternalEdge = (ui: number, vi: number, isWork: boolean): void => {
    if (ui === vi) return;
    (internalAdj[ui] as number[]).push(vi);
    (internalAdj[vi] as number[]).push(ui);
    if (!isWork) return;
    const key = ui * k + vi;
    if (seenEdge.has(key)) return;
    seenEdge.add(key);
    (out[ui] as number[]).push(vi);
    (inp[vi] as number[]).push(ui);
    indeg[vi] = (indeg[vi] as number) + 1;
  };

  for (let i = 0; i < k; i++) {
    const u = kids[i] as number;
    const es = edgesOfBox[u] as Int32Array;
    for (let j = 0; j < es.length; j++) {
      const e = m.edges[es[j] as number] as (typeof m.edges)[number];
      if (e.u !== u) continue;
      const vi = idxOf.get(e.v);
      if (vi === undefined) continue;
      addInternalEdge(i, vi, e.kind === 0 && e.work);
    }
  }
  // Also mirror internal edges that exist only in a follower of `g` (e.g., `gw2 --> arch2` in a copy)
  const wls = meta.writtenByRoot.get(g);
  if (wls) {
    for (const wl of wls) {
      const fToIdx = new Map<number, number>();
      for (const [rb, fb] of wl.allPairs) {
        const idx = idxOf.get(rb);
        if (idx !== undefined) fToIdx.set(fb, idx);
      }
      for (const [fb, ui] of fToIdx) {
        const es = edgesOfBox[fb] as Int32Array;
        for (let j = 0; j < es.length; j++) {
          const e = m.edges[es[j] as number] as (typeof m.edges)[number];
          if (e.u !== fb) continue;
          const vi = fToIdx.get(e.v);
          if (vi === undefined) continue;
          addInternalEdge(ui, vi, e.kind === 0 && e.work);
        }
      }
    }
  }

  // Topological sort (Kahn) -> ASAP longest-path stages
  const rank = new Int32Array(k);
  const q: number[] = [];
  const rem = indeg.slice();
  for (let i = 0; i < k; i++) if (rem[i] === 0) q.push(i);
  const topo: number[] = [];
  for (let h = 0; h < q.length; h++) {
    const u = q[h] as number;
    topo.push(u);
    const ru = rank[u] as number;
    for (const v of out[u] as number[]) {
      if (ru + 1 > (rank[v] as number)) rank[v] = ru + 1;
      rem[v] = (rem[v] as number) - 1;
      if (rem[v] === 0) q.push(v);
    }
  }
  // Any residual cycle members get ordered by flowIdx
  if (topo.length < k) {
    for (let i = 0; i < k; i++) {
      if ((rem[i] as number) > 0) topo.push(i);
    }
  }

  let maxRank = 0;
  for (let i = 0; i < k; i++) if ((rank[i] as number) > maxRank) maxRank = rank[i] as number;

  // Pull pure sources forward (ALAP tightening) so single-step branches stand right next to what they feed
  if (maxRank > 0) {
    for (let ti = topo.length - 1; ti >= 0; ti--) {
      const u = topo[ti] as number;
      if ((inp[u] as number[]).length > 0 || (out[u] as number[]).length === 0) continue;
      let minChild = maxRank;
      for (const v of out[u] as number[]) {
        if ((rank[v] as number) - 1 < minChild) minChild = (rank[v] as number) - 1;
      }
      if (minChild > (rank[u] as number)) rank[u] = minChild;
    }
  }

  // Harmonic terminal propagation along the perpendicular axis (4 Gauss-Seidel sweeps)
  // Also compute parallel external pull for peer pools (maxRank === 0).
  const extSumPerp = new Float64Array(k);
  const extWtPerp = new Float64Array(k);
  const extSumPar = new Float64Array(k);
  const extWtPar = new Float64Array(k);

  if (useExternalCoords) {
    for (let i = 0; i < k; i++) {
      const u = kids[i] as number;
      const es = edgesOfBox[u] as Int32Array;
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
        extSumPerp[i] = (extSumPerp[i] as number) + w * perp;
        extWtPerp[i] = (extWtPerp[i] as number) + w;
        extSumPar[i] = (extSumPar[i] as number) + w * par;
        extWtPar[i] = (extWtPar[i] as number) + w;
      }
    }
  }

  const p = new Float64Array(k);
  const flowOrder = kids.map((u, i) => ({ i, f: (m.flowIdx[u] as number) * 1e-4 + i * 1e-6 }));
  for (let i = 0; i < k; i++) {
    const wt = extWtPerp[i] as number;
    const tie = (flowOrder[i] as { f: number }).f;
    p[i] = wt > 0 ? (extSumPerp[i] as number) / wt : i * 0.5 + tie;
  }

  for (let sweep = 0; sweep < 4; sweep++) {
    for (let i = 0; i < k; i++) {
      let num = (extSumPerp[i] as number) + 0.08 * ((m.flowIdx[kids[i] as number] as number) % 32);
      let den = (extWtPerp[i] as number) + 0.08;
      const nb = internalAdj[i] as number[];
      for (let j = 0; j < nb.length; j++) {
        num += p[nb[j] as number] as number;
        den += 1.0;
      }
      p[i] = num / den;
    }
  }

  const localC = new Int32Array(k);
  const localR = new Int32Array(k);

  if (maxRank === 0) {
    // Peer pool (no internal flow edges): arrange in a grid of `W` columns (orient 0) or rows (orient 1)
    const order = Array.from({ length: k }, (_, i) => i).sort((a, b) => {
      const pa =
        (extWtPar[a] as number) > 0 ? (extSumPar[a] as number) / (extWtPar[a] as number) : 0;
      const pb =
        (extWtPar[b] as number) > 0 ? (extSumPar[b] as number) / (extWtPar[b] as number) : 0;
      // When forming a horizontal row (`span === k` with orient 0), sort by horizontal partner coordinate `par` first!
      const horizRow = orient === 0 && (peerWidth >= k || (peerWidth === 0 && k <= 4));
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
    });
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
    const stages: number[][] = Array.from({ length: numStages }, () => []);
    for (let i = 0; i < k; i++) (stages[rank[i] as number] as number[]).push(i);
    let maxH = 1;
    for (const s of stages) {
      s.sort(
        (a, b) =>
          (p[a] as number) - (p[b] as number) ||
          (m.flowIdx[kids[a] as number] as number) - (m.flowIdx[kids[b] as number] as number) ||
          a - b,
      );
      if (s.length > maxH) maxH = s.length;
    }

    // Optional 2-row folding for long chains when requested (`peerWidth >= 2 && peerWidth < numStages`)
    if (orient === 0 && peerWidth >= 2 && peerWidth < numStages && maxH <= 2) {
      for (let s = 0; s < numStages; s++) {
        const band = Math.floor(s / peerWidth);
        const colInBand = s % peerWidth;
        const stNodes = stages[s] as number[];
        for (let j = 0; j < stNodes.length; j++) {
          const idx = stNodes[j] as number;
          localC[idx] = colInBand;
          localR[idx] = band * maxH + j;
        }
      }
    } else {
      // Snap sparse stages to their harmonic target slot within [0..maxH-1]!
      // Normalize `p` into `[0..maxH-1]` range for snapping
      let pMin = Number.POSITIVE_INFINITY;
      let pMax = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < k; i++) {
        if ((p[i] as number) < pMin) pMin = p[i] as number;
        if ((p[i] as number) > pMax) pMax = p[i] as number;
      }
      const pSpan = pMax - pMin;

      for (let s = 0; s < numStages; s++) {
        const stNodes = stages[s] as number[];
        const mLen = stNodes.length;
        const slots = new Int32Array(mLen);
        if (mLen === maxH || maxH === 1) {
          for (let j = 0; j < mLen; j++) slots[j] = j;
        } else {
          for (let j = 0; j < mLen; j++) {
            const idx = stNodes[j] as number;
            const norm =
              pSpan > 1e-6
                ? (((p[idx] as number) - pMin) / pSpan) * (maxH - 1)
                : (j * (maxH - 1)) / Math.max(1, mLen - 1);
            let want = Math.max(0, Math.min(maxH - 1, Math.round(norm)));
            if (j > 0 && want <= (slots[j - 1] as number)) want = (slots[j - 1] as number) + 1;
            slots[j] = want;
          }
          // Pull back if overflowed maxH - 1
          const overflow = (slots[mLen - 1] as number) - (maxH - 1);
          if (overflow > 0) {
            for (let j = mLen - 1; j >= 0; j--) {
              slots[j] = Math.min(slots[j] as number, maxH - 1 - (mLen - 1 - j));
            }
          }
        }
        for (let j = 0; j < mLen; j++) {
          const idx = stNodes[j] as number;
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
  // The order in which every unit comes after those that must stand before it.
  const waits = new Int32Array(k);
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) if (before[i * k + j]) waits[j] = (waits[j] as number) + 1;
  }
  const order = new Int32Array(k);
  let n = 0;
  for (let i = 0; i < k; i++) if (waits[i] === 0) order[n++] = i;
  for (let h = 0; h < n; h++) {
    const i = order[h] as number;
    for (let j = 0; j < k; j++) {
      if (!before[i * k + j]) continue;
      waits[j] = (waits[j] as number) - 1;
      if (waits[j] === 0) order[n++] = j;
    }
  }
  if (n < k) return false;
  // The least place of each, and with them the least extent.
  const least = new Int32Array(k);
  let extent = 0;
  for (let h = 0; h < k; h++) {
    const i = order[h] as number;
    const end = (least[i] as number) + (size[i] as number);
    if (end > extent) extent = end;
    for (let j = 0; j < k; j++) {
      if (before[i * k + j] && end + 1 > (least[j] as number)) least[j] = end + 1;
    }
  }
  // The last place of each inside that extent.
  const last = new Int32Array(k);
  for (let h = k - 1; h >= 0; h--) {
    const i = order[h] as number;
    let hi = extent - (size[i] as number);
    for (let j = 0; j < k; j++) {
      if (before[i * k + j] && (last[j] as number) - (size[i] as number) - 1 < hi) {
        hi = (last[j] as number) - (size[i] as number) - 1;
      }
    }
    last[i] = hi;
  }
  // Each where it is wanted, as far as those before it and the extent let it.
  for (let h = 0; h < k; h++) {
    const i = order[h] as number;
    let lo = 0;
    for (let j = 0; j < k; j++) {
      if (before[j * k + i] && (out[j] as number) + (size[j] as number) + 1 > lo) {
        lo = (out[j] as number) + (size[j] as number) + 1;
      }
    }
    const w = want[i] as number;
    out[i] = w < lo ? lo : w > (last[i] as number) ? (last[i] as number) : w;
  }
  return true;
}

/**
 * Carries sibling unit `ui` of group `g` to the place beside its sibling `vi` (`side`: 0 right of it,
 * 1 below, 2 left, 3 above), past whatever stands between them. How the other units stand to one
 * another is kept: of every two, which is left of or above which is read from the cells; the unit
 * carried stands to each of them as `vi` does. The cells then follow from these relations alone, each
 * unit staying where it stood unless one has to pass or the box can be smaller: the place left closes,
 * the place taken opens, and nothing is pushed out of the way through others. With `ui < 0` nothing
 * is carried and the box is only closed up.
 */
export function carryUnit(st: GridState, g: number, ui: number, vi: number, side: number): boolean {
  const { meta } = st;
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;
  if (k < 2 || ui === vi || ui >= k || vi >= k) return false;
  const c0 = new Int32Array(k);
  const r0 = new Int32Array(k);
  const w = new Int32Array(k);
  const h = new Int32Array(k);
  for (let i = 0; i < k; i++) {
    const b = unitBounds(st, units[i] as SiblingUnit);
    c0[i] = b.c0;
    r0[i] = b.r0;
    w[i] = b.c1 - b.c0;
    h[i] = b.r1 - b.r0;
  }
  const left = new Uint8Array(k * k);
  const above = new Uint8Array(k * k);
  for (let i = 0; i < k; i++) {
    if (i === ui) continue;
    for (let j = i + 1; j < k; j++) {
      if (j === ui) continue;
      // Cells between the two, across and down (less than none: they share columns, or rows).
      const gapX =
        Math.max(
          (c0[j] as number) - (c0[i] as number) - (w[i] as number),
          (c0[i] as number) - (c0[j] as number) - (w[j] as number),
        ) - 1;
      const gapY =
        Math.max(
          (r0[j] as number) - (r0[i] as number) - (h[i] as number),
          (r0[i] as number) - (r0[j] as number) - (h[j] as number),
        ) - 1;
      if (gapX < 0 && gapY < 0) return false;
      if (gapX >= 0 && (gapY < 0 || gapX >= gapY)) {
        if ((c0[i] as number) < (c0[j] as number)) left[i * k + j] = 1;
        else left[j * k + i] = 1;
      } else if ((r0[i] as number) < (r0[j] as number)) above[i * k + j] = 1;
      else above[j * k + i] = 1;
    }
  }
  if (ui >= 0) {
    for (let x = 0; x < k; x++) {
      if (x === ui || x === vi) continue;
      left[ui * k + x] = left[vi * k + x] as number;
      left[x * k + ui] = left[x * k + vi] as number;
      above[ui * k + x] = above[vi * k + x] as number;
      above[x * k + ui] = above[x * k + vi] as number;
    }
    if (side === 0) left[vi * k + ui] = 1;
    else if (side === 1) above[vi * k + ui] = 1;
    else if (side === 2) left[ui * k + vi] = 1;
    else above[ui * k + vi] = 1;
  }
  // The copies of a pile stand in one column: what is left or right of one is so of all.
  const pilesHere = meta.pileUnits.get(g);
  if (pilesHere) {
    for (const us of pilesHere) {
      const lead = us.includes(ui) ? [ui] : us;
      for (let x = 0; x < k; x++) {
        if (us.includes(x)) continue;
        let l = 0;
        let r = 0;
        for (const u of lead) {
          l |= left[u * k + x] as number;
          r |= left[x * k + u] as number;
        }
        for (const u of us) {
          left[u * k + x] = l;
          left[x * k + u] = r;
        }
      }
      for (let i = 0; i < us.length; i++) {
        for (let j = i + 1; j < us.length; j++) {
          const a = us[i] as number;
          const b = us[j] as number;
          above[a * k + b] = 1;
          above[b * k + a] = 0;
          left[a * k + b] = 0;
          left[b * k + a] = 0;
        }
      }
    }
  }

  // Where each is wanted: where it stood; the unit carried, in the middle of what its lines lead to
  // (beside `vi` where it has no lines).
  let baseC = 1 << 29;
  let baseR = 1 << 29;
  for (let i = 0; i < k; i++) {
    if (i === ui) continue;
    if ((c0[i] as number) < baseC) baseC = c0[i] as number;
    if ((r0[i] as number) < baseR) baseR = r0[i] as number;
  }
  const wantC = new Int32Array(k);
  const wantR = new Int32Array(k);
  for (let i = 0; i < k; i++) {
    wantC[i] = (c0[i] as number) - baseC;
    wantR[i] = (r0[i] as number) - baseR;
  }
  if (ui >= 0) {
    const u = units[ui] as SiblingUnit;
    let sumC = 0;
    let sumR = 0;
    let wt = 0;
    for (let i = 0; i < u.leaves.length; i++) {
      const l = u.leaves[i] as number;
      const es = meta.edgesOfBox[l] as Int32Array;
      for (let j = 0; j < es.length; j++) {
        const e = meta.m.edges[es[j] as number] as (typeof meta.m.edges)[number];
        const other = e.u === l ? e.v : e.u;
        if (u.members.some((mb) => isInside(meta.m, other, mb))) continue;
        const wgt = e.kind === 0 ? 2 : 1;
        sumC += wgt * (((st.c0[other] as number) + (st.c1[other] as number)) * 0.5);
        sumR += wgt * (((st.r0[other] as number) + (st.r1[other] as number)) * 0.5);
        wt += wgt;
      }
    }
    wantC[ui] =
      wt > 0 ? Math.round(sumC / wt - (w[ui] as number) * 0.5) - baseC : (wantC[vi] as number);
    wantR[ui] =
      wt > 0 ? Math.round(sumR / wt - (h[ui] as number) * 0.5) - baseR : (wantR[vi] as number);
  }

  if (pilesHere && ui >= 0) {
    for (const us of pilesHere) {
      if (us.includes(ui)) for (const u of us) wantC[u] = wantC[ui] as number;
    }
  }

  const atC = new Int32Array(k);
  const atR = new Int32Array(k);
  if (!alongAxis(k, left, w, wantC, atC) || !alongAxis(k, above, h, wantR, atR)) return false;

  // The whole is set so that most of the others stay where they stood (the middle one of their shifts).
  const shiftOf = (at: Int32Array, want: Int32Array): number => {
    const d: number[] = [];
    for (let i = 0; i < k; i++) if (i !== ui) d.push((at[i] as number) - (want[i] as number));
    d.sort((a, b) => a - b);
    return d[(d.length - 1) >> 1] as number;
  };
  const backC = shiftOf(atC, wantC);
  const backR = shiftOf(atR, wantR);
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
      st.recomputeSpans();
      if (meta.writtenLikes.length > 0) st.syncWrittenLike();
      return st.validate() === '';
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
      st.compressEmpty();
      return st.validate() === '';
    }
  }

  if (!st.legalizeFrom(g, meta.unitIdxOf[u] as number, -1)) return false;
  return st.validate() === '';
}

/** Local Node Swap: swaps two distinct non-pin core leaf siblings inside the same group. */
function moveNodeSwap(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  // Pick a random movable node, then another movable core sibling in its parent
  if (meta.movableNodes.length < 2) return false;
  const u = meta.movableNodes[rng.int(meta.movableNodes.length)] as number;
  const g = meta.m.parent[u] as number;
  const cores = meta.coreKids[g] as number[];
  const sibs: number[] = [];
  for (const c of cores) {
    if (c !== u && meta.isLeaf[c] && !meta.m.phantom[c] && !meta.inWrittenFollower[c]) sibs.push(c);
  }
  if (sibs.length === 0) return false;
  const v = sibs[rng.int(sibs.length)] as number;
  const uc = st.col[u] as number;
  const ur = st.row[u] as number;
  st.col[u] = st.col[v] as number;
  st.row[u] = st.row[v] as number;
  st.col[v] = uc;
  st.row[v] = ur;
  st.recomputeSpans();
  if (meta.writtenLikes.length > 0) st.syncWrittenLike();
  if ((meta.pinsOf[g] as number[]).length > 0) {
    st.alignPins(g);
    st.recomputeSpans();
    if (meta.writtenLikes.length > 0) st.syncWrittenLike();
  }
  return st.validate() === '';
}

/**
 * Picks a macro-group weighted by its sibling count and depth priority (top-level groups with many
 * sibling zones carry the global skeleton and must not be starved by dozens of tiny 2-node subgroups!).
 */
function pickMacroGroup(st: GridState, rng: Rng): number {
  const { meta } = st;
  const groups = meta.macroGroups;
  if (groups.length === 1) return groups[0] as number;
  let totalW = 0;
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i] as number;
    const k = (meta.unitsOf[g] as SiblingUnit[]).length;
    // Root & shallow groups with many zones get strong proportional weight (zero size-branching!)
    const depthBoost = g === 0 ? 4 : meta.depth[g] === 1 ? 2 : 1;
    totalW += k * depthBoost;
  }
  let pick = rng.int(totalW);
  for (let i = 0; i < groups.length; i++) {
    const g = groups[i] as number;
    const k = (meta.unitsOf[g] as SiblingUnit[]).length;
    const depthBoost = g === 0 ? 4 : meta.depth[g] === 1 ? 2 : 1;
    pick -= k * depthBoost;
    if (pick < 0) return g;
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
    if (meta.leafGroups.includes(head)) {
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
  return carryUnit(st, g, ui, vi, side) && st.validate() === '';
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
  return st.validate() === '';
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
  return st.validate() === '';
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
  for (let i = 0; i < u.leaves.length; i++) {
    const l = u.leaves[i] as number;
    const es = meta.edgesOfBox[l] as Int32Array;
    for (let j = 0; j < es.length; j++) {
      const e = meta.m.edges[es[j] as number] as (typeof meta.m.edges)[number];
      const other = e.u === l ? e.v : e.u;
      if (u.members.some((mb) => isInside(meta.m, other, mb))) continue;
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
  return st.validate() === '';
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
  return st.validate() === '';
}

/** Straight-line alignment move: pulls leaf nodes inside a group (or all leaf groups) straight to partner columns. */
function moveAlignNodes(st: GridState, rng: Rng): boolean {
  const { meta } = st;
  if (meta.leafGroups.length === 0) return false;
  const target =
    rng.int(3) === 0 ? -1 : (meta.leafGroups[rng.int(meta.leafGroups.length)] as number);
  if (!st.alignNodesToPartners(target)) return false;
  return st.validate() === '';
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
