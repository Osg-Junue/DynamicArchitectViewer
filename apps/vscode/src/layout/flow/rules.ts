/**
 * What an arrangement asks of the places the search packs its boxes to, as rules: each a least
 * distance between two borders. The search packs by a faster way that gives the same places
 * (`Packing`); the rules written out in full are what that way is held against (`verifyCaches`), and
 * what packs the boxes where it does not serve. The final places are another matter: they are set on a
 * grid (`grid.ts`).
 */
import { EMPTY_GROUP_CONTENT, GROUP_HEADER } from '../metrics';
import { Arrangement } from './arrangement';
import { BOX_LINKED, type Edge, LINKED, type Model } from './model';
import type { FlowParams } from './params';
import * as P from './params';
import type { Column } from './piles';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const LEFT = P.LEFT;
const NH = P.NH;
const NW = P.NW;
const PAD = P.PAD;
const RIGHT = P.RIGHT;

/**
 * Rules between the variables of the boxes: variable `2 * b` is the left or top border of box b,
 * `2 * b + 1` its right or bottom one. Rule e asks that `head[e]` stands at least `len[e]` further on
 * than `tail[e]`.
 */
export interface Cons {
  tail: number[];
  head: number[];
  len: number[];
}

export class Rules extends Arrangement {
  protected readonly verifyCaches: boolean;
  /**
   * The lines inside a folded box that turn from the end of a row to the start of the next: marked
   * with the current `sweepStamp` by rulesX and rulesXFast, read by cost.
   */
  protected readonly sweepTurnMark: Int32Array;
  protected sweepStamp = 0;
  protected curHasSweepTurn = false;
  protected lastSolveFast = false;
  protected lastCostValid = false;
  /**
   * What `rulesX` works in, kept from one call to the next: made anew each time, they took longer
   * than the work done in them. The rules by the variable they start from (`ruleStart`, `ruleOut`),
   * how many lead to each (`ruleInto`), where the next of each goes (`ruleFill`), and the variables
   * met while one is looked for, marked with `ruleSeenStamp` (`ruleSeen`).
   */
  private readonly ruleStart: Int32Array;
  private readonly ruleInto: Int32Array;
  private readonly ruleFill: Int32Array;
  private readonly ruleSeen: Int32Array;
  private ruleSeenStamp = 0;
  private ruleOut = new Int32Array(64);

  constructor(m: Model, prm: FlowParams, verifyCaches: boolean) {
    super(m, prm);
    this.verifyCaches = verifyCaches;
    this.sweepTurnMark = new Int32Array(Math.max(1, m.edges.length));
    const nv = 2 * m.n;
    this.ruleStart = new Int32Array(nv + 1);
    this.ruleInto = new Int32Array(nv);
    this.ruleFill = new Int32Array(nv);
    this.ruleSeen = new Int32Array(nv);
  }

  /**
   * Whether the empty places at the end of group g may be left off: below g, and below every group
   * round it that is written `like` another, no group written `like` it stands in its box. A pile of
   * groups drawn alike keeps one size from one to the next, so that each stands in step with the one
   * below it, and ends where what its last group holds ends. A group with none below it is such an
   * end: the last of a pile, one that stands beside the others, one in another box.
   */
  endsFree(g: number): boolean {
    const m = this.m;
    for (let x = g; x > 0; x = m.parent[x] as number) {
      if (!m.inLike[x]) continue;
      for (const peer of this.peers.get(x) ?? []) {
        if (!peer.written || !this.has(peer.box) || m.parent[peer.box] !== m.parent[x]) continue;
        if (this.rel(x, peer.box) === ABOVE) return false;
      }
    }
    return true;
  }

  /**
   * For the final places: the one variable each variable across stands as, among the boxes laid out.
   * The variables of a column that stands as one are one (those of its first member). Nothing where
   * there is no such column.
   */
  columnRep(): Int32Array | undefined {
    if (this.columns.length === 0 || !this.liveColumns((b) => this.has(b))) return undefined;
    const nv = 2 * this.m.n;
    const up = new Int32Array(nv);
    for (let v = 0; v < nv; v++) up[v] = v;
    const find = (v0: number): number => {
      let v = v0;
      while (up[v] !== v) v = up[v] as number;
      return v;
    };
    for (let i = 0; i < this.columns.length; i++) {
      if (!this.columnLive[i]) continue;
      const vars = (this.columns[i] as Column).vars;
      for (let k = 0; k < vars.length; k += 2) {
        const va = vars[k] as number;
        const vb = vars[k + 1] as number;
        if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
        const ra = find(va);
        const rb = find(vb);
        if (ra !== rb) up[rb] = ra;
      }
    }
    for (let v = 0; v < nv; v++) up[v] = find(v);
    return up;
  }

  gapX(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    return this.layered[g] && this.orient[g] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
  }

  gapY(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    // Rows of a folded box stand apart like the stages of a flow that runs down. Else two nodes one
    // above the other keep the pitch of a row unless a line runs between them.
    const apart = this.layered[g]
      ? this.orient[g] === 1 || this.bandOf[a] !== this.bandOf[b]
      : ((m.pairs[a * m.n + b] as number) & LINKED) !== 0;
    return apart ? this.prm.gapFlowY : this.prm.gapPeerY;
  }

  /** The rules across among these boxes, but for those of the lines (`rulesX`). */
  private consX(list: number[]): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [] };
    const add = (t: number, h: number, l: number): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      add(2 * g, 2 * g + 1, g > 0 && ks.length === 0 ? EMPTY_GROUP_CONTENT.width + 2 * PAD : 0);
      for (const k of ks) {
        add(2 * g, 2 * k, pad);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NW + pad);
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === LEFT) {
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, this.gapX(g, a, b));
            else add(2 * a, 2 * b, NW + this.gapX(g, a, b));
          } else if (r === RIGHT) {
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, this.gapX(g, a, b));
            else add(2 * b, 2 * a, NW + this.gapX(g, a, b));
          }
        }
      }
    }
    return c;
  }

  /** The rules down among these boxes: every name on one line. */
  protected consY(list: number[]): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [] };
    const add = (t: number, h: number, l: number): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const header = g === 0 ? 0 : GROUP_HEADER;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minH =
        g === 0 ? 0 : ks.length === 0 ? header + 2 * PAD + EMPTY_GROUP_CONTENT.height : 0;
      add(2 * g, 2 * g + 1, minH);
      for (const k of ks) {
        add(2 * g, 2 * k, pad + header + (m.loop[k] as number));
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NH + pad);
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === ABOVE) {
            const gap = this.gapY(g, a, b) + (m.loop[b] as number);
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, gap);
            else add(2 * a, 2 * b, NH + gap);
          } else if (r === BELOW) {
            const gap = this.gapY(g, a, b) + (m.loop[a] as number);
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, gap);
            else add(2 * b, 2 * a, NH + gap);
          }
        }
      }
    }
    return c;
  }

  /**
   * The places across (x) of the placed boxes of the subtree of s, packed to the left. Besides the
   * rules of the arrangement: a line between two boxes standing one above the other does not end to
   * the left of its start, one written one way that leads up (`Edge.work`) ends a pitch to the right of
   * it (the lines of work are asked first, then the round trips, then the static ones and the
   * responses). A rule of this kind that cannot hold together with the others is left out.
   */
  protected rulesX(s: number, list: number[]): Float64Array {
    const m = this.m;
    const c = this.consX(list);
    const flow: number[] = [];
    /** Round trips between two such boxes, which may run either way: asked after the lines of work. */
    const trips: number[] = [];
    /** Static lines and responses between two such boxes: asked after the lines of the flow. */
    const still: number[] = [];
    const ahead = this.prm.ahead > 0;
    const swStamp = ++this.sweepStamp;
    let hasTurn = false;
    this.lastSolveFast = false;
    this.lastCostValid = false;
    this.setMembers(list);
    const rules = m.rulesEdges[s] as Int32Array;
    for (let ri = 0; ri < rules.length; ri++) {
      const ei = rules[ri] as number;
      const e = m.edges[ei] as Edge;
      if (!this.has(e.u) || !this.has(e.v)) continue;
      const r = this.rel(e.cu, e.cv);
      if (r !== ABOVE && r !== BELOW) continue;
      const box = e.lca;
      if (
        this.layered[box] &&
        (this.orient[box] as number) >= 2 &&
        (this.bandOf[e.cv] as number) > (this.bandOf[e.cu] as number)
      ) {
        // A folded box is read like a text: a line to a lower row runs with the reading, and its
        // end need not stand under its start. From the end of a row to the start of the next, it
        // is the turn of the line.
        if (this.isTurn(ei)) {
          this.sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (e.kind === 0) {
        // In the final places a line of work that leads down may end on either side of its start;
        // the search, which packs to the left, holds it under its start, as nothing else would keep
        // it from the left border of its box.
        (ahead && !e.work ? trips : flow).push(ei);
      } else if (e.kind !== 1 && !this.free[ei]) still.push(ei);
    }
    this.curHasSweepTurn = hasTurn;
    for (const ei of trips) flow.push(ei);
    for (const ei of still) flow.push(ei);
    // Pack to the left, then add the flow rules one by one, keeping the packing up to date.
    const nv = 2 * m.n;
    const nBase = c.tail.length;
    const start = this.ruleStart.fill(0);
    const indeg = this.ruleInto.fill(0);
    for (let e = 0; e < nBase; e++) {
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      if (t === h) continue;
      start[t + 1] = (start[t + 1] as number) + 1;
      indeg[h] = (indeg[h] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    if (this.ruleOut.length < (start[nv] as number))
      this.ruleOut = new Int32Array(Math.max(start[nv] as number, 2 * this.ruleOut.length));
    // every place up to start[nv] is written below; none past it is read
    const outE = this.ruleOut;
    {
      const fill = this.ruleFill;
      for (let i = 0; i < nv; i++) fill[i] = start[i] as number;
      for (let e = 0; e < nBase; e++) {
        const t = c.tail[e] as number;
        const h = c.head[e] as number;
        if (t === h) continue;
        outE[fill[t] as number] = e;
        fill[t] = (fill[t] as number) + 1;
      }
    }
    const x = new Float64Array(nv);
    {
      const q: number[] = [];
      for (const b of list) {
        if (indeg[2 * b] === 0) q.push(2 * b);
        if (m.isGroup[b] && indeg[2 * b + 1] === 0) q.push(2 * b + 1);
      }
      for (let hq = 0; hq < q.length; hq++) {
        const v = q[hq] as number;
        for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
          const e = outE[k] as number;
          const h = c.head[e] as number;
          const cand = (x[v] as number) + (c.len[e] as number);
          if (cand > (x[h] as number)) x[h] = cand;
          indeg[h] = (indeg[h] as number) - 1;
          if (indeg[h] === 0) q.push(h);
        }
      }
    }
    // Each column that stands as one is packed as one (`tieColumns`).
    const tied = this.columns.length > 0 && this.liveColumns((b) => this.has(b));
    if (flow.length > 0 || tied) {
      /** The rules of the lines so far, by the end they start from: the other end, then how far. */
      const extra: Array<number[] | undefined> = [];
      const mark = this.ruleSeen;
      let stamp = 0;
      const st: number[] = [];
      const reach = (a: number, b: number): boolean => {
        stamp = ++this.ruleSeenStamp;
        st.length = 0;
        st.push(a);
        mark[a] = stamp;
        // x is the packing under all the rules so far: what leads to b stands no further right
        const limit = x[b] as number;
        while (st.length > 0) {
          const v = st.pop() as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const h = c.head[outE[k] as number] as number;
            if (h === b) return true;
            if (mark[h] !== stamp) {
              mark[h] = stamp;
              if ((x[h] as number) <= limit) st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
              if (h === b) return true;
              if (mark[h] !== stamp) {
                mark[h] = stamp;
                if ((x[h] as number) <= limit) st.push(h);
              }
            }
          }
        }
        return false;
      };
      /** Raises what v0 pushes. Returns the steps left of `budget`: below 0 where it ran out. */
      const raise = (v0: number, budget = Number.POSITIVE_INFINITY): number => {
        const st = [v0];
        let left = budget;
        while (st.length > 0) {
          if (--left < 0) return left;
          const v = st.pop() as number;
          const xv = x[v] as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const e = outE[k] as number;
            const h = c.head[e] as number;
            if ((x[h] as number) < xv + (c.len[e] as number)) {
              x[h] = xv + (c.len[e] as number);
              st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
              const cand = xv + (ex[k + 1] as number);
              if ((x[h] as number) < cand) {
                x[h] = cand;
                st.push(h);
              }
            }
          }
        }
        return left;
      };
      if (tied) {
        const pairs: number[] = [];
        for (let i = 0; i < this.columns.length; i++) {
          if (!this.columnLive[i]) continue;
          const vars = (this.columns[i] as Column).vars;
          for (let k = 0; k < vars.length; k += 2) {
            const va = vars[k] as number;
            const vb = vars[k + 1] as number;
            if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
            pairs.push(va, vb);
            for (const [from, to] of [
              [va, vb],
              [vb, va],
            ] as Array<[number, number]>) {
              const l = extra[from];
              if (l) l.push(to, 0);
              else extra[from] = [to, 0];
            }
          }
        }
        // as `tieColumns`: rules of columns in a circle would be a defect; the box is then
        // packed without its columns, or the error is thrown where the caches are verified
        const before = x.slice();
        let left = 4 * (nv + 1) * (nv + pairs.length + 1);
        for (let k = 0; k < pairs.length && left >= 0; k += 2) {
          const va = pairs[k] as number;
          const vb = pairs[k + 1] as number;
          if ((x[va] as number) < (x[vb] as number)) {
            x[va] = x[vb] as number;
            left = raise(va, left);
          } else if ((x[vb] as number) < (x[va] as number)) {
            x[vb] = x[va] as number;
            left = raise(vb, left);
          }
        }
        if (left < 0) {
          if (this.verifyCaches)
            throw new Error(`the columns of ${m.ids[s] || 'the root'} turn in a circle`);
          x.set(before);
          extra.length = 0;
        }
      }
      for (const ei of flow) {
        const e = m.edges[ei] as Edge;
        const a = 2 * e.u;
        const b = 2 * e.v;
        if (a === b) continue;
        // A way from b back to a would mean x[a] >= x[b]; only then it has to be searched for.
        if ((x[b] as number) <= (x[a] as number) && reach(b, a)) continue;
        // a line written one way that leads up ends a pitch to the right
        const step = ahead && e.work && this.rel(e.cu, e.cv) === BELOW ? NW + this.prm.gapFlowX : 0;
        let l = extra[a];
        if (!l) {
          l = [];
          extra[a] = l;
        }
        l.push(b, step);
        if ((x[b] as number) < (x[a] as number) + step) {
          x[b] = (x[a] as number) + step;
          raise(b);
        }
      }
    }
    return x;
  }

  /** The least places that keep all these rules. */
  protected longest(c: Cons): Float64Array {
    const nv = 2 * this.m.n;
    const x = new Float64Array(nv);
    const m = c.tail.length;
    const start = new Int32Array(nv + 1);
    const indeg = new Int32Array(nv);
    for (let e = 0; e < m; e++) {
      start[(c.tail[e] as number) + 1] = (start[(c.tail[e] as number) + 1] as number) + 1;
      indeg[c.head[e] as number] = (indeg[c.head[e] as number] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    const outE = new Int32Array(m);
    const fill = start.slice(0, nv);
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      outE[fill[t] as number] = e;
      fill[t] = (fill[t] as number) + 1;
    }
    const q: number[] = [];
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      if (indeg[t] === 0 && (fill[t] as number) > 0) {
        q.push(t);
        fill[t] = -1;
      }
    }
    for (let hq = 0; hq < q.length; hq++) {
      const v = q[hq] as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = outE[k] as number;
        const h = c.head[e] as number;
        const cand = (x[v] as number) + (c.len[e] as number);
        if (cand > (x[h] as number)) x[h] = cand;
        indeg[h] = (indeg[h] as number) - 1;
        if (indeg[h] === 0) q.push(h);
      }
    }
    return x;
  }
}
