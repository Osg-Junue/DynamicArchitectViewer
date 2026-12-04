// The layout draws lines to compare two pictures: the router has to be known here too.
import '../scene/registerLayoutEvaluator';
import { type Layout, type LayoutJob, planLayout } from '../layout';

/** What the worker is asked for: the job produced by `pendingLayout`. */
export type ZoneSearchRequest = LayoutJob;

/** What the worker answers: the job it was given, by its key, and the layout. */
export interface ZoneSearchResult {
  key: string;
  layout: Layout | undefined;
}

// The layout is the one part of drawing that takes long enough to stall the preview.
addEventListener('message', (event: MessageEvent<ZoneSearchRequest>) => {
  const { key, doc } = event.data;
  const result: ZoneSearchResult = { key, layout: planLayout(doc) };
  (postMessage as (message: ZoneSearchResult) => void)(result);
});
