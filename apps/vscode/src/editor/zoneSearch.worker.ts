// The layout draws lines to compare two pictures: the router has to be known here too.
import '../scene/registerLayoutEvaluator';
import { type Layout, type LayoutJob, planLayout, planLayoutAsync } from '../layout';
import { searchAhead, serveSearch } from '../layout/flow/ahead';
import { type RoutedAhead, routeAhead } from '../scene/rails';
import { resolveView } from '../scene/resolve';

/** What the worker is asked for: the job produced by `pendingLayout`. */
export type ZoneSearchRequest = LayoutJob;

/**
 * What the page tells a worker before anything else, if anything (`searchHelpers.ts`): the ends of the
 * channels to the workers that help it search, or that it is itself one of those, for the search at the
 * other end of `help`.
 */
export type ZoneSearchRole = { helpers: MessagePort[] } | { help: MessagePort };

/** What the worker answers: the job it was given, by its key, its layout, and its routed rails. */
export interface ZoneSearchResult {
  key: string;
  layout: Layout | undefined;
  rails?: RoutedAhead | undefined;
}

/** The workers that do the likely jobs of the search ahead (`searchAhead`): none until told. */
let helpers: MessagePort[] = [];
/** The searches with helpers asked for, one after another: each waits for them meanwhile. */
let searched = Promise.resolve();

// The layout is the one part of drawing that takes long enough to stall the preview.
addEventListener('message', (event: MessageEvent<ZoneSearchRequest | ZoneSearchRole>) => {
  const told = event.data;
  if ('helpers' in told) helpers = told.helpers;
  else if ('help' in told) serveSearch(told.help);
  else if (helpers.length === 0) answer(told, planLayout(told.doc));
  else {
    // The same layout as without them: the helpers only do some of the jobs of the search sooner.
    const ahead = searchAhead(helpers);
    searched = searched
      .then(async () => {
        let layout: Layout;
        try {
          layout = await planLayoutAsync(told.doc, ahead);
        } catch {
          // As without helpers, where they may have failed it: from here on without them.
          helpers = [];
          layout = planLayout(told.doc);
        }
        answer(told, layout);
      })
      // What fails without helpers too is this worker's error, as it is without them (the page then
      // lays the diagram out itself); the searches after it are still answered.
      .catch((error: unknown) => {
        setTimeout(() => {
          throw error;
        });
      });
  }
});

function answer({ key, doc }: ZoneSearchRequest, layout: Layout): void {
  // One routing serves every view of this layout; carry it back so the main thread does not re-route.
  let rails: RoutedAhead | undefined;
  try {
    rails = routeAhead(() => resolveView(doc, structuredClone(layout), null));
  } catch {
    rails = undefined;
  }
  const result: ZoneSearchResult = { key, layout, rails };
  (postMessage as (message: ZoneSearchResult) => void)(result);
}
