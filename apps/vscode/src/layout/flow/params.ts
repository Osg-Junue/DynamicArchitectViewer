/** The numbers the layout is tuned by, and what a node and the four ways stand for. */
import { GROUP_PADDING, NODE_SIZE } from '../metrics';

export const NW = NODE_SIZE.width;
export const NH = NODE_SIZE.height;
export const CY = 50;
export const PAD = GROUP_PADDING;
/** How far in from the outer rule a side is drawn when nodes stand on it: through their stations. */
export const PIN_INSET = GROUP_PADDING + NODE_SIZE.width / 2;
/** From a corner of the frame to the middle of a node that stands on its top or bottom side. */
export const PIN_CORNER = 44;
/** From the end of a group's name to the middle of a node that stands on its top side. */
export const PIN_CLEAR = 32;

export interface FlowParams {
  gapFlowX: number;
  gapPeerY: number;
  gapFlowY: number;
  gapPeerX: number;
  gapBox: number;
  /** Cost of one step down, counted in steps to the right. */
  mu: number;
  leftFix: number;
  leftPer: number;
  upFix: number;
  upPer: number;
  /**
   * The rule of the arrows: a line written `-->` (`Edge.work`) leads to the right, down, or up on
   * its way to the right, never to the left nor straight up. 1 holds those lines to it: their ends
   * are packed so wherever the other rules let them, one that stands against it costs this much more
   * (`aheadFix`, and `aheadPer` for each pitch), and of two pictures the one that draws fewer lines
   * of the flow against it is taken. A line that leads up to the right costs `upFix` and `upPer`. A
   * round trip (`<->`) may run either way and costs nothing for it; a response runs back, and pays
   * for its direction as below (`staticDir`). 0: every line only pays for its direction.
   */
  ahead: number;
  aheadFix: number;
  aheadPer: number;
  /** How much of `aheadFix` and `aheadPer` a static line pays: no packet runs along it. */
  aheadStatic: number;
  /**
   * Where the rule of the arrows holds from the start, the search can end where it began. So the
   * diagram is also arranged with its directions only charged for, and the rule applied to that
   * arrangement (1), and again with a small charge in place of the rule (2). 0: never.
   */
  aheadLate: number;
  /**
   * The pictures of one diagram whose lines are drawn to choose between them, at most: those that
   * read best by an estimate on straight lines (`estimate`). Drawing takes most of the time.
   */
  drawMost: number;
  beam: number;
  hint: number;
  area: number;
  /** Cost of a box where the flow between it and its siblings changes between across and down. */
  mix: number;
  /** Cost of a node whose first line onward does not run straight to the right. */
  main: number;
  /**
   * How much of the direction costs a static line or a response takes. A response is drawn back to
   * the one who asked, who stands before the one who answers as far as the lines of the flow let it.
   */
  staticDir: number;
  /** Gap between two boxes joined by a line that ends at a box itself. */
  gapLinked: number;
  /** Weight, in the final coordinates, of the first line onward of a node (other lines of the flow weigh 300). */
  mainAlign: number;
  /** Cost of a line that has to run along the border its node stands on. */
  mountTurn: number;
  /** 1: a group of nodes with a line of the flow inside it is always laid left to right. */
  chainRows: number;
  /** Two nodes one above the other with no line between them keep the pitch of a row (1) or the wider gap (0). */
  tightRows: number;
  /** Cost of each node that stands in the straight way of a line. */
  block: number;
  /** Cost of unused room inside a box, per node-sized cell. */
  dead: number;
  /** Cost of two lines that cross (straight from station to station). */
  cross: number;
  /** Whether the arrangement in stages (columns, or rows, in the order of the flow) is also tried for a box of groups. */
  staged: number;
  /** A very wide strip, or a very tall picture, costs this much per unit of width-to-height beyond the limit. */
  strip: number;
  wide: number;
  tall: number;
  /**
   * The screen: a picture wider than fitW or taller than fitH has to be shrunk to be seen whole.
   * Where the picture does not fit, the layout is done again with boxes folded into rows, read
   * like the lines of a text, wherever that makes it fit better (fold; 0 never folds). A fold is
   * weighed against what it costs to read: each time over the screen counts as much as `fit`.
   */
  fitW: number;
  fitH: number;
  fold: number;
  fit: number;
  /** How much of the way back across a line to the start of the next row costs: the eye jumps there. */
  sweepLen: number;
  /**
   * A static line or a response between two boxes standing one above the other does not end to the
   * left of its start either, like a line of the flow: asked after the lines of the flow, and left
   * out where it cannot hold. 0 leaves both out of this, as the pictures were before the rule.
   */
  staticRule: number;
  /**
   * Sibling groups built the same way that stand at the same stage of the flow are copies of one
   * another. With them standing one after the other along the flow, the line to the second runs
   * over the first. So the diagram is also laid out with such groups one above the other (this
   * is what it costs there to leave two of them side by side; 0 never tries), and that picture
   * is taken where its drawn lines are no worse in any respect.
   */
  peerCost: number;
  /** 1: lay the diagram out with such groups one above the other, without comparing. */
  usePeers: number;
  /**
   * Sibling groups written `like` one another stand one above the other, in the order they are
   * written: the writer has said they are to be drawn alike, so this is a rule and is not
   * weighed against the lines (it costs this much to break it, a hundred times what the lines of
   * a diagram of 130 nodes cost at most, so that no change of the lines pays for it; at 1000 the
   * passes traded piles for lines on such diagrams). 0 treats them like groups found to be copies.
   */
  likeStack: number;
  /**
   * A rule changes where the search for an arrangement ends, for the whole diagram. So a diagram
   * with such groups is also arranged for its lines alone first, with the rule applied to that
   * arrangement, and that picture is taken where its drawn lines are no worse in any respect.
   * 0 never tries.
   */
  likeLate: number;
  /** 1 while the diagram is being arranged for its lines alone. */
  likeOff: number;
  /**
   * A box that two or more sibling groups drawn alike have lines with, and that feeds none of
   * them, is shared by them: it is no stage of the flow. So the diagram is also laid out with
   * such a box between two of the groups, its lines free of any direction (this is what it costs
   * in that picture to stand elsewhere; 0 never tries), once for each such box, and a picture is
   * taken where its drawn lines are no worse in any respect.
   */
  shared: number;
  /** Which shared box is being stood between its groups: its number, from 1. 0 for none. */
  useShared: number;
  /** How many shared boxes are tried at most. */
  sharedTries: number;
  /**
   * Where pictures are compared on their drawn lines, short lines come first: a picture may have
   * one bend more for each part of this size (a tenth) that its lines are shorter by. 0 lets no
   * bend pass.
   */
  bendFor: number;
  /**
   * 1: a line back (a response, or a line that closes a loop) is judged as a line drawn round what
   * stands between its ends (`Engine.roundabout`). On straight lines alone such a line looks short
   * where it is drawn long, and the rows it has to cross are not seen. The diagram is then also
   * laid out with those lines judged straight, like the others, and that picture is taken where
   * its drawn lines are no worse in any respect: short lines back are often straight. 0: they are
   * judged straight.
   */
  round: number;
  /**
   * What is not seen when two pictures are compared: this part more (a tenth) of the way the flow
   * leads against its natural direction, and of the size against the screen, and a tenth of it
   * (a hundredth) more of the crossings counted with the crossed bundles. 0: a node's pitch, a
   * twentieth and nothing, as it was.
   */
  unseen: number;
  /**
   * The order of the nodes inside a group is chosen on straight lines between their stations,
   * which do not show how the drawn rails turn and run together. At the end, two nodes of one
   * group whose rails cross each other are swapped and the lines drawn again; a swap is kept
   * where its lines are better and its flow leads no further against its natural way. The work
   * this may take, counted in full drawings of the diagram's lines. 0: never.
   */
  polish: number;
  /**
   * The longest lines are also tried shorter, with the boxes inside following (`reachLines`): how
   * many lines. The picture so found is compared with the others on its drawn lines. 0: never.
   */
  reach: number;
  /** In how many of the pictures that read best. */
  reachFrom: number;
  /** The rounds of the improvement passes at most, each time they run while lines are tried shorter. */
  reachRounds: number;
  /**
   * Rounds of post-search drawn-rail refinement on free-layout boxes whose drawn flow rails are
   * obstructed by a non-intermediate sibling, pinned out of alignment by a tight sibling
   * constraint, or forced backwards (`refineFree`). 0: never.
   */
  refineFree: number;
  wFlow: number;
  /** Weight of the length of a line back: a response, or a line that closes a loop. */
  wBack: number;
  wStatic: number;
  rounds: number;
  fullSearchKids: number;
}

export const DEFAULT_FLOW_PARAMS: FlowParams = {
  gapFlowX: 36,
  gapPeerY: 14,
  gapFlowY: 44,
  gapPeerX: 36,
  gapBox: 32,
  gapLinked: 64,
  mainAlign: 600,
  mountTurn: 1.5,
  chainRows: 0,
  tightRows: 1,
  main: 0,
  staticDir: 0.5,
  mu: 1.5,
  leftFix: 8,
  leftPer: 3,
  upFix: 1.5,
  upPer: 1,
  ahead: 1,
  aheadFix: 100,
  aheadPer: 5,
  aheadStatic: 0.2,
  aheadLate: 2,
  drawMost: 5,
  beam: 6,
  hint: 0.25,
  area: 0.02,
  mix: 1,
  block: 1,
  dead: 0.06,
  cross: 0.5,
  staged: 1,
  strip: 4,
  wide: 8,
  tall: 1.15,
  fitW: 2400,
  fitH: 1500,
  fold: 1,
  fit: 25,
  sweepLen: 0.1,
  staticRule: 1,
  peerCost: 12,
  usePeers: 0,
  likeStack: 1_000_000,
  likeLate: 1,
  likeOff: 0,
  shared: 1000,
  useShared: 0,
  sharedTries: 2,
  bendFor: 0.1,
  round: 1,
  unseen: 0.1,
  polish: 4,
  reach: 1,
  reachFrom: 2,
  reachRounds: 1,
  refineFree: 2,
  wFlow: 1,
  wBack: 1,
  wStatic: 0.7,
  rounds: 2,
  fullSearchKids: 7,
};

export const LEFT = 0;
export const ABOVE = 1;
export const RIGHT = 2;
export const BELOW = 3;
