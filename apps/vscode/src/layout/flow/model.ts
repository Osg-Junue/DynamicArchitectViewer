/** The diagram as the search sees it: boxes, their children, and the lines classified. */
import { selfLoopNodeIds } from '../../model/connections';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH, textWidth } from '../../model/text';
import type { DavDocument, NodeMount } from '../../model/types';
import { resolveLikeClasses, type TemplateGroupSlot } from '../likeGroups';
import { zoneMinWidth, zoneNeededWidth } from '../metrics';
import { type FlowParams, NW } from './params';

/** kind 0: runs with the flow from u to v. 1: closes a loop (a response or a retry). 2: static. */
export interface Edge {
  u: number;
  v: number;
  kind: 0 | 1 | 2;
  w: number;
  lca: number;
  cu: number;
  cv: number;
  /** The first line of the flow that leaves u: the one a reader follows. */
  main: boolean;
}

export interface Model {
  n: number;
  ids: string[];
  isGroup: Uint8Array;
  parent: Int32Array;
  kids: number[][];
  tin: Int32Array;
  tout: Int32Array;
  edges: Edge[];
  flowIdx: Float64Array;
  grank: Int32Array;
  minW: Float64Array;
  labels: string[];
  hasIcon: Uint8Array;
  loop: Float64Array;
  connected: Uint8Array;
  dag: number[][];
  /** How far the name of a group reaches from its left border. */
  titleEnd: Float64Array;
  /** For a box that leads others built the same way: each follower and which child goes where. */
  followers: Map<number, Array<{ target: number; map: Map<number, number> }>>;
  isFollower: Uint8Array;
  /** 1 for a group that participates in an explicit `like` relationship. */
  inLike: Uint8Array;
  /** Sibling groups built the same way, with the nodes that correspond. */
  twinPairs: Array<{
    a: number;
    b: number;
    nodes: Array<[number, number]>;
    siblings: boolean;
    written: boolean;
  }>;
  /** 1 for an empty place kept in a group written `like` another that has a part this one lacks. */
  phantom: Uint8Array;
  /** The gap two neighbouring nodes need for the label of the static line between them. */
  labelNeed: Map<number, number>;
  /** 1 for a node written `mount: border` inside a group. */
  mounted: Uint8Array;
  /** Pairs of nodes joined by a line, and pairs of sibling boxes joined by a line that ends at a box. */
  linked: Set<number>;
  boxLinked: Set<number>;
  /**
   * Lines that close a loop, as they are written, each with the way the diagram already led from
   * its end back to its start.
   */
  closing: Array<{ u: number; v: number; way: number[] }>;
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
  eMain: Uint8Array;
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
  interface PhantomSpec {
    id: string;
    group: boolean;
    parentId: string;
    icon: string;
    mount?: NodeMount;
  }
  const phantomSpecs: PhantomSpec[] = [];
  interface LikeLink {
    leader: string;
    follower: string;
    /** For each group of the leader: the follower's group and which child goes where. */
    boxes: Array<{ a: string; b: string; kids: Array<[string, string]> }>;
    nodes: Array<[string, string]>;
  }
  const likeLinks: LikeLink[] = [];
  for (const cls of resolveLikeClasses(doc)) {
    const members = cls.members;
    const groupOf = new Map<string, Map<string, string>>();
    const nodeOf = new Map<string, Map<string, string>>();
    const real = new Map<string, number>(members.map((mem) => [mem, 0]));
    const visit = (slot: TemplateGroupSlot, parentSlot: TemplateGroupSlot | undefined): void => {
      const gm = new Map<string, string>();
      for (const mem of members) {
        let id = slot.memberGroups.get(mem);
        if (id === undefined) {
          id = `\u0000like:${cls.id}:${slot.slotId}:${mem}`;
          const parentId = parentSlot
            ? ((groupOf.get(parentSlot.slotId) as Map<string, string>).get(mem) as string)
            : mem;
          phantomSpecs.push({ id, group: true, parentId, icon: '' });
        }
        gm.set(mem, id);
      }
      groupOf.set(slot.slotId, gm);
      for (const ns of slot.nodeSlots) {
        const nm = new Map<string, string>();
        for (const mem of members) {
          let id = ns.memberNodes.get(mem);
          if (id === undefined) {
            id = `\u0000like:${cls.id}:${ns.slotId}:${mem}`;
            phantomSpecs.push({
              id,
              group: false,
              parentId: gm.get(mem) as string,
              icon: ns.icon,
              ...(ns.mount ? { mount: ns.mount } : {}),
            });
          } else {
            real.set(mem, (real.get(mem) as number) + 1);
          }
          nm.set(mem, id);
        }
        nodeOf.set(ns.slotId, nm);
      }
      for (const cs of slot.childGroupSlots) visit(cs, slot);
    };
    visit(cls.mapping.rootSlot, undefined);
    // The member with the most parts of its own leads.
    let leader = members[0] as string;
    for (const mem of members)
      if ((real.get(mem) as number) > (real.get(leader) as number)) leader = mem;
    for (const mem of members) {
      if (mem === leader) continue;
      const link: LikeLink = { leader, follower: mem, boxes: [], nodes: [] };
      const walkSlot = (slot: TemplateGroupSlot): void => {
        const gm = groupOf.get(slot.slotId) as Map<string, string>;
        const kidsPairs: Array<[string, string]> = [];
        for (const cs of slot.childGroupSlots) {
          const cm = groupOf.get(cs.slotId) as Map<string, string>;
          kidsPairs.push([cm.get(leader) as string, cm.get(mem) as string]);
        }
        for (const ns of slot.nodeSlots) {
          const nm = nodeOf.get(ns.slotId) as Map<string, string>;
          kidsPairs.push([nm.get(leader) as string, nm.get(mem) as string]);
          link.nodes.push([nm.get(leader) as string, nm.get(mem) as string]);
        }
        link.boxes.push({ a: gm.get(leader) as string, b: gm.get(mem) as string, kids: kidsPairs });
        for (const cs of slot.childGroupSlots) walkSlot(cs);
      };
      walkSlot(cls.mapping.rootSlot);
      likeLinks.push(link);
    }
  }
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
  const reach = (a: number, b: number): boolean => {
    if (a === b) return true;
    const seen = new Uint8Array(n);
    const st = [a];
    seen[a] = 1;
    while (st.length > 0) {
      const x = st.pop() as number;
      for (const y of dag[x] as number[]) {
        if (y === b) return true;
        if (!seen[y]) {
          seen[y] = 1;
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
  const hasMain = new Uint8Array(n);
  const add = (u: number, v: number, kind: 0 | 1 | 2): void => {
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
    const w = kind === 0 ? prm.wFlow : kind === 1 ? prm.wBack : prm.wStatic;
    const main = kind === 0 && !hasMain[u];
    if (main) hasMain[u] = 1;
    edges.push({ u, v, kind, w, lca: a, cu: ca, cv: cb, main });
  };
  const seenPair = new Set<number>();
  for (const st of doc.steps) {
    for (const a of st.animations) {
      const u = index.get(a.from);
      const v = index.get(a.to);
      if (u === undefined || v === undefined || u === v) continue;
      const key = u < v ? u * n + v : v * n + u;
      if (seenPair.has(key)) continue;
      seenPair.add(key);
      if (reach(v, u)) {
        if (a.direction === 'bidirectional') {
          add(v, u, 0);
          (dag[v] as number[]).push(u);
        } else {
          closing.push({ u, v, way: wayFrom(v, u) });
          add(u, v, 1);
        }
      } else {
        add(u, v, 0);
        (dag[u] as number[]).push(v);
      }
    }
  }
  for (const st of doc.steps) {
    for (const s of st.statics) {
      const u = index.get(s.from);
      const v = index.get(s.to);
      if (u === undefined || v === undefined || u === v) continue;
      const key = u < v ? u * n + v : v * n + u;
      if (seenPair.has(key)) continue;
      seenPair.add(key);
      if (reach(v, u)) {
        closing.push({ u, v, way: wayFrom(v, u) });
        add(v, u, 2);
        (dag[v] as number[]).push(u);
      } else {
        add(u, v, 2);
        (dag[u] as number[]).push(v);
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
  for (const st of doc.steps) {
    for (const sl of st.statics) {
      if (!sl.label) continue;
      const u = index.get(sl.from);
      const v = index.get(sl.to);
      if (u === undefined || v === undefined || u === v) continue;
      const need = Math.ceil(
        Math.min(EDGE_LABEL_MAX_WIDTH, textWidth(sl.label, EDGE_LABEL_FONT_SIZE)) + 32 - (NW - 44),
      );
      const key = u < v ? u * n + v : v * n + u;
      if (need > (labelNeed.get(key) ?? 0)) labelNeed.set(key, need);
    }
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
    if (i !== undefined) loop[i] = 30;
  }
  // Sibling groups built the same way are arranged the same way: one leads, the others follow.
  const sig: string[] = new Array(n).fill('');
  const nodeCount = new Int32Array(n);
  {
    const up = (g: number): void => {
      if (!isGroup[g]) {
        sig[g] = `n:${iconOf[g]}${mounted[g] ? ':m' : ''}`;
        nodeCount[g] = 1;
        return;
      }
      const parts: string[] = [];
      for (const c of kids[g] as number[]) {
        up(c);
        parts.push(sig[c] as string);
        nodeCount[g] = (nodeCount[g] as number) + (nodeCount[c] as number);
      }
      sig[g] = `g(${parts.sort().join(',')})`;
    };
    up(0);
  }
  const followers = new Map<number, Array<{ target: number; map: Map<number, number> }>>();
  const isFollower = new Uint8Array(n);
  const twinPairs: Array<{
    a: number;
    b: number;
    nodes: Array<[number, number]>;
    siblings: boolean;
    written: boolean;
  }> = [];
  const inLike = new Uint8Array(n);
  for (const link of likeLinks) {
    const la = index.get(link.leader) as number;
    const lb = index.get(link.follower) as number;
    // A group follows one leader only, and never one that follows it.
    let ok = !isFollower[lb];
    for (const bx of link.boxes) if (isFollower[index.get(bx.b) as number]) ok = false;
    if (!ok) continue;
    for (const bx of link.boxes) {
      const a = index.get(bx.a) as number;
      const b = index.get(bx.b) as number;
      const map = new Map<number, number>();
      for (const [ka, kb] of bx.kids) map.set(index.get(ka) as number, index.get(kb) as number);
      const list = followers.get(a) ?? [];
      list.push({ target: b, map });
      followers.set(a, list);
      isFollower[b] = 1;
      inLike[a] = 1;
      inLike[b] = 1;
    }
    twinPairs.push({
      a: la,
      b: lb,
      nodes: link.nodes.map(
        ([x, y]) => [index.get(x) as number, index.get(y) as number] as [number, number],
      ),
      siblings: parent[la] === parent[lb],
      written: true,
    });
  }
  {
    const bySig = (a: number, b: number): number =>
      (sig[a] as string) < (sig[b] as string)
        ? -1
        : (sig[a] as string) > (sig[b] as string)
          ? 1
          : a - b;
    const pair = (a: number, b: number, nodes: Array<[number, number]>): void => {
      if (!isGroup[a]) {
        nodes.push([a, b]);
        return;
      }
      const ka = [...(kids[a] as number[])].sort(bySig);
      const kb = [...(kids[b] as number[])].sort(bySig);
      const map = new Map<number, number>();
      for (let i = 0; i < ka.length; i++) map.set(ka[i] as number, kb[i] as number);
      const list = followers.get(a) ?? [];
      list.push({ target: b, map });
      followers.set(a, list);
      isFollower[b] = 1;
      for (let i = 0; i < ka.length; i++) pair(ka[i] as number, kb[i] as number, nodes);
    };
    const walk = (g: number): void => {
      const groups = (kids[g] as number[]).filter(
        (c) =>
          isGroup[c] &&
          (nodeCount[c] as number) >= 2 &&
          !isFollower[c] &&
          !inLike[c] &&
          !phantom[c],
      );
      const buckets = new Map<string, number[]>();
      for (const c of groups) {
        const l = buckets.get(sig[c] as string) ?? [];
        l.push(c);
        buckets.set(sig[c] as string, l);
      }
      for (const members of buckets.values()) {
        if (members.length < 2) continue;
        members.sort((a, b) => (flowIdx[a] as number) - (flowIdx[b] as number) || a - b);
        const lead = members[0] as number;
        for (let i = 1; i < members.length; i++) {
          const nodes: Array<[number, number]> = [];
          pair(lead, members[i] as number, nodes);
          twinPairs.push({
            a: lead,
            b: members[i] as number,
            nodes,
            siblings: true,
            written: false,
          });
        }
      }
      for (const c of kids[g] as number[]) if (isGroup[c]) walk(c);
    };
    walk(0);
  }
  // Groups drawn alike share the room their names, self-loops, and static labels ask for,
  // so that their frames and internal spacing can stay identical.
  const pairKey = (u: number, v: number): number => (u < v ? u * n + v : v * n + u);
  let synced = true;
  while (synced) {
    synced = false;
    for (const [a, list] of followers) {
      let end = titleEnd[a] as number;
      let wide = minW[a] as number;
      for (const f of list) {
        end = Math.max(end, titleEnd[f.target] as number);
        wide = Math.max(wide, minW[f.target] as number);
      }
      if (end > (titleEnd[a] as number)) {
        titleEnd[a] = end;
        synced = true;
      }
      if (wide > (minW[a] as number)) {
        minW[a] = wide;
        synced = true;
      }
      for (const f of list) {
        if (end > (titleEnd[f.target] as number)) {
          titleEnd[f.target] = end;
          synced = true;
        }
        if (wide > (minW[f.target] as number)) {
          minW[f.target] = wide;
          synced = true;
        }
      }
      if (!inLike[a]) continue;
      for (const ka of kids[a] as number[]) {
        let lp = loop[ka] as number;
        for (const f of list) {
          const kb = f.map.get(ka);
          if (kb !== undefined) lp = Math.max(lp, loop[kb] as number);
        }
        if (lp > (loop[ka] as number)) {
          loop[ka] = lp;
          synced = true;
        }
        for (const f of list) {
          const kb = f.map.get(ka);
          if (kb !== undefined && lp > (loop[kb] as number)) {
            loop[kb] = lp;
            synced = true;
          }
        }
      }
      if (labelNeed.size > 0) {
        const nodeKids = (kids[a] as number[]).filter((k) => !isGroup[k]);
        for (let i = 0; i < nodeKids.length; i++) {
          const u = nodeKids[i] as number;
          for (let j = i + 1; j < nodeKids.length; j++) {
            const v = nodeKids[j] as number;
            let need = labelNeed.get(pairKey(u, v)) ?? 0;
            for (const f of list) {
              const fu = f.map.get(u);
              const fv = f.map.get(v);
              if (fu !== undefined && fv !== undefined) {
                need = Math.max(need, labelNeed.get(pairKey(fu, fv)) ?? 0);
              }
            }
            if (need <= 0) continue;
            const k0 = pairKey(u, v);
            if (need > (labelNeed.get(k0) ?? 0)) {
              labelNeed.set(k0, need);
              synced = true;
            }
            for (const f of list) {
              const fu = f.map.get(u);
              const fv = f.map.get(v);
              if (fu !== undefined && fv !== undefined) {
                const kf = pairKey(fu, fv);
                if (need > (labelNeed.get(kf) ?? 0)) {
                  labelNeed.set(kf, need);
                  synced = true;
                }
              }
            }
          }
        }
      }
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
  const ne = edges.length;
  const eU = new Int32Array(ne);
  const eV = new Int32Array(ne);
  const eCu = new Int32Array(ne);
  const eCv = new Int32Array(ne);
  const eLca = new Int32Array(ne);
  const eKind = new Uint8Array(ne);
  const eMain = new Uint8Array(ne);
  const eW = new Float64Array(ne);
  for (let ei = 0; ei < ne; ei++) {
    const e = edges[ei] as Edge;
    eU[ei] = e.u;
    eV[ei] = e.v;
    eCu[ei] = e.cu;
    eCv[ei] = e.cv;
    eLca[ei] = e.lca;
    eKind[ei] = e.kind;
    eMain[ei] = e.main ? 1 : 0;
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
    twinPairs,
    phantom,
    labelNeed,
    mounted,
    linked,
    boxLinked,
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
    eMain,
    eW,
  };
}
