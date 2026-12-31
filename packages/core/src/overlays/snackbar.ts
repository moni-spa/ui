/** Notices at the bottom of the screen, one at a time. */
import { announce, topHost } from '../a11y/index.ts';
import { ICON_CLOSE, svgIcon } from '../icons/svg.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';

/** What a notice stays, and what it takes to leave: until then, the next one does not come. */
const SHOW_MS = 4000;
const LEAVE_MS = 220;
/** What a page keeps at its edges: a notice goes next to it, and never over it. */
const EDGE_PIECES = ['nav-bar', 'toolbar', 'fab', 'app-bar'];
const EDGE_GAP = 12;

export type SnackbarCloseReason = 'action' | 'dismiss' | 'timeout' | 'escape';

export interface SnackbarOptions extends EnhanceOptions {
  /** Text of the button that undoes or opens something. */
  actionLabel?: string;
  onAction?: () => void;
  /** Adds a button to close it. By default, only when it does not leave on its own. */
  closeButton?: boolean;
  closeLabel?: string;
  /** Anchor position: `'bottom'` (default) or `'top'`. */
  position?: 'bottom' | 'top';
  /**
   * Time it stays. By default, 4000 ms; with an action it waits for the user, unless another notice is
   * waiting. With 0 it always waits.
   */
  durationMs?: number;
  /** Takes the place of the one on the screen and of the ones that wait. */
  immediate?: boolean;
  onClose?: (reason: SnackbarCloseReason) => void;
}

interface QueueEntry {
  message: string;
  options: SnackbarOptions;
  resolveDismiss: () => void;
}

const queue: QueueEntry[] = [];
/** The one on the screen. */
let active: { entry: QueueEntry; dismiss: () => void; hurry: () => void } | null = null;
let leaving = false;

/**
 * Moves a notice away from its edge of the window, so that it covers none of the `pieces` and is not behind the
 * keyboard of a phone. `kept` is what it already keeps from the edge: it does not go back to it.
 */
function makeRoom(el: HTMLElement, pieces: string, side: 'top' | 'bottom', kept = 0): void {
  el.style.removeProperty(side);
  const { innerHeight, visualViewport: view } = window;
  /** Where something starts and ends, counting from the edge. */
  const span = ({ top, bottom }: DOMRect): [number, number] =>
    side === 'top' ? [top, bottom] : [innerHeight - bottom, innerHeight - top];
  const own = el.getBoundingClientRect();
  const [start] = span(own);
  // The keyboard covers the window without making it shorter
  const covered = view ? (side === 'top' ? view.offsetTop : innerHeight - view.offsetTop - view.height) : 0;
  let at = start + Math.max(0, covered);
  const spans = [...el.parentElement!.querySelectorAll(pieces)]
    .map((piece) => piece.getBoundingClientRect())
    .filter(({ left, right }) => right > own.left && left < own.right)
    .map(span)
    .sort((a, b) => a[0] - b[0]);
  for (const [near, far] of spans) {
    // One that takes half of the window is not at its edge
    if (far > at && near < at + el.offsetHeight && far < innerHeight / 2) at = far + EDGE_GAP;
  }
  const room = at - start > 1 ? Number.parseFloat(getComputedStyle(el)[side]) + at - start : 0;
  if (room > 0 || kept > 0) el.style[side] = `${Math.max(room, kept)}px`;
}

function drainQueue(): void {
  if (active || leaving || queue.length === 0 || typeof document === 'undefined') return;
  const entry = queue.shift()!;
  const { message, options } = entry;
  const prefix = options.prefix ?? getPrefix();
  const openAttr = dataAttr('open', prefix);

  const el = document.createElement('div');
  el.className = cls('snackbar', prefix);
  el.setAttribute('popover', 'manual');
  el.setAttribute('role', 'status');
  const side = options.position === 'top' ? 'top' : 'bottom';
  if (side === 'top') el.setAttribute(dataAttr('position', prefix), 'top');
  const text = document.createElement('span');
  text.textContent = message;
  el.appendChild(text);

  let closed = false;
  /** What is left to show it, or 0 while it waits for the user. */
  let remaining = options.durationMs ?? (options.actionLabel ? 0 : SHOW_MS);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const shownAt = Date.now();
  let startedAt = shownAt;
  /** Whether the pointer or the focus are on it, or the page cannot be seen. */
  let hovered = false;
  let before: HTMLElement | null = null;
  /** Stops listening, once it has closed. */
  const gone = new AbortController();
  const { signal } = gone;
  const held = () => hovered || document.hidden || el.contains(document.activeElement);

  const stopTimer = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    remaining = Math.max(400, remaining - (Date.now() - startedAt));
  };
  const syncTimer = () => {
    if (held()) stopTimer();
    else if (!closed && timer === undefined && remaining > 0) {
      startedAt = Date.now();
      timer = setTimeout(() => dismiss('timeout'), remaining);
    }
  };

  const dismiss = (reason: SnackbarCloseReason = 'dismiss') => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    gone.abort();
    // The page gets the focus back where it was
    if (el.contains(document.activeElement) && before?.isConnected) before.focus();
    if (typeof el.hidePopover === 'function') {
      try {
        el.hidePopover();
      } catch {
        // already closed
      }
    }
    el.removeAttribute(openAttr);
    active = null;
    leaving = true;
    options.onClose?.(reason);
    entry.resolveDismiss();
    setTimeout(() => {
      el.remove();
      leaving = false;
      drainQueue();
    }, LEAVE_MS);
  };

  const addButton = (name: string, reason: SnackbarCloseReason): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = cls(name, prefix);
    button.addEventListener('click', () => {
      if (reason === 'action') options.onAction?.();
      dismiss(reason);
    });
    el.appendChild(button);
    return button;
  };
  if (options.actionLabel) addButton('snackbar-action', 'action').textContent = options.actionLabel;
  if (options.closeButton ?? remaining <= 0) {
    const button = addButton('snackbar-close', 'dismiss');
    button.setAttribute('aria-label', options.closeLabel ?? getLabels().close);
    button.appendChild(svgIcon(ICON_CLOSE));
  }
  const first = el.querySelector('button');
  first?.setAttribute('aria-keyshortcuts', 'Alt+G');

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented) return;
    // The key that the guidelines give to reach it, since it does not take the focus on its own
    if (first && e.altKey && e.code === 'KeyG') {
      e.preventDefault();
      first.focus();
    } else if (e.key === 'Escape') {
      const inside = el.contains(document.activeElement);
      // It is for the notice, and not for the dialog that is behind
      if (inside) e.preventDefault();
      if (inside || (!options.actionLabel && !document.querySelector('dialog:modal'))) dismiss('escape');
    }
  };

  el.addEventListener('mouseenter', () => {
    hovered = true;
    syncTimer();
  });
  el.addEventListener('mouseleave', () => {
    hovered = false;
    syncTimer();
  });
  el.addEventListener('focusin', (e) => {
    const from = e.relatedTarget as HTMLElement | null;
    if (from && !el.contains(from)) before = from;
    syncTimer();
  });
  // The focus has not reached its new place yet
  el.addEventListener('focusout', () => setTimeout(syncTimer));
  document.addEventListener('keydown', onKeyDown, { signal });
  document.addEventListener('visibilitychange', syncTimer, { signal });

  const pieces = EDGE_PIECES.map((name) => sel(name, prefix)).join();
  const place = () => makeRoom(el, pieces, side);
  window.addEventListener('resize', place, { signal });
  window.visualViewport?.addEventListener('resize', place, { signal });
  window.visualViewport?.addEventListener('scroll', place, { signal });
  // A bar that was out of sight has come back
  document.addEventListener(
    'transitionend',
    (e) => {
      if ((e.target as Element).matches(pieces)) makeRoom(el, pieces, side, Number.parseFloat(el.style[side]) || 0);
    },
    { signal },
  );

  active = {
    entry,
    dismiss: () => dismiss(),
    hurry: () => {
      if (remaining > 0) return;
      remaining = Math.max(400, SHOW_MS - (Date.now() - shownAt));
      syncTimer();
    },
  };
  const show = () => {
    const host = topHost();
    host.appendChild(el);
    if (typeof el.showPopover === 'function') el.showPopover();
    else el.setAttribute(openAttr, '');
    place();
    if (host === document.body) return;
    // The dialog would take it along when it closes: it goes on from the page, without coming in again
    host.addEventListener('close', () => {
      if (closed) return;
      el.style.transition = 'none';
      show();
      void el.offsetWidth;
      el.style.transition = '';
    }, { once: true });
  };
  show();
  announce(message, 'polite');

  if (queue.length > 0 && options.durationMs === undefined) active.hurry();
  syncTimer();
}

/**
 * Shows a notice, or puts it behind the one on the screen. It does not take the focus: Alt+G takes the user to
 * its buttons, and from there Escape closes it. Returns how to close it and when it has closed.
 */
export function showSnackbar(
  message: string,
  options: SnackbarOptions = {},
): { dismiss: () => void; dismissed: Promise<void> } {
  let resolveDismiss = () => {};
  const dismissed = new Promise<void>((res) => {
    resolveDismiss = res;
  });
  const entry: QueueEntry = { message, options, resolveDismiss };

  if (options.immediate) clearSnackbars();
  queue.push(entry);
  // One that waits for the user does not hold back the rest
  if (active && active.entry.options.durationMs === undefined) active.hurry();
  drainQueue();

  return {
    dismiss: () => {
      const at = queue.indexOf(entry);
      if (at !== -1) {
        queue.splice(at, 1);
        resolveDismiss();
      } else if (active?.entry === entry) active.dismiss();
    },
    dismissed,
  };
}

/** Closes the notice on the screen and forgets the ones that wait. */
export function clearSnackbars(): void {
  for (const { resolveDismiss } of queue.splice(0)) resolveDismiss();
  active?.dismiss();
}
