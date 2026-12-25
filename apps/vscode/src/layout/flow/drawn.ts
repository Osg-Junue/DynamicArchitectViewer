/**
 * The last word of the search (`steps` in `settle.ts`): the pictures that promise most are drawn,
 * moved and shaken, and taken by their drawn lines (`settleDrawn`); and how the pictures that go on
 * from there (the goers) go ahead on other threads.
 */

import {
  AHEAD,
  type Ask,
  distinct,
  drawOf,
  type Job,
  lotsAhead,
  type Plain,
  type Settled,
  type Steps,
  WIDEST,
} from './jobs';
import { type Asked, askedOf, byRules, type Counted, countedOf, readsBetter } from './judge';
import type { FlowParams } from './params';

/**
 * A goer after the first begins only while the shakes of the goers before it that came to nothing are
 * fewer than this, all taken together (`settleDrawn`).
 */
const SHAKES = 240;

/** A stage of a shake goes on for this many shakes of no gain at least (`patienceOf`). */
const PATIENCE = 10;

/** A picture less than this much easier to read (`readingCost`) is not seen to be so. */
const SEEN = 0.25;

/**
 * The picture to take, by the drawn lines: `first`, as it was arranged, or one of those settled, the
 * best foretold first.
 *
 * Drawn are the first one, and all the others that break the rules as seldom as the best. Each is
 * taken where it is seen to ask less of its reader than the one before it (`readingCost`): so a
 * diagram that reads well as it was arranged stays so. From there one part after another is moved
 * again, now whatever the picture is foretold to ask: they are drawn, the one foretold best first,
 * and the first that is seen to ask less is taken, until none does (`descend`). What no single move
 * makes better is then shaken, until nothing comes of it (`shake`). No clock ends either: a picture
 * is worked on to its end, whatever the size of its diagram.
 *
 * A picture that loses as it was arranged may read best once its parts are moved: so this is done
 * from those drawn, one after another (each a goer), the best drawn first, and the one that then
 * reads best is taken: all were worked to their end, and of two finished pictures the one that asks
 * less is the one to take, however little less (a tie stays with the first). The goers share the
 * shakes that come to nothing: one begins only while those of the goers before it are fewer than
 * `SHAKES`. A small diagram, whose shakes are soon at their end, so goes from every picture drawn; a
 * large one, where a shake has more parts to go through (`patienceOf`), from the first few, and each
 * the deeper: there the same work was found to end better in one long search than in several short.
 *
 * A goer's descent goes on from what was drawn before it, but only a little of that matters: whether
 * a picture was drawn before, for the few it comes to. So the goers after the first are named, as the
 * first begins, from what was drawn by then (`Ahead`): another thread may go the descent of each
 * meanwhile, but for a goer that cannot begin any more however soon the shakes before it end
 * (`mayBegin`). What went ahead is taken where it went as it goes from where the search then is
 * (`wentAlike`); else it is gone here. Its shake is the search's: many short tries, which several
 * threads do at once (`lotsAhead`).
 */
export function* settleDrawn(
  first: Plain,
  settled: readonly Plain[],
  prm: FlowParams,
  parts: number,
): Steps<{ picture: Plain; judged: Counted[]; settled: Settled; shaken: Settled }> {
  const top = settled[0] as Plain;
  const d = drawing(top, [], 0);
  /** The pictures drawn first, with what each asks. */
  const met: Array<{ picture: Plain; asked: Asked }> = [];
  const asSeldom = ({ stats }: Plain): boolean => byRules(stats, top.stats) <= 0;
  const others = distinct([first, ...settled])
    .slice(1)
    .filter(asSeldom);
  const drawnFirst = yield* choose(d, asSeldom(first) ? [first, ...others] : others, met);
  const order = (a: { asked: Asked }, b: { asked: Asked }): number =>
    a.asked.misread - b.asked.misread || a.asked.cost - b.asked.cost;
  const from = { picture: d.best, asked: d.least };
  const descends = drawnFirst && prm.settle > 0;
  const goers = descends
    ? [from, ...met.filter(({ picture }) => picture !== from.picture).sort(order)]
    : [from];
  /** Where each goer descends from: its picture, and what the search holds as it begins. */
  const fromOf = (goer: number): GoerFrom => {
    const { picture, asked } = goers[goer] as { picture: Plain; asked: Asked };
    return { goer, picture, asked, seen: [...d.seen], rounds: d.rounds };
  };
  const shaking = descends && prm.shake > 0;
  const patience = patienceOf(parts);
  /**
   * Whether a goer can still begin where the shake of every goer before it ends as soon as a shake
   * can, after `WIDEST` stages of no gain: only such a one is worth going ahead.
   */
  const mayBegin = (goer: number): boolean => !shaking || goer * WIDEST * patience < SHAKES;
  const ahead: Ahead = { jobs: new Map(), in: new Map() };
  if (descends)
    for (const goer of goers.keys())
      if (goer > 0 && mayBegin(goer)) ahead.jobs.set(goer, goerJob(fromOf(goer)));
  let end: { picture: Plain; asked: Asked } | undefined;
  const shaken: Settled = { rounds: 0, taken: 0, tried: 0 };
  for (const goer of goers.keys()) {
    // The shakes that came to nothing so far: those of the goers before this one.
    if (goer > 0 && shaken.rounds - shaken.taken >= SHAKES) break;
    let best = goers[goer] as { picture: Plain; asked: Asked };
    if (descends) {
      const from = fromOf(goer);
      const went = takenAhead(ahead, from) ?? (yield* descentHere(from, ahead));
      d.tried += went.tried;
      d.taken += went.taken;
      d.rounds += went.rounds;
      d.judged.push(...went.judged);
      for (const print of went.drawn) d.seen.add(print);
      best = { picture: went.best, asked: went.least };
    }
    // On a copy of what was drawn: the goers after this one are named from what was drawn before it.
    const steps = shake(`shake ${goer}`, best.picture, best.asked, prm, new Set(d.seen), patience);
    const shook = yield* raced(steps, ahead, goer + 1);
    for (const print of shook.drawn) d.seen.add(print);
    shaken.rounds += shook.shaken.rounds;
    shaken.taken += shook.shaken.taken;
    shaken.tried += shook.shaken.tried;
    if (!end || readsBetter(shook.asked, end.asked, 0)) end = shook;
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
function takenAhead(ahead: Ahead, from: GoerFrom): Descent | undefined {
  const went = ahead.in.get(from.goer);
  const job = ahead.jobs.get(from.goer);
  return went && job && wentAlike(went, job.from, from) ? went : undefined;
}

/** What is taken in place of the job asked, where the descent of the goer named comes in first, and goes. */
interface Race<T> {
  key: string;
  take: (went: Descent) => T | undefined;
}

/**
 * An ask, with the goers ahead from `after` on: those whose descents are not in yet named first, and
 * their answers, and `first` before them, asked for `instead`. The shake of a goer is not named before
 * the goer begins: what it keeps off is everything drawn until then (`shake`).
 */
function withAhead(ask: Ask, ahead: Ahead, after: number, first?: string): Ask {
  const wanted = [...ahead.jobs.values()].filter(
    ({ from }) => from.goer >= after && !ahead.in.has(from.goer),
  );
  const instead = [...(first ? [first] : []), ...wanted.map(({ key }) => key)];
  return {
    need: ask.need,
    likely: [...wanted, ...ask.likely],
    ...(instead.length > 0 && { instead }),
  };
}

/**
 * The search goes on with `steps`, with the goers ahead from `after` on (`withAhead`), each descent of
 * theirs kept as it is handed in place of a job asked for; or, where the descent `race` waits for
 * comes in first, and is taken, what it takes.
 */
function* raced<T>(steps: Steps<T>, ahead: Ahead, after: number, race?: Race<T>): Steps<T> {
  let first = race;
  for (let turn = steps.next(); ; ) {
    if (turn.done) return turn.value;
    const done = yield withAhead(turn.value, ahead, after, first?.key);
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
function* descentHere(from: GoerFrom, ahead: Ahead): Steps<Descent> {
  const job = ahead.jobs.get(from.goer);
  const race: Race<Descent> | undefined =
    job && !ahead.in.has(from.goer)
      ? { key: job.key, take: (went) => (wentAlike(went, job.from, from) ? went : undefined) }
      : undefined;
  return yield* raced(descentSteps(from), ahead, from.goer + 1, race);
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
    // Its shake is not named ahead: it keeps off what this round draws as well (`shake`).
    const done = yield { need, likely: [] };
    d.tried += done.count.tried;
    tried = done.tried as number[];
    for (const print of done.looked as number[]) d.looked.add(print);
    any = yield* choose(d, done.next as Plain[]);
    if (any) d.taken++;
  }
}

/**
 * For how many shakes of no gain a stage of a shake goes on, in a diagram of so many parts (`steps`):
 * as many as set every part elsewhere once at the widest, and `PATIENCE` at least. So a large
 * diagram, where more can come of it, is shaken longer.
 */
const patienceOf = (parts: number): number => Math.max(PATIENCE, Math.ceil(parts / WIDEST));

/** Where a shake stands: how wide its shakes are, and how many of them came to nothing running. */
interface Stage {
  wide: number;
  idle: number;
}

/**
 * The stage after `idle` shakes of no gain at `wide`: the same while they are fewer than `patience`,
 * then the next narrower one from its beginning; none after the narrowest.
 */
const stageOf = (wide: number, idle: number, patience: number): Stage | undefined =>
  idle < patience ? { wide, idle } : wide > 1 ? { wide: wide - 1, idle: 0 } : undefined;

/** How wide the next shakes are from `stage` on while nothing comes of them: `AHEAD` of them at most. */
function widesAhead(stage: Stage, patience: number): number[] {
  const wides: number[] = [];
  for (
    let s: Stage | undefined = stage;
    s && wides.length < AHEAD;
    s = stageOf(s.wide, s.idle + 1, patience)
  )
    wides.push(s.wide);
  return wides;
}

/**
 * Shakes a picture: where no single move makes it better, several at once may. Again and again a few
 * parts are set elsewhere (`Doer.lot`), whatever that costs, and what stands around them is moved one
 * part after another as in `settle`; in the first round the parts shaken stay where they were put, or
 * they would only be put back. What comes of it is drawn, unless it was before (`seen`, which it adds
 * to), and taken where it reads better than the best so far (`readsBetter`; `first` asks `asked`).
 *
 * The shakes narrow as they go: `WIDEST` parts at once at first, and one fewer each time nothing came
 * of them for a whole stage (`patienceOf`), never more again; after such a stage of single parts the
 * shake is at its end. Which parts are shaken is drawn by lot, of those not shaken yet in the best so
 * far first: so every part has its turn before one has two. And what stands around them is never
 * moved on to a picture drawn before the best so far became that (`lotsAhead`): what was looked at is
 * not come back to. Each of the three alone was measured to be worth no more than as many shakes
 * fewer; together they came to pictures that ask as little with about two thirds of the work.
 *
 * The picture stays as it was where the gain is not seen. `scope` names the shake (`lotsAhead`);
 * `patience`: how long a stage goes on (`patienceOf`). With `prm.shake` 0, or no last moves at all,
 * none is shaken.
 */
function* shake(
  scope: string,
  first: Plain,
  asked: Asked,
  prm: FlowParams,
  seen: Set<number>,
  patience: number,
): Steps<Shook> {
  let best = first;
  let least = asked;
  const shakes = { rounds: 0, taken: 0 };
  let tried = 0;
  const drawn: number[] = [];
  const shaking = prm.settle > 0 && prm.shake > 0;
  /** How wide the shakes of the best so far were, from its first on. */
  let before: number[] = [];
  /** How many of `seen` were drawn before the best so far became that. */
  let barred = seen.size;
  let stage = shaking ? stageOf(WIDEST, 0, patience) : undefined;
  for (let at = 0; stage; at++) {
    const { wide, idle } = stage;
    shakes.rounds++;
    // Most shakes change nothing: those after this one are likely shakes of the same picture.
    const named = lotsAhead(scope, best, at, widesAhead(stage, patience), before, seen, barred);
    const [need, ...likely] = named as [Job, ...Job[]];
    const done = yield { need, likely };
    if (done.none) break;
    tried += done.count.tried;
    before.push(wide);
    stage = stageOf(wide, idle + 1, patience);
    const picture = done.picture as Plain;
    if (seen.has(picture.print) || byRules(picture.stats, best.stats) > 0) continue;
    seen.add(picture.print);
    drawn.push(picture.print);
    if (!done.lines) break;
    const next = askedOf({ ...picture, lines: done.lines });
    if (!readsBetter(next, least, 1e-6)) continue;
    best = picture;
    least = next;
    shakes.taken++;
    before = [];
    barred = seen.size;
    stage = { wide, idle: 0 };
  }
  const better = readsBetter(least, asked, SEEN);
  return {
    picture: better ? best : first,
    asked: better ? least : asked,
    shaken: { ...shakes, tried },
    drawn,
  };
}
