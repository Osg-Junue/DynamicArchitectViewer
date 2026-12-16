/** The exact L1 alignment that sets the final coordinates. */

/**
 * Minimizes sum(weight * (x[head] - x[tail])) subject to x[head] - x[tail] >= len on a connected
 * constraint graph (Gansner et al., network simplex). Returns the positions, or nothing where the
 * rules cannot hold together: they turn in a circle longer than 0, or any circle when
 * `forbidCycle` is set.
 */
export function networkSimplex(
  nv: number,
  tails: readonly number[],
  heads: readonly number[],
  lens: readonly number[],
  weights: readonly number[],
  maxIter: number,
  forbidCycle = false,
): Float64Array | null {
  const m = tails.length;
  // read over and over below: typed arrays are read faster
  const tail = Int32Array.from(tails);
  const head = Int32Array.from(heads);
  const len = Float64Array.from(lens);
  const weight = Float64Array.from(weights);
  const start = new Int32Array(nv + 1);
  for (let e = 0; e < m; e++) {
    start[(tail[e] as number) + 1] = (start[(tail[e] as number) + 1] as number) + 1;
    start[(head[e] as number) + 1] = (start[(head[e] as number) + 1] as number) + 1;
  }
  for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
  const inc = new Int32Array(2 * m);
  {
    const fill = start.slice(0, nv);
    for (let e = 0; e < m; e++) {
      const t = tail[e] as number;
      const h = head[e] as number;
      inc[fill[t] as number] = e;
      fill[t] = (fill[t] as number) + 1;
      inc[fill[h] as number] = e;
      fill[h] = (fill[h] as number) + 1;
    }
  }
  // Feasible start: longest path.
  const x = new Float64Array(nv);
  {
    const indeg = new Int32Array(nv);
    for (let e = 0; e < m; e++) indeg[head[e] as number] = (indeg[head[e] as number] as number) + 1;
    const q: number[] = [];
    for (let i = 0; i < nv; i++) if (indeg[i] === 0) q.push(i);
    const free = q.length;
    for (let hq = 0; hq < q.length; hq++) {
      const v = q[hq] as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        if (tail[e] !== v) continue;
        const h = head[e] as number;
        const cand = (x[v] as number) + (len[e] as number);
        if (cand > (x[h] as number)) x[h] = cand;
        indeg[h] = (indeg[h] as number) - 1;
        if (indeg[h] === 0) q.push(h);
      }
    }
    if (q.length < nv) {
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
    // What nothing pushes (node 0 apart) stands right before what it pushes: the tree below then
    // grows in fewer steps.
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
  }
  if (nv <= 1 || m === 0) return x;
  const slack = (e: number): number =>
    (x[head[e] as number] as number) - (x[tail[e] as number] as number) - (len[e] as number);

  // Tight spanning tree, grown from node 0 along tight edges; where it stops, the tree moves by the
  // least slack of an edge that leaves it. The edges that leave the tree are kept (`front`, some
  // stale: both ends since taken in, dropped when met), so a round looks at them only, and the
  // depth-first walk starts from the nodes of the tree that a tight edge leaves, in the order a
  // walk from every node of the tree would reach them (the others add nothing).
  const inTree = new Uint8Array(nv);
  const treeEdge = new Uint8Array(m);
  const members = new Int32Array(nv);
  const front = new Int32Array(m);
  const seedMark = new Int32Array(nv);
  let nFront = 0;
  let size = 1;
  inTree[0] = 1;
  members[0] = 0;
  const st: number[] = [0];
  /** Nodes that have put their leaving edges in `front`: each does once, when first walked. */
  const walked = new Uint8Array(nv);
  for (let round = 1; ; round++) {
    while (st.length > 0) {
      const v = st.pop() as number;
      const fresh = !walked[v];
      walked[v] = 1;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (inTree[o]) continue;
        if (slack(e) === 0) {
          inTree[o] = 1;
          treeEdge[e] = 1;
          members[size++] = o;
          st.push(o);
        } else if (fresh) {
          front[nFront++] = e;
        }
      }
    }
    if (size >= nv) break;
    let best = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    let kept = 0;
    for (let i = 0; i < nFront; i++) {
      const e = front[i] as number;
      if (inTree[tail[e] as number] === inTree[head[e] as number]) continue;
      front[kept++] = e;
      const s = slack(e);
      if (s < bestSlack || (s === bestSlack && e < best)) {
        bestSlack = s;
        best = e;
      }
    }
    nFront = kept;
    if (best < 0) break; // not connected: leave the rest where the longest path put it
    const delta = inTree[tail[best] as number] ? bestSlack : -bestSlack;
    for (let i = 0; i < size; i++) {
      const v = members[i] as number;
      x[v] = (x[v] as number) + delta;
    }
    // The walk of the next round starts from each node of the tree with a tight edge leaving it.
    const seeds: number[] = [];
    for (let i = 0; i < nFront; i++) {
      const e = front[i] as number;
      if (slack(e) !== 0) continue;
      const v = inTree[tail[e] as number] ? (tail[e] as number) : (head[e] as number);
      if (seedMark[v] === round) continue;
      seedMark[v] = round;
      seeds.push(v);
    }
    seeds.sort((a, b) => a - b);
    for (const v of seeds) st.push(v);
  }
  if (size < nv) return x;

  // The tree, rooted at node 0: each node's parent and the edge to it, and the range of post-order
  // numbers of its subtree (low..lim), with the nodes in that order (`post`). The cut value of each
  // tree edge is kept on the edge. A pivot changes them only between the ends of the edge that
  // enters and their lowest common ancestor (Gansner et al.), so they are updated there, and the
  // choices are those of building them anew.
  const par = new Int32Array(nv).fill(-1);
  const parEdge = new Int32Array(nv).fill(-1);
  const low = new Int32Array(nv);
  const lim = new Int32Array(nv);
  const post = new Int32Array(nv);
  const cut = new Float64Array(m);
  /** The walk of `ranges`: the nodes from its root down to where it is, and the next edge of each. */
  const walk = new Int32Array(nv);
  const next = new Int32Array(nv);
  /**
   * Depth-first over the tree edges below `root`, numbering from `first`: parents, ranges and
   * positions, each node where the tight edge from its parent puts it. Returns the next number.
   */
  const ranges = (root: number, first: number): number => {
    let counter = first;
    let depth = 0;
    walk[0] = root;
    next[root] = start[root] as number;
    low[root] = first;
    while (depth >= 0) {
      const v = walk[depth] as number;
      const end = start[v + 1] as number;
      const up = parEdge[v] as number;
      let k = next[v] as number;
      while (k < end && (treeEdge[inc[k] as number] === 0 || inc[k] === up)) k++;
      if (k === end) {
        lim[v] = counter;
        post[counter - 1] = v;
        counter++;
        depth--;
        continue;
      }
      next[v] = k + 1;
      const e = inc[k] as number;
      const down = tail[e] === v;
      const o = (down ? head[e] : tail[e]) as number;
      par[o] = v;
      parEdge[o] = e;
      x[o] = (x[v] as number) + (down ? (len[e] as number) : -(len[e] as number));
      low[o] = counter;
      next[o] = start[o] as number;
      walk[++depth] = o;
    }
    return counter;
  };
  ranges(0, 1);
  // Cut values in post-order.
  for (let i = 0; i < nv; i++) {
    const c = post[i] as number;
    if (c === 0) continue;
    const te = parEdge[c] as number;
    const childIsTail = tail[te] === c;
    let cv = weight[te] as number;
    for (let k = start[c] as number; k < (start[c + 1] as number); k++) {
      const e = inc[k] as number;
      if (e === te) continue;
      const isOut = tail[e] === c;
      const o = isOut ? (head[e] as number) : (tail[e] as number);
      const pointsToHead = isOut === childIsTail;
      cv += pointsToHead ? (weight[e] as number) : -(weight[e] as number);
      if (treeEdge[e] && par[o] === c && parEdge[o] === e) {
        const oc = cut[e] as number;
        cv += pointsToHead ? -oc : oc;
      }
    }
    cut[te] = cv;
  }
  const isDesc = (v: number, root: number): boolean =>
    (low[root] as number) <= (lim[v] as number) && (lim[v] as number) <= (lim[root] as number);
  /**
   * Adds `value` to the cut values of the tree edges from `v` up to the first node above both `v`
   * and `w`, with the sign of each edge's direction (`dir` for an edge pointing up); returns that
   * node.
   */
  const cutsUp = (v: number, w: number, value: number, dir: boolean): number => {
    let u = v;
    while (!isDesc(w, u)) {
      const e = parEdge[u] as number;
      if ((tail[e] === u) === dir) cut[e] = (cut[e] as number) + value;
      else cut[e] = (cut[e] as number) - value;
      u = par[u] as number;
    }
    return u;
  };
  for (let iter = 0; iter < maxIter; iter++) {
    let leave = -1;
    for (let c = 1; c < nv; c++) {
      if ((cut[parEdge[c] as number] as number) < -1e-9) {
        leave = c;
        break;
      }
    }
    if (leave < 0) break;
    const te = parEdge[leave] as number;
    // `leave` is the child end of the edge: its subtree is one side of the cut. The edge that
    // enters goes from the side of the edge's head to the side of its tail, of least slack, the
    // first of those written where several have it. The edges across the cut are found from the
    // smaller side.
    const flip = head[te] === leave;
    const inside = (lim[leave] as number) - (low[leave] as number) + 1;
    const fromInside = 2 * inside <= nv;
    let enter = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    const lo = fromInside ? (low[leave] as number) : 1;
    const hi = fromInside ? (lim[leave] as number) : nv;
    for (let at = lo; at <= hi; at++) {
      if (!fromInside && at === (low[leave] as number)) {
        at = lim[leave] as number;
        continue;
      }
      const u = post[at - 1] as number;
      for (let k = start[u] as number; k < (start[u + 1] as number); k++) {
        const e = inc[k] as number;
        if (treeEdge[e]) continue;
        if (
          flip === isDesc(tail[e] as number, leave) &&
          flip !== isDesc(head[e] as number, leave)
        ) {
          const s = slack(e);
          if (s < bestSlack || (s === bestSlack && e < enter)) {
            bestSlack = s;
            enter = e;
          }
        }
      }
    }
    if (enter < 0) break;
    const value = cut[te] as number;
    const lca = cutsUp(tail[enter] as number, head[enter] as number, value, true);
    cutsUp(head[enter] as number, tail[enter] as number, value, false);
    cut[enter] = -value;
    cut[te] = 0;
    treeEdge[te] = 0;
    treeEdge[enter] = 1;
    ranges(lca, low[lca] as number);
  }
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nv; i++) if ((x[i] as number) < min) min = x[i] as number;
  for (let i = 0; i < nv; i++) x[i] = (x[i] as number) - min;
  return x;
}
