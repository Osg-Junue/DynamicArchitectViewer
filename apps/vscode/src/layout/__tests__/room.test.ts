import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { NODE_LABEL_SIZE, NODE_SUB_SIZE, textWidth } from '../../model/text';
import type { DavDocument, DavNode } from '../../model/types';
import { computeLayout, type Layout, NODE_SIZE, NODE_TEXT_WIDTH } from '../index';
import { lineLabelGap, nodeWidth } from '../metrics';

const docOf = (dsl: string): DavDocument => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return document;
};
const centre = (layout: Layout, id: string): number => {
  const r = layout.nodes[id];
  if (!r) throw new Error(`nothing drawn for ${id}`);
  return r.x + r.width / 2;
};
/** How wide the texts of a node are written, as the layout takes them. */
const textOf = (n: DavNode): number =>
  Math.min(
    NODE_TEXT_WIDTH,
    Math.max(
      textWidth(n.label, NODE_LABEL_SIZE, 'bold'),
      n.sub ? textWidth(n.sub, NODE_SUB_SIZE) : 0,
    ),
  );
const pair = (a: string, b: string, label = ''): Layout =>
  computeLayout(
    docOf(
      `node a "${a}"\nnode b "${b}"\nstep "S" {\n  animate a --> b${label ? ` : "${label}"` : ''}\n}\n`,
    ),
  );
const PITCH = NODE_SIZE.width + 36;

describe('the room a node has', () => {
  it('is the same for every name that fits it', () => {
    expect(nodeWidth('A')).toBe(NODE_SIZE.width);
    expect(nodeWidth('Order API', 'Go / gRPC')).toBe(NODE_SIZE.width);
    expect(nodeWidth('A', 'A second line that is a good deal longer')).toBeGreaterThan(
      NODE_SIZE.width,
    );
    expect(nodeWidth('A name of so many words that it has to be wrapped')).toBe(NODE_TEXT_WIDTH);
  });

  it('is only widened where two names would come too near', () => {
    const long = 'Payment Engine';
    expect(nodeWidth(long)).toBeGreaterThan(NODE_SIZE.width);
    // A long name beside a short one reaches into the gap between the two.
    expect(centre(pair('A', long), 'b') - centre(pair('A', long), 'a')).toBe(PITCH);
    const both = pair(`${long} A`, `${long} B`);
    expect(centre(both, 'b') - centre(both, 'a')).toBeGreaterThan(PITCH);
  });

  it('grows now and then while a name or a label is typed, not with every letter', () => {
    const text = 'Order service for all regions';
    for (const at of [
      (typed: string) => pair(`${typed} A`, `${typed} B`),
      (typed: string) => pair('A', 'B', typed),
    ]) {
      const places = [...text].map((_, i) => {
        const layout = at(text.slice(0, i + 1));
        return centre(layout, 'b') - centre(layout, 'a');
      });
      for (const [i, x] of places.entries())
        if (i > 0) expect(x).toBeGreaterThanOrEqual(places[i - 1] as number);
      expect(places.at(-1)).toBeGreaterThan(places[0] as number);
      expect(new Set(places).size).toBeLessThan(text.length / 2);
    }
  });

  it('holds the label of the line between two nodes side by side, between their stations', () => {
    const label = 'INSERT INTO ledger';
    const layout = pair('A', 'B', label);
    expect(lineLabelGap(label)).toBeGreaterThan(36);
    expect(lineLabelGap('x')).toBe(0);
    expect(centre(layout, 'b') - centre(layout, 'a') - 44).toBeGreaterThanOrEqual(
      textWidth(label, 11.5) + 28,
    );
  });

  it('keeps names apart from one another and inside their zones in every diagram here', () => {
    const dirs = ['../../../../../examples', '../../scene/__tests__/fixtures'].map((d) =>
      resolve(__dirname, d),
    );
    for (const dir of dirs)
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.dav'))) {
        const doc = docOf(readFileSync(resolve(dir, file), 'utf8'));
        const layout = computeLayout(doc);
        const names = doc.nodes.map((n) => ({
          n,
          y: (layout.nodes[n.id] as { y: number }).y,
          from: centre(layout, n.id) - textOf(n) / 2,
          to: centre(layout, n.id) + textOf(n) / 2,
        }));
        for (const [i, a] of names.entries()) {
          for (const b of names.slice(i + 1)) {
            if (Math.abs(a.y - b.y) >= NODE_SIZE.height) continue;
            const apart = Math.max(b.from - a.to, a.from - b.to);
            expect(apart, `${file}: ${a.n.id}, ${b.n.id}`).toBeGreaterThanOrEqual(24);
          }
          const zone = a.n.parentId && layout.groups[a.n.parentId];
          if (!zone || a.n.mount === 'border') continue;
          expect(a.from - zone.x, `${file}: ${a.n.id}`).toBeGreaterThanOrEqual(8);
          expect(zone.x + zone.width - a.to, `${file}: ${a.n.id}`).toBeGreaterThanOrEqual(8);
        }
      }
  }, 45_000);
});

describe('what a line pulls', () => {
  it('leaves nodes one above the other in line, though two lines lead on to one side of one of them', () => {
    const layout = computeLayout(
      docOf(
        readFileSync(
          resolve(__dirname, '../../../../../examples/04-enterprise-zero-trust-payment.dav'),
          'utf8',
        ),
      ),
    );
    expect(centre(layout, 'order_svc')).toBe(centre(layout, 'bff'));
    expect(centre(layout, 'pay_svc')).toBe(centre(layout, 'bff'));
  });

  it('does not stretch a zone far past what stands in it', () => {
    const layout = computeLayout(
      docOf(`
group edge "Edge" {
  node lb "LB"
  node api "API"
}
group core "Core" {
  node s1 "Orders"
  node s2 "Stock"
  node s3 "Points"
  node s4 "Mail"
  node s5 "Audit"
}
group ops "Ops" {
  node logs "Logs"
}
step "Run" {
  animate lb --> api
  animate api --> s1
  animate api --> s2
  animate api --> s3
  animate api --> s4
  animate api --> s5
  animate s5 --> logs
  static edge ..> logs
}
`),
    );
    const inside = NODE_SIZE.height + 2 * 16 + 18;
    expect(layout.groups.edge?.height).toBeLessThanOrEqual(inside + 60);
  });
});
