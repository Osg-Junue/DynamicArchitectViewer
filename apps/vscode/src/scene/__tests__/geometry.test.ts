import { describe, expect, it } from 'vitest';
import type { Rect } from '../../layout';
import { expandRect, pointAt, segmentIntersectsRect } from '../geometry';

describe('2D rectangle and segment geometry helpers', () => {
  const box: Rect = { x: 100, y: 200, width: 80, height: 40 };

  it('expands or insets rectangles symmetrically around their center', () => {
    expect(expandRect(box, 14)).toEqual({ x: 86, y: 186, width: 108, height: 68 });
    expect(expandRect(box, 0)).toEqual(box);
    expect(expandRect(box, -10)).toEqual({ x: 110, y: 210, width: 60, height: 20 });
  });

  it('clips segments accurately via Liang–Barsky across crossing, interior, boundary, miss, and degenerate cases', () => {
    // Horizontal, vertical, and diagonal crossings
    expect(segmentIntersectsRect({ x: 50, y: 220 }, { x: 220, y: 220 }, box)).toBe(true);
    expect(segmentIntersectsRect({ x: 140, y: 150 }, { x: 140, y: 260 }, box)).toBe(true);
    expect(segmentIntersectsRect({ x: 80, y: 180 }, { x: 200, y: 260 }, box)).toBe(true);

    // Segment wholly inside or touching an edge/corner
    expect(segmentIntersectsRect({ x: 110, y: 210 }, { x: 170, y: 230 }, box)).toBe(true);
    expect(segmentIntersectsRect({ x: 100, y: 180 }, { x: 100, y: 210 }, box)).toBe(true);
    expect(segmentIntersectsRect({ x: 80, y: 220 }, { x: 120, y: 180 }, box)).toBe(true);

    // Parallel outside, collinear stopping short, and diagonal passing outside corner
    expect(segmentIntersectsRect({ x: 50, y: 190 }, { x: 220, y: 190 }, box)).toBe(false);
    expect(segmentIntersectsRect({ x: 40, y: 220 }, { x: 95, y: 220 }, box)).toBe(false);
    expect(segmentIntersectsRect({ x: 185, y: 220 }, { x: 240, y: 220 }, box)).toBe(false);
    expect(segmentIntersectsRect({ x: 80, y: 210 }, { x: 110, y: 180 }, box)).toBe(false);

    // Zero or negative dimensions never intersect
    expect(
      segmentIntersectsRect(
        { x: 90, y: 200 },
        { x: 110, y: 200 },
        { x: 100, y: 190, width: 0, height: 20 },
      ),
    ).toBe(false);
    expect(
      segmentIntersectsRect(
        { x: 100, y: 190 },
        { x: 100, y: 210 },
        { x: 90, y: 200, width: 20, height: 0 },
      ),
    ).toBe(false);
  });

  it('matches reference Liang–Barsky across axis-aligned, reversed, degenerate, near-axis, and diagonal segments', () => {
    const reference = (
      a: { x: number; y: number },
      b: { x: number; y: number },
      r: Rect,
    ): boolean => {
      if (r.width <= 0 || r.height <= 0) return false;
      let tMin = 0;
      let tMax = 1;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const clip = (p: number, q: number): boolean => {
        if (Math.abs(p) < 1e-9) return q >= 0;
        const t = q / p;
        if (p < 0) {
          if (t > tMax) return false;
          if (t > tMin) tMin = t;
        } else {
          if (t < tMin) return false;
          if (t < tMax) tMax = t;
        }
        return true;
      };
      return (
        clip(-dx, a.x - r.x) &&
        clip(dx, r.x + r.width - a.x) &&
        clip(-dy, a.y - r.y) &&
        clip(dy, r.y + r.height - a.y) &&
        tMin <= tMax
      );
    };

    const xs = [90, 100, 140, 180, 190];
    const ys = [190, 200, 220, 240, 250];
    for (const ax of xs) {
      for (const ay of ys) {
        for (const bx of xs) {
          for (const by of ys) {
            const a = { x: ax, y: ay };
            const b = { x: bx, y: by };
            expect(segmentIntersectsRect(a, b, box)).toBe(reference(a, b, box));
            // Near-axis-aligned within 1e-9 tolerance
            const nearH = { x: bx, y: ay + 1e-12 };
            const nearV = { x: ax + 1e-12, y: by };
            expect(segmentIntersectsRect(a, nearH, box)).toBe(reference(a, nearH, box));
            expect(segmentIntersectsRect(a, nearV, box)).toBe(reference(a, nearV, box));
          }
        }
      }
    }
  });
});

describe('points along a route', () => {
  it('moves at a steady pace round a corner, as along its straight stretches', () => {
    const route = {
      points: [
        { x: 0, y: 0 },
        { x: 40, y: 0 },
        { x: 40, y: 40 },
      ],
    };
    const steps = 400;
    const gaps: number[] = [];
    let previous = pointAt(route, 0);
    for (let i = 1; i <= steps; i++) {
      const point = pointAt(route, i / steps);
      gaps.push(Math.hypot(point.x - previous.x, point.y - previous.y));
      previous = point;
    }
    expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.02);
  });
});
