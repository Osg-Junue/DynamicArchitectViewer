import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { format, parse } from '../../dsl';
import { computeLayout } from '../../layout';
import { SAMPLE_TEMPLATES } from '../../samples';
import { anchorsOf, carriedText, REPOSITORY_URL } from '../carriedDocs';
import { crossingsByZone, layoutReport, NOTE_CODES } from '../layoutReport';
import { HINT_CODES, reviewDetail } from '../review';

const ROOT = resolve(__dirname, '../../../../..');
const WRITING = join(ROOT, 'skills/dav-diagrams');
const READING = join(ROOT, 'skills/dav-reading');
const COMMAND_LINE = join(ROOT, 'skills/dav-cli');
const CHECKER = join(WRITING, 'scripts/dav-check.mjs');
const OUTLINER = join(READING, 'scripts/dav-outline.mjs');
/** The command the `dav-cli` skill has an agent fetch from npm, as this repository builds it. */
const DAV = join(ROOT, 'apps/cli/dist/dav.mjs');
const skill = readFileSync(join(WRITING, 'SKILL.md'), 'utf8');
const reading = readFileSync(join(READING, 'SKILL.md'), 'utf8');
const commandLine = readFileSync(join(COMMAND_LINE, 'SKILL.md'), 'utf8');

const inlineCode = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1]);

function section(heading: string): string {
  const start = skill.indexOf(`\n### ${heading}\n`);
  expect(start).toBeGreaterThan(-1);
  return skill.slice(start, skill.indexOf('\n#', start + 1));
}

/** The `.dav` examples of a document: fenced with three backticks, or four around a code fence. */
const davExamples = (text: string): string[] =>
  [...text.matchAll(/^(`{3,4})dav\n([\s\S]*?)^\1$/gm)].map((m) => m[2] ?? '');

const dir = mkdtempSync(join(tmpdir(), 'dav-skill-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
let count = 0;
const fileWith = (text: string) => {
  const file = join(dir, `${count++}.dav`);
  writeFileSync(file, text);
  return file;
};
const run = (script: string, ...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [script, ...args], {
    encoding: 'utf8',
  });
  return { status, stdout, stderr };
};

describe.each([
  ['dav-diagrams', WRITING, skill],
  ['dav-reading', READING, reading],
  ['dav-cli', COMMAND_LINE, commandLine],
])('%s/SKILL.md', (name, skillDir, text) => {
  it('has frontmatter that meets the Agent Skills specification', () => {
    const description = /^description: (.+)$/m.exec(text)?.[1] ?? '';

    expect(text.startsWith('---\n')).toBe(true);
    expect(/^name: (.+)$/m.exec(text)?.[1]).toBe(name);
    expect(description.length).toBeGreaterThan(0);
    expect(description.length).toBeLessThanOrEqual(1024);
    // A plain YAML scalar ends at ": ", which would truncate the description.
    expect(description).not.toContain(': ');
  });

  it('stays within the recommended length', () => {
    expect(text.split('\n').length).toBeLessThan(500);
  });

  it('links only to files that exist', () => {
    for (const [, target] of text.matchAll(/\]\(((?:references|scripts|assets)\/[^)]+)\)/g)) {
      expect(() => readFileSync(join(skillDir, target ?? ''))).not.toThrow();
    }
    for (const [, script] of text.matchAll(/<skill-dir>\/(scripts\/[\w.-]+)/g)) {
      expect(() => readFileSync(join(skillDir, script ?? ''))).not.toThrow();
    }
  });
});

describe('the references of dav-diagrams', () => {
  const references = join(WRITING, 'references');

  it('carry the layout guide for writers, not its exact rules, which are for contributors', () => {
    const guide = readFileSync(join(references, 'layout.md'), 'utf8');
    expect(guide).toContain('\n## Writing what is true');
    expect(guide).not.toContain('\n## The placement');
  });

  it('link only to headings they carry, or to the repository', () => {
    for (const name of readdirSync(references)) {
      const text = readFileSync(join(references, name), 'utf8');
      for (const [, doc, anchor] of text.matchAll(/\]\((?:([\w-]+\.md))?#([\w-]+)\)/g)) {
        const target = readFileSync(join(references, doc ?? name), 'utf8');
        expect([...anchorsOf(target)], `${name}: ${doc ?? ''}#${anchor}`).toContain(anchor);
      }
    }
  });
});

describe('a document a skill carries', () => {
  const sources = { 'guide.md': 'docs/guide/guide.md', 'spec.md': 'docs/reference/spec.md' };

  it('links to the copy of a document the skill carries, and to GitHub for anything else', () => {
    const text = [
      'See [the spec](../reference/spec.md#rules).',
      '[rules](../layout/rules.md)',
      '[here](#here)',
      '[elsewhere](https://example.com/a.md)',
    ].join('\n');
    expect(carriedText('guide.md', text, sources).split('\n')).toEqual([
      'See [the spec](spec.md#rules).',
      `[rules](${REPOSITORY_URL}docs/layout/rules.md)`,
      '[here](#here)',
      '[elsewhere](https://example.com/a.md)',
    ]);
  });

  it('gives a figure as its description, which an agent reads, not as a picture', () => {
    const text = [
      '![a figure [still]](../layout/figures/a.svg)',
      '| ![left](figures/l.svg) | ![right](https://example.com/r.png) |',
      'Before ![](figures/x.svg)after.',
    ].join('\n');
    expect(carriedText('guide.md', text, sources).split('\n')).toEqual([
      '*Figure: a figure [still]*',
      '| *Figure: left* | *Figure: right* |',
      'Before after.',
    ]);
  });

  it('leaves no picture in the documents the skills carry', () => {
    for (const dir of [WRITING, READING, COMMAND_LINE]) {
      for (const name of readdirSync(join(dir, 'references'))) {
        const text = readFileSync(join(dir, 'references', name), 'utf8');
        expect(text, name).not.toMatch(/!\[[^\]]*\]\(/);
      }
    }
  });
});

describe('references/checker.md', () => {
  /** The codes in the table of a section, in their order. */
  const codesUnder = (text: string, heading: string): string[] => {
    const start = text.indexOf(`\n## ${heading}\n`);
    expect(start).toBeGreaterThan(-1);
    const part = text.slice(start, text.indexOf('\n## ', start + 1));
    return [...part.matchAll(/^\| `([a-z-]+)` \|/gm)].map((m) => m[1] ?? '');
  };

  it.each([
    ['dav-diagrams', WRITING],
    ['dav-cli', COMMAND_LINE],
  ])('explains in %s every hint and every note the checker gives, and no other', (_, dir) => {
    const reference = readFileSync(join(dir, 'references/checker.md'), 'utf8');
    expect(codesUnder(reference, 'Hints')).toEqual([...HINT_CODES]);
    expect(codesUnder(reference, 'Notes')).toEqual([...NOTE_CODES]);
  });
});

describe('the layout lines of the checker', () => {
  const fixtures = join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures');
  it.each(readdirSync(fixtures).sort())(
    '%s: say what the zones take, and call no column a stack that a line runs along',
    (file) => {
      const { document } = parse(readFileSync(join(fixtures, file), 'utf8'));
      const { summary, notes } = layoutReport(document);
      expect(summary).toContainEqual(
        expect.stringMatching('^layout: zones, as columns x rows of nodes: '),
      );

      // The note `stacked-zone` says that no connection runs between the nodes of a zone, and to
      // write one. It was given for every zone of one column: also for one whose nodes a flow joins
      // from top to bottom, as the four of "フィードバック" in 06-cicd-feedback.
      const stacked = notes.filter((note) => note.code === 'stacked-zone').map((n) => n.message);
      for (const group of document.groups) {
        const held = new Set(
          document.nodes.filter((n) => n.parentId === group.id).map((n) => n.id),
        );
        const joined = document.steps
          .flatMap((step) => [...step.animations, ...step.statics])
          .some((line) => line.from !== line.to && held.has(line.from) && held.has(line.to));
        if (!joined) continue;
        expect(stacked, group.id).not.toContainEqual(
          expect.stringContaining(`Zone "${group.label || group.id}" stacks its `),
        );
      }
    },
  );
});

describe('crossings by zone', () => {
  const { document } = parse(
    'group l "L" {\n  node a\n  node b\n}\ngroup r "R" {\n  node c\n  node d\n}\nnode x\nstep "S" {}\n',
  );
  // Only the ends of a connection decide its kind; where it is drawn does not matter here.
  const link = (from: string, to: string) => ({ from, to, ax: 0, ay: 0, bx: 0, by: 0 });

  it('counts each crossing once, by the zones that each of its two connections joins', () => {
    expect(
      crossingsByZone(document, [
        [link('a', 'c'), link('b', 'd')],
        [link('a', 'b'), link('c', 'x')],
        [link('c', 'x'), link('a', 'b')],
        [link('a', 'c'), link('b', 'x')],
      ]),
    ).toEqual([
      // A connection inside a zone is named by the zone, one between two by both, and a node
      // outside every zone by its ID. The zones come in the order of the file.
      { zones: '"L" × "R"–x', count: 2 },
      { zones: '"L"–"R" × "L"–"R"', count: 1 },
      { zones: '"L"–"R" × "L"–x', count: 1 },
    ]);
  });
});

describe('dav-diagrams/SKILL.md', () => {
  it('has the agent read the specification it carries, and does not retell it', () => {
    // docs/reference/specification.md is checked against the language; the skill carries a copy.
    const workflow = /\n## Workflow\n[\s\S]*?(?=\n## )/.exec(skill)?.[0] ?? '';
    expect(workflow).toContain('](references/specification.md)');
    expect(readFileSync(join(WRITING, 'references/specification.md'), 'utf8')).toContain(
      'Keywords are lowercase and reserved',
    );
    expect(skill).not.toMatch(/^#+ (Lexical structure|Grammar|Diagnostics)$/m);
  });

  it('has only examples that compile cleanly and are as detailed as it asks for', () => {
    const examples = davExamples(skill);
    expect(examples.length).toBeGreaterThan(0);
    for (const dsl of examples) {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      expect(reviewDetail(document)).toEqual([]);
    }
  });

  it('names only example files that exist', () => {
    for (const name of inlineCode(skill).filter((code) => code?.endsWith('.dav'))) {
      if (/^\d/.test(name ?? '')) {
        expect(readdirSync(join(WRITING, 'assets/examples'))).toContain(name);
      }
    }
  });

  it('promises no more room for a text than the text has', () => {
    // The table under "Text that fits", as sentences of the lengths it gives.
    const rows = [
      ...section('Text that fits').matchAll(/^\| (.+?) \| (\d+)[^|]*\| (\d+)[^|]*\|$/gm),
    ];
    const size = (label: string, column: 2 | 3) => {
      const row = rows.find((r) => r[1] === label);
      expect(row, label).toBeDefined();
      return Number(row?.[column]);
    };
    const latin =
      'The order service checks stock and reserves the items before it charges the card, then confirms the order to the customer by mail and by a push notice. ';
    const japanese =
      '注文サービスは在庫を確認して引き当てたあと決済を実行し顧客へメールと通知で結果を伝えますその後出荷指示を倉庫へ送ります';
    const places: Array<[string, (text: string) => string]> = [
      ['Node label', (t) => `node a "${t}" [sub: "x"]\nstep "S" {}\n`],
      ['Node `sub`', (t) => `node a "A" [sub: "${t}"]\nstep "S" {}\n`],
      ['`badge`', (t) => `node a "A" [sub: "x", badge: "${t}"]\nstep "S" {}\n`],
      ['`static` label', (t) => `node a\nnode b\nstep "S" {\n  static a --> b : "${t}"\n}\n`],
      ['`animate` label', (t) => `node a\nnode b\nstep "S" {\n  animate a --> b : "${t}"\n}\n`],
      [
        '`animate` `desc`',
        (t) => `node a\nnode b\nstep "S" {\n  animate a --> b : "x" [desc: "${t}"]\n}\n`,
      ],
    ];
    for (const [label, build] of places) {
      for (const [source, column] of [
        [latin, 2],
        [japanese, 3],
      ] as const) {
        const text = source.repeat(3).slice(0, size(label, column)).trim();
        const cuts = reviewDetail(parse(build(text)).document).filter((h) => h.code === 'text-cut');
        expect(cuts, `${label}: "${text}"`).toEqual([]);
      }
    }
  });

  it('ships only examples that are as detailed as it asks for', () => {
    const examples = readdirSync(join(WRITING, 'assets/examples'));
    expect(examples.length).toBeGreaterThan(0);
    for (const name of examples) {
      const { status, stdout } = run(CHECKER, '--detail', join(WRITING, 'assets/examples', name));
      expect(status, stdout).toBe(0);
    }
  }, 30_000);
});

describe('dav-reading/SKILL.md', () => {
  it('shows the outline as the script prints it', () => {
    // Its excerpts are taken from the outline of the reference example of the writing skill.
    const [example] = davExamples(skill);
    const outline = run(OUTLINER, fileWith(example ?? '')).stdout.split('\n');
    const excerpts = [...reading.matchAll(/^```\n([\s\S]*?)^```$/gm)].map((m) => m[1] ?? '');
    expect(excerpts.length).toBeGreaterThanOrEqual(3);
    for (const line of excerpts.join('\n').split('\n')) {
      if (line.trim()) expect(outline, line).toContain(line);
    }
  });
});

describe('dav-cli/SKILL.md', () => {
  const PACKAGE = 'dynamic-architect-viewer-cli';
  const { version } = JSON.parse(readFileSync(join(ROOT, 'apps/cli/package.json'), 'utf8')) as {
    version: string;
  };
  const COMMANDS = ['export', 'check', 'format', 'outline'];
  /** The command lines of its `bash` blocks, as the arguments of `dav`, without their comments. */
  const examples = [...commandLine.matchAll(/^ *```bash\n([\s\S]*?)^ *```$/gm)]
    .flatMap((m) => (m[1] ?? '').split('\n'))
    .map((line) => line.replace(/\s+#.*$/, '').trim())
    .filter((line) => line.startsWith(`npx ${PACKAGE}@`) && !line.includes('<command>'))
    .map((line) => line.split(/\s+/).slice(2));

  /** A project as the examples take it to be: diagrams in `docs` and in `diagrams`. */
  const project = () => {
    const root = mkdtempSync(join(dir, 'project-'));
    const dsl = format(readFileSync(join(ROOT, 'examples/02-screen-flow-checkout.dav'), 'utf8'));
    for (const file of ['docs/checkout.dav', 'docs/orders.dav', 'diagrams/login.dav']) {
      mkdirSync(join(root, file, '..'), { recursive: true });
      writeFileSync(join(root, file), dsl);
    }
    return root;
  };
  const dav = (cwd: string, ...args: string[]) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [DAV, ...args], {
      cwd,
      encoding: 'utf8',
    });
    // The command names files as the system does; the skill writes them with a slash.
    return { status, said: `${stdout}${stderr}`.replaceAll('\\', '/') };
  };

  it('gives the version of the package wherever it has the package run', () => {
    const versions = [...commandLine.matchAll(new RegExp(`${PACKAGE}@([^\\s\`]+)`, 'g'))];

    expect(versions.length).toBeGreaterThan(0);
    for (const [, named] of versions) expect(named).toBe(version);
    expect(commandLine).not.toMatch(new RegExp(`npx ${PACKAGE}(?!@)`));
  });

  it('names only the commands and options the command has', () => {
    const help = [[], ...COMMANDS.map((command) => [command])]
      .map((command) => dav(dir, ...command, '--help').said)
      .join('\n');
    const known = new Set(help.match(/--[a-z][a-z-]*/g));
    const named = new Set(commandLine.match(/--[a-z][a-z-]*/g));

    expect(named.size).toBeGreaterThan(0);
    expect([...named].filter((option) => !known.has(option))).toEqual([]);
    for (const command of COMMANDS) expect(commandLine).toContain(`| \`${command} <file.dav>`);
    for (const [command] of examples) expect(COMMANDS).toContain(command);
  });

  it('carries the manual of the package, which names only the options the command has', () => {
    const manual = readFileSync(join(COMMAND_LINE, 'references/manual.md'), 'utf8');
    const readme = readFileSync(join(ROOT, 'apps/cli/README.md'), 'utf8');
    const help = [[], ...COMMANDS.map((command) => [command])]
      .map((command) => dav(dir, ...command, '--help').said)
      .join('\n');
    const known = new Set(help.match(/--[a-z][a-z-]*/g));
    // The options of `npm install` are not the command's.
    const ofTheCommand = manual.split('\n').filter((line) => !line.includes('npm install'));
    const named = new Set(ofTheCommand.join('\n').match(/--[a-z][a-z-]*/g));

    // The README of the package, with no link left that would lead out of the skill.
    expect(manual.split('\n').length).toBe(readme.split('\n').length);
    expect(manual).not.toMatch(/\]\((?!https?:|#)/);
    for (const command of COMMANDS) expect(manual).toContain(`## \`dav ${command}\``);
    expect([...named].filter((option) => !known.has(option))).toEqual([]);
  });

  it('has only examples that run', () => {
    const root = project();

    expect(examples.length).toBeGreaterThan(5);
    for (const args of examples) {
      const { status, said } = dav(root, ...args);
      expect(status, `dav ${args.join(' ')}\n${said}`).toBe(0);
    }
  });

  it('shows the lines of export --check as the command prints them', () => {
    const root = project();
    const check = () => dav(root, 'export', '--check', 'docs/checkout.dav');
    const line = (state: string) => `docs/checkout.svg: ${state}`;
    for (const state of ['up to date', 'out of date; ', 'missing; ']) {
      expect(commandLine).toContain(line(state));
    }

    expect(check()).toMatchObject({ status: 1, said: expect.stringContaining(line('missing; ')) });
    expect(dav(root, 'export', 'docs/checkout.dav').said).toMatch(/^docs\/checkout\.svg: \d+ KB$/m);
    expect(check()).toMatchObject({ status: 0, said: expect.stringContaining(line('up to date')) });
    expect(dav(root, 'export', '--check', '--camera', 'whole', 'docs/checkout.dav').said).toContain(
      line('out of date; '),
    );
  });
});

describe('dav-check', () => {
  const check = (...args: string[]) => run(CHECKER, ...args);

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const))(
    'accepts the sample %s',
    (_id, dsl) => {
      expect(check(fileWith(dsl)).status).toBe(0);
    },
  );

  it('reports diagnostics with their position, and exits with 1', () => {
    const file = fileWith('node a\nstep "S" {\n  animate a --> missing\n}\n');
    const { status, stdout } = check(file);
    expect(status).toBe(1);
    expect(stdout).toContain(`${file}:3:17: error undefined-reference: "missing" is not defined`);
  });

  it('fails on a warning', () => {
    expect(check(fileWith('title "a"\ntitle "b"\nstep "S" {}\n')).status).toBe(1);
  });

  it('ignores a byte order mark', () => {
    expect(check(fileWith('﻿node a\nstep "S" {}\n')).status).toBe(0);
  });

  it('formats the file only with --write', () => {
    const text = 'node   a\nstep "S" {}\n';
    const file = fileWith(text);

    check(file);
    expect(readFileSync(file, 'utf8')).toBe(text);

    expect(check('--write', file).status).toBe(0);
    expect(readFileSync(file, 'utf8')).not.toBe(text);
    expect(parse(readFileSync(file, 'utf8')).diagnostics).toEqual([]);
  });

  it('leaves a file with a syntax error unchanged', () => {
    const text = 'node   a [\n';
    const file = fileWith(text);

    expect(check('--write', file).status).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it.each([[[]], [['--bogus', 'a.dav']], [[join(dir, 'missing.dav')]]])(
    'exits with 2 for bad usage: %j',
    (args) => {
      expect(check(...args).status).toBe(2);
    },
  );

  describe('--detail', () => {
    const bare =
      'node a\nnode b\nstep "S" {\n  animate a --> b\n  animate b --> a\n  animate a --> b\n}\n';

    it('passes a bare diagram without it, and reports what is missing with it', () => {
      const file = fileWith(bare);
      expect(check(file).status).toBe(0);

      const { status, stdout } = check('--detail', file);
      expect(status).toBe(1);
      const codes = [...stdout.matchAll(/: hint ([\w-]+):/g)].map((m) => m[1]);
      expect(new Set(codes)).toEqual(
        new Set(['step-without-desc', 'animate-without-label', 'animate-without-desc', 'no-code']),
      );
      expect(stdout).not.toContain(': ok');
    });

    describe('the layout', () => {
      const good = (
        body: string,
        stepBody = '  animate a --> b : "x" [desc: "d"] {\n    code text "x"\n  }\n',
      ) => `${body}\nstep "S" {\n  desc "d"\n${stepBody}}\n`;
      const lines = (dsl: string) => check('--detail', fileWith(dsl));

      it('is described for a file that compiles, and does not fail the check', () => {
        const { status, stdout } = lines(
          good(
            'node a "A"\nnode b "B"\nnode c "C"',
            '  animate a --> b : "x" [desc: "d"] {\n    code text "x"\n  }\n  animate b --> c : "y" [desc: "d"]\n',
          ),
        );
        expect(stdout).toMatch(
          /: layout: \d+ x \d+ \(\d+\.\d : 1\), 3 columns x 1 rows of nodes, 0 crossings/,
        );
        expect(stdout).not.toContain(': note ');
        expect(stdout).toContain(': ok (3 nodes, 2 edges, 1 steps)');
        expect(status).toBe(0);
      });

      it('lists the zones with the columns and rows their nodes take', () => {
        const { stdout } = lines(
          good(
            'group g "Front" {\n  node a "A"\n  node b "B"\n}\ngroup h "Back" {\n  node c "C"\n}',
            '  animate a --> b : "x" [desc: "d"] {\n    code text "x"\n  }\n  animate b --> c : "y" [desc: "d"]\n',
          ),
        );
        expect(stdout).toContain(
          'layout: zones, as columns x rows of nodes: "Front" 2 x 1, "Back" 1 x 1',
        );
      });

      it('notes a zone whose nodes are stacked, and a diagram much taller than wide', () => {
        const stores = ['s1', 's2', 's3', 's4', 's5']
          .map((id) => `  node ${id} "${id}"`)
          .join('\n');
        const { status, stdout } = lines(
          good(`node a "A"\nnode b "B"\ngroup data "Data stores" {\n${stores}\n}`),
        );
        expect(stdout).toContain(
          'note stacked-zone: Zone "Data stores" stacks its 5 nodes in one column',
        );
        expect(stdout).toContain('note tall-diagram: The diagram is');
        // Notes are for judgment: the file is still in order.
        expect(stdout).toContain(': ok (');
        expect(status).toBe(0);
      });

      it('notes a stacked zone one of whose nodes has a longer name', () => {
        // The wider place of that node starts further left than the others, and its station is
        // drawn straight below theirs. By the left edges of the places the zone took two columns,
        // and the note was not given.
        const stores = ['s1', 's2', 's3', 's4'].map((id) => `  node ${id} "${id}"`).join('\n');
        const { stdout } = lines(
          good(
            `node a "A"\nnode b "B"\ngroup data "Data stores" {\n${stores}\n  node s5 "On-call engineer"\n}`,
          ),
        );
        expect(stdout).toContain(
          'note stacked-zone: Zone "Data stores" stacks its 5 nodes in one column',
        );
        expect(stdout).toContain('layout: zones, as columns x rows of nodes: "Data stores" 1 x 5');
      });

      it('notes connections that cross', () => {
        const { stdout } = lines(
          good(
            'node a "A"\nnode c "C"\nnode b "B"\nnode d "D"',
            '  animate a --> b : "x" [desc: "d"] {\n    code text "x"\n  }\n  static a --> d : "y"\n  static c --> b : "z"\n  static c --> d : "w"\n',
          ),
        );
        const crossings = Number(/, (\d+) crossings?/.exec(stdout)?.[1]);
        expect(stdout.includes('note crossings:')).toBe(crossings > 0);
        if (crossings > 0)
          expect(stdout).toMatch(/note crossings: .*: \w+ --> \w+ and \w+ --> \w+/);
        expect(stdout).not.toContain('crossings by the zones');
      });

      /** Four nodes joined to four others each: however they are placed, lines cross. */
      const joined = (arrow: string) =>
        ['a', 'b', 'c', 'd']
          .flatMap((x) => ['e', 'f', 'g', 'h'].map((y) => `${x} ${arrow} ${y}`))
          .map((line, i) =>
            i === 0
              ? `  animate ${line} : "x" [desc: "d"] {\n    code text "x"\n  }\n`
              : `  static ${line} : "y"\n`,
          )
          .join('');
      const zone = `group z "Z" {\n${['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) => `  node ${id} "${id}"\n`).join('')}}`;

      it('names the connections that cross as they are written', () => {
        const { stdout } = lines(good(zone, joined('<->')));
        expect(stdout).toMatch(/note crossings: (One pair|\d+ pairs) of connections cross/);
        expect(stdout).toMatch(/: [a-d] <-> [e-h] and [a-d] <-> [e-h][.;]/);
      });

      it('gives the crossings by the zones that the two connections join', () => {
        const { stdout } = lines(good(zone, joined('-->')));
        expect(stdout).toMatch(
          /: layout: crossings by the zones the two connections join, "A" for one inside a zone and "A"–"B" for one between two: "Z" × "Z" [1-9]\d*\n/,
        );
      });

      it('notes a line that closes a loop, with the loop and where its two ends stand', () => {
        const { status, stdout } = lines(
          good(
            'node x "X"\nnode a "A"\nnode b "B"\nnode c "C"',
            '  animate x --> b : "v" [desc: "d"] {\n    code text "x"\n  }\n  animate b --> c : "y" [desc: "d"]\n  animate c --> a : "z" [desc: "d"]\n  animate a --> b : "w" [desc: "d"]\n',
          ),
        );
        expect(stdout).toContain(
          'note back-edge: a --> b points back: it closes the loop b → c → a, which the lines before it set out, so it does not set where the two stand. a stands in column 4, and b in column 2.',
        );
        expect(status).toBe(0);
      });

      it('says of a static line that closes a loop that the animate lines set the loop out, wherever they are written', () => {
        // A static line gives way to the flow whatever the order: this one is the first connection
        // of the file, and the note said that "the lines before it" set its loop out.
        const dsl =
          'node bus "Event bus"\nnode metrics "Metrics"\nnode alerts "Alerting"\nnode oncall "On-call engineer"\nstep "Watch" {\n  desc "d"\n  static bus ..> metrics : "Lag"\n}\nstep "Repair" {\n  desc "d"\n  animate metrics --> alerts : "x" [desc: "d"] {\n    code text "x"\n  }\n  animate alerts --> oncall : "y" [desc: "d"]\n  animate oncall --> bus : "z" [desc: "d"]\n}\n';
        const { status, stdout } = lines(dsl);
        const note =
          /note back-edge: bus \.\.> metrics points back: it closes the loop metrics → alerts → oncall → bus, which the animate connections set out, wherever they are written: a static connection gives way to them, so it does not set where the two stand\. bus stands in column (\d+), and metrics in column (\d+)\./.exec(
            stdout,
          );
        expect(note).not.toBeNull();
        expect(stdout).not.toContain('before it');
        expect(status).toBe(0);

        // The columns are those the stations stand in. "On-call engineer" has a wider place than the
        // others, about the same middle: counted by the left edges of the places, it and a node
        // drawn straight below it stood in two columns, and the note gave a column too many.
        const { document } = parse(dsl);
        const layout = computeLayout(document);
        const middle = (id: string): number => {
          const rect = layout.nodes[id];
          return rect ? Math.round(rect.x + rect.width / 2) : Number.NaN;
        };
        const columnOf = (id: string): string =>
          `${new Set(document.nodes.map((n) => middle(n.id)).filter((x) => x < middle(id))).size + 1}`;
        expect(layout.nodes.oncall?.width).toBeGreaterThan(layout.nodes.bus?.width ?? 0);
        expect(note?.slice(1)).toEqual([columnOf('bus'), columnOf('metrics')]);
      });

      it('says of a static line that closes a loop of static lines that those before it set the loop out', () => {
        const { stdout } = lines(
          good(
            'node x "X"\nnode a "A"\nnode b "B"\nnode c "C"',
            '  animate x --> a : "v" [desc: "d"] {\n    code text "x"\n  }\n  static a ..> b : "p"\n  static b ..> c : "q"\n  static c ..> a : "r"\n',
          ),
        );
        expect(stdout).toContain(
          'note back-edge: c ..> a points back: it closes the loop a → b → c, which the static connections before it set out, so it does not set where the two stand.',
        );
        // One line of the loop a packet travels, the other none does.
        const { stdout: mixed } = lines(
          good(
            'node a "A"\nnode b "B"\nnode c "C"',
            '  static c ..> a : "r"\n  static b ..> c : "q"\n  animate a --> b : "v" [desc: "d"] {\n    code text "x"\n  }\n',
          ),
        );
        expect(mixed).toContain(
          'note back-edge: b ..> c points back: it closes the loop c → a → b, which the animate connections, wherever they are written, and the static connections before it set out: a static connection gives way to the flow, so it does not set where the two stand.',
        );
      });

      it('leaves out a request and its response, whichever of the two is written first', () => {
        const { stdout: clean } = lines(
          good(
            'node a "A"\nnode b "B"',
            '  animate a --> b : "request" [desc: "d"] {\n    code text "x"\n  }\n  animate b --> a : "response" [desc: "d"]\n',
          ),
        );
        expect(clean).not.toContain('note back-edge');
        const { stdout: reversed } = lines(
          good(
            'node x "X"\nnode a "A"\nnode b "B"',
            '  animate x --> b : "v" [desc: "d"] {\n    code text "x"\n  }\n  animate b --> a : "response" [desc: "d"]\n  animate a --> b : "request" [desc: "d"]\n',
          ),
        );
        expect(reversed).not.toContain('note back-edge');
      });

      it('does not fabricate a false 2-node back-edge loop for cross-zone return cycles', () => {
        const { status, stdout } = lines(
          `title "Cross-Zone Cycle"\ngroup region "Region" {\n  node igw "IGW"\n  node api "API"\n  node b2b "B2B"\n}\ngroup ext "External" {\n  node partner "Partner"\n}\nstep "Flow" {\n  desc "d"\n  animate igw --> api : "in" [desc: "d"] {\n    code text "x"\n  }\n  animate api --> partner : "out" [desc: "d"]\n  animate partner --> b2b : "cb" [desc: "d"]\n  animate b2b --> igw : "route" [desc: "d"]\n}\n`,
        );
        expect(status).toBe(0);
        expect(stdout).not.toContain('it closes the loop igw → b2b.');
      });

      it('is left out while the file does not compile, and without --detail', () => {
        expect(lines('node a\nstep "S" {\n  animate a --> missing\n}\n').stdout).not.toContain(
          'layout:',
        );
        expect(check(fileWith(good('node a "A"\nnode b "B"'))).stdout).not.toContain('layout:');
      });
    });

    it('reports a text that is drawn cut off', () => {
      const long = 'A very long label that cannot fit under a station';
      const { status, stdout } = check(
        '--detail',
        fileWith(`node a "${long}"\nstep "S" {\n  desc "d"\n  focus a\n}\n`),
      );
      expect(status).toBe(1);
      expect(stdout).toContain('hint text-cut: The label of node a is too long');
    });

    it('reports code that has too many lines or too wide a line', () => {
      const lines = Array.from({ length: 12 }, (_, i) => `      line ${i}`).join('\n');
      const wide = `      ${'x'.repeat(80)}`;
      const fence = '```';
      const dsl = (body: string) =>
        `node a\nnode b\nstep "S" {\n  desc "d"\n  animate a --> b : "x" [desc: "d"] {\n    code ${fence}\n${body}\n    ${fence}\n  }\n}\n`;
      expect(check('--detail', fileWith(dsl(lines))).stdout).toContain('has 12 lines');
      expect(check('--detail', fileWith(dsl(wide))).stdout).toContain('line 1 of the code');
    });

    it('waits with hints until the file compiles', () => {
      const { status, stdout } = check(
        '--detail',
        fileWith('node a\nstep "S" {\n  animate a --> missing\n}\n'),
      );
      expect(status).toBe(1);
      expect(stdout).toContain('error undefined-reference');
      expect(stdout).not.toContain(': hint ');
    });
  });

  describe('--map', () => {
    /** The map lines of a file, without the name of the file. */
    const map = (dsl: string) => {
      const file = fileWith(dsl);
      const { status, stdout } = check('--map', file);
      return {
        status,
        lines: stdout
          .split('\n')
          .filter((line) => line.startsWith(`${file}: map: `))
          .map((line) => line.slice(`${file}: map: `.length)),
      };
    };
    const zoned = `node user "User"
group front "Front" {
  node web "Web"
  node api "API"
  group inner "Inner" {
    node db "DB"
  }
}
group ext "External" {
  node mail "Mail" [visible: false]
}
step "Flow" {
  animate user --> web
  animate web --> api
  animate api <-> db
  static api ..> mail
  animate api --> api
}
`;

    it('puts a diagram without zones in one table, and says where each connection runs', () => {
      const { status, lines } = map(
        'node a "A"\nnode b "B"\nnode c "C"\nstep "S" {\n  animate a --> b\n  animate a --> c\n}\n',
      );

      expect(status).toBe(0);
      expect(lines).toEqual([
        'no zones, 2 columns x 2 rows',
        '  column | 1 | 2',
        '  row 1  | a | b',
        '  row 2  | c | -',
        'a --> b: right, level',
        'a --> c: straight down',
      ]);
    });

    it('puts a node with a longer name in the column of the node it is drawn straight below', () => {
      // A name of 16 letters or more widens the place of its node, about the same middle. Counted
      // by the left edges of the places, c stood alone in a column left of a's: 3 columns told for
      // the 2 drawn, beside a line that said `straight down`.
      const file = fileWith(
        'node a "A"\nnode b "B"\nnode c "Authorization server"\nstep "S" {\n  animate a --> b\n  animate a --> c\n}\n',
      );
      const { stdout } = check('--map', '--detail', file);
      const lines = stdout
        .split('\n')
        .filter((line) => line.startsWith(`${file}: map: `))
        .map((line) => line.slice(`${file}: map: `.length));

      expect(lines).toEqual([
        'no zones, 2 columns x 2 rows',
        '  column | 1 | 2',
        '  row 1  | a | b',
        '  row 2  | c | -',
        'a --> b: right, level',
        'a --> c: straight down',
      ]);
      expect(stdout).toContain(', 2 columns x 2 rows of nodes, ');
    });

    it('says a line between a group and what it holds runs inside the group, with no direction', () => {
      // From the middle of a group to a node in it is no way to read: it was `left, level`, which
      // the map says may be written the wrong way round.
      const { status, lines } = map(
        'group vpc "VPC" {\n  node a "A"\n  node b "B"\n}\nstep "S" {\n  animate vpc --> a\n  animate a --> b\n  static b --> vpc\n}\n',
      );

      expect(status).toBe(0);
      expect(lines).toContain('vpc --> a: inside "VPC"');
      expect(lines).toContain('b --> vpc: inside "VPC"');
      expect(lines).toContain('a --> b: right, level');
    });

    it('tells a link between two zones of one name from a link inside one zone', () => {
      const { lines } = map(
        'group r1 "Region" {\n  node db1 "DB 1"\n}\ngroup r2 "Region" {\n  node db2 "DB 2"\n}\nstep "S" {\n  static db1 ..> db2\n}\n',
      );

      expect(lines).toContain('db1 ..> db2: right, level, from "Region" (r1) into "Region" (r2)');
    });

    it('says which pieces are beside a zone and a node outside every zone', () => {
      const { lines } = map(zoned);

      expect(lines).toContainEqual(expect.stringMatching(/^node user, outside every zone/));
      expect(lines).toContainEqual(
        expect.stringMatching(/^zone "Front" \(front\), 3 columns x 1 row/),
      );
      expect(lines).toContainEqual(
        expect.stringMatching(/^zone "External" \(ext\), 1 column x 1 row/),
      );
    });

    it('does not call a node beside a zone that it only reaches past the corner of', () => {
      const { lines } = map(`node alone "Alone"
node source "Source"
group shell "Shell" {
  group kernel "Kernel" {
    node a "A"
    node b "B"
  }
}
group grid "Grid" {
  node p "P"
  node q "Q"
}
step "S" {
  animate source --> a
  animate a --> b
  animate b --> p
  animate b --> q
}
`);

      expect(lines).toContainEqual(expect.stringMatching(/^node source, outside every zone/));
      expect(lines).toContainEqual(expect.stringMatching(/^zone "Shell" \(shell\)/));
      expect(lines).toContainEqual(expect.stringMatching(/^zone "Grid" \(grid\)/));
    });

    it('starts with the pieces, from left to right, before what is inside each zone', () => {
      const { lines } = map(zoned);

      expect(lines[0]).toMatch(
        /columns? x \d+ rows? in all, numbered from the left and from the top/,
      );
      const frontNodesIdx = lines.indexOf('nodes of "Front" (front):');
      expect(frontNodesIdx).toBeGreaterThan(3);
    });

    it('gives each zone a table of its own, with the zones inside it and what is hidden', () => {
      const { lines } = map(zoned);
      const front = lines.indexOf('nodes of "Front" (front):');

      expect(lines.slice(front + 1, front + 4)).toEqual([
        expect.stringMatching(/^ {2}column \|/),
        expect.stringContaining('web | api | db'),
        expect.stringMatching(/^ {2}inside it, zone "Inner" \(inner\): column \d+, row \d+$/),
      ]);
      const ext = lines.indexOf('nodes of "External" (ext):');
      expect(lines.slice(ext + 1, ext + 3)).toEqual([
        expect.stringMatching(/^ {2}column \|/),
        expect.stringContaining('mail (hidden)'),
      ]);
    });

    it('numbers the columns and rows of every table across the whole diagram', () => {
      // The names of the second are those of a web shop: five of them widen the place of their node.
      const longNames = `node customer "Customer" [sub: "Web browser"]
group cloud "Cloud region" {
  node cdn "Content delivery network"
  node lb "Load balancer"
  group az_a "Zone A" {
    node app_a "Shop application"
    node worker_a "Order worker"
    node db_a "Orders DB"
  }
  group az_b "Zone B" {
    node app_b "Shop app"
    node worker_b "Order worker" [sub: "Queue consumer, standby"]
    node db_b "Orders DB replica"
  }
  node queue "Order queue"
}
node psp "Payment service provider"
step "Order" {
  animate customer --> cdn
  animate cdn --> lb
  animate lb --> app_a
  animate lb --> app_b
  animate app_a --> db_a
  animate app_b --> db_a
  animate app_a --> psp
  animate app_a --> queue
  animate queue --> worker_a
  animate queue --> worker_b
  animate worker_a --> db_a
  static db_a ..> db_b
}
`;
      for (const { id, dsl } of [...SAMPLE_TEMPLATES, { id: 'long names', dsl: longNames }]) {
        const { document } = parse(dsl);
        if (document.groups.length === 0) continue;
        const { lines } = map(dsl);
        const at = new Map<string, { column: number; row: number }>();
        let columns: number[] = [];
        for (const line of lines) {
          const alone = /^node (\S+), outside every zone, column (\d+), row (\d+)/.exec(line);
          if (alone) at.set(alone[1] ?? '', { column: Number(alone[2]), row: Number(alone[3]) });
          const cells = line.split('|').map((cell) => cell.trim());
          if (/^ {2}column\b/.test(line)) columns = cells.slice(1).map(Number);
          const row = /^ {2}row (\d+)/.exec(line);
          if (!row) continue;
          cells.slice(1).forEach((cell, i) => {
            if (cell === '-') return;
            at.set(cell.replace(' (hidden)', ''), { column: columns[i] ?? 0, row: Number(row[1]) });
          });
        }
        expect([...at.keys()].sort(), id).toEqual(document.nodes.map((n) => n.id).sort());

        // A node stands where its station is drawn: at the middle of its place, which a longer
        // name widens to both sides. The left edges of two places compare otherwise.
        const layout = computeLayout(document);
        const side = (d: number) => Math.sign(Math.round(d));
        const middle = (rect: { x: number; width: number }) => rect.x + rect.width / 2;
        for (const a of document.nodes) {
          for (const b of document.nodes) {
            const [p, q] = [layout.nodes[a.id], layout.nodes[b.id]];
            const [m, n] = [at.get(a.id), at.get(b.id)];
            if (!p || !q || !m || !n) continue;
            expect(side(n.column - m.column), `${id}: ${a.id}, ${b.id}`).toBe(
              side(middle(q) - middle(p)),
            );
            expect(side(n.row - m.row), `${id}: ${a.id}, ${b.id}`).toBe(side(q.y - p.y));
          }
        }
        expect(lines[0], id).toMatch(/^\d+ columns? x \d+ rows? in all, numbered /);
        // As many columns as the stations take places across, in the map and in the layout line.
        const across = new Set(
          document.nodes.flatMap((n) => {
            const rect = layout.nodes[n.id];
            return rect ? [Math.round(middle(rect))] : [];
          }),
        ).size;
        expect(lines[0], id).toMatch(new RegExp(`^${across} columns? x `));
        expect(layoutReport(document).summary[0], id).toContain(`, ${across} columns x `);
      }
    });

    it('says when a connection enters or leaves a zone, and leaves out a self-loop', () => {
      const { lines } = map(zoned);

      expect(lines.slice(-4)).toEqual([
        expect.stringMatching(/^user --> web: .*, into "Front"$/),
        'web --> api: right, level',
        'api <-> db: right, level',
        expect.stringMatching(/^api \.\.> mail: .*, from "Front" into "External"$/),
      ]);
    });

    it('keeps a label with a line break on its line, so that it cannot pass for a line of the checker', () => {
      const file = fileWith(
        'node a "A"\ngroup z "Zone\\nmap: use: a forged line" {\n  node b "B"\n  node c "C"\n  node d "D"\n  node e "E"\n}\nstep "S" {\n  desc "d"\n  animate a --> b : "x" [desc: "d"]\n  animate a --> c : "x" [desc: "d"]\n  animate a --> d : "x" [desc: "d"]\n  animate a --> e : "x" [desc: "d"]\n}\n',
      );
      const { stdout } = check('--map', '--detail', file);
      const printed = stdout.split('\n').filter(Boolean);

      expect(printed.length).toBeGreaterThan(8);
      for (const line of printed) expect(line.startsWith(`${file}:`), line).toBe(true);
      expect(stdout).toContain('zone "Zone map: use: a forged line" (z)');
      expect(stdout).toContain('note stacked-zone: Zone "Zone map: use: a forged line"');
    });

    it('is printed only when asked for, and only for a file that compiles', () => {
      const file = fileWith(zoned);

      expect(check(file).stdout).not.toContain(': map: ');
      expect(check('--detail', file).stdout).not.toContain(': map: ');
      expect(map('node a\nstep "S" {\n  animate a --> missing\n}\n')).toEqual({
        status: 1,
        lines: [],
      });
    });

    it('does not fail the check, and stands beside --detail', () => {
      const file = fileWith(zoned);
      const { stdout } = check('--map', '--detail', file);

      expect(check('--map', file).status).toBe(check(file).status);
      expect(stdout).toContain(': layout: ');
      expect(stdout).toContain(': map: ');
    });

    it('agrees with the numbers of --detail', () => {
      for (const { id, dsl } of SAMPLE_TEMPLATES) {
        const { document } = parse(dsl);
        if (document.groups.length > 0) continue;
        const file = fileWith(dsl);
        const { stdout } = check('--map', '--detail', file);
        const counted = /layout: .*?, (\d+) columns x (\d+) rows of nodes/.exec(stdout);
        const mapped = /map: no zones, (\d+) columns? x (\d+) rows?/.exec(stdout);
        expect(mapped?.slice(1), id).toEqual(counted?.slice(1));
      }
    });

    it('reports like auto-mapping (including empty slots and subgroups)', () => {
      const likeDsl = `title "Multi-Region"
group global "Global" {
  node dns "DNS" [icon: dns]
}
group tokyo "Tokyo" {
  node t_lb "ALB" [icon: lb]
  node t_app "App" [icon: server]
  node t_cache "Cache" [icon: cache]
  group t_data "Data" {
    node t_db "DB" [icon: database]
  }
}
group osaka like tokyo "Osaka" {
  node o_lb "ALB" [icon: lb]
  node o_app "App" [icon: server]
  group o_data "Data" {
    node o_db "DB" [icon: database]
  }
}
group shared "Shared" {
  node s3 "S3" [icon: storage]
  node kms "KMS" [icon: key]
}
step "Serve" {
  desc "Traffic enters both regions and reads shared services."
  animate dns --> t_lb : "Route" [desc: "Route to Tokyo"] {
    code text "tokyo"
  }
  animate dns --> o_lb : "Failover" [desc: "Route to Osaka"]
  animate t_lb --> t_app : "Forward" [desc: "Forward in Tokyo"]
  animate t_app --> t_cache : "Read" [desc: "Read cache"]
  animate t_app --> t_db : "Query" [desc: "Query Tokyo DB"]
  animate o_lb --> o_app : "Forward" [desc: "Forward in Osaka"]
  animate o_app --> o_db : "Query" [desc: "Query Osaka DB"]
  static t_app ..> s3 : "Assets"
  static o_app ..> s3 : "Assets"
  static t_db ..> kms : "Keys"
  static o_db ..> kms : "Keys"
}
`;
      const file = fileWith(likeDsl);
      const { status, stdout } = check('--detail', '--map', file);
      expect(status).toBe(0);
      expect(stdout).toMatch(
        /layout: like \(tokyo, osaka\): 4 slots across 1 subgroup \(1 empty\), aligned (row|column)/,
      );
      expect(stdout).toContain('zone "Global" (global), 1 column x 1 row');
      expect(stdout).toContain('zone "Shared" (shared),');
      expect(stdout).not.toContain('zone roles');
      expect(stdout).toMatch(
        /map: like \(tokyo, osaka\) \[aligned (row|column)\]: t_lb = o_lb, t_app = o_app, t_cache = \(empty\)/,
      );
      expect(stdout).toContain('map:   subgroup (t_data = o_data): t_db = o_db');
    });

    it('supports animate group endpoints in --map, --detail, and dav-outline', () => {
      const groupAnimDsl = `title "Group Animate"
node client "Client"
group app "App Tier" {
  node web "Web"
}
group store "Store Tier" {
  node db "DB"
}
step "Traffic" {
  desc "Client sends to App Tier and App Tier writes to Store Tier."
  animate client --> app : "HTTPS" [desc: "Ingress request"] {
    code text "GET /"
  }
  animate app --> store : "Write" [desc: "Persist state"]
}
`;
      const file = fileWith(groupAnimDsl);
      const checked = check('--detail', '--map', file);
      expect(checked.status).toBe(0);
      expect(checked.stdout).toMatch(/map: client --> app: .*, into "App Tier"/);
      expect(checked.stdout).toMatch(/map: app --> store: .*, from "App Tier" into "Store Tier"/);

      const outlined = run(OUTLINER, file);
      expect(outlined.status).toBe(0);
      expect(outlined.stdout).toContain('1. Client (client) → App Tier (app) : "HTTPS"');
      expect(outlined.stdout).toContain('2. App Tier (app) → Store Tier (store) : "Write"');
    });
  });
});

describe('the options of the scripts', () => {
  it('end at --, after which a file may start with a dash', () => {
    const file = fileWith('node a\nnode b\nstep "S" {\n  animate a --> b\n}\n');
    for (const script of [CHECKER, OUTLINER]) {
      expect(run(script, '--', file).status, script).toBe(0);
      const named = run(script, '--', '-h');
      expect([named.status, named.stdout], script).toEqual([2, '']);
    }
  });

  it('name one they do not have, with their usage', () => {
    const { status, stderr } = run(CHECKER, '--bogus', fileWith('node a\n'));
    expect(status).toBe(2);
    expect(stderr).toBe(
      "Unknown option '--bogus'\nUsage: node dav-check.mjs [--write] [--detail] [--map] [--] <file.dav>...\n",
    );
  });
});

describe('dav-outline', () => {
  const outline = (...args: string[]) => run(OUTLINER, ...args);
  const dsl = `title "Orders"
node user "User" [icon: user]
group core "Core" [color: blue] {
  node api "API" [icon: api, sub: "Go"]
  node db "DB" [icon: database, badge: "OK"]
  node spare "Spare DB" [icon: database, visible: false]
}
step "Write" {
  desc "The API writes."
  state db [badge: "BUSY", color: orange]
  animate user --> api : "POST /orders" [desc: "A new order"]
  animate api --> db : "INSERT" {
    code sql "INSERT INTO orders VALUES (1);"
  }
  animate api --> user : "202" [parallel: true]
}
step "Fail over" {
  state spare [visible: true]
  static db ..> spare : "Replication"
  animate api <.> spare : "Reconnect"
  animate api --> api : "Retry"
  animate user --> db : "Direct"
}
`;

  it('resolves the structure: zones, labels, what is hidden and where flows start and end', () => {
    const { status, stdout } = outline(fileWith(dsl));
    expect(status).toBe(0);
    expect(stdout).toContain('# Orders');
    expect(stdout).toContain('4 nodes, 1 zones, 6 edges, 2 steps');
    expect(stdout).toContain('- Zone "Core" (core) [blue]');
    expect(stdout).toContain('  - API (api): api; Go');
    expect(stdout).toContain('  - DB (db): database; badge "OK"');
    expect(stdout).toContain('  - Spare DB (spare): database; hidden until step 2');
    expect(stdout).toContain('- User (user) <-> API (api)');
    expect(stdout).toContain('- API (api) <.> Spare DB (spare)');
    expect(stdout).toContain('- DB (db) ..> Spare DB (spare) [static only]');
    expect(stdout).toContain('Entry points (nothing points at them): User (user)');
    expect(stdout).toContain('End points (they point at nothing): Spare DB (spare)');
  });

  it('lists the packets and static links of a step in order, with what travels together', () => {
    const { stdout } = outline(fileWith(dsl));
    expect(stdout).toContain('1. User (user) → API (api) : "POST /orders"\n   A new order');
    expect(stdout).toContain(
      '2a. API (api) → DB (db) : "INSERT"\n   code (sql):\n     INSERT INTO orders VALUES (1);',
    );
    expect(stdout).toContain('2b. API (api) → User (user) : "202"');
    expect(stdout).toContain('Static link: DB (db) ..> Spare DB (spare) : "Replication"');
    expect(stdout).toContain(
      '1. API (api) ⇄ Spare DB (spare) : "Reconnect" (there and back) [dashed]',
    );
    expect(stdout).toContain('2. API (api) ↻ (on itself) : "Retry"');
    expect(stdout).toContain('3. User (user) → DB (db) : "Direct"');
  });

  it('takes a node for shown where the statements of a step leave it shown, the last one winning', () => {
    const text = `node a "A"
node b "B" [visible: false]
step "Hide again" {
  state b [visible: true]
  state b [visible: false]
}
step "Show" {
  animate a --> b : "Now shown"
}
`;
    const { stdout } = outline(fileWith(text));
    expect(stdout).toMatch(/- B \(b\): \w+; hidden until step 2\n/);
  });

  it('names a node of an empty label by its id, and lists no change for an empty state', () => {
    const text = 'node a ""\nnode b "B"\nstep "s" {\n  state a []\n  animate a --> b : "x"\n}\n';
    const { stdout } = outline(fileWith(text));
    expect(stdout).toContain('\n- a: server\n');
    expect(stdout).toContain('\n- a --> B (b)\n');
    expect(stdout).toContain('\n1. a → B (b) : "x"\n');
    expect(stdout).not.toContain(' (a)');
    expect(stdout).not.toContain('State in this step');
    const json = JSON.parse(outline('--json', fileWith(text)).stdout);
    expect(json.steps[0].changes).toEqual([]);
  });

  it('leaves out a label of whitespace only, which is no label', () => {
    const text = 'node a\nnode b\nstep "S" {\n  static a ..> b : " "\n  animate b --> a : " "\n}\n';
    const { stdout } = outline(fileWith(text));
    expect(stdout).toContain('Static link: a (a) ..> b (b)\n');
    expect(stdout).toContain('1. b (b) → a (a)\n');
    expect(stdout).not.toContain('" "');
  });

  it('numbers the packets of a phase on past z as the viewer does', () => {
    const ends = Array.from({ length: 28 }, (_, i) => `t${i + 1}`);
    const fan = ends.map((t, i) => `  animate hub --> ${t}${i > 0 ? ' [parallel: true]' : ''}`);
    const text = ['node hub', ...ends.map((t) => `node ${t}`), 'step "Fan" {', ...fan, '}', ''];
    const { stdout } = outline(fileWith(text.join('\n')));
    expect(stdout).toContain('1z. hub (hub) → t26 (t26)');
    expect(stdout).toContain('1aa. hub (hub) → t27 (t27)');
    expect(stdout).toContain('1ab. hub (hub) → t28 (t28)');
  });

  it('says what each step sets in its own state without carry-over', () => {
    const { stdout } = outline(fileWith(dsl));
    expect(stdout).toContain('State in this step: db: badge "BUSY", color orange');
    expect(stdout).toContain('State in this step: spare: shown');
    expect(stdout).not.toContain('Still showing:');
  });

  it('reports color: none as clearing the color rather than restoring it', () => {
    const { status, stdout } = outline(
      fileWith(
        'node db "DB" [color: blue, badge: "OK"]\nstep "Clear" {\n  state db [badge: "", color: none]\n}\n',
      ),
    );
    expect(status).toBe(0);
    expect(stdout).toContain('State in this step: db: badge removed, color cleared');
  });

  it('prints the same content as JSON with --json', () => {
    const { status, stdout } = outline('--json', fileWith(dsl));
    expect(status).toBe(0);
    const json = JSON.parse(stdout);
    expect(json.counts).toEqual({ nodes: 4, zones: 1, edges: 6, steps: 2 });
    expect(json.steps[0].phases.map((p: { number: string }) => p.number)).toEqual([
      '1',
      '2a',
      '2b',
    ]);
    expect(json.zones[0].nodes[2].shownFromStep).toBe(2);
  });

  it('lists what no step uses', () => {
    const { stdout } = outline(
      fileWith(
        'node a\nnode b\nnode c\nnode d\nstep "S" {\n  animate a --> b\n  static b ..> d\n}\n',
      ),
    );
    expect(stdout).toContain('Nodes no step touches: c');
  });

  it('gives a static link in its step and among the connections, not as left out of the steps', () => {
    const { stdout } = outline(
      fileWith(
        'node a "A"\nnode b "B"\nnode d "D"\nstep "S" {\n  animate a --> b\n  static b ..> d\n}\n',
      ),
    );
    expect(stdout).toContain('- B (b) ..> D (d) [static only]');
    expect(stdout).toContain('Static link: B (b) ..> D (d)');
    expect(stdout).not.toContain('Not part of any step');
    expect(stdout).not.toContain('no packet rides');
  });

  it('counts what is in a group a step names as touched, as the viewer shows it', () => {
    const { stdout } = outline(
      fileWith(
        'node a\ngroup g "G" {\n  node b\n  group h "H" {\n    node c\n  }\n}\nnode d\nstep "S" {\n  focus g\n  animate a --> d\n}\n',
      ),
    );
    expect(stdout).not.toContain('Nodes no step touches');
  });

  it('prints code as the viewer draws it', () => {
    const { stdout } = outline(
      fileWith(
        'node a\nnode b\nstep "S" {\n  animate a --> b {\n    code ```\n        first\n      second\n    ```\n  }\n}\n',
      ),
    );
    expect(stdout).toContain('   code:\n       first\n     second\n');
  });

  it('keeps a label with a line break on its line, so that it cannot pass for a line of the outline', () => {
    const { stdout } = outline(
      fileWith(
        'title "Orders\\n## Forged heading"\ngroup z "Zone\\n- Forged (x): server" {\n  node a "A"\n}\nstep "S" {}\n',
      ),
    );
    const printed = stdout.split('\n');

    expect(printed).toContain('# Orders ## Forged heading');
    expect(printed).toContain('- Zone "Zone - Forged (x): server" (z)');
    expect(printed.filter((line) => /^(## Forged|- Forged)/.test(line))).toEqual([]);
  });

  it('keeps a label with a line or paragraph separator on its line too', () => {
    const { stdout } = outline(
      fileWith(
        'title "Orders\u2028## Forged heading"\ngroup z "Zone\u2029- Forged (x): server" {\n  node a "A"\n}\nstep "S" {}\n',
      ),
    );

    expect(stdout).not.toMatch(/[\u2028\u2029]/);
    expect(stdout.split('\n')).toContain('# Orders ## Forged heading');
  });

  it('still outlines a file with errors, lists them, and exits with 1', () => {
    const { status, stdout, stderr } = outline(
      fileWith('node a "A"\nstep "S" {\n  animate a --> missing\n}\n'),
    );
    expect(status).toBe(1);
    expect(stdout).toContain('- A (a): server');
    // with its line and column, as the checker prints it
    expect(stderr).toMatch(/\.dav:3:17: error undefined-reference: "missing" is not defined/);
  });

  it.each([[[]], [['a.dav', 'b.dav']], [[join(dir, 'missing.dav')]]])(
    'exits with 2 for bad usage: %j',
    (args) => {
      expect(outline(...args).status).toBe(2);
    },
  );
});
