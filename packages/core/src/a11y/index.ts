/** What every component needs for the keyboard and for screen readers: announcements, focus, arrows and letters. */

import { cls, dataAttr, nextId, sel } from '../prefix.ts';
import { createTypeahead } from './typeahead.ts';

export { createTypeahead, readableText, type Typeahead } from './typeahead.ts';

let liveRegionPolite: HTMLElement | null = null;
let liveRegionAssertive: HTMLElement | null = null;

/** The modal dialog that is on top, or the page: while it is open, what is outside it cannot be used or read. */
export function topHost(): HTMLElement {
  const open = [...document.querySelectorAll<HTMLElement>('dialog[open]')].reverse();
  return open.find((dialog) => dialog.matches(':modal')) ?? open[0] ?? document.body;
}

/**
 * Announces a message to screen readers using native `ariaNotify()` when supported,
 * falling back cleanly to a single shared visually-hidden `aria-live` node.
 */
export function announce(
  message: string,
  priority: 'polite' | 'assertive' = 'polite',
  target?: HTMLElement,
): void {
  if (typeof document === 'undefined' || !message) return;

  // While a modal dialog is open, what is outside it cannot speak either
  const host = (target ?? topHost()) as HTMLElement & {
    ariaNotify?: (text: string, opts?: { priority?: 'normal' | 'high' }) => void;
  };
  if (typeof host?.ariaNotify === 'function') {
    host.ariaNotify(message, { priority: priority === 'assertive' ? 'high' : 'normal' });
    return;
  }

  let region = priority === 'assertive' ? liveRegionAssertive : liveRegionPolite;
  if (!region || !region.isConnected) {
    region = document.createElement('div');
    region.setAttribute('aria-live', priority);
    region.setAttribute('aria-atomic', 'true');
    region.setAttribute('role', priority === 'assertive' ? 'alert' : 'status');
    region.setAttribute(dataAttr('live-region'), priority);
    region.style.cssText = 'position:fixed;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;pointer-events:none';
    host.appendChild(region);
    if (priority === 'assertive') liveRegionAssertive = region;
    else liveRegionPolite = region;
  } else if (region.parentElement !== host) {
    host.appendChild(region);
  }

  // Clear then write on next animation frame so identical messages re-announce reliably
  region.textContent = '';
  requestAnimationFrame(() => {
    if (region) region.textContent = message;
  });
}

/**
 * Toggles `role="alert"` off for one animation frame so screen readers re-announce
 * identical validation errors on repeated form submissions (captured from @material/web).
 */
export function reannounceError(element: HTMLElement): void {
  if (typeof requestAnimationFrame === 'undefined') return;
  element.removeAttribute('role');
  requestAnimationFrame(() => {
    element.setAttribute('role', 'alert');
  });
}

/** Has an element read together with what describes it, besides what already did. Returns how to undo it. */
export function describeBy(el: Element, id: string): () => void {
  const ids = () => (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
  if (ids().includes(id)) return () => {};
  el.setAttribute('aria-describedby', [...ids(), id].join(' '));
  return () => {
    const left = ids().filter((other) => other !== id);
    if (left.length > 0) el.setAttribute('aria-describedby', left.join(' '));
    else el.removeAttribute('aria-describedby');
  };
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isForcedColors(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(forced-colors: active)').matches;
}

export function isRtl(element: Element): boolean {
  if (typeof getComputedStyle === 'undefined') return false;
  return getComputedStyle(element).direction === 'rtl';
}

/** Whether the keys write in it. */
export function isTextEditable(node: EventTarget | null): boolean {
  if (!node || typeof node !== 'object' || !('tagName' in node)) return false;
  const el = node as HTMLElement;
  if (el.isContentEditable) return true;
  const tag = String(el.tagName || '').toUpperCase();
  if (tag === 'TEXTAREA') return true;
  if (tag === 'INPUT') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return !['button', 'checkbox', 'radio', 'range', 'reset', 'submit', 'color', 'file'].includes(
      type,
    );
  }
  return false;
}

/** Whether it is on the page, and not in something closed or put away. */
const isShown = (el: Element): boolean => el.checkVisibility?.() ?? true;

export interface RovingOptions {
  orientation?: 'horizontal' | 'vertical' | 'both';
  loop?: boolean;
  /** Text of an item, for the letters that lead to it. By default, what a screen reader says of it. */
  textOf?: (item: Element) => string;
  onActivate?: (item: HTMLElement, index: number) => void;
}

/** The list that a field opens is called like the field, unless it has a name of its own. */
export function nameList(list: HTMLElement, control: HTMLElement, label: HTMLElement | null | undefined, prefix: string): void {
  if (list.matches('[aria-label], [aria-labelledby]')) return;
  const [name, by] = [control.getAttribute('aria-label'), control.getAttribute('aria-labelledby') ?? (label && (label.id ||= nextId('label', prefix)))];
  if (name) list.setAttribute('aria-label', name);
  else if (by) list.setAttribute('aria-labelledby', by);
}

/** The options of a list, written with their role or with their class: each one gets what it lacks. */
export function optionsOf(list: HTMLElement, name: string, prefix: string): HTMLElement[] {
  const found = Array.from(list.querySelectorAll<HTMLElement>(`[role="option"], ${sel(name, prefix)}`));
  for (const el of found) {
    el.classList.add(cls(name, prefix));
    if (el.getAttribute('role') !== 'option') el.setAttribute('role', 'option');
  }
  return found;
}

/**
 * Attaches WAI-ARIA roving tabindex + RTL-aware arrow navigation + Home/End + typeahead.
 * Returns a cleanup disposer.
 */
export function createRovingTabindex(
  container: HTMLElement,
  itemSelector: string,
  options: RovingOptions = {},
): () => void {
  const orientation = options.orientation ?? 'horizontal';
  const loop = options.loop ?? true;
  const typeahead = createTypeahead(options.textOf);
  /** The `tabindex` that each item had. */
  const given = new Map<HTMLElement, string | null>();

  const getItems = () =>
    Array.from(container.querySelectorAll<HTMLElement>(itemSelector)).filter(
      (el) => !el.hidden && !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
    );

  const syncTabindex = (activeItem?: HTMLElement) => {
    const items = getItems();
    if (items.length === 0) return;
    const isChosen = (el: HTMLElement) => el.getAttribute('aria-selected') === 'true' || el.getAttribute('aria-checked') === 'true';
    // One that cannot be seen would leave the whole group out of reach
    const shown = items.filter(isShown);
    const among = shown.length > 0 ? shown : items;
    const target =
      activeItem ??
      among.find((el) => el.contains(document.activeElement)) ??
      among.find(isChosen) ??
      among.find((el) => el.getAttribute('tabindex') === '0') ??
      among[0]!;
    for (const item of items) {
      const desired = item === target ? '0' : '-1';
      const now = item.getAttribute('tabindex');
      if (!given.has(item)) given.set(item, now);
      if (now !== desired) item.setAttribute('tabindex', desired);
    }
    for (const item of given.keys()) if (!container.contains(item)) given.delete(item);
  };

  syncTabindex();

  const onKeyDown = (e: KeyboardEvent) => {
    // With Alt and an arrow the browser goes back: that is not for the options
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = (typeof e.composedPath === 'function' ? e.composedPath()[0] : e.target) ?? e.target;
    if (isTextEditable(target)) return;

    const items = getItems().filter(isShown);
    if (items.length === 0) return;
    const currentIdx = items.findIndex((el) => el.contains(document.activeElement));
    if (currentIdx === -1) return;

    const rtl = isRtl(container);
    const nextH = rtl ? 'ArrowLeft' : 'ArrowRight';
    const prevH = rtl ? 'ArrowRight' : 'ArrowLeft';

    let nextIdx: number | null = null;
    if ((orientation === 'horizontal' || orientation === 'both') && e.key === nextH) {
      nextIdx = currentIdx + 1;
    } else if ((orientation === 'horizontal' || orientation === 'both') && e.key === prevH) {
      nextIdx = currentIdx - 1;
    } else if ((orientation === 'vertical' || orientation === 'both') && e.key === 'ArrowDown') {
      nextIdx = currentIdx + 1;
    } else if ((orientation === 'vertical' || orientation === 'both') && e.key === 'ArrowUp') {
      nextIdx = currentIdx - 1;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = items.length - 1;
    } else {
      nextIdx = typeahead.find(e, items, currentIdx);
      if (nextIdx === -1) nextIdx = null;
    }

    if (nextIdx === null) return;
    e.preventDefault();

    if (loop) {
      nextIdx = ((nextIdx % items.length) + items.length) % items.length;
    } else {
      nextIdx = Math.max(0, Math.min(items.length - 1, nextIdx));
    }

    const nextItem = items[nextIdx]!;
    syncTabindex(nextItem);
    nextItem.focus();
    options.onActivate?.(nextItem, nextIdx);
  };

  // Pressed with the mouse, or reached by the page: coming back with Tab leads to the same one
  const onFocusIn = (e: FocusEvent) => {
    const item = getItems().find((el) => el.contains(e.target as Node));
    if (item) syncTabindex(item);
  };

  const mo =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => syncTabindex())
      : null;
  mo?.observe(container, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['disabled', 'aria-disabled', 'aria-selected', 'aria-checked', 'hidden', 'open'],
  });

  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  return () => {
    typeahead.reset();
    mo?.disconnect();
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusin', onFocusIn);
    // Without the arrows, the Tab key has to reach every one of them again
    for (const [item, tabindex] of given) {
      if (tabindex === null) item.removeAttribute('tabindex');
      else item.setAttribute('tabindex', tabindex);
    }
  };
}

const FOCUSABLE_SELECTOR =
  ':is(a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex], [contenteditable="true"]):not([tabindex="-1"])';

/** What Tab stops at inside `root`, also in open shadow roots and in what goes in their slots. */
export function getFocusableElements(root: ParentNode): HTMLElement[] {
  const result: HTMLElement[] = [];
  const walk = (node: ParentNode) => {
    for (const el of Array.from(node.children)) {
      if (!(el instanceof HTMLElement)) continue;
      if (el.hasAttribute('inert') || el.hidden || (el.tagName === 'FIELDSET' && el.hasAttribute('disabled'))) continue;
      if (el.matches(FOCUSABLE_SELECTOR)) result.push(el);
      if (el instanceof HTMLSlotElement) {
        for (const assigned of el.assignedElements({ flatten: true })) {
          if (assigned instanceof HTMLElement && assigned.matches(FOCUSABLE_SELECTOR)) {
            result.push(assigned);
          }
          walk(assigned);
        }
      }
      if (el.shadowRoot) walk(el.shadowRoot);
      walk(el);
    }
  };
  walk(root);
  return result;
}

/**
 * Traps Tab/Shift+Tab inside a modal container and restores focus to the trigger on release.
 */
export function createFocusTrap(container: HTMLElement): () => void {
  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const focusables = getFocusableElements(container);
    if (focusables.length === 0) {
      e.preventDefault();
      return;
    }
    const first = focusables[0]!;
    const last = focusables[focusables.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  container.addEventListener('keydown', onKeyDown);
  return () => {
    container.removeEventListener('keydown', onKeyDown);
    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
  };
}

/**
 * Gives the focus to a button that is pressed, because Safari does not: what it opens gives the focus back to whoever
 * had it, and the page would lose it.
 */
export function focusPressed(button: HTMLElement): void {
  if (document.activeElement !== button) button.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
}

/** Asks a dialog to close, as Escape does: it fires `cancel`, and it stays open if the page prevents it. */
export function requestClose(dialog: HTMLDialogElement, returnValue?: string): boolean {
  if (!dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) return false;
  if (dialog.open) dialog.close(returnValue);
  return true;
}
