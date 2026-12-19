/**
 * The search of a layout (`steps`) with helpers: other threads, joined to this one by message ports,
 * that do the jobs the search names as likely while this thread does the one it asks for.
 *
 * Why the picture is the same with any number of helpers, or none: a job gives the same wherever it is
 * done (`Doer`: what it is handed is plain data, and what a doer keeps from one job to the next only
 * spares work), and the search takes what came of each job in the order it asks for them, whoever did
 * it. A helper only does some of them sooner. One that is late, or gone, has its job done here.
 *
 * This thread never waits on another here (`await`): for where it cannot, as in the preview, which has
 * no `SharedArrayBuffer`. Node's threads wait for each other (`Threads.search` in `exporter/threads.ts`).
 */
import { type Doer, doerOf, type Given } from './doer';
import { goerSteps } from './drawn';
import type { Done, Job } from './jobs';
import type { SearchAsync } from './searchHere';

/** The end of a channel to a helper, or from the one the helper serves. */
export type HelperPort = Pick<MessagePort, 'postMessage' | 'onmessage'>;

/**
 * What a helper is told: the diagram the jobs of a search are of, a job of it, one not wanted, or that
 * the search is over.
 */
type ToHelper =
  | { diagram: number; given: Given }
  | { diagram: number; job: Job }
  | { diagram: number; drop: string }
  | { diagram: number; over: true };

/** What a helper answers: what came of a job (`undefined` where it failed), and how long it took. */
interface FromHelper {
  diagram: number;
  key: string;
  done: Done | undefined;
  ms: number;
}

/**
 * How many jobs a helper is handed at once. This thread reads answers, and hands more, only between
 * the jobs it does itself: with a second job, a helper has work while it is busy.
 */
const DEPTH = 2;

/**
 * How long this thread waits for a job a helper has under way, at most: three times as long as the
 * longest it did itself, and this much more. A helper that has not answered by then is late or lost:
 * it is handed nothing more in this search, and the job is done here.
 */
const PATIENCE_MS = 250;

/** The helpers that have answered: they are up. One that has not may still be starting. */
const up = new WeakSet<HelperPort>();

/** Each search is told apart by its number: a helper's answers to an earlier one are of no use. */
let searches = 0;

/**
 * The search, with these helpers doing the jobs it names as likely. This thread does the job it asks
 * for itself, unless a helper that has answered in this search has it under way already, and then
 * waits for that one: so the jobs that follow one from another (a picture going on alone, the moves of
 * the best) stay with the doer here, which knows the pictures and costs they come back to, and a
 * helper's job that turned out not to be wanted never holds this thread up.
 *
 * With one helper (the preview's), the two take turns rather than this thread waiting for each job the
 * helper ran ahead to: the shakes of a picture are shared, the helper is handed only every other one;
 * and while the helper has the job asked under way, this thread does its own next one meanwhile. With
 * more helpers, they have the likely jobs in hand, and such a job here was found to hold up more than
 * it gave (over the gallery, in Chromium). A job handed but not begun that the search names no more is
 * dropped. With no helper, every job is done here, in the order it is asked for, as `searchHere` does.
 *
 * A `goer` job is a long one, and only ever done elsewhere: a helper that has one is handed no other
 * behind it, and this thread never does one, as the search goes the goer itself where its answers are
 * not in (`Ask.instead`). One asked `away` is handed to a helper with room, or not at all. A helper
 * that fails a job answers so, and the job is done here.
 */
export function searchAhead(ports: readonly HelperPort[]): SearchAsync {
  return async (doer, search) => {
    const diagram = ++searches;
    const helpers: Helper[] = ports.map((port) => ({ port, handed: [], lost: false }));
    /** What came of the jobs the helpers answered: `undefined` where one failed. */
    const answers = new Map<string, Done | undefined>();
    const kinds = new Map<string, Job['kind']>();
    /** The helpers that have answered in this search. */
    const warm = new Set<Helper>();
    /** Wakes this thread where it waits for the answer to `key`. */
    let waiting: { key: string; wake: () => void } | undefined;
    for (const helper of helpers) {
      helper.port.onmessage = ({ data }) => {
        const { diagram: of, key, done } = data as FromHelper;
        if (of !== diagram) return;
        helper.handed = helper.handed.filter((k) => k !== key);
        up.add(helper.port);
        answers.set(key, done);
        warm.add(helper);
        if (waiting?.key === key) waiting.wake();
      };
      tell(helper.port, { diagram, given: doer.given });
    }
    const holder = (key: string) => helpers.find((h) => !h.lost && h.handed.includes(key));
    /** A helper with a goer: it is handed nothing more behind it. */
    const going = (helper: Helper): boolean => helper.handed.some((k) => kinds.get(k) === 'goer');
    let longest = 0;
    const here = (job: Job): Done => {
      const t = performance.now();
      const done = doer.do(job);
      longest = Math.max(longest, performance.now() - t);
      return done;
    };
    try {
      for (let turn = search.next(); ; ) {
        if (turn.done) return turn.value;
        const { need, likely, instead, away } = turn.value;
        // What the helpers answered meanwhile is read before anything is handed or done.
        if (helpers.some((h) => h.handed.length > 0)) await tick();
        if (away) {
          // To be handed to a helper that is up, has answered in this search and has room, or not done.
          const free = helpers.find(
            (h) => !h.lost && warm.has(h) && h.handed.length < DEPTH && !going(h),
          );
          if (free) {
            free.handed.push(need.key);
            kinds.set(need.key, need.kind);
            tell(free.port, { diagram, job: need });
          }
          turn = search.next({ away: free !== undefined, count: { tried: 0, taken: 0, evals: 0 } });
          continue;
        }
        // A job handed but not begun that is named no more is not wanted (a shake of a picture that
        // was taken over, say): the helper goes on to the next sooner.
        const named = new Set([need.key, ...likely.map(({ key }) => key), ...(instead ?? [])]);
        for (const h of helpers) {
          for (const key of h.handed.slice(1)) {
            if (named.has(key)) continue;
            h.handed = h.handed.filter((k) => k !== key);
            tell(h.port, { diagram, drop: key });
          }
        }
        // With one helper up, the shakes of a picture are shared between the two by turns: the helper
        // is handed only every other one (`mineToo`), and while it has the one asked under way, this
        // thread does its own next one meanwhile. Shakes are many, short and alike: taken in turns,
        // the two keep each other busy; handed in a row, the helper ran ahead and this thread waited
        // for each. While it has another job asked under way, this thread does the next likely job it
        // has not been handed.
        const alone = helpers.filter((h) => !h.lost && up.has(h.port)).length === 1;
        const busy = holder(need.key);
        const turnHere =
          alone && busy && warm.has(busy) && busy.handed[0] === need.key && !answers.has(need.key)
            ? likely.find(
                (job) =>
                  job.kind !== 'goer' &&
                  !answers.has(job.key) &&
                  !holder(job.key) &&
                  (need.kind !== 'lot' || mineToo(job)),
              )
            : undefined;
        for (const job of likely) {
          if (alone && mineToo(job)) continue;
          if (job.key === need.key || answers.has(job.key) || holder(job.key)) continue;
          const free = helpers
            .filter((h) => !h.lost && h.handed.length < DEPTH && !going(h))
            .sort((a, b) => a.handed.length - b.handed.length)[0];
          if (!free) break;
          free.handed.push(job.key);
          kinds.set(job.key, job.kind);
          tell(free.port, { diagram, job });
        }
        // An answer the search takes in place of the need's, where it is in: the search tells whether
        // it serves (`raced` in `drawn.ts`).
        const ready = instead?.find((key) => answers.get(key)?.went ?? answers.get(key)?.gone);
        if (ready !== undefined) {
          const done = answers.get(ready) as Done;
          answers.delete(ready);
          turn = search.next(done);
          continue;
        }
        let done = answers.get(need.key);
        const helper = done ? undefined : holder(need.key);
        if (helper && helper.handed[0] !== need.key) {
          // not begun there: done here, and not there
          helper.handed = helper.handed.filter((k) => k !== need.key);
          tell(helper.port, { diagram, drop: need.key });
        } else if (helper && warm.has(helper) && turnHere) {
          // under way there: the next one is done here meanwhile
          answers.set(turnHere.key, here(turnHere));
          await tick();
          done = answers.get(need.key);
        }
        // Waited for only where the helper has answered in this search: one that has not may still be
        // making its doer, which takes longer than a small search.
        if (!done && helper?.handed[0] === need.key && warm.has(helper)) {
          done = await new Promise<Done | undefined>((resolve) => {
            const late = setTimeout(
              () => {
                helper.lost = true;
                resolve(undefined);
              },
              3 * longest + PATIENCE_MS,
            );
            waiting = {
              key: need.key,
              wake: () => {
                clearTimeout(late);
                resolve(answers.get(need.key));
              },
            };
          });
          waiting = undefined;
        }
        done ??= here(need);
        answers.delete(need.key);
        turn = search.next(done);
      }
    } finally {
      // What a helper has not done is not wanted, nor the doer it holds for this search.
      for (const helper of helpers) {
        helper.port.onmessage = null;
        tell(helper.port, { diagram, over: true });
      }
    }
  };
}

/** A helper, as the search sees it: the jobs handed, in turn (the first under way), and whether it is lost. */
interface Helper {
  port: HelperPort;
  handed: string[];
  lost: boolean;
}

/**
 * Makes this thread a helper of the search at the other end of `port`: it does the jobs it is handed
 * there, in turn, but for those not wanted any more, and answers what came of each, or that it failed.
 * A doer that failed a job may be left halfway: the next job has a new one. A goer (`goerSteps`) is gone
 * a job at a time, each in a turn of its own: its descent is answered as soon as it is done, and it
 * ends where it is not wanted any more.
 */
export function serveSearch(port: HelperPort): void {
  let diagram = -1;
  let given: Given | undefined;
  let doer: Doer | undefined;
  const jobs: Job[] = [];
  const dropped = new Set<string>();
  /** Still wanted: the job, of the search the helper serves. */
  const wanted = (of: number, key: string): boolean => of === diagram && !dropped.has(key);
  /**
   * Does a job, unless it stops being wanted (a goer): `null` then; `undefined` where it failed, or
   * where a goer left its shake to the search.
   */
  const serve = async (job: Job): Promise<Done | undefined | null> => {
    const of = diagram;
    try {
      doer ??= doerOf(given as Given);
      if (job.kind !== 'goer') return doer.do(job);
      const by = doer;
      const t = performance.now();
      const steps = goerSteps(job.from, by.prm, (went) => {
        const key = `descent ${job.from.goer}`;
        const ms = performance.now() - t;
        port.postMessage({
          diagram: of,
          key,
          done: { went, count: none },
          ms,
        } satisfies FromHelper);
      });
      for (let turn = steps.next(); ; ) {
        // a goer that left its shake to the search has nothing more to give
        if (turn.done) return turn.value && { gone: turn.value, count: none };
        await tick();
        if (!wanted(of, job.key)) return null;
        turn = steps.next(by.do(turn.value.need));
      }
    } catch {
      // done again where it is asked for, which reports what went wrong
      if (of === diagram) doer = undefined;
      return undefined;
    }
  };
  // Each job is begun in a turn of its own: what came in meanwhile (another search, a job not
  // wanted) is read first.
  let busy = false;
  const go = (): void => {
    if (busy || jobs.length === 0) return;
    busy = true;
    void tick().then(async () => {
      const job = jobs.shift();
      if (job && wanted(diagram, job.key)) {
        const of = diagram;
        const t = performance.now();
        const done = await serve(job);
        const ms = performance.now() - t;
        if (done !== null && of === diagram)
          port.postMessage({ diagram: of, key: job.key, done, ms } satisfies FromHelper);
      }
      busy = false;
      go();
    });
  };
  port.onmessage = ({ data }) => {
    const told = data as ToHelper;
    if ('given' in told) {
      diagram = told.diagram;
      given = told.given;
      doer = undefined;
      jobs.length = 0;
      dropped.clear();
    } else if (told.diagram !== diagram) return;
    else if ('job' in told) {
      // one dropped before may be wanted again
      dropped.delete(told.job.key);
      jobs.push(told.job);
    } else if ('drop' in told) {
      // not begun: out of the queue; under way (a goer): it stops
      const at = jobs.findIndex(({ key }) => key === told.drop);
      if (at >= 0) jobs.splice(at, 1);
      else dropped.add(told.drop);
    } else {
      // over: nothing more is wanted of it, and its doer only takes room
      diagram = -1;
      given = undefined;
      doer = undefined;
      jobs.length = 0;
    }
    go();
  };
}

const tell = (port: HelperPort, message: ToHelper): void => port.postMessage(message);

/** A shake this thread does itself where it shares the shakes with one helper: every other one. */
const mineToo = (job: Job): boolean => job.kind === 'lot' && job.at % 2 === 0;

/** What a goer counted as a job: what it did is in what came of it (`Gone`). */
const none = { tried: 0, taken: 0, evals: 0 };

/**
 * A turn of this thread: the messages that came in before it are read first. A browser reads the
 * messages of all channels in the order they come, so a message to itself does (`setTimeout` would wait
 * 4 ms where it is called again and again); Node reads one channel's messages before another's, and
 * `setImmediate` comes after all of them.
 */
function tick(): Promise<void> {
  const { setImmediate: soon } = globalThis as { setImmediate?: (go: () => void) => void };
  if (soon) return new Promise((resolve) => soon(resolve));
  ticks ??= turns();
  return new Promise((resolve) => (ticks as (go: () => void) => void)(resolve));
}

let ticks: ((go: () => void) => void) | undefined;

/** Calls each function it is handed in a turn of its own, in the order handed: one channel for all. */
function turns(): (go: () => void) => void {
  const { port1, port2 } = new MessageChannel();
  const waiting: Array<() => void> = [];
  port1.onmessage = () => waiting.shift()?.();
  return (go) => {
    waiting.push(go);
    port2.postMessage(0);
  };
}
