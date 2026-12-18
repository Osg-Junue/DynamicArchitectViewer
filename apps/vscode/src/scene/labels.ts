/**
 * Where the labels of the edges are drawn: on their own rail, clear of stations, stops, other
 * rails and one another.
 */
import { type Rect, rectOverlaps } from '../layout';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH } from '../model/text';
import { type EdgeLabelSpot, edgeLabelArea, labelInk } from './areas';
import { expandRect, type Point, type Route, segmentIntersectsRect } from './geometry';
import { STOP_RADIUS } from './stops';
import { fitText, textWidth } from './text';

/**
 * The spot of a loop's label, moved to the right of a rail that runs straight up where the label
 * would stand over it or over a stop on it: the rail at the top of the loop's own node.
 */
export function besideRails(
  label: string,
  spot: EdgeLabelSpot,
  rails: Iterable<{ route: Route }>,
): EdgeLabelSpot {
  const area = edgeLabelArea(label, spot);
  const gap = STOP_RADIUS + 1;
  let left = area.x;
  for (const { route } of rails) {
    route.points.forEach((p, i) => {
      const q = route.points[i + 1];
      if (!q || p.x !== q.x || p.x <= area.x - gap || p.x >= spot.x) return;
      if (Math.max(p.y, q.y) <= area.y || Math.min(p.y, q.y) >= area.y + area.height) return;
      left = Math.max(left, p.x + gap);
    });
  }
  return left === area.x ? spot : { ...spot, x: spot.x + left - area.x };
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
/** Extra half-stroke clearance around a label box when checking intersections with foreign rails. */
const FOREIGN_RAIL_CLEARANCE = 2;
/** Clearance from a crossing rail or span end when sliding a label beside it. */
const CROSSING_SLIDE_GAP = 6;
/**
 * What a label costs over the border of a zone, and where it all but touches it. Its halo keeps it
 * readable there, so it costs less than to leave its line for the room above the station (8): from
 * there it is not seen which line it belongs to.
 */
const LABEL_OVER_BORDER = 5;
const LABEL_BY_BORDER = 2;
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
export const LABEL_HEAD_CLEARANCE = 2;
/** Shares of a stretch at which its label is tried, the middle first. */
const LABEL_SHARES = [0.5, 0.35, 0.65, 0.2, 0.8, 0.27, 0.73, 0.12, 0.88, 0.42, 0.58];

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
export function placeLabels(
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
          cost += segmentIntersectsRect(b.a, b.b, box) ? LABEL_OVER_BORDER : LABEL_BY_BORDER;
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
