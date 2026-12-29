/**
 * Unified Elastic Grid-Native Search Engine (`W2 + B1`).
 *
 * Combines:
 * 1. Systematic part-by-part steepest-descent (`settleGrid`) over EVERY editable sibling unit
 *    (groups, `like` piles, nodes, border pins) using:
 *    - Local cell slides, sibling swaps, and mirrored 1-line column/row insertions (`insertLine`)
 *    - Elastic face-flush zone relocations & sibling swaps (`legalizeFrom` O(K^2) compaction)
 *    - Order-preserving group transpose (`turn`), `k`-row/col folding, and harmonic `dagRemake`
 *    - Cross-zone straight-line alignment (`alignNodesToPartners`)
 * 2. Guided `around`-scoped multi-part shakes (`shakeGrid`) that escape coupled local barriers
 *    (temporarily relaxing `astray` during the kick, then settling ONLY the kicked part's local
 *    neighborhood!) in milliseconds via `CellJudge` incremental Pass-0.
 * 3. Independent deterministic chains (`runGridChain`) designed to run in parallel across worker
 *    threads (`searchAhead` / `Threads.search`) with 100% identical deterministic results on 1T–8T.
 */
import type { CellSnap } from './arrangement';
import { CellJudge, type CellScore, compareCellScore, walked } from './cellJudge';
import type { Engine } from './engine';
import { estimatePass0, estimatePass0Blame } from './estimate';
import { applyRandomMove, carryUnit, dagRemake, Rng } from './gridMoves';
import { GZ } from './gz';
import { type GridMeta, GridState, type SiblingUnit } from './gridState';
import { byRules, rulesOf, type Shape, shapeOf } from './judge';
import type { FlowParams } from './params';

/** A distinct elite grid solution produced by a search chain. */
export interface GridElite {
  snap: CellSnap;
  score: CellScore;
  hash: number;
}

/** Result of one independent grid-native search chain. */
export interface ChainResult {
  /** Arrangements the annealing passed on its way. */
  taps?: ReturnType<GridState['snap']>[];
  elites: GridElite[];
  tried: number;
  taken: number;
  shakenTried: number;
  shakenTaken: number;
  /** The temperature the annealing was at when the chain ended in the middle of it (`saStop`). */
  temp?: number;
}

/** Editable part unit for systematic steepest descent and `around`-scoped shakes. */
interface SearchPart {
  id: number;
  kind: 'unit' | 'node' | 'pin';
  /** Box id (for node/pin) or primary member box (for unit). */
  box: number;
  parent: number;
  unit?: SiblingUnit;
  /** All active leaves inside this part (including any written-like followers? No, leader leaves; followers mirror!). */
  leaves: Int32Array;
  /** Whether this part is a leaf group eligible for transpose / k-fold / dagRemake. */
  isLeafGroup: boolean;
}

const GAIN_EPS = 0.03;

/** EXPERIMENT (gz1): which kind of candidate was made last, and how often each kind was tried and taken. */
let lastKind = 'other';
const note = (what: unknown): void => {
  (globalThis as { __GZ_LOG?: unknown[] }).__GZ_LOG?.push(what);
};
const tally = (what: string): void => {
  const t = ((globalThis as { __GZ_CNT?: Record<string, number> }).__GZ_CNT ??= {});
  t[what] = (t[what] ?? 0) + 1;
};

/** Builds the ordered list of editable parts (outermost groups first, then inner groups, nodes, pins) and adjacency. */
function buildSearchParts(meta: GridMeta): { parts: SearchPart[]; aroundOf: number[][] } {
  const {
    m,
    groupsShallow,
    unitsOf,
    movableNodes,
    movablePins,
    inWrittenFollower,
    leafGroups,
    edgesOfBox,
  } = meta;
  const leafSet = new Set(leafGroups);
  const parts: SearchPart[] = [];
  const boxToPart = new Map<number, number>();

  // 1. Group/pile units shallowest-first (root's top-level zones FIRST so skeleton snaps cleanly!)
  for (let gi = 0; gi < groupsShallow.length; gi++) {
    const g = groupsShallow[gi] as number;
    if (g > 0 && inWrittenFollower[g]) continue;
    if (meta.lockedGroups[g]) continue;
    const units = unitsOf[g] as SiblingUnit[];
    for (const u of units) {
      if (!u.isGroupUnit) continue;
      const head = u.members[0] as number;
      if (inWrittenFollower[head] && !(meta.apart && meta.piled[head])) continue;
      const id = parts.length;
      // Pile leaders (`u.members.length >= 2`) MUST also reshape (transpose / k-fold / dagRemake),
      // mirroring their new shape to all stacked copies via `syncWrittenLike()`!
      const isLeafGroup = !inWrittenFollower[head] && !meta.lockedGroups[head] && leafSet.has(head);
      parts.push({
        id,
        kind: 'unit',
        box: head,
        parent: g,
        unit: u,
        leaves: u.leaves,
        isLeafGroup,
      });
      for (const mb of u.members) boxToPart.set(mb, id);
    }
  }

  // 2. Movable leaf nodes (non-pin, non-follower)
  for (const node of movableNodes) {
    const id = parts.length;
    const p = m.parent[node] as number;
    parts.push({
      id,
      kind: 'node',
      box: node,
      parent: p,
      leaves: Int32Array.from([node]),
      isLeafGroup: false,
    });
    boxToPart.set(node, id);
  }

  // 3. Movable border pins
  for (const pin of movablePins) {
    const id = parts.length;
    const p = m.parent[pin] as number;
    parts.push({
      id,
      kind: 'pin',
      box: pin,
      parent: p,
      leaves: Int32Array.from([pin]),
      isLeafGroup: false,
    });
    boxToPart.set(pin, id);
  }

  // Build `around` neighborhood for every part (siblings in same parent, parent itself, and directly connected parts!)
  const aroundOf: number[][] = parts.map((pt) => {
    const set = new Set<number>([pt.id]);
    const addBox = (b: number): void => {
      const pid = boxToPart.get(b);
      if (pid !== undefined) set.add(pid);
      if (b > 0) {
        const pp = boxToPart.get(m.parent[b] as number);
        if (pp !== undefined) set.add(pp);
      }
    };
    // Siblings in same parent
    for (const k of meta.kids[pt.parent] as number[]) addBox(k);
    if (pt.parent > 0) addBox(pt.parent);
    // Children if pt is a group
    if (pt.kind === 'unit' && pt.unit) {
      for (const mb of pt.unit.members) {
        for (const k of meta.kids[mb] as number[]) addBox(k);
      }
    }
    // Directly connected boxes via active edges
    for (let i = 0; i < pt.leaves.length; i++) {
      const l = pt.leaves[i] as number;
      const es = edgesOfBox[l] as Int32Array;
      for (let j = 0; j < es.length; j++) {
        const e = m.edges[es[j] as number] as (typeof m.edges)[number];
        const other = e.u === l ? e.v : e.u;
        addBox(other);
      }
    }
    return [...set].sort((a, b) => a - b);
  });

  return { parts, aroundOf };
}

/** Bounds of a sibling unit in `st`. */
function unitBoundsOf(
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

/** Fast lookup of leaf occupying `(c, r)` (or `-1`). */
function findLeafAt(st: GridState, c: number, r: number, exclude = -1): number {
  const { leaves } = st.meta;
  const { col, row } = st;
  for (let i = 0; i < leaves.length; i++) {
    const l = leaves[i] as number;
    if (l !== exclude && col[l] === c && row[l] === r) return l;
  }
  return -1;
}

/** Strict improvement check with small noise floor `GAIN_EPS`. */
function strictlyBetter(cand: CellScore, best: CellScore): boolean {
  if (cand.unstacked !== best.unstacked) return cand.unstacked < best.unstacked;
  if (cand.astray !== best.astray) return cand.astray < best.astray;
  return cand.cost < best.cost - GAIN_EPS;
}

/**
 * Enumerates the complete, targeted move neighborhood of a single part `pt` from `base` into
 * reusable scratch state `work`, invoking `onValidWork()` on each distinct valid candidate up to
 * `most` candidates. Shared cleanly by Stage-1 `bestMoveForPart`, Stage-2 `topMovesForPart`, and
 * Stage-3 `generateDrawnPolishCandidates` so EVERY stage has full move expressiveness (`insertLine`,
 * `turn`, `k`-fold, `dagRemake`, `midR/midC` face-flush, sibling swaps, partner slides, `±1..±2`).
 */
function enumeratePartMoves(
  pt: SearchPart,
  base: GridState,
  work: GridState,
  most: number,
  onValidWork: () => void,
  fastFilter = false,
): void {
  const { meta } = base;
  const { m } = meta;
  const seen = new Set<number>([base.hash()]);
  let checked = 0;

  const emit = (): void => {
    if (checked >= most) return;
    const h = work.hash();
    if (seen.has(h)) return;
    if (work.validate() !== '') return;
    seen.add(h);
    checked++;
    onValidWork();
  };

  /** A candidate that has its own count, beside `most`. */
  const emitFree = (): void => {
    const h = work.hash();
    if (seen.has(h)) return;
    if (work.validate() !== '') return;
    seen.add(h);
    lastKind = 'carry';
    onValidWork();
    lastKind = 'other';
  };

  if (pt.kind === 'pin') {
    const p = pt.box;
    const g = pt.parent;
    const curSide = base.side[p] as number;
    const curC = base.col[p] as number;
    const curR = base.row[p] as number;
    const gc0 = base.c0[g] as number;
    const gc1 = base.c1[g] as number;
    const gr0 = base.r0[g] as number;
    const gr1 = base.r1[g] as number;

    for (let s = 0; s < 4 && checked < most; s++) {
      if (s === curSide) continue;
      work.copyFrom(base);
      work.side[p] = s;
      work.alignPins(g);
      if (work.legalizeFrom(g, -1, -1)) emit();
    }
    const vert = curSide < 2;
    const lo = vert ? gr0 : gc0;
    const hi = vert ? gr1 : gc1;
    for (let x = lo; x <= hi && checked < most; x++) {
      if (x === (vert ? curR : curC)) continue;
      work.copyFrom(base);
      if (vert) work.row[p] = x;
      else work.col[p] = x;
      work.recomputeSpans();
      if (meta.inWrittenLeader[g]) work.syncWrittenLike();
      emit();
    }
    return;
  }

  if (pt.kind === 'node') {
    const v = pt.box;
    const g = pt.parent;
    const vc = base.col[v] as number;
    const vr = base.row[v] as number;
    const gc0 = base.c0[g] as number;
    const gc1 = base.c1[g] as number;
    const gr0 = base.r0[g] as number;
    const gr1 = base.r1[g] as number;
    const inLeader = meta.inWrittenLeader[v] === 1 || meta.inWrittenLeader[g] === 1;
    const hasPinsInG = (meta.pinsOf[g] as number[]).length > 0;
    const kidsOfG = meta.kids[g] as number[];

    const trySlideTo = (tc: number, tr: number): void => {
      if (tc === vc && tr === vr) return;
      if (tc < 0 || tr < 0) return;
      if (findLeafAt(base, tc, tr, v) >= 0) return;
      work.copyFrom(base);
      work.col[v] = tc;
      work.row[v] = tr;
      if (!inLeader && !hasPinsInG && tc >= gc0 && tc <= gc1 && tr >= gr0 && tr <= gr1) {
        work.c0[v] = work.c1[v] = tc;
        work.r0[v] = work.r1[v] = tr;
        let boxHit = false;
        for (let i = 0; i < kidsOfG.length; i++) {
          const k = kidsOfG[i] as number;
          if (k === v || meta.isLeaf[k]) continue;
          if (
            tc >= (work.c0[k] as number) &&
            tc <= (work.c1[k] as number) &&
            tr >= (work.r0[k] as number) &&
            tr <= (work.r1[k] as number)
          ) {
            boxHit = true;
            break;
          }
        }
        if (!boxHit) {
          work.recomputeSpans();
          work.compressEmpty(true);
          emit();
          return;
        }
      }
      if (work.legalizeFrom(g, meta.unitIdxOf[v] as number, -1)) emit();
    };

    // 1. Partner-aligned target cells FIRST
    const es = meta.edgesOfBox[v] as Int32Array;
    const triedCoord = new Set<number>();
    const addSlide = (tc: number, tr: number): void => {
      if (checked >= most) return;
      const ck = (tr + 256) * 1024 + (tc + 256);
      if (triedCoord.has(ck)) return;
      triedCoord.add(ck);
      trySlideTo(tc, tr);
    };
    for (let i = 0; i < es.length && checked < most; i++) {
      const e = m.edges[es[i] as number] as (typeof m.edges)[number];
      const other = e.u === v ? e.v : e.u;
      const oc = Math.round(((base.c0[other] as number) + (base.c1[other] as number)) * 0.5);
      const or = Math.round(((base.r0[other] as number) + (base.r1[other] as number)) * 0.5);
      addSlide(oc, vr);
      addSlide(vc, or);
      addSlide(oc, Math.max(gr0, Math.min(gr1, or)));
      addSlide(Math.max(gc0, Math.min(gc1, oc)), or);
    }

    // 2. Sibling node swaps inside g
    const cores = meta.coreKids[g] as number[];
    for (let i = 0; i < cores.length && checked < most; i++) {
      const w = cores[i] as number;
      if (w === v || !meta.isLeaf[w] || meta.m.phantom[w] || meta.inWrittenFollower[w]) continue;
      work.copyFrom(base);
      work.col[v] = base.col[w] as number;
      work.row[v] = base.row[w] as number;
      work.col[w] = vc;
      work.row[w] = vr;
      work.recomputeSpans();
      if (inLeader) work.syncWrittenLike();
      if (hasPinsInG) {
        work.alignPins(g);
        work.recomputeSpans();
        if (inLeader) work.syncWrittenLike();
      }
      emit();
    }

    // 3. Nearby empty cells inside/adjacent to g
    const rLo = Math.max(0, Math.max(gr0 - 1, vr - 2));
    const rHi = Math.min(gr1 + 1, vr + 2);
    const cLo = Math.max(0, Math.max(gc0 - 1, vc - 3));
    const cHi = Math.min(gc1 + 1, vc + 3);
    for (let r = rLo; r <= rHi && checked < most; r++) {
      for (let c = cLo; c <= cHi && checked < most; c++) {
        addSlide(c, r);
      }
    }

    // 4. Mirrored 1-column / 1-row insertion inside g (focused on v's adjacent slots so CellJudge stays fast!)
    if (!fastFilter && checked < most && g > 0) {
      const skipV = new Set<number>([v]);
      const colB = [vc, vc + 1];
      if (gc0 < vc) colB.push(gc0);
      if (gc1 + 1 > vc + 1) colB.push(gc1 + 1);
      for (let bi = 0; bi < colB.length && checked < most; bi++) {
        const b = colB[bi] as number;
        work.copyFrom(base);
        work.insertLine(false, b, 1, v, skipV);
        work.col[v] = b;
        work.row[v] = vr;
        work.recomputeSpans();
        if (inLeader) work.syncWrittenLike();
        if (hasPinsInG) {
          work.alignPins(g);
          work.recomputeSpans();
          if (inLeader) work.syncWrittenLike();
        }
        work.compressEmpty();
        emit();
      }
      const rowB = [vr, vr + 1];
      if (gr0 < vr) rowB.push(gr0);
      if (gr1 + 1 > vr + 1) rowB.push(gr1 + 1);
      for (let bi = 0; bi < rowB.length && checked < most; bi++) {
        const b = rowB[bi] as number;
        work.copyFrom(base);
        work.insertLine(true, b, 1, v, skipV);
        work.col[v] = vc;
        work.row[v] = b;
        work.recomputeSpans();
        if (inLeader) work.syncWrittenLike();
        if (hasPinsInG) {
          work.alignPins(g);
          work.recomputeSpans();
          if (inLeader) work.syncWrittenLike();
        }
        work.compressEmpty();
        emit();
      }
    }
    return;
  }

  // Unit (group or written-`like` pile)
  const u = pt.unit as SiblingUnit;
  const g = pt.parent;
  const head = pt.box;
  const bu = unitBoundsOf(base, u);
  const uw = bu.c1 - bu.c0;
  const uh = bu.r1 - bu.r0;
  const units = meta.unitsOf[g] as SiblingUnit[];
  const inLeader = meta.inWrittenLeader[head] === 1 || meta.inWrittenLeader[g] === 1;

  // 0. Soft-twin synchronization move: if `head` is part of a detected (non-written) twin pair,
  //    try copying its twin's internal relative layout so identical sub-architectures stay alike!
  if (meta.softTwinPairs.length > 0 && checked < most) {
    for (const tp of meta.softTwinPairs) {
      const isA = tp.a === head;
      const isB = tp.b === head;
      if (!isA && !isB) continue;
      const src = isA ? tp.b : tp.a;
      const sc0 = base.c0[src] as number;
      const sr0 = base.r0[src] as number;
      const dc0 = base.c0[head] as number;
      const dr0 = base.r0[head] as number;
      work.copyFrom(base);
      let anyDiff = false;
      for (const [ka, kb] of tp.parts) {
        const sBox = isA ? kb : ka;
        const dBox = isA ? ka : kb;
        if (!meta.isLeaf[sBox] || !meta.isLeaf[dBox]) continue;
        const nc = dc0 + ((base.col[sBox] as number) - sc0);
        const nr = dr0 + ((base.row[sBox] as number) - sr0);
        if (work.col[dBox] !== nc || work.row[dBox] !== nr || work.side[dBox] !== base.side[sBox]) {
          work.col[dBox] = nc;
          work.row[dBox] = nr;
          work.side[dBox] = base.side[sBox] as number;
          anyDiff = true;
        }
      }
      if (anyDiff) {
        work.recomputeSpans();
        if (inLeader || meta.piled[u.members[0] as number]) work.syncWrittenLike();
        if (work.legalizeFrom(g, u.id, -1)) emit();
      }
    }
  }

  // 1. Group/pile-leader reshapes: transpose (`turn`) for ANY non-pinned group (including pile leaders!),
  //    plus dagRemake & order-preserving k-fold for leaf groups & leaf-group piles!
  const headLeaves = meta.subLeaves[head] as Int32Array;
  const hc0 = base.c0[head] as number;
  const hc1 = base.c1[head] as number;
  const hr0 = base.r0[head] as number;
  const hr1 = base.r1[head] as number;
  const hw = hc1 - hc0;
  const hh = hr1 - hr0;
  const subFreeOfPins = (() => {
    if (meta.lockedGroups[head] || meta.inWrittenFollower[head]) return false;
    const cores = meta.coreKids[head] as number[];
    if (cores.length > 0 && cores.every((c) => !meta.connected[c])) return false;
    for (let i = 0; i < headLeaves.length; i++) {
      if (meta.isPin[headLeaves[i] as number]) return false;
    }
    return true;
  })();

  if (subFreeOfPins && hw + hh > 0 && checked < most) {
    if (!meta.piled[u.members[0] as number] && !fastFilter) {
      const skipU = new Set<number>(u.leaves);
      work.copyFrom(base);
      work.insertLine(false, hc0, hh + 1, head, skipU);
      work.insertLine(true, hr0, hw + 1, head, skipU);
      for (let i = 0; i < headLeaves.length; i++) {
        const x = headLeaves[i] as number;
        work.col[x] = hc0 + ((base.row[x] as number) - hr0);
        work.row[x] = hr0 + ((base.col[x] as number) - hc0);
      }
      work.recomputeSpans();
      if (inLeader) work.syncWrittenLike();
      work.compressEmpty();
      emit();
    }
    if (checked < most) {
      work.copyFrom(base);
      for (let i = 0; i < headLeaves.length; i++) {
        const x = headLeaves[i] as number;
        work.col[x] = hc0 + ((base.row[x] as number) - hr0);
        work.row[x] = hr0 + ((base.col[x] as number) - hc0);
      }
      work.recomputeSpans();
      if (inLeader || meta.piled[u.members[0] as number]) work.syncWrittenLike();
      if (work.legalizeFrom(g, u.id, -1)) emit();
    }
  }

  if (pt.isLeafGroup && checked < most) {
    const cores = meta.coreKids[head] as number[];
    const mk = cores.length;
    const hasPins = (meta.pinsOf[head] as number[]).length > 0;

    const remakeConfigs: Array<readonly [0 | 1, number]> = [
      [0, 0],
      [1, 0],
      [0, mk],
      [1, mk],
    ];
    if (mk >= 4) {
      const half = Math.ceil(mk / 2);
      remakeConfigs.push([0, half], [1, half]);
    }
    for (const [orient, spanW] of remakeConfigs) {
      if (checked >= most) break;
      work.copyFrom(base);
      if (dagRemake(work, head, orient, spanW)) {
        work.alignNodesToPartners(head);
        if (meta.piled[u.members[0] as number]) {
          work.syncWrittenLike();
          if (!work.legalizeFrom(g, u.id, -1)) continue;
        }
        emit();
      }
    }

    if (!hasPins && mk > 2 && checked < most) {
      const order = [...cores].sort(
        (a, b) =>
          (base.col[a] as number) - (base.col[b] as number) ||
          (base.row[a] as number) - (base.row[b] as number),
      );
      const skipU = new Set<number>(u.leaves);
      for (let k = 1; k <= Math.min(4, mk) && checked < most; k++) {
        const per = Math.ceil(mk / k);
        for (const across of [true, false]) {
          if (checked >= most) break;
          const ww = across ? per : Math.ceil(mk / k);
          const hhK = across ? Math.ceil(mk / per) : k;
          work.copyFrom(base);
          if (!meta.piled[u.members[0] as number] && !fastFilter) {
            work.insertLine(false, hc0, ww, head, skipU);
            work.insertLine(true, hr0, hhK, head, skipU);
          }
          for (let i = 0; i < mk; i++) {
            const x = order[i] as number;
            const dr = across ? Math.floor(i / per) : i % k;
            const dc = across ? i % per : Math.floor(i / k);
            work.col[x] = hc0 + dc;
            work.row[x] = hr0 + dr;
          }
          work.recomputeSpans();
          if (inLeader || meta.piled[u.members[0] as number]) work.syncWrittenLike();
          if (!meta.piled[u.members[0] as number] && !fastFilter) {
            work.compressEmpty();
            emit();
          } else if (work.legalizeFrom(g, u.id, -1)) {
            emit();
          }
        }
      }
    }
  }

  // 2. Elastic Face-Flush Relocates against connected sibling units in `g`
  const adjAll = meta.unitAdj.get(g);
  const nbrs = adjAll?.[u.id] ?? [];
  const partners =
    nbrs.length > 0
      ? nbrs.slice(0, 6).map((e) => e.to)
      : units
          .map((x) => x.id)
          .filter((id) => id !== u.id)
          .slice(0, 4);
  const triedAnchor = new Set<number>();

  // 1c. Carries: the unit taken to the place beside each sibling, past what stands between, and the
  //     box closed up (they have their own count, beside `most`).
  if (GZ.carry && units.length >= 2) {
    const order: number[] = nbrs.map((e) => e.to);
    for (const x of units) if (x.id !== u.id && !order.includes(x.id)) order.push(x.id);
    const carryMost = GZ.carryMost ?? 48;
    let carried = 0;
    for (const vi of order) {
      for (let side = 0; side < 4 && carried < carryMost; side++) {
        carried++;
        work.copyFrom(base);
        if (carryUnit(work, g, u.id, vi, side)) emitFree();
      }
    }
    if (u.id === 0) {
      work.copyFrom(base);
      if (carryUnit(work, g, -1, 0, 0)) emitFree();
    }
  }

  const tryRelocate = (tc0: number, tr0: number, vi: number): void => {
    if (checked >= most) return;
    if (tc0 === bu.c0 && tr0 === bu.r0) return;
    const ak = (tr0 + 512) * 2048 + (tc0 + 512);
    if (triedAnchor.has(ak)) return;
    triedAnchor.add(ak);
    work.copyFrom(base);
    work.shiftLeaves(u.leaves, tc0 - bu.c0, tr0 - bu.r0);
    if (!work.legalizeFrom(g, u.id, vi)) return;
    emit();
  };

  for (const vi of partners) {
    if (checked >= most) break;
    const v = units[vi] as SiblingUnit;
    const bv = unitBoundsOf(base, v);
    const midR = Math.round((bv.r0 + bv.r1 - uh) * 0.5);
    const midC = Math.round((bv.c0 + bv.c1 - uw) * 0.5);
    tryRelocate(bv.c1 + 1, bv.r0, vi);
    tryRelocate(bv.c1 + 1, midR, vi);
    tryRelocate(bv.c0, bv.r1 + 1, vi);
    tryRelocate(midC, bv.r1 + 1, vi);
    tryRelocate(bv.c0 - 1 - uw, bv.r0, vi);
    tryRelocate(bv.c0, bv.r0 - 1 - uh, vi);
  }

  // 3. Elastic Sibling Swaps
  for (const vi of partners) {
    if (checked >= most) break;
    const v = units[vi] as SiblingUnit;
    const bv = unitBoundsOf(base, v);
    work.copyFrom(base);
    work.shiftLeaves(u.leaves, bv.c0 - bu.c0, bv.r0 - bu.r0);
    work.shiftLeaves(v.leaves, bu.c0 - bv.c0, bu.r0 - bv.r0);
    if (work.legalizeFrom(g, u.id, vi)) emit();
  }

  // 4. Local ±1..±2 shifts
  const deltas: Array<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [2, 0],
    [-2, 0],
    [0, 2],
    [0, -2],
    [1, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
  ];
  for (const [dc, dr] of deltas) {
    if (checked >= most) break;
    work.copyFrom(base);
    work.shiftLeaves(u.leaves, dc, dr);
    work.recomputeSpans();
    if (work.validate() === '') {
      if (inLeader) work.syncWrittenLike();
      work.compressEmpty();
      emit();
    } else if (work.legalizeFrom(g, u.id, -1)) {
      emit();
    }
  }

  // 5. Mirrored whole-unit insertion into parent `g` (skip in fastFilter to avoid full-canvas CellJudge fallbacks!)
  if (!fastFilter && checked < most && units.length >= 2) {
    const gc0 = base.c0[g] as number;
    const gc1 = base.c1[g] as number;
    const gr0 = base.r0[g] as number;
    const gr1 = base.r1[g] as number;
    const skipU = new Set<number>(u.leaves);
    const colSlots = [gc0, Math.round((gc0 + gc1) * 0.5), gc1 + 1];
    const rowSlots = [gr0, Math.round((gr0 + gr1) * 0.5), gr1 + 1];
    for (const bc of colSlots) {
      if (checked >= most) break;
      work.copyFrom(base);
      work.insertLine(false, bc, uw + 1, head, skipU);
      work.shiftLeaves(u.leaves, bc - bu.c0, 0);
      work.recomputeSpans();
      if (inLeader) work.syncWrittenLike();
      work.compressEmpty();
      emit();
    }
    for (const br of rowSlots) {
      if (checked >= most) break;
      work.copyFrom(base);
      work.insertLine(true, br, uh + 1, head, skipU);
      work.shiftLeaves(u.leaves, 0, br - bu.r0);
      work.recomputeSpans();
      if (inLeader) work.syncWrittenLike();
      work.compressEmpty();
      emit();
    }
  }
}

/**
 * Evaluates the full targeted move neighborhood for `pt` from `base` (already set as `judge`'s
 * base state!), returning the best strictly-improving candidate state (or `undefined`).
 */
/** Over how much a trial must be foretold to stay to be given up before all its lines are laid. */
const SA_WHOLE = (GZ as { saWhole?: number }).saWhole === 1;
const SA_MARGIN =
  (GZ as { saMargin?: number }).saMargin ??
  (GZ as { margin?: number }).margin ??
  Number.POSITIVE_INFINITY;
const MARGIN = (GZ as { margin?: number }).margin ?? Number.POSITIVE_INFINITY;

function bestMoveForPart(
  pt: SearchPart,
  base: GridState,
  baseScore: CellScore,
  judge: CellJudge,
  work: GridState,
  most: number,
  allowSoftAstray: boolean,
  counter: { tried: number },
): { st: GridState; score: CellScore } | undefined {
  let bestSt: GridState | undefined;
  let bestSc: CellScore = baseScore;
  let bestKind = '';
  enumeratePartMoves(pt, base, work, most, () => {
    counter.tried++;
    const cs = judge.weighPart(
      work,
      bestSc.unstacked,
      bestSc.astray,
      bestSc.cost,
      allowSoftAstray,
      GAIN_EPS,
      baseScore.portCost,
      MARGIN,
    );
    judge.abortTrial(base);
    if (!cs) return;
    if (allowSoftAstray) {
      const candE = cs.cost + 12 * cs.astray + 100 * cs.unstacked;
      const bestE = bestSc.cost + 12 * bestSc.astray + 100 * bestSc.unstacked;
      if (candE < bestE - GAIN_EPS) {
        bestSt = work.clone();
        bestSc = cs;
        bestKind = lastKind;
      }
    } else if (strictlyBetter(cs, bestSc)) {
      bestSt = work.clone();
      bestSc = cs;
      bestKind = lastKind;
    }
  });
  if (bestSt) tally(`took ${pt.kind} ${bestKind}`);
  return bestSt ? { st: bestSt, score: bestSc } : undefined;
}

/** Applies a deterministic random macro/local kick to part `pt` (for `around`-scoped shakes). */
function kickPart(pt: SearchPart, st: GridState, rng: Rng): boolean {
  const { meta } = st;
  const g = pt.parent;

  if (pt.kind === 'pin') {
    const p = pt.box;
    st.side[p] = ((st.side[p] as number) + 1 + rng.int(3)) % 4;
    st.alignPins(g);
    return st.legalizeFrom(g, -1, -1) && st.validate() === '';
  }

  if (pt.kind === 'node') {
    const v = pt.box;
    const cores = (meta.coreKids[g] as number[]).filter(
      (c) => c !== v && meta.isLeaf[c] && !meta.m.phantom[c] && !meta.inWrittenFollower[c],
    );
    if (cores.length > 0 && rng.int(2) === 0) {
      const w = cores[rng.int(cores.length)] as number;
      const vc = st.col[v] as number;
      const vr = st.row[v] as number;
      st.col[v] = st.col[w] as number;
      st.row[v] = st.row[w] as number;
      st.col[w] = vc;
      st.row[w] = vr;
      st.recomputeSpans();
      if (meta.inWrittenLeader[g]) st.syncWrittenLike();
      return st.validate() === '';
    }
    const dc = rng.int(5) - 2;
    const dr = rng.int(5) - 2;
    if (dc === 0 && dr === 0) return false;
    st.col[v] = (st.col[v] as number) + dc;
    st.row[v] = (st.row[v] as number) + dr;
    return st.legalizeFrom(g, meta.unitIdxOf[v] as number, -1) && st.validate() === '';
  }

  // Unit kick: relocate flush to a sibling, swap with a sibling, or reshape leaf group!
  const u = pt.unit as SiblingUnit;
  const units = meta.unitsOf[g] as SiblingUnit[];
  const k = units.length;

  if (pt.isLeafGroup && rng.int(3) === 0) {
    const head = pt.box;
    const mk = (meta.coreKids[head] as number[]).length;
    const orient: 0 | 1 = rng.int(2) === 0 ? 0 : 1;
    const width = 1 + rng.int(mk);
    return dagRemake(st, head, orient, width) && st.validate() === '';
  }

  if (k < 2) return false;
  const adj = meta.unitAdj.get(g)?.[u.id] ?? [];
  const vi =
    adj.length > 0 && rng.int(4) < 3
      ? (adj[rng.int(adj.length)] as { to: number }).to
      : (() => {
          let x = rng.int(k - 1);
          if (x >= u.id) x++;
          return x;
        })();
  const v = units[vi] as SiblingUnit;
  const bu = unitBoundsOf(st, u);
  const bv = unitBoundsOf(st, v);
  const uw = bu.c1 - bu.c0;
  const uh = bu.r1 - bu.r0;

  if (rng.int(3) === 0) {
    // Sibling swap
    st.shiftLeaves(u.leaves, bv.c0 - bu.c0, bv.r0 - bu.r0);
    st.shiftLeaves(v.leaves, bu.c0 - bv.c0, bu.r0 - bv.r0);
    return st.legalizeFrom(g, u.id, vi) && st.validate() === '';
  }

  // Face-flush relocate
  const face = rng.int(4);
  let tc0 = bv.c1 + 1;
  let tr0 = bv.r0;
  if (face === 1) {
    tc0 = bv.c0;
    tr0 = bv.r1 + 1;
  } else if (face === 2) {
    tc0 = bv.c0 - 1 - uw;
    tr0 = bv.r0;
  } else if (face === 3) {
    tc0 = bv.c0;
    tr0 = bv.r0 - 1 - uh;
  }
  st.shiftLeaves(u.leaves, tc0 - bu.c0, tr0 - bu.r0);
  return st.legalizeFrom(g, u.id, vi) && st.validate() === '';
}

/** What a descent over parts works with: the parts, the judge, a scratch state, and the count of tries. */
interface Settling {
  parts: SearchPart[];
  judge: CellJudge;
  work: GridState;
  counter: { tried: number };
  maxTries: number;
}

/**
 * Settles the parts `partIds` of `cur`, one after another, each by its best move, until none moves
 * (or `maxRounds`, or the tries are spent). In the first round the parts `skipFirstRound` stay, and
 * with `softFirstRound` a line against the arrows is weighed, not forbidden.
 */
function settleParts(
  ctx: Settling,
  cur: GridState,
  curSc: CellScore,
  partIds: readonly number[],
  maxRounds: number,
  most: number,
  skipFirstRound?: ReadonlySet<number>,
  softFirstRound = false,
): { st: GridState; score: CellScore; taken: number } {
  const { parts, work, counter, maxTries } = ctx;
  let { judge } = ctx;
  let st = cur;
  let sc = curSc;
  let taken = 0;
  judge.setBase(st);
  for (let r = 0; r < maxRounds && counter.tried < maxTries; r++) {
    let moved = 0;
    const allowSoft = softFirstRound && r === 0;
    for (let i = 0; i < partIds.length && counter.tried < maxTries; i++) {
      const pid = partIds[i] as number;
      if (r === 0 && skipFirstRound?.has(pid)) continue;
      const next = bestMoveForPart(
        parts[pid] as SearchPart,
        st,
        sc,
        judge,
        work,
        most,
        allowSoft,
        counter,
      );
      if (next) {
        st = next.st;
        sc = next.score;
        judge.setBase(st);
        moved++;
        taken++;
      }
    }
    // Straight-line alignment polish at the end of every round that moved something!
    if (moved > 0) {
      work.copyFrom(st);
      if (work.alignNodesToPartners(-1) && work.validate() === '') {
        counter.tried++;
        const aSc = judge.evalTrial(work);
        if (strictlyBetter(aSc, sc)) {
          judge = judge.commitTrial(work);
          st = work.clone();
          sc = aSc;
          taken++;
        } else {
          judge.abortTrial(st);
        }
      }
    }
    if (moved === 0) break;
  }
  return { st, score: sc, taken };
}

/**
 * One shake of a picture, the `at`th (`gridLot`): `wide` of its parts are set elsewhere at once (a zone
 * is carried to the place beside a sibling, or kicked as a chain's shake does), then what stands
 * around them is settled by the judge of cells, the parts shaken not in the first round. What comes of
 * it depends on the picture and `at` alone. `undefined` where nothing could be shaken.
 */
export function shakeLot(
  meta: GridMeta,
  start: GridState,
  at: number,
  wide: number,
  opt: { rounds: number; most: number; maxTries: number },
): { st: GridState; score: CellScore; tried: number } | undefined {
  const { parts, aroundOf } = buildSearchParts(meta);
  if (parts.length === 0) return undefined;
  const judge = new CellJudge(meta);
  const work = start.clone();
  const counter = { tried: 0 };
  const rng = new Rng(Math.imul(at + 1, 2654435761) ^ 0x9e3779b9);
  const groupPartIds = parts.filter((p) => p.kind === 'unit').map((p) => p.id);
  const allPartIds = parts.map((p) => p.id);
  const cand = start.clone();
  const kicked: number[] = [];
  for (let w = 0; w < wide; w++) {
    // The first part shaken is a zone, each in its turn before one is shaken twice; the others by lot.
    let pid: number;
    if (w === 0 && groupPartIds.length > 0) {
      pid = groupPartIds[at % groupPartIds.length] as number;
    } else {
      const pool = groupPartIds.length > 0 && rng.int(10) < 7 ? groupPartIds : allPartIds;
      pid = pool[rng.int(pool.length)] as number;
    }
    if (kicked.includes(pid)) continue;
    const pt = parts[pid] as SearchPart;
    const before = cand.clone();
    let ok = false;
    for (let t = 0; t < 4 && !ok; t++) {
      cand.copyFrom(before);
      const units = meta.unitsOf[pt.parent] as SiblingUnit[];
      if (pt.kind === 'unit' && pt.unit && units.length >= 2 && rng.int(4) < (GZ.lotCarry ?? 2)) {
        let vi = rng.int(units.length - 1);
        if (vi >= pt.unit.id) vi++;
        ok = carryUnit(cand, pt.parent, pt.unit.id, vi, rng.int(4)) && cand.validate() === '';
      } else {
        ok = kickPart(pt, cand, rng);
      }
    }
    if (ok) kicked.push(pid);
    else cand.copyFrom(before);
  }
  if (kicked.length === 0 || cand.hash() === start.hash()) return undefined;
  const aroundSet = new Set<number>();
  for (const pid of kicked) for (const nb of aroundOf[pid] as number[]) aroundSet.add(nb);
  const aroundIds = [...aroundSet].sort((a, b) => a - b);
  const kSc = judge.setBase(cand);
  counter.tried++;
  const repaired = settleParts(
    { parts, judge, work, counter, maxTries: opt.maxTries },
    cand,
    kSc,
    aroundIds,
    opt.rounds,
    opt.most,
    new Set(kicked),
    true,
  );
  return { st: repaired.st, score: repaired.score, tried: counter.tried };
}

/**
 * Runs ONE independent deterministic grid-native optimization chain from `start`:
 * 1. Full part-by-part steepest descent (`settle`) to a tight local minimum (`~3–6` rounds).
 * 2. Guided `around`-scoped multi-part shakes (`wide = 2` then `wide = 1`) escaping coupled
 *    skeleton+interior barriers while archiving the top `maxElites` distinct best states!
 */
/** What a step of the annealing is worth beside a cell walked, and the share of the steps that are tried (the others move nothing). */
const STEP_WORK = 570;
const TRIED_SHARE = 0.72;

/** How many arrangements a chain's annealing hands over on its way, from which part of it on. */
const TAPS = (GZ as { taps?: number }).taps ?? 0;
const TAP_FROM = (GZ as { tapFrom?: number }).tapFrom ?? 0.6;
export function runGridChain(
  meta: GridMeta,
  start: GridState,
  seed: number,
  budget: {
    maxSettleRounds: number;
    partMost: number;
    shakes: number;
    shakeMost: number;
    maxElites: number;
    maxTries: number;
    /** The steps of the annealing before the descent, where given (else 0.35 of `maxTries`, in them). */
    saSteps?: number | undefined;
    /** Whether this chain anneals (else by its seed: the odd ones do). */
    anneal?: boolean | undefined;
    /**
     * A part of the annealing only: from step `saFrom` on (at the temperature `saTemp`), and, with
     * `saStop`, up to that step, where the chain then ends as it stands (no descent after it).
     */
    saFrom?: number | undefined;
    saStop?: number | undefined;
    saTemp?: number | undefined;
    /** How far down the schedule one step goes (1: the schedule as it is). */
    saStride?: number | undefined;
    /** The share of the work of the whole annealing this part is given: it goes by the work done. */
    saWork?: number | undefined;
  },
): ChainResult {
  const { parts, aroundOf } = buildSearchParts(meta);
  let judge = new CellJudge(meta);
  const taps: ReturnType<GridState['snap']>[] = [];
  const tapped = TAPS > 0 ? new Set<number>() : undefined;
  const work = start.clone();
  const rng = new Rng(seed);
  const counter = { tried: 0 };
  let taken = 0;
  /** The tries after which the chain ends. */
  let limit = budget.maxTries;

  let best = start.clone();
  let bestSc = judge.setBase(best);
  if (parts.length === 0) {
    return {
      elites: [{ snap: best.snap(), score: bestSc, hash: best.hash() }],
      tried: 0,
      taken: 0,
      shakenTried: 0,
      shakenTaken: 0,
    };
  }

  // Elite archive (top `maxElites` distinct states by `compareCellScore`)
  const elites: GridElite[] = [{ snap: best.snap(), score: bestSc, hash: best.hash() }];
  const recordElite = (st: GridState, sc: CellScore): boolean => {
    const h = st.hash();
    if (elites.some((e) => e.hash === h)) return false;
    if (elites.length < budget.maxElites) {
      elites.push({ snap: st.snap(), score: sc, hash: h });
      elites.sort((a, b) => compareCellScore(a.score, b.score));
      return true;
    }
    if (compareCellScore(sc, (elites[elites.length - 1] as GridElite).score) < 0) {
      elites[elites.length - 1] = { snap: st.snap(), score: sc, hash: h };
      elites.sort((a, b) => compareCellScore(a.score, b.score));
      return true;
    }
    return false;
  };

  // Helper: settle a given subset of part indices until no part moves (or maxRounds reached)
  const settleSubset = (
    cur: GridState,
    curSc: CellScore,
    partIds: readonly number[],
    maxRounds: number,
    most: number,
    skipFirstRound?: ReadonlySet<number>,
    softFirstRound = false,
  ): { st: GridState; score: CellScore } => {
    const out = settleParts(
      { parts, judge, work, counter, maxTries: limit },
      cur,
      curSc,
      partIds,
      maxRounds,
      most,
      skipFirstRound,
      softFirstRound,
    );
    taken += out.taken;
    return out;
  };

  const allPartIds = parts.map((p) => p.id);

  // Stage 0 (on odd chains `seed & 1 === 1`): Macro-SA Skeleton Escape with soft-to-hard `astray`
  // bridges! Breaks straight out of skeleton traps (`l2-saas`, `h3-delivery`, `m2-iot`, `04-bus`,
  // `h4-streaming`, `ev-charging`), while even chains (`seed & 1 === 0`, including `first` and
  // `growInPlace('none')`) perform pure direct steepest descent + shakes without perturbing starts!
  if ((budget.anneal ?? (seed & 1) === 1) && budget.maxTries >= 1000) {
    const saBudget = budget.saSteps ?? Math.floor(budget.maxTries * 0.35);
    // Steps given by their own count are not taken from the tries of the descent after them.
    if (budget.saSteps !== undefined) limit = Number.POSITIVE_INFINITY;
    const cur = best.clone();
    const bak = cur.clone();
    let sc = bestSc;
    let curHash = cur.hash();
    judge.setBase(cur);
    const T0 = 2.6 * (GZ.t0 ?? 1);
    const T1 = 0.08 * (GZ.t1 ?? 1);
    const decay = (T1 / T0) ** (1 / Math.max(1, saBudget));
    let T = budget.saTemp ?? T0;
    const tapEach = Math.max(1, Math.floor((saBudget * (1 - TAP_FROM)) / Math.max(1, TAPS)));
    const saEnd = Math.min(saBudget, budget.saStop ?? saBudget);
    const stride = budget.saStride ?? 1;
    const cool = stride === 1 ? decay : decay ** stride;
    const from = budget.saFrom ?? 0;
    const [workA, workB] = (GZ as unknown as { work?: [number, number] }).work ?? [0, 0];
    const work =
      budget.saWork === undefined
        ? undefined
        : saBudget * budget.saWork * (workA + workB * meta.activeEdges.length);
    const cells0 = walked.cells;
    let turns = 0;
    let lastTap = 0;
    for (let step = from; step < saEnd && counter.tried < limit; step += stride) {
      if (work !== undefined) {
        turns++;
        const gone = (turns * STEP_WORK + walked.cells - cells0) / work;
        if (gone >= 1) break;
        step = from + (saEnd - from) * gone;
        T = T0 * (T1 / T0) ** (TRIED_SHARE * (step / saBudget));
      }
      const prog = step / saBudget;
      const wAstray = prog < 0.7 ? 2.2 + 10.0 * prog : 30.0;
      const curE = sc.cost + wAstray * sc.astray + 100 * sc.unstacked;
      // (experiment) the share of the moves of zones falls as the annealing goes on: GZ.zHi to GZ.zLo
      const zones =
        GZ.zHi !== undefined ? Math.round(GZ.zHi + ((GZ.zLo ?? GZ.zHi) - GZ.zHi) * prog) : -1;
      if (!applyRandomMove(cur, rng, zones)) {
        cur.copyFrom(bak);
        continue;
      }
      const ch = cur.hash();
      if (ch === curHash) continue;
      counter.tried++;
      // How much worse this step may be is drawn first, so a step that is not to be taken is given up early.
      const worse = -Math.max(1e-6, T) * Math.log(Math.max(1e-300, rng.next()));
      const cs = SA_WHOLE
        ? judge.evalTrial(cur)
        : judge.weighSA(cur, curE, worse, wAstray, sc.portCost, SA_MARGIN);
      if (cs && cs.cost + wAstray * cs.astray + 100 * cs.unstacked <= curE + worse) {
        judge = judge.commitTrial(cur);
        bak.copyFrom(cur);
        sc = cs;
        curHash = ch;
        taken++;
        if (strictlyBetter(cs, bestSc)) {
          best.copyFrom(cur);
          bestSc = cs;
          recordElite(best, bestSc);
        }
      } else {
        judge.abortTrial(bak);
        cur.copyFrom(bak);
      }
      T *= cool;
      if (
        TAPS > 0 &&
        tapped &&
        prog >= TAP_FROM &&
        (work !== undefined
          ? Math.floor(step / tapEach) !== lastTap
          : Math.floor(step / tapEach) !== Math.floor((step - stride) / tapEach)) &&
        sc.unstacked === 0
      ) {
        lastTap = Math.floor(step / tapEach);
        if (!tapped.has(curHash)) {
          tapped.add(curHash);
          taps.push(cur.snap());
        }
      }
    }
    if (saEnd < saBudget) {
      // Ended in the middle of the annealing: the state as it stands is handed on.
      return {
        elites: [{ snap: cur.snap(), score: sc, hash: cur.hash() }],
        tried: counter.tried,
        taken,
        shakenTried: 0,
        shakenTaken: 0,
        temp: T,
      };
    }
    if (budget.saSteps !== undefined) limit = counter.tried + budget.maxTries;
    const fromSa = settleSubset(cur, sc, allPartIds, 4, budget.partMost, undefined, true);
    if (strictlyBetter(fromSa.score, bestSc)) {
      best = fromSa.st;
      bestSc = fromSa.score;
      recordElite(best, bestSc);
    } else if (fromSa.score.unstacked === 0 && fromSa.score.astray <= bestSc.astray) {
      recordElite(fromSa.st, fromSa.score);
    }
  }

  note({ seed, at: 'sa', tried: counter.tried, cost: bestSc.cost, astray: bestSc.astray });
  // Stage 1: Full part-by-part steepest descent on `best`
  const settled = settleSubset(best, bestSc, allPartIds, budget.maxSettleRounds, budget.partMost);
  best = settled.st;
  bestSc = settled.score;
  recordElite(best, bestSc);
  note({ seed, at: 'settled', tried: counter.tried, cost: bestSc.cost, astray: bestSc.astray });

  // Stage 2: Guided `around`-scoped multi-part shakes (preferring group/pile macro parts + unshaken parts!)
  const groupPartIds = parts.filter((p) => p.kind === 'unit').map((p) => p.id);
  const kickedCount = new Int32Array(parts.length);
  let idle = 0;
  let shakenTried = 0;
  let shakenTaken = 0;

  for (let sh = 0; sh < budget.shakes && counter.tried < limit; sh++) {
    const beforeShakeTried = counter.tried;
    // Narrow from 2-part shakes to 1-part shakes once half the budget has passed without gain
    const wide = idle < Math.ceil(budget.shakes * 0.5) && parts.length >= 4 ? 2 : 1;
    const cand = best.clone();
    const kicked: number[] = [];

    for (let w = 0; w < wide; w++) {
      // 70% kick a macro group/pile unit (skeleton escape!), 30% kick any part (preferring least-kicked!)
      const pool =
        groupPartIds.length > 0 && (w === 0 || rng.int(10) < 7) ? groupPartIds : allPartIds;
      // Pick 2 random candidates from pool and take the less-kicked one (uniform coverage!)
      let pid = pool[rng.int(pool.length)] as number;
      if (pool.length > 1) {
        const pid2 = pool[rng.int(pool.length)] as number;
        if ((kickedCount[pid2] as number) < (kickedCount[pid] as number)) pid = pid2;
      }
      // Try up to 4 random kicks on this part
      const snapBefore = cand.clone();
      let kickedOk = false;
      for (let t = 0; t < 4; t++) {
        cand.copyFrom(snapBefore);
        if (kickPart(parts[pid] as SearchPart, cand, rng)) {
          kickedOk = true;
          break;
        }
      }
      if (kickedOk) {
        kicked.push(pid);
        kickedCount[pid] = (kickedCount[pid] as number) + 1;
      } else {
        cand.copyFrom(snapBefore);
      }
    }
    if (kicked.length === 0) {
      idle++;
      continue;
    }

    // Build `around` neighborhood of kicked parts
    const aroundSet = new Set<number>();
    for (const pid of kicked) {
      for (const nb of aroundOf[pid] as number[]) aroundSet.add(nb);
    }
    const aroundIds = [...aroundSet].sort((a, b) => a - b);
    const kickedSet = new Set<number>(kicked);

    const kSc = judge.setBase(cand);
    counter.tried++;
    // Round 0: soft-astray neighbor repair (so coupled siblings can clear temporary astray!),
    // Rounds 1..2: strict astray=0 full neighborhood polish!
    const repaired = settleSubset(cand, kSc, aroundIds, 3, budget.shakeMost, kickedSet, true);
    shakenTried += counter.tried - beforeShakeTried;

    if (strictlyBetter(repaired.score, bestSc)) {
      best = repaired.st;
      bestSc = repaired.score;
      recordElite(best, bestSc);
      shakenTaken++;
      idle = 0;
      note({
        seed,
        at: `shake ${sh}`,
        tried: counter.tried,
        cost: bestSc.cost,
        astray: bestSc.astray,
      });
    } else {
      // Also archive strong distinct near-best elites so real router gets diverse options!
      if (repaired.score.unstacked === 0 && repaired.score.astray <= bestSc.astray) {
        if (recordElite(repaired.st, repaired.score)) shakenTaken++;
      }
      idle++;
    }
  }

  // Final full clean-up sweep on chain best if shakes improved it
  if (counter.tried < limit) {
    const fin = settleSubset(best, bestSc, allPartIds, 2, budget.partMost);
    if (strictlyBetter(fin.score, bestSc)) {
      best = fin.st;
      bestSc = fin.score;
      recordElite(best, bestSc);
    }
  }

  note({ seed, at: 'end', tried: counter.tried, cost: bestSc.cost, astray: bestSc.astray });
  return { elites, tried: counter.tried, taken, shakenTried, shakenTaken, taps };
}

/** Exact shapeCost matching `judge.ts` for Pass-0 pixel polish. */
function shapeCostExact({ over, room, tracks, turned, parted, down, unlike }: Shape): number {
  return (
    12 * (over - 1) +
    5 * room +
    0.3 * tracks +
    0.25 * turned +
    0.5 * parted +
    0.3 * down +
    0.5 * unlike
  );
}

/** Evaluates a `GridState` using exact `Grid.placesFromCells` + Pass-0 `Forecast` (no Packing, no networkSimplex!). */
export function evalPass0Pixel(
  eng: Engine,
  st: GridState,
  prm: FlowParams,
): { unstacked: number; astray: number; asks: number } {
  eng.setGridCells(st.snap());
  const layout = eng.finish();
  const shape = { ...shapeOf(eng.m, layout, prm), unlike: eng.unlike };
  const stats = rulesOf(eng);
  const asks = estimatePass0(eng.m, layout, prm.estimate) + shapeCostExact(shape);
  return { unstacked: stats.unstacked, astray: stats.astray, asks };
}

/**
 * Collects the top `topK` distinct valid moves of `pt` ranked by fast `CellJudge` (within `slack`
 * of `baseScore`) using the COMPLETE `enumeratePartMoves` neighborhood!
 */
export function topMovesForPart(
  pt: SearchPart,
  base: GridState,
  baseScore: CellScore,
  judge: CellJudge,
  work: GridState,
  most: number,
  topK: number,
  slack: number,
  counter: { tried: number },
  allowSoftAstray = false,
  fastFilter = false,
): Array<{ st: GridState; score: CellScore }> {
  const top: Array<{ st: GridState; score: CellScore }> = [];
  enumeratePartMoves(
    pt,
    base,
    work,
    most,
    () => {
      counter.tried++;
      const cs = judge.evalTrial(work);
      judge.abortTrial(base);
      if (cs.unstacked > baseScore.unstacked) return;
      if (!allowSoftAstray && cs.astray > baseScore.astray) return;
      if (cs.astray === baseScore.astray && cs.cost > baseScore.cost + slack) return;
      if (top.length < topK) {
        top.push({ st: work.clone(), score: cs });
        top.sort((a, b) => compareCellScore(a.score, b.score));
      } else if (compareCellScore(cs, (top[top.length - 1] as { score: CellScore }).score) < 0) {
        top[top.length - 1] = { st: work.clone(), score: cs };
        top.sort((a, b) => compareCellScore(a.score, b.score));
      }
    },
    fastFilter,
  );
  return top;
}

/**
 * Stage 2: Fast Two-Stage Pixel Pass-0 Settle + Guided Pass-0 Shakes!
 * Filters EVERY part's full move set with `CellJudge`, then evaluates ONLY the top `topK`
 * (`4` for groups, `3` for nodes) candidates with exact `Grid.placesFromCells + estimatePass0`
 * (ZERO `Packing`, ZERO `networkSimplex`, ZERO Pass-1!). Uses dirty-part tracking across rounds
 * so converged regions cost 0 evals, and invests any remaining unified budget into Pass-0-verified
 * `around`-scoped macro shakes!
 */
export function polishWithPass0(
  eng: Engine,
  meta: GridMeta,
  start: GridState,
  prm: FlowParams,
  opt: {
    rounds: number;
    partMost: number;
    topK: number;
    maxPass0Evals: number;
    seed?: number;
    shakes?: number;
  },
): {
  st: GridState;
  asks: number;
  unstacked: number;
  astray: number;
  cellTried: number;
  pass0Tried: number;
  taken: number;
  shakenTried: number;
  shakenTaken: number;
} {
  const { parts, aroundOf } = buildSearchParts(meta);
  const judge = new CellJudge(meta);
  const work = start.clone();
  const counter = { tried: 0 };
  let pass0Tried = 0;
  let taken = 0;

  let best = start.clone();
  let bestPx = evalPass0Pixel(eng, best, prm);
  pass0Tried++;
  if (parts.length === 0) {
    return {
      st: best,
      asks: bestPx.asks,
      unstacked: bestPx.unstacked,
      astray: bestPx.astray,
      cellTried: 0,
      pass0Tried,
      taken: 0,
      shakenTried: 0,
      shakenTaken: 0,
    };
  }

  const pxBetter = (
    a: { unstacked: number; astray: number; asks: number },
    b: { unstacked: number; astray: number; asks: number },
  ): boolean => {
    const r = byRules(a, b);
    return r < 0 || (r === 0 && a.asks < b.asks - 0.05);
  };

  /** Runs dirty-part-tracked Pass-0 steepest descent on `cur` over `subsetIds` (all parts if omitted). */
  const settlePass0 = (
    cur: GridState,
    curPx: { unstacked: number; astray: number; asks: number },
    subsetIds: readonly number[],
    maxRounds: number,
    skipFirstRound?: ReadonlySet<number>,
  ): { st: GridState; px: { unstacked: number; astray: number; asks: number } } => {
    let st = cur;
    let px = curPx;
    let cell = judge.setBase(st);
    let activeIds = [...subsetIds];

    for (let r = 0; r < maxRounds && pass0Tried < opt.maxPass0Evals && activeIds.length > 0; r++) {
      let moved = 0;
      const startCols = st.cols;
      const startRows = st.rows;
      const nextDirty = new Set<number>();

      for (let i = 0; i < activeIds.length && pass0Tried < opt.maxPass0Evals; i++) {
        const pid = activeIds[i] as number;
        if (r === 0 && skipFirstRound?.has(pid)) continue;
        const pt = parts[pid] as SearchPart;
        const k = pt.kind === 'unit' ? Math.max(opt.topK + 1, 4) : opt.topK;
        const mLim = pt.kind === 'unit' ? opt.partMost : Math.min(opt.partMost, 14);
        const cands = topMovesForPart(
          pt,
          st,
          cell,
          judge,
          work,
          mLim,
          k,
          6.5,
          counter,
          st.cols > 0 && px.astray > 0,
        );
        let bestCand: GridState | undefined;
        let bestCandPx = px;
        for (const c of cands) {
          if (pass0Tried >= opt.maxPass0Evals) break;
          const ev = evalPass0Pixel(eng, c.st, prm);
          pass0Tried++;
          if (pxBetter(ev, bestCandPx)) {
            bestCand = c.st;
            bestCandPx = ev;
          }
        }
        if (bestCand) {
          st = bestCand;
          px = bestCandPx;
          cell = judge.setBase(st);
          moved++;
          taken++;
          for (const nb of aroundOf[pid] as number[]) nextDirty.add(nb);
        }
      }

      // Straight-line partner alignment check at end of each active round!
      if (moved > 0 && pass0Tried < opt.maxPass0Evals) {
        work.copyFrom(st);
        if (work.alignNodesToPartners(-1) && work.validate() === '') {
          const ev = evalPass0Pixel(eng, work, prm);
          pass0Tried++;
          if (pxBetter(ev, px)) {
            st = work.clone();
            px = ev;
            cell = judge.setBase(st);
            taken++;
            for (const pid of subsetIds) nextDirty.add(pid);
          }
        }
      }

      if (moved === 0) break;
      // If canvas size changed, global `over`/`room` shifted -> refresh all parts; else ONLY dirty neighborhood!
      if (st.cols !== startCols || st.rows !== startRows) {
        activeIds = [...subsetIds];
      } else {
        activeIds = subsetIds.filter((pid) => nextDirty.has(pid));
      }
    }
    return { st, px };
  };

  const allPartIds = parts.map((p) => p.id);
  if ((GZ.h4d ?? 1) === 0) {
    const firstPass = settlePass0(best, bestPx, allPartIds, opt.rounds);
    best = firstPass.st;
    bestPx = firstPass.px;
  } else {
    // Global CellJudge + exact Pass-0 blame-prioritized polish (`H4d`):
    // - Prevents low-`evals` budgets from spending all Pass-0 evals on the first few unranked group
    //   units while starving leaf nodes and border pins.
    // - Caches initial `CellJudge` top-2 moves so untouched states do zero duplicate `CellJudge` scans.
    // - Gates the 2nd candidate (`cands[1].score.cost <= cell.cost + 1.5`) so `maxPass0Evals` covers
    //   ~50% more distinct parts across BOTH groups AND blamed leaf nodes / border pins.
    // - Runs a surgical `beside`-only leaf/pin cleanup (`<= 10` Pass-0 evals) ONLY when `estimatePass0`
    //   detects non-zero `beside` (0 ms overhead when already `beside === 0`).
    const getBlame = (
      st: GridState,
    ): { blame: Float64Array; beside: Int32Array; totalBeside: number } => {
      eng.setGridCells(st.snap());
      const lay = eng.finish();
      const b = estimatePass0Blame(eng.m, lay, prm.estimate);
      let totalBeside = 0;
      for (let i = 0; i < b.beside.length; i++) totalBeside += b.beside[i] as number;
      return { blame: b.blame, beside: b.beside, totalBeside };
    };
    const partBlame = (
      pid: number,
      blame: Float64Array,
      beside: Int32Array,
    ): { b: number; bs: number } => {
      const pt = parts[pid] as SearchPart;
      let bSum = 0;
      let bsSum = 0;
      for (let i = 0; i < pt.leaves.length; i++) {
        const l = pt.leaves[i] as number;
        bSum += blame[l] as number;
        bsSum += beside[l] as number;
      }
      const norm = Math.sqrt(Math.max(1, pt.leaves.length));
      return { b: bSum / norm, bs: bsSum / norm };
    };

    const { blame, beside } = getBlame(best);
    let cell = judge.setBase(best);
    let stateVer = 0;
    const cachedCands: Array<Array<{ st: GridState; score: CellScore }> | undefined> = new Array(
      parts.length,
    );
    const rankedParts: Array<{ pid: number; prio: number; kind: SearchPart['kind']; bs: number }> =
      [];

    for (let pid = 0; pid < parts.length; pid++) {
      const pt = parts[pid] as SearchPart;
      const mLim = pt.kind === 'unit' ? Math.min(opt.partMost, 22) : 14;
      const top = topMovesForPart(
        pt,
        best,
        cell,
        judge,
        work,
        mLim,
        2,
        4.0,
        counter,
        bestPx.astray > 0,
        pt.kind !== 'unit',
      );
      if (top.length === 0) continue;
      cachedCands[pid] = top;
      const c0 = top[0] as { st: GridState; score: CellScore };
      const delta =
        (c0.score.unstacked - cell.unstacked) * 200 +
        (c0.score.astray - cell.astray) * 15 +
        (c0.score.cost - cell.cost);
      const { b, bs } = partBlame(pid, blame, beside);
      const prio = delta - 0.35 * b - 0.9 * bs;
      rankedParts.push({ pid, prio, kind: pt.kind, bs });
    }
    rankedParts.sort((a, b) => a.prio - b.prio || a.pid - b.pid);

    const prioByPid = new Map<number, { prio: number; bs: number }>();
    for (const rp of rankedParts) prioByPid.set(rp.pid, { prio: rp.prio, bs: rp.bs });
    const unitOrder = rankedParts.filter((x) => x.kind === 'unit').map((x) => x.pid);
    const leafOrder = rankedParts.filter((x) => x.kind !== 'unit').map((x) => x.pid);
    const merged: number[] = [];
    let ui = 0;
    let li = 0;
    while (ui < unitOrder.length || li < leafOrder.length) {
      if (ui < unitOrder.length) merged.push(unitOrder[ui++] as number);
      if (li < leafOrder.length) merged.push(leafOrder[li++] as number);
      if (li < leafOrder.length) {
        const peek = prioByPid.get(leafOrder[li] as number);
        if (peek && (peek.bs > 0 || peek.prio < -0.2)) merged.push(leafOrder[li++] as number);
      }
    }

    const sweepList = (
      ids: readonly number[],
      budgetCap: number,
      useCache: boolean,
    ): Set<number> => {
      const nextDirty = new Set<number>();
      for (let i = 0; i < ids.length && pass0Tried < budgetCap; i++) {
        const pid = ids[i] as number;
        const pt = parts[pid] as SearchPart;
        let cands: Array<{ st: GridState; score: CellScore }>;
        if (useCache && stateVer === 0 && cachedCands[pid]) {
          cands = cachedCands[pid] as Array<{ st: GridState; score: CellScore }>;
        } else {
          const mLim = pt.kind === 'unit' ? Math.min(opt.partMost, 22) : 14;
          cands = topMovesForPart(
            pt,
            best,
            cell,
            judge,
            work,
            mLim,
            2,
            4.0,
            counter,
            best.cols > 0 && bestPx.astray > 0,
            pt.kind !== 'unit',
          );
        }
        let bestCand: GridState | undefined;
        let bestCandPx = bestPx;
        for (let ci = 0; ci < cands.length; ci++) {
          if (pass0Tried >= budgetCap) break;
          const c = cands[ci] as { st: GridState; score: CellScore };
          if (ci > 0 && c.score.astray === cell.astray && c.score.cost > cell.cost + 1.5) break;
          const ev = evalPass0Pixel(eng, c.st, prm);
          pass0Tried++;
          if (pxBetter(ev, bestCandPx)) {
            bestCand = c.st;
            bestCandPx = ev;
          }
        }
        if (bestCand) {
          best = bestCand;
          bestPx = bestCandPx;
          cell = judge.setBase(best);
          stateVer++;
          taken++;
          for (const nb of aroundOf[pid] as number[]) nextDirty.add(nb);
        }
      }
      return nextDirty;
    };

    let dirty = sweepList(merged, opt.maxPass0Evals, true);
    for (let r = 1; r < opt.rounds && dirty.size > 0 && pass0Tried < opt.maxPass0Evals; r++) {
      const dirtyIds = merged.filter((pid) => dirty.has(pid));
      dirty = sweepList(dirtyIds, opt.maxPass0Evals, false);
    }

    // Straight-line partner alignment check (1 Pass-0 eval)
    if (pass0Tried < opt.maxPass0Evals + 1) {
      work.copyFrom(best);
      if (work.alignNodesToPartners(-1) && work.validate() === '') {
        const ev = evalPass0Pixel(eng, work, prm);
        pass0Tried++;
        if (pxBetter(ev, bestPx)) {
          best = work.clone();
          bestPx = ev;
          cell = judge.setBase(best);
          taken++;
        }
      }
    }

    // Surgical `beside`-only leaf/pin cleanup (<= 10 Pass-0 evals, 0 ms when already `beside === 0`)
    const bCheck = getBlame(best);
    if (bCheck.totalBeside > 0) {
      const bsParts = parts
        .filter((pt) => pt.kind !== 'unit' && (bCheck.beside[pt.box] as number) > 0)
        .sort(
          (a, b) =>
            (bCheck.beside[b.box] as number) - (bCheck.beside[a.box] as number) ||
            (bCheck.blame[b.box] as number) - (bCheck.blame[a.box] as number) ||
            a.id - b.id,
        )
        .map((pt) => pt.id);
      if (bsParts.length > 0) {
        sweepList(bsParts, pass0Tried + Math.min(10, bsParts.length * 2), false);
      }
    }
  }

  // Unified budget continuation: if steepest descent converged with Pass-0 budget remaining,
  // run guided `around`-scoped macro shakes directly verified by Pass-0!
  const groupPartIds = parts.filter((p) => p.kind === 'unit').map((p) => p.id);
  const rng = new Rng(opt.seed ?? 7919);
  const maxShakes = opt.shakes ?? 10;
  let shakeIdx = 0;
  let shakenTried = 0;
  let shakenTaken = 0;
  while (pass0Tried + 16 < opt.maxPass0Evals && parts.length >= 3 && shakeIdx < maxShakes) {
    shakeIdx++;
    const beforeCellTried = counter.tried;
    const beforePass0Tried = pass0Tried;
    const cand = best.clone();
    const wide = shakeIdx <= 5 && parts.length >= 4 ? 2 : 1;
    const kicked: number[] = [];
    for (let w = 0; w < wide; w++) {
      const pool =
        groupPartIds.length > 0 && (w === 0 || rng.int(10) < 7) ? groupPartIds : allPartIds;
      const pid = pool[rng.int(pool.length)] as number;
      const snap = cand.clone();
      let ok = false;
      for (let t = 0; t < 4; t++) {
        cand.copyFrom(snap);
        if (kickPart(parts[pid] as SearchPart, cand, rng)) {
          ok = true;
          break;
        }
      }
      if (ok) kicked.push(pid);
      else cand.copyFrom(snap);
    }
    if (kicked.length === 0) continue;

    // Quick CellJudge pre-screen: repair kicked neighborhood in CellJudge first (ultra-cheap!),
    // then polish promising basin with exact Pass-0!
    const aroundSet = new Set<number>();
    for (const pid of kicked) for (const nb of aroundOf[pid] as number[]) aroundSet.add(nb);
    const aroundIds = [...aroundSet].sort((a, b) => a - b);
    const kickedSet = new Set<number>(kicked);

    let cSt = cand;
    let cSc = judge.setBase(cSt);
    for (let r = 0; r < 2; r++) {
      let moved = 0;
      for (const pid of aroundIds) {
        if (r === 0 && kickedSet.has(pid)) continue;
        const nx = bestMoveForPart(
          parts[pid] as SearchPart,
          cSt,
          cSc,
          judge,
          work,
          20,
          r === 0,
          counter,
        );
        if (nx) {
          cSt = nx.st;
          cSc = nx.score;
          judge.setBase(cSt);
          moved++;
        }
      }
      if (moved === 0) break;
    }
    if (cSc.unstacked > bestPx.unstacked || cSc.astray > bestPx.astray) {
      shakenTried += counter.tried - beforeCellTried;
      continue;
    }

    const cPx = evalPass0Pixel(eng, cSt, prm);
    pass0Tried++;
    if (pxBetter(cPx, bestPx)) {
      best = cSt;
      bestPx = cPx;
      taken++;
      shakenTaken++;
      const rep = settlePass0(best, bestPx, aroundIds, 2);
      best = rep.st;
      bestPx = rep.px;
    } else if (byRules(cPx, bestPx) === 0 && cPx.asks < bestPx.asks + 5.0) {
      const rep = settlePass0(cSt, cPx, aroundIds, 2, kickedSet);
      if (pxBetter(rep.px, bestPx)) {
        best = rep.st;
        bestPx = rep.px;
        taken++;
        shakenTaken++;
      }
    }
    shakenTried += counter.tried - beforeCellTried + (pass0Tried - beforePass0Tried);
  }

  return {
    st: best,
    asks: bestPx.asks,
    unstacked: bestPx.unstacked,
    astray: bestPx.astray,
    cellTried: counter.tried,
    pass0Tried,
    taken,
    shakenTried,
    shakenTaken,
  };
}

/** A single scanned drawn-polish candidate before cross-shard deduplication and Pass-0 re-ranking. */
export interface ScannedDrawnCand {
  part: number;
  snap: CellSnap;
  score: CellScore;
  hash: number;
}

/** Reusable per-Doer state for `scanDrawnPolishCandidates` so 1T / small diagrams avoid 8x setup. */
export interface DrawnScanCache {
  parts?: SearchPart[];
  snap?: CellSnap;
  base?: GridState;
  work?: GridState;
  judge?: CellJudge;
  baseSc?: CellScore;
  baseHash?: number;
}

/**
 * Scans every `stride`-th search part from `share` onward using `topMovesForPart`, returning
 * exact per-part candidate snapshots and `CellScore`s so 8 threads can scan in parallel and merge
 * in ascending part order with 100% bit-exact equivalence to sequential `generateDrawnPolishCandidates`.
 */
export function scanDrawnPolishCandidates(
  meta: GridMeta,
  snap: CellSnap,
  slack: number,
  share: number,
  stride = 8,
  cache?: DrawnScanCache,
): { scanned: ScannedDrawnCand[]; tried: number } {
  let parts = cache?.parts;
  if (!parts) {
    parts = buildSearchParts(meta).parts;
    if (cache) cache.parts = parts;
  }
  if (parts.length === 0) return { scanned: [], tried: 0 };
  let base: GridState;
  let work: GridState;
  let judge: CellJudge;
  let baseSc: CellScore;
  let baseHash: number;
  if (cache && cache.snap === snap && cache.base && cache.work && cache.judge && cache.baseSc) {
    base = cache.base;
    work = cache.work;
    judge = cache.judge;
    baseSc = cache.baseSc;
    baseHash = cache.baseHash as number;
  } else {
    base = GridState.fromSnap(meta, snap);
    work = base.clone();
    judge = new CellJudge(meta);
    baseSc = judge.setBase(base);
    baseHash = base.hash();
    if (cache) {
      cache.snap = snap;
      cache.base = base;
      cache.work = work;
      cache.judge = judge;
      cache.baseSc = baseSc;
      cache.baseHash = baseHash;
    }
  }
  const counter = { tried: 0 };
  const scanned: ScannedDrawnCand[] = [];
  const seen = new Set<number>([baseHash]);

  for (let i = share; i < parts.length; i += stride) {
    const pt = parts[i] as SearchPart;
    const lim = pt.kind === 'unit' ? 18 : 12;
    const top = topMovesForPart(pt, base, baseSc, judge, work, lim, 2, slack, counter, false, true);
    for (const c of top) {
      const h = c.st.hash();
      if (seen.has(h)) continue;
      seen.add(h);
      scanned.push({ part: i, snap: c.st.snap(), score: c.score, hash: h });
    }
  }
  return { scanned, tried: counter.tried };
}

/**
 * Generates up to `maxCands` top distinct single-move neighbor `GridState`s around `base` by
 * collecting a wider pool from `CellJudge` (`<= 24`) and re-ranking them with exact
 * `Grid.placesFromCells + estimatePass0` so Stage-3B parallel router draws target the true
 * highest-value single moves (eliminating residual crossings and `in-beside-out` artifacts).
 */
export function generateDrawnPolishCandidates(
  eng: Engine,
  meta: GridMeta,
  base: GridState,
  prm: FlowParams,
  maxCands: number,
  slack: number,
  share?: number,
): { cands: Array<{ st: GridState; asks: number }>; tried: number } {
  const { parts } = buildSearchParts(meta);
  if (parts.length === 0) return { cands: [], tried: 0 };
  const judge = new CellJudge(meta);
  const work = base.clone();
  const baseSc = judge.setBase(base);
  const counter = { tried: 0 };
  const pool: Array<{ st: GridState; score: CellScore; hash: number }> = [];
  const seen = new Set<number>([base.hash()]);

  for (let i = share ?? 0; i < parts.length; i += share === undefined ? 1 : 8) {
    const pt = parts[i] as SearchPart;
    const lim = pt.kind === 'unit' ? 18 : 12;
    const top = topMovesForPart(pt, base, baseSc, judge, work, lim, 2, slack, counter, false, true);
    for (const c of top) {
      const h = c.st.hash();
      if (seen.has(h)) continue;
      seen.add(h);
      pool.push({ st: c.st, score: c.score, hash: h });
    }
  }
  pool.sort((a, b) => compareCellScore(a.score, b.score));
  const shortlist = pool.slice(0, share === undefined ? Math.max(maxCands * 3, 20) : Math.max(maxCands, 6));
  const reranked: Array<{ st: GridState; unstacked: number; astray: number; asks: number }> = [];
  for (const item of shortlist) {
    const px = evalPass0Pixel(eng, item.st, prm);
    counter.tried++;
    reranked.push({ st: item.st, unstacked: px.unstacked, astray: px.astray, asks: px.asks });
  }
  reranked.sort((a, b) => byRules(a, b) || a.asks - b.asks);
  return {
    cands: reranked.slice(0, maxCands).map(({ st, asks }) => ({ st, asks })),
    tried: counter.tried,
  };
}
