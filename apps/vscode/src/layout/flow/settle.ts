/**
 * The search for the picture of a diagram, from its first arrangement on (`arrangeFlow`).
 *
 * The search judges a place on boxes packed to the top left and on straight lines. Where the parts
 * stand in the end is only known once the final places are worked out. So the diagram is also arranged
 * from other starts, and in each of these pictures the places that cost the search little more than
 * the one taken, or less, are each finished, and taken where the picture is foretold to ask less of
 * its reader (`settle`). That is told without drawing, as a drawing takes as long as some forty such
 * tries; so the drawing only has the last word (`settleDrawn` in `drawn.ts`).
 *
 * The search is told as steps, the jobs it asks for (`jobs.ts`): the picture taken is the same
 * wherever they are done.
 */
import { compareCellScore } from './cellJudge';
import { GZ } from './gz';
import {
  type Count,
  distinct,
  drawOf,
  type Job,
  type Plain,
  type ScannedDrawn,
  type Settled,
  type Steps,
} from './jobs';
import { type Asked, askedOf, byRules, type Counted, countedOf, readsBetter } from './judge';
import type { FlowParams } from './params';

/** Which of two keeps the rules better, or as well and is foretold to ask less. */
const better = (a: Plain, b: Plain): number => byRules(a.stats, b.stats) || a.asks - b.asks;

/** Soft-astray ranking for choosing Stage-2 basins (never drops a far better a=1 basin!). */
const basinRank = (p: Plain): number => p.asks + 10 * p.stats.astray + 200 * p.stats.unstacked;

/** What the search found: the picture to take, and what was noted on the way to it. */
export interface Found {
  picture: Plain;
  /** From how many pictures the moves began (`settle`). */
  from: number;
  settled: Settled;
  drawn: Settled;
  shaken: Settled;
  /** What was counted on the pictures drawn, in their order. */
  judged: Counted[];
}

/** Number of parallel diverse starts and Stage-1 `CellJudge` hybrid chains. */
const GRID_CHAINS = 8;
/** Wave 2A: distinct basins given bounded Pass-0 settle in parallel. */
const GRID_POLISH_WAVE1 = 5;
/** Wave 2B: top distinct Wave-2A winners deepened with extra Pass-0 rounds + Pass-0 shakes in parallel. */
const GRID_POLISH_WAVE2 = 3;
/** Maximum distinct elites drawn in Stage 3A. */
const GRID_DRAWS = 8;
/** Maximum Pass-0-reranked neighbor candidates drawn in Stage 3B tight drawn polish. */
const GRID_POLISH_DRAWS = 8;

/** Minimum reading-cost gain required to switch away from `first` (matches `drawn.ts` `SEEN`). */
const SEEN = 0.25;

/**
 * Unified 4-Stage Elastic Grid-Native Search (`W2 + B1`) — ONE algorithm for all diagram sizes
 * and kinds, 100% deterministic across 1–8 threads:
 *
 * 0. `gridStart` (8 parallel): `first` + 3 native flow-first hierarchical `prm.starts` + 4 in-place
 *    beam growers (`heavy-down`, `none`, `right`, `flow-right`).
 * 1. `gridChain` (8 parallel): fast incremental `CellJudge` (Pass-0 + trunks + port faces) steepest
 *    descent + non-destructive Macro-SA escape + `around`-scoped shakes.
 * 2. `gridPolish` (Wave 2A: 5 parallel -> Wave 2B: top 3 parallel): two-stage `CellJudge`-filtered
 *    exact `Grid.placesFromCells + estimatePass0` settle + Pass-0-verified shakes (zero `Packing`,
 *    zero `networkSimplex`).
 * 3. `draw` (<= 8 + 8 parallel): real router selection (holding `first` unless clearly better by
 *    `SEEN = 0.25`) + Pass-0-reranked drawn polish.
 */
export function* steps(first: Plain, prm: FlowParams, parts: number): Steps<Found> {
  const zero: Settled = { rounds: 0, tried: 0, taken: 0 };

  // Respect explicit `{ settle: 0 }`: evaluate configured `prm.starts` (and `prm.strict` when every
  // arrangement still breaks the arrow rule), then choose by drawn lines with zero grid moves.
  if (prm.settle <= 0 || parts <= 0) {
    const startPics: Plain[] = [first];
    if (prm.starts.length > 0) {
      const jobs: Job[] = Array.from({ length: prm.starts.length }, (_, at) => ({
        key: `start ${at}`,
        kind: 'start',
        at,
        strict: false,
      }));
      for (let i = 0; i < jobs.length; i++) {
        const { picture } = yield { need: jobs[i] as Job, likely: jobs.slice(i + 1) };
        if (picture) startPics.push(picture);
      }
    }
    let pool = distinct(startPics).sort(better);
    if (pool[0]?.stats.astray && prm.strict.length > 0) {
      const sJobs: Job[] = Array.from({ length: prm.strict.length }, (_, at) => ({
        key: `strict ${at}`,
        kind: 'start',
        at,
        strict: true,
      }));
      for (let i = 0; i < sJobs.length; i++) {
        const { picture } = yield { need: sJobs[i] as Job, likely: sJobs.slice(i + 1) };
        if (picture) pool.push(picture);
      }
      pool = distinct(pool).sort(better);
    }
    const minStats = (pool[0] as Plain).stats;
    const toDraw = pool.filter((p) => byRules(p.stats, minStats) <= 0);
    // Keep `first` at index 0 when it ties on rules so `SEEN` protects it.
    const ordered = toDraw.includes(first) ? [first, ...toDraw.filter((p) => p !== first)] : toDraw;
    const dJobs = ordered.map(drawOf);
    const judged: Counted[] = [];
    let bestPic = ordered[0] as Plain;
    let bestAsked: Asked | undefined;
    for (let i = 0; i < dJobs.length; i++) {
      const pic = ordered[i] as Plain;
      const { lines } = yield { need: dJobs[i] as Job, likely: dJobs.slice(i + 1) };
      if (!lines) continue;
      const drawnObj = { ...pic, lines };
      const asked = askedOf(drawnObj);
      let took = false;
      if (!bestAsked) {
        bestPic = pic;
        bestAsked = asked;
        took = true;
      } else {
        const r = byRules(pic.stats, bestPic.stats);
        const by = bestPic === first ? SEEN : 0;
        if (r < 0 || (r === 0 && readsBetter(asked, bestAsked, by))) {
          bestPic = pic;
          bestAsked = asked;
          took = true;
        }
      }
      judged.push({ ...countedOf(drawnObj), taken: took });
    }
    return {
      picture: bestPic,
      from: pool.length,
      settled: zero,
      drawn: zero,
      shaken: zero,
      judged,
    };
  }

  // Stage 0: parallel hybrid diverse grid starts (respects explicit `prm.starts: []` -> `first` only).
  // Yield heaviest slots first (7..0) so `Threads.search` calibrates `longestOf['gridStart']`
  // from a full `growInPlace` job rather than instant slot 0 (`first`), avoiding false late timeouts!
  const startSlots = prm.starts.length > 0 ? GRID_CHAINS : 1;
  const startJobs: Job[] = Array.from({ length: startSlots }, (_, i) => {
    const slot = startSlots - 1 - i;
    return {
      key: `gstart ${slot}`,
      kind: 'gridStart',
      first: first.kept,
      slot,
    };
  });
  const startBySlot: Array<Plain | undefined> = new Array(startSlots).fill(undefined);
  for (let i = 0; i < startJobs.length; i++) {
    const done = yield { need: startJobs[i] as Job, likely: startJobs.slice(i + 1) };
    if (done.picture) startBySlot[startSlots - 1 - i] = done.picture;
  }
  const startPics = startBySlot.filter((p): p is Plain => p !== undefined);
  const uniqueStarts = distinct(startPics);
  const chainInputs = uniqueStarts.length > 0 ? uniqueStarts : startPics;

  // Stage 1: parallel `CellJudge` hybrid chains (1 per start slot, wrapping with distinct seeds)
  const chainMaxTries = Math.round(Math.max(1800, Math.round((parts + 1) * 16)) * (GZ.chain ?? 1));
  const chainShakes = prm.shake > 0 ? (GZ.chainShakes ?? 6) : 0;
  const polishShakes = prm.shake > 0 ? (GZ.polishShakes ?? 10) : 0;
  const chainCount = prm.starts.length > 0 ? GRID_CHAINS : 1;
  const saSteps = GZ.sa !== undefined ? Math.round((GZ.saBase ?? 0) + (parts + 1) * GZ.sa) : undefined;
  const plan = (GZ as unknown as { plan?: Array<[number, number, number, number]> }).plan;
  const phases = saSteps !== undefined ? Math.max(1, plan?.length ?? GZ.phases ?? 1) : 1;
  const shares = (GZ as unknown as { shares?: number[] }).shares ?? [];
  /** The share of the work of the annealing that a part of it is given, where it goes by its work. */
  const workOf = (ph: number): { saWork?: number } =>
    (GZ as unknown as { work?: number[] }).work ? { saWork: shares[ph] ?? 1 / phases } : {};
  const settledCount: Count = { tried: 0, taken: 0 };
  const shakenCount: Count = { tried: 0, taken: 0 };
  /** What each chain goes on from: at first the starts, each in its slot. */
  let sources: Array<{ pic: Plain; temp?: number | undefined }> = [];
  const firstCount = phases > 1 && chainCount > 1 ? Math.max(1, plan?.[0]?.[1] ?? GZ.n1 ?? chainCount) : chainCount;
  for (let ci = 0; ci < firstCount; ci++) {
    const src = chainInputs[ci % chainInputs.length];
    if (src?.kept.cells) sources.push({ pic: src });
  }
  const cut = (ph: number): number =>
    ph <= 0
      ? 0
      : ph >= phases
        ? (saSteps as number)
        : Math.floor((saSteps as number) * (plan ? (plan[ph - 1] as [number, number, number, number])[0] : GZ.p1 !== undefined && phases === 2 ? GZ.p1 : ph / phases));
  // The annealing in parts: after each part but the last, the chains that stand best are gone on
  // with, each by several chains with lots of their own (the others end there).
  for (let ph = 0; ph + 1 < phases && saSteps !== undefined && sources.length > 0; ph++) {
    const partJobs: Job[] = sources.map(({ pic, temp }, ci) => ({
      key: `gchain ${ph} ${ci}`,
      kind: 'gridChain',
      snap: pic.kept.cells as NonNullable<Plain['kept']['cells']>,
      seed: 1336 + ci * 997 + ph * 104729 + (GZ.seed ?? 0) * 15434,
      origin: pic.origin,
      maxTries: chainMaxTries,
      shakes: 0,
      sa: saSteps,
      anneal: true,
      saFrom: cut(ph),
      saStop: cut(ph + 1),
      ...workOf(ph),
      ...(plan ? { saStride: (plan[ph] as number[])[2] as number } : {}),
      ...(temp !== undefined ? { saTemp: temp } : {}),
    }));
    const stood: Array<{ pic: Plain; temp?: number | undefined }> = [];
    for (let i = 0; i < partJobs.length; i++) {
      const done = yield { need: partJobs[i] as Job, likely: partJobs.slice(i + 1) };
      settledCount.tried += done.count.tried;
      settledCount.taken += done.count.taken;
      const pic = done.pictures?.[0];
      if (pic) stood.push({ pic, temp: done.temp });
    }
    const keep = Math.max(1, Math.min(stood.length, plan?.[ph]?.[3] ?? GZ.keep ?? 4));
    const ranked = stood
      .map((x, i) => ({ x, i }))
      .sort((a, b) => basinRank(a.x.pic) - basinRank(b.x.pic) || a.i - b.i)
      .slice(0, keep)
      .map(({ x }) => x);
    const next =
      plan?.[ph + 1]?.[1] ?? (ph + 2 >= phases ? Math.max(1, GZ.n2 ?? chainCount) : sources.length);
    sources = Array.from(
      { length: chainCount > 1 ? next : 1 },
      (_, ci) => ranked[ci % ranked.length] as (typeof ranked)[number],
    );
  }
  const chainJobs: Job[] = [];
  for (let ci = 0; ci < sources.length; ci++) {
    const { pic: src, temp } = sources[ci] as (typeof sources)[number];
    chainJobs.push({
      key: `gchain ${ci}`,
      kind: 'gridChain',
      snap: src.kept.cells as NonNullable<Plain['kept']['cells']>,
      seed: 1336 + ci * 997 + (phases > 1 ? (phases - 1) * 104729 : 0) + (GZ.seed ?? 0) * 15434,
      origin: src.origin,
      maxTries: chainMaxTries,
      shakes: chainShakes,
      ...(saSteps !== undefined ? { sa: saSteps } : {}),
      ...(GZ.saAll ? { anneal: GZ.saAll >= 2 ? ci > 0 : true } : {}),
      ...(phases > 1 ? { saFrom: cut(phases - 1) } : {}),
      ...workOf(phases - 1),
      ...(plan ? { saStride: (plan[phases - 1] as number[])[2] as number } : {}),
      ...(temp !== undefined ? { saTemp: temp } : {}),
    });
  }

  const candidatePool: Plain[] = [...uniqueStarts];
  for (let i = 0; i < chainJobs.length; i++) {
    const done = yield { need: chainJobs[i] as Job, likely: chainJobs.slice(i + 1) };
    settledCount.tried += done.count.tried;
    settledCount.taken += done.count.taken;
    if (done.shaken) {
      shakenCount.tried += done.shaken.tried;
      shakenCount.taken += done.shaken.taken;
    }
    if (done.pictures) candidatePool.push(...done.pictures);
  }

  // Stage 2A: 5 parallel exact Pass-0 pixel polish jobs on top 5 distinct basins (soft astray rank!)
  const rankedBasins = distinct(candidatePool).sort((a, b) => basinRank(a) - basinRank(b));
  const wave1Basins = rankedBasins.slice(0, GZ.wave1 ?? GRID_POLISH_WAVE1);
  // The last choice goes by the rules first, so the pictures that keep them best have half of the
  // places at least: the others are gone on with only as far as they may come to keep them as well.
  const keeping = distinct(candidatePool).sort(better);
  const inWave = new Set(wave1Basins.map((p) => p.print));
  let kept = wave1Basins.filter((p) => byRules(p.stats, (keeping[0] as Plain).stats) === 0).length;
  for (let i = wave1Basins.length - 1, n = 0; i >= 0 && kept * 2 < wave1Basins.length; ) {
    while (n < keeping.length && inWave.has((keeping[n] as Plain).print)) n++;
    const next = keeping[n];
    if (!next || byRules(next.stats, (keeping[0] as Plain).stats) !== 0) break;
    while (i >= 0 && byRules((wave1Basins[i] as Plain).stats, (keeping[0] as Plain).stats) === 0) i--;
    if (i < 0) break;
    wave1Basins[i--] = next;
    inWave.add(next.print);
    kept++;
  }
  const wave1Evals = Math.round(Math.max(180, Math.round((parts + 1) * 2.8)) * (GZ.evals ?? 1));
  const polishJobs1: Job[] = [];
  for (let pi = 0; pi < wave1Basins.length; pi++) {
    const b = wave1Basins[pi] as Plain;
    if (!b.kept.cells) continue;
    polishJobs1.push({
      key: `gpolish1 ${pi}`,
      kind: 'gridPolish',
      snap: b.kept.cells,
      origin: b.origin,
      seed: 7919 + pi * 1009,
      maxPass0Evals: wave1Evals,
      shakes: polishShakes,
    });
  }

  const polishedPics: Plain[] = [];
  for (let i = 0; i < polishJobs1.length; i++) {
    const done = yield { need: polishJobs1[i] as Job, likely: polishJobs1.slice(i + 1) };
    settledCount.tried += done.count.tried;
    settledCount.taken += done.count.taken;
    if (done.shaken) {
      shakenCount.tried += done.shaken.tried;
      shakenCount.taken += done.shaken.taken;
    }
    if (done.picture) polishedPics.push(done.picture);
  }

  // Stage 2B: Deepen top 3 distinct Wave-2A winners in parallel (extra Pass-0 rounds + macro shakes!)
  const wave2Winners = distinct(polishedPics)
    .sort(better)
    .slice(0, GZ.wave2 ?? GRID_POLISH_WAVE2);
  const wave2Evals = Math.round(Math.max(160, Math.round((parts + 1) * 2.2)) * (GZ.evals ?? 1));
  const polishJobs2: Job[] = [];
  for (let pi = 0; pi < wave2Winners.length; pi++) {
    const b = wave2Winners[pi] as Plain;
    if (!b.kept.cells) continue;
    polishJobs2.push({
      key: `gpolish2 ${pi}`,
      kind: 'gridPolish',
      snap: b.kept.cells,
      origin: b.origin,
      seed: 19001 + pi * 2027,
      maxPass0Evals: wave2Evals,
      shakes: polishShakes,
    });
  }
  for (let i = 0; i < polishJobs2.length; i++) {
    const done = yield { need: polishJobs2[i] as Job, likely: polishJobs2.slice(i + 1) };
    settledCount.tried += done.count.tried;
    settledCount.taken += done.count.taken;
    if (done.shaken) {
      shakenCount.tried += done.shaken.tried;
      shakenCount.taken += done.shaken.taken;
    }
    if (done.picture) polishedPics.push(done.picture);
  }
  const polishJobs = [...polishJobs1, ...polishJobs2];

  // Stage 3A: Parallel real router draws — draw `first` FIRST (when it ties on rules) and only
  // switch off `first` when another layout reads better by at least `SEEN = 0.25` (matching `drawn.ts`).
  const allFinal = distinct([...polishedPics, ...rankedBasins.slice(0, 6)]).sort(better);
  const bestRules = allFinal[0]?.stats ?? first.stats;
  const drawList: Plain[] = [];
  const drawSeen = new Set<number>();
  const addDraw = (p: Plain): void => {
    if (drawList.length >= GRID_DRAWS || drawSeen.has(p.print)) return;
    drawSeen.add(p.print);
    drawList.push(p);
  };
  if (byRules(first.stats, bestRules) <= 0) addDraw(first);
  for (const p of allFinal) {
    if (byRules(p.stats, bestRules) <= 0) addDraw(p);
  }
  for (const p of allFinal) addDraw(p);
  if (drawList.length === 0) addDraw(first);

  const drawJobs = drawList.map(drawOf);
  const judged: Counted[] = [];
  const drawnSeen = new Set<number>();
  let bestPic: Plain = drawList[0] as Plain;
  let bestAsked: Asked | undefined;

  for (let i = 0; i < drawJobs.length; i++) {
    const pic = drawList[i] as Plain;
    const { lines } = yield { need: drawJobs[i] as Job, likely: drawJobs.slice(i + 1) };
    drawnSeen.add(pic.print);
    if (!lines) continue;
    const drawnObj = { ...pic, lines };
    const asked = askedOf(drawnObj);
    let took = false;
    if (!bestAsked) {
      bestPic = pic;
      bestAsked = asked;
      took = true;
    } else {
      const r = byRules(pic.stats, bestPic.stats);
      const by = bestPic === first ? SEEN : 0;
      if (r < 0 || (r === 0 && readsBetter(asked, bestAsked, by))) {
        bestPic = pic;
        bestAsked = asked;
        took = true;
      }
    }
    judged.push({ ...countedOf(drawnObj), taken: took });
  }

  // Stage 3B: Pass-0-reranked Drawn Polish around Stage-3A winner.
  // `drRounds < 0` disables Stage 3B completely (skipping both sharded rounds and 8-way `drRounds === 0`).
  const drawnCount: Count = { tried: 0, taken: 0 };
  const drRounds = GZ.drRounds ?? 0;
  const drDraws = GZ.drDraws ?? 16;
  let stale = 0;
  for (let round = 0; round < drRounds && bestAsked && bestPic.kept.cells && stale < 2; round++) {
    const base: Plain = bestPic;
    const candJobs: Job[] = Array.from({ length: 8 }, (_, i) => ({
      key: `gdrawn ${base.print} ${stale} ${i}`,
      kind: 'gridDrawnCands',
      snap: base.kept.cells as NonNullable<Plain['kept']['cells']>,
      origin: base.origin,
      maxCands: Math.ceil((drDraws * (stale + 1) * 2) / 8),
      share: i,
    }));
    const near: Plain[] = [];
    for (let i = 0; i < candJobs.length; i++) {
      const done = yield { need: candJobs[i] as Job, likely: candJobs.slice(i + 1) };
      drawnCount.tried += done.count.tried;
      near.push(...(done.pictures ?? []));
    }
    const cands = distinct(near)
      .filter((p) => !drawnSeen.has(p.print) && byRules(p.stats, base.stats) <= 0)
      .sort((x, y) => byRules(x.stats, y.stats) || x.asks - y.asks)
      .slice(0, drDraws);
    const jobs = cands.map(drawOf);
    let took = false;
    for (let i = 0; i < jobs.length; i++) {
      const pic = cands[i] as Plain;
      const { lines } = yield { need: jobs[i] as Job, likely: jobs.slice(i + 1) };
      drawnSeen.add(pic.print);
      if (!lines) continue;
      const drawnObj = { ...pic, lines };
      const asked = askedOf(drawnObj);
      const r = byRules(pic.stats, bestPic.stats);
      const takes = r < 0 || (r === 0 && readsBetter(asked, bestAsked, bestPic === first ? SEEN : 0.1));
      if (takes) {
        bestPic = pic;
        bestAsked = asked;
        took = true;
        drawnCount.taken++;
      }
      judged.push({ ...countedOf(drawnObj), taken: takes });
    }
    stale = took ? 0 : stale + 1;
  }
  if (drRounds === 0 && bestAsked && bestPic.kept.cells) {
    // 8-way exact parallel split of `generateDrawnPolishCandidates`:
    // Wave A (`gridDrawnScan`): 8 threads scan parts `share, share+8, ...` in parallel;
    // merge in ascending part order with exact global `seen` deduplication and stable sort.
    // Wave B (`gridDrawnEval`): 8 threads Pass-0-evaluate the shortlist (~3 snaps/thread) in parallel.
    const baseSnap = bestPic.kept.cells;
    const scanJobs: Job[] = Array.from({ length: GRID_DRAWS }, (_, share) => ({
      key: `gdrawnScan ${bestPic.print} ${share}`,
      kind: 'gridDrawnScan',
      snap: baseSnap,
      share,
    }));
    const raw: ScannedDrawn[] = [];
    for (let i = 0; i < scanJobs.length; i++) {
      const done = yield { need: scanJobs[i] as Job, likely: scanJobs.slice(i + 1) };
      drawnCount.tried += done.count.tried;
      if (done.scanned) raw.push(...done.scanned);
    }
    raw.sort((a, b) => a.part - b.part);
    const seenHash = new Set<number>();
    const pool: ScannedDrawn[] = [];
    for (const item of raw) {
      if (seenHash.has(item.hash)) continue;
      seenHash.add(item.hash);
      pool.push(item);
    }
    pool.sort((a, b) => compareCellScore(a.score, b.score));
    const shortlist = pool.slice(0, Math.max(GRID_POLISH_DRAWS * 3, 20));
    const evaluated: Array<{ idx: number; pic: Plain }> = [];
    if (shortlist.length > 0) {
      const evalJobs: Job[] = [];
      for (let share = 0; share < GRID_DRAWS; share++) {
        const items: Array<{ idx: number; snap: NonNullable<Plain['kept']['cells']> }> = [];
        for (let idx = share; idx < shortlist.length; idx += GRID_DRAWS) {
          items.push({ idx, snap: (shortlist[idx] as ScannedDrawn).snap });
        }
        if (items.length > 0) {
          evalJobs.push({
            key: `gdrawnEval ${bestPic.print} ${share}`,
            kind: 'gridDrawnEval',
            items,
            origin: bestPic.origin,
          });
        }
      }
      for (let i = 0; i < evalJobs.length; i++) {
        const done = yield { need: evalJobs[i] as Job, likely: evalJobs.slice(i + 1) };
        drawnCount.tried += done.count.tried;
        if (done.evaluated) evaluated.push(...done.evaluated);
      }
      evaluated.sort((a, b) => a.idx - b.idx);
    }
    const reranked = evaluated
      .map((e) => e.pic)
      .sort((a, b) => byRules(a.stats, b.stats) || a.asks - b.asks)
      .slice(0, GRID_POLISH_DRAWS);
    const polishCands = distinct(reranked)
      .filter((p) => !drawnSeen.has(p.print) && byRules(p.stats, bestPic.stats) <= 0)
      .slice(0, GRID_POLISH_DRAWS);
    const pDrawJobs = polishCands.map(drawOf);
    for (let i = 0; i < pDrawJobs.length; i++) {
      const pic = polishCands[i] as Plain;
      const { lines } = yield { need: pDrawJobs[i] as Job, likely: pDrawJobs.slice(i + 1) };
      drawnSeen.add(pic.print);
      if (!lines) continue;
      const drawnObj = { ...pic, lines };
      const asked = askedOf(drawnObj);
      const r = byRules(pic.stats, bestPic.stats);
      const by = bestPic === first ? SEEN : 0.1;
      const took = r < 0 || (r === 0 && readsBetter(asked, bestAsked, by));
      if (took) {
        bestPic = pic;
        bestAsked = asked;
        drawnCount.taken++;
      }
      judged.push({ ...countedOf(drawnObj), taken: took });
    }
  }

  // Stage 4: the picture taken is shaken on the grid, a round of lots at a time, each lot drawn: the
  // first that reads better is gone on from (its own lots from the first on).
  const lotRounds = prm.shake > 0 ? (GZ.lotRounds ?? 0) : 0;
  const lotsPer = GZ.lots ?? 8;
  let lotAt = 0;
  let lotsTaken = 0;
  for (let round = 0; round < lotRounds && bestAsked && bestPic.kept.cells; round++) {
    const base: Plain = bestPic;
    const lotJobs: Job[] = Array.from({ length: lotsPer }, (_, i) => ({
      key: `glot ${base.print} ${lotAt + i}`,
      kind: 'gridLot',
      snap: base.kept.cells as NonNullable<Plain['kept']['cells']>,
      origin: base.origin,
      print: base.print,
      stats: base.stats,
      at: lotAt + i,
      wide: (lotAt + i) % 2 === 0 ? (GZ.lotWide ?? 2) : 1,
    }));
    let took = false;
    for (let i = 0; i < lotJobs.length; i++) {
      const done = yield { need: lotJobs[i] as Job, likely: lotJobs.slice(i + 1) };
      shakenCount.tried += done.count.tried;
      const pic = done.picture;
      if (!pic || !done.lines || drawnSeen.has(pic.print)) continue;
      drawnSeen.add(pic.print);
      const drawnObj = { ...pic, lines: done.lines };
      const asked = askedOf(drawnObj);
      const r = byRules(pic.stats, bestPic.stats);
      const by = bestPic === first ? SEEN : (GZ.lotBy ?? 0.1);
      const takes = r < 0 || (r === 0 && readsBetter(asked, bestAsked, by));
      if (takes) {
        bestPic = pic;
        bestAsked = asked;
        took = true;
        lotsTaken++;
      }
      judged.push({ ...countedOf(drawnObj), taken: takes });
    }
    lotAt = took ? 0 : lotAt + lotsPer;
  }
  shakenCount.taken += lotsTaken;

  return {
    picture: bestPic,
    from: uniqueStarts.length,
    settled: {
      rounds: polishJobs.length,
      tried: settledCount.tried,
      taken: settledCount.taken,
    },
    drawn: {
      rounds: drawnCount.taken > 0 ? 1 : 0,
      tried: drawnCount.tried,
      taken: drawnCount.taken,
    },
    shaken: {
      rounds: prm.shake > 0 ? chainJobs.length * chainShakes + polishJobs.length : 0,
      tried: shakenCount.tried,
      taken: shakenCount.taken,
    },
    judged,
  };
}
