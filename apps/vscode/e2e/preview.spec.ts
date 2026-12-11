import { readFile } from 'node:fs/promises';
import { expect, type Page, test } from '@playwright/test';
import {
  INITIAL_DOC_ELEMENT_ID,
  serializeInitialDoc,
  type WebviewToHostMessage,
} from '../src/protocol/messages';
import {
  choose,
  chosen,
  EVENT_DRIVEN_DSL,
  openWebview,
  postedMessages,
  sendCursor,
  sendDsl,
  watchErrors,
} from './helpers';

test.describe('the preview', () => {
  test('renders the sample diagram in the shared player with top step dropdown and playback controls', async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await openWebview(page);
    await expect(page.locator('.dav-node')).not.toHaveCount(0);
    await expect(page.locator('.dav-title')).toHaveText(/AWS/);

    // Playback controls (step list as the title, the play button and its menu, speed) are in the top toolbar
    const topStepSelect = page.locator('header.toolbar [data-testid="select-step"]');
    const topPlayBtn = page.locator('header.toolbar [data-testid="btn-play"]');
    const topModeBtn = page.locator('header.toolbar [data-testid="btn-play-mode"]');
    await expect(topStepSelect).toBeVisible();
    await expect(topPlayBtn).toBeVisible();
    await expect(topModeBtn).toBeVisible();
    await expect(topPlayBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(topPlayBtn).toHaveAttribute('aria-label', 'Play this step');

    // Zoom percentage, icon Fit button, and Follow Animation icon button are mounted inside the diagram canvas viewport corner
    await expect(
      page.locator('main.dav-viewport [data-testid="canvas-zoom-controls"]'),
    ).toBeVisible();
    const fitBtn = page.locator('main.dav-viewport [data-testid="btn-zoom-fit"]');
    const followBtn = page.locator('main.dav-viewport [data-testid="btn-follow-anim"]');
    await expect(fitBtn.locator('svg')).toBeVisible();
    await expect(followBtn.locator('svg')).toBeVisible();
    await expect(followBtn).toHaveAttribute('aria-pressed', 'false');

    // Steps open framed on their focus. Follow Animation zooms onto the active animation,
    // and Fit leaves follow mode and zooms out to the whole diagram.
    const scaleOf = (transform: string | null) =>
      Number(/scale\(([\d.]+)\)/.exec(transform ?? '')?.[1]);
    const initialTransform = await page.locator('.dav-world').getAttribute('transform');
    await followBtn.click();
    await expect(followBtn).toHaveAttribute('aria-pressed', 'true');
    const focusedTransform = await page.locator('.dav-world').getAttribute('transform');
    expect(focusedTransform).not.toBe(initialTransform);
    await fitBtn.click();
    await expect(followBtn).toHaveAttribute('aria-pressed', 'false');
    expect(scaleOf(await page.locator('.dav-world').getAttribute('transform'))).toBeLessThan(
      scaleOf(initialTransform),
    );

    // Step narrative (title + description) is in the same bar, above the canvas viewport
    await expect(page.getByTestId('btn-open-help').locator('svg')).toBeVisible();
    await expect(page.getByTestId('btn-open-help')).toHaveText('');
    await expect(page.locator('header.toolbar .dav-step-desc')).not.toBeEmpty();
    await expect(page.locator('header.toolbar .dav-step-title')).toContainText('Step 1 / 4');
    await expect(page.locator('.dav-packet .dav-packet-callout')).toHaveCount(1);
    await expect(page.locator('.dav-packet .dav-packet-label')).toHaveText('GET /products');
    await expect(page.locator('.dav-packet .dav-packet-desc').first()).toContainText(
      'The browser sends',
    );

    // Clicking a node on the canvas repeats that node's animation phase
    await page.locator('.dav-node[data-id="waf"]').click();
    await expect(page.locator('.dav-packet .dav-packet-label')).toHaveText('Pass ACL');

    await choose(page, 'select-step', '2');
    await expect(page.locator('.dav-step-title')).toContainText('Step 3 / 4');
    await expect(page.locator('.dav-packet .dav-packet-label').first()).toHaveText(
      'INSERT INTO orders',
    );
    await expect(page.locator('.dav-packet .dav-packet-desc').first()).toBeVisible();

    // The play button says what it plays; a mode chosen during playback carries on in that mode
    await expect(topPlayBtn).toHaveText('');
    await expect(topPlayBtn.locator('svg polygon')).toHaveCount(1);
    await expect(topPlayBtn).toHaveAttribute('aria-label', 'Play this step');

    await topPlayBtn.click();
    await expect(topPlayBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(topPlayBtn).toHaveAttribute('aria-label', 'Pause');

    await topModeBtn.click();
    await page.getByTestId('play-mode-all').click();
    await expect(topPlayBtn).toHaveAttribute('aria-pressed', 'true');

    // The play button pauses whatever plays, and then offers the current step again.
    await topPlayBtn.click();
    await expect(topPlayBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(topPlayBtn).toHaveAttribute('aria-label', 'Play this step');

    // Global keyboard shortcuts work from document.body and sync the top step dropdown
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.dav-step-title')).toContainText('Step 4 / 4');
    await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', '3');
    await page.keyboard.press('Alt+ArrowLeft');
    await expect(page.locator('.dav-step-title')).toContainText('Step 4 / 4');
    await page.keyboard.press('Home');
    await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', 'overview');
    await expect(page.locator('.dav-step-title')).toHaveText('Overview');

    expect(errors).toEqual([]);
  });

  test('updates the preview when the document changes', async ({ page }) => {
    const errors = watchErrors(page);
    await openWebview(page);
    await expect(page.locator('.dav-node')).not.toHaveCount(0);
    await sendDsl(page, 'dav 1\ntitle "Typed"\nnode a [icon: databse]\nnode b\na --> b');
    await expect(page.locator('.dav-title')).toHaveText('Typed');
    await expect(page.locator('.dav-node')).toHaveCount(2);

    // Diagram with 0 steps disables playback transport controls and keeps play buttons unpressed
    await expect(page.getByTestId('btn-play')).toBeDisabled();
    await expect(page.getByTestId('btn-play')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByTestId('btn-play-mode')).toBeDisabled();
    await expect(page.getByTestId('select-speed')).toBeDisabled();
    await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', 'overview');

    await sendDsl(
      page,
      'dav 1\ntitle "Clean"\ngroup g {\n  node a "A" [icon: database]\n  node b\n}\na --> b\n',
    );
    await expect(page.locator('.dav-title')).toHaveText('Clean');
    await expect(page.locator('.dav-group[data-id="g"]')).not.toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('draws code in a monospaced font, and the rest in the font of the interface', async ({
    page,
  }) => {
    // What VS Code gives a webview on Windows.
    await page.addInitScript(() => {
      const set = () => {
        const root = document.documentElement.style;
        root.setProperty('--vscode-font-family', '"Segoe WPC", "Segoe UI", sans-serif');
        root.setProperty('--vscode-editor-font-family', "Consolas, 'Courier New', monospace");
      };
      if (document.documentElement) set();
      else document.addEventListener('DOMContentLoaded', set);
    });
    await openWebview(
      page,
      [
        'dav 1',
        'node a "A"',
        'node b "B"',
        'a --> b : "x"',
        'step "S" {',
        '  animate a --> b : "Label" [desc: "A description"] {',
        '    code text "Title" ```',
        '      iiiiiiiiiiiiiiiiiiii',
        '      WWWWWWWWWWWWWWWWWWWW',
        '    ```',
        '  }',
        '}',
        '',
      ].join('\n'),
    );
    const lines = page.locator('.dav-packet-code-line');
    await expect(lines).toHaveCount(2);
    const fontOf = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await fontOf('.dav-packet-code-line')).toContain('monospace');
    expect(await fontOf('.dav-packet-code-head')).toContain('monospace');
    expect(await fontOf('.dav-packet-desc')).toContain('Segoe');
    // Twenty of the narrowest letter are as long as twenty of the widest.
    const lengths = await lines.evaluateAll((els) =>
      els.map((el) => (el as SVGTextElement).getComputedTextLength()),
    );
    expect(lengths[0]).toBeCloseTo(lengths[1] ?? 0, 1);
  });

  test('makes a callout as wide as its text is drawn, whatever the font', async ({ page }) => {
    await openWebview(
      page,
      [
        'dav 1',
        'node a "A"',
        'node b "B"',
        'a --> b : "x"',
        'step "S" {',
        '  animate a --> b : "INSERT" [desc: "The order transaction commits on the primary in AZ-a"] {',
        '    code sql ```',
        '      SELECT 1;',
        '    ```',
        '  }',
        '}',
        '',
      ].join('\n'),
    );
    await expect(page.locator('.dav-packet-desc')).toHaveCount(1);
    // From the end of the description, which is the widest thing here, to the edge of the
    // callout: its padding of 16 and a little room, not the fifth an estimate has to leave.
    const gap = await page.locator('.dav-packet-callout').evaluate((callout) => {
      const bubble = (callout.querySelector('.dav-packet-bubble') as SVGGraphicsElement).getBBox();
      const desc = callout.querySelector('.dav-packet-desc') as SVGTextElement;
      return (
        bubble.x + bubble.width - (Number(desc.getAttribute('x')) + desc.getComputedTextLength())
      );
    });
    expect(gap).toBeGreaterThan(16);
    expect(gap).toBeLessThan(30);
  });

  test('adapts color names to the theme', async ({ page }) => {
    await openWebview(page, 'dav 1\nnode named "N" [color: yellow]\n');
    const strokeOf = (id: string) =>
      page
        .locator(`.dav-node[data-id="${id}"] .dav-station`)
        .evaluate((el) => getComputedStyle(el).stroke);

    await page.emulateMedia({ colorScheme: 'dark' });
    const darkNamed = await strokeOf('named');

    await page.emulateMedia({ colorScheme: 'light' });
    expect(await strokeOf('named')).not.toBe(darkNamed);
  });

  test('communicates with VS Code Extension Host via acquireVsCodeApi protocol', async ({
    page,
  }) => {
    const dsl =
      'dav 1\ntitle "From VS Code"\nnode api "API"\nnode db "DB"\napi --> db\nstep "S1" {\n  focus api\n}\nstep "S2" {\n  focus db\n}\n';
    await openWebview(page, dsl);
    expect((await postedMessages(page)).some((m) => m.type === 'ready')).toBe(true);

    await expect(page.locator('.dav-title')).toHaveText('From VS Code');
    await expect(page.locator('.dav-node')).toHaveCount(2);

    // Simulate Extension Host sending `cursorMoved` on `node api` -> highlights node
    const apiOffset = dsl.indexOf('node api') + 5;
    await sendCursor(page, apiOffset);
    await expect(page.locator('.editor-cursor-highlight')).toHaveCount(1);

    // Simulate Extension Host sending `cursorMoved` inside `step "S2"` -> switches player and top dropdown to step 2
    const s2Offset = dsl.indexOf('focus db') + 2;
    await sendCursor(page, s2Offset);
    await expect(page.locator('.dav-step-title')).toContainText('Step 2 / 2');
    await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', '1');

    // A cursor move within the same step must not rebuild the scene (which restarts animations)
    await page.locator('.dav-scene').evaluate((el) => el.setAttribute('data-marker', 'kept'));
    await sendCursor(page, s2Offset + 1);
    await page.waitForTimeout(50);
    await expect(page.locator('.dav-scene')).toHaveAttribute('data-marker', 'kept');

    // Double-clicking a canvas node posts `revealRange` to Extension Host
    await page.locator('.dav-node[data-id="api"]').dblclick();
    const revealMsg = (await postedMessages(page)).filter((m) => m.type === 'revealRange').pop();
    expect(revealMsg?.from).toBe(dsl.indexOf('node api "API"'));

    // The Export menu posts the picked format to Extension Host
    const exportBtn = page.getByTestId('btn-export');
    await exportBtn.click();
    await expect(exportBtn).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('menuitem')).toHaveCount(4);
    // The range comes first: every step, or the one the preview shows
    await expect(page.getByTestId('export-scope-all')).toBeFocused();
    await expect(page.getByTestId('export-scope-all')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByTestId('export-scope-step')).toHaveText('This step: 2. S2');
    await page.getByTestId('export-html').click();
    await expect(page.getByRole('menu')).toBeHidden();
    expect((await postedMessages(page)).some((m) => m.type === 'exportHtml')).toBe(true);

    // Keyboard: arrows move through the range and the formats, Enter picks one, Escape closes
    await exportBtn.focus();
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
    await expect(page.getByTestId('export-svg-animated')).toBeFocused();
    await page.keyboard.press('Enter');
    await exportBtn.click();
    await page.getByTestId('export-svg-whole').click();

    // One step: picking it keeps the menu open, and S2 has nothing to animate or to make HTML of
    await exportBtn.click();
    await page.getByTestId('export-scope-step').click();
    await expect(page.getByTestId('export-scope-step')).toHaveAttribute('aria-checked', 'true');
    await expect(page.getByRole('menu')).toBeVisible();
    await expect(page.getByTestId('export-html')).toBeDisabled();
    await expect(page.getByTestId('export-svg-animated')).toBeDisabled();
    await expect(page.getByTestId('export-svg-whole')).toBeDisabled();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    const svgMessages = (await postedMessages(page)).filter((m) => m.type === 'exportSvg');
    expect(svgMessages.map((m) => [m.animate, m.camera, m.step])).toEqual([
      [true, 'follow', null],
      [true, 'whole', null],
      [false, 'follow', 1],
    ]);
    // The range stays chosen while the same step shows
    await exportBtn.click();
    await expect(page.getByTestId('export-scope-step')).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
    await expect(exportBtn).toBeFocused();
    await expect(page.locator('.dav-step-title')).toContainText('Step 2 / 2');

    // A click elsewhere closes it without exporting
    await exportBtn.click();
    await page.locator('.dav-viewport').click({ position: { x: 5, y: 5 } });
    await expect(page.getByRole('menu')).toBeHidden();
    expect((await postedMessages(page)).filter((m) => m.type.startsWith('export'))).toHaveLength(4);
  });

  for (const [lang, nav, close] of [
    ['ja', '診断メッセージ', '閉じる'],
    ['en', 'Diagnostics', 'Close'],
  ]) {
    test(`shows the documentation in the display language: ${lang}`, async ({ page }) => {
      // The extension host writes the VS Code display language into <html lang>.
      await page.route(/\/$/, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/<html[^>]*>/, `<html lang="${lang}">`);
        await route.fulfill({ response, body });
      });
      await openWebview(page);
      await page.getByTestId('btn-open-help').click();
      await expect(page.getByTestId('doc-nav-diagnostics')).toHaveText(nav as string);
      await expect(page.getByTestId('help-close-btn')).toHaveText(close as string);
    });
  }

  test('boots from inline CSS and document with one script fetch, skips duplicate ready render, and lazy-loads HelpModal without loading the script twice', async ({
    page,
  }) => {
    const errors = watchErrors(page);
    const webviewCss = await readFile(
      new URL('../dist/webview/assets/webview.css', import.meta.url),
      'utf8',
    );
    const initialDsl = [
      'dav 1',
      'title "Cold </script> Boot"',
      'node api "API </script>"',
      'node db "DB"',
      'api --> db : "SQL"',
      'step "Run" {',
      '  animate api --> db : "Query"',
      '}',
      '',
    ].join('\n');
    const nonce = '0123456789abcdef0123456789abcdef';
    const csp = [
      "default-src 'none'",
      "img-src 'self' data:",
      `style-src 'nonce-${nonce}' 'self'`,
      `script-src 'nonce-${nonce}' 'self'`,
    ].join('; ');
    const initialJson = serializeInitialDoc({
      uri: 'file:///cold.dav',
      dsl: initialDsl,
      version: 7,
    });
    const inlineHtml = [
      '<!DOCTYPE html>',
      '<html lang="en">',
      '<head>',
      '<meta charset="UTF-8">',
      `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      `<style nonce="${nonce}">${webviewCss}</style>`,
      '<title>DynamicArchitectViewer</title>',
      '</head>',
      '<body>',
      '<div id="root"></div>',
      `<script id="${INITIAL_DOC_ELEMENT_ID}" type="application/json">${initialJson}</script>`,
      `<script nonce="${nonce}" type="module" src="/assets/webview.js"></script>`,
      '</body>',
      '</html>',
    ].join('\n');

    const requestedPaths: string[] = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (url.pathname !== '/favicon.ico') requestedPaths.push(url.pathname);
    });

    await page.route('**/inline-cold-start', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'text/html; charset=utf-8',
        headers: { 'content-security-policy': csp },
        body: inlineHtml,
      });
    });

    // Host does NOT reply to `ready` with `docChanged` when initial doc is up to date.
    await page.addInitScript(() => {
      const posted: WebviewToHostMessage[] = [];
      (window as unknown as { __posted: WebviewToHostMessage[] }).__posted = posted;
      window.acquireVsCodeApi = () => ({
        postMessage(message) {
          posted.push(message);
        },
      });
    });

    await page.goto('/inline-cold-start');
    await expect(page.locator('.dav-node')).toHaveCount(2);
    await expect(page.locator('.dav-title')).toHaveText('Cold </script> Boot');
    await expect(page.locator('.dav-step-title')).toContainText('Step 1 / 1');

    // Cold boot fetched only the script (no stylesheet) and posted versioned ready.
    expect(requestedPaths).toEqual(['/inline-cold-start', '/assets/webview.js']);
    expect(await postedMessages(page)).toEqual([
      { type: 'ready', uri: 'file:///cold.dav', version: 7 },
    ]);

    // SVG url(#dav-arrow) fragment marker resolves without <base href> breakage.
    await expect(page.locator('defs marker#dav-arrow')).toHaveCount(1);
    await expect(page.locator('.dav-edge path[marker-end="url(#dav-arrow)"]')).toHaveCount(1);

    // Duplicate (uri, version) docChanged does not re-render; newer version updates cleanly.
    await page.locator('.dav-node[data-id="api"]').evaluate((el) => {
      el.setAttribute('data-boot-marker', 'kept');
    });
    await page.evaluate((dsl) => {
      window.postMessage({ type: 'docChanged', dsl, uri: 'file:///cold.dav', version: 7 }, '*');
    }, initialDsl);
    await expect(page.locator('.dav-node[data-id="api"]')).toHaveAttribute(
      'data-boot-marker',
      'kept',
    );

    const nextDsl = initialDsl.replace('Cold </script> Boot', 'Warm Update');
    await page.evaluate((dsl) => {
      window.postMessage({ type: 'docChanged', dsl, uri: 'file:///cold.dav', version: 8 }, '*');
    }, nextDsl);
    await expect(page.locator('.dav-title')).toHaveText('Warm Update');

    // Clicking Help lazy-loads HelpModal.js, which shares the script already loaded.
    await page.getByTestId('btn-open-help').click();
    const dialog = page.getByTestId('help-dialog');
    await expect(dialog).toBeVisible();
    expect(requestedPaths).toEqual([
      '/inline-cold-start',
      '/assets/webview.js',
      '/assets/HelpModal.js',
    ]);
    await expect(page.locator('#root > .shell')).toHaveCount(1);

    await page.getByTestId('doc-nav-prompt').click();
    await page.getByTestId('chk-include-current-dsl').check();
    await expect(page.getByTestId('ai-prompt-textarea')).toHaveValue(/Warm Update/);

    expect(errors).toEqual([]);
  });
});

test('follow mode keeps a single animation loop', async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window);
    const counter = { callbacks: 0, uncounted: original };
    (window as unknown as { __raf: typeof counter }).__raf = counter;
    window.requestAnimationFrame = (callback) =>
      original((time) => {
        counter.callbacks++;
        callback(time);
      });
  });
  await openWebview(page);
  await expect(page.locator('.dav-node')).not.toHaveCount(0);
  await page.getByTestId('btn-follow-anim').click();
  await choose(page, 'select-speed', '2');
  await page.locator('header.toolbar').getByTestId('btn-play').click();
  await page.waitForTimeout(4500);

  const perFrame = await page.evaluate(async () => {
    const counter = (
      window as unknown as {
        __raf: { callbacks: number; uncounted: typeof requestAnimationFrame };
      }
    ).__raf;
    const before = counter.callbacks;
    let frames = 0;
    await new Promise<void>((done) => {
      const step = () => {
        if (++frames === 30) done();
        else counter.uncounted(step);
      };
      counter.uncounted(step);
    });
    return (counter.callbacks - before) / frames;
  });
  expect(perFrame).toBeLessThan(1.5);
});

test('pause freezes the packet and play continues from the same place', async ({ page }) => {
  await openWebview(page);
  const play = page.locator('header.toolbar').getByTestId('btn-play');
  await expect(page.locator('.dav-packet')).not.toHaveCount(0);
  await play.click();
  await page.waitForTimeout(500);

  await play.click();
  await expect(play).toHaveAttribute('aria-label', 'Play this step');
  const dot = page.locator('.dav-packet-dot').first();
  const label = await page.locator('.dav-packet-label').first().textContent();
  const frozen = await dot.getAttribute('transform');
  await page.waitForTimeout(500);
  expect(await dot.getAttribute('transform')).toBe(frozen);

  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => dot.getAttribute('transform')).not.toBe(frozen);
  expect(await page.locator('.dav-packet-label').first().textContent()).toBe(label);
});

test('Play step only reads as playing while there is something to play', async ({ page }) => {
  await openWebview(page);
  await expect(page.locator('.dav-node')).not.toHaveCount(0);
  const play = page.locator('header.toolbar').getByTestId('btn-play');
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
  await choose(page, 'select-step', 'overview');
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await choose(page, 'select-step', '1');
  await expect(play).toHaveAttribute('aria-pressed', 'true');
});

test('a choice in the menu beside the play button plays at once', async ({ page }) => {
  await openWebview(page);
  const play = page.locator('header.toolbar').getByTestId('btn-play');
  const arrow = page.locator('header.toolbar').getByTestId('btn-play-mode');
  await expect(play).toHaveAttribute('aria-pressed', 'false');

  // The two parts light up as one button, and the part under the pointer once more on top.
  const split = page.locator('header.toolbar .dav-split');
  const background = (el: Element) => getComputedStyle(el).backgroundColor;
  const unlit = await split.evaluate(background);
  const clear = await play.evaluate(background);
  await play.hover();
  const lit = await split.evaluate(background);
  expect(lit).not.toBe(unlit);
  const partLit = await play.evaluate(background);
  expect(partLit).not.toBe(clear);
  expect(await arrow.evaluate(background)).toBe(clear);
  await arrow.hover();
  expect(await split.evaluate(background)).toBe(lit);
  expect(await arrow.evaluate(background)).toBe(partLit);
  expect(await play.evaluate(background)).toBe(clear);

  await arrow.click();
  await expect(arrow).toHaveAttribute('aria-expanded', 'true');
  // Plain actions, the current step first: no check marks.
  await expect(page.getByRole('menuitem')).toHaveText(['Play this step', 'Play all steps']);
  await expect(page.getByTestId('play-mode-step')).toBeFocused();

  // The menu is as wide as its longest item.
  const overflow = await page.locator('header.toolbar .dav-split .dav-menu').evaluate((menu) => {
    const box = menu.getBoundingClientRect();
    return [...menu.querySelectorAll('.dav-btn')].map(
      (item) => item.getBoundingClientRect().right - box.right,
    );
  });
  for (const px of overflow) expect(px).toBeLessThanOrEqual(0);

  // The menu keeps the arrow keys to itself, and Escape gives the focus back to the arrow.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(arrow).toBeFocused();
  await expect(arrow).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.dav-step-title')).toContainText('Step 1 / 4');
  await expect(play).toHaveAttribute('aria-pressed', 'false');

  // Choosing plays at once; the play button pauses it, and plays the current step after that.
  await arrow.click();
  await page.getByTestId('play-mode-all').click();
  await expect(page.getByTestId('play-mode-all')).toBeHidden();
  await expect(play).toHaveAttribute('aria-pressed', 'true');

  // While it plays, the whole keeps the pressed color under the pointer, and the part under it
  // is lit in the pressed color too, not in the hover color.
  await page.mouse.move(5, 400);
  const pressedWhole = await split.evaluate(background);
  await play.hover();
  expect(await split.evaluate(background)).toBe(pressedWhole);
  const pressedPart = await play.evaluate(background);
  expect(pressedPart).not.toBe(partLit);
  expect(pressedPart).not.toBe(clear);
  await arrow.hover();
  expect(await arrow.evaluate(background)).toBe(pressedPart);
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
  await expect(play).toHaveAttribute('aria-label', 'Play this step');
  await play.click();
  await expect(play).toHaveAttribute('aria-pressed', 'true');
});

test('previous and next fill the bar beside the title', async ({ page }) => {
  await openWebview(page);
  const head = await page.locator('header.toolbar .dav-step-head').boundingBox();
  for (const id of ['btn-prev-step', 'btn-next-step']) {
    const box = await page.getByTestId(id).boundingBox();
    if (!head || !box) throw new Error('missing box');
    expect(box.height).toBeCloseTo(head.height, 0);
    expect(box.width).toBeGreaterThanOrEqual(22);
  }
  await page.getByTestId('btn-next-step').click({ position: { x: 4, y: 3 } });
  await expect(page.locator('.dav-step-title')).toContainText('Step 2 / 4');
});

test('every control of the bar follows the same states', async ({ page }) => {
  await openWebview(page);
  // The webview's own stylesheet outlines a focused select, in a layer of its own as VS Code does.
  await page.addStyleTag({
    content: '@layer vscode-default { select:focus { outline: 1px solid rgb(255, 0, 0); } }',
  });
  const background = (el: Element) => getComputedStyle(el).backgroundColor;
  const outline = (el: Element) => getComputedStyle(el).outlineStyle;

  // A mouse choice leaves no outline on a dropdown, as on a button; after keyboard input the focus
  // ring comes back.
  const speed = page.getByTestId('select-speed');
  await choose(page, 'select-speed', '0.5');
  expect(await speed.evaluate(outline)).toBe('none');
  await page.getByTestId('btn-motion').focus();
  await page.keyboard.press('Tab');
  await expect(speed).toBeFocused();
  expect(await speed.evaluate(outline)).toBe('solid');
  expect(await speed.evaluate((el) => getComputedStyle(el).outlineColor)).not.toBe(
    'rgb(255, 0, 0)',
  );
  await page.getByTestId('btn-play').click();
  expect(await page.getByTestId('btn-play').evaluate(outline)).toBe('none');

  // On is the same color for the play button while it plays and for the stop button while stopped.
  await page.mouse.move(5, 400);
  const playing = await page.locator('header.toolbar .dav-split').evaluate(background);
  await page.getByTestId('btn-motion').click();
  await page.mouse.move(5, 400);
  await expect(page.getByTestId('btn-motion')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.getByTestId('btn-motion').evaluate(background)).toBe(playing);

  // Under the pointer a button that is on deepens, as the play button does.
  await page.getByTestId('btn-motion').hover();
  expect(
    await page.getByTestId('btn-motion').evaluate((el) => getComputedStyle(el).backgroundImage),
  ).not.toBe('none');

  // An open menu keeps its button lit, for Export as for the arrow.
  const exportBtn = page.getByTestId('btn-export');
  const idle = await exportBtn.evaluate(background);
  await exportBtn.click();
  await page.mouse.move(5, 400);
  expect(await exportBtn.evaluate(background)).not.toBe(idle);
  await page.keyboard.press('Escape');
});

test('a move inside one zone shows the zone by its name alone', async ({ page }) => {
  await openWebview(page);
  // Step 2 of the sample starts inside the VPC: from the load balancer to the API.
  await choose(page, 'select-step', '1');
  const hud = page.getByTestId('zone-hud');
  await expect(hud).toHaveText('Production VPC (us-east-1)');
  await expect(hud.locator('.dav-zone-line')).toHaveCount(0);
});

test('every dropdown of the bar looks and works the same', async ({ page }) => {
  await openWebview(page);
  const panel = (el: Element) => {
    const c = getComputedStyle(el);
    return [c.backgroundColor, c.borderTopColor, c.borderRadius, c.boxShadow, c.padding].join(
      ' | ',
    );
  };
  const item = (el: Element) => {
    const c = getComputedStyle(el);
    return [c.paddingLeft, c.borderRadius, c.fontSize, c.justifyContent].join(' | ');
  };
  const looks: string[] = [];
  const items: string[] = [];
  for (const [toggle, list] of [
    ['select-step', 'header.toolbar .dav-step-head .dav-menu'],
    ['btn-play-mode', 'header.toolbar .dav-split .dav-menu'],
    ['select-speed', 'header.toolbar .dav-play-group > .dav-pick .dav-menu'],
    ['btn-export', '#export-menu-list'],
  ] as const) {
    await page.getByTestId(toggle).click();
    const menu = page.locator(list);
    await expect(menu).toBeVisible();
    looks.push(await menu.evaluate(panel));
    items.push(await menu.locator('.dav-btn').first().evaluate(item));
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  }
  expect(new Set(looks).size).toBe(1);
  expect(new Set(items).size).toBe(1);

  // A choice is marked the same way in every list: the color of a button that is on.
  await page.getByTestId('btn-export').click();
  const exportChosen = await page
    .locator('[data-testid^="export-scope-"][aria-checked="true"]')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.keyboard.press('Escape');
  await page.getByTestId('select-speed').click();
  expect(
    await chosen(page, 'select-speed').evaluate((el) => getComputedStyle(el).backgroundColor),
  ).toBe(exportChosen);
  await page.keyboard.press('Escape');

  // The keys of a menu: the list opens on the current step, and Enter chooses.
  await page.getByTestId('select-step').focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByTestId('step-option-0')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(chosen(page, 'select-step')).toHaveAttribute('data-value', '1');
  await expect(page.locator('.dav-step-title')).toContainText('Step 2 / 4');
  await expect(page.getByTestId('select-step')).toBeFocused();
});

test('the bar keeps its controls in place and apart', async ({ page }) => {
  await openWebview(page);
  // The bar takes its final shape once the diagram is drawn.
  await expect(page.locator('.dav-node')).not.toHaveCount(0);
  const exportBtn = page.getByTestId('btn-export');
  const caret = page.getByTestId('select-speed').locator('svg');
  // The speed shown, and where its text is drawn.
  const shown = page.getByTestId('select-speed').locator('.dav-drop-text > .is-on');
  const textBox = () =>
    shown.evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const box = range.getBoundingClientRect();
      return { left: box.left, right: box.right, middle: Math.round((box.left + box.right) / 2) };
    });
  const before = await exportBtn.boundingBox();
  const caretBefore = await caret.boundingBox();
  const middleBefore = (await textBox()).middle;
  for (const value of ['0.5', '1.25', '2', '1']) {
    await choose(page, 'select-speed', value);
    await expect(shown).toHaveText(`${value}x`);
    // Neither the button beside it nor the speed's own caret moves, and the speed stays centered,
    // whole and clear of the caret.
    expect(await exportBtn.boundingBox()).toEqual(before);
    expect(await caret.boundingBox()).toEqual(caretBefore);
    const text = await textBox();
    expect(Math.abs(text.middle - middleBefore)).toBeLessThanOrEqual(1);
    expect(text.right).toBeLessThanOrEqual(caretBefore?.x ?? 0);
    await expect(page.getByTestId('select-speed')).toHaveAccessibleName(`${value}x`);
  }

  // In a narrow pane the title gives way: it never runs under the play buttons.
  await page.setViewportSize({ width: 560, height: 600 });
  const gap = async () => {
    const head = await page.locator('header.toolbar .dav-step-head').boundingBox();
    const pick = await page.locator('header.toolbar .dav-step-head .dav-pick').boundingBox();
    const desc = await page.locator('header.toolbar .dav-step-desc').boundingBox();
    const play = await page.locator('header.toolbar .dav-play-group').boundingBox();
    if (!head || !pick || !desc || !play) throw new Error('missing box');
    return {
      pick: head.x + head.width - (pick.x + pick.width),
      desc: head.x + head.width - (desc.x + desc.width),
      play: play.x - (head.x + head.width),
    };
  };
  const g = await gap();
  expect(g.pick).toBeGreaterThanOrEqual(0);
  expect(g.desc).toBeGreaterThanOrEqual(0);
  expect(g.play).toBeGreaterThanOrEqual(0);
});

test('switching documents discards the previous one', async ({ page }) => {
  await openWebview(
    page,
    'dav 1\ntitle "A"\nnode a\nnode b\na --> b\nstep "1" {\n focus a\n}\nstep "2" {\n focus b\n}\n',
  );
  await expect(page.locator('.dav-title')).toHaveText('A');
  await sendDsl(page, 'dav 1\ntitle "A"\nnode a', 'file:///a.dav');
  await expect(page.locator('.dav-node')).toHaveCount(1);
  // Without steps there is nothing to animate, and no step to pick
  await page.getByTestId('btn-export').click();
  await expect(page.getByTestId('export-svg-animated')).toBeDisabled();
  await expect(page.getByTestId('export-svg-whole')).toBeDisabled();
  await expect(page.getByTestId('export-scope-step')).toBeHidden();
  await expect(page.getByTestId('export-html')).toBeFocused();
  await page.keyboard.press('Escape');

  await sendDsl(page, '', 'file:///b.dav');
  await expect(page.locator('.dav-node')).toHaveCount(0);
  await expect(page.locator('.dav-title')).toHaveText('');
});

test('animation can be stopped for a still view of each step', async ({ page }) => {
  await openWebview(page);
  const motion = page.locator('header.toolbar').getByTestId('btn-motion');
  await expect(page.locator('.dav-packet')).not.toHaveCount(0);
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  await expect(motion).toHaveAttribute('aria-label', 'Stop animation');

  // Stopped: no packets, and every rail of the step is highlighted.
  await motion.click();
  await expect(motion).toHaveAttribute('aria-pressed', 'true');
  await expect(motion).toHaveAttribute('aria-label', 'Start animation');
  await expect(page.locator('.dav-packet')).toHaveCount(0);
  await expect(page.locator('.dav-flow')).not.toHaveCount(0);
  await expect(page.locator('.dav-flow[hidden]')).toHaveCount(0);
  await expect(page.locator('.dav-stop')).not.toHaveCount(0);

  // A click parks that node's phase; clicking past its last phase clears it.
  await page.locator('.dav-node[data-id="waf"]').click();
  await expect(page.locator('.dav-packet .dav-packet-label')).toHaveText('Pass ACL');
  await page.locator('.dav-node[data-id="waf"]').click();
  await expect(page.locator('.dav-packet')).toHaveCount(0);

  // It stays stopped across steps, and playing turns animation back on.
  await choose(page, 'select-step', '1');
  await expect(page.locator('.dav-step-title')).toContainText('Step 2 / 4');
  await expect(motion).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.dav-packet')).toHaveCount(0);

  await page.locator('header.toolbar').getByTestId('btn-play').click();
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.dav-packet')).not.toHaveCount(0);
});

test('zooming out by hand leaves the pace of the packets as it is, and zooming in slows them', async ({
  page,
}) => {
  await openWebview(page, EVENT_DRIVEN_DSL);
  // The first phase of step 3 is a long line, timed above the shortest a phase may last.
  const firstPhaseMs = async () => {
    await choose(page, 'select-step', '1');
    await choose(page, 'select-step', '2');
    const progress = page.locator('.dav-zone-line i').first();
    const ms = await progress.evaluate((el) => (el as HTMLElement).style.animationDuration);
    return Number.parseFloat(ms);
  };
  const framed = await firstPhaseMs();
  expect(framed).toBeGreaterThan(1000);

  for (let i = 0; i < 8; i++) await page.getByTestId('btn-zoom-out').click();
  expect(await firstPhaseMs()).toBe(framed);

  for (let i = 0; i < 12; i++) await page.getByTestId('btn-zoom-in').click();
  expect(await firstPhaseMs()).toBeGreaterThan(framed);
});

test('active mount: border zone strokes its gapped path instead of its hidden rect, and dashed zone stays dashed', async ({
  page,
}) => {
  const dsl = `title "Mounted and dashed"

node user "User" [icon: user]
group vpc "VPC" [color: blue] {
  node igw "Internet Gateway" [icon: gateway, mount: border]
  node api "Order API" [icon: api]
}
group az "Availability Zone" [border: dashed, color: green] {
  node db "Orders DB" [icon: database]
}

step "Cross zones" {
  static user --> igw
  static igw --> api
  animate api --> db : "INSERT"
}
`;
  await openWebview(page, dsl);
  const vpc = page.locator('.dav-layer-groups .dav-group[data-id="vpc"]');
  const az = page.locator('.dav-layer-groups .dav-group[data-id="az"]');
  await expect(vpc).toHaveClass(/is-zone-active/);
  await expect(az).toHaveClass(/is-zone-active/);

  const vpcPath = vpc.locator('path.dav-group-border');
  const vpcRect = vpc.locator('rect:not(.dav-group-bg)');
  await expect(vpcPath).toHaveCount(1);
  const pathState = await vpcPath.evaluate((el) => ({
    d: el.getAttribute('d') ?? '',
    inlineStroke: (el as SVGElement).style.stroke,
    strokeOpacity: getComputedStyle(el).strokeOpacity,
  }));
  expect(pathState.d.match(/\bM /g)?.length ?? 0).toBeGreaterThanOrEqual(2);
  expect(pathState.inlineStroke).not.toBe('');
  expect(pathState.strokeOpacity).toBe('1');

  const rectState = await vpcRect.evaluate((el) => ({
    attrStroke: el.getAttribute('stroke'),
    inlineStroke: (el as SVGElement).style.stroke,
    computedStroke: getComputedStyle(el).stroke,
  }));
  expect(rectState.attrStroke).toBe('none');
  expect(rectState.inlineStroke).toBe('');
  expect(rectState.computedStroke).toBe('none');

  const azRect = az.locator('rect:not(.dav-group-bg)');
  const azState = await azRect.evaluate((el) => ({
    inlineStroke: (el as SVGElement).style.stroke,
    dash: el.getAttribute('stroke-dasharray'),
  }));
  expect(azState.inlineStroke).not.toBe('');
  expect(azState.dash).toBe('7 5');
});

test('restarts the zone HUD progress bar on loop 2 in default node mode', async ({ page }) => {
  const dsl = `title "Node loop HUD"

group a "Zone A" [color: blue] {
  node x "Alpha" [icon: api]
}
group b "Zone B" [color: green] {
  node y "Beta" [icon: database]
}

step "Transfer" {
  animate x --> y : "send"
}
`;
  await openWebview(page, dsl);
  await expect(page.getByTestId('btn-play')).toHaveAttribute('aria-pressed', 'false');
  const bar = page.locator('.dav-zone-line i').first();
  await expect(bar).toBeVisible();

  // Tag loop 1's progress bar so loop 2's #updateZoneHud() rebuild is observable.
  const durationMs = await bar.evaluate((el) => {
    const htmlEl = el as HTMLElement;
    htmlEl.dataset.loop = '1';
    return Number.parseFloat(htmlEl.style.animationDuration);
  });
  expect(durationMs).toBeGreaterThanOrEqual(1000);

  // On loop 2 (after durationMs + 400 ms pause), the progress bar must rebuild and run again
  // from below 100% rather than staying frozen at 'finished'.
  await expect
    .poll(
      () =>
        page
          .locator('.dav-zone-line i')
          .first()
          .evaluate((el) => {
            const htmlEl = el as HTMLElement;
            const anim = htmlEl.getAnimations()[0];
            const currentTime =
              typeof anim?.currentTime === 'number' ? anim.currentTime : Number.POSITIVE_INFINITY;
            return {
              rebuilt: htmlEl.dataset.loop !== '1',
              playState: anim?.playState ?? '',
              restarted: currentTime < Number.parseFloat(htmlEl.style.animationDuration),
            };
          }),
      { timeout: Math.max(5000, durationMs + 3000) },
    )
    .toEqual({ rebuilt: true, playState: 'running', restarted: true });
});

/** Two steps about different nodes: the first without a description, the second with one line. */
const TWO_FRAMES_DSL = `title "Two frames"

node a "Alpha" [icon: container]
node b "Beta" [icon: container]
node c "Gamma" [icon: cache]
node d "Delta" [icon: cache]
node e "Epsilon" [icon: database]
node f "Zeta" [icon: database]

step "First" {
  focus a, b
  static a --> b
}

step "Second" {
  desc "One line about the second step."
  focus e, f
  static e --> f
}
`;

/** How many times `selector` changes while `act` runs and for `ms` after it. */
async function changesDuring(
  page: Page,
  selector: string,
  act: () => Promise<void>,
  ms = 700,
): Promise<number> {
  await page.evaluate((target) => {
    const w = window as unknown as { __changes: number; __watch?: MutationObserver };
    w.__watch?.disconnect();
    w.__changes = 0;
    w.__watch = new MutationObserver((records) => {
      w.__changes += records.length;
    });
    const el = document.querySelector(target);
    if (el) w.__watch.observe(el, { attributes: true, childList: true, characterData: true });
  }, selector);
  await act();
  await page.waitForTimeout(ms);
  return page.evaluate(() => (window as unknown as { __changes: number }).__changes);
}

test.describe('the camera', () => {
  test.beforeEach(async ({ page }) => {
    await openWebview(page, TWO_FRAMES_DSL);
    await expect(page.locator('.dav-step-title')).toContainText('1 / 2');
    await page.waitForTimeout(600);
  });

  test('glides to a step whose description takes another number of lines', async ({ page }) => {
    const next = () => page.getByTestId('btn-next-step').click();
    // A glide moves the diagram on every frame; a jump moves it once or twice.
    expect(await changesDuring(page, '.dav-world', next)).toBeGreaterThan(10);
  });

  test('frames the next step after a sideways scroll, which zooms nothing', async ({ page }) => {
    await page.locator('.dav-canvas').hover();
    await page.mouse.wheel(120, 0);
    await expect(page.locator('.dav-zoom-label')).toHaveText(/%$/);
    const next = () => page.getByTestId('btn-next-step').click();
    expect(await changesDuring(page, '.dav-world', next)).toBeGreaterThan(0);
  });

  test('leaves the zoom level as it is through a pan, and does not announce it', async ({
    page,
  }) => {
    const label = page.locator('.dav-zoom-label');
    expect(await label.getAttribute('aria-live')).toBeNull();
    const box = await page.locator('.dav-canvas').boundingBox();
    if (!box) throw new Error('no canvas');
    const pan = async () => {
      await page.mouse.move(box.x + 40, box.y + 40);
      await page.mouse.down();
      await page.mouse.move(box.x + 140, box.y + 90, { steps: 10 });
      await page.mouse.up();
    };
    expect(await changesDuring(page, '.dav-world', pan, 100)).toBeGreaterThan(5);
    expect(await changesDuring(page, '.dav-zoom-label', pan, 100)).toBe(0);
  });
});

test('keeps dashed animated arrows dashed when lit while playing and when stopped', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await openWebview(
    page,
    [
      'title "Dashed flow highlight"',
      'node a "Client" [icon: user]',
      'node b "Queue" [icon: queue]',
      'node c "Worker" [icon: server]',
      'step "Async" {',
      '  animate a --> b : "enqueue"',
      '  animate b ..> c : "deliver"',
      '}',
    ].join('\n'),
  );

  // Phase 1 plays solid `a->b`: dashed `b->c` is unlit so its flow is hidden while its resting rail stays visible.
  const solidFlow = page.locator('.dav-flow[data-edge="a->b"]');
  const dashedFlow = page.locator('.dav-flow[data-edge="b->c"]');
  const dashedRail = page.locator('.dav-edge[data-id="b->c"] .dav-rail');
  await expect(solidFlow).not.toHaveAttribute('hidden', '');
  expect(await solidFlow.getAttribute('stroke-dasharray')).toBeNull();
  await expect(dashedFlow).toHaveAttribute('stroke-dasharray', '1 9');
  await expect(dashedFlow).toHaveAttribute('hidden', '');
  await expect(dashedRail).not.toHaveAttribute('hidden', '');
  expect(await dashedFlow.getAttribute('d')).toBe(await dashedRail.getAttribute('d'));

  // Picking node `b` switches to phase 2 (`b ..> c`): dotted flow lights up directly over the resting rail.
  await page.locator('.dav-node[data-id="b"]').click();
  await expect(dashedFlow).not.toHaveAttribute('hidden', '');

  // Stopping motion lights all flows of the step: solid stays solid, dashed stays dotted in phase with its rail.
  await page.getByTestId('btn-motion').click();
  await expect(solidFlow).not.toHaveAttribute('hidden', '');
  await expect(dashedFlow).not.toHaveAttribute('hidden', '');
  await expect(dashedFlow).toHaveAttribute('stroke-dasharray', '1 9');
  expect(errors).toEqual([]);
});
