/**
 * Unified integer grid-cell state (`GridState`) and structural metadata (`GridMeta`) for the
 * elastic grid-native search (`W2`).
 *
 * Every active leaf box (node or empty group) sits at an integer cell `(col[b], row[b])`. Non-empty
 * groups are the bounding rectangles `[c0[g]..c1[g]] × [r0[g]..r1[g]]` of their children.
 *
 * Invariants maintained by construction:
 * - No two leaves share a cell; no two sibling boxes in any group have overlapping cell spans.
 * - Every written `like` follower mirrors its root leader's exact relative internal cell offsets
 *   and border pin sides; sibling written `like` piles stack vertically in order in one column.
 * - Every `mount: border` node stands strictly on its assigned outer edge of its group, alone on
 *   that border column/row relative to non-pinned siblings, and clear of corners.
 */
import type { CellSnap } from './arrangement';
import type { Engine } from './engine';
import { GZ } from './gz';
import type { Model } from './model';
import { NH, NW } from './params';
import { partsOf, partsOfFollower } from './piles';

/** A follower (written `like` or detected copy) and the exact mapping from its ultimate root leader. */
export interface WrittenLike {
  follower: number;
  root: number;
  depth: number;
  /** True iff every link from `follower` to `root` is written `like` (hard invariant). */
  written: boolean;
  /** Pairs `[rootPart, followerPart]` for every active leaf inside root/follower. */
  leafPairs: Array<readonly [number, number]>;
  /** All active part pairs `[rootPart, followerPart]` (groups and leaves). */
  allPairs: Array<readonly [number, number]>;
}

/**
 * An atomic sibling unit inside parent group `g`: either a single non-pin child `[b]`, or a
 * vertical pile `[p0, p1, ..., pk]` of sibling written-`like` groups that move together so they
 * never split or unstack.
 */
export interface SiblingUnit {
  id: number;
  parent: number;
  members: number[];
  /** All active leaves inside all members of this unit. */
  leaves: Int32Array;
  /** All active boxes of this unit: its members and what is inside them. */
  boxes: Int32Array;
  /** Whether any member is a non-leaf group (or a pile of groups). */
  isGroupUnit: boolean;
}

/** Precomputed fan data for exact fast `partedOf` / `downOf` in cell space. */
export interface CellFan {
  from: number;
  to: Int32Array;
  aside: Int32Array;
}

/** Precomputed static internal flow DAG for a leaf group (used by zero-alloc `dagRemakeLocal`). */
export interface LeafDag {
  readonly rank: Int32Array;
  readonly maxRank: number;
  readonly adjAt: Int32Array;
  readonly adjList: Int32Array;
  readonly stageAt: Int32Array;
  readonly stageNodes: Int32Array;
}

/** Precomputed structural metadata for the active piece of a `Model`. */
export interface GridMeta {
  readonly m: Model;
  readonly n: number;
  readonly list: number[];
  readonly active: Uint8Array;
  readonly depth: Int32Array;
  /** Active leaf boxes (nodes and empty groups): `kids[b].length === 0`. */
  readonly isLeaf: Uint8Array;
  readonly leaves: Int32Array;
  /** Active non-leaf groups (including root 0), sorted deepest-first. */
  readonly groupsDeep: Int32Array;
  /** Active non-leaf groups (including root 0), sorted shallowest-first (root 0 first). */
  readonly groupsShallow: Int32Array;
  /** Active children of each box. */
  readonly kids: number[][];
  /** Non-pin active children of each group. */
  readonly coreKids: number[][];
  /** Active `mount: border` children of each group. */
  readonly pinsOf: number[][];
  readonly isPin: Uint8Array;
  /** Active leaves inside the subtree of each box `b`. */
  readonly subLeaves: Int32Array[];
  /** Written `like` followers sorted deepest-first so inner likes mirror before outer likes. */
  readonly writtenLikes: WrittenLike[];
  /** Direct written `like` followers triggered when root `r` changes (deepest-first). */
  readonly writtenByRoot: Map<number, WrittenLike[]>;
  /** 1 for any box equal to or inside a written `like` follower (edited via its root, not directly). */
  readonly inWrittenFollower: Uint8Array;
  /** 1 for any box equal to or inside a written `like` root leader (edits must mirror to followers). */
  readonly inWrittenLeader: Uint8Array;
  /** All written `like` twin pairs `[a, b]` (active) whose spans must stay equal. */
  readonly writtenTwinSpans: Array<readonly [number, number]>;
  /** All active non-written twin pairs `[a, b]` (for `unlike` soft penalty). */
  readonly softTwinPairs: Array<{ a: number; b: number; parts: Array<readonly [number, number]> }>;
  /** Sibling written-`like` pairs `[above, below]` that must stand stacked in one column. */
  readonly alikePairs: Array<readonly [number, number]>;
  /** Sibling written-`like` piles (each length >= 2) inside each parent. */
  readonly piles: number[][];
  /** Atomic sibling units for each group `g`. */
  readonly unitsOf: SiblingUnit[][];
  /** Whether the copies of a pile are units of their own, with room for others between them. */
  readonly apart: boolean;
  readonly piled: Uint8Array;
  readonly pileUnits: Map<number, number[][]>;
  /** Unit index within `unitsOf[parent[b]]` for each non-pin active child `b`, or -1. */
  readonly unitIdxOf: Int32Array;
  /** Active edges (indices into `m.edges` where both endpoints are active). */
  readonly activeEdges: Int32Array;
  /** For each active edge index `ei`: active incident edges of each leaf/box. */
  readonly edgesOfBox: Int32Array[];
  /** Active leaf groups (non-follower, `coreKids.length >= 2`, all core kids are leaves). */
  readonly leafGroups: number[];
  /** Editable non-follower groups that have >= 2 sibling units (for zone macro-moves). */
  readonly macroGroups: number[];
  /** Editable non-follower non-pin leaf nodes (for local node slides/swaps). */
  readonly movableNodes: number[];
  /** Editable non-follower border pins (for pin side flips/slides). */
  readonly movablePins: number[];
  /** Unique parents of written `like` followers, sorted deepest-first (for zero-alloc `legalizeFrom`). */
  readonly writtenFollowerParents: Int32Array;
  /** Non-phantom, non-follower leaf core kids per group (for zero-alloc `moveNodeSwap`). */
  readonly coreLeafSibs: Int32Array[];
  /** Non-phantom leaf core kids per group (for zero-alloc `alignNodesToPartners`). */
  readonly coreLeafKids: Int32Array[];
  /** 1 for every group in `leafGroups`. */
  readonly isLeafGroup: Uint8Array;
  /** Precomputed cumulative weights & total weight for `pickMacroGroup`. */
  readonly macroGroupCumW: Int32Array;
  readonly macroGroupTotalW: number;
  /** Precomputed static internal DAG for leaf groups (for zero-alloc `dagRemakeLocal`). */
  readonly leafDag: Array<LeafDag | undefined>;
  /** 1 for groups locked as a straight single row of work or folded text-like chain (`isLockedGroup`). */
  readonly lockedGroups: Uint8Array;
  /** 1 for boxes connected directly OR via a mirrored follower counterpart (`m.connected` union). */
  readonly connected: Uint8Array;
  /** Flow direction matrix between sibling units in `g`: `unitFlow[g][u*k+v] > 0` if work flows `u -> v`. */
  readonly unitFlow: Map<number, Int32Array>;
  /** Connected sibling unit pairs in `g` with total edge weight. */
  readonly unitAdj: Map<number, Array<Array<{ to: number; weight: number; flowDir: number }>>>;
  /** `unitAdj` as flat lists: of unit `i` the pairs of neighbour and weight from `at[i]` to `at[i + 1]`. */
  readonly unitNear: Array<{ at: Int32Array; to: Int32Array } | undefined>;
  readonly unitFlowOf: Array<Int32Array | undefined>;
  /** `kids` of the groups in the order of `groupsDeep`, one after another. */
  readonly kidAt: Int32Array;
  readonly kidList: Int32Array;
  /** Precomputed data for fast exact `turnedOf`, `partedOf`, `downOf`, `climbOf`, `aboveOf`. */
  readonly branchFrom: Int32Array;
  readonly branchTo: Int32Array;
  readonly branchWays: number;
  readonly fans: CellFan[];
  readonly edgeFan: Int32Array;
  readonly reachStarts: Int32Array;
  readonly reachTargets: Int32Array[];
  readonly asksWork: Array<{ from: number; to: number; lines: number }>;
  /** Per-edge canonical trunk group id (edges sharing hub+style+role share a trunk). */
  readonly edgeSrcTrunk: Int32Array;
  readonly edgeDstTrunk: Int32Array;
  /** Edge is flow work (`kind === 0 && work`) and neither endpoint is inside the other. */
  readonly edgeIsWork: Uint8Array;
  /** Group ancestor bit/table: `isAnc(g, b)` via `m.tin`/`m.tout`. */
  readonly hasPins: boolean;
  /** Total non-phantom active nodes. */
  readonly realNodes: number;
  /** Average cell pitch estimates from `prm`. */
  readonly pitchX: number;
  readonly pitchY: number;
  readonly fitW: number;
  readonly fitH: number;
  readonly ahead: number;
}

/** Whether box `b` is inside (or equal to) box `s`. */
export function isInside(m: Model, b: number, s: number): boolean {
  return (
    (m.tin[s] as number) <= (m.tin[b] as number) && (m.tout[b] as number) <= (m.tout[s] as number)
  );
}

/** Whether follower `b` follows its root leader via written `like` links all the way up. */
function isWrittenChain(m: Model, leadOf: Int32Array, b: number): boolean {
  for (let x = b; (leadOf[x] as number) >= 0; x = leadOf[x] as number) {
    const lead = leadOf[x] as number;
    const f = (m.followers.get(lead) ?? []).find((e) => e.target === x);
    if (!f?.written) return false;
  }
  return true;
}

/** Builds `GridMeta` once for the active piece of `eng`. */
export function buildGridMeta(eng: Engine, apart = false): GridMeta {
  const { m, prm, leadOf } = eng;
  const n = m.n;
  const list = eng.boxesOf(0);
  const active = new Uint8Array(n);
  for (const b of list) active[b] = 1;

  const depth = new Int32Array(n);
  const walk = [0];
  for (let i = 0; i < walk.length; i++) {
    const g = walk[i] as number;
    for (const k of m.kids[g] as number[]) {
      depth[k] = (depth[g] as number) + 1;
      walk.push(k);
    }
  }

  const kids: number[][] = Array.from({ length: n }, () => []);
  const coreKids: number[][] = Array.from({ length: n }, () => []);
  const pinsOf: number[][] = Array.from({ length: n }, () => []);
  const isPin = new Uint8Array(n);
  const isLeaf = new Uint8Array(n);
  const leafList: number[] = [];
  const groupList: number[] = [];
  let hasPins = false;
  let realNodes = 0;

  for (const b of list) {
    if (m.isGroup[b]) {
      const ks = (m.kids[b] as number[]).filter((k) => active[k] === 1);
      kids[b] = ks;
      if (ks.length === 0 && b > 0) {
        isLeaf[b] = 1;
        leafList.push(b);
      } else {
        groupList.push(b);
      }
    } else {
      isLeaf[b] = 1;
      leafList.push(b);
      if (!m.phantom[b]) realNodes++;
      if (m.mounted[b]) {
        isPin[b] = 1;
        hasPins = true;
      }
    }
  }

  for (const g of groupList) {
    const ks = kids[g] as number[];
    for (const k of ks) {
      if (isPin[k]) (pinsOf[g] as number[]).push(k);
      else (coreKids[g] as number[]).push(k);
    }
    // Preserve engine's deterministic pin ordering
    const engPins = g > 0 ? eng.pinsOf[g] : undefined;
    if (engPins && (pinsOf[g] as number[]).length > 1) {
      const idx = new Map(engPins.map((p, i) => [p, i]));
      (pinsOf[g] as number[]).sort((a, b) => (idx.get(a) ?? 0) - (idx.get(b) ?? 0));
    }
  }

  const groupsShallow = Int32Array.from(
    [...groupList].sort((a, b) => (depth[a] as number) - (depth[b] as number) || a - b),
  );
  const groupsDeep = Int32Array.from(
    [...groupList].sort((a, b) => (depth[b] as number) - (depth[a] as number) || a - b),
  );
  const leaves = Int32Array.from(leafList);

  // Collect leaves in every box's subtree (deepest-first)
  const subLeavesArr: number[][] = Array.from({ length: n }, () => []);
  for (const l of leafList) subLeavesArr[l] = [l];
  for (const g of groupsDeep) {
    const out: number[] = [];
    for (const k of kids[g] as number[]) {
      for (const l of subLeavesArr[k] as number[]) out.push(l);
    }
    subLeavesArr[g] = out;
  }
  const subLeaves = subLeavesArr.map((a) => Int32Array.from(a));

  // Follower structure: mirror ALL `leadOf` followers (both written `like` AND detected copies,
  // matching `Arrangement.arranges(g)` / `reindex(g)` so twin AZs & nested copies stay identical!).
  const writtenLikes: WrittenLike[] = [];
  const inWrittenFollower = new Uint8Array(n);
  const inWrittenLeader = new Uint8Array(n);
  const followerBoxes: number[] = [];
  for (const b of list) {
    if (b > 0 && (leadOf[b] as number) >= 0) {
      followerBoxes.push(b);
    }
  }
  // Deepest-first so nested likes mirror inside-out
  followerBoxes.sort((a, b) => (depth[b] as number) - (depth[a] as number) || a - b);
  for (const f of followerBoxes) {
    const { root, parts } = partsOf(m, leadOf, f);
    if (!active[root]) continue;
    const written = isWrittenChain(m, leadOf, f);
    const allPairs: Array<readonly [number, number]> = [];
    const leafPairs: Array<readonly [number, number]> = [];
    for (const [rb, fb] of parts) {
      if (!active[rb] || !active[fb]) continue;
      allPairs.push([rb, fb]);
      if (isLeaf[rb] && isLeaf[fb]) leafPairs.push([rb, fb]);
      inWrittenFollower[fb] = 1;
      inWrittenLeader[rb] = 1;
    }
    inWrittenLeader[root] = 1;
    writtenLikes.push({
      follower: f,
      root,
      depth: depth[f] as number,
      written,
      leafPairs,
      allPairs,
    });
  }
  const writtenByRoot = new Map<number, WrittenLike[]>();
  for (const wl of writtenLikes) {
    const arr = writtenByRoot.get(wl.root);
    if (arr) arr.push(wl);
    else writtenByRoot.set(wl.root, [wl]);
  }

  // Locked single-row / folded groups and follower-aware connectivity
  const lockedGroups = new Uint8Array(n);
  for (const g of groupList) {
    if (eng.isLockedGroup(g)) lockedGroups[g] = 1;
  }
  const connected = new Uint8Array(n);
  for (const b of list) {
    if (m.connected[b]) connected[b] = 1;
  }
  for (const wl of writtenLikes) {
    for (const [rb, fb] of wl.allPairs) {
      if (connected[fb]) connected[rb] = 1;
    }
  }

  // Twin spans: written pairs (hard equal spans) and soft twins (for `unlike` cost)
  const writtenTwinSpans: Array<readonly [number, number]> = [];
  const softTwinPairs: Array<{ a: number; b: number; parts: Array<readonly [number, number]> }> =
    [];
  const seenSpan = new Set<number>();
  for (const tp of m.twinPairs) {
    if (!active[tp.a] || !active[tp.b]) continue;
    if (tp.written) {
      for (const [ka, kb] of partsOfFollower(m, tp.a, tp.b)) {
        if (!active[ka] || !active[kb] || !m.isGroup[ka] || !m.isGroup[kb]) continue;
        const key = Math.min(ka, kb) * n + Math.max(ka, kb);
        if (!seenSpan.has(key)) {
          seenSpan.add(key);
          writtenTwinSpans.push([ka, kb]);
        }
      }
    } else {
      const parts: Array<readonly [number, number]> = [];
      for (const [ka, kb] of partsOfFollower(m, tp.a, tp.b)) {
        if (!active[ka] || !active[kb] || m.phantom[ka] || m.phantom[kb]) continue;
        parts.push([ka, kb]);
      }
      softTwinPairs.push({ a: tp.a, b: tp.b, parts });
    }
  }

  // Sibling written `like` pairs and piles
  const alikePairs: Array<readonly [number, number]> = [];
  for (const [a, b] of eng.alike) {
    if (active[a] && active[b]) alikePairs.push([a, b]);
  }
  const piles: number[][] = [];
  for (const pile of eng.piles) {
    const ms = pile.filter((b) => active[b] === 1);
    if (ms.length >= 2) piles.push(ms);
  }

  // Build atomic sibling units for each group (piles fuse into one unit)
  const pileOfBox = new Map<number, number[]>();
  for (const pile of piles) {
    for (const b of pile) pileOfBox.set(b, pile);
  }
  const boxesOf = (from: readonly number[]): Int32Array => {
    const out = [...from];
    for (let i = 0; i < out.length; i++) out.push(...(kids[out[i] as number] as number[]));
    return Int32Array.from(out);
  };
  const unitsOf: SiblingUnit[][] = Array.from({ length: n }, () => []);
  const unitIdxOf = new Int32Array(n).fill(-1);
  for (const g of groupsShallow) {
    const addedPiles = new Set<number[]>();
    const units: SiblingUnit[] = [];
    for (const k of coreKids[g] as number[]) {
      const pile = apart ? undefined : pileOfBox.get(k);
      if (pile) {
        if (addedPiles.has(pile)) continue;
        addedPiles.add(pile);
        const members = pile.filter((b) => (m.parent[b] as number) === g && !isPin[b]);
        const lv: number[] = [];
        for (const mb of members) for (const l of subLeaves[mb] as Int32Array) lv.push(l);
        const uid = units.length;
        for (const mb of members) unitIdxOf[mb] = uid;
        units.push({
          id: uid,
          parent: g,
          members,
          leaves: Int32Array.from(lv),
          boxes: boxesOf(members),
          isGroupUnit: true,
        });
      } else {
        const uid = units.length;
        unitIdxOf[k] = uid;
        units.push({
          id: uid,
          parent: g,
          members: [k],
          leaves: subLeaves[k] as Int32Array,
          boxes: boxesOf([k]),
          isGroupUnit: !isLeaf[k],
        });
      }
    }
    unitsOf[g] = units;
  }
  // Which boxes are of a pile, and with the piles apart the units of each pile, in its order.
  const piled = new Uint8Array(n);
  for (const pile of piles) for (const b of pile) piled[b] = 1;
  const pileUnits = new Map<number, number[][]>();
  if (apart) {
    for (const pile of piles) {
      const g = m.parent[pile[0] as number] as number;
      const us = pile.map((b) => unitIdxOf[b] as number).filter((u) => u >= 0);
      if (us.length < 2) continue;
      const list = pileUnits.get(g) ?? [];
      list.push(us);
      pileUnits.set(g, list);
    }
  }

  // Active edges and box incidence
  const activeEdgeList: number[] = [];
  const edgesOfBoxArr: number[][] = Array.from({ length: n }, () => []);
  const edgeIsWork = new Uint8Array(m.edges.length);
  for (let ei = 0; ei < m.edges.length; ei++) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (!active[e.u] || !active[e.v] || e.u === e.v) continue;
    activeEdgeList.push(ei);
    (edgesOfBoxArr[e.u] as number[]).push(ei);
    (edgesOfBoxArr[e.v] as number[]).push(ei);
    if (e.kind === 0 && e.work && !isInside(m, e.u, e.v) && !isInside(m, e.v, e.u)) {
      edgeIsWork[ei] = 1;
    }
  }
  const activeEdges = Int32Array.from(activeEdgeList);
  const edgesOfBox = edgesOfBoxArr.map((a) => Int32Array.from(a));

  // Unit-level flow & adjacency inside every group (for smart macro-moves & elastic push tie-breaks)
  const unitFlow = new Map<number, Int32Array>();
  const unitAdj = new Map<number, Array<Array<{ to: number; weight: number; flowDir: number }>>>();
  const unitNear: Array<{ at: Int32Array; to: Int32Array } | undefined> = new Array(n);
  const unitFlowOf: Array<Int32Array | undefined> = new Array(n);
  for (const g of groupsShallow) {
    const units = unitsOf[g] as SiblingUnit[];
    const k = units.length;
    if (k < 2) continue;
    const flow = new Int32Array(k * k);
    const weight = new Int32Array(k * k);
    for (const ei of activeEdgeList) {
      const e = m.edges[ei] as (typeof m.edges)[number];
      if (e.lca !== g) continue;
      const ua = unitIdxOf[e.cu] as number;
      const ub = unitIdxOf[e.cv] as number;
      if (ua < 0 || ub < 0 || ua === ub) continue;
      const w = e.kind === 0 ? 3 : 1;
      weight[ua * k + ub] = (weight[ua * k + ub] as number) + w;
      weight[ub * k + ua] = (weight[ub * k + ua] as number) + w;
      if (e.kind === 0 && e.work) {
        flow[ua * k + ub] = (flow[ua * k + ub] as number) + 1;
      }
    }
    const adj: Array<Array<{ to: number; weight: number; flowDir: number }>> = Array.from(
      { length: k },
      () => [],
    );
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) {
        if (i === j) continue;
        const w = weight[i * k + j] as number;
        if (w <= 0) continue;
        const dir = (flow[i * k + j] as number) - (flow[j * k + i] as number);
        (adj[i] as Array<{ to: number; weight: number; flowDir: number }>).push({
          to: j,
          weight: w,
          flowDir: dir,
        });
      }
      (adj[i] as Array<{ to: number; weight: number; flowDir: number }>).sort(
        (a, b) => b.weight - a.weight || a.to - b.to,
      );
    }
    unitFlow.set(g, flow);
    unitAdj.set(g, adj);
    unitFlowOf[g] = flow;
    const at = new Int32Array(k + 1);
    const to: number[] = [];
    for (let i = 0; i < k; i++) {
      for (const nb of adj[i] as Array<{ to: number; weight: number }>) to.push(nb.to, nb.weight);
      at[i + 1] = to.length;
    }
    unitNear[g] = { at, to: Int32Array.from(to) };
  }
  const kidAt = new Int32Array(groupsDeep.length + 1);
  const kidOut: number[] = [];
  for (let i = 0; i < groupsDeep.length; i++) {
    kidOut.push(...(kids[groupsDeep[i] as number] as number[]));
    kidAt[i + 1] = kidOut.length;
  }

  // Editable pools (excluding followers, locked single-row/folded groups, and unconnected peer bags)
  const leafGroups: number[] = [];
  const macroGroups: number[] = [];
  const movableNodes: number[] = [];
  const movablePins: number[] = [];
  for (const g of groupsShallow) {
    if (g > 0 && inWrittenFollower[g]) continue;
    if (lockedGroups[g]) continue;
    const ck = coreKids[g] as number[];
    const hasConnectedCore = ck.some((c) => connected[c] === 1);
    if (g > 0 && ck.length >= 2 && ck.every((c) => isLeaf[c] === 1) && hasConnectedCore) {
      leafGroups.push(g);
    }
    if ((unitsOf[g] as SiblingUnit[]).length >= 2) {
      macroGroups.push(g);
    }
  }
  for (const b of leafList) {
    if (inWrittenFollower[b]) continue;
    if (isPin[b]) movablePins.push(b);
    else if (!m.phantom[b] && connected[b] && !lockedGroups[m.parent[b] as number]) {
      movableNodes.push(b);
    }
  }

  // Precomputed zero-alloc move/compaction tables
  const wfParentSet = new Set<number>();
  for (const wl of writtenLikes) wfParentSet.add(m.parent[wl.follower] as number);
  const writtenFollowerParents = Int32Array.from(
    [...wfParentSet].sort((a, b) => (depth[b] as number) - (depth[a] as number) || a - b),
  );
  const coreLeafSibs: Int32Array[] = Array.from({ length: n }, () => new Int32Array(0));
  const coreLeafKids: Int32Array[] = Array.from({ length: n }, () => new Int32Array(0));
  for (const g of groupList) {
    const ck = coreKids[g] as number[];
    const sibs: number[] = [];
    const lks: number[] = [];
    for (let i = 0; i < ck.length; i++) {
      const c = ck[i] as number;
      if (isLeaf[c] === 1 && !m.phantom[c]) {
        lks.push(c);
        if (!inWrittenFollower[c]) sibs.push(c);
      }
    }
    coreLeafSibs[g] = Int32Array.from(sibs);
    coreLeafKids[g] = Int32Array.from(lks);
  }
  const isLeafGroup = new Uint8Array(n);
  for (const g of leafGroups) isLeafGroup[g] = 1;
  const macroGroupCumW = new Int32Array(macroGroups.length);
  let macroGroupTotalW = 0;
  for (let i = 0; i < macroGroups.length; i++) {
    const g = macroGroups[i] as number;
    const k = (unitsOf[g] as SiblingUnit[]).length;
    const depthBoost = g === 0 ? 4 : depth[g] === 1 ? 2 : 1;
    const lv = (subLeaves[g] as Int32Array).length;
    const megaBoost =
      (GZ.mw7 ?? 1) !== 0 && g > 0 && lv > 4 ? Math.min(2.5, Math.sqrt(lv / 4)) : 1;
    macroGroupTotalW += Math.max(1, Math.round(k * depthBoost * megaBoost));
    macroGroupCumW[i] = macroGroupTotalW;
  }

  // Precompute static internal flow DAGs for leaf groups (replaces per-call Kahn topo in dagRemakeLocal)
  const leafDag: Array<LeafDag | undefined> = new Array(n);
  for (const g of groupList) {
    if (lockedGroups[g]) continue;
    const ck = coreKids[g] as number[];
    const k = ck.length;
    if (k < 2) continue;
    const idxOf = new Map<number, number>();
    for (let i = 0; i < k; i++) idxOf.set(ck[i] as number, i);
    const out: number[][] = Array.from({ length: k }, () => []);
    const inp: number[][] = Array.from({ length: k }, () => []);
    const indeg = new Int32Array(k);
    const internalAdj: number[][] = Array.from({ length: k }, () => []);
    const seenEdge = new Set<number>();
    const addInternalEdge = (ui: number, vi: number, isWork: boolean): void => {
      if (ui === vi) return;
      (internalAdj[ui] as number[]).push(vi);
      (internalAdj[vi] as number[]).push(ui);
      if (!isWork) return;
      const key = ui * k + vi;
      if (seenEdge.has(key)) return;
      seenEdge.add(key);
      (out[ui] as number[]).push(vi);
      (inp[vi] as number[]).push(ui);
      indeg[vi] = (indeg[vi] as number) + 1;
    };
    for (let i = 0; i < k; i++) {
      const u = ck[i] as number;
      const es = edgesOfBox[u] as Int32Array;
      for (let j = 0; j < es.length; j++) {
        const e = m.edges[es[j] as number] as (typeof m.edges)[number];
        if (e.u !== u) continue;
        const vi = idxOf.get(e.v);
        if (vi === undefined) continue;
        addInternalEdge(i, vi, e.kind === 0 && e.work);
      }
    }
    const wls = writtenByRoot.get(g);
    if (wls) {
      for (const wl of wls) {
        const fToIdx = new Map<number, number>();
        for (const [rb, fb] of wl.allPairs) {
          const idx = idxOf.get(rb);
          if (idx !== undefined) fToIdx.set(fb, idx);
        }
        for (const [fb, ui] of fToIdx) {
          const es = edgesOfBox[fb] as Int32Array;
          for (let j = 0; j < es.length; j++) {
            const e = m.edges[es[j] as number] as (typeof m.edges)[number];
            if (e.u !== fb) continue;
            const vi = fToIdx.get(e.v);
            if (vi === undefined) continue;
            addInternalEdge(ui, vi, e.kind === 0 && e.work);
          }
        }
      }
    }
    const rank = new Int32Array(k);
    const q: number[] = [];
    const rem = indeg.slice();
    for (let i = 0; i < k; i++) if (rem[i] === 0) q.push(i);
    const topo: number[] = [];
    for (let h = 0; h < q.length; h++) {
      const u = q[h] as number;
      topo.push(u);
      const ru = rank[u] as number;
      for (const v of out[u] as number[]) {
        if (ru + 1 > (rank[v] as number)) rank[v] = ru + 1;
        rem[v] = (rem[v] as number) - 1;
        if (rem[v] === 0) q.push(v);
      }
    }
    if (topo.length < k) {
      for (let i = 0; i < k; i++) {
        if ((rem[i] as number) > 0) topo.push(i);
      }
    }
    let maxRank = 0;
    for (let i = 0; i < k; i++) if ((rank[i] as number) > maxRank) maxRank = rank[i] as number;
    if (maxRank > 0) {
      for (let ti = topo.length - 1; ti >= 0; ti--) {
        const u = topo[ti] as number;
        if ((inp[u] as number[]).length > 0 || (out[u] as number[]).length === 0) continue;
        let minChild = maxRank;
        for (const v of out[u] as number[]) {
          if ((rank[v] as number) - 1 < minChild) minChild = (rank[v] as number) - 1;
        }
        if (minChild > (rank[u] as number)) rank[u] = minChild;
      }
    }
    const adjAt = new Int32Array(k + 1);
    let totAdj = 0;
    for (let i = 0; i < k; i++) {
      adjAt[i] = totAdj;
      totAdj += (internalAdj[i] as number[]).length;
    }
    adjAt[k] = totAdj;
    const adjList = new Int32Array(totAdj);
    for (let i = 0; i < k; i++) {
      const arr = internalAdj[i] as number[];
      const off = adjAt[i] as number;
      for (let j = 0; j < arr.length; j++) adjList[off + j] = arr[j] as number;
    }
    const numStages = maxRank + 1;
    const stageCounts = new Int32Array(numStages);
    for (let i = 0; i < k; i++) stageCounts[rank[i] as number] = (stageCounts[rank[i] as number] as number) + 1;
    const stageAt = new Int32Array(numStages + 1);
    for (let s = 0; s < numStages; s++) stageAt[s + 1] = (stageAt[s] as number) + (stageCounts[s] as number);
    const stageCur = stageAt.slice(0, numStages);
    const stageNodes = new Int32Array(k);
    for (let i = 0; i < k; i++) {
      const s = rank[i] as number;
      const pos = stageCur[s] as number;
      stageNodes[pos] = i;
      stageCur[s] = pos + 1;
    }
    leafDag[g] = { rank, maxRank, adjAt, adjList, stageAt, stageNodes };
  }

  // Precompute exact cell-space shape tables (matching judge.ts: turnedOf, partedOf, climbOf, aboveOf)
  // 1. Branches (turnedOf)
  const bFrom: number[] = [];
  const bTo: number[] = [];
  const wayMap = new Map<number, number>();
  const tellBranch = (from: number, to: number): void => {
    let w = wayMap.get(from);
    if (w === undefined) {
      w = wayMap.size;
      wayMap.set(from, w);
    }
    bFrom.push(w);
    bTo.push(to);
  };
  const comesIn = new Uint8Array(n);
  for (const ei of activeEdgeList) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (e.kind === 0 && e.work) comesIn[e.v] = 1;
  }
  const started = new Uint8Array(n);
  for (const ei of activeEdgeList) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (e.kind !== 0 || !e.work) continue;
    if (!comesIn[e.u] && !started[e.u]) {
      started[e.u] = 1;
      tellBranch(-1, e.u);
    }
    tellBranch(e.u, e.v);
  }

  // 2. Fans (partedOf / downOf)
  const nextWork: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (const ei of activeEdgeList) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (e.kind === 0 && e.work) (nextWork[e.u] as Set<number>).add(e.v);
  }
  const fans: CellFan[] = [];
  const edgeFan = new Int32Array(m.edges.length).fill(-1);
  for (let from = 0; from < n; from++) {
    const all = nextWork[from] as Set<number>;
    if (all.size < 3) continue;
    const inBox = new Map<number, number[]>();
    for (const v of all) {
      let further = false;
      for (const w of all) if (w !== v && (nextWork[w] as Set<number>).has(v)) further = true;
      if (further) continue;
      const box = m.parent[v] as number;
      const arr = inBox.get(box);
      if (arr) arr.push(v);
      else inBox.set(box, [v]);
    }
    for (const to of inBox.values()) {
      if (to.length < 3) continue;
      const fid = fans.length;
      for (const ei of activeEdgeList) {
        const e = m.edges[ei] as (typeof m.edges)[number];
        if (e.u === from && e.kind === 0 && e.work && to.includes(e.v)) edgeFan[ei] = fid;
      }
      const mainEdge = m.edges.find((e) => e.main && e.u === from && active[e.v]);
      const on = mainEdge?.v;
      const goesOn = on !== undefined && (nextWork[on] as Set<number>).size > 0;
      const aside = goesOn ? to.filter((v) => v !== on) : to;
      fans.push({ from, to: Int32Array.from(to), aside: Int32Array.from(aside) });
    }
  }

  // 3. Reaches (climbOf)
  const rNext: number[][] = Array.from({ length: n }, () => []);
  const rIn = new Uint8Array(n);
  for (const ei of activeEdgeList) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (e.kind !== 0 || !e.work || m.isGroup[e.u] || m.isGroup[e.v]) continue;
    (rNext[e.u] as number[]).push(e.v);
    rIn[e.v] = 1;
  }
  const reachStartsArr: number[] = [];
  const reachTargets: Int32Array[] = [];
  const rSeen = new Int32Array(n).fill(-1);
  for (let s = 0; s < n; s++) {
    if (!active[s] || rIn[s] || (rNext[s] as number[]).length === 0) continue;
    const reached: number[] = [];
    const stack = [s];
    rSeen[s] = s;
    while (stack.length > 0) {
      const cur = stack.pop() as number;
      for (const y of rNext[cur] as number[]) {
        if (rSeen[y] === s) continue;
        rSeen[y] = s;
        reached.push(y);
        stack.push(y);
      }
    }
    reachStartsArr.push(s);
    reachTargets.push(Int32Array.from(reached));
  }

  // 4. AsksOfWork (aboveOf)
  const askMap = new Map<number, number>();
  for (const ei of activeEdgeList) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    if (e.kind === 0 && e.work && (m.isGroup[e.cu] || m.isGroup[e.cv])) {
      const key = e.cu * n + e.cv;
      askMap.set(key, (askMap.get(key) ?? 0) + 1);
    }
  }
  const asksWork: Array<{ from: number; to: number; lines: number }> = [];
  for (const [key, count] of askMap) {
    const from = Math.floor(key / n);
    const to = key % n;
    if ((askMap.get(to * n + from) ?? 0) < count) asksWork.push({ from, to, lines: count });
  }

  // 5. Trunk keys: edges sharing the same source (or same target) and same flow kind share a trunk
  //    (matching DAV's trunk bundling in scene/route.ts!).
  const edgeSrcTrunk = new Int32Array(m.edges.length);
  const edgeDstTrunk = new Int32Array(m.edges.length);
  for (let ei = 0; ei < m.edges.length; ei++) {
    const e = m.edges[ei] as (typeof m.edges)[number];
    const role = e.kind === 0 ? 0 : e.kind === 2 ? 1 : 2;
    edgeSrcTrunk[ei] = e.u * 4 + role;
    edgeDstTrunk[ei] = e.v * 4 + role;
  }

  return {
    m,
    n,
    list,
    active,
    depth,
    isLeaf,
    leaves,
    groupsDeep,
    groupsShallow,
    kids,
    coreKids,
    pinsOf,
    isPin,
    subLeaves,
    writtenLikes,
    writtenByRoot,
    inWrittenFollower,
    inWrittenLeader,
    writtenTwinSpans,
    softTwinPairs,
    alikePairs,
    piles,
    unitsOf,
    apart,
    piled,
    pileUnits,
    unitIdxOf,
    activeEdges,
    edgesOfBox,
    leafGroups,
    macroGroups,
    movableNodes,
    movablePins,
    writtenFollowerParents,
    coreLeafSibs,
    coreLeafKids,
    isLeafGroup,
    macroGroupCumW,
    macroGroupTotalW,
    leafDag,
    lockedGroups,
    connected,
    unitFlow,
    unitAdj,
    unitNear,
    unitFlowOf,
    kidAt,
    kidList: Int32Array.from(kidOut),
    branchFrom: Int32Array.from(bFrom),
    branchTo: Int32Array.from(bTo),
    branchWays: wayMap.size,
    fans,
    edgeFan,
    reachStarts: Int32Array.from(reachStartsArr),
    reachTargets,
    asksWork,
    edgeSrcTrunk,
    edgeDstTrunk,
    edgeIsWork,
    hasPins,
    realNodes,
    pitchX: NW + prm.gapFlowX,
    pitchY: NH + prm.gapPeerY,
    fitW: prm.fitW,
    fitH: prm.fitH,
    ahead: prm.ahead,
  };
}

/** Room for the bounds of a group's units while it is made legal, and for the cells taken: used again each time. */
let UC0 = new Int32Array(64);
let UC1 = new Int32Array(64);
let UR0 = new Int32Array(64);
let UR1 = new Int32Array(64);
let PILE_AT = new Int32Array(64);
let RANK_AT = new Int32Array(64);
let CELL_AT = new Int32Array(4096);
let cellStamp = 0;

/** Reusable zero-alloc scratch buffers for `compressEmpty`. */
let SC_CU = new Uint8Array(128);
let SC_RU = new Uint8Array(128);
let SC_CM = new Int32Array(128);
let SC_RM = new Int32Array(128);

/** Reusable zero-alloc scratch buffers for `alignNodesToPartners`. */
let AL_BHEAD = new Int32Array(128);
let AL_BTAIL = new Int32Array(128);
let AL_BSTAMP = new Int32Array(128);
let AL_BKEYS = new Int32Array(128);
let AL_BNEXT = new Int32Array(128);
let AL_LINE = new Int32Array(128);
let alStamp = 0;

/** Mutable integer grid-cell state for fast search and compaction. */
export class GridState {
  readonly col: Int32Array;
  readonly row: Int32Array;
  readonly side: Int8Array;
  readonly c0: Int32Array;
  readonly c1: Int32Array;
  readonly r0: Int32Array;
  readonly r1: Int32Array;
  cols = 0;
  rows = 0;

  constructor(readonly meta: GridMeta) {
    const n = meta.n;
    this.col = new Int32Array(n).fill(-1);
    this.row = new Int32Array(n).fill(-1);
    this.side = new Int8Array(n).fill(-1);
    this.c0 = new Int32Array(n).fill(0);
    this.c1 = new Int32Array(n).fill(-1);
    this.r0 = new Int32Array(n).fill(0);
    this.r1 = new Int32Array(n).fill(-1);
  }

  /** Creates a `GridState` initialized from a `CellSnap`. */
  static fromSnap(meta: GridMeta, snap: CellSnap): GridState {
    const st = new GridState(meta);
    st.col.set(snap.col);
    st.row.set(snap.row);
    st.side.set(snap.side);
    st.recomputeSpans();
    return st;
  }

  clone(): GridState {
    const out = new GridState(this.meta);
    out.copyFrom(this);
    return out;
  }

  copyFrom(other: GridState): void {
    this.col.set(other.col);
    this.row.set(other.row);
    this.side.set(other.side);
    this.c0.set(other.c0);
    this.c1.set(other.c1);
    this.r0.set(other.r0);
    this.r1.set(other.r1);
    this.cols = other.cols;
    this.rows = other.rows;
  }

  snap(): CellSnap {
    return {
      col: this.col.slice(),
      row: this.row.slice(),
      side: this.side.slice(),
    };
  }

  /** Fast 53-bit structural hash of all leaf positions and pin sides (`cyrb53`). */
  hash(): number {
    const { leaves } = this.meta;
    const { col, row, side } = this;
    let a = 0xdeadbeef;
    let b = 0x41c6ce57;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      const v =
        (((col[l] as number) + 64) << 12) ^
        (((row[l] as number) + 64) << 3) ^
        ((side[l] as number) + 2);
      a = Math.imul(a ^ v, 2654435761);
      b = Math.imul(b ^ v, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }

  /** Recomputes inclusive `[c0..c1] × [r0..r1]` bounds bottom-up for every active box. */
  recomputeSpans(): void {
    const { leaves, groupsDeep, kidAt, kidList } = this.meta;
    const { col, row, c0, c1, r0, r1 } = this;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      const c = col[l] as number;
      const r = row[l] as number;
      c0[l] = c;
      c1[l] = c;
      r0[l] = r;
      r1[l] = r;
    }
    for (let i = 0; i < groupsDeep.length; i++) {
      const g = groupsDeep[i] as number;
      let lc = 1 << 29;
      let rc = -(1 << 29);
      let tr = 1 << 29;
      let br = -(1 << 29);
      const to = kidAt[i + 1] as number;
      for (let j = kidAt[i] as number; j < to; j++) {
        const k = kidList[j] as number;
        const a = c0[k] as number;
        const b = c1[k] as number;
        const c = r0[k] as number;
        const d = r1[k] as number;
        if (a < lc) lc = a;
        if (b > rc) rc = b;
        if (c < tr) tr = c;
        if (d > br) br = d;
      }
      c0[g] = lc;
      c1[g] = rc;
      r0[g] = tr;
      r1[g] = br;
    }
    this.cols = (c1[0] as number) + 1;
    this.rows = (r1[0] as number) + 1;
  }

  /** The spans of `g` and of what it stands in, where those of its children hold already. */
  private respan(from: number): void {
    const { kids, m } = this.meta;
    const { c0, c1, r0, r1 } = this;
    for (let g = from; ; g = m.parent[g] as number) {
      const ks = kids[g] as number[];
      let lc = 1 << 29;
      let rc = -(1 << 29);
      let tr = 1 << 29;
      let br = -(1 << 29);
      for (let j = 0; j < ks.length; j++) {
        const k = ks[j] as number;
        const a = c0[k] as number;
        const b = c1[k] as number;
        const c = r0[k] as number;
        const d = r1[k] as number;
        if (a < lc) lc = a;
        if (b > rc) rc = b;
        if (c < tr) tr = c;
        if (d > br) br = d;
      }
      c0[g] = lc;
      c1[g] = rc;
      r0[g] = tr;
      r1[g] = br;
      if (g === 0) break;
    }
    this.cols = (c1[0] as number) + 1;
    this.rows = (r1[0] as number) + 1;
  }

  /** The pins of `g` set along its border, and the spans that change with them. */
  private pinUp(g: number): void {
    this.alignPins(g);
    const { col, row, c0, c1, r0, r1 } = this;
    for (const p of this.meta.pinsOf[g] as number[]) {
      c0[p] = c1[p] = col[p] as number;
      r0[p] = r1[p] = row[p] as number;
    }
    this.respan(g);
  }

  /** Translates all leaves in a subtree (or list of leaves) by `(dc, dr)`. */
  shiftLeaves(leafIds: Int32Array, dc: number, dr: number): void {
    if (dc === 0 && dr === 0) return;
    const { col, row } = this;
    for (let i = 0; i < leafIds.length; i++) {
      const l = leafIds[i] as number;
      col[l] = (col[l] as number) + dc;
      row[l] = (row[l] as number) + dr;
    }
  }

  /** As `shiftLeaves` of a unit's leaves, the spans of all its boxes with them. */
  private shiftBoxes(u: SiblingUnit, dc: number, dr: number): void {
    if (dc === 0 && dr === 0) return;
    this.shiftLeaves(u.leaves, dc, dr);
    const { boxes } = u;
    const { c0, c1, r0, r1 } = this;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i] as number;
      c0[b] = (c0[b] as number) + dc;
      c1[b] = (c1[b] as number) + dc;
      r0[b] = (r0[b] as number) + dr;
      r1[b] = (r1[b] as number) + dr;
    }
  }

  /**
   * Aligns every `mount: border` pin of group `g` cleanly on its assigned outer edge:
   * left pins at `ic0 - 1`, right pins at `ic1 + 1`, top pins at `ir0 - 1`, bottom pins at `ir1 + 1`.
   * Guarantees pins never collide with core children, never collide with each other, and never stand
   * on a corner of `g`.
   */
  alignPins(g: number): void {
    const pins = this.meta.pinsOf[g];
    if (!pins || pins.length === 0) return;
    const { coreKids, edgesOfBox, m } = this.meta;
    const { col, row, side, c0, c1, r0, r1 } = this;
    const cores = coreKids[g] as number[];

    let ic0 = 1 << 29;
    let ic1 = -(1 << 29);
    let ir0 = 1 << 29;
    let ir1 = -(1 << 29);
    for (const k of cores) {
      if ((c0[k] as number) < ic0) ic0 = c0[k] as number;
      if ((c1[k] as number) > ic1) ic1 = c1[k] as number;
      if ((r0[k] as number) < ir0) ir0 = r0[k] as number;
      if ((r1[k] as number) > ir1) ir1 = r1[k] as number;
    }
    if (cores.length === 0) {
      // Group with pins only: pick a compact anchor
      ic0 = 0;
      ic1 = 0;
      ir0 = 0;
      ir1 = 0;
      for (const p of pins) {
        if ((col[p] as number) >= 0) {
          ic0 = ic1 = col[p] as number;
          ir0 = ir1 = row[p] as number;
          break;
        }
      }
    }

    const bySide: [number[], number[], number[], number[]] = [[], [], [], []];
    for (const p of pins) {
      const s = side[p] as number;
      (bySide[s >= 0 && s <= 3 ? s : 0] as number[]).push(p);
    }

    // Desired coordinate along the border face from connected partners' current cells:
    // prefer animated work-flow neighbors so static returns / out-of-band edges never pull pins off-axis!
    const targetAlong = (p: number, verticalFace: boolean): number => {
      const es = edgesOfBox[p] as Int32Array;
      let flowSum = 0;
      let flowCnt = 0;
      let allSum = 0;
      let allCnt = 0;
      for (let i = 0; i < es.length; i++) {
        const e = m.edges[es[i] as number] as (typeof m.edges)[number];
        const other = e.u === p ? e.v : e.u;
        const pos = verticalFace
          ? ((r0[other] as number) + (r1[other] as number)) * 0.5
          : ((c0[other] as number) + (c1[other] as number)) * 0.5;
        if (Number.isFinite(pos) && pos > -(1 << 28)) {
          allSum += pos;
          allCnt++;
          if (e.kind === 0 && e.work) {
            flowSum += pos;
            flowCnt++;
          }
        }
      }
      if (flowCnt > 0) return flowSum / flowCnt;
      return allCnt > 0 ? allSum / allCnt : verticalFace ? (ir0 + ir1) * 0.5 : (ic0 + ic1) * 0.5;
    };

    const placeLine = (list: number[], lo: number, hi: number, verticalFace: boolean): number[] => {
      if (list.length === 0) return [];
      const sorted = [...list].sort(
        (a, b) => targetAlong(a, verticalFace) - targetAlong(b, verticalFace) || a - b,
      );
      const out = new Array<number>(sorted.length);
      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i] as number;
        const want = Math.round(targetAlong(p, verticalFace));
        const clamped = Math.max(lo, Math.min(hi, want));
        out[i] = i === 0 ? clamped : Math.max(clamped, (out[i - 1] as number) + 1);
      }
      // If we overflowed `hi`, pull back as much as possible toward `lo`
      const last = out[out.length - 1] as number;
      if (last > hi) {
        const shift = Math.min(last - hi, (out[0] as number) - lo);
        if (shift > 0) for (let i = 0; i < out.length; i++) out[i] = (out[i] as number) - shift;
      }
      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i] as number;
        if (verticalFace) row[p] = out[i] as number;
        else col[p] = out[i] as number;
      }
      return out;
    };

    // Place left/right pins first along [ir0, ir1]
    let maxRow = ir1;
    let minRow = ir0;
    for (const s of [0, 1] as const) {
      const list = bySide[s];
      if (list.length === 0) continue;
      const c = s === 0 ? ic0 - 1 : ic1 + 1;
      for (const p of list) col[p] = c;
      const ys = placeLine(list, ir0, ir1, true);
      for (const y of ys) {
        if (y < minRow) minRow = y;
        if (y > maxRow) maxRow = y;
      }
    }

    // Place top/bottom pins strictly inside [ic0, ic1] (strictly clear of left/right pins!)
    for (const s of [2, 3] as const) {
      const list = bySide[s];
      if (list.length === 0) continue;
      const r = s === 2 ? minRow - 1 : maxRow + 1;
      for (const p of list) row[p] = r;
      const xs = placeLine(list, ic0, ic1, false);
      // If there are more top/bottom pins than inner columns AND a right pin exists, push right pin right!
      const maxX = xs[xs.length - 1] as number;
      if (maxX > ic1 && bySide[1].length > 0) {
        for (const p of bySide[1]) col[p] = maxX + 1;
      }
    }
  }

  /**
   * Mirrors every written `like` root leader's exact relative internal leaf offsets and pin sides
   * into all of its written followers (deepest-first), and snaps sibling piles into strict vertical
   * stacked alignment in the leader's column!
   */
  syncWrittenLike(): void {
    const { writtenLikes, piles } = this.meta;
    if (writtenLikes.length === 0 && piles.length === 0) return;
    this.recomputeSpans();
    const { col, row, side, c0, r0, r1 } = this;

    // 1. Copy relative leaf offsets & pin sides from root into each follower (deepest-first)
    let anyChanged = false;
    for (let wi = 0; wi < writtenLikes.length; wi++) {
      const wl = writtenLikes[wi] as WrittenLike;
      const rc0 = c0[wl.root] as number;
      const rr0 = r0[wl.root] as number;
      const fc0 = c0[wl.follower] as number;
      const fr0 = r0[wl.follower] as number;
      const lp = wl.leafPairs;
      let changed = false;
      for (let i = 0; i < lp.length; i++) {
        const pair = lp[i] as readonly [number, number];
        const rb = pair[0];
        const fb = pair[1];
        const nc = fc0 + ((col[rb] as number) - rc0);
        const nr = fr0 + ((row[rb] as number) - rr0);
        const ns = side[rb] as number;
        if (col[fb] !== nc || row[fb] !== nr || side[fb] !== ns) {
          col[fb] = nc;
          row[fb] = nr;
          side[fb] = ns;
          changed = true;
        }
      }
      if (changed) {
        anyChanged = true;
        if (wi + 1 < writtenLikes.length) this.recomputeSpans();
      }
    }
    if (anyChanged) this.recomputeSpans();

    // 2. Keep every sibling pile tightly stacked vertically in one column (`c0[p_i] === c0[p_0]`)
    let pileMoved = false;
    for (let pi = 0; pi < piles.length; pi++) {
      const pile = piles[pi] as number[];
      const head = pile[0] as number;
      const hc0 = c0[head] as number;
      let nextR = (r1[head] as number) + 1;
      for (let i = 1; i < pile.length; i++) {
        const p = pile[i] as number;
        const dc = hc0 - (c0[p] as number);
        const gap = (r0[p] as number) - nextR;
        const dr = this.meta.apart && gap > 0 ? 0 : -gap;
        if (dc !== 0 || dr !== 0) {
          this.shiftLeaves(this.meta.subLeaves[p] as Int32Array, dc, dr);
          pileMoved = true;
        }
        nextR = (r1[p] as number) + dr + 1;
      }
    }
    if (pileMoved) this.recomputeSpans();
  }

  private shiftUnitInLegalize(
    units: readonly SiblingUnit[],
    idx: number,
    dc: number,
    dr: number,
  ): void {
    this.shiftBoxes(units[idx] as SiblingUnit, dc, dr);
    UC0[idx] = (UC0[idx] as number) + dc;
    UC1[idx] = (UC1[idx] as number) + dc;
    UR0[idx] = (UR0[idx] as number) + dr;
    UR1[idx] = (UR1[idx] as number) + dr;
  }

  private shiftAllInLegalize(
    units: readonly SiblingUnit[],
    pilesHere: number[][] | undefined,
    idx: number,
    dc: number,
    dr: number,
  ): void {
    if (dc !== 0 && pilesHere && (PILE_AT[idx] as number) >= 0) {
      const us = pilesHere[PILE_AT[idx] as number] as number[];
      for (let i = 0; i < us.length; i++) this.shiftUnitInLegalize(units, us[i] as number, dc, 0);
      if (dr !== 0) this.shiftUnitInLegalize(units, idx, 0, dr);
    } else {
      this.shiftUnitInLegalize(units, idx, dc, dr);
    }
  }

  private straightenPilesInLegalize(
    units: readonly SiblingUnit[],
    pilesHere: number[][] | undefined,
    anchorA: number,
    anchorB: number,
  ): boolean {
    if (!pilesHere) return false;
    let any = false;
    for (let pi = 0; pi < pilesHere.length; pi++) {
      const us = pilesHere[pi] as number[];
      let at = us.indexOf(anchorA);
      if (at < 0) at = us.indexOf(anchorB);
      if (at < 0) at = 0;
      const c = UC0[us[at] as number] as number;
      for (let i = 0; i < us.length; i++) {
        const u = us[i] as number;
        if (UC0[u] !== c) {
          this.shiftUnitInLegalize(units, u, c - (UC0[u] as number), 0);
          any = true;
        }
      }
      for (let i = at + 1; i < us.length; i++) {
        const d = (UR1[us[i - 1] as number] as number) + 1 - (UR0[us[i] as number] as number);
        if (d > 0) {
          this.shiftUnitInLegalize(units, us[i] as number, 0, d);
          any = true;
        }
      }
      for (let i = at - 1; i >= 0; i--) {
        const d = (UR1[us[i] as number] as number) + 1 - (UR0[us[i + 1] as number] as number);
        if (d > 0) {
          this.shiftUnitInLegalize(units, us[i] as number, 0, -d);
          any = true;
        }
      }
    }
    return any;
  }

  /**
   * Resolves all sibling unit overlaps inside group `g` using O(K^2) elastic push-compaction
   * (pushing ONLY overlapping siblings along the shortest flow-respecting axis), then aligns
   * `g`'s border pins. Anchored unit indices (`anchorA`, `anchorB`) resist being pushed unless two
   * anchored units overlap each other.
   */
  legalizeGroup(g: number, anchorA = -1, anchorB = -1, fresh = false): boolean {
    const units = this.meta.unitsOf[g];
    const pinned = (this.meta.pinsOf[g]?.length ?? 0) > 0;
    if (!units || units.length <= 1) {
      if (!pinned) {
        if (!fresh) this.recomputeSpans();
        return true;
      }
      if (fresh) this.pinUp(g);
      else {
        this.alignPins(g);
        this.recomputeSpans();
      }
      return true;
    }
    const k = units.length;
    const flow = this.meta.unitFlowOf[g];
    if (k > UC0.length) {
      UC0 = new Int32Array(2 * k);
      UC1 = new Int32Array(2 * k);
      UR0 = new Int32Array(2 * k);
      UR1 = new Int32Array(2 * k);
      PILE_AT = new Int32Array(2 * k);
      RANK_AT = new Int32Array(2 * k);
    }
    const uc0 = UC0;
    const uc1 = UC1;
    const ur0 = UR0;
    const ur1 = UR1;
    if (!fresh) this.recomputeSpans();
    this.boundUnits(units);

    // The copies of a pile keep one column and their order; what stands between them may stay.
    const pilesHere = this.meta.pileUnits.get(g);
    const pileAt = pilesHere ? PILE_AT : undefined;
    const rankAt = pilesHere ? RANK_AT : undefined;
    if (pilesHere && pileAt && rankAt) {
      pileAt.fill(-1, 0, k);
      for (let p = 0; p < pilesHere.length; p++) {
        const us = pilesHere[p] as number[];
        for (let i = 0; i < us.length; i++) {
          pileAt[us[i] as number] = p;
          rankAt[us[i] as number] = i;
        }
      }
    }

    let shifted = this.straightenPilesInLegalize(units, pilesHere, anchorA, anchorB);
    const maxPasses = 8;
    for (let pass = 0; pass < maxPasses; pass++) {
      let moved = false;
      for (let i = 0; i < k; i++) {
        let ic0 = uc0[i] as number;
        let ic1 = uc1[i] as number;
        let ir0 = ur0[i] as number;
        let ir1 = ur1[i] as number;
        for (let j = i + 1; j < k; j++) {
          const jc0 = uc0[j] as number;
          if (ic1 < jc0) continue;
          const jc1 = uc1[j] as number;
          if (jc1 < ic0) continue;
          const jr0 = ur0[j] as number;
          if (ir1 < jr0) continue;
          const jr1 = ur1[j] as number;
          if (jr1 < ir0) continue;
          // Units i and j overlap! Decide which to push and along which direction.
          const iAnchored = i === anchorA || i === anchorB;
          const jAnchored = j === anchorA || j === anchorB;
          const pushJR = ic1 + 1 - jc0;
          const pushJD = ir1 + 1 - jr0;
          const pushJL = jc1 + 1 - ic0; // moves j left (or i right)
          const pushJU = jr1 + 1 - ir0; // moves j up (or i down)
          const fij = flow ? (flow[i * k + j] as number) : 0;
          const fji = flow ? (flow[j * k + i] as number) : 0;
          // Flow penalties: avoid pushing downstream box left/up of upstream box!
          const jRightPen = fji > fij ? 3.5 : 0;
          const jDownPen = fji > fij ? 2.5 : 0.05;
          const jLeftPen = fij > fji ? 4.0 : 0.2;
          const jUpPen = fij > fji ? 3.5 : 0.25;

          let who = j;
          let dc = pushJR;
          let dr = 0;
          let least = 1e9;
          let at = 0;
          if (iAnchored || !jAnchored) {
            at = pushJR + jRightPen;
            if (at < least) least = at;
            at = pushJD + jDownPen;
            if (at < least) {
              least = at;
              dc = 0;
              dr = pushJD;
            }
            at = pushJL + jLeftPen;
            if (at < least) {
              least = at;
              dc = -pushJL;
              dr = 0;
            }
            at = pushJU + jUpPen;
            if (at < least) {
              least = at;
              dc = 0;
              dr = -pushJU;
            }
          }
          if (jAnchored || !iAnchored) {
            at = pushJL + (jLeftPen + 0.1);
            if (at < least) {
              least = at;
              who = i;
              dc = pushJL;
              dr = 0;
            }
            at = pushJU + (jUpPen + 0.1);
            if (at < least) {
              least = at;
              who = i;
              dc = 0;
              dr = pushJU;
            }
            at = pushJR + (jRightPen + 0.1);
            if (at < least) {
              least = at;
              who = i;
              dc = -pushJR;
              dr = 0;
            }
            at = pushJD + (jDownPen + 0.1);
            if (at < least) {
              least = at;
              who = i;
              dc = 0;
              dr = -pushJD;
            }
          }
          if (pileAt && rankAt && (pileAt[i] as number) >= 0 && pileAt[i] === pileAt[j]) {
            // two copies of one pile: the later one goes down, or the earlier one up
            const low = (rankAt[i] as number) < (rankAt[j] as number) ? j : i;
            const top = low === j ? i : j;
            const need = (ur1[top] as number) + 1 - (ur0[low] as number);
            dc = 0;
            if (low === anchorA || (low === anchorB && top !== anchorA)) {
              who = top;
              dr = -need;
            } else {
              who = low;
              dr = need;
            }
          }
          this.shiftAllInLegalize(units, pilesHere, who, dc, dr);
          moved = true;
          if (who === i || (dc !== 0 && pileAt && (pileAt[i] as number) >= 0)) {
            ic0 = uc0[i] as number;
            ic1 = uc1[i] as number;
            ir0 = ur0[i] as number;
            ir1 = ur1[i] as number;
          }
        }
      }
      if (this.straightenPilesInLegalize(units, pilesHere, anchorA, anchorB)) moved = true;
      if (!moved) break;
      shifted = true;
    }
    // Partner-Directed Hole-Closing Compaction: slide each non-anchored sibling unit strictly
    // toward the weighted centroid of its connected partners (stopping at sibling walls and
    // respecting flow order). Closes dead holes left by zone moves WITHOUT slamming zones to (0,0)!
    const near = this.meta.unitNear[g];
    if (near) {
      const nearAt = near.at;
      const nearTo = near.to;
      for (let pass = 0; pass < 2; pass++) {
        let compacted = false;
        for (let i = 0; i < k; i++) {
          if (i === anchorA || i === anchorB) continue;
          const nearEnd = nearAt[i + 1] as number;
          if (nearEnd === nearAt[i]) continue;
          const w = (uc1[i] as number) - (uc0[i] as number);
          const h = (ur1[i] as number) - (ur0[i] as number);
          let sumC = 0;
          let sumR = 0;
          let wt = 0;
          for (let ni = nearAt[i] as number; ni < nearEnd; ni += 2) {
            const j = nearTo[ni] as number;
            const by = nearTo[ni + 1] as number;
            sumC += by * (((uc0[j] as number) + (uc1[j] as number)) * 0.5);
            sumR += by * (((ur0[j] as number) + (ur1[j] as number)) * 0.5);
            wt += by;
          }
          if (wt === 0) continue;
          const curMidC = ((uc0[i] as number) + (uc1[i] as number)) * 0.5;
          const curMidR = ((ur0[i] as number) + (ur1[i] as number)) * 0.5;
          const wantC0 = Math.round(sumC / wt - w * 0.5);
          const wantR0 = Math.round(sumR / wt - h * 0.5);

          // Horizontal slide toward wantC0 within collision-free interval [loC..hiC]
          const mine =
            pilesHere && pileAt && (pileAt[i] as number) >= 0
              ? (pilesHere[pileAt[i] as number] as number[])
              : undefined;
          const held =
            mine !== undefined && (mine.includes(anchorA) || mine.includes(anchorB));
          if (wantC0 !== (uc0[i] as number) && !held) {
            let loC = -(1 << 28);
            let hiC = 1 << 28;
            for (let mi = 0; mi < (mine ? mine.length : 1); mi++) {
              const me = mine ? (mine[mi] as number) : i;
              const r0i = ur0[me] as number;
              const r1i = ur1[me] as number;
              for (let j = 0; j < k; j++) {
                if (j === me || (mine && pileAt && pileAt[j] === pileAt[i])) continue;
                if ((ur0[j] as number) > r1i || r0i > (ur1[j] as number)) continue;
                if ((uc1[j] as number) < (uc0[me] as number)) {
                  const wall = (uc1[j] as number) + 1;
                  if (wall > loC) loC = wall;
                } else if ((uc0[j] as number) > (uc1[me] as number)) {
                  const wall = (uc0[j] as number) - 1 - ((uc1[me] as number) - (uc0[me] as number));
                  if (wall < hiC) hiC = wall;
                }
              }
            }
            const nextC0 = Math.max(loC, Math.min(hiC, wantC0));
            if (
              nextC0 !== (uc0[i] as number) &&
              Math.abs(nextC0 + w * 0.5 - sumC / wt) < Math.abs(curMidC - sumC / wt) - 0.1
            ) {
              this.shiftAllInLegalize(units, pilesHere, i, nextC0 - (uc0[i] as number), 0);
              compacted = true;
            }
          }

          // Vertical slide toward wantR0 within collision-free interval [loR..hiR]
          if (wantR0 !== (ur0[i] as number)) {
            const c0i = uc0[i] as number;
            const c1i = uc1[i] as number;
            let loR = -(1 << 28);
            let hiR = 1 << 28;
            for (let j = 0; j < k; j++) {
              if (j === i) continue;
              if ((uc0[j] as number) > c1i || c0i > (uc1[j] as number)) continue;
              if ((ur1[j] as number) < (ur0[i] as number)) {
                const wall = (ur1[j] as number) + 1;
                if (wall > loR) loR = wall;
              } else if ((ur0[j] as number) > (ur1[i] as number)) {
                const wall = (ur0[j] as number) - 1 - h;
                if (wall < hiR) hiR = wall;
              }
            }
            const nextR0 = Math.max(loR, Math.min(hiR, wantR0));
            if (
              nextR0 !== (ur0[i] as number) &&
              Math.abs(nextR0 + h * 0.5 - sumR / wt) < Math.abs(curMidR - sumR / wt) - 0.1
            ) {
              this.shiftUnitInLegalize(units, i, 0, nextR0 - (ur0[i] as number));
              compacted = true;
            }
          }
        }
        if (!compacted) break;
        shifted = true;
      }
    }

    if (shifted) this.respan(g);
    if (pinned) {
      this.pinUp(g);
      this.boundUnits(units);
    }
    // Verify no residual overlaps in g
    for (let i = 0; i < k; i++) {
      for (let j = i + 1; j < k; j++) {
        if (
          (uc1[i] as number) >= (uc0[j] as number) &&
          (uc1[j] as number) >= (uc0[i] as number) &&
          (ur1[i] as number) >= (ur0[j] as number) &&
          (ur1[j] as number) >= (ur0[i] as number)
        ) {
          return false;
        }
      }
    }
    return true;
  }

  /** The bounds of each of `units`, from the spans of its boxes, into `UC0` to `UR1`. */
  private boundUnits(units: readonly SiblingUnit[]): void {
    const { c0, c1, r0, r1 } = this;
    for (let i = 0; i < units.length; i++) {
      const ms = (units[i] as SiblingUnit).members;
      let lc = 1 << 29;
      let rc = -(1 << 29);
      let tr = 1 << 29;
      let br = -(1 << 29);
      for (let n = 0; n < ms.length; n++) {
        const mb = ms[n] as number;
        if ((c0[mb] as number) < lc) lc = c0[mb] as number;
        if ((c1[mb] as number) > rc) rc = c1[mb] as number;
        if ((r0[mb] as number) < tr) tr = r0[mb] as number;
        if ((r1[mb] as number) > br) br = r1[mb] as number;
      }
      UC0[i] = lc;
      UC1[i] = rc;
      UR0[i] = tr;
      UR1[i] = br;
    }
  }

  /**
   * Legalizes from group `startG` upward through all ancestors to root `0`, syncing written `like`
   * followers and legalizing their parents whenever a follower changes span.
   */
  legalizeFrom(startG: number, anchorUnitA = -1, anchorUnitB = -1): boolean {
    const { m, writtenLikes } = this.meta;
    if (!this.legalizeGroup(startG, anchorUnitA, anchorUnitB)) return false;

    // Walk up from startG's parent to root 0
    let touchedLeader = this.meta.inWrittenLeader[startG] === 1;
    for (let g = startG; g > 0; ) {
      const p = m.parent[g] as number;
      if (this.meta.inWrittenLeader[p] === 1) touchedLeader = true;
      const ug = this.meta.unitIdxOf[g] as number;
      if (!this.legalizeGroup(p, ug, -1, true)) return false;
      g = p;
    }

    // Only mirror written `like` followers when the edit actually touched a written leader (or root)!
    if (writtenLikes.length > 0 && (touchedLeader || startG === 0)) {
      this.syncWrittenLike();
      const sorted = this.meta.writtenFollowerParents;
      for (let si = 0; si < sorted.length; si++) {
        const dp = sorted[si] as number;
        if (!this.legalizeGroup(dp, -1, -1, true)) return false;
        for (let x = dp; x > 0; ) {
          const px = m.parent[x] as number;
          if (!this.legalizeGroup(px, -1, -1, true)) return false;
          x = px;
        }
      }
      this.syncWrittenLike();
      this.compressEmpty(true);
      return true;
    }

    this.compressEmpty(true);
    return true;
  }

  /**
   * Shifts all coordinates to start at `(0, 0)` and collapses globally empty columns and rows,
   * NEVER collapsing an empty column/row that would break span equality of any written `like` twin.
   */
  compressEmpty(fresh = false): void {
    const { leaves, writtenTwinSpans, writtenLikes } = this.meta;
    const { col, row, c0, c1, r0, r1 } = this;
    let minC = 1 << 29;
    let maxC = -(1 << 29);
    let minR = 1 << 29;
    let maxR = -(1 << 29);
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      const c = col[l] as number;
      const r = row[l] as number;
      if (c < minC) minC = c;
      if (c > maxC) maxC = c;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
    }
    if (minC > maxC) return;
    if (minC !== 0 || minR !== 0) {
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i] as number;
        col[l] = (col[l] as number) - minC;
        row[l] = (row[l] as number) - minR;
      }
      maxC -= minC;
      maxR -= minR;
      if (fresh) this.shiftSpans(-minC, -minR);
      else this.recomputeSpans();
    } else if (!fresh) {
      this.recomputeSpans();
    }

    const W = maxC + 1;
    const H = maxR + 1;
    if (W > SC_CU.length) {
      SC_CU = new Uint8Array(W * 2);
      SC_CM = new Int32Array(W * 2);
    }
    if (H > SC_RU.length) {
      SC_RU = new Uint8Array(H * 2);
      SC_RM = new Int32Array(H * 2);
    }
    const colUsed = SC_CU;
    const rowUsed = SC_RU;
    colUsed.fill(0, 0, W);
    rowUsed.fill(0, 0, H);
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      colUsed[col[l] as number] = 1;
      rowUsed[row[l] as number] = 1;
    }

    // Lock any empty column/row inside a twin/follower if its counterpart offset is used
    if (writtenTwinSpans.length > 0 || writtenLikes.length > 0) {
      let changed = true;
      for (let iter = 0; iter < 6 && changed; iter++) {
        changed = false;
        for (let ti = 0; ti < writtenTwinSpans.length; ti++) {
          const pair = writtenTwinSpans[ti] as readonly [number, number];
          const a = pair[0];
          const b = pair[1];
          const wa = (c1[a] as number) - (c0[a] as number);
          const wb = (c1[b] as number) - (c0[b] as number);
          if (wa === wb) {
            const ac0 = c0[a] as number;
            const bc0 = c0[b] as number;
            for (let d = 0; d <= wa; d++) {
              if (colUsed[ac0 + d] !== colUsed[bc0 + d]) {
                colUsed[ac0 + d] = 1;
                colUsed[bc0 + d] = 1;
                changed = true;
              }
            }
          }
          const ha = (r1[a] as number) - (r0[a] as number);
          const hb = (r1[b] as number) - (r0[b] as number);
          if (ha === hb) {
            const ar0 = r0[a] as number;
            const br0 = r0[b] as number;
            for (let d = 0; d <= ha; d++) {
              if (rowUsed[ar0 + d] !== rowUsed[br0 + d]) {
                rowUsed[ar0 + d] = 1;
                rowUsed[br0 + d] = 1;
                changed = true;
              }
            }
          }
        }
        for (let wi = 0; wi < writtenLikes.length; wi++) {
          const wl = writtenLikes[wi] as WrittenLike;
          if (wl.written) continue;
          const a = wl.root;
          const b = wl.follower;
          const wa = (c1[a] as number) - (c0[a] as number);
          const wb = (c1[b] as number) - (c0[b] as number);
          if (wa === wb) {
            const ac0 = c0[a] as number;
            const bc0 = c0[b] as number;
            for (let d = 0; d <= wa; d++) {
              if (colUsed[ac0 + d] !== colUsed[bc0 + d]) {
                colUsed[ac0 + d] = 1;
                colUsed[bc0 + d] = 1;
                changed = true;
              }
            }
          }
          const ha = (r1[a] as number) - (r0[a] as number);
          const hb = (r1[b] as number) - (r0[b] as number);
          if (ha === hb) {
            const ar0 = r0[a] as number;
            const br0 = r0[b] as number;
            for (let d = 0; d <= ha; d++) {
              if (rowUsed[ar0 + d] !== rowUsed[br0 + d]) {
                rowUsed[ar0 + d] = 1;
                rowUsed[br0 + d] = 1;
                changed = true;
              }
            }
          }
        }
      }
    }

    const colMap = SC_CM;
    let nc = 0;
    for (let c = 0; c < W; c++) {
      if (colUsed[c]) colMap[c] = nc++;
    }
    const rowMap = SC_RM;
    let nr = 0;
    for (let r = 0; r < H; r++) {
      if (rowUsed[r]) rowMap[r] = nr++;
    }
    if (nc < W || nr < H) {
      for (let i = 0; i < leaves.length; i++) {
        const l = leaves[i] as number;
        col[l] = colMap[col[l] as number] as number;
        row[l] = rowMap[row[l] as number] as number;
      }
      const { list } = this.meta;
      for (let i = 0; i < list.length; i++) {
        const b = list[i] as number;
        c0[b] = colMap[c0[b] as number] as number;
        c1[b] = colMap[c1[b] as number] as number;
        r0[b] = rowMap[r0[b] as number] as number;
        r1[b] = rowMap[r1[b] as number] as number;
      }
      this.cols = (c1[0] as number) + 1;
      this.rows = (r1[0] as number) + 1;
    }
  }

  private shiftSpans(dc: number, dr: number): void {
    const { list } = this.meta;
    const { c0, c1, r0, r1 } = this;
    for (let i = 0; i < list.length; i++) {
      const b = list[i] as number;
      c0[b] = (c0[b] as number) + dc;
      c1[b] = (c1[b] as number) + dc;
      r0[b] = (r0[b] as number) + dr;
      r1[b] = (r1[b] as number) + dr;
    }
    this.cols = (c1[0] as number) + 1;
    this.rows = (r1[0] as number) + 1;
  }

  /**
   * Fast straight-line integer-cell alignment sweep (`< 15 µs` at 117n):
   * Slides movable non-pin leaf nodes horizontally/vertically within their parent group's available
   * slack (never colliding with siblings, never crossing group borders into sibling boxes, never
   * violating `astray`) to align straight with their connected external/internal partners!
   * Reproduces sparse aligned interiors like `01-ec` `data (7x1)`, `04-event-bus` `bus (8x1)`, and
   * `10-bank` `networks (5x1)` without calling `networkSimplex`.
   */
  alignNodesToPartners(targetGroup = -1): boolean {
    const { meta } = this;
    const { m, coreLeafKids, inWrittenFollower, edgesOfBox, pinsOf, writtenLikes, leafGroups } =
      meta;
    const nGroups = targetGroup >= 0 ? 1 : leafGroups.length;
    let anyMoved = false;

    for (let gi = 0; gi < nGroups; gi++) {
      const g = targetGroup >= 0 ? targetGroup : (leafGroups[gi] as number);
      if (g > 0 && inWrittenFollower[g]) continue;
      const leafCores = coreLeafKids[g] as Int32Array;
      const mLen = leafCores.length;
      if (mLen === 0) continue;
      const hasPins = (pinsOf[g] as number[]).length > 0;
      const parentG = g > 0 ? (m.parent[g] as number) : -1;

      // Compute safe expansion envelope of `g` inside `parentG`
      let envC0 = 0;
      let envC1 = Math.max(this.cols - 1, this.c1[g] as number);
      let envR0 = 0;
      let envR1 = Math.max(this.rows - 1, this.r1[g] as number);
      if (parentG >= 0) {
        const gC0 = this.c0[g] as number;
        const gC1 = this.c1[g] as number;
        const gR0 = this.r0[g] as number;
        const gR1 = this.r1[g] as number;
        if (hasPins || writtenLikes.length > 0) {
          envC0 = gC0;
          envC1 = gC1;
          envR0 = gR0;
          envR1 = gR1;
        } else {
          envC0 = parentG === 0 ? 0 : (this.c0[parentG] as number);
          envC1 = parentG === 0 ? Math.max(this.cols - 1, gC1) : (this.c1[parentG] as number);
          envR0 = parentG === 0 ? 0 : (this.r0[parentG] as number);
          envR1 = parentG === 0 ? Math.max(this.rows - 1, gR1) : (this.r1[parentG] as number);
          const pkids = meta.kids[parentG] as number[];
          for (let ki = 0; ki < pkids.length; ki++) {
            const sib = pkids[ki] as number;
            if (sib === g) continue;
            if ((this.r0[sib] as number) <= gR1 && gR0 <= (this.r1[sib] as number)) {
              if ((this.c1[sib] as number) < gC0) {
                const w = (this.c1[sib] as number) + 1;
                if (w > envC0) envC0 = w;
              }
              if ((this.c0[sib] as number) > gC1) {
                const w = (this.c0[sib] as number) - 1;
                if (w < envC1) envC1 = w;
              }
            }
            if ((this.c0[sib] as number) <= gC1 && gC0 <= (this.c1[sib] as number)) {
              if ((this.r1[sib] as number) < gR0) {
                const w = (this.r1[sib] as number) + 1;
                if (w > envR0) envR0 = w;
              }
              if ((this.r0[sib] as number) > gR1) {
                const w = (this.r0[sib] as number) - 1;
                if (w < envR1) envR1 = w;
              }
            }
          }
          const ppins = pinsOf[parentG] as number[];
          if (ppins.length > 0) {
            for (let pi = 0; pi < ppins.length; pi++) {
              const s = this.side[ppins[pi] as number] as number;
              if (s === 0) envC0 = Math.max(envC0, (this.c0[parentG] as number) + 1);
              else if (s === 1) envC1 = Math.min(envC1, (this.c1[parentG] as number) - 1);
              else if (s === 2) envR0 = Math.max(envR0, (this.r0[parentG] as number) + 1);
              else if (s === 3) envR1 = Math.min(envR1, (this.r1[parentG] as number) - 1);
            }
          }
        }
      }

      if (mLen > AL_BNEXT.length) {
        const cap = mLen * 2;
        AL_BNEXT = new Int32Array(cap);
        AL_LINE = new Int32Array(cap);
        AL_BKEYS = new Int32Array(cap);
      }

      // 1D horizontal slack pull along each row of `g` (zero-alloc flat buckets preserving insertion order!)
      const needDim = Math.max(this.rows, this.cols, envR1, envC1) + 4;
      if (needDim > AL_BHEAD.length) {
        const cap = Math.max(needDim * 2, AL_BHEAD.length * 2);
        AL_BHEAD = new Int32Array(cap);
        AL_BTAIL = new Int32Array(cap);
        AL_BSTAMP = new Int32Array(cap);
      }
      let stp = ++alStamp;
      let nKeys = 0;
      for (let i = 0; i < mLen; i++) {
        const r = this.row[leafCores[i] as number] as number;
        if (r < 0) continue;
        if (r >= AL_BHEAD.length) {
          const cap = (r + 16) * 2;
          const nh = new Int32Array(cap);
          const nt = new Int32Array(cap);
          const ns = new Int32Array(cap);
          nh.set(AL_BHEAD);
          nt.set(AL_BTAIL);
          ns.set(AL_BSTAMP);
          AL_BHEAD = nh;
          AL_BTAIL = nt;
          AL_BSTAMP = ns;
        }
        if (AL_BSTAMP[r] !== stp) {
          AL_BSTAMP[r] = stp;
          AL_BHEAD[r] = i;
          AL_BTAIL[r] = i;
          AL_BKEYS[nKeys++] = r;
        } else {
          AL_BNEXT[AL_BTAIL[r] as number] = i;
          AL_BTAIL[r] = i;
        }
        AL_BNEXT[i] = -1;
      }

      for (let ki = 0; ki < nKeys; ki++) {
        const rKey = AL_BKEYS[ki] as number;
        let cnt = 0;
        for (let idx = AL_BHEAD[rKey] as number; idx >= 0; idx = AL_BNEXT[idx] as number) {
          AL_LINE[cnt++] = leafCores[idx] as number;
        }
        for (let i = 1; i < cnt; i++) {
          const nd = AL_LINE[i] as number;
          const nc = this.col[nd] as number;
          let j = i - 1;
          while (j >= 0 && (this.col[AL_LINE[j] as number] as number) > nc) {
            AL_LINE[j + 1] = AL_LINE[j] as number;
            j--;
          }
          AL_LINE[j + 1] = nd;
        }
        for (let idx = 0; idx < cnt; idx++) {
          const u = AL_LINE[idx] as number;
          const es = edgesOfBox[u] as Int32Array;
          if (es.length === 0) continue;
          let sumC = 0;
          let wt = 0;
          let flowMinC = envC0;
          let flowMaxC = envC1;
          const ur = this.row[u] as number;
          for (let eiIdx = 0; eiIdx < es.length; eiIdx++) {
            const ei = es[eiIdx] as number;
            const e = m.edges[ei] as (typeof m.edges)[number];
            const other = e.u === u ? e.v : e.u;
            const oc = Math.round(((this.c0[other] as number) + (this.c1[other] as number)) * 0.5);
            const or = Math.round(((this.r0[other] as number) + (this.r1[other] as number)) * 0.5);
            if (or !== ur) {
              const w = e.kind === 0 ? 3 : 1;
              sumC += w * oc;
              wt += w;
            }
            if (meta.edgeIsWork[ei]) {
              if (e.v === u && ur <= (this.r1[e.u] as number)) {
                const need =
                  ur < (this.r0[e.u] as number)
                    ? (this.c1[e.u] as number) + 1
                    : (this.c0[e.u] as number);
                if (need > flowMinC) flowMinC = need;
              } else if (e.u === u && (this.r0[e.v] as number) <= ur) {
                const limit =
                  (this.r1[e.v] as number) < ur
                    ? (this.c0[e.v] as number) - 1
                    : (this.c1[e.v] as number);
                if (limit < flowMaxC) flowMaxC = limit;
              }
            }
          }
          if (wt === 0) continue;
          const prevC = idx > 0 ? (this.col[AL_LINE[idx - 1] as number] as number) + 1 : envC0;
          const nextC = idx + 1 < cnt ? (this.col[AL_LINE[idx + 1] as number] as number) - 1 : envC1;
          const lo = flowMinC > prevC ? flowMinC : prevC;
          const hi = flowMaxC < nextC ? flowMaxC : nextC;
          if (lo > hi) continue;
          const rw = Math.round(sumC / wt);
          const want = rw < lo ? lo : rw > hi ? hi : rw;
          if (want !== this.col[u]) {
            this.col[u] = want;
            anyMoved = true;
          }
        }
      }

      // Symmetric 1D vertical slack pull along each column of `g`
      stp = ++alStamp;
      nKeys = 0;
      for (let i = 0; i < mLen; i++) {
        const c = this.col[leafCores[i] as number] as number;
        if (c < 0) continue;
        if (c >= AL_BHEAD.length) {
          const cap = (c + 16) * 2;
          const nh = new Int32Array(cap);
          const nt = new Int32Array(cap);
          const ns = new Int32Array(cap);
          nh.set(AL_BHEAD);
          nt.set(AL_BTAIL);
          ns.set(AL_BSTAMP);
          AL_BHEAD = nh;
          AL_BTAIL = nt;
          AL_BSTAMP = ns;
        }
        if (AL_BSTAMP[c] !== stp) {
          AL_BSTAMP[c] = stp;
          AL_BHEAD[c] = i;
          AL_BTAIL[c] = i;
          AL_BKEYS[nKeys++] = c;
        } else {
          AL_BNEXT[AL_BTAIL[c] as number] = i;
          AL_BTAIL[c] = i;
        }
        AL_BNEXT[i] = -1;
      }

      for (let ki = 0; ki < nKeys; ki++) {
        const cKey = AL_BKEYS[ki] as number;
        let cnt = 0;
        for (let idx = AL_BHEAD[cKey] as number; idx >= 0; idx = AL_BNEXT[idx] as number) {
          AL_LINE[cnt++] = leafCores[idx] as number;
        }
        for (let i = 1; i < cnt; i++) {
          const nd = AL_LINE[i] as number;
          const nr = this.row[nd] as number;
          let j = i - 1;
          while (j >= 0 && (this.row[AL_LINE[j] as number] as number) > nr) {
            AL_LINE[j + 1] = AL_LINE[j] as number;
            j--;
          }
          AL_LINE[j + 1] = nd;
        }
        for (let idx = 0; idx < cnt; idx++) {
          const u = AL_LINE[idx] as number;
          const es = edgesOfBox[u] as Int32Array;
          if (es.length === 0) continue;
          let sumR = 0;
          let wt = 0;
          let flowMinR = envR0;
          let flowMaxR = envR1;
          const uc = this.col[u] as number;
          for (let eiIdx = 0; eiIdx < es.length; eiIdx++) {
            const ei = es[eiIdx] as number;
            const e = m.edges[ei] as (typeof m.edges)[number];
            const other = e.u === u ? e.v : e.u;
            const oc = Math.round(((this.c0[other] as number) + (this.c1[other] as number)) * 0.5);
            const or = Math.round(((this.r0[other] as number) + (this.r1[other] as number)) * 0.5);
            if (oc !== uc) {
              const w = e.kind === 0 ? 3 : 1;
              sumR += w * or;
              wt += w;
            }
            if (meta.edgeIsWork[ei]) {
              if (e.v === u && uc <= (this.c1[e.u] as number)) {
                const need =
                  uc < (this.c0[e.u] as number)
                    ? (this.r1[e.u] as number) + 1
                    : (this.r0[e.u] as number);
                if (need > flowMinR) flowMinR = need;
              } else if (e.u === u && (this.c0[e.v] as number) <= uc) {
                const limit =
                  (this.c1[e.v] as number) < uc
                    ? (this.r0[e.v] as number) - 1
                    : (this.r1[e.v] as number);
                if (limit < flowMaxR) flowMaxR = limit;
              }
            }
          }
          if (wt === 0) continue;
          const prevR = idx > 0 ? (this.row[AL_LINE[idx - 1] as number] as number) + 1 : envR0;
          const nextR = idx + 1 < cnt ? (this.row[AL_LINE[idx + 1] as number] as number) - 1 : envR1;
          const lo = flowMinR > prevR ? flowMinR : prevR;
          const hi = flowMaxR < nextR ? flowMaxR : nextR;
          if (lo > hi) continue;
          const rw = Math.round(sumR / wt);
          const want = rw < lo ? lo : rw > hi ? hi : rw;
          if (want !== this.row[u]) {
            this.row[u] = want;
            anyMoved = true;
          }
        }
      }
    }

    if (anyMoved) {
      this.recomputeSpans();
      if (writtenLikes.length > 0) this.syncWrittenLike();
      this.compressEmpty(true);
    }
    return anyMoved;
  }

  /**
   * Inserts `count` blank columns (`down = false`) or rows (`down = true`) before line `at`,
   * automatically mirroring the insertion at the matching relative offset inside every written
   * `like` twin it passes through (preserving exact `like` span equality by construction).
   * Leaves in `skip` (e.g. a box being relocated) are NOT shifted by the insertion.
   */
  insertLine(
    down: boolean,
    at: number,
    count: number,
    intoBox = -1,
    skip?: ReadonlySet<number>,
  ): void {
    const { m, leaves, writtenLikes, writtenTwinSpans } = this.meta;
    const lo = down ? this.r0 : this.c0;
    const hi = down ? this.r1 : this.c1;

    const lines = new Set<number>([at]);
    // Mirror across any written-like twin wrapping `intoBox`
    if (intoBox > 0 && writtenTwinSpans.length > 0) {
      for (let x = m.parent[intoBox] as number; x > 0; x = m.parent[x] as number) {
        for (const [a, b] of writtenTwinSpans) {
          if (a === x && at >= (lo[a] as number) && at <= (hi[a] as number) + 1) {
            lines.add((lo[b] as number) + (at - (lo[a] as number)));
          } else if (b === x && at >= (lo[b] as number) && at <= (hi[b] as number) + 1) {
            lines.add((lo[a] as number) + (at - (lo[b] as number)));
          }
        }
      }
    }
    // Transitive closure for any insertion passing strictly inside a written like group
    if (writtenLikes.length > 0) {
      let grew = true;
      for (let iter = 0; iter < 8 && grew; iter++) {
        grew = false;
        for (const wl of writtenLikes) {
          const r = wl.root;
          const f = wl.follower;
          for (const b of [...lines]) {
            if (b > (lo[r] as number) && b <= (hi[r] as number)) {
              const b2 = (lo[f] as number) + (b - (lo[r] as number));
              if (!lines.has(b2)) {
                lines.add(b2);
                grew = true;
              }
            }
            if (b > (lo[f] as number) && b <= (hi[f] as number)) {
              const b2 = (lo[r] as number) + (b - (lo[f] as number));
              if (!lines.has(b2)) {
                lines.add(b2);
                grew = true;
              }
            }
          }
        }
      }
    }

    const sorted = [...lines].sort((a, b) => a - b);
    const v = down ? this.row : this.col;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      if (skip?.has(l)) continue;
      let shift = 0;
      const cur = v[l] as number;
      for (let j = 0; j < sorted.length; j++) {
        if ((sorted[j] as number) <= cur) shift += count;
        else break;
      }
      if (shift > 0) v[l] = cur + shift;
    }
  }

  /**
   * Full structural invariant verification. Returns `''` if valid, else a diagnostic reason.
   * When `onlyAncestorsOf >= 0` (and no written-like sync touched unrelated subtrees), checks
   * only groups along the ancestor chain of `onlyAncestorsOf` (skipping untouched subtrees).
   */
  validate(onlyAncestorsOf = -1): string {
    const { leaves, groupsShallow, kids, isPin, pinsOf, writtenLikes, alikePairs, m } = this.meta;
    const { col, row, side, c0, c1, r0, r1 } = this;

    // 1. Unique non-negative leaf cells
    const wide = this.cols + 1;
    const cells = wide * (this.rows + 1);
    if (cells > CELL_AT.length) CELL_AT = new Int32Array(2 * cells);
    const at = ++cellStamp;
    for (let i = 0; i < leaves.length; i++) {
      const l = leaves[i] as number;
      const c = col[l] as number;
      const r = row[l] as number;
      if (c < 0 || r < 0) return `neg cell ${l}`;
      const key = r * wide + c;
      if (CELL_AT[key] === at) return `dup cell ${c},${r}`;
      CELL_AT[key] = at;
    }

    // 2 & 3. No sibling overlaps and border-pin placement
    const checkGroup = (g: number): string => {
      const ks = kids[g] as number[];
      const klen = ks.length;
      for (let i = 0; i < klen; i++) {
        const a = ks[i] as number;
        const ac0 = c0[a] as number;
        const ac1 = c1[a] as number;
        const ar0 = r0[a] as number;
        const ar1 = r1[a] as number;
        for (let j = i + 1; j < klen; j++) {
          const b = ks[j] as number;
          if (
            ac1 >= (c0[b] as number) &&
            (c1[b] as number) >= ac0 &&
            ar1 >= (r0[b] as number) &&
            (r1[b] as number) >= ar0
          ) {
            return `overlap ${a} and ${b} in ${g}`;
          }
        }
      }
      const pins = pinsOf[g] as number[];
      if (pins.length > 0 && g > 0) {
        let mask = 0;
        const gc0 = c0[g] as number;
        const gc1 = c1[g] as number;
        const gr0 = r0[g] as number;
        const gr1 = r1[g] as number;
        for (let pi = 0; pi < pins.length; pi++) {
          const p = pins[pi] as number;
          const s = side[p] as number;
          if (s === 0) {
            mask |= 1;
            if (col[p] !== gc0) return `left pin ${p} off c0`;
          } else if (s === 1) {
            mask |= 2;
            if (col[p] !== gc1) return `right pin ${p} off c1`;
          } else if (s === 2) {
            mask |= 4;
            if (row[p] !== gr0) return `top pin ${p} off r0`;
          } else if (s === 3) {
            mask |= 8;
            if (row[p] !== gr1) return `bot pin ${p} off r1`;
          } else return `bad pin side ${p}`;
        }
        for (let i = 0; i < klen; i++) {
          const k = ks[i] as number;
          const s = isPin[k] ? (side[k] as number) : -1;
          if ((mask & 1) !== 0 && s !== 0 && (c0[k] as number) === gc0)
            return `box ${k} on left pin col`;
          if ((mask & 2) !== 0 && s !== 1 && (c1[k] as number) === gc1)
            return `box ${k} on right pin col`;
          if ((mask & 4) !== 0 && s !== 2 && (r0[k] as number) === gr0)
            return `box ${k} on top pin row`;
          if ((mask & 8) !== 0 && s !== 3 && (r1[k] as number) === gr1)
            return `box ${k} on bot pin row`;
        }
      }
      return '';
    };

    if (onlyAncestorsOf >= 0 && writtenLikes.length === 0) {
      for (let g = onlyAncestorsOf; ; g = m.parent[g] as number) {
        const err = checkGroup(g);
        if (err !== '') return err;
        if (g === 0) break;
      }
    } else {
      for (let gi = 0; gi < groupsShallow.length; gi++) {
        const err = checkGroup(groupsShallow[gi] as number);
        if (err !== '') return err;
      }
    }

    // 4. Written `like` exact internal relative offset + pin side equality
    for (let wi = 0; wi < writtenLikes.length; wi++) {
      const wl = writtenLikes[wi] as WrittenLike;
      if (!wl.written) continue;
      const rc0 = c0[wl.root] as number;
      const rr0 = r0[wl.root] as number;
      const fc0 = c0[wl.follower] as number;
      const fr0 = r0[wl.follower] as number;
      if (
        (c1[wl.root] as number) - rc0 !== (c1[wl.follower] as number) - fc0 ||
        (r1[wl.root] as number) - rr0 !== (r1[wl.follower] as number) - fr0
      ) {
        return `like span mismatch ${wl.root} vs ${wl.follower}`;
      }
      const lp = wl.leafPairs;
      for (let i = 0; i < lp.length; i++) {
        const pair = lp[i] as readonly [number, number];
        const rb = pair[0];
        const fb = pair[1];
        if (
          (col[rb] as number) - rc0 !== (col[fb] as number) - fc0 ||
          (row[rb] as number) - rr0 !== (row[fb] as number) - fr0 ||
          side[rb] !== side[fb]
        ) {
          return `like part mismatch ${rb} vs ${fb}`;
        }
      }
    }

    // 5. Written `like` sibling piles stacked vertically in one column
    for (let i = 0; i < alikePairs.length; i++) {
      const pair = alikePairs[i] as readonly [number, number];
      const a = pair[0];
      const b = pair[1];
      if ((r1[a] as number) >= (r0[b] as number) || c0[a] !== c0[b] || c1[a] !== c1[b]) {
        return `unstacked ${a} above ${b}`;
      }
    }

    return '';
  }
}
