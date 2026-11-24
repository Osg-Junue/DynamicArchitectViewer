import type { DavDocument } from '../model/types';
import type { Layout } from './metrics';

/** Drawn overview rail metrics returned by the registered scene rail evaluator. */
export interface RailMeasure {
  crossings: number;
  sharedCrossings: number;
  railBends: number;
  railLen: number;
  railLeft: number;
  y1: number;
  /** Restores the scene router's 1-slot cache to this routed layout so `resolveView` hits cache. */
  pin?: () => void;
}

export type RailEvaluator = (doc: DavDocument, layout: Layout) => RailMeasure;

/** Optional per-container diagnostic trace emitted during budgeted layout selection. */
export interface ContainerSelectionLog {
  pass: string;
  container: string;
  depth: number;
  nBlocks: number;
  rawGenerated: number;
  localValid: number;
  estEvaluated: number;
  predGain: number;
  predParetoGain: number;
  routedNow: number;
  testedCandidates: number;
  accepted: boolean;
  reason: string;
  selectedCid: string;
  decidedBy?: string;
  remainingInMargin?: number;
  winnerDesc?: string;
  deltaY1Step?: number;
  deltaY1VsHead?: number;
}

export type SelectionLogRecorder = (entry: ContainerSelectionLog) => void;

let railEvaluator: RailEvaluator | undefined;
let selectionLogRecorder: SelectionLogRecorder | undefined;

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

/** Registers an optional diagnostic recorder for per-container selection traces. */
export function setSelectionLogRecorder(recorder: SelectionLogRecorder | undefined): void {
  selectionLogRecorder = recorder;
}

/** Returns the active per-container selection trace recorder, if any. */
export function getSelectionLogRecorder(): SelectionLogRecorder | undefined {
  return selectionLogRecorder;
}
