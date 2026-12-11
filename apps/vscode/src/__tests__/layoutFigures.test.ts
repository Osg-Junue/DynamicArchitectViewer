import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../dsl';

/**
 * docs/layout/README.md explains the layout with pictures that dav draws, so each figure has to be
 * what `dav export` draws from its `.dav` today, and the `.dav` text the guide shows has to be the
 * text of a figure. The first line of a figure's `.dav` is the command it is exported with, from
 * the root of the repository: `// dav export --still`, and then the path of the file.
 */
const ROOT = resolve(__dirname, '../../../..');
const FIGURES = 'docs/layout/figures';
/** The command of the npm package, which `npm test` builds before the tests run. */
const DAV = join(ROOT, 'apps/cli/dist/dav.mjs');
const COMMAND = '// dav export';
/** The options a figure may be exported with: each draws an SVG next to its `.dav`. */
const OPTIONS = /^(?:--still|--labels|--camera (?:follow|whole)|--step \d+)$/;

const read = (path: string) => readFileSync(join(ROOT, path), 'utf8').replace(/\r\n/g, '\n');
const guide = read('docs/layout/README.md');
const figures = readdirSync(join(ROOT, FIGURES))
  .filter((file) => file.endsWith('.dav'))
  .sort()
  .map((file) => {
    const [first = '', ...rest] = read(`${FIGURES}/${file}`).split('\n');
    return { name: file.slice(0, -'.dav'.length), file: `${FIGURES}/${file}`, first, body: rest };
  });

/** The options on the first line of a figure, as one string per option. */
const optionsOf = (first: string): string[] =>
  first.startsWith(`${COMMAND} `)
    ? (first.slice(COMMAND.length).match(/--[a-z]+(?: (?!--)\S+)?/g) ?? [])
    : [];

/** The `.dav` blocks of the guide, as their lines. */
const blocks = [...guide.matchAll(/^```dav\n([\s\S]*?)^```$/gm)].map((m) =>
  (m[1] ?? '').replace(/\n$/, '').split('\n'),
);

/** Whether `part` is a run of consecutive lines of `lines`. */
const runOf = (part: readonly string[], lines: readonly string[]): boolean =>
  lines.some((_, at) => part.every((line, k) => lines[at + k] === line));

const trimmed = (lines: readonly string[]) => lines.join('\n').trim().split('\n');

describe('the figures of the layout guide', () => {
  it('are there', () => {
    expect(figures.length).toBeGreaterThan(0);
  });

  it.each(figures)('$name compiles without a diagnostic', ({ body }) => {
    expect(parse(body.join('\n')).diagnostics).toEqual([]);
  });

  it.each(figures)('$name says on its first line how it is exported', ({ first }) => {
    const options = optionsOf(first);
    expect(`${COMMAND}${options.map((o) => ` ${o}`).join('')}`).toBe(first);
    for (const option of options) expect(option).toMatch(OPTIONS);
  });

  it('are what dav exports from them today', () => {
    const byOptions = new Map<string, string[]>();
    for (const { first, file } of figures) {
      const key = optionsOf(first).join(' ');
      byOptions.set(key, [...(byOptions.get(key) ?? []), file]);
    }
    for (const [options, files] of byOptions) {
      const args = ['export', '--check', ...(options === '' ? [] : options.split(' ')), ...files];
      const { status, stdout, stderr } = spawnSync(process.execPath, [DAV, ...args], {
        cwd: ROOT,
        encoding: 'utf8',
      });
      // A figure out of date is exported again with the command on its first line.
      expect(`${stdout}${stderr}`.replaceAll('\\', '/'), options).not.toMatch(
        /out of date|missing/,
      );
      expect(status, `${stdout}${stderr}`).toBe(0);
    }
  }, 120_000);
});

describe('docs/layout/README.md', () => {
  it.each(figures)('shows $name, and its source', ({ name, body }) => {
    expect(guide).toContain(`](figures/${name}.svg)`);
    const shown = blocks.some((block) => trimmed(block).join('\n') === trimmed(body).join('\n'));
    if (!shown) expect(guide).toContain(`](figures/${name}.dav)`);
  });

  it('shows only .dav text that a figure has, a whole figure or some lines of one', () => {
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      expect(
        figures.some(({ body }) => runOf(block, body)),
        block.join('\n'),
      ).toBe(true);
    }
  });

  it('links only to figures that are there', () => {
    for (const [, path] of guide.matchAll(/\]\((figures\/[^)#]+)\)/g)) {
      expect(existsSync(join(ROOT, 'docs/layout', path ?? '')), path).toBe(true);
    }
  });
});
