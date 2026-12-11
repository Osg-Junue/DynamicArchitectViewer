import { describe, expect, it } from 'vitest';
import { migrate, parse } from '../index';

const errors = (text: string) =>
  parse(text)
    .diagnostics.filter((d) => d.severity === 'error')
    .map((d) => d.code);

/** A v1 file: the header, the declarations, the connections, the steps. */
const v1 = (edges: string, steps: string, nodes = 'node a "A"\nnode b "B"\nnode c "C"') =>
  `dav 1\ntitle "T"\n\n${nodes}\n\n${edges}\n\n${steps}`;

describe('migrate', () => {
  it('gives a v2 file back as it is', () => {
    const text =
      'title "T"\nnode a\nnode b\nstep "S" {\n  animate a --> b\n  static a ..> b : "Repl"\n}\n';
    expect(migrate(text)).toMatchObject({ versionOne: false, text, edges: 0, notes: [] });
  });

  it('takes the header and the connections out, where an animate travels each of them', () => {
    const moved = migrate(
      v1(
        'a --> b : "HTTPS"\nb --> c : "SQL"',
        'step "One" {\n  desc "d"\n  animate a --> b : "GET"\n  animate b --> c : "SELECT"\n}\n',
      ),
    );
    expect(moved.text).toBe(
      'title "T"\n\nnode a "A"\nnode b "B"\nnode c "C"\n\nstep "One" {\n  desc "d"\n  animate a --> b : "GET"\n  animate b --> c : "SELECT"\n}\n',
    );
    expect(moved).toMatchObject({ versionOne: true, edges: 2, statics: 0, carried: 0, notes: [] });
    expect(parse(moved.text).diagnostics).toEqual([]);
  });

  it('reads a file as v1 by a connection outside the steps, without the header too', () => {
    const moved = migrate('node a\nnode b\na --> b\nstep "S" {\n  animate a --> b\n}\n');
    expect(moved.versionOne).toBe(true);
    expect(moved.text).toBe('node a\nnode b\nstep "S" {\n  animate a --> b\n}\n');
  });

  it('writes a connection that no animate travels as a static, in each step that showed it', () => {
    const moved = migrate(
      v1(
        'a --> b : "HTTPS"\nb ..> c : "Replication" [color: teal]',
        [
          'step "One" {\n  animate a --> b\n}',
          // Both ends of b ..> c are emphasized here, so v1 drew it.
          'step "Two" {\n  focus b, c\n}',
          'step "Three" {\n  focus a\n}\n',
        ].join('\n\n'),
      ),
    );
    expect(moved.text).toContain(
      'step "Two" {\n  focus b, c\n  static b ..> c : "Replication" [color: teal]\n}',
    );
    expect(moved.text).toContain('step "One" {\n  animate a --> b\n}');
    expect(moved.text).toContain('step "Three" {\n  focus a\n}');
    expect(moved).toMatchObject({ statics: 1, notes: [] });
    expect(parse(moved.text).diagnostics).toEqual([]);
  });

  it('counts a node as emphasized where a group around it is', () => {
    const moved = migrate(
      v1(
        'a --> b',
        'step "One" {\n  focus g\n}\n',
        'group g {\n  group h {\n    node a\n  }\n  node b\n}',
      ),
    );
    expect(moved.text).toContain('step "One" {\n  focus g\n  static a --> b\n}');
  });

  it('puts a connection only the overview showed into a step, and says so', () => {
    const moved = migrate(
      v1(
        'a --> b\nb --> c : "push"',
        'step "One" {\n  animate a --> b\n}\n\nstep "Two" {\n  focus c\n}\n',
      ),
    );
    // Step 1 is about b, one of its ends: the first such step takes it.
    expect(moved.text).toContain('step "One" {\n  animate a --> b\n  static b --> c : "push"\n}');
    expect(moved.notes).toEqual([
      {
        line: 9,
        message:
          'b --> c : "push" was shown by no step, only by the overview: it is written as a static in step 1 (line 11), which now emphasizes both its ends. Move it to the step where it belongs',
      },
    ]);
    expect(parse(moved.text).diagnostics).toEqual([]);
  });

  it('follows a state on a connection, which v2 does not have, and takes it out', () => {
    const moved = migrate(
      v1(
        'a --> b\na ..> c : "Failover" [id: e_failover, visible: false, color: yellow]',
        [
          'step "One" {\n  focus a, c\n}',
          'step "Two" {\n  state e_failover [visible: true]\n}',
          'step "Three" {\n  focus a, c\n  state e_failover [color: red]\n}',
          'step "Four" {\n  state e_failover [visible: false]\n  animate a --> b\n}\n',
        ].join('\n\n'),
      ),
    );
    // Hidden in step 1, shown from step 2, in the color the steps gave it, hidden again in 4.
    expect(moved.text).toContain('step "One" {\n  focus a, c\n}');
    expect(moved.text).toContain('step "Two" {\n  static a ..> c : "Failover" [color: yellow]\n}');
    expect(moved.text).toContain(
      'step "Three" {\n  focus a, c\n  static a ..> c : "Failover" [color: red]\n}',
    );
    expect(moved.text).toContain('step "Four" {\n  animate a --> b\n}');
    expect(moved.text).not.toContain('e_failover');
    expect(parse(moved.text).diagnostics).toEqual([]);
  });

  it('writes a state again in the later steps it still held in', () => {
    const moved = migrate(
      v1(
        'a --> b',
        [
          'step "One" {\n  state b [badge: "DOWN", color: red]\n  animate a --> b\n}',
          'step "Two" {\n  animate a --> b\n}',
          // Sets the badge itself: only the color is carried.
          'step "Three" {\n  desc "d"\n  state b [badge: "BACK"]\n}',
          // Back to what is declared: nothing left to carry after it.
          'step "Four" {\n  state b [badge: "", color: none]\n}',
          'step "Five" {\n  animate a --> b\n}\n',
        ].join('\n\n'),
      ),
    );
    expect(moved.text).toContain(
      'step "Two" {\n  state b [badge: "DOWN", color: red]\n  animate a --> b\n}',
    );
    expect(moved.text).toContain(
      'step "Three" {\n  desc "d"\n  state b [color: red]\n  state b [badge: "BACK"]\n}',
    );
    expect(moved.text).toContain('step "Four" {\n  state b [badge: "", color: none]\n}');
    expect(moved.text).toContain('step "Five" {\n  animate a --> b\n}');
    expect(moved.carried).toBe(2);
    expect(parse(moved.text).diagnostics).toEqual([]);
  });

  it('writes the declared color where v1 went back to it with color: none', () => {
    const moved = migrate(
      v1(
        'a --> b',
        'step "One" {\n  state b [color: red]\n}\n\nstep "Two" {\n  state b [color: none]\n  animate a --> b\n}\n',
        'node a\nnode b [color: green]',
      ),
    );
    // In v2, `none` would take the declared green away for the step.
    expect(moved.text).toContain('step "Two" {\n  state b [color: green]\n  animate a --> b\n}');
  });

  it('makes an animate dashed where the connection it ran on was', () => {
    const moved = migrate(
      v1(
        'a ..> b : "Replication"\nb <.> c\na --> c',
        'step "One" {\n  animate a --> b\n  animate c <-> b\n  animate a --> c\n}\n',
      ),
    );
    expect(moved.text).toContain('  animate a ..> b\n  animate c <.> b\n  animate a --> c\n');
  });

  it('makes a step of the connections of a file that has none', () => {
    const moved = migrate('dav 1\nnode a\nnode b\n\na --> b : "x"\nb ..> a [visible: false]\n');
    expect(moved.text).toBe('node a\nnode b\n\nstep "Overview" {\n  static a --> b : "x"\n}\n');
    expect(moved.notes.map((n) => n.message)).toEqual([
      'the file has no step, and v2 needs one: its connections are written in a step "Overview"',
    ]);
    expect(errors(moved.text)).toEqual([]);
  });

  it('leaves code, strings and comments that look like v1 alone', () => {
    const steps =
      'step "One" {\n  // a --> b was here\n  animate a --> b : "dav 1" {\n    code dav ```\n      dav 1\n      a --> b\n\n\n      state e [visible: true]\n    ```\n  }\n}\n';
    const moved = migrate(v1('a --> b // the only one', steps));
    expect(moved.text).toBe(
      `title "T"\n\nnode a "A"\nnode b "B"\nnode c "C"\n\n// the only one\n\n${steps}`,
    );
    expect(moved.edges).toBe(1);
  });

  it('keeps CRLF line ends, and attributes over several lines', () => {
    const moved = migrate(
      'dav 1\r\nnode a\r\nnode b\r\n\r\na --> b : "x" [\r\n  id: e,\r\n  color: red\r\n]\r\n\r\nstep "S" {\r\n  state e [color: blue]\r\n  focus a\r\n}\r\n',
    );
    expect(moved.text).toBe(
      'node a\r\nnode b\r\n\r\nstep "S" {\r\n  focus a\r\n  static a --> b : "x" [color: blue]\r\n}\r\n',
    );
  });

  it('gives nothing to change on a second run', () => {
    const once = migrate(
      v1('a --> b\nb --> c', 'step "One" {\n  state b [badge: "X"]\n  animate a --> b\n}\n'),
    );
    expect(migrate(once.text)).toMatchObject({ versionOne: false, text: once.text });
  });

  it.each(['', 'dav', 'dav 1', 'a -->', 'step "S" {', 'a --> b [', '"', '```', 'state x ['])(
    'does not throw on a broken text: %j',
    (text) => {
      expect(() => migrate(text)).not.toThrow();
    },
  );
});
