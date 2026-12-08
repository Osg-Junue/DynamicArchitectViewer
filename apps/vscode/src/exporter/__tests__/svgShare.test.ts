import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { SAMPLE_TEMPLATES } from '../../samples';
import { buildScene } from '../../scene';
import { collectUsedIcons } from '../icons';
import { exportSvg, paceForCamera, schedule } from '../svg';
import type { Timing } from '../svgClock';
import { animateHighlights } from '../svgScene';
import { commonOrder } from '../svgShare';
import { findElement, paintedAt, parseXml, scenePaintedAt, type XmlElement } from './svgPaint';

const STEPPED = `dav 1
title "Checkout"
node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "DB" [icon: database]
browser --> api : "HTTPS"
api --> db : "SQL"
step "Order" {
  animate browser --> api : "POST"
  animate api --> db : "Insert"
}
step "Nothing moves" {
  state db [badge: "down", color: red]
}
`;

/**
 * Three steps over the same zones: the first and the last focus a node, the middle one none. The
 * ends of a step's flows are focused too, so api never dims, and the zone edge dims in the last.
 */
const FOCUSED = `title "Focus"
group edge "Edge" {
  node web "Web" [icon: browser]
}
group core "Core" {
  node api "API" [icon: api]
  node db "DB" [icon: database]
}
web --> api
api --> db
step "Web" {
  focus web
  animate web --> api : "GET"
}
step "All" {
  animate web --> api : "GET"
  animate api --> db : "Read"
}
step "DB" {
  focus db
  state db [badge: "slow", color: orange]
  animate api --> db : "Read"
}
`;

/** Three zones of eight nodes, the camera close on two of them, the third dimmed in every step. */
const ZONE_NEVER_LIT = [
  ...['a', 'b', 'c'].map(
    (id) =>
      `group ${id} "${id}" {\n${[...Array(8).keys()].map((i) => `  node ${id}${i}`).join('\n')}\n}`,
  ),
  'step "One" {\n  animate a0 --> a1\n}',
  'step "Two" {\n  animate a1 --> b0\n}',
  'step "Three" {\n  animate b0 --> b1\n}',
].join('\n');

const DIMMED = 0.38;

function sceneOf(svg: string): XmlElement {
  const scene = findElement(parseXml(svg), (el) => el.attrs.get('class') === 'dav-scene');
  if (!scene) throw new Error('no scene');
  return scene;
}

/**
 * Compares the exported scene with the scene each step draws on its own, as the file drew it
 * before the steps shared their scene: at the start of each step and of each of its phases, half
 * way through them, in the hold and at the end.
 */
function expectEveryMomentAsItsStep(dsl: string): number {
  const svg = exportSvg(dsl);
  const document = parse(dsl).document;
  const layout = computeLayout(document);
  const { steps, total } = schedule(
    document,
    layout,
    undefined,
    paceForCamera(document, layout, 'follow'),
  );
  const icons = collectUsedIcons(document);
  const exported = sceneOf(svg);
  let moments = 0;
  for (const step of steps) {
    const timing: Timing = new Map();
    const own = buildScene(step.view, icons);
    animateHighlights(own, step, timing);
    // Away from the switches by more than the rounding of their times (five decimals of the loop).
    const near = 5;
    const times = [
      step.start + near,
      ...step.phases.flatMap((phase) => [phase.start + near, (phase.start + phase.end) / 2]),
      (step.phasesEnd + step.end) / 2,
      step.end - near,
    ];
    for (const t of times) {
      expect(paintedAt(exported, t / total, DIMMED), `step ${step.index + 1} at ${t} ms`).toEqual(
        scenePaintedAt(own, timing, t, DIMMED),
      );
      moments++;
    }
  }
  return moments;
}

describe('the scene shared by the steps of an animated SVG', () => {
  it.each([
    ['stepped', STEPPED],
    ['focused', FOCUSED],
    ...SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl]),
  ])('paints at every moment of %s what that step draws on its own', (_, dsl) => {
    expect(expectEveryMomentAsItsStep(dsl)).toBeGreaterThan(0);
  });

  it('writes the scene once, and once each zone and station the steps draw alike', () => {
    const svg = exportSvg(FOCUSED);
    expect(svg.match(/class="dav-scene"/g)).toHaveLength(1);
    for (const id of ['edge', 'core']) {
      // Its area in the layer of zones and its name in the layer of labels.
      expect(svg.match(new RegExp(`<g class="dav-group[^"]*" data-id="${id}"`, 'g'))).toHaveLength(
        2,
      );
    }
    for (const id of ['web', 'api', 'db']) {
      expect(svg.match(new RegExp(`<g class="dav-node[^"]*" data-id="${id}"`, 'g'))).toHaveLength(
        1,
      );
    }
    // The badge db wears in the last step only is a child of the one station.
    const db = findElement(sceneOf(svg), (el) => el.attrs.get('data-id') === 'db');
    expect(
      db?.children.filter((c) => typeof c === 'object' && c.attrs.get('class') === 'dav-badge'),
    ).toHaveLength(1);
  });

  it('dims with an animation of opacity at the value of the rule of the class', () => {
    const svg = exportSvg(FOCUSED);
    const rule = /\.dav-dimmed\{opacity:\s*([\d.]+)\}/.exec(svg)?.[1];
    expect(rule).toBe(String(DIMMED));
    const station = (id: string) =>
      findElement(
        sceneOf(svg),
        (el) =>
          el.tag === 'g' &&
          el.attrs.get('data-id') === id &&
          el.attrs.get('class')?.startsWith('dav-node') === true,
      );
    const opacity = (el: XmlElement | undefined) =>
      el?.children.find(
        (c): c is XmlElement =>
          typeof c === 'object' &&
          c.tag === 'animate' &&
          c.attrs.get('attributeName') === 'opacity',
      );
    // db is dimmed in the first step, where web is focused, and shown in the two others.
    const db = station('db');
    expect(db?.attrs.get('class')).toBe('dav-node');
    expect(db?.attrs.get('opacity')).toBe(rule);
    expect(opacity(db)?.attrs.get('values')).toBe(`${rule};1`);
    expect(opacity(db)?.attrs.get('calcMode')).toBe('discrete');
    // web: shown, then dimmed in the last step.
    expect(opacity(station('web'))?.attrs.get('values')).toBe(`1;${rule}`);
    expect(station('web')?.attrs.get('opacity')).toBeUndefined();
    // api, an end of a flow of every step, is dimmed in none.
    expect(opacity(station('api'))).toBeUndefined();
    expect(station('api')?.attrs.get('class')).toBe('dav-node');
    // The zone of web, its area and its name, is dimmed in the last step.
    const zones = [] as XmlElement[];
    findElement(sceneOf(svg), (el) => {
      if (el.attrs.get('data-id') === 'edge') zones.push(el);
      return false;
    });
    expect(zones).toHaveLength(2);
    for (const zone of zones) expect(opacity(zone)?.attrs.get('values')).toBe(`1;${rule}`);
  });

  it('keeps the class of an element dimmed in every step it is drawn in', () => {
    const dsl = 'node a\nnode b\na --> b\nstep "One" {\n  focus a\n}\nstep "Two" {\n  focus a\n}\n';
    const svg = exportSvg(dsl);
    expect(svg).toContain('<g class="dav-node dav-dimmed" data-id="b">');
    expect(svg).not.toContain('attributeName="opacity"');
  });

  it.each([
    ['stepped', STEPPED],
    ['focused', FOCUSED],
    ['a zone never lit, in the minimap', ZONE_NEVER_LIT],
    ...SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl]),
  ])('writes in %s no element it never shows, nor a switch its parent makes', (_, dsl) => {
    const displayOf = (el: XmlElement) =>
      el.children.find(
        (c): c is XmlElement =>
          typeof c === 'object' &&
          c.tag === 'animate' &&
          c.attrs.get('attributeName') === 'display',
      );
    const visit = (el: XmlElement, inherited: XmlElement | undefined) => {
      const own = displayOf(el);
      if (el.attrs.get('display') === 'none') {
        expect(own?.attrs.get('values') ?? '', el.tag).toContain('inline');
      }
      if (own && inherited) {
        expect(
          [own.attrs.get('values'), own.attrs.get('keyTimes')],
          `${el.tag}.${el.attrs.get('class') ?? ''}`,
        ).not.toEqual([inherited.attrs.get('values'), inherited.attrs.get('keyTimes')]);
      }
      for (const child of el.children)
        if (typeof child === 'object') visit(child, own ?? inherited);
    };
    const svg = exportSvg(dsl);
    if (dsl === ZONE_NEVER_LIT) expect(svg).toContain('class="dav-minimap-view"');
    visit(parseXml(svg), undefined);
  });

  it('merges lists in the order of both', () => {
    let seed = 7;
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    for (let round = 0; round < 300; round++) {
      const a = Array.from({ length: Math.floor(random() * 12) }, () => Math.floor(random() * 6));
      const b = Array.from({ length: Math.floor(random() * 12) }, () => Math.floor(random() * 6));
      const pairs = commonOrder(a, b);
      // A common list, in order...
      for (const [i, j] of pairs) expect(a[i]).toBe(b[j]);
      for (let k = 1; k < pairs.length; k++) {
        expect(pairs[k]?.[0]).toBeGreaterThan(pairs[k - 1]?.[0] ?? -1);
        expect(pairs[k]?.[1]).toBeGreaterThan(pairs[k - 1]?.[1] ?? -1);
      }
      // ... and a longest one.
      const longest: number[][] = Array.from({ length: a.length + 1 }, () =>
        new Array<number>(b.length + 1).fill(0),
      );
      for (let i = a.length - 1; i >= 0; i--) {
        for (let j = b.length - 1; j >= 0; j--) {
          const row = longest[i] as number[];
          row[j] =
            a[i] === b[j]
              ? (longest[i + 1]?.[j + 1] ?? 0) + 1
              : Math.max(longest[i + 1]?.[j] ?? 0, row[j + 1] ?? 0);
        }
      }
      expect(pairs).toHaveLength(longest[0]?.[0] ?? 0);
    }
  });
});
