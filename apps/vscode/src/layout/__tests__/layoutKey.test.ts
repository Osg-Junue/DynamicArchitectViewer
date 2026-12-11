import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, planLayout } from '../index';

// A payment service that retries as a whole, and a check that ticks on its own.
const diagram = (groupLoop: string, nodeLoop: string) =>
  parse(`node shop "Shop"
group pay "Payment service" {
  node check "Check"
  node charge "Charge"
}
node bank "Bank"
step "Pay" {
  animate shop --> check : "Pay"
  animate check --> charge : "Approved"
  animate charge --> bank : "Capture"
}
step "Retry" {
  animate pay --> pay : "${groupLoop}"
  animate check --> check : "${nodeLoop}"
}`).document;

describe('the layout remembered for a diagram', () => {
  it('is worked out again when the label of a packet on a group loop changes, which the rails it is compared by read', () => {
    const first = computeLayout(diagram('Retry', 'Tick'));
    expect(computeLayout(diagram('Retry', 'Tick'))).toBe(first);
    const longer = diagram('Retry in 5 s, then give up and refund', 'Tick');
    const again = computeLayout(longer);
    expect(again).not.toBe(first);
    expect(again).toEqual(planLayout(longer));
  });

  it('is kept when only the label of a packet on a node loop changes, which nothing of the layout reads', () => {
    const first = computeLayout(diagram('Retry', 'Tick'));
    expect(computeLayout(diagram('Retry', 'Tick, then tock'))).toBe(first);
  });
});
