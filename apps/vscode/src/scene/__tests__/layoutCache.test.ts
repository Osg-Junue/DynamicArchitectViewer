import '../registerLayoutEvaluator';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import {
  adoptLayout,
  computeLayout,
  NODE_SIZE,
  pendingLayout,
  planLayout,
  provisionalLayout,
} from '../../layout';
import type { DavDocument, LineStyle } from '../../model/types';

/** 22 nodes, with `animate` and `static` lines. */
const MESH = readFileSync(resolve(__dirname, 'fixtures/09-dense-mesh.dav'), 'utf8');
const BUS = readFileSync(resolve(__dirname, 'fixtures/04-event-bus.dav'), 'utf8');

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

  it('works the layout out again for a new name, a second line, or a line of another style or direction', () => {
    const doc = parse(MESH).document;
    const layout = computeLayout(doc);
    // The rails keep clear of the box under a node's station, as wide as its label and `sub`:
    // these two edits widen it.
    const edits: Record<string, DavDocument> = {
      'a node renamed': edited(doc, (d) => {
        firstNode(d).label += ' with a longer name';
      }),
      'a second line under a node': edited(doc, (d) => {
        firstNode(d).sub = `${firstNode(d).sub ?? ''} and a longer line`;
      }),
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
      // The box under the station stays as wide: the rails read nothing else of the two texts.
      'a node renamed within its box': edited(doc, (d) => {
        firstNode(d).label = 'Webb';
      }),
      'a second line under a node within its box': edited(doc, (d) => {
        firstNode(d).sub = 'Nuxt';
      }),
      'the label of a packet': edited(doc, (d) => {
        firstAnimation(d).label = 'Renamed';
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
    const doc = parse(BUS).document;
    // Only rails of one style run together on a trunk.
    const turnedAnimations = edited(doc, (d) => {
      for (const a of d.steps.flatMap((s) => s.animations)) a.style = turned(a.style);
    });
    const own = planLayout(turnedAnimations);
    // The style of its lines moves nodes in this diagram, or this test proves nothing.
    expect(own).not.toEqual(planLayout(doc));

    computeLayout(doc);
    expect(computeLayout(turnedAnimations)).toEqual(own);
  });

  it('lays every node out as wide as the layout key reads its texts', () => {
    // The key holds the box of a node's label and `sub` at NODE_SIZE.width; the rails read it at
    // the width of the node's rectangle. The two are one only while every node has that width.
    const dir = resolve(__dirname, 'fixtures');
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.dav'))) {
      const layout = planLayout(parse(readFileSync(resolve(dir, file), 'utf8')).document);
      const widths = new Set(Object.values(layout.nodes).map((r) => r.width));
      expect([...widths], file).toEqual([NODE_SIZE.width]);
    }
  });
});
