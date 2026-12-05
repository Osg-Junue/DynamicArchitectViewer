import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { bareLayout } from '../../layout/metrics';
import type { DavDocument } from '../../model/types';
import { buildScene } from '../../scene/build';
import { type RoutedAhead, useRoutedAhead } from '../../scene/rails';
import { resolveView } from '../../scene/resolve';
import { EXPORT_DATA_ELEMENT_ID, type ExportPayload, exportHtml } from '../index';

// The player of an exported diagram has no router: the diagram carries its rails, routed when it
// was exported (`routeAhead`), and the player reads them (`useRoutedAhead`).
describe('rails carried by an exported diagram', () => {
  afterEach(() => useRoutedAhead(undefined));

  const exported = async (name: string): Promise<ExportPayload> => {
    const dav = readFileSync(
      new URL(`../../scene/__tests__/fixtures/${name}.dav`, import.meta.url),
    );
    const html = await exportHtml(dav.toString('utf8'));
    const json = new RegExp(`id="${EXPORT_DATA_ELEMENT_ID}">([\\s\\S]*?)</script>`).exec(html)?.[1];
    return JSON.parse(json ?? '{}') as ExportPayload;
  };
  // Every view, in the order the player shows them: the first step, the overview, the others.
  // One router serves every view of a layout and stays with it, so each run takes a copy.
  const views = ({
    document,
    layout,
  }: {
    document: DavDocument;
    layout: ExportPayload['layout'];
  }) => {
    const copy = bareLayout(structuredClone(layout));
    const steps = [...document.steps.keys()];
    const order = steps.length > 0 ? [0, null, ...steps.slice(1)] : [null];
    return order.map((step) => JSON.stringify(buildScene(resolveView(document, copy, step), {})));
  };

  for (const name of ['01-ec-microservices', '04-event-bus', '09-dense-mesh']) {
    it(`draw every view of ${name} as routing does`, async () => {
      const payload = await exported(name);
      expect(Object.keys(payload.rails)).toHaveLength(1);
      const routed = views(payload);
      useRoutedAhead(payload.rails);
      expect(views(payload)).toEqual(routed);
    });
  }

  it('are read for every view, not routed again', async () => {
    const payload = await exported('04-event-bus');
    // moved 1000 down: a view routed again would not be
    const moved: RoutedAhead = Object.fromEntries(
      Object.entries(payload.rails).map(([key, rails]) => [
        key,
        Object.fromEntries(
          Object.entries(rails).map(([id, [xy, beside]]) => [
            id,
            [xy.map((v, i) => (i % 2 === 1 ? v + 1000 : v)), beside],
          ]),
        ),
      ]),
    );
    useRoutedAhead(moved);
    const copy = bareLayout(structuredClone(payload.layout));
    for (const step of [0, null, ...payload.document.steps.keys()]) {
      const view = resolveView(payload.document, copy, step);
      const rails = view.edges.flatMap((e) => ('points' in e.path ? [e.path.points] : []));
      expect(rails.length).toBeGreaterThan(0);
      for (const points of rails) {
        expect(Math.max(...points.map((p) => p.y))).toBeGreaterThan(1000);
      }
    }
  });
});
