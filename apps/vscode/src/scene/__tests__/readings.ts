import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { resolveView } from '../index';
import type { DrawnRail } from '../readings';

export { type DrawnRail, unwrittenReadings } from '../readings';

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
