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
  expandRect,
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
  NODE_SUB_SIZE,
  textWidth,
  wrapText,
} from './text';
import { ZONE_LABEL, zoneLabelRoom } from './zones';

/** How far above the middle of its curve a loop's label is written, clear of a numbered stop. */
const LOOP_LABEL_LIFT = 20;

const STATION_CLEARANCE = 12;
const LABEL_AREA_WIDTH = 96;

/** The part of a node a rail must not cross: its station and the labels below it. */
export function stationArea(node: ResolvedNode): Rect {
  const station = stationRect(node.rect, node.icon);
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

/** A loop's label is written above the middle of its curve. */
function loopLabelSpot(station: Rect): EdgeLabelSpot {
  const middle = pointAt(selfLoop(station, 0), 0.5);
  return { x: middle.x, y: middle.y - LOOP_LABEL_LIFT, anchor: 'middle' };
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
): Rect[] {
  const areas: Rect[] = [];
  for (const id of loopNodes) {
    const node = nodes[nodeIndex.get(id) ?? -1];
    const groupRect = node ? undefined : groupRectById.get(id);
    const station = node ? stationRect(node.rect, node.icon) : groupRect;
    if (!station) continue;
    const curve = selfLoop(station, 0);
    const points = Array.from({ length: 25 }, (_, i) => pointAt(curve, i / 24));
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    // Never over the lines through the middle of the station, which its own rails arrive on.
    const x = Math.max(Math.min(...xs) - LOOP_CLEARANCE, station.x + station.width / 2 + 1);
    const y = Math.min(...ys) - LOOP_CLEARANCE;
    const right = Math.max(...xs) + LOOP_CLEARANCE;
    const bottom = Math.min(Math.max(...ys) + LOOP_CLEARANCE, station.y + station.height / 2 - 1);
    if (groupRect) {
      // Keep group self-loop clearance strictly outside the group interior so child nodes and
      // intra-group rails remain unblocked.
      const gRight = groupRect.x + groupRect.width;
      if (groupRect.y > y && right > x) {
        areas.push({ x, y, width: right - x, height: groupRect.y - y });
      }
      if (right > gRight && bottom > groupRect.y) {
        areas.push({
          x: gRight,
          y: groupRect.y,
          width: right - gRight,
          height: bottom - groupRect.y,
        });
      }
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
  solidWalls: Rect[];
  groupBorders: Array<{ a: Point; b: Point }>;
  groupRects: Map<string, Rect>;
  loopNodes: Set<string>;
}

const nodeLabelWidthCache = new Map<string, number>();

function wrapNodeLabelMetrics(node: ResolvedNode): {
  labelW: number;
  subW: number;
  wrapped: boolean;
} {
  const labelLines = wrapText(node.label, NODE_LABEL_SIZE, node.rect.width, 2, 'bold');
  let labelW = 0;
  for (let i = 0; i < labelLines.length; i++) {
    const w = textWidth(labelLines[i] as string, NODE_LABEL_SIZE, 'bold');
    if (w > labelW) labelW = w;
  }
  return {
    labelW,
    subW: node.sub ? textWidth(node.sub, NODE_SUB_SIZE) : 0,
    wrapped: labelLines.length > 1,
  };
}

/**
 * The rectangle occupied by a node's label and sub-label below its station.
 */
function nodeLabelRect(node: ResolvedNode, area = stationArea(node)): Rect {
  const station = stationRect(node.rect, node.icon);
  const bottom = station.y + station.height;
  const cacheKey = `${node.label}\0${node.sub ?? ''}\0${node.rect.width}`;
  let measured = nodeLabelWidthCache.get(cacheKey);
  if (measured === undefined) {
    const { labelW, subW } = wrapNodeLabelMetrics(node);
    measured = Math.max(labelW + 8, subW > 0 ? subW + 8 : 0);
    if (nodeLabelWidthCache.size > 4096) nodeLabelWidthCache.clear();
    nodeLabelWidthCache.set(cacheKey, measured);
  }
  const text = Math.min(node.rect.width, Math.max(area.width, measured));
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

function zoneNameAreas(doc: DavDocument, layout: Layout): Rect[] {
  return doc.groups.flatMap((g) => {
    const rect = layout.groups[g.id];
    return rect ? [zoneNameArea(g.label, rect, Boolean(g.icon))] : [];
  });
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
  return [
    {
      x: station.x + station.width / 2 - width / 2,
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
function badgeRoom(node: ResolvedNode, area: Rect): Rect {
  const station = stationRect(node.rect, node.icon);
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
/** Shares of a stretch at which its label is tried, the middle first. */
const LABEL_SHARES = [0.5, 0.35, 0.65, 0.2, 0.8, 0.27, 0.73, 0.12, 0.88, 0.42, 0.58];

/** Evenly spaced shares of a rail's length, around its middle. */
function stopShares(path: Rail, count: number): number[] {
  const step = count > 1 ? Math.min(STOP_SPACING / railLength(path), 0.8 / (count - 1)) : 0;
  return Array.from({ length: count }, (_, i) => 0.5 + (i - (count - 1) / 2) * step);
}

/**
 * Computes the rendered centers of numbered phase stops for a multi-phase step.
 * Shared by scene rendering (`build.ts`) and edge-label placement (`resolve.ts`).
 */
export function stopPlacements<T extends { path: Rail }>(
  phases: ReadonlyArray<readonly T[]>,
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
  return places.flatMap(({ stops }) => {
    const [first] = stops;
    if (!first) return [];
    const lead = railEnds(first.packet.path).start;
    const shares = stopShares(first.packet.path, stops.length);
    return stops.flatMap(({ packet, phase }, i) => {
      const share = shares[i];
      if (share === undefined) return [];
      // Each number on its own rail, counted from the end where the first rail starts.
      const { start, end } = railEnds(packet.path);
      const sameWay =
        Math.hypot(start.x - lead.x, start.y - lead.y) <=
        Math.hypot(end.x - lead.x, end.y - lead.y);
      return [{ packet, phase, at: pointAt(packet.path, sameWay ? share : 1 - share) }];
    });
  });
}

/**
 * Finds each label a place beside its own rail: on the longest stretch that no other rail runs
 * beside and that is long enough for it, clear of every node, zone name, other label and rail.
 * Most-constrained (shortest) rails are placed first. A label with no free place takes the one
 * that covers the least.
 */
function placeLabels(
  edges: ReadonlyArray<{ label: string; rail: Route; shared: readonly boolean[] } | undefined>,
  solid: readonly Rect[],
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
    const consider = (
      spot: EdgeLabelSpot,
      left: number,
      fitCost: number,
      span: { p: Point; q: Point },
      isHorizontal: boolean,
      isVertical: boolean,
    ) => {
      const box = {
        x: left - 2,
        y: spot.y - EDGE_LABEL_FONT_SIZE,
        width: width + 4,
        height: EDGE_LABEL_FONT_SIZE * 1.3,
      };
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

      let cost = fitCost;
      for (const o of solid) if (rectOverlaps(box, o)) cost += 300;
      for (const o of taken) if (rectOverlaps(box, o)) cost += 200;
      for (const st of stopRects) if (rectOverlaps(box, st)) cost += 60;
      const checkParallelForeign = (
        coord: number,
        cLo: number,
        cHi: number,
        beforeSide: boolean,
        boxLo: number,
        boxHi: number,
      ): void => {
        if (coord > cLo + 0.5 && coord < cHi - 0.5) cost += INTERVENING_RAIL_PENALTY;
        else if (beforeSide ? coord <= boxLo : coord >= boxHi) {
          const otherGap = beforeSide ? boxLo - coord : coord - boxHi;
          if (otherGap < ownGap) cost += CLOSER_FOREIGN_RAIL_PENALTY;
          else if (otherGap <= ownGap + AMBIGUOUS_RAIL_MARGIN)
            cost += AMBIGUOUS_FOREIGN_RAIL_PENALTY;
        }
      };
      for (const s of strokes) {
        if (s.rail === edge.rail) {
          if (segmentIntersectsRect(s.a, s.b, box)) cost += 15;
          continue;
        }
        if (segmentIntersectsRect(s.a, s.b, box)) cost += 120;
        else if (segmentIntersectsRect(s.a, s.b, foreignBox)) cost += 30;
        if (
          isHorizontal &&
          Math.abs(s.a.y - s.b.y) < 0.5 &&
          Math.max(s.a.x, s.b.x) > box.x &&
          Math.min(s.a.x, s.b.x) < boxRight
        ) {
          checkParallelForeign(s.a.y, yLo, yHi, above, box.y, boxBottom);
        } else if (
          isVertical &&
          Math.abs(s.a.x - s.b.x) < 0.5 &&
          Math.max(s.a.y, s.b.y) > box.y &&
          Math.min(s.a.y, s.b.y) < boxBottom
        ) {
          checkParallelForeign(s.a.x, xLo, xHi, leftSide, box.x, boxRight);
        }
      }
      for (const b of groupBorders) {
        if (segmentIntersectsRect(b.a, b.b, box)) cost += 65;
        else if (segmentIntersectsRect(b.a, b.b, foreignBox)) cost += 15;
      }
      if (!best || cost < best.cost) best = { spot, box, cost };
    };
    for (const span of spans) {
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
    result[edgeIdx] = best.spot;
  }
  return result;
}

/**
 * Routing takes a while on a large diagram, and a diagram is laid out afresh after every edit.
 * The last result is kept for as long as nothing a route depends on has changed.
 */
let lastFound: { key: string; found: Map<string, RoutedRail> } | undefined;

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
  const [nodes, groups, walls, edges] = args;
  const key = buildRoutesKey(nodes, groups, walls, edges);
  if (lastFound?.key !== key) lastFound = { key, found: routeEdges(...args) };
  return lastFound.found;
}

function routeDiagram(
  doc: DavDocument,
  layout: Layout,
  nodes: readonly ResolvedNode[],
  connections: ReturnType<typeof synthesizedConnections>,
): Routed {
  const endpointIndex = new Map(nodes.map((n, i) => [n.id, i]));
  const groups = doc.groups.flatMap((g) => {
    const rect = layout.groups[g.id];
    return rect ? [{ id: g.id, rect }] : [];
  });
  const groupIndex = new Map(groups.map((g, i) => [g.id, i]));
  const groupRectById = new Map(groups.map((g) => [g.id, g.rect]));
  const groupParent = parentMap(doc.groups);
  const nodeParent = parentMap(doc.nodes);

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

  const zonesAround = (id: string): number[] => {
    if (groupRectById.has(id)) {
      // A group endpoint stays outside its own interior, inheriting only strict ancestors.
      return ancestorIds(groupParent, groupParent.get(id)).flatMap((g) => groupIndex.get(g) ?? []);
    }
    return ancestorIds(groupParent, nodeParent.get(id)).flatMap((g) => groupIndex.get(g) ?? []);
  };

  // Track per-endpoint arrowhead consistency across all steps: if an overview-promoted edge
  // places an arrowhead on endpoint H in one step and leaves H without an arrowhead in another,
  // suppress hub bundling at H so step views never inherit a sibling's arrowhead onto an exit stem.
  const epArrowMask = new Map<string, Map<string, number>>();
  const markEpArrow = (pk: string, ep: string, hasArrow: boolean) => {
    let byEp = epArrowMask.get(pk);
    if (!byEp) {
      byEp = new Map();
      epArrowMask.set(pk, byEp);
    }
    byEp.set(ep, (byEp.get(ep) ?? 0) | (hasArrow ? 2 : 1));
  };
  for (const conn of connections) {
    const pk = unorderedPairKey(conn.from, conn.to);
    markEpArrow(pk, conn.from, conn.direction === 'bidirectional');
    markEpArrow(pk, conn.to, true);
  }
  const emptyCanon = new Map<string, string>();
  for (const step of doc.steps) {
    for (const sc of stepConnections(step, emptyCanon)) {
      const pk = unorderedPairKey(sc.from, sc.to);
      markEpArrow(pk, sc.from, sc.direction === 'bidirectional');
      markEpArrow(pk, sc.to, true);
    }
  }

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
  const areas = nodes.map(stationArea);
  const loopNodes = selfLoopNodeIds(doc);
  const loopRoom = loopAreas(loopNodes, nodes, endpointIndex, groupRectById);
  // Reserve space above self-loops when any step attaches a static label to that loop.
  const loopLabels: Rect[] = [];
  for (const id of loopNodes) {
    const node = nodes[endpointIndex.get(id) ?? -1];
    const station = node ? stationRect(node.rect, node.icon) : groupRectById.get(id);
    if (!station) continue;
    let longest: string | undefined;
    for (const step of doc.steps) {
      for (const s of step.statics) {
        if (s.from === id && s.to === id && s.label) {
          if (!longest || s.label.length > longest.length) longest = s.label;
        }
      }
    }
    if (longest) {
      loopLabels.push(edgeLabelArea(longest, loopLabelSpot(station)));
    }
  }

  const docNodeById = new Map(doc.nodes.map((n) => [n.id, n]));
  const routeNodes = [
    ...nodes.map((n, i) => {
      const area = areas[i] as Rect;
      const station = stationRect(n.rect, n.icon);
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
        labelArea: nodeLabelRect(n, area),
        hasLoop: loopNodes.has(n.id),
        badge: badgeRoom(n, area),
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
    depth: ancestorIds(groupParent, groupParent.get(g.id)).length,
  }));
  // Other rails go round a loop as round a zone's name, instead of through it.
  const routeWalls = [...names, ...loopRoom, ...loopLabels];
  let found: Map<string, RoutedRail>;
  if (quickMoved) {
    // only the links at the nodes that moved are routed again; the rest keep the last full routing
    const moved = new Set<number>();
    for (const id of quickMoved) {
      const i = endpointIndex.get(id);
      if (i !== undefined) moved.add(i);
    }
    const redo = new Set(
      wanted.filter((e) => moved.has(e.from) || moved.has(e.to)).map((e) => e.id),
    );
    const keep = lastFound ? routesOnGrid(lastFound.found) : undefined;
    found = routeEdgesKeeping(routeNodes, routeGroups, routeWalls, wanted, keep ?? new Map(), redo);
  } else {
    found = routesFor(routeNodes, routeGroups, routeWalls, wanted);
  }

  const endpointById = new Map<string, RailEndpoint>([
    ...nodes.map((n): [string, RailEndpoint] => [n.id, n]),
    ...endpointGroups.map((g): [string, RailEndpoint] => [g.id, { id: g.id, rect: g.rect }]),
  ]);

  const rails = new Map<string, StoredRail>();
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
      const a = endpointById.get(conn.from);
      const b = endpointById.get(conn.to);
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
  const groupBorders = groups.flatMap(({ rect: { x, y, width, height } }) => {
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
  return {
    rails,
    solidWalls: [...nodes.flatMap(nodeBody), ...names, ...loopLabels, ...loopRoom],
    groupBorders,
    groupRects: groupRectById,
    loopNodes,
  };
}

let lastRouted: { key: string; routed: Routed } | undefined;

/** While set, the rails are drawn quickly: see `withQuickRouting`. */
let quickMoved: ReadonlySet<string> | undefined;

/**
 * Runs `run` with the rails drawn quickly: only the links at the `moved` nodes are routed again,
 * and every other link keeps the route of the last layout routed in full. The caches are neither
 * read nor written.
 */
export function withQuickRouting<T>(moved: Iterable<string>, run: () => T): T {
  const was = quickMoved;
  quickMoved = new Set(moved);
  try {
    return run();
  } finally {
    quickMoved = was;
  }
}

/** Snapshot of the 1-slot route caches so a selected winner can be pinned back in O(1). */
export interface RouteCacheSnapshot {
  routed: { key: string; routed: Routed } | undefined;
  found: { key: string; found: Map<string, RoutedRail> } | undefined;
}

/** Captures the current 1-slot route cache references. */
export function snapshotRouteCaches(): RouteCacheSnapshot {
  return { routed: lastRouted, found: lastFound };
}

/** Restores the 1-slot route caches to a previously captured snapshot. */
export function restoreRouteCaches(snapshot: RouteCacheSnapshot): void {
  lastRouted = snapshot.routed;
  lastFound = snapshot.found;
}

function routedFor(
  doc: DavDocument,
  layout: Layout,
  nodes: readonly ResolvedNode[],
  conns?: ReturnType<typeof synthesizedConnections>,
): Routed {
  const connections = conns ?? synthesizedConnections(doc);
  if (quickMoved) return routeDiagram(doc, layout, nodes, connections);
  const parts: string[] = [];
  parts.push(`N${nodes.length}`);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i] as ResolvedNode;
    parts.push(
      `${n.id}\x1f${n.icon}\x1f${n.label}\x1f${n.sub ?? ''}\x1f${n.rect.x},${n.rect.y},${n.rect.width},${n.rect.height}`,
    );
  }
  parts.push(`D${doc.nodes.length}`);
  for (let i = 0; i < doc.nodes.length; i++) {
    const dn = doc.nodes[i] as DavDocument['nodes'][number];
    parts.push(`${dn.parentId ?? ''}\x1f${dn.mount ?? ''}`);
  }
  parts.push(`G${doc.groups.length}`);
  for (let i = 0; i < doc.groups.length; i++) {
    const g = doc.groups[i] as DavDocument['groups'][number];
    parts.push(`${g.id}\x1f${g.parentId ?? ''}\x1f${g.label}\x1f${rectStr(layout.groups[g.id])}`);
  }
  parts.push(`C${connections.length}`);
  for (let i = 0; i < connections.length; i++) {
    const c = connections[i] as (typeof connections)[number];
    parts.push(`${c.from}\x1f${c.to}\x1f${c.direction}\x1f${c.style}`);
  }
  parts.push(`S${doc.steps.length}`);
  for (let i = 0; i < doc.steps.length; i++) {
    const stList = (doc.steps[i] as DavDocument['steps'][number]).statics;
    for (let j = 0; j < stList.length; j++) {
      const st = stList[j] as (typeof stList)[number];
      parts.push(`${i}:${st.from}\x1f${st.to}\x1f${st.label ?? ''}`);
    }
  }
  const key = parts.join('\x1e');
  if (lastRouted?.key !== key) {
    lastRouted = { key, routed: routeDiagram(doc, layout, nodes, connections) };
  }
  return lastRouted.routed;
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
    this.#routed = routedFor(doc, layout, nodes, connections);
  }

  /** The routed rail from `from` to `to`, oriented in the caller's direction. */
  railOf(from: RailEndpoint, to: RailEndpoint): Rail {
    if (from.id === to.id) {
      return selfLoop(from.icon ? stationRect(from.rect, from.icon) : from.rect, 0);
    }
    const stored = this.#routed.rails.get(unorderedPairKey(from.id, to.id));
    if (!stored) return direct(from, to);
    return stored.canonFrom === from.id ? stored.route : reverse(stored.route);
  }

  /** Places labels for any labeled edges in the given view, avoiding rendered stop markers. */
  attachLabels(
    edges: ResolvedEdge[],
    nodes: readonly ResolvedNode[],
    stopPoints: readonly Point[] = [],
  ): void {
    if (!edges.some((e) => e.label)) return;
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const stepRails: Route[] = [];
    const labelInputs: Array<
      { label: string; rail: Route; shared: readonly boolean[] } | undefined
    > = edges.map((e) => {
      if (e.from === e.to) {
        if (e.label) {
          const node = nodeById.get(e.from);
          const station = node
            ? stationRect(node.rect, node.icon)
            : this.#routed.groupRects.get(e.from);
          if (station) e.labelAt = loopLabelSpot(station);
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

    const spots = placeLabels(
      labelInputs,
      this.#routed.solidWalls,
      stepRails,
      this.#routed.groupBorders,
      stopPoints,
    );
    edges.forEach((e, i) => {
      const spot = spots[i];
      if (spot) e.labelAt = spot;
    });
  }
}
