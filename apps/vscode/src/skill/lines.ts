import { type Diagnostic, formatDiagnostic } from '../dsl';
import { lineAtOffset } from '../model/text';

/**
 * A text from a diagram, as part of one printed line. A label can hold a line break (`\n`), and
 * printed as it is, what follows the break would start a line of its own: one that reads as if
 * the script had said it. An agent takes the lines of a script for facts about the diagram, so
 * a diagram must not be able to write them. Other control characters go the same way, since a
 * terminal acts on some of them, and so do the line and paragraph separators (U+2028, U+2029),
 * which some readers split lines at. A tab stays: code is printed with the tabs it has.
 */
export const oneLine = (text: string): string =>
  text.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, (run) => (/^\t+$/.test(run) ? run : ' '));

function location(text: string, offset: number): string {
  const clamped = Number.isNaN(offset) ? 0 : Math.max(0, Math.min(text.length, Math.trunc(offset)));
  const column = clamped === 0 ? 1 : clamped - text.lastIndexOf('\n', clamped - 1);
  return `${lineAtOffset(text, clamped)}:${column}`;
}

/** A diagnostic as one line that names its place: `file:line:column: severity code: message`. */
export function diagnosticLine(file: string, text: string, d: Diagnostic): string {
  return oneLine(
    `${file}:${location(text, d.from)}: ${d.severity} ${d.code}: ${formatDiagnostic(d)}`,
  );
}
