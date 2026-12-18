// The diagrams an evaluation draws: the gallery (105 in corpus/gallery, `name.like.dav` the version
// with `like` written) and any further folders of .dav files (`--corpus`), and how the working tree
// reads each of them.
import { readdirSync, readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { reader } from './build.mjs';
import { GALLERY } from './paths.mjs';

/** [{ name, set: 'plain' | 'like' | 'extra', file }] */
export function corpus(extra = []) {
  const items = readdirSync(GALLERY)
    .filter((f) => f.endsWith('.dav'))
    .sort()
    .map((f) => {
      const name = basename(f, '.dav');
      return { name, set: name.endsWith('.like') ? 'like' : 'plain', file: resolve(GALLERY, f) };
    });
  const seen = new Set(items.map((i) => i.name));
  for (const dir of extra) {
    for (const f of readdirSync(dir)
      .filter((f) => f.endsWith('.dav'))
      .sort()) {
      let name = basename(f, '.dav');
      if (seen.has(name)) name = `x-${name}`;
      seen.add(name);
      items.push({ name, set: 'extra', file: resolve(dir, f) });
    }
  }
  return items;
}

export const errorsOf = (r) =>
  (r.diagnostics ?? []).filter((d) => (d.severity ?? 'error') === 'error');

/**
 * How the working tree reads each diagram: its lines (`flowLines`: work, response, loop back,
 * static) and each node's enclosing group (but for those mounted on its border). Diagrams it cannot read are left out of `read`.
 */
export async function readAll(items) {
  const R = await import(pathToFileURL(await reader()).href);
  const read = {};
  const skipped = [];
  for (const it of items) {
    const r = R.parse(readFileSync(it.file, 'utf8'));
    if (errorsOf(r).length) {
      skipped.push(it.name);
      continue;
    }
    const parents = {};
    // a node mounted on its zone's border stands on the frame, not in it
    for (const n of r.document.nodes) if (n.parentId && !n.mount) parents[n.id] = n.parentId;
    read[it.name] = { lines: R.flowLines(r.document), parents };
  }
  return { read, skipped };
}
