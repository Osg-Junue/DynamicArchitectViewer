// What a still SVG says that the text does not: the ways its drawn lines lead a reader from a node to an
// arrowhead with no connection written between the two.
//
// The reader starts where a line leaves a node (an end with no arrowhead), and follows what is drawn:
//   - straight on along a line, also across the gap where it passes under another line;
//   - round a rounded corner the way it bends (a fork or a join);
//   - straight on through the place where two lines join one trunk head-on with two rounded corners that
//     meet: the line it is on then is not its own, and it follows that line straight on only;
// and at most once on the way one of
//   - `cross`: onto a line drawn alike (both solid or both dotted, in one colour) that crosses or touches
//     the one followed with no gap drawn: a junction;
//   - `tap`: off the straight line followed, into a corner that bends off it the other way: a line that
//     came along it from ahead and turns off to its arrowhead.
// `smooth` is a way with neither. A way that ends at an arrowhead is a reading; it is listed where no line
// of that style is written from the node to the node of the arrowhead (a two-way line is written both ways).
/** A line into a node and one out of the same side of it no further apart than this read as one line passing it. */
const BESIDE = 14;
/** How far below its station a line can begin that leaves a node downward, under the node's name. */
const UNDER = 96;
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
const box = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });

function boxesOf(svg) {
  const nodes = {};
  for (const m of svg.matchAll(/<g class="dav-node[^"]*" data-id="([^"]*)"/g)) {
    const k = svg.indexOf('class="dav-station"', m.index);
    if (k < 0) continue;
    const tag = svg.slice(svg.lastIndexOf('<', k), svg.indexOf('>', k) + 1);
    if (tag.startsWith('<circle')) {
      const cx = +attr(tag, 'cx');
      const cy = +attr(tag, 'cy');
      const r = +attr(tag, 'r');
      nodes[unesc(m[1])] = box(cx - r, cy - r, cx + r, cy + r);
    } else {
      const x = +attr(tag, 'x');
      const y = +attr(tag, 'y');
      nodes[unesc(m[1])] = box(x, y, x + +attr(tag, 'width'), y + +attr(tag, 'height'));
    }
  }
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
  return { nodes, groups };
}

/** How far a point is from a box (0 inside), and from its frame for a zone. */
function distTo(p, b, frame) {
  const dx = Math.max(b.x0 - p[0], 0, p[0] - b.x1);
  const dy = Math.max(b.y0 - p[1], 0, p[1] - b.y1);
  if (dx > 0 || dy > 0 || !frame) return Math.hypot(dx, dy);
  return Math.min(p[0] - b.x0, b.x1 - p[0], p[1] - b.y0, b.y1 - p[1]);
}

const sgn = (v) => (Math.abs(v) < 0.05 ? 0 : v > 0 ? 1 : -1);

export function readDrawing(svg) {
  const { nodes, groups } = boxesOf(svg);
  const boxOf = (id) =>
    nodes[id] ? { b: nodes[id], frame: false } : groups[id] ? { b: groups[id], frame: true } : null;
  const nearest = (p, ids) => {
    let best = null;
    let bd = Infinity;
    for (const id of ids) {
      const bx = boxOf(id);
      if (!bx) continue;
      const d = distTo(p, bx.b, bx.frame);
      if (d < bd) {
        bd = d;
        best = id;
      }
    }
    return { id: best, d: bd };
  };
  /**
   * The node an arrowhead at `p` that points `dir` belongs to: the nearest of those ahead of it. Under a
   * node's name it points up at that node, with the next node below often nearer than the node itself.
   */
  const pointedAt = (p, dir, ids) => {
    const ahead = ids.filter((id) => {
      const b = boxOf(id)?.b;
      if (!b) return false;
      if (dir[0] !== 0) return dir[0] > 0 ? b.x1 > p[0] : b.x0 < p[0];
      return dir[1] > 0 ? b.y1 > p[1] : b.y0 < p[1];
    });
    return nearest(p, ahead.length ? ahead : ids);
  };
  const el = svg.indexOf('class="dav-layer-edges"');
  const layer = svg.slice(el, svg.indexOf('class="dav-layer-', el + 10));
  const heads = [...layer.matchAll(/<g class="dav-edge[^"]*" data-ids?="([^"]*)"/g)];
  const straights = [];
  const arcs = [];
  const arrows = [];
  const starts = [];
  const written = new Set();
  const idsOf = [];
  const link = new Map(); // `${sid}|${dir}` -> sid of the piece that goes on after a gap
  let trunks = 0;
  heads.forEach((m, gi) => {
    const body = layer.slice(m.index, gi + 1 < heads.length ? heads[gi + 1].index : layer.length);
    const ids = unesc(m[1])
      .split(',')
      .map((id) => {
        const k = id.indexOf('->');
        return [id.slice(0, k), id.slice(k + 2)];
      });
    idsOf[gi] = ids;
    if (ids.some(([a, b]) => a === b)) return;
    if (ids.length > 1) trunks++;
    const paths = [...body.matchAll(/<path ([^>]*class="dav-rail[^"]*"[^>]*)\/>/g)].map(
      (p) => ` ${p[1]}`,
    );
    if (!paths.length) return;
    const dashed = paths.some((t) => attr(t, 'stroke-dasharray'));
    const pool = `${dashed ? 'dashed' : 'solid'}|${attr(paths[0], 'stroke')}`;
    const style = dashed ? 'dashed' : 'solid';
    const both =
      ids.length === 1 && paths.some((t) => attr(t, 'marker-start') && attr(t, 'marker-end'));
    for (const [a, b] of ids) {
      written.add(`${style}|${a}>${b}`);
      if (both) written.add(`${style}|${b}>${a}`);
    }
    const froms = [...new Set(ids.flatMap(([a, b]) => (both ? [a, b] : [a])))];
    const tos = [...new Set(ids.flatMap(([a, b]) => (both ? [a, b] : [b])))];
    for (const tag of paths) {
      const tok = attr(tag, 'd').match(/[MLQ]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
      let i = 0;
      let cur = null;
      let lastStraight = -1;
      let first = null;
      let firstDir = null;
      let last = null;
      let lastDir = null;
      let ok = true;
      const num = () => Number(tok[i++]);
      while (i < tok.length) {
        const cmd = tok[i++];
        if (cmd === 'M') {
          const p = [num(), num()];
          if (cur && lastStraight >= 0) {
            const s = straights[lastStraight];
            const along = s.axis === 'h' ? p[0] : p[1];
            const fixed = s.axis === 'h' ? p[1] : p[0];
            if (Math.abs(fixed - s.fixed) < 0.05)
              cur = { p, gapFrom: lastStraight, dir: along > s.hi ? 1 : -1 };
            else cur = { p };
          } else cur = { p };
          first ??= p;
        } else if (cmd === 'L') {
          const q = [num(), num()];
          const p = cur.p;
          const dx = sgn(q[0] - p[0]);
          const dy = sgn(q[1] - p[1]);
          if (dx !== 0 && dy !== 0) ok = false;
          else if (dx !== 0 || dy !== 0) {
            const axis = dy === 0 ? 'h' : 'v';
            const s = {
              id: straights.length,
              axis,
              fixed: axis === 'h' ? p[1] : p[0],
              lo: axis === 'h' ? Math.min(p[0], q[0]) : Math.min(p[1], q[1]),
              hi: axis === 'h' ? Math.max(p[0], q[0]) : Math.max(p[1], q[1]),
              pool,
              group: gi,
            };
            straights.push(s);
            if (cur.gapFrom !== undefined) {
              link.set(`${cur.gapFrom}|${cur.dir}`, s.id);
              link.set(`${s.id}|${-cur.dir}`, cur.gapFrom);
            }
            lastStraight = s.id;
            firstDir ??= [dx, dy];
            lastDir = [dx, dy];
          }
          cur = { p: q };
          last = q;
        } else if (cmd === 'Q') {
          const via = [num(), num()];
          const to = [num(), num()];
          const from = cur.p;
          arcs.push({ id: arcs.length, from, via, to, pool, group: gi });
          firstDir ??= [sgn(via[0] - from[0]), sgn(via[1] - from[1])];
          lastDir = [sgn(to[0] - via[0]), sgn(to[1] - via[1])];
          lastStraight = -1;
          cur = { p: to };
          last = to;
        } else {
          ok = false;
          break;
        }
      }
      if (!ok || !first || !last || !firstDir) continue;
      const ms = attr(tag, 'marker-start');
      const me = attr(tag, 'marker-end');
      if (me)
        arrows.push({
          pt: last,
          dir: lastDir,
          pool,
          style,
          group: gi,
          node: pointedAt(last, lastDir, tos).id,
        });
      if (ms)
        arrows.push({
          pt: first,
          dir: [-firstDir[0], -firstDir[1]],
          pool,
          style,
          group: gi,
          node: pointedAt(first, [-firstDir[0], -firstDir[1]], tos).id,
        });
      // an end with no arrowhead, at a node the lines of the group leave: where a reader starts
      const startAt = (p, dir, any, head) => {
        const n = nearest(p, froms);
        // a line that leaves a node downward begins below the node's name
        const b = n.id ? nodes[n.id] : undefined;
        const under =
          b &&
          dir[1] === 1 &&
          p[1] > b.y1 &&
          p[1] - b.y1 <= UNDER &&
          Math.abs(p[0] - (b.x0 + b.x1) / 2) <= UNDER / 2;
        if (n.id && (n.d <= 4 || under))
          starts.push({ pt: p, dir, pool, style, node: n.id, group: gi, head, under: n.d > 4 });
        else if (any)
          starts.push({ pt: p, dir, pool, style, node: nearest(p, froms).id, group: gi });
      };
      if (!ms || both) startAt(first, firstDir, false, !!ms);
      if (!me || both) startAt(last, [-lastDir[0], -lastDir[1]], false, !!me);
    }
  });

  const EPS = 0.2;
  // an end below a node is where a line begins only if nothing else of its group is drawn there: the
  // pieces of a trunk end where they join one another too
  for (let i = starts.length - 1; i >= 0; i--) {
    const st = starts[i];
    if (!st.under) continue;
    const p = st.pt;
    const touching =
      straights.filter(
        (s) =>
          s.group === st.group &&
          Math.abs((s.axis === 'h' ? p[1] : p[0]) - s.fixed) < EPS &&
          (s.axis === 'h' ? p[0] : p[1]) >= s.lo - EPS &&
          (s.axis === 'h' ? p[0] : p[1]) <= s.hi + EPS,
      ).length +
      arcs.filter(
        (a) =>
          a.group === st.group &&
          (Math.hypot(a.from[0] - p[0], a.from[1] - p[1]) < EPS ||
            Math.hypot(a.to[0] - p[0], a.to[1] - p[1]) < EPS),
      ).length;
    if (touching > 1) starts.splice(i, 1);
  }
  const on = (s, p) => {
    const fixed = s.axis === 'h' ? p[1] : p[0];
    const along = s.axis === 'h' ? p[0] : p[1];
    return Math.abs(fixed - s.fixed) < EPS && along >= s.lo - EPS && along <= s.hi + EPS;
  };
  const alongOf = (s, p) => (s.axis === 'h' ? p[0] : p[1]);
  /** Where along straight `s` it runs through corner `a` (not one of the corner's own two arms), or null. */
  const arcMeets = (a, s) => {
    const hEnd = Math.abs(a.from[1] - a.via[1]) < 0.05 ? a.from : a.to; // the end level with the corner point
    const vEnd = hEnd === a.from ? a.to : a.from;
    if (Math.abs(vEnd[0] - a.via[0]) > 0.05 || Math.abs(hEnd[1] - a.via[1]) > 0.05) return null;
    if (s.axis === 'h') {
      const r = (s.fixed - a.via[1]) / (vEnd[1] - a.via[1]);
      if (!(r > 0.02 && r < 0.98)) return null;
      const u = Math.sqrt(r);
      const x = a.via[0] + (1 - u) * (1 - u) * (hEnd[0] - a.via[0]);
      return x >= s.lo - EPS && x <= s.hi + EPS ? x : null;
    }
    const r = (s.fixed - a.via[0]) / (hEnd[0] - a.via[0]);
    if (!(r > 0.02 && r < 0.98)) return null;
    const w = Math.sqrt(r);
    const y = a.via[1] + (1 - w) * (1 - w) * (vEnd[1] - a.via[1]);
    return y >= s.lo - EPS && y <= s.hi + EPS ? y : null;
  };
  const dirOn = (s, d) => (s.axis === 'h' ? d[0] : d[1]);

  const found = [];
  for (const st of starts) {
    const seen = new Set();
    const reach = (node, jump) => {
      if (!node || node === st.node) return;
      if (written.has(`${st.style}|${st.node}>${node}`)) return;
      found.push({
        from: st.node,
        to: node,
        style: st.style,
        kind: jump?.kind ?? 'smooth',
        at: jump?.at ?? st.pt,
      });
    };
    const headsAt = (p, dir, jump) => {
      for (const a of arrows) {
        if (a.pool !== st.pool) continue;
        if (
          Math.hypot(a.pt[0] - p[0], a.pt[1] - p[1]) < 0.6 &&
          a.dir[0] === dir[0] &&
          a.dir[1] === dir[1]
        )
          reach(a.node, jump);
      }
    };
    // `through`: the reader has gone straight on through two corners that meet head-on, and is on a
    // line that is not its own any more: it follows that line straight on, and no corner the way it bends
    const arrive = (p, dir, jump, cameArc, through = false) => {
      // at the end of a corner: onto the line that goes on there, or the next corner
      headsAt(p, dir, jump);
      for (const s of straights) {
        if (s.pool !== st.pool || !on(s, p)) continue;
        const d = dirOn(s, dir);
        if (d === 0) continue;
        travel(s, alongOf(s, p), d, jump, cameArc, through);
      }
      if (through) return;
      for (const a of arcs) {
        if (a.pool !== st.pool || a.id === cameArc) continue;
        takeArc(a, p, dir, jump, false, 0);
      }
    };
    /** Leaves point `p` into corner `a` where it begins there: the way it bends (`dir`), or, once, the other way. */
    const takeArc = (a, p, dir, jump, mayTap, ahead, line, through = false) => {
      for (const [near, far] of [
        [a.from, a.to],
        [a.to, a.from],
      ]) {
        if (Math.hypot(near[0] - p[0], near[1] - p[1]) > EPS) continue;
        const leave = [sgn(a.via[0] - near[0]), sgn(a.via[1] - near[1])];
        const arriveDir = [sgn(far[0] - a.via[0]), sgn(far[1] - a.via[1])];
        const smooth = leave[0] === dir[0] && leave[1] === dir[1];
        if (!jump && smooth && !through) {
          // a line that runs through this corner with no gap
          for (const t of straights) {
            if (t.pool !== st.pool) continue;
            const along = arcMeets(a, t);
            if (along === null) continue;
            const at = t.axis === 'h' ? [along, t.fixed] : [t.fixed, along];
            travel(t, along, 1, { kind: 'cross', at }, -1);
            travel(t, along, -1, { kind: 'cross', at }, -1);
          }
        }
        if (smooth) {
          if (!through) arrive(far, arriveDir, jump, a.id);
          // two corners that meet head-on (two lines that join one trunk from both sides): to the eye the
          // straight line goes on through them
          if (line && !jump) {
            for (const b of arcs) {
              if (b === a || b.pool !== st.pool) continue;
              for (const [n2, f2] of [
                [b.from, b.to],
                [b.to, b.from],
              ]) {
                if (Math.hypot(n2[0] - far[0], n2[1] - far[1]) > EPS) continue;
                const fixed = line.axis === 'h' ? f2[1] : f2[0];
                const along = line.axis === 'h' ? f2[0] : f2[1];
                const from = line.axis === 'h' ? p[0] : p[1];
                if (Math.abs(fixed - line.fixed) < EPS && (along - from) * line.d > 0)
                  arrive(f2, dir, jump, b.id, true);
              }
            }
          }
        } else if (mayTap && !jump && ahead > 0.5 && leave[0] === -dir[0] && leave[1] === -dir[1])
          arrive(far, arriveDir, { kind: 'tap', at: near }, a.id);
      }
    };
    const travel = (s, pos, d, jump, cameArc, through = false) => {
      const key = `${s.id}|${d}|${jump ? jump.kind : ''}|${through ? 1 : 0}|${Math.round(pos)}`;
      if (seen.has(key)) return;
      seen.add(key);
      const end = d > 0 ? s.hi : s.lo;
      const dir = s.axis === 'h' ? [d, 0] : [0, d];
      const ptAt = (along) => (s.axis === 'h' ? [along, s.fixed] : [s.fixed, along]);
      const aheadOf = (along) => (along - pos) * d;
      for (const a of arrows) {
        if (a.pool !== st.pool || !on(s, a.pt)) continue;
        if (aheadOf(alongOf(s, a.pt)) < -EPS) continue;
        if (a.dir[0] === dir[0] && a.dir[1] === dir[1]) reach(a.node, jump);
      }
      for (const a of arcs) {
        if (a.pool !== st.pool || a.id === cameArc) continue;
        for (const near of [a.from, a.to]) {
          if (!on(s, near)) continue;
          const ahead = aheadOf(alongOf(s, near));
          if (ahead < -EPS) continue;
          takeArc(a, near, dir, jump, true, ahead, { axis: s.axis, fixed: s.fixed, d }, through);
        }
      }
      if (!jump) {
        for (const t of straights) {
          if (t.pool !== st.pool || t.axis === s.axis) continue;
          if (t.fixed < s.lo - EPS || t.fixed > s.hi + EPS) continue;
          if (s.fixed < t.lo - EPS || s.fixed > t.hi + EPS) continue;
          // the two ends of one sharp corner
          const atEndS = Math.min(t.fixed - s.lo, s.hi - t.fixed) <= 1.5;
          const atEndT = Math.min(s.fixed - t.lo, t.hi - s.fixed) <= 1.5;
          if (atEndS && atEndT) continue;
          if (aheadOf(t.fixed) < -EPS) continue;
          const at = ptAt(t.fixed);
          travel(t, s.fixed, 1, { kind: 'cross', at }, -1);
          travel(t, s.fixed, -1, { kind: 'cross', at }, -1);
        }
        for (const a of arcs) {
          if (a.pool !== st.pool || a.id === cameArc) continue;
          const along = arcMeets(a, s);
          if (along === null || aheadOf(along) < -EPS) continue;
          const j = { kind: 'cross', at: ptAt(along) };
          arrive(a.to, [sgn(a.to[0] - a.via[0]), sgn(a.to[1] - a.via[1])], j, a.id);
          arrive(a.from, [sgn(a.from[0] - a.via[0]), sgn(a.from[1] - a.via[1])], j, a.id);
        }
      }
      const next = link.get(`${s.id}|${d}`);
      if (next !== undefined) {
        const n = straights[next];
        travel(n, d > 0 ? n.lo : n.hi, d, jump, -1, through);
      }
      for (const t of straights) {
        if (
          t === s ||
          t.pool !== st.pool ||
          t.axis !== s.axis ||
          Math.abs(t.fixed - s.fixed) >= EPS
        )
          continue;
        if (end < t.lo - EPS || end > t.hi + EPS) continue;
        if ((d > 0 ? t.hi : t.lo) * d <= end * d + EPS) continue;
        travel(t, end, d, jump, -1, through);
      }
    };
    for (const s of straights) {
      if (s.pool !== st.pool || s.group !== st.group || !on(s, st.pt)) continue;
      const d = dirOn(s, st.dir);
      if (d !== 0) travel(s, alongOf(s, st.pt), d, undefined, -1);
    }
    for (const a of arcs) {
      if (a.pool === st.pool && a.group === st.group)
        takeArc(a, st.pt, st.dir, undefined, false, 0);
    }
  }
  const uniq = new Map();
  for (const f of found) {
    const k = `${f.kind}|${f.style}|${f.from}>${f.to}|${Math.round(f.at[0])},${Math.round(f.at[1])}`;
    if (!uniq.has(k)) uniq.set(k, f);
  }
  // one reading for each pair and kind: the ways to it are many
  const pairs = new Map();
  for (const f of uniq.values()) {
    const k = `${f.kind}|${f.style}|${f.from}>${f.to}`;
    if (!pairs.has(k)) pairs.set(k, f);
  }
  // `beside`: a line that ends in an arrowhead at a node, and a line that leaves the same side of the node
  // within BESIDE of it with no arrowhead there: at the size a picture is shown the two are one line that
  // passes the node, from where the first comes from to where the second leads
  const beside = new Map();
  for (const a of arrows) {
    for (const st of starts) {
      if (st.head || st.pool !== a.pool || st.node !== a.node || st.group === a.group) continue;
      if (st.dir[0] !== -a.dir[0] || st.dir[1] !== -a.dir[1]) continue;
      const across = a.dir[0] === 0 ? Math.abs(st.pt[0] - a.pt[0]) : Math.abs(st.pt[1] - a.pt[1]);
      const along = a.dir[0] === 0 ? Math.abs(st.pt[1] - a.pt[1]) : Math.abs(st.pt[0] - a.pt[0]);
      if (across > BESIDE || across < 0.5 || along > 30) continue;
      for (const [x, n] of idsOf[a.group] ?? []) {
        if (n !== a.node) continue;
        for (const [m, y] of idsOf[st.group] ?? []) {
          if (m !== st.node || x === y || written.has(`${a.style}|${x}>${y}`)) continue;
          beside.set(`${x}>${a.node}>${y}`, {
            from: x,
            to: y,
            style: a.style,
            kind: 'beside',
            at: a.pt,
            by: a.node,
            apart: across,
          });
        }
      }
    }
  }
  return {
    readings: [...pairs.values()],
    beside: [...beside.values()],
    trunks,
    starts: starts.length,
  };
}
