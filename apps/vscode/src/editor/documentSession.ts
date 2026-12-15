import { type ElementSource, findAtOffset, hasFatalError, parse, type SourceMap } from '../dsl';
import { computeLayout, type Layout, provisionalLayout, type Rect } from '../layout';
import type { DavDocument } from '../model/types';
import { countLinks, SETTLE_FROM_LINKS, type ZonePlanner } from './zonePlanner';

/** A text that can be drawn, with what was worked out from it. */
export interface ValidState {
  dsl: string;
  document: DavDocument;
  docJson: string;
  layout: Layout;
  sourceMap: SourceMap;
}

/** What the session tells the page that draws. */
export interface SessionView {
  /** Another document is being shown: nothing of the last one may survive into it. */
  switched(uri: string | undefined): void;
  /** New text arrived; `fatal` when it has errors and nothing to draw. */
  textChanged(dsl: string, fatal: boolean): void;
  /** Draw this: a new diagram, or the last one again when the new text cannot be drawn. */
  show(valid: ValidState): void;
  /** The editor's cursor is on this element and in this step of the diagram last shown. */
  cursorAt(elementId: string | null, stepIndex: number | null): void;
}

/** What the host sends when the text changes. */
export interface DocumentChange {
  dsl: string;
  uri?: string | undefined;
  version?: number | undefined;
}

let empty: ValidState | undefined;
function emptyState(): ValidState {
  if (!empty) {
    const parsed = parse('');
    empty = {
      dsl: '',
      document: parsed.document,
      docJson: JSON.stringify(parsed.document),
      layout: computeLayout(parsed.document),
      sourceMap: parsed.sourceMap,
    };
  }
  return empty;
}

/**
 * Which document the preview is on and what of it can be drawn: everything the webview keeps
 * between two messages of the host that is not on the page itself.
 *
 * A text with fatal errors is not drawn; the last one that could be stays, and the cursor and a
 * double click, which point into the editor's text, mean nothing on it. A text whose layout
 * takes a search is drawn once the search is done (see `ZonePlanner`), and until then the
 * diagram before it stays too. A cursor position that arrives meanwhile is an offset into text
 * the preview does not show yet, so it waits for that diagram. But where the diagram before it
 * has the same shape, as after a node is renamed, the text is drawn on that layout at once
 * (`provisionalLayout`), and again if the search places anything elsewhere.
 */
export class DocumentSession {
  readonly #planner: ZonePlanner;
  readonly #view: SessionView;
  #uri: string | undefined;
  #version: number | undefined;
  #dsl = '';
  #valid: ValidState | null = null;
  #awaitingLayout = false;
  #provisional = false;
  #heldCursorOffset: number | null = null;
  /** What waits for the first diagram of this document (`whenDrawn`). */
  #heldUntilDrawn: (() => void) | null = null;

  constructor(planner: ZonePlanner, view: SessionView) {
    this.#planner = planner;
    this.#view = view;
  }

  get uri(): string | undefined {
    return this.#uri;
  }

  get version(): number | undefined {
    return this.#version;
  }

  /** The text as the editor has it, whether or not it can be drawn. */
  get dsl(): string {
    return this.#dsl;
  }

  /** The last text that could be drawn; an empty diagram while there is none. */
  get valid(): ValidState {
    return this.#valid ?? emptyState();
  }

  docChanged({ dsl, uri, version }: DocumentChange): void {
    // The page may have this very text already, from what the host put into it. The text decides,
    // not the version: a file closed, changed on disk and opened again has the same URI and
    // starts at version 1 again.
    if (uri !== undefined && uri === this.#uri && dsl === this.#dsl) {
      this.#version = version;
      return;
    }
    if (uri !== this.#uri) {
      this.#uri = uri;
      this.#planner.cancel();
      this.#awaitingLayout = false;
      this.#provisional = false;
      this.#heldCursorOffset = null;
      this.#heldUntilDrawn = null;
      this.#valid = null;
      this.#view.switched(uri);
    }
    this.#version = version;
    this.#apply(dsl);
  }

  cursorMoved(offset: number): void {
    if (this.#awaitingLayout) {
      this.#heldCursorOffset = offset;
      return;
    }
    // An offset is into the editor's text: while the picture is the one of an earlier text,
    // kept because this one cannot be drawn, the cursor is on nothing of it.
    if (this.#dsl !== this.valid.dsl) {
      this.#view.cursorAt(null, null);
      return;
    }
    const hit = findAtOffset(this.valid.sourceMap, offset);
    this.#view.cursorAt(hit.elementId, hit.stepIndex);
  }

  /**
   * Where an element of the picture is written in the editor's text; nothing while the picture
   * is the one of an earlier text.
   */
  sourceOf(elementId: string): ElementSource | undefined {
    if (this.#dsl !== this.valid.dsl) return undefined;
    return this.valid.sourceMap.elements.get(elementId);
  }

  /**
   * Does `act` once a diagram of this document is drawn: at once when one is, else when the
   * first is, as after a switch to a document whose layout is still being searched. Until then
   * `valid` is the empty diagram, and an export would send no text at all. Only the last `act`
   * waits; another document, or a text that cannot be drawn, drops it.
   */
  whenDrawn(act: () => void): void {
    if (this.#valid) act();
    else this.#heldUntilDrawn = act;
  }

  #apply(dsl: string): void {
    this.#dsl = dsl;
    const parsed = parse(dsl);
    const fatal = hasFatalError(parsed);
    this.#view.textChanged(dsl, fatal);
    if (fatal) {
      // A held offset was into a text before this one: it means nothing here.
      this.#heldCursorOffset = null;
      this.#heldUntilDrawn = null;
      this.#view.show(this.valid);
      return;
    }
    const docJson = JSON.stringify(parsed.document);
    if (
      this.#valid &&
      !(this.#provisional && this.#awaitingLayout) &&
      docJson === this.#valid.docJson
    ) {
      this.#valid = { ...this.#valid, dsl, sourceMap: parsed.sourceMap };
      if (this.#awaitingLayout) {
        // Cancel any in-flight search for a superseded edit so a stale answer cannot overwrite this diagram.
        this.#planner.cancel();
        this.#awaitingLayout = false;
        // A held offset belonged to the superseded pending text, not this one.
        this.#heldCursorOffset = null;
        const held = this.#heldUntilDrawn;
        this.#heldUntilDrawn = null;
        held?.();
      }
      return;
    }
    const draw = (layout: Layout, provisional = false) => {
      this.#awaitingLayout = false;
      this.#provisional = provisional;
      // Preserve newer text/sourceMap if a semantic no-op edit arrived while a provisional draw's search ran.
      const latest = this.#valid?.docJson === docJson ? this.#valid : null;
      this.#valid = {
        dsl: latest ? latest.dsl : dsl,
        document: parsed.document,
        docJson,
        layout,
        sourceMap: latest ? latest.sourceMap : parsed.sourceMap,
      };
      this.#view.show(this.#valid);
      if (this.#heldCursorOffset !== null) {
        const offset = this.#heldCursorOffset;
        this.#heldCursorOffset = null;
        this.cursorMoved(offset);
      }
      const held = this.#heldUntilDrawn;
      this.#heldUntilDrawn = null;
      held?.();
    };
    // A newer valid text supersedes any cursor offset held for an earlier pending layout.
    this.#heldCursorOffset = null;
    this.#awaitingLayout = true;
    // A node renamed or a line made dashed can move nodes, but the layout the diagram had still
    // places all of it: the text is drawn on that at once, and again only if its own differs.
    // On large diagrams (`>= SETTLE_FROM_LINKS` links), skip the provisional redraw so typing does
    // not stall the main thread with re-routing and SVG rebuilds before the layout settles.
    const early =
      countLinks(parsed.document) < SETTLE_FROM_LINKS
        ? provisionalLayout(parsed.document)
        : undefined;
    if (early) draw(early, true);
    // With no diagram of this document on screen yet, the preview is empty until this one is.
    this.#planner.whenPlanned(
      parsed.document,
      () => {
        this.#provisional = false;
        const layout = computeLayout(parsed.document);
        if (!early || !sameLayout(early, layout)) draw(layout, false);
      },
      this.#valid === null,
    );
  }
}

/** Whether two layouts give every node and group the same place and size. */
function sameLayout(a: Layout, b: Layout): boolean {
  const same = (p: Record<string, Rect>, q: Record<string, Rect>): boolean => {
    const ids = Object.keys(p);
    return (
      ids.length === Object.keys(q).length &&
      ids.every((id) => {
        const r = p[id];
        const s = q[id];
        return (
          !!r && !!s && r.x === s.x && r.y === s.y && r.width === s.width && r.height === s.height
        );
      })
    );
  };
  return same(a.nodes, b.nodes) && same(a.groups, b.groups);
}
