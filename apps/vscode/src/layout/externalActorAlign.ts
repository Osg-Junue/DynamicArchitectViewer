import type { DavDocument, DavGroup } from '../model/types';
import { topLevelGroups } from '../model/zones';
import { analyzeFlow, countCorridorIntrusions, primaryCorridors, primaryStepsOf } from './flow';
import { areGroupMembersAligned, getLayoutTreeIndex, shiftSubtree } from './layoutGeom';
import { crossingsOf, linksOf, segmentsOf } from './links';
import {
  bottomOf,
  GROUP_PADDING,
  type Layout,
  NODE_SIZE,
  ORIGIN,
  overlapsGap,
  type Rect,
  rightOf,
  STATION_CENTER,
} from './metrics';
import { LEVEL_CLEAR_GROUP, LEVEL_CLEAR_NODE } from './renderChoose';
import type { RailEvaluator, RailMeasure } from './routerHook';
import {
  addToMapSet,
  checkStructure,
  cloneLayout,
  DEFAULT_RULE_CONFIG,
  detectSiblingTwins,
  extractMainFlow,
  flowViolTuple,
  yardstickY1,
} from './selectionRule';
import { HORIZONTAL_CLEARANCE } from './zoneBlocks';
import { wedgingBridgeExemptionsOf } from './zoneRoles';

type OuterSide = 'right' | 'top' | 'bottom';

function manhattanLenToPeers(r: Rect, peers: readonly Rect[]): number {
  const cx = r.x + r.width / 2;
  const cy = r.y + STATION_CENTER;
  let sum = 0;
  for (const p of peers) {
    sum += Math.abs(cx - (p.x + p.width / 2)) + Math.abs(cy - (p.y + STATION_CENTER));
  }
  return sum;
}

/**
 * Pure-geometry post-selection pass that relocates stranded ungrouped external actors
 * to clean outer-edge slots (`RIGHT` / `TOP` / `BOTTOM`) beside their sole target zone.
 */
export function alignExternalActors(doc: DavDocument, layout: Layout): Layout {
  if (doc.groups.length < 2) return layout;

  const groupById = new Map<string, DavGroup>(doc.groups.map((g) => [g.id, g]));
  const topGroupIds = doc.groups
    .filter((g) => g.parentId === undefined && layout.groups[g.id] !== undefined)
    .map((g) => g.id);
  const freeNodeIds = doc.nodes
    .filter(
      (n) => n.parentId === undefined && n.mount !== 'border' && layout.nodes[n.id] !== undefined,
    )
    .map((n) => n.id);
  if (topGroupIds.length < 2 || freeNodeIds.length === 0) return layout;

  const nodeTopGroup = new Map<string, string | null>();
  for (const n of doc.nodes) {
    let cur = n.parentId;
    let top: string | null = null;
    while (cur !== undefined) {
      top = cur;
      cur = groupById.get(cur)?.parentId;
    }
    nodeTopGroup.set(n.id, top);
  }

  const peersOf = new Map<string, Set<string>>();
  const inPeersOf = new Map<string, Set<string>>();
  const directedOneWay = new Set<string>();
  const bidirectionalPairs = new Set<string>();
  const primarySteps = primaryStepsOf(doc);
  const hasTwoStage = primarySteps !== doc.steps;
  const primaryTouch = hasTwoStage ? new Set<string>() : undefined;
  const recordDir = (from: string, to: string, bidir: boolean): void => {
    if (from === to) return;
    addToMapSet(inPeersOf, to, from);
    if (bidir) {
      addToMapSet(inPeersOf, from, to);
      bidirectionalPairs.add(from < to ? `${from}\0${to}` : `${to}\0${from}`);
    } else {
      directedOneWay.add(`${from}\0${to}`);
    }
  };
  for (const s of doc.steps) {
    const isPriStep = !hasTwoStage || !s.secondary;
    for (const a of s.animations) {
      if (a.from === a.to) continue;
      addToMapSet(peersOf, a.from, a.to);
      addToMapSet(peersOf, a.to, a.from);
      if (isPriStep) {
        primaryTouch?.add(a.from);
        primaryTouch?.add(a.to);
        recordDir(a.from, a.to, a.direction === 'bidirectional');
      }
    }
    for (const st of s.statics) {
      if (st.from === st.to) continue;
      addToMapSet(peersOf, st.from, st.to);
      addToMapSet(peersOf, st.to, st.from);
      if (isPriStep) {
        primaryTouch?.add(st.from);
        primaryTouch?.add(st.to);
        recordDir(st.from, st.to, st.direction === 'bidirectional');
      }
    }
  }
  if (hasTwoStage && primaryTouch) {
    for (const s of doc.steps) {
      if (!s.secondary) continue;
      for (const a of s.animations) {
        if (!primaryTouch.has(a.from) || !primaryTouch.has(a.to)) {
          recordDir(a.from, a.to, a.direction === 'bidirectional');
        }
      }
      for (const st of s.statics) {
        if (!primaryTouch.has(st.from) || !primaryTouch.has(st.to)) {
          recordDir(st.from, st.to, st.direction === 'bidirectional');
        }
      }
    }
  }

  const hasOneWayOutgoingOther = (nodeId: string, excludeId: string): boolean => {
    for (const p of peersOf.get(nodeId) ?? []) {
      if (p === excludeId) continue;
      const pk = nodeId < p ? `${nodeId}\0${p}` : `${p}\0${nodeId}`;
      if (
        !bidirectionalPairs.has(pk) &&
        directedOneWay.has(`${nodeId}\0${p}`) &&
        !directedOneWay.has(`${p}\0${nodeId}`)
      ) {
        return true;
      }
    }
    return false;
  };

  const sepTol = DEFAULT_RULE_CONFIG.blockSepTolPx;
  const flowAnalysis = analyzeFlow(doc);
  const eligible: Array<{ id: string; topG: string; peers: string[] }> = [];

  for (const uid of freeNodeIds) {
    const pset = peersOf.get(uid);
    if (!pset || pset.size === 0) continue;
    const peers = [...pset];
    const tgs = new Set(peers.map((p) => nodeTopGroup.get(p) ?? null));
    if (tgs.size !== 1 || tgs.has(null)) continue;
    const soleTopG = [...tgs][0] as string;
    const gr = layout.groups[soleTopG];
    if (!gr) continue;
    if (
      !topGroupIds.some(
        (og) =>
          og !== soleTopG &&
          layout.groups[og] &&
          rightOf(layout.groups[og] as Rect) <= gr.x + sepTol,
      )
    ) {
      continue;
    }

    const zStage = flowAnalysis.zoneStage.get(soleTopG) ?? 0;
    const hasIncoming = (inPeersOf.get(uid)?.size ?? 0) > 0;
    let solePeerNonEntry = false;
    if (peers.length === 1) {
      const tid = peers[0] as string;
      const tr = layout.nodes[tid];
      if (tr) {
        solePeerNonEntry =
          tr.x - gr.x > rightOf(gr) - rightOf(tr) + sepTol || !hasOneWayOutgoingOther(tid, uid);
      }
    }
    if (zStage >= 2 || hasIncoming || solePeerNonEntry)
      eligible.push({ id: uid, topG: soleTopG, peers });
  }
  if (eligible.length === 0) return layout;

  eligible.sort((a, b) => {
    const ra = layout.nodes[a.id] as Rect;
    const rb = layout.nodes[b.id] as Rect;
    return ra.y - rb.y || ra.x - rb.x;
  });

  const links = linksOf(doc);
  const mfEdges = extractMainFlow(doc).blockEdges;
  const rightBiasTol = NODE_SIZE.width - NODE_SIZE.height;
  const minSaving = NODE_SIZE.width * 2;
  let out: Layout | null = null;

  for (const item of eligible) {
    const live: Layout = out ?? layout;
    const ru = live.nodes[item.id] as Rect;
    const gr = live.groups[item.topG] as Rect;
    const peerRects = item.peers
      .map((p) => live.nodes[p])
      .filter((r): r is Rect => r !== undefined);
    if (peerRects.length === 0) continue;

    const curLen = manhattanLenToPeers(ru, peerRects);
    const meanPx = Math.round(peerRects.reduce((s, r) => s + r.x, 0) / peerRects.length);
    const meanPy = Math.round(peerRects.reduce((s, r) => s + r.y, 0) / peerRects.length);
    const rightX = Math.round(rightOf(gr) + HORIZONTAL_CLEARANCE);
    const topY = Math.round(gr.y - HORIZONTAL_CLEARANCE - ru.height);
    const botY = Math.round(bottomOf(gr) + HORIZONTAL_CLEARANCE);

    const rawSlots: Array<{ x: number; y: number; side: OuterSide }> = [];
    const seenSlot = new Set<string>();
    const pushSlot = (x: number, y: number, side: OuterSide): void => {
      if (x < 0 || y < 0) return;
      const k = `${x},${y},${side}`;
      if (!seenSlot.has(k)) {
        seenSlot.add(k);
        rawSlots.push({ x, y, side });
      }
    };

    for (const y of [meanPy, ...peerRects.map((r) => Math.round(r.y))])
      pushSlot(rightX, y, 'right');
    for (const x of [meanPx, ...peerRects.map((r) => Math.round(r.x))]) {
      pushSlot(x, topY, 'top');
      pushSlot(x, botY, 'bottom');
    }
    let hasRightLanePeer = false;
    for (const otherId of freeNodeIds) {
      const ro = otherId !== item.id ? live.nodes[otherId] : undefined;
      if (ro && Math.abs(ro.x - rightX) <= GROUP_PADDING) {
        hasRightLanePeer = true;
        pushSlot(rightX, Math.round(ro.y - LEVEL_CLEAR_NODE - ru.height), 'right');
        pushSlot(rightX, Math.round(bottomOf(ro) + LEVEL_CLEAR_NODE), 'right');
      }
    }

    const isSlotClear = (cand: Rect): boolean =>
      topGroupIds.every(
        (gid) =>
          !live.groups[gid] || !overlapsGap(cand, live.groups[gid] as Rect, LEVEL_CLEAR_GROUP),
      ) &&
      freeNodeIds.every(
        (oid) =>
          oid === item.id ||
          !live.nodes[oid] ||
          !overlapsGap(cand, live.nodes[oid] as Rect, LEVEL_CLEAR_NODE),
      );

    const exemptions = wedgingBridgeExemptionsOf(doc);
    const beforeCross = crossingsOf(segmentsOf(links, live));
    const [beforeRev, beforeBend] = flowViolTuple(
      doc,
      live,
      mfEdges,
      DEFAULT_RULE_CONFIG,
      exemptions,
    );
    type ValidCand = {
      trial: Layout;
      side: OuterSide;
      len: number;
      cross: number;
      alignDist: number;
    };
    const valid: ValidCand[] = [];

    for (const slot of rawSlots) {
      const candRect: Rect = { x: slot.x, y: slot.y, width: ru.width, height: ru.height };
      const newLen = manhattanLenToPeers(candRect, peerRects);
      if (curLen - newLen < minSaving || !isSlotClear(candRect)) continue;
      const trial = cloneLayout(live);
      trial.nodes[item.id] = candRect;
      if (checkStructure(doc, trial).length !== 0) continue;
      const afterCross = crossingsOf(segmentsOf(links, trial));
      if (afterCross > beforeCross) continue;
      const [afterRev, afterBend] = flowViolTuple(
        doc,
        trial,
        mfEdges,
        DEFAULT_RULE_CONFIG,
        exemptions,
      );
      if (afterRev > beforeRev || (afterRev === beforeRev && afterBend > beforeBend)) continue;
      valid.push({
        trial,
        side: slot.side,
        len: newLen,
        cross: afterCross,
        alignDist: Math.abs(slot.x - meanPx) + Math.abs(slot.y - meanPy),
      });
    }
    if (valid.length === 0) continue;

    valid.sort((a, b) => a.len - b.len || a.cross - b.cross || a.alignDist - b.alignDist);
    let chosen = valid[0] as ValidCand;
    const targetOnRightEdge = peerRects.every(
      (pr) => rightOf(gr) - rightOf(pr) <= GROUP_PADDING + sepTol,
    );
    if ((targetOnRightEdge || hasRightLanePeer) && chosen.side !== 'right') {
      const rightBest = valid.find(
        (c) => c.side === 'right' && c.len <= chosen.len + rightBiasTol && c.cross <= chosen.cross,
      );
      if (rightBest) chosen = rightBest;
    }
    out = chosen.trial;
  }

  return out ?? layout;
}

function buildTopBlockOwners(
  doc: DavDocument,
  groupById: ReadonlyMap<string, DavGroup>,
): Map<string, string> {
  const owners = new Map<string, string>();
  const topOf = (gid: string): string => {
    let cur = gid;
    for (let p = groupById.get(cur)?.parentId; p !== undefined; p = groupById.get(cur)?.parentId) {
      cur = p;
    }
    return cur;
  };
  for (const g of doc.groups) owners.set(g.id, topOf(g.id));
  for (const n of doc.nodes) {
    owners.set(n.id, n.parentId !== undefined ? topOf(n.parentId) : n.id);
  }
  return owners;
}

function collectTopBlockRects(doc: DavDocument, layout: Layout): Map<string, Rect> {
  const rects = new Map<string, Rect>();
  for (const g of topLevelGroups(doc.groups)) {
    const r = layout.groups[g.id];
    if (r) rects.set(g.id, r);
  }
  for (const n of doc.nodes) {
    if (n.parentId === undefined && n.mount !== 'border') {
      const r = layout.nodes[n.id];
      if (r) rects.set(n.id, r);
    }
  }
  return rects;
}

function railNoWorse(after: RailMeasure, base: RailMeasure, maxLenSlack: number): boolean {
  return (
    after.crossings <= base.crossings &&
    after.sharedCrossings <= base.sharedCrossings &&
    after.railBends <= base.railBends &&
    after.railLen <= base.railLen + maxLenSlack &&
    yardstickY1(after.crossings, after.railBends) <=
      yardstickY1(base.crossings, base.railBends) + 1e-6
  );
}

/**
 * Final strictly Pareto-gated boundary alignment polish:
 * 1. Relocates ungrouped external actors stranded strictly left of a group node feeding them
 *    via a primary forward transition to a clean right-edge slot beside that feeder group.
 * 2. Resolves small top-level primary corridor intrusions via bounded vertical clearance nudges
 *    (`<= 48 px`) or same-stage, same-column flush alignment (`<= 60 px`), skipping `like` and
 *    twin members so symmetry/alignment invariants stay exact.
 */
export function polishBoundaryAlignment(
  doc: DavDocument,
  layout: Layout,
  evaluator?: RailEvaluator,
  lockedGroups?: ReadonlySet<string>,
): Layout {
  if (doc.groups.length < 2) return layout;

  const idx = getLayoutTreeIndex(doc);
  const flow = analyzeFlow(doc);
  const owners = buildTopBlockOwners(doc, idx.groupById);
  const mfEdges = extractMainFlow(doc).blockEdges;
  const links = linksOf(doc);

  const countReversedPrimary = (lay: Layout): number => {
    let rev = 0;
    for (const c of flow.connections) {
      if (c.role !== 'primary') continue;
      const za = owners.get(c.from) ?? c.from;
      const zb = owners.get(c.to) ?? c.to;
      if (za === zb) continue;
      const ra = lay.nodes[c.from] ?? lay.groups[c.from];
      const rb = lay.nodes[c.to] ?? lay.groups[c.to];
      if (ra && rb && rb.x + rb.width / 2 <= ra.x + ra.width / 2) rev++;
    }
    return rev;
  };

  let cur = layout;
  let curMeasure: RailMeasure | undefined;
  const measureOf = (lay: Layout): RailMeasure | undefined =>
    evaluator ? evaluator(doc, lay) : undefined;

  // Pass 1: Relocate ungrouped external actors receiving a reversed primary edge from a group.
  const freeNodes = doc.nodes.filter(
    (n) => n.parentId === undefined && n.mount !== 'border' && cur.nodes[n.id] !== undefined,
  );
  if (freeNodes.length > 0) {
    const revSourcesByFree = new Map<string, Array<{ srcId: string; topG: string }>>();
    for (const c of flow.connections) {
      if (c.role !== 'primary') continue;
      const dst = idx.nodeById.get(c.to);
      if (!dst || dst.parentId !== undefined || dst.mount === 'border') continue;
      const srcTop = owners.get(c.from);
      if (!srcTop || !idx.groupById.has(srcTop)) continue;
      const rSrc = cur.nodes[c.from] ?? cur.groups[c.from];
      const rDst = cur.nodes[c.to];
      if (!rSrc || !rDst || rDst.x + rDst.width / 2 > rSrc.x + rSrc.width / 2) continue;
      const list = revSourcesByFree.get(c.to) ?? [];
      list.push({ srcId: c.from, topG: srcTop });
      revSourcesByFree.set(c.to, list);
    }

    if (revSourcesByFree.size > 0) {
      const topGroupIds = topLevelGroups(doc.groups)
        .map((g) => g.id)
        .filter((id) => cur.groups[id] !== undefined);
      const freeIds = freeNodes.map((n) => n.id);
      const orderedFree = [...revSourcesByFree.keys()].sort((a, b) => {
        const ra = cur.nodes[a] as Rect;
        const rb = cur.nodes[b] as Rect;
        return (
          ra.y - rb.y || ra.x - rb.x || (idx.declOrder.get(a) ?? 0) - (idx.declOrder.get(b) ?? 0)
        );
      });

      const exemptions = wedgingBridgeExemptionsOf(doc);
      for (const uid of orderedFree) {
        const sources = revSourcesByFree.get(uid) ?? [];
        const ru = cur.nodes[uid];
        if (!ru || sources.length === 0) continue;
        const beforeRevPri = countReversedPrimary(cur);
        const beforeCross = crossingsOf(segmentsOf(links, cur));
        const [beforeRev, beforeBend] = flowViolTuple(
          doc,
          cur,
          mfEdges,
          DEFAULT_RULE_CONFIG,
          exemptions,
        );

        const seenSlot = new Set<string>();
        const slots: Array<{ x: number; y: number }> = [];
        const addSlot = (x: number, y: number) => {
          if (x < ORIGIN.x || y < ORIGIN.y) return;
          const k = `${x},${y}`;
          if (!seenSlot.has(k)) {
            seenSlot.add(k);
            slots.push({ x, y });
          }
        };
        for (const { srcId, topG } of sources) {
          const gr = cur.groups[topG];
          const sr = cur.nodes[srcId];
          if (!gr || !sr) continue;
          const rightX = Math.round(rightOf(gr) + HORIZONTAL_CLEARANCE);
          addSlot(rightX, Math.round(sr.y));
          addSlot(rightX, Math.round(gr.y));
        }

        const isClear = (cand: Rect): boolean =>
          topGroupIds.every(
            (gid) =>
              !cur.groups[gid] || !overlapsGap(cand, cur.groups[gid] as Rect, LEVEL_CLEAR_GROUP),
          ) &&
          freeIds.every(
            (oid) =>
              oid === uid ||
              !cur.nodes[oid] ||
              !overlapsGap(cand, cur.nodes[oid] as Rect, LEVEL_CLEAR_NODE),
          );

        let best: {
          trial: Layout;
          measure?: RailMeasure;
          revPri: number;
          cross: number;
          len: number;
        } | null = null;
        for (const slot of slots) {
          const candRect: Rect = { x: slot.x, y: slot.y, width: ru.width, height: ru.height };
          if (!isClear(candRect)) continue;
          const trial = cloneLayout(cur);
          trial.nodes[uid] = candRect;
          if (checkStructure(doc, trial).length !== 0) continue;
          const afterRevPri = countReversedPrimary(trial);
          if (afterRevPri >= beforeRevPri) continue;
          const afterCross = crossingsOf(segmentsOf(links, trial));
          if (afterCross > beforeCross) continue;
          const [afterRev, afterBend] = flowViolTuple(
            doc,
            trial,
            mfEdges,
            DEFAULT_RULE_CONFIG,
            exemptions,
          );
          if (afterRev > beforeRev || (afterRev === beforeRev && afterBend > beforeBend)) continue;
          if (!curMeasure) curMeasure = measureOf(cur);
          const baseM = curMeasure;
          const trialM = measureOf(trial);
          if (baseM && trialM && !railNoWorse(trialM, baseM, 0.5)) continue;
          const len = trialM?.railLen ?? 0;
          if (
            !best ||
            afterRevPri < best.revPri ||
            (afterRevPri === best.revPri && afterCross < best.cross) ||
            (afterRevPri === best.revPri && afterCross === best.cross && len < best.len - 1e-6)
          ) {
            best = {
              trial,
              ...(trialM ? { measure: trialM } : {}),
              revPri: afterRevPri,
              cross: afterCross,
              len,
            };
          }
        }
        if (best) {
          cur = best.trial;
          curMeasure = best.measure;
        }
      }
    }
  }

  // Pass 2: Small bounded corridor intrusion nudges (vertical clearance or same-stage flush align).
  const initialRects = collectTopBlockRects(doc, cur);
  const corridors = primaryCorridors(flow, owners);
  let liveIntr = countCorridorIntrusions(corridors, initialRects);
  if (liveIntr === 0) return cur;

  const twins = detectSiblingTwins(doc);
  const twinTol = DEFAULT_RULE_CONFIG.twinAlignTolPx;
  const protectedGroups = new Set<string>(lockedGroups ?? []);
  const alignedTwinsBefore = twins.filter((t) => areGroupMembersAligned(cur, [t.a, t.b], twinTol));
  for (const t of twins) {
    protectedGroups.add(t.a);
    protectedGroups.add(t.b);
  }

  const intrudingIds = new Set<string>();
  for (const { a, b, allowed } of corridors) {
    const ra = initialRects.get(a);
    const rb = initialRects.get(b);
    if (!ra || !rb) continue;
    const minX = Math.min(ra.x + ra.width / 2, rb.x + rb.width / 2);
    const maxX = Math.max(ra.x + ra.width / 2, rb.x + rb.width / 2);
    const bandTop = Math.min(ra.y, rb.y);
    const bandBot = Math.max(bottomOf(ra), bottomOf(rb));
    for (const [zc, rc] of initialRects) {
      if (zc === a || zc === b || allowed.has(zc) || !idx.groupById.has(zc)) continue;
      if (protectedGroups.has(zc)) continue;
      const cx = rc.x + rc.width / 2;
      if (cx > minX && cx < maxX && rc.y < bandBot && bottomOf(rc) > bandTop) {
        intrudingIds.add(zc);
      }
    }
  }
  if (intrudingIds.size === 0) return cur;

  const orderedIntruders = [...intrudingIds].sort((a, b) => {
    const ra = cur.groups[a] as Rect;
    const rb = cur.groups[b] as Rect;
    return ra.y - rb.y || ra.x - rb.x || (idx.declOrder.get(a) ?? 0) - (idx.declOrder.get(b) ?? 0);
  });

  for (const zc of orderedIntruders) {
    const liveRects = collectTopBlockRects(doc, cur);
    const rc = liveRects.get(zc);
    if (!rc) continue;

    const deltas: Array<{ dx: number; dy: number }> = [];
    const seenDelta = new Set<string>();
    const addDelta = (dx: number, dy: number) => {
      if ((dx === 0 && dy === 0) || rc.x + dx < ORIGIN.x || rc.y + dy < ORIGIN.y) return;
      const k = `${dx},${dy}`;
      if (!seenDelta.has(k)) {
        seenDelta.add(k);
        deltas.push({ dx, dy });
      }
    };

    const stageC = flow.zoneStage.get(zc);
    for (const { a, b, allowed } of corridors) {
      if (zc === a || zc === b || allowed.has(zc)) continue;
      const ra = liveRects.get(a);
      const rb = liveRects.get(b);
      if (!ra || !rb) continue;
      const minX = Math.min(ra.x + ra.width / 2, rb.x + rb.width / 2);
      const maxX = Math.max(ra.x + ra.width / 2, rb.x + rb.width / 2);
      const bandTop = Math.min(ra.y, rb.y);
      const bandBot = Math.max(bottomOf(ra), bottomOf(rb));
      const cx = rc.x + rc.width / 2;
      if (!(cx > minX && cx < maxX && rc.y < bandBot && bottomOf(rc) > bandTop)) continue;

      // 1. Bounded vertical clearance lift / drop (`<= 48 px` overhang).
      const topOverhang = bottomOf(rc) - bandTop;
      if (topOverhang > 0 && topOverhang <= 48) {
        addDelta(0, -Math.ceil(topOverhang + 4));
      }
      const botOverhang = bandBot - rc.y;
      if (botOverhang > 0 && botOverhang <= 48) {
        addDelta(0, Math.ceil(botOverhang + 4));
      }

      // 2. Same-stage, same-width flush column alignment (`<= 60 px` horizontal nudge).
      for (const [ep, rEp] of [
        [a, ra],
        [b, rb],
      ] as const) {
        if (stageC === undefined || flow.zoneStage.get(ep) !== stageC) continue;
        if (bottomOf(rc) > rEp.y && bottomOf(rEp) > rc.y) continue;
        if (Math.abs(rc.width - rEp.width) > 32) continue;
        const dx = Math.round(rEp.x - rc.x);
        if (Math.abs(dx) > 0 && Math.abs(dx) <= 60) {
          addDelta(dx, 0);
        }
      }
    }
    if (deltas.length === 0) continue;

    const exemptions = wedgingBridgeExemptionsOf(doc);
    const [beforeRev, beforeBend] = flowViolTuple(
      doc,
      cur,
      mfEdges,
      DEFAULT_RULE_CONFIG,
      exemptions,
    );
    let best: {
      trial: Layout;
      measure?: RailMeasure;
      intr: number;
      y1: number;
      len: number;
      dist: number;
    } | null = null;

    for (const { dx, dy } of deltas) {
      const trial = cloneLayout(cur);
      shiftSubtree(trial, idx, zc, dx, dy);
      if (checkStructure(doc, trial).length !== 0) continue;
      const trialRects = collectTopBlockRects(doc, trial);
      const afterIntr = countCorridorIntrusions(corridors, trialRects);
      if (afterIntr >= liveIntr) continue;
      const [afterRev, afterBend] = flowViolTuple(
        doc,
        trial,
        mfEdges,
        DEFAULT_RULE_CONFIG,
        exemptions,
      );
      if (afterRev > beforeRev || (afterRev === beforeRev && afterBend > beforeBend)) continue;
      if (alignedTwinsBefore.some((t) => !areGroupMembersAligned(trial, [t.a, t.b], twinTol))) {
        continue;
      }
      if (!curMeasure) curMeasure = measureOf(cur);
      const baseM = curMeasure;
      const trialM = measureOf(trial);
      if (baseM && trialM && !railNoWorse(trialM, baseM, 1.0)) continue;
      const y1 = trialM ? yardstickY1(trialM.crossings, trialM.railBends) : 0;
      const len = trialM?.railLen ?? 0;
      const dist = Math.abs(dx) + Math.abs(dy);
      if (
        !best ||
        afterIntr < best.intr ||
        (afterIntr === best.intr && y1 < best.y1 - 1e-6) ||
        (afterIntr === best.intr && Math.abs(y1 - best.y1) <= 1e-6 && len < best.len - 1e-6) ||
        (afterIntr === best.intr &&
          Math.abs(y1 - best.y1) <= 1e-6 &&
          Math.abs(len - best.len) <= 1e-6 &&
          dist < best.dist)
      ) {
        best = {
          trial,
          ...(trialM ? { measure: trialM } : {}),
          intr: afterIntr,
          y1,
          len,
          dist,
        };
      }
    }

    if (best) {
      cur = best.trial;
      curMeasure = best.measure;
      liveIntr = best.intr;
      if (liveIntr === 0) break;
    }
  }

  return cur;
}
