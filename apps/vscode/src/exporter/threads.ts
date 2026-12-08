/**
 * Other threads of a Node process, to draw on: while the layout draws the first of the pictures
 * it compares, the others are drawn on them (`RailsElsewhere`), and the `dav` command exports
 * several diagrams on them at once. Only the command line and the thread an export from VS Code
 * runs on start them; the preview and the player never load this module.
 *
 * Each thread runs the file that started them (`startThreads`), which finds out from
 * `serveThreads` that it is one of them. A picture's lines, and an export, are the same wherever
 * they are worked out: the layout and the router remember results only by everything they are
 * given. Where no thread can be started, or one fails, the work is done here, as before.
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
  getRailEvaluator,
  type RailMeasure,
  type RailsHandedOver,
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

/** The lines of a picture and their routing, or `null` where drawing them failed. */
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
  /** The fewest nodes of a diagram whose pictures are handed over. */
  readonly #from: number;
  #members: Member[] | undefined;
  readonly #signal = new Int32Array(new SharedArrayBuffer(4));
  #batch = 0;
  readonly #queue: Task[] = [];
  /** Pictures drawn by another thread and taken: for tests. */
  drawnElsewhere = 0;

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
    const read = (): void => {
      for (const m of this.#members ?? []) {
        for (let got = receiveMessageOnPort(m.port); got; got = receiveMessageOnPort(m.port)) {
          const answer = got.message as Drawing;
          if (answer.batch === batch) drawn.set(answer.i, answer);
        }
      }
    };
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
          read();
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
 * In one of the threads `startThreads` starts: draws the pictures it is handed, and runs the
 * tasks it is asked for by name, until the process ends. Gives `false` anywhere else.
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
  port.on('message', ({ batch, doc, layouts, flow, claims }: Pictures) => {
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
      port.postMessage(answer);
      Atomics.add(signal, 0, 1);
      Atomics.notify(signal, 0);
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
