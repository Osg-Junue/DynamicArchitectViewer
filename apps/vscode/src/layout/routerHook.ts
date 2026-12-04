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
  y1: number;
  /** Restores the scene router's 1-slot cache to this routed layout so `resolveView` hits cache. */
  pin?: () => void;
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
