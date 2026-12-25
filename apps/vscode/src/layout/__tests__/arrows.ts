// What the rule of the arrows (docs/layout/rules.md) leaves open, for the tests that hold a picture to it.

import type { DavDocument } from '../../model/types';
import { leadsAstray } from '../flow/judge';
import { buildModel, DEFAULT_FLOW_PARAMS } from '../flow2d';
import type { Layout, Rect } from '../index';

/** Whether the steps write the line between two nodes `<->`: a request and its answer, which may run either way. */
export function writtenBothWays(doc: DavDocument): (a: string, b: string) => boolean {
  const trips = new Set<string>();
  for (const { animations } of doc.steps)
    for (const { from, to, direction } of animations)
      if (direction === 'bidirectional') trips.add(`${from} ${to}`).add(`${to} ${from}`);
  return (a, b) => trips.has(`${a} ${b}`);
}

/**
 * Whether a line turns from the end of a row to the start of the next, as the text of a page does:
 * in the box that holds both ends, nothing stands further right beside its start, and nothing
 * further left beside its end, which is below.
 */
export function turnsToNextRow(doc: DavDocument, layout: Layout, u: string, v: string): boolean {
  const parent = new Map([...doc.groups, ...doc.nodes].map((b) => [b.id, b.parentId]));
  const up = (id: string): string[] => [
    id,
    ...(parent.get(id) ? up(parent.get(id) as string) : []),
  ];
  const rect = (id: string): Rect => (layout.nodes[id] ?? layout.groups[id]) as Rect;
  const a = up(u).find((id) => up(v).some((x) => parent.get(x) === parent.get(id))) as string;
  const b = up(v).find((id) => parent.get(id) === parent.get(a)) as string;
  const [from, to] = [rect(a), rect(b)];
  const beside = (of: Rect): Rect[] =>
    [...parent]
      .filter(([id, p]) => p === parent.get(a) && id !== a && id !== b && rect(id))
      .map(([id]) => rect(id))
      .filter((r) => r.y < of.y + of.height && of.y < r.y + r.height);
  return (
    to.y >= from.y + from.height &&
    beside(from).every((r) => r.x < from.x) &&
    beside(to).every((r) => r.x > to.x)
  );
}

/** The lines of work of a diagram (`-->`), as its picture draws them. */
export function linesOfWork(doc: DavDocument, layout: Layout) {
  const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
  const rect = (id: string): Rect => {
    const r = layout.nodes[id] ?? layout.groups[id];
    if (!r) throw new Error(`nothing drawn for ${id}`);
    return r;
  };
  return m.edges
    .filter((e) => e.kind === 0 && e.work)
    .map((e) => ({
      line: `${m.ids[e.u]} --> ${m.ids[e.v]}`,
      u: m.ids[e.u] as string,
      v: m.ids[e.v] as string,
      from: rect(m.ids[e.u] as string),
      to: rect(m.ids[e.v] as string),
      nodes: !m.isGroup[e.u] && !m.isGroup[e.v],
    }));
}

/**
 * The lines of work that a picture leads against the rule of the arrows: to the left without leading
 * down, or straight up; but for one that turns to the next row (`turnsToNextRow`).
 */
export function linesAstray(doc: DavDocument, layout: Layout): string[] {
  return linesOfWork(doc, layout)
    .filter((l) => leadsAstray(l.from, l.to, l.nodes) && !turnsToNextRow(doc, layout, l.u, l.v))
    .map((l) => l.line);
}
