/**
 * The nodes of a scene: each station with its icon, its names and its badge, and a window bar for
 * the nodes drawn as screens.
 */
import { type Rect, stationRect } from '../layout';
import { badgeArea } from './areas';
import { dimClass, wrappedTspans } from './drawZones';
import type { IconShapes } from './icons';
import { iconGlyph } from './packet';
import { paint, THEME_COLOR } from './paint';
import type { ResolvedNode } from './resolve';
import {
  BADGE_MAX_WIDTH,
  BADGE_SIZE,
  fitText,
  NODE_LABEL_SIZE,
  NODE_LABEL_WRAP_LINE_HEIGHT,
  NODE_SUB_SIZE,
  nodeTextBaselines,
  textWidth,
  wrapText,
} from './text';
import { h, type VElement } from './vnode';

const ICON_SIZE = 22;
const WINDOW_BAR = 10;
const WINDOW_ICON_SIZE = 17;
function nodeLabelMetrics(n: ResolvedNode) {
  const { x, y, width } = n.rect;
  const labelLines = wrapText(n.label, NODE_LABEL_SIZE, width, 2, 'bold');
  const wrapped = labelLines.length > 1;
  const [labelY, subY] = nodeTextBaselines(y, wrapped);
  return { cx: x + width / 2, labelLines, wrapped, labelY, subY };
}

/** Bounding box of a border-mounted node's label and sub-label for group border stroke gaps. */
export function mountedLabelBox(n: ResolvedNode): Rect {
  const { width } = n.rect;
  const { cx, labelLines, wrapped, labelY, subY } = nodeLabelMetrics(n);
  const labelW = Math.max(0, ...labelLines.map((line) => textWidth(line, NODE_LABEL_SIZE, 'bold')));
  const subW = n.sub ? textWidth(fitText(n.sub, NODE_SUB_SIZE, width), NODE_SUB_SIZE) : 0;
  const maskW = Math.min(width, Math.max(labelW, subW) + 8);
  const maskTop = labelY - NODE_LABEL_SIZE + 1;
  const maskBot = n.sub
    ? subY + 3
    : labelY + (wrapped ? (labelLines.length - 1) * NODE_LABEL_WRAP_LINE_HEIGHT : 0) + 3;
  return {
    x: cx - maskW / 2,
    y: maskTop,
    width: maskW,
    height: Math.max(16, maskBot - maskTop),
  };
}

export function nodeElement(n: ResolvedNode, icons: IconShapes): VElement {
  const { width } = n.rect;
  const station = stationRect(n.rect, n.icon);
  const isWindow = n.icon === 'screen' || n.icon === 'modal';
  const strokeColor = n.accent ? paint(n.accent) : THEME_COLOR.fg;

  const { cx, labelLines, labelY, subY } = nodeLabelMetrics(n);
  const cy = station.y + station.height / 2;
  const shape = {
    fill: THEME_COLOR.nodeBg,
    stroke: strokeColor,
    'stroke-width': 3.5,
    class: 'dav-station',
  };
  const labelContent = wrappedTspans(
    labelLines,
    cx,
    NODE_LABEL_WRAP_LINE_HEIGHT,
    fitText(n.label, NODE_LABEL_SIZE, width, 'bold'),
  );

  return h(
    'g',
    { class: dimClass('dav-node', n.dimmed), 'data-id': n.id },
    h('title', {}, n.sub ? `${n.label}\n${n.sub}` : n.label),
    isWindow
      ? h('rect', {
          x: station.x,
          y: station.y,
          width: station.width,
          height: station.height,
          rx: 6,
          ...shape,
        })
      : h('circle', { cx, cy, r: station.width / 2, ...shape }),
    isWindow ? windowBar(station, strokeColor) : null,
    iconGlyph(
      icons,
      n.icon,
      { x: cx, y: isWindow ? cy + WINDOW_BAR / 2 : cy },
      isWindow ? WINDOW_ICON_SIZE : ICON_SIZE,
      {
        stroke: strokeColor,
        'stroke-width': 2,
      },
    ),
    h(
      'text',
      {
        x: cx,
        y: labelY,
        'text-anchor': 'middle',
        class: 'dav-node-label',
        'font-size': NODE_LABEL_SIZE,
        fill: THEME_COLOR.fg,
      },
      ...labelContent,
    ),
    n.sub
      ? h(
          'text',
          {
            x: cx,
            y: subY,
            'text-anchor': 'middle',
            class: 'dav-node-sub',
            'font-size': NODE_SUB_SIZE,
            fill: THEME_COLOR.fg,
          },
          fitText(n.sub, NODE_SUB_SIZE, width),
        )
      : null,
    n.badge ? badge(badgeMiddle(n), station.y, n.badge, strokeColor) : null,
  );
}

function windowBar(station: Rect, stroke: string): VElement {
  const lineY = station.y + WINDOW_BAR;
  return h(
    'g',
    {},
    h('path', {
      d: `M ${station.x} ${lineY} H ${station.x + station.width}`,
      stroke,
      'stroke-width': 1.75,
    }),
    ...[0, 1].map((i) =>
      h('circle', {
        cx: station.x + 7 + i * 5,
        cy: station.y + WINDOW_BAR / 2 + 0.5,
        r: 1.4,
        fill: stroke,
      }),
    ),
  );
}

/** The middle of a node's badge: above its station, or beside it (`badgeArea`). */
function badgeMiddle(n: ResolvedNode): number {
  const [area] = badgeArea(n);
  return area ? area.x + area.width / 2 : 0;
}

function badge(cx: number, stationTop: number, text: string, color: string): VElement {
  const label = fitText(text, BADGE_SIZE, BADGE_MAX_WIDTH, 'bold');
  const width = textWidth(label, BADGE_SIZE, 'bold') + 16;
  const y = stationTop - 25;
  return h(
    'g',
    { class: 'dav-badge' },
    h('rect', { x: cx - width / 2, y, width, height: 20, rx: 10, fill: color }),
    h(
      'text',
      { x: cx, y: y + 14, 'text-anchor': 'middle', 'font-size': BADGE_SIZE, fill: THEME_COLOR.bg },
      label,
    ),
  );
}
