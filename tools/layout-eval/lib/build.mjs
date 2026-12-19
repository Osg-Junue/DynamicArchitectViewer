// The engine of one version as one ES module: a git ref is unpacked from git (`git archive`) and bundled,
// `.` is the working tree as it is. Versions from v2 on (#96, 2026-12-04) bundle; 1.x does not.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NODE_MODULES, OUT, REPO, slash } from './paths.mjs';

const req = createRequire(resolve(NODE_MODULES, 'x.js'));

/** What the evaluation needs of a version: its parser and its still SVG export, with the router hooked in. */
const ENGINE = `import 'TREE/apps/vscode/src/scene/registerLayoutEvaluator';
export { parse } from 'TREE/apps/vscode/src/dsl';
export { exportSvg } from 'TREE/apps/vscode/src/exporter/svg';
`;
/** What the speed comparison needs: the layout alone, and both exports. */
const SPEED = `import 'TREE/apps/vscode/src/scene/registerLayoutEvaluator';
export { parse } from 'TREE/apps/vscode/src/dsl';
export { computeLayout } from 'TREE/apps/vscode/src/layout';
export { exportSvg } from 'TREE/apps/vscode/src/exporter/svg';
`;
/**
 * What the preview's search needs in a browser: the arrangement, and, in versions that have them
 * (#176 on), the search with helpers and a helper's side.
 */
const PREVIEW = `import 'TREE/apps/vscode/src/scene/registerLayoutEvaluator';
export { parse } from 'TREE/apps/vscode/src/dsl';
export { arrangeFlow } from 'TREE/apps/vscode/src/layout/flow2d';
`;
const PREVIEW_AHEAD = `export { arrangeFlowAsync } from 'TREE/apps/vscode/src/layout/flow2d';
export { searchAhead, serveSearch } from 'TREE/apps/vscode/src/layout/flow/ahead';
`;
/** How the working tree reads the lines of a diagram (work, response, loop back, static). */
const READER = `export { parse } from 'TREE/apps/vscode/src/dsl';
export { flowLines } from 'TREE/apps/vscode/src/layout/flow2d';
`;

/** A version: `.` (the working tree) or anything git names as a commit. */
export function resolveRef(ref) {
  if (ref === '.') return { ref, id: 'worktree', label: 'working tree' };
  const sha = execFileSync('git', ['rev-parse', '--verify', `${ref}^{commit}`], {
    cwd: REPO,
    encoding: 'utf8',
  }).trim();
  const subject = execFileSync('git', ['log', '-1', '--format=%s', sha], {
    cwd: REPO,
    encoding: 'utf8',
  }).trim();
  const short = sha.slice(0, 7);
  const label = sha.startsWith(ref) ? short : `${ref} (${short})`;
  return { ref, id: sha.slice(0, 12), sha, label, subject };
}

/**
 * The tar to unpack with. On Windows, the one Windows has: a shell that puts Git's own tools first on
 * the PATH can find a GNU tar there that does not start outside Git's shell.
 */
const WINDOWS_TAR = resolve(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
const TAR = process.platform === 'win32' && existsSync(WINDOWS_TAR) ? WINDOWS_TAR : 'tar';

/** The sources of a version, unpacked once under out/trees. */
function treeOf(v) {
  if (v.id === 'worktree') return REPO;
  const dir = resolve(OUT, 'trees', v.id);
  if (existsSync(resolve(dir, 'apps/vscode/src'))) return dir;
  mkdirSync(dir, { recursive: true });
  const tar = execFileSync(
    'git',
    ['archive', '--format=tar', v.sha, 'apps/vscode/src', 'apps/vscode/package.json'],
    {
      cwd: REPO,
      maxBuffer: 1 << 30,
    },
  );
  // run in the folder: GNU tar (Git for Windows) reads `C:` in a path as a remote host
  const r = spawnSync(TAR, ['-x', '-f', '-'], { cwd: dir, input: tar });
  if (r.status !== 0) throw new Error(`tar failed for ${v.label}: ${r.error ?? r.stderr}`);
  return dir;
}

/** Vite's `?raw` imports: the file's text as the default export. */
const raw = {
  name: 'raw',
  resolveId(id, importer) {
    if (!id.endsWith('?raw') || !importer) return null;
    return `\0raw:${resolve(dirname(importer), id.slice(0, -4))}`;
  },
  load(id) {
    if (!id.startsWith('\0raw:')) return null;
    return {
      code: `export default ${JSON.stringify(readFileSync(id.slice(5), 'utf8'))};`,
      moduleType: 'js',
    };
  },
};

async function bundle(name, template, tree, cached, platform = 'node') {
  const dir = resolve(OUT, 'bundles');
  const file = resolve(dir, `${name}.mjs`);
  if (cached && existsSync(file)) return file;
  mkdirSync(dir, { recursive: true });
  const entry = resolve(dir, `entry-${name}.ts`);
  writeFileSync(entry, template.replaceAll('TREE', slash(tree)));
  const { rolldown } = await import(pathToFileURL(req.resolve('rolldown')).href);
  const { lezer } = await import(
    pathToFileURL(resolve(NODE_MODULES, '@lezer/generator/dist/rollup-plugin-lezer.js')).href
  );
  const b = await rolldown({
    input: entry,
    platform,
    plugins: [raw, lezer()],
    resolve: { modules: [NODE_MODULES, 'node_modules'] },
    logLevel: 'silent',
  });
  await b.write({ file, format: 'esm' });
  await b.close();
  return file;
}

/** The engine of a version, bundled (once for a commit; again each time for the working tree). */
export async function engineOf(v) {
  return bundle(`engine-${v.id}`, ENGINE, treeOf(v), v.id !== 'worktree');
}

/** The layout and exports of a version, to time them and compare them byte for byte. */
export async function speedEngineOf(v) {
  return bundle(`speed-${v.id}`, SPEED, treeOf(v), v.id !== 'worktree');
}

/**
 * The preview's search of a version, bundled for a browser; `ahead` tells whether the version can
 * search with helpers (`searchAhead`, from #176 on).
 */
export async function previewEngineOf(v) {
  const tree = treeOf(v);
  const ahead = existsSync(resolve(tree, 'apps/vscode/src/layout/flow/ahead.ts'));
  const file = await bundle(
    `preview-${v.id}`,
    ahead ? PREVIEW + PREVIEW_AHEAD : PREVIEW,
    tree,
    v.id !== 'worktree',
    'browser',
  );
  return { file, ahead };
}

/** The reader of the lines: always the working tree, so that every version is read alike. */
export async function reader() {
  return bundle('reader', READER, REPO, false);
}
