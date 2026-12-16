/**
 * Right-angled routes for rails.
 *
 * Every route runs on a grid made of the lines that pass through each station and beside each
 * node and zone (`routeGrid.ts`). A route is the cheapest way over that grid, where turning,
 * crossing another route, passing through a zone it has nothing to do with, running level
 * through the room of a node's badge and turning right before the node it ends at all cost
 * extra (`routeSearch.ts`). Routes that end up on the same line are then moved apart, so each
 * rail stays a line of its own (`routeSpread.ts`).
 */
import type { Rect } from '../layout';
import type { Point } from './geometry';
import { buildGrid, stationCenter } from './routeGrid';
import { RouteSearch } from './routeSearch';
import { spreadPaths } from './routeSpread';

export interface RouteNode {
  /** The station symbol: a route starts and ends at its center. */
  station: Rect;
  /** The station with its labels: no other node's route may enter it. */
  area: Rect;
  /** The rendered label rectangle below the station (may be wider than `area`). */
  labelArea?: Rect;
  /** Whether the node carries a self-loop at its upper right. */
  hasLoop?: boolean;
  /** The room above the station that its badge is written in, whenever a step gives it one. */
  badge: Rect;
  /** When present, this endpoint is a group's outer boundary rather than a station node. */
  groupBorder?: Rect;
  /** Axis on which a border-mounted node's centerline coincides with its parent group border. */
  mountedAxis?: 'x' | 'y';
}
export interface RouteGroup {
  rect: Rect;
  depth: number;
}
export type HubRole = 'in' | 'out' | 'none';

export interface RouteEdge {
  id: string;
  from: number;
  to: number;
  /** The zones around either end: passing through any other zone costs extra. */
  home: ReadonlySet<number>;
  /** Both ends share an enclosing zone (the LCA in `home`): leaving it for open canvas also costs extra. */
  contained?: boolean;
  /** The rail has an arrowhead at its start too. */
  bothWays?: boolean;
  /** Visual rail style used for same-style trunk bundling; omit to keep all rails separate. */
  style?: 'solid' | 'dashed';
  /**
   * Optional per-endpoint hub-bundling role override (`'none'` suppresses bundling at an endpoint
   * whose arrowhead presence varies across individual steps, preventing step-view misreads).
   */
  bundleFrom?: HubRole;
  bundleTo?: HubRole;
}

export function edgeHubRole(
  edge: Pick<RouteEdge, 'bothWays' | 'bundleFrom' | 'bundleTo'>,
  isTo: boolean,
): HubRole {
  return isTo ? (edge.bundleTo ?? 'in') : (edge.bundleFrom ?? (edge.bothWays ? 'in' : 'out'));
}

export interface RoutedRail {
  /** Start, corners and end. */
  points: Point[];
  /** For each stretch between two points: another route runs beside it. */
  shared: boolean[];
}

/** How many times the links are led anew at most: hardly any gets another way after the second. */
const ROUNDS = 3;

/** How far the two ends of a link lie apart. */
function spanOf(nodes: readonly RouteNode[], e: RouteEdge): number {
  const a = stationCenter(nodes[e.from] as RouteNode);
  const b = stationCenter(nodes[e.to] as RouteNode);
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

/**
 * Leads every link along the cheapest way there is for it among the others: first one after another,
 * short ones first, as they have the least room to give way; then each is taken out again and led
 * anew, now that all the others are there. A link with no way at all gets no route, and is drawn
 * straight.
 */
export function routeEdges(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
): Map<string, RoutedRail> {
  const grid = buildGrid(nodes, groups, walls, edges, true);
  const search = new RouteSearch(grid, nodes, groups.length, edges);
  const spans = edges.map((e) => spanOf(nodes, e));
  const order = [...edges.keys()].sort((a, b) => (spans[a] as number) - (spans[b] as number));
  const ways = new Map<number, number[]>();
  for (const i of order) {
    const way = search.find(i);
    if (!way) continue;
    search.put(i, way);
    ways.set(i, way);
  }
  let better = true;
  for (let round = 0; better && round < ROUNDS; round++) {
    better = false;
    for (const [i, now] of ways) {
      search.take(i, now);
      const way = search.find(i, now);
      search.put(i, way ?? now);
      if (!way) continue;
      ways.set(i, way);
      better = true;
    }
  }
  const paths = new Map([...ways].map(([i, way]) => [(edges[i] as RouteEdge).id, way]));
  return spreadPaths(paths, grid, edges, nodes, groups, walls);
}
