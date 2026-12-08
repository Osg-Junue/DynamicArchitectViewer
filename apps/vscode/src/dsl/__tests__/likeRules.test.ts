import { describe, expect, it } from 'vitest';
import { judgeLikes } from '../likeRules';

/** `a` and `b` at the top, each with two groups inside; `c` at the top, empty. */
const parentOf = new Map<string, string | undefined>([
  ['a', undefined],
  ['a1', 'a'],
  ['a2', 'a'],
  ['b', undefined],
  ['b1', 'b'],
  ['b2', 'b'],
  ['c', undefined],
]);
const like = (id: string, target: string) => ({ id, target });

describe('judgeLikes', () => {
  it('keeps a like between groups that do not hold one another', () => {
    expect(judgeLikes(parentOf, [like('b', 'a'), like('c', 'a')])).toEqual([undefined, undefined]);
    expect(judgeLikes(parentOf, [like('a2', 'a1'), like('b', 'a')])).toEqual([
      undefined,
      undefined,
    ]);
  });

  it('refuses a like that names the group itself, a group above it or a group inside it', () => {
    expect(judgeLikes(parentOf, [like('a', 'a'), like('a1', 'a'), like('a', 'a1')])).toEqual([
      { reason: 'relation' },
      { reason: 'relation' },
      { reason: 'relation' },
    ]);
  });

  it('refuses a like written inside a copy, wherever the copy is declared', () => {
    expect(judgeLikes(parentOf, [like('b2', 'b1'), like('b', 'a')])).toEqual([
      { reason: 'inside-copy', copy: 'b' },
      undefined,
    ]);
  });

  it('refuses a like that names a group inside a copy', () => {
    expect(judgeLikes(parentOf, [like('b', 'a'), like('c', 'b1')])).toEqual([
      undefined,
      { reason: 'target-in-copy', copy: 'b' },
    ]);
  });

  it('refuses the last of the likes that turn in a circle', () => {
    expect(judgeLikes(parentOf, [like('a', 'b'), like('b', 'a')])).toEqual([
      undefined,
      { reason: 'circle' },
    ]);
    expect(judgeLikes(parentOf, [like('a', 'b'), like('b', 'c'), like('c', 'a')])).toEqual([
      undefined,
      undefined,
      { reason: 'circle' },
    ]);
    // By way of a group inside: `a` holds `a1`, drawn like `b`, and `b` would be drawn like `a`.
    expect(judgeLikes(parentOf, [like('a1', 'b'), like('b', 'a')])).toEqual([
      undefined,
      { reason: 'circle' },
    ]);
  });

  it('takes a group whose own like is refused for no copy', () => {
    // `a like b` closes the circle: `a` is no copy, so a like inside it, and one that names a
    // group inside it, hold.
    expect(
      judgeLikes(parentOf, [like('b', 'a'), like('a', 'b'), like('a2', 'a1'), like('c', 'a1')]),
    ).toEqual([undefined, { reason: 'circle' }, undefined, undefined]);
    // `b like a1` names a group inside `a`, a copy: refused, so `b` is no copy, and a like inside
    // it holds.
    expect(judgeLikes(parentOf, [like('a', 'c'), like('b', 'a1'), like('b1', 'b2')])).toEqual([
      undefined,
      { reason: 'target-in-copy', copy: 'a' },
      undefined,
    ]);
  });

  it('keeps the first of two likes that each name a group inside the other', () => {
    // Taking `a` for a copy refuses `b like a1`, and taking `b` refuses `a like b1`. Both were
    // refused, each for a group inside a copy that was none.
    expect(judgeLikes(parentOf, [like('a', 'b1'), like('b', 'a1')])).toEqual([
      undefined,
      { reason: 'target-in-copy', copy: 'a' },
    ]);
    expect(judgeLikes(parentOf, [like('b', 'a1'), like('a', 'b1')])).toEqual([
      undefined,
      { reason: 'target-in-copy', copy: 'b' },
    ]);
  });

  it('refuses as a circle the like that would refuse the first of three that turn so', () => {
    const three = new Map([...parentOf, ['c1', 'c']]);
    // `a` names a group inside `b`, `b` one inside `c`, `c` one inside `a`: no two of them hold
    // together, and any one leaves another free to refuse it.
    expect(judgeLikes(three, [like('a', 'b1'), like('b', 'c1'), like('c', 'a1')])).toEqual([
      undefined,
      { reason: 'circle' },
      { reason: 'target-in-copy', copy: 'a' },
    ]);
  });

  it('names as a copy only a group whose like holds, and keeps every like no copy refuses', () => {
    // Small random documents: three to eight groups in one tree or several, two to six likes.
    let seed = 7;
    const random = (n: number): number => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed % n;
    };
    for (let run = 0; run < 3000; run++) {
      const groups = Array.from({ length: 3 + random(6) }, (_, i) => `g${i}`);
      const parents = new Map<string, string | undefined>(
        groups.map((g, i) => [g, i > 0 && random(3) > 0 ? groups[random(i)] : undefined]),
      );
      const likes = groups
        .filter(() => random(2) === 0)
        .map((g) => like(g, groups[random(groups.length)] as string));
      const refusals = judgeLikes(parents, likes);
      const copies = new Set(likes.filter((_, at) => refusals[at] === undefined).map((l) => l.id));
      const copyAbove = (id: string): string | undefined => {
        for (let p = parents.get(id); p !== undefined; p = parents.get(p)) {
          if (copies.has(p)) return p;
        }
        return undefined;
      };
      likes.forEach((l, at) => {
        const refusal = refusals[at];
        if (refusal?.copy !== undefined) expect(copies.has(refusal.copy)).toBe(true);
        if (refusal === undefined) {
          expect([copyAbove(l.id), copyAbove(l.target)]).toEqual([undefined, undefined]);
        }
      });
    }
  });
});
