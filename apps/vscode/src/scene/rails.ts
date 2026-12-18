/**
 * The rails of a diagram: routed once for the whole diagram (`routeDiagram`), kept for the next
 * view of the same diagram, carried in an exported file for a player without a router, and handed
 * to the scene with their labels, loops and stops (`RailRouter`).
 */
import { type Layout, type Rect, stationRect } from '../layout';
import { selfLoopNodeIds, synthesizedConnections, unorderedPairKey } from '../model/connections';
import type { DavDocument, IconName } from '../model/types';
import { ancestorIds, parentMap } from '../model/zones';
import {
  badgeArea,
  badgeRoom,
  edgeLabelArea,
  labelInk,
  nameInk,
  nodeBody,
  nodeInk,
  nodeLabelRect,
  stationArea,
  zoneNameAreas,
} from './areas';
import {
  type Bezier,
  expandRect,
  groupLoop,
  type Point,
  type Rail,
  type Route,
  reverse,
  selfLoop,
} from './geometry';
import { besideRails, LABEL_HEAD_CLEARANCE, placeLabels } from './labels';
import { groupLoops, loopAreas, loopLabelSpot } from './loops';
import type { ResolvedEdge, ResolvedNode } from './resolve';
import { type RoutedRail, type RouteEdge, routeEdges } from './route';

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

type CachedRoutes = { key: string; found: Map<string, RoutedRail> };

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
 * Passing `undefined` clears any pending seed.
 */
export function seedRoutedAhead(routed: RoutedAhead | undefined): void {
  seeded = routed;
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
  const ll = new Map<string, string>();
  const la = new Map<string, string>();
  const longest = (to: Map<string, string>, id: string, label: string | undefined) => {
    const prev = to.get(id);
    if (label && (!prev || label.length > prev.length)) to.set(id, label);
  };
  for (const step of doc.steps) {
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
  m = { c, gp, np, dn, lp, ll, la, gd };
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
        `${e.id}:${e.from}>${e.to}:${e.contained ? 1 : 0}:${e.bothWays ? 1 : 0}:${e.style ?? ''}${[...e.home].map((z) => `,${z}`).join('')}`,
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
  const { gp: groupParent, np: nodeParent, dn: docNodeById, lp: loopNodes } = meta;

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
  const found = routesFor(routeNodes, routeGroups, routeWalls, wanted);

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
            e.labelAt = besideRails(e.label, loopLabelSpot(curve), this.#routed.rails.values());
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
