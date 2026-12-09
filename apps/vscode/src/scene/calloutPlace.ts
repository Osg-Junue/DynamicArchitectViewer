import { type Rect, rectOverlaps } from '../layout';
import { calloutRect, computePacketCalloutBox } from './callout';
import { expandRect, type Point, pointAt, type Rail, railBox, railLength } from './geometry';
import {
  type Bounds,
  boundsOfPoints,
  nearestRun,
  type Runs,
  reach,
  reachBounds,
  runsOf,
} from './railSamples';
import type { Packet } from './resolve';

/**
 * Where the callouts of a phase go: each takes the free place nearest its own rail, a little in
 * favor of the middle of the rail, where its numbered stop is.
 *
 * Three things a callout would rather not do, and does only where that brings it clearly closer:
 * lie across the border of a zone, use the cell of a node, and, least of all, be nearer another
 * line of the step than its own. A zone's name is closed altogether, but not the rest of the
 * strip it is written in.
 *
 * Parallel packets in the same phase normally stay at least `OWN_RAIL_MARGIN` nearer their own
 * rail than any rival packet's rail. When parallel rails fan out tightly and leave no place
 * within reach that satisfies that rule, the search falls back to the lowest-cost place free of
 * closed areas, other callouts, and rails (keeping `OWN_RAIL_GAP`), relaxing the rival-rail
 * margin and skipping `BY_OTHER_LINE_COST` (because `freedom` returns `'byRival'` before checking
 * other lines of the step). When that fallback is used, leveling (`isFree`) accepts both
 * `'byOther'` and `'byRival'` places in addition to `'apart'`. Only if even the fallback finds no
 * place does a callout sit above the middle of its rail, whatever is there (see
 * `computePacketCalloutBox`).
 */

/** What the callouts of one step have around them. */
export interface CalloutSurroundings {
  /**
   * What no callout covers: the badge of every visible node, the station and labels of every
   * node the step is about, the name of every zone, and the label of every edge of the step.
   */
  closed: readonly Rect[];
  /**
   * What a callout stays out of when a place nearly as close exists: the whole cell of a node
   * the step is about.
   */
  cells: readonly Rect[];
  /**
   * Every group that is not dimmed. A callout would rather lie wholly inside or wholly outside
   * each of them.
   */
  zones: readonly Rect[];
  /**
   * Station and label bodies of dimmed nodes: a callout may cover them when forced, but prefers
   * adjacent free space when available.
   */
  dimmedBodies?: readonly Rect[];
  /**
   * Every rail drawn in the step: its edges, and the paths of its packets.
   * Rail objects (both straight `Route` and curved `Bezier` rails) are cached by reference in a
   * module-level `WeakMap` and must not be mutated after first use.
   */
  rails: readonly Rail[];
}

/** The closest a callout comes to its own rail: the packet passes between them. */
const OWN_RAIL_GAP = 22;
/** The closest a callout comes to any other rail; more than the radius of a numbered stop. */
export const RAIL_CLEARANCE = 12;
export const CALLOUT_CLEARANCE = 16;
const ZONE_OUTSIDE_CLEARANCE = 16;
const ZONE_INSIDE_PAD = 16;
/** How much nearer its own rail than any other packet's a callout must be. */
const OWN_RAIL_MARGIN = 24;
/** How much closer a place must be to be worth lying across a zone's border. */
const BORDER_COST = 12;
/**
 * What being nearer another line of the step than its own costs a place: a callout sits by
 * another line only where every place that is not costs more than this more, its distance from
 * the rail counted with what it pays for borders and cells. Counted as a cost rather than as a
 * rule, it takes one search, where a rule would take a second one after the first found nothing.
 */
const BY_OTHER_LINE_COST = 200;
/** How much closer a place must be to be worth using a node's cell. */
const CELL_COST = 12;
/** Soft penalty for covering a dimmed node when adjacent free space exists. */
const DIMMED_NODE_COST = 40;
/** What a unit of distance from the middle of the rail counts, next to one from the rail. */
const MIDDLE_WEIGHT = 0.2;
/**
 * Next to nothing, for how far the callout's own middle is from the middle of the rail: among
 * places that are otherwise as good, the one centered on the rail's middle is taken.
 */
const CENTER_WEIGHT = 0.01;
/**
 * How far from its rail a place is looked for: nearby first, since that is where most callouts
 * end up, and further out only when nothing nearer is free.
 */
const SEARCH_REACHES = [120, 300, 600];
const SEARCH_STEP = 10;
/** The most two samples of a rail lie apart: a callout is not to slip between them. */
const SAMPLE_SPACING = 10;
/** Callouts of one phase whose edges are this close are set level, if that costs this little. */
const LEVEL_REACH = 30;
const LEVEL_COST = 14;
/** Grid bucket width for spatial pre-filtering of rail samples. */
export const CELL = 64;

interface Sampled {
  points: Point[];
  bounds: Bounds;
  runs: Runs;
  along: WeakMap<Sampled, boolean>;
}

/** A rail's samples, bounds, and runs, computed once for as long as the rail is kept. */
const sampledRails = new WeakMap<Rail, Sampled>();

function sampledOf(rail: Rail): Sampled {
  let s = sampledRails.get(rail);
  if (!s) {
    const count = Math.max(8, Math.ceil(railLength(rail) / SAMPLE_SPACING));
    const points = Array.from({ length: count + 1 }, (_, i) => pointAt(rail, i / count));
    s = { points, bounds: boundsOfPoints(points), runs: runsOf(points), along: new WeakMap() };
    sampledRails.set(rail, s);
  }
  return s;
}

/** Whether two rails run together all the way: the shorter never leaves the side of the longer. */
function alongside(a: Sampled, b: Sampled): boolean {
  if (a === b) return true;
  let v = a.along.get(b);
  if (v === undefined) {
    const [short, long] =
      a.points.length <= b.points.length ? [a.points, b.points] : [b.points, a.points];
    v = short.every((p) => long.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < OWN_RAIL_MARGIN));
    a.along.set(b, v);
  }
  return v;
}

/** The callout is clear of the zone, or wholly inside it. */
function respectsZone(rect: Rect, zone: Rect): boolean {
  if (!rectOverlaps(rect, expandRect(zone, ZONE_OUTSIDE_CLEARANCE))) return true;
  return (
    rect.x >= zone.x + ZONE_INSIDE_PAD &&
    rect.x + rect.width <= zone.x + zone.width - ZONE_INSIDE_PAD &&
    rect.y >= zone.y + ZONE_INSIDE_PAD &&
    rect.y + rect.height <= zone.y + zone.height - ZONE_INSIDE_PAD
  );
}

export const cellKey = (cx: number, cy: number): number => (cx + 32768) * 65536 + cy + 32768;

export function sampleInRect(grid: Map<number, Point[]>, rect: Rect): boolean {
  const pr = rect.x + rect.width;
  const pb = rect.y + rect.height;
  const x1 = Math.floor(pr / CELL);
  const y1 = Math.floor(pb / CELL);
  for (let cx = Math.floor(rect.x / CELL); cx <= x1; cx++) {
    for (let cy = Math.floor(rect.y / CELL); cy <= y1; cy++) {
      const list = grid.get(cellKey(cx, cy));
      if (list?.some((p) => p.x > rect.x && p.x < pr && p.y > rect.y && p.y < pb)) return true;
    }
  }
  return false;
}

/** The values a scan loop from `from` to `to` by `SEARCH_STEP` takes, as it takes them. */
export function lattice(from: number, to: number): number[] {
  const out: number[] = [];
  for (let v = from; v <= to; v += SEARCH_STEP) out.push(v);
  return out;
}

/**
 * The first and last index of ascending `t` where a box at `t[i]`, `span` long once grown by
 * `pad`, meets the open stretch from `near` to `far` the way `expandRect` and `rectOverlaps`
 * (or `sampleInRect`, for a point) tell it: `t[i] - pad < far && near < t[i] - pad + span`.
 */
function meeting(
  t: readonly number[],
  pad: number,
  span: number,
  near: number,
  far: number,
): [number, number] {
  let a = 0;
  let b = t.length;
  while (a < b) {
    const m = (a + b) >> 1;
    if (near < (t[m] as number) - pad + span) b = m;
    else a = m + 1;
  }
  let c = a;
  b = t.length;
  while (c < b) {
    const m = (c + b) >> 1;
    if ((t[m] as number) - pad < far) c = m + 1;
    else b = m;
  }
  return [a, c - 1];
}

/**
 * The places of the scan that `closed`, other callouts or a rail rule out, as `freedom` asks it,
 * counted into a difference array over the `(xs, ys)` lattice by index ranges (stride `xs.length + 1`).
 */
export function buildBlockedMask(
  xs: readonly number[],
  ys: readonly number[],
  size: { width: number; height: number },
  closed: readonly Rect[],
  taken: readonly Rect[],
  rails: readonly { points: readonly Point[]; bounds: Bounds }[],
): Int32Array {
  const stride = xs.length + 1;
  const mask = new Int32Array((ys.length + 1) * stride);
  if (xs.length === 0 || ys.length === 0) return mask;
  const block = (pad: number, x0: number, x1: number, y0: number, y1: number): void => {
    const [ca, cb] = meeting(xs, pad, size.width + pad * 2, x0, x1);
    const [ra, rb] = meeting(ys, pad, size.height + pad * 2, y0, y1);
    if (ca > cb || ra > rb) return;
    mask[ra * stride + ca] = (mask[ra * stride + ca] as number) + 1;
    mask[ra * stride + cb + 1] = (mask[ra * stride + cb + 1] as number) - 1;
    mask[(rb + 1) * stride + ca] = (mask[(rb + 1) * stride + ca] as number) - 1;
    mask[(rb + 1) * stride + cb + 1] = (mask[(rb + 1) * stride + cb + 1] as number) + 1;
  };
  for (const a of closed) block(0, a.x, a.x + a.width, a.y, a.y + a.height);
  for (const o of taken) block(CALLOUT_CLEARANCE, o.x, o.x + o.width, o.y, o.y + o.height);
  // A sample left of every place grown by RAIL_CLEARANCE, or right, above or below, meets none.
  // (the arithmetic of `meeting`: `t - pad + span`)
  const left = (xs[0] as number) - RAIL_CLEARANCE;
  const right = (xs[xs.length - 1] as number) - RAIL_CLEARANCE + (size.width + RAIL_CLEARANCE * 2);
  const top = (ys[0] as number) - RAIL_CLEARANCE;
  const bottom =
    (ys[ys.length - 1] as number) - RAIL_CLEARANCE + (size.height + RAIL_CLEARANCE * 2);
  for (const { points, bounds: b } of rails) {
    if (b.maxX <= left || b.minX >= right || b.maxY <= top || b.minY >= bottom) continue;
    for (const p of points) {
      if (p.x > left && p.x < right && p.y > top && p.y < bottom) {
        block(RAIL_CLEARANCE, p.x, p.x, p.y, p.y);
      }
    }
  }
  for (let r = 0; r < ys.length; r++) {
    for (let c = 0; c < xs.length; c++) {
      const i = r * stride + c;
      mask[i] =
        (mask[i] as number) +
        (c > 0 ? (mask[i - 1] as number) : 0) +
        (r > 0 ? (mask[i - stride] as number) - (c > 0 ? (mask[i - stride - 1] as number) : 0) : 0);
    }
  }
  return mask;
}

interface Candidate {
  rect: Rect;
  base: number;
  gap: number;
}

const compareCandidate = (a: Candidate, b: Candidate): number =>
  a.base - b.base || a.rect.y - b.rect.y || a.rect.x - b.rect.x;

function siftDown(heap: Candidate[], i0: number): void {
  const n = heap.length;
  let i = i0;
  const item = heap[i] as Candidate;
  for (;;) {
    let c = 2 * i + 1;
    if (c >= n) break;
    if (c + 1 < n && compareCandidate(heap[c + 1] as Candidate, heap[c] as Candidate) < 0) c++;
    if (compareCandidate(heap[c] as Candidate, item) >= 0) break;
    heap[i] = heap[c] as Candidate;
    i = c;
  }
  heap[i] = item;
}

export function placePhaseCallouts(phase: readonly Packet[], around: CalloutSurroundings): void {
  for (const packet of phase) delete packet.calloutAt;
  const { closed, cells, zones, dimmedBodies = [] } = around;
  const entries = phase
    .flatMap((packet, index) => {
      const box = computePacketCalloutBox(packet);
      return box ? [{ packet, index, size: calloutRect(box), own: sampledOf(packet.path) }] : [];
    })
    // The shortest rails first: they leave the least choice.
    .sort((a, b) => a.own.points.length - b.own.points.length || a.index - b.index);
  if (entries.length === 0) return;
  const rails = [...new Set(around.rails.map(sampledOf))];
  const sampleGrid = new Map<number, Point[]>();
  for (const s of rails) {
    for (const p of s.points) {
      const k = cellKey(Math.floor(p.x / CELL), Math.floor(p.y / CELL));
      const list = sampleGrid.get(k);
      if (list) list.push(p);
      else sampleGrid.set(k, [p]);
    }
  }
  const taken: Rect[] = [];

  for (const { packet, size, own } of entries) {
    // A packet on the same rail, such as a reply in the same phase, is no rival: nothing can be
    // nearer the one than the other. Their callouts only keep clear of each other.
    const rivals = entries
      .filter((e) => e.packet !== packet && !alongside(e.own, own))
      .map((e) => e.own);
    // Nor is any other line of the step to be nearer than its own, so that a callout is not
    // read as describing the line it happens to sit by, unless no place that is not is near.
    const others = rails.filter((s) => !alongside(s, own) && !rivals.includes(s));
    const ownRuns = own.runs;
    const middle = pointAt(packet.path, 0.5);
    const acrossBorder = (rect: Rect) => zones.some((zone) => !respectsZone(rect, zone));
    const inCell = (rect: Rect) => cells.some((cell) => rectOverlaps(rect, cell));
    const overDimmed = (rect: Rect) => dimmedBodies.some((body) => rectOverlaps(rect, body));
    /**
     * Whether a place is free: `apart` when it keeps every rule, `byOther` when it is free but
     * nearer another line of the step than its own, `byRival` when it clears hard obstacles and
     * `OWN_RAIL_GAP` but fails the rival-rail margin (checked before other step lines, and used as
     * a fallback if no `apart` or `byOther` place exists), and `undefined` when it is not free.
     */
    const freedom = (
      rect: Rect,
      known?: number,
      clear?: boolean,
    ): 'apart' | 'byOther' | 'byRival' | undefined => {
      // `clear`: the scan's mask said nothing below rules the place out.
      if (!clear) {
        if (closed.some((area) => rectOverlaps(rect, area))) return undefined;
        const spaced = expandRect(rect, CALLOUT_CLEARANCE);
        if (taken.some((other) => rectOverlaps(spaced, other))) return undefined;
        if (sampleInRect(sampleGrid, expandRect(rect, RAIL_CLEARANCE))) return undefined;
      }
      const mine = known ?? nearestRun(rect, ownRuns);
      if (mine < OWN_RAIL_GAP) return undefined;
      /** Whether a rail comes nearer the place than `than`; its box is asked first. */
      const nearer = (s: Sampled, than: number): boolean =>
        reachBounds(rect, s.bounds) < than && nearestRun(rect, s.runs, than) < than;
      if (rivals.some((s) => nearer(s, mine + OWN_RAIL_MARGIN))) return 'byRival';
      return others.some((s) => nearer(s, mine)) ? 'byOther' : 'apart';
    };
    /** What a place's distance from the middle of the rail adds to its distance from the rail. */
    const fromMiddle = (rect: Rect): number =>
      reach(rect, middle) * MIDDLE_WEIGHT +
      Math.hypot(rect.x + rect.width / 2 - middle.x, rect.y + rect.height / 2 - middle.y) *
        CENTER_WEIGHT;
    /** How good a place is given `base = nearestRun(rect, ownRuns) + fromMiddle(rect)`. */
    const costFrom = (rect: Rect, base: number): number =>
      base +
      // Above its rail before below it, and either before beside it, when all else is equal.
      (middle.y >= rect.y + rect.height ? 0 : middle.y <= rect.y ? 0.5 : 1) +
      (acrossBorder(rect) ? BORDER_COST : 0) +
      (inCell(rect) ? CELL_COST : 0) +
      (overDimmed(rect) ? DIMMED_NODE_COST : 0);
    const cost = (rect: Rect): number =>
      costFrom(rect, nearestRun(rect, ownRuns) + fromMiddle(rect));

    // A place nearer another line than its own is taken only when the best that is not would
    // be further away by more than BY_OTHER_LINE_COST.
    let best: { rect: Rect; cost: number } | undefined;
    // Best `byRival` place (scored without `BY_OTHER_LINE_COST`), kept in case no `apart` or
    // `byOther` place exists.
    let bestFallback: { rect: Rect; cost: number } | undefined;
    let apart = true;
    const ownBounds = own.bounds;
    /**
     * Places this near the rail were looked at in a nearer reach already, or cost more than the
     * best place found then: either way none of them is better than the best.
     */
    let searched = 0;
    for (const limit of SEARCH_REACHES) {
      // A place no nearer than the best one costs is no better, whatever else it costs.
      let within = best ? Math.min(limit, best.cost) : limit;
      const box = expandRect(railBox(packet.path), limit);
      const heap: Candidate[] = [];
      let xs = lattice(box.x - size.width, box.x + box.width);
      let ys = lattice(box.y - size.height, box.y + box.height);
      if (!searched) {
        // Nor one dearer than a free place of the scan above, below or beside the middle of the
        // rail: the scan meets that place, so the best it finds costs no more.
        /** The value of the scan `t` nearest `v`. */
        const at = (v: number, t: number[]): number =>
          t[
            Math.min(t.length - 1, Math.max(0, Math.round((v - (t[0] as number)) / SEARCH_STEP)))
          ] as number;
        const x = at(middle.x - size.width / 2, xs);
        const y = at(middle.y - size.height / 2, ys);
        const away = OWN_RAIL_GAP + SEARCH_STEP / 2;
        for (const [px, py] of [
          [x, at(middle.y - away - size.height, ys)],
          [x, at(middle.y + away, ys)],
          [at(middle.x - away - size.width, xs), y],
          [at(middle.x + away, xs), y],
        ] as const) {
          const rect = { x: px, y: py, width: size.width, height: size.height };
          const gap = nearestRun(rect, ownRuns, within + 1);
          if (gap >= OWN_RAIL_GAP && gap <= within && freedom(rect, gap) === 'apart') {
            within = Math.min(within, costFrom(rect, gap + fromMiddle(rect)));
          }
        }
      }
      // A row or a column of places that far from the bounds of the rail's samples is further.
      const b = ownBounds;
      ys = ys.filter((y) => Math.max(y - b.maxY, 0, b.minY - (y + size.height)) <= within);
      xs = xs.filter((x) => Math.max(x - b.maxX, 0, b.minX - (x + size.width)) <= within);
      const tooFar = (gap: number): boolean =>
        gap > within || (best !== undefined && gap >= best.cost);
      const stride = xs.length + 1;
      const mask = buildBlockedMask(xs, ys, size, closed, taken, rails);
      for (let r = 0; r < ys.length; r++) {
        const y = ys[r] as number;
        for (let c = 0; c < xs.length; c++) {
          if ((mask[r * stride + c] as number) > 0) continue;
          const x = xs[c] as number;
          const rect = { x, y, width: size.width, height: size.height };
          // No nearer the rail than to the bounds of its samples, which is quicker to tell.
          if (tooFar(reachBounds(rect, ownBounds))) continue;
          const gap = nearestRun(rect, ownRuns, within + 1);
          if (gap < OWN_RAIL_GAP || gap <= searched || tooFar(gap)) continue;
          heap.push({ rect, base: gap + fromMiddle(rect), gap });
        }
      }
      searched = limit;
      // Nearest first; ties in reading order, to stay deterministic.
      for (let i = (heap.length >> 1) - 1; i >= 0; i--) siftDown(heap, i);
      while (heap.length > 0) {
        const { rect, base, gap } = heap[0] as Candidate;
        const last = heap.pop() as Candidate;
        if (heap.length > 0) {
          heap[0] = last;
          siftDown(heap, 0);
        }
        // No place further down the heap can cost less than its distance alone.
        if (best && base >= best.cost) break;
        const free = freedom(rect, gap, true);
        if (!free) continue;
        if (free === 'byRival') {
          if (!best && (!bestFallback || base < bestFallback.cost)) {
            const total = costFrom(rect, base);
            if (!bestFallback || total < bestFallback.cost) bestFallback = { rect, cost: total };
          }
          continue;
        }
        const total = costFrom(rect, base) + (free === 'byOther' ? BY_OTHER_LINE_COST : 0);
        if (!best || total < best.cost) {
          best = { rect, cost: total };
          apart = free === 'apart';
        }
      }
      // A place further out than this reach costs more than the one found.
      if (best && best.cost <= limit) break;
    }
    const fellBack = !best && bestFallback !== undefined;
    if (fellBack) {
      best = bestFallback;
      // Fallback skips the `others` check, so leveling also accepts `byOther` and `byRival`.
      apart = false;
    }
    /** Free by the rules the place found keeps. */
    const isFree = (rect: Rect): boolean => {
      const free = freedom(rect);
      return free === 'apart' || (free === 'byOther' && !apart) || (free === 'byRival' && fellBack);
    };

    // Level with a callout of the same phase that is nearly level with it already.
    if (best) {
      const found = best;
      const level = taken
        .flatMap((other) => [other.y, other.y + other.height - size.height])
        .filter((y) => y !== found.rect.y && Math.abs(y - found.rect.y) <= LEVEL_REACH)
        .map((y) => ({ ...found.rect, y }))
        .filter((rect) => isFree(rect) && cost(rect) <= cost(found.rect) + LEVEL_COST)
        .sort((a, b) => cost(a) - cost(b))[0];
      if (level) best = { rect: level, cost: cost(level) };
      packet.calloutAt = { x: best.rect.x, y: best.rect.y };
    }
    taken.push(best?.rect ?? size);
  }
}
