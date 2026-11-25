import type { DavDocument, DavGroup, DavNode } from '../model/types';
import { primaryStepsOf } from './flow';
import { bboxSize, isOneWaySerialPair } from './layoutGeom';
import {
  bottomOf,
  type Layout,
  overlapsGap,
  type Rect,
  rectRecord,
  rightOf,
  STATION_CENTER,
} from './metrics';

/** Principled constants for the locked Stage 1b Pareto No-Regression Selection Rule. */
export interface RuleConfig {
  margin: number;
  minAspect: number;
  maxAspect: number;
  twinJaccardMin: number;
  twinAlignTolPx: number;
  blockSepTolPx: number;
  requireRailLeftNoWorse: boolean;
  maxBendsIncrease: number;
  maxRailLenRatio: number;
}

export const DEFAULT_RULE_CONFIG: RuleConfig = {
  margin: 0.2,
  minAspect: 1.0,
  maxAspect: 4.0,
  twinJaccardMin: 0.5,
  twinAlignTolPx: 8.0,
  blockSepTolPx: 4.0,
  requireRailLeftNoWorse: false,
  maxBendsIncrease: 0,
  maxRailLenRatio: 1.0,
};

/** Primary drawn-picture yardstick `Y1 = ln(crossings + 1) + ln(railBends + 1)`. Lower is better. */
export function yardstickY1(crossings: number, railBends: number): number {
  return Math.log(Math.trunc(crossings) + 1) + Math.log(Math.trunc(railBends) + 1);
}

export function cmpStr(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function roundTo(v: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

export function addToMapSet<K, V>(map: Map<K, Set<V>>, key: K, val: V): void {
  let s = map.get(key);
  if (!s) {
    s = new Set();
    map.set(key, s);
  }
  s.add(val);
}

export function addToMapList<K, V>(map: Map<K, V[]>, key: K, val: V): void {
  const list = map.get(key);
  if (list) list.push(val);
  else map.set(key, [val]);
}

export function cloneLayout(layout: Layout): Layout {
  const copy = (src: Record<string, Rect>): Record<string, Rect> => {
    const out = rectRecord();
    for (const k in src) {
      const r = src[k];
      if (r) out[k] = { x: r.x, y: r.y, width: r.width, height: r.height };
    }
    return out;
  };
  return { nodes: copy(layout.nodes), groups: copy(layout.groups) };
}

function findLcaBlocks(
  cu: readonly string[],
  cv: readonly string[],
): readonly [string | null, string | undefined, string | undefined] {
  let lca: string | null = null;
  const len = Math.min(cu.length, cv.length);
  for (let i = 0; i < len; i++) {
    if (cu[i] === cv[i]) lca = cu[i] ?? null;
    else return [lca, cu[i], cv[i]];
  }
  return [lca, undefined, undefined];
}

const rectOverlapsEps = (a: Rect, b: Rect, eps = 1.0): boolean => overlapsGap(a, b, -eps);

const rectContainsEps = (outer: Rect, inner: Rect, eps = 1.5): boolean =>
  outer.x - eps <= inner.x &&
  outer.y - eps <= inner.y &&
  rightOf(inner) <= rightOf(outer) + eps &&
  bottomOf(inner) <= bottomOf(outer) + eps;

function isFiniteRect(r: Rect | undefined): r is Rect {
  return (
    r !== undefined &&
    Number.isFinite(r.x) &&
    Number.isFinite(r.y) &&
    Number.isFinite(r.width) &&
    Number.isFinite(r.height)
  );
}

/** Verifies hard structural invariants (completeness, no overlap, containment, border mounts). */
export function checkStructure(doc: DavDocument, layout: Layout): string[] {
  const errs: string[] = [];
  const { nodes, groups } = layout;
  const checkRects = (
    items: ReadonlyArray<{ id: string }>,
    rec: Record<string, Rect>,
    k: string,
  ) => {
    for (const it of items) {
      const r = rec[it.id];
      if (!isFiniteRect(r)) errs.push(`missing_or_nonfinite_${k}:${it.id}`);
      else if (r.width <= 0 || r.height <= 0) errs.push(`nonpositive_${k}:${it.id}`);
    }
  };
  checkRects(doc.nodes, nodes, 'node');
  checkRects(doc.groups, groups, 'group');
  if (errs.length > 0) return errs;

  const gmap = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const ancs = (gid: string | undefined): Set<string> => {
    const s = new Set<string>();
    for (let cur = gid; cur !== undefined; cur = gmap.get(cur)?.parentId) s.add(cur);
    return s;
  };

  const nlist = doc.nodes;
  for (let i = 0; i < nlist.length; i++) {
    const ni = nlist[i] as DavNode;
    const ri = nodes[ni.id] as Rect;
    for (let j = i + 1; j < nlist.length; j++) {
      const nj = nlist[j] as DavNode;
      if (rectOverlapsEps(ri, nodes[nj.id] as Rect)) errs.push(`node_overlap:${ni.id},${nj.id}`);
    }
  }

  const glist = doc.groups;
  for (const g of glist) {
    if (g.parentId !== undefined) {
      const pr = groups[g.parentId];
      if (pr && !rectContainsEps(pr, groups[g.id] as Rect)) {
        errs.push(`group_outside_parent:${g.id}>${g.parentId}`);
      }
    }
  }

  const gAncs = new Map<string, Set<string>>(glist.map((g) => [g.id, ancs(g.parentId)]));
  for (let i = 0; i < glist.length; i++) {
    const gi = glist[i] as DavGroup;
    const ri = groups[gi.id] as Rect;
    const ancI = gAncs.get(gi.id);
    for (let j = i + 1; j < glist.length; j++) {
      const gj = glist[j] as DavGroup;
      if (
        !ancI?.has(gj.id) &&
        !gAncs.get(gj.id)?.has(gi.id) &&
        rectOverlapsEps(ri, groups[gj.id] as Rect)
      ) {
        errs.push(`group_overlap:${gi.id},${gj.id}`);
      }
    }
  }

  const borderTol = 3.0;
  for (const n of nlist) {
    const nr = nodes[n.id] as Rect;
    const nAncs = ancs(n.parentId);
    if (n.parentId !== undefined) {
      const pr = groups[n.parentId];
      if (pr) {
        if (n.mount === 'border') {
          const cx = nr.x + nr.width / 2;
          const cy = nr.y + STATION_CENTER;
          const onLr =
            (Math.abs(cx - pr.x) <= borderTol || Math.abs(cx - (pr.x + pr.width)) <= borderTol) &&
            pr.y - borderTol <= cy &&
            cy <= pr.y + pr.height + borderTol;
          const onTb =
            (Math.abs(cy - pr.y) <= borderTol || Math.abs(cy - (pr.y + pr.height)) <= borderTol) &&
            pr.x - borderTol <= cx &&
            cx <= pr.x + pr.width + borderTol;
          if (!onLr && !onTb) errs.push(`mount_off_border:${n.id}@${n.parentId}`);
        } else if (!rectContainsEps(pr, nr)) {
          errs.push(`node_outside_parent:${n.id}>${n.parentId}`);
        }
      }
    }
    for (const g of glist) {
      if (!nAncs.has(g.id) && rectOverlapsEps(groups[g.id] as Rect, nr)) {
        errs.push(`node_hits_foreign_group:${n.id},${g.id}`);
      }
    }
  }

  return errs;
}

/** Returns `[x0, y0, width, height]` enclosing all node and group rectangles. */
export function layoutBbox(layout: Layout): readonly [number, number, number, number] {
  const b = bboxSize(layout);
  return [b.x, b.y, b.width, b.height];
}

/** Whole-diagram aspect ratio `W / H`. */
export function layoutAspect(layout: Layout): number {
  const [, , w, h] = layoutBbox(layout);
  return h <= 0 ? Number.POSITIVE_INFINITY : w / h;
}

/** Ratio distance outside `[minAspect, maxAspect]` (`1.0` when inside). */
export function aspectDistance(ar: number, cfg: RuleConfig = DEFAULT_RULE_CONFIG): number {
  if (ar > cfg.maxAspect) return ar / cfg.maxAspect;
  if (ar < cfg.minAspect) return ar > 0 ? cfg.minAspect / ar : Number.POSITIVE_INFINITY;
  return 1.0;
}

export function checkShape(
  layout: Layout,
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
): readonly [boolean, number] {
  const ar = layoutAspect(layout);
  return [ar >= cfg.minAspect && ar <= cfg.maxAspect, ar];
}

export interface TwinPair {
  a: string;
  b: string;
  parent: string | null;
  jaccard: number;
  nodesA: number;
  nodesB: number;
  explicit?: boolean;
}

interface AggLink {
  from: string;
  to: string;
  animate: boolean;
  solid: boolean;
}

function aggregateDirectedLinks(doc: DavDocument): AggLink[] {
  const byDir = new Map<string, AggLink>();
  const add = (from: string, to: string, animate: boolean, solid: boolean) => {
    const k = `${from}\0${to}`;
    const cur = byDir.get(k);
    if (!cur) byDir.set(k, { from, to, animate, solid });
    else {
      if (animate) cur.animate = true;
      cur.solid = cur.solid || solid;
    }
  };
  for (const st of doc.steps) {
    for (const a of st.animations) add(a.from, a.to, true, a.style === 'solid');
    for (const s of st.statics) add(s.from, s.to, false, s.style === 'solid');
  }
  return [...byDir.values()];
}

export function iconHistogram(nodes: readonly DavNode[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const n of nodes) {
    const ic = n.icon.toLowerCase();
    counts.set(ic, (counts.get(ic) ?? 0) + 1);
  }
  return counts;
}

const defaultTwinCache = new WeakMap<DavDocument, TwinPair[]>();
const mainFlowCache = new WeakMap<DavDocument, MainFlowResult>();

/** Pure `.dav` structural sibling twin detector (excludes one-way serial pipeline stages). */
export function detectSiblingTwins(
  doc: DavDocument,
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
): TwinPair[] {
  if (cfg === DEFAULT_RULE_CONFIG) {
    const hit = defaultTwinCache.get(doc);
    if (hit !== undefined) return hit;
  }
  const gmap = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const descNodes = new Map<string, DavNode[]>();
  for (const n of doc.nodes) {
    for (let p = n.parentId; p !== undefined; p = gmap.get(p)?.parentId) {
      addToMapList(descNodes, p, n);
    }
  }

  const links = aggregateDirectedLinks(doc);
  const byParent = new Map<string | null, DavGroup[]>();
  for (const g of doc.groups) addToMapList(byParent, g.parentId ?? null, g);

  const out: TwinPair[] = [];
  for (const [parent, sibs] of byParent.entries()) {
    for (let i = 0; i < sibs.length; i++) {
      const ga = sibs[i] as DavGroup;
      const na = descNodes.get(ga.id) ?? [];
      if (na.length < 2) continue;
      for (let j = i + 1; j < sibs.length; j++) {
        const gb = sibs[j] as DavGroup;
        const nb = descNodes.get(gb.id) ?? [];
        if (nb.length < 2) continue;

        const ca = iconHistogram(na);
        const cb = iconHistogram(nb);
        let inter = 0;
        let union = 0;
        for (const k of new Set<string>([...ca.keys(), ...cb.keys()])) {
          const va = ca.get(k) ?? 0;
          const vb = cb.get(k) ?? 0;
          inter += Math.min(va, vb);
          union += Math.max(va, vb);
        }
        if (union === 0) continue;
        const jac = inter / union;
        if (jac < cfg.twinJaccardMin) continue;

        const sa = new Set(na.map((n) => n.id));
        const sb = new Set(nb.map((n) => n.id));
        const abSolid = links.some((l) => sa.has(l.from) && sb.has(l.to) && l.animate && l.solid);
        const baSolid = links.some((l) => sb.has(l.from) && sa.has(l.to) && l.animate && l.solid);
        const anyStatic = links.some(
          (l) =>
            !l.animate && ((sa.has(l.from) && sb.has(l.to)) || (sb.has(l.from) && sa.has(l.to))),
        );
        const isOneWaySerial = (fwd: boolean, rev: boolean, src: Set<string>, dst: Set<string>) =>
          fwd &&
          !rev &&
          !anyStatic &&
          !links.some((l) => dst.has(l.to) && !dst.has(l.from) && !src.has(l.from) && l.animate);
        if (isOneWaySerial(abSolid, baSolid, sa, sb) || isOneWaySerial(baSolid, abSolid, sb, sa)) {
          continue;
        }
        out.push({
          a: ga.id,
          b: gb.id,
          parent,
          jaccard: roundTo(jac, 4),
          nodesA: na.length,
          nodesB: nb.length,
        });
      }
    }
  }

  // Merge explicit `group ... [like: <target>]` parallel sibling pairs (regardless of node count or Jaccard)
  if (doc.groups.some((g) => g.like !== undefined)) {
    const isAnc = (anc: string, desc: string): boolean => {
      for (let p = gmap.get(desc)?.parentId; p !== undefined; p = gmap.get(p)?.parentId) {
        if (p === anc) return true;
      }
      return false;
    };
    const uf = new Map<string, string>();
    const find = (x: string): string => {
      let r = x;
      while (uf.get(r) !== undefined && uf.get(r) !== r) r = uf.get(r) as string;
      return r;
    };
    for (const g of doc.groups) {
      const target = g.like;
      if (
        target === undefined ||
        !gmap.has(target) ||
        target === g.id ||
        isAnc(g.id, target) ||
        isAnc(target, g.id)
      ) {
        continue;
      }
      if (!uf.has(g.id)) uf.set(g.id, g.id);
      if (!uf.has(target)) uf.set(target, target);
      const ra = find(g.id);
      const rb = find(target);
      if (ra !== rb) uf.set(rb, ra);
    }
    const byComp = new Map<string, string[]>();
    for (const id of uf.keys()) addToMapList(byComp, find(id), id);
    const outByPair = new Map<string, TwinPair>(
      out.map((t) => [t.a < t.b ? `${t.a}\0${t.b}` : `${t.b}\0${t.a}`, t]),
    );
    for (const members of byComp.values()) {
      if (members.length < 2) continue;
      for (let i = 0; i < members.length; i++) {
        for (let j = i + 1; j < members.length; j++) {
          const idA = members[i] as string;
          const idB = members[j] as string;
          const ga = gmap.get(idA);
          const gb = gmap.get(idB);
          if (!ga || !gb || (ga.parentId ?? null) !== (gb.parentId ?? null)) continue;
          const na = descNodes.get(idA) ?? [];
          const nb = descNodes.get(idB) ?? [];
          if (isOneWaySerialPair(doc, idA, idB)) {
            continue;
          }
          const pk = idA < idB ? `${idA}\0${idB}` : `${idB}\0${idA}`;
          const existing = outByPair.get(pk);
          if (existing) {
            existing.explicit = true;
          } else {
            const pair: TwinPair = {
              a: idA,
              b: idB,
              parent: ga.parentId ?? null,
              jaccard: 1,
              nodesA: na.length,
              nodesB: nb.length,
              explicit: true,
            };
            out.push(pair);
            outByPair.set(pk, pair);
          }
        }
      }
    }
  }

  if (cfg === DEFAULT_RULE_CONFIG) defaultTwinCache.set(doc, out);
  return out;
}

export function isTwinAligned(
  layout: Layout,
  groupA: string,
  groupB: string,
  tolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): boolean {
  const ra = layout.groups[groupA];
  const rb = layout.groups[groupB];
  if (!ra || !rb) return false;
  return (
    (Math.abs(ra.x - rb.x) <= tolPx && Math.abs(ra.x + ra.width - (rb.x + rb.width)) <= tolPx) ||
    (Math.abs(ra.y - rb.y) <= tolPx && Math.abs(ra.y + ra.height - (rb.y + rb.height)) <= tolPx)
  );
}

export function countAlignedTwins(
  layout: Layout,
  twins: readonly TwinPair[],
  tolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): number {
  let count = 0;
  for (const t of twins) {
    if (isTwinAligned(layout, t.a, t.b, tolPx)) count++;
  }
  return count;
}

export function checkTwinsPreserved(
  layout: Layout,
  headAlignedTwins: readonly TwinPair[],
  tolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): readonly [boolean, Array<readonly [string, string]>] {
  const broken: Array<readonly [string, string]> = [];
  for (const t of headAlignedTwins) {
    if (!isTwinAligned(layout, t.a, t.b, tolPx)) broken.push([t.a, t.b]);
  }
  return [broken.length === 0, broken];
}

export interface MainFlowBlockEdge {
  scope: string | null;
  fromBlock: string;
  toBlock: string;
  fromNode: string;
  toNode: string;
  wrapEligible?: boolean;
  wrapAncBlocks?: readonly string[];
  wrapReturnBlocks?: readonly string[];
  wrapReturnDist?: ReadonlyMap<string, readonly [number, number]>;
}

export interface MainFlowResult {
  enabled: boolean;
  nodeEdges: Array<readonly [string, string]>;
  paths: string[][];
  blockEdges: MainFlowBlockEdge[];
  cyclicBlockEdges: ReadonlySet<string>;
  wrapEligibleBlockEdges: ReadonlySet<string>;
}

function scopeBlockKey(scope: string | null, fromBlock: string, toBlock: string): string {
  return `${scope ?? ''}\0${fromBlock}\0${toBlock}`;
}

function bfsDist(
  starts: Iterable<string>,
  adj: ReadonlyMap<string, Iterable<string>>,
  skip?: ReadonlySet<string>,
): Map<string, number> {
  const dist = new Map<string, number>();
  const q: string[] = [];
  for (const s of starts) {
    if (!dist.has(s)) {
      dist.set(s, 0);
      q.push(s);
    }
  }
  for (let i = 0; i < q.length; i++) {
    const cur = q[i] as string;
    const d = (dist.get(cur) ?? 0) + 1;
    for (const nxt of adj.get(cur) ?? []) {
      if (skip?.has(nxt) || dist.has(nxt)) continue;
      dist.set(nxt, d);
      q.push(nxt);
    }
  }
  return dist;
}

type SeenTuple = readonly [number, number, number];

function cmpSeen(a: SeenTuple, b: SeenTuple): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** Derives the main request flow purely from `.dav` steps and connections (Rev 2 exact). */
export function extractMainFlow(doc: DavDocument): MainFlowResult {
  const hit = mainFlowCache.get(doc);
  if (hit !== undefined) return hit;
  const res = extractMainFlowUncached(doc);
  mainFlowCache.set(doc, res);
  return res;
}

function extractMainFlowUncached(doc: DavDocument): MainFlowResult {
  const nmap = new Map<string, DavNode>(doc.nodes.map((n) => [n.id, n]));
  const gmap = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const isNodeLink = (u: string, v: string) => u !== v && nmap.has(u) && nmap.has(v);

  const emptyResult = (enabled: boolean): MainFlowResult => ({
    enabled,
    nodeEdges: [],
    paths: [],
    blockEdges: [],
    cyclicBlockEdges: new Set(),
    wrapEligibleBlockEdges: new Set(),
  });

  const flowSteps = primaryStepsOf(doc);
  const allAnims: Array<{ si: number; sti: number; from: string; to: string; dashed: boolean }> =
    [];
  const collectStepLinks = (useStatics: boolean) => {
    for (let flowIdx = 0; flowIdx < flowSteps.length; flowIdx++) {
      const st = flowSteps[flowIdx] as (typeof flowSteps)[number];
      const list = useStatics ? st.statics : st.animations;
      for (let sti = 0; sti < list.length; sti++) {
        const c = list[sti];
        if (!c || !isNodeLink(c.from, c.to)) continue;
        if (useStatics && c.direction === 'bidirectional') continue;
        allAnims.push({ si: flowIdx, sti, from: c.from, to: c.to, dashed: c.style === 'dashed' });
      }
    }
  };
  collectStepLinks(false);
  let fromStaticsOnly = false;
  if (allAnims.length === 0) {
    collectStepLinks(true);
    fromStaticsOnly = allAnims.length > 0;
  }
  if (allAnims.length === 0) return emptyResult(false);

  const solidAnims = allAnims.filter((x) => !x.dashed);
  const useAnims = solidAnims.length > 0 ? solidAnims : allAnims;

  const firstSeen = new Map<string, SeenTuple>();
  for (const a of useAnims) {
    if (!firstSeen.has(a.from)) firstSeen.set(a.from, [a.si, a.sti, 0]);
    if (!firstSeen.has(a.to)) firstSeen.set(a.to, [a.si, a.sti, 1]);
  }

  const staticIn = new Set<string>();
  const solidInSteps = new Map<string, number[]>();
  for (let flowIdx = 0; flowIdx < flowSteps.length; flowIdx++) {
    const st = flowSteps[flowIdx] as (typeof flowSteps)[number];
    if (!fromStaticsOnly) {
      for (const c of st.statics) {
        if (isNodeLink(c.from, c.to) && c.direction !== 'bidirectional') staticIn.add(c.to);
      }
    }
    for (const c of fromStaticsOnly ? st.statics : st.animations) {
      if (isNodeLink(c.from, c.to) && c.style === 'solid' && c.direction !== 'bidirectional') {
        addToMapList(solidInSteps, c.to, flowIdx);
      }
    }
  }

  const isEntrySource = (u: string): boolean => {
    if (staticIn.has(u)) return false;
    const ins = solidInSteps.get(u);
    if (!ins || ins.length === 0) return true;
    return (firstSeen.get(u)?.[0] ?? 999999) === 0 && ins.every((s) => s > 0);
  };

  const chains = new Map<string, string[]>();
  for (const nid of nmap.keys()) {
    const ch = [nid];
    for (let g = nmap.get(nid)?.parentId; g !== undefined; g = gmap.get(g)?.parentId) ch.push(g);
    ch.reverse();
    chains.set(nid, ch);
  }

  const nodeAdj = new Map<string, Set<string>>();
  const nodeAdjOrdered = new Map<string, string[]>();
  const edgeFirstStep = new Map<string, number>();
  const edgeList: Array<readonly [string, string, number]> = [];
  for (const a of useAnims) {
    const { from: u, to: v } = a;
    const ek = `${u}\0${v}`;
    if (edgeFirstStep.has(ek)) continue;
    const fsu = firstSeen.get(u);
    const fsv = firstSeen.get(v);
    if (fsu && fsv && cmpSeen(fsv, fsu) < 0 && !isEntrySource(u)) continue;
    if (bfsDist([v], nodeAdj).has(u)) continue;
    addToMapSet(nodeAdj, u, v);
    addToMapList(nodeAdjOrdered, u, v);
    edgeFirstStep.set(ek, a.si);
    edgeList.push([u, v, a.si]);
  }
  if (edgeList.length === 0) return emptyResult(true);

  const byScRaw = new Map<string | null, Map<string, readonly [string, string, number]>>();
  for (const [u, v, fs] of edgeList) {
    const [lca, bu, bv] = findLcaBlocks(chains.get(u) ?? [], chains.get(v) ?? []);
    if (bu === undefined || bv === undefined) continue;
    let emap = byScRaw.get(lca);
    if (!emap) {
      emap = new Map();
      byScRaw.set(lca, emap);
    }
    const pk = `${bu}\0${bv}`;
    const prev = emap.get(pk);
    if (!prev || fs < prev[2]) emap.set(pk, [bu, bv, fs]);
  }

  const cyclicBlkEdges = new Set<string>();
  for (const [sc, emap] of byScRaw.entries()) {
    const reduced: Array<readonly [string, string]> = [];
    for (const [a, b, fs] of emap.values()) {
      const rev = emap.get(`${b}\0${a}`);
      if (rev !== undefined && fs >= rev[2]) cyclicBlkEdges.add(scopeBlockKey(sc, a, b));
      else reduced.push([a, b]);
    }
    const adjB = new Map<string, Set<string>>();
    for (const [a, b] of reduced) addToMapSet(adjB, a, b);
    for (const [a, b] of reduced) {
      if (bfsDist([b], adjB).has(a)) cyclicBlkEdges.add(scopeBlockKey(sc, a, b));
    }
  }

  const indeg = new Map<string, number>();
  const nodesInG = new Set<string>();
  for (const [u, v] of edgeList) {
    indeg.set(v, (indeg.get(v) ?? 0) + 1);
    nodesInG.add(u);
    nodesInG.add(v);
  }

  let sources = [...nodesInG].filter((u) => (indeg.get(u) ?? 0) === 0 && isEntrySource(u));
  if (sources.length === 0) {
    sources = [...nodesInG].filter((u) => (indeg.get(u) ?? 0) === 0);
    if (sources.length === 0) sources = [...nodesInG];
  }
  const seenOrMax = (id: string): SeenTuple => firstSeen.get(id) ?? [999999, 999999, 9];
  const bySeen = (a: string, b: string) => cmpSeen(seenOrMax(a), seenOrMax(b));
  sources.sort(bySeen);
  for (const list of nodeAdjOrdered.values()) list.sort(bySeen);

  type DpVal = readonly [number, number, string[]];
  const memo = new Map<string, DpVal>();
  const dp = (u: string): DpVal => {
    const cached = memo.get(u);
    if (cached) return cached;
    let best: DpVal = [0, 1, [u]];
    for (const v of nodeAdjOrdered.get(u) ?? []) {
      const fs = edgeFirstStep.get(`${u}\0${v}`) ?? 0;
      const [bs, bl, bp] = dp(v);
      const cs = 1 / (1 + fs) + bs;
      const cl = 1 + bl;
      if (cs > best[0] || (cs === best[0] && cl > best[1])) best = [cs, cl, [u, ...bp]];
    }
    memo.set(u, best);
    return best;
  };

  let bestAll = dp(sources[0] as string);
  for (let i = 1; i < sources.length; i++) {
    const cur = dp(sources[i] as string);
    if (cur[0] > bestAll[0] || (cur[0] === bestAll[0] && cur[1] > bestAll[1])) bestAll = cur;
  }
  const spineNodes = new Set(bestAll[2]);
  const minSrcStep = Math.min(...sources.map((s) => seenOrMax(s)[0]));

  let keptSources: string[] = [];
  let chosenPaths: string[][] = [];
  for (const s of sources) {
    const [, ln, path] = dp(s);
    if (ln < 2) continue;
    const reachS = bfsDist([s], nodeAdjOrdered);
    let hitsSpine = false;
    for (const x of reachS.keys()) {
      if (spineNodes.has(x)) {
        hitsSpine = true;
        break;
      }
    }
    if (hitsSpine || seenOrMax(s)[0] === minSrcStep) {
      keptSources.push(s);
      chosenPaths.push(path);
    }
  }
  if (keptSources.length === 0) {
    keptSources = sources;
    chosenPaths = sources.filter((s) => dp(s)[1] >= 2).map((s) => dp(s)[2]);
  }

  const reach = new Set<string>(keptSources);
  const queue = [...keptSources];
  const nodeEdges: Array<readonly [string, string]> = [];
  const seenE = new Set<string>();
  for (let idx = 0; idx < queue.length; idx++) {
    const u = queue[idx] as string;
    const outs = nodeAdjOrdered.get(u) ?? [];
    const hasContinuing = outs.some((v) => (nodeAdjOrdered.get(v)?.length ?? 0) > 0);
    for (const v of outs) {
      if (hasContinuing && (nodeAdjOrdered.get(v)?.length ?? 0) === 0) continue;
      const ek = `${u}\0${v}`;
      if (!seenE.has(ek)) {
        seenE.add(ek);
        nodeEdges.push([u, v]);
      }
      if (!reach.has(v)) {
        reach.add(v);
        queue.push(v);
      }
    }
  }

  const blockEdges: MainFlowBlockEdge[] = [];
  const seenBlk = new Set<string>();
  for (const [u, v] of nodeEdges) {
    const [lca, bu, bv] = findLcaBlocks(chains.get(u) ?? [], chains.get(v) ?? []);
    if (bu === undefined || bv === undefined) continue;
    const key = scopeBlockKey(lca, bu, bv);
    if (cyclicBlkEdges.has(key) || seenBlk.has(key)) continue;
    seenBlk.add(key);
    blockEdges.push({ scope: lca, fromBlock: bu, toBlock: bv, fromNode: u, toNode: v });
  }

  const solidBlockAdj = new Map<string | null, Map<string, Set<string>>>();
  for (const st of flowSteps) {
    for (const list of [st.animations, st.statics]) {
      for (const c of list) {
        if (c.style !== 'solid' || c.direction === 'bidirectional' || !isNodeLink(c.from, c.to)) {
          continue;
        }
        const [lca, bu, bv] = findLcaBlocks(chains.get(c.from) ?? [], chains.get(c.to) ?? []);
        if (bu === undefined || bv === undefined) continue;
        let scAdj = solidBlockAdj.get(lca);
        if (!scAdj) {
          scAdj = new Map();
          solidBlockAdj.set(lca, scAdj);
        }
        addToMapSet(scAdj, bu, bv);
      }
    }
  }

  const wrapEligibleBlockEdges = new Set<string>();
  const blkByScope = new Map<string | null, MainFlowBlockEdge[]>();
  for (const e of blockEdges) addToMapList(blkByScope, e.scope, e);
  for (const [sc, scEdges] of blkByScope.entries()) {
    const sAdj = solidBlockAdj.get(sc);
    if (!sAdj) continue;
    const mfIn = new Map<string, number>();
    const mfOut = new Map<string, number>();
    const mfRev = new Map<string, Set<string>>();
    const mfBlocks = new Set<string>();
    for (const e of scEdges) {
      mfOut.set(e.fromBlock, (mfOut.get(e.fromBlock) ?? 0) + 1);
      mfIn.set(e.toBlock, (mfIn.get(e.toBlock) ?? 0) + 1);
      addToMapSet(mfRev, e.toBlock, e.fromBlock);
      mfBlocks.add(e.fromBlock);
      mfBlocks.add(e.toBlock);
    }
    let sRev: Map<string, Set<string>> | null = null;
    for (const e of scEdges) {
      const { fromBlock: u, toBlock: v } = e;
      if ((mfIn.get(u) ?? 0) < 1 || (mfOut.get(v) ?? 0) !== 0) continue;
      const anc = bfsDist(mfRev.get(u) ?? [], mfRev);
      if (anc.size === 0) continue;
      if (!sRev) {
        sRev = new Map<string, Set<string>>();
        for (const [src, dsts] of sAdj.entries()) {
          for (const dst of dsts) addToMapSet(sRev, dst, src);
        }
      }
      const fromV = bfsDist([v], sAdj, mfBlocks);
      const toAnc = bfsDist(anc.keys(), sRev, mfBlocks);
      const retBlks: string[] = [];
      const retDist = new Map<string, readonly [number, number]>();
      for (const [w, dFrom] of fromV.entries()) {
        const dTo = toAnc.get(w);
        if (w !== v && dTo !== undefined) {
          retBlks.push(w);
          retDist.set(w, [dTo, dFrom]);
        }
      }
      if (retBlks.length > 0) {
        e.wrapEligible = true;
        e.wrapAncBlocks = [...anc.keys()];
        e.wrapReturnBlocks = retBlks;
        e.wrapReturnDist = retDist;
        wrapEligibleBlockEdges.add(scopeBlockKey(sc, u, v));
      }
    }
  }

  return {
    enabled: true,
    nodeEdges,
    paths: chosenPaths,
    blockEdges,
    cyclicBlockEdges: cyclicBlkEdges,
    wrapEligibleBlockEdges,
  };
}

/** Projects acyclic main-flow edges onto one container's direct child `scopeBlocks`. */
export function projectMainFlowToBlocks(
  doc: DavDocument,
  mainFlow: MainFlowResult,
  scopeBlocks: readonly string[],
  scopeParent: string | null = null,
): MainFlowBlockEdge[] {
  if (!mainFlow.enabled) return [];
  const nmap = new Map<string, DavNode>(doc.nodes.map((n) => [n.id, n]));
  const gmap = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const bset = new Set(scopeBlocks);
  const blockOf = (nid: string): string | undefined => {
    if (bset.has(nid)) return nid;
    for (let g = nmap.get(nid)?.parentId; g !== undefined; g = gmap.get(g)?.parentId) {
      if (bset.has(g)) return g;
    }
    return undefined;
  };

  const out: MainFlowBlockEdge[] = [];
  const seen = new Set<string>();
  for (const [u, v] of mainFlow.nodeEdges) {
    const bu = blockOf(u);
    const bv = blockOf(v);
    if (bu === undefined || bv === undefined || bu === bv) continue;
    const pk = `${bu}\0${bv}`;
    const scKey = scopeBlockKey(scopeParent, bu, bv);
    if (seen.has(pk) || mainFlow.cyclicBlockEdges.has(scKey)) continue;
    seen.add(pk);
    out.push({
      scope: scopeParent,
      fromBlock: bu,
      toBlock: bv,
      fromNode: u,
      toNode: v,
      wrapEligible: mainFlow.wrapEligibleBlockEdges.has(scKey),
    });
  }
  return out;
}

function rectOf(layout: Layout, bid: string): Rect | undefined {
  return layout.groups[bid] ?? layout.nodes[bid];
}

export type BlockDirection = 'RIGHT' | 'DOWN' | 'LEFT' | 'UP';

export function classifyBlockDirection(
  layout: Layout,
  fromBlock: string,
  toBlock: string,
  tolPx: number = DEFAULT_RULE_CONFIG.blockSepTolPx,
): BlockDirection {
  const ra = rectOf(layout, fromBlock);
  const rb = rectOf(layout, toBlock);
  if (!ra || !rb) return 'RIGHT';
  if (ra.x + ra.width <= rb.x + tolPx) return 'RIGHT';
  if (rb.x + rb.width <= ra.x + tolPx) return 'LEFT';
  if (ra.y + ra.height <= rb.y + tolPx) return 'DOWN';
  if (rb.y + rb.height <= ra.y + tolPx) return 'UP';
  const dx = rb.x + rb.width / 2 - (ra.x + ra.width / 2);
  const dy = rb.y + rb.height / 2 - (ra.y + ra.height / 2);
  if (dy < 0 && Math.abs(dy) > Math.abs(dx)) return 'UP';
  if (dx < 0 && Math.abs(dx) >= Math.abs(dy)) return 'LEFT';
  return Math.abs(dx) >= Math.abs(dy) ? 'RIGHT' : 'DOWN';
}

const emptyScopeSet: ReadonlySet<string> = new Set();

/** True iff `e` is `wrapEligible` and has at least one return-path block placed strictly LEFT of `v`. */
export function isActiveWrapBend(
  layout: Layout,
  e: MainFlowBlockEdge,
  tolPx: number = DEFAULT_RULE_CONFIG.blockSepTolPx,
): boolean {
  const ret = e.wrapReturnBlocks;
  if (!e.wrapEligible || !ret || ret.length === 0) return false;
  for (let j = 0; j < ret.length; j++) {
    if (classifyBlockDirection(layout, e.toBlock, ret[j] as string, tolPx) === 'LEFT') return true;
  }
  return false;
}

/** Pure-geometry detector of return-row scopes oriented right-to-left under an active `wrapEligible` U-turn. */
export function reversedScopesOfLayout(
  layout: Layout,
  blockEdges: readonly MainFlowBlockEdge[],
  tolPx: number = DEFAULT_RULE_CONFIG.blockSepTolPx,
): ReadonlySet<string> {
  let rev: Set<string> | null = null;
  for (let i = 0; i < blockEdges.length; i++) {
    const e = blockEdges[i] as MainFlowBlockEdge;
    const ret = e.wrapReturnBlocks;
    if (!e.wrapEligible || !ret || ret.length === 0) continue;
    if (classifyBlockDirection(layout, e.fromBlock, e.toBlock, tolPx) !== 'DOWN') continue;
    let hasLeft = false;
    for (let j = 0; j < ret.length; j++) {
      const w = ret[j] as string;
      if (classifyBlockDirection(layout, e.toBlock, w, tolPx) === 'LEFT') {
        rev ??= new Set<string>();
        rev.add(w);
        hasLeft = true;
      }
    }
    if (hasLeft && rev) rev.add(e.toBlock);
  }
  return rev ?? emptyScopeSet;
}

function countMainFlowViolations(
  layout: Layout,
  blockEdges: readonly MainFlowBlockEdge[],
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
): readonly [number, number] {
  let reversals = 0;
  let bends = 0;
  const revScopes = reversedScopesOfLayout(layout, blockEdges, cfg.blockSepTolPx);
  for (const e of blockEdges) {
    const d = classifyBlockDirection(layout, e.fromBlock, e.toBlock, cfg.blockSepTolPx);
    const flipH = e.scope !== null && revScopes.has(e.scope);
    if (d === 'UP' || (flipH ? d === 'RIGHT' : d === 'LEFT')) reversals++;
    else if (d === 'DOWN' && !isActiveWrapBend(layout, e, cfg.blockSepTolPx)) bends++;
  }
  return [reversals, bends];
}

export function checkMainFlowDirection(
  layout: Layout,
  blockEdges: readonly MainFlowBlockEdge[],
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
): readonly [boolean, unknown[], unknown[]] {
  const [r, b] = countMainFlowViolations(layout, blockEdges, cfg);
  return [r === 0 && b === 0, Array.from({ length: r }), Array.from({ length: b })];
}

export interface WedgingBridgeExemption {
  /** Paired twin / `like` sibling group IDs (`>= 2`) in this scope. */
  readonly pairMembers: readonly string[];
  /** `shared-twin-bridge` sibling group IDs bridging `pairMembers` in this scope. */
  readonly bridgeIds: readonly string[];
}

export interface PreparedWedgingScope {
  scopeName: string;
  mfPairs: ReadonlyArray<readonly [string, string]>;
  supportBlocks: readonly string[];
  /** Populated when `bridgeExemptions` are supplied so E1/E2 checks stay O(1) when omitted. */
  mfBlocks?: ReadonlySet<string>;
  bridgeExemptions?: readonly WedgingBridgeExemption[];
}

export function isAxisWedged(
  a2: number,
  aP1: number,
  aP2: number,
  b1: number,
  bP1: number,
  bP2: number,
  c1: number,
  c2: number,
  cP1: number,
  cP2: number,
  tolPx: number,
): boolean {
  if (a2 > b1 + tolPx) return false;
  const pLo = Math.max(aP1, bP1);
  const pHi = Math.min(aP2, bP2);
  return (
    c1 >= a2 - tolPx && c2 <= b1 + tolPx && pLo < pHi && cP1 < pHi - tolPx && cP2 > pLo + tolPx
  );
}

export function prepareWedgingScope(
  scopeBlocks: readonly string[],
  blockEdges: readonly MainFlowBlockEdge[],
  bridgeExemptions?: readonly WedgingBridgeExemption[],
): PreparedWedgingScope | null {
  const bset = new Set(scopeBlocks);
  const mfBlocks = new Set<string>();
  const mfAdj = new Map<string, Set<string>>();
  let scopeName: string | undefined;
  for (const e of blockEdges) {
    if (bset.has(e.fromBlock) && bset.has(e.toBlock)) {
      mfBlocks.add(e.fromBlock);
      mfBlocks.add(e.toBlock);
      scopeName ??= e.scope ?? '(top)';
      addToMapSet(mfAdj, e.fromBlock, e.toBlock);
    }
  }
  if (scopeName === undefined) return null;
  const supportBlocks = scopeBlocks.filter((c) => !mfBlocks.has(c));
  if (supportBlocks.length === 0) return null;

  const mfPairs: Array<readonly [string, string]> = [];
  for (const a of mfBlocks) {
    for (const b of bfsDist(mfAdj.get(a) ?? [], mfAdj).keys()) {
      if (b !== a) mfPairs.push([a, b]);
    }
  }
  if (bridgeExemptions && bridgeExemptions.length > 0) {
    return { scopeName, mfPairs, supportBlocks, mfBlocks, bridgeExemptions };
  }
  return { scopeName, mfPairs, supportBlocks };
}

function isBridgeSandwichedBetweenPair(
  layout: Layout,
  rc: Rect,
  pairMembers: readonly string[],
  tolPx: number,
  twinTolPx: number,
): boolean {
  for (let i = 0; i < pairMembers.length; i++) {
    const r1 = rectOf(layout, pairMembers[i] as string);
    if (!r1) continue;
    for (let j = i + 1; j < pairMembers.length; j++) {
      const r2 = rectOf(layout, pairMembers[j] as string);
      if (!r2) continue;
      // Row-aligned sandwich: [left] [c] [right]
      if (
        Math.abs(r1.y - r2.y) <= twinTolPx &&
        Math.abs(bottomOf(r1) - bottomOf(r2)) <= twinTolPx
      ) {
        const [left, right] = r1.x <= r2.x ? [r1, r2] : [r2, r1];
        const bandTop = Math.min(left.y, right.y);
        const bandBot = Math.max(bottomOf(left), bottomOf(right));
        if (
          rightOf(left) <= right.x + tolPx &&
          rc.x >= rightOf(left) - tolPx &&
          rightOf(rc) <= right.x + tolPx &&
          rc.y < bandBot - tolPx &&
          bottomOf(rc) > bandTop + tolPx
        ) {
          return true;
        }
      }
      // Col-aligned sandwich: [top] / [c] / [bot]
      if (Math.abs(r1.x - r2.x) <= twinTolPx && Math.abs(rightOf(r1) - rightOf(r2)) <= twinTolPx) {
        const [top, bot] = r1.y <= r2.y ? [r1, r2] : [r2, r1];
        const bandLeft = Math.min(top.x, bot.x);
        const bandRight = Math.max(rightOf(top), rightOf(bot));
        if (
          bottomOf(top) <= bot.y + tolPx &&
          rc.y >= bottomOf(top) - tolPx &&
          bottomOf(rc) <= bot.y + tolPx &&
          rc.x < bandRight - tolPx &&
          rightOf(rc) > bandLeft + tolPx
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

function isWedgingBridgeExempt(
  layout: Layout,
  a: string,
  b: string,
  c: string,
  axis: 'H' | 'V',
  reverseH: boolean,
  scope: PreparedWedgingScope,
  tolPx: number,
  twinTolPx: number,
): boolean {
  const exemptions = scope.bridgeExemptions;
  if (!exemptions || exemptions.length === 0) return false;
  const ra = rectOf(layout, a);
  const rb = rectOf(layout, b);
  const rc = rectOf(layout, c);
  if (!ra || !rb || !rc) return false;

  for (const ex of exemptions) {
    // E1: `c` is a `shared-twin-bridge` geometrically sandwiched between two aligned pair members.
    if (
      ex.bridgeIds.includes(c) &&
      isBridgeSandwichedBetweenPair(layout, rc, ex.pairMembers, tolPx, twinTolPx)
    ) {
      return true;
    }
    // E2: `c` is a paired twin of an active main-flow twin `pActive`, never wedging upstream -> `pActive`.
    if (ex.pairMembers.includes(c) && !ex.pairMembers.includes(b)) {
      for (const pActive of ex.pairMembers) {
        if (pActive === c) continue;
        if (pActive !== a && !scope.mfBlocks?.has(pActive)) continue;
        const rp = rectOf(layout, pActive);
        if (!rp) continue;
        const sameCol =
          Math.abs(rp.x - rc.x) <= twinTolPx && Math.abs(rightOf(rp) - rightOf(rc)) <= twinTolPx;
        const sameRow =
          Math.abs(rp.y - rc.y) <= twinTolPx && Math.abs(bottomOf(rp) - bottomOf(rc)) <= twinTolPx;
        if (!sameCol && !sameRow) continue;
        if (pActive === a) return true;
        if (axis === 'H') {
          // E2a: `c` shares `pActive`'s column between `a` and `b` (e.g. `[global] [tokyo/shared/osaka] [dr]`).
          const [abL, abR] = reverseH ? [rb, ra] : [ra, rb];
          if (sameCol && rp.x >= rightOf(abL) - tolPx && rightOf(rp) <= abR.x + tolPx) return true;
          // E2b: `c` is row-aligned downstream of `pActive` (e.g. `[global] [tokyo] [shared] [osaka] [dr]`).
          const [acL, acR] = reverseH ? [rc, ra] : [ra, rc];
          if (sameRow && rp.x >= rightOf(acL) - tolPx && rightOf(rp) <= acR.x + tolPx) return true;
        } else {
          if (sameRow && rp.y >= bottomOf(ra) - tolPx && bottomOf(rp) <= rb.y + tolPx) return true;
          if (sameCol && rp.y >= bottomOf(ra) - tolPx && bottomOf(rp) <= rc.y + tolPx) return true;
        }
      }
    }
  }
  return false;
}

function forEachWedging(
  layout: Layout,
  scope: PreparedWedgingScope,
  tolPx: number,
  reverseH: boolean,
  onHit: (a: string, b: string, c: string, axis: 'H' | 'V') => void,
  twinTolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): void {
  const hasExemptions = (scope.bridgeExemptions?.length ?? 0) > 0;
  const wedged = (a: Rect, b: Rect, c: Rect, isV: boolean) =>
    isV
      ? isAxisWedged(
          bottomOf(a),
          a.x,
          rightOf(a),
          b.y,
          b.x,
          rightOf(b),
          c.y,
          bottomOf(c),
          c.x,
          rightOf(c),
          tolPx,
        )
      : isAxisWedged(
          rightOf(a),
          a.y,
          bottomOf(a),
          b.x,
          b.y,
          bottomOf(b),
          c.x,
          rightOf(c),
          c.y,
          bottomOf(c),
          tolPx,
        );
  for (const [a, b] of scope.mfPairs) {
    const ra = rectOf(layout, a);
    const rb = rectOf(layout, b);
    if (!ra || !rb) continue;
    const [ha, hb] = reverseH ? [rb, ra] : [ra, rb];
    for (const c of scope.supportBlocks) {
      const rc = rectOf(layout, c);
      if (!rc) continue;
      if (
        wedged(ha, hb, rc, false) &&
        (!hasExemptions ||
          !isWedgingBridgeExempt(layout, a, b, c, 'H', reverseH, scope, tolPx, twinTolPx))
      ) {
        onHit(a, b, c, 'H');
      }
      if (
        wedged(ra, rb, rc, true) &&
        (!hasExemptions ||
          !isWedgingBridgeExempt(layout, a, b, c, 'V', reverseH, scope, tolPx, twinTolPx))
      ) {
        onHit(a, b, c, 'V');
      }
    }
  }
}

export function countPreparedScopeWedging(
  layout: Layout,
  scope: PreparedWedgingScope,
  tolPx: number = DEFAULT_RULE_CONFIG.blockSepTolPx,
  reverseH = false,
  twinTolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): number {
  let count = 0;
  forEachWedging(
    layout,
    scope,
    tolPx,
    reverseH,
    () => {
      count++;
    },
    twinTolPx,
  );
  return count;
}

function countScopeWedging(
  layout: Layout,
  scopeBlocks: readonly string[],
  blockEdges: readonly MainFlowBlockEdge[],
  tolPx: number = DEFAULT_RULE_CONFIG.blockSepTolPx,
  reverseH = false,
  bridgeExemptions?: readonly WedgingBridgeExemption[],
  twinTolPx: number = DEFAULT_RULE_CONFIG.twinAlignTolPx,
): number {
  const prep = prepareWedgingScope(scopeBlocks, blockEdges, bridgeExemptions);
  return prep ? countPreparedScopeWedging(layout, prep, tolPx, reverseH, twinTolPx) : 0;
}

function countAllScopesWedging(
  doc: DavDocument,
  layout: Layout,
  blockEdges: readonly MainFlowBlockEdge[],
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
  bridgeExemptionsByScope?: ReadonlyMap<string | null, readonly WedgingBridgeExemption[]>,
): number {
  const byScope = new Map<string | null, MainFlowBlockEdge[]>();
  for (const e of blockEdges) addToMapList(byScope, e.scope, e);
  const revScopes = reversedScopesOfLayout(layout, blockEdges, cfg.blockSepTolPx);
  let total = 0;
  for (const [sc, elist] of byScope.entries()) {
    const chBlocks = [
      ...doc.groups.filter((g) => (g.parentId ?? null) === sc).map((g) => g.id),
      ...doc.nodes.filter((n) => (n.parentId ?? null) === sc).map((n) => n.id),
    ];
    total += countScopeWedging(
      layout,
      chBlocks,
      elist,
      cfg.blockSepTolPx,
      sc !== null && revScopes.has(sc),
      bridgeExemptionsByScope?.get(sc),
      cfg.twinAlignTolPx,
    );
  }
  return total;
}

export function checkAllScopesSupportWedging(
  doc: DavDocument,
  layout: Layout,
  blockEdges: readonly MainFlowBlockEdge[],
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
  bridgeExemptionsByScope?: ReadonlyMap<string | null, readonly WedgingBridgeExemption[]>,
): readonly [boolean, unknown[]] {
  const w = countAllScopesWedging(doc, layout, blockEdges, cfg, bridgeExemptionsByScope);
  return [w === 0, Array.from({ length: w })];
}

/** Combined `[rev + wedge, bend]` flow-violation tuple used by post-placement alignment passes. */
export function flowViolTuple(
  doc: DavDocument,
  layout: Layout,
  mfEdges: readonly MainFlowBlockEdge[],
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
  bridgeExemptionsByScope?: ReadonlyMap<string | null, readonly WedgingBridgeExemption[]>,
): readonly [number, number] {
  const [revs, bends] = countMainFlowViolations(layout, mfEdges, cfg);
  return [revs + countAllScopesWedging(doc, layout, mfEdges, cfg, bridgeExemptionsByScope), bends];
}

function cmpTuple(a: readonly (number | string)[], b: readonly (number | string)[]): number {
  for (let i = 0; i < a.length; i++) {
    const av = a[i];
    const bv = b[i];
    if (av === bv) continue;
    return typeof av === 'number' ? av - (bv as number) : cmpStr(av as string, bv as string);
  }
  return 0;
}

/** 100% ID-rename-invariant and declaration-order-invariant canonical geometry key. */
export function canonicalGeometryKey(doc: DavDocument, layout: Layout): string {
  const r2 = (r: Rect): readonly [number, number, number, number] => [
    roundTo(r.x, 2),
    roundTo(r.y, 2),
    roundTo(r.width, 2),
    roundTo(r.height, 2),
  ];
  const gSig: Array<readonly [number, number, number, number, string]> = [];
  for (const g of doc.groups) {
    const r = layout.groups[g.id];
    if (r) gSig.push([...r2(r), g.label]);
  }
  const nSig: Array<readonly [number, number, number, number, string, string]> = [];
  for (const n of doc.nodes) {
    const r = layout.nodes[n.id];
    if (r) nSig.push([...r2(r), n.label, n.icon.toLowerCase()]);
  }
  const lSigMap = new Map<string, readonly [number, number, number, number, number, number]>();
  const addLinkSig = (from: string, to: string, isAnim: number, isDashed: number) => {
    const ra = layout.nodes[from];
    const rb = layout.nodes[to];
    if (!ra || !rb) return;
    const tup = [
      roundTo(ra.x + ra.width / 2, 1),
      roundTo(ra.y + ra.height / 2, 1),
      roundTo(rb.x + rb.width / 2, 1),
      roundTo(rb.y + rb.height / 2, 1),
      isAnim,
      isDashed,
    ] as const;
    lSigMap.set(tup.join(','), tup);
  };
  for (const st of doc.steps) {
    for (const c of st.animations) addLinkSig(c.from, c.to, 1, c.style === 'dashed' ? 1 : 0);
    for (const c of st.statics) addLinkSig(c.from, c.to, 0, c.style === 'dashed' ? 1 : 0);
  }
  const lSig = [...lSigMap.values()].sort(cmpTuple);
  return JSON.stringify({ g: gSig.sort(cmpTuple), n: nSig.sort(cmpTuple), l: lSig });
}

export interface CandidateEval {
  cid: string;
  crossings: number;
  railBends: number;
  railLen: number;
  railLeft: number;
  y1: number;
  score: number;
  aspect: number;
  aspectDist: number;
  structureOk: boolean;
  shapeOk: boolean;
  twinsOk: boolean;
  alignedTwins: number;
  flowReversals: number;
  flowBends: number;
  flowViolations: number;
  paretoOk: boolean;
  valid: boolean;
  canonicalKey: string;
  desc?: string;
}

export interface CandidateInput {
  id: string;
  layout: Layout;
  crossings: number;
  railBends: number;
  railLen: number;
  railLeft?: number;
  desc?: string;
}

interface SelectionResult {
  selectedId: string;
  selected: CandidateEval;
  head: CandidateEval;
  changedFromHead: boolean;
  reason: 'within_margin_keep_head' | 'beat_head_beyond_margin';
  remainingInMargin: number;
  decidedBy: string;
}

export function checkParetoVsHead(
  cand: CandidateEval,
  head: CandidateEval,
  cfg: RuleConfig = DEFAULT_RULE_CONFIG,
): boolean {
  if (!cand.structureOk) return false;
  if (cand.crossings > head.crossings) return false;
  if (cand.railBends > head.railBends + cfg.maxBendsIncrease) return false;
  if (cand.railLen > head.railLen * cfg.maxRailLenRatio + 1e-9) return false;
  if (cand.flowReversals > head.flowReversals) return false;
  if (cand.flowReversals === head.flowReversals && cand.flowBends > head.flowBends) return false;
  if (!cand.twinsOk) return false;
  if (
    (head.aspectDist === 1.0 && cand.aspectDist > 1.0 + 1e-12) ||
    (head.aspectDist > 1.0 && cand.aspectDist > head.aspectDist + 1e-9)
  ) {
    return false;
  }
  return !(cfg.requireRailLeftNoWorse && cand.railLeft > head.railLeft + 1e-9);
}

interface EvaluateOptions {
  railLeft?: number;
  twins?: readonly TwinPair[];
  headAlignedTwins?: readonly TwinPair[];
  mainFlowBlockEdges?: readonly MainFlowBlockEdge[];
  scopeBlocks?: readonly string[];
  headEval?: CandidateEval;
  desc?: string;
  cfg?: RuleConfig;
}

export function evaluateCandidate(
  doc: DavDocument,
  cid: string,
  layout: Layout,
  crossings: number,
  railBends: number,
  railLen: number,
  opts: EvaluateOptions = {},
): CandidateEval {
  const cfg = opts.cfg ?? DEFAULT_RULE_CONFIG;
  const twins = opts.twins ?? detectSiblingTwins(doc, cfg);
  const mainFlowBlockEdges = opts.mainFlowBlockEdges ?? extractMainFlow(doc).blockEdges;
  const sOk = checkStructure(doc, layout).length === 0;
  const [shOk, ar] = checkShape(layout, cfg);
  const [twOk] = checkTwinsPreserved(layout, opts.headAlignedTwins ?? [], cfg.twinAlignTolPx);
  const [mfRevs, flowBends] = countMainFlowViolations(layout, mainFlowBlockEdges, cfg);
  const swCnt = opts.scopeBlocks
    ? countScopeWedging(layout, opts.scopeBlocks, mainFlowBlockEdges, cfg.blockSepTolPx)
    : countAllScopesWedging(doc, layout, mainFlowBlockEdges, cfg);
  const flowReversals = mfRevs + swCnt;
  const y1 = yardstickY1(crossings, railBends);

  const ev: CandidateEval = {
    cid,
    crossings: Math.trunc(crossings),
    railBends: Math.trunc(railBends),
    railLen,
    railLeft: opts.railLeft ?? 0,
    y1,
    score: y1,
    aspect: ar,
    aspectDist: aspectDistance(ar, cfg),
    structureOk: sOk,
    shapeOk: shOk,
    twinsOk: twOk,
    alignedTwins: countAlignedTwins(layout, twins, cfg.twinAlignTolPx),
    flowReversals,
    flowBends,
    flowViolations: flowReversals + flowBends,
    paretoOk: sOk,
    valid: sOk,
    canonicalKey: canonicalGeometryKey(doc, layout),
    ...(opts.desc !== undefined ? { desc: opts.desc } : {}),
  };

  if (opts.headEval !== undefined) {
    ev.paretoOk = checkParetoVsHead(ev, opts.headEval, cfg);
    ev.valid = ev.paretoOk;
  }
  return ev;
}

function comparePriority(a: CandidateEval, b: CandidateEval): number {
  return (
    a.flowReversals - b.flowReversals ||
    a.flowBends - b.flowBends ||
    b.alignedTwins - a.alignedTwins ||
    roundTo(a.railLen, 6) - roundTo(b.railLen, 6) ||
    roundTo(a.y1, 9) - roundTo(b.y1, 9) ||
    cmpStr(a.canonicalKey, b.canonicalKey)
  );
}

function classifyDecider(pool: readonly CandidateEval[]): string {
  if (pool.length <= 1) return 'single_candidate';
  let cur = pool;
  const filterMin = (fn: (e: CandidateEval) => number) => {
    const m = Math.min(...cur.map(fn));
    cur = cur.filter((e) => fn(e) === m);
  };
  filterMin((e) => e.flowReversals);
  filterMin((e) => e.flowBends);
  if (cur.length === 1) return 'priority_1_flow';
  filterMin((e) => -e.alignedTwins);
  if (cur.length === 1) return 'priority_2_twins';
  filterMin((e) => roundTo(e.railLen, 6));
  if (cur.length === 1) return 'priority_3_rail_len';
  filterMin((e) => roundTo(e.y1, 9));
  return cur.length === 1 ? 'priority_4_y1' : 'priority_5_canonical';
}

export interface SelectOptions {
  twins?: readonly TwinPair[];
  mainFlow?: MainFlowResult;
  scopeBlocks?: readonly string[];
  scopeParent?: string | null;
  cfg?: RuleConfig;
}

/** Executes the locked Stage 1b Pareto No-Regression Selection Rule over a candidate pool. */
export function selectCandidate(
  doc: DavDocument,
  candidates: readonly CandidateInput[],
  headCandidate: CandidateInput,
  opts: SelectOptions = {},
): SelectionResult {
  const cfg = opts.cfg ?? DEFAULT_RULE_CONFIG;
  const twins = opts.twins ?? detectSiblingTwins(doc, cfg);
  const headAlignedTwins = twins.filter((t) =>
    isTwinAligned(headCandidate.layout, t.a, t.b, cfg.twinAlignTolPx),
  );
  const mf = opts.mainFlow ?? extractMainFlow(doc);
  const mfEdges = opts.scopeBlocks
    ? projectMainFlowToBlocks(doc, mf, opts.scopeBlocks, opts.scopeParent ?? null)
    : mf.blockEdges;
  const evalOne = (c: CandidateInput, headEval?: CandidateEval): CandidateEval =>
    evaluateCandidate(doc, c.id, c.layout, c.crossings, c.railBends, c.railLen, {
      railLeft: c.railLeft ?? 0,
      twins,
      headAlignedTwins,
      mainFlowBlockEdges: mfEdges,
      ...(opts.scopeBlocks ? { scopeBlocks: opts.scopeBlocks } : {}),
      ...(headEval ? { headEval } : {}),
      ...(c.desc !== undefined ? { desc: c.desc } : {}),
      cfg,
    });

  const headEval = evalOne(headCandidate);
  headEval.paretoOk = true;
  headEval.valid = true;

  const evalList: CandidateEval[] = [headEval];
  const seenCids = new Set<string>([headEval.cid]);
  for (const c of candidates) {
    if (seenCids.has(c.id)) continue;
    seenCids.add(c.id);
    evalList.push(evalOne(c, headEval));
  }

  const valid = evalList.filter((e) => e.valid);
  const beatsMargin = (e: CandidateEval) => e.y1 < headEval.y1 - cfg.margin - 1e-12;
  const validByScore = [...valid].sort(
    (a, b) => roundTo(a.y1, 9) - roundTo(b.y1, 9) || comparePriority(a, b),
  );
  const best = validByScore[0] ?? headEval;

  const makeResult = (
    selected: CandidateEval,
    changedFromHead: boolean,
    reason: SelectionResult['reason'],
    remainingInMargin: number,
    decidedBy: string,
  ): SelectionResult => ({
    selectedId: selected.cid,
    selected,
    head: headEval,
    changedFromHead,
    reason,
    remainingInMargin,
    decidedBy,
  });

  if (!valid.some((e) => e.cid !== headEval.cid && beatsMargin(e)) || !beatsMargin(best)) {
    return makeResult(headEval, false, 'within_margin_keep_head', 0, 'keep_head_within_margin');
  }

  const marginPool = validByScore
    .filter((e) => e.y1 <= best.y1 + cfg.margin + 1e-12 && beatsMargin(e))
    .sort(comparePriority);
  const winner = marginPool[0] ?? headEval;
  return makeResult(
    winner,
    winner.canonicalKey !== headEval.canonicalKey,
    'beat_head_beyond_margin',
    marginPool.length,
    classifyDecider(marginPool),
  );
}
