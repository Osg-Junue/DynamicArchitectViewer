import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { NODE_LABEL_SIZE, NODE_SUB_SIZE, textWidth } from '../../model/text';
import type { DavDocument, DavNode } from '../../model/types';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';
import { computeLayout, type Layout, NODE_SIZE, NODE_TEXT_WIDTH } from '../index';
import { lineLabelGap, nodeWidth } from '../metrics';

const docOf = (dsl: string): DavDocument => {
  const { document, diagnostics } = parse(dsl);
  expect(diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return document;
};
const centre = (layout: Layout, id: string): number => {
  const r = layout.nodes[id];
  if (!r) throw new Error(`nothing drawn for ${id}`);
  return r.x + r.width / 2;
};
/** How wide the texts of a node are written, as the layout takes them. */
const textOf = (n: DavNode): number =>
  Math.min(
    NODE_TEXT_WIDTH,
    Math.max(
      textWidth(n.label, NODE_LABEL_SIZE, 'bold'),
      n.sub ? textWidth(n.sub, NODE_SUB_SIZE) : 0,
    ),
  );
const pair = (a: string, b: string, label = ''): Layout =>
  computeLayout(
    docOf(
      `node a "${a}"\nnode b "${b}"\nstep "S" {\n  animate a --> b${label ? ` : "${label}"` : ''}\n}\n`,
    ),
  );
const PITCH = NODE_SIZE.width + 36;
/**
 * The places of a diagram in an arrangement set by hand, whatever the search would choose: for each
 * box ('' the whole) the two orders of what it holds. A before B in both: A stands to the left; in
 * the first only: above.
 */
const arranged = (doc: DavDocument, orders: Record<string, readonly [string, string]>): Layout => {
  const model = buildModel(doc, { ...DEFAULT_FLOW_PARAMS });
  const eng = new Engine(model, { ...DEFAULT_FLOW_PARAMS });
  eng.arrangeAll();
  const at = (id: string): number => (id === '' ? 0 : model.ids.indexOf(id));
  for (const [box, [first, second]] of Object.entries(orders)) {
    eng.P[at(box)] = first.split(' ').map(at);
    eng.M[at(box)] = second.split(' ').map(at);
    eng.reindex(at(box));
  }
  return eng.finish();
};

describe('the room a node has', () => {
  it('is the same for every name that fits it', () => {
    expect(nodeWidth('A')).toBe(NODE_SIZE.width);
    expect(nodeWidth('Order API', 'Go / gRPC')).toBe(NODE_SIZE.width);
    expect(nodeWidth('A', 'A second line that is a good deal longer')).toBeGreaterThan(
      NODE_SIZE.width,
    );
    expect(nodeWidth('A name of so many words that it has to be wrapped')).toBe(NODE_TEXT_WIDTH);
  });

  it('is only widened where two names would come too near', () => {
    const long = 'Payment Engine';
    expect(nodeWidth(long)).toBeGreaterThan(NODE_SIZE.width);
    // A long name beside a short one reaches into the gap between the two.
    expect(centre(pair('A', long), 'b') - centre(pair('A', long), 'a')).toBe(PITCH);
    const both = pair(`${long} A`, `${long} B`);
    expect(centre(both, 'b') - centre(both, 'a')).toBeGreaterThan(PITCH);
  });

  it('grows now and then while a name or a label is typed, not with every letter', () => {
    const text = 'Order service for all regions';
    for (const at of [
      (typed: string) => pair(`${typed} A`, `${typed} B`),
      (typed: string) => pair('A', 'B', typed),
    ]) {
      const places = [...text].map((_, i) => {
        const layout = at(text.slice(0, i + 1));
        return centre(layout, 'b') - centre(layout, 'a');
      });
      for (const [i, x] of places.entries())
        if (i > 0) expect(x).toBeGreaterThanOrEqual(places[i - 1] as number);
      expect(places.at(-1)).toBeGreaterThan(places[0] as number);
      expect(new Set(places).size).toBeLessThan(text.length / 2);
    }
  });

  it('holds the label of the line between two nodes side by side, between their stations', () => {
    const label = 'INSERT INTO ledger';
    const layout = pair('A', 'B', label);
    expect(lineLabelGap(label)).toBeGreaterThan(36);
    expect(lineLabelGap('x')).toBe(0);
    expect(centre(layout, 'b') - centre(layout, 'a') - 44).toBeGreaterThanOrEqual(
      textWidth(label, 11.5) + 28,
    );
  });

  it('keeps names apart from one another and inside their zones in every diagram here', () => {
    const dirs = ['../../../../../examples', '../../scene/__tests__/fixtures'].map((d) =>
      resolve(__dirname, d),
    );
    for (const dir of dirs)
      for (const file of readdirSync(dir).filter((f) => f.endsWith('.dav'))) {
        const doc = docOf(readFileSync(resolve(dir, file), 'utf8'));
        const layout = computeLayout(doc);
        const names = doc.nodes.map((n) => ({
          n,
          y: (layout.nodes[n.id] as { y: number }).y,
          from: centre(layout, n.id) - textOf(n) / 2,
          to: centre(layout, n.id) + textOf(n) / 2,
        }));
        for (const [i, a] of names.entries()) {
          for (const b of names.slice(i + 1)) {
            if (Math.abs(a.y - b.y) >= NODE_SIZE.height) continue;
            const apart = Math.max(b.from - a.to, a.from - b.to);
            expect(apart, `${file}: ${a.n.id}, ${b.n.id}`).toBeGreaterThanOrEqual(24);
          }
          const zone = a.n.parentId && layout.groups[a.n.parentId];
          if (!zone || a.n.mount === 'border') continue;
          expect(a.from - zone.x, `${file}: ${a.n.id}`).toBeGreaterThanOrEqual(8);
          expect(zone.x + zone.width - a.to, `${file}: ${a.n.id}`).toBeGreaterThanOrEqual(8);
        }
      }
  }, 75_000);
});

describe('a column of nodes, where a text asks for room', () => {
  /** The middles of these stations across. */
  const across = (layout: Layout, ...ids: string[]): number[] =>
    ids.map((id) => centre(layout, id));
  const long = 'Authorization server';

  it('stays in one line when one of its nodes has a longer name, beside the border of their zone', () => {
    expect(nodeWidth(long)).toBeGreaterThan(NODE_SIZE.width + 16);
    // nodes that no line joins, piled in their zone
    const pile = computeLayout(
      docOf(`
node a "A"
node b "B"
group data "Data stores" {
  node s1 "s1"
  node s2 "s2"
  node s3 "s3"
  node s4 "s4"
  node s5 "${long}"
}
step "S" {
  animate a --> b
}
`),
    );
    expect(new Set(across(pile, 's1', 's2', 's3', 's4', 's5')).size).toBe(1);
    // the zone is no wider for it than the longer name asks
    expect(pile.groups.data?.width).toBe(nodeWidth(long) + 16);
    // the first column of a zone that a node outside leads to
    const fan = computeLayout(
      docOf(`
node api "API"
group stores "Stores" {
  node orders "Orders"
  node auth "${long}"
  node cache "Cache"
}
step "S" {
  animate api --> orders
  animate api --> auth
  animate api --> cache
}
`),
    );
    expect(new Set(across(fan, 'orders', 'auth', 'cache')).size).toBe(1);
    expect(fan.groups.stores?.width).toBe(nodeWidth(long) + 16);
  });

  it('stays in one line when one of its nodes has a longer name, beside the column before it', () => {
    const layout = computeLayout(
      docOf(`
node user "User"
group app "App" {
  node web "Web"
  node api "API"
  node jobs "Background jobs runner"
  node mail "Mail"
}
step "S" {
  animate user --> web
  animate web --> api
  animate web --> jobs
  animate web --> mail
}
`),
    );
    const [api, jobs, mail] = across(layout, 'api', 'jobs', 'mail');
    // the longer name asks for more than the gap of two columns
    expect((jobs as number) - centre(layout, 'web')).toBeGreaterThan(PITCH);
    expect(api).toBe(jobs);
    expect(mail).toBe(jobs);
  });

  it('stays in one line when the label of the line to one of its nodes asks for room', () => {
    const label = 'INSERT orders';
    expect(lineLabelGap(label)).toBeGreaterThan(36);
    const layout = computeLayout(
      docOf(`
node api "API"
node a "A"
node b "B"
node c "C"
step "S" {
  animate api --> a : "x"
  animate api --> b : "${label}"
  animate api --> c : "y"
}
`),
    );
    const [a, b, c] = across(layout, 'a', 'b', 'c');
    expect((b as number) - centre(layout, 'api')).toBe(NODE_SIZE.width + lineLabelGap(label));
    expect(a).toBe(b);
    expect(c).toBe(b);
  });

  it('makes its zone wider where it has no room inside it', () => {
    // The gateway with the longer name stands in line with the firewall, in the last column of the
    // zone, and asks the zone for more room on the right than the column has.
    const layout = computeLayout(
      docOf(`
node cloud "Cloud gateway"
group edge "Network edge" {
  node router "Edge router"
  node fw "Firewall"
  node vpn "VPN customer gateway"
}
node core "Core queue"
step "S" {
  animate cloud --> router
  animate router --> fw : "Private VIF (BGP)"
  animate fw --> core
  static cloud ..> vpn
  static vpn ..> fw
}
`),
    );
    const [fw, vpn] = across(layout, 'fw', 'vpn');
    expect(fw).toBe(vpn);
    const edge = layout.groups.edge;
    const name = layout.nodes.vpn;
    expect(edge && name).toBeTruthy();
    if (!edge || !name) return;
    // the name keeps its room inside the frame
    expect(name.x - edge.x).toBeGreaterThanOrEqual(8);
    expect(edge.x + edge.width - name.x - name.width).toBeGreaterThanOrEqual(8);
  });

  it('comes to the node of it that stands straight above the other end of a line', () => {
    // The longer name sets the topic further in from the border of its zone, and Locations stands
    // straight above it: Trips comes into line with Locations, and the line down stays straight.
    const layout = computeLayout(
      docOf(`
node users "Users"
node gw "Gateway"
group top "Services" {
  node p "Trips"
  node q "Locations"
}
group low "Events" {
  node r "Driver locations topic"
}
node db "Database"
step "S" {
  animate users --> gw
  animate gw --> p
  animate gw --> q
  animate q --> db
  static q ..> r
}
`),
    );
    const [p, q, r] = across(layout, 'p', 'q', 'r');
    expect(q).toBe(r);
    expect(p).toBe(q);
    // the zones stand piled as they did, in line on both sides: the upper one is as wide as the
    // longer name makes the lower one
    expect(layout.groups.top?.x).toBe(layout.groups.low?.x);
    expect(layout.groups.top?.width).toBe(layout.groups.low?.width);
  });

  it('holds what stands in alike zones that are piled, though a line pulls one of them aside', () => {
    // The work goes on from the last node of the upper zone to the first of the lower one, which it
    // pulls to the right: both zones once came out as wide as that took, their right half empty.
    const doc = docOf(`
group a "Intake" {
  node a1 "Read"
  node a2 "Check"
  node a3 "Queue"
}
group b "Billing" {
  node b1 "Take"
  node b2 "Price"
  node b3 "Send"
}
step "S" {
  animate a1 --> a2
  animate a2 --> a3
  animate a3 --> b1
  animate b1 --> b2
  animate b2 --> b3
}
`);
    // one above the other
    const layout = arranged(doc, { '': ['a b', 'b a'] });
    for (const [upper, lower] of [
      ['a1', 'b1'],
      ['a2', 'b2'],
      ['a3', 'b3'],
    ] as const)
      expect(centre(layout, lower)).toBe(centre(layout, upper));
    // and no room for another node beside the last one
    for (const [zone, last] of [
      ['a', 'a3'],
      ['b', 'b3'],
    ] as const) {
      const box = layout.groups[zone];
      if (!box) throw new Error(`nothing drawn for ${zone}`);
      expect(box.x + box.width - centre(layout, last)).toBeLessThan(NODE_SIZE.width);
    }
  });
});

describe('what a line pulls', () => {
  it('leaves nodes one above the other in line, though two lines lead on to one side of one of them', () => {
    const doc = docOf(
      readFileSync(
        resolve(__dirname, '../../../../../examples/04-enterprise-zero-trust-payment.dav'),
        'utf8',
      ),
    );
    // The services in one column and the data to the right of them: two lines lead on from the
    // order service, to its right.
    const layout = arranged(doc, {
      '': [
        'client_edge zero_trust external_net app_mesh data_platform',
        'external_net client_edge zero_trust app_mesh data_platform',
      ],
      app_mesh: ['fraud_ai bff order_svc pay_svc', 'pay_svc order_svc bff fraud_ai'],
      data_platform: ['redis kafka aurora s3_audit', 'kafka redis s3_audit aurora'],
    });
    for (const id of ['aurora', 'kafka'])
      expect(centre(layout, id)).toBeGreaterThan(centre(layout, 'order_svc'));
    expect(centre(layout, 'order_svc')).toBe(centre(layout, 'bff'));
    expect(centre(layout, 'pay_svc')).toBe(centre(layout, 'bff'));
  });

  it('leaves a node above a zone in line with the one below it in there, though lines lead on to the right of both', () => {
    // Were a line to pull as hard along its way as across it, the first node would stand 28 aside.
    const layout = arranged(
      docOf(`
node web "Web"
node jobs "Jobs"
group orders "Orders zone" {
  node api "Orders"
}
group data "Data" {
  node db "Database"
  node mq "Queue"
}
node run "Runner"
node log "Logs"
step "S" {
  animate web --> jobs
  animate jobs --> run
  animate run --> log
  animate web --> api
  animate api --> db
  animate api --> mq
}
`),
      {
        '': ['web jobs run log orders data', 'orders data web jobs run log'],
        data: ['db mq', 'mq db'],
      },
    );
    expect(centre(layout, 'jobs')).toBeGreaterThan(centre(layout, 'web'));
    expect(centre(layout, 'db')).toBeGreaterThan(centre(layout, 'api'));
    expect(centre(layout, 'api')).toBe(centre(layout, 'web'));
  });

  it('does not stretch a zone far past what stands in it', () => {
    const layout = computeLayout(
      docOf(`
group edge "Edge" {
  node lb "LB"
  node api "API"
}
group core "Core" {
  node s1 "Orders"
  node s2 "Stock"
  node s3 "Points"
  node s4 "Mail"
  node s5 "Audit"
}
group ops "Ops" {
  node logs "Logs"
}
step "Run" {
  animate lb --> api
  animate api --> s1
  animate api --> s2
  animate api --> s3
  animate api --> s4
  animate api --> s5
  animate s5 --> logs
  static edge ..> logs
}
`),
    );
    // As high as the rows its two nodes stand in, with 44 between two rows, and little more.
    const rows = new Set(['lb', 'api'].map((id) => layout.nodes[id]?.y)).size;
    const inside = rows * NODE_SIZE.height + (rows - 1) * 44 + 2 * 16 + 18;
    expect(layout.groups.edge?.height).toBeLessThanOrEqual(inside + 60);
  });
});
