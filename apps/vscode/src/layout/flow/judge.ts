/** How two pictures of one diagram are compared on their drawn lines. */
import { type Layout, type Rect, STATION_SIZE } from '../metrics';
import type { RailMeasure } from '../routerHook';
import { estimate } from './estimate';
import type { Model } from './model';
import type { FlowParams } from './params';
import type { Arrangement } from './settle';

/** What is counted on a picture: its drawn lines, its flow against the natural way (px), its size against the screen. */
export interface Counted {
  crossings: number;
  sharedCrossings: number;
  bends: number;
  length: number;
  against: number;
  over: number;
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
  /** How many pairs of twins the picture does not draw the same (`Engine.unlike`). */
  unlike?: number;
  /**
   * What was counted on the pictures, where the diagram was also laid out another way (`Tried`):
   * the first, then the others, each one drawn compared with the best before it.
   */
  judged?: {
    /** `counted` is left out for a picture that was not drawn. */
    tried: Array<{ what: Tried['what']; counted?: Counted; taken: boolean }>;
  };
  /** The side of its group that each node standing on a border was given. */
  mountSides?: Map<string, 'left' | 'right' | 'top' | 'bottom'>;
  /**
   * The last moves of one part at a time (`settle`): from how many pictures, in how many rounds, how
   * many were finished, and how many kept.
   */
  settled?: { from: number; rounds: number; tried: number; taken: number };
}

/** A picture with what is counted on it: its drawn lines, and its size against the screen. */
export interface Drawn {
  lines: RailMeasure;
  /** The size of the diagram against the screen: 1 fills it, 2 is twice too large. */
  over: number;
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
export function byRules(a: FlowLayoutStats, b: FlowLayoutStats): number {
  return (a.unstacked ?? 0) - (b.unstacked ?? 0) || (a.astray ?? 0) - (b.astray ?? 0);
}

/** What a picture asks of its reader for its size, in crossings: six for each time over the screen. */
const PER_SCREEN = 6;

/**
 * What a whole picture asks of its reader, in crossings: a line through a zone it has nothing to do
 * with counts as one; a place where a bundle of lines is crossed half; a bend, and a node where the
 * flow turns, a quarter; each unit of length a tenth; and each time the size of the screen six.
 * Pictures are compared so because hardly ever is one of them no worse in every respect.
 */
export function readingCost(d: Drawn): number {
  const { crossings, sharedCrossings, railBends, railLen, zonesPassed, flowTurns = 0 } = d.lines;
  return (
    crossings +
    zonesPassed +
    0.5 * sharedCrossings +
    0.25 * (railBends + flowTurns) +
    0.1 * railLen +
    PER_SCREEN * (d.over - 1)
  );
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

/** What a finished picture will ask of its reader (`readingCost`), foretold without drawing it. */
export function asksOf(m: Model, layout: Layout, over: number, prm: FlowParams): number {
  return estimate(m, layout, prm.estimate) + PER_SCREEN * (over - 1);
}

/**
 * One picture of a diagram, names and labels left out, to be compared with others on its drawn lines:
 * the `first`; with copies one above the other (`stacked`); from an arrangement found without the
 * rule of groups written `like` (`late`), or with other costs (`again`, `FlowParams.starts`).
 */
export interface Tried {
  what: 'first' | 'stacked' | 'late' | 'again';
  layout: Layout;
  /** The size of the diagram against the screen (`Drawn.over`). */
  over: number;
  stats: FlowLayoutStats;
  /** The arrangement it was finished from. */
  from: Arrangement;
}
