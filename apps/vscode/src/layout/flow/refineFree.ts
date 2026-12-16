/**
 * Post-search drawn-rail refinement for free-layout boxes (`refineFree`).
 *
 * The search judges arrangements on top-left-packed coordinates (`Engine.solve`) and straight-line
 * heuristics (`Engine.cost`), which can leave a free-layout box with a drawn flow rail obstructed
 * by a non-intermediate sibling, pinned out of alignment by a tight sibling constraint, or forced
 * backwards to the left. After the best whole-diagram candidate is chosen and drawn, this pass
 * inspects its bent/against-flow rails inside free-layout boxes (including `like` leaders via
 * `partsOf`), proposes targeted sequence-pair re-placements, ranks `finish()` candidates with a
 * read-only finished-coordinate score, and keeps a move only when the real drawn rails strictly
 * improve without breaking any `like` rule or worsening flow direction, port crowding, or fit.
 */
import type { DavDocument } from '../../model/types';
import type { Layout, Rect } from '../metrics';
import type { RailMeasure, RailsHandedOver } from '../routerHook';
import type { Engine } from './engine';
import { byRules, type Drawn, drawnBetter, type FlowLayoutStats } from './judge';
import type { Edge, Model } from './model';
import { ABOVE, BELOW, CY, type FlowParams, LEFT, NH, NW, RIGHT } from './params';

/** Context needed to restore and re-solve the winning candidate's piece-0 engine state. */
export interface RefineContext {
  eng: Engine;
  restore: () => void;
  usePeers: number;
  useShared: number;
  /** How often the other pieces break the rules that come before the lines (`byRules`). */
  parts: { unstacked: number; astray: number };
  whole: (main: Layout) => Layout;
  noted: () => FlowLayoutStats;
  makeRepair: (main: Layout, snap: (() => void) | undefined) => (() => Layout) | undefined;
}

export interface RefineResult {
  layout: Layout;
  drawn: Drawn;
  stats: FlowLayoutStats;
  repair: (() => Layout) | undefined;
  rounds: number;
  tried: number;
  drawnCount: number;
  taken: number;
}

const MAX_REPLACES_PER_ROUND = 3;
const MAX_FINISH_PER_ROUND = 64;
const MAX_DRAW_PER_ROUND = 2;

/** Returns whether piece 0 (currently active on `eng`) has an arranged free-layout box with >= 2 connected children. */
export function hasFreeInPiece(eng: Engine): boolean {
  const m = eng.m;
  for (const g of eng.boxesOf(0)) {
    if (!m.isGroup[g] || !eng.arranges(g) || eng.layered[g]) continue;
    let connected = 0;
    for (const k of eng.P[g] as number[]) {
      if (m.connected[k] && ++connected >= 2) return true;
    }
  }
  return false;
}

/**
 * Rectangles for every active box in `layout`, including empty phantom slots kept inside `like`
 * leaders (reconstructed by translating the counterpart's rectangle from its follower frame).
 */
function allRects(model: Model, layout: Layout): Map<number, Rect> {
  const rects = new Map<number, Rect>();
  for (let b = 1; b < model.n; b++) {
    const id = model.ids[b] as string;
    const r = model.isGroup[b] ? layout.groups[id] : layout.nodes[id];
    if (r) rects.set(b, r);
  }
  for (let grew = true; grew; ) {
    grew = false;
    for (const tp of model.twinPairs) {
      const fa = rects.get(tp.a);
      const fb = rects.get(tp.b);
      if (!fa || !fb) continue;
      const walk = (ga: number, gb: number): void => {
        const entry = (model.followers.get(ga) ?? []).find((f) => f.target === gb);
        if (!entry) return;
        for (const ka of model.kids[ga] as number[]) {
          const kb = entry.map.get(ka);
          if (kb === undefined) continue;
          const ra = rects.get(ka);
          const rb = rects.get(kb);
          if (ra && !rb && model.phantom[kb]) {
            rects.set(kb, { ...ra, x: ra.x + fb.x - fa.x, y: ra.y + fb.y - fa.y });
            grew = true;
          } else if (rb && !ra && model.phantom[ka]) {
            rects.set(ka, { ...rb, x: rb.x + fa.x - fb.x, y: rb.y + fa.y - fb.y });
            grew = true;
          }
          if (model.isGroup[ka]) walk(ka, kb);
        }
      };
      walk(tp.a, tp.b);
    }
  }
  return rects;
}

/** Whether sibling `w` lies on a directed flow path from `a` to `b` inside `lca` (`a ->* w ->* b`). */
function isIntermediate(model: Model, lca: number, a: number, w: number, b: number): boolean {
  const adj = new Map<number, number[]>();
  for (const e of model.edges) {
    if (e.kind !== 0 || e.lca !== lca || e.cu === e.cv) continue;
    let list = adj.get(e.cu);
    if (!list) {
      list = [];
      adj.set(e.cu, list);
    }
    list.push(e.cv);
  }
  const reaches = (src: number, dst: number): boolean => {
    const seen = new Set<number>([src]);
    const st = [src];
    while (st.length > 0) {
      const cur = st.pop() as number;
      for (const nxt of adj.get(cur) ?? []) {
        if (nxt === dst) return true;
        if (!seen.has(nxt)) {
          seen.add(nxt);
          st.push(nxt);
        }
      }
    }
    return false;
  };
  return reaches(a, w) && reaches(w, b);
}

/**
 * What a finished picture asks of its reader, estimated on straight lines between its stations: it
 * only ranks the pictures whose lines are then drawn, which decide. Never mutates `Engine` search
 * caches.
 */
export function estimate(eng: Engine, layout: Layout): number {
  const model = eng.m;
  const rects = allRects(model, layout);
  const prm = eng.prm;
  const px = NW + prm.gapFlowX;
  const py = NH + prm.gapFlowY;
  let score = 0;
  const segs: Array<[number, number, number, number, number, number]> = [];
  for (let ei = 0; ei < model.edges.length; ei++) {
    const e = model.edges[ei] as Edge;
    if (!eng.has(e.u) || !eng.has(e.v)) continue;
    const ru = rects.get(e.u);
    const rv = rects.get(e.v);
    if (!ru || !rv) continue;
    const uG = model.isGroup[e.u] !== 0;
    const vG = model.isGroup[e.v] !== 0;
    const ux = uG ? ru.x + ru.width / 2 : ru.x + NW / 2;
    const uy = uG ? ru.y + ru.height / 2 : ru.y + CY;
    const vx = vG ? rv.x + rv.width / 2 : rv.x + NW / 2;
    const vy = vG ? rv.y + rv.height / 2 : rv.y + CY;
    const dx = vx - ux;
    const dy = vy - uy;
    score += e.w * (Math.abs(dx) / px + (prm.mu * Math.abs(dy)) / py);
    if (uG || vG || e.cu === e.lca || e.cv === e.lca) continue;
    segs.push([ux, uy, vx, vy, e.u, e.v]);
    const r = eng.rel(e.cu, e.cv);
    if (e.kind !== 1 && !(prm.useShared > 0 && eng.sharedLine[ei] === prm.useShared))
      score += eng.directionCost(ei, dx, dy, r);
    if (e.kind === 0) {
      // Small alignment kink on an otherwise straight horizontal or vertical flow step.
      if (r === LEFT && Math.abs(dy) > 1 && Math.abs(dy) < NH) score += 2.5;
      if (r === ABOVE && Math.abs(dx) > 1 && Math.abs(dx) < NW) score += 2.5;
      // Straight corridor obstruction by a non-endpoint sibling inside a free-layout LCA.
      const lca = e.lca;
      if (!eng.layered[lca]) {
        const xLo = Math.min(ux, vx);
        const xHi = Math.max(ux, vx);
        const yLo = Math.min(uy, vy);
        const yHi = Math.max(uy, vy);
        for (const w of model.kids[lca] as number[]) {
          if (w === e.cu || w === e.cv || model.phantom[w] || model.mounted[w]) continue;
          const rw = rects.get(w);
          if (!rw) continue;
          if (
            Math.abs(uy - vy) <= NH / 2 &&
            rw.x + rw.width > xLo &&
            rw.x < xHi &&
            rw.y < yHi + 8 &&
            rw.y + rw.height > yLo - 8
          ) {
            score += 4;
          }
          if (
            Math.abs(ux - vx) <= NW / 2 &&
            rw.y + rw.height > yLo &&
            rw.y < yHi &&
            rw.x < xHi + 8 &&
            rw.x + rw.width > xLo - 8
          ) {
            score += 4;
          }
        }
      }
    }
  }
  for (let i = 0; i < segs.length; i++) {
    const [ax, ay, bx, by, au, av] = segs[i] as [number, number, number, number, number, number];
    const abx = bx - ax;
    const aby = by - ay;
    for (let j = i + 1; j < segs.length; j++) {
      const [cx, cy, dx2, dy2, bu, bv] = segs[j] as [
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      if (au === bu || au === bv || av === bu || av === bv) continue;
      const d1 = abx * (cy - ay) - aby * (cx - ax);
      const d2 = abx * (dy2 - ay) - aby * (dx2 - ax);
      if (d1 * d2 >= 0) continue;
      const cdx = dx2 - cx;
      const cdy = dy2 - cy;
      const d3 = cdx * (ay - cy) - cdy * (ax - cx);
      const d4 = cdx * (by - cy) - cdy * (bx - cx);
      if (d3 * d4 < 0) score += 1.5;
    }
  }
  return score;
}

/** Deterministic visual tie-break key independent of declaration order. */
function visualKey(
  g: number,
  mover: number,
  rects: Map<number, Rect>,
  a: number,
  b: number,
  other = -1,
): number[] {
  const rg = rects.get(g);
  const rm = rects.get(mover);
  const ro = other >= 0 ? rects.get(other) : undefined;
  return [rg?.y ?? 0, rg?.x ?? 0, rm?.y ?? 0, rm?.x ?? 0, ro?.y ?? 0, ro?.x ?? 0, a, b];
}

function cmpTuple(a: readonly number[], b: readonly number[]): number {
  const len = Math.min(a.length, b.length);
  for (let k = 0; k < len; k++) {
    const d = (a[k] as number) - (b[k] as number);
    if (d !== 0) return d;
  }
  return a.length - b.length;
}

/**
 * Refines free-layout boxes of the winning arrangement using its real drawn flow rails.
 * Returns `undefined` when no candidate improves the drawn rails.
 */
export function refineFree(
  ctx: RefineContext,
  initialLayout: Layout,
  initialDrawn: Drawn,
  initialStats: FlowLayoutStats,
  prm: FlowParams,
  doc: DavDocument,
  flow: ReadonlyArray<readonly [string, string]>,
  draw: (
    doc: DavDocument,
    layout: Layout,
    flow: ReadonlyArray<readonly [string, string]>,
  ) => RailMeasure,
  over: (layout: Layout) => number,
  /**
   * Hands pictures to other threads to draw, where there are any (`RailsElsewhere`, with `doc` and
   * `flow`): the second picture of a round is drawn there while the first is drawn here.
   */
  elsewhere?: (layouts: ReadonlyArray<Layout | undefined>) => RailsHandedOver | undefined,
): RefineResult | undefined {
  const { eng } = ctx;
  const model = eng.m;
  const maxRounds = prm.refineFree;
  if (maxRounds <= 0) return undefined;

  // Map `[from, to]` -> flow Edge in model for O(1) lookup of `bentFlow` entries.
  const edgeByPair = new Map<string, Edge>();
  for (const e of model.edges) {
    if (e.kind !== 0) continue;
    edgeByPair.set(`${model.ids[e.u] as string}\u0000${model.ids[e.v] as string}`, e);
  }

  eng.usePiece(0);
  ctx.restore();
  eng.prm.usePeers = ctx.usePeers;
  eng.prm.useShared = ctx.useShared;
  eng.setMembers(eng.boxesOf(0));

  let curLayout = initialLayout;
  let curMain: Layout | undefined;
  let curDrawn = initialDrawn;
  let curRules = initialStats;
  let rounds = 0;
  let tried = 0;
  let drawnCount = 0;
  let taken = 0;

  try {
    const leadsOf = new Map<number, { root: number; back: Map<number, number> }>();
    const toLeader = (lca: number): { root: number; back: Map<number, number> | null } => {
      if (eng.arranges(lca)) return { root: lca, back: null };
      let lead = leadsOf.get(lca);
      if (!lead) {
        const { root, parts } = eng.partsOf(lca);
        lead = { root, back: new Map([...parts].map(([r, x]) => [x, r])) };
        leadsOf.set(lca, lead);
      }
      return lead;
    };

    for (let round = 0; round < maxRounds; round++) {
      const bentRaw = curDrawn.lines.bentFlow;
      if (!bentRaw || bentRaw.length === 0) break;
      rounds++;

      const rects = allRects(model, curLayout);
      const bent: Array<{ e: Edge; bends: number; ag: number; key: number[] }> = [];
      for (const [fromId, toId, bends, ag] of bentRaw) {
        const e = edgeByPair.get(`${fromId}\u0000${toId}`);
        if (!e || model.isGroup[e.u] || model.isGroup[e.v]) continue;
        if (!eng.has(e.u) || !eng.has(e.v) || eng.layered[e.lca]) continue;
        const ru = rects.get(e.u);
        const rv = rects.get(e.v);
        if (!ru || !rv) continue;
        bent.push({
          e,
          bends,
          ag,
          key: [-(bends * 1000 + Math.round(ag)), ru.y, ru.x, rv.y, rv.x],
        });
      }
      if (bent.length === 0) break;
      bent.sort((a, b) => cmpTuple(a.key, b.key));

      interface Proposal {
        apply: () => void;
        order: number[];
        key: number[];
      }
      const proposals: Proposal[] = [];
      const seenProp = new Set<string>();
      const addProp = (id: string, order: number[], key: number[], apply: () => void): void => {
        if (seenProp.has(id)) return;
        seenProp.add(id);
        proposals.push({ apply, order, key });
      };

      let replacesUsed = 0;
      const replacedMovers = new Set<number>();
      const addReplaces = (g: number, moverG: number, edgeOrder: readonly number[]): void => {
        if (!model.connected[moverG]) return;
        const P0 = eng.P[g] as number[];
        const M0 = eng.M[g] as number[];
        const oi = P0.indexOf(moverG);
        const oj = M0.indexOf(moverG);
        if (oi < 0 || oj < 0) return;
        const mKey = g * model.n + moverG;
        if (replacedMovers.has(mKey) || replacesUsed >= MAX_REPLACES_PER_ROUND) return;
        replacedMovers.add(mKey);
        replacesUsed++;
        const pWithout = P0.filter((k) => k !== moverG);
        const mWithout = M0.filter((k) => k !== moverG);
        const full = pWithout.length < prm.fullSearchKids;
        const ci = eng.candidates(g, moverG, pWithout, full);
        const cj = eng.candidates(g, moverG, mWithout, full);
        for (const i of ci) {
          for (const j of cj) {
            if (i === oi && j === oj) continue;
            const vKey = visualKey(g, moverG, rects, i, j);
            addProp(`rep:${g}:${moverG}:${i}:${j}`, [...edgeOrder, 1, ...vKey], vKey, () => {
              const P = eng.P[g] as number[];
              const M = eng.M[g] as number[];
              P.splice(P.indexOf(moverG), 1);
              M.splice(M.indexOf(moverG), 1);
              P.splice(i, 0, moverG);
              M.splice(j, 0, moverG);
              eng.reindex(g);
            });
          }
        }
      };

      for (const { e, bends, key: edgeOrder } of bent) {
        const lca = e.lca;
        const { root: g, back } = toLeader(lca);
        if (eng.layered[g]) continue;
        const mapToG = (x: number): number => (back ? (back.get(x) ?? -1) : x);
        const cuG = mapToG(e.cu);
        const cvG = mapToG(e.cv);
        if (cuG < 0 || cvG < 0 || cuG === cvG) continue;

        const ru = rects.get(e.u) as Rect;
        const rv = rects.get(e.v) as Rect;
        const ux = ru.x + NW / 2;
        const uy = ru.y + CY;
        const vx = rv.x + NW / 2;
        const vy = rv.y + CY;
        const xLo = Math.min(ux, vx);
        const xHi = Math.max(ux, vx);
        const yLo = Math.min(uy, vy);
        const yHi = Math.max(uy, vy);

        // 1. Corridor obstruction: a non-intermediate sibling stands in the straight H/V corridor.
        // Sort obstructing siblings visually so replacement caps stay declaration-order independent.
        if (bends >= 2) {
          const blockers: Array<{ wG: number; y: number; x: number }> = [];
          for (const w of model.kids[lca] as number[]) {
            if (w === e.cu || w === e.cv || model.phantom[w] || model.mounted[w]) continue;
            const rw = rects.get(w);
            if (!rw) continue;
            const hBlock =
              Math.abs(uy - vy) <= NH / 2 &&
              rw.x + rw.width > xLo &&
              rw.x < xHi &&
              rw.y < yHi + 8 &&
              rw.y + rw.height > yLo - 8;
            const vBlock =
              Math.abs(ux - vx) <= NW / 2 &&
              rw.y + rw.height > yLo &&
              rw.y < yHi &&
              rw.x < xHi + 8 &&
              rw.x + rw.width > xLo - 8;
            if (!hBlock && !vBlock) continue;
            if (isIntermediate(model, lca, e.cu, w, e.cv)) continue;
            const wG = mapToG(w);
            if (wG >= 0 && model.connected[wG]) blockers.push({ wG, y: rw.y, x: rw.x });
          }
          blockers.sort((a, b) => a.y - b.y || a.x - b.x);
          for (const b of blockers) addReplaces(g, b.wG, edgeOrder);
        }

        // 2. Backwards flow edge: relocate the smaller endpoint inside `g`.
        if (vx < ux - 8) {
          const moverG = eng.nodesIn(cuG) <= eng.nodesIn(cvG) ? cuG : cvG;
          addReplaces(g, moverG, edgeOrder);
        }

        // 3. Tight alignment pin: release a sibling tightly pinning `cuG` or `cvG` off alignment.
        const relUV = eng.rel(cuG, cvG);
        const maxTightGap = Math.max(prm.gapLinked, prm.gapFlowY) + 2;
        const tryRelease = (pinnedG: number, dir: 'up' | 'down' | 'left' | 'right'): void => {
          if (!model.connected[pinnedG]) return;
          const rPinned = rects.get(pinnedG);
          if (!rPinned) return;
          const pLoop = model.loop[pinnedG] as number;
          for (const wG of eng.P[g] as number[]) {
            if (wG === pinnedG || !model.connected[wG]) continue;
            const rw = rects.get(wG);
            if (!rw) continue;
            const r = eng.rel(wG, pinnedG);
            const wLoop = model.loop[wG] as number;
            const tight =
              (dir === 'up' &&
                r === ABOVE &&
                rPinned.y - (rw.y + rw.height) <= maxTightGap + pLoop) ||
              (dir === 'down' &&
                r === BELOW &&
                rw.y - (rPinned.y + rPinned.height) <= maxTightGap + wLoop) ||
              (dir === 'left' && r === LEFT && rPinned.x - (rw.x + rw.width) <= maxTightGap) ||
              (dir === 'right' && r === RIGHT && rw.x - (rPinned.x + rPinned.width) <= maxTightGap);
            if (!tight) continue;
            if (dir === 'up' || dir === 'down') {
              const kM = visualKey(g, wG, rects, 0, 0, pinnedG);
              addProp(`pinM:${g}:${wG}:${pinnedG}:${dir}`, [...edgeOrder, 0, ...kM], kM, () => {
                const M = eng.M[g] as number[];
                M.splice(M.indexOf(wG), 1);
                const idx = M.indexOf(pinnedG);
                M.splice(dir === 'up' ? idx : idx + 1, 0, wG);
                eng.reindex(g);
              });
              const kP = visualKey(g, wG, rects, 0, 1, pinnedG);
              addProp(`pinP:${g}:${wG}:${pinnedG}:${dir}`, [...edgeOrder, 0, ...kP], kP, () => {
                const P = eng.P[g] as number[];
                P.splice(P.indexOf(wG), 1);
                const idx = P.indexOf(pinnedG);
                P.splice(dir === 'up' ? idx + 1 : idx, 0, wG);
                eng.reindex(g);
              });
            } else {
              const kM = visualKey(g, wG, rects, 1, 0, pinnedG);
              addProp(`pinHM:${g}:${wG}:${pinnedG}:${dir}`, [...edgeOrder, 0, ...kM], kM, () => {
                const M = eng.M[g] as number[];
                M.splice(M.indexOf(wG), 1);
                const idx = M.indexOf(pinnedG);
                M.splice(dir === 'left' ? idx + 1 : idx, 0, wG);
                eng.reindex(g);
              });
              const kP = visualKey(g, wG, rects, 1, 1, pinnedG);
              addProp(`pinHP:${g}:${wG}:${pinnedG}:${dir}`, [...edgeOrder, 0, ...kP], kP, () => {
                const P = eng.P[g] as number[];
                P.splice(P.indexOf(wG), 1);
                const idx = P.indexOf(pinnedG);
                P.splice(dir === 'left' ? idx + 1 : idx, 0, wG);
                eng.reindex(g);
              });
            }
          }
        };

        if (relUV === LEFT && Math.abs(vy - uy) > 1 && Math.abs(vy - uy) <= NH) {
          if (vy < uy) {
            tryRelease(cuG, 'up');
            tryRelease(cvG, 'down');
          } else {
            tryRelease(cuG, 'down');
            tryRelease(cvG, 'up');
          }
        } else if (relUV === ABOVE && Math.abs(vx - ux) > 1 && Math.abs(vx - ux) <= NW) {
          if (vx < ux) {
            tryRelease(cuG, 'left');
            tryRelease(cvG, 'right');
          } else {
            tryRelease(cuG, 'right');
            tryRelease(cvG, 'left');
          }
        }
      }

      if (proposals.length === 0) break;
      proposals.sort((a, b) => cmpTuple(a.order, b.order));

      const snap = eng.keep();
      const baseScore = estimate(eng, curLayout);
      const seenLayout = new Set<string>([JSON.stringify(curLayout)]);
      interface Candidate {
        main: Layout;
        wholeLayout: Layout;
        rules: FlowLayoutStats;
        ov: number;
        score: number;
        key: number[];
        keep: () => void;
      }
      const cands: Candidate[] = [];
      let finThisRound = 0;

      for (const p of proposals) {
        if (finThisRound >= MAX_FINISH_PER_ROUND) break;
        p.apply();
        if (eng.unstacked() + ctx.parts.unstacked <= (curRules.unstacked ?? 0)) {
          finThisRound++;
          tried++;
          const main = eng.finish();
          const rules: FlowLayoutStats = {
            unstacked: eng.unstacked() + eng.misdrawn + ctx.parts.unstacked,
            astray: eng.astray + ctx.parts.astray,
          };
          if (byRules(rules, curRules) <= 0) {
            const wholeLayout = ctx.whole(main);
            const ov = over(wholeLayout);
            if (ov <= curDrawn.over * 1.05) {
              const text = JSON.stringify(wholeLayout);
              if (!seenLayout.has(text)) {
                seenLayout.add(text);
                const score = estimate(eng, wholeLayout);
                if (score < baseScore - 0.1) {
                  cands.push({
                    main,
                    wholeLayout,
                    rules,
                    ov,
                    score,
                    key: p.key,
                    keep: eng.keep(),
                  });
                }
              }
            }
          }
        }
        snap();
      }

      if (cands.length === 0) break;
      cands.sort(
        (a, b) =>
          (Math.abs(a.score - b.score) > 1e-6 ? a.score - b.score : 0) ||
          (Math.abs(a.ov - b.ov) > 1e-6 ? a.ov - b.ov : 0) ||
          cmpTuple(a.key, b.key),
      );

      let winner: (Candidate & { drawn: Drawn }) | undefined;
      const toDraw = cands.slice(0, MAX_DRAW_PER_ROUND);
      // Where other threads can draw, the second picture is drawn there while this one draws the
      // first: a picture's lines are the same wherever they are drawn (`computeFlowLayout`).
      const handed =
        toDraw.length > 1
          ? elsewhere?.(toDraw.map((c, i) => (i === 0 ? undefined : c.wholeLayout)))
          : undefined;
      try {
        for (const [i, c] of toDraw.entries()) {
          drawnCount++;
          const lines = handed?.take(i) ?? draw(doc, c.wholeLayout, flow);
          const d: Drawn = { lines, over: c.ov };
          const strictBetter =
            drawnBetter(d, curDrawn, prm.bendFor, prm.unseen) &&
            (lines.flowAgainst ?? 0) <= (curDrawn.lines.flowAgainst ?? 0) * 1.01 + 1 &&
            (lines.crowdedEnds ?? 0) <= (curDrawn.lines.crowdedEnds ?? 0) &&
            (lines.crossings < curDrawn.lines.crossings ||
              lines.railBends < curDrawn.lines.railBends);
          if (!strictBetter) continue;
          if (!winner || drawnBetter(d, winner.drawn, prm.bendFor, prm.unseen)) {
            winner = { ...c, drawn: d };
          }
        }
      } finally {
        handed?.done();
      }

      if (!winner) break;
      winner.keep();
      eng.setMembers(eng.boxesOf(0));
      curMain = winner.main;
      curLayout = winner.wholeLayout;
      curDrawn = winner.drawn;
      curRules = winner.rules;
      taken++;
    }

    if (taken === 0 || !curMain) {
      ctx.restore();
      return undefined;
    }

    const finalSnap = eng.hasPinDefect(curMain) ? eng.keep() : undefined;
    return {
      layout: curLayout,
      drawn: curDrawn,
      stats: ctx.noted(),
      repair: ctx.makeRepair(curMain, finalSnap),
      rounds,
      tried,
      drawnCount,
      taken,
    };
  } finally {
    eng.prm.usePeers = 0;
    eng.prm.useShared = 0;
  }
}
