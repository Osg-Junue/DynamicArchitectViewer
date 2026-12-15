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
  type Counted,
  type Drawn,
  drawnBetter,
  type FlowLayoutStats,
  type Tried,
  tooLarge,
} from './flow/judge';
import { buildModel, type Model } from './flow/model';
import { DEFAULT_FLOW_PARAMS, type FlowParams } from './flow/params';
import { type Glances, polishOrder, type Swap } from './flow/polish';
import { hasFreeInPiece, type RefineContext, refineFree } from './flow/refineFree';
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
 * rule of groups written `like` (below) no less.
 *
 * Where sibling groups are copies of one another at the same stage of the flow, the diagram is
 * laid out a second time with the copies one above the other; where groups drawn alike share a
 * box, with that box between them. The longest line is also tried shorter, the boxes inside
 * following (`Engine.reachLines`). Where lines lead back, as a response does, it is laid out with
 * those lines judged round the boxes in their way, and once with them judged straight
 * (`Engine.roundabout`). The lines of each picture are drawn, and another picture is
 * taken only if its lines are no worse in any respect and better in one (`drawnBetter`; a bend
 * more passes for each crossing fewer).
 *
 * That groups written `like` stand one above the other is a rule, and comes before the lines: a
 * picture in which more of them do not stand so is never taken, and one in which fewer do not
 * always is.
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
  const arrange = (
    p: FlowParams,
    into: FlowLayoutStats,
    others?: Tried[],
  ): {
    layout: Layout;
    repair?: (() => Layout) | undefined;
    refine?: RefineContext | undefined;
  } => {
    const plain = layoutOnce({ ...p, fold: 0 }, into, Boolean(others), model, options);
    // Nothing to fold: no box holds a single line that is too large for the screen.
    if (p.fold <= 0 || over(plain.layout) <= 1 + 1e-6 || (into.lines ?? 0) === 0) {
      if (others) plain.collectOthers(others);
      return { layout: plain.layout, repair: plain.repair, refine: plain.refine };
    }
    const folded: FlowLayoutStats = {};
    const fitted = layoutOnce(p, folded, Boolean(others), model, options);
    // Folding is for the screen's sake: it never breaks the rule of groups written `like` more often.
    if (
      (folded.unstacked ?? 0) > (into.unstacked ?? 0) ||
      over(fitted.layout) >= over(plain.layout) - 1e-6
    ) {
      if (others) plain.collectOthers(others);
      return { layout: plain.layout, repair: plain.repair, refine: plain.refine };
    }
    if (others) fitted.collectOthers(others);
    Object.assign(into, folded);
    return { layout: fitted.layout, repair: fitted.repair, refine: fitted.refine };
  };
  const give = (layout: Layout, from: FlowLayoutStats): Layout => {
    if (stats) Object.assign(stats, from);
    return layout;
  };
  const compare =
    (prm.peerCost > 0 && prm.usePeers <= 0) ||
    (prm.shared > 0 && prm.useShared <= 0) ||
    (prm.round > 0 && model.hasBack) ||
    prm.likeLate > 0;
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
  if (!draw || (others.length === 0 && prm.polish <= 0 && prm.refineFree <= 0)) {
    return give(firstRes.repair ? firstRes.repair() : first, firstStats);
  }
  const count = (d: Drawn): Counted => ({
    crossings: d.lines.crossings,
    sharedCrossings: d.lines.sharedCrossings,
    bends: d.lines.railBends,
    length: d.lines.railLen,
    against: d.lines.flowAgainst ?? 0,
    over: d.over,
  });
  let best: {
    layout: Layout;
    stats: FlowLayoutStats;
    drawn?: Drawn | undefined;
    repair?: (() => Layout) | undefined;
    refine?: RefineContext | undefined;
  } = {
    layout: first,
    stats: firstStats,
    repair: firstRes.repair,
    refine: firstRes.refine,
  };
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
          skip: (i) => handed.skip(i),
          done: () => handed.done(),
        }
      );
    });
  const drawn = (layout: Layout): Drawn => ({
    lines: drawOnce(layout, flow),
    over: over(layout),
  });
  let judged: NonNullable<FlowLayoutStats['judged']> | undefined;
  if (others.length > 0) {
    // Where other threads can draw, the other pictures are drawn there while this one draws the
    // first: those that are drawn as long as the first is the best (see below). A picture's lines
    // are the same wherever they are drawn.
    const firstOver = over(first);
    const handed = getRailsElsewhere()?.(
      doc,
      others.map((t) => {
        const apart = (t.stats.unstacked ?? 0) - (firstStats.unstacked ?? 0);
        const refused =
          apart > 0 || (apart === 0 && tooLarge(over(t.layout), firstOver, prm.unseen));
        return refused ? undefined : t.layout;
      }),
      flow,
    );
    try {
      const firstDrawn = drawn(first);
      best = {
        layout: first,
        stats: firstStats,
        drawn: firstDrawn,
        repair: firstRes.repair,
        refine: firstRes.refine,
      };
      judged = { first: count(firstDrawn), tried: [] };
      for (const [i, t] of others.entries()) {
        const apart = (t.stats.unstacked ?? 0) - (best.stats.unstacked ?? 0);
        // A picture that cannot be taken is not drawn: one in which more groups written `like`
        // stand apart, or one too large against the screen, whatever its lines (`drawnBetter`).
        const size = over(t.layout);
        if (apart > 0 || (apart === 0 && tooLarge(size, (best.drawn as Drawn).over, prm.unseen))) {
          handed?.skip(i);
          judged.tried.push({ what: t.what, box: t.box, taken: false });
          continue;
        }
        const d: Drawn = {
          lines: remember(t.layout, flow, handed?.take(i)) ?? drawOnce(t.layout, flow),
          over: size,
        };
        const taken =
          apart !== 0
            ? apart < 0
            : drawnBetter(d, best.drawn as Drawn, prm.bendFor, prm.unseen, prm.bendPerCross);
        judged.tried.push({ what: t.what, box: t.box, counted: count(d), taken });
        if (taken)
          best = {
            layout: t.layout,
            stats: { ...firstStats, ...t.stats },
            drawn: d,
            repair: t.repair,
            refine: t.refine,
          };
      }
    } finally {
      handed?.done();
    }
  }
  let refined: FlowLayoutStats['refined'];
  const refineCtx = best.refine;
  if (prm.refineFree > 0 && refineCtx) {
    const startDrawn = best.drawn ?? drawn(best.layout);
    if (!best.drawn) best = { ...best, drawn: startDrawn };
    const ref = refineFree(
      refineCtx,
      best.layout,
      startDrawn,
      best.stats.unstacked ?? 0,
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
    ...(judged ? { judged } : {}),
    ...(refined ? { refined } : {}),
    ...(polished ? { polished } : {}),
  });
}

function layoutOnce(
  prm: FlowParams,
  stats: FlowLayoutStats,
  wantOthers: boolean,
  model: Model,
  options?: EngineOptions,
): {
  layout: Layout;
  collectOthers: (into: Tried[]) => void;
  repair?: (() => Layout) | undefined;
  refine?: RefineContext | undefined;
} {
  const own: FlowLayoutStats = {};
  const base = layoutWith(prm, false, own, wantOthers, model, options);
  Object.assign(stats, own);
  return {
    layout: base.layout,
    repair: base.repair,
    refine: base.refine,
    collectOthers(into: Tried[]): void {
      if (!wantOthers) return;
      base.collectOthers(into);
      if (own.evals !== undefined) stats.evals = own.evals;
      /** The diagram laid out anew another way; `more` takes the pictures that follow from that. */
      const anew = (what: 'late' | 'straight', p: FlowParams, more: Tried[]): Tried => {
        const of: FlowLayoutStats = {};
        const other = layoutWith(p, what === 'late', of, true, model, options);
        other.collectOthers(more);
        const sides = of.mountSides;
        return {
          what,
          box: '',
          layout: other.layout,
          stats: { ...(sides ? { mountSides: sides } : {}), unstacked: of.unstacked ?? 0 },
          repair: other.repair,
          refine: other.refine,
        };
      };
      if (prm.likeLate > 0 && (own.alike ?? 0) > 0) {
        // Groups written `like`: the rule is also applied to the arrangement found for the lines alone.
        const more: Tried[] = [];
        into.unshift(anew('late', prm, more));
        into.push(...more);
      }
      if (prm.round > 0 && model.hasBack) {
        const more: Tried[] = [];
        into.push(anew('straight', { ...prm, round: 0 }, more), ...more);
      }
    },
  };
}

/**
 * Lays the diagram out once. With `lineFirst`, groups written `like` are first arranged for the
 * lines alone, and the rule that they stand one above the other is applied to that arrangement.
 */
function layoutWith(
  prm: FlowParams,
  lineFirst: boolean,
  stats: FlowLayoutStats,
  wantOthers: boolean,
  model: Model,
  options?: EngineOptions,
): {
  layout: Layout;
  collectOthers: (into: Tried[]) => void;
  repair?: (() => Layout) | undefined;
  refine?: RefineContext | undefined;
} {
  // its own values: they are switched while the second picture is made
  const eng = new Engine(model, { ...prm }, options);
  const names = ['left', 'right', 'top', 'bottom'] as const;
  const late = lineFirst && eng.alike.length > 0;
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
    first();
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
  eng.arrangeAll();
  eng.prm.likeOff = 0;
  // The diagram is the first piece with lines. Every other piece is laid out on its own and put in
  // rows below, so that adding one moves nothing else.
  const mainFirst = eng.pieceLined[0] === true;
  let main: Layout = { nodes: rectRecord(), groups: rectRecord() };
  let mainSides = eng.pinSide.slice();
  /**
   * Where the rule of groups written `like` is broken: in the diagram, in the other pieces
   * (`Engine.unstacked`, and what the rectangles of `finish` break: `Engine.misdrawn`).
   */
  let mainApart = 0;
  let partsApart = 0;
  let mainRepairSnap: (() => void) | undefined;
  let back: (() => void) | undefined;
  let firstHasFree = false;
  let stack = false;
  let share = false;
  let reach = false;
  if (mainFirst) {
    settle(() => eng.improveAll());
    main = eng.finish();
    mainApart = eng.unstacked() + eng.misdrawn;
    mainSides = eng.pinSide.slice();
    if (eng.hasPinDefect(main)) mainRepairSnap = eng.keep();
    stack = prm.peerCost > 0 && prm.usePeers <= 0 && eng.copies.length > 0;
    share = prm.shared > 0 && prm.useShared <= 0 && eng.sharedBoxes.length > 0;
    reach = prm.reach > 0 && !lineFirst;
    firstHasFree = prm.refineFree > 0 && hasFreeInPiece(eng);
    if (wantOthers && (stack || share || reach || firstHasFree)) {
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
    partsApart += eng.unstacked() + eng.misdrawn;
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
  stats.unstacked = mainApart + partsApart;
  stats.mountSides = sides(mainSides);

  /** What is noted of a picture laid out another way: the other pieces stay as they are. */
  const noted = (): FlowLayoutStats => ({
    mountSides: sides(eng.pinSide.slice()),
    unstacked: eng.unstacked() + eng.misdrawn + partsApart,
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
          partsApart,
          whole,
          noted,
          makeRepair: (mLayout, snap) => makeRepair(mLayout, snap, useShared),
        }
      : undefined;
  const refine = makeRefine(back, firstHasFree, 0, 0);
  const collectOthers = (into: Tried[]): void => {
    if (!back || (!stack && !share && !reach)) return;
    if (parts.length > 0) {
      // Laying out secondary pieces called `usePiece(i)` and `arrangeRoot()` / `improveAll()`,
      // mutating `active` / `rootIso` (which `keep()` does not snapshot) and the engine's orders;
      // switch back to piece 0 and restore its saved arrangement before trying alternatives.
      eng.usePiece(0);
      back();
    }
    // The same picture laid out another way, and what follows from that.
    const lay = (what: Tried['what'], peers: number, shared: number): void => {
      eng.prm.usePeers = peers;
      eng.prm.useShared = shared;
      if (shared > 0) eng.flatten(eng.sharedBoxes[shared - 1]?.box ?? 0);
      eng.improveAll();
      const box = shared > 0 ? (model.ids[eng.sharedBoxes[shared - 1]?.box ?? 0] ?? '') : '';
      const candMain = eng.finish();
      const candHasFree = prm.refineFree > 0 && hasFreeInPiece(eng);
      const hasDef = eng.hasPinDefect(candMain);
      const candSnap = hasDef || candHasFree ? eng.keep() : undefined;
      into.push({
        what,
        box,
        layout: whole(candMain),
        stats: noted(),
        repair: makeRepair(candMain, hasDef ? candSnap : undefined, shared),
        refine: makeRefine(candSnap, candHasFree, peers, shared),
      });
      eng.prm.usePeers = 0;
      eng.prm.useShared = 0;
      back();
    };
    if (stack) lay('stacked', 1, 0);
    if (share) for (let k = 1; k <= eng.sharedBoxes.length; k++) lay('shared', 0, k);
    if (reach) {
      // The longest lines tried shorter, the boxes inside following (once, not again for the
      // arrangement made for the lines alone where groups are written `like`).
      if (eng.reachLines(prm.reach, prm.reachRounds)) {
        const candMain = eng.finish();
        const candHasFree = prm.refineFree > 0 && hasFreeInPiece(eng);
        const hasDef = eng.hasPinDefect(candMain);
        const candSnap = hasDef || candHasFree ? eng.keep() : undefined;
        into.push({
          what: 'reached',
          box: '',
          layout: whole(candMain),
          stats: noted(),
          repair: makeRepair(candMain, hasDef ? candSnap : undefined, 0),
          refine: makeRefine(candSnap, candHasFree, 0, 0),
        });
      }
      back();
    }
    stats.evals = eng.evals;
  };
  return { layout, collectOthers, repair, refine };
}
