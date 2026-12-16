/** What the drawn lines of a finished picture will ask of its reader, told without drawing them. */
import type { Layout, Rect } from '../metrics';
import type { Model } from './model';
import { CY, type FlowParams, NW } from './params';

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

/** A line between two nodes. */
interface Line {
  u: number;
  v: number;
  /** Whether it is a line of the flow. */
  flow: boolean;
  span: number;
  /** The ways it can take, the one that costs least by itself first. */
  ways: Way[];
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

/** Whether two ways come near each other: only then can they have anything in `common`. */
const near = (p: Way, q: Way): boolean =>
  p.x2 > q.x1 - BESIDE && q.x2 > p.x1 - BESIDE && p.y2 > q.y1 - BESIDE && q.y2 > p.y1 - BESIDE;

function compare(p: Way, q: Way): void {
  common.crossed = 0;
  common.beside = 0;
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
      const b1 = Math.min(b[run] as number, b[run + 2] as number);
      const b2 = Math.max(b[run] as number, b[run + 2] as number);
      const bAt = b[level ? j + 1 : j] as number;
      if (across === level) {
        if (Math.abs(aAt - bAt) < BESIDE && Math.min(a2, b2) - Math.max(a1, b1) > 12)
          common.beside++;
      } else if (bAt > a1 + 2 && bAt < a2 - 2 && aAt > b1 + 2 && aAt < b2 - 2) common.crossed++;
    }
  }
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
  return ways.map(wayOf).sort((p, q) => p.cost - q.cost);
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
 * weights are those that foretold `readingCost` best on 20,000 drawn pictures of 290 diagrams.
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
  /** The nodes other than the ends of a line that a way runs over. */
  const met = ({ at }: Way, u: number, v: number): number => {
    let n = 0;
    for (let i = 0; i + 3 < at.length; i += 2) {
      const x1 = Math.min(at[i] as number, at[i + 2] as number);
      const x2 = Math.max(at[i] as number, at[i + 2] as number);
      const y1 = Math.min(at[i + 1] as number, at[i + 3] as number);
      const y2 = Math.max(at[i + 1] as number, at[i + 3] as number);
      const across = y1 === y2;
      for (const b of nodes) {
        const r = rects[b] as Rect;
        if (
          across
            ? Math.abs(r.y + CY - y1) < 44 && r.x + r.width > x1 + 8 && r.x < x2 - 8
            : Math.abs(r.x + r.width / 2 - x1) < 40 && r.y + 100 > y1 + 8 && r.y < y2 - 8
        ) {
          if (b !== u && b !== v) n++;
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
    else lines.push({ u, v, flow: kind === 0, span, ways: waysOf(ax, ay, bx, by) });
  }
  lines.sort((p, q) => p.span - q.span);

  /** What a way costs beside the lines laid so far; worked out to the end only where it is below `least`. */
  const costOf = (line: Line, way: Way, least: number): number => {
    if (way.met < 0) way.met = met(way, line.u, line.v);
    let cost = way.cost + CHOOSE.met * way.met;
    for (let i = 0; i < lines.length && cost < least; i++) {
      const other = lines[i] as Line;
      if (other === line || !other.laid || !near(way, other.laid)) continue;
      compare(way, other.laid);
      if (common.crossed === 0 && common.beside === 0) continue;
      cost += share(line, other)
        ? CHOOSE.shared * common.crossed
        : CHOOSE.crossed * common.crossed + CHOOSE.beside * common.beside;
    }
    return cost;
  };
  for (let pass = 0; pass < 2; pass++) {
    for (const line of lines) {
      let best = line.laid ?? (line.ways[0] as Way);
      let least = costOf(line, best, Number.POSITIVE_INFINITY);
      for (const way of line.ways) {
        if (way.cost >= least) break;
        if (way === best) continue;
        const cost = costOf(line, way, least);
        if (cost < least) {
          least = cost;
          best = way;
        }
      }
      line.laid = best;
    }
  }

  let turns = 0;
  let meets = 0;
  let crossed = 0;
  let beside = 0;
  /** For each node, the ways lines of the flow come in, and those they lead on by, as bits. */
  const comesIn = new Uint8Array(m.n);
  const leadsOn = new Uint8Array(m.n);
  for (let i = 0; i < lines.length; i++) {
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
    for (let j = i + 1; j < lines.length; j++) {
      const q = lines[j] as Line;
      if (!near(way, q.laid as Way) || share(p, q)) continue;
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
