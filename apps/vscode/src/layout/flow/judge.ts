/** How two pictures of one diagram are compared on their drawn lines. */
import type { Layout } from '../metrics';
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
  /**
   * What was counted on the pictures, where the diagram was also laid out another way: with copies
   * one above the other (`stacked`), or with a shared box between the groups that share it
   * (`shared`, once for each such box). Each is compared with the best picture before it.
   */
  judged?: {
    first: Counted;
    /** `counted` is left out for a picture that could not be taken and so was not drawn. */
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
 * more bend is let pass (0: none). So do fewer crossings: for each crossing fewer, `perCross` more
 * bends are let pass (0: none).
 */
export function drawnBetter(
  b: Drawn,
  a: Drawn,
  bendFor: number,
  slack: number,
  perCross = 0,
): boolean {
  const lb = b.lines;
  const la = a.lines;
  const shorter = la.railLen > 0 ? 1 - lb.railLen / la.railLen : 0;
  const fewer = la.crossings - lb.crossings;
  const bends =
    (bendFor > 0 && shorter > 0 ? Math.floor(shorter / bendFor + 1e-9) : 0) +
    (perCross > 0 && fewer > 0 ? Math.floor(fewer * perCross + 1e-9) : 0);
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

/** The same diagram laid out another way, to be compared on its drawn lines. */
export interface Tried {
  what: 'stacked' | 'shared' | 'late' | 'reached' | 'straight';
  /** The shared box that was stood between its groups; empty for copies one above the other. */
  box: string;
  layout: Layout;
  stats: FlowLayoutStats;
  /** Re-solves this candidate's winning arrangement with border-pin repair if it had a pin defect. */
  repair?: (() => Layout) | undefined;
  /** Piece-0 engine state for post-search drawn-rail free-box refinement (`refineFree`). */
  refine?: RefineContext | undefined;
}
