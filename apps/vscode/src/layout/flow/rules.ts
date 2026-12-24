/**
 * What an arrangement asks of the places of the boxes, as rules: each a least distance between two
 * borders. The final coordinates are worked out from them (`Engine.finish`); the search packs by a
 * faster way that gives the same places (`Packing`).
 */
import { EMPTY_GROUP_CONTENT, GROUP_HEADER, headerHeightOf, zoneLabelWidth } from '../metrics';
import { Arrangement } from './arrangement';
import { BOX_LINKED, type Edge, LINKED, type Model } from './model';
import type { FlowParams } from './params';
import * as P from './params';
import type { Column } from './piles';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const ABOVE = P.ABOVE;
const BELOW = P.BELOW;
const LEFT = P.LEFT;
const NH = P.NH;
const NW = P.NW;
const PAD = P.PAD;
const PIN_CLEAR = P.PIN_CLEAR;
const PIN_CORNER = P.PIN_CORNER;
const PIN_INSET = P.PIN_INSET;
const RIGHT = P.RIGHT;

/** No box: what `renderedSpanX` gives as the nodes on the sides of a group without any on its border. */
const NONE: readonly number[] = Object.freeze([]);

/** What is left between the texts of two nodes side by side, and between those of a node and its zone's border. */
const TEXT_GAP = 24;
const TEXT_INSET = 8;

/**
 * Rules between the variables of the boxes: variable `2 * b` is the left or top border of box b,
 * `2 * b + 1` its right or bottom one. Rule e asks that `head[e]` stands at least `len[e]` further on
 * than `tail[e]`.
 */
export interface Cons {
  tail: number[];
  head: number[];
  len: number[];
  /** 1 where the constraint keeps a child from its box's near border. */
  nearBorder: number[];
  /** 1 where the constraint is the width or height of a box. */
  extent: number[];
  /**
   * 1 where the constraint only asks that a line between two boxes standing one above the other
   * does not end to the left of its start, or that two boxes keep the order they stood in without
   * texts (`inOrder` in `alignment.ts`). Such a rule gives way to groups drawn alike.
   */
  soft: number[];
}

export class Rules extends Arrangement {
  protected readonly verifyCaches: boolean;
  /**
   * The lines inside a folded box that turn from the end of a row to the start of the next: marked
   * with the current `sweepStamp` by rulesX and rulesXFast, read by cost.
   */
  protected readonly sweepTurnMark: Int32Array;
  protected sweepStamp = 0;
  /** True while a solution is only searched for: rules are then written without what `finish` reads. */
  lean = false;
  /**
   * While `finish` runs: for each pair of groups written `like` that it will make the same, the
   * box of the original that each box of the copy takes the place of (`shareRules`).
   */
  copyMaps: Array<Map<number, number>> | undefined;
  protected curHasSweepTurn = false;
  protected lastSolveFast = false;
  protected lastCostValid = false;
  /**
   * What `rulesX` works in, kept from one call to the next: made anew each time, they took longer
   * than the work done in them. The rules by the variable they start from (`ruleStart`, `ruleOut`),
   * how many lead to each (`ruleInto`), where the next of each goes (`ruleFill`), and the variables
   * met while one is looked for, marked with `ruleSeenStamp` (`ruleSeen`).
   */
  private readonly ruleStart: Int32Array;
  private readonly ruleInto: Int32Array;
  private readonly ruleFill: Int32Array;
  private readonly ruleSeen: Int32Array;
  private ruleSeenStamp = 0;
  private ruleOut = new Int32Array(64);
  /** `allAlikePairs` of each group and node asked, by `group * n + node`. */
  private readonly alikeOf = new Map<number, Array<[number, number]>>();
  /** The widths of the names of groups, by the name (`nameWidth`). */
  private readonly nameWidths = new Map<string, number>();
  /** The `copyMaps` that `copied` and `original` were read from. */
  private sharedFrom: Array<Map<number, number>> | undefined;
  /** The boxes of a copy, and of an original, in `sharedFrom` (`shareRules`). */
  private copied: Uint8Array;
  private original: Uint8Array;
  /** 1 for a group drawn like another by a `like`, and for every box inside one. */
  private readonly inMember: Uint8Array;

  constructor(m: Model, prm: FlowParams, verifyCaches: boolean) {
    super(m, prm);
    this.verifyCaches = verifyCaches;
    this.sweepTurnMark = new Int32Array(Math.max(1, m.edges.length));
    const nv = 2 * m.n;
    this.ruleStart = new Int32Array(nv + 1);
    this.ruleInto = new Int32Array(nv);
    this.ruleFill = new Int32Array(nv);
    this.ruleSeen = new Int32Array(nv);
    this.copied = new Uint8Array(m.n);
    this.original = new Uint8Array(m.n);
    this.inMember = new Uint8Array(m.n);
    for (let b = 1; b < m.n; b++) {
      for (let x = b; x > 0; x = m.parent[x] as number) {
        if (m.inLike[x]) {
          this.inMember[b] = 1;
          break;
        }
      }
    }
  }

  /**
   * Whether group g ends sooner than its empty places: in the final places a group written `like`
   * another ends where what it holds ends, where no group of its pile stands below it (`endsFree`).
   * An empty place (`Model.phantom`) keeps its place among the others, and then does not hold the
   * bottom of its group; a group that holds nothing else keeps them all.
   */
  private endsSooner(g: number): boolean {
    const m = this.m;
    if (!this.withLabels || g === 0 || m.phantom[g]) return false;
    let empty = false;
    let own = false;
    for (const k of m.kids[g] as number[]) {
      if (!this.active[k]) continue;
      if (m.phantom[k]) empty = true;
      else own = true;
    }
    return empty && own && this.endsFree(g);
  }

  /**
   * Whether the empty places at the end of group g may be left off: below g, and below every group
   * round it that is written `like` another, no group written `like` it stands in its box. A pile of
   * groups drawn alike keeps one size from one to the next, so that each stands in step with the one
   * below it, and ends where what its last group holds ends. A group with none below it is such an
   * end: the last of a pile, one that stands beside the others, one in another box.
   */
  endsFree(g: number): boolean {
    const m = this.m;
    for (let x = g; x > 0; x = m.parent[x] as number) {
      if (!m.inLike[x]) continue;
      for (const peer of this.peers.get(x) ?? []) {
        if (!peer.written || !this.has(peer.box) || m.parent[peer.box] !== m.parent[x]) continue;
        if (this.rel(x, peer.box) === ABOVE) return false;
      }
    }
    return true;
  }

  /** Whether box k is an empty place that does not hold the bottom of g, the group it stands in (`endsSooner`). */
  private hangsUnder(k: number, g: number): boolean {
    return this.m.parent[k] === g && this.m.phantom[k] === 1 && this.endsSooner(g);
  }

  /**
   * Inside a group written `like` nothing moves for an empty place: what stands below group a (here b,
   * `gap` below) stands below the empty places that hang under a's frame as well, `depth` frames down.
   */
  private belowPlaces(
    a: number,
    b: number,
    gap: number,
    add: (t: number, h: number, l: number) => void,
    depth = 1,
  ): void {
    const m = this.m;
    if (!m.isGroup[a] || m.phantom[a]) return;
    const sooner = this.endsSooner(a);
    for (const k of m.kids[a] as number[]) {
      if (!this.active[k]) continue;
      if (m.phantom[k]) {
        if (!sooner) continue;
        if (m.isGroup[k]) add(2 * k + 1, 2 * b, depth * PAD + gap);
        else add(2 * k, 2 * b, NH + depth * PAD + gap);
      } else if (m.isGroup[k]) this.belowPlaces(k, b, gap, add, depth + 1);
    }
  }

  /**
   * A group and a node inside it, as they stand in every group drawn alike with one that holds
   * the group: what one of them needs, the others are given too, so that they stay the same.
   */
  alikePairs(g: number, node: number): Array<[number, number]> {
    const key = g * this.m.n + node;
    let all = this.alikeOf.get(key);
    if (!all) {
      all = this.allAlikePairs(g, node);
      this.alikeOf.set(key, all);
    }
    return all.filter(([gTwin, twin]) => this.has(gTwin) && this.has(twin));
  }

  /** `alikePairs` among all boxes, being laid out or not: the same for the whole life of the engine. */
  private allAlikePairs(g: number, node: number): Array<[number, number]> {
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
        if (gTwin > 0 && twin > 0) out.push([gTwin, twin]);
      }
    }
    return out;
  }

  /**
   * Horizontal span `[l, r]` of group `g` after left/right border-mounted nodes pull its sides
   * inward to their station centers, widened back within `g`'s solved footprint when needed so
   * the rendered frame stays at least `names.minW[g]` wide. Shared by `consY` (header wrapping) and
   * `finish` (final borders and pin placement) so header headroom always matches rendered width.
   */
  renderedSpanX(
    g: number,
    left: Float64Array,
    right: Float64Array,
  ): { l: number; r: number; lefts: readonly number[]; rights: readonly number[] } {
    const pins = this.pinsOf[g];
    // Without a node on its border, a group is drawn as wide as it stands.
    if (!pins || g === 0)
      return { l: left[g] as number, r: right[g] as number, lefts: NONE, rights: NONE };
    const lefts: number[] = [];
    const rights: number[] = [];
    for (const k of pins) {
      if (!this.active[k]) continue;
      const side = this.pinSide[k];
      if (side === 0) lefts.push(k);
      else if (side === 1) rights.push(k);
    }
    const baseL = left[g] as number;
    const baseR = right[g] as number;
    let l = baseL;
    let r = baseR;
    if (lefts.length > 0) {
      let x = left[lefts[0] as number] as number;
      for (let i = 1; i < lefts.length; i++) {
        const kx = left[lefts[i] as number] as number;
        if (kx < x) x = kx;
      }
      l = x + NW / 2;
    }
    if (rights.length > 0) {
      let x = left[rights[0] as number] as number;
      for (let i = 1; i < rights.length; i++) {
        const kx = left[rights[i] as number] as number;
        if (kx > x) x = kx;
      }
      r = x + NW / 2;
    }
    const minW = this.names.minW[g] as number;
    if (r - l < minW) {
      const maxR = baseR - (rights.length > 0 ? PIN_INSET : 0);
      if (rights.length > 0 && r < maxR) {
        r = Math.min(maxR, l + minW);
      }
      if (r - l < minW && lefts.length > 0) {
        const minL = baseL + PIN_INSET;
        l = Math.max(minL, r - minW);
      }
    }
    return { l, r, lefts, rights };
  }

  /**
   * For `finish`: the one variable each variable across stands as, among the boxes being laid
   * out. The variables of a column that stands as one are one (those of its first member), and
   * so are those `pinRep` sets in line. `pinRep` itself where there is no such column.
   */
  columnRep(pinRep: Int32Array | undefined): Int32Array | undefined {
    if (this.columns.length === 0 || !this.liveColumns((b) => this.has(b))) return pinRep;
    const nv = 2 * this.m.n;
    const up = new Int32Array(nv);
    for (let v = 0; v < nv; v++) up[v] = pinRep ? (pinRep[v] as number) : v;
    const find = (v0: number): number => {
      let v = v0;
      while (up[v] !== v) v = up[v] as number;
      return v;
    };
    for (let i = 0; i < this.columns.length; i++) {
      if (!this.columnLive[i]) continue;
      const vars = (this.columns[i] as Column).vars;
      for (let k = 0; k < vars.length; k += 2) {
        const va = vars[k] as number;
        const vb = vars[k + 1] as number;
        if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
        const ra = find(va);
        const rb = find(vb);
        if (ra !== rb) up[rb] = ra;
      }
    }
    for (let v = 0; v < nv; v++) up[v] = find(v);
    return up;
  }

  /** How far the texts of box k reach past its cell on each side, in the final coordinates; 0 for a group. */
  private textsPast(k: number): number {
    return this.withLabels ? (this.names.over[k] as number) : 0;
  }

  gapX(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0
        ? this.prm.gapLinked
        : Math.max(this.prm.gapBox, this.textsPast(a) + this.textsPast(b) + TEXT_GAP);
    }
    const base = this.layered[g]
      ? this.orient[g] !== 1
        ? this.prm.gapFlowX
        : this.prm.gapPeerX
      : this.prm.gapFlowX;
    if (!this.withLabels) return base;
    const texts = this.textsPast(a) + this.textsPast(b) + TEXT_GAP;
    return Math.max(base, texts, this.names.labelNeed.get(a < b ? a * m.n + b : b * m.n + a) ?? 0);
  }

  gapY(g: number, a: number, b: number): number {
    const m = this.m;
    if (m.isGroup[a] || m.isGroup[b]) {
      return ((m.pairs[a * m.n + b] as number) & BOX_LINKED) !== 0
        ? this.prm.gapLinked
        : this.prm.gapBox;
    }
    const pair = a < b ? a * m.n + b : b * m.n + a;
    // Rows of a folded box stand apart like the stages of a flow that runs down. Else two nodes one
    // above the other keep the pitch of a row unless a line runs between them.
    const apart = this.layered[g]
      ? this.orient[g] === 1 || this.bandOf[a] !== this.bandOf[b]
      : ((m.pairs[a * m.n + b] as number) & LINKED) !== 0;
    const base = apart ? this.prm.gapFlowY : this.prm.gapPeerY;
    return this.withLabels ? Math.max(base, this.names.stopsNeed.get(pair) ?? 0) : base;
  }

  /**
   * A copy takes the places of its original (`finish`), so the original must keep every rule of
   * its copies: each hard rule between two boxes of a copy is asked of the original's boxes too,
   * whatever it comes from (a gap for a line, a loop, a label, a name to clear, a width). A rule
   * so added is passed on in turn, as where an original is itself inside a copy. Where the added
   * rules cannot hold together with the others, none is added.
   */
  private shareRules(c: Cons, down = false): void {
    const maps = this.copyMaps;
    if (!maps || maps.length === 0 || this.lean) return;
    const nv = 2 * this.m.n;
    if (maps !== this.sharedFrom) {
      this.copied.fill(0);
      this.original.fill(0);
      for (const map of maps) {
        for (const [copy, of] of map) {
          this.copied[copy] = 1;
          this.original[of] = 1;
        }
      }
      this.sharedFrom = maps;
    }
    // Only a rule between two boxes of copies is asked of others, and only between two boxes of
    // originals is one asked: the others are passed by.
    const { copied, original } = this;
    const before = c.tail.length;
    const most = new Map<number, number>();
    for (let e = 0; e < before; e++) {
      if (c.soft[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      if (!original[t >> 1] || !original[h >> 1]) continue;
      const key = t * nv + h;
      const l = c.len[e] as number;
      if (l > (most.get(key) ?? Number.NEGATIVE_INFINITY)) most.set(key, l);
    }
    for (let e = 0; e < c.tail.length; e++) {
      if (c.soft[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      if (!copied[t >> 1] || !copied[h >> 1]) continue;
      const l = c.len[e] as number;
      for (const map of maps) {
        const bt = map.get(t >> 1);
        const bh = map.get(h >> 1);
        if (bt === undefined || bh === undefined) continue;
        // The original is as high as what it holds itself: an empty place of its own does not hold
        // its bottom for the part a copy has there.
        if (down && (h & 1) === 1 && this.hangsUnder(bt, bh)) continue;
        const t2 = 2 * bt + (t & 1);
        const h2 = 2 * bh + (h & 1);
        const key = t2 * nv + h2;
        if ((most.get(key) ?? Number.NEGATIVE_INFINITY) >= l) continue;
        most.set(key, l);
        c.tail.push(t2);
        c.head.push(h2);
        c.len.push(l);
        c.nearBorder.push(0);
        c.extent.push(0);
        c.soft.push(0);
      }
    }
    if (c.tail.length === before) return;
    // the hard rules must still not turn in a circle
    const indeg = new Int32Array(nv);
    const outs: number[][] = [];
    let used = 0;
    const seen = new Uint8Array(nv);
    for (let e = 0; e < c.tail.length; e++) {
      if (c.soft[e]) continue;
      const t = c.tail[e] as number;
      const h = c.head[e] as number;
      if (t === h) continue;
      indeg[h] = (indeg[h] as number) + 1;
      const o = outs[t];
      if (o) o.push(h);
      else outs[t] = [h];
      if (!seen[t]) {
        seen[t] = 1;
        used++;
      }
      if (!seen[h]) {
        seen[h] = 1;
        used++;
      }
    }
    const q: number[] = [];
    for (let v = 0; v < nv; v++) if (seen[v] && indeg[v] === 0) q.push(v);
    for (let hq = 0; hq < q.length; hq++) {
      for (const y of outs[q[hq] as number] ?? []) {
        indeg[y] = (indeg[y] as number) - 1;
        if (indeg[y] === 0) q.push(y);
      }
    }
    if (q.length === used) return;
    c.tail.length = before;
    c.head.length = before;
    c.len.length = before;
    c.nearBorder.length = before;
    c.extent.length = before;
    c.soft.length = before;
  }

  consX(list: number[], repairGroups?: ReadonlySet<number>): Cons {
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
              this.withLabels ? (this.names.minW[g] as number) : 0,
              ks.length === 0 ? EMPTY_GROUP_CONTENT.width + 2 * PAD : 0,
            );
      // A side that carries nodes is drawn through their stations, half a node further in.
      const inL = this.withLabels && this.hasPin(g, 0) ? PIN_INSET : 0;
      const inR = this.withLabels && this.hasPin(g, 1) ? PIN_INSET : 0;
      const repairHere = Boolean(this.withLabels && repairGroups?.has(g));
      let firstL = -1;
      let firstR = -1;
      if (repairHere) {
        const pins = this.pinsOf[g];
        if (pins) {
          for (const q of pins) {
            if (!this.active[q]) continue;
            const qs = this.pinSide[q] as number;
            if (qs === 0 && firstL < 0) firstL = q;
            else if (qs === 1 && firstR < 0) firstR = q;
          }
        }
      }
      add(2 * g, 2 * g + 1, minW > 0 ? minW + inL + inR : 0, 0, 1);
      for (const k of ks) {
        const inset = g === 0 ? this.textsPast(k) : Math.max(pad, this.textsPast(k) + TEXT_INSET);
        add(2 * g, 2 * k, inset, 1);
        if (m.isGroup[k]) add(2 * k + 1, 2 * g + 1, pad);
        else add(2 * k, 2 * g + 1, NW + inset);
        const side = this.pinSide[k] as number;
        if (this.withLabels && side >= 2) {
          // A node on the top or bottom side keeps clear of the corners, and of the group's name.
          const name = side === 2 ? (this.names.titleEnd[g] as number) + PIN_CLEAR - PIN_CORNER : 0;
          const clear = Math.max(PIN_CORNER, PIN_CORNER + name);
          const fromLeft = inL + clear - NW / 2;
          if (fromLeft > pad) add(2 * g, 2 * k, fromLeft);
          const fromRight = inR + PIN_CORNER + NW / 2;
          if (fromRight > NW + pad) add(2 * k, 2 * g + 1, fromRight);
          if (repairHere) {
            // During pin repair, all pins on a vertical side are tied to firstL/firstR: keep
            // top/bottom pins between those drawn edges, clear of corners and the zone name.
            if (firstL >= 0) add(2 * firstL, 2 * k, clear);
            if (firstR >= 0) add(2 * k, 2 * firstR, PIN_CORNER);
          }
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

  /**
   * How wide the name of group g is written (`zoneLabelWidth`), kept by the name: `consY` asks it of
   * every group for every picture finished, and the names change only where others are put in.
   */
  private nameWidth(g: number): number {
    const label = this.names.labels[g] as string;
    let width = this.nameWidths.get(label);
    if (width === undefined) {
      width = zoneLabelWidth(label);
      this.nameWidths.set(label, width);
    }
    return width;
  }

  /**
   * How high the header of each box of `list` is, by its place in the list: one line, or two where a
   * name does not fit the width the group is drawn at (its own name, or that of a group written
   * `like` it, which is drawn with the same header). The rules down read the places across through
   * these heights alone (`consY`).
   */
  headersOf(list: number[], left: Float64Array, right: Float64Array): Float64Array {
    const m = this.m;
    const headers = new Float64Array(list.length);
    for (let i = 0; i < list.length; i++) {
      const g = list[i] as number;
      if (!m.isGroup[g] || g === 0) continue;
      let header = GROUP_HEADER;
      if (this.withLabels) {
        const { l, r } = this.renderedSpanX(g, left, right);
        const w = r - l;
        header = headerHeightOf(this.nameWidth(g), w, m.hasIcon[g] === 1);
        if (m.inLike[g] && this.peers.has(g)) {
          const seen = new Set<number>([g]);
          const q = [g];
          for (let qi = 0; qi < q.length; qi++) {
            for (const p of this.peers.get(q[qi] as number) ?? []) {
              if (!p.written || seen.has(p.box) || !this.has(p.box)) continue;
              seen.add(p.box);
              q.push(p.box);
              const ph = headerHeightOf(this.nameWidth(p.box), w, m.hasIcon[p.box] === 1);
              if (ph > header) header = ph;
            }
          }
        }
      }
      headers[i] = header;
    }
    return headers;
  }

  consY(
    list: number[],
    left: Float64Array,
    right: Float64Array,
    headers = this.headersOf(list, left, right),
  ): Cons {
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
    for (let at = 0; at < list.length; at++) {
      const g = list[at] as number;
      if (!m.isGroup[g]) continue;
      const pad = g === 0 ? 0 : PAD;
      const header = headers[at] as number;
      const ks: number[] = [];
      for (const k of m.kids[g] as number[]) if (this.active[k]) ks.push(k);
      const minH =
        g === 0 ? 0 : ks.length === 0 ? header + 2 * PAD + EMPTY_GROUP_CONTENT.height : 0;
      add(2 * g, 2 * g + 1, minH, 0, 1);
      const sooner = this.endsSooner(g);
      const keep = this.withLabels && this.inMember[g] === 1;
      for (const k of ks) {
        add(2 * g, 2 * k, pad + header + (m.loop[k] as number), 1);
        if (sooner && m.phantom[k]) continue;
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
            if (keep) this.belowPlaces(a, b, gap, add);
          } else if (r === BELOW) {
            const gap = this.gapY(g, a, b) + (m.loop[a] as number);
            if (m.isGroup[b]) add(2 * b + 1, 2 * a, gap);
            else add(2 * b, 2 * a, NH + gap);
            if (keep) this.belowPlaces(b, a, gap, add);
          }
        }
      }
    }
    if (this.withLabels) this.shareRules(c, true);
    return c;
  }

  /**
   * The rules across (x) for the placed boxes of the subtree of s, packed to the left. Besides the
   * rules of the arrangement: a line coming down into a group passes to the right of the group's
   * name, and a line between two boxes standing one above the other does not end to the left of
   * its start, one written one way that leads up (`Edge.work`) ends a pitch to the right of it (the
   * lines of work are asked first, then the round trips, then the static ones and the responses). A
   * rule of the last kind that cannot hold together with the others is left out. In the final
   * places a line of work that leads down is under none: it may end on either side. `circle` where the
   * variables made one (`pinRep`) turn the rules in a circle: the rules are then not worked out to
   * the end.
   */
  rulesX(
    s: number,
    list: number[],
    repairGroups?: ReadonlySet<number>,
    pinRep?: Int32Array,
  ): { cons: Cons; x: Float64Array; circle?: true } {
    const m = this.m;
    const c = this.consX(list, repairGroups);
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
    /** Round trips between two such boxes, which may run either way: asked after the lines of work. */
    const trips: number[] = [];
    /** Static lines and responses between two such boxes: asked after the lines of the flow. */
    const still: number[] = [];
    const ahead = this.prm.ahead > 0;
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
            (this.names.titleEnd[g] as number) + 10 - NW / 2 + (this.hasPin(g, 0) ? PIN_INSET : 0);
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
        if (this.isTurn(ei)) {
          this.sweepTurnMark[ei] = swStamp;
          hasTurn = true;
        }
      } else if (e.kind === 0) {
        // A line of work that leads down may end on either side of its start. The final places set
        // its end where its lines pull it; the search, which packs to the left, holds it under its
        // start, as nothing else would keep it from the left border of its box.
        if (this.withLabels && ahead && e.work && r === ABOVE) continue;
        (ahead && !e.work ? trips : flow).push(ei);
      } else if (e.kind !== 1 && !this.free[ei]) still.push(ei);
    }
    this.curHasSweepTurn = hasTurn;
    for (const ei of trips) flow.push(ei);
    for (const ei of still) flow.push(ei);
    if (this.withLabels) this.shareRules(c);
    // Pack to the left, then add the flow rules one by one, keeping the packing up to date.
    const nv = 2 * m.n;
    const nBase = c.tail.length;
    const rep = (v: number): number => (pinRep ? (pinRep[v] as number) : v);
    const start = this.ruleStart.fill(0);
    const indeg = this.ruleInto.fill(0);
    for (let e = 0; e < nBase; e++) {
      const t = rep(c.tail[e] as number);
      const h = rep(c.head[e] as number);
      if (t === h) continue;
      start[t + 1] = (start[t + 1] as number) + 1;
      indeg[h] = (indeg[h] as number) + 1;
    }
    for (let i = 0; i < nv; i++) start[i + 1] = (start[i + 1] as number) + (start[i] as number);
    if (this.ruleOut.length < (start[nv] as number))
      this.ruleOut = new Int32Array(Math.max(start[nv] as number, 2 * this.ruleOut.length));
    // every place up to start[nv] is written below; none past it is read
    const outE = this.ruleOut;
    {
      const fill = this.ruleFill;
      for (let i = 0; i < nv; i++) fill[i] = start[i] as number;
      for (let e = 0; e < nBase; e++) {
        const t = rep(c.tail[e] as number);
        const h = rep(c.head[e] as number);
        if (t === h) continue;
        outE[fill[t] as number] = e;
        fill[t] = (fill[t] as number) + 1;
      }
    }
    const x = new Float64Array(nv);
    {
      const q: number[] = [];
      for (const b of list) {
        if ((!pinRep || pinRep[2 * b] === 2 * b) && indeg[2 * b] === 0) q.push(2 * b);
        if (m.isGroup[b] && (!pinRep || pinRep[2 * b + 1] === 2 * b + 1) && indeg[2 * b + 1] === 0)
          q.push(2 * b + 1);
      }
      for (let hq = 0; hq < q.length; hq++) {
        const v = q[hq] as number;
        for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
          const e = outE[k] as number;
          const h = rep(c.head[e] as number);
          const cand = (x[v] as number) + (c.len[e] as number);
          if (cand > (x[h] as number)) x[h] = cand;
          indeg[h] = (indeg[h] as number) - 1;
          if (indeg[h] === 0) q.push(h);
        }
      }
    }
    // The search packs each column that stands as one as one (`tieColumns`); `finish` has made
    // their variables one already (`pinRep`).
    const tied =
      !this.withLabels && this.columns.length > 0 && this.liveColumns((b) => this.has(b));
    if (flow.length > 0 || tied) {
      /** The rules of the lines so far, by the end they start from: the other end, then how far. */
      const extra: Array<number[] | undefined> = [];
      const mark = this.ruleSeen;
      let stamp = 0;
      const st: number[] = [];
      const reach = (a: number, b: number): boolean => {
        stamp = ++this.ruleSeenStamp;
        st.length = 0;
        st.push(a);
        mark[a] = stamp;
        // x is the packing under all the rules so far: what leads to b stands no further right
        const limit = x[b] as number;
        while (st.length > 0) {
          const v = st.pop() as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const h = rep(c.head[outE[k] as number] as number);
            if (h === b) return true;
            if (mark[h] !== stamp) {
              mark[h] = stamp;
              if ((x[h] as number) <= limit) st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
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
      /** Raises what v0 pushes. Returns the steps left of `budget`: below 0 where it ran out. */
      const raise = (v0: number, budget = Number.POSITIVE_INFINITY): number => {
        const st = [v0];
        let left = budget;
        while (st.length > 0) {
          if (--left < 0) return left;
          const v = st.pop() as number;
          const xv = x[v] as number;
          for (let k = start[v] as number; k < (start[v + 1] as number); k++) {
            const e = outE[k] as number;
            const h = rep(c.head[e] as number);
            if ((x[h] as number) < xv + (c.len[e] as number)) {
              x[h] = xv + (c.len[e] as number);
              st.push(h);
            }
          }
          const ex = extra[v];
          if (ex) {
            for (let k = 0; k < ex.length; k += 2) {
              const h = ex[k] as number;
              const cand = xv + (ex[k + 1] as number);
              if ((x[h] as number) < cand) {
                x[h] = cand;
                st.push(h);
              }
            }
          }
        }
        return left;
      };
      if (tied) {
        const pairs: number[] = [];
        for (let i = 0; i < this.columns.length; i++) {
          if (!this.columnLive[i]) continue;
          const vars = (this.columns[i] as Column).vars;
          for (let k = 0; k < vars.length; k += 2) {
            const va = vars[k] as number;
            const vb = vars[k + 1] as number;
            if (!this.has(va >> 1) || !this.has(vb >> 1)) continue;
            pairs.push(va, vb);
            for (const [from, to] of [
              [va, vb],
              [vb, va],
            ] as Array<[number, number]>) {
              const l = extra[from];
              if (l) l.push(to, 0);
              else extra[from] = [to, 0];
            }
          }
        }
        // as `tieColumns`: rules of columns in a circle would be a defect; the box is then
        // packed without its columns, or the error is thrown where the caches are verified
        const before = x.slice();
        let left = 4 * (nv + 1) * (nv + pairs.length + 1);
        for (let k = 0; k < pairs.length && left >= 0; k += 2) {
          const va = pairs[k] as number;
          const vb = pairs[k + 1] as number;
          if ((x[va] as number) < (x[vb] as number)) {
            x[va] = x[vb] as number;
            left = raise(va, left);
          } else if ((x[vb] as number) < (x[va] as number)) {
            x[vb] = x[va] as number;
            left = raise(vb, left);
          }
        }
        if (left < 0) {
          if (this.verifyCaches)
            throw new Error(`the columns of ${m.ids[s] || 'the root'} turn in a circle`);
          x.set(before);
          extra.length = 0;
        }
      }
      let budget = pinRep ? 4 * (nv + 1) * (nv + c.tail.length + 1) : Number.POSITIVE_INFINITY;
      for (const ei of flow) {
        const e = m.edges[ei] as Edge;
        const a = rep(2 * e.u);
        const b = rep(2 * e.v);
        if (a === b) continue;
        // A way from b back to a would mean x[a] >= x[b]; only then it has to be searched for.
        if ((x[b] as number) <= (x[a] as number) && reach(b, a)) continue;
        // a line written one way that leads up ends a pitch to the right
        const step = ahead && e.work && this.rel(e.cu, e.cv) === BELOW ? NW + this.prm.gapFlowX : 0;
        push(2 * e.u, 2 * e.v, step);
        if (!lean) c.soft[c.soft.length - 1] = 1;
        let l = extra[a];
        if (!l) {
          l = [];
          extra[a] = l;
        }
        l.push(b, step);
        if ((x[b] as number) < (x[a] as number) + step) {
          x[b] = (x[a] as number) + step;
          budget = raise(b, budget);
          // Variables made one (`pinRep`: the columns of `finish`) whose rules across turn in a
          // circle would be raised without end: `finish` solves again without the columns.
          if (budget < 0) return { cons: c, x, circle: true };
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
}
