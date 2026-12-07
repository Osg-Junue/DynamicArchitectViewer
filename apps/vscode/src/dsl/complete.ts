import { ICON_META } from '../model/icons';
import {
  BORDER_STYLES,
  COLOR_NAMES,
  COLOR_RESET,
  type DavGroup,
  ICON_NAMES,
  MOUNT_MODES,
} from '../model/types';
import { parse } from './analyze';
import type { Locale } from './diagnostics';
import { judgeLikes, type WrittenLike } from './likeRules';
import { ARROW_TOKENS, ATTRIBUTE_SCHEMA, type AttrOwner } from './schema';

export type CompletionItemKind = 'keyword' | 'property' | 'constant' | 'variable' | 'class';

export interface DslCompletionItem {
  label: string;
  kind: CompletionItemKind;
  detail?: string;
  insertText?: string;
}

export interface DslCompletionList {
  from: number;
  to: number;
  items: DslCompletionItem[];
}

interface LocalizedItem extends Omit<DslCompletionItem, 'detail'> {
  detail: readonly [ja: string, en: string];
}

const STATEMENT_KEYWORDS: readonly LocalizedItem[] = [
  {
    label: 'node',
    kind: 'keyword',
    detail: ['ノード定義 (node <id> "Label")', 'Node definition (node <id> "Label")'],
  },
  {
    label: 'group',
    kind: 'keyword',
    detail: [
      'グループ定義 (group <id> "Label" { ... })',
      'Group definition (group <id> "Label" { ... })',
    ],
  },
  {
    label: 'step',
    kind: 'keyword',
    detail: ['ステップ定義 (step "Title" { ... })', 'Step definition (step "Title" { ... })'],
  },
  {
    label: 'title',
    kind: 'keyword',
    detail: ['図タイトル (title "Title")', 'Diagram title (title "Title")'],
  },
  {
    label: 'desc',
    kind: 'keyword',
    detail: ['ステップ説明文 (desc "...")', 'Step description (desc "...")'],
  },
  {
    label: 'focus',
    kind: 'keyword',
    detail: ['フォーカス対象ID (focus id1, id2)', 'IDs to focus on (focus id1, id2)'],
  },
  {
    label: 'state',
    kind: 'keyword',
    detail: ['ステップ状態変更 (state <id> [...])', 'State change in a step (state <id> [...])'],
  },
  {
    label: 'animate',
    kind: 'keyword',
    detail: ['パケットアニメーション (animate a --> b)', 'Packet animation (animate a --> b)'],
  },
  {
    label: 'static',
    kind: 'keyword',
    detail: ['静的接続 (static a ..> b)', 'Static connection (static a ..> b)'],
  },
];

/** The statements each block holds, as the grammar has them; the body of `animate` has its own. */
const STATEMENTS_IN: Readonly<Record<Exclude<EnclosingBlock, 'animate'>, ReadonlySet<string>>> = {
  top: new Set(['title', 'group', 'node', 'step']),
  group: new Set(['group', 'node']),
  step: new Set(['desc', 'focus', 'state', 'animate', 'static']),
};

/** `like`, a word of the language only after the identifier of a group. */
const LIKE_KEYWORD: LocalizedItem = {
  label: 'like',
  kind: 'keyword',
  insertText: 'like ',
  detail: [
    '別のグループと同じ並びで描く (group b like a "Label" { ... })',
    'Drawn as another group is (group b like a "Label" { ... })',
  ],
};

const ANIMATE_BODY_KEYWORDS: readonly LocalizedItem[] = [
  {
    label: 'code',
    kind: 'keyword',
    detail: [
      'コード・ペイロード表示 (code <lang> ``` ... ```)',
      'Code or payload block (code <lang> ``` ... ```)',
    ],
  },
  {
    label: 'desc',
    kind: 'keyword',
    detail: ['アニメーションの説明文 (desc "...")', 'Animation description (desc "...")'],
  },
];

const ATTRIBUTE_KEYS: readonly LocalizedItem[] = [
  { label: 'icon', kind: 'property', insertText: 'icon: ', detail: ['アイコン種別', 'Icon type'] },
  { label: 'sub', kind: 'property', insertText: 'sub: ""', detail: ['サブラベル', 'Sub-label'] },
  {
    label: 'badge',
    kind: 'property',
    insertText: 'badge: ""',
    detail: ['バッジ表示', 'Badge text'],
  },
  { label: 'color', kind: 'property', insertText: 'color: ', detail: ['色の名前', 'Color name'] },
  {
    label: 'border',
    kind: 'property',
    insertText: 'border: ',
    detail: ['枠線の種類 (solid | dashed)', 'Border style (solid | dashed)'],
  },
  {
    label: 'mount',
    kind: 'property',
    insertText: 'mount: border',
    detail: ['親グループ枠線上に配置', 'Mount node on parent group border'],
  },
  {
    label: 'visible',
    kind: 'property',
    insertText: 'visible: true',
    detail: ['表示・非表示', 'Shown or hidden'],
  },
  {
    label: 'parallel',
    kind: 'property',
    insertText: 'parallel: true',
    detail: ['直前のアニメーションと同時に再生', 'Play in parallel with previous animation'],
  },
  {
    label: 'desc',
    kind: 'property',
    insertText: 'desc: ""',
    detail: ['アニメーションの説明文', 'Animation step description'],
  },
  {
    label: 'code',
    kind: 'property',
    insertText: 'code: ""',
    detail: ['アニメーションのコード片', 'Animation code snippet'],
  },
];

const COLOR_DETAIL = ['テーマに合わせて変わる色', 'Color (adapts to the theme)'] as const;
const COLOR_RESET_DETAIL = [
  '宣言した色をこのステップだけ消す（既定の色）',
  'Clear declared color for this step (default)',
] as const;

const pick = (text: readonly [ja: string, en: string], locale: Locale): string =>
  text[locale === 'ja' ? 0 : 1];

const localized = (items: readonly LocalizedItem[], locale: Locale): DslCompletionItem[] =>
  items.map((item) => ({ ...item, detail: pick(item.detail, locale) }));

const BOOL_COMPLETIONS: readonly DslCompletionItem[] = [
  { label: 'true', kind: 'keyword' },
  { label: 'false', kind: 'keyword' },
];

const ARROW_PATTERN = ARROW_TOKENS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const AFTER_ARROW_RE = new RegExp(`(?:${ARROW_PATTERN})\\s*\\w*$`);
const CONNECTION_STMT_RE = new RegExp(`${ARROW_PATTERN}|^\\s*(?:animate|static)\\b`);

const STATEMENT_OWNER: Readonly<Record<string, AttrOwner>> = {
  node: 'node',
  group: 'group',
  state: 'state',
  animate: 'animate',
  static: 'static',
};

/** The statement kind owning an attribute block, from the line text before its `[`. */
function attributeOwner(statementHead: string): AttrOwner | null {
  const keyword = /^\s*(node|group|state|animate|static)\b/.exec(statementHead)?.[1];
  return keyword ? (STATEMENT_OWNER[keyword] ?? null) : null;
}

/**
 * How long the name that ends `text` is: what `/[A-Za-z_][A-Za-z0-9_]*$/` matches, found from the
 * end, since that regex tries every start of a long word that something else follows.
 */
function trailingWordLength(text: string): number {
  let start = text.length;
  while (start > 0 && /\w/.test(text.charAt(start - 1))) start--;
  // a name starts with a letter or `_`
  while (start < text.length && /\d/.test(text.charAt(start))) start++;
  return text.length - start;
}

/**
 * The groups that the group `selfId`, declared on the line that starts at `lineStart`, can be
 * written `like`: with each of them the checker keeps that like and every like it kept before
 * (`likeRules.ts`). `text` is the document without the clause.
 */
function likeTargets(text: string, selfId: string, lineStart: number): DavGroup[] {
  const { document, diagnostics, sourceMap } = parse(text);
  const startOf = (id: string): number =>
    id === selfId ? lineStart : (sourceMap.elements.get(id)?.from ?? Number.POSITIVE_INFINITY);
  const parentOf = new Map(document.groups.map((g) => [g.id, g.parentId]));
  if (!parentOf.has(selfId)) {
    // A declaration that is not read as a group yet lies in the innermost group around its line.
    let around: { id: string; from: number } | undefined;
    for (const el of sourceMap.elements.values()) {
      if (el.kind !== 'group' || el.from >= lineStart || el.to < lineStart) continue;
      if (!around || el.from > around.from) around = el;
    }
    parentOf.set(selfId, around?.id);
  }
  // Every like of the document, kept or refused, in the order written.
  const refused = new Map<string, string>();
  for (const d of diagnostics) {
    if (d.code === 'invalid-like' && d.args.id && d.args.target)
      refused.set(d.args.id, d.args.target);
  }
  const written: WrittenLike[] = [];
  for (const g of document.groups) {
    const target = g.like ?? refused.get(g.id);
    if (g.id !== selfId && target !== undefined) written.push({ id: g.id, target });
  }
  written.sort((a, b) => startOf(a.id) - startOf(b.id));
  const before = written.filter((like) => startOf(like.id) < lineStart);
  const after = written.slice(before.length);
  return document.groups.filter((g) => {
    if (g.id === selfId) return false;
    const likes = [...before, { id: selfId, target: g.id }, ...after];
    return judgeLikes(parentOf, likes).every(
      (refusal, at) => refusal === undefined || refused.has(likes[at]?.id ?? ''),
    );
  });
}

/**
 * Computes context-aware completions at character offset `pos` in a `.dav` document.
 * Pure and editor-agnostic (used by the VS Code CompletionItemProvider and unit tests).
 */
export function computeCompletions(
  text: string,
  pos: number,
  explicit = false,
  locale: Locale = 'en',
): DslCompletionList | null {
  const ctx = scanContext(text, pos);
  if (ctx.inString || ctx.inComment || ctx.inCodeFence) return null;

  const lineStart = text.lastIndexOf('\n', Math.max(0, pos - 1)) + 1;
  const beforeOnLine = text.slice(lineStart, pos);

  const wordLength = trailingWordLength(beforeOnLine);
  const from = pos - wordLength;

  // 1. Inside an attribute block, which may span lines.
  const open = ctx.openBracket;
  if (open >= 0) {
    // What is written in the block so far, with its strings emptied and its comments left out.
    const inside = text
      .slice(open + 1, pos)
      .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
      .replace(/\/\/[^\n]*/g, '');
    const headBeforeBracket = text.slice(text.lastIndexOf('\n', open) + 1, open);
    const owner = attributeOwner(headBeforeBracket);
    const value = /\b(icon|color|border|mount|visible|parallel)\s*:\s*([A-Za-z0-9_]*)$/.exec(
      inside,
    );
    if (value) {
      const key = value[1];
      const valFrom = pos - (value[2]?.length ?? 0);
      if (key === 'icon') {
        const items = ICON_NAMES.map(
          (name): DslCompletionItem => ({
            label: name,
            kind: 'constant',
            detail: pick(ICON_META[name].description, locale),
          }),
        );
        return { from: valFrom, to: pos, items };
      }
      if (key === 'color') {
        const items = COLOR_NAMES.map(
          (name): DslCompletionItem => ({
            label: name,
            kind: 'constant',
            detail: pick(COLOR_DETAIL, locale),
          }),
        );
        if (owner === 'state') {
          items.push({
            label: COLOR_RESET,
            kind: 'constant',
            detail: pick(COLOR_RESET_DETAIL, locale),
          });
        }
        return { from: valFrom, to: pos, items };
      }
      if (key === 'border') {
        return {
          from: valFrom,
          to: pos,
          items: BORDER_STYLES.map((style) => ({ label: style, kind: 'constant' })),
        };
      }
      if (key === 'mount') {
        return {
          from: valFrom,
          to: pos,
          items: MOUNT_MODES.map((mode) => ({ label: mode, kind: 'constant' })),
        };
      }
      return { from: valFrom, to: pos, items: [...BOOL_COMPLETIONS] };
    }
    if ((inside.split(',').pop() ?? '').includes(':')) return null;
    const schema = owner ? ATTRIBUTE_SCHEMA[owner] : undefined;
    const keys = schema
      ? ATTRIBUTE_KEYS.filter((key) => Object.hasOwn(schema, key.label))
      : ATTRIBUTE_KEYS;
    return { from, to: pos, items: localized(keys, locale) };
  }

  // 1b. Inside `animate ... { ... }`, only `code` and `desc` statements apply.
  if (ctx.enclosingBlock === 'animate') {
    const stmtStart = Math.max(lineStart, ctx.lastOpenBrace + 1);
    const stmtBefore = text.slice(stmtStart, pos).replace(/"(?:[^"\\]|\\.)*"/g, '""');
    if (/^\s*(?:desc|code)(?:\s|"|`)/.test(stmtBefore)) return null;
    if (wordLength === 0 && !explicit) return null;
    return {
      from,
      to: pos,
      items: localized(ANIMATE_BODY_KEYWORDS, locale),
    };
  }

  // 2. Outside attributes: strings are irrelevant, and `:` is always followed by a string.
  const code = beforeOnLine.replace(/"(?:[^"\\]|\\.)*"/g, '""');

  // 2a. `group b like a`: after the identifier of a group, `like`, and then the group it names.
  const likeTarget = /^\s*group\s+([A-Za-z_][A-Za-z0-9_]*)\s+like\s+[A-Za-z0-9_]*$/.exec(code);
  if (likeTarget) {
    // The clause being typed is left out: the line reads as a group without it.
    const clauseFrom = lineStart + code.search(/\s+like\s+[A-Za-z0-9_]*$/);
    return {
      from,
      to: pos,
      items: likeTargets(
        text.slice(0, clauseFrom) + ' '.repeat(pos - clauseFrom) + text.slice(pos),
        likeTarget[1] ?? '',
        lineStart,
      ).map((g) => ({ label: g.id, kind: 'class', detail: `group "${g.label}"` })),
    };
  }
  const likeWord = /^\s*group\s+([A-Za-z_][A-Za-z0-9_]*)\s+[A-Za-z_]*$/.exec(code);
  if (likeWord) {
    if (wordLength === 0 && !explicit) return null;
    // `like` is a word of the language here only if a group can follow it.
    const without = text.slice(0, from) + ' '.repeat(pos - from) + text.slice(pos);
    if (likeTargets(without, likeWord[1] ?? '', lineStart).length === 0) return null;
    return { from, to: pos, items: localized([LIKE_KEYWORD], locale) };
  }
  if (code.includes(':') || /^\s*(?:node|group|title|step|desc)\b/.test(code)) return null;

  const ids = (): DslCompletionItem[] => {
    const { document } = parse(text);
    return [
      ...document.nodes.map(
        (n): DslCompletionItem => ({ label: n.id, kind: 'variable', detail: `node "${n.label}"` }),
      ),
      ...document.groups.map(
        (g): DslCompletionItem => ({ label: g.id, kind: 'class', detail: `group "${g.label}"` }),
      ),
    ];
  };

  // 3. Each statement references only the kinds of element the analyzer accepts there.
  if (/^\s*focus\b/.test(code)) return { from, to: pos, items: ids() };
  if (/^\s*state\s+\w*$/.test(code)) return { from, to: pos, items: ids() };
  if (/^\s*state\b/.test(code)) return null;
  if (AFTER_ARROW_RE.test(code) || /^\s*(?:animate|static)\s+\w*$/.test(code)) {
    return { from, to: pos, items: ids() };
  }
  if (CONNECTION_STMT_RE.test(code)) return null;

  if (wordLength === 0 && !explicit) return null;

  // 4. The start of a statement: every statement starts with a keyword, and each block holds
  // statements of its own.
  const statements = STATEMENTS_IN[ctx.enclosingBlock];
  return {
    from,
    to: pos,
    items: localized(
      STATEMENT_KEYWORDS.filter((k) => statements.has(k.label)),
      locale,
    ),
  };
}

type EnclosingBlock = 'top' | 'group' | 'step' | 'animate';

interface ScanContext {
  inString: boolean;
  inComment: boolean;
  inCodeFence: boolean;
  openBracket: number;
  enclosingBlock: EnclosingBlock;
  lastOpenBrace: number;
}

/** Scans lexical state (strings, comments, code fences, brackets, braces) up to `pos`. */
function scanContext(text: string, pos: number): ScanContext {
  let inString = false;
  let inComment = false;
  let inCodeFence = false;
  let openBracket = -1;
  const blockStack: Array<{ kind: EnclosingBlock; pos: number }> = [];
  let stmtKeyword: 'group' | 'step' | 'animate' | 'other' | null = null;
  let atStatementStart = true;

  for (let i = 0; i < pos; i++) {
    const ch = text[i];

    if (inCodeFence) {
      if (ch === '`' && text[i + 1] === '`' && text[i + 2] === '`' && i + 3 <= pos) {
        inCodeFence = false;
        i += 2;
      }
      continue;
    }

    if (inComment) {
      if (ch === '\n') {
        inComment = false;
        if (openBracket < 0) atStatementStart = true;
      }
      continue;
    }

    if (inString) {
      if (ch === '\\') {
        i++;
      } else if (ch === '"' || ch === '\n') {
        inString = false;
        if (ch === '\n' && openBracket < 0) atStatementStart = true;
      }
      continue;
    }

    if (ch === '`' && text[i + 1] === '`' && text[i + 2] === '`' && i + 3 <= pos) {
      inCodeFence = true;
      atStatementStart = false;
      i += 2;
      continue;
    }

    if (ch === '/' && text[i + 1] === '/' && i + 2 <= pos) {
      inComment = true;
      i++;
      continue;
    }

    if (ch === '"') {
      inString = true;
      atStatementStart = false;
      continue;
    }

    if (ch === '[') {
      openBracket = i;
      atStatementStart = false;
      continue;
    }

    if (ch === ']') {
      openBracket = -1;
      continue;
    }

    if (openBracket >= 0) continue;

    if (ch === '\n') {
      atStatementStart = true;
      continue;
    }

    if (ch === ' ' || ch === '\t' || ch === '\r') {
      continue;
    }

    if (ch === '{') {
      const kind: EnclosingBlock =
        stmtKeyword === 'group' || stmtKeyword === 'step' || stmtKeyword === 'animate'
          ? stmtKeyword
          : 'top';
      blockStack.push({ kind, pos: i });
      stmtKeyword = null;
      atStatementStart = true;
      continue;
    }

    if (ch === '}') {
      blockStack.pop();
      stmtKeyword = null;
      atStatementStart = true;
      continue;
    }

    if (atStatementStart) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(text.slice(i, pos));
      if (m) {
        const word = m[0];
        stmtKeyword = word === 'group' || word === 'step' || word === 'animate' ? word : 'other';
        i += word.length - 1;
      } else {
        stmtKeyword = 'other';
      }
      atStatementStart = false;
    }
  }

  const top = blockStack[blockStack.length - 1];
  return {
    inString,
    inComment,
    inCodeFence,
    openBracket,
    enclosingBlock: top ? top.kind : 'top',
    lastOpenBrace: top ? top.pos : -1,
  };
}
