/**
 * The search for the picture of a diagram, from its first arrangement on (`arrangeFlow`).
 *
 * The search judges a place on boxes packed to the top left and on straight lines. Where the parts
 * stand in the end is only known once the final places are worked out. So the diagram is also arranged
 * from other starts, and in each of these pictures the places that cost the search little more than
 * the one taken, or less, are each finished, and taken where the picture is foretold to ask less of
 * its reader (`settle`). That is told without drawing, as a drawing takes as long as some forty such
 * tries; so the drawing only has the last word (`settleDrawn` in `drawn.ts`).
 *
 * The search is told as steps, the jobs it asks for (`jobs.ts`): the picture taken is the same
 * wherever they are done.
 */
import { settleDrawn } from './drawn';
import {
  type Count,
  distinct,
  drawOf,
  type From,
  type Job,
  type Listed,
  type Plain,
  type Settled,
  type Steps,
} from './jobs';
import { byRules, type Counted } from './judge';
import type { FlowParams } from './params';

/** Which of two keeps the rules better, or as well and is foretold to ask less. */
const better = (a: Plain, b: Plain): number => byRules(a.stats, b.stats) || a.asks - b.asks;

/** What the search found: the picture to take, and what was noted on the way to it. */
export interface Found {
  picture: Plain;
  /** From how many pictures the moves began (`settle`). */
  from: number;
  settled: Settled;
  drawn: Settled;
  shaken: Settled;
  /** What was counted on the pictures drawn, in their order. */
  judged: Counted[];
}

/**
 * The search of a diagram from its first picture on. It ends where nothing more comes of it: no clock
 * stops it, so a large diagram is searched as far as a small one, and takes as much longer.
 *
 * 1. The diagram is arranged from each of the starts in `FlowParams.starts`.
 * 2. From each of these pictures and the first, one part after another is moved while the picture
 *    is foretold to ask less of its reader (`settle`). Where a line then still leads against the
 *    arrows in all of them, the same is done from the starts in `FlowParams.strict`.
 * 3. The lines of those that promise most are drawn, and one is taken by them (`settleDrawn`).
 *
 * `parts`: how many boxes the diagram searched has but the whole; those of its other pieces, which
 * are laid out apart, are none of them. The shakes go by it (`patienceOf` in `drawn.ts`).
 */
export function* steps(first: Plain, prm: FlowParams, parts: number): Steps<Found> {
  const pictures = distinct([first, ...(yield* starts(prm.starts.length, false, [first]))]);
  const told = yield* settle(pictures, first, prm);
  let settled = told.pictures;
  if (settled[0]?.stats.astray && prm.strict.length > 0) {
    const strict = distinct(yield* starts(prm.strict.length, true, []));
    const more = yield* settle(strict, first, prm);
    settled = distinct([...settled, ...more.pictures]).sort((a, b) => byRules(a.stats, b.stats));
  }
  const drawn = yield* settleDrawn(first, settled, prm, parts);
  const { picture, judged, shaken } = drawn;
  return {
    picture,
    from: pictures.length,
    settled: told.settled,
    drawn: drawn.settled,
    shaken,
    judged,
  };
}

/** A picture on its way (`settle`). */
interface Way {
  picture: Plain;
  /** The moves tried on it and not taken, each by how much more it cost the search (`Engine.moves`). */
  tried: number[];
  /** No move was taken in the last round. */
  ended: boolean;
  /** How many rounds it went: with its start, it tells the way from any other (`Job`). */
  rounds: number;
}

/**
 * With a try of a round, those after it are named so many at a time: to the end of the next so many
 * (`roundOf`). So whoever hands them to other threads hands so many at once, and at least so many are
 * named ahead.
 */
const TRIES_AHEAD = 24;

/** A picture as it sets out on its way (`settle`). */
const wayOf = (picture: Plain): Way => ({ picture, tried: [], ended: false, rounds: 0 });

/** The moves of the next round of a way, listed: of its picture as it stands. */
const listOf = ({ picture, rounds }: Way): Job => ({
  key: `list ${picture.origin}.${rounds}`,
  kind: 'list',
  kept: picture.kept,
});

/** A picture as its moves are tried: without its places (`From`). */
const fromOf = ({ kept, stats, asks, origin }: Plain): From => ({ kept, stats, asks, origin });

/**
 * The next round of a way: each move of its picture (`Doer.list`) but those tried before is made and
 * finished, those that cost the search least first, each from the picture as the moves taken before
 * it in this round have left it, and taken where the picture then keeps the rules better, or as well
 * and is foretold to ask less (`Doer.try`). A move that sets the stages of a box whose stages a move
 * taken in this round has set is left out: found before that one, it would undo it.
 *
 * Few of the moves are taken, so most are tried from the same picture, and none of these depends on
 * another. So with each try, those after it from the same picture are named (`TRIES_AHEAD`): other
 * threads try them meanwhile. Once a move is taken, the moves after it are asked for anew, from the
 * picture it made. A try is named by the round, by how many moves were taken in it before, and by
 * the place of its move among the round's: two tries with one name try the same move from the same
 * picture. `then`: what is likely asked for after the round.
 *
 * Gives the picture the round ends with, the moves tried on the way for nothing, and what the round
 * counted.
 */
function* roundOf(
  way: Way,
  then: readonly Job[],
): Steps<{ picture: Plain; tried: number[]; count: Count }> {
  const name = `${way.picture.origin}.${way.rounds}`;
  const { listed } = yield { need: listOf(way), likely: [...then] };
  const tried = new Set(way.tried);
  // What costs as much more as a move tried before is the same move again, and left out.
  const moves = (listed as Listed[]).filter(({ more }) => !tried.has(more));
  const count: Count = { tried: 0, taken: 0 };
  /** The boxes whose stages were set in this round. */
  const set = new Set<number>();
  let { picture } = way;
  for (let next = 0; next < moves.length; ) {
    /** The moves still to try from the picture, by their places in the round. */
    const left: number[] = [];
    for (let at = next; at < moves.length; at++) {
      const { stages } = moves[at] as Listed;
      if (stages === undefined || !set.has(stages)) left.push(at);
    }
    const from = fromOf(picture);
    const tries = left.map(
      (at): Job => ({
        key: `try ${name} ${count.taken} ${at}`,
        kind: 'try',
        from,
        how: (moves[at] as Listed).how,
      }),
    );
    next = moves.length;
    for (const [i, need] of tries.entries()) {
      const end = Math.min(tries.length, (Math.floor(i / TRIES_AHEAD) + 2) * TRIES_AHEAD);
      const done = yield { need, likely: [...tries.slice(i + 1, end), ...then] };
      count.tried += done.count.tried;
      const at = left[i] as number;
      const { more, stages } = moves[at] as Listed;
      if (!done.picture) {
        tried.add(more);
        continue;
      }
      // Taken: what is left of the round goes on from the picture it made.
      if (stages !== undefined) set.add(stages);
      picture = done.picture;
      count.taken++;
      next = at + 1;
      break;
    }
  }
  return { picture, tried: [...tried], count };
}

/**
 * The diagram arranged from each of the `n` starts, or the strict ones. Meanwhile, the moves of the
 * pictures `before` and of those arranged so far may be listed (`settle`).
 */
function* starts(n: number, strict: boolean, before: readonly Plain[]): Steps<Plain[]> {
  const which = strict ? 'strict' : 'start';
  const jobs = Array.from(
    { length: n },
    (_, at): Job => ({ key: `${which} ${at}`, kind: 'start', at, strict }),
  );
  const laid: Plain[] = [];
  for (const [at, need] of jobs.entries()) {
    const going = distinct([...before, ...laid]).map((picture) => listOf(wayOf(picture)));
    const { picture } = yield { need, likely: [...jobs.slice(at + 1), ...going] };
    laid.push(picture as Plain);
  }
  return laid;
}

/**
 * Moves one part after another in each of the pictures. They go on in turn, round by round, each
 * until a round takes no move of it (`roundOf`); after `prm.settle` rounds, or where no picture took a
 * move, they have settled. Returns them all where they ended, the best foretold first. `first` is only
 * named: it is likely drawn afterwards.
 */
function* settle(
  pictures: readonly Plain[],
  first: Plain,
  prm: FlowParams,
): Steps<{ pictures: Plain[]; settled: Settled }> {
  let ways = pictures.map(wayOf);
  const byPicture = (a: Way, b: Way): number => better(a.picture, b.picture);
  let rounds = 0;
  let tried = 0;
  let taken = 0;
  for (let before = -1; rounds < prm.settle && taken > before; rounds++) {
    before = taken;
    ways.sort(byPicture);
    // Two that have come to the same picture go on as one.
    const apart = new Set(distinct(ways.map(({ picture }) => picture)));
    ways = ways.filter(({ picture }) => apart.has(picture));
    for (const [i, way] of ways.entries()) {
      if (way.ended) continue;
      // The rounds the others go next are listed meanwhile, and the pictures of those that have ended
      // are likely drawn next: every thread there is tries the moves of this round, and the drawing
      // of a picture that moves on would be for nothing.
      const going = [...ways.slice(i + 1), ...ways.slice(0, i)].filter((w) => !w.ended);
      const drawn = [first, ...ways.filter((w) => w.ended).map((w) => w.picture)];
      const then = [...going.map(listOf), ...distinct(drawn).map(drawOf)];
      const round = yield* roundOf(way, then);
      tried += round.count.tried;
      taken += round.count.taken;
      way.picture = round.picture;
      way.tried = round.tried;
      way.ended = round.count.taken === 0;
      way.rounds++;
    }
  }
  ways.sort(byPicture);
  return { pictures: ways.map((way) => way.picture), settled: { rounds, tried, taken } };
}
