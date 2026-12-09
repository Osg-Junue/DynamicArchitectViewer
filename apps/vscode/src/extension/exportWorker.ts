/**
 * The thread an export from VS Code runs on (`exportThread.ts`), built as `dist/exportWorker.cjs`.
 * The layout draws the pictures it compares, and glances at the swaps it weighs, on threads of its
 * own, which run this file too (`exporter/threads.ts`).
 */
import { parentPort } from 'node:worker_threads';
import { exportHtml, exportSvg } from '../exporter';
import { glanceOnThreads, serveThreads, startThreads } from '../exporter/threads';
import type { ExportAnswer, ExportJob } from './exportThread';

const port = parentPort;
if (!serveThreads() && port) {
  const threads = startThreads(__filename);
  if (threads) glanceOnThreads(threads);
  port.on('message', async ({ id, job }: { id: number; job: ExportJob }) => {
    let answer: ExportAnswer;
    try {
      const text =
        job.kind === 'html'
          ? await exportHtml(job.dsl, job.options)
          : exportSvg(job.dsl, job.options);
      answer = { id, text };
    } catch (error) {
      answer = { id, error: error instanceof Error ? error.message : String(error) };
    }
    port.postMessage(answer);
  });
}
