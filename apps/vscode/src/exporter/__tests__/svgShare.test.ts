import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { SAMPLE_TEMPLATES } from '../../samples';
import { buildScene } from '../../scene';
import { collectUsedIcons } from '../icons';
import { exportSvg, paceForCamera, schedule, WRAPPER_RESET } from '../svg';
import type { Timing } from '../svgClock';
import { animateHighlights } from '../svgScene';
import { commonOrder } from '../svgShare';
import {
  findElement,
  isWrapper,
  paintedAt,
  parseXml,
  scenePaintedAt,
  type XmlElement,
} from './svgPaint';

const STEPPED = `title "Checkout"
node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "DB" [icon: database]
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

/**
 * Nodes hidden in one step: c dimmed in every step that shows it, d in one of the two. Stops, rail
 * labels and badges come and go with the phases.
 */
const HIDDEN_PARTS = `title "Hidden"
node a "A" [icon: browser]
node b "B" [icon: api]
node c "C" [icon: database]
node d "D" [icon: queue]
step "One" {
  focus a
  animate a --> b : "GET"
}
step "Two" {
  state c [visible: false]
  state d [visible: false]
  state b [badge: "busy", color: orange]
  focus a
}
step "Three" {
  focus a, d
  animate a --> b : "POST"
  animate b --> a : "200"
}
`;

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

describe('the diagrams of these tests', () => {
  it('are written in the language as it is today', () => {
    // A line the parser rejects would be left out, and a test would run on less than it says.
    for (const dsl of [STEPPED, FOCUSED, ZONE_NEVER_LIT, HIDDEN_PARTS]) {
      expect(parse(dsl).diagnostics).toEqual([]);
    }
  });
});

describe('the scene shared by the steps of an animated SVG', () => {
  it.each([
    ['stepped', STEPPED],
    ['focused', FOCUSED],
    ['hidden parts', HIDDEN_PARTS],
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
    // The badge db wears in the last step only is held by the one station, in the wrapper that
    // shows it in that step.
    const db = findElement(sceneOf(svg), (el) => el.attrs.get('data-id') === 'db');
    const held = db?.children.flatMap((c) =>
      typeof c === 'object' && isWrapper(c) ? c.children : [c],
    );
    expect(
      held?.filter((c) => typeof c === 'object' && c.attrs.get('class') === 'dav-badge'),
    ).toHaveLength(1);
  });

  it('shares what two steps draw alike but for characters a file cannot hold', () => {
    // Characters XML does not allow are dropped where the file is written: a label two steps
    // write with and without one is written the same, once, as where they write it alike.
    const head = 'node a "A"\nnode b "B"\nnode c "C"\n';
    const step = (label: string) =>
      `step "S" {\n  static a --> b : "${label}"\n  animate a --> c : "x"\n}\n`;
    for (const c of ['\u0001', '\u000b', '\u001f', '\ufffe']) {
      expect(exportSvg(`${head}${step(`s${c}t`)}${step('st')}`)).toBe(
        exportSvg(`${head}${step('st')}${step('st')}`),
      );
    }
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
    ['hidden parts', HIDDEN_PARTS],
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

interface Compound {
  type: string | undefined;
  classes: string[];
}

/** A list split at its commas, those inside parentheses kept. */
function splitTop(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i] === '(') depth++;
    else if (list[i] === ')') depth--;
    else if (list[i] === ',' && depth === 0) {
      out.push(list.slice(from, i));
      from = i + 1;
    }
  }
  out.push(list.slice(from));
  return out.map((s) => s.trim()).filter(Boolean);
}

/**
 * The selectors of a stylesheet's rules, with those inside `@media` and `@supports`; any other
 * at-rule (`@font-face`, `@keyframes`, `@import`) selects no element and is passed over.
 */
function selectorTexts(css: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    const semicolon = css.indexOf(';', i);
    if (open < 0) break;
    if (css.slice(i).trimStart().startsWith('@') && semicolon >= 0 && semicolon < open) {
      i = semicolon + 1;
      continue;
    }
    let depth = 0;
    let end = open;
    for (; end < css.length; end++) {
      if (css[end] === '{') depth++;
      else if (css[end] === '}' && --depth === 0) break;
    }
    const prelude = css.slice(i, open).trim();
    if (/^@(media|supports)\b/.test(prelude)) out.push(...selectorTexts(css.slice(open + 1, end)));
    else if (!prelude.startsWith('@')) out.push(...splitTop(prelude));
    i = end + 1;
  }
  return out;
}

const RESET_SELECTOR = WRAPPER_RESET.slice(0, WRAPPER_RESET.indexOf('{'));

/**
 * The selectors of the file's own stylesheet, each as its compounds, outermost first; the rule for
 * the wrappers themselves (`WRAPPER_RESET`, checked on its own) left out. Only a type and classes
 * joined by descendant combinators are read: any other kind of selector (a child, sibling,
 * attribute, pseudo-class or universal one) could tell a wrapper from the group it holds, and is
 * refused so that what it matches is looked at again.
 */
function selectorsOf(svg: string): Array<{ text: string; compounds: Compound[] }> {
  const css = /<style>([^<]*)<\/style>/.exec(svg)?.[1] ?? '';
  return selectorTexts(css)
    .filter((text) => text !== RESET_SELECTOR)
    .map((text) => ({
      text,
      compounds: text.split(/\s+/).map((part): Compound => {
        const m = /^([a-z][\w-]*)?((?:\.[\w-]+)*)$/.exec(part);
        if (!m) throw new Error(`A selector of another kind: ${text}`);
        return { type: m[1], classes: (m[2] ?? '').split('.').filter(Boolean) };
      }),
    }));
}

const classesOf = (el: XmlElement) => (el.attrs.get('class') ?? '').split(' ');

function matches(compounds: Compound[], el: XmlElement, ancestors: XmlElement[]): boolean {
  const one = (c: Compound | undefined, x: XmlElement) =>
    c !== undefined &&
    (c.type === undefined || c.type === x.tag) &&
    c.classes.every((name) => classesOf(x).includes(name));
  if (!one(compounds[compounds.length - 1], el)) return false;
  let k = compounds.length - 2;
  for (let i = ancestors.length - 1; i >= 0 && k >= 0; i--) {
    if (one(compounds[k], ancestors[i] as XmlElement)) k--;
  }
  return k < 0;
}

/** Every element under `root` with its ancestors, outermost first, animations left out. */
function withAncestors(root: XmlElement): Array<[XmlElement, XmlElement[]]> {
  const out: Array<[XmlElement, XmlElement[]]> = [];
  const visit = (el: XmlElement, above: XmlElement[]) => {
    out.push([el, above]);
    for (const child of el.children) {
      if (typeof child === 'object' && child.tag !== 'animate' && child.tag !== 'animateTransform')
        visit(child, [...above, el]);
    }
  };
  visit(root, []);
  return out;
}

const displayAnimationOf = (el: XmlElement) =>
  el.children.find(
    (c): c is XmlElement =>
      typeof c === 'object' && c.tag === 'animate' && c.attrs.get('attributeName') === 'display',
  );

describe('the parts of the scene hidden in some steps', () => {
  const diagrams = [HIDDEN_PARTS, STEPPED, FOCUSED, ...SAMPLE_TEMPLATES.map((s) => s.dsl)];
  const options = [
    ['camera follows', {}],
    ['camera whole', { camera: 'whole' as const }],
    ['one step', { step: 0 }],
  ] as const;

  it.each(options)('are each a group shown from an <a> without a link (%s)', (_, option) => {
    let wrappers = 0;
    for (const dsl of diagrams) {
      for (const [el] of withAncestors(sceneOf(exportSvg(dsl, option)))) {
        const display = displayAnimationOf(el);
        if (el.attrs.has('style')) expect(isWrapper(el), el.tag).toBe(true);
        if (!display && el.attrs.get('display') !== 'none') continue;
        // A hidden <g> is laid out on every frame of the camera; a line, shape or text is not.
        expect(el.tag).not.toBe('g');
        if (el.tag !== 'a') continue;
        wrappers++;
        expect(isWrapper(el)).toBe(true);
        // It holds one group and its display animation, which the group no longer carries.
        const inside = el.children.filter((c): c is XmlElement => typeof c === 'object');
        expect(inside.map((c) => c.tag)).toEqual(['g', 'animate']);
        expect(inside[1]).toBe(display);
        expect(inside[0]?.attrs.has('display')).toBe(false);
        expect(displayAnimationOf(inside[0] as XmlElement)).toBeUndefined();
      }
    }
    if (!('step' in option)) expect(wrappers).toBeGreaterThan(100);
  });

  it('keeps a group’s class, its dimming and its rules on the group inside the wrapper', () => {
    const svg = exportSvg(HIDDEN_PARTS);
    const all = withAncestors(sceneOf(svg));
    const node = (id: string) => {
      const found = all.find(
        ([el]) => el.attrs.get('data-id') === id && classesOf(el).includes('dav-node'),
      );
      if (!found) throw new Error(`no node ${id}`);
      const [el, above] = found;
      return { el, wrapper: above[above.length - 1] as XmlElement };
    };
    // c is dimmed in both steps that show it: the class stays, and its rule dims it.
    const c = node('c');
    expect(c.el.attrs.get('class')).toBe('dav-node dav-dimmed');
    expect([...c.el.attrs.keys()].sort()).toEqual(['class', 'data-id']);
    expect(isWrapper(c.wrapper)).toBe(true);
    expect(displayAnimationOf(c.wrapper)?.attrs.get('values')).toBe('inline;none;inline');
    const dimmedRule = selectorsOf(svg).find((s) => s.text === '.dav-dimmed');
    expect(dimmedRule && matches(dimmedRule.compounds, c.el, [])).toBe(true);
    // d is dimmed in one of them: its opacity and the animation of it stay on the group.
    const d = node('d');
    expect(d.el.attrs.get('class')).toBe('dav-node');
    expect(d.el.attrs.get('opacity')).toBe(String(DIMMED));
    const opacity = d.el.children.find(
      (x): x is XmlElement =>
        typeof x === 'object' && x.tag === 'animate' && x.attrs.get('attributeName') === 'opacity',
    );
    expect(opacity?.attrs.get('values')).toBe(`${DIMMED};1`);
    expect(isWrapper(d.wrapper)).toBe(true);
  });

  it.each(options)(
    'match every rule of the file’s stylesheet as they did without wrappers (%s)',
    (_, option) => {
      let insideMatched = 0;
      for (const dsl of diagrams) {
        const svg = exportSvg(dsl, option);
        const selectors = selectorsOf(svg);
        expect(selectors.map((s) => s.text)).toContain('.dav-stop text');
        for (const [el, above] of withAncestors(parseXml(svg))) {
          const unwrapped = above.filter((x) => !isWrapper(x));
          for (const { text, compounds } of selectors) {
            const now = matches(compounds, el, above);
            if (isWrapper(el)) expect(now, text).toBe(false);
            else expect(now, `${text} on ${el.tag}`).toBe(matches(compounds, el, unwrapped));
            if (now && unwrapped.length < above.length) insideMatched++;
          }
        }
      }
      // The rules reach into the wrappers: the texts of stops, rail labels, nodes.
      if (!('step' in option)) expect(insideMatched).toBeGreaterThan(100);
    },
  );

  it.each(options)(
    'are kept from a page’s link styles by one rule, written for the inlined file (%s)',
    (_, option) => {
      // As checked in Chromium, Firefox and WebKit: it matches the wrappers of an inlined file only
      // (`:not(:root)`), with an id's specificity, and never a link.
      expect(WRAPPER_RESET).toBe(
        ':is(.dav-svg,#dav-no-such-id):not(:root) a:not([href]){all:unset}',
      );
      for (const dsl of diagrams) {
        const svg = exportSvg(dsl, option);
        const root = parseXml(svg);
        // The class the rule names is the root's own; the rule is written once, after the others.
        expect(root.attrs.get('class')).toBe('dav-svg');
        const css = /<style>([^<]*)<\/style>/.exec(svg)?.[1] ?? '';
        expect(css.endsWith(WRAPPER_RESET)).toBe(true);
        expect(selectorTexts(css).filter((s) => s === RESET_SELECTOR)).toHaveLength(1);
        // Inlined, it matches every <a> below the root: the wrappers, none of them a link.
        for (const [el] of withAncestors(root)) {
          if (el.tag !== 'a') continue;
          expect(isWrapper(el)).toBe(true);
          expect(el.attrs.has('href')).toBe(false);
        }
      }
    },
  );

  it('leaves the rule for wrappers out of a still picture, which has none', () => {
    for (const options of [
      { animate: false },
      { animate: false, labels: true },
      { animate: false, step: 0 },
    ]) {
      const svg = exportSvg(STEPPED, options);
      expect(svg).not.toContain(RESET_SELECTOR);
      expect(svg).not.toContain('<a');
    }
  });

  it('reads the selectors inside @media and @supports, and passes over other at-rules', () => {
    expect(
      selectorTexts(
        '@import "x.css";.a{b:c}@media (min-width:1px){.d e,.f{g:h}}@font-face{font-family:x}' +
          '@supports (x:y){@media print{.i{j:k}}}:is(.l,#m) n{o:p}',
      ),
    ).toEqual(['.a', '.d e', '.f', '.i', ':is(.l,#m) n']);
  });
});
