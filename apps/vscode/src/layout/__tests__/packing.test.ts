import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import {
  buildModel,
  computeFlowLayout,
  DEFAULT_FLOW_PARAMS,
  Engine,
  type EngineOptions,
} from '../flow2d';
import type { Layout } from '../metrics';
import { getRailEvaluator, registerRailEvaluator } from '../routerHook';

// The search packs boxes the fast way, from caches kept per group and gaps in whole numbers
// (`updateX`, `updateY`, `rulesXFast`, `blockedFast`). The full rules (`consX`, `consY`, `rulesX`,
// `blocked`) are what the fast way stands for, and must give the same places and the same cost
// both on individual solves and throughout the full layout search.
const FIXTURES = resolve(__dirname, '../../scene/__tests__/fixtures');
const EXAMPLES = resolve(__dirname, '../../../../../examples');
const files = [
  ...readdirSync(FIXTURES).map((name) => [name, resolve(FIXTURES, name)] as const),
  ...readdirSync(EXAMPLES)
    .filter((name) => name.endsWith('.dav'))
    .map((name) => [name, resolve(EXAMPLES, name)] as const),
];

const placed = (eng: Engine) => [eng.gx, eng.gr, eng.gy, eng.gb].map((a) => Array.from(a));

/**
 * Runs `computeFlowLayout` with a capturing evaluator registered, so that the pictures it goes on from
 * are made as well and those it draws are collected.
 */
function runFullSearch(
  doc: ReturnType<typeof parse>['document'],
  options?: EngineOptions,
): { layout: Layout; candidates: Layout[] } {
  const prev = getRailEvaluator();
  const candidates: Layout[] = [];
  registerRailEvaluator((_doc, layout) => {
    candidates.push(layout);
    return {
      crossings: 0,
      sharedCrossings: 0,
      zonesPassed: 0,
      railBends: 0,
      railWinds: 0,
      railLong: 0,
      railLen: 0,
      railLeft: 0,
      y1: 0,
    };
  });
  try {
    const layout = computeFlowLayout(doc, {}, undefined, options);
    return { layout, candidates };
  } finally {
    registerRailEvaluator(prev);
  }
}

describe('the fast packing of the search', () => {
  it.each(files)('places the boxes of %s as the full rules do', (_name, file) => {
    const doc = parse(readFileSync(file, 'utf8')).document;
    const prm = { ...DEFAULT_FLOW_PARAMS };
    const model = buildModel(doc, prm);

    const engFast = new Engine(model, prm);
    engFast.arrangeAll();
    engFast.solve(0);
    const fast = placed(engFast);
    const fastCost = engFast.cost(0);

    const engFullX = new Engine(model, prm, { fastX: false });
    engFullX.arrangeAll();
    engFullX.solve(0);
    expect(placed(engFullX)).toEqual(fast);
    expect(engFullX.cost(0)).toBe(fastCost);

    const engFull = new Engine(model, prm, { fastX: false, intGapY: false });
    engFull.arrangeAll();
    engFull.solve(0);
    expect(placed(engFull)).toEqual(fast);
    expect(engFull.cost(0)).toBe(fastCost);
  });

  it.each(files)(
    'produces the exact same full layout for %s with fast packing disabled',
    (_name, file) => {
      const doc = parse(readFileSync(file, 'utf8')).document;
      const fast = runFullSearch(doc);
      const full = runFullSearch(doc, { fastX: false, intGapY: false });
      expect(full.layout).toEqual(fast.layout);
      expect(full.candidates).toEqual(fast.candidates);
    },
  );

  // A pile of groups written `like` is packed as the one column it is drawn as, the fast way
  // (`tieColumns`) as by the full rules (`rulesX`); the fixtures and examples hold no pile.
  it('packs a pile of groups written like as the full rules do', () => {
    const doc = parse(`
node user "Users" [icon: users]
group dr like prim "DR site" {
  node d_lb "LB" [icon: lb]
  group d_c2 "Cluster B" {
    node d_c2a "App" [icon: container]
    node d_c2d "Cache" [icon: cache]
  }
  node d_vault "Backup vault" [icon: storage]
  node d_mon "Monitor" [icon: monitor]
}
group prim "Primary site" {
  node p_lb "LB" [icon: lb]
  group p_c1 "Cluster A" {
    node p_c1a "App" [icon: container]
    node p_c1d "Cache" [icon: cache]
  }
  group p_c2 like p_c1 "Cluster B" {
    node p_c2a "App" [icon: container]
    node p_c2d "Cache" [icon: cache]
  }
}
step "Serve" {
  animate user --> p_lb
  animate p_lb --> p_c1a
  animate p_lb --> p_c2a
  animate p_c1a --> p_c1d
  animate p_c2a --> p_c2d
}
step "Failover" {
  animate user --> d_lb
  animate d_lb --> d_c2a
  animate d_c2a --> d_c2d
  animate d_c2d --> d_vault : "snapshot"
  static d_mon ..> d_c2a
}
`).document;
    const fast = runFullSearch(doc);
    const full = runFullSearch(doc, { fastX: false, intGapY: false });
    expect(full.layout).toEqual(fast.layout);
    expect(full.candidates).toEqual(fast.candidates);
  });

  // `fillBoxes` keeps the boxes of the last fast solve while no box was set aside or taken back
  // (`setActive`), and `cost` adds the unused room up from them. With `verifyCaches` both are worked
  // out again each time and the engine throws where they differ: a write of `active` that the
  // count of changes missed shows here.
  it.each(files)(
    'keeps the boxes of %s only while none was set aside or taken back',
    (_name, file) => {
      const doc = parse(readFileSync(file, 'utf8')).document;
      const fast = runFullSearch(doc);
      const verified = runFullSearch(doc, { verifyCaches: true });
      expect(verified.layout).toEqual(fast.layout);
      expect(verified.candidates).toEqual(fast.candidates);
    },
  );

  it('lists the boxes again when the children of a box are all taken back after its search', () => {
    // A copy with nothing written in it: the search of a box ends by taking its children back,
    // and the next solve of that box must not keep the boxes it listed before.
    const doc = parse(`node user "User" [icon: users]
group g0 "Region 1" {
  group g1 "Zone" {
    node n0 "n0" [icon: queue]
    node n1 "n1" [icon: server]
    node n2 "n2" [icon: monitor]
  }
}
group g2 like g0 "Region 2" {
}
step "Flow" {
  animate user --> n0
  animate n0 --> n1
  animate n1 --> n2
}`).document;
    const fast = runFullSearch(doc);
    const verified = runFullSearch(doc, { verifyCaches: true });
    expect(verified.layout).toEqual(fast.layout);
  });
});
