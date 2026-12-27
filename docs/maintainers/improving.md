# Improving the layout and its speed on your own

This is for an agent (Claude Code, Antigravity or another) asked to make the layout better or faster
and to decide for itself what to try, what to keep and what to drop. The tools and the checks are in
[Evaluating a layout change](layout-evaluation.md) and [Evaluating a speed change](speed-evaluation.md);
this page is how to use them on your own, and the yardstick to decide by.

## The goal, and the rules that do not bend

What a good diagram is: **short lines, a natural flow (left to right, top to bottom; a response may go
back), and no cluttered complexity.** The rules of [AGENTS.md](../../AGENTS.md#the-layout) hold
throughout: one algorithm for every diagram, switched by nothing such as size; a fix at the cause, never
a rule for one diagram; no notation for placing things; the picture says what is written and nothing
else; where the layout falls short, change what it does rather than advise the writer.

## The yardstick: what has been decided before

Counts point to where to look; the pictures decide. These decisions of the maintainer show how they are
weighed:

| Change | Counts | Decided | Why |
| --- | --- | --- | --- |
| Draw lines of two-way arrows apart (#169) | crossings as drawn +4.6% | taken | 1,087 places that read as a connection not written became none: a misreading is worse than crossings |
| Draw diagrams closer together (#164) | area −20%, crossings +4% on large ones | taken | a diagram of 16 nodes or more shows 10% larger on a screen, and reads so |
| Work the two best pictures to the end (#165) | crossings −4.5%, time 1.6× | taken | better pictures are worth some time |
| Judge a picture by how it reads (#161) | crossings fell | later undone in part (#174) | starts moved to the bottom and the flow ran up in medium diagrams; only the pictures showed it |
| Start at the top (#174) | starts in the lower half 180 → 111 of 840 | taken | the flow reads from where the work begins |
| Stop the search after 10 idle tries, not 40 | time on small diagrams ×0.41, crossings +0.2% | turned down | a few pictures lost their flow or order; that weighs more than time |
| Half the shake | crossings +2.4% | turned down | more pictures worse than better |
| Shakes that narrow, take the parts in turn and keep off what was drawn; the pictures gone from share 240 shakes of no gain | time ×0.55 over eleven diagrams of 10 to 60 nodes (×0.8–0.9 up to 20 nodes, about ×0.4 at 117); the layout's own cost +0.6% | taken | blind judges found the 36 changed pictures 9 better, 18 even, 9 worse, as another draw of the lots gives; each of the three alone, or simply fewer shakes, cost what it saved |
| A score fitted to judges' votes | AI judges 53:14 for it | turned down | the maintainer's own picks were even (7/6/7): tuning to AI votes is not tuning to a reader |
| More search on more threads | blind judges 45:43 | turned down | more search that no one sees is only time |
| A hard rule, or a penalty, against upward flow in one diagram | crossings +4% to +16% | turned down | neither fixed the diagram cleanly, and both cost every other one |
| Exact speed-ups (#175) | same pictures, 0.745 of the time | taken | small exact gains add up; each is wanted |
| Search on two threads in the preview (#176) | same pictures, 0.66–0.79 of the wait | taken | at most two threads: more gained little and take the machine's cores |
| More exact speed-ups, found by an agent on its own (#179) | same pictures, 0.945 of the time | taken | as #175 |
| Ties made in the solution that stands, where every solve of the final places began from nothing | same pictures; time ×0.90 up to 15 nodes, ×0.89 at 16 to 30, ×0.76 at 31 to 45, ×0.75 at 46 to 70, ×0.58 over 70 | taken | exact: where several places are best, the solver's own answer is kept; gone since with those solves (the grid, below) |
| A job of the search handed to the threads once; a round's moves shared by all of them; the next picture's moves gone ahead beside the shake, a job at a time | same pictures; on eight threads time ×0.92 at 16 to 30 nodes, ×0.90 at 31 to 45, ×0.61 at 46 to 70, ×0.40 over 70; on one thread as before; up to 15 nodes ×1.00 to ×1.03 (a layout of about a second can take a quarter of a second longer); the preview's two threads ×0.86 at 46 to 70 nodes, ×1.04 at 16 to 30 | taken | exact: the threads were handed the same jobs again at every step, and one thread did alone what all can share |
| Of the pictures that single moves of a drawn picture make, only those foretold within 8 of it are drawn | no picture of 109 changed; time on one thread ×0.86 (×0.94 up to 15 nodes, ×0.87 at 16 to 30, ×0.92 at 31 to 45, ×0.82 at 46 to 70, ×0.87 over 70) | taken | not exact, a bound by the forecast: at 5 one picture changed; of 18,404 such drawings the 170 that read better were foretold at most 2.9 above |
| A round of the moves made before a picture is drawn, shared by the threads: its moves listed once, each tried as a job of its own from the picture the moves taken before it made | same pictures; on eight threads that part of the search ×0.5 to ×0.8 from 50 nodes on, a layout of 117 nodes ×0.76; with the row above, on eight threads ×0.90 at 16 to 30 nodes, ×0.94 at 31 to 45, ×0.85 at 46 to 70, ×0.78 over 70, up to 15 nodes as before; the preview's two threads ×0.89 from 16 nodes on, ×1.02 at 8 to 15 (mostly 2 to 16 ms more) | taken | exact: a move is plain data, so a thread tries what another listed; it needs cores that are free, and a try of a small diagram is too short to be worth handing over |
| The final places set on one grid of columns and rows that all zones share, by two solves in whole cells and rules, where they were exact coordinates from dozens of solves | 55 of 83 pictures changed: blind judges 17 for the grid, 19 against, 19 even; crossings -6%, bends -1%, area +1.4%; on eight threads time ×0.89 up to 15 nodes, ×0.77 at 16 to 30, ×0.74 at 31 to 45, ×0.80 at 46 to 85, ×0.62 at 117 | taken | the pictures are as good, the code for it is half as long, and a faster search can build on it |
| A cost in the forecast against lines that run back up or left | crossings +5.3%, starts low 111 → 114 | turned down | it fixed some pictures and broke others (06-airline-large, logistics-medium); fan-outs paid twice |
| Keep rails 4.1 apart at loops and in narrow tracks (#180) | lines on one track 14 → 0, in 4 of 840 diagrams | taken | seven rails that read as one band became lines that can be followed; nothing else moved |

From these:

- **A misreading or a defect is worse than any count.** A line over a station or a name, two stations
  on each other, a line that reads as a connection not written: none is traded for fewer crossings.
- **Flow and order come before alikeness, compactness and crossings.** A picture whose start moved to
  the bottom, or whose layers turned round, reads worse even with fewer crossings.
- **Time is paid for pictures that read better, not for search that changes nothing seen.**
- **A change that is better in some pictures and worse in others is not taken as it is.** Find what
  makes it worse and fix that in the change, or report it as a finding.
- **Tests stop defects only.** Counts such as crossings or the width to height of a picture are
  recorded by the tools, not frozen in tests; do not add budgets for them.

## Where to look

- **Defects** in `compare`'s counts: any defect on any diagram comes first.
- **The worst diagrams** by a count (crossings, starts low, work up %, lines on one track): find them
  in `state.json` and look at their pictures; the count only says where.
- **The gallery itself**: look through the pictures of develop and say what a reader would stumble
  on. Compare with older versions (`history`) where something used to read better.
- **The profile** (`profile`), for speed: what takes the time, on small diagrams and on large ones.

Which cases to take on: a crash, lost content, a wrong picture of a diagram someone would write, or a
regression. Leave contrived inputs, states that are errors anyway, and hints for odd input.

## The loop

1. **Name one problem** as what a reader sees, in which pictures ("in 04-event-bus the publishers stand
   at the bottom and the work runs up"), not as a count.
2. **Find its cause** in the algorithm: which cost, rule or step makes the engine choose that picture.
   Read `docs/layout/README.md` and `docs/layout/rules.md`, and the code in `apps/vscode/src/layout/`.
3. **Change the cause**, in the one algorithm. Run the layout and scene tests; they stop defects.
4. **Measure.** A layout change: `compare develop .`, with `--corpus` where the larger set of test
   diagrams is at hand. A speed change: `speed develop .` (and `preview` for threads), and `profile`
   before and after.
5. **Judge.** Look at every changed picture yourself and write a verdict with a reason for each. Then
   the blind second look by a judge who does not know which version is new: for Claude Code the
   `picture-judge` agent in `.claude/agents/`, for Antigravity the one in `.agents/agents/`.
6. **Decide**, by the yardstick above:
   - A speed change that leaves every picture the same and is faster, and slower at no size: keep it.
   - A speed change that changes a picture: it is a layout change; judge it as one.
   - A layout change: keep it where no defect is added, your verdicts and the blind judge's both find
     clearly more pictures better than worse, no kind of diagram got worse as a whole (such as starts
     moving down), and the reasons are those of the yardstick. Otherwise go back to 2, or drop it.
   - Never loosen a test, change a standard or leave part of a problem unfixed to make a change pass:
     report it, with what it would take, and let the maintainer decide.
7. **Report.** Build the page (`page`), and write what was tried, what was kept, and what was dropped
   and why. For a kept change: the counts as drawn, the tally of verdicts and where the judges
   disagree, the defects, and the time. Unless the maintainer has told you otherwise, stop there: they
   look at the page and say whether to commit and open a pull request.

Keep notes of each attempt (what, why, the numbers, the verdicts) in a file outside the repository's
tracked files, so that a long run can go on where it stopped, and so that a dropped idea is not tried
again unknowingly.
