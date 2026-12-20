/**
 * What does the jobs of the search of a diagram (`steps` in `settle.ts`), on any thread: each from
 * what the job holds alone (`Doer`).
 */
import type { DavDocument } from '../../model/types';
import type { Layout } from '../metrics';
import {
  drawInTurn,
  getRailEvaluator,
  type RailMeasure,
  type RailsHandedOver,
} from '../routerHook';
import type { Kept } from './arrangement';
import { goerSteps } from './drawn';
import { Engine, type EngineOptions } from './engine';
import type { Count, Done, Job, Plain, Way } from './jobs';
import { asksOf, byRules, type Picture, pictureOf, rulesOf, type Shape, shapeOf } from './judge';
import { buildModel, type Model } from './model';
import type { FlowParams } from './params';
import type { Move } from './search';
import { searchHere } from './searchHere';

/** At most so many parts are set elsewhere at once when a picture is shaken (`Doer.lot`). */
const SHAKEN = 4;

/**
 * A layout as a number: two pictures with the same layout have the same print, and two with others
 * the same one only by a chance of one in 2^53 (`cyrb53`). Pictures are told apart by their prints: a
 * number is handed to another thread, and looked up, at once.
 */
function printOf(layout: Layout): number {
  const text = JSON.stringify(layout);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

/** Lots from 0 up to 1, the same ones every time: so a diagram always gets the same picture. */
function* lots(): Generator<number, never> {
  for (let s = 7; ; ) {
    s = (s * 1_103_515_245 + 12_345) % 2_147_483_648;
    yield s / 2_147_483_648;
  }
}

/** The lots of each shake of a picture, in turn from one row: how many parts are shaken, and which. */
const shakeLots: number[][] = [];
const lot = lots();
function lotsOf(at: number): readonly number[] {
  while (shakeLots.length <= at) {
    const many = lot.next().value;
    const row = [many];
    for (let i = Math.floor(many * SHAKEN); i >= 0; i--) row.push(lot.next().value);
    shakeLots.push(row);
  }
  return shakeLots[at] as number[];
}

/**
 * A picture finished, without the engine it was finished in; what it is foretold to ask of its reader;
 * and, once asked for, its print (`printOf`).
 */
type Finished = Omit<Picture, 'eng' | 'restore'> & { asks: number; print?: number };

/** What a `Doer` on another thread is made from: plain data (`Doer.given`, `doerOf`). */
export interface Given {
  bare: DavDocument;
  prm: FlowParams;
  fold: number;
  options?: EngineOptions | undefined;
}

/** A doer made from what another was made from: it does every job as that one does. */
export const doerOf = ({ bare, prm, fold, options }: Given): Doer =>
  new Doer(bare, prm, fold, options);

/** So many boxes, over all the pictures a `Doer` keeps finished, at most (`Doer.finish`). */
const FINISHED_BOXES = 100_000;

/** A finished picture paired with its immutable arrangement snapshot once kept. */
type KeptPicture = Picture & { kept?: Kept };

/** A picture on its way in an engine (`Doer.goOn`). */
interface Going {
  picture: KeptPicture;
  asks: number;
  tried: Set<number>;
  ended: boolean;
}

/**
 * Does the jobs of the search of one diagram (`steps`), each from what the job holds alone, in one
 * engine: a picture handed over is first taken into it. What it keeps from one job to the next (the
 * pictures finished, the moves of the picture shaken last) only spares the work of finding it again.
 */
export class Doer {
  readonly m: Model;
  readonly eng: Engine;
  /** The lines of the flow, as [from, to]: how far they lead against their way is drawn too. */
  readonly flow: Array<readonly [string, string]> = [];
  /** The pictures finished last, by their arrangement (`Engine.signature`), the oldest first. */
  private readonly finished = new Map<string, Finished>();
  private readonly finishedMost: number;
  /** The moves of the picture shaken last, and what working them out took. */
  private shaken: { base: string; moves: ReturnType<Engine['moves']>; evals: number } | undefined;
  private count: Count = { tried: 0, taken: 0, evals: 0 };

  /**
   * `bare`: the diagram without names (`unnamed`); `prm`: the search's; `fold`: the engine's, as the
   * first picture was arranged (`arrange` in `flow2d.ts`); `model`, where it was built already. A
   * doer on another thread is made from the same, all of it plain data but `model`.
   */
  constructor(
    readonly bare: DavDocument,
    readonly prm: FlowParams,
    readonly fold: number,
    readonly options?: EngineOptions,
    model?: Model,
  ) {
    this.m = model ?? buildModel(bare, prm);
    this.eng = new Engine(this.m, { ...prm, fold }, options);
    this.finishedMost = Math.ceil(FINISHED_BOXES / this.m.n);
    for (const { kind, u, v } of this.m.edges)
      if (kind === 0) this.flow.push([this.m.ids[u] as string, this.m.ids[v] as string]);
  }

  /** What it was made from, to make one like it on another thread (`doerOf`). */
  get given(): Given {
    const { bare, prm, fold, options } = this;
    return { bare, prm, fold, options };
  }

  /** Does a job: what comes of it depends on the job alone. */
  do(job: Job): Done {
    const count: Count = { tried: 0, taken: 0, evals: 0 };
    this.count = count;
    const { eng } = this;
    const evals = eng.evals;
    switch (job.kind) {
      case 'start':
        return { picture: this.start(job.at, job.strict), count };
      case 'on': {
        const way = this.on(job.way);
        count.evals = eng.evals - evals;
        return { way, count };
      }
      case 'draw':
        return { lines: this.draw(job.picture.layout), count };
      case 'moves': {
        const done = this.moves(job.picture, job.tried, job.seen);
        count.evals = eng.evals - evals;
        return { ...done, count };
      }
      case 'lot':
        return { ...this.lot(job.picture, job.at, job.seen, job.scope), count };
      case 'goer': {
        const gone = searchHere(this, goerSteps(job.from, this.prm));
        return gone ? { gone, count } : { count };
      }
    }
  }

  /** A picture finished, as it is handed over; `origin`: the start it came from. */
  handOver(picture: KeptPicture, origin = 0, asks = this.foretold(picture), print?: number): Plain {
    const { layout, over, tracks, turned, down, unlike, stats, eng } = picture;
    let { kept } = picture;
    if (!kept) {
      picture.restore();
      kept = eng.kept();
    }
    const shape = { over, tracks, turned, down, unlike };
    return { layout, ...shape, stats, kept, asks, print: print ?? printOf(layout), origin };
  }

  /** A picture handed over, as one finished in the engine. */
  pictureOf(picture: Plain): KeptPicture {
    const { layout, over, tracks, turned, down, unlike, stats, kept } = picture;
    const { eng } = this;
    return {
      layout,
      over,
      tracks,
      turned,
      down,
      unlike,
      stats,
      eng,
      kept,
      restore: () => eng.take(kept),
    };
  }

  /** The lines of a picture, drawn here. */
  draw(layout: Layout): RailMeasure | undefined {
    return getRailEvaluator()?.(this.bare, layout, this.flow);
  }

  /** The lines of several pictures, each drawn when it is asked for (`drawInTurn`). */
  drawAll(layouts: readonly Layout[]): RailsHandedOver {
    return drawInTurn(this.bare, layouts, this.flow);
  }

  private foretold(picture: Pick<Picture, 'layout' | keyof Shape>): number {
    return asksOf(this.m, picture, this.prm);
  }

  /**
   * What is told of the arrangement the engine holds, without snapshotting the arrangement yet. Two
   * arrangements with one signature are finished as the same picture (`Engine.signature`): one is
   * finished and foretold once, while the `finishedMost` finished after it do not crowd it out.
   * Finishing counts no work (`Engine.evals` counts the costs of the search alone), so neither does
   * what it spares.
   */
  private finishTold(): Finished {
    const { eng, finished, prm } = this;
    const text = eng.signature();
    const told = finished.get(text);
    if (told) return told;
    const layout = eng.finish();
    const shape = { ...shapeOf(eng.m, layout, prm), unlike: eng.unlike };
    const fresh: Finished = {
      layout,
      ...shape,
      stats: rulesOf(eng),
      asks: this.foretold({ layout, ...shape }),
    };
    if (finished.size >= this.finishedMost) finished.delete(finished.keys().next().value as string);
    finished.set(text, fresh);
    return fresh;
  }

  /** Snapshots the arrangement currently in `eng` for a picture that is accepted or kept. */
  private keepTold(told: Finished): KeptPicture {
    const { eng } = this;
    const kept = eng.kept();
    const { layout, over, tracks, turned, down, unlike, stats } = told;
    return {
      layout,
      over,
      tracks,
      turned,
      down,
      unlike,
      stats,
      eng,
      kept,
      restore: () => eng.take(kept),
    };
  }

  /**
   * The diagram laid out once, without its other pieces: arranged with the costs of a start, and one
   * round of passes over it. The costs are those of the search afterwards.
   */
  private start(at: number, strict: boolean): Plain {
    const { prm } = this;
    const p = this.eng.prm;
    const eng = new Engine(
      this.m,
      { ...p, ...(strict ? prm.strict : prm.starts)[at] },
      this.options,
    );
    eng.arrangeAll();
    eng.improveAll(1);
    Object.assign(eng.prm, p);
    return this.handOver(pictureOf(eng, p), 1 + at + (strict ? prm.starts.length : 0));
  }

  /** One round of moves of a picture on its way (`goOn`). */
  private on(way: Way): Way {
    const going: Going = {
      picture: this.pictureOf(way.picture),
      asks: way.picture.asks,
      tried: new Set(way.tried),
      ended: way.ended,
    };
    this.goOn(going);
    const { picture, asks, tried, ended } = going;
    return {
      picture:
        this.count.taken > 0 ? this.handOver(picture, way.picture.origin, asks) : way.picture,
      tried: [...tried],
      ended,
      rounds: way.rounds + 1,
    };
  }

  /**
   * One round of a picture: the places that cost the search least (`Engine.moves`) are finished one
   * after another, each from the arrangement as those taken before it have left it, and taken where
   * the picture keeps the rules better, or as well and is foretold to ask less. With `only`, the places
   * of these parts, and then also of those around one that was moved.
   */
  private goOn(way: Going, only?: Set<number>): void {
    const { prm, count } = this;
    way.picture.restore();
    way.ended = true;
    /** The boxes whose stages were set in this round: a move found before it would undo that. */
    const set = new Set<number>();
    const { settleTries, settlePlaces } = prm;
    for (const move of way.picture.eng.moves(settleTries, settlePlaces, way.tried, only)) {
      if (move.stages !== undefined && set.has(move.stages)) continue;
      count.tried++;
      const { eng, stats } = way.picture;
      move.apply();
      const told = this.finishTold();
      const rules = byRules(told.stats, stats);
      if (rules < 0 || (rules === 0 && told.asks < way.asks - prm.settleGain)) {
        way.picture = this.keepTold(told);
        way.asks = told.asks;
        way.ended = false;
        if (move.stages !== undefined) set.add(move.stages);
        if (only) for (const b of eng.around([move.part])) only.add(b);
        count.taken++;
      } else {
        way.tried.add(move.more);
        way.picture.restore();
      }
    }
  }

  /**
   * The moves of a picture (`Engine.moves`) finished: of those that keep the rules as well and were
   * not drawn before (`seen`), the `prm.settleDraw` that are foretold to ask least, the least first;
   * and the moves `tried`, with those that made no such picture.
   */
  private moves(
    from: Plain,
    before: readonly number[],
    seen: readonly number[],
  ): Omit<Done, 'count'> {
    const { eng, prm, count } = this;
    const now = this.pictureOf(from);
    now.restore();
    const known = new Set(seen);
    const tried = new Set(before);
    const limit = prm.settleDraw;
    const next: Array<{ picture: KeptPicture; asks: number; print: number }> = [];
    const looked: number[] = [];
    for (const move of eng.moves(prm.settleTries, prm.settlePlaces, tried)) {
      count.tried++;
      move.apply();
      const told = this.finishTold();
      // Of the pictures that keep the rules as well, those not drawn before.
      const keeps = byRules(told.stats, now.stats) <= 0;
      if (keeps) told.print ??= printOf(told.layout);
      const print = keeps ? told.print : undefined;
      if (print !== undefined) looked.push(print);
      if (print !== undefined && !known.has(print)) {
        known.add(print);
        if (limit > 0 && (next.length < limit || told.asks < (next[limit - 1]?.asks as number))) {
          const entry = { picture: this.keepTold(told), asks: told.asks, print };
          let at = next.length;
          while (at > 0 && entry.asks < (next[at - 1]?.asks as number)) at--;
          next.splice(at, 0, entry);
          if (next.length > limit) next.length = limit;
        }
      } else tried.add(move.more);
      now.restore();
    }
    return {
      next: next.map(({ picture, asks, print }) =>
        this.handOver(picture, from.origin, asks, print),
      ),
      tried: [...tried],
      looked,
    };
  }

  /**
   * A picture shaken with the `at`th lots (`shake`): up to `SHAKEN` of its moves (`Engine.moves`) made
   * at once, then the parts around them moved one after another, those shaken not in the first round.
   * Drawn where it keeps the rules as well and was not `seen`.
   */
  private lot(
    from: Plain,
    at: number,
    seen: readonly number[],
    scope: string,
  ): Omit<Done, 'count'> {
    const { eng, prm, count } = this;
    const base = `${scope} ${from.print}`;
    eng.take(from.kept);
    if (this.shaken?.base !== base) {
      const evals = eng.evals;
      const moves = eng.moves(prm.settleTries, prm.settlePlaces);
      this.shaken = { base, moves, evals: eng.evals - evals };
    }
    const { moves, evals: moved } = this.shaken;
    if (moves.length === 0) return { none: true, moved };
    const evals = eng.evals;
    const shaken: number[] = [];
    /** The boxes whose stages were set: a second move would undo the first. */
    const set = new Set<number>();
    for (const lot of lotsOf(at).slice(1)) {
      const { part, stages, apply } = moves[Math.floor(lot * moves.length)] as Move;
      if (stages !== undefined && set.has(stages)) continue;
      if (stages !== undefined) set.add(stages);
      apply();
      shaken.push(part);
    }
    const told = this.finishTold();
    const start = this.keepTold(told);
    const way: Going = { picture: start, asks: told.asks, tried: new Set(), ended: false };
    count.tried++;
    const around = eng.around(shaken);
    const others = new Set([...around].filter((b) => !shaken.includes(b)));
    this.goOn(way, others);
    for (const b of others) around.add(b);
    way.ended = false;
    while (!way.ended) this.goOn(way, around);
    count.evals = eng.evals - evals;
    const picture = this.handOver(way.picture, from.origin, way.asks);
    const drawn = !seen.includes(picture.print) && byRules(picture.stats, from.stats) <= 0;
    return { picture, lines: drawn ? this.draw(picture.layout) : undefined, moved };
  }
}
