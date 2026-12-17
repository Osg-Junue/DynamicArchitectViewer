import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeFlowLayout } from '../flow2d';
import {
  computeLayout,
  getRailEvaluator,
  planLayout,
  type RailEvaluator,
  registerRailEvaluator,
} from '../index';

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
      // another name that takes as much room
      n.label = [...n.label].reverse().join('').trim();
      Object.assign(n, { badge: 'NEW', color: 'red' });
    }
    for (const s of edited.steps) {
      s.title = 'Another step';
      for (const a of s.animations) {
        Object.assign(a, { desc: 'More' });
        if (a.label) a.label = [...a.label].reverse().join('').trim();
      }
    }
    expect(computeLayout(edited)).toBe(first);
    expect(planLayout(edited)).toEqual(first);
  });

  it('is only given room for other names and ids, not arranged again for them', () => {
    const drawn = getRailEvaluator() as RailEvaluator;
    let drawings = 0;
    registerRailEvaluator((...args) => {
      drawings++;
      return drawn(...args);
    });
    try {
      const text = readFileSync(resolve(FIXTURES, '07-zero-trust-nested.dav'), 'utf8');
      planLayout(diagram('Retry', 'Tick')); // another one: the test before this arranged the same
      drawings = 0;
      planLayout(parse(text).document);
      expect(drawings).toBeGreaterThan(0);
      drawings = 0;
      const { document } = parse(text);
      for (const g of document.groups) g.label = `${g.label}, a zone with a much longer name`;
      for (const n of document.nodes) n.label = `${n.label} with more words`;
      for (const s of document.steps)
        for (const l of [...s.animations, ...s.statics]) l.label = 'A label it had not';
      const ids = new Map(
        [...document.groups, ...document.nodes].map(({ id }, i) => [id, `z${99 - i}`]),
      );
      const of = (id: string): string => ids.get(id) as string;
      for (const b of [...document.groups, ...document.nodes]) {
        b.id = of(b.id);
        if (b.parentId !== undefined) b.parentId = of(b.parentId);
      }
      for (const g of document.groups) if (g.like !== undefined) g.like = of(g.like);
      for (const s of document.steps)
        for (const l of [...s.animations, ...s.statics]) [l.from, l.to] = [of(l.from), of(l.to)];
      const layout = planLayout(document);
      expect(drawings).toBe(0);
      expect(layout).toEqual(computeFlowLayout(document));
      expect(Object.keys(layout.nodes).sort()).toEqual(document.nodes.map((n) => n.id).sort());
    } finally {
      registerRailEvaluator(drawn);
    }
  });
});
