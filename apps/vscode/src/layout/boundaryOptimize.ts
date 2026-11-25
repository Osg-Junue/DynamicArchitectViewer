import type { DavDocument } from '../model/types';
import { applyBorderMounts } from './borderMount';
import {
  buildEstEntryFromDoc,
  estimate,
  type PreparedEstStructure,
  prepareStructure,
} from './fastEstimator';
import {
  adjustEnclosingAncestors,
  bboxSize,
  LAYOUT_NESTED_H_GAP,
  LAYOUT_NESTED_V_GAP,
  LAYOUT_TOP_H_GAP,
  LAYOUT_TOP_V_GAP,
  normalizeOrigin,
  pushOverlappingSiblings,
} from './layoutGeom';
import {
  buildDocArrangeIndex,
  canReshapeLeafToCols,
  computePeerStats,
  geoSignature,
  isBetterOptMeasure,
  MAX_LEAF_RESHAPE_NODES,
  measureBridgeDims,
  passesStrictPareto,
  reorderLeafGroupInPlace,
  reshapeSharedLeafGroup,
  respectsRootExternalBoundaries,
  shapeOptionsForBridge,
} from './leafReshape';
import {
  bottomOf,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  ORIGIN,
  rightOf,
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
} from './selectionRule';
import { classifyAllZoneRoles, classifyZoneRoles, wedgingBridgeExemptionsOf } from './zoneRoles';

const MAX_FOUNDATION_ROUTES = 2;
const MAX_EXT_ROUTES = 2;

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

// ---------------------------------------------------------------------------
// 1. Non-Twin `shared-foundation` Reshaping
// ---------------------------------------------------------------------------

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

    const ps = computePeerStats(doc, cur, idx, scopeId, groupId);
    if (ps.pCnt < 2) continue;

    const tryHoriz =
      gr.height > gr.width * 1.1 &&
      (ps.peerSpanX > ps.peerSpanY * 1.1 || gr.height / Math.max(1, gr.width) >= 1.8);
    const tryVert = gr.width > gr.height * 1.8 && ps.peerSpanY > ps.peerSpanX * 1.3;

    const colOptions: number[] = [];
    if (tryHoriz)
      colOptions.push(...shapeOptionsForBridge(idx, groupId, 'horiz').filter((c) => c > 0));
    if (tryVert)
      colOptions.push(...shapeOptionsForBridge(idx, groupId, 'vert').filter((c) => c > 0));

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

    // Candidate A: Zero-resize in-place peer-barycenter/crossing-minimizing node reorder.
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
                est.estLen <= baseEst.estLen + 1.5 &&
                (est.estCross < baseEst.estCross || est.estY1 < baseEst.estY1 * 0.985 - 0.04)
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
          est.estLen <= baseEst.estLen + 1.5 &&
          (est.estY1 < baseEst.estY1 * 0.985 - 0.04 ||
            (est.estY1 <= baseEst.estY1 + 0.25 &&
              (area < baseArea * 0.9 ||
                arDist < baseArDist - 0.05 ||
                est.estLen < baseEst.estLen - 5.0)));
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
// 2. Active `external-in` / `external-out` Leaf Boundary Optimization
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

    const ps = computePeerStats(doc, cur, idx, scopeId, groupId);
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
        est.estLen > baseEst.estLen + 1.5 ||
        (est.estY1 >= baseEst.estY1 * 0.985 - 0.04 &&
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
