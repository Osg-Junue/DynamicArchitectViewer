import type { DavDocument, DavGroup } from '../model/types';
import {
  analyzeFlow,
  analyzeScopeFlow,
  type FlowAnalysis,
  flowPairKey,
  primaryStepsOf,
} from './flow';
import { getLayoutTreeIndex } from './layoutGeom';
import {
  addToMapList,
  addToMapSet,
  detectSiblingTwins,
  extractMainFlow,
  type MainFlowResult,
  type TwinPair,
  type WedgingBridgeExemption,
} from './selectionRule';

/** Principled structural role inferred purely from graph topology (100% ID- & label-independent). */
export type ZoneRole =
  | 'external-in'
  | 'external-out'
  | 'shared-twin-bridge'
  | 'shared-foundation'
  | 'pipeline';

export interface BlockRoleInfo {
  readonly id: string;
  readonly isGroup: boolean;
  /** Primary role (`shared-twin-bridge` > `shared-foundation` > `external-in`/`external-out` > `pipeline`). */
  readonly role: ZoneRole;
  readonly isExternalIn: boolean;
  readonly isExternalOut: boolean;
  readonly isSharedTwinBridge: boolean;
  readonly isSharedFoundation: boolean;
  readonly isAuxiliary: boolean;
  readonly isPureSharedBag: boolean;
  readonly hasChildGroups: boolean;
  readonly nodeCount: number;
  readonly intraEdgeCount: number;
  readonly stage: number;
  /** Distinct sibling block IDs connected to this block (resolving both node & group endpoints). */
  readonly connectedSiblings: ReadonlySet<string>;
}

export interface SharedBridgeCandidate {
  /** Sibling group ID bridging `>= 2` members of the paired set. */
  readonly groupId: string;
  /** Which members of the paired set this bridge connects to (in pair member order). */
  readonly connectedMembers: readonly string[];
  /** Minimum deduplicated edge count across the bridged members (higher = more balanced bridge). */
  readonly minMemberEdges: number;
  /** Total deduplicated edges (node + group endpoints, static + animate) to members of the paired set. */
  readonly totalPairEdges: number;
  /** Fraction of this bridge's inter-sibling edges connecting to the paired set (`0..1`). */
  readonly pairEdgeShare: number;
  /** True when this bridge is a flat leaf group with zero intra-group edges. */
  readonly isPureSharedBag: boolean;
  /** True when this bridge also qualifies as a cross-cutting `shared-foundation`. */
  readonly isSharedFoundation: boolean;
  /** True when `analyzeFlow`/`analyzeScopeFlow` marks this group as auxiliary (after standby-twin guard). */
  readonly isAuxiliary: boolean;
  /** True when every edge between this bridge and the paired set is `static`. */
  readonly staticOnlyToPair: boolean;
}

export interface PairedSharedBridges {
  readonly parentId: string | null;
  /** Parallel paired sibling group IDs (`>= 2`), ordered deterministically by declaration order. */
  readonly pairMembers: readonly string[];
  /** True when any pair in this set comes from an explicit `like:` declaration. */
  readonly explicitLike: boolean;
  /** Candidate `shared-twin-bridge` sibling groups ranked strongest-first (100% ID-independent). */
  readonly bridges: readonly SharedBridgeCandidate[];
  /** Direct siblings primarily feeding into `pairMembers` (e.g. `external-in`, ingress tiers, LBs). */
  readonly upstreamSiblings: readonly string[];
  /** Direct siblings primarily receiving from `pairMembers` (e.g. `external-out`, downstream stages). */
  readonly downstreamSiblings: readonly string[];
}

export interface PairSetSpec {
  readonly parentId: string | null;
  readonly members: readonly string[];
  readonly explicitLike?: boolean;
}

export interface ScopeZoneRoles {
  readonly scopeId: string | null;
  readonly blocks: ReadonlyMap<string, BlockRoleInfo>;
  readonly externalIn: ReadonlySet<string>;
  readonly externalOut: ReadonlySet<string>;
  readonly sharedTwinBridges: ReadonlySet<string>;
  readonly sharedFoundations: ReadonlySet<string>;
  readonly pairedBridges: readonly PairedSharedBridges[];
}

interface RawEdge {
  readonly from: string;
  readonly to: string;
  readonly animate: boolean;
  solid: boolean;
  direction: 'forward' | 'bidirectional';
}

interface PeerEdgeSummary {
  inToSelf: number;
  outFromSelf: number;
  bidir: number;
  staticCnt: number;
  solidAnimIn: number;
  solidAnimOut: number;
  total: number;
}

interface BlockStats {
  readonly id: string;
  readonly isGroup: boolean;
  readonly hasChildren: boolean;
  readonly nodeCount: number;
  intraEdges: number;
  primaryIn: number;
  primaryOut: number;
  solidPrimaryIn: number;
  solidPrimaryOut: number;
  solidAnimIn: number;
  solidAnimOut: number;
  staticIn: number;
  staticOut: number;
  bidirAnim: number;
  bidirStat: number;
  extSolidPrimaryIn: number;
  extSolidAnimIn: number;
  extOut: number;
  readonly extStaticPeers: Set<string>;
  readonly sibNbrs: Set<string>;
  readonly staticSibGroups: Set<string>;
  readonly primaryOutTargets: Set<string>;
  readonly nonAuxSibGroups: Set<string>;
  readonly nonAuxStages: Set<number>;
  readonly byPeer: Map<string, PeerEdgeSummary>;
}

interface ScopeContext {
  readonly scopeId: string | null;
  readonly sibGroups: readonly DavGroup[];
  readonly sibGroupSet: ReadonlySet<string>;
  readonly sibIds: readonly string[];
  readonly scFlow: FlowAnalysis;
  readonly effectiveAux: ReadonlySet<string>;
  readonly stats: ReadonlyMap<string, BlockStats>;
  readonly defaultPairSets: readonly PairSetSpec[];
  readonly allPairedMembers: ReadonlySet<string>;
  readonly mfInMap: ReadonlyMap<string, ReadonlySet<string>>;
  readonly mfOutMap: ReadonlyMap<string, ReadonlySet<string>>;
  readonly mfBlocks: ReadonlySet<string>;
  readonly externalIn: ReadonlySet<string>;
  readonly externalOut: ReadonlySet<string>;
  readonly sharedFoundation: ReadonlySet<string>;
}

interface DocRoleCache {
  readonly groupById: ReadonlyMap<string, DavGroup>;
  readonly hasChildGroups: Set<string>;
  readonly childrenByParent: Map<string | null, DavGroup[]>;
  readonly declOrder: ReadonlyMap<string, number>;
  readonly topOwnerOf: Map<string, string>;
  readonly rawEdges: readonly RawEdge[];
  readonly rawSolidDir: ReadonlySet<string>;
  readonly rawAnimatedPairs: ReadonlySet<string>;
  readonly fullFlow: FlowAnalysis;
  readonly twins: readonly TwinPair[];
  readonly mainFlow: MainFlowResult;
  readonly scopeCtxCache: Map<string | null, ScopeContext>;
  readonly scopeRolesCache: Map<string | null, ScopeZoneRoles>;
  allRoles?: ReadonlyMap<string | null, ScopeZoneRoles>;
  wedgingExemptions?: ReadonlyMap<string | null, readonly WedgingBridgeExemption[]>;
}

const docRoleCache = new WeakMap<DavDocument, DocRoleCache>();

function getDocCache(doc: DavDocument): DocRoleCache {
  const hit = docRoleCache.get(doc);
  if (hit) return hit;

  const { groupById, declOrder } = getLayoutTreeIndex(doc);
  const hasChildGroups = new Set<string>();
  const childrenByParent = new Map<string | null, DavGroup[]>();

  for (const g of doc.groups) {
    if (g.parentId !== undefined) hasChildGroups.add(g.parentId);
    addToMapList(childrenByParent, g.parentId ?? null, g);
  }

  // Map both groups and nodes to their top-level owner for external-to-scope distinct peer counting.
  const topOwnerOf = new Map<string, string>();
  const topOfGroup = (gid: string): string => {
    let cur = gid;
    for (let p = groupById.get(cur)?.parentId; p !== undefined; p = groupById.get(cur)?.parentId) {
      cur = p;
    }
    return cur;
  };
  for (const g of doc.groups) topOwnerOf.set(g.id, topOfGroup(g.id));
  for (const n of doc.nodes) {
    topOwnerOf.set(n.id, n.parentId !== undefined ? topOfGroup(n.parentId) : n.id);
  }

  const rawSolidDir = new Set<string>();
  const rawAnimatedPairs = new Set<string>();
  const rawDedup = new Map<string, RawEdge>();
  const recordRaw = (
    from: string,
    to: string,
    animate: boolean,
    solid: boolean,
    direction: 'forward' | 'bidirectional',
  ) => {
    if (from === to) return;
    if (animate) rawAnimatedPairs.add(flowPairKey(from, to));
    const key = `${from}\0${to}\0${animate ? 'A' : 'S'}`;
    const prev = rawDedup.get(key);
    if (!prev) {
      rawDedup.set(key, { from, to, animate, solid, direction });
    } else {
      if (solid) prev.solid = true;
      if (direction === 'bidirectional') prev.direction = 'bidirectional';
    }
    if (animate && solid) {
      rawSolidDir.add(`${from}\0${to}`);
      if (direction === 'bidirectional') rawSolidDir.add(`${to}\0${from}`);
    }
  };

  const hasTwoStage = primaryStepsOf(doc) !== doc.steps;
  for (const st of doc.steps) {
    const isPrimaryStep = !hasTwoStage || !st.secondary;
    for (const a of st.animations) {
      recordRaw(a.from, a.to, true, isPrimaryStep && a.style === 'solid', a.direction);
    }
    for (const s of st.statics) {
      recordRaw(s.from, s.to, false, s.style === 'solid', s.direction);
    }
  }

  const cache: DocRoleCache = {
    groupById,
    hasChildGroups,
    childrenByParent,
    declOrder,
    topOwnerOf,
    rawEdges: [...rawDedup.values()],
    rawSolidDir,
    rawAnimatedPairs,
    fullFlow: analyzeFlow(doc),
    twins: detectSiblingTwins(doc),
    mainFlow: extractMainFlow(doc),
    scopeCtxCache: new Map(),
    scopeRolesCache: new Map(),
  };
  docRoleCache.set(doc, cache);
  return cache;
}

function getPeerRec(stats: BlockStats, peerId: string): PeerEdgeSummary {
  let rec = stats.byPeer.get(peerId);
  if (!rec) {
    rec = {
      inToSelf: 0,
      outFromSelf: 0,
      bidir: 0,
      staticCnt: 0,
      solidAnimIn: 0,
      solidAnimOut: 0,
      total: 0,
    };
    stats.byPeer.set(peerId, rec);
  }
  return rec;
}

function buildPairedSetsInScope(
  twins: readonly TwinPair[],
  scopeId: string | null,
  sibGroupSet: ReadonlySet<string>,
  declOrder: ReadonlyMap<string, number>,
): PairSetSpec[] {
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (uf.has(r) && uf.get(r) !== r) r = uf.get(r) as string;
    let cur = x;
    while (cur !== r) {
      const nxt = uf.get(cur) as string;
      uf.set(cur, r);
      cur = nxt;
    }
    return r;
  };
  const unite = (a: string, b: string) => {
    if (!uf.has(a)) uf.set(a, a);
    if (!uf.has(b)) uf.set(b, b);
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) uf.set(rb, ra);
  };

  const explicitSet = new Set<string>();
  for (const t of twins) {
    if (t.parent !== scopeId || !sibGroupSet.has(t.a) || !sibGroupSet.has(t.b)) continue;
    unite(t.a, t.b);
    if (t.explicit) {
      explicitSet.add(t.a);
      explicitSet.add(t.b);
    }
  }

  const comps = new Map<string, string[]>();
  for (const id of uf.keys()) addToMapList(comps, find(id), id);

  const byDecl = (a: string, b: string) => (declOrder.get(a) ?? 0) - (declOrder.get(b) ?? 0);
  const specs: PairSetSpec[] = [];
  for (const members of comps.values()) {
    if (members.length < 2) continue;
    members.sort(byDecl);
    specs.push({
      parentId: scopeId,
      members,
      explicitLike: members.some((m) => explicitSet.has(m)),
    });
  }
  specs.sort((a, b) => byDecl(a.members[0] as string, b.members[0] as string));
  return specs;
}

function bfsReachable(
  starts: Iterable<string>,
  adj: ReadonlyMap<string, ReadonlySet<string>>,
): Set<string> {
  const seen = new Set<string>();
  const q: string[] = [];
  for (const s of starts) {
    if (!seen.has(s)) {
      seen.add(s);
      q.push(s);
    }
  }
  for (let h = 0; h < q.length; h++) {
    const cur = q[h] as string;
    for (const nxt of adj.get(cur) ?? []) {
      if (!seen.has(nxt)) {
        seen.add(nxt);
        q.push(nxt);
      }
    }
  }
  return seen;
}

function getScopeContext(
  doc: DavDocument,
  cache: DocRoleCache,
  scopeId: string | null,
): ScopeContext {
  const hit = cache.scopeCtxCache.get(scopeId);
  if (hit) return hit;

  const sibGroups = cache.childrenByParent.get(scopeId) ?? [];
  const sibNodes = doc.nodes.filter(
    (n) => (n.parentId ?? null) === scopeId && n.mount !== 'border',
  );
  const sibGroupSet = new Set(sibGroups.map((g) => g.id));
  const sibIds = [...sibGroups.map((g) => g.id), ...sibNodes.map((n) => n.id)];
  const sibSet = new Set(sibIds);

  // Map every descendant group AND descendant node under `scopeId` to its direct child block.
  const ownerOf = new Map<string, string>();
  const descNodesByBlock = new Map<string, number>(sibIds.map((id) => [id, 0]));
  for (const g of doc.groups) {
    let cur: string | null = g.id;
    let prev = g.id;
    while (cur !== null && cur !== scopeId) {
      prev = cur;
      cur = cache.groupById.get(cur)?.parentId ?? null;
    }
    if (cur === scopeId && g.id !== scopeId && sibSet.has(prev)) {
      ownerOf.set(g.id, prev);
    }
  }
  for (const n of doc.nodes) {
    if ((n.parentId ?? null) === scopeId) {
      if (sibSet.has(n.id)) {
        ownerOf.set(n.id, n.id);
        descNodesByBlock.set(n.id, 1);
      }
    } else if (n.parentId !== undefined) {
      const ow = ownerOf.get(n.parentId);
      if (ow !== undefined) {
        ownerOf.set(n.id, ow);
        descNodesByBlock.set(ow, (descNodesByBlock.get(ow) ?? 0) + 1);
      }
    }
  }

  const scFlow =
    scopeId === null
      ? cache.fullFlow
      : analyzeScopeFlow(sibGroupSet, sibIds, ownerOf, cache.fullFlow);

  const defaultPairSets = buildPairedSetsInScope(
    cache.twins,
    scopeId,
    sibGroupSet,
    cache.declOrder,
  );
  const allPairedMembers = new Set<string>();
  for (const ps of defaultPairSets) {
    for (const m of ps.members) allPairedMembers.add(m);
  }

  const stats = new Map<string, BlockStats>(
    sibIds.map((id) => [
      id,
      {
        id,
        isGroup: sibGroupSet.has(id),
        hasChildren: cache.hasChildGroups.has(id),
        nodeCount: descNodesByBlock.get(id) ?? 0,
        intraEdges: 0,
        primaryIn: 0,
        primaryOut: 0,
        solidPrimaryIn: 0,
        solidPrimaryOut: 0,
        solidAnimIn: 0,
        solidAnimOut: 0,
        staticIn: 0,
        staticOut: 0,
        bidirAnim: 0,
        bidirStat: 0,
        extSolidPrimaryIn: 0,
        extSolidAnimIn: 0,
        extOut: 0,
        extStaticPeers: new Set(),
        sibNbrs: new Set(),
        staticSibGroups: new Set(),
        primaryOutTargets: new Set(),
        nonAuxSibGroups: new Set(),
        nonAuxStages: new Set(),
        byPeer: new Map(),
      },
    ]),
  );

  for (const c of scFlow.connections) {
    const bu = ownerOf.get(c.from);
    const bv = ownerOf.get(c.to);
    if (!bu || !bv) continue;
    const su = stats.get(bu);
    const sv = stats.get(bv);
    if (!su || !sv) continue;
    if (bu === bv) {
      su.intraEdges++;
      continue;
    }
    su.sibNbrs.add(bv);
    sv.sibNbrs.add(bu);
    const isSolid = cache.rawSolidDir.has(`${c.from}\0${c.to}`);
    if (c.role === 'primary') {
      su.primaryOut++;
      sv.primaryIn++;
      su.primaryOutTargets.add(bv);
      if (isSolid) {
        su.solidPrimaryOut++;
        sv.solidPrimaryIn++;
      }
    } else if (
      c.role === 'static' &&
      (!scFlow.useTwoStage || !cache.rawAnimatedPairs.has(flowPairKey(c.from, c.to)))
    ) {
      su.staticOut++;
      sv.staticIn++;
      if (sibGroupSet.has(bv)) su.staticSibGroups.add(bv);
      if (sibGroupSet.has(bu)) sv.staticSibGroups.add(bu);
    }
  }

  for (const e of cache.rawEdges) {
    const bu = ownerOf.get(e.from);
    const bv = ownerOf.get(e.to);
    if (!bu && !bv) continue;
    if (bu && bv && bu === bv) continue;
    if (bu && !bv) {
      const su = stats.get(bu);
      if (su) {
        su.extOut++;
        if (!e.animate) su.extStaticPeers.add(cache.topOwnerOf.get(e.to) ?? e.to);
      }
      continue;
    }
    if (!bu && bv) {
      const sv = stats.get(bv);
      if (sv) {
        if (!e.animate) sv.extStaticPeers.add(cache.topOwnerOf.get(e.from) ?? e.from);
        if (e.animate && e.solid) {
          sv.extSolidAnimIn++;
          const fc = cache.fullFlow.byPair.get(flowPairKey(e.from, e.to));
          if (fc && fc.role === 'primary') sv.extSolidPrimaryIn++;
        }
      }
      continue;
    }
    const su = stats.get(bu as string);
    const sv = stats.get(bv as string);
    if (!su || !sv) continue;
    const pu = getPeerRec(su, bv as string);
    const pv = getPeerRec(sv, bu as string);
    pu.total++;
    pv.total++;
    if (e.direction === 'bidirectional') {
      pu.bidir++;
      pv.bidir++;
      if (e.animate) {
        su.bidirAnim++;
        sv.bidirAnim++;
      } else {
        su.bidirStat++;
        sv.bidirStat++;
      }
    } else {
      pu.outFromSelf++;
      pv.inToSelf++;
      if (e.animate && e.solid) {
        pu.solidAnimOut++;
        pv.solidAnimIn++;
        su.solidAnimOut++;
        sv.solidAnimIn++;
      }
    }
    if (!e.animate) {
      pu.staticCnt++;
      pv.staticCnt++;
      if (sibGroupSet.has(bv as string)) su.staticSibGroups.add(bv as string);
      if (sibGroupSet.has(bu as string)) sv.staticSibGroups.add(bu as string);
    }
  }

  // Exclude standby twins and external-ingress composite serving tiers from effective auxiliary set.
  const effectiveAux = new Set<string>();
  for (const id of scFlow.auxiliaryZones) {
    if (allPairedMembers.has(id)) continue;
    const s = stats.get(id);
    if (!s) continue;
    const isExternalServingStage = s.extSolidPrimaryIn > 0 && s.hasChildren && s.intraEdges >= 4;
    if (!isExternalServingStage) effectiveAux.add(id);
  }

  for (const id of sibIds) {
    const s = stats.get(id);
    if (!s) continue;
    for (const nb of s.sibNbrs) {
      if (!effectiveAux.has(nb) && sibGroupSet.has(nb)) {
        s.nonAuxSibGroups.add(nb);
        s.nonAuxStages.add(scFlow.zoneStage.get(nb) ?? 0);
      }
    }
  }

  const mfInMap = new Map<string, Set<string>>();
  const mfOutMap = new Map<string, Set<string>>();
  const mfBlocks = new Set<string>();
  for (const e of cache.mainFlow.blockEdges) {
    if (e.scope !== scopeId) continue;
    if (!sibSet.has(e.fromBlock) || !sibSet.has(e.toBlock)) continue;
    mfBlocks.add(e.fromBlock);
    mfBlocks.add(e.toBlock);
    addToMapSet(mfOutMap, e.fromBlock, e.toBlock);
    addToMapSet(mfInMap, e.toBlock, e.fromBlock);
  }

  // 1. Classify `external-in` / `external-out` (strictly top-level `scopeId === null`).
  const externalIn = new Set<string>();
  const externalOut = new Set<string>();
  const nonAuxTopBlocks = sibIds.filter(
    (id) => !effectiveAux.has(id) && (stats.get(id)?.sibNbrs.size ?? 0) > 0,
  );
  if (scopeId === null && nonAuxTopBlocks.length >= 2) {
    const maxStage = Math.max(...nonAuxTopBlocks.map((bid) => scFlow.zoneStage.get(bid) ?? 0));
    const anyCompositeGroup = sibGroups.some((g) => cache.hasChildGroups.has(g.id));
    for (const id of sibIds) {
      const s = stats.get(id);
      if (!s || s.sibNbrs.size === 0 || effectiveAux.has(id) || allPairedMembers.has(id)) continue;

      if (!s.isGroup) {
        if (s.primaryIn === 0 && (s.primaryOut > 0 || (s.staticOut > 0 && s.staticIn === 0))) {
          externalIn.add(id);
        } else if (
          s.primaryOut === 0 &&
          s.solidPrimaryOut === 0 &&
          (s.solidPrimaryIn > 0 ||
            (s.sibNbrs.size === 1 && (s.primaryIn > 0 || (s.staticIn > 0 && s.staticOut === 0))))
        ) {
          externalOut.add(id);
        }
        continue;
      }

      const stage = scFlow.zoneStage.get(id) ?? 0;
      const intraRatio = s.nodeCount > 0 ? s.intraEdges / s.nodeCount : 0;
      const nonAuxPrimaryOutGroups = new Set(
        [...s.primaryOutTargets].filter((t) => sibGroupSet.has(t) && !effectiveAux.has(t)),
      );
      if (nonAuxPrimaryOutGroups.size > 0 && s.primaryIn === 0) {
        for (const spec of defaultPairSets) {
          if (!spec.members.some((m) => nonAuxPrimaryOutGroups.has(m))) continue;
          for (const m of spec.members) {
            if (
              m !== id &&
              sibGroupSet.has(m) &&
              !effectiveAux.has(m) &&
              (s.byPeer.get(m)?.outFromSelf ?? 0) > 0
            ) {
              nonAuxPrimaryOutGroups.add(m);
            }
          }
        }
      }
      const soleTargetId = s.sibNbrs.size === 1 ? [...s.sibNbrs][0] : undefined;
      const soleTarget = soleTargetId !== undefined ? stats.get(soleTargetId) : undefined;
      const isSmallPerimeterSite =
        !s.hasChildren &&
        s.nodeCount <= 4 &&
        Boolean(soleTarget?.hasChildren) &&
        (soleTarget?.nodeCount ?? 0) >= s.nodeCount * 3;

      if (
        stage === 0 &&
        s.primaryIn === 0 &&
        s.solidPrimaryIn === 0 &&
        s.primaryOut > 0 &&
        (intraRatio <= 0.25 || nonAuxPrimaryOutGroups.size >= 2 || isSmallPerimeterSite)
      ) {
        externalIn.add(id);
      } else if (
        !s.hasChildren &&
        s.solidPrimaryOut === 0 &&
        (s.sibNbrs.size === 1 || s.solidAnimOut === 0) &&
        s.sibNbrs.size <= 2 &&
        (s.intraEdges === 0 ||
          (s.intraEdges === 1 && intraRatio <= 0.25 && s.bidirAnim >= 2 && s.solidAnimIn === 0)) &&
        (s.primaryIn > 0 ||
          s.bidirAnim > 0 ||
          s.bidirStat > 0 ||
          (s.staticIn > 0 && s.staticOut === 0))
      ) {
        const sameStageSibs = nonAuxTopBlocks.filter(
          (bid) => bid !== id && (scFlow.zoneStage.get(bid) ?? 0) === stage,
        );
        const soleTargetComposite = Boolean(soleTarget?.hasChildren);
        const notTrivialSingleNodeSpine =
          s.nodeCount >= 2 || !mfBlocks.has(id) || soleTargetComposite;
        if (
          notTrivialSingleNodeSpine &&
          (s.bidirAnim > 0 ||
            s.bidirStat > 0 ||
            s.primaryIn === 0 ||
            sameStageSibs.length > 0 ||
            soleTargetComposite ||
            anyCompositeGroup ||
            (s.sibNbrs.size === 2 && stage < maxStage))
        ) {
          externalOut.add(id);
        }
      }
    }
  }

  // 2. Classify `shared-foundation` (any scope, non-twin, non-external).
  const sharedFoundation = new Set<string>();
  for (const g of sibGroups) {
    const id = g.id;
    if (allPairedMembers.has(id) || externalIn.has(id) || externalOut.has(id)) continue;
    const s = stats.get(id);
    if (!s) continue;
    const interStatic = s.staticIn + s.staticOut + s.extStaticPeers.size;
    const interPri = s.primaryIn + s.primaryOut;
    const distinctNonAuxAll = s.nonAuxSibGroups.size + s.extStaticPeers.size;
    const f1 = effectiveAux.has(id) && s.nonAuxSibGroups.size >= 2;
    const f2 =
      interStatic >= 2 * Math.max(1, interPri) &&
      (s.staticSibGroups.size >= 3 ||
        (s.staticSibGroups.size >= 2 && s.nonAuxStages.size >= 2 && s.intraEdges === 0));
    const f3 =
      !s.hasChildren &&
      s.nodeCount >= 3 &&
      s.intraEdges === 0 &&
      s.nonAuxSibGroups.size >= 2 &&
      s.staticSibGroups.size >= 2 &&
      s.nonAuxStages.size >= 2;
    const f4 =
      !s.hasChildren &&
      s.nodeCount >= 3 &&
      s.intraEdges === 0 &&
      s.primaryIn === 0 &&
      s.primaryOut === 0 &&
      s.extSolidPrimaryIn === 0 &&
      distinctNonAuxAll >= 2 &&
      interStatic >= 2;
    if (f1 || f2 || f3 || f4) sharedFoundation.add(id);
  }

  const ctx: ScopeContext = {
    scopeId,
    sibGroups,
    sibGroupSet,
    sibIds,
    scFlow,
    effectiveAux,
    stats,
    defaultPairSets,
    allPairedMembers,
    mfInMap,
    mfOutMap,
    mfBlocks,
    externalIn,
    externalOut,
    sharedFoundation,
  };
  cache.scopeCtxCache.set(scopeId, ctx);
  return ctx;
}

function evaluateBridgesForPairSet(
  ctx: ScopeContext,
  cache: DocRoleCache,
  spec: PairSetSpec,
): PairedSharedBridges {
  const members = spec.members.filter((m) => ctx.sibGroupSet.has(m));
  const pSet = new Set(members);
  const excludedPaired = new Set<string>([...ctx.allPairedMembers, ...pSet]);
  const bridges: SharedBridgeCandidate[] = [];

  if (members.length >= 2) {
    for (const g of ctx.sibGroups) {
      const id = g.id;
      if (excludedPaired.has(id) || ctx.externalIn.has(id) || ctx.externalOut.has(id)) continue;
      const s = ctx.stats.get(id);
      if (!s) continue;

      const connectedMembers = members.filter((m) => s.byPeer.has(m));
      if (connectedMembers.length < 2) continue;

      let anyFromP = false;
      let anyBidirP = false;
      let anySolidAnimToP = false;
      let inFromPCount = 0;
      let bidirPCount = 0;
      let staticPCount = 0;
      let multiEdgePCount = 0;
      let totalPairEdges = 0;
      let totalPairStatic = 0;
      let minMemberEdges = Number.POSITIVE_INFINITY;

      for (const m of connectedMembers) {
        const pr = s.byPeer.get(m);
        if (!pr) continue;
        totalPairEdges += pr.total;
        totalPairStatic += pr.staticCnt;
        if (pr.total < minMemberEdges) minMemberEdges = pr.total;
        if (pr.inToSelf > 0) {
          anyFromP = true;
          inFromPCount++;
        }
        if (pr.bidir > 0) {
          anyBidirP = true;
          bidirPCount++;
        }
        if (pr.solidAnimOut > 0) anySolidAnimToP = true;
        if (pr.staticCnt > 0) staticPCount++;
        if (pr.total >= 2) multiEdgePCount++;
      }

      // Exclude pure upstream primary feeders (e.g. `global`, `z_edge`, `app` in VPC).
      if (!anyFromP && !anyBidirP && anySolidAnimToP) continue;

      // Exclude main-flow serial stages (`p_i -> S -> p_j`) and downstream transit hubs (`P -> S -> D`).
      const mfIns = ctx.mfInMap.get(id);
      const mfOuts = ctx.mfOutMap.get(id);
      const mfFromP = mfIns !== undefined && [...mfIns].some((x) => pSet.has(x));
      const serialBetweenP =
        mfFromP && mfOuts !== undefined && [...mfOuts].some((x) => pSet.has(x));
      const downstreamHub =
        mfFromP && mfOuts !== undefined && [...mfOuts].some((x) => !pSet.has(x));
      if (serialBetweenP || downstreamHub) continue;

      const b1 = ctx.sharedFoundation.has(id) || ctx.effectiveAux.has(id);
      const symmetricCoupling =
        inFromPCount >= 2 || bidirPCount >= 2 || staticPCount >= 2 || multiEdgePCount >= 2;
      const extDominatedIngress =
        ctx.scopeId !== null &&
        (s.extSolidAnimIn + s.extOut > totalPairEdges || s.extSolidPrimaryIn >= totalPairEdges);
      const b2 = !extDominatedIngress && symmetricCoupling;
      if (!b1 && !b2) continue;

      let totalSibEdges = 0;
      for (const r of s.byPeer.values()) totalSibEdges += r.total;
      bridges.push({
        groupId: id,
        connectedMembers,
        minMemberEdges: Number.isFinite(minMemberEdges) ? minMemberEdges : 0,
        totalPairEdges,
        pairEdgeShare: totalSibEdges > 0 ? totalPairEdges / totalSibEdges : 0,
        isPureSharedBag: !s.hasChildren && s.intraEdges === 0,
        isSharedFoundation: ctx.sharedFoundation.has(id),
        isAuxiliary: ctx.effectiveAux.has(id),
        staticOnlyToPair: totalPairEdges > 0 && totalPairStatic === totalPairEdges,
      });
    }
  }

  bridges.sort(
    (a, b) =>
      b.minMemberEdges - a.minMemberEdges ||
      b.pairEdgeShare - a.pairEdgeShare ||
      b.totalPairEdges - a.totalPairEdges ||
      (b.isPureSharedBag ? 1 : 0) - (a.isPureSharedBag ? 1 : 0) ||
      (cache.declOrder.get(a.groupId) ?? 0) - (cache.declOrder.get(b.groupId) ?? 0),
  );

  // Classify remaining direct siblings into upstream/downstream relative to `members`.
  const bridgeIdSet = new Set(bridges.map((b) => b.groupId));
  const mfPredsOfP = bfsReachable(members, ctx.mfInMap);
  const mfSuccsOfP = bfsReachable(members, ctx.mfOutMap);
  for (const m of members) {
    mfPredsOfP.delete(m);
    mfSuccsOfP.delete(m);
  }
  const pairStages = members.map((m) => ctx.scFlow.zoneStage.get(m) ?? 0);
  const minPairStage = pairStages.length > 0 ? Math.min(...pairStages) : 0;
  const maxPairStage = pairStages.length > 0 ? Math.max(...pairStages) : 0;

  const upstreamSiblings: string[] = [];
  const downstreamSiblings: string[] = [];
  for (const id of ctx.sibIds) {
    if (pSet.has(id) || bridgeIdSet.has(id)) continue;
    const s = ctx.stats.get(id);
    if (!s) continue;

    let outToP = 0;
    let inFromP = 0;
    let solidOutToP = 0;
    let solidInFromP = 0;
    let touchesP = false;
    for (const m of members) {
      const pr = s.byPeer.get(m);
      if (!pr) continue;
      touchesP = true;
      outToP += pr.outFromSelf;
      inFromP += pr.inToSelf;
      solidOutToP += pr.solidAnimOut;
      solidInFromP += pr.solidAnimIn;
    }

    const stage = ctx.scFlow.zoneStage.get(id) ?? 0;
    const isFoundation = ctx.sharedFoundation.has(id);
    const isUp =
      (ctx.externalIn.has(id) && (touchesP || mfPredsOfP.has(id))) ||
      mfPredsOfP.has(id) ||
      (solidOutToP > 0 && solidInFromP === 0) ||
      (!isFoundation &&
        !ctx.externalOut.has(id) &&
        touchesP &&
        stage < minPairStage &&
        (outToP > inFromP || s.extSolidAnimIn > 0));
    if (isUp) {
      upstreamSiblings.push(id);
      continue;
    }

    const isDown =
      (ctx.externalOut.has(id) && (touchesP || mfSuccsOfP.has(id))) ||
      mfSuccsOfP.has(id) ||
      (!isFoundation &&
        touchesP &&
        (inFromP > outToP || (stage > maxPairStage && solidOutToP === 0))) ||
      (!isFoundation && !touchesP && stage > maxPairStage && s.sibNbrs.size > 0);
    if (isDown) downstreamSiblings.push(id);
  }

  const byDecl = (a: string, b: string) =>
    (cache.declOrder.get(a) ?? 0) - (cache.declOrder.get(b) ?? 0);
  upstreamSiblings.sort(byDecl);
  downstreamSiblings.sort(byDecl);

  return {
    parentId: ctx.scopeId,
    pairMembers: members,
    explicitLike: Boolean(spec.explicitLike),
    bridges,
    upstreamSiblings,
    downstreamSiblings,
  };
}

/**
 * Classifies direct children of `scope` (`null` = top-level root) into structural roles
 * (`external-in`, `external-out`, `shared-twin-bridge`, `shared-foundation`, `pipeline`)
 * and ranks `shared-twin-bridge` candidates for every paired twin/`like` group set in `scope`.
 */
export function classifyZoneRoles(doc: DavDocument, scope: string | null = null): ScopeZoneRoles {
  const cache = getDocCache(doc);
  const hit = cache.scopeRolesCache.get(scope);
  if (hit) return hit;

  const ctx = getScopeContext(doc, cache, scope);
  const pairedBridges: PairedSharedBridges[] = [];
  const sharedTwinBridges = new Set<string>();

  for (const spec of ctx.defaultPairSets) {
    const res = evaluateBridgesForPairSet(ctx, cache, spec);
    if (res.bridges.length > 0) {
      pairedBridges.push(res);
      for (const b of res.bridges) sharedTwinBridges.add(b.groupId);
    }
  }

  const blocks = new Map<string, BlockRoleInfo>();
  for (const id of ctx.sibIds) {
    const s = ctx.stats.get(id);
    if (!s) continue;
    const isExtIn = ctx.externalIn.has(id);
    const isExtOut = ctx.externalOut.has(id);
    const isBridge = sharedTwinBridges.has(id);
    const isFound = ctx.sharedFoundation.has(id);
    const role: ZoneRole = isBridge
      ? 'shared-twin-bridge'
      : isFound
        ? 'shared-foundation'
        : isExtIn
          ? 'external-in'
          : isExtOut
            ? 'external-out'
            : 'pipeline';
    blocks.set(id, {
      id,
      isGroup: s.isGroup,
      role,
      isExternalIn: isExtIn,
      isExternalOut: isExtOut,
      isSharedTwinBridge: isBridge,
      isSharedFoundation: isFound,
      isAuxiliary: ctx.effectiveAux.has(id),
      isPureSharedBag: s.isGroup && !s.hasChildren && s.intraEdges === 0,
      hasChildGroups: s.hasChildren,
      nodeCount: s.nodeCount,
      intraEdgeCount: s.intraEdges,
      stage: ctx.scFlow.zoneStage.get(id) ?? 0,
      connectedSiblings: s.sibNbrs,
    });
  }

  const roles: ScopeZoneRoles = {
    scopeId: scope,
    blocks,
    externalIn: ctx.externalIn,
    externalOut: ctx.externalOut,
    sharedTwinBridges,
    sharedFoundations: ctx.sharedFoundation,
    pairedBridges,
  };
  cache.scopeRolesCache.set(scope, roles);
  return roles;
}

/** Classifies the root scope (`null`) and every composite group containing `>= 2` direct child groups. */
export function classifyAllZoneRoles(doc: DavDocument): ReadonlyMap<string | null, ScopeZoneRoles> {
  const cache = getDocCache(doc);
  if (cache.allRoles) return cache.allRoles;

  const out = new Map<string | null, ScopeZoneRoles>();
  out.set(null, classifyZoneRoles(doc, null));
  for (const g of doc.groups) {
    if ((cache.childrenByParent.get(g.id)?.length ?? 0) >= 2) {
      out.set(g.id, classifyZoneRoles(doc, g.id));
    }
  }
  cache.allRoles = out;
  return out;
}

/**
 * Finds ranked `shared-twin-bridge` sibling groups (plus upstream/downstream sibling sets)
 * for either the caller-supplied `pairSets` or all automatically detected twin/`like` pairs.
 */
export function findSharedBridgesForPairs(
  doc: DavDocument,
  pairSets?: readonly PairSetSpec[],
): readonly PairedSharedBridges[] {
  if (pairSets === undefined) {
    const out: PairedSharedBridges[] = [];
    for (const scopeRoles of classifyAllZoneRoles(doc).values()) {
      for (const pb of scopeRoles.pairedBridges) out.push(pb);
    }
    return out;
  }

  const cache = getDocCache(doc);
  const out: PairedSharedBridges[] = [];
  for (const spec of pairSets) {
    if (spec.members.length < 2) continue;
    const ctx = getScopeContext(doc, cache, spec.parentId);
    const res = evaluateBridgesForPairSet(ctx, cache, spec);
    if (res.bridges.length > 0) out.push(res);
  }
  return out;
}

/**
 * Builds per-scope geometric wedging exemptions (`WedgingBridgeExemption`) for `flowViolTuple` /
 * `countAllScopesWedging`, allowing sandwiched `shared-twin-bridge` groups and aligned twin peers
 * without relaxing real upstream-to-active-twin wedging guards.
 */
export function wedgingBridgeExemptionsOf(
  doc: DavDocument,
): ReadonlyMap<string | null, readonly WedgingBridgeExemption[]> {
  const cache = getDocCache(doc);
  if (cache.wedgingExemptions) return cache.wedgingExemptions;

  const out = new Map<string | null, WedgingBridgeExemption[]>();
  for (const [scopeId, scopeRoles] of classifyAllZoneRoles(doc)) {
    const ctx = getScopeContext(doc, cache, scopeId);
    const bridgeMap = new Map<string, readonly string[]>();
    for (const pb of scopeRoles.pairedBridges) {
      bridgeMap.set(
        pb.pairMembers.join('\0'),
        pb.bridges.map((b) => b.groupId),
      );
    }
    for (const spec of ctx.defaultPairSets) {
      const bridgeIds = bridgeMap.get(spec.members.join('\0')) ?? [];
      addToMapList(out, scopeId, {
        pairMembers: spec.members,
        bridgeIds,
      });
    }
  }
  cache.wedgingExemptions = out;
  return out;
}
