# How diagrams are laid out

`.dav` files have no coordinates. You describe what connects to what, and the layout follows. This guide explains what the layout does with what you write. The [exact rules](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout.md#exact-rules) are for contributors: writing a diagram needs none of them.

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

**There is no syntax to pin a node.** This is deliberate. See [Design decisions](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/design-decisions.md).

**Lines run level and upright, keep clear of nodes, and avoid hugging borders.** A rail is made of straight stretches with rounded corners. It avoids running through unrelated nodes, zone titles, or tightly alongside group borders, and routes group-endpoint `static` and `animate` lines straight into the group's outer perimeter without entering the interior. Two stations 12 units or less off level are joined by one straight line.

