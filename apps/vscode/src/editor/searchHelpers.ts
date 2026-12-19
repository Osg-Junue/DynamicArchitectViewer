import type { ZoneSearchRole } from './zoneSearch.worker';

/**
 * Helpers of one search worker, at most: one. More gain little where the wait matters (large diagrams),
 * and each takes a core from what else the machine runs and holds a copy of the layout.
 */
export const MOST_HELPERS = 1;

/** The part of a `Worker` given helpers, or made one. */
export interface RoleWorker {
  postMessage(message: ZoneSearchRole, transfer: Transferable[]): void;
  terminate(): void;
}

/** As many helpers as there are cores besides the one the search runs on, up to `MOST_HELPERS`. */
export const helpersFor = (cores: number): number => Math.max(0, Math.min(MOST_HELPERS, cores - 1));

/** The helpers a search worker of this page gets (`helpersFor`). */
export function helperCount(): number {
  return helpersFor(typeof navigator === 'undefined' ? 1 : navigator.hardwareConcurrency || 1);
}

/**
 * Gives the search worker `searcher` up to `count` helpers, each a worker made by `make` and joined to
 * it by a channel of its own: they do the jobs its search names as likely while it does the one it
 * asks for (`searchAhead`), and the layout is the same as it finds alone. The page makes them: a worker
 * started from an inline blob cannot start another, as the blob's address is revoked once it runs.
 * Gives the helpers made, to be ended with the search worker; none where none can be made.
 */
export function addHelpers(
  searcher: RoleWorker,
  make: () => RoleWorker,
  count = helperCount(),
): RoleWorker[] {
  const helpers: RoleWorker[] = [];
  const ends: MessagePort[] = [];
  for (let i = 0; i < count; i++) {
    let helper: RoleWorker;
    try {
      helper = make();
    } catch {
      break;
    }
    const { port1, port2 } = new MessageChannel();
    helper.postMessage({ help: port1 }, [port1]);
    helpers.push(helper);
    ends.push(port2);
  }
  if (ends.length > 0) searcher.postMessage({ helpers: ends }, ends);
  return helpers;
}
