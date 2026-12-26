# Architecture

DynamicArchitectViewer is a VS Code extension in `apps/vscode`. It turns a `.dav` file into an animated diagram, in a preview beside the editor, as a standalone HTML file or as an SVG image.

## Principles

1. **The text is the source of truth.** There is no diagram state apart from the `.dav` file.
2. **One renderer.** The preview and exported HTML run the same layout, scene and player code. The SVG export draws the same scene and frames it with the same camera rules.
3. **Exported HTML stands alone.** It makes no network requests and keeps working from `file://`.
4. **Input is untrusted.** Opening a `.dav` or HTML file from someone else must be safe. The extension runs nothing from the workspace and reads no settings, so it declares itself supported in an untrusted workspace and stays on in Restricted Mode.
5. **Easy to write, including for AI agents.** No coordinates, and errors say what to fix.
6. **Small enough for one person to maintain.** Few dependencies and no framework.

## Pipeline

```mermaid
flowchart LR
  Text[".dav text"] --> Parse["dsl: parse"]
  Parse --> Doc["DavDocument"]
  Parse --> Diag["Diagnostics"]
  Doc --> Layout["layout: computeLayout"]
  Layout --> Resolve["scene: resolveView"]
  Doc --> Resolve
  Resolve --> Build["scene: buildScene"]
  Build --> Player["runtime: Player"]
  Player --> Preview["Preview webview"]
  Player --> Html["Exported HTML"]
  Build --> Svg["Exported SVG"]
```

`resolveView` works out the state of the diagram at a step. `buildScene` turns that into a tree of virtual SVG elements, and `Player` renders the tree and runs the animation. Everything before `Player` is free of the DOM.

**Text without a DOM.** With no DOM, no text can be measured, and it is drawn in whatever font the reader's system has. Every width therefore comes from one estimate, `textWidth(text, size, style)` in `model/text.ts`, for text set normal, bold or monospaced: the room the layout keeps for an edge label, where a label is cut with an ellipsis (`fitText`), how a description wraps (`wrapText`), and the size of a badge or a callout. A printable ASCII character is given the width it has in Segoe UI at its weight, plus 12%: enough for San Francisco, Roboto, Ubuntu and Noto Sans, while in a font wider than those a full line runs a few units into the padding beside it. A CJK character counts as exactly one em, which it is in every font; kana count the same, because they are as wide as kanji in the fonts of macOS, though narrower in those of Windows. `dav-check --detail` reports a cut with the same estimate.

**Callouts are measured where a browser is there.** An estimate must leave room, and room around the text of a callout shows as empty space. So a callout asks for its widths through a measure that can be replaced (`measureCalloutsWith` in `scene/calloutMeasure.ts`). `Player` hands in `browserTextMeasure` (`runtime/measure.ts`), which measures on a canvas in the fonts the page is styled with, and a callout in the preview or in exported HTML is as wide as its text is drawn, in any font. The scene still has no DOM: without a browser, as in the SVG export, in `dav-check` and in the unit tests, the estimate is the measure. The layout and every label outside a callout always go by the estimate, so that the arrangement of a diagram does not depend on the reader's fonts.

**Exported HTML carries its rails.** The rails go by the estimate alone too, so they come out the same wherever they are routed. An exported HTML file carries them as it carries its layout, both worked out when it is exported: one routing serves every view of a layout, and `routeAhead` in `scene/rails.ts` records it while the overview is resolved. Its player reads them (`useRoutedAhead`) and has no router of its own: `vite.runtime.config.ts` puts a stub that is never called (`runtime/noRouter.ts`) in place of `scene/route.ts`, which leaves out more than a third of the player. The preview and the SVG export route as before.

## Repository layout

```text
.
├── apps/vscode/             The extension
│   ├── src/                 See the modules below
│   ├── e2e/                 Playwright tests
│   ├── syntaxes/            TextMate grammar
│   └── media/               Icons and screenshot
├── apps/cli/                The npm package of the `dav` command. See "The command line" below
├── skills/                  Agent skills. See "The agent skills" below
├── .claude-plugin/          Claude Code marketplace that lists the skill
├── examples/                Sample .dav files
└── docs/                    This documentation
```

## Modules

All paths are under `apps/vscode/src`.

| Module | Responsibility | May depend on |
| :--- | :--- | :--- |
| `model/` | Data types and icon metadata. No coordinates or source positions | Nothing |
| `dsl/` | Parser, validation, completions, formatter | `model` |
| `layout/` | `computeLayout(doc)`. See [How diagrams are laid out](../layout/README.md) | `model` |
| `scene/` | Step state, rail geometry, callouts, camera framing, virtual SVG. No DOM | `layout`, `model` |
| `runtime/` | `Player`, shared by the preview and exported HTML | `scene`, `layout`, `model` |
| `exporter/` | Standalone HTML and SVG export, HTML import | `dsl`, `layout`, `model`, `scene`, `runtime` |
| `prompt/` | Prompt template that teaches the language to AI agents | `model` |
| `skill/` | The `dav-check` and `dav-outline` commands bundled with the agent skills | `dsl`, `layout`, `model`, `scene` |
| `cli/` | The `dav` command of the npm package | `dsl`, `exporter`, `model`, `skill` |
| `protocol/` | Types of the messages between extension and webview | `model` |
| `samples/` | Sample diagrams for the New Diagram command | Nothing |
| `editor/` | The preview webview UI and its documentation | Most of the above |
| `extension/` | The VS Code extension host | `protocol`, `prompt`, `dsl`, `exporter`, `samples`, `model`, `layout` |
| `playground/` | The page on GitHub Pages. See "The playground" below | `editor`, `dsl`, `exporter`, `protocol`, `runtime`, `samples` |

[`__tests__/architecture.test.ts`](../../apps/vscode/src/__tests__/architecture.test.ts) enforces this table and forbids React. The runtime in particular must not pull in the parser, because it is inlined into every exported file.

## The language

`dsl/grammar/dav.grammar` is a [Lezer](https://lezer.codemirror.net/) grammar, compiled at build time. `dsl/analyze.ts` walks the syntax tree to produce the document, diagnostics and a source map.

```ts
parse(text): { document, diagnostics, sourceMap }
format(text): string                    // Returns the original text on a syntax error
refusesToFormat(text): boolean          // Whether format returns the original text, as for a
                                        // syntax error or a string that runs over a line break
formatDiagnostic(diagnostic, 'ja' | 'en'): string
computeCompletions(text, offset, explicit?, locale?): DslCompletionList | null
findAtOffset(sourceMap, offset): { elementId: string | null; stepIndex: number | null }
```

| Decision | Reason |
| :--- | :--- |
| An LR grammar with error recovery | Accurate positions and useful results while the user is still typing |
| Statements do not depend on line breaks | Moving a `{` to another line is not a syntax error |
| Diagnostics hold a code and arguments, not text | Messages can be produced in each language |
| An invalid attribute is reported and dropped | A typo does not make the whole diagram disappear |
| The source map is separate from the model | Editor details do not leak into exported HTML |

## The player

`runtime/player.ts` draws the scene and plays each step's phases. `runtime/camera.ts` handles zoom and pan.

- `animate` statements play in order, and `parallel: true` joins the preceding phase.
- A callout stays still while its packet moves, and no line joins the two: the callout carries the number of the packet's stop on the rail, in the packet's color. Packets of one phase get a letter each (`5a`, `5b`). A callout takes the free place nearest its own rail, on any side, a little in favor of the middle of the rail where its numbered stop is (`scene/calloutPlace.ts`). It must be nearer its own rail than the rail of any other packet of its phase, unless the two packets share a rail, as a request and its reply do, and no nearer any other line of the step than its own, so that it is not read as describing the line it sits by; it sits nearer another line only where every place that does not costs more than 200 units more, a place's cost being its distance from the rail and from the rail's middle, with what it pays for the three things below. Only when no free place is found within 600 units does it sit above the middle of its rail regardless. A callout comes no closer than 22 units to its own rail and 12 to any other. It never covers a node's badge, the station and labels of a node the step is about, the label of an edge, a rail, another callout of its phase, or a zone's name; the rest of the strip across the top of a zone is free. The border of a dimmed zone it may cross; covering a dimmed node's station or labels is permitted as a fallback with a soft penalty (`DIMMED_NODE_COST = 40`) so clear whitespace is preferred first. Two other things it does only where that brings it clearly closer: lie across the border of a zone that is not dimmed (worth 12 units), and use the empty part of a node's cell (worth 12). Callouts of one phase that end up nearly level are set level.
- With `prefers-reduced-motion`, animation stays off. Clicking a node shows the packets of a phase, parked on the rail.
- Drawing uses `createElementNS`, `textContent`, `setAttribute` and CSSOM only: never `innerHTML` or inline `style` attributes.

## Exported HTML

`exportHtml(dsl, options)` in `exporter/export.ts` writes one file:

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-...'; style-src 'sha256-...'; img-src data:; base-uri 'none'; form-action 'none'">
<title>Diagram title</title>
<style>/* Page and player styles */</style>
</head>
<body>
<script type="application/json" id="dav-data">{ ... }</script>
<script>/* The player, as an IIFE */</script>
</body>
</html>
```

| Field of `dav-data` | Purpose |
| :--- | :--- |
| `format`, `version` | Identify the payload when importing |
| `locale` | Language of the player UI, set from VS Code or `dav export --locale` at export time |
| `dsl` | The original text with LF line endings, for extracting it back; a checkout's line endings do not change the file |
| `document` | The parsed model, so that the file needs no parser |
| `layout` | The computed layout, so that the arrangement never changes |
| `icons` | Artwork of the icons this diagram uses; the player bundles none |
| `rails` | Routed rails for the overview and every step, so that the player needs no router |
| `showLabels` | Optional boolean (`true` when exported with `--labels`); starts the player with representative edge labels shown |

**Security.** Everything user-written is stored as JSON, with `<`, `>`, `&`, U+2028 and U+2029 escaped so it cannot end the script element. The Content Security Policy allows only the hashes of the inline script and style, with no `'unsafe-inline'`.

**Extracting the DSL.** `importContent(content)` in `exporter/import.ts` reads the `dav-data` JSON without evaluating the page. It checks `format`, `version` and the type of `dsl`, and otherwise returns a reason such as `unrecognized-html`, `unsupported-version` or `corrupt`.

## Exported SVG

`exportSvg(dsl, options)` in `exporter/svg.ts` writes an image for places that show pictures but run no script, such as a README on GitHub or GitLab, where it goes in an `<img>`.

- **Still** (`animate: false`, or a diagram without steps): the overview, framed tightly on the whole diagram without animation callout headroom. Passing `labels: true` (`dav export --still --labels`) draws representative edge labels across the overview for static sharing.
- **Animated**: every step in a loop at 1x, as "Play all" plays them. The canvas is 960 × 540 below a header with the step's title and description, the step ruler and, when the diagram has zones, the zone strip. When the camera ever shows less than the nodes, zones and callouts of the diagram with the room kept around them (`placesFrame`; badges and labels at the rim do not count), a minimap sits beside the header rather than over the canvas.
- **Animated, whole diagram** (`camera: 'whole'`): the same playback with the camera kept on everything any step draws. The canvas stays 960 wide and takes the diagram's proportions, at most the preview's fit zoom, between 240 and 1200 high. No minimap is needed. Each phase keeps the pace it has with the camera that follows, and plays slower only where the whole view shows it larger.
- **One step** (`step: n`): the step keeps its number in the diagram, as "Step 3 / 8". Animated, it repeats the step's phases as "Play step" does, without the step ruler. Still, it frames the whole diagram tightly on what is drawn (nodes, zones, badges, rails, and edge labels, without animation callout headroom) under the step's header while showing the scene as the preview does with animation stopped: the step's own state (step-local, without carrying over earlier steps), every flow lit in its color, and its `static` rail labels emphasized (and active `animate` labels as well when `labels: true`).

Motion uses SMIL only, because `<img>` runs no script. Every animation lasts the length of the whole playback and repeats, so they stay in step without referring to one another:

| What changes | How |
| :--- | :--- |
| A phase's packets, flows, lit stops, emphasized labels and zone outlines, a step's header, a rail or badge a step draws its own way | One copy per state, shown with a discrete `display` animation |
| Where a phase's packets are, and a group of the scene shown in some steps only | An `<a>` without a link per phase, and one around each such group (a stop, a badge, a rail label, a node), which carries the group's `display` and its animation while the group keeps its class, its dimming and its contents; it draws as a `<g>` would. A rule of the animated SVG's own stylesheet, `:is(.dav-svg,#dav-no-such-id):not(:root) a:not([href]){all:unset}`, unsets everything on the wrappers only when the file is inlined in a page, with an id's specificity, so that a page's ordinary rules for `a` (not `!important` ones, nor rules for what it holds) do not reach them; as an `<img>` or opened alone it matches nothing and costs nothing. A wrapper hidden at the start says `style="display:none"` as well as its attribute, which that rule unsets, for viewers without SMIL. Hidden, a `<g>` is still laid out by Chromium and WebKit, as a `<defs>` is, and its texts again on every frame of the camera's `viewBox` animation; a hidden `<a>` is not, nor a hidden line, shape or text, which keep their own `display` animation. A nested `<svg>` is not either, but Chromium does not play a `display` animation inside a hidden one. The stylesheet's selectors are classes and descendants only, so a wrapper changes nothing they match |
| The scene of the steps | Written once (`exporter/svgShare.ts`): an element the steps draw alike is one element, shown whenever one of them is on screen; a zone, station, rail or trunk keeps one element across steps and holds each version of what changes in it. The elements keep the paint order of every step |
| A zone, zone name or station dimmed in some steps only | A discrete `opacity` animation between 1 and the value of `.dav-dimmed` (0.38); dimmed in every step, the class |
| The camera | `viewBox` of the canvas, eased between the poses the preview's camera would head for |
| A packet riding its rail | Positions sampled every 66 ms and at the start, middle and end of each corner of the rail, interpolated in between |

With `camera: 'follow'`, the default, the camera follows the preview's rules from `scene/framing.ts`: each step starts on `stepFrame`, and a phase moves to `calmFrame` when its nodes are off screen, or when they are shown smaller than text reads comfortably (zoom 0.6) and that frame shows them at 0.6 or more and at least 1.2 times larger (`calmMove`, which the preview's camera uses too). The preview's "follow" toggle and the reader's own panning have no counterpart, and SMIL animations in an `<img>` cannot honor `prefers-reduced-motion` (the whole-diagram or still export moves less). Each element's attributes hold its state at the start of the loop, so a viewer without SMIL shows the first moment of the first step. Colors follow the reader's system light or dark setting, which can differ from the theme of the site showing the image.

**Security.** The scene is serialized by `exporter/xml.ts`, which escapes every text and attribute value and drops characters XML does not allow. The file has no script, no `foreignObject` and no external reference.

## The extension host

`extension/languageFeatures.ts` provides diagnostics, Quick Fixes, completions, formatting and the outline. `extension/extension.ts` registers these commands. While `hasFatalError` (in `dsl/`) holds, meaning the text has errors and nothing to draw, the preview keeps its last diagram and disables its Export button, and the export commands show a warning instead of writing a file:

| Command | Action |
| :--- | :--- |
| `dav.openPreview` | Open the preview beside the editor |
| `dav.exportHtml` | Export a standalone HTML file |
| `dav.exportSvg` | Export an animated SVG (camera following or whole diagram) or a still one |
| `dav.importHtml` | Open the `.dav` text embedded in an exported file |
| `dav.newFromTemplate` | Create a diagram from a sample |
| `dav.copyAiPrompt` | Copy a prompt that teaches the language to an AI agent |
| `dav.installAgentSkill` | Copy the agent skills into a skills directory of Claude Code, Copilot, Codex or Cursor |

The extension and webview talk through typed messages in `protocol/messages.ts`:

| Message | Direction | Purpose |
| :--- | :--- | :--- |
| `ready` | Webview to extension | The webview has mounted, with the `uri` and `version` of the document it already drew from the page, if any. The extension sends `docChanged` only when they are out of date |
| `docChanged` | Extension to webview | The text changed, so update the diagram |
| `cursorMoved` | Extension to webview | Highlight the element at the cursor, and go to its step |
| `revealRange` | Webview to extension | Double-clicking an element jumps to its declaration |
| `exportHtml` | Webview to extension | Export HTML from the toolbar's Export menu, with optional `labels` when the preview's edge-labels toggle is on |
| `exportSvg` | Webview to extension | Export an SVG from the same menu, with `animate`, `camera`, `step` (`null` for every step) and optional `labels` (still SVG only) |

**Layout off the main thread.** The layout searches for an arrangement, which takes from a few milliseconds for a small diagram to tens of seconds for one of fifty nodes and minutes for one of a hundred, as it goes on until it ends by itself, and it runs again whenever something it depends on changes: the groups with their names, the nodes, or the lines. The webview hands a layout it does not know yet to a worker (`editor/zonePlanner.ts`, `editor/zoneSearch.worker.ts`) and keeps showing the diagram it has until the answer arrives; a cursor position that arrives meanwhile waits for it too. Which document the preview is on, which text was last drawable and what is waiting are kept by `editor/documentSession.ts`, which has no DOM; `editor/App.ts` draws what it says. Only the latest text is laid out, and only the latest is drawn: messages that arrive while the page draws are collapsed into the latest text and cursor position (`editor/messageCoalescer.ts`), and while one message is on its way to the page the extension keeps only the latest text and cursor position to send after it (`PreviewMessageQueue` in `extension/previewPanel.ts`). A search cannot be interrupted: when another is to start while the worker is at one that nobody waits for any more, that worker is ended and a new one takes the next search, at once when nothing is on screen until it is drawn (another document, or the first open), and otherwise once the old search has run `END_UNWAITED_AFTER_MS` (400 ms), so that a short one finishes and a warm worker takes the next while the user types. A diagram with fewer than 8 nodes is laid out at once, without the worker. The worker is inlined into the bundle and started from a blob, which is the only way a webview may start one, so the page's Content Security Policy has `worker-src blob:`. Where the machine has a core besides the one the worker runs on, the page gives the worker a helper, a second worker joined to it by a channel (`editor/searchHelpers.ts`): the page makes it, as a worker started from a blob cannot start another. The search is told as steps, each a job of plain data (`layout/flow/jobs.ts`, done by a `Doer` in `layout/flow/doer.ts`), and while the worker does the job it asks for, the helper does those it names as likely to follow, such as the shake of a picture or a part of the moves of a round, and, where it has none of those, a job of the picture the search goes on from next, whose moves so go ahead beside the search (`searchAhead` in `layout/flow/ahead.ts`). A job gives the same wherever it is done, and the search takes what came of each in its own order, so the layout is the same as on one thread; a job the helper has not answered in time is done by the worker. Where no worker can run, the search runs on the page as before. The exporters and `dav-check` call `computeLayout` directly. An export from VS Code runs on a thread of its own (`extension/exportThread.ts`, `extension/exportWorker.ts`), so that the extension host does not stand still for the time an export of a large diagram takes; where that thread cannot start or fails, the export runs on the extension host. In Node, the `dav` command and the export thread have other threads (`exporter/threads.ts`): the command up to eight, as the machine has cores to spare, the export thread up to four, as it shares the machine with the editor. A search starts them as it begins where its diagram has 48 nodes or more, and otherwise once it has gone on for a quarter of a second; each takes part from when it is up, also in a search that is going on. A job the search names is posted to them once, and each takes the next that no other has taken; this thread, which alone reads their answers and names what follows, does the job it asks for unless a thread has it, leaves it to a thread that is free, and waits for one that has a job under way (`Threads.search`). Where a search is done on this thread alone, the layout of a diagram of 48 nodes or more draws the other pictures it compares on those threads while it draws the first (`Threads.handOver`). A picture drawn on another thread comes back with its routing, which the router here keeps (`keepRouting` in `scene/rails.ts`); where a thread cannot start, fails or does not answer in time, the picture is drawn here.

**Language.** The UI is Japanese when `vscode.env.language` is Japanese, and English otherwise. The extension writes this into `<html lang>` for the webview, and command titles come from `package.nls*.json`.

## The agent skills

`skills/` holds three skills in the [Agent Skills](https://agentskills.io/specification) format: `dav-diagrams` for writing diagrams, `dav-reading` for explaining them, and `dav-cli` for exporting them with the command line. Only each `SKILL.md` is written by hand. `npm run build:skill` generates the rest:

| Path | Source |
| :--- | :--- |
| `dav-diagrams/scripts/dav-check.mjs` | `src/skill/checkEntry.ts`, which runs `check.ts`, bundled with the parser so that it needs no install |
| `dav-diagrams/references/` | `docs/reference/specification.md`, `docs/layout/README.md` as `layout.md` (the guide, not the exact rules), `docs/guide/large-diagrams.md` and `docs/reference/checker.md` |
| `dav-diagrams/assets/examples/` | `examples/` |
| `dav-reading/scripts/dav-outline.mjs` | `src/skill/outlineEntry.ts`, which runs `outline.ts`, bundled the same way |
| `dav-reading/references/` | `docs/reference/specification.md` |
| `dav-cli/references/manual.md` | `apps/cli/README.md`, the manual of the command |
| `dav-cli/references/checker.md` | `docs/reference/checker.md` |

A link in a carried document to another document the same skill carries leads to that copy in `references/`; every other link of a carried document leads to the file on `main` on GitHub (`src/skill/carriedDocs.ts`). An image is written as its description, `*Figure: ...*`: an agent reads the text, and in trials with the figures as pictures in the skill no agent opened one.

`dav-check` prints the diagnostics of the parser and can format the file. With `--detail` it also prints hints (`src/skill/review.ts`): an `animate` without a label, a step or packet without a `desc`, a diagram without any `code`, and every text that is drawn cut off (including node labels/subs, `static` labels, packet labels, and zone headers). Hints are not diagnostics of the language, so the editor does not show them. What is cut off comes from `scene/textCuts.ts`, which asks the same code that draws the text, so the checker cannot disagree with the preview. `--detail` also describes the layout (`src/skill/layoutReport.ts`): the size and proportion of the diagram, the columns and rows its nodes and zones take, and how many connections cross, with notes on a zone stacked in one column, a diagram much taller than wide, and crossings. These lines do not fail the check; they stand in for the look at the preview that an agent cannot take.

With `--map` the checker says which node is where (`src/skill/layoutMap.ts`). It is printed only on request, because it is as long as the diagram is large. It gives places in words and small tables, not in coordinates: a reader of text takes "right of" as it stands, and has to work on two numbers to find the same. A zone, and a node outside every zone, is one piece of the layout, and gets a line that names the nearest piece on each side, with the rows or columns of that piece's table it meets where it lines up with them. Each zone gets a table of its nodes, since zones share no columns and a table of the whole diagram would line up what the layout does not. The columns and rows of every table carry their numbers in the whole diagram, counted from the left and from the top, so that two nodes of different zones compare by their numbers: what does not line up still has an order. Each connection gets a line that says where its second node lies from its first.

`dav-outline` prints what a file says as Markdown or JSON: zones and nodes with their labels, the connections of the overview, which the `animate` and `static` statements of all steps make, and for each step its packets in the order they travel, its `static` links and the states it sets for itself alone: a step carries nothing over from the steps before it.

`dav-cli` is its `SKILL.md` and the manual of the command, in which an agent looks up an option or a line the command printed without the other two skills. It carries no script: it has the agent run the npm package with `npx`, under the version of `apps/cli/package.json`. The command is then the one a workflow runs, so the version that checks an exported file in CI is the version that wrote it. A copy in the skill could be another version than the one CI fetches.

The examples in `examples/` and in `dav-diagrams/SKILL.md` pass `dav-check --detail`, and the excerpts in `dav-reading/SKILL.md` are lines of a real outline; tests keep both true. Tests also keep the version in `dav-cli/SKILL.md` the version of the package, and its options the ones the command has.

The generated files are committed, because the marketplace and the `skills` CLI install directly from the repository. CI fails if they are out of date. The build also copies the skills to `dist/skill/`, because the VSIX contains only `apps/vscode`.

## The command line

`apps/cli` is the npm package `dynamic-architect-viewer-cli`. Its `dav` command is one file, `dist/dav.mjs`, which `npm run build:cli` bundles from `src/cli/` with the parser, the exporters and the player that exported HTML inlines, so the package has no dependencies. The package has the version of the extension and is released with it.

| Command | What runs |
| :--- | :--- |
| `dav export` | `exportSvg` and `exportHtml`, the exporters behind the Export menu. `--check` compares with the file there is instead of writing. Several diagrams are exported at once on the command's threads, and each is reported and written in its turn |
| `dav check` | `runCheck` of `skill/check.ts`, as `dav-check` does |
| `dav format` | `format` of `dsl/` |
| `dav outline` | `runOutline` of `skill/outline.ts`, as `dav-outline` does |

The exit code is 0, or 1 when something is reported (a diagnostic, a file that is not formatted, an export that is missing or out of date), or 2 for misuse and for a file that cannot be read.

**Stricter than the editor.** The editor exports whatever can be drawn, and refuses only a text with nothing to draw. `dav export` exports nothing from a diagram with an error, so that a run in CI does not publish a diagram that is half there. Warnings are shown and do not stop the export.

**The same bytes.** An export depends only on the text and the options: the layout is deterministic, and the SVG sizes its text by the estimate. So `dav export --check` compares byte for byte, after setting back line endings that a checkout changed. A later version may lay out a diagram differently, and then the check fails until the files are exported again.

## The playground

`src/playground/` is a page where a diagram is written and played in a browser, without VS Code. It is published to GitHub Pages when a release is tagged (see [Releasing](../maintainers/releasing.md#playground)) and is not part of the extension: `npm run build:playground` writes it to `dist/playground`, which the VSIX leaves out.

The page mounts the preview of `editor/` unchanged and stands in for the extension host. `playground/host.ts` is `window.acquireVsCodeApi`: it answers the messages of `protocol/messages.ts` as the extension does, and saves an export as a download where the extension asks for a file. The text is edited in [Monaco](https://microsoft.github.io/monaco-editor/), which `playground/language.ts` teaches the language through the same functions of `dsl/` that `extension/languageFeatures.ts` hands to VS Code, so diagnostics, Quick Fixes, completion, formatting and the outline are those of the extension.

| What differs from the extension | Why |
| :--- | :--- |
| Coloring is a Monarch tokenizer (`playground/tokens.ts`) | Monaco reads no TextMate grammar. It follows the rules of `syntaxes/dav.tmLanguage.json`, with the keywords, attributes and arrows taken from `dsl/schema.ts`; a change to a rule of one needs the other |
| Brackets and folding come from `language-configuration.json` | The file the extension contributes, converted to the shape Monaco takes |
| Keys typed in the editor stop there | The preview listens for its keys on the window, and Monaco's input is not a text field it would skip |
| Monaco is loaded after the preview | It is about 1 MB compressed; the diagram plays meanwhile. Its own texts are loaded before it on a Japanese page |
| Only the page's own messages reach the preview | In VS Code nothing but the extension can send the webview a message; on a public page a window that opened or framed it could, and would replace the diagram |
| The page has a Content Security Policy of its own | It loads nothing from elsewhere. Monaco styles its lines inline, so styles may be inline; scripts may not |

## Tests

| Location | Covers |
| :--- | :--- |
| `src/cli/__tests__/` | The `dav` command: its options, what each command writes and its exit codes, and that the built file of the npm package runs and has the version of the extension |
| `src/__tests__/architecture.test.ts` | Dependency direction between modules |
| `src/__tests__/specification.test.ts` | `docs/reference/specification.md` names exactly the keywords, colors, icons, attributes, arrows and diagnostics of the implementation, and the language behaves as it says |
| `src/__tests__/layoutFigures.test.ts` | Each figure of `docs/layout/` is what `dav export` draws from its `.dav` today, and the guide shows the source of each figure as it is |
| `src/__tests__/palette.test.ts` | Text and rails stand out on every palette color, in both themes |
| `src/skill/__tests__/` | Each `SKILL.md` matches the language and its script, and the behavior of `dav-check` and `dav-outline` |
| `src/dsl/__tests__/` | Parsing, every diagnostic, the formatter, and property tests with fast-check |
| `src/layout/__tests__/` | Layout invariants |
| `src/scene/__tests__/` | Step state, rails, callouts and rendering |
| `src/samples/__tests__/` | Sample templates match `examples/` |
| `src/model/__tests__/` | The text width estimate, code indentation and other shared helpers |
| `src/exporter/__tests__/` | Exported HTML and its import, the SVG export and its camera plan |
| `src/runtime/__tests__/` | The player's cache of the views of its steps, and the camera |
| `src/playground/__tests__/` | The highlighting of the playground's editor, held to the grammar of the extension |
| `src/extension/__tests__/` | Commands, language features and the preview panel, against a mocked `vscode` |
| `src/editor/__tests__/` | Every example in the in-app documentation compiles and plays; what the preview shows as texts, cursor positions and other documents arrive; and the layout is handed to a worker and taken back correctly |
| `src/prompt/__tests__/` | The AI prompt template, and that it asks for the detail and gives the text sizes of the `dav-diagrams` skill |
| `e2e/` | The preview and exported HTML in a real browser, including that both render the same SVG; and the built playground: typing, a Quick Fix, completion, formatting, the samples and the downloads |
