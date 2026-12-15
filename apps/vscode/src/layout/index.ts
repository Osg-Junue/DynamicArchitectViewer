import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import { computeFlowLayout, type FlowParams } from './flow2d';
import { bareLayout, type Layout } from './metrics';
import { getRailTextReader } from './routerHook';

export { countCrossings } from './links';
export {
  bareLayout,
  type Layout,
  NODE_SIZE,
  type Rect,
  rectContains,
  rectOverlaps,
  STATION_SIZE,
  stationRect,
  WINDOW_SIZE,
} from './metrics';
export {
  getRailEvaluator,
  type RailEvaluator,
  type RailMeasure,
  registerRailEvaluator,
} from './routerHook';

/**
 * Values of the placement that a trial may change for one run (`globalThis.__davFlowParams`).
 * Nothing in the product sets them.
 */
function trialParams(): Partial<FlowParams> {
  return (globalThis as { __davFlowParams?: Partial<FlowParams> }).__davFlowParams ?? {};
}

/**
 * What of a diagram decides the room its layout gives everything: the groups, the nodes, which
 * lines there are, and the labels of the `static` ones. Any layout of a diagram with the same
 * shape places every node and group of this one.
 *
 * Group `color` and `border` are omitted because layout never reads them (only rendering in
 * `scene/build.ts` does). Keep this list in lockstep with every field layout reads: PR #100
 * showed that omitting a layout-visible attribute causes stale layouts to be reused across edits.
 */
function shapeKey(doc: DavDocument): string {
  return JSON.stringify([
    doc.groups.map((g) => [g.id, g.parentId, g.label, g.icon, g.like]),
    doc.nodes.map((n) => [n.id, n.parentId, n.icon, n.mount, n.visible]),
    doc.steps.map((step) => [
      step.animations.map((a) => [a.from, a.to, a.direction, a.response === true]),
      step.statics.map((s) => [s.from, s.to, s.label, s.response === true]),
    ]),
    trialParams(),
  ]);
}

/**
 * Everything of a diagram that its layout depends on: its shape, and what changes the rails the
 * layout draws to compare arrangements: the width of the box under each node that its name and
 * `sub` take, which the rails keep clear of (a rename within that box changes nothing), the
 * style and direction of each line, and the label of a packet on a group's self-loop: the loop
 * takes the corner of the group that has room for its longest label (`scene/rails.ts`,
 * `groupLoops`), and the rails keep clear of it. Typing a description, a caption, a badge or a
 * color changes none of it. The shape comes first, up to a line feed, which JSON never holds.
 */
function drawnKey(doc: DavDocument): string {
  // The rails read one width of a node's two texts (`RailTextReader`): most keystrokes in a
  // label leave it as it was, and then the layout the diagram has is still its layout.
  const read = getRailTextReader();
  const groups = new Set(doc.groups.map((g) => g.id));
  return JSON.stringify([
    doc.nodes.map((n) => (read ? read(n.label, n.sub) : [n.label, n.sub])),
    doc.steps.map((step) => [
      step.animations.map((a) =>
        a.from === a.to && groups.has(a.from) ? [a.style, a.label] : a.style,
      ),
      step.statics.map((s) => [s.style, s.direction]),
    ]),
  ]);
}

function layoutKey(doc: DavDocument): string {
  return `${shapeKey(doc)}\n${drawnKey(doc)}`;
}

/** The last layout: most edits do not change what the layout depends on. */
let known: { key: string; layout: Layout } | undefined;

/**
 * Computes automatic positions and sizes for every node and group (`flow2d.ts`). The same
 * diagram always gets the same layout. The last one is remembered, so asking again for a diagram
 * that differs only in texts the layout does not depend on costs nothing.
 */
export function computeLayout(doc: DavDocument): Layout {
  const key = layoutKey(doc);
  if (known?.key !== key) known = { key, layout: planLayout(doc) };
  return known.layout;
}

/** A layout to work out, to hand to `planLayout`. */
export interface LayoutJob {
  key: string;
  doc: DavDocument;
  /** How many lines the diagram has: the time the layout takes grows with them. */
  links: number;
}

/** A diagram with fewer nodes is laid out at once: it takes less time than asking elsewhere. */
const AT_ONCE_BELOW = 8;

/**
 * The layout `computeLayout` would have to work out for this diagram before it can answer, which
 * takes a noticeable moment on a large one; `undefined` when it answers at once. A caller that
 * must not wait runs `planLayout` elsewhere and hands the result to `adoptLayout`.
 */
export function pendingLayout(doc: DavDocument): LayoutJob | undefined {
  if (doc.nodes.length < AT_ONCE_BELOW) return undefined;
  const key = layoutKey(doc);
  if (known?.key === key) return undefined;
  return { key, doc, links: synthesizedConnections(doc).length };
}

/**
 * A layout to draw a diagram with while its own is worked out (`pendingLayout`): the last layout,
 * if it was worked out for a diagram of the same shape, such as this one before a node was renamed
 * or a line made dashed. It places every node and group of this diagram, though its own layout may
 * place some of them elsewhere.
 */
export function provisionalLayout(doc: DavDocument): Layout | undefined {
  if (!known || doc.nodes.length < AT_ONCE_BELOW) return undefined;
  const shape = shapeKey(doc);
  const knownShape = known.key.slice(0, known.key.indexOf('\n'));
  if (shape !== knownShape) return undefined;
  return `${shape}\n${drawnKey(doc)}` === known.key ? undefined : known.layout;
}

/** Works the layout of a diagram out: what `computeLayout` answers with, wherever it is run. */
export function planLayout(doc: DavDocument): Layout {
  return computeFlowLayout(doc, trialParams());
}

/**
 * Takes a layout worked out elsewhere, such as in a worker, whose records come back as plain
 * objects; without one, or without a key, forgets the last.
 */
export function adoptLayout(key: string, layout: Layout | undefined): void {
  known = layout && key !== '' ? { key, layout: bareLayout(layout) } : undefined;
}
