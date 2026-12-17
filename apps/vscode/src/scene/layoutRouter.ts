import type { Layout, Rect } from '../layout/metrics';
import type { RailMeasure } from '../layout/routerHook';
import type { DavDocument } from '../model/types';
import { measureRailsFromEdges, type RoutedEdgeLike } from './crossings';
import type { Point } from './geometry';
import { docConnections, RailRouter, seedRoutedAhead } from './rails';
import { type DrawnRail, unwrittenReadings } from './readings';
import type { ResolvedNode } from './resolve';

const flowAskedCache = new WeakMap<ReadonlyArray<readonly [string, string]>, Set<string>>();

/** The way a straight piece of a rail leads, as one bit: right, left, down or up; 0 for none. */
function headingBit(a: Point | undefined, b: Point | undefined): number {
  if (!a || !b) return 0;
  if (a.y === b.y) return a.x === b.x ? 0 : a.x < b.x ? 1 : 2;
  return a.y < b.y ? 4 : 8;
}

/** Whether a rail of level and upright pieces has one inside `r`. */
function runsThrough(points: readonly Point[], r: Rect): boolean {
  return points.some((a, i) => {
    const b = points[i + 1];
    return (
      b !== undefined &&
      Math.max(a.x, b.x) > r.x &&
      Math.min(a.x, b.x) < r.x + r.width &&
      Math.max(a.y, b.y) > r.y &&
      Math.min(a.y, b.y) < r.y + r.height
    );
  });
}

/**
 * Evaluates a candidate whole-diagram layout using the real overview `RailRouter` directly
 * (avoiding `resolve.ts` / `calloutPlace.ts` overhead and side effects).
 */
export function measureRoutedRails(
  doc: DavDocument,
  layout: Layout,
  flow?: ReadonlyArray<readonly [string, string]>,
): RailMeasure {
  const nodes: ResolvedNode[] = [];
  const nodeById = new Map<string, ResolvedNode>();
  for (const n of doc.nodes) {
    const rect = layout.nodes[n.id];
    if (!rect) continue;
    const node: ResolvedNode = {
      id: n.id,
      label: n.label,
      icon: n.icon,
      rect,
      visible: n.visible,
      focused: false,
      dimmed: false,
      ...(n.color ? { accent: n.color } : {}),
      ...(n.mount === 'border' ? { mounted: true } : {}),
      ...(n.sub ? { sub: n.sub } : {}),
      ...(n.badge ? { badge: n.badge } : {}),
    };
    nodes.push(node);
    nodeById.set(n.id, node);
  }

  const groupById = new Map<string, { id: string; rect: Rect }>();
  const parentOf = new Map(doc.nodes.map((n) => [n.id, n.parentId]));
  for (const g of doc.groups) {
    const rect = layout.groups[g.id];
    if (rect) groupById.set(g.id, { id: g.id, rect });
    parentOf.set(g.id, g.parentId);
  }

  // Rails a worker routed ahead are those of the picture to be shown, not of one to be compared.
  seedRoutedAhead(undefined);
  const connections = docConnections(doc);
  const rails = new RailRouter(doc, layout, nodes, connections);

  const endpointOf = (id: string) => {
    const n = nodeById.get(id);
    if (n) return { endpoint: n, visible: n.visible };
    const g = groupById.get(id);
    if (g) return { endpoint: g, visible: true };
    return undefined;
  };

  const edges: RoutedEdgeLike[] = [];
  const drawn: DrawnRail[] = [];
  for (const conn of connections) {
    const from = endpointOf(conn.from);
    const to = endpointOf(conn.to);
    if (!from || !to || !from.visible || !to.visible) continue;
    const path = rails.railOf(from.endpoint, to.endpoint);
    edges.push({ from: conn.from, to: conn.to, path });
    if ('points' in path) {
      const bothWays = conn.direction === 'bidirectional';
      drawn.push({ ...conn, bothWays, points: path.points });
    }
  }

  // How far the given lines of the flow lead to the left or upwards along their drawn rails, and at
  // how many nodes they turn.
  let flowAgainst = 0;
  let flowTurns = 0;
  if (flow) {
    let asked = flowAskedCache.get(flow);
    if (!asked) {
      asked = new Set(flow.map(([from, to]) => `${from} > ${to}`));
      flowAskedCache.set(flow, asked);
    }
    const comesIn = new Map<string, number>();
    const leadsOn = new Map<string, number>();
    for (const edge of edges) {
      if (!('points' in edge.path)) continue;
      const along = asked.has(`${edge.from} > ${edge.to}`);
      if (!along && !asked.has(`${edge.to} > ${edge.from}`)) continue;
      const pts = along ? edge.path.points : [...edge.path.points].reverse();
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        if (a && b) flowAgainst += Math.max(0, a.x - b.x) + Math.max(0, a.y - b.y);
      }
      const [from, to] = along ? [edge.from, edge.to] : [edge.to, edge.from];
      const last = pts.length - 1;
      leadsOn.set(from, (leadsOn.get(from) ?? 0) | headingBit(pts[0], pts[1]));
      comesIn.set(to, (comesIn.get(to) ?? 0) | headingBit(pts[last - 1], pts[last]));
    }
    for (const [id, inward] of comesIn) {
      const onward = leadsOn.get(id);
      if (onward && nodeById.has(id) && (inward & onward) === 0) flowTurns++;
    }
  }

  let zonesPassed = 0;
  for (const { from, to, path } of edges) {
    if (!('points' in path)) continue;
    const own = new Set<string>();
    for (const end of [from, to])
      for (let id: string | undefined = end; id; id = parentOf.get(id)) own.add(id);
    for (const { id, rect } of groupById.values())
      if (!own.has(id) && runsThrough(path.points, rect)) zonesPassed++;
  }

  return {
    ...measureRailsFromEdges(edges),
    zonesPassed,
    misread: unwrittenReadings(drawn).length,
    ...(flow ? { flowAgainst, flowTurns } : {}),
  };
}
