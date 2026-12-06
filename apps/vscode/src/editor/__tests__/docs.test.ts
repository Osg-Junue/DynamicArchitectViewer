import { describe, expect, it } from 'vitest';
import { ATTRIBUTE_SCHEMA, parse } from '../../dsl';
import { computeLayout, planLayout } from '../../layout';
import { resolveView } from '../../scene';
import { snapshotRouteCaches } from '../../scene/rails';
import { mapStepLines } from '../docs/code';
import { attributeTypeLabels } from '../docs/elements';
import { apartFromEditing } from '../docs/figures';
import { ALL_EXAMPLE_DOCUMENTS, DIAGNOSTIC_EXAMPLES, GRAMMAR_EBNF } from '../docs/snippets';

describe('documentation examples', () => {
  it.each(ALL_EXAMPLE_DOCUMENTS)('compile cleanly: %s', (dsl) => {
    expect(parse(dsl).diagnostics).toEqual([]);
  });

  it.each(ALL_EXAMPLE_DOCUMENTS)('map phases to source lines: %s', (dsl) => {
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    const mapped = mapStepLines(dsl);
    const lines = dsl.split('\n');
    expect(mapped).toHaveLength(document.steps.length);
    mapped.forEach((step, stepIndex) => {
      const { phases } = resolveView(document, layout, stepIndex);
      const statements = step.phases.map(
        (phase) => phase.filter((line) => /^\s*animate /.test(lines[line] ?? '')).length,
      );
      expect(statements).toEqual(phases.map((p) => p.length));
      expect(lines[step.from]).toMatch(/^step /);
    });
  });
});

describe('diagnostic examples', () => {
  it.each(Object.entries(DIAGNOSTIC_EXAMPLES))('%s is produced by its example', (code, dsl) => {
    expect(parse(dsl).diagnostics.map((d) => d.code)).toContain(code);
  });
});

describe('figures of the documentation', () => {
  it('leave the layout and the routing of the diagram being edited where they are kept', () => {
    const edited = parse(
      [
        'node a "A" [icon: container]',
        'node b "B" [icon: database]',
        'step "One" {',
        '  animate a --> b : "Read"',
        '}',
      ].join('\n'),
    ).document;
    const layout = computeLayout(edited);
    resolveView(edited, layout, null);
    const routing = snapshotRouteCaches().found;
    // A figure of another shape: drawn the same, it would be routed the same.
    const figure = parse(
      [
        'node x "Gateway" [icon: cache]',
        'node y "Orders service" [icon: container]',
        'node z "Ledger" [icon: database]',
        'step "Two" {',
        '  animate x --> y',
        '  animate y --> z',
        '}',
      ].join('\n'),
    ).document;
    const drawn = apartFromEditing(() => resolveView(figure, planLayout(figure), null));
    expect(drawn.edges).toHaveLength(2);
    expect(computeLayout(edited)).toBe(layout);
    expect(snapshotRouteCaches().found).toBe(routing);
    // Outside, the figure would take the place of the diagram being edited.
    resolveView(figure, planLayout(figure), null);
    expect(snapshotRouteCaches().found).not.toBe(routing);
  });
});

describe('reference documentation', () => {
  it('matches dav.grammar for StepDecl and Attr in the EBNF reference', () => {
    expect(GRAMMAR_EBNF).toContain('StepDecl      ::= "step" String "{" StepStmt* "}"');
    expect(GRAMMAR_EBNF).toContain('Attr          ::= (Identifier | "desc") ":" Value');
  });

  it('describes every attribute schema value type in JA and EN, including border and mount', () => {
    const schemaTypes = new Set(
      Object.values(ATTRIBUTE_SCHEMA).flatMap((schema) => Object.values(schema)),
    );
    for (const locale of ['ja', 'en'] as const) {
      const labels = attributeTypeLabels((ja, en) => (locale === 'ja' ? ja : en));
      expect(Object.keys(labels).sort()).toEqual([...schemaTypes].sort());
      expect(labels.border).toBe('solid | dashed');
      expect(labels.mount).toBe('border');
    }
  });
});
