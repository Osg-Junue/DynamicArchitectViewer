import type { VNode } from '../scene/vnode';

/** Element and attribute names that a scene builds; anything else is a bug, not input. */
const NAME = /^[A-Za-z][\w:-]*$/;

/** Characters that XML 1.0 does not allow anywhere in a document. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: these are the characters to remove.
const INVALID_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu;

function escapeEntities(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Escapes `&`, `<`, `>`, and `"` for safe interpolation in HTML text or quoted attributes. */
export function escapeHtml(s: string): string {
  return escapeEntities(s).replace(/"/g, '&quot;');
}

/**
 * Anything `escapeText` or `escapeAttr` changes. Nearly every string of a scene holds none of it
 * (a class, a path, a color), and is then written as it is, after one look instead of five.
 */
// biome-ignore lint/suspicious/noControlCharactersInRegex: these are the characters to look for.
const TO_ESCAPE = /[&<>"\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/u;

function escapeText(s: string): string {
  return TO_ESCAPE.test(s) ? escapeEntities(s.replace(INVALID_XML, '')) : s;
}

function escapeAttr(s: string): string {
  return TO_ESCAPE.test(s) ? escapeHtml(s.replace(INVALID_XML, '')) : s;
}

/** Any character XML does not allow, looked for once (`INVALID_XML` replaces them all). */
// biome-ignore lint/suspicious/noControlCharactersInRegex: these are the characters to look for.
const HAS_INVALID = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/u;

/** A text without the characters XML does not allow, as `toXml` writes it but for escapes. */
export function allowedInXml(s: string): string {
  return HAS_INVALID.test(s) ? s.replace(INVALID_XML, '') : s;
}

/** The names found well-formed so far: a scene uses a few dozen of them, thousands of times. */
const checkedNames = new Set<string>();

function checkName(name: string, what: string): void {
  if (checkedNames.has(name)) return;
  if (!NAME.test(name)) throw new Error(`Invalid ${what} name: ${name}`);
  checkedNames.add(name);
}

/**
 * Serializes a scene to XML. User-provided strings only ever reach text and attribute values,
 * which are escaped, so a label cannot add markup to the file.
 */
export function toXml(node: VNode): string {
  if (typeof node === 'string') return escapeText(node);
  checkName(node.tag, 'element');
  let out = `<${node.tag}`;
  const { attrs, children } = node;
  for (const name in attrs) {
    checkName(name, 'attribute');
    const value = attrs[name];
    // A number is written in digits, a point, a sign and an exponent: nothing to escape.
    out += ` ${name}="${typeof value === 'number' ? value : escapeAttr(String(value))}"`;
  }
  if (children.length === 0) return `${out}/>`;
  out += '>';
  for (let i = 0; i < children.length; i++) out += toXml(children[i] as VNode);
  return `${out}</${node.tag}>`;
}
