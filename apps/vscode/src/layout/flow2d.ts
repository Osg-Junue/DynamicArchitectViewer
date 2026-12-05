/**
 * Zero-based placement, written from one sentence: short lines, a natural flow (left to right,
 * top to bottom; responses may run the other way), and no cluttered complexity.
 *
 * 1. Every group is a box. The children of a box are arranged relative to each other (left of /
 *    above), so that the flow runs to the right or down and the lines are short.
 * 2. Nodes that stand at the same place in the flow form one straight row or column.
 * 3. The coordinates are then set by an exact L1 alignment (network simplex), so that connected
 *    stations line up and nothing is spread further than it has to be.
 */
import { selfLoopNodeIds, synthesizedConnections } from '../model/connections';
import { EDGE_LABEL_FONT_SIZE, EDGE_LABEL_MAX_WIDTH, textWidth } from '../model/text';
import type { DavDocument } from '../model/types';
import { resolveLikeClasses, type TemplateGroupSlot } from './likeGroups';
import {
  EMPTY_GROUP_CONTENT,
  GROUP_HEADER,
  GROUP_PADDING,
  groupHeaderHeight,
  type Layout,
  NODE_SIZE,
  ORIGIN,
  rectRecord,
  zoneMinWidth,
  zoneNeededWidth,
} from './metrics';
import { getQuickRailEvaluator, getRailEvaluator, type RailMeasure } from './routerHook';

const NW = NODE_SIZE.width;
const NH = NODE_SIZE.height;
const CY = 50;
const PAD = GROUP_PADDING;
/** How far in from the outer rule a side is drawn when nodes stand on it: through their stations. */
const PIN_INSET = GROUP_PADDING + NODE_SIZE.width / 2;
/** From a corner of the frame to the middle of a node that stands on its top or bottom side. */
const PIN_CORNER = 44;
/** From the end of a group's name to the middle of a node that stands on its top side. */
const PIN_CLEAR = 32;

export interface FlowParams {
  gapFlowX: number;
  gapPeerY: number;
  gapFlowY: number;
  gapPeerX: number;
  gapBox: number;
  /** Cost of one step down, counted in steps to the right. */
  mu: number;
  leftFix: number;
  leftPer: number;
  upFix: number;
  upPer: number;
  beam: number;
  hint: number;
  area: number;
  /** Cost of a box where the flow between it and its siblings changes between across and down. */
  mix: number;
  /** Cost of a node whose first line onward does not run straight to the right. */
  main: number;
  /** How much of the direction costs a static line takes. */
  staticDir: number;
  /** Gap between two boxes joined by a line that ends at a box itself. */
  gapLinked: number;
  /** Weight, in the final coordinates, of the first line onward of a node (other lines of the flow weigh 300). */
  mainAlign: number;
  /** Cost of a line that has to run along the border its node stands on. */
  mountTurn: number;
  /** 1: a group of nodes with a line of the flow inside it is always laid left to right. */
  chainRows: number;
  /** Two nodes one above the other with no line between them keep the pitch of a row (1) or the wider gap (0). */
  tightRows: number;
  /** Cost of each node that stands in the straight way of a line. */
  block: number;
  /** Cost of unused room inside a box, per node-sized cell. */
  dead: number;
  /** Cost of two lines that cross (straight from station to station). */
  cross: number;
  /** Whether the arrangement in stages (columns, or rows, in the order of the flow) is also tried for a box of groups. */
  staged: number;
  /** A very wide strip, or a very tall picture, costs this much per unit of width-to-height beyond the limit. */
  strip: number;
  wide: number;
  tall: number;
  /**
   * The screen: a picture wider than fitW or taller than fitH has to be shrunk to be seen whole.
   * Where the picture does not fit, the layout is done again with boxes folded into rows, read
   * like the lines of a text, wherever that makes it fit better (fold; 0 never folds). A fold is
   * weighed against what it costs to read: each time over the screen counts as much as `fit`.
   */
  fitW: number;
  fitH: number;
  fold: number;
  fit: number;
  /** How much of the way back across a line to the start of the next row costs: the eye jumps there. */
  sweepLen: number;
  /**
   * A static line between two boxes standing one above the other does not end to the left of its
   * start either, like a line of the flow: asked after the lines of the flow, and left out where
   * it cannot hold. 0 leaves static lines out of this, as the pictures were before the rule.
   */
  staticRule: number;
  /**
   * Sibling groups built the same way that stand at the same stage of the flow are copies of one
   * another. With them standing one after the other along the flow, the line to the second runs
   * over the first. So the diagram is also laid out with such groups one above the other (this
   * is what it costs there to leave two of them side by side; 0 never tries), and that picture
   * is taken where its drawn lines are no worse in any respect.
   */
  peerCost: number;
  /** 1: lay the diagram out with such groups one above the other, without comparing. */
  usePeers: number;
  /**
   * Sibling groups written `like` one another stand one above the other, in the order they are
   * written: the writer has said they are to be drawn alike, so this is a rule and is not
   * weighed against the lines (it costs this much to break it, more than any diagram's lines).
   * 0 treats them like groups found to be copies.
   */
  likeStack: number;
  /**
   * A rule changes where the search for an arrangement ends, for the whole diagram. So a diagram
   * with such groups is also arranged for its lines alone first, with the rule applied to that
   * arrangement, and that picture is taken where its drawn lines are no worse in any respect.
   * 0 never tries.
   */
  likeLate: number;
  /** 1 while the diagram is being arranged for its lines alone. */
  likeOff: number;
  /**
   * A box that two or more sibling groups drawn alike have lines with, and that feeds none of
   * them, is shared by them: it is no stage of the flow. So the diagram is also laid out with
   * such a box between two of the groups, its lines free of any direction (this is what it costs
   * in that picture to stand elsewhere; 0 never tries), once for each such box, and a picture is
   * taken where its drawn lines are no worse in any respect.
   */
  shared: number;
  /** Which shared box is being stood between its groups: its number, from 1. 0 for none. */
  useShared: number;
  /** How many shared boxes are tried at most. */
  sharedTries: number;
  /**
   * Where pictures are compared on their drawn lines, short lines come first: a picture may have
   * one bend more for each part of this size (a tenth) that its lines are shorter by. 0 lets no
   * bend pass.
   */
  bendFor: number;
  /**
   * What is not seen when two pictures are compared: this part more (a tenth) of the way the flow
   * leads against its natural direction, and of the size against the screen, and a tenth of it
   * (a hundredth) more of the crossings counted with the crossed bundles. 0: a node's pitch, a
   * twentieth and nothing, as it was.
   */
  unseen: number;
  /**
   * The order of the nodes inside a group is chosen on straight lines between their stations,
   * which do not show how the drawn rails turn and run together. At the end, two nodes of one
   * group whose rails cross each other are swapped and the lines drawn again; a swap is kept
   * where its lines are better and its flow leads no further against its natural way. The work
   * this may take, counted in full drawings of the diagram's lines. 0: never.
   */
  polish: number;
  wFlow: number;
  wBack: number;
  wStatic: number;
  rounds: number;
  fullSearchKids: number;
}

export const DEFAULT_FLOW_PARAMS: FlowParams = {
  gapFlowX: 36,
  gapPeerY: 14,
  gapFlowY: 44,
  gapPeerX: 36,
  gapBox: 32,
  gapLinked: 64,
  mainAlign: 600,
  mountTurn: 1.5,
  chainRows: 0,
  tightRows: 1,
  main: 0,
  staticDir: 0.5,
  mu: 1.5,
  leftFix: 8,
  leftPer: 3,
  upFix: 1.5,
  upPer: 1,
  beam: 6,
  hint: 0.25,
  area: 0.02,
  mix: 1,
  block: 1,
  dead: 0.06,
  cross: 0.5,
  staged: 1,
  strip: 4,
  wide: 8,
  tall: 1.15,
  fitW: 2400,
  fitH: 1500,
  fold: 1,
  fit: 25,
  sweepLen: 0.1,
  staticRule: 1,
  peerCost: 12,
  usePeers: 0,
  likeStack: 1000,
  likeLate: 1,
  likeOff: 0,
  shared: 1000,
  useShared: 0,
  sharedTries: 2,
  bendFor: 0.1,
  unseen: 0.1,
  polish: 4,
  wFlow: 1,
  wBack: 1,
  wStatic: 0.7,
  rounds: 2,
  fullSearchKids: 7,
};

const LEFT = 0;
const ABOVE = 1;
const RIGHT = 2;
const BELOW = 3;

/** kind 0: runs with the flow from u to v. 1: closes a loop (a response or a retry). 2: static. */
interface Edge {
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

interface Model {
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
            phantomSpecs.push({ id, group: false, parentId: gm.get(mem) as string, icon: ns.icon });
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

/**
 * Minimizes sum(weight * (x[head] - x[tail])) subject to x[head] - x[tail] >= len on a connected
 * acyclic constraint graph (Gansner et al., network simplex). Returns the positions.
 */
function networkSimplex(
  nv: number,
  tail: number[],
  head: number[],
  len: number[],
  weight: number[],
  maxIter: number,
): Float64Array {
  const m = tail.length;
  const start = new Int32Array(nv + 1);
  for (let e = 0; e < m; e++) {
    start[(tail[e] as number) + 1] = (start[(tail[e] as number) + 1] as number) + 1;
    start[(head[e] as number) + 1] = (start[(head[e] as number) + 1] as number) + 1;
  }
  for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
  const inc = new Int32Array(2 * m);
  {
    const fill = start.slice(0, nv);
    for (let e = 0; e < m; e++) {
      const t = tail[e] as number;
      const h = head[e] as number;
      inc[fill[t] as number] = e;
      fill[t] = (fill[t] as number) + 1;
      inc[fill[h] as number] = e;
      fill[h] = (fill[h] as number) + 1;
    }
  }
  // Feasible start: longest path.
  const x = new Float64Array(nv);
  {
    const indeg = new Int32Array(nv);
    for (let e = 0; e < m; e++) indeg[head[e] as number] = (indeg[head[e] as number] as number) + 1;
    const q: number[] = [];
    for (let i = 0; i < nv; i++) if (indeg[i] === 0) q.push(i);
    for (let hq = 0; hq < q.length; hq++) {
      const v = q[hq] as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        if (tail[e] !== v) continue;
        const h = head[e] as number;
        const cand = (x[v] as number) + (len[e] as number);
        if (cand > (x[h] as number)) x[h] = cand;
        indeg[h] = (indeg[h] as number) - 1;
        if (indeg[h] === 0) q.push(h);
      }
    }
  }
  if (nv <= 1 || m === 0) return x;
  const slack = (e: number): number =>
    (x[head[e] as number] as number) - (x[tail[e] as number] as number) - (len[e] as number);

  // Tight spanning tree.
  const inTree = new Uint8Array(nv);
  const treeEdge = new Uint8Array(m);
  let size = 1;
  inTree[0] = 1;
  const grow = (): void => {
    const st: number[] = [];
    for (let i = 0; i < nv; i++) if (inTree[i]) st.push(i);
    while (st.length > 0) {
      const v = st.pop() as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = inc[k] as number;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (!inTree[o] && slack(e) === 0) {
          inTree[o] = 1;
          treeEdge[e] = 1;
          size++;
          st.push(o);
        }
      }
    }
  };
  for (;;) {
    grow();
    if (size >= nv) break;
    let best = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    for (let e = 0; e < m; e++) {
      const a = inTree[tail[e] as number] as number;
      const b = inTree[head[e] as number] as number;
      if (a === b) continue;
      const s = slack(e);
      if (s < bestSlack) {
        bestSlack = s;
        best = e;
      }
    }
    if (best < 0) break; // not connected: leave the rest where the longest path put it
    const delta = inTree[tail[best] as number] ? bestSlack : -bestSlack;
    for (let i = 0; i < nv; i++) if (inTree[i]) x[i] = (x[i] as number) + delta;
  }
  if (size < nv) return x;

  const par = new Int32Array(nv);
  const parEdge = new Int32Array(nv);
  const low = new Int32Array(nv);
  const lim = new Int32Array(nv);
  const post = new Int32Array(nv);
  const cut = new Float64Array(nv);
  const rebuild = (): void => {
    // Iterative DFS over tree edges from node 0: parents, post-order numbers, positions.
    par.fill(-1);
    parEdge.fill(-1);
    let counter = 1;
    let pi = 0;
    const stV: number[] = [0];
    const stK: number[] = [start[0] as number];
    low[0] = 1;
    while (stV.length > 0) {
      const v = stV[stV.length - 1] as number;
      let k = stK[stK.length - 1] as number;
      let pushed = false;
      while (k < (start[v + 1] as number)) {
        const e = inc[k] as number;
        k++;
        if (!treeEdge[e]) continue;
        const o = tail[e] === v ? (head[e] as number) : (tail[e] as number);
        if (o === par[v] && e === parEdge[v]) continue;
        if (par[o] !== -1 || o === 0) continue;
        par[o] = v;
        parEdge[o] = e;
        x[o] =
          tail[e] === v
            ? (x[v] as number) + (len[e] as number)
            : (x[v] as number) - (len[e] as number);
        low[o] = counter;
        stK[stK.length - 1] = k;
        stV.push(o);
        stK.push(start[o] as number);
        pushed = true;
        break;
      }
      if (pushed) continue;
      lim[v] = counter++;
      post[pi++] = v;
      stV.pop();
      stK.pop();
    }
    // Cut values in post-order.
    for (let i = 0; i < pi; i++) {
      const c = post[i] as number;
      if (c === 0) continue;
      const te = parEdge[c] as number;
      const childIsTail = tail[te] === c;
      let cv = weight[te] as number;
      for (let k = start[c] as number; k < (start[c + 1] as number); k++) {
        const e = inc[k] as number;
        if (e === te) continue;
        const isOut = tail[e] === c;
        const o = isOut ? (head[e] as number) : (tail[e] as number);
        const pointsToHead = isOut === childIsTail;
        cv += pointsToHead ? (weight[e] as number) : -(weight[e] as number);
        if (treeEdge[e] && par[o] === c && parEdge[o] === e) {
          const oc = cut[o] as number;
          cv += pointsToHead ? -oc : oc;
        }
      }
      cut[c] = cv;
    }
  };
  rebuild();
  const isDesc = (v: number, root: number): boolean =>
    (low[root] as number) <= (lim[v] as number) && (lim[v] as number) <= (lim[root] as number);
  for (let iter = 0; iter < maxIter; iter++) {
    let leave = -1;
    for (let c = 1; c < nv; c++) {
      if ((cut[c] as number) < -1e-9) {
        leave = c;
        break;
      }
    }
    if (leave < 0) break;
    const te = parEdge[leave] as number;
    const v = tail[te] as number;
    const w = head[te] as number;
    let tailLabel = v;
    let flip = false;
    if ((lim[v] as number) > (lim[w] as number)) {
      tailLabel = w;
      flip = true;
    }
    let enter = -1;
    let bestSlack = Number.POSITIVE_INFINITY;
    for (let e = 0; e < m; e++) {
      if (treeEdge[e]) continue;
      if (
        flip === isDesc(tail[e] as number, tailLabel) &&
        flip !== isDesc(head[e] as number, tailLabel)
      ) {
        const s = slack(e);
        if (s < bestSlack) {
          bestSlack = s;
          enter = e;
        }
      }
    }
    if (enter < 0) break;
    treeEdge[te] = 0;
    treeEdge[enter] = 1;
    rebuild();
  }
  let min = Number.POSITIVE_INFINITY;
  for (let i = 0; i < nv; i++) if ((x[i] as number) < min) min = x[i] as number;
  for (let i = 0; i < nv; i++) x[i] = (x[i] as number) - min;
  return x;
}

interface Cons {
  tail: number[];
  head: number[];
  len: number[];
  /** 1 where the constraint keeps a child from its box's near border. */
  nearBorder: number[];
  /** 1 where the constraint is the width or height of a box. */
  extent: number[];
  /**
   * 1 where the constraint only asks that a line between two boxes standing one above the other
   * does not end to the left of its start. Such a rule gives way to groups drawn alike.
   */
  soft: number[];
}

export class Engine {
  readonly m: Model;
  readonly prm: FlowParams;
  readonly P: number[][];
  readonly M: number[][];
  readonly pp: Int32Array;
  readonly pm: Int32Array;
  readonly layered: Uint8Array;
  readonly orient: Uint8Array;
  readonly ranks: number[][][];
  readonly active: Uint8Array;
  readonly gx: Float64Array;
  readonly gr: Float64Array;
  readonly gy: Float64Array;
  readonly gb: Float64Array;
  /** The last whole-diagram solution, used as the surroundings of a box while it is improved. */
  readonly Gx: Float64Array;
  readonly Gr: Float64Array;
  readonly Gy: Float64Array;
  readonly Gb: Float64Array;
  readonly axisBuf: Uint8Array;
  readonly areaBuf: Float64Array;
  readonly segBuf: Float64Array;
  readonly rootIso: Uint8Array;
  readonly piece: Int32Array;
  pieces: number[][] = [];
  pieceLined: boolean[] = [];
  readonly memb: Int32Array;
  membId = 0;
  /** Names and labels only count for the final coordinates, so that typing one rearranges nothing. */
  withLabels = false;
  /** 1 for a box with a line of the flow between two of its own direct nodes. */
  readonly hasInnerFlow: Uint8Array;
  /** For a node on the border of its group: 0 left, 1 right, 2 top, 3 bottom; -1 for all other boxes. */
  readonly pinSide: Int8Array;
  /** The row a child stands in, when its box is folded into rows; whether it starts or ends that row. */
  readonly bandOf: Int32Array;
  readonly rowHead: Uint8Array;
  readonly rowTail: Uint8Array;
  /** A box of groups that is laid in stages folded into rows, and its children without any line. */
  readonly rowsOfGroups: Uint8Array;
  readonly isoOf: Array<number[] | undefined>;
  /**
   * Lines inside a folded box that go to a lower row (1), and among them the one that turns from
   * the end of a row to the start of the next (2). Set by rulesX, read by cost.
   */
  readonly sweep: Uint8Array;
  /** How many boxes hold a single line of children too large for the screen: what can be folded. */
  lines = 0;
  /** True when at least one border-mounted node exists in the model. */
  private readonly hasAnyPin: boolean;
  readonly pinsOf: Array<number[] | undefined>;
  /** Pairs of sibling groups built the same way that stand at the same stage of the flow, the one written first named first. */
  readonly copies: Array<[number, number]> = [];
  /** Pairs of sibling groups written `like` one another, the one written first named first. */
  readonly alike: Array<[number, number]> = [];
  /** The boxes shared by sibling groups drawn alike, each with the groups that share it. */
  readonly sharedBoxes: Array<{ box: number; users: number[] }> = [];
  /** For a shared box, and for each line between it and one of its groups: its number, from 1. */
  readonly isShared: Int32Array;
  readonly sharedLine: Int32Array;
  /** For a group drawn alike with others: each of the others, and which child stands for which. */
  readonly peers = new Map<number, Array<{ box: number; to: Map<number, number> }>>();
  readonly ordBuf: Int32Array;
  readonly minxBuf: Float64Array;
  /** Pre-allocated scratch buffers for hierarchical Y/X solves and zero-alloc rulesX. */
  private readonly intGapY: boolean;
  private readonly fastX: boolean;
  private readonly noPhantomEdges: boolean;
  private readonly yDirty: Uint8Array;
  private readonly yH: Float64Array;
  private readonly yRel: Float64Array;
  private readonly yOrdBuf: Int32Array;
  private readonly xDirty: Uint8Array;
  private readonly xW: Float64Array;
  private readonly xRel: Float64Array;
  private readonly xHasIn: Uint8Array;
  private readonly xEdgeH: Array<Int32Array | undefined>;
  private readonly xEdgeL: Array<Float64Array | undefined>;
  private readonly vOwner: Int32Array;
  private readonly vStart: Int32Array;
  private readonly vEnd: Int32Array;
  private readonly listBuf: Int32Array;
  private readonly boxSt: Int32Array;
  private listLen = 0;
  private readonly sweepTurnMark: Int32Array;
  private sweepStamp = 0;
  private readonly flowBuf: Int32Array;
  private readonly stillBuf: Int32Array;
  private readonly rxX: Float64Array;
  private readonly rxMark: Int32Array;
  private rxReachStamp = 0;
  private readonly rxSt: Int32Array;
  private readonly rxInSt: Int32Array;
  private rxRaiseStamp = 0;
  private readonly rxExtraHead: Int32Array;
  private readonly rxExtraMark: Int32Array;
  private readonly rxExtraTo: Int32Array;
  private readonly rxExtraNext: Int32Array;
  private rxExtraStamp = 0;
  /** Packed sorted node arrays and O(1) per-node two-pointer band ranges for hitH / hitV. */
  private readonly nodesBuf: Int32Array;
  private readonly byYId: Int32Array;
  private readonly byYTop: Float64Array;
  private readonly byYLeft: Float64Array;
  private readonly byXId: Int32Array;
  private readonly byXLeft: Float64Array;
  private readonly byXTop: Float64Array;
  private nNodes = 0;
  private readonly nodeYLo: Int32Array;
  private readonly nodeYHi: Int32Array;
  private readonly nodeXLo: Int32Array;
  private readonly nodeXHi: Int32Array;
  /** Pre-allocated scratch buffers for cost() axis tracking and packed crossing sweep. */
  private readonly touchedBuf: Int32Array;
  private readonly segAy: Float64Array;
  private readonly segBy: Float64Array;
  private readonly segMaxX: Float64Array;
  private readonly pMinX: Float64Array;
  private readonly pMaxX: Float64Array;
  private readonly pMinY: Float64Array;
  private readonly pMaxY: Float64Array;
  private readonly pAy: Float64Array;
  private readonly pBy: Float64Array;
  private readonly pDx: Float64Array;
  private readonly pDy: Float64Array;
  private readonly pC: Float64Array;
  private lastSegS = -1;
  private lastSegN = -1;
  /** Exact reuse state across consecutive solve()/cost() calls when node geometry is unchanged. */
  private lastSolveS = -1;
  private lastSolveLen = -1;
  private lastSolveFast = false;
  private curHasSweepTurn = false;
  private lastCostValid = false;
  private lastCostS = -1;
  private lastCrossings = 0;
  private readonly lastHit: Int32Array;
  lastList: number[] = [];
  byY: number[] = [];
  byX: number[] = [];
  /** Which nodes were in the last solution. */
  readonly nodeMark: Int32Array;
  nodeStamp = 0;
  /** True while a solution is only searched for: rules are then written without what `finish` reads. */
  lean = false;
  evals = 0;

  constructor(m: Model, prm: FlowParams) {
    this.m = m;
    this.prm = prm;
    const n = m.n;
    this.nodeMark = new Int32Array(n);
    this.P = Array.from({ length: n }, () => []);
    this.M = Array.from({ length: n }, () => []);
    this.pp = new Int32Array(n);
    this.pm = new Int32Array(n);
    this.layered = new Uint8Array(n);
    this.orient = new Uint8Array(n);
    this.ranks = Array.from({ length: n }, () => []);
    this.active = new Uint8Array(n).fill(1);
    this.gx = new Float64Array(n);
    this.gr = new Float64Array(n);
    this.gy = new Float64Array(n);
    this.gb = new Float64Array(n);
    this.Gx = new Float64Array(n);
    this.Gr = new Float64Array(n);
    this.Gy = new Float64Array(n);
    this.Gb = new Float64Array(n);
    this.axisBuf = new Uint8Array(4 * n);
    this.areaBuf = new Float64Array(n);
    this.segBuf = new Float64Array(6 * Math.max(1, m.edges.length));
    this.memb = new Int32Array(n);
    this.hasInnerFlow = new Uint8Array(n);
    for (const e of m.edges) {
      if (e.kind === 0 && e.cu === e.u && e.cv === e.v && !m.isGroup[e.u] && !m.isGroup[e.v])
        this.hasInnerFlow[e.lca] = 1;
    }
    for (const [a, list] of m.followers) {
      const members = [
        { box: a, fromLead: new Map((m.kids[a] as number[]).map((k) => [k, k])) },
        ...list.map((f) => ({ box: f.target, fromLead: f.map })),
      ];
      for (const x of members) {
        const toLead = new Map<number, number>();
        for (const [ka, kx] of x.fromLead) toLead.set(kx, ka);
        const others = this.peers.get(x.box) ?? [];
        for (const y of members) {
          if (y === x) continue;
          const to = new Map<number, number>();
          for (const [kx, ka] of toLead) {
            const ky = y.fromLead.get(ka);
            if (ky !== undefined) to.set(kx, ky);
          }
          others.push({ box: y.box, to });
        }
        this.peers.set(x.box, others);
      }
    }
    {
      // The stage of a child in its box: one after the last sibling that feeds it. A static line
      // feeds only a child that no line of the flow reaches.
      const fedBy: number[][] = Array.from({ length: n }, () => []);
      const reached = new Uint8Array(n);
      const between = (e: Edge): boolean => e.cu !== e.cv && e.cu !== e.lca && e.cv !== e.lca;
      for (const e of m.edges) if (e.kind === 0 && between(e)) reached[e.cv] = 1;
      // Every sibling a line comes from, whatever the line: two copies fed from the same place
      // stand at the same stage, even when a line also runs from one copy to the other.
      const sources: Array<Set<number>> = Array.from({ length: n }, () => new Set<number>());
      // The siblings a line of the flow comes from: a static line makes no stage of a pipeline.
      const flowFrom: number[][] = Array.from({ length: n }, () => []);
      for (const e of m.edges) {
        if (e.kind === 1 || !between(e)) continue;
        (sources[e.cv] as Set<number>).add(e.cu);
        if (e.kind === 0) (flowFrom[e.cv] as number[]).push(e.cu);
        if (e.kind === 2 && reached[e.cv]) continue;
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
        const queue = [later];
        for (let h = 0; h < queue.length; h++) {
          for (const f of flowFrom[queue[h] as number] as number[]) {
            if (f === earlier) return true;
            if (!seen.has(f)) {
              seen.add(f);
              queue.push(f);
            }
          }
        }
        return false;
      };
      this.isShared = new Int32Array(n);
      this.sharedLine = new Int32Array(Math.max(1, m.edges.length));
      const classes = new Map<number, number[]>();
      const written = new Set<number>();
      const found: Array<{ box: number; users: number[]; lines: number[] }> = [];
      for (const tp of m.twinPairs) {
        if (!tp.siblings) continue;
        const members = classes.get(tp.a) ?? [tp.a];
        members.push(tp.b);
        classes.set(tp.a, members);
        if (tp.written) written.add(tp.a);
      }
      for (const [lead, members] of classes) {
        // in the order they are written: the first stands on top
        members.sort((a, b) => a - b);
        let drawnAlike = false;
        for (let i = 0; i < members.length; i++) {
          for (let j = i + 1; j < members.length; j++) {
            const a = members[i] as number;
            const b = members[j] as number;
            const shared = [...(sources[a] as Set<number>)].some(
              (c) => c !== b && (sources[b] as Set<number>).has(c),
            );
            // Stages of a pipeline, where one only follows the other, stay in a line.
            const serial = !shared && (follows(a, b) || follows(b, a));
            if (written.has(lead) && prm.likeStack > 0 && !serial) {
              this.alike.push([a, b]);
              drawnAlike = true;
            } else if (shared || depth(a) === depth(b)) {
              this.copies.push([a, b]);
              drawnAlike = true;
            }
          }
        }
        if (!drawnAlike || prm.shared <= 0) continue;
        // A sibling that two or more of them have lines with, and that feeds none of them.
        const inClass = new Set(members);
        const users = new Map<number, Set<number>>();
        const feeds = new Set<number>();
        const ends = (e: Edge): [number, number] | undefined => {
          if (!between(e)) return undefined;
          if (inClass.has(e.cu) && !inClass.has(e.cv)) return [e.cv, e.cu];
          if (inClass.has(e.cv) && !inClass.has(e.cu)) return [e.cu, e.cv];
          return undefined;
        };
        for (const e of m.edges) {
          const pair = ends(e);
          if (!pair) continue;
          const set = users.get(pair[0]) ?? new Set<number>();
          set.add(pair[1]);
          users.set(pair[0], set);
          if (e.kind === 0 && e.cu === pair[0]) feeds.add(pair[0]);
        }
        for (let ei = 0; ei < m.edges.length; ei++) {
          const pair = ends(m.edges[ei] as Edge);
          if (!pair || feeds.has(pair[0])) continue;
          const [box] = pair;
          const set = users.get(box) as Set<number>;
          if (set.size < 2) continue;
          let entry = found.find((f) => f.box === box);
          if (!entry) {
            entry = { box, users: [...set].sort((a, b) => a - b), lines: [] };
            found.push(entry);
          }
          if (entry.users.includes(pair[1])) entry.lines.push(ei);
        }
      }
      // Each shared box costs a layout and a drawing of the lines: those with the most lines first.
      found.sort((a, b) => b.lines.length - a.lines.length || a.box - b.box);
      for (const f of found.slice(0, prm.sharedTries)) {
        this.sharedBoxes.push({ box: f.box, users: f.users });
        this.isShared[f.box] = this.sharedBoxes.length;
        for (const ei of f.lines) this.sharedLine[ei] = this.sharedBoxes.length;
      }
    }
    this.bandOf = new Int32Array(n);
    this.rowHead = new Uint8Array(n);
    this.rowTail = new Uint8Array(n);
    this.rowsOfGroups = new Uint8Array(n);
    this.isoOf = new Array(n).fill(undefined);
    this.sweep = new Uint8Array(Math.max(1, m.edges.length));
    // A node on the border stands outermost in its group, on the side its lines leave by.
    this.pinSide = new Int8Array(n).fill(-1);
    this.pinsOf = new Array(n).fill(undefined);
    let anyPin = false;
    for (let k = 1; k < n; k++) {
      if (!m.mounted[k]) continue;
      anyPin = true;
      const g = m.parent[k] as number;
      let ins = 0;
      let outs = 0;
      for (const e of m.edges) {
        if (e.kind !== 0) continue;
        if (e.v === k && !this.inside(e.u, g)) ins++;
        if (e.u === k && !this.inside(e.v, g)) outs++;
      }
      this.pinSide[k] = outs > ins ? 1 : 0;
      const list = this.pinsOf[g] ?? [];
      list.push(k);
      this.pinsOf[g] = list;
    }
    for (const list of this.pinsOf)
      list?.sort((a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b);
    this.hasAnyPin = anyPin;
    this.ordBuf = new Int32Array(Math.max(1, m.edges.length));
    this.minxBuf = new Float64Array(Math.max(1, m.edges.length));
    this.intGapY =
      Number.isInteger(prm.gapLinked) &&
      Number.isInteger(prm.gapBox) &&
      Number.isInteger(prm.gapFlowY) &&
      Number.isInteger(prm.gapPeerY);
    const minGapX = Math.min(prm.gapBox, prm.gapLinked, prm.gapFlowX, prm.gapPeerX);
    const maxGapX = Math.max(prm.gapBox, prm.gapLinked, prm.gapFlowX, prm.gapPeerX);
    this.fastX =
      Number.isInteger(prm.gapLinked) &&
      Number.isInteger(prm.gapBox) &&
      Number.isInteger(prm.gapFlowX) &&
      Number.isInteger(prm.gapPeerX) &&
      minGapX >= 0 &&
      NW + minGapX >= maxGapX;
    let noPh = true;
    for (let ei = 0; ei < m.edges.length; ei++) {
      if (m.phantom[m.eU[ei] as number] || m.phantom[m.eV[ei] as number]) {
        noPh = false;
        break;
      }
    }
    this.noPhantomEdges = noPh;
    this.yDirty = new Uint8Array(n).fill(1);
    this.yH = new Float64Array(n);
    this.yRel = new Float64Array(n);
    this.yOrdBuf = new Int32Array(n);
    this.xDirty = new Uint8Array(n).fill(1);
    this.xW = new Float64Array(n);
    this.xRel = new Float64Array(n);
    this.xHasIn = new Uint8Array(n);
    this.xEdgeH = new Array(n).fill(undefined);
    this.xEdgeL = new Array(n).fill(undefined);
    const nv = 2 * n;
    this.vOwner = new Int32Array(nv);
    this.vStart = new Int32Array(nv);
    this.vEnd = new Int32Array(nv);
    for (let b = 0; b < n; b++) {
      if (m.isGroup[b]) {
        this.vOwner[2 * b] = b;
        if (b > 0) this.vOwner[2 * b + 1] = m.parent[b] as number;
      } else {
        this.vOwner[2 * b] = m.parent[b] as number;
      }
    }
    this.listBuf = new Int32Array(n);
    this.boxSt = new Int32Array(n);
    const maxE = Math.max(1, m.edges.length);
    this.sweepTurnMark = new Int32Array(maxE);
    this.flowBuf = new Int32Array(maxE);
    this.stillBuf = new Int32Array(maxE);
    this.rxX = new Float64Array(nv);
    this.rxMark = new Int32Array(nv);
    this.rxSt = new Int32Array(nv);
    this.rxInSt = new Int32Array(nv);
    this.rxExtraHead = new Int32Array(nv);
    this.rxExtraMark = new Int32Array(nv);
    this.rxExtraTo = new Int32Array(maxE);
    this.rxExtraNext = new Int32Array(maxE);
    this.nodesBuf = new Int32Array(n);
    this.byYId = new Int32Array(n);
    this.byYTop = new Float64Array(n);
    this.byYLeft = new Float64Array(n);
    this.byXId = new Int32Array(n);
    this.byXLeft = new Float64Array(n);
    this.byXTop = new Float64Array(n);
    this.nodeYLo = new Int32Array(n);
    this.nodeYHi = new Int32Array(n);
    this.nodeXLo = new Int32Array(n);
    this.nodeXHi = new Int32Array(n);
    this.touchedBuf = new Int32Array(n);
    this.segAy = new Float64Array(maxE);
    this.segBy = new Float64Array(maxE);
    this.segMaxX = new Float64Array(maxE);
    this.pMinX = new Float64Array(maxE);
    this.pMaxX = new Float64Array(maxE);
    this.pMinY = new Float64Array(maxE);
    this.pMaxY = new Float64Array(maxE);
    this.pAy = new Float64Array(maxE);
    this.pBy = new Float64Array(maxE);
    this.pDx = new Float64Array(maxE);
    this.pDy = new Float64Array(maxE);
    this.pC = new Float64Array(maxE);
    this.lastHit = new Int32Array(maxE);
    // Top-level parts joined by lines form one piece; each piece is laid out on its own.
    this.rootIso = new Uint8Array(n);
    this.piece = new Int32Array(n).fill(-1);
    {
      const root = m.kids[0] as number[];
      const up = new Map<number, number>(root.map((c) => [c, c]));
      const find = (x0: number): number => {
        let x = x0;
        while ((up.get(x) as number) !== x) x = up.get(x) as number;
        return x;
      };
      const join = (x: number, y: number): void => {
        const rx = find(x);
        const ry = find(y);
        if (rx !== ry) up.set(Math.max(rx, ry), Math.min(rx, ry));
      };
      for (const e of m.edges) {
        if (e.lca !== 0 || e.cu === 0 || e.cv === 0) continue;
        join(e.cu, e.cv);
      }
      // Parts that hold groups written alike stay together, so that the groups can be made the same.
      const topOf = (b0: number): number => {
        let x = b0;
        while ((m.parent[x] as number) > 0) x = m.parent[x] as number;
        return x;
      };
      for (const tp of m.twinPairs) {
        if (!tp.written) continue;
        const ta = topOf(tp.a);
        const tb = topOf(tp.b);
        if (ta !== tb) join(ta, tb);
      }
      const byLead = new Map<number, number[]>();
      for (const c of root) {
        const r = find(c);
        const l = byLead.get(r) ?? [];
        l.push(c);
        byLead.set(r, l);
      }
      const lined = (members: number[]): boolean => members.some((c) => m.connected[c]);
      // The diagram is the first piece in which lines join top-level parts. A part that stands
      // alone, with lines inside it only, comes after, so that adding one moves nothing; then the
      // bare parts by name.
      const order = (members: number[]): number =>
        !lined(members) ? 2 : members.length > 1 ? 0 : 1;
      this.pieces = [...byLead.values()].sort((x, y) => {
        const lx = order(x);
        const ly = order(y);
        if (lx !== ly) return lx - ly;
        if (lx < 2) return (x[0] as number) - (y[0] as number);
        return (m.ids[x[0] as number] as string) < (m.ids[y[0] as number] as string) ? -1 : 1;
      });
      this.pieceLined = this.pieces.map(lined);
      this.pieces.forEach((members, i) => {
        for (const c of members) this.piece[c] = i;
      });
      this.usePiece(0);
    }
  }

  private dirtyYGroup(g: number): void {
    const parent = this.m.parent;
    const yd = this.yDirty;
    const xd = this.xDirty;
    for (let x = g; x >= 0 && (!yd[x] || !xd[x]); x = parent[x] as number) {
      yd[x] = 1;
      xd[x] = 1;
    }
  }

  private ensureXCap(g: number, need: number): void {
    const cur = this.xEdgeH[g];
    if (cur && cur.length >= need) return;
    let cap = cur ? cur.length * 2 : 16;
    while (cap < need) cap *= 2;
    this.xEdgeH[g] = new Int32Array(cap);
    this.xEdgeL[g] = new Float64Array(cap);
  }

  /**
   * Computes relative child lefts, total width, and Hasse-reduced intra-group X constraints for group g,
   * stored directly in per-vertex contiguous slices (vStart[v]..vEnd[v] into xEdgeH[g]/xEdgeL[g]).
   */
  private updateX(g: number): void {
    const m = this.m;
    const kids = m.kids[g] as number[];
    const active = this.active;
    const isGroup = m.isGroup;
    const dirty = this.xDirty;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (active[k] && isGroup[k] && dirty[k]) this.updateX(k);
    }
    const ord = this.yOrdBuf;
    const pp = this.pp;
    let nk = 0;
    for (let i = kids.length - 1; i >= 0; i--) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const pk = pp[k] as number;
      let j = nk - 1;
      while (j >= 0 && (pp[ord[j] as number] as number) > pk) {
        ord[j + 1] = ord[j] as number;
        j--;
      }
      ord[j + 1] = k;
      nk++;
    }
    const pad = g === 0 ? 0 : PAD;
    const xW = this.xW;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const g2 = 2 * g;
    const g2r = g2 + 1;
    if (nk === 0) {
      const w = g === 0 ? 0 : EMPTY_GROUP_CONTENT.width + 2 * PAD;
      xW[g] = w;
      vStart[g2] = 0;
      if (w > 0) {
        this.ensureXCap(g, 1);
        (this.xEdgeH[g] as Int32Array)[0] = g2r;
        (this.xEdgeL[g] as Float64Array)[0] = w;
        vEnd[g2] = 1;
      } else {
        vEnd[g2] = 0;
      }
      dirty[g] = 0;
      return;
    }
    this.ensureXCap(g, ((nk * (nk - 1)) >> 1) + 2 * nk);
    const eh = this.xEdgeH[g] as Int32Array;
    const el = this.xEdgeL[g] as Float64Array;
    let ec = 0;
    const rx = this.xRel;
    const hasIn = this.xHasIn;
    for (let i = 0; i < nk; i++) {
      rx[ord[i] as number] = pad;
      hasIn[i] = 0;
    }
    const pm = this.pm;
    const nodeGap = this.layered[g] && this.orient[g] === 1 ? this.prm.gapPeerX : this.prm.gapFlowX;
    const gapBox = this.prm.gapBox;
    const gapLinked = this.prm.gapLinked;
    const boxLinked = m.boxLinked;
    const mn = m.n;
    let maxRight = 0;
    for (let i = 0; i < nk; i++) {
      const a = ord[i] as number;
      const aGrp = isGroup[a] !== 0;
      const aRight = (rx[a] as number) + (aGrp ? (xW[a] as number) : NW);
      const rightPad = aRight + pad;
      if (rightPad > maxRight) maxRight = rightPad;
      const srcA = aGrp ? 2 * a + 1 : 2 * a;
      const sPos = ec;
      vStart[srcA] = sPos;
      const pmA = pm[a] as number;
      let minPm = 0x7fffffff;
      for (let j = i + 1; j < nk; j++) {
        const b = ord[j] as number;
        const pmB = pm[b] as number;
        if (pmA >= pmB) continue;
        if (pmB > minPm) continue;
        minPm = pmB;
        hasIn[j] = 1;
        const gap =
          aGrp || isGroup[b]
            ? boxLinked.has(a < b ? a * mn + b : b * mn + a)
              ? gapLinked
              : gapBox
            : nodeGap;
        eh[ec] = 2 * b;
        el[ec] = aGrp ? gap : NW + gap;
        ec++;
        const cand = aRight + gap;
        if (cand > (rx[b] as number)) rx[b] = cand;
      }
      if (ec === sPos) {
        eh[ec] = g2r;
        el[ec] = aGrp ? pad : NW + pad;
        ec++;
      }
      vEnd[srcA] = ec;
    }
    vStart[g2] = ec;
    for (let i = 0; i < nk; i++) {
      if (!hasIn[i]) {
        eh[ec] = 2 * (ord[i] as number);
        el[ec] = pad;
        ec++;
      }
    }
    vEnd[g2] = ec;
    xW[g] = maxRight;
    dirty[g] = 0;
  }

  /** Writes active boxes of subtree s into listBuf (preorder) and marks memb[]; returns true iff identical to last fast solve. */
  private fillBoxes(s: number): boolean {
    const m = this.m;
    const isGroup = m.isGroup;
    const kids = m.kids;
    const active = this.active;
    const list = this.listBuf;
    const st = this.boxSt;
    const memb = this.memb;
    const id = ++this.membId;
    let sameList = this.lastSolveFast && s === this.lastSolveS;
    const prevLen = this.lastSolveLen;
    let top = 0;
    let len = 0;
    st[top++] = s;
    while (top > 0) {
      const g = st[--top] as number;
      if (sameList && (len >= prevLen || list[len] !== g)) sameList = false;
      list[len++] = g;
      memb[g] = id;
      if (isGroup[g]) {
        const kg = kids[g] as number[];
        for (let i = 0; i < kg.length; i++) {
          const c = kg[i] as number;
          if (active[c]) st[top++] = c;
        }
      }
    }
    if (len !== prevLen) sameList = false;
    this.listLen = len;
    return sameList;
  }

  /**
   * Zero-allocation fast path for rulesX during search (lean=true, withLabels=false, surround=false).
   * Uses hierarchical cached Hasse-reduced X-constraints and skips CSR/reach/raise whenever all
   * vertical flow/static edges already satisfy x[2*v] >= x[2*u].
   */
  private rulesXFast(s: number, listLen: number): Float64Array {
    const m = this.m;
    const isGroup = m.isGroup;
    const parent = m.parent;
    const list = this.listBuf;
    const x = this.rxX;
    if (isGroup[s]) {
      if (this.xDirty[s]) this.updateX(s);
      const xW = this.xW;
      const xRel = this.xRel;
      x[2 * s] = 0;
      x[2 * s + 1] = xW[s] as number;
      for (let idx = 1; idx < listLen; idx++) {
        const b = list[idx] as number;
        const xb = (x[2 * (parent[b] as number)] as number) + (xRel[b] as number);
        x[2 * b] = xb;
        if (isGroup[b]) x[2 * b + 1] = xb + (xW[b] as number);
      }
    } else {
      x[2 * s] = 0;
      this.sweepStamp++;
      this.curHasSweepTurn = false;
      return x;
    }

    const swStamp = ++this.sweepStamp;
    let hasTurn = false;
    const sweepTurnMark = this.sweepTurnMark;
    const rules = m.rulesEdges[s] as Int32Array;
    const eU = m.eU;
    const eV = m.eV;
    const eCu = m.eCu;
    const eCv = m.eCv;
    const eLca = m.eLca;
    const eKind = m.eKind;
    const memb = this.memb;
    const mId = this.membId;
    const pp = this.pp;
    const pm = this.pm;
    const layered = this.layered;
    const orient = this.orient;
    const bandOf = this.bandOf;
    const rowTail = this.rowTail;
    const rowHead = this.rowHead;
    const useShared = this.prm.useShared;
    const sharedLine = this.sharedLine;
    const staticRule = this.prm.staticRule;
    const flowBuf = this.flowBuf;
    const stillBuf = this.stillBuf;
    let nFlow = 0;
    let nStill = 0;
    let needRaise = false;
    for (let ri = 0; ri < rules.length; ri++) {
      const ei = rules[ri] as number;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      if (memb[u] !== mId || memb[v] !== mId) continue;
      const cu = eCu[ei] as number;
      const cv = eCv[ei] as number;
      if (
        (pp[cu] as number) < (pp[cv] as number)
          ? (pm[cu] as number) < (pm[cv] as number)
          : (pm[cv] as number) < (pm[cu] as number)
      )
        continue;
      const box = eLca[ei] as number;
      if (
        layered[box] &&
        (orient[box] as number) >= 2 &&
        (bandOf[cv] as number) > (bandOf[cu] as number)
      ) {
        if (bandOf[cv] === (bandOf[cu] as number) + 1 && rowTail[cu] === 1 && rowHead[cv] === 1) {
          sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (useShared > 0 && sharedLine[ei] === useShared) {
      } else {
        const kind = eKind[ei] as number;
        if (kind === 0) {
          flowBuf[nFlow++] = ei;
          if ((x[2 * v] as number) < (x[2 * u] as number)) needRaise = true;
        } else if (kind === 2 && staticRule > 0) {
          stillBuf[nStill++] = ei;
          if ((x[2 * v] as number) < (x[2 * u] as number)) needRaise = true;
        }
      }
    }
    this.curHasSweepTurn = hasTurn;
    if (!needRaise) return x;
    for (let i = 0; i < nStill; i++) flowBuf[nFlow++] = stillBuf[i] as number;

    // Traverse cached per-vertex contiguous adjacency directly (no CSR build).
    const xEdgeH = this.xEdgeH;
    const xEdgeL = this.xEdgeL;
    const vOwner = this.vOwner;
    const vStart = this.vStart;
    const vEnd = this.vEnd;
    const stopV = 2 * s + 1;
    const mark = this.rxMark;
    const st = this.rxSt;
    const inSt = this.rxInSt;
    const extraHead = this.rxExtraHead;
    const extraMark = this.rxExtraMark;
    const extraTo = this.rxExtraTo;
    const extraNext = this.rxExtraNext;
    const exStamp = ++this.rxExtraStamp;
    let exLen = 0;
    let rStamp = this.rxReachStamp;
    let qStamp = this.rxRaiseStamp;

    for (let fi = 0; fi < nFlow; fi++) {
      const ei = flowBuf[fi] as number;
      const a = 2 * (eU[ei] as number);
      const b = 2 * (eV[ei] as number);
      const xa = x[a] as number;
      const xb = x[b] as number;
      if (xb <= xa) {
        // Inline reach(b, a): check if a is reachable from b without exceeding x[a].
        rStamp++;
        let top = 0;
        st[top++] = b;
        mark[b] = rStamp;
        let found = false;
        while (top > 0) {
          const v = st[--top] as number;
          if (v !== stopV) {
            const kStart = vStart[v] as number;
            const kEnd = vEnd[v] as number;
            if (kStart < kEnd) {
              const eh = xEdgeH[vOwner[v] as number] as Int32Array;
              for (let k = kStart; k < kEnd; k++) {
                const h = eh[k] as number;
                if (h === a) {
                  found = true;
                  break;
                }
                if (mark[h] !== rStamp) {
                  mark[h] = rStamp;
                  if ((x[h] as number) <= xa) st[top++] = h;
                }
              }
              if (found) break;
            }
          }
          if (extraMark[v] === exStamp) {
            for (let idx = extraHead[v] as number; idx !== -1; idx = extraNext[idx] as number) {
              const h = extraTo[idx] as number;
              if (h === a) {
                found = true;
                break;
              }
              if (mark[h] !== rStamp) {
                mark[h] = rStamp;
                if ((x[h] as number) <= xa) st[top++] = h;
              }
            }
            if (found) break;
          }
        }
        if (found) continue;
      }
      const idx = exLen++;
      extraTo[idx] = b;
      extraNext[idx] = extraMark[a] === exStamp ? (extraHead[a] as number) : -1;
      extraMark[a] = exStamp;
      extraHead[a] = idx;
      if (xb < xa) {
        x[b] = xa;
        // Inline raise(b) with inSt dedup (guarantees top <= nv and avoids duplicate propagation).
        qStamp++;
        let top = 0;
        st[top++] = b;
        inSt[b] = qStamp;
        while (top > 0) {
          const v = st[--top] as number;
          inSt[v] = 0;
          const xv = x[v] as number;
          if (v !== stopV) {
            const kStart = vStart[v] as number;
            const kEnd = vEnd[v] as number;
            if (kStart < kEnd) {
              const own = vOwner[v] as number;
              const eh = xEdgeH[own] as Int32Array;
              const el = xEdgeL[own] as Float64Array;
              for (let k = kStart; k < kEnd; k++) {
                const h = eh[k] as number;
                const cand = xv + (el[k] as number);
                if ((x[h] as number) < cand) {
                  x[h] = cand;
                  if (inSt[h] !== qStamp) {
                    inSt[h] = qStamp;
                    st[top++] = h;
                  }
                }
              }
            }
          }
          if (extraMark[v] === exStamp) {
            for (let ei2 = extraHead[v] as number; ei2 !== -1; ei2 = extraNext[ei2] as number) {
              const h = extraTo[ei2] as number;
              if ((x[h] as number) < xv) {
                x[h] = xv;
                if (inSt[h] !== qStamp) {
                  inSt[h] = qStamp;
                  st[top++] = h;
                }
              }
            }
          }
        }
      }
    }
    this.rxReachStamp = rStamp;
    this.rxRaiseStamp = qStamp;
    return x;
  }

  /** Computes relative child tops and total height of group g and any dirty active descendant groups. */
  private updateY(g: number): void {
    const m = this.m;
    const kids = m.kids[g] as number[];
    const active = this.active;
    const isGroup = m.isGroup;
    const dirty = this.yDirty;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i] as number;
      if (active[k] && isGroup[k] && dirty[k]) this.updateY(k);
    }
    // Topological order u ≺ v for ABOVE/BELOW: pp[u] < pp[v], breaking ties by higher kids index.
    const ord = this.yOrdBuf;
    const pp = this.pp;
    let nk = 0;
    for (let i = kids.length - 1; i >= 0; i--) {
      const k = kids[i] as number;
      if (!active[k]) continue;
      const pk = pp[k] as number;
      let j = nk - 1;
      while (j >= 0 && (pp[ord[j] as number] as number) > pk) {
        ord[j + 1] = ord[j] as number;
        j--;
      }
      ord[j + 1] = k;
      nk++;
    }
    const pad = g === 0 ? 0 : PAD;
    const header = g === 0 ? 0 : GROUP_HEADER;
    const yH = this.yH;
    if (nk === 0) {
      yH[g] = g === 0 ? 0 : header + 2 * PAD + EMPTY_GROUP_CONTENT.height;
      dirty[g] = 0;
      return;
    }
    const ry = this.yRel;
    const loop = m.loop;
    const baseTop = pad + header;
    for (let i = 0; i < nk; i++) {
      const k = ord[i] as number;
      ry[k] = baseTop + (loop[k] as number);
    }
    const isLay = this.layered[g] !== 0;
    const orientG = this.orient[g] as number;
    const tightRows = this.prm.tightRows;
    const gapFlowY = this.prm.gapFlowY;
    const gapPeerY = this.prm.gapPeerY;
    const gapBox = this.prm.gapBox;
    const gapLinked = this.prm.gapLinked;
    const bandOf = this.bandOf;
    const pm = this.pm;
    const mn = m.n;
    const boxLinked = m.boxLinked;
    const linked = m.linked;
    let maxBot = 0;
    for (let i = 0; i < nk; i++) {
      const a = ord[i] as number;
      const aGrp = isGroup[a] !== 0;
      const aBot = (ry[a] as number) + (aGrp ? (yH[a] as number) : NH);
      const botPad = aBot + pad;
      if (botPad > maxBot) maxBot = botPad;
      const pmA = pm[a] as number;
      for (let j = i + 1; j < nk; j++) {
        const b = ord[j] as number;
        if (pmA < (pm[b] as number)) continue;
        let gap: number;
        if (aGrp || isGroup[b]) {
          gap = boxLinked.has(a < b ? a * mn + b : b * mn + a) ? gapLinked : gapBox;
        } else if (isLay) {
          gap = orientG === 1 || bandOf[a] !== bandOf[b] ? gapFlowY : gapPeerY;
        } else {
          gap =
            tightRows === 0 || linked.has(a < b ? a * mn + b : b * mn + a) ? gapFlowY : gapPeerY;
        }
        const cand = aBot + gap + (loop[b] as number);
        if (cand > (ry[b] as number)) ry[b] = cand;
      }
    }
    yH[g] = maxBot;
    dirty[g] = 0;
  }

  inside(b: number, s: number): boolean {
    const m = this.m;
    return (
      (m.tin[s] as number) <= (m.tin[b] as number) && (m.tout[b] as number) <= (m.tout[s] as number)
    );
  }

  /**
   * A group and a node inside it, as they stand in every group drawn alike with one that holds
   * the group: what one of them needs, the others are given too, so that they stay the same.
   */
  alikePairs(g: number, node: number): Array<[number, number]> {
    const m = this.m;
    const out: Array<[number, number]> = [];
    for (let q = g; q > 0; q = m.parent[q] as number) {
      const others = this.peers.get(q);
      if (!others) continue;
      const path: number[] = [];
      for (let x = node; x !== q; x = m.parent[x] as number) path.push(x);
      path.reverse();
      for (const other of others) {
        let to: Map<number, number> | undefined = other.to;
        let gTwin = q === g ? other.box : -1;
        let twin = -1;
        for (const x of path) {
          const y: number | undefined = to?.get(x);
          if (y === undefined) {
            twin = -1;
            break;
          }
          if (x === g) gTwin = y;
          twin = y;
          to = this.peers.get(x)?.find((e) => e.box === y)?.to;
        }
        if (gTwin > 0 && twin > 0 && this.has(gTwin) && this.has(twin)) out.push([gTwin, twin]);
      }
    }
    return out;
  }

  /** Whether a node stands on that side of the group (0 left, 1 right, 2 top, 3 bottom). */
  hasPin(g: number, side: number): boolean {
    const pins = this.pinsOf[g];
    if (!pins) return false;
    for (const k of pins) if (this.pinSide[k] === side) return true;
    return false;
  }

  reindex(g: number): void {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const pins = this.pinsOf[g];
    if (pins) {
      // tops above everything, bottoms below, lefts and rights beside the rest
      const tops: number[] = [];
      const lefts: number[] = [];
      const rights: number[] = [];
      const bottoms: number[] = [];
      for (const k of pins) {
        const sd = this.pinSide[k];
        (sd === 0 ? lefts : sd === 1 ? rights : sd === 2 ? tops : bottoms).push(k);
      }
      let i = 0;
      for (const k of tops) this.pp[k] = i++;
      for (const k of lefts) this.pp[k] = i++;
      for (const k of P) this.pp[k] = i++;
      for (const k of rights) this.pp[k] = i++;
      for (const k of bottoms) this.pp[k] = i++;
      i = 0;
      for (const k of bottoms) this.pm[k] = i++;
      for (let j = lefts.length - 1; j >= 0; j--) this.pm[lefts[j] as number] = i++;
      for (const k of M) this.pm[k] = i++;
      for (let j = rights.length - 1; j >= 0; j--) this.pm[rights[j] as number] = i++;
      for (const k of tops) this.pm[k] = i++;
    } else {
      for (let i = 0; i < P.length; i++) this.pp[P[i] as number] = i;
      for (let i = 0; i < M.length; i++) this.pm[M[i] as number] = i;
    }
    this.dirtyYGroup(g);
    const fl = this.m.followers.get(g);
    if (!fl) return;
    for (const f of fl) {
      const to = (k: number): number => f.map.get(k) as number;
      if (pins) {
        for (const k of pins) {
          const kb = f.map.get(k);
          if (kb !== undefined && (this.pinSide[kb] as number) >= 0)
            this.pinSide[kb] = this.pinSide[k] as number;
        }
      }
      this.layered[f.target] = this.layered[g] as number;
      this.orient[f.target] = this.orient[g] as number;
      for (const k of P) {
        const t = to(k);
        this.bandOf[t] = this.bandOf[k] as number;
        this.rowHead[t] = this.rowHead[k] as number;
        this.rowTail[t] = this.rowTail[k] as number;
      }
      this.rowsOfGroups[f.target] = this.rowsOfGroups[g] as number;
      this.isoOf[f.target] = this.isoOf[g]?.map(to);
      this.ranks[f.target] = (this.ranks[g] as number[][]).map((r) => r.map(to));
      this.P[f.target] = P.map(to);
      this.M[f.target] = M.map(to);
      this.reindex(f.target);
    }
  }

  /**
   * Puts the nodes of a box of nodes in one rank, where no line of the flow runs between them: a
   * shared box is no stage of the flow, so its nodes stand in one row or one column.
   */
  flatten(c: number): void {
    if (!this.layered[c] || this.rowsOfGroups[c] || (this.orient[c] as number) > 1) return;
    if (this.hasInnerFlow[c]) return;
    const ranks = this.ranks[c] as number[][];
    if (ranks.length < 2) return;
    this.ranks[c] = [ranks.flat()];
    this.setLayered(c);
  }

  /** Notes the arrangement as it stands; the function returned brings it back. */
  keep(): () => void {
    const lists = (from: number[][]): number[][] => from.map((a) => a.slice());
    const P = lists(this.P);
    const M = lists(this.M);
    const ranks = this.ranks.map(lists);
    const iso = this.isoOf.map((a) => a?.slice());
    const arrays = [
      this.pp,
      this.pm,
      this.layered,
      this.orient,
      this.pinSide,
      this.bandOf,
      this.rowHead,
      this.rowTail,
      this.rowsOfGroups,
    ];
    const kept = arrays.map((a) => a.slice());
    return () => {
      for (let g = 0; g < P.length; g++) {
        this.P[g] = (P[g] as number[]).slice();
        this.M[g] = (M[g] as number[]).slice();
        this.ranks[g] = lists(ranks[g] as number[][]);
        this.isoOf[g] = iso[g]?.slice();
      }
      arrays.forEach((a, i) => {
        a.set(kept[i] as typeof a);
      });
      this.yDirty.fill(1);
      this.xDirty.fill(1);
    };
  }

  /** How sibling a stands to sibling b. */
  rel(a: number, b: number): number {
    if ((this.pp[a] as number) < (this.pp[b] as number)) {
      return (this.pm[a] as number) < (this.pm[b] as number) ? LEFT : ABOVE;
    }
    return (this.pm[b] as number) < (this.pm[a] as number) ? RIGHT : BELOW;
  }

  /**
   * Writes the two orders of a layered box from its ranks and its direction: 0 columns from left
   * to right, 1 rows from top to bottom, 2 and more the columns folded into that many rows.
   */
  setLayered(g: number): void {
    const ranks = this.ranks[g] as number[][];
    const code = this.orient[g] as number;
    for (const stage of ranks) {
      for (const c of stage) {
        this.bandOf[c] = 0;
        this.rowHead[c] = 0;
        this.rowTail[c] = 0;
      }
    }
    let order: { P: number[]; M: number[] };
    if (code === 1) {
      order = downOrder(ranks);
    } else {
      const rows = foldRows(ranks, code);
      if (rows.length > 1) {
        for (let b = 0; b < rows.length; b++) {
          const row = rows[b] as number[][];
          for (const col of row) for (const c of col) this.bandOf[c] = b;
          for (const c of row[0] as number[]) this.rowHead[c] = 1;
          for (const c of row[row.length - 1] as number[]) this.rowTail[c] = 1;
        }
      }
      order = acrossOrder(rows);
    }
    // Children without any line go in a row below the rest.
    const iso = this.isoOf[g];
    this.P[g] = iso ? [...order.P, ...iso] : order.P;
    this.M[g] = iso ? [...iso, ...order.M] : order.M;
    this.reindex(g);
  }

  gapX(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return m.boxLinked.has(a < b ? a * m.n + b : b * m.n + a)
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    const base = this.layered[g]
      ? this.orient[g] !== 1
        ? this.prm.gapFlowX
        : this.prm.gapPeerX
      : this.prm.gapFlowX;
    if (m.labelNeed.size === 0 || !this.withLabels) return base;
    const need = m.labelNeed.get(a < b ? a * m.n + b : b * m.n + a);
    return need !== undefined && need > base ? need : base;
  }

  /** Makes one piece the thing being laid out: the top-level parts of every other piece are set aside. */
  usePiece(i: number): void {
    for (const c of this.m.kids[0] as number[]) {
      const on = this.piece[c] === i;
      this.rootIso[c] = on ? 0 : 1;
      this.active[c] = on ? 1 : 0;
    }
    this.dirtyYGroup(0);
  }

  /** Arranges the top-level parts of the piece in use. */
  arrangeRoot(): void {
    const ks = this.coreKids(0);
    if (ks.length === 0) {
      this.P[0] = [];
      this.M[0] = [];
      this.layered[0] = 0;
      this.reindex(0);
      return;
    }
    if (ks.every((c) => !this.m.isGroup[c])) this.arrangeLayered(0);
    else this.arrangeFree(0);
  }

  /** The children that the search arranges: not the nodes that stand on the border. */
  coreKids(g: number): number[] {
    const ks = this.kidsOf(g);
    return this.pinsOf[g] ? ks.filter((c) => (this.pinSide[c] as number) < 0) : ks;
  }

  /** Tries each side of the group for each node on its border; keeps the one that is best for the whole diagram. */
  improvePins(g: number): boolean {
    const pins = this.pinsOf[g];
    if (!pins) return false;
    let changed = false;
    let base = this.evaluate(0, false);
    for (const k of pins) {
      const was = this.pinSide[k] as number;
      let best = was;
      for (let sd = 0; sd < 4; sd++) {
        if (sd === was) continue;
        this.pinSide[k] = sd;
        this.reindex(g);
        const cost = this.evaluate(0, false);
        if (cost < base - 1e-6) {
          base = cost;
          best = sd;
        }
      }
      this.pinSide[k] = best;
      this.reindex(g);
      if (best !== was) changed = true;
    }
    return changed;
  }

  /** The children of a box that are arranged with the others: a top-level part with no line to any other is not. */
  kidsOf(g: number): number[] {
    const all = this.m.kids[g] as number[];
    return g === 0 ? all.filter((c) => !this.rootIso[c]) : all;
  }

  setMembers(list: number[]): void {
    this.membId++;
    for (const b of list) this.memb[b] = this.membId;
  }

  has(b: number): boolean {
    return this.memb[b] === this.membId;
  }

  gapY(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return m.boxLinked.has(a < b ? a * m.n + b : b * m.n + a)
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    if (this.layered[g]) {
      // rows of a folded box stand apart like the stages of a flow that runs down
      return this.orient[g] === 1 || this.bandOf[a] !== this.bandOf[b]
        ? this.prm.gapFlowY
        : this.prm.gapPeerY;
    }
    // Two nodes one above the other keep the pitch of a row unless a line runs between them.
    return this.prm.tightRows === 0 || m.linked.has(a < b ? a * m.n + b : b * m.n + a)
      ? this.prm.gapFlowY
      : this.prm.gapPeerY;
  }

  /** The boxes of a subtree that are placed, the box itself first. */
  boxesOf(s: number): number[] {
    const m = this.m;
    const list: number[] = [];
    const st = [s];
    while (st.length > 0) {
      const g = st.pop() as number;
      list.push(g);
      if (m.isGroup[g]) for (const c of m.kids[g] as number[]) if (this.active[c]) st.push(c);
    }
    return list;
  }

  consX(list: number[]): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [], nearBorder: [], extent: [], soft: [] };
    const lean = this.lean;
    const add = (t: number, h: number, l: number, nb = 0, ex = 0): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(nb);
      c.extent.push(ex);
      c.soft.push(0);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minW =
        g === 0
          ? 0
          : Math.max(
              this.withLabels ? (m.minW[g] as number) : 0,
              ks.length === 0 ? EMPTY_GROUP_CONTENT.width + 2 * PAD : 0,
            );
      // A side that carries nodes is drawn through their stations, half a node further in.
      const inL = this.withLabels && this.hasPin(g, 0) ? PIN_INSET : 0;
      const inR = this.withLabels && this.hasPin(g, 1) ? PIN_INSET : 0;
      add(2 * g, 2 * g + 1, minW > 0 ? minW + inL + inR : 0, 0, 1);
      for (const k of ks) {
        add(2 * g, 2 * k, pad, 1);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NW + pad);
        const side = this.pinSide[k] as number;
        if (this.withLabels && side >= 2) {
          // A node on the top or bottom side keeps clear of the corners, and of the group's name.
          const name = side === 2 ? (m.titleEnd[g] as number) + PIN_CLEAR - PIN_CORNER : 0;
          const fromLeft = inL + Math.max(PIN_CORNER, PIN_CORNER + name) - NW / 2;
          if (fromLeft > pad) add(2 * g, 2 * k, fromLeft);
          const fromRight = inR + PIN_CORNER + NW / 2;
          if (fromRight > NW + pad) add(2 * k, 2 * g + 1, fromRight);
        }
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === LEFT) {
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, this.gapX(g, a, b));
            else add(2 * a, 2 * b, NW + this.gapX(g, a, b));
          } else if (r === RIGHT) {
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, this.gapX(g, a, b));
            else add(2 * b, 2 * a, NW + this.gapX(g, a, b));
          }
        }
      }
    }
    return c;
  }

  consY(list: number[], left: Float64Array, right: Float64Array): Cons {
    const m = this.m;
    const c: Cons = { tail: [], head: [], len: [], nearBorder: [], extent: [], soft: [] };
    const lean = this.lean;
    const add = (t: number, h: number, l: number, nb = 0, ex = 0): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(nb);
      c.extent.push(ex);
      c.soft.push(0);
    };
    for (const g of list) {
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const header =
        g === 0
          ? 0
          : this.withLabels
            ? groupHeaderHeight(
                m.labels[g] as string,
                (right[g] as number) - (left[g] as number),
                m.hasIcon[g] === 1,
              )
            : GROUP_HEADER;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minH =
        g === 0 ? 0 : ks.length === 0 ? header + 2 * PAD + EMPTY_GROUP_CONTENT.height : 0;
      add(2 * g, 2 * g + 1, minH, 0, 1);
      for (const k of ks) {
        add(2 * g, 2 * k, pad + header + (m.loop[k] as number), 1);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NH + pad);
      }
      for (let i = 0; i < ks.length; i++) {
        for (let j = i + 1; j < ks.length; j++) {
          const a = ks[i] as number;
          const b = ks[j] as number;
          const r = this.rel(a, b);
          if (r === ABOVE) {
            const gap = this.gapY(g, a, b) + (m.loop[b] as number);
            if (m.isGroup[a]) add(2 * a + 1, 2 * b, gap);
            else add(2 * a, 2 * b, NH + gap);
          } else if (r === BELOW) {
            const gap = this.gapY(g, a, b) + (m.loop[a] as number);
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, gap);
            else add(2 * b, 2 * a, NH + gap);
          }
        }
      }
    }
    return c;
  }

  /**
   * The rules across (x) for the placed boxes of the subtree of s, packed to the left. Besides the
   * rules of the arrangement: a line coming down into a group passes to the right of the group's
   * name, and a line between two boxes standing one above the other does not end to the left of
   * its start (the lines of the flow are asked first, then the static ones). A rule of the last
   * kind that cannot hold together with the others is left out.
   */
  rulesX(s: number, list: number[], surround: boolean): { cons: Cons; x: Float64Array } {
    const m = this.m;
    const c = this.consX(list);
    const lean = this.lean;
    const push = (t: number, h: number, l: number): void => {
      c.tail.push(t);
      c.head.push(h);
      c.len.push(l);
      if (lean) return;
      c.nearBorder.push(0);
      c.extent.push(0);
      c.soft.push(0);
    };
    const flow: number[] = [];
    /** Static lines between two boxes standing one above the other: asked after the lines of the flow. */
    const still: number[] = [];
    this.sweep.fill(0);
    const swStamp = ++this.sweepStamp;
    let hasTurn = false;
    this.lastSolveFast = false;
    this.lastCostValid = false;
    this.setMembers(list);
    const rules = m.rulesEdges[s] as Int32Array;
    for (let ri = 0; ri < rules.length; ri++) {
      const ei = rules[ri] as number;
      const e = m.edges[ei] as Edge;
      if (!this.has(e.u) || !this.has(e.v)) continue;
      const r = this.rel(e.cu, e.cv);
      if (r !== ABOVE && r !== BELOW) continue;
      if (this.withLabels) {
        const lower = r === ABOVE ? e.v : e.u;
        const stop = r === ABOVE ? e.cv : e.cu;
        for (
          let g = stop === lower ? 0 : (m.parent[lower] as number);
          g > 0;
          g = m.parent[g] as number
        ) {
          const need =
            (m.titleEnd[g] as number) + 10 - NW / 2 + (this.hasPin(g, 0) ? PIN_INSET : 0);
          if (need > PAD) {
            push(2 * g, 2 * lower, need);
            for (const [g2, k2] of this.alikePairs(g, lower)) push(2 * g2, 2 * k2, need);
          }
          if (g === stop) break;
        }
      }
      const box = e.lca;
      if (
        this.layered[box] &&
        (this.orient[box] as number) >= 2 &&
        (this.bandOf[e.cv] as number) > (this.bandOf[e.cu] as number)
      ) {
        // A folded box is read like a text: a line to a lower row runs with the reading, and its
        // end need not stand under its start. From the end of a row to the start of the next, it
        // is the turn of the line.
        const isTurn =
          this.bandOf[e.cv] === (this.bandOf[e.cu] as number) + 1 &&
          this.rowTail[e.cu] === 1 &&
          this.rowHead[e.cv] === 1;
        this.sweep[ei] = isTurn ? 2 : 1;
        if (isTurn) {
          this.sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (this.prm.useShared > 0 && this.sharedLine[ei] === this.prm.useShared) {
      } else if (e.kind === 0) flow.push(ei);
      else if (e.kind === 2 && this.prm.staticRule > 0) still.push(ei);
    }
    this.curHasSweepTurn = hasTurn;
    for (const ei of still) flow.push(ei);
    if (surround && s !== 0) {
      // A line that comes down (or up) into the box from outside: its end is not left of its start.
      for (const e of m.edges) {
        if (e.kind !== 0 || m.isGroup[e.u] || m.isGroup[e.v]) continue;
        if (this.inside(e.u, s) || !this.inside(e.v, s)) continue;
        const r = this.rel(e.cu, e.cv);
        if (r !== ABOVE && r !== BELOW) continue;
        const bound = (this.Gx[e.u] as number) - (this.Gx[s] as number);
        if (bound > 0) push(2 * s, 2 * e.v, bound);
      }
    }
    // Pack to the left, then add the flow rules one by one, keeping the packing up to date.
    const nv = 2 * m.n;
    const nBase = c.tail.length;
    const start = new Int32Array(nv + 1);
    const indeg = new Int32Array(nv);
    for (let e = 0; e < nBase; e++) {
      start[(c.tail[e] as number) + 1] = (start[(c.tail[e] as number) + 1] as number) + 1;
      indeg[c.head[e] as number] = (indeg[c.head[e] as number] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    const outE = new Int32Array(nBase);
    {
      const fill = start.slice(0, nv);
      for (let e = 0; e < nBase; e++) {
        const t = c.tail[e] as number;
        outE[fill[t] as number] = e;
        fill[t] = (fill[t] as number) + 1;
      }
    }
    const x = new Float64Array(nv);
    {
      const q: number[] = [];
      for (const b of list) {
        if (indeg[2 * b] === 0) q.push(2 * b);
        if (m.isGroup[b] && indeg[2 * b + 1] === 0) q.push(2 * b + 1);
      }
      for (let hq = 0; hq < q.length; hq++) {
        const v = q[hq] as number;
        for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
          const e = outE[k] as number;
          const h = c.head[e] as number;
          const cand = (x[v] as number) + (c.len[e] as number);
          if (cand > (x[h] as number)) x[h] = cand;
          indeg[h] = (indeg[h] as number) - 1;
          if (indeg[h] === 0) q.push(h);
        }
      }
    }
    if (flow.length > 0) {
      const extra: Array<number[] | undefined> = [];
      const mark = new Int32Array(nv);
      let stamp = 0;
      const st: number[] = [];
      const reach = (a: number, b: number): boolean => {
        stamp++;
        st.length = 0;
        st.push(a);
        mark[a] = stamp;
        // x is the packing under all the rules so far: what leads to b stands no further right
        const limit = x[b] as number;
        while (st.length > 0) {
          const v = st.pop() as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const h = c.head[outE[k] as number] as number;
            if (h === b) return true;
            if (mark[h] !== stamp) {
              mark[h] = stamp;
              if ((x[h] as number) <= limit) st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (const h of ex) {
              if (h === b) return true;
              if (mark[h] !== stamp) {
                mark[h] = stamp;
                if ((x[h] as number) <= limit) st.push(h);
              }
            }
          }
        }
        return false;
      };
      const raise = (v0: number): void => {
        const st = [v0];
        while (st.length > 0) {
          const v = st.pop() as number;
          const xv = x[v] as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const e = outE[k] as number;
            const h = c.head[e] as number;
            if ((x[h] as number) < xv + (c.len[e] as number)) {
              x[h] = xv + (c.len[e] as number);
              st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (const h of ex) {
              if ((x[h] as number) < xv) {
                x[h] = xv;
                st.push(h);
              }
            }
          }
        }
      };
      for (const ei of flow) {
        const e = m.edges[ei] as Edge;
        const a = 2 * e.u;
        const b = 2 * e.v;
        // A way from b back to a would mean x[a] >= x[b]; only then it has to be searched for.
        if ((x[b] as number) <= (x[a] as number) && reach(b, a)) continue;
        push(a, b, 0);
        if (!lean) c.soft[c.soft.length - 1] = 1;
        let l = extra[a];
        if (!l) {
          l = [];
          extra[a] = l;
        }
        l.push(b);
        if ((x[b] as number) < (x[a] as number)) {
          x[b] = x[a] as number;
          raise(b);
        }
      }
    }
    return { cons: c, x };
  }

  longest(c: Cons): Float64Array {
    const nv = 2 * this.m.n;
    const x = new Float64Array(nv);
    const m = c.tail.length;
    const start = new Int32Array(nv + 1);
    const indeg = new Int32Array(nv);
    for (let e = 0; e < m; e++) {
      start[(c.tail[e] as number) + 1] = (start[(c.tail[e] as number) + 1] as number) + 1;
      indeg[c.head[e] as number] = (indeg[c.head[e] as number] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    const outE = new Int32Array(m);
    const fill = start.slice(0, nv);
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      outE[fill[t] as number] = e;
      fill[t] = (fill[t] as number) + 1;
    }
    const q: number[] = [];
    for (let e = 0; e < m; e++) {
      const t = c.tail[e] as number;
      if (indeg[t] === 0 && (fill[t] as number) > 0) {
        q.push(t);
        fill[t] = -1;
      }
    }
    for (let hq = 0; hq < q.length; hq++) {
      const v = q[hq] as number;
      for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
        const e = outE[k] as number;
        const h = c.head[e] as number;
        const cand = (x[v] as number) + (c.len[e] as number);
        if (cand > (x[h] as number)) x[h] = cand;
        indeg[h] = (indeg[h] as number) - 1;
        if (indeg[h] === 0) q.push(h);
      }
    }
    return x;
  }

  /** Packs the subtree of s to the top left; the result is in gx, gr, gy, gb, with s at 0, 0. */
  solve(s: number, surround = false): void {
    const m = this.m;
    const isGroup = m.isGroup;
    const phantom = m.phantom;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    if (!this.withLabels && !surround && this.fastX && this.intGapY) {
      const sameList = this.fillBoxes(s);
      const listLen = this.listLen;
      const list = this.listBuf;
      const x = this.rulesXFast(s, listLen);
      let nodeXChanged = !sameList;
      for (let idx = 0; idx < listLen; idx++) {
        const b = list[idx] as number;
        const xb = x[2 * b] as number;
        if (isGroup[b]) {
          gx[b] = xb;
          gr[b] = x[2 * b + 1] as number;
        } else {
          if (!nodeXChanged && (gx[b] as number) !== xb) nodeXChanged = true;
          gx[b] = xb;
          gr[b] = xb + NW;
        }
      }
      let nodeYChanged = !sameList;
      if (sameList) {
        if (isGroup[s]) {
          if (this.yDirty[s]) this.updateY(s);
          const yH = this.yH;
          const yRel = this.yRel;
          const parent = m.parent;
          gy[s] = 0;
          gb[s] = yH[s] as number;
          for (let idx = 1; idx < listLen; idx++) {
            const b = list[idx] as number;
            const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
            if (isGroup[b]) {
              gy[b] = y;
              gb[b] = y + (yH[b] as number);
            } else {
              if (!nodeYChanged && (gy[b] as number) !== y) nodeYChanged = true;
              gy[b] = y;
              gb[b] = y + NH;
            }
          }
        } else {
          gy[s] = 0;
          gb[s] = NH;
        }
        const nn = this.nNodes;
        if (!nodeXChanged && !nodeYChanged) {
          if (this.curHasSweepTurn) this.lastCostValid = false;
          this.evals++;
          return;
        }
        this.lastCostValid = false;
        const byYId = this.byYId;
        const byYTop = this.byYTop;
        const byYLeft = this.byYLeft;
        const byXId = this.byXId;
        const byXLeft = this.byXLeft;
        const byXTop = this.byXTop;
        if (nodeYChanged) {
          insertionSortIdx(byYId, nn, gy);
          const nodeYLo = this.nodeYLo;
          const nodeYHi = this.nodeYHi;
          for (let i = 0; i < nn; i++) {
            const idY = byYId[i] as number;
            byYTop[i] = gy[idY] as number;
            byYLeft[i] = gx[idY] as number;
          }
          let loY = 0;
          let hiY = 0;
          let prevTop = Number.NaN;
          for (let i = 0; i < nn; i++) {
            const idY = byYId[i] as number;
            const top = byYTop[i] as number;
            if (top !== prevTop) {
              prevTop = top;
              const yCenter = top + CY;
              const yFrom = yCenter - NH + 8;
              const yTo = yCenter - 8;
              while (loY < nn && (byYTop[loY] as number) <= yFrom) loY++;
              while (hiY < nn && (byYTop[hiY] as number) < yTo) hiY++;
            }
            nodeYLo[idY] = loY;
            nodeYHi[idY] = hiY;
          }
        } else {
          for (let i = 0; i < nn; i++) byYLeft[i] = gx[byYId[i] as number] as number;
        }
        if (nodeXChanged) {
          insertionSortIdx(byXId, nn, gx);
          const nodeXLo = this.nodeXLo;
          const nodeXHi = this.nodeXHi;
          for (let i = 0; i < nn; i++) {
            const idX = byXId[i] as number;
            byXLeft[i] = gx[idX] as number;
            byXTop[i] = gy[idX] as number;
          }
          let loX = 0;
          let hiX = 0;
          let prevLeft = Number.NaN;
          for (let i = 0; i < nn; i++) {
            const idX = byXId[i] as number;
            const left = byXLeft[i] as number;
            if (left !== prevLeft) {
              prevLeft = left;
              const xCenter = left + NW / 2;
              const xFrom = xCenter - NW + 40;
              const xTo = xCenter - 40;
              while (loX < nn && (byXLeft[loX] as number) <= xFrom) loX++;
              while (hiX < nn && (byXLeft[hiX] as number) < xTo) hiX++;
            }
            nodeXLo[idX] = loX;
            nodeXHi[idX] = hiX;
          }
        } else {
          for (let i = 0; i < nn; i++) byXTop[i] = gy[byXId[i] as number] as number;
        }
        this.evals++;
        return;
      }
      this.lastCostValid = false;
      this.lastSolveS = s;
      this.lastSolveLen = listLen;
      this.lastSolveFast = true;
      const nodes = this.nodesBuf;
      let nn = 0;
      this.nodeStamp++;
      const stamp = this.nodeStamp;
      const nodeMark = this.nodeMark;
      if (isGroup[s]) {
        if (this.yDirty[s]) this.updateY(s);
        const yH = this.yH;
        const yRel = this.yRel;
        const parent = m.parent;
        gy[s] = 0;
        gb[s] = yH[s] as number;
        for (let idx = 1; idx < listLen; idx++) {
          const b = list[idx] as number;
          const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
          gy[b] = y;
          if (isGroup[b]) {
            gb[b] = y + (yH[b] as number);
          } else {
            gb[b] = y + NH;
            if (!phantom[b]) {
              nodes[nn++] = b;
              nodeMark[b] = stamp;
            }
          }
        }
      } else {
        gy[s] = 0;
        gb[s] = NH;
        if (!phantom[s]) {
          nodes[nn++] = s;
          nodeMark[s] = stamp;
        }
      }
      this.rebuildNodeIndex(nn, stamp);
      this.evals++;
      return;
    }
    this.lastCostValid = false;
    this.lastSolveFast = false;
    const nodes = this.nodesBuf;
    let nn = 0;
    this.nodeStamp++;
    const stamp = this.nodeStamp;
    const nodeMark = this.nodeMark;
    const list = this.boxesOf(s);
    this.lastList = list;
    this.listLen = list.length;
    for (let i = 0; i < list.length; i++) this.listBuf[i] = list[i] as number;
    // Only the places are wanted here: what the final coordinates read of a rule is left out.
    this.lean = true;
    const x = this.rulesX(s, list, surround).x;
    const x0 = x[2 * s] as number;
    for (const b of list) {
      gx[b] = (x[2 * b] as number) - x0;
      gr[b] = isGroup[b] ? (x[2 * b + 1] as number) - x0 : (x[2 * b] as number) - x0 + NW;
    }
    if (!this.withLabels && this.intGapY) {
      this.lean = false;
      if (isGroup[s]) {
        if (this.yDirty[s]) this.updateY(s);
        const yH = this.yH;
        const yRel = this.yRel;
        const parent = m.parent;
        gy[s] = 0;
        gb[s] = yH[s] as number;
        for (let idx = 1; idx < list.length; idx++) {
          const b = list[idx] as number;
          const y = (gy[parent[b] as number] as number) + (yRel[b] as number);
          gy[b] = y;
          if (isGroup[b]) {
            gb[b] = y + (yH[b] as number);
          } else {
            gb[b] = y + NH;
            if (!phantom[b]) {
              nodes[nn++] = b;
              nodeMark[b] = stamp;
            }
          }
        }
      } else {
        gy[s] = 0;
        gb[s] = NH;
        if (!phantom[s]) {
          nodes[nn++] = s;
          nodeMark[s] = stamp;
        }
      }
    } else {
      const cy = this.consY(list, gx, gr);
      this.lean = false;
      const y = this.longest(cy);
      const y0 = y[2 * s] as number;
      for (const b of list) {
        gy[b] = (y[2 * b] as number) - y0;
        gb[b] = isGroup[b] ? (y[2 * b + 1] as number) - y0 : (y[2 * b] as number) - y0 + NH;
        if (!isGroup[b] && !phantom[b]) {
          nodes[nn++] = b;
          nodeMark[b] = stamp;
        }
      }
    }
    this.rebuildNodeIndex(nn, stamp);
    this.evals++;
  }

  private rebuildNodeIndex(nn: number, stamp: number): void {
    const gx = this.gx;
    const gy = this.gy;
    const nodes = this.nodesBuf;
    const nodeMark = this.nodeMark;
    const byYId = this.byYId;
    const byXId = this.byXId;
    let same = nn === this.nNodes;
    for (let i = 0; same && i < nn; i++) same = nodeMark[byYId[i] as number] === stamp;
    if (same) {
      insertionSortIdx(byYId, nn, gy);
      insertionSortIdx(byXId, nn, gx);
    } else {
      for (let i = 0; i < nn; i++) {
        const b = nodes[i] as number;
        byYId[i] = b;
        byXId[i] = b;
      }
      this.nNodes = nn;
      sortIdxByKey(byYId, nn, gy);
      sortIdxByKey(byXId, nn, gx);
    }
    const byYTop = this.byYTop;
    const byYLeft = this.byYLeft;
    const byXLeft = this.byXLeft;
    const byXTop = this.byXTop;
    for (let i = 0; i < nn; i++) {
      const idY = byYId[i] as number;
      byYTop[i] = gy[idY] as number;
      byYLeft[i] = gx[idY] as number;
      const idX = byXId[i] as number;
      byXLeft[i] = gx[idX] as number;
      byXTop[i] = gy[idX] as number;
    }
    const nodeYLo = this.nodeYLo;
    const nodeYHi = this.nodeYHi;
    const nodeXLo = this.nodeXLo;
    const nodeXHi = this.nodeXHi;
    let loY = 0;
    let hiY = 0;
    let loX = 0;
    let hiX = 0;
    let prevTop = Number.NaN;
    let prevLeft = Number.NaN;
    for (let i = 0; i < nn; i++) {
      const idY = byYId[i] as number;
      const top = byYTop[i] as number;
      if (top !== prevTop) {
        prevTop = top;
        const yCenter = top + CY;
        const yFrom = yCenter - NH + 8;
        const yTo = yCenter - 8;
        while (loY < nn && (byYTop[loY] as number) <= yFrom) loY++;
        while (hiY < nn && (byYTop[hiY] as number) < yTo) hiY++;
      }
      nodeYLo[idY] = loY;
      nodeYHi[idY] = hiY;

      const idX = byXId[i] as number;
      const left = byXLeft[i] as number;
      if (left !== prevLeft) {
        prevLeft = left;
        const xCenter = left + NW / 2;
        const xFrom = xCenter - NW + 40;
        const xTo = xCenter - 40;
        while (loX < nn && (byXLeft[loX] as number) <= xFrom) loX++;
        while (hiX < nn && (byXLeft[hiX] as number) < xTo) hiX++;
      }
      nodeXLo[idX] = loX;
      nodeXHi[idX] = hiX;
    }
  }

  /**
   * How long and how unnatural the lines of the subtree of s are, after solve(s). Lines that
   * leave the subtree are judged by a hint (surround === false: entries on the left, exits on the
   * right) or against the last whole-diagram solution (surround === true).
   */
  cost(s: number, surround: boolean): number {
    const m = this.m;
    const prm = this.prm;
    const px = NW + prm.gapFlowX;
    const py = NH + prm.gapFlowY;
    const ox = surround ? (this.Gx[s] as number) : 0;
    const oy = surround ? (this.Gy[s] as number) : 0;
    let total = 0;
    const segAy = this.segAy;
    const segBy = this.segBy;
    const segMinX = this.minxBuf;
    const segMaxX = this.segMaxX;
    const maxSeg = segAy.length;
    let ns = 0;
    const touched = this.touchedBuf;
    let nTouched = 0;
    const axis = this.axisBuf;
    const eU = m.eU;
    const eV = m.eV;
    const eCu = m.eCu;
    const eCv = m.eCv;
    const eKind = m.eKind;
    const eMain = m.eMain;
    const eW = m.eW;
    const subEdges = m.subtreeEdges[s] as Int32Array;
    const subMask = m.subtreeEdgeMask[s] as Uint8Array;
    const isGroup = m.isGroup;
    const gx = this.gx;
    const gr = this.gr;
    const gy = this.gy;
    const gb = this.gb;
    const memb = this.memb;
    const mId = this.membId;
    const pp = this.pp;
    const pm = this.pm;
    const pinSide = this.pinSide;
    const mountTurn = prm.mountTurn;
    const checkMount = mountTurn > 0 && this.hasAnyPin;
    const sweepTurnMark = this.sweepTurnMark;
    const swStamp = this.sweepStamp;
    const hasTurn = this.curHasSweepTurn;
    const reuseGeom = !surround && this.lastCostValid && this.lastCostS === s && !hasTurn;
    const useBlockedFast = !surround && this.fastX && this.intGapY && this.noPhantomEdges;
    const lastHit = this.lastHit;
    const useShared = prm.useShared;
    const sharedLine = this.sharedLine;
    const prmMu = prm.mu;
    const prmBlock = prm.block;
    const prmMain = prm.main;
    const prmSweepLen = prm.sweepLen;
    const prmStaticDir = prm.staticDir;
    const prmLeftFix = prm.leftFix;
    const prmLeftPer = prm.leftPer;
    const prmUpFix = prm.upFix;
    const prmUpPer = prm.upPer;
    for (let si = 0; si < subEdges.length; si++) {
      const ei = subEdges[si] as number;
      const mask = subMask[si] as number;
      const u = eU[ei] as number;
      const v = eV[ei] as number;
      if (mask === 19) {
        // Common fast path: both endpoints active nodes strictly inside s (inU && inV && !uGrp && !vGrp && cu!=lca && cv!=lca).
        if (memb[u] !== mId || memb[v] !== mId) continue;
        const kind = eKind[ei] as number;
        const cu = eCu[ei] as number;
        const cv = eCv[ei] as number;
        let r = -1;
        let goesUp = false;
        if (checkMount) {
          const su = pinSide[u] as number;
          const sv = pinSide[v] as number;
          if (su >= 0 || sv >= 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
            const fromV = r === LEFT ? 0 : r === RIGHT ? 1 : r === ABOVE ? 2 : 3;
            if (su >= 0 && cu !== u) {
              const seen = fromV ^ 1;
              total += su === seen ? 0 : (su ^ 1) === seen ? 4 * mountTurn : mountTurn;
            }
            if (sv >= 0 && cv !== v) {
              total += sv === fromV ? 0 : (sv ^ 1) === fromV ? 4 * mountTurn : mountTurn;
            }
          }
        }
        if (kind !== 1) {
          if (r < 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
          }
          goesUp = r === BELOW;
          if (kind === 0) {
            const vertical = r === ABOVE || r === BELOW ? 1 : 0;
            const ku = 4 * cu;
            if (axis[ku] === 0 && axis[ku + 1] === 0 && axis[ku + 2] === 0 && axis[ku + 3] === 0)
              touched[nTouched++] = cu;
            axis[ku + 2 + vertical] = 1;
            const kv = 4 * cv;
            if (axis[kv] === 0 && axis[kv + 1] === 0 && axis[kv + 2] === 0 && axis[kv + 3] === 0)
              touched[nTouched++] = cv;
            axis[kv + vertical] = 1;
            if (eMain[ei] && r === ABOVE) total += prmMain;
          }
        }
        const ux = ox + (gx[u] as number) + NW / 2;
        const uy = oy + (gy[u] as number) + CY;
        const vx = ox + (gx[v] as number) + NW / 2;
        const vy = oy + (gy[v] as number) + CY;
        const dx = vx - ux;
        const dy = vy - uy;
        const turn = hasTurn && sweepTurnMark[ei] === swStamp;
        total +=
          (eW[ei] as number) *
          (((turn ? prmSweepLen : 1) * Math.abs(dx)) / px + (prmMu * Math.abs(dy)) / py);
        if (!turn) {
          let hit: number;
          if (reuseGeom) {
            hit = lastHit[si] as number;
          } else {
            hit = useBlockedFast
              ? this.blockedFast(u, v, ux, uy, vx, vy)
              : this.blocked(u, v, ux - ox, uy - oy, vx - ox, vy - oy);
            lastHit[si] = hit;
          }
          if (hit > 0) total += prmBlock * (1 + 0.25 * (hit - 1));
          if (!reuseGeom && ns < maxSeg) {
            if (ux <= vx) {
              segMinX[ns] = ux;
              segAy[ns] = uy;
              segMaxX[ns] = vx;
              segBy[ns] = vy;
            } else {
              segMinX[ns] = vx;
              segAy[ns] = vy;
              segMaxX[ns] = ux;
              segBy[ns] = uy;
            }
            ns++;
          }
        }
        if (kind !== 1 && !(useShared > 0 && sharedLine[ei] === useShared)) {
          const share = kind === 0 ? 1 : prmStaticDir;
          if (dx < -8 && !turn) total += share * (prmLeftFix + (prmLeftPer * -dx) / px);
          if (goesUp) total += share * (prmUpFix + (prmUpPer * Math.abs(dy)) / py);
        }
        continue;
      }
      const inU = (mask & 1) !== 0;
      const inV = (mask & 2) !== 0;
      if ((inU && memb[u] !== mId) || (inV && memb[v] !== mId)) continue;
      const kind = eKind[ei] as number;
      let ux: number;
      let uy: number;
      let vx: number;
      let vy: number;
      let goesUp = false;
      if ((mask & 19) === 19) {
        const cu = eCu[ei] as number;
        const cv = eCv[ei] as number;
        let r = -1;
        if (checkMount) {
          const su = pinSide[u] as number;
          const sv = pinSide[v] as number;
          if (su >= 0 || sv >= 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
            const fromV = r === LEFT ? 0 : r === RIGHT ? 1 : r === ABOVE ? 2 : 3;
            if (su >= 0 && cu !== u) {
              const seen = fromV ^ 1;
              total += su === seen ? 0 : (su ^ 1) === seen ? 4 * mountTurn : mountTurn;
            }
            if (sv >= 0 && cv !== v) {
              total += sv === fromV ? 0 : (sv ^ 1) === fromV ? 4 * mountTurn : mountTurn;
            }
          }
        }
        if (kind !== 1) {
          if (r < 0) {
            r =
              (pp[cu] as number) < (pp[cv] as number)
                ? (pm[cu] as number) < (pm[cv] as number)
                  ? LEFT
                  : ABOVE
                : (pm[cv] as number) < (pm[cu] as number)
                  ? RIGHT
                  : BELOW;
          }
          goesUp = r === BELOW;
          if (kind === 0) {
            const vertical = r === ABOVE || r === BELOW ? 1 : 0;
            const ku = 4 * cu;
            if (axis[ku] === 0 && axis[ku + 1] === 0 && axis[ku + 2] === 0 && axis[ku + 3] === 0)
              touched[nTouched++] = cu;
            axis[ku + 2 + vertical] = 1;
            const kv = 4 * cv;
            if (axis[kv] === 0 && axis[kv + 1] === 0 && axis[kv + 2] === 0 && axis[kv + 3] === 0)
              touched[nTouched++] = cv;
            axis[kv + vertical] = 1;
            if (eMain[ei] && r === ABOVE) total += prmMain;
          }
        }
      }
      const uGrp = (mask & 4) !== 0;
      const vGrp = (mask & 8) !== 0;
      if (inU) {
        ux = ox + (uGrp ? ((gx[u] as number) + (gr[u] as number)) / 2 : (gx[u] as number) + NW / 2);
        uy = oy + (uGrp ? ((gy[u] as number) + (gb[u] as number)) / 2 : (gy[u] as number) + CY);
      } else if (surround) {
        ux = uGrp
          ? ((this.Gx[u] as number) + (this.Gr[u] as number)) / 2
          : (this.Gx[u] as number) + NW / 2;
        uy = uGrp
          ? ((this.Gy[u] as number) + (this.Gb[u] as number)) / 2
          : (this.Gy[u] as number) + CY;
      } else {
        if (kind === 0 && !vGrp) total += prm.hint * (eW[ei] as number) * ((gx[v] as number) / px);
        continue;
      }
      if (inV) {
        vx = ox + (vGrp ? ((gx[v] as number) + (gr[v] as number)) / 2 : (gx[v] as number) + NW / 2);
        vy = oy + (vGrp ? ((gy[v] as number) + (gb[v] as number)) / 2 : (gy[v] as number) + CY);
      } else if (surround) {
        vx = vGrp
          ? ((this.Gx[v] as number) + (this.Gr[v] as number)) / 2
          : (this.Gx[v] as number) + NW / 2;
        vy = vGrp
          ? ((this.Gy[v] as number) + (this.Gb[v] as number)) / 2
          : (this.Gy[v] as number) + CY;
      } else {
        if (kind === 0 && !uGrp) {
          total +=
            prm.hint * (eW[ei] as number) * (((gr[s] as number) - (gx[u] as number) - NW) / px);
        }
        continue;
      }
      const dx = vx - ux;
      const dy = vy - uy;
      const turn = hasTurn && sweepTurnMark[ei] === swStamp;
      total +=
        (eW[ei] as number) *
        (((turn ? prmSweepLen : 1) * Math.abs(dx)) / px + (prmMu * Math.abs(dy)) / py);
      if (inU && inV && !turn && !uGrp && !vGrp) {
        let hit: number;
        if (reuseGeom) {
          hit = lastHit[si] as number;
        } else {
          hit = useBlockedFast
            ? this.blockedFast(u, v, ux, uy, vx, vy)
            : this.blocked(u, v, ux - ox, uy - oy, vx - ox, vy - oy);
          lastHit[si] = hit;
        }
        if (hit > 0) total += prmBlock * (1 + 0.25 * (hit - 1));
        if (!reuseGeom && ns < maxSeg) {
          if (ux <= vx) {
            segMinX[ns] = ux;
            segAy[ns] = uy;
            segMaxX[ns] = vx;
            segBy[ns] = vy;
          } else {
            segMinX[ns] = vx;
            segAy[ns] = vy;
            segMaxX[ns] = ux;
            segBy[ns] = uy;
          }
          ns++;
        }
      }
      const free = useShared > 0 && sharedLine[ei] === useShared;
      if (kind !== 1 && !free && !uGrp && !vGrp) {
        const share = kind === 0 ? 1 : prmStaticDir;
        if (dx < -8 && !turn) total += share * (prmLeftFix + (prmLeftPer * -dx) / px);
        if (goesUp) total += share * (prmUpFix + (prmUpPer * Math.abs(dy)) / py);
      }
    }
    for (let ti = 0; ti < nTouched; ti++) {
      const k = 4 * (touched[ti] as number);
      const hin = axis[k] as number;
      const vin = axis[k + 1] as number;
      const hout = axis[k + 2] as number;
      const vout = axis[k + 3] as number;
      total += prm.mix * (hin * vout + vin * hout + hout * vout + hin * vin);
      axis[k] = 0;
      axis[k + 1] = 0;
      axis[k + 2] = 0;
      axis[k + 3] = 0;
    }
    // Lines that cross: only pairs whose spans across overlap are looked at.
    if (reuseGeom) {
      if (prm.cross > 0 && this.lastCrossings > 0) total += prm.cross * this.lastCrossings;
    } else if (prm.cross > 0 && ns > 1) {
      const ord = this.ordBuf;
      if (ns === this.lastSegN && s === this.lastSegS) {
        if (!insertionSortIdxBounded(ord, ns, segMinX, 4 * ns)) {
          quicksortIdx(ord, 0, ns - 1, segMinX);
        }
      } else {
        for (let i = 0; i < ns; i++) ord[i] = i;
        sortIdxByKey(ord, ns, segMinX);
        this.lastSegS = s;
        this.lastSegN = ns;
      }
      const pMinX = this.pMinX;
      const pMaxX = this.pMaxX;
      const pMinY = this.pMinY;
      const pMaxY = this.pMaxY;
      const pAy = this.pAy;
      const pBy = this.pBy;
      const pDx = this.pDx;
      const pDy = this.pDy;
      const pC = this.pC;
      for (let oi = 0; oi < ns; oi++) {
        const i = ord[oi] as number;
        const ax = segMinX[i] as number;
        const bx = segMaxX[i] as number;
        const ay = segAy[i] as number;
        const by = segBy[i] as number;
        const dx = bx - ax;
        const dy = by - ay;
        pMinX[oi] = ax;
        pMaxX[oi] = bx;
        pMinY[oi] = Math.min(ay, by);
        pMaxY[oi] = Math.max(ay, by);
        pAy[oi] = ay;
        pBy[oi] = by;
        pDx[oi] = dx;
        pDy[oi] = dy;
        pC[oi] = dy * ax - dx * ay;
      }
      let crossings = 0;
      const exactInt =
        this.fastX && this.intGapY && (gr[s] as number) < 1e7 && (gb[s] as number) < 1e7;
      for (let oi = 0; oi < ns - 1; oi++) {
        const amaxx = pMaxX[oi] as number;
        if ((pMinX[oi + 1] as number) >= amaxx) continue;
        const aminy = pMinY[oi] as number;
        const amaxy = pMaxY[oi] as number;
        const ax = pMinX[oi] as number;
        const ay = pAy[oi] as number;
        const by = pBy[oi] as number;
        const abx = pDx[oi] as number;
        const aby = pDy[oi] as number;
        if (exactInt) {
          if (aby === 0) {
            // Horizontal segment (abx > 0 since pMinX[oi+1] < amaxx): strict Y straddle excludes shared endpoints and guarantees d1*d2 < 0.
            for (let oj = oi + 1; oj < ns; oj++) {
              if ((pMinX[oj] as number) >= amaxx) break;
              if (((pMaxY[oj] as number) - aminy) * (amaxy - (pMinY[oj] as number)) <= 0) continue;
              const cdy = pDy[oj] as number;
              const d3 = (pDx[oj] as number) * ay - cdy * ax + (pC[oj] as number);
              const d4 = d3 - cdy * abx;
              if (d3 * d4 >= 0) continue;
              crossings++;
            }
          } else {
            // Shared endpoints automatically satisfy d1 === 0 or d2 === 0 -> d1 * d2 === 0 >= 0.
            const cA = pC[oi] as number;
            for (let oj = oi + 1; oj < ns; oj++) {
              const cx = pMinX[oj] as number;
              if (cx >= amaxx) break;
              if (((pMaxY[oj] as number) - aminy) * (amaxy - (pMinY[oj] as number)) <= 0) continue;
              const d1 = abx * (pAy[oj] as number) - aby * cx + cA;
              const d2 = abx * (pBy[oj] as number) - aby * (pMaxX[oj] as number) + cA;
              if (d1 * d2 >= 0) continue;
              const cdx = pDx[oj] as number;
              const cdy = pDy[oj] as number;
              const cC = pC[oj] as number;
              const d3 = cdx * ay - cdy * ax + cC;
              const d4 = cdx * by - cdy * amaxx + cC;
              if (d3 * d4 >= 0) continue;
              crossings++;
            }
          }
        } else {
          for (let oj = oi + 1; oj < ns; oj++) {
            const cx = pMinX[oj] as number;
            if (cx >= amaxx) break;
            if ((pMaxY[oj] as number) <= aminy || (pMinY[oj] as number) >= amaxy) continue;
            const cy = pAy[oj] as number;
            const d1 = abx * (cy - ay) - aby * (cx - ax);
            const d2 = abx * ((pBy[oj] as number) - ay) - aby * ((pMaxX[oj] as number) - ax);
            if ((d1 <= 0 && d2 <= 0) || (d1 >= 0 && d2 >= 0)) continue;
            const cdx = pDx[oj] as number;
            const cdy = pDy[oj] as number;
            const d3 = cdx * (ay - cy) - cdy * (ax - cx);
            const d4 = cdx * (by - cy) - cdy * (amaxx - cx);
            if ((d3 <= 0 && d4 <= 0) || (d3 >= 0 && d4 >= 0)) continue;
            crossings++;
          }
        }
      }
      this.lastCrossings = crossings;
      total += prm.cross * crossings;
    } else {
      this.lastCrossings = 0;
    }
    // Groups written `like` one another stand one above the other, the first on top.
    for (const [a, b] of this.alike) {
      if (prm.likeOff > 0) break;
      if (!this.has(a) || !this.has(b)) continue;
      if (this.rel(a, b) !== ABOVE) total += prm.likeStack;
      // They are set in line afterwards: what stands beside one of them only pushes all aside.
      else if (prm.likeStack > 0)
        total += Math.abs((this.gx[a] as number) - (this.gx[b] as number)) / px;
    }
    // The shared box that is being tried stands between two of the groups that share it.
    const sb = prm.useShared > 0 ? this.sharedBoxes[prm.useShared - 1] : undefined;
    if (sb && this.has(sb.box)) {
      let between = false;
      for (const a of sb.users) {
        if (between || !this.has(a)) continue;
        const r = this.rel(a, sb.box);
        if (r !== ABOVE && r !== LEFT) continue;
        for (const b of sb.users)
          if (b !== a && this.has(b) && this.rel(sb.box, b) === r) between = true;
      }
      if (!between) total += prm.shared;
    }
    // Copies at the same stage of the flow stand one above the other, the first on top.
    if (prm.usePeers > 0) {
      for (const [a, b] of this.copies) {
        if (!this.has(a) || !this.has(b)) continue;
        if (this.rel(a, b) !== ABOVE) total += prm.peerCost;
      }
    }
    // Unused room inside the boxes.
    {
      const area = this.areaBuf;
      const list = this.listBuf;
      const listLen = this.listLen;
      for (let i = 0; i < listLen; i++) area[list[i] as number] = 0;
      for (let i = 0; i < listLen; i++) {
        const b = list[i] as number;
        if (b === s) continue;
        const p = m.parent[b] as number;
        area[p] =
          (area[p] as number) +
          ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number));
      }
      let dead = 0;
      for (let i = 0; i < listLen; i++) {
        const b = list[i] as number;
        if (!isGroup[b] || (area[b] as number) === 0) continue;
        dead +=
          ((gr[b] as number) - (gx[b] as number)) * ((gb[b] as number) - (gy[b] as number)) -
          (area[b] as number);
      }
      total += (prm.dead * dead) / (px * py);
    }
    total +=
      prm.area *
      (((gr[s] as number) - (gx[s] as number)) / px +
        (prm.mu * ((gb[s] as number) - (gy[s] as number))) / py);
    if (s === 0) {
      const w = (gr[0] as number) - (gx[0] as number);
      const h = (gb[0] as number) - (gy[0] as number);
      if (h > 0 && w > 2400 && w / h > prm.wide) total += prm.strip * (w / h - prm.wide);
      if (w > 0 && h > 1800 && h / w > prm.tall) total += prm.strip * 3 * (h / w - prm.tall);
    }
    if (!surround && this.lastSolveFast && !hasTurn) {
      this.lastCostValid = true;
      this.lastCostS = s;
    } else {
      this.lastCostValid = false;
    }
    return total;
  }

  /**
   * Fast exact obstacle count for non-phantom active node pair (u, v) using precomputed O(1) band ranges.
   * Avoids reading node IDs by subtracting the exact count (1 or 2) of endpoints inside each band,
   * and aborts the second L-path as soon as its count reaches the first path's count `a`.
   */
  private blockedFast(
    u: number,
    v: number,
    ux: number,
    uy: number,
    vx: number,
    vy: number,
  ): number {
    const dy = vy - uy;
    const dyAbs = Math.abs(dy);
    if (dyAbs <= 8) {
      const s = this.nodeYLo[u] as number;
      const e = this.nodeYHi[u] as number;
      if (e - s <= 2) return 0;
      const bxLo = Math.min(ux, vx) - (NW - 40);
      const bxHi = Math.max(ux, vx) - 40;
      const byYLeft = this.byYLeft;
      let c = -2;
      for (let i = s; i < e; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0) c++;
      }
      return c;
    }
    const dxAbs = Math.abs(ux - vx);
    if (dxAbs <= 8) {
      const s = this.nodeXLo[u] as number;
      const e = this.nodeXHi[u] as number;
      if (e - s <= 2) return 0;
      const byLo = Math.min(uy, vy) - (NH - 8);
      const byHi = Math.max(uy, vy) - 8;
      const byXTop = this.byXTop;
      let c = -2;
      for (let i = s; i < e; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0) c++;
      }
      return c;
    }
    const yBandLo = CY - NH + 8;
    const yBandHi = CY - 8;
    const subHu = dy > yBandLo && dy < yBandHi ? 2 : 1;
    const subHv = -dy > yBandLo && -dy < yBandHi ? 2 : 1;
    const subV = dxAbs < NW / 2 - 40 ? 2 : 1;
    const bxLo = Math.min(ux, vx) - (NW - 40);
    const bxHi = Math.max(ux, vx) - 40;
    const byLo = Math.min(uy, vy) - (NH - 8);
    const byHi = Math.max(uy, vy) - 8;
    const byYLeft = this.byYLeft;
    const byXTop = this.byXTop;
    const nodeYLo = this.nodeYLo;
    const nodeYHi = this.nodeYHi;
    const nodeXLo = this.nodeXLo;
    const nodeXHi = this.nodeXHi;
    let a = 0;
    const hs1 = nodeYLo[u] as number;
    const he1 = nodeYHi[u] as number;
    if (he1 - hs1 > subHu) {
      a = -subHu;
      for (let i = hs1; i < he1; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0) a++;
      }
    }
    const vs1 = nodeXLo[v] as number;
    const ve1 = nodeXHi[v] as number;
    if (ve1 - vs1 > subV) {
      a -= subV;
      for (let i = vs1; i < ve1; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0) a++;
      }
    }
    if (a === 0) return 0;
    let b = 0;
    const vs2 = nodeXLo[u] as number;
    const ve2 = nodeXHi[u] as number;
    if (ve2 - vs2 > subV) {
      b = -subV;
      for (let i = vs2; i < ve2; i++) {
        const by = byXTop[i] as number;
        if ((by - byLo) * (byHi - by) > 0 && ++b >= a) return a;
      }
    }
    const hs2 = nodeYLo[v] as number;
    const he2 = nodeYHi[v] as number;
    if (he2 - hs2 > subHv) {
      b -= subHv;
      for (let i = hs2; i < he2; i++) {
        const bx = byYLeft[i] as number;
        if ((bx - bxLo) * (bxHi - bx) > 0 && ++b >= a) return a;
      }
    }
    return b;
  }

  /** How many nodes stand in the way of the straight (or once-bent) line from u to v. */
  /** How many nodes a line across at height y, from x1 to x2, runs through; u and v are its ends. */
  hitH(u: number, v: number, y: number, x1: number, x2: number): number {
    const byYTop = this.byYTop;
    const byYLeft = this.byYLeft;
    const byYId = this.byYId;
    const nn = this.nNodes;
    const lo = Math.min(x1, x2);
    const hi = Math.max(x1, x2);
    // nodes whose top is in (y - NH + 8, y - 8)
    const from = y - NH + 8;
    const to = y - 8;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byYTop[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byYTop[i] as number) >= to) break;
      const bx = byYLeft[i] as number;
      if (hi <= bx + 40 || lo >= bx + (NW - 40)) continue;
      const nd = byYId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  /** How many nodes a line down at x, from y1 to y2, runs through; u and v are its ends. */
  hitV(u: number, v: number, x: number, y1: number, y2: number): number {
    const byXLeft = this.byXLeft;
    const byXTop = this.byXTop;
    const byXId = this.byXId;
    const nn = this.nNodes;
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    const from = x - NW + 40;
    const to = x - 40;
    let a = 0;
    let b = nn;
    while (a < b) {
      const mid = (a + b) >> 1;
      if ((byXLeft[mid] as number) <= from) a = mid + 1;
      else b = mid;
    }
    let c = 0;
    for (let i = a; i < nn; i++) {
      if ((byXLeft[i] as number) >= to) break;
      const by = byXTop[i] as number;
      if (hi <= by + 8 || lo >= by + (NH - 8)) continue;
      const nd = byXId[i] as number;
      if (nd === u || nd === v) continue;
      c++;
    }
    return c;
  }

  blocked(u: number, v: number, ux: number, uy: number, vx: number, vy: number): number {
    if (Math.abs(uy - vy) <= 8) return this.hitH(u, v, uy, ux, vx);
    if (Math.abs(ux - vx) <= 8) return this.hitV(u, v, ux, uy, vy);
    const a = this.hitH(u, v, uy, ux, vx) + this.hitV(u, v, vx, uy, vy);
    if (a === 0) return 0;
    const b1 = this.hitV(u, v, ux, uy, vy);
    if (b1 >= a) return a;
    const b = b1 + this.hitH(u, v, vy, ux, vx);
    return Math.min(a, b);
  }

  evaluate(s: number, surround: boolean): number {
    this.solve(s, surround);
    return this.cost(s, surround);
  }

  /** How many times too large for the screen the subtree of s is, after solve(s): 1 when it fits. */
  over(s: number): number {
    const w = (this.gr[s] as number) - (this.gx[s] as number);
    const h = (this.gb[s] as number) - (this.gy[s] as number);
    return Math.max(1, w / this.prm.fitW, h / this.prm.fitH);
  }

  /** The two directions of a layered child are tried where it is placed. A folded box keeps its rows. */
  variants(c: number): number[] {
    if (this.m.isFollower[c] || this.rowsOfGroups[c] || (this.orient[c] as number) >= 2)
      return [-1];
    return this.layered[c] && this.mayTurn(c) ? [0, 1] : [-1];
  }

  /**
   * Folds a single line of children into rows where the subtree of s then fits the screen better
   * than `over` and, with not fitting counted in, reads better than `plain`: into the number of
   * rows that does so best. Returns false, and changes nothing, when no number of rows will do.
   */
  foldToFit(g: number, s: number, over: number, plain: number): boolean {
    const was = this.orient[g] as number;
    const stages = (this.ranks[g] as number[][]).length;
    let code = -1;
    let least = plain + this.prm.fit * over;
    for (let k = 1; k <= Math.min(stages, 12); k++) {
      this.orient[g] = k === 1 ? 0 : k;
      this.setLayered(g);
      const cost = this.evaluate(s, false);
      const o = this.over(s);
      if (o < over - 1e-6 && cost + this.prm.fit * o < least - 1e-6) {
        least = cost + this.prm.fit * o;
        code = this.orient[g] as number;
      }
    }
    this.orient[g] = code >= 0 ? code : was;
    this.setLayered(g);
    return code >= 0;
  }

  /**
   * Whether a box of nodes may be laid top to bottom instead of left to right: only when no line of
   * the flow runs between two of its own nodes. A chain inside a group reads left to right.
   */
  mayTurn(g: number): boolean {
    if ((this.m.kids[g] as number[]).length <= 1) return false;
    if (this.prm.chainRows === 0) return true;
    return !this.hasInnerFlow[g];
  }

  setVariant(c: number, v: number): void {
    if (v < 0 || this.orient[c] === v) return;
    this.orient[c] = v;
    this.setLayered(c);
  }

  /** Positions at which a child is tried in an order of length len. */
  candidates(g: number, c: number, order: number[], full: boolean): number[] {
    const len = order.length;
    if (full) {
      const all: number[] = [];
      for (let i = len; i >= 0; i--) all.push(i);
      return all;
    }
    const set = new Set<number>([len, 0]);
    const m = this.m;
    for (const e of m.edges) {
      if (e.lca !== g) continue;
      const other = e.cu === c ? e.cv : e.cv === c ? e.cu : -1;
      if (other < 0) continue;
      const p = order.indexOf(other);
      if (p < 0) continue;
      set.add(p);
      set.add(p + 1);
    }
    return [...set].sort((a, b) => b - a);
  }

  /**
   * Orders the nodes in each rank of a box of nodes by where their lines to the outside lead, as
   * the diagram stands after the last evaluate. Returns the order of before, or nothing when the
   * nodes already stand so.
   */
  fitOrder(c: number): number[][] | undefined {
    const m = this.m;
    const o = this.orient[c] as number;
    if (!this.layered[c] || this.rowsOfGroups[c] || o > 1) return undefined;
    const ranks = this.ranks[c] as number[][];
    if (ranks.every((rank) => rank.length < 2)) return undefined;
    // nodes of a rank stand one above the other in a box laid across, and side by side in one laid down
    const at = (b: number): number =>
      o === 0
        ? m.isGroup[b]
          ? ((this.gy[b] as number) + (this.gb[b] as number)) / 2
          : (this.gy[b] as number) + CY
        : m.isGroup[b]
          ? ((this.gx[b] as number) + (this.gr[b] as number)) / 2
          : (this.gx[b] as number) + NW / 2;
    const sum = new Map<number, number>();
    const lines = new Map<number, number>();
    for (const e of m.edges) {
      const mine = m.parent[e.u] === c ? e.u : m.parent[e.v] === c ? e.v : -1;
      const other = mine === e.u ? e.v : e.u;
      if (mine < 0 || this.inside(other, c)) continue;
      sum.set(mine, (sum.get(mine) ?? 0) + at(other));
      lines.set(mine, (lines.get(mine) ?? 0) + 1);
    }
    const key = (k: number): number =>
      lines.has(k) ? (sum.get(k) as number) / (lines.get(k) as number) : at(k);
    const fitted = ranks.map((rank) => {
      const order = rank.map((k, i) => ({ k, i, at: key(k) }));
      order.sort((a, b) => a.at - b.at || a.i - b.i);
      return order.map((x) => x.k);
    });
    if (fitted.every((rank, r) => rank.every((k, i) => k === (ranks[r] as number[])[i])))
      return undefined;
    this.ranks[c] = fitted;
    this.setLayered(c);
    return ranks;
  }

  /**
   * Tries child c of g at every allowed place; calls back with the cost of each. With `refit`, a
   * box of nodes is also tried with its nodes ordered for the place, and where that is better the
   * callback is given that order.
   */
  tryPlaces(
    g: number,
    c: number,
    scope: number,
    cb: (cost: number, i: number, j: number, v: number, ranks?: number[][]) => void,
    refit = false,
    skipI = -1,
    skipJ = -1,
    skipV = -2,
  ): void {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const full = P.length < this.prm.fullSearchKids;
    const ci = this.candidates(g, c, P, full);
    const cj = this.candidates(g, c, M, full);
    this.active[c] = 1;
    for (const v of this.variants(c)) {
      this.setVariant(c, v);
      const sameV = skipI >= 0 && (v < 0 || v === skipV);
      for (const i of ci) {
        P.splice(i, 0, c);
        const sameVI = sameV && i === skipI;
        for (const j of cj) {
          if (sameVI && j === skipJ) continue;
          M.splice(j, 0, c);
          this.reindex(g);
          let cost = this.evaluate(scope, false);
          let ranks: number[][] | undefined;
          const was = refit ? this.fitOrder(c) : undefined;
          if (was) {
            const fitted = this.evaluate(scope, false);
            if (fitted < cost - 1e-9) {
              cost = fitted;
              ranks = this.ranks[c] as number[][];
            }
            this.ranks[c] = was;
            this.setLayered(c);
          }
          cb(cost, i, j, v, ranks);
          M.splice(j, 1);
        }
        P.splice(i, 1);
      }
    }
  }

  /** The children in the order of the flow: what feeds a child comes before it, then reading order. */
  flowOrder(g: number, list: number[]): number[] {
    const m = this.m;
    const indeg = new Map<number, number>(list.map((c) => [c, 0]));
    const out = new Map<number, number[]>(list.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      if (!indeg.has(e.cu) || !indeg.has(e.cv)) continue;
      (out.get(e.cu) as number[]).push(e.cv);
      indeg.set(e.cv, (indeg.get(e.cv) as number) + 1);
    }
    const byReading = (a: number, b: number): number =>
      (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b;
    const left = new Set(list);
    const order: number[] = [];
    while (left.size > 0) {
      const ready = [...left].filter((c) => (indeg.get(c) as number) <= 0).sort(byReading);
      const next =
        ready.length > 0 ? (ready[0] as number) : ([...left].sort(byReading)[0] as number);
      left.delete(next);
      order.push(next);
      for (const d of out.get(next) as number[]) indeg.set(d, (indeg.get(d) as number) - 1);
    }
    return order;
  }

  /**
   * The children of a box in stages: a child stands one stage after the last that feeds it.
   * Inside a stage the children are ordered to keep their lines from crossing.
   */
  stagesOf(g: number, conn: number[]): number[][] {
    const m = this.m;
    const at = new Map<number, number>(conn.map((c, i) => [c, i]));
    const feeds = new Map<number, number[]>(conn.map((c) => [c, []]));
    const fed = new Map<number, number[]>(conn.map((c) => [c, []]));
    for (const e of m.edges) {
      if (e.lca !== g || e.kind === 1 || e.cu === e.cv) continue;
      const iu = at.get(e.cu);
      const iv = at.get(e.cv);
      if (iu === undefined || iv === undefined || iu >= iv) continue;
      (feeds.get(e.cu) as number[]).push(e.cv);
      (fed.get(e.cv) as number[]).push(e.cu);
    }
    const stage = new Map<number, number>();
    for (const c of conn) {
      let r = 0;
      for (const a of fed.get(c) as number[]) r = Math.max(r, (stage.get(a) as number) + 1);
      stage.set(c, r);
    }
    const depth = Math.max(0, ...stage.values()) + 1;
    const stages: number[][] = Array.from({ length: depth }, () => []);
    for (const c of conn) (stages[stage.get(c) as number] as number[]).push(c);
    const place = new Map<number, number>();
    const settle = (st: number[]): void => {
      for (let i = 0; i < st.length; i++) place.set(st[i] as number, i);
    };
    for (const st of stages) settle(st);
    const sweep = (towards: Map<number, number[]>, order: number[][]): void => {
      for (const st of order) {
        const key = new Map<number, number>();
        for (const c of st) {
          const ns = towards.get(c) as number[];
          key.set(
            c,
            ns.length === 0
              ? (place.get(c) as number)
              : ns.reduce((sum, x) => sum + (place.get(x) as number), 0) / ns.length,
          );
        }
        st.sort(
          (a, b) =>
            (key.get(a) as number) - (key.get(b) as number) ||
            (at.get(a) as number) - (at.get(b) as number),
        );
        settle(st);
      }
    };
    sweep(fed, stages);
    sweep(feeds, [...stages].reverse());
    sweep(fed, stages);
    return stages;
  }

  /** First arrangement of a box whose children are not all nodes: a few best partial arrangements are kept. */
  arrangeFree(g: number): void {
    const m = this.m;
    const all = this.coreKids(g);
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    const iso = all.filter((c) => !m.connected[c]);
    for (const c of all) this.active[c] = 0;
    this.dirtyYGroup(g);
    interface State {
      P: number[];
      M: number[];
      orient: Array<[number, number]>;
      cost: number;
      /** Where the children stand: two arrangements that draw the same picture are one. */
      sig: string;
    }
    let beam: State[] = [{ P: [], M: [], orient: [], cost: 0, sig: '' }];
    for (const c of conn) {
      const next: State[] = [];
      for (const st of beam) {
        this.P[g] = [...st.P];
        this.M[g] = [...st.M];
        for (const [k, o] of st.orient) this.setVariant(k, o);
        const found: Array<{ cost: number; i: number; j: number; v: number; sig: string }> = [];
        this.tryPlaces(g, c, g, (cost, i, j, v) => {
          let sig = '';
          for (const k of this.P[g] as number[])
            sig += `${k}:${this.gx[k]},${this.gy[k]},${this.gr[k]},${this.gb[k]};`;
          found.push({ cost, i, j, v, sig });
        });
        found.sort((a, b) => a.cost - b.cost);
        const seenHere = new Set<string>();
        for (const f of found) {
          if (seenHere.has(f.sig)) continue;
          seenHere.add(f.sig);
          if (seenHere.size > this.prm.beam) break;
          const P = [...st.P];
          const M = [...st.M];
          P.splice(f.i, 0, c);
          M.splice(f.j, 0, c);
          next.push({
            P,
            M,
            orient: f.v < 0 ? st.orient : [...st.orient, [c, f.v]],
            cost: f.cost,
            sig: f.sig,
          });
        }
      }
      next.sort((a, b) => a.cost - b.cost);
      {
        const seen = new Set<string>();
        beam = [];
        for (const st of next) {
          if (seen.has(st.sig)) continue;
          seen.add(st.sig);
          beam.push(st);
          if (beam.length >= this.prm.beam) break;
        }
      }
      const trace = (globalThis as { __davTrace?: (t: string) => void }).__davTrace;
      if (trace) {
        const nm = (b: number): string => m.ids[b] as string;
        trace(
          `box ${nm(g) || '(root)'} + ${nm(c)}: ${next
            .slice(0, 8)
            .map(
              (st) =>
                `${st.cost.toFixed(2)} P[${st.P.map(nm).join(',')}] M[${st.M.map(nm).join(',')}]`,
            )
            .join('  ||  ')}`,
        );
      }
    }
    const best = beam[0] as State;
    for (const [k, o] of best.orient) this.setVariant(k, o);
    let stages: number[][] = [];
    /** The box is laid in stages, folded into rows (rows: 0 for one row, else how many). */
    let folded = false;
    let rows = 0;
    const acrossKids: Array<[number, number]> = [];
    if (conn.length > 2) {
      stages = this.stagesOf(g, conn);
      const consider = (cand: { P: number[]; M: number[] }): void => {
        this.P[g] = [...cand.P];
        this.M[g] = [...cand.M];
        this.reindex(g);
        const cost = this.evaluate(g, false);
        if (cost < best.cost - 1e-6) {
          best.cost = cost;
          best.P = cand.P;
          best.M = cand.M;
        }
      };
      // The children in stages, as a box of nodes is laid out: kept where the whole reads better.
      if (this.prm.staged > 0 && stages.length >= 2 && stages.length < conn.length) {
        consider(acrossOrder([stages]));
        consider(downOrder(stages));
      }
      // Folding is for the screen's sake: a single line of children that does not fit the screen
      // is laid in stages, each child across, and folded into rows, read like the lines of a text,
      // where that fits better and does not cost more to read than it gains. Children that branch
      // are never folded.
      if (stages.length >= 2 && stages.length === conn.length) {
        this.P[g] = [...best.P];
        this.M[g] = [...best.M];
        this.reindex(g);
        this.solve(g);
        const over = this.over(g);
        if (over > 1 + 1e-6) this.lines++;
        if (this.prm.fold > 0 && over > 1 + 1e-6) {
          for (const c of conn) if (this.variants(c).length > 1) acrossKids.push([c, 0]);
          for (const [k, o] of acrossKids) this.setVariant(k, o);
          this.layered[g] = 1;
          this.rowsOfGroups[g] = 1;
          this.ranks[g] = stages;
          this.isoOf[g] = iso;
          this.orient[g] = 0;
          folded = this.foldToFit(g, g, over, best.cost);
          rows = this.orient[g] as number;
          this.layered[g] = 0;
          this.rowsOfGroups[g] = 0;
          this.isoOf[g] = undefined;
          this.orient[g] = 0;
          if (!folded) for (const [k, o] of best.orient) this.setVariant(k, o);
        }
      }
    }
    for (const c of all) this.active[c] = 1;
    if (folded) {
      for (const [k, o] of acrossKids) this.setVariant(k, o);
      this.layered[g] = 1;
      this.rowsOfGroups[g] = 1;
      this.ranks[g] = stages;
      this.isoOf[g] = iso;
      this.orient[g] = rows;
      this.setLayered(g);
      return;
    }
    // Children without any line go in a row below the rest.
    for (const c of all) this.active[c] = 1;
    this.P[g] = [...best.P, ...iso];
    this.M[g] = [...iso, ...best.M];
    this.reindex(g);
  }

  /** First arrangement of a box that holds nodes only: columns (or rows) in the order of the flow. */
  arrangeLayered(g: number): void {
    const m = this.m;
    const all = [...this.coreKids(g)].sort(
      (a, b) => (m.flowIdx[a] as number) - (m.flowIdx[b] as number) || a - b,
    );
    // Two nodes share a rank unless the flow leads from one to the other.
    const member = new Set(all);
    const before = new Map<number, number[]>(all.map((c) => [c, []]));
    for (const a of all) {
      const seen = new Set<number>([a]);
      const st = [a];
      while (st.length > 0) {
        const x = st.pop() as number;
        for (const y of m.dag[x] as number[]) {
          if (seen.has(y)) continue;
          seen.add(y);
          st.push(y);
          if (member.has(y)) (before.get(y) as number[]).push(a);
        }
      }
    }
    const rankOf = new Map<number, number>();
    for (const c of [...all].sort((a, b) => (m.grank[a] as number) - (m.grank[b] as number))) {
      let r = 0;
      for (const a of before.get(c) as number[]) r = Math.max(r, (rankOf.get(a) ?? 0) + 1);
      rankOf.set(c, r);
    }
    const depth = Math.max(0, ...rankOf.values()) + 1;
    const ranks: number[][] = Array.from({ length: depth }, () => []);
    for (const c of all) (ranks[rankOf.get(c) as number] as number[]).push(c);
    this.ranks[g] = ranks;
    this.layered[g] = 1;
    this.orient[g] = 0;
    this.setLayered(g);
    if (g === 0 && this.mayTurn(g)) {
      let best = 0;
      let bestCost = this.evaluate(g, false);
      for (const v of this.variants(g)) {
        if (v <= 0) continue;
        this.orient[g] = v;
        this.setLayered(g);
        const cost = this.evaluate(g, false);
        if (cost < bestCost) {
          bestCost = cost;
          best = v;
        }
      }
      this.orient[g] = best;
      this.setLayered(g);
    }
    // A single line of nodes that is wider than the screen is folded into rows.
    if (
      ranks.every((rank) => rank.length === 1) &&
      ranks.length * (NW + this.prm.gapFlowX) + 2 * PAD > this.prm.fitW
    )
      this.lines++;
    if (this.prm.fold > 0 && this.orient[g] === 0 && ranks.every((rank) => rank.length === 1)) {
      const plain = this.evaluate(g, false);
      const over = this.over(g);
      if (over > 1 + 1e-6) this.foldToFit(g, g, over, plain);
    }
  }

  arrangeAll(): void {
    const m = this.m;
    const order: number[] = [];
    const walk = (g: number): void => {
      for (const c of m.kids[g] as number[]) if (m.isGroup[c]) walk(c);
      order.push(g);
    };
    walk(0);
    for (const g of order) {
      const ks = this.coreKids(g);
      if (m.isFollower[g]) continue;
      if (ks.length === 0) {
        this.reindex(g);
        continue;
      }
      if (ks.every((c) => !m.isGroup[c])) this.arrangeLayered(g);
      else this.arrangeFree(g);
    }
  }

  /** Takes each child out and puts it back where the whole diagram is best. */
  improveFree(g: number): boolean {
    const m = this.m;
    let changed = false;
    let base = this.evaluate(0, false);
    for (const c of [...(this.P[g] as number[])]) {
      if (!m.connected[c]) continue;
      const P = this.P[g] as number[];
      const M = this.M[g] as number[];
      const oi = P.indexOf(c);
      const oj = M.indexOf(c);
      const ov = this.layered[c] ? (this.orient[c] as number) : -1;
      P.splice(oi, 1);
      M.splice(oj, 1);
      let bi = oi;
      let bj = oj;
      let bv = ov;
      let bestCost = base - 1e-6;
      let found = false;
      let order: number[][] | undefined;
      const refit = this.prm.useShared > 0 && this.isShared[c] === this.prm.useShared;
      this.tryPlaces(
        g,
        c,
        0,
        (cost, i, j, v, ranks) => {
          if (cost < bestCost - 1e-9) {
            bestCost = cost;
            bi = i;
            bj = j;
            bv = v;
            order = ranks;
            found = true;
          }
        },
        refit,
        refit ? -1 : oi,
        refit ? -1 : oj,
        refit ? -2 : ov,
      );
      this.setVariant(c, bv);
      if (order) {
        this.ranks[c] = order;
        this.setLayered(c);
      }
      P.splice(bi, 0, c);
      M.splice(bj, 0, c);
      this.reindex(g);
      if (found) {
        base = bestCost;
        changed = true;
      }
    }
    return changed;
  }

  /**
   * Folds a box whose children stand in a single line into rows when the whole diagram, as it is
   * arranged now, does not fit the screen and fits better with the box folded.
   */
  foldIfTooLarge(g: number): boolean {
    if (this.prm.fold <= 0 || this.layered[g]) return false;
    const m = this.m;
    const all = this.coreKids(g);
    if (all.length <= 2) return false;
    const conn = this.flowOrder(
      g,
      all.filter((c) => m.connected[c]),
    );
    if (conn.length <= 2) return false;
    const stages = this.stagesOf(g, conn);
    if (stages.length < 2 || stages.length !== conn.length) return false;
    const plain = this.evaluate(0, false);
    const over = this.over(0);
    if (over <= 1 + 1e-6) return false;
    const P0 = this.P[g] as number[];
    const M0 = this.M[g] as number[];
    const was: Array<[number, number]> = [];
    for (const c of conn) {
      if (this.variants(c).length <= 1) continue;
      was.push([c, this.orient[c] as number]);
      this.setVariant(c, 0);
    }
    this.layered[g] = 1;
    this.rowsOfGroups[g] = 1;
    this.ranks[g] = stages;
    this.isoOf[g] = all.filter((c) => !m.connected[c]);
    this.orient[g] = 0;
    if (this.foldToFit(g, 0, over, plain)) return true;
    this.layered[g] = 0;
    this.rowsOfGroups[g] = 0;
    this.isoOf[g] = undefined;
    this.orient[g] = 0;
    for (const [c, o] of was) this.setVariant(c, o);
    this.P[g] = P0;
    this.M[g] = M0;
    this.reindex(g);
    return false;
  }

  improveLayered(g: number): boolean {
    const ranks = this.ranks[g] as number[][];
    const o = this.orient[g] as number;
    const vars = this.variants(g);
    let hasOtherVar = false;
    for (let i = 0; i < vars.length; i++) {
      const v = vars[i] as number;
      if (v >= 0 && v !== o) {
        hasOtherVar = true;
        break;
      }
    }
    let hasMultiRank = false;
    for (let i = 0; i < ranks.length; i++) {
      if ((ranks[i] as number[]).length >= 2) {
        hasMultiRank = true;
        break;
      }
    }
    if (!hasOtherVar && !hasMultiRank) return false;
    let changed = false;
    let base = this.evaluate(0, false);
    if (hasOtherVar) {
      let best = o;
      for (const v of vars) {
        if (v < 0 || v === o) continue;
        this.orient[g] = v;
        this.setLayered(g);
        const cost = this.evaluate(0, false);
        if (cost < base - 1e-6) {
          base = cost;
          best = v;
        }
      }
      this.orient[g] = best;
      this.setLayered(g);
      if (best !== o) changed = true;
    }
    if (hasMultiRank) {
      for (let pass = 0; pass < 2; pass++) {
        let moved = false;
        for (const rank of ranks) {
          for (let i = 0; i + 1 < rank.length; i++) {
            const a = rank[i] as number;
            rank[i] = rank[i + 1] as number;
            rank[i + 1] = a;
            this.setLayered(g);
            const cost = this.evaluate(0, false);
            if (cost < base - 1e-6) {
              base = cost;
              moved = true;
              changed = true;
            } else {
              rank[i + 1] = rank[i] as number;
              rank[i] = a;
              this.setLayered(g);
            }
          }
        }
        if (!moved) break;
      }
    }
    return changed;
  }

  improveAll(start = 0): void {
    const m = this.m;
    const order: number[] = [];
    const q = [start];
    for (let h = 0; h < q.length; h++) {
      const g = q[h] as number;
      if (this.kidsOf(g).length > 0 && !m.isFollower[g]) order.push(g);
      for (const c of this.kidsOf(g)) if (m.isGroup[c]) q.push(c);
    }
    for (let round = 0; round < this.prm.rounds; round++) {
      let any = false;
      for (const g of order) {
        let changed =
          this.coreKids(g).length === 0
            ? false
            : this.layered[g]
              ? this.improveLayered(g)
              : this.improveFree(g);
        if (this.improvePins(g)) changed = true;
        if (this.foldIfTooLarge(g)) changed = true;
        if (changed) any = true;
      }
      if (!any) break;
    }
  }

  /**
   * The final coordinates: the same rules, with the total length of the lines made minimal. Then
   * groups built the same way are given exactly the same inside, deepest first.
   */
  finish(): Layout {
    const m = this.m;
    const n = m.n;
    const list = this.boxesOf(0);
    const WF = 300;
    const WMAIN = this.prm.mainAlign;
    const WO = 100;
    const WBOX = 20;
    const WROOT = 5;
    const WNEAR = 1;
    const WTWIN = 60;
    const extra = m.edges.length + m.twinPairs.reduce((sum, tp) => sum + tp.nodes.length, 0);
    /** anchor[v], off[v]: variable v stands at a fixed distance from another variable. */
    const run = (
      c: Cons,
      vertical: boolean,
      anchor: Int32Array,
      off: Float64Array,
    ): Float64Array | null => {
      const tail: number[] = [];
      const head: number[] = [];
      const len: number[] = [];
      const weight: number[] = [];
      let broken = false;
      const push = (t: number, h: number, l: number, w: number): void => {
        const at = t < 2 * n ? (anchor[t] as number) : t;
        const ah = h < 2 * n ? (anchor[h] as number) : h;
        if (at === ah) {
          // both ends hang on the same variable: the rule either holds already or cannot hold
          if (
            (h < 2 * n ? (off[h] as number) : 0) - (t < 2 * n ? (off[t] as number) : 0) <
            l - 1e-6
          )
            broken = true;
          return;
        }
        tail.push(at);
        head.push(ah);
        len.push(l + (t < 2 * n ? (off[t] as number) : 0) - (h < 2 * n ? (off[h] as number) : 0));
        weight.push(w);
      };
      for (let e = 0; e < c.tail.length; e++) {
        if (c.soft[e] && dropped[e]) continue;
        const w = c.extent[e] ? (c.tail[e] === 0 ? WROOT : WBOX) : c.nearBorder[e] ? WNEAR : 0;
        push(c.tail[e] as number, c.head[e] as number, c.len[e] as number, w);
      }
      let aux = 2 * n;
      for (const e of m.edges) {
        aux++;
        if (!this.has(e.u) || !this.has(e.v)) continue;
        const w = e.kind === 0 ? (e.main ? WMAIN : WF) : WO;
        push(aux - 1, 2 * e.u, 0, w);
        push(aux - 1, 2 * e.v, 0, w);
      }
      for (const tp of m.twinPairs) {
        if (!tp.siblings || !this.has(tp.a) || !this.has(tp.b)) continue;
        const r = this.rel(tp.a, tp.b);
        const stacked = r === ABOVE || r === BELOW;
        if (stacked === vertical) continue;
        for (const [na, nb] of tp.nodes) {
          push(aux, 2 * na, 0, WTWIN);
          push(aux, 2 * nb, 0, WTWIN);
          aux++;
        }
      }
      if (broken) return null;
      const used = new Int32Array(2 * n + extra).fill(-1);
      let nv = 0;
      const id = (v: number): number => {
        if ((used[v] as number) < 0) used[v] = nv++;
        return used[v] as number;
      };
      id(0);
      const t2 = tail.map(id);
      const h2 = head.map(id);
      // The rules must not turn in a circle once boxes are made rigid.
      {
        const indeg = new Int32Array(nv);
        const outs: number[][] = Array.from({ length: nv }, () => []);
        for (let e = 0; e < t2.length; e++) {
          indeg[h2[e] as number] = (indeg[h2[e] as number] as number) + 1;
          (outs[t2[e] as number] as number[]).push(h2[e] as number);
        }
        const q: number[] = [];
        for (let i = 0; i < nv; i++) if (indeg[i] === 0) q.push(i);
        for (let hq = 0; hq < q.length; hq++) {
          for (const y of outs[q[hq] as number] as number[]) {
            indeg[y] = (indeg[y] as number) - 1;
            if (indeg[y] === 0) q.push(y);
          }
        }
        if (q.length < nv) return null;
      }
      const x = networkSimplex(nv, t2, h2, len, weight, 4 * nv + 200);
      const out = new Float64Array(2 * n);
      for (let v = 0; v < 2 * n; v++) {
        const av = anchor[v] as number;
        if ((used[av] as number) >= 0)
          out[v] = (x[used[av] as number] as number) + (off[v] as number);
      }
      const x0 = out[0] as number;
      for (let v = 0; v < 2 * n; v++) out[v] = (out[v] as number) - x0;
      return out;
    };
    const self = (): Int32Array => {
      const a = new Int32Array(2 * n);
      for (let v = 0; v < 2 * n; v++) a[v] = v;
      return a;
    };
    let ancX = self();
    let offX = new Float64Array(2 * n);
    let ancY = self();
    let offY = new Float64Array(2 * n);
    const left = new Float64Array(n);
    const right = new Float64Array(n);
    const top = new Float64Array(n);
    const bottom = new Float64Array(n);
    this.withLabels = true;
    const cx = this.rulesX(0, list, false).cons;
    /** The soft rules of cx that were given up for groups drawn alike. */
    const dropped = new Uint8Array(cx.tail.length);
    let cy: Cons | undefined;
    const solveBoth = (
      aX: Int32Array,
      oX: Float64Array,
      aY: Int32Array,
      oY: Float64Array,
    ): boolean => {
      const x = run(cx, false, aX, oX);
      if (!x) return false;
      const l2 = new Float64Array(n);
      const r2 = new Float64Array(n);
      for (const b of list) {
        l2[b] = x[2 * b] as number;
        r2[b] = m.isGroup[b] ? (x[2 * b + 1] as number) : (x[2 * b] as number) + NW;
      }
      const cyNow = this.consY(list, l2, r2);
      const y = run(cyNow, true, aY, oY);
      if (!y) return false;
      cy = cyNow;
      for (const b of list) {
        left[b] = l2[b] as number;
        right[b] = r2[b] as number;
        top[b] = y[2 * b] as number;
        bottom[b] = m.isGroup[b] ? (y[2 * b + 1] as number) : (y[2 * b] as number) + NH;
      }
      return true;
    };
    solveBoth(ancX, offX, ancY, offY);

    // Groups built the same way: the follower takes the inside of its leader, deepest pairs first.
    const depthOf = (b: number): number => {
      let d = 0;
      for (let x = b; x > 0; x = m.parent[x] as number) d++;
      return d;
    };
    const pairs = m.twinPairs
      .filter((tp) => this.has(tp.a) && this.has(tp.b))
      .sort((p, q) => depthOf(q.a) - depthOf(p.a));
    const tie = (anc: Int32Array, off: Float64Array, v: number, base: number, d: number): void => {
      anc[v] = anc[base] as number;
      off[v] = (off[base] as number) + d;
    };
    for (const tp of pairs) {
      const attempt = (align: boolean): boolean => {
        const aX = ancX.slice();
        const oX = offX.slice();
        const aY = ancY.slice();
        const oY = offY.slice();
        const r = tp.siblings ? this.rel(tp.a, tp.b) : LEFT;
        const stacked = r === ABOVE || r === BELOW;
        // The frames of sibling twins line up: one above the other, or side by side.
        if (align && tp.siblings) {
          if (stacked) tie(aX, oX, 2 * tp.b, 2 * tp.a, 0);
          else tie(aY, oY, 2 * tp.b, 2 * tp.a, 0);
        }
        const w = (right[tp.a] as number) - (left[tp.a] as number);
        const h = (bottom[tp.a] as number) - (top[tp.a] as number);
        tie(aX, oX, 2 * tp.a + 1, 2 * tp.a, w);
        tie(aX, oX, 2 * tp.b + 1, 2 * tp.b, w);
        tie(aY, oY, 2 * tp.a + 1, 2 * tp.a, h);
        tie(aY, oY, 2 * tp.b + 1, 2 * tp.b, h);
        // box (inside base) takes the place that `from` has inside the leader
        const fix = (box: number, base: number, from: number): void => {
          tie(aX, oX, 2 * box, 2 * base, (left[from] as number) - (left[tp.a] as number));
          tie(aX, oX, 2 * box + 1, 2 * base, (right[from] as number) - (left[tp.a] as number));
          tie(aY, oY, 2 * box, 2 * base, (top[from] as number) - (top[tp.a] as number));
          tie(aY, oY, 2 * box + 1, 2 * base, (bottom[from] as number) - (top[tp.a] as number));
        };
        const walk = (ga: number, gb: number): void => {
          const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
          if (!entry) return;
          for (const ka of m.kids[ga] as number[]) {
            const kb = entry.map.get(ka) as number;
            fix(ka, tp.a, ka);
            fix(kb, tp.b, ka);
            if (m.isGroup[ka]) walk(ka, kb);
          }
        };
        walk(tp.a, tp.b);
        if (!solveBoth(aX, oX, aY, oY)) return false;
        ancX = aX;
        offX = oX;
        ancY = aY;
        offY = oY;
        return true;
      };
      if (!attempt(true)) {
        // Groups written `like` come first: a line that touches them need not keep its end from
        // standing left of its start. Standing in line comes before that too. Groups that are
        // only found to be copies give no rule up.
        const touches = (v: number): boolean =>
          this.inside(v >> 1, tp.a) || this.inside(v >> 1, tp.b);
        const given: number[] = [];
        for (let e = 0; tp.written && e < cx.tail.length; e++) {
          if (!cx.soft[e] || dropped[e]) continue;
          if (touches(cx.tail[e] as number) || touches(cx.head[e] as number)) given.push(e);
        }
        const give = (on: number): void => {
          for (const e of given) dropped[e] = on;
        };
        give(1);
        if (given.length === 0 || !attempt(true)) {
          give(0);
          if (!attempt(false)) {
            give(1);
            if (given.length === 0 || !attempt(false)) {
              give(0);
              solveBoth(ancX, offX, ancY, offY);
            }
          }
        }
      }
    }
    void cy;
    this.withLabels = false;
    // A node on a border: the nodes of one side stand in line, and the side is drawn through the
    // middle of their stations. An empty place kept for a group drawn alike counts as a node.
    for (const g of list) {
      const pins = this.pinsOf[g];
      if (!pins || g === 0) continue;
      const on = (side: number): number[] =>
        pins.filter((k) => this.pinSide[k] === side && this.has(k));
      const lefts = on(0);
      if (lefts.length > 0) {
        const x = Math.min(...lefts.map((k) => left[k] as number));
        for (const k of lefts) left[k] = x;
        left[g] = x + NW / 2;
      }
      const rights = on(1);
      if (rights.length > 0) {
        const x = Math.max(...rights.map((k) => left[k] as number));
        for (const k of rights) left[k] = x;
        right[g] = x + NW / 2;
      }
      const tops = on(2);
      if (tops.length > 0) {
        const y = Math.min(...tops.map((k) => top[k] as number));
        for (const k of tops) top[k] = y;
        top[g] = y + CY;
      }
      const bottoms = on(3);
      if (bottoms.length > 0) {
        const y = Math.max(...bottoms.map((k) => top[k] as number));
        for (const k of bottoms) top[k] = y;
        bottom[g] = y + CY;
      }
    }
    const nodes = rectRecord();
    const groups = rectRecord();
    for (const b of list) {
      if (b === 0 || m.phantom[b]) continue;
      const id = m.ids[b] as string;
      if (m.isGroup[b]) {
        groups[id] = {
          x: ORIGIN.x + (left[b] as number),
          y: ORIGIN.y + (top[b] as number),
          width: (right[b] as number) - (left[b] as number),
          height: (bottom[b] as number) - (top[b] as number),
        };
      } else {
        nodes[id] = {
          x: ORIGIN.x + (left[b] as number),
          y: ORIGIN.y + (top[b] as number),
          width: NW,
          height: NH,
        };
      }
    }
    return { nodes, groups };
  }
}

/** Cuts stages that run from left to right into rows of nearly the same number of stages. */
/** Sorts index slice arr[0..len-1] by key[arr[i]] ascending in place; fast when nearly sorted. */
function insertionSortIdx(arr: Int32Array, len: number, key: Float64Array): void {
  for (let i = 1; i < len; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= 0 && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
    }
    arr[j + 1] = b;
  }
}

/** Insertion sort that bails out and returns false if shifts exceed `budget` (falls back to quicksort). */
function insertionSortIdxBounded(
  arr: Int32Array,
  len: number,
  key: Float64Array,
  budget: number,
): boolean {
  let shifts = 0;
  for (let i = 1; i < len; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= 0 && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
      if (++shifts > budget) {
        arr[j + 1] = b;
        return false;
      }
    }
    arr[j + 1] = b;
  }
  return true;
}

/** In-place Sedgewick median-of-3 quicksort with insertion cutoff for Int32Array indices keyed by Float64Array. */
function quicksortIdx(arr: Int32Array, lo: number, hi: number, key: Float64Array): void {
  while (hi - lo > 16) {
    const mid = (lo + hi) >> 1;
    // Sort lo, mid, hi sentinels so key[arr[lo]] <= key[arr[mid]] <= key[arr[hi]].
    if ((key[arr[mid] as number] as number) < (key[arr[lo] as number] as number)) {
      const t = arr[lo] as number;
      arr[lo] = arr[mid] as number;
      arr[mid] = t;
    }
    if ((key[arr[hi] as number] as number) < (key[arr[lo] as number] as number)) {
      const t = arr[lo] as number;
      arr[lo] = arr[hi] as number;
      arr[hi] = t;
    }
    if ((key[arr[hi] as number] as number) < (key[arr[mid] as number] as number)) {
      const t = arr[mid] as number;
      arr[mid] = arr[hi] as number;
      arr[hi] = t;
    }
    const pivot = key[arr[mid] as number] as number;
    let i = lo;
    let j = hi;
    for (;;) {
      do i++;
      while ((key[arr[i] as number] as number) < pivot);
      do j--;
      while ((key[arr[j] as number] as number) > pivot);
      if (i >= j) break;
      const tmp = arr[i] as number;
      arr[i] = arr[j] as number;
      arr[j] = tmp;
    }
    if (j - lo < hi - j) {
      quicksortIdx(arr, lo, j, key);
      lo = j + 1;
    } else {
      quicksortIdx(arr, j + 1, hi, key);
      hi = j;
    }
  }
  for (let i = lo + 1; i <= hi; i++) {
    const b = arr[i] as number;
    const k = key[b] as number;
    let j = i - 1;
    while (j >= lo && (key[arr[j] as number] as number) > k) {
      arr[j + 1] = arr[j] as number;
      j--;
    }
    arr[j + 1] = b;
  }
}

function sortIdxByKey(arr: Int32Array, len: number, key: Float64Array): void {
  if (len <= 24) insertionSortIdx(arr, len, key);
  else quicksortIdx(arr, 0, len - 1, key);
}

function foldRows(stages: number[][], rows: number): number[][][] {
  const count = Math.max(1, Math.min(rows, stages.length));
  const out: number[][][] = [];
  let at = 0;
  for (let b = 0; b < count; b++) {
    const size = Math.floor(stages.length / count) + (b < stages.length % count ? 1 : 0);
    out.push(stages.slice(at, at + size));
    at += size;
  }
  return out;
}

/** The two orders for rows that stand one below the other, each a run of columns from left to right. */
function acrossOrder(rows: number[][][]): { P: number[]; M: number[] } {
  const P: number[] = [];
  const M: number[] = [];
  for (const row of rows) for (const col of row) for (const c of col) P.push(c);
  for (let b = rows.length - 1; b >= 0; b--) {
    for (const col of rows[b] as number[][]) {
      for (let i = col.length - 1; i >= 0; i--) M.push(col[i] as number);
    }
  }
  return { P, M };
}

/** The two orders for stages that run from top to bottom, each a row. */
function downOrder(stages: number[][]): { P: number[]; M: number[] } {
  const P: number[] = [];
  const M: number[] = [];
  for (const row of stages) for (const c of row) P.push(c);
  for (let r = stages.length - 1; r >= 0; r--) for (const c of stages[r] as number[]) M.push(c);
  return { P, M };
}

/** How each line of a diagram counts for the layout: with the flow (as it runs), closing a loop, or static. */
export function flowLines(
  doc: DavDocument,
): Array<{ from: string; to: string; kind: 'flow' | 'return' | 'static' }> {
  const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
  return m.edges.map((e) => ({
    from: m.ids[e.u] as string,
    to: m.ids[e.v] as string,
    kind: e.kind === 0 ? 'flow' : e.kind === 1 ? 'return' : 'static',
  }));
}

/** What is counted on a picture: its drawn lines, its flow against the natural way (px), its size against the screen. */
export interface Counted {
  crossings: number;
  sharedCrossings: number;
  bends: number;
  length: number;
  against: number;
  over: number;
}

/**
 * The lines of a diagram that close a loop, as they are written: the diagram already led from the
 * end of the line to its start (`loop`, from that end to that start), so the line points back. A
 * line of the flow that does so is drawn as a way back and does not set where the two stand; a
 * static one is laid out as if it led the other way.
 */
export function loopClosers(doc: DavDocument): Array<{ from: string; to: string; loop: string[] }> {
  const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
  return m.closing.map(({ u, v, way }) => ({
    from: m.ids[u] as string,
    to: m.ids[v] as string,
    loop: way.map((b) => m.ids[b] as string),
  }));
}

export interface FlowLayoutStats {
  evals?: number;
  /** How many boxes hold a single line of children too large for the screen. */
  lines?: number;
  /** How many pairs of sibling groups are copies of one another at the same stage of the flow. */
  copies?: number;
  /** How many boxes are shared by sibling groups drawn alike. */
  shared?: number;
  /** How many pairs of sibling groups are written `like` one another and stand one above the other. */
  alike?: number;
  /**
   * What was counted on the pictures, where the diagram was also laid out another way: with copies
   * one above the other (`stacked`), or with a shared box between the groups that share it
   * (`shared`, once for each such box). Each is compared with the best picture before it.
   */
  judged?: {
    first: Counted;
    tried: Array<{ what: Tried['what']; box: string; counted: Counted; taken: boolean }>;
  };
  /** The side of its group that each node standing on a border was given. */
  mountSides?: Map<string, 'left' | 'right' | 'top' | 'bottom'>;
  /** Swaps of two nodes of one group tried at the end, and how many were kept. */
  polished?: { tried: number; looked: number; taken: number; swaps: string[] };
}

/** A picture with what is counted on it: its drawn lines, and its size against the screen. */
interface Drawn {
  lines: RailMeasure;
  /** How many times too large for the screen the picture is: 1 when it fits. */
  over: number;
}

/**
 * Whether one picture (b) is no worse than another (a) in any respect, and better in one: its
 * drawn lines cross and bend no more and are no longer, its flow leads no further to the left or
 * upwards (a node's pitch is not seen), and it is no larger against the screen.
 *
 * Short lines come first: for each `bendFor` of their length that the lines get shorter by, one
 * more bend is let pass (0: none).
 */
function drawnBetter(b: Drawn, a: Drawn, bendFor: number, slack: number): boolean {
  const lb = b.lines;
  const la = a.lines;
  const shorter = la.railLen > 0 ? 1 - lb.railLen / la.railLen : 0;
  const bends = bendFor > 0 && shorter > 0 ? Math.floor(shorter / bendFor + 1e-9) : 0;
  if (lb.crossings > la.crossings || lb.railBends > la.railBends + bends) return false;
  // with the places where a bundle of lines is crossed: a hundredth more is not seen, as for length
  if (lb.crossings + lb.sharedCrossings > (la.crossings + la.sharedCrossings) * (1 + slack / 10))
    return false;
  if (lb.railLen > la.railLen * 1.01) return false;
  // against the natural way, and against the screen: a tenth more is not seen, nor a node's pitch
  const against = la.flowAgainst ?? 0;
  const pitch = NW + DEFAULT_FLOW_PARAMS.gapFlowX;
  if ((lb.flowAgainst ?? 0) > against + Math.max(pitch, slack * against)) return false;
  if (b.over > a.over * (1 + Math.max(0.05, slack))) return false;
  return (
    lb.crossings < la.crossings || lb.railBends < la.railBends || lb.railLen < la.railLen * 0.99
  );
}

type Place = Layout['nodes'][string];

/**
 * Swaps two nodes of one group where the drawn lines are better for it (`polish`). The places are
 * the rectangles of the nodes as laid out; two places of one group and size are tried in turn,
 * neighbours on one line first, each set in the order the places stand in the picture, so that
 * the order in which the nodes are written plays no part. In groups drawn alike, the nodes that
 * stand for the two are swapped as well; a node of a group that follows another is never moved on
 * its own, nor is a node on a border. No swap turns a line to point left.
 */
function polishOrder(
  doc: DavDocument,
  prm: FlowParams,
  layout: Layout,
  drawn: (layout: Layout) => Drawn,
  glance?: (layout: Layout, moved: readonly string[]) => Drawn,
  sharedModel?: Model,
): { layout: Layout; drawn: Drawn; tried: number; looked: number; taken: number; swaps: string[] } {
  const swaps: string[] = [];
  const start = drawn(layout);
  const model = sharedModel ?? buildModel(doc, prm);
  const twinsOf = new Map<string, string[]>();
  const following = new Set<string>();
  for (const pair of model.twinPairs) {
    for (const [a, b] of pair.nodes) {
      const ia = model.ids[a] as string;
      const ib = model.ids[b] as string;
      twinsOf.set(ia, [...(twinsOf.get(ia) ?? []), ib]);
      following.add(ib);
    }
  }
  const connections = synthesizedConnections(doc);
  const railsAt = new Map<string, number>();
  for (const c of connections) {
    railsAt.set(c.from, (railsAt.get(c.from) ?? 0) + 1);
    railsAt.set(c.to, (railsAt.get(c.to) ?? 0) + 1);
  }
  // A node hidden in the overview shows in a step, with its lines: the overview does not show
  // what a swap does to them, so a node with a line to such a node is not moved.
  const hidden = new Set(doc.nodes.filter((n) => !n.visible).map((n) => n.id));
  const nearHidden = new Set<string>();
  for (const c of connections) {
    if (hidden.has(c.from)) nearHidden.add(c.to);
    if (hidden.has(c.to)) nearHidden.add(c.from);
  }
  const byGroup = new Map<string, string[]>();
  for (const n of doc.nodes) {
    if (!layout.nodes[n.id] || n.mount === 'border' || following.has(n.id)) continue;
    if (hidden.has(n.id) || nearHidden.has(n.id)) continue;
    const g = n.parentId ?? '';
    byGroup.set(g, [...(byGroup.get(g) ?? []), n.id]);
  }
  const places: Place[] = [];
  const holder: string[] = [];
  const pairs: Array<{ a: number; b: number; key: number[] }> = [];
  for (const [g, ids] of byGroup) {
    const frame = g === '' ? undefined : layout.groups[g];
    const first = places.length;
    for (const id of ids) {
      places.push({ ...(layout.nodes[id] as Place) });
      holder.push(id);
    }
    for (let i = first; i < places.length; i++) {
      for (let j = i + 1; j < places.length; j++) {
        const pi = places[i] as Place;
        const pj = places[j] as Place;
        if (pi.width !== pj.width || pi.height !== pj.height) continue;
        const upright = Math.abs(pi.x - pj.x) < 0.5;
        const level = Math.abs(pi.y - pj.y) < 0.5;
        let near = upright || level;
        for (let k = first; near && k < places.length; k++) {
          const pk = places[k] as Place;
          if (k === i || k === j) continue;
          if (
            upright &&
            Math.abs(pk.x - pi.x) < 0.5 &&
            pk.y > Math.min(pi.y, pj.y) &&
            pk.y < Math.max(pi.y, pj.y)
          )
            near = false;
          if (
            level &&
            Math.abs(pk.y - pi.y) < 0.5 &&
            pk.x > Math.min(pi.x, pj.x) &&
            pk.x < Math.max(pi.x, pj.x)
          )
            near = false;
        }
        pairs.push({
          a: i,
          b: j,
          key: [
            near ? 0 : 1,
            frame?.y ?? 0,
            frame?.x ?? 0,
            Math.min(pi.y, pj.y),
            Math.min(pi.x, pj.x),
            Math.max(pi.y, pj.y),
            Math.max(pi.x, pj.x),
          ],
        });
      }
    }
  }
  pairs.sort((p, q) => {
    for (let k = 0; k < p.key.length; k++) {
      const d = (p.key[k] as number) - (q.key[k] as number);
      if (d !== 0) return d;
    }
    return 0;
  });
  /** The layout with a and b swapped, and the nodes that stand for them in groups drawn alike. */
  const swapped = (from: Layout, a: string, b: string): Layout | undefined => {
    const ta = twinsOf.get(a) ?? [];
    const tb = twinsOf.get(b) ?? [];
    if (ta.length !== tb.length) return undefined;
    const nodes = { ...from.nodes };
    const swap = (x: string, y: string): boolean => {
      const rx = nodes[x];
      const ry = nodes[y];
      if (!rx || !ry || rx.width !== ry.width || rx.height !== ry.height) return false;
      nodes[x] = { ...ry };
      nodes[y] = { ...rx };
      return true;
    };
    if (!swap(a, b) || !ta.every((x, k) => swap(x, tb[k] as string))) return undefined;
    return { nodes, groups: from.groups };
  };
  // A swap is kept where its lines are better, the flow and the static lines lead no further
  // against their way, and no face of a node gets its rails closer together.
  const better = (d: Drawn, cur: Drawn): boolean =>
    drawnBetter(d, cur, prm.bendFor, prm.unseen) &&
    (d.lines.flowAgainst ?? 0) <= (cur.lines.flowAgainst ?? 0) * 1.01 + 1 &&
    (d.lines.crowdedEnds ?? 0) <= (cur.lines.crowdedEnds ?? 0);
  // Nor does a swap put the end of a line of the flow, or of a static line, in a column to the left
  // of its start: that line would point back against the flow. An end above its start may still
  // follow the flow, up and then on to the right.
  const linesByNode = new Map<string, Array<readonly [string, string]>>();
  for (const e of model.edges) {
    if (e.kind === 1) continue;
    const pair = [model.ids[e.u] as string, model.ids[e.v] as string] as const;
    let lu = linesByNode.get(pair[0]);
    if (!lu) {
      lu = [];
      linesByNode.set(pair[0], lu);
    }
    lu.push(pair);
    let lv = linesByNode.get(pair[1]);
    if (!lv) {
      lv = [];
      linesByNode.set(pair[1], lv);
    }
    lv.push(pair);
  }
  const ahead = (l: Layout, from: string, to: string): boolean => {
    const a = l.nodes[from] ?? l.groups[from];
    const b = l.nodes[to] ?? l.groups[to];
    if (!a || !b) return true;
    const dx = b.x + b.width / 2 - (a.x + a.width / 2);
    return dx * 2 > -Math.min(a.width, b.width);
  };
  const inOrder = (was: Layout, now: Layout, moved: readonly string[]): boolean => {
    for (let i = 0; i < moved.length; i++) {
      const inc = linesByNode.get(moved[i] as string);
      if (!inc) continue;
      for (let j = 0; j < inc.length; j++) {
        const [u, v] = inc[j] as readonly [string, string];
        if (ahead(was, u, v) && !ahead(now, u, v)) return false;
      }
    }
    return true;
  };
  // What a glance at a swap promises against the picture drawn in full: crossings first, those
  // of rails that share a station next, then bends, then length. A glance that shows no more
  // crossings and no more bends than that picture is drawn in full first.
  const score = (d: Drawn): number =>
    4 * d.lines.crossings + 2 * d.lines.sharedCrossings + d.lines.railBends + 0.1 * d.lines.railLen;
  const sure = (d: Drawn, cur: Drawn): boolean => {
    const shorter = cur.lines.railLen > 0 ? 1 - d.lines.railLen / cur.lines.railLen : 0;
    const bends = prm.bendFor > 0 && shorter > 0 ? Math.floor(shorter / prm.bendFor + 1e-9) : 0;
    return (
      d.lines.crossings <= cur.lines.crossings && d.lines.railBends <= cur.lines.railBends + bends
    );
  };
  // The work allowed, counted in rails routed: a full drawing routes every rail about three
  // times over; a glance routes the rails at the nodes that move, and spreads all of them.
  const rails = Math.max(1, connections.length);
  const fullWork = 3 * rails;
  let work = prm.polish * fullWork;
  let cur = { layout, drawn: start };
  let tried = 0;
  let looked = 0;
  let taken = 0;
  for (let round = 0; round < 2 && work > 0; round++) {
    // Each swap is glanced at against the current picture; the most promising are drawn first.
    cur.drawn.lines.pin?.();
    const tangled = cur.drawn.lines.tangled;
    const seen: Array<{
      p: (typeof pairs)[number];
      a: string;
      b: string;
      moved: string[];
      gain: number;
      sure: boolean;
    }> = [];
    // the two whose rails cross each other most often first; then the order of the places
    const knot = (p: (typeof pairs)[number]): number => {
      const a = holder[p.a] as string;
      const b = holder[p.b] as string;
      return tangled?.get(a < b ? `${a}|${b}` : `${b}|${a}`) ?? 0;
    };
    const order = pairs.map((p) => ({ p, knot: knot(p) })).sort((x, y) => y.knot - x.knot);
    // glances may take this much of the work: the rest is kept for drawing in full
    const glanceUntil = work * 0.4;
    for (const { p, knot: crossed } of order) {
      // only two nodes whose rails cross each other
      if (work <= glanceUntil || crossed === 0) break;
      const a = holder[p.a] as string;
      const b = holder[p.b] as string;
      const next = swapped(cur.layout, a, b);
      if (!next) continue;
      const moved = [a, b, ...(twinsOf.get(a) ?? []), ...(twinsOf.get(b) ?? [])];
      if (!inOrder(cur.layout, next, moved)) continue;
      if (!glance) {
        seen.push({ p, a, b, moved, gain: 0, sure: true });
        continue;
      }
      work -= moved.reduce((sum, id) => sum + (railsAt.get(id) ?? 0), 0) + rails / 8;
      looked++;
      const now = glance(next, moved);
      const gain = score(cur.drawn) - score(now);
      if (gain <= 1e-9) continue;
      if ((now.lines.flowAgainst ?? 0) > (cur.drawn.lines.flowAgainst ?? 0) * 1.01 + 1) continue;
      seen.push({ p, a, b, moved, gain, sure: sure(now, cur.drawn) });
    }
    // the sort keeps the order of the places among equal promises
    seen.sort((x, y) => Number(y.sure) - Number(x.sure) || y.gain - x.gain);
    const touched = new Set<string>();
    let any = false;
    for (const s of seen) {
      if (work <= 0) break;
      // a glance at a picture that has changed since is looked at again in the next round
      if (s.moved.some((id) => touched.has(id))) continue;
      // a swap kept since may have moved the other end of a line
      const next = swapped(cur.layout, s.a, s.b);
      if (!next || !inOrder(cur.layout, next, s.moved)) continue;
      work -= fullWork;
      tried++;
      const d = drawn(next);
      if (!better(d, cur.drawn)) continue;
      cur = { layout: next, drawn: d };
      holder[s.p.a] = s.b;
      holder[s.p.b] = s.a;
      for (const id of s.moved) touched.add(id);
      taken++;
      swaps.push(s.a < s.b ? `${s.a}|${s.b}` : `${s.b}|${s.a}`);
      any = true;
    }
    if (!any) break;
  }
  return { layout: cur.layout, drawn: cur.drawn, tried, looked, taken, swaps };
}

/**
 * Lays the diagram out for its lines alone. Only where that picture does not fit the screen is it
 * laid out again with boxes folded into rows, read like the lines of a text, wherever a box or the
 * whole then fits better. The folded picture is taken if it fits the screen better.
 *
 * Where sibling groups are copies of one another at the same stage of the flow, the diagram is
 * laid out a second time with the copies one above the other; where groups drawn alike share a
 * box, with that box between them. The lines of each picture are drawn, and another picture is
 * taken only if its lines are no worse in any respect and better in one.
 */
export function computeFlowLayout(
  doc: DavDocument,
  params: Partial<FlowParams> = {},
  stats?: FlowLayoutStats,
): Layout {
  const prm = { ...DEFAULT_FLOW_PARAMS, ...params };
  const model = buildModel(doc, prm);
  const over = (layout: Layout): number => {
    let x0 = Number.POSITIVE_INFINITY;
    let y0 = Number.POSITIVE_INFINITY;
    let x1 = Number.NEGATIVE_INFINITY;
    let y1 = Number.NEGATIVE_INFINITY;
    for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
      x0 = Math.min(x0, r.x);
      y0 = Math.min(y0, r.y);
      x1 = Math.max(x1, r.x + r.width);
      y1 = Math.max(y1, r.y + r.height);
    }
    return x1 < x0 ? 1 : Math.max(1, (x1 - x0) / prm.fitW, (y1 - y0) / prm.fitH);
  };
  const arrange = (p: FlowParams, into: FlowLayoutStats, others?: Tried[]): Layout => {
    const plainOthers: Tried[] = [];
    const plain = layoutOnce(doc, { ...p, fold: 0 }, into, others ? plainOthers : undefined, model);
    // Nothing to fold: no box holds a single line that is too large for the screen.
    if (p.fold <= 0 || over(plain) <= 1 + 1e-6 || (into.lines ?? 0) === 0) {
      others?.push(...plainOthers);
      return plain;
    }
    const folded: FlowLayoutStats = {};
    const foldedOthers: Tried[] = [];
    const fitted = layoutOnce(doc, p, folded, others ? foldedOthers : undefined, model);
    if (over(fitted) >= over(plain) - 1e-6) {
      others?.push(...plainOthers);
      return plain;
    }
    Object.assign(into, folded);
    others?.push(...foldedOthers);
    return fitted;
  };
  const give = (layout: Layout, from: FlowLayoutStats): Layout => {
    if (stats) Object.assign(stats, from);
    return layout;
  };
  const compare =
    (prm.peerCost > 0 && prm.usePeers <= 0) ||
    (prm.shared > 0 && prm.useShared <= 0) ||
    prm.likeLate > 0;
  const draw = compare || prm.polish > 0 ? getRailEvaluator() : undefined;
  const firstStats: FlowLayoutStats = {};
  const tried: Tried[] = [];
  const first = arrange(prm, firstStats, draw ? tried : undefined);
  const seen = new Set([JSON.stringify(first)]);
  const others = tried.filter((t) => {
    const text = JSON.stringify(t.layout);
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
  if (!draw || (others.length === 0 && prm.polish <= 0)) return give(first, firstStats);
  const count = (d: Drawn): Counted => ({
    crossings: d.lines.crossings,
    sharedCrossings: d.lines.sharedCrossings,
    bends: d.lines.railBends,
    length: d.lines.railLen,
    against: d.lines.flowAgainst ?? 0,
    over: d.over,
  });
  let best: { layout: Layout; stats: FlowLayoutStats; drawn?: Drawn } = {
    layout: first,
    stats: firstStats,
  };
  let judged: NonNullable<FlowLayoutStats['judged']> | undefined;
  if (others.length > 0) {
    const flow: Array<readonly [string, string]> = [];
    for (const e of model.edges) {
      if (e.kind === 0) flow.push([model.ids[e.u] as string, model.ids[e.v] as string]);
    }
    const drawn = (layout: Layout): Drawn => ({
      lines: draw(doc, layout, flow),
      over: over(layout),
    });
    const firstDrawn = drawn(first);
    best = { layout: first, stats: firstStats, drawn: firstDrawn };
    judged = { first: count(firstDrawn), tried: [] };
    for (const t of others) {
      const d = drawn(t.layout);
      const taken = drawnBetter(d, best.drawn as Drawn, prm.bendFor, prm.unseen);
      judged.tried.push({ what: t.what, box: t.box, counted: count(d), taken });
      if (taken) best = { layout: t.layout, stats: { ...firstStats, ...t.stats }, drawn: d };
    }
  }
  let polished: FlowLayoutStats['polished'];
  if (prm.polish > 0) {
    // the static lines are held to their way as well; a way back may run back
    const kept: Array<readonly [string, string]> = [];
    for (const e of model.edges) {
      if (e.kind !== 1) kept.push([model.ids[e.u] as string, model.ids[e.v] as string]);
    }
    const quick = getQuickRailEvaluator();
    // the picture taken was drawn before the others: it is not drawn again
    best.drawn?.lines.pin?.();
    const p = polishOrder(
      doc,
      prm,
      best.layout,
      (layout: Layout): Drawn => ({
        lines: draw(doc, layout, kept),
        over: over(layout),
      }),
      quick
        ? (layout: Layout, moved: readonly string[]): Drawn => ({
            lines: quick(doc, layout, moved, kept),
            over: over(layout),
          })
        : undefined,
      model,
    );
    best = { ...best, layout: p.layout, drawn: p.drawn };
    polished = { tried: p.tried, looked: p.looked, taken: p.taken, swaps: p.swaps };
  }
  best.drawn?.lines.pin?.();
  return give(best.layout, {
    ...best.stats,
    ...(judged ? { judged } : {}),
    ...(polished ? { polished } : {}),
  });
}

/** The same diagram laid out another way, to be compared on its drawn lines. */
interface Tried {
  what: 'stacked' | 'shared' | 'late';
  /** The shared box that was stood between its groups; empty for copies one above the other. */
  box: string;
  layout: Layout;
  stats: FlowLayoutStats;
}

function layoutOnce(
  doc: DavDocument,
  prm: FlowParams,
  stats?: FlowLayoutStats,
  others?: Tried[],
  sharedModel?: Model,
): Layout {
  const model = sharedModel ?? buildModel(doc, prm);
  const own: FlowLayoutStats = {};
  const layout = layoutWith(doc, prm, false, own, others, model);
  if (stats) Object.assign(stats, own);
  if (others && prm.likeLate > 0 && (own.alike ?? 0) > 0) {
    // Groups written `like`: the rule is also applied to the arrangement found for the lines alone.
    const lateStats: FlowLayoutStats = {};
    const more: Tried[] = [];
    const late = layoutWith(doc, prm, true, lateStats, more, model);
    const sides = lateStats.mountSides;
    others.unshift({
      what: 'late',
      box: '',
      layout: late,
      stats: sides ? { mountSides: sides } : {},
    });
    others.push(...more);
  }
  return layout;
}

/**
 * Lays the diagram out once. With `lineFirst`, groups written `like` are first arranged for the
 * lines alone, and the rule that they stand one above the other is applied to that arrangement.
 */
function layoutWith(
  doc: DavDocument,
  prm: FlowParams,
  lineFirst: boolean,
  stats?: FlowLayoutStats,
  others?: Tried[],
  sharedModel?: Model,
): Layout {
  const model = sharedModel ?? buildModel(doc, prm);
  // its own values: they are switched while the second picture is made
  const eng = new Engine(model, { ...prm });
  const names = ['left', 'right', 'top', 'bottom'] as const;
  /** The sides of the nodes on borders: those of the diagram as they were then, the rest as they are now. */
  const sides = (then: Int8Array): Map<string, (typeof names)[number]> => {
    const map = new Map<string, (typeof names)[number]>();
    for (let k = 1; k < model.n; k++) {
      let top = k;
      while ((model.parent[top] as number) > 0) top = model.parent[top] as number;
      const side = (eng.piece[top] === 0 ? then[k] : eng.pinSide[k]) as number;
      if (side >= 0) map.set(model.ids[k] as string, names[side] as (typeof names)[number]);
    }
    return map;
  };
  const late = lineFirst && eng.alike.length > 0;
  /** Arranges with `first`, then, where groups are written `like`, applies that rule to the arrangement. */
  const settle = (first: () => void): void => {
    if (late) eng.prm.likeOff = 1;
    first();
    if (!late) return;
    eng.prm.likeOff = 0;
    eng.improveAll(0);
  };
  if (late) eng.prm.likeOff = 1;
  eng.arrangeAll();
  eng.prm.likeOff = 0;
  // The diagram is the first piece with lines. Every other piece is laid out on its own and put in
  // rows below, so that adding one moves nothing else.
  const mainFirst = eng.pieceLined[0] === true;
  let main: Layout = { nodes: rectRecord(), groups: rectRecord() };
  let mainSides = eng.pinSide.slice();
  const again: Array<{ what: Tried['what']; box: string; layout: Layout; sides: Int8Array }> = [];
  if (mainFirst) {
    settle(() => eng.improveAll(0));
    main = eng.finish();
    mainSides = eng.pinSide.slice();
    const stack = prm.peerCost > 0 && prm.usePeers <= 0 && eng.copies.length > 0;
    const share = prm.shared > 0 && prm.useShared <= 0 && eng.sharedBoxes.length > 0;
    if (others && (stack || share)) {
      // The same picture laid out another way, and what follows from that.
      const back = eng.keep();
      const lay = (what: Tried['what'], peers: number, shared: number): void => {
        eng.prm.usePeers = peers;
        eng.prm.useShared = shared;
        if (shared > 0) eng.flatten(eng.sharedBoxes[shared - 1]?.box ?? 0);
        eng.improveAll(0);
        const box = shared > 0 ? (model.ids[eng.sharedBoxes[shared - 1]?.box ?? 0] ?? '') : '';
        again.push({ what, box, layout: eng.finish(), sides: eng.pinSide.slice() });
        eng.prm.usePeers = 0;
        eng.prm.useShared = 0;
        back();
      };
      if (stack) lay('stacked', 1, 0);
      if (share) for (let k = 1; k <= eng.sharedBoxes.length; k++) lay('shared', 0, k);
    }
  }
  const parts: Layout[] = [];
  for (let i = mainFirst ? 1 : 0; i < eng.pieces.length; i++) {
    eng.usePiece(i);
    settle(() => {
      eng.arrangeRoot();
      eng.improveAll(0);
    });
    parts.push(eng.finish());
  }
  /** Puts the other pieces in rows below the diagram. */
  const whole = (layout: Layout): Layout => {
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
      minX = Math.min(minX, r.x);
      maxX = Math.max(maxX, r.x + r.width);
      maxY = Math.max(maxY, r.y + r.height);
    }
    const empty = minX === Number.POSITIVE_INFINITY;
    const gapAcross = 80;
    const gapDown = 44;
    const startX = empty ? ORIGIN.x : minX;
    let rowBaseY = empty ? ORIGIN.y : maxY + gapDown;
    const rowLimit = empty ? 1800 : Math.max(1800, maxX - minX);
    let x = startX;
    let rowBottom = rowBaseY;
    for (const part of parts) {
      let w = 0;
      let h = 0;
      for (const r of [...Object.values(part.nodes), ...Object.values(part.groups)]) {
        w = Math.max(w, r.x + r.width - ORIGIN.x);
        h = Math.max(h, r.y + r.height - ORIGIN.y);
      }
      if (x > startX && x + w > startX + rowLimit) {
        x = startX;
        rowBaseY = rowBottom + gapDown;
        rowBottom = rowBaseY;
      }
      const dx = x - ORIGIN.x;
      const dy = rowBaseY - ORIGIN.y;
      for (const [id, r] of Object.entries(part.nodes))
        layout.nodes[id] = { ...r, x: r.x + dx, y: r.y + dy };
      for (const [id, r] of Object.entries(part.groups))
        layout.groups[id] = { ...r, x: r.x + dx, y: r.y + dy };
      rowBottom = Math.max(rowBottom, rowBaseY + h);
      x += w + gapAcross;
    }
    return layout;
  };
  for (const t of again)
    others?.push({
      what: t.what,
      box: t.box,
      layout: whole(t.layout),
      stats: { mountSides: sides(t.sides) },
    });
  const layout = whole(main);
  if (stats) {
    stats.evals = eng.evals;
    stats.lines = eng.lines;
    stats.copies = eng.copies.length;
    stats.shared = eng.sharedBoxes.length;
    stats.alike = eng.alike.length;
    stats.mountSides = sides(mainSides);
  }
  return layout;
}
