import { describe, expect, it } from 'vitest';
import { networkSimplex } from '../flow/networkSimplex';

describe('the exact alignment of the final coordinates', () => {
  it('solves rules that turn in a circle no longer than 0, and refuses one longer', () => {
    // x1 - x0 >= 10, x2 - x1 >= 0, x0 - x2 >= -10: a circle of length 0 (x2 = x1 = x0 + 10),
    // as the parts of a group set at fixed places make with a line that leaves it and comes back.
    const x = networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -10], [1, 1, 1], 100);
    expect(x).not.toBeNull();
    if (!x) return;
    expect((x[1] as number) - (x[0] as number)).toBe(10);
    expect(x[2]).toBe(x[1]);
    // x0 - x2 >= -9 asks a circle of length 1: no positions keep it
    expect(networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -9], [1, 1, 1], 100)).toBeNull();
  });
});
