import { CHECK_SCRIPT_USAGE, runCheck } from './check';
import { runScript } from './lines';

/** The script of the `dav-diagrams` skill, `dav-check.mjs`. */
runScript(CHECK_SCRIPT_USAGE, () => runCheck(process.argv.slice(2)));
