/**
 * Rewrites a `.dav` v1 file as v2 (`dav migrate`).
 *
 * v2 reads no v1: this is no second parser of the language, only what the rewrite needs, the
 * words of a v1 file and where they stand. What v1 says and v2 writes otherwise:
 *
 * - the `dav 1` header is dropped;
 * - a connection written outside the steps is dropped. Where an `animate` of some step travels
 *   its pair of nodes, v2 draws it from that `animate`. Where none does, it is written as a
 *   `static` in each step that showed it;
 * - a `state` lasted until a later step changed it, and in v2 lasts for its step: it is written
 *   again in each later step it still held in;
 * - a `state` on a connection is dropped, and decides which steps get the `static`.
 */

/** Something the rewrite could not carry over as it was, with the line of the v1 file it is about. */
export interface MigrationNote {
  /** Numbered from 1. */
  line: number;
  message: string;
}

export interface Migration {
  /** Whether the text is written as v1: it has the header, or a connection outside the steps. */
  versionOne: boolean;
  /** The text as v2 writes it; the text given, where it is not v1. */
  text: string;
  /** How many connections written outside the steps were taken out. */
  edges: number;
  /** How many `static` statements were written into steps. */
  statics: number;
  /** How many `state` statements were written again in a later step. */
  carried: number;
  notes: MigrationNote[];
}

type TokenKind = 'word' | 'string' | 'fence' | 'arrow' | 'value' | 'punct';

interface Token {
  kind: TokenKind;
  text: string;
  from: number;
  to: number;
}

const ARROWS = ['-->', '..>', '<->', '<.>'] as const;
const DASHED: Readonly<Record<string, string>> = { '-->': '..>', '<->': '<.>' };
/** The words that start a statement at the top of a v1 file, and so are no name of a node. */
const TOP_KEYWORDS = new Set(['dav', 'title', 'group', 'node', 'step']);

/** The words of a file, without its whitespace and comments. Never throws. */
function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const push = (kind: TokenKind, from: number, to: number) => {
    tokens.push({ kind, text: text.slice(from, to), from, to });
  };
  let i = 0;
  while (i < text.length) {
    const c = text.charAt(i);
    if (/\s/.test(c)) {
      i++;
    } else if (text.startsWith('//', i)) {
      const end = text.indexOf('\n', i);
      i = end < 0 ? text.length : end;
    } else if (text.startsWith('```', i)) {
      const end = text.indexOf('```', i + 3);
      const to = end < 0 ? text.length : end + 3;
      push('fence', i, to);
      i = to;
    } else if (c === '"') {
      let j = i + 1;
      while (j < text.length && text.charAt(j) !== '"' && text.charAt(j) !== '\n') {
        j += text.charAt(j) === '\\' ? 2 : 1;
      }
      const to = Math.min(text.length, text.charAt(j) === '"' ? j + 1 : j);
      push('string', i, to);
      i = to;
    } else if (ARROWS.some((arrow) => text.startsWith(arrow, i))) {
      push('arrow', i, i + 3);
      i += 3;
    } else if (/[A-Za-z_]/.test(c)) {
      let j = i + 1;
      while (j < text.length && /[A-Za-z0-9_]/.test(text.charAt(j))) j++;
      push('word', i, j);
      i = j;
    } else if (/[-#0-9]/.test(c)) {
      let j = i + 1;
      while (j < text.length && /[A-Za-z0-9.]/.test(text.charAt(j))) j++;
      push('value', i, j);
      i = j;
    } else {
      push('punct', i, i + 1);
      i++;
    }
  }
  return tokens;
}

/** An attribute as it is written: its name, and its value as the file has it. */
interface Attr {
  name: string;
  value: string;
  /** Where the value is written. */
  from: number;
  to: number;
}

interface Edge {
  from: string;
  to: string;
  arrow: string;
  /** The label as the file writes it, quotes included. */
  label?: string;
  id?: string;
  visible: boolean;
  color?: string;
  line: number;
}

interface StateStatement {
  target: string;
  attrs: Attr[];
  /** The whole statement. */
  from: number;
  to: number;
}

interface AnimateStatement {
  from: string;
  to: string;
  /** Where the arrow is written. */
  arrow: Token;
}

interface Step {
  /** Where the body starts, after its `{`, and where its `}` is. */
  open: number;
  close: number;
  line: number;
  focus: string[];
  states: StateStatement[];
  animates: AnimateStatement[];
  /** Where the first statement of each kind starts, to write another before it. */
  firstState?: number;
  firstAnimate?: number;
}

interface Declared {
  kind: 'node' | 'group';
  parent?: string;
  attrs: Map<string, string>;
}

class Reader {
  readonly tokens: Token[];
  at = 0;
  header: Token[] | undefined;
  readonly edges: Array<Edge & { tokenFrom: number; tokenTo: number }> = [];
  readonly steps: Step[] = [];
  readonly declared = new Map<string, Declared>();

  constructor(private readonly text: string) {
    this.tokens = tokenize(text);
  }

  private peek(offset = 0): Token | undefined {
    return this.tokens[this.at + offset];
  }

  private is(text: string, offset = 0): boolean {
    const token = this.peek(offset);
    return token !== undefined && token.kind !== 'string' && token.text === text;
  }

  lineOf(offset: number): number {
    let line = 1;
    for (let i = 0; i < offset; i++) if (this.text.charCodeAt(i) === 10) line++;
    return line;
  }

  /** An attribute block at the cursor, if one is there. */
  private attributes(): Attr[] {
    const attrs: Attr[] = [];
    if (!this.is('[')) return attrs;
    this.at++;
    while (this.peek() && !this.is(']')) {
      const name = this.peek();
      const value = this.peek(2);
      if (name?.kind === 'word' && this.is(':', 1) && value && value.kind !== 'punct') {
        attrs.push({ name: name.text, value: value.text, from: value.from, to: value.to });
        this.at += 3;
      } else {
        this.at++;
      }
    }
    if (this.is(']')) this.at++;
    return attrs;
  }

  /** A connection at the cursor, `a --> b : "label" [...]`, after its keyword if it has one. */
  private connection(): { from: Token; arrow: Token; to: Token; label?: Token; attrs: Attr[] } {
    const [from, arrow, to] = [this.peek(), this.peek(1), this.peek(2)] as [Token, Token, Token];
    this.at += 3;
    let label: Token | undefined;
    if (this.is(':') && this.peek(1)?.kind === 'string') {
      label = this.peek(1);
      this.at += 2;
    }
    const attrs = this.attributes();
    return label ? { from, arrow, to, label, attrs } : { from, arrow, to, attrs };
  }

  private startsConnection(offset = 0): boolean {
    return (
      this.peek(offset)?.kind === 'word' &&
      this.peek(offset + 1)?.kind === 'arrow' &&
      this.peek(offset + 2)?.kind === 'word'
    );
  }

  /** Skips a `{ ... }` block the cursor is at the `{` of. */
  private skipBlock(): void {
    let depth = 0;
    while (this.peek()) {
      if (this.is('{')) depth++;
      else if (this.is('}') && --depth === 0) {
        this.at++;
        return;
      }
      this.at++;
    }
  }

  read(): void {
    const first = this.peek();
    if (first?.text === 'dav' && first.kind === 'word' && this.peek(1)?.kind === 'value') {
      this.header = [first, this.peek(1) as Token];
      this.at += 2;
    }
    while (this.peek()) {
      const token = this.peek() as Token;
      if (this.is('group') || this.is('node')) this.declaration(undefined);
      else if (this.is('step')) this.step();
      else if (!TOP_KEYWORDS.has(token.text) && this.startsConnection()) this.edge();
      else this.at++;
    }
  }

  private declaration(parent: string | undefined): void {
    const kind = (this.peek() as Token).text as 'node' | 'group';
    const id = this.peek(1);
    this.at++;
    if (id?.kind !== 'word') return;
    this.at++;
    // `group b like a`, as v2 writes it: a file may be half moved already.
    if (kind === 'group' && this.is('like') && this.peek(1)?.kind === 'word') this.at += 2;
    if (this.peek()?.kind === 'string') this.at++;
    const attrs = new Map(this.attributes().map((a) => [a.name, a.value]));
    if (!this.declared.has(id.text)) {
      this.declared.set(id.text, parent === undefined ? { kind, attrs } : { kind, parent, attrs });
    }
    if (kind !== 'group' || !this.is('{')) return;
    this.at++;
    while (this.peek() && !this.is('}')) {
      if (this.is('group') || this.is('node')) this.declaration(id.text);
      else this.at++;
    }
    if (this.is('}')) this.at++;
  }

  private edge(): void {
    const tokenFrom = this.at;
    const { from, arrow, to, label, attrs } = this.connection();
    const value = (name: string) => attrs.findLast((a) => a.name === name)?.value;
    const edge: Edge = {
      from: from.text,
      to: to.text,
      arrow: arrow.text,
      visible: value('visible') !== 'false',
      line: this.lineOf(from.from),
    };
    if (label) edge.label = label.text;
    const id = value('id');
    if (id !== undefined) edge.id = id;
    const color = value('color');
    if (color !== undefined) edge.color = color;
    this.edges.push({ ...edge, tokenFrom, tokenTo: this.at - 1 });
  }

  private step(): void {
    const line = this.lineOf((this.peek() as Token).from);
    this.at++;
    if (this.peek()?.kind === 'string') this.at++;
    if (!this.is('{')) return;
    const step: Step = {
      open: (this.peek() as Token).to,
      close: this.text.length,
      line,
      focus: [],
      states: [],
      animates: [],
    };
    this.at++;
    while (this.peek() && !this.is('}')) {
      const start = this.peek() as Token;
      if (this.is('focus')) {
        this.at++;
        while (this.peek()?.kind === 'word') {
          step.focus.push((this.peek() as Token).text);
          this.at++;
          if (!this.is(',')) break;
          this.at++;
        }
      } else if (this.is('state') && this.peek(1)?.kind === 'word' && this.is('[', 2)) {
        const target = (this.peek(1) as Token).text;
        this.at += 2;
        const attrs = this.attributes();
        const end = this.tokens[this.at - 1] as Token;
        step.states.push({ target, attrs, from: start.from, to: end.to });
        step.firstState ??= start.from;
      } else if (this.is('animate') && this.startsConnection(1)) {
        this.at++;
        const { from, arrow, to } = this.connection();
        step.animates.push({ from: from.text, to: to.text, arrow });
        step.firstAnimate ??= start.from;
        if (this.is('{')) this.skipBlock();
      } else if (this.is('{')) {
        this.skipBlock();
      } else {
        this.at++;
      }
    }
    if (this.is('}')) {
      step.close = (this.peek() as Token).from;
      this.at++;
    }
    this.steps.push(step);
  }
}

const pairKey = (a: string, b: string): string => (a < b ? `${a}\u0000${b}` : `${b}\u0000${a}`);

/** A replacement of a part of the text, or text written at a place (`from === to`). */
interface Edit {
  from: number;
  to: number;
  text: string;
}

/** The text of a line up to `offset`, when it is whitespace only: the indentation there. */
function indentBefore(text: string, offset: number): string | undefined {
  const start = text.lastIndexOf('\n', offset - 1) + 1;
  const before = text.slice(start, offset);
  return /^[ \t]*$/.test(before) ? before : undefined;
}

/**
 * The part of the text to take out with a statement: its whole lines where nothing else stands
 * on them, so that no empty line is left behind, and the statement alone otherwise.
 */
function wholeLines(text: string, from: number, to: number): [number, number] {
  const indent = indentBefore(text, from);
  const lineEnd = text.indexOf('\n', to);
  const end = lineEnd < 0 ? text.length : lineEnd;
  const after = text.slice(to, end);
  if (indent !== undefined && /^[ \t\r]*$/.test(after)) {
    return [from - indent.length, lineEnd < 0 ? end : end + 1];
  }
  // A comment after the statement stays, where the statement stood.
  return [from, to + (after.length - after.trimStart().length)];
}

/** Rewrites v1 text as v2. Text that is not v1 is given back as it is. Never throws. */
export function migrate(text: string): Migration {
  const reader = new Reader(text);
  reader.read();
  const { edges, steps, declared } = reader;
  const result: Migration = {
    versionOne: reader.header !== undefined || edges.length > 0,
    text,
    edges: edges.length,
    statics: 0,
    carried: 0,
    notes: [],
  };
  if (!result.versionOne) return result;

  /** The line end of the file, for the lines written into it. */
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const edits: Edit[] = [];
  const removed: Array<[number, number]> = [];
  const remove = (from: number, to: number) => {
    removed.push(wholeLines(text, from, to));
  };
  const note = (line: number, message: string) => {
    result.notes.push({ line, message });
  };

  if (reader.header) {
    remove((reader.header[0] as Token).from, (reader.header[1] as Token).to);
  }
  for (const edge of edges) {
    remove(
      (reader.tokens[edge.tokenFrom] as Token).from,
      (reader.tokens[edge.tokenTo] as Token).to,
    );
  }

  // A `state` names a connection by its `id`, where no node or group has that name.
  const edgeById = new Map<string, Edge>();
  for (const edge of edges) {
    if (edge.id !== undefined && !declared.has(edge.id)) edgeById.set(edge.id, edge);
  }
  const edgesOfPair = new Map<string, Edge[]>();
  for (const edge of edges) {
    const key = pairKey(edge.from, edge.to);
    edgesOfPair.set(key, [...(edgesOfPair.get(key) ?? []), edge]);
  }
  /** The pairs some `animate` travels: v2 draws their connection from it, in every step. */
  const travelled = new Set(
    steps.flatMap((step) => step.animates.map((a) => pairKey(a.from, a.to))),
  );

  /** What the steps so far have set and not taken back: for each node or group, by attribute. */
  const held = new Map<string, Map<string, string>>();
  const edgeVisible = new Map<Edge, boolean>();
  const edgeColor = new Map<Edge, string | undefined>();
  const written = new Set<Edge>();
  /** For each step: what is written into it, and what a connection needs to be written there later. */
  const plans: Array<{
    step: Step;
    indent: string;
    again: string[];
    statics: string[];
    shown: (id: string) => boolean;
    /** The connections that can be seen in the step, each with the color it has there. */
    visible: Map<Edge, string | undefined>;
  }> = [];
  const staticOf = (edge: Edge, color: string | undefined): string =>
    `static ${edge.from} ${edge.arrow} ${edge.to}${edge.label ? ` : ${edge.label}` : ''}${color ? ` [color: ${color}]` : ''}`;

  const declaredValue = (target: string, name: string): string | undefined =>
    declared.get(target)?.attrs.get(name);
  /** Whether a value a step holds is what the declaration says anyway. */
  const asDeclared = (target: string, name: string, value: string): boolean => {
    const own = declaredValue(target, name);
    if (name === 'visible') return value === (own ?? 'true');
    if (name === 'badge') return value === (own ?? '""');
    return own !== undefined && value.toLowerCase() === own.toLowerCase();
  };

  for (const step of steps) {
    const indent =
      [step.firstState, step.firstAnimate]
        .flatMap((at) => (at === undefined ? [] : [indentBefore(text, at)]))
        .find((found) => found !== undefined) ?? '  ';
    const before = new Map([...held].map(([target, attrs]) => [target, new Map(attrs)]));
    const own = new Map<string, Set<string>>();
    const emphasized = new Set<string>(step.focus);
    for (const a of step.animates) emphasized.add(a.from).add(a.to);
    const named = new Set<Edge>();

    for (const state of step.states) {
      const edge = declared.has(state.target) ? undefined : edgeById.get(state.target);
      if (edge) {
        // v2 has no state on a connection: it decides where the `static` is written.
        for (const attr of state.attrs) {
          if (attr.name === 'visible') edgeVisible.set(edge, attr.value !== 'false');
          if (attr.name === 'color') {
            edgeColor.set(edge, attr.value.toLowerCase() === 'none' ? undefined : attr.value);
          }
        }
        named.add(edge);
        emphasized.add(edge.from).add(edge.to);
        remove(state.from, state.to);
        continue;
      }
      const attrs = held.get(state.target) ?? new Map<string, string>();
      held.set(state.target, attrs);
      const names = own.get(state.target) ?? new Set<string>();
      own.set(state.target, names);
      let hides = false;
      for (const attr of state.attrs) {
        names.add(attr.name);
        if (attr.name === 'visible' && attr.value === 'false') hides = true;
        if (attr.name === 'color' && attr.value.toLowerCase() === 'none') {
          // v1: back to the declared color. v2: no color at all, for this step.
          attrs.delete('color');
          const color = declaredValue(state.target, 'color');
          if (color !== undefined) edits.push({ from: attr.from, to: attr.to, text: color });
        } else {
          attrs.set(attr.name, attr.value);
        }
      }
      if (!hides) emphasized.add(state.target);
    }

    // What an earlier step set and this one leaves alone still holds: v2 has to say it again.
    const again: string[] = [];
    for (const [target, attrs] of before) {
      if (!declared.has(target)) continue;
      const kept = [...attrs].filter(
        ([name, value]) => !own.get(target)?.has(name) && !asDeclared(target, name, value),
      );
      if (kept.length === 0) continue;
      again.push(
        `state ${target} [${kept.map(([name, value]) => `${name}: ${value}`).join(', ')}]`,
      );
    }

    // The connections no `animate` travels anywhere, in the steps that showed them: a step
    // showed a connection it named in a `state`, and one between two things it emphasized.
    const shown = (id: string): boolean => {
      for (let at: string | undefined = id; at !== undefined; at = declared.get(at)?.parent) {
        if (emphasized.has(at)) return true;
      }
      return false;
    };
    const statics: string[] = [];
    const visible = new Map<Edge, string | undefined>();
    for (const edge of edges) {
      if (travelled.has(pairKey(edge.from, edge.to))) continue;
      if (!(edgeVisible.get(edge) ?? edge.visible)) continue;
      const color = edgeColor.has(edge) ? edgeColor.get(edge) : edge.color;
      visible.set(edge, color);
      if (!named.has(edge) && !(shown(edge.from) && shown(edge.to))) continue;
      statics.push(staticOf(edge, color));
      written.add(edge);
    }

    // A packet runs on the line of its `animate` in v2, and ran on the declared one in v1:
    // dashed where every connection declared for the pair is.
    for (const animate of step.animates) {
      const lines = edgesOfPair.get(pairKey(animate.from, animate.to)) ?? [];
      const dashed = DASHED[animate.arrow.text];
      if (dashed && lines.length > 0 && lines.every((edge) => !Object.hasOwn(DASHED, edge.arrow))) {
        edits.push({ from: animate.arrow.from, to: animate.arrow.to, text: dashed });
      }
    }

    plans.push({ step, indent, again, statics, shown, visible });
  }

  const arrowed = (edge: Edge): string =>
    `${edge.from} ${edge.arrow} ${edge.to}${edge.label ? ` : ${edge.label}` : ''}`;
  let tail = '';
  if (steps.length === 0) {
    // v2 takes no file without a step: the connections of the file make one.
    const lines = edges
      .filter((edge) => edge.visible)
      .map((edge) => {
        written.add(edge);
        return `  static ${arrowed(edge)}${edge.color ? ` [color: ${edge.color}]` : ''}${eol}`;
      });
    result.statics += lines.length;
    tail = `${eol}step "Overview" {${eol}${lines.join('')}}${eol}`;
    note(
      1,
      'the file has no step, and v2 needs one: its connections are written in a step "Overview"',
    );
  }
  for (const edge of edges) {
    if (travelled.has(pairKey(edge.from, edge.to))) {
      if (!edge.visible) {
        note(
          edge.line,
          `${arrowed(edge)} was declared with visible: false; in v2 the overview draws every connection the steps have`,
        );
      }
      continue;
    }
    if (written.has(edge) || steps.length === 0) continue;
    // Only the overview showed it, and v2 draws the overview from the steps: it goes into the
    // first step that is about one of its ends, or else the first that can show it.
    const able = plans.filter((plan) => plan.visible.has(edge));
    const plan = able.find((p) => p.shown(edge.from) || p.shown(edge.to)) ?? able[0];
    if (!plan) {
      note(
        edge.line,
        `${arrowed(edge)} is not carried over: it was declared with visible: false and no step showed it`,
      );
      continue;
    }
    plan.statics.push(staticOf(edge, plan.visible.get(edge)));
    const at = plans.indexOf(plan) + 1;
    note(
      edge.line,
      `${arrowed(edge)} was shown by no step, only by the overview: it is written as a static in step ${at} (line ${plan.step.line}), which now emphasizes both its ends. Move it to the step where it belongs`,
    );
  }

  for (const { step, indent, again, statics } of plans) {
    if (again.length > 0) {
      const at = step.firstState ?? step.firstAnimate;
      const there = at === undefined ? undefined : indentBefore(text, at);
      if (at !== undefined && there !== undefined) {
        const lines = again.map((line) => `${there}${line}${eol}`).join('');
        edits.push({ from: at - there.length, to: at - there.length, text: lines });
      } else {
        statics.unshift(...again);
      }
      result.carried += again.length;
    }
    if (statics.length > 0) {
      // Before the `}` of the step, on lines of their own.
      const closeIndent = indentBefore(text, step.close);
      const at = closeIndent === undefined ? step.close : step.close - closeIndent.length;
      const lead = closeIndent === undefined ? eol : '';
      edits.push({
        from: at,
        to: at,
        text: `${lead}${statics.map((line) => `${indent}${line}${eol}`).join('')}`,
      });
      result.statics += statics.filter((line) => line.startsWith('static ')).length;
    }
  }

  // Lines taken out one after another are one gap. Where a blank line stands before it, or the
  // file starts there, the blank lines after it go too: no run of blank lines is left behind.
  removed.sort((a, b) => a[0] - b[0]);
  const gaps: Array<[number, number]> = [];
  for (const [from, to] of removed) {
    const last = gaps[gaps.length - 1];
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else gaps.push([from, to]);
  }
  const blankLineAt = (offset: number): number | undefined => {
    const end = text.indexOf('\n', offset);
    if (end < 0 || !/^[ \t\r]*$/.test(text.slice(offset, end))) return undefined;
    return end + 1;
  };
  for (const gap of gaps) {
    const lineStart = text.lastIndexOf('\n', gap[0] - 1) + 1;
    if (lineStart !== gap[0]) continue;
    const before = text.lastIndexOf('\n', gap[0] - 2) + 1;
    const opens = gap[0] === 0 || /^[ \t\r]*$/.test(text.slice(before, gap[0] - 1));
    if (!opens) continue;
    for (let next = blankLineAt(gap[1]); next !== undefined; next = blankLineAt(gap[1])) {
      gap[1] = next;
    }
  }
  for (const [from, to] of gaps) edits.push({ from, to, text: '' });

  // From the end, so that the places before stay where they are. Of two edits at one place,
  // what is taken out there comes first, and what is written there stays.
  edits.sort((a, b) => b.from - a.from || b.to - a.to);
  let out = text;
  for (const edit of edits) out = out.slice(0, edit.from) + edit.text + out.slice(edit.to);
  result.text = tail === '' ? out : `${out.replace(/\s*$/, '')}${eol}${tail}`;
  return result;
}
