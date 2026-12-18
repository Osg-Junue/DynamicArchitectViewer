/**
 * What the parts of a drawing take on the page: stations, the names of nodes and zones, badges and
 * the labels of edges, as areas kept clear and as ink.
 */
import { type Layout, type Rect, stationRect } from '../layout';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH } from '../model/text';
import type { DavDocument } from '../model/types';
import type { ResolvedNode } from './resolve';
import {
  BADGE_MAX_WIDTH,
  BADGE_SIZE,
  fitText,
  NODE_LABEL_SIZE,
  NODE_LABEL_WRAP_LINE_HEIGHT,
  NODE_SUB_SIZE,
  nodeTextBaselines,
  textWidth,
  wrapText,
} from './text';
import { ZONE_LABEL, zoneLabelRoom } from './zones';

const STATION_CLEARANCE = 12;
const LABEL_AREA_WIDTH = 96;

/** The part of a node a rail must not cross: its station and the labels below it. */
export function stationArea(node: ResolvedNode, station = stationRect(node.rect, node.icon)): Rect {
  const width = Math.max(station.width + STATION_CLEARANCE * 2, LABEL_AREA_WIDTH);
  const top = station.y - STATION_CLEARANCE;
  return {
    x: station.x + station.width / 2 - width / 2,
    y: top,
    width,
    height: node.rect.y + node.rect.height - top,
  };
}

/** Where an edge's label is written: the start, middle or end of its text, on its baseline. */
export interface EdgeLabelSpot {
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

const nodeLabelWidthCache = new Map<string, number>();

interface LabelMetrics {
  labelW: number;
  subW: number;
  wrapped: boolean;
}

/** The measures of a node's two texts at a width, kept as `nodeLabelWidthCache` keeps its boxes. */
const labelMetricsCache = new Map<string, LabelMetrics>();

function wrapNodeLabelMetrics(node: {
  label: string;
  sub?: string | undefined;
  rect: { width: number };
}): LabelMetrics {
  const key = `${node.label}\0${node.sub ?? ''}\0${node.rect.width}`;
  const known = labelMetricsCache.get(key);
  if (known) return known;
  const labelLines = wrapText(node.label, NODE_LABEL_SIZE, node.rect.width, 2, 'bold');
  let labelW = 0;
  for (let i = 0; i < labelLines.length; i++) {
    const w = textWidth(labelLines[i] as string, NODE_LABEL_SIZE, 'bold');
    if (w > labelW) labelW = w;
  }
  const metrics = {
    labelW,
    subW: node.sub ? textWidth(node.sub, NODE_SUB_SIZE) : 0,
    wrapped: labelLines.length > 1,
  };
  if (labelMetricsCache.size > 4096) labelMetricsCache.clear();
  labelMetricsCache.set(key, metrics);
  return metrics;
}

/**
 * How wide the box of a node's label and `sub` is under its station, in a cell `width` wide: no
 * narrower than the room every station keeps, no wider than the cell. It is all a rail reads of
 * the two texts.
 */
export function nodeLabelBoxWidth(label: string, sub: string | undefined, width: number): number {
  const cacheKey = `${label}\0${sub ?? ''}\0${width}`;
  let box = nodeLabelWidthCache.get(cacheKey);
  if (box === undefined) {
    const { labelW, subW } = wrapNodeLabelMetrics({ label, sub, rect: { width } });
    box = Math.min(width, Math.max(LABEL_AREA_WIDTH, labelW + 8, subW > 0 ? subW + 8 : 0));
    if (nodeLabelWidthCache.size > 4096) nodeLabelWidthCache.clear();
    nodeLabelWidthCache.set(cacheKey, box);
  }
  return box;
}

/**
 * The rectangle occupied by a node's label and sub-label below its station.
 */
export function nodeLabelRect(
  node: ResolvedNode,
  area = stationArea(node),
  station = stationRect(node.rect, node.icon),
): Rect {
  const bottom = station.y + station.height;
  const text = Math.min(
    node.rect.width,
    Math.max(area.width, nodeLabelBoxWidth(node.label, node.sub, node.rect.width)),
  );
  return {
    x: station.x + station.width / 2 - text / 2,
    y: bottom,
    width: text,
    height: area.y + area.height - bottom,
  };
}

/**
 * The rectangle occupied by a node's drawn label and sub-label text below its station.
 * Uses measured text width and actual text top (unlike `nodeLabelRect`, which keeps
 * `stationArea`'s minimum width for rail routing clearance).
 */
function nodeTextArea(node: ResolvedNode): Rect {
  const station = stationRect(node.rect, node.icon);
  const { labelW, subW, wrapped } = wrapNodeLabelMetrics(node);
  const width = Math.min(node.rect.width, Math.max(station.width, labelW + 8, subW + 8));
  // Single-line labels render at baseline `rect.y + 94` (top ~`rect.y + 80`); wrapped labels
  // render at `rect.y + 86` (top ~`rect.y + 72`, flush with the station bottom).
  const top = wrapped
    ? station.y + station.height
    : Math.max(station.y + station.height, node.rect.y + 78);
  return {
    x: station.x + station.width / 2 - width / 2,
    y: top,
    width,
    height: Math.max(0, node.rect.y + node.rect.height - top),
  };
}

/**
 * What is drawn of a node: its station, and the block of labels below it. An edge label keeps
 * clear of these; the room `stationArea` adds around a station is free for it.
 */
export function nodeBody(node: ResolvedNode): Rect[] {
  const station = stationRect(node.rect, node.icon);
  return [
    { x: station.x - 4, y: station.y - 4, width: station.width + 8, height: station.height + 8 },
    nodeTextArea(node),
  ];
}

/** How much of an em of text its glyphs take above the baseline; the rest is below it. */
const GLYPH_ASCENT = 0.8;

/** The glyphs of an edge's label in the room it takes (`edgeLabelArea`), less the margin. */
export function labelInk(area: Rect): Rect {
  return {
    x: area.x + 2,
    y: area.y + EDGE_LABEL_FONT_SIZE * (1 - GLYPH_ASCENT),
    width: area.width - 4,
    height: EDGE_LABEL_FONT_SIZE,
  };
}

/** The glyphs of an edge's label written at `spot`. */
export const edgeLabelInk = (label: string, spot: EdgeLabelSpot): Rect =>
  labelInk(edgeLabelArea(label, spot));

/** What is drawn of a node (`drawNodes.ts`): its station, the lines of its label, and its `sub`. */
export function nodeInk(node: ResolvedNode): Rect[] {
  const { x, y, width } = node.rect;
  const { labelW, subW, wrapped } = wrapNodeLabelMetrics(node);
  const [labelY, subY] = nodeTextBaselines(y, wrapped);
  const sub = Math.min(subW, width);
  return [
    stationRect(node.rect, node.icon),
    {
      x: x + (width - labelW) / 2,
      y: labelY - NODE_LABEL_SIZE * GLYPH_ASCENT,
      width: labelW,
      height: NODE_LABEL_SIZE + (wrapped ? NODE_LABEL_WRAP_LINE_HEIGHT : 0),
    },
    {
      x: x + (width - sub) / 2,
      y: subY - NODE_SUB_SIZE * GLYPH_ASCENT,
      width: sub,
      height: NODE_SUB_SIZE,
    },
  ].filter((r) => r.width > 0);
}

/** The room a zone's name (and optional icon) takes up, which no rail, label or callout is drawn over. */
export function zoneNameArea(label: string, zone: Rect, hasIcon = false): Rect {
  const iconOffset = hasIcon ? ZONE_LABEL.iconOffset : 0;
  const room = zoneLabelRoom(zone.width, hasIcon);
  const lines = wrapText(label, ZONE_LABEL.size, room, 2);
  const lineCount = Math.max(1, lines.length);
  const maxLineW =
    lines.length > 0
      ? Math.max(...lines.map((line) => textWidth(line, ZONE_LABEL.size)))
      : Math.min(textWidth(label, ZONE_LABEL.size), room);
  const width = iconOffset + Math.min(maxLineW, room);
  return {
    x: zone.x + ZONE_LABEL.inset - 4,
    y: zone.y + ZONE_LABEL.baseline - ZONE_LABEL.size - 2,
    width: width + 8,
    height: ZONE_LABEL.size + 10 + (lineCount - 1) * ZONE_LABEL.lineHeight,
  };
}

/** What is drawn of a zone's name, its icon and its lines, in its room (`zoneNameArea`). */
export function nameInk(area: Rect): Rect {
  return {
    x: area.x + 4,
    y: area.y + 2 + ZONE_LABEL.size * (1 - GLYPH_ASCENT),
    width: area.width - 8,
    height: area.height - 10,
  };
}

/** What is drawn of the name of a zone. */
export const zoneNameInk = (label: string, zone: Rect, hasIcon = false): Rect =>
  nameInk(zoneNameArea(label, zone, hasIcon));

const zoneNamesCache = new WeakMap<Layout['groups'], { d: DavDocument; r: Rect[] }>();

export function zoneNameAreas(doc: DavDocument, layout: Layout): Rect[] {
  const hit = zoneNamesCache.get(layout.groups);
  if (hit?.d === doc) return hit.r;
  const r = doc.groups.flatMap((g) => {
    const rect = layout.groups[g.id];
    return rect ? [zoneNameArea(g.label, rect, Boolean(g.icon))] : [];
  });
  zoneNamesCache.set(layout.groups, { d: doc, r });
  return r;
}

/** How far above its station a node's badge starts, and how tall it is. */
const BADGE_RISE = 25;
const BADGE_HEIGHT = 20;
/** Kept between a badge and a rail that runs level above it. */
const BADGE_CLEARANCE = 8;

/** The room the badge above a node's station takes up; none without a badge. */
export function badgeArea(node: ResolvedNode): Rect[] {
  if (!node.badge) return [];
  const station = stationRect(node.rect, node.icon);
  const width =
    textWidth(fitText(node.badge, BADGE_SIZE, BADGE_MAX_WIDTH, 'bold'), BADGE_SIZE, 'bold') + 16;
  const middle = station.x + station.width / 2;
  const beside = node.badgeBeside;
  return [
    {
      x:
        beside === undefined
          ? middle - width / 2
          : middle + beside.offset - (beside.right ? 0 : width),
      y: station.y - BADGE_RISE,
      width,
      height: BADGE_HEIGHT,
    },
  ];
}

/**
 * The room above a node's station that a badge is written in, as wide as the node's area. A step
 * may give any node a badge, and a rail keeps its course from step to step.
 */
export function badgeRoom(
  node: ResolvedNode,
  area: Rect,
  station = stationRect(node.rect, node.icon),
): Rect {
  return {
    x: area.x,
    y: station.y - BADGE_RISE - BADGE_CLEARANCE,
    width: area.width,
    height: BADGE_HEIGHT + BADGE_CLEARANCE,
  };
}

/** The room an edge's label takes up where it is written. */
export function edgeLabelArea(label: string, spot: EdgeLabelSpot): Rect {
  const width = textWidth(
    fitText(label, EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH),
    EDGE_LABEL_FONT_SIZE,
  );
  const left =
    spot.anchor === 'middle'
      ? spot.x - width / 2
      : spot.anchor === 'start'
        ? spot.x
        : spot.x - width;
  return {
    x: left - 2,
    y: spot.y - EDGE_LABEL_FONT_SIZE,
    width: width + 4,
    height: EDGE_LABEL_FONT_SIZE * 1.3,
  };
}
