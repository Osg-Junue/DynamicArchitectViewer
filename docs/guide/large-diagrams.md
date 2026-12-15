# Writing a large diagram

A diagram of about 50 nodes or more, or one of 4 zones or more with connections between them, is laid out by the same rules as a small one. This page says what the layout does and does not do with a large diagram, and how to read where things ended.

## What the layout does, and what it does not

There is no syntax for positions. Groups keep nodes together, and the layout arranges them so that the lines are short and the flow of the steps runs to the right or downwards. Write the structure and the steps as they are, and read where things ended with `--map`.

| What is so | Write | What the layout does |
| :--- | :--- | :--- |
| Things happen in an order | The steps in the order things happen | The zones stand along the flow of the steps: a zone stands after the zones whose lines lead into it, to their right or below them. A connection that closes a loop, such as a reply, a retry or an alert, does not reorder them |
| A connection that no packet travels: monitoring, logging, replication | `static` | It pulls less than a connection a packet travels, and still puts the node it leads to after the node it comes from, unless the flow already leads the other way. A zone that only such connections reach stands beside the flow, often above or below it |
| A reply, or another way back | A response `a <-- b`, or a round trip `<->` | It may point left. That is expected: it reads as going back |
| A name, the technology behind it, and what a message does | A short label, the technology in `sub`, and what a message does in `desc` | A label has a fixed width: the label of a node takes two lines of about 20 Latin letters or 12 Japanese characters each |
| A system of more than about 100 nodes | Several diagrams, by area or by scenario | A canvas reads best with up to about 100 nodes. Past that, a reader loses the thread |

[How diagrams are laid out](../layout/README.md#writing-what-is-true) says what to write for the other facts, such as a copy of a zone, nested zones and a gateway on a zone's border, and what the picture shows.

The checker does not draw. Its lines describe the layout that the preview draws, in numbers and words: read `--detail` and `--map`. The user sees the diagram in VS Code, and `dav export` writes an SVG of it.

## Write it in rounds

1. Write the zones and the nodes, and the steps of the main scenario in the order it happens. They set where the zones stand. Run the checker with `--detail` and `--map`.
2. Read the map and the notes as [below](#read-what-the-checker-says).
3. Then add the other steps a few at a time, such as failures, retries and background links, and run the checker after each batch. The layout is chosen as a whole, so a new connection can move zones: a way back or a `static` connection moves them less than a new way forward. A file of a thousand lines can be too long to write in one reply, and an error is easier to find among a few new steps.

What moves nothing, and what can move nodes, is in [How diagrams are laid out](../layout/README.md#it-compares-whole-pictures).

## Choose the zones

- **Every zone is placed as a whole.** Give a zone to each boundary that matters: a network, a trust zone, a team, a deployment.
- **Nest the zones that belong together,** such as subnets in a VPC or accounts in an organization. Each zone is laid out inside its frame by the steps that run inside it.

## Write the connections

- **Write each `animate` from the node that sends to the node that receives,** in the order of the scenario. The first `animate` that joins two nodes decides how the layout reads the pair.
- **A reply goes back the same way:** a round trip `<->` when the reply follows at once, or a response `a <-- b` in a later phase. It may point left, and it does not move the zones.
- **Write a connection that no packet travels as `static`:** replication, monitoring, DNS, secrets. A group can be one end of a `static` or `animate`, for a connection of a whole zone, such as its logs or an external system boundary.
- **An arrow says who sends, and the steps say what happens first.** Write both as the facts give them, also where another way would place a zone better.

## Read what the checker says

`--detail` gives the layout in numbers, and notes; `--map` says where each zone and node ended. In a large diagram, read them in this order:

1. **The map.** Where a zone does not stand as [the table above](#what-the-layout-does-and-what-it-does-not) says, a connection may be written the wrong way round, or one may be missing.
2. **The notes `back-edge`.** Each names a loop: one connection of it points back and does not set where its ends stand. A way back that the scenario takes, such as a retry or a return to an earlier screen, closes one. [What the checker prints](../reference/checker.md#notes) says how to read the note.
3. **The crossings by zone.** A layout line counts the crossings by the zones that the two connections join, the most first. The layout has weighed them against the length of the lines, so read them to understand the picture, not to remove them.
   - Many between connections inside a zone and ones that leave it, such as `"GCP" × "GCP"–"External"`, mean that those run across the zone, from callers on its far side.
   - Many between connections of one kind, or inside one zone, belong to a dense part of the system. A step shows only its own part, so they matter less than they look.

**Stop** when no note names something written other than you mean.

## Write the steps

- **A step shows its own part.** `animate`, `static`, `state` and `focus` emphasize the nodes they name and dim the others, and a connection with a dimmed end is not drawn in the step. A dense overview reads better step by step, so a crossing in the overview matters less than one inside a step.
- **Keep a step to one path** where you can. A request that crosses the whole diagram reads as one path; packets in several places at once do not.
