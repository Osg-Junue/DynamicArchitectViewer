import { EXPORT_DATA_ELEMENT_ID, EXPORT_FORMAT, EXPORT_FORMAT_VERSION } from './export';

export type ImportResult =
  | { ok: true; dsl: string; source: 'html' | 'dsl' }
  | { ok: false; reason: 'unrecognized-html' | 'unsupported-version' | 'corrupt' };

/**
 * Extracts DSL from an exported HTML file or returns plain DSL text as is.
 * Only our own export format is recognized; the embedded JSON is never executed.
 */
export function importContent(content: string): ImportResult {
  // No DSL statement starts with `<`, so anything that does is markup.
  if (!content.trimStart().startsWith('<')) return { ok: true, dsl: content, source: 'dsl' };

  // The first data element and the first end of a script after it: found with indexOf, since a
  // regex for them would scan to the end of the file from every opening tag without an end.
  const open = `<script type="application/json" id="${EXPORT_DATA_ELEMENT_ID}">`;
  const start = dataElementStart(content, open);
  const end = start < 0 ? -1 : content.indexOf('</script>', start + open.length);
  const json = end < 0 ? '' : content.slice(start + open.length, end);
  if (!json) return { ok: false, reason: 'unrecognized-html' };

  let payload: unknown;
  try {
    payload = JSON.parse(json);
  } catch {
    return { ok: false, reason: 'corrupt' };
  }
  if (!isRecord(payload) || payload.format !== EXPORT_FORMAT) {
    return { ok: false, reason: 'unrecognized-html' };
  }
  // Versions are counted from 1: 0, -1 or 0.5 is no version that was written.
  const { version } = payload;
  if (
    typeof version !== 'number' ||
    !Number.isInteger(version) ||
    version < 1 ||
    version > EXPORT_FORMAT_VERSION
  ) {
    return { ok: false, reason: 'unsupported-version' };
  }
  if (typeof payload.dsl !== 'string') return { ok: false, reason: 'corrupt' };
  return { ok: true, dsl: payload.dsl, source: 'html' };
}

/**
 * Where the first data element that is not inside an HTML comment starts, or -1: the page does
 * not read one in a comment, so a copy commented out before the real one is not imported.
 */
function dataElementStart(content: string, open: string): number {
  let at = content.indexOf(open);
  let from = 0;
  while (at >= 0) {
    const comment = content.indexOf('<!--', from);
    if (comment < 0 || comment > at) return at;
    // `<!-->` and `<!--->` end where they start, as a browser reads them.
    const end = content.indexOf('-->', comment + 2);
    if (end < 0) return -1;
    from = end + 3;
    if (at < from) at = content.indexOf(open, from);
  }
  return -1;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}
