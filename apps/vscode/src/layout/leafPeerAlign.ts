import { synthesizedConnections } from '../model/connections';
import type { DavDocument, DavGroup } from '../model/types';
import { hasLikeGroups, likeMemberGroups } from './likeGroups';
import { crossingsOf, type Segment } from './links';
import {
  bottomOf,
  enclosingRect,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  NODE_SIZE,
  type Rect,
  rectOverlaps,
  rightOf,
  selfLoopRoom,
  zoneMinWidth,
} from './metrics';
import type { RailEvaluator, RailMeasure } from './routerHook';
import {
  addToMapList,
  addToMapSet,
  checkStructure,
  cloneLayout,
  cmpStr,
  detectSiblingTwins,
  extractMainFlow,
  flowViolTuple,
} from './selectionRule';

const COLUMN_GAP = 36;
const ROW_GAP = 14;
const COL_STEP = NODE_SIZE.width + COLUMN_GAP;
const BASE_ROW_STEP = NODE_SIZE.height + ROW_GAP;
const SHRINK_MIN_CLEAR = 28;
const SIDE_EPS = 8;
const AXIS_TOL = 1e-6;

interface CenterBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  midX: number;
  midY: number;
  hasSpanX: boolean;
  hasSpanY: boolean;
}

interface PlacedNodeCoord {
  id: string;
  cx: number;
  cy: number;
}

interface DiscEntry {
  id: string;
  px: number;
  py: number;
  ord: number;
}

const clamp = (v: number, lo: number, hi: number): number =>
  hi < lo ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));

const centerOf = (r: Rect): readonly [number, number] => [r.x + r.width / 2, r.y + r.height / 2];

function boundsOfCenters(centers: Iterable<readonly [number, number]>): CenterBounds {
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const [cx, cy] of centers) {
    if (cx < minX) minX = cx;
    if (cx > maxX) maxX = cx;
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    midX: (minX + maxX) / 2,
    midY: (minY + maxY) / 2,
    hasSpanX: maxX - minX >= SIDE_EPS,
    hasSpanY: maxY - minY >= SIDE_EPS,
  };
}

function uniqueSorted(vals: number[], eps = 1): number[] {
  vals.sort((a, b) => a - b);
  const out: number[] = [];
  for (const v of vals) {
    const prev = out[out.length - 1];
    if (prev === undefined || v - prev > eps) out.push(v);
  }
  return out;
}

/** Exact minimum-cost linear assignment (1-indexed Kuhn-Munkres / Hungarian algorithm, O(n^3)). */
function solveLinearAssignment(cost: readonly (readonly number[])[]): number[] {
  const n = cost.length;
  if (n === 0) return [];
  const u = new Float64Array(n + 1);
  const v = new Float64Array(n + 1);
  const p = new Int32Array(n + 1);
  const way = new Int32Array(n + 1);
  const minv = new Float64Array(n + 1);
  const used = new Uint8Array(n + 1);

  for (let i = 1; i <= n; i++) {
    p[0] = i;
    let j0 = 0;
    minv.fill(Number.POSITIVE_INFINITY);
    used.fill(0);
    do {
      used[j0] = 1;
      const i0 = p[j0] as number;
      let delta = Number.POSITIVE_INFINITY;
      let j1 = 0;
      const row = cost[i0 - 1] as readonly number[];
      for (let j = 1; j <= n; j++) {
        if (used[j]) continue;
        const cur = (row[j - 1] as number) - (u[i0] as number) - (v[j] as number);
        if (cur < (minv[j] as number)) {
          minv[j] = cur;
          way[j] = j0;
        }
        if ((minv[j] as number) < delta) {
          delta = minv[j] as number;
          j1 = j;
        }
      }
      if (j1 === 0) break;
      for (let j = 0; j <= n; j++) {
        if (used[j]) {
          u[p[j] as number] = (u[p[j] as number] as number) + delta;
          v[j] = (v[j] as number) - delta;
        } else {
          minv[j] = (minv[j] as number) - delta;
        }
      }
      j0 = j1;
    } while (p[j0] !== 0);
    do {
      const j1 = way[j0] as number;
      p[j0] = p[j1] as number;
      j0 = j1;
    } while (j0 !== 0);
  }

  const assign = new Array<number>(n).fill(0);
  for (let j = 1; j <= n; j++) {
    const row = p[j] as number;
    if (row >= 1 && row <= n) assign[row - 1] = j - 1;
  }
  return assign;
}

/** Spreads sorted 1D centers apart by at least `minSep`, keeping every center inside `[lo, hi]`. */
function spaceAlong(targets: readonly number[], minSep: number, lo: number, hi: number): number[] {
  if (targets.length === 0) return [];
  const out = targets.map((t) => clamp(t, lo, hi));
  const enforceSep = () => {
    for (let i = 1; i < out.length; i++) {
      const minNext = (out[i - 1] as number) + minSep;
      if ((out[i] as number) < minNext) out[i] = minNext;
    }
  };
  enforceSep();
  const last = out[out.length - 1];
  if (last !== undefined && last > hi) {
    const shift = last - hi;
    for (let i = 0; i < out.length; i++) out[i] = Math.max(lo, (out[i] as number) - shift);
    enforceSep();
  }
  return out;
}

export function buildUndirectedNodeAdj(doc: DavDocument): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const c of synthesizedConnections(doc)) {
    if (c.from === c.to) continue;
    addToMapSet(adj, c.from, c.to);
    addToMapSet(adj, c.to, c.from);
  }
  return adj;
}

function collectLeafGroups(doc: DavDocument, layout: Layout, sortSpatial: boolean) {
  const hasChildGroup = new Set<string>();
  for (const g of doc.groups) {
    if (g.parentId !== undefined) hasChildGroup.add(g.parentId);
  }
  const directNonMounted = new Map<string, string[]>();
  const allDirectNodes = new Map<string, string[]>();
  for (const n of doc.nodes) {
    if (n.parentId === undefined || !(n.id in layout.nodes)) continue;
    addToMapList(allDirectNodes, n.parentId, n.id);
    if (n.mount !== 'border') addToMapList(directNonMounted, n.parentId, n.id);
  }
  const leafGroups = doc.groups.filter((g) => !hasChildGroup.has(g.id) && g.id in layout.groups);
  if (sortSpatial) {
    leafGroups.sort((a, b) => {
      const ra = layout.groups[a.id] as Rect;
      const rb = layout.groups[b.id] as Rect;
      return ra.y - rb.y || ra.x - rb.x || cmpStr(a.id, b.id);
    });
  }
  return { leafGroups, directNonMounted, allDirectNodes };
}

function externalPeerCentroid(
  nid: string,
  groupNodeSet: ReadonlySet<string>,
  adj: ReadonlyMap<string, ReadonlySet<string>>,
  nodes: Readonly<Record<string, Rect>>,
): readonly [number, number] | null {
  const peers = adj.get(nid);
  if (!peers || peers.size === 0) return null;
  let sx = 0;
  let sy = 0;
  let cnt = 0;
  for (const p of peers) {
    const r = groupNodeSet.has(p) ? undefined : nodes[p];
    if (!r) continue;
    sx += r.x + r.width / 2;
    sy += r.y + r.height / 2;
    cnt++;
  }
  return cnt > 0 ? [sx / cnt, sy / cnt] : null;
}

function wrongAxesForSlot(
  slot: readonly [number, number],
  target: readonly [number, number],
  b: CenterBounds,
): number {
  const chk = (hasSpan: boolean, s: number, t: number, mid: number) =>
    hasSpan &&
    Math.abs(t - mid) >= SIDE_EPS &&
    Math.abs(s - mid) >= SIDE_EPS &&
    (s - mid) * (t - mid) < 0
      ? 1
      : 0;
  return chk(b.hasSpanX, slot[0], target[0], b.midX) + chk(b.hasSpanY, slot[1], target[1], b.midY);
}

function collectIncidentEdges(
  groupNodeSet: ReadonlySet<string>,
  adj: ReadonlyMap<string, ReadonlySet<string>>,
  nodes: Readonly<Record<string, Rect>>,
): Array<readonly [string, string]> {
  const seen = new Set<string>();
  const out: Array<readonly [string, string]> = [];
  for (const u of groupNodeSet) {
    if (!(u in nodes)) continue;
    for (const v of adj.get(u) ?? []) {
      if (!(v in nodes) || u === v) continue;
      const [a, b] = u < v ? [u, v] : [v, u];
      const k = `${a}\0${b}`;
      if (!seen.has(k)) {
        seen.add(k);
        out.push([a, b]);
      }
    }
  }
  return out;
}

function countIncidentSegCrossings(
  edges: ReadonlyArray<readonly [string, string]>,
  nodes: Readonly<Record<string, Rect>>,
  overrideRects?: ReadonlyMap<string, Rect>,
): number {
  if (edges.length < 2) return 0;
  const segs: Segment[] = edges.map(([from, to]) => {
    const [ax, ay] = centerOf(overrideRects?.get(from) ?? (nodes[from] as Rect));
    const [bx, by] = centerOf(overrideRects?.get(to) ?? (nodes[to] as Rect));
    return { from, to, ax, ay, bx, by };
  });
  return crossingsOf(segs);
}

/** Orthogonal corridor guard for Case 2: rejects side placements whose escape rails cut the core. */
function violatesOrthogonalCorridor(
  placedDisc: readonly PlacedNodeCoord[],
  anchorIds: readonly string[],
  gSet: ReadonlySet<string>,
  adj: ReadonlyMap<string, ReadonlySet<string>>,
  nodes: Readonly<Record<string, Rect>>,
  core: CenterBounds,
): boolean {
  for (const p of placedDisc) {
    let minPx = p.cx;
    let maxPx = p.cx;
    let hasExt = false;
    for (const q of adj.get(p.id) ?? []) {
      const rq = gSet.has(q) ? undefined : nodes[q];
      if (!rq) continue;
      const [qx] = centerOf(rq);
      if (qx < minPx) minPx = qx;
      if (qx > maxPx) maxPx = qx;
      hasExt = true;
    }
    if (!hasExt) continue;
    if (
      (p.cx > core.maxX + AXIS_TOL && minPx < core.minX - AXIS_TOL) ||
      (p.cx < core.minX - AXIS_TOL && maxPx > core.maxX + AXIS_TOL)
    ) {
      return true;
    }
    const inCoreX = p.cx >= core.minX - AXIS_TOL && p.cx <= core.maxX + AXIS_TOL;
    const isTop = inCoreX && p.cy < core.minY - AXIS_TOL;
    const isBot = inCoreX && p.cy > core.maxY + AXIS_TOL;
    if (!isTop && !isBot) continue;

    for (const u of anchorIds) {
      const ru = nodes[u];
      if (!ru) continue;
      const [ux, uy] = centerOf(ru);
      for (const q of adj.get(u) ?? []) {
        const rq = gSet.has(q) ? undefined : nodes[q];
        if (!rq) continue;
        const [qx, qy] = centerOf(rq);
        if ((isTop && qy < core.minY - AXIS_TOL) || (isBot && qy > core.maxY + AXIS_TOL)) {
          const dy = qy - uy;
          const crossX =
            ux + (Math.abs(dy) > AXIS_TOL ? clamp((p.cy - uy) / dy, 0, 1) : 0) * (qx - ux);
          if (
            (ux >= minPx - AXIS_TOL && ux <= maxPx + AXIS_TOL) ||
            (crossX >= minPx - AXIS_TOL && crossX <= maxPx + AXIS_TOL)
          ) {
            return true;
          }
        }
      }
    }
  }
  return false;
}

function planCase1Slots(
  directNodeIds: readonly string[],
  groupNodeSet: ReadonlySet<string>,
  adj: ReadonlyMap<string, ReadonlySet<string>>,
  snapNodes: Readonly<Record<string, Rect>>,
  liveNodes: Readonly<Record<string, Rect>>,
  deltaX = 0,
  deltaY = 0,
): { slots: Rect[]; assign: number[] } | null {
  const k = directNodeIds.length;
  if (k < 2) return null;

  let hasAnyPeer = false;
  const targets = directNodeIds.map((nid): readonly [number, number] | null => {
    const c = externalPeerCentroid(nid, groupNodeSet, adj, snapNodes);
    if (!c) return null;
    hasAnyPeer = true;
    return [c[0] + deltaX, c[1] + deltaY];
  });
  if (!hasAnyPeer) return null;

  const slots = directNodeIds.map((nid) => ({ ...(liveNodes[nid] as Rect) }));
  const slotCenters = slots.map(centerOf);
  const bounds = boundsOfCenters(slotCenters);
  if (!bounds.hasSpanX && !bounds.hasSpanY) return null;

  let beforeWrong = 0;
  for (let i = 0; i < k; i++) {
    const tgt = targets[i];
    if (tgt)
      beforeWrong += wrongAxesForSlot(slotCenters[i] as readonly [number, number], tgt, bounds);
  }
  if (beforeWrong === 0) return null;

  const cost = targets.map((tgt, i) =>
    slotCenters.map((sc, j) => {
      const tie = (j !== i ? 1e-6 : 0) + Math.abs(j - i) * 1e-9;
      if (!tgt) return tie;
      const dx = sc[0] - tgt[0];
      const dy = sc[1] - tgt[1];
      return wrongAxesForSlot(sc, tgt, bounds) * 1e6 + (dx * dx + dy * dy) / 1e4 + tie;
    }),
  );

  const assign = solveLinearAssignment(cost);
  let afterWrong = 0;
  let anyMoved = false;
  for (let i = 0; i < k; i++) {
    const j = assign[i] as number;
    if (j !== i) anyMoved = true;
    const tgt = targets[i];
    if (tgt)
      afterWrong += wrongAxesForSlot(slotCenters[j] as readonly [number, number], tgt, bounds);
  }
  if (!anyMoved || afterWrong >= beforeWrong) return null;

  const incident = collectIncidentEdges(groupNodeSet, adj, liveNodes);
  if (incident.length >= 2) {
    const candRects = new Map(
      directNodeIds.map((id, i) => [id, slots[assign[i] as number] as Rect]),
    );
    if (
      countIncidentSegCrossings(incident, liveNodes, candRects) >
      countIncidentSegCrossings(incident, liveNodes)
    ) {
      return null;
    }
  }
  return { slots, assign };
}

function applyCase1Plan(
  directNodeIds: readonly string[],
  plan: { slots: Rect[]; assign: number[] },
  liveNodes: Record<string, Rect>,
): void {
  for (let i = 0; i < directNodeIds.length; i++) {
    const dst = plan.slots[plan.assign[i] as number] as Rect;
    const r = liveNodes[directNodeIds[i] as string];
    if (r) {
      r.x = dst.x;
      r.y = dst.y;
    }
  }
}

/** Pure-geometry slot-only Case 1 pass (zero bbox change) for 0-intra-edge leaf groups. */
export function alignZeroIntraLeafSlots(
  doc: DavDocument,
  layout: Layout,
  skipGroups?: ReadonlySet<string>,
  prebuiltAdj?: ReadonlyMap<string, ReadonlySet<string>>,
): Layout {
  if (doc.groups.length === 0) return layout;
  const { leafGroups, directNonMounted, allDirectNodes } = collectLeafGroups(doc, layout, false);
  if (leafGroups.length === 0) return layout;

  const adj = prebuiltAdj ?? buildUndirectedNodeAdj(doc);
  let out: Layout | null = null;
  for (const g of leafGroups) {
    if (skipGroups?.has(g.id)) continue;
    const ns = directNonMounted.get(g.id);
    if (!ns || ns.length < 2) continue;
    const gSet = new Set(allDirectNodes.get(g.id) ?? ns);
    if (ns.some((a) => [...(adj.get(a) ?? [])].some((b) => gSet.has(b)))) continue;
    const plan = planCase1Slots(ns, gSet, adj, layout.nodes, (out ?? layout).nodes);
    if (!plan) continue;
    out ??= cloneLayout(layout);
    applyCase1Plan(ns, plan, out.nodes);
  }
  return out ?? layout;
}

interface HierarchyHelper {
  readonly groupById: Map<string, DavGroup>;
  readonly parentOf: Map<string, string | null>;
  readonly childrenOf: Map<string | null, string[]>;
  readonly kindOf: Map<string, 'g' | 'n'>;
  readonly subtreeOf: Map<string, string[]>;
  readonly origPaddings: Map<string, readonly [number, number, number, number]>;
}

function buildHierarchy(doc: DavDocument, orig: Layout): HierarchyHelper {
  const groupById = new Map<string, DavGroup>();
  const parentOf = new Map<string, string | null>();
  const childrenOf = new Map<string | null, string[]>([[null, []]]);
  const kindOf = new Map<string, 'g' | 'n'>();

  for (const g of doc.groups) {
    groupById.set(g.id, g);
    if (!(g.id in orig.groups)) continue;
    kindOf.set(g.id, 'g');
    const par = g.parentId ?? null;
    parentOf.set(g.id, par);
    addToMapList(childrenOf, par, g.id);
    if (!childrenOf.has(g.id)) childrenOf.set(g.id, []);
  }
  for (const n of doc.nodes) {
    if (!(n.id in orig.nodes)) continue;
    kindOf.set(n.id, 'n');
    const par = n.parentId ?? null;
    parentOf.set(n.id, par);
    addToMapList(childrenOf, par, n.id);
  }

  const subtreeOf = new Map<string, string[]>();
  const collectSub = (id: string): string[] => {
    const cached = subtreeOf.get(id);
    if (cached) return cached;
    const out = [id];
    if (kindOf.get(id) === 'g') {
      for (const c of childrenOf.get(id) ?? []) out.push(...collectSub(c));
    }
    subtreeOf.set(id, out);
    return out;
  };
  for (const id of kindOf.keys()) collectSub(id);

  const origPaddings = new Map<string, readonly [number, number, number, number]>();
  for (const g of doc.groups) {
    const gr = orig.groups[g.id];
    if (!gr) continue;
    const rects = (childrenOf.get(g.id) ?? [])
      .map((c) => (kindOf.get(c) === 'g' ? orig.groups[c] : orig.nodes[c]))
      .filter((r): r is Rect => r !== undefined);
    if (rects.length === 0) continue;
    const e = enclosingRect(rects);
    origPaddings.set(g.id, [
      e.x - gr.x,
      e.y - gr.y,
      rightOf(gr) - rightOf(e),
      bottomOf(gr) - bottomOf(e),
    ]);
  }
  return { groupById, parentOf, childrenOf, kindOf, subtreeOf, origPaddings };
}

const rectOf = (L: Layout, h: HierarchyHelper, id: string): Rect | undefined =>
  h.kindOf.get(id) === 'g' ? L.groups[id] : L.nodes[id];

function shiftSubtree(L: Layout, h: HierarchyHelper, id: string, dx: number, dy: number): void {
  if (dx === 0 && dy === 0) return;
  for (const s of h.subtreeOf.get(id) ?? []) {
    const r = rectOf(L, h, s);
    if (r) {
      r.x += dx;
      r.y += dy;
    }
  }
}

function shrinkSiblingsAxis(
  L: Layout,
  h: HierarchyHelper,
  curId: string,
  sibs: readonly string[],
  oldEnd: number,
  shrinkDelta: number,
  isX: boolean,
): void {
  const afterSet = new Set(
    sibs.filter(
      (s) =>
        s !== curId &&
        (isX ? (rectOf(L, h, s) as Rect).x : (rectOf(L, h, s) as Rect).y) >= oldEnd - AXIS_TOL,
    ),
  );
  if (afterSet.size === 0) return;

  let maxPull = -shrinkDelta;
  for (const rId of afterSet) {
    const rr = rectOf(L, h, rId) as Rect;
    const rP0 = isX ? rr.y : rr.x;
    const rP1 = rP0 + (isX ? rr.height : rr.width);
    const rM0 = isX ? rr.x : rr.y;
    for (const oId of sibs) {
      if (afterSet.has(oId) || oId === curId) continue;
      const ro = rectOf(L, h, oId) as Rect;
      const oP0 = isX ? ro.y : ro.x;
      const oP1 = oP0 + (isX ? ro.height : ro.width);
      const oEnd = isX ? rightOf(ro) : bottomOf(ro);
      if (rP0 < oP1 + ROW_GAP && oP0 < rP1 + ROW_GAP && oEnd <= rM0 + AXIS_TOL) {
        maxPull = Math.min(maxPull, Math.max(0, rM0 - oEnd - SHRINK_MIN_CLEAR));
      }
    }
  }
  if (maxPull > AXIS_TOL) {
    for (const rId of afterSet) shiftSubtree(L, h, rId, isX ? -maxPull : 0, isX ? 0 : -maxPull);
  }
}

function propagateResize(
  L: Layout,
  h: HierarchyHelper,
  startGroupId: string,
  oldX: number,
  oldY: number,
  oldW: number,
  oldH: number,
): void {
  const clampPad = (origP: number, outer: number, innerEnd: number) =>
    origP > GROUP_PADDING ? Math.min(origP, Math.max(GROUP_PADDING, outer - innerEnd)) : origP;
  let curId: string | null = startGroupId;
  let [prevX, prevY, prevW, prevH] = [oldX, oldY, oldW, oldH];

  while (curId !== null) {
    const curRect = L.groups[curId];
    if (!curRect) break;
    const dw = curRect.width - prevW;
    const dh = curRect.height - prevH;
    const par: string | null = h.parentOf.get(curId) ?? null;

    if (Math.abs(dw) > AXIS_TOL || Math.abs(dh) > AXIS_TOL) {
      const sibs = (h.childrenOf.get(par) ?? []).filter((s) => rectOf(L, h, s) !== undefined);
      const oldR = prevX + prevW;
      const oldB = prevY + prevH;
      if (dw > AXIS_TOL || dh > AXIS_TOL) {
        const pdw = dw > AXIS_TOL ? dw : 0;
        const pdh = dh > AXIS_TOL ? dh : 0;
        for (const s of sibs) {
          if (s === curId) continue;
          const rs = rectOf(L, h, s) as Rect;
          shiftSubtree(
            L,
            h,
            s,
            pdw > 0 && rs.x >= oldR - AXIS_TOL ? pdw : 0,
            pdh > 0 && rs.y >= oldB - AXIS_TOL ? pdh : 0,
          );
        }
      }
      if (dw < -AXIS_TOL) shrinkSiblingsAxis(L, h, curId, sibs, oldR, dw, true);
      if (dh < -AXIS_TOL) shrinkSiblingsAxis(L, h, curId, sibs, oldB, dh, false);
    }

    if (par === null) break;
    const parRect = L.groups[par];
    const parChildren = h.childrenOf.get(par) ?? [];
    const childRects = parChildren
      .map((c) => rectOf(L, h, c))
      .filter((r): r is Rect => r !== undefined);
    if (!parRect || childRects.length === 0) break;

    const [parOldX, parOldY, parOldW, parOldH] = [
      parRect.x,
      parRect.y,
      parRect.width,
      parRect.height,
    ];
    const [pl, pt, pr, pb] = h.origPaddings.get(par) ?? [
      GROUP_PADDING,
      GROUP_PADDING + 18,
      GROUP_PADDING,
      GROUP_PADDING,
    ];
    let e = enclosingRect(childRects);
    const shiftX = parOldX + pl - e.x;
    const shiftY = parOldY + pt - e.y;
    if (Math.abs(shiftX) > AXIS_TOL || Math.abs(shiftY) > AXIS_TOL) {
      for (const c of parChildren) shiftSubtree(L, h, c, shiftX, shiftY);
      e = { x: e.x + shiftX, y: e.y + shiftY, width: e.width, height: e.height };
    }
    const gMeta = h.groupById.get(par);
    const minW = gMeta ? zoneMinWidth(gMeta.label, Boolean(gMeta.icon)) : 0;
    parRect.width = Math.max(e.width + pl + clampPad(pr, parOldW, e.x - parOldX + e.width), minW);
    parRect.height = e.height + pt + clampPad(pb, parOldH, e.y - parOldY + e.height);
    curId = par;
    [prevX, prevY, prevW, prevH] = [parOldX, parOldY, parOldW, parOldH];
  }
}

function sideColumnStartY(
  count: number,
  meanPy: number,
  rowStep: number,
  cy0: number,
  cy1: number,
): number {
  const colSpan = (count - 1) * rowStep;
  const compMidY = (cy0 + cy1) / 2;
  if (colSpan <= cy1 - cy0 + AXIS_TOL) {
    const rawStart = clamp(meanPy - colSpan / 2, cy0, cy1 - colSpan);
    return Math.round(
      clamp(cy0 + Math.round((rawStart - cy0) / rowStep) * rowStep, cy0, cy1 - colSpan),
    );
  }
  if (meanPy > compMidY + 1) return cy0;
  if (meanPy < compMidY - 1) return cy1 - colSpan;
  return Math.round(compMidY - colSpan / 2);
}

function nearestValue(sortedVals: readonly number[], target: number): number {
  let best = sortedVals[0] ?? target;
  let bestDist = Math.abs(best - target);
  for (let i = 1; i < sortedVals.length; i++) {
    const v = sortedVals[i] as number;
    const d = Math.abs(v - target);
    if (d < bestDist) {
      bestDist = d;
      best = v;
    }
  }
  return best;
}

/**
 * Deterministic post-placement pass aligning nodes inside true leaf groups toward external peers
 * without increasing straight-line incident segment crossings (Case 1 slot swap + Case 2 side placement).
 */
export function alignLeafExternalPeers(doc: DavDocument, layout: Layout): Layout {
  if (doc.groups.length === 0) return layout;
  const { leafGroups, directNonMounted, allDirectNodes } = collectLeafGroups(doc, layout, true);
  if (leafGroups.length === 0) return layout;

  const likeLocked = hasLikeGroups(doc) ? likeMemberGroups(doc) : null;
  const adj = buildUndirectedNodeAdj(doc);
  let out: Layout | null = null;
  let h: HierarchyHelper | null = null;
  let docLoopRooms: Map<string, number> | null = null;
  const origIndex = new Map(doc.nodes.map((n, i) => [n.id, i]));

  for (const g of leafGroups) {
    if (likeLocked?.has(g.id)) continue;
    const ns = directNonMounted.get(g.id);
    if (!ns || ns.length < 2) continue;
    const allNs = allDirectNodes.get(g.id) ?? ns;
    const gSet = new Set(allNs);
    const liveLayout: Layout = out ?? layout;
    const origG = layout.groups[g.id] as Rect;
    const liveG = liveLayout.groups[g.id] as Rect;
    const deltaX = liveG.x - origG.x;
    const deltaY = liveG.y - origG.y;

    const intraNodes = new Set<string>();
    for (const a of ns) {
      for (const b of adj.get(a) ?? []) {
        if (gSet.has(b)) {
          intraNodes.add(a);
          intraNodes.add(b);
        }
      }
    }

    if (intraNodes.size === 0) {
      const plan = planCase1Slots(ns, gSet, adj, layout.nodes, liveLayout.nodes, deltaX, deltaY);
      if (plan) {
        out ??= cloneLayout(layout);
        applyCase1Plan(ns, plan, out.nodes);
      }
      continue;
    }

    const origBounds = boundsOfCenters(allNs.map((id) => centerOf(liveLayout.nodes[id] as Rect)));
    const allExtDisc: Array<DiscEntry & { wrong: number }> = [];
    const discEntries: DiscEntry[] = [];
    const anchorIds: string[] = [];
    for (const id of allNs) {
      const c =
        intraNodes.has(id) || !ns.includes(id)
          ? null
          : externalPeerCentroid(id, gSet, adj, layout.nodes);
      if (!c) {
        anchorIds.push(id);
        continue;
      }
      const entry = { id, px: c[0] + deltaX, py: c[1] + deltaY, ord: origIndex.get(id) ?? 0 };
      const wrong = wrongAxesForSlot(
        centerOf(liveLayout.nodes[id] as Rect),
        [entry.px, entry.py],
        origBounds,
      );
      allExtDisc.push({ ...entry, wrong });
      if (wrong > 0) discEntries.push(entry);
      else anchorIds.push(id);
    }
    if (discEntries.length === 0 || anchorIds.length === 0) continue;
    const beforeWrong = allExtDisc.reduce((s, e) => s + e.wrong, 0);

    const anchorCenters = anchorIds.map((id) => centerOf(liveLayout.nodes[id] as Rect));
    const core = boundsOfCenters(anchorCenters);
    const connCols = uniqueSorted(anchorCenters.map((c) => c[0]));
    const anchorRows = uniqueSorted(anchorCenters.map((c) => c[1]));
    const col0AnchorYs = anchorCenters
      .filter((c) => Math.abs(c[0] - core.minX) <= 1)
      .map((c) => c[1])
      .sort((a, b) => a - b);
    const col0MinY = col0AnchorYs[0] ?? core.minY;
    const col0MaxY = col0AnchorYs[col0AnchorYs.length - 1] ?? core.maxY;

    docLoopRooms ??= selfLoopRoom(doc);
    const loopRoom = Math.max(0, ...allNs.map((id) => docLoopRooms?.get(id) ?? 0));
    const rowStep = BASE_ROW_STEP + loopRoom;

    const leftBucket: DiscEntry[] = [];
    const rightBucket: DiscEntry[] = [];
    const topBucket: DiscEntry[] = [];
    const bottomBucket: DiscEntry[] = [];
    for (const e of discEntries) {
      (e.px > core.maxX
        ? rightBucket
        : e.px < core.minX
          ? leftBucket
          : e.py < core.midY
            ? topBucket
            : bottomBucket
      ).push(e);
    }

    const placedDisc: PlacedNodeCoord[] = [];
    let minSideY = core.minY;
    let maxSideY = core.maxY;
    const placeSideCol = (bucket: DiscEntry[], colX: number) => {
      if (bucket.length === 0) return;
      bucket.sort((a, b) => a.py - b.py || a.ord - b.ord);
      const meanPy = bucket.reduce((s, e) => s + e.py, 0) / bucket.length;
      const startY = sideColumnStartY(bucket.length, meanPy, rowStep, core.minY, core.maxY);
      for (let i = 0; i < bucket.length; i++) {
        const cy = startY + i * rowStep;
        if (cy < minSideY) minSideY = cy;
        if (cy > maxSideY) maxSideY = cy;
        placedDisc.push({ id: (bucket[i] as DiscEntry).id, cx: colX, cy });
      }
    };
    placeSideCol(rightBucket, core.maxX + COL_STEP);

    let leftUsedCol0Top = false;
    let leftUsedCol0Bot = false;
    if (leftBucket.length > 0) {
      if (core.hasSpanX) {
        const isCol0Free = (y: number) =>
          col0AnchorYs.every((ay) => Math.abs(ay - y) >= NODE_SIZE.height + 2);
        const placeLeftHalf = (isTop: boolean): boolean => {
          const open = anchorRows.filter(
            (y) => (isTop ? y < origBounds.midY : y >= origBounds.midY) && isCol0Free(y),
          );
          const items = leftBucket
            .filter((e) => (isTop ? e.py < origBounds.midY : e.py >= origBounds.midY))
            .sort((a, b) => a.py - b.py || a.ord - b.ord);
          const extra = Math.max(0, items.length - open.length);
          const slots: number[] = [];
          if (isTop) {
            for (let i = extra; i >= 1; i--) slots.push(col0MinY - i * rowStep);
            slots.push(...open.slice(0, items.length - extra));
          } else {
            slots.push(...open.slice(0, items.length));
            for (let i = 1; i <= extra; i++) slots.push(col0MaxY + i * rowStep);
          }
          let usedExtra = false;
          for (let i = 0; i < items.length; i++) {
            const cy = slots[i] as number;
            if (isTop && cy < minSideY) minSideY = cy;
            if (!isTop && cy > maxSideY) maxSideY = cy;
            placedDisc.push({ id: (items[i] as DiscEntry).id, cx: core.minX, cy });
            if (isTop ? cy < core.minY - 1 : cy > core.maxY + 1) usedExtra = true;
          }
          return usedExtra;
        };
        leftUsedCol0Top = placeLeftHalf(true);
        leftUsedCol0Bot = placeLeftHalf(false);
      } else {
        placeSideCol(leftBucket, core.minX - COL_STEP);
      }
    }

    const placeHorizBucket = (bucket: DiscEntry[], isTop: boolean) => {
      if (bucket.length === 0) return;
      bucket.sort((a, b) => a.px - b.px || a.ord - b.ord);
      const m = bucket.length;
      const availCols = (isTop ? leftUsedCol0Top : leftUsedCol0Bot)
        ? connCols.filter((c) => c > core.minX + 1)
        : connCols;
      const loX = availCols[0] ?? core.minX;
      const hiX = availCols[availCols.length - 1] ?? core.maxX;
      const spanNeeded = (m - 1) * COL_STEP;
      const fits = availCols.length > 0 && spanNeeded <= hiX - loX + AXIS_TOL;
      const y =
        (fits ? (isTop ? core.minY : core.maxY) : isTop ? minSideY : maxSideY) +
        (isTop ? -rowStep : rowStep);
      const xs = fits
        ? spaceAlong(
            bucket.map((e) => nearestValue(availCols, e.px)),
            COL_STEP,
            loX,
            hiX,
          )
        : bucket.map((_, i) => Math.round(core.midX - spanNeeded / 2) + i * COL_STEP);
      for (let i = 0; i < m; i++) {
        placedDisc.push({
          id: (bucket[i] as DiscEntry).id,
          cx: Math.round(xs[i] as number),
          cy: y,
        });
      }
    };
    placeHorizBucket(topBucket, true);
    placeHorizBucket(bottomBucket, false);

    const nextPos = new Map<string, readonly [number, number]>();
    for (const id of anchorIds) {
      const r = liveLayout.nodes[id] as Rect;
      nextPos.set(id, [r.x, r.y]);
    }
    for (const p of placedDisc) {
      const r = liveLayout.nodes[p.id] as Rect;
      nextPos.set(p.id, [Math.round(p.cx - r.width / 2), Math.round(p.cy - r.height / 2)]);
    }

    const bounds = enclosingRect(
      allNs.map((id) => {
        const r = liveLayout.nodes[id] as Rect;
        const [x, y] = nextPos.get(id) as readonly [number, number];
        return { x, y, width: r.width, height: r.height };
      }),
    );
    const pad = GROUP_PADDING;
    const hasIcon = Boolean(g.icon);
    const rawWidth = bounds.width + pad * 2;
    const nextW = Math.max(rawWidth, zoneMinWidth(g.label, hasIcon));
    const padLeft = pad + Math.round((nextW - rawWidth) / 2);
    const head = groupHeaderHeight(g.label, nextW, hasIcon) + pad + loopRoom;
    const nextH = head + bounds.height + pad;
    const [oldX, oldY, oldW, oldH] = [liveG.x, liveG.y, liveG.width, liveG.height];

    const finalCenters = new Map<string, readonly [number, number]>();
    let changed = Math.abs(nextW - oldW) > 0.5 || Math.abs(nextH - oldH) > 0.5;
    for (const id of allNs) {
      const r = liveLayout.nodes[id] as Rect;
      const [px, py] = nextPos.get(id) as readonly [number, number];
      const nx = oldX + padLeft + (px - bounds.x);
      const ny = oldY + head + (py - bounds.y);
      if (Math.abs(nx - r.x) > 0.5 || Math.abs(ny - r.y) > 0.5) changed = true;
      finalCenters.set(id, [nx + r.width / 2, ny + r.height / 2]);
    }
    if (!changed) continue;

    const newBounds = boundsOfCenters(finalCenters.values());
    let afterWrong = 0;
    for (const e of allExtDisc) {
      const c = finalCenters.get(e.id);
      if (c) afterWrong += wrongAxesForSlot(c, [e.px, e.py], newBounds);
    }
    if (afterWrong >= beforeWrong) continue;
    if (violatesOrthogonalCorridor(placedDisc, anchorIds, gSet, adj, liveLayout.nodes, core)) {
      continue;
    }

    const incident = collectIncidentEdges(gSet, adj, liveLayout.nodes);
    const beforeSegCross =
      incident.length >= 2 ? countIncidentSegCrossings(incident, liveLayout.nodes) : 0;
    h ??= buildHierarchy(doc, layout);
    const trialOut = cloneLayout(liveLayout);
    for (const id of allNs) {
      const r = trialOut.nodes[id] as Rect;
      const [px, py] = nextPos.get(id) as readonly [number, number];
      r.x = oldX + padLeft + (px - bounds.x);
      r.y = oldY + head + (py - bounds.y);
    }
    const trialG = trialOut.groups[g.id] as Rect;
    trialG.width = nextW;
    trialG.height = nextH;
    propagateResize(trialOut, h, g.id, oldX, oldY, oldW, oldH);
    if (
      incident.length >= 2 &&
      countIncidentSegCrossings(incident, trialOut.nodes) > beforeSegCross
    ) {
      continue;
    }
    out = trialOut;
  }

  return out ?? layout;
}

/**
 * Compacts 2-row nested leaf groups whose second row is a single intra-group-disconnected orphan
 * node into one horizontal row whenever the parent container already has horizontal headroom
 * without expanding the parent, colliding with siblings, or regressing structure/flow/routed Y1.
 */
export function flattenOrphanRowLeafGroups(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;
  const { leafGroups, directNonMounted, allDirectNodes } = collectLeafGroups(doc, layout, true);
  if (leafGroups.length === 0) return layout;

  const likeLocked = hasLikeGroups(doc) ? likeMemberGroups(doc) : null;
  const twinGroupIds = new Set<string>();
  for (const p of detectSiblingTwins(doc)) {
    twinGroupIds.add(p.a);
    twinGroupIds.add(p.b);
  }
  const adj = buildUndirectedNodeAdj(doc);
  const loopRooms = selfLoopRoom(doc);
  const mainFlow = extractMainFlow(doc).blockEdges;

  let cur = layout;
  let curMeasure: RailMeasure | null = null;
  let curFlow: readonly [number, number] | null = null;

  for (const g of leafGroups) {
    if (g.parentId === undefined || twinGroupIds.has(g.id) || likeLocked?.has(g.id)) continue;
    const parRect = cur.groups[g.parentId];
    const liveG = cur.groups[g.id];
    if (!parRect || !liveG) continue;
    const ns = directNonMounted.get(g.id);
    const allNs = allDirectNodes.get(g.id);
    if (!ns || !allNs || ns.length < 3 || ns.length !== allNs.length) continue;
    if (allNs.some((id) => (loopRooms.get(id) ?? 0) > 0)) continue;

    // Partition direct nodes into horizontal rows (<= 2 px vertical tolerance).
    const rows: Array<{ y: number; ids: string[] }> = [];
    for (const id of allNs) {
      const r = cur.nodes[id];
      if (!r) continue;
      const hit = rows.find((row) => Math.abs(row.y - r.y) <= 2);
      if (hit) hit.ids.push(id);
      else rows.push({ y: r.y, ids: [id] });
    }
    if (rows.length !== 2) continue;
    const r0 = rows[0] as { y: number; ids: string[] };
    const r1 = rows[1] as { y: number; ids: string[] };
    if (Math.min(r0.ids.length, r1.ids.length) !== 1) continue;
    const orphanId = (r0.ids.length === 1 ? r0.ids[0] : r1.ids[0]) as string;

    // Only compact when the singleton orphan has zero intra-group edges (not a parallel DAG branch).
    const gSet = new Set(allNs);
    const hasIntra = [...(adj.get(orphanId) ?? [])].some((b) => gSet.has(b));
    if (hasIntra) continue;

    const hasIcon = Boolean(g.icon);
    const spanW = allNs.length * NODE_SIZE.width + (allNs.length - 1) * COLUMN_GAP;
    const rawW = spanW + GROUP_PADDING * 2;
    const nextW = Math.max(rawW, zoneMinWidth(g.label, hasIcon));
    const padLeft = GROUP_PADDING + Math.round((nextW - rawW) / 2);
    const head = groupHeaderHeight(g.label, nextW, hasIcon) + GROUP_PADDING;
    const nextH = head + NODE_SIZE.height + GROUP_PADDING;
    if (nextH >= liveG.height - 1) continue;
    if (liveG.x + nextW > rightOf(parRect) - GROUP_PADDING + 0.5) continue;

    const paddedCand: Rect = {
      x: liveG.x - GROUP_PADDING,
      y: liveG.y - GROUP_PADDING,
      width: nextW + GROUP_PADDING * 2,
      height: nextH + GROUP_PADDING * 2,
    };
    const hitsInsidePar = (r: Rect | undefined): boolean =>
      r !== undefined &&
      r.x >= parRect.x - 0.5 &&
      r.y >= parRect.y - 0.5 &&
      rightOf(r) <= rightOf(parRect) + 0.5 &&
      bottomOf(r) <= bottomOf(parRect) + 0.5 &&
      rectOverlaps(paddedCand, r);
    const blocked =
      doc.groups.some(
        (og) => og.id !== g.id && og.id !== g.parentId && hitsInsidePar(cur.groups[og.id]),
      ) || doc.nodes.some((n) => !gSet.has(n.id) && hitsInsidePar(cur.nodes[n.id]));
    if (blocked) continue;

    // Keep intra-connected nodes in their left-to-right order; place intra-disconnected nodes
    // (including the singleton orphan) on the side matching their external-peer centroid x.
    const connected: string[] = [];
    const disconnected: Array<{ id: string; targetX: number }> = [];
    for (const id of allNs) {
      if ([...(adj.get(id) ?? [])].some((b) => gSet.has(b))) {
        connected.push(id);
      } else {
        const peer = externalPeerCentroid(id, gSet, adj, cur.nodes);
        const nr = cur.nodes[id] as Rect;
        disconnected.push({ id, targetX: peer ? peer[0] : nr.x + nr.width / 2 });
      }
    }
    connected.sort((a, b) => (cur.nodes[a] as Rect).x - (cur.nodes[b] as Rect).x || cmpStr(a, b));
    disconnected.sort((a, b) => a.targetX - b.targetX || cmpStr(a.id, b.id));
    let ordered: string[];
    if (connected.length === 0) {
      ordered = disconnected.map((d) => d.id);
    } else {
      const connFirst = cur.nodes[connected[0] as string] as Rect;
      const connMinCx = connFirst.x + connFirst.width / 2;
      const leftDisc = disconnected.filter((d) => d.targetX < connMinCx).map((d) => d.id);
      const rightDisc = disconnected.filter((d) => d.targetX >= connMinCx).map((d) => d.id);
      ordered = [...leftDisc, ...connected, ...rightDisc];
    }

    const cand = cloneLayout(cur);
    const cg = cand.groups[g.id] as Rect;
    cg.width = nextW;
    cg.height = nextH;
    const rowY = liveG.y + head;
    for (let i = 0; i < ordered.length; i++) {
      const nr = cand.nodes[ordered[i] as string] as Rect;
      nr.x = liveG.x + padLeft + i * COL_STEP;
      nr.y = rowY;
    }

    if (checkStructure(doc, cand).length > 0) continue;
    curFlow ??= flowViolTuple(doc, cur, mainFlow);
    const candFlow = flowViolTuple(doc, cand, mainFlow);
    if (candFlow[0] > curFlow[0] || candFlow[1] > curFlow[1]) continue;

    curMeasure ??= railEvaluator(doc, cur);
    const candMeasure = railEvaluator(doc, cand);
    if (
      candMeasure.crossings <= curMeasure.crossings &&
      candMeasure.railBends <= curMeasure.railBends &&
      candMeasure.railLen <= curMeasure.railLen + AXIS_TOL &&
      candMeasure.y1 < curMeasure.y1 - AXIS_TOL
    ) {
      cur = cand;
      curMeasure = candMeasure;
      curFlow = candFlow;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}
