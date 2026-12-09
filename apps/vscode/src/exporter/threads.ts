/**
 * Other threads of a Node process, to draw on: while the layout draws the first of the pictures
 * it compares, the others are drawn on them (`RailsElsewhere`), and the `dav` command exports
 * several diagrams on them at once, and glances at the swaps polishing weighs on them as well
 * (`GlancesElsewhere`, `glanceOnThreads`). Only the command line and the thread an export from
 * VS Code runs on start them; the preview and the player never load this module.
 *
 * Each thread runs the file that started them (`startThreads`), which finds out from
 * `serveThreads` that it is one of them. A picture's lines, a glance, and an export, are the same
 * wherever they are worked out: the layout and the router remember results only by everything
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
import { bareLayout, type Layout } from '../layout/metrics';
import {
  type GlancesHandedOver,
  getQuickRailEvaluator,
  getRailEvaluator,
  type RailMeasure,
  type RailsHandedOver,
  registerGlancesElsewhere,
  registerRailsElsewhere,
} from '../layout/routerHook';
import type { DavDocument } from '../model/types';
import { keepRouting, lastRouting, type Routing } from '../scene/rails';

/** Threads besides this one: more gain little, and the machine is shared with what else runs. */
const MAX_THREADS = 4;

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
 * A round of polishing that glances at fewer swaps glances at them here. Another thread glances at
 * its first swap about four times slower than this one, and while other threads run, this one
 * runs slower too: a round of fewer is over before they answer one.
 */
const GLANCES_FROM = 8;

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

/** The swaps of a round of polishing, for every thread to glance at those no other has started. */
interface Swaps {
  batch: number;
  doc: DavDocument;
  /** The routing of the picture drawn last in full, which every swap is glanced at against. */
  routing: Routing;
  swaps: ReadonlyArray<{ layout: Layout; moved: readonly string[] }>;
  flow: ReadonlyArray<readonly [string, string]>;
  /** For each swap, who glances at it: `FREE`, `HERE`, or the thread's index plus 1. */
  claims: Int32Array;
}

/** The lines of a picture and their routing, or of a glance, or `null` where that failed. */
interface Drawing {
  batch: number;
  i: number;
  measure: Omit<RailMeasure, 'pin'> | null;
  routing?: Routing | undefined;
}

interface Task {
  name: string;
  payload: unknown;
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

interface Member {
  worker: Worker;
  /** This side of the channel the thread answers drawings on. */
  port: MessagePort;
  alive: boolean;
  task: Task | undefined;
}

/** The threads of this process: started on first use, and never keeping it from exiting. */
export class Threads {
  readonly #entry: string | URL;
  /** How many threads there are to be. */
  readonly size: number;
  /** The fewest nodes of a diagram whose pictures and swaps are handed over. */
  readonly #from: number;
  /** The fewest swaps of a round of polishing that are handed over. */
  readonly #swapsFrom: number;
  #members: Member[] | undefined;
  readonly #signal = new Int32Array(new SharedArrayBuffer(4));
  #batch = 0;
  readonly #queue: Task[] = [];
  /** Pictures drawn by another thread and taken: for tests. */
  drawnElsewhere = 0;
  /** Swaps glanced at by another thread and taken: for tests. */
  glancedElsewhere = 0;

  constructor(entry: string | URL, size: number, from = HAND_OVER_FROM, swapsFrom = GLANCES_FROM) {
    this.#entry = entry;
    this.size = size;
    this.#from = from;
    this.#swapsFrom = swapsFrom;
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
      const member: Member = { worker, port: port1, alive: true, task: undefined };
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
   * takes the rest when it comes to them. A picture drawn elsewhere comes back with its routing,
   * which the router here keeps if it is pinned.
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
            const { measure, routing } = answer;
            if (!measure) return undefined;
            this.drawnElsewhere++;
            return routing ? { ...measure, pin: () => keepRouting(routing) } : measure;
          }
          const left = until - performance.now();
          if (left <= 0) return undefined;
          Atomics.wait(this.#signal, 0, seen, left);
        }
      },
      skip: letGo,
      done: () => {
        for (let i = 0; i < layouts.length; i++) letGo(i);
      },
    };
  }

  /**
   * Hands the swaps of a round of polishing to every thread already started that is free, with the
   * routing of the picture drawn last in full; `undefined` where none is, or where the diagram or
   * the round is small. The threads glance at them in turn, each one no other has started. This
   * thread takes them in turn, and never waits for one: while another thread glances at the swap
   * it comes to, it glances at the next that no thread has started, or else at the last that
   * another thread has started and not answered, and at the swap itself when no other is left. So
   * it glances at no more swaps than it would alone, and at none twice.
   */
  handOverSwaps(
    doc: DavDocument,
    swaps: ReadonlyArray<{ layout: Layout; moved: readonly string[] }>,
    flow: ReadonlyArray<readonly [string, string]>,
  ): GlancesHandedOver | undefined {
    const glance = getQuickRailEvaluator();
    if (!glance || doc.nodes.length < this.#from || swaps.length < Math.max(2, this.#swapsFrom)) {
      return undefined;
    }
    const routing = lastRouting();
    if (!routing) return undefined;
    // No thread is started for glances: one that has just started takes longer to glance at its
    // first swap than this one takes for a round.
    const free = (this.#members ?? []).filter((m) => m.alive && !m.task);
    if (free.length === 0) return undefined;
    const batch = ++this.#batch;
    const claims = new Int32Array(new SharedArrayBuffer(4 * swaps.length));
    const handed: Swaps = { batch, doc, routing, swaps, flow, claims };
    for (const m of free) m.port.postMessage(handed);
    const glanced = new Map<number, Drawing>();
    /** Glanced at here before their turn: the measure, or what went wrong, given in their turn. */
    const here = new Map<number, () => RailMeasure>();
    const glanceHere = (i: number): RailMeasure => {
      const { layout, moved } = swaps[i] as (typeof swaps)[number];
      return glance(doc, layout, moved, flow);
    };
    /** The first swap after those this thread has seen started. */
    let ahead = 0;
    /** A swap after `i` to glance at here meanwhile, or `undefined` where none is left. */
    const meanwhile = (i: number): number | undefined => {
      for (ahead = Math.max(ahead, i + 1); ahead < swaps.length; ahead++) {
        if (Atomics.compareExchange(claims, ahead, FREE, HERE) === FREE) return ahead;
      }
      // the swap another thread has started last is the one it answers last
      for (let j = swaps.length - 1; j > i; j--) {
        if (Atomics.load(claims, j) > FREE && !glanced.has(j) && !here.has(j)) return j;
      }
      return undefined;
    };
    return {
      take: (i) => {
        for (;;) {
          const early = here.get(i);
          if (early) return early();
          // not started by another thread: glanced at here
          if (Atomics.compareExchange(claims, i, FREE, HERE) === FREE) return glanceHere(i);
          this.#read(batch, glanced);
          const answer = glanced.get(i);
          if (answer?.measure) {
            this.glancedElsewhere++;
            return answer.measure as RailMeasure;
          }
          const j = answer ? undefined : meanwhile(i);
          // where it failed there, glanced at again here, which reports what went wrong
          if (j === undefined) return glanceHere(i);
          try {
            const measure = glanceHere(j);
            here.set(j, () => measure);
          } catch (error) {
            here.set(j, () => {
              throw error;
            });
          }
        }
      },
      done: () => {
        for (let i = 0; i < swaps.length; i++) Atomics.compareExchange(claims, i, FREE, HERE);
      },
    };
  }

  /** Reads what the threads have answered of `batch` into `into`; drops answers of others. */
  #read(batch: number, into: Map<number, Drawing>): void {
    for (const m of this.#members ?? []) {
      for (let got = receiveMessageOnPort(m.port); got; got = receiveMessageOnPort(m.port)) {
        const answer = got.message as Drawing;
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
  return threads;
}

/** The threads `startThreads` started, if any. */
export function startedThreads(): Threads | undefined {
  return started;
}

/**
 * Lets the layout glance at the swaps polishing weighs on `threads` as well: the command line and
 * the thread an export from VS Code runs on ask for it.
 */
export function glanceOnThreads(threads: Threads): void {
  registerGlancesElsewhere((doc, swaps, flow) => threads.handOverSwaps(doc, swaps, flow));
}

/**
 * In one of the threads `startThreads` starts: draws the pictures it is handed, glances at the
 * swaps it is handed, and runs the tasks it is asked for by name, until the process ends. Gives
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
  const glance = getQuickRailEvaluator();
  const answered = (answer: Drawing): void => {
    port.postMessage(answer);
    Atomics.add(signal, 0, 1);
    Atomics.notify(signal, 0);
  };
  port.on('message', (handed: Pictures | Swaps) => {
    if ('swaps' in handed) {
      const { batch, doc, routing, swaps, flow, claims } = handed;
      let kept = false;
      for (let i = 0; i < swaps.length; i++) {
        if (Atomics.compareExchange(claims, i, FREE, index + 1) !== FREE) continue;
        let answer: Drawing = { batch, i, measure: null };
        try {
          // glanced at against the picture the thread that asks drew last, as there
          if (!kept) keepRouting(routing);
          kept = true;
          const { layout, moved } = swaps[i] as (typeof swaps)[number];
          answer = {
            batch,
            i,
            measure: (glance as NonNullable<typeof glance>)(doc, bareLayout(layout), moved, flow),
          };
        } catch {
          // glanced at again where it is asked for, which reports what went wrong
        }
        answered(answer);
      }
      return;
    }
    const { batch, doc, layouts, flow, claims } = handed;
    for (let i = 0; i < layouts.length; i++) {
      if (Atomics.compareExchange(claims, i, FREE, index + 1) !== FREE) continue;
      let answer: Drawing = { batch, i, measure: null };
      try {
        // A structured clone gives the records of a layout a prototype again.
        const { pin: _pin, ...lines } = (draw as NonNullable<typeof draw>)(
          doc,
          bareLayout(layouts[i] as Layout),
          flow,
        );
        answer = { batch, i, measure: lines, routing: lastRouting() };
      } catch {
        // drawn again where it is asked for, which reports what went wrong
      }
      answered(answer);
    }
  });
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
