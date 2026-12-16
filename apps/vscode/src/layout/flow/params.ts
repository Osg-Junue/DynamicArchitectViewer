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

/** Costs the search can also start with (`FlowParams.starts`). */
export type Start = Partial<
  Pick<FlowParams, 'ahead' | 'aheadFix' | 'upFix' | 'upPer' | 'mu' | 'block' | 'dead' | 'cross'>
>;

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
   * Where the search ends depends on where it starts. So the diagram is also arranged with other
   * costs, once for each of these sets, and the passes run on from that arrangement with the costs
   * here. Both arrangements are pictures to choose from. Empty: the diagram is arranged once.
   */
  starts: ReadonlyArray<Start>;
  /**
   * The weights of `estimate`, which foretells `readingCost` before the lines are drawn: of their
   * length, of each turn, of each node met on the way, of each group run through, and of each
   * crossing of their simplest routes (`crossed`) and of straight lines (`straight`), and of each
   * node where the flow turns.
   */
  estimate: {
    length: number;
    turn: number;
    met: number;
    through: number;
    crossed: number;
    straight: number;
    flowTurn: number;
  };
  /**
   * The pictures of one diagram whose lines are drawn to choose between them, at most: those
   * foretold to ask least of their reader (`asksOf`). Drawing takes most of the time.
   */
  drawMost: number;
  /** How many arrangements of a box of groups are carried on while its children are placed. */
  beam: number;
  /** Cost of the width and the height of what is judged, per step to the right or down (`mu`). */
  area: number;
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
  /** Cost of a node where the flow turns: it comes in across and only leads on down, or the reverse. */
  flowTurn: number;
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
   * is what it costs there to leave two of them side by side; 0 never tries), and that picture is
   * one of those to choose from.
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
   * arrangement, and that picture is one of those to choose from. 0 never tries.
   */
  likeLate: number;
  /** 1 while the diagram is being arranged for its lines alone. */
  likeOff: number;
  /**
   * 1: a line back (a response, or a line that closes a loop) is judged as a line drawn round what
   * stands between its ends (`Engine.roundabout`). On straight lines alone such a line looks short
   * where it is drawn long, and the rows it has to cross are not seen. 0: it is judged straight.
   */
  round: number;
  /**
   * The last moves, of one part at a time, judged on finished pictures (`settle`): the rounds at
   * most (0: none), the best other places of each child looked at, the moves finished a round, and
   * how many of those are drawn at most before the moves end.
   */
  settle: number;
  settlePlaces: number;
  settleTries: number;
  settleDraw: number;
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
  mu: 1.25,
  leftFix: 8,
  leftPer: 3,
  upFix: 3,
  upPer: 1,
  ahead: 1,
  aheadFix: 100,
  aheadPer: 5,
  aheadStatic: 0.2,
  starts: [
    { ahead: 0, upFix: 0.5, upPer: 0.5 },
    { ahead: 0, mu: 1.5, cross: 0.5, block: 1 },
    { cross: 6 },
    { aheadFix: 1.5, block: 1 },
  ],
  estimate: {
    length: 0.1,
    turn: 0.2,
    met: 0.25,
    through: 0.15,
    crossed: 0.28,
    straight: 0.12,
    flowTurn: 0.25,
  },
  drawMost: 3,
  beam: 2,
  area: 0.02,
  flowTurn: 1,
  block: 4,
  dead: 0.12,
  cross: 3,
  staged: 1,
  strip: 4,
  wide: 8,
  tall: 1.15,
  fitW: 2400,
  fitH: 1500,
  fold: 1,
  fit: 40,
  sweepLen: 0.1,
  staticRule: 1,
  peerCost: 12,
  usePeers: 0,
  likeStack: 1_000_000,
  likeLate: 1,
  likeOff: 0,
  round: 1,
  settle: 6,
  settlePlaces: 2,
  settleTries: 32,
  settleDraw: 2,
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
