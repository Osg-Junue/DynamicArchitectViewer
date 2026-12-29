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
import { type GridLine, RouteSearch } from './routeSearch';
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
}

/**
 * How a rail may share a trunk at one of its ends: with the rails that end there under one arrowhead
 * (`in`), with those that leave from there (`out`), or with none. A two-way rail joins none: it has
 * an arrowhead at its far end too, so two of them on one trunk, or one with a rail into the same end,
 * would read as joined from one far end to the other. So does an end whose arrowhead comes and goes
 * from step to step: that end's rail is drawn two-way.
 */
export function edgeHubRole(edge: Pick<RouteEdge, 'bothWays'>, isTo: boolean): HubRole {
  if (edge.bothWays) return 'none';
  return isTo ? 'in' : 'out';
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
 *
 * Each link is led well beside the others, but three can still lie on one line so that it reads as a
 * connection that is not written: two links of one node that come onto their trunk from both sides,
 * and on the line of one of them a third; and two drawn alike can cross where no gap can be cut in
 * either, in their corners or by an arrowhead, and read as joined. So the drawing is read as it is
 * drawn (`readingsOf`), and where it says what is not written, one of the two links that make it is led
 * anew with its line there closed to it (`RouteSearch.close`): of all that make such a reading, the one
 * after which the fewest are left, and so on until there are none or no other way makes them fewer.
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
  for (let readings = readingsOf(drawnOf(rails, edges)); readings.length > 0; ) {
    const tried = new Set<string>();
    let best: { i: number; way: number[]; close: GridLine; rails: typeof rails } | undefined;
    let fewest = readings;
    for (const { first, later, line, firstLine } of readings) {
      for (const rail of [later, first]) {
        const own = rail === first && firstLine ? firstLine : line;
        const level = own.axis === 'h';
        const i = index.get(rail.id) as number;
        const now = ways.get(i);
        if (!now) continue;
        const close = { level, line: lineOfWay(grid, now, level, own.at) };
        const key = `${i} ${level} ${close.line}`;
        if (close.line < 0 || tried.has(key)) continue;
        tried.add(key);
        search.take(i, now);
        search.close(i, close);
        const way = search.find(i);
        search.open(i, close);
        search.put(i, now);
        if (!way) continue;
        ways.set(i, way);
        const next = spread();
        ways.set(i, now);
        const left = readingsOf(drawnOf(next, edges));
        if (left.length >= fewest.length) continue;
        best = { i, way, close, rails: next };
        fewest = left;
        if (fewest.length === 0) break;
      }
      if (fewest.length === 0) break;
    }
    if (!best) break;
    search.take(best.i, ways.get(best.i) as number[]);
    search.close(best.i, best.close);
    search.put(best.i, best.way);
    ways.set(best.i, best.way);
    rails = best.rails;
    readings = fewest;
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

/**
 * The row (`level`) or column of the grid on which a link led along `way` is drawn at `at`: the nearest of
 * those it runs on, as rails that share a line are set apart around it; -1 where it runs on none. (The
 * nearest of the whole grid can be one the link is not on: rails are set apart by more than lines of the
 * grid can be.)
 */
function lineOfWay(grid: Grid, way: readonly number[], level: boolean, at: number): number {
  const { W } = grid;
  const lines = level ? grid.ys : grid.xs;
  const off = (line: number): number => Math.abs((lines[line] as number) - at);
  let best = -1;
  for (let k = 1; k < way.length; k++) {
    const p = way[k] as number;
    if (level !== (Math.abs(p - (way[k - 1] as number)) === 1)) continue;
    const line = level ? Math.floor(p / W) : p % W;
    if (best < 0 || off(line) < off(best)) best = line;
  }
  return best;
}
