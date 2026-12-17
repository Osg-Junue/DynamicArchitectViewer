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
});
