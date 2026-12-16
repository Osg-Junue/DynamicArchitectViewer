/**
 * Zero-based placement, written from one sentence: short lines, a natural flow (left to right,
 * top to bottom; responses may run the other way), and no cluttered complexity.
 *
 * 1. Every group is a box. The children of a box are arranged relative to each other (left of /
 *    above), so that the flow runs to the right or down and the lines are short.
 * 2. Nodes that stand at the same place in the flow form one straight row or column.
 * 3. The coordinates are then set by an exact L1 alignment (network simplex), so that connected
 *    stations line up and nothing is spread further than it has to be.
 */
import type { DavDocument } from '../model/types';
import { Engine, type EngineOptions } from './flow/engine';
import {
  asksOf,
  byRules,
  type Counted,
  type Drawn,
  type FlowLayoutStats,
  readingCost,
  sizeOf,
  type Tried,
} from './flow/judge';
import { buildModel, type Model, type Names } from './flow/model';
import { DEFAULT_FLOW_PARAMS, type FlowParams, type Start } from './flow/params';
import { easier, rulesOf, SEEN, type Settled, settle } from './flow/settle';
import { type Layout, ORIGIN, rectRecord } from './metrics';
import { drawInTurn, getRailEvaluator } from './routerHook';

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

/**
 * Lays the diagram out, in three parts.
 *
 * 1. It is arranged from several starts: with the costs as they are, and with each of the sets in
 *    `FlowParams.starts`, whose arrangement is a picture as well. Where sibling groups are copies of
 *    one another at the same stage of the flow, each is also arranged with the copies one above the
 *    other. Only where a picture does not fit the screen is it laid out again with boxes folded into
 *    rows, read like the lines of a text, and the folded one taken where it fits better and keeps
 *    the rules (below) no less.
 * 2. What each picture will ask of its reader is foretold without drawing it (`asksOf`). The lines of
 *    those that promise most are drawn (`worthDrawing`), and the one that asks least is taken
 *    (`readingCost`).
 * 3. From that one, and then from the others while there is effort left for them, one part after
 *    another is moved while its drawn lines get better (`settle`). The best of where that ends is
 *    the layout.
 *
 * Two rules come before the lines, in this order (`byRules`): that groups written `like` stand one
 * above the other, and that a line written `-->` leads to the right, down, or up on its way to the
 * right (`FlowParams.ahead`). A picture that breaks them more often than another is never taken.
 *
 * All this is done on the diagram alone, its names and labels left out (`unnamed`): the arrangement
 * taken is then finished with them, and the other pieces (nodes without a line, or joined only to
 * one another) put below (`withOtherPieces`). So neither typing a name nor adding such a node moves
 * one part of the diagram past another.
 */
export function computeFlowLayout(
  doc: DavDocument,
  params: Partial<FlowParams> = {},
  stats?: FlowLayoutStats,
  options?: EngineOptions,
): Layout {
  const prm = { ...DEFAULT_FLOW_PARAMS, ...params };
  const model = buildModel(doc, prm);
  const bare = unnamed(doc);
  const names = buildModel(bare, prm);
  const draw = getRailEvaluator();
  const noted: FlowLayoutStats = {};
  const lay = (p: FlowParams, how: How = {}): Run => layoutWith(p, how, model, names, options);
  const pictures = arrange(prm, lay, noted, draw !== undefined);
  let { from } = pictures[0] as Tried;
  if (draw && from.eng.pieceLined[0]) {
    const flow: Array<readonly [string, string]> = [];
    for (const e of model.edges) {
      if (e.kind === 0) flow.push([model.ids[e.u] as string, model.ids[e.v] as string]);
    }
    const effort = prm.settle > 0 ? prm.effort : 0;
    let best: Settled | undefined;
    const settled = { from: 0, rounds: 0, tried: 0, taken: 0 };
    for (const { picture, drawn } of ranked(bare, pictures, flow, prm, noted)) {
      if (best && settled.tried * model.edges.length ** 2 >= effort) break;
      const s = settle(
        picture,
        drawn ?? { lines: draw(bare, picture.layout, flow), over: picture.over },
        prm,
        (layouts) => drawInTurn(bare, layouts, flow),
      );
      settled.from++;
      settled.rounds += s.rounds;
      settled.tried += s.tried;
      settled.taken += s.taken;
      if (!best || easier(s, best)) best = s;
    }
    noted.settled = settled;
    if (best) from = best.from;
  }
  from.restore();
  const layout = withOtherPieces(
    from.eng,
    () => new Engine(model, { ...prm }, options),
    model,
    noted,
  );
  if (stats) Object.assign(stats, noted);
  return layout;
}

/**
 * The diagram with one name for every group and node, and no label on a line: what pictures are
 * compared on. The room that names and labels take would otherwise decide between two pictures that
 * are nearly as good, and typing one would rearrange the diagram.
 */
function unnamed(doc: DavDocument): DavDocument {
  const bare = <T extends { label?: string }>({ label: _label, ...line }: T): Omit<T, 'label'> =>
    line;
  return {
    ...doc,
    groups: doc.groups.map((g) => ({ ...g, label: 'Group name' })),
    nodes: doc.nodes.map((n) => ({ ...n, label: 'Node name', sub: 'Description' })),
    steps: doc.steps.map((step) => ({
      ...step,
      animations: step.animations.map(bare),
      statics: step.statics.map(bare),
    })),
  };
}

/**
 * The pictures to choose from, the first one first; only that one where there is nothing to compare
 * them with (`compare`).
 */
function arrange(
  prm: FlowParams,
  lay: (p: FlowParams, how?: How) => Run,
  noted: FlowLayoutStats,
  compare: boolean,
): Tried[] {
  let p: FlowParams = { ...prm, fold: 0 };
  let run = lay(p);
  // Folding is for the screen's sake: it never breaks a rule more often. Without a box that holds a
  // single line too large for the screen, there is nothing to fold.
  if (prm.fold > 0 && run.first.over > 1 + 1e-6 && run.first.from.eng.lines > 0) {
    const folded = lay(prm);
    if (
      byRules(folded.first.stats, run.first.stats) <= 0 &&
      folded.first.over < run.first.over - 1e-6
    ) {
      run = folded;
      p = prm;
    }
  }
  const { eng } = run.first.from;
  Object.assign(noted, {
    evals: eng.evals,
    lines: eng.lines,
    copies: eng.copies.length,
    alike: eng.alike.length,
  });
  if (!compare) return [run.first];
  const all = [run.first];
  if (prm.likeLate > 0 && eng.anyInUse(eng.alike)) {
    // Groups written `like`: the rule is also applied to the arrangement found for the lines alone.
    const late = lay(p, { late: true });
    all.push({ ...late.first, what: 'late' }, ...late.others());
  }
  all.push(...run.others());
  for (const start of prm.starts) {
    const again = lay(p, { start });
    all.push({ ...again.first, what: 'again' }, ...again.others());
  }
  const seen = new Set<string>();
  return all.filter((t) => {
    const text = JSON.stringify(t.layout);
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
}

/**
 * The pictures the last moves start from, the best first. Those that are foretold to ask least of
 * their reader are drawn (`worthDrawing`), and the one that asks least on its drawn lines comes
 * first, where it is better than one before it by what is seen (`SEEN`); then the others drawn, then
 * those not drawn, as foretold.
 */
function ranked(
  doc: DavDocument,
  pictures: readonly Tried[],
  flow: ReadonlyArray<readonly [string, string]>,
  prm: FlowParams,
  noted: FlowLayoutStats,
): Array<{ picture: Tried; drawn?: Drawn }> {
  const { chosen, others } = worthDrawing(pictures, prm);
  const rest = others.map((picture) => ({ picture }));
  if (chosen.length < 2) return [{ picture: chosen[0] as Tried }, ...rest];
  const tried: NonNullable<FlowLayoutStats['judged']>['tried'] = [];
  const drawings = drawInTurn(
    doc,
    chosen.map((t) => t.layout),
    flow,
  );
  let best: { picture: Tried; drawn: Drawn } | undefined;
  const all: Array<{ picture: Tried; drawn: Drawn }> = [];
  try {
    for (const picture of pictures) {
      const i = chosen.indexOf(picture);
      if (i < 0) {
        tried.push({ what: picture.what, taken: false });
        continue;
      }
      const lines = drawings.take(i);
      if (!lines) continue;
      const drawn: Drawn = { lines, over: picture.over };
      const taken = !best || readingCost(drawn) < readingCost(best.drawn) - SEEN;
      tried.push({ what: picture.what, counted: counted(drawn), taken });
      all.push({ picture, drawn });
      if (taken) best = all[all.length - 1];
    }
  } finally {
    drawings.done();
  }
  noted.judged = { tried };
  all.sort((a, b) => readingCost(a.drawn) - readingCost(b.drawn));
  return [...all.filter((p) => p === best), ...all.filter((p) => p !== best), ...rest];
}

function counted({ lines, over }: Drawn): Counted {
  return {
    crossings: lines.crossings,
    sharedCrossings: lines.sharedCrossings,
    bends: lines.railBends,
    length: lines.railLen,
    against: lines.flowAgainst ?? 0,
    over,
  };
}

/**
 * The pictures of one diagram whose lines are worth drawing, in their order: of those that break the
 * rules least often (`byRules`), the `drawMost` foretold to ask least of their reader (`asksOf`). The
 * others that break them as seldom, the best foretold first.
 */
function worthDrawing(
  pictures: readonly Tried[],
  prm: FlowParams,
): { chosen: Tried[]; others: Tried[] } {
  const kept = pictures.filter((t) => pictures.every((u) => byRules(t.stats, u.stats) <= 0));
  const foretold = kept
    .map((t) => ({ t, asks: asksOf(t.from.eng.m, t.layout, t.over, prm) }))
    .sort((a, b) => a.asks - b.asks)
    .map(({ t }) => t);
  const first = foretold.slice(0, prm.drawMost);
  return { chosen: kept.filter((t) => first.includes(t)), others: foretold.slice(prm.drawMost) };
}

/**
 * How a diagram is laid out once: with the rule that groups written `like` stand one above the
 * other applied only to the arrangement found without it (`late`), or arranged with other costs
 * first (`start`).
 */
interface How {
  late?: boolean;
  start?: Start;
}

/** The diagram laid out once, and what follows from its arrangement. */
interface Run {
  first: Tried;
  others: () => Tried[];
}

/** Lays the diagram out once, without its other pieces. */
function layoutWith(
  prm: FlowParams,
  how: How,
  model: Model,
  names: Names,
  options?: EngineOptions,
): Run {
  // its own values: they are switched while the second picture is made
  const eng = new Engine(model, { ...prm }, options);
  eng.names = names;
  const late = how.late === true && eng.anyInUse(eng.alike);
  const { start } = how;
  /** The picture of the arrangement the engine holds now. */
  const take = (what: Tried['what'], stackCopies = false): Tried => {
    const layout = eng.finish();
    return {
      what,
      layout,
      over: sizeOf(layout, prm),
      stats: rulesOf(eng),
      from: { eng, restore: eng.keep(), stackCopies },
    };
  };
  /** The costs of `start` in place of those of `prm` (true), or those of `prm` again. */
  const startCosts = (on: boolean): void => {
    if (!start) return;
    for (const k of Object.keys(start) as Array<keyof Start>)
      eng.prm[k] = (on ? start[k] : prm[k]) as number;
  };
  eng.linesAlone = late;
  startCosts(true);
  eng.arrangeAll();
  // From a start, one round with its costs comes before the passes, and what it finds is a picture
  // as well.
  let asFound: (() => void) | undefined;
  if (start) {
    eng.improveAll(1);
    startCosts(false);
    asFound = eng.keep();
  }
  // The arrangement found for the lines alone (`late`) stays as the passes leave it: stood right by
  // hand it is no longer that arrangement, and where it does not keep the rule it is not taken.
  if (late) {
    eng.improveAll();
    eng.linesAlone = false;
    eng.improveAll();
  } else improve(eng);
  const first = take('first');
  return {
    first,
    others: () => {
      const more: Tried[] = [];
      if (asFound) {
        asFound();
        more.push(take('again'));
      }
      if (prm.peerCost > 0 && eng.anyInUse(eng.copies)) {
        first.from.restore();
        eng.stackCopies = true;
        eng.improveAll();
        more.push(take('stacked', true));
        eng.stackCopies = false;
      }
      return more;
    },
  };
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
    // Nodes on borders are put right only here: a diagram without such a defect is never laid out
    // under more rules.
    return e.hasPinDefect(layout) ? e.finish(true) : layout;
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
    if (side >= 0) sides.set(m.ids[k] as string, sideNames[side] as (typeof sideNames)[number]);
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
