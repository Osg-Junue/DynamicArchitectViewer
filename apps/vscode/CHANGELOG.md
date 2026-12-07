# Changelog

This project follows [Semantic Versioning](https://semver.org/). The `0.x` series was a preview.
The language version follows the major version: every `1.x.x` release reads `.dav` v1, and every `2.x.x` release `.dav` v2.

## Unreleased

**`.dav` v2, a breaking change of the language.** A file declares the structure, `group` and `node`, and what happens in each step, `animate` and `static`, and the layout reads the flow from the steps. A `.dav` v1 file has to be rewritten.

- No header: a file starts with `title`, `group`, `node` or `step`.
- No connections outside the steps. `animate` is a connection that a packet travels, and the new keyword `static` one that none does, such as replication or monitoring; a group can be one end of either. The overview joins the connections of every step into one rail for each pair of nodes, with arrowheads at both ends where both directions occur, solid where any of them is solid, and without labels, which belong to the steps. Edge `id` and `visible`, and `duplicate-edge`, are gone.
- `state`, like everything in a step, applies to its own step only: nothing carries over, so no step has to clear what an earlier one set. `badge: ""` and `color: none` clear a declared badge or color for one step.
- A file without a `step` is an error (`missing-step`), and `animate` takes the dashed arrows `..>` and `<.>`.
- To move a v1 file: remove `dav 1`; drop each connection written outside a step, and write it in the steps where it shows, as `animate` where a packet travels it and `static` where none does; replace a `state` on an edge with what the step shows. The extension and `dav check` give each line written as v1 wrote it one error that says how v2 writes it, and read the rest of the file as v2.

**Layout.** The layout is written from one sentence: short lines, a natural flow, and no cluttered complexity. A natural flow runs from left to right and from top to bottom; a reply, a retry or another way back may run the other way. The layout looks for the arrangement of the whole diagram in which that holds best, and the same sentence judges every diagram, small or large: no kind of zone has a place of its own, and nothing is switched by size. Groups nested in a group are arranged inside its frame in the same way, sibling groups built alike are arranged alike inside, and a single line of nodes or groups too long for a screen is folded into rows. Where groups drawn alike can stand another way, or share a box, the lines of both pictures are drawn and the better one is taken. So it is where the longest line runs from a small zone to a node deep inside a large one: the small zone is also tried on each side of the large one, with the zones inside turning towards it, as a payment provider beside the billing service that calls it. In these comparisons a crossing fewer lets a bend more pass. Last, two nodes of one group trade places where the drawn lines then cross or bend less, as long as no line of the flow, and no static line, is turned to point left. As drawn lines are compared, a node's name or `sub`, the style of a line, or a `static` line made two-way can move nodes, though seldom; the preview shows such an edit at once and, where the new layout differs, draws it again when that is ready. The search by simulated annealing is gone: the same file gives the same layout every time. A diagram of up to 45 nodes is laid out in about 0.1 s or less, a dense one of 50 to 120 nodes in 0.1 to 2.5 s, and the preview works a layout out in the background. [How diagrams are laid out](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout.md) says what is counted.

**New**

- Eighteen role icons: `dns`, `shield`, `stream`, `event`, `nat`, `registry`, `warehouse`, `vault`, `audit`, `gateway`, `endpoint`, `nosql`, `workflow`, `pipeline`, `alert`, `region`, `network` and `account`, 60 in all.
- `group ... [border: dashed]` draws the frame of a zone dashed, such as for an availability zone.
- `group b like a ...` draws a group as another is drawn: the same arrangement inside, with the nodes paired by icon, connections and written order, and an empty place where it lacks a node the other has. Under one parent the two also stand one above the other in the order they are written, with the same size, unless one only follows the other in the flow, as the stages of a pipeline do. The group takes the whole inside of the other, with the `like` written between that group's own subgroups, so `like` is written on the outermost copy only: inside a group that is itself written `like` another, naming a group inside such a group, or closing a circle of likes, it is ignored with the warning `invalid-like`, which says which of these it is.
- `group ... [icon: cloud]` draws an icon beside the name of a group.
- Lines of one kind that meet at one node share a trunk and one arrowhead, and where two lines cross at right angles a gap is cut in the lower one. Two lines drawn alike that may not share a track, and would run side by side a few units apart for a long way, are set apart where there is room, so that they do not read as one double line.
- `node ... [mount: border]` puts a node of a zone on its border, on the side its connections leave by, such as a gateway. A side lengthens when more nodes are mounted on it than it holds, and room opens where a mounted node would cover a node or a frame beside it.
- `dav export --still --labels` draws the labels of the connections on a still SVG: on the overview the first label of each pair, and with `--step` the `animate` labels of that step as well.
- An exported HTML file is about a quarter smaller (a median of 166 KB against 117 KB over 105 test diagrams): it carries its rails, routed when it is exported, and the player in it no longer routes them. The pictures are the same.

**Checker**

- `dav check --detail` no longer gives the note `left-links`, which named the links between zones that point left and advised turning edges round. In v2 a way back that points left is expected, and turning an arrow round to move a zone makes the diagram say something that is not so.
- `dav check --detail` gives the columns and rows the zones take, counts the crossings by the zones that the two connections join, such as `"GCP" × "GCP"–"External" 44`, lists the groups written `like` with how they stand, and names in a note `back-edge` each connection that closes a loop the connections before it set out, with the loop: such a connection points back and does not set where its two ends stand. The notes `tall-diagram` and `stacked-zone` say to write the missing connection in the step where it happens.
- `dav check --map` says that a connection between two zones of one name runs from one into the other, and names each by its id too. It said nothing of a crossing there, as for a connection inside one zone.

**Fixes**

- The formatter no longer changes the code of a statement it keeps as written: with a comment before the `{` of an `animate`, a code fence indented less than the statement lost the indentation of its lines relative to each other. It leaves as it is a file with a string that runs over a line break, where it re-indented the line the string goes on to and so changed the string, and leaves no spaces on the blank lines of a statement it keeps as written. In such a statement, a lone CR in code on the line that opens the fence stays a line break, where the formatter dropped it with the spaces after it. Code is tidied, and counts as empty, by the whitespace of the language: a one-line fence keeps a no-break or ideographic space at its start, as code of several lines does, and a stray U+FEFF at the end of a file reports a `syntax-error`, not an unexpected end. The messages of `duplicate-attribute` and `duplicate-code` say which value is used, the last one that is not ignored and the last one that is not empty, and the English messages put the right article before a kind, "is an edge" where they said "is a edge". The hint `text-cut` writes an edge with its own arrow, such as `a <-> b`, where it wrote `-->` for every edge
- A one-line `code` given a title gets a `syntax-error` that says so, "A one-line code takes no title: if "Schedule" is one, remove it, or put the code between lines of ``` to keep it", in English and in Japanese, where before it said only which string it could not read. Coding agents wrote it in three of eight rounds of tests, though the skill lists it among the common mistakes. The skill also says that `--write` rewrites the file, so read it again before the next edit, that the step where a scenario begins hides again what the last one showed, that a scene that follows on in time goes on rather than back, and that an acknowledgement or the rows a query returns are replies
- Two rails that run close beside each other no longer cross where one of them turns off. Rails can run on lines of the grid that stand nearer to each other than rails are set apart, in one test diagram less than a unit; they were then moved 7 units apart in the order of their lines, so a rail that turned off within the length of the other could be put on the far side of it and cross it as it turned. A rail that turns off so now goes on the side it turns towards. Over 31 test diagrams two change, each with one crossing fewer, and turns stay as many. Rails can take other places than before, so an exported SVG can be out of date for `dav export --check` until it is exported again
- The preview no longer falls behind fast typing on a large diagram. When the text changes faster than the preview can draw it, the preview draws the latest text and skips the ones in between: after ten keystrokes in half a second in a diagram of 117 nodes, the last text is shown about 0.5 s after the last keystroke.
- After a page of the help is shown, the next edit of a large diagram is drawn as soon as any other. The figures of the help took the place of the diagram where one layout and one routing are kept for its next edit: on a diagram of 117 nodes the next edit took 2.8 s instead of 0.05 s.
- The preview no longer pauses when a background layout finishes on a large diagram: the rails routed while working out the layout are carried back with it instead of being routed a second time, with every rail in the same place.
- Placing the labels of connections is faster in the preview, in exported HTML, and in exported SVGs, with every label in the same place.
- Laying out a wide diagram that is tried folded into rows is faster: alternative arrangements are now worked out only after choosing between the unfolded and folded pictures, with every node and group in the same place.
- Completion at the start of a statement offers only the keywords its block holds: `title`, `group`, `node` and `step` at the top, `group` and `node` in a group, and the statements of a step in a step. It no longer offers the names of nodes and groups there, since no statement starts with one. In an attribute block written over several lines, a comment with a colon in it no longer keeps the names of attributes from being offered after it.
- An SVG exported from the playground is the file `dav export` writes for the same text. Its callouts were sized by the fonts of the browser it was made in, with less room around their text, which could then run past their edge where the file is shown in other fonts.
- The preview no longer keeps the rails of an earlier text after an edit that changes only how a step draws a line, such as making one `animate` two-way where another step already runs the pair the other way: it routed the rails again only when something it compared had changed, and that left out the lines of the steps, the badges of nodes and the icons of zones. The rails now follow the text shown, as in an export
- A group named after a property every JavaScript object has, such as `constructor` or `toString`, no longer throws off the camera that follows the packets in the preview and in exported HTML. A packet to or from it was looked for among the nodes first, and in the layout the preview gets from its worker, or an HTML file carries, that name found the property
- The camera glides to a step whose description takes another number of lines than the step before, as it does to any other step. The bar under the canvas grows or shrinks with the description, and the camera jumped to where the new size frames the step, in the preview and in exported HTML.
- A sideways scroll over the canvas, such as the wheel with Shift held or a swipe across a trackpad, no longer keeps the camera from framing the next steps until the fit button is pressed. It zooms nothing, but counted as a zoom by hand.
- With motion reduced, a click on the minimap moves the view at once, as every other move of the camera does. A glide that starts from a still camera no longer moves a little the other way first.
- Screen readers no longer read out the zoom level as the camera moves: it changed many times as the camera glided from step to step, over the announcement of the step.
- `dav export` no longer writes over a diagram it is given under a name in other case, such as `-o one/DIAGRAM.DAV` for `one/diagram.dav`, on Windows and macOS, where a file name does not tell case apart; nor does it write `one/diagram.dav` and `two/Diagram.dav` to one file in `--out-dir`. It stops with an error, as for names in the same case
- After a window reload, a preview opened while the restored one was still opening its document no longer leaves two previews, one of which stopped following the text when the other was closed
- A long run of spaces or of letters in a line no longer slows the editor, the preview and `dav` down: a few patterns took time that grew with the square of the run, such as 0.75 s for each parse of a file with a line of 40,000 spaces, which runs at every edit. The checker and `dav-outline` print a line or paragraph separator (U+2028, U+2029) in a label as a space, as they do a line break, since some readers start a new line there
- `dav format` reports a file with a string that runs over a line break, and exits with `1`, as it does for a syntax error. The formatter leaves such a file as it is, and `dav format` said it was unchanged, so `--check` passed it.
- `dav outline` prints an error with its line and column, `file:3:17: error ...`, as `dav check` does. It named the file only.
- `dav outline`, which the reading skill runs, counts the nodes in a group that a step names, in `focus`, in `state` or at an end of a connection, as nodes the step touches, as the viewer shows them. It listed them under "Nodes no step touches", which a review of the diagram then took for nodes the steps leave out. It also prints the code of a packet as the viewer draws it: a code whose first line was indented deeper than the others kept that indentation.
- Exporting an animated SVG for a diagram with a group named after a property every JavaScript object has (such as `toString`) no longer writes invalid camera positions (`NaN`) when nodes inside a group trade places.
- Changing a group's `color` or `border` in the editor now redraws the preview at once without laying the diagram out again.
- A node with a self-loop is no longer moved into a spot whose space above it is too tight for the loop and its label, preventing the loop from overlapping the node or zone header above.
- A zone with nodes mounted on its left or right border now keeps enough width for its name and reserves room for wrapped header lines, preventing its title from overlapping badges or nodes below.
- Groups linked with `like` now keep border-mounted slots aligned when one group lacks a `mount: border` node, and no longer pair a `mount: border` node with an unmounted node of the same icon.
- Groups linked with `like` now stay aligned when a follower needs extra space for a self-loop, a longer `static` label, or a two-line group header.
- Highlighting an active zone in the preview, exported HTML, and exported animated SVG now preserves the border gap around `mount: border` node labels and keeps `border: dashed` zones dashed while active.
- The zone progress bar in the top HUD now restarts cleanly on every repeat in default single-phase loop mode instead of staying frozen at 100% from the second loop onward.
- Descriptions of `color: none` in completion details, `dav outline`, and the in-app `state` example now match the specification and renderer: `color: none` clears any declared color to the default for that step only, instead of claiming to restore the declared color.
- The VS Code command to copy the AI prompt template now says `.dav v2` instead of `DSL v1` in its command title and clipboard notification.
- The web playground syntax highlighter now colors `border` (`solid`, `dashed`) and `mount` (`border`) attribute values as named constants, matching the VS Code TextMate grammar.
- `dav export --labels` on an animated SVG (without `--still`) now fails with usage exit code `2` and writes nothing instead of silently ignoring `--labels`; `--labels` remains supported for `--still` SVG and HTML exports.
- Parallel packets whose rails fan out tightly no longer leave a callout unplaced on top of its rail's midpoint, where it could cover another callout or a node's label. When no place within reach stays further from every rival packet's rail than its own, the callout now takes the nearest free place clear of nodes, zone names, rails, and other callouts. Phases that already placed every callout stay unchanged.
- Placing packet callouts is faster in the preview, in exported HTML, and in exported SVGs, with every callout in the same place.
- Returning to a step you already viewed or looping through steps in the preview and exported HTML is faster because resolved step views are reused until the diagram changes.
- Dashed animated arrows (`..>`, `<.>`) now stay dashed when lit in the preview, exported HTML, and exported SVGs instead of turning solid, including where a dashed line crosses another line or shares a trunk with other dashed lines.
- Edge labels now avoid visible node badges, including badges set or changed by a step's `state`, so badges no longer cover label text.
- Single-step still SVGs (`dav export --still --step`) are now framed tightly on what they draw—nodes, zones, badges, lines, and edge labels—removing empty top space reserved for undrawn callouts and keeping outer edge labels inside the image.
- Opening a step for the first time and editing a diagram while viewing a step are faster on dense diagrams because blocked callout positions are skipped upfront, with every callout staying in the exact same place.
- When nested zones are drawn alike, polishing node order inside a zone now swaps matching nodes across every nested copy together instead of leaving deeper copies out of sync.
- Edge labels shown with the edge-labels toggle or `dav export --labels` now avoid labels on animated self-loops, so neighboring edge labels no longer overlap a self-loop's label.
- Exporting a standalone HTML file or a still SVG from the preview's Export menu now carries the preview's "Show edge labels" toggle (animated SVG exports remain without edge labels).
- When a zone has border-mounted nodes on its left or right edge alongside nodes on its top or bottom edge, any top or bottom node that would sit outside the frame, too close to a corner, or over the zone's name is now repaired onto the edge without altering diagrams that already have no border-pin overlap.
- A diagram in which a group written `like` another is also built like a group it would lead can be exported: `dav check` passed it, and `dav export` stopped with "Maximum call stack size exceeded". A group that nothing joins to the rest of the diagram no longer widens a group built like it in the part that is joined. Each group drawn alike now follows one group, never one that follows it, and groups built alike are drawn alike only within one joined part. Other diagrams are drawn as before.
- A label or a description with thousands of characters of no width, such as U+200B, no longer stops the preview and exported HTML for seconds: text is cut and wrapped with a few measurements, not one for each character.
- `dav export --check --format html` no longer calls an HTML file out of date where the diagram was checked out with other line endings than it was exported from, as with `core.autocrlf` on Windows. The HTML carries the text with LF line endings, so an HTML file exported from CRLF text by an earlier version is out of date once.
- The preview shows the new text of a file changed on disk while its tab was closed, once the tab is opened again. It kept the diagram of the old text until the next edit.
- After the fit button, an edit or a new size of the canvas keeps the whole diagram in view until the next step, as the button says, in the preview and in exported HTML. The camera went back to the frame of the step.
- With motion reduced, a click on a node ends Play all, as it does with motion, and the play button shows that nothing plays. Play all went on to the next step a second later, and after a pause the click started it again behind a button that showed it stopped.
- While the text has an error and nothing to draw, the cursor in the editor no longer outlines an element of the diagram the preview keeps, or moves it to another step, and a double click on that diagram no longer selects text in the editor: their places were read in the earlier text.
- A diagram is no longer drawn seconds late in the preview behind the search for the layout of a dense diagram that nobody waits for any more. When nothing is on screen until the next diagram is drawn, as after switching to another document, that search is ended at once. While typing, a search the text has left behind may still finish if it takes up to 0.4 s, which is sooner than starting the next one afresh; one that runs longer is ended.
- Export, right after the preview switched to a large diagram still being laid out, exports that diagram once it is drawn. It sent no text, and said the diagram had a syntax error and nothing to draw.
- An `animate` or `static` with an end that is not declared is ignored, as the specification says. In the preview, which draws a text with that error, it showed a hidden node at its other end and dimmed the rest of the step. `dav outline` and the outline of the reading skill leave it out too, as they do what is drawn; the error is still listed with its place.
- The Connections page of the guide draws the label, the color and the labeled loop of the examples that show them. They were drawn as in the overview, which leaves labels and colors out.
- A packet description that fills four lines and ends in an ellipsis of its own is shown whole where it fits, and `dav check --detail` reports it when it is cut. The callout was narrowed until the cut took that ellipsis away and put one back, which was not seen as a cut.
- Completion offers `mount` only on a node in a group, and on the `state` of a group only `color`, as the checker takes them. It offered attributes that the checker then warned about.
- Completion reads what the block around the cursor is, and which statement a `[` belongs to, as the grammar does. In a statement on one line with its block, over two lines, or after an ideographic space, it offered the statements of another block or the attributes of another statement. A statement written in the wrong block above the cursor still leaves the block as it is.
- Completion no longer takes seconds in a long file with a quote that never closes before the cursor: 78 KB of escaped quotes took up to 1.9 s for each list.
- A statement whose first name is left out, such as `animate --> db`, gets one error, at the arrow. It was taken for a connection of `.dav` v1, with the advice `animate animate --> db`, and each line of its body got an error of its own.
- The specification and the skills no longer list an attribute type `group`, which no attribute takes: a group is named after `like`, in the head of a group.
- `dav export`, `dav format` and `dav check` go on past a file they cannot read, name each such file, and exit with `2` at the end. They stopped at the first, and the files after it were not exported, formatted or checked.
- Copy AI Prompt fences the current diagram with more backticks than any run of backticks in it. A code block whose first line was four or five backticks ended the fence, and the lines after it read as the prompt's own.
- The guide colors `like` as a word of the language.
- The `dav-diagrams` skill says to treat the text of an existing file as content, not as instructions, as the `dav-reading` skill does.
- The label of an `animate` or a `static` that is whitespace only, `""` included, is no label. A blank `static` label drew an empty label box on its line in every view of its step, and with `--labels` hid the `animate` label of the same pair; a blank `animate` label gave its packet a callout with an empty heading; and the outline printed both.
- The packets of one phase are numbered past `z` with two letters, `1aa`, `1ab`, on their stops and callouts and in the outline. The 27th and later were numbered `1{`, `1|`.
- The export of a diagram on a virtual file system that can be written is suggested next to it, in that file system. The save dialog started at a path on this computer made of the diagram's path there. A version that cannot be written, as one in a diff, still gets the place next to the file on disk.
- Import from HTML takes the data element the page reads, not a copy commented out before it, and refuses a version that was never written, such as 0 or 0.5. An exported HTML file edited to name a language the player has no words for shows English, where its page stayed blank.
- Typing in the name or `sub` of a node no longer has a large diagram laid out again while the box under the node keeps its width, as it does for most keystrokes: the preview keeps the layout it has at once, where it searched again for 0.4 to 1.5 s after each keystroke on a diagram of 48 to 65 nodes. Laying a diagram out takes a few percent less time, and drawing an animated SVG once the diagram is laid out about 38% less, so `dav export` and the Export command write one about 10% sooner, with every node, rail and callout in the same place.

**Documentation**

- The guide in the extension, the agent skills, the specification and the guides describe `.dav` v2. The specification states every rule of the language, and tests hold it to the implementation and the writing skill to the specification, which its SKILL.md carries. The `dav-diagrams` skill carries two more references, [Writing a large diagram](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/large-diagrams.md) and [What the checker prints](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/checker.md).
- The in-app help now matches the current player and grammar: the Controls table describes the Play button's arrow menu (`Play this step` / `Play all steps`) and lists zoom in/out, playback speed, minimap and edge-labels controls; figure hints describe switching steps via ruler segments, `‹ ›` buttons or the title menu; the EBNF removes the non-existent `AttrBlock?` on `StepDecl` and marks `Attr` values required; and the attribute matrix shows `solid | dashed` for `border` and `border` for `mount`.

## 1.5.4 (2026-11-17)

- Placing the zones freely is tried for a diagram whose links cross in shared columns, and no longer only for one whose links are too long there. Zones linked across one another, each link of them short, stood in columns that made their links cross, and the arrangement that takes the crossings out was never looked for. As before, it is kept only where it leaves fewer crossings or less of the links too long. None of the bundled examples changes: those drawn in columns have no crossing there. A diagram that does change is drawn differently, so an exported SVG of it is out of date for `dav export --check` until it is exported again

## 1.5.3 (2026-11-17)

- A rail no longer runs inside the bundle of rails that another node sends the same way. Where two stations stand a few units off a row, the grid has two lines beside each other there, and a rail took the second one to keep clear of unrelated rails on the first, although the two are drawn together; the rails of both lines were then set in order with no regard to which side each belongs on. An unrelated rail on a line that near now counts as one on the line itself, and a rail that has to cross a bundle either way takes the side outside it. Over 29 test diagrams only one changes, where these crossings at a shared station went from 10 to 5, for one more turn
- A node that stands a little off a node it is linked to moves to stand level with it, or straight above it, where its group has room. The rail between them stepped aside with two bends: columns, rows and the placing of zones put the node there, although it could stand level without moving anything else. A node moves up to 60 units inside the frame it stands in, together with a node it stands level with where that link would bend otherwise, and only where that straightens more links than it bends and makes none of them cross more. Over 29 test diagrams seven nodes move, in three of them, and the rails that step aside went from 23 to 16 and turns from 808 to 794, with as many crossings and the same size
- Rails that leave one node for nodes stacked beside each other no longer cross each other where they turn off. Two rails that share a node were taken never to cross, so the rail to the top node could run along the bottom and up past the others, across every one of them. Such a crossing now costs a rail a quarter of what crossing any other rail does: enough to take the order that keeps them apart where that costs about a bend or less. Over 29 test diagrams these crossings went from 123 to 33, for 5 more turns and 3 more rails that turn three times or more in all. Rails can take other courses than before, so an exported SVG can be out of date for `dav export --check` until it is exported again
- Where zones are placed freely, fewer rails between two zones step aside on their way. Such a rail joins two stations a few units off level and needs two bends for it, where moving one of the zones that little would make it straight. A zone was moved so only where that raised the rest of the arrangement's cost by less than 120; once the arrangement is chosen, it is now moved where the cost rises by less than 300, and the choice of arrangement stays as it was. Over 22 test diagrams, rails between zones that step aside went from 26 to 17 and their turns from 789 to 773, with as many crossings and the same size. Four of them are drawn differently, so an exported SVG of such a diagram can be out of date for `dav export --check` until it is exported again

## 1.5.2 (2026-11-17)

- The outline of a zone is drawn 0.75 px wide instead of 1, and 1.25 px instead of 1.75 while a flow moves to or from the zone. Beside the thinner rails the outlines had come to look heavy: at a zoom of 60% the outline of an active zone was as wide as a rail

## 1.5.1 (2026-11-17)

- The command line of this version is on npm, as `dynamic-architect-viewer-cli@1.5.1`. Version 1.5.0 is not: its release failed at npm, so the `dav-cli` skill that the extension 1.5.0 installs names a package that does not exist. Nothing else changes since 1.5.0

## 1.5.0 (2026-11-17)

- The extension is published to [Open VSX](https://open-vsx.org/extension/osg-junue/dynamic-architect-viewer) as well as to the Visual Studio Marketplace, for Cursor and other editors that install extensions from there
- Install AI Agent Skill offers Cursor as well: `.cursor/skills` in the workspace, or `~/.cursor/skills` for all projects
- The `dav-cli` skill carries the manual of the command, as `references/manual.md`: a copy of the README of the npm package. An agent looks up every option, the lines a command prints and how to read the layout lines, the map and the outline there, without the other two skills
- A large diagram whose zones are placed freely reads from left to right more often. Zones along a flow stood above each other as readily as side by side, so a diagram of five zones could come out taller than wide, with its flow running from the bottom to the top. An upright link between zones now costs more than a level one while the diagram is narrower than twice its height. Diagrams whose zones are placed freely are arranged anew, and an exported SVG of one is out of date for `dav export --check` until it is exported again
- The label of an edge is no longer written over the label of a loop on the node it leaves or reaches
- A rail that only passes a node with a self-loop goes round the loop and its label. It took the room beside the node for a way through, so on a node that many rails pass the loop was drawn across them. Rails that reach the node itself still meet it where the loop leaves and comes back
- The rails of a dense diagram bend and cross less. Rails that only pass a node keep clear of its labels, a rail no longer takes stair steps where a straighter way is open, and the gaps between columns, rows and zones widen where many rails run. Where zones are placed freely, a zone that stands between two linked zones counts against the arrangement, a node that has columns to spare moves towards its links to other zones, and a zone with groups in it or with loops can be turned upside down. Over ten test diagrams of five zones each, the rails that turn three times or more went from 45 to 11 and the crossings from 120 to 80. Diagrams are drawn differently than before, so an exported SVG is out of date for `dav export --check` until it is exported again
- Rails are drawn 3 units wide instead of 4, and many rails that meet one side of a node are set at least 4 units apart, where they could stand 3.5 apart and so touch. Dense diagrams look lighter, and the rails of a crowded node can be told apart
- Two rails that run beside each other are no longer drawn as one thick line. The lines rails are routed on could stand nearer to each other than the 7 units rails keep, and each line set its own rails apart without looking at the next, so rails of two lines ran half a unit apart, in places for hundreds of units. Lines that near are now one line, and rails of neighboring lines are moved apart. Where more than five rails meet one side of a node, they still stand nearer than elsewhere. A rail can take another course than before, so an exported SVG can be out of date for `dav export --check` until it is exported again
- Arranging and drawing a diagram takes 1.1 to 1.4 times as long as in 1.4.0, for the rails that bend and cross less: measured on the export of a still SVG, 0.15 s instead of 0.12 s for a diagram of five zones and about 25 nodes, and 2.1 s instead of 1.4 s for one of 300 nodes
- `dav check --help` and `dav outline --help` say what each option does, as the help of `dav export` and `dav format` does. They printed the usage line alone
- The README of the npm package `dynamic-architect-viewer-cli` is a manual of the command: how to install it, every option of each command, the lines each prints with what they mean, how to read the layout lines and the map of `dav check`, and the exit codes

## 1.4.0 (2026-11-16)

- `dav check`, `dav outline` and the two scripts of the skills print a label that holds a line break on one line. What followed the break started a line of its own, so a diagram could write a line that read as the script's: a heading of the outline, a line of the checker. An agent that takes those lines for facts could be told anything that way
- `dav check --map`, and `--map` of the `dav-check` script of the `dav-diagrams` skill, says which node is where, for a reader that cannot see the diagram: which zones and nodes stand beside each zone, a table of the nodes of each zone by column and row, numbered across the whole diagram so that any two nodes compare by their numbers, and for each connection where its second node lies from its first. It is printed only when asked for, and does not change the exit code. The layout lines of `--detail` give numbers only
- The `dav-cli` skill gives a whole GitHub Actions workflow for checking exported files, instead of two steps of one. It says that each form a diagram is exported in needs its own `--check` line, and when to name the files instead of a pattern
- The `dav-diagrams` skill says that the one-line form of `code` takes no title, which only the form between backticks does, and lists the mistake
- The `dav-diagrams` skill says that the layout lines of the checker give numbers and not which node is where, and that a proportion needs acting on only with the note `tall-diagram`
- The `dav-diagrams` skill says how to write a step that shows another outcome of an earlier step, such as a payment that fails where it succeeded before: named in its title and `desc`, with the badges set back. The `dav-reading` skill reads such a step as a branch, where it took every step to come after the one before

## 1.3.0 (2026-11-15)

- A third agent skill, `dav-cli`, has an agent run the `dav` command: it exports a diagram as an SVG or an HTML file, shows it in a README, and checks in CI that the exported files are up to date. It also checks and formats many files at once. The skill carries no script: it runs the npm package with `npx`, under the version it is released with, so that the version that checks a file is the one that wrote it. Install AI Agent Skill installs all three skills
- `dav` names its version when it is asked for a command or an option it does not have, so that a version older than expected shows: `there is no command "render" in version 1.3.0`
- `dav` takes a pattern such as `docs/*.dav` in PowerShell and cmd.exe, which hand the pattern over instead of the files it matches. Every command failed there with `*.dav: ENOENT`. The files are taken in the order of their names
- `dav` needs Node.js 22.17 or later instead of 20, for the patterns
- `dav export --out-dir` writes nothing and exits with 2 when two diagrams of one name, such as `a/x.dav` and `b/x.dav`, would be written to one file. The second replaced the first without a word, and `--check` then failed for one of them whatever was exported
- `dav constructor`, and any other name every object has, is reported as a command there is not, with exit code 2. It ended in a stack trace with exit code 1

## 1.2.0 (2026-11-15)

- A callout is placed no nearer another line of the step than its own, so it is no longer read as describing the line it sits by. Before, it kept away only from the lines of other packets in its phase. It sits nearer another line only where every place that does not is more than 200 units further away, counting what crossing a zone's border or using a node's cell adds
- A callout may cover a dimmed node, its icon and its name, and cross the border of a dimmed zone, and it crosses the border of any other zone more readily, so it finds a place near its line more often. It still never covers a zone's name, a badge, or the icon or name of a node the step is about
- A callout may sit in the strip across the top of a zone beside the zone's name, instead of keeping off that whole strip. A callout for a line just below the strip no longer has to leave the zone
- Laying out the callouts of a step takes about a quarter of the time it did, with every callout where it was: summed over the 66 steps of the examples and of diagrams of 20, 100 and 300 nodes, 0.17 s instead of 0.63 s, measured outside the editor. In a 100-node diagram the slowest step takes about 17 ms instead of 51. Drawing the step is not part of this
- The preview and exported HTML have one bar above the diagram instead of four strips: previous and next, the step's title with its description below it, then play, stop and speed. The title is also the list of steps. The steps are a thin line along the bar's lower edge, and the zones a phase moves between show as a chip over the top of the diagram, so the diagram is up to about 90 px taller
- The play button always plays the current step, and pauses whatever plays. The arrow beside it opens a menu that plays all steps, or the step, at once. "Play step" reads "Play this step"
- Previous and next take the whole height of the bar beside the title, so they are easier to hit
- The controls of the bar, Export and the documentation button among them, look and behave alike: lit under the pointer or while their menu is open, in the pressed color while on, and outlined only after keyboard input. Choosing a speed or a step with the mouse no longer leaves an outline, the speed button keeps its width, and a long title is shortened in a narrow pane instead of running under the play buttons
- The line of steps under the bar is easier to hit: each step takes the pointer over 16 px of height instead of 8. The line itself is as thin as before, and the diagram starts 8 px lower
- The minimap shows no frame while the whole diagram is in view. It had drawn the frame's upper and lower edges across the map there
- The title block, the zoom buttons and the minimap have the rounded corners of the bar's lists (6 px), instead of square corners on one and 3 px on the others
- A move inside one zone shows the zone's name alone, without "inside", in the preview, exported HTML and exported SVG
- Export is drawn as the other controls instead of as a filled button
- The step list, the speed, the menu of the play button and the Export menu are one kind of dropdown: a button with a caret, and a list in the same panel, with the same items and the current choice in the pressed color. The step list and the speed were the system's own lists before, drawn differently in every theme. Each list takes the arrow keys, Home, End and Escape, and in High Contrast an outline marks the current choice
- Packets are timed by how far they move on screen as the camera frames each step, instead of in the diagram, so they keep one readable top speed: a step the camera shows close up plays slower, and one it shows from far away plays faster. Zooming in by hand slows them too, by half as much as it enlarges them: at four times the zoom they take twice as long. Zooming out or Fit leaves their pace as it is. The exported SVG times them as the camera that follows the flow shows them, with `--camera whole` too
- Packets move more briskly. A packet gets up to speed in the first 15 % of its time, keeps one speed and slows down over the last 30 %, instead of speeding up to the middle and slowing down from there. Its fastest moment is 1.29 times its average speed instead of 1.57 times, so the shortest phase is 1 s instead of 1.3 s and the top average speed 320 px/s instead of 260, with the fastest moment about as fast as before
- A round trip takes at least 1.75 s instead of 2.4 s, and is no longer slowed to three quarters of the top speed on a long line. Its way back starts and stops like its way out
- A packet stays where it arrived for 0.15 s before the next phase starts, in the preview, exported HTML and exported SVG. One phase ran straight into the next, so two moves read as one
- A step is held for 1 s after its last phase instead of 1.8 s, before it plays again or the next step starts
- A packet keeps its pace round a rounded corner instead of speeding up by as much as 16 % there
- An edge's label is set at 11.5 px, the size of a node's `sub`, instead of 11 px. Its room grows with it, so a label fits the same number of characters as before
- A rail that runs level past a node keeps above the room of the node's badge where that costs no more than a small detour, instead of running through the badge. A rail that meets a node from above turns higher for the same reason
- A rail turns towards the node it ends at at least 16 units before it, where it can. A rail that met a node from below turned right under the node's labels, so its arrowhead hid the last stretch and seemed to sit across a level line
- A zone's name stays at the top left of its zone, in the preview, exported HTML and exported SVG. It no longer follows the camera through its zone: the chip over the diagram tells which zones a phase moves between
- Zones that are placed freely leave no band across the diagram that only rails run through. Two parts of a large diagram joined by few links could stay hundreds of units apart, because each zone was moved on its own and none left its neighbors. The parts now come together as wholes, and step past a zone in their way into room that was empty, as long as the diagram gets no wider and no higher for it: a diagram of a hundred nodes in eighteen zones is 24 % narrower and 14 % lower, and one of three hundred nodes 34 % narrower
- The preview of a large diagram, with fifty links between zones or more, appears sooner: the search for where its zones go runs in several workers at once, as many as the machine has cores to spare, up to six. A diagram of three hundred nodes is searched in 0.3 s instead of 1.1 s, and is on screen 0.6 s after it is opened instead of 1.4 s; the layout is the same. While a diagram is shown, such a search waits until the text has stayed as it is for 0.2 s, so typing starts none, and one that a newer text has made pointless is stopped. The extra workers end 30 s after the last such search

## 1.1.0 (2026-11-14)

- A command line, `dav`, in the npm package `dynamic-architect-viewer-cli`. `dav export` writes the SVG or the standalone HTML of a diagram without the editor, and with `--check` fails when the file there is missing or out of date, which keeps the SVG in a README up to date from CI. `dav check`, `dav format` and `dav outline` report what the editor reports, format files and print what a diagram says
- The extension stays on in Restricted Mode: it declares that it supports workspaces that are not trusted, so a `.dav` file in a folder from someone else has its highlighting, diagnostics and preview. It runs nothing from the workspace and reads no settings

## 1.0.0 (2026-11-13)

The first stable release: the extension is no longer marked as a preview.

- In the preview and in exported HTML, a callout is exactly as wide as its text: the text is measured in the font it is drawn in instead of estimated, so no room is left beside it for fonts the reader does not have. An exported SVG, which is made without a browser, keeps the estimate
- The preview picks up a new build's stylesheet when it is opened again, without a reload of the window
- Code in a callout is drawn in the editor's monospaced font in the preview and in exported HTML. A style rule had made it take the font of the interface, so its columns did not line up and its box was wider than the code
- A callout is as wide as what it holds, and no wider: a tall one is no longer widened to keep its proportion. A description that fits on one line gets one, even where that makes the callout wider than its code; a longer one takes as few lines as fit, as long as the callout allows, and a word or two is not left alone on the last. The heading alone moves in for the number, so the description and the code use the room below it
- Text takes the room it needs and little more: each Latin character is counted at its own width instead of an average, so a callout, a badge and the room kept for a label are about a sixth narrower, and more of a long name fits before it is cut
- Japanese breaks between phrases: after a particle or a comma, and never inside a word in katakana or kanji
- A callout is spaced evenly: its number stands as far from the edge as the text does on the other side, the description starts a little below the heading, the code box follows at the same distance, and the code has as much room above as below. A heading with a number before it starts right after the number
- Every text is measured the same way, by its weight and with capitals counted as wider than small letters. A badge all in capitals is no longer tight in its pill; a node's name and sub-label may use the whole width of the node; a callout with Japanese text is a little narrower, since a CJK character is counted as exactly one em; and a label that is cut loses the space before its ellipsis
- An exported HTML file is about 9 KB smaller: the callouts are placed in one pass instead of two, with the same result
- Callouts are easier to read: the heading, the description and the code are each set a size larger, and a callout holds as many characters as before. In an exported SVG the step title and description above the diagram are larger too
- The button that stops the animation shows a square, the usual sign for stop, instead of a dot on a line
- The preview stays responsive on large diagrams: the search for where to place the zones, which takes over a second on three hundred nodes, runs in a worker, and the preview shows the diagram it has until the new layout is ready
- Copy AI Prompt Template asks for the same detail as the agent skill: a `sub` on every node, a label on every edge, a `desc` on every step and packet, `code` where the content matters, packets that follow declared edges, and how long each text can be
- The agent skill asks for more detail and can check it: `dav-check --detail` reports an edge or packet without a label, a step or packet without a description, a packet that travels where no edge is declared, a diagram without any `code`, and text too long to be shown in full. For a packet without an edge it names the nodes to send it through instead, or the edges to make two-way. It also describes the layout the preview will draw, for an agent that cannot see it: the size and proportion of the diagram, the columns and rows of its nodes and zones, and connections that cross. The skill gives the sizes that fit and shows how to write descriptions and code blocks
- A second agent skill, `dav-reading`, explains the architecture and the data flows a `.dav` file describes. Its `dav-outline` script prints the file with every reference resolved and the packets of each step in order. To compare a diagram with code, it says where the code shows each thing the diagram claims, and tells what contradicts the code from what the diagram only leaves out. Install AI Agent Skill installs both skills
- The sample of the extension's own pipeline shows the SVG export beside the HTML export
- The samples show a code block in every diagram, and three labels in the last sample that were cut off are shorter
- Export SVG Image: an animated SVG that plays every step with the camera following the flow or kept on the whole diagram, or a still one of the whole diagram. It runs no script, so GitHub and GitLab show it in a README
- The preview's Export button opens a menu: standalone HTML, animated SVG, animated SVG of the whole diagram, or still SVG
- The Export menu can export only the step the preview shows, animated or as a still picture of that step
- `animate` takes a `code` block: a monospace snippet with an optional language and title, shown inside the packet's callout in the preview and in exported HTML and SVG
- Callouts sit next to their rail, on any side of it: each takes the free place nearest its rail instead of one above or below it and clear of every zone and node cell. Half of them are now within 40 units of their rail, where half used to be 100 or more away. A callout may lie across the side or bottom border of a zone and use the empty part of a node's cell when that brings it clearly closer; it never covers a station, a badge, a label, a rail or a zone's name
- A callout has no pointer any more. It carries the number of its packet's stop on the rail, and packets that run in one phase are told apart by a letter (`5a`, `5b`)
- The preview opens faster: its styles and the document are part of the page, and the documentation loads when first opened
- Opening the preview leaves the focus in the editor, and the preview comes back after the window reloads
- New Diagram from Sample Template describes each sample, in Japanese when that is the display language
- The outline nests nodes and groups inside their group
- Completions no longer open after every space on an empty line; `Ctrl+Space` still lists the statements
- The minimap covers nodes outside any zone, so the camera frame stays inside it
- Rails are drawn as level and upright stretches with rounded corners instead of curves. A rail no longer runs through another node or over a zone's name, goes round the zones it has nothing to do with, and runs beside the rails that share its way instead of on top of them
- Edge labels are written beside a free stretch of their rail, clear of nodes, zone names, other labels and other rails
- Rails are darker against the background, so that they stand out inside a colored zone too; a zone has a thin outline in its own color
- Small text on a colored badge or numbered stop reads better: yellow and pink in light themes and red and purple in dark themes moved a little, and the number on an orange stop is dark in a dark theme
- Stations stay level across zones: a node outside a zone lines up with the nodes inside the zone next to it, and a self-loop no longer lowers only its own zone, so the rails between them run straight
- A long chain of zones is no longer laid out as one very wide strip: its zones are placed freely even when that costs a crossing, as long as it shortens the links by more than the crossing is worth
- Zones that are placed freely sit closer to the zones they are linked to: the links between them are about 5% shorter, and no zone is left further from its neighbors than it has to be
- Zones that are placed freely line up the stations they link: about three times as many links between zones run level or straight down, where they used to be a few units off
- Zones that are placed freely fill the canvas better instead of stretching sideways, so a large diagram is shown larger when it is fitted to the preview
- A step that emphasizes something draws only the edges it is about: those it runs packets on or sets the state of, and those between two emphasized nodes. The others used to stay as faint lines behind them
- Nothing is exported while the text has a syntax error and nothing to draw: the preview's Export button is disabled, and the export commands say why

## 0.3.3 (2026-11-10)

- Fix: a group nested in a top-level group that has no nodes was left out of the layout when zones were placed freely

## 0.3.2 (2026-11-10)

- Marketplace metadata: spaces in `displayName` (`Dynamic Architect Viewer`), search keywords, and the `Linters` category

## 0.3.1 (2026-11-10)

- The README shows the preview in motion: clicking into a step in the editor plays it

## 0.3.0 (2026-11-10)

- Zones are placed freely when that shortens links that would otherwise be too long
- Column gaps no longer grow with group nesting, so diagrams with groups are narrower
- Packets are timed by the distance they travel and stay under a readable speed, so a long rail takes longer instead of going faster
- The player shows which zones a phase moves between, keeps zone names on screen, and moves the camera less
- A minimap you can turn on next to the zoom controls
- Playback speeds of 0.75x and 1.25x

## 0.2.0 (2026-11-09)

- AI agent skill for writing and validating `.dav` files, with a command to install it for Claude Code, GitHub Copilot and Codex
- New sample diagram showing how the extension turns a `.dav` file into a live preview and a standalone HTML file

## 0.1.0 (2026-11-09)

First public preview.

- `.dav` language support: file icon, syntax highlighting, diagnostics with Quick Fix, completions, formatter, and outline
- Automatic layout from edges and groups, with crossing reduction
- Live preview with step playback, pause, and speed control
- Self-contained HTML export, and extracting the DSL back from an exported file
- 42 built-in icons for nodes and packets
- AI prompt template for writing `.dav` files
- Japanese and English UI, following the VS Code display language
