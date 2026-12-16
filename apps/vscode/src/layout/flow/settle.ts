/**
 * The last moves of one part at a time, judged on finished pictures (`settle`).
 *
 * The search judges a place on boxes packed to the top left and on straight lines. Where the parts
 * stand in the end, and how the lines are drawn, is only known once the coordinates are worked out.
 * So the places that cost the search little more than the one taken, or less, are each finished and
 * ranked by what their lines are foretold to ask of the reader (`estimate`). The best is drawn, and
 * taken where the drawing asks less of its reader as well (`readingCost`); else the next best.
 */
import type { Layout } from '../metrics';
import type { RailsHandedOver } from '../routerHook';
import type { Engine } from './engine';
import {
  asksOf,
  byRules,
  type Drawn,
  type FlowLayoutStats,
  readingCost,
  sizeOf,
  type Tried,
} from './judge';
import type { FlowParams } from './params';

/** The arrangement a picture was finished from, to go on from there. */
export interface Arrangement {
  eng: Engine;
  /** Brings the arrangement back into the engine. */
  restore: () => void;
  /** Whether copies were asked to stand one above the other (`Engine.stackCopies`). */
  stackCopies: boolean;
}

/** How often the picture the engine finished last breaks the rules that come before the lines, and how many twins it draws unlike. */
export function rulesOf(eng: Engine): { unstacked: number; astray: number; unlike: number } {
  return { unstacked: eng.unstacked() + eng.misdrawn, astray: eng.astray, unlike: eng.unlike };
}

const hair = (cost: number): number => Math.round(cost * 1e6);

/** A picture less than this much easier to read (`readingCost`) is not seen to be so. */
export const SEEN = 0.25;

/** A picture one move away, with what it is foretold to ask of its reader. */
interface Candidate {
  layout: Layout;
  stats: FlowLayoutStats;
  over: number;
  asks: number;
  move: { apply: () => void };
}

/** Where the moves from a picture ended, and how much was tried on the way. */
export interface Settled {
  from: Arrangement;
  drawn: Drawn;
  stats: FlowLayoutStats;
  rounds: number;
  tried: number;
  taken: number;
}

/** Whether a picture keeps the rules better than another, or as well and is seen to be easier to read. */
export const easier = (
  a: { drawn: Drawn; stats: FlowLayoutStats },
  b: { drawn: Drawn; stats: FlowLayoutStats },
): boolean => (byRules(a.stats, b.stats) || readingCost(a.drawn) - readingCost(b.drawn) + SEEN) < 0;

/**
 * Moves one part after another from the picture `first` while its lines get better, in `prm.settle`
 * rounds at most.
 */
export function settle(
  first: Tried,
  firstDrawn: Drawn,
  prm: FlowParams,
  draw: (layouts: readonly Layout[]) => RailsHandedOver,
): Settled {
  const { eng, stackCopies } = first.from;
  let { restore } = first.from;
  let { stats } = first;
  let drawn = firstDrawn;
  let asks = asksOf(eng.m, first.layout, drawn.over, prm);
  const seen = new Set([JSON.stringify(first.layout)]);
  const count = { rounds: 0, tried: 0, taken: 0 };
  restore();
  eng.stackCopies = stackCopies;
  while (count.rounds < prm.settle) {
    count.rounds++;
    // Two that cost the same to a hair are one picture with like parts swapped: one of them is tried.
    const costs = new Set([hair(eng.evaluate(0))]);
    const moves = eng
      .moves(prm.settlePlaces)
      .sort((a, b) => a.cost - b.cost)
      .filter(({ cost }) => !costs.has(hair(cost)) && costs.add(hair(cost)));
    const better: Candidate[] = [];
    for (const move of moves.slice(0, prm.settleTries)) {
      move.apply();
      count.tried++;
      const layout = eng.finish();
      const rules = rulesOf(eng);
      const broken = byRules(rules, stats);
      const text = JSON.stringify(layout);
      // Twins drawn the same stay so: a little less line is not worth two zones that look unlike.
      if (broken <= 0 && rules.unlike <= (stats.unlike ?? 0) && !seen.has(text)) {
        seen.add(text);
        const over = sizeOf(layout, prm);
        const next = asksOf(eng.m, layout, over, prm);
        if (broken < 0 || next < asks)
          better.push({ layout, stats: rules, over, asks: next, move });
      }
      restore();
    }
    better.sort((a, b) => byRules(a.stats, b.stats) || a.asks - b.asks);
    const promising = better.slice(0, prm.settleDraw);
    const drawings = draw(promising.map((next) => next.layout));
    const taken = promising.find((next, i) => {
      const lines = drawings.take(i);
      if (!lines) return false;
      const now: Drawn = { lines, over: next.over };
      if (!easier({ drawn: now, stats: next.stats }, { drawn, stats })) return false;
      drawn = now;
      return true;
    });
    drawings.done();
    if (taken) {
      ({ stats, asks } = taken);
      taken.move.apply();
      restore = eng.keep();
      count.taken++;
    }
    restore();
    if (!taken) break;
  }
  eng.stackCopies = false;
  return { from: { eng, restore, stackCopies }, drawn, stats, ...count };
}
