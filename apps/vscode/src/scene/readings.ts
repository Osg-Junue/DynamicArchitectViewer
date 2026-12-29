/** What a drawing says that the text does not: rails drawn so that they read as a connection that is not written. */
import { type DrawnLine, type DrawnPiece, drawnLines } from './drawRails';
import type { Point } from './geometry';
import { THEME_COLOR } from './paint';
import type { ResolvedEdge } from './resolve';

/** A connection as it is drawn in the overview: its corner points from `from` to `to`. */
export interface DrawnRail {
  id: string;
  from: string;
  to: string;
  style: string;
  /** It has an arrowhead at each end. */
  bothWays: boolean;
  points: readonly Point[];
}

const EPS = 0.05;
/** Rails that lie on one line for no more than this are not taken for one rail. */
const BESIDE = 1;
/**
 * A rail into a node and one out of it that lie on one line this near each other, or nearer, are one
 * line to the eye (rails beside each other are set 10 apart, `routeSpread.ts`; a station is 44 wide).
 */
const PASSING = 24;

/**
 * The least each arm of a fork that parts to both sides has to be long for the two to be seen to come off
 * a line from the side: room for the arrowhead and the rounded corner (`ARROW_ROOM` in `routeSearch.ts`).
 */
const ARM = 18;

interface Piece {
  /** `h` level, `v` upright. */
  axis: 'h' | 'v';
  /** Where the line lies across its direction. */
  at: number;
  lo: number;
  hi: number;
  /** The way the rail runs along the line from `from` to `to`. */
  sign: 1 | -1;
  rail: DrawnRail;
}

const piecesCache = new WeakMap<DrawnRail, Piece[]>();

function piecesOf(rail: DrawnRail): Piece[] {
  const cached = piecesCache.get(rail);
  if (cached) return cached;
  const out: Piece[] = [];
  for (let i = 1; i < rail.points.length; i++) {
    const a = rail.points[i - 1] as Point;
    const b = rail.points[i] as Point;
    if (Math.abs(a.y - b.y) < EPS && Math.abs(a.x - b.x) >= EPS) {
      out.push({
        axis: 'h',
        at: a.y,
        lo: Math.min(a.x, b.x),
        hi: Math.max(a.x, b.x),
        sign: b.x > a.x ? 1 : -1,
        rail,
      });
    } else if (Math.abs(a.x - b.x) < EPS && Math.abs(a.y - b.y) >= EPS) {
      out.push({
        axis: 'v',
        at: a.x,
        lo: Math.min(a.y, b.y),
        hi: Math.max(a.y, b.y),
        sign: b.y > a.y ? 1 : -1,
        rail,
      });
    }
  }
  piecesCache.set(rail, out);
  return out;
}

/** Two rails that leave or reach one node: where they meet end to end, they are a fork or a join. */
const sharesNode = (a: DrawnRail, b: DrawnRail): boolean =>
  a.from === b.from || a.from === b.to || a.to === b.from || a.to === b.to;

/** The ends of a rail as it is followed along its piece the way `sign` says, if it may be. */
function followed(piece: Piece, sign: number): { from: string; to: string } | undefined {
  if (sign === piece.sign) return { from: piece.rail.from, to: piece.rail.to };
  return piece.rail.bothWays ? { from: piece.rail.to, to: piece.rail.from } : undefined;
}

/**
 * What a drawing says that the text does not. Rails drawn alike that cross with no gap read as joined
 * there (`joined`). Rails drawn on one line, each beginning where
 * another ends or before, are one line to the eye: followed the way its rails run, it leads from
 * where any of them comes onto it to wherever a later one leaves it. Each such way has to be a
 * connection that is written, in that style (rails of one node that only meet end to end are a
 * fork, and are not followed from one into the other). And the eye sees no way along a line, only
 * the arrowheads at its ends: on an unbroken stretch, a rail that comes onto it also leads on to
 * where a rail that came along it the other way turns off to its arrowhead, which has to be written
 * as well. Returned: one sentence for each way that is not, and for each two rails that lie on top
 * of each other and cannot be followed the same way at all (two styles, or two one-way rails
 * heading against each other).
 */
export function unwrittenReadings(rails: readonly DrawnRail[]): string[] {
  return [...new Set(readingsOf(rails).map(({ says }) => says))].sort();
}

/** A line of the drawing: level (`h`) or upright, and where it lies across. */
interface Line {
  axis: 'h' | 'v';
  at: number;
}

/**
 * A reading of rails that says what is not written: what it says, the two rails, and the line they lie
 * on; where the two lie on two lines there (they cross), `firstLine` is the line of `first`.
 */
export interface Reading {
  says: string;
  first: DrawnRail;
  later: DrawnRail;
  line: Line;
  firstLine?: Line;
}

/** The readings of `unwrittenReadings`, each with the two rails that make it and their line. */
export function readingsOf(rails: readonly DrawnRail[]): Reading[] {
  const written = new Set<string>();
  for (const r of rails) {
    written.add(`${r.style}|${r.from}>${r.to}`);
    if (r.bothWays) written.add(`${r.style}|${r.to}>${r.from}`);
  }
  const lines = new Map<string, Piece[]>();
  for (const rail of rails) {
    for (const piece of piecesOf(rail)) {
      const key = `${piece.axis}${piece.at.toFixed(1)}`;
      const list = lines.get(key) ?? [];
      list.push(piece);
      lines.set(key, list);
    }
  }
  const found: Reading[] = [];
  for (const [key, pieces] of lines) {
    const line = { axis: key[0] as 'h' | 'v', at: (pieces[0] as Piece).at };
    const add = (says: string, first: Piece, later: Piece): void => {
      found.push({ says, first: first.rail, later: later.rail, line });
    };
    pieces.sort((a, b) => a.lo - b.lo);
    // which unbroken line of its style each piece is part of: pieces that begin where an earlier
    // one of the style ends, or before
    const lineOf = new Map<Piece, number>();
    const endOf = new Map<string, { end: number; line: number }>();
    for (const [i, piece] of pieces.entries()) {
      const last = endOf.get(piece.rail.style);
      if (last && piece.lo <= last.end + EPS) {
        last.end = Math.max(last.end, piece.hi);
        lineOf.set(piece, last.line);
      } else {
        endOf.set(piece.rail.style, { end: piece.hi, line: i });
        lineOf.set(piece, i);
      }
    }
    // which stretch of line each piece is part of to an eye that follows it without knowing which
    // way its rails run: pieces that lie on top of one another, and pieces that meet end to end
    // where two rails of one node turn off, or come on, together (two corners that meet head-on, as
    // where two rails join their trunk from both sides: the line reads straight on through them)
    const stretchOf = new Map<Piece, number>();
    const openOf = new Map<string, { end: number; stretch: number; atEnd: Piece[] }>();
    for (const [i, piece] of pieces.entries()) {
      const open = openOf.get(piece.rail.style);
      if (
        open &&
        (piece.lo < open.end - BESIDE ||
          (piece.lo <= open.end + EPS && open.atEnd.some((q) => sharesNode(q.rail, piece.rail))))
      ) {
        stretchOf.set(piece, open.stretch);
        if (piece.hi > open.end + EPS) {
          open.end = piece.hi;
          open.atEnd = [piece];
        } else if (piece.hi >= open.end - EPS) {
          open.atEnd.push(piece);
        }
      } else {
        openOf.set(piece.rail.style, { end: piece.hi, stretch: i, atEnd: [piece] });
        stretchOf.set(piece, i);
      }
    }
    for (let i = 0; i < pieces.length; i++) {
      const a = pieces[i] as Piece;
      for (let j = i + 1; j < pieces.length; j++) {
        const b = pieces[j] as Piece;
        if (a.rail === b.rail) continue;
        const onTop = Math.min(a.hi, b.hi) - b.lo > BESIDE;
        if (a.rail.style !== b.rail.style) {
          if (onTop) add(`${a.rail.id} and ${b.rail.id}, of two styles, lie on line ${key}`, a, b);
          continue;
        }
        if (lineOf.get(a) !== lineOf.get(b)) continue;
        // two rails of one node that meet end to end are a fork or a join at their trunk, which
        // they turn onto from two sides
        if (sharesNode(a.rail, b.rail) && !onTop) continue;
        let sameWay = false;
        for (const sign of [1, -1]) {
          for (const [first, later] of [
            [a, b],
            [b, a],
          ] as const) {
            const come = followed(first, sign);
            const go = followed(later, sign);
            if (!come || !go) continue;
            sameWay = true;
            const enter = sign === 1 ? first.lo : first.hi;
            const leave = sign === 1 ? later.hi : later.lo;
            if ((leave - enter) * sign <= BESIDE || come.from === go.to) continue;
            if (!written.has(`${a.rail.style}|${come.from}>${go.to}`)) {
              add(
                `${come.from} --> ${go.to} is not written: ${first.rail.id} comes onto line ${key} and ${later.rail.id} leaves it further on`,
                first,
                later,
              );
            }
          }
        }
        if (!sameWay && onTop) {
          add(
            `${a.rail.id} and ${b.rail.id}, heading against each other, lie on line ${key}`,
            a,
            b,
          );
        }
        // the eye sees no way along a line, only the arrowheads at its ends: one that comes onto
        // an unbroken stretch follows it on, past where its own rail turns off, to where a rail
        // that came along it the other way turns off to its arrowhead
        if (stretchOf.get(a) !== stretchOf.get(b)) continue;
        for (const sign of [1, -1]) {
          for (const [first, later] of [
            [a, b],
            [b, a],
          ] as const) {
            const come = followed(first, sign);
            const go = followed(later, -sign);
            if (!come || !go) continue;
            const enter = sign === 1 ? first.lo : first.hi;
            const leave = sign === 1 ? later.lo : later.hi;
            if ((leave - enter) * sign <= BESIDE || come.from === go.to) continue;
            if (!written.has(`${a.rail.style}|${come.from}>${go.to}`)) {
              add(
                `${come.from} --> ${go.to} is not written: ${first.rail.id} comes onto line ${key} and ${later.rail.id}, coming the other way, turns off it further on`,
                first,
                later,
              );
            }
          }
        }
      }
    }
  }
  found.push(...passing(rails, written));
  found.push(...facing(rails, written));
  found.push(...meeting(rails, written));
  found.push(...joined(rails, written));
  return found;
}

/** Two drawn pieces this near meet, as the meter of `tools/layout-eval` reads a drawing (`reader.mjs`). */
const MEET = 0.2;
/** Two straight pieces that both end this near where they meet are the two ends of one sharp corner. */
const CORNER_END = 1.5;
/** A rail runs through a place of its drawn line this near its corner points (a corner cuts them by 2.3). */
const ON_RAIL = 3;

interface Straight extends Line {
  lo: number;
  hi: number;
}

function straightOf({ from, via, to }: DrawnPiece): Straight | undefined {
  if (via) return undefined;
  if (Math.abs(from.y - to.y) < 0.05 && Math.abs(from.x - to.x) >= 0.05)
    return { axis: 'h', at: from.y, lo: Math.min(from.x, to.x), hi: Math.max(from.x, to.x) };
  if (Math.abs(from.x - to.x) < 0.05 && Math.abs(from.y - to.y) >= 0.05)
    return { axis: 'v', at: from.x, lo: Math.min(from.y, to.y), hi: Math.max(from.y, to.y) };
  return undefined;
}

/**
 * Where the line of straight `s` runs through the rounded corner `a` (not through one of its two
 * ends, where its arms go on), along `s`; null where it does not.
 */
function throughCorner(a: DrawnPiece, s: Straight): number | null {
  const via = a.via as Point;
  const level = Math.abs(a.from.y - via.y) < 0.05 ? a.from : a.to;
  const upright = level === a.from ? a.to : a.from;
  if (Math.abs(upright.x - via.x) > 0.05 || Math.abs(level.y - via.y) > 0.05) return null;
  const [r, end, fixed] =
    s.axis === 'h'
      ? [(s.at - via.y) / (upright.y - via.y), level.x - via.x, via.x]
      : [(s.at - via.x) / (level.x - via.x), upright.y - via.y, via.y];
  if (!(r > 0.02 && r < 0.98)) return null;
  const u = 1 - Math.sqrt(r);
  const along = fixed + u * u * end;
  return along >= s.lo - MEET && along <= s.hi + MEET ? along : null;
}

/**
 * The places where two lines drawn alike, as they are drawn (`drawnLines`), cross or touch with no gap
 * cut in either: two straight stretches, or a straight stretch and a rounded corner. To the eye the two
 * are joined there, and a reader goes on from the one onto the other.
 */
function joints(lines: readonly DrawnLine[]): Array<{ at: Point; a: DrawnLine; b: DrawnLine }> {
  type Item = { i: number; line: DrawnLine; p: DrawnPiece; s: Straight | undefined };
  const pieces: Item[] = lines.flatMap((line) =>
    line.pieces.map((p) => ({ i: 0, line, p, s: straightOf(p) })),
  );
  pieces.forEach((it, i) => {
    it.i = i;
  });
  // only pieces drawn alike meet, and a straight stretch only the pieces across its line within its
  // reach: each is looked up by where it lies (`at`), the order of the pieces kept for what is found
  const found: Array<{ i: number; j: number; at: Point; a: DrawnLine; b: DrawnLine }> = [];
  const byLook = new Map<string, { h: Item[]; v: Item[]; corners: Item[] }>();
  for (const it of pieces) {
    const key = `${it.line.style}|${it.line.color}`;
    let look = byLook.get(key);
    if (!look) {
      look = { h: [], v: [], corners: [] };
      byLook.set(key, look);
    }
    if (it.s) look[it.s.axis].push(it);
    else if (it.p.via) look.corners.push(it);
  }
  const atOf = (it: Item) => (it.s as Straight).at;
  /** The straight stretches of `list` (sorted by `at`) that lie within [lo, hi]. */
  const within = (list: readonly Item[], lo: number, hi: number): Item[] => {
    let a = 0;
    let b = list.length;
    while (a < b) {
      const m = (a + b) >> 1;
      if (atOf(list[m] as Item) < lo) a = m + 1;
      else b = m;
    }
    const out: Item[] = [];
    for (let k = a; k < list.length && atOf(list[k] as Item) <= hi; k++) out.push(list[k] as Item);
    return out;
  };
  const add = (x: Item, y: Item, at: Point) => {
    const [first, later] = x.i < y.i ? [x, y] : [y, x];
    found.push({ i: first.i, j: later.i, at, a: first.line, b: later.line });
  };
  for (const { h, v, corners } of byLook.values()) {
    h.sort((x, y) => atOf(x) - atOf(y));
    v.sort((x, y) => atOf(x) - atOf(y));
    for (const x of h) {
      const s = x.s as Straight;
      for (const y of within(v, s.lo - MEET, s.hi + MEET)) {
        const t = y.s as Straight;
        if (s.at < t.lo - MEET || s.at > t.hi + MEET) continue;
        const endS = Math.min(t.at - s.lo, s.hi - t.at) <= CORNER_END;
        const endT = Math.min(s.at - t.lo, t.hi - s.at) <= CORNER_END;
        if (endS && endT) continue;
        add(x, y, { x: t.at, y: s.at });
      }
    }
    for (const c of corners) {
      const { from, to } = c.p;
      for (const [list, lo, hi] of [
        [h, Math.min(from.y, to.y), Math.max(from.y, to.y)],
        [v, Math.min(from.x, to.x), Math.max(from.x, to.x)],
      ] as const) {
        for (const y of within(list, lo, hi)) {
          const st = y.s as Straight;
          const along = throughCorner(c.p, st);
          if (along === null) continue;
          add(c, y, st.axis === 'h' ? { x: along, y: st.at } : { x: st.at, y: along });
        }
      }
    }
  }
  found.sort((x, y) => x.i - y.i || x.j - y.j);
  return found.map(({ at, a, b }) => ({ at, a, b }));
}

/** Where a rail runs through `at` on its drawn line: the line of its piece there; undefined where it does not. */
function lineThrough(rail: DrawnRail, at: Point): Line | undefined {
  let best: Line | undefined;
  let near = ON_RAIL;
  for (const piece of piecesOf(rail)) {
    const [x, y] = piece.axis === 'h' ? [at.x, at.y] : [at.y, at.x];
    const off = Math.hypot(Math.max(piece.lo - x, 0, x - piece.hi), y - piece.at);
    if (off <= near) {
      near = off;
      best = { axis: piece.axis, at: piece.at };
    }
  }
  return best;
}

/** A rail followed one way, and the pieces of it before and after a place it runs through. */
interface Way {
  from: string;
  to: string;
  before: Piece[];
  after: Piece[];
}

/** The ways a rail is followed: from its start, and with an arrowhead at each end from its end too. */
const waysOf = (rail: DrawnRail): DrawnRail[] =>
  rail.bothWays
    ? [rail, { ...rail, from: rail.to, to: rail.from, points: [...rail.points].reverse() }]
    : [rail];

/** The rail `way`, followed from its start, before and after it comes to `at` on its line `on`. */
function partedAt(way: DrawnRail, on: Line, at: Point): Way {
  const before: Piece[] = [];
  const after: Piece[] = [];
  const along = on.axis === 'h' ? at.x : at.y;
  let past = false;
  for (const piece of piecesOf(way)) {
    if (past || piece.axis !== on.axis || Math.abs(piece.at - on.at) >= EPS) {
      (past ? after : before).push(piece);
      continue;
    }
    past = true;
    const near = { ...piece, hi: Math.min(piece.hi, along) };
    const far = { ...piece, lo: Math.max(piece.lo, along) };
    before.push(piece.sign > 0 ? near : far);
    after.push(piece.sign > 0 ? far : near);
  }
  return { from: way.from, to: way.to, before, after };
}

/** Whether a rail, followed from its start, runs along one of these pieces the same way. */
const runsAlong = (way: DrawnRail, pieces: readonly Piece[]): boolean =>
  piecesOf(way).some((q) =>
    pieces.some(
      (p) =>
        q.axis === p.axis &&
        q.sign === p.sign &&
        Math.abs(q.at - p.at) < EPS &&
        Math.min(q.hi, p.hi) - Math.max(q.lo, p.lo) > BESIDE,
    ),
  );

/**
 * Rails drawn alike that cross or touch with no gap (`joints`) read as joined: a reader who comes along
 * the one goes on along the other, from where the one comes from to where the other goes, either of
 * them; each such way has to be a written connection in that style. On a trunk the reader may also have
 * come onto the one from another rail that runs along it before, or leave the other with one that runs
 * along it after. The drawing is read as it is drawn
 * (`drawnLines`, the gaps it cuts included), as the overview draws it: every rail in the colour of
 * the theme. The line each of the two lies on there is given with the reading.
 */
function joined(rails: readonly DrawnRail[], written: ReadonlySet<string>): Reading[] {
  const edges: ResolvedEdge[] = rails.map((r) => ({
    id: r.id,
    from: r.from,
    to: r.to,
    style: r.style as ResolvedEdge['style'],
    direction: r.bothWays ? 'bidirectional' : 'forward',
    color: THEME_COLOR.edge,
    path: { points: [...r.points] },
    active: false,
  }));
  const byId = new Map(rails.map((r) => [r.id, r]));
  const alike = (rail: DrawnRail): DrawnRail[] =>
    rails.filter((r) => r !== rail && r.style === rail.style).flatMap(waysOf);
  const found: Reading[] = [];
  for (const { at, a, b } of joints(drawnLines(edges))) {
    const through = (line: DrawnLine) =>
      line.ids.flatMap((id) => {
        const rail = byId.get(id);
        const on = rail && lineThrough(rail, at);
        if (!rail || !on) return [];
        const others = alike(rail);
        const comes = new Set<string>();
        const goes = new Set<string>();
        for (const way of waysOf(rail).map((w) => partedAt(w, on, at))) {
          comes.add(way.from);
          goes.add(way.to);
          for (const other of others) {
            if (runsAlong(other, way.before)) comes.add(other.from);
            if (runsAlong(other, way.after)) goes.add(other.to);
          }
        }
        return [{ rail, on, comes, goes }];
      });
    const where = `${Math.round(at.x)},${Math.round(at.y)}`;
    for (const one of through(a)) {
      for (const other of through(b)) {
        if (one.rail === other.rail) continue;
        for (const [first, later] of [
          [one, other],
          [other, one],
        ] as const) {
          for (const from of first.comes) {
            for (const to of later.goes) {
              if (from === to || written.has(`${first.rail.style}|${from}>${to}`)) continue;
              found.push({
                says: `${from} --> ${to} is not written: ${first.rail.id} and ${later.rail.id} cross at ${where} with no gap`,
                first: first.rail,
                later: later.rail,
                line: later.on,
                firstLine: first.on,
              });
            }
          }
        }
      }
    }
  }
  return found;
}

/**
 * Two rails out of one node that part to both sides at the end of their trunk, each straight to its
 * arrowhead: with no room for both arms (`ARM`), the arrowheads stand back to back on one short line, a
 * line with an arrowhead at each end, from the one node to the other.
 */
function facing(rails: readonly DrawnRail[], written: ReadonlySet<string>): Reading[] {
  const ends = new Map<string, Array<{ rail: DrawnRail; corner: Point; tip: Point }>>();
  for (const rail of rails) {
    const corner = rail.points[rail.points.length - 2];
    const tip = rail.points[rail.points.length - 1];
    if (rail.bothWays || rail.points.length < 3 || !corner || !tip) continue;
    const key = `${rail.style}|${rail.from}`;
    ends.set(key, [...(ends.get(key) ?? []), { rail, corner, tip }]);
  }
  const found: Reading[] = [];
  for (const list of ends.values()) {
    for (const [i, a] of list.entries()) {
      for (const b of list.slice(i + 1)) {
        if (
          Math.abs(a.corner.x - b.corner.x) > BESIDE ||
          Math.abs(a.corner.y - b.corner.y) > BESIDE
        )
          continue;
        for (const axis of ['h', 'v'] as const) {
          const along = (p: Point): number => (axis === 'h' ? p.x : p.y);
          const across = (p: Point): number => (axis === 'h' ? p.y : p.x);
          if (Math.abs(across(a.tip) - across(a.corner)) > EPS) continue;
          if (Math.abs(across(b.tip) - across(b.corner)) > EPS) continue;
          const one = along(a.tip) - along(a.corner);
          const other = along(b.tip) - along(b.corner);
          if (one * other >= 0 || Math.min(Math.abs(one), Math.abs(other)) >= ARM - EPS) continue;
          const [to, back] = [a.rail.to, b.rail.to];
          if (
            written.has(`${a.rail.style}|${to}>${back}`) &&
            written.has(`${a.rail.style}|${back}>${to}`)
          )
            continue;
          found.push({
            says: `${to} <-> ${back} is not written: ${a.rail.id} and ${b.rail.id} part back to back with no room for their arms`,
            first: a.rail,
            later: b.rail,
            line: { axis, at: across(a.corner) },
          });
        }
      }
    }
  }
  return found;
}

/**
 * Two rails into one node that leave their own nodes towards each other and turn off at one place: the
 * way out of the one and the way out of the other are one straight line from node to node, and only the
 * rounded corners in the middle of it tell that neither goes on to the other.
 */
function meeting(rails: readonly DrawnRail[], written: ReadonlySet<string>): Reading[] {
  const starts = new Map<string, Array<{ rail: DrawnRail; tail: Point; corner: Point }>>();
  for (const rail of rails) {
    const [tail, corner] = rail.points;
    if (rail.bothWays || rail.points.length < 3 || !tail || !corner) continue;
    const key = `${rail.style}|${rail.to}`;
    starts.set(key, [...(starts.get(key) ?? []), { rail, tail, corner }]);
  }
  const found: Reading[] = [];
  for (const list of starts.values()) {
    for (const [i, a] of list.entries()) {
      for (const b of list.slice(i + 1)) {
        const [one, other] = [a.rail.from, b.rail.from];
        if (one === other) continue;
        if (
          Math.abs(a.corner.x - b.corner.x) > BESIDE ||
          Math.abs(a.corner.y - b.corner.y) > BESIDE
        )
          continue;
        const level = Math.abs(a.tail.y - a.corner.y) < EPS;
        if (level !== Math.abs(b.tail.y - b.corner.y) < EPS) continue;
        const along = (p: Point): number => (level ? p.x : p.y);
        if ((along(a.tail) - along(a.corner)) * (along(b.tail) - along(b.corner)) >= 0) continue;
        const { style } = a.rail;
        if (written.has(`${style}|${one}>${other}`) || written.has(`${style}|${other}>${one}`))
          continue;
        found.push({
          says: `${one} -- ${other} is not written: ${a.rail.id} and ${b.rail.id} leave the two towards each other and turn off at one place`,
          first: a.rail,
          later: b.rail,
          line: { axis: level ? 'h' : 'v', at: level ? a.corner.y : a.corner.x },
        });
      }
    }
  }
  return found;
}

/**
 * A rail into a node and one out of it, of one style, that lie on one line beside the node a gap of a
 * few units apart (`PASSING`): to the eye one line that passes the node, the short ways each turns off
 * to it no more than ticks. Followed the way they run, it leads from where the first comes from to
 * where the second goes, which has to be written.
 */
function passing(rails: readonly DrawnRail[], written: ReadonlySet<string>): Reading[] {
  const into = new Map<string, DrawnRail[]>();
  for (const r of rails) {
    const list = into.get(r.to) ?? [];
    list.push(r);
    into.set(r.to, list);
  }
  const found: Reading[] = [];
  for (const later of rails) {
    for (const first of into.get(later.from) ?? []) {
      if (first === later || first.style !== later.style || first.from === later.to) continue;
      if (written.has(`${first.style}|${first.from}>${later.to}`)) continue;
      for (const a of piecesOf(first)) {
        for (const b of piecesOf(later)) {
          if (a.axis !== b.axis || Math.abs(a.at - b.at) > EPS || a.sign !== b.sign) continue;
          // the first runs up to the gap, and the second on from it, the same way
          const gap = a.sign === 1 ? b.lo - a.hi : a.lo - b.hi;
          if (gap < -EPS || gap > PASSING) continue;
          const key = `${a.axis}${a.at.toFixed(1)}`;
          found.push({
            says: `${first.from} --> ${later.to} is not written: ${first.id} and ${later.id} pass ${later.from} on line ${key}`,
            first,
            later,
            line: { axis: a.axis, at: a.at },
          });
        }
      }
    }
  }
  return found;
}
