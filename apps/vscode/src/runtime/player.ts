import type { Layout } from '../layout';
import type { DavDocument } from '../model/types';
import {
  automaticPoses,
  buildDefs,
  buildScene,
  calmMove,
  clamp,
  followFrame,
  HOLD_MS,
  type IconShapes,
  measureCalloutsWith,
  type Packet,
  PHASE_MS,
  paceView,
  pacingZoom,
  type ResolvedView,
  resolveView,
  stepFrame,
  wholeDiagramFrame,
  zoneMoves,
} from '../scene';
import { Camera } from './camera';
import {
  type Controls,
  createControls,
  isPlaybackSpeed,
  type PlayMode,
  SPEEDS,
  setButtonPressed,
  showChoice,
  showPlayback,
} from './controls';
import { StepDock } from './dock';
import { clear, html, renderSvg, svg } from './dom';
import { VIEWER_STRINGS, type ViewerLocale, type ViewerStrings } from './i18n';
import { bindKeyboard, bindPointer, trackInputModality } from './input';
import { browserTextMeasure } from './measure';
import { Minimap } from './minimap';
import { PacketLayer } from './packets';
import {
  collectSceneTargets,
  outlineZones,
  type SceneTargets,
  syncPhaseHighlights,
} from './sceneHighlights';
import { renderZoneHud } from './zoneHud';

export { HOLD_MS, SPEEDS };

export interface PlayerData {
  document: DavDocument;
  layout: Layout;
  icons: IconShapes;
  dsl?: string;
}

export interface PlayerOptions {
  locale?: ViewerLocale;
  /**
   * Start playing automatically: `true` runs through all steps, `'step'` repeats the current one.
   * Ignored when the user prefers reduced motion.
   */
  autoplay?: boolean | 'step';
  /** Initial playback speed multiplier (default: 1). */
  speed?: number;
  /** Initial step index (`null` for overview; defaults to 0 when steps exist). */
  initialStep?: number | null;
  /** Listen to keyboard events on the whole window instead of the player root only. */
  globalKeyboard?: boolean;
  /** Optional external toolbar container to mount the playback controls into. */
  playbackSlot?: HTMLElement;
  /** Notified whenever the displayed step or animation phase changes. */
  onPhaseChange?: (view: ResolvedView, phase: number) => void;
  /** Always frame the whole diagram instead of each step's focus. */
  fixedFrame?: boolean;
  /** Draw representative edge labels on the overview (and active animate labels on steps). */
  showLabels?: boolean;
}

function phasesWhere(phases: readonly Packet[][], pred: (p: Packet) => boolean): number[] {
  return phases.flatMap((pkts, idx) => (pkts.some(pred) ? [idx] : []));
}

/**
 * Self-contained diagram player used both by the exported HTML and the webview app.
 * Renders with DOM APIs only (CSP-friendly: no innerHTML, no style attributes; CSSOM only).
 */
export class Player {
  #data: PlayerData;
  readonly #strings: ViewerStrings;
  readonly #reducedMotion: boolean;

  #stepIndex: number | null;
  #playMode: 'node' | 'step' | 'all';
  #speed = 1;
  #view: ResolvedView;
  readonly #views = new Map<string, ResolvedView>();

  #phase = 0;
  /** The reader turned animation off. */
  #motionOff = false;
  /** Playback is frozen in place and resumes from the same position. */
  #paused = false;
  /** While stopped: `phase` was picked by clicking a node and shows its packets. */
  #pinned = false;
  #elapsed = 0;
  #lastFrame = 0;
  #frame = 0;
  #targets: SceneTargets = { groups: [], flows: [], edgeLabels: [], stops: [] };
  /**
   * The scene drawn for each view, with its targets: a step shown again is not drawn anew. Its
   * highlights are set again for the phase that plays, and a new document has new views.
   */
  readonly #scenes = new WeakMap<ResolvedView, { scene: SVGElement; targets: SceneTargets }>();
  /** A step is being framed: a move of the camera to its packets would be framed over at once. */
  #framing = false;

  readonly #camera: Camera;
  #userMoved = false;
  #followAnim = false;
  #showLabels: boolean;
  /** The reader asked for the whole diagram; the camera stays until the next step. */
  #holdFrame = false;
  /** The phases were timed before the canvas had a size, at zoom 1. */
  #pacedWithoutSize = false;

  readonly #root: HTMLElement;
  readonly #zoneHud: HTMLElement;
  readonly #minimap: Minimap;
  readonly #packets = new PacketLayer();
  readonly #dock: StepDock;
  readonly #controls: Controls;
  readonly #svgEl: SVGSVGElement;
  readonly #world: SVGGElement;
  readonly #sceneLayer: SVGGElement;
  readonly #titleEl: HTMLElement;
  readonly #onPhaseChange: ((view: ResolvedView, phase: number) => void) | undefined;
  readonly #fixedFrame: boolean;
  readonly #cleanups: Array<() => void> = [];

  constructor(container: HTMLElement, data: PlayerData, options: PlayerOptions = {}) {
    this.#data = data;
    this.#onPhaseChange = options.onPhaseChange;
    this.#fixedFrame = options.fixedFrame ?? false;
    this.#strings = VIEWER_STRINGS[options.locale ?? 'en'];
    this.#reducedMotion =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasSteps = data.document.steps.length > 0;
    const initialStep =
      options.initialStep !== undefined
        ? hasSteps && options.initialStep !== null
          ? clamp(options.initialStep, 0, data.document.steps.length - 1)
          : null
        : hasSteps
          ? 0
          : null;
    // In a browser the callouts are sized by the text as it is drawn, not by an estimate.
    measureCalloutsWith(browserTextMeasure());
    this.#showLabels = options.showLabels ?? false;
    this.#view = this.#resolveStep(initialStep);
    this.#stepIndex = this.#view.stepIndex;
    this.#playMode =
      !hasSteps || !options.autoplay || this.#reducedMotion
        ? 'node'
        : options.autoplay === 'step'
          ? 'step'
          : 'all';
    if (options.speed !== undefined && isPlaybackSpeed(options.speed)) {
      this.#speed = options.speed;
    }

    const s = this.#strings;
    this.#svgEl = svg('svg', { class: 'dav-canvas', role: 'img' });
    this.#world = svg('g', { class: 'dav-world' });
    this.#sceneLayer = svg('g');
    this.#svgEl.append(renderSvg(buildDefs()), this.#world);
    this.#world.append(this.#sceneLayer, this.#packets.layer);
    this.#camera = new Camera(
      this.#svgEl,
      this.#world,
      this.#reducedMotion,
      () => this.#onCameraMove(),
      () => this.#ensureLoop(),
    );

    this.#titleEl = html('h1', { class: 'dav-title' });
    this.#dock = new StepDock(s, (index) => this.#showStep(index));
    this.#controls = createControls(s, this.#speed, {
      selectStep: (index) => this.#showStep(index),
      prev: () => this.prev(),
      next: () => this.next(),
      togglePlayback: () => this.#togglePlayback('step'),
      playIn: (mode) => this.#playIn(mode),
      toggleMotion: () => this.toggleMotion(),
      setSpeed: (speed) => {
        this.#speed = speed;
      },
      zoomBy: (factor) => this.#zoomBy(factor),
      fit: () => this.#showWholeDiagram(),
      toggleFollow: () => this.toggleFollowAnim(),
      toggleMinimap: () => this.toggleMinimap(),
      toggleLabels: () => this.toggleLabels(),
    });
    const { playbackBar, zoomGroup } = this.#controls;
    this.#controls.stepHead.append(this.#dock.info);

    if (options.playbackSlot) {
      clear(options.playbackSlot);
      options.playbackSlot.append(playbackBar);
    }

    this.#zoneHud = html('div', {
      class: 'dav-zone-hud',
      'aria-hidden': 'true',
      'data-testid': 'zone-hud',
    });
    this.#zoneHud.hidden = true;
    this.#minimap = new Minimap((x, y) => this.#panTo(x, y));

    const viewport = html(
      'main',
      { class: 'dav-viewport' },
      this.#svgEl,
      this.#zoneHud,
      this.#titleEl,
      this.#minimap.element,
      zoomGroup,
    );
    this.#root = html(
      'div',
      { class: 'dav-app', tabindex: '0' },
      html(
        'header',
        { class: 'dav-topbar' },
        !options.playbackSlot && html('div', { class: 'dav-topbar-main' }, playbackBar),
        this.#dock.element,
      ),
      viewport,
    );
    container.append(this.#root);

    bindPointer(viewport, this.#svgEl, {
      panBy: (dx, dy) => {
        this.#camera.panBy(dx, dy);
        this.#userMoved = true;
      },
      zoomAt: (factor, x, y) => this.#zoomBy(factor, x, y),
      selectNode: (nodeId) => this.selectNodeAnimation(nodeId),
    });
    trackInputModality();
    this.#cleanups.push(
      bindKeyboard(options.globalKeyboard ? window : this.#root, this.#root, playbackBar, {
        next: () => this.next(),
        prev: () => this.prev(),
        togglePlay: () => this.#togglePlayback('step'),
        showOverview: () => this.#showStep(null),
      }),
    );
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        this.#camera.invalidateSize();
        // The bar under the canvas grows and shrinks with the description of a step: a glide to
        // the step just shown goes on to where the new size frames it, instead of jumping there.
        this.#reframe(this.#camera.isEasing);
      });
      ro.observe(viewport);
      this.#cleanups.push(() => ro.disconnect());
    }

    this.#syncZones();
    this.#renderChrome();
    this.#updateMotionButton();
    setButtonPressed(this.#controls.labelsBtn, this.#showLabels);
    this.#applyView(this.#view, {}, false);
  }

  /** Replaces the diagram (e.g. after an edit) while keeping the current step if possible. */
  update(data: PlayerData): void {
    this.#data = data;
    this.#views.clear();
    const count = data.document.steps.length;
    // Without steps nothing plays, and nothing is left frozen for when they come back.
    if (count === 0) this.#setPlayback('node', false);
    const index =
      this.#stepIndex === null ? null : count === 0 ? null : Math.min(this.#stepIndex, count - 1);
    this.#syncZones();
    this.#renderChrome();
    this.#showStep(index, { keepPhase: true });
    this.#reframe(false);
  }

  destroy(): void {
    cancelAnimationFrame(this.#frame);
    this.#controls.closeMenus();
    for (const c of this.#cleanups) c();
    this.#controls.playbackBar.remove();
    this.#root.remove();
  }

  goTo(index: number | null): void {
    this.#showStep(index);
  }

  getSvgElement(): SVGSVGElement {
    return this.#svgEl;
  }

  getWorldElement(): SVGGElement {
    return this.#world;
  }

  getView(): ResolvedView {
    return this.#view;
  }

  getStepIndex(): number | null {
    return this.#stepIndex;
  }

  get showLabels(): boolean {
    return this.#showLabels;
  }

  isPlaying(): boolean {
    return this.#isAllRunning() || this.#isStepRunning();
  }

  #isAllRunning(): boolean {
    return this.#playMode === 'all' && !this.#paused;
  }

  /** "Play step" only runs while the current view has something to play. */
  #isStepRunning(): boolean {
    return (
      this.#playMode === 'step' &&
      !this.#paused &&
      !this.#isStopped() &&
      this.#view.phases.length > 0
    );
  }

  next(): void {
    const count = this.#data.document.steps.length;
    if (count === 0) return;
    this.#showStep(this.#stepIndex === null ? 0 : (this.#stepIndex + 1) % count);
  }

  prev(): void {
    const count = this.#data.document.steps.length;
    if (count === 0) return;
    if (this.#stepIndex === null || this.#stepIndex === 0) this.#showStep(null);
    else this.#showStep(this.#stepIndex - 1);
  }

  /** Turns animation off (a still view of the step) or back on. */
  toggleMotion(): void {
    this.#setMotionOff(!this.#motionOff);
    this.#setPlayback('node', false);
    this.#phase = 0;
    this.#elapsed = 0;
    this.#renderPackets();
    this.#updateStepProgress();
    this.#ensureLoop();
  }

  #setMotionOff(off: boolean): void {
    this.#motionOff = off;
    this.#pinned = false;
    this.#updateMotionButton();
  }

  #updateMotionButton(): void {
    const off = this.#isStopped();
    setButtonPressed(
      this.#controls.motionBtn,
      off,
      off ? this.#strings.startMotion : this.#strings.stopMotion,
    );
  }

  #isStopped(): boolean {
    return this.#motionOff || this.#reducedMotion;
  }

  /**
   * What plays and whether it is frozen, and the button and the moves that show it: written
   * here only, so that what is shown never parts from what plays.
   */
  #setPlayback(mode: 'node' | PlayMode, paused: boolean): void {
    this.#playMode = mode;
    this.#paused = paused;
    this.#updatePlayButton();
  }

  /**
   * Plays a mode chosen in the menu. A playback under way carries on from where it is in the new
   * mode; a paused one resumes. The play button itself always plays the current step.
   */
  #playIn(chosen: PlayMode): void {
    const mode = this.#modeOf(chosen);
    if (this.isPlaying()) {
      this.#setPlayback(mode, false);
      this.#ensureLoop();
    } else {
      this.#togglePlayback(mode);
    }
  }

  /**
   * Freezes whatever plays, in place; otherwise starts `mode`, or resumes a frozen playback in
   * `mode` from where it stopped. The overview has nothing to resume: there `mode` starts from
   * the first step, frozen or not.
   */
  #togglePlayback(chosen: PlayMode): void {
    if (this.#data.document.steps.length === 0) return;
    const mode = this.#modeOf(chosen);
    this.#setMotionOff(false);
    if (this.isPlaying()) {
      this.#setPlayback(this.#playMode, true);
    } else if (this.#paused && this.#stepIndex !== null) {
      this.#setPlayback(mode, false);
    } else {
      this.#setPlayback(mode, false);
      if (this.#stepIndex === null) {
        this.#showStep(0);
      } else {
        this.#phase = 0;
        this.#elapsed = 0;
        this.#renderPackets();
      }
    }
    this.#ensureLoop();
  }

  /**
   * With motion reduced nothing of a step moves, so playing a step shows nothing: every playback
   * shows the steps one after another, as Play all does.
   */
  #modeOf(mode: PlayMode): PlayMode {
    return this.#reducedMotion ? 'all' : mode;
  }

  selectNodeAnimation(nodeId: string): void {
    const phases = this.#view.phases;
    if (phases.length === 0) return;
    let matching = phasesWhere(phases, (p) => p.from === nodeId);
    if (matching.length === 0) matching = phasesWhere(phases, (p) => p.to === nodeId);
    if (matching.length === 0) return;

    const currentPos = matching.indexOf(this.#phase);
    if (this.#isStopped()) {
      // Each click shows the node's next phase; past the last one the still view returns.
      const picked = this.#pinned && currentPos >= 0 ? matching[currentPos + 1] : matching[0];
      if (picked !== undefined) {
        this.selectPhase(picked);
      } else {
        this.#pinned = false;
        this.#phase = 0;
        this.#renderPackets();
      }
      return;
    }
    const nextPhase =
      this.#playMode === 'node' && currentPos >= 0
        ? (matching[(currentPos + 1) % matching.length] ?? matching[0] ?? 0)
        : (matching[0] ?? 0);

    this.selectPhase(nextPhase);
  }

  /** Shows one phase: repeating it, or parked on its rail while animation is stopped. */
  selectPhase(index: number): void {
    if (!this.#view.phases[index]) return;
    this.#phase = index;
    // A phase picked ends any playback, with motion or without.
    this.#setPlayback('node', false);
    if (this.#isStopped()) {
      this.#pinned = true;
      this.#renderPackets();
      return;
    }
    this.#elapsed = 0;
    this.#renderPackets();
    this.#ensureLoop();
  }

  toggleMinimap(): void {
    setButtonPressed(this.#controls.minimapBtn, this.#minimap.toggle());
    this.#updateCameraOverlays();
  }

  toggleLabels(): void {
    this.#showLabels = !this.#showLabels;
    setButtonPressed(this.#controls.labelsBtn, this.#showLabels);
    this.#showStep(this.#stepIndex, { keepPhase: true });
  }

  toggleFollowAnim(): void {
    this.#followAnim = !this.#followAnim;
    setButtonPressed(this.#controls.followBtn, this.#followAnim);
    if (this.#followAnim) {
      this.#userMoved = false;
      this.#focusCurrentPhase(false);
    } else {
      this.#fit();
    }
    this.#repace();
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------

  #renderChrome(): void {
    const { document: doc } = this.#data;
    this.#titleEl.textContent = doc.title;
    this.#svgEl.setAttribute('aria-label', doc.title || this.#strings.diagram);
    const noSteps = doc.steps.length === 0;
    this.#controls.playBtn.disabled = noSteps;
    this.#controls.playModeBtn.disabled = noSteps;
    // With motion reduced every playback plays all the steps: there is no mode to choose.
    this.#controls.playModeBtn.hidden = this.#reducedMotion;
    this.#controls.motionBtn.disabled = noSteps || this.#reducedMotion;
    this.#controls.speedBtn.disabled = noSteps;
    this.#controls.stepMenu.setItems([
      { value: 'overview', label: this.#strings.overview },
      ...doc.steps.map((_, i) => ({ value: String(i), label: this.#stepLabel(i) })),
    ]);
    this.#dock.setSteps(doc.steps);
  }

  /** Recomputes what depends on the diagram's zones, after a new document arrived. */
  #syncZones(): void {
    const { document: doc, layout } = this.#data;
    const hasZones = doc.groups.length > 0;
    this.#controls.minimapBtn.hidden = !hasZones;
    // The moves float over the canvas, so that it never resizes during playback.
    this.#zoneHud.hidden = !hasZones;
    this.#minimap.setDiagram(doc, layout);
  }

  #panTo(x: number, y: number): void {
    this.#userMoved = true;
    this.#camera.centerOn(x, y);
  }

  #resolveStep(index: number | null): ResolvedView {
    const step = index !== null && this.#data.document.steps[index] !== undefined ? index : null;
    const key = `${step ?? ''}:${this.#showLabels ? 1 : 0}`;
    let view = this.#views.get(key);
    if (!view) {
      view = resolveView(
        this.#data.document,
        this.#data.layout,
        step,
        this.#showLabels ? { showLabels: true } : undefined,
      );
      this.#views.set(key, view);
    }
    return view;
  }

  #showStep(index: number | null, opts: { keepPhase?: boolean } = {}): void {
    this.#applyView(this.#resolveStep(index), opts);
  }

  #applyView(view: ResolvedView, opts: { keepPhase?: boolean } = {}, smooth = true): void {
    this.#view = view;
    this.#stepIndex = view.stepIndex;
    // A step shown after a pause is shown as on opening, its first phase repeating: what was
    // paused is left, and nothing plays on by itself.
    if (!opts.keepPhase && this.#paused) this.#setPlayback('node', false);
    clear(this.#sceneLayer);
    let drawn = this.#scenes.get(view);
    if (!drawn) {
      const scene = renderSvg(buildScene(view, this.#data.icons));
      this.#sceneLayer.append(scene);
      drawn = { scene, targets: collectSceneTargets(this.#sceneLayer) };
      this.#scenes.set(view, drawn);
    } else {
      this.#sceneLayer.append(drawn.scene);
    }
    this.#targets = drawn.targets;
    this.#updateDock();
    this.#updateCameraOverlays();
    this.#minimap.showStep(this.#view);
    if (!opts.keepPhase) this.#holdFrame = false;
    if (!opts.keepPhase || this.#phase >= this.#view.phases.length) {
      this.#phase = 0;
      this.#elapsed = 0;
      this.#pinned = false;
    }
    this.#pace(0);
    // Keep after #pace(0): keepPhase: true during update() relies on updated phaseDurations.
    this.#updateStepProgress();
    const framing = !opts.keepPhase && !this.#followAnim && !this.#userMoved;
    this.#framing = framing;
    this.#renderPackets();
    this.#framing = false;
    if (framing) this.#frameStep(smooth);
    this.#ensureLoop();
  }

  #renderPackets(): void {
    this.#packets.clear();
    const stopped = this.#isStopped();
    this.#onPhaseChange?.(this.#view, stopped && !this.#pinned ? -1 : this.#phase);
    const phases = this.#view.phases;
    if (phases.length === 0) {
      if (this.#followAnim) this.#focusCurrentPhase(true);
      this.#updateZoneHud();
      return;
    }

    const active = phases[this.#phase] ?? [];
    if (!stopped) {
      this.#packets.render(active, this.#data.icons, (packet) =>
        Math.min(1, this.#elapsed / packet.durationMs),
      );
    } else if (this.#pinned) {
      // A picked phase is parked at the middle of its path.
      this.#packets.render(active, this.#data.icons, (packet) => (packet.roundTrip ? 0.25 : 0.5));
    }
    syncPhaseHighlights(this.#targets, phases, this.#phase, stopped, this.#pinned);
    if (this.#followAnim) this.#focusCurrentPhase(!stopped);
    else if (
      !stopped &&
      !this.#userMoved &&
      !this.#holdFrame &&
      !this.#fixedFrame &&
      !this.#framing
    ) {
      const frame = calmMove(
        this.#camera.viewSize,
        this.#data.layout,
        this.#currentPackets(),
        this.#camera.destination,
      );
      if (frame) this.#camera.frame(frame, true);
    }
    this.#updateZoneHud();
  }

  #currentPackets(): Packet[] {
    const phases = this.#view.phases;
    return phases[Math.min(this.#phase, phases.length - 1)] ?? [];
  }

  #phaseMs(index: number): number {
    return this.#view.phaseDurations[index] ?? PHASE_MS;
  }

  /**
   * Times the phases from `from` on by how far their packets move on screen. The automatic
   * camera sets the pace; a closer view the reader chose slows the packets, by less than it
   * enlarges them (`pacingZoom`), and a view further out leaves them as they are. An `opening` step starts where the
   * step is framed; otherwise the camera goes on from where it is heading.
   */
  #pace(from: number, opening = from === 0): void {
    const size = this.#camera.viewSize;
    this.#pacedWithoutSize = size.width === 0 || size.height === 0;
    if (this.#pacedWithoutSize) {
      paceView(this.#view, [], from);
      return;
    }
    // The follow camera frames every phase again, so a zoom by hand lasts one phase at most.
    const byHand = !this.#followAnim && (this.#userMoved || this.#holdFrame);
    const chosen = byHand ? this.#camera.destination.zoom : 0;
    // Under a view chosen by hand, the automatic camera's poses are the ones it frames the step at.
    const poses = automaticPoses(size, this.#data.layout, this.#view, {
      follow: this.#followAnim,
      fixed: this.#fixedFrame,
      from,
      ...(opening || byHand ? {} : { resume: this.#camera.destination }),
    });
    paceView(
      this.#view,
      poses.map((pose) => pacingZoom(pose.zoom, chosen)),
      from,
    );
  }

  /**
   * Times again what has not started playing, after the camera changed how large it draws the
   * diagram. A phase in motion keeps its time, so that its packets do not jump.
   */
  #repace(): void {
    const moving = !this.#isStopped() && this.#elapsed > 0;
    const from = this.#pacedWithoutSize ? 0 : moving ? this.#phase + 1 : this.#phase;
    this.#pace(this.#isStopped() ? 0 : from);
    this.#updateStepProgress();
  }

  /** Says which zones the current phase moves between, and outlines them. */
  #updateZoneHud(): void {
    clear(this.#zoneHud);
    const packets = this.#currentPackets();
    if (packets.length === 0 || (this.#isStopped() && !this.#pinned)) {
      outlineZones(this.#targets, []);
      return;
    }
    const moves = zoneMoves(this.#view, packets);
    const ms = this.#phaseMs(this.#phase) / this.#speed;
    renderZoneHud(this.#zoneHud, moves, ms);
    outlineZones(this.#targets, moves);
  }

  /** Keeps zone names and the minimap on the camera. */
  #updateCameraOverlays(): void {
    const world = this.#camera.visibleWorld();
    if (!world) return;
    this.#minimap.setCamera(world);
  }

  #stepLabel(index: number): string {
    return `${index + 1}. ${this.#data.document.steps[index]?.title ?? ''}`;
  }

  #updateDock(): void {
    const index = this.#view.stepIndex;
    const { stepBtn, stepMenu } = this.#controls;
    showChoice(
      stepBtn,
      stepMenu,
      index === null ? this.#strings.overview : this.#stepLabel(index),
      index === null ? 'overview' : String(index),
    );
    this.#dock.showStep(this.#view, this.#data.document.steps.length);
    this.#updatePlayButton();
  }

  /** Fills the current step's ruler graduation in proportion to its animation phases. */
  #updateStepProgress(): void {
    this.#dock.updateProgress(
      this.#stepIndex,
      this.#view.phaseDurations,
      this.#phase,
      this.#elapsed,
      this.#isStopped(),
    );
  }

  #updatePlayButton(): void {
    this.#zoneHud.classList.toggle('is-paused', this.#paused);
    const playing = this.isPlaying();
    showPlayback(this.#controls, this.#strings, playing);
    // The button says what it plays.
    if (this.#reducedMotion && !playing) {
      setButtonPressed(this.#controls.playBtn, false, this.#strings.playAll);
    }
  }

  // ---------------------------------------------------------------------------
  // Animation loop
  // ---------------------------------------------------------------------------

  #ensureLoop(): void {
    const animating =
      this.#camera.isEasing ||
      (!this.#paused && !this.#isStopped() && this.#view.phases.length > 0);
    if (!animating && (this.#playMode === 'node' || this.#paused)) return;
    if (this.#frame) return;
    this.#lastFrame = performance.now();
    this.#frame = requestAnimationFrame((t) => this.#tick(t));
  }

  #tick(now: number): void {
    this.#frame = 0;
    const rawDt = Math.min(100, now - this.#lastFrame);
    const dt = rawDt * this.#speed;
    this.#lastFrame = now;
    if (!this.#paused) this.#elapsed += dt;

    this.#camera.advance(rawDt);

    if (this.#paused) {
      if (this.#camera.isEasing) this.#frame = requestAnimationFrame((t) => this.#tick(t));
      return;
    }

    const phases = this.#isStopped() ? [] : this.#view.phases;
    if (this.#playMode === 'node') {
      if (phases.length > 0) {
        this.#packets.place(this.#elapsed);
        if (this.#elapsed >= this.#phaseMs(this.#phase) + 400) {
          this.#elapsed = 0;
          this.#pace(this.#phase, false);
          this.#packets.reset();
          this.#updateZoneHud();
        }
      }
    } else if (this.#phase < phases.length) {
      this.#packets.place(this.#elapsed);
      if (this.#elapsed >= this.#phaseMs(this.#phase)) {
        this.#phase++;
        this.#elapsed = 0;
        if (this.#phase < phases.length) {
          this.#renderPackets();
        }
      }
    } else if (this.#elapsed >= HOLD_MS) {
      if (this.#playMode === 'all') {
        this.next();
        return;
      }
      // 'step' mode: replay all phases of the current step from the beginning, from where the
      // camera is now.
      this.#phase = 0;
      this.#elapsed = 0;
      this.#pace(0, false);
      this.#renderPackets();
    }

    this.#updateStepProgress();

    // A step with no phases has nothing to time unless the player must move on from it.
    // Rendering a phase may already have scheduled the next frame through the camera.
    if (!this.#frame && (this.#playMode === 'all' || phases.length > 0 || this.#camera.isEasing)) {
      this.#frame = requestAnimationFrame((t) => this.#tick(t));
    }
  }

  // ---------------------------------------------------------------------------
  // Pan & zoom
  // ---------------------------------------------------------------------------

  #reframe(smooth: boolean): void {
    if (this.#followAnim) this.#focusCurrentPhase(smooth);
    else if (!this.#userMoved) this.#frameStep(smooth);
    this.#repace();
  }

  #focusCurrentPhase(smooth: boolean): void {
    const phases = this.#view.phases;
    const packets =
      phases.length === 0
        ? []
        : this.#isStopped() && !this.#pinned
          ? phases.flat()
          : this.#currentPackets();
    this.#camera.frame(followFrame(this.#data.layout, packets), smooth);
  }

  /** Shows the whole diagram and hands the camera back to automatic framing. */
  #fit(): void {
    this.#userMoved = false;
    this.#camera.frame(wholeDiagramFrame(this.#data.layout, this.#view), false);
  }

  /** The fit button: stops following, and keeps the whole diagram until the next step. */
  #showWholeDiagram(): void {
    if (this.#followAnim) {
      this.#followAnim = false;
      setButtonPressed(this.#controls.followBtn, false);
    }
    this.#holdFrame = true;
    this.#fit();
    this.#repace();
  }

  #onCameraMove(): void {
    // Written only when it changes: a pan leaves it as it is, and a glide changes it now and then.
    const zoom = `${Math.round(this.#camera.zoom * 100)}%`;
    if (this.#controls.zoomLabel.textContent !== zoom) this.#controls.zoomLabel.textContent = zoom;
    this.#updateCameraOverlays();
  }

  /**
   * Frames what the current step is about (see `stepFrame`), or the whole diagram while the
   * reader holds it: an edit or a new size of the canvas keeps what Fit showed.
   */
  #frameStep(smooth: boolean): void {
    const follow = !this.#holdFrame && !this.#isStopped() && this.#view.phases.length > 0;
    const frame = stepFrame(this.#camera.viewSize, this.#data.layout, this.#view, {
      fixed: this.#fixedFrame || this.#holdFrame,
      ...(follow ? { follow: this.#currentPackets() } : {}),
    });
    this.#camera.frame(frame, smooth);
  }

  #zoomBy(factor: number, cx?: number, cy?: number): void {
    this.#camera.zoomBy(factor, cx, cy);
    this.#userMoved = true;
    this.#repace();
  }
}
