/**
 * What a packed arrangement costs the search (`Costs.cost`): the room it takes, how long and how
 * unnatural its lines are, what stands in their way, and how often they cross.
 *
 * - The cost is added up from what is quick to work out to what is slow, and given up (infinity) as
 *   soon as it passes the cost to beat: right only while no term is negative. With `verifyCaches`
 *   (tests), each cost given up is worked out to its end, and must lie above.
 * - What depends on the places of the nodes alone (what stands in the way of the lines, their
 *   crossings, the ways of the lines back: `ways`) is kept while no node has moved since the last cost
 *   of the same subtree (`lastCostValid`, `lastCostS`): a fast `solve` clears that where one moves or
 *   the boxes differ, and the full rules always. A line that turns between rows (`curHasSweepTurn`)
 *   stops the reuse.
 * - The order of the lines of the last cost (`ordBuf`, `lastSegS`, `lastSegN`) is only where the next
 *   sort starts: any order is right, the speed depends on it.
 * - The costs a start may change (`Start`) are switched while a picture is made: read them where they
 *   are used, never once ahead.
 */
import type { Model } from './model';
import { insertionSortIdxBounded, quicksortIdx, sortIdxByKey } from './order';
import { type EngineOptions, Packing } from './packing';
import type { FlowParams } from './params';
import * as P from './params';

// Module copies of the constants the inner loops read. Read as imports, they made the search about a
// fifth slower where the code runs unbundled, as in the tests and in measurements; bundled code
// (preview, CLI) is the same either way.
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const CY = P.CY;
const LEFT = P.LEFT;
const NH = P.NH;
const NW = P.NW;
const BODY = P.BODY;
/** What of its cell, on each side, a node leaves free for the lines that lead past it. */
const ASIDE = NW / 2 - BODY;
const RIGHT = P.RIGHT;

/** The bits of `Model.subtreeEdgeMask` for a line between two nodes, neither of them the box of both. */
const BOTH_NODES = 19;

export class Costs extends Packing {
  private readonly areaBuf: Float64Array;
  /**
   * While `cost` runs: the ways lines of the flow come in at each node (1 across, 2 down) and lead
   * on from it (4, 8), and the nodes with any. All zero between two costs.
   */
  private readonly wayBuf: Uint8Array;
  private readonly wayNodes: Int32Array;
  /** The lines of the last cost that are judged as straight ones, each from its left end to its right. */
  private readonly segMinX: Float64Array;
  private readonly segAy: Float64Array;
  private readonly segBy: Float64Array;
  private readonly segMaxX: Float64Array;
  /** The same in the order of their left ends, for `crossings`. */
  private readonly ordBuf: Int32Array;
  private readonly pMinX: Float64Array;
  private readonly pMaxX: Float64Array;
  private readonly pMinY: Float64Array;
  private readonly pMaxY: Float64Array;
  private readonly pAy: Float64Array;
  private readonly pBy: Float64Array;
  private readonly pDx: Float64Array;
  private readonly pDy: Float64Array;
  private readonly pC: Float64Array;
  private lastSegS = -1;
  private lastSegN = -1;
  private lastCostS = -1;
  /**
   * Of the last cost: how much stands in the way of the lines, counted for `block`, how often they
   * cross, and what the lines back cost besides their length (`roundabout`).
   */
  private readonly ways = { blocks: 0, crossings: 0, back: 0 };
  /** The lines back of the last cost. */
  private readonly backBuf: Int32Array;
  /**
   * How much lower one end of a line is packed than the other for the room its own loop needs above
   * it. `finish` sets the two level, so a line that rises by no more than this is judged level.
   */
  private readonly lower: Float64Array;

  constructor(m: Model, prm: FlowParams, options?: EngineOptions) {
    super(m, prm, options);
    const n = m.n;
    const maxE = Math.max(1, m.edges.length);
    this.lower = Float64Array.from(m.edges, (e) =>
      Math.abs((m.loop[e.u] as number) - (m.loop[e.v] as number)),
    );
    this.areaBuf = new Float64Array(n);
    this.wayBuf = new Uint8Array(n);
    this.wayNodes = new Int32Array(n);
    this.ordBuf = new Int32Array(maxE);
    this.segMinX = new Float64Array(maxE);
    this.segAy = new Float64Array(maxE);
    this.segBy = new Float64Array(maxE);
    this.segMaxX = new Float64Array(maxE);
    this.pMinX = new Float64Array(maxE);
    this.pMaxX = new Float64Array(maxE);
    this.pMinY = new Float64Array(maxE);
    this.pMaxY = new Float64Array(maxE);
    this.pAy = new Float64Array(maxE);
    this.pBy = new Float64Array(maxE);
    this.pDx = new Float64Array(maxE);
    this.pDy = new Float64Array(maxE);
    this.pC = new Float64Array(maxE);
    this.backBuf = new Int32Array(maxE);
  }

  /**
   * What a line costs for its direction: `dx`, `dy` from the station it starts from to that it ends
   * at, `r` how the two boxes it joins stand to each other. See `FlowParams.ahead`.
   */
  directionCost(ei: number, dx: number, dy: number, r: number): number {
    if (this.free[ei]) return 0;
    const back = dx < -8;
    if (!back && r !== BELOW) return 0;
    const { m, prm } = this;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const kind = m.eKind[ei] as number;
    if (prm.ahead > 0 && kind !== 3) {
      if (m.eWork[ei] === 0) return 0;
      // A line that leads down pays for its direction only. A pitch to the right is where the rules
      // across put the end of one that leads up.
      if (r !== ABOVE && (back || dx < px / 2))
        return this.astrayCost(kind, back ? -dx / px : Math.abs(dy) / py);
    }
    let cost = 0;
    if (back) cost += prm.leftFix + (prm.leftPer * -dx) / px;
    if (r === BELOW) cost += prm.upFix + (prm.upPer * Math.abs(dy)) / py;
    return kind === 0 ? cost : prm.staticDir * cost;
  }

  /** What a line pays that stands against the rule of the arrows, `far` pitches from its start. */
  private astrayCost(kind: number, far: number): number {
    const { ahead, aheadFix, aheadPer, aheadStatic } = this.prm;
    return ahead * (kind === 0 ? 1 : aheadStatic) * (aheadFix + aheadPer * far);
  }

  /**
   * What the subtree of s costs, after solve(s). Lines that leave the subtree are judged where the box
   * that holds both their ends is. Where it costs more than `cutoff`, the cost a caller has to beat,
   * it may be given up: infinity.
   */
  cost(s: number, cutoff = Number.POSITIVE_INFINITY): number {
    const { prm, ways } = this;
    const room = this.roomCost(s);
    if (room > cutoff) return this.giveUp(s, cutoff);
    const total = this.lengthCost(s, room, cutoff);
    if (total > cutoff) return this.giveUp(s, cutoff);
    if (!this.lastCostValid || this.lastCostS !== s || this.curHasSweepTurn) {
      // How many more there may be of each: counted a little further, as the division is not exact.
      const most = (each: number, left: number): number => left / each + 1e-6;
      const lines = this.straightLines(s, most(prm.block, cutoff - total));
      const blocked = total + prm.block * ways.blocks;
      if (blocked > cutoff) return this.giveUp(s, cutoff);
      ways.crossings =
        prm.cross > 0 ? this.crossings(s, lines.across, most(prm.cross, cutoff - blocked)) : 0;
      if (blocked + prm.cross * ways.crossings > cutoff) return this.giveUp(s, cutoff);
      ways.back =
        lines.back > 0
          ? this.roundabout(lines.back, lines.across, prm.cross > 0 && lines.across >= 2)
          : 0;
    }
    this.lastCostValid = this.lastSolveFast && !this.curHasSweepTurn;
    this.lastCostS = s;
    return total + prm.block * ways.blocks + prm.cross * ways.crossings + ways.back;
  }

  /** What `cost` returns where it gives up: what it worked out is not kept for the next one. */
  private giveUp(s: number, cutoff: number): number {
    this.lastCostValid = false;
    if (this.verifyCaches) {
      const whole = this.cost(s);
      this.lastCostValid = false;
      if (whole <= cutoff) {
        const box = this.m.ids[s] || 'the diagram';
        throw new Error(`the cost of ${box} was given up at ${cutoff}, but it is ${whole}`);
      }
    }
    return Number.POSITIVE_INFINITY;
  }

  /** The room the subtree of s takes, its shape, and groups drawn alike that do not stand as they are to. */
  private roomCost(s: number): number {
    const { prm, gx, gr, gy, gb } = this;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const w = (gr[s] as number) - (gx[s] as number);
    const h = (gb[s] as number) - (gy[s] as number);
    let total =
      (prm.dead * this.unusedRoom(s)) / (px * py) + prm.area * (w / px + (prm.mu * h) / py);
    if (s === 0) {
      if (h > 0 && w > prm.fitW && w / h > prm.wide) total += prm.strip * (w / h - prm.wide);
      if (w > 0 && h > 1.2 * prm.fitH && h / w > prm.tall)
        total += prm.strip * 3 * (h / w - prm.tall);
    }
    // Groups written `like` one another stand one above the other, the first on top. They are set in
    // line afterwards: what stands beside one of them only pushes all aside.
    if (prm.likeStack > 0) {
      for (const [a, b] of this.alike) {
        if (!this.has(a) || !this.has(b)) continue;
        if (this.rel(a, b) !== ABOVE) total += prm.likeStack;
        else total += Math.abs((gx[a] as number) - (gx[b] as number)) / px;
      }
      // Two piles of one box that cannot both be columns break the rule as well.
      if (this.pilePairs.length > 0) total += prm.likeStack * this.crossed((b) => this.has(b));
    }
    return total;
  }

  /** The room inside the boxes of the subtree of s that nothing in them takes. */
  private unusedRoom(s: number): number {
    if (!this.lastSolveFast) return this.deadRoom(s);
    if (this.listLen <= 1) return 0;
    // After a fast solve every side is a whole number, so the sums below are exact in any order:
    // the room of each box less that of its children adds up to the subtree's own room less its
    // nodes and its empty groups (`deadRoom` adds it up box by box).
    const { gx, gr, gy, gb } = this;
    const room = (b: number): number =>
      ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
    let dead = room(s) - this.listNodes * (NW * NH);
    for (let i = 0; i < this.nEmpty; i++) dead -= room(this.emptyBuf[i] as number);
    if (this.verifyCaches && dead !== this.deadRoom(s))
      throw new Error(
        `the unused room of ${this.m.ids[s]} is ${dead}, box by box ${this.deadRoom(s)}`,
      );
    return dead;
  }

  /**
   * `total`, and how long the lines of the subtree of s are, what they pay for their direction, and
   * the nodes where the flow turns. Not worked out to the end where that passes `cutoff`.
   */
  private lengthCost(s: number, from: number, cutoff: number): number {
    let total = from;
    const m = this.m;
    const prm = this.prm;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const { eU, eV, eCu, eCv, eKind, eWork, eW } = m;
    const { gx, gr, gy, gb, memb, pp, pm, lower, sweepTurnMark } = this;
    const way = this.wayBuf;
    const wayNodes = this.wayNodes;
    let nWay = 0;
    const subEdges = m.subtreeEdges[s] as Int32Array;
    const subMask = m.subtreeEdgeMask[s] as Uint8Array;
    // An end inside `s` is in `memb` when every box of `s` was listed (`fillBoxes`).
    const allListed = this.allListed;
    const mId = this.membId;
    const swStamp = this.sweepStamp;
    const hasTurn = this.curHasSweepTurn;
    const ahead = prm.ahead > 0;
    const mu = prm.mu;
    for (let si = 0; si < subEdges.length && total <= cutoff; si++) {
      const ei = subEdges[si] as number;
      const mask = subMask[si] as number;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      const turn = hasTurn && sweepTurnMark[ei] === swStamp;
      if (mask === BOTH_NODES) {
        if (!allListed && (memb[u] !== mId || memb[v] !== mId)) continue;
        const kind = eKind[ei] as number;
        const cu = eCu[ei] as number;
        const cv = eCv[ei] as number;
        const r =
          (pp[cu] as number) < (pp[cv] as number)
            ? (pm[cu] as number) < (pm[cv] as number)
              ? LEFT
              : ABOVE
            : (pm[cv] as number) < (pm[cu] as number)
              ? RIGHT
              : BELOW;
        if (kind === 0) {
          const bit = r === ABOVE || r === BELOW ? 2 : 1;
          if (way[u] === 0) wayNodes[nWay++] = u;
          way[u] = (way[u] as number) | (bit << 2);
          if (way[v] === 0) wayNodes[nWay++] = v;
          way[v] = (way[v] as number) | bit;
        }
        const dx = (gx[v] as number) - (gx[u] as number);
        const dy = (gy[v] as number) - (gy[u] as number);
        total +=
          (eW[ei] as number) *
          ((turn ? 0 : Math.abs(dx)) / px +
            (Math.abs(dy) <= (lower[ei] as number) ? 0 : (mu * Math.abs(dy)) / py));
        if (kind !== 1 && !turn) total += this.directionCost(ei, dx, dy, r);
        continue;
      }
      // At least one end is a group or outside s.
      if ((mask & 3) !== 3) continue;
      if (!allListed && (memb[u] !== mId || memb[v] !== mId)) continue;
      const uGrp = (mask & 4) !== 0;
      const vGrp = (mask & 8) !== 0;
      const ux = uGrp ? ((gx[u] as number) + (gr[u] as number)) / 2 : (gx[u] as number) + NW / 2;
      const uy = uGrp ? ((gy[u] as number) + (gb[u] as number)) / 2 : (gy[u] as number) + CY;
      const vx = vGrp ? ((gx[v] as number) + (gr[v] as number)) / 2 : (gx[v] as number) + NW / 2;
      const vy = vGrp ? ((gy[v] as number) + (gb[v] as number)) / 2 : (gy[v] as number) + CY;
      // A line with a group at an end: its length counts, and for a line of the flow whether it
      // stands against the rule of the arrows, read on the sides of the group (`leadsAstray`); not
      // what stands in its way. A static line meets the border of a group on whichever side is
      // nearest.
      const dx = vx - ux;
      const dy = vy - uy;
      const kind = eKind[ei] as number;
      if (ahead && kind === 0 && eWork[ei] === 1 && (mask & 16) !== 0 && !this.isTurn(ei)) {
        const back =
          (gr[v] as number) <= (gx[u] as number) + 1 && (gy[v] as number) < (gb[u] as number) - 1;
        const under = (gb[v] as number) <= (gy[u] as number) + 1;
        if (back) total += this.astrayCost(kind, -dx / px);
        else if (under && (gx[v] as number) < (gr[u] as number) - 1)
          total += this.astrayCost(kind, -dy / py);
      }
      total += (eW[ei] as number) * ((turn ? 0 : Math.abs(dx)) / px + (mu * Math.abs(dy)) / py);
    }
    for (let i = 0; i < nWay; i++) {
      const w = way[wayNodes[i] as number] as number;
      way[wayNodes[i] as number] = 0;
      if ((w & 3) !== 0 && w >> 2 !== 0 && (w & 3 & (w >> 2)) === 0) total += prm.flowTurn;
    }
    return total;
  }

  /**
   * Lists the lines between two nodes of the subtree of s: those judged as straight lines (`across`
   * of them, in the `seg` buffers), with what stands in their way (`ways.blocks`), and the lines
   * back (`back` of them, in `backBuf`). Not to the end where the blocks pass `most`.
   */
  private straightLines(s: number, most: number): { across: number; back: number } {
    this.ensureNodeIndex();
    const { m, ways, gx, gy, memb, segMinX, segAy, segMaxX, segBy, sweepTurnMark } = this;
    const { eU, eV, eBack } = m;
    const round = this.prm.round > 0 && m.hasBack;
    const fast = this.fastX && this.intGapY;
    const subEdges = m.subtreeEdges[s] as Int32Array;
    const subMask = m.subtreeEdgeMask[s] as Uint8Array;
    let across = 0;
    let back = 0;
    ways.blocks = 0;
    for (let si = 0; si < subEdges.length && ways.blocks <= most; si++) {
      if (subMask[si] !== BOTH_NODES) continue;
      const ei = subEdges[si] as number;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      if (!this.allListed && (memb[u] !== this.membId || memb[v] !== this.membId)) continue;
      if (this.curHasSweepTurn && sweepTurnMark[ei] === this.sweepStamp) continue;
      if (round && eBack[ei] === 1) {
        this.backBuf[back++] = ei;
        continue;
      }
      const ux = (gx[u] as number) + NW / 2;
      const uy = (gy[u] as number) + CY;
      const vx = (gx[v] as number) + NW / 2;
      const vy = (gy[v] as number) + CY;
      const hit = fast
        ? this.blockedFast(u, v, ux, uy, vx, vy)
        : this.blocked(u, v, ux, uy, vx, vy);
      if (hit > 0) ways.blocks += 1 + 0.25 * (hit - 1);
      const right = ux <= vx;
      segMinX[across] = right ? ux : vx;
      segAy[across] = right ? uy : vy;
      segMaxX[across] = right ? vx : ux;
      segBy[across] = right ? vy : uy;
      across++;
    }
    return { across, back };
  }

  /**
   * How often the first `ns` lines of the `seg` buffers cross one another: only pairs whose spans
   * across overlap are looked at. Not counted to the end where they pass `most`. Every place is a
   * whole number, so two that share an end are told exactly.
   */
  private crossings(s: number, ns: number, most: number): number {
    if (ns < 2) return 0;
    const { ordBuf: ord, segMinX, segAy, segMaxX, segBy } = this;
    if (ns === this.lastSegN && s === this.lastSegS) {
      if (!insertionSortIdxBounded(ord, ns, segMinX, 4 * ns)) {
        quicksortIdx(ord, 0, ns - 1, segMinX);
      }
    } else {
      for (let i = 0; i < ns; i++) ord[i] = i;
      sortIdxByKey(ord, ns, segMinX);
      this.lastSegS = s;
      this.lastSegN = ns;
    }
    const { pMinX, pMaxX, pMinY, pMaxY, pAy, pBy, pDx, pDy, pC } = this;
    for (let oi = 0; oi < ns; oi++) {
      const i = ord[oi] as number;
      const ax = segMinX[i] as number;
      const bx = segMaxX[i] as number;
      const ay = segAy[i] as number;
      const by = segBy[i] as number;
      const dx = bx - ax;
      const dy = by - ay;
      pMinX[oi] = ax;
      pMaxX[oi] = bx;
      pMinY[oi] = Math.min(ay, by);
      pMaxY[oi] = Math.max(ay, by);
      pAy[oi] = ay;
      pBy[oi] = by;
      pDx[oi] = dx;
      pDy[oi] = dy;
      pC[oi] = dy * ax - dx * ay;
    }
    let crossings = 0;
    for (let oi = 0; oi < ns - 1 && crossings <= most; oi++) {
      const amaxx = pMaxX[oi] as number;
      if ((pMinX[oi + 1] as number) >= amaxx) continue;
      const aminy = pMinY[oi] as number;
      const amaxy = pMaxY[oi] as number;
      const ax = pMinX[oi] as number;
      const ay = pAy[oi] as number;
      const by = pBy[oi] as number;
      const abx = pDx[oi] as number;
      const aby = pDy[oi] as number;
      if (aby === 0) {
        // Level (abx > 0, as the next one starts left of its end): what lies strictly on both sides
        // of it shares no end with it.
        for (let oj = oi + 1; oj < ns; oj++) {
          if ((pMinX[oj] as number) >= amaxx) break;
          if ((pMaxY[oj] as number) <= aminy || (pMinY[oj] as number) >= amaxy) continue;
          const cdy = pDy[oj] as number;
          const d3 = (pDx[oj] as number) * ay - cdy * ax + (pC[oj] as number);
          const d4 = d3 - cdy * abx;
          if (d3 * d4 < 0 && ++crossings > most) return crossings;
        }
        continue;
      }
      // Where two share an end, one of the products is 0.
      const cA = pC[oi] as number;
      const fast = this.lastSolveFast;
      let oj = oi + 1;
      if (fast) {
        for (; oj < ns; oj++) {
          const cx = pMinX[oj] as number;
          if (cx !== ax) break;
          if ((pMaxX[oj] as number) === amaxx) {
            if ((ay - (pAy[oj] as number)) * (by - (pBy[oj] as number)) < 0 && ++crossings > most)
              return crossings;
            continue;
          }
          if ((pMaxY[oj] as number) <= aminy || (pMinY[oj] as number) >= amaxy) continue;
          const d1 = abx * ((pAy[oj] as number) - ay);
          const d2 = abx * (pBy[oj] as number) - aby * (pMaxX[oj] as number) + cA;
          if (d1 * d2 >= 0) continue;
          const cdx = pDx[oj] as number;
          const cdy = pDy[oj] as number;
          const cC = pC[oj] as number;
          const d3 = cdx * ay - cdy * ax + cC;
          const d4 = cdx * by - cdy * amaxx + cC;
          if (d3 * d4 < 0 && ++crossings > most) return crossings;
        }
      }
      for (; oj < ns; oj++) {
        const cx = pMinX[oj] as number;
        if (cx >= amaxx) break;
        if ((pMaxY[oj] as number) <= aminy || (pMinY[oj] as number) >= amaxy) continue;
        const d1 = abx * (pAy[oj] as number) - aby * cx + cA;
        const d2 = abx * (pBy[oj] as number) - aby * (pMaxX[oj] as number) + cA;
        if (d1 * d2 >= 0) continue;
        const cdx = pDx[oj] as number;
        const cdy = pDy[oj] as number;
        const cC = pC[oj] as number;
        const d3 = cdx * ay - cdy * ax + cC;
        const d4 = cdx * by - cdy * amaxx + cC;
        if (d3 * d4 < 0 && ++crossings > most) return crossings;
      }
    }
    return crossings;
  }

  /**
   * What the lines back cost besides their length, for `cost`: what they run through (`block`) and
   * the lines they cross (`cross`).
   *
   * A line of the flow mostly joins neighbours and is drawn straight, so it is judged as a straight
   * line. A line back leads over several stages of the flow, whose boxes stand in its way, and is
   * drawn round them. So it is judged the way that costs least: straight or with one turn, over
   * the upper of its ends, or under the lower.
   */
  private roundabout(nBack: number, ns: number, sorted: boolean): number {
    const { m, prm, gx, gy, segMinX, segAy, segBy, segMaxX, pMinX, pMaxX, pMinY, pMaxY, pAy, pBy } =
      this;
    const py = NH + prm.gapFlowY;
    /** The lines of the flow and the static ones that a stretch across at height y crosses. */
    const across = (y: number, x0: number, x1: number, maxCr: number): number => {
      if (maxCr <= 0) return 0;
      let c = 0;
      if (sorted) {
        for (let i = 0; i < ns; i++) {
          const ax = pMinX[i] as number;
          if (ax >= x1) break;
          const bx = pMaxX[i] as number;
          if (bx <= x0) continue;
          const ay = pAy[i] as number;
          const by = pBy[i] as number;
          if ((ay <= y && by <= y) || (ay >= y && by >= y)) continue;
          const x = ax + ((y - ay) / (by - ay)) * (bx - ax);
          if (x > x0 && x < x1 && ++c >= maxCr) return c;
        }
        return c;
      }
      for (let i = 0; i < ns; i++) {
        const ay = segAy[i] as number;
        const by = segBy[i] as number;
        if ((ay <= y && by <= y) || (ay >= y && by >= y)) continue;
        const ax = segMinX[i] as number;
        const x = ax + ((y - ay) / (by - ay)) * ((segMaxX[i] as number) - ax);
        if (x > x0 && x < x1 && ++c >= maxCr) return c;
      }
      return c;
    };
    /** Those that a stretch down at x crosses: none where it has no length. */
    const down = (x: number, ya: number, yb: number, maxCr: number): number => {
      if (ya === yb || maxCr <= 0) return 0;
      const y0 = Math.min(ya, yb);
      const y1 = Math.max(ya, yb);
      let c = 0;
      if (sorted) {
        for (let i = 0; i < ns; i++) {
          const ax = pMinX[i] as number;
          if (ax >= x) break;
          const bx = pMaxX[i] as number;
          if (bx <= x || (pMaxY[i] as number) <= y0 || (pMinY[i] as number) >= y1) continue;
          const ay = pAy[i] as number;
          const y = ay + ((x - ax) / (bx - ax)) * ((pBy[i] as number) - ay);
          if (y > y0 && y < y1 && ++c >= maxCr) return c;
        }
        return c;
      }
      for (let i = 0; i < ns; i++) {
        const ax = segMinX[i] as number;
        const bx = segMaxX[i] as number;
        if (ax >= x || bx <= x) continue;
        const ay = segAy[i] as number;
        const y = ay + ((x - ax) / (bx - ax)) * ((segBy[i] as number) - ay);
        if (y > y0 && y < y1 && ++c >= maxCr) return c;
      }
      return c;
    };
    const crossW = prm.cross;
    const blockW = prm.block;
    let sum = 0;
    for (let k = 0; k < nBack; k++) {
      const ei = this.backBuf[k] as number;
      const u = m.eU[ei] as number;
      const v = m.eV[ei] as number;
      const ux = (gx[u] as number) + NW / 2;
      const uy = (gy[u] as number) + CY;
      const vx = (gx[v] as number) + NW / 2;
      const vy = (gy[v] as number) + CY;
      const x0 = Math.min(ux, vx);
      const x1 = Math.max(ux, vx);
      /** From u up or down to height y, across to v's column, and from there to v; aborts once >= limit. */
      const by = (y: number, extra: number, limit: number): number => {
        if (extra >= limit) return limit;
        const blocks =
          this.hitV(u, v, ux, uy, y) + this.hitH(u, v, y, x0, x1) + this.hitV(u, v, vx, y, vy);
        const base = extra + (blocks > 0 ? blockW * (1 + 0.25 * (blocks - 1)) : 0);
        if (base >= limit) return limit;
        if (crossW <= 0) return base;
        const maxCr = Math.ceil((limit - base) / crossW - 1e-12);
        let cr = down(ux, uy, y, maxCr);
        if (cr >= maxCr) return limit;
        cr += across(y, x0, x1, maxCr - cr);
        if (cr >= maxCr) return limit;
        cr += down(vx, y, vy, maxCr - cr);
        return base + crossW * cr;
      };
      let best = by(uy, 0, Number.POSITIVE_INFINITY);
      if (best > 0 && uy !== vy) best = Math.min(best, by(vy, 0, best));
      if (best > 0 && x0 !== x1) {
        const over = Math.min(uy, vy) - CY - 8;
        const under = Math.max(uy, vy) - CY + NH + 8;
        // there and back, besides the height between the two ends
        best = Math.min(best, by(over, (2 * prm.mu * (CY + 8)) / py, best));
        best = Math.min(best, by(under, (2 * prm.mu * (NH - CY + 8)) / py, best));
      }
      sum += best;
    }
    return sum;
  }

  /**
   * Fast exact obstacle count for non-phantom active node pair (u, v) using precomputed O(1) band ranges.
   * Avoids reading node IDs by subtracting the exact count (1 or 2) of endpoints inside each band,
   * and aborts the second L-path as soon as its count reaches the first path's count `a`.
   */
  private blockedFast(
    u: number,
    v: number,
    ux: number,
    uy: number,
    vx: number,
    vy: number,
  ): number {
    const dy = vy - uy;
    const dyAbs = Math.abs(dy);
    if (dyAbs <= 8) {
      const s = this.nodeYLo[u] as number;
      const e = this.nodeYHi[u] as number;
      if (e - s <= 2) return 0;
      const bxLo = Math.min(ux, vx) - (NW - ASIDE);
      const bxHi = Math.max(ux, vx) - ASIDE;
      const byYLeft = this.byYLeft;
      let c = -2;
      for (let i = s; i < e; i++) {
        const bx = byYLeft[i] as number;
        if (bx > bxLo && bx < bxHi) c++;
      }
      return c;
    }
    const dxAbs = Math.abs(ux - vx);
    if (dxAbs <= 8) {
      const s = this.nodeXLo[u] as number;
      const e = this.nodeXHi[u] as number;
      if (e - s <= 2) return 0;
      const byLo = Math.min(uy, vy) - (NH - 8);
      const byHi = Math.max(uy, vy) - 8;
      const byXTop = this.byXTop;
      let c = -2;
      for (let i = s; i < e; i++) {
        const by = byXTop[i] as number;
        if (by > byLo && by < byHi) c++;
      }
      return c;
    }
    const yBandLo = CY - NH + 8;
    const yBandHi = CY - 8;
    const subHu = dy > yBandLo && dy < yBandHi ? 2 : 1;
    const subHv = -dy > yBandLo && -dy < yBandHi ? 2 : 1;
    const subV = dxAbs < BODY ? 2 : 1;
    const bxLo = Math.min(ux, vx) - (NW - ASIDE);
    const bxHi = Math.max(ux, vx) - ASIDE;
    const byLo = Math.min(uy, vy) - (NH - 8);
    const byHi = Math.max(uy, vy) - 8;
    const byYLeft = this.byYLeft;
    const byXTop = this.byXTop;
    const nodeYLo = this.nodeYLo;
    const nodeYHi = this.nodeYHi;
    const nodeXLo = this.nodeXLo;
    const nodeXHi = this.nodeXHi;
    let a = 0;
    const hs1 = nodeYLo[u] as number;
    const he1 = nodeYHi[u] as number;
    if (he1 - hs1 > subHu) {
      a = -subHu;
      for (let i = hs1; i < he1; i++) {
        const bx = byYLeft[i] as number;
        if (bx > bxLo && bx < bxHi) a++;
      }
    }
    const vs1 = nodeXLo[v] as number;
    const ve1 = nodeXHi[v] as number;
    if (ve1 - vs1 > subV) {
      a -= subV;
      for (let i = vs1; i < ve1; i++) {
        const by = byXTop[i] as number;
        if (by > byLo && by < byHi) a++;
      }
    }
    if (a === 0) return 0;
    let b = 0;
    const vs2 = nodeXLo[u] as number;
    const ve2 = nodeXHi[u] as number;
    if (ve2 - vs2 > subV) {
      b = -subV;
      for (let i = vs2; i < ve2; i++) {
        const by = byXTop[i] as number;
        if (by > byLo && by < byHi && ++b >= a) return a;
      }
    }
    const hs2 = nodeYLo[v] as number;
    const he2 = nodeYHi[v] as number;
    if (he2 - hs2 > subHv) {
      b -= subHv;
      for (let i = hs2; i < he2; i++) {
        const bx = byYLeft[i] as number;
        if (bx > bxLo && bx < bxHi && ++b >= a) return a;
      }
    }
    return b;
  }

  /** How many nodes a line across at height y, from x1 to x2, runs through; u and v are its ends. */
  hitH(u: number, v: number, y: number, x1: number, x2: number): number {
    this.ensureNodeIndex();
    const byYTop = this.byYTop;
    const byYLeft = this.byYLeft;
    const byYId = this.byYId;
    const nn = this.nNodes;
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    // nodes whose top is in (y - NH + 8, y - 8)
    const from = y - NH + 8;
    const to = y - 8;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byYTop[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byYTop[i] as number) >= to) break;
      const bx = byYLeft[i] as number;
      if (hi <= bx + ASIDE || lo >= bx + (NW - ASIDE)) continue;
      const nd = byYId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  /** How many nodes a line down at x, from y1 to y2, runs through; u and v are its ends. */
  hitV(u: number, v: number, x: number, y1: number, y2: number): number {
    this.ensureNodeIndex();
    const byXLeft = this.byXLeft;
    const byXTop = this.byXTop;
    const byXId = this.byXId;
    const nn = this.nNodes;
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    const from = x - NW + ASIDE;
    const to = x - ASIDE;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byXLeft[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byXLeft[i] as number) >= to) break;
      const by = byXTop[i] as number;
      if (hi <= by + 8 || lo >= by + (NH - 8)) continue;
      const nd = byXId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  /** How many nodes stand in the way of the straight (or once-bent) line from u to v. */
  blocked(u: number, v: number, ux: number, uy: number, vx: number, vy: number): number {
    if (Math.abs(uy - vy) <= 8) return this.hitH(u, v, uy, ux, vx);
    if (Math.abs(ux - vx) <= 8) return this.hitV(u, v, ux, uy, vy);
    const a = this.hitH(u, v, uy, ux, vx) + this.hitV(u, v, vx, uy, vy);
    if (a === 0) return 0;
    const b1 = this.hitV(u, v, ux, uy, vy);
    if (b1 >= a) return a;
    const b = b1 + this.hitH(u, v, vy, ux, vx);
    return Math.min(a, b);
  }

  /** The room inside the boxes of the last list of `s` that none of their children takes. */
  private deadRoom(s: number): number {
    const isGroup = this.m.isGroup;
    const parent = this.m.parent;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    const area = this.areaBuf;
    const list = this.listBuf;
    const listLen = this.listLen;
    for (let i = 0; i < listLen; i++) area[list[i] as number] = 0;
    for (let i = 0; i < listLen; i++) {
      const b = list[i] as number;
      if (b === s) continue;
      const p = parent[b] as number;
      area[p] =
        (area[p] as number) +
        ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
    }
    let dead = 0;
    for (let i = 0; i < listLen; i++) {
      const b = list[i] as number;
      if (!isGroup[b] || (area[b] as number) === 0) continue;
      dead +=
        ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number)) -
        (area[b] as number);
    }
    return dead;
  }

  /** solve(s) and cost(s): infinity where the cost is above `cutoff` (which see). */
  evaluate(s: number, cutoff = Number.POSITIVE_INFINITY): number {
    this.solve(s);
    return this.cost(s, cutoff);
  }
}
