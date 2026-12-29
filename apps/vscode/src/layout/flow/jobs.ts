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
import type { CellSnap, Kept } from './arrangement';
import type { CellScore } from './cellJudge';
import type { Picture, Shape } from './judge';
import type { How } from './search';

/** How many shakes of a picture are named ahead (`lotsAhead`). */
export const AHEAD = 12;

/** So many parts the widest shake of a picture sets elsewhere at once: its first ones (`shake`). */
export const WIDEST = 3;

/**
 * A round of moves of a drawn picture is so many jobs (`movesOf`), each finishing every so-manieth of
 * its moves: none of them depends on another, so the threads there are share the round.
 */
export const MOVES_PARTS = 24;

/**
 * What a job counted: the moves tried, and those taken. They are only noted (`Settled`): the search
 * ends where nothing more comes of it, however much it has done.
 */
export interface Count {
  tried: number;
  taken: number;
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
   * `FlowParams.strict`): with the rounds it went, it tells its way from any other (`Job`).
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

/**
 * A picture as a move of it is tried (`Doer.try`): how it is arranged, and what the picture the move
 * makes is held against. Its places are left out: a round asks for a try of each of its moves,
 * hundreds of them from one picture.
 */
export type From = Pick<Plain, 'kept' | 'stats' | 'asks' | 'origin'>;

/** A move of a picture, as it is listed for the search (`Doer.list`). */
export interface Listed {
  /** How much more the move costs the search: by this it is told from the others (`Engine.moves`). */
  more: number;
  /** How it is made: handed to whoever tries it (`Doer.try`). */
  how: How;
  /** The box whose stages it sets, all of them as they stood when it was listed. */
  stages?: number;
}

/**
 * A job of the search. Two jobs with one `key` are the same and give the same. The kinds:
 * - `start`: the diagram arranged with the costs of a start (`FlowParams.starts`, or `strict`);
 * - `list`: the moves of a picture on its way, arranged as `kept`, those that cost the search least
 *   first (`Doer.list`);
 * - `try`: one of these moves, made from the picture as the moves taken before it in its round have
 *   left it (`from`), and finished (`Doer.try`): a round asks for them in turn (`roundOf` in
 *   `settle.ts`), and none depends on another that was not taken;
 * - `draw`: the lines of a picture, drawn;
 * - `moves`: a part of a round of moves of a picture (`movesOf`): every `MOVES_PARTS`th of its moves
 *   but those `tried`, from the `part`th on, each finished (`Doer.moves`). `round` names the round;
 * - `lot`: a picture shaken with the `at`th lots (`Doer.lot`): `wide` of its parts are set elsewhere
 *   at once, after the shakes of it `before`, each as wide as given there, and what stands around them
 *   is set right without stepping on a picture among the first `barred` of `seen`; drawn unless it was
 *   `seen`. `scope` names the shake (`shake`), in which a picture is shaken from one shake on: so all
 *   of it but `seen` follows from `scope`, the picture and `at`.
 */
export type Job =
  | { key: string; kind: 'start'; at: number; strict: boolean }
  | { key: string; kind: 'list'; kept: Kept }
  | { key: string; kind: 'try'; from: From; how: How }
  | { key: string; kind: 'draw'; picture: Plain }
  | {
      key: string;
      kind: 'moves';
      picture: Plain;
      tried: number[];
      seen: number[];
      round: string;
      part: number;
    }
  | {
      key: string;
      kind: 'lot';
      picture: Plain;
      at: number;
      wide: number;
      before: number[];
      seen: number[];
      barred: number;
      scope: string;
    }
  | { key: string; kind: 'gridStart'; first: Kept; slot: number }
  | {
      key: string;
      kind: 'gridChain';
      snap: CellSnap;
      seed: number;
      origin: number;
      maxTries: number;
      shakes: number;
      /** The steps of its annealing, where it has a count of its own; whether it anneals. */
      sa?: number;
      anneal?: boolean;
      /** A part of the annealing: from this step on, at this temperature, up to that step. */
      saFrom?: number;
      saStop?: number;
      saTemp?: number;
      saStride?: number;
      saWork?: number;
    }
  | {
      key: string;
      kind: 'gridPolish';
      snap: CellSnap;
      origin: number;
      seed: number;
      maxPass0Evals: number;
      shakes: number;
    }
  | {
      key: string;
      kind: 'gridDrawnCands';
      snap: CellSnap;
      origin: number;
      maxCands: number;
      /** Only every eighth of the parts, from this one on. */
      share?: number;
    }
  | {
      key: string;
      kind: 'gridDrawnScan';
      snap: CellSnap;
      share: number;
    }
  | {
      key: string;
      kind: 'gridDrawnEval';
      items: Array<{ idx: number; snap: CellSnap }>;
      origin: number;
    }
  | {
      key: string;
      kind: 'gridLot';
      snap: CellSnap;
      origin: number;
      /** The print and the rules of the picture shaken: what the shake makes is drawn where it keeps them. */
      print: number;
      stats: Picture['stats'];
      at: number;
      wide: number;
    };

/** A scanned single-move drawn-polish candidate before global dedup and Pass-0 evaluation. */
export interface ScannedDrawn {
  part: number;
  snap: CellSnap;
  score: CellScore;
  hash: number;
}

/** What came of a job: what its kind gives, and what it counted. */
export interface Done {
  /** Of `start`, `lot`, `gridStart`, `gridPolish`: the picture; of `try`: the one its move made, where taken. */
  picture?: Plain;
  /** Of `gridChain` and `gridDrawnCands`: multiple distinct candidate pictures. */
  pictures?: Plain[];
  /** Of `gridDrawnScan`: scanned single-move candidates for this share of parts. */
  scanned?: ScannedDrawn[];
  /** Of `gridDrawnEval`: Pass-0-evaluated pictures paired with their shortlist index. */
  evaluated?: Array<{ idx: number; pic: Plain }>;
  /** Of `list`: the moves, in their order. */
  listed?: Listed[];
  /** Of `draw`, and of `lot` where its picture is to be drawn: its lines, where they can be drawn. */
  lines?: RailMeasure | undefined;
  /** Of `moves`: what came of each move of the part, in their order. */
  moved?: Moved[];
  /** Of `lot`: the picture has no move. */
  none?: boolean;
  /**
   * Where it is handed in place of what was asked for: the key of the job it came of, the one the
   * steps beside the search ask for (`Ask.beside`).
   */
  of?: string;
  count: Count;
  /** Optional shake counters reported by `gridChain` / `gridPolish`. */
  shaken?: Count;
  /** Of `gridChain` ended in the middle of its annealing: the temperature it was at. */
  temp?: number;
}

/** What came of a move of a picture finished (`Doer.moves`). */
export interface Moved {
  /** How much more the move costs the search: by this it is told from the others (`Engine.moves`). */
  more: number;
  /** The print of the picture it made, where that keeps the rules as well as the one moved. */
  print: number | undefined;
  /** That picture, unless it was `seen`, or made by a move of the same part before this one. */
  picture: Plain | undefined;
}

/**
 * What the search asks for: a job, and the jobs it will most likely ask for after it; and, with
 * `beside`, what steps that go on beside it ask for now (the next goer's descent, gone ahead:
 * `settleDrawn`). Whoever does the jobs does the search's own first. Where the job such steps ask for
 * is done, what came of it may be handed in place of the one asked for, and says so (`Done.of`): the
 * search then asks for its own again. Where it is never done, they only go no further.
 */
export interface Ask {
  need: Job;
  likely: Job[];
  beside?: Beside;
}

/** What steps that go on beside the search ask for now, and the jobs likely after it. */
export interface Beside {
  need: Job;
  likely: Job[];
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

/**
 * A round of moves of a picture, a job for each part (`Doer.moves`): `tried`, the moves left out;
 * `seen`, the pictures not to draw again. `round` names it: two rounds with one name are the same.
 */
export function movesOf(round: string, picture: Plain, tried: number[], seen: number[]): Job[] {
  return Array.from({ length: MOVES_PARTS }, (_, part) => ({
    key: `${round} ${part}`,
    kind: 'moves',
    picture,
    tried,
    seen,
    round,
    part,
  }));
}

/**
 * What came of a round of moves, from what came of its parts (in their order): as one thread finds it
 * going through the moves in turn. The pictures to draw, each the first that a move made of its
 * layout, the one foretold to ask least first; the moves now tried: those `before`, and those that
 * made no such picture; and the prints of the pictures that keep the rules as well, each looked up
 * among those `seen`.
 */
export function movesMerged(
  parts: ReadonlyArray<readonly Moved[]>,
  before: readonly number[],
  seen: readonly number[],
): { next: Plain[]; tried: number[]; looked: number[] } {
  const known = new Set(seen);
  const tried = new Set(before);
  const next: Plain[] = [];
  const looked: number[] = [];
  // The moves in their order: the first of each part, then the second of each, and so on.
  for (let i = 0; parts.some((part) => i < part.length); i++) {
    for (const part of parts) {
      const moved = part[i];
      if (!moved) continue;
      const { more, print, picture } = moved;
      if (print !== undefined) looked.push(print);
      // No move before it made this picture, so none of its own part did: the part handed it over.
      if (print !== undefined && !known.has(print)) {
        known.add(print);
        next.push(picture as Plain);
      } else tried.add(more);
    }
  }
  next.sort((a, b) => a.asks - b.asks);
  return { next, tried: [...tried], looked };
}

/** The drawing of a picture: its lines depend on its layout alone. */
export const drawOf = (picture: Plain): Job => ({
  key: `draw ${picture.print}`,
  kind: 'draw',
  picture,
});

/**
 * The shakes of a picture from the `at`th on, one for each of `wides`, as wide as it says; `before`:
 * how wide the shakes of the picture before them were, from its first on; `barred`: how many of `seen`
 * were drawn before it was first shaken. Two with one key are the same: `scope` names the shake, in
 * which a picture is first shaken once, and the pictures it shakes have prints of their own. What one
 * gives depends on what was `seen` after those barred only as to whether its picture is drawn: one
 * named before more were drawn draws what the search may not look at.
 */
export function lotsAhead(
  scope: string,
  picture: Plain,
  at: number,
  wides: readonly number[],
  before: readonly number[],
  seen: ReadonlySet<number>,
  barred: number,
): Job[] {
  const drawn = [...seen];
  return wides.map((wide, i) => ({
    key: `lot ${scope} ${picture.print} ${at + i}`,
    kind: 'lot',
    picture,
    at: at + i,
    wide,
    before: [...before, ...wides.slice(0, i)],
    seen: drawn,
    barred,
    scope,
  }));
}
