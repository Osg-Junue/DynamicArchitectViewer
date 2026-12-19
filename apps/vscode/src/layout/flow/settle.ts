/**
 * The search for the picture of a diagram, from its first arrangement on (`arrangeFlow`).
 *
 * The search judges a place on boxes packed to the top left and on straight lines. Where the parts
 * stand in the end is only known once the coordinates are worked out. So the diagram is also arranged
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
  distinct,
  drawOf,
  type Job,
  type Plain,
  type Settled,
  type Steps,
  type Way,
  Work,
} from './jobs';
import { byRules, type Counted } from './judge';
import type { FlowParams } from './params';

/** No picture goes on after this many times `FlowParams.effort`. */
const AT_MOST = 10;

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
 * The search of a diagram from its first picture on; `size`: the lines `linesOf` counts its work by.
 *
 * 1. The diagram is arranged from each of the starts in `FlowParams.starts`.
 * 2. From each of these pictures and the first, one part after another is moved while the picture
 *    is foretold to ask less of its reader (`settle`). Where a line then still leads against the
 *    arrows in all of them, the same is done from the starts in `FlowParams.strict`.
 * 3. The lines of those that promise most are drawn, and one is taken by them (`settleDrawn`).
 */
export function* steps(first: Plain, prm: FlowParams, size: number): Steps<Found> {
  const pictures = distinct([first, ...(yield* starts(prm.starts.length, false, [first]))]);
  const told = yield* settle(pictures, first, prm, size);
  let settled = told.pictures;
  if (settled[0]?.stats.astray && prm.strict.length > 0) {
    const strict = distinct(yield* starts(prm.strict.length, true, []));
    const more = yield* settle(strict, first, prm, size);
    settled = distinct([...settled, ...more.pictures]).sort((a, b) => byRules(a.stats, b.stats));
  }
  const drawn = yield* settleDrawn(first, settled, prm, size);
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

/** The first round of a picture, as it is asked for (`settle`). */
const wayOf = (picture: Plain): Way => ({ picture, tried: [], ended: false, rounds: 0 });

/** The next round of a way: it holds the way as it stands, which does not change it. */
const onOf = (way: Way): Job => ({
  key: `on ${way.picture.origin}.${way.rounds}`,
  kind: 'on',
  way: { ...way },
});

/**
 * The diagram arranged from each of the `n` starts, or the strict ones. Meanwhile, the pictures
 * `before` and those arranged so far may go on (`settle`).
 */
function* starts(n: number, strict: boolean, before: readonly Plain[]): Steps<Plain[]> {
  const which = strict ? 'strict' : 'start';
  const jobs = Array.from(
    { length: n },
    (_, at): Job => ({ key: `${which} ${at}`, kind: 'start', at, strict }),
  );
  const laid: Plain[] = [];
  for (const [at, need] of jobs.entries()) {
    const going = distinct([...before, ...laid]).map((picture) => onOf(wayOf(picture)));
    const { picture } = yield { need, likely: [...jobs.slice(at + 1), ...going] };
    laid.push(picture as Plain);
  }
  return laid;
}

/**
 * Moves one part after another in each of the pictures. They go on side by side, round by round: all
 * of them until `prm.effort` is used up, and after that the best foretold alone; but all of them
 * while even the best breaks a rule. Returns them all where they ended, the best foretold first.
 * `first` is only named: it is likely drawn afterwards.
 */
function* settle(
  pictures: readonly Plain[],
  first: Plain,
  prm: FlowParams,
  size: number,
): Steps<{ pictures: Plain[]; settled: Settled }> {
  let ways = pictures.map(wayOf);
  const work = new Work(size);
  const byPicture = (a: Way, b: Way): number => better(a.picture, b.picture);
  let rounds = 0;
  for (let taken = -1; rounds < prm.settle && work.taken > taken; rounds++) {
    ({ taken } = work);
    ways.sort(byPicture);
    // Two that have come to the same picture go on as one.
    const apart = new Set(distinct(ways.map(({ picture }) => picture)));
    ways = ways.filter(({ picture }) => apart.has(picture));
    const [best] = ways as [Way, ...Way[]];
    const { unstacked, astray } = best.picture.stats;
    for (const [i, way] of ways.entries()) {
      const on = way === best || unstacked + astray > 0;
      const most = on ? AT_MOST * prm.effort : prm.effort;
      if (way.ended || work.done() >= most) continue;
      // The others go on meanwhile while all go on (within `prm.effort`, or while the best breaks a
      // rule), and their pictures are likely drawn next.
      const going = [...ways.slice(i + 1), ...ways.slice(0, i)].filter((w) => !w.ended);
      const drawn = [first, ...ways.filter((w) => w !== way).map((w) => w.picture)];
      const all = work.done() < prm.effort || unstacked + astray > 0;
      const likely = [...(all ? going.map(onOf) : []), ...distinct(drawn).map(drawOf)];
      const done = yield { need: onOf(way), likely };
      const next = done.way as Way;
      work.add(done.count);
      // A way that took no move keeps its picture as it was handed over.
      if (done.count.taken > 0) way.picture = next.picture;
      way.tried = next.tried;
      way.ended = next.ended;
      way.rounds++;
    }
  }
  ways.sort(byPicture);
  const { tried, taken } = work;
  return { pictures: ways.map((way) => way.picture), settled: { rounds, tried, taken } };
}
