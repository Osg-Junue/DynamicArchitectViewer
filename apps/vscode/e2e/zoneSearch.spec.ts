import { readFileSync } from 'node:fs';
import { expect, type Page, test } from '@playwright/test';
import { largeDiagram } from '../src/editor/__tests__/largeDiagram';
import { helpersFor } from '../src/editor/searchHelpers';
import { chosen, openWebview, sendDsl } from './helpers';

/** A diagram with links long enough that the zones are searched for a better place. */
const SEARCHED_DSL = readFileSync(
  new URL('../../../promo/pv/architecture-en.dav', import.meta.url),
  'utf8',
);

/** A diagram whose nodes move when the `animate` lines of its first step are given the other style. */
const LAYERS_DSL = readFileSync(
  new URL('../src/scene/__tests__/styleMoves.dav', import.meta.url),
  'utf8',
);
const OTHER_STYLE: Record<string, string> = {
  '-->': '..>',
  '..>': '-->',
  '<->': '<.>',
  '<.>': '<->',
};
const LAYERS_LINES = LAYERS_DSL.split(/\r?\n/);
const FIRST_STEP = LAYERS_LINES.findIndex((line) => line.startsWith('step '));
const FIRST_STEP_END = LAYERS_LINES.indexOf('}', FIRST_STEP);
const LAYERS_TURNED = LAYERS_LINES.map((line, i) =>
  i > FIRST_STEP && i < FIRST_STEP_END && /^\s*animate /.test(line)
    ? line
        .split(' ')
        .map((word) => OTHER_STYLE[word] ?? word)
        .join(' ')
    : line,
).join('\n');

/** Where each node is drawn, in the coordinates of the diagram, whatever the camera does. */
function placesOf(page: Page): Promise<Record<string, string>> {
  return page.locator('.dav-node').evaluateAll((nodes) =>
    Object.fromEntries(
      nodes.map((node) => {
        const box = (node as SVGGraphicsElement).getBBox();
        return [node.getAttribute('data-id') ?? '', `${Math.round(box.x)},${Math.round(box.y)}`];
      }),
    ),
  );
}

/**
 * How many workers the page makes for one search worker: it, and the helper it is given where the
 * machine has a core besides its own (`helpersFor` in `searchHelpers.ts`).
 */
async function searchWorkers(page: Page): Promise<number> {
  return 1 + helpersFor(await page.evaluate(() => navigator.hardwareConcurrency));
}

/** Serves the page under the policy the extension gives its webview, with or without workers. */
async function underWebviewPolicy(page: Page, workers: boolean): Promise<void> {
  const policy = [
    "default-src 'none'",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self'",
    ...(workers ? ['worker-src blob:'] : []),
  ].join('; ');
  await page.route(
    (url) => url.pathname === '/',
    async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        '<head>',
        `<head><meta http-equiv="Content-Security-Policy" content="${policy}">`,
      );
      await route.fulfill({ response, body });
    },
  );
}

test.describe('searching for where the zones go', () => {
  test('runs in a worker under the webview policy, and the cursor waits for the layout', async ({
    page,
  }) => {
    let workers = 0;
    page.on('worker', () => workers++);
    await underWebviewPolicy(page, true);
    const longer = SEARCHED_DSL.replace('dav 1', 'dav 1\nnode audit "Audit log" [icon: storage]');
    await openWebview(page, longer);
    await expect(page.locator('.dav-node')).toHaveCount(10);
    const made = await searchWorkers(page);
    expect(workers).toBe(made);

    // A change to the structure is searched again, and the cursor arrives before the answer
    // does. The line that went moved every step up: in the text still shown, the offset lies in
    // the first step, which the preview is on already.
    await page.evaluate(
      ([text, offset]) => {
        window.postMessage({ type: 'docChanged', dsl: text }, '*');
        window.postMessage({ type: 'cursorMoved', offset }, '*');
      },
      [SEARCHED_DSL, SEARCHED_DSL.indexOf('step "Reserve stock"') + 8] as const,
    );
    await expect(page.locator('.dav-node')).toHaveCount(9);
    await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', '1');
    expect(workers).toBe(made);
  });

  test('runs a large diagram deterministically in a single search worker across runs', async ({
    browser,
  }) => {
    const drawnOnce = async () => {
      const page = await browser.newPage();
      let workers = 0;
      page.on('worker', () => workers++);
      await underWebviewPolicy(page, true);
      await openWebview(page, largeDiagram());
      await expect(page.locator('.dav-node')).toHaveCount(40);
      const made = await searchWorkers(page);
      const where = await page.locator('.dav-node').evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          return `${Math.round(box.x)},${Math.round(box.y)}`;
        }),
      );
      await page.close();
      return { workers, made, where };
    };
    const first = await drawnOnce();
    const second = await drawnOnce();
    expect(first.workers).toBe(first.made);
    expect(second.workers).toBe(second.made);
    expect(new Set(first.where).size).toBe(40);
    expect(first.where).toEqual(second.where);
  });

  test('reuses the single search worker across large diagrams', async ({ page }) => {
    await underWebviewPolicy(page, true);
    await openWebview(page, largeDiagram());
    await expect(page.locator('.dav-node')).toHaveCount(40);
    const made = await searchWorkers(page);
    expect(page.workers()).toHaveLength(made);

    await sendDsl(page, largeDiagram('node more'), 'file:///other.dav');
    await expect(page.locator('.dav-node')).toHaveCount(41);
    expect(page.workers()).toHaveLength(made);
  });

  test('lays a diagram edited in the preview out as it is laid out when opened', async ({
    browser,
  }) => {
    const opened = async (text: string) => {
      const page = await browser.newPage();
      await underWebviewPolicy(page, true);
      await openWebview(page, text);
      await expect(page.locator('.dav-node')).toHaveCount(8);
      const where = await placesOf(page);
      await page.close();
      return where;
    };
    const before = await opened(LAYERS_DSL);
    const after = await opened(LAYERS_TURNED);
    // The style of the lines moves nodes in this diagram, or this test proves nothing.
    expect(after).not.toEqual(before);

    // The edit is drawn at once on the layout the diagram had, and then on its own.
    const page = await browser.newPage();
    await underWebviewPolicy(page, true);
    await openWebview(page, LAYERS_DSL);
    await expect.poll(() => placesOf(page)).toEqual(before);
    await sendDsl(page, LAYERS_TURNED);
    await expect.poll(() => placesOf(page)).toEqual(after);
    await page.close();
  });

  test('runs on the page itself where workers are not allowed', async ({ page }) => {
    await underWebviewPolicy(page, false);
    await openWebview(page, SEARCHED_DSL);
    await expect(page.locator('.dav-node')).toHaveCount(9);
    await sendDsl(page, `${SEARCHED_DSL}\nnode audit "Audit log" [icon: storage]\n`);
    await expect(page.locator('.dav-node')).toHaveCount(10);
  });
});
