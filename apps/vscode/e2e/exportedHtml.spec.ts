import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { expect, test } from '@playwright/test';
import { choose, DEFAULT_DSL, openWebview, watchErrors, writeExport } from './helpers';

test.describe('exported HTML', () => {
  test('works standalone from file:// under its strict CSP', async ({ page, context }, info) => {
    await openWebview(page);
    await expect(page.locator('.dav-node')).not.toHaveCount(0);
    const file = info.outputPath('export.html');
    await writeExport(file);

    const viewer = await context.newPage();
    const errors = watchErrors(viewer);
    await viewer.goto(pathToFileURL(file).href);

    // Rendered by the inline runtime (would be blocked if the CSP hash were wrong).
    await expect(viewer.locator('.dav-node')).toHaveCount(8);
    await expect(viewer.locator('[data-testid^="step-option-"]')).toHaveCount(5);
    await expect(viewer.locator('.dav-step-title')).toContainText('Step 1 / 4');
    await expect(viewer.locator('header.dav-topbar [data-testid="btn-play"]')).toBeVisible();

    // Packets animate along paths.
    await expect(viewer.locator('.dav-packet')).not.toHaveCount(0);

    // The step ruler tracks animation progress under the strict CSP.
    await expect(viewer.getByTestId('step-timeline').locator('.dav-tick')).toHaveCount(4);
    await expect
      .poll(() =>
        viewer
          .locator('.dav-tick.is-current .dav-tick-fill')
          .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a),
      )
      .toBeGreaterThan(0);

    // Keyboard & top dropdown navigation.
    await viewer.locator('body').press('ArrowRight');
    await expect(viewer.locator('.dav-step-title')).toContainText('Step 2 / 4');
    await choose(viewer, 'select-step', '3');
    await expect(viewer.locator('.dav-step-title')).toContainText('Step 4 / 4');
    await expect(viewer.locator('.dav-node[data-id="db_pri"] .dav-badge')).toContainText('DOWN');

    // Scene DOM in exported HTML must match the editor preview at the same step.
    await choose(page, 'select-step', '3');
    expect(await viewer.locator('.dav-scene').innerHTML()).toBe(
      await page.locator('.dav-scene').innerHTML(),
    );

    // Revisiting a step and toggling labels reuse cached views without stale DOM.
    const step4Off = await viewer.locator('.dav-scene').innerHTML();
    await viewer.getByTestId('btn-labels').click();
    await expect(viewer.getByTestId('btn-labels')).toHaveAttribute('aria-pressed', 'true');
    const step4On = await viewer.locator('.dav-scene').innerHTML();
    expect(step4On).not.toBe(step4Off);
    await viewer.getByTestId('btn-labels').click();
    await expect(viewer.getByTestId('btn-labels')).toHaveAttribute('aria-pressed', 'false');
    expect(await viewer.locator('.dav-scene').innerHTML()).toBe(step4Off);
    await choose(viewer, 'select-step', '0');
    await choose(viewer, 'select-step', '3');
    expect(await viewer.locator('.dav-scene').innerHTML()).toBe(step4Off);

    expect(errors).toEqual([]);
  });

  test('keeps its inline stylesheet minified and within budget', async ({ page: _ }, info) => {
    const file = info.outputPath('style.html');
    await writeExport(file);
    const style = /<style>([\s\S]*?)<\/style>/.exec(await readFile(file, 'utf8'))?.[1] ?? '';
    expect(style).toContain('.dav-app');
    expect(style).not.toContain('/*');
    expect(style).not.toContain('\n');
    expect(Buffer.byteLength(style, 'utf8')).toBeLessThan(10 * 1024);
    expect(gzipSync(style).length).toBeLessThan(3.5 * 1024);
  });

  test('shows its UI in the language it was exported with', async ({ page }, info) => {
    const file = info.outputPath('ja.html');
    await writeExport(file, DEFAULT_DSL, 'ja');
    await page.goto(pathToFileURL(file).href);
    await expect(page.getByTestId('btn-play')).toHaveAttribute('aria-label', 'このステップを再生');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  });

  test('shows its UI in English for a language edited in that it has no words for', async ({
    page,
  }, info) => {
    const file = info.outputPath('fr.html');
    await writeExport(file);
    const html = await readFile(file, 'utf8');
    expect(html).toContain('"locale":"en"');
    await writeFile(file, html.replace('"locale":"en"', '"locale":"fr"'));
    const errors = watchErrors(page);
    await page.goto(pathToFileURL(file).href);
    await expect(page.getByTestId('btn-play')).toHaveAttribute('aria-label', 'Play this step');
    await expect(page.locator('.dav-node')).not.toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('hides the minimap button where the minimap has no room', async ({ browser }, info) => {
    // Below 560 x 420 the minimap is never drawn; its button stayed, and pressed showed nothing.
    const file = info.outputPath('narrow.html');
    await writeExport(file);
    for (const [width, height, room] of [
      [1280, 800, true],
      [540, 800, false],
      [1280, 400, false],
    ] as const) {
      const context = await browser.newContext({ viewport: { width, height } });
      const viewer = await context.newPage();
      await viewer.goto(pathToFileURL(file).href);
      await expect(viewer.locator('.dav-node')).not.toHaveCount(0);
      const button = viewer.getByTestId('btn-minimap');
      if (room) await expect(button).toBeVisible();
      else await expect(button).toBeHidden();
      await context.close();
    }
  });

  test('keeps a long title clear of the zoom bar, exported and in the preview', async ({
    page,
    context,
  }, info) => {
    // The title stopped 220 short of the right edge, padding and border not counted: under the
    // zoom bar, 204 wide and 233 with the minimap's button, at every width where it was cut.
    const dsl = DEFAULT_DSL.replace(
      /^title .*$/m,
      `title "${'A title of some length, '.repeat(8)}"`,
    );
    const file = info.outputPath('title.html');
    await writeExport(file, dsl);
    const viewer = await context.newPage();
    await viewer.goto(pathToFileURL(file).href);
    await openWebview(page, dsl);
    for (const [width, height] of [
      [375, 667],
      [560, 700],
      [640, 700],
      [1280, 400],
      [1280, 800],
    ] as const) {
      for (const [where, p] of [
        ['exported', viewer],
        ['preview', page],
      ] as const) {
        await p.setViewportSize({ width, height });
        await expect(p.locator('.dav-title')).toContainText('A title of some length');
        const title = await p.locator('.dav-title').boundingBox();
        const bar = await p.locator('.dav-zoom-group').boundingBox();
        if (!title || !bar) throw new Error('missing box');
        expect(bar.x - (title.x + title.width), `${where} ${width} x ${height}`).toBeCloseTo(8, 0);
      }
    }
  });

  test('closes its menus when a page around it takes the focus', async ({ page }, info) => {
    // In VS Code the preview is a frame beside the editor: a click in the editor left a menu of
    // the bar open over the drawing, until the next click in the preview.
    const file = info.outputPath('framed.html');
    await writeExport(file);
    const around = info.outputPath('around.html');
    await writeFile(
      around,
      `<!doctype html><body style="margin:0;display:flex;height:100vh"><textarea id="editor"></textarea><iframe src="${pathToFileURL(file).href}" style="flex:1;border:0"></iframe></body>`,
    );
    await page.goto(pathToFileURL(around).href);
    const frame = page.frameLocator('iframe');
    await expect(frame.locator('.dav-node')).not.toHaveCount(0);
    for (const toggle of ['select-step', 'btn-play-mode', 'select-speed']) {
      await frame.getByTestId(toggle).click();
      await expect(frame.getByTestId(toggle)).toHaveAttribute('aria-expanded', 'true');
      await page.locator('#editor').click();
      await expect(frame.getByTestId(toggle)).toHaveAttribute('aria-expanded', 'false');
    }
  });

  test('honors prefers-reduced-motion', async ({ browser }, info) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const file = info.outputPath('reduced.html');
    await writeExport(file);
    const viewer = await context.newPage();
    await viewer.goto(pathToFileURL(file).href);
    await expect(viewer.locator('.dav-node')).not.toHaveCount(0);
    await expect(viewer.getByTestId('btn-play')).toHaveAttribute('aria-pressed', 'false');
    await expect(viewer.getByTestId('btn-motion')).toHaveAttribute('aria-pressed', 'true');
    await expect(viewer.getByTestId('btn-motion')).toBeDisabled();
    await expect(viewer.locator('.dav-packet')).toHaveCount(0);

    // A node's phase can still be inspected, parked on its rail.
    await viewer.locator('.dav-node[data-id="waf"]').click();
    await expect(viewer.locator('.dav-packet .dav-packet-label')).toHaveText('Pass ACL');
    const before = await viewer.locator('.dav-packet-dot').first().getAttribute('transform');
    await viewer.waitForTimeout(600);
    expect(await viewer.locator('.dav-packet-dot').first().getAttribute('transform')).toBe(before);

    // Exported HTML with reduced motion keeps dashed animated lines dotted in phase with resting rails.
    const dashedFile = info.outputPath('reduced-dashed.html');
    await writeExport(
      dashedFile,
      [
        'title "Reduced dashed"',
        'node a "Client"',
        'node b "Queue"',
        'node c "Worker"',
        'step "Async" {',
        '  animate a --> b : "sync"',
        '  animate b ..> c : "async"',
        '}',
      ].join('\n'),
    );
    await viewer.goto(pathToFileURL(dashedFile).href);
    const solidFlow = viewer.locator('.dav-flow[data-edge="a->b"]');
    const dashedFlow = viewer.locator('.dav-flow[data-edge="b->c"]');
    const dashedRail = viewer.locator('.dav-edge[data-id="b->c"] .dav-rail');
    await expect(solidFlow).not.toHaveAttribute('hidden', '');
    expect(await solidFlow.getAttribute('stroke-dasharray')).toBeNull();
    await expect(dashedFlow).not.toHaveAttribute('hidden', '');
    await expect(dashedFlow).toHaveAttribute('stroke-dasharray', '1 9');
    expect(await dashedFlow.getAttribute('d')).toBe(await dashedRail.getAttribute('d'));
    await context.close();
  });

  test('keeps panning with one finger where a second one taps a node', async ({
    browser,
  }, info) => {
    // A second finger set down while the first panned took the pan over: the first finger's
    // moves were dropped, and the tap selected the node under the second.
    const file = info.outputPath('touch.html');
    await writeExport(
      file,
      [
        'title "Touch"',
        'node web "Web"',
        'node api "API"',
        'node db "DB"',
        'step "S" {',
        '  animate web --> api : "GET"',
        '  animate api --> db : "SELECT"',
        '}',
      ].join('\n'),
    );
    // With motion reduced, packets show only for a node selected.
    const context = await browser.newContext({
      viewport: { width: 1000, height: 700 },
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const viewer = await context.newPage();
    await viewer.goto(pathToFileURL(file).href);
    await expect(viewer.locator('.dav-node')).toHaveCount(3);
    const cdp = await context.newCDPSession(viewer);
    /** Sets the fingers down, moves them or lifts them: [x, y, id] for each finger. */
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchEnd',
      points: Array<[number, number, number]>,
    ) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: points.map(([x, y, id]) => ({ x, y, id })),
      });
    /** A point on the node itself, whose middle may be unpainted. */
    const onNode = (id: string) =>
      viewer.evaluate((nodeId) => {
        const r = (
          document.querySelector(`.dav-node[data-id="${nodeId}"]`) as Element
        ).getBoundingClientRect();
        for (let y = Math.ceil(r.y) + 4; y < r.bottom; y += 2) {
          for (let x = Math.ceil(r.x) + 4; x < r.right; x += 2) {
            const hit = document.elementFromPoint(x, y)?.closest('[data-id]');
            if (hit?.getAttribute('data-id') === nodeId) return [x, y] as const;
          }
        }
        throw new Error(`no point on ${nodeId}`);
      }, id);
    const world = () => viewer.locator('.dav-world').getAttribute('transform');
    const box = await viewer.locator('.dav-viewport').boundingBox();
    if (!box) throw new Error('no viewport');
    const [x, y] = [box.x + 60, box.y + box.height - 80];
    await touch('touchStart', [[x, y, 1]]);
    await touch('touchMove', [[x + 10, y - 10, 1]]);
    await touch('touchMove', [[x + 30, y - 30, 1]]);
    const panned = await world();
    const [ax, ay] = await onNode('api');
    await touch('touchStart', [
      [x + 30, y - 30, 1],
      [ax, ay, 2],
    ]);
    // Lifts the second finger only.
    await touch('touchEnd', [[ax, ay, 2]]);
    await touch('touchMove', [[x + 80, y - 80, 1]]);
    await touch('touchEnd', []);
    expect(await world()).not.toBe(panned);
    await expect(viewer.locator('.dav-packet')).toHaveCount(0);
    // A tap of one finger selects.
    const [bx, by] = await onNode('api');
    await touch('touchStart', [[bx, by, 3]]);
    await touch('touchEnd', []);
    await expect(viewer.locator('.dav-packet')).not.toHaveCount(0);
    await context.close();
  });
});
