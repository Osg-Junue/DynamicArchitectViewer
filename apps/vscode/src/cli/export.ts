import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { parse } from '../dsl';
import { exportHtml, exportSvg } from '../exporter';
import { startedThreads } from '../exporter/threads';
import { computeLayout } from '../layout';
import type { DavDocument, DavLocale } from '../model/types';
import { diagnosticLine } from '../skill/lines';
import {
  EXIT_FAILED,
  EXIT_OK,
  EXIT_USAGE,
  errorMessage,
  expandFiles,
  oneOf,
  readDav,
  UsageError,
} from './shared';

export const EXPORT_USAGE = `Usage: dav export [options] <file.dav>...

Exports each diagram with the exporters of the editor: an SVG image that plays every step
without a script, or a standalone HTML file. The file is written next to the diagram, by
the same name. A diagram with an error is not exported.

Options:
  --format <svg|html>      What to write (default: svg, or html when --out ends in .html)
  -o, --out <file>         The file to write, for one diagram
  --out-dir <dir>          The directory to write to, instead of next to each diagram
  --camera <follow|whole>  SVG: follow the flow (default), or keep the whole diagram in view
  --still                  SVG: a still picture instead of an animation
  --labels                 Draw edge labels on a still SVG (--still) or by default in HTML
  --step <n>               SVG: only step n, numbered from 1 as in the preview
  --locale <en|ja>         Language of the texts around the diagram (default: en)
  --check                  Write nothing, and fail when a file is missing or out of date
  -h, --help               Show this help`;

interface ExportPlan {
  format: 'svg' | 'html';
  camera: 'follow' | 'whole';
  still: boolean;
  labels: boolean;
  /** 0-based, or `null` for every step. */
  step: number | null;
  locale: DavLocale;
  check: boolean;
  out: string | undefined;
  outDir: string | undefined;
}

function planOf(values: {
  format?: string;
  out?: string;
  'out-dir'?: string;
  camera?: string;
  still?: boolean;
  labels?: boolean;
  step?: string;
  locale?: string;
  check?: boolean;
}): ExportPlan {
  const inferred = /\.html?$/i.test(values.out ?? '') ? 'html' : 'svg';
  const format = oneOf('format', values.format, ['svg', 'html'], inferred);
  if (
    format === 'html' &&
    (values.camera !== undefined || values.still || values.step !== undefined)
  ) {
    throw new UsageError('--camera, --still and --step apply to an SVG, not to HTML');
  }
  if (format === 'svg' && values.labels && !values.still) {
    throw new UsageError('--labels applies to a still SVG (--still) or to HTML');
  }
  let step: number | null = null;
  if (values.step !== undefined) {
    const n = Number(values.step);
    if (!Number.isInteger(n) || n < 1) {
      throw new UsageError(`--step takes a step number from 1, not "${values.step}"`);
    }
    step = n - 1;
  }
  if (values.out !== undefined && values['out-dir'] !== undefined) {
    throw new UsageError('--out and --out-dir cannot be given together');
  }
  // An empty name names nothing: --out-dir "" wrote into the working directory.
  if (values.out === '') throw new UsageError('--out takes the name of a file, not ""');
  if (values['out-dir'] === '') throw new UsageError('--out-dir takes a directory, not ""');
  return {
    format,
    camera: oneOf('camera', values.camera, ['follow', 'whole'], 'follow'),
    still: values.still ?? false,
    labels: values.labels ?? false,
    step,
    locale: oneOf('locale', values.locale, ['en', 'ja'], 'en'),
    check: values.check ?? false,
    out: values.out,
    outDir: values['out-dir'],
  };
}

/** Next to the diagram and by its name; a single step is told apart as the editor does. */
function targetOf(file: string, plan: ExportPlan): string {
  if (plan.out !== undefined) return plan.out;
  const suffix = plan.step === null ? '' : `-step${plan.step + 1}`;
  const name = `${basename(file, extname(file))}${suffix}.${plan.format}`;
  return join(plan.outDir ?? dirname(file), name);
}

/**
 * What two names of one file have in common. Windows and macOS find a file by its name in any case,
 * so there `Diagram.dav` and `diagram.dav` are one file.
 */
export function pathKey(file: string, platform: NodeJS.Platform = process.platform): string {
  const full = resolve(file);
  return platform === 'win32' || platform === 'darwin' ? full.toLowerCase() : full;
}

/** Two diagrams of one name, sent to one directory, would be one file: the second replacing the first. */
function rejectSharedTargets(files: readonly string[], plan: ExportPlan): void {
  const sources = new Map<string, string>();
  for (const file of files) {
    const target = targetOf(file, plan);
    const first = sources.get(pathKey(target));
    if (first === undefined) sources.set(pathKey(target), file);
    else if (pathKey(first) !== pathKey(file)) {
      throw new UsageError(`${first} and ${file} would both be written to ${target}`);
    }
  }
}

function render(text: string, document: DavDocument, plan: ExportPlan): Promise<string> | string {
  if (plan.format === 'html') {
    return exportHtml(text, {
      locale: plan.locale,
      ...(plan.labels ? { labels: true } : {}),
    });
  }
  return exportSvg(document, {
    locale: plan.locale,
    animate: !plan.still,
    camera: plan.camera,
    ...(plan.labels ? { labels: true } : {}),
    ...(plan.step === null ? {} : { step: plan.step }),
  });
}

/**
 * What a thread of the command is asked for (`exportAhead`): the export of a diagram's text, or
 * `null` where it would not be exported.
 */
export function exportTask({
  text,
  plan,
}: {
  text: string;
  plan: ExportPlan;
}): Promise<string> | string | null {
  const { document, diagnostics } = parse(text);
  if (diagnostics.some((d) => d.severity === 'error')) return null;
  if (plan.step !== null && plan.step >= document.steps.length) return null;
  return render(text, document, plan);
}

/** An export started on another thread before its turn, from the text it was read from then. */
interface Ahead {
  text: string;
  content: Promise<unknown>;
}

/**
 * How many exports, for each thread, are started ahead of the diagram whose turn it is. While a
 * large diagram is exported in its turn, the threads go on with those after it, as far as this
 * allows: over 867 test diagrams, 8 took 10% longer than starting every one at once, 16 took 6%
 * longer, and the memory held no longer grows with the number of files.
 */
const AHEAD_PER_THREAD = 16;

/**
 * Exports several diagrams on the command's threads, where there are two or more: they run at
 * once, one diagram on each, and each is reported and written in its turn. Only a few are started
 * ahead of the one whose turn it is, so that what waits for its turn does not grow with the
 * number of files.
 */
function exportAhead(files: readonly string[], plan: ExportPlan): (i: number) => Ahead | undefined {
  const threads = startedThreads();
  if (!threads || threads.size < 2 || files.length < 2) return () => undefined;
  const window = AHEAD_PER_THREAD * threads.size;
  const started = new Map<number, Ahead>();
  let next = 0;
  const start = (i: number): void => {
    const file = files[i] as string;
    let text: string;
    try {
      // A pipe or a terminal is read once, in its turn.
      if (!statSync(file).isFile()) return;
      text = readDav(file);
    } catch {
      return;
    }
    const content = threads.run('export', { text, plan });
    // Where the thread fails, the diagram is exported here in its turn.
    content.catch(() => {});
    started.set(i, { text, content });
  };
  return (i) => {
    for (; next < files.length && next <= i + window; next++) start(next);
    const ahead = started.get(i);
    started.delete(i);
    return ahead;
  };
}

/** The export of the diagram, from another thread if it was started there from the same text. */
async function rendered(
  text: string,
  document: DavDocument,
  plan: ExportPlan,
  ahead: Ahead | undefined,
): Promise<string> {
  if (ahead?.text === text) {
    try {
      const content = await ahead.content;
      if (typeof content === 'string') return content;
    } catch {
      // exported here
    }
  }
  return render(text, document, plan);
}

/**
 * What is on disk, with the line endings a checkout may have changed set back; `null` where there
 * is no such file. A target that cannot be read, as a directory of that name, is no missing file:
 * it throws, and is reported as a file that cannot be read.
 */
function readExisting(target: string): string | null {
  try {
    return readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null;
    throw new Error(`${target} cannot be read: ${errorMessage(error)}`);
  }
}

/**
 * Exports one diagram, or compares it with the file there is. Returns whether all is well. The
 * file is read here, in its turn, as if nothing had been started ahead: an export started from
 * another text is not used.
 */
async function exportFile(
  file: string,
  plan: ExportPlan,
  ahead?: Ahead,
  singleFile = false,
): Promise<boolean> {
  const text = readDav(file);
  const { document, diagnostics } = parse(text);
  for (const d of diagnostics) console.error(diagnosticLine(file, text, d));
  if (diagnostics.some((d) => d.severity === 'error')) {
    console.error(`${file}: not exported, because it has an error`);
    return false;
  }
  if (plan.step !== null && plan.step >= document.steps.length) {
    console.error(
      `${file}: no step ${plan.step + 1} in a diagram with ${document.steps.length} steps`,
    );
    return false;
  }

  const target = targetOf(file, plan);
  if (pathKey(target) === pathKey(file)) {
    console.error(`${file}: not exported, because the export would replace the diagram itself`);
    return false;
  }
  // For a single-diagram CLI export, compute the layout first and start shutting down the worker
  // pool immediately so isolate teardown overlaps with single-threaded RailRouter + SVG rendering.
  let closing: Promise<void> | undefined;
  if (singleFile && !ahead) {
    computeLayout(document);
    closing = startedThreads()?.close();
  }
  const content = await rendered(text, document, plan, ahead);
  if (plan.check) {
    await closing;
    const existing = readExisting(target);
    if (existing === content) {
      console.log(`${target}: up to date`);
      return true;
    }
    console.error(
      existing === null
        ? `${target}: missing; "dav export" writes it`
        : `${target}: out of date; "dav export" writes it again`,
    );
    return false;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
  console.log(`${target}: ${Math.max(1, Math.round(content.length / 1024))} KB`);
  await closing;
  return true;
}

export async function runExport(args: readonly string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      format: { type: 'string' },
      out: { type: 'string', short: 'o' },
      'out-dir': { type: 'string' },
      camera: { type: 'string' },
      still: { type: 'boolean' },
      labels: { type: 'boolean' },
      step: { type: 'string' },
      locale: { type: 'string' },
      check: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(EXPORT_USAGE);
    return EXIT_OK;
  }
  const plan = planOf(values);
  const files = expandFiles(positionals);
  if (files.length === 0) throw new UsageError('no .dav file was given');
  if (plan.out !== undefined && files.length > 1) {
    throw new UsageError('--out names one file; use --out-dir for several diagrams');
  }
  rejectSharedTargets(files, plan);

  let clean = true;
  let unread = false;
  const ahead = exportAhead(files, plan);
  const singleFile = files.length === 1;
  for (const [i, file] of files.entries()) {
    try {
      if (!(await exportFile(file, plan, ahead(i), singleFile))) clean = false;
    } catch (error) {
      // The other diagrams are still exported, as they are after one with an error.
      console.error(`${file}: ${errorMessage(error)}`);
      unread = true;
    }
  }
  if (unread) return EXIT_USAGE;
  return clean ? EXIT_OK : EXIT_FAILED;
}
