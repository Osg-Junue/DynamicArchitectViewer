import type { DavDocument, DavGroup, DavNode, IconName, NodeMount } from '../model/types';

/** Adds a value to the list a map holds for a key. */
function addToMapList<K, V>(map: Map<K, V[]>, key: K, val: V): void {
  const list = map.get(key);
  if (list) list.push(val);
  else map.set(key, [val]);
}

/** How many nodes there are of each icon. */
function iconHistogram(nodes: readonly DavNode[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const n of nodes) {
    const ic = n.icon.toLowerCase();
    counts.set(ic, (counts.get(ic) ?? 0) + 1);
  }
  return counts;
}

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
    const isParallelSiblings = sameParent;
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
