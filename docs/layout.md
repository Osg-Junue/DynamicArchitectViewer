# How diagrams are laid out

`.dav` files have no coordinates. You describe what connects to what, and the layout follows. This guide explains what the layout does with what you write. The [exact rules](#exact-rules) are for contributors: writing a diagram needs none of them.

## The short version

- **The layout looks for short lines and a natural flow.** It arranges the diagram so that the lines are short, the flow runs from left to right or from top to bottom, and as little as possible crosses or stands in the way.
- **The steps say which way is forward.** `animate` statements, in the order of the steps, are the flow. A reply or a way back does not turn it round, and a `static` relation pulls less and does not lead it.
- **Groups decide what stays together.** Nested groups (such as Cloud ⊃ Region ⊃ VPC ⊃ AZ ⊃ Subnet) are laid out inside their own frames.
- **Switching steps never moves anything.** A node stays in the same place for the whole diagram: the steps decide where it stands once, for all of them.

The same file always produces the same layout.

To keep them short, the examples below omit most `node` declarations and show minimal `step` blocks.

## Following the arrows

A node stands after whatever leads to it in the flow: to its right, or below it where that keeps the lines shorter.

```dav
step "Request" {
  animate a --> b : "call"
  animate b --> c : "query"
}
```

```text
a ─── b ─── c
```

Nodes that stand at the same place in the flow are stacked in one column:

```dav
step "Fan out" {
  animate a --> b : "branch 1"
  animate a --> c : "branch 2" [parallel: true]
}
```

```text
a ─┬─ b
   └─ c
```

### Which way should an arrow point?

From the caller to what it calls, as the facts give it: `animate client --> api` says that `client` calls `api`, and puts `client` before `api`. Through a queue, a topic, or a stream, point the way messages travel: from the producer to whatever consumes them. Do not turn an arrow round just to move a node. For a request and its reply, use a single two-way arrow (`animate client <-> api`): the first node named is the caller. [Loops](#loops) explains how ways back are handled.

### Loops

When a connection leads back to a node that the steps before it already led away from, it closes a loop. Such a connection is a way back: it is drawn against the flow, and it does not set where its two ends stand. The connections written before it do.

```dav
step "Order" {
  animate a --> b : "1"
  animate b --> c : "2"
  animate c --> a : "done"
}
```

```text
a ─── b ─── c
 ╲_________╱
```

So the order of the steps decides where a loop starts: the node the steps reach first stands first. A request and its response between the same two nodes are one line, whichever is written first, and close no loop. A two-way arrow (`a <-> b` or `a <.> b`) counts in the direction it is written, unless earlier steps already lead from `b` to `a`: then it counts the other way. A `static` connection that would close a loop is laid out as if it led the other way. A self-loop (`a --> a`) moves nothing.

`dav check --detail` reports the connections that close a loop as `back-edge` notes.

## Groups

A `group` keeps its members together inside a frame, and is laid out inside it like a small diagram of its own.

```dav
group web { node lb }
group data { node db }
step "Read" {
  animate lb --> db : "SQL"
}
```

```text
┌ web ┐    ┌ data ┐
│ lb ─┼────┼─ db  │
└─────┘    └──────┘
```

- **Nested groups** (for example Cloud ⊃ Region ⊃ VPC ⊃ Availability Zones ⊃ Subnets) are laid out from the inside out: each group arranges the groups and nodes directly inside it.
- **A group written `like` another** (`group b like a`) is arranged inside exactly as the other group is, nested groups included, with an empty place where one of the two lacks a part the other has. It takes the `like` written between the other group's own subgroups with it, so `like` is written on the outermost copy only: inside a copy it is ignored with a warning. Sibling groups drawn alike by `like` (written `like` one another, `like` the same group, or `like` groups joined by likes, wherever those stand) stand one above the other in the order they are written, with the same outer size; in a copy, in the order of its original. They stand in a row only when every two of them are stages of a pipeline, one only following the other in the flow, in every copy of their parent as well; a copy that lacks one of the two asks nothing of them, and a group only built alike is no copy here.
- **Groups that are built exactly alike** (the same icons in the same nesting) are arranged alike inside without `like`. Where they stand at the same place in the flow, the layout also tries them one above the other, and keeps that picture if its drawn lines are no worse in any respect (short lines come first: a bend more is let pass where the lines get a tenth shorter).
- **A group or node shared by groups drawn alike** (two or more of them have lines with it, and it feeds none of them: a bus, a hub, shared services) is no stage of the flow. The layout also tries it between two of those groups, its nodes in one row or column beside the nodes they have lines with, and keeps that picture on the same terms.
- **A node written `[mount: border]`** stands on the border of its group, on the side its connections leave by.
- **A group can be an endpoint** of `static` or `animate`, for a connection of the whole group.

## Long and unconnected parts

- **A single line of nodes or zones that is too long for a screen** (2400 x 1500) is folded into rows, read like the lines of a text: from the end of one row to the start of the next. A diagram that branches is not folded.
- **A part with no connection to the rest** stands in a row below the diagram. Adding one moves nothing else.

## Recipes

| To | Do this |
| :--- | :--- |
| Have the main flow read forward | Write the normal forward `animate` flow in the earliest steps |
| Keep background, telemetry and replication lines from pulling the flow | Declare them with `static` (for example `static primary ..> replica` or `static vpc ..> cloudwatch`) |
| Keep related components together | Put them in a `group`, nesting groups to mirror real architectural boundaries |
| Show a gateway or endpoint on a group's border | Declare it inside the group with `[mount: border]`: the layout picks the side that faces its connections |
| Distinguish logical or HA boundaries (such as AZs) from strong boundaries (such as VPCs) | Add `[border: dashed]` on the `group` |
| Draw two groups alike, one above the other (even when one omits nodes) | Write `like <group_id>` after the identifier of the second `group` (for example `group osaka like tokyo "Osaka" { ... }`) |
| Connect an entire group to another endpoint without picking an arbitrary inner node | Use the group ID as an endpoint of `static` or `animate` (for example `static vpc ..> cloudwatch : "Flow Logs"` or `animate client --> ext_group`) |
| Reveal a node only in a later step without shifting the layout | Declare it with `[visible: false]`, then show it via `state` (or use it in that step's `animate` / `static`) |
| Widen the gap between two neighbouring nodes | Use a longer `static` label on the connection between them |

## Things that surprise people

**The layout is chosen as a whole.** One more connection, even one far away, can move nodes and zones to other places, because the arrangement with the shortest lines and the most natural flow is then another one. Descriptions, the labels of packets, `focus` and `state` move nothing. The name and `sub` of a node, the style of a line and the direction of a `static` one can move nodes, though seldom: arrangements are compared by the rails drawn for them, which keep clear of the names under the nodes and run together only with rails of their own style. A longer name of a group, or a longer label of a `static` connection, can widen what it belongs to.

**A hidden node still takes up space.** A node with `visible: false` is laid out like any other, so nothing shifts when a step reveals it.

**Both `animate` and `static` across all steps make the diagram, with different weights.** `animate` statements set the flow; ways back and `static` links (such as monitoring, secrets, audit logs) are drawn in the same picture without turning the flow round.

**Top-level zones follow the flow, not the order of their declarations.** The zone the steps enter first stands first.

**A self-loop reserves room above its node.** Enough headroom is kept above a node with a self-loop for the loop curve and its label.

**`mount: border` picks its side by itself.** You do not specify left, right, top or bottom: the node stands on the side that faces what it connects to.

**There is no syntax to pin a node.** This is deliberate. See [Design decisions](design-decisions.md).

**Lines run level and upright, keep clear of nodes, and avoid hugging borders.** A rail is made of straight stretches with rounded corners. It avoids running through unrelated nodes, zone titles, or tightly alongside group borders, and routes group-endpoint `static` and `animate` lines straight into the group's outer perimeter without entering the interior. Two stations 12 units or less off level are joined by one straight line.

## Exact rules

This section is for changing the layout code in [`layout/`](../apps/vscode/src/layout/index.ts). Rail routing lives downstream in `scene/route.ts` and `scene/rails.ts`, and is described under [Routing rails](#routing-rails).

### Inputs and outputs

| | |
| :--- | :--- |
| Uses | `node` and `group` declarations (including `mount`, `like`, `icon`, `visible` and nesting), the labels of groups, and all `animate` / `static` statements across `steps` (the order of the steps, the direction of each arrow, the labels of `static` connections, and self-loops) |
| Ignores | Pure annotation steps (`desc`, `focus`, `state`), the labels, descriptions and code of animations, the `label`, `sub` and `badge` of nodes, and display-only styling (`color`, `border`) |
| Returns | A plain, JSON-serializable rectangle for each node and group (`Layout`) |
| Exported HTML | Embeds the `Layout` computed at export, so later changes to the layout do not alter already-exported files |

### The placement

`computeLayout` (`layout/index.ts`) calls `computeFlowLayout` (`layout/flow2d.ts`). It is written from one sentence: short lines, a natural flow (left to right, top to bottom; responses may run the other way), and no cluttered complexity. Its parts are in `layout/flow/`: the lines and boxes (`model.ts`), which groups are drawn alike and which of them leads (`alike.ts`, on the classes of `layout/likeGroups.ts`), the search and the coordinates (`engine.ts`, with `networkSimplex.ts` and `order.ts`), the comparison of two pictures (`judge.ts`), the swaps at the end (`polish.ts`) and the numbers it is tuned by (`params.ts`).

1. **The lines** (`buildModel`). Every pair of endpoints is one line. An `animate` line runs with the flow, in the direction of the first statement that joins the pair. One that leads back to where the lines before it already led from closes a loop: it is a way back, and takes no direction cost. A `static` line weighs 0.7 of a line of the flow and takes half of the direction costs; one that would close a loop is turned round.
2. **Boxes.** Every group is a box, and the diagram is the outermost box. The children of a box stand left of or above one another: a box of groups holds two orders of its children (a sequence pair), and a box of nodes holds its nodes in ranks along the flow, as columns from left to right or as rows from top to bottom.
3. **The cost** of an arrangement (`Engine.cost`), counted on the boxes packed to the top left:

   | What | Cost |
   | :--- | :--- |
   | Length of a line | 1 per node pitch across (212), 1.5 per node pitch down (162), times the weight of the line |
   | A line of the flow that leads left | 8, and 3 per node pitch |
   | A line of the flow that leads up to a box standing above | 1.5, and 1 per node pitch |
   | A box where the flow changes between across and down | 1 |
   | A node in the straight (or once-bent) way of a line | 1, and 0.25 for each further one |
   | Two lines that cross, as straight lines | 0.5 |
   | Unused room inside a box | 0.06 per node-sized cell |
   | The size of the whole | 0.02 per node pitch |
   | A node on a border whose line has to run along that border, or round the group | 1.5, or 6 |
   | Two groups written `like` one another that do not stand one above the other in the order written | 1,000,000: a rule, a hundred times what the lines of a diagram of 130 nodes cost at most |
   | Two piles of such groups in one box that cannot both be columns (each has a group left of a group of the other, straight or round a ring of piles of the box) | 1,000,000 |
   | Two such groups that stand out of line with each other (a pile that stands as one column is packed as one, 4) | 1 per node pitch |

4. **The search.** Boxes are arranged from the inside out, in the order they are written; the box that holds a copy only after the copy's original, so that which of two boxes is written first changes nothing. A box of groups takes its children in the order of the flow and inserts each at the best places, keeping the 6 best partial arrangements; the arrangement in stages along the flow is tried as well. Then every child is taken out and put back where the whole diagram is best, in at most 2 rounds, together with the direction of each box of nodes and the side of each node on a border. A pile of groups written `like` that stands one above the other in the order written, and that no other pile of its box crosses, neither straight nor round a ring of piles (`Engine.leftRing`), is packed as the one column it is drawn as: each member, and every box inside it, at the places across of the first member (`Engine.tieColumns`), also in every box drawn like its parent; groups written `like` one another keep one another's room for loops, labels and lines between two of their children, so they are packed at one size.
5. **The coordinates** (`Engine.finish`). With the arrangement fixed, the positions minimise the total length of the lines exactly (network simplex), so that connected stations line up. A line between two boxes standing one above the other does not end to the left of its start, the lines of the flow first and the static ones after them, where that can hold. Each pile that stands as one column (4) is one variable across from the start (`Engine.columnRep`), and the rule about lines between stacked boxes is asked only where it can hold with that; were the rules across then to turn in a circle, the positions are worked out without the columns. Groups arranged alike are then given the same inside and the same size: each pair takes the inside of the box at the head of their leaders (`Engine.partsOf`), a pair with a group inside a group of another pair, or inside the box whose inside that pair takes, before that pair, and no tie loosens one made before; the frames of other twins line up where they can. A copy takes the places of its original, so the original keeps every rule the inside of a copy asks (the room of a line, a loop, a label or a name, also of a copy of a copy, also by way of twins), and the lines inside a copy pull on the original's places as its own lines do. For groups written `like`, the rule about lines between stacked boxes gives way where the places the copy takes keep it from holding: a line inside the two, and where a line between a part of them and a box outside cannot hold with the rest, first the lines that touch the two, then those that touch a group set in line with them before. Rules that then turn in a circle no longer than 0, as the parts of a group set at fixed places make, are solved exactly. Whatever the rules above, the finished rectangles are then checked: each pair written `like` at one size with every part of the copy where its counterpart stands in the original, and each pair to stand one above the other in one column; each pair that fails is counted (10), and a group drawn with no size fails.
6. **Folding.** The diagram is laid out without folding first. Only if that picture is larger than the screen (2400 x 1500) and some box holds a single line of children too long for it, the diagram is laid out again with such lines folded into the number of rows that reads best, and the picture that fits better is taken, unless it breaks the rule of groups written `like` more often (10). A box that takes its arrangement from the box folded is folded with it, so the number of rows is judged with the groups written `like` in such a box counted (`Engine.foldToFit`). A folded box keeps the width it was folded to in the coordinates (5), whatever its lines would gain by drawing the rows apart, and in a folded line of nodes the line turning from the end of a row to the start of the next does not draw the rows apart: they start together.
7. **Copies.** Sibling groups built alike that stand at the same stage of the flow, or get lines from the same sibling, are copies. Where a diagram has copies not written `like`, a second picture is made from the first arrangement with the copies one above the other in the order they are written. The rails of both pictures are drawn (`measureRoutedRails`), and the second is taken only if it has no more crossings or bends (one bend more is let pass for each tenth its rails are shorter by, and one for each crossing fewer: short lines come first, and a crossing weighs more than a bend), is no longer (1%), leads the flow no further left or up (one node pitch, or a tenth), is no larger against the screen (a tenth), crosses no more bundles of lines counted with the crossings (a hundredth), and is better in crossings, bends or length.
8. **Shared boxes.** A sibling that two or more groups drawn alike (written `like`, or copies) have lines with, and from which no line of the flow leads into them, is shared by them. For each such box, the two with the most lines at most, another picture is made from the first arrangement: the box stands between two of the groups (above one and below another, or right of one and left of another), a box of nodes has them in one rank, ordered by where their lines lead each time it is tried at a place (`Engine.fitOrder`), and the lines between the box and the groups carry no cost of direction and no rule about their ends. Each picture is compared with the best one so far on its drawn rails, as in 7.
9. **The longest line.** The search moves one child at a time (4), so a line from a small box to a node deep inside a large one can stay long where it would only get short with the small box on the near side of the large one and the boxes inside that one turned towards it: no single move pays for that. So the longest line between two children of a box laid out freely is also tried shorter (`Engine.reachLines`), from the first arrangement after one more round of 4: a line of the piece laid out; a line inside a copy is tried in the box at the head of its leaders, whose arrangement the copy takes whatever a pass does (`Engine.reindex`). The smaller of the two children stands on each side of the other in turn, at its best place there. Each box on the way down to the two ends of the line puts the child on that way at its best place, and the moves of 4 run once over those boxes while the small one is held where it stands, and once more where the whole then costs less. The arrangement that costs least, where it costs less than the first, is kept; every box then settles round it once more, and the picture is compared with the best one so far on its drawn rails, as in 7.
10. **Groups written `like`.** The rule that they stand one above the other changes where the search ends for the whole diagram. So a diagram with such groups is laid out twice: with the rule from the start, and for its lines alone first with the rule applied to that arrangement (7 and 8 for each, 9 for the first). The second picture is taken where it compares better, as in 7. The rule comes before the lines, and the search alone does not keep it everywhere. In a box of eight or more children the moves of 4 do not try every place, so with many such groups in one box the search can end with one of them beside the others, or with two the wrong way round. In the picture laid out with the rule from the start, each such group that the search left so is stood directly below the lowest of those it is to stand below, in the order they are written (`Engine.stackLike`), and the moves of 4 run once more; a pile that then still stands out of order, or crosses another pile of its box, straight or round a ring, is made one run of the box in the order written (`Engine.stackRuns`), and the moves run once more again. The arrangement found for the lines alone stays as the search leaves it. In every comparison of 7 to 10, a picture that breaks the rule more often (a pair of such groups that does not stand one above the other, two piles of one box that cannot both be columns, a pair whose rectangles 5 found not in one column or not the same) is never taken, and one that breaks it less often always is, whatever their lines. A picture that breaks it may still be the one taken, where no picture tried breaks it less often: the count then says so.
11. **The order inside a group.** The order of the nodes of a box is chosen on straight lines between their stations (4), which do not show how the drawn rails turn and run together on one trunk. So, at the end, two nodes of one group and size whose rails cross each other are swapped: in groups drawn alike, the nodes that stand for them as well, or the empty places that do; never a node on a border, a node of a group that follows another, or a node with a line to a node hidden in the overview, whose lines show only in steps. No swap puts the end of a line of the flow, or of a static line, in a column to the left of its start, where the line would point back against the flow; an end above its start is let be, as the line runs up and on to the right. Each swap is glanced at first, the pairs whose rails cross most often first: only the rails at the nodes that move are routed again, every other rail keeps its route in the picture routed in full (`routeEdgesKeeping`), and the glance is held against that picture. The swaps that promise most (4 for each crossing, 2 for each crossing of rails that share a station, 1 for each bend, a tenth for the length), those that show no more crossings and no more bends first, are routed in full and kept where they compare better as in 7 (a crossing fewer lets no bend more pass here), the flow and the static lines lead no further left or up in all, and no face of a node gets its rail ends closer than two rail widths. All this takes at most the work of routing the diagram 4 times (`polish`), in at most 2 rounds; glances take at most 6 tenths of it.
12. **Pieces.** Top-level parts joined by lines form a piece. The first piece with lines between its parts is the diagram; every other piece is laid out on its own and put in rows below it.

The layout of a diagram is remembered by everything it depends on (`layoutKey`), the style and direction of its lines included. Of the name and `sub` of a node it holds only the width of the box under the node's station that the rails keep clear of (`nodeLabelBoxWidth`): a rename that leaves that box as wide, as most keystrokes do, keeps the layout. The preview works a layout it does not know out in a background worker (`pendingLayout`, `planLayout`, `adoptLayout`; `editor/zonePlanner.ts`), and diagrams with fewer than 8 nodes at once. Meanwhile a diagram that differs from the last one only in those widths, styles and directions, such as after a node is renamed beyond its box, is drawn on the last layout (`provisionalLayout`), which places all of it, and drawn again if its own layout places anything elsewhere.

### Routing rails

Rails are routed after layout by `routeEdges` in `scene/route.ts` once per arrangement: a rail keeps its course from step to step. Self-loops stay curves at the upper right of their station; a group's loop goes round a corner of its frame, the upper right first: the first where the loop and its longest label have room inside the frame of its parent, clear of other zones, nodes, zone names and the loops of groups placed before it and their labels, and the label lies across no frame round the group; where no corner has that room inside the frame of the parent, the first where they keep clear of the rest with the label or the loop outside that frame, the loop inside first. Where the label has room at no corner, the loop goes round the first corner with room for it alone, inside the frame of its parent, then outside it. Other rails keep off the label of a loop where the loop writes it: on a node, its longest label written with `static`; on a group, the label its corner was chosen for, one written with `animate` too.

1. **The grid** (`scene/routeGrid.ts`). Routes run on lines through station centers (plus off-center vertical ports when a zone label sits overhead), `8` units beside station areas, `12` units beside wider label blocks, `12` units inside and outside every zone border, midpoint tracks centered between nested group borders, all four sides of every wall, and interior tracks across wide gaps (`36+` units). Group-endpoint `static` and `animate` connections open border doors around all four outer edges of the endpoint group (excluding its title wall) so routes meet the border perpendicularly without entering the group's interior.
2. **Shortest reach first with rip-up & reroute** (`scene/routeSearch.ts`, `scene/route.ts`). A* finds the cheapest grid path per edge (using an admissible rectangle-distance heuristic for group-border endpoints), followed by up to two rip-up-and-reroute passes on winding or crossing routes:

   | Cost | Amount |
   | :--- | :--- |
   | Length | 1 per unit |
   | Turns (1st / 2nd / 3rd+) | 40 / 52 / 115 |
   | Crossing an unrelated route | 160 |
   | Crossing a route sharing one endpoint | 40 (120 when a rail is routed again); 0 between the same pair |
   | Turning at a crossing where an unrelated route turns, unless one corner lies inside the other | 160 |
   | Length inside a foreign zone or outside shared LCA container | 4 per unit (`THROUGH`) |
   | Hugging a zone border (`< 5` units clearance) | `2.5` per unit (`ALONG_BORDER`) |
   | Shared stretch | 6–25% per shared-endpoint route; 35–65% per unrelated route |
   | Port load balancing (`> 5` rails on one face; a rail that joins a trunk already on the face rides free, unless the face also carries rails of the other direction) | `+80` / `+150` (`PORT_CROWD_COSTS`) |
   | Leaving downward or reaching from below | 30 |
   | Top port of a self-loop node | 40 |
   | Turning within 18 units of endpoint outline/labels | 180 |
   | Off-center port | 2 per unit |

   When both endpoints share an enclosing container (their lowest common ancestor group, LCA), `edge.home` is restricted to zones within that LCA and `contained: true` applies the same `THROUGH = 4` surcharge to stretches leaving the LCA into an outer ancestor or open canvas, keeping intra-group routes inside their shared boundary whenever space permits.

3. **Shared trunks & side by side** (`scene/routeSpread.ts`, `scene/build.ts`). Same-style rails sharing a hub endpoint and matching arrowhead presence at that hub (Mermaid/ELK arrow-at-hub rule: unidirectional outgoing `out:H`, incoming or bidirectional `in:H`, suppressed when a multi-step connection flips arrow presence at `H`) bundle onto a single deduplicated trunk path and shared arrowhead. A rail that runs straight from one hub to another belongs to the trunk at each of them: of `A --> X`, `A --> Y`, `B --> X` and `B --> Y`, each target gets one arrowhead. Rails are not put on one track where that would read as a connection that is not drawn: a rail joins a trunk only `18` units or more after the place where a rail it may not share a track with has left it, and only where each rail that came onto the trunk before it has the same source or the same target, or is drawn as leading to the target of the rail that joins. Distinct rails sharing a track pack into non-overlapping intervals spaced up to `7` units apart (expanding to `PORT_ARROW_GAP = 9` on faces with crowded arrowheads, and `BOTTOM_PORT_GAP = 10` across `76..96` units on bottom ports), clamped clear of every adjacent node's `area` and wide `labelArea` and at least `BORDER_KEEP_OUT = 5` units away from parallel zone borders whenever space permits. Two rails drawn alike (both solid or both dashed) that may not share a track and still run side by side less than `14` units apart along `300` units or more, or along any length with their corners meeting at both ends of it (such as the two lines that cross where two sources each lead to the same two targets, which read as one closed loop; at one end the two then share a track, where every way along it is a connection that is drawn), are then moved apart, towards `40` units, as far as there is room: no nearer to a node than `8` units, to a zone border than `12` or to a wall than `6`, no nearer than `7` to another rail beside them (`40` to one beside them as long, or meeting them so), no leg shorter than `18` units (`24` where it ends in an arrowhead), no leg lengthened to run beside another rail drawn alike less than `14` units away along more than `20` where the line it lies on did not before, no crossing made or undone, and at most `42` units outside the drawing. A rail that meets a node on that line stays where it is (unless both do and they cross there, below), and a move that would leave the two less than `20` apart is not made. A zone's border does not stop a rail one of whose legs enters that zone anyway, towards an end of its connection that the zone holds, where the zone holds the rail's whole run: the rail may move into it, `12` units or more inside its border, and its other leg then crosses the border instead. It does so only where staying out of the zone would leave the two nearer together. Between two zones side by side the layout mostly leaves `32` units (`gapBox`), which hold no two rails `40` apart: so the two lines that cross there, each leading into one of the two zones, are set apart, and so are long double lines along such a gap. Two rails drawn alike that both meet nodes on their line and run beside each other staggered, each leaving the run they share at one end while the other goes on into its node, whether they cross there or not (such as the two lines that cross where two sources each lead to the same two targets standing one above the other, or two arrowheads a few units apart on one node), are moved apart as well, under the same rules, as far as their ends may slide: the router meets a station only on the lines through its middle, so the two came out a few units apart around it and read as two hooks. Their ends slide along the faces of their stations, at most `10` units off the middle (on a zone's border, off the line the router met it on, and `12` clear of the zone's ends), and keep `14` units, an arrowhead's width, from every other end on that station.
4. **The ends & orthogonal crossings.** A route stops `2` units outside its station outline or target group border. One leaving a node downward starts below the node's labels. Where unrelated orthogonal rails cross strictly in their interior, `scene/build.ts` cuts a clean pass-under path gap (`±6` units, merged across adjacent parallel tracks) in the lower-priority rail—keeping colored static rails continuous over neutral rails, solid over dashed, and horizontal over vertical—while leaving T-junctions, rounded corners, arrowheads, and active `.dav-flow` overlays unbroken.

**Edge labels** (`placeLabels` in `scene/rails.ts`) are placed on the longest clear stretch of each rail, avoiding stations, node labels, zone titles, rails, numbered stop midpoints, other labels, and group border lines (`+40` penalty). Where no stretch is clear, a label takes the place that covers least: its letters lie over what is drawn of a station, a node's labels, a zone title, a badge, an arrowhead or another label only where every place does, and cross any number of rails and border lines first; the room kept round those weighs no more than a few rails. In the overview, edge labels are hidden by default and rendered only when requested (`dav export --still --labels`, which picks each endpoint pair's first non-empty label across steps, checking `animate` before `static` within each step).

### Invariants

| Invariant | Verification |
| :--- | :--- |
| Deterministic pure function `layout = f(doc)` with zero randomness | `layout/__tests__/layout.test.ts`, `e2eLayout.test.ts` |
| No node overlaps another, every group holds its members, and no two sibling groups overlap | `layout/__tests__/layout.test.ts`, `nestedCloud.test.ts`, `e2eLayout.test.ts` |
| Nothing connected moves when an unconnected part is added or changed | `layout/__tests__/e2eLayout.test.ts` |
| Groups written `like` are arranged alike and stand one above the other in the order written | `layout/__tests__/flow2d.test.ts` |
| Two nodes of one group trade places where the drawn lines are better for it | `scene/__tests__/polish.test.ts` |
| Trading places never turns a line of the flow, or a static line, to point left | `scene/__tests__/polish.test.ts` |
| A group shared by groups drawn alike stands between them where its drawn lines are no worse | `scene/__tests__/sharedBetween.test.ts` |
| A small box at the end of the longest line is tried on each side of the other, the boxes inside following, and taken where its drawn lines compare better; a crossing fewer lets a bend more pass | `scene/__tests__/reachLines.test.ts` |
| A node on a border stands on the side that faces what it connects to | `exporter/__tests__/phase3Features.test.ts` |
| No border hugging, crowded arrowheads, or text cuts | `scene/__tests__/routeBorderAndPorts.test.ts` |
| Readability budgets of the overview across all examples and large fixtures | `scene/__tests__/quality.test.ts` |
| No drawing says a connection that is not written: rails drawn on one line lead only where a connection is written | `scene/__tests__/readings.test.ts` |
