/**
 * The last word of the search (`steps` in `settle.ts`): the pictures that promise most are drawn,
 * moved and shaken, and taken by their drawn lines (`settleDrawn`); and how the pictures that go on
 * from there (the goers) go ahead on other threads.
 */

import {
  AHEAD,
  type Ask,
  type Done,
  distinct,
  drawOf,
  type Job,
  lotsAhead,
  type Plain,
  type Settled,
  type Steps,
  Work,
  type WorkCounts,
} from './jobs';
import { type Asked, askedOf, byRules, type Counted, countedOf, readsBetter } from './judge';
import type { FlowParams } from './params';

/** A picture is shaken no more once nothing came of it so many times running. */
const IDLE = 40;

/** A picture less than this much easier to read (`readingCost`) is not seen to be so. */
const SEEN = 0.25;

/**
 * A goer gone ahead leaves its shake to the search where the shake likely tries more pictures than this
 * (`goerSteps`).
 */
const SHAKEN_AHEAD = 24;

/**
 * The picture to take, by the drawn lines: `first`, as it was arranged, or one of those settled, the
 * best foretold first.
 *
 * Drawn are the first one, and of the others the `prm.drawMost` that break the rules as seldom as the
 * best. Each is taken where it is seen to ask less of its reader than the one before it
 * (`readingCost`): so a diagram that reads well as it was arranged stays so. From there one part after
 * another is moved again, now whatever the picture is foretold to ask: the `prm.settleDraw` that are
 * foretold best are drawn, and the first that is seen to ask less is taken, until none does or
 * `prm.effort` is used up (`descend`). What no single move makes better is then shaken (`shake`).
 *
 * A picture that loses as it was arranged may read best once its parts are moved: so this is done
 * from each of the `prm.drawnOn` that read best when first drawn (each a goer), and the one that then
 * reads best is taken; the first of them where the others are not seen to read better.
 *
 * A goer goes on from what was drawn and done before it, but only a little of that matters: whether
 * a picture was drawn before, for the few it comes to, and the work done. So the goers after the first
 * are named, as the first begins, from what was drawn and done by then (`Ahead`): another thread may
 * go each meanwhile, and answers its descent first; the shakes of a descent that came in are named
 * too. What went ahead is taken where it went as it goes from where the search then is (`wentAlike`,
 * `shookAlike`); else it is gone here. Where the first goer only shakes (the first drawings used up its
 * moves) and another thread takes it (`Ask.away`), the second, the longer, is gone here meanwhile
 * instead, from the same snapshot, and taken the same way.
 */
export function* settleDrawn(
  first: Plain,
  settled: readonly Plain[],
  prm: FlowParams,
  size: number,
): Steps<{ picture: Plain; judged: Counted[]; settled: Settled; shaken: Settled }> {
  const top = settled[0] as Plain;
  // Of the costs the search works out (`Engine.evals`), only those on pictures from the start of the
  // best settled are counted: each start had an engine of its own, and the one of that start was.
  const d = drawing(top, top.origin, [], new Work(size), 0);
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
    // The costs worked out in shaking are not counted here: a later goer moves for `prm.effort` from
    // where the work then stands, whatever went before.
    const until = goer === 0 ? prm.effort : d.work.done() + prm.effort;
    const { seen, work, rounds, origin } = d;
    return {
      goer,
      picture,
      asked,
      seen: [...seen],
      work: work.counts(),
      rounds,
      origin,
      size,
      until,
    };
  };
  const ahead: Ahead = {
    jobs: new Map(),
    here: new Set(),
    in: new Map(),
    gone: new Map(),
    most: prm.settle > 0 ? prm.shake : 0,
  };
  if (descends)
    for (const goer of goers.keys()) if (goer > 0) ahead.jobs.set(goer, goerJob(fromOf(goer)));
  const second = ahead.jobs.get(1);
  if (second && d.work.done() >= prm.effort) {
    // The first goer has no move left to make, only its shake; the second descends too, and takes
    // longer. Where another thread takes the first, the second is gone here meanwhile, as one gone
    // ahead (it is taken at its turn where it went alike), and the first is taken from there.
    const first = goerJob(fromOf(0));
    const { away } = yield { need: first, likely: [], away: true };
    if (away) {
      ahead.jobs.set(0, first);
      ahead.here.add(0).add(1);
      const steps = goerSteps(second.from, prm, undefined, Number.POSITIVE_INFINITY);
      const gone = yield* raced(steps, ahead, 0, d.seen);
      if (gone) {
        ahead.in.set(1, gone.descent);
        ahead.gone.set(1, gone);
      }
    }
  }
  let end: { picture: Plain; asked: Asked } | undefined;
  const shaken: Settled = { rounds: 0, taken: 0, tried: 0 };
  for (const goer of goers.keys()) {
    let shook: Shook | undefined;
    let best = goers[goer] as { picture: Plain; asked: Asked };
    let scope = `shake ${goer}`;
    /** The goer gone ahead, whose shake is raced where its descent was taken. */
    let race: Race<Shook> | undefined;
    if (descends) {
      const from = fromOf(goer);
      const whole = goneAhead(ahead, from, d.seen);
      const went =
        whole?.descent ?? takenAhead(ahead, from) ?? (yield* descentHere(from, ahead, d));
      // integers: added at once, as one by one
      d.work.tried += went.work.tried;
      d.work.taken += went.work.taken;
      d.work.drawn += went.work.drawn;
      d.work.evals += went.work.evals;
      d.rounds += went.rounds;
      d.judged.push(...went.judged);
      for (const print of went.drawn) d.seen.add(print);
      best = { picture: went.best, asked: went.least };
      shook = whole?.shook;
      if (whole || (went as Taken).ahead) {
        // The shakes named ahead of a descent gone ahead were named before it was taken.
        scope = `shake ${goer} ahead`;
        const was = new Set(d.seen);
        const job = ahead.jobs.get(goer) as GoerJob;
        race = {
          key: job.key,
          take: ({ gone }) => (gone && shookAlike(gone, job.from, was) ? gone.shook : undefined),
        };
      }
    }
    if (!shook) {
      // On a copy of what was drawn: the shake gone ahead may be taken instead, halfway.
      const steps = shake(scope, best.picture, best.asked, prm, size, new Set(d.seen), ahead);
      shook = yield* raced(steps, ahead, goer + 1, d.seen, race);
    }
    for (const print of shook.drawn) d.seen.add(print);
    shaken.rounds += shook.shaken.rounds;
    shaken.taken += shook.shaken.taken;
    shaken.tried += shook.shaken.tried;
    if (!end || readsBetter(shook.asked, end.asked, SEEN)) end = shook;
  }
  const { tried, taken } = d.work;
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
  work: Work;
  /** The rounds of moves so far: each names its job. */
  rounds: number;
  /** The start whose costs are counted (`settleDrawn`). */
  origin: number;
  /** The prints looked up in `seen`: a picture drawn meanwhile elsewhere matters only if among them. */
  looked: Set<number>;
  /** The work done each time it was asked whether more is to be done, with the answer. */
  budget: Budget[];
}

/** The work done when it was asked whether more is to be done, and the answer. */
interface Budget {
  work: WorkCounts;
  more: boolean;
}

const drawing = (
  best: Plain,
  origin: number,
  seen: readonly number[],
  work: Work,
  rounds: number,
  least: Asked = { misread: Number.POSITIVE_INFINITY, cost: Number.POSITIVE_INFINITY },
): Drawing => ({
  best,
  least,
  judged: [],
  seen: new Set(seen),
  work,
  rounds,
  origin,
  looked: new Set(),
  budget: [],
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
    d.work.drawn++;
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
 * Where a goer of `settleDrawn` goes on from (`goerSteps`): its picture and what that asks, and what
 * the search held as it began: the pictures drawn, the work done and the rounds gone, and the work
 * its descent may do (`until`, of `Work.done`). All plain data, for another thread.
 */
export interface GoerFrom {
  goer: number;
  picture: Plain;
  asked: Asked;
  seen: number[];
  work: WorkCounts;
  rounds: number;
  origin: number;
  size: number;
  until: number;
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
  /** The work it did, the rounds it went. */
  work: WorkCounts;
  rounds: number;
  /** The prints it looked up among those drawn (`Drawing.looked`), and how it asked about the work. */
  looked: number[];
  budget: Budget[];
}

/** What came of a shake (`shake`): the picture, what it asks, and the prints drawn and looked up. */
interface Shook {
  picture: Plain;
  asked: Asked;
  shaken: Settled;
  drawn: number[];
  looked: number[];
}

/** What came of a goer gone ahead (`goerSteps`): its descent, and its shake. */
export interface Gone {
  descent: Descent;
  shook: Shook;
}

/** A descent gone ahead and taken: its shakes are named apart. */
type Taken = Descent & { ahead?: true };

type GoerJob = Job & { kind: 'goer' };

const goerJob = (from: GoerFrom): GoerJob => ({ key: `goer ${from.goer}`, kind: 'goer', from });

/** A goer's descent (`descend`), from `from` alone. */
export function* descentSteps(from: GoerFrom): Steps<Descent> {
  const { goer, picture, asked, seen, work, rounds, origin, size, until } = from;
  const d = drawing(picture, origin, seen, Work.of(size, work), rounds, asked);
  yield* descend(d, goer, until);
  const now = d.work.counts();
  return {
    goer,
    best: d.best,
    least: d.least,
    judged: d.judged,
    drawn: [...d.seen].slice(seen.length),
    // integers: the differences are exact, and so are the sums they are added back to
    work: {
      tried: now.tried - work.tried,
      taken: now.taken - work.taken,
      drawn: now.drawn - work.drawn,
      evals: now.evals - work.evals,
    },
    rounds: d.rounds - rounds,
    looked: [...d.looked],
    budget: d.budget,
  };
}

/**
 * A goer of `settleDrawn` from `from` alone: its descent, told to `descended` as soon as it is done,
 * and its shake. The shake is named apart from those of the search (`shake <goer> gone`): a doer
 * keeps the moves of the picture it shook last by its scope and print (`Doer.lot`), and the search
 * may shake another picture with the same layout, where it went otherwise.
 *
 * Where the shake likely tries more pictures than `shaken` (`SHAKEN_AHEAD`), by what one took, it is
 * left to the search (`undefined`): many short tries the search does on several threads at once,
 * rather than one thread one after another, and one of so many likely comes to a picture the search
 * drew meanwhile (the goer would be refused).
 */
export function* goerSteps(
  from: GoerFrom,
  prm: FlowParams,
  descended: (descent: Descent) => void = () => undefined,
  shaken = SHAKEN_AHEAD,
): Steps<Gone | undefined> {
  const descent = yield* descentSteps(from);
  descended(descent);
  const seen = new Set([...from.seen, ...descent.drawn]);
  const { best, least } = descent;
  const shaking: Pick<Ahead, 'perLot'> = {};
  const steps = shake(`shake ${from.goer} gone`, best, least, prm, from.size, seen, shaking);
  const most = prm.settle > 0 ? prm.shake : 0;
  for (let turn = steps.next(); ; ) {
    if (turn.done) return { descent, shook: turn.value };
    if (shaking.perLot !== undefined && most / shaking.perLot > shaken) return undefined;
    turn = steps.next(yield turn.value);
  }
}

/**
 * Whether a descent that went from `was` went as it goes from `now`: it looked up none of the pictures
 * drawn since, and its work is answered alike where more is asked for. The goer is the same, and
 * nothing else of what it goes from differs (`fromOf` in `settleDrawn`), but `rounds`, which only
 * names its jobs: so every job it asked for and every answer it took is the same.
 */
function wentAlike(went: Descent, was: GoerFrom, now: GoerFrom): boolean {
  if (drawnSince(went.looked, was.seen, now.seen)) return false;
  // The work it did by then, from where the work stands now.
  const from = (key: keyof WorkCounts, work: WorkCounts): number =>
    now.work[key] + (work[key] - was.work[key]);
  return went.budget.every(({ work, more }) => {
    const at = Work.of(now.size, {
      tried: from('tried', work),
      taken: from('taken', work),
      drawn: from('drawn', work),
      evals: from('evals', work),
    });
    return at.done() < now.until === more;
  });
}

/**
 * Whether the shake of a goer gone ahead from `was`, whose descent was taken, went as it goes from
 * here: it looked up none of the pictures drawn by now (`seen`, its descent's taken in) that it did not
 * know of. Its shake depends on nothing else of what it went from (its work is its own).
 */
function shookAlike(gone: Gone, was: GoerFrom, seen: ReadonlySet<number>): boolean {
  return !drawnSince(gone.shook.looked, [...was.seen, ...gone.descent.drawn], seen);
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
 * The goers after the first, named as the first begins (`settleDrawn`), and what came of those that
 * came in, their descents and all of them; and what a shake may do (`prm.shake`), with what one try
 * took so far.
 */
interface Ahead {
  jobs: Map<number, GoerJob>;
  /** The goers whose jobs are not named: handed already, or gone here. */
  here: Set<number>;
  in: Map<number, Descent>;
  gone: Map<number, Gone>;
  most: number;
  perLot?: number;
}

/** A goer gone ahead, where it came in and went as it goes from `from`, with what is drawn now. */
function goneAhead(ahead: Ahead, from: GoerFrom, seen: ReadonlySet<number>): Gone | undefined {
  const gone = ahead.gone.get(from.goer);
  const job = ahead.jobs.get(from.goer);
  if (!gone || !job || !wentAlike(gone.descent, job.from, from)) return undefined;
  const taken = new Set([...seen, ...gone.descent.drawn]);
  return shookAlike(gone, job.from, taken) ? gone : undefined;
}

/** The descent of a goer gone ahead, where it came in and went as it goes from `from`. */
function takenAhead(ahead: Ahead, from: GoerFrom): Taken | undefined {
  const went = ahead.in.get(from.goer);
  const job = ahead.jobs.get(from.goer);
  return went && job && wentAlike(went, job.from, from) ? { ...went, ahead: true } : undefined;
}

/** What is taken in place of the job asked, where its answer comes in first, and goes. */
interface Race<T> {
  key: string;
  take: (done: Done) => T | undefined;
}

/**
 * An ask, with the goers ahead from `after` on: those not in yet named first, and their answers, and
 * `first` before them, asked for `instead`; and the shakes of the descents in (but for one that looked
 * up a picture drawn since, `seen`), after the jobs asked.
 */
function withAhead(
  ask: Ask,
  ahead: Ahead,
  after: number,
  seen: ReadonlySet<number>,
  first?: string,
): Ask {
  const wanted = [...ahead.jobs.values()].filter(
    ({ from }) => from.goer >= after && !ahead.gone.has(from.goer),
  );
  const shakes = wanted.flatMap(({ from }) => {
    const went = ahead.in.get(from.goer);
    if (!went || drawnSince(went.looked, from.seen, seen)) return [];
    const sure = new Set([...seen, ...went.drawn]);
    const most = ahead.perLot ? Math.ceil(ahead.most / ahead.perLot) : AHEAD;
    return lotsAhead(`shake ${from.goer} ahead`, went.best, 0, sure, most);
  });
  const instead = [
    ...(first ? [first] : []),
    ...wanted.flatMap(({ key, from }) => [
      ...(ahead.in.has(from.goer) ? [] : [`descent ${from.goer}`]),
      key,
    ]),
  ];
  return {
    need: ask.need,
    likely: [...wanted.filter(({ from }) => !ahead.here.has(from.goer)), ...ask.likely, ...shakes],
    ...(instead.length > 0 && { instead }),
  };
}

/**
 * The search goes on with `steps`, with the goers ahead from `after` on (`withAhead`), each answer of
 * theirs kept as it is handed in place of a job asked for; or, where the answer `race` waits for comes
 * in first, and is taken, what it takes.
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
    const goer = done.went?.goer ?? done.gone?.descent.goer;
    if (goer === undefined) {
      turn = steps.next(done);
      continue;
    }
    const key = done.gone ? `goer ${goer}` : `descent ${goer}`;
    if (first && key === first.key) {
      const taken = first.take(done);
      if (taken) return taken;
      first = undefined;
    }
    if (done.went) ahead.in.set(goer, done.went);
    if (done.gone) {
      ahead.in.set(goer, done.gone.descent);
      ahead.gone.set(goer, done.gone);
    }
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
          key: `descent ${from.goer}`,
          take: ({ went }) =>
            went && wentAlike(went, job.from, from) ? { ...went, ahead: true } : undefined,
        }
      : undefined;
  return yield* raced(descentSteps(from), ahead, from.goer + 1, d.seen, race);
}

/** One part after another is moved from the best, while a move is seen to make it read better. */
function* descend(d: Drawing, goer: number, until: number): Steps<void> {
  let tried: number[] = [];
  const more = (): boolean => {
    const answer = d.work.done() < until;
    d.budget.push({ work: d.work.counts(), more: answer });
    return answer;
  };
  for (let any = true; any && more(); d.rounds++) {
    const need: Job = {
      key: `moves ${goer} ${d.rounds}`,
      kind: 'moves',
      picture: d.best,
      tried,
      seen: [...d.seen],
    };
    // Where none of its moves is taken, the picture is shaken next.
    const done = yield { need, likely: lotsAhead(`shake ${goer}`, d.best, 0, d.seen) };
    d.work.tried += done.count.tried;
    if (d.best.origin === d.origin) d.work.evals += done.count.evals;
    tried = done.tried as number[];
    for (const print of done.looked as number[]) d.looked.add(print);
    any = yield* choose(d, done.next as Plain[]);
    if (any) d.work.taken++;
  }
}

/**
 * Shakes a picture: where no single move makes it better, several at once may. Again and again a few
 * parts are set elsewhere (`Doer.lot`), whatever that costs, and what stands around them is moved one
 * part after another as in `settle`; in the first round the parts shaken stay where they were put, or
 * they would only be put back. What comes of it is drawn, unless it was before (`seen`, which it adds
 * to), and taken where it reads better than the best so far (`readsBetter`; `first` asks `asked`).
 * Which parts are shaken was found to matter little, and how often to matter much: so they are drawn
 * by lot, until `prm.shake` is used up or nothing came of it `IDLE` times running. The picture stays
 * as it was where the gain is not seen. `scope` names the shake (`lotsAhead`); `ahead` is told what
 * one try took, to name no more shakes than are likely tried.
 */
function* shake(
  scope: string,
  first: Plain,
  asked: Asked,
  prm: FlowParams,
  size: number,
  seen: Set<number>,
  ahead: Pick<Ahead, 'perLot'>,
): Steps<Shook> {
  let best = first;
  let least = asked;
  const work = new Work(size);
  const shakes = { rounds: 0, taken: 0 };
  const drawn: number[] = [];
  const looked: number[] = [];
  /** The best whose moves were counted. */
  let counted: Plain | undefined;
  const most = prm.settle > 0 ? prm.shake : 0;
  for (let idle = 0, at = 0; idle < IDLE && work.done() < most; idle++, at++) {
    shakes.rounds++;
    // Most shakes change nothing: those after this one are likely shakes of the same picture, as
    // many as the work left likely lets be tried.
    if (at > 0) ahead.perLot = work.done() / at;
    const per = ahead.perLot;
    const left = per ? Math.max(1, Math.ceil((most - work.done()) / per)) : AHEAD;
    const named = lotsAhead(scope, best, at, seen, Math.min(IDLE - idle, left));
    const [need, ...likely] = named as [Job, ...Job[]];
    const done = yield { need, likely };
    if (counted !== best) work.evals += done.moved as number;
    counted = best;
    if (done.none) break;
    work.add(done.count);
    const picture = done.picture as Plain;
    looked.push(picture.print);
    if (seen.has(picture.print) || byRules(picture.stats, best.stats) > 0) continue;
    seen.add(picture.print);
    drawn.push(picture.print);
    work.drawn++;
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
    shaken: { ...shakes, tried: work.tried },
    drawn,
    looked,
  };
}
