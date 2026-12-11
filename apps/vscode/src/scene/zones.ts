import type { Layout, Rect } from '../layout';
import {
  ZONE_ICON_GAP,
  ZONE_ICON_OFFSET,
  ZONE_ICON_SIZE,
  ZONE_LABEL_BASELINE,
  ZONE_LABEL_END_GAP,
  ZONE_LABEL_FONT_SIZE,
  ZONE_LABEL_INSET,
  ZONE_LABEL_LINE_HEIGHT,
} from '../model/text';
import type { DavDocument } from '../model/types';
import { idPair } from '../model/zones';
import { boundsOf } from './bounds';
import { paint, THEME_COLOR } from './paint';
import type { Packet, ResolvedGroup, ResolvedView } from './resolve';

/** Where a zone's name sits inside its zone; a part of the diagram, so it zooms with it. */
export const ZONE_LABEL = {
  size: ZONE_LABEL_FONT_SIZE,
  inset: ZONE_LABEL_INSET,
  baseline: ZONE_LABEL_BASELINE,
  /** Gap kept between the end of the name and the zone's right edge. */
  endGap: ZONE_LABEL_END_GAP,
  lineHeight: ZONE_LABEL_LINE_HEIGHT,
  iconSize: ZONE_ICON_SIZE,
  iconGap: ZONE_ICON_GAP,
  iconOffset: ZONE_ICON_OFFSET,
} as const;

/** How wide a zone's name may be: up to just before the zone's right edge. */
export function zoneLabelRoom(zoneWidth: number, hasIcon = false): number {
  return Math.max(
    40,
    zoneWidth - ZONE_LABEL.inset - (hasIcon ? ZONE_LABEL.iconOffset : 0) - ZONE_LABEL.endGap,
  );
}

const MINIMAP_PAD = 40;

export const MAX_ZONE_MOVES = 3;
export const MINIMAP_ZONE_ATTRS = { rx: 16, 'fill-opacity': 0.55 } as const;
export const MINIMAP_BACKDROP_FILL = THEME_COLOR.panel;

export interface MinimapZone {
  id: string;
  rect: Rect;
  fill: string;
  /** Nested inside another zone: painted over an opaque backdrop with a hairline outline. */
  nested: boolean;
}

/** One end of a move: a zone, or a node outside any zone, which goes by its own name. */
export type ZonePlace = Pick<ResolvedGroup, 'id' | 'label' | 'color'>;
export type ZoneMove = readonly [from: ZonePlace, to: ZonePlace];

export function zoneColor(color: string | undefined): string {
  return color ? paint(color) : THEME_COLOR.borderStrong;
}

/**
 * All zones (top-level and nested, parents before children) with a layout rectangle, plus the
 * unpadded `content` and padded `bounds` covering zones and nodes outside any zone so that the
 * camera frame stays inside the minimap even though outside nodes themselves are not drawn.
 */
export function minimapZones(
  doc: Pick<DavDocument, 'groups' | 'nodes'>,
  layout: Layout,
): { zones: MinimapZone[]; content: Rect; bounds: Rect } {
  const zones = doc.groups.flatMap((zone): MinimapZone[] => {
    const rect = layout.groups[zone.id];
    return rect
      ? [{ id: zone.id, rect, fill: zoneColor(zone.color), nested: zone.parentId !== undefined }]
      : [];
  });
  const outside = doc.nodes.flatMap((node): Rect[] => {
    const rect = node.parentId === undefined ? layout.nodes[node.id] : undefined;
    return rect ? [rect] : [];
  });
  const rects = [...zones.map((z) => z.rect), ...outside];
  return {
    zones,
    content: boundsOf(rects, 0, 0),
    bounds: boundsOf(rects, MINIMAP_PAD, 0),
  };
}

/** The distinct moves between zones that some packets make, in the order they first appear. */
export function zoneMoves(view: ResolvedView, packets: readonly Packet[]): ZoneMove[] {
  const groups = new Map(view.groups.map((g) => [g.id, g]));
  const moves = new Map<string, ZoneMove>();
  for (const p of packets) {
    const fromZone = p.fromZone === undefined ? undefined : groups.get(p.fromZone);
    const toZone = p.toZone === undefined ? undefined : groups.get(p.toZone);
    if (!fromZone && !toZone) continue;
    const from: ZonePlace = fromZone ?? { id: p.from, label: p.fromLabel };
    const to: ZonePlace = toZone ?? { id: p.to, label: p.toLabel };
    moves.set(idPair(from.id, to.id), [from, to]);
  }
  return [...moves.values()];
}
