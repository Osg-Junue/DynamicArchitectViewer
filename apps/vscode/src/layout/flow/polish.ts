/** The last step of a layout: two nodes of one group trade places where the lines are better. */
import { synthesizedConnections } from '../../model/connections';
import type { DavDocument } from '../../model/types';
import { groupHeaderHeight, type Layout, ORIGIN, rectRecord } from '../metrics';
import { type Drawn, drawnBetter, leadsAstray } from './judge';
import type { Model } from './model';
import { type FlowParams, PAD } from './params';

type Place = Layout['nodes'][string];

/** A swap to glance at: the layout with it made, and the nodes it moves. */
export interface Swap {
  layout: Layout;
  moved: readonly string[];
}

/**
 * Glances at the swaps of a round: `at(i)` gives the lines of swap `i`, asked for in turn; `done`
 * once no more are asked for. Each is glanced at against the picture drawn last in full, so they
 * may be glanced at in any order, or at once.
 */
export interface Glances {
  at(i: number): Drawn;
  done(): void;
}

/**
 * Pictures handed to other threads to draw in full (`RailsElsewhere`): `take(i)` gives picture
 * `i` as drawn there, or `undefined` where it is to be drawn here; `done` once no more are asked
 * for.
 */
export interface DrawnAhead {
  take(i: number): Drawn | undefined;
  done(): void;
}

/**
 * Swaps two nodes of one group where the drawn lines are better for it (`polish`). The places are
 * the rectangles of the nodes as laid out; two places of one group and size are tried in turn,
 * neighbours on one line first, each set in the order the places stand in the picture, so that
 * the order in which the nodes are written plays no part. In groups drawn alike, the nodes that
 * stand for the two are swapped as well, or the empty places that do; a node of a group that
 * follows another is never moved on its own, nor is a node on a border. No swap turns a line to
 * point left.
 */
export function polishOrder(
  doc: DavDocument,
  prm: FlowParams,
  layout: Layout,
  drawn: (layout: Layout) => Drawn,
  glance: ((swaps: readonly Swap[]) => Glances) | undefined,
  model: Model,
  /**
   * Hands pictures to other threads to draw in full, where there are any (`undefined` in place of
   * one drawn here).
   */
  drawAhead?: (layouts: ReadonlyArray<Layout | undefined>) => DrawnAhead | undefined,
): { layout: Layout; drawn: Drawn; tried: number; looked: number; taken: number; swaps: string[] } {
  const swaps: string[] = [];
  const start = drawn(layout);
  const twinsOf = new Map<string, string[]>();
  const following = new Set<string>();
  const indexById = new Map<string, number>();
  const loopRoom = new Map<string, number>();
  for (let i = 0; i < model.n; i++) {
    const id = model.ids[i] as string;
    if (id !== '') indexById.set(id, i);
    if (model.loop[i]) loopRoom.set(id, model.loop[i] as number);
  }
  // A node with a self-loop needs room above its top edge for the loop and its label:
  // PAD + header + loop below its parent group's top (or ORIGIN.y + loop at root) and
  // gap + loop below any sibling box directly above it.
  const hasLoopRoom = (
    id: string,
    dest: Place,
    nodes: Record<string, Place>,
    groups: Record<string, Place>,
  ): boolean => {
    const room = loopRoom.get(id) ?? 0;
    if (room <= 0) return true;
    const idx = indexById.get(id);
    if (idx === undefined) return true;
    const g = model.parent[idx] as number;
    if (g > 0) {
      const gRect = groups[model.ids[g] as string];
      if (gRect) {
        const header = groupHeaderHeight(
          model.labels[g] as string,
          gRect.width,
          model.hasIcon[g] === 1,
        );
        if (dest.y - gRect.y < PAD + header + room - 0.5) return false;
      }
    } else if (dest.y < ORIGIN.y + room - 0.5) {
      return false;
    }
    for (const k of model.kids[g] as number[]) {
      if (k === idx || model.phantom[k]) continue;
      const kid = model.ids[k] as string;
      const kr = model.isGroup[k] ? groups[kid] : nodes[kid];
      if (!kr) continue;
      if (kr.x >= dest.x + dest.width - 0.5 || dest.x >= kr.x + kr.width - 0.5) continue;
      if (kr.y + kr.height > dest.y + 0.5) continue;
      const gap = (model.isGroup[k] ? prm.gapBox : prm.gapPeerY) + room;
      if (dest.y - (kr.y + kr.height) < gap - 0.5) return false;
    }
    return true;
  };
  for (const pair of model.twinPairs) {
    for (const [a, b] of pair.nodes) {
      const ia = model.ids[a] as string;
      const ib = model.ids[b] as string;
      twinsOf.set(ia, [...(twinsOf.get(ia) ?? []), ib]);
      following.add(ib);
    }
  }
  // A group drawn alike can lead others in turn: the twins of a twin move as well.
  const direct = new Map(twinsOf);
  for (const [id, first] of direct) {
    const all: string[] = [];
    const seen = new Set<string>([id]);
    for (const t of first) {
      if (seen.has(t)) continue;
      seen.add(t);
      all.push(t);
    }
    for (let h = 0; h < all.length; h++) {
      for (const t of direct.get(all[h] as string) ?? []) {
        if (seen.has(t)) continue;
        seen.add(t);
        all.push(t);
      }
    }
    twinsOf.set(id, all);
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
  /** The empty places kept in groups drawn alike: they are in no layout, but swap like nodes. */
  const isEmpty = (id: string): boolean => model.phantom[indexById.get(id) ?? 0] === 1;
  /**
   * The places of the nodes of a layout, with the empty places in them: a group drawn alike with
   * another has the same inside, so an empty place stands where the node it pairs with stands in
   * the other group, shifted as the two frames are.
   */
  const placesOf = (from: Layout): Record<string, Place> => {
    const nodes = Object.assign(rectRecord(), from.nodes);
    for (let grew = true; grew; ) {
      grew = false;
      for (const tp of model.twinPairs) {
        const fa = from.groups[model.ids[tp.a] as string];
        const fb = from.groups[model.ids[tp.b] as string];
        if (!fa || !fb) continue;
        for (const [na, nb] of tp.nodes) {
          const ia = model.ids[na] as string;
          const ib = model.ids[nb] as string;
          const ra = nodes[ia];
          const rb = nodes[ib];
          if (ra && !rb && isEmpty(ib)) {
            nodes[ib] = { ...ra, x: ra.x + fb.x - fa.x, y: ra.y + fb.y - fa.y };
            grew = true;
          } else if (rb && !ra && isEmpty(ia)) {
            nodes[ia] = { ...rb, x: rb.x + fa.x - fb.x, y: rb.y + fa.y - fb.y };
            grew = true;
          }
        }
      }
    }
    return nodes;
  };
  /** The layout with a and b swapped, and the nodes that stand for them in groups drawn alike. */
  const swapped = (from: Layout, a: string, b: string): Layout | undefined => {
    const ta = twinsOf.get(a) ?? [];
    const tb = twinsOf.get(b) ?? [];
    if (ta.length !== tb.length) return undefined;
    const nodes = placesOf(from);
    const swap = (x: string, y: string): boolean => {
      const rx = nodes[x];
      const ry = nodes[y];
      if (!rx || !ry || rx.width !== ry.width || rx.height !== ry.height) return false;
      nodes[x] = { ...ry };
      nodes[y] = { ...rx };
      return true;
    };
    if (!swap(a, b) || !ta.every((x, k) => swap(x, tb[k] as string))) return undefined;
    for (const id of Object.keys(nodes)) if (!from.nodes[id]) delete nodes[id];
    return { nodes, groups: from.groups };
  };
  /** Whether every moved node with a self-loop still has the room its loop needs. */
  const roomy = (l: Layout, moved: readonly string[]): boolean =>
    moved.every((id) => {
      const place = l.nodes[id];
      return !place || hasLoopRoom(id, place, l.nodes, l.groups);
    });
  // A swap is kept where its lines are better, the flow and the static lines lead no further
  // against their way, and no face of a node gets its rails closer together.
  const better = (d: Drawn, cur: Drawn): boolean =>
    drawnBetter(d, cur, prm.bendFor, prm.unseen) &&
    (d.lines.flowAgainst ?? 0) <= (cur.lines.flowAgainst ?? 0) * 1.01 + 1 &&
    (d.lines.crowdedEnds ?? 0) <= (cur.lines.crowdedEnds ?? 0);
  // Nor does a swap put the end of a line of the flow, or of a static line, in a column to the left
  // of its start: that line would point back against the flow. An end above its start may still
  // follow the flow, up and then on to the right; that of a line of work not straight up.
  const ofWork = new Set<string>();
  const linesByNode = new Map<string, Array<readonly [string, string]>>();
  for (const e of model.edges) {
    if (e.kind === 1) continue;
    const pair = [model.ids[e.u] as string, model.ids[e.v] as string] as const;
    if (prm.ahead > 0 && e.work) ofWork.add(pair.join('\u0000'));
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
    if (ofWork.has(`${from}\u0000${to}`))
      return !leadsAstray(a, b, l.nodes[from] !== undefined && l.nodes[to] !== undefined);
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
    // Which swaps are glanced at follows from the work alone, not from what a glance shows: they
    // are chosen first, and then glanced at all together.
    const looks: Array<{ p: (typeof pairs)[number]; a: string; b: string; moved: string[] }> = [];
    const toGlance: Swap[] = [];
    for (const { p, knot: crossed } of order) {
      // only two nodes whose rails cross each other
      if (work <= glanceUntil || crossed === 0) break;
      const a = holder[p.a] as string;
      const b = holder[p.b] as string;
      const next = swapped(cur.layout, a, b);
      if (!next) continue;
      const moved = [a, b, ...(twinsOf.get(a) ?? []), ...(twinsOf.get(b) ?? [])].filter(
        (id) => !isEmpty(id),
      );
      if (!inOrder(cur.layout, next, moved)) continue;
      if (!glance) {
        seen.push({ p, a, b, moved, gain: 0, sure: true });
        continue;
      }
      work -= moved.reduce((sum, id) => sum + (railsAt.get(id) ?? 0), 0) + rails / 8;
      looked++;
      looks.push({ p, a, b, moved });
      toGlance.push({ layout: next, moved });
    }
    const glanced = glance && toGlance.length > 0 ? glance(toGlance) : undefined;
    try {
      for (const [i, { p, a, b, moved }] of looks.entries()) {
        const now = (glanced as Glances).at(i);
        const gain = score(cur.drawn) - score(now);
        if (gain <= 1e-9) continue;
        if ((now.lines.flowAgainst ?? 0) > (cur.drawn.lines.flowAgainst ?? 0) * 1.01 + 1) continue;
        seen.push({ p, a, b, moved, gain, sure: sure(now, cur.drawn) });
      }
    } finally {
      glanced?.done();
    }
    // the sort keeps the order of the places among equal promises
    seen.sort((x, y) => Number(y.sure) - Number(x.sure) || y.gain - x.gain);
    const touched = new Set<string>();
    let any = false;
    // Where other threads can draw, the swaps this round draws in full while none is kept are
    // drawn there as well, all but the first, which is drawn here meanwhile: they are those below
    // as long as the picture stays as it is, and a picture's lines are the same wherever they are
    // drawn. Once one is kept, the rest are drawn here as they come.
    const plan: Layout[] = [];
    if (drawAhead) {
      let left = work;
      for (const s of seen) {
        if (left <= 0) break;
        const next = swapped(cur.layout, s.a, s.b);
        if (!next || !inOrder(cur.layout, next, s.moved)) continue;
        left -= fullWork;
        plan.push(next);
      }
    }
    const ahead =
      plan.length > 1 ? drawAhead?.(plan.map((l, i) => (i === 0 ? undefined : l))) : undefined;
    let planned = 0;
    try {
      for (const s of seen) {
        if (work <= 0) break;
        // a glance at a picture that has changed since is looked at again in the next round
        if (s.moved.some((id) => touched.has(id))) continue;
        // a swap kept since may have moved the other end of a line
        const next = swapped(cur.layout, s.a, s.b);
        if (!next || !inOrder(cur.layout, next, s.moved)) continue;
        work -= fullWork;
        tried++;
        const d = (any ? undefined : ahead?.take(planned++)) ?? drawn(next);
        if (!better(d, cur.drawn)) continue;
        // Refused only here, where it would be kept: refused earlier, it would leave the work it
        // takes to the other swaps, and pictures that never kept it would change.
        if (!roomy(next, s.moved)) continue;
        cur = { layout: next, drawn: d };
        holder[s.p.a] = s.b;
        holder[s.p.b] = s.a;
        for (const id of s.moved) touched.add(id);
        taken++;
        swaps.push(s.a < s.b ? `${s.a}|${s.b}` : `${s.b}|${s.a}`);
        any = true;
        ahead?.done();
      }
    } finally {
      ahead?.done();
    }
    if (!any) break;
  }
  return { layout: cur.layout, drawn: cur.drawn, tried, looked, taken, swaps };
}
