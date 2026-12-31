/** Side panel that sits beside the content, pushes it or covers it, depending on the room there is. */
import { getFocusableElements } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { followOpeners, tellOpeners } from '../enhancers/openers.ts';
import { emitState, type OpenDetail } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';

export interface DrawerContainerOptions extends EnhanceOptions {
  /** Beside the content, pushing it or over it. By default, `auto`, which chooses by the room there is. */
  mode?: 'side' | 'push' | 'over' | 'auto';
  /** Width from which `auto` puts it beside the content, in pixels. By default, 840. */
  breakpoint?: number;
  /** Whether it starts open. By default, `auto` opens it where it does not cover the content. */
  open?: boolean;
  onOpenChange?: (detail: OpenDetail) => void;
}

export type DrawerContainerHandle = (() => void) & {
  open: () => void;
  close: () => void;
  toggle: () => void;
};

/**
 * Makes an `.mn-drawer-container` work, with its `.mn-nav-drawer`. It opens and closes from code or with a button:
 * `<button commandfor="its-id" command="--toggle">`. Over the content, it takes the focus, and Escape or a press
 * outside closes it. It fires `openchange` with an `OpenDetail`.
 */
export function enhanceDrawerContainer(container: HTMLElement, options: DrawerContainerOptions = {}): DrawerContainerHandle {
  const prefix = options.prefix ?? getPrefix();
  const drawer = container.querySelector<HTMLElement>(sel('nav-drawer', prefix));
  if (!drawer || !claim(container, 'drawer-container')) {
    return Object.assign(() => {}, { open: () => {}, close: () => {}, toggle: () => {} });
  }
  const openAttr = dataAttr('open', prefix);
  const modeAttr = dataAttr('mode', prefix);
  const { mode: wanted, breakpoint, open } = readOptions(container, options, { mode: 'auto', breakpoint: 840, open: Boolean }, prefix);
  const modeNow = () =>
    wanted === 'auto' ? ((container.clientWidth || window.innerWidth) < breakpoint ? 'over' : 'side') : wanted;

  let mode = modeNow();
  // Left to itself, an adaptive drawer waits closed only where it would cover the content
  let isOpen = open ?? (wanted === 'auto' && mode === 'side');
  /** How an adaptive drawer goes back beside the content, when there is room again. */
  let openBeside = mode === 'over' || isOpen;
  /** What had the focus when it opened. */
  let opener: HTMLElement | null = null;

  const others = () => Array.from(container.children).filter((el): el is HTMLElement => el !== drawer && el instanceof HTMLElement);
  /** Covered by the drawer, the content waits. */
  const covered = new Set<HTMLElement>();
  const sync = () => {
    // Its width is the room that the content gets back when it closes
    if (drawer.offsetWidth) drawer.style.setProperty('--_dw', `${drawer.offsetWidth}px`);
    container.setAttribute(modeAttr, mode);
    container.toggleAttribute(openAttr, isOpen);
    drawer.toggleAttribute(openAttr, isOpen);
    drawer.inert = !isOpen;
    for (const el of covered) el.inert = false;
    covered.clear();
    if (isOpen && mode === 'over') {
      for (const el of others()) {
        if (el.inert) continue;
        el.inert = true;
        covered.add(el);
      }
    }
    tellOpeners(container, isOpen);
  };

  const setOpen = (next: boolean, by?: HTMLElement) => {
    if (next === isOpen) return;
    isOpen = next;
    const active = document.activeElement as HTMLElement | null;
    // A press outside leaves the focus nowhere
    const hadFocus = drawer.contains(active) || (mode === 'over' && active === document.body);
    if (next) opener = by ?? active;
    sync();
    if (next && mode === 'over') {
      const items = getFocusableElements(drawer);
      const first = items.find((el) => el.matches('[aria-current]:not([aria-current="false"])')) ?? items[0] ?? drawer;
      if (first === drawer) drawer.tabIndex = -1;
      first.focus();
    } else if (!next && hadFocus) opener?.focus();
    emitState<OpenDetail>(container, 'openchange', { open: isOpen }, options.onOpenChange);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.key !== 'Escape' || !isOpen || mode !== 'over') return;
    e.preventDefault();
    setOpen(false);
  };
  // The content does not hear the presses while it is covered, so they land on the container
  const onClick = (e: MouseEvent) => {
    if (e.target === container && isOpen && mode === 'over') setOpen(false);
  };

  /** When the room changes, it never ends up covering the content on its own. */
  const onResize = () => {
    const next = modeNow();
    if (next === mode) return;
    if (next === 'over') openBeside = isOpen;
    // Without the focus: nobody has asked for it
    mode = 'side';
    setOpen(next !== 'over' && openBeside);
    mode = next;
    sync();
  };
  const ro = wanted === 'auto' && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(container);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('click', onClick);
  const unfollow = followOpeners(container, () => isOpen, setOpen);
  // The state it starts in is not a change to animate
  drawer.style.transition = 'none';
  sync();
  void drawer.offsetWidth;
  drawer.style.removeProperty('transition');

  const dispose = () => {
    ro?.disconnect();
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('click', onClick);
    unfollow();
    container.setAttribute(modeAttr, wanted);
    drawer.inert = false;
    for (const el of covered) el.inert = false;
    release(container, 'drawer-container');
  };
  return Object.assign(dispose, {
    open: () => setOpen(true),
    close: () => setOpen(false),
    toggle: () => setOpen(!isOpen),
  });
}
