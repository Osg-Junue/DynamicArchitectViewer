import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import { adoptLayout, computeLayout, pendingLayout } from '../../layout';
import { serveSearch } from '../../layout/flow/ahead';
import { addHelpers, type RoleWorker } from '../searchHelpers';
import type { ZoneSearchResult, ZoneSearchRole } from '../zoneSearch.worker';

/** A worker that keeps what it is told. */
class Told implements RoleWorker {
  told: ZoneSearchRole[] = [];
  ended = false;
  postMessage(message: ZoneSearchRole): void {
    this.told.push(message);
  }
  terminate(): void {
    this.ended = true;
  }
}

const ports: MessagePort[] = [];
afterEach(() => {
  for (const port of ports.splice(0)) port.close();
});

const portsOf = (told: ZoneSearchRole[]): MessagePort[] =>
  told.flatMap((role) => ('helpers' in role ? role.helpers : [role.help]));

describe('the helpers a search worker is given', () => {
  it('are each joined to it by a channel of their own', () => {
    const searcher = new Told();
    const made: Told[] = [];
    const helpers = addHelpers(
      searcher,
      () => {
        const helper = new Told();
        made.push(helper);
        return helper;
      },
      3,
    );
    expect(helpers).toEqual(made);
    expect(made).toHaveLength(3);
    for (const helper of made) expect(helper.told).toEqual([{ help: expect.anything() }]);
    expect(searcher.told).toEqual([
      { helpers: [expect.anything(), expect.anything(), expect.anything()] },
    ]);
    ports.push(...portsOf(searcher.told), ...made.flatMap((h) => portsOf(h.told)));
  });

  it('are as many as can be made, and none tells the search worker nothing', () => {
    const searcher = new Told();
    let made = 0;
    const helpers = addHelpers(
      searcher,
      () => {
        if (made === 1) throw new Error('no more workers');
        made++;
        return new Told();
      },
      3,
    );
    expect(helpers).toHaveLength(1);
    expect(searcher.told).toHaveLength(1);
    ports.push(...portsOf(searcher.told), ...helpers.flatMap((h) => portsOf((h as Told).told)));

    const alone = new Told();
    expect(addHelpers(alone, () => new Told(), 0)).toEqual([]);
    expect(alone.told).toEqual([]);
  });
});

describe('a search worker with helpers', () => {
  it('posts the layout it posts without them', async () => {
    // 22 nodes: the search names many jobs ahead
    const doc = parse(
      readFileSync(
        new URL('../../scene/__tests__/fixtures/01-ec-microservices.dav', import.meta.url),
        'utf8',
      ),
    ).document;
    const expected = computeLayout(doc);
    adoptLayout('', undefined);
    const search = pendingLayout(doc);
    if (!search) throw new Error('the diagram is laid out at once');

    let handler: ((event: MessageEvent) => void) | undefined;
    const posted: ZoneSearchResult[] = [];
    vi.stubGlobal('addEventListener', (type: string, cb: (event: MessageEvent) => void) => {
      if (type === 'message') handler = cb;
    });
    vi.stubGlobal('postMessage', (message: ZoneSearchResult) => {
      posted.push(message);
    });
    try {
      vi.resetModules();
      await import('../zoneSearch.worker');
      // two helpers on this thread, each at the other end of a channel
      const helpers = [new MessageChannel(), new MessageChannel()];
      for (const { port1 } of helpers) serveSearch(port1);
      ports.push(...helpers.flatMap(({ port1, port2 }) => [port1, port2]));
      handler?.({ data: { helpers: helpers.map(({ port2 }) => port2) } } as MessageEvent);
      handler?.({ data: search } as MessageEvent);
      await vi.waitFor(() => expect(posted).toHaveLength(1), { timeout: 20_000 });
      const [result] = posted as [ZoneSearchResult];
      expect(result.key).toBe(search.key);
      adoptLayout(result.key, result.layout);
      expect(computeLayout(doc)).toEqual(expected);
    } finally {
      vi.unstubAllGlobals();
    }
  }, 30_000);

  /**
   * The worker entry, with helpers, where its search with them fails (`planLayoutAsync` throws), and
   * where `alone` throws too, its search without them: what it posts, and what it throws in a turn of
   * its own, as a worker's error.
   */
  async function failing(alone: boolean) {
    const doc = parse(
      readFileSync(
        new URL('../../scene/__tests__/fixtures/04-event-bus.dav', import.meta.url),
        'utf8',
      ),
    ).document;
    adoptLayout('', undefined);
    const search = pendingLayout(doc);
    if (!search) throw new Error('the diagram is laid out at once');
    let handler: ((event: MessageEvent) => void) | undefined;
    const posted: ZoneSearchResult[] = [];
    const thrown: unknown[] = [];
    vi.stubGlobal('addEventListener', (type: string, cb: (event: MessageEvent) => void) => {
      if (type === 'message') handler = cb;
    });
    vi.stubGlobal('postMessage', (message: ZoneSearchResult) => {
      posted.push(message);
    });
    // A turn of its own, without a delay: the worker's; the test's own waits pass through.
    const later = globalThis.setTimeout;
    vi.stubGlobal('setTimeout', (go: () => void, ms?: number) => {
      if (ms !== undefined) return later(go, ms);
      try {
        go();
      } catch (error) {
        thrown.push(error);
      }
    });
    vi.resetModules();
    vi.doMock('../../layout', async (importOriginal) => {
      const actual = await importOriginal<typeof import('../../layout')>();
      return {
        ...actual,
        planLayoutAsync: () => Promise.reject(new Error('with helpers')),
        planLayout: alone
          ? () => {
              throw new Error('without helpers');
            }
          : actual.planLayout,
      };
    });
    try {
      await import('../zoneSearch.worker');
      const channel = new MessageChannel();
      ports.push(channel.port1, channel.port2);
      handler?.({ data: { helpers: [channel.port2] } } as MessageEvent);
      // two searches, one after the other: the second is answered too
      handler?.({ data: search } as MessageEvent);
      handler?.({ data: search } as MessageEvent);
      await vi.waitFor(() => expect(posted.length + thrown.length).toBe(2), { timeout: 20_000 });
      return { search, posted, thrown };
    } finally {
      vi.doUnmock('../../layout');
      vi.unstubAllGlobals();
    }
  }

  it('lays out without them where its search with them fails, and goes on answering', async () => {
    const { search, posted, thrown } = await failing(false);
    expect(thrown).toEqual([]);
    expect(posted.map(({ key }) => key)).toEqual([search.key, search.key]);
    expect(posted[0]?.layout).toBeDefined();
  }, 30_000);

  it('throws as its error, in a turn of its own, what fails without them too', async () => {
    const { posted, thrown } = await failing(true);
    expect(posted).toEqual([]);
    expect(thrown.map((error) => (error as Error).message)).toEqual([
      'without helpers',
      'without helpers',
    ]);
  }, 30_000);
});
