import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import {
  computeLayout,
  type Layout,
  NODE_SIZE,
  type Rect,
  rectContains,
  rectOverlaps,
} from '../../layout';
import { SAMPLE_TEMPLATES } from '../../samples';
import { edgeLabelArea } from '../areas';
import { CALLOUT_GAP, measureCalloutsWith } from '../callout';
import {
  buildBlockedMask,
  CALLOUT_CLEARANCE,
  lattice,
  placePhaseCallouts,
  RAIL_CLEARANCE,
  sampleInRect,
} from '../calloutPlace';
import { expandRect, type Point, pointAt, type Route } from '../geometry';
import {
  calloutRect,
  calmFrame,
  computePacketCalloutBox,
  DEFAULT_FLOW_COLOR,
  framePose,
  type Packet,
  packetsOnScreen,
  resolveView,
  visibleWorld,
  wholeDiagramFrame,
} from '../index';
import { boundsOfPoints } from '../railSamples';
import {
  buildPacket,
  closedAreas,
  covers,
  findAll,
  LARGE_DIAGRAMS,
  nameStrips,
  nodeParts,
  overlap,
  readExample,
} from './helpers';

describe('where the callouts of a step are placed', () => {
  it('separates parallel callouts cleanly when one or both carry multi-line code blocks', () => {
    const doc = parse(
      'node a\nnode b\nnode c\nstep "P" {\n  animate a --> b : "Write"\n  animate a --> c : "Audit" [parallel: true]\n}\n',
    ).document;
    const anim0 = doc.steps[0]?.animations[0];
    const anim1 = doc.steps[0]?.animations[1];
    if (!anim0 || !anim1) throw new Error('missing animations');
    anim0.description = 'Primary DBへ注文レコードを書き込み';
    anim0.code = {
      lang: 'json',
      title: 'Primary Write',
      body: '{\n  "orderId": "ord_01",\n  "amount": 14800\n}',
    };
    anim1.description = '監査ログへイベント送信';
    anim1.code = {
      lang: 'json',
      title: 'Audit Event',
      body: '{\n  "event": "order.created",\n  "actor": "usr_9"\n}',
    };

    const resolved = resolveView(doc, computeLayout(doc), 0);
    const phase = resolved.phases[0] ?? [];
    expect(phase).toHaveLength(2);
    const [b0, b1] = phase.map((p) => computePacketCalloutBox(p));
    expect(b0).not.toBeNull();
    expect(b1).not.toBeNull();
    if (!b0 || !b1) return;
    expect(overlap(b0, b1)).toBe(false);
  });

  it('includes tall and parallel code callouts in packetsOnScreen, calmFrame, and wholeDiagramFrame', () => {
    const doc = parse(
      'group z1 "Zone 1" { node a }\ngroup z2 "Zone 2" { node b }\nstep "S" {\n  animate a --> b : "POST"\n  animate a --> b : "Parallel" [parallel: true]\n}\n',
    ).document;
    const tallBody = Array.from({ length: 9 }, (_, i) => `  "field_${i}": "value_${i}"`).join(
      ',\n',
    );
    for (const anim of doc.steps[0]?.animations ?? []) {
      anim.description = '長い日本語の説明文 — エッジからバックエンドへ転送 → 検証完了…';
      anim.code = { lang: 'json', title: 'Tall Payload', body: `{\n${tallBody}\n}` };
    }
    const l = computeLayout(doc);
    const v = resolveView(doc, l, 0);
    const packets = v.phases[0] ?? [];
    const callouts = packets.flatMap((p) => computePacketCalloutBox(p) ?? []).map(calloutRect);
    expect(callouts).toHaveLength(2);

    const canvas = { width: 960, height: 540 };
    const calm = calmFrame(canvas, l, packets);
    expect(calm).not.toBeNull();
    if (!calm) return;
    const calmWorld = visibleWorld(canvas, framePose(canvas, calm));
    for (const rect of callouts) {
      expect(rectContains(calmWorld, rect)).toBe(true);
    }
    expect(packetsOnScreen(l, packets, calmWorld)).toBe(true);

    // A clipped world that cuts off the top of the tall code callout triggers camera follow
    const clippedWorld: Rect = {
      ...calmWorld,
      y: (callouts[0]?.y ?? 0) + 30,
      height: calmWorld.height,
    };
    expect(packetsOnScreen(l, packets, clippedWorld)).toBe(false);

    const whole = wholeDiagramFrame(l, v);
    for (const rect of callouts) {
      expect(rectContains(whole.rect, rect)).toBe(true);
    }
  });

  it('keeps callouts off the strip that holds a zone name and off the stations of the row above', () => {
    const dsl = `node src "Source"
group g "Z" {
  node r0 "Top Row Station" [icon: screen, sub: "Preview"]
  node r1a "Exporter" [icon: storage]
  node r1b "Output" [icon: browser]
  node far "Rightmost Station" [icon: server]
}
step "Setup" {
  static src --> r0
  static src --> r1a
  static r0 --> far
  static r1a --> r1b
}
step "RightHalfOverZone" {
  animate r0 --> far : "Cross" [desc: "Callout positioned over the right half of zone g far past its short title"]
}
step "Row1UnderRow0" {
  animate r1a --> r1b : "exportHtml(dsl)" [icon: key, desc: "Writes standalone HTML"] {
    code html "Standalone HTML" \`\`\`
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'">
      <script type="application/json" id="dav-data">...</script>
    \`\`\`
  }
}
`;
    const { document: doc } = parse(dsl);
    const l = computeLayout(doc);
    // Step 1: the rail runs along the top row of the zone, right under the strip that holds
    // its name. The strip is closed along its whole width, not only where the name stands.
    const rightView = resolveView(doc, l, 1);
    const rightPkt = rightView.phases[0]?.[0];
    const rightBox = rightPkt && computePacketCalloutBox(rightPkt);
    expect(rightBox).toBeDefined();
    if (rightBox) expect(covers(rightBox, closedAreas(rightView))).toBe(false);

    // Step 2: the callout of a row-1 rail covers neither the row-0 station above it nor the strip.
    const row1View = resolveView(doc, l, 2);
    const row1Pkt = row1View.phases[0]?.[0];
    const row1Box = row1Pkt && computePacketCalloutBox(row1Pkt);
    expect(row1Box).toBeDefined();
    if (row1Box) expect(covers(row1Box, closedAreas(row1View))).toBe(false);
  });

  it('moves a callout beside a steep rail instead of past both of its ends', () => {
    const doc = parse(`group zone "Zone" {
  node hub "Hub"
  node a "A"
  node b "B"
  node c "C"
  node target "Target"
}
step "Down" {
  static hub --> a
  static hub --> b
  static hub --> c
  static hub --> target
  static a --> target
  animate c --> target : "Replicate"
}
`).document;
    const layout = computeLayout(doc);
    const view = resolveView(doc, layout, 0);
    const [packet] = view.phases.flat();
    const box = packet && computePacketCalloutBox(packet);
    expect(packet && box).toBeTruthy();
    if (!packet || !box) return;
    const rect = calloutRect(box);
    const mid = pointAt(packet.path, 0.5);
    const distance = Math.hypot(
      Math.max(rect.x - mid.x, 0, mid.x - (rect.x + rect.width)),
      Math.max(rect.y - mid.y, 0, mid.y - (rect.y + rect.height)),
    );
    // Near the rail, yet never on it: the packet passes between them.
    expect(distance).toBeGreaterThanOrEqual(21.9);
    expect(distance).toBeLessThan(120);
    expect(covers(box, closedAreas(view))).toBe(false);
  });

  it('keeps callouts off zone names, stations and each other across example 05, example 07, and JP/JSON/SQL stress steps', () => {
    const stressDsl = `title "Order Pipeline Stress"
node browser "Browser" [icon: browser]
group edge "Edge" [color: teal] {
  node gw "Edge Gateway" [icon: router]
}
group app "Application" [color: blue] {
  node api "Order API" [icon: api]
  node worker "Payment Worker" [icon: function]
}
group data "Data & Events" [color: purple] {
  node db "Primary DB" [icon: database]
  node queue "Event Queue" [icon: queue]
  node cache "Redis Cache" [icon: cache]
}
step "Step 1" {
  animate browser --> gw : "HTTPS" [desc: "TLS終端およびレート制限（100 req/s）を検証"]
}
step "Step 2" {
  animate gw --> api : "POST /orders" [icon: file, desc: "エッジWAFでmTLS検証（税込 ¥14,800）を実施し注文APIへ転送。冪等キーを確認…処理開始"] {
    code json "Order Request" \`\`\`
      {
        "orderId": "ord_01JCK9X7",
        "amount": 14800,
        "currency": "JPY"
      }
    \`\`\`
  }
}
step "Step 3" {
  animate api --> db : "INSERT orders" [desc: "注文レコードをトランザクション書込"] {
    code sql "Primary Write" \`\`\`
      INSERT INTO orders (id, amount, status)
      VALUES ('ord_01JCK9X7', 14800, 'PENDING');
    \`\`\`
  }
  animate api --> cache : "DEL cart:901" [parallel: true, desc: "カートキャッシュを即時無効化して二重注文を防止"]
}
step "Step 4" {
  animate api --> worker : "Authorize" [desc: "決済ワーカーへオーソリ処理を委譲"]
  animate worker --> db : "UPDATE status" [desc: "決済完了ステータスへ更新"] {
    code sql "Confirm Order" \`\`\`
      UPDATE orders SET status = 'CONFIRMED'
      WHERE id = 'ord_01JCK9X7';
    \`\`\`
  }
  animate worker --> queue : "OrderConfirmed" [icon: mail, parallel: true, color: purple, desc: "出荷ワーカー向け確定イベントを発行"] {
    code json "Event Payload" \`\`\`
      {
        "event": "order.confirmed",
        "orderId": "ord_01JCK9X7"
      }
    \`\`\`
  }
}
`;
    const scenarios = [
      ['example-05', readExample('05-sequence-payment-retry.dav')],
      ['example-07', readExample('07-dynamic-architect-viewer.dav')],
      ['stress-jp', stressDsl],
    ] as const;

    for (const [, dsl] of scenarios) {
      const { document: doc, diagnostics } = parse(dsl);
      expect(diagnostics).toEqual([]);
      const l = computeLayout(doc);
      doc.steps.forEach((_step, sIdx) => {
        const v = resolveView(doc, l, sIdx);
        for (const phase of v.phases) {
          const boxes = phase.flatMap((p) => computePacketCalloutBox(p) ?? []);
          // Zero parallel callout overlap
          boxes.forEach((a, i) => {
            for (const b of boxes.slice(i + 1)) {
              expect(overlap(a, b)).toBe(false);
            }
          });
          // No callout over a zone's name strip, or over a station, badge or node label.
          for (const box of boxes) expect(covers(box, closedAreas(v))).toBe(false);
        }
      });
    }

    // Example 07 Step 5 canonical 56-58 char HTML lines stay 100% intact with zero '…' truncation
    const ex07 = parse(scenarios[1][1]).document;
    const ex07View4 = resolveView(ex07, computeLayout(ex07), 4);
    const htmlPkt = ex07View4.phases[1]?.[0];
    const htmlBox = htmlPkt && computePacketCalloutBox(htmlPkt);
    expect(htmlBox?.code?.lines).toEqual([
      '<meta http-equiv="Content-Security-Policy"',
      "  content=\"default-src 'none'; script-src 'sha256-...'\">",
      '<script type="application/json" id="dav-data">...</script>',
    ]);
    if (htmlPkt && htmlBox?.code) {
      const rendered = buildPacket(htmlPkt, 0.5);
      const headEl = findAll(
        rendered,
        (e) => e.tag === 'text' && String(e.attrs.class).includes('dav-packet-code-head'),
      )[0];
      const line0El = findAll(
        rendered,
        (e) => e.tag === 'text' && String(e.attrs.class).includes('dav-packet-code-line'),
      )[0];
      const codeY = htmlBox.boxTop + htmlBox.code.offsetY;
      expect(headEl?.attrs.y).toBe(Number((codeY + 20).toFixed(2)));
      expect(line0El?.attrs.y).toBe(Number((codeY + htmlBox.code.headerHeight + 21).toFixed(2)));
    }
  });

  it('keeps the callouts of parallel flows apart: there and back, fanning out, and side by side', () => {
    // 1a. Bidirectional parallel (a --> b + b --> a [parallel: true]) splits into above + below
    const bidiDoc = parse(`node a "Client" [icon: browser]
node b "Order API" [icon: api]
step "Bidi" {
  animate a --> b : "POST /orders" [desc: "Submit order payload"]
  animate b --> a : "201 Created" [parallel: true, desc: "Return created order receipt"]
}
`).document;
    const bidiView = resolveView(bidiDoc, computeLayout(bidiDoc), 0);
    const [fwdPkt, revPkt] = bidiView.phases[0] ?? [];
    const fwdBox = fwdPkt && computePacketCalloutBox(fwdPkt);
    const revBox = revPkt && computePacketCalloutBox(revPkt);
    // The request and its reply run between the same two stations: each callout has a place
    // of its own beside them.
    expect(fwdBox && revBox && rectOverlaps(calloutRect(fwdBox), calloutRect(revBox))).toBe(false);

    // 1b. Bidirectional parallel request + response with code blocks also splits into above + below
    const sharedBidiDoc = parse(`node client "Client" [icon: browser]
node api "Order API" [icon: api]
step "BidiCode" {
  animate client --> api : "POST /orders" [desc: "Send order payload"] {
    code json "Request" \`\`\`
      { "sku": "dav-pro", "qty": 1 }
    \`\`\`
  }
  animate api --> client : "201 Created" [parallel: true, desc: "Return created order"] {
    code json "Response" \`\`\`
      { "orderId": "ord_01", "ok": true }
    \`\`\`
  }
}
`).document;
    const sharedBidiView = resolveView(sharedBidiDoc, computeLayout(sharedBidiDoc), 0);
    const [reqPkt, resPkt] = sharedBidiView.phases[0] ?? [];
    const reqBox = reqPkt && computePacketCalloutBox(reqPkt);
    const resBox = resPkt && computePacketCalloutBox(resPkt);
    expect(reqBox && resBox && rectOverlaps(calloutRect(reqBox), calloutRect(resBox))).toBe(false);

    // 2 & 3. Mixed upper+lower fan-out (Step 0) and side-by-side upper flows blocked below (Step 1, 2)
    const stressDoc = parse(`node browser "Browser" [icon: browser]
group edge "Edge" [color: teal] {
  node gw "Edge Gateway" [icon: router]
}
group app "Application" [color: blue] {
  node api "Order API" [icon: api]
  node worker "Payment Worker" [icon: function]
}
group data "Data & Events" [color: purple] {
  node db "Primary DB" [icon: database]
  node queue "Event Queue" [icon: queue]
  node cache "Redis Cache" [icon: cache]
}
step "Fanout" {
  animate api --> db : "INSERT orders" [desc: "注文レコードをトランザクション書込"] {
    code sql "Primary Write" \`\`\`
      INSERT INTO orders (id, amount, status)
      VALUES ('ord_01JCK9X7', 14800, 'PENDING');
    \`\`\`
  }
  animate api --> cache : "DEL cart:901" [parallel: true, desc: "カートキャッシュを即時無効化して二重注文を防止"]
}
step "UpperShelf" {
  animate api --> db : "UPDATE status" [desc: "決済完了ステータスへ更新"] {
    code sql "Confirm Order" \`\`\`
      UPDATE orders SET status = 'CONFIRMED'
      WHERE id = 'ord_01JCK9X7';
    \`\`\`
  }
  animate worker --> queue : "OrderConfirmed" [icon: mail, parallel: true, color: purple, desc: "出荷ワーカー向け確定イベントを発行"] {
    code json "Event Payload" \`\`\`
      {
        "event": "order.confirmed",
        "orderId": "ord_01JCK9X7"
      }
    \`\`\`
  }
}
step "WorkerDualShelf" {
  animate worker --> db : "UPDATE status" [desc: "決済完了ステータスへ更新"] {
    code sql "Confirm Order" \`\`\`
      UPDATE orders SET status = 'CONFIRMED'
      WHERE id = 'ord_01JCK9X7';
    \`\`\`
  }
  animate worker --> queue : "OrderConfirmed" [icon: mail, parallel: true, color: purple, desc: "出荷ワーカー向け確定イベントを発行"] {
    code json "Event Payload" \`\`\`
      {
        "event": "order.confirmed",
        "orderId": "ord_01JCK9X7"
      }
    \`\`\`
  }
}
step "Topology" {
  animate browser --> gw : "HTTPS"
  animate gw --> api : "HTTP/2"
  animate api --> worker : "Authorize"
}
`).document;
    // Places that leave little room beside the rails, whatever the layout makes of this diagram.
    const stressLayout: Layout = {
      nodes: {
        browser: { x: 40, y: 176, width: 176, height: 118 },
        cache: { x: 744, y: 74, width: 176, height: 118 },
        queue: { x: 744, y: 338, width: 176, height: 118 },
        db: { x: 744, y: 206, width: 176, height: 118 },
        worker: { x: 504, y: 338, width: 176, height: 118 },
        api: { x: 504, y: 176, width: 176, height: 118 },
        gw: { x: 264, y: 176, width: 176, height: 118 },
      },
      groups: {
        data: { x: 728, y: 40, width: 208, height: 432 },
        app: { x: 488, y: 142, width: 208, height: 330 },
        edge: { x: 248, y: 142, width: 208, height: 168 },
      },
    };

    const fanoutView = resolveView(stressDoc, stressLayout, 0);
    const [dbPkt, cachePkt] = fanoutView.phases[0] ?? [];
    const dbBox = dbPkt && computePacketCalloutBox(dbPkt);
    const cacheBox = cachePkt && computePacketCalloutBox(cachePkt);
    // Both rails leave the API downwards, side by side, and turn off to the right one below
    // the other. Each callout has a place beside its own rail.
    expect(dbBox && cacheBox && rectOverlaps(calloutRect(dbBox), calloutRect(cacheBox))).toBe(
      false,
    );
    const dataGroup = fanoutView.groups.find((g) => g.id === 'data');
    if (cacheBox && dataGroup) {
      const r = calloutRect(cacheBox);
      const straddlesLeft =
        r.x < dataGroup.rect.x &&
        r.x + r.width > dataGroup.rect.x &&
        r.y < dataGroup.rect.y + dataGroup.rect.height &&
        r.y + r.height > dataGroup.rect.y;
      expect(straddlesLeft).toBe(false);
    }

    for (const stepIdx of [1, 2]) {
      const shelfView = resolveView(stressDoc, stressLayout, stepIdx);
      const [up0, up1] = shelfView.phases[0] ?? [];
      const upBox0 = up0 && computePacketCalloutBox(up0);
      const upBox1 = up1 && computePacketCalloutBox(up1);
      // Each callout is beside its own rail: that matters more than a shared shelf, now that
      // no pointer joins a callout to its packet.
      expect(upBox0 && upBox1).toBeTruthy();
      if (!upBox0 || !upBox1) continue;
      const r0 = calloutRect(upBox0);
      const r1 = calloutRect(upBox1);
      const apart =
        r0.x + r0.width + CALLOUT_GAP <= r1.x ||
        r1.x + r1.width + CALLOUT_GAP <= r0.x ||
        r0.y + r0.height + CALLOUT_GAP <= r1.y ||
        r1.y + r1.height + CALLOUT_GAP <= r0.y;
      expect(apart).toBe(true);
    }
  });

  it('never covers a zone name, a node, an edge label or a rail, or sits by the wrong rail across all examples & templates', () => {
    const exampleFiles = [
      '01-infra-ha-failover.dav',
      '02-screen-flow-checkout.dav',
      '03-event-driven-async.dav',
      '04-enterprise-zero-trust-payment.dav',
      '05-sequence-payment-retry.dav',
      '06-lan-office-network.dav',
      '07-dynamic-architect-viewer.dav',
    ];
    const giantContainerDsl = `node ext "External Client" [icon: browser]
group cloud "Enterprise VPC" [color: blue] {
  node gw "Ingress" [icon: router]
  node r0 "Service A" [icon: api]
  node r1 "Service B" [icon: server]
  node r2 "Service C" [icon: function]
  node r3 "Service D" [icon: database]
  node sink "Audit Sink" [icon: storage]
}
step "Giant" {
  animate ext --> gw : "Ingress Call" [desc: "Crosses outer container border cleanly"]
  animate gw --> r2 : "Hop"
}
step "Mesh" {
  static gw --> r0
  static gw --> r1
  static gw --> r3
  static r2 --> sink
}
`;
    const dsls = [
      ...exampleFiles.map(readExample),
      ...SAMPLE_TEMPLATES.map((tpl) => tpl.dsl),
      giantContainerDsl,
    ];

    const giantDoc = parse(giantContainerDsl).document;
    const giantLayout = computeLayout(giantDoc);
    const cloudRect = giantLayout.groups.cloud;
    expect(cloudRect?.height).toBeGreaterThan(3 * NODE_SIZE.height);
    const giantView = resolveView(giantDoc, giantLayout, 0);
    const internalPkt = giantView.phases[1]?.[0];
    const internalBox = internalPkt && computePacketCalloutBox(internalPkt);
    // A rail deep inside a very tall zone has room beside it: its callout stays inside.
    if (cloudRect && internalBox)
      expect(rectContains(cloudRect, calloutRect(internalBox))).toBe(true);

    for (const dsl of dsls) {
      const { document: doc } = parse(dsl);
      const l = computeLayout(doc);
      doc.steps.forEach((_step, sIdx) => {
        const v = resolveView(doc, l, sIdx);
        for (const phase of v.phases) {
          const boxes = phase
            .map((pkt) => ({ pkt, box: computePacketCalloutBox(pkt) }))
            .filter((entry): entry is { pkt: Packet; box: NonNullable<typeof entry.box> } =>
              Boolean(entry.box),
            );

          // Zero parallel callout overlap
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              const a = boxes[i];
              const b = boxes[j];
              if (!a || !b) continue;
              const ra = calloutRect(a.box);
              const rb = calloutRect(b.box);
              const overlaps =
                ra.x < rb.x + rb.width + CALLOUT_GAP - 0.1 &&
                ra.x + ra.width + CALLOUT_GAP - 0.1 > rb.x &&
                ra.y < rb.y + rb.height + CALLOUT_GAP - 0.1 &&
                ra.y + ra.height + CALLOUT_GAP - 0.1 > rb.y;
              expect(overlaps).toBe(false);
            }
          }

          for (const { pkt, box } of boxes) {
            const r = calloutRect(box);
            const where = `step ${sIdx}: callout of ${pkt.from} > ${pkt.to}`;
            // Not over the strip that holds a zone's name, though it may lie across the
            // other borders of a zone.
            expect(covers(box, nameStrips(v)), `${where} over a zone name`).toBe(false);
            // Not over a station, a badge or a node's labels.
            expect(covers(box, nodeParts(v)), `${where} over a node`).toBe(false);
            // Not over the label of an edge of the step.
            const labels = v.edges.flatMap((e) =>
              e.label && e.labelAt ? [edgeLabelArea(e.label, e.labelAt)] : [],
            );
            expect(covers(box, labels), `${where} over an edge label`).toBe(false);

            // No rail of the step runs under the callout.
            const rails = [...v.edges.map((e) => e.path), ...phase.map((p) => p.path)];
            for (const rail of rails) {
              for (let i = 0; i <= 24; i++) {
                const p = pointAt(rail, i / 24);
                const inside =
                  p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height;
                expect(inside).toBe(false);
              }
            }

            // Among the packets of a phase, the callout is nearest its own rail.
            const nearest = (path: Packet['path']): number => {
              let best = Number.POSITIVE_INFINITY;
              for (let i = 0; i <= 32; i++) {
                const p = pointAt(path, i / 32);
                best = Math.min(
                  best,
                  Math.hypot(
                    Math.max(r.x - p.x, 0, p.x - (r.x + r.width)),
                    Math.max(r.y - p.y, 0, p.y - (r.y + r.height)),
                  ),
                );
              }
              return best;
            };
            for (const other of phase) {
              if (other === pkt || !computePacketCalloutBox(other)) continue;
              expect(nearest(pkt.path)).toBeLessThan(nearest(other.path));
            }
          }
        }
      });
    }
  }, 40_000);
});

describe('which line a callout is read as describing', () => {
  const route = (...points: Array<[number, number]>): Route => ({
    points: points.map(([x, y]) => ({ x, y })),
  });
  const gap = (r: Rect, rail: Route): number => {
    let best = Number.POSITIVE_INFINITY;
    for (let i = 0; i <= 60; i++) {
      const p = pointAt(rail, i / 60);
      best = Math.min(
        best,
        Math.hypot(
          Math.max(r.x - p.x, 0, p.x - (r.x + r.width)),
          Math.max(r.y - p.y, 0, p.y - (r.y + r.height)),
        ),
      );
    }
    return best;
  };

  it('sits no nearer another line of the step than its own, though a place by that line is closer', () => {
    // Above the rail is taken, as by labels, and so are both its ends, as by stations: the
    // nearest free place is under the next line down, where it would be read as that line's.
    const own = route([0, 100], [300, 100]);
    const below = route([0, 150], [300, 150]);
    const packet: Packet = {
      from: 'a',
      to: 'b',
      fromLabel: 'A',
      toLabel: 'B',
      label: 'Scan',
      color: DEFAULT_FLOW_COLOR,
      path: own,
      roundTrip: false,
      durationMs: 2000,
    };
    placePhaseCallouts([packet], {
      closed: [
        { x: -1000, y: -1000, width: 2300, height: 1070 },
        { x: -80, y: 70, width: 80, height: 60 },
        { x: 300, y: 70, width: 80, height: 60 },
      ],
      cells: [],
      zones: [],
      rails: [own, below],
    });
    const box = computePacketCalloutBox(packet);
    if (!box) throw new Error('no callout');
    expect(packet.calloutAt).toBeDefined();
    const r = calloutRect(box);
    expect(gap(r, own)).toBeLessThanOrEqual(gap(r, below));
  });

  it('sits by another line rather than have no place, where nothing nearer its own is free', () => {
    // Everything is taken but the room under the next line down.
    const own = route([0, 100], [300, 100]);
    const below = route([0, 150], [300, 150]);
    const packet: Packet = {
      from: 'a',
      to: 'b',
      fromLabel: 'A',
      toLabel: 'B',
      label: 'Scan',
      color: DEFAULT_FLOW_COLOR,
      path: own,
      roundTrip: false,
      durationMs: 2000,
    };
    placePhaseCallouts([packet], {
      closed: [
        { x: -1000, y: -1000, width: 2300, height: 1070 },
        { x: -1000, y: 70, width: 1000, height: 2000 },
        { x: 300, y: 70, width: 1000, height: 2000 },
      ],
      cells: [],
      zones: [],
      rails: [own, below],
    });
    const box = computePacketCalloutBox(packet);
    if (!box) throw new Error('no callout');
    // Placed by the search, not left above the middle of its rail.
    expect(packet.calloutAt).toBeDefined();
    const r = calloutRect(box);
    expect(r.y).toBeGreaterThan(150);
    expect(gap(r, below)).toBeLessThan(gap(r, own));
  });

  it('falls back to a free place when tight parallel rivals rule out every candidate', () => {
    // Three parallel rails: upper and lower bracket middle closely and extend slightly past both
    // ends, so every point in the plane is within OWN_RAIL_MARGIN (24) of being as close to upper
    // or lower as to middle. Without the rival fallback, middle's callout would be unplaced and
    // land on the closed node body above its midpoint.
    const upper = route([-20, 75], [320, 75]);
    const middle = route([0, 100], [300, 100]);
    const lower = route([-20, 125], [320, 125]);
    const makePacket = (to: string, label: string, path: Route): Packet => ({
      from: 'hub',
      to,
      fromLabel: 'Hub',
      toLabel: to,
      label,
      color: DEFAULT_FLOW_COLOR,
      path,
      roundTrip: false,
      durationMs: 2000,
    });
    const upperPkt = makePacket('u', 'Upper Flow', upper);
    const midPkt = makePacket('m', 'Middle Flow', middle);
    const lowerPkt = makePacket('l', 'Lower Flow', lower);
    const closed: Rect[] = [
      // Closed node body right where the unplaced midpoint fallback (y = 100 - 26 - h) would sit.
      { x: 90, y: 20, width: 120, height: 55 },
    ];
    placePhaseCallouts([upperPkt, midPkt, lowerPkt], {
      closed,
      cells: [],
      zones: [],
      rails: [upper, middle, lower],
    });
    expect(midPkt.calloutAt).toBeDefined();
    const boxes = [upperPkt, midPkt, lowerPkt].map((p) => {
      const box = computePacketCalloutBox(p);
      if (!box) throw new Error(`no callout for ${p.to}`);
      return calloutRect(box);
    });
    const midRect = boxes[1];
    if (!midRect) throw new Error('missing middle rect');
    for (const area of closed) expect(rectOverlaps(midRect, area)).toBe(false);
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        if (a && b) expect(rectOverlaps(a, b)).toBe(false);
      }
    }
    for (const rail of [upper, middle, lower]) {
      expect(gap(midRect, rail)).toBeGreaterThanOrEqual(11.9);
    }
  });

  it('keeps strict rival separation whenever a rival-respecting place exists within reach', () => {
    // A place below rival is only ~67 units from own (violating the rival rule), while the only
    // rival-respecting place is 480 units above own (still inside the 600 reach). Because a
    // strict place exists, own must not fall back to the closer spot beside rival.
    const own = route([0, 100], [300, 100]);
    const rival = route([0, 145], [300, 145]);
    const ownPkt: Packet = {
      from: 'a',
      to: 'b',
      fromLabel: 'A',
      toLabel: 'B',
      label: 'Primary',
      color: DEFAULT_FLOW_COLOR,
      path: own,
      roundTrip: false,
      durationMs: 2000,
    };
    const rivalPkt: Packet = {
      from: 'c',
      to: 'd',
      fromLabel: 'C',
      toLabel: 'D',
      label: 'Secondary',
      color: DEFAULT_FLOW_COLOR,
      path: rival,
      roundTrip: false,
      durationMs: 2000,
    };
    placePhaseCallouts([ownPkt, rivalPkt], {
      closed: [
        { x: -1000, y: -380, width: 2300, height: 465 },
        { x: -1000, y: -380, width: 1000, height: 2400 },
        { x: 300, y: -380, width: 1000, height: 2400 },
      ],
      cells: [],
      zones: [],
      rails: [own, rival],
    });
    const ownBox = computePacketCalloutBox(ownPkt);
    const rivalBox = computePacketCalloutBox(rivalPkt);
    if (!ownBox || !rivalBox) throw new Error('missing callout');
    expect(ownPkt.calloutAt).toBeDefined();
    expect(rivalPkt.calloutAt).toBeDefined();
    const ownRect = calloutRect(ownBox);
    const rivalRect = calloutRect(rivalBox);
    expect(ownRect.y + ownRect.height).toBeLessThanOrEqual(-380);
    expect(gap(ownRect, rival)).toBeGreaterThanOrEqual(gap(ownRect, own) + 23.9);
    expect(gap(rivalRect, own)).toBeGreaterThanOrEqual(gap(rivalRect, rival) + 23.9);
    expect(rectOverlaps(ownRect, rivalRect)).toBe(false);
  });
});

describe('the border of a zone', () => {
  it('is crossed for a place 20 units closer to the rail', () => {
    // A rail 28 units above the bottom of its zone, closed above and at both ends: inside the
    // zone below it there is no room, so the callout either lies across the bottom border, 24
    // units from its rail, or keeps clear of the zone, 44 units from it. That is worth a cost
    // of 12 for the border; it would not be worth 30.
    const own: Route = {
      points: [
        { x: 100, y: 120 },
        { x: 300, y: 120 },
      ],
    };
    const packet: Packet = {
      from: 'a',
      to: 'b',
      fromLabel: 'A',
      toLabel: 'B',
      label: 'Scan',
      color: DEFAULT_FLOW_COLOR,
      path: own,
      roundTrip: false,
      durationMs: 2000,
    };
    placePhaseCallouts([packet], {
      closed: [
        { x: -1000, y: -1000, width: 2400, height: 1100 },
        { x: -1000, y: 100, width: 1080, height: 2000 },
        { x: 320, y: 100, width: 1000, height: 2000 },
      ],
      cells: [],
      zones: [{ x: 0, y: 0, width: 400, height: 148 }],
      rails: [own],
    });
    const at = packet.calloutAt;
    if (!at) throw new Error('no place');
    expect(at.y).toBeLessThan(148);
  });
});

describe('exactness and determinism of accelerated callout placement', () => {
  const route = (...points: Array<[number, number]>): Route => ({
    points: points.map(([x, y]) => ({ x, y })),
  });
  const makePacket = (to: string, label: string, path: Route): Packet => ({
    from: 'src',
    to,
    fromLabel: 'Src',
    toLabel: to,
    label,
    color: DEFAULT_FLOW_COLOR,
    path,
    roundTrip: false,
    durationMs: 2000,
  });

  it('stays deterministic across repeated calls, cached rails, duplicated rails, and negative cell boundaries', () => {
    // Place rails and closed obstacles directly on 64px spatial-grid boundaries (including negative
    // coordinates) with a mix of rival, alongside, and unrelated step rails.
    const r0 = route([-128, -64], [0, -64], [0, 0], [192, 0]);
    const r1 = route([-128, -64], [0, -64], [0, 0], [192, 0]); // alongside r0
    const r2 = route([-64, 64], [192, 64]);
    const r3 = route([-64, 128], [192, 128]);
    const extra = route([-64, 192], [256, 192]);
    const closed: Rect[] = [
      { x: -64, y: -128, width: 64, height: 64 },
      { x: 64, y: -64, width: 64, height: 64 },
      { x: 0, y: 64, width: 64, height: 64 },
    ];
    const cells: Rect[] = [{ x: -128, y: 0, width: 64, height: 64 }];
    const zones: Rect[] = [{ x: -192, y: -192, width: 512, height: 448 }];
    const dimmedBodies: Rect[] = [{ x: 128, y: -128, width: 64, height: 64 }];

    const runWith = (cloneAll: boolean, duplicateRails: boolean) => {
      const mk = (r: Route) => (cloneAll ? { points: r.points.map((p) => ({ ...p })) } : r);
      const p0 = makePacket('a', 'Primary Call', mk(r0));
      const p1 = makePacket('b', 'Alongside Reply', mk(r1));
      const p2 = makePacket('c', 'Parallel One', mk(r2));
      const p3 = makePacket('d', 'Parallel Two', mk(r3));
      const phase = [p0, p1, p2, p3];
      const baseRails = [p0.path, p1.path, p2.path, p3.path, mk(extra)];
      const around = {
        closed: cloneAll ? closed.map((c) => ({ ...c })) : closed,
        cells,
        zones,
        dimmedBodies,
        rails: duplicateRails ? [...baseRails, ...baseRails] : baseRails,
      };
      placePhaseCallouts(phase, around);
      return phase.map((p) => p.calloutAt);
    };

    const cold = runWith(true, false);
    const warm = runWith(false, false);
    const warmAgain = runWith(false, false);
    const deduped = runWith(false, true);
    for (const at of cold) expect(at).toBeDefined();
    expect(warm).toEqual(cold);
    expect(warmAgain).toEqual(cold);
    expect(deduped).toEqual(cold);
  });

  it('preserves leveling, byOther fallback, and tight parallel fallback deterministically', () => {
    // 1. Leveling: two side-by-side parallel rails offset by 8px so moving the second callout away
    //    from its own rail to align with the first stays free and within LEVEL_REACH and LEVEL_COST.
    const leftRail = route([0, 100], [180, 100]);
    const rightRail = route([360, 92], [540, 92]);
    const runLevel = (fresh: boolean) => {
      const l = fresh ? { points: leftRail.points.map((p) => ({ ...p })) } : leftRail;
      const r = fresh ? { points: rightRail.points.map((p) => ({ ...p })) } : rightRail;
      const p0 = makePacket('l', 'Left', l);
      const p1 = makePacket('r', 'Right', r);
      placePhaseCallouts([p0, p1], { closed: [], cells: [], zones: [], rails: [l, r] });
      return [p0.calloutAt, p1.calloutAt] as const;
    };
    const [lvl0, lvl1] = runLevel(true);
    expect(lvl0).toBeDefined();
    expect(lvl1).toBeDefined();
    expect(lvl1?.y).toBe(lvl0?.y);
    expect(runLevel(false)).toEqual([lvl0, lvl1]);

    // 2. byOther placement: only room is past another step line; fresh and cached runs match.
    const ownLine = route([0, 100], [300, 100]);
    const otherLine = route([0, 150], [300, 150]);
    const byOtherClosed: Rect[] = [
      { x: -1000, y: -1000, width: 2300, height: 1070 },
      { x: -1000, y: 70, width: 1000, height: 2000 },
      { x: 300, y: 70, width: 1000, height: 2000 },
    ];
    const runByOther = (fresh: boolean) => {
      const o = fresh ? { points: ownLine.points.map((p) => ({ ...p })) } : ownLine;
      const t = fresh ? { points: otherLine.points.map((p) => ({ ...p })) } : otherLine;
      const p = makePacket('b', 'Scan', o);
      placePhaseCallouts([p], {
        closed: fresh ? byOtherClosed.map((c) => ({ ...c })) : byOtherClosed,
        cells: [],
        zones: [],
        rails: [o, t],
      });
      return p.calloutAt;
    };
    const byOtherCold = runByOther(true);
    expect(byOtherCold).toBeDefined();
    expect(byOtherCold?.y).toBeGreaterThan(150);
    expect(runByOther(false)).toEqual(byOtherCold);

    // 3. Tight parallel fallback + leveling: four densely packed parallel rails where inner rails
    //    cannot keep OWN_RAIL_MARGIN from their neighbours, forcing the fallback path.
    const denseRails = [0, 24, 48, 72].map((dy) => route([-20, 100 + dy], [320, 100 + dy]));
    const runDense = (fresh: boolean) => {
      const rails = denseRails.map((r) =>
        fresh ? { points: r.points.map((p) => ({ ...p })) } : r,
      );
      const phase = rails.map((r, i) => makePacket(`n${i}`, `Flow ${i}`, r));
      placePhaseCallouts(phase, {
        closed: [{ x: 100, y: 15, width: 100, height: 60 }],
        cells: [],
        zones: [],
        rails,
      });
      return phase;
    };
    const denseCold = runDense(true);
    const denseWarm = runDense(false);
    expect(denseWarm.map((p) => p.calloutAt)).toEqual(denseCold.map((p) => p.calloutAt));
    const denseRects = denseCold.map((p) => {
      expect(p.calloutAt).toBeDefined();
      const box = computePacketCalloutBox(p);
      if (!box) throw new Error('expected callout box');
      return calloutRect(box);
    });
    for (let i = 0; i < denseRects.length; i++) {
      for (let j = i + 1; j < denseRects.length; j++) {
        expect(rectOverlaps(denseRects[i] as Rect, denseRects[j] as Rect)).toBe(false);
      }
    }

    // 3. Multi-phase real diagram with labels on & off stays identical across fresh and warm calls.
    const doc = parse(readExample('04-enterprise-zero-trust-payment.dav')).document;
    const layoutA = computeLayout(doc);
    const layoutB = computeLayout(doc);
    for (const showLabels of [false, true]) {
      for (let s = 0; s < doc.steps.length; s++) {
        const viewA = resolveView(doc, layoutA, s, showLabels ? { showLabels: true } : undefined);
        const viewB = resolveView(doc, layoutB, s, showLabels ? { showLabels: true } : undefined);
        const coords = (v: typeof viewA) => v.phases.map((ph) => ph.map((p) => p.calloutAt));
        expect(coords(viewB)).toEqual(coords(viewA));
      }
    }
  });

  // The recorded places hang on where the layout puts the nodes: a change to the layout alone
  // (none in this folder's calloutPlace.ts, callout.ts or railSamples.ts) asks for a new record.
  it('places every callout where it is recorded, in all views of the 17 diagrams of the repository', () => {
    type GoldenCoords = Record<
      string,
      {
        off: Array<Array<Array<[number, number] | null>>>;
        on: Array<Array<Array<[number, number] | null>>>;
      }
    >;
    const golden = JSON.parse(
      readFileSync(resolve(__dirname, 'calloutPlace.golden.json'), 'utf8'),
    ) as GoldenCoords;

    const examplesDir = resolve(__dirname, '../../../../../examples');
    const diagrams: Array<readonly [string, string]> = [
      ...readdirSync(examplesDir)
        .filter((f) => f.endsWith('.dav'))
        .sort()
        .map((f) => [`examples/${f}`, readExample(f)] as const),
      ...LARGE_DIAGRAMS.map(([name, dsl]) => [`fixtures/${name}`, dsl] as const),
    ];
    expect(diagrams).toHaveLength(17);
    expect(Object.keys(golden).sort()).toEqual(diagrams.map(([key]) => key).sort());

    const was = measureCalloutsWith(null);
    let totalViews = 0;
    let totalPackets = 0;
    try {
      for (const [key, dsl] of diagrams) {
        const doc = parse(dsl).document;
        const layout = computeLayout(doc);
        const order: Array<number | null> = [null, ...doc.steps.map((_, i) => i)];
        const collect = (showLabels: boolean) =>
          order.map((step) => {
            totalViews++;
            const view = resolveView(
              doc,
              layout,
              step,
              showLabels ? { showLabels: true } : undefined,
            );
            return view.phases.map((phase) =>
              phase.map((p): [number, number] | null => {
                totalPackets++;
                return p.calloutAt ? [p.calloutAt.x, p.calloutAt.y] : null;
              }),
            );
          });
        expect({ off: collect(false), on: collect(true) }, key).toEqual(golden[key]);
      }
    } finally {
      measureCalloutsWith(was);
    }
    expect(totalViews).toBe(156);
    expect(totalPackets).toBe(700);
  }, 80_000);

  it('does not cache around.closed by array reference when obstacles are updated between calls', () => {
    const rail = route([0, 100], [200, 100]);
    const closed: Rect[] = [];
    const first = makePacket('a', 'Call', rail);
    placePhaseCallouts([first], { closed, cells: [], zones: [], rails: [rail] });
    const firstBox = computePacketCalloutBox(first);
    if (!first.calloutAt || !firstBox) throw new Error('expected placed callout');
    const firstRect = calloutRect(firstBox);
    // Block the exact spot taken on the first call by mutating the same `closed` array in place.
    closed.push(firstRect);
    const second = makePacket('a', 'Call', rail);
    placePhaseCallouts([second], { closed, cells: [], zones: [], rails: [rail] });
    const secondBox = computePacketCalloutBox(second);
    if (!second.calloutAt || !secondBox) throw new Error('expected placed callout');
    expect(rectOverlaps(calloutRect(secondBox), firstRect)).toBe(false);
  });

  /** What `freedom` rules a place out by, place by place. */
  const referenceBlocked = (
    rect: Rect,
    closed: readonly Rect[],
    taken: readonly Rect[],
    rails: readonly { points: readonly Point[]; bounds: ReturnType<typeof boundsOfPoints> }[],
  ): boolean => {
    if (closed.some((area) => rectOverlaps(rect, area))) return true;
    const spaced = expandRect(rect, CALLOUT_CLEARANCE);
    if (taken.some((other) => rectOverlaps(spaced, other))) return true;
    if (sampleInRect(rails, expandRect(rect, RAIL_CLEARANCE))) return true;
    return false;
  };

  const checkMask = (
    xs: readonly number[],
    ys: readonly number[],
    size: { width: number; height: number },
    closed: readonly Rect[],
    taken: readonly Rect[],
    rawRails: readonly (readonly Point[])[],
    label: string,
  ): { blocked: number; free: number } => {
    const rails = rawRails.map((points) => ({ points, bounds: boundsOfPoints(points) }));
    const mask = buildBlockedMask(xs, ys, size, closed, taken, rails);
    const stride = xs.length + 1;
    expect(mask.length, label).toBe((ys.length + 1) * stride);
    let blocked = 0;
    let free = 0;
    for (let r = 0; r < ys.length; r++) {
      const y = ys[r] as number;
      for (let c = 0; c < xs.length; c++) {
        const x = xs[c] as number;
        const count = mask[r * stride + c] as number;
        expect(count, `${label} non-negative at (${c},${r})`).toBeGreaterThanOrEqual(0);
        const rect: Rect = { x, y, width: size.width, height: size.height };
        const expected = referenceBlocked(rect, closed, taken, rails);
        expect(count > 0, `${label} mismatch at (${c},${r})=(${x},${y})`).toBe(expected);
        if (expected) blocked++;
        else free++;
      }
    }
    return { blocked, free };
  };

  it('marks the exact same lattice points as closed, taken, and rail-sample checks across boundaries and seeded random inputs', () => {
    // 1. lattice() matches the exact floating-point accumulation of `for (v = from; v <= to; v += 10)`.
    for (const [from, to] of [
      [-137.3, 84.9],
      [-64, 64],
      [0.1 + 0.2, 100.3],
      [50, 40],
    ] as const) {
      const expected: number[] = [];
      for (let v = from; v <= to; v += 10) expected.push(v);
      expect(lattice(from, to)).toEqual(expected);
    }

    // 2. Empty sets, empty lattice axes, and empty-point rails.
    const emptyXs = lattice(10, 0);
    const emptyYs = lattice(10, 0);
    const smallXs = lattice(-120, 40);
    const smallYs = lattice(-80, 30);
    const sz = { width: 83.4, height: 47.6 };
    checkMask(
      emptyXs,
      smallYs,
      sz,
      [{ x: -200, y: -200, width: 500, height: 500 }],
      [],
      [],
      'empty-x',
    );
    checkMask(
      smallXs,
      emptyYs,
      sz,
      [{ x: -200, y: -200, width: 500, height: 500 }],
      [],
      [],
      'empty-y',
    );
    const emptyRes = checkMask(smallXs, smallYs, sz, [], [], [[]], 'empty-obstacles');
    expect(emptyRes.blocked).toBe(0);
    expect(emptyRes.free).toBe(smallXs.length * smallYs.length);

    // 3. Exact-touching boundaries (===) and ±1e-9 perturbations on negative & fractional coords,
    //    for closed (pad 0), taken (pad CALLOUT_CLEARANCE), and rail samples (pad RAIL_CLEARANCE),
    //    including full-grid and rail-prefilter boundary points.
    const bXs = lattice(-137.3, 12.7);
    const bYs = lattice(-89.7, 30.3);
    const xFirst = bXs[0] as number;
    const xMid = bXs[Math.floor(bXs.length / 2)] as number;
    const xLast = bXs[bXs.length - 1] as number;
    const yFirst = bYs[0] as number;
    const yMid = bYs[Math.floor(bYs.length / 2)] as number;
    const yLast = bYs[bYs.length - 1] as number;
    const eps = 1e-9;

    const deltas = [-eps, 0, eps];
    for (const d of deltas) {
      // Closed touching left/right/top/bottom of target cell, plus zero-width/zero-height rects.
      checkMask(
        bXs,
        bYs,
        sz,
        [
          { x: xMid - 40, y: yMid, width: 40 + d, height: sz.height },
          { x: xMid + sz.width + d, y: yMid, width: 40, height: sz.height },
          { x: xMid, y: yMid - 30, width: sz.width, height: 30 + d },
          { x: xMid, y: yMid + sz.height + d, width: sz.width, height: 30 },
          { x: xFirst + d, y: yFirst + d, width: 0, height: sz.height },
          { x: xLast + sz.width + d, y: yLast + sz.height + d, width: 10, height: 0 },
        ],
        [],
        [],
        `closed-boundary(${d})`,
      );

      // Taken touching expanded CALLOUT_CLEARANCE edges (and exact arithmetic t - pad + span).
      const takenNearX = xMid - CALLOUT_CLEARANCE;
      const takenFarX = takenNearX + (sz.width + CALLOUT_CLEARANCE * 2);
      const takenNearY = yMid - CALLOUT_CLEARANCE;
      const takenFarY = takenNearY + (sz.height + CALLOUT_CLEARANCE * 2);
      checkMask(
        bXs,
        bYs,
        sz,
        [],
        [
          { x: takenNearX - 25, y: yMid, width: 25 + d, height: 20 },
          { x: takenFarX + d, y: yMid, width: 25, height: 20 },
          { x: xMid, y: takenNearY - 25, width: 20, height: 25 + d },
          { x: xMid, y: takenFarY + d, width: 20, height: 25 },
        ],
        [],
        `taken-boundary(${d})`,
      );

      // Rail samples touching RAIL_CLEARANCE edges, lattice outer prefilter bounds, and the lines of
      // a 64-unit grid (the samples were once looked up in one).
      const leftBound = xFirst - RAIL_CLEARANCE;
      const rightBound = xLast - RAIL_CLEARANCE + (sz.width + RAIL_CLEARANCE * 2);
      const topBound = yFirst - RAIL_CLEARANCE;
      const bottomBound = yLast - RAIL_CLEARANCE + (sz.height + RAIL_CLEARANCE * 2);
      const railNearX = xMid - RAIL_CLEARANCE;
      const railFarX = railNearX + (sz.width + RAIL_CLEARANCE * 2);
      const railNearY = yMid - RAIL_CLEARANCE;
      const railFarY = railNearY + (sz.height + RAIL_CLEARANCE * 2);
      checkMask(
        bXs,
        bYs,
        sz,
        [],
        [],
        [
          [
            { x: leftBound + d, y: yMid + 10 },
            { x: rightBound + d, y: yMid + 10 },
            { x: xMid + 10, y: topBound + d },
            { x: xMid + 10, y: bottomBound + d },
          ],
          [
            { x: railNearX + d, y: yMid + 5 },
            { x: railFarX + d, y: yMid + 5 },
            { x: xMid + 5, y: railNearY + d },
            { x: xMid + 5, y: railFarY + d },
          ],
          [
            { x: -128 + d, y: -64 + d },
            { x: -64 + d, y: 0 + d },
            { x: 0 + d, y: 64 + d },
          ],
        ],
        `rail-boundary(${d})`,
      );
    }

    // 4. Overlapping obstacles covering shared cells and all 4 corners/sentinel borders.
    const overlapRes = checkMask(
      bXs,
      bYs,
      sz,
      [
        { x: xFirst - 50, y: yFirst - 50, width: 500, height: 500 },
        { x: xFirst - 50, y: yFirst - 50, width: 500, height: 500 },
        { x: xMid, y: yMid, width: 30, height: 30 },
      ],
      [
        { x: xMid - 5, y: yMid - 5, width: 40, height: 40 },
        { x: xMid, y: yMid, width: 40, height: 40 },
      ],
      [
        [
          { x: xFirst, y: yFirst },
          { x: xMid, y: yMid },
          { x: xLast + sz.width, y: yLast + sz.height },
        ],
      ],
      'overlapping-all',
    );
    expect(overlapRes.blocked).toBe(bXs.length * bYs.length);

    // 5. Deterministic seeded randomized equivalence across 60 trials.
    let state = 0x5eeda11c;
    const rand = (): number => {
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const range = (lo: number, hi: number): number => lo + rand() * (hi - lo);
    const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T;

    let totalBlocked = 0;
    let totalFree = 0;
    for (let trial = 0; trial < 60; trial++) {
      const fractional = trial % 2 === 1;
      const snap = (v: number) => (fractional ? v : Math.round(v));
      const fromX = snap(range(-350, 150));
      const fromY = snap(range(-350, 150));
      const cols = 1 + Math.floor(rand() * 28);
      const rows = 1 + Math.floor(rand() * 28);
      const xs = lattice(fromX, fromX + (cols - 1) * 10 + (fractional ? range(0, 9.9) : 0));
      const ys = lattice(fromY, fromY + (rows - 1) * 10 + (fractional ? range(0, 9.9) : 0));
      const size = { width: snap(range(20, 220)), height: snap(range(16, 150)) };
      const minX = (xs[0] as number) - 80;
      const maxX = (xs[xs.length - 1] as number) + size.width + 80;
      const minY = (ys[0] as number) - 80;
      const maxY = (ys[ys.length - 1] as number) + size.height + 80;

      const closed: Rect[] = [];
      const closedCount = Math.floor(rand() * 10);
      for (let i = 0; i < closedCount; i++) {
        if (rand() < 0.35) {
          // Snap one edge onto a lattice boundary ±{−1e−9, 0, +1e−9}.
          const tx = pick(xs);
          const ty = pick(ys);
          const d = pick(deltas);
          const w = snap(range(0, 90));
          const h = snap(range(0, 90));
          closed.push({
            x: rand() < 0.5 ? tx - w + d : tx + size.width + d,
            y: rand() < 0.5 ? ty - h + d : ty + d,
            width: w,
            height: h,
          });
        } else {
          closed.push({
            x: snap(range(minX, maxX)),
            y: snap(range(minY, maxY)),
            width: snap(range(0, 140)),
            height: snap(range(0, 120)),
          });
        }
      }

      const taken: Rect[] = [];
      const takenCount = Math.floor(rand() * 6);
      for (let i = 0; i < takenCount; i++) {
        if (rand() < 0.35) {
          const tx = pick(xs);
          const ty = pick(ys);
          const d = pick(deltas);
          const w = snap(range(10, 110));
          const h = snap(range(10, 80));
          const nearX = tx - CALLOUT_CLEARANCE;
          const farX = nearX + (size.width + CALLOUT_CLEARANCE * 2);
          taken.push({
            x: rand() < 0.5 ? nearX - w + d : farX + d,
            y: ty - CALLOUT_CLEARANCE + d,
            width: w,
            height: h,
          });
        } else {
          taken.push({
            x: snap(range(minX, maxX)),
            y: snap(range(minY, maxY)),
            width: snap(range(10, 140)),
            height: snap(range(10, 100)),
          });
        }
      }

      const rawRails: Point[][] = [];
      const railCount = Math.floor(rand() * 6);
      for (let i = 0; i < railCount; i++) {
        const ptCount = Math.floor(rand() * 18);
        const pts: Point[] = [];
        for (let j = 0; j < ptCount; j++) {
          if (rand() < 0.3) {
            const tx = pick(xs);
            const ty = pick(ys);
            const d = pick(deltas);
            const nearX = tx - RAIL_CLEARANCE;
            const farX = nearX + (size.width + RAIL_CLEARANCE * 2);
            const nearY = ty - RAIL_CLEARANCE;
            const farY = nearY + (size.height + RAIL_CLEARANCE * 2);
            pts.push({
              x: rand() < 0.5 ? nearX + d : farX + d,
              y: rand() < 0.5 ? nearY + d : farY + d,
            });
          } else {
            pts.push({ x: snap(range(minX, maxX)), y: snap(range(minY, maxY)) });
          }
        }
        rawRails.push(pts);
      }

      const res = checkMask(xs, ys, size, closed, taken, rawRails, `random-trial-${trial}`);
      totalBlocked += res.blocked;
      totalFree += res.free;
    }
    expect(totalBlocked).toBeGreaterThan(1000);
    expect(totalFree).toBeGreaterThan(1000);
  });

  it('matches original predicates at 1-ulp float-association, prefilter, and iterative-lattice boundaries', () => {
    const f64 = new Float64Array(1);
    const i64 = new BigInt64Array(f64.buffer);
    const nextUp = (x: number): number => {
      if (Number.isNaN(x) || x === Number.POSITIVE_INFINITY) return x;
      if (x === 0) return Number.MIN_VALUE;
      f64[0] = x;
      i64[0] = (i64[0] as bigint) + (x > 0 ? 1n : -1n);
      return f64[0] as number;
    };
    const nextDown = (x: number): number => -nextUp(-x);
    const fitSpan = (origin: number, approx: number, target: number): number => {
      let span = approx;
      for (let g = 0; g < 16 && origin + span !== target; g++) {
        span = origin + span < target ? nextUp(span) : nextDown(span);
      }
      return span;
    };

    // 1. Iterative addition (`v += 10`) vs multiplication (`from + i * 10`): `lattice(12.34, 300)`
    //    diverges by 1 ulp starting at index 25 (262.34000000000003 vs 262.34).
    const iterXs = lattice(12.34, 300);
    const iterExpected: number[] = [];
    for (let v = 12.34; v <= 300; v += 10) iterExpected.push(v);
    expect(iterXs).toEqual(iterExpected);
    expect(iterXs).toHaveLength(29);
    const mulAt25 = 12.34 + 25 * 10;
    const iterAt25 = iterXs[25] as number;
    expect(iterAt25).not.toBe(mulAt25);
    expect(iterAt25).toBe(nextUp(mulAt25));

    // A closed obstacle ending at `iterAt25` touches (does not overlap) the iterative lattice point
    // at index 25, whereas a multiplied lattice (`mulAt25 < iterAt25`) would falsely mark it blocked.
    const iterYs = lattice(0, 20);
    const iterSize = { width: 40, height: 20 };
    const touchIter25: Rect = {
      x: iterAt25 - 30,
      y: 0,
      width: fitSpan(iterAt25 - 30, 30, iterAt25),
      height: 20,
    };
    expect(touchIter25.x + touchIter25.width).toBe(iterAt25);
    checkMask(iterXs, iterYs, iterSize, [touchIter25], [], [], 'lattice-iter-vs-mul-touch');
    const iterStride = iterXs.length + 1;
    const touchMask = buildBlockedMask(iterXs, iterYs, iterSize, [touchIter25], [], []);
    expect(touchMask[25]).toBe(0);
    const mulTouchMask = buildBlockedMask(
      iterXs.map((_, i) => 12.34 + i * 10),
      iterYs,
      iterSize,
      [touchIter25],
      [],
      [],
    );
    expect(mulTouchMask[25]).toBeGreaterThan(0);

    const crossIter25: Rect = {
      x: iterAt25 - 30,
      y: 0,
      width: fitSpan(iterAt25 - 30, 30, nextUp(iterAt25)),
      height: 20,
    };
    checkMask(iterXs, iterYs, iterSize, [crossIter25], [], [], 'lattice-iter-vs-mul-cross');
    const crossMask = buildBlockedMask(iterXs, iterYs, iterSize, [crossIter25], [], []);
    expect(crossMask[25]).toBeGreaterThan(0);
    expect(crossMask[iterStride + 25]).toBeGreaterThan(0);

    // 2. Deterministic 1-ulp float-association witnesses:
    //    `expandRect` computes `(t - pad) + (dim + pad * 2)`. Reassociating to `t + (span - pad)`
    //    (`assoc-1`) or `(t + span) - pad` (`assoc-2`) shifts the far edge by >= 1 ulp.
    const assocCases: Array<{
      label: string;
      kind: 'taken' | 'rail';
      pad: number;
      v: number;
      dim: number;
    }> = [
      { label: 'taken-assoc-lt', kind: 'taken', pad: CALLOUT_CLEARANCE, v: -499.7, dim: 20.1 },
      { label: 'taken-assoc1-gt', kind: 'taken', pad: CALLOUT_CLEARANCE, v: -127.7, dim: 32.1 },
      { label: 'taken-assoc2-gt', kind: 'taken', pad: CALLOUT_CLEARANCE, v: -318.7, dim: 31.1 },
      { label: 'rail-assoc-lt', kind: 'rail', pad: RAIL_CLEARANCE, v: -31.7, dim: 20.1 },
      { label: 'rail-assoc1-gt', kind: 'rail', pad: RAIL_CLEARANCE, v: -127.7, dim: 40.1 },
      { label: 'rail-assoc2-gt', kind: 'rail', pad: RAIL_CLEARANCE, v: -318.7, dim: 39.1 },
    ];
    for (const tc of assocCases) {
      const span = tc.dim + tc.pad * 2;
      const expanded = expandRect({ x: tc.v, y: tc.v, width: tc.dim, height: tc.dim }, tc.pad);
      const exactFar = expanded.x + expanded.width;
      const assoc1 = tc.v + (span - tc.pad);
      const assoc2 = tc.v + span - tc.pad;
      expect(assoc1 !== exactFar || assoc2 !== exactFar, tc.label).toBe(true);

      // Put `tc.v` at the LAST lattice coordinate too so rail prefilter `right`/`bottom` must also
      // preserve `(t - pad) + span` association.
      const axis = [tc.v - 20, tc.v - 10, tc.v];
      expect(axis[axis.length - 1]).toBe(tc.v);
      const size = { width: tc.dim, height: tc.dim };
      const probeCoords = [
        ...new Set([exactFar, nextDown(exactFar), nextUp(exactFar), assoc1, assoc2]),
      ];
      for (const edge of probeCoords) {
        if (tc.kind === 'taken') {
          checkMask(
            axis,
            axis,
            size,
            [],
            [
              { x: edge, y: tc.v, width: 20, height: tc.dim },
              { x: tc.v, y: edge, width: tc.dim, height: 20 },
            ],
            [],
            `${tc.label}-edge(${edge})`,
          );
        } else {
          const midY = tc.v + tc.dim / 2;
          const midX = tc.v + tc.dim / 2;
          checkMask(
            axis,
            axis,
            size,
            [],
            [],
            [[{ x: edge, y: midY }], [{ x: midX, y: edge }]],
            `${tc.label}-pt(${edge})`,
          );
        }
      }
    }

    // 3. Deterministic 1-ulp rail prefilter boundaries on all 4 outer sides (both single-point
    //    rails testing the rail-bounds skip and multi-point rails testing the per-point check).
    const preXs = lattice(-137.3, 12.7);
    const preYs = lattice(-89.7, 30.3);
    const preSize = { width: 83.4, height: 47.6 };
    const firstExpanded = expandRect(
      { x: preXs[0] as number, y: preYs[0] as number, ...preSize },
      RAIL_CLEARANCE,
    );
    const lastExpanded = expandRect(
      {
        x: preXs[preXs.length - 1] as number,
        y: preYs[preYs.length - 1] as number,
        ...preSize,
      },
      RAIL_CLEARANCE,
    );
    const preLeft = firstExpanded.x;
    const preRight = lastExpanded.x + lastExpanded.width;
    const preTop = firstExpanded.y;
    const preBottom = lastExpanded.y + lastExpanded.height;
    const midY = (preYs[Math.floor(preYs.length / 2)] as number) + preSize.height / 2;
    const midX = (preXs[Math.floor(preXs.length / 2)] as number) + preSize.width / 2;
    const insidePt: Point = { x: midX, y: midY };

    const prefilterProbes: Array<{
      label: string;
      outside: Point;
      inside1Ulp: Point;
      cell: [number, number];
    }> = [
      {
        label: 'left',
        outside: { x: preLeft, y: midY },
        inside1Ulp: { x: nextUp(preLeft), y: midY },
        cell: [0, Math.floor(preYs.length / 2)],
      },
      {
        label: 'right',
        outside: { x: preRight, y: midY },
        inside1Ulp: { x: nextDown(preRight), y: midY },
        cell: [preXs.length - 1, Math.floor(preYs.length / 2)],
      },
      {
        label: 'top',
        outside: { x: midX, y: preTop },
        inside1Ulp: { x: midX, y: nextUp(preTop) },
        cell: [Math.floor(preXs.length / 2), 0],
      },
      {
        label: 'bottom',
        outside: { x: midX, y: preBottom },
        inside1Ulp: { x: midX, y: nextDown(preBottom) },
        cell: [Math.floor(preXs.length / 2), preYs.length - 1],
      },
    ];
    const preStride = preXs.length + 1;
    for (const probe of prefilterProbes) {
      // Single-point rail hits both rail-bounds skip and point filter at exact 1-ulp edge.
      checkMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [[probe.outside]],
        `prefilter-single-out-${probe.label}`,
      );
      checkMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [[probe.inside1Ulp]],
        `prefilter-single-in-${probe.label}`,
      );
      // Multi-point rail (spanning inside lattice) ensures point filter alone is also 1-ulp exact.
      checkMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [[probe.outside, insidePt]],
        `prefilter-multi-out-${probe.label}`,
      );
      checkMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [[probe.inside1Ulp, insidePt]],
        `prefilter-multi-in-${probe.label}`,
      );
      const [col, row] = probe.cell;
      const outMask = buildBlockedMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [{ points: [probe.outside], bounds: boundsOfPoints([probe.outside]) }],
      );
      const inMask = buildBlockedMask(
        preXs,
        preYs,
        preSize,
        [],
        [],
        [{ points: [probe.inside1Ulp], bounds: boundsOfPoints([probe.inside1Ulp]) }],
      );
      expect(outMask[row * preStride + col], `${probe.label} at boundary`).toBe(0);
      expect(inMask[row * preStride + col], `${probe.label} 1-ulp inside`).toBeGreaterThan(0);
    }

    // 4. Adversarial seeded randomized test: every edge sits on, or 1-2 ulps from, the exact
    //    boundaries produced by `expandRect`, `rectOverlaps`, and `sampleInRect`.
    let state = 20261207 >>> 0;
    const rand = (): number => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T;
    const shiftUlp = (v: number): number => {
      const k = Math.floor(rand() * 5);
      return k === 0 ? nextDown(v) : k === 1 ? nextUp(v) : k === 2 ? nextDown(nextDown(v)) : v;
    };
    const randomStart = (): number =>
      pick([
        () => Math.round(rand() * 400 - 300),
        () => Math.round(rand() * 4000 - 3000) * 0.1,
        () => 0.1 + 0.2 + Math.round(rand() * 50) * 0.7,
        () => 1e6 + 0.37 + rand() * 100,
        () => -1e5 - 0.3 - rand() * 100,
        () => 64 * Math.round(rand() * 20 - 10) + pick([-1e-12, 0, 1e-12]),
        () => rand() * 600 - 300,
      ])();
    const randomDim = (): number =>
      pick([
        () => Math.round(rand() * 200 + 20),
        () => Math.round(rand() * 2000 + 200) * 0.1,
        () => 0.1 * 3 + rand() * 150,
        () => 83.4,
        () => 47.6,
      ])();

    let advBlocked = 0;
    let advFree = 0;
    for (let trial = 0; trial < 250; trial++) {
      const fx = randomStart();
      const fy = randomStart();
      const xs = lattice(fx, fx + Math.floor(rand() * 26) * 10 + rand() * 9);
      const ys = lattice(fy, fy + Math.floor(rand() * 26) * 10 + rand() * 9);
      const size = { width: randomDim(), height: randomDim() };
      const edgesOf = (tx: number, ty: number, pad: number) => {
        const ex = expandRect({ x: tx, y: ty, ...size }, pad);
        return {
          lx: ex.x,
          rx: ex.x + ex.width,
          ty0: ex.y,
          ty1: ex.y + ex.height,
        };
      };

      const closed: Rect[] = [];
      const nc = Math.floor(rand() * 8);
      for (let j = 0; j < nc; j++) {
        const { lx, rx, ty0, ty1 } = edgesOf(pick(xs), pick(ys), 0);
        const w = pick([0, 0.3, 17, 40.7, 120]);
        const h = pick([0, 0.3, 17, 40.7, 120]);
        let x = rand() < 0.5 ? lx - w : shiftUlp(rx);
        let width = x !== rx && rand() < 0.8 ? fitSpan(x, w, shiftUlp(lx)) : w;
        let y = rand() < 0.5 ? ty0 - h : shiftUlp(ty1);
        let height = y !== ty1 && rand() < 0.8 ? fitSpan(y, h, shiftUlp(ty0)) : h;
        if (rand() < 0.1) {
          x = rx;
          width = -w;
          y = ty1;
          height = -h;
        }
        closed.push({ x, y, width, height });
      }

      const taken: Rect[] = [];
      const nt = Math.floor(rand() * 5);
      for (let j = 0; j < nt; j++) {
        const tx = pick(xs);
        const ty = pick(ys);
        const { lx, rx, ty0, ty1 } = edgesOf(tx, ty, CALLOUT_CLEARANCE);
        const w = pick([10, 33.3, 80]);
        const h = pick([10, 21.7, 60]);
        let x = rand() < 0.5 ? lx - w : shiftUlp(rx);
        const width = x !== rx ? fitSpan(x, w, shiftUlp(lx)) : w;
        let y = rand() < 0.5 ? ty0 - h : shiftUlp(ty1);
        const height = y !== ty1 ? fitSpan(y, h, shiftUlp(ty0)) : h;
        if (rand() < 0.3) y = ty + rand() * size.height;
        if (rand() < 0.3) x = tx + rand() * size.width;
        taken.push({ x, y, width, height });
      }

      const rawRails: Point[][] = [];
      const nr = Math.floor(rand() * 4);
      for (let j = 0; j < nr; j++) {
        const pts: Point[] = [];
        const np = Math.floor(rand() * 12);
        for (let q = 0; q < np; q++) {
          const tx = pick(xs);
          const ty = pick(ys);
          const { lx, rx, ty0, ty1 } = edgesOf(tx, ty, RAIL_CLEARANCE);
          const px =
            rand() < 0.4 ? shiftUlp(lx) : rand() < 0.66 ? shiftUlp(rx) : tx + rand() * size.width;
          const py =
            rand() < 0.4
              ? shiftUlp(ty0)
              : rand() < 0.66
                ? shiftUlp(ty1)
                : ty + rand() * size.height;
          pts.push({ x: px, y: py });
        }
        rawRails.push(pts);
      }

      const res = checkMask(xs, ys, size, closed, taken, rawRails, `adv-1ulp-trial-${trial}`);
      advBlocked += res.blocked;
      advFree += res.free;
    }
    expect(advBlocked).toBeGreaterThan(5000);
    expect(advFree).toBeGreaterThan(5000);
  });
});
