/** The thread an export from VS Code runs on (`exportThread.ts`), built as `dist/exportWorker.cjs`. */
import { parentPort } from 'node:worker_threads';
import { exportHtml, exportSvg } from '../exporter';
import type { ExportAnswer, ExportJob } from './exportThread';

const port = parentPort;
if (port) {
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
