// Draws every diagram with the engine of one version, in parallel processes, and measures the pictures.
// Kept under out/draw/<version>/: svg/ (the gallery's pictures) and metrics.json. A commit is drawn
// once for a given set of diagrams; the working tree is drawn again each time.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { resolve } from 'node:path';
import { engineOf } from './build.mjs';
import { OUT, TOOL } from './paths.mjs';

const WORKER = resolve(TOOL, 'lib/draw-worker.mjs');

const run = (args) =>
  new Promise((ok, fail) => {
    const p = spawn(process.execPath, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('exit', (code) =>
      code === 0 ? ok() : fail(new Error(`draw-worker ${args.slice(-2).join('/')} exited ${code}`)),
    );
  });

/** { version, signature, results: { [name]: counts | { error } } } */
export async function draw(
  v,
  items,
  read,
  { jobs = Math.max(1, availableParallelism() - 2) } = {},
) {
  const dir = resolve(OUT, 'draw', v.id);
  const metrics = resolve(dir, 'metrics.json');
  // drawn again when the diagrams, how they are read, or the yardstick change
  const signature = createHash('sha1')
    .update(JSON.stringify(items.map((i) => [i.name, i.file])))
    .update(JSON.stringify(read))
    .update(readFileSync(resolve(TOOL, 'lib/meter.mjs')))
    .update(readFileSync(resolve(TOOL, 'lib/reader.mjs')))
    .digest('hex')
    .slice(0, 12);
  if (v.id !== 'worktree' && existsSync(metrics)) {
    const old = JSON.parse(readFileSync(metrics, 'utf8'));
    if (old.signature === signature) return old;
  }
  const engine = await engineOf(v);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(resolve(dir, 'svg'), { recursive: true });
  const job = resolve(dir, 'job.json');
  writeFileSync(job, JSON.stringify({ engine, items, read, dir }));
  const t0 = Date.now();
  const n = Math.min(jobs, items.length);
  await Promise.all(Array.from({ length: n }, (_, k) => run([WORKER, job, String(k), String(n)])));
  const results = {};
  for (let k = 0; k < n; k++) {
    const part = resolve(dir, `part-${k}.json`);
    Object.assign(results, JSON.parse(readFileSync(part, 'utf8')));
    rmSync(part);
  }
  rmSync(job);
  const out = {
    version: v,
    signature,
    jobs: n,
    seconds: Math.round((Date.now() - t0) / 1000),
    results,
  };
  writeFileSync(metrics, JSON.stringify(out));
  return out;
}

export const svgOf = (v, name) => resolve(OUT, 'draw', v.id, 'svg', `${name}.svg`);
