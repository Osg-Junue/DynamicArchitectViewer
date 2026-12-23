import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Rect, rectOverlaps } from '../../layout';
import { selfLoopNodeIds } from '../../model/connections';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH } from '../../model/text';
import { SAMPLE_TEMPLATES } from '../../samples';
import { badgeArea, edgeLabelArea, nodeBody, stationArea } from '../areas';
import {
  expandRect,
  type Point,
  pointAt,
  type Rail,
  type Route,
  railEnds,
  railLength,
  reverse,
  segmentIntersectsRect,
  svgPath,
} from '../geometry';
import { fitText, type ResolvedView, resolveView, textWidth } from '../index';
import { unwrittenReadings } from '../readings';
import { type RouteEdge, type RouteNode, routeEdges } from '../route';
import { buildGrid, cornersClash, crossesAt, occupy, passage, RAIL_WIDTH } from '../routeGrid';
import { RouteSearch } from '../routeSearch';
import { LARGE_DIAGRAMS } from './helpers';

/** A node whose station is centered on the point, with its labels below. */
const node = (x: number, y: number): RouteNode => ({
  station: { x: x - 22, y: y - 22, width: 44, height: 44 },
  area: { x: x - 48, y: y - 34, width: 96, height: 102 },
  badge: { x: x - 48, y: y - 55, width: 96, height: 28 },
});
const edge = (id: string, from: number, to: number, home: number[] = []): RouteEdge => ({
  id,
  from,
  to,
  home: new Set(home),
});
const stretches = (points: readonly Point[]): Array<[Point, Point]> =>
  points.slice(0, -1).flatMap((p, i) => {
    const q = points[i + 1];
    return q ? [[p, q] as [Point, Point]] : [];
  });
const passes = (points: readonly Point[], area: Rect): boolean =>
  stretches(points).some(([p, q]) => segmentIntersectsRect(p, q, expandRect(area, -1)));

describe('a route as a rail', () => {
  const route: Route = {
    points: [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 60 },
    ],
  };

  it('is drawn with a rounded corner', () => {
    expect(svgPath(route)).toBe('M 0 0 L 91 0 Q 100 0 100 9 L 100 60');
  });

  it('is a little shorter than its straight stretches, by what the corner cuts off', () => {
    expect(railLength(route)).toBeLessThan(160);
    expect(railLength(route)).toBeGreaterThan(150);
  });

  it('gives points by the share of its length, from its start to its end', () => {
    expect(pointAt(route, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAt(route, 1)).toEqual({ x: 100, y: 60 });
    const quarter = pointAt(route, 0.25);
    expect(quarter.y).toBe(0);
    expect(quarter.x).toBeCloseTo(railLength(route) / 4);
    // Round the corner, not through it.
    const turning = pointAt(route, 95.5 / railLength(route));
    expect(turning.x).toBeGreaterThan(91);
    expect(turning.x).toBeLessThan(100);
    expect(turning.y).toBeGreaterThan(0);
  });

  it('turns round end for end', () => {
    expect(railEnds(reverse(route))).toEqual({ start: { x: 100, y: 60 }, end: { x: 0, y: 0 } });
    expect(railLength(reverse(route))).toBeCloseTo(railLength(route));
  });
});

describe('finding routes', () => {
  it('joins two level stations by one straight line between their outlines', () => {
    const found = routeEdges([node(100, 100), node(500, 100)], [], [], [edge('e', 0, 1)]);
    expect(found.get('e')?.points).toEqual([
      { x: 124, y: 100 },
      { x: 476, y: 100 },
    ]);
  });

  it('crosses two dotted rails where both run straight on, not where one turns off a line they share', () => {
    // Four nodes in a square, a dotted line along each diagonal: the two cross once. Along one line of
    // the grid that both run on, changing sides, they would cross a track from the corner of the one
    // that turns off it, where a gap in a dotted line, one dot, does not tell them apart.
    const nodes = [node(100, 100), node(400, 100), node(100, 400), node(400, 400)];
    const dotted = (id: string, from: number, to: number): RouteEdge => ({
      ...edge(id, from, to),
      style: 'dashed',
    });
    const found = routeEdges(nodes, [], [], [dotted('a', 0, 3), dotted('b', 2, 1)]);
    const a = found.get('a')?.points ?? [];
    const b = found.get('b')?.points ?? [];
    const crossings: Point[] = [];
    for (const [p, q] of stretches(a)) {
      for (const [r, s] of stretches(b)) {
        const [h, v] =
          p.y === q.y
            ? [
                [p, q],
                [r, s],
              ]
            : [
                [r, s],
                [p, q],
              ];
        const [h0, h1] = h as [Point, Point];
        const [v0, v1] = v as [Point, Point];
        if (h0.y !== h1.y || v0.x !== v1.x) continue;
        const inside = (x: number, lo: number, hi: number) =>
          x > Math.min(lo, hi) && x < Math.max(lo, hi);
        if (inside(v0.x, h0.x, h1.x) && inside(h0.y, v0.y, v1.y))
          crossings.push({ x: v0.x, y: h0.y });
      }
    }
    expect(crossings).toHaveLength(1);
    const [c] = crossings as [Point];
    // on both rails straight line on either side, well past a corner (9) and a dot or two (10 apart):
    // where they part from a line they share, the corner of the one that turns off stands 10 to 20 away
    for (const rail of [a, b]) {
      const clear = Math.min(...rail.map((p) => Math.abs(p.x - c.x) + Math.abs(p.y - c.y)));
      expect(clear).toBeGreaterThanOrEqual(30);
    }
  });

  it('goes round a node that stands in the way', () => {
    const nodes = [node(100, 100), node(400, 100), node(700, 100)];
    const points = routeEdges(nodes, [], [], [edge('e', 0, 2)]).get('e')?.points ?? [];
    expect(points.length).toBeGreaterThan(2);
    expect(passes(points, (nodes[1] as RouteNode).area)).toBe(false);
  });

  it('runs level above the room of a badge rather than through it', () => {
    // The node between the two closes the straight way, so the rail goes over it.
    const nodes = [node(0, 300), node(200, 300), node(400, 300)];
    const points = routeEdges(nodes, [], [], [edge('e', 0, 2)]).get('e')?.points ?? [];
    const level = stretches(points).filter(([p, q]) => p.y === q.y);
    expect(level.length).toBeGreaterThan(0);
    for (const { badge } of nodes) {
      expect(level.some(([p, q]) => segmentIntersectsRect(p, q, expandRect(badge, -1)))).toBe(
        false,
      );
    }
  });

  it('does not turn so near the node it ends at that its arrowhead would hide the rail', () => {
    // The way over the node between the two is closed, so the rail goes under it. Turning up
    // on the line right under the last node's labels would leave 6 for an arrowhead 11 long.
    const nodes = [node(0, 0), node(150, 0), node(300, 0), node(150, 150)];
    const wall = { x: 100, y: -200, width: 100, height: 164 };
    const points = routeEdges(nodes, [], [wall], [edge('e', 0, 2)]).get('e')?.points ?? [];
    const [turn, end] = points.slice(-2);
    expect(points.length).toBeGreaterThan(2);
    expect(turn && end && Math.hypot(turn.x - end.x, turn.y - end.y)).toBeGreaterThanOrEqual(16);
  });

  it('keeps out of a zone it has nothing to do with, and runs through one of its own', () => {
    const nodes = [node(100, 100), node(700, 100)];
    const zone = { rect: { x: 300, y: 0, width: 200, height: 200 }, depth: 0 };
    const around = routeEdges(nodes, [zone], [], [edge('e', 0, 1)]).get('e')?.points ?? [];
    expect(passes(around, zone.rect)).toBe(false);
    const through = routeEdges(nodes, [zone], [], [edge('e', 0, 1, [0])]).get('e')?.points ?? [];
    expect(through).toHaveLength(2);
  });

  it('never draws over the name of a zone', () => {
    const nodes = [node(100, 100), node(700, 100)];
    const zone = { rect: { x: 300, y: 60, width: 200, height: 200 }, depth: 0 };
    // The name lies right on the straight way through the zone, which is one of the rail's own.
    const name = { x: 310, y: 90, width: 80, height: 20 };
    const points = routeEdges(nodes, [zone], [name], [edge('e', 0, 1, [0])]).get('e')?.points ?? [];
    expect(points.length).toBeGreaterThan(2);
    expect(passes(points, name)).toBe(false);
  });

  it('runs two rails between the same stations side by side, each on the left of its way', () => {
    const found = routeEdges(
      [node(100, 100), node(500, 100)],
      [],
      [],
      [edge('there', 0, 1), edge('back', 1, 0)],
    );
    const there = found.get('there')?.points ?? [];
    const back = found.get('back')?.points ?? [];
    // an arrowhead's width apart: each ends in an arrowhead beside where the other begins
    expect(there.map((p) => p.y)).toEqual([93, 93]);
    expect(back.map((p) => p.y)).toEqual([107, 107]);
    expect(found.get('there')?.shared).toEqual([true]);
  });

  it('joins stations that are a little off level by one straight line', () => {
    const near = routeEdges([node(100, 100), node(500, 108)], [], [], [edge('e', 0, 1)]);
    const points = near.get('e')?.points ?? [];
    expect(points).toHaveLength(2);
    expect(points[0]?.y).toBe(points[1]?.y);

    // Further off than a station is wide enough to hide, the rail steps across.
    const far = routeEdges([node(100, 100), node(500, 130)], [], [], [edge('e', 0, 1)]);
    expect(far.get('e')?.points.length).toBeGreaterThan(2);
  });

  it('starts below the labels of a node it leaves downwards', () => {
    const found = routeEdges([node(100, 100), node(100, 500)], [], [], [edge('e', 0, 1)]);
    expect(found.get('e')?.points).toEqual([
      { x: 100, y: 170 },
      { x: 100, y: 476 },
    ]);
  });

  it('keeps rails that run together on their sides, so that they part without crossing', () => {
    // Two rails leave the left node side by side. One goes on to the right, the other turns
    // off upwards half way: it must be the upper of the two all along.
    const nodes = [node(100, 300), node(900, 300), node(500, 0)];
    const found = routeEdges(nodes, [], [], [edge('on', 0, 1), edge('up', 0, 2)]);
    const on = found.get('on')?.points ?? [];
    const up = found.get('up')?.points ?? [];
    expect(on[0]?.y).toBeGreaterThan(up[0]?.y ?? Number.POSITIVE_INFINITY);
    const crossings = stretches(on).filter(([a, b]) =>
      stretches(up).some(([c, d]) => {
        const side = (p: Point, q: Point, r: Point) =>
          (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
        return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
      }),
    );
    expect(crossings).toEqual([]);
  });

  it('sends rails to nodes stacked above each other in an order that keeps them apart', () => {
    // Rails that share a station once counted as never crossing: the one to the top node ran
    // along the bottom and up past the others, across all three of them.
    const nodes = [node(100, 900), node(700, 100), node(700, 300), node(700, 500), node(700, 700)];
    const edges = [1, 2, 3, 4].map((k) => edge(`to${k}`, 0, k));
    const found = routeEdges(nodes, [], [], edges);
    const rails = edges.map((e) => stretches(found.get(e.id)?.points ?? []));
    const side = (p: Point, q: Point, r: Point) =>
      (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const crossings = rails.flatMap((a, i) =>
      rails
        .slice(i + 1)
        .flatMap((b) =>
          a.flatMap(([p, q]) =>
            b.filter(
              ([r, s]) => side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0,
            ),
          ),
        ),
    );
    expect(crossings).toEqual([]);
  });

  it('converges same-hub same-style fan-in rails onto one shared trunk', () => {
    const nodes = [node(100, 100), node(300, 100), node(500, 100), node(800, 340)];
    const edges: RouteEdge[] = [
      { ...edge('a', 0, 3), style: 'dashed', bothWays: false },
      { ...edge('b', 1, 3), style: 'dashed', bothWays: false },
      { ...edge('c', 2, 3), style: 'dashed', bothWays: false },
    ];
    const found = routeEdges(nodes, [], [], edges);
    const routes = edges.map((e) => found.get(e.id)?.points ?? []);
    const lastSegs = routes.map((pts) => [pts[pts.length - 2], pts[pts.length - 1]] as const);

    // All three dashed rails enter the target on the exact same horizontal trunk line.
    const y0 = lastSegs[0]?.[1]?.y ?? Number.NaN;
    for (const [p, q] of lastSegs) {
      expect(p?.y).toBeCloseTo(q?.y ?? Number.NaN, 2);
      expect(q?.y).toBeCloseTo(y0, 2);
    }

    // Zero strict crossings between the bundled rails.
    const side = (p: Point, q: Point, r: Point) =>
      (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const rails = routes.map(stretches);
    const crossings = rails.flatMap((a, i) =>
      rails
        .slice(i + 1)
        .flatMap((b) =>
          a.flatMap(([p, q]) =>
            b.filter(
              ([r, s]) => side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0,
            ),
          ),
        ),
    );
    expect(crossings).toEqual([]);
  });

  it('gives two-way rails into one node no shared trunk, so their far ends do not read as joined', () => {
    const nodes = [node(100, 100), node(300, 100), node(500, 100), node(800, 340)];
    const edges: RouteEdge[] = [
      { ...edge('a', 0, 3), style: 'solid', bothWays: true },
      { ...edge('b', 1, 3), style: 'solid', bothWays: true },
      { ...edge('c', 2, 3), style: 'solid', bothWays: false },
    ];
    const found = routeEdges(nodes, [], [], edges);
    const pieces = (id: string) => stretches(found.get(id)?.points ?? []);
    /** How long two rails lie on top of each other. */
    const shared = (x: string, y: string) => {
      let most = 0;
      for (const [p, q] of pieces(x))
        for (const [r, s] of pieces(y)) {
          const level = p.y === q.y && r.y === s.y && p.y === r.y;
          const upright = p.x === q.x && r.x === s.x && p.x === r.x;
          if (!level && !upright) continue;
          const [a, b] = level ? [p.x, q.x] : [p.y, q.y];
          const [c, d] = level ? [r.x, s.x] : [r.y, s.y];
          const over =
            Math.min(Math.max(a, b), Math.max(c, d)) - Math.max(Math.min(a, b), Math.min(c, d));
          most = Math.max(most, over);
        }
      return most;
    };
    expect(shared('a', 'b')).toBeLessThanOrEqual(1);
    expect(shared('a', 'c')).toBeLessThanOrEqual(1);
    expect(shared('b', 'c')).toBeLessThanOrEqual(1);
  });

  it('keeps solid and dashed fan-in trunks separate even when sharing a hub', () => {
    const nodes = [node(100, 100), node(280, 100), node(460, 100), node(640, 100), node(900, 340)];
    const edges: RouteEdge[] = [
      { ...edge('s1', 0, 4), style: 'solid', bothWays: false },
      { ...edge('s2', 1, 4), style: 'solid', bothWays: false },
      { ...edge('d1', 2, 4), style: 'dashed', bothWays: false },
      { ...edge('d2', 3, 4), style: 'dashed', bothWays: false },
    ];
    const found = routeEdges(nodes, [], [], edges);
    const endOf = (id: string) => {
      const pts = found.get(id)?.points ?? [];
      return pts[pts.length - 1];
    };
    const s1 = endOf('s1');
    const s2 = endOf('s2');
    const d1 = endOf('d1');
    const d2 = endOf('d2');

    // Solid siblings share a trunk port; dashed siblings share a trunk port.
    expect(s1?.x).toBeCloseTo(s2?.x ?? Number.NaN, 2);
    expect(s1?.y).toBeCloseTo(s2?.y ?? Number.NaN, 2);
    expect(d1?.x).toBeCloseTo(d2?.x ?? Number.NaN, 2);
    expect(d1?.y).toBeCloseTo(d2?.y ?? Number.NaN, 2);

    // Solid and dashed trunks never share the same collinear segment/port.
    const dist = Math.hypot((s1?.x ?? 0) - (d1?.x ?? 0), (s1?.y ?? 0) - (d1?.y ?? 0));
    expect(dist).toBeGreaterThanOrEqual(3.5);
  });

  it('resolves adjacent-face hub fan-out crossings onto a shared trunk without introducing winding detours', () => {
    // Hub 0 at (100, 300) fans out to an upper neighbor (380, 160), a level neighbor (380, 300),
    // and two distant stacked targets (700, 244) and (700, 376). An earlier-routed upper-face exit
    // to (700, 244) would cross the right-then-up branch to (380, 160); bounded rerouting + Layer 2
    // consolidate it onto the right-hand trunk with zero crossings and at most 2 bends per rail.
    const nodes = [node(100, 300), node(380, 160), node(380, 300), node(700, 244), node(700, 376)];
    const edges: RouteEdge[] = [
      { ...edge('toUpper', 0, 1), style: 'solid', bothWays: true },
      { ...edge('toLevel', 0, 2), style: 'solid', bothWays: true },
      { ...edge('toFarUp', 0, 3), style: 'solid', bothWays: true },
      { ...edge('toFarDown', 0, 4), style: 'solid', bothWays: true },
    ];
    const found = routeEdges(nodes, [], [], edges);
    const routes = edges.map((e) => found.get(e.id)?.points ?? []);
    for (const pts of routes) {
      expect(pts.length - 2).toBeLessThanOrEqual(2);
    }
    const side = (p: Point, q: Point, r: Point) =>
      (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    const rails = routes.map(stretches);
    const crossings = rails.flatMap((a, i) =>
      rails
        .slice(i + 1)
        .flatMap((b) =>
          a.flatMap(([p, q]) =>
            b.filter(
              ([r, s]) => side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0,
            ),
          ),
        ),
    );
    expect(crossings).toEqual([]);
  });
});

describe('a line beside another', () => {
  it('counts the rails of a line nearer than rails stand apart as running on its own', () => {
    // Two stations two units below the row of `p` and `q`, each linked to one of them, give
    // the grid a line at 302 beside the one at 300. Another route runs on 300 between `p`
    // and `q`. A rail from `p` to `q` on 302 would be drawn beside it all the same: hiding
    // there saves nothing, and its two lines' rails are set in order without telling sides.
    const nodes = [node(100, 300), node(900, 300), node(-500, 302), node(1500, 302)];
    const edges = [edge('pq', 0, 1), edge('pt', 0, 2), edge('qu', 1, 3), edge('tu', 2, 3)];
    const grid = buildGrid(nodes, [], [], edges);
    const row = grid.yIndex.get(300) as number;
    const busy: number[] = [];
    grid.xs.forEach((x, ix) => {
      if (x >= 200 && x <= 800) busy.push(row * grid.W + ix);
    });
    occupy(grid, busy, 3);
    const path = new RouteSearch(grid, nodes, 0, edges).find(0) ?? [];
    const ys = new Set(path.map((p) => grid.ys[(p / grid.W) | 0]));
    expect([...ys]).toEqual([300]);
  });

  it('leads no rail back through the station it leaves', () => {
    // from node 0 to node 1 above it: straight up out of its top, or out of its right side, round under
    // its name, and up through the name and the station
    const nodes = [node(300, 500), node(300, 100)];
    const edges = [edge('a', 0, 1)];
    const grid = buildGrid(nodes, [], [], edges);
    const search = new RouteSearch(grid, nodes, 0, edges);
    const at = (x: number, y: number): number => {
      const ix = grid.xIndex.get(x);
      const iy = grid.yIndex.get(y);
      expect(ix).toBeDefined();
      expect(iy).toBeDefined();
      return (iy as number) * grid.W + (ix as number);
    };
    /** The crossings of the grid on the way through these, one after another. */
    const way = (...corners: number[]): number[] => {
      const out = [corners[0] as number];
      for (const to of corners.slice(1)) {
        for (let p = out[out.length - 1] as number; p !== to; ) {
          const level = ((p / grid.W) | 0) === ((to / grid.W) | 0);
          p += Math.sign(to - p) * (level ? 1 : grid.W);
          out.push(p);
        }
      }
      return out;
    };
    const right = grid.xs.find((x) => x > 348) as number;
    const under = grid.ys.find((y) => y > 568) as number;
    expect(search.costOf(0, way(at(300, 500), at(300, 100)))).toBeLessThan(1000);
    expect(
      search.costOf(
        0,
        way(at(300, 500), at(right, 500), at(right, under), at(300, under), at(300, 100)),
      ),
    ).toBe(Number.POSITIVE_INFINITY);
  });

  it('leads no more rails through a gap than the gap holds apart', () => {
    // Two long nodes stand across the middle, their names 10 apart: a gap with room for two rails
    // 4.1 apart. Three rails lead from above to below, each the shortest way through the gap; the
    // third goes round, as three would stand nearer than two rails can be told apart.
    const long = (x: number, width: number): RouteNode => {
      const area = { x, y: 260, width, height: 80 };
      return {
        station: { x: x + width / 2 - 22, y: 278, width: 44, height: 44 },
        area,
        labelArea: area,
        badge: { x, y: 240, width, height: 18 },
      };
    };
    const nodes = [
      long(-1000, 1400),
      long(410, 1400),
      node(150, 100),
      node(405, -100),
      node(660, 100),
      node(150, 520),
      node(405, 700),
      node(660, 520),
    ];
    const edges = [edge('a', 2, 5), edge('b', 3, 6), edge('c', 4, 7)];
    const found = routeEdges(nodes, [], [], edges);
    const rails = edges.map((e) => found.get(e.id)?.points ?? []);
    const nearest = (a: readonly Point[], b: readonly Point[]): number => {
      let least = Number.POSITIVE_INFINITY;
      for (const [p, q] of stretches(a)) {
        for (const [r, s] of stretches(b)) {
          if (p.x === q.x && r.x === s.x) {
            const along =
              Math.min(Math.max(p.y, q.y), Math.max(r.y, s.y)) -
              Math.max(Math.min(p.y, q.y), Math.min(r.y, s.y));
            if (along > 4) least = Math.min(least, Math.abs(p.x - r.x));
          }
        }
      }
      return least;
    };
    for (const [i, a] of rails.entries()) {
      // over no name, and no two as near as one
      for (const name of [nodes[0], nodes[1]]) expect(passes(a, name?.area as Rect)).toBe(false);
      for (const b of rails.slice(i + 1)) expect(nearest(a, b)).toBeGreaterThanOrEqual(4);
    }
  });

  it('leads no more ends to one side of a station than the side holds apart', () => {
    // Eight two-way rails from a column of nodes on the right to one station between two long walls,
    // which leave it its left and right sides: each has an arrowhead at the station, and the right side
    // is by far the shortest way for all. Eight arrowheads on one side of a station 44 across stand
    // nearer than half an arrowhead's width, and cannot be told apart: some go round to the left side.
    const nodes = [node(300, 400), ...Array.from({ length: 8 }, (_, i) => node(900, 50 + i * 100))];
    const edges = nodes.slice(1).map((_, i) => ({ ...edge(`e${i}`, i + 1, 0), bothWays: true }));
    const walls = [
      { x: -400, y: 300, width: 800, height: 60 },
      { x: -400, y: 480, width: 800, height: 60 },
    ];
    const found = routeEdges(nodes, [], walls, edges);
    const bySide = new Map<string, number[]>();
    for (const e of edges) {
      // the side an end meets: the way its last stretch comes from
      const points = found.get(e.id)?.points ?? [];
      const end = points.at(-1) as Point;
      const before = points.at(-2) as Point;
      const side =
        before.x > end.x
          ? 'right'
          : before.x < end.x
            ? 'left'
            : before.y < end.y
              ? 'top'
              : 'bottom';
      const list = bySide.get(side) ?? [];
      list.push(side === 'left' || side === 'right' ? end.y : end.x);
      bySide.set(side, list);
    }
    for (const [side, at] of bySide) {
      at.sort((a, b) => a - b);
      for (let i = 1; i < at.length; i++) {
        expect((at[i] as number) - (at[i - 1] as number), side).toBeGreaterThanOrEqual(7 - 0.01);
      }
    }
  });

  it('attracts a trunk-compatible sibling onto an occupied corridor while keeping other styles off it', () => {
    // Node 0 at (240, 100), Node 1 at (100, 300), Node 2 at (900, 300).
    // Edge 1 (1 -> 2) already runs straight along y = 300.
    // Edge 0 (0 -> 2) has two equal-length 1-bend L-paths:
    //   upper: right along y = 100, then down into Node 2
    //   lower: down at x = 240, then right along y = 300 (sharing edge 1's trunk)
    const nodes = [node(240, 100), node(100, 300), node(900, 300)];
    /** On how many crossings of the row `y` edge 0 runs, where it is drawn in `style`. */
    const runsOn = (y: number, style: 'solid' | 'dashed'): number => {
      const edges: RouteEdge[] = [
        { ...edge('e0', 0, 2), style },
        { ...edge('e1', 1, 2), style: 'dashed' },
      ];
      const grid = buildGrid(nodes, [], [], edges);
      const row = grid.yIndex.get(300) as number;
      const trunk = grid.xs.flatMap((x, ix) => (x >= 100 && x <= 900 ? [row * grid.W + ix] : []));
      const search = new RouteSearch(grid, nodes, 0, edges);
      search.put(1, trunk);
      return (search.find(0) ?? []).filter((p) => grid.ys[(p / grid.W) | 0] === y).length;
    };
    expect(runsOn(300, 'dashed')).toBeGreaterThanOrEqual(3);
    expect(runsOn(100, 'solid')).toBeGreaterThanOrEqual(3);
  });

  it('penalizes splitting across an opposite-heading trunk sibling that routeSpread cannot merge', () => {
    // Edge 1 (`1 -> 2`, solid) travels RIGHT along y = 300 from x = 100 to hub 2 at x = 900.
    // On the exact same corridor y = 300:
    // - `eSame` (`0 -> 2`, solid) enters from UP at x = 300, travels RIGHT to x = 700 (matching
    //   `hubTravelDir`), and exits DOWN -> merges on one track, and pays half of what the two have in
    //   common; it leaves the trunk before its end, which counts as crossing it.
    // - `eOpp` (`3 -> 2`, solid) enters from UP at x = 700, travels LEFT to x = 300 (opposite
    //   `hubTravelDir`), and exits DOWN -> `routeSpread` cannot merge them, so it crosses the trunk.
    // `eOpp` is 400 units longer, turns as often, and shares nothing.
    const nodes = [node(300, 100), node(100, 300), node(900, 300), node(700, 100), node(100, 500)];
    const edges: RouteEdge[] = [
      { ...edge('eSame', 0, 2), style: 'solid', bothWays: false },
      { ...edge('e1', 1, 2), style: 'solid', bothWays: false },
      { ...edge('eOpp', 3, 2), style: 'solid', bothWays: false },
    ];
    const grid = buildGrid(nodes, [], [], edges);
    const x100 = grid.xIndex.get(100) as number;
    const x300 = grid.xIndex.get(300) as number;
    const x700 = grid.xIndex.get(700) as number;
    const x900 = grid.xIndex.get(900) as number;
    const y100 = grid.yIndex.get(100) as number;
    const y300 = grid.yIndex.get(300) as number;
    const y500 = grid.yIndex.get(500) as number;
    const W = grid.W;
    const linePath = (pts: Array<[number, number]>) => {
      const out = [(pts[0] as [number, number])[1] * W + (pts[0] as [number, number])[0]];
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1] as [number, number];
        const [x1, y1] = pts[i] as [number, number];
        const dx = Math.sign(x1 - x0);
        const dy = Math.sign(y1 - y0);
        let cx = x0;
        let cy = y0;
        while (cx !== x1 || cy !== y1) {
          cx += dx;
          cy += dy;
          out.push(cy * W + cx);
        }
      }
      return out;
    };
    const e1Path = linePath([
      [x100, y300],
      [x900, y300],
    ]);
    const search = new RouteSearch(grid, nodes, 0, edges);
    search.put(1, e1Path);

    const sameDirPath = linePath([
      [x300, y100],
      [x300, y300],
      [x700, y300],
      [x700, y500],
      [x900, y500],
      [x900, y300],
    ]);
    const oppDirPath = linePath([
      [x700, y100],
      [x700, y300],
      [x300, y300],
      [x300, y500],
      [x900, y500],
      [x900, y300],
    ]);
    const crossing = 240;
    const shared = 400 / 2;
    expect(search.costOf(2, oppDirPath) - search.costOf(0, sameDirPath)).toBeCloseTo(
      400 + crossing - (crossing - shared),
      5,
    );
  });
});

describe('two routes at a crossing', () => {
  // A grid ten crossings wide: the crossing in column x of row y is y * 10 + x.
  const [RIGHT, DOWN, UP] = [0, 1, 3];
  const noWayBack = () => -1;
  /** The way back from a crossing, for `crossesAt`: each crossing with the heading it was reached with. */
  const wayBack = (...steps: Array<[crossing: number, heading: number]>) => {
    const left = steps.map(([crossing, heading]) => crossing * 4 + heading);
    return () => left.shift() ?? -1;
  };

  it('cross where both go straight through', () => {
    const other = passage(1, DOWN, DOWN);
    expect(crossesAt([], other, RIGHT, RIGHT, noWayBack)).toBe(true);
  });

  it('do not cross where both turn, each in a corner of its own', () => {
    const other = passage(1, DOWN, RIGHT);
    expect(crossesAt([], other, RIGHT, DOWN, noWayBack)).toBe(false);
  });

  it('are not said to cross while they run on together', () => {
    const other = passage(1, RIGHT, RIGHT);
    expect(crossesAt([], other, RIGHT, RIGHT, noWayBack)).toBe(false);
  });

  it('read as something else where both turn and neither corner lies inside the other', () => {
    // each corner by its two arms: the sides of the crossing its stretches lie on
    const LEFT = 2;
    // back to back: read as two rails that cross
    expect(cornersClash(LEFT, DOWN, RIGHT, UP)).toBe(true);
    // one arm in common: the arms to the left and to the right read as one rail
    expect(cornersClash(LEFT, DOWN, RIGHT, DOWN)).toBe(true);
    // the same two arms: one corner inside the other
    expect(cornersClash(LEFT, DOWN, DOWN, LEFT)).toBe(false);
    // one of the two runs straight through
    expect(cornersClash(LEFT, DOWN, UP, DOWN)).toBe(false);
    expect(cornersClash(LEFT, RIGHT, UP, RIGHT)).toBe(false);
  });

  it('do not turn back to back at one crossing where another way is open', () => {
    // `a -> b` runs east and turns south; `c -> d` runs west and turns north. The crossing of the
    // row of `a` and `c` with the column of `b` and `d` is the corner of the shortest way for
    // both, and a node stands on the other corner of each. Turning there back to back, the two
    // rails would read as one from `a` to `c` crossing one from `d` to `b`.
    const nodes = [
      node(100, 400),
      node(400, 700),
      node(700, 400),
      node(400, 100),
      node(100, 700),
      node(700, 100),
    ];
    const rails = routeEdges(nodes, [], [], [edge('ab', 0, 1), edge('cd', 2, 3)]);
    const corners = (id: string) => (rails.get(id)?.points ?? []).slice(1, -1);
    expect(corners('ab').length).toBeGreaterThan(0);
    expect(corners('cd').length).toBeGreaterThan(0);
    for (const p of corners('ab')) {
      for (const q of corners('cd')) {
        expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(RAIL_WIDTH * 2);
      }
    }
  });

  it('are led anew off the line they are on where they read as a connection that is not written', () => {
    // `a -> b` runs up to `b` and `b -> c` out of it again: on one line beside `b` the two would read as
    // `a -> c`. One of them is led anew with the line it runs on closed to it. The lines of the grid lie
    // nearer each other here than rails are set apart: the nearest to where the rail is drawn is
    // another, and closing that one would lead it nowhere else.
    const nodes = [
      node(320, 440),
      node(320, 100),
      node(480, 440),
      node(480, 580),
      node(480, 100),
      node(320, 260),
      node(320, 580),
    ];
    const solid = (id: string, from: number, to: number, bothWays = false): RouteEdge => ({
      ...edge(id, from, to),
      style: 'solid',
      bothWays,
    });
    const edges = [
      solid('ab', 0, 1),
      solid('bc', 1, 2),
      solid('ad', 0, 3),
      solid('ea', 4, 0, true),
    ];
    const rails = routeEdges(nodes, [], [], edges);
    const drawn = edges.map(({ id, from, to, bothWays = false }) => ({
      id,
      from: `${from}`,
      to: `${to}`,
      style: 'solid',
      bothWays,
      points: rails.get(id)?.points ?? [],
    }));
    expect(unwrittenReadings(drawn)).toEqual([]);
  });

  describe('that have run together', () => {
    // The other route comes down to crossing 54, turns right and runs on along row 5. Ours
    // comes along that row from the left: the other one joined it from above.
    const routes: Array<number[] | undefined> = [];
    routes[54] = [passage(1, DOWN, RIGHT)];
    routes[55] = [passage(1, RIGHT, RIGHT)];
    routes[56] = [passage(1, RIGHT, RIGHT)];
    const back = () => wayBack([55, RIGHT], [54, RIGHT], [53, RIGHT]);

    it('cross where ours leaves to the side the other one came from', () => {
      expect(crossesAt(routes, passage(1, RIGHT, RIGHT), RIGHT, UP, back())).toBe(true);
    });

    it('part without crossing where ours leaves to the other side', () => {
      expect(crossesAt(routes, passage(1, RIGHT, RIGHT), RIGHT, DOWN, back())).toBe(false);
    });

    it('do not cross where the other one started on the line, at its station', () => {
      // No passage at 54: the other route starts there.
      const started: Array<number[] | undefined> = [];
      started[55] = routes[55];
      started[56] = routes[56];
      expect(crossesAt(started, passage(1, RIGHT, RIGHT), RIGHT, UP, back())).toBe(false);
    });
  });
});

describe('the rails of a diagram', () => {
  const viewOf = (dsl: string, step: number | null = null): ResolvedView => {
    const doc = parse(dsl).document;
    return resolveView(doc, computeLayout(doc), step);
  };

  it('reuses a merged bidirectional overview rail in reverse when a step travels back', () => {
    const view = viewOf(
      'node a\nnode b\nstep "S1" {\n  animate a --> b\n}\nstep "S2" {\n  animate b --> a\n}\n',
      1,
    );
    const overview = viewOf(
      'node a\nnode b\nstep "S1" {\n  animate a --> b\n}\nstep "S2" {\n  animate b --> a\n}\n',
      null,
    );
    const overviewEdge = overview.edges[0];
    const edge = view.edges[0];
    const packet = view.phases[0]?.[0];
    if (!overviewEdge || !edge || !packet) throw new Error('missing edge or packet');
    expect(overviewEdge.direction).toBe('bidirectional');
    expect(packet.edgeId).toBe(overviewEdge.id);
    expect(packet.path).toEqual(edge.path);
    expect(edge.path).toEqual(reverse(overviewEdge.path as Route));
  });

  it('runs a rail level from a node outside a zone to one inside it', () => {
    const view = viewOf('node a\ngroup g {\n  node b\n}\nstep "S" {\n  animate a --> b\n}\n');
    const rail = view.edges[0]?.path;
    expect(rail && 'points' in rail && rail.points.length).toBe(2);
  });

  it('keeps that rail level when a node in the zone has a loop, which needs room above it', () => {
    const view = viewOf(
      'node a\ngroup g {\n  node b\n}\nstep "S" {\n  static b --> b\n  animate a --> b\n}\n',
    );
    const rail = view.edges.find((e) => e.from === 'a')?.path;
    expect(rail && 'points' in rail && rail.points.length).toBe(2);
  });

  it.each(LARGE_DIAGRAMS.filter(([, dsl]) => selfLoopNodeIds(parse(dsl).document).size > 0))(
    '%s: no label of another edge is written over the label of a loop',
    (_, dsl) => {
      // A loop's label has a place of its own, above its curve, where the rails that leave the
      // same station run past: their labels must keep clear of it.
      const doc = parse(dsl).document;
      const layout = computeLayout(doc);
      let checked = 0;
      for (let i = 0; i < doc.steps.length; i++) {
        const view = resolveView(doc, layout, i);
        const areaOf = (e: ResolvedView['edges'][number]): Rect[] =>
          e.label && e.labelAt ? [edgeLabelArea(e.label, e.labelAt)] : [];
        const ofLoops = view.edges.filter((e) => e.from === e.to).flatMap(areaOf);
        if (ofLoops.length === 0) continue;
        checked++;
        for (const e of view.edges.filter((e) => e.from !== e.to)) {
          for (const area of areaOf(e)) {
            expect(
              ofLoops.some((loop) => rectOverlaps(area, loop)),
              `label of ${e.id} over the label of a loop`,
            ).toBe(false);
          }
        }
      }
      expect(checked).toBeGreaterThan(0);
    },
  );

  it('is drawn as wide as the routing takes a rail to be', () => {
    // The width is in the stylesheet, and the least distance between two rails is worked
    // out from it: the two were 4 and 3.5 once, and rails set that near were one band.
    const css = readFileSync(resolve(__dirname, '../../runtime/scene.css'), 'utf8');
    const rule = /\.dav-rail,\s*\.dav-flow\s*\{\s*stroke-width:\s*([\d.]+)px/.exec(css);
    expect(Number(rule?.[1])).toBe(RAIL_WIDTH);
  });

  it.each(LARGE_DIAGRAMS)('%s: no rail is drawn on another one', (_, dsl) => {
    // Unrelated or different-style rails must stay cleanly separated (`>= RAIL_WIDTH + 0.5`).
    // Same-style rails sharing a hub with matching arrowhead presence at that hub (`out:H` for
    // unidirectional outgoing, `in:H` for incoming or bidirectional touching `H`) may collapse
    // onto an exact shared trunk (`apart < 0.01`, deduplicated in `buildScene`), never smudged
    // in `(0.01, 3.5)`. So may the two lines that cross where two sources each lead to the same
    // two targets, moved apart (`widen`): at one end they meet on one track, and every way along
    // it, from either source to either target, is a connection that is drawn.
    const view = viewOf(dsl);
    const drawn = new Set(
      view.edges.flatMap((e) =>
        e.direction === 'bidirectional'
          ? [`${e.style} ${e.from} ${e.to}`, `${e.style} ${e.to} ${e.from}`]
          : [`${e.style} ${e.from} ${e.to}`],
      ),
    );
    const rails = view.edges.flatMap((e) =>
      'points' in e.path
        ? [
            {
              id: e.id,
              from: e.from,
              to: e.to,
              style: e.style,
              direction: e.direction,
              parts: stretches(e.path.points),
            },
          ]
        : [],
    );
    const span = (a: number, b: number) => [Math.min(a, b), Math.max(a, b)] as const;
    for (const [i, a] of rails.entries()) {
      for (const b of rails.slice(i + 1)) {
        const aBi = a.direction === 'bidirectional';
        const bBi = b.direction === 'bidirectional';
        const canBundle =
          a.style === b.style &&
          ((!aBi && !bBi && a.from === b.from) ||
            a.to === b.to ||
            (aBi && (a.from === b.to || (bBi && a.from === b.from))) ||
            (bBi && b.from === a.to) ||
            (drawn.has(`${a.style} ${a.from} ${b.to}`) &&
              drawn.has(`${b.style} ${b.from} ${a.to}`)));
        for (const [p, q] of a.parts) {
          for (const [r, s] of b.parts) {
            const upright = p.x === q.x;
            if (upright !== (r.x === s.x)) continue;
            const [lo, hi] = upright ? span(p.y, q.y) : span(p.x, q.x);
            const [from, to] = upright ? span(r.y, s.y) : span(r.x, s.x);
            if (Math.min(hi, to) - Math.max(lo, from) < 20) continue;
            const apart = Math.abs(upright ? p.x - r.x : p.y - r.y);
            if (canBundle && apart < 0.01) continue;
            expect(apart, `${a.id} beside ${b.id}`).toBeGreaterThanOrEqual(RAIL_WIDTH + 0.5);
          }
        }
      }
    }
  });

  it('does not merge a multi-step bidirectional-promoted exit with an incoming rail in a step where it leaves without an arrowhead', () => {
    const dsl = [
      'node client "Client"',
      'node api "API"',
      'node db "DB"',
      'step "Request" {',
      '  animate client --> api',
      '  animate api --> db',
      '}',
      'step "Response" {',
      '  animate db --> api',
      '}',
    ].join('\n');
    const doc = parse(dsl).document;
    // Place client and db both to the left of api so both rails approach api's left face.
    const layout = {
      nodes: {
        client: { x: 40, y: 40, width: 176, height: 112 },
        db: { x: 40, y: 220, width: 176, height: 112 },
        api: { x: 360, y: 130, width: 176, height: 112 },
      },
      groups: {},
    };
    const step0 = resolveView(doc, layout, 0);
    const eIn = step0.edges.find((e) => e.from === 'client' && e.to === 'api');
    const eOut = step0.edges.find((e) => e.from === 'api' && e.to === 'db');
    expect(eIn && 'points' in eIn.path).toBe(true);
    expect(eOut && 'points' in eOut.path).toBe(true);
    if (eIn && 'points' in eIn.path && eOut && 'points' in eOut.path) {
      const endIn = eIn.path.points[eIn.path.points.length - 1] as { x: number; y: number };
      const startOut = eOut.path.points[0] as { x: number; y: number };
      expect(Math.hypot(endIn.x - startOut.x, endIn.y - startOut.y)).toBeGreaterThanOrEqual(
        RAIL_WIDTH + 0.5,
      );
    }
  });

  it('routes a rail that passes a station with a loop round the loop and its label', () => {
    // The rails beside a node took the room its loop is drawn in for a way through: the rail
    // from `job` down to `latest` ran through the loop of `svc`, and the one from `idp` over it.
    const view = viewOf(
      `node sched "Scheduler"
node dev "Developer"
group app "Jobs" {
  node job "Sync job"
  node svc "Access service"
}
group data "Warehouse" {
  node latest "Latest snapshot"
  node raw "Raw table"
  node members "Members"
}
group ext "External" {
  node gitlab "GitLab"
  node idp "Identity"
  node audit "Audit log"
}
step "Sync" {
  static svc ..> svc : "Re-check grant"
  animate sched ..> job : "Scheduled"
  animate dev --> svc : "Request"
  animate job --> latest : "SELECT"
  animate job --> raw : "Append to raw"
  animate job --> audit : "Code / log"
  animate latest --> svc : "Read"
  animate idp --> svc : "Token"
  animate svc --> members : "Add member"
  animate svc --> gitlab : "Invite"
  animate raw --> members : "Merge"
  animate gitlab --> audit : "Webhook"
  animate job --> idp : "Service account"
}
`,
      0,
    );
    const loop = view.edges.find((e) => e.from === e.to);
    if (!loop?.label || !loop.labelAt) throw new Error('no loop with a label');
    const curve = Array.from({ length: 25 }, (_, i) => pointAt(loop.path, i / 24));
    const xs = curve.map((p) => p.x);
    const ys = curve.map((p) => p.y);
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const room: Rect[] = [
      { x: left, y: top, width: Math.max(...xs) - left, height: Math.max(...ys) - top },
      edgeLabelArea(loop.label, loop.labelAt),
    ];
    const passing = view.edges.filter((e) => e.from !== loop.from && e.to !== loop.from);
    expect(passing.length).toBeGreaterThan(0);
    for (const e of passing) {
      const points = (e.path as Route).points;
      for (let i = 0; i + 1 < points.length; i++) {
        for (const box of room) {
          expect(
            segmentIntersectsRect(points[i] as Point, points[i + 1] as Point, box),
            `${e.id} through the loop on ${loop.from}`,
          ).toBe(false);
        }
      }
    }
  });

  it.each(SAMPLE_TEMPLATES.map((sample) => [sample.id, sample.dsl] as const))(
    '%s: a rail keeps its course from the overview into every step',
    (_, dsl) => {
      const doc = parse(dsl).document;
      const layout = computeLayout(doc);
      const overview = new Map(
        resolveView(doc, layout, null).edges.map((e) => [e.id, e.path] as const),
      );
      doc.steps.forEach((_step, index) => {
        for (const edge of resolveView(doc, layout, index).edges) {
          const before = overview.get(edge.id);
          // A connection whose endpoint was hidden in overview has no overview rail to compare with.
          if (!before) continue;
          // The same corners and ends; an end coming down may stop short, above a badge one of the
          // two views gives its node: by the badge's rise (25) and 2 at most.
          const sameCourse = (a: Rail, b: Rail): boolean =>
            'points' in a && 'points' in b
              ? a.points.length === b.points.length &&
                a.points.every((p, i) => {
                  const q = b.points[i] as Point;
                  if (p.x === q.x && p.y === q.y) return true;
                  if (i !== 0 && i !== a.points.length - 1) return false;
                  const prev = a.points[i === 0 ? 1 : i - 1] as Point;
                  return (
                    p.x === q.x &&
                    p.x === prev.x &&
                    prev.y < Math.min(p.y, q.y) &&
                    Math.abs(q.y - p.y) <= 27
                  );
                })
              : JSON.stringify(a) === JSON.stringify(b);
          const same =
            sameCourse(edge.path, before) ||
            ('points' in before && sameCourse(edge.path, reverse(before as Route)));
          expect(same, `step ${index} edge ${edge.id}`).toBe(true);
        }
      });
    },
  );

  it.each(SAMPLE_TEMPLATES.map((sample) => [sample.id, sample.dsl] as const))(
    '%s: no rail runs through a node, and no label is written over one',
    (_, dsl) => {
      const view = viewOf(dsl);
      const areas = new Map(view.nodes.map((n) => [n.id, stationArea(n)]));
      for (const edge of view.edges) {
        if (!('points' in edge.path)) continue;
        for (const [id, area] of areas) {
          if (id !== edge.from && id !== edge.to) {
            expect(passes(edge.path.points, area), `${edge.id} through ${id}`).toBe(false);
          }
        }
        if (!edge.label || !edge.labelAt) continue;
        const width = textWidth(
          fitText(edge.label, EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH),
          EDGE_LABEL_FONT_SIZE,
        );
        const { x, y, anchor } = edge.labelAt;
        const box = {
          x: anchor === 'middle' ? x - width / 2 : anchor === 'start' ? x : x - width,
          y: y - EDGE_LABEL_FONT_SIZE * 0.9,
          width,
          height: EDGE_LABEL_FONT_SIZE * 1.1,
        };
        for (const n of view.nodes) {
          const covered = nodeBody(n).some((part) => rectOverlaps(box, part));
          expect(covered, `label of ${edge.id} over ${n.id}`).toBe(false);
        }
      }
    },
  );

  it('keeps edge labels clear of visible node badges without leaking step badges across steps', () => {
    // Regression: examples/04 step 2 (--labels) previously hid "REJECTED" behind Aurora's "ABORTED" badge.
    const ex04 = readFileSync(
      resolve(__dirname, '../../../../../examples/04-enterprise-zero-trust-payment.dav'),
      'utf8',
    );
    const ex04Doc = parse(ex04).document;
    const ex04Layout = computeLayout(ex04Doc);
    const ex04Step2 = resolveView(ex04Doc, ex04Layout, 1, { showLabels: true });
    const ex04Badges = ex04Step2.nodes.flatMap(badgeArea);
    expect(ex04Badges.length).toBeGreaterThan(0);
    for (const e of ex04Step2.edges) {
      if (!e.label || !e.labelAt) continue;
      const box = edgeLabelArea(e.label, e.labelAt);
      for (const badge of ex04Badges) {
        expect(rectOverlaps(box, badge), `${e.id} "${e.label}" overlaps badge`).toBe(false);
      }
    }

    // Step-local badges apply only to their own view (never baked into the shared RailRouter) and
    // hidden nodes' badges never displace labels; views without badges keep identical label spots.
    const baseDsl = [
      'node a "Service A"',
      'node b "Service B"',
      'step "With badge" {',
      '  state b [badge: "ABORTED LONG BADGE"]',
      '  animate a --> b : "UPDATE REJECTED STATUS"',
      '}',
      'step "Without badge" {',
      '  animate a --> b : "UPDATE REJECTED STATUS"',
      '}',
    ].join('\n');
    const hiddenBadgeDsl = [
      'node a "Service A"',
      'node b "Service B"',
      'node h "Hidden" [visible: false, badge: "HIDDEN BADGE"]',
      'step "With badge" {',
      '  state b [badge: "ABORTED LONG BADGE"]',
      '  animate a --> b : "UPDATE REJECTED STATUS"',
      '}',
      'step "Without badge" {',
      '  animate a --> b : "UPDATE REJECTED STATUS"',
      '}',
    ].join('\n');
    const doc = parse(baseDsl).document;
    const layout = computeLayout(doc);
    // Resolve step 0 first (with badge), then step 1 (without badge) on the same shared layout.
    const withBadge = resolveView(doc, layout, 0, { showLabels: true });
    const withoutBadge = resolveView(doc, layout, 1, { showLabels: true });
    const freshWithout = resolveView(doc, computeLayout(doc), 1, { showLabels: true });

    const edgeWith = withBadge.edges.find((e) => e.id === 'a->b');
    const bBadges = withBadge.nodes.flatMap(badgeArea);
    expect(edgeWith?.labelAt).toBeDefined();
    expect(bBadges).toHaveLength(1);
    if (edgeWith?.label && edgeWith.labelAt && bBadges[0]) {
      expect(rectOverlaps(edgeLabelArea(edgeWith.label, edgeWith.labelAt), bBadges[0])).toBe(false);
    }
    // Step 1 on the shared router matches a fresh layout with no badge history.
    expect(withoutBadge.edges.find((e) => e.id === 'a->b')?.labelAt).toEqual(
      freshWithout.edges.find((e) => e.id === 'a->b')?.labelAt,
    );

    // Hidden node with a badge placed right over the label area has no effect when not visible.
    const hiddenDoc = parse(hiddenBadgeDsl).document;
    const bRect = layout.nodes.b;
    if (!bRect) throw new Error('missing node b rect');
    const hiddenLayout = {
      nodes: { ...layout.nodes, h: bRect },
      groups: layout.groups,
    };
    const hiddenView = resolveView(hiddenDoc, hiddenLayout, 1, { showLabels: true });
    expect(hiddenView.edges.find((e) => e.id === 'a->b')?.labelAt).toEqual(
      withoutBadge.edges.find((e) => e.id === 'a->b')?.labelAt,
    );
  });

  it('keeps other edge labels clear of animate self-loop labels in examples/07 overview', () => {
    const ex07 = readFileSync(
      resolve(__dirname, '../../../../../examples/07-dynamic-architect-viewer.dav'),
      'utf8',
    );
    const doc = parse(ex07).document;
    const layout = computeLayout(doc);
    const overview = resolveView(doc, layout, null, { showLabels: true });
    const loop = overview.edges.find((e) => e.id === 'player->player');
    const exporter = overview.edges.find((e) => e.id === 'player->exporter');
    expect(loop?.label && loop.labelAt).toBeTruthy();
    expect(exporter?.label && exporter.labelAt).toBeTruthy();
    if (loop?.label && loop.labelAt && exporter?.label && exporter.labelAt) {
      expect(
        rectOverlaps(
          edgeLabelArea(loop.label, loop.labelAt),
          edgeLabelArea(exporter.label, exporter.labelAt),
        ),
      ).toBe(false);
    }
    const loopBoxes = overview.edges
      .filter((e) => e.from === e.to && e.label && e.labelAt)
      .map((e) => edgeLabelArea(e.label as string, e.labelAt as NonNullable<typeof e.labelAt>));
    expect(loopBoxes.length).toBeGreaterThan(0);
    for (const e of overview.edges) {
      if (e.from === e.to || !e.label || !e.labelAt) continue;
      const box = edgeLabelArea(e.label, e.labelAt);
      for (const loopBox of loopBoxes) {
        expect(rectOverlaps(box, loopBox), `${e.id} "${e.label}" overlaps self-loop label`).toBe(
          false,
        );
      }
    }
  });

  it('avoids animate self-loop labels without leaking obstacles across steps', () => {
    const dsl = [
      'group g "Zone" {',
      '  node a "Worker"',
      '  node m "Middle"',
      '  node b "Target"',
      '}',
      'step "With animate self-loop" {',
      '  animate a --> m',
      '  animate a --> a : "Phase / Parallel"',
      '  animate a --> b : "Competing label"',
      '}',
      'step "Without self-loop" {',
      '  animate a --> m',
      '  animate a --> b : "Competing label"',
      '}',
    ].join('\n');
    const doc = parse(dsl).document;
    const layout = {
      nodes: {
        a: { x: 40, y: 120, width: 176, height: 112 },
        m: { x: 250, y: 120, width: 176, height: 112 },
        b: { x: 460, y: 120, width: 176, height: 112 },
      },
      groups: {
        g: { x: 20, y: 40, width: 636, height: 212 },
      },
    };
    const withLoop = resolveView(doc, layout, 0, { showLabels: true });
    const withoutLoop = resolveView(doc, layout, 1, { showLabels: true });
    const freshWithoutLoop = resolveView(doc, { ...layout }, 1, { showLabels: true });

    const loop = withLoop.edges.find((e) => e.id === 'a->a');
    const otherWith = withLoop.edges.find((e) => e.id === 'a->b');
    const otherWithout = withoutLoop.edges.find((e) => e.id === 'a->b');
    expect(loop?.label && loop.labelAt).toBeTruthy();
    expect(otherWith?.label && otherWith.labelAt).toBeTruthy();
    expect(otherWithout?.label && otherWithout.labelAt).toBeTruthy();
    if (
      loop?.label &&
      loop.labelAt &&
      otherWith?.label &&
      otherWith.labelAt &&
      otherWithout?.label &&
      otherWithout.labelAt
    ) {
      const loopBox = edgeLabelArea(loop.label, loop.labelAt);
      // Without the self-loop label, `a->b`'s label competes for the same spot above `a`'s loop.
      expect(rectOverlaps(edgeLabelArea(otherWithout.label, otherWithout.labelAt), loopBox)).toBe(
        true,
      );
      // With the animate self-loop label present, `a->b`'s label moves clear of it.
      expect(rectOverlaps(edgeLabelArea(otherWith.label, otherWith.labelAt), loopBox)).toBe(false);
      // Shared layout resolution for step 1 is unaffected by step 0's animate self-loop label.
      expect(otherWithout.labelAt).toEqual(
        freshWithoutLoop.edges.find((e) => e.id === 'a->b')?.labelAt,
      );
    }
  });

  it('keeps identical label coordinates for labels-off views and diagrams without self-loops', () => {
    const withAnimateLoop = [
      'group g "Zone" {',
      '  node a "Worker"',
      '  node m "Middle"',
      '  node b "Target"',
      '}',
      'step "Run" {',
      '  animate a --> m',
      '  animate a --> a : "Phase / Parallel"',
      '  static a --> b : "Competing label"',
      '  animate a --> b',
      '}',
    ].join('\n');
    const withoutAnimateLoopLabel = [
      'group g "Zone" {',
      '  node a "Worker"',
      '  node m "Middle"',
      '  node b "Target"',
      '}',
      'step "Run" {',
      '  animate a --> m',
      '  animate a --> a',
      '  static a --> b : "Competing label"',
      '  animate a --> b',
      '}',
    ].join('\n');
    const layout = {
      nodes: {
        a: { x: 40, y: 120, width: 176, height: 112 },
        m: { x: 250, y: 120, width: 176, height: 112 },
        b: { x: 460, y: 120, width: 176, height: 112 },
      },
      groups: {
        g: { x: 20, y: 40, width: 636, height: 212 },
      },
    };
    const docA = parse(withAnimateLoop).document;
    const docB = parse(withoutAnimateLoopLabel).document;
    // Resolve with showLabels: true first (which moves `a->b` clear of `a->a`'s animate label),
    // then verify labels-off still places `a->b` identically to having no animate self-loop label.
    const labelsOnA = resolveView(docA, layout, 0, { showLabels: true });
    const labelsOffA = resolveView(docA, layout, 0);
    const labelsOffB = resolveView(docB, layout, 0);
    expect(labelsOffA.edges.find((e) => e.id === 'a->b')?.labelAt).not.toEqual(
      labelsOnA.edges.find((e) => e.id === 'a->b')?.labelAt,
    );
    expect(labelsOffA.edges.find((e) => e.id === 'a->b')?.labelAt).toEqual(
      labelsOffB.edges.find((e) => e.id === 'a->b')?.labelAt,
    );

    // Diagrams without self-loops place labels at the exact same coordinates.
    const noLoops = parse(
      [
        'node a "Client"',
        'node b "Server"',
        'step "Call" {',
        '  static a --> b : "HTTPS"',
        '}',
      ].join('\n'),
    ).document;
    const twoNodeLayout = {
      nodes: {
        a: { x: 40, y: 100, width: 176, height: 112 },
        b: { x: 360, y: 100, width: 176, height: 112 },
      },
      groups: {},
    };
    const offView = resolveView(noLoops, twoNodeLayout, 0);
    const onView = resolveView(noLoops, twoNodeLayout, 0, { showLabels: true });
    const labelAt = offView.edges.find((e) => e.id === 'a->b')?.labelAt;
    expect(labelAt).toEqual({ x: 288, y: 143, anchor: 'middle' });
    expect(onView.edges.find((e) => e.id === 'a->b')?.labelAt).toEqual(labelAt);
  });
});
