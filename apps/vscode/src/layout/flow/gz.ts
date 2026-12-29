/**
 * Wave 4 Champion unified defaults (100%-deterministic across 1–8 threads, zero size/kind
 * switching). Any key passed via the optional `GZ` JSON environment variable overrides its
 * default cleanly for reproducible ablations and sweeps.
 */
export interface GzKnobs {
  [key: string]: number | string | number[] | Array<[number, number, number, number]> | undefined;
  cjMode?: 'vanilla' | 'sym' | 't4';
  symCorner?: number;
  t4Sync?: number;
  h4d?: number;
  mw7?: number;
}

export const CHAMPION_DEFAULTS: GzKnobs = {
  saBase: 75000,
  sa: 400,
  chainShakes: 0,
  chain: 4,
  margin: 2,
  saAll: 1,
  saCarry: 12,
  wave1: 8,
  wave2: 0,
  evals: 0.12,
  taps: 0,
  apart: 1,
  phases: 3,
  keep: 4,
  drRounds: -1,
  drDraws: 8,
  work: [120, 2.2],
  shares: [0.44, 0.27, 0.29],
  cjMode: 'sym',
  symCorner: 1,
  h4d: 1,
  mw7: 1,
};

export const GZ: Record<string, number> & GzKnobs = (() => {
  const base = CHAMPION_DEFAULTS as Record<string, number> & GzKnobs;
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
      ?.env?.GZ;
    return env ? { ...base, ...(JSON.parse(env) as Record<string, number> & GzKnobs) } : { ...base };
  } catch {
    return { ...base };
  }
})();
