/** A dialog, or a panel, that grows from the button that opens it and goes back to it. */
import { focusPressed, getFocusableElements, prefersReducedMotion } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { getEffectiveZoom } from '../gestures/index.ts';
import { positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { cssVar, dataAttr, type EnhanceOptions, getPrefix, nextId } from '../prefix.ts';
import { whenGone } from './gone.ts';

/** In HTML, they are attributes of what opens. */
export interface MorphOptions extends EnhanceOptions {
  /** What opens. By default, what has the `id` in `data-mn-morph-for`. */
  target?: HTMLElement;
  /** Next to the button and not in the middle of the window, or, for a panel, over the button itself. */
  placement?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
  /** What is inside comes into focus while it grows. */
  blurContent?: boolean;
  /** The button is not seen while what came out of it is open. */
  hideTrigger?: boolean;
}

const isDialog = (el: HTMLElement): el is HTMLDialogElement => el.localName === 'dialog';

function isOpen(target: HTMLElement): boolean {
  if (isDialog(target)) return target.open;
  try {
    return target.matches(':popover-open');
  } catch {
    return false;
  }
}

/** What is still to be undone of the last time that each one opened. */
const undoing = new WeakMap<HTMLElement, () => void>();

/**
 * Opens `target` out of `trigger`. A `<dialog>` is modal; anything else is a panel, which closes when the page is
 * pressed. It goes back to the button however it closes: `dialog.close()`, `panel.hidePopover()`, Escape… What it
 * returns is only needed to take `target` out of the page while it is open: it leaves nothing behind.
 */
export function openMorph(trigger: HTMLElement, target: HTMLElement, options: Omit<MorphOptions, 'target'> = {}): () => void {
  const forget = () => undoing.get(target)?.();
  if (isOpen(target)) return forget;
  forget();
  const prefix = options.prefix ?? getPrefix();
  const { placement, blurContent, hideTrigger } = readOptions(
    target,
    options,
    { placement: String, blurContent: false, hideTrigger: false },
    prefix,
  );
  const modal = isDialog(target);
  const morphAttr = dataAttr('morph', prefix);
  const { style } = target;

  /** How the target has to move and shrink to cover the button, measured where it ends. */
  const cover = () => {
    // Halfway, what it measured before is still right
    if (!['none', ''].includes(getComputedStyle(target).transform)) return;
    const from = trigger.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const looks = getComputedStyle(trigger);
    const seen = from.width > 0 && to.width > 0 && from.bottom > 0 && from.right > 0 && from.top < innerHeight && from.left < innerWidth;
    const own = getComputedStyle(target);
    const zoom = getEffectiveZoom(target);
    const [x, y] = [from.width / to.width, from.height / to.height];
    const radius = Math.min(from.width / 2, from.height / 2, parseFloat(looks.borderTopLeftRadius) || 0) / zoom;
    const px = (value: number) => `${value.toFixed(1)}px`;
    // With nowhere to go back to, it leaves from where it is
    style.setProperty(
      '--_morph',
      seen
        ? `translate(${px((from.left - to.left) / zoom)}, ${px((from.top - to.top) / zoom)}) scale(${x.toFixed(4)}, ${y.toFixed(4)})`
        : 'translate(4%, 4%) scale(0.92)',
    );
    // The scale is going to stretch the corners
    style.setProperty('--_morph-radius', seen ? `${px(radius / x)} / ${px(radius / y)}` : own.borderRadius);
    const see = /^transparent$|, 0\)$/.test(looks.backgroundColor) ? own : looks;
    style.setProperty('--_morph-color', see.backgroundColor);
  };

  // Without transitions, to measure it where it ends
  target.setAttribute(morphAttr, 'still');
  focusPressed(trigger);
  if (modal) {
    if (typeof target.showModal === 'function') target.showModal();
    else target.setAttribute('open', '');
  } else {
    if (!target.hasAttribute('popover')) target.setAttribute('popover', 'auto');
    (target.showPopover as ((options: { source: HTMLElement }) => void) | undefined)?.call(target, { source: trigger });
  }
  const unanchor =
    modal && !placement
      ? null
      : positionAnchored(trigger, target, {
          placement: placement ?? 'bottom-start',
          offset: placement ? 8 : -trigger.offsetHeight,
          prefix,
        });
  if (!modal) getFocusableElements(target)[0]?.focus({ preventScroll: true });
  cover();
  target.setAttribute(morphAttr, 'start');
  void target.offsetWidth;
  // From here on, the styles take it to its place, and back
  target.setAttribute(morphAttr, '');

  if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'true');
  if (hideTrigger) trigger.style.setProperty('opacity', '0');
  if (!prefersReducedMotion()) {
    const easing = getComputedStyle(target).getPropertyValue(cssVar('motion-effects-default-easing', prefix)).trim() || 'ease-out';
    for (const child of target.children) {
      child.animate?.([{ opacity: 0, filter: blurContent ? 'blur(10px)' : 'none' }, {}], { duration: 270, delay: 70, easing, fill: 'backwards' });
    }
  }

  const undo = () => {
    undoing.delete(target);
    target.removeEventListener('beforetoggle', onBefore);
    target.removeEventListener('close', onClose);
    target.removeEventListener('toggle', onClose);
    unanchor?.();
    target.removeAttribute(morphAttr);
    if (hideTrigger) trigger.style.removeProperty('opacity');
  };
  const onBefore = (e: Event) => {
    if (e.target === target && (e as ToggleEvent).newState === 'closed') cover();
  };
  const onClose = (e: Event) => {
    if (e.target !== target || isOpen(target)) return;
    if (trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');
    whenGone(target, () => {
      // It may be open again
      if (undoing.get(target) === undo && !isOpen(target)) undo();
    });
  };
  undoing.set(target, undo);
  target.addEventListener('beforetoggle', onBefore);
  target.addEventListener('close', onClose);
  target.addEventListener('toggle', onClose);
  return forget;
}

/**
 * Makes a button, a card or a FAB turn into what it opens: a `<dialog>`, or a panel. In HTML,
 * `data-mn-morph-for="id"`.
 */
export function enhanceMorph(trigger: HTMLElement, options: MorphOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  const target = options.target ?? document.getElementById(trigger.getAttribute(dataAttr('morph-for', prefix)) ?? '');
  if (!target || !claim(trigger, 'morph')) return () => {};

  const panel = !isDialog(target);
  trigger.setAttribute('aria-haspopup', 'dialog');
  if (panel) {
    target.id ||= nextId('morph', prefix);
    if (!target.hasAttribute('popover')) target.setAttribute('popover', 'auto');
    if (!target.hasAttribute('role')) target.setAttribute('role', 'dialog');
    if (!target.matches('[aria-label], [aria-labelledby]')) {
      trigger.id ||= nextId('morph-trigger', prefix);
      target.setAttribute('aria-labelledby', trigger.id);
    }
    trigger.setAttribute('aria-controls', target.id);
    trigger.setAttribute('aria-expanded', 'false');
  }

  /** The browser closes a panel as soon as the page is pressed, also on its own button. */
  let wasOpen = false;
  const onPointerDown = () => {
    wasOpen = isOpen(target);
  };
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented) return;
    // With `popovertarget` or `commandfor`, the browser would do it a second time
    if (trigger.matches('[popovertarget], [commandfor]')) e.preventDefault();
    const shut = wasOpen || isOpen(target);
    wasOpen = false;
    if (!shut) openMorph(trigger, target, options);
    else if (panel && isOpen(target)) target.hidePopover();
  };
  trigger.addEventListener('pointerdown', onPointerDown);
  trigger.addEventListener('click', onClick);

  return () => {
    trigger.removeEventListener('pointerdown', onPointerDown);
    trigger.removeEventListener('click', onClick);
    if (panel && isOpen(target)) target.hidePopover();
    undoing.get(target)?.();
    trigger.removeAttribute('aria-haspopup');
    if (panel) {
      trigger.removeAttribute('aria-controls');
      trigger.removeAttribute('aria-expanded');
    }
    release(trigger, 'morph');
  };
}
