import { describe, expect, it } from 'vitest';
import { measureRailsFromEdges } from '../crossings';

const rail = (from: string, to: string, ...points: Array<[number, number]>) => ({
  from,
  to,
  path: { points: points.map(([x, y]) => ({ x, y })), radius: 9 },
});

describe('what is counted on drawn rails', () => {
  it('counts a turn beyond the second of a rail once more', () => {
    const straight = rail('a', 'b', [0, 0], [100, 0]);
    const twice = rail('c', 'd', [0, 200], [50, 200], [50, 300], [100, 300]);
    const four = rail('e', 'f', [0, 500], [50, 500], [50, 600], [80, 600], [80, 700], [200, 700]);
    expect(measureRailsFromEdges([straight, twice])).toMatchObject({ railBends: 2, railWinds: 0 });
    expect(measureRailsFromEdges([straight, twice, four])).toMatchObject({
      railBends: 6,
      railWinds: 2,
    });
  });

  it('counts how far each rail runs beyond three units, each for itself', () => {
    const short = rail('a', 'b', [0, 0], [3 * 212, 0]);
    const long = rail('c', 'd', [0, 200], [4 * 212, 200], [4 * 212, 200 + 212]);
    expect(measureRailsFromEdges([short]).railLong).toBe(0);
    expect(measureRailsFromEdges([short, long]).railLong).toBeCloseTo(2, 6);
    // two such rails are as long as one of twice their length, and not as hard to follow
    expect(measureRailsFromEdges([short, { ...short, from: 'e', to: 'f' }]).railLong).toBe(0);
  });

  it('counts what the rails of a trunk have in common once', () => {
    // a leads to x and to y: one line as far as the place where they part, over a line from c to d
    const solid = (r: ReturnType<typeof rail>) => ({ ...r, style: 'solid', bothWays: false });
    const x = solid(rail('a', 'x', [0, 0], [0, 100], [212, 100], [212, 300]));
    const y = solid(rail('a', 'y', [0, 0], [0, 100], [424, 100], [424, 300]));
    const over = solid(rail('c', 'd', [106, 0], [106, 200]));
    const one = measureRailsFromEdges([x, over]);
    const both = measureRailsFromEdges([x, y, over]);
    expect(one).toMatchObject({ crossings: 1, railBends: 2 });
    // the corner of their trunk and the crossing with it are had by both; y turns once more
    expect(both).toMatchObject({ crossings: 1, sharedCrossings: 0, railBends: 3 });
    // y adds what it goes alone: 212 on to its own column, and 200 down
    expect(both.railLen - one.railLen).toBeCloseTo((212 + 200) / 212, 2);
  });

  it('counts rails of one trunk that part and meet again as crossing', () => {
    // both leave a on one line; y leaves it, comes back onto it further on, and leaves it for good
    const solid = (r: ReturnType<typeof rail>) => ({ ...r, style: 'solid', bothWays: false });
    const x = solid(rail('a', 'x', [0, 0], [600, 0]));
    const y = solid(
      rail('a', 'y', [0, 0], [100, 0], [100, 50], [200, 50], [200, 0], [300, 0], [300, 200]),
    );
    expect(measureRailsFromEdges([x, y])).toMatchObject({ crossings: 0, sharedCrossings: 1 });
  });
});
