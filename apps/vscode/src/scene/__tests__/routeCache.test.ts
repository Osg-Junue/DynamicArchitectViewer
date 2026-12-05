import '../registerLayoutEvaluator';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { resolveView } from '../resolve';

/** Six nodes, five of them in a zone; `n1` has lines to all the others. */
const diagram = (lineOfStep3: string): string => `node n0 "N0" [icon: server]
group g "G" {
  node n1 "N1" [icon: server]
  node n2 "N2" [icon: server]
  node n3 "N3" [icon: server]
  node n4 "N4" [icon: server]
  node n5 "N5" [icon: server]
}
step "s0" {
  animate n2 --> n1
  animate n3 --> n1
  animate n1 --> n4
}
step "s1" {
  animate n5 --> n1
  animate n0 --> n1
}
step "s2" {
  ${lineOfStep3}
}
step "s3" {
  animate n5 --> n1
}
`;

/** Another diagram: routing it leaves nothing of the diagrams above in any cache. */
const OTHER =
  'node x "X" [icon: server]\nnode y "Y" [icon: server]\nstep "s" {\n  animate x --> y\n}\n';

/** The rails of the whole diagram, as the preview draws them after the diagram drawn before. */
const railsOf = (text: string) => {
  const doc = parse(text).document;
  return resolveView(doc, computeLayout(doc), null).edges.map((e) => [
    e.id,
    'points' in e.path ? e.path.points : null,
  ]);
};

/** The rails of a diagram drawn with nothing remembered of the diagram before. */
const fresh = (text: string) => {
  railsOf(OTHER);
  return railsOf(text);
};

describe('the rails remembered from the last diagram drawn', () => {
  it('are routed again when a line of a step turns two-way', () => {
    // Which ends of n1 -> n5 may join a bundle depends on how each step draws the pair, and the
    // overview has it two-way in both texts.
    const before = diagram('animate n1 --> n5');
    const after = diagram('animate n1 <-> n5');
    const first = fresh(before);
    const warm = railsOf(after);
    const cold = fresh(after);
    // the two texts give different rails, so a remembered rail can be told from a new one
    expect(cold).not.toEqual(first);
    expect(warm).toEqual(cold);
  });
});
