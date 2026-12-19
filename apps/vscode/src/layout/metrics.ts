import {
  EDGE_LABEL_FONT_SIZE,
  EDGE_LABEL_MAX_WIDTH,
  NODE_LABEL_SIZE,
  NODE_SUB_SIZE,
  textWidth,
  ZONE_HEADER_MAX_EXPAND,
  ZONE_ICON_OFFSET,
  ZONE_LABEL_END_GAP,
  ZONE_LABEL_FONT_SIZE,
  ZONE_LABEL_INSET,
  ZONE_LABEL_LINE_HEIGHT,
} from '../model/text';
import type { IconName } from '../model/types';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Resolved geometry for every node and group. Plain objects so it serializes to JSON. */
export interface Layout {
  nodes: Record<string, Rect>;
  groups: Record<string, Rect>;
}

/**
 * The cell of a node: its station, with its badge above and its texts below. One width for all, so that
 * the columns of one row stand over those of the next and lines run straight; only texts that do not
 * fit widen it (`nodeWidth`).
 */
export const NODE_SIZE = { width: 112, height: 118 } as const;
/** The widest the texts of a node are drawn: a longer name is wrapped, and then cut. */
export const NODE_TEXT_WIDTH = 176;
/** Vertical center of every station, so rails between stations in a row run straight. */
export const STATION_CENTER = 50;
export const STATION_SIZE = 44;
export const WINDOW_SIZE = { width: 54, height: 44 } as const;
export const GROUP_PADDING = 16;
/** Room for the zone name above its stations. */
export const GROUP_HEADER = 18;
export const ORIGIN = { x: 40, y: 40 };
export const EMPTY_GROUP_CONTENT = { width: 160, height: 40 };
/** Space above a node for its self-loop and that loop's label. */
export const SELF_LOOP_ROOM = 30;
/** What a text asks for grows by so much at a time: so typing moves the nodes now and then, not at every key. */
const TEXT_STEP = 16;

/** The width of a node's cell with these texts. */
export function nodeWidth(label: string, sub?: string): number {
  const text = Math.max(
    textWidth(label, NODE_LABEL_SIZE, 'bold'),
    sub ? textWidth(sub, NODE_SUB_SIZE) : 0,
  );
  const steps = Math.ceil((text - NODE_SIZE.width) / TEXT_STEP);
  return Math.min(NODE_TEXT_WIDTH, NODE_SIZE.width + TEXT_STEP * Math.max(0, steps));
}

/** The gap two nodes side by side need between their cells for this label on the line between them. */
export function lineLabelGap(label: string | undefined): number {
  if (!label) return 0;
  const text = Math.min(EDGE_LABEL_MAX_WIDTH, textWidth(label, EDGE_LABEL_FONT_SIZE));
  const gap = text + LINE_LABEL_ROOM - (NODE_SIZE.width - STATION_SIZE);
  return Math.max(0, Math.ceil(gap / TEXT_STEP)) * TEXT_STEP;
}
/**
 * The gap two nodes one above the other need for the numbers of the packets a step sends along the line
 * between them: 24 for each, and 8 for the two arrowheads beyond the room below a station's badge.
 */
export const stopsGap = (packets: number): number => (packets > 1 ? 24 * packets + 8 : 0);

/** What a line shows of itself beside its label, its arrowheads included. */
const LINE_LABEL_ROOM = 28;

/** Width required for a group's header label (and optional icon) to fit cleanly on one line. */
export function zoneNeededWidth(label: string, hasIcon = false): number {
  return Math.ceil(
    textWidth(label, ZONE_LABEL_FONT_SIZE) +
      ZONE_LABEL_INSET +
      (hasIcon ? ZONE_ICON_OFFSET : 0) +
      12,
  );
}

/** Minimum zone width guaranteed for header legibility, capped at `ZONE_HEADER_MAX_EXPAND` (even-aligned to avoid 0.5px centering drift). */
export function zoneMinWidth(label: string, hasIcon = false): number {
  const clamped = Math.min(ZONE_HEADER_MAX_EXPAND, zoneNeededWidth(label, hasIcon));
  return Math.ceil(clamped / 2) * 2;
}

/** How wide a group's name is written in its header. */
export function zoneLabelWidth(label: string): number {
  return textWidth(label, ZONE_LABEL_FONT_SIZE);
}

/**
 * Header height reserved above a group's padding: expands to 2 lines when its name, `labelWidth` wide
 * (`zoneLabelWidth`), exceeds 1 line.
 */
export function headerHeightOf(labelWidth: number, width: number, hasIcon = false): number {
  const room = Math.max(
    40,
    width - ZONE_LABEL_INSET - (hasIcon ? ZONE_ICON_OFFSET : 0) - ZONE_LABEL_END_GAP,
  );
  return labelWidth > room ? GROUP_HEADER + ZONE_LABEL_LINE_HEIGHT : GROUP_HEADER;
}

/** The station symbol within a node's rectangle. */
export function stationRect(node: Rect, icon: IconName): Rect {
  const size =
    icon === 'screen' || icon === 'modal'
      ? WINDOW_SIZE
      : { width: STATION_SIZE, height: STATION_SIZE };
  return {
    x: node.x + (node.width - size.width) / 2,
    y: node.y + STATION_CENTER - size.height / 2,
    ...size,
  };
}

/** Prototype-less map: IDs such as `__proto__` or `constructor` must behave as plain keys. */
export function rectRecord(): Record<string, Rect> {
  return Object.create(null);
}

/**
 * A layout with prototype-less records again. A structured clone (to and from a worker) or JSON
 * gives plain objects back, where a node or group named `constructor` reads `Object.prototype`'s.
 */
export function bareLayout(layout: Layout): Layout {
  return {
    nodes: Object.assign(rectRecord(), layout.nodes),
    groups: Object.assign(rectRecord(), layout.groups),
  };
}

export const rightOf = (r: Rect): number => r.x + r.width;
export const bottomOf = (r: Rect): number => r.y + r.height;

export function rectOverlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

export function overlapsGap(a: Rect, b: Rect, gap: number): boolean {
  return (
    a.x < b.x + b.width + gap &&
    b.x < a.x + a.width + gap &&
    a.y < b.y + b.height + gap &&
    b.y < a.y + a.height + gap
  );
}

export function rectContains(outer: Rect, inner: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

/** Smallest rectangle containing all `rects` (returns a zero-sized rect at `ORIGIN` when empty). */
export function enclosingRect(rects: readonly Rect[]): Rect {
  const first = rects[0];
  if (!first) return { ...ORIGIN, width: 0, height: 0 };
  let minX = first.x;
  let minY = first.y;
  let maxX = first.x + first.width;
  let maxY = first.y + first.height;
  for (let i = 1; i < rects.length; i++) {
    const r = rects[i];
    if (!r) continue;
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.width);
    maxY = Math.max(maxY, r.y + r.height);
  }
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}
