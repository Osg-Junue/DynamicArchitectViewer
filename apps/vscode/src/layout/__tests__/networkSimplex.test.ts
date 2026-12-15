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
    // explicit forbidCycle = false preserves the default cycle behavior
    expect(networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -10], [1, 1, 1], 100, false)).toEqual(x);
    expect(networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -9], [1, 1, 1], 100, false)).toBeNull();
  });

  it('rejects any cycle when forbidCycle is true, while matching acyclic graphs bit-for-bit', () => {
    // Zero-length, negative-length, and positive-length cycles are all rejected when forbidCycle = true
    expect(networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -10], [1, 1, 1], 100, true)).toBeNull();
    expect(networkSimplex(2, [0, 1], [1, 0], [-1, -1], [1, 1], 100, true)).toBeNull();
    expect(networkSimplex(3, [0, 1, 2], [1, 2, 0], [10, 0, -9], [1, 1, 1], 100, true)).toBeNull();
    // Negative-length cycle still solves when forbidCycle = false
    const negCycle = networkSimplex(2, [0, 1], [1, 0], [-1, -1], [1, 1], 100, false);
    expect(negCycle).not.toBeNull();

    // Self-loops are rejected when forbidCycle = true; when false, 0-length solves and positive-length fails
    expect(networkSimplex(1, [0], [0], [0], [1], 100, true)).toBeNull();
    expect(networkSimplex(1, [0], [0], [1], [1], 100, true)).toBeNull();
    expect(networkSimplex(1, [0], [0], [0], [1], 100, false)).toEqual(new Float64Array([0]));
    expect(networkSimplex(1, [0], [0], [1], [1], 100, false)).toBeNull();

    // Disconnected graph with a cycle in one component is rejected when forbidCycle = true
    expect(networkSimplex(4, [0, 2, 3], [1, 3, 2], [5, 0, 0], [1, 1, 1], 100, true)).toBeNull();

    // Empty graph (nv === 0) and empty arcs (m === 0) succeed identically under both modes
    for (const nv of [0, 1, 3]) {
      const a = networkSimplex(nv, [], [], [], [], 100, false);
      const b = networkSimplex(nv, [], [], [], [], 100, true);
      expect(a).toEqual(new Float64Array(nv));
      expect(b).toEqual(a);
    }

    // Acyclic graph with negative, zero, and positive edge lengths matches bit-for-bit
    const dagA = networkSimplex(4, [0, 0, 1, 2], [1, 2, 3, 3], [-5, 10, 0, 4], [2, 1, 3, 1], 100);
    const dagB = networkSimplex(
      4,
      [0, 0, 1, 2],
      [1, 2, 3, 3],
      [-5, 10, 0, 4],
      [2, 1, 3, 1],
      100,
      true,
    );
    expect(dagA).not.toBeNull();
    expect(dagB).not.toBeNull();
    if (dagA && dagB) {
      expect(Array.from(dagB).every((v, i) => Object.is(v, dagA[i]))).toBe(true);
    }
  });

  it('keeps every rule and leaves no node a place where the lines cost less', () => {
    // Random rules as the layout writes them: a tree from lower to higher variables, more rules
    // the same way, lengths and weights of the layout's sizes. The cost is convex: at the least
    // cost, no variable moved by one unit alone keeps the rules and costs less.
    let seed = 99;
    const random = (n: number): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % n;
    };
    for (let run = 0; run < 300; run++) {
      const nv = 2 + random(60);
      const tail: number[] = [];
      const head: number[] = [];
      const len: number[] = [];
      const weight: number[] = [];
      const rule = (t: number, h: number): void => {
        tail.push(t);
        head.push(h);
        len.push(random(3) === 0 ? 0 : random(200));
        weight.push([0, 1, 5, 20, 60, 100, 300, 600][random(8)] as number);
      };
      for (let v = 1; v < nv; v++) rule(random(v), v);
      for (let extra = random(2 * nv); extra > 0; extra--) {
        const a = random(nv);
        const b = random(nv);
        if (a !== b) rule(Math.min(a, b), Math.max(a, b));
      }
      const x = networkSimplex(nv, tail, head, len, weight, 4 * nv + 200);
      if (!x) throw new Error('no positions for rules without a circle');
      const xStrict = networkSimplex(nv, tail, head, len, weight, 4 * nv + 200, true);
      expect(xStrict).not.toBeNull();
      if (xStrict) {
        expect(Array.from(xStrict).every((v, i) => Object.is(v, x[i]))).toBe(true);
      }
      const cost = (at: Float64Array): number =>
        tail.reduce(
          (sum, t, e) =>
            sum + (weight[e] as number) * ((at[head[e] as number] as number) - (at[t] as number)),
          0,
        );
      const keeps = (at: Float64Array): boolean =>
        tail.every(
          (t, e) => (at[head[e] as number] as number) - (at[t] as number) >= (len[e] as number),
        );
      expect(keeps(x)).toBe(true);
      const best = cost(x);
      for (let v = 0; v < nv; v++) {
        for (const step of [-1, 1]) {
          const moved = Float64Array.from(x);
          moved[v] = (moved[v] as number) + step;
          if (keeps(moved)) expect(cost(moved)).toBeGreaterThanOrEqual(best);
        }
      }
    }
  });
});
