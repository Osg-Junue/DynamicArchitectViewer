import { synthesizedConnections } from '../model/connections';
import type { DavConnection, DavDocument, DavGroup, DavStep, Direction } from '../model/types';
import { idPair, topLevelGroups, zoneOfGroups, zoneOfNodes } from '../model/zones';
import type { Rect } from './metrics';

/**
 * Returns non-secondary steps when the document has at least one `[secondary]` step AND at least
 * one non-secondary step with a valid inter-element connection; otherwise returns all `doc.steps`.
 */
export function primaryStepsOf(doc: Pick<DavDocument, 'steps'>): readonly DavStep[] {
  let hasSecondary = false;
  let hasPrimaryConn = false;
  for (const s of doc.steps) {
    if (s.secondary) {
      hasSecondary = true;
    } else if (
      !hasPrimaryConn &&
      (s.animations.some((a) => a.from !== a.to) || s.statics.some((st) => st.from !== st.to))
    ) {
      hasPrimaryConn = true;
    }
  }
  if (!hasSecondary || !hasPrimaryConn) return doc.steps;
  return doc.steps.filter((s) => !s.secondary);
}

/** Behavioral role of a connection for flow-driven layout and quality scoring. */
export type TransitionRole = 'primary' | 'return' | 'static';

export interface ClassifiedConnection {
  from: string;
  to: string;
  role: TransitionRole;
  direction: Direction;
}

export interface FlowAnalysis {
  /** Synthesized inter-node connections classified by step flow role (`primary` / `return` / `static`). */
  connections: ClassifiedConnection[];
  /** Keyed by unordered node pair (`a|b`) via `flowPairKey`. */
  byPair: Map<string, ClassifiedConnection>;
  /** Forward-oriented acyclic node pairs for column ranking (`primary` + safe `static`). */
  forwardEdges: ReadonlyArray<readonly [string, string]>;
  /** Whether the document (or filtered edge set) contains any animated transitions. */
  hasAnimate: boolean;
  /** Macro stage index (`0..k`) for each top-level block (top-level group or ungrouped node). */
  zoneStage: Map<string, number>;
  /** Top-level zones that serve cross-cutting `static`/monitoring/platform roles across stages. */
  auxiliaryZones: Set<string>;
  /** Directed `fromOwner->toOwner` keys where `primary` forward flow crosses from an upstream zone. */
  primaryZonePairs: Set<string>;
  /** Earliest connection-bearing step index (`0..activeStepCount-1`) where each unordered node pair (`flowPairKey`) appears. */
  pairFirstStep: ReadonlyMap<string, number>;
  /** Monotonic chronological order index of first appearance for each unordered node pair (`flowPairKey`). */
  pairFirstOrder?: ReadonlyMap<string, number>;
  /** Number of steps that contain at least one valid inter-node connection. */
  activeStepCount: number;
  /** Unordered `flowPairKey`s of `static` edges belonging to an egress/return chain back to an upstream primary ancestor. */
  egressReturnPairs?: ReadonlySet<string>;
  /** Non-primary nodes on a static egress/return chain mapped to their upstream primary anchor node. */
  egressAnchors?: ReadonlyMap<string, string>;
  /** Undirected adjacency of `primary` edges, used to keep lateral `static` links from distorting primary ranks. */
  primaryBackboneAdj?: ReadonlyMap<string, ReadonlySet<string>>;
  /** True when 2-stage `[secondary]` flow separation is active (at least one primary step has connections). */
  useTwoStage?: boolean;
  /** Unordered `flowPairKey`s appearing only in `[secondary]` steps when Stage 1 had only `static` edges. */
  secondaryOnlyPairs?: ReadonlySet<string>;
  /** Same-parent sibling `like` equivalence classes (`groupId -> members`), built directly from `doc.groups`. */
  likePeerMap?: ReadonlyMap<string, readonly string[]>;
}

/** Builds same-parent sibling `like` equivalence classes directly from `doc.groups` (zero circular imports). */
function buildLikeSiblingPeerMap(
  groups: readonly DavGroup[],
): Map<string, readonly string[]> | undefined {
  if (!groups.some((g) => g.like !== undefined)) return undefined;
  const byId = new Map(groups.map((g) => [g.id, g]));
  const isAnc = (anc: string, desc: string): boolean => {
    for (let p = byId.get(desc)?.parentId; p !== undefined; p = byId.get(p)?.parentId) {
      if (p === anc) return true;
    }
    return false;
  };
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (uf.get(r) !== undefined && uf.get(r) !== r) r = uf.get(r) as string;
    let c = x;
    while (c !== r) {
      const n = uf.get(c) as string;
      uf.set(c, r);
      c = n;
    }
    return r;
  };
  for (const g of groups) {
    if (g.like === undefined) continue;
    const t = byId.get(g.like);
    if (!t || t.id === g.id || t.parentId !== g.parentId) continue;
    if (isAnc(g.id, t.id) || isAnc(t.id, g.id)) continue;
    if (!uf.has(g.id)) uf.set(g.id, g.id);
    if (!uf.has(t.id)) uf.set(t.id, t.id);
    const ra = find(g.id);
    const rb = find(t.id);
    if (ra !== rb) uf.set(rb, ra);
  }
  if (uf.size === 0) return undefined;
  const buckets = new Map<string, string[]>();
  for (const g of groups) {
    if (!uf.has(g.id)) continue;
    const r = find(g.id);
    const list = buckets.get(r);
    if (list) list.push(g.id);
    else buckets.set(r, [g.id]);
  }
  const out = new Map<string, readonly string[]>();
  for (const members of buckets.values()) {
    if (members.length < 2) continue;
    for (const m of members) out.set(m, members);
  }
  return out.size > 0 ? out : undefined;
}

export const flowPairKey = (a: string, b: string): string => (a < b ? idPair(a, b) : idPair(b, a));

/**
 * Returns true when an auxiliary zone (`firstStep >= 2`) fires a `primary` alert back into a
 * non-auxiliary zone at the same or earlier macro stage; treated as a return/feedback link.
 */
export function isLateAuxAlert(
  conn: Pick<ClassifiedConnection, 'from' | 'to' | 'role'>,
  flow: Pick<FlowAnalysis, 'auxiliaryZones' | 'pairFirstStep' | 'zoneStage'>,
  owners: ReadonlyMap<string, string>,
): boolean {
  if (conn.role !== 'primary') return false;
  const za = owners.get(conn.from) ?? conn.from;
  const zb = owners.get(conn.to) ?? conn.to;
  if (za === zb) return false;
  const firstStep = flow.pairFirstStep.get(flowPairKey(conn.from, conn.to)) ?? 0;
  return (
    flow.auxiliaryZones.has(za) &&
    !flow.auxiliaryZones.has(zb) &&
    firstStep >= 2 &&
    (flow.zoneStage.get(za) ?? 0) >= (flow.zoneStage.get(zb) ?? 0)
  );
}

const compareId = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function blockOwnersOf(doc: Pick<DavDocument, 'groups' | 'nodes'>): {
  owners: Map<string, string>;
  blockIds: string[];
} {
  const zoneOf = zoneOfNodes(doc);
  const groupZone = zoneOfGroups(doc.groups);
  const topIds = new Set(topLevelGroups(doc.groups).map((g) => g.id));
  const owners = new Map<string, string>();
  const idSet = new Set<string>();

  for (const g of doc.groups) {
    const owner = groupZone.get(g.id) ?? g.id;
    owners.set(g.id, owner);
    if (topIds.has(g.id)) idSet.add(g.id);
  }
  for (const n of doc.nodes) {
    const z = zoneOf.get(n.id);
    const owner = z !== undefined && topIds.has(z) ? z : n.id;
    owners.set(n.id, owner);
    idSet.add(owner);
  }
  return { owners, blockIds: [...idSet].sort(compareId) };
}

function addAdj(adj: Map<string, Set<string>>, from: string, to: string): void {
  let set = adj.get(from);
  if (!set) {
    set = new Set();
    adj.set(from, set);
  }
  set.add(to);
}

/** Finds a shortest directed path from `start` to `target` in `adj`, or `undefined` if unreachable. */
export function findDirectedPath(
  adj: ReadonlyMap<string, Iterable<string>>,
  start: string,
  target: string,
): string[] | undefined {
  if (start === target) return [start];
  const prev = new Map<string, string>();
  const visited = new Set<string>([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (cur === undefined) continue;
    for (const next of adj.get(cur) ?? []) {
      if (visited.has(next)) continue;
      visited.add(next);
      prev.set(next, cur);
      if (next === target) {
        const path: string[] = [target];
        for (let p = prev.get(target); p !== undefined; p = prev.get(p)) path.push(p);
        return path.reverse();
      }
      queue.push(next);
    }
  }
  return undefined;
}

/** Returns whether `target` is reachable from `start` along directed adjacency `adj`. */
export const canReach = (
  adj: ReadonlyMap<string, ReadonlySet<string>>,
  start: string,
  target: string,
): boolean => findDirectedPath(adj, start, target) !== undefined;

/** Connected non-self primary zone corridor and the intermediate stages permitted inside it. */
export interface PrimaryCorridor {
  a: string;
  b: string;
  allowed: ReadonlySet<string>;
}

/** Builds inter-zone primary corridors and intermediate stage allowlists for intrusion checks. */
export function primaryCorridors(
  flow: FlowAnalysis,
  owners: ReadonlyMap<string, string>,
): PrimaryCorridor[] {
  const fwdZoneAdj = new Map<string, Set<string>>();
  const connected = new Map<string, readonly [string, string]>();
  for (const c of flow.connections) {
    if (c.role !== 'primary') continue;
    const za = owners.get(c.from) ?? c.from;
    const zb = owners.get(c.to) ?? c.to;
    if (za === zb) continue;
    if (flow.auxiliaryZones.has(za) || flow.auxiliaryZones.has(zb)) continue;
    const pk = flowPairKey(za, zb);
    if (!connected.has(pk)) connected.set(pk, [za, zb]);
    if ((flow.zoneStage.get(za) ?? 0) < (flow.zoneStage.get(zb) ?? 0)) {
      addAdj(fwdZoneAdj, za, zb);
    }
  }

  const allBlocks = [...new Set([...flow.zoneStage.keys(), ...owners.values()])];
  const corridors: PrimaryCorridor[] = [];
  for (const [a, b] of connected.values()) {
    const allowed = new Set<string>();
    for (const zc of allBlocks) {
      if (zc === a || zc === b || flow.auxiliaryZones.has(zc)) continue;
      if (
        (canReach(fwdZoneAdj, a, zc) && canReach(fwdZoneAdj, zc, b)) ||
        (canReach(fwdZoneAdj, b, zc) && canReach(fwdZoneAdj, zc, a))
      ) {
        allowed.add(zc);
      }
    }
    corridors.push({ a, b, allowed });
  }
  return corridors;
}

/** Counts non-intermediate blocks intruding horizontally and vertically in primary zone corridors. */
export function countCorridorIntrusions(
  corridors: readonly PrimaryCorridor[],
  rects: ReadonlyMap<string, Pick<Rect, 'x' | 'y' | 'width' | 'height'>>,
  rowOfBlock?: ReadonlyMap<string, number>,
): number {
  let intrusions = 0;
  for (const { a, b, allowed } of corridors) {
    const rowA = rowOfBlock?.get(a);
    const rowB = rowOfBlock?.get(b);
    if (rowA !== undefined && rowB !== undefined && rowA !== rowB) continue;
    const ra = rects.get(a);
    const rb = rects.get(b);
    if (!ra || !rb) continue;
    const ax = ra.x + ra.width / 2;
    const bx = rb.x + rb.width / 2;
    const minX = Math.min(ax, bx);
    const maxX = Math.max(ax, bx);
    const bandTop = Math.min(ra.y, rb.y);
    const bandBot = Math.max(ra.y + ra.height, rb.y + rb.height);
    for (const [zc, rc] of rects) {
      if (zc === a || zc === b || allowed.has(zc)) continue;
      if (rowOfBlock) {
        const rowC = rowOfBlock.get(zc);
        if (
          rowC !== undefined &&
          ((rowA !== undefined && rowC !== rowA) || (rowB !== undefined && rowC !== rowB))
        ) {
          continue;
        }
      }
      const cx = rc.x + rc.width / 2;
      if (cx > minX && cx < maxX && rc.y < bandBot && rc.y + rc.height > bandTop) {
        intrusions++;
      }
    }
  }
  return intrusions;
}

/**
 * Traces `doc.steps` chronologically to separate primary forward flows, return/feedback transitions,
 * and `static` structural links, then infers macro zone stages and auxiliary cross-cutting zones.
 */
export function analyzeFlow(
  doc: DavDocument,
  connections: readonly DavConnection[] = synthesizedConnections(doc),
): FlowAnalysis {
  const known = new Set([...doc.nodes.map((n) => n.id), ...doc.groups.map((g) => g.id)]);
  const { owners, blockIds } = blockOwnersOf(doc);

  const connByPair = new Map<string, DavConnection>();
  for (const c of connections) {
    if (c.from !== c.to && known.has(c.from) && known.has(c.to)) {
      connByPair.set(flowPairKey(c.from, c.to), c);
    }
  }

  const enteredSeq = new Map<string, number>();
  const enteredZones = new Set<string>();
  const returnReached = new Set<string>();
  let seq = 0;

  const nodeAdj = new Map<string, Set<string>>();
  const zoneAdj = new Map<string, Set<string>>();
  const effectiveNodeAdj = new Map<string, Set<string>>();
  const effectiveZoneAdj = new Map<string, Set<string>>();
  const pendingStatics = new Map<string, string[]>();
  const effectiveEntered = new Set<string>();
  const byPair = new Map<string, ClassifiedConnection>();
  const primaryEdges: Array<readonly [string, string]> = [];
  const seenPrimaryEdges = new Set<string>();
  const pairFirstStep = new Map<string, number>();
  const pairFirstOrder = new Map<string, number>();
  let orderSeq = 0;
  let hasAnimate = false;

  const recordStep = (from: string, to: string, stepIdx: number) => {
    if (from === to || !known.has(from) || !known.has(to)) return;
    const pk = flowPairKey(from, to);
    if (!connByPair.has(pk)) return;
    if (!pairFirstStep.has(pk)) {
      pairFirstStep.set(pk, stepIdx);
      pairFirstOrder.set(pk, orderSeq++);
    }
  };

  const activateStaticEdge = (from: string, to: string, seen: Set<string>): void => {
    if (!canReach(effectiveNodeAdj, to, from)) {
      addAdj(effectiveNodeAdj, from, to);
    }
    effectiveEntered.add(to);
    const zf = owners.get(from);
    const zt = owners.get(to);
    if (zf !== undefined && zt !== undefined && zf !== zt && !canReach(effectiveZoneAdj, zt, zf)) {
      addAdj(effectiveZoneAdj, zf, zt);
    }
    if (!seen.has(to)) {
      seen.add(to);
      for (const next of pendingStatics.get(to) ?? []) {
        activateStaticEdge(to, next, seen);
      }
    }
  };

  const activateFrom = (id: string): void => {
    const targets = pendingStatics.get(id);
    if (!targets || targets.length === 0) return;
    const seen = new Set<string>([id]);
    for (const to of targets) activateStaticEdge(id, to, seen);
  };

  const markEntered = (id: string) => {
    if (!enteredSeq.has(id)) {
      enteredSeq.set(id, seq++);
      effectiveEntered.add(id);
      const z = owners.get(id);
      if (z !== undefined) enteredZones.add(z);
      activateFrom(id);
    }
  };

  const acceptPrimary = (src: string, dst: string, direction: Direction) => {
    const key = flowPairKey(src, dst);
    if (byPair.has(key)) return;
    if (returnReached.has(src)) returnReached.add(dst);
    else returnReached.delete(dst);
    addAdj(nodeAdj, src, dst);
    addAdj(effectiveNodeAdj, src, dst);
    const zs = owners.get(src);
    const zd = owners.get(dst);
    if (zs !== undefined && zd !== undefined && zs !== zd) {
      if (!canReach(zoneAdj, zd, zs)) addAdj(zoneAdj, zs, zd);
      if (!canReach(effectiveZoneAdj, zd, zs)) addAdj(effectiveZoneAdj, zs, zd);
    }
    markEntered(src);
    markEntered(dst);
    byPair.set(key, { from: src, to: dst, role: 'primary', direction });
    const edgeKey = idPair(src, dst);
    if (!seenPrimaryEdges.has(edgeKey)) {
      seenPrimaryEdges.add(edgeKey);
      primaryEdges.push([src, dst]);
    }
  };

  const hasValidStepConn = (step: DavStep): boolean =>
    step.statics.some((s) => s.from !== s.to && connByPair.has(flowPairKey(s.from, s.to))) ||
    step.animations.some((a) => a.from !== a.to && connByPair.has(flowPairKey(a.from, a.to)));
  const hasSecondaryStep = doc.steps.some((s) => Boolean(s.secondary));
  const nonSecondarySteps = hasSecondaryStep ? doc.steps.filter((s) => !s.secondary) : doc.steps;
  const useTwoStage = hasSecondaryStep && nonSecondarySteps.some(hasValidStepConn);
  const stage1Steps = useTwoStage ? nonSecondarySteps : doc.steps;
  const stage1Pairs = useTwoStage ? new Set<string>() : undefined;
  const stage1StaticMeta = useTwoStage
    ? new Map<string, { from: string; to: string; direction: Direction }>()
    : undefined;

  let activeStepCount = 0;
  for (const step of stage1Steps) {
    if (!hasValidStepConn(step)) continue;
    const stepIdx = activeStepCount++;
    const stepStaticSources: string[] = [];
    for (const s of step.statics) {
      recordStep(s.from, s.to, stepIdx);
      if (stage1Pairs && s.from !== s.to && known.has(s.from) && known.has(s.to)) {
        const pk = flowPairKey(s.from, s.to);
        if (connByPair.has(pk)) {
          stage1Pairs.add(pk);
          const prev = stage1StaticMeta?.get(pk);
          if (!prev) {
            stage1StaticMeta?.set(pk, { from: s.from, to: s.to, direction: s.direction });
          } else if (s.direction === 'bidirectional' || prev.from !== s.from) {
            prev.direction = 'bidirectional';
          }
        }
      }
      if (s.from === s.to || s.direction !== 'forward') continue;
      if (!known.has(s.from) || !known.has(s.to)) continue;
      if (!connByPair.has(flowPairKey(s.from, s.to))) continue;
      const list = pendingStatics.get(s.from);
      if (list) list.push(s.to);
      else pendingStatics.set(s.from, [s.to]);
      stepStaticSources.push(s.from);
    }
    for (const src of stepStaticSources) {
      if (effectiveEntered.has(src)) activateFrom(src);
    }

    for (const a of step.animations) {
      if (a.from === a.to) continue;
      const key = flowPairKey(a.from, a.to);
      if (!connByPair.has(key)) continue;
      recordStep(a.from, a.to, stepIdx);
      if (stage1Pairs) stage1Pairs.add(key);
      hasAnimate = true;
      if (byPair.has(key)) continue;

      if (a.direction === 'bidirectional') {
        const zu = owners.get(a.from);
        const zv = owners.get(a.to);
        let src = a.from;
        let dst = a.to;
        if (canReach(effectiveNodeAdj, a.to, a.from) && !canReach(effectiveNodeAdj, a.from, a.to)) {
          src = a.to;
          dst = a.from;
        } else if (
          zu !== undefined &&
          zv !== undefined &&
          zu !== zv &&
          canReach(effectiveZoneAdj, zv, zu) &&
          !canReach(effectiveZoneAdj, zu, zv)
        ) {
          src = a.to;
          dst = a.from;
        }
        const sz = owners.get(src);
        const dz = owners.get(dst);
        const closesNode = canReach(effectiveNodeAdj, dst, src);
        const closesZone =
          sz !== undefined &&
          dz !== undefined &&
          sz !== dz &&
          enteredZones.has(dz) &&
          canReach(effectiveZoneAdj, dz, sz);
        if (closesNode || closesZone) {
          byPair.set(key, { from: a.from, to: a.to, role: 'return', direction: 'bidirectional' });
          if (!enteredSeq.has(dst)) returnReached.add(dst);
        } else {
          acceptPrimary(src, dst, 'bidirectional');
        }
        continue;
      }

      const closesNodeCycle = canReach(effectiveNodeAdj, a.to, a.from);
      const zu = owners.get(a.from);
      const zv = owners.get(a.to);
      const closesZoneCycle =
        zu !== undefined &&
        zv !== undefined &&
        zu !== zv &&
        enteredZones.has(zv) &&
        canReach(effectiveZoneAdj, zv, zu);
      const returnCont = returnReached.has(a.from) && enteredSeq.has(a.to);

      if (closesNodeCycle || closesZoneCycle || returnCont) {
        byPair.set(key, { from: a.from, to: a.to, role: 'return', direction: 'forward' });
        if (!enteredSeq.has(a.to)) returnReached.add(a.to);
      } else {
        acceptPrimary(a.from, a.to, 'forward');
      }
    }
  }

  // Record secondary-only connections strictly after all Stage-1 steps without altering activeStepCount.
  if (useTwoStage) {
    let secStepIdx = activeStepCount;
    for (const step of doc.steps) {
      if (!step.secondary || !hasValidStepConn(step)) continue;
      for (const s of step.statics) recordStep(s.from, s.to, secStepIdx);
      for (const a of step.animations) recordStep(a.from, a.to, secStepIdx);
      secStepIdx++;
    }
  }

  // Classify remaining static-only (and Stage-2 secondary-only) connections and append safe forward edges.
  const staticConnections: ClassifiedConnection[] = [];
  for (const [key, conn] of connByPair) {
    if (byPair.has(key)) continue;
    const s1 = !hasAnimate ? stage1StaticMeta?.get(key) : undefined;
    const classified: ClassifiedConnection = {
      from: s1 ? s1.from : conn.from,
      to: s1 ? s1.to : conn.to,
      role: 'static',
      direction: s1 ? s1.direction : conn.direction,
    };
    byPair.set(key, classified);
    staticConnections.push(classified);
  }

  let egressReturnPairs: Set<string>;
  let egressAnchors: Map<string, string>;
  let primaryBackboneAdj: Map<string, Set<string>>;
  const forwardEdges: Array<readonly [string, string]> = [...primaryEdges];
  let secondaryOnlyPairs: Set<string> | undefined;

  if (hasAnimate) {
    ({ egressReturnPairs, egressAnchors, primaryBackboneAdj } = analyzeStaticChains(
      primaryEdges,
      staticConnections,
    ));
    for (const c of staticConnections) {
      // Rule S1: lateral `static` links between nodes already connected in the primary backbone
      // (e.g. primary/replica AZ replication) must not distort primary horizontal ranks.
      if (
        primaryBackboneAdj.has(c.from) &&
        primaryBackboneAdj.has(c.to) &&
        canReach(primaryBackboneAdj, c.from, c.to)
      ) {
        continue;
      }
      // Rule S2: `static` egress/return chains leading from a primary node back to an upstream
      // primary ancestor (e.g. ecs -> nat_gw -> igw) must not push egress nodes downstream.
      if (egressReturnPairs.has(flowPairKey(c.from, c.to))) continue;
      if (canReach(nodeAdj, c.to, c.from)) continue;
      const zu = owners.get(c.from);
      const zv = owners.get(c.to);
      if (zu !== undefined && zv !== undefined && zu !== zv && canReach(zoneAdj, zv, zu)) {
        continue;
      }
      // Rule S3: pure static/secondary sinks and anchors remain forward-ranked.
      addAdj(nodeAdj, c.from, c.to);
      forwardEdges.push([c.from, c.to]);
    }
  } else if (useTwoStage && stage1Pairs) {
    // Stage 1 had only `static` edges, while Stage 2 has `[secondary]` edges:
    // Stage-1 edges form the primary backbone, and Stage-2 edges follow Rules S1/S2/S3.
    const stage1Statics: ClassifiedConnection[] = [];
    const secondaryStatics: ClassifiedConnection[] = [];
    secondaryOnlyPairs = new Set<string>();
    for (const c of staticConnections) {
      const pk = flowPairKey(c.from, c.to);
      if (stage1Pairs.has(pk)) stage1Statics.push(c);
      else {
        secondaryStatics.push(c);
        secondaryOnlyPairs.add(pk);
      }
    }
    const stage1Edges: Array<readonly [string, string]> = [];
    for (const c of stage1Statics) {
      stage1Edges.push([c.from, c.to]);
      forwardEdges.push([c.from, c.to]);
      if (!canReach(nodeAdj, c.to, c.from)) addAdj(nodeAdj, c.from, c.to);
      const zu = owners.get(c.from);
      const zv = owners.get(c.to);
      if (zu !== undefined && zv !== undefined && zu !== zv && !canReach(zoneAdj, zv, zu)) {
        addAdj(zoneAdj, zu, zv);
      }
    }
    ({ egressReturnPairs, egressAnchors, primaryBackboneAdj } = analyzeStaticChains(
      stage1Edges,
      secondaryStatics,
    ));
    for (const c of secondaryStatics) {
      if (
        primaryBackboneAdj.has(c.from) &&
        primaryBackboneAdj.has(c.to) &&
        canReach(primaryBackboneAdj, c.from, c.to)
      ) {
        continue;
      }
      if (egressReturnPairs.has(flowPairKey(c.from, c.to))) continue;
      if (canReach(nodeAdj, c.to, c.from)) continue;
      const zu = owners.get(c.from);
      const zv = owners.get(c.to);
      if (zu !== undefined && zv !== undefined && zu !== zv && canReach(zoneAdj, zv, zu)) {
        continue;
      }
      addAdj(nodeAdj, c.from, c.to);
      forwardEdges.push([c.from, c.to]);
    }
  } else {
    egressReturnPairs = new Set<string>();
    egressAnchors = new Map<string, string>();
    primaryBackboneAdj = new Map<string, Set<string>>();
    // Purely static diagrams/subgraphs preserve all edges so computeRanks handles cycle breaking naturally.
    for (const c of staticConnections) forwardEdges.push([c.from, c.to]);
  }

  const allClassified = [...byPair.values()];
  const topIds = new Set(topLevelGroups(doc.groups).map((g) => g.id));
  const likePeerMap = useTwoStage ? buildLikeSiblingPeerMap(doc.groups) : undefined;
  const { zoneStage, auxiliaryZones, primaryZonePairs } = computeMacroZones(
    topIds,
    allClassified,
    owners,
    blockIds,
    zoneAdj,
    hasAnimate,
    pairFirstStep,
    activeStepCount,
    egressReturnPairs,
    useTwoStage,
    secondaryOnlyPairs,
    pairFirstOrder,
    likePeerMap,
  );

  return {
    connections: allClassified,
    byPair,
    forwardEdges,
    hasAnimate,
    zoneStage,
    auxiliaryZones,
    primaryZonePairs,
    pairFirstStep,
    pairFirstOrder,
    activeStepCount,
    egressReturnPairs,
    egressAnchors,
    primaryBackboneAdj,
    ...(useTwoStage ? { useTwoStage: true } : {}),
    ...(secondaryOnlyPairs ? { secondaryOnlyPairs } : {}),
    ...(likePeerMap ? { likePeerMap } : {}),
  };
}

/**
 * Returns whether a `static` connection `(from, to)` should be excluded from horizontal rank
 * assignment under Rules S1 (both endpoints already linked in the primary backbone) or S2
 * (member of a static egress/return chain back to an upstream primary ancestor).
 */
export function isStaticRankExcluded(from: string, to: string, docFlow: FlowAnalysis): boolean {
  const pk = flowPairKey(from, to);
  if (!docFlow.hasAnimate) {
    if (!docFlow.secondaryOnlyPairs?.has(pk)) return false;
  }
  if (docFlow.egressReturnPairs?.has(pk)) return true;
  const backbone = docFlow.primaryBackboneAdj;
  if (backbone?.has(from) && backbone.has(to) && canReach(backbone, from, to)) return true;
  return false;
}

/**
 * Analyzes `primary` backbone connectivity (Rule S1) and detects `static` egress/return chains
 * (Rule S2): sequences `u -> v1 -> ... -> vk -> w` of forward `static` edges through non-primary
 * nodes where `u` and `w` are primary nodes and `w` can reach `u` along primary edges.
 */
function analyzeStaticChains(
  primaryEdges: ReadonlyArray<readonly [string, string]>,
  staticConnections: readonly ClassifiedConnection[],
): {
  egressReturnPairs: Set<string>;
  egressAnchors: Map<string, string>;
  primaryBackboneAdj: Map<string, Set<string>>;
} {
  const primaryNodes = new Set<string>();
  const primaryDirectedAdj = new Map<string, Set<string>>();
  const primaryBackboneAdj = new Map<string, Set<string>>();
  for (const [u, v] of primaryEdges) {
    primaryNodes.add(u);
    primaryNodes.add(v);
    addAdj(primaryDirectedAdj, u, v);
    addAdj(primaryBackboneAdj, u, v);
    addAdj(primaryBackboneAdj, v, u);
  }

  const staticForwardAdj = new Map<string, Set<string>>();
  for (const c of staticConnections) {
    if (c.direction === 'forward') addAdj(staticForwardAdj, c.from, c.to);
  }

  const egressReturnPairs = new Set<string>();
  const egressAnchors = new Map<string, string>();

  for (const c of staticConnections) {
    if (c.direction !== 'forward') continue;
    if (!primaryNodes.has(c.from) || primaryNodes.has(c.to)) continue;
    const u = c.from;
    const v = c.to;

    // BFS from `v` through non-primary nodes along forward static edges.
    const visitedNonPri = new Set<string>([v]);
    const revNonPri = new Map<string, Set<string>>();
    const reachedUpstream = new Set<string>();
    const queue = [v];
    for (let head = 0; head < queue.length; head++) {
      const cur = queue[head];
      if (cur === undefined) continue;
      for (const nxt of staticForwardAdj.get(cur) ?? []) {
        if (primaryNodes.has(nxt)) {
          if (canReach(primaryDirectedAdj, nxt, u)) {
            reachedUpstream.add(nxt);
            addAdj(revNonPri, nxt, cur);
          }
        } else {
          addAdj(revNonPri, nxt, cur);
          if (!visitedNonPri.has(nxt)) {
            visitedNonPri.add(nxt);
            queue.push(nxt);
          }
        }
      }
    }

    if (reachedUpstream.size === 0) continue;

    // Reverse BFS from upstream primary anchors to find exact non-primary nodes on the return chain.
    const sortedUpstream = [...reachedUpstream].sort(compareId);
    const primaryAnchor = sortedUpstream[0];
    const chainNodes = new Set<string>();
    const revQueue: string[] = [...sortedUpstream];
    for (let head = 0; head < revQueue.length; head++) {
      const cur = revQueue[head];
      if (cur === undefined) continue;
      for (const prev of revNonPri.get(cur) ?? []) {
        if (!chainNodes.has(prev)) {
          chainNodes.add(prev);
          revQueue.push(prev);
        }
      }
    }
    if (!chainNodes.has(v)) continue;

    egressReturnPairs.add(flowPairKey(u, v));
    for (const x of chainNodes) {
      if (primaryAnchor !== undefined && !egressAnchors.has(x)) {
        egressAnchors.set(x, primaryAnchor);
      }
      for (const nxt of staticForwardAdj.get(x) ?? []) {
        if (chainNodes.has(nxt) || reachedUpstream.has(nxt)) {
          egressReturnPairs.add(flowPairKey(x, nxt));
        }
      }
    }
  }

  return { egressReturnPairs, egressAnchors, primaryBackboneAdj };
}

/**
 * Analyzes macro stage assignment and cross-cutting auxiliary roles for an arbitrary container
 * scope (any nested group whose direct children are `blockIds`, with `owners` mapping every
 * descendant node of the container to its direct child block ID).
 */
export function analyzeScopeFlow(
  groupBlockIds: ReadonlySet<string>,
  blockIds: readonly string[],
  owners: ReadonlyMap<string, string>,
  fullFlow: FlowAnalysis,
): FlowAnalysis {
  const localConns = fullFlow.connections.filter((c) => owners.has(c.from) && owners.has(c.to));
  const byPair = new Map<string, ClassifiedConnection>();
  for (const c of localConns) byPair.set(flowPairKey(c.from, c.to), c);

  const hasAnimate = localConns.some(
    (c) => c.role !== 'static' && owners.get(c.from) !== owners.get(c.to),
  );

  // Build chronological inter-child primary adjacency from earliest playback order.
  const orderedPri = localConns
    .filter((c) => c.role === 'primary')
    .sort((a, b) => {
      const ka = flowPairKey(a.from, a.to);
      const kb = flowPairKey(b.from, b.to);
      const sa = fullFlow.pairFirstStep.get(ka) ?? 0;
      const sb = fullFlow.pairFirstStep.get(kb) ?? 0;
      const oa = fullFlow.pairFirstOrder?.get(ka) ?? 0;
      const ob = fullFlow.pairFirstOrder?.get(kb) ?? 0;
      return sa - sb || oa - ob || compareId(a.from, b.from) || compareId(a.to, b.to);
    });
  const chronZoneAdj = new Map<string, Set<string>>();
  for (const c of orderedPri) {
    const bu = owners.get(c.from);
    const bv = owners.get(c.to);
    if (bu && bv && bu !== bv && !canReach(chronZoneAdj, bv, bu)) {
      addAdj(chronZoneAdj, bu, bv);
    }
  }

  const egressReturnPairs = fullFlow.egressReturnPairs ?? new Set<string>();
  const { zoneStage, auxiliaryZones, primaryZonePairs } = computeMacroZones(
    groupBlockIds,
    localConns,
    owners,
    blockIds,
    chronZoneAdj,
    hasAnimate,
    fullFlow.pairFirstStep,
    fullFlow.activeStepCount,
    egressReturnPairs,
    Boolean(fullFlow.useTwoStage),
    fullFlow.secondaryOnlyPairs,
    fullFlow.pairFirstOrder,
    fullFlow.likePeerMap,
  );

  return {
    connections: localConns,
    byPair,
    forwardEdges: fullFlow.forwardEdges.filter(([u, v]) => owners.has(u) && owners.has(v)),
    hasAnimate,
    zoneStage,
    auxiliaryZones,
    primaryZonePairs,
    pairFirstStep: fullFlow.pairFirstStep,
    ...(fullFlow.pairFirstOrder ? { pairFirstOrder: fullFlow.pairFirstOrder } : {}),
    activeStepCount: fullFlow.activeStepCount,
    egressReturnPairs,
    ...(fullFlow.egressAnchors ? { egressAnchors: fullFlow.egressAnchors } : {}),
    ...(fullFlow.primaryBackboneAdj ? { primaryBackboneAdj: fullFlow.primaryBackboneAdj } : {}),
    ...(fullFlow.useTwoStage ? { useTwoStage: true } : {}),
    ...(fullFlow.secondaryOnlyPairs ? { secondaryOnlyPairs: fullFlow.secondaryOnlyPairs } : {}),
    ...(fullFlow.likePeerMap ? { likePeerMap: fullFlow.likePeerMap } : {}),
  };
}

function computeMacroZones(
  groupIds: ReadonlySet<string>,
  classified: readonly ClassifiedConnection[],
  owners: ReadonlyMap<string, string>,
  blockIds: readonly string[],
  chronZoneAdj: ReadonlyMap<string, ReadonlySet<string>>,
  hasAnimate: boolean,
  pairFirstStep: ReadonlyMap<string, number>,
  activeStepCount: number,
  egressReturnPairs: ReadonlySet<string>,
  useTwoStage = false,
  secondaryOnlyPairs?: ReadonlySet<string>,
  pairFirstOrder?: ReadonlyMap<string, number>,
  likePeerMap?: ReadonlyMap<string, readonly string[]>,
): {
  zoneStage: Map<string, number>;
  auxiliaryZones: Set<string>;
  primaryZonePairs: Set<string>;
} {
  const topIds = groupIds;
  const primaryInter = new Map<string, number>();
  const primaryDegree = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const primaryNbrs = new Map<string, Set<string>>(blockIds.map((id) => [id, new Set()]));
  const neighbors = new Map<string, Set<string>>(blockIds.map((id) => [id, new Set()]));
  const auxNeighbors = new Map<string, Set<string>>(blockIds.map((id) => [id, new Set()]));
  const directedVotes = new Map<string, number>();
  const pairMinPriStep = new Map<string, number>();
  const blockFirstPriStep = new Map<string, number>();
  const recordBlockFirstPri = (id: string, fs: number) => {
    const prev = blockFirstPriStep.get(id);
    if (prev === undefined || fs < prev) blockFirstPriStep.set(id, fs);
  };
  const bump = (m: Map<string, number>, k: string, d = 1) => m.set(k, (m.get(k) ?? 0) + d);
  const bumpPair = (m: Map<string, number>, a: string, b: string, d = 1) => {
    bump(m, a, d);
    bump(m, b, d);
  };
  const nonEgressPair = new Set<string>();
  const zoneNodeCount = new Map<string, number>(blockIds.map((id) => [id, 0]));
  for (const owner of owners.values()) bump(zoneNodeCount, owner);

  // Decay late-step additions symmetrically on multi-step diagrams (weight = 1 when active steps <= 3)
  // so late cross-cutting links cannot flip earlier-established auxiliary roles or stages.
  const multiStep = activeStepCount >= 4;
  const stepDecay = (fs: number): number => (multiStep ? 1 / (1 + 0.12 * Math.max(0, fs - 2)) : 1);

  // Also count `return` inter-zone connections toward animate vs static share without voting stage direction,
  // and track intra-zone connections (`intraTotal`) to distinguish unchained shared-resource bags from stages.
  const animateTouch = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const staticDegree = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const intraTotal = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const intraPrimary = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const deferredEgress: Array<{
    c: ClassifiedConnection;
    bu: string;
    bv: string;
    pk: string;
    fs: number;
    stepScore: number;
    w: number;
  }> = [];

  for (const c of classified) {
    const bu = owners.get(c.from);
    const bv = owners.get(c.to);
    if (!bu || !bv) continue;
    if (bu === bv) {
      bump(intraTotal, bu);
      if (c.role === 'primary') {
        const fs = pairFirstStep.get(flowPairKey(c.from, c.to)) ?? 0;
        bump(intraPrimary, bu, stepDecay(fs));
        recordBlockFirstPri(bu, fs);
      }
      continue;
    }
    neighbors.get(bu)?.add(bv);
    neighbors.get(bv)?.add(bu);

    const pk = flowPairKey(c.from, c.to);
    const fs = pairFirstStep.get(pk) ?? 0;
    const stepScore = 1 / (1 + 0.05 * fs);
    const w = stepDecay(fs);
    const dirKey = idPair(bu, bv);
    const markAuxNbrs = () => {
      nonEgressPair.add(flowPairKey(bu, bv));
      auxNeighbors.get(bu)?.add(bv);
      auxNeighbors.get(bv)?.add(bu);
    };
    const isPrimaryLikeStatic =
      !hasAnimate &&
      secondaryOnlyPairs !== undefined &&
      c.role === 'static' &&
      !secondaryOnlyPairs.has(pk);
    if (c.role === 'primary' || isPrimaryLikeStatic) {
      markAuxNbrs();
      bump(primaryInter, dirKey);
      if (c.direction !== 'bidirectional' || c.role === 'primary') {
        bump(directedVotes, dirKey, 3 * stepScore);
      }
      const zonePairKey = flowPairKey(bu, bv);
      pairMinPriStep.set(zonePairKey, Math.min(pairMinPriStep.get(zonePairKey) ?? fs, fs));
      recordBlockFirstPri(bu, fs);
      recordBlockFirstPri(bv, fs);
      bumpPair(primaryDegree, bu, bv);
      primaryNbrs.get(bu)?.add(bv);
      primaryNbrs.get(bv)?.add(bu);
      bumpPair(animateTouch, bu, bv, w);
    } else if (c.role === 'return') {
      markAuxNbrs();
      bumpPair(animateTouch, bu, bv, w);
    } else if (!egressReturnPairs.has(pk)) {
      markAuxNbrs();
      if (c.direction !== 'bidirectional') bump(directedVotes, dirKey, 0.1 * stepScore);
      bumpPair(staticDegree, bu, bv, w);
    } else if (useTwoStage) {
      deferredEgress.push({ c, bu, bv, pk, fs, stepScore, w });
    }
  }

  // In 2-stage mode, allow forward staging votes into secondary-only blocks even when the
  // secondary path eventually loops back to an upstream primary block (e.g. stg -> prod -> feedback -> dev),
  // while still skipping closing return edges into primary blocks and intra-secondary back-loops.
  const closesReturnToPrimary = new Set<string>();
  if (useTwoStage && deferredEgress.length > 0) {
    const secondaryChronAdj = new Map<string, Set<string>>();
    for (const [u, vs] of chronZoneAdj) {
      secondaryChronAdj.set(u, new Set(vs));
    }
    deferredEgress.sort((a, b) => {
      const oa = pairFirstOrder?.get(a.pk) ?? 0;
      const ob = pairFirstOrder?.get(b.pk) ?? 0;
      return a.fs - b.fs || oa - ob || compareId(a.bu, b.bu) || compareId(a.bv, b.bv);
    });
    for (const { c, bu, bv, stepScore, w } of deferredEgress) {
      if ((primaryDegree.get(bv) ?? 0) > 0) {
        if ((primaryDegree.get(bu) ?? 0) === 0) {
          closesReturnToPrimary.add(bu);
          auxNeighbors.get(bu)?.add(bv);
          bump(staticDegree, bu, w);
        }
        continue;
      }
      if (canReach(secondaryChronAdj, bv, bu)) continue;
      addAdj(secondaryChronAdj, bu, bv);
      nonEgressPair.add(flowPairKey(bu, bv));
      auxNeighbors.get(bu)?.add(bv);
      auxNeighbors.get(bv)?.add(bu);
      if (c.direction !== 'bidirectional') bump(directedVotes, idPair(bu, bv), 0.1 * stepScore);
      bumpPair(staticDegree, bu, bv, w);
    }
  }

  const hasStage1Backbone = hasAnimate || secondaryOnlyPairs !== undefined;
  // Auxiliary cross-cutting zones: zones with no primary inter-zone connections (e.g. static-only
  // monitoring or feedback/return loops), multi-node shared utility bags with zero intra-zone edges
  // (`isSharedBag && stat > anim`), or overwhelmingly static telemetry hubs (`stat > anim * 2`).
  const auxiliaryZones = new Set<string>();
  if (hasStage1Backbone) {
    for (const id of topIds) {
      const priInter = primaryDegree.get(id) ?? 0;
      const intraPri = intraPrimary.get(id) ?? 0;
      const anim = animateTouch.get(id) ?? 0;
      const stat = staticDegree.get(id) ?? 0;
      const auxNbrSet = auxNeighbors.get(id);
      const distinctNbrs = auxNbrSet?.size ?? 0;
      const isSharedBag = (zoneNodeCount.get(id) ?? 0) >= 2 && (intraTotal.get(id) ?? 0) === 0;
      const staticHeavy = isSharedBag ? stat > anim : stat > (anim + intraPri) * 2;
      // In 2-stage mode, a secondary-only zone attached to `<= 1` primary-backbone block is a
      // secondary pipeline hop (e.g. `prod` after `stg` or `zrun` in `zsre -> zrun -> z3`), not
      // a cross-cutting auxiliary hub, unless it closes a return loop to an upstream primary block.
      let priAuxNbrs = distinctNbrs;
      if (useTwoStage && priInter === 0 && !closesReturnToPrimary.has(id) && auxNbrSet) {
        priAuxNbrs = 0;
        for (const nbr of auxNbrSet) {
          if ((primaryDegree.get(nbr) ?? 0) > 0) priAuxNbrs++;
        }
      }
      const zeroPriAux = priInter === 0 && priAuxNbrs >= 2;
      if (zeroPriAux || (staticHeavy && distinctNbrs >= 3)) {
        auxiliaryZones.add(id);
      }
    }
    // Never demote an explicit `like` peer into `auxiliaryZones` when a sibling in its `like`
    // class is non-auxiliary (e.g. standby `osaka [like: tokyo]` when failover is `[secondary]`).
    if (useTwoStage && likePeerMap && auxiliaryZones.size > 0) {
      for (const id of [...auxiliaryZones]) {
        const peers = likePeerMap.get(id);
        if (!peers) continue;
        if (peers.some((p) => p !== id && groupIds.has(p) && !auxiliaryZones.has(p))) {
          auxiliaryZones.delete(id);
        }
      }
    }
    if (auxiliaryZones.size > 0) {
      const nonAuxConnected = blockIds.filter(
        (id) => (neighbors.get(id)?.size ?? 0) > 0 && !auxiliaryZones.has(id),
      ).length;
      if (primaryInter.size === 0 || nonAuxConnected < 2) {
        auxiliaryZones.clear();
      }
    }
  }

  // Undirected primary connectivity among non-auxiliary blocks: static-only cross links inside an
  // already primary-connected backbone must not push sibling stages downstream.
  const primaryComponentAdj = new Map<string, Set<string>>(blockIds.map((id) => [id, new Set()]));
  for (const c of classified) {
    const isPri =
      c.role === 'primary' ||
      (!hasAnimate &&
        secondaryOnlyPairs !== undefined &&
        c.role === 'static' &&
        !secondaryOnlyPairs.has(flowPairKey(c.from, c.to)));
    if (!isPri) continue;
    const bu = owners.get(c.from);
    const bv = owners.get(c.to);
    if (!bu || !bv || bu === bv || auxiliaryZones.has(bu) || auxiliaryZones.has(bv)) continue;
    addAdj(primaryComponentAdj, bu, bv);
    addAdj(primaryComponentAdj, bv, bu);
  }

  // Resolve net acyclic inter-block precedence over non-auxiliary pairs first.
  const pairMargin: Array<{ a: string; b: string; weight: number; primary: boolean }> = [];
  const seenPairs = new Set<string>();
  for (const bu of blockIds) {
    for (const bv of blockIds) {
      if (bu >= bv) continue;
      const pk = flowPairKey(bu, bv);
      if (seenPairs.has(pk)) continue;
      seenPairs.add(pk);
      const fwd = directedVotes.get(idPair(bu, bv)) ?? 0;
      const rev = directedVotes.get(idPair(bv, bu)) ?? 0;
      if (fwd === 0 && rev === 0) continue;

      const auxA = auxiliaryZones.has(bu);
      const auxB = auxiliaryZones.has(bv);
      const priFwd = primaryInter.get(idPair(bu, bv)) ?? 0;
      const priRev = primaryInter.get(idPair(bv, bu)) ?? 0;
      const hasPri = priFwd + priRev > 0;
      if (
        hasStage1Backbone &&
        !auxA &&
        !auxB &&
        !hasPri &&
        (primaryDegree.get(bu) ?? 0) > 0 &&
        (primaryDegree.get(bv) ?? 0) > 0 &&
        canReach(primaryComponentAdj, bu, bv)
      ) {
        continue;
      }
      let winnerFrom = bu;
      let winnerTo = bv;
      let diff = fwd - rev;
      const firstBu = blockFirstPriStep.get(bu);
      const firstBv = blockFirstPriStep.get(bv);
      if (
        !auxA &&
        !auxB &&
        priFwd > 0 &&
        priFwd === priRev &&
        firstBu !== undefined &&
        firstBv !== undefined &&
        firstBu !== firstBv
      ) {
        // When two non-auxiliary blocks exchange an equal count of primary edges in both directions,
        // keep the block that entered the pipeline in an earlier step upstream so a later query
        // edge does not push an early-stage tier past a later-stage tier.
        if (firstBv < firstBu) {
          winnerFrom = bv;
          winnerTo = bu;
          diff = Math.abs(rev - fwd);
        } else {
          diff = Math.abs(fwd - rev);
        }
      } else if (rev > fwd) {
        winnerFrom = bv;
        winnerTo = bu;
        diff = rev - fwd;
      } else if (fwd === rev) {
        const chronFwd = canReach(chronZoneAdj, bu, bv);
        const chronRev = canReach(chronZoneAdj, bv, bu);
        if (chronRev && !chronFwd) {
          winnerFrom = bv;
          winnerTo = bu;
        }
      }
      // Drop late-step feedback edges that close a chronological cycle back into an earlier-entered
      // primary block (e.g. a downstream analytics/ML zone calling back into an earlier core VPC),
      // mirroring top-level `closesZoneCycle` return detection inside nested container scopes.
      const loserVotes = winnerFrom === bu ? rev : fwd;
      const fromFirst = blockFirstPriStep.get(winnerFrom);
      const toFirst = blockFirstPriStep.get(winnerTo);
      if (
        hasAnimate &&
        !auxA &&
        !auxB &&
        hasPri &&
        loserVotes === 0 &&
        fromFirst !== undefined &&
        toFirst !== undefined &&
        fromFirst > toFirst &&
        canReach(chronZoneAdj, winnerTo, winnerFrom)
      ) {
        continue;
      }
      // Keep non-auxiliary early-established primary backbone edges highest priority.
      const priBonus = hasPri ? 100 + 10 / (1 + 0.05 * (pairMinPriStep.get(pk) ?? 0)) : 0;
      const weight = (auxA || auxB ? 0 : 1000) + priBonus + diff;
      pairMargin.push({ a: winnerFrom, b: winnerTo, weight, primary: hasPri && !auxA && !auxB });
    }
  }
  pairMargin.sort((x, y) => y.weight - x.weight || compareId(x.a, y.a) || compareId(x.b, y.b));

  const dag = new Map<string, string[]>(blockIds.map((id) => [id, []]));
  const reachMap = new Map<string, Set<string>>(blockIds.map((id) => [id, new Set()]));
  const primaryZonePairs = new Set<string>();

  for (const edge of pairMargin) {
    if (canReach(reachMap, edge.b, edge.a)) continue;
    dag.get(edge.a)?.push(edge.b);
    addAdj(reachMap, edge.a, edge.b);
    if (edge.primary) primaryZonePairs.add(idPair(edge.a, edge.b));
  }

  // Longest-path macro stage assignment over non-auxiliary nodes, then position auxiliary zones at barycenter.
  const primaryIds = blockIds.filter((id) => !auxiliaryZones.has(id));
  const indeg = new Map<string, number>(blockIds.map((id) => [id, 0]));
  for (const u of primaryIds) {
    for (const v of dag.get(u) ?? []) {
      if (!auxiliaryZones.has(v)) indeg.set(v, (indeg.get(v) ?? 0) + 1);
    }
  }
  const zoneStage = new Map<string, number>(blockIds.map((id) => [id, 0]));
  const queue = primaryIds.filter((id) => (indeg.get(id) ?? 0) === 0);
  for (let head = 0; head < queue.length; head++) {
    const u = queue[head];
    if (u === undefined) continue;
    for (const v of dag.get(u) ?? []) {
      if (auxiliaryZones.has(v)) continue;
      zoneStage.set(v, Math.max(zoneStage.get(v) ?? 0, (zoneStage.get(u) ?? 0) + 1));
      const next = (indeg.get(v) ?? 0) - 1;
      indeg.set(v, next);
      if (next === 0) queue.push(v);
    }
  }

  // In 2-stage mode, relax multi-hop secondary-only source chains (e.g. sre -> runbook -> primary_db)
  // iteratively so every hop sits directly adjacent to its downstream primary target, and sync
  // standby explicit `like` peers to their active peer's macro stage.
  if (useTwoStage) {
    const reachableFromPrimary = new Set<string>();
    const pQueue = primaryIds.filter((id) => (primaryDegree.get(id) ?? 0) > 0);
    for (const id of pQueue) reachableFromPrimary.add(id);
    for (let head = 0; head < pQueue.length; head++) {
      const u = pQueue[head];
      if (u === undefined) continue;
      for (const v of dag.get(u) ?? []) {
        if (!auxiliaryZones.has(v) && !reachableFromPrimary.has(v)) {
          reachableFromPrimary.add(v);
          pQueue.push(v);
        }
      }
    }
    const sourceChainIds = primaryIds.filter((id) => !reachableFromPrimary.has(id));
    for (let round = 0; round < sourceChainIds.length; round++) {
      let changed = false;
      for (const id of sourceChainIds) {
        const targets = (dag.get(id) ?? []).filter((v) => !auxiliaryZones.has(v));
        if (targets.length === 0) continue;
        const minTarget = Math.min(...targets.map((v) => zoneStage.get(v) ?? 0));
        const desired = minTarget - 1;
        if (desired > (zoneStage.get(id) ?? 0)) {
          zoneStage.set(id, desired);
          changed = true;
        }
      }
      if (!changed) break;
    }

    if (likePeerMap) {
      for (const id of primaryIds) {
        const peers = likePeerMap.get(id);
        if (!peers) continue;
        const priDeg = primaryDegree.get(id) ?? 0;
        const intraPri = intraPrimary.get(id) ?? 0;
        const pNbrs = primaryNbrs.get(id);
        const onlyPeerPrimary =
          intraPri === 0 &&
          pNbrs !== undefined &&
          pNbrs.size > 0 &&
          [...pNbrs].every((nbr) => peers.includes(nbr));
        if (priDeg !== 0 && !onlyPeerPrimary) continue;
        const activePeers = peers.filter(
          (p) =>
            p !== id &&
            groupIds.has(p) &&
            !auxiliaryZones.has(p) &&
            ((primaryDegree.get(p) ?? 0) > 0 || (intraPrimary.get(p) ?? 0) > 0),
        );
        if (activePeers.length > 0) {
          zoneStage.set(id, Math.min(...activePeers.map((p) => zoneStage.get(p) ?? 0)));
        }
      }
    }
  }

  // Infer downstream stage for 1-neighbor terminal blocks attached only via unoriented bidirectional `static` links
  // (skip blocks attached solely by egress/return chains so NAT/Public subnets stay aligned upstream).
  const baseStage = new Map(zoneStage);
  for (const id of primaryIds) {
    if ((indeg.get(id) ?? 0) !== 0 || (dag.get(id)?.length ?? 0) !== 0) continue;
    const nbrs = neighbors.get(id);
    if (!nbrs) continue;
    if (nbrs.size !== 1) continue;
    const [onlyNbr] = nbrs;
    if (!onlyNbr || auxiliaryZones.has(onlyNbr)) continue;
    if (!nonEgressPair.has(flowPairKey(id, onlyNbr))) continue;
    if ((baseStage.get(onlyNbr) ?? 0) > 0 || compareId(onlyNbr, id) < 0) {
      zoneStage.set(id, (baseStage.get(onlyNbr) ?? 0) + 1);
    }
  }

  const auxNbrMaxWeight = new Map<string, Map<string, number>>();
  for (const c of classified) {
    const bu = owners.get(c.from);
    const bv = owners.get(c.to);
    if (!bu || !bv || bu === bv) continue;
    const fs = pairFirstStep.get(flowPairKey(c.from, c.to)) ?? 0;
    for (const [auxId, nbrId] of [
      [bu, bv],
      [bv, bu],
    ] as const) {
      if (!auxiliaryZones.has(auxId) || auxiliaryZones.has(nbrId)) continue;
      let m = auxNbrMaxWeight.get(auxId);
      if (!m) {
        m = new Map();
        auxNbrMaxWeight.set(auxId, m);
      }
      const w = stepDecay(fs);
      if (w > (m.get(nbrId) ?? 0)) m.set(nbrId, w);
    }
  }
  for (const aux of auxiliaryZones) {
    const nbrWeights = auxNbrMaxWeight.get(aux);
    if (!nbrWeights || nbrWeights.size === 0) continue;
    let sw = 0;
    let sws = 0;
    for (const [n, w] of nbrWeights) {
      sws += (zoneStage.get(n) ?? 0) * w;
      sw += w;
    }
    if (sw > 0) zoneStage.set(aux, Math.round(sws / sw));
  }

  // Stage non-aux blocks that attach solely to auxiliary zones relative to those aux zones.
  for (const id of primaryIds) {
    if ((indeg.get(id) ?? 0) !== 0 || (dag.get(id)?.length ?? 0) !== 0) continue;
    const nbrs = neighbors.get(id);
    if (!nbrs || nbrs.size === 0) continue;
    if ([...nbrs].some((n) => !auxiliaryZones.has(n))) continue;
    const auxIn = [...nbrs].filter((n) => (primaryInter.get(idPair(n, id)) ?? 0) > 0);
    const auxOut = [...nbrs].filter((n) => (primaryInter.get(idPair(id, n)) ?? 0) > 0);
    if (auxIn.length > 0) {
      zoneStage.set(id, Math.max(...auxIn.map((n) => (zoneStage.get(n) ?? 0) + 1)));
    } else if (auxOut.length > 0) {
      zoneStage.set(id, Math.max(0, Math.min(...auxOut.map((n) => (zoneStage.get(n) ?? 0) - 1))));
    } else {
      const stages = [...nbrs].map((n) => zoneStage.get(n) ?? 0);
      zoneStage.set(id, Math.round(stages.reduce((a, b) => a + b, 0) / stages.length));
    }
  }

  return { zoneStage, auxiliaryZones, primaryZonePairs };
}
