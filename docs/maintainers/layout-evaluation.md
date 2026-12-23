# Evaluating a layout change

A change to the layout (`apps/vscode/src/layout/`), to the routing and drawing of lines (`scene/`) or to
what an export draws is judged by its pictures. Counts help find where to look; they do not decide.

## Why pictures, and not counts alone

Counts have misled this project more than once:

- A change that made lines leave their trunks reported 1% fewer crossings by the router's own count,
  which counts each line of a trunk. Counted as drawn, a trunk as one line, crossings rose 4.6%.
- The shape cost added in #161 charged a line of work that leads down and nothing for one that leads up.
  Crossings kept falling, while in medium diagrams the start of the work moved to the bottom and the
  flow ran upward. Only looking at the pictures showed it.
- A line running over a station, or through a node's name, was found by looking, not by any count.

What a good diagram is, in one sentence (see [How diagrams are laid out](../layout/README.md#the-goal)):
short lines, a natural flow (left to right, top to bottom; a response may go back), and no cluttered
complexity.

- Two pictures shown at one width each are not seen as their reader sees them: the preview fits a picture
  whole into the editor, so a tall one is seen smaller; and in a frame less wide than the editor a wide
  one is. A blind judge found 26 to 21 of the same 67 pairs in such a frame, and 32 to 20 in the
  editor's: the tool uses the editor's.

## The tool

`tools/layout-eval/` draws the gallery (105 diagrams in `tools/layout-eval/corpus/gallery/`, `*.like.dav`
being versions with `like` written) with two versions of the engine, measures the drawn pictures the
same way for both, and lays them side by side.

```sh
npm run eval:layout -- compare develop .            # develop against the working tree
npm run eval:layout -- compare develop . --corpus <dir-of-.dav-files>   # and more diagrams, for counts
npm run eval:layout -- page develop .               # rebuild the page after writing verdicts
npm run eval:layout -- history <ref> <ref> ...      # totals of several versions
```

A version is anything git names as a commit, or `.` for the working tree. Versions from v2 (#96) on can
be drawn; for those before #157, a response `a <-- b` is given to them as `b --> a`. Diagrams that use
`like` cannot be read by versions before #116 and are left out of such comparisons.

Everything goes to `tools/layout-eval/out/compare/<A>-<B>/`:

| File | What it holds |
| --- | --- |
| `summary.md` | totals of both versions, and how many pictures changed |
| `state.json` | the same, and the counts of each diagram |
| `sheets/` | the changed pictures, A beside B, named, a few to an image, each whole in a frame of the shape of a full-HD VS Code editor |
| `blind/` | one image per changed picture, the versions as left and right in the same frames; `blind.json` says which is which |
| `verdicts/` | the judgments (below) |
| `page/` | a web page of it all, with `files.json` to publish it |

Drawing takes about a minute for the gallery and its larger sets with a dozen processes. A commit is
drawn once and kept; the working tree is drawn again each time.

### What is counted

All counts are read from the drawn still SVG, so versions compare alike whatever each engine thought.

- **crossings**: two lines crossing, a trunk counted as one line. **no crossing**: diagrams with none.
- **on one track**: two lines under 4 px apart side by side, which read as one.
- **bends**, **length**, **area**; area and length as the geometric mean of the ratio to the first version.
- **work up %**, **work left %**: lines of work (`-->`, as the working tree reads them) that lead up, or left.
- **starts low**: diagrams whose starts of the work (nodes that lines of work leave and none enters)
  stand, on average, in the lower half of the picture.
- **ms (median)**: time to lay out and draw one diagram, measured under parallel load: compare ratios,
  not the numbers themselves.
- **defects** (a correct picture has none): `stations` (two stations overlap), `through` (a line over a
  station that is not one of its ends), `overName` (a line over the name of a node that is not one of its
  ends; names are measured from their text, so this is an estimate), `outside` (a station out of its
  zone), `zones` (two zone frames overlap, neither holding the other), `misread` (a way the drawn
  lines lead from a node to an arrowhead with no connection written between the two: the reader of
  `lib/reader.mjs` follows a line straight on and round its corners, and once turns onto a line drawn
  alike that crosses it with no gap, or off a straight line into a line that came along it from
  ahead).

## How a change is evaluated

1. **No defects.** The tests stop defects (`scene/__tests__/quality.test.ts`, `readings.test.ts`), and
   the tool counts them over every diagram it draws. A defect the change adds is fixed in the change.
2. **Compare with develop**: `npm run eval:layout -- compare develop .` (with `--corpus` where a larger
   set is at hand).
3. **Look at every changed picture** in `sheets/`, and write a verdict for each into
   `verdicts/<your-name>.json`. Look in particular at:
   - where the work enters: users, clients and other starts stand at the top or the left;
   - the order of layers: entry, then services, then data, from top to bottom or left to right;
   - zones written alike (`like`) drawn alike;
   - no wasted space and no extreme ribbon; the size of the picture when it is fitted to a screen;
   - no line over a station or a name, and no lines that read as a connection that is not written;
   - short lines and few crossings, as they look, not as they count.
4. **A blind second look.** Give the pairs in `blind/` to a judge who is not told which version is new
   (for Claude Code, the `picture-judge` agent in `.claude/agents/`; for Antigravity, the one in
   `.agents/agents/`, which replies with its verdicts for the caller to save unchanged), and keep its
   verdicts as
   `verdicts/<judge>.json` with `"blind": true`.
5. **Build the page** (`page`) and show it to the owner, who decides from the pictures.
6. **In the pull request**, give the counts as drawn (say so where a number is the engine's own count),
   the verdicts (how many pictures read better in each version, where judges disagree), the defects and
   the time.

The tests do not freeze counts such as crossings, bends or the width to height of a picture: those are
recorded by the tool and weighed by looking at the pictures.

## Verdicts

```json
{
  "judge": "claude",
  "blind": false,
  "verdicts": {
    "04-event-bus": { "better": "A", "reason": "In A the publishers enter at the top; in B they stand at the bottom and the work runs up.", "confidence": "high" }
  }
}
```

`better` is `A`, `B` or `even` (`left`, `right` or `even` for a blind judge, turned into A and B by
`blind/blind.json`). Write a reason for each: what is seen, not a count. A judge may write its verdicts
in several files, one for each batch of pictures (`verdicts/picture-judge-1.json`, ...), with the same
`judge`: they are taken together.
