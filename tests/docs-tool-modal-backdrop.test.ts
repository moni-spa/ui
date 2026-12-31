import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Window as HappyWindow } from 'happy-dom';
import {
  closeDialogRespectingClosedBy,
  defaultIsModalDialog,
  initEmbeddedModalBridge,
  observeModalDialogs,
  type ModalState,
  type ModalStateMessage,
} from '../docs/src/embedded-modal-bridge.ts';

const ROOT = resolve(import.meta.dir, '..');
const readRepoFile = (relPath: string) => readFileSync(resolve(ROOT, relPath), 'utf8');
async function tick() {
  await new Promise<void>((resolveTick) => setTimeout(resolveTick, 0));
  await win.happyDOM.waitUntilComplete();
}

let win: HappyWindow;
let doc: Document;
let parentMessages: unknown[];
let parentWin: Window;

/**
 * happy-dom's `:modal` selector always returns false. Wrap `matches` so tests can
 * simulate modal vs non-modal (`showModal()` vs `show()`) precisely like Chromium.
 */
function createDialog(
  id: string,
  opts: { modal?: boolean; closedby?: string | null; attached?: boolean } = {},
): HTMLDialogElement & { __setModal: (value: boolean) => void } {
  const dialog = doc.createElement('dialog') as HTMLDialogElement;
  dialog.id = id;
  if (opts.closedby !== undefined && opts.closedby !== null) dialog.setAttribute('closedby', opts.closedby);
  let isModal = opts.modal ?? false;
  const originalMatches = dialog.matches.bind(dialog);
  dialog.matches = ((selector: string) =>
    selector === ':modal' ? isModal && dialog.open : originalMatches(selector)) as typeof dialog.matches;
  const tagged = dialog as HTMLDialogElement & { __setModal: (value: boolean) => void };
  tagged.__setModal = (value: boolean) => {
    isModal = value;
  };
  if (opts.attached !== false) doc.body.appendChild(dialog);
  return tagged;
}

function openModal(dialog: HTMLDialogElement & { __setModal: (value: boolean) => void }) {
  dialog.__setModal(true);
  dialog.showModal();
}

function openNonModal(dialog: HTMLDialogElement & { __setModal: (value: boolean) => void }) {
  dialog.__setModal(false);
  dialog.show();
}

function postParentMessage(data: unknown, source: unknown = parentWin) {
  const event = new win.MessageEvent('message', { data, source: source as never });
  (win as unknown as { dispatchEvent(ev: unknown): void }).dispatchEvent(event);
}

beforeEach(() => {
  win = new HappyWindow();
  doc = win.document as unknown as Document;
  parentMessages = [];
  parentWin = {
    postMessage(message: unknown) {
      parentMessages.push(message);
    },
  } as unknown as Window;
});

afterEach(async () => {
  await win.happyDOM.close();
});

describe('Embedded tool modal bridge (Workbench / Lab → Docs)', () => {
  test('defaultIsModalDialog uses :modal and ignores closed or non-dialog elements', () => {
    const dialog = createDialog('d', { modal: false });
    expect(defaultIsModalDialog(dialog)).toBe(false);
    openModal(dialog);
    expect(defaultIsModalDialog(dialog)).toBe(true);
    dialog.__setModal(false);
    expect(defaultIsModalDialog(dialog)).toBe(false);
    dialog.close();
    dialog.__setModal(true);
    expect(defaultIsModalDialog(dialog)).toBe(false);

    const div = doc.createElement('div') as unknown as HTMLDialogElement;
    expect(defaultIsModalDialog(div)).toBe(false);
  });

  test('observeModalDialogs counts nested modals top-most ordered, ignores non-modal show(), dedupes onChange and disposes', async () => {
    const d1 = createDialog('d1', { closedby: 'any' });
    const d2 = createDialog('d2', { closedby: 'any' });
    const dNonModal = createDialog('d-nonmodal', { closedby: 'any' });
    const changes: ModalState[] = [];
    const observer = observeModalDialogs({ doc, win: win as unknown as Window, onChange: (s) => changes.push(s) });

    expect(observer.getState()).toEqual({ open: false, count: 0 });
    expect(changes).toEqual([]);

    openModal(d1);
    await tick();
    expect(observer.getState()).toEqual({ open: true, count: 1 });
    expect(changes).toEqual([{ open: true, count: 1 }]);
    expect(observer.getTopDialog()).toBe(d1);

    openModal(d2);
    await tick();
    expect(observer.getState()).toEqual({ open: true, count: 2 });
    expect(changes).toEqual([
      { open: true, count: 1 },
      { open: true, count: 2 },
    ]);
    expect(observer.getTopDialog()).toBe(d2);

    // Repeated sync without changes must not spam onChange.
    observer.sync();
    observer.sync();
    expect(changes).toHaveLength(2);

    // Non-modal show() must not dim the host.
    openNonModal(dNonModal);
    await tick();
    expect(observer.getState()).toEqual({ open: true, count: 2 });
    expect(changes).toHaveLength(2);

    d2.close();
    await tick();
    expect(observer.getState()).toEqual({ open: true, count: 1 });
    expect(changes.at(-1)).toEqual({ open: true, count: 1 });
    expect(observer.getTopDialog()).toBe(d1);

    d1.close();
    await tick();
    expect(observer.getState()).toEqual({ open: false, count: 0 });
    expect(changes.at(-1)).toEqual({ open: false, count: 0 });

    // toggle event capture also syncs even if no attribute mutation happens.
    d1.__setModal(true);
    d1.setAttribute('open', '');
    d1.dispatchEvent(new win.Event('toggle') as unknown as Event);
    expect(observer.getState()).toEqual({ open: true, count: 1 });
    d1.close();
    await tick();

    observer.dispose();
    const countBefore = changes.length;
    openModal(d2);
    await tick();
    expect(changes).toHaveLength(countBefore);
  });

  test('initEmbeddedModalBridge emits modal-state {source,type,open,count} to the parent and dedupes', async () => {
    const d1 = createDialog('b1', { closedby: 'any' });
    const d2 = createDialog('b2', { closedby: 'any' });
    const d3 = createDialog('b3', { closedby: 'any' });
    const bridge = initEmbeddedModalBridge({
      source: 'mn-wb',
      doc,
      win: win as unknown as Window,
      parentWin,
    });

    // Initial state is emitted so a host that missed a previous close resets cleanly.
    expect(parentMessages).toEqual([{ source: 'mn-wb', type: 'modal-state', open: false, count: 0 }]);

    openModal(d1);
    await tick();
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-wb', type: 'modal-state', open: true, count: 1 });

    openModal(d2);
    await tick();
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-wb', type: 'modal-state', open: true, count: 2 });

    openNonModal(d3);
    await tick();
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-wb', type: 'modal-state', open: true, count: 2 });
    expect(parentMessages).toHaveLength(3);

    d2.close();
    await tick();
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-wb', type: 'modal-state', open: true, count: 1 });

    d1.close();
    await tick();
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-wb', type: 'modal-state', open: false, count: 0 });
    const emitted = parentMessages.length;
    bridge.sync();
    bridge.sync();
    expect(parentMessages).toHaveLength(emitted);
    expect((parentMessages[0] as ModalStateMessage).source).toBe('mn-wb');
    expect((parentMessages[0] as ModalStateMessage).type).toBe('modal-state');

    bridge.dispose();
  });

  test('modal-dismiss respects closedby, closes top-most first and honors cancel listeners', async () => {
    const lower = createDialog('lower', { closedby: 'any' });
    const upper = createDialog('upper', { closedby: 'any' });
    const closed: string[] = [];
    lower.addEventListener('close', () => closed.push('lower'));
    upper.addEventListener('close', () => closed.push('upper'));

    const bridge = initEmbeddedModalBridge({
      source: 'mn-lab',
      doc,
      win: win as unknown as Window,
      parentWin,
    });
    openModal(lower);
    openModal(upper);
    await tick();
    expect(bridge.getState()).toEqual({ open: true, count: 2 });

    // Messages from an unrelated source are ignored.
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss' }, { postMessage() {} });
    await tick();
    expect(bridge.getState()).toEqual({ open: true, count: 2 });

    // Backdrop dismiss closes the top-most closedby="any" dialog only.
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss' });
    await tick();
    expect(upper.open).toBe(false);
    expect(lower.open).toBe(true);
    expect(closed).toEqual(['upper']);
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-lab', type: 'modal-state', open: true, count: 1 });

    // closedby="closerequest" ignores backdrop click but honors Escape reason.
    lower.setAttribute('closedby', 'closerequest');
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss', reason: 'backdrop' });
    await tick();
    expect(lower.open).toBe(true);
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss', reason: 'escape' });
    await tick();
    expect(lower.open).toBe(false);
    expect(parentMessages.at(-1)).toEqual({ source: 'mn-lab', type: 'modal-state', open: false, count: 0 });

    // closedby="none" never closes, not even on Escape.
    const locked = createDialog('locked', { closedby: 'none' });
    openModal(locked);
    await tick();
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss', reason: 'escape' });
    await tick();
    expect(locked.open).toBe(true);
    expect(bridge.getState()).toEqual({ open: true, count: 1 });
    locked.close();
    await tick();

    // A cancel listener that prevents default takes over closing (e.g. morph animation).
    const animated = createDialog('animated', { closedby: 'any' });
    let cancelSeen = 0;
    animated.addEventListener('cancel', (e) => {
      cancelSeen += 1;
      e.preventDefault();
    });
    openModal(animated);
    await tick();
    postParentMessage({ source: 'mn-docs', type: 'modal-dismiss' });
    await tick();
    expect(cancelSeen).toBe(1);
    expect(animated.open).toBe(true);
    animated.close();
    await tick();

    bridge.dispose();
  });

  test('closeDialogRespectingClosedBy covers closed, closedby variants and default closerequest', () => {
    const dialog = createDialog('c', { closedby: 'any' });
    expect(closeDialogRespectingClosedBy(dialog)).toBe(false);

    openModal(dialog);
    dialog.close();
    dialog.setAttribute('closedby', 'closerequest');
    // Closed dialog is never touched.
    expect(closeDialogRespectingClosedBy(dialog)).toBe(false);

    openModal(dialog);
    expect(closeDialogRespectingClosedBy(dialog, 'backdrop')).toBe(false);
    expect(dialog.open).toBe(true);
    expect(closeDialogRespectingClosedBy(dialog, 'escape')).toBe(true);
    expect(dialog.open).toBe(false);

    dialog.setAttribute('closedby', 'any');
    openModal(dialog);
    expect(closeDialogRespectingClosedBy(dialog, 'backdrop')).toBe(true);
    expect(dialog.open).toBe(false);

    dialog.removeAttribute('closedby');
    openModal(dialog);
    expect(closeDialogRespectingClosedBy(dialog, 'backdrop')).toBe(false);
    expect(dialog.open).toBe(true);
    dialog.close();
  });
});

describe('Docs host modal scrim contract', () => {
  test('docs/index.html ships the cross-document scrim with dialog-matching tokens, panes, forced-colors and reduced-motion support', () => {
    const html = readRepoFile('docs/index.html');
    const overlays = readRepoFile('packages/core/src/styles/components/overlays.css');

    // Same scrim color/alpha as .mn-dialog::backdrop / .mn-sheet::backdrop
    expect(overlays).toMatch(/\.mn-dialog::backdrop\s*\{[^}]*color-mix\(in srgb, var\(--mn-color-scrim\) 32%, transparent\)/);
    const scrimCss = html.match(/\.doc-tool-modal-scrim-pane\s*\{[^}]*\}/)?.[0] ?? '';
    expect(scrimCss).toContain('color-mix(in srgb, var(--mn-color-scrim) 32%, transparent)');

    // Scrim markup with 4 panes around the iframe hole
    expect(html).toContain('id="doc-tool-modal-scrim"');
    expect(html).toContain('class="doc-tool-modal-scrim"');
    expect(html).toMatch(/id="doc-tool-modal-scrim"[^>]*data-open="false"/);
    for (const pane of ['top', 'bottom', 'left', 'right']) {
      expect(html).toContain(`data-pane="${pane}"`);
    }
    expect(html).toMatch(/\.doc-tool-modal-scrim\s*\{[^}]*z-index:\s*60/);
    expect(html).toMatch(/\.doc-tool-modal-scrim\s*\{[^}]*pointer-events:\s*none/);
    expect(html).toMatch(/\.doc-tool-modal-scrim\[data-open='true'\]\s+\.doc-tool-modal-scrim-pane\s*\{[^}]*pointer-events:\s*auto/);
    expect(html).toMatch(/--_scrim-top/);
    expect(html).toMatch(/--_scrim-bottom/);
    expect(html).toMatch(/--_scrim-left/);
    expect(html).toMatch(/--_scrim-right/);

    // Accessibility / display mode support
    expect(html).toMatch(/@media\s*\(forced-colors:\s*active\)\s*\{[^}]*\.doc-tool-modal-scrim-pane\s*\{[^}]*background-color:\s*CanvasText/);
    expect(html).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[^}]*\.doc-tool-modal-scrim\s*\{[^}]*transition:\s*none/);
    expect(html).toMatch(/html\[data-mn-reduced-motion='true'\]\s+\.doc-tool-modal-scrim\s*\{[^}]*transition:\s*none/);
  });

  test('docs/src/app.ts listens for modal-state from the tool iframe, toggles the scrim, tracks geometry and forwards dismiss', () => {
    const app = readRepoFile('docs/src/app.ts');
    expect(app).toContain("document.getElementById('doc-tool-modal-scrim')");
    expect(app).toContain("data.type !== 'modal-state'");
    expect(app).toContain("data.source !== 'mn-wb' && data.source !== 'mn-lab'");
    expect(app).toContain('e.source !== iframe.contentWindow');
    expect(app).toContain('getBoundingClientRect()');
    expect(app).toContain("toolModalScrim.style.setProperty('--_scrim-top'");
    expect(app).toContain("toolModalScrim.style.setProperty('--_scrim-bottom'");
    expect(app).toContain("toolModalScrim.style.setProperty('--_scrim-left'");
    expect(app).toContain("toolModalScrim.style.setProperty('--_scrim-right'");
    expect(app).toContain('requestAnimationFrame(tick)');
    expect(app).toContain('toolModalScrim.dataset.open = String(toolModalOpen)');
    expect(app).toContain("type: 'modal-dismiss'");
    expect(app).toContain('dismissToolIframeModal');
    expect(app).toContain('setToolModalState(false, 0)');
    // Route mount/unmount and iframe load reset the scrim.
    expect(app).toMatch(/function mountRoute[\s\S]*?setToolModalState\(false, 0\);/);
    expect(app).toMatch(/const onToolLoad = \(\) => \{[\s\S]*?setToolModalState\(false, 0\);[\s\S]*?postThemeSyncToToolIframe\(\);/);
    // Clicks on any scrim pane dismiss the iframe modal.
    expect(app).toMatch(/toolModalScrim\.addEventListener\('click'[\s\S]*?dismissToolIframeModal\('backdrop'\)/);
  });

  test('Workbench and Lab embedded apps install the shared bridge with their own source and guard standalone usage', () => {
    const wb = readRepoFile('docs/src/workbench/app.ts');
    expect(wb).toContain("import { initEmbeddedModalBridge } from '../embedded-modal-bridge.ts'");
    expect(wb).toContain('if (window.parent !== window)');
    expect(wb).toContain("initEmbeddedModalBridge({ source: 'mn-wb' })");

    const lab = readRepoFile('docs/src/lab/app.ts');
    expect(lab).toContain("import { initEmbeddedModalBridge, type ModalDismissReason } from '../embedded-modal-bridge.ts'");
    expect(lab).toContain('if (window.parent !== window)');
    expect(lab).toContain('source: \'mn-lab\'');
    expect(lab).toContain('getNestedCount: getNestedModalCount');
    expect(lab).toContain('dismissNested: dismissNestedArtboardModal');
    // Lab aggregates modal-state notifications from nested workbench artboard iframes.
    expect(lab).toMatch(/data\.source === 'mn-wb' && data\.type === 'modal-state'/);
    expect(lab).toContain('artboardModalStates.set(sourceWindow, count)');
    expect(lab).toContain('artboardModalStates.delete(sourceWindow)');
    expect(lab).toContain('clearArtboardModalState(rt)');
    expect(lab).toContain('artboardModalStates.clear()');
  });
});
