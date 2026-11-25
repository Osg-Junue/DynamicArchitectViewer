import type { DavDocument } from '../model/types';
import {
  buildEstEntryFromDoc,
  type EstStructureEntry,
  estimate,
  type FastEstimate,
  type PreparedEstStructure,
  predictStructuralCosts,
  prepareStructure,
  type RankShortlistItem,
  rankShortlist,
  type StructuralCosts,
} from './fastEstimator';
import { alignZeroIntraLeafSlots, buildUndirectedNodeAdj } from './leafPeerAlign';
import { hasLikeGroups, likeReshapePolicy, mirrorLikeClass } from './likeGroups';
import {
  bottomOf,
  enclosingRect,
  type Layout,
  overlapsGap,
  type Rect,
  rightOf,
  selfLoopRoom,
} from './metrics';
import {
  type ContainerSelectionLog,
  getSelectionLogRecorder,
  type RailEvaluator,
  type RailMeasure,
} from './routerHook';
import {
  addToMapList,
  aspectDistance,
  type CandidateEval,
  type CandidateInput,
  checkParetoVsHead,
  checkShape,
  checkTwinsPreserved,
  classifyBlockDirection,
  cloneLayout,
  cmpStr,
  countAlignedTwins,
  countPreparedScopeWedging,
  DEFAULT_RULE_CONFIG,
  detectSiblingTwins,
  evaluateCandidate,
  extractMainFlow,
  isActiveWrapBend,
  isAxisWedged,
  isTwinAligned,
  layoutAspect,
  type MainFlowBlockEdge,
  type MainFlowResult,
  type PreparedWedgingScope,
  prepareWedgingScope,
  projectMainFlowToBlocks,
  reversedScopesOfLayout,
  roundTo,
  selectCandidate,
  type TwinPair,
} from './selectionRule';
import { mirrorTwinContainer } from './twinAlign';

/** Principled time-derived budget constants (verified under +-25% sensitivity in Phase 3A). */
interface BudgetConfig {
  safetyCushionFrac: number;
  estBudgetFrac: number;
  routeVarMult: number;
  minPredGain: number;
  localSearchFrac: number;
  maxRoutesCap: number;
}

const DEFAULT_BUDGET_CONFIG: BudgetConfig = {
  safetyCushionFrac: 0.15,
  estBudgetFrac: 0.12,
  routeVarMult: 1.5,
  minPredGain: 0.05,
  localSearchFrac: 0.35,
  maxRoutesCap: 12,
};

const FALLBACK_HGAP = 80;
const FALLBACK_VGAP = 44;
export const LEVEL_CLEAR_NODE = 14;
export const LEVEL_CLEAR_GROUP = 28;
const ISOLATED_CLEAR_Y = 44;
const TIME_CAP_MULTIPLIER = 2;
const TIME_CAP_FLOOR_MS = 100;

interface StructuralBudget {
  nEstCap: number;
  bWhole: number;
}

/** Deterministically derives `(nEstCap, bWhole)` strictly from structural costs (zero wall-clock). */
function computeStructuralBudget(
  costs: StructuralCosts,
  cfg: BudgetConfig = DEFAULT_BUDGET_CONFIG,
): StructuralBudget {
  const tL = Math.max(0.05, costs.tHeadLayoutMs);
  const tR = Math.max(0.1, costs.tHeadRouteMs);
  const tE = Math.max(0.005, costs.tEstPerCandMs);
  const tHead = tL + tR;

  const capMs = Math.max(TIME_CAP_MULTIPLIER * tHead, TIME_CAP_FLOOR_MS);
  const extraMs = Math.max(0, capMs - tHead);
  const usableMs = Math.max(0, (1 - cfg.safetyCushionFrac) * extraMs);

  const estBudgetMs = cfg.estBudgetFrac * usableMs;
  const nEstCap = Math.min(1200, Math.max(0, Math.floor(estBudgetMs / tE)));

  const routeAvailMs = Math.max(0, usableMs - estBudgetMs);
  const bMulti = Math.floor(routeAvailMs / (cfg.routeVarMult * Math.max(tR, 0.5)));
  let bWhole = 0;
  if (bMulti >= 2) bWhole = Math.min(cfg.maxRoutesCap, bMulti);
  else if (tR <= extraMs) bWhole = 1;
  return { nEstCap, bWhole };
}

function containsTol(outer: Rect, inner: Rect, tol = 0.5): boolean {
  return (
    inner.x >= outer.x - tol &&
    inner.y >= outer.y - tol &&
    rightOf(inner) <= rightOf(outer) + tol &&
    bottomOf(inner) <= bottomOf(outer) + tol
  );
}

function maxBottomOf(
  layout: Layout,
  skipNodes?: ReadonlySet<string>,
  skipGroups?: ReadonlySet<string>,
): number {
  let maxB = Number.NEGATIVE_INFINITY;
  for (const [rec, skip] of [
    [layout.nodes, skipNodes],
    [layout.groups, skipGroups],
  ] as const) {
    for (const id in rec) {
      const r = rec[id];
      if (r && !skip?.has(id)) maxB = Math.max(maxB, bottomOf(r));
    }
  }
  return maxB;
}

const HASH_P1 = 16777619;
const HASH_P2 = 2246822519;

function hashStep(h: number, val: number, prime: number): number {
  return Math.imul((h ^ (val | 0)) >>> 0, prime) >>> 0;
}

function layoutHash(
  layout: Layout,
  sortedGroups: readonly string[],
  sortedNodes: readonly string[],
): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  const feed = (rec: Record<string, Rect>, ids: readonly string[]) => {
    for (let i = 0; i < ids.length; i++) {
      const v = rec[ids[i] as string];
      if (!v) continue;
      const x = Math.round(v.x * 10);
      const y = Math.round(v.y * 10);
      const w = Math.round(v.width * 10);
      const h = Math.round(v.height * 10);
      h1 = hashStep(
        hashStep(hashStep(hashStep(h1, x, HASH_P1), y, HASH_P1), w, HASH_P1),
        h,
        HASH_P1,
      );
      h2 = hashStep(
        hashStep(hashStep(hashStep(h2, x ^ i, HASH_P2), y, HASH_P2), w, HASH_P2),
        h,
        HASH_P2,
      );
    }
  };
  feed(layout.groups, sortedGroups);
  h1 = hashStep(h1, 0x7f7f7f7f, HASH_P1);
  h2 = hashStep(h2, 0x55555555, HASH_P2);
  feed(layout.nodes, sortedNodes);
  return `${h1.toString(36)}:${h2.toString(36)}`;
}

/** Exact CPython MT19937 (`random.Random(uint32).randrange(BigInt)`) for bit-exact `nb >= 6` parity. */
class PyRandom {
  private readonly mt = new Uint32Array(624);
  private index = 624;

  constructor(seed: number) {
    const mt = this.mt;
    mt[0] = 19650218;
    for (let mti = 1; mti < 624; mti++) {
      const prev = mt[mti - 1] ?? 0;
      mt[mti] = (Math.imul(1812433253, prev ^ (prev >>> 30)) + mti) >>> 0;
    }
    const key = [seed >>> 0];
    let i = 1;
    let j = 0;
    for (let k = 624; k > 0; k--) {
      const prev = mt[i - 1] ?? 0;
      mt[i] = (((mt[i] ?? 0) ^ Math.imul(prev ^ (prev >>> 30), 1664525)) + (key[j] ?? 0) + j) >>> 0;
      i++;
      j++;
      if (i >= 624) {
        mt[0] = mt[623] ?? 0;
        i = 1;
      }
      if (j >= key.length) j = 0;
    }
    for (let k = 623; k > 0; k--) {
      const prev = mt[i - 1] ?? 0;
      mt[i] = (((mt[i] ?? 0) ^ Math.imul(prev ^ (prev >>> 30), 1566083941)) - i) >>> 0;
      i++;
      if (i >= 624) {
        mt[0] = mt[623] ?? 0;
        i = 1;
      }
    }
    mt[0] = 0x80000000;
  }

  private nextUint32(): number {
    const mt = this.mt;
    if (this.index >= 624) {
      for (let kk = 0; kk < 624; kk++) {
        const y = ((mt[kk] ?? 0) & 0x80000000) | ((mt[(kk + 1) % 624] ?? 0) & 0x7fffffff);
        mt[kk] = ((mt[(kk + 397) % 624] ?? 0) ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0)) >>> 0;
      }
      this.index = 0;
    }
    let y = mt[this.index++] ?? 0;
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  private getrandbits(k: number): bigint {
    if (k <= 0) return 0n;
    if (k <= 32) return BigInt(this.nextUint32() >>> (32 - k));
    const words = Math.ceil(k / 32);
    const rem = k - (words - 1) * 32;
    let out = 0n;
    for (let w = 0; w < words; w++) {
      let r = this.nextUint32();
      if (w === words - 1 && rem < 32) r = r >>> (32 - rem);
      out |= BigInt(r) << BigInt(32 * w);
    }
    return out;
  }

  randrange(n: bigint): bigint {
    if (n <= 1n) return 0n;
    const k = n.toString(2).length;
    let r = this.getrandbits(k);
    while (r >= n) r = this.getrandbits(k);
    return r;
  }
}

type Orient = 'rows' | 'cols' | 'rows_wrap';
type PaddingTuple = readonly [number, number, number, number];

function ordOrientOf(orient: Orient): number {
  return orient === 'rows' ? 0 : orient === 'cols' ? 1 : 2;
}

function wrapPairsForScope(ctx: BudgetedDiagramContext, container: string | null): Set<string> {
  const pairs = new Set<string>();
  for (const e of ctx.mainFlow.blockEdges) {
    if (e.scope === container && e.wrapEligible) {
      pairs.add(`${e.fromBlock}\0${e.toBlock}`);
    }
  }
  return pairs;
}

function isWrapRowStep(
  rows: readonly (readonly string[])[],
  r: number,
  wrapPairs: ReadonlySet<string>,
): boolean {
  const cur = rows[r];
  const nxt = rows[r + 1];
  if (!cur || !nxt || cur.length === 0 || nxt.length === 0) return false;
  const u = cur[cur.length - 1];
  const v = nxt[nxt.length - 1];
  return u !== undefined && v !== undefined && wrapPairs.has(`${u}\0${v}`);
}

function hasWrapRowTransition(
  rows: readonly (readonly string[])[],
  wrapPairs: ReadonlySet<string>,
): boolean {
  if (wrapPairs.size === 0 || rows.length < 2) return false;
  for (let r = 0; r < rows.length - 1; r++) {
    if (isWrapRowStep(rows, r, wrapPairs)) return true;
  }
  return false;
}

interface WrapRowGeometry {
  readonly startX: number[];
  readonly vAlign: Array<'top' | 'bottom' | 'center'>;
  readonly isReturnRow: boolean[];
}

/**
 * Computes per-row left X offsets and U-turn outer-edge vertical alignment for right-aligned
 * return-row wrapping: whenever row `r` ends with `u` and row `r + 1` ends with `v` for a
 * `wrapEligible` main-flow edge `u -> v`, aligns `v`'s right edge with `u`'s right edge so
 * `u -> v` drops cleanly `DOWN` while return-track blocks sit to the left of `v`. Under a 180°
 * U-turn, the forward row aligns to its top outer edge and the return row aligns to its bottom
 * outer edge. Keeps every row left edge `>= ox`.
 */
function computeWrapRowGeometry(
  rows: readonly (readonly string[])[],
  widthOf: (b: string) => number,
  hgap: number,
  ox: number,
  wrapPairs: ReadonlySet<string>,
): WrapRowGeometry {
  const m = rows.length;
  const rowW = new Array<number>(m).fill(0);
  const startX = new Array<number>(m).fill(ox);
  const vAlign = new Array<'top' | 'bottom' | 'center'>(m).fill('center');
  const isReturnRow = new Array<boolean>(m).fill(false);
  for (let r = 0; r < m; r++) {
    const row = rows[r];
    if (!row || row.length === 0) continue;
    let w = 0;
    for (let j = 0; j < row.length; j++) {
      w += widthOf(row[j] as string);
      if (j > 0) w += hgap;
    }
    rowW[r] = w;
  }
  for (let r = 0; r < m - 1; r++) {
    if (!isWrapRowStep(rows, r, wrapPairs)) continue;
    const uRight = (startX[r] ?? ox) + (rowW[r] ?? 0);
    const vRight = (startX[r + 1] ?? ox) + (rowW[r + 1] ?? 0);
    if (uRight > vRight) {
      startX[r + 1] = (startX[r + 1] ?? ox) + (uRight - vRight);
    } else if (vRight > uRight) {
      startX[r] = (startX[r] ?? ox) + (vRight - uRight);
    }
    vAlign[r] = 'top';
    vAlign[r + 1] = 'bottom';
    isReturnRow[r + 1] = true;
  }
  return { startX, vAlign, isReturnRow };
}

function rowBlockOffsetY(align: 'top' | 'bottom' | 'center', rowH: number, blkH: number): number {
  if (align === 'top') return 0;
  if (align === 'bottom') return rowH - blkH;
  return Math.floor((rowH - blkH) / 2);
}

/** Orders a `wrapEligible` edge's precomputed return-track blocks left-to-right for `rows_wrap`. */
function wrapTrackFromEdge(
  e: MainFlowBlockEdge,
  canonBlocks: readonly string[],
  canonRank: ReadonlyMap<string, number>,
): { ancBlocks: string[]; returnTrack: string[] } {
  const dist = e.wrapReturnDist;
  const ancSet = new Set(e.wrapAncBlocks ?? []);
  const returnTrack = dist
    ? canonBlocks
        .filter((b) => dist.has(b))
        .sort((a, b) => {
          const da = dist.get(a) as readonly [number, number];
          const db = dist.get(b) as readonly [number, number];
          return (
            da[0] - db[0] || db[1] - da[1] || (canonRank.get(a) ?? 0) - (canonRank.get(b) ?? 0)
          );
        })
    : [];
  return { ancBlocks: canonBlocks.filter((b) => ancSet.has(b)), returnTrack };
}

class BudgetedDiagramContext {
  readonly doc: DavDocument;
  readonly estEntry: EstStructureEntry;
  readonly estStruct: PreparedEstStructure;
  readonly headBase: Layout;
  readonly isolatedNodes: Set<string>;
  readonly isolatedGroups: Set<string>;
  readonly mounted: Set<string>;
  readonly loopRoom: ReadonlyMap<string, number>;
  readonly groupIds: string[];
  readonly nodeIds: string[];
  readonly sortedGroupIds: string[];
  readonly sortedNodeIds: string[];
  readonly nodeSet: Set<string>;
  readonly allIds: string[];
  readonly kind = new Map<string, 'g' | 'n'>();
  readonly label = new Map<string, string>();
  readonly children = new Map<string | null, string[]>();
  readonly parentOf = new Map<string, string | null>();
  readonly ancestorsMap = new Map<string, string[]>();
  readonly ancSets = new Map<string, Set<string>>();
  readonly subtree = new Map<string, string[]>();
  readonly subtreeSets = new Map<string, Set<string>>();
  readonly depthMap = new Map<string | null, number>();
  readonly nodeFirstStep = new Map<string, number>();
  readonly adjNodes = new Map<string, string[]>();
  readonly twins: TwinPair[];
  readonly mainFlow: MainFlowResult;
  readonly hasWrapEligible: boolean;
  readonly wedgingScopes: PreparedWedgingScope[];
  readonly headPaddings = new Map<string, PaddingTuple>();
  readonly containerLinkTouch = new Map<string | null, number>();
  private undirectedAdj: Map<string, Set<string>> | undefined;
  private readonly topBlocks: string[];
  private readonly topNearestPair = new Map<string, readonly [string, string]>();
  private readonly topNodeTarget: Array<readonly [string, string]>;
  private readonly chainOf = new Map<string, readonly string[]>();
  private readonly allIsGroup: Uint8Array;
  private readonly allParentId: Array<string | null>;
  private readonly allAncSets: Array<ReadonlySet<string> | undefined>;

  constructor(doc: DavDocument, placed: Layout, straightened: Layout) {
    this.doc = doc;
    this.estEntry = buildEstEntryFromDoc(doc);
    this.estStruct = prepareStructure(this.estEntry);

    this.headBase = cloneLayout(placed);
    this.isolatedNodes = new Set<string>();
    this.isolatedGroups = new Set<string>();
    const mergeIso = (
      src: Record<string, Rect>,
      dst: Record<string, Rect>,
      outSet: Set<string>,
    ) => {
      for (const [id, rect] of Object.entries(src)) {
        if (!(id in dst)) {
          dst[id] = { ...rect };
          outSet.add(id);
        }
      }
    };
    mergeIso(straightened.nodes, this.headBase.nodes, this.isolatedNodes);
    mergeIso(straightened.groups, this.headBase.groups, this.isolatedGroups);
    this.mounted = new Set(doc.nodes.filter((n) => n.mount === 'border').map((n) => n.id));
    this.loopRoom = selfLoopRoom(doc);
    this.groupIds = doc.groups.map((g) => g.id);
    this.nodeIds = doc.nodes.map((n) => n.id);
    this.sortedGroupIds = [...this.groupIds].sort(cmpStr);
    this.sortedNodeIds = [...this.nodeIds].sort(cmpStr);
    this.allIds = [...this.groupIds, ...this.nodeIds];

    const registerItem = (
      id: string,
      label: string,
      parentId: string | undefined,
      kind: 'g' | 'n',
      isolated: boolean,
    ) => {
      this.kind.set(id, kind);
      this.label.set(id, label);
      this.parentOf.set(id, parentId ?? null);
      if (!isolated) addToMapList(this.children, parentId ?? null, id);
    };
    for (const g of doc.groups)
      registerItem(g.id, g.label, g.parentId, 'g', this.isolatedGroups.has(g.id));
    for (const n of doc.nodes)
      registerItem(n.id, n.label, n.parentId, 'n', this.isolatedNodes.has(n.id));

    this.depthMap.set(null, 0);
    const nAll = this.allIds.length;
    this.allIsGroup = new Uint8Array(nAll);
    this.allParentId = new Array<string | null>(nAll);
    this.allAncSets = new Array<ReadonlySet<string> | undefined>(nAll);
    for (let i = 0; i < nAll; i++) {
      const ident = this.allIds[i] as string;
      const anc: string[] = [];
      const par = this.parentOf.get(ident) ?? null;
      for (let p = par; p !== null; p = this.parentOf.get(p) ?? null) {
        anc.push(p);
      }
      const ancSet = new Set(anc);
      this.ancestorsMap.set(ident, anc);
      this.ancSets.set(ident, ancSet);
      this.allParentId[i] = par;
      this.allAncSets[i] = ancSet;
      if (this.kind.get(ident) === 'g') {
        this.allIsGroup[i] = 1;
        this.depthMap.set(ident, anc.length + 1);
      }
    }

    const buildSub = (ident: string): string[] => {
      const existing = this.subtree.get(ident);
      if (existing) return existing;
      const out = [ident];
      if (this.kind.get(ident) === 'g') {
        for (const c of this.children.get(ident) ?? []) out.push(...buildSub(c));
      }
      this.subtree.set(ident, out);
      return out;
    };
    for (const ident of this.allIds) this.subtreeSets.set(ident, new Set(buildSub(ident)));

    const orderedSteps = doc.steps.some((s) => s.secondary)
      ? [...doc.steps.filter((s) => !s.secondary), ...doc.steps.filter((s) => s.secondary)]
      : doc.steps;
    for (let stepOrd = 0; stepOrd < orderedSteps.length; stepOrd++) {
      const st = orderedSteps[stepOrd];
      if (!st) continue;
      for (const c of st.animations) {
        if (!this.nodeFirstStep.has(c.from)) this.nodeFirstStep.set(c.from, stepOrd);
        if (!this.nodeFirstStep.has(c.to)) this.nodeFirstStep.set(c.to, stepOrd + 0.25);
      }
      for (const c of st.statics) {
        if (!this.nodeFirstStep.has(c.from)) this.nodeFirstStep.set(c.from, stepOrd + 0.5);
        if (!this.nodeFirstStep.has(c.to)) this.nodeFirstStep.set(c.to, stepOrd + 0.75);
      }
    }

    this.nodeSet = new Set(this.nodeIds);
    for (const l of this.estEntry.links) {
      if (l.from !== l.to && this.nodeSet.has(l.from) && this.nodeSet.has(l.to)) {
        addToMapList(this.adjNodes, l.from, l.to);
        addToMapList(this.adjNodes, l.to, l.from);
      }
    }

    this.twins = detectSiblingTwins(doc, DEFAULT_RULE_CONFIG);
    this.mainFlow = extractMainFlow(doc);
    this.hasWrapEligible = this.mainFlow.wrapEligibleBlockEdges.size > 0;

    const byScope = new Map<string | null, MainFlowBlockEdge[]>();
    for (const e of this.mainFlow.blockEdges) addToMapList(byScope, e.scope, e);
    this.wedgingScopes = [];
    for (const [sc, edges] of byScope.entries()) {
      const scopeBlocks = [
        ...doc.groups.filter((g) => (g.parentId ?? null) === sc).map((g) => g.id),
        ...doc.nodes.filter((n) => (n.parentId ?? null) === sc).map((n) => n.id),
      ];
      const prep = prepareWedgingScope(scopeBlocks, edges);
      if (prep) this.wedgingScopes.push(prep);
    }

    for (const gid of this.groupIds) {
      const cs = this.children.get(gid) ?? [];
      if (cs.length > 0 && gid in this.headBase.groups) {
        this.headPaddings.set(gid, this.measurePaddings(gid, this.headBase));
      }
    }

    for (const cont of [null, ...this.groupIds]) {
      const blocks = (this.children.get(cont) ?? []).filter((c) => this.hasRect(this.headBase, c));
      const bmap = new Map<string, string>();
      for (const b of blocks) {
        for (const ident of this.subtree.get(b) ?? []) bmap.set(ident, b);
      }
      let cnt = 0;
      for (const l of this.estEntry.links) {
        const ba = bmap.get(l.from);
        const bb = bmap.get(l.to);
        if ((ba !== undefined || bb !== undefined) && ba !== bb) cnt++;
      }
      this.containerLinkTouch.set(cont, cnt);
    }

    for (const gid of this.groupIds) {
      this.chainOf.set(gid, [gid, ...this.ancestors(gid)]);
    }
    this.topBlocks = (this.children.get(null) ?? []).filter((c) => this.hasRect(this.headBase, c));
    for (const e of this.topBlocks) {
      const inside = this.subtreeSets.get(e);
      if (!inside) continue;
      for (const l of this.estEntry.links) {
        const f = l.from;
        const t = l.to;
        if (this.nodeSet.has(f) && this.nodeSet.has(t) && inside.has(f) !== inside.has(t)) {
          if (f in this.headBase.nodes && t in this.headBase.nodes) {
            this.topNearestPair.set(e, inside.has(f) ? [f, t] : [t, f]);
            break;
          }
        }
      }
    }
    this.topNodeTarget = [];
    for (const n of doc.nodes) {
      if (
        n.parentId !== undefined ||
        this.isolatedNodes.has(n.id) ||
        !(n.id in this.headBase.nodes)
      ) {
        continue;
      }
      for (const l of this.estEntry.links) {
        if (l.from === n.id && l.to !== n.id) {
          this.topNodeTarget.push([n.id, l.to]);
          break;
        }
        if (l.to === n.id && l.from !== n.id) {
          this.topNodeTarget.push([n.id, l.from]);
          break;
        }
      }
    }
  }

  rect(layout: Layout, ident: string): Rect {
    const r = this.kind.get(ident) === 'g' ? layout.groups[ident] : layout.nodes[ident];
    if (!r) throw new Error(`Missing rect for ${ident}`);
    return r;
  }

  hasRect(layout: Layout, ident: string): boolean {
    return this.kind.get(ident) === 'g' ? ident in layout.groups : ident in layout.nodes;
  }

  depth(container: string | null): number {
    return this.depthMap.get(container) ?? 0;
  }

  ancestors(ident: string): readonly string[] {
    return this.ancestorsMap.get(ident) ?? [];
  }

  getUndirectedAdj(): Map<string, Set<string>> {
    this.undirectedAdj ??= buildUndirectedNodeAdj(this.doc);
    return this.undirectedAdj;
  }

  isSingleGroup1LevelDiagram(): boolean {
    return this.groupIds.length <= 1;
  }

  eligibleContainers(): Array<string | null> {
    if (this.isSingleGroup1LevelDiagram()) return [];
    const conts: Array<string | null> = [];
    for (const parent of [null, ...this.groupIds]) {
      const cs = this.children.get(parent) ?? [];
      if (cs.length >= 2 && cs.every((c) => this.hasRect(this.headBase, c))) {
        conts.push(parent);
      }
    }
    const keyOf = (c: string | null): readonly [number, number, number, string] => {
      if (c === null) return [0, -1, -1, ''];
      const r = this.headBase.groups[c];
      return [this.depth(c), roundTo(r?.y ?? 0, 1), roundTo(r?.x ?? 0, 1), this.label.get(c) ?? ''];
    };
    conts.sort((a, b) => {
      const ka = keyOf(a);
      const kb = keyOf(b);
      return ka[0] - kb[0] || ka[1] - kb[1] || ka[2] - kb[2] || cmpStr(ka[3], kb[3]);
    });
    return conts;
  }

  private measurePaddings(gid: string, layout: Layout): PaddingTuple {
    const g = layout.groups[gid];
    const cs = (this.children.get(gid) ?? []).filter((c) => this.hasRect(layout, c));
    if (!g || cs.length === 0) return [18, 44, 18, 18];
    const e = enclosingRect(cs.map((c) => this.rect(layout, c)));
    return [e.x - g.x, e.y - g.y, rightOf(g) - rightOf(e), bottomOf(g) - bottomOf(e)];
  }

  paddings(gid: string, layout: Layout): PaddingTuple {
    return this.headPaddings.get(gid) ?? this.measurePaddings(gid, layout);
  }

  containerOrigin(
    container: string | null,
    layout: Layout,
    blocks: readonly string[],
  ): readonly [number, number] {
    if (container === null) {
      const e = enclosingRect(blocks.map((b) => this.rect(layout, b)));
      return [e.x, e.y];
    }
    const g0 = layout.groups[container];
    const [pl, pt] = this.paddings(container, layout);
    return [(g0?.x ?? 0) + pl, (g0?.y ?? 0) + pt];
  }

  gaps(container: string | null, layout: Layout): readonly [number, number] {
    const blocks = (this.children.get(container) ?? []).filter((c) => this.hasRect(layout, c));
    const rs = blocks.map((b) => this.rect(layout, b));
    let minH = Number.POSITIVE_INFINITY;
    let minV = Number.POSITIVE_INFINITY;
    for (let i = 0; i < rs.length; i++) {
      const a = rs[i];
      if (!a) continue;
      for (let j = i + 1; j < rs.length; j++) {
        const b = rs[j];
        if (!b) continue;
        if (a.y < bottomOf(b) && b.y < bottomOf(a)) {
          const g = Math.max(b.x - rightOf(a), a.x - rightOf(b));
          if (g >= 0 && g < minH) minH = g;
        }
        if (a.x < rightOf(b) && b.x < rightOf(a)) {
          const g = Math.max(b.y - bottomOf(a), a.y - bottomOf(b));
          if (g >= 0 && g < minV) minV = g;
        }
      }
    }
    return [
      Number.isFinite(minH) ? minH : FALLBACK_HGAP,
      Number.isFinite(minV) ? Math.min(minV, FALLBACK_VGAP) : FALLBACK_VGAP,
    ];
  }

  canonicalBlockOrder(blocks: readonly string[], layout: Layout): string[] {
    const keyOf = (b: string) => {
      const r = this.rect(layout, b);
      let subNodes = 0;
      for (const s of this.subtree.get(b) ?? []) {
        if (this.kind.get(s) === 'n') subNodes++;
      }
      return {
        y: roundTo(r.y, 1),
        x: roundTo(r.x, 1),
        w: roundTo(r.width, 1),
        h: roundTo(r.height, 1),
        label: this.label.get(b) ?? '',
        subNodes,
      };
    };
    const cache = new Map(blocks.map((b) => [b, keyOf(b)]));
    return [...blocks].sort((a, b) => {
      const ka = cache.get(a);
      const kb = cache.get(b);
      if (!ka || !kb) return 0;
      return (
        ka.y - kb.y ||
        ka.x - kb.x ||
        ka.w - kb.w ||
        ka.h - kb.h ||
        cmpStr(ka.label, kb.label) ||
        ka.subNodes - kb.subNodes
      );
    });
  }

  extractGrid(blocks: readonly string[], layout: Layout, orient: Orient): string[][] {
    const isRows = orient === 'rows';
    const cmpPair = (yFirst: boolean) => (a: string, b: string) => {
      const ra = this.rect(layout, a);
      const rb = this.rect(layout, b);
      return (
        (yFirst ? ra.y - rb.y || ra.x - rb.x : ra.x - rb.x || ra.y - rb.y) ||
        cmpStr(this.label.get(a) ?? '', this.label.get(b) ?? '')
      );
    };
    const items = [...blocks].sort(cmpPair(isRows));
    const bands: string[][] = [];
    const spans: Array<[number, number]> = [];
    for (const b of items) {
      const r = this.rect(layout, b);
      const b0 = isRows ? r.y : r.x;
      const b1 = isRows ? bottomOf(r) : rightOf(r);
      let placed = false;
      for (let idx = 0; idx < spans.length; idx++) {
        const sp = spans[idx];
        if (!sp) continue;
        const ov = Math.min(b1, sp[1]) - Math.max(b0, sp[0]);
        const minSpan = Math.min(b1 - b0, sp[1] - sp[0]);
        if (minSpan > 0 && ov > 0.25 * minSpan) {
          bands[idx]?.push(b);
          sp[0] = Math.min(sp[0], b0);
          sp[1] = Math.max(sp[1], b1);
          placed = true;
          break;
        }
      }
      if (!placed) {
        bands.push([b]);
        spans.push([b0, b1]);
      }
    }
    const cmpInner = cmpPair(!isRows);
    for (const band of bands) band.sort(cmpInner);
    return bands;
  }

  private enclosingChildren(a: string, L: Layout): Rect | null {
    const ch = this.children.get(a);
    if (!ch || ch.length === 0) return null;
    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxR = Number.NEGATIVE_INFINITY;
    let maxB = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i] as string;
      const r = this.kind.get(c) === 'g' ? L.groups[c] : L.nodes[c];
      if (!r) continue;
      if (r.x < minX) minX = r.x;
      if (r.y < minY) minY = r.y;
      const rr = r.x + r.width;
      const rb = r.y + r.height;
      if (rr > maxR) maxR = rr;
      if (rb > maxB) maxB = rb;
    }
    return Number.isFinite(minX)
      ? { x: minX, y: minY, width: maxR - minX, height: maxB - minY }
      : null;
  }

  private ownRect(L: Layout, base: Layout, id: string): Rect {
    const isG = this.kind.get(id) === 'g';
    const dst = isG ? L.groups : L.nodes;
    const src = isG ? base.groups : base.nodes;
    const r = dst[id];
    if (!r) throw new Error(`Missing rect for ${id}`);
    if (r === src[id]) {
      const c = { x: r.x, y: r.y, width: r.width, height: r.height };
      dst[id] = c;
      return c;
    }
    return r;
  }

  private shiftSubtree(
    L: Layout,
    base: Layout,
    id: string,
    dx: number,
    dy: number,
    skipSelf = false,
  ): void {
    const sub = this.subtree.get(id);
    if (!sub) return;
    for (let i = 0; i < sub.length; i++) {
      const s = sub[i] as string;
      if (skipSelf && s === id) continue;
      const q = this.ownRect(L, base, s);
      q.x += dx;
      q.y += dy;
    }
  }

  buildArrangement(
    container: string | null,
    currentBase: Layout,
    rows: readonly (readonly string[])[],
    orient: Orient,
    hgap: number,
    vgap: number,
    oxIn?: number,
    oyIn?: number,
  ): Layout {
    const L: Layout = {
      nodes: { ...currentBase.nodes },
      groups: { ...currentBase.groups },
    };
    const [ox, oy] =
      oxIn !== undefined && oyIn !== undefined
        ? [oxIn, oyIn]
        : this.containerOrigin(container, currentBase, rows.flat());

    const placeBlock = (b: string, nx: number, ny: number): void => {
      const r = this.rect(L, b);
      const dx = nx - r.x;
      const dy = ny - r.y;
      if (dx !== 0 || dy !== 0) this.shiftSubtree(L, currentBase, b, dx, dy);
    };

    if (orient === 'rows' || orient === 'rows_wrap') {
      const wrapPairs = orient === 'rows_wrap' ? wrapPairsForScope(this, container) : undefined;
      const wrapGeo =
        wrapPairs && wrapPairs.size > 0
          ? computeWrapRowGeometry(rows, (b) => this.rect(L, b).width, hgap, ox, wrapPairs)
          : undefined;
      let y = oy;
      for (let rIdx = 0; rIdx < rows.length; rIdx++) {
        const row = rows[rIdx] as readonly string[];
        let H = 0;
        for (const b of row) H = Math.max(H, this.rect(L, b).height);
        let x = wrapGeo ? (wrapGeo.startX[rIdx] ?? ox) : ox;
        const align = wrapGeo ? (wrapGeo.vAlign[rIdx] ?? 'center') : 'center';
        const retRow = wrapGeo ? (wrapGeo.isReturnRow[rIdx] ?? false) : false;
        for (const b of row) {
          const r = this.rect(L, b);
          placeBlock(b, x, y + rowBlockOffsetY(align, H, r.height));
          if (retRow) this.orientReturnLeafGroup(L, currentBase, b);
          x += r.width + hgap;
        }
        y += H + vgap;
      }
    } else {
      let x = ox;
      for (const col of rows) {
        let W = 0;
        for (const b of col) W = Math.max(W, this.rect(L, b).width);
        let y = oy;
        for (const b of col) {
          const r = this.rect(L, b);
          placeBlock(b, x + Math.floor((W - r.width) / 2), y);
          y += r.height + vgap;
        }
        x += W + hgap;
      }
    }

    for (const a of container !== null ? (this.chainOf.get(container) ?? []) : []) {
      const curRect = L.groups[a];
      if (!curRect) continue;
      const [oldX, oldY, oldW, oldH] = [curRect.x, curRect.y, curRect.width, curRect.height];
      const [pl, pt, pr, pb] = this.paddings(a, currentBase);
      let e = this.enclosingChildren(a, L);
      if (!e) continue;
      const axShift = oldX + pl - e.x;
      const ayShift = oldY + pt - e.y;
      if (Math.abs(axShift) > 1e-6 || Math.abs(ayShift) > 1e-6) {
        this.shiftSubtree(L, currentBase, a, axShift, ayShift, true);
        e = { x: e.x + axShift, y: e.y + ayShift, width: e.width, height: e.height };
      }
      const nextW = e.width + pl + pr;
      const nextH = e.height + pt + pb;
      if (nextW !== oldW || nextH !== oldH) {
        const oldRect = this.ownRect(L, currentBase, a);
        oldRect.width = nextW;
        oldRect.height = nextH;
      }
      const dw = nextW - oldW;
      const dh = nextH - oldH;
      if (dw !== 0 || dh !== 0) {
        const oldR = oldX + oldW;
        const oldB = oldY + oldH;
        for (const s of this.children.get(this.parentOf.get(a) ?? null) ?? []) {
          if (s === a || !this.hasRect(L, s)) continue;
          const rs = this.rect(L, s);
          const sx = rs.x >= oldR - 1e-6 ? dw : 0;
          const sy = rs.y >= oldB - 1e-6 ? dh : 0;
          if (sx !== 0 || sy !== 0) this.shiftSubtree(L, currentBase, s, sx, sy);
        }
      }
    }

    this.levelNearest(container, L, currentBase);

    if (this.isolatedNodes.size > 0) {
      const maxB = maxBottomOf(L, this.isolatedNodes, this.isolatedGroups);
      if (Number.isFinite(maxB)) {
        let minIsoY = Number.POSITIVE_INFINITY;
        for (const nid of this.isolatedNodes) {
          const r = L.nodes[nid];
          if (r && r.y < minIsoY) minIsoY = r.y;
        }
        if (Number.isFinite(minIsoY) && minIsoY < maxB + ISOLATED_CLEAR_Y) {
          const shiftY = maxB + ISOLATED_CLEAR_Y - minIsoY;
          for (const nid of this.isolatedNodes) {
            if (L.nodes[nid]) this.ownRect(L, currentBase, nid).y += shiftY;
          }
        }
      }
    }

    return L;
  }

  /** Rotates a leaf group's direct non-mounted nodes 180° for wrapped return-row flow. */
  private orientReturnLeafGroup(L: Layout, base: Layout, gid: string): void {
    if (this.kind.get(gid) !== 'g') return;
    const nodeIds: string[] = [];
    for (const c of this.children.get(gid) ?? []) {
      if (this.kind.get(c) === 'g') return;
      if (!this.mounted.has(c) && L.nodes[c]) nodeIds.push(c);
    }
    if (nodeIds.length < 2) return;
    const box = enclosingRect(nodeIds.map((nid) => L.nodes[nid] as Rect));
    const maxX = rightOf(box);
    const maxY = bottomOf(box);
    let origTopClear = Number.POSITIVE_INFINITY;
    for (const nid of nodeIds) {
      origTopClear = Math.min(
        origTopClear,
        (L.nodes[nid] as Rect).y - (this.loopRoom.get(nid) ?? 0),
      );
    }
    const canFlipY =
      maxY > box.y + 1e-6 &&
      nodeIds.every((nid) => {
        const r = L.nodes[nid] as Rect;
        return box.y + (maxY - bottomOf(r)) - (this.loopRoom.get(nid) ?? 0) >= origTopClear - 1e-6;
      });
    for (const nid of nodeIds) {
      const r = this.ownRect(L, base, nid);
      r.x = box.x + (maxX - rightOf(r));
      if (canFlipY) r.y = box.y + (maxY - bottomOf(r));
    }
  }

  private isTopRectFree(
    L: Layout,
    moved: Rect,
    selfIsNode: boolean,
    checkIds: readonly string[],
    skipId?: string,
  ): boolean {
    if (moved.y < 0) return false;
    for (let i = 0; i < checkIds.length; i++) {
      const o = checkIds[i] as string;
      if (o === skipId) continue;
      const gap = selfIsNode && this.kind.get(o) === 'n' ? LEVEL_CLEAR_NODE : LEVEL_CLEAR_GROUP;
      if (overlapsGap(moved, this.rect(L, o), gap)) return false;
    }
    return true;
  }

  private levelNearest(container: string | null, L: Layout, base: Layout, reach = 4000): void {
    if (container === null) {
      this.levelTopNodes(L, base);
      return;
    }
    if (this.topNearestPair.size === 0) return;
    const chain = this.chainOf.get(container);
    const home = chain ? chain[chain.length - 1] : container;
    const tops = this.topBlocks;
    const placed = tops.filter((o) => o === home || !this.topNearestPair.has(o));
    for (const e of tops) {
      if (e === home) continue;
      const pair = this.topNearestPair.get(e);
      if (!pair) continue;
      const ownRect = L.nodes[pair[0]];
      const targetRect = L.nodes[pair[1]];
      if (!ownRect || !targetRect) continue;
      const want = targetRect.y - ownRect.y;
      const r = this.rect(L, e);
      const eNode = this.kind.get(e) === 'n';
      const isFree = (dy: number) =>
        this.isTopRectFree(
          L,
          { x: r.x, y: r.y + dy, width: r.width, height: r.height },
          eNode,
          placed,
        );

      let chosen: number | undefined;
      if (isFree(want)) {
        chosen = want;
      } else {
        const candDys: number[] = [-r.y];
        for (const o of placed) {
          const ro = this.rect(L, o);
          const gap = eNode && this.kind.get(o) === 'n' ? LEVEL_CLEAR_NODE : LEVEL_CLEAR_GROUP;
          candDys.push(ro.y - gap - r.height - r.y, bottomOf(ro) + gap - r.y);
        }
        candDys.sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b);
        chosen = candDys.find((dy) => Math.abs(dy - want) <= reach && isFree(dy));
      }
      placed.push(e);
      if (chosen !== undefined && chosen !== 0) this.shiftSubtree(L, base, e, 0, chosen);
    }
  }

  levelTargetsInside(container: string): string[] {
    const sub = this.subtreeSets.get(container);
    if (!sub) return [];
    const out: string[] = [];
    for (const [, pair] of this.topNearestPair) {
      if (sub.has(pair[1]) && !out.includes(pair[1])) out.push(pair[1]);
    }
    return out;
  }

  private levelTopNodes(L: Layout, base: Layout): void {
    for (const [i, target] of this.topNodeTarget) {
      const r = L.nodes[i];
      const tr = L.nodes[target];
      if (!r || !tr || tr.y === r.y) continue;
      const moved: Rect = { x: r.x, y: tr.y, width: r.width, height: r.height };
      if (this.isTopRectFree(L, moved, true, this.topBlocks, i)) {
        this.ownRect(L, base, i).y = tr.y;
      }
    }
  }

  fastCheckScopes(container: string | null, L: Layout): boolean {
    const scopes: Array<string | null> = [null];
    if (container !== null) {
      scopes.push(container);
      for (const a of this.ancestors(container)) {
        if (a !== container) scopes.push(a);
      }
    }
    const rs: Rect[] = [];
    for (let si = 0; si < scopes.length; si++) {
      const sc = scopes[si] ?? null;
      const ch = this.children.get(sc);
      if (!ch || ch.length === 0) continue;
      rs.length = 0;
      for (let ci = 0; ci < ch.length; ci++) {
        const c = ch[ci] as string;
        if (this.mounted.has(c)) continue;
        const r = this.kind.get(c) === 'g' ? L.groups[c] : L.nodes[c];
        if (r) rs.push(r);
      }
      if (sc !== null) {
        const gr = L.groups[sc];
        if (gr) {
          for (let i = 0; i < rs.length; i++) {
            if (!containsTol(gr, rs[i] as Rect, 0.5)) return false;
          }
        }
      }
      for (let i = 0; i < rs.length; i++) {
        const ri = rs[i] as Rect;
        for (let j = i + 1; j < rs.length; j++) {
          if (overlapsGap(ri, rs[j] as Rect, -0.5)) return false;
        }
      }
    }
    return true;
  }

  fullCheckPreFinish(L: Layout): boolean {
    const allIds = this.allIds;
    const allIsGroup = this.allIsGroup;
    const allParentId = this.allParentId;
    const allAncSets = this.allAncSets;
    const groups = L.groups;
    const nodes = L.nodes;
    const maxN = allIds.length;
    const presentIdx: number[] = [];
    const rects: Rect[] = [];
    for (let i = 0; i < maxN; i++) {
      const id = allIds[i] as string;
      const r = allIsGroup[i] === 1 ? groups[id] : nodes[id];
      if (!r) continue;
      // Fast O(N) parent containment check BEFORE O(N^2) overlap scan.
      const p = allParentId[i];
      if (p !== null && p !== undefined) {
        const gp = groups[p];
        if (gp && !containsTol(gp, r)) return false;
      }
      presentIdx.push(i);
      rects.push(r);
    }
    const len = presentIdx.length;
    for (let idxA = 0; idxA < len; idxA++) {
      const ra = rects[idxA] as Rect;
      const ax1 = ra.x;
      const ay1 = ra.y;
      const ax2 = ax1 + ra.width;
      const ay2 = ay1 + ra.height;
      const iA = presentIdx[idxA] as number;
      const a = allIds[iA] as string;
      const ancA = allAncSets[iA];
      for (let idxB = idxA + 1; idxB < len; idxB++) {
        const rb = rects[idxB] as Rect;
        if (ax1 < rb.x + rb.width && rb.x < ax2 && ay1 < rb.y + rb.height && rb.y < ay2) {
          const iB = presentIdx[idxB] as number;
          if (!allAncSets[iB]?.has(a) && !ancA?.has(allIds[iB] as string)) return false;
        }
      }
    }
    return true;
  }

  describe(rows: readonly (readonly string[])[], orient: Orient): string {
    const inner = orient === 'cols' ? '+' : ',';
    const outer = orient === 'cols' ? ' | ' : ' / ';
    return `${orient}: ${rows.map((grp) => grp.map((b) => this.label.get(b) ?? b).join(inner)).join(outer)}`;
  }
}

const FACTORIAL_BIG: bigint[] = [1n];
for (let i = 1; i <= 24; i++) FACTORIAL_BIG.push((FACTORIAL_BIG[i - 1] as bigint) * BigInt(i));

function factorialBig(n: number): bigint {
  if (n < FACTORIAL_BIG.length) return FACTORIAL_BIG[n] as bigint;
  let f = FACTORIAL_BIG[FACTORIAL_BIG.length - 1] as bigint;
  for (let i = FACTORIAL_BIG.length; i <= n; i++) f *= BigInt(i);
  return f;
}

const sampledPermCache = new Map<string, Array<readonly [Int32Array, number]>>();

function sampledPermsFor(
  nb: number,
  orient: 'rows' | 'cols',
): Array<readonly [Int32Array, number]> {
  const key = `${nb}:${orient}`;
  const cached = sampledPermCache.get(key);
  if (cached) return cached;
  const nSamp = nb <= 8 ? 320 : 160;
  const spaceN = factorialBig(nb) * (1n << BigInt(nb - 1));
  const targetSamp = spaceN < BigInt(nSamp) ? Number(spaceN) : nSamp;
  const rng = new PyRandom(2026112300 + 100 * nb + (orient === 'rows' ? 0 : 1));
  const sampledIdxs = new Set<bigint>();
  while (sampledIdxs.size < targetSamp) sampledIdxs.add(rng.randrange(spaceN));
  const sortedIdxs = [...sampledIdxs].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const nMasks = 1n << BigInt(nb - 1);
  const out: Array<readonly [Int32Array, number]> = [];
  const fitsNum = spaceN <= BigInt(Number.MAX_SAFE_INTEGER);
  const factNum = fitsNum ? FACTORIAL_BIG.slice(0, nb + 1).map(Number) : undefined;
  const nMasksNum = fitsNum ? Number(nMasks) : 0;
  const avail = new Int32Array(nb);
  for (const idxNum of sortedIdxs) {
    const perm = new Int32Array(nb);
    let mask: number;
    for (let i = 0; i < nb; i++) avail[i] = i;
    if (fitsNum && factNum) {
      const iv = Number(idxNum);
      mask = iv % nMasksNum;
      let rem = Math.floor(iv / nMasksNum);
      for (let k = nb; k >= 1; k--) {
        const f = factNum[k - 1] as number;
        const pos = Math.floor(rem / f);
        rem -= pos * f;
        perm[nb - k] = avail[pos] as number;
        for (let j = pos; j < k - 1; j++) avail[j] = avail[j + 1] as number;
      }
    } else {
      let rem = idxNum / nMasks;
      mask = Number(idxNum % nMasks);
      for (let k = nb; k >= 1; k--) {
        const f = factorialBig(k - 1);
        const pos = Number(rem / f);
        rem = rem % f;
        perm[nb - k] = avail[pos] as number;
        for (let j = pos; j < k - 1; j++) avail[j] = avail[j + 1] as number;
      }
    }
    out.push([perm, mask]);
  }
  sampledPermCache.set(key, out);
  return out;
}

function arrangementFromPermMask(
  blocks: readonly string[],
  perm: Int32Array,
  mask: number,
): string[][] {
  const n = blocks.length;
  const rows: string[][] = [[blocks[perm[0] as number] as string]];
  for (let i = 0; i < n - 1; i++) {
    const next = blocks[perm[i + 1] as number] as string;
    if (mask & (1 << i)) rows.push([next]);
    else rows[rows.length - 1]?.push(next);
  }
  return rows;
}

function arrSignature(rows: readonly (readonly string[])[]): string {
  let out = '';
  for (let i = 0; i < rows.length; i++) {
    if (i > 0) out += '\x1e';
    const r = rows[i] as readonly string[];
    for (let j = 0; j < r.length; j++) {
      if (j > 0) out += '\x1f';
      out += r[j] as string;
    }
  }
  return out;
}

function cmpArrRank(a: readonly (readonly number[])[], b: readonly (readonly number[])[]): number {
  const minOuter = Math.min(a.length, b.length);
  for (let i = 0; i < minOuter; i++) {
    const ra = a[i];
    const rb = b[i];
    if (!ra || !rb) continue;
    const minInner = Math.min(ra.length, rb.length);
    for (let j = 0; j < minInner; j++) {
      const d = (ra[j] ?? 0) - (rb[j] ?? 0);
      if (d !== 0) return d;
    }
    if (ra.length !== rb.length) return ra.length - rb.length;
  }
  return a.length - b.length;
}

function neighborsOf(
  rows: readonly (readonly string[])[],
  canonRank: ReadonlyMap<string, number>,
  maxNeighbors = 200,
): string[][][] {
  const outMap = new Map<string, string[][]>();
  const add = (n: string[][]) => {
    const sig = arrSignature(n);
    if (!outMap.has(sig)) outMap.set(sig, n);
  };
  const flat: Array<readonly [number, number]> = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r) continue;
    for (let j = 0; j < r.length; j++) flat.push([i, j]);
  }
  const cloneRows = (rs: readonly (readonly string[])[]): string[][] => rs.map((r) => [...r]);
  for (let a = 0; a < flat.length; a++) {
    const [ai, aj] = flat[a] as readonly [number, number];
    for (let b = a + 1; b < flat.length; b++) {
      const [bi, bj] = flat[b] as readonly [number, number];
      const n = cloneRows(rows);
      const r1 = n[ai] as string[];
      const r2 = n[bi] as string[];
      [r1[aj], r2[bj]] = [r2[bj] as string, r1[aj] as string];
      add(n);
    }
  }
  for (const [i, j] of flat) {
    const blk = rows[i]?.[j];
    if (blk === undefined) continue;
    const rest = cloneRows(rows);
    rest[i]?.splice(j, 1);
    const nonEmpty = rest.filter((r) => r.length > 0);
    for (let ri = 0; ri < nonEmpty.length; ri++) {
      for (let pos = 0; pos <= (nonEmpty[ri]?.length ?? 0); pos++) {
        const n = cloneRows(nonEmpty);
        n[ri]?.splice(pos, 0, blk);
        add(n);
      }
    }
    for (let ri = 0; ri <= nonEmpty.length; ri++) {
      const n = cloneRows(nonEmpty);
      n.splice(ri, 0, [blk]);
      add(n);
    }
  }
  for (let ri = 0; ri < rows.length - 1; ri++) {
    const n = cloneRows(rows);
    n.splice(ri, 2, [...(n[ri] ?? []), ...(n[ri + 1] ?? [])]);
    add(n);
  }
  for (let ri = 0; ri < rows.length; ri++) {
    const r = rows[ri];
    if (r && r.length >= 2) {
      const mid = Math.floor(r.length / 2);
      const n = cloneRows(rows);
      n.splice(ri, 1, r.slice(0, mid), r.slice(mid));
      add(n);
    }
  }
  outMap.delete(arrSignature(rows));

  const ranked = [...outMap.values()].map((arr) => ({
    arr,
    rk: arr.map((r) => r.map((b) => canonRank.get(b) ?? 0)),
  }));
  ranked.sort((a, b) => cmpArrRank(a.rk, b.rk));
  let ordered = ranked.map((x) => x.arr);
  if (ordered.length > maxNeighbors) {
    const stride = ordered.length / maxNeighbors;
    const strided: string[][][] = [];
    for (let k = 0; k < maxNeighbors; k++) {
      const item = ordered[Math.floor(k * stride)];
      if (item) strided.push(item);
    }
    ordered = strided;
  }
  return ordered;
}

function topoOrderBlocks(
  ctx: BudgetedDiagramContext,
  container: string | null,
  canonBlocks: readonly string[],
): string[] {
  const rank = new Map(canonBlocks.map((b, i) => [b, i]));
  const edges = projectMainFlowToBlocks(ctx.doc, ctx.mainFlow, canonBlocks, container);
  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>(canonBlocks.map((b) => [b, 0]));
  const seenE = new Set<string>();
  for (const e of edges) {
    const k = `${e.fromBlock}\0${e.toBlock}`;
    if (!seenE.has(k)) {
      seenE.add(k);
      addToMapList(adj, e.fromBlock, e.toBlock);
      indeg.set(e.toBlock, (indeg.get(e.toBlock) ?? 0) + 1);
    }
  }
  const ready = canonBlocks
    .filter((b) => (indeg.get(b) ?? 0) === 0)
    .sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0));
  const out: string[] = [];
  const inOut = new Set<string>();
  while (ready.length > 0) {
    const u = ready.shift();
    if (u === undefined) break;
    out.push(u);
    inOut.add(u);
    for (const v of adj.get(u) ?? []) {
      const nextDeg = (indeg.get(v) ?? 0) - 1;
      indeg.set(v, nextDeg);
      if (nextDeg === 0) {
        ready.push(v);
        ready.sort((a, b) => (rank.get(a) ?? 0) - (rank.get(b) ?? 0));
      }
    }
  }
  for (const b of canonBlocks) {
    if (!inOut.has(b)) out.push(b);
  }
  return out;
}

function stepRankOrder(ctx: BudgetedDiagramContext, canonBlocks: readonly string[]): string[] {
  const rank = new Map(canonBlocks.map((b, i) => [b, i]));
  const minStep = new Map<string, number>();
  for (const b of canonBlocks) {
    let best = 1e9;
    for (const s of ctx.subtree.get(b) ?? []) {
      const st = ctx.nodeFirstStep.get(s);
      if (st !== undefined && st < best) best = st;
    }
    minStep.set(b, best);
  }
  return [...canonBlocks].sort(
    (a, b) =>
      (minStep.get(a) ?? 1e9) - (minStep.get(b) ?? 1e9) || (rank.get(a) ?? 0) - (rank.get(b) ?? 0),
  );
}

function barycenterOrder(
  ctx: BudgetedDiagramContext,
  canonBlocks: readonly string[],
  currentBase: Layout,
): string[] {
  const rank = new Map(canonBlocks.map((b, i) => [b, i]));
  const score = new Map<string, number>();
  for (const b of canonBlocks) {
    const sub = new Set(ctx.subtree.get(b) ?? []);
    let sum = 0;
    let cnt = 0;
    for (const s of sub) {
      for (const nb of ctx.adjNodes.get(s) ?? []) {
        if (!sub.has(nb)) {
          const rn = currentBase.nodes[nb];
          if (rn) {
            sum += rn.x + rn.width * 0.5;
            cnt++;
          }
        }
      }
    }
    if (cnt > 0) score.set(b, roundTo(sum / cnt, 1));
    else {
      const rb = ctx.rect(currentBase, b);
      score.set(b, roundTo(rb.x + rb.width * 0.5, 1));
    }
  }
  return [...canonBlocks].sort(
    (a, b) => (score.get(a) ?? 0) - (score.get(b) ?? 0) || (rank.get(a) ?? 0) - (rank.get(b) ?? 0),
  );
}

function wrapChunks(seq: readonly string[], width: number): string[][] {
  const out: string[][] = [];
  for (let i = 0; i < seq.length; i += width) out.push(seq.slice(i, i + width));
  return out;
}

interface AxisView {
  p1: Float64Array;
  p2: Float64Array;
  s1: Float64Array;
  s2: Float64Array;
  bP: Float64Array;
  bS: Float64Array;
  oP: number;
  oS: number;
  gP: number;
  gS: number;
}

class LocalContainerFilter {
  private readonly ctx: BudgetedDiagramContext;
  private readonly container: string | null;
  private readonly hgap: number;
  private readonly vgap: number;
  private readonly maxAllowedFlowRev: number;
  private readonly maxAllowedFlowBend: number;
  private readonly maxAllowedArDist: number;
  private readonly idxOf = new Map<string, number>();
  readonly bw: Float64Array;
  readonly bh: Float64Array;
  private readonly px1: Float64Array;
  private readonly py1: Float64Array;
  private readonly px2: Float64Array;
  private readonly py2: Float64Array;
  readonly ox: number;
  readonly oy: number;
  private readonly reqTwins: Array<readonly [number, number]>;
  private readonly allTwins: Array<readonly [number, number]>;
  private readonly localFlowEdges: Array<readonly [number, number, readonly number[] | null]>;
  private readonly localFlowPairs: Array<readonly [number, number]>;
  private readonly supportBlocks: Int32Array;
  private readonly internalLinks: Array<readonly [number, number, number, number]>;
  private readonly externalLinks: Array<readonly [number, number, number]>;
  private readonly wrapPairs: Set<string>;
  private readonly reverseH: boolean;
  private readonly rowsView: AxisView;
  private readonly colsView: AxisView;
  lastRev = 0;
  lastBend = 0;
  lastAlTw = 0;
  lastManh = 0;
  lastArDist = 1;
  lastSpanW = 0;
  lastSpanH = 0;

  constructor(
    ctx: BudgetedDiagramContext,
    container: string | null,
    currentBase: Layout,
    canonBlocks: readonly string[],
    hgap: number,
    vgap: number,
    headBaseTwins: readonly TwinPair[],
    maxAllowedFlowRev: number,
    maxAllowedFlowBend: number,
    curBaseArDist: number,
  ) {
    this.ctx = ctx;
    this.container = container;
    this.hgap = hgap;
    this.vgap = vgap;
    this.maxAllowedFlowRev = maxAllowedFlowRev;
    this.maxAllowedFlowBend = maxAllowedFlowBend;
    this.maxAllowedArDist = Math.max(1.05, curBaseArDist * 1.05);
    const nb = canonBlocks.length;
    this.bw = new Float64Array(nb);
    this.bh = new Float64Array(nb);
    this.px1 = new Float64Array(nb);
    this.py1 = new Float64Array(nb);
    this.px2 = new Float64Array(nb);
    this.py2 = new Float64Array(nb);

    for (let i = 0; i < nb; i++) {
      const b = canonBlocks[i] as string;
      this.idxOf.set(b, i);
      const r = ctx.rect(currentBase, b);
      this.bw[i] = r.width;
      this.bh[i] = r.height;
    }

    [this.ox, this.oy] = ctx.containerOrigin(container, currentBase, canonBlocks);
    this.rowsView = {
      p1: this.px1,
      p2: this.px2,
      s1: this.py1,
      s2: this.py2,
      bP: this.bw,
      bS: this.bh,
      oP: this.ox,
      oS: this.oy,
      gP: this.hgap,
      gS: this.vgap,
    };
    this.colsView = {
      p1: this.py1,
      p2: this.py2,
      s1: this.px1,
      s2: this.px2,
      bP: this.bh,
      bS: this.bw,
      oP: this.oy,
      oS: this.ox,
      gP: this.vgap,
      gS: this.hgap,
    };
    const mapTwinPairs = (pairs: readonly TwinPair[]): Array<readonly [number, number]> => {
      const out: Array<readonly [number, number]> = [];
      for (const t of pairs) {
        const ia = this.idxOf.get(t.a);
        const ib = this.idxOf.get(t.b);
        if (ia !== undefined && ib !== undefined) out.push([ia, ib]);
      }
      return out;
    };
    this.reqTwins = mapTwinPairs(headBaseTwins);
    this.allTwins = mapTwinPairs(ctx.twins);

    this.localFlowEdges = [];
    this.wrapPairs = ctx.hasWrapEligible ? wrapPairsForScope(ctx, container) : new Set();
    this.reverseH =
      ctx.hasWrapEligible &&
      container !== null &&
      reversedScopesOfLayout(
        currentBase,
        ctx.mainFlow.blockEdges,
        DEFAULT_RULE_CONFIG.blockSepTolPx,
      ).has(container);
    const mfSet = new Uint8Array(nb);
    const mfAdj = Array.from({ length: nb }, () => [] as number[]);
    for (const e of ctx.mainFlow.blockEdges) {
      const ia = this.idxOf.get(e.fromBlock);
      const ib = this.idxOf.get(e.toBlock);
      if (ia !== undefined && ib !== undefined) {
        const retIdxs =
          e.wrapEligible && e.wrapReturnBlocks?.length
            ? e.wrapReturnBlocks
                .map((w) => this.idxOf.get(w))
                .filter((w): w is number => w !== undefined)
            : [];
        this.localFlowEdges.push([ia, ib, retIdxs.length > 0 ? retIdxs : null]);
        mfSet[ia] = 1;
        mfSet[ib] = 1;
        mfAdj[ia]?.push(ib);
      }
    }
    this.localFlowPairs = [];
    for (let a = 0; a < nb; a++) {
      if (mfSet[a] === 0) continue;
      const vis = new Uint8Array(nb);
      vis[a] = 1;
      const stack = [...(mfAdj[a] ?? [])];
      while (stack.length > 0) {
        const b = stack.pop() as number;
        if (vis[b]) continue;
        vis[b] = 1;
        this.localFlowPairs.push([a, b]);
        for (const nxt of mfAdj[b] ?? []) if (!vis[nxt]) stack.push(nxt);
      }
    }
    this.supportBlocks = Int32Array.from(
      Array.from({ length: nb }, (_, i) => i).filter((i) => mfSet[i] === 0),
    );

    const nodeToBlk = new Map<string, readonly [number, number, number]>();
    for (let i = 0; i < nb; i++) {
      const b = canonBlocks[i] as string;
      const rb = ctx.rect(currentBase, b);
      for (const s of ctx.subtree.get(b) ?? []) {
        const rs = ctx.kind.get(s) === 'n' ? currentBase.nodes[s] : undefined;
        if (rs) nodeToBlk.set(s, [i, rs.x + rs.width * 0.5 - rb.x, rs.y + rs.height * 0.5 - rb.y]);
      }
    }

    this.internalLinks = [];
    this.externalLinks = [];
    const pushExt = (blk: readonly [number, number, number], otherId: string) => {
      const ro = currentBase.nodes[otherId];
      if (ro)
        this.externalLinks.push([
          blk[0],
          blk[1] - (ro.x + ro.width * 0.5),
          blk[2] - (ro.y + ro.height * 0.5),
        ]);
    };
    for (const l of ctx.estEntry.links) {
      const ia = nodeToBlk.get(l.from);
      const ib = nodeToBlk.get(l.to);
      if (ia && ib) {
        if (ia[0] !== ib[0]) this.internalLinks.push([ia[0], ib[0], ia[1] - ib[1], ia[2] - ib[2]]);
      } else if (ia) pushExt(ia, l.to);
      else if (ib) pushExt(ib, l.from);
    }
  }

  private axisView(isRows: boolean): AxisView {
    return isRows ? this.rowsView : this.colsView;
  }

  private finishSpanEval(
    isRows: boolean,
    maxP: number,
    oP: number,
    sec: number,
    gS: number,
    oS: number,
  ): boolean {
    const rawP = maxP - oP;
    const rawS = sec - gS - oS;
    this.lastSpanW = isRows ? rawP : rawS;
    this.lastSpanH = isRows ? rawS : rawP;
    const spanP = Math.max(1, rawP);
    const spanS = Math.max(1, rawS);
    return this.evalPositions(isRows ? spanP : spanS, isRows ? spanS : spanP);
  }

  evalLocalPermMask(orient: Orient, perm: Int32Array, n: number, mask: number): boolean {
    const isRows = orient === 'rows';
    const { p1, p2, s1, s2, bP, bS, oP, oS, gP, gS } = this.axisView(isRows);
    let sec = oS;
    let maxP = oP;
    for (let start = 0; start < n; ) {
      let end = start + 1;
      while (end < n && (mask & (1 << (end - 1))) === 0) end++;
      let maxS = 0;
      for (let i = start; i < end; i++) maxS = Math.max(maxS, bS[perm[i] as number] ?? 0);
      let pri = oP;
      for (let i = start; i < end; i++) {
        const bi = perm[i] as number;
        const dP = bP[bi] ?? 0;
        const dS = bS[bi] ?? 0;
        const ns = sec + Math.floor((maxS - dS) / 2);
        p1[bi] = pri;
        s1[bi] = ns;
        p2[bi] = pri + dP;
        s2[bi] = ns + dS;
        pri += dP + gP;
      }
      if (pri - gP > maxP) maxP = pri - gP;
      sec += maxS + gS;
      start = end;
    }
    return this.finishSpanEval(isRows, maxP, oP, sec, gS, oS);
  }

  evalLocal(orient: Orient, rows: readonly (readonly string[])[]): boolean {
    const isRows = orient !== 'cols';
    const { p1, p2, s1, s2, bP, bS, oP, oS, gP, gS } = this.axisView(isRows);
    const wrapGeo =
      orient === 'rows_wrap' && this.wrapPairs.size > 0
        ? computeWrapRowGeometry(
            rows,
            (b) => this.bw[this.idxOf.get(b) ?? 0] ?? 0,
            this.hgap,
            this.ox,
            this.wrapPairs,
          )
        : undefined;
    let sec = oS;
    let maxP = oP;
    for (let rIdx = 0; rIdx < rows.length; rIdx++) {
      const band = rows[rIdx] as readonly string[];
      let maxS = 0;
      for (const blk of band) maxS = Math.max(maxS, bS[this.idxOf.get(blk) ?? 0] ?? 0);
      let pri = wrapGeo ? (wrapGeo.startX[rIdx] ?? oP) : oP;
      const align = wrapGeo ? (wrapGeo.vAlign[rIdx] ?? 'center') : 'center';
      for (const blk of band) {
        const bi = this.idxOf.get(blk) ?? 0;
        const dP = bP[bi] ?? 0;
        const dS = bS[bi] ?? 0;
        const ns = sec + rowBlockOffsetY(align, maxS, dS);
        p1[bi] = pri;
        s1[bi] = ns;
        p2[bi] = pri + dP;
        s2[bi] = ns + dS;
        pri += dP + gP;
      }
      if (pri - gP > maxP) maxP = pri - gP;
      sec += maxS + gS;
    }
    return this.finishSpanEval(isRows, maxP, oP, sec, gS, oS);
  }

  private isPairAligned(a: number, b: number, tol: number): boolean {
    const { px1, py1, px2, py2 } = this;
    return (
      (Math.abs((px1[a] ?? 0) - (px1[b] ?? 0)) <= tol &&
        Math.abs((px2[a] ?? 0) - (px2[b] ?? 0)) <= tol) ||
      (Math.abs((py1[a] ?? 0) - (py1[b] ?? 0)) <= tol &&
        Math.abs((py2[a] ?? 0) - (py2[b] ?? 0)) <= tol)
    );
  }

  private dirOf(a: number, b: number, tolS: number): 0 | 1 | 2 | 3 {
    const ax1 = this.px1[a] as number;
    const ay1 = this.py1[a] as number;
    const ax2 = this.px2[a] as number;
    const ay2 = this.py2[a] as number;
    const bx1 = this.px1[b] as number;
    const by1 = this.py1[b] as number;
    const bx2 = this.px2[b] as number;
    const by2 = this.py2[b] as number;
    if (ax2 <= bx1 + tolS) return 0;
    if (bx2 <= ax1 + tolS) return 1;
    if (ay2 <= by1 + tolS) return 2;
    if (by2 <= ay1 + tolS) return 3;
    const dx = (bx1 + bx2) * 0.5 - (ax1 + ax2) * 0.5;
    const dy = (by1 + by2) * 0.5 - (ay1 + ay2) * 0.5;
    if (dy < 0 && Math.abs(dy) > Math.abs(dx)) return 3;
    if (dx < 0 && Math.abs(dx) >= Math.abs(dy)) return 1;
    return Math.abs(dx) >= Math.abs(dy) ? 0 : 2;
  }

  private hasLocalLeftReturn(b: number, retIdxs: readonly number[] | null, tolS: number): boolean {
    return retIdxs ? retIdxs.some((w) => this.dirOf(b, w, tolS) === 1) : false;
  }

  private evalPositions(totW: number, totH: number): boolean {
    const { px1, py1, px2, py2 } = this;
    const arDist = aspectDistance(totW / totH, DEFAULT_RULE_CONFIG);
    if (
      this.container === null &&
      this.ctx.isolatedNodes.size === 0 &&
      arDist > this.maxAllowedArDist + 1e-9
    ) {
      return false;
    }

    const tolTw = DEFAULT_RULE_CONFIG.twinAlignTolPx;
    const reqTw = this.reqTwins;
    for (let i = 0; i < reqTw.length; i++) {
      const pair = reqTw[i] as readonly [number, number];
      if (!this.isPairAligned(pair[0], pair[1], tolTw)) return false;
    }

    const tolS = DEFAULT_RULE_CONFIG.blockSepTolPx;
    let fRev = 0;
    let fBend = 0;
    const lfe = this.localFlowEdges;
    for (let i = 0; i < lfe.length; i++) {
      const e = lfe[i] as readonly [number, number, readonly number[] | null];
      const d = this.dirOf(e[0], e[1], tolS);
      if (d === 3 || (this.reverseH ? d === 0 : d === 1)) fRev++;
      else if (d === 2 && !this.hasLocalLeftReturn(e[1], e[2], tolS)) fBend++;
      if (
        fRev > this.maxAllowedFlowRev ||
        (this.maxAllowedFlowRev === 0 && fBend > this.maxAllowedFlowBend)
      ) {
        return false;
      }
    }

    const sup = this.supportBlocks;
    const lfp = this.localFlowPairs;
    for (let pi = 0; pi < lfp.length; pi++) {
      const pair = lfp[pi] as readonly [number, number];
      const a = pair[0];
      const b = pair[1];
      const ax1 = px1[a] as number;
      const ay1 = py1[a] as number;
      const ax2 = px2[a] as number;
      const ay2 = py2[a] as number;
      const bx1 = px1[b] as number;
      const by1 = py1[b] as number;
      const bx2 = px2[b] as number;
      const by2 = py2[b] as number;
      for (let sIdx = 0; sIdx < sup.length; sIdx++) {
        const c = sup[sIdx] as number;
        const cx1 = px1[c] as number;
        const cy1 = py1[c] as number;
        const cx2 = px2[c] as number;
        const cy2 = py2[c] as number;
        if (
          this.reverseH
            ? isAxisWedged(bx2, by1, by2, ax1, ay1, ay2, cx1, cx2, cy1, cy2, tolS)
            : isAxisWedged(ax2, ay1, ay2, bx1, by1, by2, cx1, cx2, cy1, cy2, tolS)
        ) {
          if (++fRev > this.maxAllowedFlowRev) return false;
        }
        if (isAxisWedged(ay2, ax1, ax2, by1, bx1, bx2, cy1, cy2, cx1, cx2, tolS)) {
          if (++fRev > this.maxAllowedFlowRev) return false;
        }
      }
    }
    if (fRev === this.maxAllowedFlowRev && fBend > this.maxAllowedFlowBend) return false;

    let alTw = 0;
    const allTw = this.allTwins;
    for (let i = 0; i < allTw.length; i++) {
      const pair = allTw[i] as readonly [number, number];
      if (this.isPairAligned(pair[0], pair[1], tolTw)) alTw++;
    }

    let manh = 0;
    const il = this.internalLinks;
    for (let i = 0; i < il.length; i++) {
      const l = il[i] as readonly [number, number, number, number];
      manh +=
        Math.abs((px1[l[0]] as number) - (px1[l[1]] as number) + l[2]) +
        Math.abs((py1[l[0]] as number) - (py1[l[1]] as number) + l[3]);
    }
    const el = this.externalLinks;
    for (let i = 0; i < el.length; i++) {
      const l = el[i] as readonly [number, number, number];
      manh += Math.abs((px1[l[0]] as number) + l[1]) + Math.abs((py1[l[0]] as number) + l[2]);
    }

    this.lastRev = fRev;
    this.lastBend = fBend;
    this.lastAlTw = alTw;
    this.lastManh = manh;
    this.lastArDist = arDist;
    return true;
  }
}

const EMPTY_ROWS: string[][] = [];
const EMPTY_ORD_RK: number[][] = [];

interface LocalPoolItem {
  orient: Orient;
  rows: string[][];
  fRev: number;
  fBend: number;
  alTw: number;
  manhR: number;
  arDistR: number;
  ordOrient: number;
  ordRk: number[][];
  spanW: number;
  spanH: number;
  pCode: number;
  rankKey: number;
}

interface PackedPool {
  count: number;
  fRev: Int16Array;
  fBend: Int16Array;
  alTw: Int16Array;
  manhR: Float64Array;
  arDistR: Float64Array;
  ordOrient: Uint8Array;
  rankKey: Int32Array;
  pCode: Int32Array;
  spanW: Float64Array;
  spanH: Float64Array;
}

interface ContainerPool {
  container: string | null;
  nb: number;
  canonBlocks: readonly string[];
  canonRank: Map<string, number>;
  hgap: number;
  vgap: number;
  lf: LocalContainerFilter;
  localValid: LocalPoolItem[];
  localValidCount: number;
  packed?: PackedPool;
  rawGenerated: number;
}

interface ScreenedCandidate {
  cid: string;
  container: string | null;
  orient: Orient;
  rows: string[][];
  desc: string;
  layout: Layout;
  lhash: string;
  estY1: number;
  estCross: number;
  estBends: number;
  estLen: number;
  estParetoOk: boolean;
  estBeatsMargin: boolean;
  flowReversals: number;
  flowBends: number;
  alignedTwins: number;
  aspect: number;
}

interface ContainerScreenResult {
  container: string | null;
  depth: number;
  nBlocks: number;
  currentEstY1: number;
  bestEstY1: number;
  bestParetoEstY1: number | null;
  predGain: number;
  predParetoGain: number;
  hasParetoMarginCand: boolean;
  estEvaluated: number;
  localValidCount: number;
  rawGenerated: number;
  shortlist: ScreenedCandidate[];
}

interface ScreenState {
  readonly currentBase: Layout;
  readonly curEst: FastEstimate;
  readonly curBaseFlow: readonly [number, number];
  readonly headFinalFlow: readonly [number, number];
  readonly curBaseArDist: number;
  readonly headBaseTwins: readonly TwinPair[];
  /** Member set of the `like` class currently being reshaped (exempted pre-mirror, strictly checked post-mirror). */
  readonly likeRepClassMembers?: ReadonlySet<string> | undefined;
}

interface FastFlowSplit {
  readonly fixedRev: number;
  readonly fixedBend: number;
  readonly affEdges: readonly MainFlowBlockEdge[];
  readonly affWedging: readonly PreparedWedgingScope[];
}

const OUTER_HARD_FAIL: readonly [number, number] = [-1, -1];

function preScreenFullGeometry(
  ctx: BudgetedDiagramContext,
  L: Layout,
  st: ScreenState,
  container: string | null,
  fastFlow?: FastFlowSplit,
  needOuter = true,
): readonly [boolean, number, number, number, number, readonly [number, number] | null] {
  const [, ar] = checkShape(L, DEFAULT_RULE_CONFIG);
  const arDist = aspectDistance(ar, DEFAULT_RULE_CONFIG);
  if (arDist > Math.max(1.05, st.curBaseArDist * 1.05) + 1e-9)
    return [false, 999, 999, 0, ar, OUTER_HARD_FAIL];
  const checkTwins = st.likeRepClassMembers
    ? st.headBaseTwins.filter(
        (t) => !(st.likeRepClassMembers?.has(t.a) && st.likeRepClassMembers?.has(t.b)),
      )
    : st.headBaseTwins;
  const [twOk] = checkTwinsPreserved(L, checkTwins, DEFAULT_RULE_CONFIG.twinAlignTolPx);
  if (!twOk) return [false, 999, 999, 0, ar, null];
  const maxRev = Math.max(st.curBaseFlow[0], st.headFinalFlow[0]);
  const maxBend = Math.max(st.curBaseFlow[1], st.headFinalFlow[1]);
  const [fRev, fBend, outRev, outBend] = fastFlow
    ? measureFlowViolationsFast(L, container, fastFlow, needOuter ? -1 : maxRev)
    : measureFlowViolationsSplit(ctx, L, container);
  if (fRev > maxRev || (fRev === maxRev && fBend > maxBend)) {
    return [false, fRev, fBend, 0, ar, needOuter ? [outRev, outBend] : null];
  }
  return [
    true,
    fRev,
    fBend,
    countAlignedTwins(L, ctx.twins, DEFAULT_RULE_CONFIG.twinAlignTolPx),
    ar,
    needOuter ? [outRev, outBend] : null,
  ];
}

function cmpLocalPoolItem(a: LocalPoolItem, b: LocalPoolItem, useArDist = true): number {
  if (a.fRev !== b.fRev) return a.fRev - b.fRev;
  if (a.fBend !== b.fBend) return a.fBend - b.fBend;
  if (a.alTw !== b.alTw) return b.alTw - a.alTw;
  if (a.manhR !== b.manhR) return a.manhR - b.manhR;
  if (useArDist && a.arDistR !== b.arDistR) return a.arDistR - b.arDistR;
  if (a.ordOrient !== b.ordOrient) return a.ordOrient - b.ordOrient;
  if (a.rankKey >= 0 && b.rankKey >= 0) return a.rankKey - b.rankKey;
  return cmpArrRank(a.ordRk, b.ordRk);
}

function unpackPermRows(canonBlocks: readonly string[], nb: number, pCode: number): string[][] {
  const mask = pCode >> 15;
  const rows: string[][] = [[canonBlocks[pCode & 7] as string]];
  for (let i = 0; i < nb - 1; i++) {
    const idx = (pCode >> ((i + 1) * 3)) & 7;
    const blk = canonBlocks[idx] as string;
    if (mask & (1 << i)) rows.push([blk]);
    else rows[rows.length - 1]?.push(blk);
  }
  return rows;
}

function makePoolItem(
  lf: LocalContainerFilter,
  orient: Orient,
  rows: string[][],
  ordRk: number[][],
  pCode = -1,
  rankKey = -1,
): LocalPoolItem {
  return {
    orient,
    rows,
    fRev: lf.lastRev,
    fBend: lf.lastBend,
    alTw: lf.lastAlTw,
    manhR: roundTo(lf.lastManh, 1),
    arDistR: roundTo(lf.lastArDist, 3),
    ordOrient: ordOrientOf(orient),
    ordRk,
    spanW: lf.lastSpanW,
    spanH: lf.lastSpanH,
    pCode,
    rankKey,
  };
}

function forEachPerm(n: number, onPerm: (perm: Int32Array) => void): void {
  const used = new Uint8Array(n);
  const perm = new Int32Array(n);
  const walk = (depth: number) => {
    if (depth === n) {
      onPerm(perm);
      return;
    }
    for (let i = 0; i < n; i++) {
      if (used[i]) continue;
      used[i] = 1;
      perm[depth] = i;
      walk(depth + 1);
      used[i] = 0;
    }
  };
  walk(0);
}

function prepareContainerPool(
  ctx: BudgetedDiagramContext,
  container: string | null,
  st: ScreenState,
): ContainerPool {
  const { currentBase, curBaseFlow, headFinalFlow, curBaseArDist, headBaseTwins } = st;
  const blocks = (ctx.children.get(container) ?? []).filter((c) => ctx.hasRect(currentBase, c));
  const nb = blocks.length;
  const canonBlocks = ctx.canonicalBlockOrder(blocks, currentBase);
  const canonRank = new Map(canonBlocks.map((b, i) => [b, i]));
  const [hgap, vgap] = ctx.gaps(container, currentBase);
  const maxRev = Math.max(curBaseFlow[0], headFinalFlow[0]);
  const maxBend = Math.max(curBaseFlow[1], headFinalFlow[1]);

  const lf = new LocalContainerFilter(
    ctx,
    container,
    currentBase,
    canonBlocks,
    hgap,
    vgap,
    headBaseTwins,
    maxRev,
    maxBend,
    curBaseArDist,
  );

  const seenArrs = new Set<string>();
  const localValid: LocalPoolItem[] = [];
  let rawGenerated = 0;

  const tryAdd = (orient: Orient, arr: readonly (readonly string[])[]) => {
    const keyArr = `${orient}\0${arrSignature(arr)}`;
    if (seenArrs.has(keyArr)) return;
    seenArrs.add(keyArr);
    rawGenerated++;
    if (!lf.evalLocal(orient, arr)) return;
    localValid.push(
      makePoolItem(
        lf,
        orient,
        arr.map((r) => [...r]),
        arr.map((r) => r.map((b) => canonRank.get(b) ?? 0)),
      ),
    );
  };

  const blockSet = new Set(canonBlocks);
  const wrapEdges = ctx.mainFlow.blockEdges.filter(
    (e) =>
      e.scope === container &&
      e.wrapEligible &&
      blockSet.has(e.fromBlock) &&
      blockSet.has(e.toBlock),
  );
  const wrapPairs = new Set(wrapEdges.map((e) => `${e.fromBlock}\0${e.toBlock}`));

  let packed: PackedPool | undefined;

  if (nb <= 5) {
    const masks = 1 << (nb - 1);
    const encodePermMask = (perm: Int32Array, mask: number): readonly [number, number] => {
      let rk = perm[0] as number;
      let pc = rk;
      for (let i = 0; i < nb - 1; i++) {
        const nxt = perm[i + 1] as number;
        const cont = ((mask >> i) & 1) ^ 1;
        rk = (rk << 4) | (cont << 3) | nxt;
        pc |= nxt << ((i + 1) * 3);
      }
      return [rk, pc | (mask << 15)];
    };
    const forEachOrientPermMask = (
      onValid: (orient: 'rows' | 'cols', oi: number, rk: number, pc: number) => void,
    ): void => {
      for (let oi = 0; oi < 2; oi++) {
        const orient: 'rows' | 'cols' = oi === 0 ? 'rows' : 'cols';
        forEachPerm(nb, (perm) => {
          for (let mask = 0; mask < masks; mask++) {
            rawGenerated++;
            if (!lf.evalLocalPermMask(orient, perm, nb, mask)) continue;
            const [rk, pc] = encodePermMask(perm, mask);
            onValid(orient, oi, rk, pc);
          }
        });
      }
    };
    if (wrapPairs.size === 0) {
      const cap = 2 * (nb <= 2 ? 2 : nb === 3 ? 6 : nb === 4 ? 24 : 120) * masks;
      const fRev = new Int16Array(cap);
      const fBend = new Int16Array(cap);
      const alTw = new Int16Array(cap);
      const manhR = new Float64Array(cap);
      const arDistR = new Float64Array(cap);
      const ordOrient = new Uint8Array(cap);
      const rankKey = new Int32Array(cap);
      const pCode = new Int32Array(cap);
      const spanW = new Float64Array(cap);
      const spanH = new Float64Array(cap);
      let nValid = 0;
      forEachOrientPermMask((_orient, oi, rk, pc) => {
        fRev[nValid] = lf.lastRev;
        fBend[nValid] = lf.lastBend;
        alTw[nValid] = lf.lastAlTw;
        manhR[nValid] = roundTo(lf.lastManh, 1);
        arDistR[nValid] = roundTo(lf.lastArDist, 3);
        ordOrient[nValid] = oi;
        rankKey[nValid] = rk;
        pCode[nValid] = pc;
        spanW[nValid] = lf.lastSpanW;
        spanH[nValid] = lf.lastSpanH;
        nValid++;
      });
      packed = {
        count: nValid,
        fRev,
        fBend,
        alTw,
        manhR,
        arDistR,
        ordOrient,
        rankKey,
        pCode,
        spanW,
        spanH,
      };
    } else {
      forEachOrientPermMask((orient, _oi, rk, pc) => {
        localValid.push(makePoolItem(lf, orient, EMPTY_ROWS, EMPTY_ORD_RK, pc, rk));
      });
      forEachPerm(nb, (perm) => {
        for (let mask = 1; mask < masks; mask++) {
          const rows = arrangementFromPermMask(canonBlocks, perm, mask);
          if (hasWrapRowTransition(rows, wrapPairs)) tryAdd('rows_wrap', rows);
        }
      });
    }
  } else {
    const topo = topoOrderBlocks(ctx, container, canonBlocks);
    const stepOrd = stepRankOrder(ctx, canonBlocks);
    const baryOrd = barycenterOrder(ctx, canonBlocks, currentBase);
    const sqrtW = Math.max(2, Math.ceil(Math.sqrt(nb)));
    const halfW = Math.max(2, Math.floor((nb + 1) / 2));
    const wrapWidths = [...new Set([1, 2, 3, Math.min(4, nb), sqrtW, halfW, nb])].sort(
      (a, b) => a - b,
    );
    for (const orient of ['rows', 'cols'] as const) {
      const curGrid = ctx.extractGrid(canonBlocks, currentBase, orient);
      tryAdd(orient, curGrid);
      for (const w of wrapWidths) {
        for (const seq of [topo, stepOrd, baryOrd, canonBlocks]) tryAdd(orient, wrapChunks(seq, w));
      }
      for (const nbArr of neighborsOf(curGrid, canonRank, 200)) tryAdd(orient, nbArr);

      for (const [perm, mask] of sampledPermsFor(nb, orient)) {
        rawGenerated++;
        if (!lf.evalLocalPermMask(orient, perm, nb, mask)) continue;
        const rows = arrangementFromPermMask(canonBlocks, perm, mask);
        const keyArr = `${orient}\0${arrSignature(rows)}`;
        if (seenArrs.has(keyArr)) continue;
        seenArrs.add(keyArr);
        const ordRk: number[][] = [[perm[0] as number]];
        for (let i = 0; i < nb - 1; i++) {
          const nxt = perm[i + 1] as number;
          if (mask & (1 << i)) ordRk.push([nxt]);
          else ordRk[ordRk.length - 1]?.push(nxt);
        }
        localValid.push(makePoolItem(lf, orient, rows, ordRk));
      }
    }

    if (wrapEdges.length > 0) {
      const curRowGrid = ctx.extractGrid(canonBlocks, currentBase, 'rows');
      for (const e of wrapEdges) {
        const { fromBlock: u, toBlock: v } = e;
        const { ancBlocks, returnTrack } = wrapTrackFromEdge(e, canonBlocks, canonRank);
        const retSet = new Set([v, ...returnTrack]);
        const seededCur: string[][] = [];
        let uRowIdx = -1;
        for (const r of curRowGrid) {
          const kept = r.filter((b) => !retSet.has(b));
          if (kept.length === 0) continue;
          const ui = kept.indexOf(u);
          if (ui >= 0) {
            kept.splice(ui, 1);
            kept.push(u);
            uRowIdx = seededCur.length;
          }
          seededCur.push(kept);
        }
        if (uRowIdx >= 0) {
          seededCur.splice(uRowIdx + 1, 0, [...returnTrack, v]);
          if (hasWrapRowTransition(seededCur, wrapPairs)) tryAdd('rows_wrap', seededCur);
        }

        const rowFwd = [...topo.filter((b) => ancBlocks.includes(b)), u];
        const rowRet = [...returnTrack, v];
        const usedSet = new Set([...rowFwd, ...rowRet]);
        const other = topo.filter((b) => !usedSet.has(b));
        if (other.length === 0) {
          tryAdd('rows_wrap', [rowFwd, rowRet]);
        } else {
          for (const w of [Math.max(2, rowFwd.length), sqrtW, other.length]) {
            const chunks = wrapChunks(other, w);
            tryAdd('rows_wrap', [rowFwd, rowRet, ...chunks]);
            tryAdd('rows_wrap', [...chunks, rowFwd, rowRet]);
          }
        }
      }
    }
  }

  if (!packed) localValid.sort(cmpLocalPoolItem);
  return {
    container,
    nb,
    canonBlocks,
    canonRank,
    hgap,
    vgap,
    lf,
    localValid,
    localValidCount: packed ? packed.count : localValid.length,
    ...(packed ? { packed } : {}),
    rawGenerated,
  };
}

function cmpLsKey(a: ScreenedCandidate, b: ScreenedCandidate): number {
  const pa = a.estParetoOk ? 0 : 1;
  const pb = b.estParetoOk ? 0 : 1;
  if (pa !== pb) return pa - pb;
  const ya = roundTo(a.estY1, 6);
  const yb = roundTo(b.estY1, 6);
  if (ya !== yb) return ya - yb;
  if (a.flowReversals !== b.flowReversals) return a.flowReversals - b.flowReversals;
  if (a.flowBends !== b.flowBends) return a.flowBends - b.flowBends;
  return roundTo(a.estLen, 3) - roundTo(b.estLen, 3);
}

function screenContainerBudgeted(
  ctx: BudgetedDiagramContext,
  pool: ContainerPool,
  st: ScreenState,
  estCap: number,
  cfg: BudgetConfig,
  shortlistLimit = 20,
): ContainerScreenResult {
  const { currentBase, curEst, curBaseFlow, headFinalFlow, headBaseTwins } = st;
  const { container, nb, hgap, vgap, lf, canonRank } = pool;
  const curEstY1 = curEst.estY1;
  const makeResult = (
    shortlist: ScreenedCandidate[],
    estEvaluated: number,
  ): ContainerScreenResult => {
    const bestEstY1 = shortlist.length > 0 ? Math.min(...shortlist.map((s) => s.estY1)) : curEstY1;
    const parSl = shortlist.filter((s) => s.estParetoOk);
    const bestParY1 = parSl.length > 0 ? Math.min(...parSl.map((s) => s.estY1)) : null;
    return {
      container,
      depth: ctx.depth(container),
      nBlocks: nb,
      currentEstY1: curEstY1,
      bestEstY1,
      bestParetoEstY1: bestParY1,
      predGain: Math.max(0, curEstY1 - bestEstY1),
      predParetoGain: bestParY1 !== null ? Math.max(0, curEstY1 - bestParY1) : 0,
      hasParetoMarginCand: shortlist.some((s) => s.estParetoOk && s.estBeatsMargin),
      estEvaluated,
      localValidCount: pool.localValidCount,
      rawGenerated: pool.rawGenerated,
      shortlist,
    };
  };
  if (estCap <= 0 || pool.localValidCount === 0) return makeResult([], 0);
  const curEstCross = curEst.estCross;
  const curEstBends = curEst.estBends;
  const curEstLen = curEst.estLen;
  const curHash = layoutHash(currentBase, ctx.sortedGroupIds, ctx.sortedNodeIds);

  const cname = container ?? 'top';
  const seenHashes = new Set<string>([curHash]);
  const screened: ScreenedCandidate[] = [];
  let estUsed = 0;
  let seqId = 0;

  const levelTargetBlkIdxs: number[] = [];
  const canCacheOuterFlow = (() => {
    if (container === null || hgap < 0 || vgap < 0) return false;
    const sub = ctx.subtreeSets.get(container);
    if (!sub) return false;
    for (const m of ctx.mounted) {
      if (sub.has(m)) return false;
    }
    const [pl, pt, pr, pb] = ctx.paddings(container, currentBase);
    if (pl < 0 || pt < 0 || pr < 0 || pb < 0) return false;
    for (const tid of ctx.levelTargetsInside(container)) {
      let found = -1;
      for (let bi = 0; bi < nb; bi++) {
        if (ctx.subtreeSets.get(pool.canonBlocks[bi] as string)?.has(tid)) {
          found = bi;
          break;
        }
      }
      if (found < 0) return false;
      if (!levelTargetBlkIdxs.includes(found)) levelTargetBlkIdxs.push(found);
    }
    return true;
  })();
  const canCacheOuterAll = (() => {
    if (!canCacheOuterFlow || container === null) return false;
    const sub = ctx.subtreeSets.get(container);
    if (!sub) return false;
    for (const t of headBaseTwins) {
      if (sub.has(t.a) || sub.has(t.b)) return false;
    }
    return true;
  })();
  const canFastRejectTopAr =
    container === null && ctx.mounted.size === 0 && nb === (ctx.children.get(null)?.length ?? 0);
  const maxTopArDist = Math.max(1.05, st.curBaseArDist * 1.05) + 1e-9;
  const maxAllowedRev = Math.max(curBaseFlow[0], headFinalFlow[0]);
  const maxAllowedBend = Math.max(curBaseFlow[1], headFinalFlow[1]);
  const outerCache = new Map<string, readonly [number, number] | null>();

  const targetBlockYKey = (
    orient: Orient,
    pCode: number,
    itRows: readonly (readonly string[])[],
  ): string => {
    const bh = lf.bh;
    const ys = new Float64Array(nb);
    if (pCode >= 0) {
      const mask = pCode >> 15;
      if (orient === 'rows') {
        let sec = 0;
        for (let start = 0; start < nb; ) {
          let end = start + 1;
          while (end < nb && (mask & (1 << (end - 1))) === 0) end++;
          let maxH = 0;
          for (let i = start; i < end; i++) {
            const h = bh[(pCode >> (i * 3)) & 7] as number;
            if (h > maxH) maxH = h;
          }
          for (let i = start; i < end; i++) {
            const bi = (pCode >> (i * 3)) & 7;
            ys[bi] = sec + Math.floor((maxH - (bh[bi] as number)) / 2);
          }
          sec += maxH + vgap;
          start = end;
        }
      } else {
        for (let start = 0; start < nb; ) {
          let end = start + 1;
          while (end < nb && (mask & (1 << (end - 1))) === 0) end++;
          let y = 0;
          for (let i = start; i < end; i++) {
            const bi = (pCode >> (i * 3)) & 7;
            ys[bi] = y;
            y += (bh[bi] as number) + vgap;
          }
          start = end;
        }
      }
    } else if (orient === 'rows') {
      let sec = 0;
      for (let rIdx = 0; rIdx < itRows.length; rIdx++) {
        const row = itRows[rIdx] as readonly string[];
        let maxH = 0;
        for (let i = 0; i < row.length; i++) {
          const bi = canonRank.get(row[i] as string) ?? 0;
          const h = bh[bi] as number;
          if (h > maxH) maxH = h;
        }
        for (let i = 0; i < row.length; i++) {
          const bi = canonRank.get(row[i] as string) ?? 0;
          ys[bi] = sec + Math.floor((maxH - (bh[bi] as number)) / 2);
        }
        sec += maxH + vgap;
      }
    } else {
      for (let cIdx = 0; cIdx < itRows.length; cIdx++) {
        const col = itRows[cIdx] as readonly string[];
        let y = 0;
        for (let i = 0; i < col.length; i++) {
          const bi = canonRank.get(col[i] as string) ?? 0;
          ys[bi] = y;
          y += (bh[bi] as number) + vgap;
        }
      }
    }
    let out = '';
    for (let i = 0; i < levelTargetBlkIdxs.length; i++) {
      out += `|${ys[levelTargetBlkIdxs[i] as number]}`;
    }
    return out;
  };

  const fastFlowSplit: FastFlowSplit | undefined = (() => {
    if (ctx.hasWrapEligible) return undefined;
    const affScopes = new Set<string | null>([
      null,
      container,
      ...(container !== null ? ctx.ancestors(container) : []),
    ]);
    const affScopeNames = new Set<string>();
    for (const s of affScopes) affScopeNames.add(s ?? '(top)');
    const tol = DEFAULT_RULE_CONFIG.blockSepTolPx;
    let fixedRev = 0;
    let fixedBend = 0;
    const affEdges: MainFlowBlockEdge[] = [];
    for (const e of ctx.mainFlow.blockEdges) {
      if (affScopes.has(e.scope)) {
        affEdges.push(e);
      } else {
        const d = classifyBlockDirection(currentBase, e.fromBlock, e.toBlock, tol);
        if (d === 'UP' || d === 'LEFT') fixedRev++;
        else if (d === 'DOWN') fixedBend++;
      }
    }
    const affWedging: PreparedWedgingScope[] = [];
    for (const sc of ctx.wedgingScopes) {
      if (affScopeNames.has(sc.scopeName)) {
        affWedging.push(sc);
      } else {
        fixedRev += countPreparedScopeWedging(currentBase, sc, tol, false);
      }
    }
    return { fixedRev, fixedBend, affEdges, affWedging };
  })();

  const evaluateOne = (
    orient: Orient,
    itFRev: number,
    itFBend: number,
    spanW: number,
    spanH: number,
    pCode: number,
    itRows: string[][],
    outSc: ScreenedCandidate[],
  ): void => {
    if (canFastRejectTopAr && orient !== 'rows_wrap') {
      const ar = Math.max(1, spanW) / Math.max(1, spanH);
      if (aspectDistance(ar, DEFAULT_RULE_CONFIG) > maxTopArDist) return;
    }
    const useOuterCache = canCacheOuterFlow && orient !== 'rows_wrap';
    const sizeKey = useOuterCache
      ? levelTargetBlkIdxs.length === 0
        ? `${spanW}x${spanH}`
        : `${spanW}x${spanH}${targetBlockYKey(orient, pCode, itRows)}`
      : '';
    if (useOuterCache && outerCache.has(sizeKey)) {
      const cached = outerCache.get(sizeKey);
      if (cached === OUTER_HARD_FAIL) return;
      if (cached === null) {
        if (canCacheOuterAll) return;
      } else if (cached !== undefined) {
        const totRev = cached[0] + itFRev;
        const totBend = cached[1] + itFBend;
        if (totRev > maxAllowedRev || (totRev === maxAllowedRev && totBend > maxAllowedBend)) {
          return;
        }
      }
    }
    const rows = pCode >= 0 ? unpackPermRows(pool.canonBlocks, nb, pCode) : itRows;
    const L = ctx.buildArrangement(container, currentBase, rows, orient, hgap, vgap, lf.ox, lf.oy);
    if (!ctx.fastCheckScopes(container, L)) {
      if (useOuterCache) outerCache.set(sizeKey, OUTER_HARD_FAIL);
      return;
    }
    const [gOk, fRev, fBend, alTw, ar, outerFlow] = preScreenFullGeometry(
      ctx,
      L,
      st,
      container,
      orient !== 'rows_wrap' ? fastFlowSplit : undefined,
      useOuterCache,
    );
    if (
      useOuterCache &&
      (!outerCache.has(sizeKey) || (outerCache.get(sizeKey) === null && outerFlow !== null))
    ) {
      outerCache.set(sizeKey, outerFlow);
    }
    if (!gOk) return;
    const lh = layoutHash(L, ctx.sortedGroupIds, ctx.sortedNodeIds);
    if (seenHashes.has(lh)) return;
    seenHashes.add(lh);
    seqId++;
    const cid = `${cname}:${orient}:${String(seqId).padStart(5, '0')}`;
    const est = estimate(L, ctx.estStruct);
    estUsed++;
    const ePar =
      est.estCross <= curEstCross && est.estBends <= curEstBends && est.estLen <= curEstLen + 1e-6;
    const eMrg = est.estY1 < curEstY1 - DEFAULT_RULE_CONFIG.margin - 1e-12;
    const sc: ScreenedCandidate = {
      cid,
      container,
      orient,
      rows,
      desc: '',
      layout: L,
      lhash: lh,
      estY1: est.estY1,
      estCross: est.estCross,
      estBends: est.estBends,
      estLen: est.estLen,
      estParetoOk: ePar,
      estBeatsMargin: eMrg,
      flowReversals: fRev,
      flowBends: fBend,
      alignedTwins: alTw,
      aspect: ar,
    };
    screened.push(sc);
    outSc.push(sc);
  };

  const buildAndEstimate = (
    items: readonly LocalPoolItem[],
    maxEvals: number,
  ): ScreenedCandidate[] => {
    if (maxEvals <= 0 || items.length === 0) return [];
    const outSc: ScreenedCandidate[] = [];
    for (const it of items) {
      if (outSc.length >= maxEvals) break;
      evaluateOne(it.orient, it.fRev, it.fBend, it.spanW, it.spanH, it.pCode, it.rows, outSc);
    }
    return outSc;
  };

  const buildAndEstimatePacked = (p: PackedPool, maxEvals: number): void => {
    const n = p.count;
    if (maxEvals <= 0 || n === 0) return;
    const { fRev, fBend, alTw, manhR, arDistR, ordOrient, rankKey, pCode, spanW, spanH } = p;
    const lt = (a: number, b: number): boolean => {
      let d = (fRev[a] as number) - (fRev[b] as number);
      if (d !== 0) return d < 0;
      d = (fBend[a] as number) - (fBend[b] as number);
      if (d !== 0) return d < 0;
      d = (alTw[b] as number) - (alTw[a] as number);
      if (d !== 0) return d < 0;
      const md = (manhR[a] as number) - (manhR[b] as number);
      if (md !== 0) return md < 0;
      const ad = (arDistR[a] as number) - (arDistR[b] as number);
      if (ad !== 0) return ad < 0;
      d = (ordOrient[a] as number) - (ordOrient[b] as number);
      if (d !== 0) return d < 0;
      return (rankKey[a] as number) < (rankKey[b] as number);
    };
    const heap = new Int32Array(n);
    for (let i = 0; i < n; i++) heap[i] = i;
    const siftDown = (start: number, end: number) => {
      let root = start;
      const val = heap[root] as number;
      for (;;) {
        let ch = (root << 1) + 1;
        if (ch >= end) break;
        if (ch + 1 < end && lt(heap[ch + 1] as number, heap[ch] as number)) ch++;
        const cv = heap[ch] as number;
        if (!lt(cv, val)) break;
        heap[root] = cv;
        root = ch;
      }
      heap[root] = val;
    };
    for (let i = (n >> 1) - 1; i >= 0; i--) siftDown(i, n);

    const outSc: ScreenedCandidate[] = [];
    let heapLen = n;
    while (heapLen > 0 && outSc.length < maxEvals) {
      const idx = heap[0] as number;
      heapLen--;
      if (heapLen > 0) {
        heap[0] = heap[heapLen] as number;
        siftDown(0, heapLen);
      }
      evaluateOne(
        ordOrient[idx] === 0 ? 'rows' : 'cols',
        fRev[idx] as number,
        fBend[idx] as number,
        spanW[idx] as number,
        spanH[idx] as number,
        pCode[idx] as number,
        EMPTY_ROWS,
        outSc,
      );
    }
  };

  if (estCap > 0) {
    if (pool.packed) {
      buildAndEstimatePacked(pool.packed, estCap);
    } else if (nb <= 5) {
      buildAndEstimate(pool.localValid, estCap);
    } else {
      const lsBudget = Math.round(estCap * cfg.localSearchFrac);
      const seedBudget = Math.max(1, estCap - lsBudget);
      const rowsItems = pool.localValid.filter(
        (x) => x.orient === 'rows' || x.orient === 'rows_wrap',
      );
      const colsItems = pool.localValid.filter((x) => x.orient === 'cols');
      const halfR = Math.floor(seedBudget / 2);
      const halfC = seedBudget - halfR;
      const selSeeds = [...rowsItems.slice(0, halfR), ...colsItems.slice(0, halfC)];
      if (selSeeds.length < seedBudget) {
        const rem = seedBudget - selSeeds.length;
        const extra = [
          ...rowsItems.slice(halfR, halfR + rem),
          ...colsItems.slice(halfC, halfC + rem),
        ];
        selSeeds.push(...extra.slice(0, rem));
      }
      const seedEvals = buildAndEstimate(selSeeds, seedBudget);

      const remLs = estCap - estUsed;
      if (remLs > 0 && seedEvals.length > 0) {
        const byOrient: Array<readonly [Orient, ScreenedCandidate]> = [];
        for (const orient of ['rows', 'cols', 'rows_wrap'] as const) {
          const oSc = seedEvals.filter((s) => s.orient === orient).sort(cmpLsKey);
          const first = oSc[0];
          if (first) byOrient.push([orient, first]);
        }
        const nOrients = Math.max(1, byOrient.length);
        const perOBudget = Math.max(1, Math.floor(remLs / nOrients));
        for (const [orient, startSc] of byOrient) {
          let curBest = startSc;
          let usedO = 0;
          const stepK = Math.max(4, Math.floor(perOBudget / 3));
          for (let step = 0; step < 3; step++) {
            const leftO = Math.min(perOBudget - usedO, estCap - estUsed);
            if (leftO <= 0) break;
            const nbArrs = neighborsOf(curBest.rows, canonRank, nb <= 8 ? 120 : 80);
            const candNbs: LocalPoolItem[] = [];
            for (const narr of nbArrs) {
              if (lf.evalLocal(orient, narr)) {
                candNbs.push(
                  makePoolItem(
                    lf,
                    orient,
                    narr,
                    narr.map((r) => r.map((b) => canonRank.get(b) ?? 0)),
                  ),
                );
              }
            }
            candNbs.sort((a, b) => cmpLocalPoolItem(a, b, false));
            const nbEvals = buildAndEstimate(candNbs, Math.min(stepK, leftO));
            usedO += nbEvals.length;
            let improved: ScreenedCandidate | undefined;
            for (const sc of nbEvals) {
              if (cmpLsKey(sc, curBest) < 0) {
                if (!improved || cmpLsKey(sc, improved) < 0) improved = sc;
              }
            }
            if (!improved) break;
            curBest = improved;
          }
        }
      }
    }
  }

  if (screened.length === 0) return makeResult([], estUsed);

  const rankGroup = (groupSc: readonly ScreenedCandidate[]): ScreenedCandidate[] => {
    if (groupSc.length === 0) return [];
    const byCid = new Map(groupSc.map((s) => [s.cid, s]));
    const slItems: RankShortlistItem[] = groupSc.map((s) => ({
      key: s.cid,
      estY1: s.estY1,
      twins: s.alignedTwins,
      estLen: s.estLen,
    }));
    const baseOrder = rankShortlist(slItems, curEstY1, DEFAULT_RULE_CONFIG.margin);
    const bestE = Math.min(...groupSc.map((s) => s.estY1));
    const band = baseOrder
      .map((cid) => byCid.get(cid))
      .filter(
        (s): s is ScreenedCandidate =>
          s !== undefined && s.estY1 <= bestE + DEFAULT_RULE_CONFIG.margin + 1e-9,
      )
      .sort(
        (a, b) =>
          a.flowReversals - b.flowReversals ||
          a.flowBends - b.flowBends ||
          b.alignedTwins - a.alignedTwins ||
          roundTo(a.estLen, 4) - roundTo(b.estLen, 4) ||
          roundTo(a.estY1, 6) - roundTo(b.estY1, 6),
      );
    const bandIds = new Set(band.map((s) => s.cid));
    const ordered: ScreenedCandidate[] = [];
    const seen = new Set<string>();
    const pushUnique = (cid: string | undefined) => {
      if (cid === undefined || seen.has(cid)) return;
      const sc = byCid.get(cid);
      if (sc) {
        seen.add(cid);
        ordered.push(sc);
      }
    };
    pushUnique(band[0]?.cid);
    pushUnique(baseOrder[0]);
    for (const s of band) pushUnique(s.cid);
    for (const cid of baseOrder) {
      if (!bandIds.has(cid)) pushUnique(cid);
    }
    return ordered;
  };

  const parGood = screened.filter((s) => s.estParetoOk && s.estY1 < curEstY1 - 1e-6);
  const otherSc = screened.filter((s) => !(s.estParetoOk && s.estY1 < curEstY1 - 1e-6));
  const shortlist: ScreenedCandidate[] = [];
  for (const sc of [...rankGroup(parGood), ...rankGroup(otherSc)]) {
    if (!ctx.fullCheckPreFinish(sc.layout)) continue;
    shortlist.push(sc);
    if (shortlist.length >= shortlistLimit) break;
  }
  return makeResult(shortlist, estUsed);
}

function allocateEstCaps(
  ctx: BudgetedDiagramContext,
  containers: readonly (string | null)[],
  pools: ReadonlyMap<string | null, ContainerPool>,
  totalEstCap: number,
): Map<string | null, number> {
  const alloc = new Map<string | null, number>(containers.map((c) => [c, 0]));
  if (containers.length === 0 || totalEstCap <= 0) return alloc;

  const demand = new Map<string | null, number>();
  const weight = new Map<string | null, number>();
  for (const c of containers) {
    const pl = pools.get(c);
    const lv = pl?.localValidCount ?? 0;
    if (!pl || lv === 0) {
      demand.set(c, 0);
      weight.set(c, 0);
    } else {
      const dem = pl.nb <= 5 ? lv : Math.min(500, Math.max(lv, 120));
      demand.set(c, dem);
      const touch = Math.max(1, ctx.containerLinkTouch.get(c) ?? 1);
      weight.set(c, touch * Math.sqrt(Math.min(dem, 200)));
    }
  }

  let unfilled = containers.filter((c) => (demand.get(c) ?? 0) > 0);
  if (unfilled.length === 0) return alloc;

  let rem = totalEstCap;
  while (rem > 0 && unfilled.length > 0) {
    let totW = 0;
    for (const c of unfilled) totW += weight.get(c) ?? 0;
    if (totW <= 0) break;
    let progressed = false;
    const stillUnfilled: Array<string | null> = [];
    for (const c of unfilled) {
      const share = Math.max(1, Math.floor(rem * ((weight.get(c) ?? 0) / totW)));
      const room = (demand.get(c) ?? 0) - (alloc.get(c) ?? 0);
      const take = Math.min(room, share, rem);
      if (take > 0) {
        alloc.set(c, (alloc.get(c) ?? 0) + take);
        rem -= take;
        progressed = true;
      }
      if ((alloc.get(c) ?? 0) < (demand.get(c) ?? 0)) stillUnfilled.push(c);
    }
    if (!progressed) {
      const byDescW = [...stillUnfilled].sort(
        (a, b) => roundTo(weight.get(b) ?? 0, 4) - roundTo(weight.get(a) ?? 0, 4),
      );
      for (const c of byDescW) {
        if (rem <= 0) break;
        alloc.set(c, (alloc.get(c) ?? 0) + 1);
        rem--;
      }
      break;
    }
    unfilled = stillUnfilled;
  }
  return alloc;
}

interface RoutedEntry {
  layout: Layout;
  measure: RailMeasure;
  baseLayout?: Layout;
}

function asCandidateInput(cid: string, ro: RoutedEntry, desc?: string): CandidateInput {
  return {
    id: cid,
    layout: ro.layout,
    crossings: ro.measure.crossings,
    railBends: ro.measure.railBends,
    railLen: ro.measure.railLen,
    railLeft: ro.measure.railLeft,
    ...(desc !== undefined ? { desc } : {}),
  };
}

function measureFlowViolationsFast(
  layout: Layout,
  container: string | null,
  split: FastFlowSplit,
  earlyMaxRev: number,
): readonly [number, number, number, number] {
  const tol = DEFAULT_RULE_CONFIG.blockSepTolPx;
  let totRev = split.fixedRev;
  let totBend = split.fixedBend;
  let outRev = split.fixedRev;
  let outBend = split.fixedBend;
  const edges = split.affEdges;
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i] as MainFlowBlockEdge;
    const d = classifyBlockDirection(layout, e.fromBlock, e.toBlock, tol);
    const isOuter = e.scope !== container;
    if (d === 'UP' || d === 'LEFT') {
      totRev++;
      if (isOuter) outRev++;
      if (earlyMaxRev >= 0 && totRev > earlyMaxRev) return [totRev, totBend, outRev, outBend];
    } else if (d === 'DOWN') {
      totBend++;
      if (isOuter) outBend++;
    }
  }
  const contScopeName = container ?? '(top)';
  const wedging = split.affWedging;
  for (let i = 0; i < wedging.length; i++) {
    const sc = wedging[i] as PreparedWedgingScope;
    const w = countPreparedScopeWedging(layout, sc, tol, false);
    if (w > 0) {
      totRev += w;
      if (sc.scopeName !== contScopeName) outRev += w;
      if (earlyMaxRev >= 0 && totRev > earlyMaxRev) return [totRev, totBend, outRev, outBend];
    }
  }
  return [totRev, totBend, outRev, outBend];
}

function measureFlowViolationsSplit(
  ctx: BudgetedDiagramContext,
  layout: Layout,
  container: string | null,
): readonly [number, number, number, number] {
  const edges = ctx.mainFlow.blockEdges;
  const tol = DEFAULT_RULE_CONFIG.blockSepTolPx;
  const revScopes = ctx.hasWrapEligible ? reversedScopesOfLayout(layout, edges, tol) : undefined;
  let totRev = 0;
  let totBend = 0;
  let outRev = 0;
  let outBend = 0;
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i] as MainFlowBlockEdge;
    const d = classifyBlockDirection(layout, e.fromBlock, e.toBlock, tol);
    const isOuter = e.scope !== container;
    const flipH = e.scope !== null && (revScopes?.has(e.scope) ?? false);
    if (d === 'UP' || (flipH ? d === 'RIGHT' : d === 'LEFT')) {
      totRev++;
      if (isOuter) outRev++;
    } else if (d === 'DOWN' && !isActiveWrapBend(layout, e, tol)) {
      totBend++;
      if (isOuter) outBend++;
    }
  }
  const contScopeName = container ?? '(top)';
  for (let i = 0; i < ctx.wedgingScopes.length; i++) {
    const sc = ctx.wedgingScopes[i];
    if (!sc) continue;
    const w = countPreparedScopeWedging(layout, sc, tol, revScopes?.has(sc.scopeName) ?? false);
    if (w > 0) {
      totRev += w;
      if (sc.scopeName !== contScopeName) outRev += w;
    }
  }
  return [totRev, totBend, outRev, outBend];
}

function measureFlowViolations(
  ctx: BudgetedDiagramContext,
  layout: Layout,
): readonly [number, number] {
  const [totRev, totBend] = measureFlowViolationsSplit(ctx, layout, null);
  return [totRev, totBend];
}

function filterLayout(
  layout: Layout,
  excludeNodes: ReadonlySet<string>,
  excludeGroups: ReadonlySet<string>,
): Layout {
  const keep = (rec: Record<string, Rect>, ex: ReadonlySet<string>): Record<string, Rect> => {
    const out: Record<string, Rect> = {};
    for (const [id, r] of Object.entries(rec)) if (!ex.has(id)) out[id] = { ...r };
    return out;
  };
  return { nodes: keep(layout.nodes, excludeNodes), groups: keep(layout.groups, excludeGroups) };
}

function partitionIsolatedTopLevel(doc: DavDocument): {
  allIsolated: boolean;
  isoNodes: Set<string>;
  isoGroups: Set<string>;
} {
  const empty = (allIsolated: boolean) => ({
    allIsolated,
    isoNodes: new Set<string>(),
    isoGroups: new Set<string>(),
  });
  const groupParent = new Map(doc.groups.map((g) => [g.id, g.parentId]));
  const nodeParent = new Map(doc.nodes.map((n) => [n.id, n.parentId]));
  const topOwnerOf = (id: string): string => {
    let cur = id;
    let p = nodeParent.has(id) ? nodeParent.get(id) : groupParent.get(id);
    while (p !== undefined) {
      cur = p;
      p = groupParent.get(cur);
    }
    return cur;
  };

  const topGroups = doc.groups.filter((g) => g.parentId === undefined).map((g) => g.id);
  const allTops = [
    ...topGroups,
    ...doc.nodes.filter((n) => n.parentId === undefined).map((n) => n.id),
  ];
  if (allTops.length <= 1) return empty(false);

  const connectedTop = new Set<string>();
  for (const st of doc.steps) {
    for (const list of [st.animations, st.statics]) {
      for (const e of list) {
        if (e.from === e.to) continue;
        const a = topOwnerOf(e.from);
        const b = topOwnerOf(e.to);
        if (a !== b) {
          connectedTop.add(a);
          connectedTop.add(b);
        }
      }
    }
  }
  if (topGroups.length === 1 && topGroups[0] !== undefined) connectedTop.add(topGroups[0]);
  if (connectedTop.size === 0) return empty(true);

  const isoTops = new Set(allTops.filter((t) => !connectedTop.has(t)));
  if (isoTops.size === 0) return empty(false);
  return {
    allIsolated: false,
    isoGroups: new Set(doc.groups.filter((g) => isoTops.has(topOwnerOf(g.id))).map((g) => g.id)),
    isoNodes: new Set(doc.nodes.filter((n) => isoTops.has(topOwnerOf(n.id))).map((n) => n.id)),
  };
}

/**
 * Runs the Phase 3A/3B time-budgeted container rearrangement selector over a diagram's pre-finish
 * base layout. Preserves exact 0.0-unit drift on connected blocks when isolated top-level blocks
 * are present, skips real routing completely (`0` routes) when no container predicts improvement
 * `>= minPredGain`, and pins the winning routed layout back into the scene cache before returning.
 */
export function selectBudgetedLayout(
  doc: DavDocument,
  placed: Layout,
  straightened: Layout,
  headFinal: Layout,
  finishFn: (candDoc: DavDocument, base: Layout) => Layout,
  railEvaluator: RailEvaluator,
  cfg: BudgetConfig = DEFAULT_BUDGET_CONFIG,
  onlyContainers?: ReadonlySet<string>,
): Layout {
  if (doc.groups.length <= 1) return headFinal;
  const { allIsolated, isoNodes, isoGroups } = partitionIsolatedTopLevel(doc);
  if (allIsolated) return headFinal;

  const runCore = (d: DavDocument, p: Layout, s: Layout, h: Layout): Layout =>
    selectBudgetedLayoutCore(
      d,
      p,
      s,
      h,
      (base) => finishFn(d, base),
      railEvaluator,
      cfg,
      onlyContainers,
    );
  if (isoNodes.size === 0 && isoGroups.size === 0)
    return runCore(doc, placed, straightened, headFinal);

  const gone = new Set<string>([...isoNodes, ...isoGroups]);
  const connDoc: DavDocument = {
    title: doc.title,
    groups: doc.groups.filter((g) => !isoGroups.has(g.id)),
    nodes: doc.nodes.filter((n) => !isoNodes.has(n.id)),
    steps: doc.steps.map((s) => ({
      ...s,
      focus: s.focus.filter((id) => !gone.has(id)),
      states: s.states.filter((st) => !gone.has(st.target)),
      animations: s.animations.filter((a) => !gone.has(a.from) && !gone.has(a.to)),
      statics: s.statics.filter((st) => !gone.has(st.from) && !gone.has(st.to)),
    })),
  };
  const connHeadFinal = filterLayout(headFinal, isoNodes, isoGroups);
  const connWinner = runCore(
    connDoc,
    filterLayout(placed, isoNodes, isoGroups),
    filterLayout(straightened, isoNodes, isoGroups),
    connHeadFinal,
  );
  if (connWinner === connHeadFinal) return headFinal;

  const merged = cloneLayout(connWinner);
  const headConnMaxB = maxBottomOf(connHeadFinal);
  const winConnMaxB = maxBottomOf(connWinner);
  let minIsoY = Number.POSITIVE_INFINITY;
  for (const [ids, rec] of [
    [isoNodes, headFinal.nodes],
    [isoGroups, headFinal.groups],
  ] as const) {
    for (const id of ids) {
      const r = rec[id];
      if (r && r.y < minIsoY) minIsoY = r.y;
    }
  }
  const growShift =
    Number.isFinite(winConnMaxB) && Number.isFinite(headConnMaxB) ? winConnMaxB - headConnMaxB : 0;
  const clearShift =
    Number.isFinite(winConnMaxB) && Number.isFinite(minIsoY)
      ? winConnMaxB + ISOLATED_CLEAR_Y - minIsoY
      : 0;
  const shiftY = Math.max(0, growShift, clearShift);
  for (const [ids, src, dst] of [
    [isoNodes, headFinal.nodes, merged.nodes],
    [isoGroups, headFinal.groups, merged.groups],
  ] as const) {
    for (const id of ids) {
      const r = src[id];
      if (r) dst[id] = { ...r, y: r.y + shiftY };
    }
  }
  return merged;
}

function selectBudgetedLayoutCore(
  doc: DavDocument,
  placed: Layout,
  straightened: Layout,
  headFinal: Layout,
  finishFn: (base: Layout) => Layout,
  railEvaluator: RailEvaluator,
  cfg: BudgetConfig,
  onlyContainers?: ReadonlySet<string>,
): Layout {
  if (doc.groups.length <= 1) return headFinal;

  const ctx = new BudgetedDiagramContext(doc, placed, straightened);
  const likePolicy = hasLikeGroups(doc) ? likeReshapePolicy(doc) : null;
  let containers = likePolicy
    ? ctx.eligibleContainers().filter((c) => c === null || !likePolicy.nonRepLocked.has(c))
    : ctx.eligibleContainers();
  if (onlyContainers) {
    containers = containers.filter((c) => c !== null && onlyContainers.has(c));
  }
  if (containers.length === 0) return headFinal;

  const structCosts = predictStructuralCosts(ctx.estStruct);
  const { nEstCap, bWhole } = computeStructuralBudget(structCosts, cfg);
  if (bWhole <= 0 || nEstCap <= 0) return headFinal;

  const headFinalFlowV = measureFlowViolations(ctx, headFinal);
  const headBaseTwins = ctx.twins.filter((t) =>
    isTwinAligned(ctx.headBase, t.a, t.b, DEFAULT_RULE_CONFIG.twinAlignTolPx),
  );

  let currentBase = cloneLayout(ctx.headBase);
  let currentBaseHash = layoutHash(currentBase, ctx.sortedGroupIds, ctx.sortedNodeIds);
  let curEst = estimate(currentBase, ctx.estStruct);
  let totalEstCandidates = 1;
  const estRemaining = Math.max(0, nEstCap - 1);

  let curBaseFlowV = measureFlowViolations(ctx, currentBase);
  let curBaseArDist = aspectDistance(layoutAspect(currentBase), DEFAULT_RULE_CONFIG);

  const curState = (c?: string | null): ScreenState => {
    const likeCls = c != null ? likePolicy?.repContainerToClass.get(c) : undefined;
    return {
      currentBase,
      curEst,
      curBaseFlow: curBaseFlowV,
      headFinalFlow: headFinalFlowV,
      curBaseArDist,
      headBaseTwins,
      ...(likeCls ? { likeRepClassMembers: new Set(likeCls.members) } : {}),
    };
  };
  const poolOf = (c: string | null) => prepareContainerPool(ctx, c, curState(c));
  const screenOf = (pl: ContainerPool, cap: number): ContainerScreenResult => {
    const scr = screenContainerBudgeted(ctx, pl, curState(pl.container), cap, cfg);
    totalEstCandidates += scr.estEvaluated;
    const likeCls =
      pl.container !== null ? likePolicy?.repContainerToClass.get(pl.container) : undefined;
    if (!likeCls || pl.container === null || scr.shortlist.length === 0) return scr;

    // Re-score top shortlist candidates after synchronously mirroring the entire `like` class so
    // `predGain` reflects the combined gain across all class members and invalid mirrors are pruned.
    const topK = Math.min(16, scr.shortlist.length);
    const rescored: ScreenedCandidate[] = [];
    for (let i = 0; i < topK; i++) {
      const s = scr.shortlist[i] as ScreenedCandidate;
      const mirrored = mirrorLikeClass(doc, s.layout, pl.container, likeCls, currentBase);
      if (!mirrored) continue;
      const est = estimate(mirrored, ctx.estStruct);
      const paretoOk =
        est.estCross <= curEst.estCross &&
        est.estBends <= curEst.estBends + DEFAULT_RULE_CONFIG.maxBendsIncrease &&
        est.estLen <= curEst.estLen * DEFAULT_RULE_CONFIG.maxRailLenRatio + 1e-9;
      rescored.push({
        ...s,
        layout: mirrored,
        lhash: layoutHash(mirrored, ctx.sortedGroupIds, ctx.sortedNodeIds),
        estY1: est.estY1,
        estCross: est.estCross,
        estBends: est.estBends,
        estLen: est.estLen,
        estParetoOk: paretoOk,
      });
    }
    rescored.sort((a, b) => a.estY1 - b.estY1 || a.estLen - b.estLen);
    const bestEstY1 =
      rescored.length > 0 ? Math.min(...rescored.map((s) => s.estY1)) : scr.currentEstY1;
    const parSl = rescored.filter((s) => s.estParetoOk);
    const bestParY1 = parSl.length > 0 ? Math.min(...parSl.map((s) => s.estY1)) : scr.currentEstY1;
    const predGain = Math.max(0, scr.currentEstY1 - bestEstY1);
    const predParetoGain = Math.max(0, scr.currentEstY1 - bestParY1);
    return {
      ...scr,
      shortlist: rescored,
      predGain,
      predParetoGain,
      hasParetoMarginCand: predParetoGain >= DEFAULT_RULE_CONFIG.margin - 1e-9,
    };
  };

  const screenBatch = (
    list: readonly (string | null)[],
    budgetCap: number,
  ): Map<string | null, ContainerScreenResult> => {
    const batchPools = new Map(list.map((c) => [c, poolOf(c)]));
    const alloc = allocateEstCaps(ctx, list, batchPools, budgetCap);
    const screens = new Map<string | null, ContainerScreenResult>();
    for (const c of list) {
      const pl = batchPools.get(c);
      if (pl) screens.set(c, screenOf(pl, alloc.get(c) ?? 0));
    }
    return screens;
  };

  let maxDepth = 0;
  for (const c of containers) maxDepth = Math.max(maxDepth, ctx.depth(c));
  const pass1EstCap = bWhole >= 2 && maxDepth >= 1 ? Math.round(estRemaining * 0.8) : estRemaining;
  const initScreens = screenBatch(containers, pass1EstCap);

  const isActive =
    (screens: ReadonlyMap<string | null, ContainerScreenResult>) => (c: string | null) => {
      const scr = screens.get(c);
      return (
        scr !== undefined && scr.shortlist.length > 0 && scr.predGain >= cfg.minPredGain - 1e-9
      );
    };
  const active = containers.filter(isActive(initScreens));

  // Zero-routing skip: when no container predicts >= minPredGain, return HEAD without routing!
  if (active.length === 0) return headFinal;

  // Lazy HEAD route + state (only invoked when at least one candidate will actually be routed)
  let headRoutedEntry: RoutedEntry | undefined;
  let headAlignedTwins: TwinPair[] = [];
  let headFinalEval: CandidateEval | undefined;
  let currentRo: RoutedEntry | undefined;
  let currentSrCand: CandidateInput | undefined;
  let currentEval: CandidateEval | undefined;
  const routedCache = new Map<string, RoutedEntry>();
  const acceptedLeafGroups = new Set<string>();
  let routingsUsed = 0;
  const logRecorder = getSelectionLogRecorder();

  const evalCand = (c: CandidateInput, headEval?: CandidateEval): CandidateEval =>
    evaluateCandidate(doc, c.id, c.layout, c.crossings, c.railBends, c.railLen, {
      railLeft: c.railLeft ?? 0,
      twins: ctx.twins,
      headAlignedTwins,
      mainFlowBlockEdges: ctx.mainFlow.blockEdges,
      ...(headEval ? { headEval } : {}),
      ...(c.desc !== undefined ? { desc: c.desc } : {}),
      cfg: DEFAULT_RULE_CONFIG,
    });

  const ensureHeadRouted = (): void => {
    if (headRoutedEntry) return;
    headRoutedEntry = { layout: headFinal, measure: railEvaluator(doc, headFinal) };
    routedCache.set(currentBaseHash, headRoutedEntry);
    const hCand = asCandidateInput('head-engine', headRoutedEntry, 'HEAD');
    headAlignedTwins = ctx.twins.filter((t) =>
      isTwinAligned(headFinal, t.a, t.b, DEFAULT_RULE_CONFIG.twinAlignTolPx),
    );
    headFinalEval = evalCand(asCandidateInput('head-engine', headRoutedEntry));
    currentRo = headRoutedEntry;
    currentSrCand = hCand;
    currentEval = headFinalEval;
  };

  const emitLog = (
    pass: string,
    cont: string | null,
    scr: ContainerScreenResult,
    extra: Partial<ContainerSelectionLog> &
      Pick<
        ContainerSelectionLog,
        'routedNow' | 'testedCandidates' | 'accepted' | 'reason' | 'selectedCid'
      >,
  ) =>
    logRecorder?.({
      pass,
      container: cont ?? '(top)',
      depth: scr.depth,
      nBlocks: scr.nBlocks,
      rawGenerated: scr.rawGenerated,
      localValid: scr.localValidCount,
      estEvaluated: scr.estEvaluated,
      predGain: roundTo(scr.predGain, 4),
      predParetoGain: roundTo(scr.predParetoGain, 4),
      ...extra,
    });
  const emitSkip = (
    pass: string,
    cont: string | null,
    scr: ContainerScreenResult,
    reason: string,
    selectedCid: string,
  ) =>
    emitLog(pass, cont, scr, {
      routedNow: 0,
      testedCandidates: 0,
      accepted: false,
      reason,
      selectedCid,
    });

  const evaluateContainerBatch = (
    passName: string,
    cont: string | null,
    scr: ContainerScreenResult,
    kSlots: number,
  ): boolean => {
    const isLeafCont =
      cont !== null && !(ctx.children.get(cont) ?? []).some((c) => ctx.kind.get(c) === 'g');
    const skipGroups = new Set<string>(acceptedLeafGroups);
    if (likePolicy) for (const gid of likePolicy.allLocked) skipGroups.add(gid);
    if (isLeafCont && cont !== null) skipGroups.add(cont);
    const cacheKeyOf = (lhash: string): string =>
      skipGroups.size === 0 ? lhash : `${lhash}|${[...skipGroups].sort().join(',')}`;

    const toTest: ScreenedCandidate[] = [];
    const jobs: ScreenedCandidate[] = [];
    for (const s of scr.shortlist) {
      if (s.estY1 > scr.currentEstY1 - cfg.minPredGain + 1e-9) continue;
      if (toTest.length >= kSlots) break;
      toTest.push(s);
      if (!routedCache.has(cacheKeyOf(s.lhash))) jobs.push(s);
    }

    if (toTest.length === 0) {
      emitSkip(passName, cont, scr, 'skip_below_min_pred_gain', currentSrCand?.id ?? 'head-engine');
      return false;
    }

    ensureHeadRouted();
    if (!currentSrCand || !currentEval || !headFinalEval) return false;

    for (const s of jobs) {
      const ck = cacheKeyOf(s.lhash);
      if (routedCache.has(ck)) continue;
      let alignedBase = alignZeroIntraLeafSlots(
        doc,
        cloneLayout(s.layout),
        skipGroups,
        ctx.getUndirectedAdj(),
      );
      if (cont !== null) {
        const likeCls = likePolicy?.repContainerToClass.get(cont);
        if (likeCls) {
          const mirroredLike = mirrorLikeClass(doc, alignedBase, cont, likeCls, currentBase);
          if (!mirroredLike) continue;
          alignedBase = mirroredLike;
        } else {
          for (const t of ctx.twins) {
            if (t.a !== cont && t.b !== cont) continue;
            const mirrored = mirrorTwinContainer(
              doc,
              alignedBase,
              cont,
              t.a === cont ? t.b : t.a,
              false,
            );
            if (mirrored) alignedBase = mirrored;
          }
        }
      }
      const fin = finishFn(alignedBase);
      routedCache.set(ck, {
        layout: fin,
        measure: railEvaluator(doc, fin),
        baseLayout: alignedBase,
      });
      routingsUsed++;
    }

    const srCands: CandidateInput[] = [currentSrCand];
    const byCidCand = new Map<string, ScreenedCandidate>();
    for (const s of toTest) {
      const r = routedCache.get(cacheKeyOf(s.lhash));
      if (!r) continue;
      if (!s.desc) s.desc = ctx.describe(s.rows, s.orient);
      srCands.push(asCandidateInput(s.cid, r, s.desc));
      byCidCand.set(s.cid, s);
    }

    const sel = selectCandidate(doc, srCands, currentSrCand, {
      twins: ctx.twins,
      mainFlow: ctx.mainFlow,
      cfg: DEFAULT_RULE_CONFIG,
    });

    let accepted = false;
    let deltaStep: number | undefined;
    let deltaVsHead: number | undefined;
    let winDesc: string | undefined;

    if (sel.changedFromHead) {
      const winSc = byCidCand.get(sel.selectedId);
      const winRo = winSc ? routedCache.get(cacheKeyOf(winSc.lhash)) : undefined;
      if (winSc && winRo) {
        const winCand = asCandidateInput(winSc.cid, winRo, winSc.desc);
        const winEvalVsHead = evalCand(
          {
            ...winCand,
            crossings: sel.selected.crossings,
            railBends: sel.selected.railBends,
            railLen: sel.selected.railLen,
            railLeft: sel.selected.railLeft,
          },
          headFinalEval,
        );
        if (
          winEvalVsHead.paretoOk &&
          winEvalVsHead.y1 < headFinalEval.y1 - DEFAULT_RULE_CONFIG.margin - 1e-12
        ) {
          deltaStep = roundTo(winEvalVsHead.y1 - currentEval.y1, 4);
          deltaVsHead = roundTo(winEvalVsHead.y1 - headFinalEval.y1, 4);
          winDesc = winSc.desc;
          if (isLeafCont && cont !== null) acceptedLeafGroups.add(cont);
          currentBase = cloneLayout(winRo.baseLayout ?? winSc.layout);
          currentBaseHash = layoutHash(currentBase, ctx.sortedGroupIds, ctx.sortedNodeIds);
          currentRo = winRo;
          currentSrCand = winCand;
          currentEval = winEvalVsHead;
          accepted = true;
        }
      }
    }

    emitLog(passName, cont, scr, {
      routedNow: jobs.length,
      testedCandidates: toTest.length,
      accepted,
      reason: accepted ? sel.reason : `keep_current(${sel.reason})`,
      selectedCid: accepted ? sel.selectedId : currentSrCand.id,
      decidedBy: sel.decidedBy,
      remainingInMargin: sel.remainingInMargin,
      ...(winDesc !== undefined ? { winnerDesc: winDesc } : {}),
      ...(deltaStep !== undefined ? { deltaY1Step: deltaStep } : {}),
      ...(deltaVsHead !== undefined ? { deltaY1VsHead: deltaVsHead } : {}),
    });
    return accepted;
  };

  const makeCmpContPriorityDesc =
    (screens: ReadonlyMap<string | null, ContainerScreenResult>) =>
    (a: string | null, b: string | null): number => {
      const sa = screens.get(a);
      const sb = screens.get(b);
      if (!sa || !sb) return 0;
      const ta = sa.shortlist[0];
      const tb = sb.shortlist[0];
      const pa = sa.predParetoGain >= cfg.minPredGain - 1e-9 ? 1 : 0;
      const pb = sb.predParetoGain >= cfg.minPredGain - 1e-9 ? 1 : 0;
      return (
        (sb.hasParetoMarginCand ? 1 : 0) - (sa.hasParetoMarginCand ? 1 : 0) ||
        pb - pa ||
        roundTo(pb ? sb.predParetoGain : sb.predGain, 6) -
          roundTo(pa ? sa.predParetoGain : sa.predGain, 6) ||
        sa.depth - sb.depth ||
        (ta?.flowReversals ?? 0) - (tb?.flowReversals ?? 0) ||
        (ta?.flowBends ?? 0) - (tb?.flowBends ?? 0) ||
        roundTo(ta?.estLen ?? 0, 3) - roundTo(tb?.estLen ?? 0, 3)
      );
    };
  const cmpContPriorityDesc = makeCmpContPriorityDesc(initScreens);

  const dirtyContainers = new Set<string | null>();
  const containerSet = new Set(containers);

  if (bWhole === 1) {
    const bestC = [...active].sort(cmpContPriorityDesc)[0];
    const scr = bestC !== undefined ? initScreens.get(bestC) : undefined;
    if (bestC !== undefined && scr) {
      if (scr.hasParetoMarginCand) {
        evaluateContainerBatch('pass1_tight_b1', bestC, scr, 1);
      } else {
        emitSkip('pass1_tight_b1', bestC, scr, 'skip_no_pareto_margin_b1', 'head-engine');
      }
    }
  } else {
    const pass2Reserve = bWhole >= 3 && maxDepth >= 1 ? 1 : 0;
    const pass1Budget = bWhole - pass2Reserve;
    const rankedActive =
      active.length > pass1Budget
        ? [...active].sort(cmpContPriorityDesc).slice(0, pass1Budget)
        : [...active];
    const visitOrder = [...rankedActive].sort((a, b) => {
      const sa = initScreens.get(a);
      const sb = initScreens.get(b);
      if (!sa || !sb) return 0;
      return (
        sa.depth - sb.depth ||
        (sb.hasParetoMarginCand ? 1 : 0) - (sa.hasParetoMarginCand ? 1 : 0) ||
        roundTo(sb.predParetoGain || sb.predGain, 6) - roundTo(sa.predParetoGain || sa.predGain, 6)
      );
    });

    const slotsMap = new Map<string | null, number>(visitOrder.map((c) => [c, 1]));
    const extraSlots = pass1Budget - visitOrder.length;
    if (extraSlots > 0) {
      const gains = visitOrder.map((c) => {
        const sc = initScreens.get(c);
        return sc ? Math.max(sc.predParetoGain > 0 ? sc.predParetoGain : sc.predGain, 0.01) : 0.01;
      });
      const totG = gains.reduce((acc, g) => acc + g, 0);
      for (let i = 0; i < visitOrder.length; i++) {
        const c = visitOrder[i];
        if (c === undefined) continue;
        const capC = Math.min(cfg.maxRoutesCap, initScreens.get(c)?.shortlist.length ?? 0);
        slotsMap.set(
          c,
          Math.min(
            capC,
            (slotsMap.get(c) ?? 1) + Math.floor(extraSlots * ((gains[i] ?? 0.01) / totG)),
          ),
        );
      }
      let remExtra = pass1Budget - [...slotsMap.values()].reduce((acc, v) => acc + v, 0);
      for (const c of [...visitOrder].sort(cmpContPriorityDesc)) {
        if (remExtra <= 0) break;
        const capC = Math.min(cfg.maxRoutesCap, initScreens.get(c)?.shortlist.length ?? 0);
        const curSlots = slotsMap.get(c) ?? 1;
        const take = Math.min(Math.max(0, capC - curSlots), remExtra);
        if (take > 0) {
          slotsMap.set(c, curSlots + take);
          remExtra -= take;
        }
      }
    }

    const refreshBaseState = (): void => {
      curEst = estimate(currentBase, ctx.estStruct);
      totalEstCandidates++;
      curBaseFlowV = measureFlowViolations(ctx, currentBase);
      curBaseArDist = aspectDistance(layoutAspect(currentBase), DEFAULT_RULE_CONFIG);
    };

    const rescreenSingle = (
      cont: string | null,
      leftCount: number,
    ): ContainerScreenResult | undefined => {
      if (nEstCap - totalEstCandidates <= 1) return undefined;
      refreshBaseState();
      return screenOf(
        poolOf(cont),
        Math.max(1, Math.floor((nEstCap - totalEstCandidates) / leftCount)),
      );
    };

    const runScheduledPass = (
      passName: string,
      order: readonly (string | null)[],
      baseScreens: ReadonlyMap<string | null, ContainerScreenResult>,
      kFor: (cont: string | null, remB: number, leftCount: number) => number,
      extraLeft: () => number,
      reserve: () => number,
      requireMinGain: boolean,
      onAccept?: (cont: string | null, idx: number) => void,
    ): void => {
      let baseChanged = false;
      for (let idx = 0; idx < order.length; idx++) {
        const cont = order[idx];
        if (cont === undefined) continue;
        const remB = bWhole - routingsUsed - reserve();
        if (remB <= 0) break;
        const left = order.length - idx;
        const scr = baseChanged
          ? rescreenSingle(cont, Math.max(1, left + extraLeft()))
          : baseScreens.get(cont);
        if (!scr) {
          if (baseChanged) break;
          continue;
        }
        if (requireMinGain && scr.predGain < cfg.minPredGain - 1e-9) continue;
        if (evaluateContainerBatch(passName, cont, scr, kFor(cont, remB, left))) {
          baseChanged = true;
          onAccept?.(cont, idx);
        }
      }
    };

    runScheduledPass(
      'pass1_topdown',
      visitOrder,
      initScreens,
      (cont, remB) => Math.min(slotsMap.get(cont) ?? 1, remB, cfg.maxRoutesCap),
      () => (dirtyContainers.size > 0 ? 1 : 0),
      () => (dirtyContainers.size > 0 ? pass2Reserve : 0),
      false,
      (cont, idxV) => {
        dirtyContainers.delete(cont);
        if (cont !== null) {
          for (const anc of ctx.ancestors(cont))
            if (containerSet.has(anc)) dirtyContainers.add(anc);
          if (containerSet.has(null)) dirtyContainers.add(null);
        }
        const remainingPass1 = new Set<string | null>(visitOrder.slice(idxV + 1));
        for (const desc of containers) {
          if (
            desc !== null &&
            desc !== cont &&
            !remainingPass1.has(desc) &&
            (cont === null || ctx.ancSets.get(desc)?.has(cont))
          ) {
            dirtyContainers.add(desc);
          }
        }
      },
    );

    if (dirtyContainers.size > 0 && bWhole - routingsUsed > 0 && nEstCap - totalEstCandidates > 1) {
      const dirtyList = containers.filter((c) => dirtyContainers.has(c));
      refreshBaseState();
      const p2Screens = screenBatch(dirtyList, Math.max(0, nEstCap - totalEstCandidates));
      const p2Order = dirtyList
        .filter(isActive(p2Screens))
        .sort(makeCmpContPriorityDesc(p2Screens));
      runScheduledPass(
        'pass2_cascade',
        p2Order,
        p2Screens,
        (_, remB, left) => Math.min(cfg.maxRoutesCap, Math.max(1, Math.floor(remB / left))),
        () => 0,
        () => 0,
        true,
      );
    }
  }

  // Pin winner's route cache back before returning so caller's resolveView hits cache in ~0ms.
  if (currentRo && headFinalEval && currentEval) {
    const finalOk = checkParetoVsHead(currentEval, headFinalEval, DEFAULT_RULE_CONFIG);
    if (finalOk) {
      currentRo.measure.pin?.();
      return currentRo.layout;
    }
    headRoutedEntry?.measure.pin?.();
  }
  return headFinal;
}
