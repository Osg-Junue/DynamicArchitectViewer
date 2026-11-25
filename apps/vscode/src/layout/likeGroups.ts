import type {
  Animation,
  DavDocument,
  DavGroup,
  DavNode,
  DavStep,
  IconName,
  NodeMount,
  StaticLink,
} from '../model/types';
import { applyBorderMounts } from './borderMount';
import { buildEstEntryFromDoc, estimate, prepareStructure } from './fastEstimator';
import { analyzeFlow, type FlowAnalysis } from './flow';
import {
  adjustEnclosingAncestors,
  areGroupMembersAligned,
  directChildrenOfParent,
  getLayoutTreeIndex,
  isOneWaySerialPair,
  LAYOUT_NESTED_H_GAP,
  LAYOUT_NESTED_V_GAP,
  LAYOUT_TOP_H_GAP,
  LAYOUT_TOP_V_GAP,
  type LayoutTreeIndex,
  normalizeOrigin,
  pushOverlappingSiblings,
  rectOfItem,
  shiftSubtree,
  stampBlockAt,
} from './layoutGeom';
import { geoSignature } from './leafReshape';
import { groupHeaderHeight, type Layout, type Rect, zoneMinWidth } from './metrics';
import type { RailEvaluator } from './routerHook';
import {
  addToMapList,
  checkStructure,
  cloneLayout,
  DEFAULT_RULE_CONFIG,
  iconHistogram,
} from './selectionRule';
import { arrangePairedSharedBridges } from './sharedBridgeArrange';
import type {
  Block,
  buildSingleZoneBlock,
  ColumnLayout,
  computeFlipMetadata,
  NestedBlockBuilder,
} from './zoneBlocks';
import { findSharedBridgesForPairs } from './zoneRoles';

export interface TemplateNodeSlot {
  readonly slotId: string;
  readonly parentSlotId: string;
  readonly icon: string;
  mount?: NodeMount;
  readonly memberNodes: Map<string, string>;
}

export interface TemplateGroupSlot {
  readonly slotId: string;
  readonly parentSlotId: string | undefined;
  readonly memberGroups: Map<string, string>;
  readonly childGroupSlots: TemplateGroupSlot[];
  readonly nodeSlots: TemplateNodeSlot[];
}

export interface LikeClassMapping {
  readonly rootSlot: TemplateGroupSlot;
  readonly groupSlotByActual: Map<string, TemplateGroupSlot>;
  readonly nodeSlotByActual: Map<string, TemplateNodeSlot>;
  readonly ownerMemberByGroup: Map<string, string>;
  readonly ownerMemberByNode: Map<string, string>;
}

export interface LikeClass {
  readonly id: string;
  /** Member group IDs: anchor target first, then declaration order. */
  readonly members: readonly string[];
  /** Shared parent group ID (`null` for top-level), or `undefined` if members have different parents. */
  readonly parentId: string | null | undefined;
  /** True when all members share a parent and do not form a strictly one-way serial pipeline. */
  readonly isParallelSiblings: boolean;
  readonly maxDepth: number;
  readonly mapping: LikeClassMapping;
}

export interface LikeBlockBuilders {
  readonly columnLayout: ColumnLayout;
  readonly buildNested: NestedBlockBuilder;
  readonly buildSingle: typeof buildSingleZoneBlock;
  readonly computeFlip: typeof computeFlipMetadata;
}

interface DirectedEdgeInfo {
  readonly from: string;
  readonly to: string;
  readonly animate: boolean;
  readonly solid: boolean;
}

interface DocLikeIndex {
  readonly groupById: Map<string, DavGroup>;
  readonly nodeById: Map<string, DavNode>;
  readonly groupDeclIdx: Map<string, number>;
  readonly nodeDeclIdx: Map<string, number>;
  readonly directNodes: Map<string, DavNode[]>;
  readonly childGroups: Map<string, string[]>;
  readonly descNodes: Map<string, DavNode[]>;
  readonly descGroups: Map<string, string[]>;
  readonly edges: DirectedEdgeInfo[];
  readonly outByNode: Map<string, DirectedEdgeInfo[]>;
  readonly inByNode: Map<string, DirectedEdgeInfo[]>;
}

const likeClassCache = new WeakMap<DavDocument, readonly LikeClass[]>();
const likeProtectedNodeCache = new WeakMap<DavDocument, ReadonlySet<string>>();
const likeMemberGroupCache = new WeakMap<DavDocument, ReadonlySet<string>>();
const likeBlockCache = new WeakMap<DavDocument, Map<string, Map<string, Block>>>();

/** Fast check: true iff at least one group in `doc` declares a `like` target. */
export function hasLikeGroups(doc: DavDocument): boolean {
  for (let i = 0; i < doc.groups.length; i++) {
    if (doc.groups[i]?.like !== undefined) return true;
  }
  return false;
}

function buildDocLikeIndex(doc: DavDocument): DocLikeIndex {
  const groupById = new Map<string, DavGroup>();
  const groupDeclIdx = new Map<string, number>();
  const directNodes = new Map<string, DavNode[]>();
  const childGroups = new Map<string, string[]>();
  const descNodes = new Map<string, DavNode[]>();
  const descGroups = new Map<string, string[]>();

  for (let i = 0; i < doc.groups.length; i++) {
    const g = doc.groups[i] as DavGroup;
    groupById.set(g.id, g);
    groupDeclIdx.set(g.id, i);
    directNodes.set(g.id, []);
    childGroups.set(g.id, []);
    descNodes.set(g.id, []);
    descGroups.set(g.id, [g.id]);
  }
  for (const g of doc.groups) {
    if (g.parentId !== undefined && groupById.has(g.parentId)) {
      childGroups.get(g.parentId)?.push(g.id);
      for (
        let p: string | undefined = g.parentId;
        p !== undefined;
        p = groupById.get(p)?.parentId
      ) {
        descGroups.get(p)?.push(g.id);
      }
    }
  }

  const nodeById = new Map<string, DavNode>();
  const nodeDeclIdx = new Map<string, number>();
  for (let i = 0; i < doc.nodes.length; i++) {
    const n = doc.nodes[i] as DavNode;
    nodeById.set(n.id, n);
    nodeDeclIdx.set(n.id, i);
    if (n.parentId !== undefined && groupById.has(n.parentId)) {
      directNodes.get(n.parentId)?.push(n);
      for (
        let p: string | undefined = n.parentId;
        p !== undefined;
        p = groupById.get(p)?.parentId
      ) {
        descNodes.get(p)?.push(n);
      }
    }
  }

  const edgeMap = new Map<string, { from: string; to: string; animate: boolean; solid: boolean }>();
  const addEdge = (from: string, to: string, animate: boolean, solid: boolean) => {
    if (from === to) return;
    const k = `${from}\0${to}`;
    const cur = edgeMap.get(k);
    if (!cur) edgeMap.set(k, { from, to, animate, solid });
    else {
      if (animate) cur.animate = true;
      if (solid) cur.solid = true;
    }
  };
  for (const st of doc.steps) {
    for (const a of st.animations) {
      addEdge(a.from, a.to, true, a.style === 'solid');
      if (a.direction === 'bidirectional') addEdge(a.to, a.from, true, a.style === 'solid');
    }
    for (const s of st.statics) {
      addEdge(s.from, s.to, false, s.style === 'solid');
      if (s.direction === 'bidirectional') addEdge(s.to, s.from, false, s.style === 'solid');
    }
  }
  const edges = [...edgeMap.values()];
  const outByNode = new Map<string, DirectedEdgeInfo[]>();
  const inByNode = new Map<string, DirectedEdgeInfo[]>();
  for (const e of edges) {
    addToMapList(outByNode, e.from, e);
    addToMapList(inByNode, e.to, e);
  }

  return {
    groupById,
    nodeById,
    groupDeclIdx,
    nodeDeclIdx,
    directNodes,
    childGroups,
    descNodes,
    descGroups,
    edges,
    outByNode,
    inByNode,
  };
}

function isAncestorOf(
  groupById: ReadonlyMap<string, DavGroup>,
  anc: string,
  desc: string,
): boolean {
  for (let p = groupById.get(desc)?.parentId; p !== undefined; p = groupById.get(p)?.parentId) {
    if (p === anc) return true;
  }
  return false;
}

function groupDepth(groupById: ReadonlyMap<string, DavGroup>, id: string): number {
  let d = 0;
  for (let p = groupById.get(id)?.parentId; p !== undefined; p = groupById.get(p)?.parentId) d++;
  return d;
}

/**
 * Exact small assignment solver maximizing `(matchedCount, totalScore, -inversions, -absRankDiff)`.
 * Guarantees 100% deterministic, ID-independent optimal matching with declaration order tie-break.
 */
function solveOptimalAssignment(
  nRows: number,
  nCols: number,
  scoreMatrix: readonly (readonly number[])[],
): Array<readonly [number, number]> {
  if (nRows === 0 || nCols === 0) return [];
  if (nRows <= 8 && nCols <= 8) {
    let bestCount = -1;
    let bestScore = Number.NEGATIVE_INFINITY;
    let bestInv = Number.POSITIVE_INFINITY;
    let bestDiff = Number.POSITIVE_INFINITY;
    let bestPairs: Array<readonly [number, number]> = [];

    const chosenCol = new Int32Array(nRows).fill(-1);
    const dfs = (
      row: number,
      usedMask: number,
      count: number,
      score: number,
      inv: number,
      diff: number,
    ): void => {
      // Upper bound on remaining matches
      let avail = 0;
      for (let c = 0; c < nCols; c++) if ((usedMask & (1 << c)) === 0) avail++;
      if (count + Math.min(nRows - row, avail) < bestCount) return;

      if (row === nRows) {
        const better =
          count > bestCount ||
          (count === bestCount &&
            (score > bestScore ||
              (score === bestScore && (inv < bestInv || (inv === bestInv && diff < bestDiff)))));
        if (better) {
          bestCount = count;
          bestScore = score;
          bestInv = inv;
          bestDiff = diff;
          bestPairs = [];
          for (let r = 0; r < nRows; r++) {
            const c = chosenCol[r] as number;
            if (c >= 0) bestPairs.push([r, c]);
          }
        }
        return;
      }

      const rowScores = scoreMatrix[row] as readonly number[];
      // Try assigning row -> col
      for (let c = 0; c < nCols; c++) {
        if ((usedMask & (1 << c)) !== 0) continue;
        const s = rowScores[c] as number;
        if (s === Number.NEGATIVE_INFINITY) continue;
        let addInv = 0;
        for (let pr = 0; pr < row; pr++) {
          const pc = chosenCol[pr] as number;
          if (pc > c) addInv++;
        }
        chosenCol[row] = c;
        dfs(
          row + 1,
          usedMask | (1 << c),
          count + 1,
          score + s,
          inv + addInv,
          diff + Math.abs(row - c),
        );
      }
      // Also allow leaving row unmatched when columns are fewer or some pairs are disallowed
      chosenCol[row] = -1;
      dfs(row + 1, usedMask, count, score, inv, diff);
    };
    dfs(0, 0, 0, 0, 0, 0);
    return bestPairs;
  }

  // Greedy fallback for unusually large same-icon buckets (> 8)
  const cands: Array<{ r: number; c: number; s: number }> = [];
  for (let r = 0; r < nRows; r++) {
    const rowScores = scoreMatrix[r] as readonly number[];
    for (let c = 0; c < nCols; c++) {
      const s = rowScores[c] as number;
      if (s !== Number.NEGATIVE_INFINITY) cands.push({ r, c, s });
    }
  }
  cands.sort(
    (p, q) => q.s - p.s || Math.abs(p.r - p.c) - Math.abs(q.r - q.c) || p.r - q.r || p.c - q.c,
  );
  const usedR = new Set<number>();
  const usedC = new Set<number>();
  const out: Array<readonly [number, number]> = [];
  for (const item of cands) {
    if (usedR.has(item.r) || usedC.has(item.c)) continue;
    usedR.add(item.r);
    usedC.add(item.c);
    out.push([item.r, item.c]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out;
}

function buildLikeClassMapping(
  doc: DavDocument,
  idx: DocLikeIndex,
  members: readonly string[],
): LikeClassMapping {
  let nextGroupSlotNum = 0;
  let nextNodeSlotNum = 0;

  const groupSlotByActual = new Map<string, TemplateGroupSlot>();
  const nodeSlotByActual = new Map<string, TemplateNodeSlot>();
  const ownerMemberByGroup = new Map<string, string>();
  const ownerMemberByNode = new Map<string, string>();

  const anchorId = members[0] as string;
  const slotPrefix = '__like_slot';

  const registerSubtreeAsNewSlots = (
    memberRootId: string,
    actualGroupId: string,
    parentSlotId: string | undefined,
  ): TemplateGroupSlot => {
    const slotId = `${slotPrefix}_g_${nextGroupSlotNum++}`;
    const slot: TemplateGroupSlot = {
      slotId,
      parentSlotId,
      memberGroups: new Map([[memberRootId, actualGroupId]]),
      childGroupSlots: [],
      nodeSlots: [],
    };
    groupSlotByActual.set(actualGroupId, slot);
    ownerMemberByGroup.set(actualGroupId, memberRootId);

    for (const n of idx.directNodes.get(actualGroupId) ?? []) {
      const nSlotId = `${slotPrefix}_n_${nextNodeSlotNum++}`;
      const nSlot: TemplateNodeSlot = {
        slotId: nSlotId,
        parentSlotId: slotId,
        icon: n.icon.toLowerCase(),
        ...(n.mount ? { mount: n.mount } : {}),
        memberNodes: new Map([[memberRootId, n.id]]),
      };
      slot.nodeSlots.push(nSlot);
      nodeSlotByActual.set(n.id, nSlot);
      ownerMemberByNode.set(n.id, memberRootId);
    }

    for (const chG of idx.childGroups.get(actualGroupId) ?? []) {
      slot.childGroupSlots.push(registerSubtreeAsNewSlots(memberRootId, chG, slotId));
    }
    return slot;
  };

  const rootSlot = registerSubtreeAsNewSlots(anchorId, anchorId, undefined);

  // Precompute all explicit `like` pairs across groups for locking nested explicit child `like`
  const explicitLikeUndirected = new Map<string, Set<string>>();
  for (const g of doc.groups) {
    if (g.like !== undefined && idx.groupById.has(g.like)) {
      let s1 = explicitLikeUndirected.get(g.id);
      if (!s1) {
        s1 = new Set();
        explicitLikeUndirected.set(g.id, s1);
      }
      s1.add(g.like);
      let s2 = explicitLikeUndirected.get(g.like);
      if (!s2) {
        s2 = new Set();
        explicitLikeUndirected.set(g.like, s2);
      }
      s2.add(g.id);
    }
  }

  const extNeighborsOfGroupSubtree = (gid: string): Set<string> => {
    const inside = new Set<string>([
      ...(idx.descNodes.get(gid) ?? []).map((n) => n.id),
      ...(idx.descGroups.get(gid) ?? []),
    ]);
    const ext = new Set<string>();
    for (const id of inside) {
      for (const e of idx.outByNode.get(id) ?? []) if (!inside.has(e.to)) ext.add(`out:${e.to}`);
      for (const e of idx.inByNode.get(id) ?? []) if (!inside.has(e.from)) ext.add(`in:${e.from}`);
    }
    return ext;
  };

  const templateSlotIconHist = (gSlot: TemplateGroupSlot): Map<string, number> => {
    const counts = new Map<string, number>();
    const walk = (s: TemplateGroupSlot) => {
      for (const ns of s.nodeSlots) counts.set(ns.icon, (counts.get(ns.icon) ?? 0) + 1);
      for (const cs of s.childGroupSlots) walk(cs);
    };
    walk(gSlot);
    return counts;
  };

  const histJaccard = (
    a: ReadonlyMap<string, number>,
    b: ReadonlyMap<string, number>,
  ): readonly [number, number] => {
    let inter = 0;
    let union = 0;
    for (const k of new Set<string>([...a.keys(), ...b.keys()])) {
      const va = a.get(k) ?? 0;
      const vb = b.get(k) ?? 0;
      inter += Math.min(va, vb);
      union += Math.max(va, vb);
    }
    return [union === 0 ? 0 : inter / union, inter];
  };

  // Match each subsequent member into the growing union template tree
  for (let mIdx = 1; mIdx < members.length; mIdx++) {
    const memberRootId = members[mIdx] as string;
    const memberNodeSet = new Set((idx.descNodes.get(memberRootId) ?? []).map((n) => n.id));
    const memberGroupSet = new Set(idx.descGroups.get(memberRootId) ?? []);
    const isInsideMember = (id: string) => memberNodeSet.has(id) || memberGroupSet.has(id);

    const matchedGroupPairs: Array<readonly [TemplateGroupSlot, string]> = [];

    const matchChildGroupsRecursive = (tplSlot: TemplateGroupSlot, actualGroupId: string): void => {
      tplSlot.memberGroups.set(memberRootId, actualGroupId);
      groupSlotByActual.set(actualGroupId, tplSlot);
      ownerMemberByGroup.set(actualGroupId, memberRootId);
      matchedGroupPairs.push([tplSlot, actualGroupId]);

      const tplChildren = tplSlot.childGroupSlots;
      const candChildren = idx.childGroups.get(actualGroupId) ?? [];
      if (candChildren.length === 0) return;

      if (tplChildren.length === 0) {
        for (const chG of candChildren) {
          tplChildren.push(registerSubtreeAsNewSlots(memberRootId, chG, tplSlot.slotId));
        }
        return;
      }

      const tplHists = tplChildren.map((c) => templateSlotIconHist(c));
      const tplExts = tplChildren.map((c) => {
        const s = new Set<string>();
        for (const mg of c.memberGroups.values()) {
          for (const k of extNeighborsOfGroupSubtree(mg)) s.add(k);
        }
        return s;
      });
      const candHists = candChildren.map((cid) => iconHistogram(idx.descNodes.get(cid) ?? []));
      const candExts = candChildren.map((cid) => extNeighborsOfGroupSubtree(cid));

      const scoreMatrix: number[][] = [];
      for (let r = 0; r < tplChildren.length; r++) {
        const tChild = tplChildren[r] as TemplateGroupSlot;
        const row: number[] = [];
        for (let c = 0; c < candChildren.length; c++) {
          const cid = candChildren[c] as string;
          const explicitPeers = explicitLikeUndirected.get(cid);
          const isExplicit =
            explicitPeers !== undefined &&
            [...tChild.memberGroups.values()].some((mg) => explicitPeers.has(mg));
          if (isExplicit) {
            row.push(100_000);
            continue;
          }
          const [jac, inter] = histJaccard(
            tplHists[r] as Map<string, number>,
            candHists[c] as Map<string, number>,
          );
          let extShared = 0;
          for (const k of candExts[c] as Set<string>) {
            if ((tplExts[r] as Set<string>).has(k)) extShared++;
          }
          const tEmpty = (tplHists[r] as Map<string, number>).size === 0;
          const cEmpty = (candHists[c] as Map<string, number>).size === 0;
          if (!tEmpty && !cEmpty && inter === 0 && extShared === 0) {
            row.push(Number.NEGATIVE_INFINITY);
            continue;
          }
          let iconBonus = 0;
          const cIcon = idx.groupById.get(cid)?.icon;
          const tIcons = [...tChild.memberGroups.values()]
            .map((mg) => idx.groupById.get(mg)?.icon)
            .filter((ic): ic is IconName => ic !== undefined);
          if (cIcon && tIcons.length > 0) {
            iconBonus = tIcons.includes(cIcon) ? 40 : -20;
          }
          row.push(
            Math.round(jac * 1000) + extShared * 50 + iconBonus + (tEmpty && cEmpty ? 10 : 0),
          );
        }
        scoreMatrix.push(row);
      }

      const pairs = solveOptimalAssignment(tplChildren.length, candChildren.length, scoreMatrix);
      const matchedCandToTplSlot = new Map<number, TemplateGroupSlot>();
      for (const [r, c] of pairs) {
        matchedCandToTplSlot.set(c, tplChildren[r] as TemplateGroupSlot);
      }

      // Recurse into matched child groups
      for (const [r, c] of pairs) {
        matchChildGroupsRecursive(tplChildren[r] as TemplateGroupSlot, candChildren[c] as string);
      }

      // Insert unmatched candidate child groups as new union slots near their preceding sibling
      for (let c = 0; c < candChildren.length; c++) {
        if (matchedCandToTplSlot.has(c)) continue;
        const chG = candChildren[c] as string;
        const newSlot = registerSubtreeAsNewSlots(memberRootId, chG, tplSlot.slotId);
        let insertAt = tplChildren.length;
        for (let pc = c - 1; pc >= 0; pc--) {
          const prevSlot = matchedCandToTplSlot.get(pc);
          if (prevSlot !== undefined) {
            const idxInTpl = tplChildren.indexOf(prevSlot);
            if (idxInTpl >= 0) insertAt = Math.min(tplChildren.length, idxInTpl + 1);
            break;
          }
        }
        tplChildren.splice(insertAt, 0, newSlot);
      }
    };

    matchChildGroupsRecursive(rootSlot, memberRootId);

    // Step 2: Match direct nodes across all matched groups (Icon + Connectivity + Declaration Order)
    const assignedNodeSlot = new Map<string, TemplateNodeSlot>();
    interface PendingBucket {
      readonly tplSlot: TemplateGroupSlot;
      readonly tplList: TemplateNodeSlot[];
      readonly candList: DavNode[];
    }
    const pendingBuckets: PendingBucket[] = [];

    for (const [tplSlot, actualGroupId] of matchedGroupPairs) {
      const candDirect = idx.directNodes.get(actualGroupId) ?? [];
      const tplByIcon = new Map<string, TemplateNodeSlot[]>();
      const candByIcon = new Map<string, DavNode[]>();
      for (const ns of tplSlot.nodeSlots) addToMapList(tplByIcon, ns.icon, ns);
      for (const n of candDirect) addToMapList(candByIcon, n.icon.toLowerCase(), n);

      for (const [ic, candList] of candByIcon) {
        const tplList = tplByIcon.get(ic);
        if (!tplList || tplList.length === 0) continue;
        if (tplList.length === 1 && candList.length === 1) {
          assignedNodeSlot.set((candList[0] as DavNode).id, tplList[0] as TemplateNodeSlot);
        } else {
          pendingBuckets.push({ tplSlot, tplList, candList });
        }
      }
    }

    // Precompute neighbor signatures for template slots from their already-registered member nodes
    const tplExtSigs = (ns: TemplateNodeSlot): Map<string, boolean> => {
      const out = new Map<string, boolean>();
      for (const [mRoot, nid] of ns.memberNodes) {
        const mNodes = new Set(idx.descNodes.get(mRoot)?.map((n) => n.id) ?? []);
        const mGroups = new Set(idx.descGroups.get(mRoot) ?? []);
        const inM = (id: string) => mNodes.has(id) || mGroups.has(id);
        for (const e of idx.outByNode.get(nid) ?? []) {
          if (!inM(e.to)) {
            const k = `out:${e.to}`;
            out.set(k, Boolean(out.get(k)) || e.animate);
          }
        }
        for (const e of idx.inByNode.get(nid) ?? []) {
          if (!inM(e.from)) {
            const k = `in:${e.from}`;
            out.set(k, Boolean(out.get(k)) || e.animate);
          }
        }
      }
      return out;
    };

    const tplPartnerSlots = (ns: TemplateNodeSlot): Set<string> => {
      const out = new Set<string>();
      for (const [mRoot, nid] of ns.memberNodes) {
        const mNodes = new Set(idx.descNodes.get(mRoot)?.map((n) => n.id) ?? []);
        for (const e of idx.outByNode.get(nid) ?? []) {
          if (mNodes.has(e.to)) {
            const pSlot = nodeSlotByActual.get(e.to);
            if (pSlot) out.add(`out:${pSlot.slotId}`);
          }
        }
        for (const e of idx.inByNode.get(nid) ?? []) {
          if (mNodes.has(e.from)) {
            const pSlot = nodeSlotByActual.get(e.from);
            if (pSlot) out.add(`in:${pSlot.slotId}`);
          }
        }
      }
      return out;
    };

    const tplIconNeighBag = (ns: TemplateNodeSlot): Map<string, number> => {
      // Use the first (anchor-most) member node mapped to this slot for clean multiset comparison
      const firstEntry = ns.memberNodes.entries().next().value;
      const bag = new Map<string, number>();
      if (!firstEntry) return bag;
      const [mRoot, nid] = firstEntry;
      const mNodes = new Set(idx.descNodes.get(mRoot)?.map((n) => n.id) ?? []);
      for (const e of idx.outByNode.get(nid) ?? []) {
        if (mNodes.has(e.to)) {
          const ic = idx.nodeById.get(e.to)?.icon.toLowerCase();
          if (ic) bag.set(`out:${ic}`, (bag.get(`out:${ic}`) ?? 0) + 1);
        }
      }
      for (const e of idx.inByNode.get(nid) ?? []) {
        if (mNodes.has(e.from)) {
          const ic = idx.nodeById.get(e.from)?.icon.toLowerCase();
          if (ic) bag.set(`in:${ic}`, (bag.get(`in:${ic}`) ?? 0) + 1);
        }
      }
      return bag;
    };

    const candNodeFeatures = (nid: string) => {
      const ext = new Map<string, boolean>();
      const iconBag = new Map<string, number>();
      for (const e of idx.outByNode.get(nid) ?? []) {
        if (!isInsideMember(e.to)) {
          const k = `out:${e.to}`;
          ext.set(k, Boolean(ext.get(k)) || e.animate);
        } else if (memberNodeSet.has(e.to)) {
          const ic = idx.nodeById.get(e.to)?.icon.toLowerCase();
          if (ic) iconBag.set(`out:${ic}`, (iconBag.get(`out:${ic}`) ?? 0) + 1);
        }
      }
      for (const e of idx.inByNode.get(nid) ?? []) {
        if (!isInsideMember(e.from)) {
          const k = `in:${e.from}`;
          ext.set(k, Boolean(ext.get(k)) || e.animate);
        } else if (memberNodeSet.has(e.from)) {
          const ic = idx.nodeById.get(e.from)?.icon.toLowerCase();
          if (ic) iconBag.set(`in:${ic}`, (iconBag.get(`in:${ic}`) ?? 0) + 1);
        }
      }
      return { ext, iconBag };
    };

    // 2 iterative connectivity refinement passes
    for (let pass = 0; pass < 2; pass++) {
      for (const bucket of pendingBuckets) {
        const { tplList, candList } = bucket;
        const scoreMatrix: number[][] = [];
        for (let r = 0; r < tplList.length; r++) {
          const ns = tplList[r] as TemplateNodeSlot;
          const tExt = tplExtSigs(ns);
          const tPartners = tplPartnerSlots(ns);
          const tIcons = tplIconNeighBag(ns);
          const row: number[] = [];
          for (let c = 0; c < candList.length; c++) {
            const cn = candList[c] as DavNode;
            const cf = candNodeFeatures(cn.id);
            let score = 0;
            // 1. Shared external neighbors (ID-independent equality)
            for (const [k, cAnim] of cf.ext) {
              const tAnim = tExt.get(k);
              if (tAnim !== undefined) score += tAnim === cAnim ? 30 : 20;
            }
            // 2. Already-matched internal partner slots
            for (const e of idx.outByNode.get(cn.id) ?? []) {
              if (memberNodeSet.has(e.to)) {
                const ps = assignedNodeSlot.get(e.to);
                if (ps && tPartners.has(`out:${ps.slotId}`)) score += 30;
              }
            }
            for (const e of idx.inByNode.get(cn.id) ?? []) {
              if (memberNodeSet.has(e.from)) {
                const ps = assignedNodeSlot.get(e.from);
                if (ps && tPartners.has(`in:${ps.slotId}`)) score += 30;
              }
            }
            // 3. Internal neighbor-icon multiset similarity (penalize unmatched extra neighbor icons)
            for (const k of new Set<string>([...tIcons.keys(), ...cf.iconBag.keys()])) {
              const tv = tIcons.get(k) ?? 0;
              const cv = cf.iconBag.get(k) ?? 0;
              const shared = Math.min(tv, cv);
              const extra = Math.abs(tv - cv);
              score += shared * 10 - extra * 6;
            }
            // 4. Mount mode agreement
            if ((ns.mount ?? '') === (cn.mount ?? '')) score += 100;
            row.push(score);
          }
          scoreMatrix.push(row);
        }
        const pairs = solveOptimalAssignment(tplList.length, candList.length, scoreMatrix);
        // Clear previous pass assignments for this bucket before setting updated ones
        for (const cn of candList) assignedNodeSlot.delete(cn.id);
        for (const [r, c] of pairs) {
          assignedNodeSlot.set((candList[c] as DavNode).id, tplList[r] as TemplateNodeSlot);
        }
      }
    }

    // Commit matched nodes and insert unmatched extra nodes as new union slots
    for (const [tplSlot, actualGroupId] of matchedGroupPairs) {
      const candDirect = idx.directNodes.get(actualGroupId) ?? [];
      for (let i = 0; i < candDirect.length; i++) {
        const cn = candDirect[i] as DavNode;
        const matchedSlot = assignedNodeSlot.get(cn.id);
        if (matchedSlot) {
          matchedSlot.memberNodes.set(memberRootId, cn.id);
          if (!matchedSlot.mount && cn.mount) matchedSlot.mount = cn.mount;
          nodeSlotByActual.set(cn.id, matchedSlot);
          ownerMemberByNode.set(cn.id, memberRootId);
        } else {
          const nSlotId = `${slotPrefix}_n_${nextNodeSlotNum++}`;
          const newSlot: TemplateNodeSlot = {
            slotId: nSlotId,
            parentSlotId: tplSlot.slotId,
            icon: cn.icon.toLowerCase(),
            ...(cn.mount ? { mount: cn.mount } : {}),
            memberNodes: new Map([[memberRootId, cn.id]]),
          };
          // Insert right after the previous matched sibling's slot to preserve declaration order
          let insertAt = tplSlot.nodeSlots.length;
          for (let pi = i - 1; pi >= 0; pi--) {
            const prevNode = candDirect[pi] as DavNode;
            const prevSlot = nodeSlotByActual.get(prevNode.id);
            if (prevSlot) {
              const idxInTpl = tplSlot.nodeSlots.indexOf(prevSlot);
              if (idxInTpl >= 0) insertAt = Math.min(tplSlot.nodeSlots.length, idxInTpl + 1);
              break;
            }
          }
          tplSlot.nodeSlots.splice(insertAt, 0, newSlot);
          nodeSlotByActual.set(cn.id, newSlot);
          ownerMemberByNode.set(cn.id, memberRootId);
        }
      }
    }
  }

  return {
    rootSlot,
    groupSlotByActual,
    nodeSlotByActual,
    ownerMemberByGroup,
    ownerMemberByNode,
  };
}

/**
 * Resolves all valid `like` equivalence classes in `doc`, sorted bottom-up by nesting depth.
 * Cached per `DavDocument` via WeakMap; returns `[]` immediately when no group uses `like`.
 */
export function resolveLikeClasses(doc: DavDocument): readonly LikeClass[] {
  if (!hasLikeGroups(doc)) return [];
  const cached = likeClassCache.get(doc);
  if (cached !== undefined) return cached;

  const idx = buildDocLikeIndex(doc);
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (uf.get(r) !== undefined && uf.get(r) !== r) r = uf.get(r) as string;
    let cur = x;
    while (cur !== r) {
      const nxt = uf.get(cur) as string;
      uf.set(cur, r);
      cur = nxt;
    }
    return r;
  };
  const unite = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) uf.set(rb, ra);
  };

  const validOutgoingLike = new Set<string>();
  const referencedCount = new Map<string, number>();
  for (const g of doc.groups) {
    if (g.like === undefined) continue;
    const target = g.like;
    if (!idx.groupById.has(target)) continue;
    if (
      target === g.id ||
      isAncestorOf(idx.groupById, g.id, target) ||
      isAncestorOf(idx.groupById, target, g.id)
    ) {
      continue;
    }
    if (!uf.has(g.id)) uf.set(g.id, g.id);
    if (!uf.has(target)) uf.set(target, target);
    unite(g.id, target);
    validOutgoingLike.add(g.id);
    referencedCount.set(target, (referencedCount.get(target) ?? 0) + 1);
  }

  const comps = new Map<string, string[]>();
  for (const id of uf.keys()) addToMapList(comps, find(id), id);

  // Order each component: anchor first (no outgoing `like` preferred, then most referenced, then most nodes, then declIdx)
  const rawClasses: Array<{ members: string[]; maxDepth: number; depth: number }> = [];
  for (const memberIds of comps.values()) {
    if (memberIds.length < 2) continue;
    // Ensure no member is an ancestor of another (can happen via indirect chains across levels)
    const cleanMembers = memberIds.filter(
      (id) => !memberIds.some((other) => other !== id && isAncestorOf(idx.groupById, other, id)),
    );
    if (cleanMembers.length < 2) continue;
    cleanMembers.sort((a, b) => {
      const aRoot = validOutgoingLike.has(a) ? 1 : 0;
      const bRoot = validOutgoingLike.has(b) ? 1 : 0;
      if (aRoot !== bRoot) return aRoot - bRoot;
      const aRef = referencedCount.get(a) ?? 0;
      const bRef = referencedCount.get(b) ?? 0;
      if (aRef !== bRef) return bRef - aRef;
      const aDecl = idx.groupDeclIdx.get(a) ?? 0;
      const bDecl = idx.groupDeclIdx.get(b) ?? 0;
      return aDecl - bDecl;
    });
    // Keep anchor at [0] and sort remaining members by declaration order
    const [anchor, ...rest] = cleanMembers;
    rest.sort((a, b) => (idx.groupDeclIdx.get(a) ?? 0) - (idx.groupDeclIdx.get(b) ?? 0));
    const ordered = [anchor as string, ...rest];
    const depths = ordered.map((id) => groupDepth(idx.groupById, id));
    rawClasses.push({
      members: ordered,
      maxDepth: Math.max(...depths),
      depth: Math.min(...depths),
    });
  }

  // Filter out child-level classes fully subsumed by an ancestor `like` class (1 member per distinct outer member)
  const subsumed = new Set<number>();
  for (let i = 0; i < rawClasses.length; i++) {
    const inner = rawClasses[i] as (typeof rawClasses)[number];
    for (let j = 0; j < rawClasses.length; j++) {
      if (i === j) continue;
      const outer = rawClasses[j] as (typeof rawClasses)[number];
      if (outer.depth >= inner.depth) continue;
      const outerOwners = new Set<string>();
      let allInside = true;
      for (const mid of inner.members) {
        const owner = outer.members.find((om) => isAncestorOf(idx.groupById, om, mid));
        if (!owner || outerOwners.has(owner)) {
          allInside = false;
          break;
        }
        outerOwners.add(owner);
      }
      if (allInside) {
        subsumed.add(i);
        break;
      }
    }
  }

  const kept = rawClasses.filter((_, i) => !subsumed.has(i));
  // Bottom-up order (deepest first)
  kept.sort(
    (a, b) =>
      b.maxDepth - a.maxDepth ||
      (idx.groupDeclIdx.get(a.members[0] as string) ?? 0) -
        (idx.groupDeclIdx.get(b.members[0] as string) ?? 0),
  );

  const out: LikeClass[] = [];
  for (const item of kept) {
    const firstPar = idx.groupById.get(item.members[0] as string)?.parentId ?? null;
    const sameParent = item.members.every(
      (id) => (idx.groupById.get(id)?.parentId ?? null) === firstPar,
    );
    let isParallelSiblings = sameParent;
    if (isParallelSiblings) {
      for (let a = 0; a < item.members.length && isParallelSiblings; a++) {
        for (let b = a + 1; b < item.members.length; b++) {
          if (isOneWaySerialPair(doc, item.members[a] as string, item.members[b] as string)) {
            isParallelSiblings = false;
            break;
          }
        }
      }
    }
    const mapping = buildLikeClassMapping(doc, idx, item.members);
    out.push({
      id: item.members[0] as string,
      members: item.members,
      parentId: sameParent ? firstPar : undefined,
      isParallelSiblings,
      maxDepth: item.maxDepth,
      mapping,
    });
  }

  likeClassCache.set(doc, out);
  return out;
}

/** Set of all node IDs belonging to any `like` class subtree (protected from solo straightening). */
export function likeProtectedNodes(doc: DavDocument): ReadonlySet<string> {
  if (!hasLikeGroups(doc)) return new Set();
  const hit = likeProtectedNodeCache.get(doc);
  if (hit !== undefined) return hit;
  const out = new Set<string>();
  for (const cls of resolveLikeClasses(doc)) {
    for (const nid of cls.mapping.nodeSlotByActual.keys()) out.add(nid);
  }
  likeProtectedNodeCache.set(doc, out);
  return out;
}

/** Set of all group IDs belonging to any `like` class (root members and matched nested groups). */
export function likeMemberGroups(doc: DavDocument): ReadonlySet<string> {
  if (!hasLikeGroups(doc)) return new Set();
  const hit = likeMemberGroupCache.get(doc);
  if (hit !== undefined) return hit;
  const out = new Set<string>();
  for (const cls of resolveLikeClasses(doc)) {
    for (const gid of cls.mapping.groupSlotByActual.keys()) out.add(gid);
  }
  likeMemberGroupCache.set(doc, out);
  return out;
}

/**
 * Builds the canonical union-template `Block` for `cls` ONCE and instantiates a matching `Block`
 * for every member of `cls` (identical frame width/height, identical relative coords for matched
 * nodes and child groups, leaving missing nodes/subgroups cleanly empty).
 */
export function getLikeTemplateBlocks(
  doc: DavDocument,
  cls: LikeClass,
  builders: LikeBlockBuilders,
): Map<string, Block> {
  let docMap = likeBlockCache.get(doc);
  if (!docMap) {
    docMap = new Map();
    likeBlockCache.set(doc, docMap);
  }
  const hit = docMap.get(cls.id);
  if (hit) return hit;

  const groupById = new Map(doc.groups.map((g) => [g.id, g]));
  const nodeById = new Map(doc.nodes.map((n) => [n.id, n]));
  const { rootSlot, nodeSlotByActual, groupSlotByActual, ownerMemberByNode, ownerMemberByGroup } =
    cls.mapping;

  // Build synthetic union document for the template tree
  const unionGroups: DavGroup[] = [];
  const unionNodes: DavNode[] = [];
  const slotRepGroup = new Map<string, { label: string; icon?: IconName }>();

  const pickWidestHeader = (gSlot: TemplateGroupSlot): { label: string; icon?: IconName } => {
    let bestLabel = '';
    let bestIcon: IconName | undefined;
    let bestMinW = -1;
    let bestHdrH = -1;
    for (const gid of gSlot.memberGroups.values()) {
      const g = groupById.get(gid);
      if (!g) continue;
      const mw = zoneMinWidth(g.label, Boolean(g.icon));
      const hh = groupHeaderHeight(g.label, Math.max(mw, 160), Boolean(g.icon));
      if (mw > bestMinW || (mw === bestMinW && hh > bestHdrH)) {
        bestMinW = mw;
        bestHdrH = hh;
        bestLabel = g.label;
        bestIcon = g.icon;
      }
    }
    return bestIcon ? { label: bestLabel, icon: bestIcon } : { label: bestLabel };
  };

  const emitSlots = (gSlot: TemplateGroupSlot, parentSlotId: string | undefined): void => {
    const rep = pickWidestHeader(gSlot);
    slotRepGroup.set(gSlot.slotId, rep);
    // Propagate internal explicit `like` between distinct sibling child slots inside this union template
    let slotLike: string | undefined;
    if (parentSlotId !== undefined) {
      for (const gid of gSlot.memberGroups.values()) {
        const target = groupById.get(gid)?.like;
        if (!target) continue;
        const tSlot = groupSlotByActual.get(target);
        if (tSlot && tSlot.slotId !== gSlot.slotId && tSlot.parentSlotId === parentSlotId) {
          slotLike = tSlot.slotId;
          break;
        }
      }
    }
    const ug: DavGroup = {
      id: gSlot.slotId,
      label: rep.label,
      ...(rep.icon ? { icon: rep.icon } : {}),
      ...(slotLike ? { like: slotLike } : {}),
      ...(parentSlotId ? { parentId: parentSlotId } : {}),
    };
    unionGroups.push(ug);
    for (const ns of gSlot.nodeSlots) {
      const firstNid = ns.memberNodes.values().next().value;
      const firstNode = firstNid ? nodeById.get(firstNid) : undefined;
      const un: DavNode = {
        id: ns.slotId,
        label: firstNode?.label ?? ns.slotId,
        icon: (firstNode?.icon ?? ns.icon) as IconName,
        visible: true,
        parentId: gSlot.slotId,
        ...(ns.mount ? { mount: ns.mount } : {}),
      };
      unionNodes.push(un);
    }
    for (const cs of gSlot.childGroupSlots) {
      emitSlots(cs, gSlot.slotId);
    }
  };
  emitSlots(rootSlot, undefined);

  // Collect union of intra-member edges + synthetic stubs for external endpoints
  const extStubIds = new Map<string, string>();
  const ensureExtStub = (rawKey: string): string => {
    let stub = extStubIds.get(rawKey);
    if (!stub) {
      stub = `__like_ext_${extStubIds.size}`;
      extStubIds.set(rawKey, stub);
      unionNodes.push({ id: stub, label: stub, icon: 'server', visible: true });
    }
    return stub;
  };

  const mapEndpoint = (id: string, ownerMember: string): string | undefined => {
    const ns = nodeSlotByActual.get(id);
    if (ns && ownerMemberByNode.get(id) === ownerMember) return ns.slotId;
    const gs = groupSlotByActual.get(id);
    if (gs && ownerMemberByGroup.get(id) === ownerMember) return gs.slotId;
    // External to this member (could be outside `cls`, or inside another member of `cls`)
    const otherMember = ownerMemberByNode.get(id) ?? ownerMemberByGroup.get(id);
    if (otherMember !== undefined && otherMember !== ownerMember) {
      return ensureExtStub(
        `peer:${nodeSlotByActual.get(id)?.slotId ?? groupSlotByActual.get(id)?.slotId ?? id}`,
      );
    }
    return ensureExtStub(`ext:${id}`);
  };

  const unionSteps: DavStep[] = doc.steps.map((st, sIdx) => {
    const anims: Animation[] = [];
    const statics: StaticLink[] = [];
    const seenAnim = new Set<string>();
    const seenStat = new Set<string>();

    const handleEdge = (
      from: string,
      to: string,
      isAnim: boolean,
      style: 'solid' | 'dashed',
      direction: 'forward' | 'bidirectional',
      label?: string,
    ) => {
      const mFrom = ownerMemberByNode.get(from) ?? ownerMemberByGroup.get(from);
      const mTo = ownerMemberByNode.get(to) ?? ownerMemberByGroup.get(to);
      if (mFrom === undefined && mTo === undefined) return;
      const ownersToEmit = new Set<string>();
      if (mFrom !== undefined) ownersToEmit.add(mFrom);
      if (mTo !== undefined) ownersToEmit.add(mTo);
      for (const om of ownersToEmit) {
        const u = mapEndpoint(from, om);
        const v = mapEndpoint(to, om);
        if (!u || !v) continue;
        // Skip self-loops created only when both endpoints are external stubs
        if (u.startsWith('__like_ext_') && v.startsWith('__like_ext_')) continue;
        const key = `${u}\0${v}\0${style}\0${direction}\0${label ?? ''}`;
        if (isAnim) {
          if (seenAnim.has(key)) continue;
          seenAnim.add(key);
          anims.push({ from: u, to: v, style, direction, parallel: false });
        } else {
          if (seenStat.has(key)) continue;
          seenStat.add(key);
          statics.push({ from: u, to: v, style, direction, ...(label ? { label } : {}) });
        }
      }
    };

    for (const a of st.animations) handleEdge(a.from, a.to, true, a.style, a.direction);
    for (const s of st.statics) handleEdge(s.from, s.to, false, s.style, s.direction, s.label);

    return {
      index: sIdx,
      title: st.title,
      ...(st.secondary ? { secondary: true } : {}),
      description: '',
      focus: [],
      states: [],
      animations: anims,
      statics,
    };
  });

  if (unionSteps.length === 0) {
    unionSteps.push({
      index: 0,
      title: '',
      description: '',
      focus: [],
      states: [],
      animations: [],
      statics: [],
    });
  }

  const unionDoc: DavDocument = {
    title: doc.title,
    groups: unionGroups,
    nodes: unionNodes,
    steps: unionSteps,
  };
  const unionFlow: FlowAnalysis = analyzeFlow(unionDoc);
  const templateBlock: Block =
    rootSlot.childGroupSlots.length > 0
      ? builders.buildNested(unionDoc, rootSlot.slotId, builders.columnLayout, unionFlow, false, 0)
      : builders.buildSingle(
          unionDoc,
          rootSlot.slotId,
          builders.columnLayout,
          undefined,
          undefined,
          undefined,
          unionFlow,
          undefined,
          false,
          0,
        );

  // Unified outer dimensions so every member's label/header fits cleanly with identical W x H
  const repRoot = slotRepGroup.get(rootSlot.slotId) ?? { label: '' };
  let finalW = templateBlock.width;
  for (const mid of cls.members) {
    const g = groupById.get(mid);
    if (g) finalW = Math.max(finalW, zoneMinWidth(g.label, Boolean(g.icon)));
  }
  const padDx = Math.round((finalW - templateBlock.width) / 2);
  const tplHdrH = groupHeaderHeight(repRoot.label, templateBlock.width, Boolean(repRoot.icon));
  let maxHdrH = tplHdrH;
  for (const mid of cls.members) {
    const g = groupById.get(mid);
    if (g) maxHdrH = Math.max(maxHdrH, groupHeaderHeight(g.label, finalW, Boolean(g.icon)));
  }
  const hdrDy = maxHdrH - tplHdrH;
  const finalH = templateBlock.height + hdrDy;
  const finalHead = templateBlock.head + hdrDy;

  const result = new Map<string, Block>();
  for (const mid of cls.members) {
    const groupsMap = new Map<string, Rect>([[mid, { x: 0, y: 0, width: finalW, height: finalH }]]);
    const groupsFlipped = new Map<string, Rect>([
      [mid, { x: 0, y: 0, width: finalW, height: finalH }],
    ]);
    const nodesMap = new Map<string, Rect>();
    const nodeLoopRoom = new Map<string, number>();
    const reflectConst = new Map<string, number>();

    const instantiate = (gSlot: TemplateGroupSlot): void => {
      const actualG = gSlot.memberGroups.get(mid);
      if (!actualG) return;
      if (actualG !== mid) {
        const sr = templateBlock.groups.get(gSlot.slotId);
        if (sr) {
          groupsMap.set(actualG, {
            x: sr.x + padDx,
            y: sr.y + hdrDy,
            width: sr.width,
            height: sr.height,
          });
        }
        const fSr = templateBlock.groupsFlipped.get(gSlot.slotId) ?? sr;
        if (fSr) {
          groupsFlipped.set(actualG, {
            x: fSr.x + padDx,
            y: fSr.y + hdrDy,
            width: fSr.width,
            height: fSr.height,
          });
        }
      }
      for (const ns of gSlot.nodeSlots) {
        const actualN = ns.memberNodes.get(mid);
        if (!actualN) continue;
        const sr = templateBlock.nodes.get(ns.slotId);
        if (sr) {
          nodesMap.set(actualN, {
            x: sr.x + padDx,
            y: sr.y + hdrDy,
            width: sr.width,
            height: sr.height,
          });
          const lr = templateBlock.nodeLoopRoom.get(ns.slotId);
          if (lr !== undefined && lr > 0) nodeLoopRoom.set(actualN, lr);
          // Derive flipped Y reflection constant from the union template (`c + 2 * hdrDy`)
          // so omitted top/bottom nodes never shift a member's flipped coordinates.
          const tplC = templateBlock.reflectConst.get(ns.slotId);
          if (tplC !== undefined) reflectConst.set(actualN, tplC + 2 * hdrDy);
        }
      }
      for (const cs of gSlot.childGroupSlots) instantiate(cs);
    };
    instantiate(rootSlot);

    result.set(mid, {
      id: mid,
      width: finalW,
      height: finalH,
      head: finalHead,
      contentHeight: templateBlock.contentHeight,
      loopRoom: templateBlock.loopRoom,
      nodeLoopRoom,
      // Same-parent classes share one `symmetryGroups` flip unit and flip synchronously;
      // cross-parent cousin classes stay fixed because different parents run separate flip passes.
      flippable: cls.parentId !== undefined && templateBlock.flippable,
      nodes: nodesMap,
      groups: groupsMap,
      groupsFlipped,
      reflectConst,
      ...(templateBlock.recursive ? { recursive: true } : {}),
    });
  }

  docMap.set(cls.id, result);
  return result;
}

/**
 * Replaces `blocks` entries belonging to any `like` class under `parentId` (including cross-parent
 * cousin classes!) with their union-template `Block` instances. Returns same-parent parallel
 * `like` member lists so `nestedZone` can link their symmetry groups.
 */
export function applyLikeTemplatesToBlocks(
  doc: DavDocument,
  blocks: Block[],
  parentId: string | null,
  builders: LikeBlockBuilders,
): Array<readonly string[]> {
  if (!hasLikeGroups(doc)) return [];
  const classes = resolveLikeClasses(doc);
  if (classes.length === 0) return [];

  const idxById = new Map<string, number>();
  for (let i = 0; i < blocks.length; i++) idxById.set((blocks[i] as Block).id, i);

  const parallelGroupsInScope: Array<readonly string[]> = [];
  for (const cls of classes) {
    const present = cls.members.filter((id) => idxById.has(id));
    if (present.length === 0) continue;
    const tplBlocks = getLikeTemplateBlocks(doc, cls, builders);
    for (const id of present) {
      const b = tplBlocks.get(id);
      const bi = idxById.get(id);
      if (b && bi !== undefined) blocks[bi] = b;
    }
    if (cls.isParallelSiblings && cls.parentId === parentId && present.length >= 2) {
      parallelGroupsInScope.push(present);
    }
  }
  return parallelGroupsInScope;
}

// ---------------------------------------------------------------------------
// Synchronized Reshaping (`likeReshapePolicy`, `mirrorLikeClass`) & Binding Enforcement
// ---------------------------------------------------------------------------

export interface LikeReshapePolicy {
  /** Maps each eligible representative container (and its non-conflicting descendant subgroups) to its owning `LikeClass`. */
  readonly repContainerToClass: ReadonlyMap<string, LikeClass>;
  /** Non-representative `like` members + descendants (and all members of disjoint-union classes); excluded from `renderChoose` `containers`. */
  readonly nonRepLocked: ReadonlySet<string>;
  /** Every `like` member group + descendant subgroup (used as `skipGroups` for `alignZeroIntraLeafSlots`). */
  readonly allLocked: ReadonlySet<string>;
}

function memberCoversAllSlots(slot: TemplateGroupSlot, memberId: string): boolean {
  if (!slot.memberGroups.has(memberId)) return false;
  for (const ns of slot.nodeSlots) {
    if (ns.mount === 'border') continue;
    if (!ns.memberNodes.has(memberId)) return false;
  }
  for (const cs of slot.childGroupSlots) {
    if (!memberCoversAllSlots(cs, memberId)) return false;
  }
  return true;
}

/**
 * Selects one full-coverage representative member per `like` class so `renderChoose` can reshape
 * its interior and mirror the exact relative coordinates onto every sibling member via
 * `mirrorLikeClass`, preserving `0.0 px` internal slot parity.
 */
export function likeReshapePolicy(doc: DavDocument): LikeReshapePolicy {
  const repContainerToClass = new Map<string, LikeClass>();
  const nonRepLocked = new Set<string>();
  const allLocked = new Set<string>();
  if (!hasLikeGroups(doc)) return { repContainerToClass, nonRepLocked, allLocked };

  const classes = resolveLikeClasses(doc);
  const geomIdx = getLayoutTreeIndex(doc);

  // Mark every `like` member and all of its descendant groups in `allLocked`.
  for (const cls of classes) {
    for (const mid of cls.members) {
      for (const dg of geomIdx.descGroups.get(mid) ?? [mid]) allLocked.add(dg);
    }
  }

  // Process outer-most classes first so nested inner `like` classes inside a representative stay clean.
  const outerFirst = [...classes].sort((a, b) => a.maxDepth - b.maxDepth);
  const claimedByOuter = new Set<string>();

  for (const cls of outerFirst) {
    const anyClaimed = cls.members.some((m) => claimedByOuter.has(m));
    if (anyClaimed) {
      for (const m of cls.members) {
        for (const dg of geomIdx.descGroups.get(m) ?? [m]) nonRepLocked.add(dg);
      }
      continue;
    }

    // Pick the first member in anchor-first declaration order covering 100% of non-border slots.
    const rep = cls.members.find((m) => memberCoversAllSlots(cls.mapping.rootSlot, m));
    if (!rep) {
      for (const m of cls.members) {
        for (const dg of geomIdx.descGroups.get(m) ?? [m]) {
          nonRepLocked.add(dg);
          claimedByOuter.add(dg);
        }
      }
      continue;
    }

    for (const dg of geomIdx.descGroups.get(rep) ?? [rep]) {
      repContainerToClass.set(dg, cls);
      claimedByOuter.add(dg);
    }
    for (const m of cls.members) {
      if (m === rep) continue;
      for (const dg of geomIdx.descGroups.get(m) ?? [m]) {
        nonRepLocked.add(dg);
        claimedByOuter.add(dg);
      }
    }
  }

  return { repContainerToClass, nonRepLocked, allLocked };
}

function classMembersMutuallyConsistent(
  layout: Layout,
  cls: LikeClass,
  geomIdx: LayoutTreeIndex,
): boolean {
  const present = cls.members.filter((mid) => mid in layout.groups);
  if (present.length < 2) return true;
  const r0 = layout.groups[present[0] as string] as Rect;
  for (let i = 1; i < present.length; i++) {
    const ri = layout.groups[present[i] as string] as Rect;
    if (Math.abs(ri.width - r0.width) > 0.5 || Math.abs(ri.height - r0.height) > 0.5) {
      return false;
    }
  }

  const checkSlot = (gSlot: TemplateGroupSlot): boolean => {
    if (gSlot !== cls.mapping.rootSlot) {
      let refRel: readonly [number, number, number, number] | null = null;
      for (const mid of present) {
        const gid = gSlot.memberGroups.get(mid);
        if (!gid) continue;
        const mf = layout.groups[mid];
        const gr = layout.groups[gid];
        if (!mf || !gr) return false;
        const rel: readonly [number, number, number, number] = [
          gr.x - mf.x,
          gr.y - mf.y,
          gr.width,
          gr.height,
        ];
        if (!refRel) {
          refRel = rel;
        } else if (
          Math.abs(rel[0] - refRel[0]) > 1 ||
          Math.abs(rel[1] - refRel[1]) > 1 ||
          Math.abs(rel[2] - refRel[2]) > 1 ||
          Math.abs(rel[3] - refRel[3]) > 1
        ) {
          return false;
        }
      }
    }
    for (const ns of gSlot.nodeSlots) {
      if (ns.mount === 'border') continue;
      let refRel: readonly [number, number] | null = null;
      for (const mid of present) {
        const nid = ns.memberNodes.get(mid);
        if (!nid) continue;
        if (geomIdx.nodeById.get(nid)?.mount === 'border') continue;
        const mf = layout.groups[mid];
        const nr = layout.nodes[nid];
        if (!mf || !nr) return false;
        const rel: readonly [number, number] = [nr.x - mf.x, nr.y - mf.y];
        if (!refRel) {
          refRel = rel;
        } else if (Math.abs(rel[0] - refRel[0]) > 1 || Math.abs(rel[1] - refRel[1]) > 1) {
          return false;
        }
      }
    }
    for (const cs of gSlot.childGroupSlots) {
      if (!checkSlot(cs)) return false;
    }
    return true;
  };
  return checkSlot(cls.mapping.rootSlot);
}

/**
 * Synchronously mirrors the internal geometry of `contId`'s owning member in `cls` onto every
 * sibling member of `cls` via `cls.mapping`, preserving exact `0.0 px` relative slot parity,
 * equalized outer `W x H` (respecting label/header widths), alignment, and structural validity.
 * Returns `null` if mirroring cannot resolve collisions cleanly.
 */
export function mirrorLikeClass(
  doc: DavDocument,
  layout: Layout,
  contId: string,
  cls: LikeClass,
  beforeLayout?: Layout,
): Layout | null {
  const srcMemberId = cls.mapping.ownerMemberByGroup.get(contId);
  if (!srcMemberId || !(srcMemberId in layout.groups)) return null;
  const geomIdx = getLayoutTreeIndex(doc);
  const srcFrame = layout.groups[srcMemberId] as Rect;
  const srcGroup = geomIdx.groupById.get(srcMemberId);
  if (!srcGroup) return null;

  const baseLayout = beforeLayout ?? layout;
  const present = cls.members.filter((m) => m in baseLayout.groups && m in layout.groups);
  if (present.length < 2) return layout;

  // Equalize outer width & header height across all members so every member's header fits identically.
  let finalW = srcFrame.width;
  for (const mid of present) {
    const g = geomIdx.groupById.get(mid);
    if (g) finalW = Math.max(finalW, zoneMinWidth(g.label, Boolean(g.icon)));
  }
  const srcHdr = groupHeaderHeight(srcGroup.label, srcFrame.width, Boolean(srcGroup.icon));
  let maxHdr = srcHdr;
  for (const mid of present) {
    const g = geomIdx.groupById.get(mid);
    if (g) maxHdr = Math.max(maxHdr, groupHeaderHeight(g.label, finalW, Boolean(g.icon)));
  }
  const padDx = Math.round((finalW - srcFrame.width) / 2);
  const hdrDy = maxHdr - srcHdr;
  const finalH = srcFrame.height + hdrDy;

  // Capture exact relative slot rects from `srcMemberId`, verifying child subgroup header fits on all members.
  const childGroupRel = new Map<TemplateGroupSlot, Rect>();
  const nodeRel = new Map<TemplateNodeSlot, Rect>();
  const captureSlots = (gSlot: TemplateGroupSlot): boolean => {
    if (gSlot !== cls.mapping.rootSlot) {
      const srcG = gSlot.memberGroups.get(srcMemberId);
      if (!srcG) return false;
      const r = layout.groups[srcG];
      if (!r) return false;
      for (const mid of present) {
        const dstG = gSlot.memberGroups.get(mid);
        if (!dstG) continue;
        const gm = geomIdx.groupById.get(dstG);
        if (!gm) continue;
        if (zoneMinWidth(gm.label, Boolean(gm.icon)) > r.width + 0.5) return false;
        const srcGm = geomIdx.groupById.get(srcG);
        if (
          srcGm &&
          groupHeaderHeight(gm.label, r.width, Boolean(gm.icon)) >
            groupHeaderHeight(srcGm.label, r.width, Boolean(srcGm.icon)) + 0.5
        ) {
          return false;
        }
      }
      childGroupRel.set(gSlot, {
        x: r.x - srcFrame.x + padDx,
        y: r.y - srcFrame.y + hdrDy,
        width: r.width,
        height: r.height,
      });
    }
    for (const ns of gSlot.nodeSlots) {
      if (ns.mount === 'border') continue;
      const srcN = ns.memberNodes.get(srcMemberId);
      if (!srcN) continue;
      if (geomIdx.nodeById.get(srcN)?.mount === 'border') continue;
      const nr = layout.nodes[srcN];
      if (!nr) return false;
      nodeRel.set(ns, {
        x: nr.x - srcFrame.x + padDx,
        y: nr.y - srcFrame.y + hdrDy,
        width: nr.width,
        height: nr.height,
      });
    }
    for (const cs of gSlot.childGroupSlots) {
      if (!captureSlots(cs)) return false;
    }
    return true;
  };
  if (!captureSlots(cls.mapping.rootSlot)) return null;

  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const wasAligned =
    cls.isParallelSiblings &&
    cls.parentId !== undefined &&
    areGroupMembersAligned(baseLayout, present, tol);

  const trial = cloneLayout(baseLayout);
  const oldFrames = new Map<string, Rect>(
    present.map((m) => [m, { ...(baseLayout.groups[m] as Rect) }]),
  );
  const touchedParents = new Set<string | null>();

  for (const mid of present) {
    const mf = trial.groups[mid];
    if (!mf) continue;
    const baseX = mf.x;
    const baseY = mf.y;
    trial.groups[mid] = { x: baseX, y: baseY, width: finalW, height: finalH };
    for (const [gSlot, rel] of childGroupRel) {
      const actualG = gSlot.memberGroups.get(mid);
      if (!actualG) continue;
      trial.groups[actualG] = {
        x: baseX + rel.x,
        y: baseY + rel.y,
        width: rel.width,
        height: rel.height,
      };
    }
    for (const [ns, rel] of nodeRel) {
      const actualN = ns.memberNodes.get(mid);
      if (!actualN) continue;
      trial.nodes[actualN] = {
        x: baseX + rel.x,
        y: baseY + rel.y,
        width: rel.width,
        height: rel.height,
      };
    }
    touchedParents.add(geomIdx.groupById.get(mid)?.parentId ?? null);
  }

  // Re-space aligned siblings (preserving any intervening bridge siblings between them!)
  // if frame growth closed gaps, then resolve any remaining sibling overlaps.
  for (const parId of touchedParents) {
    const parMembers = present.filter(
      (m) => (geomIdx.groupById.get(m)?.parentId ?? null) === parId,
    );
    const parMemberSet = new Set(parMembers);
    const hGap = parId === null ? LAYOUT_TOP_H_GAP : LAYOUT_NESTED_H_GAP;
    const vGap = parId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP;
    let pushAxis: 'x' | 'y' = 'y';
    if (parMembers.length >= 2) {
      const f0 = oldFrames.get(parMembers[0] as string) as Rect;
      const isRow = parMembers.every((id) => Math.abs((oldFrames.get(id) as Rect).y - f0.y) <= tol);
      const isCol = parMembers.every((id) => Math.abs((oldFrames.get(id) as Rect).x - f0.x) <= tol);
      const sibs = directChildrenOfParent(doc, baseLayout, parId).filter(
        (s) => !parMemberSet.has(s),
      );
      if (isRow) {
        const byX = [...parMembers].sort(
          (a, b) => (oldFrames.get(a) as Rect).x - (oldFrames.get(b) as Rect).x,
        );
        let accDx = 0;
        for (let i = 0; i < byX.length; i++) {
          const mid = byX[i] as string;
          const oldR = oldFrames.get(mid) as Rect;
          if (i > 0) {
            const prevOld = oldFrames.get(byX[i - 1] as string) as Rect;
            // Preserve intervening siblings strictly between prevOld and oldR along X
            if (accDx > 0) {
              for (const s of sibs) {
                const sr = rectOfItem(baseLayout, s, geomIdx.groupById);
                if (
                  sr &&
                  sr.x >= prevOld.x + prevOld.width - tol &&
                  sr.x + sr.width <= oldR.x + tol
                ) {
                  shiftSubtree(trial, geomIdx, s, accDx, 0);
                }
              }
              shiftSubtree(trial, geomIdx, mid, accDx, 0);
            }
            const prevNow = trial.groups[byX[i - 1] as string] as Rect;
            const curNow = trial.groups[mid] as Rect;
            const need = prevNow.x + prevNow.width + hGap - curNow.x;
            if (need > 0.5) {
              const extra = Math.ceil(need);
              shiftSubtree(trial, geomIdx, mid, extra, 0);
              accDx += extra;
            }
          }
          accDx += Math.max(0, Math.ceil(finalW - oldR.width));
        }
        pushAxis = 'x';
      } else if (isCol) {
        const byY = [...parMembers].sort(
          (a, b) => (oldFrames.get(a) as Rect).y - (oldFrames.get(b) as Rect).y,
        );
        let accDy = 0;
        for (let i = 0; i < byY.length; i++) {
          const mid = byY[i] as string;
          const oldR = oldFrames.get(mid) as Rect;
          if (i > 0) {
            const prevOld = oldFrames.get(byY[i - 1] as string) as Rect;
            // Preserve intervening siblings strictly between prevOld and oldR along Y (e.g. `shared`)
            if (accDy > 0) {
              for (const s of sibs) {
                const sr = rectOfItem(baseLayout, s, geomIdx.groupById);
                if (
                  sr &&
                  sr.y >= prevOld.y + prevOld.height - tol &&
                  sr.y + sr.height <= oldR.y + tol
                ) {
                  shiftSubtree(trial, geomIdx, s, 0, accDy);
                }
              }
              shiftSubtree(trial, geomIdx, mid, 0, accDy);
            }
            const prevNow = trial.groups[byY[i - 1] as string] as Rect;
            const curNow = trial.groups[mid] as Rect;
            const need = prevNow.y + prevNow.height + vGap - curNow.y;
            if (need > 0.5) {
              const extra = Math.ceil(need);
              shiftSubtree(trial, geomIdx, mid, 0, extra);
              accDy += extra;
            }
          }
          accDy += Math.max(0, Math.ceil(finalH - oldR.height));
        }
        pushAxis = 'y';
      }
    }
    pushOverlappingSiblings(doc, trial, parId, parMemberSet, pushAxis, { idx: geomIdx });
    adjustEnclosingAncestors(doc, trial, parId, { idx: geomIdx, allowShrink: false });
  }

  normalizeOrigin(trial);
  const finished = geomIdx.hasBorderMounts ? applyBorderMounts(doc, trial) : trial;
  if (geomIdx.hasBorderMounts) equalizeBorderMountedLikeFrames(doc, finished, geomIdx, [cls]);

  if (!classMembersMutuallyConsistent(finished, cls, geomIdx)) return null;
  if (wasAligned && !areGroupMembersAligned(finished, present, tol)) return null;
  if (checkStructure(doc, finished).length !== 0) return null;
  return finished;
}

function equalizeBorderMountedLikeFrames(
  doc: DavDocument,
  layout: Layout,
  geomIdx: LayoutTreeIndex,
  classes: readonly LikeClass[],
): void {
  const mountedByGroup = new Map<string, DavNode[]>();
  for (const n of doc.nodes) {
    if (n.mount === 'border' && n.parentId !== undefined) {
      addToMapList(mountedByGroup, n.parentId, n);
    }
  }
  if (mountedByGroup.size === 0) return;

  for (const cls of classes) {
    const present = cls.members.filter((mid) => mid in layout.groups);
    if (present.length < 2) continue;
    let maxW = 0;
    let maxH = 0;
    for (const mid of present) {
      const r = layout.groups[mid] as Rect;
      if (r.width > maxW) maxW = r.width;
      if (r.height > maxH) maxH = r.height;
    }
    let changed = false;
    for (const mid of present) {
      const r = layout.groups[mid] as Rect;
      const dw = maxW - r.width;
      const dh = maxH - r.height;
      if (dw <= 0.5 && dh <= 0.5) continue;
      changed = true;
      const oldRight = r.x + r.width;
      const oldBottom = r.y + r.height;
      r.width = maxW;
      r.height = maxH;
      // Keep any right/bottom border-mounted nodes snapped to the equalized border
      for (const mn of mountedByGroup.get(mid) ?? []) {
        const nr = layout.nodes[mn.id];
        if (!nr) continue;
        const cx = nr.x + nr.width / 2;
        const cy = nr.y + nr.height / 2;
        if (Math.abs(cx - oldRight) <= 4) nr.x += dw;
        if (Math.abs(cy - oldBottom) <= 4) nr.y += dh;
      }
    }
    if (!changed) continue;
    // Re-space members along their shared axis if frame equalization closed the gap between them
    const parId = cls.parentId;
    if (parId !== undefined) {
      const hGap = parId === null ? LAYOUT_TOP_H_GAP : LAYOUT_NESTED_H_GAP;
      const vGap = parId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP;
      const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
      const r0 = layout.groups[present[0] as string] as Rect;
      const isRow = present.every((id) => Math.abs((layout.groups[id] as Rect).y - r0.y) <= tol);
      const isCol = present.every((id) => Math.abs((layout.groups[id] as Rect).x - r0.x) <= tol);
      if (isRow) {
        const byX = [...present].sort(
          (a, b) => (layout.groups[a] as Rect).x - (layout.groups[b] as Rect).x,
        );
        for (let i = 1; i < byX.length; i++) {
          const prev = layout.groups[byX[i - 1] as string] as Rect;
          const curR = layout.groups[byX[i] as string] as Rect;
          const need = prev.x + prev.width + hGap - curR.x;
          if (need > 0.5) shiftSubtree(layout, geomIdx, byX[i] as string, Math.ceil(need), 0);
        }
        pushOverlappingSiblings(doc, layout, parId, new Set(present), 'x', { idx: geomIdx });
      } else if (isCol) {
        const byY = [...present].sort(
          (a, b) => (layout.groups[a] as Rect).y - (layout.groups[b] as Rect).y,
        );
        for (let i = 1; i < byY.length; i++) {
          const prev = layout.groups[byY[i - 1] as string] as Rect;
          const curR = layout.groups[byY[i] as string] as Rect;
          const need = prev.y + prev.height + vGap - curR.y;
          if (need > 0.5) shiftSubtree(layout, geomIdx, byY[i] as string, 0, Math.ceil(need));
        }
        pushOverlappingSiblings(doc, layout, parId, new Set(present), 'y', { idx: geomIdx });
      } else {
        pushOverlappingSiblings(doc, layout, parId, new Set(present), 'y', { idx: geomIdx });
      }
      adjustEnclosingAncestors(doc, layout, parId, { idx: geomIdx, allowShrink: false });
      normalizeOrigin(layout);
    }
  }
}

/**
 * Final binding enforcement pass for explicit `group ... [like: <target>]` declarations:
 * 1. Guarantees every `like` class member has identical outer frame dimensions and `0.0 px`
 *    relative internal slot parity — preserving synchronized flips and `renderChoose` reshapes
 *    whenever members are already mutually consistent, and stamping static union templates only
 *    as fallback.
 * 2. Guarantees parallel same-parent `like` siblings are aligned in a row or column and arranges
 *    any bridging shared groups flexibly.
 */
export function enforceLikeGroups(
  doc: DavDocument,
  layout: Layout,
  builders: LikeBlockBuilders,
  railEvaluator?: RailEvaluator,
): Layout {
  if (!hasLikeGroups(doc)) return layout;
  const classes = resolveLikeClasses(doc);
  if (classes.length === 0) return layout;

  const geomIdx = getLayoutTreeIndex(doc);
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const hasBorderMounts = geomIdx.hasBorderMounts;
  let cur = layout;

  // Step A: Guarantee mutual internal consistency on every `like` class (bottom-up), preserving
  // already-refined representative member geometry (mirrored with 0.0 px parity) alongside static
  // union templates rather than blindly clobbering refined descendant node orders.
  let stepAEstStruct: ReturnType<typeof prepareStructure> | null = null;
  for (const cls of classes) {
    if (classMembersMutuallyConsistent(cur, cls, geomIdx)) continue;

    const seenStepA = new Set<string>();
    const addStepACand = (list: Layout[], cand: Layout | null): void => {
      if (!cand) return;
      if (!classMembersMutuallyConsistent(cand, cls, geomIdx)) return;
      if (checkStructure(doc, cand).length !== 0) return;
      const sig = geoSignature(cand);
      if (seenStepA.has(sig)) return;
      seenStepA.add(sig);
      list.push(cand);
    };

    // 1. Try mirroring each full-coverage member's already-refined internal layout across `cls`.
    const mirrorCands: Layout[] = [];
    for (const mid of cls.members) {
      if (!(mid in cur.groups) || !memberCoversAllSlots(cls.mapping.rootSlot, mid)) continue;
      addStepACand(mirrorCands, mirrorLikeClass(doc, cur, mid, cls, cur));
    }

    // 2. Always build the static union-template candidate as guaranteed fallback.
    const tplBlocks = getLikeTemplateBlocks(doc, cls, builders);
    const tplTrial = cloneLayout(cur);
    const touchedParents = new Set<string | null>();
    for (const mid of cls.members) {
      const b = tplBlocks.get(mid);
      const rg = tplTrial.groups[mid];
      if (!b || !rg) continue;
      stampBlockAt(tplTrial, mid, b, rg.x, rg.y);
      touchedParents.add(geomIdx.groupById.get(mid)?.parentId ?? null);
    }
    for (const parId of touchedParents) {
      const locked = new Set(
        cls.members.filter((mid) => (geomIdx.groupById.get(mid)?.parentId ?? null) === parId),
      );
      pushOverlappingSiblings(doc, tplTrial, parId, locked, 'y', { idx: geomIdx });
      adjustEnclosingAncestors(doc, tplTrial, parId, { idx: geomIdx, allowShrink: false });
    }
    normalizeOrigin(tplTrial);
    const tplFinished = hasBorderMounts ? applyBorderMounts(doc, tplTrial) : tplTrial;
    if (hasBorderMounts) equalizeBorderMountedLikeFrames(doc, tplFinished, geomIdx, classes);
    const tplCands: Layout[] = [];
    addStepACand(tplCands, tplFinished);

    // Pre-screen mirror candidates to at most 1 best mirror via fastEstimator, then pick
    // between [bestMirror, tplCand] via railEvaluator (or fastEstimator if no router).
    let bestMirror: Layout | undefined = mirrorCands[0];
    if (mirrorCands.length >= 2) {
      stepAEstStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
      let bestMirrorEst = estimate(bestMirror as Layout, stepAEstStruct);
      for (let i = 1; i < mirrorCands.length; i++) {
        const cand = mirrorCands[i] as Layout;
        const est = estimate(cand, stepAEstStruct);
        if (
          est.estY1 < bestMirrorEst.estY1 - 1e-6 ||
          (Math.abs(est.estY1 - bestMirrorEst.estY1) <= 1e-6 && est.estLen < bestMirrorEst.estLen)
        ) {
          bestMirror = cand;
          bestMirrorEst = est;
        }
      }
    }

    const tplCand = tplCands[0];
    if (!bestMirror && tplCand) {
      cur = tplCand;
    } else if (bestMirror && !tplCand) {
      cur = bestMirror;
    } else if (bestMirror && tplCand) {
      stepAEstStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
      const mEst = estimate(bestMirror, stepAEstStruct);
      const tEst = estimate(tplCand, stepAEstStruct);
      const mirrorPromising = mEst.estY1 < tEst.estY1 - 0.02 && mEst.estLen <= tEst.estLen + 1.5;
      if (!mirrorPromising) {
        cur = tplCand;
      } else if (railEvaluator) {
        const tm = railEvaluator(doc, tplCand);
        const mm = railEvaluator(doc, bestMirror);
        const mirrorStrictlyDominates =
          mm.crossings <= tm.crossings &&
          mm.sharedCrossings <= tm.sharedCrossings &&
          mm.railBends <= tm.railBends &&
          mm.railLen <= tm.railLen + 0.5 &&
          mm.y1 < tm.y1 - 1e-4;
        if (mirrorStrictlyDominates) {
          mm.pin?.();
          cur = bestMirror;
        } else {
          tm.pin?.();
          cur = tplCand;
        }
      } else {
        cur = bestMirror;
      }
    }
  }

  // Step B: Guarantee outer frame alignment AND flexible shared-bridge arrangement for every
  // same-parent parallel `like` class (Mode H hard-align when unaligned; Mode O when aligned + bridged).
  const allParallelClassesAligned = (cand: Layout, uptoIdx: number): boolean => {
    for (let j = 0; j <= uptoIdx; j++) {
      const c = classes[j] as LikeClass;
      if (!c.isParallelSiblings || c.parentId === undefined) continue;
      const pres = c.members.filter((m) => m in cand.groups);
      if (pres.length >= 2 && !areGroupMembersAligned(cand, pres, tol)) return false;
    }
    return true;
  };
  const afterPlaceBorder = hasBorderMounts
    ? (trial: Layout) => equalizeBorderMountedLikeFrames(doc, trial, geomIdx, classes)
    : undefined;

  for (let ci = 0; ci < classes.length; ci++) {
    const cls = classes[ci] as LikeClass;
    if (!cls.isParallelSiblings || cls.parentId === undefined) continue;
    const present = cls.members.filter((mid) => mid in cur.groups);
    if (present.length < 2) continue;

    const aligned = areGroupMembersAligned(cur, present, tol);
    const pairSpec = { parentId: cls.parentId, members: present, explicitLike: true } as const;
    const hasBridges = findSharedBridgesForPairs(doc, [pairSpec]).length > 0;
    if (aligned && !hasBridges) continue;

    // Preserve already-consistent optimized member geometry instead of overwriting with static `tplBlocks`.
    const keepCurrentGeometry = classMembersMutuallyConsistent(cur, cls, geomIdx);
    const tplBlocks = keepCurrentGeometry ? undefined : getLikeTemplateBlocks(doc, cls, builders);
    cur = arrangePairedSharedBridges(doc, cur, railEvaluator, {
      pairSpecs: [pairSpec],
      templateBlocks: tplBlocks,
      forceAlign: !aligned,
      afterPlace: afterPlaceBorder,
      isValidCandidate: (cand) => allParallelClassesAligned(cand, ci),
    });
  }

  // Final check: ensure every `isParallelSiblings` class with border mounts keeps equal frame sizes
  if (hasBorderMounts) {
    const eqTrial = cloneLayout(cur);
    equalizeBorderMountedLikeFrames(doc, eqTrial, geomIdx, classes);
    if (checkStructure(doc, eqTrial).length === 0) cur = eqTrial;
  }
  return cur;
}
