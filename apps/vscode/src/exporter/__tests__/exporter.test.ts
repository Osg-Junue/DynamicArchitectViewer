import { gzipSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import { escapeJsonForHtml } from '../../model/text';
import runtimeScript from '../../runtime/generated/player.js?raw';
import { SAMPLE_TEMPLATES } from '../../samples';
import { ICON_SHAPES } from '../../scene/icons';
import { inlineScript } from '../export';
import { collectUsedIcons } from '../icons';
import { EXPORT_DATA_ELEMENT_ID, exportHtml, importContent } from '../index';

const SAMPLE = SAMPLE_TEMPLATES[0]?.dsl ?? '';

const RUNTIME_BUDGET_GZIP = 40 * 1024;

function extract(html: string, re: RegExp): string {
  const m = re.exec(html);
  if (!m?.[1]) throw new Error(`No match for ${re}`);
  return m[1];
}

async function sha256Base64(content: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(content));
  return Buffer.from(digest).toString('base64');
}

describe('exportHtml', () => {
  it('produces a self-contained document without external references', async () => {
    const html = await exportHtml(SAMPLE);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).not.toMatch(/(src|href)=["']?(https?:)?\/\//i);
    expect(html).not.toMatch(/@import|url\(\s*["']?https?:/i);
    expect(html).toContain('<title>AWS multi-AZ web architecture &amp; database failover</title>');
  });

  it('sets a strict CSP whose hashes match the inline script and style', async () => {
    const html = await exportHtml(SAMPLE);
    const csp = extract(html, /http-equiv="Content-Security-Policy" content="([^"]+)"/);
    expect(csp).toContain("default-src 'none'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');

    const script = extract(html, /<script>([\s\S]*?)<\/script>/);
    const style = extract(html, /<style>([\s\S]*?)<\/style>/);
    expect(csp).toContain(`'sha256-${await sha256Base64(script)}'`);
    expect(csp).toContain(`'sha256-${await sha256Base64(style)}'`);
  });

  it('holds no character that the HTML parser reads as another, so the browser hashes the same script', async () => {
    // U+0000 is parsed as U+FFFD and a carriage return as a line feed, in a script and a style alike.
    expect(await exportHtml(SAMPLE)).not.toMatch(/[\0\r]/);
    expect(await exportHtml(SAMPLE.replace(/\n/g, '\r\n'))).not.toMatch(/[\0\r]/);
  });

  it('writes a script that a minifier left such characters in as JavaScript reads it all the same', () => {
    // As a minifier may write `a + '\0' + b`, a key of two names, and a line end of Windows.
    const script =
      "const key = `a\0b` + '\0' + '1';\r\nconst lines = `x\r\ny`;\rreturn [key, lines];";
    const inline = inlineScript(script);
    expect(inline).not.toMatch(/[\0\r]/);
    expect(new Function(inline)()).toEqual(['a\0b\x001', 'x\ny']);
    expect(new Function(inline)()).toEqual(new Function(script)());
    expect(inlineScript('var a = 1;\nvar b = "\\0";')).toBe('var a = 1;\nvar b = "\\0";');
  });

  it('works out the hashes of the player and its styles once, not for every export', async () => {
    const first = await exportHtml(SAMPLE);
    const digest = vi.spyOn(crypto.subtle, 'digest');
    try {
      expect(await exportHtml(SAMPLE)).toBe(first);
      expect(digest).not.toHaveBeenCalled();
    } finally {
      digest.mockRestore();
    }
  });

  it('embeds hostile DSL text without breaking out of the data element', async () => {
    const dsl = 'dav 1\ntitle "</script><script>alert(1)</script><!--"\nnode a "\\u2028 & <b>"';
    const html = await exportHtml(dsl);
    const scripts = html.match(/<script\b/g) ?? [];
    expect(scripts).toHaveLength(2);
    expect(html).not.toContain('<script>alert(1)');
    const json = extract(html, new RegExp(`id="${EXPORT_DATA_ELEMENT_ID}">([\\s\\S]*?)</script>`));
    expect(JSON.parse(json).dsl).toBe(dsl);
  });

  it('escapes JSON so it stays valid and inert', () => {
    const raw = JSON.stringify({ s: '</script><!-- & \u2028\u2029' });
    const escaped = escapeJsonForHtml(raw);
    expect(escaped).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(escaped)).toEqual(JSON.parse(raw));
  });

  it('includes document, layout and format metadata in the payload', async () => {
    const html = await exportHtml(SAMPLE, { locale: 'en' });
    const json = JSON.parse(
      extract(html, new RegExp(`id="${EXPORT_DATA_ELEMENT_ID}">([\\s\\S]*?)</script>`)),
    );
    expect(json).toMatchObject({ format: 'dynamic-architect-viewer', version: 1, locale: 'en' });
    expect(Object.keys(json.layout.nodes)).toHaveLength(json.document.nodes.length);
    expect(html).toContain('<html lang="en">');
  });
});

describe('embedded icons', () => {
  const payloadOf = (html: string) =>
    JSON.parse(extract(html, new RegExp(`id="${EXPORT_DATA_ELEMENT_ID}">([\\s\\S]*?)</script>`)));

  it('keeps icon artwork out of the runtime bundle', () => {
    for (const shapes of [ICON_SHAPES.container, ICON_SHAPES.runtime]) {
      const d = shapes.find(([tag]) => tag === 'path')?.[1].d;
      expect(d).toBeTypeOf('string');
      expect(runtimeScript).not.toContain(d);
    }
  });

  it('embeds exactly the node and packet icons a document uses', async () => {
    const dsl = [
      'dav 1',
      'node a [icon: browser]',
      'node b [icon: database]',
      'a --> b',
      'step "s" {',
      '  animate a --> b [icon: key]',
      '}',
    ].join('\n');
    const { document } = parse(dsl);
    expect(document.steps[0]?.animations[0]?.icon).toBe('key');
    const { icons } = payloadOf(await exportHtml(dsl));
    expect(Object.keys(icons).sort()).toEqual(['browser', 'database', 'key']);
    expect(icons.key).toEqual(ICON_SHAPES.key);
    expect(collectUsedIcons(document)).toEqual(icons);
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const))(
    '%s: embeds every icon its document references',
    async (_, dsl) => {
      const { document, icons } = payloadOf(await exportHtml(dsl));
      const referenced = [
        ...document.nodes.map((n: { icon: string }) => n.icon),
        ...document.steps.flatMap((s: { animations: { icon?: string }[] }) =>
          s.animations.flatMap((a) => a.icon ?? []),
        ),
      ];
      expect(new Set(Object.keys(icons))).toEqual(new Set(referenced));
    },
  );
});

describe('importContent', () => {
  it.each(SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const))(
    '%s: round-trips the exact DSL through exported HTML',
    async (_, dsl) => {
      const result = importContent(await exportHtml(dsl));
      expect(result).toEqual({ ok: true, dsl, source: 'html' });
    },
  );

  it('accepts plain DSL text', () => {
    expect(importContent('dav 1\nnode a')).toEqual({
      ok: true,
      dsl: 'dav 1\nnode a',
      source: 'dsl',
    });
  });

  it.each(['<!-- saved page --><html></html>', '<head></head>', '﻿  <p>hi</p>'])(
    'treats markup with another start as HTML: %s',
    (html) => {
      expect(importContent(html)).toEqual({ ok: false, reason: 'unrecognized-html' });
    },
  );

  it('still finds the DSL when the exported HTML has content before <!DOCTYPE>', async () => {
    const dsl = 'dav 1\nnode a';
    expect(importContent(`<!-- saved from url -->\n${await exportHtml(dsl)}`)).toEqual({
      ok: true,
      dsl,
      source: 'html',
    });
  });

  it('rejects unrelated or corrupt HTML', () => {
    expect(importContent('<!DOCTYPE html><html><body>hi</body></html>')).toEqual({
      ok: false,
      reason: 'unrecognized-html',
    });
    expect(
      importContent(
        `<html><script type="application/json" id="${EXPORT_DATA_ELEMENT_ID}">{oops</script>`,
      ),
    ).toEqual({ ok: false, reason: 'corrupt' });
    expect(
      importContent(
        `<html><script type="application/json" id="${EXPORT_DATA_ELEMENT_ID}">{"format":"dynamic-architect-viewer","version":99,"dsl":""}</script>`,
      ),
    ).toEqual({ ok: false, reason: 'unsupported-version' });
  });

  it.each([0, -1, 0.5, '1'])('rejects %s, which is no version that was written', (version) => {
    const payload = { format: 'dynamic-architect-viewer', version, dsl: 'node a' };
    const html = `<html><script type="application/json" id="${EXPORT_DATA_ELEMENT_ID}">${JSON.stringify(payload)}</script>`;
    expect(importContent(html)).toEqual({ ok: false, reason: 'unsupported-version' });
  });

  it('takes the data element the page reads, not a copy commented out before it', async () => {
    const exported = await exportHtml('node shown "What the page shows"\n');
    const copy = (await exportHtml('node hidden "What import took"\n')).match(
      /<script type="application\/json"[^>]*>.*?<\/script>/s,
    )?.[0];
    for (const comment of [`<!-- ${copy} -->`, `<!--><!--\n${copy}\n-->`]) {
      const html = exported.replace('<body>', `<body>\n${comment}`);
      expect(importContent(html)).toMatchObject({
        ok: true,
        dsl: 'node shown "What the page shows"\n',
      });
    }
    // In a comment that never ends, it is no element at all.
    expect(importContent(exported.replace('<body>', '<body><!--'))).toEqual({
      ok: false,
      reason: 'unrecognized-html',
    });
  });

  it('reads no comment in the text of a style, a title or a script, as a browser does', async () => {
    // A page edited by hand: "<!--" in its styles or its title starts no comment there, so the
    // data element after it is still the one the page reads.
    const dsl = 'node shown "What the page shows"\n';
    const exported = await exportHtml(dsl);
    for (const edited of [
      exported.replace('<style>', '<style>/* <!-- */'),
      exported.replace('<style>', '<STYLE media="all">/* <!-- */</STYLE><style>'),
      exported.replace('<title>', '<title><!-- '),
    ]) {
      expect(importContent(edited)).toMatchObject({ ok: true, dsl });
    }
    // A copy in the text of another script is no element the page reads.
    const copy = (await exportHtml('node hidden "What import took"\n')).match(
      /<script type="application\/json"[^>]*>.*?<\/script>/s,
    )?.[0];
    const inScript = exported.replace(
      '<body>',
      `<body><script>const s = '${copy?.replace('</script>', '')}';</script>`,
    );
    expect(importContent(inScript)).toMatchObject({ ok: true, dsl });
  });
});

describe('runtime bundle', () => {
  it(`stays within the size budget (${RUNTIME_BUDGET_GZIP / 1024} KB gzip)`, () => {
    expect(gzipSync(runtimeScript).length).toBeLessThan(RUNTIME_BUDGET_GZIP);
  });

  it('does not use innerHTML, eval or inline style attributes', () => {
    expect(runtimeScript).not.toMatch(
      /\.innerHTML|outerHTML|insertAdjacentHTML|\beval\(|new Function/,
    );
    expect(runtimeScript).not.toMatch(/setAttribute\(\s*["']style["']/);
  });
});
