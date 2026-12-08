/**
 * Which `like` of a document holds (`group b like a`), and why the others do not.
 *
 * A group whose `like` holds is a copy, and the group it names is its original. The copy is drawn
 * with the whole inside of its original, the likes written between the original's own subgroups
 * included. So a `like` is ignored, with the warning `invalid-like`, when
 *
 * - `relation`: it names the group itself, a group that holds it, or a group it holds;
 * - `inside-copy`: it is written inside a copy, which takes the likes of its original;
 * - `target-in-copy`: it names a group inside a copy (the matching group of the original is meant);
 * - `circle`: with the likes kept before it, it would make a group rest on its own look.
 *
 * The likes are judged in the order they are written, so of the likes that turn in a circle the
 * last one is refused. A group whose own `like` is ignored is no copy: it takes nothing of the
 * group it names. Which groups are copies decides the judgments, and the judgments decide which
 * groups are copies; so the likes are judged again with the copies the last judgment made, until
 * it makes the same ones, starting from every group with a `like` that names no group above or
 * below it. A copy written after a `like` that names a group inside it counts too. Where the
 * refusals turn in a circle, as `a like b1` and `b like a1` with `a1` in `a` and `b1` in `b`, no
 * judgment settles that way: there the like of the circle written first holds, and refuses the
 * others it can; a like left that no copy refuses, but that would refuse a like that holds, closes
 * the circle and is refused as one (`judgeLikes`). Every judgment returned settles: the copies it
 * names in its refusals are the groups whose likes hold.
 */

export type LikeRefusalReason = 'relation' | 'inside-copy' | 'target-in-copy' | 'circle';

export interface LikeRefusal {
  readonly reason: LikeRefusalReason;
  /** The copy that holds the group (`inside-copy`) or the group it names (`target-in-copy`). */
  readonly copy?: string;
}

export interface WrittenLike {
  /** The group written `like` another. */
  readonly id: string;
  /** The group it names, which is declared as a group. */
  readonly target: string;
}

/**
 * For each `like`, in the order written: why it is refused, or `undefined` where it holds.
 * `parentOf` gives the group that holds each group, for every group of the document.
 */
export function judgeLikes(
  parentOf: ReadonlyMap<string, string | undefined>,
  likes: readonly WrittenLike[],
): Array<LikeRefusal | undefined> {
  const isAncestor = (anc: string, desc: string): boolean => {
    for (let p = parentOf.get(desc); p !== undefined; p = parentOf.get(p)) {
      if (p === anc) return true;
    }
    return false;
  };
  const related = (like: WrittenLike): boolean =>
    like.id === like.target || isAncestor(like.id, like.target) || isAncestor(like.target, like.id);

  /** The groups taken as copies in this judgment. */
  let copies = new Set(likes.filter((like) => !related(like)).map((like) => like.id));
  /** The nearest copy that holds the group. */
  const copyAround = (id: string): string | undefined => {
    for (let p = parentOf.get(id); p !== undefined; p = parentOf.get(p)) {
      if (copies.has(p)) return p;
    }
    return undefined;
  };

  const groupsIn = new Map<string, string[]>();
  for (const [id, parent] of parentOf) {
    if (parent === undefined) continue;
    const list = groupsIn.get(parent);
    if (list) list.push(id);
    else groupsIn.set(parent, [id]);
  }
  /** What each group is drawn like, among the likes kept so far. */
  const kept = new Map<string, string>();
  /**
   * Whether the look of `from` rests on the look of `id`: a group rests on what it is written
   * `like`, and on every group it holds.
   */
  const restsOn = (from: string, id: string): boolean => {
    const seen = new Set<string>();
    const stack = [from];
    while (stack.length > 0) {
      const x = stack.pop() as string;
      if (seen.has(x)) continue;
      seen.add(x);
      if (x === id || isAncestor(x, id)) return true;
      const target = kept.get(x);
      if (target !== undefined) stack.push(target);
      for (const inner of groupsIn.get(x) ?? []) stack.push(inner);
    }
    return false;
  };

  /** Likes refused as closing a circle where refusals turn in one (below). */
  const closing = new Set<number>();
  const judge = (): Array<LikeRefusal | undefined> => {
    kept.clear();
    return likes.map((like, at): LikeRefusal | undefined => {
      if (related(like)) return { reason: 'relation' };
      const holder = copyAround(like.id);
      if (holder !== undefined) return { reason: 'inside-copy', copy: holder };
      const targetHolder = copyAround(like.target);
      if (targetHolder !== undefined) return { reason: 'target-in-copy', copy: targetHolder };
      if (closing.has(at) || restsOn(like.target, like.id)) return { reason: 'circle' };
      kept.set(like.id, like.target);
      return undefined;
    });
  };
  const settled = (): boolean =>
    kept.size === copies.size && [...kept.keys()].every((id) => copies.has(id));
  let refusals = judge();
  for (let round = 0; round < likes.length; round++) {
    if (settled()) return refusals;
    copies = new Set(kept.keys());
    refusals = judge();
  }
  if (settled()) return refusals;

  // Refusals that turn in a circle settle on no judgment: likes that each make a group a copy
  // that refuses another of them, as `a like b1` and `b like a1` with `a1` in `a` and `b1` in `b`:
  // taking one set of copies keeps the other likes, and taking those refuses the first. There the
  // likes are decided one by one: a like holds where every like that could refuse it (by making a
  // copy around it or around the group it names) is refused, and is refused where one of them
  // holds. Where only circles are left open, the first like written of them holds, and those that
  // would refuse it are refused. A like then refused by no copy that holds, but that would refuse
  // one that holds, as the third of three likes that turn so, closes a circle: it is refused as one,
  // and the likes are decided again.
  const refusers = likes.map((like) =>
    likes.flatMap((other, at) =>
      !related(other) &&
      other.id !== like.id &&
      (isAncestor(other.id, like.id) || isAncestor(other.id, like.target))
        ? [at]
        : [],
    ),
  );
  for (;;) {
    /** 1: holds, -1: refused, 0: open. */
    const state = likes.map((like, at): number => (related(like) || closing.has(at) ? -1 : 0));
    const decide = (): void => {
      for (let changed = true; changed; ) {
        changed = false;
        state.forEach((s, at) => {
          if (s !== 0) return;
          const by = (refusers[at] as number[]).map((other) => state[other]);
          if (by.includes(1)) state[at] = -1;
          else if (by.every((t) => t === -1)) state[at] = 1;
          else return;
          changed = true;
        });
      }
    };
    decide();
    for (let open = state.indexOf(0); open >= 0; open = state.indexOf(0)) {
      state[open] = 1;
      for (const other of refusers[open] as number[]) if (state[other] === 0) state[other] = -1;
      decide();
    }
    copies = new Set(likes.filter((_, at) => state[at] === 1).map((like) => like.id));
    refusals = judge();
    if (settled()) return refusals;
    // Each round refuses one like more as closing a circle, so this ends.
    refusals.forEach((refusal, at) => {
      if (refusal === undefined ? state[at] !== 1 : refusal.reason === 'circle') closing.add(at);
    });
  }
}
