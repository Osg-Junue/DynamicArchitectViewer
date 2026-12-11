import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { format } from '../../dsl';
import { importContent } from '../../exporter';
import { pathKey } from '../export';
import { runCli } from '../main';

const ROOT = resolve(__dirname, '../../../../..');
const PACKAGE = join(ROOT, 'apps/cli');
const BUILT = join(PACKAGE, 'dist/dav.mjs');

const DIAGRAM = `title "Checkout"

node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "Orders DB" [icon: database]

step "Place an order" {
  animate browser --> api : "POST /orders"
}

step "Store it" {
  animate api --> db : "Insert"
}
`;
const WITH_ERROR = 'node a "A"\nstep "S" {\n  animate a --> missing\n}\n';
const WITH_WARNING = 'title "a"\ntitle "b"\nnode a "A"\nstep "S" {}\n';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'dav-cli-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const fileWith = (text: string, name = 'checkout.dav') => {
  const file = join(dir, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
  return file;
};
const read = (name: string) => readFileSync(join(dir, name), 'utf8');

/** Runs the command line in this process, with what it prints. */
async function dav(...args: string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const log = vi.spyOn(console, 'log').mockImplementation((line) => {
    stdout.push(String(line));
  });
  const error = vi.spyOn(console, 'error').mockImplementation((line) => {
    stderr.push(String(line));
  });
  try {
    const status = await runCli(args, '9.9.9');
    return { status, stdout: stdout.join('\n'), stderr: stderr.join('\n') };
  } finally {
    log.mockRestore();
    error.mockRestore();
  }
}

describe('dav', () => {
  it('lists its commands, and says its version', async () => {
    const help = await dav('--help');
    expect(help.status).toBe(0);
    for (const command of ['export', 'check', 'format', 'outline', 'migrate']) {
      expect(help.stdout).toContain(`  ${command} `);
    }
    expect(await dav('--version')).toMatchObject({ status: 0, stdout: '9.9.9' });
  });

  it('rejects no command and a command it does not have', async () => {
    expect((await dav()).status).toBe(2);
    const unknown = await dav('render', 'a.dav');
    expect(unknown.status).toBe(2);
    expect(unknown.stderr).toContain('there is no command "render" in version 9.9.9');
  });

  it.each(['constructor', '__proto__'])('has no command "%s" either', async (name) => {
    const { status, stderr } = await dav(name, 'a.dav');

    expect(status).toBe(2);
    expect(stderr).toContain(`there is no command "${name}"`);
  });

  it.each(['export', 'format', 'check', 'outline', 'migrate'])(
    '%s shows its own help',
    async (command) => {
      const { status, stdout } = await dav(command, '--help');
      expect(status).toBe(0);
      expect(stdout).toContain(`Usage: dav ${command}`);
      expect(stdout).toContain('Options:');
    },
  );

  it.each([
    ['check', ['--write', '--detail', '--map']],
    ['outline', ['--json']],
  ])('the help of %s says what each of its options does', async (command, options) => {
    const { stdout } = await dav(command, '--help');
    for (const option of options) expect(stdout).toMatch(new RegExp(`^  ${option} {2,}\\S`, 'm'));
  });

  it.each([
    ['export', '--bogus', 'a.dav'],
    ['export'],
    ['export', '--format', 'png', 'a.dav'],
    ['export', '--camera', 'near', 'a.dav'],
    ['export', '--step', '0', 'a.dav'],
    ['export', '--step', 'two', 'a.dav'],
    ['export', '--locale', 'fr', 'a.dav'],
    ['export', '--format', 'html', '--still', 'a.dav'],
    ['export', '--labels', 'a.dav'],
    ['export', '--labels', '--step', '1', 'a.dav'],
    ['export', '--out', 'a.html', '--step', '1', 'a.dav'],
    ['export', '--out', 'a.svg', '--out-dir', 'out', 'a.dav'],
    ['export', '--out', 'a.svg', 'a.dav', 'b.dav'],
    ['format'],
    ['format', '--write', 'a.dav'],
    ['check'],
    ['outline'],
  ])('rejects "dav %s %s %s %s" as misuse', async (...args) => {
    const { status } = await dav(...args.filter((arg) => arg !== undefined));
    expect(status).toBe(2);
  });

  it.each(['-o', '--out', '--out-dir'])(
    'takes an empty name after %s for misuse',
    async (option) => {
      const { status, stderr } = await dav('export', option, '', fileWith(DIAGRAM));

      expect(status).toBe(2);
      expect(stderr).toContain(
        `dav export: ${option === '--out-dir' ? '--out-dir' : '--out'} takes`,
      );
      expect(existsSync(join(dir, 'checkout.svg'))).toBe(false);
    },
  );

  it('names the option it does not know, its version, and where the help is', async () => {
    const { stderr } = await dav('export', '--bogus', 'a.dav');
    expect(stderr).toBe(
      'dav export: Unknown option \'--bogus\'\nRun "dav export --help" for the options of version 9.9.9.',
    );
  });

  it('fails with 2 for a file that cannot be read', async () => {
    for (const command of ['export', 'format', 'check', 'outline', 'migrate']) {
      expect((await dav(command, join(dir, 'missing.dav'))).status).toBe(2);
    }
  });

  it('goes on past a file that cannot be read, names each, and fails with 2 at the end', async () => {
    const files = [
      fileWith(DIAGRAM, 'a.dav'),
      join(dir, 'missing-1.dav'),
      fileWith(`${DIAGRAM}\n\n`, 'b.dav'),
      join(dir, 'missing-2.dav'),
    ];
    expect((await dav('export', ...files)).status).toBe(2);
    expect(existsSync(join(dir, 'a.svg'))).toBe(true);
    expect(existsSync(join(dir, 'b.svg'))).toBe(true);
    for (const command of [['export', '--check'], ['format'], ['check']]) {
      const { status, stderr } = await dav(...command, ...files);
      expect(status, command.join(' ')).toBe(2);
      expect(stderr).toContain('missing-1.dav');
      expect(stderr).toContain('missing-2.dav');
    }
    // format went on to b.dav, after the first file it could not read, and wrote it
    expect(read('b.dav')).toBe(format(DIAGRAM));
  });

  describe('given a pattern, as PowerShell and cmd.exe hand it over', () => {
    it('exports every diagram the pattern matches', async () => {
      fileWith(DIAGRAM, 'a.dav');
      fileWith(DIAGRAM, 'b.dav');
      const { status } = await dav('export', join(dir, '*.dav'));

      expect(status).toBe(0);
      expect(existsSync(join(dir, 'a.svg'))).toBe(true);
      expect(existsSync(join(dir, 'b.svg'))).toBe(true);
    });

    it('checks and formats what it matches, in the order of the names', async () => {
      fileWith(WITH_ERROR, 'b.dav');
      fileWith(DIAGRAM, 'a.dav');
      const check = await dav('check', join(dir, '?.dav'));
      const formatted = await dav('format', join(dir, '*.dav'));

      expect(check.status).toBe(1);
      expect(check.stdout.indexOf('a.dav')).toBeLessThan(check.stdout.indexOf('b.dav'));
      expect(formatted.status).toBe(0);
      expect(formatted.stdout.indexOf('a.dav')).toBeLessThan(formatted.stdout.indexOf('b.dav'));
    });

    it('matches directories too', async () => {
      fileWith(DIAGRAM, 'one/x.dav');
      fileWith(DIAGRAM, 'two/x.dav');

      expect((await dav('export', join(dir, '*', 'x.dav'))).status).toBe(0);
      expect(existsSync(join(dir, 'one', 'x.svg'))).toBe(true);
      expect(existsSync(join(dir, 'two', 'x.svg'))).toBe(true);
    });

    it('outlines the one diagram a pattern matches, and rejects a pattern that matches two', async () => {
      fileWith(DIAGRAM, 'a.dav');
      expect((await dav('outline', join(dir, '*.dav'))).status).toBe(0);

      fileWith(DIAGRAM, 'b.dav');
      expect((await dav('outline', join(dir, '*.dav'))).status).toBe(2);
    });

    it('fails with 2 for a pattern that matches nothing, and names it', async () => {
      const { status, stderr } = await dav('export', join(dir, '*.dav'));

      expect(status).toBe(2);
      expect(stderr).toContain('*.dav');
    });
  });
});

describe('dav export', () => {
  it('writes an animated SVG next to the diagram, by its name', async () => {
    const { status, stdout } = await dav('export', fileWith(DIAGRAM));
    const svg = read('checkout.svg');

    expect(status).toBe(0);
    expect(stdout).toContain('checkout.svg');
    expect(svg.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<svg ')).toBe(true);
    expect(svg).toContain('<animate');
    expect(svg).not.toContain('<script');
  });

  it('exports every diagram it is given, into --out-dir when there is one', async () => {
    const out = join(dir, 'media', 'diagrams');
    const { status } = await dav(
      'export',
      '--out-dir',
      out,
      fileWith(DIAGRAM, 'a.dav'),
      fileWith(DIAGRAM, 'b.dav'),
    );

    expect(status).toBe(0);
    expect(existsSync(join(out, 'a.svg'))).toBe(true);
    expect(existsSync(join(out, 'b.svg'))).toBe(true);
    expect(existsSync(join(dir, 'a.svg'))).toBe(false);
  });

  it('writes nothing when two diagrams would be one file in --out-dir', async () => {
    const out = join(dir, 'out');
    const one = fileWith(DIAGRAM, 'one/x.dav');
    const two = fileWith(DIAGRAM, 'two/x.dav');
    const { status, stderr } = await dav('export', '--out-dir', out, one, two);

    expect(status).toBe(2);
    expect(stderr).toContain(`${one} and ${two} would both be written to ${join(out, 'x.svg')}`);
    expect(existsSync(out)).toBe(false);
    expect((await dav('export', '--check', '--out-dir', out, one, two)).status).toBe(2);
  });

  it('takes one diagram given twice as it is', async () => {
    const file = fileWith(DIAGRAM);

    expect((await dav('export', file, file)).status).toBe(0);
  });

  it('writes a still picture with --still, and keeps the whole diagram with --camera whole', async () => {
    const file = fileWith(DIAGRAM);
    await dav('export', file);
    const follow = read('checkout.svg');
    await dav('export', '--still', '-o', join(dir, 'still.svg'), file);
    await dav('export', '--camera', 'whole', '-o', join(dir, 'whole.svg'), file);

    expect(read('still.svg')).not.toContain('<animate');
    expect(read('whole.svg')).toContain('<animate');
    expect(read('whole.svg')).not.toBe(follow);
  });

  it('exports one step, numbered from 1, under a name that tells it apart', async () => {
    const file = fileWith(DIAGRAM);

    expect((await dav('export', '--step', '2', file)).status).toBe(0);
    expect(read('checkout-step2.svg')).toContain('Store it');
    expect(read('checkout-step2.svg')).not.toContain('Place an order');
    expect(existsSync(join(dir, 'checkout.svg'))).toBe(false);
  });

  it('fails for a step the diagram does not have', async () => {
    const { status, stderr } = await dav('export', '--step', '3', fileWith(DIAGRAM));

    expect(status).toBe(1);
    expect(stderr).toContain('no step 3 in a diagram with 2 steps');
    expect(existsSync(join(dir, 'checkout-step3.svg'))).toBe(false);
  });

  it('writes standalone HTML that the source can be extracted from', async () => {
    const { status } = await dav('export', '--format', 'html', '--locale', 'ja', fileWith(DIAGRAM));
    const html = read('checkout.html');

    expect(status).toBe(0);
    expect(html.startsWith('<!DOCTYPE html>\n<html lang="ja">')).toBe(true);
    expect(importContent(html)).toMatchObject({ ok: true, dsl: DIAGRAM });
  });

  it('takes the format from the name given to --out', async () => {
    await dav('export', '-o', join(dir, 'page.html'), fileWith(DIAGRAM));

    expect(read('page.html').startsWith('<!DOCTYPE html>')).toBe(true);
  });

  it('embeds showLabels when --labels is passed with HTML export', async () => {
    const { status } = await dav(
      'export',
      '--format',
      'html',
      '--labels',
      '-o',
      join(dir, 'labeled.html'),
      fileWith(DIAGRAM),
    );
    expect(status).toBe(0);
    expect(read('labeled.html')).toContain('"showLabels":true');
  });

  it('rejects --labels on animated SVG with exit code 2 and writes no file', async () => {
    const file = fileWith(DIAGRAM);
    const animated = await dav('export', '--labels', file);
    expect(animated.status).toBe(2);
    expect(animated.stderr).toContain('--labels applies to a still SVG (--still) or to HTML');
    expect(existsSync(join(dir, 'checkout.svg'))).toBe(false);

    const stepAnimated = await dav('export', '--labels', '--step', '1', file);
    expect(stepAnimated.status).toBe(2);
    expect(stepAnimated.stderr).toContain('--labels applies to a still SVG (--still) or to HTML');
    expect(existsSync(join(dir, 'checkout-step1.svg'))).toBe(false);
  });

  it('draws edge labels on a still SVG with --still --labels', async () => {
    const file = fileWith(DIAGRAM);
    const overview = await dav('export', '--still', '--labels', '-o', join(dir, 'still.svg'), file);
    expect(overview.status).toBe(0);
    expect(read('still.svg')).not.toContain('<animate');
    expect(read('still.svg')).toContain('POST /orders');

    const step = await dav('export', '--still', '--step', '2', '--labels', file);
    expect(step.status).toBe(0);
    expect(read('checkout-step2.svg')).not.toContain('<animate');
    expect(read('checkout-step2.svg')).toContain('Insert');
  });

  it('exports nothing from a diagram with an error, and says where the error is', async () => {
    const file = fileWith(WITH_ERROR);
    const { status, stderr } = await dav('export', file);

    expect(status).toBe(1);
    expect(stderr).toContain(`${file}:3:17: error undefined-reference`);
    expect(existsSync(join(dir, 'checkout.svg'))).toBe(false);
  });

  it('goes on to the next diagram after one with an error', async () => {
    const { status } = await dav(
      'export',
      fileWith(WITH_ERROR, 'broken.dav'),
      fileWith(DIAGRAM, 'fine.dav'),
    );

    expect(status).toBe(1);
    expect(existsSync(join(dir, 'fine.svg'))).toBe(true);
  });

  it('exports a diagram that only has warnings, and shows them', async () => {
    const { status, stderr } = await dav('export', fileWith(WITH_WARNING));

    expect(status).toBe(0);
    expect(stderr).toContain('warning duplicate-title');
    expect(existsSync(join(dir, 'checkout.svg'))).toBe(true);
  });

  it('reads a file that starts with a byte order mark', async () => {
    expect((await dav('export', fileWith(`﻿${DIAGRAM}`))).status).toBe(0);
  });

  it('does not replace the diagram with its own export', async () => {
    const file = fileWith(DIAGRAM, 'diagram.svg');
    const { status } = await dav('export', file);

    expect(status).toBe(1);
    expect(readFileSync(file, 'utf8')).toBe(DIAGRAM);
  });

  it('takes two names of one file as one where the case of a name does not matter', () => {
    expect(pathKey('one/DIAGRAM.DAV', 'win32')).toBe(pathKey('one/diagram.dav', 'win32'));
    expect(pathKey('one/DIAGRAM.DAV', 'darwin')).toBe(pathKey('one/diagram.dav', 'darwin'));
    expect(pathKey('one/DIAGRAM.DAV', 'linux')).not.toBe(pathKey('one/diagram.dav', 'linux'));
  });

  it.runIf(process.platform === 'win32' || process.platform === 'darwin')(
    'does not replace the diagram through a name in other case, nor write two diagrams to one',
    async () => {
      const file = fileWith(DIAGRAM, 'one/diagram.dav');
      const { status } = await dav('export', file, '-o', join(dir, 'one', 'DIAGRAM.DAV'));
      expect(status).toBe(1);
      expect(readFileSync(file, 'utf8')).toBe(DIAGRAM);

      const out = join(dir, 'out');
      const two = fileWith(DIAGRAM, 'two/Diagram.dav');
      expect((await dav('export', '--out-dir', out, file, two)).status).toBe(2);
      expect(existsSync(out)).toBe(false);
    },
  );

  describe('--check', () => {
    it('passes for a file that is what the diagram exports, and writes nothing', async () => {
      const file = fileWith(DIAGRAM);
      await dav('export', file);
      const written = read('checkout.svg');
      const { status, stdout } = await dav('export', '--check', file);

      expect(status).toBe(0);
      expect(stdout).toContain('up to date');
      expect(read('checkout.svg')).toBe(written);
    });

    it('fails after the diagram changed, and leaves the file as it was', async () => {
      const file = fileWith(DIAGRAM);
      await dav('export', file);
      const written = read('checkout.svg');
      writeFileSync(file, DIAGRAM.replace('"Insert"', '"Insert order"'));
      const { status, stderr } = await dav('export', '--check', file);

      expect(status).toBe(1);
      expect(stderr).toContain('out of date');
      expect(read('checkout.svg')).toBe(written);
    });

    it('fails with 2 for a target it cannot read, which is no file that is missing', async () => {
      const file = fileWith(DIAGRAM);
      mkdirSync(join(dir, 'checkout.svg'));
      const { status, stderr } = await dav('export', '--check', file);

      expect(status).toBe(2);
      expect(stderr).toContain('checkout.svg cannot be read');
      expect(stderr).not.toContain('missing');
    });

    it('fails for a file that is not there', async () => {
      const { status, stderr } = await dav('export', '--check', fileWith(DIAGRAM));

      expect(status).toBe(1);
      expect(stderr).toContain('missing');
      expect(existsSync(join(dir, 'checkout.svg'))).toBe(false);
    });

    it('takes no notice of line endings a checkout changed', async () => {
      const file = fileWith(DIAGRAM);
      await dav('export', file);
      writeFileSync(join(dir, 'checkout.svg'), read('checkout.svg').replace(/\n/g, '\r\n'));

      expect((await dav('export', '--check', file)).status).toBe(0);
    });

    it('takes no notice of the line endings of the diagram in HTML, which carries its text', async () => {
      const file = fileWith(DIAGRAM);
      await dav('export', '--format', 'html', file);
      const fromLf = read('checkout.html');
      writeFileSync(file, DIAGRAM.replace(/\n/g, '\r\n'));

      expect((await dav('export', '--check', '--format', 'html', file)).status).toBe(0);
      await dav('export', '--format', 'html', file);
      expect(read('checkout.html')).toBe(fromLf);
      expect(importContent(fromLf)).toMatchObject({ ok: true, dsl: DIAGRAM });
    });

    it('compares with the options it is given', async () => {
      const file = fileWith(DIAGRAM);
      await dav('export', file);

      expect((await dav('export', '--check', '--camera', 'whole', file)).status).toBe(1);
    });
  });
});

describe('dav format', () => {
  const UNFORMATTED =
    'node   a "A"   [icon:server]\n// kept\nnode b "B"\nstep "S" {\n  animate a-->b:"x"\n}\n';

  it('formats a file in place as the editor does, and keeps comments', async () => {
    const file = fileWith(UNFORMATTED);
    const { status, stdout } = await dav('format', file);

    expect(status).toBe(0);
    expect(stdout).toContain('formatted');
    expect(read('checkout.dav')).toBe(format(UNFORMATTED));
    expect(read('checkout.dav')).not.toBe(UNFORMATTED);
    expect(read('checkout.dav')).toContain('// kept');
  });

  it('leaves a formatted file alone', async () => {
    const { status, stdout } = await dav('format', fileWith(format(UNFORMATTED)));

    expect(status).toBe(0);
    expect(stdout).toContain('unchanged');
  });

  it('with --check, fails for a file that is not formatted and writes nothing', async () => {
    const file = fileWith(UNFORMATTED);
    const { status, stderr } = await dav('format', '--check', file);

    expect(status).toBe(1);
    expect(stderr).toContain('not formatted');
    expect(read('checkout.dav')).toBe(UNFORMATTED);
    expect((await dav('format', '--check', fileWith(format(UNFORMATTED), 'b.dav'))).status).toBe(0);
  });

  it('reports a file with a syntax error instead of calling it formatted', async () => {
    const broken = 'node a "A" [\n';
    const { status, stderr } = await dav('format', fileWith(broken));

    expect(status).toBe(1);
    expect(stderr).toContain('syntax error');
    expect(read('checkout.dav')).toBe(broken);
  });

  it('reports a string that runs over a line break instead of calling the file formatted', async () => {
    const broken = 'node   a "first\\\nsecond"\nstep "S" {\n  focus a\n}\n';
    const { status, stderr } = await dav('format', fileWith(broken));

    expect(status).toBe(1);
    expect(stderr).toContain('invalid-escape');
    expect(stderr).toContain('runs over a line break');
    expect(read('checkout.dav')).toBe(broken);
    expect((await dav('format', '--check', fileWith(broken, 'b.dav'))).status).toBe(1);
  });
});

describe('dav migrate', () => {
  const V1 = `dav 1
title "Checkout"

node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "Orders DB" [icon: database]
node replica "Replica" [icon: database]

browser --> api : "HTTPS"
api --> db : "SQL"
db ..> replica : "Replication"

step "Place an order" {
  state db [badge: "BUSY"]
  animate browser --> api : "POST /orders"
}

step "Store it" {
  focus db, replica
  animate api --> db : "Insert"
}
`;

  it('rewrites a v1 file in place as a v2 file that checks cleanly, and says what it did', async () => {
    const file = fileWith(V1);
    expect((await dav('check', file)).status).toBe(1);

    const { status, stdout, stderr } = await dav('migrate', file);

    expect(status).toBe(0);
    expect(stderr).toBe('');
    expect(stdout).toBe(
      `${file}: rewritten as v2 (3 connections taken out of the top of the file, 1 static written, 1 state written again in later steps)`,
    );
    expect(read('checkout.dav')).toBe(`title "Checkout"

node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "Orders DB" [icon: database]
node replica "Replica" [icon: database]

step "Place an order" {
  state db [badge: "BUSY"]
  animate browser --> api : "POST /orders"
}

step "Store it" {
  focus db, replica
  state db [badge: "BUSY"]
  animate api --> db : "Insert"
  static db ..> replica : "Replication"
}
`);
    expect((await dav('check', file)).status).toBe(0);
    expect((await dav('export', file)).status).toBe(0);
  });

  it('leaves a v2 file as it is', async () => {
    const file = fileWith(DIAGRAM);
    const { status, stdout } = await dav('migrate', file);

    expect(status).toBe(0);
    expect(stdout).toBe(`${file}: unchanged, it is not written as v1`);
    expect(read('checkout.dav')).toBe(DIAGRAM);
  });

  it('writes nothing with --check, and fails for a v1 file only', async () => {
    const file = fileWith(V1);
    const { status, stderr } = await dav('migrate', '--check', file);

    expect(status).toBe(1);
    expect(stderr).toBe(`${file}: written as v1; "dav migrate" rewrites it as v2`);
    expect(read('checkout.dav')).toBe(V1);
    expect((await dav('migrate', '--check', fileWith(DIAGRAM, 'b.dav'))).status).toBe(0);
  });

  it('reports what cannot be carried over as a note, and what is still wrong as v2', async () => {
    const file = fileWith(
      'dav 1\nnode a\nnode b\nnode c\n\na --> b\nb --> c\n\nstep "S" {\n  animate a --> b\n  animate a --> ghost\n}\n',
    );
    const { status, stdout, stderr } = await dav('migrate', file);

    expect(status).toBe(1);
    expect(stdout).toContain(
      `${file}:7: note b --> c was shown by no step, only by the overview: it is written as a static in step 1 (line 9)`,
    );
    expect(stderr).toContain('error undefined-reference: "ghost" is not defined');
    expect(read('checkout.dav')).toContain('  static b --> c\n}');
  });
});

describe('dav check and dav outline', () => {
  it('check reports what dav-check reports', async () => {
    expect(await dav('check', fileWith(DIAGRAM))).toMatchObject({ status: 0 });
    const { status, stdout } = await dav('check', fileWith(WITH_ERROR, 'broken.dav'));

    expect(status).toBe(1);
    expect(stdout).toContain('error undefined-reference');
  });

  it('check --detail describes the layout', async () => {
    const { stdout } = await dav('check', '--detail', fileWith(DIAGRAM));

    expect(stdout).toContain('layout:');
  });

  it('check --map says which node is where', async () => {
    const { status, stdout } = await dav('check', '--map', fileWith(DIAGRAM));

    expect(status).toBe(0);
    expect(stdout).toContain('map: no zones, 3 columns x 1 row');
    expect(stdout).toContain('map: browser --> api: right, level');
    expect((await dav('check', '--help')).stdout).toContain('[--map]');
  });

  it('read their options as the other commands do: -- ends them', async () => {
    const file = fileWith(DIAGRAM);
    expect((await dav('check', '--', file)).status).toBe(0);
    expect((await dav('outline', '--json', '--', file)).status).toBe(0);
    // After --, -h is the name of a file, and no call for help.
    const named = await dav('check', '--', '-h');
    expect(named.status).toBe(2);
    expect(named.stdout).toBe('');
    expect(named.stderr).toMatch(/^-h: /);
    // An option they do not have is named, as the other commands name it.
    expect((await dav('outline', '--bogus', file)).stderr).toBe(
      'dav outline: Unknown option \'--bogus\'\nRun "dav outline --help" for the options of version 9.9.9.',
    );
  });

  it('outline prints what the diagram says, as text or as JSON', async () => {
    const file = fileWith(DIAGRAM);
    const text = await dav('outline', file);
    const json = await dav('outline', '--json', file);

    expect(text.status).toBe(0);
    expect(text.stdout).toContain('# Checkout');
    expect(JSON.parse(json.stdout)).toBeTypeOf('object');
  });
});

describe('the npm package', () => {
  const manifest = JSON.parse(readFileSync(join(PACKAGE, 'package.json'), 'utf8')) as {
    version: string;
    bin: Record<string, string>;
    files: string[];
    dependencies?: unknown;
  };
  const run = (...args: string[]) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [BUILT, ...args], {
      encoding: 'utf8',
    });
    return { status, stdout, stderr };
  };

  it('has the version of the extension, which it is released with', () => {
    const extension = JSON.parse(readFileSync(join(ROOT, 'apps/vscode/package.json'), 'utf8')) as {
      version: string;
    };

    expect(manifest.version).toBe(extension.version);
  });

  it('carries the one file its command runs, and needs no install', () => {
    expect(manifest.bin).toEqual({ dav: 'dist/dav.mjs' });
    expect(manifest.files).toEqual(['dist/dav.mjs']);
    expect(manifest.dependencies).toBeUndefined();
    expect(readFileSync(BUILT, 'utf8').startsWith('#!/usr/bin/env node\n')).toBe(true);
  });

  it('says the version of the package', () => {
    expect(run('--version')).toMatchObject({ status: 0, stdout: `${manifest.version}\n` });
  });

  it('exports as it does in this process, and sets the exit code', () => {
    const file = fileWith(DIAGRAM);

    expect(run('export', file).status).toBe(0);
    expect(run('export', '--check', file).status).toBe(0);
    expect(run('export', fileWith(WITH_ERROR, 'broken.dav')).status).toBe(1);
    expect(run('export', '--bogus', file).status).toBe(2);
  });
});
