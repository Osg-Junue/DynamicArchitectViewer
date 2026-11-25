import type { DavDocument, DavGroup } from '../model/types';
import { applyBorderMounts } from './borderMount';
import {
  buildEstEntryFromDoc,
  estimate,
  type PreparedEstStructure,
  prepareStructure,
} from './fastEstimator';
import {
  adjustEnclosingAncestors,
  areGroupMembersAligned,
  bboxSize,
  directChildrenOfParent,
  getLayoutTreeIndex,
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
import { crossingsOf, type Segment } from './links';
import {
  bottomOf,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  NODE_SIZE,
  ORIGIN,
  type Rect,
  rightOf,
  selfLoopRoom,
  zoneMinWidth,
} from './metrics';
import type { RailEvaluator, RailMeasure } from './routerHook';
import {
  aspectDistance,
  checkStructure,
  cloneLayout,
  DEFAULT_RULE_CONFIG,
  detectSiblingTwins,
  extractMainFlow,
  flowViolTuple,
  isTwinAligned,
  layoutAspect,
  type MainFlowBlockEdge,
  type TwinPair,
  type WedgingBridgeExemption,
} from './selectionRule';
import type { Block } from './zoneBlocks';
import {
  classifyAllZoneRoles,
  classifyZoneRoles,
  findSharedBridgesForPairs,
  type PairedSharedBridges,
  type PairSetSpec,
  type ScopeZoneRoles,
  wedgingBridgeExemptionsOf,
} from './zoneRoles';

const LEAF_H_GAP = 36;
const LEAF_V_GAP = 14;
const MAX_LEAF_RESHAPE_NODES = 8;
const MAX_OPT_ROUTES = 3;
const MAX_FOUNDATION_ROUTES = 2;
const MAX_EXT_ROUTES = 2;
const MAX_HARD_ROUTES = 3;

export interface LeafReshapeOptions {
  readonly cols: number;
  readonly x: number;
  readonly y: number;
  readonly peerLayout?: Layout;
}

export interface PairedArrangeOptions {
  /** Explicit pair spec (e.g. from `likeGroups.ts` Step B). If omitted, uses all auto-detected bridged pairs. */
  readonly pairSpecs?: readonly PairSetSpec[] | undefined;
  /** Optional `like` union-template blocks stamped cleanly onto pair members during placement. */
  readonly templateBlocks?: ReadonlyMap<string, Block> | undefined;
  /** Hard mode (`true` when `like` members are not yet aligned): must commit best valid aligned layout. */
  readonly forceAlign?: boolean | undefined;
  /** Optional post-placement hook (e.g. border-mounted `like` frame equalization). */
  readonly afterPlace?: ((trial: Layout) => void) | undefined;
  /** Optional extra candidate validity guard (e.g. ensure all `like` classes remain aligned). */
  readonly isValidCandidate?: ((cand: Layout) => boolean) | undefined;
}

interface ArrangeEdge {
  readonly from: string;
  readonly to: string;
  readonly animate: boolean;
  readonly bidir: boolean;
}

interface DocArrangeIndex {
  readonly tree: LayoutTreeIndex;
  readonly groupById: LayoutTreeIndex['groupById'];
  readonly nodeById: LayoutTreeIndex['nodeById'];
  readonly declOrder: LayoutTreeIndex['declOrder'];
  readonly childGroups: LayoutTreeIndex['childGroups'];
  readonly directNonMountNodes: LayoutTreeIndex['directNonMountNodes'];
  readonly descGroups: LayoutTreeIndex['descGroups'];
  readonly descNodes: LayoutTreeIndex['descNodeIds'];
  readonly edges: ArrangeEdge[];
  readonly loopRoom: Map<string, number>;
  readonly hasBorderMounts: boolean;
}

function buildDocArrangeIndex(doc: DavDocument): DocArrangeIndex {
  const tree = getLayoutTreeIndex(doc);
  const seen = new Map<string, ArrangeEdge>();
  const addEdge = (from: string, to: string, animate: boolean, bidir: boolean) => {
    if (from === to) return;
    const k = `${from}\0${to}`;
    const prev = seen.get(k);
    if (!prev) {
      seen.set(k, { from, to, animate, bidir });
    } else if (animate || bidir) {
      seen.set(k, { from, to, animate: prev.animate || animate, bidir: prev.bidir || bidir });
    }
  };
  for (const st of doc.steps) {
    for (const a of st.animations) addEdge(a.from, a.to, true, a.direction === 'bidirectional');
    for (const s of st.statics) addEdge(s.from, s.to, false, s.direction === 'bidirectional');
  }

  return {
    tree,
    groupById: tree.groupById,
    nodeById: tree.nodeById,
    declOrder: tree.declOrder,
    childGroups: tree.childGroups,
    directNonMountNodes: tree.directNonMountNodes,
    descGroups: tree.descGroups,
    descNodes: tree.descNodeIds,
    edges: [...seen.values()],
    loopRoom: selfLoopRoom(doc),
    hasBorderMounts: tree.hasBorderMounts,
  };
}

function itemRect(layout: Layout, idx: DocArrangeIndex, id: string): Rect | undefined {
  return rectOfItem(layout, id, idx.groupById);
}

function placeMemberAt(
  layout: Layout,
  idx: DocArrangeIndex,
  memberId: string,
  x: number,
  y: number,
  tplBlocks?: ReadonlyMap<string, Block>,
): void {
  const b = tplBlocks?.get(memberId);
  if (b) {
    stampBlockAt(layout, memberId, b, x, y);
    return;
  }
  const r = layout.groups[memberId];
  if (r) shiftSubtree(layout, idx.tree, memberId, x - r.x, y - r.y);
}

function rectCenter(r: Rect): readonly [number, number] {
  return [r.x + r.width / 2, r.y + r.height / 2];
}

function geoSignature(layout: Layout): string {
  const parts: string[] = [];
  for (const [tag, rec] of [
    ['G', layout.groups],
    ['N', layout.nodes],
  ] as const) {
    const keys = Object.keys(rec).sort();
    for (const id of keys) {
      const r = rec[id] as Rect;
      parts.push(
        `${tag}:${id}:${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)}`,
      );
    }
  }
  return parts.join('|');
}

// ---------------------------------------------------------------------------
// 1. Flexible Shared Leaf Reshaper (`reshapeSharedLeafGroup`)
// ---------------------------------------------------------------------------

function measureLeafGridDims(
  group: DavGroup,
  nodeCount: number,
  cols: number,
  loopRoom: number,
): { width: number; height: number; padLeft: number; head: number; rows: number; effCols: number } {
  const effCols = Math.max(1, Math.min(nodeCount, cols));
  const rows = Math.ceil(nodeCount / effCols);
  const contentW = effCols * NODE_SIZE.width + Math.max(0, effCols - 1) * LEAF_H_GAP;
  const contentH = rows * NODE_SIZE.height + Math.max(0, rows - 1) * (LEAF_V_GAP + loopRoom);
  const rawW = contentW + GROUP_PADDING * 2;
  const width = Math.max(rawW, zoneMinWidth(group.label, Boolean(group.icon)));
  const padLeft = GROUP_PADDING + Math.round((width - rawW) / 2);
  const head =
    groupHeaderHeight(group.label, width, Boolean(group.icon)) + GROUP_PADDING + loopRoom;
  const height = head + contentH + GROUP_PADDING;
  return { width, height, padLeft, head, rows, effCols };
}

function intraDagRanks(
  nodeIds: readonly string[],
  edges: readonly ArrangeEdge[],
): {
  hasIntra: boolean;
  isAcyclic: boolean;
  maxRank: number;
  rank: Map<string, number>;
  adj: Map<string, string[]>;
} {
  const idSet = new Set(nodeIds);
  const adj = new Map<string, string[]>(nodeIds.map((id) => [id, []]));
  const indeg = new Map<string, number>(nodeIds.map((id) => [id, 0]));
  let hasIntra = false;
  for (const e of edges) {
    if (!idSet.has(e.from) || !idSet.has(e.to) || e.from === e.to) continue;
    hasIntra = true;
    const list = adj.get(e.from);
    if (list && !list.includes(e.to)) {
      list.push(e.to);
      indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
    }
  }
  if (!hasIntra) {
    return {
      hasIntra: false,
      isAcyclic: true,
      maxRank: 0,
      rank: new Map(nodeIds.map((id) => [id, 0])),
      adj,
    };
  }
  const rank = new Map<string, number>(nodeIds.map((id) => [id, 0]));
  const q: string[] = nodeIds.filter((id) => (indeg.get(id) ?? 0) === 0);
  let visited = 0;
  for (let h = 0; h < q.length; h++) {
    const u = q[h] as string;
    visited++;
    const ru = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if ((rank.get(v) ?? 0) < ru + 1) rank.set(v, ru + 1);
      const next = (indeg.get(v) ?? 1) - 1;
      indeg.set(v, next);
      if (next === 0) q.push(v);
    }
  }
  let maxRank = 0;
  for (const r of rank.values()) if (r > maxRank) maxRank = r;
  return { hasIntra: true, isAcyclic: visited === nodeIds.length, maxRank, rank, adj };
}

function canReshapeLeafToCols(idx: DocArrangeIndex, groupId: string, cols: number): boolean {
  if ((idx.childGroups.get(groupId)?.length ?? 0) > 0) return false;
  const ns = idx.directNonMountNodes.get(groupId) ?? [];
  if (ns.length < 2 || ns.length > MAX_LEAF_RESHAPE_NODES) return false;
  const dag = intraDagRanks(
    ns.map((n) => n.id),
    idx.edges,
  );
  if (!dag.hasIntra) return true;
  if (!dag.isAcyclic) return false;
  const effCols = Math.max(1, Math.min(ns.length, cols));
  const rows = Math.ceil(ns.length / effCols);
  // Keep every intra-group DAG edge strictly monotonic (1-row horizontal or 1-col vertical strip).
  return rows === 1 || effCols === 1;
}

function permuteSmall(k: number): number[][] {
  const out: number[][] = [];
  const cur: number[] = [];
  const used = new Uint8Array(k);
  const dfs = () => {
    if (cur.length === k) {
      out.push([...cur]);
      return;
    }
    for (let i = 0; i < k; i++) {
      if (used[i]) continue;
      used[i] = 1;
      cur.push(i);
      dfs();
      cur.pop();
      used[i] = 0;
    }
  };
  dfs();
  return out;
}

const SMALL_PERMS_CACHE = new Map<number, number[][]>();
function getSmallPerms(k: number): number[][] {
  let p = SMALL_PERMS_CACHE.get(k);
  if (!p) {
    p = permuteSmall(k);
    SMALL_PERMS_CACHE.set(k, p);
  }
  return p;
}

function computeBestNodeOrder(
  idx: DocArrangeIndex,
  groupId: string,
  nIds: readonly string[],
  slotCenters: ReadonlyArray<readonly [number, number]>,
  rows: number,
  effCols: number,
  peerLayout: Layout,
  fallbackCx: number,
  fallbackCy: number,
): string[] {
  const k = nIds.length;
  const ownSubSet = new Set<string>([groupId, ...(idx.descNodes.get(groupId) ?? [])]);

  // Compute external peer barycenter, flow direction bias, and incident external endpoints.
  const extTargets = new Map<
    string,
    {
      tx: number;
      ty: number;
      deg: number;
      flowBias: number;
      peers: Array<readonly [number, number, number]>;
    }
  >();
  for (const nid of nIds) {
    let wx = 0;
    let wy = 0;
    let wSum = 0;
    let deg = 0;
    let outCnt = 0;
    let inCnt = 0;
    const peers: Array<readonly [number, number, number]> = [];
    for (const e of idx.edges) {
      let other: string | undefined;
      if (e.from === nid && !ownSubSet.has(e.to)) {
        other = e.to;
        outCnt++;
        if (e.bidir) inCnt++;
      } else if (e.to === nid && !ownSubSet.has(e.from)) {
        other = e.from;
        inCnt++;
        if (e.bidir) outCnt++;
      }
      if (!other) continue;
      const pr = itemRect(peerLayout, idx, other);
      if (!pr) continue;
      const [px, py] = rectCenter(pr);
      const w = e.animate ? 2 : 1;
      wx += px * w;
      wy += py * w;
      wSum += w;
      deg++;
      peers.push([px, py, w]);
    }
    const flowBias = outCnt > 0 && inCnt === 0 ? -1 : inCnt > 0 && outCnt === 0 ? 1 : 0;
    extTargets.set(nid, {
      tx: wSum > 0 ? wx / wSum : fallbackCx,
      ty: wSum > 0 ? wy / wSum : fallbackCy,
      deg,
      flowBias,
      peers,
    });
  }

  const isHoriz = effCols >= rows;
  const dag = intraDagRanks(nIds, idx.edges);
  const cmpBary = (a: string, b: string): number => {
    const ta = extTargets.get(a);
    const tb = extTargets.get(b);
    const priA = isHoriz ? (ta?.tx ?? fallbackCx) : (ta?.ty ?? fallbackCy);
    const priB = isHoriz ? (tb?.tx ?? fallbackCx) : (tb?.ty ?? fallbackCy);
    if (Math.abs(priA - priB) > 1) return priA - priB;
    const secA = isHoriz ? (ta?.ty ?? fallbackCy) : (ta?.tx ?? fallbackCx);
    const secB = isHoriz ? (tb?.ty ?? fallbackCy) : (tb?.tx ?? fallbackCx);
    if (Math.abs(secA - secB) > 1) return secA - secB;
    if (isHoriz) {
      const fbDiff = (ta?.flowBias ?? 0) - (tb?.flowBias ?? 0);
      if (fbDiff !== 0) return fbDiff;
    }
    const degDiff = (tb?.deg ?? 0) - (ta?.deg ?? 0);
    if (degDiff !== 0) return degDiff;
    return (idx.declOrder.get(a) ?? 0) - (idx.declOrder.get(b) ?? 0);
  };

  if (dag.hasIntra) {
    // Topological Kahn ordering breaking ties by external peer barycenter (100% ID-independent).
    const indeg = new Map<string, number>(nIds.map((id) => [id, 0]));
    for (const [u, vs] of dag.adj) {
      if (u) {
        for (const v of vs) indeg.set(v, (indeg.get(v) ?? 0) + 1);
      }
    }
    const ready = nIds.filter((id) => (indeg.get(id) ?? 0) === 0).sort(cmpBary);
    const ordered: string[] = [];
    while (ready.length > 0) {
      const u = ready.shift() as string;
      ordered.push(u);
      for (const v of dag.adj.get(u) ?? []) {
        const next = (indeg.get(v) ?? 1) - 1;
        indeg.set(v, next);
        if (next === 0) {
          ready.push(v);
          ready.sort(cmpBary);
        }
      }
    }
    if (ordered.length < k) {
      const placed = new Set(ordered);
      ordered.push(...nIds.filter((id) => !placed.has(id)).sort(cmpBary));
    }
    return ordered;
  }

  // Zero intra-group edges: optimize slot assignment by incident crossings + weighted Manhattan distance.
  let ordered = [...nIds].sort(cmpBary);
  // For 2D grids (rows >= 2 && cols >= 2), seed row-by-row using targetY (or col-by-col using targetX).
  if (rows >= 2 && effCols >= 2) {
    const byPerp = [...nIds].sort((a, b) => {
      const ta = extTargets.get(a);
      const tb = extTargets.get(b);
      const pa = isHoriz ? (ta?.ty ?? fallbackCy) : (ta?.tx ?? fallbackCx);
      const pb = isHoriz ? (tb?.ty ?? fallbackCy) : (tb?.tx ?? fallbackCx);
      if (Math.abs(pa - pb) > 1) return pa - pb;
      return cmpBary(a, b);
    });
    const seeded: string[] = [];
    for (let r = 0; r < rows; r++) {
      const slice = byPerp.slice(r * effCols, (r + 1) * effCols).sort(cmpBary);
      seeded.push(...slice);
    }
    ordered = seeded;
  }

  const scoreOrder = (ord: readonly string[]): readonly [number, number] => {
    const segs: Segment[] = [];
    let manh = 0;
    for (let i = 0; i < ord.length; i++) {
      const nid = ord[i] as string;
      const [sx, sy] = slotCenters[i] as readonly [number, number];
      const info = extTargets.get(nid);
      if (!info) continue;
      for (const [px, py, w] of info.peers) {
        segs.push({
          from: nid,
          to: `${Math.round(px)},${Math.round(py)}`,
          ax: sx,
          ay: sy,
          bx: px,
          by: py,
        });
        manh += (Math.abs(sx - px) + Math.abs(sy - py)) * w;
      }
    }
    return [segs.length >= 2 ? crossingsOf(segs) : 0, manh];
  };

  if (k <= 4) {
    // Exact search over all k! <= 24 permutations (ID-independent: base list already sorted by cmpBary).
    const baseOrd = [...ordered];
    let bestOrd = baseOrd;
    let [bestCross, bestManh] = scoreOrder(baseOrd);
    for (const perm of getSmallPerms(k)) {
      const candOrd = perm.map((pi) => baseOrd[pi] as string);
      const [cr, mh] = scoreOrder(candOrd);
      if (cr < bestCross || (cr === bestCross && mh < bestManh - 1)) {
        bestCross = cr;
        bestManh = mh;
        bestOrd = candOrd;
      }
    }
    return bestOrd;
  }

  let [bestCross, bestManh] = scoreOrder(ordered);
  for (let pass = 0; pass < 3; pass++) {
    let improved = false;
    for (let i = 0; i < k; i++) {
      for (let j = i + 1; j < k; j++) {
        const tmp = ordered[i] as string;
        ordered[i] = ordered[j] as string;
        ordered[j] = tmp;
        const [cr, mh] = scoreOrder(ordered);
        if (cr < bestCross || (cr === bestCross && mh < bestManh - 1)) {
          bestCross = cr;
          bestManh = mh;
          improved = true;
        } else {
          ordered[j] = ordered[i] as string;
          ordered[i] = tmp;
        }
      }
    }
    if (!improved) break;
  }
  return ordered;
}

/**
 * Reshapes a leaf shared group into a `cols`-column grid at `(opts.x, opts.y)`, ordering internal
 * nodes toward their external peers (100% ID-independent, resolving both node and group endpoints),
 * respecting intra-group DAG order, `selfLoopRoom`, header width, and border mounts.
 */
export function reshapeSharedLeafGroup(
  doc: DavDocument,
  layout: Layout,
  groupId: string,
  opts: LeafReshapeOptions,
  preIdx?: DocArrangeIndex,
): boolean {
  const idx = preIdx ?? buildDocArrangeIndex(doc);
  const g = idx.groupById.get(groupId);
  if (!g || !(groupId in layout.groups)) return false;
  if (!canReshapeLeafToCols(idx, groupId, opts.cols)) return false;

  const ns = idx.directNonMountNodes.get(groupId) ?? [];
  const k = ns.length;
  const nIds = ns.map((n) => n.id);
  const loopRoom = Math.max(0, ...nIds.map((id) => idx.loopRoom.get(id) ?? 0));
  const dims = measureLeafGridDims(g, k, opts.cols, loopRoom);

  const slotRects: Rect[] = [];
  for (let i = 0; i < k; i++) {
    const r = Math.floor(i / dims.effCols);
    const c = i % dims.effCols;
    slotRects.push({
      x: opts.x + dims.padLeft + c * (NODE_SIZE.width + LEAF_H_GAP),
      y: opts.y + dims.head + r * (NODE_SIZE.height + LEAF_V_GAP + loopRoom),
      width: NODE_SIZE.width,
      height: NODE_SIZE.height,
    });
  }

  const ordered = computeBestNodeOrder(
    idx,
    groupId,
    nIds,
    slotRects.map(rectCenter),
    dims.rows,
    dims.effCols,
    opts.peerLayout ?? layout,
    opts.x + dims.width / 2,
    opts.y + dims.height / 2,
  );

  layout.groups[groupId] = { x: opts.x, y: opts.y, width: dims.width, height: dims.height };
  for (let i = 0; i < k; i++) {
    const nid = ordered[i] as string;
    const sr = slotRects[i] as Rect;
    layout.nodes[nid] = { x: sr.x, y: sr.y, width: sr.width, height: sr.height };
  }
  return true;
}

/**
 * Reorders non-mount nodes inside a leaf group across their exact existing slot coordinates
 * (zero frame resize, zero sibling movement) to minimize crossings and wire length toward peers.
 */
function reorderLeafGroupInPlace(
  layout: Layout,
  idx: DocArrangeIndex,
  groupId: string,
  peerLayout: Layout,
): boolean {
  if ((idx.childGroups.get(groupId)?.length ?? 0) > 0) return false;
  const ns = idx.directNonMountNodes.get(groupId) ?? [];
  const k = ns.length;
  if (k < 2 || k > MAX_LEAF_RESHAPE_NODES) return false;
  const gr = layout.groups[groupId];
  if (!gr) return false;

  const nIds = ns.map((n) => n.id);
  const existingSlots: Rect[] = [];
  for (const nid of nIds) {
    const r = layout.nodes[nid];
    if (!r) return false;
    existingSlots.push({ x: r.x, y: r.y, width: r.width, height: r.height });
  }
  const r0 = existingSlots[0] as Rect;
  if (
    !existingSlots.every(
      (r) => Math.abs(r.width - r0.width) <= 1 && Math.abs(r.height - r0.height) <= 1,
    )
  ) {
    return false;
  }

  const xBuckets = new Set(existingSlots.map((r) => Math.round(r.x / 20)));
  const yBuckets = new Set(existingSlots.map((r) => Math.round(r.y / 20)));
  const curCols = Math.max(1, xBuckets.size);
  const curRows = Math.max(1, yBuckets.size);

  const dag = intraDagRanks(nIds, idx.edges);
  if (dag.hasIntra && (!dag.isAcyclic || (curCols > 1 && curRows > 1))) return false;

  // Deterministic geometric row-major slot order (100% ID-independent).
  existingSlots.sort((a, b) => {
    const dy = Math.round(a.y / 20) - Math.round(b.y / 20);
    if (dy !== 0) return dy;
    return a.x - b.x;
  });

  const ordered = computeBestNodeOrder(
    idx,
    groupId,
    nIds,
    existingSlots.map(rectCenter),
    curRows,
    curCols,
    peerLayout,
    gr.x + gr.width / 2,
    gr.y + gr.height / 2,
  );

  let changed = false;
  for (let i = 0; i < k; i++) {
    const nid = ordered[i] as string;
    const sr = existingSlots[i] as Rect;
    const prev = layout.nodes[nid] as Rect;
    if (Math.abs(prev.x - sr.x) > 1 || Math.abs(prev.y - sr.y) > 1) changed = true;
    layout.nodes[nid] = { x: sr.x, y: sr.y, width: sr.width, height: sr.height };
  }
  return changed;
}

// ---------------------------------------------------------------------------
// 2. Real-Router & Fast-Estimator Comparison Gates
// ---------------------------------------------------------------------------

function isBetterHardMeasure(
  a: { rev: number; bend: number; m: RailMeasure; area: number },
  b: { rev: number; bend: number; m: RailMeasure; area: number } | null,
): boolean {
  if (!b) return true;
  if (a.rev !== b.rev) return a.rev < b.rev;
  if (a.bend !== b.bend) return a.bend < b.bend;
  if (Math.abs(a.m.y1 - b.m.y1) > 1e-9) return a.m.y1 < b.m.y1;
  if (a.m.crossings !== b.m.crossings) return a.m.crossings < b.m.crossings;
  if (a.m.sharedCrossings !== b.m.sharedCrossings) return a.m.sharedCrossings < b.m.sharedCrossings;
  if (a.m.railBends !== b.m.railBends) return a.m.railBends < b.m.railBends;
  if (Math.abs(a.m.railLen - b.m.railLen) > 0.5) return a.m.railLen < b.m.railLen;
  return a.area < b.area - 1;
}

function passesStrictPareto(
  m: RailMeasure,
  base: RailMeasure,
  candArea: number,
  baseArea: number,
  candArDist: number,
  baseArDist: number,
): boolean {
  if (m.crossings > base.crossings) return false;
  if (m.sharedCrossings > base.sharedCrossings) return false;
  if (m.railBends > base.railBends) return false;
  if (m.railLen > base.railLen + 0.5) return false;
  if (m.y1 < base.y1 - 1e-4) return true;
  if (Math.abs(m.y1 - base.y1) <= 1e-4) {
    if (candArDist < baseArDist - 0.05 && m.railLen <= base.railLen + 0.5) return true;
    if (candArea < baseArea * 0.9 && m.railLen <= base.railLen + 0.5) return true;
    if (m.railLen < base.railLen - 2.0 && candArea <= baseArea * 1.02) return true;
  }
  return false;
}

function isBetterOptMeasure(
  a: { rev: number; bend: number; m: RailMeasure; area: number; arDist: number },
  b: { rev: number; bend: number; m: RailMeasure; area: number; arDist: number } | null,
): boolean {
  if (!b) return true;
  if (a.rev !== b.rev) return a.rev < b.rev;
  if (a.bend !== b.bend) return a.bend < b.bend;
  if (Math.abs(a.m.y1 - b.m.y1) > 1e-6) return a.m.y1 < b.m.y1;
  if (a.m.crossings !== b.m.crossings) return a.m.crossings < b.m.crossings;
  if (a.m.sharedCrossings !== b.m.sharedCrossings) return a.m.sharedCrossings < b.m.sharedCrossings;
  if (a.m.railBends !== b.m.railBends) return a.m.railBends < b.m.railBends;
  if (Math.abs(a.arDist - b.arDist) > 0.05) return a.arDist < b.arDist;
  if (Math.abs(a.m.railLen - b.m.railLen) > 0.5) return a.m.railLen < b.m.railLen;
  return a.area < b.area - 1;
}

// ---------------------------------------------------------------------------
// 3. Candidate Generation for Paired Groups + Shared Twin Bridges
// ---------------------------------------------------------------------------

interface BridgeCandidate {
  readonly family: 'col-sand' | 'row-sand' | 'row-banner' | 'col-side' | 'adj-row' | 'adj-col';
  readonly shapeKey: string;
  readonly layout: Layout;
  readonly rev: number;
  readonly bend: number;
  readonly estY1: number;
  readonly estCross: number;
  readonly estLen: number;
  readonly area: number;
  readonly arDist: number;
}

function shapeOptionsForBridge(
  idx: DocArrangeIndex,
  bridgeId: string,
  orient: 'horiz' | 'vert',
): number[] {
  const ns = idx.directNonMountNodes.get(bridgeId) ?? [];
  const n = ns.length;
  if ((idx.childGroups.get(bridgeId)?.length ?? 0) > 0 || n < 2 || n > MAX_LEAF_RESHAPE_NODES) {
    return [0]; // 0 = keep rigid subtree
  }
  const raw: number[] = [];
  if (orient === 'horiz') {
    if (n <= 6) raw.push(n);
    if (n >= 4) raw.push(Math.ceil(n / 2));
  } else {
    if (n <= 6) raw.push(1);
    if (n >= 4) raw.push(2);
  }
  const out: number[] = [];
  for (const c of raw) {
    if (!out.includes(c) && canReshapeLeafToCols(idx, bridgeId, c)) out.push(c);
  }
  return out.length > 0 ? out : [0];
}

function measureBridgeDims(
  idx: DocArrangeIndex,
  layout: Layout,
  bridgeId: string,
  cols: number,
): { width: number; height: number } {
  if (cols <= 0) {
    const r = layout.groups[bridgeId];
    return { width: r?.width ?? 200, height: r?.height ?? 160 };
  }
  const g = idx.groupById.get(bridgeId);
  const ns = idx.directNonMountNodes.get(bridgeId) ?? [];
  if (!g || ns.length === 0) return { width: 200, height: 160 };
  const loopRoom = Math.max(0, ...ns.map((n) => idx.loopRoom.get(n.id) ?? 0));
  const d = measureLeafGridDims(g, ns.length, cols, loopRoom);
  return { width: d.width, height: d.height };
}

function placeBridgeAt(
  doc: DavDocument,
  trial: Layout,
  idx: DocArrangeIndex,
  bridgeId: string,
  cols: number,
  x: number,
  y: number,
): void {
  if (cols <= 0) {
    const r = trial.groups[bridgeId];
    if (r) shiftSubtree(trial, idx.tree, bridgeId, x - r.x, y - r.y);
    return;
  }
  reshapeSharedLeafGroup(doc, trial, bridgeId, { cols, x, y, peerLayout: trial }, idx);
}

function stackSibsVertically(
  trial: Layout,
  idx: DocArrangeIndex,
  sibIds: readonly string[],
  x: number,
  startY: number,
  vGap: number,
  alignRightEdge?: number,
): { bottom: number; maxRight: number } {
  let y = startY;
  let maxRight = x;
  for (const id of sibIds) {
    const r = itemRect(trial, idx, id);
    if (!r) continue;
    const tx = alignRightEdge !== undefined ? alignRightEdge - r.width : x;
    shiftSubtree(trial, idx.tree, id, tx - r.x, y - r.y);
    maxRight = Math.max(maxRight, tx + r.width);
    y += r.height + vGap;
  }
  return { bottom: sibIds.length > 0 ? y - vGap : startY, maxRight };
}

function rowSibsHorizontally(
  trial: Layout,
  idx: DocArrangeIndex,
  sibIds: readonly string[],
  centerX: number,
  y: number,
  hGap: number,
  minX: number,
): { bottom: number; maxRight: number } {
  let totalW = 0;
  let maxH = 0;
  let cnt = 0;
  for (const id of sibIds) {
    const r = itemRect(trial, idx, id);
    if (!r) continue;
    totalW += r.width;
    if (r.height > maxH) maxH = r.height;
    cnt++;
  }
  totalW += Math.max(0, cnt - 1) * hGap;
  let x = Math.max(minX, Math.round(centerX - totalW / 2));
  for (const id of sibIds) {
    const r = itemRect(trial, idx, id);
    if (!r) continue;
    shiftSubtree(trial, idx.tree, id, x - r.x, y - r.y);
    x += r.width + hGap;
  }
  return { bottom: cnt > 0 ? y + maxH : y, maxRight: cnt > 0 ? x - hGap : minX };
}

function maxHeightOf(layout: Layout, idx: DocArrangeIndex, ids: readonly string[]): number {
  let h = 0;
  for (const id of ids) {
    const r = itemRect(layout, idx, id);
    if (r && r.height > h) h = r.height;
  }
  return h;
}

function stackHeight(
  layout: Layout,
  idx: DocArrangeIndex,
  sibIds: readonly string[],
  vGap: number,
): number {
  let h = 0;
  let cnt = 0;
  for (const id of sibIds) {
    const r = itemRect(layout, idx, id);
    if (!r) continue;
    h += r.height;
    cnt++;
  }
  return cnt > 0 ? h + (cnt - 1) * vGap : 0;
}

function maxWidthOf(layout: Layout, idx: DocArrangeIndex, ids: readonly string[]): number {
  let w = 0;
  for (const id of ids) {
    const r = itemRect(layout, idx, id);
    if (r && r.width > w) w = r.width;
  }
  return w;
}

function respectsExternalOuterEdges(
  layout: Layout,
  idx: DocArrangeIndex,
  coreIds: readonly string[],
  roles: ScopeZoneRoles,
  tol: number,
): boolean {
  if (roles.scopeId !== null) return true;
  if (roles.externalIn.size === 0 && roles.externalOut.size === 0) return true;
  let coreMinX = Number.POSITIVE_INFINITY;
  let coreMaxR = Number.NEGATIVE_INFINITY;
  let coreMinY = Number.POSITIVE_INFINITY;
  let coreMaxB = Number.NEGATIVE_INFINITY;
  for (const id of coreIds) {
    const r = itemRect(layout, idx, id);
    if (!r) continue;
    if (r.x < coreMinX) coreMinX = r.x;
    if (rightOf(r) > coreMaxR) coreMaxR = rightOf(r);
    if (r.y < coreMinY) coreMinY = r.y;
    if (bottomOf(r) > coreMaxB) coreMaxB = bottomOf(r);
  }
  if (!Number.isFinite(coreMinX)) return true;
  for (const extId of roles.externalIn) {
    const r = itemRect(layout, idx, extId);
    if (!r) continue;
    // External-in must sit on the outer-left or outer-top edge (never pushed strictly inside).
    const onOuterLeft = r.x <= coreMinX + tol;
    const onOuterTop = r.y <= coreMinY + tol;
    if (!onOuterLeft && !onOuterTop) return false;
  }
  for (const extId of roles.externalOut) {
    const r = itemRect(layout, idx, extId);
    if (!r) continue;
    // External-out must sit on the outer-right or outer-bottom edge (never pushed strictly inside).
    const onOuterRight = rightOf(r) >= coreMaxR - tol;
    const onOuterBot = bottomOf(r) >= coreMaxB - tol;
    if (!onOuterRight && !onOuterBot) return false;
  }
  return true;
}

function orderMembersForPair(
  pairMembers: readonly string[],
  mfBlocks: ReadonlySet<string>,
  declOrder: ReadonlyMap<string, number>,
  preserveAnchorFirst: boolean,
): string[] {
  if (preserveAnchorFirst) return [...pairMembers];
  return [...pairMembers].sort((a, b) => {
    const ma = mfBlocks.has(a) ? 0 : 1;
    const mb = mfBlocks.has(b) ? 0 : 1;
    if (ma !== mb) return ma - mb;
    return (declOrder.get(a) ?? 0) - (declOrder.get(b) ?? 0);
  });
}

function generateCandidatesForPair(
  doc: DavDocument,
  cur: Layout,
  idx: DocArrangeIndex,
  allTwins: readonly TwinPair[],
  mfEdges: readonly MainFlowBlockEdge[],
  exemptions: ReadonlyMap<string | null, readonly WedgingBridgeExemption[]>,
  estStruct: PreparedEstStructure,
  pb: PairedSharedBridges,
  rootRoles: ScopeZoneRoles,
  baseRev: number,
  baseBend: number,
  baseArDist: number,
  opts: PairedArrangeOptions | undefined,
): BridgeCandidate[] {
  const parId = pb.parentId;
  const present = pb.pairMembers.filter((m) => m in cur.groups);
  if (present.length < 2) return [];

  const scopeRoles = parId === null ? rootRoles : classifyZoneRoles(doc, parId);
  const hGap = parId === null ? LAYOUT_TOP_H_GAP : LAYOUT_NESTED_H_GAP;
  const vGap = parId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const forceAlign = Boolean(opts?.forceAlign);

  const mfBlocksInScope = new Set<string>();
  for (const e of mfEdges) {
    if (e.scope === parId) {
      mfBlocksInScope.add(e.fromBlock);
      mfBlocksInScope.add(e.toBlock);
    }
  }
  const orderedMembers = orderMembersForPair(
    present,
    mfBlocksInScope,
    idx.declOrder,
    Boolean(pb.explicitLike && opts?.pairSpecs),
  );
  const memberSet = new Set(orderedMembers);
  const tplBlocks = opts?.templateBlocks;

  const availBridges = pb.bridges.filter((b) => b.groupId in cur.groups);
  // Single-bridge list: top bridge (+ 1 secondary pure-bag leaf bridge if primary isn't a pure leaf).
  const bridgeIds: string[] = [];
  for (const b of availBridges) {
    if (bridgeIds.length === 0) {
      bridgeIds.push(b.groupId);
    } else if (bridgeIds.length === 1 && !availBridges[0]?.isPureSharedBag && b.isPureSharedBag) {
      bridgeIds.push(b.groupId);
      break;
    }
  }

  const allSibs = directChildrenOfParent(doc, cur, parId);
  const baseMemberRect = (id: string): { width: number; height: number } => {
    const b = tplBlocks?.get(id);
    if (b) return { width: b.width, height: b.height };
    const r = cur.groups[id];
    return { width: r?.width ?? 200, height: r?.height ?? 160 };
  };
  const m0Dim = baseMemberRect(orderedMembers[0] as string);

  const seenKeys = new Set<string>();
  const out: BridgeCandidate[] = [];

  const finalizeAndRecord = (
    family: BridgeCandidate['family'],
    trial: Layout,
    placedBridges: readonly string[],
    lockedIds: ReadonlySet<string>,
    pushAxis: 'x' | 'y',
    needPush: boolean,
  ): void => {
    if (needPush) {
      pushOverlappingSiblings(doc, trial, parId, lockedIds, pushAxis, {
        idx: idx.tree,
        externalIn: parId === null ? rootRoles.externalIn : undefined,
        externalOut: parId === null ? rootRoles.externalOut : undefined,
      });
    }
    if (parId !== null) {
      adjustEnclosingAncestors(doc, trial, parId, {
        idx: idx.tree,
        allowShrink: true,
        externalIn: rootRoles.externalIn,
        externalOut: rootRoles.externalOut,
      });
    }
    normalizeOrigin(trial);
    const finished = idx.hasBorderMounts ? applyBorderMounts(doc, trial) : trial;
    opts?.afterPlace?.(finished);

    if (!areGroupMembersAligned(finished, orderedMembers, tol)) return;
    if (
      !forceAlign &&
      !allTwins.every(
        (t) => !isTwinAligned(cur, t.a, t.b, tol) || isTwinAligned(finished, t.a, t.b, tol),
      )
    ) {
      return;
    }
    if (opts?.isValidCandidate && !opts.isValidCandidate(finished)) return;
    if (
      !(forceAlign && placedBridges.length === 0) &&
      !respectsExternalOuterEdges(
        finished,
        idx,
        [...orderedMembers, ...placedBridges],
        scopeRoles,
        tol,
      )
    ) {
      return;
    }
    if (checkStructure(doc, finished).length !== 0) return;

    const [rev, bend] = flowViolTuple(doc, finished, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
    if (!forceAlign && (rev > baseRev || (rev === baseRev && bend > baseBend))) return;

    const arDist = aspectDistance(layoutAspect(finished), DEFAULT_RULE_CONFIG);
    if (!forceAlign && arDist > Math.max(1.0, baseArDist) + 1e-6) return;

    const sig = geoSignature(finished);
    if (seenKeys.has(sig)) return;
    seenKeys.add(sig);

    const est = estimate(finished, estStruct);
    const bKey = placedBridges
      .map((bid) => {
        const br = finished.groups[bid];
        return br ? `${bid}:${Math.round(br.width)}x${Math.round(br.height)}` : bid;
      })
      .join('+');
    const shapeKey = `${family}:${bKey}`;
    out.push({
      family,
      shapeKey,
      layout: finished,
      rev,
      bend,
      estY1: est.estY1,
      estCross: est.estCross,
      estLen: est.estLen,
      area: bboxSize(finished).area,
      arDist,
    });
  };

  // Determine container inner origin
  let innerX = ORIGIN.x;
  let innerY = ORIGIN.y;
  if (parId !== null) {
    const pr = cur.groups[parId];
    const pm = idx.groupById.get(parId);
    if (pr && pm) {
      innerX = pr.x + GROUP_PADDING;
      innerY = pr.y + groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon)) + GROUP_PADDING;
    }
  }

  for (const bridgeId of bridgeIds) {
    const upSet = new Set<string>([
      ...pb.upstreamSiblings,
      ...(parId === null ? [...rootRoles.externalIn] : []),
    ]);
    const downSet = new Set<string>([
      ...pb.downstreamSiblings,
      ...(parId === null ? [...rootRoles.externalOut] : []),
    ]);
    for (const m of memberSet) {
      upSet.delete(m);
      downSet.delete(m);
    }
    upSet.delete(bridgeId);
    downSet.delete(bridgeId);
    for (const u of upSet) downSet.delete(u);

    const upSibs = allSibs.filter((id) => upSet.has(id));
    const downSibs = allSibs.filter((id) => downSet.has(id));
    const restSibs = allSibs.filter(
      (id) => !memberSet.has(id) && id !== bridgeId && !upSet.has(id) && !downSet.has(id),
    );
    const fullRepack = restSibs.length === 0;
    const lockedCore = new Set<string>([...orderedMembers, bridgeId]);

    const horizColsList = shapeOptionsForBridge(idx, bridgeId, 'horiz');
    const vertColsList = shapeOptionsForBridge(idx, bridgeId, 'vert');

    const anchorMinX = Math.min(...orderedMembers.map((id) => cur.groups[id]?.x ?? innerX));
    const anchorMinY = Math.min(...orderedMembers.map((id) => cur.groups[id]?.y ?? innerY));

    if (fullRepack) {
      const upW = maxWidthOf(cur, idx, upSibs);
      const upH = stackHeight(cur, idx, upSibs, vGap);
      const downH = stackHeight(cur, idx, downSibs, vGap);
      const coreX = innerX + (upW > 0 ? upW + hGap : 0);

      // Family 1: Col-paired + Horizontal Sandwich ([m0] / [S_horiz] / [m1] ...)
      for (const hCols of horizColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
        const colW = Math.max(m0Dim.width, sDim.width);
        const mXOffsets =
          sDim.width > m0Dim.width + 2
            ? [coreX, coreX + Math.round((sDim.width - m0Dim.width) / 2)]
            : [coreX];

        for (const mX of mXOffsets) {
          const sX =
            sDim.width <= m0Dim.width ? mX + Math.round((m0Dim.width - sDim.width) / 2) : coreX;
          const m0Y = innerY;
          const sY = m0Y + m0Dim.height + vGap;
          let curY = sY + sDim.height + vGap;
          const memberYs: number[] = [m0Y];
          for (let mi = 1; mi < orderedMembers.length; mi++) {
            memberYs.push(curY);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          const coreBot = curY - vGap;
          const coreRight = Math.max(mX + m0Dim.width, sX + sDim.width);
          const upYs =
            upSibs.length > 0
              ? [m0Y, Math.max(innerY, m0Y + Math.round((coreBot - m0Y - upH) / 2))]
              : [m0Y];
          const uniqUpYs =
            upYs.length === 2 && Math.abs((upYs[0] as number) - (upYs[1] as number)) <= 8
              ? [upYs[0] as number]
              : upYs;

          for (const upY of uniqUpYs) {
            const downY =
              upY === m0Y ? m0Y : Math.max(innerY, m0Y + Math.round((coreBot - m0Y - downH) / 2));
            const trial = cloneLayout(cur);
            for (let mi = 0; mi < orderedMembers.length; mi++) {
              placeMemberAt(
                trial,
                idx,
                orderedMembers[mi] as string,
                mX,
                memberYs[mi] as number,
                tplBlocks,
              );
            }
            if (upSibs.length > 0)
              stackSibsVertically(trial, idx, upSibs, innerX, upY, vGap, coreX - hGap);
            if (downSibs.length > 0)
              stackSibsVertically(trial, idx, downSibs, coreRight + hGap, downY, vGap);
            // Place bridge AFTER peers are positioned so internal node ordering aligns directly to final peers!
            placeBridgeAt(doc, trial, idx, bridgeId, hCols, sX, sY);
            finalizeAndRecord('col-sand', trial, [bridgeId], lockedCore, 'y', false);
          }
          if (colW === m0Dim.width) break;
        }
      }

      // Family 2: Row-paired + Vertical Sandwich ([m0] — [S_vert] — [m1] ...)
      for (const vCols of vertColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        const rowH = Math.max(m0Dim.height, sDim.height);
        const sY = innerY + Math.max(0, Math.round((m0Dim.height - sDim.height) / 2));
        const m0X = coreX;
        const sX = m0X + m0Dim.width + hGap;
        let curX = sX + sDim.width + hGap;
        const memberXs: number[] = [m0X];
        for (let mi = 1; mi < orderedMembers.length; mi++) {
          memberXs.push(curX);
          curX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
        }
        const rowRight = curX - hGap;
        const upY = innerY + Math.max(0, Math.round((m0Dim.height - upH) / 2));

        // Variant 2a: downstream on outer-right; Variant 2b: downstream below bridge/last member
        const downModes: Array<'right' | 'below'> =
          downSibs.length > 0 ? ['right', 'below'] : ['right'];
        for (const dm of downModes) {
          const trial = cloneLayout(cur);
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(
              trial,
              idx,
              orderedMembers[mi] as string,
              memberXs[mi] as number,
              innerY,
              tplBlocks,
            );
          }
          if (upSibs.length > 0)
            stackSibsVertically(trial, idx, upSibs, innerX, upY, vGap, coreX - hGap);
          if (downSibs.length > 0) {
            if (dm === 'right') {
              const dy = innerY + Math.max(0, Math.round((m0Dim.height - downH) / 2));
              stackSibsVertically(trial, idx, downSibs, rowRight + hGap, dy, vGap);
            } else {
              const downW = maxWidthOf(trial, idx, downSibs);
              const dx = Math.max(sX, rowRight - downW);
              stackSibsVertically(trial, idx, downSibs, dx, innerY + rowH + vGap, vGap);
            }
          }
          placeBridgeAt(doc, trial, idx, bridgeId, vCols, sX, sY);
          finalizeAndRecord('row-sand', trial, [bridgeId], lockedCore, 'x', false);
        }

        // Variant 2c (top-down symmetric): `upSibs` centered above `[m0] — [S_vert] — [m1]`, `downSibs` centered below.
        if (upSibs.length > 0) {
          const upBandH = maxHeightOf(cur, idx, upSibs);
          const rowY = innerY + upBandH + vGap;
          const tdSX = innerX + m0Dim.width + hGap;
          let tdCurX = tdSX + sDim.width + hGap;
          const tdXs: number[] = [innerX];
          for (let mi = 1; mi < orderedMembers.length; mi++) {
            tdXs.push(tdCurX);
            tdCurX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
          }
          const tdRight = tdCurX - hGap;
          const tdMidX = (innerX + tdRight) / 2;
          const tdSY = rowY + Math.max(0, Math.round((m0Dim.height - sDim.height) / 2));

          const trial = cloneLayout(cur);
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(
              trial,
              idx,
              orderedMembers[mi] as string,
              tdXs[mi] as number,
              rowY,
              tplBlocks,
            );
          }
          rowSibsHorizontally(trial, idx, upSibs, tdMidX, innerY, hGap, innerX);
          if (downSibs.length > 0) {
            rowSibsHorizontally(trial, idx, downSibs, tdMidX, rowY + rowH + vGap, hGap, innerX);
          }
          placeBridgeAt(doc, trial, idx, bridgeId, vCols, tdSX, tdSY);
          finalizeAndRecord('row-sand', trial, [bridgeId], lockedCore, 'x', false);
        }
      }

      // Family 3: Row-paired + Horizontal Spanning Banner ([S_horiz] ABOVE or BELOW [m0] [m1] ...)
      for (const side of ['above', 'below'] as const) {
        for (const hCols of horizColsList) {
          const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
          let pairSpanW = 0;
          const memberXs: number[] = [];
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            memberXs.push(coreX + pairSpanW);
            pairSpanW += baseMemberRect(orderedMembers[mi] as string).width;
            if (mi < orderedMembers.length - 1) pairSpanW += hGap;
          }
          const sX = coreX + Math.max(0, Math.round((pairSpanW - sDim.width) / 2));
          const rowY = side === 'above' ? innerY + sDim.height + vGap : innerY;
          const sY = side === 'above' ? innerY : rowY + m0Dim.height + vGap;
          const upY = rowY + Math.max(0, Math.round((m0Dim.height - upH) / 2));
          const rowRight = Math.max(coreX + pairSpanW, sX + sDim.width);

          const trial = cloneLayout(cur);
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(
              trial,
              idx,
              orderedMembers[mi] as string,
              memberXs[mi] as number,
              rowY,
              tplBlocks,
            );
          }
          if (upSibs.length > 0)
            stackSibsVertically(trial, idx, upSibs, innerX, upY, vGap, coreX - hGap);
          if (downSibs.length > 0) {
            const dy = rowY + Math.max(0, Math.round((m0Dim.height - downH) / 2));
            stackSibsVertically(trial, idx, downSibs, rowRight + hGap, dy, vGap);
          }
          placeBridgeAt(doc, trial, idx, bridgeId, hCols, sX, sY);
          finalizeAndRecord('row-banner', trial, [bridgeId], lockedCore, 'y', false);

          // Top-down symmetric banner variant (`[up]` above `[m0] [m1]` above `[S_horiz]`).
          if (side === 'below' && upSibs.length > 0) {
            const upBandH = maxHeightOf(cur, idx, upSibs);
            const tdRowY = innerY + upBandH + vGap;
            const tdXs: number[] = [];
            let tdSpanW = 0;
            for (let mi = 0; mi < orderedMembers.length; mi++) {
              tdXs.push(innerX + tdSpanW);
              tdSpanW += baseMemberRect(orderedMembers[mi] as string).width;
              if (mi < orderedMembers.length - 1) tdSpanW += hGap;
            }
            const tdMidX = innerX + tdSpanW / 2;
            const tdSX = innerX + Math.max(0, Math.round((tdSpanW - sDim.width) / 2));
            const tdSY = tdRowY + m0Dim.height + vGap;
            const trialTd = cloneLayout(cur);
            for (let mi = 0; mi < orderedMembers.length; mi++) {
              placeMemberAt(
                trialTd,
                idx,
                orderedMembers[mi] as string,
                tdXs[mi] as number,
                tdRowY,
                tplBlocks,
              );
            }
            rowSibsHorizontally(trialTd, idx, upSibs, tdMidX, innerY, hGap, innerX);
            if (downSibs.length > 0) {
              rowSibsHorizontally(
                trialTd,
                idx,
                downSibs,
                tdMidX,
                tdSY + sDim.height + vGap,
                hGap,
                innerX,
              );
            }
            placeBridgeAt(doc, trialTd, idx, bridgeId, hCols, tdSX, tdSY);
            finalizeAndRecord('row-banner', trialTd, [bridgeId], lockedCore, 'y', false);
          }
        }
      }

      // Family 4: Col-paired + Vertical Side OR Horizontal Footer
      // 4a: Vertical side (`[m0 / m1 / ...] | [S_vert] | [down]`)
      for (const vCols of vertColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        const memberYs: number[] = [];
        let curY = innerY;
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          memberYs.push(curY);
          curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
        }
        const pairBot = curY - vGap;
        const pairH = pairBot - innerY;
        const sX = coreX + m0Dim.width + hGap;
        const sY = innerY + Math.max(0, Math.round((pairH - sDim.height) / 2));
        const upY = innerY + Math.max(0, Math.round((pairH - upH) / 2));

        const trial = cloneLayout(cur);
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          placeMemberAt(
            trial,
            idx,
            orderedMembers[mi] as string,
            coreX,
            memberYs[mi] as number,
            tplBlocks,
          );
        }
        if (upSibs.length > 0)
          stackSibsVertically(trial, idx, upSibs, innerX, upY, vGap, coreX - hGap);
        if (downSibs.length > 0) {
          const dy = innerY + Math.max(0, Math.round((pairH - downH) / 2));
          stackSibsVertically(trial, idx, downSibs, sX + sDim.width + hGap, dy, vGap);
        }
        placeBridgeAt(doc, trial, idx, bridgeId, vCols, sX, sY);
        finalizeAndRecord('col-side', trial, [bridgeId], lockedCore, 'x', false);
      }

      // 4b: Col-paired adjacent + Horizontal footer below (`[m0 / m1 / ... / S_horiz]`)
      for (const hCols of horizColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
        const memberYs: number[] = [];
        let curY = innerY;
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          memberYs.push(curY);
          curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
        }
        const sY = curY;
        const sX = coreX + Math.max(0, Math.round((m0Dim.width - sDim.width) / 2));
        const coreRight = Math.max(coreX + m0Dim.width, sX + sDim.width);

        const trial = cloneLayout(cur);
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          placeMemberAt(
            trial,
            idx,
            orderedMembers[mi] as string,
            coreX,
            memberYs[mi] as number,
            tplBlocks,
          );
        }
        if (upSibs.length > 0)
          stackSibsVertically(trial, idx, upSibs, innerX, innerY, vGap, coreX - hGap);
        if (downSibs.length > 0)
          stackSibsVertically(trial, idx, downSibs, coreRight + hGap, innerY, vGap);
        placeBridgeAt(doc, trial, idx, bridgeId, hCols, sX, sY);
        finalizeAndRecord('col-side', trial, [bridgeId], lockedCore, 'y', false);
      }
    } else {
      // Partial-scope placement (e.g. crowded nested container or 3+ sibling scope):
      // anchor at pair's current bbox (or m0.x) and push colliding siblings cleanly.
      const m0CurX = cur.groups[orderedMembers[0] as string]?.x ?? anchorMinX;
      const colAnchorXs = Math.abs(m0CurX - anchorMinX) > 4 ? [m0CurX, anchorMinX] : [anchorMinX];
      // Family 1: Col-paired + Horizontal Sandwich anchored at `(ax, anchorMinY)`
      for (const hCols of horizColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
        for (const ax of colAnchorXs) {
          const sX = ax + Math.round((m0Dim.width - sDim.width) / 2);
          const sY = anchorMinY + m0Dim.height + vGap;
          const trial = cloneLayout(cur);
          placeMemberAt(trial, idx, orderedMembers[0] as string, ax, anchorMinY, tplBlocks);
          let curY = sY + sDim.height + vGap;
          for (let mi = 1; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, ax, curY, tplBlocks);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          placeBridgeAt(doc, trial, idx, bridgeId, hCols, Math.max(innerX, sX), sY);
          finalizeAndRecord('col-sand', trial, [bridgeId], lockedCore, 'y', true);
        }
      }

      // Family 2: Row-paired + Vertical Sandwich anchored at `(anchorMinX, anchorMinY)`
      for (const vCols of vertColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        const sX = anchorMinX + m0Dim.width + hGap;
        const sY = anchorMinY + Math.max(0, Math.round((m0Dim.height - sDim.height) / 2));
        const trial = cloneLayout(cur);
        placeMemberAt(trial, idx, orderedMembers[0] as string, anchorMinX, anchorMinY, tplBlocks);
        let curX = sX + sDim.width + hGap;
        for (let mi = 1; mi < orderedMembers.length; mi++) {
          placeMemberAt(trial, idx, orderedMembers[mi] as string, curX, anchorMinY, tplBlocks);
          curX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
        }
        placeBridgeAt(doc, trial, idx, bridgeId, vCols, sX, sY);
        finalizeAndRecord('row-sand', trial, [bridgeId], lockedCore, 'x', true);
      }

      // Family 3: Row-paired + Horizontal Banner BELOW or ABOVE anchored at `(anchorMinX, anchorMinY)`
      for (const side of ['below', 'above'] as const) {
        for (const hCols of horizColsList) {
          const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
          const trial = cloneLayout(cur);
          const rowY = side === 'above' ? anchorMinY + sDim.height + vGap : anchorMinY;
          let curX = anchorMinX;
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, curX, rowY, tplBlocks);
            curX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
          }
          const spanW = curX - hGap - anchorMinX;
          const sX = anchorMinX + Math.max(0, Math.round((spanW - sDim.width) / 2));
          const sY = side === 'above' ? anchorMinY : rowY + m0Dim.height + vGap;
          placeBridgeAt(doc, trial, idx, bridgeId, hCols, sX, sY);
          finalizeAndRecord('row-banner', trial, [bridgeId], lockedCore, 'y', true);
        }
      }

      // Family 4a: Col-paired + Vertical Side RIGHT (`[m0 / m1 / ...] | [S_vert]`)
      for (const vCols of vertColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        for (const ax of colAnchorXs) {
          const trial = cloneLayout(cur);
          let curY = anchorMinY;
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, ax, curY, tplBlocks);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          const pairH = curY - vGap - anchorMinY;
          const sX = ax + m0Dim.width + hGap;
          const sY = anchorMinY + Math.max(0, Math.round((pairH - sDim.height) / 2));
          placeBridgeAt(doc, trial, idx, bridgeId, vCols, sX, sY);
          finalizeAndRecord('col-side', trial, [bridgeId], lockedCore, 'x', true);
        }
      }

      // Family 4b: Col-paired + Horizontal Footer BELOW (`[m0 / m1 / ... / S_horiz]`)
      for (const hCols of horizColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, hCols);
        for (const ax of colAnchorXs) {
          const trial = cloneLayout(cur);
          let curY = anchorMinY;
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, ax, curY, tplBlocks);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          const sX = Math.max(innerX, ax + Math.round((m0Dim.width - sDim.width) / 2));
          placeBridgeAt(doc, trial, idx, bridgeId, hCols, sX, curY);
          finalizeAndRecord('col-side', trial, [bridgeId], lockedCore, 'y', true);
        }
      }
    }
  }

  // Multi-bridge coordination (`availBridges.length >= 2`): place top 2 shared bridges together
  // (excluding BOTH from `restSibs` so dual-bridge scopes remain eligible for full repack).
  if (availBridges.length >= 2) {
    const b1 = availBridges[0]?.groupId as string;
    const b2 = availBridges[1]?.groupId as string;
    const dualIds: readonly [string, string] = [b1, b2];
    const dualSet = new Set<string>(dualIds);
    const upSetD = new Set<string>([
      ...pb.upstreamSiblings,
      ...(parId === null ? [...rootRoles.externalIn] : []),
    ]);
    const downSetD = new Set<string>([
      ...pb.downstreamSiblings,
      ...(parId === null ? [...rootRoles.externalOut] : []),
    ]);
    for (const id of [...memberSet, ...dualSet]) {
      upSetD.delete(id);
      downSetD.delete(id);
    }
    for (const u of upSetD) downSetD.delete(u);

    const upSibsD = allSibs.filter((id) => upSetD.has(id));
    const downSibsD = allSibs.filter((id) => downSetD.has(id));
    const restSibsD = allSibs.filter(
      (id) => !memberSet.has(id) && !dualSet.has(id) && !upSetD.has(id) && !downSetD.has(id),
    );
    const fullRepackD = restSibsD.length === 0;
    const lockedDual = new Set<string>([...orderedMembers, b1, b2]);
    const anchorMinX = Math.min(...orderedMembers.map((id) => cur.groups[id]?.x ?? innerX));
    const anchorMinY = Math.min(...orderedMembers.map((id) => cur.groups[id]?.y ?? innerY));
    const upW = fullRepackD ? maxWidthOf(cur, idx, upSibsD) : 0;
    const upH = fullRepackD ? stackHeight(cur, idx, upSibsD, vGap) : 0;
    const downH = fullRepackD ? stackHeight(cur, idx, downSibsD, vGap) : 0;
    const baseCoreX = fullRepackD ? innerX + (upW > 0 ? upW + hGap : 0) : anchorMinX;
    const baseCoreY = fullRepackD ? innerY : anchorMinY;

    const hColsMap = new Map<string, number>([
      [b1, shapeOptionsForBridge(idx, b1, 'horiz')[0] ?? 0],
      [b2, shapeOptionsForBridge(idx, b2, 'horiz')[0] ?? 0],
    ]);
    const vColsMap = new Map<string, number>([
      [b1, shapeOptionsForBridge(idx, b1, 'vert')[0] ?? 0],
      [b2, shapeOptionsForBridge(idx, b2, 'vert')[0] ?? 0],
    ]);

    const placeDualUpDown = (
      trial: Layout,
      coreTop: number,
      coreBot: number,
      coreRight: number,
    ): void => {
      if (!fullRepackD) return;
      const coreH = coreBot - coreTop;
      if (upSibsD.length > 0) {
        const uy = coreTop + Math.max(0, Math.round((coreH - upH) / 2));
        stackSibsVertically(trial, idx, upSibsD, innerX, uy, vGap, baseCoreX - hGap);
      }
      if (downSibsD.length > 0) {
        const dy = coreTop + Math.max(0, Math.round((coreH - downH) / 2));
        stackSibsVertically(trial, idx, downSibsD, coreRight + hGap, dy, vGap);
      }
    };

    const dualOrders: ReadonlyArray<readonly [string, string]> = [
      [b1, b2],
      [b2, b1],
    ];
    for (const [firstB, secondB] of dualOrders) {
      const h1 = hColsMap.get(firstB) ?? 0;
      const h2 = hColsMap.get(secondB) ?? 0;
      const v1 = vColsMap.get(firstB) ?? 0;
      const v2 = vColsMap.get(secondB) ?? 0;
      const hd1 = measureBridgeDims(idx, cur, firstB, h1);
      const hd2 = measureBridgeDims(idx, cur, secondB, h2);
      const vd1 = measureBridgeDims(idx, cur, firstB, v1);
      const vd2 = measureBridgeDims(idx, cur, secondB, v2);

      // D1: Col-paired + Dual Side-by-Side Horizontal Sandwich (`[m0] / [b1_h  b2_h] / [m1] ...`)
      {
        const dualW = hd1.width + hGap + hd2.width;
        const dualH = Math.max(hd1.height, hd2.height);
        const colW = Math.max(m0Dim.width, dualW);
        const mX = baseCoreX + Math.max(0, Math.round((colW - m0Dim.width) / 2));
        const bRowX = baseCoreX + Math.max(0, Math.round((colW - dualW) / 2));
        const sY = baseCoreY + m0Dim.height + vGap;
        const trial = cloneLayout(cur);
        placeMemberAt(trial, idx, orderedMembers[0] as string, mX, baseCoreY, tplBlocks);
        let curY = sY + dualH + vGap;
        for (let mi = 1; mi < orderedMembers.length; mi++) {
          placeMemberAt(trial, idx, orderedMembers[mi] as string, mX, curY, tplBlocks);
          curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
        }
        placeDualUpDown(trial, baseCoreY, curY - vGap, baseCoreX + colW);
        placeBridgeAt(
          doc,
          trial,
          idx,
          firstB,
          h1,
          bRowX,
          sY + Math.round((dualH - hd1.height) / 2),
        );
        placeBridgeAt(
          doc,
          trial,
          idx,
          secondB,
          h2,
          bRowX + hd1.width + hGap,
          sY + Math.round((dualH - hd2.height) / 2),
        );
        finalizeAndRecord('col-sand', trial, [firstB, secondB], lockedDual, 'y', !fullRepackD);
      }

      // D2: Row-paired + Dual Stacked Vertical Sandwich (`[m0] — [b1_v / b2_v] — [m1] ...`)
      {
        const dualW = Math.max(vd1.width, vd2.width);
        const dualH = vd1.height + vGap + vd2.height;
        const rowH = Math.max(m0Dim.height, dualH);
        const mY = baseCoreY + Math.max(0, Math.round((rowH - m0Dim.height) / 2));
        const bColY = baseCoreY + Math.max(0, Math.round((rowH - dualH) / 2));
        const sX = baseCoreX + m0Dim.width + hGap;
        const trial = cloneLayout(cur);
        placeMemberAt(trial, idx, orderedMembers[0] as string, baseCoreX, mY, tplBlocks);
        let curX = sX + dualW + hGap;
        for (let mi = 1; mi < orderedMembers.length; mi++) {
          placeMemberAt(trial, idx, orderedMembers[mi] as string, curX, mY, tplBlocks);
          curX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
        }
        placeDualUpDown(trial, baseCoreY, baseCoreY + rowH, curX - hGap);
        placeBridgeAt(doc, trial, idx, firstB, v1, sX + Math.round((dualW - vd1.width) / 2), bColY);
        placeBridgeAt(
          doc,
          trial,
          idx,
          secondB,
          v2,
          sX + Math.round((dualW - vd2.width) / 2),
          bColY + vd1.height + vGap,
        );
        finalizeAndRecord('row-sand', trial, [firstB, secondB], lockedDual, 'x', !fullRepackD);
      }

      // D3: Row-paired + Split Top/Bottom Horizontal Banners (`[b1_h]` above `[m0] [m1] ...`, `[b2_h]` below)
      {
        let pairSpanW = 0;
        const memberXs: number[] = [];
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          memberXs.push(baseCoreX + pairSpanW);
          pairSpanW += baseMemberRect(orderedMembers[mi] as string).width;
          if (mi < orderedMembers.length - 1) pairSpanW += hGap;
        }
        const totalW = Math.max(pairSpanW, hd1.width, hd2.width);
        const shiftM = Math.max(0, Math.round((totalW - pairSpanW) / 2));
        const rowY = baseCoreY + hd1.height + vGap;
        const botY = rowY + m0Dim.height + vGap;
        const trial = cloneLayout(cur);
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          placeMemberAt(
            trial,
            idx,
            orderedMembers[mi] as string,
            (memberXs[mi] as number) + shiftM,
            rowY,
            tplBlocks,
          );
        }
        placeDualUpDown(trial, baseCoreY, botY + hd2.height, baseCoreX + totalW);
        placeBridgeAt(
          doc,
          trial,
          idx,
          firstB,
          h1,
          baseCoreX + Math.max(0, Math.round((totalW - hd1.width) / 2)),
          baseCoreY,
        );
        placeBridgeAt(
          doc,
          trial,
          idx,
          secondB,
          h2,
          baseCoreX + Math.max(0, Math.round((totalW - hd2.width) / 2)),
          botY,
        );
        finalizeAndRecord('row-banner', trial, [firstB, secondB], lockedDual, 'y', !fullRepackD);
      }

      // D4: 3+ Members Dual Interleaved Corridors (`[m0]—[b1]—[m1]—[b2]—[m2]` & vertical equivalent)
      if (orderedMembers.length >= 3) {
        // Row interleaved
        {
          const rowH = Math.max(m0Dim.height, vd1.height, vd2.height);
          const mY = baseCoreY + Math.max(0, Math.round((rowH - m0Dim.height) / 2));
          const trial = cloneLayout(cur);
          let curX = baseCoreX;
          placeMemberAt(trial, idx, orderedMembers[0] as string, curX, mY, tplBlocks);
          curX += baseMemberRect(orderedMembers[0] as string).width + hGap;
          const b1X = curX;
          curX += vd1.width + hGap;
          placeMemberAt(trial, idx, orderedMembers[1] as string, curX, mY, tplBlocks);
          curX += baseMemberRect(orderedMembers[1] as string).width + hGap;
          const b2X = curX;
          curX += vd2.width + hGap;
          for (let mi = 2; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, curX, mY, tplBlocks);
            curX += baseMemberRect(orderedMembers[mi] as string).width + hGap;
          }
          placeDualUpDown(trial, baseCoreY, baseCoreY + rowH, curX - hGap);
          placeBridgeAt(
            doc,
            trial,
            idx,
            firstB,
            v1,
            b1X,
            baseCoreY + Math.max(0, Math.round((rowH - vd1.height) / 2)),
          );
          placeBridgeAt(
            doc,
            trial,
            idx,
            secondB,
            v2,
            b2X,
            baseCoreY + Math.max(0, Math.round((rowH - vd2.height) / 2)),
          );
          finalizeAndRecord('row-sand', trial, [firstB, secondB], lockedDual, 'x', !fullRepackD);
        }
        // Col interleaved
        {
          const colW = Math.max(m0Dim.width, hd1.width, hd2.width);
          const mX = baseCoreX + Math.max(0, Math.round((colW - m0Dim.width) / 2));
          const trial = cloneLayout(cur);
          let curY = baseCoreY;
          placeMemberAt(trial, idx, orderedMembers[0] as string, mX, curY, tplBlocks);
          curY += baseMemberRect(orderedMembers[0] as string).height + vGap;
          const b1Y = curY;
          curY += hd1.height + vGap;
          placeMemberAt(trial, idx, orderedMembers[1] as string, mX, curY, tplBlocks);
          curY += baseMemberRect(orderedMembers[1] as string).height + vGap;
          const b2Y = curY;
          curY += hd2.height + vGap;
          for (let mi = 2; mi < orderedMembers.length; mi++) {
            placeMemberAt(trial, idx, orderedMembers[mi] as string, mX, curY, tplBlocks);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          placeDualUpDown(trial, baseCoreY, curY - vGap, baseCoreX + colW);
          placeBridgeAt(
            doc,
            trial,
            idx,
            firstB,
            h1,
            baseCoreX + Math.max(0, Math.round((colW - hd1.width) / 2)),
            b1Y,
          );
          placeBridgeAt(
            doc,
            trial,
            idx,
            secondB,
            h2,
            baseCoreX + Math.max(0, Math.round((colW - hd2.width) / 2)),
            b2Y,
          );
          finalizeAndRecord('col-sand', trial, [firstB, secondB], lockedDual, 'y', !fullRepackD);
        }
      }
    }
  }

  // In Mode H (`forceAlign`), also include standard adjacent aligned candidates as guaranteed fallbacks.
  if (forceAlign) {
    const anchorR = cur.groups[orderedMembers[0] as string] as Rect;
    const minX = Math.min(...orderedMembers.map((id) => cur.groups[id]?.x ?? innerX));
    const minY = Math.min(...orderedMembers.map((id) => cur.groups[id]?.y ?? innerY));
    const byX = [...orderedMembers].sort(
      (a, b) => (cur.groups[a]?.x ?? 0) - (cur.groups[b]?.x ?? 0),
    );
    const byY = [...orderedMembers].sort(
      (a, b) => (cur.groups[a]?.y ?? 0) - (cur.groups[b]?.y ?? 0),
    );

    const addAdj = (
      axis: 'row' | 'col',
      ord: readonly string[],
      ax: number,
      ay: number,
      clearFirst: boolean,
    ) => {
      const trial = cloneLayout(cur);
      const locked = new Set(ord);
      let cx = ax;
      let cy = ay;
      if (clearFirst) {
        const others = directChildrenOfParent(doc, trial, parId).filter((id) => !locked.has(id));
        let maxB = Number.NEGATIVE_INFINITY;
        let oMinX = Number.POSITIVE_INFINITY;
        for (const oid of others) {
          const r = itemRect(trial, idx, oid);
          if (!r) continue;
          if (bottomOf(r) > maxB) maxB = bottomOf(r);
          if (r.x < oMinX) oMinX = r.x;
        }
        if (Number.isFinite(maxB)) {
          cx = Number.isFinite(oMinX) ? oMinX : ax;
          cy = Math.ceil(maxB + vGap);
        }
      }
      for (const mid of ord) {
        placeMemberAt(trial, idx, mid, cx, cy, tplBlocks);
        const r = trial.groups[mid] as Rect;
        if (axis === 'row') cx += r.width + hGap;
        else cy += r.height + vGap;
      }
      finalizeAndRecord(
        axis === 'row' ? 'adj-row' : 'adj-col',
        trial,
        [],
        locked,
        axis === 'row' ? 'y' : 'x',
        true,
      );
    };

    addAdj('row', byX, minX, anchorR.y, false);
    addAdj('row', orderedMembers, minX, minY, false);
    addAdj('col', byY, anchorR.x, minY, false);
    addAdj('col', orderedMembers, minX, minY, false);
    if (out.length === 0) {
      addAdj('row', orderedMembers, minX, minY, true);
      addAdj('col', orderedMembers, minX, minY, true);
    }
  }

  return out;
}

/**
 * Arranges paired (`like` or automatic sibling `twin`) groups together with their
 * `shared-twin-bridge` sibling(s) across all 4 flexible families (Col+Horiz-Sandwich,
 * Row+Vert-Sandwich, Row+Horiz-Banner, Col+Vert-Side/Horiz-Footer) plus coordinated
 * dual-bridge arrangements, pre-screening via `fastEstimator` and committing strictly
 * via `railEvaluator` (Mode H hard-align for unaligned `like` classes; Mode O strict
 * Pareto gate when already aligned or automatic twins).
 */
export function arrangePairedSharedBridges(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
  opts?: PairedArrangeOptions,
): Layout {
  const forceAlign = Boolean(opts?.forceAlign);
  if (doc.groups.length < (forceAlign ? 2 : 3)) return layout;
  if (!forceAlign && !railEvaluator) return layout;

  const bridgedPairs = findSharedBridgesForPairs(doc, opts?.pairSpecs);
  if (bridgedPairs.length === 0 && !forceAlign) return layout;

  // In Mode H (`forceAlign`), if `pairSpecs` was passed with 0 bridges, still build an empty-bridge entry for fallback.
  const workList: PairedSharedBridges[] =
    bridgedPairs.length > 0
      ? [...bridgedPairs]
      : (opts?.pairSpecs ?? []).map((spec) => ({
          parentId: spec.parentId,
          pairMembers: spec.members,
          explicitLike: Boolean(spec.explicitLike),
          bridges: [],
          upstreamSiblings: [],
          downstreamSiblings: [],
        }));
  if (workList.length === 0) return layout;

  const idx = buildDocArrangeIndex(doc);
  const allTwins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  const mfEdges = extractMainFlow(doc).blockEdges;
  const exemptions = wedgingBridgeExemptionsOf(doc);
  const rootRoles = classifyZoneRoles(doc, null);
  const estStruct = prepareStructure(buildEstEntryFromDoc(doc));

  let cur = layout;
  let curMeasure: RailMeasure | null = null;

  for (const pb of workList) {
    const [baseRev, baseBend] = flowViolTuple(doc, cur, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
    const baseArDist = aspectDistance(layoutAspect(cur), DEFAULT_RULE_CONFIG);
    const baseArea = bboxSize(cur).area;

    const cands = generateCandidatesForPair(
      doc,
      cur,
      idx,
      allTwins,
      mfEdges,
      exemptions,
      estStruct,
      pb,
      rootRoles,
      baseRev,
      baseBend,
      baseArDist,
      opts,
    );
    if (cands.length === 0) continue;

    const cmpFast = (a: BridgeCandidate, b: BridgeCandidate): number =>
      a.rev - b.rev ||
      a.bend - b.bend ||
      a.arDist - b.arDist ||
      a.estY1 - b.estY1 ||
      a.estCross - b.estCross ||
      a.estLen - b.estLen ||
      a.area - b.area;
    cands.sort(cmpFast);

    if (forceAlign) {
      // Pick up to 3 diverse finalists: best col-family, best row-family, best overall.
      const isRowFam = (f: BridgeCandidate['family']) =>
        f === 'row-sand' || f === 'row-banner' || f === 'adj-row';
      const finalists: BridgeCandidate[] = [];
      const addFin = (c: BridgeCandidate | undefined) => {
        if (c && !finalists.includes(c) && finalists.length < MAX_HARD_ROUTES) finalists.push(c);
      };
      addFin(cands[0]);
      addFin(cands.find((c) => isRowFam(c.family)));
      addFin(cands.find((c) => !isRowFam(c.family)));
      if (!railEvaluator || finalists.length === 1) {
        cur = (finalists[0] as BridgeCandidate).layout;
        curMeasure = null;
        continue;
      }
      let best: {
        cand: BridgeCandidate;
        rev: number;
        bend: number;
        m: RailMeasure;
        area: number;
      } | null = null;
      for (const f of finalists) {
        const m = railEvaluator(doc, f.layout);
        const item = { cand: f, rev: f.rev, bend: f.bend, m, area: f.area };
        if (isBetterHardMeasure(item, best)) best = item;
      }
      if (best) {
        best.m.pin?.();
        cur = best.cand.layout;
        curMeasure = best.m;
      }
      continue;
    }

    // Mode O (strict Pareto optimization): unified diagram-size-independent fastEstimator
    // pre-screen rejecting rail-length growth while routing <= 3 diverse finalists.
    const baseEst = estimate(cur, estStruct);
    const promising = cands.filter(
      (c) =>
        c.estLen <= baseEst.estLen * 1.02 + 2.0 &&
        (c.estY1 <= baseEst.estY1 + 0.1 ||
          (c.estY1 <= baseEst.estY1 + 0.25 &&
            (c.area < baseArea * 0.9 || c.arDist < baseArDist - 0.05))),
    );
    if (promising.length === 0) continue;

    const isRowFam = (f: BridgeCandidate['family']) =>
      f === 'row-sand' || f === 'row-banner' || f === 'adj-row';
    const top = promising[0] as BridgeCandidate;
    const finalists: BridgeCandidate[] = [top];
    const addFin = (c: BridgeCandidate | undefined) => {
      if (c && !finalists.includes(c) && finalists.length < MAX_OPT_ROUTES) finalists.push(c);
    };
    // Include best runner-up with a distinct bridge shape/family (e.g. 4x1 vs 2x2 strip)
    addFin(promising.find((c) => c.shapeKey !== top.shapeKey && c.estY1 <= top.estY1 + 0.25));
    // Include best competitive opposite-axis candidate (row-paired vs col-paired)
    addFin(
      promising.find(
        (c) => isRowFam(c.family) !== isRowFam(top.family) && c.estY1 <= top.estY1 + 0.35,
      ),
    );
    if (finalists.length < 2 && promising.length >= 2) addFin(promising[1]);

    if (!curMeasure) curMeasure = (railEvaluator as RailEvaluator)(doc, cur);
    let best: {
      cand: BridgeCandidate;
      rev: number;
      bend: number;
      m: RailMeasure;
      area: number;
      arDist: number;
    } | null = null;
    for (const f of finalists) {
      const m = (railEvaluator as RailEvaluator)(doc, f.layout);
      if (!passesStrictPareto(m, curMeasure, f.area, baseArea, f.arDist, baseArDist)) continue;
      const item = { cand: f, rev: f.rev, bend: f.bend, m, area: f.area, arDist: f.arDist };
      if (isBetterOptMeasure(item, best)) best = item;
    }
    if (best) {
      best.m.pin?.();
      cur = best.cand.layout;
      curMeasure = best.m;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}

// ---------------------------------------------------------------------------
// 4. Shared Peer-Stats Helper & Non-Twin `shared-foundation` Reshaping
// ---------------------------------------------------------------------------

interface PeerStats {
  readonly minPx: number;
  readonly maxPx: number;
  readonly minPy: number;
  readonly maxPy: number;
  readonly peerSpanX: number;
  readonly peerSpanY: number;
  readonly peerMeanX: number;
  readonly peerMeanY: number;
  readonly pCnt: number;
  readonly sibMinX: number;
  readonly sibMaxR: number;
  readonly sibMinY: number;
  readonly sibMaxB: number;
}

function measurePeerStats(
  doc: DavDocument,
  layout: Layout,
  idx: DocArrangeIndex,
  scopeId: string | null,
  groupId: string,
): PeerStats {
  const ownSet = new Set<string>([groupId, ...(idx.descNodes.get(groupId) ?? [])]);
  const scopeSibs = directChildrenOfParent(doc, layout, scopeId);
  const sibOfItem = new Map<string, string>();
  for (const sid of scopeSibs) {
    sibOfItem.set(sid, sid);
    if (idx.groupById.has(sid)) {
      for (const gid of idx.descGroups.get(sid) ?? []) sibOfItem.set(gid, sid);
      for (const nid of idx.descNodes.get(sid) ?? []) sibOfItem.set(nid, sid);
    }
  }
  let minPx = Number.POSITIVE_INFINITY;
  let maxPx = Number.NEGATIVE_INFINITY;
  let minPy = Number.POSITIVE_INFINITY;
  let maxPy = Number.NEGATIVE_INFINITY;
  let sumPx = 0;
  let sumPy = 0;
  let pCnt = 0;
  let sibMinX = Number.POSITIVE_INFINITY;
  let sibMaxR = Number.NEGATIVE_INFINITY;
  let sibMinY = Number.POSITIVE_INFINITY;
  let sibMaxB = Number.NEGATIVE_INFINITY;
  for (const e of idx.edges) {
    const fromIn = ownSet.has(e.from);
    const toIn = ownSet.has(e.to);
    if (fromIn === toIn) continue;
    const other = fromIn ? e.to : e.from;
    const pr = itemRect(layout, idx, other);
    if (!pr) continue;
    const [cx, cy] = rectCenter(pr);
    if (cx < minPx) minPx = cx;
    if (cx > maxPx) maxPx = cx;
    if (cy < minPy) minPy = cy;
    if (cy > maxPy) maxPy = cy;
    sumPx += cx;
    sumPy += cy;
    pCnt++;
    const otherSib = sibOfItem.get(other);
    if (otherSib && otherSib !== groupId) {
      const sr = itemRect(layout, idx, otherSib);
      if (sr) {
        if (sr.x < sibMinX) sibMinX = sr.x;
        if (rightOf(sr) > sibMaxR) sibMaxR = rightOf(sr);
        if (sr.y < sibMinY) sibMinY = sr.y;
        if (bottomOf(sr) > sibMaxB) sibMaxB = bottomOf(sr);
      }
    }
  }
  return {
    minPx,
    maxPx,
    minPy,
    maxPy,
    peerSpanX: pCnt > 0 ? maxPx - minPx : 0,
    peerSpanY: pCnt > 0 ? maxPy - minPy : 0,
    peerMeanX: pCnt > 0 ? sumPx / pCnt : 0,
    peerMeanY: pCnt > 0 ? sumPy / pCnt : 0,
    pCnt,
    sibMinX,
    sibMaxR,
    sibMinY,
    sibMaxB,
  };
}

function respectsRootExternalBoundaries(
  doc: DavDocument,
  layout: Layout,
  idx: DocArrangeIndex,
  rootRoles: ScopeZoneRoles,
  tol: number,
): boolean {
  if (rootRoles.externalIn.size === 0 && rootRoles.externalOut.size === 0) return true;
  const topSibs = directChildrenOfParent(doc, layout, null);
  const coreIds = topSibs.filter(
    (id) => !rootRoles.externalIn.has(id) && !rootRoles.externalOut.has(id),
  );
  if (coreIds.length === 0) return true;
  return respectsExternalOuterEdges(layout, idx, coreIds, rootRoles, tol);
}

interface LeafOptCand {
  readonly layout: Layout;
  readonly rev: number;
  readonly bend: number;
  readonly estY1: number;
  readonly estCross: number;
  readonly estLen: number;
  readonly area: number;
  readonly arDist: number;
}

/**
 * Flexibly reshapes non-twin / non-`like` cross-cutting `shared-foundation` leaf groups
 * (`横長` wide strip/grid when spanning wide horizontal peers, `縦長` tall strip/grid when
 * sitting in a vertical corridor), committing strictly via `railEvaluator` Mode O Pareto gate.
 */
export function reshapeSharedFoundations(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
  protectedGroups?: ReadonlySet<string>,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;

  const allRoles = classifyAllZoneRoles(doc);
  const idx = buildDocArrangeIndex(doc);
  const allTwins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  const twinMemberIds = new Set<string>();
  for (const t of allTwins) {
    twinMemberIds.add(t.a);
    twinMemberIds.add(t.b);
  }
  const mfEdges = extractMainFlow(doc).blockEdges;
  const exemptions = wedgingBridgeExemptionsOf(doc);
  const rootRoles = allRoles.get(null) ?? classifyZoneRoles(doc, null);
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;

  // Collect eligible non-twin `shared-foundation` leaf groups bottom-up (deepest scope first).
  const depthOf = (sc: string | null): number => {
    let d = 0;
    for (let p = sc; p !== null; p = idx.groupById.get(p)?.parentId ?? null) d++;
    return d;
  };
  const targets: Array<{ scopeId: string | null; groupId: string; depth: number }> = [];
  for (const [scopeId, roles] of allRoles) {
    for (const gid of roles.sharedFoundations) {
      if (
        roles.sharedTwinBridges.has(gid) ||
        twinMemberIds.has(gid) ||
        protectedGroups?.has(gid) ||
        !(gid in layout.groups) ||
        (idx.childGroups.get(gid)?.length ?? 0) > 0
      ) {
        continue;
      }
      const nCount = idx.directNonMountNodes.get(gid)?.length ?? 0;
      if (nCount < 3 || nCount > MAX_LEAF_RESHAPE_NODES) continue;
      targets.push({ scopeId, groupId: gid, depth: depthOf(scopeId) });
    }
  }
  if (targets.length === 0) return layout;
  targets.sort(
    (a, b) =>
      b.depth - a.depth ||
      (idx.declOrder.get(a.groupId) ?? 0) - (idx.declOrder.get(b.groupId) ?? 0),
  );

  let estStruct: PreparedEstStructure | null = null;
  let cur = layout;
  let curMeasure: RailMeasure | null = null;

  for (const { scopeId, groupId } of targets) {
    const gr = cur.groups[groupId];
    if (!gr) continue;

    const ps = measurePeerStats(doc, cur, idx, scopeId, groupId);
    if (ps.pCnt < 2) continue;

    const tryHoriz =
      gr.height > gr.width * 1.1 &&
      (ps.peerSpanX > ps.peerSpanY * 1.1 || gr.height / Math.max(1, gr.width) >= 1.8);
    const tryVert = gr.width > gr.height * 1.8 && ps.peerSpanY > ps.peerSpanX * 1.3;
    if (!tryHoriz && !tryVert) continue;

    const colOptions: number[] = [];
    if (tryHoriz)
      colOptions.push(...shapeOptionsForBridge(idx, groupId, 'horiz').filter((c) => c > 0));
    if (tryVert)
      colOptions.push(...shapeOptionsForBridge(idx, groupId, 'vert').filter((c) => c > 0));
    if (colOptions.length === 0) continue;

    const [baseRev, baseBend] = flowViolTuple(doc, cur, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
    const { width: baseW, height: baseH, area: baseArea } = bboxSize(cur);
    const baseArDist = aspectDistance(layoutAspect(cur), DEFAULT_RULE_CONFIG);
    estStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
    const baseEst = estimate(cur, estStruct);
    const hGap = scopeId === null ? LAYOUT_TOP_H_GAP : LAYOUT_NESTED_H_GAP;
    const vGap = scopeId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP;
    let minL = ORIGIN.x;
    let minT = ORIGIN.y;
    if (scopeId !== null) {
      const pr = cur.groups[scopeId];
      const pm = idx.groupById.get(scopeId);
      if (pr && pm) {
        minL = pr.x + GROUP_PADDING;
        minT = pr.y + groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon)) + GROUP_PADDING;
      }
    }

    const seen = new Set<string>([geoSignature(cur)]);
    const cands: LeafOptCand[] = [];

    for (const cols of colOptions) {
      const dims = measureBridgeDims(idx, cur, groupId, cols);
      if (Math.abs(dims.width - gr.width) <= 2 && Math.abs(dims.height - gr.height) <= 2) continue;

      const anchors: Array<readonly [number, number]> = [];
      const addAnchor = (ax: number, ay: number) => {
        const cx = Math.max(minL, Math.round(ax));
        const cy = Math.max(minT, Math.round(ay));
        if (!anchors.some(([px, py]) => Math.abs(px - cx) <= 4 && Math.abs(py - cy) <= 4)) {
          anchors.push([cx, cy]);
        }
      };

      if (tryHoriz) {
        const isAbovePeers = bottomOf(gr) <= ps.minPy + tol;
        addAnchor(ps.peerMeanX - dims.width / 2, isAbovePeers ? bottomOf(gr) - dims.height : gr.y);
        if (Number.isFinite(ps.sibMaxB)) {
          const bandMidX = (ps.sibMinX + ps.sibMaxR) / 2;
          addAnchor(bandMidX - dims.width / 2, ps.sibMaxB + vGap);
          addAnchor(bandMidX - dims.width / 2, ps.sibMinY - vGap - dims.height);
        }
      } else {
        const isLeftOfPeers = rightOf(gr) <= ps.minPx + tol;
        addAnchor(isLeftOfPeers ? rightOf(gr) - dims.width : gr.x, ps.peerMeanY - dims.height / 2);
        if (Number.isFinite(ps.sibMaxR)) {
          const bandMidY = (ps.sibMinY + ps.sibMaxB) / 2;
          addAnchor(ps.sibMaxR + hGap, bandMidY - dims.height / 2);
        }
      }

      for (const [tx, ty] of anchors) {
        const trial = cloneLayout(cur);
        if (
          !reshapeSharedLeafGroup(doc, trial, groupId, { cols, x: tx, y: ty, peerLayout: cur }, idx)
        ) {
          continue;
        }
        pushOverlappingSiblings(doc, trial, scopeId, new Set([groupId]), tryHoriz ? 'y' : 'x', {
          idx: idx.tree,
          externalIn: scopeId === null ? rootRoles.externalIn : undefined,
          externalOut: scopeId === null ? rootRoles.externalOut : undefined,
        });
        if (scopeId !== null) {
          adjustEnclosingAncestors(doc, trial, scopeId, {
            idx: idx.tree,
            allowShrink: true,
            externalIn: rootRoles.externalIn,
            externalOut: rootRoles.externalOut,
          });
        }
        normalizeOrigin(trial);
        const finished = idx.hasBorderMounts ? applyBorderMounts(doc, trial) : trial;

        if (
          !allTwins.every(
            (t) => !isTwinAligned(cur, t.a, t.b, tol) || isTwinAligned(finished, t.a, t.b, tol),
          )
        ) {
          continue;
        }
        if (checkStructure(doc, finished).length !== 0) continue;
        const [rev, bend] = flowViolTuple(doc, finished, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
        if (rev > baseRev || (rev === baseRev && bend > baseBend)) continue;
        const { width: candW, height: candH, area } = bboxSize(finished);
        const arDist = aspectDistance(layoutAspect(finished), DEFAULT_RULE_CONFIG);
        // Removing empty vertical height by flattening a dangling pole inside existing width
        // legitimately raises W/H; let strict Pareto (crossings, bends, railLen, area/Y1) decide.
        const flattenedPoleInBounds = tryHoriz && candW <= baseW + 1 && candH < baseH - 20;
        if (!flattenedPoleInBounds && arDist > Math.max(1.0, baseArDist) + 1e-6) continue;

        const sig = geoSignature(finished);
        if (seen.has(sig)) continue;
        seen.add(sig);

        const est = estimate(finished, estStruct);
        const okFoundEst =
          est.estLen <= baseEst.estLen * 1.02 + 2.0 &&
          (est.estY1 <= baseEst.estY1 + 0.1 ||
            (est.estY1 <= baseEst.estY1 + 0.25 &&
              (area < baseArea * 0.9 || arDist < baseArDist - 0.05)));
        if (!okFoundEst) {
          continue;
        }
        cands.push({
          layout: finished,
          rev,
          bend,
          estY1: est.estY1,
          estCross: est.estCross,
          estLen: est.estLen,
          area,
          arDist,
        });
      }
    }

    if (cands.length === 0) continue;
    cands.sort(
      (a, b) =>
        a.rev - b.rev ||
        a.bend - b.bend ||
        a.estY1 - b.estY1 ||
        a.area - b.area ||
        a.estLen - b.estLen,
    );

    if (!curMeasure) curMeasure = railEvaluator(doc, cur);
    let best: {
      cand: LeafOptCand;
      rev: number;
      bend: number;
      m: RailMeasure;
      area: number;
      arDist: number;
    } | null = null;
    const limit = Math.min(MAX_FOUNDATION_ROUTES, cands.length);
    for (let i = 0; i < limit; i++) {
      const f = cands[i] as LeafOptCand;
      const m = railEvaluator(doc, f.layout);
      if (!passesStrictPareto(m, curMeasure, f.area, baseArea, f.arDist, baseArDist)) continue;
      const item = { cand: f, rev: f.rev, bend: f.bend, m, area: f.area, arDist: f.arDist };
      if (isBetterOptMeasure(item, best)) best = item;
    }
    if (best) {
      best.m.pin?.();
      cur = best.cand.layout;
      curMeasure = best.m;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}

// ---------------------------------------------------------------------------
// 5. Active `external-in` / `external-out` Leaf Boundary Optimization
// ---------------------------------------------------------------------------

/**
 * Optimizes non-twin / non-`like` leaf `external-in` and `external-out` boundary groups
 * via (A) zero-resize internal peer-barycenter/crossing-minimizing node reordering and
 * (B) outer-edge-preserving compact 2-col or horizontal shape flex, strictly gated by
 * `fastEstimator` pre-screening (`<= 2` real routes/group) and Mode O Pareto acceptance.
 */
export function optimizeExternalBoundaryGroups(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
  protectedGroups?: ReadonlySet<string>,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;

  const allRoles = classifyAllZoneRoles(doc);
  const idx = buildDocArrangeIndex(doc);
  const allTwins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  const twinMemberIds = new Set<string>();
  for (const t of allTwins) {
    twinMemberIds.add(t.a);
    twinMemberIds.add(t.b);
  }
  const mfEdges = extractMainFlow(doc).blockEdges;
  const exemptions = wedgingBridgeExemptionsOf(doc);
  const rootRoles = allRoles.get(null) ?? classifyZoneRoles(doc, null);
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;

  const depthOf = (sc: string | null): number => {
    let d = 0;
    for (let p = sc; p !== null; p = idx.groupById.get(p)?.parentId ?? null) d++;
    return d;
  };
  const targets: Array<{
    scopeId: string | null;
    groupId: string;
    kind: 'in' | 'out';
    depth: number;
  }> = [];
  for (const [scopeId, roles] of allRoles) {
    for (const [kind, set] of [
      ['in', roles.externalIn],
      ['out', roles.externalOut],
    ] as const) {
      for (const gid of set) {
        if (
          twinMemberIds.has(gid) ||
          protectedGroups?.has(gid) ||
          !(gid in layout.groups) ||
          (idx.childGroups.get(gid)?.length ?? 0) > 0
        ) {
          continue;
        }
        const nCount = idx.directNonMountNodes.get(gid)?.length ?? 0;
        if (nCount < 2 || nCount > MAX_LEAF_RESHAPE_NODES) continue;
        targets.push({ scopeId, groupId: gid, kind, depth: depthOf(scopeId) });
      }
    }
  }
  if (targets.length === 0) return layout;
  targets.sort(
    (a, b) =>
      b.depth - a.depth ||
      (idx.declOrder.get(a.groupId) ?? 0) - (idx.declOrder.get(b.groupId) ?? 0),
  );

  let estStruct: PreparedEstStructure | null = null;
  let cur = layout;
  let curMeasure: RailMeasure | null = null;

  for (const { scopeId, groupId, kind } of targets) {
    const gr = cur.groups[groupId];
    if (!gr) continue;
    const ns = idx.directNonMountNodes.get(groupId) ?? [];
    const nCount = ns.length;
    if (nCount < 2 || nCount > MAX_LEAF_RESHAPE_NODES) continue;

    const ps = measurePeerStats(doc, cur, idx, scopeId, groupId);
    if (ps.pCnt < 1) continue;

    const [baseRev, baseBend] = flowViolTuple(doc, cur, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
    const { width: baseW, height: baseH, area: baseArea } = bboxSize(cur);
    const baseArDist = aspectDistance(layoutAspect(cur), DEFAULT_RULE_CONFIG);
    estStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
    const baseEst = estimate(cur, estStruct);
    const vGap = scopeId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP;
    let minL = ORIGIN.x;
    let minT = ORIGIN.y;
    if (scopeId !== null) {
      const pr = cur.groups[scopeId];
      const pm = idx.groupById.get(scopeId);
      if (pr && pm) {
        minL = pr.x + GROUP_PADDING;
        minT = pr.y + groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon)) + GROUP_PADDING;
      }
    }

    const seen = new Set<string>([geoSignature(cur)]);
    const cands: LeafOptCand[] = [];

    // Candidate A: In-place internal peer-barycenter/crossing-minimizing node reorder (0 px frame change).
    {
      const trial = cloneLayout(cur);
      if (reorderLeafGroupInPlace(trial, idx, groupId, cur)) {
        const finished = idx.hasBorderMounts ? applyBorderMounts(doc, trial) : trial;
        if (checkStructure(doc, finished).length === 0) {
          const [rev, bend] = flowViolTuple(
            doc,
            finished,
            mfEdges,
            DEFAULT_RULE_CONFIG,
            exemptions,
          );
          if (rev <= baseRev && (rev < baseRev || bend <= baseBend)) {
            const sig = geoSignature(finished);
            if (!seen.has(sig)) {
              seen.add(sig);
              const est = estimate(finished, estStruct);
              if (
                est.estLen <= baseEst.estLen + 1.0 &&
                (est.estCross < baseEst.estCross ||
                  (est.estY1 < baseEst.estY1 - 0.05 && est.estLen <= baseEst.estLen))
              ) {
                cands.push({
                  layout: finished,
                  rev,
                  bend,
                  estY1: est.estY1,
                  estCross: est.estCross,
                  estLen: est.estLen,
                  area: baseArea,
                  arDist: baseArDist,
                });
              }
            }
          }
        }
      }
    }

    // Candidate B: Outer-edge-preserving compact shape flex (2-col vertical OR wide-peer horizontal).
    const xBuckets = new Set<number>();
    for (const n of ns) {
      const nr = cur.nodes[n.id];
      if (nr) xBuckets.add(Math.round(nr.x / 20));
    }
    const curCols = Math.max(1, Math.min(nCount, xBuckets.size));

    const tryShapeCandidate = (
      cols: number,
      tx: number,
      ty: number,
      pushAxis: 'x' | 'y',
      isHorizFlex: boolean,
    ): void => {
      const trial = cloneLayout(cur);
      if (
        !reshapeSharedLeafGroup(doc, trial, groupId, { cols, x: tx, y: ty, peerLayout: cur }, idx)
      ) {
        return;
      }
      pushOverlappingSiblings(doc, trial, scopeId, new Set([groupId]), pushAxis, {
        idx: idx.tree,
        externalIn: scopeId === null ? rootRoles.externalIn : undefined,
        externalOut: scopeId === null ? rootRoles.externalOut : undefined,
      });
      if (scopeId !== null) {
        adjustEnclosingAncestors(doc, trial, scopeId, {
          idx: idx.tree,
          allowShrink: true,
          externalIn: rootRoles.externalIn,
          externalOut: rootRoles.externalOut,
        });
      }
      normalizeOrigin(trial);
      const finished = idx.hasBorderMounts ? applyBorderMounts(doc, trial) : trial;

      if (
        !allTwins.every(
          (t) => !isTwinAligned(cur, t.a, t.b, tol) || isTwinAligned(finished, t.a, t.b, tol),
        )
      ) {
        return;
      }
      if (scopeId === null && !respectsRootExternalBoundaries(doc, finished, idx, rootRoles, tol)) {
        return;
      }
      if (checkStructure(doc, finished).length !== 0) return;
      const [rev, bend] = flowViolTuple(doc, finished, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
      if (rev > baseRev || (rev === baseRev && bend > baseBend)) return;
      const { width: candW, height: candH, area } = bboxSize(finished);
      const arDist = aspectDistance(layoutAspect(finished), DEFAULT_RULE_CONFIG);
      const flattenedPoleInBounds = isHorizFlex && candW <= baseW + 1 && candH < baseH - 20;
      if (!flattenedPoleInBounds && arDist > Math.max(1.0, baseArDist) + 1e-6) return;

      const sig = geoSignature(finished);
      if (seen.has(sig)) return;
      seen.add(sig);

      const est = estimate(finished, estStruct as PreparedEstStructure);
      if (
        est.estLen > baseEst.estLen + 2.0 ||
        (est.estY1 >= baseEst.estY1 - 0.05 &&
          est.estCross >= baseEst.estCross &&
          !(
            est.estY1 <= baseEst.estY1 + 0.02 &&
            (area < baseArea * 0.88 || arDist < baseArDist - 0.1)
          ))
      ) {
        return;
      }
      cands.push({
        layout: finished,
        rev,
        bend,
        estY1: est.estY1,
        estCross: est.estCross,
        estLen: est.estLen,
        area,
        arDist,
      });
    };

    // B1: Tall 1-col boundary pole -> compact 2-col vertical strip preserving outer edge.
    if (
      curCols === 1 &&
      nCount >= 4 &&
      gr.height > gr.width * 2.0 &&
      canReshapeLeafToCols(idx, groupId, 2)
    ) {
      const dims = measureBridgeDims(idx, cur, groupId, 2);
      const anchors: Array<readonly [number, number]> = [];
      const addAnchor = (ax: number, ay: number) => {
        const cx = Math.max(minL, Math.round(ax));
        const cy = Math.max(minT, Math.round(ay));
        if (!anchors.some(([px, py]) => Math.abs(px - cx) <= 4 && Math.abs(py - cy) <= 4)) {
          anchors.push([cx, cy]);
        }
      };
      const midY = ps.peerMeanY - dims.height / 2;
      if (kind === 'in') {
        addAnchor(rightOf(gr) - dims.width, midY);
        addAnchor(rightOf(gr) - dims.width, gr.y);
        addAnchor(gr.x, midY);
      } else {
        addAnchor(gr.x, midY);
        addAnchor(gr.x, gr.y);
      }
      for (const [tx, ty] of anchors) {
        tryShapeCandidate(2, tx, ty, 'x', false);
      }
    }

    // B2: Horizontal strip when external boundary sits above/below wide peers.
    if (gr.height > gr.width * 1.2 && ps.peerSpanX > ps.peerSpanY * 1.2 && nCount >= 3) {
      const hColsList = shapeOptionsForBridge(idx, groupId, 'horiz').filter((c) => c > curCols);
      for (const cols of hColsList) {
        const dims = measureBridgeDims(idx, cur, groupId, cols);
        const anchors: Array<readonly [number, number]> = [];
        const addAnchor = (ax: number, ay: number) => {
          const cx = Math.max(minL, Math.round(ax));
          const cy = Math.max(minT, Math.round(ay));
          if (!anchors.some(([px, py]) => Math.abs(px - cx) <= 4 && Math.abs(py - cy) <= 4)) {
            anchors.push([cx, cy]);
          }
        };
        const bandMidX = Number.isFinite(ps.sibMaxR) ? (ps.sibMinX + ps.sibMaxR) / 2 : ps.peerMeanX;
        if (kind === 'in') {
          if (bottomOf(gr) <= ps.minPy + tol) {
            addAnchor(ps.peerMeanX - dims.width / 2, bottomOf(gr) - dims.height);
          }
          if (Number.isFinite(ps.sibMinY)) {
            addAnchor(bandMidX - dims.width / 2, ps.sibMinY - vGap - dims.height);
          }
        } else {
          if (gr.y >= ps.maxPy - tol) {
            addAnchor(ps.peerMeanX - dims.width / 2, gr.y);
          }
          if (Number.isFinite(ps.sibMaxB)) {
            addAnchor(bandMidX - dims.width / 2, ps.sibMaxB + vGap);
          }
        }
        for (const [tx, ty] of anchors) {
          tryShapeCandidate(cols, tx, ty, 'y', true);
        }
      }
    }

    if (cands.length === 0) continue;
    cands.sort(
      (a, b) =>
        a.rev - b.rev ||
        a.bend - b.bend ||
        a.estY1 - b.estY1 ||
        a.estCross - b.estCross ||
        a.area - b.area ||
        a.estLen - b.estLen,
    );

    if (!curMeasure) curMeasure = railEvaluator(doc, cur);
    let best: {
      cand: LeafOptCand;
      rev: number;
      bend: number;
      m: RailMeasure;
      area: number;
      arDist: number;
    } | null = null;
    const limit = Math.min(MAX_EXT_ROUTES, cands.length);
    for (let i = 0; i < limit; i++) {
      const f = cands[i] as LeafOptCand;
      const m = railEvaluator(doc, f.layout);
      if (!passesStrictPareto(m, curMeasure, f.area, baseArea, f.arDist, baseArDist)) continue;
      const item = { cand: f, rev: f.rev, bend: f.bend, m, area: f.area, arDist: f.arDist };
      if (isBetterOptMeasure(item, best)) best = item;
    }
    if (best) {
      best.m.pin?.();
      cur = best.cand.layout;
      curMeasure = best.m;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}
