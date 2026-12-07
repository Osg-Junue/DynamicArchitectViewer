/** The diagram as the search sees it: boxes, their children, and the lines classified. */
import { selfLoopNodeIds } from '../../model/connections';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH, textWidth } from '../../model/text';
import type { DavDocument, NodeMount } from '../../model/types';
import { resolveLikeClasses, type TemplateGroupSlot } from '../likeGroups';
import { SELF_LOOP_ROOM, zoneMinWidth, zoneNeededWidth } from '../metrics';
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
  followers: Map<number, Array<{ target: number; map: Map<number, number>; written: boolean }>>;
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
  // The boxes that stand in the same place of groups written `like` one another are kin. A group
  // that holds a `like` and is itself drawn like another makes kin across both.
  const kin = new Map<string, string>();
  const kinOf = (id: string): string => {
    let root = id;
    for (let up = kin.get(root); up !== undefined && up !== root; up = kin.get(root)) root = up;
    for (let x = id; x !== root; ) {
      const up = kin.get(x) as string;
      kin.set(x, root);
      x = up;
    }
    return root;
  };
  const joinKin = (first: string, other: string): void => {
    const a = kinOf(first);
    const b = kinOf(other);
    kin.set(a, a);
    kin.set(b, a);
  };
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
        joinKin(gm.get(members[0] as string) as string, id);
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
          joinKin(nm.get(members[0] as string) as string, id);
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
  // Groups that are kin hold kin. A group written `like` another, and a group inside one that is
  // drawn like another, belong to two classes at once: where one of them has a part that its kin
  // lack, an empty place is kept in each of the others, so that every one can be drawn like the rest.
  if (likeLinks.length > 0) {
    const info = new Map<string, { group: boolean; icon: string; mount?: NodeMount }>();
    const kidsOfId = new Map<string, string[]>();
    const addKid = (parentId: string, id: string): void => {
      const list = kidsOfId.get(parentId);
      if (list) list.push(id);
      else kidsOfId.set(parentId, [id]);
    };
    for (const g of doc.groups) {
      if (info.has(g.id)) continue;
      info.set(g.id, { group: true, icon: '' });
      if (g.parentId !== undefined) addKid(g.parentId, g.id);
    }
    for (const nd of doc.nodes) {
      if (info.has(nd.id)) continue;
      info.set(nd.id, { group: false, icon: nd.icon, ...(nd.mount ? { mount: nd.mount } : {}) });
      if (nd.parentId !== undefined) addKid(nd.parentId, nd.id);
    }
    for (const ph of phantomSpecs) {
      if (info.has(ph.id)) continue;
      info.set(ph.id, ph);
      addKid(ph.parentId, ph.id);
    }
    const families = new Map<string, string[]>();
    for (const id of kin.keys()) {
      if (!info.get(id)?.group) continue;
      const root = kinOf(id);
      const list = families.get(root);
      if (list) list.push(id);
      else families.set(root, [id]);
    }
    const before = phantomSpecs.length;
    // Kin never hold one another where the document was checked: the bound only keeps a document
    // made by hand from growing without end.
    const most = 8 * (ids.length + before) + 64;
    const queue = [...families.keys()];
    let closed = true;
    for (let qi = 0; qi < queue.length && closed; qi++) {
      const members = families.get(queue[qi] as string) as string[];
      if (members.length < 2) continue;
      // Of each kind of part, as many as the member that holds the most of it: two groups written
      // `like` one another inside a member are two parts of one kind.
      const byKin = (g: string): Map<string, string[]> => {
        const out = new Map<string, string[]>();
        for (const k of kidsOfId.get(g) ?? []) {
          const f = kinOf(k);
          const list = out.get(f);
          if (list) list.push(k);
          else out.set(f, [k]);
        }
        return out;
      };
      const wanted = new Map<string, string[]>();
      for (const g of members) {
        for (const [f, list] of byKin(g)) {
          if (list.length > (wanted.get(f)?.length ?? 0)) wanted.set(f, list);
        }
      }
      for (const g of members) {
        const have = byKin(g);
        for (const [f, samples] of wanted) {
          for (let i = have.get(f)?.length ?? 0; i < samples.length && closed; i++) {
            if (phantomSpecs.length - before >= most) {
              closed = false;
              break;
            }
            const sample = samples[i] as string;
            const s = info.get(sample) as { group: boolean; icon: string; mount?: NodeMount };
            let id = `\u0000like:+:${g}:${sample}`;
            while (info.has(id)) id += '+';
            const spec: PhantomSpec = {
              id,
              group: s.group,
              parentId: g,
              icon: s.group ? '' : s.icon.toLowerCase(),
              ...(s.mount ? { mount: s.mount } : {}),
            };
            phantomSpecs.push(spec);
            info.set(spec.id, spec);
            addKid(g, spec.id);
            joinKin(sample, spec.id);
            if (s.group) {
              const list = families.get(f);
              if (list) list.push(spec.id);
              else families.set(f, [sample, spec.id]);
              queue.push(f);
            }
          }
          if (!closed) break;
        }
        if (!closed) break;
      }
    }
    if (!closed) phantomSpecs.length = before;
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
    if (i !== undefined) loop[i] = SELF_LOOP_ROOM;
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
  const followers = new Map<
    number,
    Array<{ target: number; map: Map<number, number>; written: boolean }>
  >();
  const isFollower = new Uint8Array(n);
  const twinPairs: Array<{
    a: number;
    b: number;
    nodes: Array<[number, number]>;
    siblings: boolean;
    written: boolean;
  }> = [];
  const inLike = new Uint8Array(n);
  /** The kin of each box, as one of them; the box itself where it has none. */
  const kinIdx = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    kinIdx[i] = likeLinks.length > 0 ? (index.get(kinOf(ids[i] as string)) ?? i) : i;
  }
  /** The box each written follower follows. */
  const leadOf = new Int32Array(n).fill(-1);
  /** Whether `box` leads `under`, straight or by way of others (or is it). */
  const leads = (box: number, under: number): boolean => {
    for (let x = under, steps = 0; x >= 0 && steps <= n; x = leadOf[x] as number, steps++) {
      if (x === box) return true;
    }
    return false;
  };
  const follow = (a: number, b: number, map: Map<number, number>): void => {
    const list = followers.get(a) ?? [];
    list.push({ target: b, map, written: true });
    followers.set(a, list);
    isFollower[b] = 1;
    leadOf[b] = a;
    inLike[a] = 1;
    inLike[b] = 1;
  };
  for (const link of likeLinks) {
    const la = index.get(link.leader) as number;
    const lb = index.get(link.follower) as number;
    // Each group of the leader with the follower's, child for child: as the class pairs them,
    // then the kin that the class does not name (the empty places kept for another class).
    const boxes: Array<{ a: number; b: number; map: Map<number, number> }> = [];
    const nodes = link.nodes.map(
      ([x, y]) => [index.get(x) as number, index.get(y) as number] as [number, number],
    );
    const todo = link.boxes.map((bx) => ({
      a: index.get(bx.a) as number,
      b: index.get(bx.b) as number,
      map: new Map<number, number>(
        bx.kids.map(([ka, kb]) => [index.get(ka) as number, index.get(kb) as number]),
      ),
    }));
    let whole = true;
    for (let ti = 0; ti < todo.length && whole; ti++) {
      const { a, b, map } = todo[ti] as (typeof todo)[number];
      const ka = kids[a] as number[];
      const kb = kids[b] as number[];
      if (map.size < ka.length) {
        const taken = new Set<number>(map.values());
        for (const k of ka) {
          if (map.has(k)) continue;
          const t = kb.find((c) => kinIdx[c] === kinIdx[k] && !taken.has(c));
          if (t === undefined || isGroup[t] !== isGroup[k]) {
            whole = false;
            break;
          }
          map.set(k, t);
          taken.add(t);
          if (isGroup[k]) todo.push({ a: k, b: t, map: new Map<number, number>() });
          else nodes.push([k, t]);
        }
      }
      if (map.size !== ka.length || map.size !== kb.length) whole = false;
      boxes.push({ a, b, map });
    }
    // A pair that cannot be made child for child is left as it is written apart.
    if (!whole) continue;
    // A group follows one leader only, and never one that follows it. Where a group of the
    // follower already follows another, that lead moves to the leader's side: the leader then
    // holds the like, and the follower takes it with the rest.
    const twin = new Map<number, number>();
    for (const bx of boxes) {
      twin.set(bx.b, bx.a);
      for (const [ka, kb] of bx.map) twin.set(kb, ka);
    }
    for (const bx of boxes) {
      const x = bx.b;
      if (!isFollower[x]) continue;
      const p = leadOf[x] as number;
      const list = followers.get(p) as Array<{
        target: number;
        map: Map<number, number>;
        written: boolean;
      }>;
      const at = list.findIndex((f) => f.target === x);
      const entry = list[at] as (typeof list)[number];
      list.splice(at, 1);
      if (list.length === 0) followers.delete(p);
      isFollower[x] = 0;
      leadOf[x] = -1;
      const lead = twin.get(p) ?? p;
      const to = bx.a;
      const moved = lead !== to && !isFollower[to] && !leads(to, lead);
      if (moved) {
        const map = new Map<number, number>();
        for (const [kp, kx] of entry.map) map.set(twin.get(kp) ?? kp, twin.get(kx) as number);
        follow(lead, to, map);
      }
      const ti = twinPairs.findIndex((tp) => tp.written && tp.a === p && tp.b === x);
      if (ti < 0) continue;
      if (!moved) {
        twinPairs.splice(ti, 1);
        continue;
      }
      const tp = twinPairs[ti] as (typeof twinPairs)[number];
      tp.a = lead;
      tp.b = to;
      tp.nodes = tp.nodes.map(([u, v]) => [twin.get(u) ?? u, twin.get(v) as number]);
      tp.siblings = parent[lead] === parent[to];
    }
    for (const bx of boxes) {
      if (leads(bx.b, bx.a)) continue;
      follow(bx.a, bx.b, bx.map);
    }
    twinPairs.push({
      a: la,
      b: lb,
      nodes,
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
      list.push({ target: b, map, written: false });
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
  // Groups drawn alike share the room their names ask for, so that their frames can be the same.
  for (const [a, list] of followers) {
    let end = titleEnd[a] as number;
    let wide = minW[a] as number;
    for (const f of list) {
      end = Math.max(end, titleEnd[f.target] as number);
      wide = Math.max(wide, minW[f.target] as number);
    }
    titleEnd[a] = end;
    minW[a] = wide;
    for (const f of list) {
      titleEnd[f.target] = end;
      minW[f.target] = wide;
    }
  }
  // Groups written `like` one another in a row (a follower that leads others in its turn, as
  // inside a group that is itself drawn like another) are all drawn like the first: every group
  // of the row takes its widest room. A leader with its own followers only is done above.
  if (likeLinks.length > 0) {
    const row = new Int32Array(n);
    for (let i = 0; i < n; i++) row[i] = i;
    const rowOf = (x: number): number => {
      while (row[x] !== x) {
        row[x] = row[row[x] as number] as number;
        x = row[x] as number;
      }
      return x;
    };
    const leads = new Uint8Array(n);
    const follows = new Uint8Array(n);
    for (const [a, list] of followers) {
      for (const f of list) {
        if (!f.written) continue;
        leads[a] = 1;
        follows[f.target] = 1;
        row[rowOf(f.target)] = rowOf(a);
      }
    }
    const long = new Uint8Array(n);
    for (let i = 1; i < n; i++) if (leads[i] && follows[i]) long[rowOf(i)] = 1;
    const end = new Float64Array(n);
    const wide = new Float64Array(n);
    for (let i = 1; i < n; i++) {
      const r = rowOf(i);
      if (!long[r] || !(leads[i] || follows[i])) continue;
      end[r] = Math.max(end[r] as number, titleEnd[i] as number);
      wide[r] = Math.max(wide[r] as number, minW[i] as number);
    }
    for (let i = 1; i < n; i++) {
      const r = rowOf(i);
      if (!long[r] || !(leads[i] || follows[i])) continue;
      titleEnd[i] = end[r] as number;
      minW[i] = wide[r] as number;
    }
  }
  // A leader written `like` takes the loop and static-label room of its written followers;
  // the followers take the leader's places in `finish` and need nothing more.
  const pairKey = (u: number, v: number): number => (u < v ? u * n + v : v * n + u);
  let grown = true;
  while (grown) {
    grown = false;
    for (const [a, all] of followers) {
      if (!inLike[a]) continue;
      const list = all.filter((f) => f.written);
      if (list.length === 0) continue;
      for (const ka of kids[a] as number[]) {
        for (const f of list) {
          const kb = f.map.get(ka);
          if (kb !== undefined && (loop[kb] as number) > (loop[ka] as number)) {
            loop[ka] = loop[kb] as number;
            grown = true;
          }
        }
      }
      if (labelNeed.size === 0) continue;
      const nodeKids = (kids[a] as number[]).filter((k) => !isGroup[k]);
      for (let i = 0; i < nodeKids.length; i++) {
        const u = nodeKids[i] as number;
        for (let j = i + 1; j < nodeKids.length; j++) {
          const v = nodeKids[j] as number;
          for (const f of list) {
            const fu = f.map.get(u);
            const fv = f.map.get(v);
            if (fu === undefined || fv === undefined) continue;
            const need = labelNeed.get(pairKey(fu, fv)) ?? 0;
            if (need > (labelNeed.get(pairKey(u, v)) ?? 0)) {
              labelNeed.set(pairKey(u, v), need);
              grown = true;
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
