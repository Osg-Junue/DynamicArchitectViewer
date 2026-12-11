# Design decisions

Why the language is as it is, and why some obvious features are not here. Please read this before proposing one of them.

## The core principle

> **Define systems in text that is easy for AI to write and understand; transform them into animations that are easy for humans to read and follow.**

DynamicArchitectViewer is a translator between two audiences:

- **Authoring side (AI agents and engineers):** writes the true structure of a system (`group`, `node`) and what happens in each step (`step`, `animate`, `static`, `state`). No layout tricks, no hidden workarounds, no spatial debugging.
- **Viewing side (human readers):** receives a stable architectural map (the overview) and step-by-step animated flows, laid out as the system's mental model has it.

## Features that are deliberately absent

### No manual positions

There is no syntax to place or pin a node, or to give coordinates. Hand-placed coordinates make every addition a manual layout job and bury the real change in the diff. The layout follows the groups and the order of the steps, as described in [How the layout works](../layout/README.md), so writing them as the facts are is what shapes it. Instead of having authors fake positions through tricks with connections, the layout reads the direction of the flow directly from the `group` structure and the order of the steps.

### No branching scenarios

Normal, failure, retry and recovery paths remain one linear sequence of steps, so that the whole timeline stays visible at a glance and every step stays self-contained. A `scenario` attribute on `step`, with a selector for normal and failure paths, was built and tried in the preview. It was declined for three reasons:

- **Plain steps already work.** "Normal flow, failure, retry, recovery" reads well as one sequence of steps, as in `examples/01-infra-ha-failover.dav` and `examples/05-sequence-payment-retry.dav`. Every step shows its own state, and `badge: ""` and `color: none` clear a declared badge or color for one step.
- **Paths get hidden.** The timeline shows every step at a glance. A selector would hide the other paths.
- **Files get harder to follow.** With steps from several scenarios in one file, it is harder to see which ones each `state` applies to. Scenarios also rarely rejoin cleanly: a success and a failure usually end differently.

### No lifeline sequence view

Participants stay arranged in their architectural zones rather than flattened into a single row of lifelines. Drawing participants in a row with messages stacked below was compared in the preview. It was declined because:

- **Time would be shown twice.** Static tools stack messages vertically because their diagrams cannot move. Here, `step` and `animate` already carry time, so no second vertical axis is needed.
- **Structure would be lost.** A single row drops the groups and arrangement that give the diagram its meaning, and state changes end up far from the messages that cause them.
- **It needs a second renderer**, against the [one-renderer principle](architecture.md#principles).

For sequence-style flows, write steps of `animate`, and use `icon` on a packet to show what it carries.

### No vendor logos in the built-in icons

The built-in icons describe roles, such as `database`, `queue` or `external`. Adding product logos would make the list open-ended, and a logo says less than a role plus a `sub` label such as `"Aurora Writer"` or `"Kafka"`.

## Why `.dav` v2 changed the language

### No header declaration

In v1, every file began with a mandatory `dav 1` header. Because `.dav` files already identify their format by extension, and `2.0.0` replaces v1 cleanly without carrying a parser for both versions, v2 removes the `dav <version>` header: files begin directly with `title`, `group`, `node` or `step`.

### No top-level edges

In `dav 1`, authors had to declare every connection twice: once as a static top-level edge (`api --> db`), and again inside `step` (`animate api --> db`). Worse, top-level edges did double duty as both structural links and layout constraints, and v1's separate graph of edges caused layout and cycle bugs. Authors were pushed into tricks such as:

- pre-declaring future failure edges with `[id: e_failover, visible: false]` and toggling them via `state`,
- rewriting one-way callbacks or subscriptions as `<->` with the left-hand node first to avoid backward layout pushes,
- reordering node and edge declarations to control which edge a depth-first search discarded as a cycle back-edge.

In `dav 2`, top-level edges are removed. Connections live inside `step`: `animate` for moving traffic, `static` for non-moving links such as replication or monitoring. The overview joins the connections of all steps into one clean map.

### Self-contained steps (no `state` carry-over)

In `dav 1`, `state` accumulated across steps, forcing authors to track earlier badges and colors in their heads and clear them by hand (`badge: ""`, `color: none`) in later steps.

In `dav 2`, every statement inside a `step` (`desc`, `focus`, `state`, `animate`, `static`) applies to that step alone. Reordering, inserting or deleting a step never leaves stale badges or colors behind.

### Dynamic diagrams only (`step` required)

Static architecture-only `.dav` files (with zero steps) pushed the layout engine to optimize a dense static graph first, at the expense of step playback and authoring simplicity. `dav 2` requires at least one `step`, and optimizes for a clear map paired with step-by-step animation.

### Unlabeled overview rails

Edge labels in the overview served two conflicting goals: short protocol labels on a crowded static graph widened the gaps between columns and collided with rails, while `animate` messages described concrete events (`POST /orders`, `503 Unavailable`).

In `dav 2`, the overview draws the connection rails only, merged across directions and styled solid or dashed. Specific labels and descriptions appear in each step. A still export can draw one representative label for each connection on request (`dav export --still --labels`).
