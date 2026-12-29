/**
 * The final places of an arrangement, on a grid (`Grid.places`).
 *
 * Every node stands in a cell: a column and a row of ONE grid that all zones share. A group is the
 * rectangle of the cells its parts stand in. So nodes of different zones stand in line wherever
 * they share a column or a row, a line between two of them runs straight, and a picture has few
 * rows and columns for the eye to find. What it costs: a row is one place down for all that stands
 * in it, so two zones side by side have their rows at the same heights, as far apart as the frames
 * of either need; columns alike.
 *
 * The places are worked out in two steps.
 *
 * 1. **The cells** (`cells`). What stands left of or above what is the arrangement's (`rel`); the
 *    cells keep it, with the lines as short as they can be, counted in whole cells: one small exact
 *    solve an axis (`networkSimplex`), where every thing pulls as hard as `PULL` says. Groups drawn
 *    alike take the inside of the one at the head of their leaders, cell for cell, and sibling
 *    groups drawn alike stand in line. The cells read no name and no label: a text never moves a
 *    part into another cell.
 * 2. **The places** (`across`, `down`), by rule, with nothing to solve: column c + 1 stands a node
 *    and a gap right of column c, and further where two parts need the room: for the frames between
 *    them, the gap, a name, a label. Rows alike. A frame stands tight round what it holds. So a
 *    text makes room for the whole column, or row, it is written in, and the picture with its texts
 *    is the picture without them, stretched.
 */
import { EMPTY_GROUP_CONTENT, headerHeightOf, zoneLabelWidth } from '../metrics';
import type { CellSnap } from './arrangement';
import { BOX_LINKED, type Edge, LINKED } from './model';
import { networkSimplex } from './networkSimplex';
import * as P from './params';
import { partsOf, partsOfFollower } from './piles';
import type { Rules } from './rules';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const CY = P.CY;
const NH = P.NH;
const NW = P.NW;
const PAD = P.PAD;
const PIN_CLEAR = P.PIN_CLEAR;
const PIN_CORNER = P.PIN_CORNER;

/** What is left between the texts of two nodes side by side, and between those of a node and its zone's border. */
const TEXT_GAP = 24;
const TEXT_INSET = 8;

/** How hard each thing pulls in the cells, besides the main line onward of a node (`FlowParams.mainAlign`). */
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

/** No box. */
const NONE: number[] = [];

/** Where each box stands. */
export interface Places {
  left: Float64Array;
  right: Float64Array;
  top: Float64Array;
  bottom: Float64Array;
}

/** A group that is drawn like another: the box at the head of its leaders, and what stands for what. */
interface Like {
  group: number;
  root: number;
  /** Each box inside the root, and the box inside the group that stands for it. */
  parts: Array<readonly [number, number]>;
}

/** A line inside a group drawn like another, as a line between the boxes of the head of its leaders. */
interface CopyLine {
  edge: number;
  group: number;
  u: number;
  v: number;
}

/** Rules between lines (columns, or rows): line `to[i]` stands `far[i]` or more after line `from[i]`. */
interface Steps {
  from: number[];
  to: number[];
  far: number[];
}

/** Room for `count` numbers in `a`, what it holds kept. */
function ints(a: Int32Array, count: number): Int32Array {
  if (a.length >= count) return a;
  const more = new Int32Array(Math.max(count, 2 * a.length));
  more.set(a);
  return more;
}

function floats(a: Float64Array, count: number): Float64Array {
  if (a.length >= count) return a;
  const more = new Float64Array(Math.max(count, 2 * a.length));
  more.set(a);
  return more;
}

/**
 * Two groups drawn alike keep one another's room: the larger of what the two have (`room`) is the
 * least each is given from now on (`floor`). Whether the two had not the same.
 */
function share(floor: Float64Array, room: Float64Array, a: number, b: number): boolean {
  const ra = room[a] as number;
  const rb = room[b] as number;
  const most = Math.max(ra, rb, floor[a] as number, floor[b] as number);
  floor[a] = most;
  floor[b] = most;
  return Math.abs(ra - rb) > 1e-9;
}

/**
 * The rules and pulls of one axis, in whole cells: rule e asks that variable `head[e]` stands `len[e]`
 * cells or more after `tail[e]`, and each cell more between the two costs `pull[e]`. Variables can be
 * tied: set at a fixed distance from one another.
 */
export class Axis {
  private tail: Int32Array = new Int32Array(512);
  private head: Int32Array = new Int32Array(512);
  private len: Float64Array = new Float64Array(512);
  private pull: Float64Array = new Float64Array(512);
  private count = 0;
  /** Rules kept only where they can hold with the others, in the order they are asked: tail, head, len. */
  private readonly soft: number[] = [];
  private vars = 0;
  /** The ties, a forest: variable v stands `off[v]` cells after `up[v]`. */
  private up: Int32Array = new Int32Array(256);
  private off: Float64Array = new Float64Array(256);
  /** How far after the variable `find` returned the one asked for stands. */
  private at = 0;
  // What a solve works in, kept from one to the next.
  private id: Int32Array = new Int32Array(256);
  private rt: Int32Array = new Int32Array(512);
  private rh: Int32Array = new Int32Array(512);
  private rl: Float64Array = new Float64Array(512);
  private rw: Float64Array = new Float64Array(512);
  private first: Int32Array = new Int32Array(256);
  private next: Int32Array = new Int32Array(512);
  private seen: Int32Array = new Int32Array(256);
  private stamp = 0;
  /** Of the rules as `reduce` left them: how many variables, how many rules, how many of those asked for. */
  private nodes = 0;
  private edges = 0;
  private kept = 0;
  private readonly stack: number[] = [];

  /** Starts anew, with so many variables, none tied. */
  begin(vars: number): void {
    this.count = 0;
    this.soft.length = 0;
    this.vars = 0;
    for (let v = 0; v < vars; v++) this.variable();
  }

  variable(): number {
    const v = this.vars++;
    this.up = ints(this.up, this.vars);
    this.off = floats(this.off, this.vars);
    this.up[v] = v;
    this.off[v] = 0;
    return v;
  }

  /** Adds a rule, and gives its number. */
  rule(tail: number, head: number, len: number, pull = 0): number {
    const e = this.count++;
    if (e >= this.tail.length) {
      this.tail = ints(this.tail, e + 1);
      this.head = ints(this.head, e + 1);
      this.len = floats(this.len, e + 1);
      this.pull = floats(this.pull, e + 1);
    }
    this.tail[e] = tail;
    this.head[e] = head;
    this.len[e] = len;
    this.pull[e] = pull;
    return e;
  }

  /** Sets how hard rule e pulls. */
  weigh(e: number, pull: number): void {
    this.pull[e] = pull;
  }

  /** Asks for a rule that is kept only where it can hold with all the others, those asked before it too. */
  ask(tail: number, head: number, len: number): void {
    this.soft.push(tail, head, len);
  }

  /** The variable v hangs on, at the root of its ties; `at` is then how far after it v stands. */
  private find(v: number): number {
    const { up, off } = this;
    let root = v;
    let d = 0;
    while (up[root] !== root) {
      d += off[root] as number;
      root = up[root] as number;
    }
    // every variable on the way hangs on the root itself from now on
    let x = v;
    let dx = d;
    while (up[x] !== x) {
      const above = up[x] as number;
      const step = off[x] as number;
      up[x] = root;
      off[x] = dx;
      dx -= step;
      x = above;
    }
    this.at = d;
    return root;
  }

  /** Sets v at d cells after `base`: false, and nothing changed, where it already stands otherwise. */
  tie(v: number, base: number, d: number): boolean {
    const rv = this.find(v);
    const ov = this.at;
    const rb = this.find(base);
    const ob = this.at;
    if (rv === rb) return Math.abs(ov - ob - d) < 1e-6;
    this.up[rv] = rb;
    this.off[rv] = ob + d - ov;
    return true;
  }

  /** The ties as they stand, to come back to (`untie`). */
  ties(): { up: Int32Array; off: Float64Array } {
    return { up: this.up.slice(0, this.vars), off: this.off.slice(0, this.vars) };
  }

  untie({ up, off }: { up: Int32Array; off: Float64Array }): void {
    this.up.set(up);
    this.off.set(off);
  }

  /** Whether a way of rules leads from variable a to b, among those of the solve at hand. */
  private reach(a: number, b: number): boolean {
    const { first, next, rh, seen, stack } = this;
    const stamp = ++this.stamp;
    stack.length = 0;
    stack.push(a);
    seen[a] = stamp;
    while (stack.length > 0) {
      const v = stack.pop() as number;
      for (let e = first[v] as number; e >= 0; e = next[e] as number) {
        const h = rh[e] as number;
        if (h === b) return true;
        if (seen[h] !== stamp) {
          seen[h] = stamp;
          stack.push(h);
        }
      }
    }
    return false;
  }

  /**
   * The rules between the variables that stand for themselves under the ties, into `rt`, `rh`, `rl`
   * and `rw`: `edges` of them between `nodes` variables, `kept` of the rules asked for among them.
   * False where a rule cannot hold with the ties.
   */
  private reduce(): boolean {
    const { tail, head, len, pull, soft, vars } = this;
    const most = this.count + soft.length / 3;
    this.id = ints(this.id, vars);
    this.rt = ints(this.rt, most);
    this.rh = ints(this.rh, most);
    this.rl = floats(this.rl, most);
    this.rw = floats(this.rw, most);
    const { id, rt, rh, rl, rw } = this;
    id.fill(-1, 0, vars);
    let k = 0;
    let m = 0;
    this.kept = 0;
    for (let e = 0; e < this.count; e++) {
      const t = this.find(tail[e] as number);
      const ot = this.at;
      const h = this.find(head[e] as number);
      const l = (len[e] as number) + ot - this.at;
      if (t === h) {
        // both ends are tied to one another: the rule holds already, or cannot hold
        if (l > 1e-6) return false;
        continue;
      }
      if ((id[t] as number) < 0) id[t] = k++;
      if ((id[h] as number) < 0) id[h] = k++;
      rt[m] = id[t] as number;
      rh[m] = id[h] as number;
      rl[m] = l;
      rw[m] = pull[e] as number;
      m++;
    }
    if (soft.length > 0) {
      // each rule asked for is kept where no way leads back from its end to its start
      this.first = ints(this.first, vars);
      this.next = ints(this.next, most);
      this.seen = ints(this.seen, vars);
      const { first, next } = this;
      first.fill(-1, 0, vars);
      for (let e = 0; e < m; e++) {
        const t = rt[e] as number;
        next[e] = first[t] as number;
        first[t] = e;
      }
      for (let i = 0; i < soft.length; i += 3) {
        const t = this.find(soft[i] as number);
        const ot = this.at;
        const h = this.find(soft[i + 1] as number);
        const l = (soft[i + 2] as number) + ot - this.at;
        if (t === h) {
          if (l <= 1e-6) this.kept++;
          continue;
        }
        if ((id[t] as number) < 0) id[t] = k++;
        if ((id[h] as number) < 0) id[h] = k++;
        const it = id[t] as number;
        const ih = id[h] as number;
        if (this.reach(ih, it)) continue;
        rt[m] = it;
        rh[m] = ih;
        rl[m] = l;
        rw[m] = 0;
        next[m] = first[it] as number;
        first[it] = m;
        m++;
        this.kept++;
      }
    }
    this.nodes = k;
    this.edges = m;
    return true;
  }

  /**
   * How many of the rules asked for (`ask`) hold under the ties as they stand, or -1 where the
   * rules cannot hold together with them: nothing is solved for it.
   */
  holds(): number {
    if (!this.reduce()) return -1;
    const { rt, rh, rl, nodes, edges } = this;
    // The least places that keep every rule, gone over until nothing moves: rules that turn in a
    // circle longer than 0 never settle.
    const at = new Float64Array(nodes);
    for (let round = 0; round <= nodes; round++) {
      let moved = false;
      for (let e = 0; e < edges; e++) {
        const least = (at[rt[e] as number] as number) + (rl[e] as number);
        if (least > (at[rh[e] as number] as number) + 1e-9) {
          at[rh[e] as number] = least;
          moved = true;
        }
      }
      if (!moved) return this.kept;
    }
    return -1;
  }

  /**
   * Where every variable stands with the pulls at their least, under the rules and the ties; nothing
   * where a rule cannot hold with the ties, or the rules cannot hold together.
   */
  solve(): Float64Array | undefined {
    if (!this.reduce()) return undefined;
    const { id, rt, rh, rl, rw, vars, nodes: k, edges: m } = this;
    const x = networkSimplex(
      k,
      rt.subarray(0, m),
      rh.subarray(0, m),
      rl.subarray(0, m),
      rw.subarray(0, m),
      4 * k + 200,
    );
    if (!x) return undefined;
    const out = new Float64Array(vars);
    for (let v = 0; v < vars; v++) {
      const i = id[this.find(v)] as number;
      out[v] = (i >= 0 ? (x[i] as number) : 0) + this.at;
    }
    return out;
  }
}

/**
 * The grid of one engine: what is the same for every arrangement of its diagram is worked out once,
 * and what a finish works in is kept from one to the next.
 */
export class Grid {
  private readonly n: number;
  /** The groups drawn like another, the deepest first. */
  private readonly likes: Like[] = [];
  /** How deep each of `likes` stands in the diagram. */
  private readonly likeDepth: number[] = [];
  /** The lines inside groups drawn like another, as lines of the head of their leaders. */
  private readonly copyLines: CopyLine[] = [];
  /**
   * Every two groups that keep one another's room and steps in the places, and whether a written
   * `like` makes them so: a group written `like` another and that one, and the groups that stand for
   * one another inside the two; so too twins that hold no group written `like`. Twins that hold
   * such groups keep their own: the room of a group written `like` another is shared with those
   * written like it, and with no other.
   */
  private readonly kin: Array<readonly [number, number, boolean]> = [];
  /**
   * The sibling groups drawn alike whose frames stand in line where they can, by how deep they
   * stand: side by side at one height, one above the other in one column. Not those of a pile,
   * which is one column where it can be and nowhere else (`Rules.columnRep`).
   */
  private readonly inLine = new Map<number, Array<readonly [number, number, boolean]>>();
  /** 1 for a group written `like` another, and for every box inside one. */
  private readonly inMember: Uint8Array;
  /** How wide the names of groups are written, by the name. */
  private readonly nameWidths = new Map<string, number>();

  // Of the finish at hand.
  private readonly on: Uint8Array;
  private readonly kidsOf: number[][];
  /** For each box with parts, its parts in its first order (`Arrangement.pp`). */
  private readonly inOrder: number[][];
  /** The variables of each box: of its first and of its last cell (one, for a box without parts). */
  private readonly lo: Int32Array;
  private readonly hi: Int32Array;
  private boxVars = 0;
  /** 1 for a group that ends where what it holds ends, and for an empty place that does not hold its bottom. */
  private readonly sooner: Uint8Array;
  private readonly hangs: Uint8Array;
  /** 1 for an empty place that stands below the end of its group, and for what it holds: it is left off the picture. */
  private readonly off: Uint8Array;
  private readonly cols = new Axis();
  private readonly rows = new Axis();
  /** The cell of each box without parts, and the cells of each group from its first to its last. */
  private readonly c0: Int32Array;
  private readonly c1: Int32Array;
  private readonly r0: Int32Array;
  private readonly r1: Int32Array;
  /** How many columns and rows the grid at hand has. */
  private columns = 0;
  private lines = 0;
  /** Whether the current spans were populated directly from `CellSnap` rather than `Arrangement`. */
  private fromCells = false;

  constructor(private readonly eng: Rules) {
    const { m, leadOf } = eng;
    const n = m.n;
    this.n = n;
    this.on = new Uint8Array(n);
    this.kidsOf = new Array(n).fill(NONE);
    this.inOrder = new Array(n).fill(NONE);
    this.lo = new Int32Array(n);
    this.hi = new Int32Array(n);
    this.sooner = new Uint8Array(n);
    this.hangs = new Uint8Array(n);
    this.off = new Uint8Array(n);
    this.c0 = new Int32Array(n);
    this.c1 = new Int32Array(n);
    this.r0 = new Int32Array(n);
    this.r1 = new Int32Array(n);
    this.inMember = new Uint8Array(n);
    const depth = new Int32Array(n);
    // a box may be numbered before the one it stands in: by the list of each box's parts
    const walk = [0];
    for (let i = 0; i < walk.length; i++) {
      const g = walk[i] as number;
      for (const k of m.kids[g] as number[]) {
        depth[k] = (depth[g] as number) + 1;
        this.inMember[k] = m.inLike[k] || this.inMember[g] ? 1 : 0;
        walk.push(k);
      }
    }
    const piled = new Set(eng.alike.map(([a, b]) => Math.min(a, b) * n + Math.max(a, b)));
    for (const { a, b, siblings, written } of m.twinPairs) {
      if (!siblings || piled.has(Math.min(a, b) * n + Math.max(a, b))) continue;
      const at = depth[a] as number;
      this.inLine.set(at, [...(this.inLine.get(at) ?? []), [a, b, written]]);
    }
    // children before their parents, by the walk backwards
    const likeIn = new Uint8Array(n);
    for (let i = walk.length - 1; i > 0; i--) {
      const b = walk[i] as number;
      if (m.inLike[b]) likeIn[b] = 1;
      if (likeIn[b]) likeIn[m.parent[b] as number] = 1;
    }
    const known = new Set<number>();
    const copied = new Set<number>();
    const followers: number[] = [];
    for (let b = 1; b < n; b++) if ((leadOf[b] as number) >= 0) followers.push(b);
    followers.sort((a, b) => (depth[b] as number) - (depth[a] as number) || a - b);
    for (const group of followers) {
      const { root, parts } = partsOf(m, leadOf, group);
      const inside = [...parts].filter(([of]) => of !== root);
      this.likes.push({ group, root, parts: inside });
      this.likeDepth.push(depth[group] as number);
      // each line once between the same two boxes, though a group in a group that follows meets it again
      const ofOwn = new Map(inside.map(([of, own]) => [own, of]));
      for (const [edge, { u, v }] of m.edges.entries()) {
        const a = ofOwn.get(u);
        const b = ofOwn.get(v);
        if (a === undefined || b === undefined || a === b) continue;
        const key = (edge * n + a) * n + b;
        if (copied.has(key)) continue;
        copied.add(key);
        this.copyLines.push({ edge, group, u: a, v: b });
      }
      const lead = leadOf[group] as number;
      const written = (m.followers.get(lead) ?? []).some((f) => f.target === group && f.written);
      if (!written && (likeIn[lead] || likeIn[group])) continue;
      for (const [of, own] of partsOfFollower(m, lead, group)) {
        // once: a group inside two groups that follow, one in the other, is met with each
        if (!m.isGroup[of] || known.has(of * n + own)) continue;
        known.add(of * n + own);
        this.kin.push([of, own, written]);
      }
    }
  }

  /** The places of the boxes of `list`, the boxes laid out (`Arrangement.boxesOf`). */
  places(list: number[]): Places {
    this.fromCells = false;
    this.cells(list);
    const n = this.n;
    const places: Places = {
      left: new Float64Array(n),
      right: new Float64Array(n),
      top: new Float64Array(n),
      bottom: new Float64Array(n),
    };
    this.across(list, places);
    this.down(list, places);
    return places;
  }

  /**
   * The places of the boxes of `list` directly from integer grid cells (`CellSnap`), skipping the
   * cell-assignment `networkSimplex` solve and reusing exact `across` and `down` pixel spacing.
   */
  placesFromCells(list: number[], snap: CellSnap): Places {
    this.fromCells = true;
    this.cellsFromSnap(list, snap);
    const n = this.n;
    const places: Places = {
      left: new Float64Array(n),
      right: new Float64Array(n),
      top: new Float64Array(n),
      bottom: new Float64Array(n),
    };
    this.across(list, places);
    this.down(list, places);
    return places;
  }

  /** Extracts the integer cell coordinates of the last `places` or `placesFromCells` call. */
  extractCells(list: number[]): CellSnap {
    const n = this.n;
    const col = new Int32Array(n).fill(-1);
    const row = new Int32Array(n).fill(-1);
    const side = this.eng.pinSide.slice();
    for (const b of list) {
      if ((this.kidsOf[b] as number[]).length === 0) {
        col[b] = this.c0[b] as number;
        row[b] = this.r0[b] as number;
      }
    }
    return { col, row, side };
  }

  /** Cell spans computed by the last `places` / `placesFromCells` call. */
  spans(): {
    c0: Int32Array;
    c1: Int32Array;
    r0: Int32Array;
    r1: Int32Array;
    on: Uint8Array;
  } {
    return { c0: this.c0, c1: this.c1, r0: this.r0, r1: this.r1, on: this.on };
  }

  /** Whether group `g` may end before its trailing phantom places, read on cell bounds. */
  endsFreeCells(g: number): boolean {
    const { eng, on, r0, r1 } = this;
    const { m } = eng;
    for (let x = g; x > 0; x = m.parent[x] as number) {
      if (!m.inLike[x]) continue;
      for (const peer of eng.peers.get(x) ?? []) {
        if (!peer.written || !on[peer.box] || m.parent[peer.box] !== m.parent[x]) continue;
        if ((r0[peer.box] as number) > (r1[x] as number)) return false;
      }
    }
    return true;
  }

  /** Populates `c0`, `c1`, `r0`, `r1`, `sooner`, `hangs`, `off`, `columns`, `lines` from `CellSnap`. */
  private cellsFromSnap(list: number[], snap: CellSnap): void {
    const { eng, n, on, kidsOf, sooner, hangs, off, c0, c1, r0, r1 } = this;
    const { m } = eng;
    on.fill(0);
    for (const b of list) on[b] = 1;
    const all = list.length === n;
    const colAt = new Map<number, number>();
    const rowAt = new Map<number, number>();
    for (const b of list) {
      let kids = NONE;
      if (m.isGroup[b]) {
        kids = m.kids[b] as number[];
        if (!all) kids = kids.filter((k) => on[k]);
      }
      kidsOf[b] = kids;
      sooner[b] = 0;
      hangs[b] = 0;
      off[b] = 0;
      if (kids.length === 0) {
        colAt.set(snap.col[b] as number, 0);
        rowAt.set(snap.row[b] as number, 0);
      }
    }
    const compress = (at: Map<number, number>): number => {
      const vals = [...at.keys()].sort((a, b) => a - b);
      for (let i = 0; i < vals.length; i++) at.set(vals[i] as number, i);
      return vals.length;
    };
    this.columns = compress(colAt);
    this.lines = compress(rowAt);
    // First bottom-up pass: raw bounds including phantoms so `endsFreeCells` can inspect rows.
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i] as number;
      const kids = kidsOf[b] as number[];
      if (kids.length === 0) {
        const c = colAt.get(snap.col[b] as number) as number;
        const r = rowAt.get(snap.row[b] as number) as number;
        c0[b] = c;
        c1[b] = c;
        r0[b] = r;
        r1[b] = r;
        continue;
      }
      let left = Number.POSITIVE_INFINITY;
      let right = -1;
      let top = Number.POSITIVE_INFINITY;
      let bottom = -1;
      for (const k of kids) {
        if ((c0[k] as number) < left) left = c0[k] as number;
        if ((c1[k] as number) > right) right = c1[k] as number;
        if ((r0[k] as number) < top) top = r0[k] as number;
        if ((r1[k] as number) > bottom) bottom = r1[k] as number;
      }
      c0[b] = left;
      c1[b] = right;
      r0[b] = top;
      r1[b] = bottom;
    }
    // Mark groups whose trailing empty places do not hold their bottom, and the phantoms that hang.
    let anySooner = false;
    for (const g of list) {
      if (g === 0 || m.phantom[g]) continue;
      const kids = kidsOf[g] as number[];
      let empty = false;
      let own = false;
      for (const k of kids) {
        if (m.phantom[k]) empty = true;
        else own = true;
      }
      if (!empty || !own || !this.endsFreeCells(g)) continue;
      sooner[g] = 1;
      anySooner = true;
      for (const k of kids) {
        if (!m.phantom[k]) continue;
        let above = false;
        for (const p of kids) {
          if (m.phantom[p]) continue;
          if ((r0[p] as number) > (r1[k] as number)) {
            above = true;
            break;
          }
        }
        if (!above) hangs[k] = 1;
      }
    }
    if (!anySooner) return;
    // Compute group own-bottom (excluding hanging phantoms) and top-down `off`.
    const ownBot = new Int32Array(n).fill(-1);
    for (const g of list) {
      if (!sooner[g]) continue;
      let bot = -1;
      for (const k of kidsOf[g] as number[]) {
        if (!hangs[k] && (r1[k] as number) > bot) bot = r1[k] as number;
      }
      ownBot[g] = bot;
    }
    for (const b of list) {
      if (b === 0) continue;
      const p = m.parent[b] as number;
      const below = hangs[b] === 1 && (r0[b] as number) > (ownBot[p] as number);
      off[b] = off[p] === 1 || below ? 1 : 0;
    }
    // Recompute bottom-up vertical bounds skipping `off` / hanging phantoms.
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i] as number;
      const kids = kidsOf[b] as number[];
      if (kids.length === 0) continue;
      let top = Number.POSITIVE_INFINITY;
      let bottom = -1;
      for (const k of kids) {
        if (off[k] && !off[b]) continue;
        if ((r0[k] as number) < top) top = r0[k] as number;
        if (!(sooner[b] && hangs[k]) && (r1[k] as number) > bottom) bottom = r1[k] as number;
      }
      if (bottom >= 0) {
        r0[b] = top;
        r1[b] = bottom;
      }
    }
  }

  /** How hard a line pulls. */
  private pullOf(e: Edge): number {
    return e.kind !== 0 ? PULL.other : e.main ? this.eng.prm.mainAlign : PULL.flow;
  }

  /**
   * The rules and pulls of one axis among the boxes laid out.
   *
   * - A group reaches from its first part to its last, and no further: the lines that end at it
   *   cannot stretch it, as its size pulls as hard as they do, and more.
   * - Of two parts of one box, the one that stands left of the other (above it, down) ends a cell
   *   or more before the other begins.
   * - A node on a border stands in the first or the last cell of its group; one on the top or the
   *   bottom stands between the nodes on the sides.
   * - A pile of groups written `like` that stands as one column is one (`Rules.columnRep`), where
   *   `columns` asks for it.
   * - Down, a group written `like` with none of its pile below it ends where what it holds ends
   *   (`sooner`): an empty place does not hold its bottom (`hangs`), unless a part of its own stands
   *   below that place, and what stands below the group may stand beside such a place. Inside a
   *   group written `like` nothing moves for an empty place: what stands below a group there stands
   *   below its empty places as well (`belowPlaces`).
   * - Across, a line between two boxes one above the other does not end to the left of its start,
   *   and one written one way that leads up ends a cell or more to the right of it: asked one by
   *   one, the lines of work first, then the round trips, then the static ones and the responses,
   *   and kept where it can hold. A line of work that leads down is under none: it may end on
   *   either side of its start.
   */
  private rules(axis: Axis, list: number[], vertical: boolean, columns: boolean): void {
    const { eng, n, on, lo, hi, kidsOf, inOrder, sooner, hangs } = this;
    const { m, prm, pm } = eng;
    axis.begin(this.boxVars);
    const extent = new Int32Array(n).fill(-1);
    const onGroup = new Float64Array(n);
    const folded = new Uint8Array(n);
    for (const g of list) {
      const kids = kidsOf[g] as number[];
      if (kids.length === 0) continue;
      extent[g] = axis.rule(lo[g] as number, hi[g] as number, 0);
      const ends = vertical && sooner[g] === 1;
      for (const k of kids) {
        axis.rule(lo[g] as number, lo[k] as number, 0, PULL.near);
        if (!(ends && hangs[k])) axis.rule(hi[k] as number, hi[g] as number, 0);
        if (eng.bandOf[k] && eng.layered[g] && (eng.orient[g] as number) >= 2) folded[g] = 1;
      }
      // Of the parts that stand before a part, only those nothing stands between: the others follow.
      const order = inOrder[g] as number[];
      const keep = vertical && this.inMember[g] === 1;
      for (let i = 0; i < order.length; i++) {
        const a = order[i] as number;
        const pa = pm[a] as number;
        let nearest = vertical ? -1 : Number.POSITIVE_INFINITY;
        for (let j = i + 1; j < order.length; j++) {
          const b = order[j] as number;
          const pb = pm[b] as number;
          if (vertical ? pb > pa || pb < nearest : pb < pa || pb > nearest) continue;
          nearest = pb;
          axis.rule(hi[a] as number, lo[b] as number, 1);
          if (keep) this.belowPlaces(axis, a, b);
        }
      }
      const pins = g === 0 ? undefined : eng.pinsOf[g];
      if (!pins) continue;
      const near = vertical ? 2 : 0;
      let before = false;
      let after = false;
      for (const k of pins) {
        if (!on[k]) continue;
        const side = eng.pinSide[k] as number;
        if (side === near) before = true;
        else if (side === near + 1) after = true;
      }
      for (const k of pins) {
        if (!on[k]) continue;
        const side = eng.pinSide[k] as number;
        if (side === near) axis.tie(lo[k] as number, lo[g] as number, 0);
        else if (side === near + 1) {
          if (!(ends && hangs[k])) axis.tie(lo[k] as number, hi[g] as number, 0);
        } else if (!vertical) {
          if (before) axis.rule(lo[g] as number, lo[k] as number, 1);
          if (after) axis.rule(lo[k] as number, hi[g] as number, 1);
        }
      }
    }
    if (columns) {
      const one = eng.columnRep();
      for (const b of one ? list : NONE) {
        for (const end of [0, 1]) {
          const to = (one as Int32Array)[2 * b + end] as number;
          if (to === 2 * b + end) continue;
          axis.tie((end ? hi : lo)[b] as number, (to & 1 ? hi : lo)[to >> 1] as number, 0);
        }
      }
    }
    /** A line between two boxes pulls them towards one line; a group that does not hold the node is met between its ends. */
    const line = (u: number, v: number, pull: number): void => {
      const g = m.isGroup[v] && !m.isGroup[u] ? v : m.isGroup[u] && !m.isGroup[v] ? u : -1;
      const node = g === v ? u : v;
      if (g > 0 && !eng.inside(node, g)) {
        // by two variables that nothing else holds
        const s = axis.variable();
        const t = axis.variable();
        axis.rule(s, lo[node] as number, 0);
        axis.rule(s, lo[g] as number, 0, pull);
        axis.rule(t, lo[node] as number, 0, pull);
        axis.rule(t, hi[g] as number, 0);
        onGroup[g] = (onGroup[g] as number) + pull;
        return;
      }
      const s = axis.variable();
      axis.rule(s, lo[u] as number, 0, pull);
      axis.rule(s, lo[v] as number, 0, pull);
    };
    const pulls = new Float64Array(m.edges.length);
    for (const [ei, e] of m.edges.entries()) {
      if (!on[e.u] || !on[e.v]) continue;
      // In a folded line of nodes the turn leads back to the start of the next row (the eye
      // jumps there): across, it does not draw that row towards the end of this one.
      if (!vertical && !eng.rowsOfGroups[e.lca] && eng.isTurn(ei)) continue;
      const r = eng.rel(e.cu, e.cv);
      const along = (r === ABOVE || r === BELOW) === vertical;
      pulls[ei] = along ? PULL.along * this.pullOf(e) : this.pullOf(e);
      line(e.u, e.v, pulls[ei] as number);
    }
    for (const tp of m.twinPairs) {
      if (!tp.siblings || !on[tp.a] || !on[tp.b]) continue;
      const r = eng.rel(tp.a, tp.b);
      if ((r === ABOVE || r === BELOW) === vertical) continue;
      for (const [a, b] of tp.nodes) if (on[a] && on[b]) line(a, b, PULL.twins);
    }
    // the lines inside a copy pull on the places of its original as its own do
    for (const { edge, group, u, v } of this.copyLines) {
      const pull = pulls[edge] as number;
      if (pull > 0 && on[group] && on[u] && on[v]) line(u, v, pull);
    }
    for (const g of list) {
      const e = extent[g] as number;
      if (e < 0) continue;
      if (!vertical && folded[g]) axis.weigh(e, PULL.folded);
      else if (g === 0) axis.weigh(e, PULL.whole);
      else axis.weigh(e, PULL.box + (onGroup[g] as number));
    }
    if (vertical) return;
    const ahead = prm.ahead > 0;
    const flow: number[] = [];
    const trips: number[] = [];
    const still: number[] = [];
    for (const ei of m.rulesEdges[0] as Int32Array) {
      const e = m.edges[ei] as Edge;
      if (!on[e.u] || !on[e.v]) continue;
      const r = eng.rel(e.cu, e.cv);
      if (r !== ABOVE && r !== BELOW) continue;
      const box = e.lca;
      // A folded box is read like a text: a line to a lower row runs with the reading, and its
      // end need not stand under its start.
      if (
        eng.layered[box] &&
        (eng.orient[box] as number) >= 2 &&
        (eng.bandOf[e.cv] as number) > (eng.bandOf[e.cu] as number)
      )
        continue;
      if (e.kind === 0) {
        if (ahead && e.work && r === ABOVE) continue;
        (ahead && !e.work ? trips : flow).push(ei);
      } else if (e.kind !== 1 && !eng.free[ei]) still.push(ei);
    }
    for (const asked of [flow, trips, still]) {
      for (const ei of asked) {
        const e = m.edges[ei] as Edge;
        const up = ahead && e.work && eng.rel(e.cu, e.cv) === BELOW;
        axis.ask(lo[e.u] as number, lo[e.v] as number, up ? 1 : 0);
      }
    }
  }

  /**
   * Inside a group written `like` nothing moves for an empty place: what stands below group a (here
   * b) stands below the empty places that do not hold the bottom of a, or of a group in it, as well.
   */
  private belowPlaces(axis: Axis, a: number, b: number): void {
    const { m } = this.eng;
    if (!m.isGroup[a] || m.phantom[a]) return;
    for (const k of this.kidsOf[a] as number[]) {
      if (this.hangs[k]) axis.rule(this.hi[k] as number, this.lo[b] as number, 1);
      else if (m.isGroup[k] && !m.phantom[k]) this.belowPlaces(axis, k, b);
    }
  }

  /**
   * Sets the frames of the sibling groups drawn alike that stand so deep in line, where the rules
   * let them: side by side at one height, one above the other in one column. All at once where
   * that holds, else one pair after another, each left as it stands where it cannot be. Twins
   * give way to the rule of the lines between boxes one above the other, which groups written
   * `like` come before: no such rule that holds may be lost for their line.
   */
  private lineUp(depth: number): void {
    const { eng, on, lo, cols, rows } = this;
    const pairs = (this.inLine.get(depth) ?? []).filter(([a, b]) => on[a] && on[b]);
    if (pairs.length === 0) return;
    let kept = cols.holds();
    if (kept < 0 || rows.holds() < 0) return;
    /** Ties the two of a pair, and gives the axis they are tied along. */
    const tie = ([a, b]: readonly [number, number, boolean]): Axis => {
      const r = eng.rel(a, b);
      const axis = r === ABOVE || r === BELOW ? cols : rows;
      axis.tie(lo[b] as number, lo[a] as number, 0);
      return axis;
    };
    const before = [cols.ties(), rows.ties()] as const;
    for (const pair of pairs) tie(pair);
    const least = pairs.every(([, , written]) => written) ? 0 : kept;
    if (cols.holds() >= least && rows.holds() >= 0) return;
    cols.untie(before[0]);
    rows.untie(before[1]);
    for (const pair of pairs) {
      const was = [cols.ties(), rows.ties()] as const;
      const axis = tie(pair);
      const now = axis.holds();
      if (now >= (axis === cols && !pair[2] ? kept : 0)) {
        if (axis === cols) kept = now;
        continue;
      }
      cols.untie(was[0]);
      rows.untie(was[1]);
    }
  }

  /** Both axes solved under the ties as they stand, or nothing where either cannot be. */
  private solved(): [Float64Array, Float64Array] | undefined {
    const x = this.cols.solve();
    const y = x && this.rows.solve();
    return x && y ? [x, y] : undefined;
  }

  /**
   * The cells of the arrangement: `c0`, `c1`, `r0`, `r1` of every box laid out, and which empty
   * places are left off the picture (`off`).
   */
  private cells(list: number[]): void {
    const { eng, n, on, lo, hi, kidsOf, inOrder, sooner, hangs, cols, rows } = this;
    const { m, pp, pm } = eng;
    on.fill(0);
    for (const b of list) on[b] = 1;
    const all = list.length === n;
    let vars = 0;
    for (const b of list) {
      let kids = NONE;
      if (m.isGroup[b]) {
        kids = m.kids[b] as number[];
        if (!all) kids = kids.filter((k) => on[k]);
      }
      kidsOf[b] = kids;
      inOrder[b] =
        kids.length > 1 ? kids.slice().sort((x, y) => (pp[x] as number) - (pp[y] as number)) : kids;
      lo[b] = vars++;
      hi[b] = kids.length > 0 ? vars++ : (lo[b] as number);
      sooner[b] = 0;
      hangs[b] = 0;
    }
    this.boxVars = vars;
    // A group written `like` with none of its pile below it ends where what it holds ends: an
    // empty place does not hold its bottom, unless a part the group holds itself stands below it.
    for (const g of list) {
      if (g === 0 || m.phantom[g]) continue;
      const kids = kidsOf[g] as number[];
      let empty = false;
      let own = false;
      for (const k of kids) {
        if (m.phantom[k]) empty = true;
        else own = true;
      }
      if (!empty || !own || !eng.endsFree(g)) continue;
      sooner[g] = 1;
      for (const k of kids) {
        if (!m.phantom[k]) continue;
        let above = false;
        for (const p of kids) {
          if (m.phantom[p]) continue;
          if ((pp[k] as number) < (pp[p] as number) && (pm[k] as number) > (pm[p] as number))
            above = true;
        }
        if (!above) hangs[k] = 1;
      }
    }
    this.rules(cols, list, false, true);
    this.rules(rows, list, true, false);
    let x = cols.solve();
    if (!x) {
      // the piles made one column each turn the rules across in a circle: without them
      this.rules(cols, list, false, false);
      x = cols.solve();
    }
    let y = rows.solve();
    if (!x || !y) throw new Error('the cells of the arrangement cannot be worked out');
    // Groups drawn alike take the inside of the head of their leaders, cell for cell: the deepest
    // first, so that the inside a group gives is the same in itself already. Sibling groups drawn
    // alike stand with their frames in line as well (`lineUp`). Where the rules do not let the
    // insides be the same, they stay as they are.
    const { likes, likeDepth } = this;
    for (let i = 0; i < likes.length; ) {
      const depth = likeDepth[i] as number;
      const before = [cols.ties(), rows.ties()] as const;
      let holds = true;
      let any = false;
      for (; i < likes.length && likeDepth[i] === depth; i++) {
        const { group, root, parts } = likes[i] as Like;
        if (!on[group] || !on[root]) continue;
        any = true;
        for (const [of, own] of parts) {
          if (!on[of] || !on[own]) continue;
          const dx = (x[lo[of] as number] as number) - (x[lo[root] as number] as number);
          const dy = (y[lo[of] as number] as number) - (y[lo[root] as number] as number);
          holds &&= cols.tie(lo[of] as number, lo[root] as number, dx);
          holds &&= cols.tie(lo[own] as number, lo[group] as number, dx);
          holds &&= rows.tie(lo[of] as number, lo[root] as number, dy);
          holds &&= rows.tie(lo[own] as number, lo[group] as number, dy);
        }
      }
      if (!any) continue;
      let alike: [Float64Array, Float64Array] | undefined;
      if (holds) {
        this.lineUp(depth);
        alike = this.solved();
      }
      if (alike) [x, y] = alike;
      else {
        cols.untie(before[0]);
        rows.untie(before[1]);
      }
    }
    // An empty place that does not hold the bottom of its group and stands below its end is left off.
    const { off, c0, c1, r0, r1 } = this;
    const cell = (v: Float64Array, b: number): number => Math.round(v[b] as number);
    for (const b of list) {
      const p = b === 0 ? 0 : (m.parent[b] as number);
      const below = hangs[b] === 1 && cell(y, lo[b] as number) > cell(y, hi[p] as number);
      off[b] = b > 0 && (off[p] === 1 || below) ? 1 : 0;
    }
    // The columns and rows in use, counted from 0.
    const colAt = new Map<number, number>();
    const rowAt = new Map<number, number>();
    for (const b of list) {
      if ((kidsOf[b] as number[]).length > 0) continue;
      colAt.set(cell(x, lo[b] as number), 0);
      rowAt.set(cell(y, lo[b] as number), 0);
    }
    const count = (at: Map<number, number>): number => {
      const cells = [...at.keys()].sort((a, b) => a - b);
      for (let i = 0; i < cells.length; i++) at.set(cells[i] as number, i);
      return cells.length;
    };
    this.columns = count(colAt);
    this.lines = count(rowAt);
    // children before their parents: a list of `boxesOf` holds each box before what stands in it
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i] as number;
      const kids = kidsOf[b] as number[];
      if (kids.length === 0) {
        c0[b] = colAt.get(cell(x, lo[b] as number)) as number;
        c1[b] = c0[b] as number;
        r0[b] = rowAt.get(cell(y, lo[b] as number)) as number;
        r1[b] = r0[b] as number;
        continue;
      }
      let left = Number.POSITIVE_INFINITY;
      let right = -1;
      let top = Number.POSITIVE_INFINITY;
      let bottom = -1;
      for (const k of kids) {
        left = Math.min(left, c0[k] as number);
        right = Math.max(right, c1[k] as number);
        // what is left off stands in no row of its group, unless the group is left off itself
        if (off[k] && !off[b]) continue;
        top = Math.min(top, r0[k] as number);
        // an empty place that does not hold the bottom stands within the rows the others hold
        if (!(sooner[b] && hangs[k])) bottom = Math.max(bottom, r1[k] as number);
      }
      c0[b] = left;
      c1[b] = right;
      r0[b] = top;
      r1[b] = bottom;
    }
  }

  /** How wide the name of group g is written (`zoneLabelWidth`), kept by the name. */
  private nameWidth(g: number): number {
    const label = this.eng.names.labels[g] as string;
    let width = this.nameWidths.get(label);
    if (width === undefined) {
      width = zoneLabelWidth(label);
      this.nameWidths.set(label, width);
    }
    return width;
  }

  /**
   * The gap two parts of one box keep across. Texts ask for room of two nodes that the arrangement
   * sets side by side (`beside`): their names, and the label of the line between them.
   */
  private gapX(a: number, b: number, beside: boolean): number {
    const { m, prm, names } = this.eng;
    if (m.isGroup[a] || m.isGroup[b])
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0 ? prm.gapLinked : prm.gapBox;
    if (!beside) return prm.gapFlowX;
    const texts = (names.over[a] as number) + (names.over[b] as number) + TEXT_GAP;
    const label = names.labelNeed.get(a < b ? a * m.n + b : b * m.n + a) ?? 0;
    return Math.max(prm.gapFlowX, texts, label);
  }

  /** The gap two parts of box g keep one above the other. */
  private gapY(g: number, a: number, b: number): number {
    const { eng } = this;
    const { m, prm, names } = eng;
    if (m.isGroup[a] || m.isGroup[b])
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0 ? prm.gapLinked : prm.gapBox;
    // Rows of a folded box stand apart like the stages of a flow that runs down. Else two nodes one
    // above the other keep the pitch of a row unless a line runs between them.
    const apart = this.fromCells
      ? ((m.pairs[a * m.n + b] as number) & LINKED) !== 0
      : eng.layered[g]
        ? eng.orient[g] === 1 || eng.bandOf[a] !== eng.bandOf[b]
        : ((m.pairs[a * m.n + b] as number) & LINKED) !== 0;
    const base = apart ? prm.gapFlowY : prm.gapPeerY;
    return Math.max(base, names.stopsNeed.get(a < b ? a * m.n + b : b * m.n + a) ?? 0);
  }

  /**
   * Where each of `count` lines (columns, or rows) stands: `least` after the one before it, and
   * further where a rule of `steps` asks. Then the steps from line to line are made the same in
   * every two groups drawn alike: `alike` gives the first lines of the two and how many steps they
   * share; the shorter step is made as long as the longer, by a rule more, until all are the same.
   */
  private linesAt(
    count: number,
    least: number,
    { from, to, far }: Steps,
    alike: ReadonlyArray<readonly [number, number, number]>,
  ): Float64Array {
    const at = new Float64Array(count);
    for (let round = 0; ; round++) {
      // the rules by the line they end at
      const start = new Int32Array(count + 1);
      for (const t of to) start[t + 1] = (start[t + 1] as number) + 1;
      for (let c = 0; c < count; c++)
        start[c + 1] = (start[c + 1] as number) + (start[c] as number);
      const fill = start.slice(0, count);
      const rule = new Int32Array(to.length);
      for (let i = 0; i < to.length; i++) {
        const t = to[i] as number;
        rule[fill[t] as number] = i;
        fill[t] = (fill[t] as number) + 1;
      }
      for (let c = 1; c < count; c++) {
        let x = (at[c - 1] as number) + least;
        for (let k = start[c] as number; k < (start[c + 1] as number); k++) {
          const i = rule[k] as number;
          const v = (at[from[i] as number] as number) + (far[i] as number);
          if (v > x) x = v;
        }
        at[c] = x;
      }
      let changed = false;
      for (const [a, b, steps] of round < 16 ? alike : []) {
        for (let i = 0; i < steps; i++) {
          const sa = (at[a + i + 1] as number) - (at[a + i] as number);
          const sb = (at[b + i + 1] as number) - (at[b + i] as number);
          if (Math.abs(sa - sb) < 1e-6) continue;
          const less = sa < sb ? a : b;
          from.push(less + i);
          to.push(less + i + 1);
          far.push(Math.max(sa, sb));
          changed = true;
        }
      }
      if (!changed) return at;
    }
  }

  /** The kin that are drawn alike in the cells at hand: both laid out, in as many columns. */
  private kinHere(): Array<readonly [number, number, boolean]> {
    const { on, c0, c1 } = this;
    return this.kin.filter(
      ([a, b]) =>
        on[a] &&
        on[b] &&
        (c1[a] as number) - (c0[a] as number) === (c1[b] as number) - (c0[b] as number),
    );
  }

  /**
   * The places across. A group's left side stands `leftRoom` left of its first column, its right
   * side `rightEdge` right of where its last column begins: tight round what it holds, with the room
   * its texts ask for; groups drawn alike keep one another's room. A side that carries nodes is
   * drawn through their stations. Two parts of one box that stand in different columns keep their
   * room across.
   */
  private across(list: number[], places: Places): void {
    const { eng, n, on, kidsOf, c0, c1 } = this;
    const { m, names, prm } = eng;
    const { left, right } = places;
    const leftRoom = new Float64Array(n);
    const rightEdge = new Float64Array(n);
    const floorL = new Float64Array(n);
    const floorR = new Float64Array(n);
    /** Whether nodes stand on the left side (1) and on the right side (2) of each group. */
    const pinned = new Uint8Array(n);
    for (const g of list) {
      const pins = g === 0 ? undefined : eng.pinsOf[g];
      if (!pins) continue;
      for (const k of pins) {
        if (!on[k]) continue;
        const side = eng.pinSide[k] as number;
        if (side < 2) pinned[g] = (pinned[g] as number) | (side === 0 ? 1 : 2);
      }
    }
    // A line that comes down into a group passes to the right of its name: the lower end stands so
    // far right of the left side of each group round it, up to the one the line comes into.
    const pastName = new Map<number, Array<readonly [number, number]>>();
    for (const ei of m.rulesEdges[0] as Int32Array) {
      const e = m.edges[ei] as Edge;
      if (!on[e.u] || !on[e.v]) continue;
      let r: number;
      if (this.fromCells) {
        if ((this.r1[e.cu] as number) < (this.r0[e.cv] as number)) r = ABOVE;
        else if ((this.r1[e.cv] as number) < (this.r0[e.cu] as number)) r = BELOW;
        else continue;
      } else {
        r = eng.rel(e.cu, e.cv);
        if (r !== ABOVE && r !== BELOW) continue;
      }
      const lower = r === ABOVE ? e.v : e.u;
      const stop = r === ABOVE ? e.cv : e.cu;
      for (
        let g = stop === lower ? 0 : (m.parent[lower] as number);
        g > 0;
        g = m.parent[g] as number
      ) {
        const need = (names.titleEnd[g] as number) + 10 - NW / 2;
        if (need > PAD) {
          const l = pastName.get(g);
          if (l) l.push([lower, need]);
          else pastName.set(g, [[lower, need]]);
        }
        if (g === stop) break;
      }
    }
    const kin = this.kinHere();
    // The room the frames alone take, with no text: two groups of one box that begin in one column
    // with the same room there stand with their left sides in line, as groups piled do, and keep one
    // another's room, so that a text does not set one of the two sides a few units off the other.
    // Their right sides alike. A side that carries nodes is in no such line.
    const inLine: Array<readonly [number, number, boolean]> = [];
    {
      const bareL = new Float64Array(n);
      const bareR = new Float64Array(n);
      /** The first group found at each place, of those that one box holds: by its column and its room. */
      const firsts = new Map<number, number>();
      const lasts = new Map<number, number>();
      for (let i = list.length - 1; i >= 0; i--) {
        const g = list[i] as number;
        const kids = kidsOf[g] as number[];
        if (kids.length === 0) {
          // a group that holds nothing reaches as far to each side of its cell
          if (m.isGroup[g]) bareL[g] = Math.max(0, EMPTY_GROUP_CONTENT.width + 2 * PAD - NW) / 2;
          bareR[g] = NW + (bareL[g] as number);
          continue;
        }
        firsts.clear();
        lasts.clear();
        for (const k of kids) {
          if (c0[k] === c0[g]) bareL[g] = Math.max(bareL[g] as number, PAD + (bareL[k] as number));
          if (c1[k] === c1[g]) bareR[g] = Math.max(bareR[g] as number, (bareR[k] as number) + PAD);
          if ((kidsOf[k] as number[]).length === 0) continue;
          for (const right of [false, true]) {
            if ((pinned[k] as number) & (right ? 2 : 1)) continue;
            const found = right ? lasts : firsts;
            const key = right
              ? (c1[k] as number) * 65536 + (bareR[k] as number)
              : (c0[k] as number) * 65536 + (bareL[k] as number);
            const mate = found.get(key);
            if (mate === undefined) found.set(key, k);
            else inLine.push([mate, k, right]);
          }
        }
      }
    }
    /** How far left of its first column the left side of a group is drawn (less than 0: right of it). */
    const drawnLeft = (g: number): number =>
      (pinned[g] as number) & 1 ? -NW / 2 : (leftRoom[g] as number);
    /** How far from a corner a node on the top or the bottom of group g stands: on the top, clear of the name. */
    const clearOf = (g: number, side: number): number =>
      side === 2 ? Math.max(PIN_CORNER, (names.titleEnd[g] as number) + PIN_CLEAR) : PIN_CORNER;
    const sides = (): void => {
      // children before their parents: a list of `boxesOf` holds each box before what stands in it
      for (let i = list.length - 1; i > 0; i--) {
        const g = list[i] as number;
        const kids = kidsOf[g] as number[];
        if (kids.length === 0) {
          // A node is its cell. A group that holds nothing is as wide as its name asks, and reaches
          // as far to each side of its cell, as the texts of a node do.
          const wide = m.isGroup[g]
            ? Math.max(names.minW[g] as number, EMPTY_GROUP_CONTENT.width + 2 * PAD)
            : NW;
          leftRoom[g] = Math.max(floorL[g] as number, (wide - NW) / 2);
          rightEdge[g] = Math.max(floorR[g] as number, NW + (wide - NW) / 2);
          continue;
        }
        let l = floorL[g] as number;
        let r = floorR[g] as number;
        for (const k of kids) {
          const inset = Math.max(PAD, (names.over[k] as number) + TEXT_INSET);
          if (c0[k] === c0[g]) l = Math.max(l, inset + (leftRoom[k] as number));
          if (c1[k] === c1[g]) r = Math.max(r, (rightEdge[k] as number) + inset);
          const side = eng.pinSide[k] as number;
          if (side >= 2 && c0[k] === c0[g]) l = Math.max(l, clearOf(g, side) - NW / 2);
        }
        if (!((pinned[g] as number) & 1))
          for (const [node, need] of pastName.get(g) ?? [])
            if (c0[node] === c0[g]) l = Math.max(l, need);
        leftRoom[g] = l;
        // in one column, its name has room
        if (c1[g] === c0[g]) {
          const minW = names.minW[g] as number;
          if ((pinned[g] as number) & 2) leftRoom[g] = Math.max(l, minW - NW / 2);
          else r = Math.max(r, minW - drawnLeft(g));
        }
        rightEdge[g] = r;
      }
    };
    for (let round = 0; round <= n; round++) {
      sides();
      let changed = false;
      for (const [a, b] of kin) {
        if (share(floorL, leftRoom, a, b)) changed = true;
        if (share(floorR, rightEdge, a, b)) changed = true;
      }
      for (const [a, b, right] of inLine)
        if (right ? share(floorR, rightEdge, a, b) : share(floorL, leftRoom, a, b)) changed = true;
      if (!changed) break;
    }
    const steps: Steps = { from: [], to: [], far: [] };
    const step = (from: number, to: number, far: number): void => {
      if (to <= from) return;
      steps.from.push(from);
      steps.to.push(to);
      steps.far.push(far);
    };
    for (const g of list) {
      const kids = kidsOf[g] as number[];
      if (kids.length === 0) continue;
      const first = c0[g] as number;
      if (g > 0) {
        const fromLeft = drawnLeft(g);
        for (const k of kids) {
          const side = eng.pinSide[k] as number;
          if (side >= 2) step(first, c0[k] as number, clearOf(g, side) - NW / 2 - fromLeft);
        }
        for (const [node, need] of pastName.get(g) ?? [])
          step(first, c0[node] as number, need - fromLeft);
        // as wide as its name asks
        const fromRight = (pinned[g] as number) & 2 ? NW / 2 : (rightEdge[g] as number);
        step(first, c1[g] as number, (names.minW[g] as number) - fromLeft - fromRight);
        // round all that it holds: what stands in its first and last column makes its room; a part
        // in another column that reaches further (a group with a long name) sets that column in
        for (const k of kids) {
          const inset = Math.max(PAD, (names.over[k] as number) + TEXT_INSET);
          step(first, c0[k] as number, (leftRoom[k] as number) + inset - fromLeft);
          step(c1[k] as number, c1[g] as number, (rightEdge[k] as number) + inset - fromRight);
        }
      }
      for (let i = 0; i < kids.length; i++) {
        const a = kids[i] as number;
        for (let j = i + 1; j < kids.length; j++) {
          const b = kids[j] as number;
          const ab = (c1[a] as number) < (c0[b] as number);
          if (!ab && (c1[b] as number) >= (c0[a] as number)) continue;
          const before = ab ? a : b;
          const after = ab ? b : a;
          let beside: boolean;
          if (this.fromCells) {
            beside =
              (this.r0[a] as number) <= (this.r1[b] as number) &&
              (this.r0[b] as number) <= (this.r1[a] as number);
          } else {
            const r = eng.rel(a, b);
            beside = r !== ABOVE && r !== BELOW;
          }
          const gap = this.gapX(a, b, beside);
          step(
            c1[before] as number,
            c0[after] as number,
            (rightEdge[before] as number) + gap + (leftRoom[after] as number),
          );
        }
      }
    }
    // The same steps from column to column in two groups that keep one another's room. Not in twins
    // that share columns a step or more apart: every column of the two would take the widest step.
    const alike: Array<readonly [number, number, number]> = [];
    for (const [a, b, written] of kin) {
      const count = (c1[a] as number) - (c0[a] as number);
      const apart = Math.abs((c0[a] as number) - (c0[b] as number));
      if (written || apart === 0 || apart > count)
        alike.push([c0[a] as number, c0[b] as number, count]);
    }
    const x = this.linesAt(this.columns, NW + prm.gapFlowX, steps, alike);
    for (const b of list) {
      const at = x[c0[b] as number] as number;
      if ((kidsOf[b] as number[]).length === 0) {
        left[b] = at - (leftRoom[b] as number);
        right[b] = at + (rightEdge[b] as number);
        continue;
      }
      const last = x[c1[b] as number] as number;
      left[b] = (pinned[b] as number) & 1 ? at + NW / 2 : at - (leftRoom[b] as number);
      right[b] = (pinned[b] as number) & 2 ? last + NW / 2 : last + (rightEdge[b] as number);
    }
  }

  /**
   * The places down, once those across stand (a name that does not fit the width of its group takes
   * two lines). A group's top stands `topRoom` above its first row: its name, and the frames and
   * loops of what stands there; its bottom `bottomEdge` below where its last row begins. Two parts
   * of one box that stand in the same columns keep their room down; two in different columns are
   * apart across already.
   */
  private down(list: number[], places: Places): void {
    const { eng, n, on, kidsOf, c0, c1, r0, r1, off, sooner, hangs } = this;
    const { m, prm } = eng;
    const { left, right, top, bottom } = places;
    const topRoom = new Float64Array(n);
    const bottomEdge = new Float64Array(n);
    const floorT = new Float64Array(n);
    const floorB = new Float64Array(n);
    const kin = this.kinHere().filter(([a, b]) => !off[a] && !off[b]);
    const header = new Float64Array(n);
    for (const g of list) {
      if (g === 0 || !m.isGroup[g]) continue;
      const width = (right[g] as number) - (left[g] as number);
      header[g] = headerHeightOf(this.nameWidth(g), width, m.hasIcon[g] === 1);
    }
    /** What a box keeps above its first row, as a part of another: its loop, and its own top. */
    const above = (k: number): number => (m.loop[k] as number) + (topRoom[k] as number);
    const sides = (): void => {
      for (let i = list.length - 1; i > 0; i--) {
        const g = list[i] as number;
        if (off[g]) continue;
        const kids = kidsOf[g] as number[];
        if (kids.length === 0) {
          // a node; a group that holds nothing has room for its name
          const own = m.isGroup[g]
            ? (header[g] as number) + 2 * PAD + EMPTY_GROUP_CONTENT.height
            : NH;
          bottomEdge[g] = Math.max(floorB[g] as number, own);
          continue;
        }
        const head = PAD + (header[g] as number);
        let t = floorT[g] as number;
        let b = floorB[g] as number;
        for (const k of kids) {
          if (off[k]) continue;
          if (r0[k] === r0[g]) t = Math.max(t, head + above(k));
          if (r1[k] === r1[g] && !(sooner[g] && hangs[k]))
            b = Math.max(b, (bottomEdge[k] as number) + PAD);
        }
        topRoom[g] = t;
        bottomEdge[g] = b;
      }
    };
    /** How many rows a group has after its first. */
    const rowsOf = (g: number): number => (r1[g] as number) - (r0[g] as number);
    // Groups drawn alike keep one another's room: at the bottom, where neither ends sooner.
    for (let round = 0; round <= n; round++) {
      sides();
      let changed = false;
      for (const [a, b] of kin) {
        if (share(floorT, topRoom, a, b)) changed = true;
        if (rowsOf(a) === rowsOf(b) && share(floorB, bottomEdge, a, b)) changed = true;
      }
      if (!changed) break;
    }
    const steps: Steps = { from: [], to: [], far: [] };
    const step = (from: number, to: number, far: number): void => {
      if (to <= from) return;
      steps.from.push(from);
      steps.to.push(to);
      steps.far.push(far);
    };
    for (const g of list) {
      const kids = kidsOf[g] as number[];
      if (g > 0 && !off[g] && kids.length > 0) {
        // Round all that it holds, as across. A side that carries nodes is drawn through their
        // stations: the name stands below that line, and what the group holds below the name.
        let onTop = false;
        let onBottom = false;
        for (const k of eng.pinsOf[g] ?? []) {
          if (!on[k] || off[k]) continue;
          const side = eng.pinSide[k] as number;
          if (side === 2) onTop = true;
          else if (side === 3 && !(sooner[g] && hangs[k])) onBottom = true;
        }
        const fromTop = onTop ? -CY : (topRoom[g] as number);
        const fromBottom = onBottom ? CY : (bottomEdge[g] as number);
        const head = PAD + (header[g] as number);
        for (const k of kids) {
          if (off[k] || (eng.pinSide[k] as number) >= 2) continue;
          step(r0[g] as number, r0[k] as number, head + above(k) - fromTop);
          if (!(sooner[g] && hangs[k]))
            step(r1[k] as number, r1[g] as number, (bottomEdge[k] as number) + PAD - fromBottom);
        }
      }
      for (let i = 0; i < kids.length; i++) {
        const a = kids[i] as number;
        if (off[a]) continue;
        for (let j = i + 1; j < kids.length; j++) {
          const b = kids[j] as number;
          if (off[b]) continue;
          if ((c1[a] as number) < (c0[b] as number) || (c1[b] as number) < (c0[a] as number))
            continue;
          const ab = (r1[a] as number) < (r0[b] as number);
          if (!ab && (r1[b] as number) >= (r0[a] as number)) continue;
          const upper = ab ? a : b;
          const lower = ab ? b : a;
          step(
            r1[upper] as number,
            r0[lower] as number,
            (bottomEdge[upper] as number) + this.gapY(g, upper, lower) + above(lower),
          );
        }
      }
    }
    // The same steps from row to row, as across.
    const alike: Array<readonly [number, number, number]> = [];
    for (const [a, b, written] of kin) {
      const shared =
        (r0[a] as number) <= (r1[b] as number) && (r0[b] as number) <= (r1[a] as number);
      if (written || r0[a] === r0[b] || !shared)
        alike.push([r0[a] as number, r0[b] as number, Math.min(rowsOf(a), rowsOf(b))]);
    }
    const y = this.linesAt(this.lines, NH + prm.gapPeerY, steps, alike);
    for (const b of list) {
      if (off[b]) continue;
      const at = y[r0[b] as number] as number;
      if ((kidsOf[b] as number[]).length === 0) {
        top[b] = at;
        bottom[b] = at + (bottomEdge[b] as number);
        continue;
      }
      top[b] = at - (topRoom[b] as number);
      bottom[b] = (y[r1[b] as number] as number) + (bottomEdge[b] as number);
    }
    // A side that carries nodes is drawn through the middle of their stations. An empty place counts
    // as a node, but one that does not hold the bottom of its group: the side is not drawn down to
    // it, as the frame would reach out of the group round it.
    for (const g of list) {
      const pins = g === 0 || off[g] ? undefined : eng.pinsOf[g];
      if (!pins) continue;
      for (const k of pins) {
        if (!on[k] || off[k]) continue;
        const side = eng.pinSide[k] as number;
        if (side === 2) top[g] = (top[k] as number) + CY;
        else if (side === 3 && !(sooner[g] && hangs[k])) bottom[g] = (top[k] as number) + CY;
      }
    }
  }
}
