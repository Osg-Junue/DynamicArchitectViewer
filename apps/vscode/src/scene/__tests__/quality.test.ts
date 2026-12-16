import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LARGE_DIAGRAMS, readExample } from './helpers';
import { type Quality, qualityOf } from './quality';

describe('how readable a diagram is in v2', () => {
  /**
   * What each diagram is held to: short lines that run the way a diagram is read, and nothing
   * tangled. A change to the layout, to the routing or to the labels that makes a diagram read
   * better may tighten these numbers; one that sends more of the flow against the reading, or
   * adds crossings, turns or covered labels, fails.
   *
   * `flowForward`, `forward` and `aspect` are lower bounds (`aspect` is also capped against
   * extreme ribbons); every other field is an upper bound.
   */
  // biome-ignore format: one diagram to a line, so that the numbers can be compared down a column.
  const BUDGET: Record<string, Quality> = {
    '01-infra-ha-failover.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 2.5 },
    '02-screen-flow-checkout.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 1.89 },
    '03-event-driven-async.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 2.5 },
    '04-enterprise-zero-trust-payment.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 2.5 },
    '05-sequence-payment-retry.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 2.5 },
    '06-lan-office-network.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 1, forward: 1, coveredLabels: 0, aspect: 1.23 },
    '07-dynamic-architect-viewer.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 2.13 },
    '01-ec-microservices.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 1.2 },
    '02-data-pipeline.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 4, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 4.24 },
    '03-hub-spoke-network.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 1.11 },
    '04-event-bus.dav': { flowForward: 1, flowCrossings: 7, flowWinding: 2, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 2, crossings: 9, sharedCrossings: 0, jogs: 1, forward: 1, coveredLabels: 0, aspect: 1.69 },
    '05-multi-region.dav': { flowForward: 1, flowCrossings: 3, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 5, sharedCrossings: 0, jogs: 0, forward: 0.94, coveredLabels: 0, aspect: 1.68 },
    '06-cicd-feedback.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 1, crossings: 0, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 1.85 },
    '07-zero-trust-nested.dav': { flowForward: 1, flowCrossings: 1, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 4, sharedCrossings: 0, jogs: 1, forward: 1, coveredLabels: 0, aspect: 1.61 },
    '08-iot-edge-cloud.dav': { flowForward: 1, flowCrossings: 0, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 1, sharedCrossings: 0, jogs: 0, forward: 0.92, coveredLabels: 0, aspect: 1.9 },
    '09-dense-mesh.dav': { flowForward: 1, flowCrossings: 10, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 1, crossings: 29, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 0.95 },
    '10-bank-unbalanced.dav': { flowForward: 1, flowCrossings: 1, flowWinding: 0, stepCalloutCollisions: 0, stepCoveredLabels: 0, winding: 0, crossings: 1, sharedCrossings: 0, jogs: 0, forward: 1, coveredLabels: 0, aspect: 1.4 },
  };
  const MAX_ASPECT = 6.5;

  const examples = readdirSync(resolve(__dirname, '../../../../../examples')).sort();
  const diagrams = [
    ...examples.map((file) => [file, readExample(file)] as const),
    ...LARGE_DIAGRAMS,
  ];

  it('has a budget for every diagram', () => {
    expect(diagrams.map(([id]) => id).sort()).toEqual(Object.keys(BUDGET).sort());
  });

  it.each(diagrams)('%s: stays within its readability budget', (id, dsl) => {
    const budget = BUDGET[id] as Quality;
    const now = qualityOf(dsl);

    // The work runs the way a diagram is read: to the right, or straight down
    expect(
      now.flowForward,
      'lines of work between zones that run as their arrows ask',
    ).toBeGreaterThanOrEqual(budget.flowForward);
    expect(
      now.forward,
      'lines of work and static lines between zones that run so',
    ).toBeGreaterThanOrEqual(budget.forward);

    // The lines of the flow stay simple
    expect(now.flowCrossings, 'crossings between rails of the flow').toBeLessThanOrEqual(
      budget.flowCrossings,
    );
    expect(now.flowWinding, 'rails of the flow turning three times or more').toBeLessThanOrEqual(
      budget.flowWinding,
    );
    expect(now.flowCrossings).toBeLessThanOrEqual(now.crossings);
    expect(now.flowWinding).toBeLessThanOrEqual(now.winding);

    // Each step plays without its callouts and labels covering one another
    expect(now.stepCalloutCollisions, 'overlapping callouts in a step phase').toBeLessThanOrEqual(
      budget.stepCalloutCollisions,
    );
    expect(
      now.stepCoveredLabels,
      'step static labels covered by rails or labels',
    ).toBeLessThanOrEqual(budget.stepCoveredLabels);

    // The overview as a whole
    expect(now.winding, 'rails that turn three times or more').toBeLessThanOrEqual(budget.winding);
    expect(now.crossings, 'crossings as drawn').toBeLessThanOrEqual(budget.crossings);
    expect(now.sharedCrossings, 'crossings of rails that share a station').toBeLessThanOrEqual(
      budget.sharedCrossings,
    );
    expect(now.jogs, 'rails between zones that step aside').toBeLessThanOrEqual(budget.jogs);
    expect(now.coveredLabels, 'overview labels written over something').toBeLessThanOrEqual(
      budget.coveredLabels,
    );
    expect(now.aspect, 'width to height minimum').toBeGreaterThanOrEqual(budget.aspect);
    expect(now.aspect, 'width to height maximum').toBeLessThanOrEqual(MAX_ASPECT);
  });

  it('draws none of the large diagrams taller than wide, but for the mesh, a little', () => {
    // Four zones of the mesh stand one above the other: 29 crossings, and 34 in a wider picture.
    for (const [id, dsl] of LARGE_DIAGRAMS)
      expect(qualityOf(dsl).aspect, id).toBeGreaterThan(id === '09-dense-mesh.dav' ? 0.9 : 1);
  });

  it('leaves a line that closes a loop out of flowForward, and static lines out of flowCrossings', () => {
    const dsl = `
group g1 "Upstream" {
  node a "A"
  node b "B"
}
group g2 "Midstream" {
  node c "C"
  node d "D"
}
group g3 "Downstream" {
  node e "E"
  node f "F"
}
step "Forward" {
  static a ..> f : "Telemetry"
  static b ..> e : "Config"
  animate a --> c : "Req 1"
  animate b --> d : "Req 2" [parallel: true]
  animate c --> e : "Next 1"
  animate d --> f : "Next 2" [parallel: true]
  animate e --> a : "Callback"
}
`;
    const q = qualityOf(dsl);
    // The callback runs back to the start, against the reading, and does not count.
    expect(q.flowForward).toBe(1);
    expect(q.forward).toBe(1);
    // The two static lines cross each other; no line of the flow crosses another.
    expect(q.flowCrossings).toBe(0);
    expect(q.stepCoveredLabels).toBe(0);
    expect(q.coveredLabels).toBe(0);
  });

  it('allows sequential callouts on the same rail without flagging phase collisions', () => {
    const dsl = `
node a "A"
node b "B"
step "Ping-Pong" {
  animate a --> b : "Send" [desc: "First phase message"]
  animate b --> a : "Reply" [desc: "Second phase reply"]
}
`;
    const q = qualityOf(dsl);
    expect(q.stepCalloutCollisions).toBe(0);
    expect(q.flowForward).toBe(1);
  });

  it('does not count a straddling shared-trunk inter-zone Y-fork as misalignment jogs', () => {
    const dsl = `
group left "Left" {
  node hub "Hub"
}
group right "Right" {
  node up "Up"
  node down "Down"
}
step "Fork" {
  animate hub --> up : "Upper"
  animate hub --> down : "Lower" [parallel: true]
}
`;
    const q = qualityOf(dsl);
    expect(q.jogs).toBe(0);
    expect(q.sharedCrossings).toBe(0);
  });
});
