// One yardstick for the still SVG of every version since v2: it reads only what is drawn (stations,
// names, zone frames, rail paths), so the counts do not depend on what each engine thought of itself.
// A trunk (several lines drawn as one) counts as one line, as the eye sees it.
import { readDrawing } from './reader.mjs';

const unesc = (s) =>
  s
    .replaceAll('&gt;', '>')
    .replaceAll('&lt;', '<')
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&');
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? m[1] : undefined;
};

/** A path's d as polylines: a corner `Q c e` is taken at its control point c, and the gaps cut at crossings are closed. */
function polylines(d) {
  const tok = d.match(/[MLQCAHVZmlqcahvz]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
  const out = [];
  let cur = null;
  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  const num = () => Number(tok[i++]);
  const push = (px, py) => {
    cur.push([px, py]);
    x = px;
    y = py;
  };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') {
      const px = num();
      const py = num();
      // a crossing gap: the next piece goes on along the same line
      if (cur?.length && (Math.abs(px - x) < 0.5 || Math.abs(py - y) < 0.5)) push(px, py);
      else {
        cur = [];
        out.push(cur);
        push(px, py);
      }
      cmd = 'L';
    } else if (cmd === 'L') push(num(), num());
    else if (cmd === 'H') push(num(), y);
    else if (cmd === 'V') push(x, num());
    else if (cmd === 'Q') {
      const cx = num();
      const cy = num();
      push(cx, cy);
      push(num(), num());
    } else if (cmd === 'C') {
      i += 4;
      push(num(), num());
    } else if (cmd === 'A') {
      i += 5;
      push(num(), num());
    } else i++; // Z, and relative commands, which the exporter does not write
  }
  // points on one straight line are one segment
  return out
    .map((pl) => {
      const s = [];
      for (const p of pl) {
        const last = s[s.length - 1];
        if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.01) continue;
        if (s.length >= 2) {
          const a = s[s.length - 2];
          const cross = (last[0] - a[0]) * (p[1] - last[1]) - (last[1] - a[1]) * (p[0] - last[0]);
          const dot = (last[0] - a[0]) * (p[0] - last[0]) + (last[1] - a[1]) * (p[1] - last[1]);
          if (Math.abs(cross) < 0.5 && dot >= 0) {
            s[s.length - 1] = p;
            continue;
          }
        }
        s.push(p);
      }
      return s;
    })
    .filter((s) => s.length >= 2);
}

const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });

function stationBox(svg, from) {
  const k = svg.indexOf('class="dav-station"', from);
  if (k < 0) return null;
  const tag = svg.slice(svg.lastIndexOf('<', k), svg.indexOf('>', k) + 1);
  if (tag.startsWith('<circle')) {
    const cx = +attr(tag, 'cx');
    const cy = +attr(tag, 'cy');
    const r = +attr(tag, 'r');
    return box(cx - r, cy - r, cx + r, cy + r);
  }
  const x = +attr(tag, 'x');
  const y = +attr(tag, 'y');
  return box(x, y, x + +attr(tag, 'width'), y + +attr(tag, 'height'));
}

/**
 * About how wide a run of text is, in em: CJK and full-width characters 0.85 (the fonts the pictures
 * fall back to draw them so narrow), capitals and digits 0.6, small letters 0.48, spaces and punctuation
 * 0.3. Narrow on purpose, so that a line beside a name is not taken for one over it.
 */
const ems = (text) =>
  [...text].reduce((w, ch) => {
    if (ch.codePointAt(0) >= 0x2e80) return w + 0.85;
    if (/[A-Z0-9]/.test(ch)) return w + 0.6;
    if (/[a-z]/.test(ch)) return w + 0.48;
    return w + 0.3;
  }, 0);

/** A text without its tags, taken out again until none is left. */
function tagless(text) {
  let s = text;
  let before;
  do {
    before = s;
    s = s.replace(/<[^>]*>/g, '');
  } while (s !== before);
  return s;
}

/** The boxes of a node's name and sub line, from their text (an estimate: SVG carries no measured width). */
function nameBoxes(body) {
  const out = [];
  for (const m of body.matchAll(
    /<text ([^>]*class="dav-node-(?:label|sub)"[^>]*)>([\s\S]*?)<\/text>/g,
  )) {
    const tag = ` ${m[1]}`;
    const fs = +(attr(tag, 'font-size') ?? 12);
    const anchor = attr(tag, 'text-anchor') ?? 'start';
    const lines = [...m[2].matchAll(/<tspan ([^>]*)>([^<]*)<\/tspan>/g)];
    const parts = lines.length
      ? lines.map((t) => ({
          x: +(attr(` ${t[1]}`, 'x') ?? attr(tag, 'x')),
          y: +(attr(` ${t[1]}`, 'y') ?? attr(tag, 'y')),
          s: t[2],
        }))
      : [{ x: +attr(tag, 'x'), y: +attr(tag, 'y'), s: tagless(m[2]) }];
    for (const p of parts) {
      const w = ems(unesc(p.s)) * fs;
      const x0 = anchor === 'middle' ? p.x - w / 2 : anchor === 'end' ? p.x - w : p.x;
      out.push(box(x0, p.y - 0.8 * fs, x0 + w, p.y + 0.2 * fs));
    }
  }
  return out;
}

/** The stations, names, zone frames and rails of a still SVG. */
export function parseSvg(svg) {
  const nodes = {};
  const names = {};
  const starts = [...svg.matchAll(/<g class="dav-node[^"]*" data-id="([^"]*)"/g)];
  starts.forEach((m, j) => {
    const id = unesc(m[1]);
    const b = stationBox(svg, m.index);
    if (b) nodes[id] = b;
    names[id] = nameBoxes(
      svg.slice(m.index, j + 1 < starts.length ? starts[j + 1].index : svg.length),
    );
  });
  const groups = {};
  const gl = svg.indexOf('class="dav-layer-groups"');
  const el = svg.indexOf('class="dav-layer-edges"');
  for (const m of svg
    .slice(gl, el)
    .matchAll(/<g class="dav-group[^"]*" data-id="([^"]*)"><rect ([^>]*)>/g)) {
    const t = ` ${m[2]}`;
    const x = +attr(t, 'x');
    const y = +attr(t, 'y');
    groups[unesc(m[1])] ??= box(x, y, x + +attr(t, 'width'), y + +attr(t, 'height'));
  }
  const layer = svg.slice(el, svg.indexOf('class="dav-layer-', el + 10));
  const heads = [...layer.matchAll(/<g class="dav-edge[^"]*" data-ids?="([^"]*)"/g)];
  const edges = heads.map((m, j) => {
    const body = layer.slice(m.index, j + 1 < heads.length ? heads[j + 1].index : layer.length);
    const ids = unesc(m[1]).split(',');
    const ends = new Set();
    let loop = false;
    for (const id of ids) {
      const k = id.indexOf('->');
      const a = id.slice(0, k);
      const b = id.slice(k + 2);
      ends.add(a);
      ends.add(b);
      if (a === b) loop = true;
    }
    const lines = [];
    for (const p of body.matchAll(/<path d="([^"]*)"[^>]*class="dav-rail[^"]*"/g))
      lines.push(...polylines(p[1]));
    return { ids, ends, loop, lines };
  });
  return { nodes, names, groups, edges };
}

const inBox = (p, b, pad) =>
  p[0] > b.x0 - pad && p[0] < b.x1 + pad && p[1] > b.y0 - pad && p[1] < b.y1 + pad;
const overlaps = (a, b, pad = 1) =>
  Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > pad &&
  Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > pad;
const holds = (p, q, pad = 1) =>
  p.x0 <= q.x0 + pad && p.y0 <= q.y0 + pad && p.x1 >= q.x1 - pad && p.y1 >= q.y1 - pad;

/** Where two segments cross, both inside (1.5 px from their ends) and not parallel. */
function crossAt(p, q, r, s) {
  const d1x = q[0] - p[0];
  const d1y = q[1] - p[1];
  const d2x = s[0] - r[0];
  const d2y = s[1] - r[1];
  const den = d1x * d2y - d1y * d2x;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((r[0] - p[0]) * d2y - (r[1] - p[1]) * d2x) / den;
  const u = ((r[0] - p[0]) * d1y - (r[1] - p[1]) * d1x) / den;
  const l1 = Math.hypot(d1x, d1y);
  const l2 = Math.hypot(d2x, d2y);
  if (t * l1 < 1.5 || (1 - t) * l1 < 1.5 || u * l2 < 1.5 || (1 - u) * l2 < 1.5) return null;
  return [p[0] + t * d1x, p[1] + t * d1y];
}

/** Two straight pieces on one track: parallel on one axis, under 4 px apart, alongside for more than 4 px. */
function sideBySide(p, q, r, s) {
  for (const k of [0, 1]) {
    const o = 1 - k;
    if (Math.abs(p[o] - q[o]) < 0.5 && Math.abs(r[o] - s[o]) < 0.5 && Math.abs(p[o] - r[o]) < 4) {
      const lo = Math.max(Math.min(p[k], q[k]), Math.min(r[k], s[k]));
      const hi = Math.min(Math.max(p[k], q[k]), Math.max(r[k], s[k]));
      return hi - lo > 4;
    }
  }
  return false;
}

/** Whether a segment passes through a box grown by pad (negative shrinks it). */
function hits(p, q, b, pad) {
  const x0 = b.x0 - pad;
  const y0 = b.y0 - pad;
  const x1 = b.x1 + pad;
  const y1 = b.y1 + pad;
  if (x1 <= x0 || y1 <= y0) return false;
  let t0 = 0;
  let t1 = 1;
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  for (const [num, den] of [
    [p[0] - x0, -dx],
    [x1 - p[0], dx],
    [p[1] - y0, -dy],
    [y1 - p[1], dy],
  ]) {
    if (den === 0) {
      if (num < 0) return false;
      continue;
    }
    const t = num / den;
    if (den < 0) {
      if (t > t1) return false;
      if (t > t0) t0 = t;
    } else {
      if (t < t0) return false;
      if (t < t1) t1 = t;
    }
  }
  return t1 - t0 > 1e-6;
}

/**
 * The counts of one picture. `lines` are the diagram's lines as the working tree reads them
 * ({from, to, kind}), `parents` each node's enclosing group.
 *
 * Counts: crossings, overlaps (two lines on one track), beside (a line that ends in an arrowhead at a
 * node and a line drawn alike that begins on the same side of it within 14 with none, with no
 * connection written from where the first comes from to where the second leads: `reader.mjs`),
 * bends, length, width, height, area;
 * work (lines of work), up and left (those that lead up, or left), back (neither right nor down),
 * startY (where the starts of the work stand, 0 top to 1 bottom, averaged).
 * Defects (a correct picture has none): stations (two stations overlap), through (a line over a
 * station that is not one of its ends), overName (a line over the name of a node, its own ends'
 * included), outside (a station out of its zone), zones (two zone frames overlap, neither
 * holding the other), misread (a way the drawn lines lead from a node to an arrowhead with no
 * connection written between the two: `reader.mjs`). `where` names the first 20 defects found: the
 * node, and the line or the zone; for a misreading the two nodes, its kind and the place.
 */
export function measure(svg, { lines = [], parents = {} } = {}) {
  const { nodes, names, groups, edges } = parseSvg(svg);
  const ids = Object.keys(nodes);
  const segs = edges.map((e) =>
    e.loop ? [] : e.lines.flatMap((pl) => pl.slice(1).map((q, i) => [pl[i], q])),
  );
  let crossings = 0;
  let overlapping = 0;
  let through = 0;
  let overName = 0;
  let bends = 0;
  let length = 0;
  const where = [];
  for (let a = 0; a < edges.length; a++) {
    if (edges[a].loop) continue;
    for (const pl of edges[a].lines) bends += Math.max(0, pl.length - 2);
    for (const [p, q] of segs[a]) length += Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (const id of ids) {
      // a line meets the stations at its ends, but no name: those of its own ends included
      if (!edges[a].ends.has(id) && segs[a].some(([p, q]) => hits(p, q, nodes[id], -2))) {
        through++;
        where.push({ defect: 'through', node: id, line: edges[a].ids.join(',') });
      }
      if (names[id].some((nb) => segs[a].some(([p, q]) => hits(p, q, nb, -2)))) {
        overName++;
        where.push({ defect: 'overName', node: id, line: edges[a].ids.join(',') });
      }
    }
    for (let c = a + 1; c < edges.length; c++) {
      if (edges[c].loop) continue;
      for (const [p, q] of segs[a]) {
        for (const [r, s] of segs[c]) {
          const x = crossAt(p, q, r, s);
          if (x) {
            if (!ids.some((id) => inBox(x, nodes[id], 2))) crossings++;
          } else if (sideBySide(p, q, r, s)) overlapping++;
        }
      }
    }
  }
  let stations = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) if (overlaps(nodes[ids[i]], nodes[ids[j]])) stations++;
  }
  const zs = Object.values(groups);
  let zones = 0;
  for (let i = 0; i < zs.length; i++) {
    for (let j = i + 1; j < zs.length; j++) {
      if (overlaps(zs[i], zs[j]) && !holds(zs[i], zs[j]) && !holds(zs[j], zs[i])) zones++;
    }
  }
  let outside = 0;
  for (const [id, g] of Object.entries(parents)) {
    if (nodes[id] && groups[g] && !holds(groups[g], nodes[id], 0.5)) {
      outside++;
      where.push({ defect: 'outside', node: id, zone: g });
    }
  }
  const { readings: misread, beside } = readDrawing(svg);
  for (const r of misread) {
    where.push({
      defect: 'misread',
      node: r.from,
      to: r.to,
      kind: r.kind,
      at: r.at.map(Math.round),
    });
  }
  const pts = [
    ...ids.flatMap((id) => [
      [nodes[id].x0, nodes[id].y0],
      [nodes[id].x1, nodes[id].y1],
    ]),
    ...zs.flatMap((g) => [
      [g.x0, g.y0],
      [g.x1, g.y1],
    ]),
    ...segs.flat().flat(),
  ];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const width = Math.max(...xs) - Math.min(...xs);
  const height = Math.max(...ys) - Math.min(...ys);
  let work = 0;
  let back = 0;
  let up = 0;
  let left = 0;
  const into = new Set();
  const outOf = new Set();
  for (const f of lines) {
    if (f.kind !== 'flow' || f.from === f.to) continue;
    const u = nodes[f.from];
    const v = nodes[f.to];
    if (!u || !v) continue;
    work++;
    into.add(f.to);
    outOf.add(f.from);
    if (v.cx - u.cx <= 10 && v.cy - u.cy <= 10) back++;
    if (v.cy - u.cy < -10) up++;
    if (v.cx - u.cx < -10) left++;
  }
  const cys = ids.map((id) => nodes[id].cy);
  const top = Math.min(...cys);
  const bottom = Math.max(...cys);
  const starts = [...outOf].filter((id) => !into.has(id));
  const startY =
    starts.length && bottom > top
      ? starts.reduce((s, id) => s + (nodes[id].cy - top) / (bottom - top), 0) / starts.length
      : null;
  return {
    nodes: ids.length,
    crossings,
    overlapping,
    beside: beside.length,
    bends,
    length: Math.round(length),
    width: Math.round(width),
    height: Math.round(height),
    area: Math.round(width * height),
    work,
    back,
    up,
    left,
    startY,
    defects: { stations, through, overName, outside, zones, misread: misread.length },
    where: where.slice(0, 20),
  };
}
