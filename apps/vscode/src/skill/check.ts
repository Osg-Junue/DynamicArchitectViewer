import { writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { format, parse } from '../dsl';
import { synthesizedConnections } from '../model/connections';
import { layoutMap } from './layoutMap';
import { layoutReport } from './layoutReport';
import { diagnosticLine, oneLine, readDav } from './lines';
import { reviewDetail } from './review';

/**
 * The checker bundled with the agent skill: the diagnostics and formatter of the extension,
 * for agents that cannot see the editor. With `--detail` it also reports where a diagram that
 * compiles says less than it could, or shows a text cut off, and describes its layout. With
 * `--map` it says which node is where.
 */

export const CHECK_SCRIPT_USAGE =
  'Usage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...';

const EXIT_OK = 0;
const EXIT_DIAGNOSTICS = 1;
const EXIT_USAGE = 2;

/** Prints the result for one file, and returns whether nothing was reported. */
function checkFile(file: string, write: boolean, detail: boolean, map: boolean): boolean {
  let text = readDav(file);
  if (write) {
    const formatted = format(text);
    if (formatted !== text) {
      writeFileSync(file, formatted);
      text = formatted;
    }
  }

  const { document, diagnostics } = parse(text);
  // Every line carries texts of the diagram, and none of them may start a line of its own.
  const say = (line: string) => console.log(oneLine(line));
  for (const d of diagnostics) say(diagnosticLine(file, text, d));
  // Hints describe the diagram, so they wait until it compiles.
  const hints = detail && diagnostics.length === 0 ? reviewDetail(document) : [];
  for (const hint of hints) say(`${file}: hint ${hint.code}: ${hint.message}`);
  // The layout is described, not judged: its lines and notes do not fail the check.
  if (detail && diagnostics.length === 0) {
    const { summary, notes } = layoutReport(document);
    for (const line of summary) say(`${file}: ${line}`);
    for (const note of notes) say(`${file}: note ${note.code}: ${note.message}`);
  }
  // The map is asked for by itself: it is long, and a file can be got right without it.
  if (map && diagnostics.length === 0) {
    for (const line of layoutMap(document)) say(`${file}: map: ${line}`);
  }

  if (diagnostics.length === 0 && hints.length === 0) {
    const { nodes, steps } = document;
    const connections = synthesizedConnections(document);
    say(`${file}: ok (${nodes.length} nodes, ${connections.length} edges, ${steps.length} steps)`);
  }
  return diagnostics.length === 0 && hints.length === 0;
}

/**
 * Runs the checker on its arguments and returns the exit code. `usage` and `help` are what the
 * command that runs it shows, and `files` gives the files the names after the options stand for
 * (the command line expands a pattern). The arguments are read as `node:util` reads them: `--`
 * ends the options, so that a file after it may start with a dash; an option the checker does
 * not have throws.
 */
export function runCheck(
  args: readonly string[],
  usage = CHECK_SCRIPT_USAGE,
  help = usage,
  files: (names: string[]) => string[] = (names) => names,
): number {
  const { values, positionals } = parseArgs({
    args: [...args],
    allowPositionals: true,
    options: {
      write: { type: 'boolean' },
      detail: { type: 'boolean' },
      map: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) {
    console.log(help);
    return EXIT_OK;
  }
  const named = files(positionals);
  if (named.length === 0) {
    console.error(usage);
    return EXIT_USAGE;
  }

  let clean = true;
  let unread = false;
  for (const file of named) {
    try {
      const { write = false, detail = false, map = false } = values;
      if (!checkFile(file, write, detail, map)) clean = false;
    } catch (error) {
      // The other files are still checked: one that cannot be read hides nothing of theirs.
      console.error(`${file}: ${error instanceof Error ? error.message : String(error)}`);
      unread = true;
    }
  }
  if (unread) return EXIT_USAGE;
  return clean ? EXIT_OK : EXIT_DIAGNOSTICS;
}
