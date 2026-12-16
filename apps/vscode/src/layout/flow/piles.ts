/**
 * What groups drawn alike ask of the arrangement, worked out once from the model (`pilesOf`): who
 * takes the inside of whom, which of them stand in a pile, one above the other, and which lines of a
 * box they share may lead either way.
 */
import type { Edge, Model } from './model';

/**
 * A pile of groups written `like` one another as the one column it is drawn as, in its parent or in
 * a box drawn like that parent.
 */
export interface Column {
  box: number;
  /** In the order written: the first stands on top. */
  members: number[];
  /**
   * The variables across that are one in the column, as `first, other, ...`: the left (and the
   * right of a group) of each member and of every box inside it, with those of the first member.
   */
  vars: Int32Array;
}

/** Another group drawn like one, and which child stands for which. */
export interface Peer {
  box: number;
  to: Map<number, number>;
  written: boolean;
}

export interface Piles {
  /** The group each follower follows (`Model.followers`); -1 for a box that follows none. */
  leadOf: Int32Array;
  /** For a group drawn alike with others: each of the others. */
  peers: Map<number, Peer[]>;
  /** Pairs of sibling groups built the same way that stand at the same stage of the flow, the one written first named first. */
  copies: Array<[number, number]>;
  /** Pairs of sibling groups written `like` one another, the one written first named first. */
  alike: Array<[number, number]>;
  /**
   * The groups written `like` one another under one parent of which every pair is in `alike`, in
   * the order written: each pile is to stand as one column.
   */
  piles: number[][];
  /** Two piles of one box (indexes into `piles`): their columns must not cross. */
  pilePairs: Array<[number, number]>;
  /** Each pile as one column, in its parent and in every box drawn like that parent. */
  columns: Column[];
  /** Two columns of one box (indexes into `columns`). */
  columnPairs: Array<[number, number]>;
  /** 1 for a line that may lead either way: one of a box shared by groups drawn alike (`freeShared`). */
  free: Uint8Array;
}

/**
 * The box at the head of the leaders of box x (x itself where it follows none), and for each box of
 * that one's subtree the box of x's subtree that stands for it: the arrangement x takes from its
 * leaders, child for child.
 */
export function partsOf(
  m: Model,
  leadOf: Int32Array,
  x: number,
): { root: number; parts: Map<number, number> } {
  const chain = [x];
  for (let l = leadOf[x] as number; l >= 0; l = leadOf[l] as number) chain.push(l);
  const root = chain[chain.length - 1] as number;
  let parts = new Map<number, number>();
  const all = (b: number): void => {
    parts.set(b, b);
    if (m.isGroup[b]) for (const k of m.kids[b] as number[]) all(k);
  };
  all(root);
  for (let i = chain.length - 2; i >= 0; i--) {
    const step = partsOfFollower(m, chain[i + 1] as number, chain[i] as number);
    const next = new Map<number, number>();
    for (const [r, at] of parts) {
      const to = step.get(at);
      if (to !== undefined) next.set(r, to);
    }
    parts = next;
  }
  return { root, parts };
}

/** For each box of the subtree of a leader, itself first, the box of its follower that stands for it. */
export function partsOfFollower(m: Model, leader: number, follower: number): Map<number, number> {
  const out = new Map<number, number>();
  const walk = (a: number, b: number): void => {
    out.set(a, b);
    const entry = (m.followers.get(a) ?? []).find((f) => f.target === b);
    for (const ka of entry ? (m.kids[a] as number[]) : []) {
      const kb = entry?.map.get(ka);
      if (kb !== undefined) walk(ka, kb);
    }
  };
  walk(leader, follower);
  return out;
}

/** Works it all out. Without `stack`, groups written `like` are treated like groups found to be copies. */
export function pilesOf(m: Model, stack: boolean): Piles {
  const leadOf = new Int32Array(m.n).fill(-1);
  for (const [a, list] of m.followers) for (const f of list) leadOf[f.target] = a;
  const flow = flowBetween(m);
  const copies: Array<[number, number]> = [];
  const alike: Array<[number, number]> = [];
  const piles: number[][] = [];
  const free = new Uint8Array(Math.max(1, m.edges.length));
  for (const { members, written } of classesOf(m)) {
    const pile = written && stack && !standsInRow(m, leadOf, members, flow.serial);
    for (const [a, b] of pairsOf(members)) {
      if (pile) alike.push([a, b]);
      else if (flow.sameStage(a, b)) copies.push([a, b]);
    }
    if (pile) piles.push(members);
    if (pile || copies.some(([a]) => members.includes(a))) freeShared(m, new Set(members), free);
  }
  const columns = columnsOf(m, leadOf, piles);
  const indexes = (list: readonly unknown[]): number[] => list.map((_, i) => i);
  const boxOf = (i: number): number => m.parent[(piles[i] as number[])[0] as number] as number;
  return {
    leadOf,
    peers: peersOf(m),
    copies,
    alike,
    piles,
    pilePairs: pairsOf(indexes(piles)).filter(([i, j]) => boxOf(i) === boxOf(j)),
    columns,
    columnPairs: pairsOf(indexes(columns)).filter(
      ([i, j]) => (columns[i] as Column).box === (columns[j] as Column).box,
    ),
    free,
  };
}

/** Every two of a list, in its order. */
function pairsOf(list: readonly number[]): Array<[number, number]> {
  return list.flatMap((a, i) => list.slice(i + 1).map((b): [number, number] => [a, b]));
}

/** For each group drawn alike with others, the others (`Piles.peers`). */
function peersOf(m: Model): Map<number, Peer[]> {
  const peers = new Map<number, Peer[]>();
  for (const [a, list] of m.followers) {
    const members = [
      { box: a, fromLead: new Map((m.kids[a] as number[]).map((k) => [k, k])), written: true },
      ...list.map((f) => ({ box: f.target, fromLead: f.map, written: f.written })),
    ];
    for (const x of members) {
      const others = peers.get(x.box) ?? [];
      for (const y of members) {
        if (y === x) continue;
        const to = new Map<number, number>();
        for (const [ka, kx] of x.fromLead) {
          const ky = y.fromLead.get(ka);
          if (ky !== undefined) to.set(kx, ky);
        }
        others.push({ box: y.box, to, written: x.written && y.written });
      }
      peers.set(x.box, others);
    }
  }
  return peers;
}

/** Whether a line joins two children of one box: neither of its ends is the box itself. */
const between = (e: Edge): boolean => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;

/** How siblings stand to one another in the flow. */
function flowBetween(m: Model): {
  /** Stages of a pipeline: one only follows the other in the flow, and nothing feeds both. */
  serial: (a: number, b: number) => boolean;
  /** Whether two stand at the same stage: something feeds both, or as many stages come before them. */
  sameStage: (a: number, b: number) => boolean;
} {
  const { n } = m;
  // The stage of a child in its box: one after the last sibling that feeds it. A static line or a
  // response feeds only a child that no line of the flow reaches.
  const fedBy: number[][] = Array.from({ length: n }, () => []);
  const reached = new Uint8Array(n);
  for (const e of m.edges) if (e.kind === 0 && between(e)) reached[e.cv] = 1;
  // Every sibling a line comes from, whatever the line and as it is written (`feeds`): two
  // copies fed from the same place stand at the same stage, even when a line also runs from
  // one copy to the other, the place answers a copy by the other half of a two-way line, or by
  // a line written back, or a line from a copy closes a loop.
  const sources: Array<Set<number>> = Array.from({ length: n }, () => new Set<number>());
  for (const [cu, cv] of m.feeds) (sources[cv] as Set<number>).add(cu);
  // The siblings a line of the flow comes from, the way the flow runs: a static line makes no
  // stage of a pipeline, nor does the way back of a two-way line, kept where the way it is
  // written closes a loop (`reply`).
  const flowFrom: number[][] = Array.from({ length: n }, () => []);
  for (const e of m.edges) {
    if (e.kind === 1 || !between(e)) continue;
    if (e.kind === 0 && !e.reply) (flowFrom[e.cv] as number[]).push(e.cu);
    if (e.kind !== 0 && reached[e.cv]) continue;
    (fedBy[e.cv] as number[]).push(e.cu);
  }
  const stage = new Int32Array(n).fill(-1);
  const depth = (c: number): number => {
    if ((stage[c] as number) >= 0) return stage[c] as number;
    stage[c] = 0; // a child met again on its own way back counts as the start
    let d = 0;
    for (const f of fedBy[c] as number[]) d = Math.max(d, depth(f) + 1);
    stage[c] = d;
    return d;
  };
  /** Whether the flow leads from `earlier` to `later`, straight or by way of other siblings. */
  const follows = (later: number, earlier: number): boolean => {
    const seen = new Set<number>([later]);
    for (const c of seen) {
      for (const f of flowFrom[c] as number[]) {
        if (f === earlier) return true;
        seen.add(f);
      }
    }
    return false;
  };
  const sharesSource = (a: number, b: number): boolean =>
    [...(sources[a] as Set<number>)].some((c) => c !== b && (sources[b] as Set<number>).has(c));
  return {
    serial: (a, b) => !sharesSource(a, b) && (follows(a, b) || follows(b, a)),
    sameStage: (a, b) => sharesSource(a, b) || depth(a) === depth(b),
  };
}

/**
 * Box p and every box drawn like it (its leader, and every box that follows one of them), each as
 * the map from the children of p to its own. With `written`, only the boxes a `like` makes so
 * (copies, copies of copies, their counterparts inside copies): not twins.
 */
function drawnLike(
  m: Model,
  leadOf: Int32Array,
  p: number,
  written = false,
): Array<Map<number, number>> {
  let up = new Map<number, number>((m.kids[p] as number[]).map((k) => [k, k]));
  let root = p;
  for (let lead = leadOf[root] as number; lead >= 0; lead = leadOf[root] as number) {
    const entry = (m.followers.get(lead) ?? []).find((f) => f.target === root);
    if (written && !entry?.written) break;
    const back = new Map<number, number>();
    for (const [kl, kf] of entry?.map ?? []) back.set(kf, kl);
    up = through(up, back);
    root = lead;
  }
  const out: Array<Map<number, number>> = [];
  const down = (box: number, map: Map<number, number>): void => {
    out.push(map);
    for (const f of m.followers.get(box) ?? []) {
      if (!written || f.written) down(f.target, through(map, f.map));
    }
  };
  down(root, up);
  return out;
}

/** Where `map` leads, taken on by `on`; what `on` does not know is left out. */
function through(
  map: ReadonlyMap<number, number>,
  on: ReadonlyMap<number, number>,
): Map<number, number> {
  const out = new Map<number, number>();
  for (const [k, at] of map) {
    const to = on.get(at);
    if (to !== undefined) out.set(k, to);
  }
  return out;
}

/** The sibling groups drawn alike, in the order they are written; whether a `like` says so. */
function classesOf(m: Model): Array<{ members: number[]; written: boolean }> {
  const classes = new Map<number, number[]>();
  const written = new Set<number>();
  for (const tp of m.twinPairs) {
    if (!tp.siblings) continue;
    const members = classes.get(tp.a) ?? [tp.a];
    members.push(tp.b);
    classes.set(tp.a, members);
    if (tp.written) written.add(tp.a);
  }
  // Copies of one original that stand under one parent, the original elsewhere, stand there as
  // copies of one another do: they are a class of their own in that parent.
  const apart = new Map<string, number[]>();
  for (const tp of m.twinPairs) {
    if (tp.siblings || !tp.written) continue;
    const key = `${tp.a} ${m.parent[tp.b]}`;
    apart.set(key, [...(apart.get(key) ?? []), tp.b]);
  }
  for (const list of apart.values()) {
    if (list.length < 2) continue;
    const key = -1 - (list[0] as number);
    classes.set(key, list);
    written.add(key);
  }
  return [...classes].map(([lead, members]) => ({
    members: members.sort((a, b) => a - b),
    written: written.has(lead),
  }));
}

/**
 * Whether groups written `like` one another may stand in a row: only where every two of them are
 * stages of a pipeline, under their parent and under every box drawn like it where both are (a box
 * that lacks one of the two asks nothing of them). Otherwise all of them stand one above the other.
 * Sets `members` in the order of the box where their likes are written, whichever box leads: a copy
 * takes them with the rest of its original's inside.
 */
function standsInRow(
  m: Model,
  leadOf: Int32Array,
  members: number[],
  serial: (a: number, b: number) => boolean,
): boolean {
  // a twin of the parent is no copy: its lines make no stage of a pipeline here
  const maps = drawnLike(m, leadOf, m.parent[members[0] as number] as number, true);
  for (const map of maps) {
    const there = members.map((x) => map.get(x) ?? -1);
    if (there.some((x) => x < 0 || m.phantom[x])) continue;
    if (!there.some((x) => (m.likeOf[x] as number) >= 0)) continue;
    const at = new Map(members.map((x, i) => [x, there[i] as number]));
    members.sort((a, b) => (at.get(a) as number) - (at.get(b) as number));
    break;
  }
  return pairsOf(members).every(([x, y]) =>
    maps.every((map) => {
      const a = map.get(x);
      const b = map.get(y);
      if (a === undefined || b === undefined || m.phantom[a] || m.phantom[b]) return true;
      return serial(a, b);
    }),
  );
}

/**
 * A box that two or more of the sibling groups `alike` have lines with, and that feeds none of
 * them, is shared by them: it is no stage of the flow, and stands best between them. So its static
 * lines and responses with them lead either way (`Piles.free`).
 */
function freeShared(m: Model, alike: ReadonlySet<number>, free: Uint8Array): void {
  const lines = new Map<number, number[]>();
  const users = new Map<number, Set<number>>();
  const feeds = new Set<number>();
  for (const [ei, e] of m.edges.entries()) {
    if (!between(e) || alike.has(e.cu) === alike.has(e.cv)) continue;
    const [box, user] = alike.has(e.cv) ? [e.cu, e.cv] : [e.cv, e.cu];
    lines.set(box, [...(lines.get(box) ?? []), ei]);
    users.set(box, (users.get(box) ?? new Set()).add(user));
    if (e.kind === 0 && e.cu === box) feeds.add(box);
  }
  for (const [box, of] of lines) {
    if (feeds.has(box) || (users.get(box) as Set<number>).size < 2) continue;
    for (const ei of of) if ((m.edges[ei] as Edge).kind >= 2) free[ei] = 1;
  }
}

/** Each pile as one column, in its parent and in every box drawn like that parent. */
function columnsOf(
  m: Model,
  leadOf: Int32Array,
  piles: ReadonlyArray<readonly number[]>,
): Column[] {
  const out: Column[] = [];
  for (const pile of piles) {
    for (const map of drawnLike(m, leadOf, m.parent[pile[0] as number] as number)) {
      const members = pile.map((x) => map.get(x));
      if (members.some((x) => x === undefined)) continue;
      const of = (members as number[]).map((x) => partsOf(m, leadOf, x));
      const first = of[0] as { root: number; parts: Map<number, number> };
      if (of.some((o) => o.root !== first.root)) continue;
      const vars: number[] = [];
      for (const [r, a] of first.parts) {
        for (const { parts } of of.slice(1)) {
          const b = parts.get(r);
          if (b === undefined || b === a) continue;
          vars.push(2 * a, 2 * b);
          if (m.isGroup[a]) vars.push(2 * a + 1, 2 * b + 1);
        }
      }
      const box = m.parent[members[0] as number] as number;
      out.push({ box, members: members as number[], vars: Int32Array.from(vars) });
    }
  }
  return out;
}
