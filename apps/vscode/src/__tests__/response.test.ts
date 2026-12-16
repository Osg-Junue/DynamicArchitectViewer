import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { format, parse } from '../dsl';
import { computeLayout } from '../layout';
import { flowLines, loopClosers } from '../layout/flow2d';
import { runOutline } from '../skill/outline';
import { reviewDetail } from '../skill/review';

/** The response arrows: `a <-- b` and `a <.. b`, a message that b sends back to a. */

const centreX = (text: string) => {
  const { nodes } = computeLayout(parse(text).document);
  return (id: string) => {
    const r = nodes[id];
    if (!r) throw new Error(`no node ${id}`);
    return r.x + r.width / 2;
  };
};

describe('a response arrow', () => {
  it('reads as the message it is: from the node named second to the node named first', () => {
    const { document, diagnostics } = parse(
      'node a\nnode b\nstep "S" {\n  animate a <-- b : "Result"\n  animate a <.. b\n  static a <-- b\n}\n',
    );
    expect(diagnostics).toEqual([]);
    const [solid, dashed] = document.steps[0]?.animations ?? [];
    expect(solid).toMatchObject({
      from: 'b',
      to: 'a',
      style: 'solid',
      direction: 'forward',
      response: true,
    });
    expect(dashed).toMatchObject({ from: 'b', to: 'a', style: 'dashed', response: true });
    expect(document.steps[0]?.statics[0]).toMatchObject({ from: 'b', to: 'a', response: true });
  });

  it('keeps its spelling when the file is formatted', () => {
    const text = 'node a\nnode b\nstep "S" {\n  animate a <-- b : "Result"\n  static a <.. b\n}\n';
    expect(format(text)).toBe(text);
  });

  it('cannot form a self-loop', () => {
    const { diagnostics } = parse('node a\nstep "S" {\n  animate a <-- a\n  static a <.. a\n}\n');
    expect(diagnostics.map((d) => [d.code, d.args?.suggestion])).toEqual([
      ['invalid-self-arrow', '-->'],
      ['invalid-self-arrow', '..>'],
    ]);
  });

  it('names its ends where they are written', () => {
    const text = 'node a\nstep "S" {\n  animate a <-- missing\n}\n';
    const { diagnostics } = parse(text);
    const undefinedRef = diagnostics.find((d) => d.code === 'undefined-reference');
    expect(text.slice(undefinedRef?.from, undefinedRef?.to)).toBe('missing');
  });
});

describe('the layout of a response', () => {
  /** The lines as the layout counts them, each with the end that stands first first. */
  const linesOf = (steps: string) =>
    flowLines(parse(`node web\nnode api\nnode worker\n${steps}`).document);
  const run = 'step "Run" {\n  animate web --> api\n  animate api --> worker\n}\n';

  it('puts the one who asked before the one who answers', () => {
    // The work goes web -> api -> worker; the worker's result goes back to the web app.
    const steps = `${run}step "Report" {\n  animate web <-- worker : "Done"\n}\n`;
    expect(linesOf(steps)).toContainEqual({ from: 'web', to: 'worker', kind: 'response' });
    expect(loopClosers(parse(`node web\nnode api\nnode worker\n${steps}`).document)).toEqual([]);
  });

  it('never turns the work round, whichever step it is written in', () => {
    // The worker is told something by the web app, where the work starts: the web app stays first.
    const told = 'step "Tell" {\n  animate worker <-- web : "Notice"\n}\n';
    for (const steps of [run + told, told + run]) {
      const lines = linesOf(steps);
      expect(lines).toContainEqual({ from: 'web', to: 'worker', kind: 'response' });
      expect(lines.filter((l) => l.kind === 'flow')).toEqual([
        { from: 'web', to: 'api', kind: 'flow' },
        { from: 'api', to: 'worker', kind: 'flow' },
      ]);
    }
  });

  it('draws the same picture whatever the order of the steps', () => {
    const run = 'step "Run" {\n  animate web --> queue\n  animate queue --> worker\n}\n';
    const report = 'step "Report" {\n  animate web <-- worker : "Done"\n}\n';
    const nodes = 'node web\nnode queue\nnode worker\n';
    const first = centreX(nodes + run + report);
    const last = centreX(nodes + report + run);
    for (const id of ['web', 'queue', 'worker']) expect(last(id)).toBe(first(id));
    expect(first('web')).toBeLessThan(first('queue'));
    expect(first('queue')).toBeLessThan(first('worker'));
  });

  it('puts the node that asked first where nothing else sets their order', () => {
    // Only a callback joins the two: the shop asked, and the payment service answers.
    const x = centreX(
      'node shop\nnode psp\nstep "Callback" {\n  animate shop <-- psp : "Webhook"\n}\n',
    );
    expect(x('shop')).toBeLessThan(x('psp'));
  });

  it('is a way back in the other order too, where a one-way line would close no loop', () => {
    // Written first, `b --> a` would set b before a; written as a response, a stands first.
    const x = centreX(
      'node a\nnode b\nstep "S" {\n  animate a <-- b : "Answer"\n}\nstep "T" {\n  animate a --> b\n}\n',
    );
    expect(x('a')).toBeLessThan(x('b'));
  });
});

describe('the hints on a response', () => {
  it('name it the way it is written', () => {
    const label = 'A label that is far too long to stand beside a static line of the diagram';
    const hints = reviewDetail(
      parse(`node a\nnode b\nstep "S" {\n  static a <.. b : "${label}"\n  animate a <-- b\n}\n`)
        .document,
    ).map((h) => h.message);
    expect(hints).toContainEqual(expect.stringContaining('animate a <-- b has no label'));
    expect(hints).toContainEqual(expect.stringContaining('animate a <-- b has no desc'));
    expect(hints).toContainEqual(
      expect.stringContaining('the label of static a <.. b is too long'),
    );
  });
});

describe('the outline of a response', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dav-response-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('says the packet goes from the side that answers, and that it is a response', () => {
    const file = join(dir, 'r.dav');
    writeFileSync(
      file,
      'node a\nnode b\nstep "S" {\n  static a <.. b : "Feed"\n  animate a --> b : "Ask"\n  animate a <-- b : "Answer"\n}\n',
    );
    const out: string[] = [];
    const log = vi.spyOn(console, 'log').mockImplementation((s: string) => out.push(s));
    try {
      expect(runOutline([file])).toBe(0);
    } finally {
      log.mockRestore();
    }
    const text = out.join('\n');
    expect(text).toContain('Static link: a (a) <.. b (b) : "Feed"');
    expect(text).toMatch(/2\. b \(b\) → a \(a\) : "Answer" \(a response\)/);
  });
});
