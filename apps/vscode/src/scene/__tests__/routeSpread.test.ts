import { describe, expect, it } from 'vitest';
import type { RouteEdge, RouteNode } from '../route';
import type { Grid } from '../routeGrid';
import { spreadPaths } from '../routeSpread';

/** A grid of crossings 100 apart, ten by ten: crossing `y * 10 + x` stands at (100x, 100y). */
const W = 10;
const grid = {
  W,
  xs: Array.from({ length: W }, (_, i) => i * 100),
  ys: Array.from({ length: W }, (_, i) => i * 100),
} as unknown as Grid;
const at = (x: number, y: number) => y * W + x;
/** The crossings from one to the next, straight along a row or a column. */
const run = (...corners: Array<[number, number]>): number[] => {
  const path = [at(...(corners[0] as [number, number]))];
  for (let k = 1; k < corners.length; k++) {
    const [x0, y0] = corners[k - 1] as [number, number];
    const [x1, y1] = corners[k] as [number, number];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 1; s <= steps; s++) {
      path.push(at(x0 + Math.sign(x1 - x0) * s, y0 + Math.sign(y1 - y0) * s));
    }
  }
  return path;
};
/** A small node whose station is on a crossing. */
const node = (x: number, y: number): RouteNode => ({
  station: { x: x * 100 - 22, y: y * 100 - 22, width: 44, height: 44 },
  area: { x: x * 100 - 22, y: y * 100 - 22, width: 44, height: 44 },
  badge: { x: x * 100 - 22, y: y * 100 - 50, width: 44, height: 20 },
});
const edge = (
  id: string,
  from: number,
  to: number,
  opts?: { style?: 'solid' | 'dashed'; bothWays?: boolean },
): RouteEdge => ({
  id,
  from,
  to,
  home: new Set(),
  ...(opts?.style ? { style: opts.style } : {}),
  ...(opts?.bothWays ? { bothWays: true } : {}),
});

describe('rails that share a line', () => {
  it('keep a rail from elsewhere outside the bundle of rails that leave one node', () => {
    // `s` sends one rail level to `l` and one that turns down to `r` half way. The rail from
    // `l` to `a` comes back along the same line and turns down further on: it crosses the
    // rail to `r` whichever side it takes, and must not take the one between the two rails of
    // `s`, on which it would run inside their bundle.
    const nodes = [node(0, 3), node(9, 3), node(6, 6), node(3, 8)];
    const edges = [edge('sl', 0, 1), edge('sr', 0, 2), edge('la', 1, 3)];
    const paths = new Map([
      ['sl', run([0, 3], [9, 3])],
      ['sr', run([0, 3], [6, 3], [6, 6])],
      ['la', run([9, 3], [3, 3], [3, 8])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const levelAt = (id: string) => rails.get(id)?.points[0]?.y as number;
    const lsl = levelAt('sl');
    const lsr = levelAt('sr');
    // The rail to `a` stays level until it turns down at its second point.
    const lla = rails.get('la')?.points[1]?.y as number;
    expect(lsl).toBeLessThan(lsr);
    expect(lla).toBeGreaterThan(lsr);
  });
});

describe('a rail into a node and a rail out of the same side of it', () => {
  // `a` leads down into `n`, and `n` leads up out of its top again and over to `b`: a track apart,
  // the rail to `b` starts beside the arrowhead of the rail from `a` and runs on alongside it, and
  // the two read as one line from `a` to `b` that passes `n`.
  const nodes = [node(3, 0), node(3, 6), node(8, 2)];
  const paths = new Map([
    ['an', run([3, 0], [3, 6])],
    ['nb', run([3, 6], [3, 2], [8, 2])],
  ]);
  const endsAt = (rails: ReturnType<typeof spreadPaths>) => {
    const into = rails.get('an')?.points.at(-1)?.x as number;
    const out = rails.get('nb')?.points[0]?.x as number;
    return Math.abs(into - out);
  };

  it('stand two tracks apart, so that the arrowhead of the first stands clear of the second', () => {
    const rails = spreadPaths(paths, grid, [edge('an', 0, 1), edge('nb', 1, 2)], nodes);
    expect(endsAt(rails)).toBeCloseTo(20, 5);
  });

  it("stand an arrowhead's width apart where they are drawn unlike, or where the second has an arrowhead there too", () => {
    // they do not read as one line, but a track apart the arrowhead lies against the other line
    const dashed = spreadPaths(
      paths,
      grid,
      [edge('an', 0, 1), edge('nb', 1, 2, { style: 'dashed' })],
      nodes,
    );
    expect(endsAt(dashed)).toBeCloseTo(14, 5);
    const both = spreadPaths(
      paths,
      grid,
      [edge('an', 0, 1, { style: 'solid' }), edge('nb', 1, 2, { style: 'solid', bothWays: true })],
      nodes,
    );
    expect(endsAt(both)).toBeCloseTo(14, 5);
  });
});

describe('arrowheads on one side of a node', () => {
  // An arrowhead is 14 wide: a track (10) apart, two of them lie over each other, and one lies against
  // the line beside it.
  const nodes = [node(3, 0), node(3, 6), node(8, 2), node(8, 3), node(8, 4), node(0, 1)];
  const into = (rails: ReturnType<typeof spreadPaths>, ids: string[]) =>
    ids.map((id) => rails.get(id)?.points.at(-1)?.x as number).sort((a, b) => a - b);

  it("stand an arrowhead's width apart, drawn alike or not", () => {
    // (two one-way rails drawn alike into one node share a trunk, and one arrowhead)
    for (const opts of [{ style: 'dashed' }, { style: 'solid', bothWays: true }] as const) {
      const rails = spreadPaths(
        new Map([
          ['an', run([3, 0], [3, 6])],
          ['bn', run([8, 2], [3, 2], [3, 6])],
        ]),
        grid,
        [edge('an', 0, 1, { style: 'solid' }), edge('bn', 2, 1, opts)],
        nodes,
      );
      const [a, b] = into(rails, ['an', 'bn']) as [number, number];
      expect(b - a).toBeCloseTo(14, 5);
    }
  });

  it('stand side by side on the side of the station where there are three', () => {
    const rails = spreadPaths(
      new Map([
        ['an', run([3, 0], [3, 6])],
        ['bn', run([8, 2], [3, 2], [3, 6])],
        ['cn', run([0, 1], [3, 1], [3, 6])],
      ]),
      grid,
      [
        edge('an', 0, 1, { style: 'solid' }),
        edge('bn', 2, 1, { style: 'dashed' }),
        edge('cn', 5, 1, { style: 'solid', bothWays: true }),
      ],
      nodes,
    );
    const xs = into(rails, ['an', 'bn', 'cn']) as [number, number, number];
    expect(xs[1] - xs[0]).toBeCloseTo(14, 5);
    expect(xs[2] - xs[1]).toBeCloseTo(14, 5);
    // each arrowhead within the station, which is 44 across
    expect(xs[0] - 7).toBeGreaterThanOrEqual(300 - 22);
    expect(xs[2] + 7).toBeLessThanOrEqual(300 + 22);
  });

  it('share the side evenly where it holds no more of them side by side', () => {
    const rails = spreadPaths(
      new Map([
        ['an', run([3, 0], [3, 6])],
        ['bn', run([8, 2], [3, 2], [3, 6])],
        ['cn', run([0, 1], [3, 1], [3, 6])],
        ['dn', run([8, 3], [3, 3], [3, 6])],
      ]),
      grid,
      [
        edge('an', 0, 1, { style: 'solid' }),
        edge('bn', 2, 1, { style: 'dashed' }),
        edge('cn', 5, 1, { style: 'solid', bothWays: true }),
        edge('dn', 3, 1, { style: 'solid', bothWays: true }),
      ],
      nodes,
    );
    const xs = into(rails, ['an', 'bn', 'cn', 'dn']);
    for (let i = 1; i < xs.length; i++) {
      expect((xs[i] as number) - (xs[i - 1] as number)).toBeCloseTo(28 / 3, 5);
    }
  });

  it('do not move two lines apart that only begin there', () => {
    const rails = spreadPaths(
      new Map([
        ['na', run([3, 6], [3, 0])],
        ['nb', run([3, 6], [3, 2], [8, 2])],
      ]),
      grid,
      [edge('na', 1, 0, { style: 'solid' }), edge('nb', 1, 2, { style: 'dashed' })],
      nodes,
    );
    const a = rails.get('na')?.points[0]?.x as number;
    const b = rails.get('nb')?.points[0]?.x as number;
    expect(Math.abs(a - b)).toBeCloseTo(10, 5);
  });

  it('keep a line that leaves beside two of them further off than they stand from each other', () => {
    // two arrowheads and a line out of the same side: the line out keeps the most room (`passesBy`)
    const rails = spreadPaths(
      new Map([
        ['an', run([3, 0], [3, 6])],
        ['cn', run([0, 1], [3, 1], [3, 6])],
        ['nb', run([3, 6], [3, 2], [8, 2])],
      ]),
      grid,
      [edge('an', 0, 1), edge('cn', 5, 1), edge('nb', 1, 2)],
      nodes,
    );
    const a = rails.get('an')?.points.at(-1)?.x as number;
    const c = rails.get('cn')?.points.at(-1)?.x as number;
    const out = rails.get('nb')?.points[0]?.x as number;
    expect(Math.abs(a - c)).toBeGreaterThanOrEqual(11);
    expect(Math.min(Math.abs(out - a), Math.abs(out - c))).toBeGreaterThanOrEqual(14);
  });

  describe('beside a shoulder of the station', () => {
    // Three arrowheads on top of `n`, and a wall beside their line on the left that leaves them 6 units
    // there: they stand from 6 left of the middle to 20 right of it, where the station (44 wide) ends.
    // And three arrowheads on its right side, the uppermost 14 above the middle: the one on top at 20
    // crosses it before either reaches the station (20 * 20 + 14 * 14 > 22 * 22).
    const beside = { x: 242, y: 250, width: 50, height: 300 };
    const all = [...nodes, node(8, 6), node(9, 9), node(9, 8)];
    const paths = new Map([
      ['an', run([3, 0], [3, 6])],
      ['bn', run([8, 2], [3, 2], [3, 6])],
      ['cn', run([0, 1], [3, 1], [3, 6])],
      ['en', run([8, 6], [3, 6])],
      ['fn', run([9, 9], [5, 9], [5, 6], [3, 6])],
      ['gn', run([9, 8], [6, 8], [6, 6], [3, 6])],
    ]);
    const ends = (right: 'solid' | 'dashed', walls = [beside]) => {
      const two = (id: string, from: number, style: 'solid' | 'dashed') =>
        edge(id, from, 1, { style, bothWays: true });
      const rails = spreadPaths(
        paths,
        grid,
        [
          two('an', 0, 'solid'),
          two('bn', 2, 'solid'),
          two('cn', 5, 'solid'),
          two('en', 6, right),
          two('fn', 7, right),
          two('gn', 8, right),
        ],
        all,
        [],
        walls,
      );
      const top = into(rails, ['an', 'bn', 'cn']).map((x) => x - 300) as [number, number, number];
      const side = ['en', 'fn', 'gn']
        .map((id) => (rails.get(id)?.points.at(-1)?.y as number) - 600)
        .sort((a, b) => a - b) as [number, number, number];
      const a = top[2];
      const b = -side[0];
      return { top, side, crossed: b > 0 && a * a + b * b > 22 * 22 };
    };

    it('cross no end of the next side drawn alike: that end gives way down its side, as far apart from the others as it stood', () => {
      // no gap can be cut so near their ends, and the two would read as joined
      const { top, side, crossed } = ends('solid');
      expect(crossed).toBe(false);
      expect(top[0]).toBeCloseTo(-6, 5);
      expect(top[2]).toBeCloseTo(20, 5);
      expect(side[0]).toBeGreaterThan(-9);
      expect(side[1] - side[0]).toBeCloseTo(14, 5);
      expect(side[2] - side[1]).toBeCloseTo(14, 5);
    });

    it('stay as they were, crossing, where no way leaves every end as far from the one beside it as it stood', () => {
      // a wall under the line of the right side: its ends have no room further down, and within the
      // shoulder an arrowhead would come to lie on the line beside it, and read as that line's
      const under = { x: 330, y: 616, width: 500, height: 40 };
      const { top, side, crossed } = ends('solid', [beside, under]);
      expect(crossed).toBe(true);
      expect(top[2]).toBeCloseTo(20, 5);
      expect(top[2] - top[1]).toBeCloseTo(13, 5);
      expect(side[0]).toBeCloseTo(-14, 5);
      expect(side[2]).toBeCloseTo(14, 5);
    });

    it('stay as they were where the ends of the next side are drawn otherwise', () => {
      const { top, side } = ends('dashed');
      expect(top[2]).toBeCloseTo(20, 5);
      expect(side[0]).toBeCloseTo(-14, 5);
    });
  });
});

describe('rails on two lines close together', () => {
  // As `grid`, with one more row 0.7 below the fourth: rows through two stations can stand
  // that near, and the rails on each are moved apart afterwards.
  const near = {
    W,
    xs: Array.from({ length: W }, (_, i) => i * 100),
    ys: [0, 100, 200, 300, 300.7, 400, 500, 600, 700, 800],
  } as unknown as Grid;

  it('put the rail that turns off nearer the station on the side it comes from', () => {
    // Both rails come down and turn right to `t`: `a` on the upper row at column 2, `b` on
    // the row just below at column 5. Kept in the order of their rows, `b` would come down
    // across `a`; above it, the two do not cross.
    const nodes = [node(2, 0), node(5, 0), node(9, 3)];
    const edges = [edge('a', 0, 2), edge('b', 1, 2)];
    const paths = new Map([
      ['a', run([2, 0], [2, 3], [9, 3])],
      ['b', run([5, 0], [5, 4], [9, 4])],
    ]);
    const rails = spreadPaths(paths, near, edges, nodes);
    const levelAt = (id: string) => rails.get(id)?.points[1]?.y as number;
    expect(levelAt('b')).toBeLessThan(levelAt('a'));
    // and an arrowhead's width apart: both end at `t`
    expect(levelAt('a') - levelAt('b')).toBeGreaterThanOrEqual(14 - 0.01);
  });

  it('does not put a rail before one it cannot stand before, nor through the station beside it', () => {
    // `a` runs level on the upper row and turns down at its left end, inside the run of `b` on the
    // row just below: to cross it nowhere else, `b` would stand above `a`. But a wall stands right
    // above `b` and a station right below both. Put in that order all the same, the two had no room,
    // and `a` was set 5 below where it stood: through the station.
    const below: RouteNode = {
      station: { x: 480, y: 302, width: 44, height: 44 },
      area: { x: 480, y: 302, width: 44, height: 44 },
      badge: { x: 480, y: 280, width: 44, height: 20 },
    };
    const nodes = [node(9, 3), node(2, 6), node(0, 4), node(9, 4), below];
    const edges = [edge('a', 0, 1, { style: 'solid' }), edge('b', 2, 3, { style: 'dashed' })];
    const paths = new Map([
      ['a', run([9, 3], [2, 3], [2, 6])],
      ['b', run([0, 4], [9, 4])],
    ]);
    const walls = [{ x: 20, y: 280, width: 100, height: 19.7 }];
    const rails = spreadPaths(paths, near, edges, nodes, [], walls);
    const a = rails.get('a')?.points[0]?.y as number;
    const b = rails.get('b')?.points[0]?.y as number;
    expect(a).toBeLessThanOrEqual(300 + 0.001);
    expect(b).toBeLessThanOrEqual(300.7 + 0.001);
    expect(b - a).toBeGreaterThanOrEqual(4.1 - 0.01);
  });

  it('keeps a collapsed trunk together as one atomic unit when separating nearby grid lines', () => {
    // Two dashed fan-in rails share `to: 2` on row 3 (`y = 300`), while an unrelated solid rail
    // runs on the nearby row `y = 300.7`. `separate` must shift the collapsed trunk atomically so
    // the two trunk members stay at identical y and remain >= 7px from the unrelated rail.
    const nodes = [node(1, 0), node(3, 0), node(9, 3), node(0, 4), node(9, 4)];
    const edges = [
      edge('d1', 0, 2, { style: 'dashed' }),
      edge('d2', 1, 2, { style: 'dashed' }),
      edge('u', 3, 4, { style: 'solid' }),
    ];
    const paths = new Map([
      ['d1', run([1, 0], [1, 3], [9, 3])],
      ['d2', run([3, 0], [3, 3], [9, 3])],
      ['u', run([0, 4], [9, 4])],
    ]);
    const rails = spreadPaths(paths, near, edges, nodes);
    const yD1 = rails.get('d1')?.points[1]?.y as number;
    const yD2 = rails.get('d2')?.points[1]?.y as number;
    const yU = rails.get('u')?.points[0]?.y as number;
    expect(Math.abs(yD1 - yD2)).toBeLessThan(0.001);
    expect(Math.abs(yU - yD1)).toBeGreaterThanOrEqual(7 - 0.01);
  });

  it('sets them apart where they run beside each other as drawn, corner to corner', () => {
    // On the column 0.7 right of the fourth: `a` leaves `p` beside the arrowhead of `x` and turns up
    // where `x` comes down, and `b` comes up from below and turns off right at that row. On the grid
    // the two upright stretches only meet end to end, but `a`'s level lane stands 10 below the row,
    // its arrowhead's width from `x`: drawn, its corner lies below `b`'s, and the two corners hooked
    // into each other 4.3 apart.
    const nearCols = {
      W: 11,
      xs: [0, 100, 200, 300, 300.7, 400, 500, 600, 700, 800, 900],
      ys: Array.from({ length: 10 }, (_, i) => i * 100),
    } as unknown as Grid;
    const colAt = (x: number, y: number) => y * 11 + x;
    const colRun = (...corners: Array<[number, number]>): number[] => {
      const path = [colAt(...(corners[0] as [number, number]))];
      for (let k = 1; k < corners.length; k++) {
        const [x0, y0] = corners[k - 1] as [number, number];
        const [x1, y1] = corners[k] as [number, number];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let s = 1; s <= steps; s++) {
          path.push(colAt(x0 + Math.sign(x1 - x0) * s, y0 + Math.sign(y1 - y0) * s));
        }
      }
      return path;
    };
    const station = (cx: number, cy: number): RouteNode => ({
      station: { x: cx - 22, y: cy - 22, width: 44, height: 44 },
      area: { x: cx - 22, y: cy - 22, width: 44, height: 44 },
      badge: { x: cx - 22, y: cy - 50, width: 44, height: 20 },
    });
    const nodes = [
      station(200, 400),
      station(300, 0),
      station(900, 100),
      station(300.7, 800),
      station(900, 400),
    ];
    const edges = [
      edge('x', 1, 0, { style: 'dashed' }),
      edge('a', 0, 2, { style: 'dashed' }),
      edge('b', 3, 4, { style: 'dashed' }),
    ];
    const paths = new Map([
      ['x', colRun([3, 0], [3, 4], [2, 4])],
      ['a', colRun([2, 4], [3, 4], [3, 1], [10, 1])],
      ['b', colRun([4, 8], [4, 4], [10, 4])],
    ]);
    const rails = spreadPaths(paths, nearCols, edges, nodes);
    const a = rails.get('a')?.points ?? [];
    const b = rails.get('b')?.points ?? [];
    // `a` runs up from its corner below `b`'s, so the two run beside each other there
    expect(a[1]?.y as number).toBeGreaterThan(b[1]?.y as number);
    expect(Math.abs((a[1]?.x as number) - (b[1]?.x as number))).toBeGreaterThanOrEqual(10 - 0.01);
  });

  it('moves them apart away from the name of a node beside them, not over it', () => {
    // Two unrelated rails on the two rows, and the name of a node that begins 4 below the upper row.
    // Set 10 apart around where they stood, the lower rail would run 1.35 inside the name.
    const named: RouteNode = {
      ...node(5, 6),
      labelArea: { x: 440, y: 304, width: 120, height: 30 },
    };
    const nodes = [node(0, 3), node(9, 3), node(0, 4), node(9, 4), named];
    const edges = [edge('a', 0, 1, { style: 'solid' }), edge('b', 2, 3, { style: 'dashed' })];
    const paths = new Map([
      ['a', run([0, 3], [9, 3])],
      ['b', run([0, 4], [9, 4])],
    ]);
    const rails = spreadPaths(paths, near, edges, nodes);
    const ys = ['a', 'b'].map((id) => rails.get(id)?.points[0]?.y as number);
    // both stay 2 or more above the name, and 10 apart
    expect(Math.max(...ys)).toBeLessThanOrEqual(302 + 0.001);
    expect(Math.abs((ys[0] as number) - (ys[1] as number))).toBeGreaterThanOrEqual(10 - 0.01);
  });
});

describe('shared-endpoint same-style trunk bundling', () => {
  it('merges same-style fan-out and fan-in rails onto one trunk while keeping solid and dashed separate', () => {
    // Hub 0 fans out solid to 1 & 2, and dashed to 3 & 4 along row 3 (`y = 300`).
    const nodes = [node(0, 3), node(3, 0), node(5, 0), node(7, 0), node(9, 0)];
    const edges = [
      edge('s1', 0, 1, { style: 'solid' }),
      edge('s2', 0, 2, { style: 'solid' }),
      edge('d1', 0, 3, { style: 'dashed' }),
      edge('d2', 0, 4, { style: 'dashed' }),
    ];
    const paths = new Map([
      ['s1', run([0, 3], [3, 3], [3, 0])],
      ['s2', run([0, 3], [5, 3], [5, 0])],
      ['d1', run([0, 3], [7, 3], [7, 0])],
      ['d2', run([0, 3], [9, 3], [9, 0])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const yOf = (id: string) => rails.get(id)?.points[0]?.y as number;

    // Solid trunk merges; dashed trunk merges; solid NEVER merges onto dashed.
    expect(Math.abs(yOf('s1') - yOf('s2'))).toBeLessThan(0.001);
    expect(Math.abs(yOf('d1') - yOf('d2'))).toBeLessThan(0.001);
    expect(Math.abs(yOf('s1') - yOf('d1'))).toBeGreaterThanOrEqual(7 - 0.01);
    // Bundled trunk stretches are marked `shared: true` so labels avoid the shared trunk.
    expect(rails.get('s1')?.shared[0]).toBe(true);
    expect(rails.get('d1')?.shared[0]).toBe(true);
  });

  it('never merges unrelated rails or transitively links disjoint endpoints across a shared middle edge', () => {
    // `a -> c` (0->2) and `a -> d` (0->3) share `from: 0`; `b -> c` (1->2) shares `to: 2` with `a -> c`,
    // while `b -> c` and `a -> d` share NO endpoint and must NEVER be placed on the same trunk.
    const nodes = [node(0, 3), node(1, 0), node(7, 3), node(9, 0), node(0, 6), node(9, 6)];
    const edges = [
      edge('ac', 0, 2, { style: 'dashed' }),
      edge('ad', 0, 3, { style: 'dashed' }),
      edge('bc', 1, 2, { style: 'dashed' }),
      edge('xy', 4, 5, { style: 'dashed' }),
    ];
    const paths = new Map([
      ['ac', run([0, 3], [7, 3])],
      ['ad', run([0, 3], [9, 3], [9, 0])],
      ['bc', run([1, 0], [1, 3], [7, 3])],
      ['xy', run([0, 6], [0, 3], [9, 3], [9, 6])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const trunkY = (id: string) => {
      const pts = rails.get(id)?.points ?? [];
      return pts.find((_, i) => i + 1 < pts.length && pts[i]?.y === pts[i + 1]?.y)?.y as number;
    };

    // Unrelated `xy` never merges with any other edge.
    for (const other of ['ac', 'ad', 'bc']) {
      expect(Math.abs(trunkY('xy') - trunkY(other))).toBeGreaterThanOrEqual(3.5);
    }
    // `ad` and `bc` share NO endpoint, so they must stay on distinct tracks (no transitive merge!).
    expect(Math.abs(trunkY('ad') - trunkY('bc'))).toBeGreaterThanOrEqual(3.5);
  });

  it('does not merge two hub branches across an intervening rail that sits between their turn directions', () => {
    // Hub 0 at (5, 3) sends `left` down then left and `right` down then right, while `mid`
    // comes straight up column 5 from (5, 9) into hub 0. Merging `left` and `right` would force
    // one to cross `mid`, so `mid` stays between them (`xLeft < xMid < xRight`).
    const nodes = [node(5, 3), node(1, 5), node(9, 5), node(5, 9)];
    const edges = [
      edge('left', 0, 1, { style: 'solid' }),
      edge('right', 0, 2, { style: 'solid' }),
      edge('mid', 3, 0, { style: 'solid' }),
    ];
    const paths = new Map([
      ['left', run([5, 3], [5, 5], [1, 5])],
      ['right', run([5, 3], [5, 5], [9, 5])],
      ['mid', run([5, 9], [5, 3])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const xLeft = rails.get('left')?.points[0]?.x as number;
    const xRight = rails.get('right')?.points[0]?.x as number;
    const xMid = rails.get('mid')?.points[0]?.x as number;
    expect(xLeft).toBeLessThan(xMid);
    expect(xMid).toBeLessThan(xRight);
  });

  it('keeps a bidirectional rail (B<->H) off the trunk of a one-way rail on its hub H, incoming (A-->H) or outgoing (H-->A)', () => {
    // Incoming case: A (0) --> H (2) and B (1) <-> H (2) both place an arrowhead onto H (row 3), but
    // B's arrowhead at its own end would make A read as joined to B: they stay separate.
    const inNodes = [node(0, 0), node(2, 0), node(7, 3)];
    const inEdges = [
      edge('uni', 0, 2, { style: 'solid' }),
      edge('bi', 1, 2, { style: 'solid', bothWays: true }),
    ];
    const inPaths = new Map([
      ['uni', run([0, 0], [0, 3], [7, 3])],
      ['bi', run([2, 0], [2, 3], [7, 3])],
    ]);
    const inRails = spreadPaths(inPaths, grid, inEdges, inNodes);
    const inYUni = inRails.get('uni')?.points[2]?.y as number;
    const inYBi = inRails.get('bi')?.points[2]?.y as number;
    expect(Math.abs(inYUni - inYBi)).toBeGreaterThanOrEqual(7 - 0.01);

    // Outgoing case: H (0) --> A (1) has NO arrowhead at H, while H (0) <-> B (2) HAS an arrowhead at H.
    // Merging them would misread H-->A as bidirectional, so they must stay separate.
    const outNodes = [node(0, 3), node(5, 0), node(7, 0)];
    const outEdges = [
      edge('outUni', 0, 1, { style: 'solid' }),
      edge('outBi', 0, 2, { style: 'solid', bothWays: true }),
    ];
    const outPaths = new Map([
      ['outUni', run([0, 3], [5, 3], [5, 0])],
      ['outBi', run([0, 3], [7, 3], [7, 0])],
    ]);
    const outRails = spreadPaths(outPaths, grid, outEdges, outNodes);
    const outYUni = outRails.get('outUni')?.points[0]?.y as number;
    const outYBi = outRails.get('outBi')?.points[0]?.y as number;
    expect(Math.abs(outYUni - outYBi)).toBeGreaterThanOrEqual(7 - 0.01);

    // So with the bidirectional endpoints in reversed order (A-->H + H<->B).
    const revEdges = [
      edge('uni', 0, 2, { style: 'solid' }),
      edge('revBi', 2, 1, { style: 'solid', bothWays: true }),
    ];
    const revPaths = new Map([
      ['uni', run([0, 0], [0, 3], [7, 3])],
      ['revBi', run([7, 3], [2, 3], [2, 0])],
    ]);
    const revRails = spreadPaths(revPaths, grid, revEdges, inNodes);
    expect(
      Math.abs(
        (revRails.get('uni')?.points[2]?.y as number) -
          (revRails.get('revBi')?.points[0]?.y as number),
      ),
    ).toBeGreaterThanOrEqual(7 - 0.01);
  });

  it('keeps left/right branches separated across an already-claimed dual-pool bidirectional rail', () => {
    // H1=(5,3), H2=(5,9), A=(1,5), B=(9,5), C=(1,7), D=(9,7), E=(1,8)
    const nodes = [
      node(5, 3),
      node(5, 9),
      node(1, 5),
      node(9, 5),
      node(1, 7),
      node(9, 7),
      node(1, 8),
    ];
    const edges = [
      edge('L', 2, 0, { style: 'solid' }),
      edge('R', 3, 0, { style: 'solid' }),
      edge('MID', 0, 1, { style: 'solid', bothWays: true }),
      edge('M1', 4, 1, { style: 'solid' }),
      edge('M2', 5, 1, { style: 'solid' }),
      edge('M3', 6, 1, { style: 'solid' }),
    ];
    const paths = new Map([
      ['L', run([1, 5], [5, 5], [5, 3])],
      ['R', run([9, 5], [5, 5], [5, 3])],
      ['MID', run([5, 3], [5, 9])],
      ['M1', run([1, 7], [5, 7], [5, 9])],
      ['M2', run([9, 7], [5, 7], [5, 9])],
      ['M3', run([1, 8], [5, 8], [5, 9])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const xL = rails.get('L')?.points[1]?.x as number;
    const xMid = rails.get('MID')?.points[0]?.x as number;
    const xR = rails.get('R')?.points[1]?.x as number;
    expect(xL).toBeLessThan(xMid);
    expect(xMid).toBeLessThan(xR);
  });

  it('does not merge opposite-heading loops on a shared non-hub corridor', () => {
    const nodes = [node(8, 2), node(2, 2), node(5, 6)];
    const edges = [
      edge('e1', 0, 2, { style: 'solid' }),
      edge('e2', 1, 2, { style: 'solid', bothWays: true }),
    ];
    const paths = new Map([
      ['e1', run([8, 2], [3, 2], [3, 6], [5, 6])],
      ['e2', run([2, 2], [7, 2], [7, 6], [5, 6])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const y1 = rails.get('e1')?.points[0]?.y as number;
    const y2 = rails.get('e2')?.points[0]?.y as number;
    expect(Math.abs(y1 - y2)).toBeGreaterThanOrEqual(7 - 0.01);
  });

  it('keeps spread rails on an off-center port clear of overhead walls and inside the station outline', () => {
    // Node 0 centered at (200, 300) has station x in [178, 222]. An overhead wall occupies
    // x in [100, 207], y in [220, 250]. Two different-style rails leave Node 0 upwards on an
    // off-center grid line at x = 211: spreading must keep both clear of the wall (>= 209) and
    // strictly inside the station arc (<= 220).
    const offGrid = {
      W: 6,
      xs: [0, 100, 200, 211, 400, 500],
      ys: [0, 100, 200, 300, 400, 500],
    } as unknown as Grid;
    const offAt = (x: number, y: number) => y * 6 + x;
    const nodes: RouteNode[] = [
      {
        station: { x: 178, y: 278, width: 44, height: 44 },
        area: { x: 170, y: 270, width: 60, height: 80 },
        badge: { x: 178, y: 250, width: 44, height: 20 },
      },
      {
        station: { x: 378, y: 78, width: 44, height: 44 },
        area: { x: 370, y: 70, width: 60, height: 80 },
        badge: { x: 378, y: 50, width: 44, height: 20 },
      },
      {
        station: { x: 478, y: 178, width: 44, height: 44 },
        area: { x: 470, y: 170, width: 60, height: 80 },
        badge: { x: 478, y: 150, width: 44, height: 20 },
      },
    ];
    const edges = [
      edge('solid', 0, 1, { style: 'solid' }),
      edge('dashed', 0, 2, { style: 'dashed' }),
    ];
    const paths = new Map([
      ['solid', [offAt(3, 3), offAt(3, 2), offAt(3, 1), offAt(4, 1)]],
      ['dashed', [offAt(3, 3), offAt(3, 2), offAt(5, 2)]],
    ]);
    const walls = [{ x: 100, y: 220, width: 107, height: 30 }];
    const rails = spreadPaths(paths, offGrid, edges, nodes, [], walls);
    for (const id of ['solid', 'dashed']) {
      const start = rails.get(id)?.points[0];
      expect(start).toBeDefined();
      expect(start?.x).toBeGreaterThanOrEqual(209 - 0.01);
      expect(start?.x).toBeLessThanOrEqual(220 + 0.01);
      // Must land on the top circular arc (well above center y = 300), not detached at y = 298.
      expect(start?.y).toBeLessThan(292);
    }
  });

  it('does not dilute a strong trunk ordering preference with a weak tie from a sibling member', () => {
    // Dashed trunk `U = [a->d (inner UP both ends: strong -2), a->e (UP then DOWN: weak +0.1)]`
    // runs along row 3 beside solid `b->d` (outer UP at x=1 and x=9).
    // Averaging `-1` and `+0.1` once dropped `|w|` to `0.45 < WEAK`, allowing `keepBundles` or ties
    // to flip `U` below `b->d`; keeping strong preferences separate ensures `U` stays above `b->d`.
    const nodes = [node(3, 1), node(1, 2), node(9, 1), node(7, 6), node(0, 2)];
    const edges = [
      edge('ad', 0, 2, { style: 'dashed' }),
      edge('ae', 0, 3, { style: 'dashed' }),
      edge('bd', 1, 2, { style: 'solid' }),
      edge('ob', 4, 1, { style: 'solid' }),
    ];
    const paths = new Map([
      ['ad', run([3, 1], [3, 3], [8, 3], [8, 1], [9, 1])],
      ['ae', run([3, 1], [3, 3], [7, 3], [7, 6])],
      ['bd', run([1, 2], [1, 3], [8, 3], [8, 1], [9, 1])],
      ['ob', run([0, 2], [0, 3], [9, 3], [9, 6])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const yAd = rails.get('ad')?.points[2]?.y as number;
    const yBd = rails.get('bd')?.points[2]?.y as number;
    expect(yAd).toBeLessThan(yBd);
  });

  it('uses shifted perpendicular endpoints in separate() so nested trunks do not flip into a double-crossing', () => {
    // Mirrors `ultra-complex-architecture.dav`'s `dlq` corridor:
    // Row 3 (`y = 300`) carries `u1` (`a->d`: UP at col 2, UP at col 7) and `u2` (`a->e`: UP at
    // col 2, DOWN at col 6), merged into one dashed trunk; row 4 (`y = 304`, < GAP apart) carries
    // solid `outer` (`b->d`: UP at col 2, UP at col 7). Because `u1/u2` turn off earlier on col 2
    // and col 7, `spread()` shifts them strictly inside `outer` on both vertical columns.
    // `separate()` must read those shifted endpoints and keep `u1/u2` above `outer` (0 crossings
    // between `u1` and `outer`).
    const closeGrid = {
      W: 10,
      xs: Array.from({ length: 10 }, (_, i) => i * 100),
      ys: [0, 100, 200, 300, 304, 500, 600, 700, 800, 900],
    } as unknown as Grid;
    const closeAt = (x: number, y: number) => y * 10 + x;
    const closeRun = (...corners: Array<[number, number]>): number[] => {
      const path = [closeAt(...(corners[0] as [number, number]))];
      for (let k = 1; k < corners.length; k++) {
        const [x0, y0] = corners[k - 1] as [number, number];
        const [x1, y1] = corners[k] as [number, number];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let s = 1; s <= steps; s++) {
          path.push(closeAt(x0 + Math.sign(x1 - x0) * s, y0 + Math.sign(y1 - y0) * s));
        }
      }
      return path;
    };
    const nodes = [node(0, 1), node(0, 2), node(9, 2), node(6, 5)];
    const edges = [
      edge('u1', 0, 2, { style: 'dashed' }),
      edge('u2', 0, 3, { style: 'dashed' }),
      edge('outer', 1, 2, { style: 'solid' }),
    ];
    const paths = new Map([
      ['u1', closeRun([0, 1], [2, 1], [2, 3], [7, 3], [7, 2], [9, 2])],
      ['u2', closeRun([0, 1], [2, 1], [2, 3], [6, 3], [6, 5])],
      ['outer', closeRun([0, 2], [2, 2], [2, 4], [7, 4], [7, 2], [9, 2])],
    ]);
    const rails = spreadPaths(paths, closeGrid, edges, nodes);
    const yU1 = rails.get('u1')?.points[2]?.y as number;
    const yOuter = rails.get('outer')?.points[2]?.y as number;
    expect(yU1).toBeLessThan(yOuter);
  });

  it('orders nearby grid lines that turn toward opposite sides at the same endpoint without crossing', () => {
    // `goUp` sits on the lower near-row (`y = 300.7`) and turns UP at col 6; `goDown` sits on the
    // upper row (`y = 300`) and turns DOWN at the exact same col 6. `sideToTurnOff` must see the
    // matched-endpoint opposite turn and place `goUp` above `goDown`.
    const nearGrid = {
      W,
      xs: Array.from({ length: W }, (_, i) => i * 100),
      ys: [0, 100, 200, 300, 300.7, 400, 500, 600, 700, 800],
    } as unknown as Grid;
    const nodes = [node(0, 3), node(0, 4), node(6, 1), node(6, 6)];
    const edges = [edge('goDown', 0, 3), edge('goUp', 1, 2)];
    const paths = new Map([
      ['goDown', run([0, 3], [6, 3], [6, 6])],
      ['goUp', run([0, 4], [6, 4], [6, 1])],
    ]);
    const rails = spreadPaths(paths, nearGrid, edges, nodes);
    expect(rails.get('goUp')?.points[1]?.y as number).toBeLessThan(
      rails.get('goDown')?.points[1]?.y as number,
    );
  });

  it('does not merge pool members across an opposite-heading rail from the same pool', () => {
    // `a -> h` (0->2) and `b -> h` (1->2) travel right on row 3 (`y = 300`), turning from opposite
    // sides (UP vs DOWN). `c <-> h` (3<->2) is in the same `in:2` pool on row 3 but travels LEFT,
    // so it cannot merge with `{a->h, b->h}` and runs straight between them. `splitByStrictOther`
    // must treat `c <-> h` as a blocking rail and keep `a -> h` and `b -> h` on opposite sides of it.
    const nodes = [node(1, 0), node(1, 6), node(5, 3), node(9, 3)];
    const edges = [
      edge('ah', 0, 2, { style: 'solid' }),
      edge('bh', 1, 2, { style: 'solid' }),
      edge('ch', 3, 2, { style: 'solid', bothWays: true }),
    ];
    const paths = new Map([
      ['ah', run([1, 0], [1, 3], [5, 3])],
      ['bh', run([1, 6], [1, 3], [5, 3])],
      ['ch', run([9, 3], [0, 3], [0, 5], [5, 5], [5, 3])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const yAh = rails.get('ah')?.points[1]?.y as number;
    const yCh = rails.get('ch')?.points[0]?.y as number;
    const yBh = rails.get('bh')?.points[1]?.y as number;
    expect(yAh).toBeLessThan(yCh);
    expect(yCh).toBeLessThan(yBh);
  });

  it('lets a rail join the trunk at its target that another rail left its source on', () => {
    // `a` and `b` each lead to `x` and to `y`. `a -> x` runs straight along row 3, and `a -> y`
    // leaves `a` on it; `b -> y` runs straight along row 6, and `b -> x` leaves `b` on it. Each
    // straight rail so belongs to the trunk that leaves its source, and the rail that comes up
    // (or down) to its target has to join it there too: one arrowhead at `x`, one at `y`.
    const nodes = [node(1, 3), node(1, 6), node(8, 3), node(8, 6)];
    const edges = [
      edge('ax', 0, 2, { style: 'solid' }),
      edge('ay', 0, 3, { style: 'solid' }),
      edge('bx', 1, 2, { style: 'solid' }),
      edge('by', 1, 3, { style: 'solid' }),
    ];
    const paths = new Map([
      ['ax', run([1, 3], [8, 3])],
      ['ay', run([1, 3], [5, 3], [5, 6], [8, 6])],
      ['bx', run([1, 6], [5, 6], [5, 3], [8, 3])],
      ['by', run([1, 6], [8, 6])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const last = (id: string) => rails.get(id)?.points.at(-1)?.y as number;
    expect(Math.abs(last('ax') - last('bx'))).toBeLessThan(0.01);
    expect(Math.abs(last('ay') - last('by'))).toBeLessThan(0.01);
    // the two rails between the rows run side by side, each a rail of its own
    const across = (id: string) => rails.get(id)?.points[1]?.x as number;
    expect(Math.abs(across('ay') - across('bx'))).toBeGreaterThanOrEqual(7 - 0.01);
  });

  it('keeps a rail off a trunk where joining it would read as a connection that is not drawn', () => {
    // `a -> x` runs straight along row 3 and `a -> y` leaves it upwards at column 6. `b -> x`
    // comes up at column 3, before that branch: on one track with them it would read as if `b`
    // led to `y` as well.
    const nodes = [node(1, 3), node(8, 3), node(6, 1), node(3, 6)];
    const edges = [
      edge('ax', 0, 1, { style: 'solid' }),
      edge('ay', 0, 2, { style: 'solid' }),
      edge('bx', 3, 1, { style: 'solid' }),
    ];
    const paths = new Map([
      ['ax', run([1, 3], [8, 3])],
      ['ay', run([1, 3], [6, 3], [6, 1])],
      ['bx', run([3, 6], [3, 3], [8, 3])],
    ]);
    const rails = spreadPaths(paths, grid, edges, nodes);
    const last = (id: string) => rails.get(id)?.points.at(-1)?.y as number;
    expect(Math.abs(last('ax') - last('bx'))).toBeGreaterThanOrEqual(7 - 0.01);
  });

  it('joins a rail to a trunk only a clear way after the place where another rail left it', () => {
    // `a -> x` runs straight along row 3 and `a -> y` leaves it upwards. `b -> x` comes up onto
    // the row from below. At the column where `a -> y` leaves, the two corners would read as one
    // rail from `b` up to `y`; three columns further on, `b -> x` joins the trunk into `x`.
    const edges = [
      edge('ax', 0, 1, { style: 'solid' }),
      edge('ay', 0, 2, { style: 'solid' }),
      edge('bx', 3, 1, { style: 'solid' }),
    ];
    const gapAtX = (leaves: number, joins: number): number => {
      const nodes = [node(1, 3), node(8, 3), node(leaves, 1), node(joins, 6)];
      const paths = new Map([
        ['ax', run([1, 3], [8, 3])],
        ['ay', run([1, 3], [leaves, 3], [leaves, 1])],
        ['bx', run([joins, 6], [joins, 3], [8, 3])],
      ]);
      const rails = spreadPaths(paths, grid, edges, nodes);
      const last = (id: string) => rails.get(id)?.points.at(-1)?.y as number;
      return Math.abs(last('ax') - last('bx'));
    };
    expect(gapAtX(4, 4)).toBeGreaterThanOrEqual(7 - 0.01);
    expect(gapAtX(3, 6)).toBeLessThan(0.01);
  });

  it('keeps a chain of rails off one track when its first source does not lead to its last target', () => {
    // Along row 3: `a` starts it, `d` comes onto it at column 1, the rails to `y` leave it at
    // column 2, `b` comes onto it at column 4, the rails to `z` leave it at column 6, and it ends
    // in `w`. Every two rails that lie beside each other may share a track: `a -> y` and `d -> z`
    // because `a -> z` and `d -> y` are drawn, `d -> z` and `b -> w` because `d -> w` and
    // `b -> z` are. But `a -> y` and `b -> w`, which lie apart, would then be one line from `a`
    // to `w`, and `a -> w` is not drawn.
    const nodes = [node(0, 3), node(1, 6), node(4, 6), node(2, 1), node(6, 1), node(9, 3)];
    const [a, d, b, y, z, w] = [0, 1, 2, 3, 4, 5];
    const chain = [
      edge('ay', a, y, { style: 'solid' }),
      edge('az', a, z, { style: 'solid' }),
      edge('dy', d, y, { style: 'solid' }),
      edge('dz', d, z, { style: 'solid' }),
      edge('dw', d, w, { style: 'solid' }),
      edge('bz', b, z, { style: 'solid' }),
      edge('bw', b, w, { style: 'solid' }),
    ];
    const paths = new Map([
      ['ay', run([0, 3], [2, 3], [2, 1])],
      ['az', run([0, 3], [0, 0], [6, 0], [6, 1])],
      ['dy', run([1, 6], [1, 3], [2, 3], [2, 1])],
      ['dz', run([1, 6], [1, 3], [6, 3], [6, 1])],
      ['dw', run([1, 6], [1, 9], [9, 9], [9, 3])],
      ['bz', run([4, 6], [4, 3], [6, 3], [6, 1])],
      ['bw', run([4, 6], [4, 3], [9, 3])],
    ]);
    const onRow = (edges: RouteEdge[]) => {
      const rails = spreadPaths(paths, grid, edges, nodes);
      const first = rails.get('ay')?.points[0]?.y as number;
      const last = rails.get('bw')?.points.at(-1)?.y as number;
      return Math.abs(first - last);
    };
    expect(onRow(chain)).toBeGreaterThanOrEqual(7 - 0.01);
    // with `a -> w` drawn as well (round the outside), the same row is one true line
    paths.set('aw', run([0, 3], [0, 9], [9, 9], [9, 3]));
    expect(onRow([...chain, edge('aw', a, w, { style: 'solid' })])).toBeLessThan(0.01);
  });
});

describe('rails on a track too narrow for the room kept round nodes', () => {
  // Four lines from four sources to four targets run along the row at y 300, past a node just above
  // it and one just below. The room the grid keeps round the two leaves no lanes for four; their
  // stations, 20 apart, still do.
  const block = (cy: number, top: number, bottom: number): RouteNode => ({
    station: { x: 428, y: cy - 22, width: 44, height: 44 },
    area: { x: 416, y: top, width: 68, height: bottom - top },
    badge: { x: 428, y: cy - 50, width: 44, height: 20 },
  });
  const nodes = [
    node(1, 1),
    node(2, 1),
    node(1, 5),
    node(2, 5),
    node(8, 1),
    node(7, 1),
    node(8, 5),
    node(7, 5),
    block(268, 228, 298),
    block(332, 302, 372),
  ];
  const paths = new Map([
    ['a', run([1, 1], [1, 3], [8, 3], [8, 1])],
    ['b', run([2, 1], [2, 3], [7, 3], [7, 1])],
    ['c', run([1, 5], [1, 3], [8, 3], [8, 5])],
    ['d', run([2, 5], [2, 3], [7, 3], [7, 5])],
  ]);
  const edges = [edge('a', 0, 4), edge('b', 1, 5), edge('c', 2, 6), edge('d', 3, 7)];

  it('keep their lanes off the stations beside the track', () => {
    const rails = spreadPaths(paths, grid, edges, nodes);
    for (const id of ['a', 'b', 'c', 'd']) {
      // the corner where the line turns onto the track, at the height it runs along it
      const y = rails.get(id)?.points[1]?.y as number;
      expect(y, id).toBeGreaterThan(290);
      expect(y, id).toBeLessThan(310);
    }
  });
});

describe('a rail on the border of a zone', () => {
  // Drawn on a frame, a line cannot be told from it, least of all dotted on dashed.
  const levelOf = (rails: ReturnType<typeof spreadPaths>, id: string, i = 0) =>
    rails.get(id)?.points[i] as { x: number; y: number };

  it('is moved a track off it, to the side it turns off to', () => {
    // `a` stands on the bottom border of the zone (y = 300), and its rail to `b` leaves it level, along
    // the border, before it turns down: moved 10 down, its end slides along the station of `a`.
    const nodes = [node(1, 3), node(8, 5)];
    const zone = { rect: { x: -50, y: 100, width: 300, height: 200 }, depth: 0 };
    const paths = new Map([['ab', run([1, 3], [8, 3], [8, 5])]]);
    const rails = spreadPaths(paths, grid, [edge('ab', 0, 1, { style: 'dashed' })], nodes, [zone]);
    expect(levelOf(rails, 'ab', 0).y).toBeCloseTo(310, 5);
    expect(levelOf(rails, 'ab', 1).y).toBeCloseTo(310, 5);
    // with no zone it stays on the line through the station
    const plain = spreadPaths(paths, grid, [edge('ab', 0, 1, { style: 'dashed' })], nodes);
    expect(levelOf(plain, 'ab', 1).y).toBeCloseTo(300, 5);
  });

  it('is moved midway between that border and the next, where the two leave less than two tracks', () => {
    // a row 4 below the bottom border of one zone (y = 300) and 12 above the top border of another
    const rows = {
      W,
      xs: Array.from({ length: W }, (_, i) => i * 100),
      ys: [0, 100, 200, 300, 304, 500, 600, 700, 800, 900],
    } as unknown as Grid;
    const at4 = (x: number): RouteNode => ({
      station: { x: x * 100 - 22, y: 304 - 22, width: 44, height: 44 },
      area: { x: x * 100 - 22, y: 304 - 22, width: 44, height: 44 },
      badge: { x: x * 100 - 22, y: 304 - 50, width: 44, height: 20 },
    });
    const zones = [
      { rect: { x: 200, y: 100, width: 500, height: 200 }, depth: 0 },
      { rect: { x: 200, y: 316, width: 500, height: 200 }, depth: 0 },
    ];
    const rails = spreadPaths(
      new Map([['ab', run([0, 4], [9, 4])]]),
      rows,
      [edge('ab', 0, 1)],
      [at4(0), at4(9)],
      zones,
    );
    expect(levelOf(rails, 'ab').y).toBeCloseTo(308, 5);
  });

  it('is not moved across a rail that ends on that border', () => {
    // `pq` runs down the left border of the zone (x = 300); `nz` ends on that border from the left, at
    // the zone itself. Out of the zone `pq` would cross it: so it moves into the zone.
    const zone = { x: 300, y: 100, width: 400, height: 400 };
    const nodes: RouteNode[] = [
      node(3, 0),
      node(3, 8),
      node(0, 3),
      {
        station: zone,
        area: zone,
        badge: { x: 300, y: 80, width: 400, height: 20 },
        groupBorder: zone,
      },
    ];
    const rails = spreadPaths(
      new Map([
        ['pq', run([3, 0], [3, 8])],
        ['nz', run([0, 3], [3, 3])],
      ]),
      grid,
      [edge('pq', 0, 1, { style: 'solid' }), edge('nz', 2, 3, { style: 'solid' })],
      nodes,
      [{ rect: zone, depth: 0 }],
    );
    expect(levelOf(rails, 'pq').x).toBeCloseTo(310, 5);
  });
});

describe('rails side by side right beside the border of a zone', () => {
  // Two rails share the row y = 400, 10 below the bottom border of a zone (y = 390): a track apart
  // around their line, the upper one stands 5 off the border, and reads as part of the frame.
  const nodes = [node(2, 2), node(7, 6), node(1, 1), node(8, 7)];
  const zone = { rect: { x: 150, y: 190, width: 700, height: 200 }, depth: 0 };
  const paths = new Map([
    ['ab', run([2, 2], [2, 4], [7, 4], [7, 6])],
    ['cd', run([1, 1], [1, 4], [8, 4], [8, 7])],
  ]);
  const edges = [edge('ab', 0, 1, { style: 'solid' }), edge('cd', 2, 3, { style: 'dashed' })];
  const levels = (rails: ReturnType<typeof spreadPaths>) =>
    ['ab', 'cd'].map((id) => rails.get(id)?.points[1]?.y as number).sort((a, b) => a - b);

  it('stand a track off it where they have room, as far apart as they were', () => {
    const [upper, lower] = levels(spreadPaths(paths, grid, edges, nodes, [zone])) as [
      number,
      number,
    ];
    expect(upper).toBeCloseTo(400, 5);
    expect(lower).toBeCloseTo(410, 5);
    // with no zone they stand around their line
    expect(levels(spreadPaths(paths, grid, edges, nodes))).toEqual([395, 405]);
  });

  it('stay where a second border leaves them no room to stand off both', () => {
    // the top border of another zone 22 below the first: 8 off each, they would stand 6 apart
    const below = { rect: { x: 150, y: 412, width: 700, height: 200 }, depth: 0 };
    expect(levels(spreadPaths(paths, grid, edges, nodes, [zone, below]))).toEqual([395, 405]);
  });

  it('stay where a rail of another line runs beside them within two tracks', () => {
    // moved towards it, they would come to change sides with it
    const rows = {
      W,
      xs: Array.from({ length: W }, (_, i) => i * 100),
      ys: [0, 100, 200, 300, 400, 420, 600, 700, 800, 900],
    } as unknown as Grid;
    const at5 = (x: number): RouteNode => ({
      station: { x: x * 100 - 22, y: 420 - 22, width: 44, height: 44 },
      area: { x: x * 100 - 22, y: 420 - 22, width: 44, height: 44 },
      badge: { x: x * 100 - 22, y: 420 - 50, width: 44, height: 20 },
    });
    const rails = spreadPaths(
      new Map([...paths, ['ef', run([3, 5], [6, 5])]]),
      rows,
      [...edges, edge('ef', 4, 5, { style: 'solid' })],
      [...nodes, at5(3), at5(6)],
      [zone],
    );
    expect(levels(rails)).toEqual([395, 405]);
  });
});

describe('rails that run side by side', () => {
  // As `grid`, with one more row 10 below the fourth: rows through stations can stand that near.
  const nearRows = {
    W,
    xs: Array.from({ length: W }, (_, i) => i * 100),
    ys: [0, 100, 200, 300, 310, 400, 500, 600, 700, 800],
  } as unknown as Grid;
  // A browser and an app above, a front door and a sign-in below, and each of the two leads to
  // both: the two lines across cross, and run on the two near rows the whole way across.
  const nodes = [node(1, 1), node(8, 1), node(1, 5), node(8, 5)];
  const [web, app, door, signIn] = [0, 1, 2, 3];
  const paths = new Map([
    ['webDoor', run([1, 1], [1, 6])],
    ['appSignIn', run([8, 1], [8, 6])],
    ['webSignIn', run([1, 1], [1, 4], [8, 4], [8, 6])],
    ['appDoor', run([8, 1], [8, 3], [1, 3], [1, 6])],
  ]);
  const edges = (doorStyle: 'solid' | 'dashed') => [
    edge('webDoor', web, door, { style: 'solid' }),
    edge('appSignIn', app, signIn, { style: 'solid' }),
    edge('webSignIn', web, signIn, { style: 'solid' }),
    edge('appDoor', app, door, { style: doorStyle }),
  ];
  const gap = (rails: ReturnType<typeof spreadPaths>) =>
    (rails.get('webSignIn')?.points[1]?.y as number) -
    (rails.get('appDoor')?.points[1]?.y as number);

  it('are moved apart, so that they do not read as one double line', () => {
    expect(gap(spreadPaths(paths, nearRows, edges('solid'), nodes))).toBeCloseTo(40, 5);
  });

  it('stay where there is no room between the nodes beside them', () => {
    const between = [...nodes, node(4.5, 2.7), node(4.5, 3.4)];
    expect(gap(spreadPaths(paths, nearRows, edges('solid'), between))).toBeCloseTo(10, 5);
  });

  it('stay out of a node one of them already runs over, where there was no room to keep it out', () => {
    // a node whose station the lower rail runs over the top of: moved down, it would cross it
    const over = [...nodes, node(4.5, 3.27)];
    const rails = spreadPaths(paths, nearRows, edges('solid'), over);
    expect(rails.get('webSignIn')?.points[1]?.y).toBeCloseTo(310, 5);
  });

  it('stay where they are drawn unlike, one solid and one dashed', () => {
    expect(gap(spreadPaths(paths, nearRows, edges('dashed'), nodes))).toBeCloseTo(10, 5);
  });

  // The same four nodes nearer together: the two lines across run beside each other along 100
  // only, and their corners meet at both ends, where they turn off onto the lines of the other
  // two connections. Drawn 10 apart they read as one closed loop.
  const nearNodes = [node(1, 1), node(2, 1), node(1, 5), node(2, 5)];
  const nearPaths = new Map([
    ['webDoor', run([1, 1], [1, 6])],
    ['appSignIn', run([2, 1], [2, 6])],
    ['webSignIn', run([1, 1], [1, 4], [2, 4], [2, 6])],
    ['appDoor', run([2, 1], [2, 3], [1, 3], [1, 6])],
  ]);

  it('are moved apart however short, where their corners meet at both ends', () => {
    expect(gap(spreadPaths(nearPaths, nearRows, edges('solid'), nearNodes))).toBeGreaterThanOrEqual(
      20,
    );
  });

  // The browser and the app in one zone, the front door and the sign-in in another beside it, 32
  // apart as the layout leaves them: the two lines across run down the gap between the zones on
  // two lines 10 apart, 11 from either border, and each turns off into the zone beyond the other.
  const gutter = {
    W,
    xs: [0, 100, 200, 300, 411, 421, 600, 700, 800, 900],
    ys: Array.from({ length: W }, (_, i) => i * 100),
  } as unknown as Grid;
  const zones = [
    { rect: { x: 50, y: 30, width: 350, height: 240 }, depth: 1 },
    { rect: { x: 432, y: 30, width: 350, height: 240 }, depth: 1 },
  ];
  const zonedNodes = [node(2, 1), node(2, 2), node(7, 1), node(7, 2)];
  const zonedPaths = new Map([
    ['webDoor', run([2, 1], [7, 1])],
    ['appSignIn', run([2, 2], [7, 2])],
    ['webSignIn', run([2, 1], [4, 1], [4, 2], [7, 2])],
    ['appDoor', run([2, 2], [5, 2], [5, 1], [7, 1])],
  ]);
  const across = (rails: ReturnType<typeof spreadPaths>) => ({
    webSignIn: rails.get('webSignIn')?.points[1]?.x as number,
    appDoor: rails.get('appDoor')?.points[1]?.x as number,
  });

  it('move into a zone one of their legs leads into anyway, clear of its border', () => {
    const { webSignIn, appDoor } = across(
      spreadPaths(zonedPaths, gutter, edges('solid'), zonedNodes, zones),
    );
    expect(appDoor - webSignIn).toBeCloseTo(40, 5);
    // the one in the gap stays where it is, and the one moved into the zone stands 12 or more inside
    // its border
    for (const x of [webSignIn, appDoor]) {
      expect(Math.min(Math.abs(x - 400), Math.abs(x - 432))).toBeGreaterThanOrEqual(11 - 1e-9);
    }
  });

  it('stay out of a zone that does not hold their whole run', () => {
    // moved in, they would cross the zone's top border as well
    const short = zones.map((z) => ({ ...z, rect: { ...z.rect, y: 130, height: 140 } }));
    const { webSignIn, appDoor } = across(
      spreadPaths(zonedPaths, gutter, edges('solid'), zonedNodes, short),
    );
    expect(appDoor - webSignIn).toBeCloseTo(10, 5);
  });

  it('stay out of a zone their legs only pass through', () => {
    // the front door and the sign-in stand beyond the second zone: only the first holds an end
    const narrow = [zones[0], { rect: { x: 432, y: 30, width: 168, height: 240 }, depth: 1 }];
    const { webSignIn, appDoor } = across(
      spreadPaths(zonedPaths, gutter, edges('solid'), zonedNodes, narrow as typeof zones),
    );
    expect(appDoor).toBeCloseTo(421, 5);
    expect(appDoor - webSignIn).toBeCloseTo(40, 5);
  });

  it('stay out of a zone where there is room outside it', () => {
    // no zone round the front door and the sign-in: the app's line moves on open ground
    const { webSignIn, appDoor } = across(
      spreadPaths(zonedPaths, gutter, edges('solid'), zonedNodes, [zones[0]] as typeof zones),
    );
    expect(webSignIn).toBeCloseTo(411, 5);
    expect(appDoor - webSignIn).toBeCloseTo(40, 5);
  });

  // Two lines along one way 10 apart, the upper from the left down to a node below on the right,
  // the lower from a node above on the right: at the right they turn off 10 apart, one up, one
  // down. Moved apart, each one's leg there would grow beside the other's.
  const nested = {
    W,
    xs: [0, 100, 200, 300, 400, 500, 600, 700, 800, 810],
    ys: [0, 100, 200, 300, 310, 400, 500, 600, 700, 800],
  } as unknown as Grid;
  const nestedNodes = [node(0, 1), node(8.1, 6), node(8, 1), node(1, 6)];
  const nestedPaths = new Map([
    ['down', run([0, 1], [0, 3], [9, 3], [9, 7])],
    ['up', run([8, 1], [8, 4], [1, 4], [1, 7])],
  ]);

  it('do not grow a leg beside another rail as a double line', () => {
    const rails = spreadPaths(
      nestedPaths,
      nested,
      [edge('down', 0, 1, { style: 'solid' }), edge('up', 2, 3, { style: 'solid' })],
      nestedNodes,
    );
    const down = rails.get('down')?.points[1]?.y as number;
    const up = rails.get('up')?.points[1]?.y as number;
    // each leg grows by at most 10 of the 20 it may run beside the other: 10 + 2 x 10 apart
    expect(up - down).toBeCloseTo(30, 5);
  });

  // A rider app above a driver app, and Route 53 above Cognito in one column on the right, each
  // app leading to both. The router meets a station on the lines through its middle only: the two
  // lines that cross meet the column between the two targets, the driver's up into Route 53, the
  // rider's down into Cognito, and run beside each other there a few units apart, as two hooks.
  const column = [node(1, 2), node(1, 4), node(8, 1), node(8, 7)];
  const [rider, driver, route53, cognito] = [0, 1, 2, 3];
  const columnPaths = new Map([
    ['driverRoute53', run([1, 4], [8, 4], [8, 1])],
    ['riderCognito', run([1, 2], [1, 3], [8, 3], [8, 7])],
  ]);
  const columnEdges = [
    edge('driverRoute53', driver, route53, { style: 'solid' }),
    edge('riderCognito', rider, cognito, { style: 'solid' }),
  ];

  it('slide apart along their stations where they cross into nodes in one column', () => {
    const rails = spreadPaths(columnPaths, grid, columnEdges, column);
    const intoRoute53 = rails.get('driverRoute53')?.points[1]?.x as number;
    const intoCognito = rails.get('riderCognito')?.points[2]?.x as number;
    expect(Math.abs(intoRoute53 - intoCognito)).toBeCloseTo(20, 5);
    for (const x of [intoRoute53, intoCognito]) {
      expect(Math.abs(x - 800)).toBeLessThanOrEqual(10 + 1e-9);
    }
  });
});
