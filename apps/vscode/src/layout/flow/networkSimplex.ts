/** The exact L1 alignment that sets the final coordinates. */

/** The rules as a graph: edge e asks that x[head] - x[tail] >= len, and its length costs `weight`. */
interface Net {
  nv: number;
  m: number;
  tail: Int32Array;
  head: Int32Array;
  len: Float64Array;
  weight: Float64Array;
  /** The edges at node v are `inc[start[v]]` up to `inc[start[v + 1]]`. */
  start: Int32Array;
  inc: Int32Array;
}

/**
 * The arrays the work is done in, kept from one call to the next: made anew, the twenty of them took
 * about a third of the time of a call, and the search asks for two solutions of each picture it
 * finishes, thousands of times. Grown where a larger graph comes (`roomFor`); each call sets every
 * part it reads (only the positions it returns are new each time). One call at a time: nothing here
 * calls itself again.
 */
class Room {
  readonly start: Int32Array;
  readonly inc: Int32Array;
  readonly fill: Int32Array;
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

  constructor(
    readonly nodes: number,
    readonly edges: number,
  ) {
    this.start = new Int32Array(nodes + 1);
    this.inc = new Int32Array(2 * edges);
    this.fill = new Int32Array(nodes);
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
  }
}

let room = new Room(64, 256);

/** Room for a graph of nv nodes and m edges. */
function roomFor(nv: number, m: number): Room {
  if (nv > room.nodes || m > room.edges)
    room = new Room(Math.max(nv, 2 * room.nodes), Math.max(m, 2 * room.edges));
  return room;
}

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
): Float64Array | null {
  const work = roomFor(nv, tails.length);
  const net = netOf(nv, tails, heads, lens, weights, work);
  const x = longestPaths(net, forbidCycle, work);
  if (!x || nv <= 1 || net.m === 0) return x;
  if (!tightTree(net, x, work)) return x; // not connected: left where the longest paths put it
  new Tree(net, x, work).improve(maxIter);
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nv; i++) if ((x[i] as number) < min) min = x[i] as number;
  for (let i = 0; i < nv; i++) x[i] = (x[i] as number) - min;
  return x;
}

function netOf(
  nv: number,
  tails: ArrayLike<number>,
  heads: ArrayLike<number>,
  lens: ArrayLike<number>,
  weights: ArrayLike<number>,
  { start, inc, fill }: Room,
): Net {
  const m = tails.length;
  // read over and over below: typed arrays are read faster. They are only read: those given are used.
  const tail = tails instanceof Int32Array ? tails : Int32Array.from(tails);
  const head = heads instanceof Int32Array ? heads : Int32Array.from(heads);
  start.fill(0, 0, nv + 1);
  for (let e = 0; e < m; e++) {
    start[(tail[e] as number) + 1] = (start[(tail[e] as number) + 1] as number) + 1;
    start[(head[e] as number) + 1] = (start[(head[e] as number) + 1] as number) + 1;
  }
  for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
  for (let i = 0; i < nv; i++) fill[i] = start[i] as number;
  for (let e = 0; e < m; e++) {
    const t = tail[e] as number;
    const h = head[e] as number;
    inc[fill[t] as number] = e;
    fill[t] = (fill[t] as number) + 1;
    inc[fill[h] as number] = e;
    fill[h] = (fill[h] as number) + 1;
  }
  const len = lens instanceof Float64Array ? lens : Float64Array.from(lens);
  const weight = weights instanceof Float64Array ? weights : Float64Array.from(weights);
  return { nv, m, tail, head, len, weight, start, inc };
}

/** A feasible start: each node as near as the rules let it. Nothing where they cannot hold together. */
function longestPaths(
  net: Net,
  forbidCycle: boolean,
  { indeg, queue: q }: Room,
): Float64Array | null {
  const { nv, m, tail, head, len, start, inc } = net;
  const x = new Float64Array(nv);
  indeg.fill(0, 0, nv);
  for (let e = 0; e < m; e++) indeg[head[e] as number] = (indeg[head[e] as number] as number) + 1;
  let count = 0;
  for (let i = 0; i < nv; i++) if (indeg[i] === 0) q[count++] = i;
  const free = count;
  for (let hq = 0; hq < count; hq++) {
    const v = q[hq] as number;
    for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
      const e = inc[k] as number;
      if (tail[e] !== v) continue;
      const h = head[e] as number;
      const cand = (x[v] as number) + (len[e] as number);
      if (cand > (x[h] as number)) x[h] = cand;
      indeg[h] = (indeg[h] as number) - 1;
      if (indeg[h] === 0) q[count++] = h;
    }
  }
  if (count < nv) {
    if (forbidCycle) return null;
    // Rules in a circle (parts of a box set at fixed places): the longest path, in rounds. A
    // circle longer than 0 never settles.
    x.fill(0);
    for (let round = 0; ; round++) {
      let changed = false;
      for (let e = 0; e < m; e++) {
        const cand = (x[tail[e] as number] as number) + (len[e] as number);
        if (cand > (x[head[e] as number] as number) + 1e-6) {
          x[head[e] as number] = cand;
          changed = true;
        }
      }
      if (!changed) break;
      if (round >= nv) return null;
    }
  }
  // What nothing pushes (node 0 apart) stands right before what it pushes: the tree then grows in
  // fewer steps.
  for (let i = 0; i < free; i++) {
    const v = q[i] as number;
    if (v === 0 || start[v] === start[v + 1]) continue;
    let least = Number.POSITIVE_INFINITY;
    for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
      const e = inc[k] as number;
      least = Math.min(least, (x[head[e] as number] as number) - (len[e] as number));
    }
    x[v] = least;
  }
  return x;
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
  const { nv, tail, head, len, start, inc } = net;
  const slack = (e: number): number =>
    (x[head[e] as number] as number) - (x[tail[e] as number] as number) - (len[e] as number);
  const { taken, members, par, parEdge, front, seedMark, walked } = work;
  taken.fill(0, 0, nv);
  seedMark.fill(0, 0, nv);
  /** Nodes that have put their leaving edges in `front`: each does once, when first walked. */
  walked.fill(0, 0, nv);
  let nFront = 0;
  let size = 1;
  taken[0] = 1;
  members[0] = 0;
  const st: number[] = [0];
  for (let round = 1; ; round++) {
    while (st.length > 0) {
      const v = st.pop() as number;
      const fresh = !walked[v];
      walked[v] = 1;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (taken[o]) continue;
        if (slack(e) === 0) {
          taken[o] = 1;
          par[o] = v;
          parEdge[o] = e;
          members[size++] = o;
          st.push(o);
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
      if (taken[tail[e] as number] === taken[head[e] as number]) continue;
      front[kept++] = e;
      const s = slack(e);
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
    const seeds: number[] = [];
    for (let i = 0; i < nFront; i++) {
      const e = front[i] as number;
      if (slack(e) !== 0) continue;
      const v = taken[tail[e] as number] ? (tail[e] as number) : (head[e] as number);
      if (seedMark[v] === round) continue;
      seedMark[v] = round;
      seeds.push(v);
    }
    seeds.sort((a, b) => a - b);
    for (const v of seeds) st.push(v);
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
    const { tail, head, weight, start, inc, nv } = this.net;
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
      for (let k = start[c] as number; k < (start[c + 1] as number); k++) {
        const e = inc[k] as number;
        if (e === te) continue;
        const isOut = tail[e] === c;
        const pointsToHead = isOut === childIsTail;
        cv += pointsToHead ? (weight[e] as number) : -(weight[e] as number);
        const o = isOut ? (head[e] as number) : (tail[e] as number);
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

  /** Pivots while an edge of the tree has a negative cut value, at most `most` times. */
  improve(most: number): void {
    const { nv, tail, head, len, start, inc } = this.net;
    const { x, par, parEdge, depth, cut, list, mark } = this;
    /** No edge above a node before this one has a negative cut value. */
    let from = 1;
    for (let pivot = 1; pivot <= most; pivot++) {
      let leave = from;
      while (leave < nv && (cut[parEdge[leave] as number] as number) >= -1e-9) leave++;
      if (leave >= nv) return;
      from = leave;
      const te = parEdge[leave] as number;
      const inside = this.below(leave);
      for (let i = 0; i < inside; i++) mark[list[i] as number] = pivot;
      // The edge that enters goes from the side of the head of `te` to the side of its tail, of
      // least slack, the first of those written where several have it. The edges across the cut are
      // found from the smaller side.
      const headBelow = head[te] === leave;
      const fromInside = 2 * inside <= nv;
      let enter = -1;
      let least = Number.POSITIVE_INFINITY;
      for (let i = 0; i < (fromInside ? inside : nv); i++) {
        const u = fromInside ? (list[i] as number) : i;
        if (!fromInside && mark[u] === pivot) continue;
        for (let k = start[u] as number; k < (start[u + 1] as number); k++) {
          const e = inc[k] as number;
          const t = tail[e] as number;
          const h = head[e] as number;
          const tailBelow = mark[t] === pivot;
          if (tailBelow !== headBelow || tailBelow === (mark[h] === pivot)) continue;
          const slack = (x[h] as number) - (x[t] as number) - (len[e] as number);
          if (slack < least || (slack === least && e < enter)) {
            least = slack;
            enter = e;
          }
        }
      }
      if (enter < 0) return;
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
      this.rehang(root, over, enter, leave);
    }
  }

  /** Hangs the part of the tree below `leave` from its node `root` instead, by edge `e` below `over`. */
  private rehang(root: number, over: number, e: number, leave: number): void {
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
