import type { VElement, VNode } from '../scene';
import type { Clock, Interval, Timing } from './svgClock';
import { allowedInXml } from './xml';

/**
 * Writes the scenes of all the steps as one scene. Each element of a step's scene is written once
 * for every step that draws it the same, and shown whenever one of them is on screen: the whole
 * scene is not copied for each step, and a file of many steps plays as lightly as one of few.
 *
 * A zone, a station, a rail or a trunk, the layers and the scene are matched across steps by
 * their own attributes (a station keeps its name and its place), and their children are merged the
 * same way: a station whose badge changes keeps one circle and one name, and holds each badge. Any
 * other element is matched by all it holds. Children are merged in an order that keeps the order
 * of every step, so that each moment draws its step's elements over one another as that step does.
 * Dimming, the one attribute a matched element changes between steps, becomes an animation.
 */

export interface StepScene {
  scene: VElement;
  /** When the step is on screen. */
  span: Interval;
}

const DIMMED = 'dav-dimmed';

interface Shared {
  tag: string;
  /** Its attributes, with a class `dav-dimmed` taken out of a matched element (`dimmedClass`). */
  attrs: Record<string, string | number>;
  /** Matched by its own attributes, its children merged one by one; else matched as a whole. */
  matched: boolean;
  /** What it is matched by among the children of a matched element (else not needed: -1). */
  key: number;
  children: Array<Shared | string>;
  /** When each step that draws it shows it. */
  shown: Interval[];
  /** Whether each step that draws it dims it, from the time that step first shows it. */
  dims: Array<readonly [start: number, dimmed: boolean]>;
  /** Its class when dimmed. */
  dimmedClass?: string;
}

/** A merged copy of the step scenes: one element for each element that one or more steps draw. */
export function shareScenes(
  scenes: readonly StepScene[],
  timing: Timing,
  clock: Clock,
  dimmedOpacity: string,
): VElement | null {
  const first = scenes[0];
  if (!first) return null;
  const keys = new Map<string, number>();
  const intern = (text: string): number => {
    let id = keys.get(text);
    if (id === undefined) {
      id = keys.size;
      keys.set(text, id);
    }
    return id;
  };

  const isMatched = (el: VElement): boolean =>
    el.tag === 'g' &&
    (el.attrs['data-id'] !== undefined ||
      el.attrs['data-ids'] !== undefined ||
      /^dav-(scene|layer-)/.test(String(el.attrs.class ?? '')));

  /** A matched element's own attributes, without its dimming. */
  const ownAttrs = (el: VElement): { attrs: VElement['attrs']; dimmed: boolean } => {
    const names = String(el.attrs.class ?? '').split(' ');
    if (!names.includes(DIMMED)) return { attrs: el.attrs, dimmed: false };
    return {
      attrs: { ...el.attrs, class: names.filter((name) => name !== DIMMED).join(' ') },
      dimmed: true,
    };
  };

  const keyOf = (node: VNode): number => {
    if (typeof node === 'string') return intern(`\0${node}`);
    if (!isMatched(node)) return intern(rawKey(node));
    return intern(`\u0001${rawKey({ tag: node.tag, attrs: ownAttrs(node).attrs, children: [] })}`);
  };

  const create = (el: VElement, key: number): Shared => {
    const matched = isMatched(el);
    const { attrs, dimmed } = matched ? ownAttrs(el) : { attrs: el.attrs, dimmed: false };
    return {
      tag: el.tag,
      attrs,
      matched,
      key,
      // An element matched as a whole has the same children in every step that draws it.
      children: matched ? [] : el.children.map((c) => (typeof c === 'string' ? c : create(c, -1))),
      shown: [],
      dims: [],
      ...(dimmed ? { dimmedClass: String(el.attrs.class) } : {}),
    };
  };

  /** Adds a step's element to the shared one it was matched with, shown during `around`. */
  const enter = (shared: Shared, el: VElement, around: readonly Interval[]): void => {
    const own = timing.get(el);
    const shown = own ? intersect(own, around) : around;
    const start = shown[0]?.[0];
    if (start === undefined) return;
    for (const [a, b] of shown) {
      // Joined to the last one when it starts where that one runs: `union` joins them too.
      const last = shared.shown[shared.shown.length - 1];
      if (last && b > a && a >= last[0] && a <= last[1]) {
        shared.shown[shared.shown.length - 1] = [last[0], Math.max(last[1], b)];
      } else shared.shown.push([a, b]);
    }
    if (!shared.matched) {
      el.children.forEach((child, i) => {
        const into = shared.children[i];
        if (typeof child !== 'string' && typeof into === 'object') enter(into, child, shown);
      });
      return;
    }
    const { dimmed } = ownAttrs(el);
    shared.dims.push([start, dimmed]);
    if (dimmed) shared.dimmedClass = String(el.attrs.class);
    const before = shared.children;
    const incoming = el.children;
    const incomingKeys = incoming.map(keyOf);
    const beforeKeys = before.map((c) => (typeof c === 'string' ? keyOf(c) : c.key));
    // The same children as before, in the same order: each entered into its own.
    if (
      beforeKeys.length === incomingKeys.length &&
      beforeKeys.every((k, n) => k === incomingKeys[n])
    ) {
      before.forEach((into, n) => {
        const child = incoming[n] as VNode;
        if (typeof into === 'object' && typeof child === 'object') enter(into, child, shown);
      });
      return;
    }
    const pairs = commonOrder(beforeKeys, incomingKeys);
    const merged: Array<Shared | string> = [];
    let i = 0;
    let j = 0;
    const add = (k: number) => {
      const node = incoming[k] as VNode;
      if (typeof node === 'string') {
        merged.push(node);
        return;
      }
      const fresh = create(node, incomingKeys[k] as number);
      enter(fresh, node, shown);
      merged.push(fresh);
    };
    for (const [a, b] of pairs) {
      while (i < a) merged.push(before[i++] as Shared | string);
      while (j < b) add(j++);
      const into = before[i++] as Shared | string;
      const child = incoming[j++] as VNode;
      if (typeof into === 'object' && typeof child === 'object') enter(into, child, shown);
      merged.push(into);
    }
    while (i < before.length) merged.push(before[i++] as Shared | string);
    while (j < incoming.length) add(j++);
    shared.children = merged;
  };

  const root = create(first.scene, keyOf(first.scene));
  for (const { scene, span } of scenes) {
    if (keyOf(scene) !== root.key) throw new Error('Step scenes differ at their root');
    enter(root, scene, [span]);
  }

  const write = (shared: Shared, around: readonly Interval[]): VElement | null => {
    const shown = union(shared.shown);
    if (shown.length === 0) return null;
    const el: VElement = { tag: shared.tag, attrs: { ...shared.attrs }, children: [] };
    for (const child of shared.children) {
      if (typeof child === 'string') el.children.push(child);
      else {
        const written = write(child, shown);
        if (written) el.children.push(written);
      }
    }
    const dims = [...shared.dims].sort((p, q) => p[0] - q[0]);
    if (shared.dimmedClass !== undefined && dims.every(([, dimmed]) => dimmed)) {
      el.attrs.class = shared.dimmedClass;
    } else if (dims.some(([, dimmed]) => dimmed)) {
      // Dimmed in some steps only: by the value of the class's rule, from the first step on.
      const keys: Array<[number, string]> = [];
      for (const [start, dimmed] of dims) {
        const value = dimmed ? dimmedOpacity : '1';
        if (keys[keys.length - 1]?.[1] !== value) keys.push([keys.length === 0 ? 0 : start, value]);
      }
      if (keys[0]?.[1] === dimmedOpacity) el.attrs.opacity = dimmedOpacity;
      clock.switches(el, 'opacity', keys);
    }
    if (sameIntervals(shown, around)) return el;
    // A group is shown from a wrapper that a browser skips while it is hidden; a hidden line, shape
    // or text it skips as it is (`Clock.showWrappedDuring`).
    return el.tag === 'g' ? clock.showWrappedDuring([el], shown) : clock.showDuring(el, shown);
  };
  return write(root, [[0, clock.total]]);
}

/**
 * A text the same for two elements exactly when `toXml` writes them the same, and quicker to make:
 * names as they are (`toXml` lets only plain ones through), each value and each run of text
 * unescaped, without what XML does not allow (as `toXml` drops it), after its length.
 */
function rawKey(node: VElement): string {
  let out = node.tag;
  for (const name in node.attrs) {
    const value = node.attrs[name];
    const text = typeof value === 'number' ? String(value) : allowedInXml(String(value));
    out += ` ${name}=${text.length}"${text}`;
  }
  if (node.children.length === 0) return `${out}/`;
  out += '{';
  // Texts side by side are written as one.
  let run = '';
  const endRun = (): void => {
    const text = allowedInXml(run);
    if (text !== '') out += `${text.length}"${text}`;
    run = '';
  };
  for (const child of node.children) {
    if (typeof child === 'string') run += child;
    else {
      endRun();
      out += rawKey(child);
    }
  }
  endRun();
  return `${out}}`;
}

/**
 * The pairs of places, in `a` and in `b`, of a longest list of keys that both hold in the same
 * order.
 */
export function commonOrder(a: readonly number[], b: readonly number[]): Array<[number, number]> {
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let endA = a.length;
  let endB = b.length;
  while (endA > head && endB > head && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const pairs: Array<[number, number]> = [];
  for (let k = 0; k < head; k++) pairs.push([k, k]);
  const n = endA - head;
  const m = endB - head;
  if (n > 0 && m > 0) {
    // The length of the longest common list of the rest of `a` from i and of `b` from j.
    const w = m + 1;
    const rest = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        rest[i * w + j] =
          a[head + i] === b[head + j]
            ? (rest[(i + 1) * w + j + 1] as number) + 1
            : Math.max(rest[(i + 1) * w + j] as number, rest[i * w + j + 1] as number);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[head + i] === b[head + j]) {
        pairs.push([head + i, head + j]);
        i++;
        j++;
      } else if ((rest[(i + 1) * w + j] as number) >= (rest[i * w + j + 1] as number)) i++;
      else j++;
    }
  }
  for (let k = 0; k < a.length - endA; k++) pairs.push([endA + k, endB + k]);
  return pairs;
}

/** The intervals in order, those that overlap or touch made one. */
function union(intervals: readonly Interval[]): Interval[] {
  const sorted = [...intervals].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const out: Array<[number, number]> = [];
  for (const [a, b] of sorted) {
    if (b <= a) continue;
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** The times in both lists of intervals. */
function intersect(p: readonly Interval[], q: readonly Interval[]): Interval[] {
  const out: Interval[] = [];
  for (const [a, b] of p) {
    for (const [c, d] of q) {
      const from = Math.max(a, c);
      const to = Math.min(b, d);
      if (to > from) out.push([from, to]);
    }
  }
  return union(out);
}

function sameIntervals(p: readonly Interval[], q: readonly Interval[]): boolean {
  return p.length === q.length && p.every(([a, b], i) => a === q[i]?.[0] && b === q[i]?.[1]);
}
