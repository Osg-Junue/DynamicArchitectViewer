# layout-eval

Draws the gallery with two versions of the engine, measures the drawn pictures alike, and lays them side
by side for judging. Not part of the extension or the CLI.

```sh
npm run eval:layout -- compare develop .
```

How a layout change is evaluated, what is counted, and the verdict format:
[docs/maintainers/layout-evaluation.md](../../docs/maintainers/layout-evaluation.md).

- `eval.mjs`: the command line (`compare`, `page`, `history`).
- `lib/build.mjs`: the engine of a version as one module (`git archive` and rolldown).
- `lib/draw.mjs`, `lib/draw-worker.mjs`: every diagram drawn as a still SVG, in parallel processes.
- `lib/meter.mjs`: the counts and defects of a drawn picture.
- `lib/compare.mjs`: totals, and which pictures changed.
- `lib/sheets.mjs`: the pictures side by side, named or blind (Playwright).
- `lib/verdicts.mjs`, `lib/page.mjs`: the judgments, and the page.
- `corpus/gallery/`: the 105 diagrams of the gallery.
