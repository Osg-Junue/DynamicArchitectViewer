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
import type { RailMeasure } from '../routerHook';
import type { Engine } from './engine';
import { asksOf, byRules, type Drawn, type FlowLayoutStats, readingCost, sizeOf } from './judge';
import type { FlowParams } from './params';

/** The arrangement a picture was finished from, to go on from there. */
export interface Arrangement {
  eng: Engine;
  /** Brings the arrangement back into the engine. */
  restore: () => void;
  /** 1 where copies were asked to stand one above the other (`FlowParams.usePeers`). */
  usePeers: number;
}

/** How often the picture the engine finished last breaks the rules that come before the lines. */
export function rulesOf(eng: Engine): { unstacked: number; astray: number } {
  return { unstacked: eng.unstacked() + eng.misdrawn, astray: eng.astray };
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

/**
 * Moves one part after another from the picture `first` while its lines get better, in `prm.settle`
 * rounds at most. `restore` brings the arrangement it ends in back into the engine.
 */
export function settle(
  from: Arrangement,
  first: { layout: Layout; drawn: Drawn; stats: FlowLayoutStats },
  prm: FlowParams,
  draw: (layout: Layout) => RailMeasure,
): { restore: () => void; rounds: number; tried: number; taken: number } {
  const { eng } = from;
  let { restore } = from;
  let { drawn, stats } = first;
  let asks = asksOf(eng.m, first.layout, drawn.over, prm);
  const seen = new Set([JSON.stringify(first.layout)]);
  const count = { rounds: 0, tried: 0, taken: 0 };
  restore();
  eng.prm.usePeers = from.usePeers;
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
      if (broken <= 0 && !seen.has(text)) {
        seen.add(text);
        const over = sizeOf(layout, prm);
        const next = asksOf(eng.m, layout, over, prm);
        if (broken < 0 || next < asks)
          better.push({ layout, stats: rules, over, asks: next, move });
      }
      restore();
    }
    better.sort((a, b) => byRules(a.stats, b.stats) || a.asks - b.asks);
    let taken = false;
    for (const next of better.slice(0, prm.settleDraw)) {
      const lines: Drawn = { lines: draw(next.layout), over: next.over };
      if ((byRules(next.stats, stats) || readingCost(lines) - readingCost(drawn) + SEEN) >= 0)
        continue;
      ({ stats, asks } = next);
      drawn = lines;
      next.move.apply();
      restore = eng.keep();
      count.taken++;
      taken = true;
      break;
    }
    restore();
    if (!taken) break;
  }
  eng.prm.usePeers = 0;
  return { restore, ...count };
}
