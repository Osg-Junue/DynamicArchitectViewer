/**
 * Other threads of a Node process: the search of a layout has them do the jobs it names as likely
 * while this thread does the one it asks for (`Threads.search`), a layout searched here draws the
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
import { descentSteps } from '../layout/flow/drawn';
import type { Done, Job, Steps } from '../layout/flow/jobs';
import { registerSearch } from '../layout/flow/searchHere';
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

/** The key of `workerData` that marks one of these threads. */
const MARK = 'davThreads';

/** A picture no thread has started. */
const FREE = 0;
/** A picture this thread draws, or one nobody asks for any more. Thread `n` marks one `n + 1`. */
const HERE = -1;

interface ThreadData {
  /** Where the pictures it is handed come, and where it answers. */
  port: MessagePort;
  /** Counted up each time a thread answers. */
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

/** The jobs a search named last as likely, for every thread to take those that no other has taken. */
interface Named {
  search: number;
  jobs: Job[];
  /** For each job, who does it: `FREE`, `HERE`, or the thread's index plus 1. */
  claims: Int32Array;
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
  }

  #start(): Member[] {
    if (this.#members) return this.#members;
    const members: Member[] = [];
    this.#members = members;
    for (let index = 0; index < this.size; index++) {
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
   * The search of a layout (`steps`), with the threads that are free doing the jobs it names as likely:
   * each takes the next of those named last that no other has taken (`claims`). This thread does the
   * job asked for, unless a thread has taken it; then it waits for that one, meanwhile doing the next
   * likely job no thread has taken. A job gives the same on any thread (`Doer`), and the search takes
   * what came of each in the order it asks for them: so the picture is the one this thread finds alone
   * (`searchHere`), as it is where no thread is free. A job whose thread fails, or is late
   * (`PATIENCE_MS`, and three times the longest job done here), is done here; a thread that was late
   * is handed nothing more in this search, nor waited for, nor taken into a search after it until it
   * answers again. A `goer` job is only done ahead: the
   * search goes the goer itself where its answer is not in (`Ask.instead`).
   *
   * Only threads that are up take part, each from when it is up: one that has just started takes
   * longer to come up, and runs slower until it is warm, than a search of a small diagram takes. So,
   * as for drawings, a diagram of `HAND_OVER_FROM` nodes or more starts them as its search begins;
   * a smaller one starts them once its search has gone on for `START_AFTER_MS`. Once they are up,
   * every search has them.
   */
  search(doer: Doer, steps: Steps<Found>): Found {
    const began = performance.now();
    if (doer.bare.nodes.length >= this.#from) this.#start();
    /** The threads that take part in this search. */
    const members: Member[] = [];
    /** The threads that were late in this search. */
    const late = new Set<Member>();
    const search = ++this.#searches;
    const given: Searching = { search, given: doer.given };
    /** Takes in the threads that are up and free by now; a search that goes on starts them first. */
    const join = (): void => {
      if (!this.#members && performance.now() - began >= START_AFTER_MS) this.#start();
      for (const m of this.#members ?? []) {
        if (!m.alive || m.task || members.includes(m)) continue;
        // What it said since: that it is up (answers to what is over are dropped).
        while (receiveMessageOnPort(m.port)) m.up = true;
        if (!m.up) continue;
        m.port.postMessage(given);
        members.push(m);
      }
    };
    join();
    const answers = new Map<string, Done | undefined>();
    /** The jobs whose answers came from a thread. */
    const elsewhere = new Set<string>();
    /** Where each job named was posted last: who takes it is noted there. */
    const posted = new Map<string, { claims: Int32Array; i: number }>();
    const read = (): void => {
      for (const m of members) {
        for (let got = receiveMessageOnPort(m.port); got; got = receiveMessageOnPort(m.port)) {
          const answer = got.message as Partial<JobDone & Up>;
          // whatever it answers, it is up (again)
          m.up = true;
          if (answer.search !== search || answer.key === undefined) continue;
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
    const taker = (key: string): Member | undefined => {
      const at = posted.get(key);
      const index = at ? (Atomics.load(at.claims, at.i) as number) - 1 : -1;
      return members.find((m) => m.index === index && !late.has(m));
    };
    let longest = 0;
    const here = (job: Job): Done => {
      const t = performance.now();
      const done = doer.do(job);
      longest = Math.max(longest, performance.now() - t);
      return done;
    };
    try {
      for (let turn = steps.next(); ; ) {
        if (turn.done) return turn.value;
        const { need, likely, instead } = turn.value;
        if (members.length < this.size) join();
        read();
        // One named before and not taken is named again with these: the threads take the last named.
        const named = new Set([need.key]);
        const jobs =
          members.length === 0
            ? []
            : likely.filter(({ key }) => {
                if (named.has(key) || answers.has(key)) return false;
                named.add(key);
                return mine(key);
              });
        if (jobs.length > 0) {
          const claims = new Int32Array(new SharedArrayBuffer(4 * jobs.length));
          const batch: Named = { search, jobs, claims };
          for (const m of members) if (!late.has(m)) m.port.postMessage(batch);
          jobs.forEach(({ key }, i) => {
            posted.set(key, { claims, i });
          });
        }
        // An answer the search takes in place of the need's, where it is in: the search tells whether
        // it serves (`raced` in `drawn.ts`).
        const ready = instead?.find((key) => answers.get(key)?.went);
        if (ready !== undefined) {
          const done = answers.get(ready) as Done;
          answers.delete(ready);
          this.doneElsewhere++;
          turn = steps.next(done);
          continue;
        }
        if (!answers.has(need.key) && !mine(need.key)) {
          let patience = 3 * longest + PATIENCE_MS;
          for (;;) {
            const seen = Atomics.load(this.#signal, 0);
            read();
            const taken = taker(need.key);
            if (answers.has(need.key) || !taken?.alive) break;
            const next = likely.find(
              ({ key, kind }) =>
                key !== need.key && kind !== 'goer' && !answers.has(key) && mine(key),
            );
            if (next) {
              answers.set(next.key, here(next));
              continue;
            }
            if (patience <= 0) {
              // Set aside: handed nothing more in this search, and in none after it until it answers.
              late.add(taken);
              taken.up = false;
              this.waitedOut++;
              break;
            }
            const t = performance.now();
            Atomics.wait(this.#signal, 0, seen, patience);
            patience -= performance.now() - t;
          }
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
  registerSearch((doer, steps) => threads.search(doer, steps));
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
   * that failed a job may be left halfway: the next job has a new one); and the jobs it named last.
   */
  let searching: { search: number; given: Given; doer?: Doer | undefined } | undefined;
  let named: Named | undefined;
  const take = (told: Pictures | Searching | Named): void => {
    if ('given' in told) {
      searching = { search: told.search, given: told.given };
      named = undefined;
    } else if ('jobs' in told) {
      if (told.search === searching?.search) named = told;
    } else drawAll(told);
  };
  /** Reads what came in meanwhile. */
  const readAll = (): void => {
    for (let got = receiveMessageOnPort(port); got; got = receiveMessageOnPort(port))
      take(got.message as Pictures | Searching | Named);
  };
  /**
   * Does a job of the search: `undefined` where it failed. A goer's descent is gone a job at a time:
   * it ends (`undefined`) where another search began meanwhile.
   */
  const serve = (job: Job, of: NonNullable<typeof searching>): Done | undefined => {
    try {
      of.doer ??= doerOf(of.given);
      if (job.kind !== 'goer') return of.doer.do(job);
      const steps = descentSteps(job.from);
      for (let turn = steps.next(); ; ) {
        if (turn.done) return { went: turn.value, count: { tried: 0, taken: 0 } };
        readAll();
        if (searching !== of) return undefined;
        turn = steps.next(of.doer.do(turn.value.need));
      }
    } catch {
      // done again where it is asked for, which reports what went wrong
      of.doer = undefined;
      return undefined;
    }
  };
  port.on('message', (told: Pictures | Searching | Named) => {
    take(told);
    // The next job no other thread has taken, of those named last, until there is none; what came
    // in meanwhile is read first.
    for (;;) {
      readAll();
      if (!searching || !named) return;
      const { search, jobs, claims } = named;
      let i = 0;
      while (i < jobs.length && Atomics.compareExchange(claims, i, FREE, index + 1) !== FREE) i++;
      const job = jobs[i];
      if (!job) {
        named = undefined;
        return;
      }
      answered({ search, key: job.key, done: serve(job, searching) } satisfies JobDone);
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
