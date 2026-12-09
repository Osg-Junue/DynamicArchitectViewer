import { describe, expect, it } from 'vitest';
import { isWide, lineAtOffset, normalizeCodeIndent, pushToMap, textWidth } from '../text';
import type { DavLocale } from '../types';

describe('isWide and textWidth', () => {
  it('classifies ASCII/Latin as narrow and CJK/Hangul/full-width/emoji as wide', () => {
    expect(isWide('')).toBe(false);
    expect(isWide('A')).toBe(false);
    expect(isWide('é')).toBe(false);
    expect(isWide('ᄀ')).toBe(true); // U+1100 Hangul Jamo
    expect(isWide('あ')).toBe(true); // Hiragana
    expect(isWide('漢')).toBe(true); // CJK Unified Ideograph
    expect(isWide('한')).toBe(true); // Hangul Syllable
    expect(isWide('Ａ')).toBe(true); // Fullwidth Latin
    expect(isWide('🚀')).toBe(true); // Supplementary plane emoji
  });

  it('gives each character its own width, by the style the text is set in', () => {
    expect(textWidth('', 11)).toBe(0);
    const em = (text: string, style?: 'normal' | 'bold' | 'mono') => textWidth(text, 1, style);
    // As in a proportional font: i is narrow, m is wide, and a capital W wider still.
    expect(em('i')).toBeLessThan(em('a'));
    expect(em('a')).toBeLessThan(em('m'));
    expect(em('m')).toBeLessThan(em('W'));
    expect(em('illicit')).toBeLessThan(em('mammoth') * 0.6);
    // Bold is wider than normal, and code gives every character the same.
    expect(em('Order API', 'bold')).toBeGreaterThan(em('Order API'));
    expect(em('iW', 'mono')).toBeCloseTo(2 * 0.605, 6);
    // A letter outside ASCII counts as a broad small letter.
    expect(em('é')).toBeCloseTo(0.6, 6);
    expect(em('é', 'bold')).toBeCloseTo(0.65, 6);
  });

  it('takes Latin text to be a little wider than Segoe UI draws it, and no more', () => {
    // Widths measured in a browser, in em: [text, normal, bold].
    const measured: Array<[string, number, number]> = [
      ['The extension host passes the .dav source', 18.42, 19.57],
      ['POST /orders', 5.85, 6.25],
      ['DOWN', 3.11, 3.29],
      ['illicit little fit', 5.38, 6.07],
      ['0123456789', 5.39, 5.75],
    ];
    for (const [text, normal, bold] of measured) {
      for (const [style, real] of [
        ['normal', normal],
        ['bold', bold],
      ] as const) {
        const ratio = textWidth(text, 1, style) / real;
        expect(ratio, `${text} in ${style}`).toBeGreaterThan(1.1);
        expect(ratio, `${text} in ${style}`).toBeLessThan(1.16);
      }
    }
  });

  it('takes a CJK character, and the signs set like one, to be one em in every style', () => {
    for (const style of ['normal', 'bold', 'mono'] as const) {
      expect(textWidth('日本語', 10, style)).toBeCloseTo(30, 6);
      for (const sign of ['—', '…', '→', '●', '①', '¥', '、']) {
        expect(textWidth(sign, 10, style)).toBeCloseTo(10, 6);
      }
      // An emoji is wider than its em.
      expect(textWidth('🚀', 10, style)).toBeCloseTo(14, 6);
    }
  });

  it('takes an emoji sequence for one emoji, and a character of no width for none', () => {
    // Chromium draws each of these 1.37 em wide in Segoe UI Emoji, as one emoji. They counted
    // as 2, 3.8, 8.6 and 2.8 em.
    for (const emoji of ['⚠️', '👨‍💻', '👩‍👩‍👧‍👦', '👍🏽']) {
      expect(textWidth(emoji, 10), emoji).toBeCloseTo(14, 6);
    }
    // Text presentation (VS15) leaves a sign one em wide.
    expect(textWidth('⚠︎', 10)).toBeCloseTo(10, 6);
    // A zero-width space, a word joiner, a byte order mark, marks of direction.
    for (const none of ['​', '⁠', '﻿', '‎', '‪']) {
      expect(textWidth(`a${none}b`, 10, 'bold')).toBe(textWidth('ab', 10, 'bold'));
    }
  });

  it('takes a keycap, and a sign joined to an emoji, for one emoji', () => {
    // Drawn 1.37 em wide in Chromium; they counted as 2.4 em (the keycap) and 2.8 em (a sign
    // after a joiner, then a VS16), so a label of six was cut where it fitted.
    for (const emoji of ['1️⃣', '#️⃣', '🏃‍♂️', '🏳️‍⚧️', '🙂‍↔️', '👩‍⚕️']) {
      expect(textWidth(emoji, 10), emoji).toBeCloseTo(14, 6);
    }
    // A VS16 after nothing draws nothing.
    expect(textWidth('\u{fe0f}', 10)).toBe(0);
  });

  it('takes a character of CJK Extension B and later to be a CJK character, not an emoji', () => {
    // 𠮷 (U+20BB7) is drawn one em wide, as 吉 is; it counted as an emoji, 1.4 em.
    expect(textWidth('𠮷野家', 10)).toBeCloseTo(30, 6);
    expect(textWidth('𪚲', 10, 'bold')).toBeCloseTo(10, 6);
  });

  it('never takes a text narrower than Chromium draws it, in the font of the diagrams', () => {
    // Measured in Chromium on Windows (getComputedTextLength, the font stack of scene.css), in
    // em: 16 px regular and 14 px semibold. Left out: two emoji joined that no font draws as
    // one (U+1F600 U+200D U+1F600), drawn side by side and counted as one emoji.
    const measured: Record<'normal' | 'bold', Array<[string, number]>> = {
      normal: [
        ['👨\u{200d}💻', 1.375],
        ['👩\u{200d}👩\u{200d}👧\u{200d}👦', 1.25],
        ['🏳\u{fe0f}\u{200d}🌈', 1.375],
        ['🏳\u{fe0f}\u{200d}⚧\u{fe0f}', 1.375],
        ['❤\u{fe0f}\u{200d}🔥', 1.375],
        ['❤\u{fe0f}\u{200d}🩹', 1.375],
        ['🧑\u{200d}🤝\u{200d}🧑', 1.375],
        ['👁\u{fe0f}\u{200d}🗨\u{fe0f}', 1.375],
        ['🐦\u{200d}🔥', 1.375],
        ['🍋\u{200d}🟩', 1.375],
        ['🙂\u{200d}↔\u{fe0f}', 1.375],
        ['🧑\u{200d}🧑\u{200d}🧒', 1.25],
        ['⛓\u{fe0f}\u{200d}💥', 1.375],
        ['🍄\u{200d}🟫', 1.375],
        ['🧑\u{200d}🩰', 1.375],
        ['🫨', 1.375],
        ['a\u{200d}😀', 1.881],
        ['A\u{200d}🔥B', 2.594],
        ['🇯🇵', 0.762],
        ['🇺🇸', 0.956],
        ['🏴\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}', 1.375],
        ['1\u{fe0f}⃣', 1.375],
        ['#\u{fe0f}⃣', 1.375],
        ['*\u{fe0f}⃣', 1.375],
        ['👍🏽', 1.375],
        ['🧑🏿\u{200d}💻', 1.375],
        ['🏽', 1],
        ['👋🏻', 1.375],
        ['⚠\u{fe0f}', 1.375],
        ['©\u{fe0f}', 1.375],
        ['®\u{fe0f}', 1.375],
        ['™\u{fe0f}', 1.375],
        ['‼\u{fe0f}', 1.375],
        ['↔\u{fe0f}', 1.375],
        ['▶\u{fe0f}', 1.375],
        ['☺\u{fe0f}', 1.375],
        ['✈\u{fe0f}', 1.375],
        ['❤\u{fe0f}', 1.375],
        ['☁\u{fe0f}', 1.375],
        ['⚠\u{fe0e}', 1],
        ['❤', 0.969],
        ['©', 0.894],
        ['⌚', 1.375],
        ['☕', 1.375],
        ['⚡', 1.375],
        ['🀄', 1.375],
        ['🃏', 1.375],
        ['🅰', 1],
        ['🆗', 1],
        ['🈁', 1],
        ['𠮷', 1],
        ['𩸽', 1],
        ['𪚲', 1],
        ['𫝆', 1],
        ['𬺰', 1],
        ['𮯠', 1],
        ['𰀀', 1],
        ['𱍐', 1],
        ['𠮷野家', 3],
        ['\u{f0000}', 0.644],
        ['e\u{301}', 0.525],
        ['n\u{303}a\u{301}', 1.075],
        ['क्षि', 0.975],
        ['กำ', 1.081],
        ['مرحبا', 2.175],
        ['שָׁלוֹם', 2.3],
        ['a\u{200b}b', 1.094],
        ['a\u{200d}b', 1.094],
        ['a\u{200c}b', 1.094],
        ['a\u{200f}b', 1.094],
        ['\u{2066}ab\u{2069}', 1.094],
        ['\u{feff}ab', 1.094],
        ['a\u{2060}b', 1.094],
        ['a\u{fe0f}b', 1.094],
        ['Users 👥', 4.056],
        ['API ⚡', 3.119],
        ['Deploy 🚀 (prod)', 7.756],
        ['Dev 👨\u{200d}💻 team', 5.856],
        ['⚠\u{fe0f} Alerts', 4.169],
        ['©\u{fe0f} Legal', 3.981],
        ['Payments 💳🔒', 7.25],
        ['Ops 👩🏽\u{200d}🔧', 3.413],
        ['🇯🇵 Tokyo', 3.612],
        ['吉野家 𠮷', 4.275],
      ],
      bold: [
        ['👨\u{200d}💻', 1.371],
        ['👩\u{200d}👩\u{200d}👧\u{200d}👦', 1.25],
        ['🏳\u{fe0f}\u{200d}🌈', 1.371],
        ['🏳\u{fe0f}\u{200d}⚧\u{fe0f}', 1.371],
        ['❤\u{fe0f}\u{200d}🔥', 1.371],
        ['❤\u{fe0f}\u{200d}🩹', 1.371],
        ['🧑\u{200d}🤝\u{200d}🧑', 1.371],
        ['👁\u{fe0f}\u{200d}🗨\u{fe0f}', 1.371],
        ['🐦\u{200d}🔥', 1.371],
        ['🍋\u{200d}🟩', 1.371],
        ['🙂\u{200d}↔\u{fe0f}', 1.371],
        ['🧑\u{200d}🧑\u{200d}🧒', 1.25],
        ['⛓\u{fe0f}\u{200d}💥', 1.371],
        ['🍄\u{200d}🟫', 1.371],
        ['🧑\u{200d}🩰', 1.371],
        ['🫨', 1.371],
        ['a\u{200d}😀', 1.893],
        ['A\u{200d}🔥B', 2.65],
        ['🇯🇵', 0.757],
        ['🇺🇸', 0.957],
        ['🀄', 1.377],
        ['🃏', 1.377],
        ['🅰', 1],
        ['🆗', 1],
        ['🈁', 1],
        ['🏴\u{e0067}\u{e0062}\u{e0065}\u{e006e}\u{e0067}\u{e007f}', 1.371],
        ['1\u{fe0f}⃣', 1.371],
        ['#\u{fe0f}⃣', 1.371],
        ['*\u{fe0f}⃣', 1.371],
        ['👍🏽', 1.371],
        ['🧑🏿\u{200d}💻', 1.371],
        ['🏽', 1],
        ['👋🏻', 1.371],
        ['⚠\u{fe0f}', 1.371],
        ['©\u{fe0f}', 1.371],
        ['®\u{fe0f}', 1.371],
        ['™\u{fe0f}', 1.371],
        ['‼\u{fe0f}', 1.371],
        ['↔\u{fe0f}', 1.371],
        ['▶\u{fe0f}', 1.371],
        ['☺\u{fe0f}', 1.371],
        ['✈\u{fe0f}', 1.371],
        ['❤\u{fe0f}', 1.371],
        ['☁\u{fe0f}', 1.371],
        ['⚠\u{fe0e}', 1],
        ['❤', 0.971],
        ['©', 0.886],
        ['⌚', 1.371],
        ['☕', 1.371],
        ['⚡', 1.371],
        ['𠮷', 1],
        ['𩸽', 1],
        ['𪚲', 1],
        ['𫝆', 1],
        ['𬺰', 1.021],
        ['𮯠', 1.021],
        ['𰀀', 1],
        ['𱍐', 1],
        ['𠮷野家', 3],
        ['\u{f0000}', 0.643],
        ['e\u{301}', 0.529],
        ['n\u{303}a\u{301}', 1.107],
        ['क्षि', 1.121],
        ['กำ', 1.214],
        ['مرحبا', 2.171],
        ['שָׁלוֹם', 2.329],
        ['a\u{200b}b', 1.129],
        ['a\u{200d}b', 1.129],
        ['a\u{200c}b', 1.129],
        ['a\u{200f}b', 1.129],
        ['\u{2066}ab\u{2069}', 1.129],
        ['\u{feff}ab', 1.129],
        ['a\u{2060}b', 1.129],
        ['a\u{fe0f}b', 1.129],
        ['Users 👥', 4.121],
        ['API ⚡', 3.193],
        ['Deploy 🚀 (prod)', 7.971],
        ['Dev 👨\u{200d}💻 team', 5.971],
        ['⚠\u{fe0f} Alerts', 4.307],
        ['©\u{fe0f} Legal', 4.057],
        ['Payments 💳🔒', 7.4],
        ['Ops 👩🏽\u{200d}🔧', 3.436],
        ['🇯🇵 Tokyo', 3.707],
        ['吉野家 𠮷', 4.279],
      ],
    };
    for (const style of ['normal', 'bold'] as const) {
      for (const [text, em] of measured[style]) {
        expect(textWidth(text, 1, style), `${text} in ${style}`).toBeGreaterThanOrEqual(em - 0.004);
      }
    }
  });

  it('does not take a text all in capitals to be as narrow as the same in small letters', () => {
    // In Segoe UI Bold, DOWN is 3.29 em wide: a flat 0.58 em a letter gave 2.32.
    expect(textWidth('DOWN', 1, 'bold')).toBeGreaterThan(3.29);
    expect(textWidth('DOWN', 1, 'bold')).toBeGreaterThan(textWidth('down', 1, 'bold') * 1.15);
  });
});

describe('normalizeCodeIndent', () => {
  it('trims single-line input and normalizes tabs in default fence mode', () => {
    expect(normalizeCodeIndent('  SELECT 1;  ')).toBe('SELECT 1;');
    expect(normalizeCodeIndent('\tconst x = 1;\t')).toBe('const x = 1;');
    expect(normalizeCodeIndent('   \t  ')).toBe('');
  });

  it('drops at most one leading and one trailing blank line in default fence mode', () => {
    const raw = '\n\n    const a = 1;   \n      \n      return a;\n\n';
    expect(normalizeCodeIndent(raw)).toBe('\nconst a = 1;\n\n  return a;\n');
  });

  it('normalizes CRLF, CR, and tabs while stripping common indentation', () => {
    const raw = '\r\n\t\tif (ok) {\r\n\t\t\tcommit();\t \r\t\t}\r\n';
    expect(normalizeCodeIndent(raw)).toBe('if (ok) {\n  commit();\n}');
  });

  it('returns empty string for blank multi-line fences and preserves zero-indent blocks', () => {
    expect(normalizeCodeIndent('\n   \n')).toBe('');
    expect(normalizeCodeIndent('\nalpha\n  beta\n')).toBe('alpha\n  beta');
  });

  it('counts whitespace as the language does, and indentation in spaces', () => {
    // One line loses its spaces at the start, but keeps other whitespace there.
    expect(normalizeCodeIndent('\u3000x\u3000')).toBe('\u3000x');
    expect(normalizeCodeIndent('x\u0085')).toBe('x');
    expect(normalizeCodeIndent('x\ufeff')).toBe('x\ufeff');
    expect(normalizeCodeIndent('\n\u00a0\n  a\n   b\n', { stripAllOuterBlankLines: true })).toBe(
      'a\n b',
    );
  });

  it('strips all leading and trailing blank lines when stripAllOuterBlankLines is true', () => {
    const raw = '\n\r\n   \n    SELECT id, amount  \n  \t \n      FROM orders;\t\n\n   \n';
    expect(normalizeCodeIndent(raw, { stripAllOuterBlankLines: true })).toBe(
      'SELECT id, amount\n\n  FROM orders;',
    );
  });

  it('handles single-line and all-whitespace inputs when stripAllOuterBlankLines is true', () => {
    expect(normalizeCodeIndent('    POST /v1/orders   ', { stripAllOuterBlankLines: true })).toBe(
      'POST /v1/orders',
    );
    expect(normalizeCodeIndent('   ', { stripAllOuterBlankLines: true })).toBe('');
    expect(normalizeCodeIndent('\n  \t\r\n   \n', { stripAllOuterBlankLines: true })).toBe('');
  });
});

describe('lineAtOffset', () => {
  it('returns 1-based line numbers and clamps out-of-range offsets', () => {
    const text = 'dav 1\nnode a\nnode b';
    expect(lineAtOffset(text, -10)).toBe(1);
    expect(lineAtOffset(text, 0)).toBe(1);
    expect(lineAtOffset(text, 5)).toBe(1); // at first '\n'
    expect(lineAtOffset(text, 6)).toBe(2); // right after first '\n'
    expect(lineAtOffset(text, 12)).toBe(2); // at second '\n'
    expect(lineAtOffset(text, 13)).toBe(3); // 'n' of 'node b'
    expect(lineAtOffset(text, 999)).toBe(3);
    expect(lineAtOffset(text, Number.POSITIVE_INFINITY)).toBe(3);
    expect(lineAtOffset(text, Number.NEGATIVE_INFINITY)).toBe(1);
    expect(lineAtOffset(text, Number.NaN)).toBe(1);
    expect(lineAtOffset('', 0)).toBe(1);
    expect(lineAtOffset('', 5)).toBe(1);
  });
});

describe('pushToMap and DavLocale', () => {
  it('appends to existing buckets in place without reallocating', () => {
    const map = new Map<DavLocale, number[]>();
    pushToMap(map, 'ja', 1);
    const jaBucket = map.get('ja');
    expect(jaBucket).toEqual([1]);

    pushToMap(map, 'ja', 2);
    pushToMap(map, 'en', 10);

    expect(map.get('ja')).toBe(jaBucket);
    expect(map.get('ja')).toEqual([1, 2]);
    expect(map.get('en')).toEqual([10]);
  });
});
