/**
 * The last word of the search (`steps` in `settle.ts`): the pictures that promise most are drawn,
 * moved and shaken, and taken by their drawn lines (`settleDrawn`); and how the pictures that go on
 * from there (the goers) go ahead on other threads.
 */

import {
  type Ask,
  distinct,
  drawOf,
  type Job,
  lotsAhead,
  type Plain,
  type Settled,
  type Steps,
} from './jobs';
import { type Asked, askedOf, byRules, type Counted, countedOf, readsBetter } from './judge';
import type { FlowParams } from './params';

/** A picture is shaken no more once nothing came of it so many times running. */
const IDLE = 40;

/** A picture less than this much easier to read (`readingCost`) is not seen to be so. */
const SEEN = 0.25;

/**
 * The picture to take, by the drawn lines: `first`, as it was arranged, or one of those settled, the
 * best foretold first.
 *
 * Drawn are the first one, and of the others the `prm.drawMost` that break the rules as seldom as the
 * best. Each is taken where it is seen to ask less of its reader than the one before it
 * (`readingCost`): so a diagram that reads well as it was arranged stays so. From there one part after
 * another is moved again, now whatever the picture is foretold to ask: the `prm.settleDraw` that are
 * foretold best are drawn, and the first that is seen to ask less is taken, until none does
 * (`descend`). What no single move makes better is then shaken, until nothing comes of it (`shake`).
 * No clock ends either: a picture is worked on to its end, whatever the size of its diagram.
 *
 * A picture that loses as it was arranged may read best once its parts are moved: so this is done
 * from each of the `prm.drawnOn` that read best when first drawn (each a goer), and the one that then
 * reads best is taken; the first of them where the others are not seen to read better.
 *
 * A goer's descent goes on from what was drawn before it, but only a little of that matters: whether
 * a picture was drawn before, for the few it comes to. So the goers after the first are named, as the
 * first begins, from what was drawn by then (`Ahead`): another thread may go the descent of each
 * meanwhile. What went ahead is taken where it went as it goes from where the search then is
 * (`wentAlike`); else it is gone here. Its shake is the search's: many short tries, which several
 * threads do at once (`lotsAhead`).
 */
export function* settleDrawn(
  first: Plain,
  settled: readonly Plain[],
  prm: FlowParams,
): Steps<{ picture: Plain; judged: Counted[]; settled: Settled; shaken: Settled }> {
  const top = settled[0] as Plain;
  const d = drawing(top, [], 0);
  /** The pictures drawn first, with what each asks. */
  const met: Array<{ picture: Plain; asked: Asked }> = [];
  const asSeldom = ({ stats }: Plain): boolean => byRules(stats, top.stats) <= 0;
  const others = distinct([first, ...settled])
    .slice(1)
    .filter(asSeldom)
    .slice(0, prm.drawMost);
  const drawnFirst = yield* choose(d, asSeldom(first) ? [first, ...others] : others, met);
  const order = (a: { asked: Asked }, b: { asked: Asked }): number =>
    a.asked.misread - b.asked.misread || a.asked.cost - b.asked.cost;
  const from = { picture: d.best, asked: d.least };
  const descends = drawnFirst && prm.settle > 0;
  const goers = descends
    ? [from, ...met.filter(({ picture }) => picture !== from.picture).sort(order)].slice(
        0,
        Math.max(1, prm.drawnOn),
      )
    : [from];
  /** Where each goer descends from: its picture, and what the search holds as it begins. */
  const fromOf = (goer: number): GoerFrom => {
    const { picture, asked } = goers[goer] as { picture: Plain; asked: Asked };
    return { goer, picture, asked, seen: [...d.seen], rounds: d.rounds };
  };
  const ahead: Ahead = { jobs: new Map(), in: new Map() };
  if (descends)
    for (const goer of goers.keys()) if (goer > 0) ahead.jobs.set(goer, goerJob(fromOf(goer)));
  let end: { picture: Plain; asked: Asked } | undefined;
  const shaken: Settled = { rounds: 0, taken: 0, tried: 0 };
  for (const goer of goers.keys()) {
    let best = goers[goer] as { picture: Plain; asked: Asked };
    let scope = `shake ${goer}`;
    if (descends) {
      const from = fromOf(goer);
      const went = takenAhead(ahead, from) ?? (yield* descentHere(from, ahead, d));
      d.tried += went.tried;
      d.taken += went.taken;
      d.rounds += went.rounds;
      d.judged.push(...went.judged);
      for (const print of went.drawn) d.seen.add(print);
      best = { picture: went.best, asked: went.least };
      // The shakes named ahead of a descent gone ahead were named before it was taken.
      if (went.ahead) scope = `shake ${goer} ahead`;
    }
    // On a copy of what was drawn: the goers after this one are named from what was drawn before it.
    const steps = shake(scope, best.picture, best.asked, prm, new Set(d.seen));
    const shook = yield* raced(steps, ahead, goer + 1, d.seen);
    for (const print of shook.drawn) d.seen.add(print);
    shaken.rounds += shook.shaken.rounds;
    shaken.taken += shook.shaken.taken;
    shaken.tried += shook.shaken.tried;
    if (!end || readsBetter(shook.asked, end.asked, SEEN)) end = shook;
  }
  const { tried, taken } = d;
  const { picture } = end as { picture: Plain; asked: Asked };
  return { picture, judged: d.judged, settled: { rounds: d.rounds, tried, taken }, shaken };
}

/** What a descent (`descend`) goes on from, and adds to as it goes. */
interface Drawing {
  /** The picture taken so far, and what it asks of its reader. */
  best: Plain;
  least: Asked;
  /** What was counted on the pictures drawn, in their order. */
  judged: Counted[];
  /** The pictures drawn so far, by their prints. */
  seen: Set<number>;
  /** The moves finished, and the rounds that took one. */
  tried: number;
  taken: number;
  /** The rounds of moves so far: each names its job. */
  rounds: number;
  /** The prints looked up in `seen`: a picture drawn meanwhile elsewhere matters only if among them. */
  looked: Set<number>;
}

const drawing = (
  best: Plain,
  seen: readonly number[],
  rounds: number,
  least: Asked = { misread: Number.POSITIVE_INFINITY, cost: Number.POSITIVE_INFINITY },
): Drawing => ({
  best,
  least,
  judged: [],
  seen: new Set(seen),
  tried: 0,
  taken: 0,
  rounds,
  looked: new Set(),
});

/**
 * Draws these and takes each that is seen to read better than the best; with `met`, notes each with
 * what it asks, else takes only the first that reads better.
 */
function* choose(
  d: Drawing,
  these: readonly Plain[],
  met?: Array<{ picture: Plain; asked: Asked }>,
): Steps<boolean> {
  let any = false;
  for (const [i, picture] of these.entries()) {
    const { lines } = yield { need: drawOf(picture), likely: these.slice(i + 1).map(drawOf) };
    if (!lines) break;
    d.seen.add(picture.print);
    const drawn = { ...picture, lines };
    const asked = askedOf(drawn);
    met?.push({ picture, asked });
    const taken = readsBetter(asked, d.least, SEEN);
    d.judged.push({ ...countedOf(drawn), taken });
    if (!taken) continue;
    d.best = picture;
    d.least = asked;
    any = true;
    if (!met) break;
  }
  return any;
}

/**
 * Where a goer of `settleDrawn` descends from (`descentSteps`): its picture and what that asks, and
 * what the search held as it began: the pictures drawn, and the rounds gone. All plain data, for
 * another thread.
 */
export interface GoerFrom {
  goer: number;
  picture: Plain;
  asked: Asked;
  seen: number[];
  rounds: number;
}

/** What came of a goer's descent (`descentSteps`), as `settleDrawn` takes it. */
export interface Descent {
  goer: number;
  /** The picture it ended with, and what it asks. */
  best: Plain;
  least: Asked;
  /** What was counted on the pictures it drew, in their order, and their prints. */
  judged: Counted[];
  drawn: number[];
  /** The moves it finished, the rounds that took one, and the rounds it went. */
  tried: number;
  taken: number;
  rounds: number;
  /** The prints it looked up among those drawn (`Drawing.looked`). */
  looked: number[];
}

/** What came of a shake (`shake`): the picture, what it asks, and the prints drawn. */
interface Shook {
  picture: Plain;
  asked: Asked;
  shaken: Settled;
  drawn: number[];
}

/** A descent gone ahead and taken: its shakes are named apart. */
type Taken = Descent & { ahead?: true };

type GoerJob = Job & { kind: 'goer' };

const goerJob = (from: GoerFrom): GoerJob => ({ key: `goer ${from.goer}`, kind: 'goer', from });

/** A goer's descent (`descend`), from `from` alone. */
export function* descentSteps(from: GoerFrom): Steps<Descent> {
  const { goer, picture, asked, seen, rounds } = from;
  const d = drawing(picture, seen, rounds, asked);
  yield* descend(d, goer);
  return {
    goer,
    best: d.best,
    least: d.least,
    judged: d.judged,
    drawn: [...d.seen].slice(seen.length),
    tried: d.tried,
    taken: d.taken,
    rounds: d.rounds - rounds,
    looked: [...d.looked],
  };
}

/**
 * Whether a descent that went from `was` went as it goes from `now`: it looked up none of the pictures
 * drawn since. The goer is the same, and nothing else of what it goes from differs (`fromOf` in
 * `settleDrawn`), but `rounds`, which only names its jobs: so every job it asked for and every answer
 * it took is the same.
 */
function wentAlike(went: Descent, was: GoerFrom, now: GoerFrom): boolean {
  return !drawnSince(went.looked, was.seen, now.seen);
}

/** Whether any of the prints `looked` up was drawn by now (`seen`) but not before (`known`). */
function drawnSince(
  looked: readonly number[],
  known: readonly number[],
  seen: Iterable<number>,
): boolean {
  const before = new Set(known);
  const asked = new Set(looked);
  for (const print of seen) if (!before.has(print) && asked.has(print)) return true;
  return false;
}

/**
 * The goers after the first, named as the first begins (`settleDrawn`), and the descents of those that
 * came in.
 */
interface Ahead {
  jobs: Map<number, GoerJob>;
  in: Map<number, Descent>;
}

/** The descent of a goer gone ahead, where it came in and went as it goes from `from`. */
function takenAhead(ahead: Ahead, from: GoerFrom): Taken | undefined {
  const went = ahead.in.get(from.goer);
  const job = ahead.jobs.get(from.goer);
  return went && job && wentAlike(went, job.from, from) ? { ...went, ahead: true } : undefined;
}

/** What is taken in place of the job asked, where the descent of the goer named comes in first, and goes. */
interface Race<T> {
  key: string;
  take: (went: Descent) => T | undefined;
}

/**
 * An ask, with the goers ahead from `after` on: those whose descents are not in yet named first, and
 * their answers, and `first` before them, asked for `instead`; and the shakes of the descents in (but
 * for one that looked up a picture drawn since, `seen`), after the jobs asked.
 */
function withAhead(
  ask: Ask,
  ahead: Ahead,
  after: number,
  seen: ReadonlySet<number>,
  first?: string,
): Ask {
  const named = [...ahead.jobs.values()].filter(({ from }) => from.goer >= after);
  const wanted = named.filter(({ from }) => !ahead.in.has(from.goer));
  const shakes = named.flatMap(({ from }) => {
    const went = ahead.in.get(from.goer);
    if (!went || drawnSince(went.looked, from.seen, seen)) return [];
    const sure = new Set([...seen, ...went.drawn]);
    return lotsAhead(`shake ${from.goer} ahead`, went.best, 0, sure);
  });
  const instead = [...(first ? [first] : []), ...wanted.map(({ key }) => key)];
  return {
    need: ask.need,
    likely: [...wanted, ...ask.likely, ...shakes],
    ...(instead.length > 0 && { instead }),
  };
}

/**
 * The search goes on with `steps`, with the goers ahead from `after` on (`withAhead`), each descent of
 * theirs kept as it is handed in place of a job asked for; or, where the descent `race` waits for
 * comes in first, and is taken, what it takes.
 */
function* raced<T>(
  steps: Steps<T>,
  ahead: Ahead,
  after: number,
  seen: ReadonlySet<number>,
  race?: Race<T>,
): Steps<T> {
  let first = race;
  for (let turn = steps.next(); ; ) {
    if (turn.done) return turn.value;
    const done = yield withAhead(turn.value, ahead, after, seen, first?.key);
    const { went } = done;
    if (!went) {
      turn = steps.next(done);
      continue;
    }
    if (first?.key === `goer ${went.goer}`) {
      const taken = first.take(went);
      if (taken) return taken;
      first = undefined;
    }
    ahead.in.set(went.goer, went);
  }
}

/**
 * A goer's descent, gone here, the goers after it gone ahead beside it (`raced`); or, where its own
 * descent gone ahead comes in meanwhile and went as it goes from here, that one.
 */
function* descentHere(from: GoerFrom, ahead: Ahead, d: Pick<Drawing, 'seen'>): Steps<Taken> {
  const job = ahead.jobs.get(from.goer);
  const race: Race<Taken> | undefined =
    job && !ahead.in.has(from.goer)
      ? {
          key: job.key,
          take: (went) => (wentAlike(went, job.from, from) ? { ...went, ahead: true } : undefined),
        }
      : undefined;
  return yield* raced(descentSteps(from), ahead, from.goer + 1, d.seen, race);
}

/** One part after another is moved from the best, while a move is seen to make it read better. */
function* descend(d: Drawing, goer: number): Steps<void> {
  let tried: number[] = [];
  for (let any = true; any; d.rounds++) {
    const need: Job = {
      key: `moves ${goer} ${d.rounds}`,
      kind: 'moves',
      picture: d.best,
      tried,
      seen: [...d.seen],
    };
    // Where none of its moves is taken, the picture is shaken next.
    const done = yield { need, likely: lotsAhead(`shake ${goer}`, d.best, 0, d.seen) };
    d.tried += done.count.tried;
    tried = done.tried as number[];
    for (const print of done.looked as number[]) d.looked.add(print);
    any = yield* choose(d, done.next as Plain[]);
    if (any) d.taken++;
  }
}

/**
 * Shakes a picture: where no single move makes it better, several at once may. Again and again a few
 * parts are set elsewhere (`Doer.lot`), whatever that costs, and what stands around them is moved one
 * part after another as in `settle`; in the first round the parts shaken stay where they were put, or
 * they would only be put back. What comes of it is drawn, unless it was before (`seen`, which it adds
 * to), and taken where it reads better than the best so far (`readsBetter`; `first` asks `asked`).
 * Which parts are shaken was found to matter little, and how often to matter much: so they are drawn
 * by lot, until nothing came of it `IDLE` times running, and by nothing else: a large diagram, where
 * more can come of it, is shaken longer. The picture stays as it was where the gain is not seen.
 * `scope` names the shake (`lotsAhead`). With `prm.shake` 0, or no last moves at all, none is shaken.
 */
function* shake(
  scope: string,
  first: Plain,
  asked: Asked,
  prm: FlowParams,
  seen: Set<number>,
): Steps<Shook> {
  let best = first;
  let least = asked;
  const shakes = { rounds: 0, taken: 0 };
  let tried = 0;
  const drawn: number[] = [];
  const shaking = prm.settle > 0 && prm.shake > 0;
  for (let idle = 0, at = 0; shaking && idle < IDLE; idle++, at++) {
    shakes.rounds++;
    // Most shakes change nothing: those after this one are likely shakes of the same picture.
    const named = lotsAhead(scope, best, at, seen, IDLE - idle);
    const [need, ...likely] = named as [Job, ...Job[]];
    const done = yield { need, likely };
    if (done.none) break;
    tried += done.count.tried;
    const picture = done.picture as Plain;
    if (seen.has(picture.print) || byRules(picture.stats, best.stats) > 0) continue;
    seen.add(picture.print);
    drawn.push(picture.print);
    if (!done.lines) break;
    const next = askedOf({ ...picture, lines: done.lines });
    if (!readsBetter(next, least, 1e-6)) continue;
    best = picture;
    least = next;
    idle = -1;
    shakes.taken++;
  }
  const better = readsBetter(least, asked, SEEN);
  return {
    picture: better ? best : first,
    asked: better ? least : asked,
    shaken: { ...shakes, tried },
    drawn,
  };
}
