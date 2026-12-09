import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { packetPosition } from '../../scene';
import { exportSvg, paceForCamera, schedule } from '../svg';
import { findElement, parseXml, type XmlElement } from './svgPaint';

/** Two steps: one of two phases, one packet of which carries a callout; one of a single phase. */
const PHASES = `title "Orders"
node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "DB" [icon: database]
node queue "Queue" [icon: queue]
browser --> api : "HTTPS"
api --> db : "SQL"
api --> queue
step "Order" {
  animate browser --> api : "POST /orders" [desc: "The browser sends the cart"]
  animate api --> db : "Insert"
}
step "Notify" {
  animate api --> queue : "OrderPlaced"
}
`;

const children = (el: XmlElement) =>
  el.children.filter((c): c is XmlElement => typeof c === 'object');

/**
 * The value an animation of the file takes at a time (ms) of playback, on any loop. Every one lasts
 * the whole loop and repeats, with nothing else to its timing: so a moment of a later loop is the
 * same moment of the first.
 */
function valueAt(animation: XmlElement, total: number, t: number): string {
  for (const name of ['begin', 'end', 'fill', 'restart', 'repeatDur', 'min', 'max']) {
    expect(animation.attrs.has(name), name).toBe(false);
  }
  expect(animation.attrs.get('dur')).toBe(`${Math.round(total)}ms`);
  expect(animation.attrs.get('repeatCount')).toBe('indefinite');
  const dur = Math.round(total);
  const f = (t % dur) / dur;
  const values = (animation.attrs.get('values') ?? '').split(';');
  const times = (animation.attrs.get('keyTimes') ?? '').split(';').map(Number);
  let i = 0;
  while (i + 1 < times.length && (times[i + 1] ?? 1) <= f) i++;
  const from = values[i] ?? '';
  if (animation.attrs.get('calcMode') === 'discrete' || i + 1 >= values.length) return from;
  const a = times[i] ?? 0;
  const b = times[i + 1] ?? 1;
  const to = (values[i + 1] ?? '').split(',').map(Number);
  const share = b > a ? (f - a) / (b - a) : 0;
  return from
    .split(',')
    .map((v, k) => String(Number(v) + ((to[k] ?? 0) - Number(v)) * share))
    .join(',');
}

const animationOf = (el: XmlElement, name: string) =>
  children(el).find(
    (c) =>
      (c.tag === 'animate' || c.tag === 'animateTransform') &&
      c.attrs.get('attributeName') === name,
  );

function shownAt(el: XmlElement, total: number, t: number): boolean {
  const display = animationOf(el, 'display');
  return (display ? valueAt(display, total, t) : (el.attrs.get('display') ?? 'inline')) !== 'none';
}

function packetsLayer(svg: string): XmlElement {
  const layer = findElement(parseXml(svg), (el) => el.attrs.get('class') === 'dav-layer-packets');
  if (!layer) throw new Error('no packets layer');
  return layer;
}

describe('the packets of an animated SVG', () => {
  it('shows a phase’s packets only while it plays, moving along their rails, on later loops too', () => {
    const svg = exportSvg(PHASES);
    const document = parse(PHASES).document;
    const layout = computeLayout(document);
    const { steps, total } = schedule(
      document,
      layout,
      undefined,
      paceForCamera(document, layout, 'follow'),
    );
    const phases = steps.flatMap((step) => step.phases);
    const wrappers = children(packetsLayer(svg));
    expect(wrappers).toHaveLength(phases.length);
    expect(phases.length).toBe(3);
    const callout = (el: XmlElement) => el.attrs.get('class') === 'dav-packet-callout';
    expect(findElement(wrappers[0] as XmlElement, callout)).toBeDefined();
    // Away from the switches by more than the rounding of their times (five decimals of the loop).
    const near = 5;
    for (const loop of [0, 1, 2]) {
      const at = (t: number) => loop * Math.round(total) + t;
      phases.forEach((phase, j) => {
        const moments = [phase.start + near, (phase.start + phase.end) / 2, phase.end - near];
        for (const t of moments) {
          const shown = wrappers.map((w) => shownAt(w, total, at(t)));
          expect(shown, `loop ${loop + 1}, phase ${j + 1} at ${t} ms`).toEqual(
            wrappers.map((_, k) => k === j),
          );
        }
        // Each packet rides its rail through the phase, and waits at its end until the phase ends.
        const packets = children(wrappers[j] as XmlElement).filter(
          (c) => c.attrs.get('class') === 'dav-packet',
        );
        expect(packets).toHaveLength(phase.packets.length);
        phase.packets.forEach((packet, i) => {
          const dot = findElement(
            packets[i] as XmlElement,
            (el) => el.attrs.get('class') === 'dav-packet-dot',
          );
          const motion = dot && animationOf(dot, 'transform');
          if (!motion) throw new Error('a packet without motion');
          const positions = [near, packet.durationMs / 2, packet.durationMs - near].map((ms) => {
            const [x = 0, y = 0] = valueAt(motion, total, at(phase.start + ms))
              .split(',')
              .map(Number);
            const want = packetPosition(packet, ms / packet.durationMs);
            expect(Math.hypot(x - want.x, y - want.y), `loop ${loop + 1}, ${ms} ms`).toBeLessThan(
              1,
            );
            return `${x},${y}`;
          });
          expect(new Set(positions).size).toBe(3);
          const end = packetPosition(packet, 1);
          const [x = 0, y = 0] = valueAt(motion, total, at(phase.end - near))
            .split(',')
            .map(Number);
          expect(Math.hypot(x - end.x, y - end.y)).toBeLessThan(0.2);
        });
      });
    }
  });

  it.each([
    ['camera follows', {}],
    ['camera whole', { camera: 'whole' as const }],
    ['one step', { step: 0 }],
  ])('holds each phase in an <a> without a link (%s)', (_, options) => {
    const wrappers = children(packetsLayer(exportSvg(PHASES, options)));
    // The first phase is on screen at the start; the others are not.
    expect(wrappers.map((w) => w.attrs.get('display') === 'none')).toEqual(
      wrappers.map((_, i) => i > 0),
    );
    for (const w of wrappers) {
      // An <a>, not a <g>: hidden, Chromium lays out nothing in it on the camera's frames.
      expect(w.tag).toBe('a');
      const hidden = w.attrs.get('display') === 'none';
      expect([...w.attrs.keys()].sort()).toEqual(hidden ? ['display', 'style'] : []);
      // A style says what the display attribute says, for a viewer without SMIL, where the
      // stylesheet's rule for wrappers unsets the attribute (an inlined file).
      if (hidden) expect(w.attrs.get('style')).toBe('display:none');
      expect(children(w).map((c) => c.attrs.get('class') ?? c.tag)).toEqual([
        ...children(w)
          .filter((c) => c.tag !== 'animate')
          .map(() => 'dav-packet'),
        'animate',
      ]);
    }
  });
});
