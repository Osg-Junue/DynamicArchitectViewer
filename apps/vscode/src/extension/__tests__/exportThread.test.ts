import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { type ExportJob, ExportThread, exportHere } from '../exportThread';

/** The thread's file, built before the tests run (`build:extension`). */
const BUILT = resolve(__dirname, '../../../dist/exportWorker.cjs');
const TEXT = readFileSync(
  resolve(__dirname, '../../scene/__tests__/fixtures/01-ec-microservices.dav'),
  'utf8',
);
const JOBS: ExportJob[] = [
  { kind: 'svg', dsl: TEXT, options: { locale: 'ja' } },
  { kind: 'svg', dsl: TEXT, options: { locale: 'en', animate: false, labels: true } },
  { kind: 'svg', dsl: TEXT, options: { locale: 'en', camera: 'whole', step: 1 } },
  { kind: 'html', dsl: TEXT, options: { locale: 'ja', labels: true } },
];

const dir = mkdtempSync(join(tmpdir(), 'dav-export-thread-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** A thread that does as `body` says with each export it is asked for. */
function threadThat(name: string, body: string): string {
  const file = join(dir, `${name}.cjs`);
  writeFileSync(
    file,
    `const { parentPort } = require('node:worker_threads');\nparentPort.on('message', ({ id }) => { ${body} });\n`,
  );
  return file;
}

describe('an export from VS Code, on its own thread', () => {
  it('gives the same file as on the extension host', async () => {
    const thread = new ExportThread(BUILT);
    try {
      for (const job of JOBS) {
        expect(await thread.onThread(job)).toBe(await exportHere(job));
      }
    } finally {
      thread.dispose();
    }
  }, 60_000);

  it.each([
    ['cannot start', join(dir, 'missing.cjs')],
    ['stops', threadThat('stops', 'process.exit(1);')],
    ['fails', threadThat('fails', "throw new Error('boom');")],
  ])(
    'is made on the extension host where the thread %s, and so is every later one',
    async (_, file) => {
      const thread = new ExportThread(file);
      try {
        const [job] = JOBS as [ExportJob];
        expect(await thread.export(job)).toBe(await exportHere(job));
        // The thread is not tried again.
        await expect(thread.onThread(job)).rejects.toThrow('No export thread');
        expect(await thread.export(job)).toBe(await exportHere(job));
      } finally {
        thread.dispose();
      }
    },
    60_000,
  );

  it('is made on the extension host where the thread reports an error, and the thread is kept', async () => {
    const thread = new ExportThread(
      threadThat('answers-error', "parentPort.postMessage({ id, error: 'Out of luck' });"),
    );
    try {
      const [job] = JOBS as [ExportJob];
      await expect(thread.onThread(job)).rejects.toThrow('Out of luck');
      expect(await thread.export(job)).toBe(await exportHere(job));
      await expect(thread.onThread(job)).rejects.toThrow('Out of luck');
    } finally {
      thread.dispose();
    }
  });
});
