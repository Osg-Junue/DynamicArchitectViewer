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
});
