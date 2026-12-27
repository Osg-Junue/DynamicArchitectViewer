/**
 * The last word of the search (`steps` in `settle.ts`): the pictures that promise most are drawn,
 * moved and shaken, and taken by their drawn lines (`settleDrawn`); and how, of the pictures that go on
 * from there (the goers), the next goes ahead beside the search.
 */

import {
  AHEAD,
  type Ask,
  distinct,
  drawOf,
  type Job,
  lotsAhead,
  type Moved,
  movesMerged,
  movesOf,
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
 * A picture that a single move made is drawn only where it is foretold to ask no more than this much
 * above the picture moved (`descend`). The forecast is not the drawing, but it is not that far off: of
 * 18,404 such pictures drawn in the searches of 18 diagrams, the 170 that read better had been
 * foretold at most 2.9 above, and over 109 test diagrams every picture is the same with 8 as with no
 * such bound (with 5, one of them changes).
 */
export const FAR = 8;

/**
 * The picture to take, by the drawn lines: `first`, as it was arranged, or one of those settled, the
 * best foretold first.
 *
 * Drawn are the first one, and all the others that break the rules as seldom as the best. Each is
 * taken where it is seen to ask less of its reader than the one before it (`readingCost`): so a
 * diagram that reads well as it was arranged stays so. From there one part after another is moved
 * again, now whatever the search says of the move: those foretold within `FAR` of the picture moved
 * are drawn, the one foretold best first, and the first that is seen to ask less is taken, until none
 * does (`descend`). What no single move makes better is then shaken, until nothing comes of it
 * (`shake`). No clock ends either: a picture is worked on to its end, whatever the size of its
 * diagram.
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
 * a picture was drawn before, for the few it comes to. So while a goer is shaken, the descent of the
 * next goes ahead beside the search, from what was drawn as the shake began (`goBeside`): threads with
 * none of the search's own jobs to do go it meanwhile (`Ask.beside`), unless that goer cannot begin
 * any more however soon the shake ends (`nextMayBegin`). What went ahead is taken where it went as it
 * goes from where the search then is (`descentOf`); else it is gone from there. A shake is the
 * search's own: many short tries, which several threads do at once (`lotsAhead`), as they do the
 * moves of a round of a descent (`movesOf`).
 */
export function* settleDrawn(
  first: Plain,
  settled: readonly Plain[],
  prm: FlowParams,
  parts: number,
): Steps<{ picture: Plain; judged: Counted[]; settled: Settled; shaken: Settled }> {
  const top = settled[0] as Plain;
  const d = drawing(top, []);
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
  /** Where each goer descends from: its picture, and what the search has drawn as it begins. */
  const fromOf = (goer: number): GoerFrom => {
    const { picture, asked } = goers[goer] as { picture: Plain; asked: Asked };
    return { goer, picture, asked, seen: [...d.seen] };
  };
  const shaking = descends && prm.shake > 0;
  const patience = patienceOf(parts);
  const ahead: Ahead = { gone: undefined, off: false };
  let end: { picture: Plain; asked: Asked } | undefined;
  const shaken: Settled = { rounds: 0, taken: 0, tried: 0 };
  /**
   * Whether the next goer can still begin where the shake about to begin ends as soon as a shake can,
   * after `WIDEST` stages of no gain: only then is its descent worth going ahead.
   */
  const nextMayBegin = (): boolean =>
    !shaking || shaken.rounds - shaken.taken + WIDEST * patience < SHAKES;
  for (const goer of goers.keys()) {
    // The shakes that came to nothing so far: those of the goers before this one.
    if (goer > 0 && shaken.rounds - shaken.taken >= SHAKES) break;
    let best = goers[goer] as { picture: Plain; asked: Asked };
    if (descends) {
      const went = yield* descentOf(fromOf(goer), ahead);
      d.tried += went.tried;
      d.taken += went.taken;
      d.rounds += went.rounds;
      d.judged.push(...went.judged);
      for (const print of went.drawn) d.seen.add(print);
      best = { picture: went.best, asked: went.least };
      // The next goer's descent goes ahead beside this one's shake, from what is drawn by now: only
      // what the shake draws can make it another descent than the one the search comes to.
      if (goer + 1 < goers.length && !ahead.off && nextMayBegin())
        goBeside(ahead, fromOf(goer + 1));
    }
    // On a copy of what was drawn: what the shake draws is added once it has ended.
    const steps = shake(`shake ${goer}`, best.picture, best.asked, prm, new Set(d.seen), patience);
    const shook = yield* beside(steps, ahead);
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
  /** The rounds of moves so far: each names its jobs. */
  rounds: number;
  /** The prints looked up in `seen`: a picture drawn meanwhile elsewhere matters only if among them. */
  looked: Set<number>;
}

const drawing = (
  best: Plain,
  seen: readonly number[],
  least: Asked = { misread: Number.POSITIVE_INFINITY, cost: Number.POSITIVE_INFINITY },
): Drawing => ({
  best,
  least,
  judged: [],
  seen: new Set(seen),
  tried: 0,
  taken: 0,
  rounds: 0,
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
 * the pictures the search had drawn as it began.
 */
interface GoerFrom {
  goer: number;
  picture: Plain;
  asked: Asked;
  seen: number[];
}

/** What came of a goer's descent (`descentSteps`), as `settleDrawn` takes it. */
interface Descent {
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

/** The state a goer's descent goes on from. */
const drawingOf = ({ picture, asked, seen }: GoerFrom): Drawing => drawing(picture, seen, asked);

/**
 * A goer's descent (`descend`), from `from` alone; `d`: its state, where that is looked at meanwhile.
 * Its rounds are named by the goer and by how many pictures were drawn as it began: two descents of a
 * goer have one name only where they began from the same, and then they are the same.
 */
function* descentSteps(from: GoerFrom, d: Drawing = drawingOf(from)): Steps<Descent> {
  const { goer, seen } = from;
  yield* descend(d, `${goer} ${seen.length}`);
  return {
    best: d.best,
    least: d.least,
    judged: d.judged,
    drawn: [...d.seen].slice(seen.length),
    tried: d.tried,
    taken: d.taken,
    rounds: d.rounds,
    looked: [...d.looked],
  };
}

/**
 * Whether a descent that went from `was` went as it goes from `now`: it looked up none of the pictures
 * drawn since. The goer is the same, and nothing else of what it goes from differs (`fromOf` in
 * `settleDrawn`): so every round of its moves came to the same, and it drew and took the same.
 */
function wentAlike(went: Descent, was: GoerFrom, now: GoerFrom): boolean {
  return !drawnSince(went.looked, was.seen, now.seen);
}

/** Whether any of the prints `looked` up was drawn by now (`seen`) but not before (`known`). */
function drawnSince(
  looked: Iterable<number>,
  known: readonly number[],
  seen: Iterable<number>,
): boolean {
  const before = new Set(known);
  const asked = new Set(looked);
  for (const print of seen) if (!before.has(print) && asked.has(print)) return true;
  return false;
}

/**
 * A goer's descent gone ahead, beside the search (`Ask.beside`): where it went from, its state and
 * its steps; what it asks for now, or, once it has ended, what came of it.
 */
interface GoneAhead {
  from: GoerFrom;
  d: Drawing;
  steps: Steps<Descent>;
  ask: Ask | undefined;
  went: Descent | undefined;
}

/**
 * The descent of the next goer, where it goes ahead beside the search. `off`: one that went ahead was
 * of no use, as it had looked up a picture the search drew meanwhile: where pictures meet so, going
 * ahead is work for nothing, and no descent goes ahead any more.
 */
interface Ahead {
  gone: GoneAhead | undefined;
  off: boolean;
}

/** A descent gone ahead takes what its steps came to: what they ask for next, or what came of them. */
function takeStep(gone: GoneAhead, turn: IteratorResult<Ask, Descent>): void {
  gone.ask = turn.done ? undefined : turn.value;
  gone.went = turn.done ? turn.value : undefined;
}

/** A goer's descent begins beside the search, from `from`. */
function goBeside(ahead: Ahead, from: GoerFrom): void {
  const d = drawingOf(from);
  const gone: GoneAhead = {
    from,
    d,
    steps: descentSteps(from, d),
    ask: undefined,
    went: undefined,
  };
  takeStep(gone, gone.steps.next());
  ahead.gone = gone;
}

/**
 * The search goes on with `steps`, the descent gone ahead going on beside it: with each ask, what that
 * one asks for now is named (`Ask.beside`). An answer handed in place of the one asked for
 * (`Done.of`) is that one's: it goes on a step, and the search asks for its own again.
 */
function* beside<T>(steps: Steps<T>, ahead: Ahead): Steps<T> {
  for (let turn = steps.next(); ; ) {
    if (turn.done) return turn.value;
    const { need, likely } = turn.value;
    const { gone } = ahead;
    const asked = gone?.ask;
    const done = yield asked
      ? { need, likely, beside: { need: asked.need, likely: asked.likely } }
      : { need, likely };
    if (done.of === undefined) turn = steps.next(done);
    else if (gone && asked?.need.key === done.of) takeStep(gone, gone.steps.next(done));
  }
}

/** Steps that go on from what they ask for now. */
function* goneOn<T>(steps: Steps<T>, ask: Ask): Steps<T> {
  for (let turn: IteratorResult<Ask, T> = { done: false, value: ask }; ; ) {
    if (turn.done) return turn.value;
    turn = steps.next(yield turn.value);
  }
}

/**
 * A goer's descent, as the search comes to it. One that went ahead to its end is taken where it went
 * as it goes from here (`wentAlike`). One still on its way beside the search that has gone a round or
 * more goes on as the search's own, so far as it goes from here, and is taken where it then ended so
 * too. Else the descent is gone from here: one that has not gone a round loses nothing by that, and
 * knows from its first round what was drawn since.
 */
function* descentOf(from: GoerFrom, ahead: Ahead): Steps<Descent> {
  const { gone } = ahead;
  ahead.gone = undefined;
  if (gone) {
    if (gone.went && wentAlike(gone.went, gone.from, from)) return gone.went;
    // It looked up a picture drawn since: it went another way than it goes from here.
    if (gone.went || drawnSince(gone.d.looked, gone.from.seen, from.seen)) ahead.off = true;
    else if (gone.ask && gone.d.rounds > 0) {
      const went = yield* goneOn(gone.steps, gone.ask);
      if (wentAlike(went, gone.from, from)) return went;
      ahead.off = true;
    }
  }
  return yield* descentSteps(from);
}

/**
 * One part after another is moved from the best, while a move is seen to make it read better. `name`
 * names the descent: each round of its moves is named by it and the round's number.
 */
function* descend(d: Drawing, name: string): Steps<void> {
  let tried: number[] = [];
  for (let any = true; any; d.rounds++) {
    const seen = [...d.seen];
    // The moves of the round, in parts: with each, those after it are named, for other threads.
    // Its shake is not named ahead: it keeps off what this round draws as well (`shake`).
    const parts = movesOf(`moves ${name} ${d.rounds}`, d.best, tried, seen);
    const moved: Moved[][] = [];
    for (const [i, need] of parts.entries()) {
      const done = yield { need, likely: parts.slice(i + 1) };
      d.tried += done.count.tried;
      moved.push(done.moved as Moved[]);
    }
    const round = movesMerged(moved, tried, seen);
    tried = round.tried;
    for (const print of round.looked) d.looked.add(print);
    // Those foretold far above the picture moved are not drawn (`FAR`). They come last in the order
    // of the forecast, so where one of the others is taken they were not come to anyway; where none
    // is, the round has looked at them all, and they count as drawn: what follows keeps off them.
    const near = round.next.filter(({ asks }) => asks <= d.best.asks + FAR);
    any = yield* choose(d, near);
    if (!any) for (const { print } of round.next) d.seen.add(print);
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
