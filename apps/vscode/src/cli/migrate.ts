import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { migrate, parse } from '../dsl';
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

export const MIGRATE_USAGE = `Usage: dav migrate [--check] <file.dav>...

Rewrites each file written as .dav v1 as v2, in place. A file that is v2 already is left
as it is.

  - The "dav 1" header is removed.
  - A connection written outside the steps is removed. Where an animate of some step
    travels it, v2 draws it from that animate. Where none does, it is written as a static
    in each step that showed it.
  - A state lasts for its step in v2: one that an earlier step set, and that still held, is
    written again in each later step. A state on a connection is removed.

What cannot be carried over as it was is reported as a note, and what the file still has
wrong as v2 is reported as "dav check" does. Fails when it reports an error.

Options:
  --check      Write nothing, and fail when a file is written as v1
  -h, --help   Show this help`;

const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;

/** Rewrites one file, or says whether it is v1. Returns whether all is well. */
function migrateFile(file: string, check: boolean): boolean {
  const text = readDav(file);
  const moved = migrate(text);
  if (!moved.versionOne) {
    console.log(`${file}: unchanged, it is not written as v1`);
    return true;
  }
  if (check) {
    console.error(`${file}: written as v1; "dav migrate" rewrites it as v2`);
    return false;
  }
  writeFileSync(file, moved.text);
  console.log(
    `${file}: rewritten as v2 (${[
      `${plural(moved.edges, 'connection')} taken out of the top of the file`,
      `${plural(moved.statics, 'static')} written`,
      `${plural(moved.carried, 'state')} written again in later steps`,
    ].join(', ')})`,
  );
  for (const { line, message } of moved.notes) console.log(`${file}:${line}: note ${message}`);
  const { diagnostics } = parse(moved.text);
  for (const d of diagnostics) console.error(diagnosticLine(file, moved.text, d));
  return !diagnostics.some((d) => d.severity === 'error');
}

export function runMigrate(args: readonly string[]): number {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      check: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(MIGRATE_USAGE);
    return EXIT_OK;
  }
  const files = expandFiles(positionals);
  if (files.length === 0) throw new UsageError('no .dav file was given');

  let clean = true;
  let unread = false;
  for (const file of files) {
    try {
      if (!migrateFile(file, values.check ?? false)) clean = false;
    } catch (error) {
      // The other files are still rewritten, as `dav format` still formats them.
      console.error(`${file}: ${errorMessage(error)}`);
      unread = true;
    }
  }
  if (unread) return EXIT_USAGE;
  return clean ? EXIT_OK : EXIT_FAILED;
}
