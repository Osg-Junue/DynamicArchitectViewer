import type { Rect } from '../layout';
import { boundsOf } from './bounds';
import type { Point } from './geometry';
import {
  edgeHubRole,
  type RoutedRail,
  type RouteEdge,
  type RouteGroup,
  type RouteNode,
} from './route';
import {
  APART_AT_LEAST,
  BORDER_KEEP_OUT,
  BOTTOM_PORT_WIDTH,
  BUNDLE_WIDTH,
  CLEAR_GAP,
  type Grid,
  HARD_CLEAR,
  HEAD_TRACKS,
  HEAD_WIDTH,
  headingOf,
  LOOP_SIDE_WIDTH_AT_MOST,
  NODE_BOTTOM_CLEAR,
  NODE_KEEP_OUT,
  PORT_WIDTH,
  PORT_WIDTH_AT_MOST,
  RAIL_GAP,
  RAIL_WIDTH,
  WALL_KEEP_OUT,
} from './routeGrid';

/** Distance between two routes on one line, and the most a group of them may take up. */
const GAP = RAIL_GAP;
/**
 * How far apart on a line two rails must be that are put on one trunk and may not share a track:
 * the straight piece of the trunk between them is as long as their two corners (9 units each).
 */
const JOIN_CLEAR = 18;
/**
 * The least two rails of a group are set apart, where there are more of them than the group
 * has room for at `GAP`: a rail's width and one more, so that they stay lines of their own.
 */
const MIN_GAP = RAIL_WIDTH + 1;
/** The most the ends below a node's label block may take up (`BOTTOM_PORT_WIDTH` the least). */
const BOTTOM_PORT_WIDTH_AT_MOST = 96;
/** The least the ends beside a loop take up, in the half of the station it leaves (`LOOP_SIDE_WIDTH_AT_MOST` the most). */
const LOOP_SIDE_WIDTH = 18;
/** The least rails are set apart to keep them out of the nodes beside their line: half a unit clear. */
const TIGHT_GAP = RAIL_WIDTH + 0.5;
/**
 * A side given with less weight than this is weak: `sharedRunLeft` gives 0.1 where the two ends of
 * a shared run disagree, and the far end has its way.
 */
const WEAK = 0.5;
/** Two stretches run beside each other where they overlap by more than this. */
const BESIDE = 6;
/**
 * The shares of the room they ask that `separate` tries to set rails apart by, where the stations, names
 * and walls beside them leave less: the largest that fits is taken.
 */
const SEPARATE_SHARES = [1, 0.875, 0.75, 0.625, 0.5, 0.41];
/** How often `separate` looks again for rails that moving others has brought too near. */
const SEPARATE_ROUNDS = 4;

/**
 * How far off the middle of a station two ends drawn alike, of two of its sides, may stand towards the
 * shoulder at which they would cross (`shouldersCrossed`), where both give way: 15 off the middle on
 * both sides, the two reach the station (44 wide) side by side.
 */
const SHOULDER = 15;
/**
 * How much nearer the middle than where the two would just meet an end stands, where its side gives way
 * alone: half an arrowhead's width, so that an arrowhead stands clear of the other line, and else a unit.
 */
const SHOULDER_CLEAR = [HEAD_WIDTH / 2, 1] as const;
/** How often shoulders found crossed are noted, the rails being set again each time. */
const SHOULDER_ROUNDS = 2;
/**
 * For a node, how far off the middle the ends may stand towards its two upper shoulders: on top towards
 * the left and towards the right, then on the left side and on the right side towards the top.
 */
type ShoulderRoom = readonly [topLeft: number, topRight: number, left: number, right: number];
type Shoulders = ReadonlyMap<RouteNode, ShoulderRoom>;

/**
 * The side of its node that a stretch meets, at its start (`atStart`) or at its end: the top, the left
 * or the right. None below the node: there a rail begins under the name, off the station.
 */
function sideMet(s: Stretch, atStart: boolean, up: boolean): 'top' | 'left' | 'right' | undefined {
  const away = atStart ? s.td : -s.td;
  if (up) return away === -1 ? 'top' : undefined;
  return away === 1 ? 'right' : 'left';
}

/**
 * The part of a side of a station that the ends of rails may stand on: `HARD_CLEAR` within its ends, and
 * no further off its middle towards a shoulder than `tight` says.
 */
function sideRoom(
  nd: RouteNode,
  up: boolean,
  side: 'top' | 'left' | 'right',
  tight: Shoulders,
): [number, number] {
  const lo = (up ? nd.station.x : nd.station.y) + HARD_CLEAR;
  const hi = (up ? nd.station.x + nd.station.width : nd.station.y + nd.station.height) - HARD_CLEAR;
  const room = tight.get(nd);
  if (!room) return [lo, hi];
  const mid = (lo + hi) / 2;
  if (side !== 'top') return [Math.max(lo, mid - room[side === 'left' ? 2 : 3]), hi];
  return [Math.max(lo, mid - room[0]), Math.min(hi, mid + room[1])];
}

const turnCode = (out: number, facing: number): number =>
  out < 0 || out === facing ? 0 : out === ((facing + 3) & 3) ? -1 : 1;

function sharedRunLeft(
  pathA: readonly number[],
  pathB: readonly number[],
  k: number,
  at: number,
  W: number,
): { lo: number; hi: number; left: number } {
  const lenA = pathA.length;
  const lenB = pathB.length;
  const step = pathB[at] === pathA[k] ? 1 : -1;
  const bAtK = step === 1 ? at : at + 1;
  let lo = k;
  let bLo = bAtK;
  while (lo > 0) {
    const nb = bLo - step;
    if (nb < 0 || nb >= lenB || pathB[nb] !== pathA[lo - 1]) break;
    lo--;
    bLo = nb;
  }
  let hi = k + 1;
  let bHi = bAtK + step;
  while (hi + 1 < lenA) {
    const nb = bHi + step;
    if (nb < 0 || nb >= lenB || pathB[nb] !== pathA[hi + 1]) break;
    hi++;
    bHi = nb;
  }
  const dir = (p: number, idx: number, arr: readonly number[]): number =>
    idx >= 0 && idx < arr.length ? headingOf(p, arr[idx] as number, W) : -1;
  const pHi = pathA[hi] as number;
  const ahead = headingOf(pathA[hi - 1] as number, pHi, W);
  const far =
    turnCode(dir(pHi, hi + 1, pathA), ahead) - turnCode(dir(pHi, bHi + step, pathB), ahead);
  const pLo = pathA[lo] as number;
  const back = headingOf(pathA[lo + 1] as number, pLo, W);
  const near =
    turnCode(dir(pLo, bLo - step, pathB), back) - turnCode(dir(pLo, lo - 1, pathA), back);
  const sf = Math.sign(far);
  const sn = Math.sign(near);
  const left = sf !== 0 && sn !== 0 && sf !== sn ? sf * 0.1 : sf && sn ? sf * 2 : sf || sn || -1;
  return { lo, hi, left };
}

/** The piece of a route between two of its corners (short internal fields; not bundled into `player.js`). */
interface Stretch {
  r: number;
  e: RouteEdge | undefined;
  lo: number;
  hi: number;
  fx: number;
  k0: number;
  /** Rails out of the start of this one run along with it further on: it joins none into its end here. */
  no: boolean;
  li: number;
  xi: number;
  ln: number;
  l0: number | undefined;
  l1: number | undefined;
  a0: Stretch | undefined;
  a1: Stretch | undefined;
  pt: boolean;
  as: boolean;
  ae: boolean;
  al: boolean;
  ah: boolean;
  td: 1 | -1;
  tk: number;
  o: number;
  sh: boolean;
  gi: number;
}

interface LineEntry {
  up: boolean;
  fx: number;
  st: Stretch[];
}

/** One atomic track unit on a grid line: either a single stretch or a merged single-hub star trunk. */
interface TrunkUnit {
  st: Stretch[];
  lo: number;
  hi: number;
  ln: number;
  pt: boolean;
}

function bottomPortSpan(
  group: readonly Stretch[],
  up: boolean,
  fx: number,
  nodes: readonly RouteNode[],
): number | undefined {
  if (!up) return undefined;
  let hit = false;
  let span = Number.POSITIVE_INFINITY;
  for (const n of nodes) {
    if (n.groupBorder) continue;
    const cx = n.station.x + n.station.width / 2;
    if (Math.abs(fx - cx) > n.station.width / 2) continue;
    const cy = n.station.y + n.station.height / 2;
    const onX = Math.abs(fx - cx) < 1;
    for (const s of group) {
      if (!s.pt) continue;
      if (Math.abs(s.hi - cy) < 1 && s.lo < cy - 0.5) return undefined;
      if (onX && Math.abs(s.lo - cy) < 1 && s.hi > cy + 0.5) {
        hit = true;
        if (n.area.width < span) span = n.area.width;
      }
    }
  }
  return hit && span > PORT_WIDTH_AT_MOST ? span : undefined;
}

function loopBias(
  group: readonly Stretch[],
  up: boolean,
  fx: number,
  loopNodes: readonly RouteNode[],
): 'negative' | 'positive' | undefined {
  for (const n of loopNodes) {
    const cx = n.station.x + n.station.width / 2;
    const cy = n.station.y + n.station.height / 2;
    if (
      up &&
      Math.abs(fx - cx) < 1 &&
      group.some((s) => s.lo < cy - 0.5 && Math.abs(s.hi - cy) < 1)
    ) {
      return 'negative';
    }
    if (
      !up &&
      Math.abs(fx - cy) < 1 &&
      group.some((s) => s.hi > cx + 0.5 && Math.abs(s.lo - cx) < 1)
    ) {
      return 'positive';
    }
  }
  return undefined;
}

function unitSharesStation(a: TrunkUnit, b: TrunkUnit): boolean {
  for (const sa of a.st) {
    const ea = sa.e;
    if (!ea) continue;
    for (const sb of b.st) {
      const eb = sb.e;
      if (
        eb &&
        (ea.from === eb.from || ea.from === eb.to || ea.to === eb.from || ea.to === eb.to)
      ) {
        return true;
      }
    }
  }
  return false;
}

function keepBundles(units: readonly TrunkUnit[], pref: Float64Array, n: number): void {
  const decided: Array<[number, number, number]> = [];
  for (let i = 0; i < n; i++) {
    const ui = units[i] as TrunkUnit;
    const row = i * n;
    for (let j = 0; j < n; j++) {
      const w = pref[row + j] as number;
      if (i === j || w === 0 || Math.abs(w) >= WEAK) continue;
      const uj = units[j] as TrunkUnit;
      if (unitSharesStation(ui, uj)) continue;
      let vote = 0;
      for (let k = 0; k < n; k++) {
        if (k === i || k === j || !unitSharesStation(units[k] as TrunkUnit, uj)) continue;
        const v = pref[row + k] as number;
        if (Math.abs(v) >= WEAK) vote += Math.sign(v);
      }
      if (vote !== 0) decided.push([i, j, Math.sign(vote) * Math.abs(w)]);
    }
  }
  for (const [i, j, w] of decided) {
    pref[i * n + j] = w;
    pref[j * n + i] = -w;
  }
}

/**
 * Whether a rail of one unit ends at a node in an arrowhead and a rail of the other, drawn alike,
 * begins on the same side of that node with none. A track apart, the second starts beside the
 * arrowhead of the first and runs on alongside it, and the two read as one line that passes the
 * node, or as one line with the arrowhead of both. So they are set two tracks apart: an
 * arrowhead's width and more.
 */
function passesBy(a: TrunkUnit, b: TrunkUnit): boolean {
  for (const [ins, outs] of [
    [a.st, b.st],
    [b.st, a.st],
  ] as const) {
    for (const s of ins) {
      const into = s.e;
      if (!into) continue;
      // the ends of the stretch that are arrowheads at a node: the rail's end, and the start of a two-way one
      for (const atEnd of [true, false]) {
        if (atEnd ? !s.ae : !(s.as && into.bothWays)) continue;
        const node = atEnd ? into.to : into.from;
        const head = (s.td === 1) === atEnd ? s.hi : s.lo;
        for (const t of outs) {
          const out = t.e;
          if (!out || !t.as || out.bothWays || out.style !== into.style) continue;
          if (out.from !== node || t.r === s.r) continue;
          // there and back between two nodes is no third connection
          if (out.to === (atEnd ? into.from : into.to)) continue;
          if (Math.abs((t.td === 1 ? t.lo : t.hi) - head) <= PORT_WIDTH_AT_MOST) return true;
        }
      }
    }
  }
  return false;
}

/**
 * Whether a rail of one unit ends in an arrowhead at a node and a rail of the other meets the same
 * side of that node, with an arrowhead or none. A track apart, the arrowhead (`HEAD_WIDTH` wide)
 * lies over the other arrowhead, or against the line beside it, and which of the lines end there in
 * an arrowhead cannot be told. So they are set an arrowhead's width apart.
 */
function headBeside(a: { st: readonly Stretch[] }, b: { st: readonly Stretch[] }): boolean {
  for (const s of a.st) {
    const es = s.e;
    if (!es || !s.pt) continue;
    for (const t of b.st) {
      const et = t.e;
      if (!et || !t.pt || t.r === s.r) continue;
      // each end of the one at a node against each end of the other at that node, on the same side
      for (const sEnd of [true, false]) {
        if (sEnd ? !s.ae : !s.as) continue;
        const sNode = sEnd ? es.to : es.from;
        const sAt = (s.td === 1) === sEnd ? s.hi : s.lo;
        const sHead = sEnd || Boolean(es.bothWays);
        for (const tEnd of [true, false]) {
          if (tEnd ? !t.ae : !t.as) continue;
          if ((tEnd ? et.to : et.from) !== sNode) continue;
          if (!sHead && !(tEnd || et.bothWays)) continue;
          const tAt = (t.td === 1) === tEnd ? t.hi : t.lo;
          if (Math.abs(tAt - sAt) <= PORT_WIDTH_AT_MOST) return true;
        }
      }
    }
  }
  return false;
}

function noArrowCollision(a: Stretch, b: Stretch): boolean {
  return !(
    (a.al && b.lo < a.lo - 1 && b.hi > a.lo + 1) ||
    (a.ah && b.lo < a.hi - 1 && b.hi > a.hi + 1) ||
    (b.al && a.lo < b.lo - 1 && a.hi > b.lo + 1) ||
    (b.ah && a.lo < b.hi - 1 && a.hi > b.hi + 1)
  );
}

function makeUnit(st: Stretch[]): TrunkUnit {
  let lo = Number.POSITIVE_INFINITY;
  let hi = Number.NEGATIVE_INFINITY;
  let ln = 0;
  let pt = false;
  for (const s of st) {
    if (s.lo < lo) lo = s.lo;
    if (s.hi > hi) hi = s.hi;
    ln += s.ln;
    if (s.pt) pt = true;
  }
  return { st, lo, hi, ln: ln / st.length, pt };
}

function buildTrunkUnits(
  group: readonly Stretch[],
  nodes: readonly RouteNode[],
  drawn: ReadonlySet<number>,
  stride: number,
  besideIdx: (ia: number, ib: number) => number,
  allocTrunkId: () => number,
): TrunkUnit[] {
  interface Pool {
    h: number;
    rr: number;
    is: number[];
    th: number;
    sp: number;
    cx: number;
    cy: number;
  }
  const m = group.length;
  const pools = new Map<number, Pool>();
  const addPool = (key: number, h: number, rr: number, idx: number) => {
    let p = pools.get(key);
    if (!p) {
      p = { h, rr, is: [], th: 0, sp: 0, cx: 0, cy: 0 };
      pools.set(key, p);
    }
    p.is.push(idx);
  };

  for (let i = 0; i < m; i++) {
    const e = (group[i] as Stretch).e;
    if (!e?.style) continue;
    const sb = e.style === 'dashed' ? 1 : 0;
    const fr = edgeHubRole(e, false);
    const tr = edgeHubRole(e, true);
    if (fr !== 'none') {
      const rr = fr === 'in' ? 1 : 0;
      addPool((e.from * 2 + rr) * 2 + sb, e.from, rr, i);
    }
    if (tr !== 'none' && !(group[i] as Stretch).no && (e.to !== e.from || tr !== fr)) {
      const rr = tr === 'in' ? 1 : 0;
      addPool((e.to * 2 + rr) * 2 + sb, e.to, rr, i);
    }
  }

  const ranked: Pool[] = [];
  for (const p of pools.values()) {
    if (p.is.length < 2) continue;
    let lo = Number.POSITIVE_INFINITY;
    let hi = Number.NEGATIVE_INFINITY;
    for (const idx of p.is) {
      const s = group[idx] as Stretch;
      if (s.lo < lo) lo = s.lo;
      if (s.hi > hi) hi = s.hi;
      if (s.e && ((s.e.from === p.h && s.as) || (s.e.to === p.h && s.ae))) p.th = 1;
    }
    const hn = nodes[p.h];
    p.sp = hi - lo;
    if (hn) {
      p.cx = hn.station.x + hn.station.width / 2;
      p.cy = hn.station.y + hn.station.height / 2;
    }
    ranked.push(p);
  }
  if (ranked.length === 0)
    return group.map((s) => ({ st: [s], lo: s.lo, hi: s.hi, ln: s.ln, pt: s.pt }));
  ranked.sort(
    (a, b) =>
      b.is.length - a.is.length ||
      b.th - a.th ||
      b.sp - a.sp ||
      a.cx - b.cx ||
      a.cy - b.cy ||
      a.rr - b.rr,
  );

  const hubDir = (s: Stretch, e: RouteEdge, h: number, rr: number) =>
    rr === 0 ? s.td : e.to === h ? s.td : -s.td;

  const canShare = (ia: number, ib: number, h: number, rr: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    const ea = sa.e;
    const eb = sb.e;
    return (
      !!ea &&
      !!eb &&
      sa.r !== sb.r &&
      !((ea.from === eb.from && ea.to === eb.to) || (ea.from === eb.to && ea.to === eb.from)) &&
      hubDir(sa, ea, h, rr) === hubDir(sb, eb, h, rr) &&
      noArrowCollision(sa, sb)
    );
  };

  const canPair = (ia: number, ib: number, h: number, rr: number): boolean => {
    const sa = group[ia] as Stretch;
    const sb = group[ib] as Stretch;
    return Math.min(sa.hi, sb.hi) - Math.max(sa.lo, sb.lo) > 0.5 && canShare(ia, ib, h, rr);
  };

  const assigned = new Uint8Array(m);
  const availFlag = new Uint8Array(m);
  const visited = new Uint8Array(m);
  const comps: number[][] = [];
  const unitOf = new Int32Array(m).fill(-1);

  for (const pool of ranked) {
    const avail = pool.is.filter((idx) => !assigned[idx]);
    if (avail.length < 2) continue;
    availFlag.fill(0);
    visited.fill(0);
    for (const idx of avail) availFlag[idx] = 1;
    const splitStrict = (ia: number, ib: number): boolean => {
      for (let oi = 0; oi < m; oi++) {
        if (
          oi === ia ||
          oi === ib ||
          (availFlag[oi] && canShare(ia, oi, pool.h, pool.rr) && canShare(ib, oi, pool.h, pool.rr))
        ) {
          continue;
        }
        const wa = besideIdx(ia, oi);
        if (Math.abs(wa) < WEAK) continue;
        const wb = besideIdx(ib, oi);
        if (Math.abs(wb) >= WEAK && Math.sign(wa) !== Math.sign(wb)) return true;
      }
      return false;
    };
    for (const seed of avail) {
      if (visited[seed]) continue;
      const comp = [seed];
      visited[seed] = 1;
      for (let q = 0; q < comp.length; q++) {
        const cur = comp[q] as number;
        for (const cand of avail) {
          if (visited[cand] || !canPair(cur, cand, pool.h, pool.rr)) continue;
          if (!comp.every((k) => canShare(k, cand, pool.h, pool.rr) && !splitStrict(k, cand))) {
            continue;
          }
          visited[cand] = 1;
          comp.push(cand);
        }
      }
      if (comp.length >= 2) {
        for (const idx of comp) {
          assigned[idx] = 1;
          unitOf[idx] = comps.length;
        }
        comps.push(comp);
      }
    }
  }

  if (comps.length > 0) {
    const poolsOf: Pool[][] = Array.from({ length: m }, () => []);
    for (const pool of ranked) for (const idx of pool.is) (poolsOf[idx] as Pool[]).push(pool);
    const apartOnLine = (ia: number, ib: number) =>
      Math.max((group[ia] as Stretch).lo, (group[ib] as Stretch).lo) -
        Math.min((group[ia] as Stretch).hi, (group[ib] as Stretch).hi) >=
      JOIN_CLEAR;
    const shareHub = (ia: number, ib: number) =>
      (poolsOf[ia] as Pool[]).some((p) => p.is.includes(ib) && canShare(ia, ib, p.h, p.rr));
    const hasDrawn = (from: number, to: number, style: 'solid' | 'dashed') =>
      drawn.has((from * stride + to) * 2 + (style === 'dashed' ? 1 : 0));
    const crossLinked = (ia: number, ib: number): boolean => {
      const sa = group[ia] as Stretch;
      const sb = group[ib] as Stretch;
      const ea = sa.e;
      const eb = sb.e;
      return (
        !!ea?.style &&
        !!eb &&
        ea.style === eb.style &&
        sa.td === sb.td &&
        hasDrawn(ea.from, eb.to, ea.style) &&
        hasDrawn(eb.from, ea.to, ea.style) &&
        noArrowCollision(sa, sb)
      );
    };
    const ledOn = (ia: number, ib: number): boolean => {
      const sa = group[ia] as Stretch;
      const sb = group[ib] as Stretch;
      const aFirst = sa.td === 1 ? sa.lo < sb.lo : sa.hi > sb.hi;
      const first = (aFirst ? sa : sb).e;
      const later = (aFirst ? sb : sa).e;
      return (
        !!first?.style &&
        !!later &&
        (first.from === later.from ||
          first.to === later.to ||
          hasDrawn(first.from, later.to, first.style))
      );
    };
    const splitBetween = (ia: number, ib: number, own: ReadonlySet<number>): boolean => {
      for (let oi = 0; oi < m; oi++) {
        if (own.has(oi)) continue;
        const wa = besideIdx(ia, oi);
        if (Math.abs(wa) < WEAK) continue;
        const wb = besideIdx(ib, oi);
        if (Math.abs(wb) >= WEAK && Math.sign(wa) !== Math.sign(wb)) return true;
      }
      return false;
    };
    for (let grew = true; grew; ) {
      grew = false;
      for (const pool of ranked) {
        for (const i of pool.is) {
          for (const j of pool.is) {
            if (j <= i) continue;
            const ui = unitOf[i] as number;
            const uj = unitOf[j] as number;
            if ((ui < 0 && uj < 0) || (ui >= 0 && ui === uj)) continue;
            if (!canPair(i, j, pool.h, pool.rr)) continue;
            const a = ui >= 0 ? (comps[ui] as number[]) : [i];
            const b = uj >= 0 ? (comps[uj] as number[]) : [j];
            if (
              !a.every((ma) =>
                b.every(
                  (mc) =>
                    shareHub(ma, mc) ||
                    crossLinked(ma, mc) ||
                    (apartOnLine(ma, mc) && ledOn(ma, mc)),
                ),
              )
            ) {
              continue;
            }
            const both = [...a, ...b];
            const hd = (group[i] as Stretch).td;
            if (!both.every((idx) => (group[idx] as Stretch).td === hd)) continue;
            if (splitBetween(i, j, new Set(both))) continue;
            const at = ui >= 0 ? ui : uj;
            if (ui >= 0 && uj >= 0) comps[uj] = [];
            comps[at] = both;
            for (const idx of both) {
              unitOf[idx] = at;
              assigned[idx] = 1;
            }
            grew = true;
          }
        }
      }
    }
  }

  const units: TrunkUnit[] = [];
  for (const comp of comps) {
    if (comp.length < 2) continue;
    const tid = allocTrunkId();
    units.push(
      makeUnit(
        comp.map((idx) => {
          const s = group[idx] as Stretch;
          s.tk = tid;
          return s;
        }),
      ),
    );
  }
  for (let i = 0; i < m; i++) {
    if (!assigned[i]) {
      const s = group[i] as Stretch;
      units.push({ st: [s], lo: s.lo, hi: s.hi, ln: s.ln, pt: s.pt });
    }
  }
  return units;
}

let sideScratch = new Float64Array(256);

function spread(
  line: LineEntry,
  rawBeside: (s: Stretch, t: Stretch, up: boolean) => number,
  nodes: readonly RouteNode[],
  loopNodes: readonly RouteNode[],
  drawn: ReadonlySet<number>,
  stride: number,
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  allocTrunkId: () => number,
  tight: Shoulders,
  lines: readonly LineEntry[],
): void {
  const { up, fx } = line;
  // `apart`: what is set more than a track apart. 3: an arrowhead and the end beside it on its node
  // (`headBeside`), and a rail into a node and one drawn alike out of the same side two tracks
  // (`passesBy`); 2: every end beside an arrowhead alike; 1: only the rail out beside the rail in, as
  // before arrowheads were told apart; 0: nothing. Where the line has no room for one, it is settled
  // again with the next.
  const settle = (group: Stretch[], apart: 0 | 1 | 2 | 3 = 3): void => {
    const m = group.length;
    if (m < 2) return;
    for (let i = 0; i < m; i++) (group[i] as Stretch).gi = i;
    const m2 = m * m;
    if (sideScratch.length < m2)
      sideScratch = new Float64Array(Math.max(m2, sideScratch.length * 2));
    const mat = sideScratch;
    mat.fill(9, 0, m2);
    const besideIdx = (ia: number, ib: number): number => {
      if (ia === ib) return 0;
      const slot = ia * m + ib;
      let v = mat[slot] as number;
      if (v === 9) {
        v = rawBeside(group[ia] as Stretch, group[ib] as Stretch, up);
        mat[slot] = v;
        mat[ib * m + ia] = v === 0 ? 0 : -v;
      }
      return v;
    };

    const units = buildTrunkUnits(group, nodes, drawn, stride, besideIdx, allocTrunkId);
    for (const u of units) if (u.st.length > 1) for (const s of u.st) s.sh = true;
    const n = units.length;
    if (n < 2) return;

    const pref = new Float64Array(n * n);
    for (let i = 0; i < n; i++) {
      const sa = (units[i] as TrunkUnit).st;
      for (let j = i + 1; j < n; j++) {
        let sSum = 0;
        let sCnt = 0;
        let wSum = 0;
        let wCnt = 0;
        for (const s of sa) {
          for (const t of (units[j] as TrunkUnit).st) {
            const w = besideIdx(s.gi, t.gi);
            if (w === 0) continue;
            if (Math.abs(w) >= WEAK) {
              sSum += w;
              sCnt++;
            } else {
              wSum += w;
              wCnt++;
            }
          }
        }
        const w = sCnt > 0 && sSum !== 0 ? sSum : wCnt > 0 ? wSum / wCnt : 0;
        pref[i * n + j] = w;
        pref[j * n + i] = w === 0 ? 0 : -w;
      }
    }
    keepBundles(units, pref, n);

    const rem = Array.from({ length: n }, (_, i) => i);
    const ordered: number[] = [];
    while (rem.length > 0) {
      let bestPos = 0;
      let bestIdx = -1;
      let bestIn = Number.POSITIVE_INFINITY;
      let bestNet = Number.POSITIVE_INFINITY;
      for (let ri = 0; ri < rem.length; ri++) {
        const i = rem[ri] as number;
        const row = i * n;
        let inW = 0;
        let net = 0;
        for (const j of rem) {
          if (i === j) continue;
          const w = pref[row + j] as number;
          if (w > 0) inW += w;
          net += w;
        }
        const ui = units[i] as TrunkUnit;
        const ub = bestIdx >= 0 ? (units[bestIdx] as TrunkUnit) : undefined;
        if (
          inW < bestIn - 1e-9 ||
          (Math.abs(inW - bestIn) <= 1e-9 &&
            (net < bestNet - 1e-9 ||
              (Math.abs(net - bestNet) <= 1e-9 && ub && (ui.ln - ub.ln || ui.lo - ub.lo) < 0)))
        ) {
          bestPos = ri;
          bestIdx = i;
          bestIn = inW;
          bestNet = net;
        }
      }
      rem.splice(bestPos, 1);
      ordered.push(bestIdx);
    }
    for (let pass = 0; pass < n; pass++) {
      let swapped = false;
      for (let k = 0; k + 1 < n; k++) {
        const i = ordered[k] as number;
        const j = ordered[k + 1] as number;
        if ((pref[i * n + j] as number) > 1e-9) {
          ordered[k] = j;
          ordered[k + 1] = i;
          swapped = true;
        }
      }
      if (!swapped) break;
    }

    const sortedUnits = ordered.map((i) => units[i] as TrunkUnit);
    const tracks = new Float64Array(n);
    let maxTrack = 0;
    let port = false;
    let set = false;
    // whether a rail out of a node stands two tracks from an arrowhead beside it (`passesBy`)
    let passed = false;
    for (let i = 0; i < n; i++) {
      const ui = sortedUnits[i] as TrunkUnit;
      if (ui.pt) port = true;
      let t = 0;
      for (let j = 0; j < i; j++) {
        const uj = sortedUnits[j] as TrunkUnit;
        if (Math.min(ui.hi, uj.hi) - Math.max(ui.lo, uj.lo) > -0.5) {
          const by =
            apart === 0 || !ui.pt || !uj.pt
              ? 1
              : apart !== 2 && passesBy(ui, uj)
                ? 2
                : apart !== 1 && headBeside(ui, uj)
                  ? HEAD_TRACKS
                  : 1;
          if (by > 1 && (tracks[j] as number) + by > t) set = true;
          if (by === 2 && (tracks[j] as number) + by > t) passed = true;
          t = Math.max(t, (tracks[j] as number) + by);
        }
      }
      tracks[i] = t;
      if (t > maxTrack) maxTrack = t;
    }
    if (maxTrack === 0) return;

    // beside a loop the rails keep to the half of the station it leaves free, where that half holds them
    // `CLEAR_GAP` apart: with more, they would stand on one track, which is worse than the loop's side
    const half = loopNodes.length > 0 ? loopBias(group, up, fx, loopNodes) : undefined;
    const bias = half && maxTrack * CLEAR_GAP <= LOOP_SIDE_WIDTH_AT_MOST ? half : undefined;
    const bottomSpan = port && !bias ? bottomPortSpan(group, up, fx, nodes) : undefined;
    const maxR = bottomSpan !== undefined ? Math.min(BOTTOM_PORT_WIDTH_AT_MOST, bottomSpan) : 0;
    // (above a station with a loop the rails keep to the left half: within its shoulder, where it is tight)
    let loopSide = LOOP_SIDE_WIDTH_AT_MOST;
    if (bias === 'negative' && tight.size > 0) {
      for (const n of loopNodes) {
        if (Math.abs(fx - (n.station.x + n.station.width / 2)) < 1) {
          loopSide = Math.min(loopSide, tight.get(n)?.[0] ?? loopSide);
        }
      }
    }
    const room = bias
      ? Math.min(loopSide, Math.max(LOOP_SIDE_WIDTH, maxTrack * MIN_GAP))
      : bottomSpan !== undefined
        ? Math.min(maxR, Math.max(Math.min(BOTTOM_PORT_WIDTH, maxR), maxTrack * MIN_GAP))
        : port
          ? Math.min(
              PORT_WIDTH_AT_MOST,
              Math.max(PORT_WIDTH, maxTrack * (passed ? APART_AT_LEAST : MIN_GAP)),
            )
          : Math.max(BUNDLE_WIDTH, maxTrack * MIN_GAP);
    let gap = Math.min(GAP, room / maxTrack);
    let shift = 0;
    // whether the tracks stand far enough apart for those set more than a track apart to be told apart
    let roomy = bias !== undefined && gap >= APART_AT_LEAST;
    if (!bias) {
      // how far the lanes may reach either way: `soft` keeps the room the grid keeps round nodes,
      // names and zone borders; `firm` yields only the extra air beside borders and above stations
      // so crowded corridors still stay `CLEAR_GAP` apart, also where `soft` has too little room even
      // for `TIGHT_GAP`; `hard` keeps only off stations, names and walls, for a track with too little
      // room for either
      const soft = { min: -room, max: room };
      const far = Math.max(room, maxTrack * GAP);
      const firm = { min: -far, max: far };
      const hard = { min: -far, max: far };
      // the nearest zone border on each side of the line, and the nearest node, name or wall: how far off
      const borderAt = { min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY };
      const solidAt = { min: Number.NEGATIVE_INFINITY, max: Number.POSITIVE_INFINITY };
      let gLo = Number.POSITIVE_INFINITY;
      let gHi = Number.NEGATIVE_INFINITY;
      for (const s of group) {
        if (s.lo < gLo) gLo = s.lo;
        if (s.hi > gHi) gHi = s.hi;
      }
      gLo += 1;
      gHi -= 1;
      const clampBox = (
        b: { min: number; max: number },
        box: Rect,
        pad: number,
        bottomPad = pad,
      ) => {
        const par0 = up ? box.y : box.x;
        const par1 = par0 + (up ? box.height : box.width);
        if (gHi <= par0 || gLo >= par1) return;
        const perp0 = up ? box.x : box.y;
        const perp1 = perp0 + (up ? box.width : box.height);
        if (perp1 <= fx) b.min = Math.max(b.min, perp1 + (up ? pad : bottomPad) - fx);
        else if (perp0 >= fx) b.max = Math.min(b.max, perp0 - pad - fx);
      };
      for (const nd of nodes) {
        if (nd.groupBorder) continue;
        clampBox(soft, nd.area, NODE_KEEP_OUT, NODE_BOTTOM_CLEAR);
        clampBox(solidAt, nd.area, 0);
        if (nd.labelArea) {
          clampBox(soft, nd.labelArea, NODE_KEEP_OUT, NODE_BOTTOM_CLEAR);
          clampBox(solidAt, nd.labelArea, 0);
        }
        clampBox(firm, nd.station, HARD_CLEAR);
        if (nd.labelArea) clampBox(firm, nd.labelArea, HARD_CLEAR, NODE_BOTTOM_CLEAR);
        if (!up && gHi > nd.area.x && gLo < nd.area.x + nd.area.width) {
          const areaBottom = nd.area.y + nd.area.height;
          if (areaBottom <= fx) firm.min = Math.max(firm.min, areaBottom + NODE_BOTTOM_CLEAR - fx);
        }
        clampBox(hard, nd.station, HARD_CLEAR);
        if (nd.labelArea) clampBox(hard, nd.labelArea, HARD_CLEAR);
      }
      const clampB = (b: number) => {
        if (b < fx) {
          soft.min = Math.max(soft.min, b + BORDER_KEEP_OUT - fx);
          firm.min = Math.max(firm.min, b + HARD_CLEAR - fx);
          borderAt.min = Math.max(borderAt.min, b - fx);
        } else if (b > fx) {
          soft.max = Math.min(soft.max, b - BORDER_KEEP_OUT - fx);
          firm.max = Math.min(firm.max, b - HARD_CLEAR - fx);
          borderAt.max = Math.min(borderAt.max, b - fx);
        }
      };
      for (const { rect } of groups) {
        const par0 = up ? rect.y : rect.x;
        if (gHi <= par0 || gLo >= par0 + (up ? rect.height : rect.width)) continue;
        const p0 = up ? rect.x : rect.y;
        clampB(p0);
        clampB(p0 + (up ? rect.width : rect.height));
      }
      for (const w of walls) {
        clampBox(soft, w, WALL_KEEP_OUT);
        clampBox(firm, w, HARD_CLEAR);
        clampBox(hard, w, 2);
        clampBox(solidAt, w, 0);
      }
      if (port && bottomSpan === undefined) {
        const clampStation = (nd: RouteNode | undefined, s: Stretch, atStart: boolean) => {
          if (!nd || nd.groupBorder) return;
          if (up) {
            const cy = nd.station.y + nd.station.height / 2;
            if (Math.abs(s.lo - cy) < 1 && s.hi > cy + 0.5) return;
          }
          const [p0, p1] = sideRoom(nd, up, sideMet(s, atStart, up) ?? 'top', tight);
          if (
            fx >= (up ? nd.station.x : nd.station.y) + 1 &&
            fx <= (up ? nd.station.x + nd.station.width : nd.station.y + nd.station.height) - 1
          ) {
            for (const b of [soft, firm, hard]) {
              b.min = Math.max(b.min, p0 - fx);
              b.max = Math.min(b.max, p1 - fx);
            }
          }
        };
        for (const s of group) {
          if (!s.pt || !s.e) continue;
          if (s.as) clampStation(nodes[s.e.from], s, true);
          if (s.ae) clampStation(nodes[s.e.to], s, false);
        }
      }
      const fitsClear = (b: { min: number; max: number }) => b.max - b.min >= maxTrack * CLEAR_GAP;
      const fitsTight = (b: { min: number; max: number }) =>
        b.max - b.min >= maxTrack * (TIGHT_GAP + 0.05);
      const softTight = fitsTight(soft);
      const softClear = softTight && fitsClear(soft) && gap >= CLEAR_GAP;
      roomy = softClear && Math.min(gap, (soft.max - soft.min) / maxTrack) >= APART_AT_LEAST;
      const firmClear = !softClear && fitsClear(firm);
      const within = softClear
        ? soft
        : firmClear
          ? firm
          : softTight
            ? soft
            : fitsTight(hard)
              ? hard
              : undefined;
      if (within) {
        const avail = (within.max - within.min) / maxTrack;
        gap = firmClear ? CLEAR_GAP : Math.max(TIGHT_GAP, Math.min(gap, avail));
        const half = (maxTrack * gap) / 2;
        if (firmClear && soft.min <= soft.max) {
          const want = -half < soft.min ? soft.min + half : half > soft.max ? soft.max - half : 0;
          const mid = 2 * half > soft.max - soft.min ? (soft.min + soft.max) / 2 : want;
          shift = Math.min(within.max - half, Math.max(within.min + half, mid));
        } else if (-half < within.min) shift = within.min + half;
        else if (half > within.max) shift = within.max - half;
        // Rails right beside a zone's border (`BESIDE_BORDER`) read as part of its frame: where they
        // have room, apart as they are, they stand off it, a track and else `OFF_BORDER_AT_LEAST`, and
        // no nearer than that to the node, name or wall on their other side. Not where one of them
        // meets a node on the line, whose side they share out; nor where rails of another line of the
        // grid run beside them within two tracks: moved towards those, they would change sides with them
        if (
          softClear &&
          !port &&
          (shift - half < borderAt.min + BESIDE_BORDER ||
            shift + half > borderAt.max - BESIDE_BORDER)
        ) {
          for (const off of [GAP, OFF_BORDER_AT_LEAST]) {
            const lo = Math.max(soft.min, borderAt.min + off, solidAt.min + off);
            const hi = Math.min(soft.max, borderAt.max - off, solidAt.max - off);
            if (hi - lo < 2 * half - 0.01) continue;
            const to = Math.min(hi - half, Math.max(lo + half, shift));
            const from = fx + Math.min(shift, to) - half - 2 * GAP;
            const till = fx + Math.max(shift, to) + half + 2 * GAP;
            if (
              !lines.some(
                (l) =>
                  l !== line &&
                  l.up === up &&
                  l.fx > from &&
                  l.fx < till &&
                  l.st.some((s) => s.hi > gLo && s.lo < gHi),
              )
            ) {
              shift = to;
            }
            break;
          }
        }
      }
    }
    if (set && !roomy) {
      settle(group, (apart - 1) as 0 | 1 | 2);
      return;
    }
    for (let i = 0; i < n; i++) {
      const k = tracks[i] as number;
      const offset =
        bias === 'negative'
          ? (k - maxTrack) * gap
          : bias === 'positive'
            ? k * gap
            : (k - maxTrack / 2) * gap + shift;
      for (const s of (sortedUnits[i] as TrunkUnit).st) {
        s.o = offset;
        s.sh = true;
      }
    }
  };
  if (line.st.length < 2) return;
  line.st.sort((a, b) => a.lo - b.lo);
  let group: Stretch[] = [];
  let end = Number.NEGATIVE_INFINITY;
  for (const stretch of line.st) {
    if (stretch.lo < end - 0.5) group.push(stretch);
    else {
      if (group.length >= 2) settle(group);
      group = [stretch];
    }
    if (stretch.hi > end) end = stretch.hi;
  }
  if (group.length >= 2) settle(group);
}

function keepApart(wanted: readonly number[], gaps: readonly number[]): number[] {
  const before = [0];
  for (let i = 0; i + 1 < wanted.length; i++)
    before.push((before[i] as number) + (gaps[i] as number));
  const pools: Array<{ sum: number; count: number }> = [];
  for (let i = 0; i < wanted.length; i++) {
    let sum = (wanted[i] as number) - (before[i] as number);
    let count = 1;
    while (pools.length > 0) {
      const last = pools[pools.length - 1] as { sum: number; count: number };
      if (last.sum / last.count <= sum / count) break;
      sum += last.sum;
      count += last.count;
      pools.pop();
    }
    pools.push({ sum, count });
  }
  const result: number[] = [];
  for (const { sum, count } of pools) {
    for (let k = 0; k < count; k++) result.push(sum / count + (before[result.length] as number));
  }
  return result;
}

function sideToTurnOff(a: Stretch, aAt: number, b: Stretch, bAt: number): number {
  let vote = 0;
  const aLo = a.lo + (a.a0?.o ?? 0);
  const aHi = a.hi + (a.a1?.o ?? 0);
  const bLo = b.lo + (b.a0?.o ?? 0);
  const bHi = b.hi + (b.a1?.o ?? 0);
  const check = (
    end: number,
    to: number | undefined,
    oLo: number,
    oHi: number,
    oAt: number,
    sgn: number,
  ) => {
    if (to !== undefined && end > oLo + 0.5 && end < oHi - 0.5) vote += sgn * Math.sign(to - oAt);
  };
  check(aLo, a.l0, bLo, bHi, bAt, 1);
  check(aHi, a.l1, bLo, bHi, bAt, 1);
  check(bLo, b.l0, aLo, aHi, aAt, -1);
  check(bHi, b.l1, aLo, aHi, aAt, -1);
  const sameEnd = (eA: number, eB: number, toA: number | undefined, toB: number | undefined) => {
    if (Math.abs(eA - eB) > 0.5 || toA === undefined || toB === undefined) return;
    const wA = Math.sign(toA - bAt);
    const wB = Math.sign(toB - aAt);
    if (wA !== 0 && wB !== 0 && wA !== wB) vote += wA;
  };
  sameEnd(aLo, bLo, a.l0, b.l0);
  sameEnd(aHi, bHi, a.l1, b.l1);
  return vote;
}

interface SepItem {
  st: Stretch[];
  r: number;
  rs: Set<number> | undefined;
  fx: number;
  lo: number;
  hi: number;
}

/**
 * Where a stretch is drawn along its line: from corner to corner, each moved with the lane of the stretch
 * that turns off there.
 */
const drawnLo = (s: Stretch): number => s.lo + (s.a0?.o ?? 0);
const drawnHi = (s: Stretch): number => s.hi + (s.a1?.o ?? 0);

/** The rails on the lines of one way (`up`): each a stretch of its own, or a trunk as one; as drawn. */
function sepItems(lines: readonly LineEntry[], up: boolean): SepItem[] {
  const items: SepItem[] = [];
  for (const line of lines) {
    if (line.up !== up) continue;
    let byTrunk: Map<number, Stretch[]> | undefined;
    for (const s of line.st) {
      if (s.tk > 0) {
        byTrunk ??= new Map();
        const list = byTrunk.get(s.tk);
        if (list) list.push(s);
        else byTrunk.set(s.tk, [s]);
      } else {
        items.push({ st: [s], r: s.r, rs: undefined, fx: line.fx, lo: drawnLo(s), hi: drawnHi(s) });
      }
    }
    if (byTrunk) {
      for (const st of byTrunk.values()) {
        let lo = Number.POSITIVE_INFINITY;
        let hi = Number.NEGATIVE_INFINITY;
        const rs = new Set<number>();
        for (const s of st) {
          lo = Math.min(lo, drawnLo(s));
          hi = Math.max(hi, drawnHi(s));
          rs.add(s.r);
        }
        items.push({ st, r: -1, rs, fx: line.fx, lo, hi });
      }
    }
  }
  return items;
}

const pinnedItem = (item: SepItem) => item.st.some((s) => s.pt);

/** Whether two items carry a route in common. */
function sharesRoute(a: SepItem, b: SepItem): boolean {
  if (!a.rs && !b.rs) return a.r === b.r;
  if (!a.rs) return (b.rs as Set<number>).has(a.r);
  if (!b.rs) return a.rs.has(b.r);
  for (const id of a.rs) if (b.rs.has(id)) return true;
  return false;
}

/**
 * How far an item of `separate` standing at `at` may be moved either way before it would stand over
 * a station, the name of a node or a wall beside its run: `HARD_CLEAR` off them, as the lanes of
 * `spread` keep where their track has no more room, or as near as it stands to them already. What the
 * item already stands over does not hold it.
 */
function freeBetween(
  item: SepItem,
  at: number,
  up: boolean,
  nodes: readonly RouteNode[],
  walls: readonly Rect[],
  tight: Shoulders,
): [min: number, max: number] {
  let min = Number.NEGATIVE_INFINITY;
  let max = Number.POSITIVE_INFINITY;
  const from = item.lo + 1;
  const to = item.hi - 1;
  const beside = (box: Rect): void => {
    const par0 = up ? box.y : box.x;
    if (to <= par0 || from >= par0 + (up ? box.height : box.width)) return;
    const perp0 = up ? box.x : box.y;
    const perp1 = perp0 + (up ? box.width : box.height);
    if (perp1 <= at) min = Math.max(min, Math.min(at, perp1 + HARD_CLEAR));
    else if (perp0 >= at) max = Math.min(max, Math.max(at, perp0 - HARD_CLEAR));
  };
  for (const nd of nodes) {
    if (nd.groupBorder) continue;
    beside(nd.station);
    if (nd.labelArea) beside(nd.labelArea);
  }
  for (const w of walls) beside(w);
  // a rail that meets a node on its line stays on the side of its station, as in `spread`
  for (const s of item.st) {
    if (!s.pt || !s.e) continue;
    for (const atStart of [true, false]) {
      if (atStart ? !s.as : !s.ae) continue;
      const nd = nodes[atStart ? s.e.from : s.e.to];
      if (!nd || nd.groupBorder) continue;
      if (up) {
        // one that leaves downward begins below the node's name, where it has more room
        const cy = nd.station.y + nd.station.height / 2;
        if (Math.abs(s.lo - cy) < 1 && s.hi > cy + 0.5) continue;
      }
      const [p0, p1] = sideRoom(nd, up, sideMet(s, atStart, up) ?? 'top', tight);
      min = Math.max(min, Math.min(at, p0));
      max = Math.min(max, Math.max(at, p1));
    }
  }
  return [min, max];
}

function separate(
  lines: readonly LineEntry[],
  nodes: readonly RouteNode[],
  walls: readonly Rect[],
  tight: Shoulders,
): void {
  const turnItems = (a: SepItem, aAt: number, b: SepItem, bAt: number): number => {
    let vote = 0;
    for (const sa of a.st) for (const sb of b.st) vote += sideToTurnOff(sa, aAt, sb, bAt);
    return Math.sign(vote);
  };
  for (const up of [false, true]) {
    const items = sepItems(lines, up);
    const len = items.length;
    if (len < 2) continue;
    const at = (item: SepItem) => item.fx + (item.st[0] as Stretch).o;
    // an arrowhead and the end beside it on its node stand an arrowhead's width apart, as in `spread`
    const apartOf = (a: SepItem, b: SepItem) =>
      pinnedItem(a) && pinnedItem(b) && headBeside(a, b) ? HEAD_WIDTH : GAP;
    const cluster = new Int32Array(len);
    const root = (i: number): number => {
      let r = i;
      while (cluster[r] !== r) r = cluster[r] as number;
      cluster[i] = r;
      return r;
    };
    for (let round = 0; round < SEPARATE_ROUNDS; round++) {
      items.sort((a, b) => at(a) - at(b) || a.fx - b.fx || a.lo - b.lo);
      for (let i = 0; i < len; i++) cluster[i] = i;
      const tooNear: number[] = [];
      for (let i = 0; i < len; i++) {
        const a = items[i] as SepItem;
        const aAt = at(a);
        for (let j = i + 1; j < len; j++) {
          const b = items[j] as SepItem;
          const dist = at(b) - aAt;
          if (dist > HEAD_WIDTH + 0.01) break;
          if (Math.min(a.hi, b.hi) - Math.max(a.lo, b.lo) <= BESIDE || sharesRoute(a, b)) continue;
          const need = apartOf(a, b);
          if (dist > need + 0.01) continue;
          cluster[root(j)] = root(i);
          if (a.fx !== b.fx && dist < need - 0.01) tooNear.push(i);
        }
      }
      if (tooNear.length === 0) break;
      const solve = new Set(tooNear.map(root));
      const members = new Map<number, number[]>();
      for (let i = 0; i < len; i++) {
        const r = root(i);
        if (!solve.has(r)) continue;
        const list = members.get(r);
        if (list) list.push(i);
        else members.set(r, [i]);
      }
      for (const list of members.values()) {
        // the room each rail has where it stands: a rail is not put before one it cannot stand before
        const roomOf = new Map<number, [number, number]>();
        const room = (i: number): [number, number] => {
          let r = roomOf.get(i);
          if (!r) {
            const item = items[i] as SepItem;
            r = freeBetween(item, at(item), up, nodes, walls, tight);
            roomOf.set(i, r);
          }
          return r;
        };
        for (let pass = 0; pass < list.length; pass++) {
          let moved = false;
          for (let k = 1; k < list.length; k++) {
            const bIdx = list[k] as number;
            const b = items[bIdx] as SepItem;
            let target = -1;
            for (let j = k - 1; j >= 0; j--) {
              const a = items[list[j] as number] as SepItem;
              if (a.fx === b.fx) break;
              if (room(bIdx)[0] > room(list[j] as number)[1] - CLEAR_GAP) break;
              const pref = turnItems(a, at(a), b, at(b));
              if (pref < 0) break;
              if (pref > 0) target = j;
            }
            if (target >= 0) {
              list.splice(k, 1);
              list.splice(target, 0, bIdx);
              moved = true;
            }
          }
          if (!moved) break;
        }
        const wanted = list.map((i) => at(items[i] as SepItem));
        const gaps = list.slice(0, -1).map((i, k) => {
          const a = items[i] as SepItem;
          const b = items[list[k + 1] as number] as SepItem;
          return a.fx === b.fx ? (wanted[k + 1] as number) - (wanted[k] as number) : apartOf(a, b);
        });
        // apart within the room the stations, names and walls beside each rail leave: one that
        // would be pushed over the name of a node stays clear of it, and the others give way. Where
        // that room is less than the rails ask, they stand nearer in it, down to `CLEAR_GAP`; with no
        // room even for that, they are set apart around where they stood
        const free = list.map(room);
        const around = keepApart(wanted, gaps);
        let placed = around;
        for (const share of SEPARATE_SHARES) {
          const apart = gaps.map((gap) => Math.max(Math.min(gap, CLEAR_GAP), gap * share));
          const within = around.map((position, k) => {
            const [min, max] = free[k] as [number, number];
            return Math.min(max, Math.max(min, position));
          });
          for (let k = 1; k < within.length; k++) {
            const least = (within[k - 1] as number) + (apart[k - 1] as number);
            within[k] = Math.min(
              (free[k] as [number, number])[1],
              Math.max(within[k] as number, least),
            );
          }
          for (let k = within.length - 2; k >= 0; k--) {
            const most = (within[k + 1] as number) - (apart[k] as number);
            within[k] = Math.max(
              (free[k] as [number, number])[0],
              Math.min(within[k] as number, most),
            );
          }
          if (
            within.every(
              (position, k) =>
                k === 0 || position - (within[k - 1] as number) >= (apart[k - 1] as number) - 0.01,
            )
          ) {
            placed = within;
            break;
          }
        }
        placed.forEach((position, k) => {
          const item = items[list[k] as number] as SepItem;
          const nextOffset = position - item.fx;
          for (const s of item.st) {
            s.o = nextOffset;
            s.sh = true;
          }
        });
      }
    }
  }
}

/** Two rails run side by side where they run beside each other along this much. */
const LONG_BESIDE = 300;
/** Nearer than this, two rails drawn alike read as one double line. */
const DOUBLE_LINE = 2 * GAP;
/** How far apart two rails that run side by side are moved, where there is room. */
const WIDE_GAP = 40;
/** The least that moving them apart must give, or they stay where they are. */
const WIDE_AT_LEAST = 20;
/** The least a leg keeps between its two corners, or between its corner and its node. */
const LEG_LEAST = JOIN_CLEAR;
/** The least a leg keeps that ends in an arrowhead: its corner, the arrowhead, and a little. */
const ARROW_LEG_LEAST = 24;
/**
 * How far a leg that a move lengthens may come to run beside another rail drawn alike, nearer
 * than `DOUBLE_LINE`, where the line it lies on did not run beside it as far before.
 */
const LEG_BESIDE_AT_MOST = 20;
/**
 * How far a rail's end may slide along its station's face, off the middle of the station, where
 * two rails that end at nodes are moved apart: the router meets a station on the lines through
 * its middle only. On a zone's border, how far off the line the router met it on.
 */
const END_SLIDE_AT_MOST = 10;
/** A rail this near a zone's border lies on it: the two are drawn as one line. */
const ON_BORDER = 0.5;
/** A rail nearer a zone's border than this runs right beside it (`BORDER_KEEP_OUT`, and a little). */
const BESIDE_BORDER = 6;
/** How far a rail runs on a border, or beside it, to be moved off it. */
const ON_BORDER_AT_LEAST = 30;
/** The least a rail that is moved off a border must then stand from it, or it stays. */
const OFF_BORDER_AT_LEAST = 8;
/** How near a moved rail may come to a node, a zone's border and a wall: as near as the grid's lines. */
const NODE_CLEAR = 8;
const ZONE_CLEAR = 12;
const WALL_CLEAR = 6;
/** How far out of the drawing a moved rail may go: as far as a bundle on its outermost line. */
const OUTSIDE_AT_MOST = ZONE_CLEAR + BUNDLE_WIDTH;
/**
 * The moves a rail may make one way, as ranges in order: the least, the most, and how many zone
 * borders a move in the range crosses.
 */
type Moves = ReadonlyArray<readonly [number, number, number]>;
/** Those of a rail that stays where it is. */
const STAY: Moves = [[0, 0, 0]];

/**
 * Moves two rails apart that may not share a track and still run side by side, a few units
 * apart: drawn alike (solid or dashed), they read as one double line, and where they turn into
 * other rails it cannot be told which goes where. So are two rails, however short, that turn off
 * at both ends of the run they share with their corners meeting there, such as the two lines that
 * cross where two sources each lead to the same two targets: drawn as one closed loop, or as the
 * rungs of a ladder. Each is moved off the other, towards
 * `WIDE_GAP` between them, as far as there is room: no nearer to a node, a zone's border or a
 * wall than the grid's lines are, nor nearer to another rail beside it than `GAP` (`WIDE_GAP` to
 * one beside it as long, or meeting it so); no leg shorter than its corners, or its arrowhead; no
 * leg lengthened to run beside another rail drawn alike as a double line, along more than
 * `LEG_BESIDE_AT_MOST`, where the line it lies on did not before; and no crossing
 * with another rail made or undone. A rail that meets a node on the line stays, and so does one
 * that stands in a node, its name or a wall, where `spread` had too little room to keep it out.
 * A zone's border is no wall to a rail one of whose legs enters that zone anyway, towards an end
 * of its connection the zone holds, where the zone holds the rail's whole run: the rail may move
 * into the zone, crossing the border on its other leg instead, and keeps as clear of the border
 * on either side as of any other. The layout leaves too little between two zones side by side for
 * two rails `WIDE_GAP` apart, and each of the two lines that cross there leads into one of the
 * zones. A rail moves into a zone only where staying out of it would leave the two nearer
 * together.
 *
 * Two rails that both meet nodes on their line and run beside each other staggered, one leaving
 * the run they share at each end while the other goes on into its node, are moved apart too,
 * whether they cross there or not (the two lines that cross where two sources each lead to the
 * same two targets standing one above the other; or two arrowheads a few units apart on a node):
 * the router meets a station on the lines through its middle only, and `spread` sets the two a few
 * units apart around it, so that they read as two hooks. Their ends slide along the stations'
 * faces, `END_SLIDE_AT_MOST` off the middle at most and `HEAD_WIDTH` clear of every other end
 * there.
 */
function widen(
  lines: readonly LineEntry[],
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
): void {
  // what a rail keeps clear of, how far, and what it is: of a zone, the borders; of a node, which
  const blocks: Array<[Rect, number, 'solid' | 'zone' | 'box', number?]> = [];
  for (const [k, n] of nodes.entries()) {
    if (n.groupBorder) continue;
    blocks.push([n.area, NODE_CLEAR, 'solid', k]);
    if (n.labelArea) blocks.push([n.labelArea, NODE_CLEAR, 'solid', k]);
  }
  for (const w of walls) blocks.push([w, WALL_CLEAR, 'solid']);
  for (const g of groups) blocks.push([g.rect, ZONE_CLEAR, 'zone']);
  // and the drawing's box, from inside
  blocks.push([
    boundsOf(
      blocks.map((b) => b[0]),
      OUTSIDE_AT_MOST,
      0,
    ),
    0,
    'box',
  ]);
  const at = (item: SepItem) => item.fx + (item.st[0] as Stretch).o;
  const span = (item: SepItem): [number, number] => [
    Math.min(...item.st.map((s) => s.lo + (s.a0?.o ?? 0))),
    Math.max(...item.st.map((s) => s.hi + (s.a1?.o ?? 0))),
  ];
  /** Whether a rail meets a node on its line: the first or last stretch of a route is on it. */
  const pinned = (item: SepItem) => item.st.some((s) => s.pt);
  /** The nodes a rail meets on its line. */
  const endsOf = (item: SepItem): number[] =>
    item.st.flatMap((s) => [...(s.e && s.as ? [s.e.from] : []), ...(s.e && s.ae ? [s.e.to] : [])]);
  const look = (item: SepItem) => (item.st[0] as Stretch).e?.style;
  type Near = { item: SepItem; span: [number, number] };
  /** Whether `item` turns off at `end` (along its line): a corner of one of its routes is there. */
  const turnsAt = (item: SepItem, end: number) =>
    item.st.some(
      (s) =>
        (s.a0 !== undefined && Math.abs(s.lo + s.a0.o - end) <= 0.5) ||
        (s.a1 !== undefined && Math.abs(s.hi + s.a1.o - end) <= 0.5),
    );
  /** Whether two rails beside each other run along this much, or meet at both ends of the run. */
  const beside = (a: Near, b: Near, over: number): boolean => {
    if (over >= LONG_BESIDE) return true;
    const lo = Math.max(a.span[0], b.span[0]);
    const hi = lo + over;
    return (
      over > 0 &&
      turnsAt(a.item, lo) &&
      turnsAt(b.item, lo) &&
      turnsAt(a.item, hi) &&
      turnsAt(b.item, hi)
    );
  };
  /**
   * How far two rails run beside each other staggered on their line: at one end of the run one
   * of them leaves it, turning off or ending, and the other goes on, and at the other end the
   * other way round (0 where they do not). They may cross there, or not.
   */
  const crossRun = (a: SepItem, b: SepItem): number => {
    let most = 0;
    for (const s of a.st) {
      for (const t of b.st) {
        const s0 = s.lo + (s.a0?.o ?? 0);
        const s1 = s.hi + (s.a1?.o ?? 0);
        const t0 = t.lo + (t.a0?.o ?? 0);
        const t1 = t.hi + (t.a1?.o ?? 0);
        const lo = Math.max(s0, t0);
        const hi = Math.min(s1, t1);
        if (hi - lo <= BESIDE) continue;
        // each goes on past one end of the run, and the two past different ends
        const sOnLo = s0 < lo - 0.5;
        const sOnHi = s1 > hi + 0.5;
        const tOnLo = t0 < lo - 0.5;
        const tOnHi = t1 > hi + 0.5;
        if (sOnLo !== sOnHi && tOnLo !== sOnLo && tOnHi !== sOnHi) most = Math.max(most, hi - lo);
      }
    }
    return most;
  };
  for (const up of [false, true]) {
    // the rails on these lines in the order they stand, with how far they reach along them
    const items: Near[] = sepItems(lines, up)
      .map((item) => ({ item, span: span(item) }))
      .sort((a, b) => at(a.item) - at(b.item));
    // the rails across these lines, sorted by where they stand along them for O(log N + k) queries
    const across = lines
      .flatMap((line) => (line.up === up ? [] : line.st.map((t) => ({ t, pos: line.fx + t.o }))))
      .sort((a, b) => a.pos - b.pos);
    const placeOf = new Map(across.map(({ t, pos }) => [t, pos]));
    const lowerBoundAcross = (v: number): number => {
      let lo = 0;
      let hi = across.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if ((across[mid] as { pos: number }).pos < v) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    };
    // Pre-extract axis-aligned blocks sorted by `a0` for early break in `room()`
    const maxBlockClear = blocks.reduce((m, b) => Math.max(b[1], m), 0);
    const axisBlocks = blocks
      .map(([r, clear, kind, k]) => {
        const a0 = up ? r.y : r.x;
        const a1 = a0 + (up ? r.height : r.width);
        const b0 = up ? r.x : r.y;
        const b1 = b0 + (up ? r.width : r.height);
        return { r, clear, zone: kind === 'zone', solid: kind === 'solid', k, a0, a1, b0, b1 };
      })
      .sort((x, y) => x.a0 - y.a0);
    /**
     * How far `item` may move towards `d` (+1: right or down): the moves it may make, as ranges
     * from the least to the most, the first one starting where it stands. With `slide`, its ends
     * at nodes slide along their stations.
     */
    const room = (near: Near, d: number, slide = false, off?: number): Moves => {
      // `off`: the rail leaves a zone's border it lies on or beside, this far from it (`offBorders`)
      const leaving = off !== undefined;
      const {
        item,
        span: [l0, l1],
      } = near;
      const p = at(item);
      const ahead = (v: number) => d * (v - p);
      /** Where a stretch across the rail's line starts and ends, ahead of the rail, in order. */
      const spanAhead = (t: Stretch): [number, number] => {
        const a = ahead(t.lo + (t.a0?.o ?? 0));
        const b = ahead(t.hi + (t.a1?.o ?? 0));
        return a <= b ? [a, b] : [b, a];
      };
      /**
       * Whether one of the rail's legs reaches past `v` ahead of it into `zone`, towards an end of
       * its connection the zone holds: not one that only passes through the zone.
       */
      const leadsInto = (zone: Rect, v: number) =>
        item.st.some((s) =>
          [s.a0, s.a1].some((leg) => {
            if (!leg || !s.e || ahead(farOf(leg, s)) <= v) return false;
            // the leg before `s` along its route leads to the source, the one after to the target
            const end = (nodes[(leg === s.a0) === (s.td === 1) ? s.e.from : s.e.to] as RouteNode)
              .station;
            const x = end.x + end.width / 2;
            const y = end.y + end.height / 2;
            return x > zone.x && x < zone.x + zone.width && y > zone.y && y < zone.y + zone.height;
          }),
        );
      let most = Number.POSITIVE_INFINITY;
      // its ends at nodes slide along their stations' faces, no further than `END_SLIDE_AT_MOST`
      // off the middle; along a zone's border, off the line the router met it on, and clear of
      // the zone's ends as of its border
      const ends = slide ? endsOf(item) : [];
      for (const k of ends) {
        const { station, groupBorder: zone } = nodes[k] as RouteNode;
        if (zone) {
          const z0 = up ? zone.x : zone.y;
          const z1 = z0 + (up ? zone.width : zone.height);
          most = Math.min(most, ahead(item.fx) + END_SLIDE_AT_MOST);
          most = Math.min(most, Math.max(ahead(z0), ahead(z1)) - ZONE_CLEAR);
        } else {
          const middle = up ? station.x + station.width / 2 : station.y + station.height / 2;
          most = Math.min(most, ahead(middle) + END_SLIDE_AT_MOST);
        }
      }
      // the borders of zones ahead it may move into, how far ahead
      const crossed: number[] = [];
      const own = endsOf(item);
      const aLimit = l1 + maxBlockClear;
      for (let bi = 0; bi < axisBlocks.length; bi++) {
        const blk = axisBlocks[bi] as (typeof axisBlocks)[number];
        if (blk.a0 > aLimit) break;
        const { r, clear, zone, solid, k, a0, a1, b0, b1 } = blk;
        if (a1 < l0 - clear || a0 > l1 + clear) continue;
        // the nearest side ahead: of a zone the rail runs in (or the box), the far one
        const p0 = ahead(b0);
        const p1 = ahead(b1);
        // the border a rail stands on, and leaves (`offBorders`), is behind it
        if (leaving && zone && Math.abs(Math.max(p0, p1)) <= ON_BORDER) continue;
        const nearSide =
          leaving && zone && Math.abs(Math.min(p0, p1)) <= ON_BORDER ? -1 : Math.min(p0, p1);
        // a node, its name or a wall the rail already runs over, where `spread` had too little
        // room between them to keep it out: it moves no further in, nor out (a node it meets on
        // its line holds the rail's end, which slides along its station)
        if (
          solid &&
          nearSide < 0 &&
          Math.max(p0, p1) > 0 &&
          Math.min(a1, l1) - Math.max(a0, l0) > 0.5 &&
          !own.includes(k as number)
        ) {
          most = Math.min(most, 0);
          continue;
        }
        let side = nearSide < 0 ? Math.max(p0, p1) : nearSide;
        // a zone ahead that holds the whole run and that a leg of the rail enters anyway, towards
        // an end the zone holds: moved into it, the rail crosses its border on its other leg
        // instead, so only the far side stops it
        if (
          zone &&
          nearSide >= 0 &&
          a0 <= l0 - clear &&
          a1 >= l1 + clear &&
          leadsInto(r, nearSide + clear)
        ) {
          crossed.push(nearSide);
          side = Math.max(p0, p1);
        }
        // (a rail that leaves a border comes no nearer the next one than it then stands from the first)
        if (side >= 0) {
          most = Math.min(
            most,
            zone && off !== undefined ? Math.max(side - clear, (side - off) / 2) : side - clear,
          );
        }
      }
      // its legs into nodes keep their corners, and arrowheads
      for (const s of item.st) {
        for (const leg of [s.a0, s.a1]) {
          if (!leg?.pt || !s.e) continue;
          // the leg is the first of its route (before `s`) or the last: it ends at a node
          const before = (leg === s.a0) === (s.td === 1);
          const along = (leg === s.a0 ? s.lo : s.hi) + leg.o;
          const far = leg.a0 === s ? leg.hi : leg.lo;
          const cut = cutAtStation(
            up ? { x: far, y: along } : { x: along, y: far },
            up ? { x: p, y: along } : { x: along, y: p },
            nodes[before ? s.e.from : s.e.to] as RouteNode,
          );
          const end = ahead(up ? cut.x : cut.y);
          const least = before && !s.e.bothWays ? LEG_LEAST : ARROW_LEG_LEAST;
          if (end > 0) most = Math.min(most, end - least);
        }
      }
      for (const other of items) {
        const dist = ahead(at(other.item));
        const over = Math.min(l1, other.span[1]) - Math.max(l0, other.span[0]);
        if (dist > 0.01 && over > 0) {
          // (a rail that only leaves a border comes no nearer one beside it as long than two tracks:
          // nearer, the two read as one double line)
          const wide = leaving ? DOUBLE_LINE : WIDE_GAP;
          most = Math.min(most, dist - (beside(near, other, over) ? wide : GAP));
          // and a slid end clear of another end at its node
          if (ends.length > 0 && endsOf(other.item).some((k) => ends.includes(k))) {
            most = Math.min(most, dist - HEAD_WIDTH);
          }
        }
      }
      // rails across it, its own legs too: crossed (or met) as before, and none reached
      const hiPos = l1 + 0.5;
      for (let ai = lowerBoundAcross(l0 - 0.5); ai < across.length; ai++) {
        const { t, pos } = across[ai] as { t: Stretch; pos: number };
        if (pos > hiPos) break;
        const t0 = ahead(t.lo + (t.a0?.o ?? 0));
        const t1 = ahead(t.hi + (t.a1?.o ?? 0));
        const far = Math.max(t0, t1);
        const near = Math.min(t0, t1);
        // a rail of another route that ends on this one's line (at the border both stand on) is not
        // crossed yet, and a move towards it would cross it; not one that ends at a node this rail
        // meets too: the two meet in its station
        if (
          leaving &&
          far > 0.01 &&
          Math.abs(near) <= ON_BORDER &&
          !item.st.some((mine) => mine.a0 === t || mine.a1 === t) &&
          !(t.e && ((t.as && own.includes(t.e.from)) || (t.ae && own.includes(t.e.to))))
        ) {
          most = Math.min(most, 0);
          continue;
        }
        if (far > 0.01) most = Math.min(most, (near < 0.01 ? far : near) - LEG_LEAST);
      }
      // its legs behind it grow by the move, from where it stands: none may come to run beside
      // another rail drawn alike as a double line, where the line it lies on did not before
      for (const s of item.st) {
        for (const leg of [s.a0, s.a1]) {
          const y = leg && placeOf.get(leg);
          if (!leg || y === undefined || ahead(farOf(leg, s)) >= 0) continue;
          const style = leg.e?.style;
          // the line the leg lies on, as drawn now by it and the rails that share its track
          const sameLineSpans: Array<[number, number]> = [];
          const yLo0 = lowerBoundAcross(y - 0.5);
          for (let ai = yLo0; ai < across.length; ai++) {
            const { t, pos } = across[ai] as { t: Stretch; pos: number };
            if (pos >= y + 0.5) break;
            if (t.e?.style === style) sameLineSpans.push(spanAhead(t));
          }
          const drawn = merged(sameLineSpans);
          const dHi = y + DOUBLE_LINE;
          for (let ai = lowerBoundAcross(y - DOUBLE_LINE); ai < across.length; ai++) {
            const { t, pos } = across[ai] as { t: Stretch; pos: number };
            if (pos >= dHi) break;
            const gap = Math.abs(pos - y);
            if (t.e?.style !== style || gap < 0.5 || gap >= DOUBLE_LINE) continue;
            if (item.st.some((own) => own.a0 === t || own.a1 === t)) continue;
            const [t0, t1] = spanAhead(t);
            if (t1 <= 0) continue;
            // how far that line runs beside this rail now; further than allowed, it did before
            const before = drawn.reduce((n, [a, b]) => n + overlap(a, b, t0, t1), 0);
            let left = LEG_BESIDE_AT_MOST - before;
            if (left < 0) continue;
            // the move stops where what the leg adds beside it uses up what is left
            let from = Math.max(0, t0);
            for (const [a, b] of [...drawn.filter(([, b]) => b > from), [t1, t1] as const]) {
              const free = Math.min(a, t1) - from;
              if (free > left) {
                most = Math.min(most, from + left);
                break;
              }
              left -= Math.max(0, free);
              from = Math.max(from, b);
              if (from >= t1) break;
            }
          }
        }
      }
      // and stands as far from a border it crosses as from any other, on either side of it
      let moves: Moves = [[0, Math.max(0, most), 0]];
      for (const b of crossed) {
        const before = b - ZONE_CLEAR;
        const past = b + ZONE_CLEAR;
        moves = moves.flatMap(([lo, hi, borders]) => {
          const out: Array<readonly [number, number, number]> = [];
          if (lo <= before) out.push([lo, Math.min(hi, before), borders]);
          if (hi >= past) out.push([Math.max(lo, past), hi, borders + 1]);
          return out;
        });
      }
      // where it stands is no nearer a border than before
      return moves[0]?.[0] === 0 ? moves : [...STAY, ...moves];
    };
    // the pairs, with how far they run beside each other and whether they slide along stations
    const pairs: Array<[Near, Near, number, boolean]> = [];
    items.forEach((a, i) => {
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j] as Near;
        const dist = at(b.item) - at(a.item);
        if (dist >= DOUBLE_LINE) break;
        if (dist <= 0.5 || look(a.item) !== look(b.item) || sharesRoute(a.item, b.item)) continue;
        if (!pinned(a.item) || !pinned(b.item)) {
          const over = Math.min(a.span[1], b.span[1]) - Math.max(a.span[0], b.span[0]);
          if (beside(a, b, over)) pairs.push([a, b, over, false]);
        } else {
          const run = crossRun(a.item, b.item);
          if (run > 0) pairs.push([a, b, run, true]);
        }
      }
    });
    pairs.sort((p, q) => q[2] - p[2]);
    for (const [a, b, , slide] of pairs) {
      const [low, high] = at(a.item) <= at(b.item) ? [a, b] : [b, a];
      const dist = at(high.item) - at(low.item);
      if (dist >= DOUBLE_LINE) continue;
      const need = WIDE_GAP - dist;
      // a rail that meets a node on the line stays, unless both slide along their stations
      const [moveLow, moveHigh] = movesApart(
        slide || !pinned(low.item) ? room(low, -1, slide) : STAY,
        slide || !pinned(high.item) ? room(high, 1, slide) : STAY,
        need,
      );
      if (dist + moveLow + moveHigh < WIDE_AT_LEAST) continue;
      for (const s of low.item.st) s.o -= moveLow;
      for (const s of high.item.st) s.o += moveHigh;
    }
    // a rail that lies on the border of a zone, or right beside it, along `ON_BORDER_AT_LEAST` or more
    // cannot be told from the frame, least of all dotted on dashed: it is moved a track off the border,
    // where it has that room
    if (groups.length === 0) continue;
    for (const near of items) {
      const p = at(near.item);
      const [l0, l1] = near.span;
      let border: number | undefined;
      let zone: Rect | undefined;
      for (const { rect } of groups) {
        const a0 = up ? rect.y : rect.x;
        const a1 = a0 + (up ? rect.height : rect.width);
        if (Math.min(l1, a1) - Math.max(l0, a0) < ON_BORDER_AT_LEAST) continue;
        const b0 = up ? rect.x : rect.y;
        for (const b of [b0, b0 + (up ? rect.width : rect.height)]) {
          if (
            Math.abs(p - b) < BESIDE_BORDER &&
            (border === undefined || Math.abs(p - b) < Math.abs(p - border))
          ) {
            border = b;
            zone = rect;
          }
        }
      }
      if (border === undefined || !zone) continue;
      const slide = pinned(near.item);
      const need = GAP - Math.abs(p - border);
      // off the border the way it stands beside it; on it, the way its legs and ends lead, and else
      // out of the zone
      const ways =
        Math.abs(p - border) > ON_BORDER
          ? [Math.sign(p - border)]
          : (() => {
              const lead = leadOf(near.item, border as number, up, nodes);
              const mid = up ? zone.x + zone.width / 2 : zone.y + zone.height / 2;
              const first = lead !== 0 ? lead : Math.sign(border - mid) || 1;
              return [first, -first];
            })();
      for (const way of ways) {
        const most = (
          room(near, way, slide, Math.abs(p - border))[0] as readonly [number, number, number]
        )[1];
        const move = Math.min(need, most);
        if (Math.abs(p - border) + move < OFF_BORDER_AT_LEAST) continue;
        for (const s of near.item.st) s.o += way * move;
        break;
      }
    }
  }
}

/**
 * The side of the line at `border` that a rail lying on it leads to: where its legs turn off to, and
 * else where the ends of its connections stand (1 right or down, -1 left or up, 0 neither).
 */
function leadOf(item: SepItem, border: number, up: boolean, nodes: readonly RouteNode[]): number {
  let legs = 0;
  let ends = 0;
  for (const s of item.st) {
    legs += s.ln;
    if (!s.e) continue;
    for (const k of [s.e.from, s.e.to]) {
      const { station } = nodes[k] as RouteNode;
      const c = up ? station.x + station.width / 2 : station.y + station.height / 2;
      if (Math.abs(c - border) > 1) ends += Math.sign(c - border);
    }
  }
  return Math.sign(legs) || Math.sign(ends);
}

/**
 * How far two rails move apart, each within the ranges it may move in: together as near `need`
 * as they reach, then across the fewest zone borders, then the least, then as evenly as they
 * can; on a tie, in the first ranges.
 */
function movesApart(low: Moves, high: Moves, need: number): [number, number] {
  const clamp = (v: number, [lo, hi]: readonly [number, number, number]) =>
    Math.min(Math.max(v, lo), hi);
  let best: [number, number] = [0, 0];
  let bestCost: number[] | undefined;
  for (const l of low) {
    for (const h of high) {
      // in one range each: half each, and what one cannot take, the other
      const moveLow = clamp(need - clamp(need / 2, h), l);
      const moveHigh = clamp(need - moveLow, h);
      const sum = moveLow + moveHigh;
      // what is worse, in order: short of `need`, borders crossed, moving, unevenness
      const cost = [need - Math.min(sum, need), l[2] + h[2], sum, Math.abs(moveLow - moveHigh)];
      if (!bestCost || lessCost(cost, bestCost)) {
        best = [moveLow, moveHigh];
        bestCost = cost;
      }
    }
  }
  return best;
}

/** Where a leg of `s` ends away from it, along the leg's line. */
function farOf(leg: Stretch, s: Stretch): number {
  return leg.a0 === s ? leg.hi + (leg.a1?.o ?? 0) : leg.lo + (leg.a0?.o ?? 0);
}

/** Spans along one line, joined where they meet or overlap, in order. */
function merged(spans: ReadonlyArray<readonly [number, number]>): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** How far two spans along one line overlap. */
function overlap(a0: number, a1: number, b0: number, b1: number): number {
  return Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
}

/** Whether one cost is less than another, the first item that differs deciding. */
function lessCost(a: readonly number[], b: readonly number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    const d = (a[i] as number) - (b[i] as number);
    if (d < -1e-9) return true;
    if (d > 1e-9) return false;
  }
  return false;
}

function cutAtStation(end: Point, towards: Point, node: RouteNode): Point {
  const up = end.x === towards.x;
  const way = Math.sign(up ? towards.y - end.y : towards.x - end.x);
  if (node.groupBorder) {
    return up ? { x: end.x, y: end.y + way * 2 } : { x: end.x + way * 2, y: end.y };
  }
  const cx = node.station.x + node.station.width / 2;
  const cy = node.station.y + node.station.height / 2;
  if (up && way > 0) return { x: end.x, y: node.area.y + node.area.height + 2 };
  const off = up ? end.x - cx : end.y - cy;
  const half = (up ? node.station.height : node.station.width) / 2;
  const out =
    (node.station.width === node.station.height
      ? Math.sqrt(Math.max(half * half - off * off, 0))
      : half) + 2;
  return up ? { x: end.x, y: cy + way * out } : { x: cx + way * out, y: end.y };
}

function lineBuckets(coords: readonly number[]): Int32Array {
  const b = new Int32Array(coords.length);
  for (let i = 1; i < coords.length; i++) {
    const p = coords[i - 1] as number;
    const c = coords[i] as number;
    b[i] = c - p < 0.2 && c.toFixed(1) === p.toFixed(1) ? (b[i - 1] as number) : i;
  }
  return b;
}

function makeStretch(
  r: number,
  e: RouteEdge | undefined,
  points: readonly Point[],
  i: number,
  fx: number,
  k0: number,
  li: number,
  xi: number,
): Stretch {
  const a = points[i] as Point;
  const b = points[i + 1] as Point;
  const up = a.x === b.x;
  const fixed = up ? a.x : a.y;
  const prevPt = points[i - 1];
  const nextPt = points[i + 2];
  const fA = prevPt ? (up ? prevPt.x : prevPt.y) : undefined;
  const fB = nextPt ? (up ? nextPt.x : nextPt.y) : undefined;
  const aAlong = up ? a.y : a.x;
  const bAlong = up ? b.y : b.x;
  const asc = aAlong <= bAlong;
  const as = i === 0;
  const ae = i + 2 === points.length;
  const arA = as && Boolean(e?.bothWays);
  return {
    r,
    e,
    lo: asc ? aAlong : bAlong,
    hi: asc ? bAlong : aAlong,
    fx,
    k0,
    no: false,
    li,
    xi,
    ln:
      (fA !== undefined ? Math.sign(fA - fixed) : 0) +
      (fB !== undefined ? Math.sign(fB - fixed) : 0),
    l0: asc ? fA : fB,
    l1: asc ? fB : fA,
    a0: undefined,
    a1: undefined,
    pt: as || ae,
    as,
    ae,
    al: asc ? arA : ae,
    ah: asc ? ae : arA,
    td: asc ? 1 : -1,
    tk: 0,
    o: 0,
    sh: false,
    gi: 0,
  };
}

function linkAdj(own: readonly Stretch[]): void {
  for (let i = 0; i < own.length; i++) {
    const s = own[i] as Stretch;
    s.a0 = s.td === 1 ? own[i - 1] : own[i + 1];
    s.a1 = s.td === 1 ? own[i + 1] : own[i - 1];
  }
}

/** An end of a rail at a station: how far off the middle of its side, how it is drawn, and which end of which rail. */
type End = [off: number, style: RouteEdge['style'], id: number];
/** The ends on the top, the left and the right side of each round station, as the rails stand. */
type Ends = Map<RouteNode, { top: End[]; left: End[]; right: End[] }>;

function endsAtStations(
  cornersArr: readonly Point[][],
  byRoute: readonly Stretch[][],
  edgeArr: ReadonlyArray<RouteEdge | undefined>,
  nodes: readonly RouteNode[],
): Ends {
  const ends: Ends = new Map();
  const meet = (k: number, s: Stretch | undefined, id: number, p: Point, q: Point): void => {
    const nd = nodes[k];
    if (!s || !nd || nd.groupBorder || nd.station.width !== nd.station.height) return;
    const up = p.x === q.x;
    const side = sideMet(s, (id & 1) === 0, up);
    if (!side) return;
    let at = ends.get(nd);
    if (!at) {
      at = { top: [], left: [], right: [] };
      ends.set(nd, at);
    }
    const middle = up ? nd.station.x + nd.station.width / 2 : nd.station.y + nd.station.height / 2;
    at[side].push([(up ? p.x : p.y) + s.o - middle, s.e?.style, id]);
  };
  cornersArr.forEach((points, r) => {
    const edge = edgeArr[r];
    const own = byRoute[r] as Stretch[];
    const last = points.length - 1;
    if (!edge || own.length === 0 || last < 1) return;
    meet(edge.from, own[0], 2 * r, points[0] as Point, points[1] as Point);
    meet(edge.to, own[own.length - 1], 2 * r + 1, points[last] as Point, points[last - 1] as Point);
  });
  return ends;
}

/**
 * The shoulders of a station at which two ends drawn alike cross as the rails stand: one on top of the
 * station, `a` off its middle towards a side, and one on that side, `b` above its middle, reach a round
 * station of radius `r` only after they have crossed where `a * a + b * b` is more than `r * r`. No gap
 * can be cut so near their ends, and two lines drawn alike that cross with none read as joined. For the
 * left and for the right shoulder: the furthest out such an end stands on top, and on the side; 0 where
 * none does.
 */
function shouldersCrossed(
  nd: RouteNode,
  at: { top: End[]; left: End[]; right: End[] },
): [left: [top: number, side: number], right: [top: number, side: number]] {
  const r2 = (nd.station.width / 2) ** 2;
  const out: [[number, number], [number, number]] = [
    [0, 0],
    [0, 0],
  ];
  for (const [off, style] of at.top) {
    for (const k of [0, 1] as const) {
      const a = k === 0 ? -off : off;
      if (a <= 0) continue;
      for (const [under, other] of k === 0 ? at.left : at.right) {
        const b = -under;
        if (b <= 0 || other !== style || a * a + b * b <= r2) continue;
        out[k][0] = Math.max(out[k][0], a);
        out[k][1] = Math.max(out[k][1], b);
      }
    }
  }
  return out;
}

/**
 * Whether two ends on one side of a station have come to stand nearer each other than they stood
 * (`before`), and nearer than an arrowhead's width: an arrowhead then lies on the line beside it, and
 * reads as that line's.
 */
function endsNearer(
  before: { top: End[]; left: End[]; right: End[] } | undefined,
  after: { top: End[]; left: End[]; right: End[] } | undefined,
): boolean {
  if (!before || !after) return false;
  for (const side of ['top', 'left', 'right'] as const) {
    const was = new Map(before[side].map(([off, , id]) => [id, off]));
    const now = after[side];
    for (let i = 0; i < now.length; i++) {
      for (let j = i + 1; j < now.length; j++) {
        const [a, , ia] = now[i] as End;
        const [b, , ib] = now[j] as End;
        const wa = was.get(ia);
        const wb = was.get(ib);
        if (wa === undefined || wb === undefined) continue;
        if (Math.abs(a - b) < Math.min(Math.abs(wa - wb), HEAD_WIDTH) - 0.01) return true;
      }
    }
  }
  return false;
}

function finishSpread(
  ids: readonly string[],
  cornersArr: readonly Point[][],
  byRoute: readonly Stretch[][],
  edgeArr: ReadonlyArray<RouteEdge | undefined>,
  linesList: readonly LineEntry[],
  rawBeside: (s: Stretch, t: Stretch, up: boolean) => number,
  byId: ReadonlyMap<string, RouteEdge>,
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
): Map<string, RoutedRail> {
  const loopNodes = nodes.filter((n) => n.hasLoop && !n.groupBorder);
  const stride = nodes.length + 1;
  const drawn = new Set<number>();
  for (const e of byId.values()) {
    if (!e.style) continue;
    const sb = e.style === 'dashed' ? 1 : 0;
    drawn.add((e.from * stride + e.to) * 2 + sb);
    if (e.bothWays) drawn.add((e.to * stride + e.from) * 2 + sb);
  }
  let nextTrunkId = 1;
  const allocTrunkId = () => nextTrunkId++;
  // Where two ends drawn alike, of two sides of a station, come to cross at its shoulder, the rails are
  // set again with room made at that shoulder: first the ends of the side alone give way, down the
  // side, till the two no longer cross (below the middle a side shares no shoulder), by
  // `SHOULDER_CLEAR` and where the side has no room for that by a unit; then those on top alone,
  // towards the other shoulder, alike; then both stand within `SHOULDER`. A way that leaves two ends
  // of the node crossing there, or sets an end nearer the end beside it than it stood and nearer than
  // an arrowhead's width, is no room: the next is tried, and after the last the ends stay as they were,
  // crossing
  const tight = new Map<RouteNode, ShoulderRoom>();
  // for each node, the way its left and its right shoulder are dealt with: 0 not; 1, 2 the side gives
  // way; 3, 4 the top; 5 both; 6 no room. And where an end on top, and one on the side, would just
  // meet the furthest end of the other
  type Stages = { stage: [number, number]; top: [number, number]; side: [number, number] };
  const NO_ROOM = 6;
  const stages = new Map<RouteNode, Stages>();
  let fresh = new Set<RouteNode>();
  let before: Ends | undefined;
  const setRoom = (nd: RouteNode): void => {
    const { stage, top, side } = stages.get(nd) as Stages;
    const of = (k: 0 | 1, first: number, meets: number) =>
      stage[k] === 5
        ? SHOULDER
        : stage[k] === first || stage[k] === first + 1
          ? meets - (SHOULDER_CLEAR[stage[k] - first] as number)
          : Number.POSITIVE_INFINITY;
    tight.set(nd, [of(0, 3, top[0]), of(1, 3, top[1]), of(0, 1, side[0]), of(1, 1, side[1])]);
  };
  for (let round = 0; ; round++) {
    for (const line of linesList) {
      spread(
        line,
        rawBeside,
        nodes,
        loopNodes,
        drawn,
        stride,
        groups,
        walls,
        allocTrunkId,
        tight,
        linesList,
      );
    }
    separate(linesList, nodes, walls, tight);
    widen(linesList, nodes, groups, walls);
    const ends = endsAtStations(cornersArr, byRoute, edgeArr, nodes);
    before ??= ends;
    let again = false;
    const next = new Set<RouteNode>();
    for (const [nd, at] of ends) {
      const crossed = shouldersCrossed(nd, at);
      let state = stages.get(nd);
      if (fresh.has(nd) && state) {
        // the way tried last: on to the next where it made no room
        const nearer = endsNearer(before.get(nd), at);
        for (const k of [0, 1] as const) {
          if (state.stage[k] < 1 || state.stage[k] >= NO_ROOM) continue;
          if (!nearer && crossed[k][0] === 0) continue;
          state.stage[k]++;
          if (state.stage[k] < NO_ROOM) next.add(nd);
          again = true;
        }
        setRoom(nd);
      }
      if (round < SHOULDER_ROUNDS) {
        for (const k of [0, 1] as const) {
          if (crossed[k][0] === 0 || (state && state.stage[k] !== 0)) continue;
          state ??= { stage: [0, 0], top: [0, 0], side: [0, 0] };
          stages.set(nd, state);
          state.stage[k] = 1;
          const r2 = (nd.station.width / 2) ** 2;
          state.side[k] = Math.sqrt(Math.max(r2 - crossed[k][0] ** 2, 0));
          state.top[k] = Math.sqrt(Math.max(r2 - crossed[k][1] ** 2, 0));
          setRoom(nd);
          next.add(nd);
          again = true;
        }
      }
    }
    fresh = next;
    if (!again) break;
    for (const own of byRoute) {
      for (const s of own) {
        s.o = 0;
        s.sh = false;
        s.tk = 0;
      }
    }
  }

  const routes = new Map<string, RoutedRail>();
  for (let r = 0; r < ids.length; r++) {
    const edge = edgeArr[r];
    const own = byRoute[r] as Stretch[];
    if (!edge || own.length === 0) continue;
    const points = cornersArr[r] as Point[];
    const moved = points.map((pt, i) => {
      let x = pt.x;
      let y = pt.y;
      if (i > 0) {
        const s = own[i - 1] as Stretch;
        if ((points[i - 1] as Point).x === pt.x) x = pt.x + s.o;
        else y = pt.y + s.o;
      }
      if (i < own.length) {
        const s = own[i] as Stretch;
        if (pt.x === (points[i + 1] as Point).x) x = pt.x + s.o;
        else y = pt.y + s.o;
      }
      return { x, y };
    });
    const last = moved.length - 1;
    moved[0] = cutAtStation(moved[0] as Point, moved[1] as Point, nodes[edge.from] as RouteNode);
    moved[last] = cutAtStation(
      moved[last] as Point,
      moved[last - 1] as Point,
      nodes[edge.to] as RouteNode,
    );
    routes.set(ids[r] as string, { points: moved, shared: own.map((s) => s.sh) });
  }
  return routes;
}

/**
 * Tells the pieces of each rail on which it keeps to the trunk out of its start (`Stretch.no`): those
 * before the last that a rail drawn alike out of the same node runs along with. There it may run
 * beside rails into its end as well, but it is one line with these only from where it has left the
 * others: were it one line first with a rail into its end and further on with one out of its start,
 * the first would lead the eye on to where the second goes, which is not written.
 */
function keepToStart(
  paths: ReadonlyArray<readonly number[]>,
  pieces: ReadonlyArray<readonly Stretch[]>,
  edges: ReadonlyArray<RouteEdge | undefined>,
): void {
  const out = new Map<string, number[]>();
  const into = new Map<string, number>();
  for (const [r, e] of edges.entries()) {
    if (!e?.style || e.bothWays) continue;
    const from = `${e.from}|${e.style}`;
    const list = out.get(from);
    if (list) list.push(r);
    else out.set(from, [r]);
    const to = `${e.to}|${e.style}`;
    into.set(to, (into.get(to) ?? 0) + 1);
  }
  const step = (p: number, q: number): number =>
    Math.min(p, q) * 2 + (Math.abs(p - q) === 1 ? 0 : 1);
  for (const list of out.values()) {
    if (list.length < 2) continue;
    for (const r of list) {
      const e = edges[r] as RouteEdge;
      if ((into.get(`${e.to}|${e.style}`) as number) < 2) continue;
      const along = new Set<number>();
      for (const q of list) {
        const path = paths[q] as readonly number[];
        if (q === r || (edges[q] as RouteEdge).to === e.to) continue;
        for (let k = 1; k < path.length; k++) {
          along.add(step(path[k - 1] as number, path[k] as number));
        }
      }
      const path = paths[r] as readonly number[];
      let last = path.length - 1;
      while (last > 0 && !along.has(step(path[last - 1] as number, path[last] as number))) last--;
      const own = pieces[r] as readonly Stretch[];
      for (let i = 0; i + 1 < own.length; i++) {
        if ((own[i + 1] as Stretch).k0 < last) (own[i] as Stretch).no = true;
      }
    }
  }
}

/**
 * Moves the routes that run on one line apart, and cuts each route at its stations' edges: the
 * spreading of the paths `route.ts` found, with the side of two routes on a shared run worked out
 * when it is asked for.
 */
export function spreadPaths(
  paths: ReadonlyMap<string, number[]>,
  grid: Grid,
  edges: readonly RouteEdge[],
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[] = [],
  walls: readonly Rect[] = [],
): Map<string, RoutedRail> {
  const { xs, ys, W } = grid;
  const byId = new Map(edges.map((e) => [e.id, e]));
  const xB = lineBuckets(xs);
  const yB = lineBuckets(ys);
  const vLines: Array<LineEntry | undefined> = new Array(xs.length);
  const hLines: Array<LineEntry | undefined> = new Array(ys.length);
  const linesList: LineEntry[] = [];
  const ids: string[] = [];
  const pathsArr: number[][] = [];
  const cornersArr: Point[][] = [];
  const byRoute: Stretch[][] = [];
  const edgeArr: Array<RouteEdge | undefined> = [];

  for (const [id, path] of paths) {
    const r = ids.length;
    const edge = byId.get(id);
    ids.push(id);
    pathsArr.push(path);
    edgeArr.push(edge);
    const cK: number[] = [];
    const cX: number[] = [];
    const cY: number[] = [];
    const pts: Point[] = [];
    for (let k = 0; k < path.length; k++) {
      const p = path[k] as number;
      if (
        k === 0 ||
        k + 1 === path.length ||
        p - (path[k - 1] as number) !== (path[k + 1] as number) - p
      ) {
        const iy = (p / W) | 0;
        const ix = p - iy * W;
        cK.push(k);
        cX.push(ix);
        cY.push(iy);
        pts.push({ x: xs[ix] as number, y: ys[iy] as number });
      }
    }
    cornersArr.push(pts);
    const own: Stretch[] = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i] as Point;
      const b = pts[i + 1] as Point;
      const up = a.x === b.x;
      const aIx = cX[i] as number;
      const aIy = cY[i] as number;
      const bIx = cX[i + 1] as number;
      const bIy = cY[i + 1] as number;
      const stretch = makeStretch(
        r,
        edge,
        pts,
        i,
        up ? aIx : aIy,
        cK[i] as number,
        up ? Math.min(aIy, bIy) : Math.min(aIx, bIx),
        up ? Math.max(aIy, bIy) : Math.max(aIx, bIx),
      );
      own.push(stretch);
      const bkt = up ? (xB[aIx] as number) : (yB[aIy] as number);
      const arr = up ? vLines : hLines;
      let entry = arr[bkt];
      if (entry) entry.st.push(stretch);
      else {
        entry = { up, fx: up ? a.x : a.y, st: [stretch] };
        arr[bkt] = entry;
        linesList.push(entry);
      }
    }
    linkAdj(own);
    byRoute.push(own);
  }

  keepToStart(pathsArr, byRoute, edgeArr);

  const besideDirect = (s: Stretch, t: Stretch, up: boolean): number => {
    if (s.r === t.r || s.fx !== t.fx) return 0;
    const ovLo = Math.max(s.li, t.li);
    if (ovLo >= Math.min(s.xi, t.xi)) return 0;
    const flip = s.r > t.r;
    const a = flip ? t : s;
    const b = flip ? s : t;
    const k = a.td === 1 ? a.k0 + (ovLo - a.li) : a.k0 + (a.xi - ovLo - 1);
    const at = b.td === 1 ? b.k0 + (ovLo - b.li) : b.k0 + (b.xi - ovLo - 1);
    const { left } = sharedRunLeft(pathsArr[a.r] as number[], pathsArr[b.r] as number[], k, at, W);
    const sign = (up ? a.td === -1 : a.td === 1) ? left : -left;
    return flip ? -sign : sign;
  };

  return finishSpread(
    ids,
    cornersArr,
    byRoute,
    edgeArr,
    linesList,
    besideDirect,
    byId,
    nodes,
    groups,
    walls,
  );
}
