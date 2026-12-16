import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { synthesizedConnections } from '../../model/connections';
import { DEFAULT_FLOW_PARAMS } from '../flow2d';
import { computeLayout, countCrossings, type Rect, rectContains, rectOverlaps } from '../index';
import { enclosingRect, STATION_CENTER } from '../metrics';

/** The larger diagrams of the scene's tests: five zones and over twenty nodes each. */
const FIXTURES = resolve(__dirname, '../../scene/__tests__/fixtures');
const LARGE_DIAGRAMS = readdirSync(FIXTURES)
  .sort()
  .map((file) => [file, readFileSync(resolve(FIXTURES, file), 'utf8')] as const);

/** Zones of `size` chained nodes in a row, with links from the first zone to all the others. */
function bigDiagram(size = 6, zones = 8): string {
  const lines: string[] = [];
  const initLinks: string[] = [];
  for (let z = 0; z < zones; z++) {
    lines.push(`group z${z} "Zone ${z}" {`);
    for (let n = 0; n < size; n++) lines.push(`  node z${z}n${n} "Node ${n}"`);
    lines.push('}');
    for (let n = 1; n < size; n++) initLinks.push(`  animate z${z}n${n - 1} --> z${z}n${n}`);
    if (z > 0) initLinks.push(`  animate z${z - 1}n${size - 1} <-> z${z}n0`);
    if (z > 1) initLinks.push(`  animate z0n0 --> z${z}n${size - 1}`);
  }
  lines.push('step "Init" {', ...initLinks, '}');
  lines.push('step "Hop" {');
  lines.push('  animate z0n0 --> z0n1 : "short"');
  lines.push('  animate z0n1 <-> z0n2 : "there and back"');
  lines.push('  animate z1n0 --> z1n1');
  lines.push('  animate z2n0 --> z2n1 [parallel: true]');
  lines.push('  animate z3n0 --> z3n1 [parallel: true]');
  lines.push('}');
  return lines.join('\n');
}

describe('zoned placement', () => {
  const { document } = parse(bigDiagram());
  const layout = computeLayout(document);

  it('moves zones off the shared columns when links are too long', () => {
    const columns = new Set(Object.values(layout.nodes).map((n) => n.x));
    expect(columns.size).toBeLessThan(document.nodes.length);
  });

  it('fills the canvas instead of stretching into a strip', () => {
    const rects = Object.values(layout.groups);
    const { width, height } = enclosingRect(rects);
    // The column layout of this diagram is 60 times as wide as it is high. How close to the
    // canvas's own 1.6 the zones come is a balance against the length of their links.
    expect(width / height).toBeLessThan(3.5);
    expect(width / height).toBeGreaterThan(1);
  });

  it.each([
    [4, 3],
    [4, 9],
    [6, 5],
    [8, 9],
    [10, 7],
  ])('frees %i zones of %i nodes from the strip their columns make', (zones, size) => {
    // In one row, each of these is a strip several screens wide. A line of zones that does not
    // fit the screen is folded into rows, read like the lines of a text, until the picture is
    // about the size of the screen: within a third of it for the largest, 70 nodes in 10 zones,
    // which fits neither way.
    const doc = parse(bigDiagram(size, zones)).document;
    const placed = computeLayout(doc);
    const rects = Object.values(placed.groups);
    const { width, height } = enclosingRect(rects);
    const over = Math.max(1, width / DEFAULT_FLOW_PARAMS.fitW, height / DEFAULT_FLOW_PARAMS.fitH);
    expect(over).toBeLessThanOrEqual(1.3);
    expect(countCrossings(doc, placed)).toBeLessThan(doc.nodes.length);
  });

  it('leaves no zone further from the others than its clearance asks for', () => {
    // Every zone of this diagram is linked to another, so each is pulled next to one.
    const rects = Object.values(layout.groups);
    const gapTo = (a: Rect, b: Rect): number =>
      Math.hypot(
        Math.max(0, a.x - (b.x + b.width), b.x - (a.x + a.width)),
        Math.max(0, a.y - (b.y + b.height), b.y - (a.y + a.height)),
      );
    for (const a of rects) {
      const nearest = Math.min(...rects.filter((b) => b !== a).map((b) => gapTo(a, b)));
      // 32 is the clearance between two zones; a diagonal neighbor is a little further.
      expect(nearest).toBeLessThanOrEqual(70);
      expect(nearest).toBeGreaterThanOrEqual(32);
    }
  });

  it('moves a part of the diagram past the zone in its way, into room that was empty', () => {
    // Twelve zones in a chain, each linked to the next and to the third after it. Moved only
    // straight towards the rest, the parts stop at the first zone they meet, and the zones
    // cover 37 % of the rectangle around them. Stepping past that zone, they cover 63 %.
    const lines: string[] = [];
    const links: string[] = [];
    for (let z = 0; z < 12; z++) {
      lines.push(`group z${z} {`);
      for (let n = 0; n < 6; n++) lines.push(`  node z${z}n${n}`);
      lines.push('}');
      for (let n = 1; n < 6; n++)
        links.push(`  animate z${z}n${n - (n % 3 === 0 ? 2 : 1)} --> z${z}n${n}`);
      if (z > 0) links.push(`  animate z${z - 1}n5 --> z${z}n0`);
      if (z > 2) links.push(`  animate z${z - 3}n1 --> z${z}n5`);
    }
    lines.push('step "Flow" {', ...links, '}');
    const rects = Object.values(computeLayout(parse(lines.join('\n')).document).groups);
    const { width, height } = enclosingRect(rects);
    const covered = rects.reduce((sum, r) => sum + r.width * r.height, 0);
    expect(covered / (width * height)).toBeGreaterThan(0.5);
    // In shared columns the chain is a strip 40 times wider than high, which its zones cover
    // almost wholly: that is not what this is about.
    expect(width / height).toBeLessThan(5);
    rects.forEach((a, i) => {
      for (const b of rects.slice(i + 1)) expect(rectOverlaps(a, b)).toBe(false);
    });
  });

  it('puts the stations of linked zones level or straight above each other where it can', () => {
    const station = (id: string) => {
      const r = layout.nodes[id] as Rect;
      return { x: r.x + r.width / 2, y: r.y + STATION_CENTER };
    };
    const zoneOf = new Map(document.nodes.map((n) => [n.id, n.parentId]));
    const between = synthesizedConnections(document).filter(
      (e) => zoneOf.get(e.from) !== zoneOf.get(e.to),
    );
    const straight = between.filter((e) => {
      const a = station(e.from);
      const b = station(e.to);
      return Math.abs(a.x - b.x) < 0.5 || Math.abs(a.y - b.y) < 0.5;
    });
    // The zones are a line folded into rows, each a row of nine nodes, so few of the 13 links
    // between them can be straight: the turns from the end of a row to the start of the next
    // are not, nor are the links that skip a zone. 2 are.
    expect(between).toHaveLength(13);
    expect(straight.length).toBeGreaterThanOrEqual(2);
  });

  it('gives the same layout every time', () => {
    // Laying out another diagram first, so that this is computed again and not remembered.
    computeLayout(parse(bigDiagram(7)).document);
    expect(computeLayout(parse(bigDiagram()).document)).toEqual(layout);
  });

  describe('static labels', () => {
    const LONG = 'A label long enough to widen the gap between two columns';
    const labeled = (label: string) =>
      parse(
        bigDiagram().replace(
          'step "Hop"',
          `step "Static" {\n  static z1n0 --> z1n1 : "${label}"\n}\nstep "Hop"`,
        ),
      ).document;

    it('leaves everything in place for a label that fits the gap', () => {
      expect(computeLayout(labeled('short'))).toEqual(layout);
    });

    it('moves zones aside for a label that widens its zone, without overlapping', () => {
      const widened = computeLayout(labeled(LONG));
      expect(widened.groups.z1?.width).toBeGreaterThan(layout.groups.z1?.width as number);
      const rects = Object.values(widened.groups);
      rects.forEach((a, i) => {
        for (const b of rects.slice(i + 1)) expect(rectOverlaps(a, b)).toBe(false);
      });
    });

    it('gives the same layout whether the label was typed or was already in the file', () => {
      computeLayout(document);
      const typed = computeLayout(labeled(LONG));
      computeLayout(parse(bigDiagram(7)).document);
      expect(computeLayout(labeled(LONG))).toEqual(typed);
    });
  });

  it('keeps nodes apart and inside their own zone', () => {
    const ids = Object.keys(layout.nodes);
    expect(ids).toHaveLength(document.nodes.length);
    ids.forEach((a, i) => {
      for (const b of ids.slice(i + 1)) {
        expect(rectOverlaps(layout.nodes[a] as Rect, layout.nodes[b] as Rect)).toBe(false);
      }
    });
    for (const n of document.nodes) {
      expect(
        rectContains(layout.groups[n.parentId as string] as Rect, layout.nodes[n.id] as Rect),
      ).toBe(true);
    }
  });

  it('never overlaps two zones', () => {
    const rects = Object.values(layout.groups);
    rects.forEach((a, i) => {
      for (const b of rects.slice(i + 1)) expect(rectOverlaps(a, b)).toBe(false);
    });
  });

  it('wraps nested groups and places zone-less nodes', () => {
    const source = `${bigDiagram()}
group outer "Outer" {
  group inner "Inner" {
    node deep "Deep"
  }
}
node loose "Loose"
step "Extra" {
  static z0n0 --> deep
  static deep --> loose
}`;
    const doc = parse(source).document;
    const result = computeLayout(doc);
    expect(rectContains(result.groups.inner as Rect, result.nodes.deep as Rect)).toBe(true);
    expect(rectContains(result.groups.outer as Rect, result.groups.inner as Rect)).toBe(true);
    expect(result.nodes.loose).toBeDefined();
    expect(result.groups.loose).toBeUndefined();
  });
});

describe('the zones of a large diagram', () => {
  // These diagrams take the moves the small ones never do: a node is put in a later column
  // than its edges give, towards its links to another zone, and a zone with groups in it is
  // turned upside down level by level.
  it.each(LARGE_DIAGRAMS)(
    '%s: keeps nodes apart, and every node and group inside its own',
    (_, dsl) => {
      const doc = parse(dsl).document;
      const layout = computeLayout(doc);
      const parentOfGroup = new Map(doc.groups.map((g) => [g.id, g.parentId]));
      const around = (id: string | undefined): string[] =>
        id === undefined ? [] : [id, ...around(parentOfGroup.get(id))];
      doc.nodes.forEach((a, i) => {
        const rect = layout.nodes[a.id] as Rect;
        for (const b of doc.nodes.slice(i + 1)) {
          expect(rectOverlaps(rect, layout.nodes[b.id] as Rect), `${a.id} on ${b.id}`).toBe(false);
        }
        const own = around(a.parentId);
        for (const g of doc.groups) {
          const zone = layout.groups[g.id] as Rect;
          if (own.includes(g.id)) expect(rectContains(zone, rect), `${a.id} in ${g.id}`).toBe(true);
          else expect(rectOverlaps(zone, rect), `${a.id} on ${g.id}`).toBe(false);
        }
      });
      for (const g of doc.groups) {
        const rect = layout.groups[g.id] as Rect;
        if (g.parentId) {
          expect(
            rectContains(layout.groups[g.parentId] as Rect, rect),
            `${g.id} in its group`,
          ).toBe(true);
        }
        for (const other of doc.groups) {
          if (
            other.id === g.id ||
            around(g.id).includes(other.id) ||
            around(other.id).includes(g.id)
          ) {
            continue;
          }
          expect(
            rectOverlaps(rect, layout.groups[other.id] as Rect),
            `${g.id} on ${other.id}`,
          ).toBe(false);
        }
      }
    },
  );

  it('moves no zone up or down for a static label, however long, and widens one at most', () => {
    // Zones were moved once more after a placement was applied, to put stations level again:
    // with the sizes the labels give, so that typing a label could shift a zone by tens of
    // units. A label may only widen its zone, which pushes the zones beside it to the right, or
    // takes the room to the left of it, and then its right side stays where it was.
    const [, dsl] = LARGE_DIAGRAMS.find(([file]) => file.startsWith('09-')) ?? ['', ''];
    const doc = parse(dsl).document;
    const before = computeLayout(doc);
    const zones = doc.groups.filter((g) => !g.parentId).map((g) => g.id);
    doc.steps.forEach((step, sIdx) => {
      step.statics.forEach((st, i) => {
        if (st.from === st.to) return;
        const steps = doc.steps.map((s, sk) =>
          sk === sIdx
            ? {
                ...s,
                statics: s.statics.map((item, k) =>
                  k === i ? { ...item, label: 'A label that is rather long to type in' } : item,
                ),
              }
            : s,
        );
        const after = computeLayout({ ...doc, steps });
        for (const zone of zones) {
          const was = before.groups[zone] as Rect;
          const is = after.groups[zone] as Rect;
          expect(is.y, `${zone} for the label of ${st.from} to ${st.to}`).toBe(was.y);
          if (is.x < was.x) {
            expect(is.x + is.width, `${zone} for the label of ${st.from} to ${st.to}`).toBe(
              was.x + was.width,
            );
          }
        }
      });
    });
  }, 40_000);
});
