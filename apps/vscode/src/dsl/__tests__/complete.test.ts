import { describe, expect, it } from 'vitest';
import { computeCompletions, findAtOffset, parse } from '../index';

describe('findAtOffset', () => {
  const sample = [
    'group vpc "VPC" {',
    '  node web "Web" [icon: server]',
    '}',
    'node db "DB" [icon: database]',
    'step "Step 1" {',
    '  desc "Query"',
    '  focus web, db',
    '  state db [badge: "x"]',
    '  animate web --> db : "SELECT"',
    '}',
  ].join('\n');

  it('locates innermost element and step at offset', () => {
    const { sourceMap } = parse(sample);
    const webPos = sample.indexOf('node web') + 5;
    expect(findAtOffset(sourceMap, webPos)).toEqual({
      elementId: 'web',
      stepIndex: null,
    });

    const vpcPos = sample.indexOf('group vpc') + 6;
    expect(findAtOffset(sourceMap, vpcPos)).toEqual({
      elementId: 'vpc',
      stepIndex: null,
    });

    const stepPos = sample.indexOf('animate web') + 4;
    expect(findAtOffset(sourceMap, stepPos)).toEqual({
      elementId: null,
      stepIndex: 0,
    });
  });
});

describe('computeCompletions', () => {
  const dsl = 'group vpc "VPC" {\n  node api "API" [icon: router]\n}\nnode db "DB"\n';

  it('completes icon names after icon:', () => {
    const text = `${dsl}node x [icon: dat`;
    const res = computeCompletions(text, text.length);
    expect(res?.items.some((i) => i.label === 'database')).toBe(true);
  });

  it('completes color names after color:', () => {
    const text = `${dsl}node x [color: ye`;
    const res = computeCompletions(text, text.length);
    expect(res?.items.map((i) => i.label)).toContain('yellow');
  });

  const labelsAt = (text: string) =>
    computeCompletions(text, text.length, true)?.items.map((i) => i.label);

  it('completes attribute keys inside brackets', () => {
    expect(labelsAt(`${dsl}node x [`)).toEqual(expect.arrayContaining(['icon', 'badge', 'color']));
  });

  it('offers only the elements each statement accepts', () => {
    expect(labelsAt(`${dsl}step "s" {\n  static `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  static api ..> `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  animate `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  focus `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  state `)).toEqual(['api', 'db', 'vpc']);
  });

  it('offers nothing where a string or an arrow is expected', () => {
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db : `)).toBeUndefined();
    expect(labelsAt(`${dsl}step "s" {\n  animate api `)).toBeUndefined();
    expect(labelsAt(`${dsl}step "s" {\n  static api `)).toBeUndefined();
    expect(labelsAt(`${dsl}node a "focus on" `)).toBeUndefined();
  });

  it('completes inside attribute blocks that span lines', () => {
    expect(labelsAt(`${dsl}node x [\n  `)).toContain('icon');
    expect(labelsAt(`${dsl}node x [\n  `)).not.toContain('node');
    expect(labelsAt(`${dsl}step "s" {\n  state db [\n    color: `)).toContain('none');
  });

  it('describes color: none as clearing the declared color rather than restoring it', () => {
    const text = `${dsl}step "s" {\n  state db [color: `;
    const en = computeCompletions(text, text.length, true, 'en')?.items.find(
      (i) => i.label === 'none',
    );
    const ja = computeCompletions(text, text.length, true, 'ja')?.items.find(
      (i) => i.label === 'none',
    );
    expect(en?.detail).toContain('Clear declared color');
    expect(ja?.detail).toContain('宣言した色を');
    expect(ja?.detail).not.toContain('戻す');
  });

  it('starts a statement with the keywords its block holds, and with no id', () => {
    expect(labelsAt(dsl)).toEqual(['node', 'group', 'step', 'title']);
    expect(labelsAt(`${dsl}group g "G" {\n  `)).toEqual(['node', 'group']);
    expect(labelsAt(`${dsl}step "s" {\n  `)).toEqual([
      'desc',
      'focus',
      'state',
      'animate',
      'static',
    ]);
  });

  it('reads past a comment in an attribute block that spans lines', () => {
    expect(labelsAt(`${dsl}node x [\n  // TODO: pick one\n  `)).toContain('icon');
    expect(labelsAt(`${dsl}node x [\n  // was icon:\n  `)).toContain('icon');
    expect(labelsAt(`${dsl}node x [\n  // was icon:\n  `)).not.toContain('database');
  });

  it('completes code and desc inside AnimateBody and suppresses after keyword', () => {
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db {\n    `)).toEqual(['code', 'desc']);
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db {\n    co`)).toEqual(['code', 'desc']);
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db { co`)).toEqual(['code', 'desc']);
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db {\n    code `)).toBeUndefined();
    expect(labelsAt(`${dsl}step "s" {\n  animate api --> db {\n    code json `)).toBeUndefined();
  });

  it('suppresses completions inside unclosed code fences and resumes after closing fence', () => {
    const unclosed = `${dsl}step "s" {\n  animate api --> db {\n    code json \`\`\`\n      node `;
    expect(computeCompletions(unclosed, unclosed.length, true)).toBeNull();

    const betweenFences = `${dsl}step "s" {\n  animate api --> db {\n    code json \`\`\`\n      [icon: \n    \`\`\`\n  }\n}`;
    const insidePos = betweenFences.lastIndexOf('[icon: ') + '[icon: '.length;
    expect(computeCompletions(betweenFences, insidePos, true)).toBeNull();

    const afterClosedWithBracket = `${dsl}step "s" {\n  animate api --> db {\n    code text \`\`\`\n      [unbalanced\n    \`\`\`\n    `;
    expect(labelsAt(afterClosedWithBracket)).toEqual(['code', 'desc']);
  });

  it('excludes self, ancestors, and descendants when completing group like targets', () => {
    const nested = [
      'group outer "Outer" {',
      '  group mid like  "Mid" {',
      '    group inner "Inner" {',
      '      node a "A"',
      '    }',
      '  }',
      '}',
      'group peer "Peer" {',
      '  node b "B"',
      '}',
      'step "S" {',
      '  animate a --> b',
      '}',
    ].join('\n');
    const pos = nested.indexOf('mid like ') + 'mid like '.length;
    const result = computeCompletions(nested, pos, true);
    const labels = result?.items.map((i) => i.label) ?? [];
    expect(labels).toContain('peer');
    expect(labels).not.toContain('mid');
    expect(labels).not.toContain('outer');
    expect(labels).not.toContain('inner');
  });

  it('offers as like targets only the groups with which the checker keeps every like', () => {
    const doc = [
      'group a "A" {',
      '  group a1 "A1" {',
      '    node x1 "x"',
      '  }',
      '  group a2 like a1 "A2" {',
      '    node x2 "x"',
      '  }',
      '}',
      'group b like a "B" {',
      '  group b1 "B1" {',
      '    node y1 "y"',
      '  }',
      '  group b2 "B2" {',
      '    node y2 "y"',
      '  }',
      '}',
      'group c "C" {',
      '  node z "z"',
      '}',
      'step "S" {',
      '  animate x1 --> z',
      '}',
    ].join('\n');
    /** What is offered where `line` gets `added` after its group's name; `null` for no list. */
    const offered = (line: string, added: string, explicit = true): string[] | null => {
      const at = doc.indexOf(line) + line.indexOf(' "');
      const text = doc.slice(0, at) + added + doc.slice(at);
      const list = computeCompletions(text, at + added.length, explicit);
      if (!list) return null;
      // every name offered after `like` is one the checker takes without a warning
      if (added.endsWith('like ')) {
        for (const item of list.items) {
          const taken = text.slice(0, list.from) + item.label + text.slice(list.to);
          expect(parse(taken).diagnostics, `${line} like ${item.label}`).toEqual([]);
        }
      }
      return list.items.map((i) => i.label);
    };
    // a group inside a copy is not named: its match in the original is
    expect(offered('group c "C"', ' like ')).toEqual(['a', 'a1', 'a2', 'b']);
    // a like inside a copy is not written: the copy takes the likes of its original
    expect(offered('group b2 "B2"', ' like ')).toEqual([]);
    expect(offered('group b2 "B2"', ' ')).toBeNull();
    expect(offered('group b2 "B2"', ' l', false)).toBeNull();
    // a like that would make a copy of the group around a like written further down (a2's)
    expect(offered('group a "A"', ' like ')).toEqual([]);
    // a like that would close a circle with one written further down (a2 like a1)
    expect(offered('group a1 "A1"', ' like ')).toEqual(['c']);
    expect(offered('group c "C"', ' ')).toEqual(['like']);
  });

  it('offers like after the identifier of a group, and nothing where a label may follow', () => {
    const head = 'group tokyo "Tokyo" {}\n';
    const at = (line: string, explicit: boolean): string[] | undefined =>
      computeCompletions(`${head}${line}`, head.length + line.length, explicit)?.items.map(
        (i) => i.label,
      );
    expect(at('group osaka l', false)).toEqual(['like']);
    expect(at('group osaka ', true)).toEqual(['like']);
    expect(at('group osaka ', false)).toBeUndefined();
    expect(at('group osaka like t', false)).toEqual(['tokyo']);
    // After the group it names, the label or the block follows: no word of the language.
    expect(at('group osaka like tokyo ', true)).toBeUndefined();
    expect(at('group ', true)).toBeUndefined();
  });
});
