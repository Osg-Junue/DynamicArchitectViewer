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
  byRules,
  type Counted,
  type Drawn,
  type FlowLayoutStats,
  type Picture,
  readingCost,
  type Tried,
  tooLarge,
} from './flow/judge';
import { buildModel, type Model } from './flow/model';
import { DEFAULT_FLOW_PARAMS, type FlowParams } from './flow/params';
import { type Glances, polishOrder, type Swap } from './flow/polish';
import { estimate, hasFreeInPiece, type RefineContext, refineFree } from './flow/refineFree';
import { type Layout, ORIGIN, rectRecord } from './metrics';
import {
  getGlancesElsewhere,
  getQuickRailEvaluator,
  getRailEvaluator,
  getRailsElsewhere,
  type RailMeasure,
  type RailsHandedOver,
} from './routerHook';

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
 * Lays the diagram out for its lines alone. Only where that picture does not fit the screen is it
 * laid out again with boxes folded into rows, read like the lines of a text, wherever a box or the
 * whole then fits better. The folded picture is taken if it fits the screen better and keeps the
 * rules (below) no less.
 *
 * Where sibling groups are copies of one another at the same stage of the flow, the diagram is
 * laid out a second time with the copies one above the other; where groups drawn alike share a
 * box, with that box between them. Where lines lead back, as a response does, it is laid out with
 * those lines judged round the boxes in their way, and once with them judged straight
 * (`Engine.roundabout`). And it is laid out twice more from an arrangement found without the rule
 * of the arrows (`FlowParams.aheadLate`). The lines of the pictures that promise most are drawn
 * (`worthDrawing`), and the one that asks least of its reader is taken (`readingCost`). In the best of
 * them the longest line is also tried shorter, the boxes inside following (`Engine.reachLines`).
 *
 * Two rules come before the lines, in this order (`byRules`): that groups written `like` stand one
 * above the other, and that a line written `-->` leads to the right, down, or up on its way to the
 * right (`FlowParams.ahead`). A picture that breaks them more often than another is never taken.
 */
export function computeFlowLayout(
  doc: DavDocument,
  params: Partial<FlowParams> = {},
  stats?: FlowLayoutStats,
  options?: EngineOptions,
): Layout {
  const prm = { ...DEFAULT_FLOW_PARAMS, ...params };
  const model = buildModel(doc, prm);
  const over = (layout: Layout): number => {
    let x0 = Number.POSITIVE_INFINITY;
    let y0 = Number.POSITIVE_INFINITY;
    let x1 = Number.NEGATIVE_INFINITY;
    let y1 = Number.NEGATIVE_INFINITY;
    for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
      x0 = Math.min(x0, r.x);
      y0 = Math.min(y0, r.y);
      x1 = Math.max(x1, r.x + r.width);
      y1 = Math.max(y1, r.y + r.height);
    }
    return x1 < x0 ? 1 : Math.max(1, (x1 - x0) / prm.fitW, (y1 - y0) / prm.fitH);
  };
  const arrange = (p: FlowParams, into: FlowLayoutStats, others?: Tried[]): Picture => {
    const plain = layoutOnce({ ...p, fold: 0 }, into, Boolean(others), model, options);
    // Nothing to fold: no box holds a single line that is too large for the screen.
    if (p.fold <= 0 || over(plain.layout) <= 1 + 1e-6 || (into.lines ?? 0) === 0) {
      if (others) plain.collectOthers(others);
      return plain;
    }
    const folded: FlowLayoutStats = {};
    const fitted = layoutOnce(p, folded, Boolean(others), model, options);
    // Folding is for the screen's sake: it never breaks a rule more often.
    if (byRules(folded, into) > 0 || over(fitted.layout) >= over(plain.layout) - 1e-6) {
      if (others) plain.collectOthers(others);
      return plain;
    }
    if (others) fitted.collectOthers(others);
    Object.assign(into, folded);
    return fitted;
  };
  const give = (layout: Layout, from: FlowLayoutStats): Layout => {
    if (stats) Object.assign(stats, from);
    return layout;
  };
  const compare =
    (prm.peerCost > 0 && prm.usePeers <= 0) ||
    (prm.shared > 0 && prm.useShared <= 0) ||
    (prm.round > 0 && model.hasBack) ||
    (prm.ahead > 0 && prm.aheadLate > 0) ||
    prm.likeLate > 0 ||
    prm.reach > 0;
  const draw = compare || prm.polish > 0 || prm.refineFree > 0 ? getRailEvaluator() : undefined;
  const firstStats: FlowLayoutStats = {};
  const tried: Tried[] = [];
  const firstRes = arrange(prm, firstStats, draw ? tried : undefined);
  const first = firstRes.layout;
  const seen = new Set([JSON.stringify(first)]);
  const others = tried.filter((t) => {
    const text = JSON.stringify(t.layout);
    if (seen.has(text)) return false;
    seen.add(text);
    return true;
  });
  if (!draw) return give(firstRes.repair ? firstRes.repair() : first, firstStats);
  const count = (d: Drawn): Counted => ({
    crossings: d.lines.crossings,
    sharedCrossings: d.lines.sharedCrossings,
    bends: d.lines.railBends,
    length: d.lines.railLen,
    against: d.lines.flowAgainst ?? 0,
    over: d.over,
  });
  const flow: Array<readonly [string, string]> = [];
  for (const e of model.edges) {
    if (e.kind === 0) flow.push([model.ids[e.u] as string, model.ids[e.v] as string]);
  }
  /**
   * The lines of each picture drawn so far, by the lines asked about and the picture. Now and then
   * a picture is drawn again: one that refining drew in a round, in its next; a swap polishing drew
   * in full, in its next round against the same picture. Its lines are the same, and taken again
   * they are pinned: the router keeps that picture's routing, as it would drawing it again.
   */
  const known = new Map<ReadonlyArray<readonly [string, string]>, Map<string, RailMeasure>>();
  const remember = (
    layout: Layout,
    lines: ReadonlyArray<readonly [string, string]>,
    measure: RailMeasure | undefined,
  ): RailMeasure | undefined => {
    if (!measure?.pin) return measure;
    let byLayout = known.get(lines);
    if (!byLayout) {
      byLayout = new Map();
      known.set(lines, byLayout);
    }
    byLayout.set(JSON.stringify(layout), measure);
    return measure;
  };
  const drawOnce = (
    layout: Layout,
    lines: ReadonlyArray<readonly [string, string]>,
  ): RailMeasure => {
    const was = known.get(lines)?.get(JSON.stringify(layout));
    if (was) {
      was.pin?.();
      return was;
    }
    const measure = draw(doc, layout, lines);
    remember(layout, lines, measure);
    return measure;
  };
  /**
   * Hands the pictures not drawn yet to other threads, where there are any (`undefined` in place
   * of one drawn here); what they draw is remembered.
   */
  const elsewhere = getRailsElsewhere();
  const handOver =
    elsewhere &&
    ((
      layouts: ReadonlyArray<Layout | undefined>,
      lines: ReadonlyArray<readonly [string, string]>,
    ): RailsHandedOver | undefined => {
      const byLayout = known.get(lines);
      const handed = elsewhere(
        doc,
        layouts.map((l) => (l && !byLayout?.has(JSON.stringify(l)) ? l : undefined)),
        lines,
      );
      return (
        handed && {
          take: (i) => remember(layouts[i] as Layout, lines, handed.take(i)),
          done: () => handed.done(),
        }
      );
    });
  const drawn = (layout: Layout): Drawn => ({
    lines: drawOnce(layout, flow),
    over: over(layout),
  });
  const judged: NonNullable<FlowLayoutStats['judged']> = { tried: [] };
  /**
   * Compares pictures of the diagram, the one to beat first, on their drawn lines, where more than
   * one is worth drawing (`worthDrawing`): gives those, the best first. A picture has to be better
   * than one before it by what a bend is worth (`readingCost`), which is not seen.
   */
  const rank = (pictures: readonly Tried[]): Array<{ picture: Tried; drawn?: Drawn }> => {
    const chosen = worthDrawing(pictures, over, prm);
    const note = (t: Tried, taken: boolean, d?: Drawn): void => {
      judged.tried.push({
        what: t.what,
        box: t.box,
        ...(d ? { counted: count(d) } : {}),
        taken,
      });
    };
    if (chosen.length < 2) {
      for (const t of pictures) note(t, t === chosen[0]);
      return [{ picture: chosen[0] as Tried }];
    }
    // Where other threads can draw, the other pictures are drawn there while this one draws the
    // first of them. A picture's lines are the same wherever they are drawn.
    const handed = handOver?.(
      chosen.map((t, i) => (i > 0 ? t.layout : undefined)),
      flow,
    );
    const ranked: Array<{ picture: Tried; drawn: Drawn }> = [];
    try {
      for (const picture of pictures) {
        const i = chosen.indexOf(picture);
        if (i < 0) {
          note(picture, false);
          continue;
        }
        const lines = (i > 0 ? handed?.take(i) : undefined) ?? drawOnce(picture.layout, flow);
        const d: Drawn = { lines, over: over(picture.layout) };
        const best = ranked[0];
        const better = !best || readingCost(d) < readingCost(best.drawn) - 0.25;
        note(picture, better, d);
        const at = better
          ? 0
          : ranked.findIndex((r, k) => k > 0 && readingCost(d) < readingCost(r.drawn));
        ranked.splice(at < 0 ? ranked.length : at, 0, { picture, drawn: d });
      }
    } finally {
      handed?.done();
    }
    return ranked;
  };
  let ranked = rank([{ ...firstRes, what: 'first', box: '', stats: firstStats }, ...others]);
  // The best are made once more with their longest lines tried shorter.
  const reached: Tried[] = [];
  for (const { picture } of ranked.slice(0, prm.reachFrom)) {
    const t = picture.reach?.();
    const text = t && JSON.stringify(t.layout);
    if (!t || !text || seen.has(text)) continue;
    seen.add(text);
    reached.push(t);
  }
  if (reached.length > 0)
    ranked = rank([(ranked[0] as (typeof ranked)[number]).picture, ...reached]);
  const { picture, drawn: drawnLast } = ranked[0] as (typeof ranked)[number];
  let best: {
    layout: Layout;
    stats: FlowLayoutStats;
    drawn?: Drawn | undefined;
    repair?: Picture['repair'];
    refine?: Picture['refine'];
  } = {
    layout: picture.layout,
    stats: { ...firstStats, ...picture.stats },
    drawn: drawnLast,
    repair: picture.repair,
    refine: picture.refine,
  };
  let refined: FlowLayoutStats['refined'];
  const refineCtx = best.refine;
  if (prm.refineFree > 0 && refineCtx) {
    const startDrawn = best.drawn ?? drawn(best.layout);
    if (!best.drawn) best = { ...best, drawn: startDrawn };
    const ref = refineFree(
      refineCtx,
      best.layout,
      startDrawn,
      best.stats,
      prm,
      doc,
      flow,
      (_doc, layout, lines) => drawOnce(layout, lines),
      over,
      handOver && ((layouts) => handOver(layouts, flow)),
    );
    if (ref) {
      best = {
        ...best,
        layout: ref.layout,
        drawn: ref.drawn,
        stats: { ...best.stats, ...ref.stats },
        repair: ref.repair,
      };
      refined = { rounds: ref.rounds, tried: ref.tried, drawn: ref.drawnCount, taken: ref.taken };
    }
  }
  // Repair border-pin defects only on the chosen winner so candidate comparison stays unchanged
  // and defect-free diagrams incur no constraints.
  if (best.repair) {
    best = { ...best, layout: best.repair(), drawn: undefined, repair: undefined };
  }
  let polished: FlowLayoutStats['polished'];
  if (prm.polish > 0) {
    // the static lines are held to their way as well; a way back may run back
    const kept: Array<readonly [string, string]> = [];
    for (const e of model.edges) {
      if (e.kind !== 1) kept.push([model.ids[e.u] as string, model.ids[e.v] as string]);
    }
    const quick = getQuickRailEvaluator();
    // Where other threads can glance at swaps, they glance at them while this one does too. A
    // glance's lines are the same wherever it is taken: each is taken against the picture drawn
    // last in full, whose routing goes with them.
    const glance = quick
      ? (swaps: readonly Swap[]): Glances => {
          const handed = getGlancesElsewhere()?.(doc, swaps, kept);
          return {
            at: (i) => {
              const { layout, moved } = swaps[i] as Swap;
              return {
                lines: handed ? handed.take(i) : quick(doc, layout, moved, kept),
                over: over(layout),
              };
            },
            done: () => handed?.done(),
          };
        }
      : undefined;
    // the picture taken was drawn before the others: it is not drawn again
    best.drawn?.lines.pin?.();
    const p = polishOrder(
      doc,
      prm,
      best.layout,
      (layout: Layout): Drawn => ({
        lines: drawOnce(layout, kept),
        over: over(layout),
      }),
      glance,
      model,
      // where other threads can draw, the swaps of a round are drawn in full there as well
      handOver &&
        ((layouts) => {
          const handed = handOver(layouts, kept);
          return (
            handed && {
              take: (i) => {
                const lines = handed.take(i);
                return lines && { lines, over: over(layouts[i] as Layout) };
              },
              done: () => handed.done(),
            }
          );
        }),
    );
    best = { ...best, layout: p.layout, drawn: p.drawn };
    polished = { tried: p.tried, looked: p.looked, taken: p.taken, swaps: p.swaps };
  }
  best.drawn?.lines.pin?.();
  return give(best.layout, {
    ...best.stats,
    ...(judged.tried.length > 1 ? { judged } : {}),
    ...(refined ? { refined } : {}),
    ...(polished ? { polished } : {}),
  });
}

/**
 * The pictures of one diagram whose lines are worth drawing, in their order: of those that break
 * the rules least often (`byRules`), leaving out any too large against the screen next to the
 * smallest (`tooLarge`), the `drawMost` that read best by their estimate.
 */
function worthDrawing(
  pictures: readonly Tried[],
  over: (layout: Layout) => number,
  prm: FlowParams,
): Tried[] {
  const kept = pictures.filter((t) => pictures.every((u) => byRules(t.stats, u.stats) <= 0));
  const smallest = Math.min(...kept.map((t) => over(t.layout)));
  const fit = kept.filter((t) => !tooLarge(over(t.layout), smallest, prm.unseen));
  const first = [...fit].sort((t, u) => t.estimate - u.estimate).slice(0, prm.drawMost);
  return fit.filter((t) => first.includes(t));
}

function layoutOnce(
  prm: FlowParams,
  stats: FlowLayoutStats,
  wantOthers: boolean,
  model: Model,
  options?: EngineOptions,
): Picture & {
  collectOthers: (into: Tried[]) => void;
} {
  const own: FlowLayoutStats = {};
  const base = layoutWith(prm, undefined, own, wantOthers, model, options);
  Object.assign(stats, own);
  return {
    layout: base.layout,
    estimate: base.estimate,
    repair: base.repair,
    refine: base.refine,
    reach: base.reach,
    collectOthers(into: Tried[]): void {
      if (!wantOthers) return;
      base.collectOthers(into);
      if (own.evals !== undefined) stats.evals = own.evals;
      /** The diagram laid out anew another way; `more` takes the pictures that follow from that. */
      const anew = (what: Tried['what'], p: FlowParams, more: Tried[]): Tried => {
        const of: FlowLayoutStats = {};
        const other = layoutWith(p, what, of, true, model, options);
        other.collectOthers(more);
        const sides = of.mountSides;
        return {
          what,
          box: '',
          layout: other.layout,
          estimate: other.estimate,
          stats: {
            ...(sides ? { mountSides: sides } : {}),
            unstacked: of.unstacked ?? 0,
            astray: of.astray ?? 0,
          },
          repair: other.repair,
          refine: other.refine,
          reach: other.reach,
        };
      };
      if (prm.likeLate > 0 && (own.alike ?? 0) > 0) {
        // Groups written `like`: the rule is also applied to the arrangement found for the lines alone.
        const more: Tried[] = [];
        into.unshift(anew('late', prm, more));
        into.push(...more);
      }
      if (prm.ahead > 0 && prm.aheadLate > 0) {
        for (const what of ['turned', 'eased'].slice(0, prm.aheadLate) as Array<Tried['what']>) {
          const more: Tried[] = [];
          into.push(anew(what, prm, more), ...more);
        }
      }
      if (prm.round > 0 && model.hasBack) {
        const more: Tried[] = [];
        into.push(anew('straight', { ...prm, round: 0 }, more), ...more);
      }
    },
  };
}

/**
 * Lays the diagram out once. A rule can first be left out of the search, and be applied to the
 * arrangement found without it: that groups written `like` stand one above the other (`late`), or
 * the rule of the arrows (`turned`; `eased`: a small charge takes its place).
 */
function layoutWith(
  prm: FlowParams,
  how: Tried['what'] | undefined,
  stats: FlowLayoutStats,
  wantOthers: boolean,
  model: Model,
  options?: EngineOptions,
): Picture & {
  collectOthers: (into: Tried[]) => void;
} {
  // its own values: they are switched while the second picture is made
  const eng = new Engine(model, { ...prm }, options);
  const names = ['left', 'right', 'top', 'bottom'] as const;
  const late = how === 'late' && eng.alike.length > 0;
  const loose = how === 'turned' || how === 'eased';
  /** The arrangement found without the rule of the arrows: it is drawn under the rule as well. */
  let asFound: (() => void) | undefined;
  const loosen = (): void => {
    if (how === 'turned') eng.prm.ahead = 0;
    if (how === 'eased') eng.prm.aheadFix = prm.upFix;
  };
  /**
   * Arranges with `first`, then, where groups are written `like`, applies that rule to the
   * arrangement.
   *
   * The passes look at a limited number of places and can leave such a group beside the others.
   * In the picture laid out with the rule from the start, the one every other is compared with,
   * it is then stood below them and the passes run once more. The arrangement found for the lines
   * alone stays as the passes leave it: stood right by hand it is no longer that arrangement, and
   * where it does not keep the rule it is not taken (`computeFlowLayout`).
   */
  const settle = (first: () => void): void => {
    if (late) eng.prm.likeOff = 1;
    loosen();
    first();
    if (loose) {
      eng.prm.ahead = prm.ahead;
      eng.prm.aheadFix = prm.aheadFix;
      asFound ??= eng.keep();
      eng.improveAll();
    }
    if (!late) {
      if (eng.stackLike()) eng.improveAll();
      // Piles that the passes leave crossing one another are each made one run of their box.
      if (eng.unstacked() > 0 && eng.stackRuns()) eng.improveAll();
      return;
    }
    eng.prm.likeOff = 0;
    eng.improveAll();
  };
  if (late) eng.prm.likeOff = 1;
  loosen();
  eng.arrangeAll();
  eng.prm.likeOff = 0;
  eng.prm.ahead = prm.ahead;
  eng.prm.aheadFix = prm.aheadFix;
  // The diagram is the first piece with lines. Every other piece is laid out on its own and put in
  // rows below, so that adding one moves nothing else.
  const mainFirst = eng.pieceLined[0] === true;
  let main: Layout = { nodes: rectRecord(), groups: rectRecord() };
  let mainEstimate = 0;
  let mainSides = eng.pinSide.slice();
  /**
   * How often the rules that come before the lines are broken, in the diagram and in the other
   * pieces: by the arrangement (`Engine.unstacked`), and by the rectangles of `finish`
   * (`Engine.misdrawn`, `Engine.astray`).
   */
  const inMain = { unstacked: 0, astray: 0 };
  const inParts = { unstacked: 0, astray: 0 };
  let mainRepairSnap: (() => void) | undefined;
  let back: (() => void) | undefined;
  let firstHasFree = false;
  let stack = false;
  let share = false;
  let reach = false;
  if (mainFirst) {
    settle(() => eng.improveAll());
    main = eng.finish();
    mainEstimate = estimate(eng, main);
    inMain.unstacked = eng.unstacked() + eng.misdrawn;
    inMain.astray = eng.astray;
    mainSides = eng.pinSide.slice();
    if (eng.hasPinDefect(main)) mainRepairSnap = eng.keep();
    stack = prm.peerCost > 0 && prm.usePeers <= 0 && eng.copies.length > 0;
    share = prm.shared > 0 && prm.useShared <= 0 && eng.sharedBoxes.length > 0;
    reach = prm.reach > 0;
    firstHasFree = prm.refineFree > 0 && hasFreeInPiece(eng);
    if (wantOthers && (stack || share || reach || firstHasFree || asFound)) {
      back = eng.keep();
    }
  }
  const parts: Layout[] = [];
  const partRepairSnaps: Array<{ idx: number; piece: number; snap: () => void }> = [];
  for (let i = mainFirst ? 1 : 0; i < eng.pieces.length; i++) {
    eng.usePiece(i);
    settle(() => {
      eng.arrangeRoot();
      eng.improveAll();
    });
    const part = eng.finish();
    inParts.unstacked += eng.unstacked() + eng.misdrawn;
    inParts.astray += eng.astray;
    if (eng.hasPinDefect(part)) {
      partRepairSnaps.push({ idx: parts.length, piece: i, snap: eng.keep() });
    }
    parts.push(part);
  }
  const partsSides = eng.pinSide.slice();
  /** The sides of the nodes on borders: those of the diagram as they were then, the rest as they are now. */
  const sides = (then: Int8Array): Map<string, (typeof names)[number]> => {
    const map = new Map<string, (typeof names)[number]>();
    for (let k = 1; k < model.n; k++) {
      let top = k;
      while ((model.parent[top] as number) > 0) top = model.parent[top] as number;
      const side = (eng.piece[top] === 0 ? then[k] : partsSides[k]) as number;
      if (side >= 0) map.set(model.ids[k] as string, names[side] as (typeof names)[number]);
    }
    return map;
  };
  /** Puts the other pieces in rows below the diagram. */
  const whole = (baseMain: Layout, partList: readonly Layout[] = parts): Layout => {
    if (partList.length === 0) return baseMain;
    const layout: Layout = {
      nodes: Object.assign(rectRecord(), baseMain.nodes),
      groups: Object.assign(rectRecord(), baseMain.groups),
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
    for (const part of partList) {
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
  };
  const makeRepair = (
    baseMain: Layout,
    snap0: (() => void) | undefined,
    useShared: number,
  ): (() => Layout) | undefined => {
    if (!snap0 && partRepairSnaps.length === 0) return undefined;
    return () => {
      let nextMain = baseMain;
      if (snap0) {
        eng.usePiece(0);
        snap0();
        eng.prm.useShared = useShared;
        nextMain = eng.finish(true);
        eng.prm.useShared = 0;
      }
      let nextParts: readonly Layout[] = parts;
      if (partRepairSnaps.length > 0) {
        const repaired = parts.slice();
        for (const p of partRepairSnaps) {
          eng.usePiece(p.piece);
          p.snap();
          repaired[p.idx] = eng.finish(true);
        }
        nextParts = repaired;
      }
      return whole(nextMain, nextParts);
    };
  };
  const layout = whole(main);
  const repair = makeRepair(main, mainRepairSnap, 0);
  stats.evals = eng.evals;
  stats.lines = eng.lines;
  stats.copies = eng.copies.length;
  stats.shared = eng.sharedBoxes.length;
  stats.alike = eng.alike.length;
  stats.unstacked = inMain.unstacked + inParts.unstacked;
  stats.astray = inMain.astray + inParts.astray;
  stats.mountSides = sides(mainSides);

  /** What is noted of a picture laid out another way: the other pieces stay as they are. */
  const noted = (): FlowLayoutStats => ({
    mountSides: sides(eng.pinSide.slice()),
    unstacked: eng.unstacked() + eng.misdrawn + inParts.unstacked,
    astray: eng.astray + inParts.astray,
  });
  const makeRefine = (
    restore: (() => void) | undefined,
    hasFree: boolean,
    usePeers: number,
    useShared: number,
  ): RefineContext | undefined =>
    restore && hasFree && prm.refineFree > 0
      ? {
          eng,
          restore,
          usePeers,
          useShared,
          parts: inParts,
          whole,
          noted,
          makeRepair: (mLayout, snap) => makeRepair(mLayout, snap, useShared),
        }
      : undefined;
  const refine = makeRefine(back, firstHasFree, 0, 0);
  /** The picture of the arrangement the engine holds now. */
  const take = (what: Tried['what'], box: string, peers: number, shared: number): Tried => {
    const candMain = eng.finish();
    const candHasFree = prm.refineFree > 0 && hasFreeInPiece(eng);
    const hasDef = eng.hasPinDefect(candMain);
    const again = reach && what !== 'reached';
    const candSnap = hasDef || candHasFree || again ? eng.keep() : undefined;
    return {
      what,
      box,
      layout: whole(candMain),
      estimate: estimate(eng, candMain),
      stats: noted(),
      repair: makeRepair(candMain, hasDef ? candSnap : undefined, shared),
      refine: makeRefine(candSnap, candHasFree, peers, shared),
      reach: again ? makeReach(candSnap, box, peers, shared) : undefined,
    };
  };
  /**
   * From an arrangement noted, with the longest lines tried shorter, the boxes inside following
   * (`Engine.reachLines`).
   */
  const makeReach =
    (restore: (() => void) | undefined, box: string, peers: number, shared: number) =>
    (): Tried | undefined => {
      if (!restore) return undefined;
      eng.usePiece(0);
      restore();
      eng.prm.usePeers = peers;
      eng.prm.useShared = shared;
      const moved = eng.reachLines(prm.reach, prm.reachRounds);
      const picture = moved ? take('reached', box, peers, shared) : undefined;
      eng.prm.usePeers = 0;
      eng.prm.useShared = 0;
      return picture;
    };
  const collectOthers = (into: Tried[]): void => {
    if (!back || (!stack && !share && !asFound)) return;
    if (parts.length > 0) {
      // Laying out secondary pieces called `usePiece(i)` and `arrangeRoot()` / `improveAll()`,
      // mutating `active` / `rootIso` (which `keep()` does not snapshot) and the engine's orders;
      // switch back to piece 0 and restore its saved arrangement before trying alternatives.
      eng.usePiece(0);
      back();
    }
    if (asFound && how) {
      asFound();
      into.push(take(how, '', 0, 0));
      back();
    }
    // The same picture laid out another way, and what follows from that.
    const lay = (what: Tried['what'], peers: number, shared: number): void => {
      eng.prm.usePeers = peers;
      eng.prm.useShared = shared;
      if (shared > 0) eng.flatten(eng.sharedBoxes[shared - 1]?.box ?? 0);
      eng.improveAll();
      const box = shared > 0 ? (model.ids[eng.sharedBoxes[shared - 1]?.box ?? 0] ?? '') : '';
      into.push(take(what, box, peers, shared));
      eng.prm.usePeers = 0;
      eng.prm.useShared = 0;
      back();
    };
    if (stack) lay('stacked', 1, 0);
    if (share) for (let k = 1; k <= eng.sharedBoxes.length; k++) lay('shared', 0, k);
    stats.evals = eng.evals;
  };
  return {
    layout,
    estimate: mainEstimate,
    repair,
    refine,
    reach: reach && back ? makeReach(back, '', 0, 0) : undefined,
    collectOthers,
  };
}
