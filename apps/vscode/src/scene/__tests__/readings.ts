import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import type { Point } from '../geometry';
import { resolveView } from '../index';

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

/** The rails of a diagram's overview. Self-loops, which are curves at their node, are left out. */
export function railsOf(dsl: string): DrawnRail[] {
  const doc = parse(dsl).document;
  const view = resolveView(doc, computeLayout(doc), null);
  return view.edges.flatMap((e) =>
    'points' in e.path
      ? [
          {
            id: e.id,
            from: e.from,
            to: e.to,
            style: e.style,
            bothWays: e.direction === 'bidirectional',
            points: e.path.points,
          },
        ]
      : [],
  );
}

const EPS = 0.05;
/** Rails that lie on one line for no more than this are not taken for one rail. */
const BESIDE = 1;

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
 * fork, and are not followed from one into the other). Returned: one sentence for each way that is not, and
 * for each two rails that lie on top of each other and cannot be followed the same way at all (two
 * styles, or two one-way rails heading against each other).
 */
export function unwrittenReadings(rails: readonly DrawnRail[]): string[] {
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
  const found = new Set<string>();
  for (const [key, pieces] of lines) {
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
    for (let i = 0; i < pieces.length; i++) {
      const a = pieces[i] as Piece;
      for (let j = i + 1; j < pieces.length; j++) {
        const b = pieces[j] as Piece;
        if (a.rail === b.rail) continue;
        const onTop = Math.min(a.hi, b.hi) - b.lo > BESIDE;
        if (a.rail.style !== b.rail.style) {
          if (onTop) found.add(`${a.rail.id} and ${b.rail.id}, of two styles, lie on line ${key}`);
          continue;
        }
        if (lineOf.get(a) !== lineOf.get(b)) continue;
        // two rails of one node that meet end to end are a fork or a join at their trunk, which
        // they turn onto from two sides
        const fork =
          a.rail.from === b.rail.from ||
          a.rail.from === b.rail.to ||
          a.rail.to === b.rail.from ||
          a.rail.to === b.rail.to;
        if (fork && !onTop) continue;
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
              found.add(
                `${come.from} --> ${go.to} is not written: ${first.rail.id} comes onto line ${key} and ${later.rail.id} leaves it further on`,
              );
            }
          }
        }
        if (!sameWay && onTop) {
          found.add(
            `${a.rail.id} and ${b.rail.id}, heading against each other, lie on line ${key}`,
          );
        }
      }
    }
  }
  return [...found].sort();
}
