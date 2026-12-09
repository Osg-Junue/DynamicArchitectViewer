import { type Layout, type Rect, rectOverlaps } from '../layout';
import {
  connectionIdMap,
  connectionLabels,
  stepConnections,
  unorderedPairKey,
} from '../model/connections';
import { isBlank } from '../model/text';
import {
  COLOR_RESET,
  type CodeBlock,
  type ColorName,
  type DavDocument,
  type DavStep,
  type Direction,
  type IconName,
  type LineStyle,
  packetNumber,
} from '../model/types';
import { ancestorIds, parentMap, zoneOfGroups, zoneOfNodes } from '../model/zones';
import { placePhaseCallouts } from './calloutPlace';
import {
  clamp,
  expandRect,
  type Point,
  pointAt,
  type Rail,
  type Route,
  segmentIntersectsRect,
} from './geometry';
import { THEME_COLOR } from './paint';
import {
  badgeArea,
  docConnections,
  type EdgeLabelSpot,
  edgeLabelArea,
  nodeBody,
  type RailEndpoint,
  RailRouter,
  stopPlacements,
  stopSurroundings,
  zoneNameArea,
} from './rails';
import { PHASE_MS, pacePhases } from './timing';

export const DEFAULT_FLOW_COLOR = THEME_COLOR.accent;
const DEFAULT_EDGE_COLOR = THEME_COLOR.edge;

export interface ResolvedNode {
  id: string;
  label: string;
  sub?: string;
  icon: IconName;
  badge?: string;
  /**
   * For a badge moved aside, clear of the arrowheads under it, where it stands. The same in every
   * view (`planBadges`).
   */
  badgeBeside?: BadgeAside;
  /** Author-specified color; absent when the station follows the theme. */
  accent?: ColorName;
  rect: Rect;
  /** True when the node straddles its parent group's boundary (`mount: border`). */
  mounted?: boolean;
  visible: boolean;
  focused: boolean;
  dimmed: boolean;
}

export interface ResolvedGroup {
  id: string;
  label: string;
  icon?: IconName;
  color?: ColorName;
  border?: LineStyle;
  rect: Rect;
  depth: number;
  /** True when the step explicitly focuses or targets this group as an endpoint. */
  focused?: boolean;
  dimmed: boolean;
}

export interface ResolvedEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  style: LineStyle;
  direction: Direction;
  color: string;
  /** Color of the flow overlay; present when `active`. */
  flowColor?: string;
  path: Rail;
  /** Where the label is written; present for `static` links with labels in a step. */
  labelAt?: EdgeLabelSpot;
  /** Packets flow along this edge in the current step. */
  active: boolean;
}

export interface Packet {
  from: string;
  to: string;
  /** The synthesized connection ID this packet rides. */
  edgeId?: string;
  fromLabel: string;
  toLabel: string;
  label?: string;
  description?: string;
  code?: CodeBlock;
  color: string;
  /** What the packet carries; a plain dot when absent. */
  icon?: IconName;
  /** Top-left corner of the callout, where `placePhaseCallouts` found it a place. */
  calloutAt?: Point;
  /**
   * The number on this packet's stop and callout: its phase, with a letter when the phase runs
   * several packets (`5a`, `5b`). Absent in a step with a single phase, which draws no stops.
   */
  stopLabel?: string;
  path: Rail;
  /** Written as `<->` or `<.>` in the `animate`: the packet goes to the end and comes back. */
  roundTrip: boolean;
  /** How long this packet travels at 1x. */
  durationMs: number;
  /** The top-level group each endpoint belongs to, if any. */
  fromZone?: string;
  toZone?: string;
}

export interface ResolvedView {
  title: string;
  /** `null` = overview (base state, no focus). */
  stepIndex: number | null;
  stepTitle?: string;
  description?: string;
  groups: ResolvedGroup[];
  nodes: ResolvedNode[];
  edges: ResolvedEdge[];
  /** Sequential phases; packets within a phase play in parallel. */
  phases: Packet[][];
  /** Duration of each phase at 1x. */
  phaseDurations: number[];
  /** The numbered stops of a step of several phases, in the order they are drawn. */
  stops?: Stop[];
}

/** A numbered stop: the packet it numbers, the packet's phase, and where it is drawn. */
export interface Stop {
  packet: Packet;
  phase: number;
  at: Point;
}

/** Kept around what is drawn of a node: its station, its badge and its labels. */
const CALLOUT_NODE_CLEARANCE = 4;
/** Kept around a zone's name. */
const CALLOUT_ZONE_NAME_CLEARANCE = 8;
/** Kept around the cell of a node a step is about. */
const CALLOUT_NODE_CELL_CLEARANCE = 6;

/** The flow color of each edge the packets ride; the first packet on an edge decides. */
export function flowColors(packets: readonly Packet[]): Map<string, string> {
  const colors = new Map<string, string>();
  for (const { edgeId, color } of packets) {
    if (edgeId !== undefined && !colors.has(edgeId)) colors.set(edgeId, color);
  }
  return colors;
}

type Override = Partial<{
  badge: string;
  visible: boolean;
  color: ColorName | typeof COLOR_RESET;
}>;

/** What every stage of resolving a step needs to know. */
interface StepContext {
  doc: DavDocument;
  layout: Layout;
  step: DavStep | undefined;
  overrides: ReadonlyMap<string, Override>;
  focus: ReadonlySet<string>;
  /** Something is focused, so everything else is dimmed. */
  filtering: boolean;
  groupParent: ReadonlyMap<string, string | undefined>;
  nodeParent: ReadonlyMap<string, string | undefined>;
}

/** In v2, `state` applies to its own step only (never accumulates from earlier steps). */
function stepOverrides(step: DavStep | undefined): Map<string, Override> {
  const overrides = new Map<string, Override>();
  if (!step) return overrides;
  for (const st of step.states) {
    overrides.set(st.target, { ...overrides.get(st.target), ...st });
  }
  return overrides;
}

function focusOf(step: DavStep | undefined): Set<string> {
  const focus = new Set<string>();
  if (!step) return focus;
  for (const id of step.focus) focus.add(id);
  for (const st of step.states) {
    // Hiding something leaves nothing to look at, so it does not draw attention.
    if (st.visible === false) continue;
    focus.add(st.target);
  }
  for (const a of step.animations) {
    focus.add(a.from);
    focus.add(a.to);
  }
  for (const s of step.statics) {
    focus.add(s.from);
    focus.add(s.to);
  }
  return focus;
}

/** What the view of `step` (the overview where undefined) is resolved by. */
function stepContext(
  base: Pick<StepContext, 'doc' | 'layout' | 'groupParent' | 'nodeParent'>,
  step: DavStep | undefined,
): StepContext {
  const focus = focusOf(step);
  return {
    doc: base.doc,
    layout: base.layout,
    step,
    overrides: stepOverrides(step),
    focus,
    filtering: step !== undefined && focus.size > 0,
    groupParent: base.groupParent,
    nodeParent: base.nodeParent,
  };
}

/** A focused group keeps its whole subtree undimmed. */
function inFocusedGroup(ctx: StepContext, parentId: string | undefined): boolean {
  return ancestorIds(ctx.groupParent, parentId).some((g) => ctx.focus.has(g));
}

function resolveNodes(ctx: StepContext): ResolvedNode[] {
  const { doc, layout, step, overrides, focus, filtering } = ctx;
  const stepEndpoints = new Set([
    ...(step?.animations.flatMap((a) => [a.from, a.to]) ?? []),
    ...(step?.statics.flatMap((s) => [s.from, s.to]) ?? []),
  ]);
  return doc.nodes.flatMap((n) => {
    const rect = layout.nodes[n.id];
    if (!rect) return [];
    const ov = overrides.get(n.id) ?? {};
    const focused = focus.has(n.id) || inFocusedGroup(ctx, n.parentId);
    const node: ResolvedNode = {
      id: n.id,
      label: n.label,
      icon: n.icon,
      rect,
      visible: stepEndpoints.has(n.id) || (ov.visible ?? n.visible),
      focused: step !== undefined && focused,
      dimmed: filtering && !focused,
    };
    const accent = ov.color === COLOR_RESET ? undefined : (ov.color ?? n.color);
    if (accent) node.accent = accent;
    if (n.mount === 'border') node.mounted = true;
    if (n.sub) node.sub = n.sub;
    const badge = ov.badge !== undefined ? ov.badge : n.badge;
    if (badge) node.badge = badge;
    return [node];
  });
}

/** Groups are dimmed when nothing inside them is focused. */
function resolveGroups(ctx: StepContext, nodes: readonly ResolvedNode[]): ResolvedGroup[] {
  const { doc, layout, overrides, focus, filtering, groupParent, nodeParent } = ctx;
  const focusedGroups = new Set<string>();
  for (const n of nodes) {
    if (!n.focused) continue;
    for (const g of ancestorIds(groupParent, nodeParent.get(n.id))) focusedGroups.add(g);
  }
  for (const id of focus) {
    if (!groupParent.has(id)) continue;
    for (const g of ancestorIds(groupParent, id)) focusedGroups.add(g);
  }
  return doc.groups.flatMap((g) => {
    const rect = layout.groups[g.id];
    if (!rect) return [];
    const ov = overrides.get(g.id) ?? {};
    const group: ResolvedGroup = {
      id: g.id,
      label: g.label,
      rect,
      depth: ancestorIds(groupParent, g.parentId).length,
      ...(ctx.step !== undefined && focus.has(g.id) ? { focused: true } : {}),
      dimmed: filtering && !focusedGroups.has(g.id) && !inFocusedGroup(ctx, g.parentId),
    };
    if (g.icon) group.icon = g.icon;
    const color = ov.color === COLOR_RESET ? undefined : (ov.color ?? g.color);
    if (color) group.color = color;
    if (g.border) group.border = g.border;
    return [group];
  });
}

function createPhasePackets(
  ctx: StepContext,
  nodeById: ReadonlyMap<string, ResolvedNode>,
  groupById: ReadonlyMap<string, ResolvedGroup>,
  rails: RailRouter,
  canonicalIds: ReadonlyMap<string, string>,
): Packet[][] {
  const zoneOfNode = zoneOfNodes(ctx.doc);
  const zoneOfGroup = zoneOfGroups(ctx.doc.groups);
  const endpointOf = (
    id: string,
  ): { endpoint: RailEndpoint; label: string; zone: string | undefined } | undefined => {
    const n = nodeById.get(id);
    if (n) return { endpoint: n, label: n.label, zone: zoneOfNode.get(id) };
    const g = groupById.get(id);
    if (g) {
      return {
        endpoint: { id: g.id, rect: g.rect },
        label: g.label,
        zone: zoneOfGroup.get(id) ?? g.id,
      };
    }
    return undefined;
  };
  const phases: Packet[][] = [];
  for (const a of ctx.step?.animations ?? []) {
    const fromEnd = endpointOf(a.from);
    const toEnd = endpointOf(a.to);
    if (!fromEnd || !toEnd) continue;

    const edgeId = canonicalIds.get(unorderedPairKey(a.from, a.to));
    const packet: Packet = {
      from: a.from,
      to: a.to,
      fromLabel: fromEnd.label,
      toLabel: toEnd.label,
      color: a.color ?? DEFAULT_FLOW_COLOR,
      path: rails.railOf(fromEnd.endpoint, toEnd.endpoint),
      roundTrip: a.direction === 'bidirectional',
      durationMs: PHASE_MS,
    };
    if (fromEnd.zone !== undefined) packet.fromZone = fromEnd.zone;
    if (toEnd.zone !== undefined) packet.toZone = toEnd.zone;
    if (edgeId !== undefined) packet.edgeId = edgeId;
    if (a.label !== undefined) packet.label = a.label;
    if (a.description !== undefined) packet.description = a.description;
    if (a.code !== undefined && !isBlank(a.code.body)) packet.code = a.code;
    if (a.icon !== undefined) packet.icon = a.icon;

    const current = phases[phases.length - 1];
    if (a.parallel && current) current.push(packet);
    else phases.push([packet]);
  }
  return phases;
}

interface ResolvedPhases {
  phases: Packet[][];
  phaseDurations: number[];
  /** The flow color of each edge some packet rides in this step. */
  activeEdges: Map<string, string>;
}

function resolvePhases(
  ctx: StepContext,
  nodeById: ReadonlyMap<string, ResolvedNode>,
  groupById: ReadonlyMap<string, ResolvedGroup>,
  rails: RailRouter,
  canonicalIds: ReadonlyMap<string, string>,
): ResolvedPhases {
  const phases = createPhasePackets(ctx, nodeById, groupById, rails, canonicalIds);
  if (phases.length > 1) {
    phases.forEach((phase, index) => {
      phase.forEach((packet, i) => {
        packet.stopLabel = packetNumber(index, i, phase.length);
      });
    });
  }
  return {
    phases,
    // At zoom 1 until a camera says how large the diagram is drawn (see `paceView`).
    phaseDurations: pacePhases(phases),
    activeEdges: flowColors(phases.flat()),
  };
}

function resolveEdges(
  ctx: StepContext,
  nodeById: ReadonlyMap<string, ResolvedNode>,
  groupById: ReadonlyMap<string, ResolvedGroup>,
  rails: RailRouter,
  activeEdges: ReadonlyMap<string, string>,
  overview: ReturnType<typeof docConnections>,
  canonicalIds: ReadonlyMap<string, string>,
  showLabels: boolean,
): ResolvedEdge[] {
  const edges: ResolvedEdge[] = [];
  const stepPairs = new Set<string>();
  const endpointOf = (id: string) => {
    const n = nodeById.get(id);
    if (n) return { endpoint: n, visible: n.visible, focused: n.focused };
    const g = groupById.get(id);
    if (g) return { endpoint: { id: g.id, rect: g.rect }, visible: true, focused: !g.dimmed };
    return undefined;
  };
  const overviewLabels = showLabels && !ctx.step ? connectionLabels(ctx.doc) : undefined;

  const pushEdge = (
    spec: Pick<ResolvedEdge, 'id' | 'from' | 'to' | 'style' | 'direction'>,
    color: string,
    activeColor: string | undefined,
    label: string | undefined,
    checkFocus: boolean,
  ): boolean => {
    const from = endpointOf(spec.from);
    const to = endpointOf(spec.to);
    if (!from?.visible || !to?.visible) return false;
    if (checkFocus && ctx.filtering && !(from.focused && to.focused)) return false;
    edges.push({
      ...spec,
      color,
      path: rails.railOf(from.endpoint, to.endpoint),
      active: activeColor !== undefined,
      ...(activeColor !== undefined ? { flowColor: activeColor } : {}),
      ...(label !== undefined ? { label } : {}),
    });
    return true;
  };
  for (const sc of ctx.step ? stepConnections(ctx.step, canonicalIds) : []) {
    const label = sc.staticLabel ?? (showLabels ? sc.animateLabel : undefined);
    if (pushEdge(sc, sc.staticColor ?? DEFAULT_EDGE_COLOR, activeEdges.get(sc.id), label, false)) {
      stepPairs.add(unorderedPairKey(sc.from, sc.to));
    }
  }
  for (const conn of overview) {
    const pk = unorderedPairKey(conn.from, conn.to);
    if (!stepPairs.has(pk)) {
      pushEdge(conn, DEFAULT_EDGE_COLOR, undefined, overviewLabels?.get(pk), true);
    }
  }
  return edges;
}

/** The straight run a rail needs above a badge for its arrowhead (14) and a rounded corner (9). */
const HEAD_ABOVE_BADGE = 22;
/** What an arrowhead and a numbered stop take of a rail that ends above a badge. */
const HEAD_ROOM = 14;
const STOP_ROOM = 24;
/** Kept between a badge moved aside and the rails it would cover: half a head's width and a little. */
const BADGE_ASIDE_GAP = 10;
/** An arrowhead (`buildDefs`): its tip 2.8 past the rail's end, its base 11.2 before it, 14 wide. */
const HEAD_TIP = 2.8;
const HEAD_BASE = 11.2;
const HEAD_HALF_WIDTH = 7;
/** Half the width of a rail (`RAIL_WIDTH`). */
const RAIL_HALF_WIDTH = 1.5;
/** Kept between an edge label and an arrowhead, as from a rail (`placeLabels`). */
const LABEL_HEAD_CLEARANCE = 2;

/**
 * Where a badge moved aside stands: on the right of its station or on the left, with its inner edge
 * `offset` right of the station's middle (left where less than 0). The side is kept apart from the
 * offset: the rails that push a badge right can all come in left of the middle.
 */
export interface BadgeAside {
  right: boolean;
  offset: number;
}

/** The badges moved aside, decided once for each diagram and the router of its layout. */
const badgePlans = new WeakMap<RailRouter, Map<string, BadgeAside>>();

/** A rail's end that comes straight down into the top of a station under `badge`, and the point before it. */
function headUnder(pts: readonly Point[], atEnd: boolean, badge: Rect) {
  const end = atEnd ? pts[pts.length - 1] : pts[0];
  const prev = atEnd ? pts[pts.length - 2] : pts[1];
  if (!end || !prev || Math.abs(end.x - prev.x) > 0.05 || prev.y >= end.y) return undefined;
  if (end.y < badge.y || Math.abs(end.x - (badge.x + badge.width / 2)) >= badge.width / 2 + 7) {
    return undefined;
  }
  return { end, prev };
}

/**
 * Whether a rail whose head comes down under a badge can end above the badge instead: it comes
 * straight down far enough for its head, and is still long enough for its heads and stops.
 */
function fitsAbove(
  pts: readonly Point[],
  { end, prev }: { end: Point; prev: Point },
  badge: Rect,
  heads: number,
  stops: number,
): boolean {
  const top = badge.y - 2;
  if (top - prev.y < (pts.length > 2 ? HEAD_ABOVE_BADGE : HEAD_ROOM + 2)) return false;
  if (stops === 0) return true;
  let length = top - end.y;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i] as Point;
    const b = pts[i + 1] as Point;
    length += Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }
  return length >= HEAD_ROOM * heads + STOP_ROOM * stops + 6;
}

/** The straight stretches of some rails, the curves of loops as a few chords. */
function stretchesOf(paths: readonly Rail[]): Array<readonly [Point, Point]> {
  return paths.flatMap((path) => {
    const pts =
      'points' in path ? path.points : Array.from({ length: 13 }, (_, i) => pointAt(path, i / 12));
    return pts.slice(1).map((b, i) => [pts[i] as Point, b] as const);
  });
}

/** Where a rail that comes straight down ends above `badge` at `x`. */
const endAbove = (x: number, badge: Rect): Point => ({ x, y: badge.y - 2 });

/** The corners of the arrowhead drawn where a rail comes from `prev` to its `end`: tip and base. */
function headCorners(prev: Point, end: Point): [Point, Point, Point] {
  const d = Math.hypot(end.x - prev.x, end.y - prev.y) || 1;
  const ux = (end.x - prev.x) / d;
  const uy = (end.y - prev.y) / d;
  const x = end.x - ux * HEAD_BASE;
  const y = end.y - uy * HEAD_BASE;
  return [
    { x: end.x + ux * HEAD_TIP, y: end.y + uy * HEAD_TIP },
    { x: x - uy * HEAD_HALF_WIDTH, y: y + ux * HEAD_HALF_WIDTH },
    { x: x + uy * HEAD_HALF_WIDTH, y: y - ux * HEAD_HALF_WIDTH },
  ];
}

/** The box round `corners`, with `clear` round it. */
function boxAround(corners: readonly Point[], clear: number): Rect {
  const xs = corners.map((c) => c.x);
  const ys = corners.map((c) => c.y);
  const x = Math.min(...xs) - clear;
  const y = Math.min(...ys) - clear;
  return { x, y, width: Math.max(...xs) + clear - x, height: Math.max(...ys) + clear - y };
}

/** The room of each arrowhead of some rails as drawn, with `LABEL_HEAD_CLEARANCE` round it. */
function headRooms(edges: readonly ResolvedEdge[]): Rect[] {
  return edges.flatMap(({ path, direction }) => {
    if (!('points' in path)) return [];
    const p = path.points;
    const ends = [[p[p.length - 2], p[p.length - 1]]];
    if (direction === 'bidirectional') ends.push([p[1], p[0]]);
    return ends.flatMap(([prev, end]) =>
      prev && end ? [boxAround(headCorners(prev, end), LABEL_HEAD_CLEARANCE)] : [],
    );
  });
}

/** How far `p` is from the segment `a`-`b`. */
function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / length, 0, 1);
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}

/** Which side of the line through `p` and `q` the point `r` is on: the sign of the result. */
const sideOf = (p: Point, q: Point, r: Point): number =>
  (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

/** Whether the segment `a`-`b` comes nearer than `clear` to the triangle `corners`. */
function nearTriangle(
  a: Point,
  b: Point,
  corners: readonly [Point, Point, Point],
  clear: number,
): boolean {
  const sides = [0, 1, 2].map((i) => [corners[i] as Point, corners[(i + 1) % 3] as Point] as const);
  // Across a side, or wholly inside.
  if (
    sides.some(
      ([c, d]) => sideOf(a, b, c) * sideOf(a, b, d) <= 0 && sideOf(c, d, a) * sideOf(c, d, b) <= 0,
    ) ||
    sides.every(([c, d]) => sideOf(c, d, a) >= 0) ||
    sides.every(([c, d]) => sideOf(c, d, a) <= 0)
  ) {
    return true;
  }
  // Apart, the nearest two points are a corner of one and a point on a side of the other.
  return (
    corners.some((c) => distanceToSegment(c, a, b) < clear) ||
    sides.some(([c, d]) => distanceToSegment(a, c, d) < clear || distanceToSegment(b, c, d) < clear)
  );
}

/**
 * Whether a head ended above a badge at `x` is clear of the other rails: none touches it, as a
 * rail that runs level just above the badge, or one beside it into the same station, 7 away, does.
 * A rail on its own line, sharing its way into the station, is not in the way, nor one wholly
 * under the badge, which hides it.
 */
function headClear(
  x: number,
  badge: Rect,
  stretches: ReadonlyArray<readonly [Point, Point]>,
): boolean {
  const end = endAbove(x, badge);
  const head = headCorners({ x, y: end.y - 1 }, end);
  const clear = RAIL_HALF_WIDTH + 0.5;
  const room = boxAround(head, clear);
  return !stretches.some(
    ([a, b]) =>
      !(Math.abs(a.x - x) < 0.5 && Math.abs(b.x - x) < 0.5) &&
      Math.min(a.y, b.y) < badge.y &&
      segmentIntersectsRect(a, b, room) &&
      nearTriangle(a, b, head, clear),
  );
}

/** How many packets of a step of several phases ride each pair, each with a numbered stop. */
function stopsByPair(animations: ReadonlyArray<{ from: string; to: string; parallel?: boolean }>) {
  const count = new Map<string, number>();
  let phases = 0;
  for (const a of animations) {
    if (!a.parallel || phases === 0) phases++;
    const pk = unorderedPairKey(a.from, a.to);
    count.set(pk, (count.get(pk) ?? 0) + 1);
  }
  return phases > 1 ? count : new Map<string, number>();
}

/**
 * A badge is written above its station, where a rail from above ends, and would hide the rail's
 * arrowhead. Such a rail ends above the badge in a view where it comes straight down far enough
 * for its head and its stops, and no other rail touches the head there (`placeBadges`). Where
 * that does not hold in some view that shows the badge, judged with the rails and stops that view
 * draws (a rail of another view is not there), the badge moves aside, left or right of every rail
 * into the top of the station, the shorter way that covers no rail, node or zone name and does
 * not cross a zone's border. That is decided once for the whole diagram, so that a badge stands
 * at one place in every view: with the widest text any view gives it, clear of every rail of the
 * diagram. Where neither way is free, it stays. `current` is the view being resolved, with its
 * nodes and rails, which is not resolved again.
 * Returns, for each badge moved aside, where it stands.
 */
function planBadges(
  current: StepContext,
  rails: RailRouter,
  overview: ReturnType<typeof docConnections>,
  canonicalIds: ReadonlyMap<string, string>,
  nodes: readonly ResolvedNode[],
  edges: readonly ResolvedEdge[],
  groups: readonly ResolvedGroup[],
  zoneNames: readonly Rect[],
): Map<string, BadgeAside> {
  const { doc } = current;
  const beside = new Map<string, BadgeAside>();
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const widest = new Map<string, Rect>();
  const say = (id: string, badge: string | undefined) => {
    const node = nodeById.get(id);
    const [r] = node && badge ? badgeArea({ ...node, badge }) : [];
    if (r && r.width > (widest.get(id)?.width ?? 0)) widest.set(id, r);
  };
  for (const n of doc.nodes) say(n.id, n.badge);
  for (const step of doc.steps) for (const st of step.states) say(st.target, st.badge);
  if (widest.size === 0) return beside;
  // The badges a head under which cannot end above them in a view that shows them. A view shows
  // the badges declared, and a step those it gives as well.
  const blocked = new Set<string>();
  const declared = doc.nodes.some((n) => n.badge);
  for (const step of [undefined, ...doc.steps]) {
    if (!declared && !step?.states.some((st) => st.badge)) continue;
    let shown = nodes;
    let drawn = edges;
    if (step !== current.step) {
      const view = stepContext(current, step);
      shown = resolveNodes(view);
      const byId = new Map(shown.map((n) => [n.id, n]));
      const zones = new Map(resolveGroups(view, shown).map((g) => [g.id, g]));
      drawn = resolveEdges(view, byId, zones, rails, new Map(), overview, canonicalIds, false);
    }
    const byId = new Map(shown.map((n) => [n.id, n]));
    const stops = stopsByPair(step?.animations ?? []);
    let lines: Array<readonly [Point, Point]> | undefined;
    for (const e of drawn) {
      if (!('points' in e.path)) continue;
      const heads = e.direction === 'bidirectional' ? 2 : 1;
      for (const atEnd of [true, false]) {
        if (!atEnd && heads === 1) continue;
        const node = byId.get(atEnd ? e.to : e.from);
        const [badge] = node?.visible ? badgeArea(node) : [];
        const head = badge && headUnder(e.path.points, atEnd, badge);
        if (!node || !badge || !head || blocked.has(node.id)) continue;
        lines ??= stretchesOf(drawn.map((d) => d.path));
        const pk = unorderedPairKey(e.from, e.to);
        if (
          !fitsAbove(e.path.points, head, badge, heads, stops.get(pk) ?? 0) ||
          !headClear(head.end.x, badge, lines)
        ) {
          blocked.add(node.id);
        }
      }
    }
  }
  if (blocked.size === 0) return beside;
  const endpoint = (id: string): RailEndpoint | undefined => {
    const g = groups.find((group) => group.id === id);
    return nodeById.get(id) ?? (g && { id, rect: g.rect });
  };
  const all = overview.flatMap((conn) => {
    const a = endpoint(conn.from);
    const b = endpoint(conn.to);
    return a && b ? [{ conn, path: rails.railOf(a, b) }] : [];
  });
  const stretches = stretchesOf(all.map(({ path }) => path));
  for (const [id, badge] of widest) {
    if (!blocked.has(id)) continue;
    // Where each rail of the diagram, with a head or none, comes into the top of the station.
    const tops: number[] = [];
    for (const { conn, path } of all) {
      if (!('points' in path)) continue;
      for (const atEnd of [true, false]) {
        const head = (atEnd ? conn.to : conn.from) === id && headUnder(path.points, atEnd, badge);
        if (head) tops.push(head.end.x);
      }
    }
    if (tops.length === 0) continue;
    const others = [
      ...nodes.flatMap((n) => (n.id === id ? [] : nodeBody(n))),
      ...[...widest].flatMap(([other, r]) => {
        const at = beside.get(other);
        const m = r.x + r.width / 2;
        if (other === id) return [];
        return [at === undefined ? r : { ...r, x: m + at.offset - (at.right ? 0 : r.width) }];
      }),
      ...zoneNames,
    ];
    const free = (x: number): boolean => {
      const moved = { ...badge, x };
      const room = expandRect(moved, 3);
      return (
        !stretches.some(([a, b]) => segmentIntersectsRect(a, b, room)) &&
        !others.some((o) => rectOverlaps(o, room)) &&
        // Wholly inside or wholly outside each zone.
        !groups.some(
          ({ rect: g }) =>
            rectOverlaps(g, moved) &&
            (moved.x < g.x ||
              moved.y < g.y ||
              moved.x + moved.width > g.x + g.width ||
              moved.y + moved.height > g.y + g.height),
        )
      );
    };
    const middle = badge.x + badge.width / 2;
    // Past every rail into the top, those without a head too: a badge set just past the heads
    // would cover a rail that runs beside them.
    // Each side is tested where the badge would stand, even where every rail into the top comes in
    // on the other side of the middle.
    const right = Math.max(...tops) + BADGE_ASIDE_GAP;
    const left = Math.min(...tops) - BADGE_ASIDE_GAP;
    const sides = middle - left < right - middle ? [false, true] : [true, false];
    const side = sides.find((r) => free(r ? right : left - badge.width));
    if (side !== undefined) beside.set(id, { right: side, offset: (side ? right : left) - middle });
  }
  return beside;
}

/**
 * The badges of a view where the diagram's plan puts them (`planBadges`), and each rail with its
 * head under a badge that stays above the station ended above the badge, where it fits in this
 * view and no other rail of the view touches the head. Returns the rails so drawn; the routes are
 * not changed.
 */
function placeBadges(
  beside: ReadonlyMap<string, BadgeAside>,
  edges: readonly ResolvedEdge[],
  nodeById: ReadonlyMap<string, ResolvedNode>,
  step: DavStep | undefined,
): Map<ResolvedEdge, Route> {
  for (const [id, at] of beside) {
    const node = nodeById.get(id);
    if (node?.badge) node.badgeBeside = at;
  }
  const stops = stopsByPair(step?.animations ?? []);
  const drawn = new Map<ResolvedEdge, Route>();
  const stretches = stretchesOf(edges.map((e) => e.path));
  for (const e of edges) {
    const heads = e.direction === 'bidirectional' ? 2 : 1;
    for (const atEnd of [true, false]) {
      const node = nodeById.get(atEnd ? e.to : e.from);
      const [badge] = node?.visible && node.badgeBeside === undefined ? badgeArea(node) : [];
      const path = drawn.get(e) ?? e.path;
      if (!badge || !('points' in path) || (!atEnd && heads === 1)) continue;
      const pts = path.points;
      const head = headUnder(pts, atEnd, badge);
      const pk = unorderedPairKey(e.from, e.to);
      if (
        !head ||
        !fitsAbove(pts, head, badge, heads, stops.get(pk) ?? 0) ||
        !headClear(head.end.x, badge, stretches)
      ) {
        continue;
      }
      const moved = endAbove(head.end.x, badge);
      drawn.set(e, { points: atEnd ? [...pts.slice(0, -1), moved] : [moved, ...pts.slice(1)] });
    }
  }
  return drawn;
}

/**
 * The rails of a diagram depend on where its nodes are, not on the step, so one router serves
 * every step of a layout. That also keeps each rail on the same course from step to step.
 */
const routers = new WeakMap<Layout, { doc: DavDocument; rails: RailRouter }>();

function railsOf(
  doc: DavDocument,
  layout: Layout,
  nodes: readonly ResolvedNode[],
  overview: ReturnType<typeof docConnections>,
): RailRouter {
  const cached = routers.get(layout);
  if (cached?.doc === doc) return cached.rails;
  const rails = new RailRouter(doc, layout, nodes, overview);
  routers.set(layout, { doc, rails });
  return rails;
}

export interface ResolveViewOptions {
  /** Draws representative edge labels on the overview or active `animate` labels on a still step. */
  showLabels?: boolean;
}

/**
 * Resolves what the diagram looks like at a step (`dav 2`).
 * Every step is self-contained: `state`, `static`, `focus`, and `animate` apply to step k only.
 * Pure and deterministic: jumping to any step gives the same result.
 */
export function resolveView(
  doc: DavDocument,
  layout: Layout,
  stepIndex: number | null,
  options?: ResolveViewOptions,
): ResolvedView {
  const step =
    stepIndex !== null && stepIndex >= 0 && stepIndex < doc.steps.length
      ? doc.steps[stepIndex]
      : undefined;
  const index = step !== undefined && stepIndex !== null ? stepIndex : null;
  const ctx = stepContext(
    { doc, layout, groupParent: parentMap(doc.groups), nodeParent: parentMap(doc.nodes) },
    step,
  );

  const nodes = resolveNodes(ctx);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const groups = resolveGroups(ctx, nodes);
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const overview = docConnections(doc);
  const rails = railsOf(doc, layout, nodes, overview);
  const canonicalIds = connectionIdMap(overview);
  const { phases, phaseDurations, activeEdges } = resolvePhases(
    ctx,
    nodeById,
    groupById,
    rails,
    canonicalIds,
  );

  const visibleNodes = nodes.filter((n) => n.visible);
  const showLabels = options?.showLabels ?? false;
  const edges = resolveEdges(
    ctx,
    nodeById,
    groupById,
    rails,
    activeEdges,
    overview,
    canonicalIds,
    showLabels,
  );
  const zoneNames = groups.map((g) => zoneNameArea(g.label, g.rect, Boolean(g.icon)));
  // The stops see the rails as drawn; the labels are placed along the whole rails, clear of the
  // heads as drawn: a head moved above a badge has left the rail it is placed along.
  let beside = badgePlans.get(rails);
  if (!beside) {
    beside = planBadges(ctx, rails, overview, canonicalIds, nodes, edges, groups, zoneNames);
    badgePlans.set(rails, beside);
  }
  const drawn = placeBadges(beside, edges, nodeById, step);
  const seen = edges.map((e) => {
    const path = drawn.get(e);
    return path ? { ...e, path } : e;
  });
  const stops = stopPlacements(phases, stopSurroundings(seen, visibleNodes, zoneNames));
  if (ctx.step || showLabels) {
    rails.attachLabels(
      edges,
      nodes,
      stops.map((s) => s.at),
      headRooms(seen),
    );
  }
  for (const [e, path] of drawn) e.path = path;
  if (phases.length > 0) {
    const stepRails = edges.map((e) => e.path);
    const closed = [
      // A dimmed node may be covered, all but its badge: the step is not about it.
      ...visibleNodes
        .flatMap((n) => [...(n.dimmed ? [] : nodeBody(n)), ...badgeArea(n)])
        .map((part) => expandRect(part, CALLOUT_NODE_CLEARANCE)),
      // A zone's name; the rest of the strip across the top of the zone is free.
      ...zoneNames.map((name) => expandRect(name, CALLOUT_ZONE_NAME_CLEARANCE)),
      ...edges.flatMap((e) => (e.label && e.labelAt ? [edgeLabelArea(e.label, e.labelAt)] : [])),
    ];
    const cells = visibleNodes
      .filter((n) => !n.dimmed)
      .map((n) => expandRect(n.rect, CALLOUT_NODE_CELL_CLEARANCE));
    // A dimmed zone's border may be crossed freely.
    const zones = groups.filter((g) => !g.dimmed).map((g) => g.rect);
    const dimmedBodies = visibleNodes
      .filter((n) => n.dimmed)
      .flatMap((n) => nodeBody(n))
      .map((part) => expandRect(part, CALLOUT_NODE_CLEARANCE));
    for (const phase of phases) {
      placePhaseCallouts(phase, {
        closed,
        cells,
        zones,
        dimmedBodies,
        rails: [...stepRails, ...phase.map((p) => p.path)],
      });
    }
  }

  const view: ResolvedView = {
    title: doc.title,
    stepIndex: index,
    groups,
    nodes: visibleNodes,
    edges,
    phases,
    phaseDurations,
  };
  if (stops.length > 0) view.stops = stops;
  if (step) {
    view.stepTitle = step.title;
    view.description = step.description;
  }
  return view;
}
