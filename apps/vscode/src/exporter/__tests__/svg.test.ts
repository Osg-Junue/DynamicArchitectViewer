import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { adoptLayout, computeLayout, type Layout, NODE_SIZE, pendingLayout } from '../../layout';
import { computeFlowLayout } from '../../layout/flow2d';
import { SAMPLE_TEMPLATES } from '../../samples';
import {
  calloutRect,
  computePacketCalloutBox,
  cornerShares,
  framePose,
  HOLD_MS,
  h,
  measureCalloutsWith,
  placesFrame,
  pointAt,
  resolveView,
  round,
  type Size,
  stepFrame,
  stillDiagramFrame,
  textWidth,
  visibleWorld,
  wholeDiagramFrame,
} from '../../scene';
import { badgeArea, edgeLabelArea } from '../../scene/areas';
import { railBox, railLength } from '../../scene/geometry';
import { exportSvg, paceForCamera, planCamera, schedule } from '../svg';
import { escapeHtml, toXml } from '../xml';

const CANVAS: Size = { width: 960, height: 540 };

const STEPPED = `title "Checkout"
node browser "Browser" [icon: browser]
node api "API" [icon: api]
node db "DB" [icon: database]
step "Order" {
  animate browser --> api : "POST"
  animate api --> db : "Insert"
}
step "Nothing moves" {
  state db [badge: "down", color: red]
}
`;

/**
 * A diagram of a test, held to the language as it is today: a line the parser rejects would be
 * left out, and the test would run on less than it says. A diagram without steps has the one error
 * of having none.
 */
function v2(dsl: string, expected: readonly string[] = []): string {
  expect(parse(dsl).diagnostics.map((d) => d.code)).toEqual(expected);
  return dsl;
}

function attrs(svg: string, tag: string): Array<Record<string, string>> {
  return [...svg.matchAll(new RegExp(`<${tag}\\s([^>]*?)/?>`, 'g'))].map((m) =>
    Object.fromEntries([...(m[1] ?? '').matchAll(/([\w:-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])),
  );
}

function sampleDsl(id: string): string {
  const sample = SAMPLE_TEMPLATES.find((s) => s.id === id);
  if (!sample) throw new Error(`no sample ${id}`);
  return sample.dsl;
}

describe('exportSvg', () => {
  it('writes its diagrams in the language as it is today', () => {
    v2(STEPPED);
  });

  it('measures callouts by the estimate, whatever a player in the same page measures them by', () => {
    const dsl = SAMPLE_TEMPLATES[0]?.dsl ?? '';
    const estimated = exportSvg(dsl);
    // As the playground's player does with the browser's fonts.
    measureCalloutsWith((text, size) => [...text].length * 0.3 * size);
    try {
      expect(exportSvg(dsl)).toBe(estimated);
    } finally {
      measureCalloutsWith(null);
    }
  });

  it('takes a packet round the corner of its rail instead of cutting across it', () => {
    // a sends to three nodes: the first line runs straight, and the second turns a corner.
    const dsl =
      'node a\nnode b\nnode c\nnode d\nstep "One" {\n  animate a --> b\n  animate a --> c\n}\nstep "Two" {\n  animate a --> d\n}\n';
    const doc = parse(dsl).document;
    const packet = resolveView(doc, computeLayout(doc), 0).phases[1]?.[0];
    if (!packet) throw new Error('missing packet');
    const corners = cornerShares(packet.path);
    expect(corners.length).toBeGreaterThan(0);
    const svg = exportSvg(dsl);
    const recorded = (attrs(svg, 'animateTransform')[1]?.values ?? '')
      .split(';')
      .map((value) => value.split(',').map(Number));
    // The packet's recorded positions include the start, the middle and the end of each corner.
    // They are written to a tenth, and the middle of a corner can lie just between two tenths.
    for (const share of corners) {
      const { x, y } = pointAt(packet.path, share);
      const near = recorded.some(([px = 0, py = 0]) => Math.hypot(px - x, py - y) < 0.15);
      expect(near, `${round(x)},${round(y)}`).toBe(true);
    }
  });

  it('draws a still picture of the whole diagram without steps', () => {
    const svg = exportSvg(v2('title "Plain"\nnode a\nnode b', ['missing-step']));

    expect(svg).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<svg xmlns=/);
    expect(svg).toContain('<title>Plain</title>');
    expect(svg).not.toContain('<animate');
  });

  it('draws a still picture when asked, even with steps', () => {
    expect(exportSvg(STEPPED, { animate: false })).not.toContain('<animate');
  });

  it('runs no script and requests nothing', () => {
    for (const sample of SAMPLE_TEMPLATES) {
      const svg = exportSvg(sample.dsl);
      expect(svg).not.toMatch(/<script|<foreignObject|\shref="(?!#)|url\((?!#)|@import/i);
    }
  }, 25_000);

  it('escapes user text', () => {
    const svg = exportSvg(
      v2(
        'title "<script>alert(1)</script>"\nnode a "a & <c>"\nstep "</svg>" {\n  state a [badge: "x"]\n}',
      ),
    );

    expect(svg).not.toContain('<script>');
    expect(svg).toContain('&lt;/svg&gt;');
    expect(svg).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(svg).toContain('a &amp; &lt;c&gt;');
  });

  it('loops over every step, each one its phases plus a hold', () => {
    const { document } = parse(STEPPED);
    const layout = computeLayout(document);
    const { steps, total } = schedule(document, layout);

    const [order, idle] = steps;
    const phases = order?.view.phaseDurations ?? [];
    expect(phases).toHaveLength(2);
    expect(order?.end).toBe(phases.reduce((sum, ms) => sum + ms, 0) + HOLD_MS);
    // The last phase stays on screen through the hold, as in the preview.
    expect(order?.phases[1]?.end).toBe(order?.end);
    expect(idle?.end).toBe(total);
    expect(total).toBe((order?.end ?? 0) + HOLD_MS);

    const durations = new Set(
      [
        ...attrs(exportSvg(STEPPED), 'animate'),
        ...attrs(exportSvg(STEPPED), 'animateTransform'),
      ].map((a) => a.dur),
    );
    expect([...durations]).toEqual([`${total}ms`]);
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id]))('writes consistent SMIL timing for %s', (id) => {
    const svg = exportSvg(sampleDsl(id));
    const animations = [...attrs(svg, 'animate'), ...attrs(svg, 'animateTransform')];
    expect(animations.length).toBeGreaterThan(0);
    for (const a of animations) {
      const values = (a.values ?? '').split(';');
      const times = (a.keyTimes ?? '').split(';').map(Number);
      expect(times).toHaveLength(values.length);
      expect(times[0]).toBe(0);
      // Only interpolated values must reach the end; a discrete one holds its last value.
      if (a.calcMode !== 'discrete') expect(times[times.length - 1]).toBe(1);
      expect(times[times.length - 1]).toBeLessThanOrEqual(1);
      for (let i = 1; i < times.length; i++) {
        expect(times[i]).toBeGreaterThanOrEqual(times[i - 1] ?? 0);
      }
      if (a.calcMode === 'spline') {
        expect((a.keySplines ?? '').split(';')).toHaveLength(values.length - 1);
      }
      if (a.calcMode === 'discrete' && a.attributeName === 'display') {
        expect(values.every((v) => v === 'inline' || v === 'none')).toBe(true);
      }
      if (a.calcMode === 'discrete' && a.attributeName === 'opacity') {
        // Dimmed in some steps and not in others: the value of `.dav-dimmed`, or none.
        expect(values.every((v) => v === '1' || v === '0.38')).toBe(true);
      }
      expect(
        ['display', 'opacity'].includes(a.attributeName ?? '') || a.calcMode !== 'discrete',
      ).toBe(true);
    }
  });

  it('shows the first moment to viewers that do not run SMIL', () => {
    const svg = exportSvg(STEPPED);
    // The first step's header is visible from the start, the second one's is not.
    const headers = [
      ...svg.matchAll(/<g( display="none")?><text[^>]*class="dav-mono"[^>]*>(Step \d)/g),
    ];
    expect(headers.map((m) => [m[2], m[1] === undefined])).toEqual([
      ['Step 1', true],
      ['Step 2', false],
    ]);
  });

  it('labels steps in the chosen language', () => {
    expect(exportSvg(STEPPED, { locale: 'ja' })).toContain('ステップ 1 / 2');
  });

  it('accepts an already-parsed document without re-parsing', () => {
    const { document } = parse(STEPPED);
    expect(exportSvg(document)).toBe(exportSvg(STEPPED));
  });

  it('links <desc> via aria-describedby only when a description is present', () => {
    const animated = exportSvg(STEPPED);
    expect(animated).toContain('aria-describedby="dav-desc"');
    expect(animated).toContain('<desc id="dav-desc">1. Order\n2. Nothing moves</desc>');

    const still = exportSvg(STEPPED, { animate: false });
    expect(still).not.toContain('aria-describedby');
    expect(still).not.toContain('<desc');
  });

  it('inlines only compacted scene styles scoped to .dav-svg', () => {
    const plain = v2('title "Plain"\nnode a\nnode b\nstep "s" {\n  static a --> b\n}\n');
    const svg = exportSvg(plain, { animate: false });
    const style = /<style>([\s\S]*?)<\/style>/.exec(svg)?.[1] ?? '';

    expect(style).toContain('.dav-svg{');
    expect(style).not.toMatch(/:root\b|(^|\})svg\{|\/\*|\n/);
    expect(style).not.toMatch(/\.dav-(app|topbar|btn|playback-bar|dock|timeline|zone-hud)\b/);
    expect(Buffer.byteLength(style, 'utf8')).toBeLessThan(2500);
  });

  it('paints translucent zones and minimap areas with fill-opacity rather than color-mix', () => {
    const svg = exportSvg(sampleDsl('enterprise-zero-trust-10anim'));

    expect(svg).not.toContain('fill="color-mix(');
    expect(svg).toContain('fill-opacity="0.55"');
    expect(svg).toMatch(/fill-opacity="0\.(12|06)"/);
  });

  it('paints an opaque background backdrop behind nested zones so parent tints do not bleed through', () => {
    const svg = exportSvg(
      v2(`group outer "Outer" [color: orange] {
  group inner "Inner" [color: green] {
    node a "A"
  }
}
step "S" {
  focus a
}
`),
      { animate: false },
    );

    const outer = /<g class="dav-group" data-id="outer">([\s\S]*?)<\/g>/.exec(svg)?.[1] ?? '';
    const inner = /<g class="dav-group" data-id="inner">([\s\S]*?)<\/g>/.exec(svg)?.[1] ?? '';
    expect(outer).not.toContain('class="dav-group-bg"');
    expect(outer).toContain('fill-opacity="0.12"');
    expect(inner).toContain('fill="var(--dav-bg)" stroke="none" class="dav-group-bg"');
    expect(inner).toContain('fill-opacity="0.12"');
  });

  it('includes nested groups in the animated SVG minimap over a panel backdrop', () => {
    const svg = exportSvg(
      v2(`group outer "Outer" [color: orange] {
  group active "Active Sub" [color: green] {
    node a "A"
    node b "B"
  }
  group quiet "Quiet Sub" [color: purple] {
    node c "C"
    node d "D"
  }
}
group far "Far" [color: blue] {
  node e "E"
  node f "F"
  node g "G"
}
step "One" {
  animate a --> b : "Go"
}
step "Two" {
  animate e --> f : "Next"
  animate f --> g : "End"
}
`),
    );

    expect(svg).toContain('class="dav-minimap-view"');
    // The active nested zone is drawn with a panel backdrop and hairline outline; the never-lit nested zone is omitted.
    expect(svg).toContain('fill="var(--dav-panel)"');
    expect(svg).toContain(
      'fill="var(--dav-c-green)" fill-opacity="0.55" stroke="var(--dav-c-green)"',
    );
    expect(svg).not.toContain('fill="var(--dav-c-purple)" fill-opacity="0.55"');
  });

  it('fills a phase-free step ruler bar immediately without a width animation', () => {
    const svg = exportSvg(v2('node a\nstep "Idle" {\n  state a [badge: "ok"]\n}\n'));

    expect(svg).toContain('width="960" height="3" fill="var(--dav-accent)"');
    expect(svg).not.toContain('attributeName="width"');
  });

  it('frames Step 1 from t=0 on both the canvas and the minimap', () => {
    const svg = exportSvg(sampleDsl('enterprise-zero-trust-10anim'));
    const canvasSvg = attrs(svg, 'svg').find((a) => a.preserveAspectRatio === 'xMidYMid meet');
    const viewBoxAnim = attrs(svg, 'animate').find((a) => a.attributeName === 'viewBox');
    const minimapRect = attrs(svg, 'rect').find((a) => a.class === 'dav-minimap-view');

    expect(canvasSvg?.viewBox).toBeDefined();
    const keyframes = (viewBoxAnim?.values ?? '').split(';');
    // Camera starts already on Step 1 and holds it until the next camera event (no t=0 fly-in).
    expect(keyframes[0]).toBe(canvasSvg?.viewBox);
    expect(keyframes[1]).toBe(canvasSvg?.viewBox);
    expect(keyframes[keyframes.length - 1]).not.toBe(canvasSvg?.viewBox);

    expect(`${minimapRect?.x} ${minimapRect?.y} ${minimapRect?.width} ${minimapRect?.height}`).toBe(
      canvasSvg?.viewBox,
    );
  });

  it('leaves each zone name where its zone has it, however the camera moves', () => {
    // Eight nodes in a chain: a zone wider than the canvas, each end of it framed by one step.
    const wideZone = v2(
      [
        'group g "Wide Zone" {',
        '  group inner "Inner Zone" {',
        ...Array.from({ length: 8 }, (_, i) => `    node n${i} "Node ${i}"`),
        '  }',
        '}',
        'step "Right end" {',
        '  focus n7',
        '}',
        'step "Left end" {',
        '  focus n0',
        '}',
        'step "Chain" {',
        ...Array.from({ length: 7 }, (_, i) => `  static n${i} --> n${i + 1}`),
        '}',
      ].join('\n'),
    );
    const { document } = parse(wideZone);
    const zone = computeLayout(document).groups.g;
    expect(zone && zone.width > 2 * zone.height && zone.width > CANVAS.width).toBe(true);

    const svg = exportSvg(wideZone);
    // The camera does move between the two steps.
    expect(attrs(svg, 'animate').some((a) => a.attributeName === 'viewBox')).toBe(true);
    // Each step draws both names, at the same place: the file writes each once.
    const labels = attrs(svg, 'text').filter((a) => a.class === 'dav-group-label');
    expect(labels).toHaveLength(2);
    expect(new Set(labels.map((a) => `${a.x},${a.y}`)).size).toBe(2);
    expect(svg).not.toMatch(/class="dav-group-label"[^>]*>[^<]*<animate/);
  });

  it('omits coordinate animations when every step shares the same zoomed-in camera pose', () => {
    // Both steps frame n0 alone, in a diagram that the eight nodes of z2 make far taller: the
    // camera stands close on n0 in both, and the minimap shows where.
    const staticZoom = v2(
      [
        'group z1 "Zone 1" { node n0 "N0" }',
        'group z2 "Zone 2" {',
        ...Array.from({ length: 8 }, (_, i) => `  node m${i} "M${i}"`),
        '}',
        'step "S1" { focus n0 }',
        'step "S2" {',
        '  focus n0',
        '  state n0 [badge: "2"]',
        '}',
      ].join('\n'),
    );
    const { document } = parse(staticZoom);
    const layout = computeLayout(document);
    const [first, second] = [0, 1].map((step) =>
      framePose(CANVAS, stepFrame(CANVAS, layout, resolveView(document, layout, step))),
    );
    expect(second).toEqual(first);
    const whole = framePose(CANVAS, wholeDiagramFrame(layout, resolveView(document, layout, null)));
    expect(first?.zoom).toBeGreaterThan(2 * whole.zoom);

    const svg = exportSvg(staticZoom);
    expect(svg).toContain('class="dav-minimap-view"');
    const animatedAttrs = attrs(svg, 'animate').map((a) => a.attributeName);
    expect(animatedAttrs.every((name) => name === 'display')).toBe(true);
  });

  it('draws no minimap where the camera leaves out only badges and labels at the rim', () => {
    const rim = [
      'title "Labels and badges at the rim"',
      'node user "User" [icon: user, badge: "EXTERNAL CALLER"]',
      'group z_app "App" [icon: cloud, color: green] {',
      '  node api "API" [icon: api]',
      '  node svc "Service" [icon: container]',
      '  node store "Store" [icon: database, badge: "PRIMARY WRITER"]',
      '}',
      'node sink "Audit sink" [icon: storage, badge: "WORM RETENTION 7Y"]',
      'step "Run" {',
      '  animate user --> api : "call"',
      '  animate api --> svc : "dispatch"',
      '  animate svc --> svc : "retry"',
      '  animate svc --> store : "write"',
      '  animate store --> sink : "audit"',
      '  static sink --> sink : "compact nightly, keep seven years of records"',
      '  static user --> user : "re-authenticate every fifteen minutes"',
      '}',
    ].join('\n');
    const { document } = parse(rim);
    const layout = computeLayout(document);
    const view = resolveView(document, layout, 0);
    // The labels of the loops reach past the room kept around the nodes and the zone.
    expect(wholeDiagramFrame(layout, view).rect.width).toBeGreaterThan(
      placesFrame(layout, view).rect.width,
    );
    expect(exportSvg(rim)).not.toContain('class="dav-minimap-view"');
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id]))(
    'matches root height attribute to viewBox height for %s',
    (id) => {
      const svg = exportSvg(sampleDsl(id));
      const root = attrs(svg, 'svg')[0];
      expect(root?.width).toBe('960');
      expect(root?.height).toMatch(/^\d+$/);
      expect(root?.viewBox).toBe(`0 0 960 ${root?.height}`);
    },
  );
});

describe("exportSvg with camera: 'whole'", () => {
  const rootOf = (svg: string) => attrs(svg, 'svg')[0];
  const canvasOf = (svg: string) =>
    attrs(svg, 'svg').find((a) => a.preserveAspectRatio === 'xMidYMid meet');

  it('keeps the camera still while the flows play', () => {
    const svg = exportSvg(STEPPED, { camera: 'whole' });

    expect(svg).toContain('<animate');
    expect(attrs(svg, 'animate').map((a) => a.attributeName)).not.toContain('viewBox');
    expect(svg).not.toContain('class="dav-minimap-view"');
  });

  it.each(SAMPLE_TEMPLATES.map((s) => [s.id]))(
    'frames every node, group and packet callout for %s',
    (id) => {
      const dsl = sampleDsl(id);
      const { document } = parse(dsl);
      const layout = computeLayout(document);
      const { steps } = schedule(document, layout);
      const [vx = 0, vy = 0, vw = 0, vh = 0] = (
        canvasOf(exportSvg(dsl, { camera: 'whole' }))?.viewBox ?? ''
      )
        .split(' ')
        .map(Number);

      for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
        expect(r.x).toBeGreaterThanOrEqual(vx);
        expect(r.y).toBeGreaterThanOrEqual(vy);
        expect(r.x + r.width).toBeLessThanOrEqual(vx + vw);
        expect(r.y + r.height).toBeLessThanOrEqual(vy + vh);
      }

      const callouts = steps
        .flatMap((step) => step.view.phases.flat())
        .flatMap((packet) => computePacketCalloutBox(packet) ?? [])
        .map(calloutRect);
      expect(callouts.length).toBeGreaterThan(0);
      for (const r of callouts) {
        expect(r.x).toBeGreaterThanOrEqual(vx);
        expect(r.y).toBeGreaterThanOrEqual(vy);
        expect(r.x + r.width).toBeLessThanOrEqual(vx + vw);
        expect(r.y + r.height).toBeLessThanOrEqual(vy + vh);
      }
    },
  );

  it.each([
    ['event-driven-async', 2],
    ['lan-office-network', 2],
    ['lan-office-network', 4],
  ] as const)('keeps unshifted top-edge callouts inside viewBox for %s step %i', (id, step) => {
    const dsl = sampleDsl(id);
    const { document } = parse(dsl);
    const layout = computeLayout(document);
    const { steps } = schedule(document, layout, step);
    const [vx = 0, vy = 0, vw = 0, vh = 0] = (
      canvasOf(exportSvg(dsl, { step, camera: 'whole' }))?.viewBox ?? ''
    )
      .split(' ')
      .map(Number);

    const callouts = steps
      .flatMap((s) => s.view.phases.flat())
      .flatMap((packet) => computePacketCalloutBox(packet) ?? [])
      .map(calloutRect);
    expect(callouts.length).toBeGreaterThan(0);
    for (const r of callouts) {
      expect(r.x).toBeGreaterThanOrEqual(vx);
      expect(r.y).toBeGreaterThanOrEqual(vy);
      expect(r.x + r.width).toBeLessThanOrEqual(vx + vw);
      expect(r.y + r.height).toBeLessThanOrEqual(vy + vh);
    }
  });

  it('fits every node of a >6400px wide diagram without clamping zoom or showing a minimap', () => {
    // The camera is what is tested here, so the places are set by hand: 80 nodes in one row in their
    // zone, 11,800 wide, and the branch under the first. Where the layout puts such a line is no
    // matter of this test: it drew it as a staircase wider than 6400 once, and folds it to half of
    // that now.
    const veryWide = [
      'group z "Zone" {',
      ...Array.from({ length: 80 }, (_, i) => `  node n${i} "Node ${i}"`),
      '  node b "Branch"',
      '}',
      'step "Traverse" {',
      '  animate n0 --> n1 : "Hop"',
      ...Array.from({ length: 78 }, (_, i) => `  static n${i + 1} --> n${i + 2}`),
      '  static n0 --> b',
      '}',
    ].join('\n');

    const { document } = parse(veryWide);
    const pending = pendingLayout(document);
    if (!pending) throw new Error('the layout of the diagram is known already');
    const pitch = 148;
    const row: Layout = { nodes: {}, groups: {} };
    for (let i = 0; i < 80; i++) row.nodes[`n${i}`] = { x: 56 + i * pitch, y: 74, ...NODE_SIZE };
    row.nodes.b = { x: 56, y: 236, ...NODE_SIZE };
    row.groups.z = { x: 40, y: 40, width: 79 * pitch + NODE_SIZE.width + 32, height: 330 };
    adoptLayout(pending.key, row);
    try {
      const layout = computeLayout(document);
      const { steps } = schedule(document, layout);
      const first = steps[0];
      if (!first) throw new Error('no step');
      expect(wholeDiagramFrame(layout, first.view).rect.width).toBeGreaterThan(6400);

      for (const svg of [
        exportSvg(veryWide, { camera: 'whole' }),
        exportSvg(veryWide, { step: 0, animate: false }),
      ]) {
        expect(svg).not.toContain('class="dav-minimap-view"');
        const [vx = 0, vy = 0, vw = 0, vh = 0] = (canvasOf(svg)?.viewBox ?? '')
          .split(' ')
          .map(Number);
        for (const r of [...Object.values(layout.nodes), ...Object.values(layout.groups)]) {
          expect(r.x).toBeGreaterThanOrEqual(vx);
          expect(r.y).toBeGreaterThanOrEqual(vy);
          expect(r.x + r.width).toBeLessThanOrEqual(vx + vw);
          expect(r.y + r.height).toBeLessThanOrEqual(vy + vh);
        }
      }
    } finally {
      adoptLayout('', undefined);
    }
  });

  it('sizes the canvas to the diagram instead of a fixed 960 × 540', () => {
    const flat = exportSvg(STEPPED, { camera: 'whole' });
    const follow = exportSvg(STEPPED);

    expect(canvasOf(flat)?.width).toBe('960');
    expect(Number(canvasOf(flat)?.height)).toBeLessThan(540);
    expect(canvasOf(follow)?.height).toBe('540');
    expect(rootOf(flat)?.viewBox).toBe(`0 0 960 ${rootOf(flat)?.height}`);
  });

  it('keeps a very tall diagram within a readable height', () => {
    const tall = v2(
      [
        ...Array.from({ length: 30 }, (_, i) => `node n${i}`),
        'step "Go" {',
        '  state n0 [badge: "x"]',
        '}',
      ].join('\n'),
    );

    expect(Number(canvasOf(exportSvg(tall, { camera: 'whole' }))?.height)).toBeLessThanOrEqual(
      1200,
    );
  });
});

describe('exportSvg with step', () => {
  const rootOf = (svg: string) => attrs(svg, 'svg')[0];
  const canvasOf = (svg: string) =>
    attrs(svg, 'svg').find((a) => a.preserveAspectRatio === 'xMidYMid meet');

  it('plays only that step, under its number in the diagram', () => {
    const { document } = parse(STEPPED);
    const layout = computeLayout(document);
    const only = schedule(document, layout, 0);
    const svg = exportSvg(STEPPED, { step: 0 });
    const transforms = attrs(svg, 'animateTransform');

    expect(only.steps.map((s) => s.index)).toEqual([0]);
    expect(only.total).toBe(schedule(document, layout).steps[0]?.end);
    expect(svg).toContain('Step 1 / 2');
    expect(svg).not.toContain('Step 2 / 2');
    expect(svg).toContain('<desc id="dav-desc">1. Order</desc>');
    expect(transforms.length).toBeGreaterThan(0);
    expect(new Set([...attrs(svg, 'animate'), ...transforms].map((a) => a.dur))).toEqual(
      new Set([`${only.total}ms`]),
    );
  });

  it('combines single-step playback with camera: whole', () => {
    const dsl = sampleDsl('dynamic-architect-viewer');
    const followOne = exportSvg(dsl, { step: 0 });
    const wholeOne = exportSvg(dsl, { step: 0, camera: 'whole' });
    const stillOne = exportSvg(dsl, { step: 0, animate: false });

    expect(followOne).toContain('class="dav-minimap-view"');
    expect(wholeOne).toContain('Step 1 / ');
    expect(wholeOne).not.toContain('Step 2 / ');
    expect(wholeOne).not.toMatch(/font-size="10.5"/);
    expect(wholeOne).toContain('<animateTransform');
    expect(attrs(wholeOne, 'animate').map((a) => a.attributeName)).not.toContain('viewBox');
    expect(wholeOne).not.toContain('class="dav-minimap-view"');
    // Still step SVG draws no callouts and frames tightly without callout headroom, while
    // animated camera: 'whole' keeps room for packet callouts.
    expect(Number(canvasOf(stillOne)?.height)).toBeLessThan(Number(canvasOf(wholeOne)?.height));
  });

  it('leaves out the step ruler', () => {
    const one = exportSvg(STEPPED, { step: 0 });
    // The ruler numbers every step from 01.
    expect(exportSvg(STEPPED)).toMatch(/class="dav-mono" font-size="10.5"[^>]*>01</);
    expect(one).not.toMatch(/font-size="10.5"/);
  });

  it('fits the zone strip of a phase with many moves to the canvas, the count of the rest included', () => {
    const zones = [
      'Order intake and validation services',
      'Payment authorization and settlement',
      'Inventory reservation and fulfilment',
      'Customer notification and messaging',
      'Fraud screening and risk evaluation',
      'Analytics ingestion and warehousing',
      'Shipping label and carrier booking',
      'Loyalty points and rewards ledger',
    ];
    const dsl = [
      'title "Strip"',
      ...zones.map((name, i) => `group z${i + 1} "${name}" { node a${i + 1} "A${i + 1}" }`),
      'step "All at once" {',
      '  animate a1 --> a2',
      '  animate a3 --> a4 [parallel: true]',
      '  animate a5 --> a6 [parallel: true]',
      '  animate a7 --> a8 [parallel: true]',
      '}',
    ].join('\n');
    const texts = [
      ...exportSvg(dsl).matchAll(
        /<text x="([\d.]+)" y="\d+"(?: text-anchor="(start|end)")? font-size="14"( font-weight="600")? fill="[^"]*">(<tspan[^>]*>● <\/tspan>)?([^<]*)<\/text>/g,
      ),
    ].map(([, x, anchor, bold, dot, text]) => {
      const width = textWidth(`${dot ? '● ' : ''}${text}`, 14, bold ? 'bold' : 'normal');
      const at = Number(x);
      return {
        text,
        left: anchor === 'end' ? at - width : at,
        right: anchor === 'end' ? at : at + width,
      };
    });

    // Three moves of two names each, and the fourth counted.
    expect(texts.map((t) => (t.text ?? '').slice(0, 5))).toEqual([
      'Order',
      'Payme',
      'Inven',
      'Custo',
      'Fraud',
      'Analy',
      '+1',
    ]);
    const left = Math.min(...texts.map((t) => t.left));
    const right = Math.max(...texts.map((t) => t.right));
    expect(right).toBeLessThanOrEqual(960 - 16);
    expect(Math.abs(left + right - 960)).toBeLessThan(1);
  });

  it('omits the 36px zone strip when a step only animates between ungrouped nodes', () => {
    const partialZone = v2(
      [
        'node client "Client"',
        'node edge "Edge"',
        'group backend "Backend" {',
        '  node db "DB"',
        '  node replica "Replica"',
        '  node archive "Archive"',
        '}',
        'step "Outside" {',
        '  animate client --> edge : "Ping"',
        '}',
        'step "Into zone" {',
        '  animate edge --> db : "Query"',
        '}',
        // long enough for the camera that follows to show only a part of it, with the small map
        'step "Later" {',
        '  static db --> replica',
        '  static replica --> archive',
        '}',
      ].join('\n'),
    );

    const outsideFollow = exportSvg(partialZone, { step: 0 });
    const intoZoneFollow = exportSvg(partialZone, { step: 1 });
    const outside = exportSvg(partialZone, { step: 0, camera: 'whole' });
    const intoZone = exportSvg(partialZone, { step: 1, camera: 'whole' });

    expect(outsideFollow).not.toContain('● </tspan>');
    expect(outside).not.toContain('● </tspan>');
    expect(intoZoneFollow).toContain('● </tspan>');
    expect(intoZone).toContain('● </tspan>');
    expect(Number(canvasOf(intoZoneFollow)?.y) - Number(canvasOf(outsideFollow)?.y)).toBe(36);
    expect(Number(canvasOf(intoZone)?.y) - Number(canvasOf(outside)?.y)).toBe(36);
  });

  it('draws a still step with its state and every flow lit, and nothing animated', () => {
    const order = exportSvg(STEPPED, { step: 0, animate: false });
    const failed = exportSvg(STEPPED, { step: 1, animate: false });

    expect(order).not.toContain('<animate');
    expect(order).toContain('Step 1 / 2');
    expect(attrs(order, 'path').filter((a) => a.class === 'dav-flow')).toHaveLength(2);
    // State carries over from earlier steps, as in the preview.
    expect(failed).toContain('>down</text>');
    expect(attrs(failed, 'path').filter((a) => a.class === 'dav-flow')).toHaveLength(0);
  });

  it('draws the still-step header divider at head.height + 0.5 after the header background', () => {
    const still = exportSvg(STEPPED, { step: 0, animate: false });
    const wholeAnim = exportSvg(STEPPED, { step: 0, camera: 'whole' });
    const canvas = canvasOf(still);
    const headHeight = Number(canvas?.y) - 1;
    const divider = `<path d="M 0 ${headHeight + 0.5} H 960" stroke="var(--dav-border)"/>`;

    expect(still).toContain(
      `<g><rect x="0" y="0" width="960" height="${headHeight}" fill="var(--dav-bg)"/>`,
    );
    expect(still).toContain(divider);
    expect(still).not.toContain(`<path d="M 0 ${headHeight} H 960"`);
    expect(still.indexOf(divider)).toBeGreaterThan(still.indexOf('Step 1 / 2'));
    expect(rootOf(still)?.height).toBe(String(headHeight + 1 + Number(canvas?.height)));
    expect(Number(rootOf(still)?.height)).toBeLessThan(Number(rootOf(wholeAnim)?.height));
  });

  it('frames step still SVGs tightly without callout headroom and never clips outer --labels text', () => {
    // examples/03 step 1 previously reserved ~48% empty canvas above the diagram for undrawn callouts.
    const ex03 = readFileSync(
      join(__dirname, '../../../../../examples/03-event-driven-async.dav'),
      'utf8',
    );
    const { document: ex03Doc } = parse(ex03);
    const ex03Layout = computeLayout(ex03Doc);
    const ex03View = resolveView(ex03Doc, ex03Layout, 0);
    const ex03Still = exportSvg(ex03, { step: 0, animate: false });
    const ex03WholeAnim = exportSvg(ex03, { step: 0, camera: 'whole' });
    const stillCanvas = canvasOf(ex03Still);
    const wholeCanvasEl = canvasOf(ex03WholeAnim);
    expect(Number(stillCanvas?.height)).toBeLessThan(Number(wholeCanvasEl?.height) - 80);

    const tightRect = stillDiagramFrame(ex03Layout, ex03View).rect;
    const [, stillVy = 0, , stillVh = 0] = (stillCanvas?.viewBox ?? '').split(' ').map(Number);
    const topDrawnY = Math.min(
      ...Object.values(ex03Layout.nodes).map((r) => r.y),
      ...Object.values(ex03Layout.groups).map((r) => r.y),
      ...ex03View.nodes.flatMap(badgeArea).map((r) => r.y),
      ...ex03View.edges.map((e) => railBox(e.path).y),
    );
    // Top margin above drawn content is just SCENE_PADDING (48) plus aspect-ratio centering, never
    // BUBBLE_HEADROOM + callout card height.
    expect(topDrawnY - stillVy).toBeLessThan(85);
    expect(stillVy).toBeLessThanOrEqual(tightRect.y + 0.1);
    expect(stillVy + stillVh).toBeGreaterThanOrEqual(tightRect.y + tightRect.height - 0.1);

    // A step with a long outer edge label (--labels) must keep every drawn element inside viewBox.
    const outerLabelDsl = [
      'title "Outer label framing"',
      'node a "Alpha"',
      'node b "Beta"',
      'node c "Gamma"',
      'step "Wrap around" {',
      '  animate a --> c : "Very Long Outer Bypass Edge Label Text"',
      '  animate a --> b : "Direct"',
      '  animate b --> c : "Next"',
      '}',
    ].join('\n');
    for (const dsl of [outerLabelDsl, ex03, sampleDsl('enterprise-zero-trust-10anim')]) {
      const { document } = parse(dsl);
      const layout = computeLayout(document);
      for (let s = 0; s < document.steps.length; s++) {
        for (const labels of [false, true]) {
          const view = resolveView(document, layout, s, labels ? { showLabels: true } : undefined);
          const svg = exportSvg(document, { step: s, animate: false, labels });
          const [vx = 0, vy = 0, vw = 0, vh = 0] = (canvasOf(svg)?.viewBox ?? '')
            .split(' ')
            .map(Number);
          const drawn = [
            ...Object.values(layout.nodes),
            ...Object.values(layout.groups),
            ...view.nodes.flatMap(badgeArea),
            ...view.edges.map((e) => railBox(e.path)),
            ...view.edges.flatMap((e) =>
              e.label && e.labelAt ? [edgeLabelArea(e.label, e.labelAt)] : [],
            ),
          ];
          for (const r of drawn) {
            expect(r.x).toBeGreaterThanOrEqual(vx - 0.1);
            expect(r.y).toBeGreaterThanOrEqual(vy - 0.1);
            expect(r.x + r.width).toBeLessThanOrEqual(vx + vw + 0.1);
            expect(r.y + r.height).toBeLessThanOrEqual(vy + vh + 0.1);
          }
        }
      }
    }
  });

  it('omits a trailing dot and space in <desc> when a step has an empty title', () => {
    const untitled = v2(
      [
        'node a',
        'node b',
        'step "" {',
        '  animate a --> b : "Go"',
        '}',
        'step "Named" {',
        '  state b [badge: "ok"]',
        '}',
      ].join('\n'),
    );

    expect(exportSvg(untitled)).toContain('<desc id="dav-desc">1\n2. Named</desc>');
    expect(exportSvg(untitled, { step: 0 })).toContain('<desc id="dav-desc">1</desc>');
    expect(exportSvg(untitled, { step: 0, animate: false })).toContain(
      '<desc id="dav-desc">1</desc>',
    );
  });

  it('rejects a step the diagram does not have', () => {
    expect(() => exportSvg(STEPPED, { step: 2 })).toThrow(RangeError);
    expect(() => exportSvg(STEPPED, { step: -1, animate: false })).toThrow(RangeError);
    expect(() => exportSvg(STEPPED, { step: 0.5 })).toThrow(RangeError);
    expect(() => exportSvg(STEPPED, { step: Number.NaN })).toThrow(RangeError);
    expect(() => exportSvg(STEPPED, { step: Number.POSITIVE_INFINITY })).toThrow(RangeError);
    expect(() => exportSvg(STEPPED, { step: Number.NEGATIVE_INFINITY, animate: false })).toThrow(
      RangeError,
    );
    expect(() => exportSvg(v2('node a', ['missing-step']), { step: 0 })).toThrow(RangeError);
  });
});

describe('planCamera', () => {
  it('starts each step where the preview frames it', () => {
    const { document } = parse(STEPPED);
    const layout = computeLayout(document);
    const { steps } = schedule(document, layout);

    const first = steps[0];
    if (!first) throw new Error('no step');

    const events = planCamera(CANVAS, layout, steps);

    expect(events[0]).toEqual([
      0,
      framePose(
        CANVAS,
        stepFrame(CANVAS, layout, first.view, { follow: first.phases[0]?.packets ?? [] }),
      ),
    ]);
    expect(events.map(([t]) => t)).toContain(steps[1]?.start);
  });

  it('times each phase by how far its packets move at the zoom the camera shows them at', () => {
    const { document } = parse(sampleDsl('enterprise-zero-trust-10anim'));
    const layout = computeLayout(document);
    const plain = schedule(document, layout);
    const { steps, total } = schedule(
      document,
      layout,
      undefined,
      paceForCamera(document, layout, 'follow'),
    );
    const events = planCamera(CANVAS, layout, steps);
    const zoomAt = (t: number) => events.filter(([at]) => at <= t).at(-1)?.[1].zoom ?? 1;

    let lone = 0;
    for (const step of steps) {
      for (const phase of step.phases) {
        const [packet] = phase.packets;
        if (phase.packets.length !== 1 || !packet || packet.roundTrip) continue;
        const pixelsPerSecond =
          (railLength(packet.path) * zoomAt(phase.start)) / (packet.durationMs / 1000);
        expect(pixelsPerSecond).toBeLessThanOrEqual(320.5);
        lone++;
      }
    }
    expect(lone).toBeGreaterThan(0);
    expect(total).not.toBe(plain.total);
  });

  it('plays no faster with the whole diagram in view than with the camera that follows', () => {
    const { document } = parse(sampleDsl('enterprise-zero-trust-10anim'));
    const layout = computeLayout(document);
    const pace = (mode: 'follow' | 'whole') =>
      schedule(document, layout, undefined, paceForCamera(document, layout, mode)).steps.flatMap(
        (step) => step.phases.map((phase) => phase.durationMs),
      );
    const follow = pace('follow');
    const whole = pace('whole');
    expect(whole).toHaveLength(follow.length);
    whole.forEach((ms, i) => {
      expect(ms).toBeGreaterThanOrEqual(follow[i] ?? 0);
    });
  });

  it('moves closer than the whole diagram on a wide one', () => {
    const { document } = parse(sampleDsl('enterprise-zero-trust-10anim'));
    const layout = computeLayout(document);
    const { steps } = schedule(document, layout);
    const first = steps[0];
    if (!first) throw new Error('no step');
    const whole = wholeDiagramFrame(layout, first.view).rect;

    const worlds = planCamera(CANVAS, layout, steps).map(([, pose]) => visibleWorld(CANVAS, pose));

    expect(worlds.length).toBeGreaterThan(steps.length);
    expect(worlds.some((w) => w.width < whole.width * 0.8)).toBe(true);
  });

  it('frames tall and parallel code callouts inside the exported SVG viewBox in both camera modes', () => {
    const { document } = parse(
      v2(
        [
          'title "Code Export"',
          'group client "Browser" { node web "Web" [icon: browser] }',
          'group edge "Edge" { node api "Order API" [icon: api] }',
          'group data "Data" { node db "Primary DB" [icon: database] }',
          'step "No code" {',
          '  animate web --> api : "GET /health" [desc: "ヘルスチェック"]',
          '}',
          'step "With code" {',
          '  animate web --> api : "POST /v1/orders" [desc: "注文送信 — 金額 ¥14,800 → 決済開始…"]',
          '  animate api --> db : "INSERT orders" [parallel: true, desc: "トランザクション書込"]',
          '}',
        ].join('\n'),
      ),
    );
    const step1 = document.steps[1];
    if (!step1?.animations[0] || !step1.animations[1]) throw new Error('missing step animations');
    step1.animations[0].code = {
      lang: 'json',
      title: 'Order Request',
      body: '{\n  "orderId": "ord_01J9X",\n  "amount": 14800,\n  "items": ["sku_1", "sku_2"]\n}',
    };
    step1.animations[1].code = {
      lang: 'sql',
      body: 'INSERT INTO orders (id, amount)\nVALUES ($1, 14800);',
    };

    const svgNoCode = exportSvg(document, { step: 0, locale: 'ja' });
    expect(svgNoCode).not.toContain('dav-packet-code"');
    expect(svgNoCode.toLowerCase()).not.toContain('>copy<');

    const svgFollow = exportSvg(document, { step: 1, locale: 'ja', camera: 'follow' });
    const svgWhole = exportSvg(document, { step: 1, locale: 'ja', camera: 'whole' });

    for (const svg of [svgFollow, svgWhole]) {
      expect(svg).toContain('class="dav-packet-code"');
      expect(svg).toContain('xml:space="preserve"');
      expect(svg).toContain('--dav-code-bg:light-dark(#f4f3ec,#14171b)');
      expect(svg).toContain('white-space: pre');
      expect(svg).toContain('  <tspan fill="var(--dav-code-key)">"orderId"</tspan>');
      expect(svg).not.toMatch(/<script|<foreignObject|copy/i);

      const canvasSvg = attrs(svg, 'svg').find((a) => a.preserveAspectRatio === 'xMidYMid meet');
      const [vx = 0, vy = 0, vw = 0, vh = 0] = (canvasSvg?.viewBox ?? '').split(' ').map(Number);
      const layout = computeLayout(document);
      const { steps } = schedule(document, layout, 1);
      const callouts = steps
        .flatMap((s) => s.view.phases.flat())
        .flatMap((p) => computePacketCalloutBox(p) ?? [])
        .map(calloutRect);
      expect(callouts).toHaveLength(2);
      for (const r of callouts) {
        expect(r.x).toBeGreaterThanOrEqual(vx);
        expect(r.y).toBeGreaterThanOrEqual(vy);
        expect(r.x + r.width).toBeLessThanOrEqual(vx + vw);
        expect(r.y + r.height).toBeLessThanOrEqual(vy + vh);
      }
    }
  });

  it('keeps all overview still rails neutral (solid/dashed only) while preserving animated flow colors', () => {
    const dsl = sampleDsl('enterprise-zero-trust-10anim');
    const still = exportSvg(dsl, { animate: false });
    const railAttrs = attrs(still, 'path').filter((a) => a.class === 'dav-rail');
    expect(railAttrs.length).toBeGreaterThan(0);
    for (const rail of railAttrs) {
      expect(rail.stroke).toBe('var(--dav-edge)');
    }

    // Animated SVG still renders colored active flow overlays and packets.
    const animated = exportSvg(dsl);
    const flowStrokes = new Set(
      attrs(animated, 'path')
        .filter((a) => a.class === 'dav-flow')
        .map((a) => a.stroke),
    );
    expect([...flowStrokes].some((s) => s && s !== 'var(--dav-edge)')).toBe(true);
  });

  it('runs one-way lines into a node (A-->H) on one shared trunk, and a two-way line (B<->H) on none, with exact arrowheads', () => {
    // Five sources, two-way lines from the first and the last, one-way ones from the three between:
    // the one-way lines come into `h` from one side and run together.
    const dsl = [
      'group src "Sources" {',
      '  node a "A"',
      '  node b "B"',
      '  node c "C"',
      '  node d "D"',
      '  node e "E"',
      '}',
      'group dst "Hub" {',
      '  node x "X"',
      '  node y "Y"',
      '  node h "H"',
      '}',
      'step "Traffic" {',
      '  animate a <-> h',
      '  animate b --> h',
      '  animate c --> h',
      '  animate d --> h',
      '  animate e <-> h',
      '  static x --> y',
      '}',
    ].join('\n');
    const still = exportSvg(dsl, { animate: false });
    const trunkGroups = attrs(still, 'g').filter((a) => a.class === 'dav-edge dav-edge-trunk');
    const trunks = trunkGroups.map((g) =>
      (g['data-ids'] ?? '').replace(/&gt;/g, '>').split(',').sort().join(),
    );
    // One-way lines that come into `h` from one side run together; a two-way line joins no trunk, as
    // its arrowhead at its far end would make the other line read as joined to it.
    const merged = trunks.map((ids) => ids.split(','));
    expect(merged.length).toBeGreaterThan(0);
    for (const id of merged.flat()) expect(['b->h', 'c->h', 'd->h']).toContain(id);
    // Unmerged, the three one-way lines into `h` (1 each), the two two-way ones (2 each) and
    // `x->y` (1) have 8 arrowheads; a trunk leaves one of those its lines have at `h`.
    const rails = attrs(still, 'path').filter((a) => a.class === 'dav-rail');
    const markerCount = rails.reduce(
      (n, r) => n + (r['marker-end'] ? 1 : 0) + (r['marker-start'] ? 1 : 0),
      0,
    );
    expect(markerCount).toBe(8 - merged.reduce((n, ids) => n + ids.length - 1, 0));
  });

  it('inserts clean pass-under path gaps at orthogonal rail crossings while keeping active flow overlays continuous', () => {
    const dsl = readFileSync(
      join(__dirname, '../../scene/__tests__/fixtures/09-dense-mesh.dav'),
      'utf8',
    );
    const still = exportSvg(dsl, { animate: false });
    const rails = attrs(still, 'path').filter((a) => a.class === 'dav-rail');
    expect(rails.length).toBeGreaterThan(0);
    // Real orthogonal crossings split the under-passing rail via a second `M` subpath.
    const gappedRails = rails.filter((r) => (r.d?.match(/\bM /g)?.length ?? 0) >= 2);
    expect(gappedRails.length).toBeGreaterThanOrEqual(1);

    // Active `.dav-flow` overlays remain continuous above rails (single `M` subpath).
    const animated = exportSvg(dsl);
    const flows = attrs(animated, 'path').filter((a) => a.class === 'dav-flow');
    expect(flows.length).toBeGreaterThan(0);
    for (const flow of flows) {
      expect(flow.d?.match(/\bM /g)?.length ?? 0).toBe(1);
    }
  });

  it('keeps layout.nodes prototype-less after the last moves so a group named toString exports without NaN', () => {
    const base = readFileSync(
      join(__dirname, '../../scene/__tests__/fixtures/08-iot-edge-cloud.dav'),
      'utf8',
    );
    const dsl = base
      .replace('group fleet "運用・配信"', 'group toString "運用・配信"')
      .replace(
        '  animate operator --> fleetmgr : "点検記録"\n',
        '  animate operator --> fleetmgr : "点検記録"\n  animate vision --> toString : "報告"\n',
      );
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);

    const unsettled = computeFlowLayout(document, { settle: 0 });
    const layout = computeLayout(document);
    // The last moves take at least one in this diagram, or this test proves nothing.
    expect(layout).not.toEqual(unsettled);
    expect(Object.getPrototypeOf(layout.nodes)).toBeNull();
    expect(Object.getPrototypeOf(layout.groups)).toBeNull();

    const animated = exportSvg(dsl);
    expect(animated).not.toContain('NaN');
  });

  it('preserves gapped mount: border paths and dashed borders on active zones in animated SVG', () => {
    const dsl = [
      'title "Mounted and dashed active zones"',
      'node user "User" [icon: user]',
      'group vpc "VPC" [color: blue] {',
      '  node igw "Internet Gateway" [icon: gateway, mount: border]',
      '  node api "Order API" [icon: api]',
      '}',
      'group az "Availability Zone" [border: dashed, color: green] {',
      '  node nat "NAT Gateway" [icon: nat, mount: border]',
      '  node db "Orders DB" [icon: database]',
      '}',
      'group plain_dash "Dashed Zone" [border: dashed, color: purple] {',
      '  node cache "Cache" [icon: cache]',
      '}',
      'step "Cross zones" {',
      '  animate user --> igw : "HTTPS"',
      '  animate igw --> api : "forward"',
      '  animate api --> nat : "egress"',
      '  animate nat --> db : "INSERT"',
      '  animate db --> cache : "warm"',
      '}',
    ].join('\n');
    const animated = exportSvg(dsl);

    // Resting gapped paths for vpc and az (both have mount: border nodes).
    const restingBorders = attrs(animated, 'path').filter((a) => a.class === 'dav-group-border');
    expect(restingBorders).toHaveLength(2);
    const vpcBorder = restingBorders[0];
    const azBorder = restingBorders[1];
    expect(vpcBorder?.d?.match(/\bM /g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(azBorder?.d?.match(/\bM /g)?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(azBorder?.['stroke-dasharray']).toBe('7 5');

    // Active overlays for vpc and az must be gapped <path> elements preserving d (and dash for az).
    const activePaths = attrs(animated, 'path').filter(
      (a) => a.fill === 'none' && a['stroke-width'] === '1.25' && a.class === undefined,
    );
    expect(
      activePaths.some((p) => p.d === vpcBorder?.d && p['stroke-dasharray'] === undefined),
    ).toBe(true);
    expect(activePaths.some((p) => p.d === azBorder?.d && p['stroke-dasharray'] === '7 5')).toBe(
      true,
    );

    // Active overlay for plain_dash must keep stroke-dasharray="7 5", and no ungapped active <rect>
    // should be emitted for the mounted zones vpc or az.
    const activeRects = attrs(animated, 'rect').filter(
      (a) => a.fill === 'none' && a['stroke-width'] === '1.25' && a.rx === '14',
    );
    expect(activeRects).toHaveLength(1);
    expect(activeRects[0]?.['stroke-dasharray']).toBe('7 5');
  });

  it('keeps dashed animated arrows (..>, <.>) dashed when lit in phase with unsplit resting rails', () => {
    const dsl = [
      'title "Dashed flows"',
      'node a "Client"',
      'node b "Queue"',
      'node c "Worker"',
      'node d "Archive"',
      'step "Async" {',
      '  animate a --> b : "sync"',
      '  animate b ..> c : "deliver"',
      '  animate c <.> d : "confirm"',
      '}',
    ].join('\n');

    for (const svg of [exportSvg(dsl), exportSvg(dsl, { step: 0, animate: false })]) {
      const flows = attrs(svg, 'path').filter((a) => a.class === 'dav-flow');
      expect(flows.find((f) => f['data-edge'] === 'a-&gt;b')?.['stroke-dasharray']).toBeUndefined();
      expect(flows.find((f) => f['data-edge'] === 'b-&gt;c')?.['stroke-dasharray']).toBe('1 9');
      expect(flows.find((f) => f['data-edge'] === 'c-&gt;d')?.['stroke-dasharray']).toBe('1 9');
    }

    // Still step SVG for examples/03 step 3 (user ..> s3) draws a dotted lit flow directly atop
    // the identical resting rail path so every colored dot cleanly covers the grey dot underneath.
    const ex03 = readFileSync(
      join(__dirname, '../../../../../examples/03-event-driven-async.dav'),
      'utf8',
    );
    const ex03Step3 = exportSvg(ex03, { step: 2, animate: false });
    const ex03Flows = attrs(ex03Step3, 'path').filter((a) => a.class === 'dav-flow');
    const ex03Rails = attrs(ex03Step3, 'path').filter((a) => a.class === 'dav-rail');
    expect(ex03Flows).toHaveLength(1);
    expect(ex03Rails).toHaveLength(1);
    expect(ex03Flows[0]?.['stroke-dasharray']).toBe('1 9');
    expect(ex03Flows[0]?.d).toBe(ex03Rails[0]?.d);

    // Crossing-gap dashed rail (03-hub-spoke-network step 2 ztna..>hq_ad) matches its resting rail
    // path verbatim (including pass-under gaps) so post-gap dash phases align with zero grey peek.
    const hubDsl = readFileSync(
      join(__dirname, '../../scene/__tests__/fixtures/03-hub-spoke-network.dav'),
      'utf8',
    );
    const hubStill = exportSvg(hubDsl, { step: 1, animate: false });
    const ztnaFlow = attrs(hubStill, 'path').find(
      (a) => a.class === 'dav-flow' && a['data-edge'] === 'ztna-&gt;hq_ad',
    );
    const ztnaRails = attrs(hubStill, 'path').filter(
      (a) => a.class === 'dav-rail' && a['stroke-dasharray'] === '1 9',
    );
    expect(ztnaFlow?.['stroke-dasharray']).toBe('1 9');
    expect(ztnaRails.some((r) => r.d === ztnaFlow?.d)).toBe(true);

    // Merged dashed trunk (05-multi-region step 2): resting `.dav-rail` paths stay unsplit without
    // `data-edge`, and active dashed edges emit phase-aligned dotted `.dav-flow` overlays.
    const multiDsl = readFileSync(
      join(__dirname, '../../scene/__tests__/fixtures/05-multi-region.dav'),
      'utf8',
    );
    const multiStill = exportSvg(multiDsl, { step: 1, animate: false });
    const trunkRails = attrs(multiStill, 'path').filter(
      (a) => a.class === 'dav-rail' && a['stroke-dasharray'] === '1 9',
    );
    expect(trunkRails.length).toBeGreaterThanOrEqual(1);
    expect(trunkRails.every((r) => r['data-edge'] === undefined)).toBe(true);
    const multiDashedFlows = attrs(multiStill, 'path').filter(
      (a) => a.class === 'dav-flow' && a['stroke-dasharray'] === '1 9',
    );
    expect(multiDashedFlows.some((f) => f['data-edge'] === 'cdn-&gt;o_lb')).toBe(true);
    expect(multiDashedFlows.some((f) => f['data-edge'] === 'runbook-&gt;dns')).toBe(true);
    expect(multiDashedFlows.some((f) => f['data-edge'] === 'runbook-&gt;o_db')).toBe(true);
  });
});

describe('toXml', () => {
  it('escapes text and attribute values', () => {
    expect(toXml(h('text', { 'data-x': '"<&>' }, '</text><script>'))).toBe(
      '<text data-x="&quot;&lt;&amp;&gt;">&lt;/text&gt;&lt;script&gt;</text>',
    );
    expect(escapeHtml('A & "B" <C>')).toBe('A &amp; &quot;B&quot; &lt;C&gt;');
  });

  it('writes numbers and text with nothing to escape as they are', () => {
    expect(toXml(h('rect', { x: 1.5, y: -2e-7, class: 'a b', d: 'M0 0L1 1' }, 'plain text'))).toBe(
      '<rect x="1.5" y="-2e-7" class="a b" d="M0 0L1 1">plain text</rect>',
    );
  });

  it('drops characters XML does not allow', () => {
    expect(toXml(h('text', {}, 'a\u0000b\u0008c'))).toBe('<text>abc</text>');
  });

  it('drops lone surrogates and U+FFFE/U+FFFF while preserving emoji and CJK surrogate pairs', () => {
    const input = 'Rocket 🚀 Kanji 𠮷\t\n\r\uD800\uDC00_lone:\uD800!\uDC00?\uFFFE\uFFFF';
    // Note: adjacent \uD800\uDC00 forms valid U+10000 (𐀀); separated \uD800 and \uDC00 are lone surrogates.
    expect(toXml(h('text', { 'aria-label': '🚀 𠮷 \uD83D!\uDE80' }, input))).toBe(
      '<text aria-label="🚀 𠮷 !">Rocket 🚀 Kanji 𠮷\t\n\r𐀀_lone:!?</text>',
    );
  });

  it('rejects element and attribute names that a scene never builds', () => {
    expect(() => toXml(h('a b', {}))).toThrow();
    expect(() => toXml(h('g', { 'on load': 'x' }))).toThrow();
  });
});
