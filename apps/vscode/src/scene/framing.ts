import { type Layout, type Rect, rectContains } from '../layout';
import { boundsOf } from './bounds';
import { calloutRect, computePacketCalloutBox } from './callout';
import { clamp, railBox } from './geometry';
import { badgeArea, edgeLabelArea } from './rails';
import type { Packet, ResolvedView } from './resolve';

/**
 * Where the camera looks, as pure functions of the canvas size: the preview's camera and the
 * animated SVG export frame the diagram the same way.
 */

export interface Size {
  width: number;
  height: number;
}

/** Diagram coordinates map to the canvas as `canvas = world * zoom + pan`. */
export interface Pose {
  zoom: number;
  panX: number;
  panY: number;
}

/** A rectangle to show, and how far the camera may zoom in on it. */
export interface Frame {
  rect: Rect;
  maxZoom: number;
}

const MIN_ZOOM = 0.15;
const MAX_ZOOM = 4;
export const MAX_FIT_ZOOM = 1.4;
/** Room kept around what the camera shows while it follows packets from zone to zone. */
const CALM_FRAME_PAD = 120;
/** Below this zoom, text stops being comfortable to read. */
const MIN_ZONE_FRAME_ZOOM = 0.6;
/**
 * How much larger a phase must be shown for the calm camera to close in on it while it is on
 * screen. A move that enlarges it less, such as from 53% to 61%, is a move whose reason the
 * reader cannot see.
 */
const MIN_CLOSE_IN_GAIN = 1.2;
const MAX_CALM_ZOOM = 1.25;
/** How close to the screen's edge a moving packet may get before the camera follows. */
const CALM_EDGE_MARGIN = 40;
/** Margin kept around packet callouts when checking visibility or framing. */
const CALLOUT_EDGE_MARGIN = 20;
const CALLOUT_FRAME_PAD = 30;
/** Room kept around what the camera shows while it follows every phase. */
const FOLLOW_PAD = 56;
const FOLLOW_MIN_SIZE = { width: 200, height: 160 };
const MAX_FOLLOW_ZOOM = 1.65;

export const clampZoom = (zoom: number): number => clamp(zoom, MIN_ZOOM, MAX_ZOOM);

/** The zoom at which a rectangle exactly fits the canvas; unbounded while it has no size. */
export function fitZoom(canvas: Size, b: Rect): number {
  if (canvas.width === 0 || canvas.height === 0) return Number.POSITIVE_INFINITY;
  return Math.min(canvas.width / b.width, canvas.height / b.height);
}

/** The pose that centers a frame, zoomed in no further than its `maxZoom`. */
export function framePose(
  canvas: Size,
  { rect, maxZoom }: Frame,
  options: { clamp?: boolean } = {},
): Pose {
  const raw = Math.min(fitZoom(canvas, rect), maxZoom);
  const zoom = options.clamp === false ? raw : clampZoom(raw);
  return {
    zoom,
    panX: (canvas.width - rect.width * zoom) / 2 - rect.x * zoom,
    panY: (canvas.height - rect.height * zoom) / 2 - rect.y * zoom,
  };
}

/** The part of the diagram a pose shows, in diagram coordinates. */
export function visibleWorld(canvas: Size, pose: Pose): Rect {
  return {
    x: -pose.panX / pose.zoom,
    y: -pose.panY / pose.zoom,
    width: canvas.width / pose.zoom,
    height: canvas.height / pose.zoom,
  };
}

/** The rectangles of the callouts attached to some packets. */
function calloutsOf(packets: readonly Packet[]): Rect[] {
  return packets.flatMap((packet) => computePacketCalloutBox(packet) ?? []).map(calloutRect);
}

/** Expands `base` to also include any packet callouts (padded by `calloutPad`). */
function withCalloutBounds(base: Rect, packets: readonly Packet[], calloutPad: number): Rect {
  const callouts = calloutsOf(packets);
  return callouts.length > 0 ? boundsOf([base, boundsOf(callouts, calloutPad, 0)], 0, 0) : base;
}

/** Everything a still picture draws: nodes, groups, badges, rails, and edge labels. */
function drawnRects(layout: Layout, view: ResolvedView): Rect[] {
  return [
    ...Object.values(layout.nodes),
    ...Object.values(layout.groups),
    ...view.nodes.flatMap(badgeArea),
    ...view.edges.map((e) => railBox(e.path)),
    ...view.edges.flatMap((e) => (e.label && e.labelAt ? [edgeLabelArea(e.label, e.labelAt)] : [])),
  ];
}

/** Everything a still picture draws, with no callout headroom. */
export function stillDiagramFrame(layout: Layout, view: ResolvedView): Frame {
  return { rect: boundsOf(drawnRects(layout, view), undefined, 0), maxZoom: MAX_FIT_ZOOM };
}

/** Some rectangles with room above them for speech bubbles, and the callouts of a view's packets. */
function withPacketRoom(rects: readonly Rect[], view: ResolvedView): Frame {
  return {
    rect: withCalloutBounds(boundsOf(rects), view.phases.flat(), CALLOUT_FRAME_PAD),
    maxZoom: MAX_FIT_ZOOM,
  };
}

/** Everything the diagram draws, including packet callouts that reach past its edge. */
export function wholeDiagramFrame(layout: Layout, view: ResolvedView): Frame {
  if (view.phases.length === 0) return stillDiagramFrame(layout, view);
  return withPacketRoom(drawnRects(layout, view), view);
}

/**
 * The places a reader finds their way by, the nodes, zones and packet callouts, with the room the
 * whole frame keeps around them; a view without packets counts whole. An exported SVG draws a
 * minimap when its camera ever shows less than this: a badge, a rail or a label at the rim is
 * not a place to get lost in.
 */
export function placesFrame(layout: Layout, view: ResolvedView): Frame {
  if (view.phases.length === 0) return stillDiagramFrame(layout, view);
  return withPacketRoom([...Object.values(layout.nodes), ...Object.values(layout.groups)], view);
}

/**
 * The rectangles of the nodes or groups some packets move between, and of the rails they move
 * along, which can run round other boxes; none where no end is in the layout.
 */
function spotsOf(layout: Layout, packets: readonly Packet[]): Rect[] {
  const ends = packets
    .flatMap((p) => [p.from, p.to])
    // An end is a node or a group. Only an ID the record holds itself counts: on a layout that
    // has been through a structured clone or JSON, `nodes[id]` finds what every object has for
    // a group named `constructor`. Written out here, as `placeOf` of the layout does it, since
    // the call costs the player more bytes than its budget has left.
    .map((id) => [layout.nodes, layout.groups].find((rects) => Object.hasOwn(rects, id))?.[id])
    .filter((r) => r !== undefined);
  return ends.length === 0 ? ends : [...ends, ...packets.map((p) => railBox(p.path))];
}

/** Whether a part of the diagram already shows the nodes and callouts some packets move between. */
export function packetsOnScreen(layout: Layout, packets: readonly Packet[], world: Rect): boolean {
  const spots = spotsOf(layout, packets);
  if (spots.length === 0) return true;
  const needed = withCalloutBounds(
    boundsOf(spots, CALM_EDGE_MARGIN, 0),
    packets,
    CALLOUT_EDGE_MARGIN,
  );
  return rectContains(world, needed);
}

/**
 * Frames the whole zones some packets move between, so that the reader keeps their bearings,
 * with every end outside a zone; just the nodes when those zones would be too small to read.
 * `null` without packets.
 */
export function calmFrame(canvas: Size, layout: Layout, packets: readonly Packet[]): Frame | null {
  const spots = spotsOf(layout, packets);
  if (spots.length === 0) return null;
  const zoneRects = packets
    .flatMap((p) => [p.fromZone, p.toZone])
    .flatMap((id) => (id !== undefined && layout.groups[id] ? [layout.groups[id]] : []));
  const zones = boundsOf([...zoneRects, ...spots], CALM_FRAME_PAD, 0);
  const baseRect =
    fitZoom(canvas, zones) >= MIN_ZONE_FRAME_ZOOM ? zones : boundsOf(spots, CALM_FRAME_PAD, 0);
  return {
    rect: withCalloutBounds(baseRect, packets, CALLOUT_FRAME_PAD),
    maxZoom: MAX_CALM_ZOOM,
  };
}

/**
 * The one rule of the calm camera, for the preview and the exported SVG alike: the frame it
 * moves to for the packets of a phase from the pose it holds, or `null` while it stays. It stays
 * while the packets are on screen, unless it holds them smaller than text reads comfortably and
 * their own frame shows them readable and `MIN_CLOSE_IN_GAIN` times larger.
 */
export function calmMove(
  canvas: Size,
  layout: Layout,
  packets: readonly Packet[],
  held: Pose,
): Frame | null {
  if (canvas.width === 0 || canvas.height === 0) return null;
  const frame = calmFrame(canvas, layout, packets);
  if (!frame) return null;
  if (!packetsOnScreen(layout, packets, visibleWorld(canvas, held))) return frame;
  const own = framePose(canvas, frame).zoom;
  const closesIn =
    held.zoom < MIN_ZONE_FRAME_ZOOM &&
    own >= MIN_ZONE_FRAME_ZOOM &&
    own >= held.zoom * MIN_CLOSE_IN_GAIN;
  return closesIn ? frame : null;
}

/**
 * Frames what a step is about, so text stays legible on wide diagrams. Steps without a focus
 * (and the overview) show the whole diagram. A step too spread out to read at once is followed
 * zone by zone instead, from the `follow` packets, when there are some.
 */
export function stepFrame(
  canvas: Size,
  layout: Layout,
  view: ResolvedView,
  options: { fixed?: boolean; follow?: readonly Packet[] } = {},
): Frame {
  const rects = [
    ...view.nodes.filter((n) => n.focused).map((n) => n.rect),
    ...view.groups.filter((g) => g.focused).map((g) => g.rect),
  ];
  if (rects.length === 0 || options.fixed) return wholeDiagramFrame(layout, view);
  rects.push(...calloutsOf(view.phases.flat()));
  // The badges of the nodes it is about: one moved aside stands beside the node.
  for (const n of view.nodes) if (n.focused && n.visible) rects.push(...badgeArea(n));
  // The rails the step draws, which can run round other boxes, and the labels beside them.
  for (const e of view.edges) {
    rects.push(railBox(e.path));
    if (e.label && e.labelAt) rects.push(edgeLabelArea(e.label, e.labelAt));
  }
  const bounds = boundsOf(rects);
  if (options.follow && fitZoom(canvas, bounds) < MIN_ZONE_FRAME_ZOOM) {
    const calm = calmFrame(canvas, layout, options.follow);
    if (calm) return calm;
  }
  return { rect: bounds, maxZoom: MAX_FIT_ZOOM };
}

/**
 * The pose the camera holds through each phase of a step when nothing else moves it: `first`
 * for the first phase, then wherever `calmMove` takes it from the pose before.
 */
function phasePoses(
  canvas: Size,
  layout: Layout,
  phases: readonly (readonly Packet[])[],
  first: Pose,
): Pose[] {
  let pose = first;
  return phases.map((packets, i) => {
    if (i > 0) {
      const frame = calmMove(canvas, layout, packets, pose);
      if (frame) pose = framePose(canvas, frame);
    }
    return pose;
  });
}

export interface AutomaticCamera {
  /** The camera frames every phase closely (`followFrame`). */
  follow?: boolean;
  /** The camera keeps the whole diagram (`stepFrame` with `fixed`). */
  fixed?: boolean;
  /** The first phase to return the pose of. */
  from?: number;
  /** Where the camera is heading now, at phase `from`; without it, the step starts framed. */
  resume?: Pose;
}

/**
 * The pose the automatic camera holds through each phase of a step from `from` on, as the
 * preview's camera and the exported SVG's frame it. Packets are timed by these zooms.
 */
export function automaticPoses(
  canvas: Size,
  layout: Layout,
  view: ResolvedView,
  { follow = false, fixed = false, from = 0, resume }: AutomaticCamera = {},
): Pose[] {
  const { phases } = view;
  const rest = phases.slice(from);
  if (follow) return rest.map((packets) => framePose(canvas, followFrame(layout, packets)));
  if (resume) {
    if (fixed) return rest.map(() => resume);
    // The camera shows the phase before `from`, or nothing in particular at the start.
    return phasePoses(canvas, layout, [phases[from - 1] ?? [], ...rest], resume).slice(1);
  }
  const frame = stepFrame(canvas, layout, view, {
    fixed,
    ...(phases[0] ? { follow: phases[0] } : {}),
  });
  const first = framePose(canvas, frame);
  return (fixed ? phases.map(() => first) : phasePoses(canvas, layout, phases, first)).slice(from);
}

/** Frames the packets of one phase closely, with their callouts and rails. */
export function followFrame(layout: Layout, packets: readonly Packet[]): Frame {
  const { nodes, groups } = layout;
  if (packets.length === 0) {
    return {
      rect: boundsOf([...Object.values(nodes), ...Object.values(groups)]),
      maxZoom: MAX_CALM_ZOOM,
    };
  }
  const rects = [
    ...spotsOf(layout, packets),
    ...calloutsOf(packets),
    ...packets.map((packet) => railBox(packet.path)),
  ];
  const b = boundsOf(rects, FOLLOW_PAD, 0);
  return {
    rect: {
      ...b,
      width: Math.max(FOLLOW_MIN_SIZE.width, b.width),
      height: Math.max(FOLLOW_MIN_SIZE.height, b.height),
    },
    maxZoom: MAX_FOLLOW_ZOOM,
  };
}
