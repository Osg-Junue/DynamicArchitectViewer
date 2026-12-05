import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { adoptLayout } from '../../layout';
import { DocumentSession, type SessionView } from '../documentSession';
import {
  createMessageChannelScheduler,
  type MacrotaskScheduler,
  MessageCoalescer,
  type MessageTarget,
} from '../messageCoalescer';
import { ZonePlanner } from '../zonePlanner';
import { FakeWorker } from './fakeWorker';

const REPO = resolve(__dirname, '../../../../..');
const SEARCHED = readFileSync(resolve(REPO, 'promo/pv/architecture-en.dav'), 'utf8');
const SMALL = (title: string): string => `dav 1
title "${title}"
node a "A"
node b "B"
a --> b : "x"
step "One" {
  animate a --> b : "first"
}
step "Two" {
  animate a --> b : "second"
}
`;
const BROKEN = 'dav 1\nnode\n';

/** Manual macrotask queue so tests can simulate IPC arrivals during synchronous draws. */
function makeManualScheduler(): MacrotaskScheduler & {
  pendingCount(): number;
  step(): boolean;
  flushAll(): number;
} {
  const queue: Array<() => void> = [];
  return {
    schedule(cb) {
      queue.push(cb);
    },
    pendingCount() {
      return queue.length;
    },
    step() {
      const next = queue.shift();
      if (!next) return false;
      next();
      return true;
    },
    flushAll() {
      let steps = 0;
      while (queue.length > 0) {
        queue.shift()?.();
        steps += 1;
      }
      return steps;
    },
  };
}

describe('MessageCoalescer', () => {
  beforeEach(() => adoptLayout('', undefined));

  it('dispatches idle single keystrokes immediately and synchronously without timers', () => {
    const timerSpy = vi.spyOn(globalThis, 'setTimeout');
    try {
      const scheduler = makeManualScheduler();
      const log: string[] = [];
      const target: MessageTarget = {
        docChanged: (msg) => log.push(`doc:${msg.dsl}`),
        cursorMoved: (offset) => log.push(`cursor:${offset}`),
      };
      const coalescer = new MessageCoalescer(target, scheduler);

      coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
      // Delivered synchronously before any macrotask runs.
      expect(log).toEqual(['doc:v1']);

      // Drain to idle, then the next keystroke also delivers synchronously.
      scheduler.flushAll();
      coalescer.push({ type: 'docChanged', dsl: 'v2', uri: 'file:///a.dav', version: 2 });
      expect(log).toEqual(['doc:v1', 'doc:v2']);

      scheduler.flushAll();
      coalescer.push({ type: 'cursorMoved', offset: 42 });
      expect(log).toEqual(['doc:v1', 'doc:v2', 'cursor:42']);

      expect(timerSpy).not.toHaveBeenCalled();
    } finally {
      timerSpy.mockRestore();
    }
  });

  it('coalesces a rapid burst of 15 docChanged messages during a slow draw to first + latest', () => {
    const scheduler = makeManualScheduler();
    const drawn: string[] = [];
    const target: MessageTarget = {
      docChanged(msg) {
        drawn.push(msg.dsl);
        // Simulate 14 edits arriving in the IPC queue while the first draw blocks the main thread.
        if (msg.dsl === 'v1') {
          for (let i = 2; i <= 15; i += 1) {
            coalescer.push({ type: 'docChanged', dsl: `v${i}`, uri: 'file:///a.dav', version: i });
          }
        }
      },
      cursorMoved() {},
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    expect(drawn).toEqual(['v1']);

    scheduler.flushAll();
    expect(drawn).toEqual(['v1', 'v15']);
  });

  it('drops stale cursorMoved offsets from superseded docs and pairs final cursor with latest doc', () => {
    const scheduler = makeManualScheduler();
    const events: string[] = [];
    const target: MessageTarget = {
      docChanged(msg) {
        events.push(`doc:${msg.dsl}`);
        if (msg.dsl === 'v1') {
          coalescer.push({ type: 'cursorMoved', offset: 10 });
          for (let i = 2; i <= 10; i += 1) {
            coalescer.push({ type: 'docChanged', dsl: `v${i}`, uri: 'file:///a.dav', version: i });
            coalescer.push({ type: 'cursorMoved', offset: i * 10 });
          }
        }
      },
      cursorMoved(offset) {
        events.push(`cursor:${offset}`);
      },
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    scheduler.flushAll();

    expect(events).toEqual(['doc:v1', 'doc:v10', 'cursor:100']);
  });

  it('never applies an earlier cursor offset when a newer docChanged arrives without a cursor', () => {
    const scheduler = makeManualScheduler();
    const events: string[] = [];
    const target: MessageTarget = {
      docChanged(msg) {
        events.push(`doc:${msg.dsl}`);
        if (msg.dsl === 'v1') {
          coalescer.push({ type: 'cursorMoved', offset: 15 });
          coalescer.push({ type: 'docChanged', dsl: 'v2', uri: 'file:///a.dav', version: 2 });
        }
      },
      cursorMoved(offset) {
        events.push(`cursor:${offset}`);
      },
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    scheduler.flushAll();

    expect(events).toEqual(['doc:v1', 'doc:v2']);
  });

  it('delivers cursorMoved paired with a single docChanged right after it finishes', () => {
    const scheduler = makeManualScheduler();
    const events: string[] = [];
    const target: MessageTarget = {
      docChanged(msg) {
        events.push(`doc:${msg.dsl}`);
      },
      cursorMoved(offset) {
        events.push(`cursor:${offset}`);
      },
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    coalescer.push({ type: 'cursorMoved', offset: 77 });
    expect(events).toEqual(['doc:v1']);

    scheduler.flushAll();
    expect(events).toEqual(['doc:v1', 'cursor:77']);
  });

  it('coalesces rapid cursorMoved-only bursts while a step transition is busy', () => {
    const scheduler = makeManualScheduler();
    const offsets: number[] = [];
    const target: MessageTarget = {
      docChanged() {},
      cursorMoved(offset) {
        offsets.push(offset);
        if (offset === 10) {
          for (const next of [20, 30, 40, 50]) {
            coalescer.push({ type: 'cursorMoved', offset: next });
          }
        }
      },
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'cursorMoved', offset: 10 });
    expect(offsets).toEqual([10]);

    scheduler.flushAll();
    expect(offsets).toEqual([10, 50]);
  });

  it('handles URI switches mid-burst without leaking stale docs or cursors across files', () => {
    const scheduler = makeManualScheduler();
    const events: string[] = [];
    const target: MessageTarget = {
      docChanged(msg) {
        events.push(`doc:${msg.uri}:${msg.dsl}`);
        if (msg.uri === 'file:///a.dav' && msg.version === 1) {
          coalescer.push({ type: 'docChanged', dsl: 'a2', uri: 'file:///a.dav', version: 2 });
          coalescer.push({ type: 'cursorMoved', offset: 99 });
          coalescer.push({ type: 'docChanged', dsl: 'b1', uri: 'file:///b.dav', version: 1 });
          coalescer.push({ type: 'cursorMoved', offset: 12 });
        }
      },
      cursorMoved(offset) {
        events.push(`cursor:${offset}`);
      },
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.push({ type: 'docChanged', dsl: 'a1', uri: 'file:///a.dav', version: 1 });
    scheduler.flushAll();

    expect(events).toEqual(['doc:file:///a.dav:a1', 'doc:file:///b.dav:b1', 'cursor:12']);
  });

  it('coalesces messages arriving during worker-completion runBusy rendering', () => {
    const scheduler = makeManualScheduler();
    const events: string[] = [];
    const target: MessageTarget = {
      docChanged: (msg) => events.push(`doc:${msg.dsl}`),
      cursorMoved: (offset) => events.push(`cursor:${offset}`),
    };
    const coalescer = new MessageCoalescer(target, scheduler);

    coalescer.runBusy(() => {
      events.push('worker-draw:v1');
      // Keystrokes arriving while the worker's show(valid) blocks the main thread.
      coalescer.push({ type: 'docChanged', dsl: 'v2', uri: 'file:///a.dav', version: 2 });
      coalescer.push({ type: 'cursorMoved', offset: 20 });
      coalescer.push({ type: 'docChanged', dsl: 'v3', uri: 'file:///a.dav', version: 3 });
      coalescer.push({ type: 'docChanged', dsl: 'v4', uri: 'file:///a.dav', version: 4 });
      coalescer.push({ type: 'cursorMoved', offset: 40 });
    });

    expect(events).toEqual(['worker-draw:v1']);
    scheduler.flushAll();
    expect(events).toEqual(['worker-draw:v1', 'doc:v4', 'cursor:40']);
  });

  it('waits for one quiet macrotask turn so late IPC deliveries coalesce before drawing', () => {
    const scheduler = makeManualScheduler();
    const drawn: string[] = [];
    const coalescer = new MessageCoalescer(
      {
        docChanged: (msg) => drawn.push(msg.dsl),
        cursorMoved() {},
      },
      scheduler,
    );

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    expect(drawn).toEqual(['v1']);

    // First drain tick runs, yielding one quiet turn.
    scheduler.step();
    expect(drawn).toEqual(['v1']);
    // Simulated IPC pipe re-arms and delivers v2 and v3 before the quiet turn completes.
    coalescer.push({ type: 'docChanged', dsl: 'v2', uri: 'file:///a.dav', version: 2 });
    coalescer.push({ type: 'docChanged', dsl: 'v3', uri: 'file:///a.dav', version: 3 });
    expect(drawn).toEqual(['v1']);

    scheduler.flushAll();
    expect(drawn).toEqual(['v1', 'v3']);
  });

  it('bounds quiet-turn deferrals so continuous message floods cannot starve drawing', () => {
    const scheduler = makeManualScheduler();
    const drawn: string[] = [];
    const coalescer = new MessageCoalescer(
      {
        docChanged: (msg) => drawn.push(msg.dsl),
        cursorMoved() {},
      },
      scheduler,
    );

    coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 });
    // Feed a new message before every single drain tick (100 times).
    for (let i = 2; i <= 101; i += 1) {
      coalescer.push({ type: 'docChanged', dsl: `v${i}`, uri: 'file:///a.dav', version: i });
      scheduler.step();
    }
    scheduler.flushAll();

    // Must have made progress mid-flood (due to deferral cap) and ended on the latest v101.
    expect(drawn[0]).toBe('v1');
    expect(drawn.at(-1)).toBe('v101');
    expect(drawn.length).toBeGreaterThanOrEqual(2);
    expect(drawn.length).toBeLessThan(10);
  });

  it('recovers cleanly to idle if target.docChanged throws', () => {
    const scheduler = makeManualScheduler();
    const drawn: string[] = [];
    const coalescer = new MessageCoalescer(
      {
        docChanged(msg) {
          if (msg.dsl === 'boom') throw new Error('render failure');
          drawn.push(msg.dsl);
        },
        cursorMoved() {},
      },
      scheduler,
    );

    expect(() => coalescer.push({ type: 'docChanged', dsl: 'boom' })).toThrow('render failure');
    coalescer.push({ type: 'docChanged', dsl: 'ok' });
    scheduler.flushAll();
    expect(drawn).toEqual(['ok']);

    // Idle again: next message dispatches synchronously.
    coalescer.push({ type: 'docChanged', dsl: 'sync-after-recovery' });
    expect(drawn).toEqual(['ok', 'sync-after-recovery']);
  });

  it('integrates with DocumentSession across fatal errors, worker search, and non-worker fallback', () => {
    const scheduler = makeManualScheduler();
    const worker = new FakeWorker();
    const told: string[] = [];
    const view: SessionView = {
      switched: (uri) => told.push(`switched:${uri}`),
      textChanged: (_dsl, fatal) => told.push(`text:${fatal ? 'fatal' : 'ok'}`),
      show: (valid) => told.push(`show:${valid.document.title ?? valid.document.nodes.length}`),
      cursorAt: (id, step) => told.push(`cursor:${id}:${step}`),
    };
    const session = new DocumentSession(new ZonePlanner(() => worker), view);
    const coalescer = new MessageCoalescer(session, scheduler);

    // Rapid burst containing a fatal syntax error in the middle, ending on a valid doc + cursor.
    const d1 = SMALL('One');
    const d3 = SMALL('Three');
    coalescer.push({ type: 'docChanged', dsl: d1, uri: 'file:///a.dav', version: 1 });
    coalescer.push({ type: 'docChanged', dsl: BROKEN, uri: 'file:///a.dav', version: 2 });
    coalescer.push({ type: 'cursorMoved', offset: 5 });
    coalescer.push({ type: 'docChanged', dsl: d3, uri: 'file:///a.dav', version: 3 });
    coalescer.push({ type: 'cursorMoved', offset: d3.indexOf('"second"') });
    scheduler.flushAll();

    expect(session.valid.dsl).toBe(d3);
    expect(told).toEqual([
      'switched:file:///a.dav',
      'text:ok',
      'show:One',
      'text:ok',
      'show:Three',
      'cursor:null:1',
    ]);

    // Burst ending on a fatal syntax error keeps the last valid diagram on screen.
    told.length = 0;
    coalescer.push({ type: 'docChanged', dsl: SMALL('Four'), uri: 'file:///a.dav', version: 4 });
    coalescer.push({ type: 'docChanged', dsl: BROKEN, uri: 'file:///a.dav', version: 5 });
    scheduler.flushAll();
    expect(session.valid.document.title).toBe('Four');
    expect(session.dsl).toBe(BROKEN);
    expect(told).toEqual(['text:ok', 'show:Four', 'text:fatal', 'show:Four']);

    // Stale held cursor from an awaiting worker search is cleared when a newer valid doc arrives.
    told.length = 0;
    const longer = SEARCHED.replace('dav 1', 'dav 1\nnode audit "Audit log"');
    const offsetInLonger = longer.indexOf('step "Reserve stock"') + 8;
    coalescer.push({ type: 'docChanged', dsl: longer, uri: 'file:///search.dav', version: 1 });
    coalescer.push({ type: 'cursorMoved', offset: offsetInLonger });
    scheduler.flushAll();
    // Worker has not answered yet; now a newer doc replaces it without a new cursor event.
    coalescer.push({ type: 'docChanged', dsl: SEARCHED, uri: 'file:///search.dav', version: 2 });
    scheduler.flushAll();
    // First answer is dropped (stale), second answer draws SEARCHED without applying longer's offset.
    worker.answer();
    worker.answer();
    expect(session.valid.dsl).toBe(SEARCHED);
    expect(told.filter((entry) => entry.startsWith('cursor:'))).toEqual([]);

    // Non-worker fallback path: coalescer works cleanly when worker creation throws.
    const fallbackShown: number[] = [];
    const fallbackSession = new DocumentSession(
      new ZonePlanner(() => {
        throw new Error('CSP blocks workers');
      }),
      {
        switched() {},
        textChanged() {},
        show: (valid) => fallbackShown.push(valid.document.nodes.length),
        cursorAt() {},
      },
    );
    const fallbackCoalescer = new MessageCoalescer(fallbackSession, scheduler);
    fallbackCoalescer.push({
      type: 'docChanged',
      dsl: SEARCHED,
      uri: 'file:///nw.dav',
      version: 1,
    });
    fallbackCoalescer.push({ type: 'docChanged', dsl: longer, uri: 'file:///nw.dav', version: 2 });
    fallbackCoalescer.push({
      type: 'docChanged',
      dsl: SMALL('Final'),
      uri: 'file:///nw.dav',
      version: 3,
    });
    scheduler.flushAll();
    expect(fallbackShown).toEqual([9, 2]);
  });

  it('drains bursts via real MessageChannel with zero setTimeout calls and cleans up on dispose', async () => {
    const timerSpy = vi.spyOn(globalThis, 'setTimeout');
    const events: string[] = [];
    let resolveCoalesced: (() => void) | undefined;
    const coalescedDone = new Promise<void>((r) => {
      resolveCoalesced = r;
    });
    const coalescer = new MessageCoalescer(
      {
        docChanged(msg) {
          events.push(`doc:${msg.dsl}`);
          if (msg.dsl === 'v1') {
            for (let i = 2; i <= 12; i += 1) {
              coalescer.push({
                type: 'docChanged',
                dsl: `v${i}`,
                uri: 'file:///mc.dav',
                version: i,
              });
              coalescer.push({ type: 'cursorMoved', offset: i * 5 });
            }
          }
        },
        cursorMoved(offset) {
          events.push(`cursor:${offset}`);
          if (offset === 60) resolveCoalesced?.();
        },
      },
      createMessageChannelScheduler(),
    );

    try {
      coalescer.push({ type: 'docChanged', dsl: 'v1', uri: 'file:///mc.dav', version: 1 });
      expect(events).toEqual(['doc:v1']);

      await coalescedDone;
      expect(events).toEqual(['doc:v1', 'doc:v12', 'cursor:60']);

      // Wait for MessageChannel quiet turns to return coalescer to idle, without using setTimeout.
      await new Promise<void>((resolveDone) => {
        const ch = new MessageChannel();
        let hops = 0;
        ch.port1.onmessage = () => {
          hops += 1;
          if (hops >= 4) {
            ch.port1.close();
            ch.port2.close();
            resolveDone();
          } else {
            ch.port2.postMessage(undefined);
          }
        };
        ch.port2.postMessage(undefined);
      });

      // Idle again: next single keystroke dispatches immediately and synchronously.
      coalescer.push({ type: 'docChanged', dsl: 'v13', uri: 'file:///mc.dav', version: 13 });
      expect(events).toEqual(['doc:v1', 'doc:v12', 'cursor:60', 'doc:v13']);
      expect(timerSpy).not.toHaveBeenCalled();

      // After dispose, further messages are ignored.
      coalescer.dispose();
      coalescer.push({ type: 'docChanged', dsl: 'v14', uri: 'file:///mc.dav', version: 14 });
      expect(events).toEqual(['doc:v1', 'doc:v12', 'cursor:60', 'doc:v13']);
    } finally {
      coalescer.dispose();
      timerSpy.mockRestore();
    }
  });
});
