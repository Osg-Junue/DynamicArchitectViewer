// One of the processes of `draw`: the k-th of n shares of the diagrams, drawn by one engine and measured.
// Usage: node draw-worker.mjs <job.json> <k> <n>
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { errorsOf } from './corpus.mjs';
import { measure } from './meter.mjs';

/** A response `a <-- b` (`a <.. b`) written for an engine before #157 as `b --> a` (`b ..> a`). */
const toOld = (src) =>
  src.replace(
    /([A-Za-z_][\w.-]*)(\s*)<(--|\.\.)(\s*)([A-Za-z_][\w.-]*)/g,
    (_, a, s1, k, s2, b) => `${b}${s1}${k === '--' ? '-->' : '..>'}${s2}${a}`,
  );

const [jobFile, k, n] = process.argv.slice(2);
const job = JSON.parse(readFileSync(jobFile, 'utf8'));
const E = await import(pathToFileURL(job.engine).href);
const out = {};
job.items.forEach((it, i) => {
  if (i % +n !== +k) return;
  const seen = job.read[it.name];
  if (!seen) return;
  try {
    let src = readFileSync(it.file, 'utf8');
    let r = E.parse(src);
    let rewritten = false;
    if (errorsOf(r).length && /<--|<\.\./.test(src)) {
      src = toOld(src);
      r = E.parse(src);
      rewritten = true;
    }
    if (errorsOf(r).length) {
      out[it.name] = {
        set: it.set,
        error: `parse: ${errorsOf(r)[0].code ?? errorsOf(r)[0].message}`,
      };
      return;
    }
    const t0 = performance.now();
    const svg = E.exportSvg(r.document, { animate: false });
    const ms = Math.round(performance.now() - t0);
    if (it.set !== 'extra') writeFileSync(resolve(job.dir, 'svg', `${it.name}.svg`), svg);
    out[it.name] = { set: it.set, rewritten, ms, ...measure(svg, seen) };
  } catch (e) {
    out[it.name] = { set: it.set, error: String(e?.message ?? e).slice(0, 200) };
  }
});
writeFileSync(resolve(job.dir, `part-${k}.json`), JSON.stringify(out));
