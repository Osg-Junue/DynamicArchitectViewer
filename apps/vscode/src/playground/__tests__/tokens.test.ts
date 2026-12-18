import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARROW_TOKENS } from '../../dsl/schema';
import { DAV_TOKENS } from '../tokens';

function namedAttrRule(): RegExp {
  const root = DAV_TOKENS.tokenizer.root ?? [];
  for (const rule of root) {
    if (
      Array.isArray(rule) &&
      rule[0] instanceof RegExp &&
      Array.isArray(rule[1]) &&
      rule[1].includes('constant.named')
    ) {
      return rule[0];
    }
  }
  throw new Error('constant.named attribute rule not found in DAV_TOKENS');
}

describe('playground Monarch tokenizer', () => {
  it('highlights border, mount, color and icon attribute values as named constants', () => {
    const rule = namedAttrRule();
    for (const sample of [
      'border: solid',
      'border: dashed',
      'border: DASHED',
      'mount: border',
      'mount: BORDER',
      'color: blue',
      'color: none',
      'icon: database',
    ]) {
      expect(rule.test(sample), sample).toBe(true);
    }
    for (const nonNamed of ['sub: primary', 'visible: true', 'badge: "OK"']) {
      expect(rule.test(nonNamed), nonNamed).toBe(false);
    }
  });

  it('colors like as a word of the language only after the identifier of a group', () => {
    const rule = (DAV_TOKENS.tokenizer.root ?? []).find(
      (r): r is [RegExp, string[]] =>
        Array.isArray(r) && r[0] instanceof RegExp && r[0].source.includes('(like)'),
    );
    expect(rule?.[1]).toEqual(['keyword', '', 'identifier', '', 'keyword']);
    expect(rule?.[0].test('group osaka like tokyo "Osaka" {')).toBe(true);
    expect(rule?.[0].test('node like "Like"')).toBe(false);
    expect(rule?.[0].test('group like "Like" {')).toBe(false);
    expect(DAV_TOKENS.keywords).not.toContain('like');
  });

  it('colors each arrow as an operator, and a negative number as a number', () => {
    const root = DAV_TOKENS.tokenizer.root ?? [];
    const at = root.findIndex((r) => Array.isArray(r) && JSON.stringify(r[1]).includes('@arrows'));
    const rule = root[at] as [RegExp, unknown];
    expect(DAV_TOKENS.arrows).toEqual([...ARROW_TOKENS]);
    for (const arrow of ARROW_TOKENS) expect(rule[0].exec(`a ${arrow} b`)?.[0], arrow).toBe(arrow);
    const number = root.findIndex((r) => Array.isArray(r) && r[1] === 'number');
    expect(number).toBeGreaterThanOrEqual(0);
    expect(number).toBeLessThan(at);
    expect((root[number] as [RegExp, string])[0].exec('x: -5')?.[0]).toBe('-5');
  });

  it('covers every constant-valued attribute in dav.tmLanguage.json', () => {
    const raw = readFileSync(resolve(__dirname, '../../../syntaxes/dav.tmLanguage.json'), 'utf8');
    const grammar = JSON.parse(raw) as {
      repository: {
        attributes: {
          patterns: Array<{ match: string; captures?: Record<string, { name: string }> }>;
        };
      };
    };
    const tmNamedAttrs = grammar.repository.attributes.patterns
      .filter((p) => {
        const valueScope = p.captures?.['3']?.name ?? '';
        return valueScope.startsWith('constant.') || valueScope.startsWith('support.constant.');
      })
      .map((p) => /\\b\(([a-z]+)\)/.exec(p.match)?.[1])
      .filter((name): name is string => Boolean(name));

    const rule = namedAttrRule();
    expect(tmNamedAttrs.sort()).toEqual(['border', 'color', 'icon', 'mount']);
    for (const attr of tmNamedAttrs) {
      expect(rule.test(`${attr}: sample`), attr).toBe(true);
    }
  });
});
