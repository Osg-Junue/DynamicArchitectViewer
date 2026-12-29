/**
 * Who does the jobs of a search (`steps` in `settle.ts`): this thread, one after another
 * (`searchHere`), unless the search is registered to be done with other threads (`registerSearch`).
 */
import type { RailsHandedOver } from '../routerHook';
import type { Doer } from './doer';
import type { Job, Steps } from './jobs';
import type { Found } from './settle';

/** What does the jobs of a search (`steps`) with `doer`, or has them done, and gives what it found. */
export type Search = (doer: Doer, search: Steps<Found>) => Found;

/** A `Search` that lets this thread go on meanwhile, as where it cannot wait for others (`searchAhead`). */
export type SearchAsync = (doer: Doer, search: Steps<Found>) => Promise<Found>;

/** Optional hook to start worker threads ahead of `begin(first)` (`arrangeFlow`). */
export type PrepareSearch = (nodes: number) => void;

let registered: Search | undefined;
let registeredPrepare: PrepareSearch | undefined;

/**
 * Has every search (`arrangeFlow`) done by `search`, as with the threads of a Node process
 * (`exporter/threads.ts`); with `undefined`, here (`searchHere`). It finds the same picture.
 */
export function registerSearch(search: Search | undefined, prepare?: PrepareSearch): void {
  registered = search;
  if (prepare !== undefined || search === undefined) registeredPrepare = prepare;
}

/** Registers a pre-spawn hook invoked before `begin(first)` when a non-local search is active. */
export function registerPrepareSearch(prepare: PrepareSearch | undefined): void {
  registeredPrepare = prepare;
}

/** Starts worker threads asynchronously ahead of `begin(first)` if a pool is registered. */
export function prepareSearch(nodes: number): void {
  registeredPrepare?.(nodes);
}

/** The search `registerSearch` was given, or this thread's. */
export const registeredSearch = (): Search => registered ?? searchHere;

/**
 * Does the search on this thread, each job when it is asked for. A drawing asked for is handed to
 * `drawInTurn` with the drawings named after it: where other threads can draw, they draw those
 * meanwhile. No other job is done ahead: what steps beside the search ask for (`Ask.beside`) is left,
 * and they go no further.
 */
export function searchHere<T>(doer: Doer, search: Steps<T>): T {
  let drawings: { keys: string[]; handed: RailsHandedOver } | undefined;
  const drawn = (): void => {
    drawings?.handed.done();
    drawings = undefined;
  };
  try {
    for (let turn = search.next(); ; ) {
      if (turn.done) return turn.value;
      const { need, likely } = turn.value;
      if (need.kind !== 'draw') {
        drawn();
        turn = search.next(doer.do(need));
        continue;
      }
      if (!drawings?.keys.includes(need.key)) {
        drawn();
        const batch = [need, ...likely.filter((job) => job.kind === 'draw')] as Array<
          Job & { kind: 'draw' }
        >;
        const layouts = batch.map(({ picture }) => picture.layout);
        drawings = { keys: batch.map(({ key }) => key), handed: doer.drawAll(layouts) };
      }
      const lines = drawings.handed.take(drawings.keys.indexOf(need.key));
      turn = search.next({ lines, count: { tried: 0, taken: 0 } });
    }
  } finally {
    drawn();
  }
}
