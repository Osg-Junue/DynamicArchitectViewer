import { describe, expect, it } from 'vitest';
import { parse } from '../../dsl';
import { buildModel, DEFAULT_FLOW_PARAMS, Engine } from '../flow2d';
import { computeLayout } from '../index';
import { checkStructure, isTwinAligned } from '../structure';

/**
 * Sites built alike from one template, with `like` written between groups of the same build
 * anywhere (inside one site or across two), the sites' flows in a shuffled order, and sometimes a
 * hub that joins them. Groups written alike and groups found alike meet in every way here.
 */
function sites(seed: number): string {
  let s = (seed * 2654435761) >>> 0;
  const rnd = (): number => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  const int = (k: number): number => Math.floor(rnd() * k);
  const icons = ['server', 'database', 'queue'];
  const template: Array<{ group: boolean; nodes: number; inner: number; icon: number }> = [];
  for (let i = 0, subs = 1 + int(3); i < subs; i++) {
    const nodes = 2 + int(2);
    const inner = rnd() < 0.3 ? 2 + int(2) : 0;
    template.push({ group: true, nodes, inner, icon: int(3) });
  }
  if (rnd() < 0.6) template.push({ group: false, nodes: 0, inner: 0, icon: int(3) });
  const count = 2 + int(3);
  const groups: Array<{ id: string; build: string }> = [];
  const body: string[] = [];
  const flows: string[][] = [];
  const hub = rnd() < 0.5;
  for (let t = 0; t < count; t++) {
    const sid = `s${t}`;
    const out = [`group ${sid} LIKE:${sid} "Site ${t}" {`];
    groups.push({ id: sid, build: 'site' });
    const flow: string[] = [];
    let prev: string | undefined;
    const reach = (id: string): void => {
      if (prev) flow.push(`  animate ${prev} --> ${id}`);
      prev = id;
    };
    template.forEach((it, i) => {
      if (!it.group) {
        out.push(`  node ${sid}n${i} "N" [icon: ${icons[it.icon]}]`);
        reach(`${sid}n${i}`);
        return;
      }
      const gid = `${sid}g${i}`;
      groups.push({ id: gid, build: `g${it.nodes}:${it.inner}:${it.icon}` });
      out.push(`  group ${gid} LIKE:${gid} "G" {`);
      for (let k = 0; k < it.nodes; k++) {
        out.push(`    node ${gid}n${k} "N" [icon: ${icons[(it.icon + k) % 3]}]`);
        reach(`${gid}n${k}`);
      }
      if (it.inner) {
        const iid = `${gid}i`;
        groups.push({ id: iid, build: `i${it.inner}:${it.icon}` });
        out.push(`    group ${iid} LIKE:${iid} "I" {`);
        for (let k = 0; k < it.inner; k++) {
          out.push(`      node ${iid}n${k} "N" [icon: ${icons[(it.icon + k + 1) % 3]}]`);
          reach(`${iid}n${k}`);
        }
        out.push('    }');
      }
      out.push('  }');
    });
    out.push('}');
    body.push(out.join('\n'));
    if (hub) flow.unshift(`  animate hub --> ${flow[0]?.split(' ')[3] ?? `${sid}n0`}`);
    flows.push(flow);
  }
  const likeOf = new Map<string, string>();
  for (let i = 0, want = 1 + int(4); i < want; i++) {
    const a = groups[int(groups.length)] as { id: string; build: string };
    const same = groups.filter((b) => b !== a && b.build === a.build && !likeOf.has(b.id));
    if (same.length === 0 || likeOf.has(a.id)) continue;
    const b = same[int(same.length)] as { id: string; build: string };
    if (likeOf.get(b.id) === a.id) continue;
    likeOf.set(a.id, b.id);
  }
  const text = body
    .join('\n')
    .replace(/ LIKE:(\w+)/g, (_, id: string) =>
      likeOf.has(id) ? ` like ${likeOf.get(id) as string}` : '',
    );
  const order = flows.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = int(i + 1);
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  const steps = ['step "Flow" {', ...order.flatMap((i) => flows[i] as string[]), '}'];
  return `title "sites ${seed}"\n${hub ? 'node hub "Hub" [icon: gateway]\n' : ''}${text}\n${steps.join('\n')}\n`;
}

/**
 * What the search assumes of the groups drawn alike, broken in the model of `dsl`: a circle of
 * followers, a follower that no arranged group leads, a group led more than once (by two groups,
 * or by one twice), a twin found at the top level whose leader stands in another piece.
 */
function brokenLeads(dsl: string): string[] {
  const { document } = parse(dsl);
  const m = buildModel(document, DEFAULT_FLOW_PARAMS);
  const engine = new Engine(m, DEFAULT_FLOW_PARAMS);
  const leadsOf = new Map<number, number[]>();
  for (const [a, list] of m.followers) {
    for (const f of list) leadsOf.set(f.target, [...(leadsOf.get(f.target) ?? []), a]);
  }
  const broken: string[] = [];
  const reached = new Set<number>();
  const stack = [...m.followers.keys()].filter((a) => !m.isFollower[a]);
  while (stack.length > 0) {
    for (const f of m.followers.get(stack.pop() as number) ?? []) {
      if (reached.has(f.target)) continue;
      reached.add(f.target);
      stack.push(f.target);
    }
  }
  for (const [g, leads] of leadsOf) {
    if (!reached.has(g)) broken.push(`${m.ids[g]} is never arranged`);
    // The same leader twice, once written and once found, counts too: a group is led once.
    if (leads.length > 1) broken.push(`${m.ids[g]} is led ${leads.length} times`);
    const seen = new Set<number>();
    const queue = [...leads];
    while (queue.length > 0) {
      const x = queue.pop() as number;
      if (x === g) {
        broken.push(`${m.ids[g]} follows itself`);
        break;
      }
      if (seen.has(x)) continue;
      seen.add(x);
      queue.push(...(leadsOf.get(x) ?? []));
    }
  }
  for (const tp of m.twinPairs) {
    if (tp.written || m.parent[tp.a] !== 0) continue;
    if (engine.piece[tp.a] !== engine.piece[tp.b]) {
      broken.push(`${m.ids[tp.b]} follows ${m.ids[tp.a]} of another piece`);
    }
  }
  return broken;
}

describe('which group leads the groups drawn alike', () => {
  it('gives each follower one leader that is arranged, in its own piece', () => {
    // Before one rule decided this, about four in ten of these broke one of the four. Some
    // likes here are ignored with a warning (a like inside a copy): the rest must still hold.
    const broken: string[] = [];
    for (let seed = 1; seed <= 300; seed++) {
      const dsl = sites(seed);
      const errors = parse(dsl).diagnostics.filter((d) => d.severity === 'error');
      expect(errors, `seed ${seed}`).toEqual([]);
      const found = brokenLeads(dsl);
      if (found.length > 0) broken.push(`seed ${seed}: ${found.join('; ')}`);
    }
    expect(broken).toEqual([]);
  });

  it('draws a valid diagram where a copy names a group whose twin it would lead', () => {
    // Site B's flow comes first, so B's data tier would lead A's as found twins, while the like
    // makes B's second data tier follow A's: each would follow the other, without end.
    const dsl = `
group A "Site A" {
  group a0 "Tier 0" {
    node a0n "App" [icon: server]
    group a0i "Data" {
      node a0x "Db" [icon: database]
      node a0y "Queue" [icon: queue]
    }
  }
  group a1 "Tier 1" {
    node a1n "App" [icon: server]
    group a1i "Data" {
      node a1x "Db" [icon: database]
      node a1y "Queue" [icon: queue]
    }
  }
}
group B "Site B" {
  group b0 "Tier 0" {
    node b0n "App" [icon: server]
    group b0i "Data" {
      node b0x "Db" [icon: database]
      node b0y "Queue" [icon: queue]
    }
  }
  group b1 "Tier 1" {
    node b1n "App" [icon: server]
    group b1i like a1i "Data" {
      node b1x "Db" [icon: database]
      node b1y "Queue" [icon: queue]
    }
  }
}
step "B" {
  animate b0n --> b0x
  animate b0x --> b0y
  animate b0y --> b1n
  animate b1n --> b1x
  animate b1x --> b1y
}
step "A" {
  animate a0n --> a0x
  animate a0x --> a0y
  animate a0y --> a1n
  animate a1n --> a1x
  animate a1x --> a1y
}
`;
    const { document, diagnostics } = parse(dsl);
    expect(diagnostics).toEqual([]);
    expect(brokenLeads(dsl)).toEqual([]);
    const layout = computeLayout(document);
    expect(checkStructure(document, layout)).toEqual([]);
    expect(isTwinAligned(layout, 'a1i', 'b1i')).toBe(true);
  });

  it('does not size a group by a twin that nothing joins to it', () => {
    const connected = `
node src "Source" [icon: browser]
node out "Out" [icon: storage]
group g1 "Core" {
  node a1 "App" [icon: server]
  node b1 "DB" [icon: database]
}
step "Flow" {
  animate src --> a1
  animate src --> b1
  animate a1 --> out
  animate b1 --> out
}
`;
    const apart = `${connected}
group g2 "A very long title of a group that nothing at all is connected to" {
  node a2 "App" [icon: server]
  node b2 "DB" [icon: database]
}
`;
    const alone = computeLayout(parse(connected).document);
    const plus = computeLayout(parse(apart).document);
    expect(brokenLeads(apart)).toEqual([]);
    for (const id of ['g1']) expect(plus.groups[id]).toEqual(alone.groups[id]);
    for (const id of ['src', 'out', 'a1', 'b1']) expect(plus.nodes[id]).toEqual(alone.nodes[id]);
  });
});
