/** What the drawn lines of a finished picture will ask of its reader, told without drawing them. */
import type { Layout } from '../metrics';
import type { Model } from './model';
import { sortIdxByKey } from './order';
import type { FlowParams } from './params';
import * as P from './params';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const CY = P.CY;
const NW = P.NW;

/** What the length of lines is counted in, here and on the drawn lines (`RAIL_UNIT`). */
const UNIT = 212;
/** A pitch across. */
const PITCH = NW + 36;
/** How far from the middle of a node a line runs that leads past it. */
const ASIDE = 70;
/** Two lines nearer than this run side by side. */
const BESIDE = 10;

/**
 * What a line pays while its way is chosen. The picture is judged by other weights
 * (`FlowParams.estimate`): those are what the drawing was seen to ask, these make the lines give way
 * to nodes and to one another the way the drawing does.
 */
const CHOOSE = { length: 0.16, turn: 0.25, met: 2, crossed: 0.8, shared: 0.4, beside: 0.5 };

/** The most straight pieces of a way, the most ways a line is given, and the kinds they come in (`Forecast.waysOf`). */
const PIECES = 4;
const WAYS = 20;
const KINDS = 4;
/** The kind of a way round a corner, looked at only where the others cost much. */
const ROUND = 3;
/** The turns the ways of each kind have at least. */
const LEAST_TURNS = [0, 2, 2, 3] as const;

/** The four headings of a piece, each a bit. */
const RIGHT = 1;
const LEFT = 2;
const DOWN = 4;
const UP = 8;

/**
 * The forecast for the pictures of one diagram, one after another.
 *
 * The lines between nodes are laid one after another, the short ones first, each by the simple way
 * that costs least beside those already laid, and then each once more beside all the others, like
 * the drawing lays its rails. Counted are their length and turns, the nodes they still meet, how
 * often two without a common end cross and run side by side, and the nodes where the flow turns. The
 * weights are near those that foretold `readingCost` best on 14,000 drawn pictures of 265 diagrams; a
 * crossing weighs more, as moves chosen by the forecast would else pay for shorter lines with crossings.
 *
 * It only ranks the pictures of one diagram: those that read best by it are drawn, and the drawing
 * decides.
 *
 * It is asked for every picture the last moves finish, so it allocates nothing: the lines are numbers
 * from 0, the short ones first, and their ways numbers from 0 in the order they are looked at, each with
 * its values in the arrays below, filled again for every picture.
 */
class Forecast {
  /** The nodes from top to bottom and from left to right, and the places of each order. */
  private readonly down: Int32Array;
  private readonly downY: Float64Array;
  private readonly downX: Float64Array;
  private readonly across: Int32Array;
  private readonly acrossX: Float64Array;
  private readonly acrossY: Float64Array;
  private nNodes = 0;
  /** The left and top of each box; for a node, the middle of its station is at a fixed distance. */
  private readonly left: Float64Array;
  private readonly top: Float64Array;

  // The lines: their ends, (ax, ay) to (bx, by), whether they are of the flow, and their ways.
  private readonly u: Int32Array;
  private readonly v: Int32Array;
  private readonly flow: Uint8Array;
  private readonly ax: Float64Array;
  private readonly ay: Float64Array;
  private readonly bx: Float64Array;
  private readonly by: Float64Array;
  private readonly span: Float64Array;
  /** The first way of each kind a line has (-1: not looked at yet), and their number. */
  private readonly kindAt: Int32Array;
  private readonly kindSize: Uint8Array;
  /** The way a line is laid by. */
  private readonly laid: Int32Array;
  /**
   * The box around that way, wider by as much as two lines that run side by side stand apart: only
   * ways that come as near can have anything in common. A line not laid yet comes near none.
   */
  private readonly x1: Float64Array;
  private readonly y1: Float64Array;
  private readonly x2: Float64Array;
  private readonly y2: Float64Array;
  /** The lines that can come near the one being laid (`nNear` of them). */
  private readonly near: Int32Array;
  private nNear = 0;

  // The ways: what their length and turns cost, the nodes they meet (-1 until they are counted), and
  // the box around them.
  private nWays = 0;
  private readonly cost: Float64Array;
  private readonly length: Float64Array;
  private readonly met: Int32Array;
  private readonly wx1: Float64Array;
  private readonly wy1: Float64Array;
  private readonly wx2: Float64Array;
  private readonly wy2: Float64Array;
  /** The headings a way leaves by and arrives by. */
  private readonly leaves: Uint8Array;
  private readonly arrives: Uint8Array;
  private readonly pieces: Uint8Array;
  // Piece k of way w at `PIECES * w + k`: whether it is level, where it lies, and from where to where.
  private readonly level: Uint8Array;
  private readonly at: Float64Array;
  private readonly lo: Float64Array;
  private readonly hi: Float64Array;
  /** The ways of one kind of a line, those that cost least first: numbers of ways. */
  private readonly inOrder: Int32Array;

  /** What the last two ways compared have in common: where they cross, and where they run side by side. */
  private crossed = 0;
  private beside = 0;

  /** For each node, the headings lines of the flow come in by, and those they lead on by. */
  private readonly comesIn: Uint8Array;
  private readonly leadsOn: Uint8Array;

  constructor(private readonly m: Model) {
    const { n } = m;
    const lines = Math.max(1, m.edges.length);
    const ways = WAYS * lines;
    const boxes = (): Float64Array => new Float64Array(n);
    const perLine = (): Float64Array => new Float64Array(lines);
    const perWay = (): Float64Array => new Float64Array(ways);
    this.down = new Int32Array(n);
    this.downY = boxes();
    this.downX = boxes();
    this.across = new Int32Array(n);
    this.acrossX = boxes();
    this.acrossY = boxes();
    this.left = boxes();
    this.top = boxes();
    this.u = new Int32Array(lines);
    this.v = new Int32Array(lines);
    this.flow = new Uint8Array(lines);
    this.ax = perLine();
    this.ay = perLine();
    this.bx = perLine();
    this.by = perLine();
    this.span = perLine();
    this.kindAt = new Int32Array(KINDS * lines);
    this.kindSize = new Uint8Array(KINDS * lines);
    this.laid = new Int32Array(lines);
    this.x1 = perLine();
    this.y1 = perLine();
    this.x2 = perLine();
    this.y2 = perLine();
    this.near = new Int32Array(lines);
    this.cost = perWay();
    this.length = perWay();
    this.met = new Int32Array(ways);
    this.wx1 = perWay();
    this.wy1 = perWay();
    this.wx2 = perWay();
    this.wy2 = perWay();
    this.leaves = new Uint8Array(ways);
    this.arrives = new Uint8Array(ways);
    this.pieces = new Uint8Array(ways);
    this.level = new Uint8Array(PIECES * ways);
    this.at = new Float64Array(PIECES * ways);
    this.lo = new Float64Array(PIECES * ways);
    this.hi = new Float64Array(PIECES * ways);
    this.inOrder = new Int32Array(ways);
    this.comesIn = new Uint8Array(n);
    this.leadsOn = new Uint8Array(n);
  }

  /** What the drawn lines of `layout` are foretold to ask. */
  asks(layout: Layout, w: FlowParams['estimate']): number {
    this.setNodes(layout);
    let length = 0;
    const lines = this.setLines(layout, (span) => {
      length += span;
    });
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < lines; i++) this.lay(i, lines);

    const { laid, comesIn, leadsOn, x1, y1, x2, y2 } = this;
    let turns = 0;
    let meets = 0;
    let crossed = 0;
    let beside = 0;
    for (let i = 0; i < lines; i++) {
      const way = laid[i] as number;
      const u = this.u[i] as number;
      const v = this.v[i] as number;
      length += this.length[way] as number;
      const turned = (this.pieces[way] as number) - 1;
      // a turn beyond the second counts twice, as on the drawn lines (`RailMeasure.railWinds`)
      turns += turned + Math.max(0, turned - 2);
      meets += this.met[way] as number;
      if (this.flow[i]) {
        leadsOn[u] = (leadsOn[u] as number) | (this.leaves[way] as number);
        comesIn[v] = (comesIn[v] as number) | (this.arrives[way] as number);
      }
      const left = this.wx1[way] as number;
      const top = this.wy1[way] as number;
      const right = this.wx2[way] as number;
      const bottom = this.wy2[way] as number;
      for (let j = i + 1; j < lines; j++) {
        if ((x1[j] as number) >= right || (x2[j] as number) <= left) continue;
        if ((y1[j] as number) >= bottom || (y2[j] as number) <= top || this.share(i, j)) continue;
        this.compare(way, j);
        crossed += this.crossed;
        beside += this.beside;
      }
    }
    let flowTurns = 0;
    for (let i = 0; i < this.nNodes; i++) {
      const b = this.down[i] as number;
      const inward = comesIn[b] as number;
      const onward = leadsOn[b] as number;
      if (inward && onward && (inward & onward) === 0) flowTurns++;
      comesIn[b] = 0;
      leadsOn[b] = 0;
    }
    return (
      (w.length * length) / UNIT +
      w.turn * turns +
      w.met * meets +
      w.crossed * crossed +
      w.beside * beside +
      w.flowTurn * flowTurns
    );
  }

  /** Notes where the nodes stand, in both orders. */
  private setNodes(layout: Layout): void {
    const { m, left, top, down, downX, downY, across, acrossX, acrossY } = this;
    let n = 0;
    for (let b = 1; b < m.n; b++) {
      if (m.isGroup[b]) continue;
      const r = layout.nodes[m.ids[b] as string];
      if (!r) continue;
      left[b] = r.x + (r.width - NW) / 2;
      top[b] = r.y;
      down[n] = b;
      across[n++] = b;
    }
    sortIdxByKey(down, n, top);
    sortIdxByKey(across, n, left);
    for (let i = 0; i < n; i++) {
      const d = down[i] as number;
      const a = across[i] as number;
      downY[i] = top[d] as number;
      downX[i] = left[d] as number;
      acrossX[i] = left[a] as number;
      acrossY[i] = top[a] as number;
    }
    this.nNodes = n;
  }

  /**
   * Notes the lines between two nodes, the short ones first, none of them laid yet; returns their
   * number. A line that ends at a group is only given to `other`, with how far apart its ends are.
   */
  private setLines(layout: Layout, other: (span: number) => void): number {
    const { m, span } = this;
    const ends: Array<[number, number, number, number, number]> = [];
    for (const [ei, { u, v }] of m.edges.entries()) {
      const a = (m.isGroup[u] ? layout.groups : layout.nodes)[m.ids[u] as string];
      const b = (m.isGroup[v] ? layout.groups : layout.nodes)[m.ids[v] as string];
      if (!a || !b) continue;
      const ax = a.x + a.width / 2;
      const ay = m.isGroup[u] ? a.y + a.height / 2 : a.y + CY;
      const bx = b.x + b.width / 2;
      const by = m.isGroup[v] ? b.y + b.height / 2 : b.y + CY;
      const far = Math.abs(ax - bx) + Math.abs(ay - by);
      if (m.isGroup[u] || m.isGroup[v]) {
        other(far);
        continue;
      }
      span[ends.length] = far;
      ends.push([ei, ax, ay, bx, by]);
    }
    const order = ends.map((_, i) => i).sort((i, j) => (span[i] as number) - (span[j] as number));
    const sorted = order.map((i) => span[i] as number);
    for (const [i, at] of order.entries()) {
      const [ei, ax, ay, bx, by] = ends[at] as [number, number, number, number, number];
      const { u, v, kind } = m.edges[ei] as Model['edges'][number];
      this.u[i] = u;
      this.v[i] = v;
      this.flow[i] = kind === 0 ? 1 : 0;
      this.ax[i] = ax;
      this.ay[i] = ay;
      this.bx[i] = bx;
      this.by[i] = by;
      span[i] = sorted[i] as number;
      this.x1[i] = Number.POSITIVE_INFINITY;
    }
    this.laid.fill(-1, 0, ends.length);
    this.kindAt.fill(-1, 0, KINDS * ends.length);
    this.nWays = 0;
    return ends.length;
  }

  private share(i: number, j: number): boolean {
    const { u, v } = this;
    return u[i] === u[j] || u[i] === v[j] || v[i] === u[j] || v[i] === v[j];
  }

  /** Adds a way through these corners, from (ax, ay) on: x, y, x, y, … */
  private add(ax: number, ay: number, corners: readonly number[]): void {
    const { level, at, lo, hi } = this;
    const way = this.nWays++;
    const n = corners.length / 2;
    let x = ax;
    let y = ay;
    let length = 0;
    let x1 = ax;
    let y1 = ay;
    let x2 = ax;
    let y2 = ay;
    for (let k = 0; k < n; k++) {
      const nx = corners[2 * k] as number;
      const ny = corners[2 * k + 1] as number;
      const piece = PIECES * way + k;
      const isLevel = y === ny;
      level[piece] = isLevel ? 1 : 0;
      at[piece] = isLevel ? y : x;
      lo[piece] = isLevel ? Math.min(x, nx) : Math.min(y, ny);
      hi[piece] = isLevel ? Math.max(x, nx) : Math.max(y, ny);
      length += Math.abs(nx - x) + Math.abs(ny - y);
      const heading = isLevel ? (x < nx ? RIGHT : LEFT) : y < ny ? DOWN : UP;
      if (k === 0) this.leaves[way] = heading;
      this.arrives[way] = heading;
      x = nx;
      y = ny;
      x1 = Math.min(x1, x);
      y1 = Math.min(y1, y);
      x2 = Math.max(x2, x);
      y2 = Math.max(y2, y);
    }
    this.pieces[way] = n;
    this.length[way] = length;
    this.cost[way] = (CHOOSE.length * length) / UNIT + CHOOSE.turn * (n - 1);
    this.met[way] = -1;
    this.wx1[way] = x1;
    this.wy1[way] = y1;
    this.wx2[way] = x2;
    this.wy2[way] = y2;
  }

  /**
   * The ways of line i of one kind, as a stretch of `inOrder`, those that cost least first: 0 straight, or
   * with one turn; 1 with two turns, between its ends; 2 beside both its ends; 3 round a corner, above
   * or below one of its ends and on a side of the other. Each way of a kind costs more than any of the
   * kinds before, 3 apart.
   */
  private waysOf(i: number, kind: number): void {
    const ax = this.ax[i] as number;
    const ay = this.ay[i] as number;
    const bx = this.bx[i] as number;
    const by = this.by[i] as number;
    const dx = Math.abs(bx - ax);
    const dy = Math.abs(by - ay);
    const overY = (y: number): void => this.add(ax, ay, [ax, y, bx, y, bx, by]);
    const overX = (x: number): void => this.add(ax, ay, [x, ay, x, by, bx, by]);
    const first = this.nWays;
    if (kind === 0) {
      if (dy <= 4) this.add(ax, ay, [bx, ay]);
      else if (dx <= 4) this.add(ax, ay, [ax, by]);
      else {
        this.add(ax, ay, [bx, ay, bx, by]);
        this.add(ax, ay, [ax, by, bx, by]);
      }
    } else if (kind === 1 && dy > 4 && dx > 4) {
      // Where there is room between the ends, there is also a way just past either of them.
      overX((ax + bx) / 2);
      if (dx > PITCH + 48) {
        const past = Math.sign(bx - ax) * ASIDE;
        overX(ax + past);
        overX(bx - past);
      }
      overY((ay + by) / 2);
      if (dy > 260) {
        const past = Math.sign(by - ay) * ASIDE;
        overY(ay + past);
        overY(by - past);
      }
    } else if (kind === 2) {
      if (dx > 4) {
        overY(Math.min(ay, by) - ASIDE);
        overY(Math.max(ay, by) + ASIDE);
      }
      if (dy > 4) {
        overX(Math.min(ax, bx) - ASIDE);
        overX(Math.max(ax, bx) + ASIDE);
      }
    } else if (kind === ROUND) {
      for (const x of [-ASIDE, ASIDE]) {
        for (const y of [-ASIDE, ASIDE]) {
          this.add(ax, ay, [ax, ay + y, bx + x, ay + y, bx + x, by, bx, by]);
          this.add(ax, ay, [ax + x, ay, ax + x, by + y, bx, by + y, bx, by]);
        }
      }
    }
    const { inOrder, cost } = this;
    for (let way = first; way < this.nWays; way++) {
      let k = way;
      for (; k > first && (cost[inOrder[k - 1] as number] as number) > (cost[way] as number); k--)
        inOrder[k] = inOrder[k - 1] as number;
      inOrder[k] = way;
    }
    this.kindAt[KINDS * i + kind] = first;
    this.kindSize[KINDS * i + kind] = this.nWays - first;
  }

  /** Lays line i by the way that costs least beside the lines laid so far. */
  private lay(i: number, lines: number): void {
    this.setNear(i, lines);
    if ((this.laid[i] as number) < 0) {
      this.waysOf(i, 0);
      this.laid[i] = this.inOrder[this.kindAt[KINDS * i] as number] as number;
    }
    const { cost, inOrder, kindAt, kindSize } = this;
    const simple = (CHOOSE.length * (this.span[i] as number)) / UNIT;
    let best = this.laid[i] as number;
    let least = this.costOf(i, best, Number.POSITIVE_INFINITY);
    for (let kind = 0; kind < KINDS; kind++) {
      // No way of a kind costs less than this: not looked at where none can do better.
      const floor = simple + CHOOSE.turn * (LEAST_TURNS[kind] as number);
      if (kind === ROUND ? least <= floor : least < floor - 1e-9) break;
      const slot = KINDS * i + kind;
      if ((kindAt[slot] as number) < 0) this.waysOf(i, kind);
      const from = kindAt[slot] as number;
      const to = from + (kindSize[slot] as number);
      for (let k = from; k < to; k++) {
        const way = inOrder[k] as number;
        if ((cost[way] as number) >= least) break;
        if (way === best) continue;
        const c = this.costOf(i, way, least);
        if (c >= least) continue;
        least = c;
        best = way;
      }
    }
    this.laid[i] = best;
    this.x1[i] = (this.wx1[best] as number) - BESIDE;
    this.y1[i] = (this.wy1[best] as number) - BESIDE;
    this.x2[i] = (this.wx2[best] as number) + BESIDE;
    this.y2[i] = (this.wy2[best] as number) + BESIDE;
  }

  /** Lists the lines laid so far that any way of line i can come near: none leads further than `ASIDE` past its ends. */
  private setNear(i: number, lines: number): void {
    const { near, x1, y1, x2, y2 } = this;
    const ax = this.ax[i] as number;
    const ay = this.ay[i] as number;
    const bx = this.bx[i] as number;
    const by = this.by[i] as number;
    const left = Math.min(ax, bx) - ASIDE;
    const right = Math.max(ax, bx) + ASIDE;
    const top = Math.min(ay, by) - ASIDE;
    const bottom = Math.max(ay, by) + ASIDE;
    let n = 0;
    for (let j = 0; j < lines; j++) {
      if ((x1[j] as number) >= right || (x2[j] as number) <= left) continue;
      if ((y1[j] as number) >= bottom || (y2[j] as number) <= top || j === i) continue;
      near[n++] = j;
    }
    this.nNear = n;
  }

  /** What a way of line i costs beside the lines laid so far; worked out to the end only where it is below `least`. */
  private costOf(i: number, way: number, least: number): number {
    const { near, nNear, x1, y1, x2, y2 } = this;
    if ((this.met[way] as number) < 0)
      this.met[way] = this.meets(way, this.u[i] as number, this.v[i] as number);
    let cost = (this.cost[way] as number) + CHOOSE.met * (this.met[way] as number);
    const left = this.wx1[way] as number;
    const top = this.wy1[way] as number;
    const right = this.wx2[way] as number;
    const bottom = this.wy2[way] as number;
    for (let k = 0; k < nNear && cost < least; k++) {
      const j = near[k] as number;
      if ((x1[j] as number) >= right || (x2[j] as number) <= left) continue;
      if ((y1[j] as number) >= bottom || (y2[j] as number) <= top) continue;
      this.compare(way, j);
      if (this.crossed === 0 && this.beside === 0) continue;
      cost += this.share(i, j)
        ? CHOOSE.shared * this.crossed
        : CHOOSE.crossed * this.crossed + CHOOSE.beside * this.beside;
    }
    return cost;
  }

  /** Notes what way `way` and the one line j is laid by have in common (`crossed`, `beside`). */
  private compare(way: number, j: number): void {
    const { level, at, lo, hi } = this;
    const end = PIECES * way + (this.pieces[way] as number);
    const other = this.laid[j] as number;
    const from = PIECES * other;
    const to = from + (this.pieces[other] as number);
    const left = this.x1[j] as number;
    const right = this.x2[j] as number;
    const top = this.y1[j] as number;
    const bottom = this.y2[j] as number;
    let crossed = 0;
    let beside = 0;
    for (let a = PIECES * way; a < end; a++) {
      const aLevel = level[a] as number;
      const aAt = at[a] as number;
      const a1 = lo[a] as number;
      const a2 = hi[a] as number;
      // Most pieces stay clear of the other way as a whole.
      if (aLevel === 1) {
        if (aAt <= top || aAt >= bottom || a1 >= right || a2 <= left) continue;
      } else if (aAt <= left || aAt >= right || a1 >= bottom || a2 <= top) continue;
      for (let b = from; b < to; b++) {
        const bAt = at[b] as number;
        if (aLevel !== level[b]) {
          if (bAt <= a1 + 2 || bAt >= a2 - 2) continue;
          if (aAt > (lo[b] as number) + 2 && aAt < (hi[b] as number) - 2) crossed++;
        } else if (aAt - bAt < BESIDE && bAt - aAt < BESIDE) {
          const b1 = lo[b] as number;
          const b2 = hi[b] as number;
          if ((a2 < b2 ? a2 : b2) - (a1 > b1 ? a1 : b1) > 12) beside++;
        }
      }
    }
    this.crossed = crossed;
    this.beside = beside;
  }

  /** The nodes other than the ends of its line, u and v, that a way runs over. */
  private meets(way: number, u: number, v: number): number {
    const { down, downX, downY, across, acrossX, acrossY } = this;
    const end = PIECES * way + (this.pieces[way] as number);
    let n = 0;
    for (let k = PIECES * way; k < end; k++) {
      const at = this.at[k] as number;
      const lo = this.lo[k] as number;
      const hi = this.hi[k] as number;
      if (this.level[k]) {
        for (let i = firstAbove(downY, this.nNodes, at - CY - 44); i < this.nNodes; i++) {
          if ((downY[i] as number) >= at - CY + 44) break;
          const left = downX[i] as number;
          if (left + NW > lo + 8 && left < hi - 8 && down[i] !== u && down[i] !== v) n++;
        }
      } else {
        for (let i = firstAbove(acrossX, this.nNodes, at - NW / 2 - 40); i < this.nNodes; i++) {
          if ((acrossX[i] as number) >= at - NW / 2 + 40) break;
          const top = acrossY[i] as number;
          if (top + 100 > lo + 8 && top < hi - 8 && across[i] !== u && across[i] !== v) n++;
        }
      }
    }
    return n;
  }
}

/** Where the first of the `n` sorted numbers above `from` stands. */
function firstAbove(sorted: Float64Array, n: number, from: number): number {
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((sorted[mid] as number) <= from) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const forecasts = new WeakMap<Model, Forecast>();

/** What the drawn lines of a finished picture of `m` are foretold to ask of its reader (`Forecast`). */
export function estimate(m: Model, layout: Layout, w: FlowParams['estimate']): number {
  let forecast = forecasts.get(m);
  if (!forecast) {
    forecast = new Forecast(m);
    forecasts.set(m, forecast);
  }
  return forecast.asks(layout, w);
}
