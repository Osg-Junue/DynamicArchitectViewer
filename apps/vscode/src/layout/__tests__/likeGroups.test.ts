import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeCompletions, format, formatDiagnostic, parse } from '../../dsl';
import { buildModel } from '../flow/model';
import { DEFAULT_FLOW_PARAMS } from '../flow/params';
import { arrangeFlow, finishFlow } from '../flow2d';
import { computeLayout, type Layout, type Rect, rectContains } from '../index';
import { resolveLikeClasses } from '../likeGroups';
import { STATION_CENTER } from '../metrics';
import { checkStructure, isTwinAligned } from '../structure';
import { likeBroken } from './drawnAlike';

const ROOT = resolve(__dirname, '../../../../..');

function relPos(layout: Layout, groupId: string, nodeId: string): readonly [number, number] {
  const g = layout.groups[groupId];
  const n = layout.nodes[nodeId];
  expect(g, `group ${groupId}`).toBeDefined();
  expect(n, `node ${nodeId}`).toBeDefined();
  return [(n?.x ?? 0) - (g?.x ?? 0), (n?.y ?? 0) - (g?.y ?? 0)];
}

function expectSameFrameSize(layout: Layout, a: string, b: string, tol = 1): void {
  const ra = layout.groups[a];
  const rb = layout.groups[b];
  expect(ra, `group ${a}`).toBeDefined();
  expect(rb, `group ${b}`).toBeDefined();
  expect(Math.abs((ra?.width ?? 0) - (rb?.width ?? 0))).toBeLessThanOrEqual(tol);
  expect(Math.abs((ra?.height ?? 0) - (rb?.height ?? 0))).toBeLessThanOrEqual(tol);
}

/**
 * The frame of a copy below which no group drawn like it stands: as wide as its original, and
 * ending where what it holds ends. `lacking` is the part of the original that the copy has none
 * for, `held` are the parts it has. Where `lacking` stands below all of `held`, in a row the copy
 * holds nothing in, the copy ends above that row; where it stands beside one of them, the copy
 * keeps that row whole, and the two are of one size.
 */
function expectEndsWithItsParts(
  layout: Layout,
  original: string,
  copy: string,
  lacking: string,
  held: readonly string[],
  tol = 1,
): void {
  const rect = (id: string): Rect | undefined => layout.groups[id] ?? layout.nodes[id];
  const ra = layout.groups[original];
  const rb = layout.groups[copy];
  const empty = rect(lacking);
  expect(ra, `group ${original}`).toBeDefined();
  expect(rb, `group ${copy}`).toBeDefined();
  expect(empty, `part ${lacking}`).toBeDefined();
  if (!ra || !rb || !empty) return;
  expect(Math.abs(ra.width - rb.width)).toBeLessThanOrEqual(tol);
  const below = held.every((id) => {
    const r = rect(id);
    expect(r, `part ${id}`).toBeDefined();
    return r !== undefined && empty.y >= r.y + r.height - tol;
  });
  const sooner = ra.height - rb.height;
  if (below) expect(sooner, `${copy} ends above the row of ${lacking}`).toBeGreaterThan(tol);
  else expect(Math.abs(sooner), `${copy} keeps the row of ${lacking}`).toBeLessThanOrEqual(tol);
}

function expectSameRelPos(
  layout: Layout,
  gA: string,
  nA: string,
  gB: string,
  nB: string,
  tol = 1,
): void {
  const [ax, ay] = relPos(layout, gA, nA);
  const [bx, by] = relPos(layout, gB, nB);
  expect(Math.abs(ax - bx), `${gA}.${nA} vs ${gB}.${nB} dx`).toBeLessThanOrEqual(tol);
  expect(Math.abs(ay - by), `${gA}.${nA} vs ${gB}.${nB} dy`).toBeLessThanOrEqual(tol);
}

describe('group like attribute: DSL, diagnostics, completion, formatting', () => {
  it('parses forward and backward group like references cleanly', () => {
    const dsl = `
group osaka like tokyo "Osaka" [color: green] {
  node o_api "API" [icon: api]
}
group tokyo "Tokyo" [color: blue] {
  node t_api "API" [icon: api]
}
step "Flow" {
  animate t_api --> o_api : "sync"
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    expect(document.groups.find((g) => g.id === 'osaka')?.like).toBe('tokyo');
    expect(document.groups.find((g) => g.id === 'tokyo')?.like).toBeUndefined();
  });

  it('reports diagnostics for invalid like targets and ignores them', () => {
    const foot = '\nstep "S" {}\n';

    const undef = parse(`group a like ghost { node x }${foot}`);
    expect(undef.diagnostics.map((d) => d.code)).toEqual(['undefined-reference']);
    expect(undef.document.groups[0]?.like).toBeUndefined();

    const kindErr = parse(`node n\ngroup a like n { node x }${foot}`);
    expect(kindErr.diagnostics.map((d) => d.code)).toEqual(['reference-kind-mismatch']);
    expect(kindErr.document.groups[0]?.like).toBeUndefined();

    // `like` takes an identifier, and is no attribute.
    const badVal = parse(`group a like "b" { node x }\ngroup b { node y }${foot}`);
    expect(badVal.diagnostics.map((d) => d.code)).toContain('syntax-error');
    const asAttr = parse(`group a [like: b] { node x }\ngroup b { node y }${foot}`);
    expect(asAttr.diagnostics.map((d) => [d.code, d.severity])).toEqual([
      ['unknown-attribute', 'warning'],
    ]);
    expect(asAttr.document.groups[0]?.like).toBeUndefined();
    // `like` is a word of the language only after the identifier of a group.
    const named = parse(`group like { node x }\ngroup b like like { node y }\nnode a${foot}`);
    expect(named.diagnostics).toEqual([]);
    expect(named.document.groups.map((g) => [g.id, g.like])).toEqual([
      ['like', undefined],
      ['b', 'like'],
    ]);

    const selfRef = parse(`group a like a { node x }${foot}`);
    expect(selfRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(selfRef.diagnostics[0]?.severity).toBe('warning');
    expect(selfRef.document.groups[0]?.like).toBeUndefined();

    const ancRef = parse(`group p {\n  group c like p { node x }\n}${foot}`);
    expect(ancRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(ancRef.document.groups.find((g) => g.id === 'c')?.like).toBeUndefined();

    const descRef = parse(`group p like c {\n  group c { node x }\n}${foot}`);
    expect(descRef.diagnostics.map((d) => d.code)).toEqual(['invalid-like']);
    expect(descRef.document.groups.find((g) => g.id === 'p')?.like).toBeUndefined();
    expect(descRef.diagnostics[0]?.args).toEqual({ id: 'p', target: 'c', reason: 'relation' });
  });

  it('ignores a like inside a copy, a like naming a group inside a copy, and a circle of likes', () => {
    const foot = '\nstep "S" {}\n';
    const likeOf = (src: string, id: string): string | undefined =>
      parse(src).document.groups.find((g) => g.id === id)?.like;
    const regions = (inCopy: string, after = ''): string =>
      `group tokyo {\n  group t_a { node t1 }\n  group t_c like t_a { node t2 }\n}\n` +
      `group osaka like tokyo {\n  group vpc {\n    group o_a { node o1 }\n    group o_c${inCopy} { node o2 }\n  }\n}${after}${foot}`;

    // The copy needs no like inside: the original's own stays, and so does the copy's.
    const plain = regions('');
    expect(parse(plain).diagnostics).toEqual([]);
    expect(likeOf(plain, 't_c')).toBe('t_a');
    expect(likeOf(plain, 'osaka')).toBe('tokyo');

    // Inside a copy, at any depth: ignored, and the message names the copy.
    const inside = parse(regions(' like o_a'));
    expect(inside.diagnostics.map((d) => [d.code, d.severity, d.args])).toEqual([
      [
        'invalid-like',
        'warning',
        { id: 'o_c', target: 'o_a', reason: 'inside-copy', copy: 'osaka' },
      ],
    ]);
    expect(likeOf(regions(' like o_a'), 'o_c')).toBeUndefined();
    expect(likeOf(regions(' like o_a'), 'osaka')).toBe('tokyo');
    expect(likeOf(regions(' like o_a'), 't_c')).toBe('t_a');
    const [warn] = inside.diagnostics;
    expect(warn && formatDiagnostic(warn, 'en')).toBe(
      'Group "o_c" cannot use like "o_a" (it is inside "osaka", which is drawn like another group and takes the whole inside of that group, its likes included)',
    );
    expect(warn && formatDiagnostic(warn, 'ja')).toContain(
      'like が効いている "osaka" の中には書けません',
    );

    // A group inside a copy cannot be named: the matching group of the original can.
    const outsider = regions('', '\ngroup extra like o_a { node e1 }');
    expect(parse(outsider).diagnostics.map((d) => d.args)).toEqual([
      { id: 'extra', target: 'o_a', reason: 'target-in-copy', copy: 'osaka' },
    ]);
    expect(likeOf(outsider, 'extra')).toBeUndefined();
    const [named] = parse(outsider).diagnostics;
    expect(named && formatDiagnostic(named, 'en')).toContain(
      '"o_a" is inside "osaka", which is drawn like another group: name the matching group of the original instead',
    );
    expect(named && formatDiagnostic(named, 'ja')).toContain('"osaka" の like 先の中の');
    const original = regions('', '\ngroup extra like t_a { node e1 }');
    expect(parse(original).diagnostics).toEqual([]);
    expect(likeOf(original, 'extra')).toBe('t_a');

    // Of likes that turn in a circle, the one written last is ignored; the others stay.
    const ring = `group a like b { node x }\ngroup b like c { node y }\ngroup c like a { node z }${foot}`;
    expect(parse(ring).diagnostics.map((d) => d.args)).toEqual([
      { id: 'c', target: 'a', reason: 'circle' },
    ]);
    expect([likeOf(ring, 'a'), likeOf(ring, 'b'), likeOf(ring, 'c')]).toEqual([
      'b',
      'c',
      undefined,
    ]);
    const [circle] = parse(ring).diagnostics;
    expect(circle && formatDiagnostic(circle, 'en')).toBe(
      'Group "c" cannot use like "a" (the likes would turn in a circle)',
    );
    // A circle through a group that holds one of them: `a` would hold a copy of itself.
    const holds = `group a like b { node x }\ngroup b {\n  group c like a { node y }\n}${foot}`;
    expect(parse(holds).diagnostics.map((d) => d.args)).toEqual([
      { id: 'c', target: 'a', reason: 'circle' },
    ]);
  });

  it('takes a group whose own like is ignored for no copy', () => {
    const foot = '\nstep "S" {}\n';
    const likeOf = (src: string, id: string): string | undefined =>
      parse(src).document.groups.find((g) => g.id === id)?.like;
    // `a like b` closes a circle and is ignored: `a` is no copy, so the like inside it and the
    // like that names a group inside it hold. All three were refused, as if `a` were a copy.
    const site = (id: string, like: string, inner: string): string =>
      `group ${id}${like} {\n  group ${id}1 { node ${id}1n }\n  group ${id}2${inner} { node ${id}2n }\n}`;
    const circle = [
      site('b', ' like a', ''),
      site('a', ' like b', ' like a1'),
      'group c like a1 { node cn }',
    ].join('\n');
    expect(parse(`${circle}${foot}`).diagnostics.map((d) => d.args)).toEqual([
      { id: 'a', target: 'b', reason: 'circle' },
    ]);
    expect(['a', 'a2', 'b', 'c'].map((id) => likeOf(`${circle}${foot}`, id))).toEqual([
      undefined,
      'a1',
      'a',
      'a1',
    ]);
    // A copy counts wherever it is written: a like naming a group inside it is refused even when
    // it is written before the copy's own like.
    const before = ['group c like a1 { node cn }', site('a', ' like b', ''), site('b', '', '')];
    expect(parse(`${before.join('\n')}${foot}`).diagnostics.map((d) => d.args)).toEqual([
      { id: 'c', target: 'a1', reason: 'target-in-copy', copy: 'a' },
    ]);
  });

  it('settles likes whose refusals turn in a circle on a judgment that keeps none inside a copy', () => {
    // A like B makes x a like inside a copy; x like P makes D, inside x, a group inside a copy,
    // which C like D names; and C holds B. Taking A, x and C for copies keeps none of the three,
    // and taking none keeps all three: the judgments never settle. One more like that has
    // nothing to do with them must not change what holds of them.
    const flip = (more: boolean): string =>
      [
        'node u "User" [icon: users]',
        'group P "P" {\n  group pd "PD" {\n    node p1 "S" [icon: server]\n  }\n}',
        'group A like B "A" {\n  group x like P "X" {\n    group D "D" {\n      node a1 "S" [icon: server]\n    }\n  }\n}',
        'group C like D "C" {\n  group B "B" {\n    group bx "BX" {\n      group bd "BD" {\n        node c1 "S" [icon: server]\n      }\n    }\n  }\n}',
        ...(more
          ? ['group E like P "E" {\n  group ed "ED" {\n    node e1 "S" [icon: server]\n  }\n}']
          : []),
        'step "Run" {\n  animate u --> p1\n  animate u --> a1\n  animate u --> c1\n}',
      ].join('\n');
    const held = (src: string): Array<[string, string | undefined]> => {
      const { document } = parse(src);
      const parentOf = new Map(document.groups.map((g) => [g.id, g.parentId]));
      const inCopy = (id: string): boolean => {
        for (let p = parentOf.get(id); p !== undefined; p = parentOf.get(p)) {
          if (document.groups.find((g) => g.id === p)?.like !== undefined) return true;
        }
        return false;
      };
      for (const g of document.groups) {
        if (g.like === undefined) continue;
        // no like holds inside a copy, nor names a group inside one
        expect(inCopy(g.id), `${g.id} inside a copy`).toBe(false);
        expect(inCopy(g.like), `${g.id} names a group inside a copy`).toBe(false);
      }
      return ['A', 'x', 'C'].map((id) => [id, document.groups.find((g) => g.id === id)?.like]);
    };
    // Judging again settles on nothing: the first like written of the three holds, and refuses
    // the two others, each with a warning that names A, which is a copy.
    expect(held(flip(false))).toEqual([
      ['A', 'B'],
      ['x', undefined],
      ['C', undefined],
    ]);
    expect(
      parse(flip(false))
        .diagnostics.filter((d) => d.code === 'invalid-like')
        .map((d) => [d.args.id, d.args.reason, d.args.copy]),
    ).toEqual([
      ['x', 'inside-copy', 'A'],
      ['C', 'target-in-copy', 'A'],
    ]);
    expect(held(flip(true))).toEqual(held(flip(false)));
    expect(parse(flip(true)).document.groups.find((g) => g.id === 'E')?.like).toBe('P');
  });

  it('formats the like clause canonically and completes group IDs excluding self', () => {
    const raw =
      'group tokyo "Tokyo" {}\ngroup osaka   like\ttokyo"Osaka"[ color:green ]{}\nstep "S" {}\n';
    expect(format(raw)).toBe(
      'group tokyo "Tokyo" {}\ngroup osaka like tokyo "Osaka" [color: green] {}\nstep "S" {}\n',
    );

    const text = 'group tokyo "Tokyo" {}\ngroup osaka like \nstep "S" {}\n';
    const pos = text.indexOf('osaka like ') + 'osaka like '.length;
    const comp = computeCompletions(text, pos, true, 'en');
    expect(comp?.items.map((i) => i.label)).toEqual(['tokyo']);
  });
});

describe('group like layout: matching, union template, and binding enforcement', () => {
  it('matches duplicate-icon nodes by connectivity when the first node is missing (leaving its slot empty)', () => {
    const dsl = `
group ext "Users" {
  node user "User" [icon: user]
}
group tokyo "Tokyo" [color: blue] {
  node t_alb "ALB" [icon: lb]
  node t_app1 "App A" [icon: container]
  node t_app2 "App B" [icon: container]
  node t_q "Queue" [icon: queue]
  node t_cache "Cache" [icon: cache]
  node t_db "DB" [icon: database]
}
group osaka like tokyo "Osaka" [color: green] {
  node o_alb "ALB" [icon: lb]
  node o_app2 "App B" [icon: container]
  node o_cache "Cache" [icon: cache]
  node o_db "DB" [icon: database]
}
step "Main" {
  animate user --> t_alb
  animate t_alb --> t_app1
  animate t_alb --> t_app2
  animate t_app1 --> t_q
  animate t_app1 --> t_db
  animate t_app2 --> t_cache
  animate t_app2 --> t_db
  animate user --> o_alb
  animate o_alb --> o_app2
  animate o_app2 --> o_cache
  animate o_app2 --> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    // Verify mapping paired o_app2 -> t_app2 (NOT t_app1!)
    const [cls] = resolveLikeClasses(document);
    expect(cls).toBeDefined();
    expect(cls?.mapping.nodeSlotByActual.get('o_app2')?.slotId).toBe(
      cls?.mapping.nodeSlotByActual.get('t_app2')?.slotId,
    );
    expect(cls?.mapping.nodeSlotByActual.get('o_app2')?.slotId).not.toBe(
      cls?.mapping.nodeSlotByActual.get('t_app1')?.slotId,
    );

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_alb', 'osaka', 'o_alb');
    expectSameRelPos(layout, 'tokyo', 't_app2', 'osaka', 'o_app2');
    expectSameRelPos(layout, 'tokyo', 't_cache', 'osaka', 'o_cache');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('breaks connectivity ties by declaration order and is invariant to ID renames', () => {
    const makeDsl = (p: string) => `
group ${p}a "A" {
  node ${p}a_lb "LB" [icon: lb]
  node ${p}a_w1 "Worker 1" [icon: container]
  node ${p}a_w2 "Worker 2" [icon: container]
  node ${p}a_db "DB" [icon: database]
}
group ${p}b like ${p}a "B" {
  node ${p}b_lb "LB" [icon: lb]
  node ${p}b_w1 "Worker 1" [icon: container]
  node ${p}b_w2 "Worker 2" [icon: container]
  node ${p}b_db "DB" [icon: database]
}
step "Flow" {
  animate ${p}a_lb --> ${p}a_w1
  animate ${p}a_lb --> ${p}a_w2
  animate ${p}a_w1 --> ${p}a_db
  animate ${p}a_w2 --> ${p}a_db
  animate ${p}b_lb --> ${p}b_w1
  animate ${p}b_lb --> ${p}b_w2
  animate ${p}b_w1 --> ${p}b_db
  animate ${p}b_w2 --> ${p}b_db
  static ${p}a_db ..> ${p}b_db : "repl"
}
`;
    const r1 = parse(makeDsl(''));
    const r2 = parse(makeDsl('zzz_'));
    const l1 = computeLayout(r1.document);
    const l2 = computeLayout(r2.document);
    expect(checkStructure(r1.document, l1)).toEqual([]);
    expectSameRelPos(l1, 'a', 'a_w1', 'b', 'b_w1');
    expectSameRelPos(l1, 'a', 'a_w2', 'b', 'b_w2');
    // Rename invariance
    for (const id of ['a_lb', 'a_w1', 'a_w2', 'a_db', 'b_lb', 'b_w1', 'b_w2', 'b_db']) {
      expect(l2.nodes[`zzz_${id}`]).toEqual(l1.nodes[id]);
    }
  });

  it('pairs rows of nodes of one kind so that every line of the copy stands for one of the original', () => {
    // Each node of the copy, and the node of the original that stands for it.
    const pairsOf = (dsl: string): Record<string, string | undefined> => {
      const [cls] = resolveLikeClasses(parse(dsl).document);
      const slots = cls?.mapping.rootSlot.nodeSlots ?? [];
      return Object.fromEntries(
        slots.map(({ memberNodes }) => [memberNodes.get('b'), memberNodes.get('a')]),
      );
    };
    const zone = (g: string, nodes: string[]): string =>
      `group ${g} ${g === 'b' ? 'like a ' : ''}{\n${nodes.map((n) => `  node ${g}${n}`).join('\n')}\n}`;
    const flow = (g: string, lines: string[]): string =>
      lines.map((line) => `  animate ${line.replaceAll('_', g)}`).join('\n');
    const draw = (nodes: string[], a: string[], b = a, written = nodes): string =>
      `node users\nnode db [icon: database]\n${zone('a', nodes)}\n${zone('b', written)}\nstep {\n${flow('a', a)}\n${flow('b', b)}\n}\n`;

    // One row, each node leading on to the next, the copy written from its end.
    const row = ['users --> _0', '_0 --> _1', '_1 --> _2', '_2 --> _3', '_0 --> db'];
    expect(pairsOf(draw(['0', '1', '2', '3'], row, row, ['3', '2', '1', '0']))).toEqual({
      b0: 'a0',
      b1: 'a1',
      b2: 'a2',
      b3: 'a3',
    });

    // Two rows from one node: the end of the first leads on in the original, that of the second in the
    // copy. The whole row changes places, not its end alone.
    const rows = ['_0 --> _1', '_0 --> _2', '_1 --> _3', '_2 --> _4'];
    expect(
      pairsOf(draw(['0', '1', '2', '3', '4'], [...rows, '_3 --> db'], [...rows, '_4 --> db'])),
    ).toEqual({ b0: 'a0', b1: 'a2', b2: 'a1', b3: 'a4', b4: 'a3' });
  });

  it('supports union template with unique nodes on BOTH sides and 1-node extreme subset', () => {
    const dsl = `
group tokyo "Tokyo" {
  node t_lb "LB" [icon: lb]
  node t_api "API" [icon: api]
  node t_db "DB" [icon: database]
  node t_batch "Batch" [icon: schedule]
}
group osaka like tokyo "Osaka" {
  node o_lb "LB" [icon: lb]
  node o_api "API" [icon: api]
  node o_db "DB" [icon: database]
  node o_archive "Archive" [icon: storage]
}
group dr like tokyo "Cold DR" {
  node d_db "DB" [icon: database]
}
step "Flow" {
  animate t_lb --> t_api
  animate t_api --> t_db
  animate t_batch --> t_db
  animate o_lb --> o_api
  animate o_api --> o_db
  animate o_db --> o_archive
  static t_db ..> o_db
  static o_db ..> d_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);

    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'tokyo', 'dr');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expect(isTwinAligned(layout, 'tokyo', 'dr')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
    expectSameRelPos(layout, 'tokyo', 't_db', 'dr', 'd_db');
  });

  it('enforces alignment even when external crossings increase (hard rule)', () => {
    const dsl = `
group left_a "Left A" {
  node la1 "L1" [icon: user]
  node la2 "L2" [icon: user]
}
group right_b "Right B" {
  node rb1 "R1" [icon: external]
  node rb2 "R2" [icon: external]
}
group primary "Primary" [color: blue] {
  node p_api "API" [icon: api]
  node p_cache "Cache" [icon: cache]
  node p_db "DB" [icon: database]
}
group secondary like primary "Secondary" [color: green] {
  node s_api "API" [icon: api]
  node s_db "DB" [icon: database]
}
step "CrissCross" {
  animate la1 --> p_api
  animate p_api --> p_cache
  animate p_api --> p_db
  animate p_db --> rb2
  animate la2 --> s_api
  animate s_api --> s_db
  animate s_db --> rb1
  static p_db ..> s_db
}
`;
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // Secondary, the last of the pile, has no cache
    expectEndsWithItsParts(layout, 'primary', 'secondary', 'p_cache', ['p_api', 'p_db']);
    expect(isTwinAligned(layout, 'primary', 'secondary')).toBe(true);
    expectSameRelPos(layout, 'primary', 'p_api', 'secondary', 's_api');
    expectSameRelPos(layout, 'primary', 'p_db', 'secondary', 's_db');
  });

  it('handles recursive nested subgroups (including missing child subgroup)', () => {
    const dsl = `
group cloud "Cloud" {
  node edge "Edge" [icon: cdn]
  group tokyo "Tokyo" [color: blue] {
    group gke_t "GKE" {
      node t_web "Web" [icon: screen]
      node t_api "API" [icon: api]
      node t_job "Export" [icon: container]
    }
    group data_t "Data" {
      node t_cache "Redis" [icon: cache]
      node t_db "SQL" [icon: database]
    }
  }
  group osaka like tokyo "Osaka" [color: green] {
    group gke_o "GKE" {
      node o_web "Web" [icon: screen]
      node o_api "API" [icon: api]
    }
    group data_o "Data" {
      node o_db "SQL" [icon: database]
    }
  }
}
step "Flow" {
  animate edge --> t_web
  animate t_web --> t_api
  animate t_api --> t_job
  animate t_api --> t_cache
  animate t_api --> t_db
  animate edge --> o_web
  animate o_web --> o_api
  animate o_api --> o_db
  static t_db ..> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'gke_t', 'gke_o');
    expectSameFrameSize(layout, 'data_t', 'data_o');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_web', 'osaka', 'o_web');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('aligns internals of cousin groups across different parents without breaking parent containment', () => {
    const dsl = `
group reg_a "Region A" {
  node a_gw "GW" [icon: gateway]
  group svc_a "Service A" {
    node a_api "API" [icon: api]
    node a_cache "Cache" [icon: cache]
    node a_db "DB" [icon: database]
  }
}
group reg_b "Region B" {
  node b_gw "GW" [icon: gateway]
  group svc_b like svc_a "Service B" {
    node b_api "API" [icon: api]
    node b_db "DB" [icon: database]
  }
}
step "Flow" {
  animate a_gw --> a_api
  animate a_api --> a_cache
  animate a_api --> a_db
  animate b_gw --> b_api
  animate b_api --> b_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // Service B stands in another region, with no group drawn like it below it
    expectEndsWithItsParts(layout, 'svc_a', 'svc_b', 'a_cache', ['a_api', 'a_db']);
    expectSameRelPos(layout, 'svc_a', 'a_api', 'svc_b', 'b_api');
    expectSameRelPos(layout, 'svc_a', 'a_db', 'svc_b', 'b_db');
  });

  it('keeps serial intermediate group intact while matching internals of staging -> mid -> prod like staging', () => {
    const dsl = `
group staging "Staging" {
  node s_api "API" [icon: api]
  node s_cache "Cache" [icon: cache]
  node s_db "DB" [icon: database]
}
group gate "Approval Gate" {
  node approver "Approver" [icon: user]
}
group prod like staging "Production" {
  node p_api "API" [icon: api]
  node p_db "DB" [icon: database]
}
step "Release" {
  animate s_api --> s_cache
  animate s_api --> s_db
  animate s_db --> approver
  animate approver --> p_api
  animate p_api --> p_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // the stages stand in a row: none of them has another below it
    expectEndsWithItsParts(layout, 'staging', 'prod', 's_cache', ['s_api', 's_db']);
    expectSameRelPos(layout, 'staging', 's_api', 'prod', 'p_api');
    expectSameRelPos(layout, 'staging', 's_db', 'prod', 'p_db');
    // `gate` remains cleanly between staging and prod
    expect(layout.groups.gate?.x).toBeGreaterThan(layout.groups.staging?.x ?? 0);
    expect(layout.groups.prod?.x).toBeGreaterThan(layout.groups.gate?.x ?? 0);
  });

  it('handles flat single-top-level group (computeColumnLayout path) and border mounts', () => {
    const dsl = `
group vpc "VPC" {
  node alb "ALB" [icon: lb, mount: border]
  group az_a "AZ-A" {
    node a_api "API" [icon: api]
    node a_cache "Cache" [icon: cache]
    node a_db "DB" [icon: database]
  }
  group az_b like az_a "AZ-B" {
    node b_api "API" [icon: api]
    node b_db "DB" [icon: database]
  }
}
step "Flow" {
  animate alb --> a_api
  animate a_api --> a_cache
  animate a_api --> a_db
  animate alb --> b_api
  animate b_api --> b_db
  static a_db ..> b_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // AZ-B, the last of the pile, has no cache
    expectEndsWithItsParts(layout, 'az_a', 'az_b', 'a_cache', ['a_api', 'a_db']);
    expect(isTwinAligned(layout, 'az_a', 'az_b')).toBe(true);
    expectSameRelPos(layout, 'az_a', 'a_api', 'az_b', 'b_api');
    expectSameRelPos(layout, 'az_a', 'a_db', 'az_b', 'b_db');
  });

  it('handles missing entire child subgroup inside recursive nested like groups', () => {
    const dsl = `
group cloud "Cloud" {
  node edge "Edge" [icon: cdn]
  group tokyo "Tokyo" [color: blue] {
    group web_t "Web" {
      node t_web "Web" [icon: screen]
      node t_api "API" [icon: api]
    }
    group batch_t "Batch" {
      node t_sched "Cron" [icon: schedule]
      node t_job "Job" [icon: container]
    }
    group data_t "Data" {
      node t_db "DB" [icon: database]
    }
  }
  group osaka like tokyo "Osaka" [color: green] {
    group web_o "Web" {
      node o_web "Web" [icon: screen]
      node o_api "API" [icon: api]
    }
    group data_o "Data" {
      node o_db "DB" [icon: database]
    }
  }
}
step "Flow" {
  animate edge --> t_web
  animate t_web --> t_api
  animate t_api --> t_db
  animate t_sched --> t_job
  animate t_job --> t_db
  animate edge --> o_web
  animate o_web --> o_api
  animate o_api --> o_db
  static t_db ..> o_db
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // Osaka, the last of the pile, has no batch
    expectEndsWithItsParts(layout, 'tokyo', 'osaka', 'batch_t', ['web_t', 'data_t']);
    expectSameFrameSize(layout, 'web_t', 'web_o');
    expectSameFrameSize(layout, 'data_t', 'data_o');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_web', 'osaka', 'o_web');
    expectSameRelPos(layout, 'tokyo', 't_api', 'osaka', 'o_api');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
  });

  it('handles chained and mutual like declarations and border mounts inside like groups', () => {
    const dsl = `
group az1 like az2 "AZ 1" {
  node gw1 "GW" [icon: gateway, mount: border]
  node api1 "API" [icon: api]
  node cache1 "Cache" [icon: cache]
  node db1 "DB" [icon: database]
}
group az2 like az1 "AZ 2" {
  node gw2 "GW" [icon: gateway, mount: border]
  node api2 "API" [icon: api]
  node db2 "DB" [icon: database]
}
group az3 like az2 "AZ 3" {
  node gw3 "GW" [icon: gateway, mount: border]
  node api3 "API" [icon: api]
  node db3 "DB" [icon: database]
}
node client "Client" [icon: user]
step "Traffic" {
  animate client --> gw1
  animate gw1 --> api1
  animate api1 --> cache1
  animate api1 --> db1
  animate client --> gw2
  animate gw2 --> api2
  animate api2 --> db2
  animate client --> gw3
  animate gw3 --> api3
  animate api3 --> db3
  static db1 ..> db2
  static db2 ..> db3
}
`;
    const { document, diagnostics } = parse(dsl);
    // az2 names az1 back: that like closes a circle and is ignored, and the three are still one
    // set of groups drawn alike.
    expect(diagnostics.map((d) => d.args)).toEqual([
      { id: 'az2', target: 'az1', reason: 'circle' },
    ]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'az1', 'az2');
    expectSameFrameSize(layout, 'az1', 'az3');
    expect(isTwinAligned(layout, 'az1', 'az2')).toBe(true);
    expect(isTwinAligned(layout, 'az1', 'az3')).toBe(true);
    expectSameRelPos(layout, 'az1', 'api1', 'az2', 'api2');
    expectSameRelPos(layout, 'az1', 'db1', 'az2', 'db2');
    expectSameRelPos(layout, 'az1', 'api1', 'az3', 'api3');
    expectSameRelPos(layout, 'az1', 'db1', 'az3', 'db3');
  });

  it('invalidates layout cache cleanly when toggling like on and off', () => {
    const base = `
group g1 "G1" {
  node a1 "A" [icon: api]
  node c1 "C" [icon: cache]
  node d1 "D" [icon: database]
}
group g2__LIKE__ "G2" {
  node d2 "D" [icon: database]
}
step "S" {
  animate a1 --> c1
  animate c1 --> d1
  static d1 ..> d2
}
`;
    const withoutLike = computeLayout(parse(base.replace('__LIKE__', '')).document);
    const withLike = computeLayout(parse(base.replace('__LIKE__', ' like g1')).document);
    const withoutAgain = computeLayout(parse(base.replace('__LIKE__', '')).document);

    expect(withLike.groups.g2?.width).toBe(withLike.groups.g1?.width);
    expect(withLike.groups.g2?.width).toBeGreaterThan(withoutLike.groups.g2?.width ?? 0);
    expect(withoutAgain).toEqual(withoutLike);
  });

  it('fixes the previously unaligned 05-multi-region 1-node deletion cases (ab02/ab04/ab05/-o_app1) with like tokyo', () => {
    const baseDsl = readFileSync(
      join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures/05-multi-region.dav'),
      'utf8',
    );
    const withLike = baseDsl.replace(
      /group osaka ("[^"]*") \[([^\]]*)\]/,
      'group osaka like tokyo $1 [$2]',
    );
    expect(withLike).toContain('group osaka like tokyo ');

    const removeNode = (src: string, nid: string): string =>
      src
        .split(/\r?\n/)
        .filter((line) => !new RegExp(`\\b${nid}\\b`).test(line))
        .join('\n');

    for (const delId of ['o_cache', 't_cache', 'o_app2', 'o_app1']) {
      const mod = removeNode(withLike, delId);
      const { document, diagnostics } = parse(mod);
      expect(
        diagnostics.filter((d) => d.severity === 'error'),
        delId,
      ).toEqual([]);
      const layout = computeLayout(document);
      expect(checkStructure(document, layout), delId).toEqual([]);
      expectSameFrameSize(layout, 'tokyo', 'osaka');
      expect(isTwinAligned(layout, 'tokyo', 'osaka'), `${delId} aligned`).toBe(true);
      expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
      expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');
      if (delId === 'o_app1') {
        expectSameRelPos(layout, 'tokyo', 't_app2', 'osaka', 'o_app2');
      }
      if (delId === 'o_app2') {
        expectSameRelPos(layout, 'tokyo', 't_app1', 'osaka', 'o_app1');
      }
    }
  }, 30_000);

  it('places bridging shared service between like-aligned tokyo and osaka in 05-multi-region', () => {
    const baseDsl = readFileSync(
      join(ROOT, 'apps/vscode/src/scene/__tests__/fixtures/05-multi-region.dav'),
      'utf8',
    );
    const withLike = baseDsl.replace(
      /group osaka ("[^"]*") \[([^\]]*)\]/,
      'group osaka like tokyo $1 [$2]',
    );
    const { document, diagnostics } = parse(withLike);
    expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    expectSameRelPos(layout, 'tokyo', 't_lb', 'osaka', 'o_lb');
    expectSameRelPos(layout, 'tokyo', 't_db', 'osaka', 'o_db');

    const tokyo = layout.groups.tokyo;
    const osaka = layout.groups.osaka;
    const shared = layout.groups.shared;
    expect(tokyo && osaka && shared).toBeTruthy();
    if (!tokyo || !osaka || !shared) return;
    expect(shared.width).toBeGreaterThan(shared.height);
    const topEnd = Math.min(tokyo.y + tokyo.height, osaka.y + osaka.height);
    const botStart = Math.max(tokyo.y, osaka.y);
    const sharedCy = shared.y + shared.height / 2;
    expect(sharedCy).toBeGreaterThanOrEqual(topEnd - 8);
    expect(sharedCy).toBeLessThanOrEqual(botStart + 8);
  });

  it('keeps twin alignment and border placement when like groups have mount: border phantoms or mismatches', () => {
    const isOnBorder = (layout: Layout, groupId: string, nodeId: string): boolean => {
      const g = layout.groups[groupId];
      const n = layout.nodes[nodeId];
      if (!g || !n) return false;
      const cx = n.x + n.width / 2;
      const cy = n.y + STATION_CENTER;
      return (
        Math.abs(cx - g.x) <= 1 ||
        Math.abs(cx - (g.x + g.width)) <= 1 ||
        Math.abs(cy - g.y) <= 1 ||
        Math.abs(cy - (g.y + g.height)) <= 1
      );
    };

    // Case A: leader has a border-mounted gateway; follower lacks it (border phantom in follower).
    const caseA = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
}
`).document;
    const layoutA = computeLayout(caseA);
    expect(checkStructure(caseA, layoutA)).toEqual([]);
    expectSameFrameSize(layoutA, 'a', 'b');
    expect(isTwinAligned(layoutA, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutA, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutA, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutA, 'a', 'a_gw')).toBe(true);

    // Case B: leader has a border-mounted gateway; follower has an unmounted gateway of the same icon.
    const caseB = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_gw "Gateway" [icon: gateway]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const [clsB] = resolveLikeClasses(caseB);
    expect(clsB?.mapping.nodeSlotByActual.get('a_gw')?.slotId).not.toBe(
      clsB?.mapping.nodeSlotByActual.get('b_gw')?.slotId,
    );
    const layoutB = computeLayout(caseB);
    expect(checkStructure(caseB, layoutB)).toEqual([]);
    expectSameFrameSize(layoutB, 'a', 'b');
    expect(isTwinAligned(layoutB, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutB, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutB, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutB, 'a', 'a_gw')).toBe(true);
    expect(isOnBorder(layoutB, 'b', 'b_gw')).toBe(false);
    expect(rectContains(layoutB.groups.b as Rect, layoutB.nodes.b_gw as Rect)).toBe(true);

    // Case E: follower has a border-mounted gateway lacking in leader (border phantom in leader).
    const caseE = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
  node a_cache "Cache" [icon: cache]
}
group b like a "Zone B" {
  node b_gw "Gateway" [icon: gateway, mount: border]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate a_app --> a_cache
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const layoutE = computeLayout(caseE);
    expect(checkStructure(caseE, layoutE)).toEqual([]);
    // Zone B, the last of the pile, has no cache
    expectEndsWithItsParts(layoutE, 'a', 'b', 'a_cache', ['a_app', 'a_db']);
    expect(isTwinAligned(layoutE, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutE, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutE, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutE, 'b', 'b_gw')).toBe(true);
    expect(rectContains(layoutE.groups.a as Rect, layoutE.nodes.a_cache as Rect)).toBe(true);

    // Control Case D: both gateways are border-mounted and pair together.
    const caseD = parse(`
node user "User" [icon: users]
group a "Zone A" {
  node a_gw "Gateway" [icon: gateway, mount: border]
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_gw "Gateway" [icon: gateway, mount: border]
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_gw
  animate a_gw --> a_app
  animate a_app --> a_db
  animate user --> b_gw
  animate b_gw --> b_app
  animate b_app --> b_db
}
`).document;
    const [clsD] = resolveLikeClasses(caseD);
    expect(clsD?.mapping.nodeSlotByActual.get('a_gw')?.slotId).toBe(
      clsD?.mapping.nodeSlotByActual.get('b_gw')?.slotId,
    );
    const layoutD = computeLayout(caseD);
    expect(checkStructure(caseD, layoutD)).toEqual([]);
    expectSameFrameSize(layoutD, 'a', 'b');
    expect(isTwinAligned(layoutD, 'a', 'b')).toBe(true);
    expectSameRelPos(layoutD, 'a', 'a_gw', 'b', 'b_gw');
    expectSameRelPos(layoutD, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(layoutD, 'a', 'a_db', 'b', 'b_db');
    expect(isOnBorder(layoutD, 'a', 'a_gw')).toBe(true);
    expect(isOnBorder(layoutD, 'b', 'b_gw')).toBe(true);
  });

  it('keeps twin alignment when a follower has a self-loop, longer static label, or two-line header', () => {
    const cases: Array<[string, string]> = [
      [
        'follower self-loop',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
  animate b_app --> b_app : "retry"
}
`,
      ],
      [
        'follower static label',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  static b_app --> b_db : "Nightly batch export of every order"
}
`,
      ],
      [
        'follower two-line header',
        `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B: the disaster recovery standby zone in the second region, kept warm" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate user --> b_app
  animate b_app --> b_db
}
`,
      ],
    ];

    for (const [label, dsl] of cases) {
      const { document, diagnostics } = parse(dsl);
      expect(diagnostics, label).toEqual([]);
      const layout = computeLayout(document);
      expect(checkStructure(document, layout), label).toEqual([]);
      expectSameFrameSize(layout, 'a', 'b');
      expect(isTwinAligned(layout, 'a', 'b'), label).toBe(true);
      expectSameRelPos(layout, 'a', 'a_app', 'b', 'b_app');
      expectSameRelPos(layout, 'a', 'a_db', 'b', 'b_db');
    }
  });

  it('does not equalize nested found-twin chains to a fixpoint (h4-found-chain-lb)', () => {
    const dsl = `
node user "User" [icon: users]
node lb "LB" [icon: lb]
group az1 "AZ 1" {
  group s1a "Subnet 1a" {
    node a1 "App" [icon: server]
    node b1 "Worker" [icon: server]
  }
  group s1b "Subnet 1b" {
    node a2 "App" [icon: server]
    node b2 "Worker" [icon: server]
  }
}
group az2 "AZ 2" {
  group s2a "Subnet 2a" {
    node a3 "App" [icon: server]
    node b3 "Worker" [icon: server]
  }
  group s2b "Subnet 2b, the private subnet of the batch workers" {
    node a4 "App" [icon: server]
    node b4 "Worker" [icon: server]
  }
}
step "Requests" {
  animate user --> lb
  animate lb --> a1
  animate lb --> b1
  animate lb --> a2
  animate lb --> b2
  animate lb --> a3
  animate lb --> b3
  animate lb --> a4
  animate lb --> b4
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const i1a = model.ids.indexOf('s1a');
    const i2b = model.ids.indexOf('s2b');
    expect(model.minW[i1a]).toBeLessThan(model.minW[i2b] as number);
    expect(model.titleEnd[i1a]).toBeLessThan(model.titleEnd[i2b] as number);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    const az1 = layout.groups.az1;
    const az2 = layout.groups.az2;
    expect(az1 && az2).toBeTruthy();
    if (!az1 || !az2) return;
    // The long title moves neither zone past the other, as fixpoint title inflation once did.
    const short = computeLayout(
      parse(dsl.replace('Subnet 2b, the private subnet of the batch workers', 'Subnet 2b'))
        .document,
    ).groups;
    expect([Math.sign(az2.x - az1.x), Math.sign(az2.y - az1.y)]).toEqual([
      Math.sign((short.az2?.x ?? 0) - (short.az1?.x ?? 0)),
      Math.sign((short.az2?.y ?? 0) - (short.az1?.y ?? 0)),
    ]);
    // It widens none of the four by more than itself, so that no line runs through it: once, not again
    // for each pair of copies.
    for (const id of ['s1a', 's1b', 's2a', 's2b']) {
      const wider = (layout.groups[id]?.width ?? 0) - (short[id]?.width ?? 0);
      expect(wider, id).toBeLessThanOrEqual(model.titleEnd[i2b] as number);
    }
  });

  it('gives groups written like one another the loop and static-label room any of them asks', () => {
    const loopDsl = `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  animate a_app --> a_db
  animate a_app --> a_app : "retry"
  animate user --> b_app
  animate b_app --> b_db
}
`;
    const loopDoc = parse(loopDsl).document;
    const loopModel = buildModel(loopDoc, DEFAULT_FLOW_PARAMS);
    // one size in the search as in the picture: the copy keeps the room its original's loop asks
    expect(loopModel.loop[loopModel.ids.indexOf('a_app')]).toBe(30);
    expect(loopModel.loop[loopModel.ids.indexOf('b_app')]).toBe(30);

    const loopLayout = computeLayout(loopDoc);
    expect(checkStructure(loopDoc, loopLayout)).toEqual([]);
    expectSameFrameSize(loopLayout, 'a', 'b');
    expect(isTwinAligned(loopLayout, 'a', 'b')).toBe(true);
    expectSameRelPos(loopLayout, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(loopLayout, 'a', 'a_db', 'b', 'b_db');

    const labelDsl = `
node user "User" [icon: users]
group a "Zone A" {
  node a_app "App" [icon: server]
  node a_db "DB" [icon: database]
}
group b like a "Zone B" {
  node b_app "App" [icon: server]
  node b_db "DB" [icon: database]
}
step "Requests" {
  animate user --> a_app
  static a_app --> a_db : "Nightly batch export of every order"
  animate user --> b_app
  animate b_app --> b_db
}
`;
    const labelDoc = parse(labelDsl).document;
    const labelModel = buildModel(labelDoc, DEFAULT_FLOW_PARAMS);
    const pairKey = (u: number, v: number): number =>
      u < v ? u * labelModel.n + v : v * labelModel.n + u;
    const aKey = pairKey(labelModel.ids.indexOf('a_app'), labelModel.ids.indexOf('a_db'));
    const bKey = pairKey(labelModel.ids.indexOf('b_app'), labelModel.ids.indexOf('b_db'));
    expect(labelModel.labelNeed.get(aKey)).toBeGreaterThan(0);
    expect(labelModel.labelNeed.get(bKey)).toBe(labelModel.labelNeed.get(aKey));

    const labelLayout = computeLayout(labelDoc);
    expect(checkStructure(labelDoc, labelLayout)).toEqual([]);
    expectSameFrameSize(labelLayout, 'a', 'b');
    expect(isTwinAligned(labelLayout, 'a', 'b')).toBe(true);
    expectSameRelPos(labelLayout, 'a', 'a_app', 'b', 'b_app');
    expectSameRelPos(labelLayout, 'a', 'a_db', 'b', 'b_db');
  });

  it('keeps written like room propagation isolated from found twins in outer groups', () => {
    // outer1 and outer2 are auto-detected found twins (no `like` between them), each containing
    // its own written `like` pair. Only outer2's written pair has a self-loop and a two-line
    // header; outer1's written pair must not pull loop or header room across the found-twin link.
    const dsl = `
node user "User" [icon: users]
group outer1 "Region 1" {
  group s1a "Zone 1A" {
    node a1 "App" [icon: server]
    node d1 "DB" [icon: database]
  }
  group s1b like s1a "Zone 1B" {
    node a2 "App" [icon: server]
    node d2 "DB" [icon: database]
  }
}
group outer2 "Region 2" {
  group s2a "Zone 2A" {
    node a3 "App" [icon: server]
    node d3 "DB" [icon: database]
  }
  group s2b like s2a "Zone 2B: the disaster recovery standby zone in the second region, kept warm" {
    node a4 "App" [icon: server]
    node d4 "DB" [icon: database]
  }
}
step "Requests" {
  animate user --> a1
  animate a1 --> d1
  animate user --> a2
  animate a2 --> d2
  animate user --> a3
  animate a3 --> d3
  animate user --> a4
  animate a4 --> d4
  animate a4 --> a4 : "retry"
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    // Confirm outer1 -> outer2 was auto-detected as a found twin and linked s1a -> s2a as written:false.
    expect(model.twinPairs.some((tp) => !tp.written)).toBe(true);
    const s1aIdx = model.ids.indexOf('s1a');
    const s2aIdx = model.ids.indexOf('s2a');
    expect(model.followers.get(s1aIdx)?.some((f) => f.target === s2aIdx && !f.written)).toBe(true);

    // Loop room propagates from s2b (a4) -> s2a (a3), but NEVER across the found link to s1a (a1).
    expect(model.loop[model.ids.indexOf('a4')]).toBe(30);
    expect(model.loop[model.ids.indexOf('a3')]).toBe(30);
    expect(model.loop[model.ids.indexOf('a1')]).toBe(0);
    expect(model.loop[model.ids.indexOf('a2')]).toBe(0);

    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    // Each written `like` pair aligns internally, while s1a stays shorter than s2a (no loop/2-line header leak).
    expectSameFrameSize(layout, 's1a', 's1b');
    expectSameFrameSize(layout, 's2a', 's2b');
    expect(layout.groups.s1a?.height).toBeLessThan(layout.groups.s2a?.height ?? 0);
  });
});

describe('group like inside a group that is itself drawn like another', () => {
  /** Every written like of the model: in one follow tree, each map pairing all parts of both groups. */
  function expectWholeLikes(dsl: string): void {
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const model = buildModel(document, DEFAULT_FLOW_PARAMS);
    const leaderOf = new Map<number, number>();
    for (const [a, list] of model.followers) {
      for (const f of list) {
        if (!f.written) continue;
        expect(leaderOf.has(f.target), `${model.ids[f.target]} follows one group`).toBe(false);
        leaderOf.set(f.target, a);
        const ka = model.kids[a] as number[];
        const kb = model.kids[f.target] as number[];
        expect(f.map.size, `${model.ids[a]} -> ${model.ids[f.target]}`).toBe(ka.length);
        expect(new Set(f.map.values()).size).toBe(kb.length);
        expect(ka.length).toBe(kb.length);
      }
    }
    const top = (x: number): number => {
      let at = x;
      for (let steps = 0; leaderOf.has(at) && steps <= model.n; steps++)
        at = leaderOf.get(at) as number;
      return at;
    };
    for (const g of document.groups) {
      if (g.like === undefined) continue;
      expect(top(model.ids.indexOf(g.id)), `${g.id} like ${g.like}`).toBe(
        top(model.ids.indexOf(g.like)),
      );
    }
  }

  const REGIONS = `
node user "User" [icon: users]
group tokyo "Tokyo" {
  group t_a "AZ-a" {
    node t_app_a "App" [icon: server]
    node t_db_a "DB" [icon: database]
  }
  group t_c like t_a "AZ-c" {
    node t_app_c "App" [icon: server]
    node t_db_c "DB" [icon: database]
  }
}
group osaka like tokyo "Osaka" {
  group o_a "AZ-a" {
    node o_app_a "App" [icon: server]
    EXTRA
    node o_db_a "DB" [icon: database]
  }
  group o_c "AZ-c" {
    node o_app_c "App" [icon: server]
    node o_db_c "DB" [icon: database]
  }
}
step "Requests" {
  animate user --> t_app_a
  animate t_app_a --> t_db_a
  animate user --> t_app_c
  animate t_app_c --> t_db_c
  animate user --> o_app_a
  FLOW
  animate user --> o_app_c
  animate o_app_c --> o_db_c
}
`;

  it('draws the zones of a copy like one another as its original does, with no like inside it', () => {
    const dsl = REGIONS.replace('EXTRA', '').replace('FLOW', 'animate o_app_a --> o_db_a');
    expectWholeLikes(dsl);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    for (const zone of ['t_c', 'o_a', 'o_c']) expectSameFrameSize(layout, 't_a', zone);
    expectSameRelPos(layout, 'tokyo', 't_app_a', 'osaka', 'o_app_a');
    expectSameRelPos(layout, 'tokyo', 't_db_c', 'osaka', 'o_db_c');
    // The zones of the copy among themselves, though none of them is written `like` the other.
    expectSameRelPos(layout, 'o_a', 'o_app_a', 'o_c', 'o_app_c');
    expectSameRelPos(layout, 'o_a', 'o_db_a', 'o_c', 'o_db_c');
    expectSameRelPos(layout, 't_a', 't_db_a', 'o_c', 'o_db_c');
  });

  it('keeps every like where the copy has a part its original lacks', () => {
    // The copy has the most parts, so it leads: the zones of the original follow one another
    // and the copy's zones at once.
    const dsl = REGIONS.replace('EXTRA', 'node o_q_a "Queue" [icon: queue]').replace(
      'FLOW',
      'animate o_app_a --> o_q_a\n  animate o_q_a --> o_db_a',
    );
    expectWholeLikes(dsl);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expect(isTwinAligned(layout, 'tokyo', 'osaka')).toBe(true);
    for (const zone of ['t_c', 'o_a', 'o_c']) expectSameFrameSize(layout, 't_a', zone);
    expectSameRelPos(layout, 'tokyo', 't_app_a', 'osaka', 'o_app_a');
    expectSameRelPos(layout, 'tokyo', 't_db_a', 'osaka', 'o_db_a');
    expectSameRelPos(layout, 'o_a', 'o_db_a', 'o_c', 'o_db_c');
    expectSameRelPos(layout, 't_a', 't_db_a', 't_c', 't_db_c');
  });

  it('pairs the subgroups of a copy by what joins them outside the copy, then by the order written', () => {
    // The writer has a line to the replica beside it and one to Osaka's secondary: both are
    // neighbours of the writer, which says nothing of which zone of Osaka stands for which.
    const dsl = `
node user "User" [icon: users]
group tokyo "Tokyo" {
  group t_a "AZ-a" {
    node t_app_a "App" [icon: server]
    node t_writer "Writer" [icon: database]
  }
  group t_c "AZ-c" {
    node t_app_c "App" [icon: server]
    node t_replica "Replica" [icon: database]
  }
}
group osaka like tokyo "Osaka" {
  group o_a "AZ-a" {
    node o_app_a "App" [icon: server]
    node o_db_a "Secondary" [icon: database]
  }
  group o_c "AZ-c" {
    node o_app_c "App" [icon: server]
    node o_db_c "Replica" [icon: database]
  }
}
step "Flow" {
  animate user --> t_app_a
  animate t_app_a --> t_writer
  animate user --> t_app_c
  animate t_app_c --> t_writer
  static t_writer ..> t_replica
  static t_writer ..> o_db_a
  static o_db_a ..> o_db_c
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const [cls] = resolveLikeClasses(document);
    const pairs = cls?.mapping.rootSlot.childGroupSlots.map((slot) =>
      [slot.memberGroups.get('tokyo'), slot.memberGroups.get('osaka')].join('='),
    );
    expect(pairs?.sort()).toEqual(['t_a=o_a', 't_c=o_c']);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameRelPos(layout, 'tokyo', 't_app_a', 'osaka', 'o_app_a');
    expectSameRelPos(layout, 'tokyo', 't_replica', 'osaka', 'o_db_c');
  });

  it('keeps the likes of three levels: zones in a region, regions in a cloud, two clouds', () => {
    const cloud = (p: string, likes: boolean, like = ''): string => `
group ${p}${like} "Cloud ${p}" {
  group ${p}_r1 "Region 1" {
    group ${p}_r1a "AZ-a" {
      node ${p}_r1a_app "App" [icon: server]
      node ${p}_r1a_db "DB" [icon: database]
    }
    group ${p}_r1c${likes ? ` like ${p}_r1a` : ''} "AZ-c" {
      node ${p}_r1c_app "App" [icon: server]
      node ${p}_r1c_db "DB" [icon: database]
    }
  }
  group ${p}_r2${likes ? ` like ${p}_r1` : ''} "Region 2" {
    group ${p}_r2a "AZ-a" {
      node ${p}_r2a_app "App" [icon: server]
      node ${p}_r2a_db "DB" [icon: database]
    }
    group ${p}_r2c "AZ-c" {
      node ${p}_r2c_app "App" [icon: server]
    }
  }
}`;
    const zones = ['r1a', 'r1c', 'r2a', 'r2c'];
    const flow = (p: string): string =>
      zones
        .map(
          (z) =>
            `  animate user --> ${p}_${z}_app${z === 'r2c' ? '' : `\n  animate ${p}_${z}_app --> ${p}_${z}_db`}`,
        )
        .join('\n');
    const dsl = `node user "User" [icon: users]${cloud('x', true)}${cloud('y', false, ' like x')}
step "Requests" {
${flow('x')}
${flow('y')}
}
`;
    expectWholeLikes(dsl);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'x', 'y');
    expect(isTwinAligned(layout, 'x', 'y')).toBe(true);
    for (const region of ['x_r2', 'y_r1', 'y_r2']) expectSameFrameSize(layout, 'x_r1', region);
    for (const p of ['x', 'y']) {
      for (const z of zones) {
        expectSameFrameSize(layout, 'x_r1a', `${p}_${z}`);
        expectSameRelPos(layout, 'x_r1a', 'x_r1a_app', `${p}_${z}`, `${p}_${z}_app`);
      }
    }
    expectSameRelPos(layout, 'x', 'x_r2a_db', 'y', 'y_r2a_db');
  });

  it('keeps an empty place for each of two alike subgroups that the copy lacks', () => {
    // The original's tier is drawn like its zone, which holds two cells drawn alike: the tier of
    // the copy, which has none, keeps a place for both.
    const dsl = `
node user "User" [icon: users]
group r1 "Region 1" {
  group tier1 like zone1 "Data tier" {
    node db1 "DB" [icon: database]
  }
  group zone1 "Zone" {
    node cache1 "Cache" [icon: cache]
    group cell1a "Cell A" {
      node app1a "App" [icon: server]
    }
    group cell1b like cell1a "Cell B" {
      node app1b "App" [icon: server]
      node mon1b "Monitor" [icon: monitor]
    }
  }
}
group r2 like r1 "Region 2" {
  group tier2 "Data tier" {
    node db2 "DB" [icon: database]
  }
  group zone2 "Zone" {
    node cache2 "Cache" [icon: cache]
    group cell2a "Cell A" {
      node app2a "App" [icon: server]
    }
  }
}
step "Flow" {
  animate user --> cache1
  animate cache1 --> app1a
  animate cache1 --> app1b
  animate app1b --> mon1b
  animate user --> cache2
  animate cache2 --> app2a
}
`;
    expectWholeLikes(dsl);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
  });

  it('leaves the border nodes of groups that are only found alike in the order of their own lines', () => {
    // No `like` is written: the two accounts are found to be copies, and such copies give no
    // rule up. With the border nodes of g18 in the order of g4's, the line from p21 to n22 turns
    // twice; in the order of its own lines it runs straight.
    const { document, diagnostics } = parse(`
node o1 "o1" [icon: user]
group g4 "Production account (eu-west-1)" [icon: cloud] {
  node p5 "p5" [icon: gateway, mount: border]
  node p6 "p6" [icon: gateway, mount: border]
  node p7 "p7" [icon: gateway, mount: border]
  node n8 "n8" [icon: server]
  node n9 "n9" [icon: database]
  node n10 "n10" [icon: cache]
}
group g18 "Production account (eu-west-1)" {
  node p19 "p19" [icon: gateway, mount: border]
  node p20 "p20" [icon: gateway, mount: border]
  node p21 "p21" [icon: gateway, mount: border]
  node n22 "n22" [icon: server]
  node n23 "n23" [icon: database]
  node n24 "n24" [icon: cache]
}
step "one" {
  animate n10 --> p6
  animate p6 --> o1
  animate o1 --> p21
  animate p21 --> n22
}
`);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expect(layout.nodes.n22?.y).toBe(layout.nodes.p21?.y);
    expect(layout.nodes.p6?.y).toBe(layout.nodes.n10?.y);
  });

  it('puts the border nodes of a copy on each side in the order of its original', () => {
    // Two nodes on one side: in the copy the lines are written in the other order.
    const single = `
group g1 "Standby zone" {
  node n0 "n0" [icon: database, mount: border]
  node n1 "n1" [icon: monitor]
  node n2 "n2" [icon: monitor, mount: border]
}
group g4 like g1 "Standby zone" {
  node n5 "n5" [icon: database, mount: border]
  node n6 "n6" [icon: monitor]
  node n7 "n7" [icon: monitor, mount: border]
}
node n3 "n3" [icon: storage]
node n4 "n4" [icon: storage]
node n8 "n8" [icon: storage]
node n9 "n9" [icon: storage]
step "Flow" {
  animate n1 --> n0
  animate n0 --> n3
  animate n1 --> n2
  animate n2 --> n4
  animate n6 --> n7
  animate n7 --> n8
  animate n6 --> n5
  animate n5 --> n9
}
`;
    const one = parse(single);
    expect(one.diagnostics).toEqual([]);
    const flat = computeLayout(one.document);
    expect(checkStructure(one.document, flat)).toEqual([]);
    expectSameFrameSize(flat, 'g1', 'g4');
    expectSameRelPos(flat, 'g1', 'n0', 'g4', 'n5');
    expectSameRelPos(flat, 'g1', 'n1', 'g4', 'n6');
    expectSameRelPos(flat, 'g1', 'n2', 'g4', 'n7');

    // The same inside regions drawn alike, where a zone is also written like its neighbour.
    const nested = `
node user "User" [icon: users]
group g0 "Region 1" {
  group g1 like g2 "Standby zone with a longer name" {
    node n0 "n0" [icon: database, mount: border]
    node n1 "n1" [icon: monitor]
    node n2 "n2" [icon: monitor, mount: border]
  }
  group g2 "B" {
    node n3 "n3" [icon: storage]
  }
}
group g3 like g0 "Region 2" {
  node n4 "n4" [icon: function]
  group g4 "Standby zone with a longer name" {
    node n5 "n5" [icon: database, mount: border]
    node n6 "n6" [icon: monitor]
    node n7 "n7" [icon: monitor, mount: border]
  }
  group g5 "B" {
    node n8 "n8" [icon: storage]
  }
}
step "Flow" {
  animate user --> n0
  animate n1 --> n2
  animate n2 --> n3
  static n3 ..> n0 : "Replication to the start"
  animate user --> n4
  static n5 ..> n7
  animate n7 --> n8
  static n0 ..> n7 : "Async replication"
}
`;
    expectWholeLikes(nested);
    const { document } = parse(nested);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expectSameFrameSize(layout, 'g0', 'g3');
    expect(isTwinAligned(layout, 'g0', 'g3')).toBe(true);
    for (const zone of ['g2', 'g4', 'g5']) expectSameFrameSize(layout, 'g1', zone);
    expectSameRelPos(layout, 'g0', 'n0', 'g3', 'n5');
    expectSameRelPos(layout, 'g0', 'n1', 'g3', 'n6');
    expectSameRelPos(layout, 'g0', 'n2', 'g3', 'n7');
    expectSameRelPos(layout, 'g0', 'n3', 'g3', 'n8');
  });

  it('lays out a document made by hand with the likes the checker ignores', () => {
    // A document from another program can carry them: the layout must end, with a sound picture.
    const withLikes = (dsl: string, likes: Record<string, string>) => {
      const { document } = parse(dsl);
      return {
        ...document,
        groups: document.groups.map((g) => {
          const like = likes[g.id];
          return like === undefined ? g : { ...g, like };
        }),
      };
    };
    const flat = `
node u "User" [icon: users]
group a "A" { node a1 "App" [icon: server] }
group b "B" { node b1 "App" [icon: server] }
group c "C" { node c1 "App" [icon: server] }
step "Flow" {
  animate u --> a1
  animate u --> b1
  animate u --> c1
}
`;
    const held = `
node u "User" [icon: users]
group a "A" {
  node x "X" [icon: server]
  group a2 "A2" { node x2 "X2" [icon: database] }
}
group b "B" {
  node y0 "Y0" [icon: server]
  group c "C" { node y "Y" [icon: server] }
  group d "D" { node z "Z" [icon: queue] }
}
step "Flow" {
  animate u --> x
  animate u --> y
  animate y --> z
}
`;
    const zones = REGIONS.replace('EXTRA', '').replace('FLOW', 'animate o_app_a --> o_db_a');
    const documents = [
      withLikes(flat, { a: 'b', b: 'a' }),
      withLikes(flat, { a: 'b', b: 'c', c: 'a' }),
      withLikes(held, { a: 'b', c: 'a' }),
      withLikes(held, { a: 'b', c: 'a', d: 'c' }),
      withLikes(held, { a: 'b', a2: 'c', c: 'a2' }),
      withLikes(zones, { o_c: 'o_a' }),
      withLikes(zones, { o_c: 'o_a', t_a: 'o_c' }),
      withLikes(zones, { t_a: 'o_a', t_c: 'o_a' }),
    ];
    for (const document of documents) {
      const layout = computeLayout(document);
      expect(checkStructure(document, layout)).toEqual([]);
    }
  });
});

describe('group like: where the last of a pile ends', () => {
  /** A region of a VPC with two zones, AZ-c written `like` AZ-a; `one` leaves AZ-c out. */
  const region = (id: string, like: string, one = false): string => {
    const zone = (z: string, likeOf: string): string =>
      `    group ${id}_${z}${likeOf} "AZ-${z}" {
      node ${id}_app_${z} "App" [icon: server]
      node ${id}_db_${z} "DB" [icon: database]
    }`;
    // a `like` inside a copy is not written: the copy takes it from its original
    const zones = [zone('a', ''), ...(one ? [] : [zone('c', like ? '' : ` like ${id}_a`)])];
    return `group ${id}${like} "${id}" {\n  group ${id}_vpc "VPC" {\n${zones.join('\n')}\n  }\n}`;
  };
  const flow = (...zones: string[]): string =>
    `step "Requests" {\n${zones
      .map(
        (z) =>
          `  animate user --> ${z.replace('_', '_app_')}\n  animate ${z.replace('_', '_app_')} --> ${z.replace('_', '_db_')}`,
      )
      .join('\n')}\n}`;
  const NONE = { notAlike: [], apart: [], beside: [] };
  const laidOut = (dsl: string) => {
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expect(likeBroken(document, layout)).toEqual(NONE);
    const at = (id: string): Rect => {
      const r = layout.groups[id];
      expect(r, `group ${id}`).toBeDefined();
      return r as Rect;
    };
    return { document, layout, at };
  };
  /** `upper` above `lower`, in one column. */
  const expectPiled = (upper: Rect, lower: Rect): void => {
    expect(lower.y).toBeGreaterThanOrEqual(upper.y + upper.height);
    expect(Math.abs(lower.x - upper.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(lower.width - upper.width)).toBeLessThanOrEqual(1);
  };

  it('ends the last group of a pile where what it holds ends', () => {
    const { layout, at } = laidOut(
      [
        'node user "User" [icon: users]',
        region('tokyo', ''),
        region('osaka', ' like tokyo', true),
        flow('tokyo_a', 'tokyo_c', 'osaka_a'),
      ].join('\n'),
    );
    expectPiled(at('tokyo'), at('osaka'));
    expectPiled(at('tokyo_a'), at('tokyo_c'));
    // Osaka has no second zone, and nothing drawn like it below: it keeps no room for one
    const left = at('tokyo_c').height;
    expect(at('tokyo').height - at('osaka').height).toBeGreaterThan(left - 1);
    expect(at('tokyo_vpc').height - at('osaka_vpc').height).toBeGreaterThan(left - 1);
    // its VPC ends as far below its last zone as Tokyo's below its own
    const under = (vpc: Rect, zone: Rect): number => vpc.y + vpc.height - (zone.y + zone.height);
    expect(
      Math.abs(under(at('osaka_vpc'), at('osaka_a')) - under(at('tokyo_vpc'), at('tokyo_c'))),
    ).toBeLessThanOrEqual(1);
    // and what it holds stands where Tokyo has it
    expectSameFrameSize(layout, 'tokyo_a', 'osaka_a');
    expectSameRelPos(layout, 'tokyo', 'tokyo_app_a', 'osaka', 'osaka_app_a');
    expectSameRelPos(layout, 'tokyo', 'tokyo_db_a', 'osaka', 'osaka_db_a');
  });

  it('keeps the size of a group that has another of its pile below it', () => {
    const { document, layout, at } = laidOut(
      [
        'node user "User" [icon: users]',
        region('tokyo', ''),
        region('osaka', ' like tokyo', true),
        region('nagoya', ' like tokyo', true),
        flow('tokyo_a', 'tokyo_c', 'osaka_a', 'nagoya_a'),
      ].join('\n'),
    );
    expectPiled(at('tokyo'), at('osaka'));
    expectPiled(at('osaka'), at('nagoya'));
    // Osaka stands in step with Nagoya below it: it keeps the empty place of its second zone
    expectSameFrameSize(layout, 'tokyo', 'osaka');
    expectSameFrameSize(layout, 'tokyo_vpc', 'osaka_vpc');
    // Nagoya, the last, ends where what it holds ends
    const left = at('tokyo_c').height;
    expect(at('tokyo').height - at('nagoya').height).toBeGreaterThan(left - 1);
    expect(at('tokyo_vpc').height - at('nagoya_vpc').height).toBeGreaterThan(left - 1);
    expectSameRelPos(layout, 'tokyo', 'tokyo_app_a', 'nagoya', 'nagoya_app_a');

    // the rule as the tests state it holds a group above another to their size
    const bent = structuredClone(layout);
    (bent.groups.osaka as Rect).height -= left;
    expect(likeBroken(document, bent).notAlike).toHaveLength(1);
    const bentInside = structuredClone(layout);
    (bentInside.groups.osaka_vpc as Rect).height -= left;
    expect(likeBroken(document, bentInside).notAlike).toHaveLength(1);
  });

  it('keeps the frame of a group in the last of a pile inside it, whichever side its original has a node on', () => {
    // The VPC of the original has two nodes on its border, the copy's one: the copy keeps an empty
    // place for the other. Where that node stands on the bottom side of the original's VPC, the empty
    // place stands below what the copy's VPC holds, and the copy, the last of its pile, ends above it.
    const { document, diagnostics } = parse(`node hub "Hub" [icon: hub]
node users "Users" [icon: users]
group region "Region" {
  group training "Training Account" {
    group train_vpc "Training VPC" {
      node attach "Attachment" [icon: hub, mount: border]
      node train_a "Train A" [icon: server]
      node train_b "Train B" [icon: server]
      node vpce "VPC Endpoint" [icon: hub, mount: border]
    }
    group orch "Pipeline" {
      node ecr "Registry" [icon: storage]
      node models "Models" [icon: storage]
    }
  }
  group inference like training "Inference Account" {
    group infer_vpc "Inference VPC" {
      node igw "Gateway" [icon: gateway, mount: border]
      node serve_a "Serve A" [icon: server]
      node serve_b "Serve B" [icon: server]
    }
    group api "API" {
      node gw "API Gateway" [icon: gateway]
      node waf "WAF" [icon: firewall]
    }
  }
}
step "Flow" {
  animate hub --> attach
  animate attach --> train_a
  animate train_a --> train_b
  animate train_b --> vpce
  animate vpce --> ecr
  animate vpce --> models
  animate users --> waf
  animate waf --> gw
  animate gw --> igw
  animate igw --> serve_a
  animate serve_a --> serve_b
}`);
    expect(diagnostics).toEqual([]);
    const arranged = arrangeFlow(document, { starts: [], strict: [], settle: 0, shake: 0 });
    const { eng } = arranged.picture;
    /** The layout of the arrangement the engine holds, by the names written. */
    const laid = (): Layout =>
      finishFlow({ ...arranged, picture: { ...arranged.picture, restore: () => {} } }, document);
    /** How many pairs of frames overlap without one holding the other. */
    const astray = (frames: Rect[]): number => {
      const holds = (p: Rect, q: Rect): boolean =>
        p.x <= q.x + 0.5 &&
        p.y <= q.y + 0.5 &&
        p.x + p.width >= q.x + q.width - 0.5 &&
        p.y + p.height >= q.y + q.height - 0.5;
      const meet = (p: Rect, q: Rect): boolean =>
        p.x < q.x + q.width - 0.5 &&
        q.x < p.x + p.width - 0.5 &&
        p.y < q.y + q.height - 0.5 &&
        q.y < p.y + p.height - 0.5;
      let n = 0;
      for (const [i, p] of frames.entries())
        for (const q of frames.slice(i + 1)) if (meet(p, q) && !holds(p, q) && !holds(q, p)) n++;
      return n;
    };
    arranged.picture.restore();
    const onBorders = eng.pinsOf.flatMap((pins, of) =>
      (pins ?? []).filter((k) => !eng.m.phantom[k]).map((pin) => ({ pin, of })),
    );
    expect(onBorders).toHaveLength(3);
    let sooner = 0;
    // The diagram as it is first arranged and after every single move of it; in each, every node on
    // a border set on each side in turn.
    for (const move of [undefined, ...eng.moves()]) {
      arranged.picture.restore();
      if (move) eng.make(move.how);
      const from = eng.kept();
      for (const { pin, of } of onBorders) {
        for (const side of [0, 1, 2, 3]) {
          eng.take(from);
          eng.make({ pin, of, side });
          const { groups } = laid();
          const where = `${move ? JSON.stringify(move.how) : 'as first arranged'}, node ${pin} on side ${side}`;
          expect(astray(Object.values(groups)), where).toBe(0);
          // the case meant: the copy's VPC ends above the empty place it keeps for a node on the
          // bottom side of the original's
          const lower = (groups.train_vpc as Rect).height - (groups.infer_vpc as Rect).height;
          if (lower > 10) sooner++;
        }
      }
    }
    expect(sooner).toBeGreaterThan(0);
  });

  it('keeps the size of a group that stands above its original', () => {
    // written first, Osaka stands above Tokyo, which is like it: it keeps the place of the zone it lacks
    const { layout, at } = laidOut(
      [
        'node user "User" [icon: users]',
        region('osaka', ' like tokyo', true),
        region('tokyo', ''),
        flow('osaka_a', 'tokyo_a', 'tokyo_c'),
      ].join('\n'),
    );
    expectPiled(at('osaka'), at('tokyo'));
    expectSameFrameSize(layout, 'osaka', 'tokyo');
    expectSameFrameSize(layout, 'osaka_vpc', 'tokyo_vpc');
    expectSameRelPos(layout, 'tokyo', 'tokyo_app_a', 'osaka', 'osaka_app_a');
  });
});
