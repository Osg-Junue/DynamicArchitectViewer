import { lezer } from '@lezer/generator/rollup';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [lezer()],
  build: {
    outDir: 'dist/webview',
    emptyOutDir: true,
    // Keeps styles in one stylesheet so lazy JS chunks never inject root-relative CSS <link>s.
    cssCodeSplit: false,
    // Keeps light-dark() native: lowered, it resolves on :root and ignores nested color-scheme,
    // such as VS Code's theme classes on <body>.
    cssTarget: 'chrome123',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/webview.js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/webview[extname]',
      },
    },
  },
  test: {
    css: true,
    include: ['src/**/*.test.ts'],
    setupFiles: ['./src/scene/registerLayoutEvaluator.ts'],
    // Many tests lay out several diagrams, each up to a second or two, and CI takes up to three times as long.
    testTimeout: 20_000,
  },
});
