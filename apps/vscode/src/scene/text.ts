import { isWide, type TextStyle, textWidth } from '../model/text';

export { type TextStyle, textWidth };

/** How wide a text is: `textWidth`, an estimate, unless a browser is there to measure it. */
export type TextMeasure = (text: string, fontSize: number, style?: TextStyle) => number;

/** Sizes of the text a node carries. Its labels may take the width of its cell. */
export const NODE_LABEL_SIZE = 14;
export const NODE_SUB_SIZE = 11.5;
export const BADGE_SIZE = 11;
export const BADGE_MAX_WIDTH = 120;

/** Where a node's label is written below its station: its baseline from the top of its cell. */
const NODE_LABEL_OFFSET = 94;
/** A label of two lines starts higher, its lines this far apart. */
const NODE_LABEL_WRAP_OFFSET = 86;
export const NODE_LABEL_WRAP_LINE_HEIGHT = 15;

/** The baselines of a node's label (its first line) and its `sub`, in a cell whose top is `y`. */
export function nodeTextBaselines(y: number, wrapped: boolean): [labelY: number, subY: number] {
  return wrapped
    ? [y + NODE_LABEL_WRAP_OFFSET, y + NODE_LABEL_WRAP_OFFSET + NODE_LABEL_WRAP_LINE_HEIGHT + 14]
    : [y + NODE_LABEL_OFFSET, y + NODE_LABEL_OFFSET + 17];
}

/** Where a line may break: at a space, and before or after a CJK character, a dash or an arrow. */
const isBreakable = (ch: string): boolean =>
  ch === ' ' ||
  ch === '\n' ||
  isWide(ch) ||
  ch === '—' ||
  ch === '→' ||
  ch === '←' ||
  ch === '↔' ||
  ch === '・';

type Script = 'hiragana' | 'katakana' | 'kanji';

/** The script of a Japanese character; undefined for anything else. */
function scriptOf(ch: string): Script | undefined {
  if (ch >= '\u3041' && ch <= '\u309f') return 'hiragana';
  // Katakana and its long vowel mark, but not the middle dot, which separates words.
  if (ch >= '\u30a1' && ch <= '\u30ff' && ch !== '・') return 'katakana';
  if ((ch >= '\u4e00' && ch <= '\u9fff') || (ch >= '\u3400' && ch <= '\u4dbf') || ch === '々') {
    return 'kanji';
  }
  return undefined;
}
/** The particles of one kana that follow a noun in kanji. */
const PARTICLES = new Set([...'をにへがはのとでもやか']);
/** A run of Japanese longer than this, or than a line, may break inside. */
const PHRASE_MAX = 12;

const KINSOKU_OPEN_RE = /^[([{（「『【〈《〔]+$/;
const KINSOKU_OPENERS = '([{（「『【〈《〔';
const KINSOKU_CLOSE_RE =
  /^[)\]}）」』】〉》〕。、，．・：；！？…‥ーぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ]+/;

const isWhitespaceToken = (tok: string): boolean => tok === ' ' || tok === '\n';

/**
 * The text trimmed, with each run of whitespace made one line break where it holds one, and one
 * space where it does not. One pass over the runs: `\s*\n\s*` would try every start of a long run.
 */
const squeezeWhitespace = (text: string): string =>
  text.trim().replace(/\s+/g, (run) => (run.includes('\n') ? '\n' : ' '));

/**
 * Enforces CJK/ASCII kinsoku line-breaking rules in three passes:
 * 1. Detach trailing opening brackets from a word (e.g. `WAF(` before `検証`) so they stay with what follows.
 * 2. Attach leading closing punctuation/small kana to the preceding non-whitespace token.
 * 3. Attach opening brackets forward to the next non-whitespace token.
 */
function coalesceKinsokuTokens(raw: readonly string[]): string[] {
  const splitOpen = raw.flatMap((tok, i) => {
    const next = raw[i + 1];
    if (next !== undefined && !isWhitespaceToken(next) && !KINSOKU_OPEN_RE.test(tok)) {
      // found from the end: a regex for them tries every place a word can be cut
      let cut = tok.length;
      while (cut > 1 && KINSOKU_OPENERS.includes(tok.charAt(cut - 1))) cut--;
      if (cut < tok.length) return [tok.slice(0, cut), tok.slice(cut)];
    }
    return [tok];
  });

  const afterClose: string[] = [];
  for (const tok of splitOpen) {
    const prev = afterClose[afterClose.length - 1];
    if (
      prev !== undefined &&
      !isWhitespaceToken(prev) &&
      !isWhitespaceToken(tok) &&
      KINSOKU_CLOSE_RE.test(tok)
    ) {
      afterClose[afterClose.length - 1] = prev + tok;
    } else {
      afterClose.push(tok);
    }
  }

  const out: string[] = [];
  let pendingOpen = '';
  for (const tok of afterClose) {
    if (KINSOKU_OPEN_RE.test(tok)) {
      pendingOpen += tok;
      continue;
    }
    if (pendingOpen) {
      if (isWhitespaceToken(tok)) out.push(pendingOpen, tok);
      else out.push(pendingOpen + tok);
      pendingOpen = '';
    } else {
      out.push(tok);
    }
  }
  if (pendingOpen) out.push(pendingOpen);
  return out;
}

let graphemes: Intl.Segmenter | undefined;

/**
 * The characters of a text as they are drawn: an emoji with the signs joined to it, a keycap or a
 * flag is one. By code point where the browser cannot tell them (Firefox before 125).
 */
function charactersOf(text: string): string[] {
  if (typeof Intl.Segmenter !== 'function') return [...text];
  graphemes ??= new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  return Array.from(graphemes.segment(text), (s) => s.segment);
}

/**
 * Cuts a text with an ellipsis so that it fits within `maxWidth`, never inside a character as it
 * is drawn. A space before the ellipsis is dropped, except in code, where every column counts.
 */
export function fitText(
  text: string,
  fontSize: number,
  maxWidth: number,
  style: TextStyle = 'normal',
  measure: TextMeasure = textWidth,
): string {
  if (measure(text, fontSize, style) <= maxWidth) return text;
  // The longest start that fits with the ellipsis, found by halving. A character at a time
  // measures the text once per character, and characters of no width (U+200B) let a text that
  // fits run to thousands of them: the page stopped for seconds. Cut by code point, an emoji
  // lost the sign after it, or kept a joiner alone.
  const chars = charactersOf(text);
  let lo = 0;
  let hi = chars.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (measure(`${chars.slice(0, mid).join('')}…`, fontSize, style) > maxWidth) hi = mid;
    else lo = mid;
  }
  const out = chars.slice(0, lo).join('');
  return `${style === 'mono' ? out : out.trimEnd()}…`;
}

/**
 * Wraps text into at most `maxLines` lines that each fit within `maxWidth`.
 * Line breaks in the text are kept; blank lines are dropped to save the limited lines.
 */
export function wrapText(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines = 3,
  style: TextStyle = 'normal',
  measure: TextMeasure = textWidth,
): string[] {
  const clean = squeezeWhitespace(text);
  if (!clean) return [];

  // Japanese has no spaces, but it has phrases: a word in kanji or katakana and the kana after
  // it, as in 注文を, 確定する or サービスへ. A line breaks between phrases, not inside one, so a
  // new piece starts at a kanji that follows kana, and at a change between kanji and katakana.
  const rawTokens: string[] = [];
  let word = '';
  let last: Script | 'other' | undefined;
  let length = 0;
  /** How many hiragana have followed the last kanji; 2 stands for a run that did not follow one. */
  let kanaRun = 0;
  let lastChar = '';
  const flush = () => {
    if (word) rawTokens.push(word);
    word = '';
    length = 0;
  };
  for (const ch of clean) {
    const script = scriptOf(ch);
    if (script) {
      // One kana between two kanji is a particle, as in 注文を確定, or part of a word, as in
      // 引き当て and 書き込み: only a particle ends a phrase.
      const insideWord =
        script === 'kanji' && last === 'hiragana' && kanaRun === 1 && !PARTICLES.has(lastChar);
      const starts =
        last === 'other' ||
        length >= PHRASE_MAX ||
        measure(word + ch, fontSize, style) > maxWidth ||
        (script === 'kanji' && last !== 'kanji' && !insideWord) ||
        (script === 'katakana' && last !== 'katakana');
      if (starts) flush();
      word += ch;
      length++;
      kanaRun =
        script === 'hiragana' ? (last === 'hiragana' ? kanaRun + 1 : last === 'kanji' ? 1 : 2) : 0;
      lastChar = ch;
      last = script;
    } else if (isBreakable(ch)) {
      flush();
      rawTokens.push(ch);
      last = undefined;
    } else {
      if (last !== 'other') flush();
      word += ch;
      last = 'other';
    }
  }
  flush();
  const tokens = coalesceKinsokuTokens(rawTokens);

  const lines: string[] = [];
  let current = '';
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i] ?? '';
    if (!current && tok === ' ') continue;
    if (current && tok !== '\n') {
      // As many of the tokens before the next break as still fit on the line, found by doubling
      // and then halving. A token at a time measures the line once per token, and tokens of no
      // width (U+E0061 breaks around itself) let one line hold thousands of them.
      let limit = 0;
      while (i + limit < tokens.length && tokens[i + limit] !== '\n') limit++;
      const fits = (k: number): boolean =>
        measure(current + tokens.slice(i, i + k).join(''), fontSize, style) <= maxWidth;
      let lo = 0;
      let hi = limit + 1;
      for (let stride = 1; lo < limit; stride *= 2) {
        const k = Math.min(limit, lo + stride);
        if (!fits(k)) {
          hi = k;
          break;
        }
        lo = k;
      }
      while (hi - lo > 1 && hi <= limit) {
        const mid = (lo + hi) >> 1;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      if (lo > 0) {
        current += tokens.slice(i, i + lo).join('');
        i += lo - 1;
        continue;
      }
    }
    const candidate = current + tok;
    if (tok === '\n' || (current && measure(candidate, fontSize, style) > maxWidth)) {
      if (lines.length + 1 >= maxLines) {
        const rest = (current + tokens.slice(i).join('')).trim().replace(/\n/g, ' ');
        lines.push(fitText(rest, fontSize, maxWidth, style, measure));
        return lines;
      }
      lines.push(fitText(current.trimEnd(), fontSize, maxWidth, style, measure));
      current = tok === ' ' || tok === '\n' ? '' : tok;
    } else {
      current = candidate;
    }
  }
  if (current.trim()) {
    lines.push(fitText(current.trim(), fontSize, maxWidth, style, measure));
  }
  return lines;
}

/**
 * Returns true when `text` cannot fit within `maxLines` lines of `maxWidth` without ellipsis
 * truncation (ignoring a literal trailing ellipsis authored in `text`).
 */
export function textTruncated(
  text: string,
  fontSize: number,
  maxWidth: number,
  maxLines: number,
  style: TextStyle = 'normal',
  measure: TextMeasure = textWidth,
): boolean {
  const clean = squeezeWhitespace(text);
  if (!clean) return false;
  if (maxLines <= 1 && !clean.includes('\n')) {
    return fitText(clean, fontSize, maxWidth, style, measure) !== clean;
  }
  if (!clean.includes('\n') && measure(clean, fontSize, style) <= maxWidth) return false;
  return linesCut(clean, wrapText(clean, fontSize, maxWidth, maxLines, style, measure));
}

/**
 * Whether `lines`, which `wrapText` made of `text`, leave some of it out. They hold every
 * character of the text but its whitespace unless they were cut, so the two are compared.
 * Counting ellipses cannot tell: a cut that takes away an ellipsis the text ends with puts one
 * back.
 */
export function linesCut(text: string, lines: readonly string[]): boolean {
  return lines.join('').replace(/\s+/g, '') !== text.replace(/\s+/g, '');
}
