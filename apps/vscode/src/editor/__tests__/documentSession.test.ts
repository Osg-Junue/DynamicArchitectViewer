import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { hasFatalError, parse } from '../../dsl';
import { adoptLayout, planLayout, provisionalLayout } from '../../layout';
import { DocumentSession, type SessionView } from '../documentSession';
import { countLinks, SETTLE_FROM_LINKS, SETTLE_MS, ZonePlanner } from '../zonePlanner';
import { FakeWorker } from './fakeWorker';
import { largeDiagram } from './largeDiagram';

const REPO = resolve(__dirname, '../../../../..');
/** A diagram with links long enough that its zones are searched for a better place. */
const SEARCHED = readFileSync(resolve(REPO, 'promo/pv/architecture-en.dav'), 'utf8');
const SMALL = `dav 1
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
/** A text with an error and nothing to draw. */
const BROKEN = 'dav 1\nnode\n';
/** The text with something added to the name of its first node. */
const renameFirst = (text: string, more: string): string =>
  text.replace(/(node \w+ ")([^"]*)(")/, `$1$2${more}$3`);
/** Words that widen the box under the first node's station, which the rails keep clear of. */
const WIDER = ' and a longer name';
const WIDEST = ' and a much longer name';

/** Everything the session told the page, in order. */
function setup() {
  const worker = new FakeWorker();
  const told: string[] = [];
  const view: SessionView = {
    switched: (uri) => told.push(`switched ${uri}`),
    textChanged: (_dsl, fatal) => told.push(`text ${fatal ? 'fatal' : 'ok'}`),
    show: (valid) => told.push(`show ${valid.document.nodes.length} nodes`),
    cursorAt: (elementId, stepIndex) => told.push(`cursor ${elementId} step ${stepIndex}`),
  };
  const session = new DocumentSession(new ZonePlanner(() => worker), view);
  return { session, worker, told };
}

describe('DocumentSession', () => {
  // The layout remembers its last plan; each test starts without one.
  beforeEach(() => adoptLayout('', undefined));

  it('uses a text that cannot be drawn, or the tests below prove nothing', () => {
    expect(hasFatalError(parse(BROKEN))).toBe(true);
    expect(hasFatalError(parse(SMALL))).toBe(false);
  });

  it('shows an empty diagram before any text has arrived', () => {
    const { session } = setup();
    expect(session.valid.document.nodes).toEqual([]);
    expect(session.dsl).toBe('');
    expect(session.uri).toBeUndefined();
  });

  it('shows a text that needs no search at once', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    expect(told).toEqual(['switched file:///a.dav', 'text ok', 'show 2 nodes']);
    expect(session.valid.dsl).toBe(SMALL);
    expect([session.uri, session.version]).toEqual(['file:///a.dav', 1]);
  });

  it('ignores the text it has already drawn, and draws another even at a version it has seen', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    told.length = 0;
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    expect(told).toEqual([]);
    // A file closed, changed on disk and opened again starts at version 1 again.
    session.docChanged({ dsl: `${SMALL}node c "C"\n`, uri: 'file:///a.dav', version: 1 });
    expect(told).toEqual(['text ok', 'show 3 nodes']);
    // A later version with the text already drawn, as after an edit and its undo: nothing is
    // drawn again, and the version is kept.
    session.docChanged({ dsl: `${SMALL}node c "C"\n`, uri: 'file:///a.dav', version: 2 });
    expect(told).toEqual(['text ok', 'show 3 nodes']);
    expect(session.version).toBe(2);
  });

  it('keeps the last diagram while the text cannot be drawn', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    told.length = 0;
    session.docChanged({ dsl: BROKEN, uri: 'file:///a.dav', version: 2 });
    expect(told).toEqual(['text fatal', 'show 2 nodes']);
    // What is exported is the text that is drawn; what the documentation edits is the editor's.
    expect(session.valid.dsl).toBe(SMALL);
    expect(session.dsl).toBe(BROKEN);
  });

  it('lets nothing of one document into another', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    told.length = 0;
    session.docChanged({ dsl: BROKEN, uri: 'file:///b.dav', version: 1 });
    expect(told).toEqual(['switched file:///b.dav', 'text fatal', 'show 0 nodes']);
    expect(session.valid.dsl).toBe('');
  });

  it('tells where the cursor is: on which element, in which step', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL });
    told.length = 0;
    session.cursorMoved(SMALL.indexOf('node b') + 5);
    session.cursorMoved(SMALL.indexOf('"second"'));
    expect(told).toEqual(['cursor b step null', 'cursor null step 1']);
  });

  it('points the cursor and a double click at nothing of a diagram kept from an earlier text', () => {
    const { session, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    const onB = SMALL.indexOf('node b') + 5;
    session.cursorMoved(onB);
    expect(session.sourceOf('b')).toEqual(expect.objectContaining({ id: 'b' }));
    told.length = 0;

    // Every declaration cut and an error left: the diagram of SMALL stays, and an offset into
    // this text would land on node b of SMALL.
    const cut = SMALL.replace('node a "A"\nnode b "B"\n', '');
    expect(hasFatalError(parse(cut))).toBe(true);
    session.docChanged({ dsl: cut, uri: 'file:///a.dav', version: 2 });
    session.cursorMoved(onB);
    expect(told).toEqual(['text fatal', 'show 2 nodes', 'cursor null step null']);
    expect(session.sourceOf('b')).toBeUndefined();
  });

  it('drops a cursor held for a search when a text that cannot be drawn arrives', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SMALL });
    session.docChanged({ dsl: SEARCHED });
    session.cursorMoved(SEARCHED.indexOf('step "Reserve stock"') + 8);
    session.docChanged({ dsl: BROKEN });
    told.length = 0;

    worker.answer();
    expect(told).toEqual(['show 9 nodes']);
  });

  it('holds an export until a diagram of the document is drawn, and sends no empty text', () => {
    const { session, worker } = setup();
    const sent: string[] = [];
    const exportNow = () => session.whenDrawn(() => sent.push(session.valid.dsl));
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    exportNow();
    expect(sent).toEqual([SMALL]);

    // Right after a switch to a document whose layout is searched, nothing of it is drawn.
    session.docChanged({ dsl: SEARCHED, uri: 'file:///b.dav', version: 1 });
    expect(session.valid.dsl).toBe('');
    exportNow();
    expect(sent).toEqual([SMALL]);
    worker.answer();
    expect(sent).toEqual([SMALL, SEARCHED]);

    // What waited is dropped with its document, and when a text that cannot be drawn follows.
    const longer = SEARCHED.replace('dav 1', 'dav 1\nnode audit "Audit log"');
    session.docChanged({ dsl: longer, uri: 'file:///c.dav', version: 1 });
    exportNow();
    session.docChanged({ dsl: SMALL, uri: 'file:///d.dav', version: 1 });
    session.docChanged({ dsl: longer, uri: 'file:///e.dav', version: 1 });
    exportNow();
    session.docChanged({ dsl: BROKEN, uri: 'file:///e.dav', version: 2 });
    worker.answer();
    expect(session.valid.dsl).toBe(longer);
    expect(sent).toEqual([SMALL, SEARCHED]);
  });

  it('keeps the last diagram until the search for the next is done', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SMALL, uri: 'file:///a.dav', version: 1 });
    told.length = 0;
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 2 });
    expect(told).toEqual(['text ok']);
    expect(session.valid.dsl).toBe(SMALL);
    expect(session.dsl).toBe(SEARCHED);

    worker.answer();
    expect(told).toEqual(['text ok', 'show 9 nodes']);
    expect(session.valid.dsl).toBe(SEARCHED);
  });

  it('holds a cursor that arrives during the search, and places it in the new text', () => {
    const { session, worker, told } = setup();
    // The same offset means the first step in the short text, and the second in the long one.
    const longer = SEARCHED.replace('dav 1', 'dav 1\nnode audit "Audit log"');
    const offset = SEARCHED.indexOf('step "Reserve stock"') + 8;
    session.docChanged({ dsl: longer });
    worker.answer();
    told.length = 0;

    session.docChanged({ dsl: SEARCHED });
    session.cursorMoved(offset);
    expect(told).toEqual(['text ok']);
    worker.answer();
    expect(told).toEqual(['text ok', 'show 9 nodes', 'cursor null step 1']);

    // Only the last position counts, and it is told once.
    told.length = 0;
    session.cursorMoved(offset);
    expect(told).toEqual(['cursor null step 1']);
  });

  it('draws a renamed node at once on the layout it had, and again only where its own differs', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED });
    worker.answer();
    told.length = 0;

    const renamed = renameFirst(SEARCHED, WIDER);
    session.docChanged({ dsl: renamed });
    expect(told).toEqual(['text ok', 'show 9 nodes']);
    expect(session.valid.dsl).toBe(renamed);
    // Its own layout is still worked out. It places every node as before, so nothing is drawn again.
    expect(worker.posted).toHaveLength(2);
    worker.answer();
    expect(told).toEqual(['text ok', 'show 9 nodes']);

    session.docChanged({ dsl: renameFirst(SEARCHED, WIDEST) });
    const request = worker.posted.at(-1);
    if (!request) throw new Error('nothing was posted');
    const own = planLayout(request.doc);
    const [id, rect] = Object.entries(own.nodes)[0] ?? [];
    if (!id || !rect) throw new Error('no node');
    own.nodes[id] = { ...rect, y: rect.y + 1000 };
    worker.onmessage?.({ data: { key: request.key, layout: own } });
    expect(told).toEqual(['text ok', 'show 9 nodes', 'text ok', 'show 9 nodes', 'show 9 nodes']);
    // what the worker sent, with records that have no prototype again
    expect(session.valid.layout).toEqual(own);
  });

  it('places a cursor at once in a text drawn on the layout it had', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED });
    worker.answer();
    told.length = 0;

    const renamed = renameFirst(SEARCHED, WIDER);
    session.docChanged({ dsl: renamed });
    session.cursorMoved(renamed.indexOf('step "Reserve stock"') + 8);
    expect(told).toEqual(['text ok', 'show 9 nodes', 'cursor null step 1']);
  });

  it('shows the last diagram again when a broken text arrives during the search', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SMALL });
    told.length = 0;
    session.docChanged({ dsl: SEARCHED });
    session.docChanged({ dsl: BROKEN });
    expect(told).toEqual(['text ok', 'text fatal', 'show 2 nodes']);
    // The search goes on: its text is the last that can be drawn.
    worker.answer();
    expect(told.at(-1)).toBe('show 9 nodes');
    expect(session.valid.dsl).toBe(SEARCHED);
  });

  it('drops a search when a document that cannot be drawn takes over', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 1 });
    session.docChanged({ dsl: BROKEN, uri: 'file:///b.dav', version: 1 });
    told.length = 0;

    // Without the drop, the first document's diagram would appear under the second's name.
    worker.answer();
    expect(told).toEqual([]);
    expect(session.valid.dsl).toBe('');
  });

  it('drops a search when another document takes over', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 1 });
    session.cursorMoved(10);
    session.docChanged({ dsl: SMALL, uri: 'file:///b.dav', version: 1 });
    told.length = 0;

    worker.answer();
    expect(told).toEqual([]);
    expect(session.valid.dsl).toBe(SMALL);
    // The cursor held for the first document is gone with it.
    session.cursorMoved(SMALL.indexOf('node a') + 5);
    expect(told).toEqual(['cursor a step null']);
  });

  it('searches a large diagram at once while nothing is shown, and after a pause once one is', () => {
    vi.useFakeTimers();
    try {
      const workers: FakeWorker[] = [];
      const told: string[] = [];
      const view: SessionView = {
        switched: () => {},
        textChanged: () => {},
        show: (valid) => told.push(`show ${valid.document.nodes.length} nodes`),
        cursorAt: () => {},
      };
      const planner = new ZonePlanner(() => {
        const worker = new FakeWorker(false);
        workers.push(worker);
        return worker;
      });
      const session = new DocumentSession(planner, view);
      const answerAll = () => {
        for (let busy = workers.filter((w) => w.busy); busy.length > 0; ) {
          busy[0]?.answer();
          busy = workers.filter((w) => w.busy);
        }
      };

      session.docChanged({ dsl: largeDiagram(), uri: 'file:///large.dav', version: 1 });
      expect(workers.filter((w) => w.busy)).toHaveLength(1);
      answerAll();
      expect(told).toEqual(['show 40 nodes']);

      session.docChanged({ dsl: largeDiagram('node more'), uri: 'file:///large.dav', version: 2 });
      expect(workers.filter((w) => w.busy)).toHaveLength(0);
      vi.advanceTimersByTime(SETTLE_MS);
      expect(workers.filter((w) => w.busy)).toHaveLength(1);
      answerAll();
      expect(told).toEqual(['show 40 nodes', 'show 41 nodes']);
    } finally {
      vi.useRealTimers();
    }
  });
  it('stops the search of a large diagram for another document, and starts that one at once', () => {
    vi.useFakeTimers();
    try {
      const workers: FakeWorker[] = [];
      const told: string[] = [];
      const view: SessionView = {
        switched: () => {},
        textChanged: () => {},
        show: (valid) => told.push(`show ${valid.document.nodes.length} nodes`),
        cursorAt: () => {},
      };
      const planner = new ZonePlanner(() => {
        const worker = new FakeWorker(false);
        workers.push(worker);
        return worker;
      });
      const session = new DocumentSession(planner, view);

      session.docChanged({ dsl: largeDiagram(), uri: 'file:///one.dav', version: 1 });
      session.docChanged({ dsl: largeDiagram('node more'), uri: 'file:///two.dav', version: 1 });
      // Nobody waits for the first search any more, and nothing is on screen until the second
      // document is drawn: the first worker is ended, and the second search starts at once on a
      // new one, without settling.
      expect(workers.map((w) => [w.terminated, w.busy])).toEqual([
        [true, false],
        [false, true],
      ]);

      workers[1]?.answer();
      expect(told).toEqual(['show 41 nodes']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('skips provisional draw at >= SETTLE_FROM_LINKS links while keeping it below the threshold', () => {
    vi.useFakeTimers();
    try {
      const makeDiagramWithLinks = (links: number): string => {
        const lines = ['dav 1'];
        for (let i = 0; i < 11; i++) lines.push(`node n${i} "N${i}"`);
        lines.push('step "Flow" {');
        let added = 0;
        for (let i = 0; i < 11 && added < links; i++) {
          for (let j = i + 1; j < 11 && added < links; j++) {
            lines.push(`  static n${i} --> n${j}`);
            added++;
          }
        }
        lines.push('}');
        return `${lines.join('\n')}\n`;
      };

      const runBoundaryCase = (links: number) => {
        adoptLayout('', undefined);
        const worker = new FakeWorker(false);
        const told: string[] = [];
        const session = new DocumentSession(new ZonePlanner(() => worker), {
          switched: () => {},
          textChanged: (_dsl, fatal) => told.push(`text ${fatal ? 'fatal' : 'ok'}`),
          show: (valid) => told.push(`show ${valid.document.nodes.length} nodes`),
          cursorAt: () => {},
        });
        const answerWithStub = () => {
          const req = worker.posted.at(-1);
          if (!req) throw new Error('nothing posted');
          worker.answered = worker.posted.length;
          worker.onmessage?.({ data: { key: req.key, layout: { nodes: {}, groups: {} } } });
        };

        const base = makeDiagramWithLinks(links);
        expect(countLinks(parse(base).document)).toBe(links);
        session.docChanged({ dsl: base, uri: `file:///links-${links}.dav`, version: 1 });
        answerWithStub();
        told.length = 0;

        const renamed = renameFirst(base, WIDER);
        // Confirm provisionalLayout itself would return a layout if not gated by A1.
        expect(provisionalLayout(parse(renamed).document)).toBeDefined();
        session.docChanged({ dsl: renamed, uri: `file:///links-${links}.dav`, version: 2 });
        return { session, worker, told, base, renamed, answerWithStub };
      };

      // Below threshold (49 links): draws provisionally right away.
      const below = runBoundaryCase(SETTLE_FROM_LINKS - 1);
      expect(below.told).toEqual(['text ok', 'show 11 nodes']);
      expect(below.session.valid.dsl).toBe(below.renamed);
      expect(below.worker.posted).toHaveLength(2);

      // At threshold (50 links): skips provisional draw and waits for settle + worker.
      const atThreshold = runBoundaryCase(SETTLE_FROM_LINKS);
      expect(atThreshold.told).toEqual(['text ok']);
      expect(atThreshold.session.valid.dsl).toBe(atThreshold.base);
      expect(atThreshold.worker.posted).toHaveLength(1);
      vi.advanceTimersByTime(SETTLE_MS);
      expect(atThreshold.worker.posted).toHaveLength(2);
      atThreshold.answerWithStub();
      expect(atThreshold.told).toEqual(['text ok', 'show 11 nodes']);
      expect(atThreshold.session.valid.dsl).toBe(atThreshold.renamed);
    } finally {
      vi.useRealTimers();
    }
  });

  it('skips view.show() on comment and whitespace edits while refreshing sourceMap for cursor highlights', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 1 });
    worker.answer();
    told.length = 0;

    const leading = '// architecture notes\n\n  // spacing\n';
    const commented = `${leading}${SEARCHED}`;
    session.docChanged({ dsl: commented, uri: 'file:///a.dav', version: 2 });

    expect(told).toEqual(['text ok']);
    expect(worker.posted).toHaveLength(1);
    expect(session.valid.dsl).toBe(commented);

    // Cursor highlight and double-click source lookup must use the refreshed offsets.
    const stepOffset = commented.indexOf('step "Reserve stock"') + 8;
    session.cursorMoved(stepOffset);
    expect(told).toEqual(['text ok', 'cursor null step 1']);

    const firstNode = session.valid.document.nodes[0];
    expect(firstNode).toBeDefined();
    if (!firstNode) return;
    const span = session.sourceOf(firstNode.id);
    expect(span).toBeDefined();
    expect(span?.from).toBeGreaterThanOrEqual(leading.length);
  });

  it('cancels an in-flight structural search on undo back to the shown document and prevents stale overwrite', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 1 });
    worker.answer();
    told.length = 0;

    // Structural edit B starts a worker while valid still holds A.
    const structuralB = `${SEARCHED}\nnode audit "Audit log"\n`;
    session.docChanged({ dsl: structuralB, uri: 'file:///a.dav', version: 2 });
    expect(told).toEqual(['text ok']);
    expect(worker.posted).toHaveLength(2);
    expect(session.valid.dsl).toBe(SEARCHED);

    // Cursor moved inside pending B is held (must not apply stale B offsets to A).
    session.cursorMoved(structuralB.indexOf('node audit') + 5);
    expect(told).toEqual(['text ok']);

    // Undo back to semantically identical A before worker B finishes.
    const restoredA = `// restored\n${SEARCHED}`;
    session.docChanged({ dsl: restoredA, uri: 'file:///a.dav', version: 3 });
    expect(told).toEqual(['text ok', 'text ok']);
    expect(session.valid.dsl).toBe(restoredA);

    // Stale worker B finishes: must neither redraw nor overwrite A.
    worker.answer();
    expect(told).toEqual(['text ok', 'text ok']);
    expect(session.valid.dsl).toBe(restoredA);
    expect(session.valid.document.nodes).toHaveLength(9);

    // #awaitingLayout was cleared: cursor moves and whenDrawn work immediately.
    session.cursorMoved(restoredA.indexOf('step "Reserve stock"') + 8);
    expect(told).toEqual(['text ok', 'text ok', 'cursor null step 1']);
    let drawnCalled = 0;
    session.whenDrawn(() => drawnCalled++);
    expect(drawnCalled).toBe(1);
  });

  it('keeps comment edits intact when a provisional layout search finishes with a new layout', () => {
    const { session, worker, told } = setup();
    session.docChanged({ dsl: SEARCHED, uri: 'file:///a.dav', version: 1 });
    worker.answer();
    told.length = 0;

    const renamed = renameFirst(SEARCHED, WIDER);
    session.docChanged({ dsl: renamed, uri: 'file:///a.dav', version: 2 });
    expect(told).toEqual(['text ok', 'show 9 nodes']);
    expect(worker.posted).toHaveLength(2);

    // Comment edit while the renamed diagram's search is still in-flight.
    const renamedCommented = `// note\n${renamed}`;
    session.docChanged({ dsl: renamedCommented, uri: 'file:///a.dav', version: 3 });
    expect(told).toEqual(['text ok', 'show 9 nodes', 'text ok']);
    expect(session.valid.dsl).toBe(renamedCommented);

    // Worker completes with a shifted layout: must draw it while keeping the commented DSL/sourceMap.
    const request = worker.posted.at(-1);
    if (!request) throw new Error('nothing posted');
    const own = planLayout(request.doc);
    const [id, rect] = Object.entries(own.nodes)[0] ?? [];
    if (!id || !rect) throw new Error('no node');
    own.nodes[id] = { ...rect, y: rect.y + 1000 };
    worker.onmessage?.({ data: { key: request.key, layout: own } });

    expect(told).toEqual(['text ok', 'show 9 nodes', 'text ok', 'show 9 nodes']);
    expect(session.valid.dsl).toBe(renamedCommented);
    expect(session.valid.layout).toEqual(own);
    session.cursorMoved(renamedCommented.indexOf('step "Reserve stock"') + 8);
    expect(told.at(-1)).toBe('cursor null step 1');
  });
});
