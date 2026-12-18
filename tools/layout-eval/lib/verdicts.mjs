// Judgments of pictures, kept beside a comparison in verdicts/<judge>.json:
//   { "judge": "claude", "blind": false,
//     "verdicts": { "<diagram>": { "better": "A" | "B" | "even", "reason": "...", "confidence": "high" | "low" } } }
// Files that name the same judge (one per batch of pictures) are taken together. A blind judge saw
// the pairs of blind/ and names "left" or "right"; blind.json there says which
// version stood left, and `load` turns its verdicts into A and B.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VALID = new Set(['A', 'B', 'even']);

/** { [judge]: { blind, verdicts: { [name]: { better: 'A'|'B'|'even', reason, confidence, left?: 'A'|'B' } } } } */
export function load(dir) {
  const vdir = resolve(dir, 'verdicts');
  if (!existsSync(vdir)) return {};
  const blindMap = existsSync(resolve(dir, 'blind/blind.json'))
    ? JSON.parse(readFileSync(resolve(dir, 'blind/blind.json'), 'utf8'))
    : {};
  const out = {};
  for (const f of readdirSync(vdir)
    .filter((f) => f.endsWith('.json'))
    .sort()) {
    const j = JSON.parse(readFileSync(resolve(vdir, f), 'utf8'));
    const judge = j.judge ?? f.replace(/\.json$/, '');
    const verdicts = {};
    for (const [name, v] of Object.entries(j.verdicts ?? {})) {
      let better = v.better;
      // the version that stood left in the blind pair, for reading a reason that says left or right
      const left = j.blind ? blindMap[name] : undefined;
      if (j.blind && (better === 'left' || better === 'right')) {
        if (!left) throw new Error(`${f}: ${name} has no blind pair`);
        better = (better === 'left') === (left === 'A') ? 'A' : 'B';
      }
      if (!VALID.has(better)) throw new Error(`${f}: ${name}: "better" is ${v.better}`);
      verdicts[name] = {
        better,
        reason: v.reason ?? '',
        confidence: v.confidence,
        ...(left ? { left } : {}),
      };
    }
    // a judge may write several files (one per batch of pictures): they are taken together
    const seen = out[judge] ?? { blind: !!j.blind, verdicts: {} };
    Object.assign(seen.verdicts, verdicts);
    out[judge] = seen;
  }
  return out;
}

/** How many pictures each judge found better in A, in B, or about the same; and where the judges disagree. */
export function tally(all) {
  const judges = Object.keys(all);
  const counts = Object.fromEntries(
    judges.map((j) => {
      const c = { A: 0, B: 0, even: 0 };
      for (const v of Object.values(all[j].verdicts)) c[v.better]++;
      return [j, c];
    }),
  );
  const names = new Set(judges.flatMap((j) => Object.keys(all[j].verdicts)));
  const disputed = [...names].filter(
    (n) => new Set(judges.map((j) => all[j].verdicts[n]?.better).filter(Boolean)).size > 1,
  );
  return { counts, disputed };
}
