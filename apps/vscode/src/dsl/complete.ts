import type { SyntaxNode } from '@lezer/common';
import { ICON_META } from '../model/icons';
import {
  BORDER_STYLES,
  COLOR_NAMES,
  COLOR_RESET,
  type DavGroup,
  ICON_NAMES,
  MOUNT_MODES,
} from '../model/types';
import { type ParseResult, parse } from './analyze';
import type { Locale } from './diagnostics';
import { judgeLikes, type WrittenLike } from './likeRules';
import {
  ARROW_TOKENS,
  ATTRIBUTE_SCHEMA,
  type AttrOwner,
  STATE_ATTRIBUTES_BY_TARGET,
} from './schema';
import { parseTree } from './syntax';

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

/**
 * Whether the code ends right after an arrow, with at most a word begun after it. The arrows are read
 * as text: a pattern built of their signs holds `-->`, which a scanner takes for a filter of HTML
 * comments that misses `--!>`.
 */
function endsAfterArrow(code: string): boolean {
  let end = code.length;
  while (end > 0 && /\w/.test(code[end - 1] as string)) end--;
  while (end > 0 && /\s/.test(code[end - 1] as string)) end--;
  const rest = code.slice(0, end);
  return ARROW_TOKENS.some((arrow) => rest.endsWith(arrow));
}

/** Whether the code holds an arrow or starts a connection. */
const inConnection = (code: string): boolean =>
  ARROW_TOKENS.some((arrow) => code.includes(arrow)) || /^\s*(?:animate|static)\b/.test(code);

/** The statements of the syntax tree that hold an attribute block, by what owns its attributes. */
const ATTRIBUTE_OWNER: Readonly<Record<string, AttrOwner>> = {
  Node: 'node',
  Group: 'group',
  State: 'state',
  Animate: 'animate',
  Static: 'static',
};

/** The keywords of the statements that hold an attribute block, by what owns its attributes. */
const KEYWORD_OWNER: Readonly<Record<string, AttrOwner>> = {
  node: 'node',
  group: 'group',
  state: 'state',
  animate: 'animate',
  static: 'static',
};

/** The bodies of the syntax tree, by the block they are. */
const BODY_BLOCK: Readonly<Record<string, Exclude<EnclosingBlock, 'top'>>> = {
  GroupBody: 'group',
  StepBody: 'step',
  AnimateBody: 'animate',
};

/** The keywords that start a statement, each with the block its `{` opens. */
const KEYWORD_BLOCK: Readonly<Record<string, EnclosingBlock>> = {
  title: 'top',
  group: 'group',
  node: 'top',
  step: 'step',
  desc: 'top',
  focus: 'top',
  state: 'top',
  animate: 'animate',
  static: 'top',
};

interface BlockContext {
  block: EnclosingBlock;
  /** Where the `{` of that block is; -1 at the top level. */
  lastOpenBrace: number;
  /** Whose attributes the open `[` holds. */
  owner: AttrOwner | null;
  /** The name a `state` with an open `[` names. */
  target?: string;
}

/**
 * What the innermost `{` open at the end of `text` opens, and whose attributes the open `[`
 * holds. Which of them are open is counted in the text (`scanContext`): the syntax tree recovers
 * from a statement written in the wrong block by closing the block there, which the braces do
 * not. What they belong to is read from the tree, which has their statements however they are
 * written: over lines, on one line with the block, or after a space such as U+3000, where a scan
 * from the start of each line lost them. Where an error before them misled the tree, as a
 * statement it read on into the next one, the keyword written last before them tells.
 */
function blockContext(text: string, scan: ScanContext): BlockContext {
  const tree = parseTree(text);
  const brace = scan.openBraces.at(-1);
  let block: EnclosingBlock = 'top';
  if (brace) {
    const token = tree.resolveInner(brace.at, 1);
    const body = token.name === '{' ? token.parent : null;
    const kind = body && readUpTo(body) ? BODY_BLOCK[body.name] : undefined;
    block = kind ?? KEYWORD_BLOCK[brace.keyword?.word ?? ''] ?? 'top';
  }
  const context: BlockContext = { block, lastOpenBrace: brace?.at ?? -1, owner: null };
  if (scan.openBracket < 0) return context;
  const token = tree.resolveInner(scan.openBracket, 1);
  const attributes = token.name === '[' ? token.parent : null;
  const statement = attributes?.name === 'Attributes' && readUpTo(attributes) && attributes.parent;
  if (statement && Object.hasOwn(ATTRIBUTE_OWNER, statement.name)) {
    context.owner = ATTRIBUTE_OWNER[statement.name] ?? null;
    const target = statement.name === 'State' ? statement.getChild('Identifier') : null;
    if (target) context.target = text.slice(target.from, target.to);
  } else if (scan.bracketKeyword) {
    const { word, at } = scan.bracketKeyword;
    context.owner = KEYWORD_OWNER[word] ?? null;
    const target = word === 'state' ? /^state\s+([A-Za-z_]\w*)/.exec(text.slice(at))?.[1] : null;
    if (target) context.target = target;
  }
  return context;
}

/**
 * Whether the tree read the statement of `part`, its body or its attributes, up to it without an
 * error: after one, its recovery may have read on from another statement into this one.
 */
function readUpTo(part: SyntaxNode): boolean {
  const clean = (node: SyntaxNode): boolean => {
    for (let child = node.firstChild; child && child.from < part.from; child = child.nextSibling) {
      if (child.type.isError || !clean(child)) return false;
    }
    return true;
  };
  return part.parent !== null && clean(part.parent);
}

/**
 * `text` with each string in it made `""`, as `text.replace(/"(?:[^"\\]|\\.)*"/g, '""')` has it,
 * or with `[^"\\\n]` when a string ends at a line break (`withinLine`). The regex tries again at
 * every quote after one that never closes, each time to the end: 78 KB of escaped quotes took
 * two seconds. A quote inside what such a try read is an escaped one, and a try from it reads
 * the rest the same way and ends at the same place, so one pass goes on from there.
 */
export function emptyStrings(text: string, withinLine: boolean): string {
  let out = '';
  let copied = 0;
  let quote = text.indexOf('"');
  while (quote >= 0) {
    let end = quote + 1;
    let closed = false;
    for (; end < text.length; end++) {
      const ch = text[end];
      if (ch === '"') {
        closed = true;
        break;
      }
      if (ch === '\n' && withinLine) break;
      // A backslash escapes any character but a line break, as `.` matches one.
      if (ch === '\\') {
        if (end + 1 >= text.length || /[\n\r\u2028\u2029]/.test(text.charAt(end + 1))) break;
        end++;
      }
    }
    if (closed) {
      out += `${text.slice(copied, quote)}""`;
      copied = end + 1;
    }
    quote = text.indexOf('"', closed ? copied : end);
  }
  return out + text.slice(copied);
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
 * `parsed` gives the parse of `text`, where the editor has one already.
 */
export function computeCompletions(
  text: string,
  pos: number,
  explicit = false,
  locale: Locale = 'en',
  parsed: () => ParseResult = () => parse(text),
): DslCompletionList | null {
  const ctx = scanContext(text, pos);
  if (ctx.inString || ctx.inComment || ctx.inCodeFence) return null;

  const lineStart = text.lastIndexOf('\n', Math.max(0, pos - 1)) + 1;
  const beforeOnLine = text.slice(lineStart, pos);

  const wordLength = trailingWordLength(beforeOnLine);
  const from = pos - wordLength;
  // Read without the word being typed, which completion replaces: a name typed as far as
  // `step` would read as that keyword.
  const around = blockContext(text.slice(0, from), ctx);

  // 1. Inside an attribute block, which may span lines.
  const open = ctx.openBracket;
  if (open >= 0) {
    // What is written in the block so far, with its strings emptied and its comments left out.
    const inside = emptyStrings(text.slice(open + 1, pos), true).replace(/\/\/[^\n]*/g, '');
    const { owner } = around;
    const schema = owner ? ATTRIBUTE_SCHEMA[owner] : undefined;
    let keys = schema
      ? ATTRIBUTE_KEYS.filter((key) => Object.hasOwn(schema, key.label))
      : ATTRIBUTE_KEYS;
    // The checker's two rules beyond the schema: `mount` is for a node in a group, and a
    // `state` takes what means something for the kind of its target.
    if (owner === 'node' && around.block !== 'group') {
      keys = keys.filter((key) => key.label !== 'mount');
    }
    if (owner === 'state' && around.target !== undefined) {
      const kind = parsed().sourceMap.elements.get(around.target)?.kind;
      if (kind) keys = keys.filter((key) => STATE_ATTRIBUTES_BY_TARGET[kind].has(key.label));
    }
    const value = /\b(icon|color|border|mount|visible|parallel)\s*:\s*([A-Za-z0-9_]*)$/.exec(
      inside,
    );
    if (value) {
      const key = value[1];
      // The values of an attribute that does not apply here would only be warned about.
      if (!keys.some((k) => k.label === key)) return null;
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
    return { from, to: pos, items: localized(keys, locale) };
  }

  // 1b. Inside `animate ... { ... }`, only `code` and `desc` statements apply.
  if (around.block === 'animate') {
    const stmtStart = Math.max(lineStart, around.lastOpenBrace + 1);
    const stmtBefore = emptyStrings(text.slice(stmtStart, pos), false);
    if (/^\s*(?:desc|code)(?:\s|"|`)/.test(stmtBefore)) return null;
    if (wordLength === 0 && !explicit) return null;
    return {
      from,
      to: pos,
      items: localized(ANIMATE_BODY_KEYWORDS, locale),
    };
  }

  // 2. Outside attributes: strings are irrelevant, and `:` is always followed by a string.
  const code = emptyStrings(beforeOnLine, false);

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
    const { document } = parsed();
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
  if (/^\s*focus\s/.test(code)) {
    // Ids separated by commas: one after the keyword and one after each comma, none after an id.
    return /^\s*focus\s+(?:\w+\s*,\s*)*\w*$/.test(code) ? { from, to: pos, items: ids() } : null;
  }
  if (/^\s*state\s+\w*$/.test(code)) return { from, to: pos, items: ids() };
  if (/^\s*state\b/.test(code)) return null;
  if (endsAfterArrow(code) || /^\s*(?:animate|static)\s+\w*$/.test(code)) {
    return { from, to: pos, items: ids() };
  }
  if (inConnection(code)) return null;

  if (wordLength === 0 && !explicit) return null;

  // 4. The start of a statement: every statement starts with a keyword, and each block holds
  // statements of its own.
  const statements = STATEMENTS_IN[around.block];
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

/** A keyword that starts a statement, and where it is written. */
interface Keyword {
  word: string;
  at: number;
}

interface ScanContext {
  inString: boolean;
  inComment: boolean;
  inCodeFence: boolean;
  openBracket: number;
  /** The keyword written last before the open `[`. */
  bracketKeyword?: Keyword;
  /** The `{` not closed yet, the innermost last, each with the keyword written last before it. */
  openBraces: Array<{ at: number; keyword?: Keyword }>;
}

/**
 * Scans lexical state (strings, comments, code fences, brackets, braces) up to `pos`. What a
 * brace or a bracket opens is read from the syntax tree (`blockContext`).
 */
function scanContext(text: string, pos: number): ScanContext {
  let inString = false;
  let inComment = false;
  let inCodeFence = false;
  let openBracket = -1;
  let bracketKeyword: Keyword | undefined;
  const openBraces: ScanContext['openBraces'] = [];
  let keyword: Keyword | undefined;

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
      if (ch === '\n') inComment = false;
      continue;
    }

    if (inString) {
      if (ch === '\\') {
        i++;
      } else if (ch === '"' || ch === '\n') {
        inString = false;
      }
      continue;
    }

    if (ch === '`' && text[i + 1] === '`' && text[i + 2] === '`' && i + 3 <= pos) {
      inCodeFence = true;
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
    } else if (ch === '[') {
      openBracket = i;
      bracketKeyword = keyword;
    } else if (ch === ']') {
      openBracket = -1;
    } else if (openBracket >= 0) {
      // A brace or a word in an attribute block belongs to no statement of its own.
    } else if (ch === '{' || ch === '}') {
      if (ch === '{') openBraces.push({ at: i, ...(keyword ? { keyword } : {}) });
      else openBraces.pop();
      keyword = undefined;
    } else if (/[A-Za-z_]/.test(text.charAt(i)) && !/\w/.test(text.charAt(i - 1))) {
      let end = i + 1;
      while (end < pos && /\w/.test(text.charAt(end))) end++;
      const word = text.slice(i, end);
      if (Object.hasOwn(KEYWORD_BLOCK, word)) keyword = { word, at: i };
      i = end - 1;
    }
  }

  return {
    inString,
    inComment,
    inCodeFence,
    openBracket,
    ...(bracketKeyword ? { bracketKeyword } : {}),
    openBraces,
  };
}
