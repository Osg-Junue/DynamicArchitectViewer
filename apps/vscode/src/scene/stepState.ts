import {
  type Animation,
  type COLOR_RESET,
  type ColorName,
  type DavDocument,
  type DavStep,
  packetNumber,
} from '../model/types';

/** What the `state` statements of a step make of one target, taken together. */
export type Override = Partial<{
  badge: string;
  visible: boolean;
  color: ColorName | typeof COLOR_RESET;
}>;

/**
 * What a step shows of its nodes and what it emphasizes, with all its statements taken together:
 * where several `state` statements set one attribute of a target, the last one wins. The viewer
 * (`resolveView`), the hints of `dav check` (`textCuts`) and the outline read it here, so that
 * they never tell a step apart.
 */
export interface StepState {
  /** Each target of a `state`, with what its statements set. */
  overrides: ReadonlyMap<string, Override>;
  /**
   * The nodes the step shows: visible as declared or as its `state` statements leave them, and
   * the ends of its `animate` and `static` statements.
   */
  shown: ReadonlySet<string>;
  /** The badge each node has in the step, as declared or as its `state` statements leave it. */
  badges: ReadonlyMap<string, string>;
  /** The nodes and groups the step emphasizes; where there are some, the rest is dimmed. */
  emphasized: ReadonlySet<string>;
}

/** The state of `step`; of the overview where it is undefined. */
export function stepState(doc: DavDocument, step: DavStep | undefined): StepState {
  // In v2, `state` applies to its own step only (never accumulates from earlier steps).
  const overrides = new Map<string, Override>();
  const ends = new Set<string>();
  const emphasized = new Set<string>();
  for (const st of step?.states ?? []) {
    overrides.set(st.target, { ...overrides.get(st.target), ...st });
  }
  for (const line of [...(step?.animations ?? []), ...(step?.statics ?? [])]) {
    ends.add(line.from);
    ends.add(line.to);
  }
  const nodes = new Set<string>();
  const shown = new Set<string>();
  const badges = new Map<string, string>();
  for (const n of doc.nodes) {
    const ov = overrides.get(n.id);
    nodes.add(n.id);
    if (ends.has(n.id) || (ov?.visible ?? n.visible)) shown.add(n.id);
    const badge = ov?.badge !== undefined ? ov.badge : n.badge;
    if (badge) badges.set(n.id, badge);
  }
  // What the step does not show does not emphasize: a node it does not show. A group is always
  // shown (`visible` does not apply to it).
  const seen = (id: string): boolean => !nodes.has(id) || shown.has(id);
  for (const id of step?.focus ?? []) if (seen(id)) emphasized.add(id);
  for (const st of step?.states ?? []) {
    // A statement that hides its target does not emphasize it, on a group too.
    if (st.visible !== false && seen(st.target)) emphasized.add(st.target);
  }
  for (const id of ends) emphasized.add(id);
  return { overrides, shown, badges, emphasized };
}

/**
 * The number each packet of `animations` shows at its stop, as the viewer numbers them: a step of
 * two phases or more numbers each phase, and its packets in parallel with a letter (`1a`, `1b`).
 * A step of one phase numbers nothing.
 */
export function stopLabels(animations: readonly Animation[]): Array<string | undefined> {
  const phases: number[] = [];
  for (const a of animations) {
    if (a.parallel && phases.length > 0) phases[phases.length - 1] = (phases.at(-1) as number) + 1;
    else phases.push(1);
  }
  if (phases.length < 2) return animations.map(() => undefined);
  return phases.flatMap((count, phase) =>
    Array.from({ length: count }, (_, i) => packetNumber(phase, i, count)),
  );
}
