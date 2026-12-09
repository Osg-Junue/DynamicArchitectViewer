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

/**
 * 36 nodes, made by a generator: the layout compares a second picture with the first, which
 * starts the threads, and polishing glances at 17 swaps at once.
 */
const GLANCED = readFileSync(resolve(__dirname, 'fixtures/glanced-elsewhere.dav'), 'utf8');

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

/** How a stray thread answers the swaps it takes (`strayGlancer`). */
type Glancer = 'reversed' | 'odd' | 'failed' | 'nothing';

/**
 * A thread that takes every swap it is handed, and answers at once as `answer` says, then says
 * so: `reversed` answers them last first, each with lines that tell which it is; `odd` answers
 * only every other one so, last first; `failed` answers that each failed; `nothing` none.
 */
function strayGlancer(name: string, answer: Glancer): URL {
  const file = join(dir, `${name}.mjs`);
  writeFileSync(
    file,
    `import { BroadcastChannel, workerData } from 'node:worker_threads';
const { port, signal } = workerData.davThreads;
const said = new BroadcastChannel('${name}');
const answer = ${JSON.stringify(answer)};
port.on('message', (handed) => {
  if (!('swaps' in handed)) return;
  const { batch, swaps, claims } = handed;
  const took = [];
  for (let i = 0; i < swaps.length; i++) {
    if (Atomics.compareExchange(claims, i, 0, 99) === 0) took.push(i);
  }
  for (const i of took.reverse()) {
    if (answer === 'nothing' || (answer === 'odd' && i % 2 === 0)) continue;
    const measure = answer === 'failed' ? null : { crossings: i, sharedCrossings: 0, railBends: 0, railLen: 1000 + i, railLeft: 0, y1: 0 };
    port.postMessage({ batch, i, measure });
    Atomics.add(new Int32Array(signal), 0, 1);
    Atomics.notify(new Int32Array(signal), 0);
  }
  said.postMessage('answered ' + took.length);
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
 * size, and with `glances` the swaps of every round of polishing as well. `before` runs first,
 * with the threads registered. `routed`: how many times the layout routed rails on this thread.
 */
async function exported(
  entry?: URL,
  before?: (
    planAgain: () => void,
    drawnElsewhere: () => number,
    glancedElsewhere: () => number,
  ) => Promise<void>,
  text = TEXT,
  glances = false,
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
  const { registerGlancesElsewhere, registerRailsElsewhere } = await import(
    '../../layout/routerHook'
  );
  const { computeLayout, planLayout } = await import('../../layout');
  const { parse } = await import('../../dsl');
  const { exportSvg } = await import('../svg');
  const { exportHtml } = await import('../export');
  const threads = entry ? new Threads(entry, 2, 0, 0) : undefined;
  registerRailsElsewhere(threads && ((doc, layouts, flow) => threads.handOver(doc, layouts, flow)));
  if (threads && glances) {
    registerGlancesElsewhere((doc, swaps, flow) => threads.handOverSwaps(doc, swaps, flow));
  }
  try {
    await before?.(
      () => planLayout(parse(text).document),
      () => threads?.drawnElsewhere ?? 0,
      () => threads?.glancedElsewhere ?? 0,
    );
    const counted = threads?.drawnElsewhere ?? 0;
    const glancedBefore = threads?.glancedElsewhere ?? 0;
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
      glancedElsewhere: (threads?.glancedElsewhere ?? 0) - glancedBefore,
    };
  } finally {
    registerRailsElsewhere(undefined);
    registerGlancesElsewhere(undefined);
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

describe('the swaps polishing glances at, glanced at on other threads', () => {
  it('give the same layout and the same exported files as glanced at on this thread', async () => {
    const here = await exported(undefined, undefined, GLANCED);
    const elsewhere = await until(
      () =>
        exported(
          BUILT,
          async (planAgain, _drawnElsewhere, glancedElsewhere) => {
            // The threads start with the pictures of the first layout, and this thread glances at
            // every swap itself until they answer one before it comes to it.
            for (let i = 0; i < 100 && glancedElsewhere() === 0; i++) {
              planAgain();
              await sleep(20);
            }
          },
          GLANCED,
          true,
        ),
      (result) => result.glancedElsewhere > 0,
    );
    expect(elsewhere.glancedElsewhere).toBeGreaterThan(0);
    expect(elsewhere.layout).toBe(here.layout);
    expect(elsewhere.svg).toBe(here.svg);
    expect(elsewhere.still).toBe(here.still);
    expect(elsewhere.html).toBe(here.html);
  }, 60_000);

  /**
   * The fixture laid out here, which leaves its routing as the one every swap is glanced at
   * against, and `count` swaps of that layout, each moving one node, handed to one stray thread
   * that takes them all and answers as `answer` says; then each taken in turn, and each glanced
   * at here as well.
   */
  async function handedToStray(name: string, answer: Glancer, count: number) {
    vi.resetModules();
    const { Threads } = await import('../threads');
    const { getQuickRailEvaluator } = await import('../../layout/routerHook');
    const { computeLayout } = await import('../../layout');
    const { parse } = await import('../../dsl');
    const doc = parse(POLISHED).document;
    const layout = computeLayout(doc);
    const swaps = doc.nodes.slice(0, count).map((n) => ({ layout, moved: [n.id] }));
    const heard = listen(name);
    try {
      const threads = new Threads(strayGlancer(name, answer), 1, 0, 0);
      // No thread is started for glances: the pictures of a layout start it.
      threads.handOver(doc, [layout], [])?.done();
      for (let i = 0; i < 500 && !heard.said.includes('ready'); i++) await sleep(10);
      const handed = threads.handOverSwaps(doc, swaps, []);
      for (let i = 0; i < 500 && !heard.said.includes(`answered ${count}`); i++) await sleep(10);
      expect(heard.said).toContain(`answered ${count}`);
      const taken = swaps.map((_, i) => handed?.take(i));
      handed?.done();
      const glance = getQuickRailEvaluator();
      const glancedHere = swaps.map((s) => glance?.(doc, s.layout, s.moved, []));
      return { taken, glancedHere, glancedElsewhere: threads.glancedElsewhere };
    } finally {
      heard.close();
    }
  }

  it('are taken in their turn, whatever order the threads answer them in', async () => {
    const { taken, glancedElsewhere } = await handedToStray('glancer-reversed', 'reversed', 5);
    expect(taken.map((m) => m?.railLen)).toEqual([1000, 1001, 1002, 1003, 1004]);
    expect(glancedElsewhere).toBe(5);
  }, 60_000);

  it('are glanced at here in their turn where the thread that took them has not answered', async () => {
    const { taken, glancedHere, glancedElsewhere } = await handedToStray('glancer-odd', 'odd', 5);
    expect(taken.map((m) => m?.railLen)).toEqual([
      glancedHere[0]?.railLen,
      1001,
      glancedHere[2]?.railLen,
      1003,
      glancedHere[4]?.railLen,
    ]);
    expect([taken[0], taken[2], taken[4]]).toEqual([
      glancedHere[0],
      glancedHere[2],
      glancedHere[4],
    ]);
    expect(glancedElsewhere).toBe(2);
  }, 60_000);

  it.each([
    ['never answers', 'nothing'],
    ['answers that it failed', 'failed'],
  ] as const)(
    'are glanced at here where the thread that took them %s',
    async (_, answer) => {
      const { taken, glancedHere, glancedElsewhere } = await handedToStray(
        `glancer-${answer}`,
        answer,
        2,
      );
      expect(glancedElsewhere).toBe(0);
      expect(taken).toEqual(glancedHere);
    },
    60_000,
  );
});
