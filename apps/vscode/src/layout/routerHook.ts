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
