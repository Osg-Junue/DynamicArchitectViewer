// The layout draws lines to compare two pictures: the router has to be known here too.
import '../scene/registerLayoutEvaluator';
import { type Layout, type LayoutJob, planLayout } from '../layout';
import { type RoutedAhead, routeAhead } from '../scene/rails';
import { resolveView } from '../scene/resolve';

/** What the worker is asked for: the job produced by `pendingLayout`. */
export type ZoneSearchRequest = LayoutJob;

/** What the worker answers: the job it was given, by its key, its layout, and its routed rails. */
export interface ZoneSearchResult {
  key: string;
  layout: Layout | undefined;
  rails?: RoutedAhead | undefined;
}

// The layout is the one part of drawing that takes long enough to stall the preview.
addEventListener('message', (event: MessageEvent<ZoneSearchRequest>) => {
  const { key, doc } = event.data;
  const layout = planLayout(doc);
  // One routing serves every view of this layout; carry it back so the main thread does not re-route.
  let rails: RoutedAhead | undefined;
  try {
    rails = routeAhead(() => resolveView(doc, structuredClone(layout), null));
  } catch {
    rails = undefined;
  }
  const result: ZoneSearchResult = { key, layout, rails };
  (postMessage as (message: ZoneSearchResult) => void)(result);
});
