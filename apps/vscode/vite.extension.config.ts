import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { lezer } from '@lezer/generator/rollup';
import { defineConfig } from 'vite';

/**
 * Bundles the VS Code Extension Host entry (`src/extension/extension.ts`) into
 * `dist/extension.cjs` plus lazy CommonJS chunks (`dist/chunks/*.cjs`) for command-only
 * features (`exporter`, `prompt`, `samples`, `skillInstall`), with `vscode` marked external, and
 * the thread exports run on (`src/extension/exportWorker.ts`) into `dist/exportWorker.cjs`, which
 * shares the exporter's chunks and never loads `vscode`.
 */
export default defineConfig({
  plugins: [
    {
      name: 'clean-extension-chunks',
      buildStart() {
        rmSync(resolve(import.meta.dirname, 'dist/chunks'), { recursive: true, force: true });
      },
    },
    lezer(),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: true,
    lib: {
      entry: {
        extension: resolve(import.meta.dirname, 'src/extension/extension.ts'),
        exportWorker: resolve(import.meta.dirname, 'src/extension/exportWorker.ts'),
      },
      formats: ['cjs'],
      fileName: (_format, name) => `${name}.cjs`,
    },
    rollupOptions: {
      external: ['vscode', /^node:/],
      output: {
        chunkFileNames: 'chunks/[name]-[hash].cjs',
      },
    },
  },
});
