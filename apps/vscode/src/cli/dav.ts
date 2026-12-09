import { glanceOnThreads, serveThreads, startThreads } from '../exporter/threads';
import { exportTask } from './export';
import { runCli } from './main';

/** Set by the build to the version of the npm package. */
declare const __DAV_VERSION__: string;

/**
 * The file the `dav` command of the npm package runs. It also runs as each of the threads the
 * command exports and draws on (`exporter/threads.ts`), which are started from this file.
 */
if (!serveThreads({ export: exportTask })) {
  const threads = startThreads(new URL(import.meta.url));
  if (threads) glanceOnThreads(threads);
  process.exitCode = await runCli(process.argv.slice(2), __DAV_VERSION__);
}
