/** What the drawn lines of a finished picture will ask of its reader, told without drawing them. */
import type { Layout } from '../metrics';
import { LONG } from '../routerHook';
import type { Model } from './model';
import { insertionSortIdx, sortIdxByKey } from './order';
import type { FlowParams } from './params';
import * as P from './params';

// Module copies: read as imports in the inner loops, they cost a fifth more where the code runs unbundled,
// as in the tests (see `packing.ts`).
const CY = P.CY;
const NW = P.NW;

/** What the length of lines is counted in, here and on the drawn lines (`RAIL_UNIT`). */
const UNIT = 212;
/** A pitch across. */
const PITCH = NW + 36;
/** How far from the middle of a node a line runs that leads past it. */
const ASIDE = 70;
/** Two lines nearer than this run side by side. */
const BESIDE = 10;

/**
 * What a line pays while its way is chosen. The picture is judged by other weights
 * (`FlowParams.estimate`): those are what the drawing was seen to ask, these make the lines give way
 * to nodes and to one another the way the drawing does.
 */
const CHOOSE = {
  length: 0.16,
  turn: 0.25,
  met: 2,
  crossed: 0.8,
  shared: 0.4,
  beside: 0.5,
  // a zone the line has nothing to do with, gone into and out of again: as much as a crossing, as
  // the drawing leads its rails (`BORDER` in `scene/routeSearch.ts`, twice)
  zone: 0.8,
};

/** How far outside the border of a zone the drawing has a line to lead a rail by (`ZONE_MARGIN` in `scene/routeGrid.ts`). */
const ZONE_MARGIN = 12;

/** The most straight pieces of a way, the most ways a line is given, and the kinds they come in (`Forecast.waysOf`). */
const PIECES = 4;
/** The numbers told of each piece (`Forecast.piece`). */
const SIDES = 4;
const WAYS = 20;
const KINDS = 5;
/** The kind of a way past a zone the line has nothing to do with. */
const ZONES = 3;
/** The kind of a way round a corner, looked at only where the others cost much. */
const ROUND = 4;
/** The turns the ways of each kind have at least. */
const LEAST_TURNS = [0, 2, 2, 2, 3] as const;

/** How `Forecast.common` tells two counts in one number: crossed above these bits, beside in them. */
const SHIFT = 5;
const BESIDES = (1 << SHIFT) - 1;

/** The four headings of a piece, each a bit. */
const RIGHT = 1;
const LEFT = 2;
const DOWN = 4;
const UP = 8;

/** The numbers kept of each box of a picture (`Forecast.place`): whether it has one, its left, top, width and height. */
const BOX = 5;
/**
 * What is counted on a picture (`Forecast.count`): length, turns, nodes met, crossed, beside, flow turns,
 * zones passed, crossings of lines with a common end, and how far the flow leads to the left or up.
 */
const COUNTS = 9;
/** The most numbers kept of the pictures counted before (`Forecast.recall`), some megabytes. */
const KEEP = 1 << 20;

/** The most neighbor way ids kept from the first pass of `count`, to spare laying unchanged lines again. */
const PASS0_CAP = 65536;

/**
 * The forecast for the pictures of one diagram, one after another.
 *
 * The lines are laid one after another, the short ones first, each by the simple way that costs least
 * beside those already laid, and then each once more beside all the others, like the drawing lays its
 * rails. A line ends at the middle of a node's station, or, where it ends at a zone, at the point of
 * the zone's border nearest its other end, where the drawing's rail meets the border. As the drawing
 * does, a line pays for going through a zone that neither of its ends is in as for a crossing, and has
 * ways just outside the border of such a zone to go past it. Counted are their length and turns, the nodes they still meet, how often two without a common
 * end cross and run side by side, and the nodes where the flow turns; and as the drawing counts them
 * (`readingCost`), the zones they go through that neither end is in, the crossings of two with one
 * end in common, and how far the lines of the flow lead to the left or up. The weights of the first
 * are near those that foretold `readingCost` best on 14,000 drawn pictures of 265 diagrams (a crossing
 * weighs more, as moves chosen by the forecast would else pay for shorter lines with crossings); the
 * others weigh what they weigh in the drawing.
 *
 * It only ranks the pictures of one diagram: those that read best by it are drawn, and the drawing
 * decides.
 *
 * It is asked for every picture the last moves finish, so it allocates nothing: the lines are numbers
 * from 0, the short ones first, and their ways numbers from 0 in the order they are looked at, each with
 * its values in the arrays below, filled again for every picture.
 */
class Forecast {
  /** The nodes from top to bottom and from left to right, and the places of each order. */
  private readonly down: Int32Array;
  private readonly downY: Float64Array;
  private readonly downX: Float64Array;
  private readonly across: Int32Array;
  private readonly acrossX: Float64Array;
  private readonly acrossY: Float64Array;
  private nNodes = 0;
  /** The left and top of each box; for a node, the middle of its station is at a fixed distance. */
  private readonly left: Float64Array;
  private readonly top: Float64Array;
  private readonly centerX: Float64Array;
  private readonly centerY: Float64Array;
  private readonly nodeDownLo: Int32Array;
  private readonly nodeDownHi: Int32Array;
  private readonly nodeAcrossLo: Int32Array;
  private readonly nodeAcrossHi: Int32Array;
  private bandsValid = false;

  // The lines: their ends, (ax, ay) to (bx, by), whether they are of the flow, and their ways.
  private readonly u: Int32Array;
  private readonly v: Int32Array;
  private readonly flow: Uint8Array;
  private readonly ax: Float64Array;
  private readonly ay: Float64Array;
  private readonly bx: Float64Array;
  private readonly by: Float64Array;
  private readonly span: Float64Array;
  /** For `setLines`: the lines in the order they are written, as numbers of `m.edges` and how far apart their ends are, and their order by that. */
  private readonly edgeOf: Int32Array;
  private readonly far: Float64Array;
  private readonly order: Int32Array;
  /** The first way of each kind a line has (-1: not looked at yet), and their number. */
  private readonly kindAt: Int32Array;
  private readonly kindSize: Uint8Array;
  /** The way a line is laid by. */
  private readonly laid: Int32Array;
  /**
   * The box around that way, wider by as much as two lines that run side by side stand apart: only
   * ways that come as near can have anything in common. A line not laid yet comes near none.
   */
  private readonly x1: Float64Array;
  private readonly y1: Float64Array;
  private readonly x2: Float64Array;
  private readonly y2: Float64Array;
  /**
   * The active pieces of the lines laid so far that can interact with any way of the line being laid
   * (`nNear` lines), with each neighbor's tight active-piece box, way id, and shared-end flag.
   */
  private readonly nearWay: Int32Array;
  private readonly nearShared: Uint8Array;
  private readonly nearX1: Float64Array;
  private readonly nearY1: Float64Array;
  private readonly nearX2: Float64Array;
  private readonly nearY2: Float64Array;
  private readonly nearFrom: Int32Array;
  private readonly nearTo: Int32Array;
  private readonly nearPiece: Float64Array;
  private nNear = 0;
  /** The active neighbor way ids of each line in the first pass of `count` (-1 where not kept). */
  private readonly pass0Start: Int32Array;
  private readonly pass0Len: Int32Array;
  private readonly pass0Ways: Int32Array;
  private pass0Used = 0;

  // The ways: what their length and turns cost, the nodes they meet (-1 until they are counted), and
  // the box around them.
  private nWays = 0;
  private readonly cost: Float64Array;
  private readonly length: Float64Array;
  private readonly met: Int32Array;
  private readonly wx1: Float64Array;
  private readonly wy1: Float64Array;
  private readonly wx2: Float64Array;
  private readonly wy2: Float64Array;
  /** The headings a way leaves by and arrives by. */
  private readonly leaves: Uint8Array;
  private readonly arrives: Uint8Array;
  private readonly pieces: Uint8Array;
  /**
   * Piece k of way w, at `SIDES * (PIECES * w + k)`: whether it is level (1) or not (0), where it lies,
   * and from where to where. Side by side, as they are read together.
   */
  private readonly piece: Float64Array;
  /** The ways of one kind of a line, those that cost least first: numbers of ways. */
  private readonly inOrder: Int32Array;
  /** The corners of the way being added (`add`). */
  private readonly corners = new Float64Array(2 * PIECES);

  /** For each node, the headings lines of the flow come in by, and those they lead on by. */
  private readonly comesIn: Uint8Array;
  private readonly leadsOn: Uint8Array;

  /**
   * The zones (groups), and for each box and zone whether the box is in it (`inZone`, the box's row of
   * `zones.length`): a line has to do with the zones around either of its ends, and no other.
   */
  private readonly zones: Int32Array;
  private readonly inZone: Uint8Array;
  /** Where each zone stands in the picture asked of now, and whether it is in it. */
  private readonly zx1: Float64Array;
  private readonly zy1: Float64Array;
  private readonly zx2: Float64Array;
  private readonly zy2: Float64Array;
  private readonly zHas: Uint8Array;
  /** The zones a way runs through that its line has nothing to do with (-1 until they are counted). */
  private readonly zoned: Int32Array;
  /**
   * The box no way of a line leads out of (`reachOf`): its ends and `ASIDE`, and past the zones in the way; and
   * the zones that reach into it and that neither of its ends is in, from `reachAt` of `reachZones`,
   * `reachSize` of them: the only ones a way of the line can run through (`zonesNear`).
   */
  private readonly reachX1: Float64Array;
  private readonly reachY1: Float64Array;
  private readonly reachX2: Float64Array;
  private readonly reachY2: Float64Array;
  private readonly reachAt: Int32Array;
  private readonly reachSize: Int32Array;
  private readonly reachZones: Int32Array;
  private reachUsed = 0;
  /** The line whose ways are being looked at (`lay`). */
  private line = 0;

  /**
   * Where the boxes of the picture asked of now stand, `BOX` numbers each (all 0 for a box it does not
   * have), and the same as bits, to know it again. That is all `count` reads of a picture.
   */
  private readonly place: Float64Array;
  private readonly bits: Int32Array;
  /** Where the ends of each line are, as `setLines` finds them before it orders the lines. */
  private readonly endAx: Float64Array;
  private readonly endAy: Float64Array;
  private readonly endBx: Float64Array;
  private readonly endBy: Float64Array;
  /** What `onBorder` finds. */
  private borderX = 0;
  private borderY = 0;

  // The pictures counted before. Many pictures the search finishes stand exactly as one it finished
  // before; what was counted on that one is taken again, as counting the same numbers again gives the
  // same counts. Kept are where its boxes stood (`place`, as bits) and its counts; one kept picture
  // after another with the same hash of its place (`chain`, -1 ends it), the last first (`last`).
  private keptBits: Int32Array = new Int32Array(0);
  private keptCounts: Float64Array = new Float64Array(0);
  private chain: Int32Array = new Int32Array(0);
  private nKept = 0;
  private readonly last = new Map<number, number>();
  /** The kept picture asked of now: its counts are at `COUNTS * entry` of `keptCounts`. */
  private entry = 0;
  /** Optional per-box blame & beside counts filled when `wantBlame` is enabled. */
  private readonly boxBlame: Float64Array;
  private readonly boxBeside: Int32Array;
  private wantBlame = false;

  constructor(
    private readonly m: Model,
    private readonly passes = 2,
  ) {
    const { n } = m;
    const lines = Math.max(1, m.edges.length);
    const zones: number[] = [];
    for (let b = 1; b < n; b++) if (m.isGroup[b]) zones.push(b);
    this.zones = Int32Array.from(zones);
    const nz = zones.length;
    this.inZone = new Uint8Array(n * nz);
    for (let b = 1; b < n; b++) {
      for (let x = b; x > 0; x = m.parent[x] as number) {
        const z = zones.indexOf(x);
        if (z >= 0) this.inZone[b * nz + z] = 1;
      }
    }
    this.zx1 = new Float64Array(nz);
    this.zy1 = new Float64Array(nz);
    this.zx2 = new Float64Array(nz);
    this.zy2 = new Float64Array(nz);
    this.zHas = new Uint8Array(nz);
    // a line has at most four ways past each zone besides the others
    const ways = (WAYS + 4 * nz) * lines;
    const boxes = (): Float64Array => new Float64Array(n);
    const perLine = (): Float64Array => new Float64Array(lines);
    const perWay = (): Float64Array => new Float64Array(ways);
    this.down = new Int32Array(n);
    this.downY = boxes();
    this.downX = boxes();
    this.across = new Int32Array(n);
    this.acrossX = boxes();
    this.acrossY = boxes();
    this.left = boxes();
    this.top = boxes();
    this.centerX = boxes();
    this.centerY = boxes();
    this.nodeDownLo = new Int32Array(n);
    this.nodeDownHi = new Int32Array(n);
    this.nodeAcrossLo = new Int32Array(n);
    this.nodeAcrossHi = new Int32Array(n);
    this.u = new Int32Array(lines);
    this.v = new Int32Array(lines);
    this.flow = new Uint8Array(lines);
    this.ax = perLine();
    this.ay = perLine();
    this.bx = perLine();
    this.by = perLine();
    this.span = perLine();
    this.edgeOf = new Int32Array(lines);
    this.far = perLine();
    this.endAx = perLine();
    this.endAy = perLine();
    this.endBx = perLine();
    this.endBy = perLine();
    this.order = new Int32Array(lines);
    this.kindAt = new Int32Array(KINDS * lines);
    this.kindSize = new Uint8Array(KINDS * lines);
    this.laid = new Int32Array(lines);
    this.x1 = perLine();
    this.y1 = perLine();
    this.x2 = perLine();
    this.y2 = perLine();
    this.nearWay = new Int32Array(lines);
    this.nearShared = new Uint8Array(lines);
    this.nearX1 = perLine();
    this.nearY1 = perLine();
    this.nearX2 = perLine();
    this.nearY2 = perLine();
    this.nearFrom = new Int32Array(lines);
    this.nearTo = new Int32Array(lines);
    this.nearPiece = new Float64Array(SIDES * PIECES * lines);
    this.pass0Start = new Int32Array(lines);
    this.pass0Len = new Int32Array(lines);
    this.pass0Ways = new Int32Array(
      Math.min(PASS0_CAP, Math.max(1, Math.floor((lines * (lines - 1)) / 2))),
    );
    this.cost = perWay();
    this.length = perWay();
    this.met = new Int32Array(ways);
    this.zoned = new Int32Array(ways);
    this.reachX1 = perLine();
    this.reachY1 = perLine();
    this.reachX2 = perLine();
    this.reachY2 = perLine();
    this.reachAt = new Int32Array(lines);
    this.reachSize = new Int32Array(lines);
    this.reachZones = new Int32Array(lines * nz);
    this.wx1 = perWay();
    this.wy1 = perWay();
    this.wx2 = perWay();
    this.wy2 = perWay();
    this.leaves = new Uint8Array(ways);
    this.arrives = new Uint8Array(ways);
    this.pieces = new Uint8Array(ways);
    this.piece = new Float64Array(SIDES * PIECES * ways);
    this.inOrder = new Int32Array(ways);
    this.comesIn = new Uint8Array(n);
    this.leadsOn = new Uint8Array(n);
    this.place = new Float64Array(BOX * n);
    this.bits = new Int32Array(this.place.buffer);
    this.boxBlame = new Float64Array(n);
    this.boxBeside = new Int32Array(n);
  }

  /** What the drawn lines of `layout` are foretold to ask, plus per-box blame & beside counts. */
  asksWithBlame(
    layout: Layout,
    w: FlowParams['estimate'],
  ): { asks: number; blame: Float64Array; beside: Int32Array } {
    this.setPlace(layout);
    this.wantBlame = true;
    this.boxBlame.fill(0);
    this.boxBeside.fill(0);
    // Compute directly into entry 0 without polluting recall cache if already cached
    const prevEntry = this.entry;
    this.entry = this.nKept;
    if (this.entry >= this.chain.length) {
      // Ensure room exists via normal recall path first
      this.wantBlame = false;
      const asks = this.asks(layout, w);
      this.wantBlame = true;
      this.count();
      this.wantBlame = false;
      return { asks, blame: this.boxBlame.slice(), beside: this.boxBeside.slice() };
    }
    this.count();
    this.wantBlame = false;
    const c = this.keptCounts;
    const at = COUNTS * this.entry;
    const asks =
      (w.length * (c[at] as number)) / UNIT +
      w.turn * (c[at + 1] as number) +
      w.met * (c[at + 2] as number) +
      w.crossed * (c[at + 3] as number) +
      w.beside * (c[at + 4] as number) +
      w.flowTurn * (c[at + 5] as number) +
      w.zones * (c[at + 6] as number) +
      w.shared * (c[at + 7] as number) +
      (w.against * (c[at + 8] as number)) / UNIT;
    this.entry = prevEntry;
    return { asks, blame: this.boxBlame.slice(), beside: this.boxBeside.slice() };
  }

  /** What the drawn lines of `layout` are foretold to ask. */
  asks(layout: Layout, w: FlowParams['estimate']): number {
    const hash = this.setPlace(layout);
    if (!this.recall(hash)) {
      this.count();
      this.keep(hash);
    }
    const c = this.keptCounts;
    const at = COUNTS * this.entry;
    return (
      (w.length * (c[at] as number)) / UNIT +
      w.turn * (c[at + 1] as number) +
      w.met * (c[at + 2] as number) +
      w.crossed * (c[at + 3] as number) +
      w.beside * (c[at + 4] as number) +
      w.flowTurn * (c[at + 5] as number) +
      w.zones * (c[at + 6] as number) +
      w.shared * (c[at + 7] as number) +
      (w.against * (c[at + 8] as number)) / UNIT
    );
  }

  /** Notes where the boxes of `layout` stand (`place`); returns a hash of it. */
  private setPlace(layout: Layout): number {
    const { m, place, bits } = this;
    for (let b = 0; b < m.n; b++) {
      const r = (m.isGroup[b] ? layout.groups : layout.nodes)[m.ids[b] as string];
      const k = BOX * b;
      if (r) {
        place[k] = 1;
        place[k + 1] = r.x;
        place[k + 2] = r.y;
        place[k + 3] = r.width;
        place[k + 4] = r.height;
      } else place.fill(0, k, k + BOX);
    }
    let h = 0;
    for (let k = 0; k < bits.length; k++) {
      h = Math.imul(h ^ (bits[k] as number), 0x9e3779b1);
      h ^= h >>> 15;
    }
    // 30 bits: a small integer, which a `Map` keeps without a box
    return h & 0x3fffffff;
  }

  /**
   * Finds a picture counted before that stood exactly as the one in `place` and points `entry` to it;
   * else points `entry` to where this one is to be counted and kept, and returns false.
   */
  private recall(hash: number): boolean {
    const { bits } = this;
    const size = bits.length;
    for (let e = this.last.get(hash) ?? -1; e >= 0; e = this.chain[e] as number) {
      const kept = this.keptBits;
      let k = 0;
      const from = size * e;
      while (k < size && kept[from + k] === bits[k]) k++;
      if (k === size) {
        this.entry = e;
        return true;
      }
    }
    if ((this.nKept + 1) * size > KEEP) {
      // full: those counted so far are let go, and the pictures to come kept instead
      this.nKept = 0;
      this.last.clear();
    }
    const e = this.nKept;
    if (e >= this.chain.length) {
      const room = Math.min(
        Math.max(64, 2 * this.chain.length),
        Math.max(1, Math.floor(KEEP / size)),
      );
      const keptBits = new Int32Array(room * size);
      keptBits.set(this.keptBits);
      this.keptBits = keptBits;
      const keptCounts = new Float64Array(room * COUNTS);
      keptCounts.set(this.keptCounts);
      this.keptCounts = keptCounts;
      const chain = new Int32Array(room);
      chain.set(this.chain);
      this.chain = chain;
    }
    this.entry = e;
    return false;
  }

  /** Keeps the picture in `place`, counted at `entry`, to be known again. */
  private keep(hash: number): void {
    const e = this.nKept++;
    this.keptBits.set(this.bits, this.bits.length * e);
    this.chain[e] = this.last.get(hash) ?? -1;
    this.last.set(hash, e);
  }

  /** Counts what the drawn lines of the picture in `place` will ask, into the counts of `entry`. */
  private count(): void {
    this.setNodes();
    this.setZones();
    const lines = this.setLines();
    let length = 0;
    this.pass0Used = 0;
    this.reachUsed = 0;
    for (let pass = 0; pass < this.passes; pass++)
      for (let i = 0; i < lines; i++) this.lay(i, lines, pass);

    const { laid, comesIn, leadsOn, x1, y1, x2, y2, piece } = this;
    let turns = 0;
    let meets = 0;
    let crossed = 0;
    let beside = 0;
    let zonesPassed = 0;
    let sharedCrossed = 0;
    let against = 0;
    for (let i = 0; i < lines; i++) {
      const way = laid[i] as number;
      const u = this.u[i] as number;
      const v = this.v[i] as number;
      const run = this.length[way] as number;
      // each unit beyond `LONG` counts three times, as on the drawn lines (`readingCost`)
      length += run + 2 * Math.max(0, run - LONG * UNIT);
      const turned = (this.pieces[way] as number) - 1;
      // a turn beyond the second counts twice, as on the drawn lines (`RailMeasure.railWinds`)
      turns += turned + Math.max(0, turned - 2);
      const metHere = this.met[way] as number;
      meets += metHere;
      if ((this.zoned[way] as number) < 0) this.zoned[way] = this.zonesOf(way, u, v);
      const zHere = this.zoned[way] as number;
      zonesPassed += zHere;
      if (this.wantBlame) {
        const eb =
          0.5 * metHere +
          1.0 * zHere +
          0.3 * Math.max(0, turned - 1) +
          (run > LONG * UNIT ? (0.3 * (run - LONG * UNIT)) / UNIT : 0);
        if (eb > 0) {
          this.boxBlame[u] = (this.boxBlame[u] as number) + eb;
          this.boxBlame[v] = (this.boxBlame[v] as number) + eb;
        }
      }
      if (this.flow[i]) {
        leadsOn[u] = (leadsOn[u] as number) | (this.leaves[way] as number);
        comesIn[v] = (comesIn[v] as number) | (this.arrives[way] as number);
        // how far it leads to the left or up, from its start on
        let x = this.ax[i] as number;
        let y = this.ay[i] as number;
        for (let k = 0; k < (this.pieces[way] as number); k++) {
          const p = SIDES * (PIECES * way + k);
          const lo = piece[p + 2] as number;
          const hi = piece[p + 3] as number;
          if (piece[p] === 1) {
            const nx = x === lo ? hi : lo;
            if (nx < x) against += x - nx;
            x = nx;
          } else {
            const ny = y === lo ? hi : lo;
            if (ny < y) against += y - ny;
            y = ny;
          }
        }
      }
      const left = this.wx1[way] as number;
      const top = this.wy1[way] as number;
      const right = this.wx2[way] as number;
      const bottom = this.wy2[way] as number;
      for (let j = i + 1; j < lines; j++) {
        if ((x1[j] as number) >= right || (x2[j] as number) <= left) continue;
        if ((y1[j] as number) >= bottom || (y2[j] as number) <= top) continue;
        const uj = this.u[j] as number;
        const vj = this.v[j] as number;
        const ends = (u === uj || u === vj ? 1 : 0) + (v === uj || v === vj ? 1 : 0);
        // two lines between the same two nodes are drawn as one
        if (ends === 2) continue;
        const common = this.common(
          SIDES * PIECES * way,
          SIDES * (PIECES * way + (this.pieces[way] as number)),
          laid[j] as number,
          x1[j] as number,
          y1[j] as number,
          x2[j] as number,
          y2[j] as number,
        );
        if (ends === 1) {
          const sh = common >> SHIFT;
          sharedCrossed += sh;
          if (this.wantBlame && sh > 0) {
            const sb = 0.3 * sh;
            this.boxBlame[u] = (this.boxBlame[u] as number) + sb;
            this.boxBlame[v] = (this.boxBlame[v] as number) + sb;
            this.boxBlame[uj] = (this.boxBlame[uj] as number) + sb;
            this.boxBlame[vj] = (this.boxBlame[vj] as number) + sb;
          }
          continue;
        }
        const cr = common >> SHIFT;
        const bs = common & BESIDES;
        crossed += cr;
        beside += bs;
        if (this.wantBlame && (cr > 0 || bs > 0)) {
          const pb = 0.55 * cr + 0.4 * bs;
          this.boxBlame[u] = (this.boxBlame[u] as number) + pb;
          this.boxBlame[v] = (this.boxBlame[v] as number) + pb;
          this.boxBlame[uj] = (this.boxBlame[uj] as number) + pb;
          this.boxBlame[vj] = (this.boxBlame[vj] as number) + pb;
          if (bs > 0) {
            this.boxBeside[u] = (this.boxBeside[u] as number) + bs;
            this.boxBeside[v] = (this.boxBeside[v] as number) + bs;
            this.boxBeside[uj] = (this.boxBeside[uj] as number) + bs;
            this.boxBeside[vj] = (this.boxBeside[vj] as number) + bs;
          }
        }
      }
    }
    let flowTurns = 0;
    for (let i = 0; i < this.nNodes; i++) {
      const b = this.down[i] as number;
      const inward = comesIn[b] as number;
      const onward = leadsOn[b] as number;
      if (inward && onward && (inward & onward) === 0) flowTurns++;
      comesIn[b] = 0;
      leadsOn[b] = 0;
    }
    const c = this.keptCounts;
    const at = COUNTS * this.entry;
    c[at] = length;
    c[at + 1] = turns;
    c[at + 2] = meets;
    c[at + 3] = crossed;
    c[at + 4] = beside;
    c[at + 5] = flowTurns;
    c[at + 6] = zonesPassed;
    c[at + 7] = sharedCrossed;
    c[at + 8] = against;
  }

  /** Notes where the zones stand. */
  private setZones(): void {
    const { zones, place, zx1, zy1, zx2, zy2, zHas } = this;
    for (let z = 0; z < zones.length; z++) {
      const k = BOX * (zones[z] as number);
      zHas[z] = place[k] ? 1 : 0;
      zx1[z] = place[k + 1] as number;
      zy1[z] = place[k + 2] as number;
      zx2[z] = (place[k + 1] as number) + (place[k + 3] as number);
      zy2[z] = (place[k + 2] as number) + (place[k + 4] as number);
    }
  }

  /**
   * Notes the box no way of line i leads out of, and the zones that reach into it that neither of its ends
   * is in. A way leads no further than `ASIDE` past the ends of its line, or, past a zone in the way, as far as
   * just outside its border (`waysOf`).
   */
  private reachOf(i: number): void {
    const { zones, inZone, zx1, zy1, zx2, zy2, zHas, reachZones } = this;
    const nz = zones.length;
    const ax = this.ax[i] as number;
    const ay = this.ay[i] as number;
    const bx = this.bx[i] as number;
    const by = this.by[i] as number;
    const ui = (this.u[i] as number) * nz;
    const vi = (this.v[i] as number) * nz;
    const l0 = Math.min(ax, bx) - ASIDE;
    const r0 = Math.max(ax, bx) + ASIDE;
    const t0 = Math.min(ay, by) - ASIDE;
    const b0 = Math.max(ay, by) + ASIDE;
    let left = l0;
    let right = r0;
    let top = t0;
    let bottom = b0;
    const at = this.reachUsed;
    let n = at;
    // the zones neither end is in, first all of them; those in the way widen the box
    for (let z = 0; z < nz; z++) {
      if (!zHas[z] || inZone[ui + z] || inZone[vi + z]) continue;
      reachZones[n++] = z;
      const zl = zx1[z] as number;
      const zt = zy1[z] as number;
      const zr = zx2[z] as number;
      const zb = zy2[z] as number;
      if (zr <= l0 || zl >= r0 || zb <= t0 || zt >= b0) continue;
      left = Math.min(left, zl - ZONE_MARGIN - 1);
      right = Math.max(right, zr + ZONE_MARGIN + 1);
      top = Math.min(top, zt - ZONE_MARGIN - 1);
      bottom = Math.max(bottom, zb + ZONE_MARGIN + 1);
    }
    // then only those that reach into the box
    let kept = at;
    for (let k = at; k < n; k++) {
      const z = reachZones[k] as number;
      if (
        (zx2[z] as number) <= left ||
        (zx1[z] as number) >= right ||
        (zy2[z] as number) <= top ||
        (zy1[z] as number) >= bottom
      )
        continue;
      reachZones[kept++] = z;
    }
    this.reachX1[i] = left;
    this.reachY1[i] = top;
    this.reachX2[i] = right;
    this.reachY2[i] = bottom;
    this.reachAt[i] = at;
    this.reachSize[i] = kept - at;
    this.reachUsed = kept;
  }

  /** `zonesOf` for a way of the line being laid (`line`): over the zones that reach into its box alone. */
  private zonesNear(way: number): number {
    const { zx1, zy1, zx2, zy2, piece, reachZones } = this;
    const from = this.reachAt[this.line] as number;
    const to = from + (this.reachSize[this.line] as number);
    if (from === to) return 0;
    const wx1 = this.wx1[way] as number;
    const wy1 = this.wy1[way] as number;
    const wx2 = this.wx2[way] as number;
    const wy2 = this.wy2[way] as number;
    const start = SIDES * PIECES * way;
    const end = start + SIDES * (this.pieces[way] as number);
    let n = 0;
    for (let c = from; c < to; c++) {
      const z = reachZones[c] as number;
      const left = zx1[z] as number;
      const right = zx2[z] as number;
      if (wx2 <= left || wx1 >= right) continue;
      const top = zy1[z] as number;
      const bottom = zy2[z] as number;
      if (wy2 <= top || wy1 >= bottom) continue;
      for (let k = start; k < end; k += SIDES) {
        const at = piece[k + 1] as number;
        const lo = piece[k + 2] as number;
        const hi = piece[k + 3] as number;
        const through =
          piece[k] === 1
            ? at > top && at < bottom && hi > left && lo < right
            : at > left && at < right && hi > top && lo < bottom;
        if (through) {
          n++;
          break;
        }
      }
    }
    return n;
  }

  /** How many zones that neither u nor v is in a way runs through, as the drawing counts them. */
  private zonesOf(way: number, u: number, v: number): number {
    const { zones, inZone, zx1, zy1, zx2, zy2, zHas, piece } = this;
    const nz = zones.length;
    const end = SIDES * (PIECES * way + (this.pieces[way] as number));
    let n = 0;
    for (let z = 0; z < nz; z++) {
      if (!zHas[z] || inZone[u * nz + z] || inZone[v * nz + z]) continue;
      const left = zx1[z] as number;
      const top = zy1[z] as number;
      const right = zx2[z] as number;
      const bottom = zy2[z] as number;
      if ((this.wx2[way] as number) <= left || (this.wx1[way] as number) >= right) continue;
      if ((this.wy2[way] as number) <= top || (this.wy1[way] as number) >= bottom) continue;
      for (let k = SIDES * PIECES * way; k < end; k += SIDES) {
        const at = piece[k + 1] as number;
        const lo = piece[k + 2] as number;
        const hi = piece[k + 3] as number;
        const through =
          piece[k] === 1
            ? at > top && at < bottom && hi > left && lo < right
            : at > left && at < right && hi > top && lo < bottom;
        if (through) {
          n++;
          break;
        }
      }
    }
    return n;
  }

  /** Notes where the nodes stand, in both orders, and the stretches of each order around their stations. */
  private setNodes(): void {
    const {
      m,
      place,
      left,
      top,
      centerX,
      centerY,
      down,
      downX,
      downY,
      across,
      acrossX,
      acrossY,
      nodeDownLo,
      nodeDownHi,
      nodeAcrossLo,
      nodeAcrossHi,
    } = this;
    let n = 0;
    for (let b = 1; b < m.n; b++) {
      const k = BOX * b;
      if (m.isGroup[b] || !place[k]) continue;
      const px = place[k + 1] as number;
      const py = place[k + 2] as number;
      const pw = place[k + 3] as number;
      left[b] = px + (pw - NW) / 2;
      top[b] = py;
      centerX[b] = px + pw / 2;
      centerY[b] = py + CY;
      down[n] = b;
      across[n++] = b;
    }
    sortIdxByKey(down, n, top);
    sortIdxByKey(across, n, left);
    for (let i = 0; i < n; i++) {
      const d = down[i] as number;
      const a = across[i] as number;
      downY[i] = top[d] as number;
      downX[i] = left[d] as number;
      acrossX[i] = left[a] as number;
      acrossY[i] = top[a] as number;
    }
    this.nNodes = n;
    let valid = true;
    let loY = 0;
    let hiY = 0;
    let prevCY = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < n; i++) {
      const d = down[i] as number;
      const cy = centerY[d] as number;
      if (!(cy >= prevCY)) {
        valid = false;
        break;
      }
      if (cy !== prevCY) {
        prevCY = cy;
        const yFrom = cy - CY - 44;
        const yTo = cy - CY + 44;
        while (loY < n && (downY[loY] as number) <= yFrom) loY++;
        while (hiY < n && (downY[hiY] as number) < yTo) hiY++;
      }
      nodeDownLo[d] = loY;
      nodeDownHi[d] = hiY;
    }
    if (valid) {
      let loX = 0;
      let hiX = 0;
      let prevCX = Number.NEGATIVE_INFINITY;
      for (let i = 0; i < n; i++) {
        const a = across[i] as number;
        const cx = centerX[a] as number;
        if (!(cx >= prevCX)) {
          valid = false;
          break;
        }
        if (cx !== prevCX) {
          prevCX = cx;
          const xFrom = cx - NW / 2 - 40;
          const xTo = cx - NW / 2 + 40;
          while (loX < n && (acrossX[loX] as number) <= xFrom) loX++;
          while (hiX < n && (acrossX[hiX] as number) < xTo) hiX++;
        }
        nodeAcrossLo[a] = loX;
        nodeAcrossHi[a] = hiX;
      }
    }
    this.bandsValid = valid;
  }

  /**
   * Notes the lines, between nodes or zones, the short ones first, none of them laid yet; returns their
   * number. A line that ends at a group ends on its border (`onBorder`).
   */
  private setLines(): number {
    const { m, place, span, edgeOf, order, far, endAx, endAy, endBx, endBy } = this;
    let lines = 0;
    let unordered = false;
    for (let ei = 0; ei < m.edges.length; ei++) {
      const { u, v } = m.edges[ei] as Model['edges'][number];
      const a = BOX * u;
      const b = BOX * v;
      if (!place[a] || !place[b]) continue;
      // A line ends at the middle of a node's station, or on the border of a zone, where the drawing
      // ends its rail: at the point of the border nearest the other end.
      let ax = (place[a + 1] as number) + (place[a + 3] as number) / 2;
      let ay = m.isGroup[u]
        ? (place[a + 2] as number) + (place[a + 4] as number) / 2
        : (place[a + 2] as number) + CY;
      let bx = (place[b + 1] as number) + (place[b + 3] as number) / 2;
      let by = m.isGroup[v]
        ? (place[b + 2] as number) + (place[b + 4] as number) / 2
        : (place[b + 2] as number) + CY;
      if (m.isGroup[u]) {
        this.onBorder(a, bx, by);
        ax = this.borderX;
        ay = this.borderY;
      }
      if (m.isGroup[v]) {
        this.onBorder(b, ax, ay);
        bx = this.borderX;
        by = this.borderY;
      }
      const apart = Math.abs(ax - bx) + Math.abs(ay - by);
      if (Number.isNaN(apart)) unordered = true;
      edgeOf[lines] = ei;
      far[lines] = apart;
      order[lines] = lines;
      endAx[lines] = ax;
      endAy[lines] = ay;
      endBx[lines] = bx;
      endBy[lines] = by;
      lines++;
    }
    // The short ones first, as long ones in the order they are written: a stable sort, the same as
    // `Array.prototype.sort` gives, which is taken where a NaN, as long as any, would leave it free.
    if (unordered) {
      const sorted = Array.from(order.subarray(0, lines)).sort(
        (i, j) => (far[i] as number) - (far[j] as number),
      );
      order.set(sorted);
    } else insertionSortIdx(order, lines, far);
    for (let i = 0; i < lines; i++) {
      const at = order[i] as number;
      const { u, v, kind } = m.edges[edgeOf[at] as number] as Model['edges'][number];
      this.u[i] = u;
      this.v[i] = v;
      this.flow[i] = kind === 0 ? 1 : 0;
      this.ax[i] = endAx[at] as number;
      this.ay[i] = endAy[at] as number;
      this.bx[i] = endBx[at] as number;
      this.by[i] = endBy[at] as number;
      span[i] = far[at] as number;
      this.x1[i] = Number.POSITIVE_INFINITY;
    }
    this.laid.fill(-1, 0, lines);
    this.kindAt.fill(-1, 0, KINDS * lines);
    this.nWays = 0;
    return lines;
  }

  /** Where the border of the zone whose numbers start at `k` of `place` is nearest to (x, y): `borderX`, `borderY`. */
  private onBorder(k: number, x: number, y: number): void {
    const { place } = this;
    const left = place[k + 1] as number;
    const top = place[k + 2] as number;
    const right = left + (place[k + 3] as number);
    const bottom = top + (place[k + 4] as number);
    if (x <= left || x >= right || y <= top || y >= bottom) {
      this.borderX = Math.min(Math.max(x, left), right);
      this.borderY = Math.min(Math.max(y, top), bottom);
      return;
    }
    // from inside, the nearest side
    const toLeft = x - left;
    const toRight = right - x;
    const toTop = y - top;
    const toBottom = bottom - y;
    const least = Math.min(toLeft, toRight, toTop, toBottom);
    this.borderX = least === toLeft ? left : least === toRight ? right : x;
    this.borderY = least === toTop ? top : least === toBottom ? bottom : y;
  }

  /** Adds a way from (ax, ay) on through its n corners (x, y, x, y, …; up to `PIECES`). */
  private add(
    ax: number,
    ay: number,
    n: number,
    x0: number,
    y0: number,
    x1 = 0,
    y1 = 0,
    x2 = 0,
    y2 = 0,
    x3 = 0,
    y3 = 0,
  ): void {
    const { corners } = this;
    corners[0] = x0;
    corners[1] = y0;
    corners[2] = x1;
    corners[3] = y1;
    corners[4] = x2;
    corners[5] = y2;
    corners[6] = x3;
    corners[7] = y3;
    this.through(ax, ay, n);
  }

  /** Adds a way from (ax, ay) on through the first n of `corners`. */
  private through(ax: number, ay: number, n: number): void {
    const { piece, corners } = this;
    const way = this.nWays++;
    let x = ax;
    let y = ay;
    let length = 0;
    let x1 = ax;
    let y1 = ay;
    let x2 = ax;
    let y2 = ay;
    for (let k = 0; k < n; k++) {
      const nx = corners[2 * k] as number;
      const ny = corners[2 * k + 1] as number;
      const p = SIDES * (PIECES * way + k);
      const isLevel = y === ny;
      piece[p] = isLevel ? 1 : 0;
      piece[p + 1] = isLevel ? y : x;
      piece[p + 2] = isLevel ? Math.min(x, nx) : Math.min(y, ny);
      piece[p + 3] = isLevel ? Math.max(x, nx) : Math.max(y, ny);
      length += Math.abs(nx - x) + Math.abs(ny - y);
      const heading = isLevel ? (x < nx ? RIGHT : LEFT) : y < ny ? DOWN : UP;
      if (k === 0) this.leaves[way] = heading;
      this.arrives[way] = heading;
      x = nx;
      y = ny;
      x1 = Math.min(x1, x);
      y1 = Math.min(y1, y);
      x2 = Math.max(x2, x);
      y2 = Math.max(y2, y);
    }
    this.pieces[way] = n;
    this.length[way] = length;
    this.cost[way] = (CHOOSE.length * length) / UNIT + CHOOSE.turn * (n - 1);
    this.met[way] = -1;
    this.zoned[way] = -1;
    this.wx1[way] = x1;
    this.wy1[way] = y1;
    this.wx2[way] = x2;
    this.wy2[way] = y2;
  }

  /**
   * The ways of line i of one kind, as a stretch of `inOrder`, those that cost least first: 0 straight, or
   * with one turn; 1 with two turns, between its ends; 2 beside both its ends; 3 round a corner, above
   * or below one of its ends and on a side of the other. Each way of a kind costs more than any of the
   * kinds before, 3 apart.
   */
  private waysOf(i: number, kind: number): void {
    const ax = this.ax[i] as number;
    const ay = this.ay[i] as number;
    const bx = this.bx[i] as number;
    const by = this.by[i] as number;
    const dx = Math.abs(bx - ax);
    const dy = Math.abs(by - ay);
    const first = this.nWays;
    if (kind === 0) {
      if (dy <= 4) this.add(ax, ay, 1, bx, ay);
      else if (dx <= 4) this.add(ax, ay, 1, ax, by);
      else {
        this.add(ax, ay, 2, bx, ay, bx, by);
        this.add(ax, ay, 2, ax, by, bx, by);
      }
    } else if (kind === 1 && dy > 4 && dx > 4) {
      // Where there is room between the ends, there is also a way just past either of them.
      this.overX(i, (ax + bx) / 2);
      if (dx > PITCH + 48) {
        const past = Math.sign(bx - ax) * ASIDE;
        this.overX(i, ax + past);
        this.overX(i, bx - past);
      }
      this.overY(i, (ay + by) / 2);
      if (dy > 260) {
        const past = Math.sign(by - ay) * ASIDE;
        this.overY(i, ay + past);
        this.overY(i, by - past);
      }
    } else if (kind === 2) {
      if (dx > 4) {
        this.overY(i, Math.min(ay, by) - ASIDE);
        this.overY(i, Math.max(ay, by) + ASIDE);
      }
      if (dy > 4) {
        this.overX(i, Math.min(ax, bx) - ASIDE);
        this.overX(i, Math.max(ax, bx) + ASIDE);
      }
    } else if (kind === ZONES) {
      // Past each zone in the way that the line has nothing to do with, just outside its border, as
      // the drawing has a line there to lead a rail by.
      const { zones, inZone, zx1, zy1, zx2, zy2, zHas } = this;
      const nz = zones.length;
      const u = this.u[i] as number;
      const v = this.v[i] as number;
      const left = Math.min(ax, bx) - ASIDE;
      const right = Math.max(ax, bx) + ASIDE;
      const top = Math.min(ay, by) - ASIDE;
      const bottom = Math.max(ay, by) + ASIDE;
      for (let z = 0; z < nz; z++) {
        if (!zHas[z] || inZone[u * nz + z] || inZone[v * nz + z]) continue;
        const zl = zx1[z] as number;
        const zt = zy1[z] as number;
        const zr = zx2[z] as number;
        const zb = zy2[z] as number;
        if (zr <= left || zl >= right || zb <= top || zt >= bottom) continue;
        if (dy > 4) {
          this.overX(i, zl - ZONE_MARGIN);
          this.overX(i, zr + ZONE_MARGIN);
        }
        if (dx > 4) {
          this.overY(i, zt - ZONE_MARGIN);
          this.overY(i, zb + ZONE_MARGIN);
        }
      }
    } else if (kind === ROUND) {
      // x and y are -ASIDE, then ASIDE
      for (let x = -ASIDE; x <= ASIDE; x += 2 * ASIDE) {
        for (let y = -ASIDE; y <= ASIDE; y += 2 * ASIDE) {
          this.add(ax, ay, 4, ax, ay + y, bx + x, ay + y, bx + x, by, bx, by);
          this.add(ax, ay, 4, ax + x, ay, ax + x, by + y, bx, by + y, bx, by);
        }
      }
    }
    const { inOrder, cost } = this;
    for (let way = first; way < this.nWays; way++) {
      let k = way;
      for (; k > first && (cost[inOrder[k - 1] as number] as number) > (cost[way] as number); k--)
        inOrder[k] = inOrder[k - 1] as number;
      inOrder[k] = way;
    }
    this.kindAt[KINDS * i + kind] = first;
    this.kindSize[KINDS * i + kind] = this.nWays - first;
  }

  /** Adds the way of line i that leads level at y between the columns of its ends. */
  private overY(i: number, y: number): void {
    const ax = this.ax[i] as number;
    const bx = this.bx[i] as number;
    this.add(ax, this.ay[i] as number, 3, ax, y, bx, y, bx, this.by[i] as number);
  }

  /** Adds the way of line i that leads up or down at x between the rows of its ends. */
  private overX(i: number, x: number): void {
    const ay = this.ay[i] as number;
    const by = this.by[i] as number;
    this.add(this.ax[i] as number, ay, 3, x, ay, x, by, this.bx[i] as number, by);
  }

  /** Lays line i by the way that costs least beside the lines laid so far. */
  private lay(i: number, lines: number, pass: number): void {
    // In the first pass the lines after i are not laid yet: they come near none.
    if (pass === 0) this.reachOf(i);
    this.line = i;
    this.setNear(i, pass === 0 ? i : lines);
    const nNear = this.nNear;
    if (pass === 0) {
      if (this.pass0Used + nNear <= this.pass0Ways.length) {
        const base = this.pass0Used;
        this.pass0Start[i] = base;
        this.pass0Len[i] = nNear;
        for (let k = 0; k < nNear; k++) this.pass0Ways[base + k] = this.nearWay[k] as number;
        this.pass0Used = base + nNear;
      } else {
        this.pass0Start[i] = -1;
      }
      this.waysOf(i, 0);
      this.laid[i] = this.inOrder[this.kindAt[KINDS * i] as number] as number;
    } else {
      const base = this.pass0Start[i] as number;
      if (base >= 0 && this.pass0Len[i] === nNear) {
        let same = true;
        for (let k = 0; k < nNear; k++) {
          if (this.pass0Ways[base + k] !== this.nearWay[k]) {
            same = false;
            break;
          }
        }
        if (same) return;
      }
    }
    const { cost, inOrder, kindAt, kindSize } = this;
    const simple = (CHOOSE.length * (this.span[i] as number)) / UNIT;
    let best = this.laid[i] as number;
    let least = this.costOf(i, best, Number.POSITIVE_INFINITY);
    for (let kind = 0; kind < KINDS; kind++) {
      // No way of a kind costs less than this: not looked at where none can do better.
      const floor = simple + CHOOSE.turn * (LEAST_TURNS[kind] as number);
      if (kind === ROUND ? least <= floor : least < floor - 1e-9) break;
      const slot = KINDS * i + kind;
      if ((kindAt[slot] as number) < 0) this.waysOf(i, kind);
      const from = kindAt[slot] as number;
      const to = from + (kindSize[slot] as number);
      for (let k = from; k < to; k++) {
        const way = inOrder[k] as number;
        if ((cost[way] as number) >= least) break;
        if (way === best) continue;
        const c = this.costOf(i, way, least);
        if (c >= least) continue;
        least = c;
        best = way;
      }
    }
    this.laid[i] = best;
    this.x1[i] = (this.wx1[best] as number) - BESIDE;
    this.y1[i] = (this.wy1[best] as number) - BESIDE;
    this.x2[i] = (this.wx2[best] as number) + BESIDE;
    this.y2[i] = (this.wy2[best] as number) + BESIDE;
  }

  /**
   * Lists the lines before `upTo` laid so far whose pieces can interact with any way of line i:
   * none leads further than `ASIDE` past its ends, so pieces outside that box cannot cross or run
   * beside any way of i.
   */
  private setNear(i: number, upTo: number): void {
    const {
      x1,
      y1,
      x2,
      y2,
      laid,
      u,
      v,
      pieces,
      piece,
      nearWay,
      nearShared,
      nearX1,
      nearY1,
      nearX2,
      nearY2,
      nearFrom,
      nearTo,
      nearPiece,
    } = this;
    const ui = u[i] as number;
    const vi = v[i] as number;
    const left = this.reachX1[i] as number;
    const right = this.reachX2[i] as number;
    const top = this.reachY1[i] as number;
    const bottom = this.reachY2[i] as number;
    let n = 0;
    let pAt = 0;
    for (let j = 0; j < upTo; j++) {
      if (
        j === i ||
        !((x1[j] as number) < right && (x2[j] as number) > left) ||
        !((y1[j] as number) < bottom && (y2[j] as number) > top)
      )
        continue;
      const other = laid[j] as number;
      const uj = u[j] as number;
      const vj = v[j] as number;
      const shared = ui === uj || ui === vj || vi === uj || vi === vj ? 1 : 0;
      const pad = shared ? 0 : BESIDE;
      const from = SIDES * PIECES * other;
      const to = from + SIDES * (pieces[other] as number);
      const pStart = pAt;
      let nx1 = Number.POSITIVE_INFINITY;
      let ny1 = Number.POSITIVE_INFINITY;
      let nx2 = Number.NEGATIVE_INFINITY;
      let ny2 = Number.NEGATIVE_INFINITY;
      for (let b = from; b < to; b += SIDES) {
        const b1 = piece[b + 2] as number;
        const b2 = piece[b + 3] as number;
        if (!(b2 - b1 > 4)) continue;
        const bLevel = piece[b] as number;
        const bAt = piece[b + 1] as number;
        let px1: number;
        let py1: number;
        let px2: number;
        let py2: number;
        if (bLevel === 1) {
          px1 = b1 + 2;
          px2 = b2 - 2;
          py1 = bAt - pad;
          py2 = bAt + pad;
        } else {
          px1 = bAt - pad;
          px2 = bAt + pad;
          py1 = b1 + 2;
          py2 = b2 - 2;
        }
        if (!(px1 < right && px2 > left && py1 < bottom && py2 > top)) continue;
        if (px1 < nx1) nx1 = px1;
        if (py1 < ny1) ny1 = py1;
        if (px2 > nx2) nx2 = px2;
        if (py2 > ny2) ny2 = py2;
        nearPiece[pAt] = bLevel;
        nearPiece[pAt + 1] = bAt;
        nearPiece[pAt + 2] = b1;
        nearPiece[pAt + 3] = b2;
        pAt += SIDES;
      }
      if (pAt === pStart) continue;
      nearWay[n] = other;
      nearShared[n] = shared;
      nearX1[n] = nx1;
      nearY1[n] = ny1;
      nearX2[n] = nx2;
      nearY2[n] = ny2;
      nearFrom[n] = pStart;
      nearTo[n] = pAt;
      n++;
    }
    this.nNear = n;
  }

  /** What a way of line i costs beside the lines laid so far; worked out to the end only where it is below `least`. */
  private costOf(i: number, way: number, least: number): number {
    const { nNear, nearShared, nearX1, nearY1, nearX2, nearY2, nearFrom, nearTo } = this;
    if ((this.met[way] as number) < 0)
      this.met[way] = this.meets(way, this.u[i] as number, this.v[i] as number);
    if ((this.zoned[way] as number) < 0) this.zoned[way] = this.zonesNear(way);
    let cost =
      (this.cost[way] as number) +
      CHOOSE.met * (this.met[way] as number) +
      CHOOSE.zone * (this.zoned[way] as number);
    if (cost >= least || nNear === 0) return cost;
    const left = this.wx1[way] as number;
    const top = this.wy1[way] as number;
    const right = this.wx2[way] as number;
    const bottom = this.wy2[way] as number;
    const from = SIDES * PIECES * way;
    const to = from + SIDES * (this.pieces[way] as number);
    for (let k = 0; k < nNear && cost < least; k++) {
      const jLeft = nearX1[k] as number;
      const jRight = nearX2[k] as number;
      if (jLeft >= right || jRight <= left) continue;
      const jTop = nearY1[k] as number;
      const jBottom = nearY2[k] as number;
      if (jTop >= bottom || jBottom <= top) continue;
      const shared = nearShared[k] as number;
      const common = this.commonNear(
        from,
        to,
        nearFrom[k] as number,
        nearTo[k] as number,
        shared,
        jLeft,
        jTop,
        jRight,
        jBottom,
      );
      if (common === 0) continue;
      const crossed = common >> SHIFT;
      cost += shared
        ? CHOOSE.shared * crossed
        : CHOOSE.crossed * crossed + CHOOSE.beside * (common & BESIDES);
    }
    return cost;
  }

  /** As `common`, against the filtered active pieces `bFrom..bTo` of a neighbor in `nearPiece`. */
  private commonNear(
    start: number,
    end: number,
    bFrom: number,
    bTo: number,
    shared: number,
    left: number,
    top: number,
    right: number,
    bottom: number,
  ): number {
    const { piece, nearPiece } = this;
    let crossed = 0;
    let beside = 0;
    for (let a = start; a < end; a += SIDES) {
      const aLevel = piece[a] as number;
      const aAt = piece[a + 1] as number;
      const a1 = piece[a + 2] as number;
      const a2 = piece[a + 3] as number;
      if (aLevel === 1) {
        if (aAt <= top || aAt >= bottom || a1 >= right || a2 <= left) continue;
      } else if (aAt <= left || aAt >= right || a1 >= bottom || a2 <= top) continue;
      if (shared) {
        for (let b = bFrom; b < bTo; b += SIDES) {
          if (aLevel === nearPiece[b]) continue;
          const bAt = nearPiece[b + 1] as number;
          if (bAt <= a1 + 2 || bAt >= a2 - 2) continue;
          if (aAt > (nearPiece[b + 2] as number) + 2 && aAt < (nearPiece[b + 3] as number) - 2)
            crossed++;
        }
      } else {
        for (let b = bFrom; b < bTo; b += SIDES) {
          const bAt = nearPiece[b + 1] as number;
          if (aLevel !== nearPiece[b]) {
            if (bAt <= a1 + 2 || bAt >= a2 - 2) continue;
            if (aAt > (nearPiece[b + 2] as number) + 2 && aAt < (nearPiece[b + 3] as number) - 2)
              crossed++;
          } else if (aAt - bAt < BESIDE && bAt - aAt < BESIDE) {
            const b1 = nearPiece[b + 2] as number;
            const b2 = nearPiece[b + 3] as number;
            if (Math.min(a2, b2) - Math.max(a1, b1) > 12) beside++;
          }
        }
      }
    }
    return (crossed << SHIFT) | beside;
  }

  /**
   * What a way, its pieces from `start` to `end` of `piece`, and the way `other` of a line have in
   * common: where they cross, times 2 ** `SHIFT`, and where they run side by side (`BESIDES` of it).
   * Each is at most `PIECES` ** 2. That line comes within left, top, right and bottom (`x1`, …).
   */
  private common(
    start: number,
    end: number,
    other: number,
    left: number,
    top: number,
    right: number,
    bottom: number,
  ): number {
    const { piece } = this;
    const from = SIDES * PIECES * other;
    const to = SIDES * (PIECES * other + (this.pieces[other] as number));
    let crossed = 0;
    let beside = 0;
    for (let a = start; a < end; a += SIDES) {
      const aLevel = piece[a] as number;
      const aAt = piece[a + 1] as number;
      const a1 = piece[a + 2] as number;
      const a2 = piece[a + 3] as number;
      // Most pieces stay clear of the other way as a whole.
      if (aLevel === 1) {
        if (aAt <= top || aAt >= bottom || a1 >= right || a2 <= left) continue;
      } else if (aAt <= left || aAt >= right || a1 >= bottom || a2 <= top) continue;
      for (let b = from; b < to; b += SIDES) {
        const bAt = piece[b + 1] as number;
        if (aLevel !== piece[b]) {
          if (bAt <= a1 + 2 || bAt >= a2 - 2) continue;
          if (aAt > (piece[b + 2] as number) + 2 && aAt < (piece[b + 3] as number) - 2) crossed++;
        } else if (aAt - bAt < BESIDE && bAt - aAt < BESIDE) {
          const b1 = piece[b + 2] as number;
          const b2 = piece[b + 3] as number;
          if (Math.min(a2, b2) - Math.max(a1, b1) > 12) beside++;
        }
      }
    }
    return (crossed << SHIFT) | beside;
  }

  /** The nodes other than the ends of its line, u and v, that a way runs over. */
  private meets(way: number, u: number, v: number): number {
    const {
      down,
      downX,
      downY,
      across,
      acrossX,
      acrossY,
      centerX,
      centerY,
      nodeDownLo,
      nodeDownHi,
      nodeAcrossLo,
      nodeAcrossHi,
      bandsValid,
      nNodes,
      piece,
    } = this;
    const end = SIDES * (PIECES * way + (this.pieces[way] as number));
    let n = 0;
    for (let k = SIDES * PIECES * way; k < end; k += SIDES) {
      const at = piece[k + 1] as number;
      const lo = piece[k + 2] as number;
      const hi = piece[k + 3] as number;
      if (piece[k]) {
        const match = bandsValid ? (at === centerY[u] ? u : at === centerY[v] ? v : -1) : -1;
        if (match >= 0) {
          const to = nodeDownHi[match] as number;
          for (let i = nodeDownLo[match] as number; i < to; i++) {
            const left = downX[i] as number;
            if (left + NW > lo + 8 && left < hi - 8 && down[i] !== u && down[i] !== v) n++;
          }
        } else {
          for (let i = firstAbove(downY, nNodes, at - CY - 44); i < nNodes; i++) {
            if ((downY[i] as number) >= at - CY + 44) break;
            const left = downX[i] as number;
            if (left + NW > lo + 8 && left < hi - 8 && down[i] !== u && down[i] !== v) n++;
          }
        }
      } else {
        const match = bandsValid ? (at === centerX[u] ? u : at === centerX[v] ? v : -1) : -1;
        if (match >= 0) {
          const to = nodeAcrossHi[match] as number;
          for (let i = nodeAcrossLo[match] as number; i < to; i++) {
            const top = acrossY[i] as number;
            if (top + 100 > lo + 8 && top < hi - 8 && across[i] !== u && across[i] !== v) n++;
          }
        } else {
          for (let i = firstAbove(acrossX, nNodes, at - NW / 2 - 40); i < nNodes; i++) {
            if ((acrossX[i] as number) >= at - NW / 2 + 40) break;
            const top = acrossY[i] as number;
            if (top + 100 > lo + 8 && top < hi - 8 && across[i] !== u && across[i] !== v) n++;
          }
        }
      }
    }
    return n;
  }
}

/** Where the first of the `n` sorted numbers above `from` stands. */
function firstAbove(sorted: Float64Array, n: number, from: number): number {
  let lo = 0;
  let hi = n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((sorted[mid] as number) <= from) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const forecasts = new WeakMap<Model, Forecast>();
const forecastsPass0 = new WeakMap<Model, Forecast>();

/**
 * Lets go of the pictures of `m` counted before: where no more search is done with `m`, they only take
 * room (up to `KEEP` numbers). A search with `m` later counts them anew, to the same counts.
 */
export function forgetForecast(m: Model): void {
  forecasts.delete(m);
  forecastsPass0.delete(m);
}

/** What the drawn lines of a finished picture of `m` are foretold to ask of its reader (`Forecast`). */
export function estimate(m: Model, layout: Layout, w: FlowParams['estimate']): number {
  let forecast = forecasts.get(m);
  if (!forecast) {
    forecast = new Forecast(m, 2);
    forecasts.set(m, forecast);
  }
  return forecast.asks(layout, w);
}

/** Single-pass (Pass-0 only) sequential `Forecast` — 43% faster and blind-judge verified 9–6 vs 2-pass. */
export function estimatePass0(m: Model, layout: Layout, w: FlowParams['estimate']): number {
  let forecast = forecastsPass0.get(m);
  if (!forecast) {
    forecast = new Forecast(m, 1);
    forecastsPass0.set(m, forecast);
  }
  return forecast.asks(layout, w);
}

/** Pass-0 `Forecast` returning per-box blame & `beside` counts for targeted pre-draw leaf/pin polish. */
export function estimatePass0Blame(
  m: Model,
  layout: Layout,
  w: FlowParams['estimate'],
): { asks: number; blame: Float64Array; beside: Int32Array } {
  let forecast = forecastsPass0.get(m);
  if (!forecast) {
    forecast = new Forecast(m, 1);
    forecastsPass0.set(m, forecast);
  }
  return forecast.asksWithBlame(layout, w);
}
