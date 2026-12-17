import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import * as scene from '../../scene';
import { ICON_SHAPES } from '../../scene/icons';
import { Player, type PlayerData } from '../player';

vi.mock('../../scene', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../scene')>();
  return { ...actual, resolveView: vi.fn(actual.resolveView) };
});

/** Minimal DOM implementation sufficient to mount `Player` and inspect rendered SVG trees in Node. */
class FakeNode {
  parentNode: FakeElement | null = null;
  constructor(public text: string) {}
  remove(): void {
    this.parentNode?.removeChild(this);
  }
}

class FakeElement {
  parentNode: FakeElement | null = null;
  readonly childNodes: Array<FakeElement | FakeNode> = [];
  readonly attrs = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  readonly style = {
    props: new Map<string, string>(),
    transform: '',
    setProperty(name: string, value: string) {
      this.props.set(name, value);
    },
    removeProperty(name: string) {
      this.props.delete(name);
    },
  };
  hidden = false;
  disabled = false;
  title = '';
  readonly isConnected = true;

  constructor(public readonly tagName: string) {}

  get firstChild(): FakeElement | FakeNode | null {
    return this.childNodes[0] ?? null;
  }

  get children(): FakeElement[] {
    return this.childNodes.filter((n): n is FakeElement => n instanceof FakeElement);
  }

  get textContent(): string {
    return this.childNodes.map((n) => (n instanceof FakeNode ? n.text : n.textContent)).join('');
  }

  set textContent(value: string) {
    this.childNodes.length = 0;
    if (value) this.appendChild(new FakeNode(value));
  }

  readonly classList = {
    add: (...names: string[]) => {
      const set = new Set((this.attrs.get('class') ?? '').split(/\s+/).filter(Boolean));
      for (const n of names) set.add(n);
      this.attrs.set('class', [...set].join(' '));
    },
    remove: (...names: string[]) => {
      const set = new Set((this.attrs.get('class') ?? '').split(/\s+/).filter(Boolean));
      for (const n of names) set.delete(n);
      this.attrs.set('class', [...set].join(' '));
    },
    contains: (name: string) =>
      (this.attrs.get('class') ?? '').split(/\s+/).filter(Boolean).includes(name),
    toggle: (name: string, force?: boolean) => {
      const on = force ?? !this.classList.contains(name);
      if (on) this.classList.add(name);
      else this.classList.remove(name);
      return on;
    },
  };

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value);
    if (name.startsWith('data-')) {
      const key = name.slice(5).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      this.dataset[key] = value;
    }
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    this.attrs.delete(name);
  }

  toggleAttribute(name: string, force?: boolean): boolean {
    const on = force ?? !this.attrs.has(name);
    if (on) this.attrs.set(name, '');
    else this.attrs.delete(name);
    return on;
  }

  appendChild<T extends FakeElement | FakeNode>(child: T): T {
    child.parentNode = this;
    this.childNodes.push(child);
    return child;
  }

  append(...items: Array<FakeElement | FakeNode | string>): void {
    for (const item of items) {
      this.appendChild(typeof item === 'string' ? new FakeNode(item) : item);
    }
  }

  removeChild<T extends FakeElement | FakeNode>(child: T): T {
    const idx = this.childNodes.indexOf(child);
    if (idx >= 0) this.childNodes.splice(idx, 1);
    child.parentNode = null;
    return child;
  }

  remove(): void {
    this.parentNode?.removeChild(this);
  }

  contains(other: FakeElement | FakeNode | null): boolean {
    let cur = other;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  readonly #listeners = new Map<string, Array<(event: unknown) => void>>();

  addEventListener(type: string, listener: (event: unknown) => void): void {
    this.#listeners.set(type, [...(this.#listeners.get(type) ?? []), listener]);
  }
  removeEventListener(): void {}
  /** Calls what listens here for `type`, as a click would. */
  dispatch(type: string): void {
    for (const listener of this.#listeners.get(type) ?? []) listener({ target: this });
  }
  focus(): void {}
  scrollIntoView(): void {}
  getContext(): null {
    return null;
  }
  getBoundingClientRect(): { left: number; top: number; width: number; height: number } {
    return { left: 0, top: 0, width: 960, height: 600 };
  }

  #matchesSimple(part: string): boolean {
    const [tagPart = '', ...classes] = part.split('.');
    if (tagPart && this.tagName.toLowerCase() !== tagPart.toLowerCase()) return false;
    return classes.every((c) => this.classList.contains(c));
  }

  #matchesChain(parts: readonly string[]): boolean {
    if (!this.#matchesSimple(parts[parts.length - 1] ?? '')) return false;
    if (parts.length === 1) return true;
    let cur = this.parentNode;
    for (let i = parts.length - 2; i >= 0; i--) {
      while (cur && !cur.#matchesSimple(parts[i] ?? '')) cur = cur.parentNode;
      if (!cur) return false;
      cur = cur.parentNode;
    }
    return true;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const chains = selector.split(',').map((s) => s.trim().split(/\s+/));
    const found: FakeElement[] = [];
    const walk = (el: FakeElement) => {
      for (const child of el.children) {
        if (chains.some((parts) => child.#matchesChain(parts))) found.push(child);
        walk(child);
      }
    };
    walk(this);
    return found;
  }

  querySelector(selector: string): FakeElement | null {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

function serializeElement(el: FakeElement): string {
  const attrs = [...el.attrs.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}="${v}"`)
    .join(' ');
  const inner = el.childNodes
    .map((n) => (n instanceof FakeNode ? n.text : serializeElement(n)))
    .join('');
  return `<${el.tagName}${attrs ? ` ${attrs}` : ''}>${inner}</${el.tagName}>`;
}

function byTestId(root: FakeElement, id: string): FakeElement {
  const walk = (el: FakeElement): FakeElement | null => {
    for (const child of el.children) {
      if (child.getAttribute('data-testid') === id) return child;
      const inner = walk(child);
      if (inner) return inner;
    }
    return null;
  };
  const found = walk(root);
  if (!found) throw new Error(`no element ${id}`);
  return found;
}

function makeData(dsl: string): PlayerData {
  const { document: doc } = parse(dsl);
  return { document: doc, layout: computeLayout(doc), icons: ICON_SHAPES };
}

/**
 * The globals a `Player` reads, put in place before each test of a block and taken out after
 * it. A test may replace one of them again; it is put back all the same.
 */
function useFakeDom(): void {
  const savedGlobals = new Map<string, unknown>();

  beforeEach(() => {
    const rootDocEl = new FakeElement('html');
    const fakeDoc = {
      documentElement: rootDocEl,
      createElement: (tag: string) => new FakeElement(tag),
      createElementNS: (_ns: string, tag: string) => new FakeElement(tag),
      createTextNode: (text: string) => new FakeNode(text),
      addEventListener: () => {},
      removeEventListener: () => {},
      querySelector: () => null,
    };
    const stubs: Record<string, unknown> = {
      document: fakeDoc,
      window: { addEventListener: () => {}, removeEventListener: () => {} },
      requestAnimationFrame: () => 1,
      cancelAnimationFrame: () => {},
      matchMedia: () => ({ matches: false }),
      ResizeObserver: undefined,
    };
    for (const [k, v] of Object.entries(stubs)) {
      savedGlobals.set(k, (globalThis as Record<string, unknown>)[k]);
      (globalThis as Record<string, unknown>)[k] = v;
    }
  });

  afterEach(() => {
    for (const [k, v] of savedGlobals) {
      if (v === undefined) delete (globalThis as Record<string, unknown>)[k];
      else (globalThis as Record<string, unknown>)[k] = v;
    }
    savedGlobals.clear();
  });
}

function mountPlayer(dsl = SAMPLE_DSL) {
  const container = new FakeElement('div');
  const player = new Player(container as unknown as HTMLElement, makeData(dsl));
  return { player, container };
}

const SAMPLE_DSL = `title "Cache Test"
group app "App" {
  node a "Gateway" [icon: api]
  node b "Service" [icon: server]
  node c "Store" [icon: database]
}
step "First" {
  animate a --> b : "POST /orders"
  static b --> c : "Pool"
}
step "Second" {
  animate b --> c : "INSERT"
}
`;

const EDITED_DSL = `title "Cache Test Edited"
group app "App" {
  node a "Gateway" [icon: api]
  node b "Service" [icon: server]
  node c "Store" [icon: database]
}
step "First Updated" {
  animate a --> b : "PUT /orders"
  static b --> c : "Pool"
}
step "Second" {
  animate b --> c : "UPDATE"
}
`;

describe('Player step view cache', () => {
  useFakeDom();
  beforeEach(() => {
    vi.mocked(scene.resolveView).mockClear();
  });

  function sceneSnapshot(player: Player): string {
    const world = player.getWorldElement() as unknown as FakeElement;
    const sceneLayer = world.children[0];
    if (!sceneLayer) throw new Error('missing scene layer');
    return serializeElement(sceneLayer);
  }

  it('caches resolved views per step and renders the exact same view and DOM on revisits without re-running resolveView', () => {
    const resolveSpy = vi.mocked(scene.resolveView);
    const { player } = mountPlayer();
    try {
      // Initial step 0 resolved once in constructor.
      expect(resolveSpy).toHaveBeenCalledTimes(1);
      const step0View = player.getView();
      const step0Dom = sceneSnapshot(player);
      const step0Durations = [...step0View.phaseDurations];

      // First visit to step 1 and overview resolves each once.
      player.next();
      expect(player.getStepIndex()).toBe(1);
      expect(resolveSpy).toHaveBeenCalledTimes(2);
      const step1View = player.getView();
      const step1Dom = sceneSnapshot(player);

      player.goTo(null);
      expect(player.getStepIndex()).toBeNull();
      expect(resolveSpy).toHaveBeenCalledTimes(3);
      const overviewDom = sceneSnapshot(player);

      // Out-of-range index normalizes to overview and hits the cached overview entry.
      player.goTo(99);
      expect(player.getStepIndex()).toBeNull();
      expect(resolveSpy).toHaveBeenCalledTimes(3);
      expect(sceneSnapshot(player)).toBe(overviewDom);

      // Simulate pacing mutated at another zoom before revisiting step 0: `#applyView` must
      // re-run `#pace(0)` so durations are recomputed cleanly on cache hit.
      step0View.phaseDurations[0] = 999_999;
      if (step0View.phases[0]?.[0]) step0View.phases[0][0].durationMs = 999_999;

      // Revisiting step 0 and step 1 (e.g. looping via next()/prev()) reuses cached views and
      // produces identical SVG DOM and re-paced phase durations.
      player.next();
      expect(player.getStepIndex()).toBe(0);
      expect(resolveSpy).toHaveBeenCalledTimes(3);
      expect(player.getView()).toBe(step0View);
      expect(sceneSnapshot(player)).toBe(step0Dom);
      expect(player.getView().phaseDurations).toEqual(step0Durations);
      expect(player.getView().phases[0]?.[0]?.durationMs).not.toBe(999_999);

      player.next();
      expect(player.getStepIndex()).toBe(1);
      expect(resolveSpy).toHaveBeenCalledTimes(3);
      expect(player.getView()).toBe(step1View);
      expect(sceneSnapshot(player)).toBe(step1Dom);
    } finally {
      player.destroy();
    }
  });

  it('shows a step shown again with the scene drawn for it, set for the phase that plays', () => {
    const { player } = mountPlayer();
    try {
      const drawn = () =>
        ((player.getWorldElement() as unknown as FakeElement).children[0] as FakeElement)
          .children[0];
      const first = drawn();
      const firstDom = sceneSnapshot(player);
      player.next();
      expect(drawn()).not.toBe(first);
      player.prev();
      expect(drawn()).toBe(first);
      expect(sceneSnapshot(player)).toBe(firstDom);
      // A new document is drawn anew.
      player.update(makeData(EDITED_DSL));
      expect(drawn()).not.toBe(first);
    } finally {
      player.destroy();
    }
  });

  it('keys the cache by showLabels so toggleLabels() never returns a stale view', () => {
    const resolveSpy = vi.mocked(scene.resolveView);
    const { player } = mountPlayer();
    try {
      expect(resolveSpy).toHaveBeenCalledTimes(1);
      expect(player.showLabels).toBe(false);
      const labelsOffView = player.getView();
      const labelsOffDom = sceneSnapshot(player);
      expect(
        labelsOffView.edges.find((e) => e.from === 'a' && e.to === 'b')?.label,
      ).toBeUndefined();

      // Turning labels on resolves fresh with showLabels: true.
      player.toggleLabels();
      expect(player.showLabels).toBe(true);
      expect(resolveSpy).toHaveBeenCalledTimes(2);
      const labelsOnView = player.getView();
      const labelsOnDom = sceneSnapshot(player);
      expect(labelsOnView).not.toBe(labelsOffView);
      expect(labelsOnView.edges.find((e) => e.from === 'a' && e.to === 'b')?.label).toBe(
        'POST /orders',
      );
      expect(labelsOnDom).not.toBe(labelsOffDom);

      // Toggling back off and on again hits both cached entries without extra resolveView calls.
      player.toggleLabels();
      expect(player.showLabels).toBe(false);
      expect(resolveSpy).toHaveBeenCalledTimes(2);
      expect(player.getView()).toBe(labelsOffView);
      expect(sceneSnapshot(player)).toBe(labelsOffDom);

      player.toggleLabels();
      expect(player.showLabels).toBe(true);
      expect(resolveSpy).toHaveBeenCalledTimes(2);
      expect(player.getView()).toBe(labelsOnView);
      expect(sceneSnapshot(player)).toBe(labelsOnDom);
    } finally {
      player.destroy();
    }

    const preEnabled = new Player(
      new FakeElement('div') as unknown as HTMLElement,
      makeData(SAMPLE_DSL),
      { showLabels: true },
    );
    try {
      expect(preEnabled.showLabels).toBe(true);
    } finally {
      preEnabled.destroy();
    }
  });

  it('clears the cache in update() so edited documents always resolve fresh', () => {
    const resolveSpy = vi.mocked(scene.resolveView);
    const { player } = mountPlayer(SAMPLE_DSL);
    try {
      expect(resolveSpy).toHaveBeenCalledTimes(1);
      const beforeView = player.getView();
      expect(beforeView.stepTitle).toBe('First');
      expect(beforeView.phases[0]?.[0]?.label).toBe('POST /orders');

      // Populate step 1 in the cache as well.
      player.goTo(1);
      expect(resolveSpy).toHaveBeenCalledTimes(2);
      expect(player.getView().phases[0]?.[0]?.label).toBe('INSERT');

      // Back to step 0 (cache hit).
      player.goTo(0);
      expect(resolveSpy).toHaveBeenCalledTimes(2);

      // Update with edited diagram: cache is cleared and step 0 resolves fresh.
      player.update(makeData(EDITED_DSL));
      expect(resolveSpy).toHaveBeenCalledTimes(3);
      expect(player.getView()).not.toBe(beforeView);
      expect(player.getView().stepTitle).toBe('First Updated');
      expect(player.getView().phases[0]?.[0]?.label).toBe('PUT /orders');

      // Step 1 was also cleared and resolves fresh with updated packet label.
      player.goTo(1);
      expect(resolveSpy).toHaveBeenCalledTimes(4);
      expect(player.getView().phases[0]?.[0]?.label).toBe('UPDATE');

      // Revisiting step 0 now hits the post-update cache.
      player.goTo(0);
      expect(resolveSpy).toHaveBeenCalledTimes(4);
      expect(player.getView().stepTitle).toBe('First Updated');
    } finally {
      player.destroy();
    }
  });
});

describe('Player camera and playback', () => {
  useFakeDom();

  /** A row of nodes, of which each step shows two: a step's frame is not the whole diagram. */
  const ROW = `title "Row"
node a "A" [icon: api]
node b "B" [icon: server]
node c "C" [icon: server]
node d "D" [icon: server]
node e "E" [icon: database]
step "One" {
  animate a --> b : "first"
}
step "Two" {
  animate d --> e : "second"
}
step "Three" {
  animate b --> c : "third"
}
`;

  it('keeps the whole diagram after Fit when the diagram is edited or the canvas resized', () => {
    let resized = (): void => {};
    (globalThis as Record<string, unknown>).ResizeObserver = class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe(): void {}
      disconnect(): void {}
    };
    const { player, container } = mountPlayer(ROW);
    try {
      const world = player.getWorldElement() as unknown as FakeElement;
      const fit = byTestId(container, 'btn-zoom-fit');
      const stepPose = world.getAttribute('transform');
      fit.dispatch('click');
      const whole = world.getAttribute('transform');
      expect(whole).not.toBe(stepPose);

      player.update(makeData(ROW.replace('"first"', '"first call"')));
      expect(world.getAttribute('transform')).toBe(whole);
      resized();
      expect(world.getAttribute('transform')).toBe(whole);

      // Fit holds until the next step, which is framed as before.
      player.next();
      player.update(makeData(ROW));
      expect(world.getAttribute('transform')).not.toBe(whole);
    } finally {
      player.destroy();
    }
  });

  it('closes in again on a phase it shows too small to read, as the exported SVG does', () => {
    const frames: Array<(now: number) => void> = [];
    (globalThis as Record<string, unknown>).requestAnimationFrame = (cb: (now: number) => void) =>
      frames.push(cb);
    /** Runs frames 100 ms apart until the camera has long settled. */
    const settle = () => {
      let now = performance.now();
      for (let i = 0; i < 100 && frames.length > 0; i++) {
        now += 100;
        frames.shift()?.(now);
      }
    };
    const dsl = `title "Row"
${Array.from({ length: 12 }, (_, i) => `node a${i + 1} "N${i + 1}"`).join('\n')}
step "Chain" {
${Array.from({ length: 11 }, (_, i) => `  static a${i + 1} --> a${i + 2}`).join('\n')}
}
step "Ends far apart, then close" {
  animate a1 --> a2
  animate a1 --> a2
  animate a11 --> a12 [parallel: true]
  animate a5 --> a6
}
`;
    const { player } = mountPlayer(dsl);
    try {
      const world = player.getWorldElement() as unknown as FakeElement;
      const zoom = () =>
        Number(/scale\(([\d.]+)\)/.exec(world.getAttribute('transform') ?? '')?.[1]);
      player.goTo(1);
      player.selectPhase(1);
      settle();
      expect(zoom()).toBeLessThan(0.6);

      player.selectPhase(2);
      settle();
      const { layout } = makeData(dsl);
      const canvas = { width: 960, height: 600 };
      const own = scene.calmFrame(canvas, layout, player.getView().phases[2] ?? []);
      if (!own) throw new Error('no frame');
      expect(zoom()).toBeCloseTo(scene.framePose(canvas, own).zoom, 3);
      expect(zoom()).toBeGreaterThanOrEqual(0.6);
    } finally {
      player.destroy();
    }
  });

  it('shows a step chosen after a pause with its first phase repeating, as on opening', () => {
    const { player, container } = mountPlayer(ROW);
    try {
      const play = byTestId(container, 'btn-play');
      const paused = () => byTestId(container, 'zone-hud').classList.contains('is-paused');
      const state = () => [player.getStepIndex(), player.isPlaying(), paused()];
      // Play this step, paused, then the next step: it stood still at its start.
      play.dispatch('click');
      play.dispatch('click');
      expect(state()).toEqual([0, false, true]);
      player.next();
      expect(state()).toEqual([1, false, false]);
      // Play all, paused, then another step: Play all does not go on by itself.
      byTestId(container, 'play-mode-all').dispatch('click');
      play.dispatch('click');
      expect(state()).toEqual([1, false, true]);
      player.goTo(0);
      expect(state()).toEqual([0, false, false]);
      // The play button plays the step shown.
      play.dispatch('click');
      expect(state()).toEqual([0, true, false]);
    } finally {
      player.destroy();
    }
  });

  it('plays the first step from the overview after a pause, at the first press', () => {
    const { player, container } = mountPlayer(ROW);
    try {
      const play = byTestId(container, 'btn-play');
      const paused = () => byTestId(container, 'zone-hud').classList.contains('is-paused');
      play.dispatch('click');
      play.dispatch('click');
      expect([player.isPlaying(), paused()]).toEqual([false, true]);

      player.goTo(null);
      play.dispatch('click');
      expect([player.getStepIndex(), player.isPlaying(), paused()]).toEqual([0, true, false]);

      // In a step, a press after a pause still resumes the step.
      play.dispatch('click');
      expect([player.getStepIndex(), player.isPlaying(), paused()]).toEqual([0, false, true]);
      play.dispatch('click');
      expect([player.getStepIndex(), player.isPlaying(), paused()]).toEqual([0, true, false]);
    } finally {
      player.destroy();
    }
  });

  it('plays the steps one after another with reduced motion, and pauses and resumes them', () => {
    (globalThis as Record<string, unknown>).matchMedia = (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    });
    const frames: Array<(now: number) => void> = [];
    (globalThis as Record<string, unknown>).requestAnimationFrame = (cb: (now: number) => void) =>
      frames.push(cb);
    let now = performance.now();
    /** Runs the frames for `ms`, 50 ms apart. */
    const run = (ms: number) => {
      for (let t = 0; t < ms && frames.length > 0; t += 50) {
        now += 50;
        frames.shift()?.(now);
      }
    };
    const { player, container } = mountPlayer(ROW);
    try {
      const play = byTestId(container, 'btn-play');
      expect([play.disabled, play.title]).toEqual([false, 'Play all steps']);
      play.dispatch('click');
      expect(player.isPlaying()).toBe(true);
      run(1500);
      expect(player.getStepIndex()).toBe(1);
      // Paused, it stays on its step; resumed, it goes on to the next.
      play.dispatch('click');
      expect(player.isPlaying()).toBe(false);
      run(3000);
      expect(player.getStepIndex()).toBe(1);
      play.dispatch('click');
      expect(player.isPlaying()).toBe(true);
      run(800);
      expect(player.getStepIndex()).toBe(2);
    } finally {
      player.destroy();
    }
  });

  it('hides the arrow of the play button with reduced motion, where every playback plays all', () => {
    // Its menu offered Play this step, which played all the steps.
    const moving = mountPlayer(ROW);
    expect(byTestId(moving.container, 'btn-play-mode').hidden).toBe(false);
    moving.player.destroy();
    (globalThis as Record<string, unknown>).matchMedia = (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    });
    const { player, container } = mountPlayer(ROW);
    try {
      expect(byTestId(container, 'btn-play-mode').hidden).toBe(true);
    } finally {
      player.destroy();
    }
  });

  it('ends Play all on a node click with reduced motion, and the button says so', () => {
    (globalThis as Record<string, unknown>).matchMedia = (query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
    });
    const { player, container } = mountPlayer(ROW);
    try {
      const play = byTestId(container, 'btn-play');
      const pressed = () => play.getAttribute('aria-pressed');
      const paused = () => byTestId(container, 'zone-hud').classList.contains('is-paused');

      // Playing: a node click shows its phase, and Play all ends there as it does with motion.
      byTestId(container, 'play-mode-all').dispatch('click');
      expect([player.isPlaying(), pressed()]).toEqual([true, 'true']);
      player.selectNodeAnimation('b');
      expect([player.isPlaying(), pressed(), paused()]).toEqual([false, 'false', false]);

      // Paused: the click does not wake Play all up behind a button that says it is stopped.
      byTestId(container, 'play-mode-all').dispatch('click');
      play.dispatch('click');
      expect([player.isPlaying(), pressed(), paused()]).toEqual([false, 'false', true]);
      player.selectNodeAnimation('b');
      expect([player.isPlaying(), pressed(), paused()]).toEqual([false, 'false', false]);
      player.toggleLabels();
      expect(player.isPlaying()).toBe(false);
    } finally {
      player.destroy();
    }
  });

  it('draws nested groups in the minimap over a panel backdrop, hides dimmed ones per step, and omits standalone nodes', () => {
    const nested = `
node solo "Solo"
group cloud "Cloud" [color: orange] {
  group active "Active" [color: green] {
    node a "A"
    node b "B"
  }
  group quiet "Quiet" [color: purple] {
    node c "C"
  }
}
step "S1" {
  animate solo --> a : "In"
  animate a --> b : "Go"
}
step "S2" {
  focus c
}
`;
    const { player, container } = mountPlayer(nested);
    try {
      const minimap = byTestId(container, 'minimap');
      // 1 top-level <rect> + 2 nested <g> (backdrop + tint each) + 1 camera <rect> (no rect for `solo`)
      const zones = minimap.children.slice(0, -1);
      expect(zones.map((el) => el.tagName)).toEqual(['rect', 'g', 'g']);
      expect(zones[1]?.children.map((c) => c.getAttribute('fill'))).toEqual([
        'var(--dav-panel)',
        'var(--dav-c-green)',
      ]);
      // Step 1 activates `active` and dims `quiet`.
      expect(zones[0]?.getAttribute('visibility')).toBeNull();
      expect(zones[1]?.getAttribute('visibility')).toBeNull();
      expect(zones[2]?.getAttribute('visibility')).toBe('hidden');
      // Step 2 activates `quiet` and dims `active`.
      player.next();
      expect(zones[0]?.getAttribute('visibility')).toBeNull();
      expect(zones[1]?.getAttribute('visibility')).toBe('hidden');
      expect(zones[2]?.getAttribute('visibility')).toBeNull();
    } finally {
      player.destroy();
    }
  });

  it('frames immediately on initial mount without starting smooth easing or RAF, while keeping smooth glide on step transitions', () => {
    const staticDsl = `title "Static Mount"
node a "A"
node b "B"
step "Static" {
  static a --> b : "Link"
}
`;
    const rafStatic = vi.fn(() => 1);
    (globalThis as Record<string, unknown>).requestAnimationFrame = rafStatic;
    const mountedStatic = mountPlayer(staticDsl);
    try {
      const world = mountedStatic.player.getWorldElement() as unknown as FakeElement;
      expect(world.getAttribute('transform')).toMatch(/^translate\(.+\) scale\(.+\)$/);
      // No animated phases and no initial smooth camera easing -> no RAF scheduled at all.
      expect(rafStatic).not.toHaveBeenCalled();
    } finally {
      mountedStatic.player.destroy();
    }

    // Animated step: initial mount still frames synchronously before RAF runs and does not ease.
    const frames: Array<(now: number) => void> = [];
    const transformsWhenRafScheduled: Array<string | null> = [];
    const container = new FakeElement('div');
    (globalThis as Record<string, unknown>).requestAnimationFrame = (cb: (now: number) => void) => {
      transformsWhenRafScheduled.push(
        container.querySelector('.dav-world')?.getAttribute('transform') ?? null,
      );
      return frames.push(cb);
    };
    const player = new Player(container as unknown as HTMLElement, makeData(ROW));
    try {
      const world = player.getWorldElement() as unknown as FakeElement;
      const initialTransform = world.getAttribute('transform');
      expect(initialTransform).toMatch(/^translate\(.+\) scale\(.+\)$/);
      // Instant framing ran before #ensureLoop scheduled the packet RAF.
      expect(transformsWhenRafScheduled).toEqual([initialTransform]);
      // Advancing a frame does not move the camera (no initial easing in progress).
      const now = performance.now() + 100;
      frames.shift()?.(now);
      expect(world.getAttribute('transform')).toBe(initialTransform);

      // Step transitions preserve smooth camera easing across frames.
      player.next();
      expect(world.getAttribute('transform')).toBe(initialTransform);
      frames.shift()?.(now + 100);
      expect(world.getAttribute('transform')).not.toBe(initialTransform);
    } finally {
      player.destroy();
    }
  });

  it('populates step description text before the first getBoundingClientRect() measurement on mount', () => {
    const dsl = `title "Mount Order"
node a "A"
node b "B"
step "First" {
  desc "Initial step description rendered before viewport measurement"
  static a --> b : "Link"
}
`;
    const container = new FakeElement('div');
    const seenDescriptions: Array<string | null> = [];
    const rectSpy = vi
      .spyOn(FakeElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => {
        seenDescriptions.push(container.querySelector('.dav-step-desc')?.textContent ?? null);
        return { left: 0, top: 0, width: 960, height: 600 };
      });
    const player = new Player(container as unknown as HTMLElement, makeData(dsl));
    try {
      expect(seenDescriptions.length).toBeGreaterThan(0);
      expect(seenDescriptions[0]).toBe(
        'Initial step description rendered before viewport measurement',
      );
    } finally {
      rectSpy.mockRestore();
      player.destroy();
    }
  });

  it('updates step progress using refreshed phaseDurations when update() preserves phase', () => {
    const twoPhase = `title "Progress"
node a "A"
node b "B"
node c "C"
step "Flow" {
  animate a --> b : "One"
  animate b --> c : "Two"
}
`;
    const { player, container } = mountPlayer(twoPhase);
    try {
      player.selectPhase(1);

      player.toggleLabels();
      const [l0 = 0, l1 = 0] = player.getView().phaseDurations;
      expect(container.querySelector('.dav-tick-fill')?.style.transform).toBe(
        `scaleX(${(l0 / (l0 + l1)).toFixed(3)})`,
      );

      player.update(makeData(twoPhase.replace('"Two"', '"Two Updated"')));
      const [u0 = 0, u1 = 0] = player.getView().phaseDurations;
      expect(container.querySelector('.dav-tick-fill')?.style.transform).toBe(
        `scaleX(${(u0 / (u0 + u1)).toFixed(3)})`,
      );
    } finally {
      player.destroy();
    }
  });
});
