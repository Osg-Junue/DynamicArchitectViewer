import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { Axis } from '../flow/grid';
import { networkSimplex } from '../flow/networkSimplex';
import { CY, NH, NW } from '../flow/params';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';
import type { Layout, Rect } from '../metrics';

// The final places of a picture are set on a grid that all its zones share (`grid.ts`). What is asked
// here holds of any arrangement, so the first one of each diagram serves, before any search.
const ROOT = resolve(__dirname, '../../../../..');
const files = [
  resolve(ROOT, 'examples'),
  resolve(ROOT, 'apps/vscode/src/scene/__tests__/fixtures'),
  resolve(ROOT, 'tools/layout-eval/corpus/gallery'),
  resolve(ROOT, 'tools/layout-eval/corpus/gallery/like'),
]
  .filter((dir) => existsSync(dir))
  .flatMap((dir) =>
    readdirSync(dir)
      .filter((name) => name.endsWith('.dav'))
      .map((name) => [name, resolve(dir, name)] as const),
  );

function arranged(doc: DavDocument): Engine {
  const eng = new Engine(buildModel(doc, DEFAULT_FLOW_PARAMS), DEFAULT_FLOW_PARAMS);
  eng.arrangeAll();
  eng.improveAll();
  return eng;
}

const read = (file: string): DavDocument => parse(readFileSync(file, 'utf8')).document;

/** The part of a diagram a picture draws: an engine draws one piece at a time of a diagram in pieces. */
const drawnOf = (doc: DavDocument, { nodes, groups }: Layout): DavDocument => ({
  ...doc,
  nodes: doc.nodes.filter(({ id }) => nodes[id]),
  groups: doc.groups.filter(({ id }) => groups[id]),
});

/** Where the station of each node stands: its middle across, its line down. */
const stations = (doc: DavDocument, { nodes }: Layout) =>
  doc.nodes.map(({ id }) => {
    const r = nodes[id] as Rect;
    return { id, x: r.x + r.width / 2, y: r.y + CY };
  });

/** The places of a list, each once, in order: two within half a pixel are one. */
function steps(places: readonly number[]): number[] {
  const out: number[] = [];
  for (const at of [...places].sort((a, b) => a - b))
    if (out.length === 0 || at - (out.at(-1) as number) > 0.5) out.push(at);
  return out;
}

const over = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.width - 0.5 &&
  b.x < a.x + a.width - 0.5 &&
  a.y < b.y + b.height - 0.5 &&
  b.y < a.y + a.height - 0.5;

const inside = (a: Rect, b: Rect): boolean =>
  a.x >= b.x - 0.5 &&
  a.y >= b.y - 0.5 &&
  a.x + a.width <= b.x + b.width + 0.5 &&
  a.y + a.height <= b.y + b.height + 0.5;

/** What a picture draws where it must not: parts over one another, and out of the zone that holds them. */
function misplaced(doc: DavDocument, { nodes, groups }: Layout): string[] {
  const found: string[] = [];
  const at = stations(doc, { nodes, groups });
  const zoneOf = (id: string | undefined): Rect | undefined => (id ? groups[id] : undefined);
  const near = (a: number, b: number): boolean => Math.abs(a - b) < 0.5;
  for (const [i, { id, x, y }] of at.entries()) {
    const cell = { x: x - NW / 2, y: y - CY, width: NW, height: NH };
    for (const q of at.slice(i + 1))
      if (over(cell, { ...cell, x: q.x - NW / 2, y: q.y - CY })) found.push(`${id} over ${q.id}`);
    const node = doc.nodes[i];
    const zone = zoneOf(node?.parentId);
    if (!node || !zone) continue;
    if (node.mount === 'border') {
      const onSide = near(x, zone.x) || near(x, zone.x + zone.width);
      const onLevel = near(y, zone.y) || near(y, zone.y + zone.height);
      const held = onSide
        ? y > zone.y && y < zone.y + zone.height
        : onLevel && x > zone.x && x < zone.x + zone.width;
      if (!held) found.push(`${id} off the border of ${node.parentId}`);
    } else if (!inside(nodes[id] as Rect, zone)) found.push(`${id} out of ${node.parentId}`);
  }
  for (const [i, g] of doc.groups.entries()) {
    const r = groups[g.id] as Rect;
    if (!(r.width > 1 && r.height > 1)) found.push(`${g.id} has no size`);
    const zone = zoneOf(g.parentId);
    if (zone && !inside(r, zone)) found.push(`${g.id} out of ${g.parentId}`);
    for (const q of doc.groups.slice(i + 1))
      if (q.parentId === g.parentId && over(r, groups[q.id] as Rect))
        found.push(`${g.id} over ${q.id}`);
  }
  return found;
}

describe('the grid of a picture', () => {
  it('is tried on diagrams of every kind', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it.each(files)('stands the parts of %s in columns and rows, none over another', (_name, file) => {
    const written = read(file);
    const eng = arranged(written);
    const layout = eng.finish();
    const doc = drawnOf(written, layout);
    expect(doc.nodes.length).toBeGreaterThan(0);
    expect(misplaced(doc, layout)).toEqual([]);
    expect(eng.misdrawn).toBe(0);
    // All zones share the columns and the rows: two of them never stand less than a node apart.
    const at = stations(doc, layout);
    const { gapFlowX, gapPeerY } = DEFAULT_FLOW_PARAMS;
    for (const [places, pitch] of [
      [steps(at.map(({ x }) => x)), NW + gapFlowX],
      [steps(at.map(({ y }) => y)), NH + gapPeerY],
    ] as const)
      for (const [i, place] of places.slice(1).entries())
        expect(place - (places[i] as number)).toBeGreaterThanOrEqual(pitch - 0.5);
  });

  it.each(files)('moves no part of %s into another cell for a text', (_name, file) => {
    const doc = read(file);
    const cells = (d: DavDocument) => {
      const layout = arranged(d).finish();
      const at = stations(drawnOf(d, layout), layout);
      const [xs, ys] = [steps(at.map(({ x }) => x)), steps(at.map(({ y }) => y))];
      const rank = (all: number[], v: number) => all.findIndex((a) => Math.abs(a - v) <= 0.5);
      return at.map(({ id, x, y }) => `${id} ${rank(xs, x)} ${rank(ys, y)}`);
    };
    const long = (text: string) => `${text} and a good deal more of a name than it had`;
    const renamed: DavDocument = {
      ...doc,
      nodes: doc.nodes.map((n) => ({ ...n, label: long(n.label) })),
      groups: doc.groups.map((g) => ({ ...g, label: long(g.label) })),
      steps: doc.steps.map((s) => ({
        ...s,
        animations: s.animations.map((a) => ({ ...a, label: long(a.label ?? '') })),
      })),
    };
    expect(cells(renamed)).toEqual(cells(doc));
  });
});

describe('the rules of one axis under ties', () => {
  /** Numbers in turn from a seed, each below `n` (by the high bits: the low ones come round soon). */
  const randomFrom = (seed: number): ((n: number) => number) => {
    let s = seed;
    return (n) => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return Math.floor((s / 2147483648) * n);
    };
  };
  const PULLS = [0, 5, 20, 60, 100, 300, 3000];

  it('give the places the same rules give with each tie written as two of them', () => {
    const random = randomFrom(7);
    let held = 0;
    let broken = 0;
    for (let run = 0; run < 400; run++) {
      const nv = 3 + random(30);
      const tail: number[] = [];
      const head: number[] = [];
      const len: number[] = [];
      const pull: number[] = [];
      const axis = new Axis();
      axis.begin(nv);
      const rule = (t: number, h: number): void => {
        tail.push(t);
        head.push(h);
        len.push(random(3));
        pull.push(PULLS[random(PULLS.length)] as number);
        axis.rule(t, h, len.at(-1) as number, pull.at(-1));
      };
      // as the layout writes them: a tree from lower to higher variables, and more the same way
      for (let v = 1; v < nv; v++) rule(random(v), v);
      for (let extra = random(2 * nv); extra > 0; extra--) {
        const a = random(nv);
        const b = random(nv);
        if (a !== b) rule(Math.min(a, b), Math.max(a, b));
      }
      const free = axis.solve() as Float64Array;
      const cost = (x: ArrayLike<number>): number =>
        tail.reduce(
          (sum, t, e) =>
            sum + (pull[e] as number) * ((x[head[e] as number] as number) - (x[t] as number)),
          0,
        );
      // a few ties, at the distance the two stand at already or near it
      const before = axis.ties();
      const ties: Array<readonly [number, number, number]> = [];
      for (let k = 1 + random(4); k > 0; k--) {
        const a = random(nv);
        const b = random(nv);
        if (a === b) continue;
        const near = [0, 0, 1, -1, 2, -2][random(6)] as number;
        ties.push([a, b, (free[a] as number) - (free[b] as number) + near]);
      }
      const made = ties.every(([a, b, d]) => axis.tie(a, b, d));
      const tied = made ? axis.solve() : undefined;
      for (const [a, b, d] of ties) {
        tail.push(b, a);
        head.push(a, b);
        len.push(d, -d);
        pull.push(0, 0);
      }
      const written = networkSimplex(nv, tail, head, len, pull, 8 * nv + 400);
      expect(tied === undefined).toBe(written === null);
      if (tied && written) {
        held++;
        expect(axis.holds()).toBe(0);
        for (const [e, t] of tail.entries())
          expect((tied[head[e] as number] as number) - (tied[t] as number)).toBeGreaterThanOrEqual(
            (len[e] as number) - 1e-6,
          );
        expect(cost(tied)).toBeCloseTo(cost(written), 6);
      } else {
        broken++;
        if (made) expect(axis.holds()).toBe(-1);
      }
      // taken back, the ties leave nothing behind
      axis.untie(before);
      expect(axis.solve()).toEqual(free);
    }
    expect(held).toBeGreaterThan(50);
    expect(broken).toBeGreaterThan(50);
  });

  it('keep a rule asked for only where no way of rules leads back', () => {
    const axis = new Axis();
    axis.begin(3);
    axis.rule(0, 1, 1, 1);
    axis.rule(1, 2, 1, 1);
    axis.ask(0, 2, 5);
    axis.ask(2, 0, 0);
    expect(axis.holds()).toBe(1);
    const x = axis.solve() as Float64Array;
    expect((x[2] as number) - (x[0] as number)).toBe(5);
  });
});
