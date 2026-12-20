import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { KnownCosts } from '../flow/known';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';

// The costs the search knows of the arrangements it tried (`Search.evaluateKnown`), by key: a key
// is told apart from every other by all of its numbers, also where their hashes are the same, and
// what the current generation drops on being full is still found in the old one.
const key = (...units: number[]): Uint16Array => Uint16Array.from(units);

describe('the costs known of arrangements tried', () => {
  it('finds a key by all of its numbers, not by its hash', () => {
    const known = new KnownCosts(100, 1000);
    known.add(key(1, 2, 3), 3, 7, 5.5, true);
    known.add(key(1, 2, 4), 3, 7, 6.5, false);
    known.add(key(1, 2), 2, 7, 7.5, true);
    const at = known.find(key(1, 2, 3), 3, 7);
    expect([known.cost(at), known.exact(at)]).toEqual([5.5, true]);
    const other = known.find(key(1, 2, 4), 3, 7);
    expect([known.cost(other), known.exact(other)]).toEqual([6.5, false]);
    expect(known.cost(known.find(key(1, 2), 2, 7))).toBe(7.5);
    expect(known.find(key(1, 2, 5), 3, 7)).toBe(-1);
    expect(known.find(key(1, 2, 3), 3, 8)).toBe(-1);
  });

  it('keeps what is set of an entry', () => {
    const known = new KnownCosts(100, 1000);
    const at = known.add(key(9), 1, 1, 2, false);
    known.set(at, 3.25, true);
    const again = known.find(key(9), 1, 1);
    expect([known.cost(again), known.exact(again)]).toEqual([3.25, true]);
  });

  it('finds a key of the last generation, and none of the one before', () => {
    const known = new KnownCosts(2, 1000);
    known.add(key(1), 1, 1, 1, true);
    known.add(key(2), 1, 2, 2, true);
    known.add(key(3), 1, 3, 3, true); // a new generation: 1 and 2 are the old one
    expect(known.cost(known.find(key(1), 1, 1))).toBe(1); // copied into the current one
    known.add(key(4), 1, 4, 4, true); // full again: 3 and 1 are the old one, 2 is gone
    expect(known.find(key(2), 1, 2)).toBe(-1);
    expect(known.cost(known.find(key(3), 1, 3))).toBe(3);
  });

  it('grows past the room it starts with, and forgets all where asked', () => {
    const known = new KnownCosts(100_000, 1 << 20);
    const long = (i: number): Uint16Array =>
      Uint16Array.from({ length: 300 }, (_, k) => (i + k) & 0xffff);
    for (let i = 0; i < 2000; i++) known.add(long(i), 300, i & 15, i, true);
    for (let i = 0; i < 2000; i++) expect(known.cost(known.find(long(i), 300, i & 15))).toBe(i);
    known.clear();
    expect(known.find(long(5), 300, 5)).toBe(-1);
  });
});

// `Search.knownFor` compares the costs of the search one by one, which is quicker than reading them
// as keys: a cost it left out would keep what was worked out with the costs of another start.
describe('the costs known of the search', () => {
  it('are forgotten where any cost of the search changes', () => {
    const doc = parse('node a "A"\nnode b "B"\na --> b\n').document;
    const prm = { ...DEFAULT_FLOW_PARAMS };
    const search = new Engine(buildModel(doc, prm), prm) as unknown as {
      prm: Record<string, unknown>;
      knownPrm: Record<string, unknown> | undefined;
      knownFor(): void;
    };
    search.knownFor();
    for (const name of Object.keys(DEFAULT_FLOW_PARAMS)) {
      const was = search.prm[name];
      const other = Symbol(name);
      search.prm[name] = other;
      search.knownFor();
      expect(search.knownPrm?.[name], name).toBe(other);
      search.prm[name] = was;
      search.knownFor();
    }
  });
});
