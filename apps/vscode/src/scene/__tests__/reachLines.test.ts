import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { byRules, type Drawn, drawnBetter, readingCost } from '../../layout/flow/judge';
import { computeFlowLayout } from '../../layout/flow2d';
import { measureRoutedRails } from '../layoutRouter';
// The layout compares pictures on their drawn lines, as it does in the product.
import '../registerLayoutEvaluator';

describe('the longest line tried shorter', () => {
  // A shop on microservices. The CDN in the edge zone serves the image storage in the data zone:
  // the longest line. Moving the edge zone alone does not shorten it, nor does moving the storage
  // alone inside its zone; with the edge zone held on another side of the data zone, the zones
  // inside turn towards it.
  const text = readFileSync(new URL('./fixtures/01-ec-microservices.dav', import.meta.url), 'utf8');
  const { document, diagnostics } = parse(text);

  it('puts the image storage under the CDN that serves it, and no rails cross', () => {
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const layout = computeLayout(document);
    const cdn = layout.nodes.cdn;
    const s3 = layout.nodes.s3;
    expect(cdn && s3).toBeTruthy();
    if (!cdn || !s3) return;
    expect(Math.abs(s3.x - cdn.x)).toBeLessThanOrEqual(16);
    expect(s3.y).toBeGreaterThan(cdn.y);
    expect(measureRoutedRails(document, layout).crossings).toBe(0);
  });

  it('moves nothing of the diagram when a part that nothing joins to it is added', () => {
    // The trial measured lines by the places of the last piece laid out: with an unrelated
    // system added, the longest line it tried was one of that system, and the data zone moved.
    const extra = [
      'group zz_far "Unrelated system" {',
      ...['a', 'm', 'b'].flatMap((part, i) => [
        `  group zz_${part} "Part ${i + 1}" {`,
        ...[1, 2, 3, 4].map((k) => `    node zz_${part}${k} "N${k}" [icon: server]`),
        '  }',
      ]),
      '}',
      'step "Unrelated flow" {',
      ...['a1', 'a2', 'a3', 'a4', 'm1', 'm2', 'm3', 'm4', 'b1', 'b2', 'b3'].map(
        (id, i, all) => `  animate zz_${id} --> zz_${all[i + 1] ?? 'b4'}`,
      ),
      '  animate zz_a1 --> zz_b4',
      '}',
    ].join('\n');
    const plus = parse(`${text}\n${extra}\n`);
    expect(plus.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const alone = computeLayout(document);
    const withPart = computeLayout(plus.document);
    for (const id of Object.keys(alone.nodes))
      expect(withPart.nodes[id], id).toEqual(alone.nodes[id]);
    for (const id of Object.keys(alone.groups))
      expect(withPart.groups[id], id).toEqual(alone.groups[id]);
  });

  it('is what puts it there: without the trial the storage stands elsewhere', () => {
    const layout = computeFlowLayout(document, { reach: 0 });
    const cdn = layout.nodes.cdn;
    const s3 = layout.nodes.s3;
    expect(cdn && s3).toBeTruthy();
    if (!cdn || !s3) return;
    expect(Math.abs(s3.x - cdn.x)).toBeGreaterThan(16);
  });
});

describe('comparing two arrangements on their drawn lines', () => {
  const pic = (crossings: number, bends: number, railLen: number, over = 1): Drawn => ({
    lines: {
      crossings,
      sharedCrossings: 0,
      railBends: bends,
      railLen,
      railLeft: 0,
      flowAgainst: 0,
      y1: 0,
    },
    over,
  });

  it('lets a bend more pass for each tenth the lines get shorter by', () => {
    expect(drawnBetter(pic(6, 11, 89), pic(6, 10, 100), 0.1, 0.1)).toBe(true);
    expect(drawnBetter(pic(6, 12, 89), pic(6, 10, 100), 0.1, 0.1)).toBe(false);
  });

  it('lets a picture be larger by as much as its lines are shorter', () => {
    // a tenth larger is not seen; with lines a fifth shorter, three tenths are let pass
    expect(drawnBetter(pic(5, 10, 100, 1.09), pic(6, 10, 100), 0.1, 0.1)).toBe(true);
    expect(drawnBetter(pic(5, 10, 100, 1.25), pic(6, 10, 100), 0.1, 0.1)).toBe(false);
    expect(drawnBetter(pic(5, 10, 80, 1.25), pic(6, 10, 100), 0.1, 0.1)).toBe(true);
    expect(drawnBetter(pic(5, 10, 80, 1.35), pic(6, 10, 100), 0.1, 0.1)).toBe(false);
  });

  it('adds up what a whole picture asks of its reader', () => {
    // a crossing is worth four bends, or ten node pitches of line
    expect(readingCost(pic(5, 13, 100))).toBeLessThan(readingCost(pic(6, 10, 100)));
    expect(readingCost(pic(5, 14, 100))).toBe(readingCost(pic(6, 10, 100)));
    expect(readingCost(pic(5, 10, 111))).toBeGreaterThan(readingCost(pic(6, 10, 100)));
    // a picture a tenth over the screen asks for a little more than half a crossing
    expect(readingCost(pic(5, 10, 100, 1.1))).toBeCloseTo(readingCost(pic(5, 10, 100)) + 0.6);
  });

  it('puts the rules before the lines: groups written `like` first, then the arrows', () => {
    expect(byRules({ unstacked: 0, astray: 3 }, { unstacked: 1, astray: 0 })).toBeLessThan(0);
    expect(byRules({ unstacked: 0, astray: 1 }, { unstacked: 0, astray: 0 })).toBeGreaterThan(0);
    expect(byRules({}, { unstacked: 0, astray: 0 })).toBe(0);
  });
});
