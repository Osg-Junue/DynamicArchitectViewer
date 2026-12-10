import { type Layout, type Rect, rectOverlaps, stationRect } from '../layout';
import {
  selfLoopNodeIds,
  stepConnections,
  synthesizedConnections,
  unorderedPairKey,
} from '../model/connections';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH } from '../model/text';
import type { DavDocument, IconName } from '../model/types';
import { ancestorIds, parentMap } from '../model/zones';
import {
  type Bezier,
  clamp,
  expandRect,
  groupLoop,
  type Point,
  pointAt,
  type Rail,
  type Route,
  railEnds,
  railLength,
  reverse,
  segmentIntersectsRect,
  selfLoop,
} from './geometry';
import type { ResolvedEdge, ResolvedNode } from './resolve';
import {
  type GridCorners,
  keepRoutesOnGrid,
  type RoutedRail,
  type RouteEdge,
  routeEdges,
  routeEdgesKeeping,
  routesOnGrid,
} from './route';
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

/** How far above the middle of its curve a loop's label is written, clear of a numbered stop. */
const LOOP_LABEL_LIFT = 20;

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

/** A loop's label is written above the middle of its curve, or below a loop that goes down. */
function loopLabelSpot(curve: Bezier): EdgeLabelSpot {
  const middle = pointAt(curve, 0.5);
  const down = middle.y > curve.p0.y;
  return {
    x: middle.x,
    y: down ? middle.y + LOOP_LABEL_LIFT + EDGE_LABEL_FONT_SIZE : middle.y - LOOP_LABEL_LIFT,
    anchor: 'middle',
  };
}

/** The sizes a group's loop is tried at, largest first, round each corner of its frame. */
const GROUP_LOOP_REACHES = [84, 56, 40];

/**
 * The loop of each group that has one: round the first corner of its frame, upper right first,
 * where it stays inside the frame of the group's parent and off other zones, nodes, zone names
 * and the loops placed before it and their labels, and its longest label (`labels`) does too,
 * across no frame round the group; smaller where none has room for the full loop. Where no corner has that room
 * inside the parent, the first where the loop and its label keep off the rest, the label or the
 * loop outside the parent: the loop inside first. Where the label has room at no corner, the first
 * corner with room for the loop alone inside the parent; then outside it; upper right where none
 * has.
 */
function groupLoops(
  ids: ReadonlySet<string>,
  groupRectById: ReadonlyMap<string, Rect>,
  groupParent: ReadonlyMap<string, string | undefined>,
  nodes: readonly ResolvedNode[],
  names: readonly Rect[],
  labels: ReadonlyMap<string, string>,
): Map<string, Bezier> {
  const loops = new Map<string, Bezier>();
  /** Points along the loops already placed, which a later loop and its label keep clear of. */
  const placed: Point[] = [];
  /** The labels of the loops already placed, which a later loop and its label keep clear of. */
  const placedLabels: Rect[] = [];
  for (const id of ids) {
    const rect = groupRectById.get(id);
    if (!rect) continue;
    const parent = groupRectById.get(groupParent.get(id) ?? '');
    const around = new Set(ancestorIds(groupParent, id));
    const blocks = [
      ...[...groupRectById].flatMap(([other, r]) => (around.has(other) ? [] : [r])),
      ...nodes.map((n) => stationArea(n)),
      ...names,
      ...placedLabels,
    ];
    const inParent = (box: Rect): boolean =>
      !parent ||
      (box.x >= parent.x &&
        box.y >= parent.y &&
        box.x + box.width <= parent.x + parent.width &&
        box.y + box.height <= parent.y + parent.height);
    /** The frames of the group and of the groups round it, which a label may not lie across. */
    const frames = [...around].flatMap((g) => groupRectById.get(g) ?? []);
    const label = labels.get(id);
    /**
     * The label, written where the loop has it (`loopLabelSpot`): clear of the rest, wholly inside
     * or wholly outside each frame round the group, and with `inside`, inside the parent.
     */
    const labelFits = (curve: Bezier, inside = true): boolean => {
      if (!label) return true;
      const area = edgeLabelArea(label, loopLabelSpot(curve));
      return (
        (!inside || inParent(area)) &&
        !blocks.some((b) => rectOverlaps(area, b)) &&
        !placed.some(
          (q) =>
            q.x > area.x - 4 &&
            q.x < area.x + area.width + 4 &&
            q.y > area.y - 4 &&
            q.y < area.y + area.height + 4,
        ) &&
        frames.every(
          (f) =>
            !rectOverlaps(area, f) ||
            (area.x >= f.x &&
              area.y >= f.y &&
              area.x + area.width <= f.x + f.width &&
              area.y + area.height <= f.y + f.height),
        )
      );
    };
    const fits = (curve: Bezier, inside = true): boolean => {
      const pts = Array.from({ length: 25 }, (_, i) => pointAt(curve, i / 24));
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      const x = Math.min(...xs) - 4;
      const y = Math.min(...ys) - 4;
      const box = { x, y, width: Math.max(...xs) + 4 - x, height: Math.max(...ys) + 4 - y };
      // Outside the group itself: the curve's box less the corner it starts from.
      const outside = pts.filter(
        (p) =>
          p.x < rect.x || p.x > rect.x + rect.width || p.y < rect.y || p.y > rect.y + rect.height,
      );
      return (
        (!inside || inParent(box)) &&
        !blocks.some((b) =>
          outside.some(
            (p) =>
              p.x > b.x - 4 && p.x < b.x + b.width + 4 && p.y > b.y - 4 && p.y < b.y + b.height + 4,
          ),
        ) &&
        !outside.some((p) => placed.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 8))
      );
    };
    const tries = GROUP_LOOP_REACHES.flatMap((reach) =>
      [
        [true, true],
        [false, true],
        [true, false],
        [false, false],
      ].map(([right, up]) => groupLoop(rect, right, up, reach)),
    );
    // The label first, outside the parent too where it has no room inside: the first corner with
    // room for the loop alone wrote it over the name of the parent. A loop with no room inside its
    // parent may stick out of it, but not across another.
    const loop =
      tries.find((c) => fits(c) && labelFits(c)) ??
      tries.find((c) => fits(c) && labelFits(c, false)) ??
      tries.find((c) => fits(c, false) && labelFits(c, false)) ??
      tries.find((c) => fits(c)) ??
      tries.find((c) => fits(c, false)) ??
      groupLoop(rect);
    loops.set(id, loop);
    for (let i = 0; i <= 24; i++) placed.push(pointAt(loop, i / 24));
    if (label) placedLabels.push(edgeLabelArea(label, loopLabelSpot(loop)));
  }
  return loops;
}

/**
 * Room kept round the curve of a loop, which no other rail is drawn through or along: wide
 * enough that rails running side by side past it stay clear of it too.
 */
const LOOP_CLEARANCE = 10;

/**
 * The room each loop's curve takes up beside its station. It leaves the station a little right
 * of the middle of its top and comes back a little above the middle of its right side, so the
 * lines through the middle of the station stay open to the rails that meet it there.
 */
function loopAreas(
  loopNodes: ReadonlySet<string>,
  nodes: readonly ResolvedNode[],
  nodeIndex: ReadonlyMap<string, number>,
  groupRectById: ReadonlyMap<string, Rect>,
  loops: ReadonlyMap<string, Bezier>,
): Rect[] {
  const areas: Rect[] = [];
  for (const id of loopNodes) {
    const node = nodes[nodeIndex.get(id) ?? -1];
    const groupRect = node ? undefined : groupRectById.get(id);
    const station = node ? stationRect(node.rect, node.icon) : groupRect;
    const curve = node && station ? selfLoop(station, 0) : loops.get(id);
    if (!station || !curve) continue;
    const points = Array.from({ length: 25 }, (_, i) => pointAt(curve, i / 24));
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    // Never over the lines through the middle of the station, which its own rails arrive on.
    const x = Math.max(Math.min(...xs) - LOOP_CLEARANCE, station.x + station.width / 2 + 1);
    const y = Math.min(...ys) - LOOP_CLEARANCE;
    const right = Math.max(...xs) + LOOP_CLEARANCE;
    const bottom = Math.min(Math.max(...ys) + LOOP_CLEARANCE, station.y + station.height / 2 - 1);
    if (groupRect) {
      // The room round the curve of a group's loop, outside the group, so that its nodes and the
      // rails inside it are not blocked: the parts of the curve's box above, below and beside it.
      const g = groupRect;
      const x0 = Math.min(...xs) - LOOP_CLEARANCE;
      const y0 = Math.min(...ys) - LOOP_CLEARANCE;
      const x1 = Math.max(...xs) + LOOP_CLEARANCE;
      const y1 = Math.max(...ys) + LOOP_CLEARANCE;
      const top = Math.max(y0, g.y);
      const low = Math.min(y1, g.y + g.height);
      const parts = [
        { x: x0, y: y0, width: x1 - x0, height: g.y - y0 },
        { x: x0, y: g.y + g.height, width: x1 - x0, height: y1 - g.y - g.height },
        { x: x0, y: top, width: g.x - x0, height: low - top },
        { x: g.x + g.width, y: top, width: x1 - g.x - g.width, height: low - top },
      ];
      areas.push(...parts.filter((r) => r.width > 0 && r.height > 0));
    } else {
      areas.push({ x, y, width: right - x, height: bottom - y });
    }
  }
  return areas;
}

interface StoredRail {
  canonFrom: string;
  canonTo: string;
  route: Route;
  shared: readonly boolean[];
}

/** The routed rails of one arrangement of a diagram, keyed by `unorderedPairKey`. */
interface Routed {
  rails: Map<string, StoredRail>;
  sw?: Rect[];
  /** What is drawn of the zone names and labels of loops of `sw` (`placeLabels`). */
  sd?: Rect[];
  gb?: Array<{ a: Point; b: Point }>;
  le?: {
    n: readonly ResolvedNode[];
    g: ReadonlyArray<{ id: string; rect: Rect }>;
    w: Rect[];
    /** What is drawn of the zone names and of the labels of loops among `w`. */
    d: Rect[];
  };
  groupRects: Map<string, Rect>;
  loopNodes: Set<string>;
  /** The loop of each group that has one (`groupLoops`). */
  groupLoops: Map<string, Bezier>;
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
 * the two texts, and so all the layout does (`RailTextReader`, which reads it at `NODE_SIZE.width`,
 * the width of every node of a layout, where a rail reads it at the node's own width).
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
function nodeLabelRect(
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
function labelInk(area: Rect): Rect {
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

/** What is drawn of a node (`build.ts`): its station, the lines of its label, and its `sub`. */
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

export interface RailEndpoint {
  id: string;
  rect: Rect;
  icon?: IconName;
}

/** Straight from one station or group outline to the other's, for the rare rail no route is found for. */
function direct(from: RailEndpoint, to: RailEndpoint): Route {
  const a = from.icon ? stationRect(from.rect, from.icon) : from.rect;
  const b = to.icon ? stationRect(to.rect, to.icon) : to.rect;
  const start = { x: a.x + a.width / 2, y: a.y + a.height / 2 };
  const end = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy) || 1;
  const clipDist = (box: Rect, isGroup: boolean): number => {
    if (!isGroup) return box.width / 2 + 2;
    const tx =
      Math.abs(dx) > 1e-6 ? box.width / 2 / Math.abs(dx / length) : Number.POSITIVE_INFINITY;
    const ty =
      Math.abs(dy) > 1e-6 ? box.height / 2 / Math.abs(dy / length) : Number.POSITIVE_INFINITY;
    return Math.min(tx, ty) + 2;
  };
  const along = (p: Point, by: number): Point => ({
    x: p.x + (dx / length) * by,
    y: p.y + (dy / length) * by,
  });
  return {
    points: [along(start, clipDist(a, !from.icon)), along(end, -clipDist(b, !to.icon))],
  };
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
function nameInk(area: Rect): Rect {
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

function zoneNameAreas(doc: DavDocument, layout: Layout): Rect[] {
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
function badgeRoom(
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

/** Gap between a label and the stretch of rail it is written beside. */
const LABEL_GAP = 7;
/**
 * Vertical lift above a tight horizontal rail that clears adjacent station circles (`r=22` + `4`
 * clearance = `26`), used only as a fallback when standard gaps collide with an endpoint station.
 */
const LABEL_CLEAR_STATION = 30;
/**
 * A step numbers its packets at the middle of their rails. A label is not written there; on a
 * rail too short to avoid it, the label goes further above or below, clear of the number.
 */
const STOP_ROOM = 15;
const LABEL_ABOVE_STOP = 20;
const LABEL_BELOW_STOP = 28;
/** Wider than a stop's diameter, because a chord across a tight loop is shorter than its arc. */
const STOP_SPACING = 32;
/** Stops whose rails pass this close at their middles would overlap; they are set out in a row. */
const STOP_REACH = 24;
/** Extra half-stroke clearance around a label box when checking intersections with foreign rails. */
const FOREIGN_RAIL_CLEARANCE = 2;
/** Clearance from a crossing rail or span end when sliding a label beside it. */
const CROSSING_SLIDE_GAP = 6;
/** Penalty when a foreign parallel rail runs between this rail and the label (misattribution). */
const INTERVENING_RAIL_PENALTY = 220;
/** Penalty when a foreign parallel rail on the far side is closer to the label than this rail. */
const CLOSER_FOREIGN_RAIL_PENALTY = 160;
/** Penalty when a foreign parallel rail on the far side is nearly as close as this rail. */
const AMBIGUOUS_FOREIGN_RAIL_PENALTY = 60;
const AMBIGUOUS_RAIL_MARGIN = 4;
/**
 * A label's glyphs over each thing drawn (`drawn`): a station, the text of a node, a zone's name
 * or another label, a badge, an arrowhead. It outweighs every line the label could cross instead,
 * as text over text cannot be read, and a line passes behind the outline of a label's text. The
 * room kept round them (`solid`, another label's box) costs 300 and 200 each, drawn on or not.
 */
const LABEL_OVER_DRAWN = 30000;
/** Kept between an edge label and an arrowhead, as from a rail. */
const LABEL_HEAD_CLEARANCE = 2;
/** Shares of a stretch at which its label is tried, the middle first. */
const LABEL_SHARES = [0.5, 0.35, 0.65, 0.2, 0.8, 0.27, 0.73, 0.12, 0.88, 0.42, 0.58];

/** A numbered stop's radius, as drawn (`build.ts`). */
const STOP_RADIUS = 11;
/** Two stops nearer than this cover each other. */
const STOP_APART = 2 * STOP_RADIUS + 2;
/**
 * What a stop pays for what it covers: a station, a node's labels, a badge or a zone's name; a
 * whole arrowhead (a part of one in proportion); another stop; another rail's crossing, corner or
 * junction; a stretch it shares with another rail, which leaves open which rail it numbers.
 */
const STOP_ON_NODE = 100;
const STOP_ON_HEAD = 100;
const STOP_ON_STOP = 80;
const STOP_ON_CROSSING = 50;
const STOP_ON_SHARED = 20;
/**
 * Kept round a stop beyond what it covers: of another stop, an arrowhead, another rail's junction
 * or crossing. Weighed lightly, it only chooses between places that cover as much.
 */
const STOP_MARGIN = 4;
const STOP_MARGIN_WEIGHT = 0.1;
/** How deep a stop reaches into a node or a badge before it pays in full. */
const STOP_GRAZE = 4;
/** How many steps a row of stops is slid either way along its rails, and what a step costs. */
const STOP_SLIDES = 24;
const STOP_SLIDE_COST = 0.25;

/** What is drawn in a view that its numbered stops are not to cover. */
export interface StopSurroundings {
  /** Every rail of the view, as drawn. */
  rails: readonly Rail[];
  /** The stations, labels and badges of the nodes shown, and the names of the zones. */
  closed: readonly Rect[];
  /** Ten points spread over each arrowhead drawn. */
  heads: ReadonlyArray<readonly Point[]>;
  /** The box of each of `heads`, to pass over the heads far from a stop at once. */
  headBoxes?: readonly Bounds[];
  /** The box of each of `rails` that has points, to pass over the rails far from a stop at once. */
  railBoxes?: ReadonlyArray<Bounds | undefined>;
}

interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

function boundsOf(points: readonly Point[]): Bounds {
  const b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const p of points) {
    if (p.x < b.minX) b.minX = p.x;
    if (p.x > b.maxX) b.maxX = p.x;
    if (p.y < b.minY) b.minY = p.y;
    if (p.y > b.maxY) b.maxY = p.y;
  }
  return b;
}

/** Ten points spread over the arrowhead drawn where a rail comes from `from` to its `end`. */
function headPoints(from: Point, end: Point): Point[] {
  const d = Math.hypot(end.x - from.x, end.y - from.y) || 1;
  const ux = (end.x - from.x) / d;
  const uy = (end.y - from.y) / d;
  const points: Point[] = [];
  // In rows from the tip, 2.8 past the end, to the base, 11.2 before it and 14 wide (`buildDefs`).
  for (let row = 0; row < 4; row++) {
    const along = 2.8 - 3.5 * (row + 0.5);
    for (let k = 0; k <= row; k++) {
      const across = row === 0 ? 0 : 7 * ((row + 0.5) / 4) * ((2 * k) / row - 1);
      points.push({ x: end.x + ux * along - uy * across, y: end.y + uy * along + ux * across });
    }
  }
  return points;
}

/** What the stops of a view keep clear of: its rails as drawn, its nodes, zone names and arrowheads. */
export function stopSurroundings(
  edges: ReadonlyArray<Pick<ResolvedEdge, 'path' | 'direction'>>,
  nodes: readonly ResolvedNode[],
  zoneNames: readonly Rect[],
): StopSurroundings {
  const heads: Point[][] = [];
  for (const { path, direction } of edges) {
    const p = 'points' in path ? path.points : [path.p0, path.p1, path.p2, path.p3];
    const [a, b] = [p[p.length - 2], p[p.length - 1]];
    if (a && b) heads.push(headPoints(a, b));
    const [c, d] = [p[1], p[0]];
    if (direction === 'bidirectional' && c && d) heads.push(headPoints(c, d));
  }
  const rails = edges.map((e) => e.path);
  return {
    rails,
    closed: [...nodes.flatMap((n) => [...nodeBody(n), ...badgeArea(n)]), ...zoneNames],
    heads,
    headBoxes: heads.map(boundsOf),
    railBoxes: rails.map((r) => ('points' in r ? boundsOf(r.points) : undefined)),
  };
}

function distanceToStretch(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** What a stop at `at` on the route `own` covers of its view, its disc grown by `grow`. */
function stopCost(at: Point, own: Route, around: StopSurroundings, grow = 0): number {
  const radius = STOP_RADIUS + grow / 2;
  let cost = 0;
  for (const r of around.closed) {
    // `Math.hypot(dx, dy)` is never less than either: a rect that far on one axis is not reached.
    const dx = Math.max(r.x - at.x, 0, at.x - r.x - r.width);
    if (dx >= radius) continue;
    const dy = Math.max(r.y - at.y, 0, at.y - r.y - r.height);
    if (dy >= radius) continue;
    // In full from a few units in; the rim of the disc only grazing it, a little.
    const depth = radius - Math.hypot(dx, dy);
    if (depth > 0) cost += STOP_ON_NODE * Math.min(1, depth / STOP_GRAZE);
  }
  const heads = around.heads;
  const headBoxes = around.headBoxes;
  for (let h = 0; h < heads.length; h++) {
    const head = heads[h] as readonly Point[];
    const box = headBoxes?.[h];
    // A head whose every point lies `radius` or more away on one axis has none covered (+0).
    if (
      box &&
      (box.minX - at.x >= radius ||
        at.x - box.maxX >= radius ||
        box.minY - at.y >= radius ||
        at.y - box.maxY >= radius)
    ) {
      continue;
    }
    let covered = 0;
    for (const p of head) if (Math.hypot(p.x - at.x, p.y - at.y) < radius) covered++;
    cost += (STOP_ON_HEAD * covered) / head.length;
  }
  // Whether the stop's own stretch runs level, to tell another rail across it from one along it.
  let level = true;
  let nearest = Number.POSITIVE_INFINITY;
  for (let i = 0; i + 1 < own.points.length; i++) {
    const a = own.points[i] as Point;
    const b = own.points[i + 1] as Point;
    const d = distanceToStretch(at, a, b);
    if (d < nearest) {
      nearest = d;
      level = Math.abs(a.y - b.y) < 0.5;
    }
  }
  const reach = radius + 1.5;
  const ends = railEnds(own);
  // The same rail, drawn in the other direction or ending above a badge (`resolve.ts`).
  const same = (p: Point, q: Point): boolean =>
    Math.abs(p.x - q.x) < 0.5 && Math.abs(p.y - q.y) < 30;
  const railBoxes = around.railBoxes;
  for (let ri = 0; ri < around.rails.length; ri++) {
    const rail = around.rails[ri] as Rail;
    if (!('points' in rail) || rail === own) continue;
    // A rail whose box is more than `reach` (and a unit for rounding) away has no stretch within
    // reach: it adds nothing.
    const rb = railBoxes?.[ri];
    if (
      rb &&
      (rb.minX - at.x > reach + 1 ||
        at.x - rb.maxX > reach + 1 ||
        rb.minY - at.y > reach + 1 ||
        at.y - rb.maxY > reach + 1)
    ) {
      continue;
    }
    const other = railEnds(rail);
    if (
      (same(other.start, ends.start) && same(other.end, ends.end)) ||
      (same(other.start, ends.end) && same(other.end, ends.start))
    ) {
      continue;
    }
    const pts = rail.points;
    let worst = 0;
    for (let i = 0; i + 1 < pts.length && worst < STOP_ON_CROSSING; i++) {
      const a = pts[i] as Point;
      const b = pts[i + 1] as Point;
      const d = distanceToStretch(at, a, b);
      if (d >= reach) continue;
      if (Math.abs(a.y - b.y) < 0.5 !== level) worst = STOP_ON_CROSSING;
      else if (d < 1.5) {
        // A shared stretch; where the other rail turns off it under the stop, a junction.
        const turnsOff =
          (i > 0 && Math.hypot(at.x - a.x, at.y - a.y) < reach) ||
          (i + 2 < pts.length && Math.hypot(at.x - b.x, at.y - b.y) < reach);
        worst = Math.max(worst, turnsOff ? STOP_ON_CROSSING : STOP_ON_SHARED);
      }
    }
    cost += worst;
  }
  return cost;
}

/**
 * Where a row of stops lies on one of its rails: the share of the rail's length nearest the
 * middle of the row's first rail, and whether the rail runs the same way there (1) or not (-1).
 * Measured on the straight stretches, which the rounded corners shorten by a few units.
 */
function rowSlot(path: Rail, origin: Point, leadDir: Point, leadStart: Point) {
  const length = railLength(path);
  const { start, end } = railEnds(path);
  // Counted from the end where the first rail starts.
  let way =
    Math.hypot(start.x - leadStart.x, start.y - leadStart.y) <=
    Math.hypot(end.x - leadStart.x, end.y - leadStart.y)
      ? 1
      : -1;
  let share = 0.5;
  let dir = { x: 0, y: 0 };
  if (!('points' in path)) return { share, way, length, dir };
  const pts = path.points;
  const lengths = pts.slice(1).map((b, i) => {
    const a = pts[i] as Point;
    return Math.hypot(b.x - a.x, b.y - a.y);
  });
  const total = lengths.reduce((sum, l) => sum + l, 0);
  let nearest = Number.POSITIVE_INFINITY;
  let before = 0;
  lengths.forEach((l, i) => {
    const a = pts[i] as Point;
    const b = pts[i + 1] as Point;
    const d = distanceToStretch(origin, a, b);
    if (l > 0 && d < nearest - 1e-6) {
      nearest = d;
      const t = clamp(
        ((origin.x - a.x) * (b.x - a.x) + (origin.y - a.y) * (b.y - a.y)) / l ** 2,
        0,
        1,
      );
      share = (before + t * l) / total;
      dir = { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
    }
    before += l;
  });
  // Rails side by side tell their way by their direction there; across each other, by their ends.
  const along = dir.x * leadDir.x + dir.y * leadDir.y;
  if (Math.abs(along) > 0.5) way = along > 0 ? 1 : -1;
  return { share, way, length, dir };
}

/**
 * Where the numbered stops of a step of several phases are drawn. Stops of rails that share their
 * middle, or run side by side there, are set out in a row across the middle of the first rail,
 * each on its own rail. A row that covers something of its view (`stopCost`) is slid along its
 * rails to where it covers least, or set closer together. Shared by the labels (`resolve.ts`),
 * the callouts and the drawing (`build.ts`).
 */
export function stopPlacements<T extends { path: Rail }>(
  phases: ReadonlyArray<readonly T[]>,
  surroundings: StopSurroundings,
): Array<{ packet: T; phase: number; at: Point }> {
  if (phases.length < 2) return [];
  // Phases that share a rail, or ride rails that run side by side, would stack their numbers
  // at the middle, in either direction.
  const places: Array<{ at: Point; stops: Array<{ packet: T; phase: number }> }> = [];
  phases.forEach((packets, phase) => {
    for (const packet of packets) {
      const mid = pointAt(packet.path, 0.5);
      let place = places.find((p) => Math.hypot(p.at.x - mid.x, p.at.y - mid.y) < STOP_REACH);
      if (!place) {
        place = { at: mid, stops: [] };
        places.push(place);
      }
      place.stops.push({ packet, phase });
    }
  });
  const taken: Point[] = [];
  // A stop lies within its rail's box: an area a disc grown by `STOP_MARGIN` (and a unit for
  // rounding) does not reach from there adds nothing to what it covers, and is passed over.
  const byRail = new Map<Rail, StopSurroundings>();
  /** The surroundings of the stops of a rail. */
  const around = (path: Route): StopSurroundings => {
    let cut = byRail.get(path);
    if (!cut) {
      const b = boundsOf(path.points);
      const by = STOP_RADIUS + STOP_MARGIN / 2 + 1;
      const closed = surroundings.closed.filter(
        (r) =>
          r.x - b.maxX < by &&
          b.minX - r.x - r.width < by &&
          r.y - b.maxY < by &&
          b.minY - r.y - r.height < by,
      );
      cut = { ...surroundings, closed };
      byRail.set(path, cut);
    }
    return cut;
  };
  return places.flatMap(({ at: origin, stops }) => {
    const [first] = stops;
    if (!first) return [];
    const leadStart = railEnds(first.packet.path).start;
    const lead = rowSlot(first.packet.path, origin, { x: 0, y: 0 }, leadStart);
    const leadLength = lead.length;
    const slots = stops.map(({ packet }, i) =>
      i === 0 ? { ...lead, share: 0.5, way: 1 } : rowSlot(packet.path, origin, lead.dir, leadStart),
    );
    const spaced = (apart: number) => stops.map((_, i) => (i - (stops.length - 1) / 2) * apart);
    // Evenly spaced around the middle, on a short rail within the middle four fifths of it.
    const offsets = spaced(
      stops.length > 1 ? Math.min(STOP_SPACING, (0.8 * leadLength) / (stops.length - 1)) : 0,
    );
    const sharesAt = (at: readonly number[], shift: number) =>
      slots.map(({ share, way, length }, i) => share + (way * ((at[i] ?? 0) + shift)) / length);
    const row = (at: readonly number[], shift: number) => {
      const shares = sharesAt(at, shift);
      return stops.map(({ packet, phase }, i) => ({
        packet,
        phase,
        at: pointAt(packet.path, shares[i] ?? 0.5),
      }));
    };
    const costOf = (placed: ReturnType<typeof row>): number => {
      let cost = 0;
      placed.forEach(({ packet, at }, i) => {
        if ('points' in packet.path) {
          cost +=
            stopCost(at, packet.path, around(packet.path)) +
            STOP_MARGIN_WEIGHT * stopCost(at, packet.path, around(packet.path), STOP_MARGIN);
        }
        const near = (other: Point): void => {
          const d = Math.hypot(other.x - at.x, other.y - at.y);
          if (d < STOP_APART + STOP_MARGIN) {
            cost += STOP_ON_STOP * (d < STOP_APART ? 1 : STOP_MARGIN_WEIGHT);
          }
        };
        for (const other of taken) near(other);
        for (let k = 0; k < i; k++) near((placed[k] as (typeof placed)[number]).at);
      });
      return cost;
    };
    let best = row(offsets, 0);
    let bestCost = costOf(best);
    // A row that covers less than a shared stretch stays where it is.
    if (bestCost >= STOP_ON_SHARED && 'points' in first.packet.path) {
      // Along the rails both ways from the middle, a stop's width at a time (more on a long rail).
      const step = Math.max(4, (leadLength * 0.42) / STOP_SLIDES);
      const search = (at: readonly number[], extra: number): void => {
        for (let k = extra > 0 ? 0 : 1; k <= STOP_SLIDES && k * STOP_SLIDE_COST < bestCost; k++) {
          for (const shift of k === 0 ? [0] : [k * step, -k * step]) {
            if (sharesAt(at, shift).some((s) => s < 0.06 || s > 0.94)) continue;
            const placed = row(at, shift);
            const cost = costOf(placed) + k * STOP_SLIDE_COST + extra;
            if (cost < bestCost) {
              best = placed;
              bestCost = cost;
            }
          }
        }
      };
      search(offsets, 0);
      // A row that still covers something: its stops closer together, just apart.
      if (stops.length > 1) search(spaced(STOP_APART), 1);
    }
    for (const { at } of best) taken.push(at);
    return best;
  });
}

function parallelForeignPenalty(
  coord: number,
  cLo: number,
  cHi: number,
  beforeSide: boolean,
  boxLo: number,
  boxHi: number,
  ownGap: number,
): number {
  if (coord > cLo + 0.5 && coord < cHi - 0.5) return INTERVENING_RAIL_PENALTY;
  if (beforeSide ? coord <= boxLo : coord >= boxHi) {
    const otherGap = beforeSide ? boxLo - coord : coord - boxHi;
    if (otherGap < ownGap) return CLOSER_FOREIGN_RAIL_PENALTY;
    if (otherGap <= ownGap + AMBIGUOUS_RAIL_MARGIN) return AMBIGUOUS_FOREIGN_RAIL_PENALTY;
  }
  return 0;
}

/**
 * Finds each label a place beside its own rail: on the longest stretch that no other rail runs
 * beside and that is long enough for it, clear of every node, zone name, other label and rail.
 * Most-constrained (shortest) rails are placed first. A label with no free place takes the one
 * that covers the least, its glyphs over nothing drawn (`LABEL_OVER_DRAWN`) wherever a place
 * allows it.
 */
function placeLabels(
  edges: ReadonlyArray<{ label: string; rail: Route; shared: readonly boolean[] } | undefined>,
  solid: readonly Rect[],
  drawn: readonly Rect[],
  rails: readonly Route[],
  groupBorders: ReadonlyArray<{ a: Point; b: Point }> = [],
  stopPoints: readonly Point[] = [],
): Array<EdgeLabelSpot | undefined> {
  const strokes = rails.flatMap((rail) =>
    rail.points.slice(0, -1).flatMap((a, i): Array<{ rail: Route; a: Point; b: Point }> => {
      const b = rail.points[i + 1];
      return b ? [{ rail, a, b }] : [];
    }),
  );
  const stopRects: Rect[] = stopPoints.map((p) => ({
    x: p.x - STOP_ROOM,
    y: p.y - STOP_ROOM,
    width: STOP_ROOM * 2,
    height: STOP_ROOM * 2,
  }));
  const totalLen = (rail: Route): number => {
    let len = 0;
    for (let i = 0; i + 1 < rail.points.length; i++) {
      const p = rail.points[i] as Point;
      const q = rail.points[i + 1] as Point;
      len += Math.hypot(q.x - p.x, q.y - p.y);
    }
    return len;
  };
  const order = edges
    .flatMap((edge, i) => (edge ? [{ i, len: totalLen(edge.rail) }] : []))
    .sort((a, b) => a.len - b.len || a.i - b.i)
    .map((entry) => entry.i);

  const taken: Rect[] = [];
  /** What is drawn, the glyphs of the labels placed so far too. */
  const inks = [...drawn];
  const height = EDGE_LABEL_FONT_SIZE * 1.2;
  const result: Array<EdgeLabelSpot | undefined> = Array(edges.length).fill(undefined);

  for (const edgeIdx of order) {
    const edge = edges[edgeIdx];
    if (!edge) continue;
    const text = fitText(edge.label, EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH);
    const width = textWidth(text, EDGE_LABEL_FONT_SIZE);
    const spans = edge.rail.points
      .slice(0, -1)
      .flatMap((p, i) => {
        const q = edge.rail.points[i + 1];
        if (!q) return [];
        const length = Math.hypot(q.x - p.x, q.y - p.y);
        const longEnough = length >= width + 16;
        const isShared = Boolean(edge.shared[i]);
        const fitsUnshared = !isShared && longEnough;
        const fitsShared = isShared && longEnough;
        const fitCost = fitsUnshared ? 0 : fitsShared ? 2 : 4;
        return [{ p, q, length, fitsUnshared, fitsShared, fitCost }];
      })
      .sort(
        (s, t) =>
          Number(t.fitsUnshared) - Number(s.fitsUnshared) ||
          Number(t.fitsShared) - Number(s.fitsShared) ||
          t.length - s.length,
      );

    let best: { spot: EdgeLabelSpot; box: Rect; cost: number } | undefined;
    let bestCost = Number.POSITIVE_INFINITY;
    const consider = (
      spot: EdgeLabelSpot,
      left: number,
      fitCost: number,
      span: { p: Point; q: Point },
      isHorizontal: boolean,
      isVertical: boolean,
    ) => {
      if (fitCost >= bestCost) return;
      const box = {
        x: left - 2,
        y: spot.y - EDGE_LABEL_FONT_SIZE,
        width: width + 4,
        height: EDGE_LABEL_FONT_SIZE * 1.3,
      };
      let cost = fitCost;
      for (const o of solid) {
        if (rectOverlaps(box, o)) {
          cost += 300;
          if (cost >= bestCost) return;
        }
      }
      for (const o of taken) {
        if (rectOverlaps(box, o)) {
          cost += 200;
          if (cost >= bestCost) return;
        }
      }
      const ink = labelInk(box);
      for (const o of inks) {
        if (rectOverlaps(ink, o)) {
          cost += LABEL_OVER_DRAWN;
          if (cost >= bestCost) return;
        }
      }
      for (const st of stopRects) {
        if (rectOverlaps(box, st)) {
          cost += 60;
          if (cost >= bestCost) return;
        }
      }
      const foreignBox = expandRect(box, FOREIGN_RAIL_CLEARANCE);
      const boxRight = box.x + box.width;
      const boxBottom = box.y + box.height;
      const boxMidX = box.x + box.width / 2;
      const boxMidY = box.y + box.height / 2;
      const { x: spanX, y: spanY } = span.p;
      const above = boxMidY < spanY;
      const leftSide = boxMidX < spanX;
      const ownGap = isHorizontal
        ? Math.max(0, above ? spanY - boxBottom : box.y - spanY)
        : Math.max(0, leftSide ? spanX - boxRight : box.x - spanX);
      const yLo = Math.min(spanY, boxMidY);
      const yHi = Math.max(spanY, boxMidY);
      const xLo = Math.min(spanX, boxMidX);
      const xHi = Math.max(spanX, boxMidX);

      for (const s of strokes) {
        if (s.rail === edge.rail) {
          if (segmentIntersectsRect(s.a, s.b, box)) {
            cost += 15;
            if (cost >= bestCost) return;
          }
          continue;
        }
        if (segmentIntersectsRect(s.a, s.b, foreignBox)) {
          cost += segmentIntersectsRect(s.a, s.b, box) ? 120 : 30;
          if (cost >= bestCost) return;
        }
        if (
          isHorizontal &&
          Math.abs(s.a.y - s.b.y) < 0.5 &&
          Math.max(s.a.x, s.b.x) > box.x &&
          Math.min(s.a.x, s.b.x) < boxRight
        ) {
          cost += parallelForeignPenalty(s.a.y, yLo, yHi, above, box.y, boxBottom, ownGap);
          if (cost >= bestCost) return;
        } else if (
          isVertical &&
          Math.abs(s.a.x - s.b.x) < 0.5 &&
          Math.max(s.a.y, s.b.y) > box.y &&
          Math.min(s.a.y, s.b.y) < boxBottom
        ) {
          cost += parallelForeignPenalty(s.a.x, xLo, xHi, leftSide, box.x, boxRight, ownGap);
          if (cost >= bestCost) return;
        }
      }
      for (const b of groupBorders) {
        if (segmentIntersectsRect(b.a, b.b, foreignBox)) {
          cost += segmentIntersectsRect(b.a, b.b, box) ? 65 : 15;
          if (cost >= bestCost) return;
        }
      }
      best = { spot, box, cost };
      bestCost = cost;
    };
    for (const span of spans) {
      if (span.fitCost >= bestCost) break;
      const level = span.p.y === span.q.y;
      const isHorizontal = Math.abs(span.p.y - span.q.y) < 0.5;
      const isVertical = !isHorizontal && Math.abs(span.p.x - span.q.x) < 0.5;
      const candidates: Array<{ x: number; y: number; extraCost: number; isMid: boolean }> =
        LABEL_SHARES.map((share) => ({
          x: span.p.x + (span.q.x - span.p.x) * share,
          y: span.p.y + (span.q.y - span.p.y) * share,
          extraCost: 0,
          isMid: share === 0.5,
        }));
      // Add slide candidates right beside crossing foreign rails and span ends so labels on tight
      // spans can clear orthogonal crossings without falling off the span.
      if (isHorizontal || isVertical) {
        const spanFixed = isHorizontal ? span.p.y : span.p.x;
        const pMin = isHorizontal ? Math.min(span.p.x, span.q.x) : Math.min(span.p.y, span.q.y);
        const pMax = isHorizontal ? Math.max(span.p.x, span.q.x) : Math.max(span.p.y, span.q.y);
        const halfSpan = (isHorizontal ? width : height) / 2;
        const orthLo = isHorizontal ? spanFixed - 36 : spanFixed - width - 24;
        const orthHi = isHorizontal ? spanFixed + 36 : spanFixed + width + 24;
        const seen = new Set<number>();
        const addPos = (c: number) => {
          if (c < pMin + 4 || c > pMax - 4) return;
          const key = Math.round(c * 2);
          if (seen.has(key)) return;
          seen.add(key);
          candidates.push(
            isHorizontal
              ? { x: c, y: spanFixed, extraCost: 0.5, isMid: false }
              : { x: spanFixed, y: c, extraCost: 0.5, isMid: false },
          );
        };
        const crosses: number[] = [];
        const scanCross = (a: Point, b: Point) => {
          const parA = isHorizontal ? a.x : a.y;
          const parB = isHorizontal ? b.x : b.y;
          if (Math.abs(parA - parB) >= 0.5 || parA <= pMin || parA >= pMax) return;
          const oA = isHorizontal ? a.y : a.x;
          const oB = isHorizontal ? b.y : b.x;
          if (Math.max(oA, oB) < orthLo || Math.min(oA, oB) > orthHi) return;
          crosses.push(parA);
          addPos(parA - CROSSING_SLIDE_GAP - halfSpan);
          addPos(parA + CROSSING_SLIDE_GAP + halfSpan);
        };
        for (const s of strokes) if (s.rail !== edge.rail) scanCross(s.a, s.b);
        for (const b of groupBorders) scanCross(b.a, b.b);
        if (crosses.length > 0) {
          const cuts = [pMin, ...crosses.sort((a, b) => a - b), pMax];
          for (let i = 0; i + 1 < cuts.length; i++) {
            addPos(((cuts[i] as number) + (cuts[i + 1] as number)) / 2);
          }
        }
        addPos(pMin + halfSpan + CROSSING_SLIDE_GAP);
        addPos(pMax - halfSpan - CROSSING_SLIDE_GAP);
      }

      const trySpot = (spot: EdgeLabelSpot, boxLeft: number, fitCost: number) =>
        consider(spot, boxLeft, fitCost, span, isHorizontal, isVertical);
      for (const { x, y, extraCost, isMid } of candidates) {
        for (const gap of [LABEL_GAP, LABEL_GAP + 6, LABEL_GAP + 12]) {
          const fitCost =
            span.fitCost + extraCost + (gap === LABEL_GAP ? 0 : gap === LABEL_GAP + 6 ? 1 : 2);
          if (level) {
            trySpot({ x, y: y - gap, anchor: 'middle' }, x - width / 2, fitCost);
            trySpot({ x, y: y + gap + height * 0.8, anchor: 'middle' }, x - width / 2, fitCost);
          } else {
            const base = y + height * 0.3;
            trySpot({ x: x + gap, y: base, anchor: 'start' }, x + gap, fitCost);
            trySpot({ x: x - gap, y: base, anchor: 'end' }, x - gap - width, fitCost);
          }
        }
        if (level) {
          trySpot(
            { x, y: y - LABEL_CLEAR_STATION, anchor: 'middle' },
            x - width / 2,
            span.fitCost + extraCost + 8,
          );
        }
        if (level && isMid && stopRects.length > 0) {
          const stopCost = Math.max(span.fitCost, 2);
          trySpot({ x, y: y - LABEL_ABOVE_STOP, anchor: 'middle' }, x - width / 2, stopCost);
          trySpot({ x, y: y + LABEL_BELOW_STOP, anchor: 'middle' }, x - width / 2, stopCost);
        }
        if (best?.cost === 0) break;
      }
      if (best?.cost === 0) break;
    }
    if (!best) continue;
    taken.push(best.box);
    inks.push(labelInk(best.box));
    result[edgeIdx] = best.spot;
  }
  return result;
}

type CachedRoutes = { key: string; found: Map<string, RoutedRail>; fromSeed?: boolean };

/**
 * Routing takes a while on a large diagram, and a diagram is laid out afresh after every edit.
 * The last result is kept for as long as nothing a route depends on has changed.
 */
let lastFound: CachedRoutes | undefined;

/**
 * Rails routed ahead, as an exported diagram carries them, for a player that has no router: for
 * each routing, by a hash of all it was given, each rail's points as `x, y, x, y, ...` and, for
 * each stretch, whether another route runs beside it (`1`) or not (`0`).
 */
export type RoutedAhead = Record<string, Record<string, [number[], string]>>;

/** Read instead of routing, while set: see `useRoutedAhead`. */
let ahead: RoutedAhead | undefined;
/** Consumed by the next routing lookup (whether it matches or misses), then discarded: see `seedRoutedAhead`. */
let seeded: RoutedAhead | undefined;
/** Every routing is written here too, while set: see `routeAhead`. */
let recording: RoutedAhead | undefined;

/**
 * Runs `run` and gives the rails of every routing it asked for, to be carried with an exported
 * diagram (`useRoutedAhead`).
 */
export function routeAhead(run: () => void): RoutedAhead {
  const was = recording;
  recording = {};
  try {
    run();
    return recording;
  } finally {
    recording = was;
  }
}

/** Has routing read the rails an exported diagram carries (`routeAhead`), or route again (`undefined`). */
export function useRoutedAhead(routed: RoutedAhead | undefined): void {
  ahead = routed;
  seeded = undefined;
  lastFound = undefined;
}

/**
 * Offers rails routed elsewhere (such as in a layout worker) for the next routing lookup.
 * Consumed on the next routing lookup (whether it matches or misses) so unrelated edits and help
 * figures are never affected; falls back to normal routing if the lookup key is not in `routed`.
 * Passing `undefined` clears any pending seed and discards a cached routing populated from one
 * (which carries no grid corners for `withQuickRouting`).
 */
export function seedRoutedAhead(routed: RoutedAhead | undefined): void {
  seeded = routed;
  if (!routed && lastFound?.fromSeed) lastFound = undefined;
}

/** A short name for everything a routing is given: two 32-bit hashes of its key. */
function keyHash(key: string): string {
  let a = 0x811c9dc5;
  let b = 0x9747b28c;
  for (let i = 0; i < key.length; i++) {
    const c = key.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193);
    b = Math.imul(b ^ c, 0x5bd1e995);
  }
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}`;
}

interface DocMeta {
  c: ReturnType<typeof synthesizedConnections>;
  gp: Map<string, string | undefined>;
  np: Map<string, string | undefined>;
  dn: Map<string, DavDocument['nodes'][number]>;
  lp: Set<string>;
  /** The longest `static` label of each loop. */
  ll: Map<string, string>;
  /** The longest label of each loop, an `animate` one too, shown with the edge labels on. */
  la: Map<string, string>;
  em: Map<string, Map<string, number>>;
  gd: Map<string, number>;
}

const docMetaCache = new WeakMap<DavDocument, DocMeta>();

function docMetaOf(doc: DavDocument): DocMeta {
  let m = docMetaCache.get(doc);
  if (m) return m;
  const c = synthesizedConnections(doc);
  const gp = parentMap(doc.groups);
  const np = parentMap(doc.nodes);
  const dn = new Map(doc.nodes.map((n) => [n.id, n]));
  const lp = selfLoopNodeIds(doc);
  const em = new Map<string, Map<string, number>>();
  const mark = (pk: string, ep: string, hasArrow: boolean) => {
    let byEp = em.get(pk);
    if (!byEp) {
      byEp = new Map();
      em.set(pk, byEp);
    }
    byEp.set(ep, (byEp.get(ep) ?? 0) | (hasArrow ? 2 : 1));
  };
  for (const conn of c) {
    const pk = unorderedPairKey(conn.from, conn.to);
    mark(pk, conn.from, conn.direction === 'bidirectional');
    mark(pk, conn.to, true);
  }
  const ll = new Map<string, string>();
  const la = new Map<string, string>();
  const longest = (to: Map<string, string>, id: string, label: string | undefined) => {
    const prev = to.get(id);
    if (label && (!prev || label.length > prev.length)) to.set(id, label);
  };
  const emptyCanon = new Map<string, string>();
  for (const step of doc.steps) {
    for (const sc of stepConnections(step, emptyCanon)) {
      const pk = unorderedPairKey(sc.from, sc.to);
      mark(pk, sc.from, sc.direction === 'bidirectional');
      mark(pk, sc.to, true);
    }
    if (lp.size > 0) {
      for (const s of step.statics) {
        if (s.from !== s.to) continue;
        longest(ll, s.from, s.label);
        longest(la, s.from, s.label);
      }
      for (const a of step.animations) if (a.from === a.to) longest(la, a.from, a.label);
    }
  }
  const gd = new Map<string, number>();
  for (const g of doc.groups) gd.set(g.id, ancestorIds(gp, gp.get(g.id)).length);
  m = { c, gp, np, dn, lp, ll, la, em, gd };
  docMetaCache.set(doc, m);
  return m;
}

/** Cached synthesized overview connections for an immutable `DavDocument`. */
export function docConnections(doc: DavDocument): ReturnType<typeof synthesizedConnections> {
  return docMetaOf(doc).c;
}

function rectStr(r: Rect | undefined): string {
  return r ? `${r.x},${r.y},${r.width},${r.height}` : '';
}

function buildRoutesKey(
  nodes: Parameters<typeof routeEdges>[0],
  groups: Parameters<typeof routeEdges>[1],
  walls: Parameters<typeof routeEdges>[2],
  edges: Parameters<typeof routeEdges>[3],
): string {
  return [
    `N${nodes.length}`,
    ...nodes.map(
      (n) =>
        `${rectStr(n.station)}|${rectStr(n.area)}|${rectStr(n.labelArea)}|${n.hasLoop ? 1 : 0}|${rectStr(n.badge)}|${rectStr(n.groupBorder)}|${n.mountedAxis ?? ''}`,
    ),
    `G${groups.length}`,
    ...groups.map((g) => `${rectStr(g.rect)}:${g.depth}`),
    `W${walls.length}`,
    ...walls.map(rectStr),
    `E${edges.length}`,
    ...edges.map(
      (e) =>
        `${e.id}:${e.from}>${e.to}:${e.contained ? 1 : 0}:${e.bothWays ? 1 : 0}:${e.bundleFrom ?? ''}:${e.bundleTo ?? ''}:${e.style ?? ''}${[...e.home].map((z) => `,${z}`).join('')}`,
    ),
  ].join(';');
}

function routesFor(...args: Parameters<typeof routeEdges>): Map<string, RoutedRail> {
  const key = buildRoutesKey(...args);
  const next = ahead ? undefined : seeded;
  if (next) seeded = undefined;
  const name = ahead || next || recording ? keyHash(key) : '';
  if (lastFound?.key !== key) {
    const routed = ahead?.[name] ?? next?.[name];
    lastFound = {
      key,
      found: routed
        ? new Map(
            Object.entries(routed).map(([id, [xy, beside]]) => [
              id,
              {
                points: Array.from({ length: xy.length / 2 }, (_, i) => ({
                  x: xy[2 * i] as number,
                  y: xy[2 * i + 1] as number,
                })),
                shared: [...beside].map((c) => c === '1'),
              },
            ]),
          )
        : routeEdges(...args),
      fromSeed: !ahead && Boolean(routed),
    };
  }
  if (recording) {
    recording[name] = Object.fromEntries(
      [...lastFound.found].map(([id, r]) => [
        id,
        [r.points.flatMap((p) => [p.x, p.y]), r.shared.map((s) => (s ? '1' : '0')).join('')],
      ]),
    );
  }
  return lastFound.found;
}

function routeDiagram(
  doc: DavDocument,
  layout: Layout,
  nodes: readonly ResolvedNode[],
  connections: ReturnType<typeof synthesizedConnections>,
): Routed {
  const meta = docMetaOf(doc);
  const endpointIndex = new Map(nodes.map((n, i) => [n.id, i]));
  const groups = doc.groups.flatMap((g) => {
    const rect = layout.groups[g.id];
    return rect ? [{ id: g.id, rect }] : [];
  });
  const groupIndex = new Map(groups.map((g, i) => [g.id, i]));
  const groupRectById = new Map(groups.map((g) => [g.id, g.rect]));
  const { gp: groupParent, np: nodeParent, dn: docNodeById, lp: loopNodes, em: epArrowMask } = meta;

  // Append synthetic border-endpoint RouteNodes for any groups referenced as `static` or `animate` endpoints.
  const endpointGroups: Array<{ id: string; rect: Rect }> = [];
  for (const conn of connections) {
    for (const id of [conn.from, conn.to]) {
      if (endpointIndex.has(id)) continue;
      const gr = groupRectById.get(id);
      if (!gr) continue;
      endpointIndex.set(id, nodes.length + endpointGroups.length);
      endpointGroups.push({ id, rect: gr });
    }
  }

  const zonesCache = new Map<string, number[]>();
  const zonesAround = (id: string): number[] => {
    let zs = zonesCache.get(id);
    if (zs) return zs;
    const p = groupRectById.has(id) ? groupParent.get(id) : nodeParent.get(id);
    zs = ancestorIds(groupParent, p).flatMap((g) => groupIndex.get(g) ?? []);
    zonesCache.set(id, zs);
    return zs;
  };

  const wanted: RouteEdge[] = [];
  const entries = new Map<string, { conn: (typeof connections)[number]; id: string }>();
  connections.forEach((conn, i) => {
    if (conn.from === conn.to) return;
    const a = endpointIndex.get(conn.from);
    const b = endpointIndex.get(conn.to);
    if (a === undefined || b === undefined) return;
    const id = `c${i}`;
    const pk = unorderedPairKey(conn.from, conn.to);
    const epMasks = epArrowMask.get(pk);
    const fromMixed = epMasks?.get(conn.from) === 3;
    const toMixed = epMasks?.get(conn.to) === 3;
    const fromZones = zonesAround(conn.from);
    const toZones = zonesAround(conn.to);
    const toZoneSet = new Set(toZones);
    const lca = fromZones.find((z) => toZoneSet.has(z));
    // When both endpoints lie inside a shared enclosing zone (their LCA), restrict `home` to
    // zones within that LCA so intra-group routes stay inside their shared container instead of
    // detouring out into an outer ancestor or open canvas.
    const home =
      lca === undefined
        ? new Set([...fromZones, ...toZones])
        : new Set([
            ...fromZones.slice(0, fromZones.indexOf(lca) + 1),
            ...toZones.slice(0, toZones.indexOf(lca) + 1),
          ]);
    wanted.push({
      id,
      from: a,
      to: b,
      home,
      contained: lca !== undefined,
      bothWays: conn.direction === 'bidirectional',
      style: conn.style,
      ...(fromMixed ? { bundleFrom: 'none' as const } : {}),
      ...(toMixed ? { bundleTo: 'none' as const } : {}),
    });
    entries.set(pk, { conn, id });
  });

  const names = zoneNameAreas(doc, layout);
  const loops = groupLoops(
    new Set([...loopNodes].filter((id) => groupRectById.has(id))),
    groupRectById,
    groupParent,
    nodes,
    names,
    meta.la,
  );
  const loopRoom =
    loopNodes.size > 0 ? loopAreas(loopNodes, nodes, endpointIndex, groupRectById, loops) : [];
  // Room kept for the labels of loops, where their loops write them: a node's longest `static`
  // label, and the label a group's loop was placed for (`groupLoops`), an `animate` one too.
  const loopLabels: Rect[] = [];
  for (const [id, longest] of meta.ll) {
    const node = nodes[endpointIndex.get(id) ?? -1];
    if (!node) continue;
    loopLabels.push(
      edgeLabelArea(longest, loopLabelSpot(selfLoop(stationRect(node.rect, node.icon), 0))),
    );
  }
  for (const [id, curve] of loops) {
    const label = meta.la.get(id);
    if (label) loopLabels.push(edgeLabelArea(label, loopLabelSpot(curve)));
  }

  const routeNodes = [
    ...nodes.map((n) => {
      const station = stationRect(n.rect, n.icon);
      const area = stationArea(n, station);
      let mountedAxis: 'x' | 'y' | undefined;
      const docNode = docNodeById.get(n.id);
      if (docNode?.mount === 'border' && docNode.parentId) {
        const pr = layout.groups[docNode.parentId];
        if (pr) {
          const cx = station.x + station.width / 2;
          const cy = station.y + station.height / 2;
          if (Math.abs(cx - pr.x) <= 1.5 || Math.abs(cx - (pr.x + pr.width)) <= 1.5) {
            mountedAxis = 'x';
          } else if (Math.abs(cy - pr.y) <= 1.5 || Math.abs(cy - (pr.y + pr.height)) <= 1.5) {
            mountedAxis = 'y';
          }
        }
      }
      return {
        station,
        area,
        labelArea: nodeLabelRect(n, area, station),
        hasLoop: loopNodes.has(n.id),
        badge: badgeRoom(n, area, station),
        ...(mountedAxis ? { mountedAxis } : {}),
      };
    }),
    ...endpointGroups.map((g) => ({
      station: g.rect,
      area: g.rect,
      badge: g.rect,
      groupBorder: g.rect,
      ...(loopNodes.has(g.id) ? { hasLoop: true } : {}),
    })),
  ];

  const routeGroups = groups.map((g) => ({
    rect: g.rect,
    depth: meta.gd.get(g.id) ?? 0,
  }));
  // Other rails go round a loop as round a zone's name, instead of through it.
  const routeWalls = [...names, ...loopRoom, ...loopLabels];
  let found: Map<string, RoutedRail>;
  if (quickRun) {
    // only the links at the nodes that moved are routed again; the rest keep the last full routing
    const moved = new Set<number>();
    for (const id of quickRun.moved) {
      const i = endpointIndex.get(id);
      if (i !== undefined) moved.add(i);
    }
    const redo = new Set(
      wanted.filter((e) => moved.has(e.from) || moved.has(e.to)).map((e) => e.id),
    );
    const keep = lastFound ? quickRun.onGrid(lastFound.found) : undefined;
    found = quickRun.route(routeNodes, routeGroups, routeWalls, wanted, keep ?? new Map(), redo);
  } else {
    found = routesFor(routeNodes, routeGroups, routeWalls, wanted);
  }

  const rails = new Map<string, StoredRail>();
  const epOf = (id: string): RailEndpoint | undefined => {
    const idx = endpointIndex.get(id);
    if (idx === undefined) return undefined;
    if (idx < nodes.length) return nodes[idx];
    const g = endpointGroups[idx - nodes.length];
    return g ? { id: g.id, rect: g.rect } : undefined;
  };
  for (const [key, { conn, id }] of entries) {
    const routed = found.get(id);
    if (routed) {
      rails.set(key, {
        canonFrom: conn.from,
        canonTo: conn.to,
        route: { points: routed.points },
        shared: routed.shared,
      });
    } else {
      const a = epOf(conn.from);
      const b = epOf(conn.to);
      if (a && b) {
        rails.set(key, {
          canonFrom: conn.from,
          canonTo: conn.to,
          route: direct(a, b),
          shared: [],
        });
      }
    }
  }
  return {
    rails,
    le: {
      n: nodes,
      g: groups,
      w: routeWalls,
      d: [...names.map(nameInk), ...loopLabels.map(labelInk)],
    },
    groupRects: groupRectById,
    loopNodes,
    groupLoops: loops,
  };
}

/** While set, the rails are drawn quickly: see `withQuickRouting`. */
let quickRun:
  | {
      moved: ReadonlySet<string>;
      route: typeof routeEdgesKeeping;
      onGrid: typeof routesOnGrid;
    }
  | undefined;

/**
 * Runs `run` with the rails drawn quickly: only the links at the `moved` nodes are routed again,
 * and every other link keeps the route of the last layout routed in full (read from `lastFound`).
 * Nothing is written to the cache.
 */
export function withQuickRouting<T>(moved: Iterable<string>, run: () => T): T {
  const was = quickRun;
  quickRun = { moved: new Set(moved), route: routeEdgesKeeping, onGrid: routesOnGrid };
  try {
    return run();
  } finally {
    quickRun = was;
  }
}

/** The route cache as it stands, so that a chosen layout can have its routes put back. */
export interface RouteCacheSnapshot {
  found: CachedRoutes | undefined;
  seeded?: RoutedAhead | undefined;
}

/** Captures the route cache. */
export function snapshotRouteCaches(): RouteCacheSnapshot {
  return { found: lastFound, seeded };
}

/** Puts back a route cache captured before. */
export function restoreRouteCaches(snapshot: RouteCacheSnapshot): void {
  lastFound = snapshot.found;
  seeded = snapshot.seeded;
}

/**
 * The last routing, with the routes as they were found on the grid, to be kept by the router of
 * another thread (`keepRouting`): what a structured clone carries. `undefined` after rails
 * routed elsewhere were read.
 */
export interface Routing {
  key: string;
  found: Map<string, RoutedRail>;
  onGrid: ReadonlyMap<string, GridCorners> | undefined;
}

export function lastRouting(): Routing | undefined {
  if (!lastFound || lastFound.fromSeed) return undefined;
  return { key: lastFound.key, found: lastFound.found, onGrid: routesOnGrid(lastFound.found) };
}

/**
 * Keeps a routing made by the same router on another thread, as if it had been made here: the
 * next routing of everything it was given reads it, and a quick routing starts from it.
 */
export function keepRouting(routing: Routing): void {
  if (routing.onGrid) keepRoutesOnGrid(routing.found, routing.onGrid);
  lastFound = { key: routing.key, found: routing.found };
  seeded = undefined;
}

/**
 * The rails of a diagram: right-angled routes that keep clear of every node and zone name, and
 * avoid the zones they have nothing to do with. Rails that share a line run side by side, so
 * opposite directions between two stations get parallel tracks.
 *
 * Every rail is decided once for an arrangement, whatever the step shows, so a rail keeps its
 * course from step to step.
 */
export class RailRouter {
  readonly #routed: Routed;

  constructor(
    doc: DavDocument,
    layout: Layout,
    nodes: readonly ResolvedNode[],
    connections?: ReturnType<typeof synthesizedConnections>,
  ) {
    // Only the routing itself is remembered (`lastFound`, keyed by everything it is given). What
    // leads up to it reads much of the document; a key written for it by hand left out some of
    // that (the lines of the steps, a node's badge, a zone's icon) and kept old rails.
    this.#routed = routeDiagram(doc, layout, nodes, connections ?? docConnections(doc));
  }

  /** The routed rail from `from` to `to`, oriented in the caller's direction. */
  railOf(from: RailEndpoint, to: RailEndpoint): Rail {
    if (from.id === to.id) {
      if (from.icon) return selfLoop(stationRect(from.rect, from.icon), 0);
      return this.#routed.groupLoops.get(from.id) ?? groupLoop(from.rect);
    }
    const stored = this.#routed.rails.get(unorderedPairKey(from.id, to.id));
    if (!stored) return direct(from, to);
    return stored.canonFrom === from.id ? stored.route : reverse(stored.route);
  }

  /**
   * Places labels for any labeled edges in the given view, avoiding rendered stop markers and the
   * arrowheads as drawn (`heads`, the box of each).
   */
  attachLabels(
    edges: ResolvedEdge[],
    nodes: readonly ResolvedNode[],
    stopPoints: readonly Point[] = [],
    heads: readonly Rect[] = [],
  ): void {
    if (!edges.some((e) => e.label)) return;
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const stepRails: Route[] = [];
    const extra: Rect[] = [];
    const extraDrawn: Rect[] = [];
    const labelInputs: Array<
      { label: string; rail: Route; shared: readonly boolean[] } | undefined
    > = edges.map((e) => {
      if (e.from === e.to) {
        if (e.label) {
          const node = nodeById.get(e.from);
          const curve = node
            ? selfLoop(stationRect(node.rect, node.icon), 0)
            : this.#routed.groupLoops.get(e.from);
          if (curve) {
            e.labelAt = loopLabelSpot(curve);
            const room = edgeLabelArea(e.label, e.labelAt);
            extra.push(room);
            extraDrawn.push(labelInk(room));
          }
        }
        return undefined;
      }
      if (!('points' in e.path)) return undefined;
      stepRails.push(e.path);
      if (!e.label) return undefined;
      const stored = this.#routed.rails.get(unorderedPairKey(e.from, e.to));
      const shared = stored
        ? stored.canonFrom === e.from
          ? stored.shared
          : [...stored.shared].reverse()
        : [];
      return { label: e.label, rail: e.path, shared };
    });

    if (!this.#routed.sw && this.#routed.le) {
      const { n, g, w, d } = this.#routed.le;
      this.#routed.sw = [...n.flatMap(nodeBody), ...w];
      this.#routed.sd = d;
      this.#routed.gb = g.flatMap(({ rect: { x, y, width, height } }) => {
        const [tl, tr, br, bl] = [
          { x, y },
          { x: x + width, y },
          { x: x + width, y: y + height },
          { x, y: y + height },
        ];
        return [
          { a: tl, b: tr },
          { a: tr, b: br },
          { a: br, b: bl },
          { a: bl, b: tl },
        ];
      });
      delete this.#routed.le;
    }
    // What is drawn of the nodes shown. A badge is drawn on the whole of its room; an arrowhead
    // keeps a little room round it.
    for (const n of nodes) {
      if (!n.visible) continue;
      extraDrawn.push(...nodeInk(n));
      const badge = badgeArea(n);
      extra.push(...badge);
      extraDrawn.push(...badge);
    }
    for (const h of heads) {
      extra.push(expandRect(h, LABEL_HEAD_CLEARANCE));
      extraDrawn.push(h);
    }
    const baseSolid = this.#routed.sw ?? [];
    const spots = placeLabels(
      labelInputs,
      extra.length > 0 ? [...baseSolid, ...extra] : baseSolid,
      [...(this.#routed.sd ?? []), ...extraDrawn],
      stepRails,
      this.#routed.gb ?? [],
      stopPoints,
    );
    edges.forEach((e, i) => {
      const spot = spots[i];
      if (spot) e.labelAt = spot;
    });
  }
}
