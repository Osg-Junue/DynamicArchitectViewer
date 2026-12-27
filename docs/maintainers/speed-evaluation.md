# Evaluating a speed change

Nearly all of the wait for a picture is the layout: the search for an arrangement and the lines it
draws to compare pictures. The scene and the SVG take a few milliseconds. So a speed change is almost
always a change to `apps/vscode/src/layout/` or to the router in `scene/`.

## Exact first

The search goes on until it ends by itself (where no move is seen to make the picture better, and
nothing more comes of shaking it), not for a time or an amount of work. A step that does the
same work faster leaves every picture as it was, to the byte. That is the kind of
speed-up this project takes without judging pictures, and it is wanted even when it is small: several
small exact gains made the layout take three quarters of the time (#175), and making the ties of the
final places in the solution that stands, where each solve began from nothing, three quarters of it
from 31 nodes on and six tenths over 70.

A change that searches less (fewer tries, a smaller shake, an earlier stop) changes pictures. It is a
layout change, and is judged by its pictures as [Evaluating a layout change](layout-evaluation.md)
says. Two such cuts were measured and turned down: stopping after 10 idle tries instead of 40 (a third
of the time on small diagrams, crossings +0.2%), and half the shake (crossings +2.4%). Both lost the
flow or the order of a few diagrams, which weighed more than the time. One was taken: shakes that
narrow, take the parts in turn and keep off what was drawn, with the pictures gone from sharing the
shakes that come to nothing ([the rules](../layout/rules.md), 9). It takes about half the time over
diagrams of 10 to 60 nodes, and blind judges found its pictures as good: of 36 that changed, 9 better,
18 even and 9 worse, as another draw of the lots gives. How much of the search a judge sees was
measured with it on 16 diagrams of 28 to 65 nodes: gone from the first picture drawn alone (a fifth
of the work), 13 were the same or even, one better and two worse, one of them plainly; without the
shakes, five were worse. The amount of work the search
was once stopped at, the same for every size of diagram, was such a cut too: from about 20 nodes it
ended the search before it ended by itself, and the picture taken was where the search happened to
stand.

One cut goes by the forecast: of the pictures that single moves of a drawn picture make, only those
foretold to ask no more than 8 above it are drawn ([the rules](../layout/rules.md), 9). A drawing
takes as long as some forty forecasts, and of 18,404 such pictures drawn in the searches of 18
diagrams the 170 that read better had been foretold at most 2.9 above. It is not exact, and it was
taken on what it does to pictures: over 109 diagrams none changed (with the bound at 5, one did). Such
a bound is measured that way: the pictures it changes are counted and looked at, and it is set well
clear of the first that does.

## The tools

```sh
npm run eval:layout -- profile develop --min-nodes 46            # where the time goes, on large diagrams
npm run eval:layout -- speed develop . --corpus <dir>             # same pictures? how much faster?
npm run eval:layout -- preview develop . --every 2                # the preview's wait, on 1 and 2 threads
```

- **`profile <ref>`** lays the diagrams out in one process under the CPU profiler and lists the
  functions by their own time and with what they call. Look here before changing anything.
- **`speed <A> <B>`** lays every diagram out with both versions in one process, one after the other,
  which goes first alternating. It says whether the layout, the still SVG and the animated SVG of each
  diagram are the same to the byte, and gives B's time against A's by size (the sum, and the median of
  the ratios). It runs a few processes only, so that the machine is not crowded; run nothing else heavy
  meanwhile. Give it the larger set of test diagrams with `--corpus` where you have it: 105 gallery
  diagrams miss some cases.
- **`preview <A> <B>`** runs the preview's search in Chromium as the webview does (workers from blobs,
  no `SharedArrayBuffer`), both versions in one page, in turn, on each number of `--threads`. Every
  layout is checked against Node's layout of A, and what each search noted (its rounds, tries and
  drawings) against the same version's first run: threads may not change what a search does, and a
  version that comes to the same layouts by another search is said to. Use it for any change to how
  the search is spread over threads (`layout/flow/ahead.ts`, `editor/searchHelpers.ts`,
  `exporter/threads.ts`).

Output goes to `tools/layout-eval/out/speed/`, `out/preview/` and `out/profile/`.

## What a speed change must show

1. **The same pictures.** `speed develop .` says "Every picture is the same to the byte". If any
   differ, find out why before going on: either a bug, or a layout change in disguise.
2. **Faster, and slower at no size.** B/A by the sum below 1 overall, and at most 1 for every size of
   diagram. Times are noisy: a ratio within a percent or two of 1 needs a second run before it means
   anything, and a single diagram slower than before is noise unless it holds over two runs.
3. **Threads.** The preview uses the search worker and at most one helper (`MOST_HELPERS` in
   `editor/searchHelpers.ts`): more threads gained little where the wait matters, on large diagrams,
   and each takes a core from what else the machine runs. On every size, two threads wait no longer
   than one. The layout is the same on any number of threads.
4. **Memory.** Anything kept to save work (a memo, a cache) has a bound, and what one search keeps is
   let go once the layout is arranged (`Engine.forget`).
5. **The tests and the checks** of [CONTRIBUTING.md](../../CONTRIBUTING.md) pass.

In the pull request, give the table of `speed` (and of `preview` where threads changed), say that
every picture is the same to the byte over how many diagrams, and name what made the gain.
