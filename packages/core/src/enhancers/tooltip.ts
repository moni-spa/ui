import { describeBy, focusPressed, readableText } from '../a11y/index.ts';
import { positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { followPopover } from '../overlays/shown.ts';
import { dataAttr, type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';

/** In HTML, they are attributes of the tooltip. */
export interface TooltipOptions extends EnhanceOptions {
  /** What shows. By default, the `.mn-tooltip` whose `id` is in `data-mn-tooltip`. */
  tooltip?: HTMLElement;
  /** Milliseconds until it opens on hover. By default, 350. With the keyboard it opens at once. */
  openDelayMs?: number;
  /** Milliseconds it stays once the pointer or the focus leave. By default, 1500, as the guidelines say. */
  closeDelayMs?: number;
  /** By default, a plain one opens over its control, or under it in an app bar, and a rich one, under it. */
  placement?: 'top' | 'bottom' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  /** Pixels to the control. By default, 4; next to a text without an edge around, the guidelines ask for 8. */
  offset?: number;
  /** For a rich one that asks something: it opens when its button is pressed, and stays until the answer or a press outside. */
  persistent?: boolean;
}

let activeTooltipCloser: ((superseded: boolean) => void) | null = null;

/**
 * Shows what a control does on hover, on focus, or on press and hold, one at a time. The pointer can go into it, and
 * Escape closes it.
 */
export function enhanceTooltip(trigger: HTMLElement, options: TooltipOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  const tip = options.tooltip ?? document.getElementById(trigger.getAttribute(dataAttr('tooltip', prefix)) ?? '');
  if (!tip || !claim(trigger, 'tooltip')) return () => {};

  tip.id ||= nextId('tooltip', prefix);
  const given = readOptions(
    tip,
    options,
    { openDelayMs: 350, closeDelayMs: 1500, placement: String, offset: 4, persistent: false },
    prefix,
  );
  const { openDelayMs, closeDelayMs, offset } = given;
  const rich = tip.getAttribute(dataAttr('variant', prefix)) === 'rich';
  const placement = given.placement ?? (rich || trigger.closest(sel('app-bar', prefix)) ? 'bottom' : 'top');
  let disposeAnchor: (() => void) | null = null;
  const anchor = () => {
    disposeAnchor?.();
    disposeAnchor = positionAnchored(trigger, tip, { placement, offset, prefix });
  };

  if (given.persistent) {
    // The browser opens it with its button, puts its own buttons next with Tab, and closes it
    tip.setAttribute('popover', 'auto');
    tip.setAttribute('role', 'dialog');
    if (!tip.matches('[aria-label], [aria-labelledby]')) {
      const title = tip.querySelector(sel('tooltip-title', prefix)) ?? trigger;
      title.id ||= nextId('tooltip-title', prefix);
      tip.setAttribute('aria-labelledby', title.id);
    }
    trigger.setAttribute('popovertarget', tip.id);
    trigger.setAttribute('aria-haspopup', 'dialog');
    const unfollow = followPopover(tip, anchor, () => disposeAnchor?.());
    const onPress = () => focusPressed(trigger);
    trigger.addEventListener('click', onPress);
    return () => {
      disposeAnchor?.();
      unfollow();
      trigger.removeEventListener('click', onPress);
      trigger.removeAttribute('popovertarget');
      trigger.removeAttribute('aria-haspopup');
      release(trigger, 'tooltip');
    };
  }

  // With the text of the button itself, a screen reader would say it twice
  const undescribe = readableText(tip).trim() === readableText(trigger).trim() ? () => {} : describeBy(trigger, tip.id);
  tip.setAttribute('role', 'tooltip');
  if (!tip.hasAttribute('popover')) tip.setAttribute('popover', 'manual');
  const supersededAttr = dataAttr('superseded', prefix);
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  const isOpen = () => {
    try {
      return tip.matches(':popover-open') || tip.hasAttribute(dataAttr('open', prefix));
    } catch {
      return tip.hasAttribute(dataAttr('open', prefix));
    }
  };

  const hide = (superseded = false) => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    disposeAnchor?.();
    disposeAnchor = null;
    if (superseded) tip.setAttribute(supersededAttr, '');
    else tip.removeAttribute(supersededAttr);
    tip.removeAttribute(dataAttr('open', prefix));
    if (typeof tip.hidePopover === 'function') {
      try {
        tip.hidePopover();
      } catch {
        // already closed
      }
    }
    if (activeTooltipCloser !== hide) return;
    activeTooltipCloser = null;
    document.removeEventListener('keydown', onKeyDown);
  };

  const openNow = () => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    if (activeTooltipCloser !== hide) {
      activeTooltipCloser?.(true);
      activeTooltipCloser = hide;
      document.addEventListener('keydown', onKeyDown);
    }
    tip.removeAttribute(supersededAttr);
    tip.setAttribute(dataAttr('open', prefix), '');
    if (typeof tip.showPopover === 'function') {
      try {
        // Where the browser knows it, Tab goes from the control to the buttons of its tooltip
        (tip.showPopover as (options: { source: HTMLElement }) => void)({ source: trigger });
      } catch {
        // already open
      }
    }
    anchor();
  };

  const scheduleOpen = () => {
    clearTimeout(closeTimer);
    if (openDelayMs <= 0 || isOpen()) {
      openNow();
      return;
    }
    clearTimeout(openTimer);
    openTimer = setTimeout(openNow, openDelayMs);
  };

  const scheduleClose = () => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => hide(false), closeDelayMs);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && isOpen()) {
      e.preventDefault();
      hide(false);
    }
  };

  // Touch has no hover: press and hold opens it, and a tap only activates the control.
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') scheduleOpen();
  };
  const onPress = (e: PointerEvent) => {
    if (e.pointerType === 'touch') {
      clearTimeout(closeTimer);
      clearTimeout(openTimer);
      openTimer = setTimeout(openNow, 500);
    } else if (!rich) hide(); // Who presses it already knows what it does
  };
  const onFocusIn = (e: FocusEvent) => {
    const el = e.target as Element;
    if (!el.matches(':focus') || el.matches(':focus-visible')) openNow();
  };

  trigger.addEventListener('pointerenter', onEnter);
  trigger.addEventListener('pointerdown', onPress);
  trigger.addEventListener('focusin', onFocusIn);
  trigger.addEventListener('pointerleave', scheduleClose);
  trigger.addEventListener('focusout', scheduleClose);
  tip.addEventListener('pointerenter', openNow);
  tip.addEventListener('pointerleave', scheduleClose);
  tip.addEventListener('focusin', openNow);
  tip.addEventListener('focusout', scheduleClose);

  return () => {
    hide(false);
    undescribe();
    trigger.removeEventListener('pointerenter', onEnter);
    trigger.removeEventListener('pointerdown', onPress);
    trigger.removeEventListener('focusin', onFocusIn);
    trigger.removeEventListener('pointerleave', scheduleClose);
    trigger.removeEventListener('focusout', scheduleClose);
    tip.removeEventListener('pointerenter', openNow);
    tip.removeEventListener('pointerleave', scheduleClose);
    tip.removeEventListener('focusin', openNow);
    tip.removeEventListener('focusout', scheduleClose);
    release(trigger, 'tooltip');
  };
}
