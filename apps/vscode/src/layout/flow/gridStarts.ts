/**
 * Fast diverse multi-start generator (`gridStarts.ts`) for the grid-native search (`W2`).
 *
 * Produces structurally diverse, 100% valid `GridState` starts in milliseconds (zero `Packing`,
 * zero `networkSimplex` inside the generators):
 * 1. Start 0: exact cells extracted from DAV's initial `arrangeAll + improveAll` (`first`).
 * 2. 2D Flow-Constrained Stress/Spring Projections (`stressGridState`): solves global 2D unit
 *    coordinates via 28 Gauss-Seidel passes with directed flow separation + 16:9 aspect scaling,
 *    then projects units onto nearest collision-free integer grid slots (100% overlap-free!).
 * 3. Crossing- & Zone-Aware Bottom-Up Flow Growers (`growGridState`): greedily places sibling
 *    units flush to connected neighbors scoring wire + crossing proxy + foreign-zone avoidance +
 *    strict `astray === 0` + aspect ratio.
 */
import type { CellSnap } from './arrangement';
import { CellJudge, compareCellScore } from './cellJudge';
import { dagRemakeLocal } from './gridMoves';
import {
  type GridMeta,
  GridState,
  isInside,
  type SiblingUnit,
  type WrittenLike,
} from './gridState';

/** Future-zone directional pull hint for `growInPlace` (matching `alt1` `multi6`). */
export type PullMode = 'none' | 'right' | 'down' | 'heavy-down' | 'heavy-right' | 'flow-right';

/** Preset specification for one in-place beam grow run. */
export interface InPlacePreset {
  pull: PullMode;
  beam: number;
  aspectBias: number;
}

/** Six diverse, diagram-agnostic in-place grow presets covering all skeleton/flow orientations. */
export const IN_PLACE_PRESETS: readonly InPlacePreset[] = [
  { pull: 'heavy-down', beam: 8, aspectBias: 1.0 },
  { pull: 'none', beam: 8, aspectBias: 1.0 },
  { pull: 'right', beam: 8, aspectBias: 1.15 },
  { pull: 'down', beam: 8, aspectBias: 0.9 },
  { pull: 'heavy-right', beam: 8, aspectBias: 1.05 },
  { pull: 'flow-right', beam: 12, aspectBias: 1.0 },
];

/** Tuning knobs for one diverse grid-native grower seed. */
export interface GrowConfig {
  rightBias: number;
  targetAspect: number;
  leafOrient: 0 | 1 | 2;
  orderMode: 0 | 1 | 2;
  alignBonus: number;
  flowWeight: number;
}

/** Diverse, diagram-agnostic grower presets covering horizontal, compact, vertical & hub topologies. */
export const GROW_CONFIGS: readonly GrowConfig[] = [
  {
    rightBias: 0.45,
    targetAspect: 1.7,
    leafOrient: 0,
    orderMode: 0,
    alignBonus: 0.7,
    flowWeight: 12.0,
  },
  {
    rightBias: 0.1,
    targetAspect: 1.4,
    leafOrient: 0,
    orderMode: 1,
    alignBonus: 0.9,
    flowWeight: 12.0,
  },
  {
    rightBias: -0.3,
    targetAspect: 1.15,
    leafOrient: 1,
    orderMode: 0,
    alignBonus: 0.7,
    flowWeight: 12.0,
  },
  {
    rightBias: 0.75,
    targetAspect: 2.1,
    leafOrient: 2,
    orderMode: 1,
    alignBonus: 0.6,
    flowWeight: 12.0,
  },
  {
    rightBias: 0.2,
    targetAspect: 1.55,
    leafOrient: 2,
    orderMode: 2,
    alignBonus: 1.0,
    flowWeight: 10.0,
  },
];

interface BoxRect {
  c0: number;
  c1: number;
  r0: number;
  r1: number;
}

function overlapsRect(a: BoxRect, b: BoxRect): boolean {
  return a.c1 >= b.c0 && b.c1 >= a.c0 && a.r1 >= b.r0 && b.r1 >= a.r0;
}

/** Fast 2D segment-segment proper intersection test for crossing-aware unit placement. */
function segsCross(
  ax1: number,
  ay1: number,
  ax2: number,
  ay2: number,
  bx1: number,
  by1: number,
  bx2: number,
  by2: number,
): boolean {
  const ccw = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): number =>
    (qx - px) * (ry - py) - (qy - py) * (rx - px);
  const d1 = ccw(ax1, ay1, ax2, ay2, bx1, by1);
  const d2 = ccw(ax1, ay1, ax2, ay2, bx2, by2);
  if ((d1 >= 0 && d2 >= 0) || (d1 <= 0 && d2 <= 0)) return false;
  const d3 = ccw(bx1, by1, bx2, by2, ax1, ay1);
  const d4 = ccw(bx1, by1, bx2, by2, ax2, ay2);
  return (d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0);
}

/** Whether segment `(x1, y1)-(x2, y2)` cuts across interior of box `r`. */
function segHitsBox(x1: number, y1: number, x2: number, y2: number, r: BoxRect): boolean {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  if (maxX <= r.c0 || minX >= r.c1 || maxY <= r.r0 || minY >= r.r1) return false;
  // Check bounding-box + diagonal midpoint inside rect
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;
  if (mx >= r.c0 && mx <= r.c1 && my >= r.r0 && my <= r.r1) return true;
  // Check against box diagonals
  return (
    segsCross(x1, y1, x2, y2, r.c0, r.r0, r.c1, r.r1) ||
    segsCross(x1, y1, x2, y2, r.c0, r.r1, r.c1, r.r0)
  );
}

/** Shared bottom-up finalization: top-down `dagRemakeLocal`, bottom-up legalization, written-like sync, optional align. */
function finalizeStart(meta: GridMeta, st: GridState): GridState | undefined {
  // Snap every leaf group's interior to its newly-placed external neighbors
  const snapBefore = st.clone();
  for (const g of meta.leafGroups) {
    const curW = (st.c1[g] as number) - (st.c0[g] as number);
    const curH = (st.r1[g] as number) - (st.r0[g] as number);
    const orient: 0 | 1 = curW >= curH ? 0 : 1;
    dagRemakeLocal(st, g, orient, 0, true);
  }
  st.recomputeSpans();
  const legalizeAll = (s: GridState): boolean => {
    if (meta.writtenLikes.length > 0) s.syncWrittenLike();
    for (let gi = 0; gi < meta.groupsDeep.length; gi++) {
      const gp = meta.groupsDeep[gi] as number;
      if (gp > 0 && meta.inWrittenFollower[gp]) continue;
      if (!s.legalizeGroup(gp, -1, -1)) return false;
      if (meta.writtenByRoot.has(gp)) s.syncWrittenLike();
    }
    if (meta.writtenLikes.length > 0) {
      s.syncWrittenLike();
      for (let gi = 0; gi < meta.groupsDeep.length; gi++) {
        const gp = meta.groupsDeep[gi] as number;
        if (!s.legalizeGroup(gp, -1, -1)) return false;
      }
      s.syncWrittenLike();
    }
    s.compressEmpty();
    return s.validate() === '';
  };

  if (!legalizeAll(st)) {
    // Fall back to pre-remake layout (guaranteed valid from overlap-free packing!)
    st.copyFrom(snapBefore);
    if (!legalizeAll(st)) return undefined;
  }

  // Optional straight-line partner alignment (only kept if valid!)
  const aligned = st.clone();
  if (aligned.alignNodesToPartners(-1) && aligned.validate() === '') {
    st.copyFrom(aligned);
  }
  return st.validate() === '' ? st : undefined;
}

/** Helper: stacks piles internally and normalizes each unit in `g` to `(0, 0)` returning widths & heights. */
function prepareGroupUnits(
  meta: GridMeta,
  st: GridState,
  units: SiblingUnit[],
): { uw: Int32Array; uh: Int32Array } {
  const k = units.length;
  for (const u of units) {
    if (u.members.length <= 1) continue;
    st.recomputeSpans();
    const head = u.members[0] as number;
    const hc0 = st.c0[head] as number;
    let nextR = (st.r1[head] as number) + 1;
    for (let i = 1; i < u.members.length; i++) {
      const mb = u.members[i] as number;
      const dc = hc0 - (st.c0[mb] as number);
      const dr = nextR - (st.r0[mb] as number);
      st.shiftLeaves(meta.subLeaves[mb] as Int32Array, dc, dr);
      nextR = (st.r1[mb] as number) + dr + 1;
    }
  }
  st.recomputeSpans();
  const uw = new Int32Array(k);
  const uh = new Int32Array(k);
  for (let i = 0; i < k; i++) {
    const u = units[i] as SiblingUnit;
    let lc = 1 << 29;
    let rc = -(1 << 29);
    let tr = 1 << 29;
    let br = -(1 << 29);
    for (const mb of u.members) {
      if ((st.c0[mb] as number) < lc) lc = st.c0[mb] as number;
      if ((st.c1[mb] as number) > rc) rc = st.c1[mb] as number;
      if ((st.r0[mb] as number) < tr) tr = st.r0[mb] as number;
      if ((st.r1[mb] as number) > br) br = st.r1[mb] as number;
    }
    st.shiftLeaves(u.leaves, -lc, -tr);
    uw[i] = rc - lc;
    uh[i] = br - tr;
  }
  return { uw, uh };
}

/**
 * Builds a complete, valid `GridState` bottom-up directly in integer cells using crossing-aware
 * & foreign-zone-aware greedy placement (`cfg`).
 */
export function growGridState(
  meta: GridMeta,
  baseSide: Int8Array,
  cfg: GrowConfig,
): GridState | undefined {
  const st = new GridState(meta);
  st.side.set(baseSide);
  const { m, groupsDeep, coreKids, unitsOf, unitFlow, unitAdj, isLeaf, inWrittenFollower } = meta;

  for (let i = 0; i < meta.leaves.length; i++) {
    const l = meta.leaves[i] as number;
    st.col[l] = 0;
    st.row[l] = 0;
    st.c0[l] = st.c1[l] = 0;
    st.r0[l] = st.r1[l] = 0;
  }

  const syncFollowersOf = (root: number): void => {
    const wls = meta.writtenByRoot.get(root);
    if (!wls) return;
    st.recomputeSpans();
    const rc0 = st.c0[root] as number;
    const rr0 = st.r0[root] as number;
    for (const wl of wls) {
      for (const [rb, fb] of wl.leafPairs) {
        st.col[fb] = (st.col[rb] as number) - rc0;
        st.row[fb] = (st.row[rb] as number) - rr0;
        st.side[fb] = st.side[rb] as number;
      }
    }
    st.recomputeSpans();
  };

  for (let gi = 0; gi < groupsDeep.length; gi++) {
    const g = groupsDeep[gi] as number;
    if (g > 0 && inWrittenFollower[g]) continue;

    const ck = coreKids[g] as number[];
    if (g > 0 && ck.length >= 2 && ck.every((c) => isLeaf[c] === 1)) {
      const orient: 0 | 1 = cfg.leafOrient === 2 ? (ck.length >= 5 ? 0 : 1) : cfg.leafOrient;
      dagRemakeLocal(st, g, orient, 0, false);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const units = unitsOf[g] as SiblingUnit[];
    const k = units.length;
    if (k === 0) {
      st.alignPins(g);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const { uw, uh } = prepareGroupUnits(meta, st, units);
    if (k === 1) {
      st.alignPins(g);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const flow = unitFlow.get(g);
    const adj = unitAdj.get(g);
    const indeg = new Int32Array(k);
    const deg = new Int32Array(k);
    const minFlowIdx = new Int32Array(k).fill(1 << 29);
    for (let i = 0; i < k; i++) {
      const u = units[i] as SiblingUnit;
      for (let l = 0; l < u.leaves.length; l++) {
        const f = m.flowIdx[u.leaves[l] as number] as number;
        if (f < (minFlowIdx[i] as number)) minFlowIdx[i] = f;
      }
      if (adj)
        for (const e of adj[i] as Array<{ weight: number }>) deg[i] = (deg[i] as number) + e.weight;
      if (flow) {
        for (let j = 0; j < k; j++) {
          if (i !== j && (flow[j * k + i] as number) > (flow[i * k + j] as number)) {
            indeg[i] = (indeg[i] as number) + 1;
          }
        }
      }
    }

    const order: number[] = [];
    const placedFlag = new Uint8Array(k);
    if (cfg.orderMode === 2) {
      const all = Array.from({ length: k }, (_, i) => i).sort(
        (a, b) =>
          (deg[b] as number) - (deg[a] as number) ||
          (minFlowIdx[a] as number) - (minFlowIdx[b] as number),
      );
      order.push(all[0] as number);
      placedFlag[all[0] as number] = 1;
      while (order.length < k) {
        let best = -1;
        let bestConn = -1;
        for (const cand of all) {
          if (placedFlag[cand]) continue;
          let conn = 0;
          if (adj)
            for (const e of adj[cand] as Array<{ to: number; weight: number }>)
              if (placedFlag[e.to]) conn += e.weight;
          if (conn > bestConn) {
            bestConn = conn;
            best = cand;
          }
        }
        order.push(best);
        placedFlag[best] = 1;
      }
    } else {
      const rem = indeg.slice();
      while (order.length < k) {
        let pick = -1;
        for (let i = 0; i < k; i++) {
          if (placedFlag[i]) continue;
          if (pick < 0) {
            pick = i;
            continue;
          }
          const ri = rem[i] === 0 ? 0 : 1;
          const rp = rem[pick] === 0 ? 0 : 1;
          if (ri !== rp) {
            if (ri < rp) pick = i;
            continue;
          }
          if (cfg.orderMode === 1 && deg[i] !== deg[pick]) {
            if ((deg[i] as number) > (deg[pick] as number)) pick = i;
            continue;
          }
          if ((minFlowIdx[i] as number) < (minFlowIdx[pick] as number)) pick = i;
        }
        order.push(pick);
        placedFlag[pick] = 1;
        if (flow) {
          for (let j = 0; j < k; j++) {
            if (!placedFlag[j] && (flow[pick * k + j] as number) > (flow[j * k + pick] as number)) {
              rem[j] = Math.max(0, (rem[j] as number) - 1);
            }
          }
        }
      }
    }

    const rects: Array<BoxRect | undefined> = new Array(k).fill(undefined);
    const placedIds: number[] = [];
    // Placed inter-unit edges for crossing detection: [x1, y1, x2, y2, u, v, weight]
    const placedSegs: Array<readonly [number, number, number, number, number, number, number]> = [];
    let bbC0 = 0;
    let bbC1 = uw[order[0] as number] as number;
    let bbR0 = 0;
    let bbR1 = uh[order[0] as number] as number;

    const firstId = order[0] as number;
    rects[firstId] = { c0: 0, c1: bbC1, r0: 0, r1: bbR1 };
    placedIds.push(firstId);

    for (let oi = 1; oi < k; oi++) {
      const ui = order[oi] as number;
      const w = uw[ui] as number;
      const h = uh[ui] as number;

      const candSet = new Set<number>();
      const cands: Array<readonly [number, number]> = [];
      const addCand = (c0: number, r0: number): void => {
        const key = (r0 + 2048) * 8192 + (c0 + 2048);
        if (candSet.has(key)) return;
        candSet.add(key);
        cands.push([c0, r0]);
      };

      const nbrs = adj ? (adj[ui] as Array<{ to: number; weight: number; flowDir: number }>) : [];
      const placedNbrs = nbrs.filter((e) => rects[e.to] !== undefined);
      const anchors = placedNbrs.length > 0 ? placedNbrs.map((e) => e.to) : placedIds;

      for (const vi of anchors) {
        const rv = rects[vi] as BoxRect;
        const midR = Math.round((rv.r0 + rv.r1 - h) * 0.5);
        const midC = Math.round((rv.c0 + rv.c1 - w) * 0.5);
        addCand(rv.c1 + 1, rv.r0);
        addCand(rv.c1 + 1, midR);
        addCand(rv.c1 + 1, rv.r1 - h);
        addCand(rv.c0, rv.r1 + 1);
        addCand(midC, rv.r1 + 1);
        addCand(rv.c1 - w, rv.r1 + 1);
        addCand(rv.c0 - 1 - w, rv.r0);
        addCand(rv.c0 - 1 - w, midR);
        addCand(rv.c0, rv.r0 - 1 - h);
        addCand(midC, rv.r0 - 1 - h);
      }
      addCand(bbC1 + 1, bbR0);
      addCand(bbC0, bbR1 + 1);
      addCand(bbC1 + 1, Math.round((bbR0 + bbR1 - h) * 0.5));
      addCand(Math.round((bbC0 + bbC1 - w) * 0.5), bbR1 + 1);

      let bestC0 = bbC1 + 1;
      let bestR0 = bbR0;
      let bestScore = Number.POSITIVE_INFINITY;

      for (let ci = 0; ci < cands.length; ci++) {
        const [c0, r0] = cands[ci] as readonly [number, number];
        const cand: BoxRect = { c0, c1: c0 + w, r0, r1: r0 + h };
        let hit = false;
        for (let pi = 0; pi < placedIds.length; pi++) {
          if (overlapsRect(cand, rects[placedIds[pi] as number] as BoxRect)) {
            hit = true;
            break;
          }
        }
        if (hit) continue;

        const uMidC = c0 + w * 0.5;
        const uMidR = r0 + h * 0.5;

        let wire = 0;
        let astrayPen = 0;
        let align = 0;
        let crossPen = 0;
        let zonePen = 0;
        for (let ni = 0; ni < placedNbrs.length; ni++) {
          const nb = placedNbrs[ni] as { to: number; weight: number; flowDir: number };
          const rv = rects[nb.to] as BoxRect;
          const vMidC = (rv.c0 + rv.c1) * 0.5;
          const vMidR = (rv.r0 + rv.r1) * 0.5;
          const dc = uMidC - vMidC;
          const dr = uMidR - vMidR;
          wire += nb.weight * (Math.abs(dc) + Math.abs(dr));
          if (Math.abs(dc) < 0.51 || Math.abs(dr) < 0.51) align += cfg.alignBonus * nb.weight;
          wire -= cfg.rightBias * nb.weight * (Math.abs(dc) > Math.abs(dr) ? 0.35 : -0.35);

          // Crossing count against already-placed unit edges!
          for (let si = 0; si < placedSegs.length; si++) {
            const [sx1, sy1, sx2, sy2, su, sv, sw] = placedSegs[si] as readonly [
              number,
              number,
              number,
              number,
              number,
              number,
              number,
            ];
            if (su === ui || sv === ui || su === nb.to || sv === nb.to) continue;
            if (segsCross(uMidC, uMidR, vMidC, vMidR, sx1, sy1, sx2, sy2)) {
              crossPen += 2.2 * Math.min(nb.weight, sw);
            }
          }
          // Foreign box piercing penalty!
          for (let pi = 0; pi < placedIds.length; pi++) {
            const pid = placedIds[pi] as number;
            if (pid === nb.to) continue;
            if (segHitsBox(uMidC, uMidR, vMidC, vMidR, rects[pid] as BoxRect)) {
              zonePen += 3.0;
            }
          }

          if (nb.flowDir < 0) {
            const strictlyBelow = cand.r0 > rv.r1;
            if (!strictlyBelow && (cand.c1 < rv.c0 || (cand.r1 < rv.r0 && cand.c0 <= rv.c1))) {
              astrayPen += cfg.flowWeight * Math.abs(nb.flowDir);
            }
          } else if (nb.flowDir > 0) {
            const strictlyBelow = rv.r0 > cand.r1;
            if (!strictlyBelow && (rv.c1 < cand.c0 || (rv.r1 < cand.r0 && rv.c0 <= cand.c1))) {
              astrayPen += cfg.flowWeight * Math.abs(nb.flowDir);
            }
          }
        }

        const nc0 = Math.min(bbC0, cand.c0);
        const nc1 = Math.max(bbC1, cand.c1);
        const nr0 = Math.min(bbR0, cand.r0);
        const nr1 = Math.max(bbR1, cand.r1);
        const bw = nc1 - nc0 + 1;
        const bh = nr1 - nr0 + 1;
        const area = bw * bh;
        const aspect = bw / Math.max(1, bh);
        const aspectPen = Math.abs(Math.log(Math.max(0.25, aspect / cfg.targetAspect))) * 3.0;

        const score = wire + crossPen + zonePen + astrayPen - align + 0.22 * area + aspectPen;
        if (score < bestScore) {
          bestScore = score;
          bestC0 = c0;
          bestR0 = r0;
        }
      }

      st.shiftLeaves((units[ui] as SiblingUnit).leaves, bestC0, bestR0);
      const placedRect: BoxRect = { c0: bestC0, c1: bestC0 + w, r0: bestR0, r1: bestR0 + h };
      rects[ui] = placedRect;
      placedIds.push(ui);
      const uMidC = bestC0 + w * 0.5;
      const uMidR = bestR0 + h * 0.5;
      for (const nb of placedNbrs) {
        const rv = rects[nb.to] as BoxRect;
        placedSegs.push([
          uMidC,
          uMidR,
          (rv.c0 + rv.c1) * 0.5,
          (rv.r0 + rv.r1) * 0.5,
          ui,
          nb.to,
          nb.weight,
        ]);
      }
      bbC0 = Math.min(bbC0, placedRect.c0);
      bbC1 = Math.max(bbC1, placedRect.c1);
      bbR0 = Math.min(bbR0, placedRect.r0);
      bbR1 = Math.max(bbR1, placedRect.r1);
    }

    st.recomputeSpans();
    st.alignPins(g);
    st.recomputeSpans();
    syncFollowersOf(g);
  }

  return finalizeStart(meta, st);
}

/**
 * Fast 2D Flow-Constrained Stress/Spring Grid Start (`< 4 ms` at 117n, 100% overlap-free!):
 * Solves global 2D continuous unit coordinates via 28 Gauss-Seidel passes with directed flow
 * separation + aspect scaling, then snaps each unit onto the nearest collision-free integer slot
 * (guaranteeing 0 overlaps even on 18+ dense zones!).
 */
export function stressGridState(
  meta: GridMeta,
  baseSide: Int8Array,
  aspectScale: number,
  leafOrient: 0 | 1 | 2,
  verticalFlow: boolean,
): GridState | undefined {
  const st = new GridState(meta);
  st.side.set(baseSide);
  const { groupsDeep, coreKids, unitsOf, unitFlow, unitAdj, isLeaf, inWrittenFollower } = meta;

  for (let i = 0; i < meta.leaves.length; i++) {
    const l = meta.leaves[i] as number;
    st.col[l] = 0;
    st.row[l] = 0;
    st.c0[l] = st.c1[l] = 0;
    st.r0[l] = st.r1[l] = 0;
  }

  const syncFollowersOf = (root: number): void => {
    const wls = meta.writtenByRoot.get(root);
    if (!wls) return;
    st.recomputeSpans();
    const rc0 = st.c0[root] as number;
    const rr0 = st.r0[root] as number;
    for (const wl of wls) {
      for (const [rb, fb] of wl.leafPairs) {
        st.col[fb] = (st.col[rb] as number) - rc0;
        st.row[fb] = (st.row[rb] as number) - rr0;
        st.side[fb] = st.side[rb] as number;
      }
    }
    st.recomputeSpans();
  };

  for (let gi = 0; gi < groupsDeep.length; gi++) {
    const g = groupsDeep[gi] as number;
    if (g > 0 && inWrittenFollower[g]) continue;
    const ck = coreKids[g] as number[];
    if (g > 0 && ck.length >= 2 && ck.every((c) => isLeaf[c] === 1)) {
      const orient: 0 | 1 = leafOrient === 2 ? (ck.length >= 5 ? 0 : 1) : leafOrient;
      dagRemakeLocal(st, g, orient, 0, false);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const units = unitsOf[g] as SiblingUnit[];
    const k = units.length;
    if (k === 0) {
      st.alignPins(g);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const { uw, uh } = prepareGroupUnits(meta, st, units);
    if (k === 1) {
      st.alignPins(g);
      st.recomputeSpans();
      syncFollowersOf(g);
      continue;
    }

    const flow = unitFlow.get(g);
    const adj = unitAdj.get(g);
    const stage = new Int32Array(k);
    if (flow) {
      for (let pass = 0; pass < k; pass++) {
        let ch = false;
        for (let i = 0; i < k; i++) {
          for (let j = 0; j < k; j++) {
            if (i !== j && (flow[i * k + j] as number) > (flow[j * k + i] as number)) {
              if ((stage[i] as number) + 1 > (stage[j] as number)) {
                stage[j] = (stage[i] as number) + 1;
                ch = true;
              }
            }
          }
        }
        if (!ch) break;
      }
    }

    const x = new Float64Array(k);
    const y = new Float64Array(k);
    const perStage = new Int32Array(k + 1);
    for (let i = 0; i < k; i++) {
      const s = stage[i] as number;
      const lane = perStage[s] as number;
      perStage[s] = lane + 1;
      if (verticalFlow) {
        x[i] = lane * 3.0;
        y[i] = s * 3.0;
      } else {
        x[i] = s * 3.2 * aspectScale;
        y[i] = lane * 3.0;
      }
    }

    for (let iter = 0; iter < 28; iter++) {
      for (let i = 0; i < k; i++) {
        let sx = 0.05 * (x[i] as number);
        let sy = 0.05 * (y[i] as number);
        let sw = 0.05;
        const nbrs = adj ? (adj[i] as Array<{ to: number; weight: number; flowDir: number }>) : [];
        for (let ni = 0; ni < nbrs.length; ni++) {
          const nb = nbrs[ni] as { to: number; weight: number; flowDir: number };
          const j = nb.to;
          const w = nb.weight;
          const sepX = ((uw[i] as number) + (uw[j] as number) + 2) * 0.55;
          const sepY = ((uh[i] as number) + (uh[j] as number) + 2) * 0.55;
          let tx = x[j] as number;
          let ty = y[j] as number;
          if (nb.flowDir > 0) {
            if (verticalFlow) ty -= sepY;
            else tx -= sepX * aspectScale;
          } else if (nb.flowDir < 0) {
            if (verticalFlow) ty += sepY;
            else tx += sepX * aspectScale;
          }
          sx += w * tx;
          sy += w * ty;
          sw += w;
        }
        // Soft overlap repulsion so units fan out cleanly in 2D
        for (let j = 0; j < k; j++) {
          if (j === i) continue;
          const dx = (x[i] as number) - (x[j] as number);
          const dy = (y[i] as number) - (y[j] as number);
          const needX = ((uw[i] as number) + (uw[j] as number) + 2) * 0.55;
          const needY = ((uh[i] as number) + (uh[j] as number) + 2) * 0.55;
          if (Math.abs(dx) < needX && Math.abs(dy) < needY) {
            const ox = needX - Math.abs(dx);
            const oy = needY - Math.abs(dy);
            if (ox < oy) sx += (dx >= 0 ? ox : -ox) * 0.7;
            else sy += (dy >= 0 ? oy : -oy) * 0.7;
          }
        }
        x[i] = sx / sw;
        y[i] = sy / sw;
      }
    }

    // Overlap-free greedy projection of continuous `(x[i], y[i])` onto integer grid!
    // Process in topological / left-to-right order so downstream units respect flow!
    const order = Array.from({ length: k }, (_, i) => i).sort(
      (a, b) =>
        (stage[a] as number) - (stage[b] as number) ||
        (x[a] as number) - (x[b] as number) ||
        (y[a] as number) - (y[b] as number),
    );
    const placed: Array<BoxRect | undefined> = new Array(k).fill(undefined);
    const placedIds: number[] = [];

    for (let oi = 0; oi < k; oi++) {
      const i = order[oi] as number;
      const w = uw[i] as number;
      const h = uh[i] as number;
      const wantC0 = Math.round((x[i] as number) - w * 0.5);
      const wantR0 = Math.round((y[i] as number) - h * 0.5);

      const cands: Array<readonly [number, number]> = [[wantC0, wantR0]];
      const seen = new Set<number>([(wantR0 + 2048) * 8192 + (wantC0 + 2048)]);
      const addC = (c0: number, r0: number): void => {
        const key = (r0 + 2048) * 8192 + (c0 + 2048);
        if (seen.has(key)) return;
        seen.add(key);
        cands.push([c0, r0]);
      };
      for (const pid of placedIds) {
        const rp = placed[pid] as BoxRect;
        addC(rp.c1 + 1, wantR0);
        addC(rp.c1 + 1, rp.r0);
        addC(wantC0, rp.r1 + 1);
        addC(rp.c0, rp.r1 + 1);
        addC(rp.c0 - 1 - w, wantR0);
        addC(wantC0, rp.r0 - 1 - h);
      }

      let bestC0 = wantC0;
      let bestR0 = wantR0;
      let bestDist = Number.POSITIVE_INFINITY;
      for (const [c0, r0] of cands) {
        const cand: BoxRect = { c0, c1: c0 + w, r0, r1: r0 + h };
        let hit = false;
        for (const pid of placedIds) {
          if (overlapsRect(cand, placed[pid] as BoxRect)) {
            hit = true;
            break;
          }
        }
        if (hit) continue;
        // Distance to continuous stress target + hard flow guard!
        let pen = Math.abs(c0 - wantC0) + Math.abs(r0 - wantR0);
        const nbrs = adj ? (adj[i] as Array<{ to: number; flowDir: number }>) : [];
        for (const nb of nbrs) {
          const rv = placed[nb.to];
          if (!rv) continue;
          if (nb.flowDir < 0) {
            // nb.to -> i
            if (cand.r0 <= rv.r1 && (cand.c1 < rv.c0 || (cand.r1 < rv.r0 && cand.c0 <= rv.c1))) {
              pen += 25;
            }
          } else if (nb.flowDir > 0) {
            if (rv.r0 <= cand.r1 && (rv.c1 < cand.c0 || (rv.r1 < cand.r0 && rv.c0 <= cand.c1))) {
              pen += 25;
            }
          }
        }
        if (pen < bestDist) {
          bestDist = pen;
          bestC0 = c0;
          bestR0 = r0;
        }
      }
      // Guaranteed fallback right of all placed boxes if somehow no candidate was free
      if (!Number.isFinite(bestDist)) {
        let maxC1 = 0;
        for (const pid of placedIds) maxC1 = Math.max(maxC1, (placed[pid] as BoxRect).c1);
        bestC0 = maxC1 + 1;
        bestR0 = wantR0;
      }

      st.shiftLeaves((units[i] as SiblingUnit).leaves, bestC0, bestR0);
      placed[i] = { c0: bestC0, c1: bestC0 + w, r0: bestR0, r1: bestR0 + h };
      placedIds.push(i);
    }

    st.recomputeSpans();
    st.alignPins(g);
    st.recomputeSpans();
    syncFollowersOf(g);
  }

  return finalizeStart(meta, st);
}

/**
 * Builds ONE deterministic diverse starting `GridState` by slot index `slot` (for parallel
 * `gridStart` worker jobs):
 * - 0: `firstCells` (`0abf3eb`'s initial arrangement)
 * - 1..5: Node-by-Node In-Place Beam Growers (`heavy-down`, `right`, `down`, `heavy-right`, `flow-right`)
 * - 6..7: 2D Flow-Constrained Stress projections (strong backup for deeply nested / `like`-heavy graphs)
 * - 8+: remaining in-place (`none`) and crossing-aware bottom-up growers
 */
export function buildStartBySlot(meta: GridMeta, firstCells: CellSnap, slot: number): GridState {
  if (slot === 0) {
    const start0 = GridState.fromSnap(meta, firstCells);
    if (start0.validate() !== '') start0.legalizeFrom(0, -1, -1);
    return start0;
  }
  let st: GridState | undefined;
  if (slot >= 1 && slot <= 6) {
    // All 6 diverse `alt1` `multi6` in-place beam presets: heavy-down, none, right, down, heavy-right, flow-right!
    st = growInPlace(meta, firstCells.side, IN_PLACE_PRESETS[slot - 1] as InPlacePreset);
  } else if (slot === 7) {
    st = stressGridState(meta, firstCells.side, 1.4, 0, false);
  } else if (slot === 8) {
    st = stressGridState(meta, firstCells.side, 1.0, 2, false);
  } else {
    st = growGridState(
      meta,
      firstCells.side,
      GROW_CONFIGS[(slot - 9) % GROW_CONFIGS.length] as GrowConfig,
    );
  }
  if (st && st.validate() === '') return st;
  const fallback = GridState.fromSnap(meta, firstCells);
  if (fallback.validate() !== '') fallback.legalizeFrom(0, -1, -1);
  return fallback;
}

/**
 * Builds up to `count` valid, structurally diverse starting `GridState`s sequentially (helper for
 * probes/tests; production search invokes `buildStartBySlot` in parallel across threads).
 */
export function buildDiverseStarts(
  meta: GridMeta,
  firstCells: CellSnap,
  count: number,
  extraSnaps: readonly CellSnap[] = [],
): GridState[] {
  const starts: GridState[] = [];
  const seen = new Set<number>();
  const pushUnique = (st: GridState | undefined): void => {
    if (!st || starts.length >= count) return;
    const h = st.hash();
    if (seen.has(h)) return;
    seen.add(h);
    starts.push(st);
  };

  pushUnique(buildStartBySlot(meta, firstCells, 0));
  for (const snap of extraSnaps) {
    const st = GridState.fromSnap(meta, snap);
    if (st.validate() === '') pushUnique(st);
  }
  for (let slot = 1; slot <= 12 && starts.length < count; slot++) {
    pushUnique(buildStartBySlot(meta, firstCells, slot));
  }

  const baseLen = starts.length;
  while (starts.length < count) {
    starts.push((starts[starts.length % baseLen] as GridState).clone());
  }
  return starts;
}

// ---------------------------------------------------------------------------
// Node-by-Node In-Place Beam Grower (`growInPlace`)
// ---------------------------------------------------------------------------

type GrowStep =
  | { kind: 'leaf'; leaf: number; parent: number }
  | { kind: 'finishGroup'; g: number }
  | { kind: 'stampCopy'; follower: number; root: number; parent: number; stackedUnder: number }
  | { kind: 'stampPile'; members: number[]; root: number; parent: number };

const UNPLACED = -32000;

interface PartialGrid {
  col: Int16Array;
  row: Int16Array;
  c0: Int16Array;
  c1: Int16Array;
  r0: Int16Array;
  r1: Int16Array;
  side: Int8Array;
  placed: Uint8Array;
  finished: Uint8Array;
  bbC0: number;
  bbC1: number;
  bbR0: number;
  bbR1: number;
  hasAny: boolean;
  /** Placed edge segments as flat `[x1, y1, x2, y2, u, v]` tuples for fast crossing checks. */
  segs: Int16Array;
  segLen: number;
  /** Cumulative incremental edge + crossing + astray + pull cost. */
  edgeCost: number;
  /** Total beam ranking score (`edgeCost + shape + zoneCompactness`). */
  score: number;
}

function clonePartial(p: PartialGrid): PartialGrid {
  const segs = new Int16Array(p.segs.length);
  if (p.segLen > 0) segs.set(p.segs.subarray(0, p.segLen));
  return {
    col: p.col.slice(),
    row: p.row.slice(),
    c0: p.c0.slice(),
    c1: p.c1.slice(),
    r0: p.r0.slice(),
    r1: p.r1.slice(),
    side: p.side.slice(),
    placed: p.placed.slice(),
    finished: p.finished.slice(),
    bbC0: p.bbC0,
    bbC1: p.bbC1,
    bbR0: p.bbR0,
    bbR1: p.bbR1,
    hasAny: p.hasAny,
    segs,
    segLen: p.segLen,
    edgeCost: p.edgeCost,
    score: p.score,
  };
}

/** Fast orthogonal segment crossing test between two axis-aligned segments. */
function orthoSegsCross(
  ax1: number,
  ay1: number,
  ax2: number,
  ay2: number,
  bx1: number,
  by1: number,
  bx2: number,
  by2: number,
): boolean {
  const aHoriz = ay1 === ay2;
  const bHoriz = by1 === by2;
  if (aHoriz === bHoriz) return false;
  if (aHoriz) {
    const aminX = Math.min(ax1, ax2);
    const amaxX = Math.max(ax1, ax2);
    const bminY = Math.min(by1, by2);
    const bmaxY = Math.max(by1, by2);
    return bx1 > aminX && bx1 < amaxX && ay1 > bminY && ay1 < bmaxY;
  }
  const bminX = Math.min(bx1, bx2);
  const bmaxX = Math.max(bx1, bx2);
  const aminY = Math.min(ay1, ay2);
  const amaxY = Math.max(ay1, ay2);
  return ax1 > bminX && ax1 < bmaxX && by1 > aminY && by1 < amaxY;
}

/** Whether axis-aligned segment `(x1, y1)-(x2, y2)` passes strictly through interior of `[c0..c1]×[r0..r1]`. */
function orthoHitsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  c0: number,
  c1: number,
  r0: number,
  r1: number,
): boolean {
  if (y1 === y2) {
    if (y1 < r0 || y1 > r1) return false;
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    return hi >= c0 && lo <= c1;
  }
  if (x1 < c0 || x1 > c1) return false;
  const lo = Math.min(y1, y2);
  const hi = Math.max(y1, y2);
  return hi >= r0 && lo <= r1;
}

/**
 * Node-by-Node In-Place Beam Grower (`W2` start generator, inspired by `alt1` `grow.mjs`):
 *
 * Places every node directly on the global shared integer grid in connectivity-first group order,
 * allowing each zone's interior to stretch and align directly with its already-placed neighbors
 * while using future-zone directional pull hints (`preset.pull`) to prepare facing edges for
 * upcoming zones. Preserves `like` piles, cross-hierarchy `like`, nested groups, and `mount: border`
 * pins by construction via reserved footprint checks.
 */
export function growInPlace(
  meta: GridMeta,
  baseSide: Int8Array,
  preset: InPlacePreset,
): GridState | undefined {
  const { m, n, isLeaf, inWrittenFollower, unitsOf, unitFlow, pinsOf, kids, edgesOfBox } = meta;

  // 1. Written `like` follower lookup + pin margin / pile reservation tables
  const wlByFollower = new Map<number, WrittenLike>();
  for (const wl of meta.writtenLikes) wlByFollower.set(wl.follower, wl);

  const padL = new Uint8Array(n);
  const padR = new Uint8Array(n);
  const padT = new Uint8Array(n);
  const padB = new Uint8Array(n);
  const minW = new Uint8Array(n);
  const minH = new Uint8Array(n);
  const pileLen = new Uint8Array(n);
  pileLen.fill(1);
  for (let g = 1; g < n; g++) {
    const pins = pinsOf[g] as number[];
    if (pins.length === 0) continue;
    let lc = 0;
    let rc = 0;
    let tc = 0;
    let bc = 0;
    for (const p of pins) {
      const s = baseSide[p] as number;
      if (s === 0) lc++;
      else if (s === 1) rc++;
      else if (s === 2) tc++;
      else if (s === 3) bc++;
    }
    if (lc > 0) padL[g] = 1;
    if (rc > 0) padR[g] = 1;
    if (tc > 0) padT[g] = 1;
    if (bc > 0) padB[g] = 1;
    minH[g] = Math.max(1, lc, rc);
    minW[g] = Math.max(1, tc, bc);
  }
  for (const pile of meta.piles) {
    if (pile.length >= 2) {
      const head = pile[0] as number;
      if (!inWrittenFollower[head]) pileLen[head] = pile.length;
    }
  }

  // 2. Build deterministic connectivity-first group-contiguous schedule
  const steps: GrowStep[] = [];
  const scheduled = new Uint8Array(n);
  const birth = new Int32Array(n).fill(1 << 29);

  // Precompute external `like` roots required by every box subtree
  const extRootsOf = (box: number): number[] => {
    const req: number[] = [];
    for (const wl of meta.writtenLikes) {
      if (isInside(m, wl.follower, box) && !isInside(m, wl.root, box)) {
        req.push(wl.root);
      }
    }
    return req;
  };
  const unitExtRoots = new Map<SiblingUnit, number[]>();
  const unitDeg = new Map<SiblingUnit, number>();
  const unitMinFlow = new Map<SiblingUnit, number>();
  for (const g of meta.groupsShallow) {
    for (const u of unitsOf[g] as SiblingUnit[]) {
      const rset = new Set<number>();
      let deg = 0;
      let mf = 1 << 29;
      for (const mb of u.members) {
        for (const r of extRootsOf(mb)) rset.add(r);
      }
      for (let i = 0; i < u.leaves.length; i++) {
        const l = u.leaves[i] as number;
        deg += (edgesOfBox[l] as Int32Array).length;
        const fi = m.flowIdx[l] as number;
        if (fi < mf) mf = fi;
      }
      unitExtRoots.set(u, [...rset]);
      unitDeg.set(u, deg);
      unitMinFlow.set(u, mf);
    }
  }

  const markSubtreeScheduled = (box: number, tick: number): void => {
    const stack = [box];
    while (stack.length > 0) {
      const b = stack.pop() as number;
      scheduled[b] = 1;
      if (birth[b] === 1 << 29) birth[b] = tick;
      for (const k of kids[b] as number[]) stack.push(k);
    }
  };

  const scheduleGroup = (g: number): void => {
    const units = unitsOf[g] as SiblingUnit[];
    const k = units.length;
    const flow = unitFlow.get(g);
    const doneU = new Uint8Array(k);

    for (let rem = k; rem > 0; rem--) {
      let bestIdx = -1;
      let bestBlocked = 2;
      let bestJoined = -1;
      let bestUp = 1 << 29;
      let bestFlow = 1 << 29;
      let bestDeg = -1;

      for (let i = 0; i < k; i++) {
        if (doneU[i]) continue;
        const u = units[i] as SiblingUnit;
        const reqs = unitExtRoots.get(u) as number[];
        let blocked = 0;
        for (let ri = 0; ri < reqs.length; ri++) {
          if (!scheduled[reqs[ri] as number]) {
            blocked = 1;
            break;
          }
        }
        let joined = 0;
        for (let li = 0; li < u.leaves.length; li++) {
          const l = u.leaves[li] as number;
          const es = edgesOfBox[l] as Int32Array;
          for (let ei = 0; ei < es.length; ei++) {
            const e = m.edges[es[ei] as number] as (typeof m.edges)[number];
            const other = e.u === l ? e.v : e.u;
            if (!scheduled[other]) continue;
            if (e.kind === 0) joined += e.v === l ? 2.5 : 1.5;
            else joined += 1.0;
          }
        }
        let up = 0;
        if (flow) {
          for (let j = 0; j < k; j++) {
            if (!doneU[j] && j !== i && (flow[j * k + i] as number) > (flow[i * k + j] as number)) {
              up++;
            }
          }
        }
        const mf = unitMinFlow.get(u) as number;
        const dg = unitDeg.get(u) as number;

        // Compare candidate unit against current best
        let better = false;
        if (bestIdx < 0) better = true;
        else if (blocked !== bestBlocked) better = blocked < bestBlocked;
        else {
          const hasJoin = joined > 0;
          const bestHasJoin = bestJoined > 0;
          if (hasJoin !== bestHasJoin) better = hasJoin;
          else if (hasJoin) {
            const eff = joined - (up > 0 ? 0.9 : 0);
            const bestEff = bestJoined - (bestUp > 0 ? 0.9 : 0);
            if (Math.abs(eff - bestEff) > 1e-6) better = eff > bestEff;
            else if (up !== bestUp) better = up < bestUp;
            else if (mf !== bestFlow) better = mf < bestFlow;
            else if (dg !== bestDeg) better = dg > bestDeg;
          } else {
            if (up !== bestUp) better = up < bestUp;
            else if (mf !== bestFlow) better = mf < bestFlow;
            else if (dg !== bestDeg) better = dg > bestDeg;
          }
        }
        if (better) {
          bestIdx = i;
          bestBlocked = blocked;
          bestJoined = joined;
          bestUp = up;
          bestFlow = mf;
          bestDeg = dg;
        }
      }

      doneU[bestIdx] = 1;
      const u = units[bestIdx] as SiblingUnit;
      const head = u.members[0] as number;

      if (u.members.length === 1) {
        if (inWrittenFollower[head]) {
          const wl = wlByFollower.get(head);
          if (wl) {
            const tick = steps.length;
            steps.push({
              kind: 'stampCopy',
              follower: head,
              root: wl.root,
              parent: g,
              stackedUnder: -1,
            });
            markSubtreeScheduled(head, tick);
          }
        } else if (isLeaf[head]) {
          const tick = steps.length;
          steps.push({ kind: 'leaf', leaf: head, parent: g });
          scheduled[head] = 1;
          birth[head] = tick;
        } else {
          const startTick = steps.length;
          birth[head] = startTick;
          scheduleGroup(head);
          steps.push({ kind: 'finishGroup', g: head });
          scheduled[head] = 1;
          for (const p of pinsOf[head] as number[]) {
            scheduled[p] = 1;
            birth[p] = steps.length - 1;
          }
        }
      } else {
        // Written `like` pile `[h0, h1, ..., hp]`
        if (!inWrittenFollower[head]) {
          birth[head] = steps.length;
          scheduleGroup(head);
          steps.push({ kind: 'finishGroup', g: head });
          scheduled[head] = 1;
          for (const p of pinsOf[head] as number[]) {
            scheduled[p] = 1;
            birth[p] = steps.length - 1;
          }
          for (let mi = 1; mi < u.members.length; mi++) {
            const mb = u.members[mi] as number;
            const tick = steps.length;
            steps.push({
              kind: 'stampCopy',
              follower: mb,
              root: head,
              parent: g,
              stackedUnder: u.members[mi - 1] as number,
            });
            markSubtreeScheduled(mb, tick);
          }
        } else {
          const wl = wlByFollower.get(head);
          if (wl) {
            const tick = steps.length;
            steps.push({ kind: 'stampPile', members: u.members, root: wl.root, parent: g });
            for (const mb of u.members) markSubtreeScheduled(mb, tick);
          }
        }
      }
    }
  };
  scheduleGroup(0);

  // 3. Precompute future-zone pull directions (`right` = 1, `down` = 2) per `(parent, uId, wId)`!
  //    And per-leaf `(pullRight[v], pullDown[v])` + opening-face preference for newly-opening units!
  const pairPull = new Map<number, Int8Array>();
  for (const g of meta.groupsShallow) {
    const units = unitsOf[g] as SiblingUnit[];
    const k = units.length;
    if (k < 2) continue;
    const dirs = new Int8Array(k * k);
    if (preset.pull !== 'none') {
      const edgeCnt = new Int32Array(k * k);
      const flowCnt = new Int32Array(k * k);
      for (let i = 0; i < meta.activeEdges.length; i++) {
        const e = m.edges[meta.activeEdges[i] as number] as (typeof m.edges)[number];
        if (e.lca !== g) continue;
        const ua = meta.unitIdxOf[e.cu] as number;
        const ub = meta.unitIdxOf[e.cv] as number;
        if (ua < 0 || ub < 0 || ua === ub) continue;
        edgeCnt[ua * k + ub] = (edgeCnt[ua * k + ub] as number) + 1;
        edgeCnt[ub * k + ua] = (edgeCnt[ub * k + ua] as number) + 1;
        if (e.kind === 0) {
          flowCnt[ua * k + ub] = (flowCnt[ua * k + ub] as number) + 1;
          flowCnt[ub * k + ua] = (flowCnt[ub * k + ua] as number) + 1;
        }
      }
      const uBirth = units.map((u) => {
        let mb = 1 << 29;
        for (const mem of u.members) if ((birth[mem] as number) < mb) mb = birth[mem] as number;
        return mb;
      });
      for (let i = 0; i < k; i++) {
        let heaviest = -1;
        let heavyCnt = 0;
        for (let j = 0; j < k; j++) {
          if (i === j || (uBirth[j] as number) <= (uBirth[i] as number)) continue;
          const cnt = edgeCnt[i * k + j] as number;
          if (cnt > heavyCnt) {
            heavyCnt = cnt;
            heaviest = j;
          }
        }
        for (let j = 0; j < k; j++) {
          if (i === j || (uBirth[j] as number) <= (uBirth[i] as number)) continue;
          const cnt = edgeCnt[i * k + j] as number;
          if (cnt <= 0) continue;
          let dir = 0;
          if (preset.pull === 'right') dir = 1;
          else if (preset.pull === 'down') dir = 2;
          else if (preset.pull === 'heavy-down') dir = j === heaviest ? 2 : 1;
          else if (preset.pull === 'heavy-right') dir = j === heaviest ? 1 : 2;
          else if (preset.pull === 'flow-right') {
            dir = (flowCnt[i * k + j] as number) * 2 >= cnt ? 1 : 2;
          }
          dirs[i * k + j] = dir;
        }
      }
    }
    pairPull.set(g, dirs);
  }

  const pullRight = new Float32Array(n);
  const pullDown = new Float32Array(n);
  for (let i = 0; i < meta.activeEdges.length; i++) {
    const e = m.edges[meta.activeEdges[i] as number] as (typeof m.edges)[number];
    const dirs = pairPull.get(e.lca);
    if (!dirs) continue;
    const k = (unitsOf[e.lca] as SiblingUnit[]).length;
    const ua = meta.unitIdxOf[e.cu] as number;
    const ub = meta.unitIdxOf[e.cv] as number;
    if (ua < 0 || ub < 0 || ua === ub) continue;
    const w = e.kind === 0 ? 1.4 : 0.9;
    if ((birth[e.u] as number) < (birth[e.v] as number)) {
      const d = dirs[ua * k + ub] as number;
      if (d === 1) pullRight[e.u] = (pullRight[e.u] as number) + w;
      else if (d === 2) pullDown[e.u] = (pullDown[e.u] as number) + w;
    } else if ((birth[e.v] as number) < (birth[e.u] as number)) {
      const d = dirs[ub * k + ua] as number;
      if (d === 1) pullRight[e.v] = (pullRight[e.v] as number) + w;
      else if (d === 2) pullDown[e.v] = (pullDown[e.v] as number) + w;
    }
  }

  // 4. Helper functions on `PartialGrid`
  const effBounds = (ps: PartialGrid, box: number): readonly [number, number, number, number] => {
    let ec0 = ps.c0[box] as number;
    let ec1 = ps.c1[box] as number;
    let er0 = ps.r0[box] as number;
    let er1 = ps.r1[box] as number;
    if (!ps.finished[box]) {
      ec0 -= padL[box] as number;
      ec1 += padR[box] as number;
      er0 -= padT[box] as number;
      er1 += padB[box] as number;
      const mw = minW[box] as number;
      const mh = minH[box] as number;
      if (ec1 - ec0 + 1 < mw) ec1 = ec0 + mw - 1;
      if (er1 - er0 + 1 < mh) er1 = er0 + mh - 1;
      const pl = pileLen[box] as number;
      if (pl > 1) er1 = er0 + pl * (er1 - er0 + 1) - 1;
    }
    return [ec0, ec1, er0, er1];
  };

  /** Checks whether placing `box` at `[bc0..bc1] × [br0..br1]` keeps ALL ancestor sibling boxes disjoint! */
  const canPlaceBox = (
    ps: PartialGrid,
    box: number,
    bc0: number,
    bc1: number,
    br0: number,
    br1: number,
  ): boolean => {
    let cur = box;
    let nc0 = bc0;
    let nc1 = bc1;
    let nr0 = br0;
    let nr1 = br1;
    while (cur > 0) {
      if (ps.placed[cur]) {
        if ((ps.c0[cur] as number) < nc0) nc0 = ps.c0[cur] as number;
        if ((ps.c1[cur] as number) > nc1) nc1 = ps.c1[cur] as number;
        if ((ps.r0[cur] as number) < nr0) nr0 = ps.r0[cur] as number;
        if ((ps.r1[cur] as number) > nr1) nr1 = ps.r1[cur] as number;
      }
      // Compute candidate effective footprint (including reserved pins & pile copies!)
      let ec0 = nc0;
      let ec1 = nc1;
      let er0 = nr0;
      let er1 = nr1;
      if (!ps.finished[cur]) {
        ec0 -= padL[cur] as number;
        ec1 += padR[cur] as number;
        er0 -= padT[cur] as number;
        er1 += padB[cur] as number;
        const mw = minW[cur] as number;
        const mh = minH[cur] as number;
        if (ec1 - ec0 + 1 < mw) ec1 = ec0 + mw - 1;
        if (er1 - er0 + 1 < mh) er1 = er0 + mh - 1;
        const pl = pileLen[cur] as number;
        if (pl > 1) er1 = er0 + pl * (er1 - er0 + 1) - 1;
      }
      const p = m.parent[cur] as number;
      const sibs = kids[p] as number[];
      for (let i = 0; i < sibs.length; i++) {
        const s = sibs[i] as number;
        if (s === cur || !ps.placed[s]) continue;
        const [sc0, sc1, sr0, sr1] = effBounds(ps, s);
        if (ec1 >= sc0 && sc1 >= ec0 && er1 >= sr0 && sr1 >= er0) return false;
      }
      // Propagate effective footprint up to parent `p`
      nc0 = ec0;
      nc1 = ec1;
      nr0 = er0;
      nr1 = er1;
      cur = p;
    }
    return true;
  };

  /** Commits leaf `v` at `(c, r)` updating `ps` bounds up to root! */
  const putLeaf = (ps: PartialGrid, v: number, c: number, r: number): void => {
    ps.col[v] = c;
    ps.row[v] = r;
    ps.c0[v] = ps.c1[v] = c;
    ps.r0[v] = ps.r1[v] = r;
    ps.placed[v] = 1;
    ps.finished[v] = 1;
    let cur = m.parent[v] as number;
    while (cur > 0) {
      if (!ps.placed[cur]) {
        ps.placed[cur] = 1;
        ps.c0[cur] = ps.c1[cur] = c;
        ps.r0[cur] = ps.r1[cur] = r;
      } else {
        if (c < (ps.c0[cur] as number)) ps.c0[cur] = c;
        if (c > (ps.c1[cur] as number)) ps.c1[cur] = c;
        if (r < (ps.r0[cur] as number)) ps.r0[cur] = r;
        if (r > (ps.r1[cur] as number)) ps.r1[cur] = r;
      }
      cur = m.parent[cur] as number;
    }
    if (!ps.hasAny) {
      ps.hasAny = true;
      ps.bbC0 = ps.bbC1 = c;
      ps.bbR0 = ps.bbR1 = r;
    } else {
      if (c < ps.bbC0) ps.bbC0 = c;
      if (c > ps.bbC1) ps.bbC1 = c;
      if (r < ps.bbR0) ps.bbR0 = r;
      if (r > ps.bbR1) ps.bbR1 = r;
    }
  };

  const pushSeg = (
    ps: PartialGrid,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    u: number,
    v: number,
  ): void => {
    if (x1 === x2 && y1 === y2) return;
    if (ps.segLen + 6 > ps.segs.length) {
      const next = new Int16Array(ps.segs.length * 2 + 64);
      next.set(ps.segs);
      ps.segs = next;
    }
    const i = ps.segLen;
    ps.segs[i] = x1;
    ps.segs[i + 1] = y1;
    ps.segs[i + 2] = x2;
    ps.segs[i + 3] = y2;
    ps.segs[i + 4] = u;
    ps.segs[i + 5] = v;
    ps.segLen = i + 6;
  };

  /** Coordinates of any placed box `b` (exact cell for leaves, box center for groups). */
  const boxCol = (ps: PartialGrid, b: number): number =>
    isLeaf[b]
      ? (ps.col[b] as number)
      : Math.round(((ps.c0[b] as number) + (ps.c1[b] as number)) * 0.5);
  const boxRow = (ps: PartialGrid, b: number): number =>
    isLeaf[b]
      ? (ps.row[b] as number)
      : Math.round(((ps.r0[b] as number) + (ps.r1[b] as number)) * 0.5);

  /** Relocates an entire already-placed subtree `sub` by `(dc, dr)` inside `ps` and refreshes ancestor bounds. */
  const shiftSubtreeInPartial = (ps: PartialGrid, sub: number, dc: number, dr: number): void => {
    const stack = [sub];
    const shiftedSet = new Set<number>();
    while (stack.length > 0) {
      const b = stack.pop() as number;
      if (!ps.placed[b]) continue;
      shiftedSet.add(b);
      if (isLeaf[b]) {
        ps.col[b] = (ps.col[b] as number) + dc;
        ps.row[b] = (ps.row[b] as number) + dr;
      }
      ps.c0[b] = (ps.c0[b] as number) + dc;
      ps.c1[b] = (ps.c1[b] as number) + dc;
      ps.r0[b] = (ps.r0[b] as number) + dr;
      ps.r1[b] = (ps.r1[b] as number) + dr;
      for (const k of kids[b] as number[]) stack.push(k);
    }
    // Recompute ancestor bounds up to root and global bbox cleanly
    let anc = m.parent[sub] as number;
    while (anc > 0) {
      let ac0 = 1 << 29;
      let ac1 = -(1 << 29);
      let ar0 = 1 << 29;
      let ar1 = -(1 << 29);
      for (const k of kids[anc] as number[]) {
        if (!ps.placed[k]) continue;
        if ((ps.c0[k] as number) < ac0) ac0 = ps.c0[k] as number;
        if ((ps.c1[k] as number) > ac1) ac1 = ps.c1[k] as number;
        if ((ps.r0[k] as number) < ar0) ar0 = ps.r0[k] as number;
        if ((ps.r1[k] as number) > ar1) ar1 = ps.r1[k] as number;
      }
      if (ac0 <= ac1) {
        ps.c0[anc] = ac0;
        ps.c1[anc] = ac1;
        ps.r0[anc] = ar0;
        ps.r1[anc] = ar1;
      }
      anc = m.parent[anc] as number;
    }
    // Recompute diagram bb from placed top-level children
    let bc0 = 1 << 29;
    let bc1 = -(1 << 29);
    let br0 = 1 << 29;
    let br1 = -(1 << 29);
    for (const k of kids[0] as number[]) {
      if (!ps.placed[k]) continue;
      if ((ps.c0[k] as number) < bc0) bc0 = ps.c0[k] as number;
      if ((ps.c1[k] as number) > bc1) bc1 = ps.c1[k] as number;
      if ((ps.r0[k] as number) < br0) br0 = ps.r0[k] as number;
      if ((ps.r1[k] as number) > br1) br1 = ps.r1[k] as number;
    }
    if (bc0 <= bc1) {
      ps.bbC0 = bc0;
      ps.bbC1 = bc1;
      ps.bbR0 = br0;
      ps.bbR1 = br1;
    }
    // Update endpoints of any segments touching shifted leaves
    for (let i = 0; i < ps.segLen; i += 6) {
      const su = ps.segs[i + 4] as number;
      const sv = ps.segs[i + 5] as number;
      if (shiftedSet.has(su) || shiftedSet.has(sv)) {
        ps.segs[i] = boxCol(ps, su);
        ps.segs[i + 1] = boxRow(ps, su);
        ps.segs[i + 2] = boxCol(ps, sv);
        ps.segs[i + 3] = boxRow(ps, sv);
      }
    }
  };

  /** Evaluates one newly-completed edge `(v at (c, r)) -- (other)` and returns incremental cost + chosen corner. */
  const scoreEdge = (
    ps: PartialGrid,
    ei: number,
    v: number,
    c: number,
    r: number,
    other: number,
  ): { cost: number; mx: number; my: number } => {
    const e = m.edges[ei] as (typeof m.edges)[number];
    const oc = boxCol(ps, other);
    const or = boxRow(ps, other);
    const uIsV = e.u === v;
    const uc = uIsV ? c : oc;
    const ur = uIsV ? r : or;
    const vc = uIsV ? oc : c;
    const vr = uIsV ? or : r;

    const dx = Math.abs(c - oc);
    const dy = Math.abs(r - or);
    const dist = dx + dy;
    let cost = 0.45 * dist + (dist > 3 ? 0.55 * (dist - 3) : 0);

    // Arrow rule (`astray`) + flow direction (`flowAgainst` / `above`)
    if (e.kind === 0) {
      const strictlyBelow = vr > ur;
      if (!strictlyBelow && (vc < uc || (vr < ur && vc <= uc))) {
        cost += 60.0;
      }
      if (e.work) {
        if (vc < uc) cost += 2.8;
        if (vr < ur) cost += 1.5;
      }
    }

    // Straight or 2 L-shape candidates: pick cheaper against placed segs & foreign boxes!
    const evalPath = (mx: number, my: number, bends: number): number => {
      let pen = bends * 1.1;
      const segs = ps.segs;
      const slen = ps.segLen;
      const s1x1 = c;
      const s1y1 = r;
      const s1x2 = mx;
      const s1y2 = my;
      const hasS1 = s1x1 !== s1x2 || s1y1 !== s1y2;
      const s2x1 = mx;
      const s2y1 = my;
      const s2x2 = oc;
      const s2y2 = or;
      const hasS2 = s2x1 !== s2x2 || s2y1 !== s2y2;

      for (let i = 0; i < slen; i += 6) {
        const su = segs[i + 4] as number;
        const sv = segs[i + 5] as number;
        if (su === v || sv === v || su === other || sv === other) continue;
        const bx1 = segs[i] as number;
        const by1 = segs[i + 1] as number;
        const bx2 = segs[i + 2] as number;
        const by2 = segs[i + 3] as number;
        if (hasS1 && orthoSegsCross(s1x1, s1y1, s1x2, s1y2, bx1, by1, bx2, by2)) pen += 3.2;
        if (hasS2 && orthoSegsCross(s2x1, s2y1, s2x2, s2y2, bx1, by1, bx2, by2)) pen += 3.2;
      }
      // Foreign top/mid placed group box piercing (lca's siblings excluding e.cu, e.cv)
      const lcaKids = kids[e.lca] as number[];
      for (let ki = 0; ki < lcaKids.length; ki++) {
        const kb = lcaKids[ki] as number;
        if (kb === e.cu || kb === e.cv || !ps.placed[kb]) continue;
        const kc0 = ps.c0[kb] as number;
        const kc1 = ps.c1[kb] as number;
        const kr0 = ps.r0[kb] as number;
        const kr1 = ps.r1[kb] as number;
        if (
          (hasS1 && orthoHitsRect(s1x1, s1y1, s1x2, s1y2, kc0, kc1, kr0, kr1)) ||
          (hasS2 && orthoHitsRect(s2x1, s2y1, s2x2, s2y2, kc0, kc1, kr0, kr1))
        ) {
          pen += isLeaf[kb] ? 1.8 : 4.2;
        }
      }
      return pen;
    };

    if (c === oc || r === or) {
      return { cost: cost + evalPath(oc, or, 0), mx: oc, my: or };
    }
    const p1 = evalPath(oc, r, 1);
    const p2 = evalPath(c, or, 1);
    if (p1 <= p2) return { cost: cost + p1, mx: oc, my: r };
    return { cost: cost + p2, mx: c, my: or };
  };

  /** Whole-diagram shape + zone compactness term using DAV's exact `over` & `room` formula! */
  const shapeTerm = (
    bbC0: number,
    bbC1: number,
    bbR0: number,
    bbR1: number,
    groupSpanSum: number,
  ): number => {
    const bw = Math.max(1, bbC1 - bbC0 + 1);
    const bh = Math.max(1, bbR1 - bbR0 + 1);
    const wPx = bw * meta.pitchX;
    const hPx = bh * meta.pitchY;
    const wide = wPx / (meta.fitW * preset.aspectBias);
    const tall = hPx / meta.fitH;
    const over = Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - 0.7) : wide);
    const room = (wPx * hPx) / (meta.fitW * meta.fitH);
    return 12 * (over - 1) + 5.0 * room + 0.3 * (bw + bh) + 0.25 * groupSpanSum;
  };

  const sumGroupSpans = (ps: PartialGrid): number => {
    let s = 0;
    for (let gi = 1; gi < meta.groupsShallow.length; gi++) {
      const g = meta.groupsShallow[gi] as number;
      if (!ps.placed[g]) continue;
      s +=
        (ps.c1[g] as number) - (ps.c0[g] as number) + ((ps.r1[g] as number) - (ps.r0[g] as number));
    }
    return s;
  };

  const hashPartial = (ps: PartialGrid, placedList: readonly number[]): number => {
    let h = 2166136261 | 0;
    for (let i = 0; i < placedList.length; i++) {
      const l = placedList[i] as number;
      h = Math.imul(h ^ ((ps.col[l] as number) - ps.bbC0 + 128), 16777619);
      h = Math.imul(h ^ ((ps.row[l] as number) - ps.bbR0 + 128), 16777619);
    }
    return h | 0;
  };

  // Initialize beam with 1 empty PartialGrid
  const init: PartialGrid = {
    col: new Int16Array(n).fill(UNPLACED),
    row: new Int16Array(n).fill(UNPLACED),
    c0: new Int16Array(n).fill(UNPLACED),
    c1: new Int16Array(n).fill(UNPLACED),
    r0: new Int16Array(n).fill(UNPLACED),
    r1: new Int16Array(n).fill(UNPLACED),
    side: baseSide.slice(),
    placed: new Uint8Array(n),
    finished: new Uint8Array(n),
    bbC0: 0,
    bbC1: 0,
    bbR0: 0,
    bbR1: 0,
    hasAny: false,
    segs: new Int16Array(Math.max(128, meta.activeEdges.length * 12)),
    segLen: 0,
    edgeCost: 0,
    score: 0,
  };
  let beam: PartialGrid[] = [init];
  const placedLeavesSoFar: number[] = [];
  const BEAM = preset.beam;

  const pruneBeam = (cands: PartialGrid[]): PartialGrid[] => {
    if (cands.length === 0) return beam;
    cands.sort((a, b) => a.score - b.score);
    const out: PartialGrid[] = [];
    const seenH = new Set<number>();
    const bestHalf = Math.ceil(BEAM / 2);
    const rest: PartialGrid[] = [];
    for (const c of cands) {
      const h = hashPartial(c, placedLeavesSoFar);
      if (seenH.has(h)) continue;
      seenH.add(h);
      if (out.length < bestHalf) out.push(c);
      else rest.push(c);
    }
    // Second half: diverse by diagram height `bh`!
    const seenHgt = new Set<number>(out.map((p) => p.bbR1 - p.bbR0 + 1));
    for (const c of rest) {
      if (out.length >= BEAM) break;
      const bh = c.bbR1 - c.bbR0 + 1;
      if (!seenHgt.has(bh)) {
        seenHgt.add(bh);
        out.push(c);
      }
    }
    for (const c of rest) {
      if (out.length >= BEAM) break;
      if (!out.includes(c)) out.push(c);
    }
    return out;
  };

  // 5. Execute schedule across the beam!
  for (let si = 0; si < steps.length; si++) {
    const step = steps[si] as GrowStep;

    if (step.kind === 'leaf') {
      const v = step.leaf;
      const g = step.parent;
      placedLeavesSoFar.push(v);

      // Very first leaf in diagram -> place at (0, 0)
      if (!beam[0]?.hasAny) {
        for (const ps of beam) {
          putLeaf(ps, v, 0, 0);
          ps.score = shapeTerm(0, 0, 0, 0, 0);
        }
        continue;
      }

      // Edges of `v` whose other endpoint is ALREADY placed!
      const vEdges = edgesOfBox[v] as Int32Array;
      const activeInc: Array<{ ei: number; other: number; flowFromOther: boolean }> = [];
      for (let i = 0; i < vEdges.length; i++) {
        const ei = vEdges[i] as number;
        const e = m.edges[ei] as (typeof m.edges)[number];
        const other = e.u === v ? e.v : e.u;
        if (beam[0]?.placed[other]) {
          activeInc.push({ ei, other, flowFromOther: e.kind === 0 && e.v === v });
        }
      }

      // Check if `v` is opening a brand-new sibling unit `topNew` and whether `pairPull` prefers RIGHT or DOWN!
      let topNew = v;
      while ((m.parent[topNew] as number) > 0 && !beam[0]?.placed[m.parent[topNew] as number]) {
        topNew = m.parent[topNew] as number;
      }
      const topParent = m.parent[topNew] as number;
      const topNewUid = meta.unitIdxOf[topNew] as number;
      const topDirs = pairPull.get(topParent);
      const topK = (unitsOf[topParent] as SiblingUnit[]).length;

      const nextBeam: PartialGrid[] = [];
      const pR = pullRight[v] as number;
      const pD = pullDown[v] as number;

      for (let bi = 0; bi < beam.length; bi++) {
        const ps = beam[bi] as PartialGrid;
        const candSet = new Set<number>();
        const cands: Array<readonly [number, number]> = [];
        const addCand = (c: number, r: number): void => {
          const key = (r + 1024) * 4096 + (c + 1024);
          if (candSet.has(key)) return;
          candSet.add(key);
          if (canPlaceBox(ps, v, c, c, r, r)) cands.push([c, r]);
        };
        const walkFree = (sc: number, sr: number, dc: number, dr: number, limit: number): void => {
          let c = sc + dc;
          let r = sr + dr;
          for (let t = 0; t < limit; t++) {
            const key = (r + 1024) * 4096 + (c + 1024);
            if (!candSet.has(key) && canPlaceBox(ps, v, c, c, r, r)) {
              candSet.add(key);
              cands.push([c, r]);
              return;
            }
            c += dc;
            r += dr;
          }
        };

        const gPlaced = g > 0 && ps.placed[g] === 1;
        const gc0 = gPlaced ? (ps.c0[g] as number) : ps.bbC0;
        const gc1 = gPlaced ? (ps.c1[g] as number) : ps.bbC1;
        const gr0 = gPlaced ? (ps.r0[g] as number) : ps.bbR0;
        const gr1 = gPlaced ? (ps.r1[g] as number) : ps.bbR1;

        // A. In-line with every connected already-placed partner!
        for (let i = 0; i < activeInc.length; i++) {
          const { other, flowFromOther } = activeInc[i] as {
            ei: number;
            other: number;
            flowFromOther: boolean;
          };
          const oc = boxCol(ps, other);
          const or = boxRow(ps, other);
          // Nearest free cell right / down / left / up from partner!
          walkFree(oc, or, 1, 0, 14);
          walkFree(oc, or, 0, 1, 14);
          if (!flowFromOther) {
            walkFree(oc, or, -1, 0, 10);
            walkFree(oc, or, 0, -1, 10);
          }
          // Aligned with partner's row/col right inside/beside own group's span!
          if (gPlaced) {
            addCand(oc, gr0);
            addCand(oc, gr1);
            addCand(oc, gr1 + 1);
            addCand(oc, gr0 - 1);
            addCand(gc0, or);
            addCand(gc1, or);
            addCand(gc1 + 1, or);
            addCand(gc0 - 1, or);
          }
        }

        // B. Beside own group's existing nodes (if g already placed)
        if (gPlaced) {
          const gw = gc1 - gc0 + 1;
          const gh = gr1 - gr0 + 1;
          if (gw * gh <= 30) {
            for (let r = gr0 - 1; r <= gr1 + 1; r++) {
              for (let c = gc0 - 1; c <= gc1 + 1; c++) addCand(c, r);
            }
          } else {
            // Border strips of large group
            for (let c = gc0 - 1; c <= gc1 + 1; c++) {
              addCand(c, gr0 - 1);
              addCand(c, gr0);
              addCand(c, gr1);
              addCand(c, gr1 + 1);
            }
            for (let r = gr0; r <= gr1; r++) {
              addCand(gc0 - 1, r);
              addCand(gc0, r);
              addCand(gc1, r);
              addCand(gc1 + 1, r);
            }
          }
        } else {
          // C. Newly-opening unit `topNew`: place beside connected already-placed siblings of `topNew`!
          const topSibs = kids[topParent] as number[];
          for (let i = 0; i < topSibs.length; i++) {
            const sb = topSibs[i] as number;
            if (sb === topNew || !ps.placed[sb]) continue;
            const [sc0, sc1, sr0, sr1] = effBounds(ps, sb);
            const midR = Math.round((sr0 + sr1) * 0.5);
            const midC = Math.round((sc0 + sc1) * 0.5);
            // Step past reserved pin margin of topNew if any
            const offL = (padL[topNew] as number) + 1;
            const offT = (padT[topNew] as number) + 1;
            addCand(sc1 + offL, sr0 + (padT[topNew] as number));
            addCand(sc1 + offL, midR);
            addCand(sc1 + offL, sr1);
            addCand(sc0 + (padL[topNew] as number), sr1 + offT);
            addCand(midC, sr1 + offT);
            addCand(sc1, sr1 + offT);
            addCand(sc0 - 1 - (padR[topNew] as number), sr0);
            addCand(sc0, sr0 - 1 - (padB[topNew] as number));
          }
        }

        // D. Diagram frontier (guaranteed valid fallback — walk outward if needed!)
        const fL = (padL[topNew] as number) + 1;
        const fT = (padT[topNew] as number) + 1;
        addCand(ps.bbC1 + fL, ps.bbR0 + fT);
        addCand(ps.bbC1 + fL, Math.round((ps.bbR0 + ps.bbR1) * 0.5));
        addCand(ps.bbC0 + fL, ps.bbR1 + fT);
        addCand(Math.round((ps.bbC0 + ps.bbC1) * 0.5), ps.bbR1 + fT);
        if (cands.length === 0) {
          for (let d = 1; d <= 32 && cands.length === 0; d++) {
            addCand(ps.bbC1 + d, ps.bbR0);
            addCand(ps.bbC0, ps.bbR1 + d);
          }
        }
        // Elastic rescue: if an already-placed group `g` got boxed in on all 4 sides, lift its
        // highest boxed-in ancestor to the frontier so `v` ALWAYS gets placed cleanly (0 UNPLACED)!
        let activePs = ps;
        if (cands.length === 0 && gPlaced) {
          // Find the highest placed ancestor `lift` (child of root 0 or closest group) and move it clear!
          let lift = g;
          while ((m.parent[lift] as number) > 0) lift = m.parent[lift] as number;
          const rescued = clonePartial(ps);
          const dc = rescued.bbC1 + 2 - (rescued.c0[lift] as number);
          shiftSubtreeInPartial(rescued, lift, dc, 0);
          activePs = rescued;
          const ngc1 = rescued.c1[g] as number;
          const ngr0 = rescued.r0[g] as number;
          const ngr1 = rescued.r1[g] as number;
          const ngc0 = rescued.c0[g] as number;
          for (const [rc, rr] of [
            [ngc1 + 1, ngr0],
            [ngc0, ngr1 + 1],
            [ngc1 + 1, ngr1],
            [rescued.bbC1 + 2, ngr0],
          ] as const) {
            if (canPlaceBox(rescued, v, rc, rc, rr, rr)) {
              cands.push([rc, rr]);
              break;
            }
          }
        }

        // Prevent newly-opening multi-leaf groups from trapping themselves in a 1x1 dead-end pocket!
        let candList = cands;
        if (
          !gPlaced &&
          topNew !== v &&
          (meta.subLeaves[topNew] as Int32Array).length >= 2 &&
          cands.length > 1
        ) {
          const openCands = cands.filter(([c, r]) => {
            // Check if at least one adjacent cell (right, down, left, or up) is ALSO valid for expanding topNew!
            return (
              canPlaceBox(activePs, v, c, c + 1, r, r) ||
              canPlaceBox(activePs, v, c, c, r, r + 1) ||
              canPlaceBox(activePs, v, c - 1, c, r, r) ||
              canPlaceBox(activePs, v, c, c, r - 1, r)
            );
          });
          if (openCands.length > 0) candList = openCands;
        }

        // Score all candidate cells incrementally and keep top 4 expansions per beam parent!
        const baseSpanSum = sumGroupSpans(activePs);
        const scored: Array<{ c: number; r: number; deltaEdge: number; total: number }> = [];

        // Unit-level pull & opening-face preference from ALL already-placed predecessor units of `topNew`!
        let prefDir = 0;
        let prefAnchorC1 = activePs.bbC0;
        let prefAnchorR1 = activePs.bbR0;
        const unitNbrs: Array<{
          midC: number;
          midR: number;
          c0: number;
          c1: number;
          r0: number;
          r1: number;
          w: number;
          flowDir: number;
        }> = [];
        if (!gPlaced && topNewUid >= 0) {
          const adjList = meta.unitAdj.get(topParent)?.[topNewUid] ?? [];
          const topUnits = unitsOf[topParent] as SiblingUnit[];
          let bestW = -1;
          for (const nb of adjList) {
            const anchorHead = (topUnits[nb.to] as SiblingUnit).members[0] as number;
            if (!activePs.placed[anchorHead]) continue;
            const ac0 = activePs.c0[anchorHead] as number;
            const ac1 = activePs.c1[anchorHead] as number;
            const ar0 = activePs.r0[anchorHead] as number;
            const ar1 = activePs.r1[anchorHead] as number;
            unitNbrs.push({
              midC: (ac0 + ac1) * 0.5,
              midR: (ar0 + ar1) * 0.5,
              c0: ac0,
              c1: ac1,
              r0: ar0,
              r1: ar1,
              w: nb.weight,
              flowDir: nb.flowDir,
            });
            if (topDirs && nb.weight > bestW) {
              const d = topDirs[nb.to * topK + topNewUid] as number;
              if (d !== 0) {
                bestW = nb.weight;
                prefDir = d;
                prefAnchorC1 = ac1;
                prefAnchorR1 = ar1;
              }
            }
          }
        }

        for (let ci = 0; ci < candList.length; ci++) {
          const [c, r] = candList[ci] as readonly [number, number];
          let dEdge = 0;
          for (let i = 0; i < activeInc.length; i++) {
            const { ei, other } = activeInc[i] as { ei: number; other: number };
            dEdge += scoreEdge(activePs, ei, v, c, r, other).cost;
          }

          // Unit-level pull when opening a brand-new group (sees ALL edges of the group, not just v's!)
          if (unitNbrs.length > 0 && topNew !== v) {
            for (let ui = 0; ui < unitNbrs.length; ui++) {
              const nb = unitNbrs[ui] as (typeof unitNbrs)[number];
              dEdge += 0.25 * nb.w * (Math.abs(c - nb.midC) + Math.abs(r - nb.midR));
              if (nb.flowDir < 0 && r <= nb.r1 && (c < nb.c0 || (r < nb.r0 && c <= nb.c1))) {
                dEdge += 14.0 * Math.abs(nb.flowDir);
              } else if (nb.flowDir > 0 && nb.r0 <= r && (nb.c1 < c || (nb.r1 < r && nb.c0 <= c))) {
                dEdge += 14.0 * Math.abs(nb.flowDir);
              }
            }
          }

          // Future-zone directional pull hint (`opt.pull`)!
          if (gPlaced) {
            const curGc1 = activePs.c1[g] as number;
            const curGr1 = activePs.r1[g] as number;
            const nGc1 = Math.max(c, curGc1);
            const nGr1 = Math.max(r, curGr1);
            if (pR > 0) dEdge += 0.55 * pR * (nGc1 - c);
            if (pD > 0) dEdge += 0.55 * pD * (nGr1 - r);
          } else if (prefDir === 1) {
            if (c <= prefAnchorC1) dEdge += 4.0;
          } else if (prefDir === 2) {
            if (r <= prefAnchorR1) dEdge += 4.0;
          }

          const nBbC0 = Math.min(c, activePs.bbC0);
          const nBbC1 = Math.max(c, activePs.bbC1);
          const nBbR0 = Math.min(r, activePs.bbR0);
          const nBbR1 = Math.max(r, activePs.bbR1);
          let dSpan = 0;
          if (gPlaced) {
            const curGc0 = activePs.c0[g] as number;
            const curGc1 = activePs.c1[g] as number;
            const curGr0 = activePs.r0[g] as number;
            const curGr1 = activePs.r1[g] as number;
            dSpan =
              Math.max(curGc1, c) -
              Math.min(curGc0, c) -
              (curGc1 - curGc0) +
              (Math.max(curGr1, r) - Math.min(curGr0, r) - (curGr1 - curGr0));
          }
          const total =
            activePs.edgeCost + dEdge + shapeTerm(nBbC0, nBbC1, nBbR0, nBbR1, baseSpanSum + dSpan);
          scored.push({ c, r, deltaEdge: dEdge, total });
        }

        scored.sort((a, b) => a.total - b.total);
        const take = Math.min(4, scored.length);
        for (let ti = 0; ti < take; ti++) {
          const pick = scored[ti] as { c: number; r: number; deltaEdge: number; total: number };
          const child = clonePartial(activePs);
          putLeaf(child, v, pick.c, pick.r);
          // Commit segments of newly-completed edges
          for (let i = 0; i < activeInc.length; i++) {
            const { ei, other } = activeInc[i] as { ei: number; other: number };
            const res = scoreEdge(activePs, ei, v, pick.c, pick.r, other);
            const oc = boxCol(activePs, other);
            const or = boxRow(activePs, other);
            pushSeg(child, pick.c, pick.r, res.mx, res.my, v, other);
            pushSeg(child, res.mx, res.my, oc, or, v, other);
          }
          child.edgeCost = activePs.edgeCost + pick.deltaEdge;
          child.score = pick.total;
          nextBeam.push(child);
        }
      }
      beam = pruneBeam(nextBeam);
      continue;
    }

    if (step.kind === 'finishGroup') {
      const g = step.g;
      const pins = pinsOf[g] as number[];
      if (pins.length === 0) {
        for (const ps of beam) ps.finished[g] = 1;
        continue;
      }
      for (const p of pins) placedLeavesSoFar.push(p);
      for (const ps of beam) {
        const coreC0 = ps.placed[g] ? (ps.c0[g] as number) : ps.bbC1 + 1;
        const coreC1 = ps.placed[g] ? (ps.c1[g] as number) : coreC0;
        const coreR0 = ps.placed[g] ? (ps.r0[g] as number) : ps.bbR0;
        const coreR1 = ps.placed[g] ? (ps.r1[g] as number) : coreR0;
        const usedOnSide = new Map<number, Set<number>>();
        for (const p of pins) {
          const s = ps.side[p] as number;
          let set = usedOnSide.get(s);
          if (!set) {
            set = new Set<number>();
            usedOnSide.set(s, set);
          }
          // Preferred coordinate along face from already-placed neighbors
          const es = edgesOfBox[p] as Int32Array;
          let sum = 0;
          let cnt = 0;
          for (let i = 0; i < es.length; i++) {
            const e = m.edges[es[i] as number] as (typeof m.edges)[number];
            const other = e.u === p ? e.v : e.u;
            if (!ps.placed[other]) continue;
            sum += s < 2 ? (ps.row[other] as number) : (ps.col[other] as number);
            cnt++;
          }
          let coord =
            cnt > 0
              ? Math.round(sum / cnt)
              : s < 2
                ? Math.round((coreR0 + coreR1) * 0.5)
                : Math.round((coreC0 + coreC1) * 0.5);
          if (s < 2) coord = Math.max(coreR0, Math.min(coreR1, coord));
          else coord = Math.max(coreC0, Math.min(coreC1, coord));
          // Nudge if already occupied by another pin on the same side
          let d = 0;
          while (set.has(coord)) {
            d = d <= 0 ? -d + 1 : -d;
            coord += d;
          }
          set.add(coord);
          const pc = s === 0 ? coreC0 - 1 : s === 1 ? coreC1 + 1 : coord;
          const pr = s === 2 ? coreR0 - 1 : s === 3 ? coreR1 + 1 : coord;
          // Score newly-completed edges of p
          for (let i = 0; i < es.length; i++) {
            const ei = es[i] as number;
            const e = m.edges[ei] as (typeof m.edges)[number];
            const other = e.u === p ? e.v : e.u;
            if (!ps.placed[other]) continue;
            const res = scoreEdge(ps, ei, p, pc, pr, other);
            ps.edgeCost += res.cost;
            pushSeg(ps, pc, pr, res.mx, res.my, p, other);
            pushSeg(ps, res.mx, res.my, boxCol(ps, other), boxRow(ps, other), p, other);
          }
          putLeaf(ps, p, pc, pr);
        }
        ps.finished[g] = 1;
        ps.score = ps.edgeCost + shapeTerm(ps.bbC0, ps.bbC1, ps.bbR0, ps.bbR1, sumGroupSpans(ps));
      }
      continue;
    }

    if (step.kind === 'stampCopy') {
      const { follower, root, parent, stackedUnder } = step;
      const wl = wlByFollower.get(follower);
      if (!wl) continue;
      for (const [, fb] of wl.leafPairs) placedLeavesSoFar.push(fb);

      const stampInto = (ps: PartialGrid, fc0: number, fr0: number): void => {
        const rc0 = ps.c0[root] as number;
        const rr0 = ps.r0[root] as number;
        for (const [rb, fb] of wl.leafPairs) {
          const c = fc0 + ((ps.col[rb] as number) - rc0);
          const r = fr0 + ((ps.row[rb] as number) - rr0);
          ps.side[fb] = ps.side[rb] as number;
          const es = edgesOfBox[fb] as Int32Array;
          for (let i = 0; i < es.length; i++) {
            const ei = es[i] as number;
            const e = m.edges[ei] as (typeof m.edges)[number];
            const other = e.u === fb ? e.v : e.u;
            if (!ps.placed[other]) continue;
            const res = scoreEdge(ps, ei, fb, c, r, other);
            ps.edgeCost += res.cost;
            pushSeg(ps, c, r, res.mx, res.my, fb, other);
            pushSeg(ps, res.mx, res.my, boxCol(ps, other), boxRow(ps, other), fb, other);
          }
          putLeaf(ps, fb, c, r);
        }
        for (const [, fb] of wl.allPairs) ps.finished[fb] = 1;
        ps.finished[follower] = 1;
        ps.score = ps.edgeCost + shapeTerm(ps.bbC0, ps.bbC1, ps.bbR0, ps.bbR1, sumGroupSpans(ps));
      };

      if (stackedUnder >= 0) {
        // Direct vertical stacking right below `stackedUnder`!
        for (const ps of beam) {
          const fc0 = ps.c0[stackedUnder] as number;
          const fr0 = (ps.r1[stackedUnder] as number) + 1;
          stampInto(ps, fc0, fr0);
        }
      } else {
        // Standalone cross-hierarchy written follower: search best non-overlapping anchor `(fc0, fr0)`!
        const nextBeam: PartialGrid[] = [];
        for (const ps of beam) {
          const rw = (ps.c1[root] as number) - (ps.c0[root] as number);
          const rh = (ps.r1[root] as number) - (ps.r0[root] as number);
          const candSet = new Set<number>();
          const cands: Array<readonly [number, number]> = [];
          const addA = (c0: number, r0: number): void => {
            const key = (r0 + 1024) * 4096 + (c0 + 1024);
            if (candSet.has(key)) return;
            candSet.add(key);
            if (canPlaceBox(ps, follower, c0, c0 + rw, r0, r0 + rh)) cands.push([c0, r0]);
          };
          const sibs = kids[parent] as number[];
          for (const sb of sibs) {
            if (sb === follower || !ps.placed[sb]) continue;
            const [sc0, sc1, sr0, sr1] = effBounds(ps, sb);
            addA(sc1 + 1, sr0);
            addA(sc0, sr1 + 1);
            addA(sc0 - 1 - rw, sr0);
            addA(sc0, sr0 - 1 - rh);
          }
          addA(ps.bbC1 + 1, ps.bbR0);
          addA(ps.bbC0, ps.bbR1 + 1);
          if (cands.length === 0) {
            for (let d = 1; d <= 40 && cands.length === 0; d++) {
              addA(ps.bbC1 + d, ps.bbR0);
              addA(ps.bbC0, ps.bbR1 + d);
            }
          }
          const evals: PartialGrid[] = [];
          for (const [fc0, fr0] of cands.slice(0, 12)) {
            const child = clonePartial(ps);
            stampInto(child, fc0, fr0);
            evals.push(child);
          }
          evals.sort((a, b) => a.score - b.score);
          for (const e of evals.slice(0, 3)) nextBeam.push(e);
        }
        beam = pruneBeam(nextBeam);
      }
      continue;
    }

    if (step.kind === 'stampPile') {
      const { members, root, parent } = step;
      for (const mb of members) {
        const wl = wlByFollower.get(mb);
        if (wl) for (const [, fb] of wl.leafPairs) placedLeavesSoFar.push(fb);
      }
      const nextBeam: PartialGrid[] = [];
      for (const ps of beam) {
        const rw = (ps.c1[root] as number) - (ps.c0[root] as number);
        const rh = (ps.r1[root] as number) - (ps.r0[root] as number);
        const totalH = members.length * (rh + 1) - 1;
        const head = members[0] as number;
        const cands: Array<readonly [number, number]> = [];
        const candSet = new Set<number>();
        const addA = (c0: number, r0: number): void => {
          const key = (r0 + 1024) * 4096 + (c0 + 1024);
          if (candSet.has(key)) return;
          candSet.add(key);
          if (canPlaceBox(ps, head, c0, c0 + rw, r0, r0 + totalH)) cands.push([c0, r0]);
        };
        for (const sb of kids[parent] as number[]) {
          if (members.includes(sb) || !ps.placed[sb]) continue;
          const [sc0, sc1, sr0, sr1] = effBounds(ps, sb);
          addA(sc1 + 1, sr0);
          addA(sc0, sr1 + 1);
          addA(sc0 - 1 - rw, sr0);
          addA(sc0, sr0 - 1 - totalH);
        }
        addA(ps.bbC1 + 1, ps.bbR0);
        addA(ps.bbC0, ps.bbR1 + 1);
        if (cands.length === 0) {
          for (let d = 1; d <= 48 && cands.length === 0; d++) {
            addA(ps.bbC1 + d, ps.bbR0);
            addA(ps.bbC0, ps.bbR1 + d);
          }
        }
        const evals: PartialGrid[] = [];
        const rc0 = ps.c0[root] as number;
        const rr0 = ps.r0[root] as number;
        for (const [fc0, fr0] of cands.slice(0, 8)) {
          const child = clonePartial(ps);
          for (let mi = 0; mi < members.length; mi++) {
            const mb = members[mi] as number;
            const wl = wlByFollower.get(mb);
            if (!wl) continue;
            const mr0 = fr0 + mi * (rh + 1);
            for (const [rb, fb] of wl.leafPairs) {
              const c = fc0 + ((ps.col[rb] as number) - rc0);
              const r = mr0 + ((ps.row[rb] as number) - rr0);
              child.side[fb] = ps.side[rb] as number;
              putLeaf(child, fb, c, r);
            }
            for (const [, fb] of wl.allPairs) child.finished[fb] = 1;
            child.finished[mb] = 1;
          }
          child.score =
            child.edgeCost +
            shapeTerm(child.bbC0, child.bbC1, child.bbR0, child.bbR1, sumGroupSpans(child));
          evals.push(child);
        }
        evals.sort((a, b) => a.score - b.score);
        for (const e of evals.slice(0, 2)) nextBeam.push(e);
      }
      beam = pruneBeam(nextBeam);
    }
  }

  // 6. Convert top completed beam states to valid `GridState`s (preserving in-place stretched cells!)
  //    and pick the best by `CellJudge`!
  let judge = new CellJudge(meta);
  let bestSt: GridState | undefined;
  let bestSc: ReturnType<CellJudge['setBase']> | undefined;

  for (let bi = 0; bi < Math.min(4, beam.length); bi++) {
    const ps = beam[bi] as PartialGrid;
    const st = new GridState(meta);
    st.side.set(ps.side);
    let minC = 1 << 29;
    let minR = 1 << 29;
    for (let i = 0; i < meta.leaves.length; i++) {
      const l = meta.leaves[i] as number;
      if ((ps.col[l] as number) < minC) minC = ps.col[l] as number;
      if ((ps.row[l] as number) < minR) minR = ps.row[l] as number;
    }
    for (let i = 0; i < meta.leaves.length; i++) {
      const l = meta.leaves[i] as number;
      st.col[l] = (ps.col[l] as number) - minC;
      st.row[l] = (ps.row[l] as number) - minR;
    }
    st.recomputeSpans();
    if (meta.writtenLikes.length > 0) st.syncWrittenLike();
    // Only run full legalization if needed (preserves exact in-place stretched interiors!)
    if (st.validate() !== '') {
      for (let gi = 0; gi < meta.groupsDeep.length; gi++) {
        const gp = meta.groupsDeep[gi] as number;
        if (gp > 0 && inWrittenFollower[gp]) continue;
        if (!st.legalizeGroup(gp, -1, -1)) break;
        if (meta.writtenByRoot.has(gp)) st.syncWrittenLike();
      }
      if (meta.writtenLikes.length > 0) st.syncWrittenLike();
    }
    st.compressEmpty();
    if (st.validate() !== '') continue;
    // Post-grow `remake`: re-align each non-follower leaf group in place now that ALL neighbors stand!
    let sc = judge.setBase(st);
    const work = st.clone();
    for (const lg of meta.leafGroups) {
      const ck = meta.coreKids[lg] as number[];
      if (ck.length < 2) continue;
      const hasPins = (pinsOf[lg] as number[]).length > 0;
      const inLeader = meta.inWrittenLeader[lg] === 1;
      const lc0 = st.c0[lg] as number;
      const lc1 = st.c1[lg] as number;
      const lr0 = st.r0[lg] as number;
      const lr1 = st.r1[lg] as number;
      // Place lg's core nodes one by one aligned to their external & internal partners within lg's bbox!
      work.copyFrom(st);
      const placed = new Set<number>();
      const usedCell = new Set<number>();
      const order = [...ck].sort((a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number));
      let ok = true;
      for (const v of order) {
        const es = edgesOfBox[v] as Int32Array;
        let sumC = 0;
        let sumR = 0;
        let wSum = 0;
        for (let ei = 0; ei < es.length; ei++) {
          const e = m.edges[es[ei] as number] as (typeof m.edges)[number];
          const other = e.u === v ? e.v : e.u;
          if (m.parent[other] === lg && !placed.has(other)) continue;
          const oc = Math.round(((work.c0[other] as number) + (work.c1[other] as number)) * 0.5);
          const or = Math.round(((work.r0[other] as number) + (work.r1[other] as number)) * 0.5);
          const w = m.parent[other] === lg ? 1.0 : 2.2;
          sumC += w * oc;
          sumR += w * or;
          wSum += w;
        }
        const wantC = wSum > 0 ? sumC / wSum : (lc0 + lc1) * 0.5;
        const wantR = wSum > 0 ? sumR / wSum : (lr0 + lr1) * 0.5;
        let bestC = work.col[v] as number;
        let bestR = work.row[v] as number;
        let bestD = Number.POSITIVE_INFINITY;
        for (let r = lr0; r <= lr1; r++) {
          for (let c = lc0; c <= lc1; c++) {
            const key = r * 4096 + c;
            if (usedCell.has(key)) continue;
            let d = Math.abs(c - wantC) + Math.abs(r - wantR);
            // Enforce astray=0 against placed neighbors!
            for (let ei = 0; ei < es.length; ei++) {
              const e = m.edges[es[ei] as number] as (typeof m.edges)[number];
              if (e.kind !== 0) continue;
              const other = e.u === v ? e.v : e.u;
              if (m.parent[other] === lg && !placed.has(other)) continue;
              const oc = Math.round(
                ((work.c0[other] as number) + (work.c1[other] as number)) * 0.5,
              );
              const or = Math.round(
                ((work.r0[other] as number) + (work.r1[other] as number)) * 0.5,
              );
              if (e.u === other && e.v === v) {
                if (!(r > or) && (c < oc || (r < or && c <= oc))) d += 50;
              } else if (e.u === v && e.v === other) {
                if (!(or > r) && (oc < c || (or < r && oc <= c))) d += 50;
              }
            }
            if (d < bestD) {
              bestD = d;
              bestC = c;
              bestR = r;
            }
          }
        }
        if (!Number.isFinite(bestD)) {
          ok = false;
          break;
        }
        work.col[v] = bestC;
        work.row[v] = bestR;
        work.c0[v] = work.c1[v] = bestC;
        work.r0[v] = work.r1[v] = bestR;
        placed.add(v);
        usedCell.add(bestR * 4096 + bestC);
      }
      if (!ok) continue;
      work.recomputeSpans();
      if (hasPins) work.alignPins(lg);
      if (inLeader) work.syncWrittenLike();
      work.compressEmpty();
      if (work.validate() === '') {
        const wSc = judge.evalTrial(work);
        if (compareCellScore(wSc, sc) < 0) {
          judge = judge.commitTrial(work);
          st.copyFrom(work);
          sc = wSc;
        } else {
          judge.abortTrial(st);
        }
      }
    }
    if (!bestSc || compareCellScore(sc, bestSc) < 0) {
      bestSc = sc;
      bestSt = st;
    }
  }
  return bestSt;
}
