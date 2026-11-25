import type { DavDocument, DavGroup } from '../model/types';
import {
  directChildrenOfParent,
  getLayoutTreeIndex,
  type LayoutTreeIndex,
  rectOfItem,
} from './layoutGeom';
import { crossingsOf, type Segment } from './links';
import {
  bottomOf,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  NODE_SIZE,
  type Rect,
  rightOf,
  selfLoopRoom,
  zoneMinWidth,
} from './metrics';
import type { RailMeasure } from './routerHook';
import type { ScopeZoneRoles } from './zoneRoles';

const LEAF_H_GAP = 36;
const LEAF_V_GAP = 14;
export const MAX_LEAF_RESHAPE_NODES = 8;

export interface LeafReshapeOptions {
  readonly cols: number;
  readonly x: number;
  readonly y: number;
  readonly peerLayout?: Layout;
}

export interface ArrangeEdge {
  readonly from: string;
  readonly to: string;
  readonly animate: boolean;
  readonly bidir: boolean;
}

export interface DocArrangeIndex {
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

export interface PeerStats {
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

export function buildDocArrangeIndex(doc: DavDocument): DocArrangeIndex {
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

export function itemRect(layout: Layout, idx: DocArrangeIndex, id: string): Rect | undefined {
  return rectOfItem(layout, id, idx.groupById);
}

export function rectCenter(r: Rect): readonly [number, number] {
  return [r.x + r.width / 2, r.y + r.height / 2];
}

export function geoSignature(layout: Layout): string {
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
// 1. Flexible Shared Leaf Reshaper (`reshapeSharedLeafGroup` / `reorderLeafGroupInPlace`)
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

export function canReshapeLeafToCols(idx: DocArrangeIndex, groupId: string, cols: number): boolean {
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
    const animSegs: Segment[] = [];
    let manh = 0;
    for (let i = 0; i < ord.length; i++) {
      const nid = ord[i] as string;
      const [sx, sy] = slotCenters[i] as readonly [number, number];
      const info = extTargets.get(nid);
      if (!info) continue;
      for (const [px, py, w] of info.peers) {
        const seg: Segment = {
          from: nid,
          to: `${Math.round(px)},${Math.round(py)}`,
          ax: sx,
          ay: sy,
          bx: px,
          by: py,
        };
        segs.push(seg);
        if (w > 1) animSegs.push(seg);
        manh += (Math.abs(sx - px) + Math.abs(sy - py)) * w;
      }
    }
    const allCross = segs.length >= 2 ? crossingsOf(segs) : 0;
    const animCross = animSegs.length >= 2 ? crossingsOf(animSegs) : 0;
    return [allCross + animCross * 2, manh];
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
export function reorderLeafGroupInPlace(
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

export function shapeOptionsForBridge(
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

export function measureBridgeDims(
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

// ---------------------------------------------------------------------------
// 2. Real-Router Comparison Gates, Peer Stats & External Boundary Checks
// ---------------------------------------------------------------------------

export function isBetterHardMeasure(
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

export function passesStrictPareto(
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

export function isBetterOptMeasure(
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

export function computePeerStats(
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

export function respectsExternalOuterEdges(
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

export function respectsRootExternalBoundaries(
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
