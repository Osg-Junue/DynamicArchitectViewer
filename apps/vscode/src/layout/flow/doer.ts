/**
 * What does the jobs of the search of a diagram (`steps` in `settle.ts`), on any thread: each from
 * what the job holds alone (`Doer`).
 */
import type { DavDocument } from '../../model/types';
import type { Layout } from '../metrics';
import {
  drawInTurn,
  getRailEvaluator,
  type RailMeasure,
  type RailsHandedOver,
} from '../routerHook';
import type { CellSnap, Kept } from './arrangement';
import { Engine, type EngineOptions } from './engine';
import { estimatePass0 } from './estimate';
import { dagRemake } from './gridMoves';
import {
  type DrawnScanCache,
  generateDrawnPolishCandidates,
  polishWithPass0,
  runGridChain,
  scanDrawnPolishCandidates,
  shakeLot,
} from './gridSearch';
import { buildStartBySlot, growInPlace, IN_PLACE_PRESETS, type InPlacePreset } from './gridStarts';
import { buildGridMeta, type GridMeta, GridState } from './gridState';
import { GZ } from './gz';
import {
  type Count,
  type Done,
  type Job,
  type Listed,
  MOVES_PARTS,
  type Moved,
  type Plain,
  type ScannedDrawn,
  WIDEST,
} from './jobs';
import { asksOf, byRules, type Picture, pictureOf, rulesOf, type Shape, shapeOf } from './judge';
import { buildModel, type Model } from './model';
import type { FlowParams } from './params';
import type { Move } from './search';

/**
 * A layout as a number: two pictures with the same layout have the same print, and two with others
 * the same one only by a chance of one in 2^53 (`cyrb53`). Pictures are told apart by their prints: a
 * number is handed to another thread, and looked up, at once.
 */
function printOf(layout: Layout): number {
  const text = JSON.stringify(layout);
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return 4294967296 * (2097151 & b) + (a >>> 0);
}

/** Lots from 0 up to 1, the same ones every time: so a diagram always gets the same picture. */
function* lots(): Generator<number, never> {
  for (let s = 7; ; ) {
    s = (s * 1_103_515_245 + 12_345) % 2_147_483_648;
    yield s / 2_147_483_648;
  }
}

/** The lots of each shake of a picture, in turn from one row: one for each part it may set elsewhere. */
const shakeLots: number[][] = [];
const lot = lots();
function lotsOf(at: number): readonly number[] {
  while (shakeLots.length <= at)
    shakeLots.push(Array.from({ length: WIDEST }, () => lot.next().value));
  return shakeLots[at] as number[];
}

/**
 * A picture finished, without the engine it was finished in; what it is foretold to ask of its reader;
 * and, once asked for, its print (`printOf`).
 */
type Finished = Omit<Picture, 'eng' | 'restore'> & { asks: number; print?: number };

/** What a `Doer` on another thread is made from: plain data (`Doer.given`, `doerOf`). */
export interface Given {
  bare: DavDocument;
  prm: FlowParams;
  fold: number;
  options?: EngineOptions | undefined;
  first?: Kept | undefined;
  firstCells?: CellSnap | undefined;
}

/** A doer made from what another was made from: it does every job as that one does. */
export const doerOf = ({ bare, prm, fold, options, first, firstCells }: Given): Doer =>
  new Doer(bare, prm, fold, options, undefined, first, firstCells);

/** So many boxes, over all the pictures a `Doer` keeps finished, at most (`Doer.finish`). */
const FINISHED_BOXES = 100_000;

/** A finished picture paired with its immutable arrangement snapshot once kept. */
type KeptPicture = Picture & { kept?: Kept };

/**
 * The moves of a picture that is shaken (`Engine.moves`), and what its shakes so far took of them: how
 * wide each was, the parts they set elsewhere, and the moves they made (`Doer.picks`).
 */
interface Shaken {
  base: string;
  moves: ReturnType<Engine['moves']>;
  wides: number[];
  parts: Set<number>;
  made: Set<number>;
}

/** A picture that was shaken, as it is set right in an engine (`Doer.goOn`). */
interface Going {
  picture: KeptPicture;
  asks: number;
  tried: Set<number>;
  ended: boolean;
}

const tapRank = (p: Plain): number => p.asks + 10 * p.stats.astray + 200 * p.stats.unstacked;

/**
 * Does the jobs of the search of one diagram (`steps`), each from what the job holds alone, in one
 * engine: a picture handed over is first taken into it. What it keeps from one job to the next (the
 * pictures finished, the moves of the picture shaken last and what its shakes took of them, the moves
 * of the round it did a part of last) only spares the work of finding it again.
 */
export class Doer {
  readonly m: Model;
  readonly eng: Engine;
  /** The lines of the flow, as [from, to]: how far they lead against their way is drawn too. */
  readonly flow: Array<readonly [string, string]> = [];
  /** The pictures finished last, by their arrangement (`Engine.signature`), the oldest first. */
  private readonly finished = new Map<string, Finished>();
  private readonly finishedMost: number;
  /** The picture shaken last. */
  private shaken: Shaken | undefined;
  /** The round of moves it did a part of last (`moves`): its picture, and that one's moves. */
  private round: { name: string; now: KeptPicture; moves: ReturnType<Engine['moves']> } | undefined;
  private count: Count = { tried: 0, taken: 0 };
  /** Lazily cached `GridMeta` & `first` cells for parallel grid-native search jobs. */
  private gridMeta: GridMeta | undefined;
  private apartMeta: GridMeta | undefined;
  private firstCellsCache: CellSnap | undefined;
  private drawnScanCache: DrawnScanCache | undefined;

  /**
   * `bare`: the diagram without names (`unnamed`); `prm`: the search's; `fold`: the engine's, as the
   * first picture was arranged (`arrange` in `flow2d.ts`); `model`, where it was built already. A
   * doer on another thread is made from the same, all of it plain data but `model`.
   */
  constructor(
    readonly bare: DavDocument,
    readonly prm: FlowParams,
    readonly fold: number,
    readonly options?: EngineOptions,
    model?: Model,
    private readonly first?: Kept,
    firstCells?: CellSnap,
  ) {
    this.m = model ?? buildModel(bare, prm);
    this.eng = new Engine(this.m, { ...prm, fold }, options);
    if (first) this.eng.take(first);
    if (firstCells) this.firstCellsCache = firstCells;
    this.finishedMost = Math.ceil(FINISHED_BOXES / this.m.n);
    for (const { kind, u, v } of this.m.edges)
      if (kind === 0) this.flow.push([this.m.ids[u] as string, this.m.ids[v] as string]);
  }

  /** What it was made from, to make one like it on another thread (`doerOf`). */
  get given(): Given {
    const { bare, prm, fold, options, first, firstCellsCache } = this;
    return {
      bare,
      prm,
      fold,
      options,
      ...(first ? { first } : {}),
      ...(firstCellsCache ? { firstCells: firstCellsCache } : {}),
    };
  }

  /** Does a job: what comes of it depends on the job alone. */
  do(job: Job): Done {
    const count: Count = { tried: 0, taken: 0 };
    this.count = count;
    switch (job.kind) {
      case 'start':
        return { picture: this.start(job.at, job.strict), count };
      case 'list':
        return { listed: this.list(job.kept), count };
      case 'try': {
        const picture = this.try(job);
        return picture ? { picture, count } : { count };
      }
      case 'draw':
        return { lines: this.draw(job.picture.layout), count };
      case 'moves':
        return { moved: this.moves(job), count };
      case 'lot':
        return { ...this.lot(job), count };
      case 'gridStart':
        return { picture: this.gridStart(job.first, job.slot), count };
      case 'gridChain': {
        const { pictures, shaken, temp } = this.gridChain(job);
        return temp === undefined ? { pictures, count, shaken } : { pictures, count, shaken, temp };
      }
      case 'gridPolish': {
        const { picture, shaken } = this.gridPolish(job);
        return { picture, count, shaken };
      }
      case 'gridDrawnCands':
        return { pictures: this.gridDrawnCands(job), count };
      case 'gridDrawnScan':
        return { scanned: this.gridDrawnScan(job), count };
      case 'gridDrawnEval':
        return { evaluated: this.gridDrawnEval(job), count };
      case 'gridLot':
        return { ...this.gridLot(job), count };
    }
  }

  /** The same tables with the copies of a pile as units of their own, for all but the starts. */
  private ensureApartMeta(): GridMeta {
    if (!GZ.apart) return this.ensureGridMeta();
    if (!this.apartMeta) this.apartMeta = buildGridMeta(this.eng, true);
    return this.apartMeta;
  }

  private ensureGridMeta(): GridMeta {
    if (!this.gridMeta) {
      this.gridMeta = buildGridMeta(this.eng);
    }
    return this.gridMeta;
  }

  private handOverGrid(st: GridState, origin: number, knownAsks?: number): Plain {
    return this.handOverSnap(st.snap(), origin, knownAsks);
  }

  private handOverSnap(snap: CellSnap, origin: number, knownAsks?: number): Plain {
    const { eng, prm } = this;
    eng.setGridCells(snap);
    const layout = eng.finish();
    const shape = { ...shapeOf(eng.m, layout, prm), unlike: eng.unlike };
    const stats = rulesOf(eng);
    const kept = eng.kept();
    const asks =
      knownAsks ??
      estimatePass0(eng.m, layout, prm.estimate) +
        (12 * (shape.over - 1) +
          5 * shape.room +
          0.3 * shape.tracks +
          0.25 * shape.turned +
          0.5 * shape.parted +
          0.3 * shape.down +
          0.5 * shape.unlike);
    return { layout, ...shape, stats, kept, asks, print: printOf(layout), origin };
  }

  private gridStart(first: Kept, slot: number): Plain {
    const meta = this.ensureGridMeta();
    if (!this.firstCellsCache) {
      this.eng.take(first);
      this.eng.finish();
      this.firstCellsCache = this.eng.extractCells();
    }
    // Hybrid diverse start portfolio (8 parallel slots = 1 wave on 8 threads!):
    // - slot 0: `first` (default flow-ordered arrangement)
    // - slots 1..3: native flow-first hierarchical `prm.starts` (wide 16:9 VPCs, low work-left!)
    // - slots 4..7: node-by-node in-place beam growers (`heavy-down`, `none`, `right`, `flow-right`)
    let st: GridState | undefined;
    // EXPERIMENT (gz1, not for the product): an arrangement given from outside stands in a start's place.
    const gz = (
      globalThis as {
        __GZ_START?: Record<
          number,
          { kept: Kept; cells?: CellSnap; remake?: boolean; scramble?: boolean }
        >;
      }
    ).__GZ_START?.[slot];
    if (gz) {
      // handover5: the cells themselves where they are given; else those of the arrangement, finished again
      let snap = gz.cells;
      if (!snap) {
        const gEng = new Engine(this.m, { ...this.eng.prm }, this.options);
        gEng.take(gz.kept);
        gEng.finish();
        snap = gEng.extractCells();
      }
      const cand = GridState.fromSnap(meta, snap);
      ((globalThis as { __GZ_LOG?: unknown[] }).__GZ_LOG ??= []).push({
        start: slot,
        cells: !!gz.cells,
        valid: cand.validate(),
      });
      if (cand.validate() === '' || (cand.legalizeFrom(0, -1, -1) && cand.validate() === '')) {
        if (gz.remake) {
          for (const g of meta.leafGroups) {
            const w = (cand.c1[g] as number) - (cand.c0[g] as number);
            const h = (cand.r1[g] as number) - (cand.r0[g] as number);
            const bak = cand.clone();
            if (!dagRemake(cand, g, w >= h ? 0 : 1, 0) || cand.validate() !== '')
              cand.copyFrom(bak);
          }
        }
        if (gz.scramble) {
          // the nodes of every box of nodes change places among the cells they hold (the boxes stay)
          for (const g of meta.leafGroups) {
            const ks = (meta.coreKids[g] as number[]).filter(
              (c) => !meta.m.phantom[c] && !meta.inWrittenFollower[c],
            );
            const cells = ks.map((c) => [cand.col[c] as number, cand.row[c] as number] as const);
            const by = Math.ceil(ks.length / 2);
            for (let i = 0; i < ks.length; i++) {
              const to = cells[(i + by) % ks.length] as readonly [number, number];
              cand.col[ks[i] as number] = to[0];
              cand.row[ks[i] as number] = to[1];
            }
          }
          cand.recomputeSpans();
          cand.syncWrittenLike();
          if (cand.validate() !== '') cand.legalizeFrom(0, -1, -1);
        }
        st = cand;
      }
    } else if (slot === 0) {
      st = buildStartBySlot(meta, this.firstCellsCache, 0);
    } else if (slot >= 1 && slot <= 3 && this.prm.starts.length > 0) {
      const nativeMap = [0, 1, 3];
      const idx = (nativeMap[slot - 1] as number) % this.prm.starts.length;
      const p = this.eng.prm;
      const sEng = new Engine(this.m, { ...p, ...this.prm.starts[idx] }, this.options);
      sEng.arrangeAll();
      sEng.improveAll(1);
      if (sEng.stackLike()) sEng.improveAll(1);
      Object.assign(sEng.prm, p);
      sEng.finish();
      const cand = GridState.fromSnap(meta, sEng.extractCells());
      if (cand.validate() === '' || (cand.legalizeFrom(0, -1, -1) && cand.validate() === '')) {
        st = cand;
      }
    } else if (slot >= 4 && slot <= 7 && !meta.lockedGroups[0]) {
      // Even slots (4: none, 6: right) run direct steepest descent; odd slots (5: heavy-down, 7: flow-right) run SA escape!
      const presetMap = [1, 0, 2, 5]; // none, heavy-down, right, flow-right
      const preset = IN_PLACE_PRESETS[presetMap[slot - 4] as number] as InPlacePreset;
      st = growInPlace(meta, this.firstCellsCache.side, preset);
    }
    if (st?.validate() !== '') {
      st = meta.lockedGroups[0]
        ? GridState.fromSnap(meta, this.firstCellsCache)
        : buildStartBySlot(meta, this.firstCellsCache, slot);
    }
    return this.handOverGrid(st, slot);
  }

  private gridChain(job: Job & { kind: 'gridChain' }): {
    pictures: Plain[];
    shaken: Count;
    temp?: number | undefined;
  } {
    const meta = this.ensureApartMeta();
    const start = GridState.fromSnap(meta, job.snap);
    const res = runGridChain(meta, start, job.seed, {
      maxSettleRounds: 5,
      partMost: 32,
      shakes: job.shakes,
      shakeMost: 16,
      maxElites: 2,
      maxTries: job.maxTries,
      saSteps: job.sa,
      anneal: job.anneal,
      saFrom: job.saFrom,
      saStop: job.saStop,
      saTemp: job.saTemp,
      saStride: job.saStride,
      saWork: job.saWork,
    });
    this.count.tried += res.tried;
    this.count.taken += res.taken;
    return {
      pictures: [
        ...res.elites.map((el) => this.handOverGrid(GridState.fromSnap(meta, el.snap), job.origin)),
        ...(res.taps ?? [])
          .map((snap) => this.handOverGrid(GridState.fromSnap(meta, snap), job.origin))
          .sort((a, b) => tapRank(a) - tapRank(b))
          .slice(0, GZ.tapKeep ?? 3),
      ],
      shaken: { tried: res.shakenTried, taken: res.shakenTaken },
      temp: res.temp,
    };
  }

  private gridPolish(job: Job & { kind: 'gridPolish' }): { picture: Plain; shaken: Count } {
    const meta = this.ensureApartMeta();
    const start = GridState.fromSnap(meta, job.snap);
    const res = polishWithPass0(this.eng, meta, start, this.prm, {
      rounds: 5,
      partMost: 26,
      topK: 3,
      maxPass0Evals: job.maxPass0Evals,
      seed: job.seed,
      shakes: job.shakes,
    });
    this.count.tried += res.cellTried + res.pass0Tried;
    this.count.taken += res.taken;
    return {
      picture: this.handOverGrid(res.st, job.origin, res.asks),
      shaken: { tried: res.shakenTried, taken: res.shakenTaken },
    };
  }

  private gridDrawnCands(job: Job & { kind: 'gridDrawnCands' }): Plain[] {
    const meta = this.ensureApartMeta();
    const base = GridState.fromSnap(meta, job.snap);
    const { cands, tried } = generateDrawnPolishCandidates(
      this.eng,
      meta,
      base,
      this.prm,
      job.maxCands,
      5.0,
      job.share,
    );
    this.count.tried += tried;
    return cands.map(({ st, asks }) => this.handOverGrid(st, job.origin, asks));
  }

  private gridDrawnScan(job: Job & { kind: 'gridDrawnScan' }): ScannedDrawn[] {
    const meta = this.ensureApartMeta();
    this.drawnScanCache ??= {};
    const { scanned, tried } = scanDrawnPolishCandidates(
      meta,
      job.snap,
      5.0,
      job.share,
      8,
      this.drawnScanCache,
    );
    this.count.tried += tried;
    return scanned;
  }

  private gridDrawnEval(job: Job & { kind: 'gridDrawnEval' }): Array<{ idx: number; pic: Plain }> {
    const out: Array<{ idx: number; pic: Plain }> = [];
    for (const { idx, snap } of job.items) {
      this.count.tried++;
      out.push({ idx, pic: this.handOverSnap(snap, job.origin) });
    }
    return out;
  }

  /**
   * A picture shaken on the grid with the `at`th lot (`shakeLot`), and drawn where it keeps the rules
   * as well and is another picture.
   */
  private gridLot(job: Job & { kind: 'gridLot' }): Omit<Done, 'count'> {
    const meta = this.ensureApartMeta();
    const start = GridState.fromSnap(meta, job.snap);
    const res = shakeLot(meta, start, job.at, job.wide, {
      rounds: GZ.lotRepair ?? 3,
      most: GZ.lotMost ?? 16,
      maxTries: GZ.lotTries ?? 4000,
    });
    if (!res) return { none: true };
    this.count.tried += res.tried;
    const picture = this.handOverGrid(res.st, job.origin);
    const drawn = picture.print !== job.print && byRules(picture.stats, job.stats) <= 0;
    return { picture, lines: drawn ? this.draw(picture.layout) : undefined };
  }

  /** A picture finished, as it is handed over; `origin`: the start it came from. */
  handOver(picture: KeptPicture, origin = 0, asks = this.foretold(picture), print?: number): Plain {
    const { layout, over, room, tracks, turned, parted, down, unlike, stats, eng } = picture;
    let { kept } = picture;
    if (!kept) {
      picture.restore();
      kept = eng.kept();
    }
    const shape = { over, room, tracks, turned, parted, down, unlike };
    return { layout, ...shape, stats, kept, asks, print: print ?? printOf(layout), origin };
  }

  /** A picture handed over, as one finished in the engine. */
  pictureOf(picture: Plain): KeptPicture {
    const { layout, over, room, tracks, turned, parted, down, unlike, stats, kept } = picture;
    const { eng } = this;
    return {
      layout,
      over,
      room,
      tracks,
      turned,
      parted,
      down,
      unlike,
      stats,
      eng,
      kept,
      restore: () => eng.take(kept),
    };
  }

  /** The lines of a picture, drawn here. */
  draw(layout: Layout): RailMeasure | undefined {
    return getRailEvaluator()?.(this.bare, layout, this.flow);
  }

  /** The lines of several pictures, each drawn when it is asked for (`drawInTurn`). */
  drawAll(layouts: readonly Layout[]): RailsHandedOver {
    return drawInTurn(this.bare, layouts, this.flow);
  }

  private foretold(picture: Pick<Picture, 'layout' | keyof Shape>): number {
    return asksOf(this.m, picture, this.prm);
  }

  /**
   * What is told of the arrangement the engine holds, without snapshotting the arrangement yet. Two
   * arrangements with one signature are finished as the same picture (`Engine.signature`): one is
   * finished and foretold once, while the `finishedMost` finished after it do not crowd it out.
   */
  private finishTold(): Finished {
    const { eng, finished, prm } = this;
    const text = eng.signature();
    const told = finished.get(text);
    if (told) return told;
    const layout = eng.finish();
    const shape = { ...shapeOf(eng.m, layout, prm), unlike: eng.unlike };
    const fresh: Finished = {
      layout,
      ...shape,
      stats: rulesOf(eng),
      asks: this.foretold({ layout, ...shape }),
    };
    if (finished.size >= this.finishedMost) finished.delete(finished.keys().next().value as string);
    finished.set(text, fresh);
    return fresh;
  }

  /** Snapshots the arrangement currently in `eng` for a picture that is accepted or kept. */
  private keepTold(told: Finished): KeptPicture {
    const { eng } = this;
    const kept = eng.kept();
    const { layout, over, room, tracks, turned, parted, down, unlike, stats } = told;
    return {
      layout,
      over,
      room,
      tracks,
      turned,
      parted,
      down,
      unlike,
      stats,
      eng,
      kept,
      restore: () => eng.take(kept),
    };
  }

  /**
   * The diagram laid out once, without its other pieces: arranged with the costs of a start, and one
   * round of passes over it. The costs are those of the search afterwards.
   */
  private start(at: number, strict: boolean): Plain {
    const { prm } = this;
    const p = this.eng.prm;
    const eng = new Engine(
      this.m,
      { ...p, ...(strict ? prm.strict : prm.starts)[at] },
      this.options,
    );
    eng.arrangeAll();
    eng.improveAll(1);
    Object.assign(eng.prm, p);
    return this.handOver(pictureOf(eng, p), 1 + at + (strict ? prm.starts.length : 0));
  }

  /**
   * The moves of a picture on its way, each a place that a part may stand in (`Engine.moves`), those
   * that cost the search least first: as plain data, so that any thread can try any of them (`try`).
   */
  private list(kept: Kept): Listed[] {
    const { eng } = this;
    eng.take(kept);
    return eng
      .moves()
      .map(({ more, how, stages }) =>
        stages === undefined ? { more, how } : { more, how, stages },
      );
  }

  /**
   * A move of a picture on its way (`roundOf` in `settle.ts`), made from the picture and finished. It
   * is taken where the picture it makes keeps the rules better, or as well and is foretold to ask
   * less: that picture is then given. The search cannot say which moves are worth a try: what it asks
   * for is not what a reader asks for.
   */
  private try({ from, how }: Job & { kind: 'try' }): Plain | undefined {
    const { eng, prm, count } = this;
    count.tried++;
    // From the picture: the job before this one has left the engine elsewhere.
    eng.take(from.kept);
    eng.make(how);
    const told = this.finishTold();
    const rules = byRules(told.stats, from.stats);
    const better = rules < 0 || (rules === 0 && told.asks < from.asks - prm.settleGain);
    if (!better) return undefined;
    count.taken++;
    return this.handOver(this.keepTold(told), from.origin, told.asks);
  }

  /**
   * One round of setting right a picture that was shaken (`lot`): the few places of the parts `only`
   * that cost the search least (`Engine.moves`), and then also of those around one that was moved, are
   * each finished, the cheapest first, each from the arrangement as those taken before it have left
   * it, and taken where the picture keeps the rules better, or as well and is foretold to ask less. No
   * move is taken to a picture `barred`.
   */
  private goOn(way: Going, only: Set<number>, barred: ReadonlySet<number>): void {
    const { prm, count } = this;
    way.picture.restore();
    way.ended = true;
    /** The boxes whose stages were set in this round: a move found before it would undo that. */
    const set = new Set<number>();
    const { eng: from } = way.picture;
    const moves = from.moves(way.tried, only, prm.settleTries, prm.settlePlaces);
    for (const move of moves) {
      if (move.stages !== undefined && set.has(move.stages)) continue;
      count.tried++;
      const { eng, stats } = way.picture;
      move.apply();
      const told = this.finishTold();
      const rules = byRules(told.stats, stats);
      const better = rules < 0 || (rules === 0 && told.asks < way.asks - prm.settleGain);
      if (better && !this.barredFrom(told, barred)) {
        way.picture = this.keepTold(told);
        way.asks = told.asks;
        way.ended = false;
        if (move.stages !== undefined) set.add(move.stages);
        for (const b of eng.around([move.part])) only.add(b);
        count.taken++;
      } else {
        way.tried.add(move.more);
        way.picture.restore();
      }
    }
  }

  /** Whether a picture finished is one of those `barred`, by its print. */
  private barredFrom(told: Finished, barred: ReadonlySet<number>): boolean {
    told.print ??= printOf(told.layout);
    return barred.has(told.print);
  }

  /**
   * A part of a round of moves of a picture (`movesOf`): of its moves (`Engine.moves`, but those
   * `tried`), every `MOVES_PARTS`th from the `part`th on, each finished from the picture. Of each, the
   * print of the picture it made where that keeps the rules as well, and the picture itself where it
   * was not drawn before (`seen`) nor made by a move of this part before it: `movesMerged` puts the
   * parts together. The moves of a round are listed once for all its parts that are done here.
   */
  private moves({
    picture: from,
    tried,
    seen,
    round: name,
    part,
  }: Job & { kind: 'moves' }): Moved[] {
    const { eng, count } = this;
    let { round } = this;
    if (round?.name !== name) {
      const now = this.pictureOf(from);
      now.restore();
      round = { name, now, moves: eng.moves(new Set(tried)) };
      this.round = round;
    }
    const { now, moves } = round;
    const known = new Set(seen);
    const moved: Moved[] = [];
    for (let i = part; i < moves.length; i += MOVES_PARTS) {
      const move = moves[i] as (typeof moves)[number];
      count.tried++;
      // From the picture: the move before, or another job, has left the engine elsewhere.
      now.restore();
      move.apply();
      const told = this.finishTold();
      // Of the pictures that keep the rules as well, those not drawn before.
      const keeps = byRules(told.stats, now.stats) <= 0;
      if (keeps) told.print ??= printOf(told.layout);
      const print = keeps ? told.print : undefined;
      const fresh = print !== undefined && !known.has(print);
      if (fresh) known.add(print);
      const picture = fresh
        ? this.handOver(this.keepTold(told), from.origin, told.asks, print)
        : undefined;
      moved.push({ more: move.more, print, picture });
    }
    return moved;
  }

  /**
   * A picture shaken with the `at`th lots (`shake`): `wide` of its moves (`Engine.moves`) made at once
   * (`picks`), then the parts around them moved one after another, those shaken not in the first
   * round, and none to a picture drawn before this one was first shaken (the first `barred` of
   * `seen`): what was drawn is not come back to, so the shake ends at a picture not looked at yet, or
   * where it began. Drawn where it keeps the rules as well and was not `seen`.
   */
  private lot({
    picture: from,
    at,
    wide,
    before,
    seen,
    barred,
    scope,
  }: Job & { kind: 'lot' }): Omit<Done, 'count'> {
    const { eng, count } = this;
    eng.take(from.kept);
    const picks = this.picks(`${scope} ${from.print}`, at, wide, before);
    if (!picks) return { none: true };
    const shaken: number[] = [];
    /** The boxes whose stages were set: a second move would undo the first. */
    const set = new Set<number>();
    for (const { part, stages, apply } of picks) {
      if (stages !== undefined && set.has(stages)) continue;
      if (stages !== undefined) set.add(stages);
      apply();
      shaken.push(part);
    }
    const told = this.finishTold();
    const start = this.keepTold(told);
    const way: Going = { picture: start, asks: told.asks, tried: new Set(), ended: false };
    count.tried++;
    const around = eng.around(shaken);
    const others = new Set([...around].filter((b) => !shaken.includes(b)));
    const drawnBefore = new Set(seen.slice(0, barred));
    this.goOn(way, others, drawnBefore);
    for (const b of others) around.add(b);
    way.ended = false;
    while (!way.ended) this.goOn(way, around, drawnBefore);
    const picture = this.handOver(way.picture, from.origin, way.asks);
    const drawn = !seen.includes(picture.print) && byRules(picture.stats, from.stats) <= 0;
    return { picture, lines: drawn ? this.draw(picture.layout) : undefined };
  }

  /**
   * The moves the `at`th shake of the picture the engine holds makes, `wide` of them, each by its
   * lot: of the parts no shake of the picture has set elsewhere yet while there are such, so that
   * every part is shaken before one is shaken twice; then of the moves none has made; then of all.
   * What the shakes `before` took (each as wide as given) depends on their lots alone: it is found
   * again from them where it is not kept from the last shake of the same picture (`base`). `undefined`
   * where the picture has no move.
   */
  private picks(
    base: string,
    at: number,
    wide: number,
    before: readonly number[],
  ): Move[] | undefined {
    const kept = this.shaken?.base === base ? this.shaken : undefined;
    const goesOn =
      kept !== undefined &&
      kept.wides.length <= before.length &&
      kept.wides.every((w, i) => w === before[i]);
    const shaken: Shaken = goesOn
      ? kept
      : {
          base,
          moves: kept?.moves ?? this.eng.moves(),
          wides: [],
          parts: new Set(),
          made: new Set(),
        };
    this.shaken = shaken;
    const { moves, wides, parts, made } = shaken;
    if (moves.length === 0) return undefined;
    const all = moves.map((_, i) => i);
    const take = (lots: readonly number[]): Move[] =>
      lots.map((lot) => {
        const fresh = all.filter((i) => !parts.has((moves[i] as Move).part));
        const unmade = fresh.length > 0 ? fresh : all.filter((i) => !made.has(i));
        const among = unmade.length > 0 ? unmade : all;
        const pick = among[Math.floor(lot * among.length)] as number;
        const move = moves[pick] as Move;
        parts.add(move.part);
        made.add(pick);
        return move;
      });
    const first = at - before.length;
    while (wides.length < before.length) {
      const w = before[wides.length] as number;
      take(lotsOf(first + wides.length).slice(0, w));
      wides.push(w);
    }
    wides.push(wide);
    return take(lotsOf(at).slice(0, wide));
  }
}
