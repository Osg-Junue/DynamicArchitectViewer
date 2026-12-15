import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserTextMeasure } from '../measure';

interface FakeCanvasEnv {
  fonts: { sans: string; mono: string };
  fontAssignments: string[];
  measureCalls: Array<{ text: string; font: string }>;
  canvasCount: number;
  getComputedStyleCalls: number;
  setContextAvailable: (available: boolean) => void;
  restore: () => void;
}

function installFakeCanvasEnv(sans: string, mono: string): FakeCanvasEnv {
  const savedDocument = (globalThis as Record<string, unknown>).document;
  const savedGetComputedStyle = (globalThis as Record<string, unknown>).getComputedStyle;
  const fonts = { sans, mono };
  const fontAssignments: string[] = [];
  const measureCalls: Array<{ text: string; font: string }> = [];
  let contextAvailable = true;

  const env: FakeCanvasEnv = {
    fonts,
    fontAssignments,
    measureCalls,
    canvasCount: 0,
    getComputedStyleCalls: 0,
    setContextAvailable: (available: boolean) => {
      contextAvailable = available;
    },
    restore: () => {
      if (savedDocument === undefined) delete (globalThis as Record<string, unknown>).document;
      else (globalThis as Record<string, unknown>).document = savedDocument;
      if (savedGetComputedStyle === undefined) {
        delete (globalThis as Record<string, unknown>).getComputedStyle;
      } else {
        (globalThis as Record<string, unknown>).getComputedStyle = savedGetComputedStyle;
      }
    },
  };

  const rootEl = {};
  (globalThis as Record<string, unknown>).document = {
    documentElement: rootEl,
    createElement: (tag: string) => {
      if (tag !== 'canvas') throw new Error(`unexpected tag ${tag}`);
      env.canvasCount++;
      let currentFont = '';
      const ctx = {
        get font() {
          return currentFont;
        },
        set font(value: string) {
          currentFont = value;
          fontAssignments.push(value);
        },
        measureText: (text: string) => {
          measureCalls.push({ text, font: currentFont });
          const factor = currentFont.includes('700 ')
            ? 60
            : currentFont.includes(fonts.mono)
              ? 55
              : 50;
          return { width: text.length * factor };
        },
      };
      return {
        getContext: (kind: string) => (kind === '2d' && contextAvailable ? ctx : null),
      };
    },
  };

  (globalThis as Record<string, unknown>).getComputedStyle = vi.fn(() => {
    env.getComputedStyleCalls++;
    return {
      getPropertyValue: (name: string) => {
        if (name === '--dav-font') return fonts.sans;
        if (name === '--dav-mono') return fonts.mono;
        return '';
      },
    };
  });

  return env;
}

describe('browserTextMeasure', () => {
  let env: FakeCanvasEnv | null = null;

  afterEach(() => {
    env?.restore();
    env = null;
  });

  it('avoids redundant context.font assignments across consecutive same-style misses and switches on style change', () => {
    env = installFakeCanvasEnv('TestSansA, sans-serif', 'TestMonoA, monospace');
    const measure = browserTextMeasure();
    expect(measure).not.toBeNull();
    if (!measure) return;

    const alpha14 = measure('alpha', 14);
    const beta16 = measure('beta', 16, 'normal');
    expect(env.fontAssignments).toEqual(['400 100px TestSansA, sans-serif']);
    expect(env.measureCalls.map((c) => c.text)).toEqual(['alpha', 'beta']);
    expect(alpha14).toBeCloseTo(5 * 0.5 * 14 * 1.02, 6);
    expect(beta16).toBeCloseTo(4 * 0.5 * 16 * 1.02, 6);

    // Switching to bold reassigns font once across consecutive bold misses.
    measure('gamma', 14, 'bold');
    measure('delta', 14, 'bold');
    expect(env.fontAssignments).toEqual([
      '400 100px TestSansA, sans-serif',
      '700 100px TestSansA, sans-serif',
    ]);

    // Cache hit for a different style does not reassign context.font or call measureText.
    const alpha20 = measure('alpha', 20, 'normal');
    expect(alpha20).toBeCloseTo(5 * 0.5 * 20 * 1.02, 6);
    expect(env.fontAssignments).toHaveLength(2);
    expect(env.measureCalls).toHaveLength(4);

    // Switching to mono and back to normal updates context.font each time.
    measure('code()', 12, 'mono');
    measure('epsilon', 14, 'normal');
    expect(env.fontAssignments).toEqual([
      '400 100px TestSansA, sans-serif',
      '700 100px TestSansA, sans-serif',
      '400 100px TestMonoA, monospace',
      '400 100px TestSansA, sans-serif',
    ]);
  });

  it('reuses cached measurements for unchanged CSS fonts and invalidates when --dav-font or --dav-mono changes', () => {
    env = installFakeCanvasEnv('ReuseSans', 'ReuseMono');

    const first = browserTextMeasure();
    expect(first).not.toBeNull();
    if (!first) return;
    const width1 = first('Gateway', 15, 'normal');
    expect(env.canvasCount).toBe(1);
    expect(env.measureCalls).toHaveLength(1);

    // Repeated call with identical CSS fonts still checks getComputedStyle and reuses cache.
    const second = browserTextMeasure();
    expect(second).toBe(first);
    expect(env.getComputedStyleCalls).toBe(2);
    expect(env.canvasCount).toBe(1);
    expect(second?.('Gateway', 15, 'normal')).toBe(width1);
    expect(env.measureCalls).toHaveLength(1);

    // Changing --dav-font invalidates the cache immediately.
    env.fonts.sans = 'ChangedSans';
    const third = browserTextMeasure();
    expect(third).not.toBeNull();
    expect(third).not.toBe(first);
    expect(env.canvasCount).toBe(2);
    third?.('Gateway', 15, 'normal');
    expect(env.measureCalls.at(-1)).toEqual({ text: 'Gateway', font: '400 100px ChangedSans' });

    // Changing --dav-mono invalidates the cache immediately as well.
    env.fonts.mono = 'ChangedMono';
    const fourth = browserTextMeasure();
    expect(fourth).not.toBeNull();
    expect(fourth).not.toBe(third);
    expect(env.canvasCount).toBe(3);
    fourth?.('SELECT 1', 12, 'mono');
    expect(env.measureCalls.at(-1)).toEqual({ text: 'SELECT 1', font: '400 100px ChangedMono' });
  });

  it('returns null when CSS fonts are missing or canvas 2D context is unavailable', () => {
    env = installFakeCanvasEnv('NullableSans', 'NullableMono');
    expect(browserTextMeasure()).not.toBeNull();

    env.fonts.sans = '   ';
    expect(browserTextMeasure()).toBeNull();

    env.fonts.sans = 'FreshSansNoCanvas';
    env.setContextAvailable(false);
    expect(browserTextMeasure()).toBeNull();
  });

  it('bounds the per-font cache at 4000 entries', () => {
    env = installFakeCanvasEnv('BoundedSans', 'BoundedMono');
    const measure = browserTextMeasure();
    expect(measure).not.toBeNull();
    if (!measure) return;

    for (let i = 0; i < 4000; i++) {
      measure(`item-${i}`, 12, 'normal');
    }
    expect(env.measureCalls).toHaveLength(4000);

    // Cache hit before exceeding limit.
    measure('item-0', 12, 'normal');
    expect(env.measureCalls).toHaveLength(4000);

    // 4001st distinct entry clears the map, so item-0 is measured again afterward.
    measure('item-4000', 12, 'normal');
    measure('item-0', 12, 'normal');
    expect(env.measureCalls).toHaveLength(4002);
  });
});
