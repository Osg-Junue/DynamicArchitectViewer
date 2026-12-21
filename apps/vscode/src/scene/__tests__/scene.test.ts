import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { computeLayout, type Rect, rectOverlaps, stationRect } from '../../layout';
import { ICON_NAMES } from '../../model/types';
import { SAMPLE_TEMPLATES } from '../../samples';
import { nodeBody, zoneNameArea } from '../areas';
import { mergeStraightIntervals } from '../drawRails';
import { type Bezier, pointAt, type Rail, type Route, railEnds } from '../geometry';
import { ICON_SHAPES } from '../icons';
import {
  activeLabelFill,
  buildPacket as buildPacketWith,
  buildScene as buildSceneWith,
  clamp,
  computePacketCalloutBox,
  DEFAULT_FLOW_COLOR,
  fitText,
  flowColors,
  type Packet,
  packetPosition,
  type ResolvedView,
  resolveView,
  round,
  stepFrame,
  type VElement,
  wrapText,
} from '../index';
import { BADGE_MAX_WIDTH, BADGE_SIZE } from '../text';
import { collectAttrs, collectText, findAll, overlap } from './helpers';

const buildScene = (view: ResolvedView) => buildSceneWith(view, ICON_SHAPES);
const buildPacket = (packet: Packet, t?: number) => buildPacketWith(packet, ICON_SHAPES, t);

const DSL = `title "T"
group vpc {
  node api
  node db [badge: "STANDBY"]
}
node client [icon: browser]
node hidden [visible: false]

step "one" {
  focus client
  state db [badge: "DOWN"]
  static db <-> client : "REPL"
  animate client --> api : "GET"
  animate api --> db [parallel: true]
  animate db --> client : "back"
}
step "two" {
  animate api ..> hidden : "Failover"
}
step "three" {
  focus vpc
}
`;

const { document } = parse(DSL);
const layout = computeLayout(document);
const view = (i: number | null) => resolveView(document, layout, i);
const node = (i: number | null, id: string) => view(i).nodes.find((n) => n.id === id);
const edge = (i: number | null, id: string) => view(i).edges.find((e) => e.id === id);

describe('resolveView', () => {
  it('shows the base state in overview without dimming or edge labels', () => {
    const v = view(null);
    expect(v.stepIndex).toBeNull();
    expect(v.phases).toEqual([]);
    expect(v.nodes.every((n) => !n.dimmed && !n.focused)).toBe(true);
    expect(node(null, 'db')).toMatchObject({ badge: 'STANDBY' });
    expect(node(null, 'hidden')).toBeUndefined();
    expect(v.edges.every((e) => e.label === undefined && e.labelAt === undefined)).toBe(true);
  });

  it('applies state overrides and focus for the step', () => {
    expect(node(0, 'db')).toMatchObject({ badge: 'DOWN', focused: true });
    expect(node(0, 'client')).toMatchObject({ focused: true, dimmed: false });
  });

  it('does not carry state overrides across steps', () => {
    expect(node(0, 'db')).toMatchObject({ badge: 'DOWN' });
    expect(node(1, 'db')).toMatchObject({ badge: 'STANDBY' });
    expect(node(2, 'db')).toMatchObject({ badge: 'STANDBY' });
  });

  it('renders static labels only in the step that declares them, not on overview', () => {
    expect(edge(0, 'db->client')).toMatchObject({
      label: 'REPL',
      direction: 'bidirectional',
      active: true,
    });
    expect(edge(0, 'db->client')?.labelAt).toBeDefined();
    expect(edge(null, 'db->client')).toMatchObject({
      direction: 'bidirectional',
      style: 'solid',
      active: false,
    });
    expect(edge(null, 'db->client')?.label).toBeUndefined();
    expect(edge(2, 'db->client')).toBeUndefined();
  });

  it('takes an empty static label for none, which leaves the animate label of its pair', () => {
    const { document: doc } = parse(
      'node a\nnode b\nstep "One" {\n  static a ..> b : ""\n  animate a --> b : "POST /orders"\n}\n',
    );
    const at = computeLayout(doc);
    const labels = (showLabels: boolean) =>
      resolveView(doc, at, 0, { showLabels }).edges.map((e) => e.label);
    expect(labels(true)).toEqual(['POST /orders']);
    expect(labels(false)).toEqual([undefined]);
  });

  it('renders all overview edges in neutral color while preserving active step flow and static colors', () => {
    const colorDsl = `
node a
node b
node c
node d
step "Normal" {
  animate a --> b : "Main"
  animate a ..> c : "Auth" [color: purple]
  static b ..> d : "Repl" [color: blue]
}
step "Failure" {
  animate a --> b : "503" [color: red]
  animate a ..> c : "Verify" [color: purple]
  static b ..> d : "Repl" [color: blue]
}
`;
    const colorDoc = parse(colorDsl).document;
    const layout = computeLayout(colorDoc);
    const overview = resolveView(colorDoc, layout, null);
    const byId = new Map(overview.edges.map((e) => [e.id, e]));
    // Overview / still rails are always neutral; style alone (`solid` vs `dashed`) distinguishes them.
    expect(byId.get('a->b')?.color).toBe('var(--dav-edge)');
    expect(byId.get('a->c')?.color).toBe('var(--dav-edge)');
    expect(byId.get('b->d')?.color).toBe('var(--dav-edge)');

    // Step playback retains active animate flow colors and step-specific static colors.
    const step0 = resolveView(colorDoc, layout, 0);
    const stepById = new Map(step0.edges.map((e) => [e.id, e]));
    expect(stepById.get('a->c')?.flowColor).toBe('purple');
    expect(stepById.get('b->d')?.color).toBe('blue');
    expect(step0.phases.flat().find((p) => p.to === 'c')?.color).toBe('purple');
  });

  it('resolves animate packets with group endpoints (node->group, group->node, nested group->group)', () => {
    const groupAnimDsl = `
node user "User" [icon: user]
group vpc "Cloud VPC" [color: blue] {
  group app "App Tier" {
    node api "API" [icon: api]
  }
}
group ops "Observability" [color: gray] {
  node logs "Logs" [icon: monitor]
}
step "Ingress and telemetry" {
  animate user --> vpc : "HTTPS" [color: green]
  animate app ..> ops : "Metrics" [color: purple]
  animate ops --> user : "Alert" [color: red]
}
`;
    const parsed = parse(groupAnimDsl);
    expect(parsed.diagnostics).toEqual([]);
    const layout = computeLayout(parsed.document);
    const step0 = resolveView(parsed.document, layout, 0);

    expect(step0.phases).toHaveLength(3);
    const [p1, p2, p3] = step0.phases.map((ph) => ph[0]);
    expect(p1).toMatchObject({
      from: 'user',
      to: 'vpc',
      fromLabel: 'User',
      toLabel: 'Cloud VPC',
      toZone: 'vpc',
      color: 'green',
      edgeId: 'user->vpc',
    });
    expect(p1?.fromZone).toBeUndefined();
    // Nested subgroup `app` resolves `fromZone` to its top-level ancestor `vpc`.
    expect(p2).toMatchObject({
      from: 'app',
      to: 'ops',
      fromLabel: 'App Tier',
      toLabel: 'Observability',
      fromZone: 'vpc',
      toZone: 'ops',
      color: 'purple',
      edgeId: 'app->ops',
    });
    expect(p3).toMatchObject({
      from: 'ops',
      to: 'user',
      fromLabel: 'Observability',
      toLabel: 'User',
      fromZone: 'ops',
      color: 'red',
      edgeId: 'ops->user',
    });
    // Every group-endpoint packet gets a valid routed path and non-crashing callout placement.
    for (const pkt of [p1, p2, p3]) {
      expect(pkt?.path && 'points' in pkt.path && pkt.path.points.length).toBeGreaterThanOrEqual(2);
      expect(pkt?.calloutAt).toBeDefined();
    }
  });

  it('does not carry focus or animations to later steps', () => {
    expect(node(1, 'client')).toMatchObject({ focused: false, dimmed: true });
    expect(view(2).phases).toEqual([]);
  });

  it('groups packets into sequential and parallel phases', () => {
    const phases = view(0).phases;
    expect(phases.map((p) => p.map((x) => `${x.from}>${x.to}`))).toEqual([
      ['client>api', 'api>db'],
      ['db>client'],
    ]);
  });

  it('reverses the path when a packet travels against a bidirectional connection', () => {
    const bidiDoc = parse(
      'node a\nnode b\nstep "S" {\n  animate a --> b\n  animate b --> a\n}\n',
    ).document;
    const bidiView = resolveView(bidiDoc, computeLayout(bidiDoc), 0);
    const packet = bidiView.phases[1]?.[0];
    const e = bidiView.edges.find((item) => item.id === 'a->b');
    expect(e?.direction).toBe('bidirectional');
    expect(packet && railEnds(packet.path).start).toEqual(e && railEnds(e.path).end);
    expect(e?.active).toBe(true);
  });

  it('makes animated endpoints and their edges visible for that step only', () => {
    expect(node(null, 'hidden')).toBeUndefined();
    expect(edge(null, 'api->hidden')).toBeUndefined();
    expect(node(1, 'hidden')).toBeDefined();
    expect(edge(1, 'api->hidden')).toMatchObject({ active: true, style: 'dashed' });
    expect(node(2, 'hidden')).toBeUndefined();
    expect(edge(2, 'api->hidden')).toBeUndefined();
  });

  it('focusing a group keeps its subtree undimmed', () => {
    expect(node(2, 'api')?.dimmed).toBe(false);
    expect(node(2, 'client')?.dimmed).toBe(true);
    expect(view(2).groups.find((g) => g.id === 'vpc')?.dimmed).toBe(false);
  });

  it('draws only the edges that are part of the focus', () => {
    expect(edge(0, 'client->api')).toBeDefined();
    expect(edge(2, 'client->api')).toBeUndefined();
    // Nothing runs on it in this step, but both of its nodes are in the focused group.
    expect(edge(2, 'api->db')).toBeDefined();
    expect(edge(2, 'api->db')?.active).toBe(false);
  });

  it('draws every edge on the overview and in a step that focuses on nothing', () => {
    const dsl =
      'node a\nnode b\nnode c\nstep "1" {\n  animate a --> b\n  animate b --> c\n}\nstep "2" {\n  desc "Nothing"\n}\n';
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    expect(resolveView(document, layout, 1).edges.map((e) => e.id)).toEqual(['a->b', 'b->c']);
    expect(resolveView(document, layout, null).edges).toHaveLength(2);
  });

  it('draws a step whose only line names something undeclared as a step with nothing in it', () => {
    // The preview draws a text with such an error: the line is ignored, so the hidden node at
    // its other end stays hidden and nothing else is dimmed.
    const text = (two: string) =>
      `node a\nnode b\nnode hid [visible: false]\nstep "One" {\n  animate a --> b\n}\nstep "Two" {\n${two}}\n`;
    const shown = (dsl: string) => {
      const { document } = parse(dsl);
      const { nodes, edges } = resolveView(document, computeLayout(document), 1);
      return { nodes: nodes.map(({ id, visible, dimmed }) => ({ id, visible, dimmed })), edges };
    };
    expect(shown(text('  animate hid --> ghost\n  static ghost ..> a\n'))).toEqual(shown(text('')));
  });

  it('is deterministic regardless of navigation order', () => {
    const source = JSON.stringify(document);
    const direct = JSON.stringify(view(1));
    view(2);
    view(0);
    view(null);
    expect(JSON.stringify(view(1))).toBe(direct);
    expect(JSON.stringify(document)).toBe(source);
  });
});

describe('buildScene', () => {
  it('renders every visible node, group and edge', () => {
    const scene = buildScene(view(0));
    const ids = findAll(scene, (e) => 'data-id' in e.attrs).map((e) => e.attrs['data-id']);
    expect(ids).toEqual(expect.arrayContaining(['vpc', 'api', 'db', 'client', 'client->api']));
    expect(collectText(scene)).toEqual(expect.arrayContaining(['REPL', 'DOWN']));

    const overviewScene = buildScene(view(null));
    expect(collectText(overviewScene)).not.toContain('REPL');
  });

  it('carries user text only as text nodes, never as markup', () => {
    const evil = parse(
      'node x "<img src=x onerror=alert(1)>" [sub: "</text><script>", badge: "\\"><b>"]\nstep "S" {}',
    ).document;
    const scene = buildScene(resolveView(evil, computeLayout(evil), null));
    const texts = collectText(scene).join('|');
    expect(texts).toContain('<img');
    const attrs = collectAttrs(scene).join('|');
    expect(attrs).not.toContain('<');
    expect(attrs).not.toMatch(/on\w+=/);
  });

  it('draws an icon chip on a packet only when the animate names an icon', () => {
    const doc = parse(
      'node a\nnode b\nstep "S" {\n  animate a --> b [icon: key, color: red]\n  animate a --> b\n}\n',
    ).document;
    const phases = resolveView(doc, computeLayout(doc), 0).phases;
    const [withIcon, plain] = [phases[0]?.[0], phases[1]?.[0]];
    if (!withIcon || !plain) throw new Error('missing packet');
    expect(withIcon.icon).toBe('key');

    const chip = buildPacket(withIcon, 0.5);
    const icon = findAll(chip, (e) => e.attrs.class === 'dav-packet-icon')[0];
    expect(icon?.children.length).toBe(ICON_SHAPES.key.length);
    const marker = findAll(chip, (e) => e.tag === 'circle' && e.attrs.r === 16)[0];
    expect(marker?.attrs.stroke).toBe('var(--dav-c-red)');

    const dot = buildPacket(plain, 0.5);
    expect(findAll(dot, (e) => e.attrs.class === 'dav-packet-icon')).toEqual([]);
    expect(findAll(dot, (e) => e.tag === 'circle' && e.attrs.r === 8)).toHaveLength(1);
  });

  it('renders a callout that stays still while only the marker moves', () => {
    const doc = parse(
      'node a "A"\nnode b "B"\nstep "S" {\n  animate a --> b : "POST /v1/charges" [desc: "Edge WAF inspects payload and verifies mTLS before forwarding"]\n}\n',
    ).document;
    const pkt = resolveView(doc, computeLayout(doc), 0).phases[0]?.[0];
    expect(pkt).toBeDefined();
    if (!pkt) return;
    const v0 = buildPacket(pkt, 0);
    const v1 = buildPacket(pkt, 1);
    const callouts = findAll(v0, (e) => e.attrs.class === 'dav-packet-callout');
    expect(callouts).toHaveLength(1);
    const texts = collectText(v0).join(' ');
    expect(texts).toContain('POST /v1/charges');
    expect(texts).toContain('Edge WAF inspects payload');

    // The text and the box stay where they are while the marker moves from t=0 to t=1
    const label0 = findAll(v0, (e) => e.attrs.class === 'dav-packet-label')[0];
    const label1 = findAll(v1, (e) => e.attrs.class === 'dav-packet-label')[0];
    expect(label0?.attrs).toEqual(label1?.attrs);

    const bubble0 = findAll(v0, (e) => e.attrs.class === 'dav-packet-bubble')[0];
    const bubble1 = findAll(v1, (e) => e.attrs.class === 'dav-packet-bubble')[0];
    expect(bubble0?.attrs.d).toEqual(bubble1?.attrs.d);

    const dot0 = findAll(v0, (e) => e.attrs.class === 'dav-packet-dot')[0];
    const dot1 = findAll(v1, (e) => e.attrs.class === 'dav-packet-dot')[0];
    expect(dot0?.attrs.transform).not.toEqual(dot1?.attrs.transform);
  });

  it('keeps the accent independent of author colors', () => {
    const doc = parse(
      'node a [color: orange]\nnode b [color: yellow]\nstep "S" {\n  focus a\n  static a --> b [color: orange]\n  animate a --> b\n}\n',
    ).document;
    const scene = buildScene(resolveView(doc, computeLayout(doc), 0));

    const [flow] = findAll(scene, (e) => e.attrs.class === 'dav-flow');
    expect(flow?.attrs.stroke).toBe('var(--dav-accent)');

    const strokes = collectAttrs(scene).filter((a) => a.startsWith('stroke='));
    expect(strokes).toContain('stroke=var(--dav-c-yellow)');
    expect(strokes).toContain('stroke=var(--dav-c-orange)');
  });

  it('shows an authored color on the station, icon and badge', () => {
    const doc = parse(
      'node a [icon: database, badge: "A"]\nnode b [color: Red, badge: "B"]\nnode c [badge: "C"]\nstep "S" {}\n',
    ).document;
    const scene = buildScene(resolveView(doc, computeLayout(doc), null));
    const fills = findAll(scene, (e) => e.attrs.class === 'dav-badge').map(
      (b) => b.children.flatMap((c) => (typeof c === 'string' ? [] : [c.attrs.fill]))[0],
    );
    expect(fills).toEqual(['var(--dav-fg)', 'var(--dav-c-red)', 'var(--dav-fg)']);

    const [station] = findAll(scene, (e) => e.attrs['data-id'] === 'b');
    const strokes = station
      ? collectAttrs(station).filter((a) => a === 'stroke=var(--dav-c-red)')
      : [];
    expect(strokes.length).toBeGreaterThanOrEqual(2);
  });

  it('clears a declared color with color: none in that step only', () => {
    const doc = parse(
      'node a [color: blue]\nnode b\nstep "1" {\n  state a [color: red]\n  state b [color: red]\n}\nstep "2" {\n  state a [color: none]\n  state b [color: none]\n}\nstep "3" {\n  focus a\n}\n',
    ).document;
    const layout = computeLayout(doc);
    const accent = (step: number, id: string) =>
      resolveView(doc, layout, step).nodes.find((n) => n.id === id)?.accent;
    expect([accent(0, 'a'), accent(0, 'b')]).toEqual(['red', 'red']);
    expect([accent(1, 'a'), accent(1, 'b')]).toEqual([undefined, undefined]);
    expect([accent(2, 'a'), accent(2, 'b')]).toEqual(['blue', undefined]);
  });

  it('routes a rail around stations in its way', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nnode d\nstep "S" {\n  static a --> b\n  static b --> c\n  static a --> d\n  static d --> c\n  static a --> c\n}\n',
    ).document;
    const layout = computeLayout(doc);
    const v = resolveView(doc, layout, null);
    const rail = v.edges.find((e) => e.id === 'a->c');
    expect(rail).toBeDefined();
    for (const id of ['b', 'd']) {
      const rect = layout.nodes[id];
      if (!rect || !rail) continue;
      const center = { x: rect.x + rect.width / 2, y: rect.y + 50 };
      for (let i = 0; i <= 40; i++) {
        const p = pointAt(rail.path, i / 40);
        expect(Math.hypot(p.x - center.x, p.y - center.y)).toBeGreaterThan(22);
      }
    }
  });

  it('draws active flows above every rail', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nstep "S" {\n  static b --> c\n  animate a --> c\n}\n',
    ).document;
    const scene = buildScene(resolveView(doc, computeLayout(doc), 0));
    const layers = scene.children.map((c) => (typeof c === 'string' ? '' : c.attrs.class));
    expect(layers.indexOf('dav-layer-flows')).toBe(layers.indexOf('dav-layer-edges') + 1);
    const rails = findAll(scene, (e) => String(e.attrs.class).startsWith('dav-edge'));
    expect(rails.flatMap((rail) => findAll(rail, (e) => e.attrs.class === 'dav-flow'))).toEqual([]);
    expect(findAll(scene, (e) => e.attrs.class === 'dav-flow')[0]?.attrs['data-edge']).toBe('a->c');
  });

  it('draws zone names above the rails', () => {
    const doc = parse(
      'group g "Zone" {\n  node a\n}\nnode b\nstep "S" {\n  animate a --> b\n}\n',
    ).document;
    const scene = buildScene(resolveView(doc, computeLayout(doc), null));
    const layerOf = (name: string) =>
      scene.children.findIndex((c) => typeof c !== 'string' && c.attrs.class === name);
    const labels = scene.children[layerOf('dav-layer-labels')];
    expect(layerOf('dav-layer-labels')).toBeGreaterThan(layerOf('dav-layer-flows'));
    expect(labels && findAll(labels, (e) => e.attrs.class === 'dav-group-label')).toHaveLength(1);
  });

  it('makes a round trip only when the animate arrow is bidirectional', () => {
    const packetFor = (arrow: string) => {
      const doc = parse(`node a\nnode b\nstep "S" {\n  animate a ${arrow} b\n}\n`).document;
      const packet = resolveView(doc, computeLayout(doc), 0).phases[0]?.[0];
      if (!packet) throw new Error('missing packet');
      return packet;
    };

    const roundTrip = packetFor('<->');
    expect(packetPosition(roundTrip, 0)).toEqual(railEnds(roundTrip.path).start);
    expect(packetPosition(roundTrip, 0.5)).toEqual(railEnds(roundTrip.path).end);
    expect(packetPosition(roundTrip, 1)).toEqual(railEnds(roundTrip.path).start);

    const oneWay = packetFor('-->');
    expect(packetPosition(oneWay, 0.5)).not.toEqual(railEnds(oneWay.path).end);
    expect(packetPosition(oneWay, 1)).toEqual(railEnds(oneWay.path).end);
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const))(
    '%s: callouts never cover a zone name',
    (_, dsl) => {
      const doc = parse(dsl).document;
      const l = computeLayout(doc);
      doc.steps.forEach((_step, i) => {
        const view = resolveView(doc, l, i);
        for (const packet of view.phases.flat()) {
          const box = computePacketCalloutBox(packet);
          if (!box) continue;
          // Where each zone's name is written.
          for (const group of view.groups) {
            const header = zoneNameArea(group.label, group.rect, Boolean(group.icon));
            const overlaps =
              box.cx - box.halfW < header.x + header.width &&
              box.cx + box.halfW > header.x &&
              box.boxTop < header.y + header.height &&
              box.boxBottom > header.y;
            expect(overlaps).toBe(false);
          }
        }
      });
    },
  );

  const CLOSE_PARALLEL = `node a
node b
node c
step "S" {
  animate a --> b : "First" [desc: "A description long enough to make this callout wide"]
  animate a --> c : "Second" [parallel: true, desc: "Another description of a similar width"]
  animate a --> b : "Third" [parallel: true, desc: "And a third one over the same rail"]
}
`;

  it.each([
    ['close parallel packets', CLOSE_PARALLEL] as const,
    ...SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const),
  ])('%s: callouts of one phase never overlap', (_, dsl) => {
    const doc = parse(dsl).document;
    const l = computeLayout(doc);
    doc.steps.forEach((_step, i) => {
      for (const phase of resolveView(doc, l, i).phases) {
        const boxes = phase.flatMap((p) => computePacketCalloutBox(p) ?? []);
        boxes.forEach((a, ai) => {
          for (const b of boxes.slice(ai + 1)) {
            expect(overlap(a, b)).toBe(false);
          }
        });
      }
    });
  });

  it('marks only active edge labels for emphasis', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nstep "S" {\n  static a --> b : "on"\n  static b --> c : "off"\n  animate a --> b\n}\n',
    ).document;
    const scene = buildScene(resolveView(doc, computeLayout(doc), 0));
    const [on, off] = findAll(scene, (e) => String(e.attrs.class).startsWith('dav-edge-label')).map(
      (g) => findAll(g, (e) => e.tag === 'text')[0]?.attrs,
    );
    expect(on?.['data-edge']).toBe('a->b');
    expect(off?.['data-edge']).toBeUndefined();
  });

  it('gives an edge animated twice the color of each phase', () => {
    const doc = parse(
      'node a\nnode b\nstep "S" {\n  animate a --> b [color: red]\n  animate a --> b [color: blue]\n}\n',
    ).document;
    const { phases } = resolveView(doc, computeLayout(doc), 0);
    expect(phases.map((packets) => [...flowColors(packets)])).toEqual([
      [['a->b', 'red']],
      [['a->b', 'blue']],
    ]);
    expect(activeLabelFill('blue')).toBe('var(--dav-c-blue)');
    expect(activeLabelFill(DEFAULT_FLOW_COLOR)).toBe('var(--dav-accent-text)');
  });

  it('keeps the line breaks of a callout description', () => {
    const doc = parse(
      'node a\nnode b\nstep "S" {\n  animate a --> b [desc: "first\\n\\n  second\\nthird"]\n}\n',
    ).document;
    const packet = resolveView(doc, computeLayout(doc), 0).phases[0]?.[0];
    expect(packet && computePacketCalloutBox(packet)?.descLines).toEqual([
      'first',
      'second',
      'third',
    ]);
  });

  it('merges description lines beyond the limit into the last one', () => {
    expect(wrapText('1\n2\n3\n4', 13, 360, 3)).toEqual(['1', '2', '3 4']);
    const long = 'x'.repeat(200);
    const [, last] = wrapText(`a\nb\n${long}`, 13, 360, 2);
    expect(last).toMatch(/^b x+…$/);
  });

  it('cuts and wraps a text by the style it is set in, and offers geometry helpers', () => {
    // A space before the ellipsis is dropped, except in code, where every column counts.
    expect(fitText('ab cdef', 10, 30)).toBe('ab…');
    expect(fitText('ab cdef', 10, 30, 'mono')).toBe('ab …');
    // Bold text is wider, so less of it fits.
    expect(fitText('abcdefghijklmnop', 10, 60)).toBe('abcdefghi…');
    expect(fitText('abcdefghijklmnop', 10, 60, 'bold')).toBe('abcdefgh…');
    // A line may break at an arrow.
    expect(wrapText('alpha→beta→gamma', 10, 45, 3)).toEqual(['alpha→', 'beta→', 'gamma']);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(4, 0, 10)).toBe(4);
    expect(round(12.34)).toBe(12.3);
  });

  it('cuts a text between emoji, never inside one', () => {
    // Cut by code point at the width of a badge, a runner kept its joiner alone, a sign lost the
    // mark that draws it as an emoji, a keycap its frame, a flag its second letter.
    const cut = (text: string) => fitText(text, BADGE_SIZE, BADGE_MAX_WIDTH, 'bold');
    const runner = '🏃‍♂️';
    expect(cut(runner.repeat(9))).toBe(`${runner.repeat(7)}…`);
    const warning = '⚠️';
    expect(cut(`aaa${warning.repeat(9)}`)).toBe(`aaa${warning.repeat(5)}…`);
    const keycaps = [...'123456789'].map((d) => `${d}️⃣`);
    expect(cut(`a${keycaps.join('')}`)).toBe(`a${keycaps.slice(0, 6).join('')}…`);
    expect(cut('🇯🇵'.repeat(9))).toBe(`${'🇯🇵'.repeat(7)}…`);
  });

  it('keeps the child groups of a focused group undimmed', () => {
    const doc = parse(
      'group parent {\n  group child {}\n}\ngroup other {}\nnode a\nstep "S" {\n  focus parent\n}\n',
    ).document;
    const dimmed = (id: string) =>
      resolveView(doc, computeLayout(doc), 0).groups.find((g) => g.id === id)?.dimmed;
    expect(dimmed('parent')).toBe(false);
    expect(dimmed('child')).toBe(false);
    expect(dimmed('other')).toBe(true);
  });

  it('colors a running stop like its flow', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nstep "S" {\n  animate a --> b\n  animate b --> c [color: red]\n}\n',
    ).document;
    const stops = findAll(
      buildScene(resolveView(doc, computeLayout(doc), 0)),
      (e) => e.attrs.class === 'dav-stop',
    );
    expect(stops.map((s) => s.attrs['data-active-fill'])).toEqual([
      'var(--dav-accent)',
      'var(--dav-c-red)',
    ]);
    expect(stops.map((s) => s.attrs['data-active-text'])).toEqual([
      'var(--dav-on-accent)',
      'var(--dav-bg)',
    ]);
  });

  it('starts two rails of one station at different points', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nstep "S" {\n  static a --> b\n  static a --> c\n}\n',
    ).document;
    const v = resolveView(doc, computeLayout(doc), null);
    const [first, second] = v.edges;
    expect(first && railEnds(first.path).start).not.toEqual(second && railEnds(second.path).start);
  });

  it('runs opposite directions in reverse along the shared merged rail', () => {
    const doc = parse(
      'node a\nnode b\nstep "S" {\n  animate a --> b\n  animate b --> a\n}\n',
    ).document;
    const v = resolveView(doc, computeLayout(doc), 0);
    expect(v.edges).toHaveLength(1);
    const edge = v.edges[0];
    expect(edge).toMatchObject({ id: 'a->b', direction: 'bidirectional', active: true });
    const fwd = v.phases[0]?.[0];
    const back = v.phases[1]?.[0];
    expect(fwd && edge && railEnds(fwd.path).start).toEqual(edge && railEnds(edge.path).start);
    expect(back && edge && railEnds(back.path).start).toEqual(edge && railEnds(edge.path).end);
  });

  it('numbers the phases of a multi-phase step', () => {
    const scene = buildScene(view(0));
    const stops = findAll(scene, (e) => e.attrs.class === 'dav-stop');
    expect(stops.map((s) => s.attrs['data-phase'])).toEqual([0, 0, 1]);
    expect(findAll(buildScene(view(2)), (e) => e.attrs.class === 'dav-stop')).toEqual([]);
  });

  it('numbers the packets of a phase on past z with two letters, not with signs', () => {
    const ends = Array.from({ length: 28 }, (_, i) => `t${i + 1}`);
    const fan = ends.map((t, i) => `  animate hub --> ${t}${i > 0 ? ' [parallel: true]' : ''}`);
    const { document: doc } = parse(
      [
        'node hub',
        ...ends.map((t) => `node ${t}`),
        'step "Fan" {',
        ...fan,
        '  animate t1 --> t2',
        '}',
      ].join('\n'),
    );
    const [first = [], second = []] = resolveView(doc, computeLayout(doc), 0).phases;
    expect(first.map((p) => p.stopLabel).slice(24)).toEqual(['1y', '1z', '1aa', '1ab']);
    expect(second.map((p) => p.stopLabel)).toEqual(['2']);
  });

  it('puts a callout next to its rail, off the stations and labels at its ends', () => {
    const doc = parse(
      'node a "A"\nnode b [icon: modal]\nstep "S" {\n  animate a --> b : "x" [desc: "long description"]\n}\n',
    ).document;
    const layout = computeLayout(doc);
    const stepView = resolveView(doc, layout, 0);
    const packet = stepView.phases[0]?.[0];
    const box = packet && computePacketCalloutBox(packet);
    if (!packet || !box) throw new Error('missing callout');
    const rect = {
      x: box.cx - box.halfW,
      y: box.boxTop,
      width: box.halfW * 2,
      height: box.boxBottom - box.boxTop,
    };
    for (const part of stepView.nodes.flatMap(nodeBody))
      expect(rectOverlaps(rect, part)).toBe(false);
    // Just above the rail, not above the cells of both nodes.
    const railY = pointAt(packet.path, 0.5).y;
    expect(railY - box.boxBottom).toBeGreaterThanOrEqual(21.9);
    expect(railY - box.boxBottom).toBeLessThan(40);
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id, s.dsl] as const))(
    '%s: renders every step',
    (_, dsl) => {
      const doc = parse(dsl).document;
      const l = computeLayout(doc);
      for (let i = -1; i < doc.steps.length; i++) {
        expect(() => buildScene(resolveView(doc, l, i < 0 ? null : i))).not.toThrow();
      }
    },
  );

  it('renders every built-in icon', () => {
    const dsl = [...ICON_NAMES.map((icon, i) => `node n${i} [icon: ${icon}]`), 'step "S" {}'].join(
      '\n',
    );
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    const scene = buildScene(resolveView(document, computeLayout(document), null));
    const stations = findAll(scene, (e) => e.attrs.class === 'dav-station');
    expect(stations).toHaveLength(ICON_NAMES.length);
  });
});

describe('self-loops', () => {
  const sourced = (dsl: string) => {
    const { document } = parse(dsl);
    return { document, layout: computeLayout(document) };
  };

  it('draws a loop above and to the right of the station, without shifting tracks', () => {
    const { document, layout } = sourced(
      'node a\nnode b\nstep "S" {\n  animate a --> a\n  static a --> b\n}',
    );
    const view = resolveView(document, layout, null);
    const rect = layout.nodes.a as Rect;
    const station = stationRect(rect, 'server');
    const path = view.edges[0]?.path as Bezier;
    const { p0, p1, p2, p3 } = path;
    const cx = station.x + station.width / 2;
    const cy = station.y + station.height / 2;
    expect(p0.x).toBeGreaterThan(cx);
    expect(p3.x).toBeGreaterThan(cx);
    expect(p0.y).toBeLessThan(cy);
    expect(p3.y).toBeLessThan(cy);
    expect(p1.y).toBeLessThan(p0.y);
    expect(p2.x).toBeGreaterThan(p3.x);
    expect(Math.hypot(p0.x - cx, p0.y - cy)).toBeCloseTo(station.width / 2);
  });

  it('runs a packet around the loop and shares the self-loop rail with static', () => {
    const { document, layout } = sourced(
      'node a\nstep "s" {\n  static a ..> a : "check"\n  animate a --> a : "tick"\n}',
    );
    const view = resolveView(document, layout, 0);
    expect(view.edges).toHaveLength(1);
    const [loop] = view.edges;
    expect(loop).toMatchObject({ id: 'a->a', style: 'solid', active: true, label: 'check' });
    expect(loop?.labelAt).toBeDefined();
    expect(view.phases[0]?.[0]?.path).toEqual(loop?.path);
  });

  it('reserves room above the node, and keeps rows level and groups around the loop', () => {
    const row = (loop: string) =>
      sourced(`node a\nnode b\nnode c\nstep "S" {\n${loop}  animate a --> b\n  animate b --> c\n}`)
        .layout;
    const plain = row('');
    const looped = row('  animate a --> a\n');
    expect((looped.nodes.a as Rect).y).toBeGreaterThan((plain.nodes.a as Rect).y);
    expect((looped.nodes.a as Rect).y).toBe((looped.nodes.b as Rect).y);
    expect((looped.nodes.a as Rect).y).toBe((looped.nodes.c as Rect).y);

    const grouped = sourced('group g { node a }\nstep "S" {\n  animate a --> a\n}').layout;
    expect((grouped.groups.g as Rect).y).toBeLessThanOrEqual((grouped.nodes.a as Rect).y - 30 - 34);
  });
});

describe('numbered stops on a shared rail', () => {
  const stopCenters = (dsl: string) => {
    const { document } = parse(dsl);
    const view = resolveView(document, computeLayout(document), 0);
    return findAll(buildScene(view), (e) => e.attrs.class === 'dav-stop').map((stop) => {
      const circle = findAll(stop, (e) => e.tag === 'circle')[0] as VElement;
      return { x: Number(circle.attrs.cx), y: Number(circle.attrs.cy) };
    });
  };
  const closestPair = (points: ReadonlyArray<{ x: number; y: number }>) =>
    Math.min(
      ...points.flatMap((a, i) => points.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))),
    );

  it.each([
    ['one direction', 'animate a --> b\n  animate a --> b\n  animate a --> b'],
    ['both directions of a shared rail', 'animate a --> b\n  animate b --> a'],
    ['a self-loop', 'animate a --> a\n  animate a --> a\n  animate a --> a'],
  ])('keeps the numbers apart on %s', (_name, animations) => {
    const stops = stopCenters(`node a\nnode b\nstep "S" {\n  ${animations}\n}\n`);
    expect(stops.length).toBeGreaterThanOrEqual(2);
    expect(closestPair(stops)).toBeGreaterThanOrEqual(22);
  });

  it('keeps a lone number at the middle of its rail', () => {
    const { document } = parse(
      'node a\nnode b\nnode c\nstep "S" {\n  animate a --> b\n  animate b --> c\n}\n',
    );
    const view = resolveView(document, computeLayout(document), 0);
    const circle = findAll(buildScene(view), (e) => e.attrs.class === 'dav-stop')[0]?.children[0];
    const mid = pointAt(view.phases[0]?.[0]?.path as Rail, 0.5);
    expect((circle as VElement).attrs.cx).toBe(mid.x);
    expect((circle as VElement).attrs.cy).toBe(mid.y);
  });
});

describe('connections between stations', () => {
  const build = (dsl: string, step: number | null = null) => {
    const { document } = parse(dsl);
    return resolveView(document, computeLayout(document), step);
  };

  it('collapses multiple statements on the same pair into one merged overview rail', () => {
    const dsl = `node a
node b
step "1" {
  animate a ..> b
}
step "2" {
  animate b --> a
}
`;
    const overview = build(dsl, null);
    expect(overview.edges).toHaveLength(1);
    expect(overview.edges[0]).toMatchObject({
      id: 'a->b',
      style: 'solid',
      direction: 'bidirectional',
      active: false,
    });
    expect(overview.edges[0]?.label).toBeUndefined();

    const step0 = build(dsl, 0);
    expect(step0.edges[0]).toMatchObject({
      id: 'a->b',
      from: 'a',
      to: 'b',
      style: 'dashed',
      direction: 'forward',
      active: true,
    });
    const step1 = build(dsl, 1);
    expect(step1.edges[0]).toMatchObject({
      id: 'a->b',
      from: 'b',
      to: 'a',
      style: 'solid',
      direction: 'forward',
      active: true,
    });
    expect(step1.phases[0]?.[0]?.path).toEqual(step1.edges[0]?.path);
  });

  it('leaves a station level or upright, and meets the next one the same way', () => {
    const { document } = parse(
      'node a\nnode x\nnode y\nnode z\nstep "S" {\n  animate a --> x\n  animate a --> y\n  animate a --> z\n}\n',
    );
    const view = resolveView(document, computeLayout(document), null);
    expect(view.edges).toHaveLength(3);
    for (const edge of view.edges) {
      const { points } = edge.path as Route;
      for (let i = 0; i + 1 < points.length; i++) {
        const p = points[i];
        const q = points[i + 1];
        expect(p && q && (p.x === q.x || p.y === q.y)).toBe(true);
      }
    }
  });
});

describe('focus from state and static', () => {
  const stepView = (dsl: string, step = 0) => {
    const { document } = parse(dsl);
    return resolveView(document, computeLayout(document), step);
  };

  it('does not dim the diagram for a step that only hides something', () => {
    const view = stepView(
      'node a\nnode b\nnode c\nstep "0" {\n  animate a --> b\n}\nstep "1" {\n  state c [visible: false]\n}\n',
      1,
    );
    expect(view.nodes.map((n) => [n.id, n.dimmed])).toEqual([
      ['a', false],
      ['b', false],
    ]);
  });

  it('lights both nodes of a static connection and colors its line', () => {
    const view = stepView('node a\nnode b\nnode c\nstep "S" {\n  static a --> b [color: red]\n}\n');
    expect(view.nodes.map((n) => [n.id, n.dimmed])).toEqual([
      ['a', false],
      ['b', false],
      ['c', true],
    ]);
    expect(view.edges.map((e) => [e.id, e.color])).toEqual([['a->b', 'red']]);
  });

  it('still focuses an ordinary state target', () => {
    const view = stepView('node a\nnode b\nstep "S" {\n  state a [badge: "x"]\n}\n');
    expect(view.nodes.map((n) => [n.id, n.focused, n.dimmed])).toEqual([
      ['a', true, false],
      ['b', false, true],
    ]);
  });
});

describe('self-loop room', () => {
  it('is kept above a node that stands beside or under a child group', () => {
    const { document } = parse(
      'group o {\n  group i {\n    node b\n    node x\n    node y\n    node d\n  }\n  node c\n}\nstep "S" {\n  static b --> d\n  static x --> c\n  static y --> c\n  animate c --> c\n}\n',
    );
    const layout = computeLayout(document);
    const outer = layout.groups.o as Rect;
    const node = layout.nodes.c as Rect;
    // The loop is drawn in the 30 above the node. Nothing but the frame around the node comes
    // into that room, wherever the node stands, and the frame leaves it beside its own padding.
    const room: Rect = { x: node.x, y: node.y - 30, width: node.width, height: 30 };
    const others = [
      layout.groups.i as Rect,
      ...Object.entries(layout.nodes).flatMap(([id, r]) => (id === 'c' ? [] : [r])),
    ];
    for (const other of others) expect(rectOverlaps(room, other)).toBe(false);
    expect(node.y - outer.y).toBeGreaterThanOrEqual(30 + 16);
  });
});

describe('bundled trunk deduplication in buildScene', () => {
  it('deduplicates overlapping dashed trunk segments and coincident arrowheads into crisp non-overlapping paths', () => {
    const dsl = `
node a "A"
node b "B"
node c "C"
node log "Audit Log"
step "Fan-in" {
  static a ..> log
  static b ..> log
  static c ..> log
}
`;
    const doc = parse(dsl).document;
    // Place a, b, c along a top row and `log` down-right so all 3 dashed rails converge along
    // one shared horizontal trunk into the left side of `log`.
    const layout = {
      nodes: {
        a: { x: 40, y: 40, width: 176, height: 112 },
        b: { x: 260, y: 40, width: 176, height: 112 },
        c: { x: 480, y: 40, width: 176, height: 112 },
        log: { x: 740, y: 260, width: 176, height: 112 },
      },
      groups: {},
    };
    const view = resolveView(doc, layout, null);
    const scene = buildScene(view);
    const edgeLayer = scene.children.find(
      (ch) => typeof ch !== 'string' && ch.attrs.class === 'dav-layer-edges',
    );
    expect(edgeLayer).toBeDefined();
    if (!edgeLayer || typeof edgeLayer === 'string') return;

    const trunks = findAll(edgeLayer, (e) => String(e.attrs.class).includes('dav-edge-trunk'));
    expect(trunks.length).toBeGreaterThanOrEqual(1);

    const dashedPaths = findAll(
      edgeLayer,
      (e) => e.attrs.class === 'dav-rail' && e.attrs['stroke-dasharray'] === '1 9',
    );
    expect(dashedPaths.length).toBeGreaterThan(0);
    for (const p of dashedPaths) {
      expect(p.attrs.stroke).toBe('var(--dav-edge)');
    }
    // Merged dashed fan-in trunk shares a single arrowhead on the bundled corridor.
    const trunkDashedArrows = trunks
      .flatMap((t) =>
        findAll(t, (e) => e.attrs.class === 'dav-rail' && e.attrs['stroke-dasharray'] === '1 9'),
      )
      .filter((p) => p.attrs['marker-end'] || p.attrs['marker-start']);
    expect(trunkDashedArrows).toHaveLength(1);

    // Zero collinear overlapping straight segments (> 0.25 px) remain across all dashed paths.
    const segs: Array<[number, number, number, number]> = [];
    for (const p of dashedPaths) {
      const tokens = String(p.attrs.d).match(/[MLQ]|-?\d+(?:\.\d+)?/g) ?? [];
      let i = 0;
      let cx = 0;
      let cy = 0;
      while (i < tokens.length) {
        const cmd = tokens[i++];
        if (cmd === 'M') {
          cx = Number(tokens[i++]);
          cy = Number(tokens[i++]);
        } else if (cmd === 'L') {
          const nx = Number(tokens[i++]);
          const ny = Number(tokens[i++]);
          if (Math.hypot(nx - cx, ny - cy) > 0.2) segs.push([cx, cy, nx, ny]);
          cx = nx;
          cy = ny;
        } else if (cmd === 'Q') {
          i += 2;
          cx = Number(tokens[i++]);
          cy = Number(tokens[i++]);
        }
      }
    }
    for (let i = 0; i < segs.length; i++) {
      const [ax0, ay0, ax1, ay1] = segs[i] as [number, number, number, number];
      for (let j = i + 1; j < segs.length; j++) {
        const [bx0, by0, bx1, by1] = segs[j] as [number, number, number, number];
        if (
          Math.abs(ay0 - ay1) <= 0.15 &&
          Math.abs(by0 - by1) <= 0.15 &&
          Math.abs(ay0 - by0) <= 0.15
        ) {
          const ov =
            Math.min(Math.max(ax0, ax1), Math.max(bx0, bx1)) -
            Math.max(Math.min(ax0, ax1), Math.min(bx0, bx1));
          expect(ov).toBeLessThanOrEqual(0.25);
        }
        if (
          Math.abs(ax0 - ax1) <= 0.15 &&
          Math.abs(bx0 - bx1) <= 0.15 &&
          Math.abs(ax0 - bx0) <= 0.15
        ) {
          const ov =
            Math.min(Math.max(ay0, ay1), Math.max(by0, by1)) -
            Math.max(Math.min(ay0, ay1), Math.min(by0, by1));
          expect(ov).toBeLessThanOrEqual(0.25);
        }
      }
    }
  });

  it('places labels and self-loop rails for labeled group self-loops without blocking internal rails', () => {
    const dsl = [
      'dav 2',
      'title "Group Self-Loop Labels"',
      'group g "Workers" {',
      '  node a "Worker A"',
      '  node b "Worker B"',
      '}',
      'node ext "Client"',
      'step "Retry loop" {',
      '  animate ext --> g : "Submit"',
      '  animate a --> b : "Handoff"',
      '  animate g --> g : "Retry"',
      '}',
      'step "Static retry" {',
      '  static g --> g : "Static Retry"',
      '}',
    ].join('\n');
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const groupRect = layout.groups.g;
    expect(groupRect).toBeDefined();

    // Animated step with showLabels: true (still export) gets defined labelAt and Bezier self-loop.
    const animStep = resolveView(doc, layout, 0, { showLabels: true });
    const animLoop = animStep.edges.find((e) => e.from === 'g' && e.to === 'g');
    expect(animLoop).toBeDefined();
    expect(animLoop?.label).toBe('Retry');
    expect(animLoop?.labelAt).toBeDefined();
    expect(Number.isFinite(animLoop?.labelAt?.x)).toBe(true);
    expect(Number.isFinite(animLoop?.labelAt?.y)).toBe(true);
    expect(animLoop && 'p0' in animLoop.path).toBe(true);

    // Packet rides the group self-loop curve cleanly.
    const loopPacket = animStep.phases.flat().find((p) => p.from === 'g' && p.to === 'g');
    expect(loopPacket).toBeDefined();
    expect(loopPacket && 'p0' in loopPacket.path).toBe(true);

    // Overview with showLabels: true also labels the group self-loop.
    const overview = resolveView(doc, layout, null, { showLabels: true });
    const overviewLoop = overview.edges.find((e) => e.from === 'g' && e.to === 'g');
    expect(overviewLoop?.label).toBe('Retry');
    expect(overviewLoop?.labelAt).toBeDefined();

    // Static group self-loop gets labelAt even without showLabels.
    const staticStep = resolveView(doc, layout, 1);
    const staticLoop = staticStep.edges.find((e) => e.from === 'g' && e.to === 'g');
    expect(staticLoop?.label).toBe('Static Retry');
    expect(staticLoop?.labelAt).toBeDefined();
    expect(staticLoop && 'p0' in staticLoop.path).toBe(true);

    // Internal edge inside `g` routes cleanly as a polyline (not blocked by group loop clearance).
    const internal = animStep.edges.find((e) => e.from === 'a' && e.to === 'b');
    expect(internal && 'points' in internal.path).toBe(true);
  });
});

describe('orthogonal crossing gaps in buildScene', () => {
  const emptyView = (edges: ResolvedView['edges']): ResolvedView => ({
    title: '',
    stepIndex: null,
    nodes: [],
    groups: [],
    edges,
    phases: [],
    phaseDurations: [],
  });

  const makeEdge = (
    id: string,
    points: readonly { x: number; y: number }[],
    style: 'solid' | 'dashed' = 'solid',
    direction: 'forward' | 'bidirectional' = 'forward',
  ): ResolvedView['edges'][number] => ({
    id,
    from: id.split('->')[0] ?? 'a',
    to: id.split('->')[1] ?? 'b',
    path: { points },
    color: 'var(--dav-edge)',
    style,
    direction,
    active: false,
  });

  const railPathById = (scene: VElement, id: string): string => {
    const group = findAll(scene, (e) => e.attrs['data-id'] === id)[0];
    const path = group ? findAll(group, (e) => e.attrs.class === 'dav-rail')[0] : undefined;
    return String(path?.attrs.d ?? '');
  };

  it('keeps horizontal solid continuous and cuts a clean gap in crossing vertical solid', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 200 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 100 L 200 100');
    expect(railPathById(scene, 'v1->v2')).toBe('M 100 0 L 100 94 M 100 106 L 100 200');
  });

  it('always keeps solid continuous over dashed regardless of axis', () => {
    const scene = buildScene(
      emptyView([
        makeEdge(
          'hd1->hd2',
          [
            { x: 0, y: 100 },
            { x: 200, y: 100 },
          ],
          'dashed',
        ),
        makeEdge(
          'vs1->vs2',
          [
            { x: 100, y: 0 },
            { x: 100, y: 200 },
          ],
          'solid',
        ),
      ]),
    );
    expect(railPathById(scene, 'vs1->vs2')).toBe('M 100 0 L 100 200');
    expect(railPathById(scene, 'hd1->hd2')).toBe('M 0 100 L 94 100 M 106 100 L 200 100');
  });

  it('draws the rail of an arrowhead over a rail that crosses the head', () => {
    // The head points up to (100, 92); the level rail crosses 8 units behind its tip. Drawn across
    // the head, the level rail would read as the rail the arrow points into.
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 200 },
          { x: 100, y: 92 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'v1->v2')).toBe('M 100 200 L 100 92');
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 100 L 94 100 M 106 100 L 200 100');
  });

  it('merges nearby parallel crossings into one tunnel gap while separating wider crossings', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 80 },
          { x: 200, y: 80 },
        ]),
        makeEdge('h3->h4', [
          { x: 0, y: 94 },
          { x: 200, y: 94 },
        ]),
        makeEdge('h5->h6', [
          { x: 0, y: 150 },
          { x: 200, y: 150 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 220 },
        ]),
      ]),
    );
    // Crossings at y=80 ([74,86]) and y=94 ([88,100]) are only 2 px apart -> merge into [74,100].
    // Crossing at y=150 ([144,156]) leaves a clean 44 px solid stretch [100,144] before breaking.
    expect(railPathById(scene, 'v1->v2')).toBe(
      'M 100 0 L 100 74 M 100 100 L 100 144 M 100 156 L 100 220',
    );
  });

  // A solid rail cut by gaps a short way apart reads as a dashed one, which says another kind of
  // connection.
  it('cuts the gap in the rail that crosses where the piece between two gaps would be a dash', () => {
    const levels = [
      makeEdge('h1->h2', [
        { x: 0, y: 80 },
        { x: 200, y: 80 },
      ]),
      makeEdge('h5->h6', [
        { x: 0, y: 116 },
        { x: 200, y: 116 },
      ]),
    ];
    const scene = buildScene(
      emptyView([
        ...levels,
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 220 },
        ]),
      ]),
    );
    // gaps at y=80 and y=116 would leave 24 of rail between them: the upright rail keeps one gap, and
    // the second level rail passes under it instead
    expect(railPathById(scene, 'v1->v2')).toBe('M 100 0 L 100 110 M 100 122 L 100 220');
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 80 L 94 80 M 106 80 L 200 80');
    expect(railPathById(scene, 'h5->h6')).toBe('M 0 116 L 200 116');
    // not where the level rails are dotted: a solid rail passes over them, and a gap says nothing in dots
    const dotted = buildScene(
      emptyView([
        ...levels.map((e) => ({ ...e, style: 'dashed' as const })),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 220 },
        ]),
      ]),
    );
    expect(railPathById(dotted, 'v1->v2')).toBe('M 100 0 L 100 220');
  });

  it('shares the gaps out where two rails cross two others close together', () => {
    // Two upright rails 36 apart cross two level rails 36 apart: cut in the upright ones alone, or in the
    // level ones alone, each of two rails would carry two gaps with 24 between. Each of the four keeps one.
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 80 },
          { x: 240, y: 80 },
        ]),
        makeEdge('h5->h6', [
          { x: 0, y: 116 },
          { x: 240, y: 116 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 220 },
        ]),
        makeEdge('v3->v4', [
          { x: 136, y: 0 },
          { x: 136, y: 220 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 80 L 94 80 M 106 80 L 240 80');
    expect(railPathById(scene, 'h5->h6')).toBe('M 0 116 L 130 116 M 142 116 L 240 116');
    expect(railPathById(scene, 'v1->v2')).toBe('M 100 0 L 100 110 M 100 122 L 100 220');
    expect(railPathById(scene, 'v3->v4')).toBe('M 136 0 L 136 74 M 136 86 L 136 220');
  });

  it('keeps the gap where the rail that crosses would get a dash by it', () => {
    // Each level rail already passes under an arrowhead 36 beside the upright rail: with a second gap
    // there it would be the dashed one. The upright rail keeps its two gaps.
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 80 },
          { x: 240, y: 80 },
        ]),
        makeEdge('h5->h6', [
          { x: 0, y: 116 },
          { x: 240, y: 116 },
        ]),
        makeEdge('w1->w2', [
          { x: 136, y: 0 },
          { x: 136, y: 88 },
        ]),
        makeEdge('u1->u2', [
          { x: 136, y: 220 },
          { x: 136, y: 108 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 220 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 80 L 130 80 M 142 80 L 240 80');
    expect(railPathById(scene, 'h5->h6')).toBe('M 0 116 L 130 116 M 142 116 L 240 116');
    expect(railPathById(scene, 'v1->v2')).toBe(
      'M 100 0 L 100 74 M 100 86 L 100 110 M 100 122 L 100 220',
    );
  });

  it('never breaks T-junction endpoints or clips arrowhead stems near crossings', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        // T-junction ending directly on h1->h2 (not an interior crossing).
        makeEdge('t1->t2', [
          { x: 80, y: 0 },
          { x: 80, y: 100 },
        ]),
        // Crossing only 10 px before the arrowhead at y=110 (< 11 + 6 px clearance).
        makeEdge('a1->a2', [
          { x: 140, y: 0 },
          { x: 140, y: 110 },
        ]),
      ]),
    );
    expect(railPathById(scene, 't1->t2')).toBe('M 80 0 L 80 100');
    expect(railPathById(scene, 'a1->a2')).toBe('M 140 0 L 140 110');
  });

  it('breaks under-passing merged trunk chains cleanly without affecting corners or arrowheads', () => {
    const scene = buildScene(
      emptyView([
        // Two edges sharing a vertical trunk at x=100 from y=100..220 (merged trunk component).
        makeEdge('s1->hub', [
          { x: 40, y: 40 },
          { x: 100, y: 40 },
          { x: 100, y: 220 },
        ]),
        makeEdge('s2->hub', [
          { x: 160, y: 80 },
          { x: 100, y: 80 },
          { x: 100, y: 220 },
        ]),
        // Horizontal solid rail crossing the shared vertical trunk at y=150.
        makeEdge('x1->x2', [
          { x: 20, y: 150 },
          { x: 200, y: 150 },
        ]),
      ]),
    );
    const trunk = findAll(scene, (e) => String(e.attrs.class).includes('dav-edge-trunk'))[0];
    expect(trunk).toBeDefined();
    const trunkPaths = trunk ? findAll(trunk, (e) => e.attrs.class === 'dav-rail') : [];
    const gapped = trunkPaths.filter((p) => String(p.attrs.d).includes('L 100 144 M 100 156'));
    expect(gapped).toHaveLength(1);
    expect(railPathById(scene, 'x1->x2')).toBe('M 20 150 L 200 150');
  });

  it('protects interior merged-trunk branch attachment points from nearby crossing gaps and gap merges', () => {
    // `s2->hub` joins the vertical trunk at (100, 89) via Q (100, 80) (100, 89).
    const baseTrunk = [
      makeEdge('s1->hub', [
        { x: 40, y: 40 },
        { x: 100, y: 40 },
        { x: 100, y: 220 },
      ]),
      makeEdge('s2->hub', [
        { x: 160, y: 80 },
        { x: 100, y: 80 },
        { x: 100, y: 220 },
      ]),
    ];
    // Crossing at y=90 (gap [84, 96]) overlaps branch tangent y=89 -> must NOT sever it.
    const nearJoin = buildScene(
      emptyView([
        ...baseTrunk,
        makeEdge('x1->x2', [
          { x: 20, y: 90 },
          { x: 200, y: 90 },
        ]),
      ]),
    );
    const trunk1 = findAll(nearJoin, (e) => String(e.attrs.class).includes('dav-edge-trunk'))[0];
    const paths1 = trunk1 ? findAll(trunk1, (e) => e.attrs.class === 'dav-rail') : [];
    expect(paths1.some((p) => String(p.attrs.d).includes('M 100 96'))).toBe(false);

    // Crossings at y=78 ([72,84]) and y=96 ([90,102]) sit 6 px apart across y=89 -> must keep
    // solid stretch [84,90] intact instead of merging into [72,102] across the branch attachment.
    const straddleJoin = buildScene(
      emptyView([
        ...baseTrunk,
        makeEdge('u1->u2', [
          { x: 20, y: 78 },
          { x: 200, y: 78 },
        ]),
        makeEdge('d1->d2', [
          { x: 20, y: 96 },
          { x: 200, y: 96 },
        ]),
      ]),
    );
    const trunk2 = findAll(straddleJoin, (e) =>
      String(e.attrs.class).includes('dav-edge-trunk'),
    )[0];
    const paths2 = trunk2 ? findAll(trunk2, (e) => e.attrs.class === 'dav-rail') : [];
    expect(
      paths2.some((p) => String(p.attrs.d).includes('L 100 72 M 100 84 L 100 90 M 100 102')),
    ).toBe(true);
  });

  it('detects crossings along over-passing rounded corners (RAIL_GAP = 7 px from turn vertex)', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 100, y: 100 },
          { x: 100, y: 200 },
        ]),
        // 7 px left of turn vertex x=100, crossing the Q (91,100) (100,100) (100,109) arc.
        makeEdge('v1->v2', [
          { x: 93, y: 0 },
          { x: 93, y: 200 },
        ]),
      ]),
    );
    const vd = railPathById(scene, 'v1->v2');
    expect(vd.match(/\bM /g)?.length ?? 0).toBe(2);
  });

  it('keeps colored static rails continuous over neutral rails, and handles reversed segments & bidirectional marker-start clearance', () => {
    const coloredVert = {
      ...makeEdge('vc1->vc2', [
        { x: 100, y: 200 },
        { x: 100, y: 0 },
      ]),
      color: 'red',
    };
    const neutralHoriz = makeEdge('hn1->hn2', [
      { x: 200, y: 100 },
      { x: 0, y: 100 },
    ]);
    const scene1 = buildScene(emptyView([coloredVert, neutralHoriz]));
    expect(railPathById(scene1, 'vc1->vc2')).toBe('M 100 200 L 100 0');
    expect(railPathById(scene1, 'hn1->hn2')).toBe('M 200 100 L 106 100 M 94 100 L 0 100');

    // Bidirectional vertical rail starting at y=90 (marker-start at y=90) crossed at y=100
    // (only 10 px from marker-start < 11 + 6 px) must not clip its start arrowhead stem.
    const scene2 = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        makeEdge(
          'bi1->bi2',
          [
            { x: 100, y: 90 },
            { x: 100, y: 220 },
          ],
          'solid',
          'bidirectional',
        ),
      ]),
    );
    expect(railPathById(scene2, 'bi1->bi2')).toBe('M 100 90 L 100 220');
  });

  it('scopes cornerVias per component so a third component corner never suppresses an unrelated crossing gap', () => {
    const scene = buildScene(
      emptyView([
        // Two unrelated rails crossing cleanly at (100, 100).
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        makeEdge('v1->v2', [
          { x: 100, y: 0 },
          { x: 100, y: 200 },
        ]),
        // A third unrelated rail (distinct endpoints & style) whose rounded corner via sits at (100, 100).
        makeEdge(
          'c1->c2',
          [
            { x: 40, y: 100 },
            { x: 100, y: 100 },
            { x: 100, y: 40 },
          ],
          'dashed',
        ),
      ]),
    );
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 100 L 200 100');
    expect(railPathById(scene, 'v1->v2')).toBe('M 100 0 L 100 94 M 100 106 L 100 200');

    // Conversely, an internal 4-way corner vertex inside one merged trunk component is never broken.
    const sameCompScene = buildScene(
      emptyView([
        makeEdge('a->hub', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        makeEdge('b->hub', [
          { x: 100, y: 0 },
          { x: 100, y: 200 },
        ]),
        makeEdge('c->hub', [
          { x: 0, y: 100 },
          { x: 100, y: 100 },
          { x: 100, y: 200 },
        ]),
      ]),
    );
    const trunk = findAll(sameCompScene, (e) =>
      String(e.attrs.class).includes('dav-edge-trunk'),
    )[0];
    expect(trunk).toBeDefined();
    const trunkPaths = trunk ? findAll(trunk, (e) => e.attrs.class === 'dav-rail') : [];
    expect(trunkPaths.some((p) => String(p.attrs.d).includes('L 100 94 M 100 106'))).toBe(false);
  });

  // Two rails drawn alike that cross with no gap read as joined: a reader turns from one onto the other.
  it('cuts the gap in the other rail where the one that should pass under has its corner there', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        // turns down at (100, 87): its upright begins at y 96, and the level rail crosses it at 100
        makeEdge('v1->v2', [
          { x: 200, y: 87 },
          { x: 100, y: 87 },
          { x: 100, y: 200 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'v1->v2')).toBe('M 200 87 L 109 87 Q 100 87 100 96 L 100 200');
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 100 L 94 100 M 106 100 L 200 100');
  });

  it('cuts a level rail where it runs through the rounded corner of a rail drawn alike', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        // its corner runs from (109, 95) round to (100, 104): the level rail passes through it
        makeEdge('v1->v2', [
          { x: 200, y: 95 },
          { x: 100, y: 95 },
          { x: 100, y: 200 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'v1->v2')).toBe('M 200 95 L 109 95 Q 100 95 100 104 L 100 200');
    expect(railPathById(scene, 'h1->h2')).toMatch(
      /^M 0 100 L 94(\.\d+)? 100 M 106(\.\d+)? 100 L 200 100$/,
    );
  });

  it('cuts a rail where another drawn alike begins on it', () => {
    const scene = buildScene(
      emptyView([
        makeEdge('h1->h2', [
          { x: 0, y: 100 },
          { x: 200, y: 100 },
        ]),
        // leaves a node whose name ends at the level rail: its first unit lies on that rail
        makeEdge('p->q', [
          { x: 100, y: 101 },
          { x: 100, y: 200 },
        ]),
      ]),
    );
    expect(railPathById(scene, 'p->q')).toBe('M 100 101 L 100 200');
    expect(railPathById(scene, 'h1->h2')).toBe('M 0 100 L 94 100 M 106 100 L 200 100');
  });

  it('cuts a gap at the four-way junction of a trunk that would join a pair with no connection', () => {
    // b forks to x and y; a's rail to x runs level through the place where b's rail to x turns off:
    // drawn as one junction, it leads from a down to y
    const junction = [
      makeEdge('a->x', [
        { x: 0, y: 100 },
        { x: 200, y: 100 },
      ]),
      makeEdge('b->y', [
        { x: 100, y: 0 },
        { x: 100, y: 200 },
      ]),
      makeEdge('b->x', [
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 200, y: 100 },
      ]),
    ];
    const pathsOf = (scene: VElement): string[] => {
      const trunk = findAll(scene, (e) => String(e.attrs.class).includes('dav-edge-trunk'))[0];
      return trunk
        ? findAll(trunk, (e) => e.attrs.class === 'dav-rail').map((p) => String(p.attrs.d))
        : [];
    };
    const cut = pathsOf(buildScene(emptyView(junction)));
    // the upright passes under the level rail, below the place where b's rail to x turns off it
    expect(cut.some((d) => d.includes('L 100 94 M 100 106 L 100 200'))).toBe(true);
    expect(cut.some((d) => d.includes('Q 100 100 109 100'))).toBe(true);
    // with a --> y drawn too, every way through the junction is a connection: it stays whole
    const whole = pathsOf(
      buildScene(
        emptyView([
          ...junction,
          makeEdge('a->y', [
            { x: 0, y: 400 },
            { x: 200, y: 400 },
          ]),
        ]),
      ),
    );
    expect(whole.length).toBeGreaterThan(0);
    expect(whole.some((d) => d.includes('M 100 106'))).toBe(false);
  });

  it('keeps dashed resting rails unsplit and aligns dashed active flows via stroke-dashoffset', () => {
    const simpleDoc = parse(
      [
        'node a "A"',
        'node b "B"',
        'node c "C"',
        'step "Mixed" {',
        '  animate a --> b : "sync"',
        '  animate b ..> c : "async"',
        '}',
      ].join('\n'),
    ).document;
    const simpleScene = buildScene(resolveView(simpleDoc, computeLayout(simpleDoc), 0));
    const flows = findAll(simpleScene, (e) => e.attrs.class === 'dav-flow');
    const solidFlow = flows.find((e) => e.attrs['data-edge'] === 'a->b');
    const dashedFlow = flows.find((e) => e.attrs['data-edge'] === 'b->c');
    expect(solidFlow?.attrs['stroke-dasharray']).toBeUndefined();
    expect(dashedFlow?.attrs['stroke-dasharray']).toBe('1 9');
    // Unmerged dashed active flow matches its resting rail path exactly so dots align with no rail hiding.
    const dashedEdgeGroup = findAll(simpleScene, (e) => e.attrs['data-id'] === 'b->c')[0];
    const dashedRail = dashedEdgeGroup
      ? findAll(dashedEdgeGroup, (e) => e.attrs.class === 'dav-rail')[0]
      : undefined;
    expect(dashedRail?.attrs['data-edge']).toBeUndefined();
    expect(dashedFlow?.attrs.d).toBe(dashedRail?.attrs.d);

    // Merged dashed fan-in trunk where both edges are active: resting `.dav-rail` chains stay
    // identical to the inactive view, and each active edge's `.dav-flow` aligns via `stroke-dashoffset`.
    const inactiveFanIn = emptyView([
      makeEdge(
        'a->hub',
        [
          { x: 40, y: 40 },
          { x: 100, y: 40 },
          { x: 100, y: 220 },
        ],
        'dashed',
      ),
      makeEdge(
        'b->hub',
        [
          { x: 160, y: 80 },
          { x: 100, y: 80 },
          { x: 100, y: 220 },
        ],
        'dashed',
      ),
    ]);
    const activeFanIn = emptyView([
      {
        ...(inactiveFanIn.edges[0] as ResolvedView['edges'][number]),
        active: true,
        flowColor: 'blue',
      },
      {
        ...(inactiveFanIn.edges[1] as ResolvedView['edges'][number]),
        active: true,
        flowColor: 'green',
      },
    ]);
    const inactiveScene = buildScene(inactiveFanIn);
    const activeScene = buildScene(activeFanIn);
    const edgesOf = (sc: VElement) =>
      sc.children.find((ch) => typeof ch !== 'string' && ch.attrs.class === 'dav-layer-edges');
    // Resting `.dav-layer-edges` is byte-identical whether trunk edges are active or inactive.
    expect(edgesOf(activeScene)).toEqual(edgesOf(inactiveScene));

    const trunkFlows = findAll(activeScene, (e) => e.attrs.class === 'dav-flow');
    expect(trunkFlows.every((f) => f.attrs['stroke-dasharray'] === '1 9')).toBe(true);
    // `b->hub` joins the vertical trunk after `a->hub`'s horizontal + rounded corner + upper stem
    // (`51 + 14.609 + 40 = 105.609 px`), so its shared-trunk flow carries `stroke-dashoffset="5.6"`.
    const bFlows = trunkFlows.filter((f) => f.attrs['data-edge'] === 'b->hub');
    const bShared = bFlows.find((f) => String(f.attrs.d).includes('L 100 220'));
    expect(bShared?.attrs['stroke-dashoffset']).toBe(5.6);
    expect(bShared?.attrs['marker-end']).toBe('url(#dav-arrow)');
  });

  it('merges collinear straight intervals with original 0.15 px tolerance and > 0.05 px length filter', () => {
    expect(
      mergeStraightIntervals([
        [0, 10],
        [10.1, 10.12],
        [10.2, 20],
      ]),
    ).toEqual([[0, 20]]);
    expect(
      mergeStraightIntervals([
        [5, 5.1],
        [5.05, 5.1],
      ]),
    ).toEqual([[5, 5.1]]);
    expect(
      mergeStraightIntervals([
        [0, 91.02],
        [0, 91],
      ]),
    ).toEqual([[0, 91.02]]);
  });

  it('preserves unlit resting rails on merged dashed trunks in fixtures and keeps flows in view.edges order', () => {
    for (const [fixture, step] of [
      ['05-multi-region.dav', 1],
      ['06-cicd-feedback.dav', 0],
      ['08-iot-edge-cloud.dav', 2],
    ] as const) {
      const dsl = readFileSync(join(__dirname, 'fixtures', fixture), 'utf8');
      const doc = parse(dsl).document;
      const view = resolveView(doc, computeLayout(doc), step);
      const inactive = {
        ...view,
        edges: view.edges.map((e) => ({ ...e, active: false })),
      };
      const layer = (sc: VElement, cls: string) =>
        sc.children.find((ch) => typeof ch !== 'string' && ch.attrs.class === cls);
      expect(layer(buildScene(view), 'dav-layer-edges')).toEqual(
        layer(buildScene(inactive), 'dav-layer-edges'),
      );
    }

    // `.dav-flow` elements stay in `view.edges` order, placing dashed trunk flows at their
    // trunk's first edge rather than hoisting them before earlier active flows.
    const orderedScene = buildScene(
      emptyView([
        {
          ...makeEdge('s0->s1', [
            { x: 0, y: 20 },
            { x: 200, y: 20 },
          ]),
          active: true,
        },
        {
          ...makeEdge(
            't1->hub',
            [
              { x: 40, y: 80 },
              { x: 100, y: 80 },
              { x: 100, y: 220 },
            ],
            'dashed',
          ),
          active: true,
        },
        {
          ...makeEdge('s2->s3', [
            { x: 0, y: 260 },
            { x: 200, y: 260 },
          ]),
          active: true,
        },
        {
          ...makeEdge(
            't2->hub',
            [
              { x: 160, y: 120 },
              { x: 100, y: 120 },
              { x: 100, y: 220 },
            ],
            'dashed',
          ),
          active: true,
        },
        {
          ...makeEdge('s4->s5', [
            { x: 0, y: 300 },
            { x: 200, y: 300 },
          ]),
          active: true,
        },
      ]),
    );
    const flowIds = findAll(orderedScene, (e) => e.attrs.class === 'dav-flow').map((e) =>
      String(e.attrs['data-edge']),
    );
    const firstOf = (id: string) => flowIds.indexOf(id);
    expect(firstOf('s0->s1')).toBe(0);
    expect(firstOf('t1->hub')).toBeGreaterThan(firstOf('s0->s1'));
    expect(firstOf('t2->hub')).toBeGreaterThan(firstOf('s0->s1'));
    expect(firstOf('s2->s3')).toBeGreaterThan(firstOf('t1->hub'));
    expect(firstOf('s2->s3')).toBeGreaterThan(firstOf('t2->hub'));
    expect(firstOf('s4->s5')).toBeGreaterThan(firstOf('s2->s3'));
  });

  it('includes focused or animated empty-group endpoints inside stepFrame', () => {
    const dsl = [
      'node client "Client"',
      'group ext "External System" {}',
      'step "Call group" {',
      '  animate client --> ext : "Webhook"',
      '}',
    ].join('\n');
    const doc = parse(dsl).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, 0);
    const frame = stepFrame({ width: 960, height: 540 }, layout, view);
    const extRect = layout.groups.ext as Rect;
    expect(frame.rect.x + frame.rect.width).toBeGreaterThanOrEqual(extRect.x + extRect.width);
    expect(frame.rect.y + frame.rect.height).toBeGreaterThanOrEqual(extRect.y + extRect.height);
  });
});
