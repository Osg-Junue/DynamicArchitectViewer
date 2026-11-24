import { synthesizedConnections } from '../model/connections';
import type { DavDocument } from '../model/types';
import { type Layout, STATION_CENTER } from './metrics';

export type Link = readonly [from: string, to: string];

const linksCache = new WeakMap<DavDocument, Link[]>();

/** Pairs of connected nodes; a self-loop has no extent, so it cannot cross anything. */
export function linksOf(doc: DavDocument): Link[] {
  const cached = linksCache.get(doc);
  if (cached) return cached;
  const known = new Set(doc.nodes.map((n) => n.id));
  const out: Link[] = [];
  for (const e of synthesizedConnections(doc)) {
    if (e.from !== e.to && known.has(e.from) && known.has(e.to)) out.push([e.from, e.to]);
  }
  linksCache.set(doc, out);
  return out;
}

export interface Segment {
  from: string;
  to: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

export function segmentsOf(
  links: readonly Link[],
  layout: Pick<Layout, 'nodes'> & Partial<Pick<Layout, 'groups'>>,
): Segment[] {
  const out: Segment[] = [];
  const nodes = layout.nodes;
  const groups = layout.groups;
  for (let i = 0; i < links.length; i++) {
    const link = links[i] as Link;
    const from = link[0];
    const to = link[1];
    const aNode = nodes[from];
    const bNode = nodes[to];
    const a = aNode ?? groups?.[from];
    const b = bNode ?? groups?.[to];
    if (!a || !b) continue;
    out.push({
      from,
      to,
      ax: a.x + a.width * 0.5,
      ay: aNode ? a.y + STATION_CENTER : a.y + a.height * 0.5,
      bx: b.x + b.width * 0.5,
      by: bNode ? b.y + STATION_CENTER : b.y + b.height * 0.5,
    });
  }
  return out;
}

function side(x0: number, y0: number, x1: number, y1: number, x: number, y: number): number {
  const v = (x1 - x0) * (y - y0) - (y1 - y0) * (x - x0);
  return v > 0 ? 1 : v < 0 ? -1 : 0;
}

/** Rails that meet at a station do not count as crossing. */
export function shareStation(s: Segment, t: Segment): boolean {
  return s.from === t.from || s.from === t.to || s.to === t.from || s.to === t.to;
}

export function properlyCross(s: Segment, t: Segment): boolean {
  return (
    side(s.ax, s.ay, s.bx, s.by, t.ax, t.ay) * side(s.ax, s.ay, s.bx, s.by, t.bx, t.by) < 0 &&
    side(t.ax, t.ay, t.bx, t.by, s.ax, s.ay) * side(t.ax, t.ay, t.bx, t.by, s.bx, s.by) < 0
  );
}

export function crossingsOf(segments: readonly Segment[]): number {
  const n = segments.length;
  let crossings = 0;
  for (let i = 0; i < n; i++) {
    const s = segments[i] as Segment;
    const sax = s.ax;
    const say = s.ay;
    const sbx = s.bx;
    const sby = s.by;
    const sMinX = Math.min(sax, sbx);
    const sMaxX = Math.max(sax, sbx);
    const sMinY = Math.min(say, sby);
    const sMaxY = Math.max(say, sby);
    const sdx = sbx - sax;
    const sdy = sby - say;
    const sf = s.from;
    const st = s.to;
    for (let j = i + 1; j < n; j++) {
      const t = segments[j] as Segment;
      const tax = t.ax;
      const tbx = t.bx;
      if (Math.max(tax, tbx) <= sMinX || Math.min(tax, tbx) >= sMaxX) continue;
      const tay = t.ay;
      const tby = t.by;
      if (Math.max(tay, tby) <= sMinY || Math.min(tay, tby) >= sMaxY) continue;
      if (sf === t.from || sf === t.to || st === t.from || st === t.to) continue;
      const c1 = sdx * (tay - say) - sdy * (tax - sax);
      const c2 = sdx * (tby - say) - sdy * (tbx - sax);
      if ((c1 > 0 && c2 < 0) || (c1 < 0 && c2 > 0)) {
        const tdx = tbx - tax;
        const tdy = tby - tay;
        const c3 = tdx * (say - tay) - tdy * (sax - tax);
        const c4 = tdx * (sby - tay) - tdy * (sbx - tax);
        if ((c3 > 0 && c4 < 0) || (c3 < 0 && c4 > 0)) crossings++;
      }
    }
  }
  return crossings;
}

/** How many pairs of edges cross, drawn as straight lines between their stations. */
export function countCrossings(doc: DavDocument, layout: Layout): number {
  return crossingsOf(segmentsOf(linksOf(doc), layout));
}

const primaryLinksCache = new WeakMap<
  ReadonlyArray<{ from: string; to: string; role: string }>,
  Link[]
>();

/** Crossings between straight segments of `'primary'` connections. */
export function primaryCrossingsOf(
  connections: ReadonlyArray<{ from: string; to: string; role: string }>,
  layout: Pick<Layout, 'nodes'>,
): number {
  let primaryLinks = primaryLinksCache.get(connections);
  if (!primaryLinks) {
    primaryLinks = [];
    for (let i = 0; i < connections.length; i++) {
      const c = connections[i];
      if (c && c.role === 'primary') primaryLinks.push([c.from, c.to]);
    }
    primaryLinksCache.set(connections, primaryLinks);
  }
  return crossingsOf(segmentsOf(primaryLinks, layout));
}
