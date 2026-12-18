import '../registerLayoutEvaluator';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import {
  adoptLayout,
  computeLayout,
  pendingLayout,
  planLayout,
  provisionalLayout,
  type Rect,
} from '../../layout';
import type { DavDocument, LineStyle } from '../../model/types';

/** 22 nodes, with `animate` and `static` lines. */
const MESH = readFileSync(resolve(__dirname, 'fixtures/09-dense-mesh.dav'), 'utf8');
/** A diagram whose nodes move when the `animate` lines of its first step are given the other style. */
const STYLE_MOVES = readFileSync(resolve(__dirname, 'styleMoves.dav'), 'utf8');

const turned = (style: LineStyle): LineStyle => (style === 'solid' ? 'dashed' : 'solid');
const edited = (doc: DavDocument, edit: (copy: DavDocument) => void): DavDocument => {
  const copy = structuredClone(doc);
  edit(copy);
  return copy;
};
const firstGroup = (doc: DavDocument) => doc.groups[0] as DavDocument['groups'][number];
const firstNode = (doc: DavDocument) => doc.nodes[0] as DavDocument['nodes'][number];
const firstAnimation = (doc: DavDocument) => {
  const found = doc.steps.flatMap((s) => s.animations)[0];
  if (!found) throw new Error('no animate line');
  return found;
};
const firstStatic = (doc: DavDocument) => {
  const found = doc.steps.flatMap((s) => s.statics)[0];
  if (!found) throw new Error('no static line');
  return found;
};

describe('what a layout is remembered by', () => {
  // The layout remembers its last plan; each test starts without one.
  beforeEach(() => adoptLayout('', undefined));

  it('works the layout out again for a line of another style or direction', () => {
    const doc = parse(MESH).document;
    const layout = computeLayout(doc);
    const edits: Record<string, DavDocument> = {
      'an animate line of the other style': edited(doc, (d) => {
        const a = firstAnimation(d);
        a.style = turned(a.style);
      }),
      'a static line of the other style': edited(doc, (d) => {
        const s = firstStatic(d);
        s.style = turned(s.style);
      }),
      'a static line made two-way': edited(doc, (d) => {
        firstStatic(d).direction = 'bidirectional';
      }),
    };
    for (const [what, next] of Object.entries(edits)) {
      expect(pendingLayout(next), what).toBeDefined();
      // The layout of the same shape places everything until its own is known.
      expect(provisionalLayout(next), what).toBe(layout);
    }
    const added = edited(doc, (d) => {
      d.nodes.push({ ...firstNode(d), id: 'added', label: 'Added' });
    });
    expect(pendingLayout(added)).toBeDefined();
    expect(provisionalLayout(added)).toBeUndefined();
  });

  it('keeps the layout through an edit of what it does not depend on', () => {
    const doc = parse(MESH).document;
    const layout = computeLayout(doc);
    const edits: Record<string, DavDocument> = {
      'a color': edited(doc, (d) => {
        firstNode(d).color = 'red';
      }),
      'a group color': edited(doc, (d) => {
        firstGroup(d).color = 'red';
      }),
      'a group border': edited(doc, (d) => {
        firstGroup(d).border = 'dashed';
      }),
      'a badge': edited(doc, (d) => {
        firstNode(d).badge = 'NEW';
      }),
      'a node renamed': edited(doc, (d) => {
        firstNode(d).label = 'Renamed';
      }),
      'a second line under a node': edited(doc, (d) => {
        firstNode(d).sub = 'A second line';
      }),
      'the label of a packet': edited(doc, (d) => {
        const a = firstAnimation(d);
        a.label = [...(a.label ?? '')].reverse().join('');
      }),
      'a step title': edited(doc, (d) => {
        (d.steps[0] as DavDocument['steps'][number]).title = 'Renamed';
      }),
    };
    for (const [what, next] of Object.entries(edits)) {
      expect(pendingLayout(next), what).toBeUndefined();
      expect(computeLayout(next), what).toBe(layout);
    }
  });

  it('gives a diagram the layout it gets on its own, whatever was laid out before it', () => {
    // Only rails of one style run together on a trunk.
    const doc = parse(STYLE_MOVES).document;
    const turnedAnimations = edited(doc, (d) => {
      for (const a of d.steps[0]?.animations ?? []) a.style = turned(a.style);
    });
    const own = planLayout(turnedAnimations);
    // The style of its lines moves nodes in this diagram, or this test proves nothing.
    expect(own).not.toEqual(planLayout(doc));

    computeLayout(doc);
    expect(computeLayout(turnedAnimations)).toEqual(own);
  }, 25_000);

  it('moves no part of a diagram past another for the names and labels written in it', () => {
    // Names and labels take room in the finished picture, but pictures are compared without them.
    const dir = resolve(__dirname, 'fixtures');
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.dav'))) {
      const doc = parse(readFileSync(resolve(dir, file), 'utf8')).document;
      const named = edited(doc, (d) => {
        for (const g of d.groups) g.label += ' of the whole company, for all of its teams';
        for (const n of d.nodes) n.label += ', every other one';
        for (const s of d.steps)
          for (const l of [...s.animations, ...s.statics]) if (l.label) l.label += ', every hour';
      });
      const before = planLayout(doc);
      const after = planLayout(named);
      expect(after, file).not.toEqual(before);
      for (const a of doc.nodes) {
        for (const b of doc.nodes) {
          if (a.parentId !== b.parentId) continue;
          const [p, q] = [before.nodes[a.id] as Rect, before.nodes[b.id] as Rect];
          const [u, v] = [after.nodes[a.id] as Rect, after.nodes[b.id] as Rect];
          if (p.x + p.width <= q.x)
            expect(u.x, `${file}: ${a.id}, ${b.id}`).toBeLessThanOrEqual(v.x);
          if (p.y + p.height <= q.y)
            expect(u.y, `${file}: ${a.id}, ${b.id}`).toBeLessThanOrEqual(v.y);
        }
      }
    }
    // twenty layouts of 21 to 25 nodes
  }, 60_000);
});
