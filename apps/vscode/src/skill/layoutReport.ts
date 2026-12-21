import '../scene/registerLayoutEvaluator';
import { computeLayout, type Rect } from '../layout';
import { loopClosers } from '../layout/flow2d';
import type { LikeClass, TemplateGroupSlot } from '../layout/likeGroups';
import { linksOf, properlyCross, type Segment, segmentsOf, shareStation } from '../layout/links';
import { enclosingRect } from '../layout/metrics';
import { synthesizedConnections } from '../model/connections';
import type { DavConnection, DavDocument } from '../model/types';
import {
  ancestorIds,
  idPair,
  parentMap,
  topLevelGroups,
  zoneOfGroups,
  zoneOfNodes,
} from '../model/zones';
import { likeAlignmentLabel, orderedLikeClasses, standsAt } from './layoutMap';
import { arrowOf } from './outline';
import type { Hint } from './review';

/**
 * What `dav-check --detail` says about where the layout puts things: the nearest an agent that
 * cannot see the diagram comes to looking at it. It is the layout the preview draws, since the
 * layout depends on the text alone. `summary` states facts; `notes` point at shapes that are
 * often not what the author meant. Neither is a fault of the file, so neither fails the check.
 */
export interface LayoutReport {
  summary: string[];
  notes: Hint[];
}

/** From how many nodes stacked in one column of a zone is worth pointing out. */
const STACK_FROM = 4;
/** How many times taller than wide a diagram has to be before it is pointed out. */
const TALL_FROM = 1.5;
/** How many crossings are named; the count says how many there are. */
const CROSSINGS_NAMED = 3;
/** Every code a note is given with, in the order that the checker's reference lists them. */
export const NOTE_CODES = ['tall-diagram', 'stacked-zone', 'back-edge', 'crossings'] as const;
/** How many pairs of kinds of connections are given with their crossings; the rest are summed. */
const KINDS_NAMED = 10;

/** Nodes of a row or column stand at one place across or down (`standsAt`), as `--map` counts them. */
const distinct = (values: readonly number[]): number => new Set(values).size;

const columns = (rects: readonly Rect[]): number => distinct(rects.map((r) => standsAt(r).x));
const rows = (rects: readonly Rect[]): number => distinct(rects.map((r) => standsAt(r).y));
const grid = (rects: readonly Rect[]): string => `${columns(rects)} x ${rows(rects)}`;

const proportion = (width: number, height: number): string =>
  width >= height ? `${(width / height).toFixed(1)} : 1` : `1 : ${(height / width).toFixed(1)}`;

/** Two connections that cross, as straight lines between their stations. */
export type CrossingPair = readonly [Segment, Segment];

/**
 * How many crossings there are between connections of each two kinds, most first. The kind of
 * a connection is the zones it joins: one zone for a connection inside it, two for one between
 * them. A zone is one at the top level, with the zones inside it, and a node outside every zone
 * stands for itself. Each crossing is counted once, so the counts add up to the crossings.
 */
export function crossingsByZone(
  doc: DavDocument,
  pairs: readonly CrossingPair[],
): Array<{ zones: string; count: number }> {
  const zoneOf = zoneOfNodes(doc);
  const zoneOfGroup = zoneOfGroups(doc.groups);
  const zones = topLevelGroups(doc.groups);
  // Zones are named in the order of the file, and nodes outside every zone after them.
  const order = new Map<string, number>([
    ...zones.map((g, i): [string, number] => [g.id, i]),
    ...doc.nodes.map((n, i): [string, number] => [n.id, zones.length + i]),
  ]);
  const rank = (piece: string): number => order.get(piece) ?? 0;
  const called = new Map(zones.map((g) => [g.id, `"${g.label || g.id}"`]));
  const name = (piece: string): string => called.get(piece) ?? piece;
  /** What a connection joins: `"A"` inside zone A, `"A"–"B"` between two. */
  const kindOf = (s: Segment) => {
    const owner = (id: string) => zoneOf.get(id) ?? zoneOfGroup.get(id) ?? id;
    const [a = '', b = ''] = [owner(s.from), owner(s.to)].sort((p, q) => rank(p) - rank(q));
    return {
      key: idPair(a, b),
      rank: [rank(a), rank(b)] as const,
      text: a === b ? name(a) : `${name(a)}–${name(b)}`,
    };
  };
  const tally = new Map<string, { zones: string; count: number }>();
  for (const [s, t] of pairs) {
    const [one, other] = [kindOf(s), kindOf(t)].sort(
      (p, q) => p.rank[0] - q.rank[0] || p.rank[1] - q.rank[1],
    );
    if (!one || !other) continue;
    const key = idPair(one.key, other.key);
    const seen = tally.get(key);
    if (seen) seen.count++;
    else tally.set(key, { zones: `${one.text} × ${other.text}`, count: 1 });
  }
  // Ties stay in the order they were first met, which follows the edges as written.
  return [...tally.values()].sort((a, b) => b.count - a.count);
}

/**
 * What a line that closes a loop did to the layout. An animate line closes the loop that the lines
 * written before it set out. A static line gives way to the flow wherever it is written (the layout
 * reads the animate statements of all steps first, and the static ones after them), so the lines that
 * set its loop out need not stand before it: they are the animate ones, and the static ones before it.
 */
function backEdgeNote(
  connections: readonly DavConnection[],
  edge: { from: string; to: string; loop: readonly string[] },
  columnOf: (id: string) => number,
): string {
  const joining = (a: string, b: string): DavConnection | undefined =>
    connections.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a));
  const isStatic = (a: string, b: string): boolean => joining(a, b)?.animated === false;
  const written = joining(edge.from, edge.to);
  const arrow = written ? arrowOf(written) : '-->';
  // The lines of the loop, each static or not: the loop names the nodes they lead through.
  const statics = edge.loop.slice(1).map((id, i) => isStatic(edge.loop[i] ?? '', id));
  const byTheFlow = statics.every((s) => !s)
    ? 'the animate connections set out, wherever they are written: a static connection gives way to them'
    : statics.every((s) => s)
      ? 'the static connections before it set out'
      : 'the animate connections, wherever they are written, and the static connections before it set out: a static connection gives way to the flow';
  const setOut = isStatic(edge.from, edge.to) ? byTheFlow : 'the lines before it set out';
  return `${edge.from} ${arrow} ${edge.to} points back: it closes the loop ${edge.loop.join(' → ')}, which ${setOut}, so it does not set where the two stand. ${edge.from} stands in column ${columnOf(edge.from)}, and ${edge.to} in column ${columnOf(edge.to)}.`;
}

function countLikeSlots(cls: LikeClass): { nodes: number; empty: number; subgroups: number } {
  let nodes = 0;
  let empty = 0;
  let subgroups = 0;
  const visit = (slot: TemplateGroupSlot, isRoot: boolean): void => {
    if (!isRoot) subgroups++;
    for (const ns of slot.nodeSlots) {
      nodes++;
      if (ns.memberNodes.size < cls.members.length) empty++;
    }
    for (const child of slot.childGroupSlots) visit(child, false);
  };
  visit(cls.mapping.rootSlot, true);
  return { nodes, empty, subgroups };
}

export function layoutReport(doc: DavDocument): LayoutReport {
  if (doc.nodes.length === 0) return { summary: [], notes: [] };
  const layout = computeLayout(doc);
  const connections = synthesizedConnections(doc);
  const rectOf = (id: string): Rect[] => {
    const rect = layout.nodes[id];
    return rect ? [rect] : [];
  };
  const nodeRects = doc.nodes.flatMap((n) => rectOf(n.id));
  const all = enclosingRect([...nodeRects, ...Object.values(layout.groups)]);
  const width = Math.round(all.width);
  const height = Math.round(all.height);
  // The pairs of connections that cross, as the layout counts them: on straight lines.
  const segments = segmentsOf(linksOf(doc), layout);
  const crossingPairs = segments.flatMap((s, i) =>
    segments
      .slice(i + 1)
      .filter((t) => !shareStation(s, t) && properlyCross(s, t))
      .map((t): CrossingPair => [s, t]),
  );
  // Each connection as synthesized across steps.
  const written = (s: Segment): string => {
    const edge = connections.find((e) => e.from === s.from && e.to === s.to);
    return `${s.from} ${edge ? arrowOf(edge) : '-->'} ${s.to}`;
  };
  const crossing = crossingPairs.map(([s, t]) => `${written(s)} and ${written(t)}`);
  const crossings = crossing.length;

  const summary = [
    `layout: ${width} x ${height} (${proportion(width, height)}), ${columns(nodeRects)} columns x ${rows(nodeRects)} rows of nodes, ${crossings} ${crossings === 1 ? 'crossing' : 'crossings'}`,
  ];
  // Every node of a zone, those of the zones inside it included.
  const parents = parentMap(doc.groups);
  const inside = (zone: string) =>
    doc.nodes.filter((n) => ancestorIds(parents, n.parentId).includes(zone));
  const zones = topLevelGroups(doc.groups)
    .map((g) => ({ g, rects: inside(g.id).flatMap((n) => rectOf(n.id)) }))
    .filter(({ rects }) => rects.length > 0);
  if (zones.length > 0) {
    summary.push(
      `layout: zones, as columns x rows of nodes: ${zones.map(({ g, rects }) => `"${g.label || g.id}" ${grid(rects)}`).join(', ')}`,
    );
  }
  const likeClasses = orderedLikeClasses(doc);
  if (likeClasses.length > 0) {
    const parts = likeClasses.map((cls) => {
      const stats = countLikeSlots(cls);
      const align = likeAlignmentLabel(cls, layout);
      const sub =
        stats.subgroups > 0
          ? ` across ${stats.subgroups} ${stats.subgroups === 1 ? 'subgroup' : 'subgroups'}`
          : '';
      const empty = stats.empty > 0 ? ` (${stats.empty} empty)` : '';
      return `(${cls.members.join(', ')}): ${stats.nodes} ${stats.nodes === 1 ? 'slot' : 'slots'}${sub}${empty}, ${align}`;
    });
    summary.push(`layout: like ${parts.join('; ')}`);
  }
  if (zones.length > 0 && crossings > 0) {
    const kinds = crossingsByZone(doc, crossingPairs);
    const rest = kinds.slice(KINDS_NAMED);
    const restCrossings = rest.reduce((sum, { count }) => sum + count, 0);
    const byZone = `${kinds
      .slice(0, KINDS_NAMED)
      .map(({ zones: joined, count }) => `${joined} ${count}`)
      .join(
        ', ',
      )}${rest.length > 0 ? `, and ${restCrossings} more in ${rest.length} other pairs` : ''}`;
    summary.push(
      `layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: ${byZone}`,
    );
  }

  const notes: Array<Hint & { code: (typeof NOTE_CODES)[number] }> = [];
  if (height > width * TALL_FROM) {
    notes.push({
      code: 'tall-diagram',
      message: `The diagram is ${(height / width).toFixed(1)} times as tall as it is wide. Nodes that stand at the same place in the flow are stacked in one column: where one of them really feeds another, write that connection in the step where it happens, and it moves to the right.`,
    });
  }
  for (const g of doc.groups) {
    const held = new Set(doc.nodes.filter((n) => n.parentId === g.id).map((n) => n.id));
    const own = [...held].flatMap((id) => rectOf(id));
    // Nodes in one column with a line between two of them are a flow drawn downwards, not peers
    // without a connection: the note would say that none runs between them, and to write one.
    const joined = connections.some((e) => e.from !== e.to && held.has(e.from) && held.has(e.to));
    if (own.length >= STACK_FROM && columns(own) === 1 && !joined) {
      notes.push({
        code: 'stacked-zone',
        message: `Zone "${g.label || g.id}" stacks its ${own.length} nodes in one column, because no connection runs between them. That is right for peers, such as replicas, separate stores, outside services or people, and the note can then be left. If one of them feeds another, write that connection in the step where it happens, and they spread to the right.`,
      });
    }
  }
  // The columns as `--map` numbers them: across the whole diagram, from the left.
  const columnXs = [...new Set(nodeRects.map((r) => standsAt(r).x))].sort((a, b) => a - b);
  const columnOf = (id: string): number => {
    const rect = layout.nodes[id];
    return rect ? columnXs.indexOf(standsAt(rect).x) + 1 : 0;
  };
  // Lines that end at a zone itself stand in no column: only those between two nodes are told.
  for (const edge of loopClosers(doc)) {
    if (!layout.nodes[edge.from] || !layout.nodes[edge.to]) continue;
    notes.push({ code: 'back-edge', message: backEdgeNote(connections, edge, columnOf) });
  }
  if (crossings > 0) {
    notes.push({
      code: 'crossings',
      message: `${crossings === 1 ? 'One pair of connections crosses' : `${crossings} pairs of connections cross`}, counted on straight lines between the nodes: ${crossing.slice(0, CROSSINGS_NAMED).join('; ')}${crossings > CROSSINGS_NAMED ? '; and more' : ''}. The layout has weighed them against the length of the lines, so there is nothing to rewrite for them: see only whether one of those connections is written the wrong way round.`,
    });
  }
  return { summary, notes };
}
