/** Menu on right click, press and hold on Android, or Shift + F10. */
import { claim, release } from '../enhancers/claim.ts';
import { enhanceMenu } from '../enhancers/menu.ts';
import { emitState, type OpenDetail } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';

/** What the `openchange` of the area carries. */
export interface ContextMenuDetail extends OpenDetail {
  /** What has been pressed: the row of a table, the file of a list… */
  target: Element;
}

/** In HTML, they are attributes of the area. */
export interface ContextMenuOptions extends EnhanceOptions {
  /** What opens. By default, the `.mn-menu` whose `id` is in `data-mn-context-menu`. */
  menu?: HTMLElement;
  /** Pixels left up to the edges of the window. By default, 8. */
  padding?: number;
  /** It is about to open, still in time to change what it says, or it has closed. */
  onOpenChange?: (detail: ContextMenuDetail) => void;
}

/**
 * Opens an `.mn-menu` where `area` is pressed with the right button or, from the keyboard, next to what has the
 * focus. It stays inside the window and gives the focus back when it closes. The menu gets its keys and its roles
 * from here: it needs no `enhanceMenu()`. The area fires `openchange`.
 */
export function enhanceContextMenu(area: HTMLElement, options: ContextMenuOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  const menu = options.menu ?? document.getElementById(area.getAttribute(dataAttr('context-menu', prefix)) ?? '');
  if (!menu || !claim(area, 'context-menu')) return () => {};
  const { padding } = readOptions(area, options, { padding: 8 }, prefix);
  const contextOpenAttr = dataAttr('context-open', prefix);
  if (!menu.hasAttribute('popover')) menu.setAttribute('popover', 'auto');
  const stopMenu = enhanceMenu(menu, { prefix });
  let before: HTMLElement | null = null;
  let pressed: Element = area;
  const tell = (open: boolean) => emitState<ContextMenuDetail>(area, 'openchange', { open, target: pressed }, options.onOpenChange);

  const openAt = (clientX: number, clientY: number, target: Element) => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && !menu.contains(active)) before = active;
    pressed = target;
    tell(true);
    menu.setAttribute(contextOpenAttr, '');
    if (typeof menu.showPopover === 'function') {
      try {
        menu.showPopover();
      } catch {
        // already open
      }
    }
    const vv = window.visualViewport;
    const vw = vv?.width || window.innerWidth;
    const vh = vv?.height || window.innerHeight;
    const mw = menu.offsetWidth || 200;
    const mh = menu.offsetHeight || 160;

    let x = clientX;
    let y = clientY;
    if (x + mw + padding > vw) x = Math.max(padding, clientX - mw);
    if (y + mh + padding > vh) y = Math.max(padding, clientY - mh);
    x = Math.max(padding, Math.min(vw - mw - padding, x));
    y = Math.max(padding, Math.min(vh - mh - padding, y));

    menu.style.position = 'fixed';
    menu.style.inset = 'auto';
    menu.style.margin = '0';
    menu.style.left = `${Math.round(x)}px`;
    menu.style.top = `${Math.round(y)}px`;
    menu.querySelector<HTMLElement>(`${sel('menu-item', prefix)}:not([disabled], [aria-disabled='true'], [hidden])`)?.focus({ preventScroll: true });
  };

  const onToggle = (e: Event) => {
    if ((e as ToggleEvent).newState !== 'closed') return;
    menu.removeAttribute(contextOpenAttr);
    // Only if nothing else has taken the focus meanwhile
    const active = document.activeElement;
    if (before?.isConnected && (!active || active === document.body || menu.contains(active))) before.focus({ preventScroll: true });
    before = null;
    tell(false);
  };

  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    // The keyboard sends it too, once the key below has opened the menu in its place
    if (e.button !== 2 && menu.hasAttribute(contextOpenAttr)) return;
    const { clientX, clientY } = e;
    const target = e.target as Element;
    const open = () => openAt(clientX, clientY, target);
    // macOS and Linux send it with the button still down, and letting go of it would close the menu
    if (e.buttons & 2) window.addEventListener('pointerup', () => setTimeout(open), { once: true });
    else open();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) return;
    e.preventDefault();
    const active = document.activeElement;
    const from = active && area.contains(active) ? active : area;
    const { left, top, width, height } = from.getBoundingClientRect();
    openAt(left + width / 2, top + height / 2, from);
  };

  area.addEventListener('contextmenu', onContextMenu);
  area.addEventListener('keydown', onKeyDown);
  menu.addEventListener('toggle', onToggle);

  return () => {
    menu.removeAttribute(contextOpenAttr);
    area.removeEventListener('contextmenu', onContextMenu);
    area.removeEventListener('keydown', onKeyDown);
    menu.removeEventListener('toggle', onToggle);
    stopMenu();
    release(area, 'context-menu');
  };
}
