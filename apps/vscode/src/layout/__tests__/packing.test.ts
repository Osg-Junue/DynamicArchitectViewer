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
 * Runs `computeFlowLayout` with a capturing evaluator registered so every search alternative
 * (`stacked`, `shared`, `reached`, `late`) is generated and collected alongside the base layout.
 */
function runFullSearch(
  doc: ReturnType<typeof parse>['document'],
  options?: EngineOptions,
): { layout: Layout; candidates: Layout[] } {
  const prev = getRailEvaluator();
  const candidates: Layout[] = [];
  registerRailEvaluator((_doc, layout) => {
    candidates.push(layout);
    return { crossings: 0, sharedCrossings: 0, railBends: 0, railLen: 0, railLeft: 0, y1: 0 };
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
});
