/** The exact L1 alignment that sets the final coordinates. */

/**
 * Minimizes sum(weight * (x[head] - x[tail])) subject to x[head] - x[tail] >= len on a connected
 * constraint graph (Gansner et al., network simplex). Returns the positions, or nothing where the
 * rules cannot hold together: they turn in a circle longer than 0.
 */
export function networkSimplex(
  nv: number,
  tail: number[],
  head: number[],
  len: number[],
  weight: number[],
  maxIter: number,
): Float64Array | null {
  const m = tail.length;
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
  }
  if (nv <= 1 || m === 0) return x;
  const slack = (e: number): number =>
    (x[head[e] as number] as number) - (x[tail[e] as number] as number) - (len[e] as number);

  // Tight spanning tree.
  const inTree = new Uint8Array(nv);
  const treeEdge = new Uint8Array(m);
  let size = 1;
  inTree[0] = 1;
  const grow = (): void => {
    const st: number[] = [];
    for (let i = 0; i < nv; i++) if (inTree[i]) st.push(i);
    while (st.length > 0) {
      const v = st.pop() as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (!inTree[o] && slack(e) === 0) {
          inTree[o] = 1;
          treeEdge[e] = 1;
          size++;
          st.push(o);
        }
      }
    }
  };
  for (;;) {
    grow();
    if (size >= nv) break;
    let best = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    for (let e = 0; e < m; e++) {
      const a = inTree[tail[e] as number] as number;
      const b = inTree[head[e] as number] as number;
      if (a === b) continue;
      const s = slack(e);
      if (s < bestSlack) {
        bestSlack = s;
        best = e;
      }
    }
    if (best < 0) break; // not connected: leave the rest where the longest path put it
    const delta = inTree[tail[best] as number] ? bestSlack : -bestSlack;
    for (let i = 0; i < nv; i++) if (inTree[i]) x[i] = (x[i] as number) + delta;
  }
  if (size < nv) return x;

  const par = new Int32Array(nv);
  const parEdge = new Int32Array(nv);
  const low = new Int32Array(nv);
  const lim = new Int32Array(nv);
  const post = new Int32Array(nv);
  const cut = new Float64Array(nv);
  const rebuild = (): void => {
    // Iterative DFS over tree edges from node 0: parents, post-order numbers, positions.
    par.fill(-1);
    parEdge.fill(-1);
    let counter = 1;
    let pi = 0;
    const stV: number[] = [0];
    const stK: number[] = [start[0] as number];
    low[0] = 1;
    while (stV.length > 0) {
      const v = stV[stV.length - 1] as number;
      let k = stK[stK.length - 1] as number;
      let pushed = false;
      while (k < (start[v + 1] as number)) {
        const e = inc[k] as number;
        k++;
        if (!treeEdge[e]) continue;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (o === par[v] && e === parEdge[v]) continue;
        if (par[o] !== -1 || o === 0) continue;
        par[o] = v;
        parEdge[o] = e;
        x[o] =
          tail[e] === v
            ? (x[v] as number) + (len[e] as number)
            : (x[v] as number) - (len[e] as number);
        low[o] = counter;
        stK[stK.length - 1] = k;
        stV.push(o);
        stK.push(start[o] as number);
        pushed = true;
        break;
      }
      if (pushed) continue;
      lim[v] = counter++;
      post[pi++] = v;
      stV.pop();
      stK.pop();
    }
    // Cut values in post-order.
    for (let i = 0; i < pi; i++) {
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
          const oc = cut[o] as number;
          cv += pointsToHead ? -oc : oc;
        }
      }
      cut[c] = cv;
    }
  };
  rebuild();
  const isDesc = (v: number, root: number): boolean =>
    (low[root] as number) <= (lim[v] as number) && (lim[v] as number) <= (lim[root] as number);
  for (let iter = 0; iter < maxIter; iter++) {
    let leave = -1;
    for (let c = 1; c < nv; c++) {
      if ((cut[c] as number) < -1e-9) {
        leave = c;
        break;
      }
    }
    if (leave < 0) break;
    const te = parEdge[leave] as number;
    const v = tail[te] as number;
    const w = head[te] as number;
    let tailLabel = v;
    let flip = false;
    if ((lim[v] as number) > (lim[w] as number)) {
      tailLabel = w;
      flip = true;
    }
    let enter = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    for (let e = 0; e < m; e++) {
      if (treeEdge[e]) continue;
      if (
        flip === isDesc(tail[e] as number, tailLabel) &&
        flip !== isDesc(head[e] as number, tailLabel)
      ) {
        const s = slack(e);
        if (s < bestSlack) {
          bestSlack = s;
          enter = e;
        }
      }
    }
    if (enter < 0) break;
    treeEdge[te] = 0;
    treeEdge[enter] = 1;
    rebuild();
  }
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nv; i++) if ((x[i] as number) < min) min = x[i] as number;
  for (let i = 0; i < nv; i++) x[i] = (x[i] as number) - min;
  return x;
}
