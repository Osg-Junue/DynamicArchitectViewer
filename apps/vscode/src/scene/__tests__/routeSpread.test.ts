import { describe, expect, it } from 'vitest';
import type { RouteEdge, RouteNode } from '../route';
import type { Grid } from '../routeGrid';
import { apart, cornersOf, sides } from '../routeSpread';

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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
    const levelAt = (id: string) => rails.get(id)?.points[0]?.y as number;
    const lsl = levelAt('sl');
    const lsr = levelAt('sr');
    // The rail to `a` stays level until it turns down at its second point.
    const lla = rails.get('la')?.points[1]?.y as number;
    expect(lsl).toBeLessThan(lsr);
    expect(lla).toBeGreaterThan(lsr);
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
    const rails = apart(cornersOf(paths, near), sides(paths, W), edges, nodes);
    const levelAt = (id: string) => rails.get(id)?.points[1]?.y as number;
    expect(levelAt('b')).toBeLessThan(levelAt('a'));
    expect(levelAt('a') - levelAt('b')).toBeGreaterThanOrEqual(7 - 0.01);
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
    const rails = apart(cornersOf(paths, near), sides(paths, W), edges, nodes);
    const yD1 = rails.get('d1')?.points[1]?.y as number;
    const yD2 = rails.get('d2')?.points[1]?.y as number;
    const yU = rails.get('u')?.points[0]?.y as number;
    expect(Math.abs(yD1 - yD2)).toBeLessThan(0.001);
    expect(Math.abs(yU - yD1)).toBeGreaterThanOrEqual(7 - 0.01);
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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
    const xLeft = rails.get('left')?.points[0]?.x as number;
    const xRight = rails.get('right')?.points[0]?.x as number;
    const xMid = rails.get('mid')?.points[0]?.x as number;
    expect(xLeft).toBeLessThan(xMid);
    expect(xMid).toBeLessThan(xRight);
  });

  it('merges incoming one-way (A-->H) with bidirectional (B<->H) on shared hub H, while separating outgoing one-way (H-->A) from bidirectional (H<->B)', () => {
    // Incoming case: A (0) --> H (2) and B (1) <-> H (2) both place an arrowhead onto H (row 3).
    const inNodes = [node(0, 0), node(2, 0), node(7, 3)];
    const inEdges = [
      edge('uni', 0, 2, { style: 'solid' }),
      edge('bi', 1, 2, { style: 'solid', bothWays: true }),
    ];
    const inPaths = new Map([
      ['uni', run([0, 0], [0, 3], [7, 3])],
      ['bi', run([2, 0], [2, 3], [7, 3])],
    ]);
    const inRails = apart(cornersOf(inPaths, grid), sides(inPaths, W), inEdges, inNodes);
    const inYUni = inRails.get('uni')?.points[2]?.y as number;
    const inYBi = inRails.get('bi')?.points[2]?.y as number;
    expect(Math.abs(inYUni - inYBi)).toBeLessThan(0.001);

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
    const outRails = apart(cornersOf(outPaths, grid), sides(outPaths, W), outEdges, outNodes);
    const outYUni = outRails.get('outUni')?.points[0]?.y as number;
    const outYBi = outRails.get('outBi')?.points[0]?.y as number;
    expect(Math.abs(outYUni - outYBi)).toBeGreaterThanOrEqual(7 - 0.01);

    // Reversed bidirectional endpoint order (A-->H + H<->B) and bidirectional sharing `from`
    // (A<->B + A<->C) both place arrowheads onto the shared hub and merge cleanly.
    const revEdges = [
      edge('uni', 0, 2, { style: 'solid' }),
      edge('revBi', 2, 1, { style: 'solid', bothWays: true }),
    ];
    const revPaths = new Map([
      ['uni', run([0, 0], [0, 3], [7, 3])],
      ['revBi', run([7, 3], [2, 3], [2, 0])],
    ]);
    const revRails = apart(cornersOf(revPaths, grid), sides(revPaths, W), revEdges, inNodes);
    expect(
      Math.abs(
        (revRails.get('uni')?.points[2]?.y as number) -
          (revRails.get('revBi')?.points[0]?.y as number),
      ),
    ).toBeLessThan(0.001);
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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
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
    const rails = apart(cornersOf(paths, grid), sides(paths, W), edges, nodes);
    const y1 = rails.get('e1')?.points[0]?.y as number;
    const y2 = rails.get('e2')?.points[0]?.y as number;
    expect(Math.abs(y1 - y2)).toBeGreaterThanOrEqual(7 - 0.01);
  });
});
