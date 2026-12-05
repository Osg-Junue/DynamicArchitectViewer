import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';

// The search packs boxes the fast way, from caches kept per group and gaps in whole numbers
// (`updateX`, `updateY`, `rulesXFast`, `blockedFast`). The full rules (`consX`, `consY`, `rulesX`,
// `blocked`) are what the fast way stands for, and must give the same places and the same cost.
const FIXTURES = resolve(__dirname, '../../scene/__tests__/fixtures');
const EXAMPLES = resolve(__dirname, '../../../../../examples');
const files = [
  ...readdirSync(FIXTURES).map((name) => [name, resolve(FIXTURES, name)]),
  ...readdirSync(EXAMPLES)
    .filter((name) => name.endsWith('.dav'))
    .map((name) => [name, resolve(EXAMPLES, name)]),
];

/** The switches the constructor sets from the gaps; a test turns them off to ask the full rules. */
type Switches = { fastX: boolean; intGapY: boolean };
const placed = (eng: Engine) => [eng.gx, eng.gr, eng.gy, eng.gb].map((a) => Array.from(a));

describe('the fast packing of the search', () => {
  it.each(files)('places the boxes of %s as the full rules do', (_name, file) => {
    const doc = parse(readFileSync(file as string, 'utf8')).document;
    const prm = { ...DEFAULT_FLOW_PARAMS };
    const eng = new Engine(buildModel(doc, prm), prm);
    eng.arrangeAll();
    eng.solve(0);
    const fast = placed(eng);
    const fastCost = eng.cost(0);

    const switches = eng as unknown as Switches;
    switches.fastX = false;
    eng.solve(0);
    expect(placed(eng)).toEqual(fast);
    expect(eng.cost(0)).toBe(fastCost);

    switches.intGapY = false;
    eng.solve(0);
    expect(placed(eng)).toEqual(fast);
    expect(eng.cost(0)).toBe(fastCost);
  });
});
