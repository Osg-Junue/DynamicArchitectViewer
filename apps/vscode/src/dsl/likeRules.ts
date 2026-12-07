/**
 * Which `like` of a document holds (`group b like a`), and why the others do not.
 *
 * A group written `like` another group is a copy, and the group it names is its original. The
 * copy is drawn with the whole inside of its original, the likes written between the original's
 * own subgroups included. So a `like` is ignored, with the warning `invalid-like`, when
 *
 * - `relation`: it names the group itself, a group that holds it, or a group it holds;
 * - `inside-copy`: it is written inside a copy, which takes the likes of its original;
 * - `target-in-copy`: it names a group inside a copy (the matching group of the original is meant);
 * - `circle`: with the likes kept before it, it would make a group rest on its own look.
 *
 * The likes are judged in the order they are written, so of the likes that turn in a circle the
 * last one is refused.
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

  // A group written `like` another, neither of them holding the other, is a copy.
  const copies = new Set(likes.filter((like) => !related(like)).map((like) => like.id));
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

  return likes.map((like): LikeRefusal | undefined => {
    if (related(like)) return { reason: 'relation' };
    const holder = copyAround(like.id);
    if (holder !== undefined) return { reason: 'inside-copy', copy: holder };
    const targetHolder = copyAround(like.target);
    if (targetHolder !== undefined) return { reason: 'target-in-copy', copy: targetHolder };
    if (restsOn(like.target, like.id)) return { reason: 'circle' };
    kept.set(like.id, like.target);
    return undefined;
  });
}
