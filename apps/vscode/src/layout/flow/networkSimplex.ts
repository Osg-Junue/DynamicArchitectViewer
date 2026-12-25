/** The exact L1 alignment that sets the final coordinates. */
import { Standing } from './standing';

/** The rules as a graph: edge e asks that x[head] - x[tail] >= len, and its length costs `weight`. */
export interface Net {
  nv: number;
  m: number;
  tail: Int32Array;
  head: Int32Array;
  len: Float64Array;
  weight: Float64Array;
  /** Outgoing edges at node v: `outEdge[k]` to `outHead[k]` for `k` in `outStart[v]..outStart[v + 1]`. */
  outStart: Int32Array;
  outEdge: Int32Array;
  outHead: Int32Array;
  /** Incoming edges at node v: `inEdge[k]` from `inTail[k]` for `k` in `inStart[v]..inStart[v + 1]`. */
  inStart: Int32Array;
  inEdge: Int32Array;
  inTail: Int32Array;
}

/**
 * The arrays the work is done in, kept from one call to the next: made anew, the twenty of them took
 * about a third of the time of a call, and the search asks for two solutions of each picture it
 * finishes, thousands of times. Grown where a larger graph comes (`roomFor`); each call sets every
 * part it reads (only the positions it returns are new each time). One call at a time: nothing here
 * calls itself again. There is one for each slot a solve can be made in (`roomFor`).
 */
class Room {
  readonly outStart: Int32Array;
  readonly outEdge: Int32Array;
  readonly outHead: Int32Array;
  readonly inStart: Int32Array;
  readonly inEdge: Int32Array;
  readonly inTail: Int32Array;
  readonly fillOut: Int32Array;
  readonly fillIn: Int32Array;
  readonly indeg: Int32Array;
  readonly queue: Int32Array;
  readonly taken: Uint8Array;
  readonly members: Int32Array;
  readonly front: Int32Array;
  readonly seedMark: Int32Array;
  readonly walked: Uint8Array;
  readonly par: Int32Array;
  readonly parEdge: Int32Array;
  readonly depth: Int32Array;
  readonly child: Int32Array;
  readonly next: Int32Array;
  readonly prev: Int32Array;
  readonly cut: Float64Array;
  readonly list: Int32Array;
  readonly mark: Int32Array;
  /** For the rules that turn in a circle (`settleCircles`). */
  readonly found: Int32Array;
  readonly low: Int32Array;
  readonly open: Int32Array;
  readonly isOpen: Uint8Array;
  readonly at: Int32Array;
  readonly way: Int32Array;
  readonly part: Int32Array;
  readonly parts: Int32Array;
  readonly partStart: Int32Array;

  constructor(
    readonly nodes: number,
    readonly edges: number,
  ) {
    this.outStart = new Int32Array(nodes + 1);
    this.outEdge = new Int32Array(edges);
    this.outHead = new Int32Array(edges);
    this.inStart = new Int32Array(nodes + 1);
    this.inEdge = new Int32Array(edges);
    this.inTail = new Int32Array(edges);
    this.fillOut = new Int32Array(nodes);
    this.fillIn = new Int32Array(nodes);
    this.indeg = new Int32Array(nodes);
    this.queue = new Int32Array(nodes);
    this.taken = new Uint8Array(nodes);
    this.members = new Int32Array(nodes);
    this.front = new Int32Array(edges);
    this.seedMark = new Int32Array(nodes);
    this.walked = new Uint8Array(nodes);
    this.par = new Int32Array(nodes);
    this.parEdge = new Int32Array(nodes);
    this.depth = new Int32Array(nodes);
    this.child = new Int32Array(nodes);
    this.next = new Int32Array(nodes);
    this.prev = new Int32Array(nodes);
    this.cut = new Float64Array(edges);
    this.list = new Int32Array(nodes);
    this.mark = new Int32Array(nodes);
    this.found = new Int32Array(nodes);
    this.low = new Int32Array(nodes);
    this.open = new Int32Array(nodes);
    this.isOpen = new Uint8Array(nodes);
    this.at = new Int32Array(nodes);
    this.way = new Int32Array(nodes);
    this.part = new Int32Array(nodes);
    this.parts = new Int32Array(nodes);
    this.partStart = new Int32Array(nodes + 1);
  }
}

/**
 * How many slots a solve can be made in, each with a room to itself: what a solve ended at stays in
 * the room of its slot until the next solve of that slot, and can be kept standing meanwhile
 * (`standingKept`). A solve that names no slot is made in one more room, after them.
 */
export const SLOTS = 2;

const rooms: Room[] = [];

/** Room for a graph of nv nodes and m edges, in a slot. */
function roomFor(nv: number, m: number, slot: number): Room {
  let room = rooms[slot];
  if (!room || nv > room.nodes || m > room.edges) {
    room = new Room(
      Math.max(nv, 2 * (room ? room.nodes : 32)),
      Math.max(m, 2 * (room ? room.edges : 128)),
    );
    rooms[slot] = room;
  }
  return room;
}

/** The solutions kept standing, one a slot: their arrays are kept from one to the next, as the rooms are. */
const standing: Standing[] = [];
/**
 * What the last solve of a slot ended at, where it ended at best places, until it is taken
 * (`standingKept`): its graph, and its places with every edge of the tree tight.
 */
const endedNet: Array<Net | undefined> = [];
const endedPlaces: Float64Array[] = [];

/**
 * Minimizes sum(weight * (x[head] - x[tail])) subject to x[head] - x[tail] >= len on a connected
 * constraint graph (Gansner et al., network simplex). Returns the positions, or nothing where the
 * rules cannot hold together: they turn in a circle longer than 0, or any circle when
 * `forbidCycle` is set.
 */
export function networkSimplex(
  nv: number,
  tails: ArrayLike<number>,
  heads: ArrayLike<number>,
  lens: ArrayLike<number>,
  weights: ArrayLike<number>,
  maxIter: number,
  forbidCycle = false,
  /**
   * The slot the solve is made in (below `SLOTS`), or none: what a solve of a slot ends at can be
   * kept standing until the next solve of that slot (`standingKept`).
   */
  slot = -1,
): Float64Array | null {
  const kept = slot >= 0;
  const work = roomFor(nv, tails.length, kept ? slot : SLOTS);
  const net = netOf(nv, tails, heads, lens, weights, work);
  const x = longestPaths(net, forbidCycle, work);
  if (kept) endedNet[slot] = undefined;
  if (!x || nv <= 1 || net.m === 0) return x;
  if (!tightTree(net, x, work)) return x; // not connected: left where the longest paths put it
  const ended = new Tree(net, x, work).improve(maxIter);
  if (kept && ended) {
    endedNet[slot] = net;
    endedPlaces[slot] = x;
  }
  // all places move as one: every edge of the tree stays tight
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nv; i++) if ((x[i] as number) < min) min = x[i] as number;
  for (let i = 0; i < nv; i++) x[i] = (x[i] as number) - min;
  return x;
}

/**
 * What the last `networkSimplex` of this slot ended at, kept standing to be gone on from
 * (`Standing`): taken out of the slot's room now, once. Nothing where that solve did not end at
 * best places (the rules could not hold together, the graph was not connected, the pivots ran
 * out), or where it was taken before.
 */
export function standingKept(slot: number): Standing | undefined {
  const net = endedNet[slot];
  if (!net) return undefined;
  endedNet[slot] = undefined;
  let kept = standing[slot];
  if (!kept) {
    kept = new Standing();
    standing[slot] = kept;
  }
  kept.take(net, endedPlaces[slot] as Float64Array, rooms[slot] as Room);
  return kept;
}

function netOf(
  nv: number,
  tails: ArrayLike<number>,
  heads: ArrayLike<number>,
  lens: ArrayLike<number>,
  weights: ArrayLike<number>,
  { outStart, outEdge, outHead, inStart, inEdge, inTail, fillOut, fillIn, indeg }: Room,
): Net {
  const m = tails.length;
  // read over and over below: typed arrays are read faster. They are only read: those given are used.
  const tail = tails instanceof Int32Array ? tails : Int32Array.from(tails);
  const head = heads instanceof Int32Array ? heads : Int32Array.from(heads);
  outStart.fill(0, 0, nv + 1);
  inStart.fill(0, 0, nv + 1);
  for (let e = 0; e < m; e++) {
    const tNext = (tail[e] as number) + 1;
    const hNext = (head[e] as number) + 1;
    outStart[tNext] = (outStart[tNext] as number) + 1;
    inStart[hNext] = (inStart[hNext] as number) + 1;
  }
  for (let i = 0; i < nv; i++) {
    const oBase = outStart[i] as number;
    const iBase = inStart[i] as number;
    const od = outStart[i + 1] as number;
    const id = inStart[i + 1] as number;
    indeg[i] = id;
    fillOut[i] = oBase;
    fillIn[i] = iBase;
    outStart[i + 1] = oBase + od;
    inStart[i + 1] = iBase + id;
  }
  for (let e = 0; e < m; e++) {
    const t = tail[e] as number;
    const h = head[e] as number;
    const fo = fillOut[t] as number;
    outEdge[fo] = e;
    outHead[fo] = h;
    fillOut[t] = fo + 1;
    const fi = fillIn[h] as number;
    inEdge[fi] = e;
    inTail[fi] = t;
    fillIn[h] = fi + 1;
  }
  const len = lens instanceof Float64Array ? lens : Float64Array.from(lens);
  const weight = weights instanceof Float64Array ? weights : Float64Array.from(weights);
  return { nv, m, tail, head, len, weight, outStart, outEdge, outHead, inStart, inEdge, inTail };
}

/** A feasible start: each node as near as the rules let it. Nothing where they cannot hold together. */
function longestPaths(net: Net, forbidCycle: boolean, work: Room): Float64Array | null {
  const { indeg, queue: q } = work;
  const { nv, len, outStart, outEdge, outHead } = net;
  const x = new Float64Array(nv);
  let count = 0;
  for (let i = 0; i < nv; i++) if (indeg[i] === 0) q[count++] = i;
  const free = count;
  for (let hq = 0; hq < count; hq++) {
    const v = q[hq] as number;
    const xv = x[v] as number;
    const end = outStart[v + 1] as number;
    for (let k = outStart[v] as number; k < end; k++) {
      const e = outEdge[k] as number;
      const h = outHead[k] as number;
      const cand = xv + (len[e] as number);
      if (cand > (x[h] as number)) x[h] = cand;
      const rem = (indeg[h] as number) - 1;
      indeg[h] = rem;
      if (rem === 0) q[count++] = h;
    }
  }
  if (count < nv) {
    if (forbidCycle) return null;
    // Rules in a circle (parts of a box set at fixed places): a circle longer than 0 never settles.
    if (!settleCircles(net, x, work)) return null;
  }
  // What nothing pushes (node 0 apart) stands right before what it pushes: the tree then grows in
  // fewer steps.
  for (let i = 0; i < free; i++) {
    const v = q[i] as number;
    const from = outStart[v] as number;
    const to = outStart[v + 1] as number;
    if (v === 0 || from === to) continue;
    let least = Number.POSITIVE_INFINITY;
    for (let k = from; k < to; k++) {
      least = Math.min(
        least,
        (x[outHead[k] as number] as number) - (len[outEdge[k] as number] as number),
      );
    }
    x[v] = least;
  }
  return x;
}

/**
 * The longest paths of the nodes the plain pass did not reach (`indeg` still above 0), where rules
 * turn in a circle: those nodes are taken in strongly connected parts (Tarjan), each part after all
 * that push it. A part settles by itself: its rules are gone over until nothing moves, which takes no
 * more rounds than it has nodes, unless a circle in it is longer than 0, which never settles; false
 * then. Going over every rule of the graph in rounds, as many as its longest path has rules, gives
 * the same places: they are the least that keep every rule.
 */
function settleCircles(net: Net, x: Float64Array, work: Room): boolean {
  const { nv, len, outStart, outEdge, outHead } = net;
  const { indeg, found, low, open, isOpen, at, way, part, parts, partStart } = work;
  found.fill(0, 0, nv);
  isOpen.fill(0, 0, nv);
  let seen = 0;
  let nOpen = 0;
  let nParts = 0;
  let listed = 0;
  for (let root = 0; root < nv; root++) {
    if ((indeg[root] as number) === 0 || found[root]) continue;
    let depth = 0;
    way[depth++] = root;
    found[root] = ++seen;
    low[root] = seen;
    open[nOpen++] = root;
    isOpen[root] = 1;
    at[root] = outStart[root] as number;
    while (depth > 0) {
      const v = way[depth - 1] as number;
      const k = at[v] as number;
      if (k < (outStart[v + 1] as number)) {
        at[v] = k + 1;
        const h = outHead[k] as number;
        if (!found[h]) {
          found[h] = ++seen;
          low[h] = seen;
          open[nOpen++] = h;
          isOpen[h] = 1;
          at[h] = outStart[h] as number;
          way[depth++] = h;
        } else if (isOpen[h] && (found[h] as number) < (low[v] as number))
          low[v] = found[h] as number;
        continue;
      }
      depth--;
      if (depth > 0) {
        const above = way[depth - 1] as number;
        if ((low[v] as number) < (low[above] as number)) low[above] = low[v] as number;
      }
      if (low[v] !== found[v]) continue;
      // v closes a part: the nodes opened since
      partStart[nParts] = listed;
      for (;;) {
        const w = open[--nOpen] as number;
        isOpen[w] = 0;
        part[w] = nParts;
        parts[listed++] = w;
        if (w === v) break;
      }
      nParts++;
    }
  }
  partStart[nParts] = listed;
  // A part is closed after every part it pushes: so the last closed comes first.
  for (let p = nParts - 1; p >= 0; p--) {
    const from = partStart[p] as number;
    const to = partStart[p + 1] as number;
    const size = to - from;
    for (let round = 0; ; round++) {
      let changed = false;
      for (let i = from; i < to; i++) {
        const v = parts[i] as number;
        const xv = x[v] as number;
        const end = outStart[v + 1] as number;
        for (let k = outStart[v] as number; k < end; k++) {
          const h = outHead[k] as number;
          if (part[h] !== p) continue;
          const cand = xv + (len[outEdge[k] as number] as number);
          if (cand > (x[h] as number) + 1e-6) {
            x[h] = cand;
            changed = true;
          }
        }
      }
      if (!changed) break;
      if (round >= size) return false;
    }
    for (let i = from; i < to; i++) {
      const v = parts[i] as number;
      const xv = x[v] as number;
      const end = outStart[v + 1] as number;
      for (let k = outStart[v] as number; k < end; k++) {
        const h = outHead[k] as number;
        if (part[h] === p) continue;
        const cand = xv + (len[outEdge[k] as number] as number);
        if (cand > (x[h] as number)) x[h] = cand;
      }
    }
  }
  return true;
}

/**
 * A spanning tree of edges that are all tight (`len` long), grown from node 0 a node at a time; where
 * it stops, the tree moves by the least slack of an edge that leaves it. Notes in `work` the nodes in
 * the order they were taken (`members`), and the node and edge each was taken from (`par`,
 * `parEdge`): as each is taken in below a node of the tree, that is the one above it in the tree hung
 * from node 0. False where the graph is not connected.
 *
 * The edges that leave the tree are kept (`front`, some stale: both ends since taken in, dropped when
 * met), so a round looks at them only, and the depth-first walk starts from the nodes of the tree that
 * a tight edge leaves, in the order a walk from every node of the tree would reach them (the others add
 * nothing).
 */
function tightTree(net: Net, x: Float64Array, work: Room): boolean {
  const { nv, tail, head, len, outStart, outEdge, outHead, inStart, inEdge, inTail } = net;
  const { taken, members, par, parEdge, front, seedMark, walked, list: st, queue: seeds } = work;
  taken.fill(0, 0, nv);
  seedMark.fill(0, 0, nv);
  /** Nodes that have put their leaving edges in `front`: each does once, when first walked. */
  walked.fill(0, 0, nv);
  let nFront = 0;
  let size = 1;
  taken[0] = 1;
  members[0] = 0;
  let top = 0;
  st[top++] = 0;
  for (let round = 1; ; round++) {
    while (top > 0) {
      const v = st[--top] as number;
      const fresh = !walked[v];
      walked[v] = 1;
      const xv = x[v] as number;
      let ko = outStart[v] as number;
      const koEnd = outStart[v + 1] as number;
      let ki = inStart[v] as number;
      const kiEnd = inStart[v + 1] as number;
      while (ko < koEnd || ki < kiEnd) {
        const takeOut =
          ko < koEnd && (ki >= kiEnd || (outEdge[ko] as number) <= (inEdge[ki] as number));
        let e: number;
        let o: number;
        let s: number;
        if (takeOut) {
          e = outEdge[ko] as number;
          o = outHead[ko] as number;
          ko++;
          if (taken[o]) continue;
          s = (x[o] as number) - xv - (len[e] as number);
        } else {
          e = inEdge[ki] as number;
          o = inTail[ki] as number;
          ki++;
          if (taken[o]) continue;
          s = xv - (x[o] as number) - (len[e] as number);
        }
        if (s === 0) {
          taken[o] = 1;
          par[o] = v;
          parEdge[o] = e;
          members[size++] = o;
          st[top++] = o;
        } else if (fresh) {
          front[nFront++] = e;
        }
      }
    }
    if (size >= nv) return true;
    let best = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    let kept = 0;
    for (let i = 0; i < nFront; i++) {
      const e = front[i] as number;
      const t = tail[e] as number;
      const h = head[e] as number;
      if (taken[t] === taken[h]) continue;
      front[kept++] = e;
      const s = (x[h] as number) - (x[t] as number) - (len[e] as number);
      if (s < bestSlack || (s === bestSlack && e < best)) {
        bestSlack = s;
        best = e;
      }
    }
    nFront = kept;
    if (best < 0) return false;
    const delta = taken[tail[best] as number] ? bestSlack : -bestSlack;
    for (let i = 0; i < size; i++) {
      const v = members[i] as number;
      x[v] = (x[v] as number) + delta;
    }
    // The walk of the next round starts from each node of the tree with a tight edge leaving it.
    let nSeeds = 0;
    for (let i = 0; i < nFront; i++) {
      const e = front[i] as number;
      const t = tail[e] as number;
      const h = head[e] as number;
      if ((x[h] as number) - (x[t] as number) - (len[e] as number) !== 0) continue;
      const v = taken[t] ? t : h;
      if (seedMark[v] === round) continue;
      seedMark[v] = round;
      let j = nSeeds++;
      while (j > 0 && (seeds[j - 1] as number) > v) {
        seeds[j] = seeds[j - 1] as number;
        j--;
      }
      seeds[j] = v;
    }
    for (let i = 0; i < nSeeds; i++) st[top++] = seeds[i] as number;
  }
}

/**
 * The spanning tree, hung from node 0, and the cut value of each of its edges: what the whole costs
 * more for each unit that edge is made longer. A pivot takes an edge with a negative one out: the part of
 * the tree below it is hung from the edge that enters, and only that part moves. The cut values change
 * between the ends of the edge that enters and the first node above both (Gansner et al.), so they are
 * updated there; the choices are those of building all of it anew.
 */
class Tree {
  private readonly par: Int32Array;
  private readonly parEdge: Int32Array;
  private readonly depth: Int32Array;
  /** The first node below each one, and the ones before and after it below the same: -1 for none. */
  private readonly child: Int32Array;
  private readonly next: Int32Array;
  private readonly prev: Int32Array;
  /** By edge. */
  private readonly cut: Float64Array;
  /** The nodes listed last (`below`), from the top down. */
  private readonly list: Int32Array;

  /** The marks of `improve`. */
  private readonly mark: Int32Array;

  constructor(
    private readonly net: Net,
    private readonly x: Float64Array,
    work: Room,
  ) {
    const { nv, m } = net;
    // above each node the one `tightTree` took it from; none above node 0
    this.par = work.par;
    this.parEdge = work.parEdge;
    this.par[0] = -1;
    this.parEdge[0] = -1;
    this.depth = work.depth.fill(0, 0, nv);
    this.child = work.child.fill(-1, 0, nv);
    this.next = work.next.fill(-1, 0, nv);
    this.prev = work.prev.fill(-1, 0, nv);
    this.cut = work.cut.fill(0, 0, m);
    this.list = work.list;
    this.mark = work.mark.fill(0, 0, nv);
    this.hang(work.members);
  }

  /**
   * Hangs the whole tree from node 0, each node placed after the one above it (in the order
   * `tightTree` took them), and works the cut values out from the bottom up (in the other order).
   * The order of the nodes below one node, which a walk of the tree would give otherwise, changes
   * nothing: each node is placed from the one above it, each cut value is summed over the edges of
   * its node in their order, and the edge that enters in `improve` is the least by its slack and
   * number, in whatever order the nodes are looked at.
   */
  private hang(members: Int32Array): void {
    const { tail, weight, outStart, outEdge, outHead, inStart, inEdge, inTail, nv } = this.net;
    const { par, parEdge, cut } = this;
    for (let i = 1; i < nv; i++) {
      const o = members[i] as number;
      this.attach(o, par[o] as number, parEdge[o] as number);
      this.place(o);
    }
    for (let i = nv - 1; i > 0; i--) {
      const c = members[i] as number;
      const te = parEdge[c] as number;
      const childIsTail = tail[te] === c;
      let cv = weight[te] as number;
      let ko = outStart[c] as number;
      const koEnd = outStart[c + 1] as number;
      let ki = inStart[c] as number;
      const kiEnd = inStart[c + 1] as number;
      while (ko < koEnd || ki < kiEnd) {
        const takeOut =
          ko < koEnd && (ki >= kiEnd || (outEdge[ko] as number) <= (inEdge[ki] as number));
        let e: number;
        let o: number;
        let isOut: boolean;
        if (takeOut) {
          e = outEdge[ko] as number;
          o = outHead[ko] as number;
          ko++;
          isOut = true;
        } else {
          e = inEdge[ki] as number;
          o = inTail[ki] as number;
          ki++;
          isOut = o === c;
        }
        if (e === te) continue;
        const pointsToHead = isOut === childIsTail;
        cv += pointsToHead ? (weight[e] as number) : -(weight[e] as number);
        if (par[o] === c && parEdge[o] === e) {
          const oc = cut[e] as number;
          cv += pointsToHead ? -oc : oc;
        }
      }
      cut[te] = cv;
    }
  }

  private attach(v: number, below: number, e: number): void {
    const { child, next, prev } = this;
    const first = child[below] as number;
    this.par[v] = below;
    this.parEdge[v] = e;
    prev[v] = -1;
    next[v] = first;
    if (first >= 0) prev[first] = v;
    child[below] = v;
  }

  private detach(v: number): void {
    const { child, next, prev } = this;
    const before = prev[v] as number;
    const after = next[v] as number;
    if (before >= 0) next[before] = after;
    else child[this.par[v] as number] = after;
    if (after >= 0) prev[after] = before;
  }

  /** Stands v where the tight edge from the node above puts it. */
  private place(v: number): void {
    const { tail, len } = this.net;
    const p = this.par[v] as number;
    const e = this.parEdge[v] as number;
    const far = len[e] as number;
    this.x[v] = (this.x[p] as number) + (tail[e] === p ? far : -far);
    this.depth[v] = (this.depth[p] as number) + 1;
  }

  /** Lists `root` and all below it, from the top down; returns their number. */
  private below(root: number): number {
    const { list, child, next } = this;
    list[0] = root;
    let n = 1;
    for (let i = 0; i < n; i++)
      for (let c = child[list[i] as number] as number; c >= 0; c = next[c] as number) list[n++] = c;
    return n;
  }

  /**
   * Pivots while an edge of the tree has a negative cut value, at most `most` times. True where none
   * has one any more: the places are best ones.
   */
  improve(most: number): boolean {
    const { nv, tail, head, len, outStart, outEdge, outHead, inStart, inEdge, inTail } = this.net;
    const { x, par, parEdge, depth, cut, list, mark } = this;
    /** No edge above a node before this one has a negative cut value. */
    let from = 1;
    for (let pivot = 1; pivot <= most; pivot++) {
      let leave = from;
      while (leave < nv && (cut[parEdge[leave] as number] as number) >= -1e-9) leave++;
      if (leave >= nv) return true;
      from = leave;
      const te = parEdge[leave] as number;
      const inside = this.below(leave);
      for (let i = 0; i < inside; i++) mark[list[i] as number] = pivot;
      // The edge that enters goes from the side of the head of `te` to the side of its tail, of
      // least slack, the first of those written where several have it. The edges across the cut are
      // found from the smaller side, reading only the direction that leaves that side for the other.
      const headBelow = head[te] === leave;
      const fromInside = 2 * inside <= nv;
      let enter = -1;
      let least = Number.POSITIVE_INFINITY;
      if (fromInside) {
        if (headBelow) {
          for (let i = 0; i < inside; i++) {
            const u = list[i] as number;
            const xu = x[u] as number;
            const end = outStart[u + 1] as number;
            for (let k = outStart[u] as number; k < end; k++) {
              const h = outHead[k] as number;
              if (mark[h] === pivot) continue;
              const e = outEdge[k] as number;
              const slack = (x[h] as number) - xu - (len[e] as number);
              if (slack < least || (slack === least && e < enter)) {
                least = slack;
                enter = e;
              }
            }
          }
        } else {
          for (let i = 0; i < inside; i++) {
            const u = list[i] as number;
            const xu = x[u] as number;
            const end = inStart[u + 1] as number;
            for (let k = inStart[u] as number; k < end; k++) {
              const t = inTail[k] as number;
              if (mark[t] === pivot) continue;
              const e = inEdge[k] as number;
              const slack = xu - (x[t] as number) - (len[e] as number);
              if (slack < least || (slack === least && e < enter)) {
                least = slack;
                enter = e;
              }
            }
          }
        }
      } else if (!headBelow) {
        for (let u = 0; u < nv; u++) {
          if (mark[u] === pivot) continue;
          const xu = x[u] as number;
          const end = outStart[u + 1] as number;
          for (let k = outStart[u] as number; k < end; k++) {
            const h = outHead[k] as number;
            if (mark[h] !== pivot) continue;
            const e = outEdge[k] as number;
            const slack = (x[h] as number) - xu - (len[e] as number);
            if (slack < least || (slack === least && e < enter)) {
              least = slack;
              enter = e;
            }
          }
        }
      } else {
        for (let u = 0; u < nv; u++) {
          if (mark[u] === pivot) continue;
          const xu = x[u] as number;
          const end = inStart[u + 1] as number;
          for (let k = inStart[u] as number; k < end; k++) {
            const t = inTail[k] as number;
            if (mark[t] !== pivot) continue;
            const e = inEdge[k] as number;
            const slack = xu - (x[t] as number) - (len[e] as number);
            if (slack < least || (slack === least && e < enter)) {
              least = slack;
              enter = e;
            }
          }
        }
      }
      if (enter < 0) return false;
      const value = cut[te] as number;
      let a = tail[enter] as number;
      let b = head[enter] as number;
      const root = mark[a] === pivot ? a : b;
      const over = root === a ? b : a;
      while (a !== b) {
        const ofTail = (depth[a] as number) >= (depth[b] as number);
        const u = ofTail ? a : b;
        const e = parEdge[u] as number;
        cut[e] = (cut[e] as number) + ((tail[e] === u) === ofTail ? value : -value);
        from = Math.min(from, u);
        if (ofTail) a = par[u] as number;
        else b = par[u] as number;
      }
      cut[enter] = -value;
      cut[te] = 0;
      this.rehang(root, over, enter, leave, inside);
    }
    return false;
  }

  /** Hangs the part of the tree below `leave` from its node `root` instead, by edge `e` below `over`. */
  private rehang(root: number, over: number, e: number, leave: number, inside: number): void {
    if (root === leave) {
      const oldX = this.x[leave] as number;
      const oldD = this.depth[leave] as number;
      this.detach(leave);
      this.attach(leave, over, e);
      this.place(leave);
      if (Object.is(this.x[leave], oldX)) {
        const dd = (this.depth[leave] as number) - oldD;
        if (dd !== 0) {
          const { list, depth } = this;
          for (let i = 1; i < inside; i++) {
            const c = list[i] as number;
            depth[c] = (depth[c] as number) + dd;
          }
        }
      } else {
        const { list } = this;
        for (let i = 1; i < inside; i++) this.place(list[i] as number);
      }
      return;
    }
    let v = root;
    let above = over;
    let by = e;
    for (;;) {
      const wasAbove = this.par[v] as number;
      const wasBy = this.parEdge[v] as number;
      this.detach(v);
      this.attach(v, above, by);
      if (v === leave) break;
      above = v;
      by = wasBy;
      v = wasAbove;
    }
    const n = this.below(root);
    for (let i = 0; i < n; i++) this.place(this.list[i] as number);
  }
}
