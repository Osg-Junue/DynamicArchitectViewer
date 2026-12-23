import type { DavDocument } from '../model/types';
import type { Layout } from './metrics';

/** A line longer than so many units (of the length of lines) is long: each unit beyond is counted apart. */
export const LONG = 3;

/** Drawn overview rail metrics returned by the registered scene rail evaluator. */
export interface RailMeasure {
  crossings: number;
  sharedCrossings: number;
  railBends: number;
  /** Of those, the turns beyond the second of a rail: each is one more to find where it goes on. */
  railWinds: number;
  /** How often a rail runs through a zone that neither of its ends is in. */
  zonesPassed: number;
  railLen: number;
  /** How far the rails run beyond `LONG`, each for itself, in the units of `railLen`. */
  railLong: number;
  railLeft: number;
  /**
   * How far the lines of the flow that were asked about lead to the left or upwards along their
   * drawn rails, in px. Only measured when the evaluator is given those lines.
   */
  flowAgainst?: number;
  /** How many connections that are not written the rails read as (`scene/readings.ts`). */
  misread?: number;
  /**
   * At how many nodes the flow asked about turns: no line leads on from the node the way one came
   * in. Only measured when the evaluator is given those lines.
   */
  flowTurns?: number;
  y1: number;
}

/** `flow`: lines of the flow as [from, to], to measure how far they lead against their natural way. */
export type RailEvaluator = (
  doc: DavDocument,
  layout: Layout,
  flow?: ReadonlyArray<readonly [string, string]>,
) => RailMeasure;

let railEvaluator: RailEvaluator | undefined;

/**
 * Registers the scene-layer rail evaluator used by `computeLayout` to measure real drawn
 * overview rails without creating a `layout/ -> scene/` import edge.
 */
export function registerRailEvaluator(evaluator: RailEvaluator | undefined): void {
  railEvaluator = evaluator;
}

/** Returns the currently registered rail evaluator, if any. */
export function getRailEvaluator(): RailEvaluator | undefined {
  return railEvaluator;
}

/** The pictures `RailsElsewhere` was handed, as their lines are drawn on other threads. */
export interface RailsHandedOver {
  /**
   * The measure of picture `i`, the same as the rail evaluator gives here, waiting for it while
   * another thread draws it; `undefined` where no other thread has started it or one failed,
   * and it is then drawn here.
   */
  take(i: number): RailMeasure | undefined;
  /** Nothing more will be asked for: no other thread starts what it has not started. */
  done(): void;
}

/**
 * Hands the other pictures a layout compares to other threads before the first is drawn here,
 * or gives `undefined` where no other thread can draw. `undefined` in place of a picture that is
 * drawn here or not at all. Only Node has one (`exporter/threads.ts`).
 */
export type RailsElsewhere = (
  doc: DavDocument,
  layouts: ReadonlyArray<Layout | undefined>,
  flow: ReadonlyArray<readonly [string, string]>,
) => RailsHandedOver | undefined;

let railsElsewhere: RailsElsewhere | undefined;

export function registerRailsElsewhere(handOver: RailsElsewhere | undefined): void {
  railsElsewhere = handOver;
}

/**
 * The lines of several pictures of one diagram, each drawn when it is asked for. Where other threads
 * can draw, all but the first are drawn there meanwhile: a picture's lines are the same wherever they
 * are drawn. `undefined` from `take` only where no evaluator is registered.
 */
export function drawInTurn(
  doc: DavDocument,
  layouts: readonly Layout[],
  flow: ReadonlyArray<readonly [string, string]>,
): RailsHandedOver {
  const handed =
    layouts.length > 1
      ? railsElsewhere?.(
          doc,
          layouts.map((layout, i) => (i > 0 ? layout : undefined)),
          flow,
        )
      : undefined;
  return {
    take: (i) =>
      (i > 0 ? handed?.take(i) : undefined) ?? railEvaluator?.(doc, layouts[i] as Layout, flow),
    done: () => handed?.done(),
  };
}
