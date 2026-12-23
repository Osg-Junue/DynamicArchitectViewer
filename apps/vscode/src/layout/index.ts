import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import type { SearchAsync } from './flow/searchHere';
import {
  type Arranged,
  arrangeFlow,
  arrangeFlowAsync,
  type FlowParams,
  finishFlow,
  unnamed,
} from './flow2d';
import { bareLayout, type Layout, lineLabelGap, nodeWidth } from './metrics';

export { countCrossings } from './links';
export {
  bareLayout,
  type Layout,
  NODE_SIZE,
  NODE_TEXT_WIDTH,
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
 * lines there are, and what room the texts of nodes and lines ask for. Any layout of a diagram with
 * the same shape places every node and group of this one.
 *
 * Group `color` and `border` are omitted because layout never reads them (only rendering in
 * `scene/drawZones.ts` does), and so is `visible`: a node hidden at first has its place, and its
 * lines count as the steps that show it draw them (`measureRoutedRails`). Keep this list in
 * lockstep with every field layout reads: PR #100 showed that omitting an attribute the layout reads
 * causes stale layouts to be reused across edits.
 */
function shapeKey(doc: DavDocument): string {
  return JSON.stringify([
    doc.groups.map((g) => [g.id, g.parentId, g.label, g.icon, g.like]),
    doc.nodes.map((n) => [n.id, n.parentId, n.icon, n.mount, nodeWidth(n.label, n.sub)]),
    doc.steps.map((step) => [
      step.animations.map((a) => [
        a.from,
        a.to,
        a.direction,
        a.response === true,
        // a loop writes its label above its node, and asks for no gap
        a.from === a.to ? 0 : lineLabelGap(a.label),
      ]),
      step.statics.map((s) => [s.from, s.to, s.response === true, lineLabelGap(s.label)]),
    ]),
    trialParams(),
  ]);
}

/**
 * Everything of a diagram that its layout depends on: its shape, and what changes the rails the
 * layout draws to compare arrangements, the style and direction of each line. They are drawn
 * without names and labels (`unnamed` in `flow2d.ts`), so typing a description, a caption, a badge or
 * a color changes none of it, nor does typing a name or a label until it asks for more room. The
 * shape comes first, up to a line feed, which JSON never holds.
 */
function drawnKey(doc: DavDocument): string {
  return JSON.stringify(
    doc.steps.map((step) => [
      step.animations.map((a) => a.style),
      step.statics.map((s) => [s.style, s.direction]),
    ]),
  );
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
  /** The same for every diagram that differs in ids, names and labels only: it is arranged once (`planLayout`). */
  arrangement: string;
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
  const arrangement = layoutKey(unnamed(doc));
  return { key, doc, arrangement, links: synthesizedConnections(doc).length };
}

/**
 * A layout to draw a diagram with while its own is worked out (`pendingLayout`): the last layout,
 * if it was worked out for a diagram of the same shape, such as this one before a line was made
 * dashed. It places every node and group of this diagram, though its own layout may
 * place some of them elsewhere.
 */
export function provisionalLayout(doc: DavDocument): Layout | undefined {
  if (!known || doc.nodes.length < AT_ONCE_BELOW) return undefined;
  const shape = shapeKey(doc);
  const knownShape = known.key.slice(0, known.key.indexOf('\n'));
  if (shape !== knownShape) return undefined;
  return `${shape}\n${drawnKey(doc)}` === known.key ? undefined : known.layout;
}

/** The last arrangement, and the diagrams it serves (`LayoutJob.arrangement`). */
let arranged: { key: string; flow: Arranged } | undefined;

/**
 * Works the layout of a diagram out: what `computeLayout` answers with, wherever it is run. The last
 * arrangement is remembered: while only names and labels are typed, they are just given their room.
 */
export function planLayout(doc: DavDocument): Layout {
  const key = layoutKey(unnamed(doc));
  if (arranged?.key !== key) arranged = { key, flow: arrangeFlow(doc, trialParams()) };
  return finishFlow(arranged.flow, doc);
}

/**
 * `planLayout`, with the search of the arrangement done by `search`, which lets this thread go on
 * meanwhile, as other threads help (`searchAhead`): the same layout.
 */
export async function planLayoutAsync(doc: DavDocument, search: SearchAsync): Promise<Layout> {
  const key = layoutKey(unnamed(doc));
  if (arranged?.key !== key) {
    const flow = await arrangeFlowAsync(doc, trialParams(), undefined, search);
    arranged = { key, flow };
  }
  return finishFlow(arranged.flow, doc);
}

/**
 * Takes a layout worked out elsewhere, such as in a worker, whose records come back as plain
 * objects; without one, or without a key, forgets the last.
 */
export function adoptLayout(key: string, layout: Layout | undefined): void {
  known = layout && key !== '' ? { key, layout: bareLayout(layout) } : undefined;
}
