// Where the evaluation reads and writes. Everything it makes goes under out/, which git ignores.
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TOOL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const REPO = resolve(TOOL, '../..');
export const OUT = resolve(TOOL, 'out');
export const GALLERY = resolve(TOOL, 'corpus/gallery');
export const NODE_MODULES = resolve(REPO, 'node_modules');
/** Forward slashes, for imports and for paths written into bundles. */
export const slash = (p) => p.replaceAll('\\', '/');
