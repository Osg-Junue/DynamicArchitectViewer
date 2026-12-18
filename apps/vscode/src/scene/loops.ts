/**
 * The loops drawn from a node or a zone back to itself, and the room kept for them and for their
 * labels.
 */
import { type Rect, rectOverlaps, stationRect } from '../layout';
import { EDGE_LABEL_FONT_SIZE } from '../model/text';
import { ancestorIds } from '../model/zones';
import { type EdgeLabelSpot, edgeLabelArea, stationArea } from './areas';
import { type Bezier, groupLoop, type Point, pointAt, selfLoop } from './geometry';
import type { ResolvedNode } from './resolve';

/** How far above the middle of its curve a loop's label is written, clear of a numbered stop. */
const LOOP_LABEL_LIFT = 20;

/** A loop's label is written above the middle of its curve, or below a loop that goes down. */
export function loopLabelSpot(curve: Bezier): EdgeLabelSpot {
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
export function groupLoops(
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
export function loopAreas(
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
