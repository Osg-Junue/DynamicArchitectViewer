@AGENTS.md

# Claude Code

## Evaluating a layout change

- Run `npm run eval:layout -- compare develop .` in the background; drawing the gallery takes a minute
  or two.
- Look at the pictures yourself before you say anything about the change: open the sheets in
  `tools/layout-eval/out/compare/<A>-<B>/sheets/` with the Read tool, which shows images, and write
  `verdicts/claude.json` with a verdict and a reason for every changed picture. Do not call a change
  better or worse from the counts alone.
- For the blind second look, run the `picture-judge` agent (`.claude/agents/picture-judge.md`) on the
  pairs in `blind/`, at most 30 pictures to a run, each run writing `verdicts/picture-judge-<n>.json`.
  Do not tell it which version is new, and do not give it the sheets, the page or `blind.json`.
- Then `npm run eval:layout -- page develop .`, and report the verdicts of both judges, where they
  disagree, the defects and the counts as drawn.

## Diagrams

- To write or change a `.dav` file, use the `dav-diagrams` skill; to explain one, `dav-reading`; to
  export or check from a terminal, `dav-cli`. They are in `skills/`.

## Long runs

- The full test suite, e2e and drawing 800 or more diagrams take minutes: run them in the background.
