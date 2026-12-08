import { runScript } from './lines';
import { OUTLINE_SCRIPT_USAGE, runOutline } from './outline';

/** The script of the `dav-reading` skill, `dav-outline.mjs`. */
runScript(OUTLINE_SCRIPT_USAGE, () => runOutline(process.argv.slice(2)));
