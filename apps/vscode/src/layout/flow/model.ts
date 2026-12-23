/** The diagram as the search sees it: boxes, their children, and the lines classified. */
import { selfLoopNodeIds } from '../../model/connections';
import type { DavDocument } from '../../model/types';
import {
  lineLabelGap,
  nodeWidth,
  SELF_LOOP_ROOM,
  stopsGap,
  zoneMinWidth,
  zoneNeededWidth,
} from '../metrics';
import { arrangeAlike, type Follower, likePlaces, shareRoom, type TwinPair } from './alike';
import { type FlowParams, NW } from './params';

/**
 * How a line counts, its ends in the order they stand: u before v.
 * 0: the work runs from u to v, or u asks and v answers on one two-way line.
 * 1: a line from u to v that closes a loop: the flow already led from v to u.
 * 2: static.
 * 3: a response, drawn from v, which answers, back to u, which asked. Where the work already leads
 *    from the one who answers to the one who asked, that order stays: u is then the one who answers.
 */
export type EdgeKind = 0 | 1 | 2 | 3;

/** In `Model.pairs`: the two boxes are in `Model.linked`, in `Model.boxLinked`. */
export const LINKED = 1;
export const BOX_LINKED = 2;

export interface Edge {
  u: number;
  v: number;
  kind: EdgeKind;
  w: number;
  lca: number;
  cu: number;
  cv: number;
  /** Of the lines of the flow that leave u, the one a reader follows (`setMain`). */
  main: boolean;
  /**
   * Written one way (`-->`, `..>`) and kept that way, with `animate` or `static`: it is held to the
   * rule of the arrows (`FlowParams.ahead`). A round trip, a response and a line that closes a loop
   * are not.
   */
  work: boolean;
  /**
   * A two-way line kept the way back (v to u is the way it is written back), as the way it is
   * written closes a loop: the flow runs it so, but it makes no stage of a pipeline.
   */
  reply: boolean;
}

/** What a diagram is written with, and what its names and labels ask of its final coordinates. */
export interface Names {
  ids: string[];
  labels: string[];
  minW: Float64Array;
  /** How far the name of a group reaches from its left border. */
  titleEnd: Float64Array;
  /** The gap two neighbouring nodes need for the label of the line between them. */
  labelNeed: Map<number, number>;
  /** The gap they need one above the other, for the numbers of the packets on that line (`stopsGap`). */
  stopsNeed: Map<number, number>;
  /** How far the texts of a node reach past its cell, on each side (`nodeWidth`). */
  over: Float64Array;
}

export interface Model extends Names {
  n: number;
  isGroup: Uint8Array;
  parent: Int32Array;
  kids: number[][];
  tin: Int32Array;
  tout: Int32Array;
  edges: Edge[];
  flowIdx: Float64Array;
  grank: Int32Array;
  hasIcon: Uint8Array;
  loop: Float64Array;
  connected: Uint8Array;
  dag: number[][];
  /** For a box that leads others built the same way: each follower and which child goes where. */
  followers: Map<number, Follower[]>;
  isFollower: Uint8Array;
  /** 1 for a group that participates in an explicit `like` relationship. */
  inLike: Uint8Array;
  /** The group a group is written `like`, where that `like` holds; -1 for every other box. */
  likeOf: Int32Array;
  /** Sibling groups built the same way, with the nodes that correspond. */
  twinPairs: TwinPair[];
  /** 1 for an empty place kept in a group written `like` another that has a part this one lacks. */
  phantom: Uint8Array;
  /** 1 for a node written `mount: border` inside a group. */
  mounted: Uint8Array;
  /**
   * Pairs of nodes joined by a line, and pairs of sibling boxes joined by a line that ends at a box:
   * they keep the gap of a line between them. Groups written `like` one another keep one
   * another's gaps too (`shareRoom`).
   */
  linked: Set<number>;
  boxLinked: Set<number>;
  /**
   * `linked` and `boxLinked` as a table of n by n, each pair both ways round (`a * n + b`): `LINKED`
   * and `BOX_LINKED` set where the pair is in them. The packing reads a pair for every two children
   * of a box each time it is packed: a table is read far quicker than a set is looked in. One byte
   * a pair (a diagram of 300 boxes: 90 kB).
   */
  pairs: Uint8Array;
  /**
   * Lines that close a loop, as they are written, each with the way the diagram already led from
   * its end back to its start.
   */
  closing: Array<{ u: number; v: number; way: number[] }>;
  /**
   * Every line as it is written, static ones too, as the two siblings it joins under the box where
   * its ends meet: the one it comes from and the one it goes to. A two-way line runs both ways, and
   * so does a response, which the one it goes to asked for. A line written both ways, or one that
   * closes a loop, is here each time and the way it is written (the lines of the flow, `edges`,
   * keep one line for each pair, the way the flow runs). A line within one child of that box, or
   * from that box itself, is not here.
   */
  feeds: Array<readonly [number, number]>;
  /** For each group s: edge indices (ascending) with node endpoints and e.lca inside s, e.cu/cv !== e.lca. */
  rulesEdges: Int32Array[];
  /** For each box s: edge indices (ascending) with (inside(u, s) && u !== s) || (inside(v, s) && v !== s). */
  subtreeEdges: Int32Array[];
  /** Parallel bitmask to subtreeEdges[s]: bit 1=inU, bit 2=inV, bit 4=uGrp, bit 8=vGrp, bit 16=(cu!=lca && cv!=lca). */
  subtreeEdgeMask: Uint8Array[];
  /** Structure-of-Arrays edge fields for cache-friendly inner loops. */
  eU: Int32Array;
  eV: Int32Array;
  eCu: Int32Array;
  eCv: Int32Array;
  eLca: Int32Array;
  eKind: Uint8Array;
  /** 1 for a line held to the rule of the arrows (`Edge.work`). */
  eWork: Uint8Array;
  /** 1 for a line back between two nodes: a response, or a line that closes a loop. */
  eBack: Uint8Array;
  /** Whether there is such a line. */
  hasBack: boolean;
  eW: Float64Array;
}

export function buildModel(doc: DavDocument, prm: FlowParams): Model {
  const ids: string[] = [''];
  const index = new Map<string, number>();
  for (const g of doc.groups) {
    if (index.has(g.id)) continue;
    index.set(g.id, ids.length);
    ids.push(g.id);
  }
  const nGroups = ids.length;
  for (const nd of doc.nodes) {
    if (index.has(nd.id)) continue;
    index.set(nd.id, ids.length);
    ids.push(nd.id);
  }
  // Groups written `like` one another: where one lacks a part the other has, an empty place is kept.
  const like = likePlaces(doc, ids.length);
  const { phantomSpecs } = like;
  const nReal = ids.length;
  for (const ph of phantomSpecs) {
    if (index.has(ph.id)) continue;
    index.set(ph.id, ids.length);
    ids.push(ph.id);
  }
  const n = ids.length;
  const isGroup = new Uint8Array(n);
  const parent = new Int32Array(n);
  const phantom = new Uint8Array(n);
  const mounted = new Uint8Array(n);
  const kids: number[][] = Array.from({ length: n }, () => []);
  const labels: string[] = new Array(n).fill('');
  const hasIcon = new Uint8Array(n);
  const minW = new Float64Array(n);
  const titleEnd = new Float64Array(n);
  const iconOf: string[] = new Array(n).fill('');
  isGroup[0] = 1;
  parent[0] = -1;
  for (const g of doc.groups) {
    const i = index.get(g.id) as number;
    if (i >= nGroups) continue;
    isGroup[i] = 1;
    parent[i] = g.parentId !== undefined ? (index.get(g.parentId) ?? 0) : 0;
    labels[i] = g.label;
    hasIcon[i] = g.icon !== undefined ? 1 : 0;
    minW[i] = zoneMinWidth(g.label, g.icon !== undefined);
    titleEnd[i] = zoneNeededWidth(g.label, g.icon !== undefined) - 12;
  }
  for (const nd of doc.nodes) {
    const i = index.get(nd.id) as number;
    if (i < nGroups) continue;
    parent[i] = nd.parentId !== undefined ? (index.get(nd.parentId) ?? 0) : 0;
    iconOf[i] = nd.icon;
    if (nd.mount === 'border' && (parent[i] as number) > 0) mounted[i] = 1;
  }
  for (const ph of phantomSpecs) {
    const i = index.get(ph.id) as number;
    if (i < nReal) continue;
    phantom[i] = 1;
    isGroup[i] = ph.group ? 1 : 0;
    parent[i] = index.get(ph.parentId) ?? 0;
    iconOf[i] = ph.icon;
    if (ph.mount === 'border' && (parent[i] as number) > 0) mounted[i] = 1;
  }
  for (let i = 1; i < n; i++) (kids[parent[i] as number] as number[]).push(i);
  const likeOf = new Int32Array(n).fill(-1);
  for (const g of doc.groups) {
    const i = index.get(g.id) as number;
    const to = g.like !== undefined ? index.get(g.like) : undefined;
    if (i < nGroups && to !== undefined && isGroup[to]) likeOf[i] = to;
  }

  const tin = new Int32Array(n);
  const tout = new Int32Array(n);
  {
    let clock = 0;
    const walk = (g: number): void => {
      tin[g] = clock++;
      for (const c of kids[g] as number[]) walk(c);
      tout[g] = clock++;
    };
    walk(0);
  }
  const depthOf = (b: number): number => {
    let d = 0;
    for (let x = b; x > 0; x = parent[x] as number) d++;
    return d;
  };

  const dag: number[][] = Array.from({ length: n }, () => []);
  /** The boxes each search of `reach` has met, by the number of the search: no array per line. */
  const met = new Int32Array(n);
  let search = 0;
  const reach = (a: number, b: number): boolean => {
    if (a === b) return true;
    search++;
    const st = [a];
    met[a] = search;
    while (st.length > 0) {
      const x = st.pop() as number;
      for (const y of dag[x] as number[]) {
        if (y === b) return true;
        if (met[y] !== search) {
          met[y] = search;
          st.push(y);
        }
      }
    }
    return false;
  };
  /** The shortest way the lines read so far lead from a to b, both included. */
  const wayFrom = (a: number, b: number): number[] => {
    const from = new Int32Array(n).fill(-1);
    const queue = [a];
    from[a] = a;
    for (let h = 0; h < queue.length && from[b] === -1; h++) {
      const x = queue[h] as number;
      for (const y of dag[x] as number[]) {
        if (from[y] !== -1) continue;
        from[y] = x;
        queue.push(y);
      }
    }
    if (from[b] === -1) return [a, b];
    const way = [b];
    for (let x = b; x !== a; x = from[x] as number) way.push(from[x] as number);
    return way.reverse();
  };
  const closing: Model['closing'] = [];
  const edges: Edge[] = [];
  /** The box where the ways up from u and v meet, and the child of it each way comes up through. */
  const meet = (u: number, v: number): [lca: number, cu: number, cv: number] => {
    let a = u;
    let b = v;
    let da = depthOf(a);
    let db = depthOf(b);
    let ca = a;
    let cb = b;
    while (da > db) {
      ca = a;
      a = parent[a] as number;
      da--;
    }
    while (db > da) {
      cb = b;
      b = parent[b] as number;
      db--;
    }
    while (a !== b) {
      ca = a;
      cb = b;
      a = parent[a] as number;
      b = parent[b] as number;
    }
    return [a, ca, cb];
  };
  const add = (
    u: number,
    v: number,
    kind: EdgeKind,
    { work = false, reply = false }: { work?: boolean; reply?: boolean } = {},
  ): void => {
    const [lca, cu, cv] = meet(u, v);
    const w = kind === 0 ? prm.wFlow : kind === 2 ? prm.wStatic : prm.wBack;
    edges.push({ u, v, kind, w, lca, cu, cv, main: false, work, reply });
  };
  const pairOf = (u: number, v: number): number => (u < v ? u * n + v : v * n + u);
  /** The ends of a line, the one it is written from first; nothing for one that joins no two boxes. */
  const endsOf = (line: { from: string; to: string }): [number, number] | undefined => {
    const u = index.get(line.from);
    const v = index.get(line.to);
    return u === undefined || v === undefined || u === v ? undefined : [u, v];
  };
  // One line for each pair, kept where the pair is first written: that is the order in which the
  // flow meets the boxes. Which box stands before which is decided by the arrows, in the order of
  // the steps: first by the lines that move the work on (`-->`), then by the round trips, which may
  // run either way, then by the responses. So a round trip never makes a line of work close a loop,
  // and a response sets an order only where the others have set none: neither turns the work round,
  // whichever step it is written in.
  //
  // A pair written `<->` in one step and `-->` in another is a round trip: the one line drawn for it
  // has an arrowhead at both ends, and it may run either way. Its `-->` still has its say in which
  // box stands first: it is read in its place among the lines of work, so that a line written after
  // it that leads back closes a loop (`registry --> deployer`, and in a later step the pull
  // `deployer <-> registry`: were the pair left to the round trips, the registry's line would be out
  // of the order, and a way back from the deployer to the developer, written after it, would turn
  // the flow round). Two things are left to the round trips as before: a `-->` that would close a
  // loop, as a round trip never does; and one that only runs against the way the pair is first
  // written, such as a push `api --> app` after the call `app <-> api`, which runs back along the
  // line of the call as a second `-->` runs back along the first.
  const lines = new Map<number, (() => void) | undefined>();
  const onward: Array<[from: number, to: number, trip: boolean]> = [];
  const trips = new Set<number>();
  /** The box each pair is first written from, by `-->` or `<->`. */
  const firstFrom = new Map<number, number>();
  const responses: Array<[asker: number, sender: number]> = [];
  for (const st of doc.steps) {
    for (const a of st.animations) {
      const ends = endsOf(a);
      if (!ends) continue;
      const [u, v] = ends;
      const pair = pairOf(u, v);
      if (!lines.has(pair)) lines.set(pair, undefined);
      if (a.response) {
        responses.push([v, u]);
        continue;
      }
      const trip = a.direction === 'bidirectional';
      onward.push([u, v, trip]);
      if (trip) trips.add(pair);
      if (!firstFrom.has(pair)) firstFrom.set(pair, u);
    }
  }
  for (const [u, v, trip] of onward) {
    const pair = pairOf(u, v);
    if (trip || lines.get(pair)) continue;
    const roundTrip = trips.has(pair);
    // against the way a round trip is first written: back along it, with no say
    if (roundTrip && firstFrom.get(pair) !== u) continue;
    if (!reach(v, u)) {
      // a round trip stands in the order here, and is held to no arrow
      lines.set(pair, () => add(u, v, 0, { work: !roundTrip }));
      (dag[u] as number[]).push(v);
    } else if (!roundTrip) {
      closing.push({ u, v, way: wayFrom(v, u) });
      lines.set(pair, () => add(u, v, 1));
    }
  }
  for (const [asker, answerer] of onward) {
    const pair = pairOf(asker, answerer);
    if (lines.get(pair)) continue;
    const reply = reach(answerer, asker);
    const [u, v] = reply ? [answerer, asker] : [asker, answerer];
    lines.set(pair, () => add(u, v, 0, { reply }));
    (dag[u] as number[]).push(v);
  }
  /** A response: the one who asked stands first, unless the work leads the other way. */
  const answer = (asker: number, sender: number): (() => void) => {
    const [u, v] = reach(sender, asker) ? [sender, asker] : [asker, sender];
    (dag[u] as number[]).push(v);
    return () => add(u, v, 3);
  };
  for (const [asker, sender] of responses) {
    const pair = pairOf(asker, sender);
    if (!lines.get(pair)) lines.set(pair, answer(asker, sender));
  }
  for (const line of lines.values()) line?.();
  for (const st of doc.steps) {
    for (const s of st.statics) {
      const ends = endsOf(s);
      if (!ends) continue;
      const [u, v] = ends;
      const pair = pairOf(u, v);
      if (lines.has(pair)) continue;
      lines.set(pair, undefined);
      if (s.response) {
        answer(v, u)();
      } else if (reach(v, u)) {
        closing.push({ u, v, way: wayFrom(v, u) });
        add(v, u, 2);
        (dag[v] as number[]).push(u);
      } else {
        add(u, v, 2, { work: s.direction !== 'bidirectional' });
        (dag[u] as number[]).push(v);
      }
    }
  }
  const feeds: Model['feeds'] = [];
  for (const st of doc.steps) {
    for (const line of [...st.animations, ...st.statics]) {
      const u = index.get(line.from);
      const v = index.get(line.to);
      if (u === undefined || v === undefined || u === v) continue;
      const ways: Array<readonly [number, number]> = [[u, v]];
      if (line.direction === 'bidirectional' || line.response) ways.push([v, u]);
      for (const [x, y] of ways) {
        const [lca, cx, cy] = meet(x, y);
        if (cx !== cy && cx !== lca && cy !== lca) feeds.push([cx, cy]);
      }
    }
  }

  // Longest-path rank of every box in the flow.
  const grank = new Int32Array(n);
  {
    const indeg = new Int32Array(n);
    for (let i = 0; i < n; i++)
      for (const y of dag[i] as number[]) indeg[y] = (indeg[y] as number) + 1;
    const q: number[] = [];
    for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
    for (let h = 0; h < q.length; h++) {
      const x = q[h] as number;
      for (const y of dag[x] as number[]) {
        if ((grank[y] as number) < (grank[x] as number) + 1) grank[y] = (grank[x] as number) + 1;
        indeg[y] = (indeg[y] as number) - 1;
        if (indeg[y] === 0) q.push(y);
      }
    }
  }

  // Reading order: the order in which the flow first touches each box.
  const flowIdx = new Float64Array(n).fill(Number.POSITIVE_INFINITY);
  const connected = new Uint8Array(n);
  {
    let counter = 0;
    for (const e of edges) {
      if (flowIdx[e.u] === Number.POSITIVE_INFINITY) flowIdx[e.u] = counter++;
      if (flowIdx[e.v] === Number.POSITIVE_INFINITY) flowIdx[e.v] = counter++;
      connected[e.u] = 1;
      connected[e.v] = 1;
    }
    for (let i = 0; i < n; i++) if (flowIdx[i] === Number.POSITIVE_INFINITY) flowIdx[i] = 1e6 + i;
    const up = (g: number): void => {
      for (const c of kids[g] as number[]) {
        up(c);
        if ((flowIdx[c] as number) < (flowIdx[g] as number)) flowIdx[g] = flowIdx[c] as number;
        if (connected[c]) connected[g] = 1;
      }
    };
    up(0);
  }

  const labelNeed = new Map<number, number>();
  const stopsNeed = new Map<number, number>();
  /** Notes that a line asks for this gap between its ends. */
  const ask = (
    needs: Map<number, number>,
    line: { from: string; to: string },
    gap: number,
  ): void => {
    const u = index.get(line.from);
    const v = index.get(line.to);
    if (gap === 0 || u === undefined || v === undefined || u === v) return;
    const key = u < v ? u * n + v : v * n + u;
    needs.set(key, Math.max(gap, needs.get(key) ?? 0));
  };
  for (const { animations, statics } of doc.steps) {
    for (const line of [...animations, ...statics]) ask(labelNeed, line, lineLabelGap(line.label));
    const joins = (a: { from: string; to: string }, b: { from: string; to: string }): boolean =>
      (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);
    for (const line of animations)
      ask(stopsNeed, line, stopsGap(animations.filter((other) => joins(line, other)).length));
  }
  const over = new Float64Array(n);
  for (const nd of doc.nodes) {
    const i = index.get(nd.id);
    if (i !== undefined) over[i] = (nodeWidth(nd.label, nd.sub) - NW) / 2;
  }
  const linked = new Set<number>();
  const boxLinked = new Set<number>();
  for (const e of edges) {
    linked.add(e.u < e.v ? e.u * n + e.v : e.v * n + e.u);
    if ((isGroup[e.u] || isGroup[e.v]) && e.cu !== e.lca && e.cv !== e.lca) {
      boxLinked.add(e.cu < e.cv ? e.cu * n + e.cv : e.cv * n + e.cu);
    }
  }
  const loop = new Float64Array(n);
  for (const id of selfLoopNodeIds(doc)) {
    const i = index.get(id);
    if (i !== undefined) loop[i] = SELF_LOOP_ROOM;
  }
  // Groups written `like` one another, and sibling groups built the same way, are arranged the
  // same way: one leads, the others follow, and they share the room they ask for.
  const boxes = { n, ids, index, isGroup, parent, kids, phantom, mounted, iconOf, flowIdx };
  const alike = arrangeAlike(boxes, like, edges);
  const { followers, isFollower, inLike, twinPairs } = alike;
  // A leader arranges its written copies too (`Engine.reindex`), so a part only a written copy
  // connects still takes part in the leader's arrangement instead of sitting idle at the bottom.
  for (let grown = true; grown; ) {
    grown = false;
    for (const [a, list] of followers) {
      for (const f of list) {
        if (!f.written) continue;
        if (connected[f.target] && !connected[a]) {
          connected[a] = 1;
          grown = true;
        }
        for (const [ka, kb] of f.map) {
          if (connected[kb] && !connected[ka]) {
            connected[ka] = 1;
            grown = true;
          }
        }
      }
    }
    if (grown) {
      for (let i = 1; i < n; i++) {
        if (!connected[i]) continue;
        for (let p = parent[i] as number; p > 0 && !connected[p]; p = parent[p] as number) {
          connected[p] = 1;
        }
      }
    }
  }
  shareRoom(boxes, alike, {
    titleEnd,
    minW,
    loop,
    labelNeed,
    linked,
    boxLinked,
  });
  const pairs = new Uint8Array(n * n);
  for (const [set, bit] of [
    [linked, LINKED],
    [boxLinked, BOX_LINKED],
  ] as const) {
    for (const key of set) {
      const a = Math.floor(key / n);
      const b = key % n;
      pairs[a * n + b] = (pairs[a * n + b] as number) | bit;
      pairs[b * n + a] = (pairs[b * n + a] as number) | bit;
    }
  }
  // Precompute per-group edge index lists for rulesX and cost in exact ascending ei order.
  const rulesBuckets: number[][] = Array.from({ length: n }, () => []);
  const subEdgeBuckets: number[][] = Array.from({ length: n }, () => []);
  const subMaskBuckets: number[][] = Array.from({ length: n }, () => []);
  const ancMark = new Int32Array(n);
  const ancMask = new Uint8Array(n);
  const ancTouched = new Int32Array(n);
  for (let ei = 0; ei < edges.length; ei++) {
    const e = edges[ei] as Edge;
    if (!isGroup[e.u] && !isGroup[e.v] && e.cu !== e.lca && e.cv !== e.lca) {
      for (let g = e.lca; g >= 0; g = parent[g] as number) (rulesBuckets[g] as number[]).push(ei);
    }
    const stamp = ei + 1;
    let nt = 0;
    for (let g = parent[e.u] as number; g >= 0; g = parent[g] as number) {
      if (ancMark[g] !== stamp) {
        ancMark[g] = stamp;
        ancMask[g] = 1;
        ancTouched[nt++] = g;
      } else {
        ancMask[g] = (ancMask[g] as number) | 1;
      }
    }
    for (let g = parent[e.v] as number; g >= 0; g = parent[g] as number) {
      if (ancMark[g] !== stamp) {
        ancMark[g] = stamp;
        ancMask[g] = 2;
        ancTouched[nt++] = g;
      } else {
        ancMask[g] = (ancMask[g] as number) | 2;
      }
    }
    const eFlags =
      (isGroup[e.u] ? 4 : 0) | (isGroup[e.v] ? 8 : 0) | (e.cu !== e.lca && e.cv !== e.lca ? 16 : 0);
    for (let i = 0; i < nt; i++) {
      const g = ancTouched[i] as number;
      (subEdgeBuckets[g] as number[]).push(ei);
      (subMaskBuckets[g] as number[]).push((ancMask[g] as number) | eFlags);
    }
  }
  const rulesEdges: Int32Array[] = rulesBuckets.map((b) => Int32Array.from(b));
  const subtreeEdges: Int32Array[] = subEdgeBuckets.map((b) => Int32Array.from(b));
  const subtreeEdgeMask: Uint8Array[] = subMaskBuckets.map((b) => Uint8Array.from(b));
  setMain(edges, n);
  const ne = edges.length;
  const eU = new Int32Array(ne);
  const eV = new Int32Array(ne);
  const eCu = new Int32Array(ne);
  const eCv = new Int32Array(ne);
  const eLca = new Int32Array(ne);
  const eKind = new Uint8Array(ne);
  const eWork = new Uint8Array(ne);
  const eBack = new Uint8Array(ne);
  const eW = new Float64Array(ne);
  for (let ei = 0; ei < ne; ei++) {
    const e = edges[ei] as Edge;
    eU[ei] = e.u;
    eV[ei] = e.v;
    eCu[ei] = e.cu;
    eCv[ei] = e.cv;
    eLca[ei] = e.lca;
    eKind[ei] = e.kind;
    eWork[ei] = e.work ? 1 : 0;
    eBack[ei] = (e.kind === 1 || e.kind === 3) && !isGroup[e.u] && !isGroup[e.v] ? 1 : 0;
    eW[ei] = e.w;
  }
  return {
    n,
    ids,
    isGroup,
    parent,
    kids,
    tin,
    tout,
    edges,
    feeds,
    flowIdx,
    grank,
    minW,
    labels,
    hasIcon,
    loop,
    connected,
    dag,
    titleEnd,
    followers,
    isFollower,
    inLike,
    likeOf,
    twinPairs,
    phantom,
    labelNeed,
    stopsNeed,
    over,
    mounted,
    linked,
    boxLinked,
    pairs,
    closing,
    rulesEdges,
    subtreeEdges,
    subtreeEdgeMask,
    eU,
    eV,
    eCu,
    eCv,
    eLca,
    eKind,
    eWork,
    eBack,
    hasBack: eBack.includes(1),
    eW,
  };
}

/**
 * Marks, for each box, the line of the flow that leads most of the work on (`Edge.main`): the one with
 * the most boxes to come behind it, and of several such the one told first.
 */
function setMain(edges: Edge[], n: number): void {
  const next: number[][] = Array.from({ length: n }, () => []);
  for (const { u, v, kind } of edges) if (kind === 0) (next[u] as number[]).push(v);
  const reached = new Int32Array(n);
  const beyond = (v: number): number => {
    if (reached[v]) return reached[v] as number;
    const seen = new Set([v]);
    const stack = [v];
    while (stack.length > 0)
      for (const w of next[stack.pop() as number] as number[])
        if (!seen.has(w)) {
          seen.add(w);
          stack.push(w);
        }
    reached[v] = seen.size;
    return seen.size;
  };
  const most: Array<Edge | undefined> = new Array(n);
  for (const e of edges) {
    e.main = false;
    if (e.kind !== 0) continue;
    const best = most[e.u];
    if (!best || beyond(e.v) > beyond(best.v)) most[e.u] = e;
  }
  for (const e of most) if (e) e.main = true;
}
