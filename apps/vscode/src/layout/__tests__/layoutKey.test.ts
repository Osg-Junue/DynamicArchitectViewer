import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, planLayout } from '../index';

const FIXTURES = resolve(__dirname, '../../scene/__tests__/fixtures');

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
  it('is kept when only the label of a packet on a loop changes, which nothing of the layout reads', () => {
    const first = computeLayout(diagram('Retry', 'Tick'));
    for (const other of [
      diagram('Retry', 'Tick, then tock'),
      diagram('Retry in 5 s, then give up and refund', 'Tick'),
    ]) {
      expect(computeLayout(other)).toBe(first);
      expect(planLayout(other)).toEqual(first);
    }
  });

  it('is the one the diagram would get now, whatever the edit that kept it', () => {
    // Every field of a diagram that the layout is not worked out again for is changed at once.
    const { document } = parse(readFileSync(resolve(FIXTURES, '07-zero-trust-nested.dav'), 'utf8'));
    const first = computeLayout(document);
    const edited = structuredClone(document);
    edited.title = 'Another title';
    for (const g of edited.groups) Object.assign(g, { color: 'red', border: 'dashed' });
    for (const n of edited.nodes) {
      n.label = `${n.label} with more words than any name had before`;
      Object.assign(n, { sub: 'A second line of its own', badge: 'NEW', color: 'red' });
    }
    for (const s of edited.steps) {
      s.title = 'Another step';
      for (const a of s.animations) Object.assign(a, { label: 'A longer label', desc: 'More' });
    }
    expect(computeLayout(edited)).toBe(first);
    expect(planLayout(edited)).toEqual(first);
  });
});
