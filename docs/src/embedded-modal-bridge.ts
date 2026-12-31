/**
 * Embedded tool ↔ Docs host modal-state bridge.
 *
 * A native `<dialog>` shown with `showModal()` paints its `::backdrop` only over the
 * viewport of the document that owns it. When Workbench (`workbench.html`) or Visual
 * Lab (`lab.html`) are embedded in the Docs SPA iframe, the Docs rail, subnav and
 * mobile chrome live in the parent document and would stay at full brightness.
 *
 * This module watches modal dialogs inside the tool document (via the native `toggle`
 * / `close` events plus a `MutationObserver` fallback and an initial scan), emits
 * `{ source, type: 'modal-state', open, count }` to the parent window, and handles
 * host-requested dismissal (`{ source: 'mn-docs', type: 'modal-dismiss', reason }`)
 * while respecting each dialog's `closedby` attribute.
 */

export type EmbeddedToolSource = 'mn-wb' | 'mn-lab';
export type ModalDismissReason = 'backdrop' | 'escape';

export interface ModalState {
  open: boolean;
  count: number;
}

export interface ModalStateMessage extends ModalState {
  source: EmbeddedToolSource;
  type: 'modal-state';
}

export interface ModalDismissMessage {
  source: 'mn-docs';
  type: 'modal-dismiss';
  reason?: ModalDismissReason;
}

export type ModalPredicate = (dialog: HTMLDialogElement) => boolean;

/**
 * Default modal predicate. `:modal` matches only dialogs opened with `showModal()`
 * (including declarative `command="show-modal"`), never non-modal `show()` dialogs
 * or top-layer popovers.
 */
export function defaultIsModalDialog(dialog: HTMLDialogElement): boolean {
  if (!dialog || dialog.localName !== 'dialog' || !dialog.open) return false;
  try {
    return dialog.matches(':modal');
  } catch {
    // Legacy engines without `:modal` selector support: fall back to any open dialog.
    return true;
  }
}

function collectModalDialogs(doc: Document, isModal: ModalPredicate): HTMLDialogElement[] {
  const found: HTMLDialogElement[] = [];
  for (const el of Array.from(doc.querySelectorAll('dialog'))) {
    const dialog = el as HTMLDialogElement;
    try {
      if (isModal(dialog)) found.push(dialog);
    } catch {
      // ignore malformed predicates on individual nodes
    }
  }
  return found;
}

/**
 * Requests close on a dialog the way the native close watcher / light dismiss would,
 * respecting `closedby`:
 * - `closedby="none"`: never closes.
 * - `closedby="any"`: closes on backdrop dismiss and Escape.
 * - `closedby="closerequest"` (default): only closes on an Escape/close request.
 * A cancelable `cancel` event is dispatched first, exactly as on Escape, for `confirmDialog()` and the pages
 * that ask before closing.
 */
export function closeDialogRespectingClosedBy(
  dialog: HTMLDialogElement,
  reason: ModalDismissReason = 'backdrop',
): boolean {
  if (!dialog.open) return false;
  const mode = (dialog.getAttribute('closedby') ?? 'closerequest').trim().toLowerCase();
  if (mode === 'none') return false;
  if (reason === 'backdrop' && mode !== 'any') return false;

  const EventCtor = dialog.ownerDocument?.defaultView?.Event ?? Event;
  const cancelEvent = new EventCtor('cancel', { bubbles: false, cancelable: true });
  const proceed = dialog.dispatchEvent(cancelEvent);
  if (!proceed) return true;
  if (dialog.open) {
    try {
      dialog.close();
    } catch {
      dialog.removeAttribute('open');
    }
  }
  return true;
}

export interface ModalDialogObserverOptions {
  doc?: Document;
  win?: Window;
  isModal?: ModalPredicate;
  onChange?: (state: ModalState) => void;
}

export interface ModalDialogObserver {
  getState(): ModalState;
  getTopDialog(): HTMLDialogElement | null;
  sync(): ModalState;
  dismissTop(reason?: ModalDismissReason): boolean;
  dispose(): void;
}

/**
 * Observes open modal `<dialog>` elements in one document. Dialogs are ordered by
 * the moment they became modal so nested modals can be counted and dismissed
 * top-most first. Duplicate states are deduplicated before `onChange` fires.
 */
export function observeModalDialogs(options: ModalDialogObserverOptions = {}): ModalDialogObserver {
  const doc = options.doc ?? document;
  const win = options.win ?? doc.defaultView ?? (typeof window !== 'undefined' ? window : undefined);
  const isModal = options.isModal ?? defaultIsModalDialog;
  const onChange = options.onChange;
  const ordered: HTMLDialogElement[] = [];
  let lastState: ModalState = { open: false, count: 0 };
  let disposed = false;

  const computeOrder = () => {
    const current = collectModalDialogs(doc, isModal);
    const currentSet = new Set(current);
    for (let i = ordered.length - 1; i >= 0; i--) {
      if (!currentSet.has(ordered[i]!)) ordered.splice(i, 1);
    }
    for (const dialog of current) {
      if (!ordered.includes(dialog)) ordered.push(dialog);
    }
  };

  const sync = (notify = true): ModalState => {
    if (disposed) return { ...lastState };
    computeOrder();
    const next: ModalState = { open: ordered.length > 0, count: ordered.length };
    const changed = next.open !== lastState.open || next.count !== lastState.count;
    lastState = next;
    if (changed && notify) onChange?.({ ...next });
    return { ...next };
  };

  // Initial scan (captures dialogs already open before the bridge was installed).
  computeOrder();
  lastState = { open: ordered.length > 0, count: ordered.length };

  const onDialogEvent = (e: Event) => {
    const target = e.target as Element | null;
    if (target && target.localName === 'dialog') sync();
  };
  doc.addEventListener('toggle', onDialogEvent, true);
  doc.addEventListener('close', onDialogEvent, true);

  const winWithMO = win as (Window & typeof globalThis) | undefined;
  const MutationObserverCtor: typeof MutationObserver | undefined =
    winWithMO && typeof winWithMO.MutationObserver === 'function'
      ? winWithMO.MutationObserver
      : typeof MutationObserver !== 'undefined'
        ? MutationObserver
        : undefined;
  let mutationObserver: MutationObserver | null = null;
  if (MutationObserverCtor) {
    const isDialogNode = (node: Node): boolean => {
      if (node.nodeType !== 1) return false;
      const el = node as Element;
      return el.localName === 'dialog' || Boolean(el.querySelector?.('dialog'));
    };
    const mo = new MutationObserverCtor((mutations) => {
      const relevant = mutations.some((mutation) => {
        if (mutation.type === 'attributes') {
          const target = mutation.target as Element;
          return (
            target?.localName === 'dialog' &&
            (mutation.attributeName === 'open' || mutation.attributeName === 'hidden')
          );
        }
        if (mutation.type === 'childList') {
          const nodes = [...Array.from(mutation.addedNodes), ...Array.from(mutation.removedNodes)];
          return nodes.some(isDialogNode);
        }
        return false;
      });
      if (relevant) sync();
    });
    try {
      mo.observe(doc.documentElement ?? doc, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['open', 'hidden'],
      });
      mutationObserver = mo;
    } catch {
      // observe failed (e.g. detached document); toggle events still work
    }
  }

  return {
    getState: () => ({ ...lastState }),
    getTopDialog: () => (ordered.length > 0 ? ordered[ordered.length - 1]! : null),
    sync: () => sync(),
    dismissTop: (reason: ModalDismissReason = 'backdrop') => {
      if (disposed) return false;
      computeOrder();
      const top = ordered[ordered.length - 1];
      if (!top) return false;
      return closeDialogRespectingClosedBy(top, reason);
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      doc.removeEventListener('toggle', onDialogEvent, true);
      doc.removeEventListener('close', onDialogEvent, true);
      mutationObserver?.disconnect();
      ordered.length = 0;
    },
  };
}

export interface EmbeddedModalBridgeOptions {
  source: EmbeddedToolSource;
  doc?: Document;
  win?: Window;
  parentWin?: Window | null;
  isModal?: ModalPredicate;
  /** Extra open modal count contributed by nested iframes (e.g. Lab artboards). */
  getNestedCount?: () => number;
  /** Forward a host dismiss to nested iframes when no local modal is open. */
  dismissNested?: (reason: ModalDismissReason) => boolean;
  /** Listen for host `modal-dismiss` messages (default true). */
  handleDismiss?: boolean;
  /** Emit the initial state even when no modal is open (default true when embedded). */
  emitInitial?: boolean;
}

export interface EmbeddedModalBridge {
  getState(): ModalState;
  sync(): void;
  dismissTop(reason?: ModalDismissReason): boolean;
  dispose(): void;
}

/**
 * Wires modal observation inside an embedded tool document to its parent window.
 * In standalone pages (`window.parent === window`) the bridge is a no-op unless a
 * parent window is supplied, leaving the native `::backdrop` untouched.
 */
export function initEmbeddedModalBridge(options: EmbeddedModalBridgeOptions): EmbeddedModalBridge {
  const doc = options.doc ?? document;
  const win = options.win ?? doc.defaultView ?? window;
  const parentWin =
    options.parentWin !== undefined
      ? options.parentWin
      : win.parent && win.parent !== win
        ? win.parent
        : null;
  let disposed = false;
  let lastEmitted: ModalState | null = null;
  let observer!: ModalDialogObserver;

  const currentState = (): ModalState => {
    const direct = observer.getState();
    const nestedRaw = Number(options.getNestedCount?.() ?? 0);
    const nested = Number.isFinite(nestedRaw) ? Math.max(0, Math.trunc(nestedRaw)) : 0;
    const count = direct.count + nested;
    return { open: count > 0, count };
  };

  const emit = (force = false) => {
    if (disposed || !parentWin) return;
    const state = currentState();
    if (!force && lastEmitted && lastEmitted.open === state.open && lastEmitted.count === state.count) return;
    lastEmitted = { ...state };
    const message: ModalStateMessage = {
      source: options.source,
      type: 'modal-state',
      open: state.open,
      count: state.count,
    };
    try {
      parentWin.postMessage(message, '*');
    } catch {
      // parent window unreachable
    }
  };

  observer = observeModalDialogs({
    doc,
    win,
    isModal: options.isModal,
    onChange: () => emit(),
  });

  const dismissTop = (reason: ModalDismissReason = 'backdrop'): boolean => {
    if (observer.getState().open) {
      // The local modal is top-most: do not fall through to nested iframes when
      // its `closedby` refuses dismissal.
      return observer.dismissTop(reason);
    }
    return options.dismissNested?.(reason) ?? false;
  };

  const onMessage = (e: MessageEvent) => {
    if (parentWin && e.source && e.source !== parentWin) return;
    const data = e.data as Partial<ModalDismissMessage> | null;
    if (!data || data.source !== 'mn-docs' || data.type !== 'modal-dismiss') return;
    const reason: ModalDismissReason = data.reason === 'escape' ? 'escape' : 'backdrop';
    dismissTop(reason);
    emit();
  };

  if (parentWin) {
    if (options.handleDismiss !== false) win.addEventListener('message', onMessage);
    if (options.emitInitial !== false) emit(true);
  }

  return {
    getState: () => currentState(),
    sync: () => {
      observer.sync();
      emit();
    },
    dismissTop,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      observer.dispose();
      win.removeEventListener('message', onMessage);
    },
  };
}
