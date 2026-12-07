import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { format, parse, refusesToFormat } from '../dsl';
import { diagnosticLine } from '../skill/lines';
import {
  EXIT_FAILED,
  EXIT_OK,
  EXIT_USAGE,
  errorMessage,
  expandFiles,
  readDav,
  UsageError,
} from './shared';

export const FORMAT_USAGE = `Usage: dav format [--check] <file.dav>...

Formats each file in place, as the editor's formatter does. A file with a syntax error, or
with a string that runs over a line break, cannot be formatted: it is left as it is, and
reported.

Options:
  --check      Write nothing, and fail when a file is not formatted
  -h, --help   Show this help`;

/** The formatter gives a text with one of these back as it is. */
const SYNTAX_ERRORS: readonly string[] = ['syntax-error', 'unexpected-eof'];

/** Formats one file, or says whether it is formatted. Returns whether all is well. */
function formatFile(file: string, check: boolean): boolean {
  const text = readDav(file);
  const { diagnostics } = parse(text);
  const broken = diagnostics.filter((d) => SYNTAX_ERRORS.includes(d.code));
  if (broken.length > 0) {
    for (const d of broken) console.error(diagnosticLine(file, text, d));
    console.error(`${file}: not formatted, because it has a syntax error`);
    return false;
  }
  // The other text the formatter gives back as it is: a string that goes on after a backslash at
  // the end of a line, which the parser reports as an escape it does not know.
  if (refusesToFormat(text)) {
    for (const d of diagnostics.filter((d) => d.code === 'invalid-escape')) {
      console.error(diagnosticLine(file, text, d));
    }
    console.error(`${file}: not formatted, because a string in it runs over a line break`);
    return false;
  }
  const formatted = format(text);
  if (formatted === text) {
    console.log(`${file}: unchanged`);
    return true;
  }
  if (check) {
    console.error(`${file}: not formatted; "dav format" formats it`);
    return false;
  }
  writeFileSync(file, formatted);
  console.log(`${file}: formatted`);
  return true;
}

export function runFormat(args: readonly string[]): number {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      check: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(FORMAT_USAGE);
    return EXIT_OK;
  }
  const files = expandFiles(positionals);
  if (files.length === 0) throw new UsageError('no .dav file was given');

  let clean = true;
  let unread = false;
  for (const file of files) {
    try {
      if (!formatFile(file, values.check ?? false)) clean = false;
    } catch (error) {
      // The other files are still formatted, as `dav export` still exports them.
      console.error(`${file}: ${errorMessage(error)}`);
      unread = true;
    }
  }
  if (unread) return EXIT_USAGE;
  return clean ? EXIT_OK : EXIT_FAILED;
}
