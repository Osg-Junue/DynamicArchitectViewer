/** What the drawn lines of a finished picture will ask of its reader, told without drawing them. */
import type { Layout, Rect } from '../metrics';
import type { Model } from './model';
import type { FlowParams } from './params';
import * as P from './params';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const CY = P.CY;
const NW = P.NW;

/** One way to draw a line: straight pieces from corner to corner (`at`: x, y, x, y, …). */
interface Way {
  at: readonly number[];
  length: number;
  /** What its length and its turns cost. */
  cost: number;
  /** The nodes it meets; -1 until they are counted. */
  met: number;
  /** The box around it. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/** A line between two nodes, from (ax, ay) to (bx, by). */
interface Line {
  u: number;
  v: number;
  /** Whether it is a line of the flow. */
  flow: boolean;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  span: number;
  /** The simple ways it can take, the one that costs least by itself first. */
  ways: Way[];
  /** The ways round a corner, once they are looked at. */
  round?: Way[];
  /** The way it is laid by, once it is. */
  laid?: Way;
}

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

/** What two ways have in common: where they cross, and where they run side by side. */
const common = { crossed: 0, beside: 0 };

function compare(p: Way, q: Way): void {
  let crossed = 0;
  let beside = 0;
  const a = p.at;
  const b = q.at;
  for (let i = 0; i + 3 < a.length; i += 2) {
    const across = a[i + 1] === a[i + 3];
    // The piece runs from a1 to a2, at aAt on the other axis.
    const along = across ? i : i + 1;
    const a1 = Math.min(a[along] as number, a[along + 2] as number);
    const a2 = Math.max(a[along] as number, a[along + 2] as number);
    const aAt = a[across ? i + 1 : i] as number;
    for (let j = 0; j + 3 < b.length; j += 2) {
      const level = b[j + 1] === b[j + 3];
      const run = level ? j : j + 1;
      const bAt = b[level ? j + 1 : j] as number;
      if (across === level) {
        if (aAt - bAt >= BESIDE || bAt - aAt >= BESIDE) continue;
        const b1 = Math.min(b[run] as number, b[run + 2] as number);
        const b2 = Math.max(b[run] as number, b[run + 2] as number);
        if (Math.min(a2, b2) - Math.max(a1, b1) > 12) beside++;
      } else if (bAt > a1 + 2 && bAt < a2 - 2) {
        const b1 = Math.min(b[run] as number, b[run + 2] as number);
        const b2 = Math.max(b[run] as number, b[run + 2] as number);
        if (aAt > b1 + 2 && aAt < b2 - 2) crossed++;
      }
    }
  }
  common.crossed = crossed;
  common.beside = beside;
}

const share = (p: Line, q: Line): boolean =>
  p.u === q.u || p.u === q.v || p.v === q.u || p.v === q.v;

function wayOf(at: readonly number[]): Way {
  let length = 0;
  let x1 = at[0] as number;
  let y1 = at[1] as number;
  let x2 = x1;
  let y2 = y1;
  for (let i = 2; i < at.length; i += 2) {
    const x = at[i] as number;
    const y = at[i + 1] as number;
    length += Math.abs(x - (at[i - 2] as number)) + Math.abs(y - (at[i - 1] as number));
    x1 = Math.min(x1, x);
    y1 = Math.min(y1, y);
    x2 = Math.max(x2, x);
    y2 = Math.max(y2, y);
  }
  const cost = (CHOOSE.length * length) / (NW + 36) + CHOOSE.turn * (at.length / 2 - 2);
  return { at, length, cost, met: -1, x1, y1, x2, y2 };
}

const byCost = (p: Way, q: Way): number => p.cost - q.cost;

/** The ways a line can simply take: straight, with one turn, with two, or beside both its ends. */
function waysOf(ax: number, ay: number, bx: number, by: number): Way[] {
  const dx = Math.abs(bx - ax);
  const dy = Math.abs(by - ay);
  const overY = (y: number): number[] => [ax, ay, ax, y, bx, y, bx, by];
  const overX = (x: number): number[] => [ax, ay, x, ay, x, by, bx, by];
  const ways: number[][] = [];
  if (dy <= 4) ways.push([ax, ay, bx, ay]);
  else if (dx <= 4) ways.push([ax, ay, ax, by]);
  else {
    ways.push([ax, ay, bx, ay, bx, by], [ax, ay, ax, by, bx, by]);
    // Where there is room between the ends, there is also a way just past either of them.
    ways.push(overX((ax + bx) / 2));
    if (dx > 260) {
      const past = Math.sign(bx - ax) * ASIDE;
      ways.push(overX(ax + past), overX(bx - past));
    }
    ways.push(overY((ay + by) / 2));
    if (dy > 260) {
      const past = Math.sign(by - ay) * ASIDE;
      ways.push(overY(ay + past), overY(by - past));
    }
  }
  if (dx > 4) ways.push(overY(Math.min(ay, by) - ASIDE), overY(Math.max(ay, by) + ASIDE));
  if (dy > 4) ways.push(overX(Math.min(ax, bx) - ASIDE), overX(Math.max(ax, bx) + ASIDE));
  return ways.map(wayOf).sort(byCost);
}

/** The ways of a line round a corner: above or below one of its ends, and on a side of the other. */
function waysRound({ ax, ay, bx, by }: Line): Way[] {
  const ways: number[][] = [];
  for (const x of [-ASIDE, ASIDE]) {
    for (const y of [-ASIDE, ASIDE]) {
      ways.push([ax, ay, ax, ay + y, bx + x, ay + y, bx + x, by, bx, by]);
      ways.push([ax, ay, ax + x, ay, ax + x, by + y, bx, by + y, bx, by]);
    }
  }
  return ways.map(wayOf).sort(byCost);
}

/** Where the first number above `from` stands in a sorted list. */
function firstAbove(sorted: Float64Array, from: number): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((sorted[mid] as number) <= from) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Which way the piece of `at` that starts at i leads, as one bit: right, left, down or up. */
function heading(at: readonly number[], i: number): number {
  const [x1, y1, x2, y2] = [at[i], at[i + 1], at[i + 2], at[i + 3]] as [
    number,
    number,
    number,
    number,
  ];
  return y1 === y2 ? (x1 < x2 ? 1 : 2) : y1 < y2 ? 4 : 8;
}

/**
 * The lines between nodes are laid one after another, the short ones first, each by the simple way
 * that costs least beside those already laid, and then each once more beside all the others, like
 * the drawing lays its rails. Counted are their length and turns, the nodes they still meet, how
 * often two without a common end cross and run side by side, and the nodes where the flow turns. The
 * weights are near those that foretold `readingCost` best on 14,000 drawn pictures of 265 diagrams; a
 * crossing weighs more, as moves chosen by the forecast would else pay for shorter lines with crossings.
 *
 * It only ranks the pictures of one diagram: those that read best by it are drawn, and the drawing
 * decides.
 */
export function estimate(m: Model, layout: Layout, w: FlowParams['estimate']): number {
  const rects: Array<Rect | undefined> = new Array(m.n);
  const nodes: number[] = [];
  for (let b = 1; b < m.n; b++) {
    const r = (m.isGroup[b] ? layout.groups : layout.nodes)[m.ids[b] as string];
    rects[b] = r;
    if (r && !m.isGroup[b]) nodes.push(b);
  }
  // The nodes from top to bottom, and from left to right, each order with their places.
  const x = (b: number): number => (rects[b] as Rect).x;
  const y = (b: number): number => (rects[b] as Rect).y;
  const down = [...nodes].sort((a, b) => y(a) - y(b));
  const downY = Float64Array.from(down, y);
  const downX = Float64Array.from(down, x);
  const across = [...nodes].sort((a, b) => x(a) - x(b));
  const acrossX = Float64Array.from(across, x);
  const acrossY = Float64Array.from(across, y);
  /** The nodes other than the ends of a line that a way runs over. */
  const met = ({ at }: Way, u: number, v: number): number => {
    let n = 0;
    for (let i = 0; i + 3 < at.length; i += 2) {
      const x1 = Math.min(at[i] as number, at[i + 2] as number);
      const x2 = Math.max(at[i] as number, at[i + 2] as number);
      const y1 = Math.min(at[i + 1] as number, at[i + 3] as number);
      const y2 = Math.max(at[i + 1] as number, at[i + 3] as number);
      if (y1 === y2) {
        for (let k = firstAbove(downY, y1 - CY - 44); k < down.length; k++) {
          if ((downY[k] as number) >= y1 - CY + 44) break;
          const left = downX[k] as number;
          if (left + NW > x1 + 8 && left < x2 - 8 && down[k] !== u && down[k] !== v) n++;
        }
      } else {
        for (let k = firstAbove(acrossX, x1 - NW / 2 - 40); k < across.length; k++) {
          if ((acrossX[k] as number) >= x1 - NW / 2 + 40) break;
          const top = acrossY[k] as number;
          if (top + 100 > y1 + 8 && top < y2 - 8 && across[k] !== u && across[k] !== v) n++;
        }
      }
    }
    return n;
  };

  let length = 0;
  const lines: Line[] = [];
  for (const { u, v, kind } of m.edges) {
    const a = rects[u];
    const b = rects[v];
    if (!a || !b) continue;
    const ax = a.x + a.width / 2;
    const ay = m.isGroup[u] ? a.y + a.height / 2 : a.y + CY;
    const bx = b.x + b.width / 2;
    const by = m.isGroup[v] ? b.y + b.height / 2 : b.y + CY;
    const span = Math.abs(ax - bx) + Math.abs(ay - by);
    if (m.isGroup[u] || m.isGroup[v]) length += span;
    else {
      const ways = waysOf(ax, ay, bx, by);
      lines.push({ u, v, flow: kind === 0, ax, ay, bx, by, span, ways });
    }
  }
  lines.sort((p, q) => p.span - q.span);
  const n = lines.length;
  // The box around the way each line is laid by, wider by as much as two lines that run side by side
  // stand apart: only ways that come as near can have anything in `common`. A line not laid yet
  // comes near none.
  const x1 = new Float64Array(n).fill(Number.POSITIVE_INFINITY);
  const y1 = new Float64Array(n);
  const x2 = new Float64Array(n);
  const y2 = new Float64Array(n);
  const near = (i: number, way: Way): boolean =>
    (x1[i] as number) < way.x2 &&
    (x2[i] as number) > way.x1 &&
    (y1[i] as number) < way.y2 &&
    (y2[i] as number) > way.y1;

  /** What a way costs beside the lines laid so far; worked out to the end only where it is below `least`. */
  const costOf = (at: number, way: Way, least: number): number => {
    const line = lines[at] as Line;
    if (way.met < 0) way.met = met(way, line.u, line.v);
    let cost = way.cost + CHOOSE.met * way.met;
    for (let i = 0; i < n && cost < least; i++) {
      if (!near(i, way) || i === at) continue;
      const other = lines[i] as Line;
      compare(way, other.laid as Way);
      if (common.crossed === 0 && common.beside === 0) continue;
      cost += share(line, other)
        ? CHOOSE.shared * common.crossed
        : CHOOSE.crossed * common.crossed + CHOOSE.beside * common.beside;
    }
    return cost;
  };
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const line = lines[i] as Line;
      let best = line.laid ?? (line.ways[0] as Way);
      let least = costOf(i, best, Number.POSITIVE_INFINITY);
      const tryAll = (ways: readonly Way[]): void => {
        for (const way of ways) {
          if (way.cost >= least) return;
          if (way === best) continue;
          const cost = costOf(i, way, least);
          if (cost < least) {
            least = cost;
            best = way;
          }
        }
      };
      tryAll(line.ways);
      if (least > (CHOOSE.length * line.span) / (NW + 36) + 3 * CHOOSE.turn) {
        line.round ??= waysRound(line);
        tryAll(line.round);
      }
      line.laid = best;
      x1[i] = best.x1 - BESIDE;
      y1[i] = best.y1 - BESIDE;
      x2[i] = best.x2 + BESIDE;
      y2[i] = best.y2 + BESIDE;
    }
  }

  let turns = 0;
  let meets = 0;
  let crossed = 0;
  let beside = 0;
  /** For each node, the ways lines of the flow come in, and those they lead on by, as bits. */
  const comesIn = new Uint8Array(m.n);
  const leadsOn = new Uint8Array(m.n);
  for (let i = 0; i < n; i++) {
    const p = lines[i] as Line;
    const way = p.laid as Way;
    const last = way.at.length - 4;
    length += way.length;
    turns += last / 2;
    meets += way.met;
    if (p.flow) {
      leadsOn[p.u] = (leadsOn[p.u] as number) | heading(way.at, 0);
      comesIn[p.v] = (comesIn[p.v] as number) | heading(way.at, last);
    }
    for (let j = i + 1; j < n; j++) {
      const q = lines[j] as Line;
      if (!near(j, way) || share(p, q)) continue;
      compare(way, q.laid as Way);
      crossed += common.crossed;
      beside += common.beside;
    }
  }
  let flowTurns = 0;
  for (const b of nodes)
    if (comesIn[b] && leadsOn[b] && ((comesIn[b] as number) & (leadsOn[b] as number)) === 0)
      flowTurns++;
  return (
    (w.length * length) / (NW + 36) +
    w.turn * turns +
    w.met * meets +
    w.crossed * crossed +
    w.beside * beside +
    w.flowTurn * flowTurns
  );
}
