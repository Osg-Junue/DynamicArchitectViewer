# How diagrams are laid out

`.dav` files have no coordinates. You write what the system is made of and what happens in it, and dav decides where everything stands. This page explains how it decides, and what the picture shows for what you write. Every picture on it is drawn by dav from the `.dav` text shown with it or linked beside it (the sources are in [`figures/`](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/)). [The exact rules](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/rules.md) are for contributors: writing a diagram needs none of them.

## The goal

**Short lines, a natural flow, and no cluttered complexity.**

A natural flow runs from left to right and from top to bottom. A response, a retry or another way back may run the other way.

The arrow says which it is. `-->` moves the work on, and is held to that: its end stands to the right of its start, below it on either side, or above it and further right: never level with it to the left, nor straight above or above to the left. `<--` is a response and runs back. `<->` is a request and its answer in one, and may run either way. [Which way an arrow points](#which-way-an-arrow-points) says more.

The layout is written from this one sentence. It does not place by rules such as "this kind of zone goes in a band above": it looks for the arrangement in which the sentence holds best, and the same sentence judges every diagram, small or large. What it counts for each part of the sentence:

| In the sentence | What the layout counts |
| :--- | :--- |
| Short lines | The length of every line, from end to end; a step down costs more than a step across, as it takes more of the screen |
| A natural flow | Lines written `-->` that lead to the left without leading down, or straight up: more than short lines are worth. Those that lead up to the right, or down to the left, cost a little. A line that closes a loop is not counted |
| No cluttered complexity | Lines that cross, nodes that stand in the way of a line, boxes where the flow turns between across and down, room left unused, and the size of the whole |

A line of the flow mostly joins neighbours, so it is judged as a straight line. A way back leads past everything between its two ends and is drawn round it, so it is judged that way: straight, over what stands between, or under it, whichever crosses and meets the least.

A few things hold whatever the lines say:

- **A fixed stage.** Nodes and groups never move between steps, so the reader's map holds while the focus shifts.
- **Groups hold their members.** No node stands in a group it does not belong to, and no two sibling groups overlap.
- **Groups written `like` are drawn alike,** as [Zones that are alike](#zones-that-are-alike-group-b-like-a) says.
- **The same file gives the same layout.** There is nothing random in it.

## What you write, what dav draws

```dav
title "Placing an order"

node user "Customer" [icon: user]
node web "Web shop" [icon: browser]
node api "Order API" [icon: api]
node db "Orders" [icon: database]
node pay "Payments" [icon: payment]

step "Place an order" {
  animate user --> web : "Checkout"
  animate web --> api : "POST /orders"
  animate api --> db : "INSERT order"
}

step "Charge the card" {
  animate api --> pay : "Charge"
}
```

*Figure: Customer, Web shop, Order API and Orders in one row from left to right; Payments below Order API*

Nothing in the text says where a node goes. The steps say that the customer calls the web shop, which calls the order API, which writes the order and then charges the card. So the nodes stand in that order from left to right, each after the node that leads to it. Orders and Payments both follow the order API: they stand at the same place in the flow, one above the other in one column. The overview has no labels on its lines; the labels show in the steps that play them.

## The steps say which way is forward

`animate` statements, in the order of the steps, are the flow. A node stands after whatever leads to it in the flow: to its right, or below it where the whole diagram then costs less, or further right and above. In a group that holds only nodes, and in a diagram without zones, nodes that stand at the same place in the flow stand in one column, or in one row where the group runs down; where nothing else decides, in the order lines first reach them. In such a group, nodes that no line reaches stand in its first column or row, after the others there, in the order they are declared.

```dav
title "One event, three consumers"

node orders "Order service" [icon: api]
node topic "order.placed" [icon: event]
node mail "Mailer" [icon: mail]
node stock "Stock" [icon: warehouse]
node points "Points" [icon: function]

step "Order placed" {
  animate orders --> topic : "Publish"
  animate topic --> mail : "Deliver"
  animate topic --> stock : "Deliver" [parallel: true]
  animate topic --> points : "Deliver" [parallel: true]
}
```

*Figure: Order service, then the topic, then a column of Mailer, Stock and Points; the lines to Stock and Points leave the topic on one shared trunk*

### Which way an arrow points

The arrow points the way the packet goes, as the facts give it: `animate client --> api` says that a packet goes from `client` to `api`, and puts `client` before `api`. Through a queue, a topic or a stream, that is the way messages travel: from the producer to whatever consumes them. The layout keeps to it wherever it finds an arrangement that does. Where zones of a large diagram send work to each other both ways, a connection or two can still lead back.

A two-way arrow (`animate client <-> api`, or `<.>`) sends a packet to the second node and back. It may be drawn either way, whichever makes the better picture; where the other connections leave the order of its two nodes open, the first one named stands first. Where a `-->` joins the same two in another statement (`animate registry --> deployer` in one step and, in a later one, the pull `animate deployer <-> registry`), the two are one line with an arrowhead at both ends, which may still be drawn either way; the `-->` keeps its place in the order of the work all the same, so a connection written after it that leads from the deployer back to the start is a way back, and does not set the deployer first.

A response arrow (`animate client <-- api`, or `<..`) is a message the second node sends back to the first: an answer, a result, a callback. Its packet goes from `api` to `client`, and it is always a way back, drawn against the flow. The connections that move the work on (`-->`) decide first what stands before what, in the order of the steps, and the two-way ones (`<->`) after them. A response follows both: it never turns the work round, whichever step it is written in, and where the work does not set the order of its two ends, the node that asked, `client`, stands before the one that answers. This holds only for what is written `<--`: `-->` always moves the work on, whichever zone it leads to.

```dav
title "Two answers on their way back"

node client "Customer" [icon: user]
node gw "Gateway" [icon: gateway]
node orders "Orders" [icon: api]
node pay "Payments" [icon: payment]
node bank "Bank" [icon: building]

step "Pay" {
  animate client --> gw : "Checkout"
  animate gw --> orders : "Place"
  animate orders --> pay : "Charge"
  animate pay --> bank : "Authorize"
}

step "Answers" {
  animate gw <-- bank : "Settled"
  animate client <-- pay : "Receipt"
}
```

*Figure: Customer, Gateway, Orders, Payments and Bank in one row; the answer of the bank runs back over the top to Gateway, the receipt underneath from Payments to Customer*

### Loops

An `animate` connection closes a loop when the lines of the flow before it already lead from its end to its start. Such a connection is a way back: it is drawn against the flow, and it does not set the order of its two ends: the connections written before it do. Its length still counts, as that of any line.

```dav
title "A job that is tried again"

node jobs "Jobs" [icon: queue]
node worker "Worker" [icon: function]
node failed "Failed jobs" [icon: storage]

step "Work" {
  animate jobs --> worker : "Deliver"
  animate worker --> failed : "Give up"
}

step "Retry" {
  animate failed --> jobs : "Put back"
}
```

So the order of the steps decides where a loop starts: the node the steps reach first stands first. The same three connections with the retry written as the first step ([source](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/loop-retry-first.dav)) start the loop at the failed jobs:

```dav
step "Retry" {
  animate failed --> jobs : "Put back"
}

step "Work" {
  animate jobs --> worker : "Deliver"
  animate worker --> failed : "Give up"
}
```

| Work written first | Retry written first |
| :---: | :---: |
| *Figure: Jobs, Worker and Failed jobs from left to right; the line from Failed jobs back to Jobs runs over the top* | *Figure: Failed jobs, Jobs and Worker from left to right; the line from Worker back to Failed jobs runs over the top* |

All statements that join the same two ends are one line, so a request and its response close no loop. Where any of them is a two-way `animate`, the line may run either way; where any other is `animate`, it counts as the first `-->` that joins the two; where all are `static`, as the first `static`. A two-way arrow closes no loop. A `-->` that joins the two of a two-way arrow is still read in its place among the lines of work, so that a line written after it that leads back to before its start closes a loop; not so a `-->` that would itself close a loop, nor one that only runs against the way the two are first joined, such as a push `api --> app` after the call `app <-> api`: that one runs back along the line of the call, as a second `-->` runs back along the first. A self-loop (`a --> a`) is no line of the flow: it sets no direction. A response written `<--` or `<..` closes no loop either way: the layout reads it as a way back without looking for one, so where a reply is written with its own arrow, which way it points does not depend on the order of the steps.

`dav check --detail` reports the connections between two nodes that close a loop as `back-edge` notes.

### Connections that no packet travels: `static`

A `static` connection is a relation, not a movement: replication, monitoring, logs, secrets. It pulls its two ends together less than a line of the flow, and between two nodes it is held to the direction of its arrow as well, though less: it gives way where the flow needs the room. It still puts the node it leads to after the node it comes from, unless the flow, or a `static` connection before it, already leads the other way: then it is laid out turned round. Here no packet of the scenario travels to the logs, so the two connections to them are written `static`:

```dav
title "Logs written as static"

node user "Customer" [icon: user]
node web "Web shop" [icon: browser]
node api "Order API" [icon: api]
node db "Orders" [icon: database]
node logs "Logs" [icon: monitor]

step "Place an order" {
  animate user --> web : "Checkout"
  animate web --> api : "POST /orders"
  animate api --> db : "INSERT"
  static web ..> logs : "Access log"
  static api ..> logs : "App log"
}
```

Written as `animate` ([source](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/logs-animate.dav)), the same connections would say that packets travel them:

```dav
  animate web --> logs : "Access log"
  animate api --> logs : "App log" [parallel: true]
```

| Written as `static` | Written as `animate` |
| :---: | :---: |
| *Figure: The order flow in one straight row, with Logs below Order API, reached by two dashed lines (drawn as dots)* | *Figure: The same places; the two lines to Logs are solid, with arrows like those of the flow* |

The places are the same here, as there is room for both lines beside the order flow. In a fuller diagram the logs written as `static` make way first. And each picture shows what its file says: dots for a relation, a solid line for a movement.

## Zones keep what belongs together

A `group` is a zone: a frame round its members, laid out inside like a small diagram of its own. Nested groups (for example Cloud ⊃ Region ⊃ VPC ⊃ Availability Zones ⊃ Subnets) are laid out from the inside out: each group arranges the groups and nodes directly inside it.

```dav
title "Zones inside zones"

node user "Customer" [icon: user]

group cloud "Cloud" [icon: cloud] {
  group vpc "VPC" [icon: network] {
    node igw "Gateway" [icon: gateway, mount: border]
    group public "Public subnet" [border: dashed] {
      node lb "Load balancer" [icon: lb]
    }
    group private "Private subnet" [border: dashed] {
      node api "Order API" [icon: api]
      node db "Orders" [icon: database]
    }
  }
  node files "Files" [icon: storage]
}

step "Place an order" {
  animate user --> igw : "HTTPS"
  animate igw --> lb : "Forward"
  animate lb --> api : "POST /orders"
  animate api --> db : "INSERT"
  static api ..> files : "Invoices"
}
```

*Figure: The Cloud frame holds the VPC frame and Files; the VPC holds the public and private subnets side by side; the Gateway sits on the left border of the VPC, facing the Customer outside*

- **A node written `[mount: border]`** stands on the border of its group, on the side that gives the whole diagram the best layout: here the gateway faces the customer. You do not choose the side.
- **A group can be an endpoint** of `static` or `animate`, for a connection of the whole group, such as its logs. The line ends on the group's border.
- **Every zone is placed as a whole.** Zones follow the flow, not the order of their declarations: a zone stands after the zones whose lines lead into it.
- **What lines do not join stands apart.** Zones and nodes at the top level that no line joins to the diagram are laid out on their own, in rows below it; [the exact rules](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/rules.md#the-placement) give their order. Adding one with no line at all moves nothing in the diagram.

### Zones that are alike: `group b like a`

`group b like a` says that the group `b` is a copy of the group `a`, its original: a second availability zone, a standby region, another site of the same kind. Write it where that is so. The picture then draws the copy as its original is drawn.

```dav
title "Two availability zones"

node lb "Load balancer" [icon: lb]
node ext "Payment provider" [icon: external]

group az_a "Zone A" [border: dashed] {
  group pub_a "Public subnet" {
    node web_a "Web" [icon: server]
    node nat_a "NAT" [icon: nat]
  }
  group priv_a "Private subnet" {
    node app_a "App" [icon: container]
    node db_a "Primary" [icon: database]
  }
}

group az_c like az_a "Zone C" [border: dashed] {
  group pub_c "Public subnet" {
    node web_c "Web" [icon: server]
  }
  group priv_c "Private subnet" {
    node app_c "App" [icon: container]
    node db_c "Standby" [icon: database]
  }
}

step "Order" {
  animate lb --> web_a : "Route"
  animate lb --> web_c : "Route" [parallel: true]
  animate web_a --> app_a : "Call"
  animate web_c --> app_c : "Call" [parallel: true]
  animate app_a --> db_a : "Write"
  animate app_c --> db_a : "Write" [parallel: true]
  static db_a ..> db_c : "Replication"
}

step "Pay" {
  animate app_a --> nat_a : "Charge"
  animate app_c --> nat_a : "Charge" [parallel: true]
  animate nat_a --> ext : "Charge"
}
```

*Figure: Zone A above Zone C, frames of one size; in both, the public subnet stands above the private subnet, with Web, App and the database at the same places; Zone C has an empty place where Zone A has its NAT; the lines from Zone C's app run up the right side to Zone A, and the replication down to Zone C*

What the picture then holds to:

- **Arranged alike.** The copy takes the whole inside of its original, nested groups included: here both public subnets stand above their private subnets, with each part at the same place.
- **One above the other, in step.** Sibling groups joined by `like` stand one above the other in the order they are written, at one width. One with another of them below it keeps its full height, every empty place included, so that each stands in step with the next. The last ends where what it holds ends: it keeps no room for an empty place below all its parts. Here Zone C lacks the NAT beside its web server, in a row it has a part in, and so is as high as Zone A. They stand in a row instead only when every two of them are stages of a pipeline: one follows the other in the flow, and no other group or node beside them has a line into both, in every copy of their parent as well. One of a row, like a copy under another parent, has none of them below it, and ends where what it holds ends too.
- **Parts paired, and empty places.** Parts are paired by what they are (nodes by icon, a `mount: border` node only with another; subgroups by their contents), then by their connections, then by the order they are written. A part that only one of the two has leaves an empty place in the other: Zone C has no NAT, and keeps the place of Zone A's free.
- **A rule, before the lines.** Drawing the copy alike comes before short lines. Here the lines from Zone C's app run up the right side to Zone A, and the replication down it to Zone C.
- **Written on the outermost copy.** A copy takes the `like` written between the original's own subgroups with it. A `like` written inside a copy, one naming a group inside a copy (name the matching group of the original instead), one naming the group itself, an ancestor or a descendant, and one that would close a circle of likes are each ignored with the warning `invalid-like`; a group whose own `like` is ignored is no copy.

Written or not, sibling groups built exactly alike (two nodes or more, nodes of the same icons and `mount` in the same nesting; at the top level, only those that lines join) are drawn alike: the layout infers it, and [the comparison of whole pictures](#it-compares-whole-pictures) decides where they stand. Writing `like` states that the groups are alike, and makes the stacking, the width and the empty places a rule. Here Zone C lacks a part, so nothing but `like` says that the two are alike: the same file without it ([source](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/zones-apart.dav)), with

```dav
group az_c "Zone C" [border: dashed] {
```

draws each zone for its own lines:

*Figure: Zone C above, set to the right, with its two subnets side by side; Zone A below, with its private subnet above its public subnet; the frames differ in size and the nodes in place*

A group or node shared by groups drawn alike (two or more of them have lines with it, and it feeds none of them, such as a bus or shared services) is no stage of the flow. Its `static` connections and responses with them may lead either way, so it can stand between two of those groups.

## It compares whole pictures

The layout does not place nodes one at a time and leave each where it first fits. It looks for the arrangement in which the whole diagram costs least, by what [the goal](#the-goal) counts. It looks from several starts, as where a search ends depends on where it begins, and finishes the whole picture of each. In each, one part after another is then moved, a zone, a node or the side of a border a gateway stands on, as long as the picture promises to get better by it. In every picture the nodes stand in columns and rows that all zones share, like the cells of a table, so a line between two zones runs straight where its ends share a row or a column. The pictures are then drawn, rails and all, and compared on what a reader will see:

- **The lines**: how many cross, how many bends they make, how long they are, and how far any one of them runs beyond some four columns, as the eye loses a long line sooner than one that is crossed; how many run through a zone they have nothing to do with, and at how many nodes the flow turns. Lines gathered on one trunk are one line to the eye, and count as one as far as they run together.
- **The way it is read**: how many lines of work lead up, or against the way their box is read (a box is read from the left, or from the top where at least two more of its lines lead down than to the side: the screen is wide, and reading a box from the top turns the reader once), how many rows the work climbs above where it starts, how many lead to a zone that stands above the one they come from, how far the lines run to the left or up, and how many branches of a node, and starts of the work, stand out of the order the steps tell them in.
- **The shape**: in how many rows and columns the nodes stand, whether three or more branches of one node into one group stand in one row or one column, as a list, the one the work goes on by beside them if need be, whether groups built alike are drawn alike, how large the picture is against the screen, and how much room it takes, on both sides and at any size: of two pictures, the one that fills its rectangle is taken over one that leaves room empty for a crossing or two fewer.

Every one of these pictures goes on: its parts are moved once more as long as the drawn picture gets better by it, all this added up. Where no single move helps any more, a few parts at a time are set elsewhere at once and what stands around them is put in order again, many times over, and what comes of it is taken where it is drawn better. Of them all, the one that then asks least is taken: a picture that loses as it was arranged may read best once its parts are moved. Two rules come before that sum: a picture in which more groups written `like` stand apart than in another is never taken in its place, nor, where they are even in that, one in which more connections written `-->` lead to the left without leading down, or straight up. [The exact rules](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/rules.md) give the search, the pictures tried and what each thing counts.

Because the picture is chosen as a whole, one more connection can rearrange it. Add one line to the first diagram, the change stream of the orders that the payment service follows ([source](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/one-more-line.dav)):

```dav
step "Charge the card" {
  animate api --> pay : "Charge"
  animate db --> pay : "Change stream"
}
```

| Before | With the one line more |
| :---: | :---: |
| *Figure: Customer, Web shop, Order API and Orders in one row; Payments below Order API* | *Figure: Customer, Web shop, Order API, Orders and Payments in one row; the line from Order API to Payments runs over Orders* |

Payments now comes after Orders as well, so all five stand in one row, and the line from the API to the payments runs over the orders.

What the layout reads decides what can move nodes:

- **Nothing moves** for the title, the titles of steps, descriptions, `code`, the icons and colors of packets, `parallel`, `badge`, `visible`, `color`, `border`, `focus` and `state`, nor for a step of only those: the layout does not read them.
- **Nothing trades places, but room is made** for a name or `sub` of a node wider than the place every node has, for a longer name of a group, or an `icon` beside it, which can widen the group, and for a longer label of a connection, which can set its two ends further apart. Everything keeps its side of everything else, and what stands in one line stays in one line: the room is made for the whole column or row, across all zones, though only one node in it has the longer name. While you type, room is added a step at a time, not with every letter.
- **Nodes can move** for the groups and nodes, how they nest, their `mount`, `like` and the `icon` of a node (the nodes of a copy are paired by icon), and for the connections, which way each points, a two-way `animate` included, and the order they are written in.
- **Seldom, nodes move** for what changes only the lines drawn to compare pictures: the style of a line, as lines run together only with lines of their own style; a `static` connection made two-way; and a `screen` or `modal` icon, whose symbol is wider.

## A long line folds into rows

A box whose children stand in a single line too long for a screen (2200 x 1375) is folded into rows, read like the lines of a text: from the end of one row to the start of the next. The layout first lays the diagram out without folding, and folds only where that picture does not fit, the folded one fits better by more than it costs to read, and neither rule of [the comparison](#it-compares-whole-pictures) is broken more often in it.

```dav
title "From commit to production"

node commit "Commit" [icon: file]
node build "Build" [icon: pipeline]
node unit "Unit tests" [icon: logic]
node lint "Lint" [icon: search]
node pack "Package" [icon: container]
node scan "Scan" [icon: shield]
node sign "Sign" [icon: key]
node publish "Publish" [icon: registry]
node staging "Staging" [icon: server]
node smoke "Smoke tests" [icon: logic]
node e2e "E2E tests" [icon: browser]
node approve "Approve" [icon: user]
node canary "Canary" [icon: server]
node prod "Production" [icon: cloud]
node watch "Monitor" [icon: monitor]
node report "Report" [icon: file]

step "Release" {
  animate commit --> build : "Push"
  animate build --> unit : "Run"
  animate unit --> lint : "Run"
  animate lint --> pack : "Pass"
  animate pack --> scan : "Image"
  animate scan --> sign : "Clean"
  animate sign --> publish : "Signed"
  animate publish --> staging : "Deploy"
  animate staging --> smoke : "Test"
  animate smoke --> e2e : "Pass"
  animate e2e --> approve : "Ask"
  animate approve --> canary : "Go"
  animate canary --> prod : "Promote"
  animate prod --> watch : "Watch"
  animate watch --> report : "Sum up"
}
```

*Figure: Thirteen stages in two rows: Commit to Publish in the first, Staging to Monitor in the second; the line from Publish runs down and back to the start of the second row*

## How the lines are drawn

The lines ("rails") are routed after the layout, once for the whole diagram: a rail keeps its course from step to step. They run level and upright with rounded corners, keep clear of nodes, zone names and the labels under nodes, and avoid running tightly along a border.

A line takes the way that costs least among the other lines. Its length counts, and so does each turn, each line it crosses, and each zone it runs through that neither of its ends is in. A crossing weighs as much as a little over two columns of nodes, so a line goes that far out of its way to save one, and no further. Lines that run on one track are set apart, and a track holds only so many between the nodes, names and frames beside it, all along the way the lines run on it: a line led onto a full track counts as a crossing, as its lines would stand on a frame or against a node, and one more than the track holds at all as four, as lines nearer together than that read as one. So does the side of a node: its arrowheads stay on the station, and a line is led to another side rather than to one where the ends would stand nearer than half an arrowhead's width, or where an arrowhead and a line drawn alike that leaves beside it could not stand more than an arrowhead's width apart. The short lines are led first, as they have the least room to give way; then each line is led once more, now that all the others are there.

### Trunks and shared arrowheads

Lines of one style that share an end, and either all have an arrowhead there in every step or none has, may run together on one trunk from that end, with one arrowhead where they end in one: the deliveries to Stock and Points leave the topic [above](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/layout/figures/fan-out.svg) on one. A line with an arrowhead at both ends (`<->`) runs on none: two such lines on one trunk, or one with a line into the same end, would read as joined from one far end to the other. Here the two lines to Sign-in run on one trunk and end in one arrowhead:

```dav
title "Two clients, two doors"

group clients "Clients" {
  node web "Web" [icon: browser]
  node app "Mobile app" [icon: mobile]
}

group edge "Edge" {
  node door "Front door" [icon: cdn]
  node signin "Sign-in" [icon: auth]
  node shop "Shop" [icon: api]
  node users "Users" [icon: database]
}

step "Open" {
  animate web --> door : "Load page"
  animate app --> door : "Load data" [parallel: true]
  animate door --> shop : "Forward"
}

step "Sign in" {
  animate web --> signin : "Sign in"
  animate app --> signin : "Sign in" [parallel: true]
  animate signin --> users : "Look up"
}
```

*Figure: Web above Mobile app in the Clients zone, the Edge zone to the right of it; Web leads straight to Front door, and Mobile app straight to Sign-in; Web's line to Sign-in comes down onto Mobile app's, and the two run together and share one arrowhead; Mobile app's line to Front door leaves that row upward*

A line that runs straight from one such end to another belongs to the trunk at each of them. Lines never share a track where that would read as a connection that is not written. Lines that only meet end to end can still read so: two lines into one node that come onto their trunk from both sides make one straight line, and a third line on it reads as joined to the far end. Lines that do not even meet can too: a line into a node and the next one out of it, both turning off one straight line beside the node a few units apart, read as one line that passes the node. And two lines of one style that cross where no gap can be cut in either, in the corners of both or by an arrowhead, read as joined there, a reader going on from the one onto the other. So every drawing is read as it is drawn, gaps and rounded corners included, and a line that makes such a reading is led again, off that line; of two pictures, the one whose lines read as fewer connections that are not written is taken.

### Lines set apart

Two lines of one style that cannot share a track, and still run close side by side, read as one double line or as a tangle. So they are moved apart as far as there is room:

- **Ladders.** Two lines that turn off at both ends of the stretch where they run side by side read as one closed loop, such as the two lines that cross where two sources, one above the other, each lead to the same two targets. Where there is no room between two zones, one of them moves into a zone that it enters anyway.
- **Double lines.** Two lines that run side by side for a long way, such as two answers that both run back over the top.
- **Ends slid along a node.** Two lines that run into one side of a node, or leave it, a few units apart read as two hooks. Their ends slide a little along the side of the node, so that each arrowhead stands clear.
- **Arrowheads side by side.** A line that ends in an arrowhead stands an arrowhead's width from every other line on its side of the node: two or three arrowheads into one side do not lie over each other, and none lies against the line beside it. A line drawn alike that leaves the node beside an arrowhead stands further off, an arrowhead's width and a line's more, as within an arrowhead's width the two read as one line that passes the node; the side takes the room for it, up to the width of the station. A side with no room for that, such as one that four lines meet, is shared as evenly as before.
- **Off the shoulders.** A line that meets the top of a node far to one side and a line drawn alike that meets that side high up would cross right before the node, where no gap can be cut, and read as joined. The ends of one of the two sides then move along it, away from that shoulder, as far apart as they stood; where neither side has the room, they stay.
- **Off the frames.** A line that would lie on the border of a zone, as one that leaves a node standing on that border along it, or right beside the border for some way, is moved a little off it where there is room: on a frame, a line cannot be told from the frame. So are lines that run side by side, where all of them have that room. And no line is led along the border of a zone that is itself an end of a connection: it would run across the places where the zone's own lines begin.

### Crossing gaps

Where two lines cross, one passes under the other: it is cut by a small gap where the other crosses it, unless the gap would reach one of its corners, joins or arrowheads. Colored `static` lines stay whole over neutral ones, solid over dashed, and level over upright. A solid line that would be cut twice a short way apart would read as a dashed one: one of the two gaps is then cut in the line that crosses there, where that line is drawn alike and is not cut into dashes by it. The lit flow of a solid line in a step is never cut; that of a dashed line is cut with its line.

### Loops of a group, and labels

A self-loop on a node stays a curve at the upper right of its node, and the layout keeps room above the node for it. Its label is written above the loop, to the right of a line that runs into the top of the same node. A self-loop on a group goes round a corner of the group's frame, the upper right first, where the loop and its label keep clear of other zones, nodes and zone names.

```dav
title "A payment that retries"

node shop "Shop" [icon: browser]

group payment "Payment service" {
  node check "Check" [icon: shield]
  node charge "Charge" [icon: payment]
}

node bank "Bank" [icon: building]

step "Pay" {
  animate shop --> check : "Pay"
  animate check --> charge : "Approved"
  animate charge --> bank : "Capture"
}

step "Retry" {
  animate payment --> payment : "Retry in 5 s"
}
```

*Figure: Shop, then the Payment service frame holding Check and Charge, then Bank, in one row; the loop goes round the upper right corner of the frame with its label above it; each line has its label above its longest clear stretch*

This picture is drawn with labels (`dav export --still --labels`): the overview shows none by default. A label takes the longest clear stretch of its line, clear of nodes, their names, zone names, other lines and other labels. Where no stretch is clear, it takes the place that covers least.

## Nothing moves between steps

A node with `visible: false` has its place in the layout from the start, so nothing shifts when a step shows it. This picture plays both steps; the standby keeps its place below the primary, empty in the first step:

```dav
title "A standby that takes over"

node user "Customer" [icon: user]
node api "Order API" [icon: api]
node primary "Primary" [icon: database]
node standby "Standby" [icon: database, visible: false]

step "Normal" {
  animate user --> api : "POST /orders"
  animate api --> primary : "INSERT"
}

step "Failover" {
  state primary [color: red, badge: "DOWN"]
  animate user --> api : "POST /orders"
  animate api --> standby : "INSERT"
}
```

*Figure: An animation of two steps: the order goes to the primary database; then the primary is marked down, and the standby appears below it in its own place and takes the write; nothing else moves*

## What the layout does not do

- **No coordinates.** There is no syntax to place, pin or size a node, deliberately: see [Design decisions](https://github.com/Osg-Junue/DynamicArchitectViewer/blob/main/docs/design/design-decisions.md#no-manual-positions).
- **No settings.** No option of the extension or of `dav` changes the arrangement.
- **No second algorithm for large diagrams.** [Writing a large diagram](large-diagrams.md) says what the layout does with one.

## Writing what is true

The arrangement follows from what you write, and nothing in the language exists only to move a node. Write what is true of the system, and the picture shows it. Never reorder steps, or turn an arrow round, to move a node: the diagram would then say something that is not so.

| What is so | Write | What the picture shows |
| :--- | :--- | :--- |
| Things happen in an order | The steps in that order, each `animate` from the sender to the receiver | The flow reads forward, from left to right and from top to bottom; a way back may run the other way |
| A response: an answer, a result, a callback | `animate asker <-- answerer` (or `<..`), or `<->` when the answer follows the request at once | The response runs back to the node that asked, whatever the order of the steps |
| A connection that no packet travels: replication, monitoring, telemetry | `static` (for example `static primary ..> replica` or `static vpc ..> cloudwatch`) | The connection is drawn; it pulls less than a line of the flow, and still puts the node it leads to after the node it comes from |
| Components inside one real boundary: a cloud, a VPC, a subnet, a team | A `group`, nested as the boundaries nest | They stand together inside its frame |
| A node that a zone is entered or left through, such as a gateway | `[mount: border]` on the node, inside its group | It stands on the border of its group, on the side that gives the whole diagram the best layout |
| A group that is a copy of another: a second availability zone, a standby region | `like <group_id>` after its identifier (for example `group osaka like tokyo "Osaka" { ... }`) | The copy arranged inside as its original is, with an empty place in either for a part only the other has; sibling groups joined by `like` one above the other in the order written, at one width, unless they are stages of a pipeline; one with another of them below it at its full height, the last ending where what it holds ends |
| A connection of a whole group: its flow logs, an outside system | The group's ID as an end of `static` or `animate` (for example `static vpc ..> cloudwatch : "Flow Logs"`) | The line ends on the group's border |
| A node that appears only in a later step, such as a standby that takes over | `[visible: false]` on the node; in the step where it appears, `state <node> [visible: true]`, or the node as an end of an `animate` or `static` | It keeps its place from the start, so nothing shifts when it appears |

To read where things ended without a picture, run `dav check --detail --map`: [What the checker prints](checker.md#the-map) explains the lines.
