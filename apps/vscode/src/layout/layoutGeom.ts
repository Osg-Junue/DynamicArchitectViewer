import type { DavDocument, DavGroup, DavNode } from '../model/types';
import {
  bottomOf,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  ORIGIN,
  type Rect,
  rectOverlaps,
  rightOf,
  zoneMinWidth,
} from './metrics';

export const LAYOUT_TOP_H_GAP = 60;
export const LAYOUT_TOP_V_GAP = 34;
export const LAYOUT_NESTED_H_GAP = 36;
export const LAYOUT_NESTED_V_GAP = 22;

export interface BlockRects {
  readonly width: number;
  readonly height: number;
  readonly groups: ReadonlyMap<string, Rect>;
  readonly nodes: ReadonlyMap<string, Rect>;
}

export interface BboxSize {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly area: number;
}

export interface LayoutTreeIndex {
  readonly groupById: ReadonlyMap<string, DavGroup>;
  readonly nodeById: ReadonlyMap<string, DavNode>;
  readonly declOrder: ReadonlyMap<string, number>;
  readonly childGroups: ReadonlyMap<string, readonly string[]>;
  readonly directNonMountNodes: ReadonlyMap<string, readonly DavNode[]>;
  readonly descGroups: ReadonlyMap<string, readonly string[]>;
  readonly descNodeIds: ReadonlyMap<string, readonly string[]>;
  readonly descNodes: ReadonlyMap<string, readonly DavNode[]>;
  readonly hasBorderMounts: boolean;
}

export interface PushSiblingsOptions {
  readonly idx?: LayoutTreeIndex | undefined;
  readonly externalIn?: ReadonlySet<string> | undefined;
  readonly externalOut?: ReadonlySet<string> | undefined;
  readonly hGap?: number | undefined;
  readonly vGap?: number | undefined;
}

export interface AdjustAncestorsOptions {
  readonly idx?: LayoutTreeIndex | undefined;
  readonly allowShrink?: boolean | undefined;
  readonly externalIn?: ReadonlySet<string> | undefined;
  readonly externalOut?: ReadonlySet<string> | undefined;
}

interface SerialLink {
  readonly from: string;
  readonly to: string;
  animate: boolean;
  solidAnimate: boolean;
  hasStatic: boolean;
}

const treeIndexCache = new WeakMap<DavDocument, LayoutTreeIndex>();
const serialLinksCache = new WeakMap<DavDocument, readonly SerialLink[]>();

/** Builds (and WeakMap-caches) the structural group/node containment and declaration-order index. */
export function getLayoutTreeIndex(doc: DavDocument): LayoutTreeIndex {
  const hit = treeIndexCache.get(doc);
  if (hit) return hit;

  const groupById = new Map<string, DavGroup>();
  const nodeById = new Map<string, DavNode>();
  const declOrder = new Map<string, number>();
  const childGroups = new Map<string, string[]>();
  const directNonMountNodes = new Map<string, DavNode[]>();
  const descGroups = new Map<string, string[]>();
  const descNodeIds = new Map<string, string[]>();
  const descNodes = new Map<string, DavNode[]>();

  for (let i = 0; i < doc.groups.length; i++) {
    const g = doc.groups[i] as DavGroup;
    groupById.set(g.id, g);
    declOrder.set(g.id, i);
    childGroups.set(g.id, []);
    directNonMountNodes.set(g.id, []);
    descGroups.set(g.id, [g.id]);
    descNodeIds.set(g.id, []);
    descNodes.set(g.id, []);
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

  let hasBorderMounts = false;
  const nodeOffset = doc.groups.length;
  for (let i = 0; i < doc.nodes.length; i++) {
    const n = doc.nodes[i] as DavNode;
    nodeById.set(n.id, n);
    declOrder.set(n.id, nodeOffset + i);
    if (n.mount === 'border') hasBorderMounts = true;
    if (n.parentId !== undefined && groupById.has(n.parentId)) {
      if (n.mount !== 'border') directNonMountNodes.get(n.parentId)?.push(n);
      for (
        let p: string | undefined = n.parentId;
        p !== undefined;
        p = groupById.get(p)?.parentId
      ) {
        descNodeIds.get(p)?.push(n.id);
        descNodes.get(p)?.push(n);
      }
    }
  }

  const idx: LayoutTreeIndex = {
    groupById,
    nodeById,
    declOrder,
    childGroups,
    directNonMountNodes,
    descGroups,
    descNodeIds,
    descNodes,
    hasBorderMounts,
  };
  treeIndexCache.set(doc, idx);
  return idx;
}

/** Computes enclosing bounding box `{ x, y, width, height, area }` across all layout rects. */
export function bboxSize(layout: Layout): BboxSize {
  let x0 = Number.POSITIVE_INFINITY;
  let y0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let y1 = Number.NEGATIVE_INFINITY;
  let count = 0;
  for (const rec of [layout.nodes, layout.groups]) {
    for (const k in rec) {
      const r = rec[k];
      if (!r) continue;
      if (r.x < x0) x0 = r.x;
      if (r.y < y0) y0 = r.y;
      const rx = rightOf(r);
      const by = bottomOf(r);
      if (rx > x1) x1 = rx;
      if (by > y1) y1 = by;
      count++;
    }
  }
  if (count === 0) return { x: 0, y: 0, width: 0, height: 0, area: 0 };
  const width = Math.max(0, x1 - x0);
  const height = Math.max(0, y1 - y0);
  return { x: x0, y: y0, width, height, area: width * height };
}

/** Returns the layout rectangle for a group or node ID. */
export function rectOfItem(
  layout: Layout,
  id: string,
  groupById?: ReadonlyMap<string, DavGroup>,
): Rect | undefined {
  if (groupById) return groupById.has(id) ? layout.groups[id] : layout.nodes[id];
  return layout.groups[id] ?? layout.nodes[id];
}

/** Lists direct child group IDs and non-border-mounted direct node IDs present in `layout`. */
export function directChildrenOfParent(
  doc: DavDocument,
  layout: Layout,
  parentId: string | null,
): string[] {
  const out: string[] = [];
  for (const g of doc.groups) {
    if ((g.parentId ?? null) === parentId && g.id in layout.groups) out.push(g.id);
  }
  for (const n of doc.nodes) {
    if ((n.parentId ?? null) === parentId && n.mount !== 'border' && n.id in layout.nodes) {
      out.push(n.id);
    }
  }
  return out;
}

/** Translates a node or an entire group subtree (all descendant groups & nodes) by `(dx, dy)`. */
export function shiftSubtree(
  layout: Layout,
  docOrIdx: DavDocument | LayoutTreeIndex,
  rootId: string,
  dx: number,
  dy: number,
): void {
  if (dx === 0 && dy === 0) return;
  const idx = 'groupById' in docOrIdx ? docOrIdx : getLayoutTreeIndex(docOrIdx);
  if (idx.groupById.has(rootId)) {
    for (const gid of idx.descGroups.get(rootId) ?? []) {
      const r = layout.groups[gid];
      if (r) {
        r.x += dx;
        r.y += dy;
      }
    }
    for (const nid of idx.descNodeIds.get(rootId) ?? []) {
      const r = layout.nodes[nid];
      if (r) {
        r.x += dx;
        r.y += dy;
      }
    }
  } else {
    const r = layout.nodes[rootId];
    if (r) {
      r.x += dx;
      r.y += dy;
    }
  }
}

/** Stamps a pre-built block's relative group/node rectangles at `(x, y)` inside `layout`. */
export function stampBlockAt(
  layout: Layout,
  memberId: string,
  block: BlockRects,
  x: number,
  y: number,
): void {
  for (const [gid, br] of block.groups) {
    layout.groups[gid] = { x: x + br.x, y: y + br.y, width: br.width, height: br.height };
  }
  for (const [nid, br] of block.nodes) {
    layout.nodes[nid] = { x: x + br.x, y: y + br.y, width: br.width, height: br.height };
  }
  layout.groups[memberId] = { x, y, width: block.width, height: block.height };
}

/** True iff all `members` exist, are pairwise non-overlapping, and share a row or column track. */
export function areGroupMembersAligned(
  layout: Layout,
  members: readonly string[],
  tol: number,
): boolean {
  if (members.length < 2) return true;
  const rects = members.map((id) => layout.groups[id]).filter((r): r is Rect => r !== undefined);
  if (rects.length !== members.length) return false;
  for (let i = 0; i < rects.length; i++) {
    for (let j = i + 1; j < rects.length; j++) {
      if (rectOverlaps(rects[i] as Rect, rects[j] as Rect)) return false;
    }
  }
  const r0 = rects[0] as Rect;
  if (rects.every((r) => Math.abs(r.y - r0.y) <= tol && Math.abs(r.height - r0.height) <= tol)) {
    return true;
  }
  return rects.every((r) => Math.abs(r.x - r0.x) <= tol && Math.abs(r.width - r0.width) <= tol);
}

/** Shifts every rectangle in `layout` so `minX >= ORIGIN.x` and `minY >= ORIGIN.y`. */
export function normalizeOrigin(layout: Layout): void {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  for (const r of [...Object.values(layout.groups), ...Object.values(layout.nodes)]) {
    if (r.x < minX) minX = r.x;
    if (r.y < minY) minY = r.y;
  }
  const dx = minX < ORIGIN.x ? Math.ceil(ORIGIN.x - minX) : 0;
  const dy = minY < ORIGIN.y ? Math.ceil(ORIGIN.y - minY) : 0;
  if (dx === 0 && dy === 0) return;
  for (const r of Object.values(layout.groups)) {
    r.x += dx;
    r.y += dy;
  }
  for (const r of Object.values(layout.nodes)) {
    r.x += dx;
    r.y += dy;
  }
}

/**
 * Resolves sibling overlaps inside `parentId` while keeping `lockedIds` fixed.
 * When `externalIn` / `externalOut` sets are supplied, keeps external-in siblings pushed toward
 * the outer-left/negative X side and external-out siblings toward the outer-right/positive X side.
 */
export function pushOverlappingSiblings(
  doc: DavDocument,
  layout: Layout,
  parentId: string | null,
  lockedIds: ReadonlySet<string>,
  primaryAxis: 'x' | 'y',
  opts: PushSiblingsOptions = {},
): void {
  const idx = opts.idx ?? getLayoutTreeIndex(doc);
  const sibs = directChildrenOfParent(doc, layout, parentId);
  const hGap = opts.hGap ?? (parentId === null ? LAYOUT_TOP_H_GAP : LAYOUT_NESTED_H_GAP);
  const vGap = opts.vGap ?? (parentId === null ? LAYOUT_TOP_V_GAP : LAYOUT_NESTED_V_GAP);
  const axes: readonly ('x' | 'y')[] = primaryAxis === 'x' ? ['x', 'y'] : ['y', 'x'];
  const { externalIn, externalOut } = opts;

  for (let round = 0; round < 12; round++) {
    let moved = false;
    for (const ax of axes) {
      const gap = ax === 'x' ? hGap : vGap;
      for (const a of sibs) {
        const ra = rectOfItem(layout, a, idx.groupById);
        if (!ra) continue;
        for (const b of sibs) {
          if (a === b || lockedIds.has(b)) continue;
          const rb = rectOfItem(layout, b, idx.groupById);
          if (!rb) continue;
          const expandedA: Rect = {
            x: ra.x - hGap / 2,
            y: ra.y - vGap / 2,
            width: ra.width + hGap,
            height: ra.height + vGap,
          };
          if (!rectOverlaps(expandedA, rb)) continue;
          const aStart = ax === 'x' ? ra.x : ra.y;
          const aEnd = ax === 'x' ? rightOf(ra) : bottomOf(ra);
          const bStart = ax === 'x' ? rb.x : rb.y;
          const bEnd = ax === 'x' ? rightOf(rb) : bottomOf(rb);
          const aMid = (aStart + aEnd) / 2;
          const bMid = (bStart + bEnd) / 2;
          const forceNeg = ax === 'x' && Boolean(externalIn?.has(b));
          const forcePos = ax === 'x' && Boolean(externalOut?.has(b));
          if (lockedIds.has(a) || forceNeg || forcePos) {
            const goNeg = forceNeg || (!forcePos && bMid < aMid);
            const need = goNeg ? bEnd + gap - aStart : aEnd + gap - bStart;
            if (need > 0.5) {
              const delta = goNeg ? -Math.ceil(need) : Math.ceil(need);
              shiftSubtree(layout, idx, b, ax === 'x' ? delta : 0, ax === 'y' ? delta : 0);
              moved = true;
            }
          } else if (bStart >= aStart) {
            const need = aEnd + gap - bStart;
            if (need > 0.5) {
              shiftSubtree(
                layout,
                idx,
                b,
                ax === 'x' ? Math.ceil(need) : 0,
                ax === 'y' ? Math.ceil(need) : 0,
              );
              moved = true;
            }
          }
        }
      }
    }
    if (!moved) break;
  }
}

/**
 * Expands (and when `allowShrink` is true, tightens) enclosing ancestor frames starting at
 * `startParentId`, pushing overlapping uncle siblings whenever an ancestor grows.
 */
export function adjustEnclosingAncestors(
  doc: DavDocument,
  layout: Layout,
  startParentId: string | null,
  opts: AdjustAncestorsOptions = {},
): void {
  const idx = opts.idx ?? getLayoutTreeIndex(doc);
  const allowShrink = opts.allowShrink ?? false;
  let curPar: string | null = startParentId;

  while (curPar !== null) {
    const pr = layout.groups[curPar];
    const pm = idx.groupById.get(curPar);
    if (!pr || !pm) break;
    const chIds = directChildrenOfParent(doc, layout, curPar);
    if (chIds.length > 0) {
      let minX = Number.POSITIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      let maxR = Number.NEGATIVE_INFINITY;
      let maxB = Number.NEGATIVE_INFINITY;
      for (const cid of chIds) {
        const r = rectOfItem(layout, cid, idx.groupById);
        if (!r) continue;
        if (r.x < minX) minX = r.x;
        if (r.y < minY) minY = r.y;
        const cr = rightOf(r);
        const cb = bottomOf(r);
        if (cr > maxR) maxR = cr;
        if (cb > maxB) maxB = cb;
      }
      if (Number.isFinite(minX) && Number.isFinite(minY)) {
        const minW = zoneMinWidth(pm.label, Boolean(pm.icon));
        const rawW = Math.max(minW, Math.ceil(maxR - minX + GROUP_PADDING * 2));
        const nextW = allowShrink ? rawW : Math.max(pr.width, rawW);
        const hdrH = groupHeaderHeight(pm.label, nextW, Boolean(pm.icon));
        const minLeft = pr.x + GROUP_PADDING;
        const minTop = pr.y + hdrH + GROUP_PADDING;
        if (minX < minLeft || (allowShrink && minX > minLeft + 1)) {
          const dx = allowShrink ? Math.round(minLeft - minX) : Math.ceil(minLeft - minX);
          if (dx !== 0) {
            for (const cid of chIds) shiftSubtree(layout, idx, cid, dx, 0);
            maxR += dx;
          }
        }
        if (minY < minTop || (allowShrink && minY > minTop + 1)) {
          const dy = allowShrink ? Math.round(minTop - minY) : Math.ceil(minTop - minY);
          if (dy !== 0) {
            for (const cid of chIds) shiftSubtree(layout, idx, cid, 0, dy);
            maxB += dy;
          }
        }
        const finalW = allowShrink
          ? Math.max(minW, Math.ceil(maxR + GROUP_PADDING - pr.x))
          : Math.max(nextW, Math.ceil(maxR + GROUP_PADDING - pr.x));
        const finalHdrH = groupHeaderHeight(pm.label, finalW, Boolean(pm.icon));
        const rawH = Math.max(
          finalHdrH + GROUP_PADDING * 2,
          Math.ceil(maxB + GROUP_PADDING - pr.y),
        );
        const nextH = allowShrink ? rawH : Math.max(pr.height, rawH);
        const grew = finalW > pr.width + 0.5 || nextH > pr.height + 0.5;
        pr.width = finalW;
        pr.height = nextH;
        const grandPar = pm.parentId ?? null;
        if (grew) {
          pushOverlappingSiblings(doc, layout, grandPar, new Set([curPar]), 'y', {
            idx,
            externalIn: grandPar === null ? opts.externalIn : undefined,
            externalOut: grandPar === null ? opts.externalOut : undefined,
          });
        }
      }
    }
    curPar = pm.parentId ?? null;
  }
}

function getSerialLinks(doc: DavDocument): readonly SerialLink[] {
  const hit = serialLinksCache.get(doc);
  if (hit) return hit;

  const byDir = new Map<string, SerialLink>();
  const add = (from: string, to: string, animate: boolean, solid: boolean) => {
    if (from === to) return;
    const k = `${from}\0${to}`;
    let cur = byDir.get(k);
    if (!cur) {
      cur = { from, to, animate: false, solidAnimate: false, hasStatic: false };
      byDir.set(k, cur);
    }
    if (animate) {
      cur.animate = true;
      if (solid) cur.solidAnimate = true;
    } else {
      cur.hasStatic = true;
    }
  };
  const hasTwoStage =
    doc.steps.some((s) => Boolean(s.secondary)) && doc.steps.some((s) => !s.secondary);
  for (const st of doc.steps) {
    const countSolidAnim = !hasTwoStage || !st.secondary;
    for (const a of st.animations) {
      add(a.from, a.to, true, countSolidAnim && a.style === 'solid');
      if (a.direction === 'bidirectional') {
        add(a.to, a.from, true, countSolidAnim && a.style === 'solid');
      }
    }
    for (const s of st.statics) {
      add(s.from, s.to, false, s.style === 'solid');
      if (s.direction === 'bidirectional') add(s.to, s.from, false, s.style === 'solid');
    }
  }
  const out = [...byDir.values()];
  serialLinksCache.set(doc, out);
  return out;
}

/**
 * Returns true iff two same-parent sibling groups `(aId, bId)` form a strictly one-way serial
 * pipeline (transitive solid-`animate` reachability in one direction only, zero `static` links
 * between them, and no external `animate` fan-in into the downstream group from outside the
 * upstream group's reachable cone).
 */
export function isOneWaySerialPair(doc: DavDocument, aId: string, bId: string): boolean {
  const idx = getLayoutTreeIndex(doc);
  const par = idx.groupById.get(aId)?.parentId ?? null;
  if ((idx.groupById.get(bId)?.parentId ?? null) !== par) return false;
  const sa = new Set<string>([
    ...(idx.descNodeIds.get(aId) ?? []),
    ...(idx.descGroups.get(aId) ?? []),
  ]);
  const sb = new Set<string>([
    ...(idx.descNodeIds.get(bId) ?? []),
    ...(idx.descGroups.get(bId) ?? []),
  ]);
  if (
    (idx.descNodeIds.get(aId)?.length ?? 0) === 0 ||
    (idx.descNodeIds.get(bId)?.length ?? 0) === 0
  ) {
    return false;
  }

  const links = getSerialLinks(doc);
  const anyStatic = links.some(
    (l) => l.hasStatic && ((sa.has(l.from) && sb.has(l.to)) || (sb.has(l.from) && sa.has(l.to))),
  );
  if (anyStatic) return false;

  const ownerUnderPar = new Map<string, string>();
  for (const g of doc.groups) {
    if ((g.parentId ?? null) !== par) continue;
    for (const nid of idx.descNodeIds.get(g.id) ?? []) ownerUnderPar.set(nid, g.id);
    for (const gid of idx.descGroups.get(g.id) ?? []) ownerUnderPar.set(gid, g.id);
  }
  for (const n of doc.nodes) {
    if ((n.parentId ?? null) === par) ownerUnderPar.set(n.id, n.id);
  }

  const adj = new Map<string, Set<string>>();
  for (const l of links) {
    if (!l.solidAnimate) continue;
    const u = ownerUnderPar.get(l.from);
    const v = ownerUnderPar.get(l.to);
    if (!u || !v || u === v) continue;
    let s = adj.get(u);
    if (!s) {
      s = new Set();
      adj.set(u, s);
    }
    s.add(v);
  }

  const reach = (start: string): Set<string> => {
    const seen = new Set<string>([start]);
    const q = [start];
    for (let h = 0; h < q.length; h++) {
      for (const nxt of adj.get(q[h] as string) ?? []) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          q.push(nxt);
        }
      }
    }
    return seen;
  };

  const reachA = reach(aId);
  const reachB = reach(bId);
  const isSerialDir = (
    dstId: string,
    srcReach: Set<string>,
    dstReach: Set<string>,
    srcId: string,
    dstNodes: Set<string>,
  ): boolean => {
    if (!srcReach.has(dstId) || dstReach.has(srcId)) return false;
    for (const l of links) {
      if (!l.animate || !dstNodes.has(l.to) || dstNodes.has(l.from)) continue;
      const fromOwner = ownerUnderPar.get(l.from);
      if (fromOwner === undefined || !srcReach.has(fromOwner)) return false;
    }
    return true;
  };

  return isSerialDir(bId, reachA, reachB, aId, sb) || isSerialDir(aId, reachB, reachA, bId, sa);
}
