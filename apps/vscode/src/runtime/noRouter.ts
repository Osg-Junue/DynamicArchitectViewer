/**
 * Stands in for `scene/route.ts` in the player of exported diagrams (`vite.runtime.config.ts`):
 * an exported diagram carries the rails of every view it shows, routed when it was exported
 * (`routeAhead`), and its player reads them (`useRoutedAhead`), so the router stays out of it.
 */
const none = (): never => {
  throw new Error('An exported diagram carries its rails: its player has no router.');
};

export const routeEdges = none;
export const routeEdgesKeeping = none;
export const routesOnGrid = none;
export const keepRoutesOnGrid = none;
