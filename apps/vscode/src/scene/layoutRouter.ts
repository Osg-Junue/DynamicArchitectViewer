import type { Layout, Rect } from '../layout/metrics';
import type { RailMeasure } from '../layout/routerHook';
import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import { measureRailsFromEdges, type RoutedEdgeLike } from './crossings';
import { RailRouter, restoreRouteCaches, snapshotRouteCaches, withQuickRouting } from './rails';
import type { ResolvedNode } from './resolve';

/**
 * Evaluates a candidate whole-diagram layout using the real overview `RailRouter` directly
 * (avoiding `resolve.ts` / `calloutPlace.ts` overhead and side effects) and captures a
 * route-cache snapshot so the winning layout can be pinned for zero double-routing.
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
  for (const g of doc.groups) {
    const rect = layout.groups[g.id];
    if (rect) groupById.set(g.id, { id: g.id, rect });
  }

  const connections = synthesizedConnections(doc);
  const rails = new RailRouter(doc, layout, nodes, connections);
  const snap = snapshotRouteCaches();

  const endpointOf = (id: string) => {
    const n = nodeById.get(id);
    if (n) return { endpoint: n, visible: n.visible };
    const g = groupById.get(id);
    if (g) return { endpoint: g, visible: true };
    return undefined;
  };

  const edges: RoutedEdgeLike[] = [];
  for (const conn of connections) {
    const from = endpointOf(conn.from);
    const to = endpointOf(conn.to);
    if (!from || !to || !from.visible || !to.visible) continue;
    edges.push({
      from: conn.from,
      to: conn.to,
      path: rails.railOf(from.endpoint, to.endpoint),
    });
  }

  // How far the given lines of the flow lead to the left or upwards along their drawn rails.
  let flowAgainst: number | undefined;
  if (flow) {
    const asked = new Set(flow.map(([from, to]) => `${from} > ${to}`));
    flowAgainst = 0;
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
    }
  }

  return {
    ...measureRailsFromEdges(edges),
    ...(flowAgainst !== undefined ? { flowAgainst } : {}),
    pin: () => restoreRouteCaches(snap),
  };
}

/**
 * Measures a layout quickly, against the last layout measured in full: only the links at the
 * `moved` nodes are routed again (see `withQuickRouting`). For choosing what to measure in full.
 */
export function measureRoutedRailsQuickly(
  doc: DavDocument,
  layout: Layout,
  moved: readonly string[],
  flow?: ReadonlyArray<readonly [string, string]>,
): RailMeasure {
  const { pin: _pin, ...measured } = withQuickRouting(moved, () =>
    measureRoutedRails(doc, layout, flow),
  );
  return measured;
}
