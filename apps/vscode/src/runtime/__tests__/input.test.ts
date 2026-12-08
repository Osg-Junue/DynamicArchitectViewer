import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bindPointer } from '../input';

/** A canvas that records what the pointer does to it: the pans, its pointer capture, its class. */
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
  bindPointer(viewport as unknown as HTMLElement, {} as SVGSVGElement, {
    panBy: (dx, dy) => pans.push([dx, dy]),
    zoomAt: () => {},
    selectNode: () => {},
  });
  /** Sends an event of the primary pointer; `buttons` is 1 while the button is down. */
  const send = (type: string, x: number, y: number, buttons: number) =>
    listeners.get(type)?.({
      type,
      pointerId: 1,
      button: 0,
      buttons,
      clientX: x,
      clientY: y,
      target: null,
      defaultPrevented: false,
    });
  return { send, pans, dragging: () => classes.has('dav-dragging'), captured: () => captured };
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
});
