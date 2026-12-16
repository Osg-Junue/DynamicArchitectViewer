/** What the drawn lines of a finished picture will ask of its reader, told without drawing them. */
import type { Layout, Rect } from '../metrics';
import type { Model } from './model';
import { CY, type FlowParams, NW } from './params';

/** A straight piece of a route: across (`y1 === y2`) or down, with the two ends of its line. */
interface Piece {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  u: number;
  v: number;
}

/**
 * Every line between two nodes is given the simplest route that meets the fewest nodes: straight
 * where its ends stand in line, else with one turn (two ways), or with two in the middle of its way
 * (two ways). Counted are the length of the lines, the turns of those routes (two more for one that
 * still meets a node, as the line is then drawn round it), the nodes they meet, the groups they run
 * through without a part in them, how often they cross, as routes and as straight lines, and the
 * nodes where the flow turns. The weights are those that foretold `readingCost` best on the drawn
 * pictures of 850 diagrams.
 *
 * It only ranks the pictures of one diagram: those that read best by it are drawn, and the drawing
 * decides.
 */
export function estimate(m: Model, layout: Layout, w: FlowParams['estimate']): number {
  const rects: Array<Rect | undefined> = new Array(m.n);
  const nodes: number[] = [];
  const groups: number[] = [];
  for (let b = 1; b < m.n; b++) {
    const id = m.ids[b] as string;
    const r = m.isGroup[b] ? layout.groups[id] : layout.nodes[id];
    if (!r) continue;
    rects[b] = r;
    (m.isGroup[b] ? groups : nodes).push(b);
  }
  /** The nodes other than u and v that a piece runs over. */
  const met = (p: Piece): number => {
    let n = 0;
    const x1 = Math.min(p.x1, p.x2);
    const x2 = Math.max(p.x1, p.x2);
    const y1 = Math.min(p.y1, p.y2);
    const y2 = Math.max(p.y1, p.y2);
    const across = p.y1 === p.y2;
    for (const b of nodes) {
      if (b === p.u || b === p.v) continue;
      const r = rects[b] as Rect;
      if (across) {
        if (r.x + r.width > x1 + 8 && r.x < x2 - 8 && Math.abs(r.y + CY - p.y1) < 44) n++;
      } else if (r.y + 100 > y1 + 8 && r.y < y2 - 8 && Math.abs(r.x + r.width / 2 - p.x1) < 40) n++;
    }
    return n;
  };
  const holds = (g: number, b: number): boolean => {
    for (let p = b; p > 0; p = m.parent[p] as number) if (p === g) return true;
    return false;
  };
  let length = 0;
  let turns = 0;
  let hits = 0;
  let through = 0;
  /** For each node, the ways lines of the flow come in, and those they lead on by, as bits. */
  const comesIn = new Uint8Array(m.n);
  const leadsOn = new Uint8Array(m.n);
  const heading = (p: Piece): number =>
    p.y1 === p.y2 ? (p.x1 < p.x2 ? 1 : 2) : p.y1 < p.y2 ? 4 : 8;
  const pieces: Piece[] = [];
  const lines: Piece[] = [];
  for (const { u, v, kind } of m.edges) {
    const a = rects[u];
    const b = rects[v];
    if (!a || !b) continue;
    const ax = a.x + a.width / 2;
    const ay = m.isGroup[u] ? a.y + a.height / 2 : a.y + CY;
    const bx = b.x + b.width / 2;
    const by = m.isGroup[v] ? b.y + b.height / 2 : b.y + CY;
    const dx = Math.abs(ax - bx);
    const dy = Math.abs(ay - by);
    length += dx + dy;
    if (m.isGroup[u] || m.isGroup[v]) continue;
    const piece = (x1: number, y1: number, x2: number, y2: number): Piece => ({
      x1,
      y1,
      x2,
      y2,
      u,
      v,
    });
    lines.push(piece(ax, ay, bx, by));
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    const ways: Piece[][] =
      dy <= 4
        ? [[piece(ax, ay, bx, ay)]]
        : dx <= 4
          ? [[piece(ax, ay, ax, by)]]
          : [
              [piece(ax, ay, bx, ay), piece(bx, ay, bx, by)],
              [piece(ax, ay, ax, by), piece(ax, by, bx, by)],
              [piece(ax, ay, mx, ay), piece(mx, ay, mx, by), piece(mx, by, bx, by)],
              [piece(ax, ay, ax, my), piece(ax, my, bx, my), piece(bx, my, bx, by)],
            ];
    let way = ways[0] as Piece[];
    let least = Number.POSITIVE_INFINITY;
    let meets = 0;
    for (const of of ways) {
      let n = 0;
      for (const p of of) n += met(p);
      if (3 * n + of.length >= least) continue;
      least = 3 * n + of.length;
      way = of;
      meets = n;
    }
    hits += meets;
    turns += way.length - 1 + (meets > 0 ? 2 : 0);
    pieces.push(...way);
    if (kind === 0) {
      leadsOn[u] = (leadsOn[u] as number) | heading(way[0] as Piece);
      comesIn[v] = (comesIn[v] as number) | heading(way[way.length - 1] as Piece);
    }
    for (const g of groups) {
      const r = rects[g] as Rect;
      const runs = way.some(
        (p) =>
          Math.max(p.x1, p.x2) > r.x &&
          Math.min(p.x1, p.x2) < r.x + r.width &&
          Math.max(p.y1, p.y2) > r.y &&
          Math.min(p.y1, p.y2) < r.y + r.height,
      );
      if (runs && !holds(g, u) && !holds(g, v)) through++;
    }
  }
  const apart = (p: Piece, q: Piece): boolean =>
    p.u !== q.u && p.u !== q.v && p.v !== q.u && p.v !== q.v;
  let crossed = 0;
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i] as Piece;
    const across = p.y1 === p.y2;
    for (let j = i + 1; j < pieces.length; j++) {
      const q = pieces[j] as Piece;
      if ((q.y1 === q.y2) === across || !apart(p, q)) continue;
      const h = across ? p : q;
      const d = across ? q : p;
      if (
        d.x1 > Math.min(h.x1, h.x2) + 2 &&
        d.x1 < Math.max(h.x1, h.x2) - 2 &&
        h.y1 > Math.min(d.y1, d.y2) + 2 &&
        h.y1 < Math.max(d.y1, d.y2) - 2
      )
        crossed++;
    }
  }
  let straight = 0;
  /** On which side of the line p a point lies. */
  const side = (p: Piece, x: number, y: number): number =>
    (p.x2 - p.x1) * (y - p.y1) - (p.y2 - p.y1) * (x - p.x1);
  for (let i = 0; i < lines.length; i++) {
    const p = lines[i] as Piece;
    for (let j = i + 1; j < lines.length; j++) {
      const q = lines[j] as Piece;
      if (
        apart(p, q) &&
        side(p, q.x1, q.y1) * side(p, q.x2, q.y2) < 0 &&
        side(q, p.x1, p.y1) * side(q, p.x2, p.y2) < 0
      )
        straight++;
    }
  }
  let flowTurns = 0;
  for (const b of nodes)
    if (comesIn[b] && leadsOn[b] && ((comesIn[b] as number) & (leadsOn[b] as number)) === 0)
      flowTurns++;
  return (
    (w.length * length) / (NW + 36) +
    w.turn * turns +
    w.met * hits +
    w.through * through +
    w.crossed * crossed +
    w.straight * straight +
    w.flowTurn * flowTurns
  );
}
