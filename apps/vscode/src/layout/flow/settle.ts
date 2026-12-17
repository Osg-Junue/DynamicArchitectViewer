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
  type Asked,
  askedOf,
  asksOf,
  byRules,
  type Counted,
  countedOf,
  type Picture,
  pictureOf,
  readsBetter,
} from './judge';
import type { FlowParams } from './params';
import type { Move } from './search';

/** What a drawing takes, in pictures finished and foretold. */
const DRAWING = 40;

/** No picture goes on after this many times `FlowParams.effort`. */
const AT_MOST = 10;

/** At most so many parts are set elsewhere at once when a picture is shaken (`shake`). */
const SHAKEN = 4;

/** A picture is shaken no more once nothing came of it so many times running. */
const IDLE = 40;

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
    const [eng] = engines;
    // Those of the piece being laid out: another piece beside it changes nothing of it.
    this.lines = (eng?.m.edges.filter(({ u, v }) => eng.has(u) && eng.has(v)).length ?? 0) + 10;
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

/** What was told of a picture: how often it breaks the rules, and what it asks of its reader. */
type Told = Pick<Picture, 'stats'> & { asks: number };

/** What was told of the pictures finished so far, by their arrangement (`Engine.signature`). */
type Known = Map<string, Told>;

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

const wayFrom = (picture: Picture, prm: FlowParams): Way => ({
  picture,
  asks: foretold(picture, prm),
  tried: new Set(),
  ended: false,
});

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
  let ways = pictures.map((picture) => wayFrom(picture, prm));
  const work = new Work(pictures.map(({ eng }) => eng));
  const known: Known = new Map();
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
      if (!way.ended && work.done() < most) goOn(way, prm, work, known);
    }
  }
  ways.sort(better);
  const { tried, taken } = work;
  return { pictures: ways.map((way) => way.picture), settled: { rounds, tried, taken } };
}

/**
 * One round of a picture: the places that cost the search least (`Engine.moves`) are finished one
 * after another, each from the arrangement as those taken before it have left it, and taken where
 * the picture keeps the rules better, or as well and is foretold to ask less. With `only`, the places
 * of these parts, and then also of those around one that was moved.
 */
function goOn(way: Way, prm: FlowParams, work: Work, known: Known, only?: Set<number>): void {
  way.picture.restore();
  way.ended = true;
  /** The boxes whose stages were set in this round: a move found before it would undo that. */
  const set = new Set<number>();
  const { settleTries, settlePlaces } = prm;
  for (const move of way.picture.eng.moves(settleTries, settlePlaces, way.tried, only)) {
    if (move.stages !== undefined && set.has(move.stages)) continue;
    work.tried++;
    const { eng, stats } = way.picture;
    const easier = (told: Told): boolean => {
      const rules = byRules(told.stats, stats);
      return rules < 0 || (rules === 0 && told.asks < way.asks - prm.settleGain);
    };
    move.apply();
    const text = eng.signature();
    let told = known.get(text);
    let next: Picture | undefined;
    if (!told || easier(told)) {
      next = pictureOf(eng, prm);
      told = { stats: next.stats, asks: foretold(next, prm) };
      known.set(text, told);
    }
    if (next && easier(told)) {
      way.picture = next;
      way.asks = told.asks;
      way.ended = false;
      if (move.stages !== undefined) set.add(move.stages);
      if (only) for (const b of eng.around([move.part])) only.add(b);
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
 * `prm.effort` is used up. What no single move makes better is then shaken (`shake`).
 *
 * A picture that loses as it was arranged may read best once its parts are moved: so this is done
 * from each of the `prm.drawnOn` that read best when first drawn, and the one that then reads best is
 * taken; the first of them where the others are not seen to read better.
 */
export function settleDrawn(
  first: Picture,
  settled: readonly Picture[],
  prm: FlowParams,
  draw: (layouts: readonly Layout[]) => RailsHandedOver,
): { picture: Picture; judged: Counted[]; settled: Settled; shaken: Settled } {
  let best = settled[0] as Picture;
  let least: Asked = { misread: Number.POSITIVE_INFINITY, cost: Number.POSITIVE_INFINITY };
  const judged: Counted[] = [];
  /** The pictures drawn so far, as texts. */
  const seen = new Set<string>();
  const work = new Work([best.eng]);
  /** The pictures drawn first, with what each asks. */
  const met: Array<{ picture: Picture; asked: Asked }> = [];
  /** Draws these and takes each that is seen to read better than the best, or only the first that is. */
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
        const asked = askedOf(drawn);
        if (!only) met.push({ picture, asked });
        const taken = readsBetter(asked, least, SEEN);
        judged.push({ ...countedOf(drawn), taken });
        if (!taken) continue;
        best = picture;
        least = asked;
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
  /** One part after another is moved from the best, while a move is seen to make it read better. */
  const descend = (until: number): void => {
    const tried = new Set<number>();
    for (let any = true; any && work.done() < until; rounds++) {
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
  };
  const drawnFirst = choose(asSeldom(first) ? [first, ...others] : others, false);
  const order = (a: { asked: Asked }, b: { asked: Asked }): number =>
    a.asked.misread - b.asked.misread || a.asked.cost - b.asked.cost;
  const from = { picture: best, asked: least };
  const goers =
    drawnFirst && prm.settle > 0
      ? [from, ...met.filter(({ picture }) => picture !== from.picture).sort(order)].slice(
          0,
          Math.max(1, prm.drawnOn),
        )
      : [from];
  let end: { picture: Picture; asked: Asked } | undefined;
  const shaken: Settled = { rounds: 0, taken: 0, tried: 0 };
  for (const [i, goer] of goers.entries()) {
    best = goer.picture;
    least = goer.asked;
    if (drawnFirst && prm.settle > 0) descend(i === 0 ? prm.effort : work.done() + prm.effort);
    const done = shake(best, least, prm, draw, seen);
    shaken.rounds += done.shaken.rounds;
    shaken.taken += done.shaken.taken;
    shaken.tried += done.shaken.tried;
    if (!end || readsBetter(done.asked, end.asked, SEEN)) end = done;
  }
  const { tried, taken } = work;
  const { picture } = end as { picture: Picture; asked: Asked };
  return { picture, judged, settled: { rounds, tried, taken }, shaken };
}

/** Lots from 0 up to 1, the same ones every time: so a diagram always gets the same picture. */
function* lots(): Generator<number, never> {
  for (let s = 7; ; ) {
    s = (s * 1_103_515_245 + 12_345) % 2_147_483_648;
    yield s / 2_147_483_648;
  }
}

/**
 * Shakes a picture: where no single move makes it better, several at once may. Again and again up to
 * `SHAKEN` parts are set elsewhere, whatever that costs, and what stands around them is moved one part
 * after another as in `settle`; in the first round the parts shaken stay where they were put, or they
 * would only be put back. What comes of it is drawn, unless it was before (`seen`), and taken where it
 * reads better than the best so far (`readsBetter`; `first` asks `asked`). Which parts are shaken was found
 * to matter little, and how often to matter much: so they are drawn by lot, until `prm.shake` is used up
 * or nothing came of it `IDLE` times running. The picture stays as it was where the gain is not seen.
 */
function shake(
  first: Picture,
  asked: Asked,
  prm: FlowParams,
  draw: (layouts: readonly Layout[]) => RailsHandedOver,
  seen: Set<string>,
): { picture: Picture; asked: Asked; shaken: Settled } {
  let best = first;
  let least = asked;
  const { eng } = first;
  const lot = lots();
  const work = new Work([eng]);
  const known: Known = new Map();
  const shakes = { rounds: 0, taken: 0 };
  let moves: ReturnType<Engine['moves']> = [];
  let from: Picture | undefined;
  const most = prm.settle > 0 ? prm.shake : 0;
  for (let idle = 0; idle < IDLE && work.done() < most; idle++) {
    shakes.rounds++;
    best.restore();
    if (from !== best) moves = eng.moves(prm.settleTries, prm.settlePlaces);
    from = best;
    if (moves.length === 0) break;
    const shaken: number[] = [];
    /** The boxes whose stages were set: a second move would undo the first. */
    const set = new Set<number>();
    for (let i = Math.floor(lot.next().value * SHAKEN); i >= 0; i--) {
      const { part, stages, apply } = moves[Math.floor(lot.next().value * moves.length)] as Move;
      if (stages !== undefined && set.has(stages)) continue;
      if (stages !== undefined) set.add(stages);
      apply();
      shaken.push(part);
    }
    const way = wayFrom(pictureOf(eng, prm), prm);
    work.tried++;
    const around = eng.around(shaken);
    const others = new Set([...around].filter((b) => !shaken.includes(b)));
    goOn(way, prm, work, known, others);
    for (const b of others) around.add(b);
    way.ended = false;
    while (!way.ended) goOn(way, prm, work, known, around);
    const { picture } = way;
    const text = JSON.stringify(picture.layout);
    if (seen.has(text) || byRules(picture.stats, best.stats) > 0) continue;
    seen.add(text);
    const drawings = draw([picture.layout]);
    const lines = drawings.take(0);
    drawings.done();
    work.drawn++;
    if (!lines) break;
    const next = askedOf({ ...picture, lines });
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
  };
}
