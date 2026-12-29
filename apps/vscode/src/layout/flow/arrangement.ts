/**
 * An arrangement: in which order, and how, the children of each box stand. The first of the layers the
 * engine is built of, each a class that adds to the one before it, so that all of them work on the
 * same fields and none can call one above it:
 *
 * - `Arrangement`: the orders of the children, what follows from a change of them, and the piles of
 *   groups written `like`;
 * - `Rules` (`rules.ts`): what an arrangement asks of the places of the boxes, as rules;
 * - `Packing` (`packing.ts`): the boxes packed to the top left by those rules, fast;
 * - `Costs` (`cost.ts`): what the packed arrangement costs;
 * - `Search` (`search.ts`): the first arrangement, and the moves that make it cost less;
 * - `Engine` (`engine.ts`): the final coordinates.
 *
 * A change to what the packing reads of a box (its two orders, which children are active, its
 * direction, the sides of its border nodes) is followed by `reindex` before the next `solve`, directly
 * or through `setLayered` and `setVariant`: `reindex` marks the box and those around it
 * (`dirtyYGroup`). `usePiece` and `Search.arrangeFree` mark them themselves, and `take` (and so the
 * function `keep` returns) marks the boxes that changed. Without that, places that no longer hold stay
 * in use.
 */
import { topPieces } from './alike';
import type { Model, Names } from './model';
import { acrossOrder, downOrder, foldRows } from './order';
import type { FlowParams } from './params';
import * as P from './params';
import { type Column, type Peer, pilesOf } from './piles';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const LEFT = P.LEFT;
const RIGHT = P.RIGHT;

/** Reads UTF-16 units as the text they make (`signature`). */
const asText = new TextDecoder('utf-16le', { ignoreBOM: true });

/**
 * A place of a child in a box laid out freely: where it stands in the two orders, and how it is
 * turned (-1: it has one way only).
 */
export interface Place {
  i: number;
  j: number;
  v: number;
}

/** Direct cell coordinates of an arrangement on the shared grid (`gridState.ts`). */
export interface CellSnap {
  col: Int32Array;
  row: Int32Array;
  side: Int8Array;
}

/**
 * An arrangement noted (`Arrangement.kept`): two arrays of whole numbers. A job of the search holds
 * the arrangement of its picture, and a search hands on tens of thousands of jobs: written for another
 * thread, such an array is copied as it stands, where lists of lists were written number by number.
 */
export interface Kept {
  /**
   * The lists of each box, box after box: its two orders, its stages (how many, then each) and its
   * children without a line, each list as its length and then what it holds; -1 where a box has no
   * list of children without a line.
   */
  lists: Int32Array;
  /**
   * What is placed of each box: the arrays of `asPlaced`, and `rowsOfGroups`, each as long as there
   * are boxes, one after another in one.
   */
  arrays: Int32Array;
  /** Optional direct cell coordinates on the shared grid when placed by grid-native search. */
  cells?: CellSnap;
}

/**
 * Each box (a group, or the root 0) orders its children twice, as a sequence pair: `P[g]` and `M[g]`,
 * with `pp[c]` and `pm[c]` a child's places in them. A child that comes first in both stands left of
 * the other, one that comes first in `P` only stands above it (`rel`). A box may instead be laid in
 * stages (`layered[g]`, the stages in `ranks[g]`), in the direction `orient[g]` (see `setLayered`),
 * its two orders then written from the stages.
 */
export class Arrangement {
  readonly m: Model;
  readonly prm: FlowParams;
  readonly P: number[][];
  readonly M: number[][];
  readonly pp: Int32Array;
  readonly pm: Int32Array;
  readonly layered: Uint8Array;
  readonly orient: Uint8Array;
  readonly ranks: number[][][];
  /** Which boxes take part in the packing: written by `setActive` alone. */
  protected readonly active: Uint8Array;
  readonly rootIso: Uint8Array;
  readonly piece: Int32Array;
  pieces: number[][] = [];
  pieceLined: boolean[] = [];
  readonly memb: Int32Array;
  membId = 0;
  /** Every box of the subtree was listed by the last `fillBoxes`: both ends of a line inside it are in `memb`. */
  protected allListed = false;
  /**
   * The names and labels the final coordinates keep room for: those of the diagram, or others while
   * pictures are compared (`unnamed` in `flow2d.ts`). The search reads none, so typing one rearranges
   * nothing.
   */
  names: Names;
  /** For each piece, whether it is one row of work: one node leads on to the next, and no line branches off. */
  private oneRow: boolean[] = [];
  /** The piece in use. */
  protected used = 0;
  /** For a node on the border of its group: 0 left, 1 right, 2 top, 3 bottom; -1 for all other boxes. */
  readonly pinSide: Int8Array;
  /** The row a child stands in, when its box is folded into rows; whether it starts or ends that row. */
  readonly bandOf: Int32Array;
  readonly rowHead: Uint8Array;
  readonly rowTail: Uint8Array;
  /** A box of groups that is laid in stages folded into rows, and its children without any line. */
  readonly rowsOfGroups: Uint8Array;
  readonly isoOf: Array<number[] | undefined>;
  /** True when at least one border-mounted node exists in the model. */
  readonly pinsOf: Array<number[] | undefined>;
  /** 1 for a column whose members stand one above the other in order, as one column can. */
  protected readonly columnLive: Uint8Array;
  /** Pre-allocated scratch buffers for hierarchical Y/X solves and zero-alloc rulesX. */
  protected readonly yDirty: Uint8Array;
  protected readonly xDirty: Uint8Array;
  /** Counts the changes to `active` (`setActive`); `fillBoxes` notes the count it last listed the boxes at. */
  protected activeStamp = 0;
  /** What groups drawn alike ask of the arrangement (`Piles`). */
  readonly leadOf: Int32Array;
  readonly peers: ReadonlyMap<number, Peer[]>;
  readonly copies: Array<[number, number]>;
  readonly alike: Array<[number, number]>;
  readonly piles: number[][];
  readonly free: Uint8Array;
  protected readonly pilePairs: Array<[number, number]>;
  /** The search packs each pile as one column, and the final coordinates make its variables one, wherever it stands as a column (`liveColumns`). */
  protected readonly columns: Column[];
  private readonly columnPairs: Array<[number, number]>;
  /** All of the arrangement that the final coordinates are worked out from (`finish`), and with `rowsOfGroups` (`kept`). */
  private readonly placedArrays: ReadonlyArray<Int32Array | Uint8Array | Int8Array>;
  private readonly keptArrays: ReadonlyArray<Int32Array | Uint8Array | Int8Array>;
  private readonly sigUnits: Uint16Array | undefined;
  /** Direct cell coordinates when placed by the grid-native search; cleared by normal arrangement edits. */
  gridCells: CellSnap | undefined = undefined;
  private readonly cellSigUnits: Uint16Array | undefined;

  constructor(m: Model, prm: FlowParams) {
    this.m = m;
    this.names = m;
    this.prm = prm;
    const n = m.n;
    this.P = Array.from({ length: n }, () => []);
    this.M = Array.from({ length: n }, () => []);
    this.pp = new Int32Array(n);
    this.pm = new Int32Array(n);
    this.layered = new Uint8Array(n);
    this.orient = new Uint8Array(n);
    this.ranks = Array.from({ length: n }, () => []);
    this.active = new Uint8Array(n).fill(1);
    this.memb = new Int32Array(n);
    this.yDirty = new Uint8Array(n).fill(1);
    this.xDirty = new Uint8Array(n).fill(1);
    this.bandOf = new Int32Array(n);
    this.rowHead = new Uint8Array(n);
    this.rowTail = new Uint8Array(n);
    this.rowsOfGroups = new Uint8Array(n);
    this.isoOf = new Array(n).fill(undefined);
    const piles = pilesOf(m, prm.likeStack > 0);
    this.leadOf = piles.leadOf;
    this.peers = piles.peers;
    this.copies = piles.copies;
    this.alike = piles.alike;
    this.piles = piles.piles;
    this.free = piles.free;
    this.pilePairs = piles.pilePairs;
    this.columns = piles.columns;
    this.columnPairs = piles.columnPairs;
    this.columnLive = new Uint8Array(this.columns.length);
    this.pinSide = new Int8Array(n).fill(-1);
    this.placedArrays = [
      this.pp,
      this.pm,
      this.layered,
      this.orient,
      this.pinSide,
      this.bandOf,
      this.rowHead,
      this.rowTail,
    ];
    this.keptArrays = [...this.placedArrays, this.rowsOfGroups];
    this.sigUnits = n < 0xd000 ? new Uint16Array(this.placedArrays.length * n) : undefined;
    this.cellSigUnits = n < 0xd000 ? new Uint16Array(3 * n) : undefined;
    this.pinsOf = new Array(n).fill(undefined);
    this.placeOnBorders();
    this.rootIso = new Uint8Array(n);
    this.piece = new Int32Array(n).fill(-1);
    this.cutPieces();
    this.usePiece(0);
  }

  /** Puts each node that stands on the border of its group on the side its lines leave by, outermost in it. */
  private placeOnBorders(): void {
    const { m } = this;
    let any = false;
    for (let k = 1; k < m.n; k++) {
      if (!m.mounted[k]) continue;
      any = true;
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
    // A group drawn like another takes the sides of its border nodes from that group (reindex).
    // Where the like is written, they stand on one side in that group's order too, whatever the
    // order of their own lines. Groups that are only found to be copies give no rule up: their
    // border nodes keep the order of their own lines.
    if (!any || m.followers.size === 0) return;
    const done = new Uint8Array(m.n);
    const orderPins = (a: number): void => {
      if (done[a]) return;
      done[a] = 1;
      const lead = this.pinsOf[a];
      for (const f of m.followers.get(a) ?? []) {
        const pins = this.pinsOf[f.target];
        if (f.written && lead && pins) {
          const at = new Map<number, number>();
          lead.forEach((k, i) => {
            const kb = f.map.get(k);
            if (kb !== undefined) at.set(kb, i);
          });
          pins.sort((p, q) => (at.get(p) ?? lead.length) - (at.get(q) ?? lead.length));
        }
        orderPins(f.target);
      }
    };
    for (const a of m.followers.keys()) if (!m.isFollower[a]) orderPins(a);
  }

  /**
   * Cuts the diagram into its pieces: the top-level parts joined by lines form one, and each is laid
   * out on its own. Parts that hold groups written alike stay together, so that the groups can be
   * made the same. The rule is the one twins are found by (`topPieces`): twins at the top level share
   * a piece.
   */
  private cutPieces(): void {
    const { m } = this;
    const top = topPieces(m.n, m.parent, m.edges, m.twinPairs);
    const byLead = new Map<number, number[]>();
    for (const c of m.kids[0] as number[]) {
      const r = top[c] as number;
      byLead.set(r, [...(byLead.get(r) ?? []), c]);
    }
    const lined = (members: number[]): boolean => members.some((c) => m.connected[c]);
    // The diagram is the first piece in which lines join top-level parts. A part that stands
    // alone, with lines inside it only, comes after, so that adding one moves nothing; then the
    // bare parts by name.
    const order = (members: number[]): number => (!lined(members) ? 2 : members.length > 1 ? 0 : 1);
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
    // One row: no box leads on to two others or comes after two, and one box only comes first.
    const from = this.pieces.map(() => [] as number[]);
    const to = this.pieces.map(() => [] as number[]);
    for (const { u, v } of m.edges) {
      (from[this.pieceOf(u)] as number[]).push(u);
      (to[this.pieceOf(u)] as number[]).push(v);
    }
    this.oneRow = from.map((us, i) => {
      const after = new Set(to[i]);
      const first = new Set(us.filter((u) => !after.has(u)));
      return new Set(us).size === us.length && after.size === us.length && first.size === 1;
    });
  }

  protected dirtyYGroup(g: number): void {
    const parent = this.m.parent;
    const yd = this.yDirty;
    const xd = this.xDirty;
    for (let x = g; x >= 0 && (!yd[x] || !xd[x]); x = parent[x] as number) {
      yd[x] = 1;
      xd[x] = 1;
    }
  }

  /** Sets a box aside (`0`) or takes it back (`1`): the one place `active` is written. */
  protected setActive(b: number, on: 0 | 1): void {
    if (this.active[b] === on) return;
    this.active[b] = on;
    this.activeStamp++;
  }

  inside(b: number, s: number): boolean {
    const m = this.m;
    return (
      (m.tin[s] as number) <= (m.tin[b] as number) && (m.tout[b] as number) <= (m.tout[s] as number)
    );
  }

  /**
   * Whether the passes arrange the inside of box g: a follower is never arranged, it takes the
   * arrangement of its leader (`reindex`).
   */
  arranges(g: number): boolean {
    return this.leadOf[g] === -1;
  }

  /**
   * Writes the places `pp`/`pm` of the children of g from its two orders, and hands them to the
   * groups that follow g. A follower takes its arrangement from its leader whatever a pass wrote
   * into its own orders: it is indexed from the leader of its leader, so no pass can draw a copy
   * otherwise than its original.
   */
  /** Sets direct grid cell coordinates and syncs border pin sides. */
  setGridCells(cells: CellSnap | undefined): void {
    this.gridCells = cells;
    if (cells) this.pinSide.set(cells.side);
  }

  reindex(g: number): void {
    this.gridCells = undefined;
    let lead = g;
    while ((this.leadOf[lead] as number) >= 0) lead = this.leadOf[lead] as number;
    this.index(lead);
  }

  private index(g: number): void {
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
      this.index(f.target);
    }
  }

  /**
   * The arrangement as a text: two with the same one are finished as the same picture. Each number
   * of `placedArrays`, one more than it is (a box on no border stands on side -1), is one UTF-16
   * unit: every one is below the number of boxes or 256, so none is read as half of a pair of units,
   * and every array is as long as there are boxes. Far quicker than writing the numbers out.
   */
  signature(): string {
    const n = this.m.n;
    if (this.gridCells) {
      const { col, row, side } = this.gridCells;
      const cu = this.cellSigUnits;
      if (!cu) return `G:${col.join()}|${row.join()}|${side.join()}`;
      let k = 0;
      for (let b = 0; b < n; b++) cu[k++] = (col[b] as number) + 2;
      for (let b = 0; b < n; b++) cu[k++] = (row[b] as number) + 2;
      for (let b = 0; b < n; b++) cu[k++] = (side[b] as number) + 2;
      return `G${asText.decode(cu)}`;
    }
    const arrays = this.placedArrays;
    const units = this.sigUnits;
    if (!units) return arrays.map((a) => a.join()).join(';');
    let k = 0;
    for (let i = 0; i < arrays.length; i++) {
      const a = arrays[i] as Int32Array | Uint8Array | Int8Array;
      for (let b = 0; b < n; b++) units[k++] = (a[b] as number) + 1;
    }
    return asText.decode(units);
  }

  /** Notes the arrangement as it stands; the function returned brings it back. */
  keep(): () => void {
    const kept = this.kept();
    return () => this.take(kept);
  }

  /** The arrangement as it stands, in plain arrays: what one thread can hand to another. */
  kept(): Kept {
    const { P, M, ranks, isoOf } = this;
    const placed = this.keptArrays;
    const n = this.m.n;
    const arrays = new Int32Array(placed.length * n);
    for (let i = 0; i < placed.length; i++) {
      arrays.set(placed[i] as Int32Array | Uint8Array | Int8Array, i * n);
    }
    let size = 0;
    for (let g = 0; g < n; g++) {
      size += 4 + (P[g] as number[]).length + (M[g] as number[]).length + (isoOf[g]?.length ?? 0);
      for (const stage of ranks[g] as number[][]) size += 1 + stage.length;
    }
    const lists = new Int32Array(size);
    let k = 0;
    const put = (list: readonly number[]): void => {
      lists[k++] = list.length;
      for (let i = 0; i < list.length; i++) lists[k++] = list[i] as number;
    };
    for (let g = 0; g < n; g++) {
      put(P[g] as number[]);
      put(M[g] as number[]);
      const stages = ranks[g] as number[][];
      lists[k++] = stages.length;
      for (const stage of stages) put(stage);
      const alone = isoOf[g];
      if (alone) put(alone);
      else lists[k++] = -1;
    }
    if (this.gridCells) {
      const { col, row, side } = this.gridCells;
      return { lists, arrays, cells: { col: col.slice(), row: row.slice(), side: side.slice() } };
    }
    return { lists, arrays };
  }

  /** Arranges the diagram as `kept` notes it: here, or in another engine of the same diagram. */
  take({ lists, arrays, cells }: Kept): void {
    // A list that stands as it was noted is left: mostly a move changed one box or two. No two boxes
    // share a list, none is one of `kept` (each is taken as a copy), and none is changed in place but
    // the orders (`P`, `M`) of one box.
    /** Whether a list stands as the `len` numbers noted from `at` on. */
    const same = (now: readonly number[], at: number, len: number): boolean => {
      if (now.length !== len) return false;
      for (let i = 0; i < len; i++) if (now[i] !== lists[at + i]) return false;
      return true;
    };
    const read = (at: number, len: number): number[] => Array.from(lists.subarray(at, at + len));
    let p = 0;
    for (let g = 0; g < this.P.length; g++) {
      let changed = false;
      let len = lists[p++] as number;
      if (!same(this.P[g] as number[], p, len)) {
        this.P[g] = read(p, len);
        changed = true;
      }
      p += len;
      len = lists[p++] as number;
      if (!same(this.M[g] as number[], p, len)) {
        this.M[g] = read(p, len);
        changed = true;
      }
      p += len;
      const count = lists[p++] as number;
      const stages = this.ranks[g] as number[][];
      const from = p;
      let alike = stages.length === count;
      for (let s = 0; s < count; s++) {
        len = lists[p++] as number;
        if (alike && !same(stages[s] as number[], p, len)) alike = false;
        p += len;
      }
      if (!alike) {
        const next: number[][] = [];
        for (let s = 0, at = from; s < count; s++) {
          len = lists[at++] as number;
          next.push(read(at, len));
          at += len;
        }
        this.ranks[g] = next;
        changed = true;
      }
      len = lists[p++] as number;
      const now = this.isoOf[g];
      if (len < 0 ? now !== undefined : now === undefined || !same(now, p, len)) {
        this.isoOf[g] = len < 0 ? undefined : read(p, len);
        changed = true;
      }
      if (len > 0) p += len;
      if (changed) this.dirtyYGroup(g);
    }
    const { m, keptArrays } = this;
    const { n, parent, isGroup } = m;
    let k = 0;
    for (let i = 0; i < keptArrays.length; i++) {
      const a = keptArrays[i] as Int32Array | Uint8Array | Int8Array;
      for (let b = 0; b < n; b++) {
        const next = arrays[k++] as number;
        if (a[b] !== next) {
          a[b] = next;
          if (isGroup[b]) this.dirtyYGroup(b);
          else if ((parent[b] as number) >= 0) this.dirtyYGroup(parent[b] as number);
        }
      }
    }
    if (cells) {
      this.setGridCells({
        col: cells.col.slice(),
        row: cells.row.slice(),
        side: cells.side.slice(),
      });
    } else {
      this.gridCells = undefined;
    }
  }

  /** How sibling a stands to sibling b. */
  rel(a: number, b: number): number {
    if ((this.pp[a] as number) < (this.pp[b] as number)) {
      return (this.pm[a] as number) < (this.pm[b] as number) ? LEFT : ABOVE;
    }
    return (this.pm[b] as number) < (this.pm[a] as number) ? RIGHT : BELOW;
  }

  /**
   * How many pairs of groups written `like` one another, among the boxes being laid out, do not
   * stand one above the other, and how many pairs of piles of one box cannot both be columns
   * (`crossed`). Breaking that rule costs more than any diagram's lines (`likeStack`), but the
   * search looks at a limited number of places: it can end so.
   */
  unstacked(): number {
    if (this.alike.length === 0) return 0;
    const placed = new Set(this.boxesOf(0));
    let apart = 0;
    for (const [a, b] of this.alike) {
      if (placed.has(a) && placed.has(b) && this.rel(a, b) !== ABOVE) apart++;
    }
    return apart + this.crossed((b) => placed.has(b));
  }

  /** Whether the groups of a pile that are present stand one above the other in the order written. */
  private inOrder(pile: readonly number[], present: (b: number) => boolean): boolean {
    let last = -1;
    for (const x of pile) {
      if (!present(x)) continue;
      if (last >= 0 && this.rel(last, x) !== ABOVE) return false;
      last = x;
    }
    return true;
  }

  /**
   * Which of the piles `lists` that stand in order (`ordered`), two of one box paired in `pairs`,
   * cannot all be columns. A pile leads to another where one of its groups stands left of one of
   * the other's: as columns it would stand left of the other. Piles that lead to one another,
   * straight (two that cross) or round a ring of three or more, would each stand left of itself:
   * their rules across would turn in a circle. Returns `reach`, with `reach[i * k + j]` 1 where
   * pile i leads to pile j, straight or through others; undefined where no pile leads back to
   * itself, as in every arrangement that keeps the rule.
   */
  private leftRing(
    lists: readonly (readonly number[])[],
    pairs: ReadonlyArray<readonly [number, number]>,
    ordered: ArrayLike<number | boolean>,
    present: (b: number) => boolean,
  ): Uint8Array | undefined {
    const k = lists.length;
    const next: Array<number[] | undefined> = [];
    const into = new Int32Array(k);
    let leads = 0;
    const lead = (from: number, to: number): void => {
      const list = next[from];
      if (list) list.push(to);
      else next[from] = [to];
      into[to] = (into[to] as number) + 1;
      leads++;
    };
    for (const [i, j] of pairs) {
      if (!ordered[i] || !ordered[j]) continue;
      let ij = false;
      let ji = false;
      for (const a of lists[i] as readonly number[]) {
        if (!present(a)) continue;
        for (const b of lists[j] as readonly number[]) {
          if (!present(b)) continue;
          const r = this.rel(a, b);
          if (r === LEFT) ij = true;
          else if (r === RIGHT) ji = true;
        }
        if (ij && ji) break;
      }
      if (ij) lead(i, j);
      if (ji) lead(j, i);
    }
    if (leads < 2) return undefined;
    // piles that nothing leads to, taken away one by one: all go where none leads back to itself
    const free: number[] = [];
    for (let i = 0; i < k; i++) if (into[i] === 0) free.push(i);
    for (let f = 0; f < free.length; f++) {
      for (const j of next[free[f] as number] ?? []) {
        into[j] = (into[j] as number) - 1;
        if (into[j] === 0) free.push(j);
      }
    }
    if (free.length === k) return undefined;
    const reach = new Uint8Array(k * k);
    for (let s = 0; s < k; s++) {
      const stack = [...(next[s] ?? [])];
      while (stack.length > 0) {
        const v = stack.pop() as number;
        if (reach[s * k + v]) continue;
        reach[s * k + v] = 1;
        for (const w of next[v] ?? []) stack.push(w);
      }
    }
    return reach;
  }

  /**
   * How many pairs of piles of one box, among the boxes present, cannot both be columns: they lead
   * to one another (`leftRing`), straight or round a ring of piles.
   */
  crossed(present: (b: number) => boolean): number {
    if (this.pilePairs.length === 0) return 0;
    const ordered = this.piles.map((p) => this.inOrder(p, present));
    const reach = this.leftRing(this.piles, this.pilePairs, ordered, present);
    if (!reach) return 0;
    const k = this.piles.length;
    let count = 0;
    for (const [i, j] of this.pilePairs) if (reach[i * k + j] && reach[j * k + i]) count++;
    return count;
  }

  /**
   * Which columns stand as one column in the arrangement at hand (`columnLive`), among the boxes
   * for which `present` holds: the members present stand one above the other in the order written,
   * and the column does not lead back to itself through other columns of the box (`leftRing`).
   * Returns whether any does.
   */
  protected liveColumns(present: (b: number) => boolean): boolean {
    const live = this.columnLive;
    let any = false;
    for (let i = 0; i < this.columns.length; i++) {
      const c = this.columns[i] as Column;
      live[i] = present(c.box) && this.inOrder(c.members, present) ? 1 : 0;
      if (live[i]) any = true;
    }
    if (!any || this.columnPairs.length === 0) return any;
    const reach = this.leftRing(
      this.columns.map((c) => c.members),
      this.columnPairs,
      live,
      present,
    );
    if (!reach) return true;
    const k = this.columns.length;
    any = false;
    for (let i = 0; i < k; i++) {
      if (reach[i * k + i]) live[i] = 0;
      if (live[i]) any = true;
    }
    return any;
  }

  /**
   * Stands each group written `like` below those written before it that it is to stand below,
   * where it does not stand so: directly below the lowest of them. They are taken in the order
   * they are written, so each has only groups that already stand right to go below, and one pass
   * leaves no pair apart. A box laid in stages keeps its stages, and a copy takes its arrangement
   * from its original: nothing is moved in those. Returns whether a group was moved.
   */
  stackLike(): boolean {
    if (this.alike.length === 0) return false;
    const m = this.m;
    const placed = new Set(this.boxesOf(0));
    const before = new Map<number, number[]>();
    for (const [a, b] of this.alike) {
      if (!placed.has(a) || !placed.has(b)) continue;
      const list = before.get(b);
      if (list) list.push(a);
      else before.set(b, [a]);
    }
    let moved = false;
    for (const b of [...before.keys()].sort((x, y) => x - y)) {
      const above = before.get(b) as number[];
      if (above.every((a) => this.rel(a, b) === ABOVE)) continue;
      const g = m.parent[b] as number;
      if (this.layered[g] || !this.arranges(g)) continue;
      const P = this.P[g] as number[];
      const M = this.M[g] as number[];
      const oi = P.indexOf(b);
      const oj = M.indexOf(b);
      if (oi < 0 || oj < 0) continue;
      P.splice(oi, 1);
      M.splice(oj, 1);
      // below every one of them: after the last in the one order, before the first in the other
      let after = 0;
      let ahead = M.length;
      for (const a of above) {
        after = Math.max(after, P.indexOf(a) + 1);
        ahead = Math.min(ahead, M.indexOf(a));
      }
      P.splice(after, 0, b);
      M.splice(ahead, 0, b);
      this.reindex(g);
      moved = true;
    }
    return moved;
  }

  /**
   * Makes each pile that does not stand as one column (a pair out of order, or other piles of its
   * box that keep it from being one: `leftRing`) one run of the box, in the order written,
   * where its first member stands: every other child then stands on one side of the whole pile,
   * and two such runs never cross. A box laid in stages, and a copy, are left as they are.
   * Returns whether a group was moved.
   */
  stackRuns(): boolean {
    if (this.piles.length === 0) return false;
    const m = this.m;
    const placed = new Set(this.boxesOf(0));
    const present = (b: number): boolean => placed.has(b);
    const runs = new Set<number>();
    const k = this.piles.length;
    const ordered = this.piles.map((p) => this.inOrder(p, present));
    const reach = this.leftRing(this.piles, this.pilePairs, ordered, present);
    for (let i = 0; i < k; i++) {
      if (!ordered[i] || reach?.[i * k + i]) runs.add(i);
    }
    let moved = false;
    for (const i of [...runs].sort((x, y) => x - y)) {
      const members = (this.piles[i] as number[]).filter(present);
      const g = m.parent[members[0] as number] as number;
      if (members.length < 2 || this.layered[g] || !this.arranges(g)) continue;
      const inPile = new Set(members);
      const first = members[0] as number;
      for (const [order, run] of [
        [this.P[g] as number[], members],
        [this.M[g] as number[], [...members].reverse()],
      ] as Array<[number[], number[]]>) {
        let at = 0;
        for (const k of order) {
          if (k === first) break;
          if (!inPile.has(k)) at++;
        }
        const rest = order.filter((k) => !inPile.has(k));
        rest.splice(at, 0, ...run);
        order.length = 0;
        order.push(...rest);
      }
      this.reindex(g);
      moved = true;
    }
    return moved;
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

  /** Makes one piece the thing being laid out: the top-level parts of every other piece are set aside. */
  usePiece(i: number): void {
    this.gridCells = undefined;
    for (const c of this.m.kids[0] as number[]) {
      const on = this.piece[c] === i;
      this.rootIso[c] = on ? 0 : 1;
      this.setActive(c, on ? 1 : 0);
    }
    this.dirtyYGroup(0);
    this.used = i;
  }

  /** The piece that holds a box: for the diagram itself, the one in use. */
  private pieceOf(b: number): number {
    if (b === 0) return this.used;
    let top = b;
    while ((this.m.parent[top] as number) > 0) top = this.m.parent[top] as number;
    return this.piece[top] as number;
  }

  /**
   * Whether the parts of a box are one row of work, each leading on to the next, in a piece that is
   * one (`oneRow`). Such a row stays straight, or is folded into rows like the lines of a text: it is
   * not bent in the middle, where nothing in the diagram turns.
   */
  protected isRow(g: number): boolean {
    const { m } = this;
    if (!this.oneRow[this.pieceOf(g)] || this.alike.some(([a]) => m.parent[a] === g)) return false;
    const parts = new Set(this.coreKids(g).filter((c) => m.connected[c]));
    const lines = m.edges.filter((e) => e.lca === g && e.cu !== e.cv && parts.has(e.cu)).length;
    return lines === parts.size - 1;
  }

  /** The children that the search arranges: not the nodes that stand on the border. */
  coreKids(g: number): number[] {
    const ks = this.kidsOf(g);
    return this.pinsOf[g] ? ks.filter((c) => (this.pinSide[c] as number) < 0) : ks;
  }

  /** The children of a box that are arranged with the others: a top-level part with no line to any other is not. */
  kidsOf(g: number): number[] {
    const all = this.m.kids[g] as number[];
    return g === 0 ? all.filter((c) => !this.rootIso[c]) : all;
  }

  setMembers(list: number[]): void {
    this.allListed = false;
    this.membId++;
    for (const b of list) this.memb[b] = this.membId;
  }

  has(b: number): boolean {
    return this.memb[b] === this.membId;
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

  /**
   * Whether a line turns from the end of a row to the start of the next, in a box folded into rows:
   * it runs with the reading, and is under no rule.
   */
  isTurn(ei: number): boolean {
    const { eLca, eCu, eCv } = this.m;
    const box = eLca[ei] as number;
    const cu = eCu[ei] as number;
    const cv = eCv[ei] as number;
    return (
      this.layered[box] === 1 &&
      (this.orient[box] as number) >= 2 &&
      this.bandOf[cv] === (this.bandOf[cu] as number) + 1 &&
      this.rowTail[cu] === 1 &&
      this.rowHead[cv] === 1
    );
  }

  /** The two directions of a layered child are tried where it is placed. A folded box keeps its rows. */
  variants(c: number): number[] {
    if (!this.arranges(c) || this.rowsOfGroups[c] || (this.orient[c] as number) >= 2) return [-1];
    return this.layered[c] && this.mayTurn(c) ? [0, 1] : [-1];
  }

  /**
   * Whether a box of nodes may be laid top to bottom instead of left to right: not where the whole
   * diagram is one row (`isRow`).
   */
  mayTurn(g: number): boolean {
    return (this.m.kids[g] as number[]).length > 1 && !this.isRow(g);
  }

  setVariant(c: number, v: number): void {
    if (v < 0 || this.orient[c] === v) return;
    this.orient[c] = v;
    this.setLayered(c);
  }

  /** Takes child c out of the two orders of g, and gives the place it had. */
  protected takeOut(g: number, c: number): Place {
    const P = this.P[g] as number[];
    const M = this.M[g] as number[];
    const i = P.indexOf(c);
    const j = M.indexOf(c);
    P.splice(i, 1);
    M.splice(j, 1);
    return { i, j, v: this.layered[c] ? (this.orient[c] as number) : -1 };
  }

  /** Puts child c, taken out of the orders of g, at a place. */
  protected putAt(g: number, c: number, { i, j, v }: Place): void {
    this.setVariant(c, v);
    (this.P[g] as number[]).splice(i, 0, c);
    (this.M[g] as number[]).splice(j, 0, c);
    this.reindex(g);
  }
}
