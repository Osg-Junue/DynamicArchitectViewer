import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const NO_ROUTER = fileURLToPath(new URL('./src/runtime/noRouter.ts', import.meta.url));

/**
 * Builds the standalone player runtime (IIFE) and its CSS, both inlined into exported HTML.
 * Output is consumed by src/exporter via `?raw` and is not committed.
 */
export default defineConfig({
  plugins: [
    {
      // An exported diagram carries its rails, routed when it is exported: the router that
      // `scene/rails.ts` imports is left out of the player for a stub that is never called.
      name: 'dav-player-without-router',
      enforce: 'pre',
      resolveId(source, importer) {
        if (source === './route' && importer?.replace(/\\/g, '/').endsWith('/src/scene/rails.ts')) {
          return NO_ROUTER;
        }
        return null;
      },
    },
  ],
  build: {
    outDir: 'src/runtime/generated',
    emptyOutDir: true,
    minify: true,
    target: 'es2022',
    // Keep the stylesheet's syntax: lowering `light-dark()` only adds bytes.
    cssTarget: 'esnext',
    lib: {
      entry: 'src/runtime/standalone.ts',
      formats: ['iife'],
      name: 'DavRuntime',
      fileName: () => 'player.js',
      cssFileName: 'player',
    },
  },
});
