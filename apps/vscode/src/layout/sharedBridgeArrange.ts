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
  areGroupMembersAligned,
  bboxSize,
  directChildrenOfParent,
  LAYOUT_NESTED_H_GAP,
  LAYOUT_NESTED_V_GAP,
  LAYOUT_TOP_H_GAP,
  LAYOUT_TOP_V_GAP,
  normalizeOrigin,
  pushOverlappingSiblings,
  shiftSubtree,
  stampBlockAt,
} from './layoutGeom';
import {
  buildDocArrangeIndex,
  canReshapeLeafToCols,
  type DocArrangeIndex,
  geoSignature,
  isBetterHardMeasure,
  isBetterOptMeasure,
  itemRect,
  measureBridgeDims,
  passesStrictPareto,
  reshapeSharedLeafGroup,
  respectsExternalOuterEdges,
  shapeOptionsForBridge,
} from './leafReshape';
import {
  bottomOf,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  ORIGIN,
  type Rect,
  rightOf,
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
  classifyZoneRoles,
  findSharedBridgesForPairs,
  type PairedSharedBridges,
  type PairSetSpec,
  type ScopeZoneRoles,
  wedgingBridgeExemptionsOf,
} from './zoneRoles';

const MAX_OPT_ROUTES = 3;
const MAX_HARD_ROUTES = 3;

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

// ---------------------------------------------------------------------------
// Candidate Generation for Paired Groups + Shared Twin Bridges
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

  // Check whether `parId` or any of its direct child groups carry `mount: border` nodes,
  // whose left/top overhang margins must be preserved when shrinking `parId` tightly.
  const scopeHasBorderMounts =
    parId !== null &&
    idx.hasBorderMounts &&
    doc.nodes.some(
      (n) =>
        n.mount === 'border' &&
        (n.parentId === parId || (n.parentId !== undefined && allSibs.includes(n.parentId))),
    );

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
      if (scopeHasBorderMounts) {
        // Tighten `parId`'s right/bottom frame without collapsing its left/top border-mount margin.
        const pr = trial.groups[parId];
        const pm = idx.groupById.get(parId);
        if (pr && pm) {
          const chIds = directChildrenOfParent(doc, trial, parId);
          let maxR = Number.NEGATIVE_INFINITY;
          let maxB = Number.NEGATIVE_INFINITY;
          for (const cid of chIds) {
            const cr = itemRect(trial, idx, cid);
            if (!cr) continue;
            if (rightOf(cr) > maxR) maxR = rightOf(cr);
            if (bottomOf(cr) > maxB) maxB = bottomOf(cr);
          }
          if (Number.isFinite(maxR) && Number.isFinite(maxB)) {
            const minW = zoneMinWidth(pm.label, Boolean(pm.icon));
            const nextW = Math.max(minW, Math.ceil(maxR + GROUP_PADDING - pr.x));
            const hdrH = groupHeaderHeight(pm.label, nextW, Boolean(pm.icon));
            const nextH = Math.max(
              hdrH + GROUP_PADDING * 2,
              Math.ceil(maxB + GROUP_PADDING - pr.y),
            );
            const grew = nextW > pr.width + 0.5 || nextH > pr.height + 0.5;
            pr.width = nextW;
            pr.height = nextH;
            const grandPar = pm.parentId ?? null;
            if (grew) {
              pushOverlappingSiblings(doc, trial, grandPar, new Set([parId]), 'y', {
                idx: idx.tree,
                externalIn: grandPar === null ? rootRoles.externalIn : undefined,
                externalOut: grandPar === null ? rootRoles.externalOut : undefined,
              });
            }
            if (grandPar !== null) {
              adjustEnclosingAncestors(doc, trial, grandPar, {
                idx: idx.tree,
                allowShrink: false,
                externalIn: rootRoles.externalIn,
                externalOut: rootRoles.externalOut,
              });
            }
          }
        }
      } else {
        adjustEnclosingAncestors(doc, trial, parId, {
          idx: idx.tree,
          allowShrink: true,
          externalIn: rootRoles.externalIn,
          externalOut: rootRoles.externalOut,
        });
      }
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

  // Determine container inner origin (preserving border-mount clearance when present).
  let innerX = ORIGIN.x;
  let innerY = ORIGIN.y;
  if (parId !== null) {
    const pr = cur.groups[parId];
    const pm = idx.groupById.get(parId);
    if (pr && pm) {
      innerX = pr.x + GROUP_PADDING;
      innerY = pr.y + groupHeaderHeight(pm.label, pr.width, Boolean(pm.icon)) + GROUP_PADDING;
      if (scopeHasBorderMounts && allSibs.length > 0) {
        let minSibX = Number.POSITIVE_INFINITY;
        let minSibY = Number.POSITIVE_INFINITY;
        for (const sid of allSibs) {
          const sr = itemRect(cur, idx, sid);
          if (!sr) continue;
          if (sr.x < minSibX) minSibX = sr.x;
          if (sr.y < minSibY) minSibY = sr.y;
        }
        if (Number.isFinite(minSibX)) innerX = Math.max(innerX, minSibX);
        if (Number.isFinite(minSibY)) innerY = Math.max(innerY, minSibY);
      }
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

      // Family 4: Col-paired + Vertical/Compact Side OR Horizontal Footer
      // 4a: Right-side (`[m0 / m1 / ...] | [S_side] | [down]`): supports 1..3-col compact grids
      // and both vertically-centered and top-aligned placement beside stacked 3+ paired members.
      const sideColsList = [...vertColsList];
      if (orderedMembers.length >= 3) {
        const bNodes = idx.directNonMountNodes.get(bridgeId)?.length ?? 0;
        if (bNodes >= 4) {
          const c3 = Math.min(3, bNodes - 1);
          if (!sideColsList.includes(c3) && canReshapeLeafToCols(idx, bridgeId, c3)) {
            sideColsList.push(c3);
          }
        }
      }
      for (const vCols of sideColsList) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        // Preserve existing vertical spacing between already column-aligned members (e.g. border-mount clearance).
        let effVGap = vGap;
        if (orderedMembers.length >= 2) {
          const r0 = cur.groups[orderedMembers[0] as string];
          const r1 = cur.groups[orderedMembers[1] as string];
          if (r0 && r1 && Math.abs(r0.x - r1.x) <= tol) {
            const curStep = Math.min(
              ...orderedMembers.slice(1).map((id, i) => {
                const prev = cur.groups[orderedMembers[i] as string];
                const next = cur.groups[id];
                return prev && next ? next.y - (prev.y + prev.height) : vGap;
              }),
            );
            if (curStep > vGap && curStep <= 60) effVGap = curStep;
          }
        }
        const memberYs: number[] = [];
        let curY = innerY;
        for (let mi = 0; mi < orderedMembers.length; mi++) {
          memberYs.push(curY);
          curY += baseMemberRect(orderedMembers[mi] as string).height + effVGap;
        }
        const pairBot = curY - effVGap;
        const pairH = pairBot - innerY;
        const sX = coreX + m0Dim.width + hGap;
        const centerSY = innerY + Math.max(0, Math.round((pairH - sDim.height) / 2));
        const sYs =
          orderedMembers.length >= 3 && Math.abs(centerSY - innerY) > 8
            ? [centerSY, innerY]
            : [centerSY];
        const upY = innerY + Math.max(0, Math.round((pairH - upH) / 2));

        for (const sY of sYs) {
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

      // Family 4a: Col-paired + Right-Side (`[m0 / m1 / ...] | [S_side]`)
      const sideColsB = [...vertColsList];
      if (orderedMembers.length >= 3) {
        const bNodes = idx.directNonMountNodes.get(bridgeId)?.length ?? 0;
        if (bNodes >= 4) {
          const c3 = Math.min(3, bNodes - 1);
          if (!sideColsB.includes(c3) && canReshapeLeafToCols(idx, bridgeId, c3)) {
            sideColsB.push(c3);
          }
        }
      }
      for (const vCols of sideColsB) {
        const sDim = measureBridgeDims(idx, cur, bridgeId, vCols);
        for (const ax of colAnchorXs) {
          let curY = anchorMinY;
          const mYs: number[] = [];
          for (let mi = 0; mi < orderedMembers.length; mi++) {
            mYs.push(curY);
            curY += baseMemberRect(orderedMembers[mi] as string).height + vGap;
          }
          const pairH = curY - vGap - anchorMinY;
          const sX = ax + m0Dim.width + hGap;
          const centerSY = anchorMinY + Math.max(0, Math.round((pairH - sDim.height) / 2));
          const sYs =
            orderedMembers.length >= 3 && Math.abs(centerSY - anchorMinY) > 8
              ? [centerSY, anchorMinY]
              : [centerSY];
          for (const sY of sYs) {
            const trial = cloneLayout(cur);
            for (let mi = 0; mi < orderedMembers.length; mi++) {
              placeMemberAt(
                trial,
                idx,
                orderedMembers[mi] as string,
                ax,
                mYs[mi] as number,
                tplBlocks,
              );
            }
            placeBridgeAt(doc, trial, idx, bridgeId, vCols, sX, sY);
            finalizeAndRecord('col-side', trial, [bridgeId], lockedCore, 'x', true);
          }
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
    // pre-screen rejecting rail-length growth and noise-only moves before routing <= 3 finalists.
    const baseEst = estimate(cur, estStruct);
    const promising = cands.filter(
      (c) =>
        c.estLen <= baseEst.estLen + 1.5 &&
        (c.estY1 < baseEst.estY1 * 0.985 - 0.04 ||
          (c.estY1 <= baseEst.estY1 + 0.1 &&
            (c.area < baseArea * 0.9 ||
              c.arDist < baseArDist - 0.05 ||
              c.estLen < baseEst.estLen - 5.0))),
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
    // Include best opposite-axis candidate from `promising` (row-paired vs col-paired)
    // so an over-optimistic fastEstimator score on one axis never starves the other axis.
    addFin(promising.find((c) => isRowFam(c.family) !== isRowFam(top.family)));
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
