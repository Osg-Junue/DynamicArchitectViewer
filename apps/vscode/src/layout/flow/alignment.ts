/**
 * The final coordinates of an arrangement (`align`): by its rules (`rules.ts`), the room of names and
 * labels counted, with the lines as short as they can be, across and then down (`networkSimplex`).
 * Then groups built the same way are given exactly the same inside, deepest first.
 *
 * Each border of a box is a variable, as in `Cons`: `2 * b` its left or top one, `2 * b + 1` its right
 * or bottom one.
 */
import { GROUP_HEADER } from '../metrics';
import type { TwinPair } from './alike';
import { networkSimplex } from './networkSimplex';
import * as P from './params';
import { partsOf, partsOfFollower } from './piles';
import type { Cons, Rules } from './rules';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const CY = P.CY;
const NH = P.NH;
const NW = P.NW;
const PAD = P.PAD;
const PIN_INSET = P.PIN_INSET;

/** How hard each thing pulls, besides the main line onward of a node (`FlowParams.mainAlign`). */
const PULL = {
  /** A line of the flow, and any other line. */
  flow: 300,
  other: 100,
  /**
   * Of that, what a line pulls along its way, between two boxes side by side or one above the other:
   * first it is straight, and then short. Pulling nearly as hard both ways, two lines of a node to one
   * side would hold it a step aside of the node above it.
   */
  along: 0.25,
  /** The width and the height of a box, and of the whole. */
  box: 20,
  whole: 5,
  /** A child towards the near border of its box. */
  near: 1,
  /** Two nodes that correspond in twins, towards one line. */
  twins: 60,
  /**
   * A box folded into rows was folded to fit the screen: across, it keeps the width it was folded
   * to, whatever its lines would gain by drawing the rows apart.
   */
  folded: 1e7,
  /** A row or a column that nodes stand in: each is one more for the eye to find. */
  track: 60000,
};

/** Two rows, or two columns, nearer than this are one where nothing holds them apart (`Alignment.shareTracks`). */
const NEAR = 140;

/** How far in from the corners of a group a line to it from outside may end. */
const CORNER = 20;
/** How far a group may be stretched past what stands in it, for a line that ends at it to run straight. */
const STRETCH = 60;

/** Where each box stands. */
export interface Places {
  left: Float64Array;
  right: Float64Array;
  top: Float64Array;
  bottom: Float64Array;
}

/**
 * Two groups drawn alike. Both take their inside from the box `root` (`partsOf`): for each box in it,
 * `parts` gives the one of the first group and the one of the second that stand for it (-1: none).
 */
interface Pair {
  tp: TwinPair;
  root: number;
  parts: ReadonlyArray<readonly [number, number, number]>;
  /** Whether the two stand in a pile: it is one column already (`Rules.columnRep`). */
  piled: boolean;
}

/** What the groups drawn alike of a piece ask of its coordinates (`kinshipOf`). */
export interface Kinship {
  /** For each pair, the box of the original that each box of the copy takes the place of. */
  copyMaps: Array<Map<number, number>>;
  /** The lines inside copies, as lines between the boxes of their originals: [u, v, pull]. */
  copyLines: Array<readonly [number, number, number]>;
  /** The pairs, in the order they are made the same. */
  pairs: Pair[];
}

/** What the groups drawn alike among the boxes being laid out ask of their coordinates. */
export function kinshipOf(eng: Rules): Kinship {
  const { m } = eng;
  const here = m.twinPairs.filter((tp) => eng.has(tp.a) && eng.has(tp.b));
  // Twins too where one of them is drawn like another: the head of its leaders then asks what
  // every copy asks.
  const copyMaps = here
    .filter((tp) => tp.written || m.inLike[tp.a] === 1 || m.inLike[tp.b] === 1)
    .map((tp) => new Map([...partsOfFollower(m, tp.a, tp.b)].map(([a, b]) => [b, a])));
  // A copy takes the places of its original, so its own lines pull on the original's boxes as well,
  // and on those of the original's original in turn.
  const lines = m.edges
    .filter((e) => eng.has(e.u) && eng.has(e.v))
    .map((e) => [e.u, e.v, pullOf(eng, e)] as const);
  const own = lines.length;
  for (let i = 0; i < lines.length && lines.length < 64 * (own + 1); i++) {
    const [u, v, pull] = lines[i] as readonly [number, number, number];
    for (const map of copyMaps) {
      const u2 = map.get(u);
      const v2 = map.get(v);
      if (u2 !== undefined && v2 !== undefined) lines.push([u2, v2, pull]);
    }
  }
  return { copyMaps, copyLines: lines.slice(own), pairs: pairsInOrder(eng, here) };
}

/**
 * Of the rows (or columns) these nodes stand in, by where each stands (`at`), the two next to one
 * another that are nearest, less than `NEAR` apart and not found to stay so (`apart`, by their keys).
 */
function nearestTracks(
  nodes: number[],
  at: Float64Array,
  apart: ReadonlySet<string>,
): { nodes: number[]; key: string } | undefined {
  const place = (k: number): number => at[k] as number;
  nodes.sort((a, b) => place(a) - place(b) || a - b);
  const tracks: number[][] = [];
  for (const k of nodes) {
    const last = tracks.at(-1);
    if (last && place(k) - place(last[0] as number) < 1) last.push(k);
    else tracks.push([k]);
  }
  let nearest: { nodes: number[]; key: string } | undefined;
  let least = NEAR;
  for (let i = 1; i < tracks.length; i++) {
    const a = tracks[i - 1] as number[];
    const b = tracks[i] as number[];
    const gap = place(b[0] as number) - place(a[0] as number);
    if (gap >= least) continue;
    const key = `${a.join()}|${b.join()}`;
    if (apart.has(key)) continue;
    nearest = { nodes: [...a, ...b], key };
    least = gap;
  }
  return nearest;
}

function pullOf(eng: Rules, e: { kind: number; main: boolean }): number {
  return e.kind !== 0 ? PULL.other : e.main ? eng.prm.mainAlign : PULL.flow;
}

/**
 * The deepest pairs first, and a pair with a group inside a group of another pair, or inside the box
 * whose inside that pair takes, before that pair: the inside it gives is then the same already.
 */
function pairsInOrder(eng: Rules, here: readonly TwinPair[]): Pair[] {
  const { m } = eng;
  const depthOf = (b: number): number => {
    let d = 0;
    for (let x = b; x > 0; x = m.parent[x] as number) d++;
    return d;
  };
  const piled = new Set(eng.alike.map(([a, b]) => Math.min(a, b) * m.n + Math.max(a, b)));
  const left = [...here]
    .sort((p, q) => depthOf(q.a) - depthOf(p.a))
    .map(
      (tp): Pair => ({
        tp,
        ...insideOf(eng, tp),
        piled: piled.has(Math.min(tp.a, tp.b) * m.n + Math.max(tp.a, tp.b)),
      }),
    );
  const within = (p: Pair, q: Pair): boolean =>
    [p.tp.a, p.tp.b].some((x) => [q.tp.a, q.tp.b, q.root].some((y) => x !== y && eng.inside(x, y)));
  const out: Pair[] = [];
  while (left.length > 0) {
    // Groups that stand inside one another both ways round cannot be: in depth order then.
    const next = left.findIndex((q) => left.every((p) => p === q || !within(p, q)));
    out.push(...left.splice(Math.max(0, next), 1));
  }
  return out;
}

/** The box two groups drawn alike take their inside from, and who stands for which box of it. */
function insideOf(eng: Rules, { a, b }: TwinPair): Pick<Pair, 'root' | 'parts'> {
  const { m } = eng;
  const ofA = partsOf(m, eng.leadOf, a);
  const ofB = partsOf(m, eng.leadOf, b);
  const parts: Array<[number, number, number]> = [];
  if (ofA.root === ofB.root && ofA.root !== a) {
    const walk = (g: number): void => {
      for (const k of m.kids[g] as number[]) {
        parts.push([k, ofA.parts.get(k) ?? -1, ofB.parts.get(k) ?? -1]);
        if (m.isGroup[k]) walk(k);
      }
    };
    walk(ofA.root);
    return { root: ofA.root, parts };
  }
  const walk = (ga: number, gb: number): void => {
    const entry = (m.followers.get(ga) ?? []).find((f) => f.target === gb);
    if (!entry) return;
    for (const ka of m.kids[ga] as number[]) {
      const kb = entry.map.get(ka) ?? -1;
      parts.push([ka, ka, kb]);
      if (m.isGroup[ka] && kb >= 0) walk(ka, kb);
    }
  };
  walk(a, b);
  return { root: a, parts };
}

/**
 * The final coordinates of the boxes of `list`: the one way a picture is finished, the pictures that
 * are compared and the one that is shown alike.
 *
 * Every node has the same place, so that columns stand over columns and a line between two of them
 * runs straight; only texts ask for more: a longer name beside the border of its group or beside
 * another node, the name of a group past which a line comes down or that is wider than the group, a
 * label on a line. Asked of the one node or group it is written at, such room would set that node a
 * few units aside of the others of its column, which reads as one column with a jog and puts two
 * bends into a line that runs down it, and that group's side a few units aside of the groups it is
 * piled with.
 *
 * So the places are worked out in two steps. First with no room for any text: what stands in one
 * line down there is one from then on (`inLine`), and what stands to the left of another keeps to
 * its left (`inOrder`). Then with the texts, each such line one variable across: a text makes room
 * for the whole column it is written in, and every frame is as wide as that takes. The picture with
 * its texts is the picture without them, stretched.
 *
 * The nodes on the sides of `repairGroups` are set in one line each from the start (`Engine.finish`).
 */
export function align(
  eng: Rules,
  list: number[],
  kinship: Kinship,
  repairGroups?: ReadonlySet<number>,
): Places {
  eng.withLabels = true;
  eng.copyMaps = kinship.copyMaps;
  // Columns that `liveColumns` lets through and whose rules turn in a circle all the same would
  // leave every box at the origin with no size: drawn without the columns instead.
  const solve = (kept: Kept = {}, acrossOnly = false): Places | undefined => {
    for (const columns of [true, false]) {
      const alignment = new Alignment(eng, list, kinship, repairGroups, columns, kept, acrossOnly);
      const places = alignment.solve();
      if (places) return places;
    }
    return undefined;
  };
  const written = eng.names;
  const none = new Float64Array(eng.m.n);
  // no name of a group either, which would take a second line where its group is narrow
  const unnamed: string[] = new Array(eng.m.n).fill('');
  eng.names = {
    ...written,
    labels: unnamed,
    over: none,
    minW: none,
    titleEnd: none,
    labelNeed: NO_LABELS,
  };
  // Of these places only those across are read (`inLine`, `inOrder`).
  const bare = solve(undefined, true);
  eng.names = written;
  // What cannot hold together with the room the texts ask for gives way to the texts.
  const kept = bare && {
    lines: inLine(eng, list, bare, kinship.pairs),
    order: inOrder(eng, list, bare),
  };
  const places = (kept && solve(kept)) || (solve() as Places);
  eng.copyMaps = undefined;
  eng.withLabels = false;
  return places;
}

/** No label on any line. */
const NO_LABELS: Map<number, number> = new Map();

/** What the picture with its texts keeps of the one without: its lines down, and its order across. */
interface Kept {
  lines?: Int32Array | undefined;
  order?: ReadonlyArray<readonly [number, number]>;
}

/**
 * Of the boxes that one box holds directly, each two of which the first stands wholly to the left of
 * the second at the places `bare`, but for those that follow from others. The rules hold apart only
 * what stands in one row: where the room of a text pushed one row to the right and left another where
 * it was, a node came to stand on the other side of one a row below it.
 */
function inOrder(
  eng: Rules,
  list: readonly number[],
  { left, right }: Places,
): Array<readonly [number, number]> {
  const { m } = eng;
  const order: Array<readonly [number, number]> = [];
  for (const g of list) {
    if (!m.isGroup[g]) continue;
    const kids = (m.kids[g] as number[]).filter((k) => eng.has(k));
    for (const b of kids) {
      const before = kids.filter((a) => (right[a] as number) <= (left[b] as number));
      // the one of them furthest to the right: what stands wholly to its left does so of `b` too
      let last = Number.NEGATIVE_INFINITY;
      for (const a of before) last = Math.max(last, left[a] as number);
      for (const a of before) if ((right[a] as number) > last) order.push([a, b]);
    }
  }
  return order;
}

/**
 * What stands in one line down at the places `bare`, worked out with no room for any text, as the
 * variables across that are one (each that of the first of its line); nothing where no two stand so.
 *
 * In one line stand:
 * - the nodes that one box holds directly at one place across, a column;
 * - two nodes that a line joins and that stand at one place across, whatever boxes they are in: the
 *   line between them runs straight, and a column that moved without the other end of such a line
 *   would bend it;
 * - the left sides of the groups that one box holds directly at one place across, and their right
 *   sides: groups piled with their frames in line;
 * - what corresponds in two groups drawn alike and stands at one place across, as where the two are
 *   piled: the one line of their frames would else hold them while a line pulls the inside of one of
 *   them aside, and both would be as wide as that takes.
 *
 * Lines that share a node are one. A node on a border is in none, nor is the side of a group that
 * carries nodes: they stand where that side is drawn (`Alignment.drawBorders`).
 */
function inLine(
  eng: Rules,
  list: readonly number[],
  bare: Places,
  pairs: readonly Pair[],
): Int32Array | undefined {
  const { m } = eng;
  const one = loose(2 * m.n);
  const head = (v0: number): number => {
    let v = v0;
    while (one[v] !== v) v = one[v] as number;
    return v;
  };
  let any = false;
  const join = (a: number, b: number): void => {
    const p = head(a);
    const q = head(b);
    if (p === q) return;
    one[Math.max(p, q)] = Math.min(p, q);
    any = true;
  };
  const node = (k: number): boolean =>
    !m.isGroup[k] && eng.has(k) && (eng.pinSide[k] as number) < 0;
  const at = (x: Float64Array, k: number): number => Math.round((x[k] as number) * 64);
  /** The first variable found at each place across: of the nodes, and of each side of the groups. */
  const first = [new Map<number, number>(), new Map<number, number>(), new Map<number, number>()];
  const stands = (found: Map<number, number>, x: number, v: number): void => {
    const mate = found.get(x);
    if (mate === undefined) found.set(x, v);
    else join(mate, v);
  };
  for (const g of list) {
    if (!m.isGroup[g]) continue;
    for (const found of first) found.clear();
    for (const k of m.kids[g] as number[]) {
      if (node(k)) stands(first[0] as Map<number, number>, at(bare.left, k), 2 * k);
      if (!m.isGroup[k] || !eng.has(k)) continue;
      if (!eng.hasPin(k, 0)) stands(first[1] as Map<number, number>, at(bare.left, k), 2 * k);
      if (!eng.hasPin(k, 1)) stands(first[2] as Map<number, number>, at(bare.right, k), 2 * k + 1);
    }
  }
  for (const { u, v } of m.edges)
    if (u !== v && node(u) && node(v) && at(bare.left, u) === at(bare.left, v)) join(2 * u, 2 * v);
  for (const { parts } of pairs) {
    for (const [, a, b] of parts) {
      if (a < 0 || b < 0) continue;
      if (node(a) && node(b)) {
        if (at(bare.left, a) === at(bare.left, b)) join(2 * a, 2 * b);
      } else if (m.isGroup[a] && m.isGroup[b]) {
        if (!eng.hasPin(a, 0) && !eng.hasPin(b, 0) && at(bare.left, a) === at(bare.left, b))
          join(2 * a, 2 * b);
        if (!eng.hasPin(a, 1) && !eng.hasPin(b, 1) && at(bare.right, a) === at(bare.right, b))
          join(2 * a + 1, 2 * b + 1);
      }
    }
  }
  if (!any) return undefined;
  for (let v = 0; v < one.length; v++) one[v] = head(v);
  return one;
}

/**
 * Which variables stand at fixed distances from others along one axis: variable v stands at `off[v]`
 * from `anchor[v]`, which hangs on none itself, so a tie never loosens one made before.
 */
class Ties {
  constructor(
    readonly anchor: Int32Array,
    readonly off: Float64Array = new Float64Array(anchor.length),
  ) {}

  copy(): Ties {
    return new Ties(this.anchor.slice(), this.off.slice());
  }

  /**
   * Sets v at distance d from base, with everything that already stands at a fixed distance from v:
   * false, and nothing changed, where v already stands at another distance from base.
   */
  tie(v: number, base: number, d: number): boolean {
    const { anchor, off } = this;
    const from = anchor[v] as number;
    const to = anchor[base] as number;
    const want = (off[base] as number) + d;
    if (from === to) return Math.abs((off[v] as number) - want) < 1e-6;
    const shift = want - (off[v] as number);
    for (let x = 0; x < anchor.length; x++) {
      if (anchor[x] !== from) continue;
      anchor[x] = to;
      off[x] = (off[x] as number) + shift;
    }
    return true;
  }
}

/** Each variable by itself. */
function loose(count: number): Int32Array {
  // a loop: `Int32Array.from` with a function to call is several times slower
  const one = new Int32Array(count);
  for (let v = 0; v < count; v++) one[v] = v;
  return one;
}

/**
 * What pulls along one axis: variable `head` towards `tail + len`, where it may not be nearer. The
 * tails are variables of their own, from `2 * n` on, that nothing else holds.
 */
interface Pulls {
  tail: number[];
  head: number[];
  len: number[];
  pull: number[];
  /** How hard the lines that end at each group pull on it. */
  onGroup: Float64Array;
  /** The groups not to be stretched: it costs them as much as it gains those lines (`holdIn`). */
  held: Uint8Array;
  /** The variables counted, those of the boxes first. */
  count: number;
}

/**
 * The graph one axis is solved on (`Alignment.minimize`): its edges, and the number each variable is
 * given in it. Kept from one solution to the next rather than made anew, as the search asks for two
 * solutions of each picture it finishes, and handed to `networkSimplex` as they are, without a copy;
 * grown where a larger one comes. Each solution writes all it reads of them.
 */
interface GraphRoom {
  tail: Int32Array;
  head: Int32Array;
  len: Float64Array;
  pull: Float64Array;
  index: Int32Array;
}

let graph: GraphRoom = roomOf(256, 256);

function roomOf(edges: number, vars: number): GraphRoom {
  return {
    tail: new Int32Array(edges),
    head: new Int32Array(edges),
    len: new Float64Array(edges),
    pull: new Float64Array(edges),
    index: new Int32Array(vars),
  };
}

/** Room for a graph of so many edges, on so many variables. */
function graphRoom(edges: number, vars: number): GraphRoom {
  if (edges > graph.tail.length || vars > graph.index.length)
    graph = roomOf(Math.max(edges, 2 * graph.tail.length), Math.max(vars, 2 * graph.index.length));
  return graph;
}

/** One solution, from the rules of the arrangement as it stands. */
class Alignment {
  private readonly n: number;
  private readonly places: Places;
  private across: Ties;
  private down: Ties;
  private readonly rules: Cons;
  /** The soft rules given up for groups drawn alike. */
  private readonly dropped: Uint8Array;
  private readonly pullsAcross: Pulls;
  /** What pulls down: nothing where only the places across are asked for (`acrossOnly`). */
  private readonly pullsDown: Pulls | undefined;
  /** Boxes folded into rows. */
  private readonly folded = new Set<number>();
  /**
   * The rules down of the last solution, and what they were made from: they read the places across
   * only through the height of each group's header, one line or two by the width the group is drawn
   * at (`Rules.headersOf`). Where every header is as high again, so are the rules.
   */
  private rulesDown: { headers: Float64Array; rules: Cons } | undefined;
  /**
   * What the places are the solution of: the ties across and down they were worked out under, the
   * rules down, and what all pulls came to. A set of ties is not changed once places are worked out
   * under it, so where the same one is asked for again, the places along that axis are the answer
   * already (`settle`).
   */
  private at:
    | {
        across: Ties;
        down?: Ties;
        rulesDown?: { headers: Float64Array; rules: Cons };
        pulledAcross: number;
        pulledDown: number;
      }
    | undefined;
  /** The columns made one turn the rules across in a circle. */
  private readonly circle: boolean;
  /** Whether variables across are one from the start: a pile as its column, or what stands in one line. */
  private readonly tied: boolean;
  /** Whether what stands in one line down is one (`inLine`). */
  private readonly lined: boolean;
  /** Whether the order across is one worked out before (`inOrder`). */
  private readonly ordered: boolean;

  constructor(
    private readonly eng: Rules,
    private readonly list: number[],
    private readonly kinship: Kinship,
    repairGroups: ReadonlySet<number> | undefined,
    private readonly columns: boolean,
    { lines, order }: Kept,
    /**
     * Only the places across are asked for. Those down are worked out only where groups are made
     * alike, whose ties read them (`tie`), and the rows are shared no further than the places
     * across hang on it (`shareTracks`).
     */
    private readonly acrossOnly = false,
  ) {
    const { m } = eng;
    this.n = m.n;
    const borders = (): Float64Array => new Float64Array(m.n);
    this.places = { left: borders(), right: borders(), top: borders(), bottom: borders() };
    for (const b of list) {
      const g = m.parent[b] as number;
      if (b !== 0 && eng.bandOf[b] && eng.layered[g] && (eng.orient[g] as number) >= 2)
        this.folded.add(g);
    }
    // Each pile that stands as one column is one: its variables across are one from the start.
    // So are the nodes that stand in one line down (`inLine`): never one on a border.
    const pins = this.pinsInLine(repairGroups, lines);
    const one = columns ? eng.columnRep(pins) : pins;
    this.columns = one !== pins;
    this.lined = lines !== undefined;
    this.tied = this.columns || this.lined;
    this.across = new Ties(one ? one.slice() : loose(2 * m.n));
    this.down = new Ties(loose(2 * m.n));
    const { cons, circle } = eng.rulesX(0, list, repairGroups, one);
    this.circle = circle === true;
    this.ordered = order !== undefined;
    for (const [a, b] of order ?? []) {
      cons.tail.push(2 * a);
      cons.head.push(2 * b);
      cons.len.push(0);
      cons.nearBorder.push(0);
      cons.extent.push(0);
      // gives way to groups drawn alike
      cons.soft.push(1);
    }
    this.rules = cons;
    this.dropped = new Uint8Array(cons.tail.length);
    this.pullsAcross = this.pulls(false);
    this.pullsDown = acrossOnly && kinship.pairs.length === 0 ? undefined : this.pulls(true);
  }

  /**
   * For the groups to repair: the nodes on the left side of each as one variable across, and those on
   * the right; with the nodes that stand in one line down (`lines`).
   */
  private pinsInLine(
    groups: ReadonlySet<number> | undefined,
    lines: Int32Array | undefined,
  ): Int32Array | undefined {
    if (!groups || groups.size === 0) return lines;
    const { eng } = this;
    const one = lines ? lines.slice() : loose(2 * this.n);
    for (const g of groups) {
      for (const side of [0, 1]) {
        const [first, ...others] = eng.pinsOn(g, side);
        for (const k of others) one[2 * k] = 2 * (first as number);
      }
    }
    return one;
  }

  /** The places, or nothing where the columns and lines made one cannot hold together with the rest. */
  solve(): Places | undefined {
    if (this.tied && this.circle) return undefined;
    if (!this.settle(this.across, this.down) && (this.tied || this.ordered)) return undefined;
    if (this.holdIn()) this.settle(this.across, this.down);
    for (const pair of this.kinship.pairs) this.makeAlike(pair);
    this.shareTracks(false);
    if (this.pullsDown) this.shareTracks(true);
    this.drawBorders();
    return this.places;
  }

  /** What pulls along one axis: the lines, the nodes of twins that stand in one line, and the lines of copies. */
  private pulls(vertical: boolean): Pulls {
    const { eng } = this;
    const { m } = eng;
    const out: Pulls = {
      tail: [],
      head: [],
      len: [],
      pull: [],
      onGroup: new Float64Array(this.n),
      held: new Uint8Array(this.n),
      count: 2 * this.n,
    };
    const add = (tail: number, head: number, len: number, pull: number): void => {
      out.tail.push(tail);
      out.head.push(head);
      out.len.push(len);
      out.pull.push(pull);
    };
    const line = (u: number, v: number, pull: number): void => {
      const g = m.isGroup[v] && !m.isGroup[u] ? v : m.isGroup[u] && !m.isGroup[v] ? u : -1;
      const node = g === v ? u : v;
      if (g > 0 && !eng.inside(node, g)) {
        // The node is pulled to between the corners of the group, and not to its near one, by two
        // variables that nothing holds, so no rule can turn in a circle. A side that carries nodes is
        // drawn through their stations, further in.
        const [near, far, middle, inNear, inFar] = vertical
          ? [2, 3, CY, CY + PAD, NH - CY + PAD]
          : [0, 1, NW / 2, PIN_INSET, PIN_INSET];
        const s = out.count++;
        const t = out.count++;
        add(s, 2 * node, 0, 0);
        add(s, 2 * g, middle - CORNER - (eng.hasPin(g, near) ? inNear : 0), pull);
        add(t, 2 * node, 0, pull);
        add(t, 2 * g + 1, middle + CORNER + (eng.hasPin(g, far) ? inFar : 0), 0);
        out.onGroup[g] = (out.onGroup[g] as number) + pull;
        return;
      }
      const s = out.count++;
      add(s, 2 * u, 0, pull);
      add(s, 2 * v, 0, pull);
    };
    for (const [ei, e] of m.edges.entries()) {
      if (!eng.has(e.u) || !eng.has(e.v)) continue;
      // In a folded line of nodes the turn leads back to the start of the next row (the eye
      // jumps there): across, it does not draw that row towards the end of this one.
      if (!vertical && !eng.rowsOfGroups[e.lca] && eng.isTurn(ei)) continue;
      const r = eng.rel(e.cu, e.cv);
      const along = (r === ABOVE || r === BELOW) === vertical;
      line(e.u, e.v, along ? PULL.along * pullOf(eng, e) : pullOf(eng, e));
    }
    for (const tp of m.twinPairs) {
      if (!tp.siblings || !eng.has(tp.a) || !eng.has(tp.b)) continue;
      if (this.stacked(tp) === vertical) continue;
      for (const [a, b] of tp.nodes) line(a, b, PULL.twins);
    }
    for (const [u, v, pull] of this.kinship.copyLines) line(u, v, pull);
    return out;
  }

  /**
   * Notes the groups that came out stretched by more than `STRETCH` towards a line that ends at them,
   * with nothing standing in that room: whether there are any. They are to be moved instead, or the line
   * is longer.
   */
  private holdIn(): boolean {
    const { eng, list, places } = this;
    const { m } = eng;
    let any = false;
    const look = (pulls: Pulls, near: Float64Array, far: Float64Array, own: number): void => {
      for (const g of list) {
        if (!pulls.onGroup[g]) continue;
        const kids = (m.kids[g] as number[]).filter((k) => eng.has(k));
        if (kids.length === 0) continue;
        const inside =
          Math.max(...kids.map((k) => far[k] as number)) -
          Math.min(...kids.map((k) => near[k] as number));
        if ((far[g] as number) - (near[g] as number) - inside <= own + STRETCH) continue;
        pulls.held[g] = 1;
        any = true;
      }
    };
    look(this.pullsAcross, places.left, places.right, 2 * PAD);
    if (this.pullsDown) look(this.pullsDown, places.top, places.bottom, 2 * PAD + GROUP_HEADER);
    // What pulls has changed: the places are the solution of what was asked before.
    if (any) this.at = undefined;
    return any;
  }

  private stacked({ a, b }: TwinPair): boolean {
    const r = this.eng.rel(a, b);
    return r === ABOVE || r === BELOW;
  }

  /**
   * The least of all pulls along one axis, under the rules `c` and what is tied. Nothing where they
   * cannot hold together. With `yielded`, a soft rule whose ends are tied to one another otherwise is
   * left out and noted there: the ties of groups written `like` come first.
   */
  private minimize(
    c: Cons,
    pulls: Pulls,
    { anchor, off }: Ties,
    yielded?: number[],
  ): Float64Array | undefined {
    const vertical = pulls === this.pullsDown;
    const bound = 2 * this.n;
    const { tail, head, len, pull, index } = graphRoom(
      c.tail.length + pulls.tail.length,
      pulls.count,
    );
    let m = 0;
    for (let e = 0; e < c.tail.length; e++) {
      if (c.soft[e] && this.dropped[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      // how far the rule leaves the two anchors apart
      const l = (c.len[e] as number) + (off[t] as number) - (off[h] as number);
      if (anchor[t] === anchor[h]) {
        // both ends hang on the same variable: the rule either holds already or cannot hold
        if (l <= 1e-6) continue;
        if (!yielded || !c.soft[e]) return undefined;
        yielded.push(e);
        continue;
      }
      tail[m] = anchor[t] as number;
      head[m] = anchor[h] as number;
      len[m] = l;
      if (c.extent[e]) {
        const g = t >> 1;
        if (!vertical && this.folded.has(g)) pull[m] = PULL.folded;
        else if (g === 0) pull[m] = PULL.whole;
        else pull[m] = PULL.box + (pulls.held[g] ? (pulls.onGroup[g] as number) : 0);
      } else pull[m] = c.nearBorder[e] ? PULL.near : 0;
      m++;
    }
    for (let e = 0; e < pulls.tail.length; e++) {
      const h = pulls.head[e] as number;
      tail[m] = pulls.tail[e] as number;
      head[m] = anchor[h] as number;
      len[m] = (pulls.len[e] as number) - (off[h] as number);
      pull[m] = pulls.pull[e] as number;
      m++;
    }
    /** The variables that take part, numbered from 0, the left or top of the whole. */
    index.fill(-1, 0, pulls.count);
    let count = 0;
    const id = (v: number): number => {
      if ((index[v] as number) < 0) index[v] = count++;
      return index[v] as number;
    };
    id(0);
    // numbered as they first come: all the tails in order, then all the heads
    for (let e = 0; e < m; e++) tail[e] = id(tail[e] as number);
    for (let e = 0; e < m; e++) head[e] = id(head[e] as number);
    // The rules must not turn in a circle once boxes are made rigid; groups written `like` are
    // rigid, so rules may turn in a circle no longer than 0 there. So they may where what stands in
    // one line is one: such a line leads from one box made rigid into the next and on, and the rules
    // between them come back to where they began.
    const x = networkSimplex(
      count,
      tail.subarray(0, m),
      head.subarray(0, m),
      len.subarray(0, m),
      pull.subarray(0, m),
      4 * count + 200,
      !yielded && !this.lined && !this.sharing,
    );
    if (!x) return undefined;
    let pulled = 0;
    for (let e = 0; e < m; e++)
      if (pull[e])
        pulled +=
          (pull[e] as number) *
          ((x[head[e] as number] as number) -
            (x[tail[e] as number] as number) -
            (len[e] as number));
    this.pulled[vertical ? 1 : 0] = pulled;
    const out = new Float64Array(bound);
    for (let v = 0; v < bound; v++) {
      const i = index[anchor[v] as number] as number;
      if (i >= 0) out[v] = (x[i] as number) + (off[v] as number);
    }
    const x0 = out[0] as number;
    for (let v = 0; v < bound; v++) out[v] = (out[v] as number) - x0;
    return out;
  }

  /** Works the places out under these ties, across and then down; false, and nothing changed, where they cannot hold. */
  private settle(across: Ties, down: Ties, yielded?: number[]): boolean {
    const { eng, list, places, pulled } = this;
    const { m } = eng;
    const { at } = this;
    // The places across were worked out under these very ties: they are the answer again.
    const sameAcross = !yielded && at?.across === across;
    let left = places.left;
    let right = places.right;
    if (sameAcross) {
      pulled[0] = at.pulledAcross;
    } else {
      const x = this.minimize(this.rules, this.pullsAcross, across, yielded);
      if (!x) return false;
      left = new Float64Array(this.n);
      right = new Float64Array(this.n);
      for (const b of list) {
        left[b] = x[2 * b] as number;
        right[b] = m.isGroup[b] ? (x[2 * b + 1] as number) : (x[2 * b] as number) + NW;
      }
    }
    if (!this.pullsDown) {
      places.left.set(left);
      places.right.set(right);
      this.at = { across, pulledAcross: pulled[0], pulledDown: 0 };
      return true;
    }
    let { rulesDown } = this;
    if (sameAcross && at.rulesDown) {
      // The places across stand, and the headers with them: the rules down are those they were
      // worked out under.
      rulesDown = at.rulesDown;
    } else {
      const headers = eng.headersOf(list, left, right);
      if (!rulesDown?.headers.every((h, i) => h === headers[i]))
        rulesDown = { headers, rules: eng.consY(list, left, right, headers) };
    }
    this.rulesDown = rulesDown;
    const { rules } = rulesDown;
    // The places down were worked out under these very ties and rules: they are the answer again.
    if (at?.down === down && at.rulesDown?.rules === rules) {
      pulled[1] = at.pulledDown;
      for (const b of list) {
        places.left[b] = left[b] as number;
        places.right[b] = right[b] as number;
      }
    } else {
      const y = this.minimize(rules, this.pullsDown, down);
      if (!y) return false;
      for (const b of list) {
        places.left[b] = left[b] as number;
        places.right[b] = right[b] as number;
        places.top[b] = y[2 * b] as number;
        places.bottom[b] = m.isGroup[b] ? (y[2 * b + 1] as number) : (y[2 * b] as number) + NH;
      }
    }
    this.at = { across, down, rulesDown, pulledAcross: pulled[0], pulledDown: pulled[1] };
    return true;
  }

  /** What all pulls come to in the last solution, across and down. */
  private readonly pulled: [number, number] = [0, 0];
  /** Rows and columns are being made one: rules may then come back to where they began. */
  private sharing = false;

  /**
   * Makes rows, or columns, one that stand nearer than a node to one another and that nothing holds
   * apart, the nearest first: each is worth `PULL.track`, and costs what the lines are drawn longer
   * for it. All nodes of the two go together, so a line that runs straight stays so.
   */
  private shareTracks(vertical: boolean): void {
    const { eng, places } = this;
    const { m } = eng;
    const at = vertical ? places.top : places.left;
    const nodes = this.list.filter((k) => {
      if (m.isGroup[k] || m.phantom[k]) return false;
      const side = eng.pinSide[k] as number;
      return side < 0 || side >= 2 !== vertical;
    });
    const apart = new Set<string>();
    this.sharing = true;
    for (;;) {
      // A trial for a row leaves the places across as they are, but for one case: ties across that
      // came without a solution (`tie`, where all stood so already) and under which no place was
      // worked out since. A trial for a row then works the places across out again under them, and
      // they stay where it is taken. So where only the places across are asked for, the rows are
      // tried no longer than that.
      if (vertical && this.acrossOnly && this.at?.across === this.across) break;
      const next = nearestTracks(nodes, at, apart);
      if (!next) break;
      if (!this.makeOne(next.nodes, vertical)) apart.add(next.key);
    }
    this.sharing = false;
  }

  /** Sets these nodes in one row, or one column, if that can be and costs no more than `PULL.track`. */
  private makeOne(nodes: readonly number[], vertical: boolean): boolean {
    const { places, pulled, at } = this;
    // the ties of the other axis stay as they are: the places along it are not worked out again
    const across = vertical ? this.across : this.across.copy();
    const down = vertical ? this.down.copy() : this.down;
    const axis = vertical ? down : across;
    const base = 2 * (nodes[0] as number);
    if (!nodes.every((k) => axis.tie(2 * k, base, 0))) return false;
    const [wasAcross, wasDown] = pulled;
    const sides = [places.left, places.right, places.top, places.bottom];
    const old = sides.map((side) => side.slice());
    if (this.settle(across, down) && pulled[0] + pulled[1] <= wasAcross + wasDown + PULL.track) {
      this.across = across;
      this.down = down;
      return true;
    }
    pulled[0] = wasAcross;
    pulled[1] = wasDown;
    for (const [i, side] of sides.entries()) side.set(old[i] as Float64Array);
    this.at = at;
    return false;
  }

  /** Gives two groups drawn alike the same inside. */
  private makeAlike(pair: Pair): void {
    const { tp, root, parts, piled } = pair;
    // The frames of sibling twins line up where they can, and are made the same in any case. A pile
    // stands in line as the one column it is where it can, and nowhere else.
    const inLine = tp.siblings && !piled;
    if ((inLine && this.tie(pair, true, true)) || this.tie(pair, false, true)) return;
    // A line of b may not lead where a's inside would put its end (`FlowParams.ahead`), and a have no
    // such line: then a takes b's inside.
    if (root === tp.a && parts.every(([, , kb]) => kb >= 0)) {
      if ((inLine && this.tie(pair, true, false)) || this.tie(pair, false, false)) return;
    }
    if (tp.written) this.giveUpFor(pair);
    else if (inLine) this.lineUp(pair);
  }

  /**
   * Puts the frames of two copies in one line, from side to side, though their insides differ: as where
   * the name of a part of one takes two lines.
   */
  private lineUp({ tp }: Pair): void {
    const across = this.across.copy();
    const down = this.down.copy();
    const axis = this.stacked(tp) ? across : down;
    for (const side of [0, 1]) if (!axis.tie(2 * tp.b + side, 2 * tp.a + side, 0)) return;
    if (!this.settle(across, down)) return;
    this.across = across;
    this.down = down;
  }

  /**
   * Ties the insides of a pair, and where `inLine` their frames, to what the first of them has now
   * (`ofA`), or the second: false, and nothing changed, where the rules do not let them.
   */
  private tie({ tp, root, parts }: Pair, inLine: boolean, ofA: boolean): boolean {
    const { left, right, top, bottom } = this.places;
    const across = this.across.copy();
    const down = this.down.copy();
    const x = (v: number): number => (v & 1 ? right : left)[v >> 1] as number;
    const y = (v: number): number => (v & 1 ? bottom : top)[v >> 1] as number;
    let holds = true;
    /** All of it stands so already, as where nothing but names tells the two apart. */
    let already = true;
    const tieX = (v: number, base: number, d: number): void => {
      holds &&= across.tie(v, base, d);
      already &&= Math.abs(x(v) - x(base) - d) < 1e-6;
    };
    const tieY = (v: number, base: number, d: number): void => {
      holds &&= down.tie(v, base, d);
      already &&= Math.abs(y(v) - y(base) - d) < 1e-6;
    };
    if (inLine) (this.stacked(tp) ? tieX : tieY)(2 * tp.b, 2 * tp.a, 0);
    const lead = ofA ? root : tp.b;
    const { m } = this.eng;
    const slots = new Map<number, readonly [number, number, number]>();
    for (const part of parts) slots.set(part[0], part);
    /** The box of one of the groups (`member`) that stands for box k of the root's inside (-1: none). */
    const boxOf = (member: number, k: number): number => {
      if (k === root) return member;
      if (member === root && root !== tp.a) return k;
      const part = slots.get(k);
      return part ? (part[member === tp.a ? 1 : 2] as number) : -1;
    };
    const own = (member: number, k: number): boolean => {
      const box = boxOf(member, k);
      return box >= 0 && !m.phantom[box] && this.eng.has(box);
    };
    const topAt = (k: number): number => y(2 * boxOf(lead, k)) - y(2 * lead);
    const bottomAt = (k: number): number => y(2 * boxOf(lead, k) + 1) - y(2 * lead);
    /**
     * How far below the top of `member` its box for k ends. A group below which none drawn like it
     * stands (`Rules.endsFree`) ends where what it holds ends: it keeps every row in which it holds a
     * part, whole, and the rows below its last part are left off. Every other group is as high as the
     * leading one. So where a part is an empty place in one of the two and not in the other, the
     * frames round it may end apart, each by what it holds itself, and every part stands where the
     * leading group has it all the same (`Rules.endsSooner`).
     */
    const bottomOf = (member: number, k: number): number => {
      if (!m.isGroup[k] || !own(member, k)) return bottomAt(k);
      const kids = (m.kids[k] as number[]).filter((c) => slots.has(c));
      /** What holds the bottom of this group in one of the two: its own parts, where it may end sooner and holds any. */
      const holding = (who: number): number[] => {
        if (!this.eng.endsFree(boxOf(who, k))) return kids;
        const parts = kids.filter((c) => own(who, c));
        return parts.length > 0 ? parts : kids;
      };
      const mine = holding(member);
      let held = Number.NEGATIVE_INFINITY;
      for (const c of mine) held = Math.max(held, bottomOf(member, c));
      // an empty place beside a part keeps the row of that part whole
      for (let more = mine.length < kids.length; more; ) {
        more = false;
        for (const c of kids) {
          if (mine.includes(c) || topAt(c) >= held - 0.5 || bottomAt(c) <= held) continue;
          held = bottomAt(c);
          more = true;
        }
      }
      // what the frame of the leading group holds as it was worked out
      let was = Number.NEGATIVE_INFINITY;
      for (const c of holding(lead)) was = Math.max(was, bottomAt(c));
      // the same to the last digit where no part is missing
      return held === was ? bottomAt(k) : bottomAt(k) + held - was;
    };
    for (const g of root === tp.a ? [tp.a, tp.b] : [root, tp.a, tp.b]) {
      tieX(2 * g + 1, 2 * g, x(2 * lead + 1) - x(2 * lead));
      tieY(2 * g + 1, 2 * g, bottomOf(g, root));
    }
    /** Gives a box in `group` the place that `from` has in the group that leads; `k` is the part it stands for. */
    const put = (box: number, group: number, from: number, k: number): void => {
      for (const side of [0, 1]) tieX(2 * box + side, 2 * group, x(2 * from + side) - x(2 * lead));
      tieY(2 * box, 2 * group, y(2 * from) - y(2 * lead));
      tieY(2 * box + 1, 2 * group, bottomOf(group, k));
    };
    for (const [k, ka, kb] of parts) {
      if (root !== tp.a) put(k, root, k, k);
      if (ka >= 0) put(ka, tp.a, ofA ? k : kb, k);
      if (kb >= 0) put(kb, tp.b, ofA ? k : kb, k);
    }
    // A line inside the two that its ends' places in the root's inside point back keeps no rule: the
    // groups written `like` are drawn as one.
    const yielded: number[] = [];
    if (!holds) return false;
    if (!already && !this.settle(across, down, tp.written ? yielded : undefined)) return false;
    for (const e of yielded) this.dropped[e] = 1;
    this.across = across;
    this.down = down;
    return true;
  }

  /**
   * Makes groups written `like` one another the same with soft rules given up for them: a line that
   * touches the two need not keep its end from standing left of its start; where that is not
   * enough, nor one that touches a group set in line with them before. A copy's parts stand where
   * the inside it takes puts them, and a line between one of them and a box outside can then not
   * hold with the rest. The rules given up stay so where it holds.
   */
  private giveUpFor(pair: Pair): void {
    const { rules, dropped, eng } = this;
    const { a, b } = pair.tp;
    const { anchor } = this.across;
    const inPair = (v: number): boolean => eng.inside(v >> 1, a) || eng.inside(v >> 1, b);
    const inColumn = (v: number): boolean =>
      inPair(v) || anchor[v] === anchor[2 * a] || anchor[v] === anchor[2 * b];
    for (const touches of [inPair, inColumn]) {
      const given: number[] = [];
      for (let e = 0; e < rules.tail.length; e++) {
        if (!rules.soft[e] || dropped[e]) continue;
        if (touches(rules.tail[e] as number) || touches(rules.head[e] as number)) given.push(e);
      }
      if (given.length === 0) continue;
      for (const e of given) dropped[e] = 1;
      if (this.tie(pair, false, true)) return;
      for (const e of given) dropped[e] = 0;
    }
  }

  /**
   * The nodes on one side of a box stand in line, and the side is drawn through the middle of their
   * stations. An empty place kept for a group drawn alike counts as a node.
   */
  private drawBorders(): void {
    const { eng, list } = this;
    const { left, right, top, bottom } = this.places;
    for (const g of list) {
      if (g === 0 || !eng.pinsOf[g]) continue;
      const { l, r, lefts, rights } = eng.renderedSpanX(g, left, right);
      if (lefts.length > 0) left[g] = l;
      if (rights.length > 0) right[g] = r;
      for (const k of lefts) left[k] = l - NW / 2;
      for (const k of rights) left[k] = r - NW / 2;
      const tops = eng.pinsOn(g, 2);
      const bottoms = eng.pinsOn(g, 3);
      const y = Math.min(...tops.map((k) => top[k] as number));
      const z = Math.max(...bottoms.map((k) => top[k] as number));
      for (const k of tops) top[k] = y;
      for (const k of bottoms) top[k] = z;
      if (tops.length > 0) top[g] = y + CY;
      if (bottoms.length > 0) bottom[g] = z + CY;
    }
  }
}
