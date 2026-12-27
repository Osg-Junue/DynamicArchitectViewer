/**
 * The search for an arrangement: the first one of every box (`arrangeAll`), and then one part after
 * another set in another place, where the whole diagram costs less (`improveAll`). The same moves are
 * given to the last choice on finished pictures (`moves`, for `settle.ts`).
 */
import type { Place } from './arrangement';
import { Costs } from './cost';
import { forgetForecast } from './estimate';
import { KnownCosts } from './known';
import type { Model } from './model';
import { acrossOrder, downOrder } from './order';
import type { EngineOptions } from './packing';
import { ABOVE, type FlowParams, NW, PAD } from './params';
import { hair, Shortlist } from './shortlist';

/** A box is folded into no more rows than this. */
const MOST_ROWS = 12;

/**
 * How a move is made, as plain data: any engine of the same diagram makes the move from it
 * (`Search.make`), so one thread can hand it to another. The box `turn` laid in stages the other way,
 * `to`; the node `pin` on the border of the box `of` on another `side`; the `child` of the box `of`,
 * laid out freely, at another `place`; or the box `of` in other `stages`, all of them.
 */
export type How =
  | { turn: number; to: number }
  | { pin: number; of: number; side: number }
  | { child: number; of: number; place: Place }
  | { stages: number[][]; of: number };

/** A part set in another place (`Engine.partsIn`). */
export interface Move {
  /** The box it sets elsewhere, or lays the other way. */
  part: number;
  /** How it is made (`Search.make`). */
  how: How;
  /** Makes the move from the arrangement as it stands. */
  apply: () => void;
  /** The box whose stages it sets, all of them as they stood when it was found. */
  stages?: number;
}

/**
 * Offers a list the other places of one part of the arrangement, each with what the whole diagram
 * then costs. The arrangement is left as it was.
 */
type Part = (list: Shortlist<Move>) => void;

/** So many numbers of keys, at most, are kept in one generation of `Search.known`. */
const KNOWN_UNITS = 1 << 19;

export class Search extends Costs {
  /** How many boxes hold a single line of children too large for the screen: what can be folded. */
  lines = 0;
  /** For each box, the lines of work between two of its children, or between boxes inside them: [from, to]. */
  private readonly works: ReadonlyArray<ReadonlyArray<readonly [number, number]>>;
  /**
   * The costs of the arrangements tried lately, by `knownKey`: the passes and the last moves try up
   * to four arrangements in ten again (in diagrams of some 30 nodes; one in ten from 50), most of
   * them within some thousand tries (a part at a place it had before it was moved, one picture
   * reached by moving either of two parts).
   */
  private readonly known: KnownCosts;
  /** The costs of `prm` the known ones were worked out with: another start switches them (`Start`). */
  private knownPrm: FlowParams | undefined;
  /** The key of `knownKey`, and its hash. */
  private readonly keyBuf: Uint16Array;
  private keyHash = 0;
  /** The stage of each child of a box laid in stages, where `inStage` is `stageStamp` (`placesInStages`). */
  private readonly stageOf: Int32Array;
  private readonly inStage: Int32Array;
  private stageStamp = 0;

  constructor(m: Model, prm: FlowParams, options?: EngineOptions) {
    super(m, prm, options);
    const works: Array<Array<readonly [number, number]>> = m.ids.map(() => []);
    for (const { lca, kind, work, cu, cv } of m.edges)
      if (kind === 0 && work && cu !== cv) works[lca]?.push([cu, cv]);
    this.works = works;
    this.keyBuf = new Uint16Array(6 * m.n + 1);
    this.stageOf = new Int32Array(m.n);
    this.inStage = new Int32Array(m.n);
    this.known = new KnownCosts(Math.max(256, Math.floor(KNOWN_UNITS / (m.n + 1))), KNOWN_UNITS);
  }

  /**
   * evaluate(scope, cutoff), as `tryPlaces` and `tryEach` ask it: from what is known of the same
   * arrangement where it was tried before. The cost of an arrangement packed the fast way depends on
   * nothing but what `knownKey` reads and the costs of `prm` (`knownFor`): every cache of the packing
   * and of the cost gives the numbers worked out anew. A cost known exactly is the one `cost`
   * returns, or lies above the cutoff, where `cost` may give it up: the caller then takes neither.
   * One known to lie above a cutoff at least as high lies above this one: given up. A cost known is
   * counted as the `solve` it stands for (`evals`). The packing stays as the last `solve` left it,
   * which every cache goes on from; the callers read none of it before the next `solve`.
   */
  private evaluateKnown(scope: number, cutoff: number): number {
    if (this.withLabels || !this.fastX || !this.intGapY) return this.evaluate(scope, cutoff);
    const len = this.knownKey(scope);
    if (len < 0) return this.evaluate(scope, cutoff);
    const { known, keyBuf: key, keyHash: hash } = this;
    const i = known.find(key, len, hash);
    if (i >= 0 && (known.exact(i) || cutoff <= known.cost(i))) {
      const was = known.cost(i);
      const cost = known.exact(i) && was <= cutoff ? was : Number.POSITIVE_INFINITY;
      if (this.verifyCaches) this.verifyKnown(scope, cutoff, was, known.exact(i));
      this.evals++;
      return cost;
    }
    const cost = this.evaluate(scope, cutoff);
    // A cost given up lies above the cutoff: no term of it is below 0.
    const exact = Number.isFinite(cost);
    if (i >= 0) known.set(i, exact ? cost : cutoff, exact);
    else known.add(key, len, hash, exact ? cost : cutoff, exact);
    return cost;
  }

  /**
   * Writes the arrangement as the fast packing and the cost read it into `keyBuf`, and its hash into
   * `keyHash`; returns its length, or -1 where a number does not fit. It holds the subtree judged,
   * the places of every box among its siblings, and each box that is set aside, laid in stages,
   * turned or folded into rows, with how: two arrangements with the same key are the same to them.
   * Each number is one unit of the key, but for two places below 2^8, which make one together.
   */
  private knownKey(scope: number): number {
    const { pp, pm, active, layered, orient, bandOf, rowHead, rowTail } = this;
    const n = this.m.n;
    if (n > 0x10000) return -1;
    const buf = this.keyBuf;
    let k = 0;
    // all of the numbers written, or-ed: they fit where this does
    let all = 0;
    buf[k++] = scope;
    if (n <= 256) {
      for (let b = 0; b < n; b++) {
        const i = pp[b] as number;
        const j = pm[b] as number;
        all |= (i | j) << 8;
        buf[k++] = i | (j << 8);
      }
    } else {
      for (let b = 0; b < n; b++) {
        const i = pp[b] as number;
        const j = pm[b] as number;
        all |= i | j;
        buf[k++] = i;
        buf[k++] = j;
      }
    }
    // The rest, only of the boxes where any of it is not as it mostly is, each with its number.
    for (let b = 0; b < n; b++) {
      const way =
        ((active[b] as number) ^ 1) |
        ((layered[b] as number) << 1) |
        ((rowHead[b] as number) << 2) |
        ((rowTail[b] as number) << 3);
      if (way === 0 && orient[b] === 0 && bandOf[b] === 0) continue;
      buf[k++] = b;
      buf[k++] = way;
      buf[k++] = orient[b] as number;
      all |= bandOf[b] as number;
      buf[k++] = bandOf[b] as number;
    }
    if (all >>> 16 !== 0) return -1;
    // FNV-1a, kept to a small integer
    let hash = 0x811c9dc5 | 0;
    for (let i = 0; i < k; i++) hash = Math.imul(hash ^ (buf[i] as number), 0x01000193);
    this.keyHash = hash & 0x3fffffff;
    return k;
  }

  /**
   * Forgets the costs known, and the pictures of its model counted (`forgetForecast`): where no more
   * search is done in the engine, they only take room.
   */
  forget(): void {
    this.known.clear();
    forgetForecast(this.m);
  }

  /** Forgets the known costs where the costs of `prm` are no longer those they were worked out with. */
  private knownFor(): void {
    const p = this.prm;
    const w = this.knownPrm;
    if (
      w !== undefined &&
      p.ahead === w.ahead &&
      p.aheadFix === w.aheadFix &&
      p.upFix === w.upFix &&
      p.upPer === w.upPer &&
      p.mu === w.mu &&
      p.block === w.block &&
      p.cross === w.cross &&
      p.flowTurn === w.flowTurn &&
      p.gapFlowX === w.gapFlowX &&
      p.gapPeerY === w.gapPeerY &&
      p.gapFlowY === w.gapFlowY &&
      p.gapPeerX === w.gapPeerX &&
      p.gapBox === w.gapBox &&
      p.gapLinked === w.gapLinked &&
      p.mainAlign === w.mainAlign &&
      p.staticDir === w.staticDir &&
      p.leftFix === w.leftFix &&
      p.leftPer === w.leftPer &&
      p.aheadPer === w.aheadPer &&
      p.aheadStatic === w.aheadStatic &&
      p.area === w.area &&
      p.dead === w.dead &&
      p.strip === w.strip &&
      p.wide === w.wide &&
      p.tall === w.tall &&
      p.fitW === w.fitW &&
      p.fitH === w.fitH &&
      p.fold === w.fold &&
      p.fit === w.fit &&
      p.likeStack === w.likeStack &&
      p.round === w.round &&
      p.wFlow === w.wFlow &&
      p.wBack === w.wBack &&
      p.wStatic === w.wStatic &&
      p.rounds === w.rounds &&
      p.fullSearchKids === w.fullSearchKids &&
      p.settle === w.settle &&
      p.settleTries === w.settleTries &&
      p.settlePlaces === w.settlePlaces &&
      p.settleGain === w.settleGain &&
      p.shake === w.shake &&
      p.starts === w.starts &&
      p.strict === w.strict &&
      p.estimate === w.estimate
    )
      return;
    this.known.clear();
    this.knownPrm = { ...p };
  }

  /** `verifyCaches`: what was known of an arrangement, against its cost worked out anew. */
  private verifyKnown(scope: number, cutoff: number, was: number, exact: boolean): void {
    const evals = this.evals;
    const cost = this.evaluate(scope, cutoff);
    this.evals = evals;
    const right = exact
      ? cost === was || (cost === Number.POSITIVE_INFINITY && was > cutoff)
      : cost > cutoff;
    if (!right)
      throw new Error(`a cost known as ${was} (exact: ${exact}) was worked out as ${cost}`);
  }

  /**
   * How many lines of work between the children of box g lead to the left where `left(a, b)` tells that
   * child a stands left of child b. Breaking the rule of the arrows costs more than a place gains by it
   * (`FlowParams.aheadFix`), so one that does it more often than another is not worked out; nor by the
   * start that asks little for it (`FlowParams.starts`), which found no better picture that way.
   */
  private leadBack(g: number, left: (a: number, b: number) => boolean): number {
    if (this.prm.ahead <= 0) return 0;
    let back = 0;
    for (const [from, to] of this.works[g] as ReadonlyArray<readonly [number, number]>)
      if (left(to, from)) back++;
    return back;
  }

  /**
   * Folds a single line of children into rows where the subtree of s then fits the screen better
   * than `over` and, with not fitting counted in, reads better than `plain`: into the number of
   * rows that does so best. Returns false, and changes nothing, when no number of rows will do.
   * A box that follows g outside the subtree of s is folded with it: the groups written `like` in
   * it that its fold leaves out of their column count as well (`apartInFollowers`).
   */
  foldToFit(g: number, s: number, over: number, plain: number): boolean {
    const was = this.orient[g] as number;
    const stages = (this.ranks[g] as number[][]).length;
    const followers = this.followersOutside(g, s);
    let code = -1;
    let least = plain + this.apartInFollowers(followers) + this.prm.fit * over;
    for (let k = 1; k <= Math.min(stages, MOST_ROWS); k++) {
      this.orient[g] = k === 1 ? 0 : k;
      this.setLayered(g);
      const cost = this.evaluate(s) + this.apartInFollowers(followers);
      const o = this.over(s);
      if (o < over - 1e-6 && cost + this.prm.fit * o < least - 1e-6) {
        least = cost + this.prm.fit * o;
        code = this.orient[g] as number;
      }
    }
    this.orient[g] = code >= 0 ? code : was;
    this.setLayered(g);
    return code >= 0;
  }

  /**
   * The boxes that take their arrangement from g, also by way of others (`reindex`), outside the
   * subtree of s and holding groups written `like` one another; undefined where there are none.
   */
  private followersOutside(g: number, s: number): Set<number> | undefined {
    if (this.alike.length === 0 || !this.m.followers.has(g)) return undefined;
    const out = new Set<number>();
    const todo = [g];
    while (todo.length > 0) {
      for (const f of this.m.followers.get(todo.pop() as number) ?? []) {
        if (out.has(f.target)) continue;
        out.add(f.target);
        todo.push(f.target);
      }
    }
    for (const b of out) if (this.inside(b, s)) out.delete(b);
    const parent = this.m.parent;
    return this.alike.some(([a]) => out.has(parent[a] as number)) ? out : undefined;
  }

  /**
   * What breaking the rule of groups written `like` costs in the boxes `inside` (`cost`, which
   * sees only the subtree it judges): pairs that do not stand one above the other, and pairs of
   * piles that cannot both be columns.
   */
  private apartInFollowers(inside: Set<number> | undefined): number {
    const prm = this.prm;
    if (!inside || prm.likeStack <= 0) return 0;
    const parent = this.m.parent;
    const present = (b: number): boolean => inside.has(parent[b] as number);
    let apart = 0;
    for (const [a, b] of this.alike) if (present(a) && this.rel(a, b) !== ABOVE) apart++;
    return prm.likeStack * (apart + this.crossed(present));
  }

  /** Positions at which a child is tried in an order of length len. */
  candidates(g: number, c: number, order: number[], full: boolean): number[] {
    const len = order.length;
    if (full) {
      const all: number[] = [];
      for (let i = len; i >= 0; i--) all.push(i);
      return all;
    }
    const set = new Set<number>([len, 0]);
    const m = this.m;
    for (const e of m.edges) {
      if (e.lca !== g) continue;
      const other = e.cu === c ? e.cv : e.cv === c ? e.cu : -1;
      if (other < 0) continue;
      const p = order.indexOf(other);
      if (p < 0) continue;
      set.add(p);
      set.add(p + 1);
    }
    return [...set].sort((a, b) => b - a);
  }

  /**
   * Offers `list` the places of child c, taken out of the orders of g, with what the subtree of
   * `scope` then costs: every allowed place but the one it had (`was`).
   */
  private tryPlaces<T>(
    g: number,
    c: number,
    scope: number,
    list: Shortlist<T>,
    as: (place: Place) => T,
    was?: Place,
  ): void {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const full = P.length < this.prm.fullSearchKids;
    const ci = this.candidates(g, c, P, full);
    const cj = this.candidates(g, c, M, full);
    const inP = new Map(P.map((b, k) => [b, k]));
    const inM = new Map(M.map((b, k) => [b, k]));
    const back = (i: number, j: number): number =>
      this.leadBack(g, (a, b) =>
        a === c
          ? i <= (inP.get(b) as number) && j <= (inM.get(b) as number)
          : b === c && i > (inP.get(a) as number) && j > (inM.get(a) as number),
      );
    const most = was
      ? back(was.i, was.j)
      : Math.min(...ci.flatMap((i) => cj.map((j) => back(i, j))));
    this.setActive(c, 1);
    this.knownFor();
    for (const v of this.variants(c)) {
      this.setVariant(c, v);
      const asWas = was !== undefined && (v < 0 || v === was.v);
      for (const i of ci) {
        P.splice(i, 0, c);
        for (const j of cj) {
          if ((asWas && i === was.i && j === was.j) || back(i, j) > most) continue;
          M.splice(j, 0, c);
          this.reindex(g);
          const cost = this.evaluateKnown(scope, list.limit);
          M.splice(j, 1);
          if (cost < list.limit) list.offer(cost, as({ i, j, v }));
        }
        P.splice(i, 1);
      }
    }
  }

  /** The children in the order of the flow: what feeds a child comes before it, then reading order. */
  flowOrder(g: number, list: number[]): number[] {
    const m = this.m;
    const indeg = new Map<number, number>(list.map((c) => [c, 0]));
    const out = new Map<number, number[]>(list.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      if (!indeg.has(e.cu) || !indeg.has(e.cv)) continue;
      (out.get(e.cu) as number[]).push(e.cv);
      indeg.set(e.cv, (indeg.get(e.cv) as number) + 1);
    }
    const byReading = (a: number, b: number): number =>
      (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b;
    const left = new Set(list);
    const order: number[] = [];
    while (left.size > 0) {
      const ready = [...left].filter((c) => (indeg.get(c) as number) <= 0).sort(byReading);
      const next =
        ready.length > 0 ? (ready[0] as number) : ([...left].sort(byReading)[0] as number);
      left.delete(next);
      order.push(next);
      for (const d of out.get(next) as number[]) indeg.set(d, (indeg.get(d) as number) - 1);
    }
    return order;
  }

  /**
   * The children of a box in stages: a child stands one stage after the last that feeds it.
   * Inside a stage the children are ordered to keep their lines from crossing.
   */
  stagesOf(g: number, conn: number[]): number[][] {
    const m = this.m;
    const at = new Map<number, number>(conn.map((c, i) => [c, i]));
    const feeds = new Map<number, number[]>(conn.map((c) => [c, []]));
    const fed = new Map<number, number[]>(conn.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      const iu = at.get(e.cu);
      const iv = at.get(e.cv);
      if (iu === undefined || iv === undefined || iu >= iv) continue;
      (feeds.get(e.cu) as number[]).push(e.cv);
      (fed.get(e.cv) as number[]).push(e.cu);
    }
    const stage = new Map<number, number>();
    for (const c of conn) {
      let r = 0;
      for (const a of fed.get(c) as number[]) r = Math.max(r, (stage.get(a) as number) + 1);
      stage.set(c, r);
    }
    const depth = Math.max(0, ...stage.values()) + 1;
    const stages: number[][] = Array.from({ length: depth }, () => []);
    for (const c of conn) (stages[stage.get(c) as number] as number[]).push(c);
    const place = new Map<number, number>();
    const settle = (st: number[]): void => {
      for (let i = 0; i < st.length; i++) place.set(st[i] as number, i);
    };
    for (const st of stages) settle(st);
    const sweep = (towards: Map<number, number[]>, order: number[][]): void => {
      for (const st of order) {
        const key = new Map<number, number>();
        for (const c of st) {
          const ns = towards.get(c) as number[];
          key.set(
            c,
            ns.length === 0
              ? (place.get(c) as number)
              : ns.reduce((sum, x) => sum + (place.get(x) as number), 0) / ns.length,
          );
        }
        st.sort(
          (a, b) =>
            (key.get(a) as number) - (key.get(b) as number) ||
            (at.get(a) as number) - (at.get(b) as number),
        );
        settle(st);
      }
    };
    sweep(fed, stages);
    sweep(feeds, [...stages].reverse());
    sweep(fed, stages);
    return stages;
  }

  /** First arrangement of a box whose children are not all nodes: one after another at its best place. */
  arrangeFree(g: number): void {
    const m = this.m;
    const all = this.coreKids(g);
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    const iso = all.filter((c) => !m.connected[c]);
    for (const c of all) this.setActive(c, 0);
    this.dirtyYGroup(g);
    this.P[g] = [];
    this.M[g] = [];
    let cost = 0;
    if (this.isRow(g)) {
      for (const c of conn) this.setActive(c, 1);
      this.P[g] = [...conn];
      this.M[g] = [...conn];
      this.reindex(g);
      cost = this.evaluate(g);
    } else {
      for (const c of conn) {
        const list = new Shortlist<Place>(1);
        this.tryPlaces(g, c, g, list, (place) => place);
        const [first] = list.kept;
        if (!first) continue;
        this.putAt(g, c, first.what);
        cost = first.cost;
      }
    }
    const best = { P: this.P[g] as number[], M: this.M[g] as number[], cost };
    let folded = false;
    if (conn.length > 2) {
      const stages = this.stagesOf(g, conn);
      const consider = (cand: { P: number[]; M: number[] }): void => {
        this.P[g] = [...cand.P];
        this.M[g] = [...cand.M];
        this.reindex(g);
        const next = this.evaluate(g);
        if (next < best.cost - 1e-6) Object.assign(best, cand, { cost: next });
      };
      // The children in stages, as a box of nodes is laid out: kept where the whole reads better.
      if (stages.length >= 2 && stages.length < conn.length) {
        consider(acrossOrder([stages]));
        consider(downOrder(stages));
      }
      // A single line of children that does not fit the screen is folded. Children that branch are
      // never folded.
      if (stages.length >= 2 && stages.length === conn.length) {
        this.P[g] = [...best.P];
        this.M[g] = [...best.M];
        this.reindex(g);
        this.solve(g);
        const over = this.over(g);
        if (over > 1 + 1e-6) {
          this.lines++;
          folded = this.prm.fold > 0 && this.foldStages(g, g, stages, over, best.cost);
        }
      }
    }
    for (const c of all) this.setActive(c, 1);
    if (!folded) {
      // Children without any line go in a row below the rest.
      this.P[g] = [...best.P, ...iso];
      this.M[g] = [...iso, ...best.M];
    }
    this.reindex(g);
  }

  /**
   * Lays box g in stages, a single line of children each laid across, and folds it into rows, read
   * like the lines of a text, where the subtree of s then fits the screen better and does not cost
   * more to read than it gains (`foldToFit`): folding is for the screen's sake. Returns false, and
   * changes nothing, where it does not. Children without any line go in a row below.
   */
  private foldStages(
    g: number,
    s: number,
    stages: number[][],
    over: number,
    plain: number,
  ): boolean {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const turned = stages
      .flat()
      .filter((c) => this.variants(c).length > 1)
      .map((c) => [c, this.orient[c] as number] as const);
    for (const [c] of turned) this.setVariant(c, 0);
    this.layered[g] = 1;
    this.rowsOfGroups[g] = 1;
    this.ranks[g] = stages;
    this.isoOf[g] = this.coreKids(g).filter((c) => !this.m.connected[c]);
    this.orient[g] = 0;
    if (this.foldToFit(g, s, over, plain)) return true;
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    for (const [c, way] of turned) this.setVariant(c, way);
    this.P[g] = P;
    this.M[g] = M;
    this.reindex(g);
    return false;
  }

  /** First arrangement of a box that holds nodes only: columns (or rows) in the order of the flow. */
  arrangeLayered(g: number): void {
    const m = this.m;
    const all = [...this.coreKids(g)].sort(
      (a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b,
    );
    // Two nodes share a rank unless the flow leads from one to the other.
    const member = new Set(all);
    const before = new Map<number, number[]>(all.map((c) => [c, []]));
    // The boxes met from each child, marked with its place in `all`: no set for each child.
    const met = new Int32Array(m.n).fill(-1);
    for (const [i, a] of all.entries()) {
      met[a] = i;
      const st = [a];
      while (st.length > 0) {
        const x = st.pop() as number;
        for (const y of m.dag[x] as number[]) {
          if (met[y] === i) continue;
          met[y] = i;
          st.push(y);
          if (member.has(y)) (before.get(y) as number[]).push(a);
        }
      }
    }
    const rankOf = new Map<number, number>();
    for (const c of [...all].sort((a, b) => (m.grank[a] as number) - (m.grank[b] as number))) {
      let r = 0;
      for (const a of before.get(c) as number[]) r = Math.max(r, (rankOf.get(a) ?? 0) + 1);
      rankOf.set(c, r);
    }
    const depth = Math.max(0, ...rankOf.values()) + 1;
    const ranks: number[][] = Array.from({ length: depth }, () => []);
    for (const c of all) (ranks[rankOf.get(c) as number] as number[]).push(c);
    this.ranks[g] = ranks;
    this.layered[g] = 1;
    this.orient[g] = 0;
    this.setLayered(g);
    if (g === 0 && this.mayTurn(g)) {
      let best = 0;
      let bestCost = this.evaluate(g);
      for (const v of this.variants(g)) {
        if (v <= 0) continue;
        this.orient[g] = v;
        this.setLayered(g);
        const cost = this.evaluate(g);
        if (cost < bestCost) {
          bestCost = cost;
          best = v;
        }
      }
      this.orient[g] = best;
      this.setLayered(g);
    }
    // A single line of nodes that is wider than the screen is folded into rows.
    if (
      ranks.every((rank) => rank.length === 1) &&
      ranks.length * (NW + this.prm.gapFlowX) + 2 * PAD > this.prm.fitW
    )
      this.lines++;
    if (this.prm.fold > 0 && this.orient[g] === 0 && ranks.every((rank) => rank.length === 1)) {
      const plain = this.evaluate(g);
      const over = this.over(g);
      if (over > 1 + 1e-6) this.foldToFit(g, g, over, plain);
    }
  }

  /** Arranges the top-level parts of the piece in use. */
  arrangeRoot(): void {
    // A piece holds one top-level part at least, and the root has no border to stand on.
    const ks = this.coreKids(0);
    if (ks.every((c) => !this.m.isGroup[c])) this.arrangeLayered(0);
    else this.arrangeFree(0);
  }

  /**
   * Arranges every box, the inside first, in the order written; the leader of a follower before
   * the box that holds the follower, which is arranged with the follower at the size its leader
   * gives it: so the picture does not depend on which of two boxes is written first.
   */
  arrangeAll(): void {
    const m = this.m;
    const seen = new Uint8Array(m.n);
    const walk = (g: number): void => {
      if (seen[g]) return;
      seen[g] = 1;
      for (const c of m.kids[g] as number[]) if (m.isGroup[c]) walk(c);
      if (!this.arranges(g)) {
        walk(this.leadOf[g] as number);
        return;
      }
      const ks = this.coreKids(g);
      if (ks.length === 0) {
        this.reindex(g);
        return;
      }
      if (ks.every((c) => !m.isGroup[c])) this.arrangeLayered(g);
      else this.arrangeFree(g);
    };
    walk(0);
  }

  /**
   * Folds a box whose children stand in a single line into rows when the whole diagram, as it is
   * arranged now, does not fit the screen and fits better with the box folded.
   */
  foldIfTooLarge(g: number): boolean {
    if (this.prm.fold <= 0 || this.layered[g]) return false;
    const m = this.m;
    const all = this.coreKids(g);
    if (all.length <= 2) return false;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    if (conn.length <= 2) return false;
    const stages = this.stagesOf(g, conn);
    if (stages.length < 2 || stages.length !== conn.length) return false;
    const plain = this.evaluate(0);
    const over = this.over(0);
    if (over <= 1 + 1e-6) return false;
    return this.foldStages(g, 0, stages, over, plain);
  }

  /**
   * The stages of a box laid in stages with its child c at every other place: first in each stage
   * there is, then in a stage of its own before, between and after them.
   */
  private otherStages(g: number, c: number): number[][][] {
    const ranks = this.ranks[g] as number[][];
    const from = ranks.findIndex((rank) => rank.includes(c));
    const at = (ranks[from] as number[]).indexOf(c);
    const alone = (ranks[from] as number[]).length === 1;
    const rest = ranks.map((rank) => rank.filter((x) => x !== c)).filter((rank) => rank.length > 0);
    const out: number[][][] = [];
    for (let r = 0; r < rest.length; r++) {
      for (let i = 0; i <= (rest[r] as number[]).length; i++) {
        if (!alone && r === from && i === at) continue;
        const next = rest.map((rank) => rank.slice());
        (next[r] as number[]).splice(i, 0, c);
        out.push(next);
      }
    }
    for (let r = 0; r <= rest.length; r++) {
      if (alone && r === from) continue;
      const next = rest.map((rank) => rank.slice());
      next.splice(r, 0, [c]);
      out.push(next);
    }
    return out;
  }

  /**
   * The parts of box g that can stand elsewhere while all the others stay, one after another: the
   * direction of a box laid in stages, its children, and the nodes on its border. Each is looked at
   * where the ones before it have been put. A box folded into rows is read like a text: its children
   * keep their rows, and it the number of them. With `only`, no other parts than these.
   */
  private *partsIn(g: number, only?: ReadonlySet<number>): Generator<Part> {
    const asked = (b: number): boolean => !only || only.has(b);
    if (this.coreKids(g).length > 0 && !((this.orient[g] as number) >= 2)) {
      if (this.layered[g] && !this.rowsOfGroups[g] && asked(g)) yield (list) => this.turn(g, list);
      if (!this.rowsOfGroups[g] && !this.isRow(g)) {
        for (const c of this.childrenInTurn(g)) {
          if (!asked(c)) continue;
          if (this.layered[g]) yield (list) => this.placesInStages(g, c, list);
          else yield (list) => this.placesFree(g, c, list);
        }
      }
    }
    for (const k of this.pinsOf[g] ?? []) if (asked(k)) yield (list) => this.otherSides(g, k, list);
  }

  /** The children of box g that can stand elsewhere, in the order they are looked at. */
  private childrenInTurn(g: number): number[] {
    if (!this.layered[g]) return (this.P[g] as number[]).filter((c) => this.m.connected[c]);
    // A node that another leads on to first comes last: it keeps its place straight ahead of the
    // other where one written later can make way as well.
    const ahead = new Set(this.m.edges.filter((e) => e.main).map((e) => e.v));
    const all = (this.ranks[g] as number[][]).flat();
    return [...all.filter((c) => !ahead.has(c)), ...all.filter((c) => ahead.has(c))];
  }

  /** The boxes that are arranged, from the outermost in. */
  private arranged(): number[] {
    const order: number[] = [];
    const q = [0];
    for (let h = 0; h < q.length; h++) {
      const g = q[h] as number;
      if (this.kidsOf(g).length > 0 && this.arranges(g)) order.push(g);
      for (const c of this.kidsOf(g)) if (this.m.isGroup[c]) q.push(c);
    }
    return order;
  }

  /**
   * The improvement passes, over the boxes from the outermost in: each part is put where the whole
   * diagram costs least. At most `most` rounds, and none more once a round changes nothing.
   */
  improveAll(most = this.prm.rounds): void {
    const order = this.arranged();
    for (let round = 0; round < most; round++) {
      let any = false;
      for (const g of order) {
        let base = this.evaluate(0);
        for (const part of this.partsIn(g)) {
          const list = new Shortlist<Move>(1, base - 1e-6);
          part(list);
          const [better] = list.kept;
          if (!better) continue;
          better.what.apply();
          base = better.cost;
          any = true;
        }
        if (this.foldIfTooLarge(g)) any = true;
      }
      if (!any) break;
    }
  }

  /**
   * The moves of one part each, those that cost the whole diagram least first; with `more`, how much
   * more the diagram costs than before, to a hair. Two that cost the same are one picture with like
   * parts swapped: one of them is given. What costs as much more as one `tried` before is the same
   * move again, and left out. With `only`, the moves of these parts; the `most` cheapest, with at
   * most `each` of one part.
   */
  moves(
    tried: ReadonlySet<number> = new Set(),
    only?: ReadonlySet<number>,
    most = Number.POSITIVE_INFINITY,
    each = Number.POSITIVE_INFINITY,
  ): Array<Move & { more: number }> {
    const base = this.evaluate(0);
    const costs = new Set([...tried, hair(0)]);
    const all = new Shortlist<Move>(most);
    for (const g of this.arranged()) {
      for (const part of this.partsIn(g, only)) {
        const list = new Shortlist<Move>(each, all.limit, (cost) => costs.has(hair(cost - base)));
        part(list);
        for (const { cost, what } of list.kept) {
          if (costs.has(hair(cost - base))) continue;
          costs.add(hair(cost - base));
          all.offer(cost, what);
        }
      }
    }
    return all.kept.map(({ cost, what }) => ({ ...what, more: hair(cost - base) }));
  }

  /**
   * What may stand better elsewhere once these parts have moved: they themselves, the children of the
   * same box and their own, the boxes they are in, and what lines join to any of them.
   */
  around(parts: readonly number[]): Set<number> {
    const { parent, kids, edges } = this.m;
    const moved = new Set(parts);
    const near = new Set(parts);
    const withBoxes = (b: number): void => {
      for (let x = b; x > 0; x = parent[x] as number) near.add(x);
    };
    for (const b of parts) {
      withBoxes(b);
      for (const k of kids[b] as number[]) near.add(k);
      if (b > 0) for (const k of kids[parent[b] as number] as number[]) near.add(k);
    }
    const within = (b: number): boolean => {
      let x = b;
      while (x > 0 && !moved.has(x)) x = parent[x] as number;
      return moved.has(x);
    };
    for (const { u, v } of edges) {
      if (!within(u) && !within(v)) continue;
      withBoxes(u);
      withBoxes(v);
    }
    return near;
  }

  /** Makes a move from the arrangement as it stands. */
  make(how: How): void {
    if ('turn' in how) {
      this.orient[how.turn] = how.to;
      this.setLayered(how.turn);
    } else if ('pin' in how) {
      this.pinSide[how.pin] = how.side;
      this.reindex(how.of);
    } else if ('child' in how) {
      this.takeOut(how.of, how.child);
      this.putAt(how.of, how.child, how.place);
    } else {
      this.ranks[how.of] = how.stages;
      this.setLayered(how.of);
    }
  }

  /** The move of a part made so; `stages`: the box whose stages it sets. */
  private moveOf(part: number, how: How, stages?: number): Move {
    const move: Move = { part, how, apply: () => this.make(how) };
    if (stages !== undefined) move.stages = stages;
    return move;
  }

  /** Makes each of these moves in turn and offers it to `list`. The last one stays. */
  private tryEach(moves: Iterable<Move>, list: Shortlist<Move>): void {
    this.knownFor();
    for (const move of moves) {
      move.apply();
      list.offer(this.evaluateKnown(0, list.limit), move);
    }
  }

  /** Box g laid in stages the other way. */
  private turn(g: number, list: Shortlist<Move>): void {
    const was = this.orient[g] as number;
    const turn = (v: number): void => {
      this.orient[g] = v;
      this.setLayered(g);
    };
    const [other] = this.variants(g).filter((v) => v >= 0 && v !== was);
    if (other === undefined) return;
    this.tryEach([this.moveOf(g, { turn: g, to: other })], list);
    turn(was);
  }

  /** Node k on the border of box g on another side of it. */
  private otherSides(g: number, k: number, list: Shortlist<Move>): void {
    const was = this.pinSide[k] as number;
    const put = (side: number): void => {
      this.pinSide[k] = side;
      this.reindex(g);
    };
    const sides = [0, 1, 2, 3].filter((side) => side !== was);
    this.tryEach(
      sides.map((side) => this.moveOf(k, { pin: k, of: g, side })),
      list,
    );
    put(was);
  }

  /** Child c of a box laid out freely at another place. */
  private placesFree(g: number, c: number, list: Shortlist<Move>): void {
    const was = this.takeOut(g, c);
    const move = (place: Place): Move => this.moveOf(c, { child: c, of: g, place });
    this.tryPlaces(g, c, 0, list, move, was);
    this.putAt(g, c, was);
  }

  /**
   * Child c of a box laid in stages at another place: alone (`otherStages`), or with what it feeds or
   * what feeds it (`chainsMoved`).
   */
  private placesInStages(g: number, c: number, list: Shortlist<Move>): void {
    const ranks = this.ranks[g] as number[][];
    const stand = (next: number[][]): void => {
      this.ranks[g] = next;
      this.setLayered(g);
    };
    const back = (stages: number[][]): number => {
      if (this.orient[g] !== 0 || this.prm.ahead <= 0) return 0;
      const { stageOf, inStage } = this;
      const now = ++this.stageStamp;
      for (let r = 0; r < stages.length; r++) {
        for (const x of stages[r] as number[]) {
          stageOf[x] = r;
          inStage[x] = now;
        }
      }
      // a box in no stage (on the border, or without a line) stands before none, and after none
      return this.leadBack(
        g,
        (a, b) =>
          inStage[a] === now &&
          inStage[b] === now &&
          (stageOf[a] as number) < (stageOf[b] as number),
      );
    };
    const most = back(ranks);
    const others = [...this.otherStages(g, c), ...this.chainsMoved(g, c)].filter(
      (next) => back(next) <= most,
    );
    this.tryEach(
      others.map((next) => this.moveOf(c, { stages: next, of: g }, g)),
      list,
    );
    stand(ranks);
  }

  /**
   * The stages of a box with its child c one stage earlier and what it feeds with it, and with c one
   * stage later and what feeds it with it: first or last in the stages they come to. Moved alone, a
   * child would stand in line with what it feeds, or behind it.
   */
  private chainsMoved(g: number, c: number): number[][][] {
    const ranks = this.ranks[g] as number[][];
    const stage = new Map(ranks.flatMap((rank, r) => rank.map((x) => [x, r] as const)));
    const lines = this.m.edges.filter((e) => e.lca === g && e.work && e.cu !== e.cv);
    const out: number[][][] = [];
    for (const by of [-1, 1]) {
      const chain = new Set([c]);
      for (const x of chain) {
        for (const e of lines) {
          const [near, far] = by < 0 ? [e.cu, e.cv] : [e.cv, e.cu];
          if (near === x && stage.has(far)) chain.add(far);
        }
      }
      const to = [...chain].map((x) => (stage.get(x) as number) + by);
      if (chain.size < 2 || Math.min(...to) < 0 || Math.max(...to) >= ranks.length) continue;
      const rest = ranks.map((rank) => rank.filter((x) => !chain.has(x)));
      const moved = ranks.map((_, r) => (ranks[r - by] ?? []).filter((x) => chain.has(x)));
      for (const first of [true, false]) {
        const next = rest.map((rank, r) => {
          const came = moved[r] as number[];
          return first ? [...came, ...rank] : [...rank, ...came];
        });
        out.push(next.filter((rank) => rank.length > 0));
      }
    }
    return out;
  }
}
