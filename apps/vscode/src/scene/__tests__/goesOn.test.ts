import { afterEach, describe, expect, it, vi } from 'vitest';

const DIAGRAMS: Record<string, string> = {
  'rows and columns to set in one': `
node users "Users" [icon: users]
group cloud "Cloud" {
  node dns "DNS" [icon: dns]
  node waf "Firewall" [icon: shield]
  node cdn "CDN" [icon: cdn]
  group region "Region" {
    node bucket "Bucket" [icon: storage]
    node api "API" [icon: api]
    node handler "Handler" [icon: function]
    node table "Table" [icon: database]
    node auth "Sign-in" [icon: auth]
  }
}
step "Load" {
  animate users --> dns : "lookup"
  animate users --> waf : "HTTPS"
  animate waf --> cdn : "forward"
  animate cdn --> bucket : "assets"
}
step "Call" {
  animate users --> auth : "token"
  animate users --> api : "request"
  animate api --> handler : "invoke"
  animate handler --> table : "read"
}
`,
  'groups written like one another': `
node client "Client" [icon: users]
group region "Region" {
  node balancer "Balancer" [icon: api]
  group zone_a "Zone A" {
    node web_a "Web" [icon: function]
    node app_a "App" [icon: function]
    node db_a "Database" [icon: database]
  }
  group zone_b like zone_a "Zone B" {
    node web_b "Web" [icon: function]
    node app_b "App" [icon: function]
    node db_b "Replica with a longer name" [icon: database]
  }
}
step "Serve" {
  animate client --> balancer : "HTTPS"
  animate balancer --> web_a : "route"
  animate balancer --> web_b : "route"
  animate web_a --> app_a : "call"
  animate web_b --> app_b : "call"
  animate app_a --> db_a : "write"
  animate app_b --> db_b : "read"
  animate db_a --> db_b : "replicate"
}
`,
  'lines that end at groups': `
node operator "Operator" [icon: users]
node partner "Partner" [icon: users]
group platform "Platform" {
  node gateway "Gateway" [icon: api]
  node queue "Queue" [icon: storage]
  group workers "Workers" {
    node intake "Intake" [icon: function]
    node billing "Billing" [icon: function]
    node mailer "Mailer" [icon: function]
  }
  group stores "Stores" {
    node ledger "Ledger" [icon: database]
    node archive "Archive" [icon: storage]
  }
}
step "Flow" {
  animate operator --> platform : "manage"
  animate partner --> gateway : "order"
  animate gateway --> queue : "enqueue"
  animate queue --> workers : "deliver"
  animate intake --> billing : "charge"
  animate billing --> ledger : "post"
  animate billing --> mailer : "notify"
  animate workers --> stores : "persist"
  animate ledger --> archive : "roll"
}
`,
};

/**
 * A diagram laid out with what a solve ended at kept standing as ever (`keep`), or with none kept, so
 * that every solution is worked out from nothing: the layout, and how many solutions were kept.
 *
 * The modules are loaded anew for it: the setup of the tests has loaded the solver before this file.
 */
async function laidOut(text: string, keep: boolean): Promise<{ layout: string; kept: number }> {
  vi.resetModules();
  let kept = 0;
  vi.doMock('../../layout/flow/networkSimplex', async (importOriginal) => {
    const actual = await importOriginal<typeof import('../../layout/flow/networkSimplex')>();
    return {
      ...actual,
      standingKept: (slot: number) => {
        const standing = keep ? actual.standingKept(slot) : undefined;
        if (standing) kept++;
        return standing;
      },
    };
  });
  await import('../registerLayoutEvaluator');
  const { parse } = await import('../../dsl');
  const { arrangeFlow } = await import('../../layout/flow2d');
  const { document, diagnostics } = parse(text);
  expect(diagnostics.filter(({ severity }) => severity === 'error')).toEqual([]);
  return { layout: JSON.stringify(arrangeFlow(document, {}).picture.layout), kept };
}

afterEach(() => {
  vi.doUnmock('../../layout/flow/networkSimplex');
  vi.resetModules();
});

describe('the final places of a picture', () => {
  for (const [name, text] of Object.entries(DIAGRAMS)) {
    it(`are the same gone on to as worked out from nothing: ${name}`, async () => {
      const goneOn = await laidOut(text, true);
      const anew = await laidOut(text, false);
      expect(goneOn.kept).toBeGreaterThan(10);
      expect(anew.kept).toBe(0);
      expect(goneOn.layout).toBe(anew.layout);
    });
  }
});
