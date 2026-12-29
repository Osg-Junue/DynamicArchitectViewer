/** EXPERIMENT (gz1): knobs read once from the environment variable `GZ` (JSON). Not for the product. */
export const GZ: Record<string, number> = (() => {
  try {
    const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process
      ?.env?.GZ;
    return env ? (JSON.parse(env) as Record<string, number>) : {};
  } catch {
    return {};
  }
})();
