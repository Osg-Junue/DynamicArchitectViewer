import { serveThreads, startThreads } from '../exporter/threads';
import { runCli } from './main';

/** Set by the build to the version of the npm package. */
declare const __DAV_VERSION__: string;

/**
 * The file the `dav` command of the npm package runs. It also runs as each of the threads the
 * layout draws on (`exporter/threads.ts`), which are started from this file.
 */
if (!serveThreads()) {
  startThreads(new URL(import.meta.url));
  process.exitCode = await runCli(process.argv.slice(2), __DAV_VERSION__);
}
