import {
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

/** Each node occupies a station with its badge above and its labels below. */
export const NODE_SIZE = { width: 176, height: 118 } as const;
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

/** Header height reserved above a group's padding: expands to 2 lines when `label` exceeds 1 line. */
export function groupHeaderHeight(label: string, width: number, hasIcon = false): number {
  const room = Math.max(
    40,
    width - ZONE_LABEL_INSET - (hasIcon ? ZONE_ICON_OFFSET : 0) - ZONE_LABEL_END_GAP,
  );
  return textWidth(label, ZONE_LABEL_FONT_SIZE) > room
    ? GROUP_HEADER + ZONE_LABEL_LINE_HEIGHT
    : GROUP_HEADER;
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

/**
 * The rectangle a record holds for an ID, and nothing for an ID it does not hold. A lookup with
 * `rects[id]` finds, for an ID that is missing, whatever every object has under that name
 * (`constructor`, `toString`) once the record has been through a structured clone or JSON and is
 * a plain object again: a group named so, looked for among the nodes, came back as a function.
 */
export function rectIn(rects: Readonly<Record<string, Rect>>, id: string): Rect | undefined {
  return Object.hasOwn(rects, id) ? rects[id] : undefined;
}

/** Where a node or a group stands, by its ID: an end of a connection can be either. */
export function placeOf(layout: Layout, id: string): Rect | undefined {
  return rectIn(layout.nodes, id) ?? rectIn(layout.groups, id);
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
