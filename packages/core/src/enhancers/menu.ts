import { createTypeahead, isRtl, isTextEditable } from '../a11y/index.ts';
import { emitValue } from '../events.ts';
import { type AnchorPlacement, positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';

export interface MenuOptions extends EnhanceOptions {
  /** Where it opens next to its button. By default, `bottom-start`; a submenu, at the `end`. */
  placement?: AnchorPlacement;
  /** An item with a check has been checked or unchecked. */
  onChange?: (detail: MenuDetail) => void;
}

/** Detail of the `change` event of a menu. */
export interface MenuDetail {
  /** The `menuitemcheckbox` or `menuitemradio` that has been pressed. */
  item: HTMLElement;
  checked: boolean;
}

/** What each open menu came from: its button or, in a submenu, an option of another menu. */
const OPENERS = new WeakMap<HTMLElement, HTMLElement>();
/** How long the pointer rests on an option before its submenu opens, and before another one takes its place. */
const OPEN_MS = 150;
const SWAP_MS = 300;

// There is a single pointer, so one wait does for every menu
let timer: ReturnType<typeof setTimeout> | undefined;
let pending: (() => void) | null = null;
const wait = (ms: number, then: (() => void) | null) => {
  clearTimeout(timer);
  pending = then;
  if (then) {
    timer = setTimeout(() => {
      pending = null;
      then();
    }, ms);
  }
};
/** The submenu that opens because the pointer is on its option: it does not take the focus. */
let hovered: HTMLElement | null = null;

const isOpen = (menu: Element | null): boolean => {
  try {
    return Boolean(menu?.matches(':popover-open'));
  } catch {
    return false;
  }
};
const hide = (menu: HTMLElement) => {
  try {
    menu.hidePopover();
  } catch {
    // it was closed
  }
};
const isOff = (item: Element) => item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true';
const hush = (e: Event) => e.stopImmediatePropagation();

/**
 * Opens a menu with its button, without the page hearing a click. It has to be the button: that is how every
 * browser knows that a submenu comes from another menu, and leaves both open.
 */
function press(button: HTMLElement, menu: HTMLElement): void {
  OPENERS.set(menu, button);
  window.addEventListener('click', hush, true);
  button.click();
  window.removeEventListener('click', hush, true);
  if (isOpen(menu)) return;
  try {
    (menu.showPopover as (options?: { source?: HTMLElement }) => void).call(menu, { source: button });
  } catch {
    // it is not a popover, or it was open
  }
}

/**
 * Enhances `.mn-menu` popovers: roles, first option focused on open, arrows, Home/End, typing the first
 * letters, submenus on hover or with the arrows, `data-<prefix>-scrolled` and the placement next to its button.
 *
 * Choosing an item closes the menu, and the ones it came from. It stays open on an item that is checked,
 * that opens another menu or that has `data-<prefix>-keep-open`. A checkable item with
 * `data-<prefix>-manual` is not switched here: the page does it.
 */
export function enhanceMenu(menu: HTMLElement, options: MenuOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(menu, 'menu')) return () => {};
  const itemSel = sel('menu-item', prefix);
  const menuSel = sel('menu', prefix);
  const attr = (name: string) => dataAttr(name, prefix);
  const typeahead = createTypeahead();
  if (!menu.hasAttribute('role')) menu.setAttribute('role', 'menu');
  let lastTrigger: HTMLElement | null = null;
  let disposeAnchor: (() => void) | null = null;
  /** It opened with the arrow up: the focus goes to the last option. */
  let fromEnd = false;
  /** Its name comes from its button, because the page gave it none. */
  let named = false;
  /** The option under the pointer; `undefined` when it is not on this menu. */
  let under: HTMLElement | null | undefined;
  /** It is open, in its place and with its focus. */
  let ready = false;

  /** What opens this menu. */
  const triggerSelector = () => {
    if (!menu.id) return '';
    const id =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(menu.id)
        : menu.id.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    return `[popovertarget="${id}"], [commandfor="${id}"], [aria-controls="${id}"]`;
  };
  const triggerAt = (node: Element | null) => {
    const selector = triggerSelector();
    return selector ? (node?.closest?.<HTMLElement>(selector) ?? null) : null;
  };

  const resolveTrigger = (e: Event): HTMLElement | null => {
    const known = (e as ToggleEvent & { source?: Element | null }).source ?? OPENERS.get(menu);
    if (known instanceof HTMLElement) return known;
    const selector = triggerSelector();
    if (!selector) return lastTrigger?.isConnected ? lastTrigger : null;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active.matches(selector)) return active;
    if (lastTrigger?.isConnected && lastTrigger.matches(selector)) return lastTrigger;
    return document.querySelector<HTMLElement>(selector);
  };

  const onDocClick = (e: MouseEvent) => {
    lastTrigger = triggerAt(e.target as Element | null) ?? lastTrigger;
  };

  /** Without the ones of a submenu that is written inside. */
  const itemsOf = (of: HTMLElement) => Array.from(of.querySelectorAll<HTMLElement>(itemSel)).filter((el) => el.closest(menuSel) === of);
  /** The ones that can take the focus. One that is off with `aria-disabled` does, so that it is read; it cannot be chosen. */
  const reachable = (of = menu) => itemsOf(of).filter((el) => !el.hidden && !el.hasAttribute('disabled'));
  const itemAt = (e: Event) => {
    const item = (e.target as Element | null)?.closest?.<HTMLElement>(itemSel);
    return item && item.closest(menuSel) === menu ? item : null;
  };
  /** The menu that an option opens. */
  const subOf = (item: HTMLElement): HTMLElement | null => {
    const id = item.getAttribute('popovertarget') ?? item.getAttribute('commandfor') ?? item.getAttribute('aria-controls');
    const sub = id ? document.getElementById(id) : null;
    return sub && sub !== menu && sub.matches(menuSel) ? sub : null;
  };
  const openSub = () => {
    for (const item of itemsOf(menu)) {
      const sub = subOf(item);
      if (sub && isOpen(sub)) return { item, sub };
    }
    return null;
  };

  /** A menu that is always out is one stop of the Tab key: the arrows go through its options. */
  const syncItems = (current?: HTMLElement) => {
    const items = reachable();
    const stop = menu.hasAttribute('popover') ? null : (current ?? items.find((el) => el.getAttribute('tabindex') === '0') ?? items[0]);
    for (const item of itemsOf(menu)) {
      if (!item.hasAttribute('role')) item.setAttribute('role', 'menuitem');
      const tab = item === stop ? '0' : '-1';
      if (item.getAttribute('tabindex') !== tab) item.setAttribute('tabindex', tab);
    }
  };
  syncItems();
  if (menu.id && menu.hasAttribute('popover') && menu.getAttribute('role') === 'menu') {
    for (const trigger of document.querySelectorAll(triggerSelector())) {
      if (!trigger.hasAttribute('aria-haspopup')) trigger.setAttribute('aria-haspopup', 'menu');
    }
  }

  const toggleCheckable = (item: HTMLElement) => {
    if (item.hasAttribute(attr('manual'))) return;
    const role = item.getAttribute('role');
    if (role === 'menuitemcheckbox') {
      const next = item.getAttribute('aria-checked') !== 'true';
      item.setAttribute('aria-checked', String(next));
      emitValue<MenuDetail>(menu, 'change', { item, checked: next }, options.onChange);
    } else if (role === 'menuitemradio') {
      const group = item.getAttribute(attr('radio-group'));
      for (const peer of itemsOf(menu)) {
        if (peer.getAttribute('role') !== 'menuitemradio') continue;
        if (group && peer.getAttribute(attr('radio-group')) !== group) continue;
        peer.setAttribute('aria-checked', String(peer === item));
      }
      emitValue<MenuDetail>(menu, 'change', { item, checked: true }, options.onChange);
    }
  };

  /** Closes the first menu, which takes its submenus with it. */
  const closeAll = () => {
    let first = menu;
    let opener = OPENERS.get(first);
    for (let from = opener?.closest<HTMLElement>(menuSel); from && from !== first; from = opener?.closest<HTMLElement>(menuSel)) {
      first = from;
      opener = OPENERS.get(first);
    }
    hide(first);
    // The browser gives the focus back to the button, except where a click does not focus it
    if (opener && document.activeElement === document.body) opener.focus({ preventScroll: true });
  };

  const onPress = (e: MouseEvent) => {
    const item = itemAt(e);
    if (!item) return;
    // The submenu that was about to open because the pointer is here
    wait(0, null);
    if (isOff(item)) {
      // With `aria-disabled` the browser would still press it
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const sub = subOf(item);
    if (sub && isOpen(sub)) {
      // It opened under the pointer: the click does not close it
      e.preventDefault();
      reachable(sub)[0]?.focus({ preventScroll: true });
    }
  };

  const onClick = (e: MouseEvent) => {
    const item = itemAt(e);
    if (!item || isOff(item)) return;
    toggleCheckable(item);
    if (item.getAttribute('role') === 'menuitem' && !item.matches(`[aria-haspopup], [popovertarget], [${attr('keep-open')}]`)) closeAll();
  };

  const onPointerMove = (e: PointerEvent) => {
    // What happens in a submenu written inside is its own business
    if (e.pointerType === 'touch' || (e.target as Element).closest?.(menuSel) !== menu) return;
    const item = itemAt(e);
    if (item === under && !pending) return;
    const open = openSub();
    if (item === under) {
      // Still on its way to the submenu, across other options: it waits a little more
      const side = open && Math.sign(open.sub.getBoundingClientRect().left - menu.getBoundingClientRect().left);
      if (side && Math.sign(e.movementX) === side) wait(SWAP_MS, pending);
      return;
    }
    under = item;
    const sub = item && !isOff(item) ? subOf(item) : null;
    if (!item || item === open?.item || (!open && !sub)) {
      wait(0, null);
      return;
    }
    wait(open ? SWAP_MS : OPEN_MS, () => {
      if (open) hide(open.sub);
      if (!sub || !(isOpen(menu) || menu.hasAttribute(attr('open')))) return;
      hovered = sub;
      item.focus({ preventScroll: true });
      press(item, sub);
      if (!isOpen(sub)) hovered = null;
    });
  };
  const onPointerLeave = () => {
    under = undefined;
    wait(0, null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement | null;
    // From a field inside the menu, one that filters it, the arrows go to the options
    if (isTextEditable(target) && !(menu.contains(target) && ['ArrowDown', 'ArrowUp', 'Tab'].includes(e.key))) return;
    const trigger = triggerAt(target);
    const popped = isOpen(menu) || menu.hasAttribute(attr('context-open'));
    if (!popped && !menu.hasAttribute(attr('open'))) {
      // Its button also opens it with the arrows: down goes to the first option, and up to the last
      const arrow = e.key === 'ArrowDown' || e.key === 'ArrowUp';
      if (!arrow || !menu.hasAttribute('popover') || !trigger?.matches('[popovertarget], [aria-haspopup]') || trigger.closest(menuSel)) return;
      e.preventDefault();
      fromEnd = e.key === 'ArrowUp';
      press(trigger, menu);
      return;
    }
    // A menu that is always out is part of the page: it only takes the keys pressed in it or in its trigger
    if (!popped && !trigger && !menu.contains(target)) return;
    const active = document.activeElement as HTMLElement | null;
    const activeMenu = active?.closest?.(menuSel);
    if (activeMenu && activeMenu !== menu) return;
    wait(0, null);

    if (e.key === 'Tab') {
      // From its button, where the focus goes back to, the browser goes on to what comes next
      if (popped && activeMenu) closeAll();
      return;
    }
    const items = reachable();
    if (!items.length) return;
    const at = items.indexOf(active!);
    const rtl = isRtl(menu);
    const hGroup = active?.closest<HTMLElement>(`${sel('menu-group', prefix)}[${attr('orientation')}="horizontal"]`);
    const hItems = hGroup ? items.filter((el) => hGroup.contains(el)) : [];
    const hi = hItems.length > 1 ? hItems.indexOf(active!) : -1;

    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
      const sub = at >= 0 && !isOff(active!) ? subOf(active!) : null;
      if (sub) {
        e.preventDefault();
        if (!isOpen(sub)) press(active!, sub);
        reachable(sub)[0]?.focus();
      } else if (hi >= 0) {
        e.preventDefault();
        hItems[(hi + 1) % hItems.length]?.focus();
      }
      return;
    }
    if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
      const opener = OPENERS.get(menu);
      if (hi >= 0 && (hi > 0 || !opener?.closest(menuSel))) {
        e.preventDefault();
        hItems[(hi - 1 + hItems.length) % hItems.length]?.focus();
        return;
      }
      if (!opener?.closest(menuSel)) return;
      e.preventDefault();
      hide(menu);
      opener.focus();
      return;
    }
    const skipH = hi >= 0 && items.length > hItems.length;
    let next: number | null;
    if (e.key === 'ArrowDown') next = ((skipH ? items.indexOf(hItems.at(-1)!) : at) + 1) % items.length;
    else if (e.key === 'ArrowUp') {
      const from = skipH ? items.indexOf(hItems[0]!) : at;
      next = (from <= 0 ? items.length : from) - 1;
    } else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = items.length - 1;
    else next = typeahead.find(e, items, at);
    if (next === null) {
      // The browser presses the buttons with the space bar, but not the links
      if (e.key !== ' ' || at < 0 || active!.tagName === 'BUTTON') return;
      e.preventDefault();
      active!.click();
      return;
    }
    if (next >= 0 || e.key === ' ') e.preventDefault();
    items[next]?.focus();
  };

  const onFocusIn = (e: Event) => {
    const item = itemAt(e);
    if (item && !menu.hasAttribute('popover')) syncItems(item);
  };
  const onScroll = () => {
    menu.toggleAttribute(attr('scrolled'), menu.scrollTop > 2);
  };

  const place = (trigger: HTMLElement, isSubmenu: boolean) => {
    const style = menu.style as CSSStyleDeclaration & { positionAnchor?: string };
    if (menu.hasAttribute(attr('context-open')) || style.positionAnchor || style.getPropertyValue('position-anchor')) return;
    disposeAnchor = positionAnchored(trigger.closest<HTMLElement>(sel('split-button', prefix)) ?? trigger, menu, {
      ...readOptions(menu, options, { placement: isSubmenu ? 'end' : 'bottom-start' }, prefix),
      // A submenu starts where its option ends, over the edge of the menu it comes from
      offset: isSubmenu ? 0 : 4,
      repositionStrategy: 'resize',
      prefix,
    });
  };
  const leaveOpener = () => {
    const opener = OPENERS.get(menu);
    OPENERS.delete(menu);
    const from = opener?.closest(menuSel);
    if (!from) return;
    opener!.setAttribute('aria-expanded', 'false');
    from.removeAttribute(attr('submenu-open'));
  };

  // Only the first menu gives the focus back on its own; a submenu gives it to the option it came from
  const onBeforeToggle = (e: Event) => {
    const opener = OPENERS.get(menu);
    if ((e as ToggleEvent).newState === 'open') {
      ready = false;
      const trigger = resolveTrigger(e);
      // On a slow device `toggle` comes after the first frame, and the menu would be seen in the corner of the page
      requestAnimationFrame(() => {
        if (!ready && isOpen(menu)) onOpen(trigger);
      });
    } else if (opener?.closest(menuSel) && menu.contains(document.activeElement)) {
      opener.focus({ preventScroll: true });
    }
  };
  const onToggle = (e: Event) => {
    if ((e as ToggleEvent).newState === 'open') {
      if (!ready) onOpen(resolveTrigger(e));
      return;
    }
    ready = false;
    disposeAnchor?.();
    under = undefined;
    typeahead.reset();
    leaveOpener();
  };
  const onOpen = (trigger: HTMLElement | null) => {
    ready = true;
    syncItems();
    onScroll();
    disposeAnchor?.();
    disposeAnchor = null;
    if (trigger) {
      OPENERS.set(menu, trigger);
      const from = trigger.closest<HTMLElement>(menuSel);
      if (from) {
        from.setAttribute(attr('submenu-open'), '');
        trigger.setAttribute('aria-expanded', 'true');
      }
      named ||= !menu.hasAttribute('aria-label') && !menu.hasAttribute('aria-labelledby');
      if (named) {
        if (!trigger.id) trigger.id = nextId('menu-button', prefix);
        menu.setAttribute('aria-labelledby', trigger.id);
      }
      place(trigger, Boolean(from));
    }
    const active = document.activeElement;
    const own = hovered === menu;
    const last = fromEnd;
    if (own) hovered = null;
    fromEnd = false;
    // A list of suggestions leaves the focus in its field
    if (own || menu.getAttribute('role') !== 'menu' || menu.contains(active) || isTextEditable(active)) return;
    reachable().at(last ? -1 : 0)?.focus({ preventScroll: true });
  };

  const events: ReadonlyArray<[string, (e: never) => void, (boolean | AddEventListenerOptions)?]> = [
    ['beforetoggle', onBeforeToggle],
    ['toggle', onToggle],
    ['click', onPress, true],
    ['click', onClick],
    ['focusin', onFocusIn],
    ['pointermove', onPointerMove],
    ['pointerleave', onPointerLeave],
    ['scroll', onScroll, { passive: true }],
  ];
  for (const [type, listener, options] of events) menu.addEventListener(type, listener as EventListener, options);
  document.addEventListener('click', onDocClick, { capture: true, passive: true });
  document.addEventListener('keydown', onKeyDown);

  return () => {
    disposeAnchor?.();
    leaveOpener();
    typeahead.reset();
    lastTrigger = null;
    for (const [type, listener, options] of events) menu.removeEventListener(type, listener as EventListener, options);
    document.removeEventListener('click', onDocClick, true);
    document.removeEventListener('keydown', onKeyDown);
    release(menu, 'menu');
  };
}
