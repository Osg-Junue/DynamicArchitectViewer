import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { format, formatDiagnostic, parse } from '../dsl';
import { DIAGNOSTIC_CODES } from '../dsl/diagnostics';
import {
  ARROW_TOKENS,
  ATTRIBUTE_SCHEMA,
  type AttrOwner,
  type AttrType,
  STATE_ATTRIBUTES_BY_TARGET,
} from '../dsl/schema';
import { computeLayout } from '../layout';
import { likeBroken } from '../layout/__tests__/drawnAlike';
import { COLOR_NAMES, ICON_NAMES, KEYWORD_NAMES } from '../model/types';
import { resolveView } from '../scene';

/**
 * docs/reference/specification.md is the reference an agent writes from, so what it enumerates has to be
 * what the language has: no word, attribute or diagnostic missing, and none that is not there.
 */
const ROOT = resolve(__dirname, '../../../..');
const spec = readFileSync(join(ROOT, 'docs/reference/specification.md'), 'utf8').replace(
  /\r\n/g,
  '\n',
);

const inlineCode = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1] ?? '');

/** A section, from its heading to the next heading of the same level or a higher one. */
function section(heading: string): string {
  const match = new RegExp(`^(#+) ${heading.replace(/[.*+?^${}()|[\]\\`]/g, '\\$&')}$`, 'm').exec(
    spec,
  );
  expect(match, heading).not.toBeNull();
  const level = match?.[1]?.length ?? 2;
  const rest = spec.slice((match?.index ?? 0) + (match?.[0].length ?? 0));
  const next = new RegExp(`^#{1,${level}} `, 'm').exec(rest);
  return next ? rest.slice(0, next.index) : rest;
}

/** The body rows of the tables of a text, as their cells. */
function rows(text: string): string[][] {
  return text
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('| :--'))
    .map((line) =>
      line
        .slice(2, -2)
        .split(' | ')
        .map((cell) => cell.trim()),
    );
}

/** The rows of a section's tables whose first cell is code, keyed by that code. */
function codeRows(text: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const row of rows(text)) {
    const [first = '', ...rest] = row;
    const code = /^`([^`]+)`$/.exec(first)?.[1];
    if (code !== undefined) out.set(code, rest);
  }
  return out;
}

const TYPE_NAMES: Record<AttrType, string> = {
  string: 'string',
  bool: 'boolean',
  color: 'color',
  stateColor: 'color, or `none`',
  icon: 'icon',
  border: 'border',
  mount: 'mount',
};

describe('docs/reference/specification.md', () => {
  it('names exactly the keywords', () => {
    const keyword = rows(section('Lexical structure')).find(([name]) => name === 'Keyword');
    expect(inlineCode(keyword?.[1] ?? '')).toEqual([...KEYWORD_NAMES]);
  });

  it('names exactly the types the attributes take', () => {
    const [, ...types] = rows(section('Attributes')).map(([type = '']) => type);
    // The type of a color in `state` is the color row, which names `none` for state.
    const taken = Object.values(ATTRIBUTE_SCHEMA).flatMap((schema) =>
      Object.values(schema).map((type) => (type === 'stateColor' ? 'color' : TYPE_NAMES[type])),
    );
    expect([...types].sort()).toEqual([...new Set(taken)].sort());
  });

  it('names exactly the colors, and `none` for state', () => {
    const color = rows(section('Attributes')).find(([name]) => name === 'color');
    expect(inlineCode(color?.[1] ?? '')).toEqual([...COLOR_NAMES, 'state', 'none']);
  });

  it('names exactly the icons', () => {
    const icons = section('`node`')
      .split('\n')
      .filter((line) => line.startsWith('- **'))
      .flatMap(inlineCode);
    expect(icons).toEqual([...ICON_NAMES]);
    expect(section('`node`')).toContain(`The ${ICON_NAMES.length} icons`);
  });

  it.each([
    ['node', '`node`'],
    ['group', '`group`'],
    ['animate', '`animate`'],
    ['static', '`static`'],
  ] as const)('gives %s exactly its attributes, with their types', (owner: AttrOwner, heading) => {
    const attributes = codeRows(section(heading));
    const schema = ATTRIBUTE_SCHEMA[owner];
    // The rows of attributes, and not those of arrows, which the same sections have.
    const written = [...attributes.keys()].filter((name) => /^[a-z]+$/.test(name));
    expect(written).toEqual(Object.keys(schema));
    for (const [name, type] of Object.entries(schema)) {
      expect(attributes.get(name)?.[0], name).toBe(TYPE_NAMES[type]);
    }
  });

  it('gives state exactly its attributes, and says where each applies', () => {
    const attributes = codeRows(section('`state`'));
    expect([...attributes.keys()]).toEqual(Object.keys(ATTRIBUTE_SCHEMA.state));
    for (const [name, [type = '', ...cells]] of attributes) {
      expect(type, name).toBe(TYPE_NAMES[ATTRIBUTE_SCHEMA.state[name] as AttrType]);
      const kinds = ['node', 'group'] as const;
      kinds.forEach((kind, i) => {
        expect(cells[i] !== 'Not applicable', `${name} on a ${kind}`).toBe(
          STATE_ATTRIBUTES_BY_TARGET[kind].has(name),
        );
      });
    }
  });

  it('gives exactly the arrows of animate and static', () => {
    for (const heading of ['`animate`', '`static`']) {
      const arrows = [...codeRows(section(heading)).keys()].filter((code) =>
        ARROW_TOKENS.includes(code as never),
      );
      expect(arrows, heading).toEqual([...ARROW_TOKENS]);
    }
  });

  it('lists exactly the diagnostics', () => {
    const listed = [...codeRows(section('Diagnostics')).keys()];
    expect([...listed].sort()).toEqual([...DIAGNOSTIC_CODES].sort());
  });

  it('has examples that are valid syntax', () => {
    const examples = [...spec.matchAll(/^(`{3,4})dav\n([\s\S]*?)^\1$/gm)].map((m) => m[2] ?? '');
    expect(examples.length).toBeGreaterThan(0);
    for (const example of examples) {
      const trimmed = example.trim();
      const text = trimmed.startsWith('static ')
        ? `step "S" {\n${example}\n}\n`
        : example.includes('step ')
          ? example
          : `${example.trimEnd()}\nstep "S" {}\n`;
      const syntax = parse(text).diagnostics.filter((d) =>
        ['syntax-error', 'unexpected-eof', 'invalid-escape'].includes(d.code),
      );
      expect(syntax, example).toEqual([]);
    }
  });
});

/** What the specification says the language does, beyond its lists. */
describe('the language as docs/reference/specification.md describes it', () => {
  const codes = (text: string) => parse(text).diagnostics.map((d) => d.code);
  const foot = '\nstep "S" {}\n';

  it('reads tokens as the lexical structure says', () => {
    const multi = parse(`node a\n  "Label"\n  [icon: api]${foot}`);
    expect(multi.diagnostics).toEqual([]);
    expect(multi.document.nodes[0]).toMatchObject({ label: 'Label', icon: 'api' });
    expect(codes(`node\u3000a\nnode Node\nnode code\nnode _x9${foot}`)).toEqual([]);
    expect(codes(`node a [icon: api,]${foot}`)).toEqual([]);
    expect(codes(`// c\nnode a${foot}`)).toEqual([]);
    expect(codes(`node a "x\\q"${foot}`)).toEqual(['invalid-escape']);
    // What Unicode counts as whitespace is whitespace; the zero-width space and U+FEFF are not.
    expect(codes(`node\u00a0a\u2028node\u205fb${foot}`)).toEqual([]);
    expect(codes(`node\u200ba${foot}`)).toContain('syntax-error');
    expect(codes(`node\ufeffa${foot}`)).toContain('syntax-error');
    expect(codes(`node a${foot}\ufeff`)).toEqual(['syntax-error']);
  });

  it('reports what the grammar does not allow', () => {
    expect(codes('node a\n')).toEqual(['missing-step']);
    expect(codes(`dav 1\nnode a${foot}`)).toContain('syntax-error');
    expect(codes(`node a [sub: "x"] [visible: true]${foot}`)).toContain('syntax-error');
    expect(codes(`node a\nnode b\na --> b : "L"${foot}`)).toContain('syntax-error');
    expect(codes(`node a : "L"${foot}`)).toContain('syntax-error');
    expect(codes('node a [icon: api')).toContain('unexpected-eof');
  });

  it('checks attribute values as the attributes section says', () => {
    expect(codes(`node a [sub: #fff]${foot}`)).toEqual(['invalid-attribute-value']);
    expect(codes(`node a [color: #fff]${foot}`)).toEqual(['invalid-color']);
    expect(codes(`node a [color: none]${foot}`)).toEqual(['invalid-color']);
    expect(codes(`node a [visible: 1]${foot}`)).toEqual(['invalid-attribute-value']);
    expect(codes(`node a [color: BLUE, icon: API]${foot}`)).toEqual([]);
    expect(codes(`node a [desc: "x"]${foot}`)).toEqual(['unknown-attribute']);
    const twice = parse(`node a [sub: "1", sub: "2"]${foot}`);
    expect(twice.diagnostics.map((d) => d.code)).toEqual(['duplicate-attribute']);
    expect(twice.document.nodes[0]?.sub).toBe('2');
    // An attribute the statement does not take is not counted as given twice.
    expect(codes(`node a [foo: 1, foo: 2]${foot}`)).toEqual([
      'unknown-attribute',
      'unknown-attribute',
    ]);
    // Within two letters of a name, or one for a name of three letters or fewer.
    const [near] = parse(`node a [icon: databse]${foot}`).diagnostics;
    expect(near && formatDiagnostic(near)).toContain('did you mean "database"');
    const [far] = parse(`node a [color: rde]${foot}`).diagnostics;
    expect(far && formatDiagnostic(far)).not.toContain('did you mean');
  });

  it('counts declarations in the order of the file', () => {
    const moved = parse(`group x {}\ngroup g {\n  group x {\n    node n\n  }\n}${foot}`);
    expect(moved.diagnostics.map((d) => d.code)).toEqual(['duplicate-id']);
    expect(moved.document.nodes[0]?.parentId).toBe('g');
  });

  it('checks animate and static references and self-loops', () => {
    const step = (body: string) => `group g {}\nnode a\nnode b\nstep "s" {\n${body}}\n`;
    expect(codes(step('  animate a ..> b\n'))).toEqual([]);
    expect(codes(step('  animate a <.> b\n'))).toEqual([]);
    expect(codes(step('  static a ..> b : "Repl"\n'))).toEqual([]);
    expect(codes(step('  animate a <-> a\n'))).toEqual(['invalid-self-arrow']);
    expect(codes(step('  animate a <.> a\n'))).toEqual(['invalid-self-arrow']);
    expect(codes(step('  static a <-> a\n'))).toEqual(['invalid-self-arrow']);
    expect(codes(step('  static a <.> a\n'))).toEqual(['invalid-self-arrow']);
    expect(codes(step('  animate a --> g\n'))).toEqual([]);
    expect(codes(step('  animate g --> a\n'))).toEqual([]);
    expect(codes(step('  animate g --> g\n'))).toEqual([]);
    expect(codes(step('  animate g <-> g\n'))).toEqual(['invalid-self-arrow']);
    expect(codes(step('  static a --> g\n'))).toEqual([]);
    expect(codes(step('  animate a --> ghost\n'))).toEqual(['undefined-reference']);
    expect(codes(step('  static a --> ghost\n'))).toEqual(['undefined-reference']);
  });

  it('checks group like references and invalid-like hierarchy rules', () => {
    expect(codes(`group a { node x }\ngroup b like a { node y }${foot}`)).toEqual([]);
    expect(codes(`group b like a { node y }\ngroup a { node x }${foot}`)).toEqual([]);
    expect(codes(`group a like missing { node x }${foot}`)).toEqual(['undefined-reference']);
    expect(codes(`node n\ngroup a like n { node x }${foot}`)).toEqual(['reference-kind-mismatch']);
    expect(codes(`group a like a { node x }${foot}`)).toEqual(['invalid-like']);
    expect(codes(`group p {\n  group c like p { node x }\n}${foot}`)).toEqual(['invalid-like']);
    expect(codes(`group p like c {\n  group c { node x }\n}${foot}`)).toEqual(['invalid-like']);
    // A group written `like` another is a copy: it takes the inside of its original, likes included.
    const zones = (inA: string, inB: string, after = ''): string =>
      `group a {\n  group a1 { node x1 }\n  group a2${inA} { node x2 }\n}\ngroup b like a {\n  group b1 { node y1 }\n  group b2${inB} { node y2 }\n}${after}${foot}`;
    expect(codes(zones(' like a1', ''))).toEqual([]);
    expect(codes(zones(' like a1', ' like b1'))).toEqual(['invalid-like']);
    expect(codes(zones('', ' like a2'))).toEqual(['invalid-like']);
    expect(codes(zones('', '', '\ngroup c like b1 { node z }'))).toEqual(['invalid-like']);
    expect(codes(zones(' like b2', ''))).toEqual(['invalid-like']);
    expect(codes(zones('', '', '\ngroup c like a1 { node z }'))).toEqual([]);
    expect(codes(zones('', '', '\ngroup c like b { node z }'))).toEqual([]);
    // Likes that turn in a circle: the one written last is ignored.
    const ring = (...likes: string[]): string =>
      `${likes.map((to, i) => `group g${i} like ${to} { node n${i} }`).join('\n')}${foot}`;
    expect(codes(ring('g1', 'g0'))).toEqual(['invalid-like']);
    expect(codes(ring('g1', 'g2', 'g0'))).toEqual(['invalid-like']);
    // A row (each like the one before) and a fan (two like one) turn in no circle.
    const three = (likeOfC: string): string =>
      `group a { node x }\ngroup b like a { node y }\ngroup c like ${likeOfC} { node z }${foot}`;
    expect(codes(three('b'))).toEqual([]);
    expect(codes(three('a'))).toEqual([]);
    // A group drawn like another that holds a group drawn like the first would hold itself.
    expect(
      codes(`group a like b { node x }\ngroup b {\n  group c like a { node y }\n}${foot}`),
    ).toEqual(['invalid-like']);
  });

  it('stands groups written like one another as the like section says', () => {
    // Siblings stand one above the other in the order they are written, at the same width; so do
    // siblings drawn like one another by way of groups under another parent: written `like`
    // the same group, or `like` groups that are themselves joined by likes.
    const sites = (spelling: 'star' | 'row' | 'kin'): string => {
      const region = (id: string, like: string, label: string): string =>
        `  group ${id}${like} "${label}" {\n    node ${id}_app "App" [icon: server]\n    node ${id}_db "DB" [icon: database]\n  }`;
      return [
        'node user "User" [icon: users]',
        'group east "East" {',
        region('e1', '', 'Zone 1'),
        region('e2', ' like e1', 'Zone 2'),
        '}',
        'group west "West" {',
        region('w1', ' like e1', 'Zone 1'),
        region('w2', { star: ' like e1', row: ' like w1', kin: ' like e2' }[spelling], 'Zone 2'),
        region('w3', ' like e1', 'Zone 3'),
        '}',
        'step "Flow" {',
        ...['e1', 'e2', 'w1', 'w2', 'w3'].flatMap((z) => [
          `  animate user --> ${z}_app`,
          `  animate ${z}_app --> ${z}_db`,
        ]),
        '}',
      ].join('\n');
    };
    for (const spelling of ['star', 'row', 'kin'] as const) {
      const { document, diagnostics } = parse(sites(spelling));
      expect(diagnostics).toEqual([]);
      const layout = computeLayout(document);
      expect(likeBroken(document, layout), spelling).toEqual({
        notAlike: [],
        apart: [],
        beside: [],
      });
      // the three zones of West in one column, in the order written
      const [w1, w2, w3] = ['w1', 'w2', 'w3'].map((id) => layout.groups[id]);
      expect(w1 && w2 && w3).toBeTruthy();
      if (!w1 || !w2 || !w3) continue;
      expect([w2.x, w3.x]).toEqual([w1.x, w1.x]);
      expect(w1.y + w1.height).toBeLessThanOrEqual(w2.y);
      expect(w2.y + w2.height).toBeLessThanOrEqual(w3.y);
    }
  });

  it('ends the last of the groups written like one another where the like section says', () => {
    // Those with another of them below are of the same height as well; the last of them ends
    // where what it holds ends, and keeps no room for an empty place below all its parts.
    const region = (id: string, like: string, zones: string[]): string =>
      [
        `group ${id}${like} "${id}" {`,
        ...zones.map((z, i) => {
          // a `like` between the zones is written in the original alone
          const likeOf = like === '' && i > 0 ? ` like ${id}_${zones[0]}` : '';
          return `  group ${id}_${z}${likeOf} "AZ ${z}" {\n    node ${id}_${z}_api "API" [icon: api]\n  }`;
        }),
        '}',
      ].join('\n');
    const { document, diagnostics } = parse(
      [
        'node user "User" [icon: users]',
        region('tokyo', '', ['a', 'c']),
        region('osaka', ' like tokyo', ['a']),
        region('nagoya', ' like tokyo', ['a']),
        'step "Flow" {',
        ...['tokyo_a', 'tokyo_c', 'osaka_a', 'nagoya_a'].map((z) => `  animate user --> ${z}_api`),
        '}',
      ].join('\n'),
    );
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(likeBroken(document, layout)).toEqual({ notAlike: [], apart: [], beside: [] });
    const [tokyo, osaka, nagoya, zone] = ['tokyo', 'osaka', 'nagoya', 'tokyo_c'].map(
      (id) => layout.groups[id],
    );
    expect(tokyo && osaka && nagoya && zone).toBeTruthy();
    if (!tokyo || !osaka || !nagoya || !zone) return;
    // one column, in the order written, at the same width
    expect([osaka.x, nagoya.x]).toEqual([tokyo.x, tokyo.x]);
    expect([osaka.width, nagoya.width]).toEqual([tokyo.width, tokyo.width]);
    expect(tokyo.y + tokyo.height).toBeLessThanOrEqual(osaka.y);
    expect(osaka.y + osaka.height).toBeLessThanOrEqual(nagoya.y);
    // Osaka has Nagoya below it, and keeps the place of the zone it lacks; Nagoya keeps none
    expect(osaka.height).toBe(tokyo.height);
    expect(tokyo.height - nagoya.height).toBeGreaterThan(zone.height - 1);
  });

  it('stands groups written like one another in a row only where the like section says', () => {
    // They stand in a row only where every two of them are stages of a pipeline, in every group
    // drawn like their parent as well; otherwise all of them stand one above the other in the
    // order written where their likes are written.
    const layoutOf = (dsl: string) => {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      const layout = computeLayout(document);
      expect(likeBroken(document, layout)).toEqual({ notAlike: [], apart: [], beside: [] });
      return layout;
    };
    const column = (layout: ReturnType<typeof computeLayout>, ids: string[]): void => {
      const rects = ids.map((id) => layout.groups[id]);
      for (let i = 1; i < rects.length; i++) {
        const upper = rects[i - 1];
        const lower = rects[i];
        expect(upper && lower, ids.join(' ')).toBeTruthy();
        if (!upper || !lower) return;
        expect(lower.x, `${ids[i]} under ${ids[i - 1]}`).toBe(upper.x);
        expect(upper.y + upper.height).toBeLessThanOrEqual(lower.y);
      }
    };
    const zone = (id: string, like: string, nodes: string[]): string =>
      `  group ${id}${like ? ` like ${like}` : ''} "${id}" {\n${nodes.map((n) => `    node ${n}`).join('\n')}\n  }`;
    // One stage feeds two: not every two of the three are stages of a pipeline.
    column(
      layoutOf(
        [
          'node user "User" [icon: users]',
          'group plant "Plant" {',
          zone('ingest', '', ['i_worker [icon: server]', 'i_queue [icon: queue]']),
          zone('orders', 'ingest', ['o_worker [icon: server]', 'o_queue [icon: queue]']),
          zone('billing', 'ingest', ['b_worker [icon: server]', 'b_queue [icon: queue]']),
          '}',
          'step "Run" {',
          ...['user --> i_worker', 'i_worker --> i_queue', 'i_queue --> o_worker']
            .concat(['i_queue --> b_worker', 'o_worker --> o_queue', 'b_worker --> b_queue'])
            .map((l) => `  animate ${l}`),
          '}',
        ].join('\n'),
      ),
      ['ingest', 'orders', 'billing'],
    );
    // Two zones fed alike in Tokyo, stages of a pipeline in Osaka, the copy that leads (one node
    // more): not a pipeline in every parent, so one above the other in both, as written.
    const sites = (osakaLines: string[]): string =>
      [
        'node app "App" [icon: server]',
        'group tokyo "Tokyo" {',
        zone('t_a', '', ['t_a_db [icon: database]']),
        zone('t_b', 't_a', ['t_b_db [icon: database]']),
        '}',
        'group osaka like tokyo "Osaka" {',
        zone('o_a', '', ['o_a_db [icon: database]', 'o_a_log [icon: storage]']),
        zone('o_b', '', ['o_b_db [icon: database]']),
        '}',
        'step "Write" {',
        '  animate app --> t_a_db',
        '  animate app --> t_b_db',
        ...osakaLines.map((l) => `  animate ${l}`),
        '}',
      ].join('\n');
    const pipedInCopy = layoutOf(sites(['o_a_db --> o_a_log', 'o_a_log --> o_b_db']));
    column(pipedInCopy, ['t_a', 't_b']);
    column(pipedInCopy, ['o_a', 'o_b']);
    // Stages of a pipeline in both parents stand in a row.
    const staged = layoutOf(
      [
        'node app "App" [icon: server]',
        'group tokyo "Tokyo" {',
        zone('t_a', '', ['t_a_job [icon: function]']),
        zone('t_b', 't_a', ['t_b_job [icon: function]']),
        '}',
        'group osaka like tokyo "Osaka" {',
        zone('o_a', '', ['o_a_job [icon: function]']),
        zone('o_b', '', ['o_b_job [icon: function]']),
        '}',
        'step "Run" {',
        ...['app --> t_a_job', 't_a_job --> t_b_job', 'app --> o_a_job', 'o_a_job --> o_b_job'].map(
          (l) => `  animate ${l}`,
        ),
        '}',
      ].join('\n'),
    );
    const [a, b] = ['t_a', 't_b'].map((id) => staged.groups[id]);
    expect(a && b && a.x + a.width <= b.x && a.y === b.y).toBe(true);
    // A group built alike without `like` is no copy: the lines of West, which feed its two zones
    // from outside, keep the stages of East in a row.
    const twin = layoutOf(
      [
        'node src "Sources" [icon: users]',
        'group east "East" {',
        zone('e_b', '', ['e_bj [icon: function]']),
        zone('e_s', 'e_b', ['e_sj [icon: function]']),
        '}',
        'group west "West" {',
        zone('w_b', '', ['w_bj [icon: function]']),
        zone('w_s', '', ['w_sj [icon: function]']),
        '}',
        'step "Load" {',
        ...['src --> e_bj', 'e_bj --> e_sj', 'src --> w_bj', 'src --> w_sj'].map(
          (l) => `  animate ${l}`,
        ),
        '}',
      ].join('\n'),
    );
    const [eb, es] = ['e_b', 'e_s'].map((id) => twin.groups[id]);
    expect(eb && es && eb.x + eb.width <= es.x && eb.y === es.y).toBe(true);
    // A copy that leads (more parts) and lacks the first of two zones fed alike keeps an empty
    // place on top: the order is that of the group where the like is written.
    const order = layoutOf(
      [
        'node user "User" [icon: users]',
        'group tokyo "Tokyo" {',
        zone('t_primary', '', ['t_db [icon: database]']),
        zone('t_standby', 't_primary', ['t_db2 [icon: database]', 't_cache [icon: cache]']),
        '}',
        'group osaka like tokyo "Osaka" {',
        zone('o_standby', '', [
          'o_db2 [icon: database]',
          'o_cache [icon: cache]',
          'o_queue [icon: queue]',
          'o_log [icon: storage]',
        ]),
        '}',
        'step "Flow" {',
        ...['user --> t_db', 'user --> t_db2', 't_db2 --> t_cache'].map((l) => `  animate ${l}`),
        '  animate o_queue --> o_log',
        ...['user --> o_db2', 'o_db2 --> o_cache', 'o_cache --> o_queue'].map(
          (l) => `  animate ${l}`,
        ),
        '}',
      ].join('\n'),
    );
    column(order, ['t_primary', 't_standby']);
    // A copy that lacks a stage asks nothing of it: three stages of a pipeline in Primary stand in
    // a row though DR, written like Primary, has no Gold.
    const lacking = layoutOf(
      [
        'node src "Sources" [icon: users]',
        'group prim "Primary" {',
        zone('p_b', '', ['p_bj [icon: function]']),
        zone('p_s', 'p_b', ['p_sj [icon: function]']),
        zone('p_g', 'p_b', ['p_gj [icon: function]']),
        '}',
        'group dr like prim "DR" {',
        zone('d_b', '', ['d_bj [icon: function]']),
        zone('d_s', '', ['d_sj [icon: function]']),
        '}',
        'step "Load" {',
        ...['src --> p_bj', 'p_bj --> p_sj', 'p_sj --> p_gj', 'src --> d_bj', 'd_bj --> d_sj'].map(
          (l) => `  animate ${l}`,
        ),
        '}',
      ].join('\n'),
    );
    const [pb, ps, pg] = ['p_b', 'p_s', 'p_g'].map((id) => lacking.groups[id]);
    expect(pb && ps && pg).toBeTruthy();
    if (pb && ps && pg) {
      expect(pb.x + pb.width <= ps.x && ps.x + ps.width <= pg.x).toBe(true);
      expect([ps.y, pg.y]).toEqual([pb.y, pb.y]);
    }
    // A copy that leads (written first, more parts) and writes the two the other way round: both
    // piles stand in the order written in Tokyo, where the like is written.
    const reversed = layoutOf(
      [
        'node user "User" [icon: users]',
        'group osaka like tokyo "Osaka" {',
        '  node olb "LB" [icon: lb]',
        zone('o_b', '', [
          'o_b_db [icon: database]',
          'o_b_cache [icon: cache]',
          'o_b_q [icon: queue]',
        ]),
        zone('o_a', '', ['o_a_db [icon: database]']),
        '  node obk "Backup" [icon: storage]',
        '}',
        'group tokyo "Tokyo" {',
        '  node tlb "LB" [icon: lb]',
        zone('t_a', '', ['t_a_db [icon: database]']),
        zone('t_b', 't_a', ['t_b_db [icon: database]', 't_b_cache [icon: cache]']),
        '}',
        'step "Flow" {',
        ...['user --> tlb', 'tlb --> t_a_db', 'tlb --> t_b_db', 't_b_db --> t_b_cache'].map(
          (l) => `  animate ${l}`,
        ),
        ...['user --> olb', 'olb --> o_a_db', 'olb --> o_b_db', 'o_b_db --> o_b_cache'].map(
          (l) => `  animate ${l}`,
        ),
        '  animate o_b_cache --> o_b_q',
        '  static o_b_q ..> obk',
        '}',
      ].join('\n'),
    );
    column(reversed, ['t_a', 't_b']);
    column(reversed, ['o_a', 'o_b']);
  });

  it('reads animate and code as their sections say', () => {
    // Code of whitespace only, as the language counts it, is empty; U+FEFF is not whitespace.
    const codeOf = (second: string) =>
      parse(
        `node a\nnode b\nstep "s" {\n  animate a --> b {\n    code "x"\n    code "${second}"\n  }\n}\n`,
      ).document.steps[0]?.animations[0]?.code?.body;
    expect(codeOf('\u0085\u3000')).toBe('x');
    expect(codeOf('\ufeff')).toBe('\ufeff');
    const step = (body: string) => `node a\nnode b\nstep "s" {\n${body}}\n`;
    const animation = (body: string) => parse(step(body)).document.steps[0]?.animations[0];
    expect(
      animation('  animate a --> b [desc: "one"] {\n    desc "two"\n    desc "three"\n  }\n')
        ?.description,
    ).toBe('one\ntwo\nthree');
    // The text of a fence starts right after the opening backticks.
    expect(
      animation('  animate a --> b {\n    code ```json\n      { "a": 1 }\n    ```\n  }\n')?.code
        ?.body,
    ).toBe('json\n      { "a": 1 }');
    const repeated = parse(
      step('  animate a --> b [code: "first"] {\n    code "second"\n    code "  "\n  }\n'),
    );
    expect(repeated.diagnostics.map((d) => d.code)).toEqual(['duplicate-code', 'duplicate-code']);
    expect(repeated.document.steps[0]?.animations[0]?.code?.body).toBe('second');
    expect(parse(step('  desc "one"\n  desc "two"\n')).document.steps[0]?.description).toBe(
      'one\ntwo',
    );
  });

  it('shows self-contained steps as "What a step shows" says', () => {
    const text = `node a\nnode b [visible: false, badge: "OLD"]\nnode c\nstep "s1" {\n  state b [badge: ""]\n}\nstep "s2" {\n  animate a --> b [color: red]\n  animate b --> a [parallel: true]\n  animate a --> c\n}\n`;
    const { document } = parse(text);
    const layout = computeLayout(document);
    expect(resolveView(document, layout, 0).nodes.map((n) => n.id)).not.toContain('b');
    const second = resolveView(document, layout, 1);
    // Step 2 is self-contained: step 1's state does NOT carry over, so b keeps its declared badge.
    const b = second.nodes.find((n) => n.id === 'b');
    expect(b).toBeDefined();
    expect(b?.badge).toBe('OLD');
    expect(second.phases.flat().map((p) => [p.from, p.to, p.stopLabel])).toEqual([
      ['a', 'b', '1a'],
      ['b', 'a', '1b'],
      ['a', 'c', '2'],
    ]);
    const overview = resolveView(document, layout, null);
    expect(overview.nodes.every((n) => !n.dimmed)).toBe(true);
    expect(overview.phases).toEqual([]);
  });

  it('keeps a hiding state from emphasizing, even on a group', () => {
    const text = `group g {\n  node a\n}\nnode b\nstep "s" {\n  state g [color: red, visible: false]\n}\n`;
    const { document } = parse(text);
    const view = resolveView(document, computeLayout(document), 0);
    expect(view.nodes.some((n) => n.dimmed)).toBe(false);
  });

  it('lets nothing a step does not show emphasize, the last visible of its states winning', () => {
    const dimmed = (body: string) => {
      const text = `node a\nnode b\nnode c [visible: false]\nstep "s" {\n${body}}\n`;
      const { document } = parse(text);
      const view = resolveView(document, computeLayout(document), 0);
      return view.nodes.filter((n) => n.dimmed).map((n) => n.id);
    };
    // Hidden by a later state, as by one state that colors and hides it.
    expect(dimmed('  state a [color: red]\n  state a [visible: false]\n')).toEqual([]);
    expect(dimmed('  state a [color: red, visible: false]\n')).toEqual([]);
    // Declared hidden and shown by nothing in the step: neither a state nor focus makes it seen.
    expect(dimmed('  state c [color: red]\n')).toEqual([]);
    expect(dimmed('  focus c\n')).toEqual([]);
    // Shown by the step, it is emphasized as before (a node the step hides is not drawn).
    expect(dimmed('  state c [visible: true]\n')).toEqual(['a', 'b']);
    expect(dimmed('  state a [visible: false]\n  state a [visible: true]\n')).toEqual(['b']);
  });

  it('lets a group colored in a step emphasize, where another state of the step hides it', () => {
    // `visible` does not apply to a group, which is always shown: the color emphasizes it.
    const text = `group g "G" {\n  node a "A"\n}\nnode b "B"\nstep "S" {\n  focus b\n  state g [color: red]\n  state g [visible: false]\n}\n`;
    const { document } = parse(text);
    const view = resolveView(document, computeLayout(document), 0);
    expect(view.groups.find((g) => g.id === 'g')?.dimmed).toBe(false);
    expect(view.nodes.filter((n) => n.dimmed)).toEqual([]);
  });

  it('gives a line the color of the first packet that runs on it in a phase', () => {
    const text = `node a\nnode b\nstep "s" {\n  animate a --> b [color: red]\n  animate b --> a [color: blue, parallel: true]\n}\n`;
    const { document } = parse(text);
    const view = resolveView(document, computeLayout(document), 0);
    const [first] = view.phases.flat();
    expect(view.edges[0]?.flowColor).toBe(first?.color);
  });

  it('takes a label of whitespace only for no label', () => {
    const text = `node a\nnode b\nnode c\nstep "s" {\n  static a ..> b : " "\n  animate a --> b : "Read"\n  animate b --> c : "\\t"\n}\n`;
    const { document } = parse(text);
    const [step] = document.steps;
    expect(step?.statics[0]?.label).toBeUndefined();
    expect(step?.animations[1]?.label).toBeUndefined();
    const view = resolveView(document, computeLayout(document), 0, { showLabels: true });
    expect(view.edges.map((e) => e.label).sort()).toEqual(['Read', undefined]);
    // So a packet with no other text has no callout, as one with no label, desc or code.
    expect(view.phases[1]?.[0]?.label).toBeUndefined();
  });

  it('takes about twice as long for a round trip as for a one-way packet', () => {
    const text = `node a\nnode b\nstep "s" {\n  animate a --> b\n}\nstep "t" {\n  animate a <-> b\n}\n`;
    const { document } = parse(text);
    const layout = computeLayout(document);
    const [oneWay = 0] = resolveView(document, layout, 0).phaseDurations;
    const [roundTrip = 0] = resolveView(document, layout, 1).phaseDurations;
    expect(roundTrip).toBeGreaterThan(oneWay * 1.5);
  });

  it('holds to the edge cases the reviews found', () => {
    // A lone \r is whitespace, so a comment runs on past it.
    expect(parse('// c\rnode a\rstep "s" {}\r').document.nodes).toEqual([]);
    // A string that is not read is not checked.
    expect(codes(`node a [foo: "\\q"]${foot}`)).toEqual(['unknown-attribute']);
    // `none` is suggested only where it is a color, in a state.
    const [none] = parse(`node a\nstep "s" {\n  state a [color: non]\n}\n`).diagnostics;
    expect(none && formatDiagnostic(none)).toContain('did you mean "none"');
    const [declared] = parse(`node a [color: non]${foot}`).diagnostics;
    expect(declared && formatDiagnostic(declared)).not.toContain('did you mean');
    expect(
      codes(`node a\nnode b\nstep "s" {\n  animate a --> b [code: "q", code: "r"]\n}\n`),
    ).toEqual(['duplicate-attribute']);
    expect(parse(`node b ""${foot}`).document.nodes[0]?.label).toBe('');
    // A comment before the { of an animate keeps the statement and its body as written.
    const kept = `node a\nnode b\nstep "s" {\n  animate a --> b : "x" // c\n  {   desc "d" }\n}\n`;
    expect(format(kept)).toBe(kept);
  });

  it('formats as the formatting section says', () => {
    expect(format(`node a [icon: api,]\n\n\n\nnode b${foot}`)).toBe(
      `node a [icon: api]\n\nnode b\nstep "S" {}\n`,
    );
    expect(format('node a\nnode b\nstep "s" {\n  animate a --> b {\n  }\n}\n')).toBe(
      'node a\nnode b\nstep "s" {\n  animate a --> b\n}\n',
    );
    expect(format(`group g {\n}${foot}`)).toBe(`group g {}\nstep "S" {}\n`);
    expect(format('node a\r\nnode b\nstep "s" {}\n')).toBe('node a\r\nnode b\r\nstep "s" {}\r\n');
    const broken = 'node a [icon: api';
    expect(format(broken)).toBe(broken);
  });
});
