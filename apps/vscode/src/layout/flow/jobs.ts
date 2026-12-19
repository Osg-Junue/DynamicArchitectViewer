/**
 * The search of a layout told as jobs (`steps` in `settle.ts`): each thing in it that takes time is a
 * job it asks for, and with it, it names the jobs it will most likely ask for next. A job is done by a
 * `Doer` (`doer.ts`) from what the job holds alone, the pictures handed over as plain data (`Plain`),
 * and what it counted is given back with what came of it (`Count`). So the picture taken is the same
 * wherever the jobs are done: on this thread, in the order they are asked for (`searchHere.ts`), or
 * some of the likely ones ahead on other threads (`ahead.ts`, `exporter/threads.ts`).
 */
import type { Layout } from '../metrics';
import type { RailMeasure } from '../routerHook';
import type { Kept } from './arrangement';
import type { Descent, GoerFrom, Gone } from './drawn';
import type { Engine } from './engine';
import type { Picture, Shape } from './judge';

/** What a drawing takes, in pictures finished and foretold. */
const DRAWING = 40;

/** How many shakes of a picture are named ahead (`lotsAhead`). */
export const AHEAD = 12;

/** What a job counted: the moves tried and taken, and the costs worked out (`Engine.evals`). */
export interface Count {
  tried: number;
  taken: number;
  evals: number;
}

/**
 * What was done since it was made, counted so that it stands for about the same time whatever the
 * size of the diagram: a cost of the search takes as long as there are lines, and a picture finished
 * and foretold as their square.
 */
export class Work {
  tried = 0;
  taken = 0;
  drawn = 0;
  evals = 0;

  /** `lines`: as `linesOf` counts them. */
  constructor(private readonly lines: number) {}

  /** Work that has done this much already. */
  static of(lines: number, { tried, taken, drawn, evals }: WorkCounts): Work {
    return Object.assign(new Work(lines), { tried, taken, drawn, evals });
  }

  counts(): WorkCounts {
    const { tried, taken, drawn, evals } = this;
    return { tried, taken, drawn, evals };
  }

  add({ tried, taken, evals }: Count): void {
    this.tried += tried;
    this.taken += taken;
    this.evals += evals;
  }

  done(): number {
    const tries = this.tried + DRAWING * this.drawn;
    return (tries * this.lines + this.evals) * this.lines;
  }
}

/**
 * The lines `Work` counts by: those of the piece being laid out, as the engine of its first picture
 * holds it (another piece beside it changes nothing of it), and ten.
 */
export function linesOf(eng: Engine): number {
  return eng.m.edges.filter(({ u, v }) => eng.has(u) && eng.has(v)).length + 10;
}

/** A picture as a job is handed it and gives it back: plain data, the same on any thread. */
export interface Plain extends Shape {
  layout: Layout;
  stats: Picture['stats'];
  /** The arrangement it was finished from. */
  kept: Kept;
  /** What it is foretold to ask of its reader. */
  asks: number;
  /** Its layout as a number (`printOf` in `doer.ts`). */
  print: number;
  /**
   * The start it was arranged from (0 the first, then those of `FlowParams.starts` and of
   * `FlowParams.strict`): the moves of one start are counted apart (`settleDrawn`).
   */
  origin: number;
}

/** Of pictures with the same layout, the first. */
export function distinct(pictures: readonly Plain[]): Plain[] {
  const seen = new Set<number>();
  return pictures.filter(({ print }) => {
    if (seen.has(print)) return false;
    seen.add(print);
    return true;
  });
}

/** A picture on its way (`settle`). */
export interface Way {
  picture: Plain;
  /** The moves tried on it and not taken, each by how much more it cost the search (`Engine.moves`). */
  tried: number[];
  /** No move was taken in the last round. */
  ended: boolean;
  /** How many rounds it went: with its start, it tells the way from any other (`Job`). */
  rounds: number;
}

/** The counts of `Work`, as they are handed over. */
export interface WorkCounts {
  tried: number;
  taken: number;
  drawn: number;
  evals: number;
}

/**
 * A job of the search. Two jobs with one `key` are the same and give the same. The kinds:
 * - `start`: the diagram arranged with the costs of a start (`FlowParams.starts`, or `strict`);
 * - `on`: one round of moves of a picture on its way (`Doer.goOn`);
 * - `draw`: the lines of a picture, drawn;
 * - `moves`: the moves of a picture finished, those to draw (`Doer.moves`), but none `seen`;
 * - `lot`: a picture shaken with the `at`th lots (`Doer.lot`); drawn unless it was `seen`. `scope`
 *   names the shake (`shake`);
 * - `goer`: a goer of `settleDrawn` from where it began (`goerSteps`): its descent, then its shake, the
 *   jobs they ask for done one after another by the same doer. Done ahead only, on another thread
 *   (here, the search goes it), which answers its descent (`descent <goer>`) as soon as it has it.
 */
export type Job =
  | { key: string; kind: 'start'; at: number; strict: boolean }
  | { key: string; kind: 'on'; way: Way }
  | { key: string; kind: 'draw'; picture: Plain }
  | { key: string; kind: 'moves'; picture: Plain; tried: number[]; seen: number[] }
  | { key: string; kind: 'lot'; picture: Plain; at: number; seen: number[]; scope: string }
  | { key: string; kind: 'goer'; from: GoerFrom };

/** What came of a job: what its kind gives, and what it counted. */
export interface Done {
  /** Of `start` and `lot`: the picture. */
  picture?: Plain;
  /** Of `on`: the way, as it went on. */
  way?: Way;
  /** Of `draw`, and of `lot` where its picture is to be drawn: its lines, where they can be drawn. */
  lines?: RailMeasure | undefined;
  /** Of `moves`: the pictures to draw, the best foretold first; the moves now tried; and the prints
   * of those that keep the rules as well, each looked up among those `seen`. */
  next?: Plain[];
  tried?: number[];
  looked?: number[];
  /** Of `lot`: what working out the moves of the picture shaken took, counted once for each picture. */
  moved?: number;
  /** Of `lot`: the picture has no move. */
  none?: boolean;
  /** Of a `goer`: what came of its descent, answered first; and what came of it all. */
  went?: Descent;
  gone?: Gone;
  /** Of a job asked `away`: it was handed to another thread. */
  away?: boolean;
  count: Count;
}

/**
 * What the search asks for: a job, and the jobs it will most likely ask for after it; and, with
 * `instead`, answers of jobs named before (by their keys, the first wanted first) that it takes in
 * place of this one's, where one is in already. With `away`, the job is only to be handed to another
 * thread, where one is free: it is answered at once, `away` where it was handed, and is not done here.
 */
export interface Ask {
  need: Job;
  likely: Job[];
  instead?: string[];
  away?: boolean;
}

/**
 * The search, or a part of it, told as steps: it asks for jobs, is given what came of them, and ends
 * with `T`.
 */
export type Steps<T> = Generator<Ask, T, Done>;

/** What came of the moves: the rounds, the pictures finished, and the moves taken. */
export interface Settled {
  rounds: number;
  tried: number;
  taken: number;
}

/** The drawing of a picture: its lines depend on its layout alone. */
export const drawOf = (picture: Plain): Job => ({
  key: `draw ${picture.print}`,
  kind: 'draw',
  picture,
});

/**
 * The shakes of a picture from the `at`th on, `AHEAD` of them at most, and `most`. Two with one key are
 * the same: `scope` names the shake, and the pictures it shakes have prints of their own. What one
 * gives depends on `seen` only as to whether its picture is drawn: one named before more were drawn
 * draws what the search may not look at.
 */
export function lotsAhead(
  scope: string,
  picture: Plain,
  at: number,
  seen: ReadonlySet<number>,
  most = AHEAD,
): Job[] {
  const drawn = [...seen];
  return Array.from({ length: Math.min(AHEAD, most) }, (_, i) => ({
    key: `lot ${scope} ${picture.print} ${at + i}`,
    kind: 'lot',
    picture,
    at: at + i,
    seen: drawn,
    scope,
  }));
}
