import type { HostToWebviewMessage } from '../protocol/messages';
import type { DocumentChange } from './documentSession';

/** Receives coalesced host messages in order. */
export interface MessageTarget {
  docChanged(change: DocumentChange): void;
  cursorMoved(offset: number): void;
}

/** Schedules one zero-delay macrotask callback (without timers or animation frames). */
export interface MacrotaskScheduler {
  schedule(callback: () => void): void;
  dispose?(): void;
}

/** Upper bound on consecutive quiet-turn yields so a synthetic message flood cannot starve draws. */
const MAX_DRAIN_DEFERRALS = 64;

interface NodeLikeMessagePort {
  ref?(): void;
  unref?(): void;
}

/**
 * Macrotask scheduler backed by `MessageChannel`.
 *
 * Unlike `setTimeout(fn, 0)`, it adds no timer clamping (4 ms) and no artificial delay; unlike
 * `requestAnimationFrame`, it never pauses or throttles in hidden or headless webviews.
 */
export function createMessageChannelScheduler(): MacrotaskScheduler {
  const channel = new MessageChannel();
  const port1 = channel.port1 as MessagePort & NodeLikeMessagePort;
  let pending: (() => void) | null = null;
  let disposed = false;

  channel.port1.onmessage = () => {
    const fn = pending;
    pending = null;
    if (!disposed) port1.unref?.();
    fn?.();
  };
  port1.unref?.();

  return {
    schedule(callback) {
      if (disposed) return;
      pending = callback;
      port1.ref?.();
      channel.port2.postMessage(undefined);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      pending = null;
      channel.port1.onmessage = null;
      channel.port1.close();
      channel.port2.close();
    },
  };
}

/**
 * Coalesces host-to-webview `docChanged` and `cursorMoved` bursts without timers.
 *
 * - When idle, a message is dispatched immediately and synchronously (0 ms delay for light
 *   diagrams and single keystrokes).
 * - While busy (during a synchronous draw or while draining messages queued during one),
 *   only the latest `docChanged` and latest `cursorMoved` are kept. A newer `docChanged`
 *   discards any buffered `cursorMoved` from an earlier text so offsets never mismatch.
 * - After work finishes, `MessageChannel` yields until a quiet macrotask turn so IPC pipes
 *   that re-arm after `onmessage` returns finish draining queued edits before the next draw.
 */
export class MessageCoalescer {
  readonly #target: MessageTarget;
  readonly #scheduler: MacrotaskScheduler;
  #busy = false;
  #drainScheduled = false;
  #needsQuietTurn = false;
  #deferrals = 0;
  #pendingDoc: DocumentChange | null = null;
  #pendingCursor: number | null = null;
  #disposed = false;

  constructor(
    target: MessageTarget,
    scheduler: MacrotaskScheduler = createMessageChannelScheduler(),
  ) {
    this.#target = target;
    this.#scheduler = scheduler;
  }

  /** Delivers an incoming host message immediately when idle, or coalesces it while busy. */
  push(msg: HostToWebviewMessage): void {
    if (this.#disposed) return;
    if (this.#busy) {
      if (msg.type === 'docChanged') {
        this.#pendingDoc = msg;
        // An offset buffered for an earlier text is invalid for this newer text.
        this.#pendingCursor = null;
      } else {
        this.#pendingCursor = msg.offset;
      }
      this.#needsQuietTurn = true;
      this.#ensureDrain();
      return;
    }
    this.runBusy(() => {
      if (msg.type === 'docChanged') {
        this.#target.docChanged(msg);
      } else {
        this.#target.cursorMoved(msg.offset);
      }
    });
  }

  /**
   * Runs synchronous rendering work (such as initial draw or worker-completion draw) while
   * marking the coalescer busy so host messages queued during that work collapse to the latest.
   */
  runBusy(work: () => void): void {
    if (this.#disposed) return;
    const alreadyBusy = this.#busy;
    this.#busy = true;
    try {
      work();
    } finally {
      if (!alreadyBusy) {
        this.#finishWork();
      }
    }
  }

  /** Releases the underlying scheduler and ignores any further messages or pending drains. */
  dispose(): void {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#busy = false;
    this.#drainScheduled = false;
    this.#needsQuietTurn = false;
    this.#deferrals = 0;
    this.#pendingDoc = null;
    this.#pendingCursor = null;
    this.#scheduler.dispose?.();
  }

  #finishWork(): void {
    this.#needsQuietTurn = true;
    this.#deferrals = 0;
    this.#ensureDrain();
  }

  #ensureDrain(): void {
    if (this.#disposed || this.#drainScheduled) return;
    this.#drainScheduled = true;
    this.#scheduler.schedule(() => this.#drain());
  }

  #drain(): void {
    this.#drainScheduled = false;
    if (this.#disposed) {
      this.#busy = false;
      this.#pendingDoc = null;
      this.#pendingCursor = null;
      return;
    }
    if (this.#needsQuietTurn && this.#deferrals < MAX_DRAIN_DEFERRALS) {
      this.#needsQuietTurn = false;
      this.#deferrals += 1;
      this.#ensureDrain();
      return;
    }
    const doc = this.#pendingDoc;
    const cursor = this.#pendingCursor;
    if (doc === null && cursor === null) {
      this.#busy = false;
      this.#deferrals = 0;
      return;
    }
    this.#pendingDoc = null;
    this.#pendingCursor = null;
    try {
      if (doc !== null) {
        this.#target.docChanged(doc);
      }
      if (cursor !== null) {
        this.#target.cursorMoved(cursor);
      }
    } finally {
      this.#finishWork();
    }
  }
}
