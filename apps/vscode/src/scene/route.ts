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
import { type DrawnRail, readingsOf } from './readings';
import { buildGrid, type Grid, stationCenter } from './routeGrid';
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

/**
 * How a rail may share a trunk at one of its ends: with the rails that end there under one arrowhead
 * (`in`), with those that leave from there (`out`), or with none. A two-way rail joins none: it has
 * an arrowhead at its far end too, so two of them on one trunk, or one with a rail into the same end,
 * would read as joined from one far end to the other.
 */
export function edgeHubRole(
  edge: Pick<RouteEdge, 'bothWays' | 'bundleFrom' | 'bundleTo'>,
  isTo: boolean,
): HubRole {
  const set = isTo ? edge.bundleTo : edge.bundleFrom;
  if (edge.bothWays) return set ?? 'none';
  return set ?? (isTo ? 'in' : 'out');
}

export interface RoutedRail {
  /** Start, corners and end. */
  points: Point[];
  /** For each stretch between two points: another route runs beside it. */
  shared: boolean[];
}

/** How many times the links are led anew at most: hardly any gets another way after the second. */
const ROUNDS = 3;

/**
 * How many times at most a link is led anew off a line where the rails read as a connection that is
 * not written (`readingsOf`).
 */
const REREAD = 4;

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
 *
 * Each link is led well beside the others, but three can still lie on one line so that it reads as a
 * connection that is not written: two links of one node that come onto their trunk from both sides,
 * and on the line of one of them a third. So the drawing is read as it is drawn (`readingsOf`), and
 * where it says what is not written, one of the two links that make it is led anew, paying for that
 * line (`RouteSearch.avoid`); the new way is kept where the drawing then says less that is not.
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
  const spread = (): Map<string, RoutedRail> => {
    const paths = new Map([...ways].map(([i, way]) => [(edges[i] as RouteEdge).id, way]));
    return spreadPaths(paths, grid, edges, nodes, groups, walls);
  };
  let rails = spread();
  const index = new Map(edges.map((e, i) => [e.id, i]));
  for (let k = 0; k < REREAD; k++) {
    const readings = readingsOf(drawnOf(rails, edges));
    if (readings.length === 0) break;
    let fewer = false;
    for (const { first, later, line } of readings) {
      const level = line.axis === 'h';
      const at = gridLine(grid, level, line.at);
      for (const rail of at < 0 ? [] : [later, first]) {
        const i = index.get(rail.id) as number;
        const now = ways.get(i);
        if (!now) continue;
        search.take(i, now);
        search.avoid(i, level, at);
        const way = search.find(i);
        if (way) {
          ways.set(i, way);
          const next = spread();
          if (readingsOf(drawnOf(next, edges)).length < readings.length) {
            search.put(i, way);
            rails = next;
            fewer = true;
            break;
          }
        }
        ways.set(i, now);
        search.put(i, now);
      }
      if (fewer) break;
    }
    if (!fewer) break;
  }
  return rails;
}

/** The rails as they are drawn, each pair of ends known by its nodes. */
function drawnOf(rails: ReadonlyMap<string, RoutedRail>, edges: readonly RouteEdge[]): DrawnRail[] {
  return edges.flatMap((e) => {
    const rail = rails.get(e.id);
    if (!rail) return [];
    const { id, from, to, style = 'solid', bothWays = false } = e;
    return [{ id, from: `${from}`, to: `${to}`, style, bothWays, points: rail.points }];
  });
}

/** Rails are set apart from the line of the grid they run on by no more than this (`routeSpread.ts`). */
const SET_APART = 24;

/**
 * The row (`level`) or column of the grid that a rail drawn at `at` runs on: the nearest one, as rails
 * that share a line are set apart around it; -1 where none is near.
 */
function gridLine(grid: Grid, level: boolean, at: number): number {
  const lines = level ? grid.ys : grid.xs;
  let best = -1;
  for (let i = 0; i < lines.length; i++) {
    const off = Math.abs((lines[i] as number) - at);
    if (off <= SET_APART && (best < 0 || off < Math.abs((lines[best] as number) - at))) best = i;
  }
  return best;
}
