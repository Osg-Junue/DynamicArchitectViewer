import '../scene/registerLayoutEvaluator';
import { parse } from '../dsl';
import { computeLayout, type Layout } from '../layout';
import { escapeJsonForHtml } from '../model/text';
import type { DavDocument, DavLocale } from '../model/types';
import { EXPORT_DATA_ELEMENT_ID } from '../runtime/constants';
import playerStyles from '../runtime/generated/player.css?raw';
import runtimeScript from '../runtime/generated/player.js?raw';
import type { IconShapes } from '../scene/icons';
import { type RoutedAhead, routeAhead } from '../scene/rails';
import { resolveView } from '../scene/resolve';
import { collectUsedIcons } from './icons';
import { escapeHtml } from './xml';

export const EXPORT_FORMAT = 'dynamic-architect-viewer';
export const EXPORT_FORMAT_VERSION = 1;
export { EXPORT_DATA_ELEMENT_ID };

/** JSON embedded in exported HTML. `dsl` is the source of truth for re-import. */
export interface ExportPayload {
  format: typeof EXPORT_FORMAT;
  version: number;
  locale: DavLocale;
  dsl: string;
  document: DavDocument;
  layout: Layout;
  /** Artwork of the icons this document uses; the runtime bundles none. */
  icons: IconShapes;
  /** The rails of the overview and of every step (one routing), routed here; the runtime routes none. */
  rails: RoutedAhead;
  /** Start with representative edge labels visible on overview and steps. */
  showLabels?: boolean;
}

/**
 * A script as a page can carry it inline. A browser hashes the script it has parsed, and the HTML
 * parser reads U+0000 as U+FFFD and a carriage return as a line feed: a script that holds either is
 * another text in the browser than the one hashed here, and the page's own policy blocks it. A
 * minifier may write the `\0` of a string as the character itself, so both are written here as
 * JavaScript reads them all the same: `\x00`, which no digit after it turns into another escape,
 * and the line feed that a carriage return is in a template and between statements.
 */
export function inlineScript(script: string): string {
  return script.replace(/\0/g, '\\x00').replace(/\r\n?/g, '\n');
}

const PLAYER_SCRIPT = inlineScript(runtimeScript);
// Vite leaves a build marker comment at the end of the extracted CSS.
const PLAYER_CSS = playerStyles.replace(/\/\*[\s\S]*?\*\//g, '').trim();
const PAGE_STYLES = `html,body{margin:0;height:100%;background:var(--dav-bg);overflow:hidden}${PLAYER_CSS}`;

export interface ExportOptions {
  locale?: DavLocale;
  /** Start the player with edge labels shown on overview and steps. */
  labels?: boolean;
}

/**
 * Generates a self-contained HTML file: no external requests, works from file://.
 * A strict Content-Security-Policy allows only the exact inline script and style
 * (by SHA-256 hash); user content is carried as escaped JSON and rendered via DOM APIs.
 */
export async function exportHtml(dsl: string, options: ExportOptions = {}): Promise<string> {
  const { document } = parse(dsl);
  const locale = options.locale ?? 'en';
  const layout = computeLayout(document);
  const payload: ExportPayload = {
    format: EXPORT_FORMAT,
    version: EXPORT_FORMAT_VERSION,
    locale,
    // With LF line ends, as the document read from it has: a checkout that gives the text CR LF
    // leaves the escaped `\r\n` in a file as it is, and `dav export --check` would call the same
    // diagram out of date on one machine and up to date on another.
    dsl: dsl.replace(/\r\n/g, '\n'),
    document,
    layout,
    icons: collectUsedIcons(document),
    // One router serves every view of a layout and stays with it (`scene/resolve.ts`): the
    // overview of a copy routes them all.
    rails: routeAhead(() => resolveView(document, structuredClone(layout), null)),
    ...(options.labels ? { showLabels: true } : {}),
  };

  assertSafeInline(PLAYER_SCRIPT, 'runtime script');
  assertSafeInline(PAGE_STYLES, 'styles');
  const [scriptHash, styleHash] = await pageHashes(PLAYER_SCRIPT, PAGE_STYLES);
  const csp = [
    "default-src 'none'",
    `script-src 'sha256-${scriptHash}'`,
    `style-src 'sha256-${styleHash}'`,
    'img-src data:',
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ');

  const title = escapeHtml(document.title || 'DynamicArchitectViewer');
  return [
    '<!DOCTYPE html>',
    `<html lang="${locale}">`,
    '<head>',
    '<meta charset="UTF-8">',
    `<meta http-equiv="Content-Security-Policy" content="${escapeHtml(csp)}">`,
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<meta name="generator" content="${EXPORT_FORMAT}/${EXPORT_FORMAT_VERSION}">`,
    `<title>${title}</title>`,
    `<style>${PAGE_STYLES}</style>`,
    '</head>',
    '<body>',
    `<script type="application/json" id="${EXPORT_DATA_ELEMENT_ID}">${escapeJsonForHtml(JSON.stringify(payload))}</script>`,
    `<script>${PLAYER_SCRIPT}</script>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

function assertSafeInline(content: string, what: string): void {
  if (/<\/(script|style)/i.test(content) || content.includes('<!--')) {
    throw new Error(`Inline ${what} contains a sequence that would break out of its element`);
  }
  // The browser would hash another text than the page's policy names, and block it.
  if (/[\0\r]/.test(content)) {
    throw new Error(`Inline ${what} contains a character that the HTML parser reads as another`);
  }
}

/** The hashes of the player and its styles, which are the same for every export. */
let hashes: { script: string; style: string; both: Promise<[string, string]> } | undefined;

function pageHashes(script: string, style: string): Promise<[string, string]> {
  if (hashes?.script !== script || hashes.style !== style) {
    const both = Promise.all([sha256(script), sha256(style)]);
    hashes = { script, style, both };
    // A hash that failed is worked out again next time.
    both.catch(() => {
      if (hashes?.both === both) hashes = undefined;
    });
  }
  return hashes.both;
}

async function sha256(content: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
  let binary = '';
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary);
}
