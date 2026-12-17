/** The numbers the layout is tuned by, and what a node and the four ways stand for. */
import { GROUP_PADDING, NODE_SIZE } from '../metrics';

export const NW = NODE_SIZE.width;
export const NH = NODE_SIZE.height;
export const CY = 50;
/** How far to each side of its middle a node stands in the way of a line: its station, and most of its name. */
export const BODY = 48;
export const PAD = GROUP_PADDING;
/** How far in from the outer rule a side is drawn when nodes stand on it: through their stations. */
export const PIN_INSET = GROUP_PADDING + NODE_SIZE.width / 2;
/** From a corner of the frame to the middle of a node that stands on its top or bottom side. */
export const PIN_CORNER = 44;
/** From the end of a group's name to the middle of a node that stands on its top side. */
export const PIN_CLEAR = 32;

/** Costs the search can also start with (`FlowParams.starts`). */
export type Start = Partial<
  Pick<FlowParams, 'ahead' | 'aheadFix' | 'upFix' | 'upPer' | 'mu' | 'block' | 'cross' | 'flowTurn'>
>;

export interface FlowParams {
  gapFlowX: number;
  gapPeerY: number;
  gapFlowY: number;
  gapPeerX: number;
  gapBox: number;
  /**
   * Cost of one step down, counted in steps to the right: as much more of the height of the screen as
   * it takes (162 of `fitH`) than a step to the right takes of its width (148 of `fitW`).
   */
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
   * costs, once for each of these sets, and the last moves (`settle`) go on from each of these
   * pictures. Empty: the diagram is arranged once.
   */
  starts: ReadonlyArray<Start>;
  /** The starts looked at as well where every picture from those breaks the rule of the arrows. */
  strict: ReadonlyArray<Start>;
  /**
   * The weights of `estimate`, which foretells `readingCost` before the lines are drawn: of their
   * length, of each turn, of each node met on the way, of each place where two lines without a
   * common end cross (`crossed`) or run side by side (`beside`), and of each node where the flow
   * turns.
   */
  estimate: {
    length: number;
    turn: number;
    met: number;
    crossed: number;
    beside: number;
    flowTurn: number;
  };
  /**
   * The pictures of one diagram whose lines are drawn to choose between them once they are settled, at
   * most: those foretold to ask least of their reader (`asksOf`).
   */
  drawMost: number;
  /** Cost of the width and the height of what is judged, per step to the right or down (`mu`). */
  area: number;
  /**
   * How much of the direction costs a static line or a response takes. A response is drawn back to
   * the one who asked, who stands before the one who answers as far as the lines of the flow let it.
   */
  staticDir: number;
  /** Gap between two boxes joined by a line that ends at a box itself. */
  gapLinked: number;
  /** Weight, in the final coordinates, of the first line onward of a node (`PULL` in `alignment.ts`). */
  mainAlign: number;
  /** Cost of a node where the flow turns: it comes in across and only leads on down, or the reverse. */
  flowTurn: number;
  /** Cost of each node that stands in the straight way of a line. */
  block: number;
  /** Cost of unused room inside a box, per node-sized cell. */
  dead: number;
  /** Cost of two lines that cross (straight from station to station). */
  cross: number;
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
  /**
   * Sibling groups written `like` one another stand one above the other, in the order they are
   * written: the writer has said they are to be drawn alike, so this is a rule and is not
   * weighed against the lines (it costs this much to break it, a hundred times what the lines of
   * a diagram of 130 nodes cost at most, so that no change of the lines pays for it; at 1000 the
   * passes traded piles for lines on such diagrams). 0 treats them like groups found to be copies.
   */
  likeStack: number;
  /**
   * 1: a line back (a response, or a line that closes a loop) is judged as a line drawn round what
   * stands between its ends (`Engine.roundabout`). On straight lines alone such a line looks short
   * where it is drawn long, and the rows it has to cross are not seen. 0: it is judged straight.
   */
  round: number;
  /**
   * The last moves, of one part at a time, judged on finished pictures (`settle`): the rounds at
   * most (0: none), the moves finished in a round, how many of them may be of one part, and how much
   * less the picture has to be foretold to ask for one to be taken; and how many are drawn in a round
   * where the drawing decides (`settleDrawn`).
   */
  settle: number;
  settleTries: number;
  settlePlaces: number;
  settleGain: number;
  settleDraw: number;
  /**
   * How many of the pictures drawn first go on to be moved and shaken (`settleDrawn`). With 2 rather
   * than 1, crossings on the 867 test diagrams fall by a twentieth, and the time grows by about a
   * half: where the best picture was given up after its first drawing, as one with a node between
   * two groups piled.
   */
  drawnOn: number;
  /**
   * All the pictures go on until this much work is done on them, and after that the best alone. It is
   * counted so that it stands for about the same time whatever the size of the diagram (`Work`), and
   * as much is spent again where the drawing decides.
   */
  effort: number;
  /** How much work is done on the picture taken by setting several parts elsewhere at once (`shake`). */
  shake: number;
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
  staticDir: 0.5,
  mu: 1.8,
  leftFix: 8,
  leftPer: 3,
  upFix: 3,
  upPer: 1,
  ahead: 1,
  aheadFix: 200,
  aheadPer: 5,
  aheadStatic: 0.2,
  starts: [
    { ahead: 0, upFix: 0.5, upPer: 0.5 },
    { ahead: 0, mu: 1.5, cross: 0.5, block: 1 },
    { cross: 6, block: 10, flowTurn: 4 },
    { aheadFix: 1.5, block: 1 },
  ],
  strict: [
    { aheadFix: 1000, mu: 1 },
    { aheadFix: 1000, cross: 1 },
  ],
  estimate: {
    length: 0.11,
    turn: 0.3,
    met: 0.5,
    crossed: 0.7,
    beside: 0.4,
    flowTurn: 0.2,
  },
  drawMost: 4,
  area: 0.02,
  flowTurn: 1,
  block: 4,
  dead: 0.12,
  cross: 3,
  strip: 4,
  wide: 8,
  tall: 1.15,
  fitW: 2200,
  fitH: 1375,
  fold: 1,
  fit: 80,
  likeStack: 1_000_000,
  round: 1,
  settle: 12,
  settleTries: 48,
  settlePlaces: 3,
  settleGain: 0.05,
  settleDraw: 6,
  drawnOn: 2,
  effort: 1_000_000,
  shake: 3_000_000,
  wFlow: 1,
  wBack: 1,
  wStatic: 0.7,
  rounds: 2,
  fullSearchKids: 4,
};

export const LEFT = 0;
export const ABOVE = 1;
export const RIGHT = 2;
export const BELOW = 3;
