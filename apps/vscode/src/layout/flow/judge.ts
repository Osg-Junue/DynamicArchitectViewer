/** How two pictures of one diagram are compared on their drawn lines. */
import { type Layout, type Rect, STATION_SIZE } from '../metrics';
import type { RailMeasure } from '../routerHook';
import type { Engine } from './engine';
import { estimate } from './estimate';
import type { Model } from './model';
import type { FlowParams } from './params';
import type { Settled } from './settle';

/**
 * What is counted on a picture: its drawn lines, its flow against the natural way (px), its size against
 * the screen; and whether it asked less of its reader than the best drawn before it.
 */
export interface Counted {
  crossings: number;
  sharedCrossings: number;
  bends: number;
  length: number;
  against: number;
  over: number;
  misread: number;
  taken: boolean;
}

export interface FlowLayoutStats {
  evals?: number;
  /** How many boxes hold a single line of children too large for the screen. */
  lines?: number;
  /** How many pairs of sibling groups are copies of one another at the same stage of the flow. */
  copies?: number;
  /** How many pairs of sibling groups are written `like` one another and stand one above the other. */
  alike?: number;
  /**
   * How many times the rule of groups written `like` is broken in the picture: a pair that does
   * not stand so, two piles of one box that cannot both be columns, and, read on the finished
   * rectangles, a pair not in one column or not drawn the same (`Engine.misdrawn`). The search
   * can end with one (it looks at a limited number of places), and a box laid in stages cannot be
   * put right afterwards.
   */
  unstacked?: number;
  /** How many lines of work the picture draws to the left or straight up (`Engine.astray`). */
  astray?: number;
  /** What was counted on the pictures whose lines were drawn, in their order. */
  judged?: Counted[];
  /** The side of its group that each node standing on a border was given. */
  mountSides?: Map<string, 'left' | 'right' | 'top' | 'bottom'>;
  /** What came of the last moves, by the forecast from so many pictures (`from`), and by the drawing. */
  settled?: Settled & { from: number; drawn: Settled; shaken: Settled };
}

/** What is seen of a picture besides its lines. */
export interface Shape {
  /** The size of the diagram against the screen: 1 fills it, 2 is twice too large (`sizeOf`). */
  over: number;
  /** In how many rows and columns its nodes stand, together (`tracksOf`). */
  tracks: number;
  /** How many branches stand out of the order they are told in (`turnedOf`). */
  turned: number;
  /** How many lines of work lead more down, or more up, than to the side (`downOf`). */
  down: number;
  /** How many pairs of twins it does not draw the same (`Engine.unlike`). */
  unlike: number;
}

/** A picture of a diagram, names and labels left out, and the arrangement it was finished from. */
export interface Picture extends Shape {
  layout: Layout;
  /** How often it breaks the rules that come before the lines (`byRules`). */
  stats: { unstacked: number; astray: number };
  eng: Engine;
  /** Brings the arrangement back into the engine. */
  restore: () => void;
}

/** What a picture is judged by: its drawn lines, and its shape. */
export interface Drawn extends Shape {
  lines: RailMeasure;
}

/** The picture of the arrangement the engine holds now. */
export function pictureOf(eng: Engine, prm: FlowParams): Picture {
  const layout = eng.finish();
  return {
    layout,
    ...shapeOf(eng.m, layout, prm),
    unlike: eng.unlike,
    stats: rulesOf(eng),
    eng,
    restore: eng.keep(),
  };
}

/** How often the picture the engine finished last breaks the rules that come before the lines. */
export function rulesOf(eng: Engine): Picture['stats'] {
  return { unstacked: eng.unstacked() + eng.misdrawn, astray: eng.astray };
}

/**
 * Whether a line from a to b leads against the rule of the arrows (`FlowParams.ahead`): to the left,
 * or straight up. Two stations (`nodes`) stand in one column, or one row, within the size of a ring;
 * a group is met at its sides.
 */
export function leadsAstray(a: Rect, b: Rect, nodes: boolean): boolean {
  if (nodes) {
    const dx = b.x + b.width / 2 - (a.x + a.width / 2);
    return dx < -STATION_SIZE || (dx <= STATION_SIZE && b.y < a.y - STATION_SIZE);
  }
  return b.x + b.width <= a.x + 1 || (b.y + b.height <= a.y + 1 && b.x < a.x + a.width - 1);
}

/**
 * Which of two pictures breaks the rules less that come before the lines: below 0 where the first
 * does. Groups written `like` one another come first (`unstacked`), then the arrows (`astray`).
 */
export function byRules(
  a: Pick<FlowLayoutStats, 'unstacked' | 'astray'>,
  b: Pick<FlowLayoutStats, 'unstacked' | 'astray'>,
): number {
  return (a.unstacked ?? 0) - (b.unstacked ?? 0) || (a.astray ?? 0) - (b.astray ?? 0);
}

/**
 * What a picture asks of its reader for its shape, in crossings: six for each time over the screen; a
 * tenth for each row and each column its nodes stand in; a quarter, as much as a bend, for each branch
 * out of the order it is told in; a little more for each line of the flow that leads down rather than
 * to the right; and half of one for two groups that are built alike and not drawn so. Of two pictures
 * with much the same lines, the one whose nodes stand in line, and that is read from left to right
 * and in the order of the steps, is found easier to read: with these three the counts agree with 201
 * of 284 blind verdicts on pairs of pictures, and with 163 without them.
 */
const PER_SCREEN = 6;
const PER_TRACK = 0.1;
const PER_TURNED = 0.25;
const PER_DOWN = 0.3;
const PER_UNLIKE = 0.5;
const shapeCost = ({ over, tracks, turned, down, unlike }: Shape): number =>
  PER_SCREEN * (over - 1) +
  PER_TRACK * tracks +
  PER_TURNED * turned +
  PER_DOWN * down +
  PER_UNLIKE * unlike;

/**
 * What a whole picture asks of its reader, in crossings: a line through a zone it has nothing to do
 * with counts as one; a place where a bundle of lines is crossed half; a bend, and a node where the
 * flow turns, a quarter, and a bend beyond the second of a line as much again; each unit of length
 * (212) a tenth, and each unit that a line of the flow runs to the left or up along its rail 0.3;
 * and its shape (`shapeCost`). Pictures are compared so because hardly ever is one of them no worse
 * in every respect.
 */
export function readingCost(d: Drawn): number {
  const { crossings, sharedCrossings, zonesPassed, railBends, railWinds, railLen } = d.lines;
  const { flowTurns = 0 } = d.lines;
  return (
    crossings +
    zonesPassed +
    0.5 * sharedCrossings +
    0.25 * (railBends + railWinds + flowTurns) +
    0.1 * railLen +
    // how far the lines of the flow run up or to the left along their drawn rails, in units of 212
    0.3 * ((d.lines.flowAgainst ?? 0) / 212) +
    shapeCost(d)
  );
}

/**
 * What a drawn picture asks of its reader. First how many connections that are not written its lines
 * read as (`RailMeasure.misread`): a picture must say what is written, so of two pictures the one that
 * says less that is not is taken, whatever its lines; then what its lines and shape ask (`readingCost`).
 */
export interface Asked {
  misread: number;
  cost: number;
}

export const askedOf = (d: Drawn): Asked => ({
  misread: d.lines.misread ?? 0,
  cost: readingCost(d),
});

/** Whether `a` reads better than `b`: it says less that is not written, or as little and asks less by more than `by`. */
export const readsBetter = (a: Asked, b: Asked, by: number): boolean =>
  a.misread < b.misread || (a.misread === b.misread && a.cost < b.cost - by);

/** What is counted on a drawn picture. */
export function countedOf({ lines, over }: Drawn): Omit<Counted, 'taken'> {
  return {
    misread: lines.misread ?? 0,
    crossings: lines.crossings,
    sharedCrossings: lines.sharedCrossings,
    bends: lines.railBends,
    length: lines.railLen,
    against: lines.flowAgainst ?? 0,
    over,
  };
}

/** A picture up to this part of the screen wide is as good as a narrower one. */
const WIDE = 0.7;

/**
 * The size of a picture against the screen, 0.5 at least: a picture that fills less than half of its
 * height, and less than `WIDE` of its width, is no easier to read for being smaller. Width counts
 * later than height: the screen is wide, and a short line of work reads best in one row.
 */
export function sizeOf(layout: Layout, prm: FlowParams): number {
  let x0 = Number.POSITIVE_INFINITY;
  let y0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let y1 = Number.NEGATIVE_INFINITY;
  for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
    x0 = Math.min(x0, r.x);
    y0 = Math.min(y0, r.y);
    x1 = Math.max(x1, r.x + r.width);
    y1 = Math.max(y1, r.y + r.height);
  }
  if (x1 < x0) return 0.5;
  const wide = (x1 - x0) / prm.fitW;
  const tall = (y1 - y0) / prm.fitH;
  return Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - WIDE) : wide);
}

/** Two nodes whose places differ by no more than this stand in one row, or one column. */
const IN_LINE = 12;

/** In how many rows and columns the nodes of a picture stand, together. */
export function tracksOf(layout: Layout): number {
  const count = (places: number[]): number => {
    places.sort((a, b) => a - b);
    return places.filter((at, i) => i === 0 || at - (places[i - 1] as number) > IN_LINE).length;
  };
  const nodes = Object.values(layout.nodes);
  return count(nodes.map((r) => r.x + r.width / 2)) + count(nodes.map((r) => r.y));
}

/**
 * How many branches stand out of the order they are told in. The lines of work that leave one node
 * are read from the top down, and from left to right in one row: those of an earlier step, or written
 * first in one, should lead higher up. Counted are the branches to move until they do.
 */
export function turnedOf(m: Model, layout: Layout): number {
  const branches = new Map<number, Array<{ x: number; y: number; kept: number }>>();
  let turned = 0;
  const tell = (from: number, id: string): void => {
    const r = layout.nodes[id] ?? layout.groups[id];
    if (!r) return;
    const at = { x: r.x + r.width / 2, y: r.y + r.height / 2, kept: 1 };
    const told = branches.get(from) ?? [];
    for (const b of told) {
      const down = at.y - b.y;
      const after = Math.abs(down) > IN_LINE ? down > 0 : at.x >= b.x;
      if (after) at.kept = Math.max(at.kept, b.kept + 1);
    }
    told.push(at);
    branches.set(from, told);
  };
  // where the work starts: a node that work leaves and none comes into. The starts are read as the
  // branches of the story, in the order its steps tell them
  const comesIn = new Set<number>();
  for (const { v, kind, work } of m.edges) if (kind === 0 && work) comesIn.add(v);
  const started = new Set<number>();
  for (const { u, v, kind, work } of m.edges) {
    // a two-way line, a call and its answer, may stand on either side of the work that goes on
    if (kind !== 0 || !work) continue;
    if (!comesIn.has(u) && !started.has(u)) {
      started.add(u);
      tell(-1, m.ids[u] as string);
    }
    tell(u, m.ids[v] as string);
  }
  for (const told of branches.values())
    turned += told.length - Math.max(...told.map((b) => b.kept));
  return turned;
}

/**
 * How many lines of work between two nodes lead more down than to the side, or more up: a picture is
 * read from its top, and one with its start low and its lines climbing to what follows reads against
 * the steps. A two-way line, a call and its answer, may run either way and does not count.
 */
export function downOf(m: Model, layout: Layout): number {
  let down = 0;
  for (const { u, v, kind, work } of m.edges) {
    // a two-way line may run either way; the work is what is read in order
    if (kind !== 0 || !work) continue;
    const a = layout.nodes[m.ids[u] as string];
    const b = layout.nodes[m.ids[v] as string];
    if (!a || !b) continue;
    const side = Math.abs(b.x + b.width / 2 - a.x - a.width / 2);
    if (b.y - a.y > side) down++;
    else if (a.y - b.y > side) down++;
  }
  return down;
}

export const shapeOf = (m: Model, layout: Layout, prm: FlowParams): Omit<Shape, 'unlike'> => ({
  over: sizeOf(layout, prm),
  tracks: tracksOf(layout),
  turned: turnedOf(m, layout),
  down: downOf(m, layout),
});

/** What a finished picture will ask of its reader (`readingCost`), foretold without drawing it. */
export function asksOf(
  m: Model,
  picture: Pick<Picture, 'layout' | keyof Shape>,
  prm: FlowParams,
): number {
  return estimate(m, picture.layout, prm.estimate) + shapeCost(picture);
}
