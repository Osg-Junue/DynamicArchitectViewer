# layout-eval

Draws the gallery with two versions of the engine, measures the drawn pictures alike, and lays them side
by side for judging; and times two versions, checking that their pictures are the same to the byte.
Not part of the extension or the CLI.

```sh
npm run eval:layout -- compare develop .
npm run eval:layout -- speed develop .
```

How a layout change is evaluated, what is counted, and the verdict format:
[docs/maintainers/layout-evaluation.md](../../docs/maintainers/layout-evaluation.md). How a speed
change is evaluated: [docs/maintainers/speed-evaluation.md](../../docs/maintainers/speed-evaluation.md).

- `eval.mjs`: the command line (`compare`, `page`, `history`, `speed`, `preview`, `profile`).
- `lib/build.mjs`: the engine of a version as one module (`git archive` and rolldown).
- `lib/draw.mjs`, `lib/draw-worker.mjs`: every diagram drawn as a still SVG, in parallel processes.
- `lib/meter.mjs`: the counts and defects of a drawn picture.
- `lib/compare.mjs`: totals, and which pictures changed.
- `lib/sheets.mjs`: the pictures side by side, named or blind (Playwright).
- `lib/verdicts.mjs`, `lib/page.mjs`: the judgments, and the page.
- `lib/speed.mjs`, `lib/speed-worker.mjs`: two versions timed in turn in one process, and their layout
  and exports compared byte for byte.
- `lib/preview.mjs`: the preview's search in Chromium, on one thread and more.
- `lib/profile.mjs`: a CPU profile of the layout.
- `corpus/gallery/`: the 105 diagrams of the gallery.
