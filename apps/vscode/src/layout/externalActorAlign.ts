import type { DavDocument, DavGroup } from '../model/types';
import { analyzeFlow } from './flow';
import { crossingsOf, linksOf, segmentsOf } from './links';
import {
  bottomOf,
  GROUP_PADDING,
  type Layout,
  NODE_SIZE,
  overlapsGap,
  type Rect,
  rightOf,
  STATION_CENTER,
} from './metrics';
import { LEVEL_CLEAR_GROUP, LEVEL_CLEAR_NODE } from './renderChoose';
import {
  addToMapSet,
  checkStructure,
  cloneLayout,
  DEFAULT_RULE_CONFIG,
  extractMainFlow,
  flowViolTuple,
} from './selectionRule';
import { HORIZONTAL_CLEARANCE } from './zoneBlocks';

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
  const addEdge = (from: string, to: string, bidir: boolean): void => {
    if (from === to) return;
    addToMapSet(peersOf, from, to);
    addToMapSet(peersOf, to, from);
    addToMapSet(inPeersOf, to, from);
    if (bidir) {
      addToMapSet(inPeersOf, from, to);
      bidirectionalPairs.add(from < to ? `${from}\0${to}` : `${to}\0${from}`);
    } else {
      directedOneWay.add(`${from}\0${to}`);
    }
  };
  for (const s of doc.steps) {
    for (const a of s.animations) addEdge(a.from, a.to, a.direction === 'bidirectional');
    for (const st of s.statics) addEdge(st.from, st.to, st.direction === 'bidirectional');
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

    const beforeCross = crossingsOf(segmentsOf(links, live));
    const [beforeRev, beforeBend] = flowViolTuple(doc, live, mfEdges);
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
      const [afterRev, afterBend] = flowViolTuple(doc, trial, mfEdges);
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
