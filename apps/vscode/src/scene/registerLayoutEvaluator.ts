import { registerRailEvaluator } from '../layout/routerHook';
import { measureRoutedRails } from './layoutRouter';

registerRailEvaluator(measureRoutedRails);
