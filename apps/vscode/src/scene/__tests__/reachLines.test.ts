import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { type Drawn, drawnBetter } from '../../layout/flow/judge';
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
  const pic = (crossings: number, bends: number, railLen: number): Drawn => ({
    lines: {
      crossings,
      sharedCrossings: 0,
      railBends: bends,
      railLen,
      railLeft: 0,
      flowAgainst: 0,
      y1: 0,
    },
    over: 1,
  });

  it('lets a bend more pass for each crossing fewer where asked to', () => {
    // two crossings fewer, two bends more
    expect(drawnBetter(pic(4, 12, 100), pic(6, 10, 100), 0.1, 0.1, 1)).toBe(true);
    expect(drawnBetter(pic(4, 12, 100), pic(6, 10, 100), 0.1, 0.1, 0)).toBe(false);
    // one crossing fewer, two bends more
    expect(drawnBetter(pic(5, 12, 100), pic(6, 10, 100), 0.1, 0.1, 1)).toBe(false);
  });

  it('still lets a bend more pass for each tenth the lines get shorter by', () => {
    expect(drawnBetter(pic(6, 11, 89), pic(6, 10, 100), 0.1, 0.1, 1)).toBe(true);
    expect(drawnBetter(pic(6, 12, 89), pic(6, 10, 100), 0.1, 0.1, 1)).toBe(false);
  });
});
