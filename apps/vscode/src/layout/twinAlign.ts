import type { DavDocument, DavGroup, DavNode } from '../model/types';
import { applyBorderMounts } from './borderMount';
import { buildEstEntryFromDoc, estimate, prepareStructure } from './fastEstimator';
import { primaryStepsOf } from './flow';
import { crossingsOf, type Link, linksOf, segmentsOf } from './links';
import {
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  type Rect,
  rectOverlaps,
  STATION_CENTER,
  zoneMinWidth,
} from './metrics';
import type { RailEvaluator, RailMeasure } from './routerHook';
import {
  addToMapList,
  checkStructure,
  cloneLayout,
  DEFAULT_RULE_CONFIG,
  detectSiblingTwins,
  extractMainFlow,
  flowViolTuple,
  iconHistogram,
  isTwinAligned,
  layoutBbox,
  type MainFlowBlockEdge,
  type TwinPair,
} from './selectionRule';
import type { Block, computeFlipMetadata } from './zoneBlocks';
import { classifyZoneRoles, wedgingBridgeExemptionsOf } from './zoneRoles';

let unequalTwinTemplateActive = false;

/** Whether the lazy upstream unequal-twin template re-solve scope is active. */
export function isUnequalTwinTemplateActive(): boolean {
  return unequalTwinTemplateActive;
}

/** Runs `fn` with upstream unequal-twin template mirroring enabled. */
export function runWithUnequalTwinTemplate<T>(fn: () => T): T {
  const prev = unequalTwinTemplateActive;
  unequalTwinTemplateActive = true;
  try {
    return fn();
  } finally {
    unequalTwinTemplateActive = prev;
  }
}

type Axis = 'x' | 'y';

const startOf = (r: Rect, axis: Axis): number => (axis === 'x' ? r.x : r.y);
const spanOf = (r: Rect, axis: Axis): number => (axis === 'x' ? r.width : r.height);
const endOf = (r: Rect, axis: Axis): number => startOf(r, axis) + spanOf(r, axis);
const centerOfAxis = (r: Rect, axis: Axis): number => startOf(r, axis) + spanOf(r, axis) / 2;
const pairKey = (a: string, b: string): string => (a < b ? `${a}\0${b}` : `${b}\0${a}`);

function setAxisFrame(r: Rect, axis: Axis, start: number, span: number): void {
  if (axis === 'x') {
    r.x = start;
    r.width = span;
  } else {
    r.y = start;
    r.height = span;
  }
}

function parentInnerFits(
  parId: string | null,
  cand: Rect,
  layout: Layout,
  groupById: ReadonlyMap<string, DavGroup>,
): boolean {
  if (parId === null) return cand.x >= 0 && cand.y >= 0;
  const pr = layout.groups[parId];
  const pm = groupById.get(parId);
  if (!pr || !pm) return false;
  const hdrH = groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon));
  return (
    cand.x >= pr.x + GROUP_PADDING - 0.5 &&
    cand.x + cand.width <= pr.x + pr.width - GROUP_PADDING + 0.5 &&
    cand.y >= pr.y + hdrH + GROUP_PADDING - 0.5 &&
    cand.y + cand.height <= pr.y + pr.height - GROUP_PADDING + 0.5
  );
}

function totalEdgeLen(
  links: readonly Link[],
  layout: Layout,
  subNodes?: ReadonlySet<string>,
): number {
  let sum = 0;
  for (const [u, v] of links) {
    if (subNodes && !subNodes.has(u) && !subNodes.has(v)) continue;
    const ru = layout.nodes[u];
    const rv = layout.nodes[v];
    if (!ru || !rv) continue;
    sum +=
      Math.abs(ru.x + ru.width / 2 - (rv.x + rv.width / 2)) +
      Math.abs(ru.y + STATION_CENTER - (rv.y + STATION_CENTER));
  }
  return sum;
}

function shiftSubtreeAxis(
  layout: Layout,
  subGroups: readonly string[],
  subNodes: readonly string[],
  axis: Axis,
  delta: number,
): void {
  if (delta === 0) return;
  for (const [ids, rec] of [
    [subGroups, layout.groups],
    [subNodes, layout.nodes],
  ] as const) {
    for (const id of ids) {
      const r = rec[id];
      if (!r) continue;
      if (axis === 'x') r.x += delta;
      else r.y += delta;
    }
  }
}

function shiftAll(layout: Layout, sx: number, sy: number): void {
  if (sx === 0 && sy === 0) return;
  for (const rec of [layout.groups, layout.nodes]) {
    for (const k in rec) {
      const r = rec[k];
      if (!r) continue;
      r.x += sx;
      r.y += sy;
    }
  }
}

function snapDirectMounts(
  mounts: readonly DavNode[] | undefined,
  oldRect: Rect,
  newRect: Rect,
  axis: Axis,
  nodes: Record<string, Rect>,
): void {
  if (!mounts || mounts.length === 0) return;
  const o0 = startOf(oldRect, axis);
  const o1 = endOf(oldRect, axis);
  const n0 = startOf(newRect, axis);
  const n1 = endOf(newRect, axis);
  for (const m of mounts) {
    const nr = nodes[m.id];
    if (!nr) continue;
    const off = axis === 'x' ? nr.width / 2 : STATION_CENTER;
    const c = startOf(nr, axis) + off;
    const edge = Math.abs(c - o0) <= 2 ? n0 : Math.abs(c - o1) <= 2 ? n1 : null;
    if (edge === null) continue;
    if (axis === 'x') nr.x = Math.round(edge - off);
    else nr.y = Math.round(edge - off);
  }
}

function bagSimilarity(
  a: ReadonlyMap<string, number>,
  b: ReadonlyMap<string, number>,
): readonly [number, number] {
  let inter = 0;
  let union = 0;
  for (const k of new Set<string>([...a.keys(), ...b.keys()])) {
    const va = a.get(k) ?? 0;
    const vb = b.get(k) ?? 0;
    inter += Math.min(va, vb);
    union += Math.max(va, vb);
  }
  return [union > 0 ? inter / union : 0, inter];
}

function greedyUniquePairs<T extends { a: string; b: string }>(
  cands: readonly T[],
  usedA = new Set<string>(),
  usedB = new Set<string>(),
): Array<readonly [string, string]> {
  const matched: Array<readonly [string, string]> = [];
  for (const c of cands) {
    if (usedA.has(c.a) || usedB.has(c.b)) continue;
    usedA.add(c.a);
    usedB.add(c.b);
    matched.push([c.a, c.b]);
  }
  return matched;
}

function modalDelta(deltas: readonly number[], tol: number): number {
  if (deltas.length === 0) return 0;
  let bestVal = 0;
  let bestCount = -1;
  for (const d of deltas) {
    let cnt = 0;
    for (const o of deltas) {
      if (Math.abs(o - d) <= tol) cnt++;
    }
    if (cnt > bestCount || (cnt === bestCount && Math.abs(d) < Math.abs(bestVal) - 0.5)) {
      bestCount = cnt;
      bestVal = d;
    }
  }
  return bestVal;
}

interface TwinTreeIndex {
  groupById: Map<string, DavGroup>;
  nodeById: Map<string, DavNode>;
  childGroupsByParent: Map<string | null, string[]>;
  directNonMountNodes: Map<string | null, DavNode[]>;
  directItemsByGroup: Map<string, string[]>;
  directMountsByGroup: Map<string, DavNode[]>;
  subGroupsMap: Map<string, string[]>;
  subNodesMap: Map<string, string[]>;
  descNonMountNodes: Map<string, DavNode[]>;
}

function buildTwinTreeIndex(doc: DavDocument): TwinTreeIndex {
  const groupById = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const nodeById = new Map<string, DavNode>(doc.nodes.map((n) => [n.id, n]));
  const childGroupsByParent = new Map<string | null, string[]>();
  const directNonMountNodes = new Map<string | null, DavNode[]>();
  const directItemsByGroup = new Map<string, string[]>();
  const directMountsByGroup = new Map<string, DavNode[]>();
  const subGroupsMap = new Map<string, string[]>();
  const subNodesMap = new Map<string, string[]>();
  const descNonMountNodes = new Map<string, DavNode[]>();

  for (const g of doc.groups) {
    addToMapList(childGroupsByParent, g.parentId ?? null, g.id);
    if (g.parentId !== undefined) addToMapList(directItemsByGroup, g.parentId, g.id);
    directNonMountNodes.set(g.id, []);
    subGroupsMap.set(g.id, [g.id]);
    subNodesMap.set(g.id, []);
    descNonMountNodes.set(g.id, []);
  }
  for (const g of doc.groups) {
    for (let cur = g.parentId; cur !== undefined; cur = groupById.get(cur)?.parentId) {
      subGroupsMap.get(cur)?.push(g.id);
    }
  }
  for (const n of doc.nodes) {
    if (n.mount === 'border') {
      if (n.parentId !== undefined) addToMapList(directMountsByGroup, n.parentId, n);
    } else {
      addToMapList(directNonMountNodes, n.parentId ?? null, n);
      if (n.parentId !== undefined) addToMapList(directItemsByGroup, n.parentId, n.id);
    }
    for (let cur = n.parentId; cur !== undefined; cur = groupById.get(cur)?.parentId) {
      subNodesMap.get(cur)?.push(n.id);
      if (n.mount !== 'border') descNonMountNodes.get(cur)?.push(n);
    }
  }
  return {
    groupById,
    nodeById,
    childGroupsByParent,
    directNonMountNodes,
    directItemsByGroup,
    directMountsByGroup,
    subGroupsMap,
    subNodesMap,
    descNonMountNodes,
  };
}

const itemRect = (L: Layout, idx: TwinTreeIndex, id: string): Rect | undefined =>
  idx.groupById.has(id) ? L.groups[id] : L.nodes[id];

function directChildIds(idx: TwinTreeIndex, parId: string | null, L?: Layout): string[] {
  const ids = [
    ...(idx.childGroupsByParent.get(parId) ?? []),
    ...(idx.directNonMountNodes.get(parId) ?? []).map((n) => n.id),
  ];
  return L ? ids.filter((id) => itemRect(L, idx, id) !== undefined) : ids;
}

function shiftItemAxis(L: Layout, idx: TwinTreeIndex, id: string, axis: Axis, delta: number): void {
  if (delta === 0) return;
  if (idx.groupById.has(id)) {
    shiftSubtreeAxis(
      L,
      idx.subGroupsMap.get(id) ?? [id],
      idx.subNodesMap.get(id) ?? [],
      axis,
      delta,
    );
  } else {
    const r = L.nodes[id];
    if (!r) return;
    if (axis === 'x') r.x += delta;
    else r.y += delta;
  }
}

function minSiblingGap(
  L: Layout,
  idx: TwinTreeIndex,
  sibIds: readonly string[],
  axis: Axis,
): number {
  const perp: Axis = axis === 'x' ? 'y' : 'x';
  let minG = Number.POSITIVE_INFINITY;
  for (let i = 0; i < sibIds.length; i++) {
    const r1 = itemRect(L, idx, sibIds[i] as string);
    if (!r1) continue;
    for (let j = i + 1; j < sibIds.length; j++) {
      const r2 = itemRect(L, idx, sibIds[j] as string);
      if (!r2) continue;
      if (startOf(r1, perp) < endOf(r2, perp) && startOf(r2, perp) < endOf(r1, perp)) {
        const g = Math.max(
          startOf(r2, axis) - endOf(r1, axis),
          startOf(r1, axis) - endOf(r2, axis),
        );
        if (g >= GROUP_PADDING && g < minG) minG = g;
      }
    }
  }
  return Number.isFinite(minG) ? minG : GROUP_PADDING * 2;
}

function clampOriginToOrig(trial: Layout, orig: Layout): void {
  const [origMinX, origMinY] = layoutBbox(orig);
  const [minX, minY] = layoutBbox(trial);
  shiftAll(
    trial,
    Math.max(0, Math.max(0, origMinX) - minX),
    Math.max(0, Math.max(0, origMinY) - minY),
  );
}

const preservesAlignedTwins = (
  twins: readonly TwinPair[],
  before: Layout,
  trial: Layout,
  tol: number,
): boolean =>
  twins.every((p) => !isTwinAligned(before, p.a, p.b, tol) || isTwinAligned(trial, p.a, p.b, tol));

type RoleBijection = {
  groupPairs: Array<readonly [string, string]>;
  nodePairs: Array<readonly [string, string]>;
};

function cascadePushAxis(
  trial: Layout,
  origRectOf: (id: string) => Rect,
  idx: TwinTreeIndex,
  sibIds: readonly string[],
  anchors: readonly string[],
  axis: Axis,
  defaultGap: number,
  mode: 'bi' | 'bi-overlap' | 'pos-overlap',
  tieDelta = 0,
): void {
  const perp: Axis = axis === 'x' ? 'y' : 'x';
  const fixed = new Set<string>(anchors);
  const pushed = new Set<string>(anchors);
  for (let iter = 0; iter < sibIds.length * 2; iter++) {
    let changed = false;
    for (const p of [...pushed]) {
      const rp = itemRect(trial, idx, p) as Rect;
      const op = origRectOf(p);
      for (const s of sibIds) {
        if (fixed.has(s) || s === p) continue;
        const rs = itemRect(trial, idx, s) as Rect;
        if (mode === 'bi') {
          if (startOf(rs, perp) >= endOf(rp, perp) || startOf(rp, perp) >= endOf(rs, perp)) {
            continue;
          }
        } else if (!rectOverlaps(rp, rs)) {
          continue;
        }
        let pushPos = true;
        let gap = defaultGap;
        if (mode !== 'pos-overlap') {
          const os = origRectOf(s);
          const origGap = startOf(os, axis) - endOf(op, axis);
          const revGap = startOf(op, axis) - endOf(os, axis);
          if (mode === 'bi-overlap') {
            const origOverPerp =
              startOf(os, perp) < endOf(op, perp) && startOf(op, perp) < endOf(os, perp);
            if (axis === 'y' && !origOverPerp && revGap < -0.5 && origGap < -0.5) continue;
            pushPos = centerOfAxis(os, axis) >= centerOfAxis(op, axis) - 0.5;
          } else {
            pushPos =
              centerOfAxis(os, axis) > centerOfAxis(op, axis) + 0.5 ||
              (Math.abs(centerOfAxis(os, axis) - centerOfAxis(op, axis)) <= 0.5 && tieDelta >= 0);
          }
          const rawGap = pushPos ? origGap : revGap;
          gap = rawGap >= GROUP_PADDING ? rawGap : defaultGap;
        }
        const need = pushPos
          ? endOf(rp, axis) + gap - startOf(rs, axis)
          : endOf(rs, axis) - (startOf(rp, axis) - gap);
        if (need > 0.5) {
          shiftItemAxis(trial, idx, s, axis, pushPos ? need : -need);
          pushed.add(s);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }
}

const isBetterCrossTrial = (
  cross: number,
  len: number,
  tie: number,
  best: { cross: number; len: number; tie: number } | null,
): boolean =>
  !best ||
  cross < best.cross ||
  (cross === best.cross && len < best.len - 0.5) ||
  (cross === best.cross && Math.abs(len - best.len) <= 0.5 && tie < best.tie - 0.5);

const improvesRealMeasure = (m: RailMeasure, cur: RailMeasure): boolean =>
  m.y1 < cur.y1 - 1e-9 && m.railBends <= cur.railBends && m.railLen <= cur.railLen + 1e-6;

const isBetterRealMeasure = (
  m: RailMeasure,
  best: RailMeasure | null,
  tieBetter: () => boolean,
): boolean =>
  !best ||
  m.y1 < best.y1 - 1e-9 ||
  (Math.abs(m.y1 - best.y1) <= 1e-9 &&
    (m.crossings < best.crossings ||
      (m.crossings === best.crossings &&
        (m.sharedCrossings < best.sharedCrossings ||
          (m.sharedCrossings === best.sharedCrossings && tieBetter())))));

function bboxOfIds(
  layout: Layout,
  idx: TwinTreeIndex,
  ids: readonly string[],
): { minX: number; minY: number; maxR: number; maxB: number; area: number } | null {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxR = Number.NEGATIVE_INFINITY;
  let maxB = Number.NEGATIVE_INFINITY;
  let area = 0;
  for (const id of ids) {
    const r = itemRect(layout, idx, id);
    if (!r) continue;
    area += r.width * r.height;
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxR = Math.max(maxR, r.x + r.width);
    maxB = Math.max(maxB, r.y + r.height);
  }
  return Number.isFinite(minX) ? { minX, minY, maxR, maxB, area } : null;
}

function bucketByIcon(nodes: readonly DavNode[]): Map<string, DavNode[]> {
  const buckets = new Map<string, DavNode[]>();
  for (const n of nodes) addToMapList(buckets, n.icon.toLowerCase(), n);
  return buckets;
}

const twinSharedAxis = (rA: Rect, rB: Rect): Axis =>
  Math.abs(rB.y + rB.height / 2 - (rA.y + rA.height / 2)) >
  Math.abs(rB.x + rB.width / 2 - (rA.x + rA.width / 2))
    ? 'x'
    : 'y';

const pairOrders = (
  t: TwinPair,
): readonly [readonly [string, string], readonly [string, string]] => [
  [t.a, t.b],
  [t.b, t.a],
];

const isRowAligned = (a: Rect, b: Rect, tol: number): boolean =>
  Math.abs(a.y + a.height / 2 - (b.y + b.height / 2)) <= tol;

const flowNonRegressing = (
  doc: DavDocument,
  layout: Layout,
  mfEdges: readonly MainFlowBlockEdge[],
  beforeRev: number,
  beforeBend: number,
  exemptions?: ReturnType<typeof wedgingBridgeExemptionsOf>,
): readonly [number, number] | null => {
  const [rev, bend] = flowViolTuple(doc, layout, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
  return rev > beforeRev || (rev === beforeRev && bend > beforeBend) ? null : [rev, bend];
};

const validNonRegressingFlow = (
  doc: DavDocument,
  cand: Layout,
  mfEdges: readonly MainFlowBlockEdge[],
  beforeRev: number,
  beforeBend: number,
  exemptions?: ReturnType<typeof wedgingBridgeExemptionsOf>,
): readonly [number, number] | null =>
  checkStructure(doc, cand).length === 0
    ? flowNonRegressing(doc, cand, mfEdges, beforeRev, beforeBend, exemptions)
    : null;

const passesUnequalRealGate = (
  m: RailMeasure,
  base: RailMeasure,
  allowBendTradeForCross: boolean,
  allowTieY1: boolean,
): boolean =>
  m.crossings <= base.crossings &&
  (m.sharedCrossings <= base.sharedCrossings ||
    m.crossings + m.sharedCrossings < base.crossings + base.sharedCrossings) &&
  m.railLen <= base.railLen + 0.5 &&
  (allowBendTradeForCross
    ? m.crossings + m.railBends <= base.crossings + base.railBends
    : m.railBends <= base.railBends) &&
  (allowTieY1 || m.y1 < base.y1 - 1e-4);

function expandFrameWithMounts(
  trial: Layout,
  idx: TwinTreeIndex,
  gid: string,
  axis: Axis,
  start: number,
  span: number,
): Rect {
  const rg = trial.groups[gid] as Rect;
  const preExpand: Rect = { ...rg };
  setAxisFrame(rg, axis, start, span);
  snapDirectMounts(idx.directMountsByGroup.get(gid), preExpand, rg, axis, trial.nodes);
  return rg;
}

const directChildrenFit = (
  trial: Layout,
  idx: TwinTreeIndex,
  parId: string,
  ids: readonly string[],
): boolean =>
  ids.every((s) => {
    const rs = itemRect(trial, idx, s);
    return !rs || parentInnerFits(parId, rs, trial, idx.groupById);
  });

function finishMirrorTrial(
  doc: DavDocument,
  layout: Layout,
  trial: Layout,
  idx: TwinTreeIndex,
  parId: string | null,
  allowParentExpand: boolean,
  expandOnAllow: boolean,
): Layout | null {
  if (parId === null) clampOriginToOrig(trial, layout);
  else if (allowParentExpand) {
    if (expandOnAllow) expandAncestorsAndPushOuter(trial, layout, idx, parId);
  } else if (!directChildrenFit(trial, idx, parId, directChildIds(idx, parId))) return null;
  const mounted = applyBorderMounts(doc, trial);
  return checkStructure(doc, mounted).length === 0 ? mounted : null;
}

const headerDiff = (
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
  dstW: number,
  srcW = dstW,
): number => {
  const s = idx.groupById.get(srcId);
  const d = idx.groupById.get(dstId);
  return s && d
    ? groupHeaderHeight(d.label, dstW, Boolean(d.icon)) -
        groupHeaderHeight(s.label, srcW, Boolean(s.icon))
    : 0;
};

function applyTwinMirror(
  srcLayout: Layout,
  trial: Layout,
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
  bij: RoleBijection,
  dstX: number,
  dstY: number,
  srcWidth?: number,
  srcHeight?: number,
): boolean {
  const rSrc = srcLayout.groups[srcId];
  if (!rSrc || !idx.groupById.has(srcId) || !idx.groupById.has(dstId)) return false;
  const w = srcWidth ?? rSrc.width;
  const h = srcHeight ?? rSrc.height;
  const hdrDiff = headerDiff(idx, srcId, dstId, w);
  trial.groups[dstId] = { x: dstX, y: dstY, width: w, height: h + hdrDiff };
  for (const [pairs, srcRec, dstRec] of [
    [bij.groupPairs, srcLayout.groups, trial.groups],
    [bij.nodePairs, srcLayout.nodes, trial.nodes],
  ] as const) {
    for (const [s, d] of pairs) {
      const rs = srcRec[s];
      if (!rs) return false;
      dstRec[d] = {
        x: dstX + (rs.x - rSrc.x),
        y: dstY + (rs.y - rSrc.y) + hdrDiff,
        width: rs.width,
        height: rs.height,
      };
    }
  }
  return true;
}

/**
 * Pure-geometry, symmetric H & V post-placement pass that aligns sibling twin groups:
 * 1) Outer-frame alignment (same-span shift or narrower-frame expansion without moving non-adjacent twins).
 * 1b) Optional (`allowDistantPush`) distant-twin alignment with downstream sibling push (post-selection).
 * 2) Top-down content role alignment (rigid consensus shift, matched-subgroup expansion & recursion,
 *    and individual matched-child snap with vacated-band tightening).
 */
export function alignSiblingTwins(
  doc: DavDocument,
  layout: Layout,
  allowDistantPush = false,
): Layout {
  if (doc.groups.length < 2) return layout;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const sepTol = DEFAULT_RULE_CONFIG.blockSepTolPx;
  const jacMin = DEFAULT_RULE_CONFIG.twinJaccardMin;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  if (twins.length === 0) return layout;

  const idx = buildTwinTreeIndex(doc);
  const {
    groupById,
    nodeById,
    childGroupsByParent,
    directItemsByGroup,
    directMountsByGroup,
    subGroupsMap,
    subNodesMap,
    descNonMountNodes,
  } = idx;
  const depthOf = (gid: string): number => {
    let d = 0;
    for (
      let cur = groupById.get(gid)?.parentId;
      cur !== undefined;
      cur = groupById.get(cur)?.parentId
    ) {
      d++;
    }
    return d;
  };
  const twinKeySet = new Set(twins.map((t) => pairKey(t.a, t.b)));

  let out: Layout | null = null;
  let cachedLinks: Link[] | null = null;
  const getLinks = (): Link[] => (cachedLinks ??= linksOf(doc));
  let cachedMfEdges: readonly MainFlowBlockEdge[] | null = null;
  const getMfEdges = (): readonly MainFlowBlockEdge[] =>
    (cachedMfEdges ??= extractMainFlow(doc).blockEdges);

  const rectOf = (L: Layout, id: string): Rect | undefined => itemRect(L, idx, id);
  const siblingsOfParent = (parId: string | null, L: Layout): string[] =>
    directChildIds(idx, parId, L);
  const shiftItem = (L: Layout, id: string, axis: Axis, delta: number): void =>
    shiftItemAxis(L, idx, id, axis, delta);
  const preservesTwins = (before: Layout, trial: Layout): boolean =>
    preservesAlignedTwins(twins, before, trial, tol);

  const cmpPairSpatial = (
    L: Layout,
    p: { a: string; b: string },
    q: { a: string; b: string },
    bottomUp: boolean,
  ): number => {
    const dd = bottomUp ? depthOf(q.a) - depthOf(p.a) : depthOf(p.a) - depthOf(q.a);
    if (dd !== 0) return dd;
    const pa = L.groups[p.a] as Rect;
    const pb = L.groups[p.b] as Rect;
    const qa = L.groups[q.a] as Rect;
    const qb = L.groups[q.b] as Rect;
    return (
      Math.min(pa.y, pb.y) - Math.min(qa.y, qb.y) ||
      Math.min(pa.x, pb.x) - Math.min(qa.x, qb.x) ||
      Math.max(pa.y, pb.y) - Math.max(qa.y, qb.y) ||
      Math.max(pa.x, pb.x) - Math.max(qa.x, qb.x)
    );
  };

  const bridgeCacheByParent = new Map<string | null, Map<string, Set<string>>>();
  const bridgesForTwin = (
    parId: string | null,
    a: string,
    b: string,
  ): ReadonlySet<string> | undefined => {
    let byPair = bridgeCacheByParent.get(parId);
    if (!byPair) {
      byPair = new Map<string, Set<string>>();
      const roles = classifyZoneRoles(doc, parId);
      for (const pb of roles.pairedBridges) {
        if (pb.bridges.length === 0) continue;
        const bIds = pb.bridges.map((br) => br.groupId);
        for (let i = 0; i < pb.pairMembers.length; i++) {
          for (let j = i + 1; j < pb.pairMembers.length; j++) {
            const pk = pairKey(pb.pairMembers[i] as string, pb.pairMembers[j] as string);
            let set = byPair.get(pk);
            if (!set) {
              set = new Set<string>();
              byPair.set(pk, set);
            }
            for (const bid of bIds) set.add(bid);
          }
        }
      }
      bridgeCacheByParent.set(parId, byPair);
    }
    return byPair.get(pairKey(a, b));
  };

  const detectAxis = (cur: Layout, t: TwinPair, requireCenterOverlap = true): Axis | null => {
    const ra = cur.groups[t.a];
    const rb = cur.groups[t.b];
    if (!ra || !rb) return null;
    const sibs = childGroupsByParent.get(t.parent) ?? [];
    const twinBridges = bridgesForTwin(t.parent, t.a, t.b);
    for (const axis of ['x', 'y'] as const) {
      const perp: Axis = axis === 'x' ? 'y' : 'x';
      if (
        endOf(ra, perp) > startOf(rb, perp) + sepTol &&
        endOf(rb, perp) > startOf(ra, perp) + sepTol
      ) {
        continue;
      }
      if (requireCenterOverlap) {
        const ca = centerOfAxis(ra, axis);
        const cb = centerOfAxis(rb, axis);
        if (
          !(ca >= startOf(rb, axis) && ca <= endOf(rb, axis)) &&
          !(cb >= startOf(ra, axis) && cb <= endOf(ra, axis))
        ) {
          continue;
        }
      }
      const loPerp = Math.min(endOf(ra, perp), endOf(rb, perp));
      const hiPerp = Math.max(startOf(ra, perp), startOf(rb, perp));
      const loAx = Math.min(startOf(ra, axis), startOf(rb, axis));
      const hiAx = Math.max(endOf(ra, axis), endOf(rb, axis));
      const blocked = sibs.some((s) => {
        if (
          s === t.a ||
          s === t.b ||
          twinKeySet.has(pairKey(s, t.a)) ||
          twinKeySet.has(pairKey(s, t.b)) ||
          twinBridges?.has(s)
        ) {
          return false;
        }
        const rs = cur.groups[s];
        return (
          rs !== undefined &&
          startOf(rs, perp) >= loPerp - sepTol &&
          endOf(rs, perp) <= hiPerp + sepTol &&
          startOf(rs, axis) < hiAx - sepTol &&
          endOf(rs, axis) > loAx + sepTol
        );
      });
      if (!blocked) return axis;
    }
    return null;
  };

  const verifyValidTrial = (
    before: Layout,
    trial: Layout,
    movedGid: string,
    parId: string | null,
  ): boolean => {
    const mr = trial.groups[movedGid];
    if (!mr || !parentInnerFits(parId, mr, trial, groupById)) return false;
    for (const s of childGroupsByParent.get(parId) ?? []) {
      const rs = s !== movedGid ? trial.groups[s] : undefined;
      if (rs && rectOverlaps(mr, rs)) return false;
    }
    return preservesTwins(before, trial) && checkStructure(doc, trial).length === 0;
  };

  let cachedDirectedAnim: Array<readonly [string, string]> | undefined;
  const rightwardAnimCount = (L: Layout): number => {
    if (!cachedDirectedAnim) {
      cachedDirectedAnim = [];
      const seenAnim = new Set<string>();
      for (const s of primaryStepsOf(doc)) {
        for (const a of s.animations) {
          if (a.from === a.to || a.direction === 'bidirectional') continue;
          const k = `${a.from}\0${a.to}`;
          if (!seenAnim.has(k)) {
            seenAnim.add(k);
            cachedDirectedAnim.push([a.from, a.to]);
          }
        }
      }
    }
    let n = 0;
    for (const [u, v] of cachedDirectedAnim) {
      const ru = L.nodes[u] ?? L.groups[u];
      const rv = L.nodes[v] ?? L.groups[v];
      if (ru && rv && centerOfAxis(rv, 'x') > centerOfAxis(ru, 'x') + sepTol) n++;
    }
    return n;
  };

  // Phase 1: Outer-frame alignment (bottom-up, spatial order)
  const unaligned = twins
    .filter(
      (t) => t.a in layout.groups && t.b in layout.groups && !isTwinAligned(layout, t.a, t.b, tol),
    )
    .sort((p, q) => cmpPairSpatial(layout, p, q, true));

  for (const t of unaligned) {
    const live: Layout = out ?? layout;
    if (isTwinAligned(live, t.a, t.b, tol)) continue;
    const axis = detectAxis(live, t);
    if (!axis) continue;

    const ra = live.groups[t.a] as Rect;
    const rb = live.groups[t.b] as Rect;
    const spanA = spanOf(ra, axis);
    const spanB = spanOf(rb, axis);

    if (Math.abs(spanA - spanB) <= tol) {
      const links = getLinks();
      const beforeCross = crossingsOf(segmentsOf(links, live));
      const parRect = t.parent !== null ? live.groups[t.parent] : undefined;
      const parCenter = parRect ? centerOfAxis(parRect, axis) : null;
      let best: { trial: Layout; cross: number; len: number; tie: number } | null = null;
      for (const [mover, anchor] of pairOrders(t)) {
        const delta =
          startOf(live.groups[anchor] as Rect, axis) - startOf(live.groups[mover] as Rect, axis);
        if (Math.abs(delta) <= 0.5) continue;
        const trial = cloneLayout(live);
        const sNodes = subNodesMap.get(mover) ?? [];
        shiftSubtreeAxis(trial, subGroupsMap.get(mover) ?? [mover], sNodes, axis, delta);
        if (!verifyValidTrial(live, trial, mover, t.parent)) continue;
        const afterCross = crossingsOf(segmentsOf(links, trial));
        if (afterCross > beforeCross) continue;
        const len = totalEdgeLen(links, trial, new Set(sNodes));
        const tie =
          parCenter !== null
            ? Math.abs(centerOfAxis(trial.groups[mover] as Rect, axis) - parCenter)
            : 0;
        if (isBetterCrossTrial(afterCross, len, tie, best))
          best = { trial, cross: afterCross, len, tie };
      }
      if (best) out = best.trial;
    } else {
      const [widerId, narrowerId] = spanA >= spanB ? [t.a, t.b] : [t.b, t.a];
      const rWide = live.groups[widerId] as Rect;
      const rNarrow = live.groups[narrowerId] as Rect;
      const wStart = startOf(rWide, axis);
      const wSpan = spanOf(rWide, axis);
      const nStart = startOf(rNarrow, axis);
      const nEnd = endOf(rNarrow, axis);
      const trial = cloneLayout(live);
      const shiftDelta =
        nStart < wStart - 0.5
          ? wStart - nStart
          : nEnd > wStart + wSpan + 0.5
            ? wStart + wSpan - nEnd
            : 0;
      if (shiftDelta !== 0) {
        const links = getLinks();
        const beforeCross = crossingsOf(segmentsOf(links, live));
        shiftSubtreeAxis(
          trial,
          subGroupsMap.get(narrowerId) ?? [narrowerId],
          subNodesMap.get(narrowerId) ?? [],
          axis,
          shiftDelta,
        );
        if (crossingsOf(segmentsOf(links, trial)) > beforeCross) continue;
      }
      expandFrameWithMounts(trial, idx, narrowerId, axis, wStart, wSpan);
      if (verifyValidTrial(live, trial, narrowerId, t.parent)) out = trial;
    }
  }

  // Phase 1b (Trial 12): Distant / non-overlapping-center twin alignment with downstream sibling push
  if (allowDistantPush) {
    for (const t of unaligned) {
      const live: Layout = out ?? layout;
      if (isTwinAligned(live, t.a, t.b, tol)) continue;
      const axis = detectAxis(live, t, false);
      if (!axis) continue;
      const parId = t.parent;
      const sibIds = siblingsOfParent(parId, live);
      const origRects = new Map<string, Rect>(
        sibIds.map((id) => [id, { ...(rectOf(live, id) as Rect) }]),
      );
      const defaultGap = minSiblingGap(live, idx, sibIds, axis);
      const links = getLinks();
      const beforeCross = crossingsOf(segmentsOf(links, live));
      const [beforeRev, beforeBend] = flowViolTuple(doc, live, getMfEdges());
      const beforeRightAnim = rightwardAnimCount(live);
      let best: { trial: Layout; cross: number; len: number; tie: number } | null = null;

      for (const [mover, anchor] of pairOrders(t)) {
        const rAnc = live.groups[anchor] as Rect;
        const rMov = live.groups[mover] as Rect;
        const tgtStart = startOf(rAnc, axis);
        const tgtSpan = Math.max(spanOf(rAnc, axis), spanOf(rMov, axis));
        const delta = tgtStart - startOf(rMov, axis);
        const trial = cloneLayout(live);

        shiftItem(trial, mover, axis, delta);
        for (const gid of [anchor, mover]) {
          if (spanOf(trial.groups[gid] as Rect, axis) < tgtSpan - 0.5) {
            expandFrameWithMounts(trial, idx, gid, axis, tgtStart, tgtSpan);
          }
        }
        cascadePushAxis(
          trial,
          (id) => origRects.get(id) as Rect,
          idx,
          sibIds,
          [anchor, mover],
          axis,
          defaultGap,
          'bi',
          delta,
        );

        if (parId === null) clampOriginToOrig(trial, live);
        else if (!directChildrenFit(trial, idx, parId, sibIds)) continue;

        if (!preservesTwins(live, trial) || checkStructure(doc, trial).length !== 0) continue;
        const afterCross = crossingsOf(segmentsOf(links, trial));
        if (
          afterCross > beforeCross ||
          rightwardAnimCount(trial) < beforeRightAnim ||
          !flowNonRegressing(doc, trial, getMfEdges(), beforeRev, beforeBend)
        ) {
          continue;
        }
        const len = totalEdgeLen(links, trial);
        const tie = Math.abs(delta);
        if (isBetterCrossTrial(afterCross, len, tie, best))
          best = { trial, cross: afterCross, len, tie };
      }
      if (best) out = best.trial;
    }
  }

  // Phase 2 (Trial 11): Top-down twin content role alignment (symmetric H & V)
  const contentSpanOf = (gid: string, ax: Axis, L: Layout): number => {
    const bb = bboxOfIds(L, idx, directItemsByGroup.get(gid) ?? []);
    return bb ? (ax === 'x' ? bb.maxR - bb.minX : bb.maxB - bb.minY) : 0;
  };

  const itemIconBag = (id: string): Map<string, number> => {
    if (groupById.has(id)) return iconHistogram(descNonMountNodes.get(id) ?? []);
    const n = nodeById.get(id);
    return n ? iconHistogram([n]) : new Map();
  };

  const matchDirectChildren = (
    ancId: string,
    tgtId: string,
    ax: Axis,
    L: Layout,
  ): Array<readonly [string, string]> => {
    const perp: Axis = ax === 'x' ? 'y' : 'x';
    const ancItems = (directItemsByGroup.get(ancId) ?? []).filter(
      (id) => rectOf(L, id) !== undefined,
    );
    const tgtItems = (directItemsByGroup.get(tgtId) ?? []).filter(
      (id) => rectOf(L, id) !== undefined,
    );
    const bags = new Map<string, Map<string, number>>(
      [...ancItems, ...tgtItems].map((id) => [id, itemIconBag(id)]),
    );

    type Cand = {
      a: string;
      b: string;
      jac: number;
      dist: number;
      pdist: number;
      apos: number;
      tpos: number;
    };
    const cands: Cand[] = [];
    for (const a of ancItems) {
      const ra = rectOf(L, a) as Rect;
      const aGrp = groupById.has(a);
      const ba = bags.get(a) as Map<string, number>;
      for (const b of tgtItems) {
        if (groupById.has(b) !== aGrp) continue;
        const [jac] = bagSimilarity(ba, bags.get(b) as Map<string, number>);
        if (jac < jacMin) continue;
        const rt = rectOf(L, b) as Rect;
        cands.push({
          a,
          b,
          jac,
          dist: Math.abs(startOf(ra, ax) - startOf(rt, ax)),
          pdist: Math.abs(startOf(ra, perp) - startOf(rt, perp)),
          apos: startOf(ra, ax),
          tpos: startOf(rt, ax),
        });
      }
    }
    cands.sort(
      (x, y) =>
        y.jac - x.jac || x.dist - y.dist || x.pdist - y.pdist || x.apos - y.apos || x.tpos - y.tpos,
    );

    const usedA = new Set<string>();
    const usedT = new Set<string>();
    const matched = greedyUniquePairs(cands, usedA, usedT);

    // Sole-remaining same-frame subgroup fallback when k-1 sibling subgroups already matched.
    const ancGrps = ancItems.filter((id) => groupById.has(id));
    const tgtGrps = tgtItems.filter((id) => groupById.has(id));
    if (ancGrps.length >= 2 && ancGrps.length === tgtGrps.length) {
      const remA = ancGrps.filter((id) => !usedA.has(id));
      const remT = tgtGrps.filter((id) => !usedT.has(id));
      if (remA.length === 1 && remT.length === 1) {
        const [ag, tg] = [remA[0] as string, remT[0] as string];
        const [ra, rt] = [L.groups[ag] as Rect, L.groups[tg] as Rect];
        const [, inter] = bagSimilarity(
          bags.get(ag) as Map<string, number>,
          bags.get(tg) as Map<string, number>,
        );
        if (
          inter >= 1 &&
          Math.abs(startOf(ra, ax) - startOf(rt, ax)) <= tol &&
          Math.abs(spanOf(ra, ax) - spanOf(rt, ax)) <= tol
        ) {
          matched.push([ag, tg]);
        }
      }
    }
    return matched;
  };

  const allDirectFit = (gid: string, L: Layout): boolean =>
    (directItemsByGroup.get(gid) ?? []).every((id) => {
      const r = rectOf(L, id);
      return r !== undefined && parentInnerFits(gid, r, L, groupById);
    });

  const directOverlapFree = (gid: string, movedId: string, L: Layout): boolean => {
    const mr = rectOf(L, movedId);
    if (!mr) return false;
    return (directItemsByGroup.get(gid) ?? []).every((s) => {
      const rs = s !== movedId ? rectOf(L, s) : undefined;
      return !rs || !rectOverlaps(mr, rs);
    });
  };

  const tightenLeadingPerpBand = (
    trial: Layout,
    startGid: string,
    stopOuterGid: string,
    perp: Axis,
    links: readonly Link[],
  ): void => {
    let curGid: string | undefined = startGid;
    let prevShiftedSubNodes: Set<string> | null = null;
    let prevReclaim = 0;

    while (curGid !== undefined) {
      const gr = trial.groups[curGid];
      const gm = groupById.get(curGid);
      if (!gr || !gm) break;

      if (prevShiftedSubNodes && prevReclaim > 0.5) {
        const subSet = new Set(subNodesMap.get(curGid) ?? []);
        for (const id of directItemsByGroup.get(curGid) ?? []) {
          if (groupById.has(id) || prevShiftedSubNodes.has(id)) continue;
          const r = trial.nodes[id];
          if (!r) continue;
          const intraNbrs: string[] = [];
          for (const [u, v] of links) {
            if (u === id && subSet.has(v)) intraNbrs.push(v);
            else if (v === id && subSet.has(u)) intraNbrs.push(u);
          }
          if (intraNbrs.length > 0 && intraNbrs.every((nb) => prevShiftedSubNodes?.has(nb))) {
            const moved: Rect = { ...r };
            setAxisFrame(moved, perp, startOf(r, perp) - prevReclaim, spanOf(r, perp));
            const hitsSib = (directItemsByGroup.get(curGid) ?? []).some((s) => {
              const rs = s !== id ? rectOf(trial, s) : undefined;
              return rs !== undefined && rectOverlaps(moved, rs);
            });
            if (!hitsSib && parentInnerFits(curGid, moved, trial, groupById)) {
              setAxisFrame(r, perp, startOf(moved, perp), spanOf(moved, perp));
            }
          }
        }
      }

      const items = (directItemsByGroup.get(curGid) ?? [])
        .map((id) => rectOf(trial, id))
        .filter((r): r is Rect => r !== undefined);
      if (items.length === 0) break;

      const minChildPerp = Math.min(...items.map((r) => startOf(r, perp)));
      const maxChildEnd = Math.max(...items.map((r) => endOf(r, perp)));
      const leadPad =
        perp === 'y'
          ? groupHeaderHeight(gm.label, gr.width, Boolean(gm.icon)) + GROUP_PADDING
          : GROUP_PADDING;
      const leadReclaim = minChildPerp - (startOf(gr, perp) + leadPad);
      const oldRect: Rect = { ...gr };
      const oldEnd = endOf(gr, perp);

      if (leadReclaim > tol) {
        for (const id of directItemsByGroup.get(curGid) ?? [])
          shiftItem(trial, id, perp, -leadReclaim);
        const nextSpan = Math.max(
          spanOf(gr, perp) - leadReclaim,
          maxChildEnd - leadReclaim + GROUP_PADDING - startOf(gr, perp),
        );
        setAxisFrame(gr, perp, startOf(gr, perp), nextSpan);
      } else if (oldEnd - (maxChildEnd + GROUP_PADDING) > tol) {
        setAxisFrame(gr, perp, startOf(gr, perp), maxChildEnd + GROUP_PADDING - startOf(gr, perp));
      } else {
        break;
      }

      snapDirectMounts(directMountsByGroup.get(curGid), oldRect, gr, perp, trial.nodes);
      prevReclaim = oldEnd - endOf(gr, perp);
      prevShiftedSubNodes = new Set(subNodesMap.get(curGid) ?? []);

      if (curGid === stopOuterGid) {
        const parId = gm.parentId ?? null;
        if (prevReclaim > tol) {
          const allSibIds = siblingsOfParent(parId, trial);
          const downstream = allSibIds.filter(
            (s) => s !== curGid && startOf(rectOf(trial, s) as Rect, perp) >= oldEnd - sepTol,
          );
          for (const s of downstream) {
            const rs = rectOf(trial, s) as Rect;
            const shifted: Rect = { ...rs };
            setAxisFrame(shifted, perp, startOf(rs, perp) - prevReclaim, spanOf(rs, perp));
            const blocked = allSibIds.some(
              (o) =>
                o !== s &&
                !downstream.includes(o) &&
                rectOverlaps(shifted, rectOf(trial, o) as Rect),
            );
            if (!blocked && parentInnerFits(parId, shifted, trial, groupById))
              shiftItem(trial, s, perp, -prevReclaim);
          }
        }
        break;
      }
      curGid = gm.parentId;
    }
  };

  type QueueTask = { a: string; b: string; ax: Axis; rootA: string; rootB: string };
  const liveInit: Layout = out ?? layout;
  const queue: QueueTask[] = twins
    .filter(
      (t) =>
        t.a in liveInit.groups && t.b in liveInit.groups && isTwinAligned(liveInit, t.a, t.b, tol),
    )
    .map((t) => {
      const ra = liveInit.groups[t.a] as Rect;
      const rb = liveInit.groups[t.b] as Rect;
      const sameCol =
        Math.abs(ra.x - rb.x) <= tol && Math.abs(ra.x + ra.width - (rb.x + rb.width)) <= tol;
      return { a: t.a, b: t.b, ax: (sameCol ? 'x' : 'y') as Axis, rootA: t.a, rootB: t.b };
    })
    .sort((p, q) => cmpPairSpatial(liveInit, p, q, false));

  const visitedContentPairs = new Set<string>();
  for (let qi = 0; qi < queue.length; qi++) {
    const task = queue[qi] as QueueTask;
    const pk = pairKey(task.a, task.b);
    if (visitedContentPairs.has(pk)) continue;
    visitedContentPairs.add(pk);

    let live: Layout = out ?? layout;
    const ra0 = live.groups[task.a];
    const rb0 = live.groups[task.b];
    if (!ra0 || !rb0) continue;
    const ax = task.ax;
    const perp: Axis = ax === 'x' ? 'y' : 'x';

    const spanA = contentSpanOf(task.a, ax, live);
    const spanB = contentSpanOf(task.b, ax, live);
    const cntA = descNonMountNodes.get(task.a)?.length ?? 0;
    const cntB = descNonMountNodes.get(task.b)?.length ?? 0;
    const aIsAnchor =
      spanA > spanB + tol ||
      (Math.abs(spanA - spanB) <= tol &&
        (cntA > cntB || (cntA === cntB && startOf(ra0, perp) <= startOf(rb0, perp))));
    const [ancId, tgtId, rootTgt] = aIsAnchor
      ? [task.a, task.b, task.rootB]
      : [task.b, task.a, task.rootA];

    // Stage 1: Rigid consensus shift of matched direct children inside `tgtId`
    let matched = matchDirectChildren(ancId, tgtId, ax, live);
    if (matched.length === 0) continue;

    const rigidDelta = modalDelta(
      matched.map(
        ([a, t]) => startOf(rectOf(live, a) as Rect, ax) - startOf(rectOf(live, t) as Rect, ax),
      ),
      tol,
    );
    if (Math.abs(rigidDelta) > 0.5) {
      const links = getLinks();
      const beforeCross = crossingsOf(segmentsOf(links, live));
      const trial = cloneLayout(live);
      for (const id of directItemsByGroup.get(tgtId) ?? []) shiftItem(trial, id, ax, rigidDelta);
      if (
        allDirectFit(tgtId, trial) &&
        preservesTwins(live, trial) &&
        crossingsOf(segmentsOf(links, trial)) <= beforeCross &&
        checkStructure(doc, trial).length === 0
      ) {
        out = trial;
        live = trial;
      }
    }

    // Stage 2: Matched-subgroup frame expansion & recursion
    matched = matchDirectChildren(ancId, tgtId, ax, live);
    for (const [a, t] of matched) {
      if (!groupById.has(a) || !groupById.has(t)) continue;
      const rA = live.groups[a];
      const rT = live.groups[t];
      if (!rA || !rT) continue;
      if (
        Math.abs(startOf(rA, ax) - startOf(rT, ax)) <= tol &&
        spanOf(rA, ax) > spanOf(rT, ax) + tol
      ) {
        const trial = cloneLayout(live);
        const tn = expandFrameWithMounts(trial, idx, t, ax, startOf(rA, ax), spanOf(rA, ax));
        if (
          parentInnerFits(tgtId, tn, trial, groupById) &&
          directOverlapFree(tgtId, t, trial) &&
          preservesTwins(live, trial) &&
          checkStructure(doc, trial).length === 0
        ) {
          out = trial;
          live = trial;
        }
      }
      const curA = live.groups[a] as Rect;
      const curT = live.groups[t] as Rect;
      if (
        Math.abs(startOf(curA, ax) - startOf(curT, ax)) <= tol &&
        Math.abs(spanOf(curA, ax) - spanOf(curT, ax)) <= tol
      ) {
        queue.push({ a, b: t, ax, rootA: aIsAnchor ? task.rootA : task.rootB, rootB: rootTgt });
      }
    }

    // Stage 3: Individual matched-child column/row snap + vacated-band tightening
    matched = matchDirectChildren(ancId, tgtId, ax, live);
    const misaligned = matched
      .filter(
        ([a, t]) =>
          Math.abs(startOf(rectOf(live, a) as Rect, ax) - startOf(rectOf(live, t) as Rect, ax)) >
          tol,
      )
      .sort(
        (p, q) => startOf(rectOf(live, p[0]) as Rect, ax) - startOf(rectOf(live, q[0]) as Rect, ax),
      );

    for (const [a, t] of misaligned) {
      const rA = rectOf(live, a);
      const rT = rectOf(live, t);
      if (!rA || !rT) continue;
      const dxAx = startOf(rA, ax) - startOf(rT, ax);
      if (Math.abs(dxAx) <= tol) continue;

      const links = getLinks();
      const beforeCross = crossingsOf(segmentsOf(links, live));
      const beforeLen = totalEdgeLen(links, live);
      const beforeRightAnim = rightwardAnimCount(live);
      const [beforeRev, beforeBend] = flowViolTuple(doc, live, getMfEdges());

      const candPerpDeltas: number[] = [];
      if (!groupById.has(t)) {
        const subSet = new Set(subNodesMap.get(tgtId) ?? []);
        const newAxStart = startOf(rT, ax) + dxAx;
        const newAxEnd = newAxStart + spanOf(rT, ax);
        const nbrPerps: number[] = [];
        for (const [u, v] of links) {
          const nb = u === t ? v : v === t ? u : null;
          const rNb = nb && nb !== t && subSet.has(nb) ? live.nodes[nb] : undefined;
          if (
            rNb &&
            (endOf(rNb, ax) <= newAxStart + sepTol || newAxEnd <= startOf(rNb, ax) + sepTol)
          ) {
            nbrPerps.push(startOf(rNb, perp));
          }
        }
        if (nbrPerps.length > 0) {
          nbrPerps.sort(
            (p, q) => Math.abs(p - startOf(rT, perp)) - Math.abs(q - startOf(rT, perp)) || p - q,
          );
          const dPerp = (nbrPerps[0] as number) - startOf(rT, perp);
          if (Math.abs(dPerp) > 0.5) candPerpDeltas.push(dPerp);
        }
      }
      candPerpDeltas.push(0);

      for (const dxPerp of candPerpDeltas) {
        const trial = cloneLayout(live);
        shiftItem(trial, t, ax, dxAx);
        if (dxPerp !== 0) shiftItem(trial, t, perp, dxPerp);
        if (!directOverlapFree(tgtId, t, trial) || !allDirectFit(tgtId, trial)) continue;
        if (dxPerp !== 0) tightenLeadingPerpBand(trial, tgtId, rootTgt, perp, links);
        if (!preservesTwins(live, trial) || checkStructure(doc, trial).length !== 0) continue;
        if (
          crossingsOf(segmentsOf(links, trial)) > beforeCross ||
          totalEdgeLen(links, trial) > beforeLen + 0.5 ||
          rightwardAnimCount(trial) < beforeRightAnim ||
          !flowNonRegressing(doc, trial, getMfEdges(), beforeRev, beforeBend)
        ) {
          continue;
        }
        out = trial;
        live = trial;
        break;
      }
    }
  }

  return out ?? layout;
}

function twinRoleCounts(
  layout: Layout,
  aId: string,
  bId: string,
  da: readonly DavNode[],
  db: readonly DavNode[],
  tol: number,
): readonly [number, number] {
  const ra = layout.groups[aId];
  const rb = layout.groups[bId];
  if (!ra || !rb) return [0, 0];
  const ax = twinSharedAxis(ra, rb);
  const ot: Axis = ax === 'x' ? 'y' : 'x';
  const bucket = (list: readonly DavNode[]): Map<string, Rect[]> => {
    const m = new Map<string, Rect[]>();
    for (const n of list) {
      if (n.mount === 'border') continue;
      const r = layout.nodes[n.id];
      if (r) addToMapList(m, n.icon.toLowerCase(), r);
    }
    return m;
  };
  const ia = bucket(da);
  const ib = bucket(db);
  const cmp = (p: Rect, q: Rect): number =>
    startOf(p, ax) - startOf(q, ax) || startOf(p, ot) - startOf(q, ot);
  let ok = 0;
  let tot = 0;
  for (const [ic, xs] of ia) {
    const ys = ib.get(ic);
    if (!ys) continue;
    xs.sort(cmp);
    ys.sort(cmp);
    const len = Math.min(xs.length, ys.length);
    for (let i = 0; i < len; i++) {
      tot++;
      if (Math.abs(startOf(xs[i] as Rect, ax) - startOf(ys[i] as Rect, ax)) <= tol) ok++;
    }
  }
  return [ok, tot];
}

function computeTwinDegrees(doc: DavDocument, idx: TwinTreeIndex, srcId: string, dstId: string) {
  const srcSet = new Set(idx.subNodesMap.get(srcId) ?? []);
  const dstSet = new Set(idx.subNodesMap.get(dstId) ?? []);
  const intraOut = new Map<string, number>();
  const intraIn = new Map<string, number>();
  const totOut = new Map<string, number>();
  const totIn = new Map<string, number>();
  const seenDir = new Set<string>();
  for (const s of doc.steps) {
    for (const list of [s.animations, s.statics]) {
      for (const e of list) {
        if (e.from === e.to) continue;
        const k = `${e.from}\0${e.to}`;
        if (seenDir.has(k)) continue;
        seenDir.add(k);
        totOut.set(e.from, (totOut.get(e.from) ?? 0) + 1);
        totIn.set(e.to, (totIn.get(e.to) ?? 0) + 1);
        if ((srcSet.has(e.from) && srcSet.has(e.to)) || (dstSet.has(e.from) && dstSet.has(e.to))) {
          intraOut.set(e.from, (intraOut.get(e.from) ?? 0) + 1);
          intraIn.set(e.to, (intraIn.get(e.to) ?? 0) + 1);
        }
      }
    }
  }
  return { intraOut, intraIn, totOut, totIn };
}

function makeTwinNodeCmp(
  layout: Layout,
  deg: ReturnType<typeof computeTwinDegrees>,
): (a: DavNode, b: DavNode) => number {
  return (a: DavNode, b: DavNode): number => {
    const ra = layout.nodes[a.id];
    const rb = layout.nodes[b.id];
    return (
      (deg.intraOut.get(b.id) ?? 0) - (deg.intraOut.get(a.id) ?? 0) ||
      (deg.intraIn.get(b.id) ?? 0) - (deg.intraIn.get(a.id) ?? 0) ||
      (deg.totOut.get(b.id) ?? 0) - (deg.totOut.get(a.id) ?? 0) ||
      (deg.totIn.get(b.id) ?? 0) - (deg.totIn.get(a.id) ?? 0) ||
      (ra?.y ?? 0) - (rb?.y ?? 0) ||
      (ra?.x ?? 0) - (rb?.x ?? 0)
    );
  };
}

function matchTwinChildGroups(
  layout: Layout,
  idx: TwinTreeIndex,
  sCh: readonly string[],
  dCh: readonly string[],
  jacMin: number,
): Array<readonly [string, string]> {
  const cands: Array<{ a: string; b: string; jac: number; diffN: number; sy: number; sx: number }> =
    [];
  for (const a of sCh) {
    const bs = iconHistogram(idx.descNonMountNodes.get(a) ?? []);
    const rs = layout.groups[a];
    for (const b of dCh) {
      const [jac] = bagSimilarity(bs, iconHistogram(idx.descNonMountNodes.get(b) ?? []));
      if (jac < jacMin) continue;
      cands.push({
        a,
        b,
        jac,
        diffN: Math.abs(
          (idx.descNonMountNodes.get(a)?.length ?? 0) - (idx.descNonMountNodes.get(b)?.length ?? 0),
        ),
        sy: rs?.y ?? 0,
        sx: rs?.x ?? 0,
      });
    }
  }
  cands.sort((p, q) => q.jac - p.jac || p.diffN - q.diffN || p.sy - q.sy || p.sx - q.sx);
  return greedyUniquePairs(cands);
}

function buildRoleBijection(
  doc: DavDocument,
  layout: Layout,
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
): RoleBijection | null {
  const jacMin = DEFAULT_RULE_CONFIG.twinJaccardMin;
  const cmpNode = makeTwinNodeCmp(layout, computeTwinDegrees(doc, idx, srcId, dstId));
  const groupPairs: Array<readonly [string, string]> = [];
  const nodePairs: Array<readonly [string, string]> = [];

  const recurse = (sG: string, dG: string): boolean => {
    const sNodes = idx.directNonMountNodes.get(sG) ?? [];
    const dNodes = idx.directNonMountNodes.get(dG) ?? [];
    if (sNodes.length !== dNodes.length) return false;
    const sBuckets = bucketByIcon(sNodes);
    const dBuckets = bucketByIcon(dNodes);
    if (sBuckets.size !== dBuckets.size) return false;
    for (const [ic, sList] of sBuckets) {
      const dList = dBuckets.get(ic);
      if (!dList || dList.length !== sList.length) return false;
      sList.sort(cmpNode);
      dList.sort(cmpNode);
      for (let i = 0; i < sList.length; i++) {
        nodePairs.push([(sList[i] as DavNode).id, (dList[i] as DavNode).id]);
      }
    }
    const sCh = idx.childGroupsByParent.get(sG) ?? [];
    const dCh = idx.childGroupsByParent.get(dG) ?? [];
    if (sCh.length !== dCh.length) return false;
    const matchedCh = matchTwinChildGroups(layout, idx, sCh, dCh, jacMin);
    if (matchedCh.length !== sCh.length) return false;
    for (const [sc, dc] of matchedCh) {
      groupPairs.push([sc, dc]);
      if (!recurse(sc, dc)) return false;
    }
    return true;
  };

  return recurse(srcId, dstId) ? { groupPairs, nodePairs } : null;
}

function cascadePushSiblingCollisions(
  trial: Layout,
  orig: Layout,
  idx: TwinTreeIndex,
  parId: string | null,
  anchors: readonly string[],
  axes: readonly Axis[] = ['y', 'x'],
): void {
  const sibIds = directChildIds(idx, parId, trial);
  const origOf = (id: string): Rect => itemRect(orig, idx, id) as Rect;
  for (const axis of axes) {
    cascadePushAxis(
      trial,
      origOf,
      idx,
      sibIds,
      anchors,
      axis,
      minSiblingGap(orig, idx, sibIds, axis),
      'bi-overlap',
    );
  }
}

/**
 * Mirrors the exact relative internal geometry of twin container `srcId` onto its structural twin
 * `dstId` (recursively across nested subgroups and matched icon/degree roles), shifting colliding
 * siblings cleanly and re-applying border mounts. Returns `null` if no bijection exists or the
 * result violates structure/containment.
 */
export function mirrorTwinContainer(
  doc: DavDocument,
  layout: Layout,
  srcId: string,
  dstId: string,
  allowParentExpand = false,
): Layout | null {
  const rSrc = layout.groups[srcId];
  const rDst = layout.groups[dstId];
  if (!rSrc || !rDst) return null;
  const idx = buildTwinTreeIndex(doc);
  const srcMeta = idx.groupById.get(srcId);
  const dstMeta = idx.groupById.get(dstId);
  if (!srcMeta || !dstMeta || (srcMeta.parentId ?? null) !== (dstMeta.parentId ?? null)) {
    return null;
  }
  const alreadyMatchesPairs = (pairs: ReadonlyArray<readonly [string, string]>): boolean => {
    const hdrDiff = headerDiff(idx, srcId, dstId, rSrc.width);
    const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
    return (
      Math.abs(rDst.width - rSrc.width) <= 0.5 &&
      Math.abs(rDst.height - (rSrc.height + hdrDiff)) <= 0.5 &&
      pairs.every(([sN, dN]) => {
        const rs = layout.nodes[sN];
        const rd = layout.nodes[dN];
        return (
          rs !== undefined &&
          rd !== undefined &&
          Math.abs(rd.x - rDst.x - (rs.x - rSrc.x)) <= tol &&
          Math.abs(rd.y - rDst.y - (rs.y - rSrc.y + hdrDiff)) <= tol
        );
      })
    );
  };

  const bij = buildRoleBijection(doc, layout, idx, srcId, dstId);
  if (!bij) {
    if (!unequalTwinTemplateActive) return null;
    const map = buildPartialRoleMapping(doc, layout, idx, srcId, dstId);
    if (!map || map.extraDstGroups.length > 0) return null;
    if (map.extraDstNodes.length === 0 && alreadyMatchesPairs(map.nodePairs)) return null;
    return tryPartialMirrorTwin(
      doc,
      layout,
      idx,
      srcId,
      dstId,
      map,
      rDst.x,
      rDst.y,
      allowParentExpand,
    );
  }
  if (alreadyMatchesPairs(bij.nodePairs)) return null;

  const trial = cloneLayout(layout);
  if (!applyTwinMirror(layout, trial, idx, srcId, dstId, bij, rDst.x, rDst.y)) return null;

  const parId = dstMeta.parentId ?? null;
  cascadePushSiblingCollisions(trial, layout, idx, parId, [dstId]);
  return finishMirrorTrial(doc, layout, trial, idx, parId, allowParentExpand, false);
}

type PartialRoleMapping = {
  groupPairs: Array<readonly [string, string]>;
  nodePairs: Array<readonly [string, string]>;
  extraDstNodes: string[];
  extraDstGroups: string[];
  matchedNodes: number;
  totalUnionNodes: number;
};

function buildPartialRoleMapping(
  doc: DavDocument,
  layout: Layout,
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
): PartialRoleMapping | null {
  const srcDesc = idx.descNonMountNodes.get(srcId) ?? [];
  const dstDesc = idx.descNonMountNodes.get(dstId) ?? [];
  if (Math.min(srcDesc.length, dstDesc.length) < 2) return null;

  const jacMin = DEFAULT_RULE_CONFIG.twinJaccardMin;
  const rSrc = layout.groups[srcId];
  const rDst = layout.groups[dstId];
  if (!rSrc || !rDst) return null;
  const sharedAx = twinSharedAxis(rSrc, rDst);

  const deg = computeTwinDegrees(doc, idx, srcId, dstId);
  const { intraOut, intraIn, totOut, totIn } = deg;
  const cmpNode = makeTwinNodeCmp(layout, deg);
  const groupPairs: Array<readonly [string, string]> = [];
  const nodePairs: Array<readonly [string, string]> = [];
  const extraDstNodes: string[] = [];
  const extraDstGroups: string[] = [];

  const recurse = (sG: string, dG: string): void => {
    const sNodes = idx.directNonMountNodes.get(sG) ?? [];
    const dNodes = idx.directNonMountNodes.get(dG) ?? [];
    const sBuckets = bucketByIcon(sNodes);
    const dBuckets = bucketByIcon(dNodes);

    const matchedDstNode = new Set<string>();
    for (const [ic, sList] of sBuckets) {
      const dList = dBuckets.get(ic);
      if (!dList || dList.length === 0) continue;
      if (sList.length === dList.length) {
        sList.sort(cmpNode);
        dList.sort(cmpNode);
        for (let i = 0; i < sList.length; i++) {
          const sn = sList[i] as DavNode;
          const dn = dList[i] as DavNode;
          nodePairs.push([sn.id, dn.id]);
          matchedDstNode.add(dn.id);
        }
      } else {
        const pairCands: Array<{ a: string; b: string; degDiff: number; axDiff: number }> = [];
        for (const sn of sList) {
          const rs = layout.nodes[sn.id];
          for (const dn of dList) {
            const rd = layout.nodes[dn.id];
            const degDiff =
              Math.abs((intraOut.get(sn.id) ?? 0) - (intraOut.get(dn.id) ?? 0)) * 2 +
              Math.abs((intraIn.get(sn.id) ?? 0) - (intraIn.get(dn.id) ?? 0)) * 2 +
              Math.abs((totOut.get(sn.id) ?? 0) - (totOut.get(dn.id) ?? 0)) +
              Math.abs((totIn.get(sn.id) ?? 0) - (totIn.get(dn.id) ?? 0));
            const axDiff = rs && rd ? Math.abs(startOf(rs, sharedAx) - startOf(rd, sharedAx)) : 0;
            pairCands.push({ a: sn.id, b: dn.id, degDiff, axDiff });
          }
        }
        pairCands.sort((p, q) => p.degDiff - q.degDiff || p.axDiff - q.axDiff);
        for (const [snId, dnId] of greedyUniquePairs(pairCands)) {
          nodePairs.push([snId, dnId]);
          matchedDstNode.add(dnId);
        }
      }
    }
    for (const dn of dNodes) if (!matchedDstNode.has(dn.id)) extraDstNodes.push(dn.id);

    const sCh = idx.childGroupsByParent.get(sG) ?? [];
    const dCh = idx.childGroupsByParent.get(dG) ?? [];
    const matchedDstG = new Set<string>();
    for (const [sc, dc] of matchTwinChildGroups(layout, idx, sCh, dCh, jacMin)) {
      groupPairs.push([sc, dc]);
      matchedDstG.add(dc);
      recurse(sc, dc);
    }
    for (const dc of dCh) if (!matchedDstG.has(dc)) extraDstGroups.push(dc);
  };

  recurse(srcId, dstId);
  const matchedNodes = nodePairs.length;
  const totalUnionNodes = srcDesc.length + dstDesc.length - matchedNodes;
  if (matchedNodes < 2 || totalUnionNodes <= 0 || matchedNodes / totalUnionNodes < 0.75) {
    return null;
  }
  return { groupPairs, nodePairs, extraDstNodes, extraDstGroups, matchedNodes, totalUnionNodes };
}

function tryAxisOnlySnapTwin(
  doc: DavDocument,
  layout: Layout,
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
  map: PartialRoleMapping,
): Layout | null {
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const rSrc = layout.groups[srcId];
  const rDst = layout.groups[dstId];
  if (!rSrc || !rDst || !isTwinAligned(layout, srcId, dstId, tol)) return null;
  const ax = twinSharedAxis(rSrc, rDst);
  const perp: Axis = ax === 'x' ? 'y' : 'x';

  const trial = cloneLayout(layout);
  const extraSet = new Set(map.extraDstNodes);
  let movedAny = false;

  const overlapsSibling = (parId: string, id: string, cand: Rect): string | null => {
    for (const sid of directChildIds(idx, parId, trial)) {
      if (sid === id) continue;
      const rs = itemRect(trial, idx, sid);
      if (rs && rectOverlaps(cand, rs)) return sid;
    }
    return null;
  };

  for (const [sN, dN] of map.nodePairs) {
    const rs = layout.nodes[sN];
    const rd = trial.nodes[dN];
    const dPar = idx.nodeById.get(dN)?.parentId;
    if (!rs || !rd || dPar === undefined) continue;
    const tgt = startOf(rs, ax);
    const delta = tgt - startOf(rd, ax);
    if (Math.abs(delta) <= tol) continue;

    const origRd: Rect = { ...rd };
    if (ax === 'x') rd.x = tgt;
    else rd.y = tgt;

    if (!parentInnerFits(dPar, rd, trial, idx.groupById)) {
      trial.nodes[dN] = origRd;
      continue;
    }

    const hit = overlapsSibling(dPar, dN, rd);
    if (hit !== null) {
      if (extraSet.has(hit)) {
        const rh = trial.nodes[hit];
        if (rh) {
          const origRh: Rect = { ...rh };
          const dSibs = directChildIds(idx, dPar, trial);
          const axGap = minSiblingGap(layout, idx, dSibs, ax);
          const perpGap = minSiblingGap(layout, idx, dSibs, perp);
          const candStarts: Array<readonly [number, number]> = [
            [startOf(origRd, ax), startOf(origRh, perp)],
            [endOf(rd, ax) + axGap, startOf(origRh, perp)],
            [startOf(origRh, ax), endOf(rd, perp) + perpGap],
          ];
          let reflowed = false;
          for (const [cAx, cPerp] of candStarts) {
            if (ax === 'x') {
              rh.x = cAx;
              rh.y = cPerp;
            } else {
              rh.y = cAx;
              rh.x = cPerp;
            }
            if (
              parentInnerFits(dPar, rh, trial, idx.groupById) &&
              overlapsSibling(dPar, hit, rh) === null
            ) {
              reflowed = true;
              break;
            }
          }
          if (!reflowed) {
            trial.nodes[hit] = origRh;
            trial.nodes[dN] = origRd;
            continue;
          }
        }
      } else {
        trial.nodes[dN] = origRd;
        continue;
      }
    }
    movedAny = true;
  }

  if (!movedAny) return null;
  const mounted = applyBorderMounts(doc, trial);
  return isTwinAligned(mounted, srcId, dstId, tol) && checkStructure(doc, mounted).length === 0
    ? mounted
    : null;
}

function tightContentSpan(
  layout: Layout,
  idx: TwinTreeIndex,
  gid: string,
): readonly [number, number] | null {
  const r = layout.groups[gid];
  const bb = r ? bboxOfIds(layout, idx, directChildIds(idx, gid, layout)) : null;
  return r && bb ? [bb.maxR + GROUP_PADDING - r.x, bb.maxB + GROUP_PADDING - r.y] : null;
}

function tryPartialMirrorTwin(
  doc: DavDocument,
  layout: Layout,
  idx: TwinTreeIndex,
  srcId: string,
  dstId: string,
  map: PartialRoleMapping,
  dstX: number,
  dstY: number,
  allowParentExpand = true,
  tightenSrc = false,
  compactSubgroups = false,
): Layout | null {
  if (map.extraDstGroups.length > 0) return null;
  if (compactSubgroups && (map.extraDstNodes.length > 0 || map.groupPairs.length === 0))
    return null;
  const rSrc = layout.groups[srcId];
  const rDst = layout.groups[dstId];
  const srcMeta = idx.groupById.get(srcId);
  const dstMeta = idx.groupById.get(dstId);
  if (!rSrc || !rDst || !srcMeta || !dstMeta) return null;
  if ((srcMeta.parentId ?? null) !== (dstMeta.parentId ?? null)) return null;

  let srcW = rSrc.width;
  let srcH = rSrc.height;
  if (tightenSrc) {
    const tight = tightContentSpan(layout, idx, srcId);
    if (tight) {
      srcW = Math.min(srcW, tight[0]);
      srcH = Math.min(srcH, tight[1]);
    }
  }
  const trial = cloneLayout(layout);
  if (tightenSrc) trial.groups[srcId] = { x: rSrc.x, y: rSrc.y, width: srcW, height: srcH };
  if (!applyTwinMirror(layout, trial, idx, srcId, dstId, map, dstX, dstY, srcW, srcH)) return null;
  const placedNodes = new Set(map.nodePairs.map(([, dN]) => dN));

  if (compactSubgroups) {
    // Collapse empty vacated tracks inside matched child subgroups (e.g. missing leaf node in dst)
    const dstCh = [...(idx.childGroupsByParent.get(dstId) ?? [])].sort(
      (a, b) => (trial.groups[a]?.x ?? 0) - (trial.groups[b]?.x ?? 0),
    );
    let shiftX = 0;
    for (const dG of dstCh) {
      const rg = trial.groups[dG];
      if (!rg) continue;
      if (shiftX !== 0) shiftItemAxis(trial, idx, dG, 'x', -shiftX);
      const dNodes = idx.directNonMountNodes.get(dG) ?? [];
      if (dNodes.length === 0) continue;
      const bb = bboxOfIds(
        trial,
        idx,
        dNodes.map((n) => n.id),
      );
      if (bb) {
        const tightW = bb.maxR + GROUP_PADDING - rg.x;
        if (tightW > 0 && tightW < rg.width - 1) {
          shiftX += rg.width - tightW;
          rg.width = tightW;
        }
      }
    }
    if (shiftX > 0.5) {
      (trial.groups[dstId] as Rect).width = Math.max(GROUP_PADDING * 2, rSrc.width - shiftX);
    }
  } else {
    for (const exId of map.extraDstNodes) {
      const origR = layout.nodes[exId];
      const parG = idx.nodeById.get(exId)?.parentId;
      if (!origR || parG === undefined || !trial.groups[parG]) return null;
      const pr = trial.groups[parG] as Rect;
      const pm = idx.groupById.get(parG) as DavGroup;
      const sibs = directChildIds(idx, parG, trial).filter(
        (id) => id !== exId && (placedNodes.has(id) || idx.groupById.has(id)),
      );
      const hGap = Math.max(GROUP_PADDING * 2, minSiblingGap(layout, idx, sibs, 'x'));
      const vGap = Math.max(14, minSiblingGap(layout, idx, sibs, 'y'));
      const hdrH = groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon));
      const baseX = pr.x + GROUP_PADDING;
      const baseY = pr.y + hdrH + GROUP_PADDING;
      const bb = bboxOfIds(trial, idx, sibs);
      const minX = bb ? Math.min(baseX, bb.minX) : baseX;
      const minY = bb ? Math.min(baseY, bb.minY) : baseY;
      const maxR = bb ? Math.max(baseX, bb.maxR) : baseX;
      const maxB = bb ? Math.max(baseY, bb.maxB) : baseY;
      let placedSpot: Rect | null = null;
      for (const [cx, cy] of [
        [minX, maxB + vGap],
        [maxR + hGap, minY],
      ] as const) {
        const cr: Rect = { x: cx, y: cy, width: origR.width, height: origR.height };
        if (
          !sibs.some((sid) => {
            const sr = itemRect(trial, idx, sid);
            return sr !== undefined && rectOverlaps(cr, sr);
          })
        ) {
          placedSpot = cr;
          break;
        }
      }
      if (!placedSpot) return null;
      trial.nodes[exId] = placedSpot;
      placedNodes.add(exId);
      expandAncestorsAndPushOuter(trial, layout, idx, parG);
    }
  }

  const parId = dstMeta.parentId ?? null;
  const newDst = trial.groups[dstId] as Rect;
  const axes: readonly [Axis, Axis] =
    newDst.width - rDst.width > newDst.height - rDst.height + 0.5 ? ['x', 'y'] : ['y', 'x'];
  cascadePushSiblingCollisions(trial, layout, idx, parId, [srcId, dstId], axes);
  return finishMirrorTrial(doc, layout, trial, idx, parId, allowParentExpand, true);
}

/**
 * Post-selection bidirectional twin internal uniformizer (Trials 14 & 19):
 * - Equal-count aligned twins (Trial 14): bidirectional exact mirror (`B <- A` and `A <- B`),
 *   committing lowest-`Y1` candidate that strictly improves `Y1` without worsening `RB`/`RL`/flow.
 * - Unequal-count twins (`|A| != |B|`, Trial 19): partial role mapping (`min >= 2`, matched
 *   Jaccard `>= 0.75`) supporting BOTH Mode 1 (`axisOnly` shared-track snapping) and Mode 2
 *   (`keep2d` partial mirror, including unaligned unequal twins), gated strictly by real
 *   `railEvaluator` (`X <=`, `sX <=`, `RB <=`, `RL <= +0.5`, non-regressing flow & structure).
 */
export function uniformizeTwinInternals(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  if (twins.length === 0) return layout;

  const idx = buildTwinTreeIndex(doc);
  const mfEdges = extractMainFlow(doc).blockEdges;

  let cur = layout;
  let curMeasure: RailMeasure | null = null;
  let curFlow: readonly [number, number] | null = null;
  let estStruct: ReturnType<typeof prepareStructure> | null = null;

  for (const t of twins) {
    if (t.explicit) continue;
    const da = idx.descNonMountNodes.get(t.a) ?? [];
    const db = idx.descNonMountNodes.get(t.b) ?? [];
    const alignedBefore = isTwinAligned(cur, t.a, t.b, tol);
    const [ok, tot] = twinRoleCounts(cur, t.a, t.b, da, db, tol);

    if (da.length === db.length) {
      if (!alignedBefore || tot === 0 || ok >= tot) continue;
      if (!curMeasure) {
        curMeasure = railEvaluator(doc, cur);
        curFlow = flowViolTuple(doc, cur, mfEdges);
      }
      const [beforeRev, beforeBend] = curFlow as readonly [number, number];
      let best: { layout: Layout; measure: RailMeasure } | null = null;

      for (const [srcId, dstId] of pairOrders(t)) {
        const candRaw = mirrorTwinContainer(doc, cur, srcId, dstId, false);
        if (!candRaw) continue;
        const cand = alignSiblingTwins(doc, candRaw, false);
        if (
          !isTwinAligned(cand, t.a, t.b, tol) ||
          !validNonRegressingFlow(doc, cand, mfEdges, beforeRev, beforeBend)
        ) {
          continue;
        }
        const [candOk] = twinRoleCounts(cand, t.a, t.b, da, db, tol);
        if (candOk <= ok) continue;

        const m = railEvaluator(doc, cand);
        if (
          improvesRealMeasure(m, curMeasure) &&
          (!best ||
            m.y1 < best.measure.y1 - 1e-9 ||
            (Math.abs(m.y1 - best.measure.y1) <= 1e-9 && m.railLen < best.measure.railLen - 0.5))
        ) {
          best = { layout: cand, measure: m };
        }
      }

      if (best) {
        cur = best.layout;
        curMeasure = best.measure;
        curFlow = flowViolTuple(doc, cur, mfEdges);
      }
      continue;
    }

    // Unequal-count twin internal alignment (Trial 19)
    if (Math.min(da.length, db.length) < 2) continue;
    if (alignedBefore && (tot === 0 || ok >= tot)) continue;

    const mapAB = buildPartialRoleMapping(doc, cur, idx, t.a, t.b);
    const mapBA = buildPartialRoleMapping(doc, cur, idx, t.b, t.a);
    if (!mapAB && !mapBA) continue;

    const [beforeRev, beforeBend] = curFlow ?? flowViolTuple(doc, cur, mfEdges);
    const rawCands: Layout[] = [];
    const seenCands = new Set<string>();
    const pushCand = (candRaw: Layout | null): void => {
      if (!candRaw) return;
      const cand = alignSiblingTwins(doc, candRaw, false);
      if (
        !isTwinAligned(cand, t.a, t.b, tol) ||
        !preservesAlignedTwins(twins, cur, cand, tol) ||
        !validNonRegressingFlow(doc, cand, mfEdges, beforeRev, beforeBend)
      ) {
        return;
      }
      const [candOk] = twinRoleCounts(cand, t.a, t.b, da, db, tol);
      if (alignedBefore && candOk <= ok) return;
      const sig = `${cand.groups[t.a]?.x},${cand.groups[t.a]?.y},${cand.groups[t.a]?.width},${cand.groups[t.a]?.height}|${cand.groups[t.b]?.x},${cand.groups[t.b]?.y},${cand.groups[t.b]?.width},${cand.groups[t.b]?.height}|${da.map((n) => `${cand.nodes[n.id]?.x},${cand.nodes[n.id]?.y}`).join(';')}|${db.map((n) => `${cand.nodes[n.id]?.x},${cand.nodes[n.id]?.y}`).join(';')}`;
      if (seenCands.has(sig)) return;
      seenCands.add(sig);
      rawCands.push(cand);
    };

    const sibIds = directChildIds(idx, t.parent, cur);
    const gapX = Math.max(GROUP_PADDING * 2, minSiblingGap(cur, idx, sibIds, 'x'));
    const gapY = Math.max(GROUP_PADDING * 2, minSiblingGap(cur, idx, sibIds, 'y'));

    for (const { srcId, dstId, map } of [
      { srcId: t.a, dstId: t.b, map: mapAB },
      { srcId: t.b, dstId: t.a, map: mapBA },
    ]) {
      if (!map) continue;
      const rSrc = cur.groups[srcId];
      const rDst = cur.groups[dstId];
      if (!rSrc || !rDst) continue;

      if (alignedBefore) {
        pushCand(tryAxisOnlySnapTwin(doc, cur, idx, srcId, dstId, map));
        pushCand(tryPartialMirrorTwin(doc, cur, idx, srcId, dstId, map, rDst.x, rDst.y, true));
        pushCand(
          tryPartialMirrorTwin(doc, cur, idx, srcId, dstId, map, rDst.x, rDst.y, true, false, true),
        );
        const tight = tightContentSpan(cur, idx, srcId);
        if (tight && (tight[0] < rSrc.width - 1 || tight[1] < rSrc.height - 1)) {
          const isRow = isRowAligned(rDst, rSrc, tol);
          const twinGap = isRow
            ? Math.max(rDst.x - (rSrc.x + rSrc.width), rSrc.x - (rDst.x + rDst.width))
            : Math.max(rDst.y - (rSrc.y + rSrc.height), rSrc.y - (rDst.y + rDst.height));
          const [tx, ty] = isRow
            ? [rSrc.x, rSrc.y + tight[1] + Math.max(gapY, twinGap)]
            : [rSrc.x + tight[0] + Math.max(gapX, twinGap), rSrc.y];
          pushCand(tryPartialMirrorTwin(doc, cur, idx, srcId, dstId, map, tx, ty, true, true));
        }
      } else {
        const dstH = rSrc.height + headerDiff(idx, srcId, dstId, rSrc.width);
        for (const [tx, ty] of [
          [rSrc.x, rSrc.y - dstH - gapY],
          [rSrc.x, rSrc.y + rSrc.height + gapY],
          [rSrc.x + rSrc.width + gapX, rSrc.y],
          [rSrc.x - rSrc.width - gapX, rSrc.y],
        ] as const) {
          pushCand(tryPartialMirrorTwin(doc, cur, idx, srcId, dstId, map, tx, ty, true));
        }
      }
    }

    if (rawCands.length === 0) continue;

    let toRoute = rawCands;
    if (toRoute.length > 3) {
      estStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
      const ranked = toRoute
        .map((c) => {
          const [cOk] = twinRoleCounts(c, t.a, t.b, da, db, tol);
          const [rev, bend] = flowViolTuple(doc, c, mfEdges);
          const [bx0, by0, bx1, by1] = layoutBbox(c);
          const est = estimate(c, estStruct as ReturnType<typeof prepareStructure>);
          return {
            c,
            cOk,
            rev,
            bend,
            area: (bx1 - bx0) * (by1 - by0),
            estY1: est.estY1,
            estLen: est.estLen,
          };
        })
        .sort(
          (p, q) =>
            p.rev - q.rev ||
            p.bend - q.bend ||
            p.area - q.area ||
            p.estY1 - q.estY1 ||
            q.cOk - p.cOk ||
            p.estLen - q.estLen,
        );
      toRoute = ranked.slice(0, 3).map((x) => x.c);
    }

    if (!curMeasure) {
      curMeasure = railEvaluator(doc, cur);
      curFlow = [beforeRev, beforeBend];
    }

    let best: { layout: Layout; measure: RailMeasure; roles: number } | null = null;
    for (const cand of toRoute) {
      const [candOk] = twinRoleCounts(cand, t.a, t.b, da, db, tol);
      const m = railEvaluator(doc, cand);
      if (!passesUnequalRealGate(m, curMeasure, false, candOk > ok || !alignedBefore)) continue;
      if (
        isBetterRealMeasure(
          m,
          best?.measure ?? null,
          () =>
            candOk > (best?.roles ?? -1) ||
            (candOk === best?.roles && m.railLen < best.measure.railLen - 0.5),
        )
      ) {
        best = { layout: cand, measure: m, roles: candOk };
      }
    }

    if (best) {
      cur = best.layout;
      curMeasure = best.measure;
      curFlow = flowViolTuple(doc, cur, mfEdges);
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}

function adjustAncestors(
  trial: Layout,
  orig: Layout,
  idx: TwinTreeIndex,
  startParId: string | null,
  allowShrink: boolean,
): void {
  let curPar: string | null = startParId;
  while (curPar !== null) {
    const pr = trial.groups[curPar];
    const pm = idx.groupById.get(curPar);
    if (!pr || !pm) break;
    const childIds = allowShrink ? directChildIds(idx, curPar, trial) : directChildIds(idx, curPar);
    const bb = bboxOfIds(trial, idx, childIds);
    if (!bb) break;
    const hdrH = groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon));
    const sx = Math.max(0, pr.x + GROUP_PADDING - bb.minX);
    const sy = Math.max(0, pr.y + hdrH + GROUP_PADDING - bb.minY);
    if (sx > 0.5 || sy > 0.5) {
      for (const id of childIds) {
        if (sx > 0) shiftItemAxis(trial, idx, id, 'x', sx);
        if (sy > 0) shiftItemAxis(trial, idx, id, 'y', sy);
      }
      bb.maxR += sx;
      bb.maxB += sy;
    }
    const rawW = bb.maxR + GROUP_PADDING - pr.x;
    const rawH = bb.maxB + GROUP_PADDING - pr.y;
    const nextW = allowShrink ? rawW : Math.max(pr.width, rawW);
    const nextH = allowShrink ? rawH : Math.max(pr.height, rawH);
    const grew = nextW > pr.width + 0.5 || nextH > pr.height + 0.5;
    pr.width = nextW;
    pr.height = nextH;
    const grandPar = pm.parentId ?? null;
    if (grew) cascadePushSiblingCollisions(trial, orig, idx, grandPar, [curPar]);
    curPar = grandPar;
  }
  clampOriginToOrig(trial, orig);
}

const expandAncestorsAndPushOuter = (
  trial: Layout,
  orig: Layout,
  idx: TwinTreeIndex,
  startParId: string,
): void => adjustAncestors(trial, orig, idx, startParId, false);

const tightenAncestors = (
  trial: Layout,
  orig: Layout,
  idx: TwinTreeIndex,
  startParId: string | null,
): void => adjustAncestors(trial, orig, idx, startParId, true);

/**
 * General parent-expanding nested twin alignment + joint bidirectional mirror (Trial 15):
 * For every currently unaligned non-cyclic nested twin pair (`parId !== null`), generates
 * mirror-first (`B <- A` and `A <- B`) column/row (adjacent and non-adjacent) alignments,
 * shifts colliding siblings cleanly, expands ancestor containers + pushes outer siblings,
 * screens via `fastEstimator`, and commits via the REAL `railEvaluator` gate
 * (`str === 0 && flowViol <= before && cand.y1 < before.y1 && cand.railBends <= before.railBends && cand.railLen <= before.railLen`).
 */
export function alignNestedTwins(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
  fastSelect = false,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;
  const tpl = unequalTwinTemplateActive;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  const unalignedNested = twins.filter(
    (t) =>
      (tpl || t.parent !== null) &&
      t.a in layout.groups &&
      t.b in layout.groups &&
      !isTwinAligned(layout, t.a, t.b, tol),
  );
  if (unalignedNested.length === 0) return layout;

  const idx = buildTwinTreeIndex(doc);
  const mf = extractMainFlow(doc);
  const mfEdges = mf.blockEdges;
  const links = linksOf(doc);
  const estStruct = prepareStructure(buildEstEntryFromDoc(doc));

  let cur = layout;
  let curMeasure: RailMeasure | null = null;

  for (const t of unalignedNested) {
    const parId = t.parent;
    if ((!tpl && parId === null) || isTwinAligned(cur, t.a, t.b, tol)) continue;

    const [beforeRev, beforeBend] = flowViolTuple(doc, cur, mfEdges);
    const sibIds = directChildIds(idx, parId, cur);
    // Explicit `like` twins already share exact union-template geometry from `applyLikeTemplatesToBlocks`;
    // keep their internals untouched and translate rigidly during alignment + surrounding compaction.
    const bijAB = t.explicit ? null : buildRoleBijection(doc, cur, idx, t.a, t.b);
    const bijBA = bijAB ? buildRoleBijection(doc, cur, idx, t.b, t.a) : null;
    const mapAB =
      !t.explicit && tpl && !bijAB ? buildPartialRoleMapping(doc, cur, idx, t.a, t.b) : null;
    const mapBA =
      !t.explicit && tpl && !bijAB ? buildPartialRoleMapping(doc, cur, idx, t.b, t.a) : null;

    type PreCand = {
      layout: Layout;
      rev: number;
      bend: number;
      estY1: number;
      estLen: number;
      area: number;
    };
    const preCands: PreCand[] = [];

    for (const { anchor, mover, bij, mapAtoM, mapMtoA } of [
      { anchor: t.a, mover: t.b, bij: bijAB, mapAtoM: mapAB, mapMtoA: mapBA },
      { anchor: t.b, mover: t.a, bij: bijBA, mapAtoM: mapBA, mapMtoA: mapAB },
    ]) {
      const rAnc = cur.groups[anchor];
      const rMov = cur.groups[mover];
      if (!rAnc || !rMov) continue;
      const canSubAtoM =
        tpl &&
        !bij &&
        mapAtoM !== null &&
        mapAtoM.extraDstNodes.length === 0 &&
        mapAtoM.extraDstGroups.length === 0;
      const canSubMtoA =
        tpl &&
        !bij &&
        !canSubAtoM &&
        mapMtoA !== null &&
        mapMtoA.extraDstNodes.length === 0 &&
        mapMtoA.extraDstGroups.length === 0;

      // Under symmetrical larger-template anchoring (`canSubMtoA`), `anchor` adopts `mover`'s frame in place.
      let effAnc: Rect = rAnc;
      let effMovSpanX = bij || canSubAtoM ? rAnc.width : rMov.width;
      let effMovSpanY = bij || canSubAtoM ? rAnc.height : rMov.height;
      if (canSubMtoA) {
        effAnc = {
          x: rAnc.x,
          y: rAnc.y,
          width: rMov.width,
          height: rMov.height + headerDiff(idx, mover, anchor, rMov.width),
        };
        effMovSpanX = rMov.width;
        effMovSpanY = rMov.height;
      }

      for (const axis of ['x', 'y'] as const) {
        const perp: Axis = axis === 'x' ? 'y' : 'x';
        const effMovPerpSpan = perp === 'x' ? effMovSpanX : effMovSpanY;
        const gapPerp = Math.max(GROUP_PADDING * 2 + 8, minSiblingGap(cur, idx, sibIds, perp));
        const adjStartPerp = endOf(effAnc, perp) + gapPerp;
        const perpStarts: number[] = [adjStartPerp];
        if (tpl) {
          const adjBeforePerp = startOf(effAnc, perp) - effMovPerpSpan - gapPerp;
          if (parId === null || adjBeforePerp >= GROUP_PADDING) {
            perpStarts.push(adjBeforePerp);
          }
        }
        const origMovPerp = startOf(rMov, perp);
        if (
          Math.abs(origMovPerp - adjStartPerp) > tol &&
          (origMovPerp >= endOf(effAnc, perp) + GROUP_PADDING ||
            origMovPerp + effMovPerpSpan <= startOf(effAnc, perp) - GROUP_PADDING)
        ) {
          perpStarts.push(origMovPerp);
        }

        for (const tgtPerp of perpStarts) {
          const trial = cloneLayout(cur);
          const tgtX = axis === 'x' ? effAnc.x : tgtPerp;
          const tgtY = axis === 'x' ? tgtPerp : effAnc.y;
          if (bij) {
            if (!applyTwinMirror(cur, trial, idx, anchor, mover, bij, tgtX, tgtY)) continue;
          } else if (canSubAtoM && mapAtoM) {
            if (!applyTwinMirror(cur, trial, idx, anchor, mover, mapAtoM, tgtX, tgtY)) continue;
          } else if (canSubMtoA && mapMtoA) {
            shiftItemAxis(trial, idx, mover, 'x', tgtX - rMov.x);
            shiftItemAxis(trial, idx, mover, 'y', tgtY - rMov.y);
            if (!applyTwinMirror(cur, trial, idx, mover, anchor, mapMtoA, rAnc.x, rAnc.y)) continue;
          } else {
            shiftItemAxis(trial, idx, mover, 'x', tgtX - rMov.x);
            shiftItemAxis(trial, idx, mover, 'y', tgtY - rMov.y);
          }

          cascadePushAxis(
            trial,
            (id) => itemRect(cur, idx, id) as Rect,
            idx,
            sibIds,
            [anchor, mover],
            perp,
            gapPerp,
            parId === null ? 'bi-overlap' : 'pos-overlap',
          );
          if (tpl && canSubMtoA) {
            cascadePushAxis(
              trial,
              (id) => itemRect(cur, idx, id) as Rect,
              idx,
              sibIds,
              [anchor, mover],
              axis,
              Math.max(GROUP_PADDING * 2 + 8, minSiblingGap(cur, idx, sibIds, axis)),
              'bi-overlap',
            );
          }

          if (parId === null) clampOriginToOrig(trial, cur);
          else expandAncestorsAndPushOuter(trial, cur, idx, parId);
          const mounted = alignSiblingTwins(doc, applyBorderMounts(doc, trial), false);
          if (
            !isTwinAligned(mounted, t.a, t.b, tol) ||
            !preservesAlignedTwins(twins, cur, mounted, tol)
          ) {
            continue;
          }
          const flowOk = validNonRegressingFlow(doc, mounted, mfEdges, beforeRev, beforeBend);
          if (!flowOk) continue;

          const est = estimate(mounted, estStruct);
          const [bx0, by0, bx1, by1] = layoutBbox(mounted);
          preCands.push({
            layout: mounted,
            rev: flowOk[0],
            bend: flowOk[1],
            estY1: est.estY1,
            estLen: est.estLen,
            area: (bx1 - bx0) * (by1 - by0),
          });
        }
      }
    }

    if (preCands.length === 0) continue;
    preCands.sort(
      tpl
        ? (p, q) =>
            p.rev - q.rev ||
            p.bend - q.bend ||
            p.estY1 - q.estY1 ||
            p.area - q.area ||
            p.estLen - q.estLen
        : (p, q) =>
            p.rev - q.rev ||
            p.bend - q.bend ||
            p.area - q.area ||
            p.estY1 - q.estY1 ||
            p.estLen - q.estLen,
    );

    if (!curMeasure && !t.explicit) curMeasure = railEvaluator(doc, cur);
    const maxTry = fastSelect ? 1 : tpl || t.explicit ? Math.min(2, preCands.length) : 1;
    let bestLayout: Layout | null = null;
    let bestMeasure: RailMeasure | null = null;
    for (let ci = 0; ci < maxTry; ci++) {
      const pc = preCands[ci] as PreCand;
      const parAligned = twins.filter(
        (tw) => tw.parent === parId && isTwinAligned(pc.layout, tw.a, tw.b, tol),
      );
      const compactInfo =
        parAligned.length > 0
          ? buildCompactCandidatesForParent(
              doc,
              pc.layout,
              idx,
              twins,
              parId,
              parAligned,
              mf,
              links,
              () => estStruct,
              tol,
            )
          : null;
      const compactTop = compactInfo?.preCands[0];
      if (fastSelect) {
        const picked =
          compactTop && compactTop.estY1 <= pc.estY1 + 1e-9 ? compactTop.layout : pc.layout;
        const m = railEvaluator(doc, picked);
        if (
          t.explicit
            ? isBetterRealMeasure(m, bestMeasure, () => false)
            : m.y1 < (curMeasure as RailMeasure).y1 - 1e-9
        ) {
          bestLayout = picked;
          bestMeasure = m;
        }
      } else if (t.explicit) {
        const picked =
          compactTop && compactTop.estY1 <= pc.estY1 + 0.15 ? compactTop.layout : pc.layout;
        const m = railEvaluator(doc, picked);
        if (isBetterRealMeasure(m, bestMeasure, () => false)) {
          bestLayout = picked;
          bestMeasure = m;
        }
      } else {
        const tryBetter = (cand: Layout): boolean => {
          const m = railEvaluator(doc, cand);
          if (
            improvesRealMeasure(m, curMeasure as RailMeasure) &&
            (!bestMeasure || m.y1 < bestMeasure.y1 - 1e-9)
          ) {
            bestLayout = cand;
            bestMeasure = m;
            return true;
          }
          return false;
        };
        if (!compactTop || !tryBetter(compactTop.layout)) tryBetter(pc.layout);
      }
    }
    if (bestLayout && bestMeasure) {
      cur = bestLayout;
      curMeasure = bestMeasure;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}

function orderByFlowAndBary(
  ids: readonly string[],
  localFlow: ReadonlyArray<readonly [string, string]>,
  baryX: ReadonlyMap<string, number>,
  origCenterX: ReadonlyMap<string, number>,
): string[] {
  const idSet = new Set(ids);
  const adj = new Map<string, string[]>(ids.map((id) => [id, []]));
  const indeg = new Map<string, number>(ids.map((id) => [id, 0]));
  for (const [u, v] of localFlow) {
    if (!idSet.has(u) || !idSet.has(v) || u === v) continue;
    const list = adj.get(u);
    if (list && !list.includes(v)) {
      list.push(v);
      indeg.set(v, (indeg.get(v) ?? 0) + 1);
    }
  }
  const cmp = (a: string, b: string): number =>
    (baryX.get(a) ?? origCenterX.get(a) ?? 0) - (baryX.get(b) ?? origCenterX.get(b) ?? 0) ||
    (origCenterX.get(a) ?? 0) - (origCenterX.get(b) ?? 0);
  const avail = ids.filter((id) => (indeg.get(id) ?? 0) === 0).sort(cmp);
  const out: string[] = [];
  while (avail.length > 0) {
    const cur = avail.shift() as string;
    out.push(cur);
    for (const nxt of adj.get(cur) ?? []) {
      const d = (indeg.get(nxt) ?? 1) - 1;
      indeg.set(nxt, d);
      if (d === 0) {
        avail.push(nxt);
        avail.sort(cmp);
      }
    }
  }
  if (out.length < ids.length) {
    const placed = new Set(out);
    out.push(...ids.filter((id) => !placed.has(id)).sort(cmp));
  }
  return out;
}

type CompactCand = {
  layout: Layout;
  tier: number;
  area: number;
  rev: number;
  bend: number;
  estY1: number;
  estLen: number;
};

function buildCompactCandidatesForParent(
  doc: DavDocument,
  cur: Layout,
  idx: TwinTreeIndex,
  twins: readonly TwinPair[],
  parId: string | null,
  parTwins: readonly TwinPair[],
  mf: ReturnType<typeof extractMainFlow>,
  links: readonly Link[],
  getEstStruct: () => ReturnType<typeof prepareStructure>,
  tol: number,
): { curArea: number; preCands: CompactCand[] } | null {
  const mfEdges = mf.blockEdges;
  const scopePrefix = `${parId ?? ''}\0`;
  for (const k of mf.cyclicBlockEdges) {
    if (k.startsWith(scopePrefix)) return null;
  }

  const sibIds = directChildIds(idx, parId, cur);
  if (sibIds.length < 3) return null;

  const sibBb = bboxOfIds(cur, idx, sibIds);
  if (!sibBb) return null;
  let parentInnerArea = (sibBb.maxR - sibBb.minX) * (sibBb.maxB - sibBb.minY);
  let innerLeft = sibBb.minX;
  let innerTop = sibBb.minY;
  if (parId !== null) {
    const pr = cur.groups[parId];
    const pm = idx.groupById.get(parId);
    if (!pr || !pm) return null;
    const hdrH = groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon));
    innerLeft = pr.x + GROUP_PADDING;
    innerTop = pr.y + hdrH + GROUP_PADDING;
    parentInnerArea =
      Math.max(1, pr.width - GROUP_PADDING * 2) * Math.max(1, pr.height - hdrH - GROUP_PADDING * 2);
  }
  if (parentInnerArea <= 0 || sibBb.area / parentInnerArea >= 0.55) return null;

  const twinSet = new Set<string>();
  for (const t of parTwins) {
    if (cur.groups[t.a]) twinSet.add(t.a);
    if (cur.groups[t.b]) twinSet.add(t.b);
  }
  const twinBb = twinSet.size >= 2 ? bboxOfIds(cur, idx, [...twinSet]) : null;
  if (!twinBb) return null;
  const { minX: tMinX, maxR: tMaxX, maxB: tMaxY } = twinBb;

  const nonTwins = sibIds.filter((id) => !twinSet.has(id));
  const trailing = nonTwins.filter((id) => {
    const r = itemRect(cur, idx, id);
    return r !== undefined && r.y + r.height > tMaxY + tol;
  });
  if (trailing.length === 0) return null;
  const anchored = nonTwins.filter((id) => !trailing.includes(id));

  const t0 = parTwins[0] as TwinPair;
  const ra0 = cur.groups[t0.a] as Rect;
  const rb0 = cur.groups[t0.b] as Rect;
  const isRowTwin = isRowAligned(ra0, rb0, tol);
  const [tFirst, tSecond] = isRowTwin
    ? ra0.x <= rb0.x
      ? [ra0, rb0]
      : [rb0, ra0]
    : ra0.y <= rb0.y
      ? [ra0, rb0]
      : [rb0, ra0];

  const rawGapX = minSiblingGap(cur, idx, sibIds, 'x');
  const rawGapY = minSiblingGap(cur, idx, sibIds, 'y');
  const twinSep = isRowTwin
    ? Math.max(GROUP_PADDING * 2, tSecond.x - (tFirst.x + tFirst.width))
    : Math.max(GROUP_PADDING * 2, tSecond.y - (tFirst.y + tFirst.height));
  const gapY = Math.max(28, isRowTwin ? rawGapY : Math.max(rawGapY, twinSep));
  const gapX = Math.max(
    28,
    isRowTwin
      ? Math.min(rawGapX, twinSep)
      : Math.min(rawGapX, Math.max(GROUP_PADDING * 2, twinSep)),
  );

  const sibOfNode = new Map<string, string>();
  for (const id of sibIds) {
    if (idx.groupById.has(id)) {
      for (const nid of idx.subNodesMap.get(id) ?? []) sibOfNode.set(nid, id);
    } else {
      sibOfNode.set(id, id);
    }
  }
  const trailingSet = new Set(trailing);
  const origCenterX = new Map<string, number>();
  const baryX = new Map<string, number>();
  for (const id of trailing) {
    const r = itemRect(cur, idx, id) as Rect;
    origCenterX.set(id, r.x + r.width / 2);
    let sumX = 0;
    let cnt = 0;
    for (const [u, v] of links) {
      const su = sibOfNode.get(u);
      const sv = sibOfNode.get(v);
      if (su === id && sv !== id) {
        const rn = cur.nodes[v];
        if (rn && (!sv || !trailingSet.has(sv))) {
          sumX += rn.x + rn.width / 2;
          cnt++;
        }
      } else if (sv === id && su !== id) {
        const rn = cur.nodes[u];
        if (rn && (!su || !trailingSet.has(su))) {
          sumX += rn.x + rn.width / 2;
          cnt++;
        }
      }
    }
    baryX.set(id, cnt > 0 ? sumX / cnt : r.x + r.width / 2);
  }

  const localFlow: Array<readonly [string, string]> = [];
  const seenFlow = new Set<string>();
  const addFlowEdge = (u: string, v: string): void => {
    if (u === v || !trailingSet.has(u) || !trailingSet.has(v)) return;
    const k = `${u}\0${v}`;
    if (!seenFlow.has(k)) {
      seenFlow.add(k);
      localFlow.push([u, v]);
    }
  };
  const minFlowX = new Map<string, number>();
  for (const e of mfEdges) {
    if (e.scope !== parId) continue;
    if (trailingSet.has(e.fromBlock) && trailingSet.has(e.toBlock)) {
      addFlowEdge(e.fromBlock, e.toBlock);
    } else if (!trailingSet.has(e.fromBlock) && trailingSet.has(e.toBlock)) {
      const rf = itemRect(cur, idx, e.fromBlock);
      if (rf) {
        const prev = minFlowX.get(e.toBlock) ?? Number.NEGATIVE_INFINITY;
        minFlowX.set(e.toBlock, Math.max(prev, rf.x + rf.width));
      }
    }
  }
  for (const step of primaryStepsOf(doc)) {
    for (const e of step.animations) {
      if (e.direction === 'bidirectional' || e.from === e.to) continue;
      const su = sibOfNode.get(e.from);
      const sv = sibOfNode.get(e.to);
      if (su && sv && su !== sv && trailingSet.has(su) && trailingSet.has(sv)) {
        if (!seenFlow.has(`${sv}\0${su}`)) addFlowEdge(su, sv);
      }
    }
  }
  for (const [id, mx] of minFlowX) {
    const r = itemRect(cur, idx, id) as Rect;
    baryX.set(id, Math.max(baryX.get(id) ?? 0, mx + r.width / 2));
  }

  const rowSpanW = (ids: readonly string[], g: number): number =>
    ids.reduce((acc, id) => acc + (itemRect(cur, idx, id) as Rect).width, 0) +
    Math.max(0, ids.length - 1) * g;
  const twinSpanW = tMaxX - tMinX;

  let corridorItems: string[] = [];
  let underTwin: string[] = [];
  if (rowSpanW(trailing, gapX) <= twinSpanW + tol) {
    underTwin = orderByFlowAndBary(trailing, localFlow, baryX, origCenterX);
  } else {
    const leftOfTwin = trailing.filter(
      (id) =>
        (itemRect(cur, idx, id) as Rect).x + (itemRect(cur, idx, id) as Rect).width <= tMinX + tol,
    );
    const overlapTwin = trailing.filter((id) => !leftOfTwin.includes(id));
    if (
      leftOfTwin.length > 0 &&
      overlapTwin.length > 0 &&
      rowSpanW(overlapTwin, gapX) <= twinSpanW + tol
    ) {
      corridorItems = orderByFlowAndBary(leftOfTwin, localFlow, baryX, origCenterX);
      underTwin = orderByFlowAndBary(overlapTwin, localFlow, baryX, origCenterX);
    } else {
      const ordered = orderByFlowAndBary(trailing, localFlow, baryX, origCenterX);
      let accW = 0;
      let splitIdx = ordered.length;
      for (let i = ordered.length - 1; i >= 0; i--) {
        const w = (itemRect(cur, idx, ordered[i] as string) as Rect).width;
        const nextW = accW === 0 ? w : accW + gapX + w;
        if (nextW <= twinSpanW + tol) {
          accW = nextW;
          splitIdx = i;
        } else {
          break;
        }
      }
      corridorItems = ordered.slice(0, splitIdx);
      underTwin = ordered.slice(splitIdx);
    }
  }
  if (underTwin.length === 0 && corridorItems.length === 0) return null;

  const ceilYFor = (cx: number, cw: number): number => {
    let y = innerTop;
    for (const aid of anchored) {
      const ra = itemRect(cur, idx, aid);
      if (!ra) continue;
      if (cx < ra.x + ra.width + gapX * 0.5 && ra.x < cx + cw + gapX * 0.5) {
        y = Math.max(y, ra.y + ra.height + gapY);
      }
    }
    return y;
  };

  const underY = tMaxY + gapY;
  const underVariants: Array<{ tier: number; pos: Map<string, readonly [number, number]> }> = [];
  if (underTwin.length > 0) {
    const mAlign = new Map<string, readonly [number, number]>();
    if (isRowTwin && underTwin.length === 2) {
      const r0 = itemRect(cur, idx, underTwin[0] as string) as Rect;
      mAlign.set(underTwin[0] as string, [tFirst.x + tFirst.width - r0.width, underY]);
      mAlign.set(underTwin[1] as string, [tSecond.x, underY]);
    } else if (underTwin.length >= 2) {
      const lastId = underTwin[underTwin.length - 1] as string;
      const rLast = itemRect(cur, idx, lastId) as Rect;
      let x = tMinX;
      for (let i = 0; i < underTwin.length - 1; i++) {
        const id = underTwin[i] as string;
        const r = itemRect(cur, idx, id) as Rect;
        mAlign.set(id, [x, underY]);
        x += r.width + gapX;
      }
      mAlign.set(lastId, [Math.max(x, tMaxX - rLast.width), underY]);
    } else {
      const id = underTwin[0] as string;
      const r = itemRect(cur, idx, id) as Rect;
      mAlign.set(id, [tMinX + Math.round((twinSpanW - r.width) / 2), underY]);
    }
    underVariants.push({ tier: 0, pos: mAlign });

    const mPack = new Map<string, readonly [number, number]>();
    let x = tMinX;
    for (const id of underTwin) {
      const r = itemRect(cur, idx, id) as Rect;
      mPack.set(id, [x, underY]);
      x += r.width + gapX;
    }
    underVariants.push({ tier: 1, pos: mPack });
  } else {
    underVariants.push({ tier: 0, pos: new Map() });
  }

  const corridorVariants: Array<{ tier: number; pos: Map<string, readonly [number, number]> }> = [];
  if (corridorItems.length > 0) {
    const twinAlignY = isRowTwin ? innerTop : tSecond.y;
    const buildCorridor = (floorY: number): Map<string, readonly [number, number]> => {
      const pos = new Map<string, readonly [number, number]>();
      let rightEdge = tMinX - gapX;
      for (let i = corridorItems.length - 1; i >= 0; i--) {
        const id = corridorItems[i] as string;
        const r = itemRect(cur, idx, id) as Rect;
        const cx = Math.max(innerLeft, rightEdge - r.width);
        pos.set(id, [cx, Math.max(ceilYFor(cx, r.width), floorY)]);
        rightEdge = cx - gapX;
      }
      return pos;
    };
    corridorVariants.push(
      { tier: 0, pos: buildCorridor(twinAlignY) },
      { tier: 1, pos: buildCorridor(Number.NEGATIVE_INFINITY) },
    );
  } else {
    corridorVariants.push({ tier: 0, pos: new Map() });
  }

  const exemptions = wedgingBridgeExemptionsOf(doc);
  const [beforeRev, beforeBend] = flowViolTuple(doc, cur, mfEdges, DEFAULT_RULE_CONFIG, exemptions);
  const [cx0, cy0, cx1, cy1] = layoutBbox(cur);
  const curArea = (cx1 - cx0) * (cy1 - cy0);
  const estStruct = getEstStruct();

  const seenPos = new Set<string>();
  const preCands: CompactCand[] = [];

  for (const uv of underVariants) {
    for (const cv of corridorVariants) {
      const entries = [...uv.pos.entries(), ...cv.pos.entries()];
      const posKey = entries
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([k, [px, py]]) => `${k}:${Math.round(px)},${Math.round(py)}`)
        .join(';');
      if (seenPos.has(posKey)) continue;
      seenPos.add(posKey);

      const trial = cloneLayout(cur);
      for (const [id, [tx, ty]] of entries) {
        const r = itemRect(trial, idx, id);
        if (!r) continue;
        shiftItemAxis(trial, idx, id, 'x', tx - r.x);
        shiftItemAxis(trial, idx, id, 'y', ty - r.y);
      }

      tightenAncestors(trial, cur, idx, parId);
      const mounted = alignSiblingTwins(doc, applyBorderMounts(doc, trial), false);
      if (!preservesAlignedTwins(twins, cur, mounted, tol)) continue;
      const flowOk = validNonRegressingFlow(
        doc,
        mounted,
        mfEdges,
        beforeRev,
        beforeBend,
        exemptions,
      );
      if (!flowOk) continue;

      const [bx0, by0, bx1, by1] = layoutBbox(mounted);
      const area = (bx1 - bx0) * (by1 - by0);
      if (area >= curArea * 0.95) continue;
      const est = estimate(mounted, estStruct);
      preCands.push({
        layout: mounted,
        tier: uv.tier + cv.tier,
        area,
        rev: flowOk[0],
        bend: flowOk[1],
        estY1: est.estY1,
        estLen: est.estLen,
      });
    }
  }

  if (preCands.length === 0) return null;
  preCands.sort(
    (p, q) =>
      p.rev - q.rev ||
      p.bend - q.bend ||
      p.tier - q.tier ||
      p.estY1 - q.estY1 ||
      p.area - q.area ||
      p.estLen - q.estLen,
  );
  return { curArea, preCands };
}

/**
 * General post-twin-alignment vacated-space backfill and sibling compaction (Trial 18):
 * For every non-cyclic container holding aligned sibling twins whose child-area fill ratio is
 * `< 0.55`, packs trailing/overhang non-twin siblings into the under-twin horizontal row and
 * vacated side corridor (preserving local mainFlow `u.x < v.x`), tightens parent/ancestor frames,
 * pre-filters `<= 2` candidates via `fastEstimator`, and commits strictly via real `railEvaluator`
 * (`str === 0 && flow <= before && X <= && sX <= && RB <= && RL <= +0.5 && (area < 0.95*cur || Y1 <)`).
 */
export function compactTwinSurroundings(
  doc: DavDocument,
  layout: Layout,
  railEvaluator?: RailEvaluator,
): Layout {
  if (!railEvaluator || doc.groups.length < 2) return layout;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  if (twins.length === 0) return layout;

  const alignedByParent = new Map<string | null, TwinPair[]>();
  for (const t of twins) {
    if (isTwinAligned(layout, t.a, t.b, tol)) {
      addToMapList(alignedByParent, t.parent, t);
    }
  }
  if (alignedByParent.size === 0) return layout;

  const idx = buildTwinTreeIndex(doc);
  const mf = extractMainFlow(doc);
  const links = linksOf(doc);

  let cur = layout;
  let curMeasure: RailMeasure | null = null;
  let estStruct: ReturnType<typeof prepareStructure> | null = null;
  const getEstStruct = (): ReturnType<typeof prepareStructure> => {
    estStruct ??= prepareStructure(buildEstEntryFromDoc(doc));
    return estStruct;
  };

  for (const [parId, parTwins] of alignedByParent.entries()) {
    const built = buildCompactCandidatesForParent(
      doc,
      cur,
      idx,
      twins,
      parId,
      parTwins,
      mf,
      links,
      getEstStruct,
      tol,
    );
    if (!built) continue;
    const { curArea, preCands } = built;

    if (!curMeasure) curMeasure = railEvaluator(doc, cur);
    let best: { layout: Layout; measure: RailMeasure; area: number } | null = null;
    const maxRouteCands = Math.min(2, preCands.length);
    for (let i = 0; i < maxRouteCands; i++) {
      const pc = preCands[i] as CompactCand;
      const m = railEvaluator(doc, pc.layout);
      const passes =
        m.crossings <= curMeasure.crossings &&
        m.sharedCrossings <= curMeasure.sharedCrossings &&
        m.railBends <= curMeasure.railBends &&
        m.railLen <= curMeasure.railLen + 0.5 &&
        pc.area < curArea * 0.95;
      if (!passes) continue;
      if (isBetterRealMeasure(m, best?.measure ?? null, () => pc.area < (best?.area ?? 0) - 1)) {
        best = { layout: pc.layout, measure: m, area: pc.area };
      }
      if (best && pc.tier === 0) break;
    }

    if (best) {
      cur = best.layout;
      curMeasure = best.measure;
    }
  }

  if (curMeasure) curMeasure.pin?.();
  return cur;
}

/**
 * Upstream unequal-twin block template mirroring (Trial 22, active only inside `runWithUnequalTwinTemplate`):
 * For any sibling unequal subset twin `(src, dst)` under `parentId` (`|src| > |dst| >= 2`,
 * `loopRoom === 0`, 100% of `dst`'s non-mount nodes & subgroups covered by `buildPartialRoleMapping`),
 * rebuilds `dst`'s `Block` from `src`'s template geometry so placement, reshape mirroring, and
 * alignment preserve full 2D structural parity across 1-node deletions.
 */
export function mirrorUnequalTwinBlocks(
  doc: DavDocument,
  blocks: Block[],
  parentId: string | null,
  computeFlip: typeof computeFlipMetadata,
): Array<readonly [string, string]> {
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG).filter((t) => t.parent === parentId);
  if (twins.length === 0) return [];
  const idx = buildTwinTreeIndex(doc);
  const byId = new Map<string, number>();
  for (let i = 0; i < blocks.length; i++) byId.set((blocks[i] as Block).id, i);

  const mirrored: Array<readonly [string, string]> = [];
  for (const t of twins) {
    if (t.explicit) continue;
    const da = idx.descNonMountNodes.get(t.a) ?? [];
    const db = idx.descNonMountNodes.get(t.b) ?? [];
    if (da.length === db.length || Math.min(da.length, db.length) < 2) continue;
    const srcId = da.length > db.length ? t.a : t.b;
    const dstId = da.length > db.length ? t.b : t.a;
    const srcIdx = byId.get(srcId);
    const dstIdx = byId.get(dstId);
    if (srcIdx === undefined || dstIdx === undefined) continue;
    const srcB = blocks[srcIdx] as Block;
    const dstB = blocks[dstIdx] as Block;
    if (srcB.loopRoom !== 0 || dstB.loopRoom !== 0) continue;
    const srcMeta = idx.groupById.get(srcId);
    const dstMeta = idx.groupById.get(dstId);
    if (!srcMeta || !dstMeta) continue;

    // Synthesize a local 2-block layout (`offX = srcB.width + GROUP_PADDING`) for partial role mapping.
    const offX = srcB.width + GROUP_PADDING;
    const synthGroups: Record<string, Rect> = {};
    const synthNodes: Record<string, Rect> = {};
    for (const [gid, r] of srcB.groups) synthGroups[gid] = { ...r };
    for (const [nid, r] of srcB.nodes) synthNodes[nid] = { ...r };
    for (const [gid, r] of dstB.groups) synthGroups[gid] = { ...r, x: r.x + offX };
    for (const [nid, r] of dstB.nodes) synthNodes[nid] = { ...r, x: r.x + offX };

    const map = buildPartialRoleMapping(
      doc,
      { nodes: synthNodes, groups: synthGroups },
      idx,
      srcId,
      dstId,
    );
    if (!map || map.extraDstNodes.length > 0 || map.extraDstGroups.length > 0) continue;

    const minDstW = zoneMinWidth(dstMeta.label, Boolean(dstMeta.icon));
    const width = Math.max(srcB.width, minDstW);
    const padDx = Math.round((width - srcB.width) / 2);
    const hdrDiff = headerDiff(idx, srcId, dstId, width, srcB.width);
    const height = srcB.height + hdrDiff;
    const head = srcB.head + hdrDiff;

    const copyShiftedPairs = (
      pairs: ReadonlyArray<readonly [string, string]>,
      src: ReadonlyMap<string, Rect>,
      dst: Map<string, Rect>,
    ): boolean => {
      for (const [sId, dId] of pairs) {
        const rs = src.get(sId);
        if (!rs) return false;
        dst.set(dId, { x: rs.x + padDx, y: rs.y + hdrDiff, width: rs.width, height: rs.height });
      }
      return true;
    };
    const groupsMap = new Map<string, Rect>([[dstId, { x: 0, y: 0, width, height }]]);
    const nodesMap = new Map<string, Rect>();
    if (!copyShiftedPairs(map.groupPairs, srcB.groups, groupsMap)) continue;
    if (!copyShiftedPairs(map.nodePairs, srcB.nodes, nodesMap)) continue;

    // Preserve any border-mount nodes inside `dstB` clamped to the mirrored frame (re-snapped by `applyBorderMounts`).
    for (const [nid, orig] of dstB.nodes) {
      if (nodesMap.has(nid)) continue;
      nodesMap.set(nid, {
        x: Math.min(Math.max(0, width - orig.width), Math.max(0, orig.x)),
        y: Math.min(Math.max(0, height - orig.height), Math.max(0, orig.y)),
        width: orig.width,
        height: orig.height,
      });
    }

    const detachEntries = (
      ids: Iterable<string>,
      meta: ReadonlyMap<string, { parentId?: string }>,
      skipId?: string,
    ): Array<{ id: string; parentId?: string }> => {
      const out: Array<{ id: string; parentId?: string }> = [];
      for (const id of ids) {
        if (id === skipId) continue;
        const par = meta.get(id)?.parentId;
        out.push(par === undefined || par === dstId ? { id } : { id, parentId: par });
      }
      return out;
    };
    const { groupsFlipped, reflectConst } = computeFlip(
      dstId,
      detachEntries(nodesMap.keys(), idx.nodeById),
      detachEntries(groupsMap.keys(), idx.groupById, dstId),
      0,
      nodesMap,
      groupsMap,
    );

    blocks[dstIdx] = {
      id: dstId,
      width,
      height,
      head,
      contentHeight: srcB.contentHeight,
      loopRoom: 0,
      nodeLoopRoom: dstB.nodeLoopRoom,
      flippable: srcB.flippable,
      nodes: nodesMap,
      groups: groupsMap,
      groupsFlipped,
      reflectConst,
      ...(srcB.recursive ? { recursive: true } : {}),
    };
    mirrored.push([srcId, dstId]);
  }
  return mirrored;
}

/**
 * Returns true if `layout` contains an unequal subset twin pair (`|A| != |B|`, `min >= 2`,
 * 100% subset coverage with Jaccard `>= 0.75`) that is currently unaligned, missing shared role
 * alignment (`ok < tot`), or has divergent matched child-subgroup dimensions.
 */
export function hasUnresolvedUnequalSubsetTwin(doc: DavDocument, layout: Layout): boolean {
  if (doc.groups.length < 2) return false;
  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  if (twins.length === 0) return false;
  const idx = buildTwinTreeIndex(doc);

  for (const t of twins) {
    if (t.explicit) continue;
    if (!(t.a in layout.groups) || !(t.b in layout.groups)) continue;
    const da = idx.descNonMountNodes.get(t.a) ?? [];
    const db = idx.descNonMountNodes.get(t.b) ?? [];
    if (da.length === db.length || Math.min(da.length, db.length) < 2) continue;
    const srcId = da.length > db.length ? t.a : t.b;
    const dstId = da.length > db.length ? t.b : t.a;
    const map = buildPartialRoleMapping(doc, layout, idx, srcId, dstId);
    if (!map || map.extraDstNodes.length > 0 || map.extraDstGroups.length > 0) continue;

    if (!isTwinAligned(layout, t.a, t.b, tol)) return true;
    const [ok, tot] = twinRoleCounts(layout, t.a, t.b, da, db, tol);
    if (ok < tot) return true;
    for (const [sG, dG] of map.groupPairs) {
      const rs = layout.groups[sG];
      const rd = layout.groups[dG];
      if (!rs || !rd) continue;
      if (Math.abs(rs.width - rd.width) > tol || Math.abs(rs.height - rd.height) > tol) {
        return true;
      }
    }
  }
  return false;
}

/** Canonical deterministic geometry key covering every group and node rect read by `routeEdges`. */
export function layoutGeoKey(layout: Layout): string {
  const parts: string[] = [];
  for (const [tag, rec] of [
    ['G', layout.groups],
    ['N', layout.nodes],
  ] as const) {
    const keys = Object.keys(rec).sort();
    parts.push(`${tag}${keys.length}`);
    for (const id of keys) {
      const r = rec[id] as Rect;
      parts.push(`${id}\x1f${r.x},${r.y},${r.width},${r.height}`);
    }
  }
  return parts.join('\x1e');
}

/**
 * Lightweight deterministic `RailEvaluator` adapter backed by `fastEstimator` (`0` real
 * `routeEdges` calls), memoized by canonical layout geometry key for the given document.
 */
export function createFastRailEvaluator(doc: DavDocument): RailEvaluator {
  const estStruct = prepareStructure(buildEstEntryFromDoc(doc));
  const memo = new Map<string, RailMeasure>();
  return (_d, layout) => {
    const key = layoutGeoKey(layout);
    const hit = memo.get(key);
    if (hit) return hit;
    const est = estimate(layout, estStruct);
    const m: RailMeasure = {
      crossings: est.estCross,
      sharedCrossings: 0,
      railBends: est.estBends,
      railLen: est.estLen,
      railLeft: 0,
      y1: est.estY1,
    };
    memo.set(key, m);
    return m;
  };
}

/**
 * Unified real-router commit gate for unresolved unequal-subset-twin candidates (Trial 23):
 * deduplicates candidates against `base`, filters by structure, flow non-regression, twin/role
 * non-regression, and fastEstimator promise when no twin/role gain exists, ranks by
 * `(aligned DESC, roles DESC, estY1 ASC, estLen ASC)`, and real-routes at most `2` candidates
 * via `railEvaluator` with CP8's exact real-router acceptance rules.
 */
export function selectBestUnequalTwinCandidate(
  doc: DavDocument,
  base: Layout,
  candidates: readonly Layout[],
  railEvaluator: RailEvaluator,
  fastEvaluator: RailEvaluator,
): Layout {
  const baseKey = layoutGeoKey(base);
  const mfEdges = extractMainFlow(doc).blockEdges;
  const [cRev, cBend] = flowViolTuple(doc, base, mfEdges);

  const tol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
  const idx = buildTwinTreeIndex(doc);
  const scoreTwins = (L: Layout): readonly [number, number] => {
    let aligned = 0;
    let rolesOk = 0;
    for (const t of twins) {
      if (!(t.a in L.groups) || !(t.b in L.groups)) continue;
      if (isTwinAligned(L, t.a, t.b, tol)) aligned++;
      const [ok] = twinRoleCounts(
        L,
        t.a,
        t.b,
        idx.descNonMountNodes.get(t.a) ?? [],
        idx.descNonMountNodes.get(t.b) ?? [],
        tol,
      );
      rolesOk += ok;
    }
    return [aligned, rolesOk];
  };
  const [cAligned, cRoles] = scoreTwins(base);
  const bEst = fastEvaluator(doc, base);

  const seen = new Set<string>([baseKey]);
  type RankedCand = {
    layout: Layout;
    aligned: number;
    roles: number;
    estY1: number;
    estLen: number;
  };
  const ranked: RankedCand[] = [];

  for (const cand of candidates) {
    const key = layoutGeoKey(cand);
    if (seen.has(key)) continue;
    seen.add(key);
    if (!validNonRegressingFlow(doc, cand, mfEdges, cRev, cBend)) continue;
    const [tAligned, tRoles] = scoreTwins(cand);
    if (tAligned < cAligned || tRoles < cRoles) continue;
    const alignedGain = tAligned > cAligned;
    const roleGain = tRoles > cRoles;
    const tEst = fastEvaluator(doc, cand);
    if (
      !alignedGain &&
      !roleGain &&
      (tEst.y1 >= bEst.y1 - 1e-4 ||
        tEst.railBends > bEst.railBends ||
        tEst.railLen > bEst.railLen + 0.5)
    ) {
      continue;
    }
    ranked.push({
      layout: cand,
      aligned: tAligned,
      roles: tRoles,
      estY1: tEst.y1,
      estLen: tEst.railLen,
    });
  }

  if (ranked.length === 0) return base;
  ranked.sort(
    (p, q) =>
      q.aligned - p.aligned || q.roles - p.roles || p.estY1 - q.estY1 || p.estLen - q.estLen,
  );

  const cm = railEvaluator(doc, base);
  const limit = Math.min(2, ranked.length);
  for (let i = 0; i < limit; i++) {
    const rc = ranked[i] as RankedCand;
    const alignedGain = rc.aligned > cAligned;
    const tm = railEvaluator(doc, rc.layout);
    if (passesUnequalRealGate(tm, cm, alignedGain, alignedGain || rc.roles > cRoles)) {
      tm.pin?.();
      return rc.layout;
    }
  }

  cm.pin?.();
  return base;
}
