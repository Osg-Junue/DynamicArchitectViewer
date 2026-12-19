// Where the layout of one version spends its time: a CPU profile of laying out the diagrams one after
// another in this process, told as the functions that took the most time themselves (self) and with
// what they called (inclusive). Look here before speeding anything up.
import { readFileSync } from 'node:fs';
import { Session } from 'node:inspector/promises';
import { pathToFileURL } from 'node:url';
import { speedEngineOf } from './build.mjs';
import { errorsOf } from './corpus.mjs';

/** The profile of laying out `items` (those of `minNodes` to `maxNodes` nodes) with version `v`. */
export async function profile(
  v,
  items,
  { minNodes = 0, maxNodes = Number.POSITIVE_INFINITY, top = 40 } = {},
) {
  const E = await import(pathToFileURL(await speedEngineOf(v)).href);
  const docs = [];
  /** Diagrams outside the range, to warm the engine up on: a diagram laid out once is laid out again from a cache. */
  const others = [];
  for (const it of items) {
    const r = E.parse(readFileSync(it.file, 'utf8'));
    if (errorsOf(r).length) continue;
    const size = r.document.nodes.length;
    if (size >= minNodes && size <= maxNodes) docs.push(r.document);
    else if (others.length < 3) others.push(r.document);
  }
  // warm the engine up, so that the profile is of compiled code
  for (const doc of others) E.computeLayout(doc);
  const s = new Session();
  s.connect();
  await s.post('Profiler.enable');
  await s.post('Profiler.setSamplingInterval', { interval: 200 });
  await s.post('Profiler.start');
  const t0 = performance.now();
  for (const doc of docs) E.computeLayout(doc);
  const ms = performance.now() - t0;
  const { profile: p } = await s.post('Profiler.stop');
  s.disconnect();

  const byId = new Map(p.nodes.map((n) => [n.id, n]));
  const sampled = new Map();
  p.samples.forEach((id, i) => {
    sampled.set(id, (sampled.get(id) ?? 0) + p.timeDeltas[i] / 1000);
  });
  const self = {};
  const inclusive = {};
  let total = 0;
  const key = (n) =>
    `${n.callFrame.functionName || '(anonymous)'} (${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1})`;
  const walk = (id, open) => {
    const n = byId.get(id);
    const k = key(n);
    const own = sampled.get(id) ?? 0;
    total += own;
    self[k] = (self[k] ?? 0) + own;
    const first = !open.has(k);
    if (first) open.add(k);
    let t = own;
    for (const c of n.children ?? []) t += walk(c, open);
    if (first) {
      open.delete(k);
      inclusive[k] = (inclusive[k] ?? 0) + t;
    }
    return t;
  };
  walk(p.nodes[0].id, new Set());
  const rank = (o) =>
    Object.entries(o)
      .filter(([k]) => !/^\((root|program|idle)\)/.test(k))
      .sort((x, y) => y[1] - x[1])
      .slice(0, top)
      .map(([k, t]) => `| ${((100 * t) / total).toFixed(1)}% | \`${k}\` |`);
  return [
    `# Profile: ${v.label}`,
    '',
    `${docs.length} diagrams of ${minNodes} to ${maxNodes === Number.POSITIVE_INFINITY ? 'any number of' : maxNodes} nodes, laid out in ${(ms / 1000).toFixed(1)} s.`,
    'Line numbers are of the bundle (`out/bundles/speed-<id>.mjs`), whose function names are those of the sources.',
    '',
    '## Self time',
    '',
    '| Share | Function |',
    '| --- | --- |',
    ...rank(self),
    '',
    '## Inclusive time (with what it calls)',
    '',
    '| Share | Function |',
    '| --- | --- |',
    ...rank(inclusive),
    '',
  ].join('\n');
}
