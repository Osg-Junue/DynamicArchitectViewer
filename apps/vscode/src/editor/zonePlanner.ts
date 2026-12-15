import {
  adoptLayout,
  bareLayout,
  type Layout,
  type LayoutJob,
  pendingLayout,
  planLayout,
} from '../layout';
import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import { type RoutedAhead, seedRoutedAhead } from '../scene/rails';
import type { ZoneSearchRequest, ZoneSearchResult } from './zoneSearch.worker';

/** The part of a `Worker` the planner uses, so that a test can stand in for it. */
export interface SearchWorker {
  postMessage(request: ZoneSearchRequest): void;
  onmessage: ((event: { data: ZoneSearchResult }) => void) | null;
  onerror: ((event: unknown) => void) | null;
  terminate(): void;
}

/** From this many lines on, a layout that is not urgent waits for typing to settle. */
export const SETTLE_FROM_LINKS = 50;
/** How many completed layouts each planner keeps so switching back skips worker and routing. */
export const LAYOUT_CACHE_LIMIT = 8;

/** Counts synthesized overview links, matching `pendingLayout`'s `links` threshold metric. */
export function countLinks(doc: Pick<DavDocument, 'steps'>): number {
  return synthesizedConnections(doc).length;
}
/** How long the text has to stay as it is before a large non-urgent search starts, while a diagram is shown. */
export const SETTLE_MS = 200;
/**
 * How long, from its start, a search nobody waits for any more may keep the next one waiting.
 * A new worker starts cold and takes about a quarter longer (on 65 nodes about 1.1 s against
 * 0.8 to 0.9 s), so a short search is let finish and its worker takes the next one warm; a search
 * that has run this long is likely to run on for longer than a cold start costs, and is ended.
 */
export const END_UNWAITED_AFTER_MS = 400;

interface Job {
  search: LayoutJob;
  /** `null` once nobody waits for the answer any more. */
  ready: (() => void) | null;
}

interface CachedPlan {
  layout: Layout;
  rails?: RoutedAhead | undefined;
}

/**
 * Keeps working the layout out off the main thread, in a single background worker.
 *
 * `whenPlanned` calls back once `computeLayout` answers for the diagram at once: straight away
 * for a small diagram or one whose layout is known, and otherwise after the worker has worked
 * it out. Only the latest diagram matters: an earlier one that is still waiting is dropped,
 * and never called back. Without a worker the search runs here, as it did before.
 *
 * A search cannot be interrupted, only ended with its worker. The next search waits for one that
 * nobody waits for any more as long as a short search takes (`END_UNWAITED_AFTER_MS`), so that
 * typing keeps a warm worker; after that, or at once when nothing is on screen until the next one
 * is drawn, that worker is ended and the next starts on a new one: behind a dense diagram,
 * another document was drawn seconds late.
 *
 * For large diagrams (`links >= 50`), non-urgent edits wait `SETTLE_MS` so typing does not
 * queue unnecessary searches, while urgent initial opens start immediately.
 */
export class ZonePlanner {
  readonly #createWorker: () => SearchWorker;
  /** `null` once a worker could not be made or failed: the search then stays on this thread. */
  #worker: SearchWorker | null | undefined;
  /** What the worker is currently searching. It cannot be interrupted, only ended with its worker. */
  #running: Job | null = null;
  /** When `#running` was handed to the worker, by `performance.now()`. */
  #startedAt = 0;
  /** The search that waits for the worker to finish `#running`, which nobody waits for. */
  #next: Job | null = null;
  /** Ends the worker of `#running` when it has run `END_UNWAITED_AFTER_MS`. */
  #ending: ReturnType<typeof setTimeout> | null = null;
  /** A large non-urgent search waiting for the text to settle. */
  #settling: { job: Job; timer: ReturnType<typeof setTimeout> } | null = null;
  /** Bounded LRU of completed worker plans (oldest first), so switching back reuses layout and rails. */
  readonly #cache = new Map<string, CachedPlan>();

  constructor(createWorker: () => SearchWorker) {
    this.#createWorker = createWorker;
  }

  /** `urgent` when nothing is on screen until this diagram is: its search then starts at once. */
  whenPlanned(doc: DavDocument, ready: () => void, urgent = false): void {
    const search = pendingLayout(doc);
    if (!search) {
      this.#drop(null);
      ready();
      return;
    }
    const cached = this.#recall(search.key);
    if (cached) {
      this.#drop(null);
      adoptLayout(search.key, cached.layout);
      seedRoutedAhead(cached.rails);
      ready();
      return;
    }
    // An edit of nothing the layout depends on: the search under way answers this one too.
    const same = this.#underWay(search.key);
    this.#drop(same);
    if (same) {
      same.ready = ready;
      if (urgent && this.#settling?.job === same) {
        clearTimeout(this.#settling.timer);
        this.#settling = null;
        this.#enqueue(same, true);
      }
      return;
    }
    const job: Job = { search, ready };
    if (!urgent && search.links >= SETTLE_FROM_LINKS && this.#worker !== null) {
      const timer = setTimeout(() => {
        this.#settling = null;
        this.#enqueue(job, false);
      }, SETTLE_MS);
      this.#settling = { job, timer };
      return;
    }
    this.#enqueue(job, urgent);
  }

  /** Drops what has not been answered yet; `ready` is not called for it. */
  cancel(): void {
    this.#drop(null);
  }

  /** Ends the worker for good. A diagram that is planned after this is searched here. */
  dispose(): void {
    this.cancel();
    this.#cache.clear();
    if (this.#worker) this.#end(this.#worker);
    this.#worker = null;
    // What the worker was at went with it: nothing may wait for that answer again.
    this.#running = null;
  }

  #recall(key: string): CachedPlan | undefined {
    const cached = this.#cache.get(key);
    if (!cached) return undefined;
    this.#cache.delete(key);
    this.#cache.set(key, cached);
    return cached;
  }

  #remember(key: string, layout: Layout, rails: RoutedAhead | undefined): void {
    this.#cache.delete(key);
    this.#cache.set(key, { layout, ...(rails ? { rails } : {}) });
    while (this.#cache.size > LAYOUT_CACHE_LIMIT) {
      const oldest = this.#cache.keys().next().value;
      if (oldest === undefined) break;
      this.#cache.delete(oldest);
    }
  }

  #underWay(key: string): Job | null {
    for (const job of [this.#running, this.#next, this.#settling?.job]) {
      if (job?.search.key === key) return job;
    }
    return null;
  }

  /** Gives up everything not answered yet, but for the search `keep` if it is among it. */
  #drop(keep: Job | null): void {
    if (this.#next !== keep) this.#next = null;
    if (this.#running && this.#running !== keep) this.#running.ready = null;
    if (this.#settling && this.#settling.job !== keep) {
      clearTimeout(this.#settling.timer);
      this.#settling = null;
    }
    if (!this.#next) this.#stopEnding();
  }

  #enqueue(job: Job, urgent: boolean): void {
    const worker = this.#workerOrNull();
    if (!worker) {
      this.#searchHere(job);
      return;
    }
    if (!this.#running) {
      this.#start(worker, job);
      return;
    }
    // A search still under way is one nobody waits for: `#drop` gave it up before any other
    // search gets here. With nothing on screen until this one is drawn, its worker is ended at
    // once; otherwise this one waits for it until it has run `END_UNWAITED_AFTER_MS`.
    this.#next = job;
    this.#stopEnding();
    const left = urgent ? 0 : END_UNWAITED_AFTER_MS - (performance.now() - this.#startedAt);
    if (left <= 0) this.#replaceWorker();
    else this.#ending = setTimeout(() => this.#replaceWorker(), left);
  }

  #stopEnding(): void {
    if (this.#ending) clearTimeout(this.#ending);
    this.#ending = null;
  }

  /** Ends the worker of a search nobody waits for, and starts the next one on a new worker. */
  #replaceWorker(): void {
    this.#ending = null;
    const next = this.#next;
    if (!next || !this.#running || this.#running.ready) return;
    if (this.#worker) this.#end(this.#worker);
    this.#worker = undefined;
    this.#running = null;
    this.#next = null;
    const worker = this.#workerOrNull();
    if (worker) this.#start(worker, next);
    else this.#searchHere(next);
  }

  #make(): SearchWorker {
    const worker = this.#createWorker();
    worker.onmessage = (event) => this.#finish(event.data);
    // For instance under a content security policy that does not allow workers.
    worker.onerror = () => this.#giveUpOnWorkers();
    return worker;
  }

  #end(worker: SearchWorker): void {
    worker.onmessage = null;
    worker.onerror = null;
    worker.terminate();
  }

  #workerOrNull(): SearchWorker | null {
    if (this.#worker === undefined) {
      try {
        this.#worker = this.#make();
      } catch {
        this.#worker = null;
      }
    }
    return this.#worker;
  }

  #start(worker: SearchWorker, job: Job): void {
    this.#running = job;
    this.#startedAt = performance.now();
    worker.postMessage(job.search);
  }

  #finish(result: ZoneSearchResult): void {
    const job = this.#running;
    const next = this.#next;
    this.#running = null;
    this.#next = null;
    this.#stopEnding();
    if (next && this.#worker) this.#start(this.#worker, next);
    // The layout remembers one plan: one that nobody waits for would push out the one in use.
    if (!job?.ready || job.search.key !== result.key) return;
    if (result.layout) this.#remember(result.key, bareLayout(result.layout), result.rails);
    adoptLayout(result.key, result.layout);
    seedRoutedAhead(result.rails);
    job.ready();
  }

  #giveUpOnWorkers(): void {
    if (this.#worker) this.#end(this.#worker);
    this.#worker = null;
    this.#stopEnding();
    // A search that waits for the text to settle finds no worker when its time comes.
    const job = [this.#next, this.#running].find((j) => j?.ready);
    this.#running = null;
    this.#next = null;
    if (job) this.#searchHere(job);
  }

  #searchHere(job: Job): void {
    // Discard any pending worker seed and any cached routing populated from one before running
    // `planLayout` on this thread: seeded rails lack grid corners (`routesOnGrid`), so a later
    // `polish` quick-routing pass could otherwise hit `lastFound` with no kept routes and diverge
    // from a fresh layout search.
    seedRoutedAhead(undefined);
    adoptLayout(job.search.key, planLayout(job.search.doc));
    job.ready?.();
  }
}
