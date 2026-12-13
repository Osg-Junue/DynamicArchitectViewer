import type { Layout, Rect } from '../layout/metrics';
import type { RailMeasure } from '../layout/routerHook';
import type { DavDocument } from '../model/types';
import { measureRailsFromEdges, type RoutedEdgeLike } from './crossings';
import {
  docConnections,
  RailRouter,
  restoreRouteCaches,
  seedRoutedAhead,
  snapshotRouteCaches,
  withQuickRouting,
} from './rails';
import type { ResolvedNode } from './resolve';

const flowAskedCache = new WeakMap<ReadonlyArray<readonly [string, string]>, Set<string>>();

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

  // Layout scoring relies on grid corners (`routesOnGrid`) for `polish` quick routing; never
  // consume a worker seed or reuse a seed-populated `lastFound` (which carries no grid corners).
  seedRoutedAhead(undefined);
  const connections = docConnections(doc);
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
  let bentFlow: Array<readonly [string, string, number, number]> | undefined;
  if (flow) {
    let asked = flowAskedCache.get(flow);
    if (!asked) {
      asked = new Set(flow.map(([from, to]) => `${from} > ${to}`));
      flowAskedCache.set(flow, asked);
    }
    flowAgainst = 0;
    for (const edge of edges) {
      if (!('points' in edge.path)) continue;
      const along = asked.has(`${edge.from} > ${edge.to}`);
      if (!along && !asked.has(`${edge.to} > ${edge.from}`)) continue;
      const pts = along ? edge.path.points : [...edge.path.points].reverse();
      let against = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        if (a && b) against += Math.max(0, a.x - b.x) + Math.max(0, a.y - b.y);
      }
      flowAgainst += against;
      const bends = Math.max(0, pts.length - 2);
      if (bends >= 2 || (bends >= 1 && against > 0)) {
        const from = along ? edge.from : edge.to;
        const to = along ? edge.to : edge.from;
        if (!bentFlow) bentFlow = [];
        bentFlow.push([from, to, bends, against]);
      }
    }
  }

  return {
    ...measureRailsFromEdges(edges),
    ...(flowAgainst !== undefined ? { flowAgainst } : {}),
    ...(bentFlow ? { bentFlow } : {}),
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
