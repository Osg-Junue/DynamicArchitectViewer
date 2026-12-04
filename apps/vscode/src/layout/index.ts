import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import { topLevelGroups } from '../model/zones';
import { applyBorderMounts } from './borderMount';
import { optimizeExternalBoundaryGroups, reshapeSharedFoundations } from './boundaryOptimize';
import { computeColumnLayout, computeSingleGroupLayout } from './columns';
import { alignExternalActors, polishBoundaryAlignment } from './externalActorAlign';
import { analyzeFlow, findDirectedPath, flowPairKey } from './flow';
import { computeFlowLayout } from './flow2d';
import { alignLeafExternalPeers, flattenOrphanRowLeafGroups } from './leafPeerAlign';
import {
  enforceLikeGroups,
  hasLikeGroups,
  likeMemberGroups,
  likeReshapePolicy,
} from './likeGroups';
import type { Layout } from './metrics';
import {
  buildRecursiveZoneBlock,
  computeSingleTopRecursiveLayout,
  hasRecursiveNesting,
} from './nestedZone';
import { type BackEdge, computeRanks } from './ranks';
import { selectBudgetedLayout } from './renderChoose';
import {
  getRailEvaluator,
  getSelectionLogRecorder,
  type RailEvaluator,
  type RailMeasure,
} from './routerHook';
import { arrangePairedSharedBridges } from './sharedBridgeArrange';
import { straightenNodes } from './straightenNodes';
import {
  alignNestedTwins,
  alignSiblingTwins,
  compactTwinSurroundings,
  createFastRailEvaluator,
  hasUnresolvedUnequalSubsetTwin,
  layoutGeoKey,
  runWithUnequalTwinTemplate,
  selectBestUnequalTwinCandidate,
  uniformizeTwinInternals,
} from './twinAlign';
import {
  buildSingleZoneBlock,
  computeFlipMetadata,
  connectedSubdoc,
  intraZoneFlow,
  runWithLayoutBlockMemo,
} from './zoneBlocks';
import {
  applyZonePlacement,
  hasZonesToPlace,
  linksBetweenZones,
  ownersOf,
  searchZonePlacement,
  structureKey,
  withoutLabels,
  type ZonePlacement,
} from './zoned';

export { countCrossings } from './links';
export {
  type Layout,
  NODE_SIZE,
  type Rect,
  rectContains,
  rectOverlaps,
  STATION_SIZE,
  stationRect,
  WINDOW_SIZE,
} from './metrics';
export type { BackEdge } from './ranks';
export {
  type ContainerSelectionLog,
  getRailEvaluator,
  getSelectionLogRecorder,
  type RailEvaluator,
  type RailMeasure,
  registerRailEvaluator,
  type SelectionLogRecorder,
  setSelectionLogRecorder,
} from './routerHook';
export type { ZonePlacement } from './zoned';

let selectedLayoutCache: { key: string; evaluator: RailEvaluator; layout: Layout } | undefined;

function layoutCacheKey(doc: DavDocument): string {
  return JSON.stringify([
    structureKey(doc),
    doc.nodes.map((n) => [n.id, n.label, n.icon, n.sub ?? '']),
    doc.groups.map((g) => [g.id, g.label, g.icon ?? '', g.like ?? '']),
    doc.steps.map((s) => [
      s.animations.map((a) => [a.from, a.to, a.style, a.direction]),
      s.statics.map((st) => [st.from, st.to, st.style, st.direction, st.label ?? '']),
    ]),
  ]);
}

/**
 * Computes automatic positions and sizes for every node and group.
 *
 * - Diagrams with `<= 1` top-level group use rank-based column layout (`computeSingleGroupLayout`)
 *   with disconnected components and isolated `deg === 0` blocks partitioned below so isolated
 *   additions cause 0.0-unit drift.
 * - Diagrams with `>= 2` top-level groups place zones via the unified deterministic macro
 *   stage+band skeleton (`searchZonePlacement` -> `applyZonePlacement`), then straighten nodes.
 * - On multi-group diagrams when a scene rail evaluator is registered, runs the time-budgeted
 *   Pareto no-regression container selector (`selectBudgetedLayout`) over real overview rails.
 */
export function computeLayout(doc: DavDocument): Layout {
  // The placement written from zero (`flow2d.ts`) lays every diagram out. The placement of
  // before, described above, is kept for comparison only: `globalThis.__davEngine = 'now'`, or
  // `DAV_ENGINE=now` in a test run.
  const trial = globalThis as { __davEngine?: string; __davFlowParams?: object };
  const before =
    trial.__davEngine === 'now' ||
    (trial.__davEngine !== 'zero' &&
      typeof process !== 'undefined' &&
      process.env?.DAV_ENGINE === 'now');
  if (!before) {
    const key = layoutKey(doc);
    if (known?.key !== key) known = { key, layout: planLayout(doc) };
    return known.layout;
  }
  const evaluator = getRailEvaluator();
  const recording = getSelectionLogRecorder() !== undefined;
  const cacheKey = evaluator && doc.groups.length > 1 ? layoutCacheKey(doc) : undefined;
  if (
    !recording &&
    cacheKey !== undefined &&
    selectedLayoutCache?.key === cacheKey &&
    selectedLayoutCache.evaluator === evaluator
  ) {
    return selectedLayoutCache.layout;
  }

  const routeMemo = new Map<string, RailMeasure>();
  const memoEval: RailEvaluator | undefined = evaluator
    ? (d, layout) => {
        if (d !== doc) return evaluator(d, layout);
        const key = layoutGeoKey(layout);
        const hit = routeMemo.get(key);
        if (hit) return hit;
        const m = evaluator(d, layout);
        routeMemo.set(key, m);
        return m;
      }
    : undefined;

  const buildBase = (
    bypassZonePlanCache: boolean,
  ): { placed: Layout; straightened: Layout; headFinal: Layout } => {
    if (!hasZonesToPlace(doc)) {
      let capturedPlaced: Layout | undefined;
      const base = computeSingleGroupLayout(doc, (subDoc) => {
        const raw = hasRecursiveNesting(subDoc)
          ? computeSingleTopRecursiveLayout(subDoc, computeColumnLayout)
          : computeColumnLayout(subDoc);
        const aligned = alignLeafExternalPeers(subDoc, raw);
        capturedPlaced ??= aligned;
        return aligned;
      });
      return {
        placed: capturedPlaced ?? base,
        straightened: base,
        headFinal: alignSiblingTwins(doc, applyBorderMounts(doc, base)),
      };
    }
    const rawPlaced = runWithLayoutBlockMemo(doc, () => {
      const placement = bypassZonePlanCache
        ? searchZones(withoutLabels(doc), buildRecursiveZoneBlock)
        : zonePlacementOf(doc, buildRecursiveZoneBlock);
      return placement
        ? applyZonePlacement(doc, placement, computeColumnLayout, buildRecursiveZoneBlock)
        : computeColumnLayout(doc);
    });
    const placed = alignLeafExternalPeers(doc, rawPlaced);
    const straightened = straightenNodes(doc, placed);
    const headFinal = alignSiblingTwins(doc, applyBorderMounts(doc, straightened));
    return { placed, straightened, headFinal };
  };

  const b1 = buildBase(false);
  let chosen: Layout;
  if (!memoEval || doc.groups.length <= 1) {
    chosen = alignExternalActors(doc, alignSiblingTwins(doc, b1.headFinal, true));
  } else {
    const finish = (candDoc: DavDocument, candBase: Layout): Layout =>
      alignSiblingTwins(candDoc, applyBorderMounts(candDoc, straightenNodes(candDoc, candBase)));
    const runPost = (start: Layout, ev: RailEvaluator, fastSelect: boolean): Layout =>
      alignExternalActors(
        doc,
        flattenOrphanRowLeafGroups(
          doc,
          compactTwinSurroundings(
            doc,
            alignNestedTwins(doc, uniformizeTwinInternals(doc, start, ev), ev, fastSelect),
            ev,
          ),
          ev,
        ),
      );
    const postAlign = alignSiblingTwins(
      doc,
      selectBudgetedLayout(doc, b1.placed, b1.straightened, b1.headFinal, finish, memoEval),
      true,
    );

    if (hasUnresolvedUnequalSubsetTwin(doc, postAlign)) {
      const fastEval = createFastRailEvaluator(doc);
      const [candTplDirect, candTplSelected] = runWithUnequalTwinTemplate(() => {
        const b2 = buildBase(true);
        const direct = alignExternalActors(
          doc,
          flattenOrphanRowLeafGroups(
            doc,
            compactTwinSurroundings(
              doc,
              alignNestedTwins(doc, b2.headFinal, fastEval, true),
              fastEval,
            ),
            fastEval,
          ),
        );
        const post2 = alignSiblingTwins(
          doc,
          selectBudgetedLayout(doc, b2.placed, b2.straightened, b2.headFinal, finish, fastEval),
          true,
        );
        const selected = runPost(post2, fastEval, true);
        return [direct, selected] as const;
      });
      const candP1 = runPost(postAlign, fastEval, false);
      const base = alignExternalActors(doc, postAlign);
      chosen = selectBestUnequalTwinCandidate(
        doc,
        base,
        [candTplDirect, candTplSelected, candP1],
        memoEval,
        fastEval,
      );
    } else {
      chosen = runPost(postAlign, memoEval, false);
    }
  }
  if (hasLikeGroups(doc)) {
    const beforeEnforce = chosen;
    chosen = enforceLikeGroups(
      doc,
      chosen,
      {
        columnLayout: computeColumnLayout,
        buildNested: buildRecursiveZoneBlock,
        buildSingle: buildSingleZoneBlock,
        computeFlip: computeFlipMetadata,
      },
      memoEval,
    );
    if (memoEval) {
      // If `enforceLikeGroups` rearranged a `like` class's macro placement (e.g. sandwiched a
      // shared bridge between paired regions), allow its full-coverage root representative
      // container one synchronized reshape pass for the new peer directions (0.0 px parity).
      if (chosen !== beforeEnforce) {
        const policy = likeReshapePolicy(doc);
        const movedRepIds = new Set<string>();
        for (const [contId, cls] of policy.repContainerToClass) {
          if (!cls.members.includes(contId)) continue;
          const classMoved = cls.members.some((mid) => {
            const b = beforeEnforce.groups[mid];
            const a = chosen.groups[mid];
            return (
              !b ||
              !a ||
              Math.abs(a.x - b.x) > 4 ||
              Math.abs(a.y - b.y) > 4 ||
              Math.abs(a.width - b.width) > 2 ||
              Math.abs(a.height - b.height) > 2
            );
          });
          if (classMoved) movedRepIds.add(contId);
        }
        if (movedRepIds.size > 0) {
          const finishLike = (candDoc: DavDocument, candBase: Layout): Layout =>
            alignSiblingTwins(candDoc, applyBorderMounts(candDoc, candBase));
          chosen = selectBudgetedLayout(
            doc,
            chosen,
            chosen,
            chosen,
            finishLike,
            memoEval,
            undefined,
            movedRepIds,
          );
        }
      }
      chosen = compactTwinSurroundings(doc, chosen, memoEval);
      const protectedLike = likeMemberGroups(doc);
      chosen = reshapeSharedFoundations(doc, chosen, memoEval, protectedLike);
      chosen = optimizeExternalBoundaryGroups(doc, chosen, memoEval, protectedLike);
      chosen = polishBoundaryAlignment(doc, chosen, memoEval, protectedLike);
    } else {
      chosen = polishBoundaryAlignment(doc, chosen, undefined, likeMemberGroups(doc));
    }
  } else if (memoEval) {
    chosen = arrangePairedSharedBridges(doc, chosen, memoEval);
    chosen = reshapeSharedFoundations(doc, chosen, memoEval);
    chosen = optimizeExternalBoundaryGroups(doc, chosen, memoEval);
    chosen = polishBoundaryAlignment(doc, chosen, memoEval);
  } else {
    chosen = polishBoundaryAlignment(doc, chosen);
  }
  if (cacheKey !== undefined && evaluator) {
    selectedLayoutCache = { key: cacheKey, evaluator, layout: chosen };
  }
  return chosen;
}

/** Whether `computeLayout` places the zones of a diagram freely, rather than in shared columns. */
export function zonesPlacedFreely(doc: DavDocument): boolean {
  return hasZonesToPlace(doc);
}

/** Where the zones are placed freely, searched for first if need be; `undefined` in columns. */
function zonePlacementOf(
  doc: DavDocument,
  buildNested: typeof buildRecursiveZoneBlock = buildRecursiveZoneBlock,
): ZonePlacement | undefined {
  if (!hasZonesToPlace(doc)) return undefined;
  const search = pendingZoneSearch(doc);
  if (search) adoptZonePlan(search.key, searchZones(search.doc, buildNested));
  return zonePlan?.placement;
}

function scopeBackEdges(
  scopeIds: readonly string[],
  forwardEdges: ReadonlyArray<readonly [string, string]>,
  allScopeConns: ReadonlyArray<{
    from: string;
    to: string;
    role?: 'primary' | 'return' | 'static';
  }>,
  rankOverrides?: Readonly<Record<string, number>>,
  rawForwardDirs?: ReadonlyArray<readonly [string, string]>,
  globalForwardEdges?: ReadonlyArray<readonly [string, string]>,
): BackEdge[] {
  const base = computeRanks(scopeIds, forwardEdges);
  const known = new Set(scopeIds);
  const effRank = (id: string): number => rankOverrides?.[id] ?? base.rank.get(id) ?? 0;

  const baseBackPairs = new Set(base.back.map((b) => flowPairKey(b.from, b.to)));
  const baseBackDir = new Set(base.back.map((b) => `${b.from}\0${b.to}`));
  const dagAdj = new Map<string, string[]>(scopeIds.map((id) => [id, []]));
  const fwdByPair = new Map<string, readonly [string, string]>();
  const dagFwdByPair = new Map<string, readonly [string, string]>();
  const dagFwdDir = new Set<string>();

  for (const [u, v] of forwardEdges) {
    if (u === v || !known.has(u) || !known.has(v)) continue;
    const pk = flowPairKey(u, v);
    if (!fwdByPair.has(pk)) fwdByPair.set(pk, [u, v]);
    if (!baseBackDir.has(`${u}\0${v}`) && effRank(u) < effRank(v)) {
      dagAdj.get(u)?.push(v);
      dagFwdByPair.set(pk, [u, v]);
      dagFwdDir.add(`${u}\0${v}`);
    }
  }

  let rootOf: Map<string, string> | undefined;
  const getRoot = (target: string): string => {
    if (!rootOf) {
      rootOf = new Map<string, string>();
      for (const r of scopeIds) {
        if (rootOf.has(r)) continue;
        rootOf.set(r, r);
        const q = [r];
        for (let head = 0; head < q.length; head++) {
          const cur = q[head];
          if (cur === undefined) continue;
          for (const nxt of dagAdj.get(cur) ?? []) {
            if (!rootOf.has(nxt)) {
              rootOf.set(nxt, r);
              q.push(nxt);
            }
          }
        }
      }
    }
    return rootOf.get(target) ?? target;
  };

  let globalAdj: Map<string, string[]> | undefined;
  const getGlobalAdj = (): Map<string, string[]> => {
    if (!globalAdj) {
      globalAdj = new Map<string, string[]>();
      for (const [u, v] of globalForwardEdges ?? []) {
        if (u === v) continue;
        const list = globalAdj.get(u);
        if (list) list.push(v);
        else globalAdj.set(u, [v]);
      }
    }
    return globalAdj;
  };

  const out: BackEdge[] = [...base.back];
  const seenPairs = new Set(baseBackPairs);
  const seenDirs = new Set(baseBackDir);
  for (const c of allScopeConns) {
    if (c.from === c.to || !known.has(c.from) || !known.has(c.to)) continue;
    const pk = flowPairKey(c.from, c.to);
    if (seenPairs.has(pk) || dagFwdByPair.has(pk)) continue;
    const [from, to] = fwdByPair.get(pk) ?? [c.from, c.to];
    const path = findDirectedPath(dagAdj, to, from);
    if (path) {
      seenPairs.add(pk);
      seenDirs.add(`${from}\0${to}`);
      out.push({ from, to, loop: path, root: getRoot(to) });
    } else if ((c.role !== 'static' || fwdByPair.has(pk)) && effRank(from) >= effRank(to)) {
      // When a zone-local edge was classified `'return'` due to a cross-zone cycle, trace the
      // actual cycle path through the full diagram instead of fabricating a false 2-node loop.
      const globalPath = globalForwardEdges
        ? findDirectedPath(getGlobalAdj(), to, from)
        : undefined;
      if (globalPath && globalPath.length >= 2) {
        seenPairs.add(pk);
        seenDirs.add(`${from}\0${to}`);
        out.push({ from, to, loop: globalPath, root: getRoot(to) });
      }
    }
  }
  if (rawForwardDirs) {
    for (const [from, to] of rawForwardDirs) {
      const dirKey = `${from}\0${to}`;
      if (
        from === to ||
        !known.has(from) ||
        !known.has(to) ||
        seenDirs.has(dirKey) ||
        dagFwdDir.has(dirKey)
      ) {
        continue;
      }
      const path = findDirectedPath(dagAdj, to, from);
      if (path && path.length >= 2) {
        seenDirs.add(dirKey);
        out.push({ from, to, loop: path, root: getRoot(to) });
      }
    }
  }
  return out;
}

/**
 * The edges that set no column because each closes a loop, in the arrangement `computeLayout`
 * draws. In columns, they are those of the whole diagram. Where the zones are placed freely,
 * each zone is laid out on its own and a link between zones sets no column at all, so they are
 * those of the loops inside each zone.
 */
export function backEdgesOf(doc: DavDocument): BackEdge[] {
  const ids = doc.nodes.map((n) => n.id);
  const connections = synthesizedConnections(doc);
  const rawForwardDirs: Array<readonly [string, string]> = [];
  for (const step of doc.steps) {
    for (const a of step.animations) {
      if (a.direction === 'forward' && a.from !== a.to) rawForwardDirs.push([a.from, a.to]);
    }
    for (const s of step.statics) {
      if (s.direction === 'forward' && s.from !== s.to) rawForwardDirs.push([s.from, s.to]);
    }
  }
  if (!hasZonesToPlace(doc)) {
    const flow = analyzeFlow(doc, connections);
    return scopeBackEdges(ids, flow.forwardEdges, flow.connections, undefined, rawForwardDirs);
  }
  const placement = zonePlacementOf(doc);
  const owners = ownersOf(doc);
  const connDoc = connectedSubdoc(doc);
  const connZoneIds =
    connDoc === doc ? null : new Set(topLevelGroups(connDoc.groups).map((g) => g.id));
  const fullFlow = analyzeFlow(doc, connections);
  const connFlow = connDoc === doc ? fullFlow : analyzeFlow(connDoc);
  return topLevelGroups(doc.groups).flatMap((zone) => {
    const zoneIds = ids.filter((id) => owners.get(id) === zone.id);
    const idSet = new Set(zoneIds);
    const zConns = connections.filter((e) => idSet.has(e.from) && idSet.has(e.to));
    const zDocFlow = connZoneIds === null || connZoneIds.has(zone.id) ? connFlow : fullFlow;
    const localFlow = intraZoneFlow(idSet, zConns, zDocFlow, owners);
    const zRawDirs = rawForwardDirs.filter(([u, v]) => idSet.has(u) && idSet.has(v));
    return scopeBackEdges(
      zoneIds,
      localFlow.forwardEdges,
      localFlow.connections,
      placement?.get(zone.id)?.ranks,
      zRawDirs,
      zDocFlow.forwardEdges,
    );
  });
}

/**
 * Everything of a diagram that its layout depends on: the groups, the nodes without their names,
 * and which lines there are. Typing a description, a caption or a node's name changes none of it.
 */
function layoutKey(doc: DavDocument): string {
  const trial = globalThis as { __davFlowParams?: object };
  return JSON.stringify([
    doc.groups,
    doc.nodes.map((n) => [n.id, n.parentId, n.icon, n.mount, n.visible]),
    doc.steps.map((step) => [
      step.animations.map((a) => [a.from, a.to, a.direction]),
      step.statics.map((s) => [s.from, s.to, s.label]),
    ]),
    trial.__davFlowParams,
  ]);
}

/** The last layout: most edits do not change what the layout depends on. */
let known: { key: string; layout: Layout } | undefined;

/** A layout to work out, to hand to `planLayout`. */
export interface LayoutJob {
  key: string;
  doc: DavDocument;
  /** How many lines the diagram has: the time the layout takes grows with them. */
  links: number;
}

/** A diagram with fewer nodes is laid out at once: it takes less time than asking elsewhere. */
const AT_ONCE_BELOW = 8;

/**
 * The layout `computeLayout` would have to work out for this diagram before it can answer, which
 * takes a noticeable moment on a large one; `undefined` when it answers at once. A caller that
 * must not wait runs `planLayout` elsewhere and hands the result to `adoptLayout`.
 */
export function pendingLayout(doc: DavDocument): LayoutJob | undefined {
  if (doc.nodes.length < AT_ONCE_BELOW) return undefined;
  const key = layoutKey(doc);
  if (known?.key === key) return undefined;
  return { key, doc, links: synthesizedConnections(doc).length };
}

/** Works the layout of a diagram out: what `computeLayout` answers with, wherever it is run. */
export function planLayout(doc: DavDocument): Layout {
  const trial = globalThis as { __davFlowParams?: object };
  return computeFlowLayout(doc, trial.__davFlowParams ?? {});
}

/** Takes a layout worked out elsewhere; without one, or without a key, forgets the last. */
export function adoptLayout(key: string, layout: Layout | undefined): void {
  known = layout && key !== '' ? { key, layout } : undefined;
}

/** The last answer: most edits do not change the structure the placement depends on. */
let zonePlan: { key: string; placement: ZonePlacement | undefined } | undefined;

/** A search for where to place the zones of a diagram, to hand to `searchZones`. */
export interface ZoneSearch {
  key: string;
  /**
   * The diagram without labels, so that the layout stays a function of the file alone while
   * typing a label cannot rearrange anything.
   */
  doc: DavDocument;
  /** How many links run between zones: the time the search takes grows with them. */
  links: number;
}

/**
 * The search `computeLayout` would have to run for this diagram before it can answer, which
 * takes a noticeable moment on a large one; `undefined` when it answers at once. A caller that
 * must not wait runs `searchZones` elsewhere and hands the result to `adoptZonePlan`.
 */
export function pendingZoneSearch(doc: DavDocument): ZoneSearch | undefined {
  if (!hasZonesToPlace(doc)) return undefined;
  const key = structureKey(doc);
  if (zonePlan?.key === key) return undefined;
  const bare = withoutLabels(doc);
  return { key, doc: bare, links: linksBetweenZones(bare) };
}

export function adoptZonePlan(key: string, placement: ZonePlacement | undefined): void {
  if (placement === undefined || key === '' || zonePlan?.key !== key) {
    selectedLayoutCache = undefined;
  }
  zonePlan = { key, placement };
}

/** Places the connected top-level zones of a diagram with `>= 2` top-level groups. */
export function searchZones(
  doc: DavDocument,
  buildNested: typeof buildRecursiveZoneBlock = buildRecursiveZoneBlock,
): ZonePlacement | undefined {
  return hasZonesToPlace(doc)
    ? searchZonePlacement(doc, computeColumnLayout, buildNested)
    : undefined;
}
