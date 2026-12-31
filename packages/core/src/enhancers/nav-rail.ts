import { emitState, type OpenDetail } from '../events.ts';
import { dataAttr, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { followOpeners, tellOpeners } from './openers.ts';

export interface NavRailOptions extends EnhanceOptions {
  /** It has opened or closed. */
  onOpenChange?: (detail: OpenDetail) => void;
}

/** Opens and closes the rail. Calling it undoes the set-up. */
export type NavRailHandle = (() => void) & {
  open: () => void;
  close: () => void;
  toggle: () => void;
};

/**
 * Makes an `.mn-nav-rail` open, with its labels beside the icons, and close. It does so from code or with a button:
 * `<button commandfor="its-id" command="--toggle">`. With `data-mn-expanded` it starts open. It fires `openchange`.
 */
export function enhanceNavRail(rail: HTMLElement, options: NavRailOptions = {}): NavRailHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(rail, 'nav-rail')) return Object.assign(() => {}, { open: () => {}, close: () => {}, toggle: () => {} });
  const openAttr = dataAttr('expanded', prefix);
  const isOpen = () => rail.hasAttribute(openAttr);
  const setOpen = (open: boolean) => {
    if (open === isOpen()) return;
    rail.toggleAttribute(openAttr, open);
    tellOpeners(rail, open);
    emitState<OpenDetail>(rail, 'openchange', { open }, options.onOpenChange);
  };
  const unfollow = followOpeners(rail, isOpen, setOpen);
  tellOpeners(rail, isOpen());

  const dispose = () => {
    unfollow();
    release(rail, 'nav-rail');
  };
  return Object.assign(dispose, { open: () => setOpen(true), close: () => setOpen(false), toggle: () => setOpen(!isOpen()) });
}
