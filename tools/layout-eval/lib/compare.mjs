// Totals of several versions over the diagrams every one of them draws, and which of the gallery's
// pictures two versions draw otherwise.
import { readFileSync } from 'node:fs';
import { svgOf } from './draw.mjs';
import { parseSvg } from './meter.mjs';

export const DEFECTS = ['stations', 'through', 'overName', 'outside', 'zones', 'misread'];

/** The diagrams every version drew without an error, of the given sets. */
export function common(draws, sets) {
  const first = draws[0].results;
  return Object.keys(first).filter(
    (n) => sets.includes(first[n].set) && draws.every((d) => d.results[n] && !d.results[n].error),
  );
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[s.length >> 1] : 0;
};

/** One row of totals for each version; ratios (area, length) against the first. */
export function totals(draws, names) {
  const base = draws[0].results;
  return draws.map((d, i) => {
    const r = d.results;
    const sum = (k) => names.reduce((s, n) => s + r[n][k], 0);
    const gm = (k) =>
      Math.exp(
        names.reduce((s, n) => s + Math.log((r[n][k] + 1) / (base[n][k] + 1)), 0) / names.length,
      );
    const work = sum('work');
    let better = 0;
    let worse = 0;
    if (i) {
      const prev = draws[i - 1].results;
      for (const n of names) {
        const dc = r[n].crossings - prev[n].crossings;
        if (dc < 0) better++;
        if (dc > 0) worse++;
      }
    }
    const defects = Object.fromEntries(
      DEFECTS.map((k) => [k, names.reduce((s, n) => s + (r[n].defects?.[k] ?? 0), 0)]),
    );
    return {
      version: d.version.label,
      diagrams: names.length,
      crossings: sum('crossings'),
      noCrossing: names.filter((n) => r[n].crossings === 0).length,
      overlapping: sum('overlapping'),
      beside: sum('beside'),
      bends: sum('bends'),
      upPct: work ? +((100 * sum('up')) / work).toFixed(1) : 0,
      leftPct: work ? +((100 * sum('left')) / work).toFixed(1) : 0,
      backPct: work ? +((100 * sum('back')) / work).toFixed(1) : 0,
      startsLow: names.filter((n) => r[n].startY != null && r[n].startY > 0.5).length,
      area: +gm('area').toFixed(3),
      length: +gm('length').toFixed(3),
      msMedian: median(names.map((n) => r[n].ms)),
      crossingsBetter: better,
      crossingsWorse: worse,
      defects,
    };
  });
}

/** Where the nodes stand, by the column and the row they are in (spacing aside). */
const gridOf = ({ nodes }) => {
  const v = Object.entries(nodes).sort(([a], [b]) => (a < b ? -1 : 1));
  const xs = [...new Set(v.map(([, n]) => Math.round(n.cx)))].sort((a, b) => a - b);
  const ys = [...new Set(v.map(([, n]) => Math.round(n.cy)))].sort((a, b) => a - b);
  return v
    .map(([k, n]) => `${k}:${xs.indexOf(Math.round(n.cx))},${ys.indexOf(Math.round(n.cy))}`)
    .join(' ');
};
const railsOf = ({ edges }) => JSON.stringify(edges.map((e) => [e.ids.join(','), e.lines.length]));

/**
 * How each gallery picture of B differs from A: 'identical' (the same bytes), 'drawing' (the same
 * arrangement and lines, drawn otherwise), 'spacing' (nodes in the same rows and columns, lines
 * aside), or 'arrangement' (nodes elsewhere).
 */
export function changes(a, b, names) {
  const out = {};
  for (const n of names) {
    const sa = readFileSync(svgOf(a.version, n), 'utf8');
    const sb = readFileSync(svgOf(b.version, n), 'utf8');
    if (sa === sb) {
      out[n] = 'identical';
      continue;
    }
    const pa = parseSvg(sa);
    const pb = parseSvg(sb);
    if (gridOf(pa) !== gridOf(pb)) out[n] = 'arrangement';
    else if (railsOf(pa) !== railsOf(pb) || JSON.stringify(pa.nodes) !== JSON.stringify(pb.nodes))
      out[n] = 'spacing';
    else out[n] = 'drawing';
  }
  return out;
}

/** Per diagram, the counts of A and B side by side, for the pictures in `names`. */
export function perDiagram(a, b, names) {
  return Object.fromEntries(
    names.map((n) => {
      const x = a.results[n];
      const y = b.results[n];
      return [
        n,
        {
          set: x.set,
          nodes: x.nodes,
          crossings: [x.crossings, y.crossings],
          bends: [x.bends, y.bends],
          startY: [x.startY, y.startY],
          ms: [x.ms, y.ms],
          defects: [x.defects, y.defects],
        },
      ];
    }),
  );
}

/** A table of totals in Markdown. */
export function table(rows) {
  const cols = [
    ['version', 'version'],
    ['diagrams', 'diagrams'],
    ['crossings', 'crossings'],
    ['noCrossing', 'no crossing'],
    ['overlapping', 'on one track'],
    ['beside', 'in beside out'],
    ['bends', 'bends'],
    ['upPct', 'work up %'],
    ['leftPct', 'work left %'],
    ['startsLow', 'starts low'],
    ['area', 'area'],
    ['length', 'length'],
    ['msMedian', 'ms (median)'],
    ['defects', 'defects'],
  ];
  const cell = (r, k) =>
    k === 'defects' ? DEFECTS.map((d) => `${d} ${r.defects[d]}`).join(', ') : String(r[k]);
  return [
    `| ${cols.map(([, h]) => h).join(' | ')} |`,
    `| ${cols.map(() => '---').join(' | ')} |`,
    ...rows.map((r) => `| ${cols.map(([k]) => cell(r, k)).join(' | ')} |`),
  ].join('\n');
}
