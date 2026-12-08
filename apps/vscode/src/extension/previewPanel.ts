import { randomBytes } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as vscode from 'vscode';
import {
  type HostToWebviewMessage,
  INITIAL_DOC_ELEMENT_ID,
  isWebviewToHostMessage,
  serializeInitialDoc,
  type WebviewToHostMessage,
} from '../protocol/messages';
import { exportDocumentToHtml, exportDocumentToSvg, isDavDocument, toRange } from './documents';
import { t, uiLocale } from './locale';

const previewTitle = (doc: vscode.TextDocument): string =>
  `${t('プレビュー', 'Preview')}: ${fileBasename(doc.uri.fsPath)}`;

const inlineCssCache = new Map<string, { stamp: string; css: string }>();

export function clearWebviewAssetCache(): void {
  inlineCssCache.clear();
}

function isSafeInlineStyle(content: string): boolean {
  return !/<\/style/i.test(content) && !content.includes('<!--');
}

/**
 * Reads `webview.css` once per extension root, to put it in the page: the toolbar is styled
 * before the script arrives, with one request fewer. `null` when the file cannot be read (as
 * in unit-test mocks) or is not safe to inline, and the page links to it instead.
 *
 * The copy is kept for as long as the file is the same. Installing a build over one of the
 * same version replaces the file while this extension host keeps running, and the script,
 * which is always read from disk, would otherwise run with the stylesheet of the build before.
 *
 * The script stays a file of its own. The lazy documentation chunk imports from it, and an
 * inline copy would have no URL to import from, so the browser would load and run it twice.
 */
function readInlineWebviewCss(webviewRootFsPath: string): string | null {
  const file = join(webviewRootFsPath, 'assets', 'webview.css');
  const cached = inlineCssCache.get(webviewRootFsPath);
  let stamp: string;
  try {
    const { mtimeMs, size } = statSync(file);
    stamp = `${mtimeMs}:${size}`;
  } catch {
    return cached?.css ?? null;
  }
  if (cached?.stamp === stamp) return cached.css;
  try {
    const css = readFileSync(file, 'utf8');
    if (!isSafeInlineStyle(css)) return null;
    inlineCssCache.set(webviewRootFsPath, { stamp, css });
    return css;
  } catch {
    return null;
  }
}

export const PREVIEW_VIEW_TYPE = 'dav.canvasPreview';

/** Minimal document shape read when building a `docChanged` message. */
export interface PreviewDocumentSnapshot {
  readonly uri: { toString(): string };
  readonly version?: number;
  readonly isClosed?: boolean;
  getText(): string;
}

export type PreviewMessageSender = (
  msg: HostToWebviewMessage,
) => Thenable<boolean> | Promise<boolean> | boolean | undefined;

/**
 * Coalesces host-to-webview `docChanged` and `cursorMoved` messages while a `webview.postMessage`
 * IPC send is in flight, without timers.
 *
 * When idle, messages are sent immediately and synchronously. While an IPC send is pending, only
 * the latest document reference (deferring `getText()` until flush) and latest cursor offset are
 * kept; a newer document discards any earlier buffered cursor offset so offsets never mismatch.
 */
export class PreviewMessageQueue {
  private inFlight = false;
  private generation = 0;
  private pendingDoc: PreviewDocumentSnapshot | null = null;
  private pendingCursor: number | null = null;

  constructor(private readonly send: PreviewMessageSender) {}

  postDocument(doc: PreviewDocumentSnapshot): void {
    if (this.inFlight) {
      this.pendingDoc = doc;
      // Any cursor offset buffered for an earlier text is invalid for this newer text.
      this.pendingCursor = null;
      return;
    }
    this.dispatchDocument(doc);
  }

  postCursor(offset: number): void {
    if (this.inFlight) {
      this.pendingCursor = offset;
      return;
    }
    this.dispatch({ type: 'cursorMoved', offset });
  }

  reset(): void {
    this.generation += 1;
    this.inFlight = false;
    this.pendingDoc = null;
    this.pendingCursor = null;
  }

  private dispatchDocument(doc: PreviewDocumentSnapshot): void {
    if (doc.isClosed) {
      this.pendingCursor = null;
      this.inFlight = false;
      return;
    }
    this.dispatch({
      type: 'docChanged',
      dsl: doc.getText(),
      uri: doc.uri.toString(),
      ...(typeof doc.version === 'number' ? { version: doc.version } : {}),
    });
  }

  private dispatch(msg: HostToWebviewMessage): void {
    const gen = this.generation;
    this.inFlight = true;
    let pending: ReturnType<PreviewMessageSender>;
    try {
      pending = this.send(msg);
    } catch {
      if (this.generation === gen) {
        this.inFlight = false;
        this.pendingDoc = null;
        this.pendingCursor = null;
      }
      return;
    }
    Promise.resolve(pending).then(
      () => this.onSettled(gen),
      () => this.onSettled(gen),
    );
  }

  private onSettled(gen: number): void {
    if (this.generation !== gen) return;
    if (this.pendingDoc !== null) {
      const doc = this.pendingDoc;
      this.pendingDoc = null;
      // Keep `pendingCursor` so a cursor event for this document flushes right after it.
      this.dispatchDocument(doc);
      return;
    }
    if (this.pendingCursor !== null) {
      const offset = this.pendingCursor;
      this.pendingCursor = null;
      this.dispatch({ type: 'cursorMoved', offset });
      return;
    }
    this.inFlight = false;
  }
}

/** The one preview panel, which shows the most recent `.dav` document. */
export class CanvasPanelManager {
  private panel: vscode.WebviewPanel | null = null;
  private messageQueue: PreviewMessageQueue | null = null;
  activeDocument: vscode.TextDocument | null = null;
  private disposables: vscode.Disposable[] = [];

  constructor(private readonly extensionUri: vscode.Uri) {}

  open(document: vscode.TextDocument): void {
    if (this.panel) {
      this.showDocument(document, true);
      return;
    }

    // The editor keeps the focus, so that typing goes on while the preview opens.
    const panel = vscode.window.createWebviewPanel(
      PREVIEW_VIEW_TYPE,
      previewTitle(document),
      { viewColumn: vscode.ViewColumn.Beside, preserveFocus: true },
      { ...this.webviewOptions(), retainContextWhenHidden: true },
    );
    this.attach(panel, document);
  }

  /**
   * Takes over a panel that VS Code kept across a window reload. `state` is what the webview
   * last saved: the URI of its document. A panel whose document is gone is closed.
   */
  async restore(panel: vscode.WebviewPanel, state: unknown): Promise<void> {
    const uri =
      typeof state === 'object' && state !== null && 'uri' in state ? state.uri : undefined;
    if (this.panel || typeof uri !== 'string') {
      panel.dispose();
      return;
    }
    let document: vscode.TextDocument;
    try {
      document = await vscode.workspace.openTextDocument(vscode.Uri.parse(uri));
    } catch {
      panel.dispose();
      return;
    }
    // A preview opened while the document was being opened is the one preview.
    if (this.panel) {
      panel.dispose();
      return;
    }
    panel.webview.options = this.webviewOptions();
    panel.title = previewTitle(document);
    this.attach(panel, document);
  }

  private get webviewRoot(): vscode.Uri {
    return vscode.Uri.joinPath(this.extensionUri, 'dist', 'webview');
  }

  private webviewOptions(): vscode.WebviewOptions {
    return { enableScripts: true, localResourceRoots: [this.webviewRoot] };
  }

  private attach(panel: vscode.WebviewPanel, document: vscode.TextDocument): void {
    this.activeDocument = document;
    this.panel = panel;
    this.messageQueue?.reset();
    this.messageQueue = new PreviewMessageQueue((msg) => panel.webview.postMessage(msg));
    panel.webview.html = this.buildWebviewHtml(panel.webview, this.webviewRoot, document);

    this.disposables.push(
      panel.onDidDispose(() => {
        this.messageQueue?.reset();
        this.messageQueue = null;
        this.panel = null;
        this.activeDocument = null;
        for (const d of this.disposables) d.dispose();
        this.disposables = [];
      }),
      panel.webview.onDidReceiveMessage((msg: unknown) => {
        if (!isWebviewToHostMessage(msg)) return;
        this.onWebviewMessage(msg).catch((err: unknown) => {
          const detail = err instanceof Error ? err.message : String(err);
          void vscode.window.showErrorMessage(`DynamicArchitectViewer: ${detail}`);
        });
      }),
      vscode.workspace.onDidChangeTextDocument((e) => {
        // Save and dirty-state notifications fire with no contentChanges; skip redundant IPC.
        if (Array.isArray(e.contentChanges) && e.contentChanges.length === 0) return;
        if (this.isActive(e.document)) this.postDocument(e.document);
      }),
      vscode.window.onDidChangeTextEditorSelection((e) => {
        if (this.isActive(e.textEditor.document)) {
          const offset = e.textEditor.document.offsetAt(
            e.selections[0]?.active ?? new vscode.Position(0, 0),
          );
          this.postCursor(offset);
        }
      }),
      vscode.window.onDidChangeActiveTextEditor((editor) => {
        if (editor && isDavDocument(editor.document)) {
          this.showDocument(editor.document);
        }
      }),
      vscode.workspace.onDidRenameFiles((e) => {
        void this.followRename(e.files);
      }),
    );
  }

  /**
   * Previews the file at its new name after it, or a folder that holds it, is renamed, whether or
   * not its editor is the one in front: the title, the place an export is suggested at and the
   * text a double click shows follow it.
   */
  private async followRename(
    files: readonly { readonly oldUri: vscode.Uri; readonly newUri: vscode.Uri }[],
  ): Promise<void> {
    const shown = this.activeDocument?.uri.toString();
    if (shown === undefined) return;
    for (const { oldUri, newUri } of files) {
      const from = oldUri.toString();
      if (shown !== from && !shown.startsWith(`${from}/`)) continue;
      const uri =
        shown === from ? newUri : vscode.Uri.parse(newUri.toString() + shown.slice(from.length));
      try {
        const doc = await vscode.workspace.openTextDocument(uri);
        // Unless another document was previewed meanwhile.
        if (this.activeDocument?.uri.toString() === shown) this.showDocument(doc);
      } catch {
        // Gone again: the preview keeps what it shows.
      }
      return;
    }
  }

  private showDocument(doc: vscode.TextDocument, reveal = false): void {
    this.activeDocument = doc;
    if (!this.panel) return;
    this.panel.title = previewTitle(doc);
    if (reveal) this.panel.reveal(this.panel.viewColumn ?? vscode.ViewColumn.Beside, true);
    this.postDocument(doc);
  }

  private isActive(doc: vscode.TextDocument): boolean {
    return doc.uri.toString() === this.activeDocument?.uri.toString();
  }

  private postDocument(doc: vscode.TextDocument): void {
    this.messageQueue?.postDocument(doc);
  }

  private postCursor(offset: number): void {
    this.messageQueue?.postCursor(offset);
  }

  private async onWebviewMessage(msg: WebviewToHostMessage): Promise<void> {
    const doc = this.activeDocument;
    if (!doc) return;

    switch (msg.type) {
      case 'ready':
        // Posted whatever the page says it has: the URI and version cannot tell, as a file
        // closed, changed on disk and opened again starts at version 1 again. The page decides
        // by the text and draws nothing again for the text it has (`DocumentSession`).
        this.postDocument(doc);
        break;

      case 'revealRange': {
        // In the column that shows the text, so that no other editor is covered by a second
        // copy of it; in the first column where none does.
        const shown = vscode.window.visibleTextEditors.find(
          (e) => e.document.uri.toString() === doc.uri.toString(),
        );
        const column = shown?.viewColumn ?? vscode.ViewColumn.One;
        const editor = await vscode.window.showTextDocument(doc, column, false);
        const range = toRange(editor.document, msg.from, msg.to);
        editor.selection = new vscode.Selection(range.start, range.end);
        editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
        break;
      }

      case 'exportHtml':
        await exportDocumentToHtml(doc, msg.dsl, msg.labels);
        break;

      case 'exportSvg':
        await exportDocumentToSvg(doc, {
          dsl: msg.dsl,
          animate: msg.animate,
          camera: msg.camera,
          step: msg.step,
          ...(!msg.animate && msg.labels ? { labels: true } : {}),
        });
        break;
    }
  }

  private buildWebviewHtml(
    webview: vscode.Webview,
    webviewRoot: vscode.Uri,
    document: vscode.TextDocument,
  ): string {
    const nonce = randomNonce();
    const inlineCss = readInlineWebviewCss(webviewRoot.fsPath);
    const assetUri = (name: string): string =>
      webview.asWebviewUri(vscode.Uri.joinPath(webviewRoot, 'assets', name)).toString();
    const initialDocJson = serializeInitialDoc({
      uri: document.uri.toString(),
      dsl: document.getText(),
      ...(typeof document.version === 'number' ? { version: document.version } : {}),
    });

    const csp = [
      "default-src 'none'",
      `img-src ${webview.cspSource} data:`,
      `style-src 'nonce-${nonce}' ${webview.cspSource}`,
      `script-src 'nonce-${nonce}' ${webview.cspSource}`,
      // The search for where the zones go runs in a worker, which the page starts from a blob.
      'worker-src blob:',
    ].join('; ');

    const styleTag =
      inlineCss !== null
        ? `<style nonce="${nonce}">${inlineCss}</style>`
        : `<link rel="stylesheet" href="${assetUri('webview.css')}">`;
    const scriptTag = `<script nonce="${nonce}" type="module" src="${assetUri('webview.js')}"></script>`;

    return [
      '<!DOCTYPE html>',
      `<html lang="${uiLocale()}">`,
      '<head>',
      '<meta charset="UTF-8">',
      `<meta http-equiv="Content-Security-Policy" content="${csp}">`,
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      styleTag,
      '<title>DynamicArchitectViewer</title>',
      '</head>',
      '<body>',
      '<div id="root"></div>',
      `<script id="${INITIAL_DOC_ELEMENT_ID}" type="application/json">${initialDocJson}</script>`,
      scriptTag,
      '</body>',
      '</html>',
    ].join('\n');
  }
}

function fileBasename(fsPath: string): string {
  return fsPath.split(/[\\/]/).pop() || 'Untitled.dav';
}

function randomNonce(): string {
  return randomBytes(16).toString('hex');
}
