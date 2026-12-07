import { NODE_SIZE } from '../layout/metrics';
import {
  registerQuickRailEvaluator,
  registerRailEvaluator,
  registerRailTextReader,
} from '../layout/routerHook';
import { measureRoutedRails, measureRoutedRailsQuickly } from './layoutRouter';
import { nodeLabelBoxWidth } from './rails';

registerRailEvaluator(measureRoutedRails);
registerQuickRailEvaluator(measureRoutedRailsQuickly);
// A rail reads the box at the width of the node's rectangle: every node of a layout is
// `NODE_SIZE.width` wide (`Engine.finish`; `layoutCache.test.ts` holds it on the fixtures).
registerRailTextReader((label, sub) => nodeLabelBoxWidth(label, sub, NODE_SIZE.width));
