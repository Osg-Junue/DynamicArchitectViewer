import { Worker } from 'node:worker_threads';
import type { ExportOptions, SvgExportOptions } from '../exporter';

/** An export, as the extension host asks for one: the text of the diagram and the options. */
export type ExportJob =
  | { kind: 'html'; dsl: string; options: ExportOptions }
  | { kind: 'svg'; dsl: string; options: SvgExportOptions };

/** What the export thread answers: the file's text, or the message of what went wrong. */
export type ExportAnswer = { id: number; text: string } | { id: number; error: string };

/**
 * How long the thread stays after an export, for the next one: an export of the same diagram
 * then finds its layout known, as it did on the extension host.
 */
export const KEEP_MS = 60_000;

interface Waiting {
  resolve: (text: string) => void;
  reject: (error: Error) => void;
}

/**
 * Exports on a thread of its own (`exportWorker.ts`), so that the extension host does not stand
 * still while a large diagram is laid out and drawn, which takes seconds. Where the thread cannot
 * start or fails, the export runs on the extension host, as it did before; after such a failure,
 * every later export does.
 */
export class ExportThread {
  readonly #file: string;
  /** `null` once the thread could not start or failed. */
  #worker: Worker | null | undefined;
  readonly #waiting = new Map<number, Waiting>();
  #next = 0;
  #ending: ReturnType<typeof setTimeout> | undefined;

  /** `file`: the built `exportWorker.cjs`. */
  constructor(file: string) {
    this.#file = file;
  }

  /** The exported file's text, from the thread or, where it fails, from this one. */
  async export(job: ExportJob): Promise<string> {
    try {
      return await this.onThread(job);
    } catch {
      return exportHere(job);
    }
  }

  /** The exported file's text from the thread; fails where the thread cannot start or fails. */
  onThread(job: ExportJob): Promise<string> {
    const worker = this.#started();
    if (!worker) return Promise.reject(new Error('No export thread'));
    if (this.#ending) clearTimeout(this.#ending);
    this.#ending = undefined;
    const id = this.#next++;
    return new Promise<string>((resolve, reject) => {
      this.#waiting.set(id, { resolve, reject });
      worker.postMessage({ id, job });
    });
  }

  #started(): Worker | null {
    if (this.#worker !== undefined) return this.#worker;
    try {
      const worker = new Worker(this.#file);
      worker.on('message', (answer: ExportAnswer) => this.#answered(answer));
      worker.on('error', () => this.#failed(worker));
      worker.on('exit', () => this.#failed(worker));
      worker.unref();
      this.#worker = worker;
    } catch {
      this.#worker = null;
    }
    return this.#worker;
  }

  #answered(answer: ExportAnswer): void {
    const waiting = this.#waiting.get(answer.id);
    this.#waiting.delete(answer.id);
    if ('error' in answer) waiting?.reject(new Error(answer.error));
    else waiting?.resolve(answer.text);
    if (this.#waiting.size === 0 && this.#worker) {
      const worker = this.#worker;
      this.#ending = setTimeout(() => {
        // Ended, not failed: the next export starts another.
        this.#worker = undefined;
        this.#ending = undefined;
        worker.removeAllListeners();
        void worker.terminate();
      }, KEEP_MS);
      this.#ending.unref();
    }
  }

  #failed(worker: Worker): void {
    if (this.#worker !== worker) return;
    // A thread that stops while kept for the next export is not started again.
    if (this.#ending) clearTimeout(this.#ending);
    this.#ending = undefined;
    this.#worker = null;
    for (const waiting of this.#waiting.values())
      waiting.reject(new Error('The export thread stopped'));
    this.#waiting.clear();
  }

  /** Ends the thread, as when the extension is deactivated. */
  dispose(): void {
    if (this.#ending) clearTimeout(this.#ending);
    const worker = this.#worker;
    if (worker) {
      this.#failed(worker);
      worker.removeAllListeners();
      void worker.terminate();
    }
    this.#worker = null;
  }
}

/** The export on this thread. */
export async function exportHere(job: ExportJob): Promise<string> {
  const { exportHtml, exportSvg } = await import('../exporter');
  return job.kind === 'html' ? exportHtml(job.dsl, job.options) : exportSvg(job.dsl, job.options);
}
