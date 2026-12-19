// How long two versions take to lay out the same diagrams, and whether they give the same pictures to
// the byte: the layout, the still SVG and the animated SVG. A speed-up that leaves every picture as it
// was needs no judging of pictures; one that changes any is a layout change (layout-evaluation.md).
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { speedEngineOf } from './build.mjs';
import { OUT, TOOL } from './paths.mjs';

const WORKER = resolve(TOOL, 'lib/speed-worker.mjs');

/** The sizes the times are told by, in nodes. */
export const SIZES = [
  [0, 15],
  [16, 30],
  [31, 45],
  [46, 70],
  [71, Number.POSITIVE_INFINITY],
];
export const sizeLabel = ([lo, hi]) => (hi === Number.POSITIVE_INFINITY ? `${lo}+` : `${lo}–${hi}`);

const median = (xs) => {
  const s = [...xs].sort((x, y) => x - y);
  return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

const run = (args) =>
  new Promise((ok, fail) => {
    const p = spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('exit', (code) =>
      code === 0
        ? ok()
        : fail(new Error(`speed-worker ${args.slice(-2).join('/')} exited ${code}`)),
    );
  });

/**
 * Lays out `items` with versions `a` and `b` in `jobs` processes (fewer than for drawing: the times
 * are the point, and a crowded machine makes them noisy). Returns the results by diagram.
 */
export async function speed(
  a,
  b,
  items,
  { jobs = Math.min(6, Math.max(1, availableParallelism() - 2)) } = {},
) {
  const dir = resolve(OUT, 'speed', `${a.id}-${b.id}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const job = resolve(dir, 'job.json');
  writeFileSync(
    job,
    JSON.stringify({ a: await speedEngineOf(a), b: await speedEngineOf(b), items, dir }),
  );
  const n = Math.min(jobs, items.length);
  const t0 = Date.now();
  await Promise.all(Array.from({ length: n }, (_, k) => run([WORKER, job, String(k), String(n)])));
  const results = {};
  for (let k = 0; k < n; k++) {
    const part = resolve(dir, `part-${k}.json`);
    Object.assign(results, JSON.parse(readFileSync(part, 'utf8')));
    rmSync(part);
  }
  rmSync(job);
  return { dir, results, jobs: n, seconds: Math.round((Date.now() - t0) / 1000) };
}

/** The summary of a speed comparison, in Markdown. */
export function speedSummary(a, b, { results, jobs }) {
  const done = Object.entries(results).filter(([, r]) => !r.error);
  const differ = done.filter(([, r]) => r.differs.length);
  const rows = [
    ['all', 0, Number.POSITIVE_INFINITY],
    ...SIZES.map((s) => [sizeLabel(s), ...s]),
  ].map(([label, lo, hi]) => {
    const rs = done.filter(([, r]) => r.nodes >= lo && r.nodes <= hi).map(([, r]) => r);
    if (!rs.length) return null;
    const sa = rs.reduce((s, r) => s + r.a, 0);
    const sb = rs.reduce((s, r) => s + r.b, 0);
    return `| ${label} | ${rs.length} | ${median(rs.map((r) => r.a)).toFixed(0)} | ${median(rs.map((r) => r.b)).toFixed(0)} | **${(sb / sa).toFixed(3)}** | ${median(rs.map((r) => r.b / r.a)).toFixed(3)} |`;
  });
  // where B took much longer on a diagram that takes a while: worth a look, or a second run
  const slower = done
    .filter(([, r]) => r.a >= 50 && r.b > 1.2 * r.a)
    .sort((x, y) => y[1].b / y[1].a - x[1].b / x[1].a)
    .slice(0, 10);
  const errors = Object.entries(results).filter(([, r]) => r.error);
  return [
    `# Speed: ${a.label} → ${b.label}`,
    '',
    `${done.length} diagrams, each laid out once by each version in one process, in turn (${jobs} processes).`,
    '',
    differ.length
      ? `**${differ.length} differ** (layout, still SVG or animated SVG): ${differ
          .slice(0, 20)
          .map(([name, r]) => `${name} (${r.differs.join(', ')})`)
          .join(', ')}${differ.length > 20 ? ', ...' : ''}`
      : '**Every picture is the same to the byte** (layout, still SVG and animated SVG).',
    '',
    '| Nodes | Diagrams | A median ms | B median ms | B/A (sum) | B/A (median of ratios) |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.filter(Boolean),
    '',
    slower.length
      ? `B took over 1.2 times as long on: ${slower.map(([name, r]) => `${name} (${r.a.toFixed(0)} → ${r.b.toFixed(0)} ms)`).join(', ')}`
      : 'B took over 1.2 times as long on no diagram of 50 ms or more.',
    ...(errors.length
      ? ['', `Not compared: ${errors.length} (${errors[0][0]}: ${errors[0][1].error})`]
      : []),
    '',
  ].join('\n');
}
