import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../dsl';
import type { DavDocument } from '../../model/types';
import { type HelperPort, searchAhead, serveSearch } from '../flow/ahead';
import { doerOf, type Given } from '../flow/doer';
import type { Ask, Done, Job, Plain } from '../flow/jobs';
import type { Search } from '../flow/searchHere';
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

/**
 * Shakes, and rounds of moves (their listings and their tries), as a helper is told them: with
 * pictures it cannot take.
 */
const broken = (message: unknown): unknown => {
  const { job } = message as { job?: Job };
  const none = null as unknown as Plain['kept'];
  if (job?.kind === 'lot')
    return { ...(message as object), job: { ...job, picture: unkept(job.picture) } };
  if (job?.kind === 'list') return { ...(message as object), job: { ...job, kept: none } };
  if (job?.kind === 'try')
    return { ...(message as object), job: { ...job, from: { ...job.from, kept: none } } };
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
        // the helpers did some of the jobs, parts of the second goer's descent among them
        if (count > 0) expect(answered.length).toBeGreaterThan(0);
        if (count > 0) expect(answered.some(({ key }) => key.startsWith('moves 1 '))).toBe(true);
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
    // A doer that failed a job may be left halfway: the next job has a new one. The helper makes one
    // for its first job, and one after each job that failed and was followed by another (the last job
    // it is handed may be a shake that fails, and none follows it).
    const followed = answered.slice(0, -1).filter(({ done }) => done === undefined).length;
    expect(made() - before).toBeGreaterThan(followed);
  }, 60_000);
});

describe('the descent of the next goer, gone ahead beside the search (Ask.beside)', () => {
  /**
   * The search done here as with threads that do jobs ahead: the jobs likely after the one that the
   * steps beside the search ask for are done at once, and what came of each is kept by its key, and
   * taken where a job of that key is asked for. The job those steps ask for is done before the
   * search's own: after every `every` jobs of its own, `most` of them at most. `count.handed`: how
   * many were handed in place of the job asked for (`Done.of`).
   */
  const aheadByKey =
    (most: number, every: number, count: { handed: number }): Search =>
    (doer, steps) => {
      const answers = new Map<string, Done>();
      const doneOf = (job: Job): Done => {
        const had = answers.get(job.key);
        answers.delete(job.key);
        return had ?? doer.do(job);
      };
      let own = 0;
      let left = most;
      for (let turn = steps.next(); ; ) {
        if (turn.done) return turn.value;
        const { need, beside } = turn.value;
        if (beside) {
          for (const job of beside.likely)
            if (!answers.has(job.key)) answers.set(job.key, doer.do(job));
          if (own % every === 0 && left > 0) {
            left--;
            count.handed++;
            turn = steps.next({ ...doneOf(beside.need), of: beside.need.key });
            continue;
          }
        }
        own++;
        left = most;
        turn = steps.next(doneOf(need));
      }
    };

  // To its end before the shake beside it goes on; a job or two of it for each of the shake's, so
  // that it is on its way when the search comes to it; and one for every five, so that it has hardly
  // begun.
  const paces = [
    ['to its end at once', Number.POSITIVE_INFINITY, 1],
    ['job by job with the shake', 1, 1],
    ['two jobs for each of the shake', 2, 1],
    ['a job for every five of the shake', 1, 5],
  ] as const;

  /**
   * Seven nodes: the pictures the search goes from meet, so a descent gone ahead looks up pictures
   * the shake beside it draws, and is of no use: where it has ended, where it is on its way, and
   * where it goes on as the search's own, at the first three paces.
   */
  const MEETING = `
group vpc "Payment VPC" {
  group app_sub "Private App Subnet" {
    node engine "Payment Engine"
    node risk "Risk Orchestrator"
  }
  group data_sub "Isolated Data Subnet" {
    node db "Aurora Primary" [icon: database]
    node replica "Aurora Replica" [icon: database]
  }
  node vgw "Virtual Private GW" [icon: router, mount: border]
}
group dc "Corporate Data Center" {
  node cgw "Customer GW" [icon: router]
  node core "Core Banking"
}
step "Settle" {
  animate engine --> risk : "Score"
  animate risk --> db : "Write"
  static db ..> replica : "Replicate"
  animate engine --> vgw : "Private Route"
  animate vgw --> cgw : "Direct Connect"
  animate cgw --> core : "Post Ledger"
}
`;

  it.each([
    ['01-ec-microservices', () => fixture('01-ec-microservices')] as const,
    ['a diagram whose pictures meet', () => parse(MEETING).document] as const,
  ])(
    'finds the picture found without it, however far it went (%s)',
    (_, doc) => {
      const here = found(arrangeFlow(doc()));
      for (const [pace, most, every] of paces) {
        const count = { handed: 0 };
        const ahead = arrangeFlow(doc(), {}, undefined, aheadByKey(most, every, count));
        expect(found(ahead), pace).toBe(here);
        expect(count.handed, pace).toBeGreaterThan(0);
      }
    },
    120_000,
  );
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
