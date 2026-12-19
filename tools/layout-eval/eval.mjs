#!/usr/bin/env node
// Evaluates the layout of one version against another, as docs/maintainers/layout-evaluation.md describes,
// and its speed, as docs/maintainers/speed-evaluation.md describes.
//
//   node tools/layout-eval/eval.mjs compare <A> <B> [--corpus <dir>]... [--jobs <n>] [--no-sheets] [--lang ja|en]
//   node tools/layout-eval/eval.mjs page <A> <B> [--lang ja|en]
//   node tools/layout-eval/eval.mjs history <ref>... [--corpus <dir>]... [--jobs <n>]
//   node tools/layout-eval/eval.mjs speed <A> <B> [--corpus <dir>]... [--jobs <n>]
//   node tools/layout-eval/eval.mjs preview <A> <B> [--corpus <dir>]... [--threads 1,2] [--reps <n>] [--every <n>]
//   node tools/layout-eval/eval.mjs profile <ref> [--corpus <dir>]... [--min-nodes <n>] [--max-nodes <n>]
//
// A version is anything git names as a commit (develop, a branch, a sha, HEAD~3) or `.`, the
// working tree. Output goes to tools/layout-eval/out/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { resolveRef } from './lib/build.mjs';
import { changes, common, perDiagram, table, totals } from './lib/compare.mjs';
import { corpus, readAll } from './lib/corpus.mjs';
import { draw } from './lib/draw.mjs';
import { writePage } from './lib/page.mjs';
import { OUT } from './lib/paths.mjs';
import { preview, previewSummary } from './lib/preview.mjs';
import { profile } from './lib/profile.mjs';
import { blind, sighted } from './lib/sheets.mjs';
import { speed, speedSummary } from './lib/speed.mjs';
import { load, tally } from './lib/verdicts.mjs';

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    corpus: { type: 'string', multiple: true, default: [] },
    jobs: { type: 'string' },
    lang: { type: 'string', default: 'ja' },
    'no-sheets': { type: 'boolean', default: false },
    threads: { type: 'string', default: '1,2' },
    reps: { type: 'string', default: '1' },
    every: { type: 'string', default: '1' },
    'min-nodes': { type: 'string', default: '0' },
    'max-nodes': { type: 'string' },
  },
});
const [command, ...refs] = positionals;
const jobs = opts.jobs ? { jobs: Number(opts.jobs) } : {};
const GALLERY_SETS = ['plain', 'like'];

async function drawAll(versions) {
  const items = corpus(opts.corpus);
  const { read, skipped } = await readAll(items);
  if (skipped.length) console.log(`not read by the working tree, left out: ${skipped.length}`);
  const draws = [];
  for (const v of versions) {
    process.stdout.write(`drawing ${items.length - skipped.length} diagrams with ${v.label} ... `);
    const d = await draw(v, items, read, jobs);
    const errors = Object.values(d.results).filter((r) => r.error).length;
    console.log(`${d.seconds ?? 0} s${errors ? `, ${errors} not drawn` : ''}`);
    draws.push(d);
  }
  return draws;
}

const byNodes = (draw) => (x, y) =>
  draw.results[x].nodes - draw.results[y].nodes || (x < y ? -1 : 1);

async function compare() {
  if (refs.length !== 2) throw new Error('compare takes two versions: <A> <B>');
  const versions = refs.map(resolveRef);
  const [a, b] = await drawAll(versions);
  const dir = resolve(OUT, 'compare', `${versions[0].id}-${versions[1].id}`);
  mkdirSync(dir, { recursive: true });
  const gallery = common([a, b], GALLERY_SETS).sort(byNodes(a));
  const extra = common([a, b], ['extra']);
  const rows = totals([a, b], gallery);
  const rowsAll = extra.length ? totals([a, b], [...gallery, ...extra]) : null;
  const ch = changes(a, b, gallery);
  const per = perDiagram(a, b, gallery);
  const changed = gallery.filter((n) => ch[n] !== 'identical');
  const kinds = {};
  for (const k of Object.values(ch)) kinds[k] = (kinds[k] ?? 0) + 1;
  const state = { versions, gallery, extra: extra.length, rows, rowsAll, changes: ch, per };
  writeFileSync(resolve(dir, 'state.json'), JSON.stringify(state, null, 1));
  const md = [
    `# ${versions[0].label} → ${versions[1].label}`,
    '',
    `## The gallery (${gallery.length} pictures)`,
    '',
    table(rows),
    '',
    `Pictures: ${Object.entries(kinds)
      .map(([k, v]) => `${k} ${v}`)
      .join(', ')}`,
    ...(rowsAll
      ? [
          '',
          `## The gallery and --corpus (${gallery.length + extra.length} diagrams)`,
          '',
          table(rowsAll),
        ]
      : []),
    '',
  ].join('\n');
  writeFileSync(resolve(dir, 'summary.md'), md);
  console.log(`\n${md}`);
  if (!opts['no-sheets'] && changed.length) {
    const order = [...changed].sort(
      (x, y) => (ch[x] === 'arrangement' ? 0 : 1) - (ch[y] === 'arrangement' ? 0 : 1),
    );
    const sheets = await sighted(a, b, order, resolve(dir, 'sheets'));
    await blind(a, b, changed, resolve(dir, 'blind'));
    console.log(
      `sheets: ${sheets.length} in ${resolve(dir, 'sheets')}; blind pairs: ${changed.length} in ${resolve(dir, 'blind')}`,
    );
  }
  page(dir);
  console.log(
    `verdicts go in ${resolve(dir, 'verdicts')}/<judge>.json; then: eval.mjs page ${refs.join(' ')}`,
  );
}

function page(dirArg) {
  const dir = dirArg ?? resolve(OUT, 'compare', refs.map((r) => resolveRef(r).id).join('-'));
  if (!existsSync(resolve(dir, 'state.json')))
    throw new Error(`no comparison in ${dir}: run compare first`);
  const s = JSON.parse(readFileSync(resolve(dir, 'state.json'), 'utf8'));
  const verdicts = load(dir);
  const out = writePage({
    a: { version: s.versions[0] },
    b: { version: s.versions[1] },
    dir,
    order: s.gallery,
    changes: s.changes,
    per: s.per,
    rows: s.rows,
    verdicts,
    tallies: tally(verdicts),
    lang: opts.lang,
  });
  console.log(`page: ${resolve(out, 'index.html')}`);
}

async function history() {
  if (refs.length < 2) throw new Error('history takes two versions or more');
  const versions = refs.map(resolveRef);
  const draws = await drawAll(versions);
  const sets = opts.corpus.length ? [...GALLERY_SETS, 'extra'] : GALLERY_SETS;
  const names = common(draws, sets);
  const rows = totals(draws, names);
  const md = `# ${versions.map((v) => v.label).join(' → ')}\n\n${names.length} diagrams that every version draws\n\n${table(rows)}\n`;
  const dir = resolve(OUT, 'history');
  mkdirSync(dir, { recursive: true });
  const file = resolve(dir, `${versions.map((v) => v.id.slice(0, 7)).join('-')}.md`);
  writeFileSync(file, md);
  writeFileSync(file.replace(/\.md$/, '.json'), JSON.stringify({ versions, names, rows }, null, 1));
  console.log(`\n${md}\n${file}`);
}

async function speedCommand() {
  if (refs.length !== 2) throw new Error('speed takes two versions: <A> <B>');
  const versions = refs.map(resolveRef);
  const items = corpus(opts.corpus);
  console.log(
    `laying out ${items.length} diagrams with ${versions.map((v) => v.label).join(' and ')} ...`,
  );
  const result = await speed(...versions, items, jobs);
  const md = speedSummary(...versions, result);
  writeFileSync(resolve(result.dir, 'results.json'), JSON.stringify(result.results));
  writeFileSync(resolve(result.dir, 'summary.md'), md);
  console.log(`\n${md}\n${resolve(result.dir, 'summary.md')}`);
}

async function previewCommand() {
  if (refs.length !== 2) throw new Error('preview takes two versions: <A> <B>');
  const versions = refs.map(resolveRef);
  const every = Number(opts.every);
  const items = corpus(opts.corpus).filter((_, i) => i % every === 0);
  const threads = opts.threads.split(',').map(Number);
  console.log(
    `waiting for ${items.length} layouts in Chromium on ${threads.join(', ')} threads ...`,
  );
  const result = await preview(...versions, items, { threads, reps: Number(opts.reps) });
  const md = previewSummary(...versions, result);
  writeFileSync(resolve(result.dir, 'summary.md'), md);
  console.log(`\n${md}\n${resolve(result.dir, 'summary.md')}`);
}

async function profileCommand() {
  if (refs.length !== 1) throw new Error('profile takes one version');
  const v = resolveRef(refs[0]);
  const md = await profile(v, corpus(opts.corpus), {
    minNodes: Number(opts['min-nodes']),
    maxNodes: opts['max-nodes'] ? Number(opts['max-nodes']) : Number.POSITIVE_INFINITY,
  });
  const dir = resolve(OUT, 'profile');
  mkdirSync(dir, { recursive: true });
  const file = resolve(
    dir,
    `${v.id.slice(0, 7)}-${opts['min-nodes']}-${opts['max-nodes'] ?? 'up'}.md`,
  );
  writeFileSync(file, md);
  console.log(`\n${md}\n${file}`);
}

const commands = {
  compare,
  page: () => page(),
  history,
  speed: speedCommand,
  preview: previewCommand,
  profile: profileCommand,
};
if (!commands[command]) {
  console.error(
    'usage: eval.mjs compare <A> <B> | page <A> <B> | history <ref>... | speed <A> <B> | preview <A> <B> | profile <ref>\n(see docs/maintainers/layout-evaluation.md and speed-evaluation.md)',
  );
  process.exit(2);
}
await commands[command]();
