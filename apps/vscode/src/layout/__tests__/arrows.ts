// What the rule of the arrows (docs/layout/rules.md) leaves open, for the tests that hold a picture to it.

import type { DavDocument } from '../../model/types';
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
