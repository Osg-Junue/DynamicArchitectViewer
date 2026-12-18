import type { Rect } from '../layout';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH } from '../model/text';
import { BUBBLE_HEADROOM, boundsOf } from './bounds';
import { mountedLabelBox, nodeElement } from './drawNodes';
import { edgeLayerElements } from './drawRails';
import { groupElement, groupLabelElement } from './drawZones';
import type { Point } from './geometry';
import type { IconShapes } from './icons';
import { buildPacket, stopTextFill } from './packet';
import { activeLabelFill, paint, THEME_COLOR } from './paint';
import type { Packet, ResolvedEdge, ResolvedView } from './resolve';
import { fitText } from './text';
import { h, type VElement } from './vnode';

export { activeLabelFill, buildPacket };

export function buildScene(view: ResolvedView, icons: IconShapes): VElement {
  const mountedMasks = view.nodes.flatMap((n) => (n.mounted ? [mountedLabelBox(n)] : []));
  const { edges, flows } = edgeLayerElements(view.edges);
  return h(
    'g',
    { class: 'dav-scene' },
    h(
      'g',
      { class: 'dav-layer-groups' },
      ...[...view.groups]
        .sort((a, b) => a.depth - b.depth)
        .map((g) => groupElement(g, mountedMasks)),
    ),
    h('g', { class: 'dav-layer-edges' }, ...edges),
    h('g', { class: 'dav-layer-flows' }, ...flows),
    h(
      'g',
      { class: 'dav-layer-labels' },
      ...view.groups.map((g) => groupLabelElement(g, icons)),
      ...view.edges.map(edgeLabelElement),
    ),
    h('g', { class: 'dav-layer-stops' }, ...stopElements(view)),
    h('g', { class: 'dav-layer-nodes' }, ...view.nodes.map((n) => nodeElement(n, icons))),
  );
}

/** Shared <defs>: an arrow marker colored by the referencing path (`context-stroke`). */
export function buildDefs(): VElement {
  return h(
    'defs',
    {},
    h(
      'marker',
      {
        id: 'dav-arrow',
        viewBox: '0 0 10 10',
        refX: 8,
        refY: 5,
        markerWidth: 14,
        markerHeight: 14,
        orient: 'auto-start-reverse',
        markerUnits: 'userSpaceOnUse',
      },
      h('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: 'context-stroke' }),
    ),
  );
}

/** Bounding box of everything drawn (for fit-to-screen). */
export function sceneBounds(view: ResolvedView, pad?: number, headroom = BUBBLE_HEADROOM): Rect {
  return boundsOf(
    [...view.groups.map((g) => g.rect), ...view.nodes.map((n) => n.rect)],
    pad,
    headroom,
  );
}

function edgeLabelElement(e: ResolvedEdge): VElement | null {
  if (!e.label) return null;
  const at = e.labelAt;
  if (!at) return null;
  return h(
    'g',
    { class: 'dav-edge-label' },
    h(
      'text',
      {
        x: at.x,
        y: at.y,
        'text-anchor': at.anchor,
        'font-size': EDGE_LABEL_FONT_SIZE,
        fill: THEME_COLOR.fg,
        // Read by syncPhaseHighlights to emphasize the running phase's label.
        'data-edge': e.active ? e.id : undefined,
      },
      fitText(e.label, EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH),
    ),
  );
}

/** Numbered stops showing the order of a step's animation phases. */
function stopElements(view: ResolvedView): VElement[] {
  return (view.stops ?? []).map(({ packet, phase, at }) => stopElement(packet, phase, at));
}

function stopElement(packet: Packet, phase: number, { x, y }: Point): VElement {
  // The same number as on the packet's callout; a letter tells apart the packets of one phase.
  const label = packet.stopLabel ?? String(phase + 1);
  return h(
    'g',
    {
      class: 'dav-stop',
      'data-phase': phase,
      // Read by syncPhaseHighlights while this phase is running.
      'data-active-fill': paint(packet.color),
      'data-active-text': stopTextFill(packet.color),
    },
    h('circle', { cx: x, cy: y, r: 11, fill: THEME_COLOR.fg }),
    h(
      'text',
      {
        x,
        y: y + 4,
        'text-anchor': 'middle',
        // A phase of two digits and a letter still fits the circle.
        'font-size': label.length > 2 ? 9 : 11,
        fill: THEME_COLOR.bg,
      },
      label,
    ),
  );
}
