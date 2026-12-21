/** What a drawing says that the text does not: rails drawn so that they read as a connection that is not written. */
import type { Point } from './geometry';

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

function piecesOf(rail: DrawnRail): Piece[] {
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
 * What a drawing says that the text does not. Rails drawn on one line, each beginning where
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

/** A reading of rails that says what is not written: what it says, the two rails, and the line they lie on. */
export interface Reading {
  says: string;
  first: DrawnRail;
  later: DrawnRail;
  line: { axis: 'h' | 'v'; at: number };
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
