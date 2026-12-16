/**
 * The last moves of one part at a time, judged on finished pictures.
 *
 * The search judges a place on boxes packed to the top left and on straight lines. Where the parts
 * stand in the end is only known once the coordinates are worked out. So the places that cost the
 * search little more than the one taken, or less, are each finished, and taken where the picture is
 * foretold to ask less of its reader (`settle`). That is told without drawing, as a drawing takes as
 * long as some forty such tries; so the drawing only has the last word (`settleDrawn`).
 */
import type { Layout } from '../metrics';
import type { RailsHandedOver } from '../routerHook';
import type { Engine } from './engine';
import {
  asksOf,
  byRules,
  type Counted,
  countedOf,
  type Picture,
  pictureOf,
  readingCost,
} from './judge';
import type { FlowParams } from './params';
import type { Move } from './search';

/** What a drawing takes, in pictures finished and foretold. */
const DRAWING = 40;

/** No picture goes on after this many times `FlowParams.effort`. */
const AT_MOST = 10;

/** A picture less than this much easier to read (`readingCost`) is not seen to be so. */
const SEEN = 0.25;

/**
 * What was done since it was made, counted so that it stands for about the same time whatever the
 * size of the diagram: a cost of the search takes as long as there are lines, and a picture finished
 * and foretold as their square.
 */
class Work {
  tried = 0;
  taken = 0;
  drawn = 0;
  private readonly lines: number;
  private readonly from: number;

  constructor(private readonly engines: readonly Engine[]) {
    this.lines = (engines[0]?.m.edges.length ?? 0) + 10;
    this.from = this.evals();
  }

  private evals(): number {
    return this.engines.reduce((sum, eng) => sum + eng.evals, 0);
  }

  done(): number {
    const tries = this.tried + DRAWING * this.drawn;
    return (tries * this.lines + this.evals() - this.from) * this.lines;
  }
}

const foretold = (p: Picture, prm: FlowParams): number => asksOf(p.eng.m, p, prm);

/** The picture a move makes of `now`, where it keeps the rules as well. */
function after(move: Move, now: Picture, prm: FlowParams): Picture | undefined {
  move.apply();
  const next = pictureOf(now.eng, prm);
  return byRules(next.stats, now.stats) <= 0 ? next : undefined;
}

/** Of pictures that are the same, the first. */
export function distinct(pictures: readonly Picture[]): Picture[] {
  const seen = new Set<string>();
  return pictures.filter(({ layout }) => {
    const text = JSON.stringify(layout);
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
}

/** A picture on its way (`settle`). */
interface Way {
  picture: Picture;
  /** What it is foretold to ask of its reader. */
  asks: number;
  /** The moves tried on it and not taken, each by how much more it cost the search (`Engine.moves`). */
  tried: Set<number>;
  /** No move was taken in the last round. */
  ended: boolean;
}

/** Which of two keeps the rules better, or as well and is foretold to ask less. */
const better = (a: Way, b: Way): number =>
  byRules(a.picture.stats, b.picture.stats) || a.asks - b.asks;

/** What came of the moves: the rounds, the pictures finished, and the moves taken. */
export interface Settled {
  rounds: number;
  tried: number;
  taken: number;
}

/**
 * Moves one part after another in each of the pictures. They go on side by side, round by round: all
 * of them until `prm.effort` is used up, and after that the best foretold alone; but all of them
 * while even the best breaks a rule. Returns them all where they ended, the best foretold first.
 */
export function settle(
  pictures: readonly Picture[],
  prm: FlowParams,
): { pictures: Picture[]; settled: Settled } {
  let ways = pictures.map(
    (picture): Way => ({ picture, asks: foretold(picture, prm), tried: new Set(), ended: false }),
  );
  const work = new Work(pictures.map(({ eng }) => eng));
  let rounds = 0;
  for (let taken = -1; rounds < prm.settle && work.taken > taken; rounds++) {
    ({ taken } = work);
    ways.sort(better);
    // Two that have come to the same picture go on as one.
    const apart = new Set(distinct(ways.map(({ picture }) => picture)));
    ways = ways.filter(({ picture }) => apart.has(picture));
    const [best, ...others] = ways as [Way, ...Way[]];
    const { unstacked, astray } = best.picture.stats;
    for (const way of [best, ...others]) {
      const on = way === best || unstacked + astray > 0;
      const most = on ? AT_MOST * prm.effort : prm.effort;
      if (!way.ended && work.done() < most) goOn(way, prm, work);
    }
  }
  ways.sort(better);
  const { tried, taken } = work;
  return { pictures: ways.map((way) => way.picture), settled: { rounds, tried, taken } };
}

/**
 * One round of a picture: the places that cost the search least (`Engine.moves`) are finished one
 * after another, each from the arrangement as those taken before it have left it, and taken where
 * the picture keeps the rules better, or as well and is foretold to ask less.
 */
function goOn(way: Way, prm: FlowParams, work: Work): void {
  way.picture.restore();
  way.ended = true;
  /** The boxes whose stages were set in this round: a move found before it would undo that. */
  const set = new Set<number>();
  for (const move of way.picture.eng.moves(prm.settleTries, prm.settlePlaces, way.tried)) {
    if (move.stages !== undefined && set.has(move.stages)) continue;
    work.tried++;
    const next = after(move, way.picture, prm);
    const asks = next ? foretold(next, prm) : 0;
    if (next && (byRules(next.stats, way.picture.stats) < 0 || asks < way.asks - prm.settleGain)) {
      way.picture = next;
      way.asks = asks;
      way.ended = false;
      if (move.stages !== undefined) set.add(move.stages);
      work.taken++;
    } else {
      way.tried.add(move.more);
      way.picture.restore();
    }
  }
}

/**
 * The picture to take, by the drawn lines: `first`, as it was arranged, or one of those settled, the
 * best foretold first.
 *
 * Drawn are the first one, and of the others the `prm.drawMost` that break the rules as seldom as the
 * best. Each is taken where it is seen to ask less of its reader than the one before it
 * (`readingCost`): so a diagram that reads well as it was arranged stays so. From there one part after
 * another is moved again, now whatever the picture is foretold to ask: the `prm.settleDraw` that are
 * foretold best are drawn, and the first that is seen to ask less is taken, until none does or
 * `prm.effort` is used up.
 */
export function settleDrawn(
  first: Picture,
  settled: readonly Picture[],
  prm: FlowParams,
  draw: (layouts: readonly Layout[]) => RailsHandedOver,
): { picture: Picture; judged: Counted[]; settled: Settled } {
  let best = settled[0] as Picture;
  let least = Number.POSITIVE_INFINITY;
  const judged: Counted[] = [];
  /** The pictures drawn so far. */
  const seen = new Set<string>();
  const work = new Work([best.eng]);
  /** Draws these and takes each that is seen to ask less than the best, or only the first that is. */
  const choose = (these: readonly Picture[], only: boolean): boolean => {
    const drawings = draw(these.map(({ layout }) => layout));
    let any = false;
    try {
      for (const [i, picture] of these.entries()) {
        const lines = drawings.take(i);
        if (!lines) break;
        work.drawn++;
        seen.add(JSON.stringify(picture.layout));
        const drawn = { ...picture, lines };
        const taken = readingCost(drawn) < least - SEEN;
        judged.push({ ...countedOf(drawn), taken });
        if (!taken) continue;
        best = picture;
        least = readingCost(drawn);
        any = true;
        if (only) break;
      }
    } finally {
      drawings.done();
    }
    return any;
  };
  const asSeldom = ({ stats }: Picture): boolean =>
    byRules(stats, (settled[0] as Picture).stats) <= 0;
  const others = distinct([first, ...settled])
    .slice(1)
    .filter(asSeldom)
    .slice(0, prm.drawMost);
  let rounds = 0;
  if (choose(asSeldom(first) ? [first, ...others] : others, false) && prm.settle > 0) {
    const tried = new Set<number>();
    for (let any = true; any && work.done() < prm.effort; rounds++) {
      best.restore();
      const known = new Set(seen);
      const next: Array<{ picture: Picture; asks: number }> = [];
      for (const move of best.eng.moves(prm.settleTries, prm.settlePlaces, tried)) {
        work.tried++;
        const picture = after(move, best, prm);
        const text = picture ? JSON.stringify(picture.layout) : '';
        if (picture && !known.has(text)) {
          known.add(text);
          next.push({ picture, asks: foretold(picture, prm) });
        } else tried.add(move.more);
        best.restore();
      }
      next.sort((a, b) => a.asks - b.asks);
      any = choose(
        next.slice(0, prm.settleDraw).map(({ picture }) => picture),
        true,
      );
      if (any) work.taken++;
    }
  }
  return { picture: best, judged, settled: { rounds, tried: work.tried, taken: work.taken } };
}
