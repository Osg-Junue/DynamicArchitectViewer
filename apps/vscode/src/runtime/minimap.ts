import type { Layout, Rect } from '../layout';
import type { DavDocument } from '../model/types';
import {
  MINIMAP_BACKDROP_FILL,
  MINIMAP_ZONE_ATTRS,
  minimapZones,
  type ResolvedView,
} from '../scene';
import { clear, svg } from './dom';

/** A small picture of the zones (including nested ones) and of what the camera shows. */
export class Minimap {
  readonly element: SVGSVGElement;
  #on = false;
  #hasZones = false;
  #zones = new Map<string, SVGElement>();
  #camera: SVGRectElement | null = null;
  /** What the minimap draws, without the room around it. */
  #content: Rect | null = null;

  constructor(onPick: (x: number, y: number) => void) {
    this.element = svg('svg', {
      class: 'dav-minimap',
      'aria-hidden': 'true',
      'data-testid': 'minimap',
    });
    this.#syncHidden();
    this.element.addEventListener('click', (e) => {
      const matrix = this.element.getScreenCTM();
      if (!matrix) return;
      const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
      onPick(point.x, point.y);
    });
  }

  #syncHidden(): void {
    this.element.toggleAttribute('hidden', !this.#on || !this.#hasZones);
  }

  /** Returns whether the minimap is now on. */
  toggle(): boolean {
    this.#on = !this.#on;
    this.#syncHidden();
    return this.#on;
  }

  setDiagram(doc: DavDocument, layout: Layout): void {
    clear(this.element);
    this.#zones = new Map();
    this.#camera = null;
    this.#content = null;
    this.#hasZones = doc.groups.length > 0;
    this.#syncHidden();
    if (!this.#hasZones) return;

    const { zones, content, bounds: b } = minimapZones(doc, layout);
    this.#content = content;
    this.element.setAttribute('viewBox', `${b.x} ${b.y} ${b.width} ${b.height}`);
    for (const zone of zones) {
      const box = { ...zone.rect, rx: MINIMAP_ZONE_ATTRS.rx };
      const tint = svg('rect', {
        ...box,
        fill: zone.fill,
        'fill-opacity': MINIMAP_ZONE_ATTRS['fill-opacity'],
        ...(zone.nested
          ? { stroke: zone.fill, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }
          : {}),
      });
      const el: SVGElement = zone.nested
        ? svg('g', {}, svg('rect', { ...box, fill: MINIMAP_BACKDROP_FILL }), tint)
        : tint;
      this.#zones.set(zone.id, el);
      this.element.append(el);
    }
    this.#camera = svg('rect', { class: 'dav-minimap-view' });
    this.element.append(this.#camera);
  }

  /** Shows only the zones the current step is about, at their usual places. */
  showStep(view: ResolvedView): void {
    for (const group of view.groups) {
      const rect = this.#zones.get(group.id);
      if (!rect) continue;
      if (group.dimmed) rect.setAttribute('visibility', 'hidden');
      else rect.removeAttribute('visibility');
    }
  }

  setCamera(world: Rect): void {
    if (!this.#on || !this.#camera) return;
    // A camera that shows everything has no part to point out: its frame would only cross the map.
    const c = this.#content;
    const showsAll =
      c !== null &&
      world.x <= c.x &&
      world.y <= c.y &&
      world.x + world.width >= c.x + c.width &&
      world.y + world.height >= c.y + c.height;
    this.#camera.toggleAttribute('hidden', showsAll);
    this.#camera.setAttribute('x', world.x.toFixed(1));
    this.#camera.setAttribute('y', world.y.toFixed(1));
    this.#camera.setAttribute('width', world.width.toFixed(1));
    this.#camera.setAttribute('height', world.height.toFixed(1));
  }
}
