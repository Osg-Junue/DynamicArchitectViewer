import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bindPointer } from '../input';

/**
 * A canvas that records what the pointer does to it: the pans, its pointer capture, its class and
 * the nodes selected.
 */
function canvas() {
  const listeners = new Map<string, (e: unknown) => void>();
  const classes = new Set<string>();
  let captured: number | null = null;
  const viewport = {
    addEventListener: (type: string, listener: (e: unknown) => void) =>
      listeners.set(type, listener),
    classList: {
      add: (name: string) => classes.add(name),
      remove: (name: string) => classes.delete(name),
    },
    setPointerCapture: (id: number) => {
      captured = id;
    },
    hasPointerCapture: (id: number) => captured === id,
    releasePointerCapture: (id: number) => {
      if (captured === id) captured = null;
    },
  };
  const pans: Array<[number, number]> = [];
  const selected: string[] = [];
  bindPointer(viewport as unknown as HTMLElement, {} as SVGSVGElement, {
    panBy: (dx, dy) => pans.push([dx, dy]),
    zoomAt: () => {},
    selectNode: (id) => selected.push(id),
  });
  /**
   * Sends an event of a pointer, the primary one unless another `pointerId` is given; `buttons` is
   * 1 while the button is down; `target` is the node under it, if any.
   */
  const send = (
    type: string,
    x: number,
    y: number,
    buttons: number,
    { pointerId = 1, target }: { pointerId?: number; target?: string } = {},
  ) =>
    listeners.get(type)?.({
      type,
      pointerId,
      isPrimary: pointerId === 1,
      button: 0,
      buttons,
      clientX: x,
      clientY: y,
      target: target === undefined ? null : node(target),
      defaultPrevented: false,
    });
  return {
    send,
    pans,
    selected,
    dragging: () => classes.has('dav-dragging'),
    captured: () => captured,
  };
}

/** A node of the scene, as `closest` finds it from the element under the pointer. */
function node(id: string): Element {
  const el = new (globalThis as unknown as { Element: new () => Element }).Element();
  return Object.assign(el, {
    closest: (selector: string) =>
      selector.includes('.dav-node')
        ? { getAttribute: (name: string) => (name === 'data-id' ? id : null) }
        : null,
  });
}

describe('bindPointer', () => {
  const saved = (globalThis as Record<string, unknown>).Element;
  beforeEach(() => {
    (globalThis as Record<string, unknown>).Element = class {};
  });
  afterEach(() => {
    (globalThis as Record<string, unknown>).Element = saved;
  });

  it('pans while the button is down, and stops at the release', () => {
    const c = canvas();
    c.send('pointerdown', 100, 100, 1);
    c.send('pointermove', 110, 104, 1);
    expect([c.pans, c.dragging(), c.captured()]).toEqual([[[10, 4]], true, 1]);
    c.send('pointerup', 110, 104, 0);
    c.send('pointermove', 130, 104, 0);
    expect([c.pans.length, c.dragging(), c.captured()]).toEqual([1, false, null]);
  });

  it('does not pan on hover after a press let go outside the canvas', () => {
    const c = canvas();
    // Pressed, moved less than the 3 units a drag starts at, and let go outside: no pointerup.
    c.send('pointerdown', 100, 100, 1);
    c.send('pointermove', 102, 100, 1);
    // Back over the canvas with no button down.
    c.send('pointermove', 100, 200, 0);
    c.send('pointermove', 250, 350, 0);
    expect([c.pans, c.dragging(), c.captured()]).toEqual([[], false, null]);
    // A press after that drags as any other.
    c.send('pointerdown', 250, 350, 1);
    c.send('pointermove', 260, 350, 1);
    expect(c.pans).toEqual([[10, 0]]);
  });

  it('keeps panning with the first finger where a second one taps a node', () => {
    // The second finger took the drag over: the first one's moves were dropped, and the tap
    // selected the node.
    const c = canvas();
    c.send('pointerdown', 100, 100, 1);
    c.send('pointermove', 110, 100, 1);
    c.send('pointerdown', 300, 300, 1, { pointerId: 2, target: 'api' });
    c.send('pointerup', 300, 300, 0, { pointerId: 2, target: 'api' });
    c.send('pointermove', 130, 100, 1);
    expect([c.pans, c.selected, c.dragging(), c.captured()]).toEqual([
      [
        [10, 0],
        [20, 0],
      ],
      [],
      true,
      1,
    ]);
    c.send('pointerup', 130, 100, 0);
    // A tap with one finger selects.
    c.send('pointerdown', 300, 300, 1, { target: 'api' });
    c.send('pointerup', 300, 300, 0, { target: 'api' });
    expect(c.selected).toEqual(['api']);
  });
});
