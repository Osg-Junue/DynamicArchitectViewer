import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BroadcastChannel } from 'node:worker_threads';
import { afterAll, describe, expect, it, vi } from 'vitest';

/** The command line, built before the tests run: one of the threads it starts runs this file. */
const BUILT = pathToFileURL(resolve(__dirname, '../../../../cli/dist/dav.mjs'));
/** 22 nodes; the layout compares several pictures. */
const TEXT = readFileSync(
  resolve(__dirname, '../../scene/__tests__/fixtures/01-ec-microservices.dav'),
  'utf8',
);

const dir = mkdtempSync(join(tmpdir(), 'dav-threads-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/**
 * A thread that takes every picture it is handed, and then answers as `answer` says: `earlier`
 * answers each picture late, as the picture of the same number of the layout handed before, with
 * lines no picture can beat.
 */
function strayThread(name: string, answer: 'nothing' | 'failed' | 'earlier'): URL {
  const file = join(dir, `${name}.mjs`);
  writeFileSync(
    file,
    `import { BroadcastChannel, workerData } from 'node:worker_threads';
const { port, signal } = workerData.davThreads;
const said = new BroadcastChannel('${name}');
let before;
const best = { crossings: 0, sharedCrossings: 0, zonesPassed: 0, railBends: 0, railWinds: 0, railLen: 0, railLeft: 0, flowAgainst: 0, y1: 0 };
port.on('message', ({ batch, layouts, claims }) => {
  for (let i = 0; i < layouts.length; i++) {
    if (Atomics.compareExchange(claims, i, 0, 99) !== 0) continue;
    said.postMessage('took');
    const late = ${JSON.stringify(answer)} === 'earlier';
    if (${JSON.stringify(answer)} === 'failed' || (late && before !== undefined)) {
      port.postMessage(late ? { batch: before, i, measure: best } : { batch, i, measure: null });
      Atomics.add(new Int32Array(signal), 0, 1);
      Atomics.notify(new Int32Array(signal), 0);
    }
  }
  before = batch;
});
said.postMessage('ready');
`,
  );
  return pathToFileURL(file);
}

/** Messages stray threads send on their channel. */
function listen(name: string): { said: string[]; close: () => void } {
  const channel = new BroadcastChannel(name);
  const said: string[] = [];
  channel.onmessage = (event) => {
    said.push((event as MessageEvent<string>).data);
  };
  return { said, close: () => channel.close() };
}

/**
 * A thread that takes every job of a search that is posted to it (each batch holds its jobs written
 * one after another, `Named` in `threads.ts`), as the thread it is, and then answers as `answer`
 * says: `nothing`, or that each failed.
 */
function strayHelper(name: string, answer: 'nothing' | 'failed'): URL {
  const file = join(dir, `${name}.mjs`);
  writeFileSync(
    file,
    `import { deserialize } from 'node:v8';
import { BroadcastChannel, workerData } from 'node:worker_threads';
const { port, signal, index } = workerData.davThreads;
const said = new BroadcastChannel('${name}');
port.on('message', ({ search, bytes, ends, claims }) => {
  if (!bytes) return;
  for (let i = 0; i < ends.length; i++) {
    if (Atomics.compareExchange(claims, i, 0, index + 1) !== 0) continue;
    said.postMessage('took');
    if (${JSON.stringify(answer)} === 'failed') {
      const { key } = deserialize(bytes.slice(i > 0 ? ends[i - 1] : 0, ends[i]));
      port.postMessage({ search, key, done: undefined });
      Atomics.add(new Int32Array(signal), 0, 1);
      Atomics.notify(new Int32Array(signal), 0);
    }
  }
});
port.postMessage({ up: true });
Atomics.add(new Int32Array(signal), 0, 1);
Atomics.notify(new Int32Array(signal), 0);
said.postMessage('ready');
`,
  );
  return pathToFileURL(file);
}

/**
 * The fixture laid out and exported with modules loaded afresh, so that nothing is remembered
 * from before; with `entry`, the other pictures are handed to two threads running it, at any
 * size, or with `search`, the jobs of the search are. `before` runs first, with the threads
 * registered. `routed`: how many times the layout routed rails on this thread. `from`: the fewest
 * nodes of a diagram whose search starts the threads as it begins.
 */
async function exported(
  entry?: URL,
  before?: (planAgain: () => void, drawnElsewhere: () => number) => Promise<void>,
  search = false,
  from = 0,
) {
  vi.resetModules();
  let routed = 0;
  vi.doMock('../../scene/route', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../scene/route')>();
    return {
      ...actual,
      routeEdges: (...args: Parameters<typeof actual.routeEdges>) => {
        routed++;
        return actual.routeEdges(...args);
      },
    };
  });
  const { Threads } = await import('../threads');
  const { registerRailsElsewhere } = await import('../../layout/routerHook');
  const { registerSearch } = await import('../../layout/flow/searchHere');
  const { computeLayout } = await import('../../layout');
  const { computeFlowLayout } = await import('../../layout/flow2d');
  const { parse } = await import('../../dsl');
  const { exportSvg } = await import('../svg');
  const { exportHtml } = await import('../export');
  const threads = entry ? new Threads(entry, 2, from) : undefined;
  if (search) registerSearch(threads && ((doer, steps) => threads.search(doer, steps)));
  else
    registerRailsElsewhere(
      threads && ((doc, layouts, flow) => threads.handOver(doc, layouts, flow)),
    );
  const elsewhere = () => (search ? threads?.doneElsewhere : threads?.drawnElsewhere) ?? 0;
  const waitedOut = () => threads?.waitedOut ?? 0;
  try {
    await before?.(
      // not by `planLayout`, which remembers what it arranged
      () => computeFlowLayout(parse(TEXT).document),
      elsewhere,
    );
    const counted = elsewhere();
    const waited = waitedOut();
    const doc = parse(TEXT).document;
    routed = 0;
    const layout = JSON.stringify(computeLayout(doc));
    return {
      routed,
      layout,
      svg: exportSvg(doc),
      still: exportSvg(doc, { animate: false }),
      html: await exportHtml(TEXT),
      drawnElsewhere: elsewhere() - counted,
      waitedOut: waitedOut() - waited,
    };
  } finally {
    registerRailsElsewhere(undefined);
    registerSearch(undefined);
    vi.doUnmock('../../scene/route');
  }
}

/**
 * Runs `attempt` until `done` holds of what it gives, at most five times: whether another thread
 * starts a picture before this one comes to it depends on how busy the machine is.
 */
async function until<T>(attempt: () => Promise<T>, done: (result: T) => boolean): Promise<T> {
  let result = await attempt();
  for (let i = 1; i < 5 && !done(result); i++) result = await attempt();
  return result;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe('the other pictures of a layout, drawn on other threads', () => {
  it('give the same layout and the same exported files as drawn on this thread', async () => {
    const here = await exported();
    const elsewhere = await until(
      () =>
        exported(BUILT, async (planAgain, drawnElsewhere) => {
          // The threads start with the first layout handed to them, and until they are up this
          // thread draws everything itself.
          for (let i = 0; i < 100 && drawnElsewhere() === 0; i++) {
            planAgain();
            await sleep(20);
          }
        }),
      (result) => result.drawnElsewhere > 0,
    );
    // No picture drawn elsewhere is routed here as well.
    expect(elsewhere.drawnElsewhere).toBeGreaterThan(0);
    expect(elsewhere.routed).toBe(here.routed - elsewhere.drawnElsewhere);
    expect(elsewhere.layout).toBe(here.layout);
    expect(elsewhere.svg).toBe(here.svg);
    expect(elsewhere.still).toBe(here.still);
    expect(elsewhere.html).toBe(here.html);
  }, 60_000);

  it('are drawn here where no thread can start', async () => {
    const file = join(dir, 'broken.mjs');
    writeFileSync(file, "throw new Error('This thread does not start');\n");
    const here = await exported();
    const elsewhere = await exported(pathToFileURL(file), async (planAgain) => {
      planAgain();
      await sleep(300);
    });
    expect(elsewhere.drawnElsewhere).toBe(0);
    expect(elsewhere).toEqual(here);
  }, 60_000);

  it.each([
    ['never answers', 'nothing'],
    ['answers that it failed', 'failed'],
    ['answers as the picture of the layout before', 'earlier'],
  ] as const)(
    'are drawn here where the thread that took one %s',
    async (_, answer) => {
      const name = `stray-${answer}`;
      const heard = listen(name);
      try {
        const here = await exported();
        const elsewhere = await until(
          async () => {
            heard.said.length = 0;
            const result = await exported(strayThread(name, answer), async (planAgain) => {
              planAgain();
              for (let i = 0; i < 500 && !heard.said.includes('ready'); i++) await sleep(10);
              // what it took of the layout that started it
              await sleep(100);
              heard.said.length = 0;
            });
            await sleep(100);
            return result;
          },
          () => heard.said.includes('took'),
        );
        expect(heard.said).toContain('took');
        expect(elsewhere.drawnElsewhere).toBe(0);
        expect(elsewhere).toEqual(here);
      } finally {
        heard.close();
      }
    },
    60_000,
  );
});

describe('the jobs of a search, done ahead on other threads', () => {
  it('give the same layout and the same exported files as done on this thread', async () => {
    const here = await exported();
    const elsewhere = await until(
      () =>
        exported(
          BUILT,
          async (planAgain, doneElsewhere) => {
            // The threads start with the first search handed to them; until they are up this
            // thread does every job itself. Here they are up and warm before the search looked at.
            for (let i = 0; i < 100 && doneElsewhere() === 0; i++) {
              planAgain();
              await sleep(20);
            }
          },
          true,
        ),
      (result) => result.drawnElsewhere > 0,
    );
    expect(elsewhere.drawnElsewhere).toBeGreaterThan(0);
    expect(elsewhere.layout).toBe(here.layout);
    expect(elsewhere.svg).toBe(here.svg);
    expect(elsewhere.still).toBe(here.still);
    expect(elsewhere.html).toBe(here.html);
  }, 60_000);

  // The search of this diagram takes seconds, a thread some tenths of one to come up.
  it.each([
    ['a search that is going on, each from when it is up', 0],
    ['a search that has gone on for a while, whatever the size of its diagram', 1000],
  ] as const)(
    'are done by threads that join %s',
    async (_, from) => {
      const here = await exported();
      // One search and nothing before it: the threads start with it, or once it has gone on.
      const elsewhere = await until(
        () => exported(BUILT, undefined, true, from),
        (result) => result.drawnElsewhere > 0,
      );
      expect(elsewhere.drawnElsewhere).toBeGreaterThan(0);
      expect(elsewhere.layout).toBe(here.layout);
      expect(elsewhere.svg).toBe(here.svg);
      expect(elsewhere.still).toBe(here.still);
      expect(elsewhere.html).toBe(here.html);
    },
    120_000,
  );

  it.each([
    ['never answers', 'nothing'],
    ['answers that it failed', 'failed'],
  ] as const)(
    'are done here where the thread that took one %s',
    async (_, answer) => {
      const name = `stray-search-${answer}`;
      const heard = listen(name);
      try {
        const here = await exported();
        const elsewhere = await until(
          async () => {
            heard.said.length = 0;
            // One search and nothing before it: the threads start with it, say they are up at
            // once, and take the jobs named next; one that is waited for in vain is set aside, and
            // would take part in no search after it.
            const result = await exported(strayHelper(name, answer), undefined, true);
            await sleep(100);
            return result;
          },
          () => heard.said.includes('took'),
        );
        expect(heard.said).toContain('took');
        expect(elsewhere.drawnElsewhere).toBe(0);
        // Each of the two threads that never answer is waited for once at most, and then set aside.
        if (answer === 'nothing') expect(elsewhere.waitedOut).toBeGreaterThan(0);
        expect(elsewhere.waitedOut).toBeLessThanOrEqual(2);
        expect({ ...elsewhere, routed: 0, waitedOut: 0 }).toEqual({
          ...here,
          routed: 0,
          waitedOut: 0,
        });
      } finally {
        heard.close();
      }
    },
    60_000,
  );
});
