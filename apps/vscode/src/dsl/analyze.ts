import type { SyntaxNode } from '@lezer/common';
import { isBlank, trimWhitespaceEnd } from '../model/text';
import type {
  Animation,
  CodeBlock,
  DavDocument,
  DavGroup,
  DavNode,
  DavStep,
  Direction,
  LineStyle,
  StateOverride,
  StaticLink,
} from '../model/types';
import { type ParsedAttrs, readAttributes, readStringLiteral, type ValidAttr } from './attributes';
import type { Diagnostic, DiagnosticCode, Severity } from './diagnostics';
import { judgeLikes, type LikeRefusal } from './likeRules';
import { ARROW_SPECS, type AttrOwner, KEYWORDS, STATE_ATTRIBUTES_BY_TARGET } from './schema';
import {
  type ElementKind,
  type ElementSource,
  rangeOf,
  type SourceMap,
  type SourceRange,
} from './sourceMap';
import { childNodes, parseTree, sliceOf, unescapeCodeFence } from './syntax';

export type { ElementKind, ElementSource, SourceMap, SourceRange } from './sourceMap';
export { findAtOffset } from './sourceMap';

export interface ParseResult {
  document: DavDocument;
  diagnostics: Diagnostic[];
  sourceMap: SourceMap;
}

interface Reference {
  id: string;
  range: SourceRange;
  allowed: ReadonlyArray<ElementKind>;
  /** The `animate` or `static` this is an end of: it is left out of its step if the end is not there. */
  line?: Animation | StaticLink;
}

interface PendingStateCheck {
  target: string;
  attrs: ReadonlyMap<string, ValidAttr>;
}

interface PendingLikeCheck {
  group: DavGroup;
  target: string;
  range: SourceRange;
}

interface ParsedConnection<O extends 'animate' | 'static'> {
  from: string;
  to: string;
  /** Where `from` and `to` are written. */
  ends: [SourceRange, SourceRange];
  style: LineStyle;
  direction: Direction;
  /** Written `<--` or `<..`: `from` is the node named second, which answers the first. */
  response?: true;
  label?: string;
  attrs: ParsedAttrs<O>;
}

const DEFAULT_ARROW = { style: 'solid', direction: 'forward' } as const;

/** The header every `.dav` v1 file began with. */
const V1_HEADER = /^\s*dav\s+\d+(?:\.\d+)?\s*(?:\/\/.*)?$/;
/** A connection as v1 wrote it outside a step, two names and an arrow with no keyword before. */
const V1_EDGE = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*(?:-->|\.\.>|<->|<\.>)\s*[A-Za-z_][A-Za-z0-9_]*/;

/**
 * The lines written as `.dav` v1 has them, the `dav 1` header or a connection without `animate` or
 * `static`, each with the error that says how v2 writes it. Only a line the parser rejected
 * counts, so a line in a code fence that looks like one is left alone.
 */
function versionOneLines(text: string, diagnostics: readonly Diagnostic[]) {
  const found: Array<{ start: number; end: number; error: Diagnostic }> = [];
  // Where the parser rejected something, in order: each line only looks at what is not before it.
  const rejectedAt = diagnostics
    .filter((d) => d.code === 'syntax-error')
    .map((d) => d.from)
    .sort((a, b) => a - b);
  let next = 0;
  let start = 0;
  /** The last line with something written ends with `animate` or `static`: this one goes on. */
  let goesOn = false;
  for (const raw of text.split('\n')) {
    const end = start + raw.length;
    const line = raw.replace(/\r$/, '');
    const header = V1_HEADER.test(line);
    const written = header || goesOn ? null : V1_EDGE.exec(line);
    // A keyword is no name: `animate --> db` is a v2 statement with its first name left out.
    // Read as a v1 line, it was named a v1 connection and blanked, its body's lines with it.
    const edge = written && !KEYWORDS.has(written[1] ?? '') ? written : null;
    const code = line.replace(/\/\/.*$/, '').trim();
    if (code) goesOn = /(?:^|\s)(?:animate|static)$/.test(code);
    while (next < rejectedAt.length && (rejectedAt[next] as number) < start) next++;
    const rejected = next < rejectedAt.length && (rejectedAt[next] as number) <= end;
    if ((header || edge) && rejected) {
      const token = /^\S+/.exec(line.trimStart())?.[0] ?? '';
      const title = edge?.[0]?.trim().replace(/\s+/g, ' ') ?? '';
      found.push({
        start,
        end,
        error: {
          code: 'syntax-error',
          severity: 'error',
          from: start + (line.length - line.trimStart().length),
          to: start + line.trimEnd().length,
          args: header ? { token, hint: 'v1-header' } : { token, hint: 'v1-edge', title },
        },
      });
    }
    start = end + 1;
  }
  return found;
}

/** Parses and validates DSL v2 text. Never throws. */
export function parse(text: string): ParseResult {
  let result = new Analyzer(text).run();
  // The parser's recovery from a v1 line can run on into the next ones. Read the file again
  // without such lines, at the same offsets, so the rest gets only the errors of its own.
  let rest = text;
  const errors: Diagnostic[] = [];
  for (let pass = 0; pass < 3; pass++) {
    const old = versionOneLines(rest, result.diagnostics);
    if (old.length === 0) break;
    for (const { start, end, error } of old) {
      rest = rest.slice(0, start) + rest.slice(start, end).replace(/[^\r]/g, ' ') + rest.slice(end);
      errors.push(error);
    }
    result = new Analyzer(rest).run();
  }
  if (errors.length === 0) return result;
  result.diagnostics.push(...errors);
  result.diagnostics.sort((a, b) => a.from - b.from || a.to - b.to);
  return result;
}

/**
 * The text has errors and nothing left to draw. The preview keeps showing the last diagram it
 * could draw, and nothing is exported, so that a broken text never replaces a working picture.
 */
export function hasFatalError({ diagnostics, document }: ParseResult): boolean {
  return (
    diagnostics.some((d) => d.severity === 'error') &&
    document.nodes.length === 0 &&
    document.groups.length === 0
  );
}

class Analyzer {
  private readonly diagnostics: Diagnostic[] = [];
  private readonly elements = new Map<string, ElementSource>();
  private readonly stepRanges: SourceRange[] = [];
  private readonly references: Reference[] = [];
  private readonly stateChecks: PendingStateCheck[] = [];
  private readonly likeChecks: PendingLikeCheck[] = [];
  private readonly doc: DavDocument = {
    title: '',
    groups: [],
    nodes: [],
    steps: [],
  };
  private titleSeen = false;
  private readonly reportFn = (
    code: DiagnosticCode,
    severity: Severity,
    range: SourceRange,
    args: Record<string, string> = {},
  ): void => {
    this.report(code, severity, range, args);
  };

  constructor(private readonly text: string) {}

  run(): ParseResult {
    const tree = parseTree(this.text);
    const top = tree.topNode;

    this.collectSyntaxErrors(top);

    for (const node of childNodes(top)) {
      switch (node.name) {
        case 'Title':
          this.readTitle(node);
          break;
        case 'Group':
          this.readGroup(node, undefined);
          break;
        case 'Node':
          this.readNode(node, undefined);
          break;
        case 'Step':
          this.readStep(node);
          break;
      }
    }

    if (this.doc.steps.length === 0) {
      this.report('missing-step', 'error', { from: 0, to: 0 });
    }

    this.resolveReferences();

    this.diagnostics.sort((a, b) => a.from - b.from || a.to - b.to);
    return {
      document: this.doc,
      diagnostics: this.diagnostics,
      sourceMap: { elements: this.elements, steps: this.stepRanges },
    };
  }

  // ---------------------------------------------------------------------------
  // Syntax errors
  // ---------------------------------------------------------------------------

  private collectSyntaxErrors(top: SyntaxNode): void {
    const seen = new Set<number>();
    const cursor = top.cursor();
    const contentEnd = trimWhitespaceEnd(this.text).length;
    do {
      if (!cursor.type.isError) continue;
      if (seen.has(cursor.from)) continue;
      seen.add(cursor.from);

      if (cursor.from >= contentEnd) {
        // An EOF error after an earlier syntax error is usually a cascade of it.
        if (seen.size > 1) continue;
        const end = this.text.length;
        this.report('unexpected-eof', 'error', { from: end, to: end });
        continue;
      }
      const token =
        cursor.to > cursor.from
          ? sliceOf(this.text, cursor)
          : (/^\S+/.exec(this.text.slice(cursor.from))?.[0] ?? '');
      const shorten = (text: string) =>
        (text.length > 24 ? `${text.slice(0, 24)}…` : text).split('\n')[0] ?? '';
      // A second string after `code "Title"` on its line: the one-line form was given a title.
      const before = cursor.node.prevSibling;
      const title =
        cursor.node.parent?.name === 'Code' &&
        !cursor.node.parent.getChild('CodeFence') &&
        before?.name === 'String' &&
        token.startsWith('"') &&
        !this.text.slice(before.to, cursor.from).includes('\n')
          ? sliceOf(this.text, before)
          : undefined;
      this.report(
        'syntax-error',
        'error',
        { from: cursor.from, to: Math.max(cursor.to, cursor.from + token.length) },
        title === undefined
          ? { token: shorten(token) }
          : {
              token: shorten(token),
              hint: 'code-title',
              title: `"${shorten(title.slice(1, -1))}"`,
            },
      );
    } while (cursor.next());
  }

  // ---------------------------------------------------------------------------
  // Statements
  // ---------------------------------------------------------------------------

  private readTitle(node: SyntaxNode): void {
    const str = node.getChild('String');
    if (!str) return;
    if (this.titleSeen) {
      this.report('duplicate-title', 'warning', node);
    }
    this.titleSeen = true;
    this.doc.title = this.readString(str);
  }

  private readGroup(node: SyntaxNode, parentId: string | undefined): void {
    const idNode = node.getChild('Identifier');
    if (!idNode) return;
    const id = sliceOf(this.text, idNode);
    const attrs = this.readAttributes(node.getChild('Attributes'), 'group');

    const group: DavGroup = { id, label: this.readChildString(node, 'Label') ?? id };
    if (parentId) group.parentId = parentId;
    const icon = attrs.value('icon');
    if (icon !== undefined) group.icon = icon;
    const color = attrs.value('color');
    if (color !== undefined) group.color = color;
    const border = attrs.value('border');
    if (border !== undefined) group.border = border;
    // `group b like a`: the group this one is drawn like.
    const likeNode = node.getChild('Like')?.getChild('Identifier') ?? undefined;
    const likeTarget = likeNode ? sliceOf(this.text, likeNode) : undefined;
    if (likeNode && likeTarget !== undefined) {
      this.references.push({ id: likeTarget, range: rangeOf(likeNode), allowed: ['group'] });
    }

    const declared = this.declare({
      kind: 'group',
      id,
      from: node.from,
      to: node.to,
      idRange: rangeOf(idNode),
    });
    if (declared) {
      this.doc.groups.push(group);
      if (likeNode && likeTarget !== undefined) {
        this.likeChecks.push({ group, target: likeTarget, range: rangeOf(likeNode) });
      }
    }

    const body = node.getChild('GroupBody');
    if (!body) return;
    // Members of a rejected duplicate move up to the enclosing group: the model must stay a tree.
    const memberParent = declared ? id : parentId;
    for (const member of childNodes(body)) {
      if (member.name === 'Group') this.readGroup(member, memberParent);
      else if (member.name === 'Node') this.readNode(member, memberParent);
    }
  }

  private readNode(node: SyntaxNode, parentId: string | undefined): void {
    const idNode = node.getChild('Identifier');
    if (!idNode) return;
    const id = sliceOf(this.text, idNode);
    const attrs = this.readAttributes(node.getChild('Attributes'), 'node');

    const result: DavNode = {
      id,
      label: this.readChildString(node, 'Label') ?? id,
      icon: attrs.value('icon') ?? 'server',
      visible: attrs.value('visible') ?? true,
    };
    if (parentId) result.parentId = parentId;
    const sub = attrs.value('sub');
    if (sub !== undefined) result.sub = sub;
    const badge = attrs.value('badge');
    if (badge !== undefined) result.badge = badge;
    const color = attrs.value('color');
    if (color !== undefined) result.color = color;
    const mountAttr = attrs.get('mount');
    if (mountAttr !== undefined) {
      if (parentId) {
        result.mount = mountAttr.value;
      } else {
        this.report('attribute-not-applicable', 'warning', mountAttr.node, {
          name: 'mount',
          kind: 'node',
        });
      }
    }

    const declared = this.declare({
      kind: 'node',
      id,
      from: node.from,
      to: node.to,
      idRange: rangeOf(idNode),
    });
    if (declared) this.doc.nodes.push(result);
  }

  private readStep(node: SyntaxNode): void {
    const step: DavStep = {
      index: this.doc.steps.length,
      title: this.readChildString(node) ?? '',
      description: '',
      focus: [],
      states: [],
      animations: [],
      statics: [],
    };

    const body = node.getChild('StepBody');
    for (const stmt of body ? childNodes(body) : []) {
      switch (stmt.name) {
        case 'Focus':
          for (const ref of stmt.getChildren('Identifier')) {
            const id = sliceOf(this.text, ref);
            step.focus.push(id);
            this.references.push({ id, range: rangeOf(ref), allowed: ['node', 'group'] });
          }
          break;
        case 'State':
          this.readState(stmt, step);
          break;
        case 'Animate':
          this.readAnimate(stmt, step);
          break;
        case 'Static':
          this.readStatic(stmt, step);
          break;
      }
    }
    step.description = this.readDescList(body).join('\n');

    this.stepRanges.push({ from: node.from, to: node.to });
    this.doc.steps.push(step);
  }

  private readState(stmt: SyntaxNode, step: DavStep): void {
    const targetNode = stmt.getChild('Identifier');
    if (!targetNode) return;
    const target = sliceOf(this.text, targetNode);
    const attrsNode = stmt.getChild('Attributes');
    const attrs = this.readAttributes(attrsNode, 'state');
    if (attrsNode && attrsNode.getChildren('Attribute').length === 0) {
      this.report('empty-state', 'warning', stmt);
    }

    const override: StateOverride = { target };
    const visible = attrs.value('visible');
    if (visible !== undefined) override.visible = visible;
    const badge = attrs.value('badge');
    if (badge !== undefined) override.badge = badge;
    const color = attrs.value('color');
    if (color !== undefined) override.color = color;

    step.states.push(override);
    this.references.push({
      id: target,
      range: rangeOf(targetNode),
      allowed: ['node', 'group'],
    });
    this.stateChecks.push({ target, attrs: attrs.entries });
  }

  private readConnection<O extends 'animate' | 'static'>(
    stmt: SyntaxNode,
    owner: O,
  ): ParsedConnection<O> | undefined {
    const [fromNode, toNode] = stmt.getChildren('Identifier');
    const arrowNode = stmt.getChild('Arrow');
    if (!fromNode || !toNode || !arrowNode) return undefined;

    const arrowText = sliceOf(this.text, arrowNode);
    const arrow = ARROW_SPECS[arrowText] ?? DEFAULT_ARROW;
    // A response is read the way it travels: from the node named second to the node named first.
    const [sender, receiver] = 'response' in arrow ? [toNode, fromNode] : [fromNode, toNode];
    const from = sliceOf(this.text, sender);
    const to = sliceOf(this.text, receiver);
    if (from === to && (arrow.direction === 'bidirectional' || 'response' in arrow)) {
      this.report('invalid-self-arrow', 'error', arrowNode, {
        arrow: arrowText,
        suggestion: arrow.style === 'dashed' ? '..>' : '-->',
      });
    }

    const attrs = this.readAttributes(stmt.getChild('Attributes'), owner);
    const label = this.readChildString(stmt, 'EdgeLabel');
    const parsed: ParsedConnection<O> = {
      from,
      to,
      ends: [rangeOf(sender), rangeOf(receiver)],
      style: arrow.style,
      direction: arrow.direction,
      attrs,
    };
    if ('response' in arrow) parsed.response = true;
    // A label of whitespace only is none. Kept, it drew an empty label box on its line, gave a
    // packet a callout with a blank heading, and as a `static` label hid the `animate` label of
    // its pair.
    if (label !== undefined && !isBlank(label)) parsed.label = label;
    return parsed;
  }

  private readStatic(stmt: SyntaxNode, step: DavStep): void {
    const conn = this.readConnection(stmt, 'static');
    if (!conn) return;
    const link: StaticLink = {
      from: conn.from,
      to: conn.to,
      style: conn.style,
      direction: conn.direction,
    };
    if (conn.response) link.response = true;
    if (conn.label !== undefined) link.label = conn.label;
    const color = conn.attrs.value('color');
    if (color !== undefined) link.color = color;
    step.statics.push(link);
    this.referToEnds(conn, link);
  }

  /** The two ends of a line name a node or a group each (`resolveReferences`). */
  private referToEnds<O extends 'animate' | 'static'>(
    conn: ParsedConnection<O>,
    line: Animation | StaticLink,
  ): void {
    const allowed: ReadonlyArray<ElementKind> = ['node', 'group'];
    this.references.push(
      { id: conn.from, range: conn.ends[0], allowed, line },
      { id: conn.to, range: conn.ends[1], allowed, line },
    );
  }

  private readAnimate(stmt: SyntaxNode, step: DavStep): void {
    const conn = this.readConnection(stmt, 'animate');
    if (!conn) return;
    const { attrs } = conn;

    const animation: Animation = {
      from: conn.from,
      to: conn.to,
      style: conn.style,
      direction: conn.direction,
      parallel: attrs.value('parallel') ?? false,
    };
    if (conn.response) animation.response = true;
    if (conn.label !== undefined) animation.label = conn.label;
    const color = attrs.value('color');
    if (color !== undefined) animation.color = color;
    const icon = attrs.value('icon');
    if (icon !== undefined) animation.icon = icon;

    const descs: string[] = [];
    const attrDesc = attrs.value('desc');
    if (attrDesc !== undefined && attrDesc.length > 0) {
      descs.push(attrDesc);
    }
    const animateBody = stmt.getChild('AnimateBody');
    descs.push(...this.readDescList(animateBody));
    if (descs.length > 0) {
      animation.description = descs.join('\n');
    }

    let codeSeen = false;
    let lastCode: CodeBlock | undefined;
    const attrCode = attrs.get('code');
    if (attrCode !== undefined) {
      codeSeen = true;
      if (!isBlank(attrCode.value)) {
        lastCode = { body: attrCode.value };
      }
    }
    if (animateBody) {
      for (const child of childNodes(animateBody)) {
        if (child.name !== 'Code') continue;
        if (codeSeen) {
          this.report('duplicate-code', 'warning', child);
        }
        codeSeen = true;
        const parsed = this.readCode(child);
        if (parsed !== undefined) {
          lastCode = parsed;
        }
      }
    }
    if (lastCode !== undefined) {
      animation.code = lastCode;
    }

    step.animations.push(animation);
    this.referToEnds(conn, animation);
  }

  private readCode(node: SyntaxNode): CodeBlock | undefined {
    const langNode = node.getChild('CodeLang');
    const strNode = node.getChild('String');
    const fenceNode = node.getChild('CodeFence');

    let title: string | undefined;
    let body: string | undefined;

    if (fenceNode) {
      if (strNode) {
        title = this.readString(strNode);
      }
      body = unescapeCodeFence(sliceOf(this.text, fenceNode));
    } else if (strNode) {
      body = this.readString(strNode);
    }

    if (body === undefined || isBlank(body)) {
      return undefined;
    }

    const block: CodeBlock = { body };
    if (langNode) {
      block.lang = sliceOf(this.text, langNode);
    }
    if (title !== undefined) {
      block.title = title;
    }
    return block;
  }

  // ---------------------------------------------------------------------------
  // Shared readers
  // ---------------------------------------------------------------------------

  private readString(node: SyntaxNode): string {
    return readStringLiteral(this.text, node, this.reportFn);
  }

  private readChildString(node: SyntaxNode, wrapper?: string): string | undefined {
    const target = wrapper ? node.getChild(wrapper) : node;
    const str = target?.getChild('String');
    return str ? this.readString(str) : undefined;
  }

  private readDescList(container: SyntaxNode | null): string[] {
    if (!container) return [];
    const out: string[] = [];
    for (const child of childNodes(container)) {
      if (child.name === 'Desc') {
        const desc = this.readChildString(child);
        if (desc !== undefined) out.push(desc);
      }
    }
    return out;
  }

  private readAttributes<O extends AttrOwner>(node: SyntaxNode | null, owner: O): ParsedAttrs<O> {
    return readAttributes(this.text, node, owner, this.reportFn);
  }

  // ---------------------------------------------------------------------------
  // IDs and references
  // ---------------------------------------------------------------------------

  /** Registers an element ID. Returns false (and reports) when the ID is already taken. */
  private declare(source: ElementSource): boolean {
    if (this.elements.has(source.id)) {
      this.report('duplicate-id', 'error', source.idRange ?? source, { id: source.id });
      return false;
    }
    this.elements.set(source.id, source);
    return true;
  }

  private resolveReferences(): void {
    const broken = new Set<Animation | StaticLink>();
    for (const ref of this.references) {
      const target = this.elements.get(ref.id);
      if (!target) {
        this.report('undefined-reference', 'error', ref.range, { id: ref.id });
      } else if (!ref.allowed.includes(target.kind)) {
        this.report('reference-kind-mismatch', 'error', ref.range, {
          id: ref.id,
          actual: target.kind,
          expected: ref.allowed.join('|'),
        });
      } else {
        continue;
      }
      if (ref.line) broken.add(ref.line);
    }
    // An `animate` or `static` with such an end is ignored, as the specification says: kept, it
    // would light the node at its other end, hidden or not, and dim the rest of the step.
    if (broken.size > 0) {
      for (const step of this.doc.steps) {
        step.animations = step.animations.filter((a) => !broken.has(a));
        step.statics = step.statics.filter((s) => !broken.has(s));
      }
    }

    for (const check of this.stateChecks) {
      const target = this.elements.get(check.target);
      if (!target) continue;
      const applicable = STATE_ATTRIBUTES_BY_TARGET[target.kind];
      for (const [name, attr] of check.attrs) {
        if (!applicable.has(name)) {
          this.report('attribute-not-applicable', 'warning', attr.node, {
            name,
            kind: target.kind,
          });
        }
      }
    }

    if (this.likeChecks.length > 0) {
      // A name that is not a group has its own error above: such a like is not judged.
      const checks = this.likeChecks.filter(
        (check) => this.elements.get(check.target)?.kind === 'group',
      );
      const refusals = judgeLikes(
        new Map(this.doc.groups.map((g) => [g.id, g.parentId])),
        checks.map((check) => ({ id: check.group.id, target: check.target })),
      );
      const refuse = (check: PendingLikeCheck, refusal: LikeRefusal): void => {
        this.report('invalid-like', 'warning', check.range, {
          id: check.group.id,
          target: check.target,
          reason: refusal.reason,
          ...(refusal.copy !== undefined ? { copy: refusal.copy } : {}),
        });
      };
      // The likes that name the group itself or a group above or below it come first.
      checks.forEach((check, at) => {
        const refusal = refusals[at];
        if (refusal?.reason === 'relation') refuse(check, refusal);
      });
      checks.forEach((check, at) => {
        const refusal = refusals[at];
        if (refusal === undefined) check.group.like = check.target;
        else if (refusal.reason !== 'relation') refuse(check, refusal);
      });
    }
  }

  private report(
    code: DiagnosticCode,
    severity: Severity,
    range: SourceRange,
    args: Record<string, string> = {},
  ): void {
    this.diagnostics.push({ code, severity, from: range.from, to: range.to, args });
  }
}
