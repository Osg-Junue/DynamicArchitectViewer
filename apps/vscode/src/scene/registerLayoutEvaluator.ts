import { registerQuickRailEvaluator, registerRailEvaluator } from '../layout/routerHook';
import { measureRoutedRails, measureRoutedRailsQuickly } from './layoutRouter';

registerRailEvaluator(measureRoutedRails);
registerQuickRailEvaluator(measureRoutedRailsQuickly);
