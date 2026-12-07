import { bareLayout } from '../layout/metrics';
import { type RoutedAhead, useRoutedAhead } from '../scene/rails';
import { EXPORT_DATA_ELEMENT_ID } from './constants';
import { VIEWER_STRINGS, type ViewerLocale } from './i18n';
import { Player, type PlayerData } from './player';
import './styles.css';

/**
 * Entry point of the runtime bundle inlined into exported HTML files.
 * Reads the embedded payload and mounts the player on <body>.
 */
function boot(): void {
  const source = document.getElementById(EXPORT_DATA_ELEMENT_ID);
  if (!source?.textContent) return;
  const payload = JSON.parse(source.textContent) as PlayerData & {
    locale?: ViewerLocale;
    showLabels?: boolean;
    rails?: RoutedAhead;
  };
  payload.layout = bareLayout(payload.layout);
  // The exporter routed every rail this player shows; its bundle has no router (vite.runtime.config.ts).
  useRoutedAhead(payload.rails);
  const options = {
    globalKeyboard: true,
    // A file edited by hand may name a language the player has no words for: English then.
    ...(payload.locale && Object.hasOwn(VIEWER_STRINGS, payload.locale)
      ? { locale: payload.locale }
      : {}),
    ...(payload.showLabels ? { showLabels: true } : {}),
  };
  const player = new Player(document.body, payload, options);
  // Expose for debugging and automated tests.
  (window as unknown as { davPlayer?: Player }).davPlayer = player;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
