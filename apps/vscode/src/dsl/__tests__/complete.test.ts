import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { emptyStrings } from '../complete';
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

  it('offers the elements after every arrow, with or without a space and a word begun', () => {
    for (const arrow of ['-->', '..>', '<->', '<.>', '<--', '<..']) {
      for (const after of [' ', '', ' d', 'd']) {
        const at = `${dsl}step "s" {\n  animate api ${arrow}${after}`;
        expect(labelsAt(at), JSON.stringify(arrow + after)).toEqual(['api', 'db', 'vpc']);
      }
      // After the second element, or a word and a space more, the connection needs no id.
      expect(labelsAt(`${dsl}step "s" {\n  animate api ${arrow} db `), arrow).toBeUndefined();
    }
  });

  it('offers an id of focus after the keyword and after a comma only', () => {
    expect(labelsAt(`${dsl}step "s" {\n  focus api, `)).toEqual(['api', 'db', 'vpc']);
    expect(labelsAt(`${dsl}step "s" {\n  focus api,d`)).toEqual(['api', 'db', 'vpc']);
    // After an id a comma or the end of the statement follows: `focus api db` is no statement.
    expect(labelsAt(`${dsl}step "s" {\n  focus api `)).toBeUndefined();
    // The keyword typed in full is the keyword, not a place for an id that would replace it.
    expect(labelsAt(`${dsl}step "s" {\n  focus`)).toContain('focus');
  });

  it('reads a group or a node named code as a name, not as a keyword', () => {
    // `code` is a statement inside `animate { }` only.
    expect(labelsAt(`${dsl}group code [bad:] {\n  `)).toEqual(['node', 'group']);
    expect(labelsAt(`node code "C"\nnode a "A"\nstep "s" {\n  animate a --> code "bad" [`)).toEqual(
      ['icon', 'color', 'parallel', 'desc', 'code'],
    );
  });

  it('offers the values of an attribute only where it applies', () => {
    const none = [
      `${dsl}node x [border: `,
      `${dsl}node x [mount: `,
      `${dsl}group g "G" [visible: `,
      `${dsl}step "s" {\n  static api --> db [parallel: `,
      `${dsl}step "s" {\n  state vpc [visible: `,
    ];
    for (const text of none) expect(labelsAt(text), text).toBeUndefined();
    expect(labelsAt(`${dsl}group g "G" {\n  node x [mount: `)).toEqual(['border']);
    expect(labelsAt(`${dsl}group g "G" [border: `)).toEqual(['solid', 'dashed']);
    expect(labelsAt(`${dsl}step "s" {\n  state db [visible: `)).toEqual(['true', 'false']);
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

  it('reads the block and the statement of a "[" as the grammar does, on any line', () => {
    // Read from the start of each line, these were lost: a statement on one line with its
    // block, over two lines, or after a space the grammar skips as it skips any other.
    const nodeKeys = ['icon', 'sub', 'badge', 'color', 'mount', 'visible'];
    expect(labelsAt('group edge "Edge" { node gw "Gateway" [')).toEqual(nodeKeys);
    expect(labelsAt('node a\nnode b\nstep "Call" { animate a --> b [')).toEqual([
      'icon',
      'color',
      'parallel',
      'desc',
      'code',
    ]);
    expect(labelsAt('node a\nstep "Mark" { state a [')).toEqual(['badge', 'color', 'visible']);
    expect(labelsAt('node a\nstep "Mark" { state a [color: ')).toContain('none');
    expect(labelsAt('node a\nnode b\nstep "Wire" { static a --> b [')).toEqual(['color']);
    expect(labelsAt('node gw "Gateway"\n  [')).toEqual(nodeKeys.filter((k) => k !== 'mount'));
    const stepKeywords = ['desc', 'focus', 'state', 'animate', 'static'];
    expect(labelsAt('node a\n\u3000step "S" {\n  ')).toEqual(stepKeywords);
    expect(labelsAt('node a\n\u00a0step "S" {\n  ')).toEqual(stepKeywords);
    expect(labelsAt('group out {\n\u3000\u3000group inner {\n    ')).toEqual(['node', 'group']);
    expect(labelsAt('group\n  g {\n  ')).toEqual(['node', 'group']);
    expect(labelsAt('node a\nnode b\nstep "S" {\n  animate a --> b\n    : "x" {\n    ')).toEqual([
      'code',
      'desc',
    ]);
    // A name typed as far as a keyword is not read as that keyword.
    expect(labelsAt('group g {\n  node step')).toBeUndefined();
  });

  it('keeps the block a statement of another block is misplaced in', () => {
    // The tree recovers from such a statement by closing the block there, or by reading on into
    // the next statement; the braces and the keywords before them do neither.
    const stepKeywords = ['desc', 'focus', 'state', 'animate', 'static'];
    expect(labelsAt('step "s" {\n  node x\n  ')).toEqual(stepKeywords);
    expect(labelsAt('node a\nnode b\nstep "s" {\n  animate a --> b {\n    node x\n    ')).toEqual([
      'code',
      'desc',
    ]);
    expect(labelsAt('node a\nstep "s" {\n  group g like\n}\nstep "t" {\n  ')).toEqual(stepKeywords);
    expect(labelsAt('node a\nstep "s" {\n  group g like\n  state a [')).toEqual([
      'badge',
      'color',
      'visible',
    ]);
    // A state with no name yet: the attributes of a state.
    expect(labelsAt('node a\nstep "s" {\n  state [')).toEqual(['badge', 'color', 'visible']);
  });

  it('offers no attribute that the checker warns about where it is taken', () => {
    const states = 'group g {\n  node gw\n}\nstep "S" {\n  state ';
    const cases = {
      'node gw "Gateway" [': ['icon', 'sub', 'badge', 'color', 'visible'],
      'group g {\n  node gw "Gateway" [': ['icon', 'sub', 'badge', 'color', 'mount', 'visible'],
      [`${states}g [`]: ['color'],
      [`${states}gw [`]: ['badge', 'color', 'visible'],
    };
    const values: Record<string, string> = {
      icon: 'server',
      sub: '"x"',
      badge: '"x"',
      color: 'red',
      mount: 'border',
      visible: 'true',
    };
    for (const [text, keys] of Object.entries(cases)) {
      expect(labelsAt(text)).toEqual(keys);
      for (const key of keys) {
        const taken = `${text}${key}: ${values[key]}]\n${'}\n'.repeat(text.split('{').length - 1)}`;
        const warned = parse(taken).diagnostics.filter((d) => d.code.startsWith('attribute'));
        expect(warned, `${text} ${key}`).toEqual([]);
      }
    }
  });

  it('empties the strings before the cursor in one pass, as the regexes it stands for', () => {
    const unit = fc.constantFrom('"', '\\', 'a', ' ', '\n', '\r', '\u2028', '/', '`');
    fc.assert(
      fc.property(fc.string({ unit, maxLength: 24 }), (s) => {
        expect(emptyStrings(s, true)).toBe(s.replace(/"(?:[^"\\\n]|\\.)*"/g, '""'));
        expect(emptyStrings(s, false)).toBe(s.replace(/"(?:[^"\\]|\\.)*"/g, '""'));
      }),
      { numRuns: 5000 },
    );
    // After a quote that never closes, the regexes read to the end from each escaped quote:
    // 40,000 of them took 1.4 to 1.9 s for each list asked for.
    const fill = '\\"'.repeat(40_000);
    for (const text of [
      `node api "API" [\n  // "${fill}\n  icon: `,
      `node api\nnode db\nstep "s" {\n  animate api --> db {\n    code \`\`\`"${fill}\`\`\` `,
      `node api\nnode db\nstep "s" {\n  animate api --> db { code \`\`\`"${fill}\`\`\` } `,
    ]) {
      const start = performance.now();
      computeCompletions(text, text.length, true);
      expect(performance.now() - start).toBeLessThan(300);
    }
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
