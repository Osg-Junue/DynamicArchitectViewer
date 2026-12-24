// The rules of `like` (docs/reference/specification.md, `like`), stated on the rectangles of a finished
// layout and read from the document alone. Nothing of the engine is asked, neither its pairs of
// groups nor its own tests of them: a test that borrows the engine's predicate passes with it.

import type { DavDocument } from '../../model/types';
import type { Layout, Rect } from '../metrics';

/** Rectangles that differ by less than this are the same. */
const EPS = 0.5;

interface Part {
  id: string;
  parent: string;
  /** A node by its icon (and `:m` on a border), a subgroup by the icons of its own nodes. */
  kind: string;
  group: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface LikeBroken {
  /**
   * Groups written `like` another (`copy~original`) that are not drawn at its width, or not with
   * its inside: each part of the two, nested parts included, stands where a part of the other of
   * the same kind stands, unless only one of the two has it (no part of that kind is left over in
   * the corresponding group of the other), and then not on a node of the other. The two, and two
   * subgroups that stand at the same place in them, are of one height as well, unless the less
   * high of them ends where what it holds ends. That is for the end of a pile alone: for a group
   * below which no group drawn like it stands in its parent, and round which no group stands
   * above one drawn like that.
   */
  notAlike: string[];
  /**
   * Of the groups joined by likes that stand under one parent, the pairs (`first>second`, in the
   * order written) of which the second does not stand below the first. Where every two of them
   * are stages of a pipeline (one follows the other in the flow, and no sibling feeds both), under
   * that parent and under each group drawn like it that has both, they may stand in a row: then
   * none is counted.
   */
  apart: string[];
  /** The pairs that stand in order, but not in one column of one width. */
  beside: string[];
}

export function likeBroken(doc: DavDocument, layout: Layout): LikeBroken {
  const rect = (id: string): Rect | undefined => layout.groups[id] ?? layout.nodes[id];
  const groups = new Map(doc.groups.map((g) => [g.id, g]));
  const content = new Map<string, string[]>(doc.groups.map((g) => [g.id, []]));
  for (const n of doc.nodes) if (n.parentId) content.get(n.parentId)?.push(n.icon);
  const kids = new Map<string, Array<{ id: string; group: boolean; kind: string }>>(
    doc.groups.map((g) => [g.id, []]),
  );
  for (const g of doc.groups) {
    if (!g.parentId) continue;
    const kind = `g:${[...(content.get(g.id) ?? [])].sort().join(',')}`;
    kids.get(g.parentId)?.push({ id: g.id, group: true, kind });
  }
  for (const n of doc.nodes) {
    if (!n.parentId) continue;
    const kind = `n:${n.icon}${n.mount === 'border' ? ':m' : ''}`;
    kids.get(n.parentId)?.push({ id: n.id, group: false, kind });
  }
  const parentOf = new Map<string, string>([
    ...doc.groups.map((g): [string, string] => [g.id, g.parentId ?? '']),
    ...doc.nodes.map((n): [string, string] => [n.id, n.parentId ?? '']),
  ]);
  const partsOf = (gid: string, g: Rect): Part[] => {
    const out: Part[] = [];
    const walk = (id: string): void => {
      for (const k of kids.get(id) ?? []) {
        const r = rect(k.id);
        if (r) {
          out.push({
            id: k.id,
            parent: id,
            kind: k.kind,
            group: k.group,
            x: r.x - g.x,
            y: r.y - g.y,
            w: r.width,
            h: r.height,
          });
        }
        if (k.group) walk(k.id);
      }
    };
    walk(gid);
    return out;
  };
  const same = (p: Part, q: Part): boolean =>
    p.kind === q.kind &&
    Math.abs(p.x - q.x) < EPS &&
    Math.abs(p.y - q.y) < EPS &&
    Math.abs(p.w - q.w) < EPS &&
    // how high a group is, is judged with its pile (`endsFree`)
    (p.group || Math.abs(p.h - q.h) < EPS);
  const overlaps = (p: Part, q: Part): boolean =>
    p.x < q.x + q.w - EPS &&
    q.x < p.x + p.w - EPS &&
    p.y < q.y + q.h - EPS &&
    q.y < p.y + p.h - EPS;

  /** Each pair written `like`: what is wrong with it, and the groups that stand at one place in the two. */
  const pairs: Array<{ name: string; why: string[]; atOnePlace: Array<[string, string]> }> = [];
  for (const g of doc.groups) {
    if (g.like === undefined || !groups.has(g.like)) continue;
    const a = rect(g.like);
    const b = rect(g.id);
    if (!a || !b) continue;
    const why: string[] = [];
    const atOnePlace: Array<[string, string]> = [[g.id, g.like]];
    if (Math.abs(a.width - b.width) >= EPS) why.push(`width ${a.width} against ${b.width}`);
    const A = partsOf(g.like, a);
    const B = partsOf(g.id, b);
    const used = new Set<number>();
    const leftB: Part[] = [];
    const corr = new Map<string, string>([[g.id, g.like]]);
    for (const q of B) {
      const i = A.findIndex((p, k) => !used.has(k) && same(p, q));
      if (i < 0) {
        leftB.push(q);
        continue;
      }
      used.add(i);
      if (!q.group) continue;
      corr.set(q.id, (A[i] as Part).id);
      atOnePlace.push([q.id, (A[i] as Part).id]);
    }
    const leftA = A.filter((_, k) => !used.has(k));
    for (const q of leftB) {
      const pa = corr.get(q.parent);
      if (pa !== undefined && leftA.some((p) => p.kind === q.kind && p.parent === pa)) {
        why.push(`${q.id} not where its match stands`);
        break;
      }
      if (!q.group && A.some((p) => !p.group && overlaps(p, q))) {
        why.push(`${q.id} on a node of the original`);
        break;
      }
    }
    if (why.length === 0) {
      for (const p of leftA) {
        if (!p.group && B.some((q) => !q.group && overlaps(p, q))) {
          why.push(`${p.id} of the original on another node of the copy`);
          break;
        }
      }
    }
    pairs.push({ name: `${g.id}~${g.like}`, why, atOnePlace });
  }

  // The groups drawn like one another: those a `like` joins, and those at one place in two of them.
  const drawnUp = new Map<string, string>(doc.groups.map((g) => [g.id, g.id]));
  const drawnAs = (x0: string): string => {
    let x = x0;
    while (drawnUp.get(x) !== x) x = drawnUp.get(x) as string;
    return x;
  };
  for (const { atOnePlace } of pairs) {
    for (const [x, y] of atOnePlace) drawnUp.set(drawnAs(x), drawnAs(y));
  }
  /**
   * Whether g may end where what it holds ends: no group drawn like it stands below it in its
   * parent, and no group round it stands above one drawn like that.
   */
  const endsFree = (g: string): boolean => {
    for (let x: string | undefined = g; x !== undefined && x !== ''; x = parentOf.get(x)) {
      const rx = rect(x);
      if (!rx) continue;
      for (const y of doc.groups) {
        const ry = rect(y.id);
        if (y.id === x || !ry || drawnAs(y.id) !== drawnAs(x)) continue;
        if (parentOf.get(y.id) !== parentOf.get(x)) continue;
        const inColumn = ry.x < rx.x + rx.width - EPS && rx.x < ry.x + ry.width - EPS;
        if (inColumn && ry.y >= rx.y + rx.height - EPS) return false;
      }
    }
    return true;
  };
  const notAlike: string[] = [];
  for (const { name, why, atOnePlace } of pairs) {
    for (const [x, y] of atOnePlace) {
      const rx = rect(x) as Rect;
      const ry = rect(y) as Rect;
      if (Math.abs(rx.height - ry.height) < EPS) continue;
      const [low, high] = rx.height < ry.height ? [x, y] : [y, x];
      if (endsFree(low)) continue;
      why.push(`${low} ends sooner than ${high}, above a group drawn like it`);
      break;
    }
    if (why.length > 0) notAlike.push(`${name}: ${why.join('; ')}`);
  }

  // the groups joined by likes, by parent
  const up = new Map<string, string>(doc.groups.map((g) => [g.id, g.id]));
  const find = (x0: string): string => {
    let x = x0;
    while (up.get(x) !== x) x = up.get(x) as string;
    return x;
  };
  const inLike = new Set<string>();
  for (const g of doc.groups) {
    if (g.like === undefined || !groups.has(g.like)) continue;
    up.set(find(g.id), find(g.like));
    inLike.add(g.id);
    inLike.add(g.like);
  }
  const sets = new Map<string, string[]>();
  for (const g of doc.groups) {
    if (!inLike.has(g.id)) continue;
    const key = `${find(g.id)}\u0000${g.parentId ?? ''}`;
    sets.set(key, [...(sets.get(key) ?? []), g.id]);
  }
  const childOf = (id: string, p: string): string | undefined => {
    for (let x: string | undefined = id; x !== undefined && x !== ''; x = parentOf.get(x)) {
      if (parentOf.get(x) === p) return x;
    }
    return undefined;
  };
  const apart: string[] = [];
  const beside: string[] = [];
  /**
   * Whether every two of `members`, children of p, are stages of a pipeline under p: one follows
   * the other in the flow, and no child of p feeds both.
   */
  const pipelines = (p: string, members: readonly string[]): boolean => {
    const flow = new Map<string, Set<string>>();
    const into = new Map<string, Set<string>>();
    const add = (map: Map<string, Set<string>>, k: string, v: string): void => {
      map.set(k, (map.get(k) ?? new Set<string>()).add(v));
    };
    for (const st of doc.steps) {
      const lines = [
        ...st.animations.map((l) => ({ l, isFlow: true })),
        ...st.statics.map((l) => ({ l, isFlow: false })),
      ];
      for (const { l, isFlow } of lines) {
        const ends =
          l.direction === 'bidirectional' ? [l.from, l.to, l.to, l.from] : [l.from, l.to];
        for (let i = 0; i < ends.length; i += 2) {
          const cu = childOf(ends[i] as string, p);
          const cv = childOf(ends[i + 1] as string, p);
          if (cu === undefined || cv === undefined || cu === cv) continue;
          // The way back of a two-way line feeds the end it comes to, but makes no stage.
          if (isFlow && i === 0) add(flow, cu, cv);
          add(into, cv, cu);
        }
      }
    }
    const reach = (a: string, b: string): boolean => {
      const seen = new Set([a]);
      const queue = [a];
      for (let i = 0; i < queue.length; i++) {
        for (const y of flow.get(queue[i] as string) ?? []) {
          if (y === b) return true;
          if (!seen.has(y)) {
            seen.add(y);
            queue.push(y);
          }
        }
      }
      return false;
    };
    const pipeline = (a: string, b: string): boolean => {
      const ib = into.get(b) ?? new Set<string>();
      for (const c of into.get(a) ?? []) if (c !== b && ib.has(c)) return false;
      return reach(a, b) || reach(b, a);
    };
    return members.every((a, i) => members.every((b, j) => j <= i || pipeline(a, b)));
  };
  const inside = (id: string, g: string): boolean => {
    for (let x: string | undefined = id; x !== undefined && x !== ''; x = parentOf.get(x)) {
      if (x === g) return true;
    }
    return false;
  };
  /** The groups drawn like g: those joined to it by likes, and its match in those of its parents. */
  const drawnLike = (g: string): string[] => {
    const out: string[] = [];
    const rg = rect(g);
    for (let x: string | undefined = g; rg && x !== undefined && x !== ''; x = parentOf.get(x)) {
      const rx = rect(x);
      if (!rx || !inLike.has(x)) continue;
      for (const y of inLike) {
        const ry = rect(y);
        if (y === x || !ry || find(y) !== find(x)) continue;
        // at its place and of its width: one of the two may end sooner (`endsFree`)
        const at = (r: Rect): boolean =>
          Math.abs(r.x - ry.x - (rg.x - rx.x)) < EPS &&
          Math.abs(r.y - ry.y - (rg.y - rx.y)) < EPS &&
          Math.abs(r.width - rg.width) < EPS;
        const match = doc.groups.find(
          (h) => inside(h.id, y) && rect(h.id) && at(rect(h.id) as Rect),
        );
        if (match && match.id !== g) out.push(match.id);
      }
    }
    return out;
  };
  for (const members of sets.values()) {
    if (members.length < 2) continue;
    const p = parentOf.get(members[0] as string) as string;
    // a row where every two are stages of a pipeline under p and under each group drawn like p
    let row = pipelines(p, members);
    const rp = p === '' ? undefined : rect(p);
    for (const q of row && rp ? drawnLike(p) : []) {
      const rq = rect(q) as Rect;
      const from = rp as Rect;
      const there = members.map(
        (a) =>
          doc.groups.find((h) => {
            const ra = rect(a);
            const rh = rect(h.id);
            return (
              h.parentId === q &&
              ra !== undefined &&
              rh !== undefined &&
              Math.abs(rh.x - rq.x - (ra.x - from.x)) < EPS &&
              Math.abs(rh.y - rq.y - (ra.y - from.y)) < EPS
            );
          })?.id,
      );
      // a group drawn like p that lacks one of two asks nothing of those two
      for (let i = 0; i < there.length; i++) {
        for (let j = i + 1; j < there.length; j++) {
          const a = there[i];
          const b = there[j];
          if (a !== undefined && b !== undefined && !pipelines(q, [a, b])) row = false;
        }
      }
    }
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        const x = members[i] as string;
        const y = members[j] as string;
        const rx = rect(x);
        const ry = rect(y);
        if (!rx || !ry || row) continue;
        if (!(rx.y + rx.height <= ry.y + EPS)) apart.push(`${x}>${y}`);
        else if (Math.abs(rx.x - ry.x) >= EPS || Math.abs(rx.width - ry.width) >= EPS)
          beside.push(`${x}>${y}`);
      }
    }
  }
  return { notAlike, apart, beside };
}
