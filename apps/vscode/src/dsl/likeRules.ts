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
 * refusals turn in a circle and no judgment settles, the judgment kept is one in which no like
 * holds inside a copy, nor names a group inside one (`judgeLikes`).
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

  const judge = (): Array<LikeRefusal | undefined> => {
    kept.clear();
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
  };
  const within = (x: ReadonlySet<string>, y: ReadonlySet<string>): boolean =>
    [...x].every((id) => y.has(id));
  const every = copies;
  const tried: Array<Set<string>> = [];
  let refusals = judge();
  for (let round = 0; ; round++) {
    const now = new Set(kept.keys());
    if (now.size === copies.size && within(now, copies)) return refusals;
    tried.push(copies);
    if (round >= likes.length) break;
    copies = now;
    refusals = judge();
  }
  // Refusals that turn in a circle settle on no judgment: likes that each make a group a copy
  // that refuses another of them (one inside a copy, one naming a group inside a copy), so that
  // taking one set of copies keeps the other likes and taking those refuses the first. Then the
  // judgment is the one made with the most copies of those tried whose kept likes are all among
  // the copies it took, so that no like holds inside a group whose like holds, nor names a group
  // inside one; where there is none, every group with a `like` is taken for a copy.
  for (const c of [...tried].sort((p, q) => q.size - p.size)) {
    copies = c;
    refusals = judge();
    if (within(new Set(kept.keys()), copies)) return refusals;
  }
  copies = every;
  return judge();
}
