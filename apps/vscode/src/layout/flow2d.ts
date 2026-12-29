/**
 * Zero-based placement, written from one sentence: short lines, a natural flow (left to right,
 * top to bottom; responses may run the other way), and no cluttered complexity.
 *
 * 1. Every group is a box. The children of a box are arranged relative to each other (left of /
 *    above), so that the flow runs to the right or down and the lines are short.
 * 2. Nodes that stand at the same place in the flow form one straight row or column.
 * 3. The parts are then set on one grid of columns and rows that all boxes share (`grid.ts`), so that
 *    connected stations line up and nothing is spread further than it has to be.
 */
import type { DavDocument } from '../model/types';
import { Doer } from './flow/doer';
import { Engine, type EngineOptions } from './flow/engine';
import type { Steps } from './flow/jobs';
import { byRules, type FlowLayoutStats, type Picture, pictureOf, rulesOf } from './flow/judge';
import { buildModel, type Names } from './flow/model';
import { DEFAULT_FLOW_PARAMS, type FlowParams } from './flow/params';
import {
  prepareSearch,
  registeredSearch,
  type Search,
  type SearchAsync,
  searchHere,
} from './flow/searchHere';
import { type Found, steps } from './flow/settle';
import { type Layout, ORIGIN, rectRecord } from './metrics';
import { getRailEvaluator } from './routerHook';

export { Engine, type EngineOptions } from './flow/engine';
export type { Counted, FlowLayoutStats } from './flow/judge';
export { buildModel } from './flow/model';
export { DEFAULT_FLOW_PARAMS, type FlowParams } from './flow/params';

/**
 * How each line of a diagram counts for the layout: with the flow, closing a loop, static, or a
 * response. `from` is the end that stands before the other; a line that closes a loop is given as
 * it is written.
 */
export function flowLines(
  doc: DavDocument,
): Array<{ from: string; to: string; kind: 'flow' | 'return' | 'static' | 'response' }> {
  const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
  return m.edges.map((e) => ({
    from: m.ids[e.u] as string,
    to: m.ids[e.v] as string,
    kind: (['flow', 'return', 'static', 'response'] as const)[e.kind],
  }));
}

/**
 * The lines of a diagram that close a loop, as they are written: the diagram already led from the
 * end of the line to its start (`loop`, from that end to that start), so the line points back. A
 * line of the flow that does so is drawn as a way back and does not set where the two stand; a
 * static one is laid out as if it led the other way.
 */
export function loopClosers(doc: DavDocument): Array<{ from: string; to: string; loop: string[] }> {
  const m = buildModel(doc, DEFAULT_FLOW_PARAMS);
  return m.closing.map(({ u, v, way }) => ({
    from: m.ids[u] as string,
    to: m.ids[v] as string,
    loop: way.map((b) => m.ids[b] as string),
  }));
}

/** A diagram arranged (`arrangeFlow`): all of its layout but the room its names and labels ask for. */
export interface Arranged {
  /** The picture taken, and all that went before it. */
  readonly picture: Picture;
  readonly prm: FlowParams;
  readonly options: EngineOptions | undefined;
  /** What was noted on the way to it. */
  readonly noted: FlowLayoutStats;
}

/**
 * Lays the diagram out: arranges it (`arrangeFlow`), which takes nearly all the time, and gives the
 * arrangement its names (`finishFlow`).
 */
export function computeFlowLayout(
  doc: DavDocument,
  params: Partial<FlowParams> = {},
  stats?: FlowLayoutStats,
  options?: EngineOptions,
): Layout {
  return finishFlow(arrangeFlow(doc, params, options), doc, stats);
}

/**
 * Arranges the diagram, in three parts.
 *
 * 1. It is arranged from several starts: with the costs as they are (`arrange`), and with each of the
 *    sets in `FlowParams.starts`.
 * 2. From each of these pictures, one part after another is moved while the picture is foretold to
 *    ask less of its reader (`settle`). Where a line then still leads against the arrows in all of
 *    them, the same is done from the starts in `FlowParams.strict`.
 * 3. The lines of those that promise most are drawn. The two that ask least go on: one part after
 *    another is moved once more while their drawn lines get better, then they are shaken, and the one
 *    that then asks least is taken (`settleDrawn`).
 *
 * Two rules come before the lines, in this order (`byRules`): that groups written `like` stand one
 * above the other, and that a line written `-->` leads to the right, down, or up on its way to the
 * right (`FlowParams.ahead`). A picture that breaks them more often than another is never taken.
 *
 * All this is done on the diagram alone, its ids, names and labels left out (`unnamed`): so typing one
 * moves no part of the diagram past another, and the arrangement serves every diagram that differs in
 * them only.
 *
 * What comes after the first picture is told as steps (`steps` in `settle.ts`). Their jobs are done by
 * `search`: here, one after another (`searchHere`), or some ahead on other threads, as registered
 * (`registerSearch`); the picture is the same.
 */
export function arrangeFlow(
  doc: DavDocument,
  params: Partial<FlowParams> = {},
  options?: EngineOptions,
  search: Search = registeredSearch(),
): Arranged {
  if (search !== searchHere) prepareSearch(doc.nodes.length);
  const begun = begin(doc, params, options);
  return end(begun, begun.search && search(begun.search.doer, begun.search.steps));
}

/** `arrangeFlow` with a search that lets this thread go on meanwhile (`searchAhead`): the same picture. */
export async function arrangeFlowAsync(
  doc: DavDocument,
  params: Partial<FlowParams>,
  options: EngineOptions | undefined,
  search: SearchAsync,
): Promise<Arranged> {
  prepareSearch(doc.nodes.length);
  const begun = begin(doc, params, options);
  return end(begun, begun.search && (await search(begun.search.doer, begun.search.steps)));
}

/** A diagram arranged as far as its first picture (`arrangeFlow`), and the search that goes on from it. */
interface Begun {
  first: Picture;
  prm: FlowParams;
  options: EngineOptions | undefined;
  noted: FlowLayoutStats;
  /** None without a line, as there is nothing to choose by, nor where nothing can draw one. */
  search?: { doer: Doer; steps: Steps<Found> };
}

function begin(doc: DavDocument, params: Partial<FlowParams>, options?: EngineOptions): Begun {
  const prm = { ...DEFAULT_FLOW_PARAMS, ...params };
  const bare = unnamed(doc);
  const model = buildModel(bare, prm);
  const first = arrange(prm, (p) => layOut(new Engine(model, { ...p }, options), p));
  const { evals, lines, copies, alike, pieceLined } = first.eng;
  const noted: FlowLayoutStats = { evals, lines, copies: copies.length, alike: alike.length };
  const begun: Begun = { first, prm, options, noted };
  if (!pieceLined[0] || !getRailEvaluator()) return begun;
  const doer = new Doer(
    bare,
    prm,
    first.eng.prm.fold,
    options,
    model,
    first.eng.kept(),
    first.eng.extractCells(),
  );
  // The boxes of the diagram in use: a part that nothing joins to it changes nothing of its search.
  const parts = first.eng.boxesOf(0).length - 1;
  return { ...begun, search: { doer, steps: steps(doer.handOver(first), prm, parts) } };
}

/** The arrangement taken: the first picture, or the one the search `found`. */
function end({ first, prm, options, noted, search }: Begun, found?: Found): Arranged {
  let picture = first;
  if (search && found) {
    const { from, settled, drawn, shaken, judged } = found;
    noted.settled = { from, ...settled, drawn, shaken };
    noted.judged = judged;
    picture = search.doer.pictureOf(found.picture);
  }
  // The arrangement is kept to be finished (`finishFlow`), which searches no more.
  picture.eng.forget();
  return { picture, prm, options, noted };
}

/**
 * The layout of an arrangement with the ids, names and labels of `doc`: the diagram it was made for, or one
 * that differs in them only. The other pieces (nodes without a line, or joined only to one another) are
 * put below (`withOtherPieces`), so adding such a node moves nothing of the diagram either.
 */
export function finishFlow(
  { picture, prm, options, noted }: Arranged,
  doc: DavDocument,
  stats?: FlowLayoutStats,
): Layout {
  const model = buildModel(doc, prm);
  picture.restore();
  const found = { ...noted };
  const fresh = (): Engine => new Engine(model, { ...prm }, options);
  const layout = withOtherPieces(picture.eng, fresh, model, found);
  if (stats) Object.assign(stats, found);
  return layout;
}

/**
 * The diagram with one name for every group and node, its groups and nodes numbered in place of their
 * ids, and no label on a line: what pictures are compared on. The room that names and labels take would
 * otherwise decide between two pictures that are nearly as good, and typing one would rearrange the
 * diagram.
 */
export function unnamed(doc: DavDocument): DavDocument {
  const numbers = new Map([...doc.groups, ...doc.nodes].map(({ id }, i) => [id, `${i}`]));
  const of = (id: string): string => numbers.get(id) ?? id;
  const box = <T extends { id: string; parentId?: string }>(b: T): T => ({
    ...b,
    id: of(b.id),
    ...(b.parentId === undefined ? {} : { parentId: of(b.parentId) }),
  });
  const bare = <T extends { from: string; to: string; label?: string }>({
    label: _label,
    ...line
  }: T) => ({ ...line, from: of(line.from), to: of(line.to) });
  return {
    ...doc,
    groups: doc.groups.map((g) => ({
      ...box(g),
      label: 'Group name',
      ...(g.like === undefined ? {} : { like: of(g.like) }),
    })),
    nodes: doc.nodes.map((n) => ({ ...box(n), label: 'Node name', sub: 'Description' })),
    steps: doc.steps.map((step) => ({
      ...step,
      animations: step.animations.map(bare),
      statics: step.statics.map(bare),
    })),
  };
}

/**
 * The picture arranged with the costs as they are. Only where it does not fit the screen is the
 * diagram laid out again with boxes folded into rows, read like the lines of a text, and the folded
 * picture taken where it fits better and keeps the rules no less. Without a box that holds a single
 * line too large for the screen, there is nothing to fold.
 */
function arrange(prm: FlowParams, lay: (p: FlowParams) => Picture): Picture {
  const plain = lay({ ...prm, fold: 0 });
  if (prm.fold <= 0 || plain.over <= 1 + 1e-6 || plain.eng.lines === 0) return plain;
  const folded = lay(prm);
  const better = byRules(folded.stats, plain.stats) <= 0 && folded.over < plain.over - 1e-6;
  return better ? folded : plain;
}

/**
 * Lays the diagram out once, without its other pieces: with the costs as they are, and passes to their
 * end. (From the other starts, the search lays it out with one round of passes: `Doer`, `doer.ts`.)
 */
function layOut(eng: Engine, prm: FlowParams): Picture {
  eng.arrangeAll();
  improve(eng);
  return pictureOf(eng, prm);
}

/**
 * Runs the passes, then, where groups are written `like`, applies the rule to the arrangement: the
 * passes look at a limited number of places and can leave such a group beside the others. It is then
 * stood below them and the passes run once more.
 */
function improve(eng: Engine): void {
  eng.improveAll();
  if (eng.stackLike()) eng.improveAll();
  // Piles that the passes leave crossing one another are each made one run of their box.
  if (eng.unstacked() > 0 && eng.stackRuns()) eng.improveAll();
}

/**
 * The whole picture: the diagram as `eng` holds it and, below it, in rows, the other pieces, each
 * arranged on its own in an engine `fresh` from the start; all finished with their names. Notes what
 * came of the rules, and the side each node on a border was given.
 */
function withOtherPieces(
  eng: Engine,
  fresh: () => Engine,
  names: Names,
  noted: FlowLayoutStats,
): Layout {
  const rules = { unstacked: 0, astray: 0 };
  const finish = (e: Engine): Layout => {
    e.names = names;
    const layout = e.finish();
    const { unstacked, astray } = rulesOf(e);
    rules.unstacked += unstacked;
    rules.astray += astray;
    return layout;
  };
  const mainFirst = eng.pieceLined[0] === true;
  const main = mainFirst ? finish(eng) : { nodes: rectRecord(), groups: rectRecord() };
  const from = mainFirst ? 1 : 0;
  let rest = eng;
  const parts: Layout[] = [];
  if (from < eng.pieces.length) {
    rest = fresh();
    rest.names = names;
    rest.arrangeAll();
    for (let i = from; i < rest.pieces.length; i++) {
      rest.usePiece(i);
      rest.arrangeRoot();
      improve(rest);
      parts.push(finish(rest));
    }
  }
  const sideNames = ['left', 'right', 'top', 'bottom'] as const;
  const { m } = eng;
  const sides = new Map<string, (typeof sideNames)[number]>();
  for (let k = 1; k < m.n; k++) {
    let top = k;
    while ((m.parent[top] as number) > 0) top = m.parent[top] as number;
    const side = (mainFirst && eng.piece[top] === 0 ? eng : rest).pinSide[k] as number;
    if (side >= 0) sides.set(names.ids[k] as string, sideNames[side] as (typeof sideNames)[number]);
  }
  Object.assign(noted, rules, { mountSides: sides });
  return inRows(main, parts);
}

/** Puts the other pieces in rows below the diagram. */
function inRows(main: Layout, parts: readonly Layout[]): Layout {
  if (parts.length === 0) return main;
  const layout: Layout = {
    nodes: Object.assign(rectRecord(), main.nodes),
    groups: Object.assign(rectRecord(), main.groups),
  };
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
    minX = Math.min(minX, r.x);
    maxX = Math.max(maxX, r.x + r.width);
    maxY = Math.max(maxY, r.y + r.height);
  }
  const empty = minX === Number.POSITIVE_INFINITY;
  const gapAcross = 80;
  const gapDown = 44;
  const startX = empty ? ORIGIN.x : minX;
  let rowBaseY = empty ? ORIGIN.y : maxY + gapDown;
  const rowLimit = empty ? 1800 : Math.max(1800, maxX - minX);
  let x = startX;
  let rowBottom = rowBaseY;
  for (const part of parts) {
    let w = 0;
    let h = 0;
    for (const r of [...Object.values(part.nodes), ...Object.values(part.groups)]) {
      w = Math.max(w, r.x + r.width - ORIGIN.x);
      h = Math.max(h, r.y + r.height - ORIGIN.y);
    }
    if (x > startX && x + w > startX + rowLimit) {
      x = startX;
      rowBaseY = rowBottom + gapDown;
      rowBottom = rowBaseY;
    }
    const dx = x - ORIGIN.x;
    const dy = rowBaseY - ORIGIN.y;
    for (const [id, r] of Object.entries(part.nodes))
      layout.nodes[id] = { ...r, x: r.x + dx, y: r.y + dy };
    for (const [id, r] of Object.entries(part.groups))
      layout.groups[id] = { ...r, x: r.x + dx, y: r.y + dy };
    rowBottom = Math.max(rowBottom, rowBaseY + h);
    x += w + gapAcross;
  }
  return layout;
}
