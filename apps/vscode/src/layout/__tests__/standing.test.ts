import { describe, expect, it } from 'vitest';
import { networkSimplex, standingKept } from '../flow/networkSimplex';

/** Rules as a graph: edge e asks that x[head] - x[tail] >= len, and its length costs `weight`. */
interface Rules {
  nv: number;
  tail: number[];
  head: number[];
  len: number[];
  weight: number[];
}

/** A tie: node `a` stands `d` after node `b`. */
type Tie = [a: number, b: number, d: number];

/** Numbers in turn from a seed, each below `n` (by the high bits: the low ones come round soon). */
function randomFrom(seed: number): (n: number) => number {
  let s = seed;
  return (n) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}

/**
 * Random rules as the layout writes them: a tree from lower to higher variables, more rules the same
 * way, lengths and weights of the layout's sizes.
 */
function rulesOf(random: (n: number) => number): Rules {
  const nv = 3 + random(40);
  const rules: Rules = { nv, tail: [], head: [], len: [], weight: [] };
  const rule = (t: number, h: number): void => {
    rules.tail.push(t);
    rules.head.push(h);
    rules.len.push(random(3) === 0 ? 0 : random(200));
    rules.weight.push([0, 1, 5, 20, 60, 100, 300, 600][random(8)] as number);
  };
  for (let v = 1; v < nv; v++) rule(random(v), v);
  for (let extra = random(2 * nv); extra > 0; extra--) {
    const a = random(nv);
    const b = random(nv);
    if (a !== b) rule(Math.min(a, b), Math.max(a, b));
  }
  return rules;
}

/**
 * The rules under ties, solved from nothing as the alignment does it: tied nodes are one variable,
 * a rule between two of them is left out where it holds, and nothing holds where it does not. Gives
 * the place of each node, node 0 at 0, and what the pulls come to; nothing where the ties and the
 * rules cannot hold together.
 */
function solvedAnew(
  { nv, tail, head, len, weight }: Rules,
  ties: readonly Tie[],
): { places: number[]; pulled: number } | undefined {
  const anchor = Array.from({ length: nv }, (_, v) => v);
  const off = new Array<number>(nv).fill(0);
  for (const [a, b, d] of ties) {
    const from = anchor[a] as number;
    const to = anchor[b] as number;
    const want = (off[b] as number) + d;
    if (from === to) {
      if (Math.abs((off[a] as number) - want) >= 1e-6) return undefined;
      continue;
    }
    const shift = want - (off[a] as number);
    for (let v = 0; v < nv; v++) {
      if (anchor[v] !== from) continue;
      anchor[v] = to;
      off[v] = (off[v] as number) + shift;
    }
  }
  const index = new Array<number>(nv).fill(-1);
  let count = 0;
  const id = (v: number): number => {
    if ((index[v] as number) < 0) index[v] = count++;
    return index[v] as number;
  };
  id(anchor[0] as number);
  const t2: number[] = [];
  const h2: number[] = [];
  const l2: number[] = [];
  const w2: number[] = [];
  for (let e = 0; e < tail.length; e++) {
    const t = tail[e] as number;
    const h = head[e] as number;
    const l = (len[e] as number) + (off[t] as number) - (off[h] as number);
    if (anchor[t] === anchor[h]) {
      if (l > 1e-6) return undefined;
      continue;
    }
    t2.push(id(anchor[t] as number));
    h2.push(id(anchor[h] as number));
    l2.push(l);
    w2.push(weight[e] as number);
  }
  const x = networkSimplex(count, t2, h2, l2, w2, 4 * count + 200);
  if (!x) return undefined;
  let pulled = 0;
  for (let e = 0; e < t2.length; e++)
    pulled +=
      (w2[e] as number) *
      ((x[h2[e] as number] as number) - (x[t2[e] as number] as number) - (l2[e] as number));
  const at = (v: number): number =>
    (x[index[anchor[v] as number] as number] as number) + (off[v] as number);
  const places = Array.from({ length: nv }, (_, v) => at(v) - at(0));
  return { places, pulled };
}

/** The rules solved in the solver's first slot, and what it ended at kept standing. */
function standingOf({ nv, tail, head, len, weight }: Rules) {
  const x = networkSimplex(nv, tail, head, len, weight, 4 * nv + 200, false, 0);
  if (!x) throw new Error('no places for rules without a circle');
  const standing = standingKept(0);
  if (!standing) throw new Error('the solution was not kept standing');
  return { x, standing };
}

describe('a solution kept standing, gone on from', () => {
  it('gives under more ties what solving them from nothing gives', () => {
    const random = randomFrom(7);
    let held = 0;
    let onlyOnes = 0;
    for (let run = 0; run < 400; run++) {
      const rules = rulesOf(random);
      const { nv, tail, head, len } = rules;
      const { x, standing } = standingOf(rules);
      // a few ties: at the distance the two stand at already, or near it
      const ties: Tie[] = [];
      for (let k = 1 + random(4); k > 0; k--) {
        const a = random(nv);
        const b = random(nv);
        if (a === b) continue;
        const near = [0, 0, 1, -1, 20, -20, 100, -100][random(8)] as number;
        ties.push([a, b, (x[a] as number) - (x[b] as number) + near]);
      }
      const made = ties.every(([a, b, d]) => standing.tie(a, b, d));
      const holds = made && standing.repair(4 * nv + 200);
      expect(holds).not.toBeUndefined();
      const anew = solvedAnew(rules, ties);
      expect(holds).toBe(anew !== undefined);
      if (!holds || !anew) continue;
      held++;
      const { places } = standing;
      // every rule holds, and every tie
      for (let e = 0; e < tail.length; e++)
        expect(
          (places[head[e] as number] as number) - (places[tail[e] as number] as number),
        ).toBeGreaterThanOrEqual((len[e] as number) - 1e-6);
      for (const [a, b, d] of ties) expect((places[a] as number) - (places[b] as number)).toBe(d);
      // the pulls come to the same, and where the best places are the only ones, they are the same
      expect(standing.pulled()).toBe(anew.pulled);
      if (!standing.only()) continue;
      onlyOnes++;
      for (let v = 0; v < nv; v++)
        expect((places[v] as number) - (places[0] as number)).toBe(anew.places[v]);
    }
    // the runs are of every kind: ties that hold and ties that cannot, one best place and several
    expect(held).toBeGreaterThan(100);
    expect(held).toBeLessThan(350);
    expect(onlyOnes).toBeGreaterThan(50);
    expect(onlyOnes).toBeLessThan(held);
  });

  it('goes on step by step as in one go, and comes back to where it began', () => {
    const random = randomFrom(21);
    for (let run = 0; run < 150; run++) {
      const rules = rulesOf(random);
      const { nv } = rules;
      const { x, standing } = standingOf(rules);
      const before = Float64Array.from(standing.places);
      const first: Tie = [random(nv), 0, 0];
      first[2] = (x[first[0]] as number) - (x[0] as number) + random(60);
      const second: Tie = [random(nv), 1, 0];
      second[2] = (x[second[0]] as number) - (x[1] as number) + random(60);
      if (first[0] === 0 || second[0] === 1) continue;
      // a trial not taken: back where it began, to the bit
      standing.begin();
      const tried = standing.tie(...first) && standing.repair(4 * nv + 200);
      standing.restore();
      expect(Array.from(standing.places)).toEqual(Array.from(before));
      // then both, one after the other
      const made =
        standing.tie(...first) &&
        standing.repair(4 * nv + 200) &&
        standing.tie(...second) &&
        standing.repair(4 * nv + 200);
      const anew = solvedAnew(rules, [first, second]);
      if (!tried) expect(made).toBe(false);
      expect(made === true).toBe(anew !== undefined);
      if (made && anew) expect(standing.pulled()).toBe(anew.pulled);
    }
  });

  it('finds rules that lead round in a circle once nodes are tied', () => {
    // 0 -> 1 -> 2, and 2 tied to 0 where it stands: the rules come back to where they began
    const chain: Rules = { nv: 3, tail: [0, 1], head: [1, 2], len: [10, 0], weight: [1, 1] };
    const { standing } = standingOf(chain);
    expect(standing.circles()).toBe(false);
    expect(standing.tie(2, 0, 10)).toBe(true);
    expect(standing.repair(100)).toBe(true);
    expect(standing.circles()).toBe(true);
    expect(solvedAnew(chain, [[2, 0, 10]])).toBeDefined();
    // nearer than the rules let it stand, the tie cannot hold
    const again = standingOf(chain).standing;
    expect(again.tie(2, 0, 9) && again.repair(100)).toBe(false);
    expect(solvedAnew(chain, [[2, 0, 9]])).toBeUndefined();
    // two branches tied to one another lead round in no circle
    const fork: Rules = { nv: 3, tail: [0, 0], head: [1, 2], len: [10, 30], weight: [1, 1] };
    const forked = standingOf(fork).standing;
    expect(forked.tie(2, 1, 0)).toBe(true);
    expect(forked.repair(100)).toBe(true);
    expect(forked.circles()).toBe(false);
    expect((forked.places[1] as number) - (forked.places[0] as number)).toBe(30);
  });

  it('says whether the best places are the only ones', () => {
    // node 2 is held between 0 and 1 by rules that cost nothing: it may stand anywhere between them
    const loose: Rules = {
      nv: 3,
      tail: [0, 0, 2],
      head: [1, 2, 1],
      len: [10, 0, 0],
      weight: [1, 0, 0],
    };
    expect(standingOf(loose).standing.only()).toBe(false);
    // pulled towards 1, it has one place
    const pulled: Rules = { ...loose, weight: [1, 0, 5] };
    const { standing } = standingOf(pulled);
    expect(standing.only()).toBe(true);
    expect((standing.places[2] as number) - (standing.places[0] as number)).toBe(10);
    // and tied to 0, one place again
    const tied = standingOf(loose).standing;
    expect(tied.tie(2, 0, 0)).toBe(true);
    expect(tied.repair(100)).toBe(true);
    expect(tied.only()).toBe(true);
  });
});
