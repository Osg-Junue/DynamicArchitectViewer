import type { DavDocument } from '../model/types';
import type { Layout } from './metrics';

/** Drawn overview rail metrics returned by the registered scene rail evaluator. */
export interface RailMeasure {
  crossings: number;
  sharedCrossings: number;
  railBends: number;
  railLen: number;
  railLeft: number;
  /**
   * How far the lines of the flow that were asked about lead to the left or upwards along their
   * drawn rails, in px. Only measured when the evaluator is given those lines.
   */
  flowAgainst?: number;
  /**
   * Flow lines asked about whose drawn rail bends at least twice, or bends while leading against
   * the flow: `[from, to, bends, againstPx]` in the flow direction asked about.
   */
  bentFlow?: ReadonlyArray<readonly [string, string, number, number]>;
  /** Two nodes, as `a|b` with `a < b`, rails of which cross each other: how many times. */
  tangled?: ReadonlyMap<string, number>;
  /** How many rail ends stand less than two rail widths from the next on the same face of a node. */
  crowdedEnds?: number;
  y1: number;
  /** Restores the scene router's 1-slot cache to this routed layout so `resolveView` hits cache. */
  pin?: () => void;
}

/**
 * What the router reads of a node's label and `sub`: one number, the same for any two texts it
 * keeps its rails as clear of. The layout sees those texts through the router alone, so the
 * layout key holds this number in their place (`drawnKey` in `layout/index.ts`).
 */
export type RailTextReader = (label: string, sub: string | undefined) => number;

let railTextReader: RailTextReader | undefined;

export function registerRailTextReader(reader: RailTextReader | undefined): void {
  railTextReader = reader;
}

export function getRailTextReader(): RailTextReader | undefined {
  return railTextReader;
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
   * and it is then drawn here. Pinned, the router here keeps the routing made there.
   */
  take(i: number): RailMeasure | undefined;
  /** Picture `i` will not be asked for: no other thread starts it. */
  skip(i: number): void;
  /** Nothing more will be asked for: no other thread starts what it has not started. */
  done(): void;
}

/**
 * Hands the other pictures a layout compares to other threads before the first is drawn here,
 * or gives `undefined` where no other thread can draw. `undefined` in place of a picture that is
 * not to be drawn unless a picture taken before it makes it worth drawing: it is drawn here if
 * it is. Only Node has one (`exporter/threads.ts`).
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

export function getRailsElsewhere(): RailsElsewhere | undefined {
  return railsElsewhere;
}

/**
 * Measures a layout quickly, against the layout last measured in full by the rail evaluator:
 * only the links at the `moved` nodes are routed again.
 */
export type QuickRailEvaluator = (
  doc: DavDocument,
  layout: Layout,
  moved: readonly string[],
  flow?: ReadonlyArray<readonly [string, string]>,
) => RailMeasure;

let quickRailEvaluator: QuickRailEvaluator | undefined;

export function registerQuickRailEvaluator(evaluator: QuickRailEvaluator | undefined): void {
  quickRailEvaluator = evaluator;
}

export function getQuickRailEvaluator(): QuickRailEvaluator | undefined {
  return quickRailEvaluator;
}

/** The layouts `GlancesElsewhere` was handed, as they are measured quickly on other threads too. */
export interface GlancesHandedOver {
  /**
   * The quick measure of layout `i`, the same as the quick rail evaluator gives here: as another
   * thread measured it, or measured here.
   */
  take(i: number): RailMeasure;
  /** Nothing more will be asked for: no other thread starts what it has not started. */
  done(): void;
}

/**
 * Hands the layouts polishing measures quickly, each with the nodes moved in it, to other threads
 * as well, or gives `undefined` where no other thread can measure them. Each is measured against
 * the layout last measured in full here. Only Node has one (`exporter/threads.ts`).
 */
export type GlancesElsewhere = (
  doc: DavDocument,
  swaps: ReadonlyArray<{ layout: Layout; moved: readonly string[] }>,
  flow: ReadonlyArray<readonly [string, string]>,
) => GlancesHandedOver | undefined;

let glancesElsewhere: GlancesElsewhere | undefined;

export function registerGlancesElsewhere(handOver: GlancesElsewhere | undefined): void {
  glancesElsewhere = handOver;
}

export function getGlancesElsewhere(): GlancesElsewhere | undefined {
  return glancesElsewhere;
}
