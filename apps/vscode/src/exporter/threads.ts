/**
 * Other threads of a Node process: the search of a layout has them do the jobs it names
 * (`Threads.search`), a layout searched here draws the
 * pictures it compares on them (`RailsElsewhere`), and the `dav` command exports several diagrams on
 * them at once. Only the command line and the thread an export from VS Code runs on start them; the
 * preview and the player never load this module.
 *
 * Each thread runs the file that started them (`startThreads`), which finds out from
 * `serveThreads` that it is one of them. A picture's lines, and an export, are the same wherever
 * they are worked out: the layout and the router remember results only by everything
 * they are given. Where no thread can be started, or one fails, the work is done here, as before.
 */
import { availableParallelism } from 'node:os';
import { deserialize, serialize } from 'node:v8';
import {
  MessageChannel,
  type MessagePort,
  parentPort,
  receiveMessageOnPort,
  Worker,
  workerData,
} from 'node:worker_threads';
import '../scene/registerLayoutEvaluator';
import { type Doer, doerOf, type Given } from '../layout/flow/doer';
import type { Done, Job, Steps } from '../layout/flow/jobs';
import { registerPrepareSearch, registerSearch } from '../layout/flow/searchHere';
import type { Found } from '../layout/flow/settle';
import { bareLayout, type Layout } from '../layout/metrics';
import {
  getRailEvaluator,
  type RailMeasure,
  type RailsHandedOver,
  registerRailsElsewhere,
} from '../layout/routerHook';
import type { DavDocument } from '../model/types';

/** Threads besides this one, for an export from the editor: the machine is shared with what else runs. */
const MAX_THREADS = 4;

/**
 * Threads besides this one for the command line, which is run to do this work: as many as the
 * machine has cores to spare, up to this many. A search names a dozen shakes ahead and the pictures
 * that go on beside the one it works on; more threads than this find little left to take.
 */
const MAX_COMMAND_THREADS = 8;

/** How many threads the command line starts on this machine (`MAX_COMMAND_THREADS`). */
export const commandThreads = (): number =>
  Math.min(MAX_COMMAND_THREADS, availableParallelism() - 1);

/**
 * How long this thread waits for a picture another thread has started, at most: twice as long as
 * it took to draw the first picture itself, and this much more. A thread that has not answered by
 * then is late or lost, and the picture is drawn here.
 */
const PATIENCE_MS = 250;

/**
 * A diagram with fewer nodes draws its pictures here. A thread that has just started draws a
 * picture slower than this one, which has drawn the first, and while other threads run, this one
 * runs slower too: below this size that takes more than it gives.
 */
const HAND_OVER_FROM = 48;

/**
 * A search that has gone on for this long starts the threads, whatever the size of its diagram: by
 * then they come up in a small part of the time it has taken already.
 */
const START_AFTER_MS = 250;

/**
 * A thread that has held a job of a search for so many times as long as the longest such job took
 * (and at least `MIN_LATE_MS`) is late: the job is done here (`Threads.search`).
 */
const LATE_AFTER = 8;

/** Floor on worker job timeout so cold worker JIT on short jobs never falsely times out. */
const MIN_LATE_MS = 250;

/**
 * Where a thread is free, the searching thread leaves it the job it asks for: for one part in so many
 * of the time such a job takes it, before it does the job itself (`Threads.search`).
 */
const LEFT_FOR = 10;

/**
 * A free thread takes a job about this long after it was posted. Where the searching thread would
 * leave a job for no longer, no thread could take it in that time: it does the job itself, at once.
 */
const TAKEN_IN_MS = 0.05;

/** The key of `workerData` that marks one of these threads. */
const MARK = 'davThreads';

/** A picture no thread has started. */
const FREE = 0;
/** A picture this thread draws, or one nobody asks for any more. Thread `n` marks one `n + 1`. */
const HERE = -1;

interface ThreadData {
  /** Where the pictures it is handed come, and where it answers. */
  port: MessagePort;
  /** Counted up each time a thread answers, or takes a job of a search. */
  signal: SharedArrayBuffer;
  index: number;
}

/** The pictures of one layout, for every thread to start those that no other has started. */
interface Pictures {
  batch: number;
  doc: DavDocument;
  layouts: ReadonlyArray<Layout | undefined>;
  flow: ReadonlyArray<readonly [string, string]>;
  /** For each picture, who draws it: `FREE`, `HERE`, or the thread's index plus 1. */
  claims: Int32Array;
}

/** The lines of a picture, or `null` where that failed. */
interface Drawing {
  batch: number;
  i: number;
  measure: RailMeasure | null;
}

/** What a thread is made to do the jobs of a search with (`Threads.search`): a doer like this one's. */
interface Searching {
  search: number;
  given: Given;
}

/**
 * Jobs a search named, for every thread to take those that no other has taken. Each job is posted
 * once, with the others of its rank that were first named with it.
 */
interface Named {
  search: number;
  /** 0: the search's own jobs; 1: those of the steps that go on beside it (`Ask.beside`). */
  rank: number;
  /** The jobs, each written once (`serialize`), one after another, in memory the threads share. */
  bytes: Uint8Array;
  /** Where each job ends in `bytes`. */
  ends: number[];
  /** For each job, who does it: `FREE`, `HERE`, or the thread's index plus 1. */
  claims: Int32Array;
  /** For each job a thread has taken: when it took it (`clock`). */
  since: Float64Array;
}

/** Where a job that was posted stands: its place in its batch (`Named`), its rank, and its kind. */
interface Posted {
  claims: Int32Array;
  since: Float64Array;
  i: number;
  rank: number;
  kind: Job['kind'];
}

/** The time of day in ms, the same on every thread. */
const clock = (): number => performance.timeOrigin + performance.now();

/**
 * Jobs as a batch to post. Each is written once, and read by the one thread that takes it: posted as
 * they are, every thread they are posted to would be handed a copy of every job.
 */
function batchOf(search: number, rank: number, jobs: readonly Job[]): Named {
  const written = jobs.map((job) => serialize(job));
  const ends: number[] = [];
  let size = 0;
  for (const { length } of written) {
    size += length;
    ends.push(size);
  }
  const bytes = new Uint8Array(new SharedArrayBuffer(size));
  written.forEach((one, i) => {
    bytes.set(one, ends[i - 1] ?? 0);
  });
  const claims = new Int32Array(new SharedArrayBuffer(4 * jobs.length));
  const since = new Float64Array(new SharedArrayBuffer(8 * jobs.length));
  return { search, rank, bytes, ends, claims, since };
}

/** Whether a batch still holds a job no one has taken. */
function holdsFree({ claims }: Named): boolean {
  for (let i = 0; i < claims.length; i++) if (Atomics.load(claims, i) === FREE) return true;
  return false;
}

/** What a thread says once it serves (`serveThreads`): it is up. */
interface Up {
  up: true;
}

/** What came of a job a thread took: `undefined` where it failed, and it is done again here. */
interface JobDone {
  search: number;
  key: string;
  done: Done | undefined;
}

interface Task {
  name: string;
  payload: unknown;
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

interface Member {
  index: number;
  worker: Worker;
  /** This side of the channel the thread answers drawings on. */
  port: MessagePort;
  alive: boolean;
  /** It said it serves (`Up`): the jobs of a search are handed to it. */
  up: boolean;
  /** Set aside after timing out on a job; stays out of subsequent searches until it answers again. */
  timedOut: boolean;
  task: Task | undefined;
}

/** The threads of this process: started on first use, and never keeping it from exiting. */
export class Threads {
  readonly #entry: string | URL;
  /** How many threads there are to be. */
  readonly size: number;
  /** The fewest nodes of a diagram whose pictures are handed over. */
  readonly #from: number;
  #members: Member[] | undefined;
  readonly #signal = new Int32Array(new SharedArrayBuffer(4));
  #batch = 0;
  #searches = 0;
  readonly #queue: Task[] = [];
  /** Pictures drawn by another thread and taken: for tests. */
  drawnElsewhere = 0;
  /** Jobs of a search done by another thread and taken: for tests. */
  doneElsewhere = 0;
  /** Threads that took a job of a search and were waited for in vain, each set aside: for tests. */
  waitedOut = 0;

  constructor(entry: string | URL, size: number, from = HAND_OVER_FROM) {
    this.#entry = entry;
    this.size = size;
    this.#from = from;
    if (size > 0) registerPrepareSearch((nodes) => this.prepare(nodes));
  }

  /**
   * Number of worker threads used alongside the main thread during `search()`: main participates
   * directly in every wave, so `size - 1` workers + main = `size` concurrent threads (at least 1).
   */
  #searchSize(): number {
    return Math.max(1, this.size - 1);
  }

  /**
   * Starts worker threads asynchronously ahead of `begin(first)` when the diagram is large enough,
   * overlapping worker spawn + ESM parse with `begin(first)`.
   */
  prepare(nodes: number): void {
    if (nodes >= this.#from) this.#start(this.#searchSize());
  }

  /**
   * Terminates all started worker threads asynchronously so isolate teardown can overlap with
   * single-threaded `exportSvg` in single-diagram CLI runs.
   */
  close(): Promise<void> {
    const members = this.#members;
    this.#members = undefined;
    if (!members || members.length === 0) return Promise.resolve();
    const done: Array<Promise<number>> = [];
    for (const m of members) {
      m.alive = false;
      m.up = false;
      m.port.close();
      done.push(m.worker.terminate());
    }
    return Promise.all(done).then(() => undefined);
  }

  #start(limit = this.size): Member[] {
    const members = this.#members ?? [];
    this.#members = members;
    const target = Math.min(this.size, Math.max(0, limit));
    for (let index = members.length; index < target; index++) {
      const { port1, port2 } = new MessageChannel();
      const data: ThreadData = {
        port: port2,
        signal: this.#signal.buffer as SharedArrayBuffer,
        index,
      };
      let worker: Worker;
      try {
        worker = new Worker(this.#entry, { workerData: { [MARK]: data }, transferList: [port2] });
      } catch {
        port1.close();
        continue;
      }
      const member: Member = {
        index,
        worker,
        port: port1,
        alive: true,
        up: false,
        timedOut: false,
        task: undefined,
      };
      worker.on('message', (reply: { value?: unknown; error?: string }) =>
        this.#answered(member, reply),
      );
      worker.on('error', () => this.#lost(member));
      worker.on('exit', () => this.#lost(member));
      // After the listeners: one added later holds the process open again.
      worker.unref();
      members.push(member);
    }
    return members;
  }

  /**
   * Hands the pictures to every thread that is free; `undefined` where none is, or where the
   * diagram is small. The threads start them in turn, each one no other has started; this thread
   * takes the rest when it comes to them.
   */
  handOver(
    doc: DavDocument,
    layouts: ReadonlyArray<Layout | undefined>,
    flow: ReadonlyArray<readonly [string, string]>,
  ): RailsHandedOver | undefined {
    if (doc.nodes.length < this.#from || !layouts.some(Boolean)) return undefined;
    const free = this.#start().filter((m) => m.alive && !m.task);
    if (free.length === 0) return undefined;
    const batch = ++this.#batch;
    const claims = new Int32Array(new SharedArrayBuffer(4 * layouts.length));
    layouts.forEach((layout, i) => {
      if (!layout) claims[i] = HERE;
    });
    const pictures: Pictures = { batch, doc, layouts, flow, claims };
    for (const m of free) m.port.postMessage(pictures);
    const handedAt = performance.now();
    let patience: number | undefined;
    const drawn = new Map<number, Drawing>();
    const letGo = (i: number): void => {
      Atomics.compareExchange(claims, i, FREE, HERE);
    };
    return {
      take: (i) => {
        // not started by another thread: drawn here
        if (Atomics.compareExchange(claims, i, FREE, HERE) <= FREE) return undefined;
        patience ??= 2 * (performance.now() - handedAt) + PATIENCE_MS;
        const until = performance.now() + patience;
        for (;;) {
          const seen = Atomics.load(this.#signal, 0);
          this.#read(batch, drawn);
          const answer = drawn.get(i);
          if (answer) {
            if (!answer.measure) return undefined;
            this.drawnElsewhere++;
            return answer.measure;
          }
          const left = until - performance.now();
          if (left <= 0) return undefined;
          Atomics.wait(this.#signal, 0, seen, left);
        }
      },
      done: () => {
        for (let i = 0; i < layouts.length; i++) letGo(i);
      },
    };
  }

  /**
   * The search of a layout (`steps`), with the threads doing the jobs it names. A job is posted once,
   * when it is first named: one likely to follow, one that steps beside the search ask for
   * (`Ask.beside`), or the one asked for where it is left to a thread. One that is named no more
   * before a thread took it is taken back. Each thread takes the first job no other has taken
   * (`claims`): the search's own before those of the steps beside it, and of either those posted
   * first.
   *
   * This thread does the job asked for, unless a thread has it; then it waits for that one. It alone
   * reads what the threads answer and names what follows, so a long job here holds all of them up,
   * and it keeps out of one where it can. Where a thread that has answered in this search is free,
   * it leaves the job asked for to the threads, for a part of the time such a job takes here
   * (`LEFT_FOR`), before it does the job itself: but not a job so short that no thread could take it
   * in that time (`TAKEN_IN_MS`). And while it waits for a job, it does the next likely one only where
   * no thread is free. What came of the job the steps beside the search ask for is handed to the
   * search as soon as it is in, in place of the one it asked for (`Done.of`); such a job is never done
   * here ahead, as it may never be wanted.
   *
   * A job gives the same on any thread (`Doer`), and the search takes what came of each in the order
   * it asks for them: so the picture is the one this thread finds alone (`searchHere`), as it is where
   * no thread is free. A job whose thread fails is done here, and so is one whose thread is late
   * (`LATE_AFTER`). A thread that is late is not waited for, in this search or one after it, until it
   * answers again.
   *
   * Only threads that are up take part, each from when it is up: one that has just started takes
   * longer to come up, and runs slower until it is warm, than a search of a small diagram takes. So,
   * as for drawings, a diagram of `HAND_OVER_FROM` nodes or more starts them as its search begins;
   * a smaller one starts them once its search has gone on for `START_AFTER_MS`. Once they are up,
   * every search has them.
   */
  search(doer: Doer, steps: Steps<Found>): Found {
    const began = performance.now();
    const target = this.#searchSize();
    if (doer.bare.nodes.length >= this.#from) this.#start(target);
    /** The threads that take part in this search. */
    const members: Member[] = [];
    /** The threads that are late, each until it answers. */
    const late = new Set<Member>();
    /**
     * The threads that have answered a job of this search: each has made its doer and been through a
     * job. One that has not takes many times as long as this thread for its first job.
     */
    const warm = new Set<Member>();
    const search = ++this.#searches;
    const given: Searching = { search, given: doer.given };
    /** The batches posted that may still hold a job no one has taken: for a thread that joins later. */
    let open: Named[] = [];
    /** Takes in the threads that are started and free by now; a search that goes on starts them first. */
    const join = (): void => {
      if (!this.#members && performance.now() - began >= START_AFTER_MS) this.#start(target);
      for (const m of this.#members ?? []) {
        if (members.length >= target) break;
        if (!m.alive || m.task || members.includes(m)) continue;
        // Drain any stale messages from earlier searches; mark up if it already signaled.
        while (receiveMessageOnPort(m.port)) {
          m.up = true;
          m.timedOut = false;
        }
        // A thread that timed out in an earlier search stays out until it answers again.
        if (m.timedOut) continue;
        // Post `given` and open batches immediately even while a pre-spawned worker is finishing
        // boot: MessagePort queues them until the worker attaches, so it claims free jobs as soon
        // as it is ready without waiting for main to finish its current job.
        m.port.postMessage(given);
        open = open.filter(holdsFree);
        for (const batch of open) m.port.postMessage(batch);
        members.push(m);
      }
    };
    join();
    const answers = new Map<string, Done | undefined>();
    /** The jobs whose answers came from a thread. */
    const elsewhere = new Set<string>();
    /**
     * Where each job that was posted and is not answered stands: who takes it is noted there. One
     * taken back is here no more.
     */
    const posted = new Map<string, Posted>();
    /** Posts jobs of one rank to the threads of the search, in the order they are to be taken. */
    const post = (rank: number, jobs: readonly Job[]): void => {
      const batch = batchOf(search, rank, jobs);
      const { claims, since } = batch;
      for (const m of members) m.port.postMessage(batch);
      jobs.forEach(({ key, kind }, i) => {
        posted.set(key, { claims, since, i, rank, kind });
      });
      if (members.length < target) open = [...open.filter(holdsFree), batch];
    };
    /** The longest job done in this search: of any kind, and of each kind (main + workers). */
    let longest = 0;
    const longestOf = new Map<Job['kind'], number>();
    const noteDuration = (kind: Job['kind'], took: number): void => {
      if (!(took > 0)) return;
      if (took > longest) longest = took;
      const prev = longestOf.get(kind) ?? 0;
      if (took > prev) longestOf.set(kind, took);
    };
    const read = (): void => {
      for (const m of members) {
        for (let got = receiveMessageOnPort(m.port); got; got = receiveMessageOnPort(m.port)) {
          const answer = got.message as Partial<JobDone & Up>;
          // whatever it answers, it is up (again), and waited for again
          m.up = true;
          m.timedOut = false;
          late.delete(m);
          if (answer.search !== search || answer.key === undefined) continue;
          const at = posted.get(answer.key);
          if (at) {
            const startedAt = at.since[at.i] as number;
            if (startedAt > 0) noteDuration(at.kind, clock() - startedAt);
            posted.delete(answer.key);
          }
          warm.add(m);
          answers.set(answer.key, answer.done);
          elsewhere.add(answer.key);
        }
      }
    };
    /** Takes a job for this thread where no thread has taken it: false where one has. */
    const mine = (key: string): boolean => {
      const at = posted.get(key);
      return !at || Atomics.compareExchange(at.claims, at.i, FREE, HERE) === FREE;
    };
    /** The thread that has taken a job, unless it is late. */
    const taker = (key: string): Member | undefined => {
      const at = posted.get(key);
      const index = at ? Atomics.load(at.claims, at.i) - 1 : -1;
      return members.find((m) => m.index === index && !late.has(m));
    };
    /** Whether a job is posted and no one has taken it. */
    const isFree = (key: string): boolean => {
      const at = posted.get(key);
      return at !== undefined && Atomics.load(at.claims, at.i) === FREE;
    };
    /** Whether one of these threads (those of the search, if not given) has no job in hand. */
    const freeThread = (among: Iterable<Member> = members): boolean => {
      const busy = new Set<number>();
      for (const { claims, i } of posted.values()) {
        const by = Atomics.load(claims, i);
        if (by > 0) busy.add(by - 1);
      }
      for (const m of among) if (m.alive && m.up && !late.has(m) && !busy.has(m.index)) return true;
      return false;
    };
    const here = (job: Job): Done => {
      const t = performance.now();
      const done = doer.do(job);
      noteDuration(job.kind, performance.now() - t);
      return done;
    };
    /** How long such a job takes: at least the longest of its kind or of any job so far. */
    const such = (job: Job): number => Math.max(longestOf.get(job.kind) ?? 0, longest);
    try {
      for (let turn = steps.next(); ; ) {
        if (turn.done) return turn.value;
        if (members.length < target) join();
        read();
        // What the steps beside the search asked for is handed in place of the need's, as long as
        // it is in (`beside` in `drawn.ts`): the search asks for its own again each time, and what
        // is named changes only where those steps come to what they ask for next. One that failed
        // elsewhere is done here.
        for (let { beside } = turn.value; beside && answers.has(beside.need.key); ) {
          const { key } = beside.need;
          const done = answers.get(key);
          if (done && elsewhere.has(key)) this.doneElsewhere++;
          answers.delete(key);
          turn = steps.next({ ...(done ?? here(beside.need)), of: key });
          if (turn.done) return turn.value;
          ({ beside } = turn.value);
        }
        const { need, likely, beside } = turn.value;
        // The jobs named now, each once, in the order they are to be taken, with its rank: the
        // search's own 0, those of the steps beside it 1.
        const named = new Map<string, { job: Job; rank: number }>();
        for (const job of [need, ...likely])
          if (!named.has(job.key)) named.set(job.key, { job, rank: 0 });
        if (beside)
          for (const job of [beside.need, ...beside.likely])
            if (!named.has(job.key)) named.set(job.key, { job, rank: 1 });
        // A job posted before that is named no more, or under another rank now, is taken back where
        // no thread has taken it: none starts it, and it is posted anew where it is named again.
        for (const [key, { claims, i, rank }] of posted) {
          if (named.get(key)?.rank === rank) continue;
          // Taken back, or this thread's already; one a thread has is answered yet.
          if (Atomics.compareExchange(claims, i, FREE, HERE) <= FREE) posted.delete(key);
        }
        if (members.length > 0) {
          // When no `beside` steps are running, main participates directly in every wave: it posts
          // `likely` to the `size - 1` workers and runs `need` itself (zero IPC, warm JIT, exact
          // timing calibration for the wave). When `beside` is present, main leaves `need` to a
          // free warm thread so it stays free to deliver `beside` answers as they arrive.
          const left =
            beside !== undefined && such(need) / LEFT_FOR > TAKEN_IN_MS && freeThread(warm);
          const fresh: [Job[], Job[]] = [[], []];
          for (const [key, { job, rank }] of named) {
            if (answers.has(key) || posted.has(key) || (key === need.key && !left)) continue;
            (fresh[rank] as Job[]).push(job);
          }
          for (const [rank, jobs] of fresh.entries()) if (jobs.length > 0) post(rank, jobs);
        }
        if (
          beside !== undefined &&
          !answers.has(need.key) &&
          isFree(need.key) &&
          freeThread(warm)
        ) {
          const until = performance.now() + such(need) / LEFT_FOR;
          for (
            let wait = until - performance.now();
            wait > TAKEN_IN_MS;
            wait = until - performance.now()
          ) {
            const seen = Atomics.load(this.#signal, 0);
            if (!isFree(need.key)) break;
            Atomics.wait(this.#signal, 0, seen, wait);
          }
        }
        if (!answers.has(need.key) && !mine(need.key)) {
          // A thread has it. When it took it is noted in the batch; until that is read, no earlier
          // than this thread began to wait.
          const at = posted.get(need.key) as Posted;
          const waiting = clock();
          let handed = false;
          for (;;) {
            const seen = Atomics.load(this.#signal, 0);
            read();
            const taken = taker(need.key);
            if (answers.has(need.key) || !taken?.alive) break;
            // What the steps beside the search asked for came in meanwhile: it is handed on first.
            handed = beside !== undefined && answers.has(beside.need.key);
            if (handed) break;
            // Where no thread is free, this one does the next job of the search's own that none has
            // taken. What the steps beside it ask for is left to the threads.
            const next = freeThread()
              ? undefined
              : likely.find(({ key }) => key !== need.key && !answers.has(key) && mine(key));
            if (next) {
              answers.set(next.key, here(next));
              continue;
            }
            const limit = Math.max(MIN_LATE_MS, LATE_AFTER * such(need));
            const wait = limit - (clock() - (at.since[at.i] || waiting));
            if (wait <= 0) {
              // Late: set aside, in this search and in those after it, until it answers.
              late.add(taken);
              taken.up = false;
              taken.timedOut = true;
              this.waitedOut++;
              break;
            }
            Atomics.wait(this.#signal, 0, seen, wait);
          }
          if (handed) continue;
        }
        let done = answers.get(need.key);
        if (done && elsewhere.has(need.key)) this.doneElsewhere++;
        done ??= here(need);
        answers.delete(need.key);
        turn = steps.next(done);
      }
    } finally {
      // Nothing more is asked for: no thread starts what it has not started.
      for (const { claims, i } of posted.values()) Atomics.compareExchange(claims, i, FREE, HERE);
    }
  }

  /**
   * Reads what the threads have answered of `batch` into `into`, and which say they are up; drops
   * answers of others.
   */
  #read(batch: number, into: Map<number, Drawing>): void {
    for (const m of this.#members ?? []) {
      for (let got = receiveMessageOnPort(m.port); got; got = receiveMessageOnPort(m.port)) {
        const answer = got.message as Drawing & Partial<Up>;
        // whatever it answers, it is up (again)
        m.up = true;
        if (answer.batch === batch) into.set(answer.i, answer);
      }
    }
  }

  /**
   * Runs `name` of the tasks `serveThreads` was given on a free thread, with `payload`. Fails
   * where the thread fails or no thread can run it: the caller then does it itself.
   */
  run(name: string, payload: unknown): Promise<unknown> {
    return new Promise((resolve, reject) => {
      this.#queue.push({ name, payload, resolve, reject });
      this.#next();
    });
  }

  #next(): void {
    const members = this.#start().filter((m) => m.alive);
    if (members.length === 0) {
      for (const task of this.#queue.splice(0)) task.reject(new Error('No thread to run on'));
      return;
    }
    for (const m of members) {
      if (m.task) continue;
      const task = this.#queue.shift();
      if (!task) return;
      m.task = task;
      // A thread at work keeps the process waiting for its answer.
      m.worker.ref();
      m.worker.postMessage({ name: task.name, payload: task.payload });
    }
  }

  #answered(m: Member, reply: { value?: unknown; error?: string }): void {
    const task = m.task;
    m.task = undefined;
    m.worker.unref();
    if (reply.error !== undefined) task?.reject(new Error(reply.error));
    else task?.resolve(reply.value);
    this.#next();
  }

  #lost(m: Member): void {
    if (!m.alive) return;
    m.alive = false;
    m.task?.reject(new Error('The thread stopped'));
    m.task = undefined;
    this.#next();
  }
}

let started: Threads | undefined;

/**
 * Lets this process draw on other threads, which run `entry`: once, the first time it is called,
 * if the machine has more than one core. The threads themselves start when they are first used.
 */
export function startThreads(
  entry: string | URL,
  size = Math.min(MAX_THREADS, availableParallelism() - 1),
): Threads | undefined {
  if (started) return started;
  if (size < 1) return undefined;
  const threads = new Threads(entry, size);
  started = threads;
  registerRailsElsewhere((doc, layouts, flow) => threads.handOver(doc, layouts, flow));
  registerSearch(
    (doer, steps) => threads.search(doer, steps),
    (nodes) => threads.prepare(nodes),
  );
  return threads;
}

/** The threads `startThreads` started, if any. */
export function startedThreads(): Threads | undefined {
  return started;
}

/**
 * In one of the threads `startThreads` starts: draws the pictures it is handed, does the jobs of the
 * searches it is handed, and runs the tasks it is asked for by name, until the process ends. Gives
 * `false` anywhere else.
 */
export function serveThreads(
  tasks: Readonly<Record<string, (payload: never) => unknown>> = {},
): boolean {
  const data = (workerData as Record<string, ThreadData> | null)?.[MARK];
  const parent = parentPort;
  if (!data || !parent) return false;
  const { port, index } = data;
  const signal = new Int32Array(data.signal);
  const draw = getRailEvaluator();
  const answered = (answer: Drawing | JobDone | Up): void => {
    port.postMessage(answer);
    Atomics.add(signal, 0, 1);
    Atomics.notify(signal, 0);
  };
  const drawAll = ({ batch, doc, layouts, flow, claims }: Pictures): void => {
    for (let i = 0; i < layouts.length; i++) {
      if (Atomics.compareExchange(claims, i, FREE, index + 1) !== FREE) continue;
      let answer: Drawing = { batch, i, measure: null };
      try {
        // A structured clone gives the records of a layout a prototype again.
        const measure = (draw as NonNullable<typeof draw>)(
          doc,
          bareLayout(layouts[i] as Layout),
          flow,
        );
        answer = { batch, i, measure };
      } catch {
        // drawn again where it is asked for, which reports what went wrong
      }
      answered(answer);
    }
  };
  /**
   * The search whose jobs this thread does, what its doer is made from, and the doer, once made (one
   * that failed a job may be left halfway: the next job has a new one).
   */
  let searching: { search: number; given: Given; doer?: Doer | undefined } | undefined;
  /**
   * The batches of its jobs that may still hold one no thread has taken, each from where it may: the
   * search's own before those of the steps beside it, and of either those posted first.
   */
  let queue: Array<{ batch: Named; from: number }> = [];
  const take = (told: Pictures | Searching | Named): void => {
    if ('given' in told) {
      searching = { search: told.search, given: told.given };
      queue = [];
    } else if ('bytes' in told) {
      if (told.search !== searching?.search) return;
      let at = queue.length;
      while (at > 0 && (queue[at - 1] as { batch: Named }).batch.rank > told.rank) at--;
      queue.splice(at, 0, { batch: told, from: 0 });
    } else drawAll(told);
  };
  /** Takes the first job no thread has taken, of the first batch that holds one. */
  const claim = (): Job | undefined => {
    for (let first = queue[0]; first; first = queue[0]) {
      const { bytes, ends, claims, since } = first.batch;
      for (let i = first.from; i < ends.length; i++) {
        if (Atomics.compareExchange(claims, i, FREE, index + 1) !== FREE) continue;
        first.from = i + 1;
        since[i] = clock();
        // The searching thread may be waiting for a thread to take it.
        Atomics.add(signal, 0, 1);
        Atomics.notify(signal, 0);
        return deserialize(bytes.slice(ends[i - 1] ?? 0, ends[i])) as Job;
      }
      // every job of it is taken
      queue.shift();
    }
    return undefined;
  };
  /** Reads what came in meanwhile. */
  const readAll = (): void => {
    for (let got = receiveMessageOnPort(port); got; got = receiveMessageOnPort(port))
      take(got.message as Pictures | Searching | Named);
  };
  /** Does a job of the search: `undefined` where it failed. */
  const serve = (job: Job, of: NonNullable<typeof searching>): Done | undefined => {
    try {
      of.doer ??= doerOf(of.given);
      return of.doer.do(job);
    } catch {
      // done again where it is asked for, which reports what went wrong
      of.doer = undefined;
      return undefined;
    }
  };
  port.on('message', (told: Pictures | Searching | Named) => {
    take(told);
    // The next job no other thread has taken, until there is none; what came in meanwhile is read
    // first.
    for (;;) {
      readAll();
      const of = searching;
      if (!of) return;
      const job = claim();
      if (!job) return;
      answered({ search: of.search, key: job.key, done: serve(job, of) } satisfies JobDone);
    }
  });
  answered({ up: true });
  parent.on('message', async ({ name, payload }: { name: string; payload: never }) => {
    try {
      const run = Object.hasOwn(tasks, name) ? tasks[name] : undefined;
      if (!run) throw new Error(`No task "${name}"`);
      parent.postMessage({ value: await run(payload) });
    } catch (error) {
      parent.postMessage({ error: error instanceof Error ? error.message : String(error) });
    }
  });
  return true;
}
