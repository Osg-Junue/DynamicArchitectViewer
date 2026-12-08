import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BroadcastChannel } from 'node:worker_threads';
import { afterAll, describe, expect, it, vi } from 'vitest';

/** The command line, built before the tests run: one of the threads it starts runs this file. */
const BUILT = pathToFileURL(resolve(__dirname, '../../../../cli/dist/dav.mjs'));
/** 22 nodes; the layout compares a second picture with the first, and takes the second. */
const TEXT = readFileSync(
  resolve(__dirname, '../../scene/__tests__/fixtures/01-ec-microservices.dav'),
  'utf8',
);

/**
 * 38 nodes: the picture taken is one drawn elsewhere, and polishing it measures moves quickly,
 * starting from the routes of that picture as they were found on the grid.
 */
const POLISHED = readFileSync(resolve(__dirname, 'fixtures/polished-elsewhere.dav'), 'utf8');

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
const best = { crossings: 0, sharedCrossings: 0, railBends: 0, railLen: 0, railLeft: 0, flowAgainst: 0, y1: 0 };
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
 * The fixture laid out and exported with modules loaded afresh, so that nothing is remembered
 * from before; with `entry`, the other pictures are handed to two threads running it, at any
 * size. `before` runs first, with the threads registered. `routed`: how many times the layout
 * routed rails on this thread.
 */
async function exported(
  entry?: URL,
  before?: (planAgain: () => void, drawnElsewhere: () => number) => Promise<void>,
  text = TEXT,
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
  const { computeLayout, planLayout } = await import('../../layout');
  const { parse } = await import('../../dsl');
  const { exportSvg } = await import('../svg');
  const { exportHtml } = await import('../export');
  const threads = entry ? new Threads(entry, 2, 0) : undefined;
  registerRailsElsewhere(threads && ((doc, layouts, flow) => threads.handOver(doc, layouts, flow)));
  try {
    await before?.(
      () => planLayout(parse(text).document),
      () => threads?.drawnElsewhere ?? 0,
    );
    const counted = threads?.drawnElsewhere ?? 0;
    const doc = parse(text).document;
    routed = 0;
    const layout = JSON.stringify(computeLayout(doc));
    return {
      routed,
      layout,
      svg: exportSvg(doc),
      still: exportSvg(doc, { animate: false }),
      html: await exportHtml(text),
      drawnElsewhere: (threads?.drawnElsewhere ?? 0) - counted,
    };
  } finally {
    registerRailsElsewhere(undefined);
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
    // The picture taken is one drawn by another thread, and its routing is the one kept here:
    // no picture drawn elsewhere is routed here as well.
    expect(elsewhere.drawnElsewhere).toBeGreaterThan(0);
    expect(elsewhere.routed).toBe(here.routed - elsewhere.drawnElsewhere);
    expect(elsewhere.layout).toBe(here.layout);
    expect(elsewhere.svg).toBe(here.svg);
    expect(elsewhere.still).toBe(here.still);
    expect(elsewhere.html).toBe(here.html);
  }, 60_000);

  it('keep the routes on the grid of a picture drawn elsewhere, which polishing starts from', async () => {
    const here = await exported(undefined, undefined, POLISHED);
    const elsewhere = await until(
      () =>
        exported(
          BUILT,
          async (planAgain, drawnElsewhere) => {
            for (let i = 0; i < 100 && drawnElsewhere() === 0; i++) {
              planAgain();
              await sleep(20);
            }
          },
          POLISHED,
        ),
      (result) => result.drawnElsewhere > 0,
    );
    expect(elsewhere.drawnElsewhere).toBeGreaterThan(0);
    expect(elsewhere.layout).toBe(here.layout);
    expect(elsewhere.svg).toBe(here.svg);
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
