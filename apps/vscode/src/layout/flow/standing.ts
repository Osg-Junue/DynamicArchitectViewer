/**
 * A solution of the exact alignment kept standing, to go on from where variables are tied to one
 * another rather than solve all places anew.
 *
 * `Alignment` asks for the places of one axis dozens of times a picture, each time under a few more
 * ties than before: where two near rows are tried as one, or two groups drawn alike are given the
 * same inside. `networkSimplex` solves each from nothing: a start, a tight tree, its cut values,
 * twenty pivots and more. Here the solution it ended at stands (`take`), and ties are made in it
 * (`tie`, `repair`): a pivot or less for most.
 *
 * The places are those of a best solution again, but of several best ones not always the one that
 * `networkSimplex` would end at. So who goes on asks `only`: where the best places are the only ones,
 * they are these, to the last bit (all lengths are whole multiples of a small binary fraction, so sums
 * are exact in whatever order they are made).
 */
import type { Net } from './networkSimplex';

/**
 * The spanning tree a solve ended at, as the solver holds it: by node, the node above and the edge to
 * it, and the nodes below (the first, and the ones before and after it below the same; -1 for none);
 * by edge, the cut value.
 */
export interface Hung {
  par: Int32Array;
  parEdge: Int32Array;
  child: Int32Array;
  next: Int32Array;
  prev: Int32Array;
  cut: Float64Array;
}

/** How far a rule between two variables tied to one another may be short (as in `Alignment.graphOf`). */
const TIED_SHORT = 1e-6;

/** A cut value above this carries a pull. */
const CARRIES = 1e-9;

/**
 * The places, a spanning tree of tight edges and their cut values, none below 0: a best solution.
 *
 * Nodes tied to one another are one part, and the tree is one of parts. To tie two parts (`tie`), the
 * edge of the tree between them that gives way at the least cost leaves, the part of the tree below
 * it moves, and the two are one. A rule the move leaves short comes into the tree in the same way
 * (`repair`), until none is short: the pivots of the dual simplex, each of which keeps the cut values
 * at 0 or above, so that the places are best ones once every rule holds again. `begin` keeps a copy
 * to come back to (`restore`).
 *
 * Its arrays are kept from one solution to the next and grown where a larger one comes, as the
 * solver's own are.
 */
export class Standing {
  /** How many nodes and edges the graph has. */
  nv = 0;
  m = 0;
  /** Where each node stands: every edge of the tree is tight. */
  places = new Float64Array(0);

  private roomN = 0;
  private roomM = 0;
  private tail = new Int32Array(0);
  private head = new Int32Array(0);
  private len = new Float64Array(0);
  private weight = new Float64Array(0);
  private outStart = new Int32Array(0);
  private outEdge = new Int32Array(0);
  private outHead = new Int32Array(0);
  private inStart = new Int32Array(0);
  private inEdge = new Int32Array(0);
  private inTail = new Int32Array(0);
  /** All that a tie changes, in two arrays, so that it is kept and given back in one copy each. */
  private ints = new Int32Array(0);
  private floats = new Float64Array(0);
  private keptInts = new Int32Array(0);
  private keptFloats = new Float64Array(0);
  /** The part of each that is in use. */
  private usedInts = new Int32Array(0);
  private usedFloats = new Float64Array(0);
  private keptUsedInts = new Int32Array(0);
  private keptUsedFloats = new Float64Array(0);
  /**
   * The parts: each node's part, named by one of its nodes; by part, its first and last node; by
   * node, the next node of its part (-1 after the last).
   */
  private part = new Int32Array(0);
  private first = new Int32Array(0);
  private last = new Int32Array(0);
  private after = new Int32Array(0);
  /** The tree of parts, hung from the part of node 0 (`Hung`, by part). */
  private par = new Int32Array(0);
  private parEdge = new Int32Array(0);
  private child = new Int32Array(0);
  private next = new Int32Array(0);
  private prev = new Int32Array(0);
  /** By edge: of the edges of the tree, what the whole costs more for each unit the edge is made longer. */
  private cut = new Float64Array(0);
  /** Marks of parts: a part is marked where its mark is the stamp last given out. */
  private mark = new Int32Array(0);
  private stamp = 0;
  private list = new Int32Array(0);
  private count = new Int32Array(0);
  /** The edges of the tree between two parts, each by the part below it (`wayBetween`). */
  private way = new Int32Array(0);
  private wayLength = 0;
  /** The rules that may be short, to be looked at (`repair`). */
  private queue = new Int32Array(0);
  private queued = new Uint8Array(0);
  private waiting = 0;
  private carries = new Uint8Array(0);

  /**
   * Takes over the solution a solve ended at: its graph, its places with every edge of the tree
   * tight, and the tree with its cut values.
   */
  take(net: Net, x: Float64Array, tree: Hung): void {
    const { nv, m } = net;
    if (nv > this.roomN || m > this.roomM) this.grow(nv, m);
    this.nv = nv;
    this.m = m;
    // every part that a tie changes lies in the first of `ints` and `floats`, one after the other
    const { ints, floats } = this;
    this.part = ints.subarray(0, nv);
    this.first = ints.subarray(nv, 2 * nv);
    this.last = ints.subarray(2 * nv, 3 * nv);
    this.after = ints.subarray(3 * nv, 4 * nv);
    this.par = ints.subarray(4 * nv, 5 * nv);
    this.parEdge = ints.subarray(5 * nv, 6 * nv);
    this.child = ints.subarray(6 * nv, 7 * nv);
    this.next = ints.subarray(7 * nv, 8 * nv);
    this.prev = ints.subarray(8 * nv, 9 * nv);
    this.places = floats.subarray(0, nv);
    this.cut = floats.subarray(nv, nv + m);
    this.usedInts = ints.subarray(0, 9 * nv);
    this.usedFloats = floats.subarray(0, nv + m);
    this.keptUsedInts = this.keptInts.subarray(0, 9 * nv);
    this.keptUsedFloats = this.keptFloats.subarray(0, nv + m);
    this.tail.set(net.tail.subarray(0, m));
    this.head.set(net.head.subarray(0, m));
    this.len.set(net.len.subarray(0, m));
    this.weight.set(net.weight.subarray(0, m));
    this.outStart.set(net.outStart.subarray(0, nv + 1));
    this.outEdge.set(net.outEdge.subarray(0, m));
    this.outHead.set(net.outHead.subarray(0, m));
    this.inStart.set(net.inStart.subarray(0, nv + 1));
    this.inEdge.set(net.inEdge.subarray(0, m));
    this.inTail.set(net.inTail.subarray(0, m));
    const { part, first, last, after } = this;
    for (let v = 0; v < nv; v++) {
      part[v] = v;
      first[v] = v;
      last[v] = v;
      after[v] = -1;
    }
    this.par.set(tree.par.subarray(0, nv));
    this.parEdge.set(tree.parEdge.subarray(0, nv));
    this.child.set(tree.child.subarray(0, nv));
    this.next.set(tree.next.subarray(0, nv));
    this.prev.set(tree.prev.subarray(0, nv));
    this.places.set(x.subarray(0, nv));
    this.cut.set(tree.cut.subarray(0, m));
    this.queued.fill(0, 0, m);
    this.waiting = 0;
  }

  /** Room for a graph of so many nodes and edges, and more: twice what there was. */
  private grow(nv: number, m: number): void {
    const n = Math.max(nv, 2 * this.roomN);
    const e = Math.max(m, 2 * this.roomM);
    this.roomN = n;
    this.roomM = e;
    this.tail = new Int32Array(e);
    this.head = new Int32Array(e);
    this.len = new Float64Array(e);
    this.weight = new Float64Array(e);
    this.outStart = new Int32Array(n + 1);
    this.outEdge = new Int32Array(e);
    this.outHead = new Int32Array(e);
    this.inStart = new Int32Array(n + 1);
    this.inEdge = new Int32Array(e);
    this.inTail = new Int32Array(e);
    this.ints = new Int32Array(9 * n);
    this.floats = new Float64Array(n + e);
    this.keptInts = new Int32Array(9 * n);
    this.keptFloats = new Float64Array(n + e);
    this.mark = new Int32Array(n);
    this.stamp = 0;
    this.list = new Int32Array(n);
    this.count = new Int32Array(n);
    this.way = new Int32Array(n);
    this.queue = new Int32Array(e);
    this.queued = new Uint8Array(e);
    this.carries = new Uint8Array(e);
  }

  /** Keeps a copy of the solution as it stands, to come back to (`restore`). */
  begin(): void {
    this.keptInts.set(this.usedInts);
    this.keptFloats.set(this.usedFloats);
  }

  /** Comes back to the solution as it stood at the last `begin`. */
  restore(): void {
    this.usedInts.set(this.keptUsedInts);
    this.usedFloats.set(this.keptUsedFloats);
    const { queue, queued } = this;
    for (let i = 0; i < this.waiting; i++) queued[queue[i] as number] = 0;
    this.waiting = 0;
  }

  /** A stamp that marks no part yet. */
  private nextStamp(): number {
    if (this.stamp >= 2_000_000_000) {
      this.mark.fill(0);
      this.stamp = 0;
    }
    this.stamp++;
    return this.stamp;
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

  /** Lists `root` and all parts below it, from the top down; returns their number. */
  private below(root: number): number {
    const { list, child, next } = this;
    list[0] = root;
    let n = 1;
    for (let i = 0; i < n; i++)
      for (let c = child[list[i] as number] as number; c >= 0; c = next[c] as number) list[n++] = c;
    return n;
  }

  /**
   * The edges of the tree between two parts, each by the part below it, into `way`: first those from
   * `pa` up to the first part above both, then those from `pb` up to it. Returns how many the first
   * are, and notes how many there are in all (`wayLength`).
   */
  private wayBetween(pa: number, pb: number): number {
    const { par, mark, way } = this;
    const s = this.nextStamp();
    for (let u = pa; u >= 0; u = par[u] as number) mark[u] = s;
    let top = pb;
    while (mark[top] !== s) top = par[top] as number;
    let n = 0;
    for (let u = pa; u !== top; u = par[u] as number) way[n++] = u;
    const na = n;
    for (let u = pb; u !== top; u = par[u] as number) way[n++] = u;
    this.wayLength = n;
    return na;
  }

  /**
   * Moves the parts below `leaving`, that part with them, by so much, and looks at the rules between
   * them and the rest that the move made shorter: those left short wait for `repair`. False where one
   * between the parts `gd` and `gr`, which are being tied, is left short: it cannot hold.
   */
  private move(leaving: number, by: number, gd: number, gr: number): boolean {
    const { list, mark, part, first, after, places, len, queue, queued } = this;
    const { outStart, outEdge, outHead, inStart, inEdge, inTail } = this;
    const inside = this.below(leaving);
    const s = this.nextStamp();
    for (let i = 0; i < inside; i++) mark[list[i] as number] = s;
    for (let i = 0; i < inside; i++)
      for (let u = first[list[i] as number] as number; u >= 0; u = after[u] as number)
        places[u] = (places[u] as number) + by;
    for (let i = 0; i < inside; i++) {
      const p = list[i] as number;
      for (let u = first[p] as number; u >= 0; u = after[u] as number) {
        const xu = places[u] as number;
        // moved on, the rules from it to the rest are shorter; moved back, those to it from the rest
        const from = (by > 0 ? outStart[u] : inStart[u]) as number;
        const to = (by > 0 ? outStart[u + 1] : inStart[u + 1]) as number;
        for (let k = from; k < to; k++) {
          const o = (by > 0 ? outHead[k] : inTail[k]) as number;
          const po = part[o] as number;
          if (mark[po] === s) continue;
          const e = (by > 0 ? outEdge[k] : inEdge[k]) as number;
          const xo = places[o] as number;
          const short = (len[e] as number) - (by > 0 ? xo - xu : xu - xo);
          if (short <= 0) continue;
          if (p === gd && po === gr) {
            if (short > TIED_SHORT) return false;
            continue;
          }
          if (!queued[e]) {
            queued[e] = 1;
            queue[this.waiting++] = e;
          }
        }
      }
    }
    return true;
  }

  /**
   * Ties node a at distance d after node b, with all that is tied to either. False where that
   * cannot be: the two are tied at another distance, no edge between them can give way, or a rule
   * between their parts is left short. The rules it leaves short elsewhere wait for `repair`.
   */
  tie(a: number, b: number, d: number): boolean {
    const { part, places, par, parEdge, cut, head, way, child, next, first, last, after } = this;
    const pa = part[a] as number;
    const pb = part[b] as number;
    /** How far a's side is to move on from b's. */
    const on = d - ((places[a] as number) - (places[b] as number));
    if (pa === pb) return Math.abs(on) < TIED_SHORT;
    const na = this.wayBetween(pa, pb);
    const all = this.wayLength;
    // The edge that leaves grows longer as a's side moves; of those, the one whose cut value is
    // least, so that none falls below 0. Where the two stand so already, an edge may leave that
    // would grow either way.
    let leave = -1;
    let theta = Number.POSITIVE_INFINITY;
    let onward = on >= 0;
    for (let turn = 0; turn < 2 && leave < 0; turn++) {
      if (turn === 1) {
        if (on !== 0) return false;
        onward = false;
      }
      for (let i = 0; i < all; i++) {
        const u = way[i] as number;
        const e = parEdge[u] as number;
        // below u is a's side on the way up from a, and b's side on the way up from b
        if ((part[head[e] as number] === u) !== (i < na === onward)) continue;
        if ((cut[e] as number) < theta) {
          theta = cut[e] as number;
          leave = i;
        }
      }
    }
    if (leave < 0) return false;
    const leaving = way[leave] as number;
    for (let i = 0; i < all; i++) {
      if (i === leave) continue;
      const u = way[i] as number;
      const e = parEdge[u] as number;
      const grows = (part[head[e] as number] === u) === (i < na === onward);
      cut[e] = (cut[e] as number) + (grows ? -theta : theta);
    }
    // What hangs below the edge that leaves moves: a's side by `on`, or b's side the other way.
    const aSide = leave < na;
    const by = aSide ? on : -on;
    const gd = aSide ? pa : pb;
    const gr = aSide ? pb : pa;
    if (by !== 0 && !this.move(leaving, by, gd, gr)) return false;
    // That part of the tree hangs from gr now, gd being one with it: what hung from gd hangs from
    // gr, and the parts from gd up to the edge that left hang from one another the other way round.
    let v = par[gd] as number;
    let via = parEdge[gd] as number;
    this.detach(gd);
    for (let c = child[gd] as number; c >= 0; ) {
      const following = next[c] as number;
      this.attach(c, gr, parEdge[c] as number);
      c = following;
    }
    child[gd] = -1;
    if (gd !== leaving) {
      let above = gr;
      for (;;) {
        const wasAbove = par[v] as number;
        const wasVia = parEdge[v] as number;
        this.detach(v);
        this.attach(v, above, via);
        if (v === leaving) break;
        above = v;
        via = wasVia;
        v = wasAbove;
      }
    }
    for (let u = first[gd] as number; u >= 0; u = after[u] as number) part[u] = gr;
    after[last[gr] as number] = first[gd] as number;
    last[gr] = last[gd] as number;
    first[gd] = -1;
    return true;
  }

  /**
   * Sets right the rules left short, one by one: the edge of the tree between the two ends of a rule
   * that gives way at the least cost leaves, the part of the tree below it moves until the rule is
   * tight, and the rule is an edge of the tree in its place. True where every rule holds again; false
   * where they cannot hold together; nothing where it did not end within `most` pivots.
   */
  repair(most: number): boolean | undefined {
    const { part, places, par, parEdge, cut, tail, head, len, way, queue, queued } = this;
    let pivots = 0;
    while (this.waiting > 0) {
      const g = queue[--this.waiting] as number;
      queued[g] = 0;
      const t = tail[g] as number;
      const h = head[g] as number;
      const short = (len[g] as number) - ((places[h] as number) - (places[t] as number));
      if (short <= 0) continue;
      const pt = part[t] as number;
      const ph = part[h] as number;
      if (pt === ph) {
        if (short > TIED_SHORT) return false;
        continue;
      }
      if (++pivots > most) return undefined;
      // the head's side is to move on from the tail's
      const na = this.wayBetween(ph, pt);
      const all = this.wayLength;
      let leave = -1;
      let theta = Number.POSITIVE_INFINITY;
      for (let i = 0; i < all; i++) {
        const u = way[i] as number;
        const e = parEdge[u] as number;
        if ((part[head[e] as number] === u) !== i < na) continue;
        if ((cut[e] as number) < theta) {
          theta = cut[e] as number;
          leave = i;
        }
      }
      if (leave < 0) return false;
      const leaving = way[leave] as number;
      for (let i = 0; i < all; i++) {
        if (i === leave) continue;
        const u = way[i] as number;
        const e = parEdge[u] as number;
        const grows = (part[head[e] as number] === u) === i < na;
        cut[e] = (cut[e] as number) + (grows ? -theta : theta);
      }
      cut[g] = theta;
      const headSide = leave < na;
      this.move(leaving, headSide ? short : -short, -1, -1);
      // the part of the tree below hangs from the rule now
      let v = headSide ? ph : pt;
      let above = headSide ? pt : ph;
      let via = g;
      for (;;) {
        const wasAbove = par[v] as number;
        const wasVia = parEdge[v] as number;
        this.detach(v);
        this.attach(v, above, via);
        if (v === leaving) break;
        above = v;
        via = wasVia;
        v = wasAbove;
      }
    }
    return true;
  }

  /**
   * Whether the places are the only best ones. They are where every edge of the tree carries a pull.
   * Where one carries none they may be all the same: the best places are those that keep every rule
   * and leave the edges that carry a pull tight, and they are the only ones where no part can stand
   * further back among them, nor further on (`pinned`).
   */
  only(): boolean {
    const { nv, m, part, parEdge, cut, carries } = this;
    let all = true;
    for (let v = 1; v < nv && all; v++)
      all = part[v] !== v || (cut[parEdge[v] as number] as number) > CARRIES;
    if (all) return true;
    carries.fill(0, 0, m);
    let parts = 1;
    for (let v = 1; v < nv; v++) {
      if (part[v] !== v) continue;
      parts++;
      const e = parEdge[v] as number;
      if ((cut[e] as number) > CARRIES) carries[e] = 1;
    }
    return this.pinned(false, parts) && this.pinned(true, parts);
  }

  /**
   * Whether no part can stand further back among the best places, or with `onward` further on: each
   * is held by the part of node 0 through others. A part held holds, back, what a tight edge leads
   * to from it and what an edge that carries a pull comes from; and on, the other way round.
   */
  private pinned(onward: boolean, parts: number): boolean {
    const { part, places, len, carries, list, first, after, mark } = this;
    const { outStart, outEdge, outHead, inStart, inEdge, inTail } = this;
    const s = this.nextStamp();
    mark[0] = s;
    list[0] = 0;
    let n = 1;
    for (let i = 0; i < n; i++) {
      const p = list[i] as number;
      for (let u = first[p] as number; u >= 0; u = after[u] as number) {
        const xu = places[u] as number;
        const outEnd = outStart[u + 1] as number;
        for (let k = outStart[u] as number; k < outEnd; k++) {
          const h = outHead[k] as number;
          const ph = part[h] as number;
          if (mark[ph] === s) continue;
          const e = outEdge[k] as number;
          if (onward ? !carries[e] : (places[h] as number) - xu - (len[e] as number) > 0) continue;
          mark[ph] = s;
          list[n++] = ph;
        }
        const inEnd = inStart[u + 1] as number;
        for (let k = inStart[u] as number; k < inEnd; k++) {
          const t = inTail[k] as number;
          const pt = part[t] as number;
          if (mark[pt] === s) continue;
          const e = inEdge[k] as number;
          if (onward ? xu - (places[t] as number) - (len[e] as number) > 0 : !carries[e]) continue;
          mark[pt] = s;
          list[n++] = pt;
        }
      }
    }
    return n === parts;
  }

  /**
   * Whether rules lead round in a circle from part to part, of whatever length: what the solver finds
   * before it solves anew (`longestPaths`), where it is asked to refuse any.
   */
  circles(): boolean {
    const { nv, m, part, tail, head, first, after, outStart, outHead, list, count } = this;
    count.fill(0, 0, nv);
    for (let e = 0; e < m; e++) {
      const ph = part[head[e] as number] as number;
      if (part[tail[e] as number] !== ph) count[ph] = (count[ph] as number) + 1;
    }
    let parts = 0;
    let free = 0;
    for (let v = 0; v < nv; v++) {
      if (part[v] !== v) continue;
      parts++;
      if (count[v] === 0) list[free++] = v;
    }
    for (let i = 0; i < free; i++) {
      const p = list[i] as number;
      for (let u = first[p] as number; u >= 0; u = after[u] as number) {
        const end = outStart[u + 1] as number;
        for (let k = outStart[u] as number; k < end; k++) {
          const ph = part[outHead[k] as number] as number;
          if (ph === p) continue;
          const left = (count[ph] as number) - 1;
          count[ph] = left;
          if (left === 0) list[free++] = ph;
        }
      }
    }
    return free < parts;
  }

  /** What all pulls come to: as `Alignment` sums it over a solution, the edges inside a part left out. */
  pulled(): number {
    const { m, weight, tail, head, len, part, places } = this;
    let sum = 0;
    for (let e = 0; e < m; e++) {
      const w = weight[e] as number;
      if (!w) continue;
      const t = tail[e] as number;
      const h = head[e] as number;
      if (part[t] === part[h]) continue;
      sum += w * ((places[h] as number) - (places[t] as number) - (len[e] as number));
    }
    return sum;
  }
}
