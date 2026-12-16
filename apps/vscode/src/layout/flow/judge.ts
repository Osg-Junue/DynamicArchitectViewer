/** How two pictures of one diagram are compared on their drawn lines. */
import { type Layout, type Rect, STATION_SIZE } from '../metrics';
import type { RailMeasure } from '../routerHook';
import { DEFAULT_FLOW_PARAMS, NW } from './params';
import type { RefineContext } from './refineFree';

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
  /** How many boxes are shared by sibling groups drawn alike. */
  shared?: number;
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
  /**
   * What was counted on the pictures, where the diagram was also laid out another way (`Tried`):
   * the first, then the others. Each one drawn is compared with the best before it.
   */
  judged?: {
    /** `counted` is left out for a picture that was not drawn. */
    tried: Array<{ what: Tried['what']; box: string; counted?: Counted; taken: boolean }>;
  };
  /** The side of its group that each node standing on a border was given. */
  mountSides?: Map<string, 'left' | 'right' | 'top' | 'bottom'>;
  /** Swaps of two nodes of one group tried at the end, and how many were kept. */
  polished?: { tried: number; looked: number; taken: number; swaps: string[] };
  /** Post-search free-box moves judged on their drawn rails (`refineFree`). */
  refined?: { rounds: number; tried: number; drawn: number; taken: number };
}

/** A picture with what is counted on it: its drawn lines, and its size against the screen. */
export interface Drawn {
  lines: RailMeasure;
  /** How many times too large for the screen the picture is: 1 when it fits. */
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

/**
 * What a whole picture asks of its reader, in crossings: a place where a bundle of lines is crossed
 * counts half, a bend a quarter, a tenth for each unit of length, and six for each time over the
 * screen. Pictures laid out from different starts are compared so: hardly ever is one of them no
 * worse in every respect (`drawnBetter`), as one that a single move has changed can be.
 */
export function readingCost(d: Drawn): number {
  const { crossings, sharedCrossings, railBends, railLen } = d.lines;
  return crossings + 0.5 * sharedCrossings + 0.25 * railBends + 0.1 * railLen + 6 * (d.over - 1);
}

/**
 * Whether a picture is so much larger against the screen than another (`than`) that it is not
 * taken over it, whatever else its lines do. It may be larger by as much as its lines are shorter
 * (`shorter`, a part of their length): seen whole, those lines are then no longer to the eye.
 * Before its lines are drawn that part is not known: it is at most the whole, 1.
 */
export function tooLarge(over: number, than: number, slack: number, shorter = 1): boolean {
  return over > than * (1 + Math.max(0.05, slack) + Math.max(0, shorter));
}

/**
 * Whether one picture (b) is no worse than another (a) in any respect, and better in one: its
 * drawn lines cross and bend no more and are no longer, its flow leads no further to the left or
 * upwards (a node's pitch is not seen), and it is no larger against the screen than its shorter
 * lines make up for (`tooLarge`).
 *
 * Short lines come first: for each `bendFor` of their length that the lines get shorter by, one
 * more bend is let pass (0: none).
 */
export function drawnBetter(b: Drawn, a: Drawn, bendFor: number, slack: number): boolean {
  const lb = b.lines;
  const la = a.lines;
  const shorter = la.railLen > 0 ? 1 - lb.railLen / la.railLen : 0;
  const bends = bendFor > 0 && shorter > 0 ? Math.floor(shorter / bendFor + 1e-9) : 0;
  if (lb.crossings > la.crossings || lb.railBends > la.railBends + bends) return false;
  // with the places where a bundle of lines is crossed: a hundredth more is not seen, as for length
  if (lb.crossings + lb.sharedCrossings > (la.crossings + la.sharedCrossings) * (1 + slack / 10))
    return false;
  if (lb.railLen > la.railLen * 1.01) return false;
  // against the natural way, and against the screen: a tenth more is not seen, nor a node's pitch
  const against = la.flowAgainst ?? 0;
  const pitch = NW + DEFAULT_FLOW_PARAMS.gapFlowX;
  if ((lb.flowAgainst ?? 0) > against + Math.max(pitch, slack * against)) return false;
  if (tooLarge(b.over, a.over, slack, shorter)) return false;
  return (
    lb.crossings < la.crossings || lb.railBends < la.railBends || lb.railLen < la.railLen * 0.99
  );
}

/** A picture of a diagram, and what can still be made of it. */
export interface Picture {
  layout: Layout;
  /** What reading it is estimated to take, before its lines are drawn (`estimate`). */
  estimate: number;
  /** Re-solves the picture's arrangement with border-pin repair if it had a pin defect. */
  repair?: (() => Layout) | undefined;
  /** Restores the engine to the picture's arrangement for free-box refinement (`refineFree`). */
  refine?: RefineContext | undefined;
  /** The picture with its longest lines tried shorter, where that moves anything (`reached`). */
  reach?: (() => Tried | undefined) | undefined;
}

/**
 * One picture of a diagram, to be compared with others on its drawn lines: the `first`; with copies
 * one above the other (`stacked`); with a shared box between the groups that share it (`shared`,
 * once for each such box); with the lines back judged straight (`straight`); from an arrangement
 * found without the rule of groups written `like` (`late`), or without that of the arrows (`turned`,
 * `eased`); and the best of these with its longest lines tried shorter (`reached`).
 */
export interface Tried extends Picture {
  what: 'first' | 'stacked' | 'shared' | 'late' | 'reached' | 'straight' | 'turned' | 'eased';
  /** The shared box that was stood between its groups; empty for every other picture. */
  box: string;
  stats: FlowLayoutStats;
}
