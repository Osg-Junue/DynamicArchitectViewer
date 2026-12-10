/**
 * Groups drawn alike, as the search sees them.
 *
 * Two kinds of groups are drawn alike: those written `like` one another (`group b like a`), and
 * sibling groups that are found to be built exactly alike (twins). In both, one group leads and
 * the others follow: the search arranges the leader, and each follower takes the arrangement of
 * its leader, child for child (`Engine.reindex`, `Engine.finish`).
 *
 * The words used here:
 * - class: the groups written `like` one another, straight or by way of others (`likeGroups.ts`);
 * - slot: one place of a class, which each member fills with a part of its own or leaves empty;
 * - empty place (phantom): the box kept in a member for a slot that it leaves empty;
 * - kin: the boxes that stand in the same slot. A group that is written `like` another and also
 *   holds groups written `like` one another belongs to two classes, which makes kin across both;
 * - leader and follower: the member of a class with the most parts of its own leads the others;
 *   of twins, the one the flow reaches first;
 * - written: a pair that comes from a `like`, as against a pair of twins.
 */
import type { DavDocument, NodeMount } from '../../model/types';
import {
  contentsAlike,
  type LikeClass,
  resolveLikeClasses,
  type TemplateGroupSlot,
} from '../likeGroups';

/** A group that takes the arrangement of its leader, and which child of the leader goes where. */
export interface Follower {
  target: number;
  map: Map<number, number>;
  written: boolean;
}

/** Two groups drawn alike, with the nodes that correspond. */
export interface TwinPair {
  a: number;
  b: number;
  nodes: Array<[number, number]>;
  siblings: boolean;
  written: boolean;
}

/** An empty place kept in a group written `like` another that has a part this one lacks. */
export interface PhantomSpec {
  id: string;
  group: boolean;
  parentId: string;
  icon: string;
  mount?: NodeMount;
}

/** A member of a class and the member that leads it, by the identifiers of the document. */
export interface LikeLink {
  leader: string;
  follower: string;
  /** For each group of the leader: the follower's group and which child goes where. */
  boxes: Array<{ a: string; b: string; kids: Array<[string, string]> }>;
  nodes: Array<[string, string]>;
}

/** What the likes of a document ask of the model, before its boxes are numbered. */
export interface LikePlaces {
  phantomSpecs: PhantomSpec[];
  likeLinks: LikeLink[];
  /** The kin of a box, as one of them; the box itself where it has none. */
  kinOf: (id: string) => string;
}

/** The boxes of the model, as far as the groups drawn alike need them. */
export interface Boxes {
  n: number;
  ids: readonly string[];
  index: ReadonlyMap<string, number>;
  isGroup: Uint8Array;
  parent: Int32Array;
  kids: readonly number[][];
  phantom: Uint8Array;
  mounted: Uint8Array;
  iconOf: readonly string[];
  /** The order in which the flow first touches each box. */
  flowIdx: Float64Array;
}

/** Which groups lead and which follow. */
export interface Alike {
  /** For a box that leads others built the same way: each follower and which child goes where. */
  followers: Map<number, Follower[]>;
  isFollower: Uint8Array;
  /** 1 for a group that participates in an explicit `like` relationship. */
  inLike: Uint8Array;
  twinPairs: TwinPair[];
}

/** The room that groups drawn alike share. */
export interface Room {
  titleEnd: Float64Array;
  minW: Float64Array;
  loop: Float64Array;
  labelNeed: Map<number, number>;
  /** Pairs of boxes that keep the gap of a line between them (`Model.linked`, `Model.boxLinked`). */
  linked: Set<number>;
  boxLinked: Set<number>;
}

/** The boxes that stand in the same slot, kept as sets that grow together. */
interface Kin {
  /** The kin of a box, as one of them; the box itself where it has none. */
  of(id: string): string;
  /** Makes `other` and its kin the kin of `first`. */
  join(first: string, other: string): void;
  /** Every box that has kin, in the order they were joined. */
  ids(): Iterable<string>;
}

function newKin(): Kin {
  const kin = new Map<string, string>();
  const of = (id: string): string => {
    let root = id;
    for (let up = kin.get(root); up !== undefined && up !== root; up = kin.get(root)) root = up;
    for (let x = id; x !== root; ) {
      const up = kin.get(x) as string;
      kin.set(x, root);
      x = up;
    }
    return root;
  };
  const join = (first: string, other: string): void => {
    const a = of(first);
    const b = of(other);
    kin.set(a, a);
    kin.set(b, a);
  };
  return { of, join, ids: () => kin.keys() };
}

/**
 * The empty places the likes of `doc` ask for, the pairs of leader and follower, and the kin.
 * `boxCount` is the number of boxes the document declares, the root included.
 */
export function likePlaces(doc: DavDocument, boxCount: number): LikePlaces {
  const phantomSpecs: PhantomSpec[] = [];
  const likeLinks: LikeLink[] = [];
  const kin = newKin();
  const placed = new Map<string, PhantomSpec[]>();
  let held: Map<string, Map<string, number>> | undefined;
  /** The most nodes of each icon any of `ids` holds, at any depth. */
  const contents = (ids: Iterable<string>): Map<string, number> => {
    held ??= nodesHeld(doc);
    const out = new Map<string, number>();
    for (const id of ids) {
      for (const [icon, count] of held.get(id) ?? []) {
        if (count > (out.get(icon) ?? 0)) out.set(icon, count);
      }
    }
    return out;
  };
  /** The groups of a box's kin, itself included. */
  const kinOf = (id: string): string[] => {
    const root = kin.of(id);
    return [id, ...[...kin.ids()].filter((x) => x !== id && kin.of(x) === root)];
  };
  const classes = resolveLikeClasses(doc);
  // The groups of each slot are kin before any class keeps an empty place: a place is taken by
  // what the kin of a slot hold, which a class placed earlier must not read half joined.
  for (const cls of classes) joinSlots(cls.mapping.rootSlot, kin);
  for (const cls of classes) {
    placesOfClass(cls, phantomSpecs, placed, likeLinks, kin, (place, groups) =>
      contentsAlike(contents(kinOf(place)), contents(groups.flatMap(kinOf))),
    );
  }
  if (likeLinks.length > 0) {
    completeKin(doc, boxCount, phantomSpecs, kin, (a, b) =>
      contentsAlike(contents(kinOf(a)), contents(kinOf(b))),
    );
  }
  return { phantomSpecs, likeLinks, kinOf: kin.of };
}

/** Makes the groups that stand in each slot of a class kin, at every depth. */
function joinSlots(slot: TemplateGroupSlot, kin: Kin): void {
  let first: string | undefined;
  for (const id of slot.memberGroups.values()) {
    if (first === undefined) first = id;
    else kin.join(first, id);
  }
  for (const cs of slot.childGroupSlots) joinSlots(cs, kin);
}

/** The nodes each group holds at any depth, counted by icon. */
function nodesHeld(doc: DavDocument): Map<string, Map<string, number>> {
  const parentOf = new Map(doc.groups.map((g) => [g.id, g.parentId]));
  const held = new Map<string, Map<string, number>>();
  for (const nd of doc.nodes) {
    const icon = nd.icon.toLowerCase();
    // A document written with one id twice can make a circle of parents: it is walked once round.
    for (
      let g = nd.parentId, up = 0;
      g !== undefined && up <= parentOf.size;
      g = parentOf.get(g), up++
    ) {
      let counts = held.get(g);
      if (!counts) {
        counts = new Map();
        held.set(g, counts);
      }
      counts.set(icon, (counts.get(icon) ?? 0) + 1);
    }
  }
  return held;
}

/** How alike two boxes are by the nodes they hold (`contentsAlike`). */
type AlikeInside = ReturnType<typeof contentsAlike>;

/**
 * Which of `m` places each of `n` slots takes (its index, or -1 for none), by the rule `like`
 * pairs subgroups by (`contentsAlike`), all slots at once: the most alike slot and place first,
 * then the most alike of those left, and none apart; the first of equals. A place goes to the slot
 * most alike to it, not to the first one that may take it.
 */
function matchPlaces(
  n: number,
  m: number,
  alike: (slot: number, place: number) => AlikeInside,
): number[] {
  const pairs: Array<[score: number, slot: number, place: number]> = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) {
      const { score, apart } = alike(i, j);
      if (!apart) pairs.push([score, i, j]);
    }
  }
  pairs.sort((p, q) => q[0] - p[0] || p[1] - q[1] || p[2] - q[2]);
  const pick = new Array<number>(n).fill(-1);
  const used = new Set<number>();
  for (const [, i, j] of pairs) {
    if (pick[i] !== -1 || used.has(j)) continue;
    pick[i] = j;
    used.add(j);
  }
  return pick;
}

/**
 * One class: an empty place in each member for every slot it leaves empty, the boxes of each
 * slot made kin, and a link from the leader to each other member.
 *
 * A group can be a member of two classes: written `like` a sibling, inside a group written `like`
 * another. Where both leave a part of the same kind empty in it, it is one empty place: the class
 * placed later takes the place the earlier one keeps there (`placed`, by the box that holds it),
 * and so makes the parts of both classes that stand in it kin. Two places would be two parts, and
 * every kin of the group would keep room for both. The places of groups are taken by contents
 * (`alike`, `matchPlaces`): the subgroups a member lacks share the places kept in it, each to the
 * slot whose groups are most alike inside to the kin of the place, whichever comes first.
 */
function placesOfClass(
  cls: LikeClass,
  phantomSpecs: PhantomSpec[],
  placed: Map<string, PhantomSpec[]>,
  likeLinks: LikeLink[],
  kin: Kin,
  alike: (place: string, groups: readonly string[]) => AlikeInside,
): void {
  const members = cls.members;
  const groupOf = new Map<string, Map<string, string>>();
  const nodeOf = new Map<string, Map<string, string>>();
  const real = new Map<string, number>(members.map((mem) => [mem, 0]));
  /** The places this class has taken or made. */
  const taken = new Set<string>();
  /** The places kept before in a box that a part of the kind of `spec` may take. */
  const fitting = (spec: PhantomSpec): PhantomSpec[] =>
    (placed.get(spec.parentId) ?? []).filter(
      (p) =>
        !taken.has(p.id) &&
        p.group === spec.group &&
        p.icon === spec.icon &&
        p.mount === spec.mount,
    );
  /** An empty place for `spec`: `earlier`, a place kept before, or a new one. */
  const emptyPlace = (spec: PhantomSpec, earlier: PhantomSpec | undefined): string => {
    const id = earlier?.id ?? spec.id;
    if (!earlier) {
      phantomSpecs.push(spec);
      const here = placed.get(spec.parentId);
      if (here) here.push(spec);
      else placed.set(spec.parentId, [spec]);
    }
    taken.add(id);
    return id;
  };
  const groupSpec = (slot: TemplateGroupSlot, mem: string, parentId: string): PhantomSpec => ({
    id: `\u0000like:${cls.id}:${slot.slotId}:${mem}`,
    group: true,
    parentId,
    icon: '',
  });
  /** For a slot a member leaves empty (`${slotId} ${mem}`), the place kept before it takes. */
  const chosen = new Map<string, PhantomSpec>();
  /**
   * The places kept before in a member's group that the subgroups it lacks take, all at once
   * (`matchPlaces`): a place goes to the slot most alike to it, whichever slot comes first.
   */
  const choose = (slot: TemplateGroupSlot, gm: ReadonlyMap<string, string>): void => {
    for (const mem of members) {
      const lacking = slot.childGroupSlots.filter((cs) => !cs.memberGroups.has(mem));
      if (lacking.length === 0) continue;
      const box = gm.get(mem) as string;
      const places = fitting(groupSpec(slot, mem, box));
      if (places.length === 0) continue;
      const pick = matchPlaces(lacking.length, places.length, (i, j) =>
        alike((places[j] as PhantomSpec).id, [
          ...(lacking[i] as TemplateGroupSlot).memberGroups.values(),
        ]),
      );
      pick.forEach((j, i) => {
        if (j >= 0) {
          chosen.set(
            `${(lacking[i] as TemplateGroupSlot).slotId} ${mem}`,
            places[j] as PhantomSpec,
          );
        }
      });
    }
  };
  const visit = (slot: TemplateGroupSlot, parentSlot: TemplateGroupSlot | undefined): void => {
    const gm = new Map<string, string>();
    for (const mem of members) {
      let id = slot.memberGroups.get(mem);
      if (id === undefined) {
        const parentId = parentSlot
          ? ((groupOf.get(parentSlot.slotId) as Map<string, string>).get(mem) as string)
          : mem;
        id = emptyPlace(groupSpec(slot, mem, parentId), chosen.get(`${slot.slotId} ${mem}`));
      }
      gm.set(mem, id);
      kin.join(gm.get(members[0] as string) as string, id);
    }
    groupOf.set(slot.slotId, gm);
    choose(slot, gm);
    for (const ns of slot.nodeSlots) {
      const nm = new Map<string, string>();
      for (const mem of members) {
        let id = ns.memberNodes.get(mem);
        if (id === undefined) {
          const spec: PhantomSpec = {
            id: `\u0000like:${cls.id}:${ns.slotId}:${mem}`,
            group: false,
            parentId: gm.get(mem) as string,
            icon: ns.icon,
            ...(ns.mount ? { mount: ns.mount } : {}),
          };
          id = emptyPlace(spec, fitting(spec)[0]);
        } else {
          real.set(mem, (real.get(mem) as number) + 1);
        }
        nm.set(mem, id);
        kin.join(nm.get(members[0] as string) as string, id);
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

/**
 * Groups that are kin hold kin. A group written `like` another, and a group inside one that is
 * drawn like another, belong to two classes at once: where one of them has a part that its kin
 * lack, an empty place is kept in each of the others, so that every one can be drawn like the rest.
 */
function completeKin(
  doc: DavDocument,
  boxCount: number,
  phantomSpecs: PhantomSpec[],
  kin: Kin,
  alike: (a: string, b: string) => AlikeInside,
): void {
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
  for (const id of kin.ids()) {
    if (!info.get(id)?.group) continue;
    const root = kin.of(id);
    const list = families.get(root);
    if (list) list.push(id);
    else families.set(root, [id]);
  }
  const before = phantomSpecs.length;
  // Kin never hold one another where the document was checked: the bound only keeps a document
  // made by hand from growing without end.
  const most = 8 * (boxCount + before) + 64;
  const queue = [...families.keys()];
  let closed = true;
  const empty = new Set(phantomSpecs.map((ph) => ph.id));
  for (let qi = 0; qi < queue.length && closed; qi++) {
    const members = families.get(queue[qi] as string);
    if (!members || members.length < 2) continue;
    joinApart(members, kidsOfId, info, empty, kin, families, queue, alike);
    // Of each kind of part, as many as the member that holds the most of it: two groups written
    // `like` one another inside a member are two parts of one kind.
    const byKin = (g: string): Map<string, string[]> => {
      const out = new Map<string, string[]>();
      for (const k of kidsOfId.get(g) ?? []) {
        const f = kin.of(k);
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
          empty.add(spec.id);
          addKid(g, spec.id);
          kin.join(sample, spec.id);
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

/** The kind of a part that is a group (`joinApart`). */
const GROUP_PART = '\u0000group';

/**
 * A box of two classes can be given an empty place by each for a part that none of the boxes of
 * the other class holds, as a zone of a region written `like` another, whose sibling is written
 * `like` it: the region's class gives each of the two zones a place, each kin of a part of the
 * other region, and the zones' own class pairs nothing there. The two places stand for one part,
 * but are kin of two parts, and every kin box would keep room for both. So, among the kin boxes
 * `members`, two kinds of part that are the same kind (a node of one icon and mount, or a group),
 * each with an empty place, and of which no box holds both, are made one: each box then holds
 * one, as where one class had paired them. Nodes are made one as they are met. Groups are made one
 * by contents (`alike`), all at once, as `matchPlaces` gives places: of every two not apart, the
 * most alike first, then the most alike of those left; the first met of equals. Met one by one, a
 * group took the first not apart from it, though a later one was more alike to it.
 */
function joinApart(
  members: readonly string[],
  kidsOfId: ReadonlyMap<string, readonly string[]>,
  info: ReadonlyMap<string, { group: boolean; icon: string; mount?: NodeMount }>,
  empty: ReadonlySet<string>,
  kin: Kin,
  families: Map<string, string[]>,
  queue: string[],
  alike: (a: string, b: string) => AlikeInside,
): void {
  /** For each part met, by its kin: the boxes that hold it, and whether one place is empty. */
  const parts = new Map<string, { kind: string; boxes: Set<string>; empty: boolean }>();
  for (const g of members) {
    for (const k of kidsOfId.get(g) ?? []) {
      const f = kin.of(k);
      let part = parts.get(f);
      if (!part) {
        const s = info.get(k);
        const kind = s?.group ? GROUP_PART : `${s?.icon.toLowerCase()}\u0000${s?.mount ?? ''}`;
        part = { kind, boxes: new Set(), empty: false };
        parts.set(f, part);
      }
      part.boxes.add(g);
      if (empty.has(k)) part.empty = true;
    }
  }
  /** A part kept, with every box that holds it or a part made one with it. */
  type Kept = { root: string; boxes: Set<string> };
  const shareBox = (a: Kept, b: Kept): boolean => [...b.boxes].some((x) => a.boxes.has(x));
  /** Makes the part of kin `f`, held by `boxes`, one with `into`. */
  const join = (into: Kept, f: string, boxes: ReadonlySet<string>): void => {
    kin.join(into.root, f);
    for (const b of boxes) into.boxes.add(b);
    // Groups made one are one family of boxes, whose own parts are made alike in turn.
    const absorbed = families.get(f);
    if (absorbed) {
      const list = families.get(into.root);
      if (list) list.push(...absorbed);
      else families.set(into.root, [...absorbed]);
      families.delete(f);
      queue.push(into.root);
    }
  };
  /** The nodes kept, in the order met: each takes in the later ones of its kind it can. */
  const kept: Array<Kept & { kind: string }> = [];
  /** The groups with an empty place, in the order met. */
  const groups: Kept[] = [];
  for (const [f, part] of parts) {
    if (part.kind === GROUP_PART) {
      if (part.empty) groups.push({ root: f, boxes: new Set(part.boxes) });
      continue;
    }
    const into = part.empty
      ? kept.find(
          (k) =>
            k.kind === part.kind &&
            (parts.get(k.root) as { empty: boolean }).empty &&
            ![...part.boxes].some((b) => k.boxes.has(b)),
        )
      : undefined;
    if (into) join(into, f, part.boxes);
    else kept.push({ root: f, kind: part.kind, boxes: new Set(part.boxes) });
  }
  /** Every two groups that no box holds both and that are not apart, by how alike they are. */
  const pairs: Array<[score: number, i: number, j: number]> = [];
  for (let j = 1; j < groups.length; j++) {
    const b = groups[j] as Kept;
    for (let i = 0; i < j; i++) {
      const a = groups[i] as Kept;
      if (shareBox(a, b)) continue;
      const { score, apart } = alike(b.root, a.root);
      if (!apart) pairs.push([score, i, j]);
    }
  }
  // The most alike first; of equals, the two met first.
  pairs.sort((p, q) => q[0] - p[0] || p[2] - q[2] || p[1] - q[1]);
  /** The group each was made one with that was met before it (itself, if none). */
  const head = groups.map((_, i) => i);
  const headOf = (i: number): number => {
    let h = i;
    while (head[h] !== h) h = head[h] as number;
    return h;
  };
  for (const [, i, j] of pairs) {
    const a = headOf(i);
    const b = headOf(j);
    if (a === b) continue;
    const into = groups[Math.min(a, b)] as Kept;
    const from = groups[Math.max(a, b)] as Kept;
    // Each may have been made one with others since: no box may hold both of what they are now.
    if (shareBox(into, from)) continue;
    head[Math.max(a, b)] = Math.min(a, b);
    join(into, from.root, from.boxes);
  }
}

/** A line as the pieces of the diagram need it: the top-level parts holding its two ends. */
interface TopLine {
  lca: number;
  cu: number;
  cv: number;
}

/**
 * Which groups lead and which follow: first the pairs written `like`, each child for child, then
 * the sibling groups found to be built alike that no `like` names. A group follows one leader
 * only, and never one that follows it.
 */
export function arrangeAlike(boxes: Boxes, like: LikePlaces, edges: readonly TopLine[]): Alike {
  const alike: Alike = {
    followers: new Map(),
    isFollower: new Uint8Array(boxes.n),
    inLike: new Uint8Array(boxes.n),
    twinPairs: [],
  };
  followWritten(boxes, like, alike);
  followTwins(boxes, alike, topPieces(boxes.n, boxes.parent, edges, alike.twinPairs));
  return alike;
}

/**
 * The piece each top-level part stands in, as one of its parts: parts joined by lines form one
 * piece, and so do parts that hold groups written `like` one another. `Engine` lays each piece
 * out on its own, so twins found at the top level are twins only within one piece.
 */
export function topPieces(
  n: number,
  parent: Int32Array,
  edges: readonly TopLine[],
  twinPairs: readonly TwinPair[],
): Int32Array {
  const up = new Int32Array(n);
  for (let i = 0; i < n; i++) up[i] = i;
  const find = (x0: number): number => {
    let x = x0;
    while (up[x] !== x) x = up[x] as number;
    return x;
  };
  const join = (x: number, y: number): void => {
    const rx = find(x);
    const ry = find(y);
    if (rx !== ry) up[Math.max(rx, ry)] = Math.min(rx, ry);
  };
  for (const e of edges) {
    if (e.lca !== 0 || e.cu === 0 || e.cv === 0) continue;
    join(e.cu, e.cv);
  }
  const topOf = (b0: number): number => {
    let x = b0;
    while ((parent[x] as number) > 0) x = parent[x] as number;
    return x;
  };
  for (const tp of twinPairs) {
    if (!tp.written) continue;
    const ta = topOf(tp.a);
    const tb = topOf(tp.b);
    if (ta !== tb) join(ta, tb);
  }
  const piece = new Int32Array(n);
  for (let i = 0; i < n; i++) piece[i] = find(i);
  return piece;
}

/** A group of the leader with the follower's group, and which child goes where. */
interface BoxPair {
  a: number;
  b: number;
  map: Map<number, number>;
}

/** The followers that the likes of the document make, link by link. */
function followWritten(boxes: Boxes, like: LikePlaces, alike: Alike): void {
  const { n, ids, index, isGroup, parent, kids } = boxes;
  const { likeLinks, kinOf } = like;
  const { followers, isFollower, inLike, twinPairs } = alike;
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

  /**
   * Each group of the leader with the follower's, child for child: as the class pairs them,
   * then the kin that the class does not name (the empty places kept for another class).
   * Nothing where the two cannot be paired so.
   */
  const pairUp = (
    link: LikeLink,
  ): { pairs: BoxPair[]; nodes: Array<[number, number]> } | undefined => {
    const pairs: BoxPair[] = [];
    const nodes = link.nodes.map(
      ([x, y]) => [index.get(x) as number, index.get(y) as number] as [number, number],
    );
    const todo: BoxPair[] = link.boxes.map((bx) => ({
      a: index.get(bx.a) as number,
      b: index.get(bx.b) as number,
      map: new Map<number, number>(
        bx.kids.map(([ka, kb]) => [index.get(ka) as number, index.get(kb) as number]),
      ),
    }));
    let whole = true;
    for (let ti = 0; ti < todo.length && whole; ti++) {
      const { a, b, map } = todo[ti] as BoxPair;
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
      pairs.push({ a, b, map });
    }
    return whole ? { pairs, nodes } : undefined;
  };

  /**
   * A group follows one leader only, and never one that follows it. Where a group of the
   * follower already follows another, that lead moves to the leader's side: the leader then
   * holds the like, and the follower takes it with the rest.
   */
  const moveLeads = (pairs: readonly BoxPair[]): void => {
    const twin = new Map<number, number>();
    for (const bx of pairs) {
      twin.set(bx.b, bx.a);
      for (const [ka, kb] of bx.map) twin.set(kb, ka);
    }
    for (const bx of pairs) {
      const x = bx.b;
      if (!isFollower[x]) continue;
      const p = leadOf[x] as number;
      const list = followers.get(p) as Follower[];
      const at = list.findIndex((f) => f.target === x);
      const entry = list[at] as Follower;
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
      const tp = twinPairs[ti] as TwinPair;
      tp.a = lead;
      tp.b = to;
      tp.nodes = tp.nodes.map(([u, v]) => [twin.get(u) ?? u, twin.get(v) as number]);
      tp.siblings = parent[lead] === parent[to];
    }
  };

  for (const link of likeLinks) {
    // A pair that cannot be made child for child is left as it is written apart.
    const paired = pairUp(link);
    if (paired === undefined) continue;
    moveLeads(paired.pairs);
    for (const bx of paired.pairs) {
      if (leads(bx.b, bx.a)) continue;
      follow(bx.a, bx.b, bx.map);
    }
    const la = index.get(link.leader) as number;
    const lb = index.get(link.follower) as number;
    twinPairs.push({
      a: la,
      b: lb,
      nodes: paired.nodes,
      siblings: parent[la] === parent[lb],
      written: true,
    });
  }
}

/**
 * Sibling groups built the same way are arranged the same way: one leads, the others follow.
 * Groups that a `like` names are left to it. `piece` is the piece of each top-level part.
 */
function followTwins(boxes: Boxes, alike: Alike, piece: Int32Array): void {
  const { n, isGroup, kids, phantom, mounted, iconOf, flowIdx } = boxes;
  const { followers, isFollower, inLike, twinPairs } = alike;
  // How a box is built: its icon for a node, what it holds for a group, in any order.
  const sig: string[] = new Array(n).fill('');
  const nodeCount = new Int32Array(n);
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

  const bySig = (a: number, b: number): number =>
    (sig[a] as string) < (sig[b] as string)
      ? -1
      : (sig[a] as string) > (sig[b] as string)
        ? 1
        : a - b;
  /** Whether `x` follows `lead` already, straight or by way of others. */
  const followsNow = (x: number, lead: number): boolean => {
    const seen = new Set<number>([x]);
    const queue = [x];
    for (let h = 0; h < queue.length; h++) {
      for (const [a, list] of followers) {
        if (seen.has(a) || !list.some((f) => f.target === queue[h])) continue;
        if (a === lead) return true;
        seen.add(a);
        queue.push(a);
      }
    }
    return false;
  };
  const pair = (a: number, b: number, nodes: Array<[number, number]>): void => {
    if (!isGroup[a]) {
      nodes.push([a, b]);
      return;
    }
    // A group follows one leader only, and never one that follows it: a group that a `like`
    // already gives a leader keeps that one, and one that leads its counterpart keeps leading.
    // Two leaders would ask two arrangements of one group; a circle is never arranged at all.
    if (isFollower[b] || followsNow(a, b)) return;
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
        isGroup[c] && (nodeCount[c] as number) >= 2 && !isFollower[c] && !inLike[c] && !phantom[c],
    );
    const buckets = new Map<string, number[]>();
    for (const c of groups) {
      // At the top level only groups of one piece are twins: a piece is laid out on its own.
      const key = g === 0 ? `${piece[c]}:${sig[c]}` : (sig[c] as string);
      const l = buckets.get(key) ?? [];
      l.push(c);
      buckets.set(key, l);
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

/**
 * Groups drawn alike get the same room: for their names, and, for groups written `like` one
 * another, for their loops and labels.
 */
export function shareRoom(
  boxes: Pick<Boxes, 'n' | 'isGroup' | 'kids'>,
  alike: Pick<Alike, 'followers' | 'inLike'>,
  room: Room,
): void {
  shareNameRoom(alike.followers, room);
  growLeaders(boxes, alike, room);
}

/**
 * Groups drawn alike share the room their names ask for, so that their frames can be the same:
 * each leader with its followers. Where a `like` is written among them, every group drawn like
 * the head of their leaders shares it, however they follow one another: that one's inside is
 * the one they all take (`Engine.finish`).
 */
function shareNameRoom(followers: Alike['followers'], room: Room): void {
  const { titleEnd, minW } = room;
  const leadOf = new Map<number, number>();
  for (const [a, list] of followers) for (const f of list) leadOf.set(f.target, a);
  const rootOf = (b: number): number => {
    let x = b;
    for (let up = leadOf.get(x); up !== undefined; up = leadOf.get(x)) x = up;
    return x;
  };
  const classes = new Map<number, { members: number[]; written: boolean }>();
  for (const [a, list] of followers) {
    const root = rootOf(a);
    const cls = classes.get(root) ?? { members: [root], written: false };
    for (const f of list) {
      cls.members.push(f.target);
      if (f.written) cls.written = true;
    }
    classes.set(root, cls);
  }
  const share = (members: readonly number[]): void => {
    let end = Number.NEGATIVE_INFINITY;
    let wide = Number.NEGATIVE_INFINITY;
    for (const b of members) {
      end = Math.max(end, titleEnd[b] as number);
      wide = Math.max(wide, minW[b] as number);
    }
    for (const b of members) {
      titleEnd[b] = end;
      minW[b] = wide;
    }
  };
  for (const [a, list] of followers) {
    if (!(classes.get(rootOf(a)) as { written: boolean }).written)
      share([a, ...list.map((f) => f.target)]);
  }
  for (const cls of classes.values()) if (cls.written) share(cls.members);
}

/**
 * A leader written `like` and its written followers share the room of their loops and of the
 * labels of their static lines, and the gap of a line between two children where one of them has
 * that line: each keeps the most any of them asks. So the search packs them at one size, and the
 * followers take the leader's places in `finish`.
 */
function growLeaders(
  boxes: Pick<Boxes, 'n' | 'isGroup' | 'kids'>,
  alike: Pick<Alike, 'followers' | 'inLike'>,
  room: Room,
): void {
  const { n, isGroup, kids } = boxes;
  const { followers, inLike } = alike;
  const { loop, labelNeed, linked, boxLinked } = room;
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
          if (kb === undefined || loop[kb] === loop[ka]) continue;
          const most = Math.max(loop[ka] as number, loop[kb] as number);
          loop[ka] = most;
          loop[kb] = most;
          grown = true;
        }
      }
      // the gap two children keep depends on whether a line runs between them: each keeps the
      // gap the others need
      const allKids = kids[a] as number[];
      for (let i = 0; i < allKids.length; i++) {
        const u = allKids[i] as number;
        for (let j = i + 1; j < allKids.length; j++) {
          const v = allKids[j] as number;
          const k = pairKey(u, v);
          for (const f of list) {
            const fu = f.map.get(u);
            const fv = f.map.get(v);
            if (fu === undefined || fv === undefined) continue;
            const kf = pairKey(fu, fv);
            for (const set of [linked, boxLinked]) {
              if (set.has(kf) === set.has(k)) continue;
              set.add(k);
              set.add(kf);
              grown = true;
            }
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
            const own = labelNeed.get(pairKey(u, v)) ?? 0;
            if (need === own) continue;
            labelNeed.set(pairKey(u, v), Math.max(need, own));
            labelNeed.set(pairKey(fu, fv), Math.max(need, own));
            grown = true;
          }
        }
      }
    }
  }
}
