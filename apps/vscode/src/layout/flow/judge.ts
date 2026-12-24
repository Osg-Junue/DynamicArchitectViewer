/** How two pictures of one diagram are compared on their drawn lines. */
import { type Layout, type Rect, STATION_SIZE } from '../metrics';
import type { RailMeasure } from '../routerHook';
import type { Engine } from './engine';
import { estimate } from './estimate';
import type { Settled } from './jobs';
import type { Model } from './model';
import { type FlowParams, NH } from './params';

/**
 * What is counted on a picture: its drawn lines, its flow against the natural way (px), its size against
 * the screen; and whether it asked less of its reader than the best drawn before it.
 */
export interface Counted {
  crossings: number;
  sharedCrossings: number;
  bends: number;
  length: number;
  against: number;
  over: number;
  misread: number;
  taken: boolean;
}

export interface FlowLayoutStats {
  evals?: number;
  /** How many boxes hold a single line of children too large for the screen. */
  lines?: number;
  /** How many pairs of sibling groups are copies of one another at the same stage of the flow. */
  copies?: number;
  /** How many pairs of sibling groups are written `like` one another and stand one above the other. */
  alike?: number;
  /**
   * How many times the rule of groups written `like` is broken in the picture: a pair that does
   * not stand so, two piles of one box that cannot both be columns, and, read on the finished
   * rectangles, a pair not in one column or not drawn the same (`Engine.misdrawn`). The search
   * can end with one (it looks at a limited number of places), and a box laid in stages cannot be
   * put right afterwards.
   */
  unstacked?: number;
  /** How many lines of work the picture draws against the rule of the arrows (`Engine.astray`). */
  astray?: number;
  /** What was counted on the pictures whose lines were drawn, in their order. */
  judged?: Counted[];
  /** The side of its group that each node standing on a border was given. */
  mountSides?: Map<string, 'left' | 'right' | 'top' | 'bottom'>;
  /** What came of the last moves, by the forecast from so many pictures (`from`), and by the drawing. */
  settled?: Settled & { from: number; drawn: Settled; shaken: Settled };
}

/** What is seen of a picture besides its lines. */
export interface Shape {
  /** The size of the diagram against the screen: 1 fills it, 2 is twice too large (`sizeOf`). */
  over: number;
  /** The room it takes: its area against the screen's (`roomOf`). */
  room: number;
  /** In how many rows and columns its nodes stand, together (`tracksOf`). */
  tracks: number;
  /** How many branches stand out of the order they are told in (`turnedOf`). */
  turned: number;
  /** How many lines more than one the branches of one node into one box stand in (`partedOf`). */
  parted: number;
  /**
   * How many lines of work lead against the way their box is read, or up (`downOf`), how many rows the
   * work climbs above where it starts (`climbOf`), and how many lines of work lead to a box above the
   * one they come from (`aboveOf`).
   */
  down: number;
  /** How many pairs of twins it does not draw the same (`Engine.unlike`). */
  unlike: number;
}

/** A picture of a diagram, names and labels left out, and the arrangement it was finished from. */
export interface Picture extends Shape {
  layout: Layout;
  /** How often it breaks the rules that come before the lines (`byRules`). */
  stats: { unstacked: number; astray: number };
  eng: Engine;
  /** Brings the arrangement back into the engine. */
  restore: () => void;
}

/** What a picture is judged by: its drawn lines, and its shape. */
export interface Drawn extends Shape {
  lines: RailMeasure;
}

/** The picture of the arrangement the engine holds now. */
export function pictureOf(eng: Engine, prm: FlowParams): Picture {
  const layout = eng.finish();
  return {
    layout,
    ...shapeOf(eng.m, layout, prm),
    unlike: eng.unlike,
    stats: rulesOf(eng),
    eng,
    restore: eng.keep(),
  };
}

/** How often the picture the engine finished last breaks the rules that come before the lines. */
export function rulesOf(eng: Engine): Picture['stats'] {
  return { unstacked: eng.unstacked() + eng.misdrawn, astray: eng.astray };
}

/**
 * Whether a line from a to b leads against the rule of the arrows (`FlowParams.ahead`): to the left
 * without leading down, or straight up. A line that leads down, to what stands wholly below its
 * start, may end on either side of it. Two stations (`nodes`) stand in one column, or one row, within
 * the size of a ring; a group is met at its sides.
 */
export function leadsAstray(a: Rect, b: Rect, nodes: boolean): boolean {
  if (nodes) {
    if (b.y >= a.y + a.height) return false;
    const dx = b.x + b.width / 2 - (a.x + a.width / 2);
    return dx < -STATION_SIZE || (dx <= STATION_SIZE && b.y < a.y - STATION_SIZE);
  }
  if (b.y >= a.y + a.height - 1) return false;
  return b.x + b.width <= a.x + 1 || (b.y + b.height <= a.y + 1 && b.x < a.x + a.width - 1);
}

/**
 * Which of two pictures breaks the rules less that come before the lines: below 0 where the first
 * does. Groups written `like` one another come first (`unstacked`), then the arrows (`astray`).
 */
export function byRules(
  a: Pick<FlowLayoutStats, 'unstacked' | 'astray'>,
  b: Pick<FlowLayoutStats, 'unstacked' | 'astray'>,
): number {
  return (a.unstacked ?? 0) - (b.unstacked ?? 0) || (a.astray ?? 0) - (b.astray ?? 0);
}

/**
 * What a picture asks of its reader for its shape, in the units of `readingCost`: twelve for each time over the screen;
 * five for each screen of room it takes; 0.3 for each row and each column its nodes stand in; a
 * quarter, as much as a bend, for each branch out of the order it is told in; a little more for each
 * line of the flow that leads against the way its box is read, or up, for each row the work climbs
 * above where it starts, and for each line that leads to a box above the one it comes from; and half
 * of one for two groups that are built alike and not drawn so, and for each line more than one that
 * the branches of one node into one box stand in: they too are told alike. Of two pictures with much the same lines, the one whose
 * nodes stand in line, and that is read from left to right and in the order of the steps, is found
 * easier to read: with these three the counts agree with 201 of 284 blind verdicts on pairs of
 * pictures, and with 163 without them.
 *
 * The room is what the search pays for room that nothing takes (`FlowParams.dead`, 0.12 for each
 * node's place against 3 for a crossing): 126 places to a screen, five crossings. A picture that
 * takes more room than another for what it holds leaves room that nothing takes, at any size: the
 * eye passes over it, and what belongs together stands apart. Its size against the screen counts the
 * larger side alone, as that is what makes it shown smaller.
 */
const PER_SCREEN = 12;
const PER_ROOM = 5;
const PER_TRACK = 0.3;
const PER_TURNED = 0.25;
const PER_DOWN = 0.3;
const PER_UNLIKE = 0.5;
const PER_PARTED = 0.5;
const shapeCost = ({ over, room, tracks, turned, parted, down, unlike }: Shape): number =>
  PER_SCREEN * (over - 1) +
  PER_ROOM * room +
  PER_TRACK * tracks +
  PER_TURNED * turned +
  PER_PARTED * parted +
  PER_DOWN * down +
  PER_UNLIKE * unlike;

/**
 * What a whole picture asks of its reader. A line through a zone it has nothing to do with counts as
 * one, and by that the rest is weighed: a crossing 0.6, and a place where a bundle of lines is
 * crossed half of that; a bend, and a node where the flow turns, a quarter, and a bend beyond the
 * second of a line as much again; each unit of length (212) a tenth, each beyond the third of a line
 * (`LONG`) 0.2 more, and each that a line of the flow runs to the left or up along its rail 0.3; and
 * its shape (`shapeCost`). Pictures are compared so because hardly ever is one of them no worse in
 * every respect.
 *
 * A line that crosses another is followed on easily; one that runs far is lost on the way. Where a
 * crossing counted as much as a zone passed and a long line only by its length, 43 of 122 pictures
 * that blind judges found plainly harder to read than another of the same diagram had fewer crossings
 * than it and longer lines; the reverse was so in 7.
 */
export function readingCost(d: Drawn): number {
  const { crossings, sharedCrossings, zonesPassed, railBends, railWinds, railLen, railLong } =
    d.lines;
  const { flowTurns = 0 } = d.lines;
  return (
    0.6 * crossings +
    zonesPassed +
    0.3 * sharedCrossings +
    0.25 * (railBends + railWinds + flowTurns) +
    0.1 * railLen +
    0.2 * railLong +
    // how far the lines of the flow run up or to the left along their drawn rails, in units of 212
    0.3 * ((d.lines.flowAgainst ?? 0) / 212) +
    shapeCost(d)
  );
}

/**
 * What a drawn picture asks of its reader. First how many connections that are not written its lines
 * read as (`RailMeasure.misread`): a picture must say what is written, so of two pictures the one that
 * says less that is not is taken, whatever its lines; then what its lines and shape ask (`readingCost`).
 */
export interface Asked {
  misread: number;
  cost: number;
}

export const askedOf = (d: Drawn): Asked => ({
  misread: d.lines.misread ?? 0,
  cost: readingCost(d),
});

/** Whether `a` reads better than `b`: it says less that is not written, or as little and asks less by more than `by`. */
export const readsBetter = (a: Asked, b: Asked, by: number): boolean =>
  a.misread < b.misread || (a.misread === b.misread && a.cost < b.cost - by);

/** What is counted on a drawn picture. */
export function countedOf({ lines, over }: Drawn): Omit<Counted, 'taken'> {
  return {
    misread: lines.misread ?? 0,
    crossings: lines.crossings,
    sharedCrossings: lines.sharedCrossings,
    bends: lines.railBends,
    length: lines.railLen,
    against: lines.flowAgainst ?? 0,
    over,
  };
}

/** A picture up to this part of the screen wide is as good as a narrower one. */
const WIDE = 0.7;

/**
 * The size of a picture against the screen, 0.5 at least: a picture that fills less than half of its
 * height, and less than `WIDE` of its width, is no easier to read for being smaller. Width counts
 * later than height: the screen is wide, and a short line of work reads best in one row.
 */
export function sizeOf(layout: Layout, prm: FlowParams, extent = extentOf(layout)): number {
  if (!extent) return 0.5;
  const wide = extent.width / prm.fitW;
  const tall = extent.height / prm.fitH;
  return Math.max(0.5, tall, wide < 1 ? 1 - (0.5 * (1 - wide)) / (1 - WIDE) : wide);
}

/**
 * The room a picture takes against the screen: its area over the screen's, on both sides and at any
 * size. Over the area of its nodes it is the room that nothing in it takes.
 */
export function roomOf(layout: Layout, prm: FlowParams, extent = extentOf(layout)): number {
  return extent ? (extent.width * extent.height) / (prm.fitW * prm.fitH) : 0;
}

/** How wide and how tall a picture is: the rectangles of its nodes and groups. */
function extentOf(layout: Layout): { width: number; height: number } | undefined {
  let x0 = Number.POSITIVE_INFINITY;
  let y0 = Number.POSITIVE_INFINITY;
  let x1 = Number.NEGATIVE_INFINITY;
  let y1 = Number.NEGATIVE_INFINITY;
  // read in place: an array of the rectangles (`Object.values`) takes longer to make than to read.
  // The least and the most are the same in any order.
  for (const rects of [layout.nodes, layout.groups]) {
    for (const id in rects) {
      const r = rects[id] as Rect;
      x0 = Math.min(x0, r.x);
      y0 = Math.min(y0, r.y);
      x1 = Math.max(x1, r.x + r.width);
      y1 = Math.max(y1, r.y + r.height);
    }
  }
  return x1 < x0 ? undefined : { width: x1 - x0, height: y1 - y0 };
}

/** Two nodes whose places differ by no more than this stand in one row, or one column. */
const IN_LINE = 12;

/** The places `tracksOf` sorts, kept from one picture to the next rather than made for each. */
let middles: Float64Array = new Float64Array(64);
let tops: Float64Array = new Float64Array(64);

/** In how many rows and columns the nodes of a picture stand, together. */
export function tracksOf(layout: Layout): number {
  let n = 0;
  for (const id in layout.nodes) {
    const r = layout.nodes[id] as Rect;
    if (n === middles.length) {
      middles = grown(middles);
      tops = grown(tops);
    }
    middles[n] = r.x + r.width / 2;
    tops[n] = r.y;
    n++;
  }
  const count = (places: Float64Array): number => {
    // in the order of their numbers, as `(a, b) => a - b` sorts them: the places, and so the count,
    // are the same
    places.sort();
    let tracks = 0;
    for (let i = 0; i < places.length; i++)
      if (i === 0 || (places[i] as number) - (places[i - 1] as number) > IN_LINE) tracks++;
    return tracks;
  };
  return count(middles.subarray(0, n)) + count(tops.subarray(0, n));
}

/** Twice the room, with what it held. */
function grown(a: Float64Array): Float64Array {
  const more = new Float64Array(2 * a.length);
  more.set(a);
  return more;
}

/**
 * How many branches stand out of the order they are told in. The lines of work that leave one node
 * are read from the top down, and from left to right in one row: those of an earlier step, or written
 * first in one, should lead higher up. Counted are the branches to move until they do.
 */
export function turnedOf(m: Model, layout: Layout): number {
  const { from, to, ways } = toldOf(m);
  /** Of each branch told so far: its middle, and its place in the order the branches stand in. */
  const xs: number[] = [];
  const ys: number[] = [];
  const kept: number[] = [];
  /** The branch told before it from the same node, the last one told from each, and how many. */
  const before: number[] = [];
  const last = new Array<number>(ways).fill(-1);
  const told = new Array<number>(ways).fill(0);
  const most = new Array<number>(ways).fill(0);
  for (let i = 0; i < from.length; i++) {
    const id = to[i] as string;
    const r = layout.nodes[id] ?? layout.groups[id];
    if (!r) continue;
    const way = from[i] as number;
    const x = r.x + r.width / 2;
    const y = r.y + r.height / 2;
    let at = 1;
    // those told before, the last first: the order does not change the most
    for (let b = last[way] as number; b >= 0; b = before[b] as number) {
      const down = y - (ys[b] as number);
      const after = Math.abs(down) > IN_LINE ? down > 0 : x >= (xs[b] as number);
      if (after) at = Math.max(at, (kept[b] as number) + 1);
    }
    before.push(last[way] as number);
    last[way] = xs.length;
    xs.push(x);
    ys.push(y);
    kept.push(at);
    told[way] = (told[way] as number) + 1;
    most[way] = Math.max(most[way] as number, at);
  }
  let turned = 0;
  for (let way = 0; way < ways; way++) turned += (told[way] as number) - (most[way] as number);
  return turned;
}

/**
 * What `turnedOf` reads of the model, worked out once for each: the branches it tells, in their
 * order, each as the node it is told from (numbered from 0 in the order they first come, the starts
 * one of them) and the id of the box it leads to.
 */
interface Branches {
  from: number[];
  to: string[];
  ways: number;
}

const branchesOf = new WeakMap<Model, Branches>();

function toldOf(m: Model): Branches {
  const known = branchesOf.get(m);
  if (known) return known;
  const out: Branches = { from: [], to: [], ways: 0 };
  const ways = new Map<number, number>();
  const tell = (from: number, id: string): void => {
    let way = ways.get(from);
    if (way === undefined) {
      way = ways.size;
      ways.set(from, way);
    }
    out.from.push(way);
    out.to.push(id);
  };
  // where the work starts: a node that work leaves and none comes into. The starts are read as the
  // branches of the story, in the order its steps tell them
  const comesIn = new Set<number>();
  for (const { v, kind, work } of m.edges) if (kind === 0 && work) comesIn.add(v);
  const started = new Set<number>();
  for (const { u, v, kind, work } of m.edges) {
    // a two-way line, a call and its answer, may stand on either side of the work that goes on
    if (kind !== 0 || !work) continue;
    if (!comesIn.has(u) && !started.has(u)) {
      started.add(u);
      tell(-1, m.ids[u] as string);
    }
    tell(u, m.ids[v] as string);
  }
  out.ways = ways.size;
  branchesOf.set(m, out);
  return out;
}

/**
 * How many rows, or columns, more than one the branches of one node stand in, over all of them. Three
 * or more nodes of one box that one node hands its work to are told alike, and are read as a list
 * where they stand in one row or in one column, whichever takes fewer: scattered about the node, one
 * beside it, one below and one across, they read as different things. The branch the work goes on by
 * (`Edge.main`) may stand beside the list, along the row the work comes in: were it held in the list,
 * the work would leave its row at each node that hands some of it aside. Two branches are no list:
 * one goes on and the other aside, each along a straight line. Those that lead into different boxes
 * are told apart by where they lead.
 */
export function partedOf(m: Model, layout: Layout): number {
  let parted = 0;
  for (const fan of fansOf(m).fans) parted += linesIn(m, layout, listOf(m, layout, fan)) - 1;
  return parted;
}

/** In how many rows, or in how many columns, whichever are fewer, so many boxes stand; at least one. */
function linesIn(m: Model, layout: Layout, boxes: number[]): number {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const v of boxes) {
    const r = placeOf(m, layout, v);
    if (!r) continue;
    xs.push(r.x + r.width / 2);
    ys.push(r.y + r.height / 2);
  }
  return Math.max(1, Math.min(linesOf(xs), linesOf(ys)));
}

const placeOf = (m: Model, layout: Layout, v: number): Rect | undefined =>
  layout.nodes[m.ids[v] as string] ?? layout.groups[m.ids[v] as string];

/** In how many lines so many places stand, those no further apart than `IN_LINE` in one. */
function linesOf(places: number[]): number {
  places.sort((a, b) => a - b);
  let lines = 0;
  for (let i = 0; i < places.length; i++)
    if (i === 0 || (places[i] as number) - (places[i - 1] as number) > IN_LINE) lines++;
  return lines;
}

/** Three or more boxes of one box that the lines of work of one node lead to. */
interface Fan {
  from: number;
  to: number[];
  /** Those without the one the work goes on by (`Edge.main`), where it leads any further. */
  aside: number[];
}

/**
 * The branches of a fan that are read as a list: all of them, or, where they stand in fewer lines so,
 * those beside the one the work goes on by.
 */
const listOf = (m: Model, layout: Layout, { to, aside }: Fan): number[] =>
  linesIn(m, layout, aside) < linesIn(m, layout, to) ? aside : to;

/** The fans of a diagram, and of each of its lines (`Model.edges`) the fan it is a branch of; -1 for none. */
interface Fans {
  fans: Fan[];
  of: Int32Array;
}

const fansKnown = new WeakMap<Model, Fans>();

/**
 * The branches `partedOf` reads, worked out once for each model. One that another of them hands work
 * to is a step further on, and no branch beside it.
 */
function fansOf(m: Model): Fans {
  const known = fansKnown.get(m);
  if (known) return known;
  const next: Set<number>[] = Array.from({ length: m.n }, () => new Set());
  for (const { u, v, kind, work } of m.edges)
    if (kind === 0 && work) (next[u] as Set<number>).add(v);
  const out: Fans = { fans: [], of: new Int32Array(m.edges.length).fill(-1) };
  for (const [from, all] of next.entries()) {
    const inBox = new Map<number, number[]>();
    for (const v of all) {
      let further = false;
      for (const w of all) if (w !== v && (next[w] as Set<number>).has(v)) further = true;
      if (further) continue;
      const box = m.parent[v] as number;
      const to = inBox.get(box);
      if (to) to.push(v);
      else inBox.set(box, [v]);
    }
    for (const to of inBox.values()) {
      if (to.length < 3) continue;
      for (const [i, { u, v, kind, work }] of m.edges.entries())
        if (u === from && kind === 0 && work && to.includes(v)) out.of[i] = out.fans.length;
      const on = m.edges.find((e) => e.main && e.u === from)?.v;
      const goesOn = on !== undefined && (next[on] as Set<number>).size > 0;
      out.fans.push({ from, to, aside: goesOn ? to.filter((v) => v !== on) : to });
    }
  }
  fansKnown.set(m, out);
  return out;
}

/**
 * Of each fan whose list (`listOf`) stands in one row or one column, the branches it is met at: the one
 * of the list nearest to the node it leaves, and the one beside the list, if any. None for a fan whose
 * list does not: each of its branches is met on its own.
 */
function listsIn(m: Model, layout: Layout): Array<number[] | undefined> {
  const { fans } = fansOf(m);
  return fans.map((fan) => {
    const a = placeOf(m, layout, fan.from);
    const list = listOf(m, layout, fan);
    if (!a || linesIn(m, layout, list) > 1) return undefined;
    let near = -1;
    let least = Number.POSITIVE_INFINITY;
    for (const v of list) {
      const b = placeOf(m, layout, v);
      if (!b) continue;
      const far =
        Math.abs(b.x + b.width / 2 - a.x - a.width / 2) +
        Math.abs(b.y + b.height / 2 - a.y - a.height / 2);
      if (far < least) {
        least = far;
        near = v;
      }
    }
    return [near, ...fan.to.filter((v) => !list.includes(v))];
  });
}

/** Of each box, the lines of work between its parts that lead down, and those that lead to the side (`downOf`). */
let downs: Int32Array = new Int32Array(64);
let sides: Int32Array = new Int32Array(64);
/** The boxes counted in, to set back to none. */
let boxes: Int32Array = new Int32Array(64);

/**
 * How many lines of work between two nodes lead against the way their box is read, or up. A box (the
 * group that holds both ends of a line and no smaller one does; the diagram for the rest) is read from
 * the left or from the top, whichever asks less: both are natural. Read from the left, its lines that
 * lead more down than to the side turn the reader from the way it is read, and are counted; read from
 * the top, those that lead more to the side, and one more: the screen is wide, and a box read from
 * the top turns the reader once from the way the screen is read. So a box is read from the top where
 * at least two more of its lines lead down than to the side, as one packed under or beside its
 * neighbours. A line that leads more up than to the side is always counted: a picture is read from its
 * top, and one with its start low and its lines climbing to what follows reads against the steps. A
 * two-way line, a call and its answer, may run either way and does not count. The lines to branches
 * that stand in one row or one column (`listOf`) count as one, the one to the nearest: a list beside
 * a node is met there and read along itself, and its far entries lead neither up nor down.
 */
export function downOf(m: Model, layout: Layout): number {
  if (downs.length < m.n) {
    downs = new Int32Array(m.n);
    sides = new Int32Array(m.n);
    boxes = new Int32Array(m.n);
  }
  let against = 0;
  let counted = 0;
  const { of } = fansOf(m);
  const lists = listsIn(m, layout);
  for (const [i, { u, v, kind, work, lca }] of m.edges.entries()) {
    // a two-way line may run either way; the work is what is read in order
    if (kind !== 0 || !work) continue;
    const met = lists[of[i] as number];
    if (met && !met.includes(v)) continue;
    const a = layout.nodes[m.ids[u] as string];
    const b = layout.nodes[m.ids[v] as string];
    if (!a || !b) continue;
    const side = Math.abs(b.x + b.width / 2 - a.x - a.width / 2);
    if (a.y - b.y > side) {
      against++;
      continue;
    }
    if (downs[lca] === 0 && sides[lca] === 0) boxes[counted++] = lca;
    if (b.y - a.y > side) downs[lca] = (downs[lca] as number) + 1;
    else sides[lca] = (sides[lca] as number) + 1;
  }
  for (let i = 0; i < counted; i++) {
    const box = boxes[i] as number;
    against += Math.min(downs[box] as number, (sides[box] as number) + 1);
    downs[box] = 0;
    sides[box] = 0;
  }
  return against;
}

/**
 * Of each start of the work (a node that lines of work leave and none comes into), the nodes its lines
 * of work lead to, one after another: what `climbOf` reads of the model, worked out once for each.
 */
interface Reach {
  starts: number[];
  reach: Int32Array[];
}

const reachOf = new WeakMap<Model, Reach>();

function reachesOf(m: Model): Reach {
  const known = reachOf.get(m);
  if (known) return known;
  const next: number[][] = Array.from({ length: m.n }, () => []);
  const comesIn = new Uint8Array(m.n);
  for (const { u, v, kind, work } of m.edges) {
    if (kind !== 0 || !work || m.isGroup[u] || m.isGroup[v]) continue;
    (next[u] as number[]).push(v);
    comesIn[v] = 1;
  }
  const out: Reach = { starts: [], reach: [] };
  const seen = new Int32Array(m.n).fill(-1);
  for (let s = 0; s < m.n; s++) {
    if (comesIn[s] || (next[s] as number[]).length === 0) continue;
    const reached: number[] = [];
    const stack = [s];
    seen[s] = s;
    while (stack.length > 0) {
      for (const y of next[stack.pop() as number] as number[]) {
        if (seen[y] === s) continue;
        seen[y] = s;
        reached.push(y);
        stack.push(y);
      }
    }
    out.starts.push(s);
    out.reach.push(Int32Array.from(reached));
  }
  reachOf.set(m, out);
  return out;
}

/**
 * How many rows the work climbs above where it starts: of each start of the work (a node that lines of
 * work leave and none comes into), how far above it the highest node its lines of work lead to stands,
 * one after another, in rows. A picture is read from its top, and the work from where it starts: one
 * whose start stands low with what follows above it is read against the steps, however few lines carry
 * the climb. Each row counts as much as a line that leads up.
 */
export function climbOf(m: Model, layout: Layout, prm: FlowParams): number {
  const { starts, reach } = reachesOf(m);
  const row = NH + prm.gapFlowY;
  let climb = 0;
  for (let i = 0; i < starts.length; i++) {
    const a = layout.nodes[m.ids[starts[i] as number] as string];
    if (!a) continue;
    let top = a.y;
    for (const y of reach[i] as Int32Array) {
      const r = layout.nodes[m.ids[y] as string];
      if (r && r.y < top) top = r.y;
    }
    if (a.y - top > IN_LINE) climb += (a.y - top) / row;
  }
  return climb;
}

/**
 * Two boxes in one box, one of them a group at least, and how many lines of work lead from the first,
 * or what it holds, to the second, or what it holds, where those that lead back are fewer.
 */
interface Asks {
  from: number;
  to: number;
  lines: number;
}

const asksKnown = new WeakMap<Model, Asks[]>();

/** What `aboveOf` reads of the model, worked out once for each. */
function asksOfWork(m: Model): Asks[] {
  const known = asksKnown.get(m);
  if (known) return known;
  const lines = new Map<number, number>();
  for (const { cu, cv, kind, work } of m.edges)
    if (kind === 0 && work && (m.isGroup[cu] || m.isGroup[cv]))
      lines.set(cu * m.n + cv, (lines.get(cu * m.n + cv) ?? 0) + 1);
  const out: Asks[] = [];
  for (const [key, count] of lines) {
    const from = Math.floor(key / m.n);
    const to = key % m.n;
    if ((lines.get(to * m.n + from) ?? 0) < count) out.push({ from, to, lines: count });
  }
  asksKnown.set(m, out);
  return out;
}

/**
 * How many lines of work lead to a box that stands wholly above the one they come from, of the two
 * boxes in one box that hold their ends, one of them a group at least. A picture is read from its top:
 * a zone that is asked, such as the data below the services, and stands over the one that asks is met
 * before it, and the reader has to climb back. A line up to the right within its rows costs little by
 * its own (`downOf`); what is read out of order here are the zones. Of two boxes that hand work to one
 * another, the one that hands on more is the one that asks.
 */
export function aboveOf(m: Model, layout: Layout): number {
  let above = 0;
  for (const { from, to, lines } of asksOfWork(m)) {
    const a = placeOf(m, layout, from);
    const b = placeOf(m, layout, to);
    if (a && b && b.y + b.height <= a.y + 1) above += lines;
  }
  return above;
}

export const shapeOf = (m: Model, layout: Layout, prm: FlowParams): Omit<Shape, 'unlike'> => {
  const extent = extentOf(layout);
  return {
    over: sizeOf(layout, prm, extent),
    room: roomOf(layout, prm, extent),
    tracks: tracksOf(layout),
    turned: turnedOf(m, layout),
    parted: partedOf(m, layout),
    down: downOf(m, layout) + climbOf(m, layout, prm) + aboveOf(m, layout),
  };
};

/** What a finished picture will ask of its reader (`readingCost`), foretold without drawing it. */
export function asksOf(
  m: Model,
  picture: Pick<Picture, 'layout' | keyof Shape>,
  prm: FlowParams,
): number {
  return estimate(m, picture.layout, prm.estimate) + shapeCost(picture);
}
