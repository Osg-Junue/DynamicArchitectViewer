import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import { adoptLayout, computeLayout, type Layout, pendingLayout, planLayout } from '../../layout';
import { bareLayout } from '../../layout/metrics';
import type { DavDocument } from '../../model/types';
import { buildScene } from '../../scene/build';
import {
  type RoutedAhead,
  routeAhead,
  seedRoutedAhead,
  snapshotRouteCaches,
  useRoutedAhead,
} from '../../scene/rails';
import { resolveView } from '../../scene/resolve';
import { apartFromEditing } from '../docs/figures';
import { type SearchWorker, ZonePlanner } from '../zonePlanner';
import type { ZoneSearchRequest, ZoneSearchResult } from '../zoneSearch.worker';

const loadFixture = (name: string): DavDocument =>
  parse(
    readFileSync(new URL(`../../scene/__tests__/fixtures/${name}.dav`, import.meta.url), 'utf8'),
  ).document;

const shiftY = (rails: RoutedAhead, delta: number): RoutedAhead =>
  Object.fromEntries(
    Object.entries(rails).map(([key, map]) => [
      key,
      Object.fromEntries(
        Object.entries(map).map(([id, [xy, beside]]) => [
          id,
          [xy.map((v, i) => (i % 2 === 1 ? v + delta : v)), beside],
        ]),
      ),
    ]),
  );

const allViews = (doc: DavDocument, layout: Layout): string[] => {
  const steps = [...doc.steps.keys()];
  const order = steps.length > 0 ? [0, null, ...steps.slice(1)] : [null];
  return order.flatMap((step) =>
    [false, true].map((showLabels) =>
      JSON.stringify(buildScene(resolveView(doc, layout, step, { showLabels }), {})),
    ),
  );
};

const makeReplayWorker = (reply: (req: ZoneSearchRequest) => ZoneSearchResult) => {
  let pending: ZoneSearchRequest | undefined;
  const worker: SearchWorker & { deliver: () => void } = {
    onmessage: null,
    onerror: null,
    postMessage(req) {
      pending = req;
    },
    deliver() {
      if (!pending) throw new Error('nothing was posted');
      const req = pending;
      pending = undefined;
      this.onmessage?.({ data: reply(req) });
    },
    terminate() {},
  };
  return worker;
};

describe('worker-carried rails', () => {
  afterEach(() => {
    adoptLayout('', undefined);
    useRoutedAhead(undefined);
    vi.unstubAllGlobals();
  });

  for (const name of ['01-ec-microservices', '04-event-bus', '09-dense-mesh']) {
    it(`draws every view of ${name} identically to fresh routing`, () => {
      const doc = loadFixture(name);
      const job = pendingLayout(doc);
      expect(job).toBeDefined();
      if (!job) return;

      // Simulate the worker thread: planLayout + routeAhead on a cloned layout.
      const workerLayout = planLayout(structuredClone(doc));
      const workerRails = routeAhead(() => resolveView(doc, structuredClone(workerLayout), null));
      expect(Object.keys(workerRails)).toHaveLength(1);

      // Baseline: cold main thread routing from scratch.
      adoptLayout('', undefined);
      useRoutedAhead(undefined);
      const fresh = allViews(doc, bareLayout(structuredClone(workerLayout)));

      // Main thread receiving the worker's { key, layout, rails } with a cold route cache.
      adoptLayout('', undefined);
      useRoutedAhead(undefined);
      const worker = makeReplayWorker(({ key }) => ({
        key,
        layout: structuredClone(workerLayout),
        rails: structuredClone(workerRails),
      }));
      const planner = new ZonePlanner(() => worker);
      let ready = 0;
      planner.whenPlanned(doc, () => ready++, true);
      worker.deliver();
      expect(ready).toBe(1);

      const carried = allViews(doc, computeLayout(doc));
      expect(carried).toEqual(fresh);
    });
  }

  it('zoneSearch.worker posts non-empty overview rails alongside the layout', async () => {
    const doc = loadFixture('04-event-bus');
    const search = pendingLayout(doc);
    expect(search).toBeDefined();
    if (!search) return;

    let handler: ((event: MessageEvent) => void) | undefined;
    const posted: ZoneSearchResult[] = [];
    vi.stubGlobal('addEventListener', (type: string, cb: (event: MessageEvent) => void) => {
      if (type === 'message') handler = cb;
    });
    vi.stubGlobal('postMessage', (msg: ZoneSearchResult) => {
      posted.push(msg);
    });
    vi.resetModules();
    try {
      await import('../zoneSearch.worker');
      expect(handler).toBeDefined();
      handler?.({ data: search } as MessageEvent);
      expect(posted).toHaveLength(1);
      const result = posted[0];
      expect(result?.key).toBe(search.key);
      expect(result?.layout).toBeDefined();
      expect(Object.keys(result?.rails ?? {})).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });

  it('performs 0 routeEdges calls on the main thread when carried rails are present, and >= 1 when empty or omitted', async () => {
    // vite.config.ts loads registerLayoutEvaluator via setupFiles before tests run; resetModules +
    // doMock ensures scene/rails.ts binds our spied routeEdges.
    vi.resetModules();
    let spyRef: ReturnType<typeof vi.fn> | undefined;
    vi.doMock('../../scene/route', async (importOriginal) => {
      const actual = await importOriginal<typeof import('../../scene/route')>();
      const spy = vi.fn(actual.routeEdges);
      spyRef = spy;
      return { ...actual, routeEdges: spy };
    });

    try {
      await import('../../scene/registerLayoutEvaluator');
      const layoutMod = await import('../../layout');
      const railsMod = await import('../../scene/rails');
      const resolveMod = await import('../../scene/resolve');
      const buildMod = await import('../../scene/build');
      const plannerMod = await import('../zonePlanner');

      const doc = loadFixture('04-event-bus');
      const workerLayout = layoutMod.planLayout(structuredClone(doc));
      const workerRails = railsMod.routeAhead(() =>
        resolveMod.resolveView(doc, structuredClone(workerLayout), null),
      );
      expect(Object.keys(workerRails)).toHaveLength(1);
      expect(spyRef).toBeDefined();
      if (!spyRef) return;

      const renderAll = (d: DavDocument, l: Layout) => {
        const steps = [...d.steps.keys()];
        const order = steps.length > 0 ? [0, null, ...steps.slice(1)] : [null];
        return order.map((s) =>
          JSON.stringify(buildMod.buildScene(resolveMod.resolveView(d, l, s), {})),
        );
      };

      // 1. Carried rails present: 0 calls to routeEdges across every view.
      layoutMod.adoptLayout('', undefined);
      railsMod.useRoutedAhead(undefined);
      spyRef.mockClear();
      const workerWithRails = makeReplayWorker(({ key }) => ({
        key,
        layout: structuredClone(workerLayout),
        rails: structuredClone(workerRails),
      }));
      const planner1 = new plannerMod.ZonePlanner(() => workerWithRails);
      planner1.whenPlanned(doc, () => {}, true);
      workerWithRails.deliver();
      const carriedViews = renderAll(doc, layoutMod.computeLayout(doc));
      expect(spyRef).toHaveBeenCalledTimes(0);

      // 2. Carried rails empty ({}): proves spy counts and falls back cleanly.
      layoutMod.adoptLayout('', undefined);
      railsMod.useRoutedAhead(undefined);
      spyRef.mockClear();
      const workerEmptyRails = makeReplayWorker(({ key }) => ({
        key,
        layout: structuredClone(workerLayout),
        rails: {},
      }));
      const planner2 = new plannerMod.ZonePlanner(() => workerEmptyRails);
      planner2.whenPlanned(doc, () => {}, true);
      workerEmptyRails.deliver();
      const emptyFallbackViews = renderAll(doc, layoutMod.computeLayout(doc));
      expect(spyRef.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(emptyFallbackViews).toEqual(carriedViews);

      // 3. Carried rails omitted (undefined): proves spy counts and falls back cleanly.
      layoutMod.adoptLayout('', undefined);
      railsMod.useRoutedAhead(undefined);
      spyRef.mockClear();
      const workerNoRails = makeReplayWorker(({ key }) => ({
        key,
        layout: structuredClone(workerLayout),
      }));
      const planner3 = new plannerMod.ZonePlanner(() => workerNoRails);
      planner3.whenPlanned(doc, () => {}, true);
      workerNoRails.deliver();
      const omittedFallbackViews = renderAll(doc, layoutMod.computeLayout(doc));
      expect(spyRef.mock.calls.length).toBeGreaterThanOrEqual(1);
      expect(omittedFallbackViews).toEqual(carriedViews);
    } finally {
      vi.doUnmock('../../scene/route');
      vi.resetModules();
    }
  });

  it('consumes seeded rails once, falls back on mismatch, and leaves apartFromEditing and later edits unaffected', () => {
    const edited = loadFixture('04-event-bus');
    const layout = planLayout(structuredClone(edited));
    const carried = routeAhead(() => resolveView(edited, structuredClone(layout), null));
    const shifted = shiftY(carried, 1000);

    const figure = parse(
      [
        'node x "Gateway" [icon: cache]',
        'node y "Orders" [icon: container]',
        'node z "Ledger" [icon: database]',
        'step "Flow" {',
        '  animate x --> y',
        '  animate y --> z',
        '}',
      ].join('\n'),
    ).document;

    const maxRailY = (doc: DavDocument, l: Layout): number => {
      const view = resolveView(doc, l, null);
      const ys = view.edges.flatMap((e) =>
        'points' in e.path ? e.path.points.map((p) => p.y) : [],
      );
      expect(ys.length).toBeGreaterThan(0);
      return Math.max(...ys);
    };

    // Pending seed + apartFromEditing: help figure routes normally and does not consume the seed.
    useRoutedAhead(undefined);
    seedRoutedAhead(shifted);
    const figureY = apartFromEditing(() => maxRailY(figure, planLayout(figure)));
    expect(figureY).toBeLessThan(1000);

    // First resolve of the edited diagram consumes the carried rails.
    const editedCopy1 = bareLayout(structuredClone(layout));
    expect(maxRailY(edited, editedCopy1)).toBeGreaterThan(1000);
    const cachedAfterEdited = snapshotRouteCaches().found;

    // apartFromEditing after resolve preserves the edited diagram's cached routing.
    expect(apartFromEditing(() => maxRailY(figure, planLayout(figure)))).toBeLessThan(1000);
    expect(snapshotRouteCaches().found).toBe(cachedAfterEdited);

    // A subsequent edit of another diagram routes normally and evicts lastFound;
    // resolving `edited` again on a fresh layout copy must now re-route (seed was one-shot).
    expect(maxRailY(figure, planLayout(figure))).toBeLessThan(1000);
    const editedCopy2 = bareLayout(structuredClone(layout));
    expect(maxRailY(edited, editedCopy2)).toBeLessThan(1000);

    // Seeded rails for `edited` followed directly by a different diagram fall back seamlessly.
    useRoutedAhead(undefined);
    seedRoutedAhead(shifted);
    expect(maxRailY(figure, planLayout(figure))).toBeLessThan(1000);
  });
});
