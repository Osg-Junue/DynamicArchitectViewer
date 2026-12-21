/**
 * The final coordinates of an arrangement (`align`): by its rules (`rules.ts`), the room of names and
 * labels counted, with the lines as short as they can be, across and then down (`networkSimplex`).
 * Then groups built the same way are given exactly the same inside, deepest first.
 *
 * Each border of a box is a variable, as in `Cons`: `2 * b` its left or top one, `2 * b + 1` its right
 * or bottom one.
 */
import { GROUP_HEADER, STATION_SIZE } from '../metrics';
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

/** How hard each thing pulls, besides the first line onward of a node (`FlowParams.mainAlign`). */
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
};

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
 * The final coordinates of the boxes of `list`. The nodes on the sides of `repairGroups` are set in one
 * line each from the start (`Engine.finish`). With `inLine`, nodes that the room of a text set a
 * little out of their line down are set in line again (`keptInLine`), where `inLine` takes the
 * places that come of it for those worked out without.
 */
export function align(
  eng: Rules,
  list: number[],
  kinship: Kinship,
  repairGroups?: ReadonlySet<number>,
  inLine?: Taken,
): Places {
  eng.withLabels = true;
  eng.copyMaps = kinship.copyMaps;
  // Columns that `liveColumns` lets through and whose rules turn in a circle all the same would
  // leave every box at the origin with no size: drawn without the columns instead.
  const solve: Solve = (lines, held) => {
    for (const columns of [true, false]) {
      const alignment = new Alignment(eng, list, kinship, repairGroups, columns, lines, held);
      const places = alignment.solve(inLine !== undefined);
      if (places) return { places, solved: alignment.solved ?? places };
    }
    return undefined;
  };
  const free = solve() as Solution;
  const places = (inLine && keptInLine(eng, list, free, solve, inLine)) || free.places;
  eng.copyMaps = undefined;
  eng.withLabels = false;
  return places;
}

/**
 * Works the places out: as the lines pull alone, or with everything where `held` has it but for the
 * nodes made one variable across in `lines` (for the left of each box, the variable it stands as),
 * which stand where the lines pull them. Nothing where that cannot hold together with the rules.
 */
type Solve = (lines?: Int32Array, held?: Places) => Solution | undefined;

/** Whether the places `kept`, with nodes set in line, may be taken for `free`, those worked out without. */
export type Taken = (free: Places, kept: Places) => boolean;

/**
 * Places, and the same as they were worked out (`solved`), before the sides of groups that carry
 * nodes were drawn further in, through their stations (`Alignment.drawBorders`).
 */
interface Solution {
  places: Places;
  solved: Places;
}

/**
 * As far off the middle of a station as a line may meet it and still be drawn straight
 * (`PORT_REACH` in `scene/routeGrid.ts`).
 */
const STRAIGHT = 12;

/**
 * The places with the nodes set in line again that the room of a text has set a little out of their
 * line down. Every node has the same place so that columns stand over columns, and only texts ask
 * for more: a longer name beside the border of its group or beside another node, the name of a
 * group past which a line comes down, a label on a line. Each moves the one node it is written at
 * by a few units and leaves the others of its column where they were, which reads as one column
 * with a jog, and puts two bends into a line that would run straight down it.
 *
 * So the places are worked out once with no room for any text, and the nodes that stand in one line
 * there, and near it but not in it with the texts (`nodesInLine`), are set in one line. Nothing else
 * is to change for it: every frame and every other node stays where it is (`Alignment.hold`), so no
 * zone is made wider, which would open other ways to the lines, and nothing moves that stands well.
 *
 * And no line is to pay for it. A node that stands straight above or below the other end of one of
 * its lines stays there, and the others of its line of nodes come to it (`standing`); a line of
 * nodes without such a node is one variable across, and stands where the lines pull it. No line that
 * runs straight down in `free`, or near enough to be drawn so (`STRAIGHT`), may come further off.
 * Where the lines of nodes cannot all be set so, for want of room between what stands beside them,
 * for a line they bend, or as the places that come of them are not `taken`, they are tried one
 * after another, and one that cannot be set with those before it is given up: its nodes stay as the
 * texts set them.
 *
 * Nothing where no node is set in line.
 */
function keptInLine(
  eng: Rules,
  list: readonly number[],
  free: Solution,
  solve: Solve,
  taken: Taken,
): Places | undefined {
  const { m } = eng;
  const lineOf = nodesInLine(eng, list, free.places, solve);
  if (!lineOf) return undefined;
  const stands = standing(eng, lineOf, free.places);
  /** The lines that run straight, with how far off each is. */
  const straight: Array<[number, number]> = [];
  for (let ei = 0; ei < m.edges.length; ei++) {
    const off = offStraight(eng, ei, free.places);
    if (off <= STRAIGHT) straight.push([ei, off]);
  }
  /** The places with these lines of nodes set (all of them where none is named), where that can be. */
  const setIn = (lines?: ReadonlySet<number>): Places | undefined => {
    const held = { ...free.solved, left: free.solved.left.slice() };
    const first = new Map<number, number>();
    const one = loose(2 * m.n);
    let pulled = false;
    let moved = false;
    for (let k = 0; k < m.n; k++) {
      const line = lineOf[k] as number;
      if (line < 0 || (lines && !lines.has(line))) continue;
      const x = stands[line] as number;
      const head = first.get(line);
      if (!Number.isNaN(x)) {
        moved ||= Math.abs((held.left[k] as number) - x) >= 0.5;
        held.left[k] = x;
      } else if (head === undefined) first.set(line, k);
      else {
        one[2 * k] = 2 * head;
        pulled = true;
      }
    }
    if (!pulled && !moved) return undefined;
    const places = solve(pulled ? one : undefined, held)?.places;
    if (!places || !taken(free.places, places)) return undefined;
    for (const [ei, off] of straight)
      if (offStraight(eng, ei, places) > off + 0.5) return undefined;
    return places;
  };
  const all = setIn();
  if (all) return all;
  const kept = new Set<number>();
  let best: Places | undefined;
  for (const line of new Set(lineOf)) {
    if (line < 0) continue;
    kept.add(line);
    const places = setIn(kept);
    if (places) best = places;
    else kept.delete(line);
  }
  return best;
}

/**
 * For each line of nodes (`nodesInLine`), where it is to stand across: at the node of it that stands
 * straight above or below the other end of one of its lines, a node outside the line of nodes; NaN
 * where there is no such node. A second such node of one line of nodes, straight over an end that
 * stands elsewhere, is let out of the line of nodes (`lineOf`): it stands aside for its own line.
 * Two lines of nodes joined by a line that runs straight from a node of the one to a node of the
 * other are made one, as they can only move together.
 */
function standing(eng: Rules, lineOf: Int32Array, { left }: Places): Float64Array {
  const { m } = eng;
  const stands = new Float64Array(m.n).fill(Number.NaN);
  const upright = m.edges.filter(
    ({ u, v }) =>
      u !== v &&
      eng.has(u) &&
      eng.has(v) &&
      !m.isGroup[u] &&
      !m.isGroup[v] &&
      Math.abs((left[u] as number) - (left[v] as number)) < 0.5,
  );
  for (const { u, v } of upright) {
    const a = lineOf[u] as number;
    const b = lineOf[v] as number;
    if (a < 0 || b < 0 || a === b) continue;
    for (let k = 0; k < m.n; k++) if (lineOf[k] === b) lineOf[k] = a;
  }
  for (const { u, v } of upright) {
    if ((lineOf[u] as number) >= 0 === (lineOf[v] as number) >= 0) continue;
    const k = (lineOf[u] as number) >= 0 ? u : v;
    const line = lineOf[k] as number;
    if (Number.isNaN(stands[line] as number)) stands[line] = left[k] as number;
    else if (Math.abs((stands[line] as number) - (left[k] as number)) >= 0.5) lineOf[k] = -1;
  }
  return stands;
}

/**
 * For each node that the room of a text has set out of its line down, and each node of that line,
 * the line: a number of its own for each, -1 for every other node. Nothing where there is none.
 *
 * A line is made of nodes that one box holds directly (none on its border) and that stand at one
 * place across where no text asks for room; with the texts (`free`), each of them less than a
 * station's width from the next, and not all at one place. Such nodes read as one column with a
 * jog, and each stands in the way of a line down from the other already. A node that stands further
 * off was not moved by the room of a text alone: with its box wider for the texts, a line has drawn
 * the node along its way, and set in line again it could stand in the way of another.
 */
function nodesInLine(
  eng: Rules,
  list: readonly number[],
  free: Places,
  solve: Solve,
): Int32Array | undefined {
  const { m } = eng;
  const written = eng.names;
  const none = new Float64Array(m.n);
  eng.names = { ...written, over: none, minW: none, titleEnd: none, labelNeed: new Map() };
  const bare = solve()?.places;
  eng.names = written;
  if (!bare) return undefined;
  const lineOf = new Int32Array(m.n).fill(-1);
  let lines = 0;
  const at = new Map<number, number[]>();
  for (const g of list) {
    if (!m.isGroup[g]) continue;
    at.clear();
    for (const k of m.kids[g] as number[]) {
      if (m.isGroup[k] || !eng.has(k) || (eng.pinSide[k] as number) >= 0) continue;
      const x = Math.round((bare.left[k] as number) * 64);
      const line = at.get(x);
      if (line) line.push(k);
      else at.set(x, [k]);
    }
    for (const line of at.values()) {
      if (line.length < 2) continue;
      line.sort((p, q) => (free.left[p] as number) - (free.left[q] as number));
      // each run of nodes less than a station's width from the next, where not all stand at one place
      for (let from = 0, to = 1; to <= line.length; to++) {
        const next = to < line.length ? (free.left[line[to] as number] as number) : Infinity;
        if (next - (free.left[line[to - 1] as number] as number) < STATION_SIZE) continue;
        const spread =
          (free.left[line[to - 1] as number] as number) -
          (free.left[line[from] as number] as number);
        if (spread >= 0.5) {
          for (let i = from; i < to; i++) lineOf[line[i] as number] = lines;
          lines++;
        }
        from = to;
      }
    }
  }
  return lines > 0 ? lineOf : undefined;
}

/**
 * How far a line is from running straight down at these places: between two nodes, how far the one
 * stands aside of the other; between a node and a group it is not in, how far the node stands
 * outside the corners of the group, as far in as a line to the group may end (`Alignment.pulls`).
 * Infinity for any other line.
 */
function offStraight(eng: Rules, ei: number, { left, right }: Places): number {
  const { m } = eng;
  const { u, v } = m.edges[ei] as { u: number; v: number };
  if (!eng.has(u) || !eng.has(v) || u === v) return Number.POSITIVE_INFINITY;
  if (!m.isGroup[u] && !m.isGroup[v]) return Math.abs((left[u] as number) - (left[v] as number));
  if (m.isGroup[u] && m.isGroup[v]) return Number.POSITIVE_INFINITY;
  const [g, node] = m.isGroup[u] ? [u, v] : [v, u];
  if (g === 0 || eng.inside(node, g)) return Number.POSITIVE_INFINITY;
  const x = (left[node] as number) + NW / 2;
  const from = (left[g] as number) + CORNER + (eng.hasPin(g, 0) ? PIN_INSET : 0);
  const to = (right[g] as number) - CORNER - (eng.hasPin(g, 1) ? PIN_INSET : 0);
  return Math.max(0, from - x, x - to);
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
  private readonly pullsDown: Pulls;
  /** Boxes folded into rows. */
  private readonly folded = new Set<number>();
  /**
   * The rules down of the last solution, and what they were made from: they read the places across
   * only through the width each group is drawn (`renderedSpanX`, for the room of its name). Where
   * every width is the same again, so are the rules.
   */
  private rulesDown: { widths: Float64Array; rules: Cons } | undefined;
  /** The columns made one turn the rules across in a circle. */
  private readonly circle: boolean;
  /** Whether variables across are one from the start: a pile as its column, or nodes in their line. */
  private readonly tied: boolean;
  /** The places as `solve` worked them out, where it was asked to note them. */
  solved: Places | undefined;
  /** Whether boxes are held where they were (`hold`), and whether all of them could be set there. */
  private readonly holds: boolean;
  private readonly held: boolean;

  constructor(
    private readonly eng: Rules,
    private readonly list: number[],
    private readonly kinship: Kinship,
    repairGroups: ReadonlySet<number> | undefined,
    private readonly columns: boolean,
    lines?: Int32Array,
    held?: Places,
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
    // So are the nodes kept in one line down (`keptInLine`): never one on a border.
    const pins = this.pinsInLine(repairGroups, lines);
    const one = columns ? eng.columnRep(pins) : pins;
    this.columns = one !== pins;
    this.tied = this.columns || lines !== undefined;
    this.across = new Ties(one ? one.slice() : loose(2 * m.n));
    this.down = new Ties(loose(2 * m.n));
    this.holds = held !== undefined;
    this.held = !held || this.hold(held, lines);
    const { cons, circle } = eng.rulesX(0, list, repairGroups, one);
    this.circle = circle === true;
    this.rules = cons;
    this.dropped = new Uint8Array(cons.tail.length);
    this.pullsAcross = this.pulls(false);
    this.pullsDown = this.pulls(true);
  }

  /**
   * Sets everything where `held` has it, across and down, but for the nodes made one variable in
   * `lines`, across: they alone are left to move (`keptInLine`). Whether that could be done.
   */
  private hold({ left, right, top, bottom }: Places, lines: Int32Array | undefined): boolean {
    const { m } = this.eng;
    const inLine = new Uint8Array(this.n);
    if (lines) {
      for (let k = 0; k < this.n; k++) {
        if (lines[2 * k] === 2 * k) continue;
        inLine[k] = 1;
        inLine[(lines[2 * k] as number) >> 1] = 1;
      }
    }
    let done = true;
    for (const b of this.list) {
      done &&= this.down.tie(2 * b, 0, (top[b] as number) - (top[0] as number));
      if (!inLine[b]) done &&= this.across.tie(2 * b, 0, (left[b] as number) - (left[0] as number));
      if (!m.isGroup[b]) continue;
      done &&= this.down.tie(2 * b + 1, 0, (bottom[b] as number) - (top[0] as number));
      done &&= this.across.tie(2 * b + 1, 0, (right[b] as number) - (left[0] as number));
    }
    return done;
  }

  /**
   * For the groups to repair: the nodes on the left side of each as one variable across, and those on
   * the right; with the nodes kept in one line down (`lines`).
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

  /**
   * The places, or nothing where the columns and lines made one, or what is held, cannot hold
   * together with the rest. With `note`, the places are also kept as they were worked out (`solved`).
   */
  solve(note = false): Places | undefined {
    if (!this.held || (this.tied && this.circle)) return undefined;
    if (!this.settle(this.across, this.down) && (this.tied || this.holds)) return undefined;
    if (this.holdIn()) this.settle(this.across, this.down);
    for (const pair of this.kinship.pairs) this.makeAlike(pair);
    if (note) {
      const { left, right, top, bottom } = this.places;
      this.solved = {
        left: left.slice(),
        right: right.slice(),
        top: top.slice(),
        bottom: bottom.slice(),
      };
    }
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
    look(this.pullsDown, places.top, places.bottom, 2 * PAD + GROUP_HEADER);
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
    // rigid, so rules may turn in a circle no longer than 0 there, and so they may round a node
    // between boxes that are held where they were.
    const x = networkSimplex(
      count,
      tail.subarray(0, m),
      head.subarray(0, m),
      len.subarray(0, m),
      pull.subarray(0, m),
      4 * count + 200,
      !yielded && !this.holds,
    );
    if (!x) return undefined;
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
    const { eng, list, places } = this;
    const { m } = eng;
    const x = this.minimize(this.rules, this.pullsAcross, across, yielded);
    if (!x) return false;
    const left = new Float64Array(this.n);
    const right = new Float64Array(this.n);
    for (const b of list) {
      left[b] = x[2 * b] as number;
      right[b] = m.isGroup[b] ? (x[2 * b + 1] as number) : (x[2 * b] as number) + NW;
    }
    const widths = new Float64Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const b = list[i] as number;
      if (b === 0 || !m.isGroup[b]) continue;
      const { l, r } = eng.renderedSpanX(b, left, right);
      widths[i] = r - l;
    }
    if (!this.rulesDown?.widths.every((w, i) => w === widths[i]))
      this.rulesDown = { widths, rules: eng.consY(list, left, right) };
    const y = this.minimize(this.rulesDown.rules, this.pullsDown, down);
    if (!y) return false;
    for (const b of list) {
      places.left[b] = left[b] as number;
      places.right[b] = right[b] as number;
      places.top[b] = y[2 * b] as number;
      places.bottom[b] = m.isGroup[b] ? (y[2 * b + 1] as number) : (y[2 * b] as number) + NH;
    }
    return true;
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
    for (const g of root === tp.a ? [tp.a, tp.b] : [root, tp.a, tp.b]) {
      tieX(2 * g + 1, 2 * g, x(2 * lead + 1) - x(2 * lead));
      tieY(2 * g + 1, 2 * g, y(2 * lead + 1) - y(2 * lead));
    }
    /** Gives a box in `group` the place that `from` has in the group that leads. */
    const put = (box: number, group: number, from: number): void => {
      for (const side of [0, 1]) {
        tieX(2 * box + side, 2 * group, x(2 * from + side) - x(2 * lead));
        tieY(2 * box + side, 2 * group, y(2 * from + side) - y(2 * lead));
      }
    };
    for (const [k, ka, kb] of parts) {
      if (root !== tp.a) put(k, root, k);
      if (ka >= 0) put(ka, tp.a, ofA ? k : kb);
      if (kb >= 0) put(kb, tp.b, ofA ? k : kb);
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
