import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { type HelperPort, searchAhead, serveSearch } from '../flow/ahead';
import { doerOf, type Given } from '../flow/doer';
import type { Ask, Done, Job, Plain } from '../flow/jobs';
import { type Arranged, arrangeFlow, arrangeFlowAsync } from '../flow2d';

// Each doer a helper makes is counted (`made`); it is made as it is.
vi.mock('../flow/doer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../flow/doer')>();
  return { ...actual, doerOf: vi.fn(actual.doerOf) };
});
const made = () => vi.mocked(doerOf).mock.calls.length;

const FIXTURES = resolve(__dirname, '../../scene/__tests__/fixtures');
const fixture = (name: string): DavDocument =>
  parse(readFileSync(resolve(FIXTURES, `${name}.dav`), 'utf8')).document;

/** What a search found: the picture taken and everything noted on the way. */
const found = ({ picture, noted }: Arranged) => JSON.stringify([picture.layout, noted]);

/** The channels made for a test, closed after it. */
const channels: MessageChannel[] = [];
afterEach(() => {
  for (const { port1, port2 } of channels.splice(0)) {
    port1.close();
    port2.close();
  }
});

/** What the helpers of a test answered, by the key of each job. */
const answered: Array<{ key: string; done: Done | undefined }> = [];

/**
 * A helper on this thread, at the other end of the port given: it runs whenever the search waits.
 * With `answers`, it answers no more than so many jobs, as a helper that is lost; with `told`, it is
 * told what that makes of each message.
 */
function helper(
  answers = Number.POSITIVE_INFINITY,
  told: (message: unknown) => unknown = (message) => message,
): HelperPort {
  const channel = new MessageChannel();
  channels.push(channel);
  const there = channel.port1;
  let left = answers;
  serveSearch({
    postMessage: (message: { key: string; done: Done | undefined }) => {
      if (left-- <= 0) return;
      answered.push(message);
      there.postMessage(message);
    },
    set onmessage(fn: HelperPort['onmessage']) {
      there.onmessage =
        fn && ((event) => fn.call(there, { data: told(event.data) } as MessageEvent));
    },
    get onmessage() {
      return there.onmessage;
    },
  } as HelperPort);
  return channel.port2;
}

/** A picture that cannot be taken into an engine: the doer of a job with it fails. */
const unkept = (picture: Plain): Plain => ({ ...picture, kept: null as unknown as Plain['kept'] });

/** Shakes, and rounds of moves, as a helper is told them: with pictures it cannot take. */
const broken = (message: unknown): unknown => {
  const { job } = message as { job?: Job };
  if (job?.kind === 'lot')
    return { ...(message as object), job: { ...job, picture: unkept(job.picture) } };
  if (job?.kind === 'on') {
    const way = { ...job.way, picture: unkept(job.way.picture) };
    return { ...(message as object), job: { ...job, way } };
  }
  return message;
};

describe('the search with helpers that do its likely jobs ahead (searchAhead)', () => {
  // 22 nodes, and 10 in groups: the search draws and shakes several pictures.
  const diagrams = ['01-ec-microservices', '04-event-bus'];

  it.each(diagrams)(
    'finds the picture found here, with 0, 1, 2 or 3 helpers (%s)',
    async (name) => {
      const doc = fixture(name);
      const here = found(arrangeFlow(doc));
      for (const count of [0, 1, 2, 3]) {
        answered.length = 0;
        const helpers = Array.from({ length: count }, () => helper());
        const ahead = await arrangeFlowAsync(doc, {}, undefined, searchAhead(helpers));
        expect(found(ahead), `${count} helpers`).toBe(here);
        // the helpers did some of the jobs, and the second goer's descent
        if (count > 0) expect(answered.length).toBeGreaterThan(0);
        if (count > 0) expect(answered.map(({ key }) => key)).toContain('descent 1');
        if (count > 0) expect(answered.map(({ key }) => key)).toContain('goer 1');
      }
    },
    60_000,
  );

  it('finds it as well where a helper stops answering, or never does', async () => {
    const doc = fixture('04-event-bus');
    const here = found(arrangeFlow(doc));
    const helpers = [helper(3), helper(0), helper()];
    const ahead = await arrangeFlowAsync(doc, {}, undefined, searchAhead(helpers));
    expect(found(ahead)).toBe(here);
  }, 60_000);

  it('hands the one helper the first goer where it only shakes, and finds the same picture', async () => {
    // 70 nodes: the first drawings use up the moves of the first goer
    const text = readFileSync(resolve(__dirname, 'fixtures/like-piles-traded.dav'), 'utf8');
    const doc = parse(text).document;
    const here = found(arrangeFlow(doc));
    answered.length = 0;
    const ahead = await arrangeFlowAsync(doc, {}, undefined, searchAhead([helper()]));
    expect(found(ahead)).toBe(here);
    expect(answered.map(({ key }) => key)).toContain('goer 0');
  }, 120_000);

  it('finds it as well where a helper fails jobs, and answers that each failed', async () => {
    const doc = fixture('04-event-bus');
    const here = found(arrangeFlow(doc));
    answered.length = 0;
    const before = made();
    const ahead = await arrangeFlowAsync(
      doc,
      {},
      undefined,
      searchAhead([helper(undefined, broken)]),
    );
    expect(found(ahead)).toBe(here);
    const failed = answered.filter(({ done }) => done === undefined).length;
    expect(failed).toBeGreaterThan(0);
    // A doer that failed a job may be left halfway: the next job has a new one.
    expect(made() - before).toBeGreaterThan(failed);
  }, 60_000);
});

describe('a helper (serveSearch)', () => {
  /** A helper at the other end of a channel, and what it answers. */
  function serving() {
    const channel = new MessageChannel();
    channels.push(channel);
    serveSearch(channel.port1);
    const heard: Array<{ diagram: number; key: string; done: Done | undefined }> = [];
    channel.port2.onmessage = ({ data }) => heard.push(data);
    return { tell: (message: unknown) => channel.port2.postMessage(message), heard };
  }
  /** What a doer of a search is made from, and the first job the search asks for. */
  const first = (): { given: Given; job: Job } => {
    let got: { given: Given; job: Job } | undefined;
    try {
      arrangeFlow(fixture('04-event-bus'), {}, undefined, (doer, steps) => {
        got = { given: doer.given, job: (steps.next().value as Ask).need };
        throw new Error('no more');
      });
    } catch {
      // it was asked for no more
    }
    if (!got) throw new Error('the diagram is not searched');
    return got;
  };

  it('answers the jobs of a search whose doer cannot be made that each failed', async () => {
    const { given: ok, job } = first();
    const { tell, heard } = serving();
    tell({ diagram: 1, given: ok });
    tell({ diagram: 1, job });
    await vi.waitFor(() => expect(heard).toHaveLength(1));
    expect(heard[0]?.done).toBeDefined();
    // The next search's doer fails to be made: its job is not done by the doer of the one before.
    tell({ diagram: 2, given: { ...ok, bare: null } });
    tell({ diagram: 2, job });
    await vi.waitFor(() => expect(heard).toHaveLength(2));
    expect(heard[1]).toMatchObject({ diagram: 2, key: job.key, done: undefined });
  });
});
