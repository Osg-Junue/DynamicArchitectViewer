// The preview's wait for a layout, as the webview runs the search: in Chromium, in module workers made
// from blobs, with no SharedArrayBuffer, a search worker and, in versions that have them (#176 on),
// helpers joined to it by MessageChannels. Two versions run in one page, in turn, on 1, 2, ... threads,
// and every layout is checked against Node's layout of version A.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { previewEngineOf } from './build.mjs';
import { errorsOf } from './corpus.mjs';
import { NODE_MODULES, OUT } from './paths.mjs';
import { SIZES, sizeLabel } from './speed.mjs';

const { chromium } = createRequire(resolve(NODE_MODULES, 'x.js'))('@playwright/test');

const WORKER = `import * as L from 'BUNDLE';
let helpers = [];
let chain = Promise.resolve();
onmessage = ({ data }) => {
  if (data.helpers) { helpers = data.helpers; return; }
  if (data.help) { if (L.serveSearch) L.serveSearch(data.help); return; }
  if (data.up) { postMessage({ up: 1 }); return; }
  chain = chain.then(async () => {
    const doc = L.parse(data.src).document;
    const t0 = performance.now();
    const k = data.helped;
    const arranged = k > 0
      ? await L.arrangeFlowAsync(doc, {}, undefined, L.searchAhead(helpers.slice(0, k)))
      : L.arrangeFlow(doc);
    postMessage({ id: data.id, ms: performance.now() - t0, layout: JSON.stringify(arranged.picture.layout), noted: JSON.stringify(arranged.noted) });
  });
};
postMessage({ up: 1 });`;

const page = (
  most,
) => `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob: http:; connect-src http:; worker-src blob:"><script type="module">
const sets = [];
for (const which of [0, 1]) {
  const text = await (await fetch('/b' + which + '.mjs')).text();
  const url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' }));
  const wurl = URL.createObjectURL(new Blob([${JSON.stringify(WORKER)}.replace('BUNDLE', url)], { type: 'text/javascript' }));
  const make = () => new Promise((ok, fail) => { const w = new Worker(wurl, { type: 'module' }); w.onmessage = () => ok(w); w.onerror = (e) => fail(e.message); });
  const searcher = await make();
  const helpers = [];
  for (let i = 0; i < ${most - 1}; i++) helpers.push(await make());
  const ends = helpers.map((h) => { const { port1, port2 } = new MessageChannel(); h.postMessage({ help: port1 }, [port1]); return port2; });
  searcher.postMessage({ helpers: ends }, ends);
  sets.push({ searcher, helpers });
}
let id = 0;
window.rest = (which) => Promise.all(sets[which].helpers.map((h) => new Promise((r) => { h.onmessage = ({ data }) => data.up && r(); h.postMessage({ up: 1 }); }))).then(() => new Promise((r) => setTimeout(r, 30)));
window.arrange = (which, src, helped) => new Promise((ok) => {
  const mine = ++id; const t0 = performance.now();
  const { searcher } = sets[which];
  searcher.onmessage = ({ data }) => { if (data.id === mine) ok({ wait: performance.now() - t0, layout: data.layout, noted: data.noted }); };
  searcher.postMessage({ id: mine, src, helped });
});
window.ready = true;</script>`;

const median = (xs) => {
  const s = [...xs].sort((x, y) => x - y);
  return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

/**
 * Waits for the layout of each of `items` with versions `a` and `b`, on each number of `threads`,
 * `reps` times, the order of versions and thread counts turning from one diagram to the next.
 */
export async function preview(a, b, items, { threads = [1, 2], reps = 1 } = {}) {
  const engines = [await previewEngineOf(a), await previewEngineOf(b)];
  const codes = engines.map((e) => readFileSync(e.file, 'utf8'));
  const L = await import(pathToFileURL(engines[0].file).href);
  const most = Math.max(...threads);
  const srv = createServer((q, r) => {
    const m = /^\/b([01])\.mjs$/.exec(q.url);
    r.setHeader('content-type', m ? 'text/javascript' : 'text/html; charset=utf-8');
    r.end(m ? codes[+m[1]] : page(most));
  }).listen(0, '127.0.0.1');
  await new Promise((r) => srv.once('listening', r));
  const browser = await chromium.launch();
  const p = await browser.newPage();
  p.on('pageerror', (e) => console.log('page error', e.message));
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);
  await p.waitForFunction(() => window.ready, null, { timeout: 60000 });
  // a version without helpers is run on one thread only
  const runs = [0, 1].flatMap((w) =>
    threads.filter((t) => t === 1 || engines[w].ahead).map((t) => [w, t]),
  );
  const arrange = (w, src, t) =>
    p.evaluate(([w, s, k]) => window.arrange(w, s, k), [w, src, t - 1]);
  for (const it of items.slice(0, 3))
    for (const [w, t] of runs) await arrange(w, readFileSync(it.file, 'utf8'), t);
  const rows = [];
  for (const [i, it] of items.entries()) {
    const src = readFileSync(it.file, 'utf8');
    const r = L.parse(src);
    if (errorsOf(r).length) continue;
    const node = (({ picture, noted }) => ({
      layout: JSON.stringify(picture.layout),
      noted: JSON.stringify(noted),
    }))(L.arrangeFlow(r.document));
    const row = {
      name: it.name,
      nodes: r.document.nodes.length,
      t: [{}, {}],
      differs: [],
      strays: [],
    };
    // What the search of each version noted (its rounds, tries and drawings): A's as Node notes it,
    // B's as its first run does. A layout can be the same and the search that came to it another.
    const went = [node.noted, undefined];
    for (let rep = 0; rep < reps; rep++) {
      for (let j = 0; j < runs.length; j++) {
        const [w, t] = runs[(i + rep + j) % runs.length];
        await p.evaluate((w) => window.rest(w), w);
        const got = await arrange(w, src, t);
        row.t[w][t] ??= [];
        row.t[w][t].push(got.wait);
        const at = `${w ? 'B' : 'A'} on ${t}`;
        if (got.layout !== node.layout) row.differs.push(at);
        went[w] ??= got.noted;
        if (got.noted !== went[w]) row.strays.push(at);
      }
    }
    row.other = went[1] !== node.noted;
    rows.push(row);
  }
  await browser.close();
  srv.close();
  const dir = resolve(OUT, 'preview', `${a.id}-${b.id}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'results.json'), JSON.stringify(rows));
  return { dir, rows, runs, engines };
}

/** The summary of a preview comparison, in Markdown. */
export function previewSummary(a, b, { rows, runs }) {
  const ms = (r, w, t) => median(r.t[w][t]);
  const threadsOf = (w) => runs.filter(([x]) => x === w).map(([, t]) => t);
  const differ = rows.filter((r) => r.differs.length);
  const stray = rows.filter((r) => r.strays.length);
  const other = rows.filter((r) => r.other);
  const named = (list, of) =>
    list
      .slice(0, 20)
      .map((r) => `${r.name} (${of(r).join(', ')})`)
      .join(', ');
  const lines = [
    `# Preview: ${a.label} → ${b.label}`,
    '',
    `${rows.length} diagrams in Chromium, as the webview runs the search (workers from blobs, no SharedArrayBuffer).`,
    '',
    differ.length
      ? `**${differ.length} differ** from Node's layout of A: ${named(differ, (r) => r.differs)}`
      : "**Every layout is the same as Node's layout of A**, on every thread count.",
    '',
    stray.length
      ? `**In ${stray.length} a version searched another way on some thread count** (what its search noted differs: A's from Node's, B's from its first run's): ${named(stray, (r) => r.strays)}`
      : 'What a search noted (its rounds, tries and drawings) is the same on every thread count of a version.',
    ...(other.length
      ? [
          `B came to ${other.length} of these ${rows.length} layouts by another search than A (what it noted differs): a change of the search itself, not only of its speed.`,
        ]
      : []),
    '',
  ];
  const head = ['Nodes', 'Diagrams', 'A ms (1)', 'B ms (1)', 'B/A on 1'];
  for (const w of [0, 1])
    for (const t of threadsOf(w).filter((t) => t > 1))
      head.push(`${w ? 'B' : 'A'}: ${t} vs 1 (sum)`, `${w ? 'B' : 'A'}: slower on ${t}`);
  lines.push(`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`);
  for (const [label, lo, hi] of [
    ['all', 0, Number.POSITIVE_INFINITY],
    ...SIZES.map((s) => [sizeLabel(s), ...s]),
  ]) {
    const rs = rows.filter((r) => r.nodes >= lo && r.nodes <= hi);
    if (!rs.length) continue;
    const sum = (w, t) => rs.reduce((s, r) => s + ms(r, w, t), 0);
    const cells = [
      label,
      rs.length,
      median(rs.map((r) => ms(r, 0, 1))).toFixed(0),
      median(rs.map((r) => ms(r, 1, 1))).toFixed(0),
      (sum(1, 1) / sum(0, 1)).toFixed(3),
    ];
    for (const w of [0, 1])
      for (const t of threadsOf(w).filter((t) => t > 1))
        cells.push(
          (sum(w, t) / sum(w, 1)).toFixed(3),
          rs.filter((r) => ms(r, w, t) > ms(r, w, 1)).length,
        );
    lines.push(`| ${cells.join(' | ')} |`);
  }
  lines.push(
    '',
    '"slower on n": diagrams that waited longer on n threads than on one (under 30 ms, mostly noise).',
    '',
  );
  return lines.join('\n');
}
