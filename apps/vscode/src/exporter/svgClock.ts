import type { Layout, Rect } from '../layout';
import type { DavDocument } from '../model/types';
import {
  clamp,
  HOLD_MS,
  h,
  type Packet,
  PHASE_MS,
  type ResolvedView,
  resolveView,
  round,
  type VElement,
  type VNode,
} from '../scene';

/** Time between two recorded positions of a moving packet; the viewer interpolates between. */
export const SAMPLE_MS = 66;
const CAMERA_SPLINE = '0.2 0.8 0.3 1';
const LINEAR_SPLINE = '0 0 1 1';

export type Interval = readonly [start: number, end: number];

/**
 * When a step shows the elements of its scene that it does not show whenever their parent is
 * shown: the phases a flow is lit in, for one.
 */
export type Timing = Map<VElement, readonly Interval[]>;

export interface PhaseSlot {
  packets: Packet[];
  start: number;
  /** The last phase stays on screen until the step ends, as in the preview. */
  end: number;
  durationMs: number;
}

export interface StepSlot {
  /** The step's place in the diagram, which an export of one step keeps. */
  index: number;
  view: ResolvedView;
  start: number;
  phasesEnd: number;
  end: number;
  phases: PhaseSlot[];
}

/**
 * Plays every step at 1x, as "Play all" does: each phase in turn, then a hold. With `only`, plays
 * that one step, as "Play step" does. `pace` may time the phases again before they are laid
 * out, once every step is resolved.
 */
export function schedule(
  doc: DavDocument,
  layout: Layout,
  only?: number,
  pace?: (views: readonly ResolvedView[]) => void,
): { steps: StepSlot[]; total: number } {
  let t = 0;
  const indices = only === undefined ? doc.steps.map((_, i) => i) : [only];
  const resolved = indices.map((i) => ({ i, view: resolveView(doc, layout, i) }));
  pace?.(resolved.map((r) => r.view));
  const steps = resolved.map(({ i, view }): StepSlot => {
    const start = t;
    const phases = view.phases.map((packets, j): PhaseSlot => {
      const durationMs = view.phaseDurations[j] ?? PHASE_MS;
      const slot = { packets, start: t, end: 0, durationMs };
      t += durationMs;
      return slot;
    });
    const phasesEnd = t;
    t += HOLD_MS;
    phases.forEach((phase, j) => {
      phase.end = phases[j + 1]?.start ?? t;
    });
    return { index: i, view, start, phasesEnd, end: t, phases };
  });
  return { steps, total: t };
}

/** The parts of a span that none of the intervals cover. */
export function complement(intervals: readonly Interval[], [from, to]: Interval): Interval[] {
  const out: Interval[] = [];
  let t = from;
  for (const [a, b] of [...intervals].sort((x, y) => x[0] - y[0])) {
    if (a > t) out.push([t, Math.min(a, to)]);
    t = Math.max(t, b);
  }
  if (t < to) out.push([t, to]);
  return out;
}

/** SMIL animations that all last the whole playback and repeat, so that they stay in step. */
export class Clock {
  constructor(readonly total: number) {}

  #keyTime(t: number): string {
    return String(Number(clamp(t / this.total, 0, 1).toFixed(5)));
  }

  #timing(): Record<string, string> {
    return { dur: `${Math.round(this.total)}ms`, repeatCount: 'indefinite' };
  }

  /** Shows an element only during the intervals, and as at the start for viewers without SMIL. */
  showDuring<T extends VElement>(el: T, intervals: readonly Interval[]): T {
    const shownAt = (t: number) => intervals.some(([a, b]) => a <= t && t < b);
    const changes = [...new Set(intervals.flat().filter((t) => t > 0 && t < this.total))].sort(
      (a, b) => a - b,
    );
    const keys: Array<[number, boolean]> = [[0, shownAt(0)]];
    for (const t of changes) {
      const shown = shownAt(t);
      if (shown !== keys[keys.length - 1]?.[1]) keys.push([t, shown]);
    }
    if (!shownAt(0)) el.attrs.display = 'none';
    this.switches(
      el,
      'display',
      keys.map(([t, shown]) => [t, shown ? 'inline' : 'none']),
    );
    return el;
  }

  /**
   * Shows elements only during the intervals, as `showDuring` does, from an <a> without a link
   * around them, which draws as a <g> would. Hidden, a <g> still costs Chromium and WebKit on every
   * frame: they lay out what a hidden <g> holds, as they do a <defs>, and the camera's viewBox
   * animation has every text in it laid out again; a hidden <a> they skip. (A nested <svg> is
   * skipped too, but Chromium does not play a display animation inside a hidden one.) A page's
   * rules for `a` are kept off an inlined file by a rule of the file's stylesheet
   * (`WRAPPER_RESET` in svg.ts), which unsets everything on the wrapper; it also unsets the display
   * attribute, so an inline style says `display: none` again where the elements are hidden at the
   * start, for viewers without SMIL. SMIL's display animation overrides both.
   */
  showWrappedDuring(children: VElement[], intervals: readonly Interval[]): VElement {
    const el = this.showDuring(h('a', {}, ...children), intervals);
    if (el.attrs.display === 'none') el.attrs.style = 'display:none';
    return el;
  }

  /**
   * Gives an attribute the values from the times on which they start, each held until the next;
   * nothing when there is one value. The element keeps its own value for viewers without SMIL.
   */
  switches(el: VElement, attributeName: string, keys: ReadonlyArray<readonly [number, string]>) {
    if (keys.length < 2) return;
    el.children.push(
      h('animate', {
        attributeName,
        values: keys.map(([, value]) => value).join(';'),
        keyTimes: keys.map(([t]) => this.#keyTime(t)).join(';'),
        calcMode: 'discrete',
        ...this.#timing(),
      }),
    );
  }

  /**
   * Moves an attribute through values at given times, holding the first and last ones before
   * and after. `null` when it never changes.
   */
  track(
    attributeName: string,
    keys: ReadonlyArray<readonly [number, string]>,
    options: { eased?: boolean; translate?: boolean } = {},
  ): VElement | null {
    const first = keys[0];
    const last = keys[keys.length - 1];
    if (!first || !last || keys.every(([, v]) => v === first[1])) return null;
    const all: Array<readonly [number, string]> = [];
    for (const key of [[0, first[1]] as const, ...keys, [this.total, last[1]] as const]) {
      const prev = all[all.length - 1];
      if (prev && prev[0] === key[0] && prev[1] === key[1]) continue;
      const prev2 = all[all.length - 2];
      if (!options.eased && prev && prev2 && prev2[1] === key[1] && prev[1] === key[1]) {
        all[all.length - 1] = key;
        continue;
      }
      all.push(key);
    }
    const splines = options.eased
      ? {
          calcMode: 'spline',
          keySplines: all
            .slice(1)
            .map(([, v], i) => (v === all[i]?.[1] ? LINEAR_SPLINE : CAMERA_SPLINE))
            .join(';'),
        }
      : {};
    return h(options.translate ? 'animateTransform' : 'animate', {
      attributeName,
      ...(options.translate ? { type: 'translate' } : {}),
      values: all.map(([, v]) => v).join(';'),
      keyTimes: all.map(([t]) => this.#keyTime(t)).join(';'),
      ...splines,
      ...this.#timing(),
    });
  }
}

export const num = (v: number): string => String(round(v));
export const viewBoxOf = (r: Rect): string =>
  `${num(r.x)} ${num(r.y)} ${num(r.width)} ${num(r.height)}`;

export function roundRect(r: Rect): Record<'x' | 'y' | 'width' | 'height', string> {
  return { x: num(r.x), y: num(r.y), width: num(r.width), height: num(r.height) };
}

export function pushAll(el: VElement, ...children: Array<VElement | null>): VElement {
  for (const child of children) if (child) el.children.push(child);
  return el;
}

export function withAttrs(el: VElement, attrs: Record<string, string | number>): VElement {
  return { ...el, attrs: { ...el.attrs, ...attrs }, children: [...el.children] };
}

export function isElement(node: VNode | undefined): node is VElement {
  return typeof node === 'object';
}

export function childWithClass(el: VElement, cls: string): VElement | undefined {
  for (const child of el.children) {
    if (!isElement(child)) continue;
    if (
      String(child.attrs.class ?? '')
        .split(' ')
        .includes(cls)
    )
      return child;
    const found = childWithClass(child, cls);
    if (found) return found;
  }
  return undefined;
}

export function layer(scene: VElement, cls: string): VElement | undefined {
  return scene.children.find((c): c is VElement => isElement(c) && c.attrs.class === cls);
}
