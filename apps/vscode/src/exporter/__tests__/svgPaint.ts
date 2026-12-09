import type { VElement, VNode } from '../../scene';
import type { Interval, Timing } from '../svgClock';

/**
 * What an animated SVG paints at a moment, element by element in paint order, to compare the
 * exported file with the scenes it was made from without a browser.
 */

export interface XmlElement {
  tag: string;
  attrs: Map<string, string>;
  children: Array<XmlElement | string>;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"' };
const unescapeXml = (s: string) =>
  s.replace(/&(amp|lt|gt|quot);/g, (_, e: string) => ENTITIES[e] ?? e);

/** Reads the XML the exporter writes: elements, attributes in double quotes, escaped text. */
export function parseXml(text: string): XmlElement {
  const root: XmlElement = { tag: '#document', attrs: new Map(), children: [] };
  const stack = [root];
  const tag = /<(\/?)([A-Za-z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/y;
  let i = text.startsWith('<?xml') ? text.indexOf('?>') + 2 : 0;
  while (i < text.length) {
    const top = stack[stack.length - 1] as XmlElement;
    const lt = text.indexOf('<', i);
    const end = lt < 0 ? text.length : lt;
    const between = text.slice(i, end);
    if (between && (top !== root || between.trim())) top.children.push(unescapeXml(between));
    if (lt < 0) break;
    tag.lastIndex = lt;
    const m = tag.exec(text);
    if (!m) throw new Error(`Bad markup at ${lt}`);
    const [whole, close, name = '', attrText = '', selfClose] = m;
    if (close) {
      if (stack.pop()?.tag !== name) throw new Error(`Unexpected </${name}>`);
    } else {
      const attrs = new Map(
        [...attrText.matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [
          a[1] ?? '',
          unescapeXml(a[2] ?? ''),
        ]),
      );
      const el: XmlElement = { tag: name, attrs, children: [] };
      top.children.push(el);
      if (!selfClose) stack.push(el);
    }
    i = lt + whole.length;
  }
  const svg = root.children.find((c): c is XmlElement => typeof c === 'object');
  if (!svg || stack.length !== 1) throw new Error('No document');
  return svg;
}

export function findElement(
  el: XmlElement,
  test: (el: XmlElement) => boolean,
): XmlElement | undefined {
  if (test(el)) return el;
  for (const child of el.children) {
    if (typeof child === 'string') continue;
    const found = findElement(child, test);
    if (found) return found;
  }
  return undefined;
}

const DIMMED = 'dav-dimmed';
const ANIMATIONS = new Set(['animate', 'animateTransform']);

/** An element as it is painted: tag, attributes but those of visibility and dimming, opacity. */
function token(tag: string, attrs: Array<[string, string]>, opacity: number): string | null {
  const shown = attrs
    .filter(([name]) => name !== 'display' && name !== 'opacity')
    .map(([name, value]): [string, string] =>
      name === 'class'
        ? [
            name,
            value
              .split(' ')
              .filter((c) => c && c !== DIMMED)
              .join(' '),
          ]
        : [name, value],
    )
    .filter(([name, value]) => !(name === 'class' && value === ''))
    .sort(([a], [b]) => (a < b ? -1 : 1));
  // A group without attributes changes nothing in painting.
  if (tag === 'g' && shown.length === 0 && opacity === 1) return null;
  return `<${tag} ${shown.map(([name, value]) => `${name}=${value}`).join(' ')} opacity=${opacity}>`;
}

const dimmedOf = (cls: string | undefined) => (cls ?? '').split(' ').includes(DIMMED);

/**
 * Whether an element is a wrapper that draws as a group without attributes: an <a> without a link
 * and without attributes, or hidden at the start by its display attribute and a style that says it
 * again (`Clock.showWrappedDuring`).
 */
export function isWrapper(el: XmlElement): boolean {
  const hidden = el.attrs.get('display') === 'none';
  return (
    el.tag === 'a' &&
    [...el.attrs.keys()].sort().join() === (hidden ? 'display,style' : '') &&
    (!hidden || el.attrs.get('style') === 'display:none')
  );
}

/** The value of a discrete animation at a fraction of its loop. */
function discreteAt(animation: XmlElement, fraction: number): string {
  const values = (animation.attrs.get('values') ?? '').split(';');
  const times = (animation.attrs.get('keyTimes') ?? '').split(';').map(Number);
  let value = values[0] ?? '';
  times.forEach((t, i) => {
    if (t <= fraction) value = values[i] ?? value;
  });
  return value;
}

/** What an exported element paints at a fraction of the loop (its animations played). */
export function paintedAt(el: XmlElement, fraction: number, dimmedOpacity: number): string[] {
  const out: string[] = [];
  const visit = (node: XmlElement | string) => {
    if (typeof node === 'string') {
      out.push(`#${node}`);
      return;
    }
    if (ANIMATIONS.has(node.tag)) return;
    const animated = (name: string) =>
      node.children.find(
        (c): c is XmlElement =>
          typeof c === 'object' && c.tag === 'animate' && c.attrs.get('attributeName') === name,
      );
    const display = animated('display');
    if ((display ? discreteAt(display, fraction) : node.attrs.get('display')) === 'none') return;
    const opacityAnimation = animated('opacity');
    const opacity = opacityAnimation
      ? Number(discreteAt(opacityAnimation, fraction))
      : dimmedOf(node.attrs.get('class'))
        ? dimmedOpacity
        : Number(node.attrs.get('opacity') ?? 1);
    // A wrapper changes nothing in painting but when its contents are shown.
    const open = isWrapper(node) ? null : token(node.tag, [...node.attrs], opacity);
    if (open) out.push(open);
    for (const child of node.children) visit(child);
    if (open) out.push(`</${node.tag}>`);
  };
  visit(el);
  return out;
}

/** What a step's own scene paints at a moment, its elements shown as `timing` says. */
export function scenePaintedAt(
  scene: VElement,
  timing: Timing,
  t: number,
  dimmedOpacity: number,
): string[] {
  const out: string[] = [];
  const during = (intervals: readonly Interval[]) => intervals.some(([a, b]) => a <= t && t < b);
  const visit = (node: VNode) => {
    if (typeof node === 'string') {
      out.push(`#${node}`);
      return;
    }
    const shown = timing.get(node);
    if (shown && !during(shown)) return;
    const opacity = dimmedOf(String(node.attrs.class ?? ''))
      ? dimmedOpacity
      : Number(node.attrs.opacity ?? 1);
    const open = token(
      node.tag,
      Object.entries(node.attrs).map(([name, value]) => [name, String(value)]),
      opacity,
    );
    if (open) out.push(open);
    for (const child of node.children) visit(child);
    if (open) out.push(`</${node.tag}>`);
  };
  visit(scene);
  return out;
}
