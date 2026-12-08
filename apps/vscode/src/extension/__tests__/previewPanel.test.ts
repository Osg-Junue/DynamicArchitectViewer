import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { HostToWebviewMessage } from '../../protocol/messages';

const { freshMockState, mockState } = vi.hoisted(() => {
  type Deferred = {
    msg: HostToWebviewMessage;
    resolve: (ok: boolean) => void;
    reject: (err: unknown) => void;
  };
  const freshMockState = () => ({
    onDidChangeTextDocument: null as null | ((e: unknown) => void),
    onDidChangeTextEditorSelection: null as null | ((e: unknown) => void),
    onDidChangeActiveTextEditor: null as null | ((editor: unknown) => void),
    onDidDispose: null as null | (() => void),
    posted: [] as HostToWebviewMessage[],
    deferred: [] as Deferred[],
    deferPosts: false,
  });
  return { freshMockState, mockState: freshMockState() };
});

vi.mock('vscode', () => {
  const noop = { dispose() {} };
  class Position {
    constructor(
      readonly line: number,
      readonly character: number,
    ) {}
  }
  return {
    Position,
    ViewColumn: { One: 1, Beside: -2 },
    Uri: {
      joinPath: (base: { fsPath: string }, ...parts: string[]) => ({
        fsPath: [base.fsPath, ...parts].join('/'),
      }),
    },
    env: { language: 'en' },
    workspace: {
      onDidChangeTextDocument: (listener: (e: unknown) => void) => {
        mockState.onDidChangeTextDocument = listener;
        return noop;
      },
      onDidRenameFiles: () => noop,
    },
    window: {
      onDidChangeTextEditorSelection: (listener: (e: unknown) => void) => {
        mockState.onDidChangeTextEditorSelection = listener;
        return noop;
      },
      onDidChangeActiveTextEditor: (listener: (editor: unknown) => void) => {
        mockState.onDidChangeActiveTextEditor = listener;
        return noop;
      },
      showErrorMessage: async () => undefined,
      createWebviewPanel: () => ({
        title: '',
        viewColumn: 2,
        reveal() {},
        dispose() {},
        onDidDispose: (listener: () => void) => {
          mockState.onDidDispose = listener;
          return noop;
        },
        webview: {
          html: '',
          cspSource: 'https://csp.example',
          asWebviewUri: (uri: { fsPath: string }) => ({
            fsPath: uri.fsPath,
            toString: () => `https://csp.example/${uri.fsPath}`,
          }),
          onDidReceiveMessage: () => noop,
          postMessage: (msg: HostToWebviewMessage) => {
            mockState.posted.push(msg);
            if (!mockState.deferPosts) return Promise.resolve(true);
            return new Promise<boolean>((resolve, reject) => {
              mockState.deferred.push({ msg, resolve, reject });
            });
          },
        },
      }),
    },
  };
});

import {
  CanvasPanelManager,
  type PreviewDocumentSnapshot,
  PreviewMessageQueue,
} from '../previewPanel';

function flushMicrotasks(): Promise<void> {
  return new Promise((resolve) => queueMicrotask(resolve));
}

function makeDoc(
  initialText: string,
  name: string,
  initialVersion = 1,
): PreviewDocumentSnapshot & {
  languageId: string;
  version: number;
  isClosed: boolean;
  text: string;
  getTextCalls: number;
  uri: { fsPath: string; toString(): string };
  offsetAt(pos: { character: number }): number;
} {
  const doc = {
    languageId: 'dav',
    version: initialVersion,
    isClosed: false,
    text: initialText,
    getTextCalls: 0,
    uri: {
      fsPath: name,
      toString: () => `file:///${name}`,
    },
    getText() {
      doc.getTextCalls += 1;
      return doc.text;
    },
    offsetAt: (pos: { character: number }) => pos.character,
  };
  return doc;
}

describe('PreviewMessageQueue', () => {
  it('sends idle messages immediately and synchronously without timers', async () => {
    const timerSpy = vi.spyOn(globalThis, 'setTimeout');
    try {
      const sent: HostToWebviewMessage[] = [];
      const queue = new PreviewMessageQueue((msg) => {
        sent.push(msg);
        return Promise.resolve(true);
      });
      const doc = makeDoc('dav 1\nnode a', 'a.dav', 1);

      queue.postDocument(doc);
      // Immediate synchronous delivery when idle.
      expect(sent).toEqual([
        { type: 'docChanged', dsl: 'dav 1\nnode a', uri: 'file:///a.dav', version: 1 },
      ]);

      await flushMicrotasks();
      queue.postCursor(12);
      expect(sent).toEqual([
        { type: 'docChanged', dsl: 'dav 1\nnode a', uri: 'file:///a.dav', version: 1 },
        { type: 'cursorMoved', offset: 12 },
      ]);
      expect(timerSpy).not.toHaveBeenCalled();
    } finally {
      timerSpy.mockRestore();
    }
  });

  it('coalesces rapid in-flight edits to first + latest, skips intermediate getText(), and pairs final cursor', async () => {
    const sent: HostToWebviewMessage[] = [];
    const resolvers: Array<(ok: boolean) => void> = [];
    const queue = new PreviewMessageQueue((msg) => {
      sent.push(msg);
      return new Promise<boolean>((resolve) => {
        resolvers.push(resolve);
      });
    });

    const doc = makeDoc('v1', 'a.dav', 1);
    queue.postDocument(doc);
    queue.postCursor(10);
    expect(sent).toHaveLength(1);
    expect(doc.getTextCalls).toBe(1);

    // 9 more edits arrive while v1 is still in flight.
    for (let i = 2; i <= 10; i += 1) {
      doc.text = `v${i}`;
      doc.version = i;
      queue.postDocument(doc);
      queue.postCursor(i * 10);
    }

    // Intermediate edits neither sent nor read via getText().
    expect(sent).toHaveLength(1);
    expect(doc.getTextCalls).toBe(1);

    // First postMessage settles -> flushes latest doc (v10), keeping v10's cursor for right after.
    resolvers.shift()?.(true);
    await flushMicrotasks();
    expect(sent).toEqual([
      { type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 },
      { type: 'docChanged', dsl: 'v10', uri: 'file:///a.dav', version: 10 },
    ]);
    expect(doc.getTextCalls).toBe(2);

    // Second postMessage settles -> flushes matching cursor (100).
    resolvers.shift()?.(true);
    await flushMicrotasks();
    expect(sent).toEqual([
      { type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 },
      { type: 'docChanged', dsl: 'v10', uri: 'file:///a.dav', version: 10 },
      { type: 'cursorMoved', offset: 100 },
    ]);

    // Third postMessage settles -> idle again; next edit sends synchronously.
    resolvers.shift()?.(true);
    await flushMicrotasks();
    doc.text = 'v11';
    doc.version = 11;
    queue.postDocument(doc);
    expect(sent).toHaveLength(4);
    expect(sent[3]).toEqual({ type: 'docChanged', dsl: 'v11', uri: 'file:///a.dav', version: 11 });
  });

  it('drops stale buffered cursor when a newer document arrives without a trailing cursor', async () => {
    const sent: HostToWebviewMessage[] = [];
    const resolvers: Array<(ok: boolean) => void> = [];
    const queue = new PreviewMessageQueue((msg) => {
      sent.push(msg);
      return new Promise<boolean>((resolve) => resolvers.push(resolve));
    });

    const doc = makeDoc('v1', 'a.dav', 1);
    queue.postDocument(doc);
    queue.postCursor(15);

    doc.text = 'v2';
    doc.version = 2;
    queue.postDocument(doc);

    resolvers.shift()?.(true);
    await flushMicrotasks();
    resolvers.shift()?.(true);
    await flushMicrotasks();

    expect(sent).toEqual([
      { type: 'docChanged', dsl: 'v1', uri: 'file:///a.dav', version: 1 },
      { type: 'docChanged', dsl: 'v2', uri: 'file:///a.dav', version: 2 },
    ]);
  });

  it('coalesces cursor-only bursts while in flight to first + latest offset', async () => {
    const sent: HostToWebviewMessage[] = [];
    const resolvers: Array<(ok: boolean) => void> = [];
    const queue = new PreviewMessageQueue((msg) => {
      sent.push(msg);
      return new Promise<boolean>((resolve) => resolvers.push(resolve));
    });

    queue.postCursor(5);
    queue.postCursor(10);
    queue.postCursor(15);
    queue.postCursor(25);
    expect(sent).toEqual([{ type: 'cursorMoved', offset: 5 }]);

    resolvers.shift()?.(true);
    await flushMicrotasks();
    expect(sent).toEqual([
      { type: 'cursorMoved', offset: 5 },
      { type: 'cursorMoved', offset: 25 },
    ]);
  });

  it('recovers cleanly from rejected promises, closed pending docs, sync throws, and reset()', async () => {
    const sent: HostToWebviewMessage[] = [];
    let mode: 'reject' | 'throw' | 'ok' = 'reject';
    const queue = new PreviewMessageQueue((msg) => {
      sent.push(msg);
      if (mode === 'throw') throw new Error('webview disposed');
      if (mode === 'reject') return Promise.reject(new Error('ipc failed'));
      return Promise.resolve(true);
    });

    const doc = makeDoc('v1', 'a.dav', 1);
    queue.postDocument(doc);
    doc.text = 'v2';
    doc.version = 2;
    queue.postDocument(doc);

    // Rejection still settles and flushes v2.
    mode = 'ok';
    await flushMicrotasks();
    await flushMicrotasks();
    expect(sent.map((m) => (m.type === 'docChanged' ? m.dsl : m.offset))).toEqual(['v1', 'v2']);

    // Closed pending document is skipped along with its cursor.
    let resolveInFlight: ((ok: boolean) => void) | undefined;
    const queue2 = new PreviewMessageQueue((msg) => {
      sent.push(msg);
      return new Promise<boolean>((resolve) => {
        resolveInFlight = resolve;
      });
    });
    const docA = makeDoc('a', 'a.dav', 1);
    const docB = makeDoc('b', 'b.dav', 1);
    queue2.postDocument(docA);
    queue2.postDocument(docB);
    queue2.postCursor(99);
    docB.isClosed = true;
    resolveInFlight?.(true);
    await flushMicrotasks();
    expect(sent.at(-1)).toEqual({ type: 'docChanged', dsl: 'a', uri: 'file:///a.dav', version: 1 });

    // Synchronous throw does not leave queue stuck in flight.
    mode = 'throw';
    queue.postCursor(1);
    mode = 'ok';
    queue.postCursor(2);
    expect(sent.at(-1)).toEqual({ type: 'cursorMoved', offset: 2 });

    // reset() drops pending messages and ignores stale settlements.
    const sent3: HostToWebviewMessage[] = [];
    let resolveStale: ((ok: boolean) => void) | undefined;
    const queue3 = new PreviewMessageQueue((msg) => {
      sent3.push(msg);
      return new Promise<boolean>((resolve) => {
        resolveStale = resolve;
      });
    });
    queue3.postDocument(makeDoc('first', 'a.dav', 1));
    queue3.postDocument(makeDoc('dropped', 'a.dav', 2));
    queue3.reset();
    resolveStale?.(true);
    await flushMicrotasks();
    expect(sent3).toEqual([{ type: 'docChanged', dsl: 'first', uri: 'file:///a.dav', version: 1 }]);
  });
});

describe('CanvasPanelManager host coalescing', () => {
  beforeEach(() => {
    Object.assign(mockState, freshMockState());
  });

  it('skips onDidChangeTextDocument events with empty contentChanges and forwards real edits', () => {
    const manager = new CanvasPanelManager({ fsPath: '/ext' } as never);
    const doc = makeDoc('dav 1\nnode a', 'a.dav', 1);
    manager.open(doc as never);
    const initialReads = doc.getTextCalls;

    // Empty contentChanges (e.g. save / dirty-state flip): ignored without calling getText().
    mockState.onDidChangeTextDocument?.({ document: doc, contentChanges: [] });
    expect(mockState.posted).toEqual([]);
    expect(doc.getTextCalls).toBe(initialReads);

    // Non-empty contentChanges: sent immediately.
    doc.text = 'dav 1\nnode a\nnode b';
    doc.version = 2;
    mockState.onDidChangeTextDocument?.({ document: doc, contentChanges: [{ text: '\nnode b' }] });
    expect(mockState.posted).toEqual([
      { type: 'docChanged', dsl: 'dav 1\nnode a\nnode b', uri: 'file:///a.dav', version: 2 },
    ]);
  });

  it('coalesces rapid editor typing and file switches while postMessage is in flight, and clears on dispose', async () => {
    mockState.deferPosts = true;
    const manager = new CanvasPanelManager({ fsPath: '/ext' } as never);
    const docA = makeDoc('dav 1\nnode a', 'a.dav', 1);
    const docB = makeDoc('dav 1\nnode b', 'b.dav', 1);
    manager.open(docA as never);

    // Edit 1 starts immediately; selection 1 queues behind it.
    docA.text = 'dav 1\nnode a1';
    docA.version = 2;
    mockState.onDidChangeTextDocument?.({ document: docA, contentChanges: [{ text: '1' }] });
    mockState.onDidChangeTextEditorSelection?.({
      textEditor: { document: docA },
      selections: [{ active: { line: 0, character: 12 } }],
    });

    // Rapid edits 2..5 arrive before edit 1 settles, then active editor switches to docB.
    for (let i = 3; i <= 6; i += 1) {
      docA.text = `dav 1\nnode a${i}`;
      docA.version = i;
      mockState.onDidChangeTextDocument?.({ document: docA, contentChanges: [{ text: `${i}` }] });
      mockState.onDidChangeTextEditorSelection?.({
        textEditor: { document: docA },
        selections: [{ active: { line: 0, character: 10 + i } }],
      });
    }
    mockState.onDidChangeActiveTextEditor?.({ document: docB });
    mockState.onDidChangeTextEditorSelection?.({
      textEditor: { document: docB },
      selections: [{ active: { line: 0, character: 6 } }],
    });

    expect(mockState.posted).toHaveLength(1);

    // Settle edit 1 -> flushes docB (skipping a3..a6 and all docA cursors).
    mockState.deferred.shift()?.resolve(true);
    await flushMicrotasks();
    expect(mockState.posted).toEqual([
      { type: 'docChanged', dsl: 'dav 1\nnode a1', uri: 'file:///a.dav', version: 2 },
      { type: 'docChanged', dsl: 'dav 1\nnode b', uri: 'file:///b.dav', version: 1 },
    ]);

    // Settle docB -> flushes docB's cursor (offset 6).
    mockState.deferred.shift()?.resolve(true);
    await flushMicrotasks();
    expect(mockState.posted).toEqual([
      { type: 'docChanged', dsl: 'dav 1\nnode a1', uri: 'file:///a.dav', version: 2 },
      { type: 'docChanged', dsl: 'dav 1\nnode b', uri: 'file:///b.dav', version: 1 },
      { type: 'cursorMoved', offset: 6 },
    ]);

    // Queue another edit and dispose before settlement -> nothing more is posted.
    docB.text = 'dav 1\nnode b2';
    docB.version = 2;
    mockState.onDidChangeTextDocument?.({ document: docB, contentChanges: [{ text: '2' }] });
    mockState.onDidDispose?.();
    mockState.deferred.shift()?.resolve(true);
    await flushMicrotasks();
    expect(mockState.posted).toHaveLength(3);
  });
});
