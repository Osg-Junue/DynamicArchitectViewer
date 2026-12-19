// One of the processes of `speed`: the k-th of n shares of the diagrams, laid out by two engines in turn.
// Usage: node speed-worker.mjs <job.json> <k> <n>
//
// Both engines are loaded in this one process and run one after the other on each diagram, which of
// them goes first alternating from one diagram to the next, so that both meet the same load. Each
// diagram is laid out once by each: a second layout of the same document could be served from a cache.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { errorsOf } from './corpus.mjs';

const [jobFile, k, n] = process.argv.slice(2);
const job = JSON.parse(readFileSync(jobFile, 'utf8'));
const A = await import(pathToFileURL(job.a).href);
const B = await import(pathToFileURL(job.b).href);
const hash = (s) => createHash('sha1').update(s).digest('hex');

/** The time of the layout alone, and the hashes of the layout and of both exports. */
function run(E, doc) {
  const t0 = performance.now();
  const layout = E.computeLayout(doc);
  const ms = performance.now() - t0;
  return {
    ms,
    layout: hash(JSON.stringify(layout)),
    still: hash(E.exportSvg(doc, { animate: false })),
    animated: hash(E.exportSvg(doc, {})),
  };
}

const out = {};
job.items.forEach((it, i) => {
  if (i % +n !== +k) return;
  const src = readFileSync(it.file, 'utf8');
  const ra = A.parse(src);
  const rb = B.parse(src);
  if (errorsOf(ra).length || errorsOf(rb).length) {
    out[it.name] = { set: it.set, error: 'not read by both versions' };
    return;
  }
  try {
    const aFirst = i % 2 === 0;
    const first = aFirst ? run(A, ra.document) : run(B, rb.document);
    const second = aFirst ? run(B, rb.document) : run(A, ra.document);
    const [a, b] = aFirst ? [first, second] : [second, first];
    const differs = ['layout', 'still', 'animated'].filter((key) => a[key] !== b[key]);
    out[it.name] = { set: it.set, nodes: ra.document.nodes.length, a: a.ms, b: b.ms, differs };
  } catch (e) {
    out[it.name] = { set: it.set, error: String(e?.message ?? e).slice(0, 200) };
  }
});
writeFileSync(`${job.dir}/part-${k}.json`, JSON.stringify(out));
