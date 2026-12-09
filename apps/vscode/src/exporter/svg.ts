import { parse } from '../dsl';
import { computeLayout, type Layout, type Rect } from '../layout';
import type { DavDocument } from '../model/types';
import type { ViewerLocale } from '../runtime/i18n';
import sceneStyles from '../runtime/scene.css?raw';
import {
  buildDefs,
  buildScene,
  fitText,
  h,
  measureCalloutsWith,
  type Pose,
  resolveView,
  type Size,
  stillDiagramFrame,
  THEME_COLOR,
  type VElement,
  type VNode,
  visibleWorld,
  wholeDiagramFrame,
} from '../scene';
import { collectUsedIcons } from './icons';
import {
  CANVAS_HEIGHT,
  cameraKeys,
  paceForCamera,
  placesAcrossSteps,
  planCamera,
  WIDTH,
  wholeAcrossSteps,
  wholeCanvas,
  wholePose,
} from './svgCamera';
import {
  header,
  minimap,
  minimapFrame,
  PAD_X,
  TIMELINE_HEIGHT,
  timeline,
  ZONE_STRIP_HEIGHT,
  zoneStrip,
} from './svgChrome';
import {
  Clock,
  num,
  pushAll,
  roundRect,
  type StepSlot,
  schedule,
  type Timing,
  viewBoxOf,
} from './svgClock';
import { animatedPacket, animateHighlights, stillHighlights } from './svgScene';
import { shareScenes } from './svgShare';
import { toXml } from './xml';

export { paceForCamera, planCamera } from './svgCamera';
export { type PhaseSlot, type StepSlot, schedule } from './svgClock';

export interface SvgExportOptions {
  locale?: ViewerLocale;
  /**
   * `true` (default) plays every step in a loop, with the camera following the flow as in the
   * preview. `false`, or a diagram without steps, gives a still picture of the whole diagram.
   */
  animate?: boolean;
  /**
   * Where an animated SVG looks. `'follow'` (default) moves like the preview's camera: closer on
   * each step, and on to the zones a phase moves between. `'whole'` keeps the whole diagram in
   * view, on a canvas of its proportions, and only the flows move.
   */
  camera?: 'follow' | 'whole';
  /**
   * Exports only this step (0-based), keeping its number in the diagram. Animated, it repeats the
   * step's phases, as "Play step" does; still, it frames the whole diagram while showing the
   * step's state and lit flows as the preview does with animation stopped. Every step by default.
   */
  step?: number;
  /**
   * Still SVG only: draws representative edge labels on the overview (or active `animate` labels
   * on `--step N --still`) for static architecture sharing. `false` by default.
   */
  labels?: boolean;
}

/**
 * The animated SVG is meant for places that show images but run no script, such as a README on
 * GitHub or GitLab. Everything moves with SMIL, which works in `<img>`, and the whole file is one
 * loop: every animation lasts the length of the playback and repeats.
 */

const SVG_STYLES = sceneStyles
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/var\(\s*--vscode-[\w-]+,\s*((?:[^()]|\([^()]*\))+)\)/g, '$1')
  .replace(/\s*([{};,])\s*/g, '$1')
  .replace(/([;{])(--?[\w-]+)\s*:\s*/g, '$1$2:')
  .replace(/;}/g, '}')
  .replace(/:root\b/g, '.dav-svg')
  .trim()
  // The player's page sets its font on its own elements; an exported image has only this rule.
  .concat('.dav-svg{font-family:var(--dav-font)}');

/**
 * The rule that keeps a page's styles for links off the wrappers of an animated SVG
 * (`Clock.showWrappedDuring`): each is an `<a>` without a link, which a page that inlines the file
 * would style with its rules for `a` (a color, an underline, a weight the texts inside inherit).
 * It unsets everything on them, so that they draw as a `<g>` would, and only where a page can
 * reach them:
 * - `:not(:root)` on the file's root `<svg>` (class `dav-svg`, `svgDocument`): it matches only when
 *   the file is inlined in a page. As an `<img>` or opened alone, the root `<svg>` is the
 *   document's root, nothing outside reaches the file, and the rule matches nothing (unsetting
 *   every property of a thousand wrappers costs Firefox time on each frame).
 * - `#dav-no-such-id` in `:is()`, an id no element has: it raises the rule to the specificity of
 *   an id, (1,2,1), above a page's ordinary rules for links (`a`, `a:hover`, `.content a`).
 * - `a:not([href])`: the wrappers, never a link a picture might one day draw.
 * A page's `!important` rules for `a`, and its rules for what an `a` holds (`a text`), still
 * reach. Not in `SVG_STYLES`, whose `:root` is rewritten, and not in a still SVG, which has no
 * wrappers.
 */
export const WRAPPER_RESET = ':is(.dav-svg,#dav-no-such-id):not(:root) a:not([href]){all:unset}';

/** The opacity of a dimmed element, by the stylesheet's rule: an animation dims as the class does. */
function dimmedOpacity(): string {
  const value = /\.dav-dimmed\{opacity:\s*([^;}]+)\}/.exec(SVG_STYLES)?.[1];
  if (value === undefined) throw new Error('No rule for .dav-dimmed in the scene stylesheet');
  return value.trim();
}

/** Generates an SVG file that needs no script and makes no external request. */
export function exportSvg(source: string | DavDocument, options: SvgExportOptions = {}): string {
  // An exported picture is measured by the estimate wherever it is made, so that it is the same
  // file the CLI writes: in the playground, the player in the same page has the callouts measured
  // by the browser (`Player`).
  const measured = measureCalloutsWith(null);
  try {
    return svgOf(source, options);
  } finally {
    measureCalloutsWith(measured);
  }
}

function svgOf(source: string | DavDocument, options: SvgExportOptions): string {
  const document = typeof source === 'string' ? parse(source).document : source;
  const layout = computeLayout(document);
  const locale = options.locale ?? 'en';
  const { step, labels = false } = options;
  if (step !== undefined) {
    if (!Number.isInteger(step) || step < 0 || step >= document.steps.length) {
      throw new RangeError(`No step ${step} in a diagram with ${document.steps.length} steps`);
    }
    return options.animate === false
      ? stepStillSvg(document, layout, step, locale, labels)
      : animatedSvg(document, layout, locale, options.camera ?? 'follow', step);
  }
  return options.animate === false || document.steps.length === 0
    ? stillSvg(document, layout, labels)
    : animatedSvg(document, layout, locale, options.camera ?? 'follow');
}

function svgDocument(
  size: Size,
  viewBox: string,
  title: string,
  description: string | undefined,
  children: VNode[],
  styles = SVG_STYLES,
): string {
  const resolvedTitle = title || 'DynamicArchitectViewer';
  const root = h(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      class: 'dav-svg',
      width: num(size.width),
      height: num(size.height),
      viewBox,
      role: 'img',
      'aria-label': resolvedTitle,
      'aria-describedby': description ? 'dav-desc' : undefined,
    },
    h('title', {}, resolvedTitle),
    description ? h('desc', { id: 'dav-desc' }, description) : null,
    h('style', {}, styles),
    ...children,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n${toXml(root)}\n`;
}

function sheetSvg(
  height: number,
  title: string,
  description: string,
  children: Array<VElement | null>,
  styles = SVG_STYLES,
): string {
  return svgDocument(
    { width: WIDTH, height },
    `0 0 ${WIDTH} ${num(height)}`,
    title,
    description,
    [
      h('rect', { x: 0, y: 0, width: WIDTH, height, fill: THEME_COLOR.bg }),
      ...children.filter((c): c is VElement => c !== null),
    ],
    styles,
  );
}

function worldSvg(top: number, height: number, world: Rect, ...children: VElement[]): VElement {
  return h(
    'svg',
    {
      x: 0,
      y: top,
      width: WIDTH,
      height,
      viewBox: viewBoxOf(world),
      preserveAspectRatio: 'xMidYMid meet',
    },
    buildDefs(),
    ...children,
  );
}

const headerDivider = (top: number): VElement =>
  h('path', { d: `M 0 ${top + 0.5} H ${WIDTH}`, stroke: THEME_COLOR.border });

const stepDescLine = (index: number, title: string | undefined): string =>
  title ? `${index + 1}. ${title}` : `${index + 1}`;

const STILL_TITLE_SIZE = 20;
const STILL_TITLE_BAND = 40;
const STILL_TITLE_PAD_X = 24;

function stillSvg(doc: DavDocument, layout: Layout, labels = false): string {
  const view = resolveView(doc, layout, null, labels ? { showLabels: true } : undefined);
  const icons = collectUsedIcons(doc);
  const { rect } = wholeDiagramFrame(layout, view);
  const titleText = doc.title.trim();
  const hasTitle = titleText.length > 0;
  const frame: Rect = hasTitle
    ? {
        x: rect.x,
        y: rect.y - STILL_TITLE_BAND,
        width: rect.width,
        height: rect.height + STILL_TITLE_BAND,
      }
    : rect;
  const titleEl = hasTitle
    ? h(
        'text',
        {
          x: num(frame.x + STILL_TITLE_PAD_X),
          y: num(frame.y + 30),
          class: 'dav-still-title',
          'font-size': STILL_TITLE_SIZE,
          fill: THEME_COLOR.fg,
        },
        fitText(
          titleText,
          STILL_TITLE_SIZE,
          Math.max(120, frame.width - STILL_TITLE_PAD_X * 2),
          'bold',
        ),
      )
    : null;
  return svgDocument(frame, viewBoxOf(frame), doc.title, undefined, [
    h('rect', { ...roundRect(frame), fill: THEME_COLOR.bg }),
    buildDefs(),
    ...(titleEl ? [titleEl] : []),
    buildScene(view, icons),
  ]);
}

/** One step as a still picture of the whole diagram, under the step's number and text. */
function stepStillSvg(
  doc: DavDocument,
  layout: Layout,
  index: number,
  locale: ViewerLocale,
  labels = false,
) {
  const view = resolveView(doc, layout, index, labels ? { showLabels: true } : undefined);
  const icons = collectUsedIcons(doc);
  const { rect } = stillDiagramFrame(layout, view);
  const canvas = wholeCanvas(rect);
  const slot: StepSlot = { index, view, start: 0, phasesEnd: 0, end: 1, phases: [] };
  // A clock whose one moment is the whole file: nothing in it changes, so nothing animates.
  const head = header([slot], doc.steps.length, locale, new Clock(1), null);
  const scene = buildScene(view, icons);
  stillHighlights(scene, view);
  const world = worldSvg(
    head.height + 1,
    canvas.height,
    visibleWorld(canvas, wholePose(canvas, rect)),
    scene,
  );
  return sheetSvg(
    head.height + 1 + canvas.height,
    doc.title,
    stepDescLine(index, doc.steps[index]?.title),
    [world, head.el, headerDivider(head.height)],
  );
}

function animatedSvg(
  doc: DavDocument,
  layout: Layout,
  locale: ViewerLocale,
  cameraMode: 'follow' | 'whole',
  only?: number,
): string {
  const { steps, total } = schedule(doc, layout, only, paceForCamera(doc, layout, cameraMode));
  const icons = collectUsedIcons(doc);
  const clock = new Clock(total);
  const wholeRect = wholeAcrossSteps(doc, layout, steps);
  const canvas: Size =
    cameraMode === 'whole' ? wholeCanvas(wholeRect) : { width: WIDTH, height: CANVAS_HEIGHT };

  const events: Array<[number, Pose]> =
    cameraMode === 'whole'
      ? [[0, wholePose(canvas, wholeRect)]]
      : planCamera(canvas, layout, steps);
  const camera = cameraKeys(events, total).map(([t, pose]): [number, Rect] => [
    t,
    visibleWorld(canvas, pose),
  ]);
  const start = events[0]?.[1];
  const startWorld = start ? visibleWorld(canvas, start) : wholeRect;
  // The minimap only helps when the camera ever leaves out a place a reader finds their way by.
  const places = placesAcrossSteps(doc, layout, steps);
  const zoomedIn = camera.some(
    ([, r]) =>
      r.x > places.x + 1 ||
      r.y > places.y + 1 ||
      r.x + r.width < places.x + places.width - 1 ||
      r.y + r.height < places.y + places.height - 1,
  );
  const mapFrame = cameraMode === 'follow' && zoomedIn ? minimapFrame(doc, layout) : null;

  const head = header(steps, doc.steps.length, locale, clock, mapFrame?.size ?? null);
  const timelineTop = head.height;
  // One step has nothing to rule; a line separates the header from what follows.
  const zoneTop = timelineTop + (only === undefined ? TIMELINE_HEIGHT : 1);
  const strip = doc.groups.length > 0 ? zoneStrip(steps, zoneTop, clock) : null;
  const canvasTop = zoneTop + (strip ? ZONE_STRIP_HEIGHT : 0);
  const canvasBottom = canvasTop + canvas.height;

  const world = worldSvg(canvasTop, canvas.height, startWorld);
  pushAll(
    world,
    clock.track(
      'viewBox',
      camera.map(([t, r]) => [t, viewBoxOf(r)]),
      { eased: true },
    ),
  );
  // Every step's scene, written as one: what steps draw alike is written once.
  const timing: Timing = new Map();
  const scenes = steps.map((step) => {
    const scene = buildScene(step.view, icons);
    animateHighlights(scene, step, timing);
    return { scene, span: [step.start, step.end] as const };
  });
  pushAll(world, shareScenes(scenes, timing, clock, dimmedOpacity()));
  // Each phase's packets, shown while it plays, in a wrapper skipped while hidden.
  const packets = h('g', { class: 'dav-layer-packets' });
  for (const step of steps) {
    for (const phase of step.phases) {
      packets.children.push(
        clock.showWrappedDuring(
          phase.packets.map((packet) => animatedPacket(packet, phase, clock, icons)),
          [[phase.start, phase.end]],
        ),
      );
    }
  }
  world.children.push(packets);

  const map =
    mapFrame &&
    minimap(
      mapFrame,
      steps,
      {
        x: WIDTH - PAD_X - mapFrame.size.width,
        y: (head.height - mapFrame.size.height) / 2,
      },
      camera,
      clock,
    );

  const description = steps
    .map((step) => stepDescLine(step.index, doc.steps[step.index]?.title))
    .join('\n');
  return sheetSvg(
    canvasBottom,
    doc.title,
    description,
    [
      world,
      head.el,
      only === undefined ? timeline(steps, timelineTop, clock, total) : headerDivider(timelineTop),
      strip,
      map,
    ],
    SVG_STYLES + WRAPPER_RESET,
  );
}
