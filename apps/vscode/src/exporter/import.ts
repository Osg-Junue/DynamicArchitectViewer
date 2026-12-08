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
 * The start of an HTML comment, or of an element whose text a browser does not read as markup:
 * no comment starts inside a `<style>`, a `<script>` or a `<title>`, whatever it holds.
 */
const SKIPPED = /<!--|<(script|style|textarea|title|xmp|iframe|noembed|noframes)(?=[\s/>])/gi;

/**
 * Where the first data element that the page reads starts, or -1: the page does not read one in
 * a comment, so a copy commented out before the real one is not imported, nor one in the text of
 * another element such as a `<script>`.
 */
function dataElementStart(content: string, open: string): number {
  let at = content.indexOf(open);
  let from = 0;
  while (at >= 0) {
    SKIPPED.lastIndex = from;
    const skipped = SKIPPED.exec(content);
    if (!skipped || skipped.index >= at) return at;
    const name = skipped[1];
    if (name) {
      // Its text runs to its end tag, with any comment or tag in it.
      const close = new RegExp(`</${name}(?=[\\s/>])`, 'gi');
      close.lastIndex = SKIPPED.lastIndex;
      if (!close.exec(content)) return -1;
      from = close.lastIndex;
    } else {
      // `<!-->` and `<!--->` end where they start, as a browser reads them.
      const end = content.indexOf('-->', skipped.index + 2);
      if (end < 0) return -1;
      from = end + 3;
    }
    if (at < from) at = content.indexOf(open, from);
  }
  return -1;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}
