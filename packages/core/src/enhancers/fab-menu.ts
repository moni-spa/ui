import { isRtl, prefersReducedMotion } from '../a11y/index.ts';
import { createTypeahead } from '../a11y/typeahead.ts';
import { computeFabMenuStagger } from '../advanced/stagger.ts';
import { emitState, type OpenDetail } from '../events.ts';
import { positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';

/** In HTML, they are attributes of the menu. */
export interface FabMenuOptions extends EnhanceOptions {
  /** What opens. By default, the `.mn-fab-menu` whose `id` is in `data-mn-fab-menu`. */
  menu?: HTMLElement;
  /** Side it opens to, when there is room. By default, `up`. */
  direction?: 'up' | 'down' | 'start' | 'end';
  /** Pixels to the button. By default, 8. */
  offset?: number;
  /** It opens, or it starts to close. */
  onOpenChange?: (detail: OpenDetail) => void;
}

const FAB_MENU_CLOSE_MS = 140;

/**
 * Makes a FAB open its `.mn-fab-menu`, in the direction there is room for. The focus stays on the button, which
 * turns into the one that closes it; from there, the arrows and Tab get to the items. Escape closes it, and so does
 * leaving it. The menu fires `openchange`.
 */
export function enhanceFabMenu(trigger: HTMLElement, options: FabMenuOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  const menu = options.menu ?? document.getElementById(trigger.getAttribute(dataAttr('fab-menu', prefix)) ?? '');
  if (!menu || !claim(trigger, 'fab-menu')) return () => {};
  const itemSel = sel('fab-menu-item', prefix);
  const openAttr = dataAttr('open', prefix);
  const dirAttr = dataAttr('direction', prefix);
  const { direction: dir, offset } = readOptions(menu, options, { direction: 'up', offset: 8 }, prefix);
  const tell = (open: boolean) => emitState(menu, 'openchange', { open }, options.onOpenChange);

  if (!menu.id) menu.id = nextId('fab-menu', prefix);
  if (!menu.hasAttribute('popover')) menu.setAttribute('popover', 'manual');
  menu.setAttribute('role', 'menu');
  // The items take the color of the button, unless the page gives the menu one
  const variantAttr = dataAttr('variant', prefix);
  const paint = menu.hasAttribute(variantAttr)
    ? null
    : () => {
        const variant = trigger.getAttribute(variantAttr);
        if (variant) menu.setAttribute(variantAttr, variant);
        else menu.removeAttribute(variantAttr);
      };
  menu.setAttribute(dirAttr, dir);
  const prevTriggerDir = trigger.getAttribute(dirAttr);
  trigger.setAttribute(dirAttr, dir);
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-controls', menu.id);
  trigger.setAttribute('aria-expanded', 'false');
  if (!menu.matches('[aria-label], [aria-labelledby]')) {
    trigger.id ||= nextId('fab', prefix);
    menu.setAttribute('aria-labelledby', trigger.id);
  }

  const getItems = () =>
    Array.from(menu.querySelectorAll<HTMLElement>(itemSel)).filter(
      (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
    );
  for (const item of menu.querySelectorAll<HTMLElement>(itemSel)) {
    if (!item.hasAttribute('role')) item.setAttribute('role', 'menuitem');
  }

  let isOpen = false;
  let isShown = false;
  let closeTimer: ReturnType<typeof setTimeout> | null = null;
  let disposeAnchor: (() => void) | null = null;

  const clearCloseTimer = () => {
    if (closeTimer !== null) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  };

  const hideMenu = () => {
    clearCloseTimer();
    if (isShown) {
      if (typeof menu.hidePopover === 'function') {
        try { menu.hidePopover(); } catch {}
      }
      isShown = false;
    }
    disposeAnchor?.();
    disposeAnchor = null;
    menu.removeAttribute('inert');
  };

  const showMenu = () => {
    if (isShown || typeof menu.showPopover !== 'function') return;
    try {
      // After the button for Tab too, wherever it is in the page
      (menu.showPopover as (options: { source: HTMLElement }) => void).call(menu, { source: trigger });
      isShown = true;
    } catch {
      try {
        if (menu.matches(':popover-open')) isShown = true;
      } catch {}
    }
  };

  const applyStagger = (opening: boolean) => {
    const items = Array.from(menu.querySelectorAll<HTMLElement>(itemSel));
    const delays = computeFabMenuStagger(items.length, opening);
    items.forEach((item, i) => {
      item.style.setProperty('--_stagger', String(delays[i] ?? 0));
    });
  };

  const close = (restoreFocus = false) => {
    if (!isOpen) return;
    isOpen = false;
    clearCloseTimer();
    applyStagger(false);
    trigger.setAttribute('aria-expanded', 'false');
    menu.removeAttribute(openAttr);
    menu.setAttribute('inert', '');
    tell(false);
    if (restoreFocus) trigger.focus();

    if (!isShown) {
      hideMenu();
      return;
    }
    const wait = prefersReducedMotion() ? 0 : FAB_MENU_CLOSE_MS;
    if (wait <= 0) {
      hideMenu();
      return;
    }
    // Keep the popover rendered through the ~110-130ms exit (pills + FAB revert) before hiding.
    closeTimer = setTimeout(() => {
      closeTimer = null;
      if (!isOpen) hideMenu();
    }, wait);
  };

  const open = () => {
    if (isOpen) return;
    clearCloseTimer();
    isOpen = true;
    paint?.();
    menu.removeAttribute('inert');
    trigger.setAttribute('aria-expanded', 'true');
    showMenu();
    // Recreate the anchor on every open so a reopen mid-close re-measures natural height cleanly.
    disposeAnchor?.();
    disposeAnchor = null;
    const placement =
      dir === 'down' ? 'bottom-end' : dir === 'start' ? 'top-start' : 'top-end';
    disposeAnchor = positionAnchored(trigger, menu, {
      placement,
      offset,
      clipToAncestors: !menu.hasAttribute('popover'),
      repositionStrategy: 'resize',
      prefix,
    });
    // Keep the ring-pad compensation pointing toward the FAB even when collision flips the menu.
    const anchorRect = trigger.getBoundingClientRect();
    const placedRect = menu.getBoundingClientRect();
    if (anchorRect.height > 0 && placedRect.height > 0) {
      const above = placedRect.bottom <= anchorRect.top + 16;
      const below = placedRect.top >= anchorRect.bottom - 16;
      if (above) {
        menu.style.setProperty('--_fab-shift-y', 'var(--_ring-pad)');
      } else if (below) {
        menu.style.setProperty('--_fab-shift-y', 'calc(var(--_ring-pad) * -1)');
      }
      // In cramped menus keep the items next to the FAB in view (bottom of an upper menu, top of a lower one).
      if (menu.style.overflowY === 'auto') {
        if (above) menu.scrollTop = menu.scrollHeight;
        else if (below) menu.scrollTop = 0;
      }
    }
    applyStagger(true);
    // Flush the hidden state while the popover is laid out so pills animate from their shrunk origin.
    if (typeof menu.offsetWidth === 'number') void menu.offsetWidth;
    menu.setAttribute(openAttr, '');
    tell(true);
  };

  const onTriggerClick = (e: MouseEvent) => {
    // With `popovertarget`, the browser would close what has just been opened
    if (trigger.hasAttribute('popovertarget')) e.preventDefault();
    if (isOpen) close();
    else open();
  };
  const onDocKey = (e: KeyboardEvent) => {
    if (!isOpen || e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault();
    close(true);
  };
  const typeahead = createTypeahead();
  // On opening, the focus stays on the button, which now closes the menu. The arrows go from it to the items
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!isOpen) {
      if (!trigger.contains(e.target as Node) || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
      open();
    }
    const items = getItems();
    if (items.length === 0) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    const side = isRtl(menu) ? -1 : 1;
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, ArrowRight: side, ArrowLeft: -side };
    const step = steps[e.key];
    let next: number | null = null;
    if (step) next = at < 0 ? (step > 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length;
    else if (at >= 0) next = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : typeahead.find(e, items, at);
    if (next === null) return;
    e.preventDefault();
    items[next]?.focus();
  };
  const onFocusOut = (e: FocusEvent) => {
    const to = e.relatedTarget as Node | null;
    if (isOpen && to && !menu.contains(to) && !trigger.contains(to)) close();
  };
  const onMenuClick = (e: MouseEvent) => {
    const item = (e.target as Element | null)?.closest?.<HTMLElement>(itemSel);
    if (item && menu.contains(item) && !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true') {
      close(true);
    }
  };
  const onDocPointerDown = (e: PointerEvent) => {
    if (!isOpen) return;
    const t = e.target as Node | null;
    if (t && !trigger.contains(t) && !menu.contains(t)) close(false);
  };

  trigger.addEventListener('click', onTriggerClick);
  for (const el of [trigger, menu]) {
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('focusout', onFocusOut);
  }
  menu.addEventListener('click', onMenuClick);
  document.addEventListener('keydown', onDocKey);
  document.addEventListener('pointerdown', onDocPointerDown, { passive: true });

  return () => {
    if (isOpen) close(false);
    clearCloseTimer();
    if (isShown) {
      if (typeof menu.hidePopover === 'function') {
        try { menu.hidePopover(); } catch {}
      }
      isShown = false;
    }
    disposeAnchor?.();
    disposeAnchor = null;
    menu.removeAttribute(openAttr);
    menu.removeAttribute('inert');
    trigger.setAttribute('aria-expanded', 'false');
    if (prevTriggerDir === null) trigger.removeAttribute(dirAttr);
    else trigger.setAttribute(dirAttr, prevTriggerDir);
    trigger.removeEventListener('click', onTriggerClick);
    for (const el of [trigger, menu]) {
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('focusout', onFocusOut);
    }
    menu.removeEventListener('click', onMenuClick);
    document.removeEventListener('keydown', onDocKey);
    document.removeEventListener('pointerdown', onDocPointerDown);
    release(trigger, 'fab-menu');
  };
}
