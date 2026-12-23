// Pictures to look at: two versions of a diagram side by side. `sighted` sheets name the versions
// and hold a few diagrams each, for a reviewer who knows which is which; `blind` pairs show one
// diagram each with the versions as left and right in an order that depends only on its name, for
// a judge who must not know (blind.json records which version stands left).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { svgOf } from './draw.mjs';
import { NODE_MODULES } from './paths.mjs';

/**
 * Each picture stands whole in a frame of the shape of the editor of VS Code on a full-HD screen, as the
 * preview fits it. How large a picture is seen is part of what is judged: at one width for both, a tall
 * picture stands larger than its reader sees it, and in a taller frame a wide one smaller.
 */
export const SCREEN = { width: 1572, height: 898 };

const { chromium } = createRequire(resolve(NODE_MODULES, 'x.js'))('@playwright/test');

const dataUri = (file) =>
  `data:image/svg+xml;base64,${Buffer.from(readFileSync(file, 'utf8').replace(/^<\?xml[^>]*>/, '')).toString('base64')}`;
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );

async function shoot(browser, html, width, file) {
  const page = await browser.newPage({ viewport: { width, height: 400 } });
  await page.setContent(
    `<html><body style="margin:0;background:#fff;font:15px sans-serif">${html}</body></html>`,
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
}

const pair = (left, right, w) =>
  `<div style="display:flex;gap:12px;align-items:start">${[left, right]
    .map(
      ([label, file]) =>
        `<div><div style="color:#c00;height:22px">${esc(label)}</div><img src="${dataUri(file)}" style="display:block;width:${w}px;height:${Math.round((w * SCREEN.height) / SCREEN.width)}px;object-fit:contain;background:#f8f7f2"></div>`,
    )
    .join('')}</div>`;

/** Sheets of `per` diagrams each: A on the left, B on the right, named. Returns the files. */
export async function sighted(a, b, names, dir, { per = 3, width = 900 } = {}) {
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const files = [];
  try {
    for (let i = 0; i < names.length; i += per) {
      const html = names
        .slice(i, i + per)
        .map(
          (n) =>
            `<div style="font-weight:bold;margin:10px 0 4px">${esc(n)}</div>${pair([a.version.label, svgOf(a.version, n)], [b.version.label, svgOf(b.version, n)], width)}`,
        )
        .join('');
      const file = resolve(dir, `sheet-${String(i / per).padStart(2, '0')}.png`);
      await shoot(browser, html, 2 * width + 12, file);
      files.push({ file, names: names.slice(i, i + per) });
    }
  } finally {
    await browser.close();
  }
  return files;
}

/** One picture per diagram, the versions as left and right; blind.json says which stands left. */
export async function blind(a, b, names, dir, { width = 1100 } = {}) {
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const left = {};
  try {
    for (const n of names) {
      const aLeft = createHash('sha1').update(n).digest()[0] % 2 === 0;
      left[n] = aLeft ? 'A' : 'B';
      const [l, r] = aLeft ? [a, b] : [b, a];
      await shoot(
        browser,
        pair(['left', svgOf(l.version, n)], ['right', svgOf(r.version, n)], width),
        2 * width + 12,
        resolve(dir, `${n}.png`),
      );
    }
  } finally {
    await browser.close();
  }
  writeFileSync(resolve(dir, 'blind.json'), JSON.stringify(left, null, 1));
  return left;
}
