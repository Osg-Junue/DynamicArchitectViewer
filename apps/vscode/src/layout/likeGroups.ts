/**
 * Which groups of a document are written `like` one another (`group b like a`), and which part
 * of one stands for which part of another.
 *
 * - class: the groups joined by likes, straight or by way of others. Its first member is the
 *   anchor: the group that names no other, then the one named most often, then the one written
 *   first.
 * - template: the tree of slots of a class. It begins as the anchor's own tree, and each further
 *   member is matched into it: a part that fits a slot joins it, a part that fits none gets a
 *   new slot. So the template is the union of the members, and a member may leave a slot empty.
 * - slot: one place of the template, for a group (`TemplateGroupSlot`) or for a node
 *   (`TemplateNodeSlot`), with the part of each member that stands in it.
 *
 * Groups pair by the icons they hold and by what their lines lead to, and before all by a
 * `like` written between them. Nodes pair only with the same icon and mount, inside groups that
 * are paired; among several, what they are joined to decides, then the order written.
 *
 * Which likes hold is the checker's matter (`dsl/likeRules.ts`); here every `like` a document
 * carries is taken, but for one that names the group itself or a group above or below it. What
 * the layout makes of the classes is in `flow/alike.ts`.
 */
import type { DavDocument, DavGroup, DavNode, IconName, NodeMount } from '../model/types';

/** Adds a value to the list a map holds for a key. */
function addToMapList<K, V>(map: Map<K, V[]>, key: K, val: V): void {
  const list = map.get(key);
  if (list) list.push(val);
  else map.set(key, [val]);
}

/** How many nodes there are of each icon. */
function iconHistogram(nodes: readonly DavNode[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const n of nodes) {
    const ic = n.icon.toLowerCase();
    counts.set(ic, (counts.get(ic) ?? 0) + 1);
  }
  return counts;
}

export interface TemplateNodeSlot {
  readonly slotId: string;
  readonly icon: string;
  readonly mount?: NodeMount;
  readonly memberNodes: Map<string, string>;
}

export interface TemplateGroupSlot {
  readonly slotId: string;
  readonly memberGroups: Map<string, string>;
  readonly childGroupSlots: TemplateGroupSlot[];
  readonly nodeSlots: TemplateNodeSlot[];
}

export interface LikeClassMapping {
  readonly rootSlot: TemplateGroupSlot;
  readonly nodeSlotByActual: Map<string, TemplateNodeSlot>;
}

export interface LikeClass {
  readonly id: string;
  /** Member group IDs: anchor target first, then declaration order. */
  readonly members: readonly string[];
  /** True when all members share a parent. */
  readonly isParallelSiblings: boolean;
  readonly mapping: LikeClassMapping;
}

interface DirectedEdgeInfo {
  readonly from: string;
  readonly to: string;
  readonly animate: boolean;
}

interface DocLikeIndex {
  readonly groupById: Map<string, DavGroup>;
  readonly nodeById: Map<string, DavNode>;
  readonly groupDeclIdx: Map<string, number>;
  readonly directNodes: Map<string, DavNode[]>;
  readonly childGroups: Map<string, string[]>;
  readonly descNodes: Map<string, DavNode[]>;
  readonly descGroups: Map<string, string[]>;
  readonly outByNode: Map<string, DirectedEdgeInfo[]>;
  readonly inByNode: Map<string, DirectedEdgeInfo[]>;
  /** For each group, the groups a `like` joins it to, whichever of the two it is written on. */
  readonly writtenPeers: Map<string, Set<string>>;
  /** Filled as they are asked for: see `scopeOf` and `outsideNeighbors`. */
  readonly scopes: Map<string, GroupScope>;
  readonly neighbors: Map<string, Set<string>>;
}

interface GroupScope {
  /** The nodes inside the group, at any depth. */
  readonly nodes: ReadonlySet<string>;
  /** The nodes and the groups inside it, the group itself included. */
  readonly all: ReadonlySet<string>;
}

const likeClassCache = new WeakMap<DavDocument, readonly LikeClass[]>();

/** Fast check: true iff at least one group in `doc` declares a `like` target. */
export function hasLikeGroups(doc: DavDocument): boolean {
  for (let i = 0; i < doc.groups.length; i++) {
    if (doc.groups[i]?.like !== undefined) return true;
  }
  return false;
}

function buildDocLikeIndex(doc: DavDocument): DocLikeIndex {
  const groupById = new Map<string, DavGroup>();
  const groupDeclIdx = new Map<string, number>();
  const directNodes = new Map<string, DavNode[]>();
  const childGroups = new Map<string, string[]>();
  const descNodes = new Map<string, DavNode[]>();
  const descGroups = new Map<string, string[]>();

  for (let i = 0; i < doc.groups.length; i++) {
    const g = doc.groups[i] as DavGroup;
    groupById.set(g.id, g);
    groupDeclIdx.set(g.id, i);
    directNodes.set(g.id, []);
    childGroups.set(g.id, []);
    descNodes.set(g.id, []);
    descGroups.set(g.id, [g.id]);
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

  const nodeById = new Map<string, DavNode>();
  for (let i = 0; i < doc.nodes.length; i++) {
    const n = doc.nodes[i] as DavNode;
    nodeById.set(n.id, n);
    if (n.parentId !== undefined && groupById.has(n.parentId)) {
      directNodes.get(n.parentId)?.push(n);
      for (
        let p: string | undefined = n.parentId;
        p !== undefined;
        p = groupById.get(p)?.parentId
      ) {
        descNodes.get(p)?.push(n);
      }
    }
  }

  const edgeMap = new Map<string, { from: string; to: string; animate: boolean }>();
  const addEdge = (from: string, to: string, animate: boolean) => {
    if (from === to) return;
    const k = `${from}\0${to}`;
    const cur = edgeMap.get(k);
    if (!cur) edgeMap.set(k, { from, to, animate });
    else if (animate) cur.animate = true;
  };
  for (const st of doc.steps) {
    for (const a of st.animations) {
      addEdge(a.from, a.to, true);
      if (a.direction === 'bidirectional') addEdge(a.to, a.from, true);
    }
    for (const s of st.statics) {
      addEdge(s.from, s.to, false);
      if (s.direction === 'bidirectional') addEdge(s.to, s.from, false);
    }
  }
  const edges = [...edgeMap.values()];
  const outByNode = new Map<string, DirectedEdgeInfo[]>();
  const inByNode = new Map<string, DirectedEdgeInfo[]>();
  for (const e of edges) {
    addToMapList(outByNode, e.from, e);
    addToMapList(inByNode, e.to, e);
  }

  const writtenPeers = new Map<string, Set<string>>();
  const join = (a: string, b: string) => {
    const peers = writtenPeers.get(a);
    if (peers) peers.add(b);
    else writtenPeers.set(a, new Set([b]));
  };
  for (const g of doc.groups) {
    if (g.like !== undefined && groupById.has(g.like)) {
      join(g.id, g.like);
      join(g.like, g.id);
    }
  }

  return {
    groupById,
    nodeById,
    groupDeclIdx,
    directNodes,
    childGroups,
    descNodes,
    descGroups,
    outByNode,
    inByNode,
    writtenPeers,
    scopes: new Map(),
    neighbors: new Map(),
  };
}

function isAncestorOf(
  groupById: ReadonlyMap<string, DavGroup>,
  anc: string,
  desc: string,
): boolean {
  for (let p = groupById.get(desc)?.parentId; p !== undefined; p = groupById.get(p)?.parentId) {
    if (p === anc) return true;
  }
  return false;
}

function groupDepth(groupById: ReadonlyMap<string, DavGroup>, id: string): number {
  let d = 0;
  for (let p = groupById.get(id)?.parentId; p !== undefined; p = groupById.get(p)?.parentId) d++;
  return d;
}

/**
 * Assignment solver maximizing `(matchedCount, totalScore, -inversions, -absRankDiff)`: exact for up
 * to 8 rows and 8 columns, greedy above. Deterministic, independent of IDs, ties broken by the
 * order of declaration.
 */
function solveOptimalAssignment(
  nRows: number,
  nCols: number,
  scoreMatrix: readonly (readonly number[])[],
): Array<readonly [number, number]> {
  if (nRows === 0 || nCols === 0) return [];
  if (nRows <= 8 && nCols <= 8) {
    let bestCount = -1;
    let bestScore = Number.NEGATIVE_INFINITY;
    let bestInv = Number.POSITIVE_INFINITY;
    let bestDiff = Number.POSITIVE_INFINITY;
    let bestPairs: Array<readonly [number, number]> = [];

    const chosenCol = new Int32Array(nRows).fill(-1);
    const dfs = (
      row: number,
      usedMask: number,
      count: number,
      score: number,
      inv: number,
      diff: number,
    ): void => {
      // Upper bound on remaining matches
      let avail = 0;
      for (let c = 0; c < nCols; c++) if ((usedMask & (1 << c)) === 0) avail++;
      if (count + Math.min(nRows - row, avail) < bestCount) return;

      if (row === nRows) {
        const better =
          count > bestCount ||
          (count === bestCount &&
            (score > bestScore ||
              (score === bestScore && (inv < bestInv || (inv === bestInv && diff < bestDiff)))));
        if (better) {
          bestCount = count;
          bestScore = score;
          bestInv = inv;
          bestDiff = diff;
          bestPairs = [];
          for (let r = 0; r < nRows; r++) {
            const c = chosenCol[r] as number;
            if (c >= 0) bestPairs.push([r, c]);
          }
        }
        return;
      }

      const rowScores = scoreMatrix[row] as readonly number[];
      // Try assigning row -> col
      for (let c = 0; c < nCols; c++) {
        if ((usedMask & (1 << c)) !== 0) continue;
        const s = rowScores[c] as number;
        if (s === Number.NEGATIVE_INFINITY) continue;
        let addInv = 0;
        for (let pr = 0; pr < row; pr++) {
          const pc = chosenCol[pr] as number;
          if (pc > c) addInv++;
        }
        chosenCol[row] = c;
        dfs(
          row + 1,
          usedMask | (1 << c),
          count + 1,
          score + s,
          inv + addInv,
          diff + Math.abs(row - c),
        );
      }
      // Also allow leaving row unmatched when columns are fewer or some pairs are disallowed
      chosenCol[row] = -1;
      dfs(row + 1, usedMask, count, score, inv, diff);
    };
    dfs(0, 0, 0, 0, 0, 0);
    return bestPairs;
  }

  // Greedy fallback for unusually large same-icon buckets (> 8)
  const cands: Array<{ r: number; c: number; s: number }> = [];
  for (let r = 0; r < nRows; r++) {
    const rowScores = scoreMatrix[r] as readonly number[];
    for (let c = 0; c < nCols; c++) {
      const s = rowScores[c] as number;
      if (s !== Number.NEGATIVE_INFINITY) cands.push({ r, c, s });
    }
  }
  cands.sort(
    (p, q) => q.s - p.s || Math.abs(p.r - p.c) - Math.abs(q.r - q.c) || p.r - q.r || p.c - q.c,
  );
  const usedR = new Set<number>();
  const usedC = new Set<number>();
  const out: Array<readonly [number, number]> = [];
  for (const item of cands) {
    if (usedR.has(item.r) || usedC.has(item.c)) continue;
    usedR.add(item.r);
    usedC.add(item.c);
    out.push([item.r, item.c]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out;
}

const SLOT_PREFIX = '__like_slot';
/** The score of two groups with a `like` written between them: above anything else. */
const WRITTEN_LIKE_SCORE = 100_000;

/** A slot of the template and the group of the member being matched that stands in it. */
type GroupPair = readonly [TemplateGroupSlot, string];

/** The template of a class while it grows: the anchor's tree first, then member after member. */
interface TemplateBuild {
  readonly idx: DocLikeIndex;
  readonly nodeSlotByActual: Map<string, TemplateNodeSlot>;
  groupSlotCount: number;
  nodeSlotCount: number;
}

/** The nodes inside a group at any depth, and the nodes and groups inside it, itself included. */
function scopeOf(idx: DocLikeIndex, gid: string): GroupScope {
  let scope = idx.scopes.get(gid);
  if (scope === undefined) {
    const nodes = new Set((idx.descNodes.get(gid) ?? []).map((n) => n.id));
    scope = { nodes, all: new Set([...nodes, ...(idx.descGroups.get(gid) ?? [])]) };
    idx.scopes.set(gid, scope);
  }
  return scope;
}

/**
 * What the lines of a group's subtree lead to and come from outside it. With `member`, only
 * what stands outside that member of the class too, as for nodes: a line to a neighbour in the
 * same member says nothing about which group of another member stands in the same place.
 */
function outsideNeighbors(idx: DocLikeIndex, gid: string, member?: string): ReadonlySet<string> {
  const key = member === undefined ? gid : `${gid}\0${member}`;
  let ext = idx.neighbors.get(key);
  if (ext === undefined) {
    const own = scopeOf(idx, member ?? gid).all;
    ext = new Set<string>();
    for (const id of scopeOf(idx, gid).all) {
      for (const e of idx.outByNode.get(id) ?? []) if (!own.has(e.to)) ext.add(`out:${e.to}`);
      for (const e of idx.inByNode.get(id) ?? []) if (!own.has(e.from)) ext.add(`in:${e.from}`);
    }
    idx.neighbors.set(key, ext);
  }
  return ext;
}

/** Calls `visit` for each line of a node: those that leave it, then those that reach it. */
function eachLine(
  idx: DocLikeIndex,
  nid: string,
  visit: (dir: 'out' | 'in', other: string, animate: boolean) => void,
): void {
  for (const e of idx.outByNode.get(nid) ?? []) visit('out', e.to, e.animate);
  for (const e of idx.inByNode.get(nid) ?? []) visit('in', e.from, e.animate);
}

function bump(counts: Map<string, number>, key: string): void {
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

function unionOf(sets: Iterable<ReadonlySet<string>>): Set<string> {
  const out = new Set<string>();
  for (const set of sets) for (const k of set) out.add(k);
  return out;
}

/** How many of `a` are in `b` too. */
function countShared(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  let n = 0;
  for (const k of a) if (b.has(k)) n++;
  return n;
}

/** Puts `item` right after `previous` in `list`; at the end where `previous` is not in it. */
function insertAfter<T>(list: T[], item: T, previous: T | undefined): void {
  const at = previous === undefined ? -1 : list.indexOf(previous);
  list.splice(at >= 0 ? at + 1 : list.length, 0, item);
}

/** How many nodes of each icon a slot holds, its child slots included. */
function slotIconHistogram(slot: TemplateGroupSlot): Map<string, number> {
  const counts = new Map<string, number>();
  const walk = (s: TemplateGroupSlot) => {
    for (const ns of s.nodeSlots) bump(counts, ns.icon);
    for (const cs of s.childGroupSlots) walk(cs);
  };
  walk(slot);
  return counts;
}

/** Of two icon counts: the share of nodes they have in common, and how many nodes that is. */
function histJaccard(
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
  return [union === 0 ? 0 : inter / union, inter];
}

/**
 * How well two groups stand in one place by the nodes they hold, as their icons count them (`a`
 * and `b`): the share of the icons in common, and a little for two that hold no node. A group
 * with no node may stand with any group; two that hold nodes, none of one icon, are `apart`
 * (`groupPairScores` lets such two stand together only where their lines lead to the same place).
 */
export function contentsAlike(
  a: ReadonlyMap<string, number>,
  b: ReadonlyMap<string, number>,
): { score: number; apart: boolean } {
  const [jac, inter] = histJaccard(a, b);
  return {
    score: Math.round(jac * 1000) + (a.size === 0 && b.size === 0 ? 10 : 0),
    apart: a.size > 0 && b.size > 0 && inter === 0,
  };
}

/** The kind of a node: nodes stand in the same slot only with the same icon and mount. */
function nodeKind(icon: string, mount?: NodeMount): string {
  return mount ? `${icon}\0${mount}` : icon;
}

/** A new slot for a node of `member`. The caller puts it in the list of its group's slot. */
function newNodeSlot(build: TemplateBuild, member: string, node: DavNode): TemplateNodeSlot {
  const slot: TemplateNodeSlot = {
    slotId: `${SLOT_PREFIX}_n_${build.nodeSlotCount++}`,
    icon: node.icon.toLowerCase(),
    ...(node.mount ? { mount: node.mount } : {}),
    memberNodes: new Map([[member, node.id]]),
  };
  build.nodeSlotByActual.set(node.id, slot);
  return slot;
}

/** New slots for a group of `member` and everything in it. */
function newSubtreeSlots(build: TemplateBuild, member: string, groupId: string): TemplateGroupSlot {
  const { idx } = build;
  const slot: TemplateGroupSlot = {
    slotId: `${SLOT_PREFIX}_g_${build.groupSlotCount++}`,
    memberGroups: new Map([[member, groupId]]),
    childGroupSlots: [],
    nodeSlots: [],
  };
  for (const node of idx.directNodes.get(groupId) ?? []) {
    slot.nodeSlots.push(newNodeSlot(build, member, node));
  }
  for (const child of idx.childGroups.get(groupId) ?? []) {
    slot.childGroupSlots.push(newSubtreeSlots(build, member, child));
  }
  return slot;
}

/**
 * How well each subgroup of a member (`candidates`, the columns) would stand in each child slot
 * (`slots`, the rows); `-Infinity` where the two have nothing in common.
 */
function groupPairScores(
  idx: DocLikeIndex,
  slots: readonly TemplateGroupSlot[],
  candidates: readonly string[],
  member: string,
): number[][] {
  const slotHists = slots.map((s) => slotIconHistogram(s));
  const candHists = candidates.map((cid) => iconHistogram(idx.descNodes.get(cid) ?? []));
  // What the lines of the groups lead to outside the groups: two groups with no icon and no
  // such neighbour in common cannot stand in the same place.
  const slotExts = slots.map((s) =>
    unionOf([...s.memberGroups.values()].map((mg) => outsideNeighbors(idx, mg))),
  );
  const candExts = candidates.map((cid) => outsideNeighbors(idx, cid));
  // The same, counting only what stands outside the members: this decides between groups
  // that could each stand in the place.
  const slotOuter = slots.map((s) =>
    unionOf([...s.memberGroups].map(([root, mg]) => outsideNeighbors(idx, mg, root))),
  );
  const candOuter = candidates.map((cid) => outsideNeighbors(idx, cid, member));

  return slots.map((slot, r) => {
    const inSlot = [...slot.memberGroups.values()];
    const slotHist = slotHists[r] as Map<string, number>;
    const slotIcons = inSlot
      .map((mg) => idx.groupById.get(mg)?.icon)
      .filter((ic): ic is IconName => ic !== undefined);
    return candidates.map((cid, c) => {
      const peers = idx.writtenPeers.get(cid);
      if (peers !== undefined && inSlot.some((mg) => peers.has(mg))) return WRITTEN_LIKE_SCORE;
      const candHist = candHists[c] as Map<string, number>;
      const contents = contentsAlike(slotHist, candHist);
      if (
        contents.apart &&
        countShared(candExts[c] as ReadonlySet<string>, slotExts[r] as Set<string>) === 0
      ) {
        return Number.NEGATIVE_INFINITY;
      }
      const icon = idx.groupById.get(cid)?.icon;
      const iconBonus = icon && slotIcons.length > 0 ? (slotIcons.includes(icon) ? 40 : -20) : 0;
      const outerShared = countShared(
        candOuter[c] as ReadonlySet<string>,
        slotOuter[r] as Set<string>,
      );
      return contents.score + outerShared * 50 + iconBonus;
    });
  });
}

/**
 * Stands the group `groupId` of `member` in `slot`, and its subgroups in the child slots: each
 * in the slot it fits best, and one that fits none in a new slot. Every pair made is added to
 * `matched`.
 */
function matchGroups(
  build: TemplateBuild,
  member: string,
  slot: TemplateGroupSlot,
  groupId: string,
  matched: GroupPair[],
): void {
  slot.memberGroups.set(member, groupId);
  matched.push([slot, groupId]);

  const slots = slot.childGroupSlots;
  const candidates = build.idx.childGroups.get(groupId) ?? [];
  if (candidates.length === 0) return;
  if (slots.length === 0) {
    for (const child of candidates) slots.push(newSubtreeSlots(build, member, child));
    return;
  }

  const pairs = solveOptimalAssignment(
    slots.length,
    candidates.length,
    groupPairScores(build.idx, slots, candidates, member),
  );
  const slotOfCandidate = new Map<number, TemplateGroupSlot>();
  for (const [r, c] of pairs) slotOfCandidate.set(c, slots[r] as TemplateGroupSlot);
  for (const [r, c] of pairs) {
    matchGroups(build, member, slots[r] as TemplateGroupSlot, candidates[c] as string, matched);
  }

  // A subgroup that fits no slot gets a new one, right after the slot of the nearest subgroup
  // written before it that has found one.
  for (let c = 0; c < candidates.length; c++) {
    if (slotOfCandidate.has(c)) continue;
    const added = newSubtreeSlots(build, member, candidates[c] as string);
    let previous: TemplateGroupSlot | undefined;
    for (let pc = c - 1; pc >= 0 && previous === undefined; pc--) {
      previous = slotOfCandidate.get(pc);
    }
    insertAfter(slots, added, previous);
  }
}

/** What the nodes in a slot are joined to, by the members already matched. */
interface SlotLines {
  /** Neighbours outside the members, as `out:<id>` or `in:<id>`: whether a step animates the line. */
  readonly outside: Map<string, boolean>;
  /** The slots of the neighbours inside the members, as `out:<slot>` or `in:<slot>`. */
  readonly partners: Set<string>;
  /** The icons of the neighbours inside the member, counted for the first member of the slot. */
  readonly icons: Map<string, number>;
}

/** What a node of the member being matched is joined to. */
interface NodeLines {
  readonly outside: Map<string, boolean>;
  readonly icons: Map<string, number>;
}

/** Nodes of one kind in one group of the member, and the slots of that kind they may stand in. */
interface NodeBucket {
  readonly slots: readonly TemplateNodeSlot[];
  readonly nodes: readonly DavNode[];
  readonly slotLines: readonly SlotLines[];
  /** What each node scores in each slot by itself (`scoreAlone`): by slot, then by node. */
  readonly alone: ReadonlyArray<readonly number[]>;
}

function slotLines(build: TemplateBuild, slot: TemplateNodeSlot): SlotLines {
  const { idx } = build;
  const outside = new Map<string, boolean>();
  const partners = new Set<string>();
  const icons = new Map<string, number>();
  let first = true;
  for (const [member, nid] of slot.memberNodes) {
    const scope = scopeOf(idx, member);
    const countIcons = first;
    first = false;
    eachLine(idx, nid, (dir, other, animate) => {
      if (!scope.all.has(other)) {
        const k = `${dir}:${other}`;
        outside.set(k, Boolean(outside.get(k)) || animate);
        return;
      }
      if (!scope.nodes.has(other)) return;
      const partner = build.nodeSlotByActual.get(other);
      if (partner) partners.add(`${dir}:${partner.slotId}`);
      if (countIcons) {
        const icon = idx.nodeById.get(other)?.icon.toLowerCase();
        if (icon) bump(icons, `${dir}:${icon}`);
      }
    });
  }
  return { outside, partners, icons };
}

function nodeLines(idx: DocLikeIndex, scope: GroupScope, nid: string): NodeLines {
  const outside = new Map<string, boolean>();
  const icons = new Map<string, number>();
  eachLine(idx, nid, (dir, other, animate) => {
    if (!scope.all.has(other)) {
      const k = `${dir}:${other}`;
      outside.set(k, Boolean(outside.get(k)) || animate);
    } else if (scope.nodes.has(other)) {
      const icon = idx.nodeById.get(other)?.icon.toLowerCase();
      if (icon) bump(icons, `${dir}:${icon}`);
    }
  });
  return { outside, icons };
}

/**
 * How well a node of the member would stand in a slot by what the two are joined to, wherever the
 * other nodes of the member stand.
 */
function scoreAlone(slot: SlotLines, node: NodeLines): number {
  let score = 0;
  // The same neighbours outside the members; more where the lines are animated alike.
  for (const [k, animated] of node.outside) {
    const inSlot = slot.outside.get(k);
    if (inSlot !== undefined) score += inSlot === animated ? 30 : 20;
  }
  // The icons of the neighbours inside the member: each in common counts for the pair, each that
  // only one of the two has counts against it.
  for (const k of new Set<string>([...slot.icons.keys(), ...node.icons.keys()])) {
    const inSlot = slot.icons.get(k) ?? 0;
    const ofNode = node.icons.get(k) ?? 0;
    score += Math.min(inSlot, ofNode) * 10 - Math.abs(inSlot - ofNode) * 6;
  }
  return score;
}

/**
 * How well a node of the member would stand in a slot by its neighbours inside the member: those that
 * stand in the slots of the slot's own neighbours. `assigned` is where they stand.
 */
function scoreAmong(
  idx: DocLikeIndex,
  assigned: ReadonlyMap<string, TemplateNodeSlot>,
  slot: SlotLines,
  nid: string,
): number {
  let score = 0;
  eachLine(idx, nid, (dir, other) => {
    const partner = assigned.get(other);
    if (partner && slot.partners.has(`${dir}:${partner.slotId}`)) score += 30;
  });
  return score;
}

/**
 * Exchanges the slots of two nodes of one bucket, or moves one to a slot that is free, while all the
 * nodes together then score more: each time the exchange that gives most. Set anew all at once, each by
 * where the others stood before, two rows of like nodes ended crossed over: of each row one node
 * changed places and the next did not.
 */
function exchange(
  idx: DocLikeIndex,
  open: readonly NodeBucket[],
  assigned: Map<string, TemplateNodeSlot>,
): void {
  /** What each node of a bucket scores where it stands. */
  const scoreOf = new Map<string, () => number>();
  for (const { slots, nodes, slotLines, alone } of open) {
    const rowOf = new Map(slots.map((slot, r) => [slot, r]));
    for (const [c, { id }] of nodes.entries()) {
      scoreOf.set(id, () => {
        const slot = assigned.get(id);
        if (!slot) return 0;
        const r = rowOf.get(slot) as number;
        const among = scoreAmong(idx, assigned, slotLines[r] as SlotLines, id);
        return ((alone[r] as readonly number[])[c] as number) + among;
      });
    }
  }
  const stand = (id: string | undefined, slot: TemplateNodeSlot | undefined): void => {
    if (id === undefined) return;
    if (slot) assigned.set(id, slot);
    else assigned.delete(id);
  };
  for (;;) {
    let most = 0;
    let best: (() => void) | undefined;
    for (const { slots, nodes } of open) {
      const nodeIn = new Map(nodes.map(({ id }) => [assigned.get(id), id]));
      for (const { id } of nodes) {
        const from = assigned.get(id);
        for (const to of slots) {
          if (to === from) continue;
          const other = nodeIn.get(to);
          // Only these two and their neighbours score otherwise.
          const near = new Set(other === undefined ? [id] : [id, other]);
          for (const x of [...near]) eachLine(idx, x, (_, y) => near.add(y));
          let gain = 0;
          for (const x of near) gain -= scoreOf.get(x)?.() ?? 0;
          stand(id, to);
          stand(other, from);
          for (const x of near) gain += scoreOf.get(x)?.() ?? 0;
          stand(id, from);
          stand(other, to);
          if (gain <= most) continue;
          most = gain;
          best = () => {
            stand(id, to);
            stand(other, from);
          };
        }
      }
    }
    if (!best) return;
    best();
  }
}

/**
 * Which node of `member` stands in which slot. Nodes pair with slots of their kind in the group
 * they are in. Where several nodes or slots are of one kind, what they are joined to decides,
 * then the order written: first each kind by what is known of the others so far, then all of them
 * together (`exchange`).
 */
function matchNodes(
  build: TemplateBuild,
  member: string,
  matched: readonly GroupPair[],
): Map<string, TemplateNodeSlot> {
  const { idx } = build;
  const scope = scopeOf(idx, member);
  const assigned = new Map<string, TemplateNodeSlot>();
  const open: NodeBucket[] = [];

  for (const [slot, groupId] of matched) {
    const slotsByKind = new Map<string, TemplateNodeSlot[]>();
    const nodesByKind = new Map<string, DavNode[]>();
    for (const ns of slot.nodeSlots) addToMapList(slotsByKind, nodeKind(ns.icon, ns.mount), ns);
    for (const n of idx.directNodes.get(groupId) ?? []) {
      addToMapList(nodesByKind, nodeKind(n.icon.toLowerCase(), n.mount), n);
    }
    for (const [kind, nodes] of nodesByKind) {
      const slots = slotsByKind.get(kind);
      if (!slots || slots.length === 0) continue;
      if (slots.length === 1 && nodes.length === 1) {
        assigned.set((nodes[0] as DavNode).id, slots[0] as TemplateNodeSlot);
      } else {
        const ofSlots = slots.map((s) => slotLines(build, s));
        const ofNodes = nodes.map((n) => nodeLines(idx, scope, n.id));
        const alone = ofSlots.map((slot) => ofNodes.map((node) => scoreAlone(slot, node)));
        open.push({ slots, nodes, slotLines: ofSlots, alone });
      }
    }
  }

  for (const { slots, nodes, slotLines, alone } of open) {
    const scores = slotLines.map((ofSlot, r) =>
      nodes.map(
        ({ id }, c) =>
          ((alone[r] as readonly number[])[c] as number) + scoreAmong(idx, assigned, ofSlot, id),
      ),
    );
    for (const [r, c] of solveOptimalAssignment(slots.length, nodes.length, scores))
      assigned.set((nodes[c] as DavNode).id, slots[r] as TemplateNodeSlot);
  }
  exchange(idx, open, assigned);
  return assigned;
}

/**
 * Enters the nodes of `member` in the slots `assigned` gives them. A node with no slot gets a
 * new one, right after the slot of the node written before it.
 */
function placeNodes(
  build: TemplateBuild,
  member: string,
  matched: readonly GroupPair[],
  assigned: ReadonlyMap<string, TemplateNodeSlot>,
): void {
  for (const [slot, groupId] of matched) {
    const nodes = build.idx.directNodes.get(groupId) ?? [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i] as DavNode;
      const found = assigned.get(node.id);
      if (found) {
        found.memberNodes.set(member, node.id);
        build.nodeSlotByActual.set(node.id, found);
        continue;
      }
      let previous: TemplateNodeSlot | undefined;
      for (let pi = i - 1; pi >= 0 && previous === undefined; pi--) {
        previous = build.nodeSlotByActual.get((nodes[pi] as DavNode).id);
      }
      insertAfter(slot.nodeSlots, newNodeSlot(build, member, node), previous);
    }
  }
}

/**
 * The template of a class: the tree of its anchor, with every other member matched into it in
 * turn, first its groups, then the nodes of the groups that found a slot.
 */
function buildLikeClassMapping(idx: DocLikeIndex, members: readonly string[]): LikeClassMapping {
  const build: TemplateBuild = {
    idx,
    nodeSlotByActual: new Map(),
    groupSlotCount: 0,
    nodeSlotCount: 0,
  };
  const anchor = members[0] as string;
  const rootSlot = newSubtreeSlots(build, anchor, anchor);
  for (const member of members.slice(1)) {
    const matched: GroupPair[] = [];
    matchGroups(build, member, rootSlot, member, matched);
    placeNodes(build, member, matched, matchNodes(build, member, matched));
  }
  return { rootSlot, nodeSlotByActual: build.nodeSlotByActual };
}

/** The members of a class, anchor first, and how deep its members lie: deepest and least deep. */
interface WrittenClass {
  members: string[];
  maxDepth: number;
  depth: number;
}

/** The groups the likes of `doc` join, straight or by way of others: one class for each set. */
function writtenClasses(doc: DavDocument, idx: DocLikeIndex): WrittenClass[] {
  const uf = new Map<string, string>();
  const find = (x: string): string => {
    let r = x;
    while (uf.get(r) !== undefined && uf.get(r) !== r) r = uf.get(r) as string;
    let cur = x;
    while (cur !== r) {
      const nxt = uf.get(cur) as string;
      uf.set(cur, r);
      cur = nxt;
    }
    return r;
  };
  const unite = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) uf.set(rb, ra);
  };

  const validOutgoingLike = new Set<string>();
  const referencedCount = new Map<string, number>();
  for (const g of doc.groups) {
    if (g.like === undefined) continue;
    const target = g.like;
    if (!idx.groupById.has(target)) continue;
    if (
      target === g.id ||
      isAncestorOf(idx.groupById, g.id, target) ||
      isAncestorOf(idx.groupById, target, g.id)
    ) {
      continue;
    }
    if (!uf.has(g.id)) uf.set(g.id, g.id);
    if (!uf.has(target)) uf.set(target, target);
    unite(g.id, target);
    validOutgoingLike.add(g.id);
    referencedCount.set(target, (referencedCount.get(target) ?? 0) + 1);
  }

  const comps = new Map<string, string[]>();
  for (const id of uf.keys()) addToMapList(comps, find(id), id);

  // Each class with its anchor first: the member that names no other, then the one named most
  // often, then the one written first. The other members follow in the order written.
  const rawClasses: WrittenClass[] = [];
  for (const memberIds of comps.values()) {
    if (memberIds.length < 2) continue;
    // Ensure no member is an ancestor of another (can happen via indirect chains across levels)
    const cleanMembers = memberIds.filter(
      (id) => !memberIds.some((other) => other !== id && isAncestorOf(idx.groupById, other, id)),
    );
    if (cleanMembers.length < 2) continue;
    cleanMembers.sort((a, b) => {
      const aRoot = validOutgoingLike.has(a) ? 1 : 0;
      const bRoot = validOutgoingLike.has(b) ? 1 : 0;
      if (aRoot !== bRoot) return aRoot - bRoot;
      const aRef = referencedCount.get(a) ?? 0;
      const bRef = referencedCount.get(b) ?? 0;
      if (aRef !== bRef) return bRef - aRef;
      const aDecl = idx.groupDeclIdx.get(a) ?? 0;
      const bDecl = idx.groupDeclIdx.get(b) ?? 0;
      return aDecl - bDecl;
    });
    // Keep anchor at [0] and sort remaining members by declaration order
    const [anchor, ...rest] = cleanMembers;
    rest.sort((a, b) => (idx.groupDeclIdx.get(a) ?? 0) - (idx.groupDeclIdx.get(b) ?? 0));
    const ordered = [anchor as string, ...rest];
    const depths = ordered.map((id) => groupDepth(idx.groupById, id));
    rawClasses.push({
      members: ordered,
      maxDepth: Math.max(...depths),
      depth: Math.min(...depths),
    });
  }
  return rawClasses;
}

/**
 * Without the classes that lie inside the members of a class above them, one group in each
 * member: the template of the class above pairs those groups already.
 */
function withoutSubsumed(idx: DocLikeIndex, rawClasses: readonly WrittenClass[]): WrittenClass[] {
  const subsumed = new Set<number>();
  for (let i = 0; i < rawClasses.length; i++) {
    const inner = rawClasses[i] as WrittenClass;
    for (let j = 0; j < rawClasses.length; j++) {
      if (i === j) continue;
      const outer = rawClasses[j] as WrittenClass;
      if (outer.depth >= inner.depth) continue;
      const outerOwners = new Set<string>();
      let allInside = true;
      for (const mid of inner.members) {
        const owner = outer.members.find((om) => isAncestorOf(idx.groupById, om, mid));
        if (!owner || outerOwners.has(owner)) {
          allInside = false;
          break;
        }
        outerOwners.add(owner);
      }
      if (allInside) {
        subsumed.add(i);
        break;
      }
    }
  }
  return rawClasses.filter((_, i) => !subsumed.has(i));
}

/**
 * Resolves all valid `like` equivalence classes in `doc`, sorted bottom-up by nesting depth.
 * Cached per `DavDocument` via WeakMap; returns `[]` immediately when no group uses `like`.
 */
export function resolveLikeClasses(doc: DavDocument): readonly LikeClass[] {
  if (!hasLikeGroups(doc)) return [];
  const cached = likeClassCache.get(doc);
  if (cached !== undefined) return cached;

  const idx = buildDocLikeIndex(doc);
  const kept = withoutSubsumed(idx, writtenClasses(doc, idx));
  // Bottom-up order (deepest first)
  kept.sort(
    (a, b) =>
      b.maxDepth - a.maxDepth ||
      (idx.groupDeclIdx.get(a.members[0] as string) ?? 0) -
        (idx.groupDeclIdx.get(b.members[0] as string) ?? 0),
  );

  const out: LikeClass[] = [];
  for (const item of kept) {
    const firstPar = idx.groupById.get(item.members[0] as string)?.parentId ?? null;
    const sameParent = item.members.every(
      (id) => (idx.groupById.get(id)?.parentId ?? null) === firstPar,
    );
    const isParallelSiblings = sameParent;
    const mapping = buildLikeClassMapping(idx, item.members);
    out.push({
      id: item.members[0] as string,
      members: item.members,
      isParallelSiblings,
      mapping,
    });
  }

  likeClassCache.set(doc, out);
  return out;
}
