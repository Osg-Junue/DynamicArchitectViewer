/**
 * The zones of a scene: their frames, with gaps where a node stands on a border, and their names.
 */
import type { Rect } from '../layout';
import { type Interval, subtractIntervals } from './drawRails';
import type { IconShapes } from './icons';
import { iconGlyph } from './packet';
import { paint, THEME_COLOR } from './paint';
import type { ResolvedGroup } from './resolve';
import { fitText, wrapText } from './text';
import { h, type VElement } from './vnode';
import { ZONE_LABEL, zoneLabelRoom } from './zones';

export function dimClass(base: string, dimmed: boolean): string {
  return dimmed ? `${base} dav-dimmed` : base;
}

const GROUP_RADIUS = 14;
const MOUNT_BORDER_GAP_PAD = 3;

/**
 * Traces a rounded group border with clean gaps wherever a border-mounted node's label crosses it,
 * keeping translucent nested group fills seamless behind the text.
 */
function gappedGroupBorderPath(rect: Rect, mountedMasks: readonly Rect[]): string | null {
  const { x, y, width: w, height: h } = rect;
  const r = Math.min(GROUP_RADIUS, w / 2, h / 2);
  const gaps: [Interval[], Interval[], Interval[], Interval[]] = [[], [], [], []];
  const tol = 2;

  for (const box of mountedMasks) {
    const bx1 = box.x - MOUNT_BORDER_GAP_PAD;
    const bx2 = box.x + box.width + MOUNT_BORDER_GAP_PAD;
    const by1 = box.y - MOUNT_BORDER_GAP_PAD;
    const by2 = box.y + box.height + MOUNT_BORDER_GAP_PAD;
    if (bx2 > x + r && bx1 < x + w - r) {
      if (box.y <= y + tol && box.y + box.height >= y - tol) gaps[0].push([bx1, bx2]);
      if (box.y <= y + h + tol && box.y + box.height >= y + h - tol) gaps[2].push([bx1, bx2]);
    }
    if (by2 > y + r && by1 < y + h - r) {
      if (box.x <= x + w + tol && box.x + box.width >= x + w - tol) gaps[1].push([by1, by2]);
      if (box.x <= x + tol && box.x + box.width >= x - tol) gaps[3].push([by1, by2]);
    }
  }

  if (gaps.every((g) => g.length === 0)) return null;

  const fmt = (n: number) => Number(n.toFixed(2));
  const cmds: string[] = [];
  let curX = Number.NaN;
  let curY = Number.NaN;
  const moveTo = (px: number, py: number) => {
    if (!Number.isFinite(curX) || Math.abs(curX - px) > 1e-3 || Math.abs(curY - py) > 1e-3) {
      cmds.push(`M ${fmt(px)} ${fmt(py)}`);
      curX = px;
      curY = py;
    }
  };
  const emitSide = (
    lo: number,
    hi: number,
    sideGaps: Interval[],
    rev: boolean,
    pt: (t: number) => [number, number],
    arcFrom: [number, number],
    arcEnd: [number, number],
  ) => {
    const segs = subtractIntervals(lo, hi, sideGaps);
    if (rev) segs.reverse();
    for (const [a, b] of segs) {
      const [sx, sy] = pt(rev ? b : a);
      const [ex, ey] = pt(rev ? a : b);
      moveTo(sx, sy);
      cmds.push(`L ${fmt(ex)} ${fmt(ey)}`);
      curX = ex;
      curY = ey;
    }
    moveTo(arcFrom[0], arcFrom[1]);
    cmds.push(`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(arcEnd[0])} ${fmt(arcEnd[1])}`);
    curX = arcEnd[0];
    curY = arcEnd[1];
  };

  emitSide(x + r, x + w - r, gaps[0], false, (t) => [t, y], [x + w - r, y], [x + w, y + r]);
  emitSide(
    y + r,
    y + h - r,
    gaps[1],
    false,
    (t) => [x + w, t],
    [x + w, y + h - r],
    [x + w - r, y + h],
  );
  emitSide(x + r, x + w - r, gaps[2], true, (t) => [t, y + h], [x + r, y + h], [x, y + h - r]);
  emitSide(y + r, y + h - r, gaps[3], true, (t) => [x, t], [x, y + r], [x + r, y]);

  return cmds.join(' ');
}

/** Groups are zones: a tinted area behind the stations they contain. */
export function groupElement(g: ResolvedGroup, mountedMasks: readonly Rect[]): VElement {
  const { x, y, width, height } = g.rect;
  // Uniform tint across nesting levels; nested zones paint an opaque background backdrop first so
  // parent tints never bleed through and muddy inner colors (e.g. orange -> purple -> green).
  const fillOpacity = g.color ? 0.12 : 0.06;
  const fill = g.color ? paint(g.color) : THEME_COLOR.fg;
  const strokeAttrs = {
    // A hairline in the zone's own color: boost stroke contrast slightly at depth >= 2 so deep
    // nested boundaries (e.g. AZ/Subnet) stay crisp.
    stroke: fill,
    'stroke-opacity': g.color ? (g.depth >= 2 ? 0.72 : 0.55) : g.depth >= 2 ? 0.42 : 0.28,
    'stroke-width':
      g.border === 'dashed' ? (g.depth >= 2 ? 1.5 : 1.25) : g.depth >= 2 ? 1.15 : 0.75,
    'stroke-dasharray': g.border === 'dashed' ? '7 5' : undefined,
    'vector-effect': 'non-scaling-stroke',
  };
  const backdrop =
    g.depth > 0
      ? [
          h('rect', {
            x,
            y,
            width,
            height,
            rx: GROUP_RADIUS,
            fill: THEME_COLOR.bg,
            stroke: 'none',
            class: 'dav-group-bg',
          }),
        ]
      : [];
  const rectBase = { x, y, width, height, rx: GROUP_RADIUS, fill, 'fill-opacity': fillOpacity };
  const gappedPath = mountedMasks.length > 0 ? gappedGroupBorderPath(g.rect, mountedMasks) : null;
  const children = gappedPath
    ? [
        ...backdrop,
        h('rect', { ...rectBase, stroke: 'none' }),
        h('path', { d: gappedPath, fill: 'none', class: 'dav-group-border', ...strokeAttrs }),
      ]
    : [...backdrop, h('rect', { ...rectBase, ...strokeAttrs })];
  return h('g', { class: dimClass('dav-group', g.dimmed), 'data-id': g.id }, ...children);
}

export function wrappedTspans(
  lines: readonly string[],
  x: number,
  lineHeight: number,
  fallback: string,
): Array<VElement | string> {
  return lines.length > 1
    ? lines.map((line, i) => h('tspan', { x, dy: i === 0 ? 0 : lineHeight }, line))
    : [lines[0] ?? fallback];
}

/** A zone's name (and optional icon), in a layer above the rails so that no line can run over it. */
export function groupLabelElement(g: ResolvedGroup, icons: IconShapes): VElement {
  const { x, y, width } = g.rect;
  const hasIcon = g.icon !== undefined;
  const room = zoneLabelRoom(width, hasIcon);
  const labelX = x + ZONE_LABEL.inset + (hasIcon ? ZONE_LABEL.iconOffset : 0);
  const content = wrappedTspans(
    wrapText(g.label, ZONE_LABEL.size, room, 2),
    labelX,
    ZONE_LABEL.lineHeight,
    fitText(g.label, ZONE_LABEL.size, room),
  );
  const iconEl = g.icon
    ? iconGlyph(
        icons,
        g.icon,
        { x: x + ZONE_LABEL.inset + ZONE_LABEL.iconSize / 2, y: y + ZONE_LABEL.baseline - 5.5 },
        ZONE_LABEL.iconSize,
        {
          stroke: g.color ? paint(g.color) : THEME_COLOR.fg,
          'stroke-width': 2.1,
          class: 'dav-group-icon',
        },
      )
    : null;
  return h(
    'g',
    { class: dimClass('dav-group', g.dimmed), 'data-id': g.id },
    iconEl,
    h(
      'text',
      {
        x: labelX,
        y: y + ZONE_LABEL.baseline,
        class: 'dav-group-label',
        'font-size': ZONE_LABEL.size,
        fill: THEME_COLOR.fg,
      },
      ...content,
    ),
  );
}
