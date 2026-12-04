# Readability and layout principles (`dav 2`)

## What a good diagram is

**Short lines, a natural flow, and no cluttered complexity.**

A natural flow runs from left to right and from top to bottom. A response, a retry or another way back may run the other way.

The layout is written from this one sentence. It does not place by rules such as "this kind of zone goes in a band above": it looks for the arrangement in which the sentence holds best, and the same sentence judges every diagram, small or large.

## How the sentence is counted

| In the sentence | What the layout counts |
| :--- | :--- |
| Short lines | The length of every line, from station to station |
| A natural flow | Lines of the flow that lead to the left, or up to something standing above; a way back is not counted |
| No cluttered complexity | Lines that cross, nodes that stand in the way of a line, boxes where the flow changes between across and down, and room left unused |

What a line is comes from the steps alone, with no hints from the author:

- An `animate` line runs with the flow, in the direction of the first statement that joins its two ends.
- An `animate` line that leads back to where the lines before it already led from is a way back.
- A `static` line is a relation, not a movement: it weighs less than a line of the flow, and takes half of the costs of direction.

[How diagrams are laid out](../layout.md#exact-rules) gives the exact costs and how the arrangement is searched.

## What is kept whatever the lines say

- **A fixed stage.** Nodes and groups never move between steps, so the reader's map holds while the focus shifts.
- **Groups hold their members.** No node stands in a group it does not belong to, and no two sibling groups overlap.
- **Groups written `like` are drawn alike**, one above the other in the order they are written.
- **The same file gives the same layout.**

## How the result is checked

`scene/__tests__/quality.test.ts` holds, for every example and large fixture, what its drawn overview measures: the share of the flow that runs to the right or straight down, crossings and windings of the drawn rails, covered labels, and the proportion of the picture. A change to the layout that makes one of them worse fails there.
