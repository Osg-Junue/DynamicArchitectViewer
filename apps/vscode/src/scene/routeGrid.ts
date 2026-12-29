import type { Rect } from '../layout';
import type { Point } from './geometry';
import type { RouteEdge, RouteGroup, RouteNode } from './route';

/** How far beside a node or its wider label block, and beside a zone's border, a line of the grid runs. */
const NODE_MARGIN = 8;
const ZONE_MARGIN = 12;
/** Parallel distance below which a track is treated as hugging a zone border. */
const BORDER_CLEARANCE = 5;
/** How wide a rail is drawn: `.dav-rail` in `runtime/scene.css` has to say the same. */
export const RAIL_WIDTH = 3;
/** Distance between two routes that run on one line. */
export const RAIL_GAP = 10;
/**
 * The least two lanes of one line are set apart where their track has the room: a rail's width and
 * one more, with a tenth of a unit for rounded coordinates, so drawn rails stay 4 units apart.
 */
export const CLEAR_GAP = RAIL_WIDTH + 1 + 0.1;
/** The most the lanes of a line take up either side of it where nothing stands near. */
export const BUNDLE_WIDTH = 30;
/**
 * What lanes keep off what stands beside their line where the track has the room (`room0`, `room1`):
 * a node with its names, and a wall, `NODE_KEEP_OUT` and `WALL_KEEP_OUT` (the bottom of a node or a
 * name `NODE_BOTTOM_CLEAR`); a zone's border `BORDER_KEEP_OUT`.
 */
export const NODE_KEEP_OUT = 1.5;
export const WALL_KEEP_OUT = 2;
export const BORDER_KEEP_OUT = 5;
/**
 * What lanes keep off a station, a name, a wall and a zone's border where the track has too little
 * room for the clearances above (`firm0`, `firm1`): the half of a rail, and a little.
 */
export const HARD_CLEAR = 2;
/** An arrowhead's width (`buildDefs`). */
export const HEAD_WIDTH = 14;
/** How many tracks apart an arrowhead and the end beside it on its node are set (`headBeside`). */
export const HEAD_TRACKS = HEAD_WIDTH / RAIL_GAP;
/**
 * The least the tracks of a line stand apart for a rail into a node and one out of the same side of
 * it to be set two tracks apart (`passesBy`): more than an arrowhead's width between the two, by a
 * rail's width, as two lines that near read as one line passing the node. A line that meets a node
 * takes the room for it, as far as the side of the station has it. With less room the line keeps the
 * tracks it had.
 */
export const APART_AT_LEAST = (HEAD_WIDTH + RAIL_WIDTH) / 2;
/**
 * What the lanes of a line take up where they meet a station, at least (`PORT_WIDTH`: the arrowheads,
 * 14 wide, stay on the station, which is 44 across) and at most (further out a rail would miss it).
 */
export const PORT_WIDTH = 28;
export const PORT_WIDTH_AT_MOST = 40;
/** Wider room for the ends of rails below a node's label block (where rails cut flat across `area`). */
export const BOTTOM_PORT_WIDTH = 76;
/** The room beside a loop, where the rails keep to one half of the station. */
export const LOOP_SIDE_WIDTH_AT_MOST = 20;
/**
 * Lines of the grid nearer than this become one: two lines nearer than rails are set apart
 * would be drawn as one anyway, and every line costs each search time.
 */
const MERGE = RAIL_GAP;
/**
 * How far off the middle of a station a route may meet it, to reach in a straight line a station
 * that is almost level with it or almost straight above it.
 */
export const PORT_REACH = 12;
/** A length running parallel to and within clearance of a zone border counts this many times. */
export const ALONG_BORDER = 2.5;
/** A level length through the room of a node's badge counts this many times. */
export const UNDER_BADGE = 1.25;

/** The lines a node's links may meet it on. */
export interface Ports {
  xs: Set<number>;
  ys: Set<number>;
}

/**
 * What is known of every stretch that runs one way: level, or upright. A stretch is the piece
 * of a line between two neighboring crossings, and has the number of the crossing it starts at:
 * the one on its left if it is level, the one above it if it is upright.
 */
export interface Lane {
  /**
   * Who closes the stretch: nobody (-1), everybody (-2: a wall, or two nodes at once), or the
   * node it lies in, which lets in only its own links.
   */
  block: Int32Array;
  /** 1 where a node lets its own links in: on one of the lines of its ports. */
  door: Uint8Array;
  /** The innermost zone around the stretch, or -1. */
  zone: Int16Array;
  /** How many routes run on the stretch so far. */
  use: Uint8Array;
  /** Total occupancy on this stretch plus adjacent stretches within `RAIL_GAP` (O(1) crowding check). */
  nearUse: Uint16Array;
  /** Indices of the routes currently using each stretch (lazily created per occupied stretch). */
  routes: Array<number[] | undefined>;
  /** 1 where a level stretch runs through the room above a station that its badge is written in. */
  badge: Uint8Array;
  /** 1 where a stretch runs parallel to and within `BORDER_CLEARANCE` of any zone border segment. */
  border: Uint8Array;
  /**
   * Interleaved room clearances per stretch (`[s*4 + 0..3]` = `room0, room1, firm0, firm1`):
   * how far off the stretch's line its lanes may be set keeping `soft` (`room0`, `room1`) or
   * `HARD_CLEAR` (`firm0`, `firm1`) off nodes, names, walls and borders. Packed into 16 contiguous
   * bytes per stretch so all four loads hit one cache line in `RouteSearch`.
   */
  rooms: Float32Array;
  /** Precomputed `length * (badge ? UNDER_BADGE : 1)` per stretch (static across all searches). */
  plainBase: Float64Array;
  /** Precomputed `plainBase * (border ? ALONG_BORDER : 1)` per stretch (static across all searches). */
  fullBase: Float64Array;
  /** Cached crowding cost assuming all routes on stretch/neighbors are unrelated (`friendly === 0`). */
  unrelCrowd: Float64Array;
  /** 1 when `unrelCrowd[stretch]` needs recomputation after occupancy changed on stretch or ±1 neighbor. */
  unrelCrowdDirty: Uint8Array;
  /** Cached lane count for unrelated searches (`friendly === 0`) when `use[stretch] >= 2`. */
  unrelLanes: Uint8Array;
  /** 1 when `unrelLanes[stretch]` needs recomputation after occupancy changed on stretch. */
  unrelLanesDirty: Uint8Array;
}

/**
 * The lines routes run on, and their crossings. Crossing `p` is in column `p % W` and row
 * `(p / W) | 0`, so the next one to its right is `p + 1` and the next one below it `p + W`.
 */
export interface Grid {
  xs: number[];
  ys: number[];
  W: number;
  H: number;
  level: Lane;
  upright: Lane;
  /** 1 for a row (column) whose next row (column) is nearer than `RAIL_GAP`. */
  nearRow: Uint8Array;
  nearCol: Uint8Array;
  /** How many routes pass each crossing: asked before `vertexRoutes`, which is slow to read where empty. */
  vertexUse: Uint8Array;
  /** 4-bit mask of headings (`1 << otherBack | 1 << otherOn`) present in `vertexRoutes[p]` for O(1) crossing skip. */
  vertexDirs: Uint8Array;
  /** Count of straight horizontal (LEFT/RIGHT) and straight vertical (UP/DOWN) passages at `p`. */
  vertexStraightH: Uint8Array;
  vertexStraightV: Uint8Array;
  /** Precomputed `p % W` and `(p / W) | 0` lookup tables (eliminates millions of divisions in A*). */
  pToX: Uint16Array;
  pToY: Uint16Array;
  /**
   * The routes that pass each crossing, one number each: the route, the heading it came
   * with and the heading it left with, as `passage` packs them. A route's two ends are not in it.
   */
  vertexRoutes: Array<number[] | undefined>;
  ports: Ports[];
  xIndex: Map<number, number>;
  yIndex: Map<number, number>;
}

export const stationCenter = (n: RouteNode): Point => ({
  x: n.station.x + n.station.width / 2,
  y: n.station.y + n.station.height / 2,
});

type Mark = [at: number, throughStation: boolean];

/** Sorted lines of the grid; a line through a station is kept as it is. */
function gridLines(marks: Mark[]): number[] {
  marks.sort((a, b) => a[0] - b[0]);
  const out: Mark[] = [];
  for (const mark of marks) {
    const last = out[out.length - 1];
    if (!last || mark[0] - last[0] >= MERGE) out.push(mark);
    else if (mark[1] && !last[1]) out[out.length - 1] = mark;
    else if (mark[1] && last[1] && mark[0] !== last[0]) out.push(mark);
  }
  // Add evenly spaced interior tracks across wide gaps so unrelated rails do not all stack on border lines.
  const coords = out.map((m) => m[0]);
  const expanded: number[] = [];
  for (let i = 0; i < coords.length; i++) {
    const a = coords[i] as number;
    expanded.push(a);
    const b = coords[i + 1];
    if (b === undefined) continue;
    const gap = b - a;
    if (gap >= 36) {
      const count = gap >= 64 ? 2 : 1;
      const step = gap / (count + 1);
      for (let k = 1; k <= count; k++) expanded.push(a + step * k);
    }
  }
  return expanded;
}

/**
 * A line through every station, beside every node (including wide labels), above the room of
 * every badge, on both sides of every zone's border, and on all four sides of every wall.
 */
function linesOf(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  ports: readonly Ports[],
): { xs: number[]; ys: number[] } {
  const xMarks: Mark[] = [];
  const yMarks: Mark[] = [];
  nodes.forEach((n, k) => {
    if (n.groupBorder) {
      const r = n.groupBorder;
      // Keep the group endpoint's exact border coordinates as guaranteed grid lines for border doors.
      xMarks.push([r.x, true], [r.x + r.width, true], [r.x + r.width / 2, false]);
      yMarks.push([r.y, true], [r.y + r.height, true], [r.y + r.height / 2, false]);
      return;
    }
    const c = stationCenter(n);
    for (const x of ports[k]?.xs ?? [c.x]) xMarks.push([x, true]);
    for (const y of ports[k]?.ys ?? [c.y]) yMarks.push([y, true]);
    xMarks.push([n.area.x - NODE_MARGIN, false], [n.area.x + n.area.width + NODE_MARGIN, false]);
    if (n.labelArea) {
      xMarks.push(
        [n.labelArea.x - NODE_MARGIN, false],
        [n.labelArea.x + n.labelArea.width + NODE_MARGIN, false],
      );
    }
    yMarks.push(
      [n.badge.y, false],
      [n.area.y - NODE_MARGIN, false],
      [n.area.y + n.area.height + NODE_MARGIN, false],
    );
  });
  for (const g of groups) {
    for (const side of [-ZONE_MARGIN, ZONE_MARGIN]) {
      xMarks.push([g.rect.x + side, false], [g.rect.x + g.rect.width + side, false]);
      yMarks.push([g.rect.y + side, false], [g.rect.y + g.rect.height + side, false]);
    }
  }
  // Add midpoints between nested parallel borders (12..24px apart, e.g. GROUP_PADDING = 16)
  // so corridors between nested frames have a centered border-clear track.
  const addBorderMidpoints = (coords: number[], marks: Mark[]) => {
    const uniq = [...new Set(coords)].sort((a, b) => a - b);
    for (let i = 0; i + 1 < uniq.length; i++) {
      const a = uniq[i] as number;
      const b = uniq[i + 1] as number;
      const d = b - a;
      if (d >= BORDER_CLEARANCE * 2 + 2 && d <= ZONE_MARGIN * 2) {
        marks.push([(a + b) / 2, false]);
      }
    }
  };
  addBorderMidpoints(
    groups.flatMap((g) => [g.rect.x, g.rect.x + g.rect.width]),
    xMarks,
  );
  addBorderMidpoints(
    groups.flatMap((g) => [g.rect.y, g.rect.y + g.rect.height]),
    yMarks,
  );
  for (const w of walls) {
    xMarks.push([w.x - 6, false], [w.x + w.width + 6, false]);
    yMarks.push([w.y - 6, false], [w.y + w.height + 6, false]);
  }
  return { xs: gridLines(xMarks), ys: gridLines(yMarks) };
}

/**
 * The lines a node's links may meet it on: those through the middle of its station, those
 * through a linked station that is only a little off them, and off-center vertical ports when
 * a wall (such as a zone label) sits over the node's centerline above the station.
 */
function portsOf(
  nodes: readonly RouteNode[],
  edges: readonly RouteEdge[],
  walls: readonly Rect[],
): Ports[] {
  const ports: Ports[] = nodes.map((n) => {
    if (n.groupBorder) return { xs: new Set(), ys: new Set() };
    const c = stationCenter(n);
    const xs = new Set([c.x]);
    const overhead = walls.filter(
      (w) => w.y + w.height + 4 <= n.station.y && n.station.y - (w.y + w.height) <= 120,
    );
    if (overhead.some((w) => c.x > w.x - 4 && c.x < w.x + w.width + 4)) {
      for (const side of [
        [-10, -11],
        [10, 11],
      ]) {
        for (const offset of side) {
          const px = c.x + offset;
          if (!overhead.some((w) => px > w.x - 4 && px < w.x + w.width + 4)) {
            xs.add(px);
            break;
          }
        }
      }
    }
    return { xs, ys: new Set([c.y]) };
  });
  for (const e of edges) {
    const na = nodes[e.from] as RouteNode;
    const nb = nodes[e.to] as RouteNode;
    if (na.groupBorder || nb.groupBorder) continue;
    const a = stationCenter(na);
    const b = stationCenter(nb);
    if (a.y !== b.y && Math.abs(a.y - b.y) <= PORT_REACH) {
      ports[e.from]?.ys.add(b.y);
      ports[e.to]?.ys.add(a.y);
    }
    if (a.x !== b.x && Math.abs(a.x - b.x) <= PORT_REACH) {
      ports[e.from]?.xs.add(b.x);
      ports[e.to]?.xs.add(a.x);
    }
  }
  return ports;
}

/** The first of the sorted `values` that is greater than `value`; their number when none is. */
function firstAbove(values: readonly number[], value: number): number {
  let lo = 0;
  let hi = values.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((values[mid] as number) <= value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function closeStretch(lane: Lane, i: number, who: number, door: boolean): void {
  if (lane.block[i] === -1) {
    lane.block[i] = who;
    lane.door[i] = door ? 1 : 0;
  } else if (lane.block[i] !== who) lane.block[i] = -2;
}

/**
 * Clearance added below a node's area when closing the routing grid: downward rails start/end at
 * `area.y + area.height + 2` (`cutAtStation`, round-cap reach `+3.5`), so a foreign horizontal
 * rail at `bottom .. bottom + 3.5` would graze the label or merge into the downward port as a
 * false T-junction, while keeping the inside-group bottom track (`bottom + 4`) and `NODE_MARGIN`
 * (`bottom + 8`) open.
 */
export const NODE_BOTTOM_CLEAR = 3.5;

/**
 * Expands a node's `area` / `labelArea` downward for grid closing so foreign horizontal rails
 * cannot graze its bottom edge (`close` uses open intervals) or cross its downward port.
 */
function nodeCloseBox(box: Rect): Rect {
  return {
    x: box.x,
    y: box.y,
    width: box.width,
    height: box.height + NODE_BOTTOM_CLEAR,
  };
}

/**
 * Closes every stretch inside `box`: to all routes (`who` -2), or to all but a node's own,
 * which may enter along the lines of `own`. When `skipLines` is given, stretches sitting on a
 * station's centerline are left untouched so wall padding never seals off a station port.
 */
function close(
  grid: Grid,
  box: Rect,
  who: number,
  own?: Ports,
  skipLines?: { xs: ReadonlySet<number>; ys: ReadonlySet<number> },
): void {
  const { xs, ys, W, H } = grid;
  const right = box.x + box.width;
  const bottom = box.y + box.height;
  // Only the stretches that reach into the box: the one before its first line counts too.
  const firstX = Math.max(0, firstAbove(xs, box.x) - 1);
  for (let iy = Math.max(0, firstAbove(ys, box.y) - 1); iy < H; iy++) {
    const y = ys[iy] as number;
    if (y >= bottom) break;
    const doLevel = y > box.y && !(skipLines?.ys.has(y) ?? false);
    const doorY = doLevel && (own?.ys.has(y) ?? false);
    const doUp = iy < H - 1 && (ys[iy + 1] as number) > box.y;
    for (let ix = firstX; ix < W; ix++) {
      const x = xs[ix] as number;
      if (x >= right) break;
      const i = iy * W + ix;
      if (doLevel && ix < W - 1 && (xs[ix + 1] as number) > box.x) {
        closeStretch(grid.level, i, who, doorY);
      }
      if (doUp && x > box.x && !(skipLines?.xs.has(x) ?? false)) {
        closeStretch(grid.upright, i, who, own?.xs.has(x) ?? false);
      }
    }
  }
}

/** Notes the innermost zone around each stretch: deeper zones are written last. */
function markZones(grid: Grid, groups: readonly RouteGroup[]): void {
  const { xs, ys, W, H } = grid;
  const outermostFirst = groups
    .map((_, i) => i)
    .sort((a, b) => (groups[a]?.depth ?? 0) - (groups[b]?.depth ?? 0));
  for (const k of outermostFirst) {
    const r = (groups[k] as RouteGroup).rect;
    const rR = r.x + r.width;
    const rB = r.y + r.height;
    let lx0 = Math.max(0, firstAbove(xs, r.x) - 1);
    while (lx0 < W - 1 && ((xs[lx0] as number) + (xs[lx0 + 1] as number)) / 2 <= r.x) lx0++;
    let lx1 = lx0;
    while (lx1 < W - 1 && ((xs[lx1] as number) + (xs[lx1 + 1] as number)) / 2 < rR) lx1++;
    const ux0 = firstAbove(xs, r.x);
    let ux1 = ux0;
    while (ux1 < W && (xs[ux1] as number) < rR) ux1++;
    for (let iy = Math.max(0, firstAbove(ys, r.y) - 1); iy < H; iy++) {
      const y = ys[iy] as number;
      if (y >= rB) break;
      const off = iy * W;
      if (lx0 < lx1 && y > r.y) grid.level.zone.fill(k, off + lx0, off + lx1);
      if (ux0 < ux1 && iy < H - 1) {
        const ym = (y + (ys[iy + 1] as number)) / 2;
        if (ym > r.y && ym < rB) grid.upright.zone.fill(k, off + ux0, off + ux1);
      }
    }
  }
}

/** Notes the level stretches a badge would be written over. */
function markBadges(grid: Grid, nodes: readonly RouteNode[]): void {
  const { xs, ys, W, H } = grid;
  for (const { badge, groupBorder } of nodes) {
    if (groupBorder) continue;
    const right = badge.x + badge.width;
    const bottom = badge.y + badge.height;
    const firstX = Math.max(0, firstAbove(xs, badge.x) - 1);
    for (let iy = firstAbove(ys, badge.y); iy < H; iy++) {
      const y = ys[iy] as number;
      if (y >= bottom) break;
      for (let ix = firstX; ix < W - 1; ix++) {
        if ((xs[ix] as number) >= right) break;
        if ((xs[ix + 1] as number) > badge.x && (xs[ix] as number) < right) {
          grid.level.badge[iy * W + ix] = 1;
        }
      }
    }
  }
}

/** Marks stretches running parallel to and within `BORDER_CLEARANCE` of any group's border. */
function markBorders(grid: Grid, groups: readonly RouteGroup[]): void {
  const { xs, ys, W } = grid;
  const markAxis = (
    laneBorder: Uint8Array,
    perp: readonly number[],
    par: readonly number[],
    b0: number,
    b1: number,
    lo: number,
    hi: number,
    isLevel: boolean,
  ): void => {
    const firstPar = Math.max(0, firstAbove(par, lo) - 1);
    const perpLen = perp.length;
    const parLim = par.length - 1;
    for (let bi = 0; bi < 2; bi++) {
      const bCoord = bi === 0 ? b0 : b1;
      for (
        let ip = Math.max(0, firstAbove(perp, bCoord - BORDER_CLEARANCE - 1));
        ip < perpLen;
        ip++
      ) {
        const pv = perp[ip] as number;
        if (pv >= bCoord + BORDER_CLEARANCE) break;
        if (Math.abs(pv - bCoord) >= BORDER_CLEARANCE) continue;
        for (let ia = firstPar; ia < parLim; ia++) {
          if ((par[ia] as number) >= hi) break;
          if ((par[ia + 1] as number) > lo) {
            laneBorder[isLevel ? ip * W + ia : ia * W + ip] = 1;
          }
        }
      }
    }
  };
  for (const { rect } of groups) {
    const right = rect.x + rect.width;
    const bottom = rect.y + rect.height;
    markAxis(grid.level.border, ys, xs, rect.y, bottom, rect.x, right, true);
    markAxis(grid.upright.border, xs, ys, rect.x, right, rect.y, bottom, false);
  }
}

/**
 * Notes how far the lanes of each stretch may be set off its line (`room0`, `room1`, `firm0`, `firm1`),
 * as the spread keeps them off what stands beside the line (`spread` in `routeSpread.ts`): what lies
 * wholly to one side of the line, beside the stretch along more than a unit at each end.
 */
function markRoom(
  grid: Grid,
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
): void {
  const { xs, ys, W } = grid;
  for (const lane of [grid.level, grid.upright]) {
    lane.rooms.fill(BUNDLE_WIDTH);
  }
  // Something `[near0, near1]` across the lines of one way and `[par0, par1]` along them: a line
  // before it keeps `toIt` off it, one after it `fromIt` (none where NaN). A border (`edge`) is no
  // thicker than a line, and one on it keeps nothing off it.
  const keepOff = (
    level: boolean,
    firm: boolean,
    near0: number,
    near1: number,
    par0: number,
    par1: number,
    toIt: number,
    fromIt: number,
    edge = false,
  ): void => {
    const lane = level ? grid.level : grid.upright;
    const across = level ? ys : xs;
    const along = level ? xs : ys;
    const a0 = Math.max(0, firstAbove(along, par0 + 1) - 1);
    const at = (line: number, a: number): number => (level ? line * W + a : a * W + line);
    if (!Number.isNaN(toIt)) {
      const rooms = lane.rooms;
      const off = firm ? 3 : 1;
      const reach = near0 - toIt - BUNDLE_WIDTH;
      for (let i = firstAbove(across, reach) - 1; i < across.length; i++) {
        if (i < 0) continue;
        const c = across[i] as number;
        if (edge ? c >= near0 : c > near0) break;
        const v = near0 - toIt - c;
        for (let a = a0; a + 1 < along.length && (along[a] as number) + 1 < par1; a++) {
          if ((along[a + 1] as number) - 1 <= par0) continue;
          const idx = (at(i, a) << 2) + off;
          if (v < (rooms[idx] as number)) rooms[idx] = v;
        }
      }
    }
    if (!Number.isNaN(fromIt)) {
      const rooms = lane.rooms;
      const off = firm ? 2 : 0;
      const reach = near1 + fromIt + BUNDLE_WIDTH;
      for (
        let i = Math.max(0, firstAbove(across, near1) - (edge ? 0 : 1));
        i < across.length;
        i++
      ) {
        const c = across[i] as number;
        if (c > reach) break;
        if (c < near1) continue;
        const v = c - near1 - fromIt;
        for (let a = a0; a + 1 < along.length && (along[a] as number) + 1 < par1; a++) {
          if ((along[a + 1] as number) - 1 <= par0) continue;
          const idx = (at(i, a) << 2) + off;
          if (v < (rooms[idx] as number)) rooms[idx] = v;
        }
      }
    }
  };
  // a box on both grids: the lines below it keep `bottom` off it, the others `pad`
  const box = (r: Rect, firm: boolean, pad: number, bottom = pad): void => {
    keepOff(true, firm, r.y, r.y + r.height, r.x, r.x + r.width, pad, bottom);
    keepOff(false, firm, r.x, r.x + r.width, r.y, r.y + r.height, pad, pad);
  };
  for (const n of nodes) {
    if (n.groupBorder) continue;
    box(n.area, false, NODE_KEEP_OUT, NODE_BOTTOM_CLEAR);
    box(n.station, true, HARD_CLEAR);
    if (n.labelArea) {
      box(n.labelArea, false, NODE_KEEP_OUT, NODE_BOTTOM_CLEAR);
      box(n.labelArea, true, HARD_CLEAR, NODE_BOTTOM_CLEAR);
    }
    const { area } = n;
    keepOff(
      true,
      true,
      area.y,
      area.y + area.height,
      area.x,
      area.x + area.width,
      Number.NaN,
      NODE_BOTTOM_CLEAR,
    );
  }
  for (const w of walls) {
    box(w, false, WALL_KEEP_OUT);
    box(w, true, HARD_CLEAR);
  }
  for (const { rect } of groups) {
    for (const firm of [false, true]) {
      const keep = firm ? HARD_CLEAR : BORDER_KEEP_OUT;
      for (const b of [rect.y, rect.y + rect.height]) {
        keepOff(true, firm, b, b, rect.x, rect.x + rect.width, keep, keep, true);
      }
      for (const b of [rect.x, rect.x + rect.width]) {
        keepOff(false, firm, b, b, rect.y, rect.y + rect.height, keep, keep, true);
      }
    }
  }
}

/** A line of the grid this near a zone's border lies on it. */
const ON_BORDER = 0.5;
/** How far off a side of its zone's frame the middle of a node mounted on that side may stand. */
const MOUNT_REACH = 1.5;

/**
 * Closes the stretches that lie on the border of a zone that is an end of a connection: that border is
 * a line of the grid for the doors by which the zone's rails leave it, and no track. A rail led along
 * it is drawn on the frame, and it passes, or turns at, the very crossings where the zone's own rails
 * begin: there no gap can be cut, and the two read as joined. Other rails cross the border, and the
 * zone's own rails leave it at a right angle.
 *
 * A side that a node is mounted on stays open: its rails may leave along it (`MOUNT_BORDER_PORT_COST`),
 * and are moved off the frame once they are led (`widen` in `routeSpread.ts`).
 */
function closeDoorLines(grid: Grid, nodes: readonly RouteNode[]): void {
  const { xs, ys, W } = grid;
  const mounted = nodes.flatMap((n) =>
    n.mountedAxis && !n.groupBorder ? [{ axis: n.mountedAxis, c: stationCenter(n) }] : [],
  );
  const closeSide = (upright: boolean, at: number, lo: number, hi: number): void => {
    if (
      mounted.some(
        ({ axis, c }) =>
          (axis === 'x') === upright &&
          Math.abs((upright ? c.x : c.y) - at) <= MOUNT_REACH &&
          (upright ? c.y : c.x) > lo &&
          (upright ? c.y : c.x) < hi,
      )
    ) {
      return;
    }
    const across = upright ? xs : ys;
    const along = upright ? ys : xs;
    const block = (upright ? grid.upright : grid.level).block;
    const first = Math.max(0, firstAbove(along, lo) - 1);
    for (let i = firstAbove(across, at - ON_BORDER); i < across.length; i++) {
      if ((across[i] as number) >= at + ON_BORDER) break;
      for (let k = first; k + 1 < along.length; k++) {
        if ((along[k] as number) >= hi) break;
        if ((along[k + 1] as number) > lo) block[upright ? k * W + i : i * W + k] = -2;
      }
    }
  };
  for (const { groupBorder: rect } of nodes) {
    if (!rect) continue;
    const right = rect.x + rect.width;
    const bottom = rect.y + rect.height;
    closeSide(true, rect.x, rect.y, bottom);
    closeSide(true, right, rect.y, bottom);
    closeSide(false, rect.y, rect.x, right);
    closeSide(false, bottom, rect.x, right);
  }
}

const lane = (size: number): Lane => ({
  block: new Int32Array(size).fill(-1),
  door: new Uint8Array(size),
  zone: new Int16Array(size).fill(-1),
  use: new Uint8Array(size),
  nearUse: new Uint16Array(size),
  routes: new Array(size),
  badge: new Uint8Array(size),
  border: new Uint8Array(size),
  rooms: new Float32Array(size * 4),
  plainBase: new Float64Array(size),
  fullBase: new Float64Array(size),
  unrelCrowd: new Float64Array(size),
  unrelCrowdDirty: new Uint8Array(size),
  unrelLanes: new Uint8Array(size),
  unrelLanesDirty: new Uint8Array(size),
});

interface GridBufferPool {
  cap: number;
  level: Lane;
  upright: Lane;
  vertexUse: Uint8Array;
  vertexDirs: Uint8Array;
  vertexStraightH: Uint8Array;
  vertexStraightV: Uint8Array;
  pToX: Uint16Array;
  pToY: Uint16Array;
  vertexRoutes: Array<number[] | undefined>;
}

/**
 * The buffers of the last grid built, used again by the next one: only one pooled grid can be in
 * use at a time. `poolW` here is the width the lanes were laid out for, not the width of
 * `routeSearch`'s pools.
 */
const gridPoolBox: { current: GridBufferPool | undefined } = { current: undefined };
let poolW = -1;
let poolPTo = 0;
let poolGrid: Grid | undefined;
const dirtyLvl: number[] = [];
const dirtyUp: number[] = [];
const dirtyVtx: number[] = [];

function clearDirty(arr: Array<number[] | undefined>, dirty: number[]): void {
  for (const i of dirty) arr[i] = undefined;
  dirty.length = 0;
}

function slicePooledLane(p: Lane, size: number, reset: boolean, dirty: number[]): Lane {
  const block = p.block.subarray(0, size);
  const door = p.door.subarray(0, size);
  const zone = p.zone.subarray(0, size);
  const use = p.use.subarray(0, size);
  const nearUse = p.nearUse.subarray(0, size);
  const badge = p.badge.subarray(0, size);
  const border = p.border.subarray(0, size);
  const unrelCrowdDirty = p.unrelCrowdDirty.subarray(0, size);
  const unrelLanesDirty = p.unrelLanesDirty.subarray(0, size);
  if (reset) {
    block.fill(-1);
    door.fill(0);
    zone.fill(-1);
    use.fill(0);
    nearUse.fill(0);
    badge.fill(0);
    border.fill(0);
    // `unrelCrowd` keeps the last grid's values, marked clean: the search reads one only where
    // `nearUse` is not 0, and `bumpNear`, the one way to raise it, marks the value dirty.
    unrelCrowdDirty.fill(0);
    unrelLanesDirty.fill(0);
    clearDirty(p.routes, dirty);
  }
  return {
    block,
    door,
    zone,
    use,
    nearUse,
    routes: p.routes,
    badge,
    border,
    rooms: p.rooms.subarray(0, size * 4),
    plainBase: p.plainBase.subarray(0, size),
    fullBase: p.fullBase.subarray(0, size),
    unrelCrowd: p.unrelCrowd.subarray(0, size),
    unrelCrowdDirty,
    unrelLanes: p.unrelLanes.subarray(0, size),
    unrelLanesDirty,
  };
}

function allocGridBuffers(cap: number) {
  return {
    level: lane(cap),
    upright: lane(cap),
    vertexUse: new Uint8Array(cap),
    vertexDirs: new Uint8Array(cap),
    vertexStraightH: new Uint8Array(cap),
    vertexStraightV: new Uint8Array(cap),
    pToX: new Uint16Array(cap),
    pToY: new Uint16Array(cap),
    vertexRoutes: new Array<number[] | undefined>(cap),
  };
}

function makeGridBuffers(size: number, reusePool: boolean) {
  if (!reusePool) return allocGridBuffers(size);
  let pool = gridPoolBox.current;
  let reset = true;
  if (!pool || size > pool.cap) {
    const cap = Math.max(size, pool ? pool.cap * 2 : 32768);
    pool = { cap, ...allocGridBuffers(cap) };
    gridPoolBox.current = pool;
    poolW = -1;
    poolPTo = 0;
    dirtyLvl.length = dirtyUp.length = dirtyVtx.length = 0;
    reset = false;
  }
  const vertexUse = pool.vertexUse.subarray(0, size);
  const vertexDirs = pool.vertexDirs.subarray(0, size);
  const vertexStraightH = pool.vertexStraightH.subarray(0, size);
  const vertexStraightV = pool.vertexStraightV.subarray(0, size);
  if (reset) {
    vertexUse.fill(0);
    vertexDirs.fill(0);
    vertexStraightH.fill(0);
    vertexStraightV.fill(0);
    clearDirty(pool.vertexRoutes, dirtyVtx);
  }
  return {
    level: slicePooledLane(pool.level, size, reset, dirtyLvl),
    upright: slicePooledLane(pool.upright, size, reset, dirtyUp),
    vertexUse,
    vertexDirs,
    vertexStraightH,
    vertexStraightV,
    pToX: pool.pToX.subarray(0, size),
    pToY: pool.pToY.subarray(0, size),
    vertexRoutes: pool.vertexRoutes,
  };
}

function buildNearMask(coords: readonly number[]): Uint8Array {
  const mask = new Uint8Array(coords.length);
  for (let i = 0; i + 1 < coords.length; i++) {
    if ((coords[i + 1] as number) - (coords[i] as number) < RAIL_GAP) mask[i] = 1;
  }
  return mask;
}

/** The grid for a diagram, with what closes each stretch and which zone it lies in. */
export function buildGrid(
  nodes: readonly RouteNode[],
  groups: readonly RouteGroup[],
  walls: readonly Rect[],
  edges: readonly RouteEdge[],
  reusePool = false,
): Grid {
  const ports = portsOf(nodes, edges, walls);
  const { xs, ys } = linesOf(nodes, groups, walls, ports);
  const size = xs.length * ys.length;
  const nearRow = buildNearMask(ys);
  const nearCol = buildNearMask(xs);
  const bufs = makeGridBuffers(size, reusePool);
  const { pToX, pToY } = bufs;
  const xLen = xs.length;
  const yLen = ys.length;
  if (!reusePool || poolW !== xLen || poolPTo < size) {
    for (let iy = 0; iy < yLen; iy++) {
      const off = iy * xLen;
      for (let ix = 0; ix < xLen; ix++) {
        pToX[off + ix] = ix;
        pToY[off + ix] = iy;
      }
    }
    if (reusePool) {
      poolW = xLen;
      poolPTo = size;
    }
  }
  const grid: Grid = {
    xs,
    ys,
    W: xLen,
    H: yLen,
    level: bufs.level,
    upright: bufs.upright,
    nearRow,
    nearCol,
    vertexUse: bufs.vertexUse,
    vertexDirs: bufs.vertexDirs,
    vertexStraightH: bufs.vertexStraightH,
    vertexStraightV: bufs.vertexStraightV,
    pToX,
    pToY,
    vertexRoutes: bufs.vertexRoutes,
    ports,
    xIndex: new Map(xs.map((x, i) => [x, i])),
    yIndex: new Map(ys.map((y, i) => [y, i])),
  };
  if (reusePool) poolGrid = grid;
  const stationLines = { xs: new Set<number>(), ys: new Set<number>() };
  nodes.forEach((n, k) => {
    if (n.groupBorder) return;
    stationLines.xs.add(n.station.x + n.station.width / 2);
    stationLines.ys.add(n.station.y + n.station.height / 2);
    close(grid, nodeCloseBox(n.area), k, grid.ports[k]);
    if (n.labelArea) close(grid, nodeCloseBox(n.labelArea), k, grid.ports[k]);
  });
  for (const w of walls) {
    close(grid, w, -2);
    close(
      grid,
      { x: w.x - 4, y: w.y - 4, width: w.width + 8, height: w.height + 8 },
      -2,
      undefined,
      stationLines,
    );
  }
  closeDoorLines(grid, nodes);
  markZones(grid, groups);
  markBadges(grid, nodes);
  markBorders(grid, groups);
  markRoom(grid, nodes, groups, walls);
  // Precompute static per-stretch base costs (length * badge * border) once per grid.
  const { W, H } = grid;
  const lvlBadge = grid.level.badge;
  const lvlBorder = grid.level.border;
  const lvlPlain = grid.level.plainBase;
  const lvlFull = grid.level.fullBase;
  for (let iy = 0; iy < H; iy++) {
    const rowOff = iy * W;
    for (let ix = 0; ix < W - 1; ix++) {
      const s = rowOff + ix;
      const len = (xs[ix + 1] as number) - (xs[ix] as number);
      const pb = lvlBadge[s] === 1 ? len * UNDER_BADGE : len;
      lvlPlain[s] = pb;
      lvlFull[s] = lvlBorder[s] === 1 ? pb * ALONG_BORDER : pb;
    }
  }
  const upBorder = grid.upright.border;
  const upPlain = grid.upright.plainBase;
  const upFull = grid.upright.fullBase;
  for (let iy = 0; iy < H - 1; iy++) {
    const len = (ys[iy + 1] as number) - (ys[iy] as number);
    const rowOff = iy * W;
    for (let ix = 0; ix < W; ix++) {
      const s = rowOff + ix;
      upPlain[s] = len;
      upFull[s] = upBorder[s] === 1 ? len * ALONG_BORDER : len;
    }
  }
  return grid;
}

/** The heading of the step from crossing `p` to its neighbor `q`: right 0, down 1, left 2, up 3. */
export const headingOf = (p: number, q: number, W: number): number =>
  q - p === 1 ? 0 : q - p === W ? 1 : q - p === -1 ? 2 : 3;

/** A route's way through a crossing: the heading it comes with and the heading it leaves with. */
export const passage = (route: number, into: number, out: number): number =>
  (route << 4) | (into << 2) | out;

/**
 * On which side of someone heading `forward` an arm of a crossing lies: -1 left, 1 right, 0
 * straight on or straight behind.
 */
const sideOf = (arm: number, forward: number): number =>
  arm === forward || arm === ((forward + 2) & 3) ? 0 : arm === ((forward + 3) & 3) ? -1 : 1;

/**
 * Whether a route crosses another one at a crossing it comes to heading `d` and leaves heading
 * `nd`, where `other` is the other route's passage through that crossing.
 *
 * Two routes that both go straight through cross there. Two that run on together do not, yet:
 * that is asked where they part. And two that part here after running together cross if they
 * are not on the same sides of each other as where they met: one that joined from the left and
 * leaves to the right has to get across. `earlier` gives the route's way back from the
 * crossing, one step a call: the crossing before, times four, plus the heading it was reached
 * with; -1 when there is none.
 */
export function crossesAt(
  vertexRoutes: Grid['vertexRoutes'],
  other: number,
  d: number,
  nd: number,
  earlier: () => number,
): boolean {
  const back = (d + 2) & 3;
  const otherBack = (((other >> 2) & 3) + 2) & 3;
  const otherOn = other & 3;
  if (nd === otherBack || nd === otherOn) return false;
  if (back !== otherBack && back !== otherOn) {
    return otherOn === ((otherBack + 2) & 3) && nd === ((back + 2) & 3);
  }
  const route = other >> 4;
  const parting = sideOf(nd, d) - sideOf(otherBack === back ? otherOn : otherBack, d);
  let forward = d;
  for (let step = earlier(); step !== -1; step = earlier()) {
    const list = vertexRoutes[step >> 2];
    let there = -1;
    if (list) {
      for (let k = 0; k < list.length; k++) {
        if ((list[k] as number) >> 4 === route) {
          there = list[k] as number;
          break;
        }
      }
    }
    // The other route starts or ends here, at its station: nothing to cross.
    if (there < 0) return false;
    const into = step & 3;
    const cameFrom = (into + 2) & 3;
    const thereBack = (((there >> 2) & 3) + 2) & 3;
    const otherFrom = thereBack === forward ? there & 3 : thereBack;
    if (cameFrom !== otherFrom) {
      return (
        Math.sign(sideOf(cameFrom, forward) - sideOf(otherFrom, forward)) !== Math.sign(parting)
      );
    }
    forward = into;
  }
  return false;
}

/**
 * Whether two corners at one crossing read as something else than two corners. They do unless one
 * lies inside the other (the same two arms): back to back they read as two rails that cross, and
 * with one arm in common and the other two in line as one rail that runs straight on.
 */
export function cornersClash(
  back: number,
  on: number,
  otherBack: number,
  otherOn: number,
): boolean {
  return (
    on !== ((back + 2) & 3) &&
    otherOn !== ((otherBack + 2) & 3) &&
    !((back === otherBack && on === otherOn) || (back === otherOn && on === otherBack))
  );
}

/** Checks whether a materialized grid path crosses `other` at vertex index `k`. */
export function pathCrossesAt(
  vertexRoutes: Grid['vertexRoutes'],
  other: number,
  path: readonly number[],
  k: number,
  W: number,
  d: number,
  nd: number,
): boolean {
  let j = k;
  return crossesAt(vertexRoutes, other, d, nd, () => {
    j--;
    return j >= 1
      ? (path[j] as number) * 4 + headingOf(path[j - 1] as number, path[j] as number, W)
      : -1;
  });
}

function bumpNear(l: Lane, idx: number, delta: 1 | -1): void {
  if (delta > 0) l.nearUse[idx] = (l.nearUse[idx] as number) + 1;
  else if ((l.nearUse[idx] as number) > 0) l.nearUse[idx] = (l.nearUse[idx] as number) - 1;
  l.unrelCrowdDirty[idx] = 1;
}

function touchStretchUse(
  l: Lane,
  stretch: number,
  isLevel: boolean,
  grid: Grid,
  delta: 1 | -1,
): void {
  if (delta > 0) l.use[stretch] = Math.min(255, (l.use[stretch] as number) + 1);
  else if ((l.use[stretch] as number) > 0) l.use[stretch] = (l.use[stretch] as number) - 1;
  l.unrelLanesDirty[stretch] = 1;
  bumpNear(l, stretch, delta);
  const at = (isLevel ? grid.pToY[stretch] : grid.pToX[stretch]) as number;
  const step = isLevel ? grid.W : 1;
  const near = isLevel ? grid.nearRow : grid.nearCol;
  if (at > 0 && near[at - 1] === 1) bumpNear(l, stretch - step, delta);
  if (near[at] === 1) bumpNear(l, stretch + step, delta);
}

/** Notes that a route runs on every stretch of `path`, which makes them dearer for the next. */
export function occupy(grid: Grid, path: readonly number[], edgeIndex = -1): void {
  const { W, vertexUse, vertexDirs, vertexStraightH, vertexStraightV, vertexRoutes } = grid;
  const pooled = grid === poolGrid;
  let prevOut = 0;
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i] as number;
    const q = path[i + 1] as number;
    const isLevel = Math.abs(p - q) === 1;
    const l = isLevel ? grid.level : grid.upright;
    const stretch = Math.min(p, q);
    touchStretchUse(l, stretch, isLevel, grid, 1);
    if (edgeIndex >= 0) {
      const list = l.routes[stretch];
      if (list) list.push(edgeIndex);
      else {
        l.routes[stretch] = [edgeIndex];
        if (pooled) (isLevel ? dirtyLvl : dirtyUp).push(stretch);
      }
      const out = headingOf(p, q, W);
      if (i > 0) {
        const packed = passage(edgeIndex, prevOut, out);
        const vList = vertexRoutes[p];
        if (vList) vList.push(packed);
        else {
          vertexRoutes[p] = [packed];
          if (pooled) dirtyVtx.push(p);
        }
        vertexUse[p] = Math.min(255, (vertexUse[p] as number) + 1);
        vertexDirs[p] = (vertexDirs[p] as number) | (1 << ((prevOut + 2) & 3)) | (1 << out);
        if (prevOut === out) {
          const arr = (prevOut & 1) === 0 ? vertexStraightH : vertexStraightV;
          arr[p] = Math.min(255, (arr[p] as number) + 1);
        }
      }
      prevOut = out;
    }
  }
}

/** Removes a route from every stretch of `path` before re-routing it. */
export function unoccupy(grid: Grid, path: readonly number[], edgeIndex: number): void {
  const { vertexUse, vertexDirs, vertexStraightH, vertexStraightV, vertexRoutes } = grid;
  for (let i = 0; i + 1 < path.length; i++) {
    const p = path[i] as number;
    const q = path[i + 1] as number;
    const isLevel = Math.abs(p - q) === 1;
    const l = isLevel ? grid.level : grid.upright;
    const stretch = Math.min(p, q);
    const list = l.routes[stretch];
    if (list) {
      const idx = list.indexOf(edgeIndex);
      if (idx !== -1) list.splice(idx, 1);
      if (list.length === 0) l.routes[stretch] = undefined;
    }
    touchStretchUse(l, stretch, isLevel, grid, -1);
    if (i > 0) {
      const vList = vertexRoutes[p];
      if (vList) {
        let mask = 0;
        let sh = 0;
        let sv = 0;
        for (let m = vList.length - 1; m >= 0; m--) {
          const entry = vList[m] as number;
          if (entry >> 4 === edgeIndex) vList.splice(m, 1);
          else {
            const into = (entry >> 2) & 3;
            const out = entry & 3;
            mask |= (1 << ((into + 2) & 3)) | (1 << out);
            if (into === out) {
              if ((into & 1) === 0) sh++;
              else sv++;
            }
          }
        }
        vertexUse[p] = Math.min(255, vList.length);
        vertexDirs[p] = mask;
        vertexStraightH[p] = sh;
        vertexStraightV[p] = sv;
        if (vList.length === 0) vertexRoutes[p] = undefined;
      }
    }
  }
}
