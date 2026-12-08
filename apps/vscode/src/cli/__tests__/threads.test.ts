import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import { exportSvg } from '../../exporter';
import { startThreads } from '../../exporter/threads';
import { runCli } from '../main';

/** The command line, built before the tests run: the threads it starts run this file. */
const BUILT = pathToFileURL(resolve(__dirname, '../../../../cli/dist/dav.mjs'));

const dir = mkdtempSync(join(tmpdir(), 'dav-cli-threads-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const fixture = (name: string) =>
  readFileSync(resolve(__dirname, `../../scene/__tests__/fixtures/${name}.dav`), 'utf8');
const files = [
  ['ec.dav', fixture('01-ec-microservices')],
  ['with-error.dav', 'node a "A"\nstep "S" {\n  animate a --> missing\n}\n'],
  ['bank.dav', fixture('10-bank-unbalanced')],
  ['missing.dav', undefined],
  ['with-warning.dav', 'title "a"\ntitle "b"\nnode a "A"\nstep "S" {}\n'],
] as const;
for (const [name, text] of files) if (text !== undefined) writeFileSync(join(dir, name), text);
const paths = files.map(([name]) => join(dir, name));

/** Runs the command line in this process, with what it prints, the out directory named `<out>`. */
async function dav(out: string, ...args: string[]) {
  const printed: string[] = [];
  const log = vi.spyOn(console, 'log').mockImplementation((line) => {
    printed.push(`out: ${String(line)}`);
  });
  const error = vi.spyOn(console, 'error').mockImplementation((line) => {
    printed.push(`err: ${String(line)}`);
  });
  try {
    const status = await runCli(
      ['export', '--out-dir', join(dir, out), ...args, ...paths],
      '9.9.9',
    );
    const written = readdirSync(join(dir, out))
      .sort()
      .map((name) => [name, readFileSync(join(dir, out, name), 'utf8')]);
    return {
      status,
      printed: printed.map((line) => line.replaceAll(join(dir, out), '<out>')),
      written,
    };
  } finally {
    log.mockRestore();
    error.mockRestore();
  }
}

describe('dav export of several diagrams', () => {
  it('exports them at once on other threads, and writes and says the same as one after another', async () => {
    const one = [await dav('one'), await dav('one', '--format', 'html')];
    const oneCheck = await dav('one', '--check');

    const threads = startThreads(BUILT, 2);
    if (!threads) throw new Error('no threads');
    const run = vi.spyOn(threads, 'run');
    const many = [await dav('many'), await dav('many', '--format', 'html')];
    const manyCheck = await dav('many', '--check');

    // every diagram that can be read is exported on a thread, in each run; one with an error is not
    expect(run).toHaveBeenCalledTimes(3 * (files.length - 1));
    const answers = await Promise.all(run.mock.results.map((r) => r.value));
    expect(answers.filter((a) => typeof a === 'string')).toHaveLength(3 * (files.length - 2));
    expect(answers.filter((a) => a === null)).toHaveLength(3);
    expect(one[0]?.status).toBe(2);
    expect(one[0]?.written).toHaveLength(3);
    expect(many).toEqual(one);
    expect(manyCheck).toEqual(oneCheck);
  }, 60_000);

  it("writes a thread's export, and exports again here a diagram changed after its export was started", async () => {
    const threads = startThreads(BUILT, 2);
    if (!threads) throw new Error('no threads');
    const kept = join(dir, 'kept.dav');
    const changed = join(dir, 'changed.dav');
    const before = fixture('10-bank-unbalanced');
    const after = fixture('05-multi-region');
    writeFileSync(kept, fixture('01-ec-microservices'));
    writeFileSync(changed, before);
    const marked = (text: string) => `<svg>exported on a thread, ${text.length} characters</svg>`;
    const run = vi.spyOn(threads, 'run').mockImplementation(async (_name, payload) => {
      const { text } = payload as { text: string };
      // The diagram is changed on disk once its export has been started ahead.
      if (text === before) writeFileSync(changed, after);
      return marked(text);
    });
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    try {
      const out = join(dir, 'taken');
      expect(await runCli(['export', '--out-dir', out, kept, changed], '9.9.9')).toBe(0);
      expect(run).toHaveBeenCalledTimes(2);
      expect(readFileSync(join(out, 'kept.svg'), 'utf8')).toBe(
        marked(fixture('01-ec-microservices')),
      );
      expect(readFileSync(join(out, 'changed.svg'), 'utf8')).toBe(
        exportSvg(parse(after).document, { locale: 'en', animate: true, camera: 'follow' }),
      );
    } finally {
      run.mockRestore();
      log.mockRestore();
    }
  }, 60_000);
});
