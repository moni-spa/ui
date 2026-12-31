import { isForcedColors } from '../a11y/index.ts';
import { getEffectiveZoom } from '../gestures/index.ts';
import { cssVar, dataAttr, type EnhanceOptions, getPrefix, isRippleOn, sel } from '../prefix.ts';
import { shared } from '../shared.ts';

const rippleTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
/** When the last ripple of each one will have gone. */
const goneAt = new WeakMap<HTMLElement, number>();

/** What a short press lasts at least, and how long the ripple is still there after it. */
const SHORTEST_PRESS = 225;
const FADE = 300;

/** What can be pressed; cards, pictures of a carousel, list items, summaries and AM/PM buttons need a longer selector. */
const CONTROLS = [
  'button',
  'fab',
  'interactive',
  'chip',
  'menu-item',
  'fab-menu-item',
  'option',
  'tab',
  'nav-item',
  'nav-drawer-item',
  'snackbar-action',
  'snackbar-close',
];

/**
 * What every control shares when it is pressed. The ripple starts where the pointer is, and not in the middle.
 * With `aria-disabled="true"` or `aria-busy="true"` a control keeps the focus, so that people can find out about
 * it, but it does nothing: not with a click, nor with the keyboard, nor when Enter sends its form.
 * `enhanceAll()`, `@moni-labs/ui/autoload`, the web components, React and Vue already include it. Returns how to undo it.
 */
export function installPress({ prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  return shared(`press ${prefix}`, () => listen(prefix))();
}

function listen(prefix: string): () => void {
  const interactive = `[${dataAttr('interactive', prefix)}]`;
  const targetSelector = [
    ...CONTROLS.map((name) => sel(name, prefix)),
    `${sel('time-picker-period', prefix)} > button`,
    `${sel('accordion', prefix)} > summary`,
    `:is(button, a, ${interactive})${sel('card', prefix)}`,
    `:is(button, a)${sel('carousel-item', prefix)}`,
    `:is(button, a, label, summary, [role="option"], ${interactive})${sel('list-item', prefix)}`,
  ].join(', ');
  const cardAction = sel('card-action', prefix);
  const rxVar = cssVar('rx', prefix);
  const ryVar = cssVar('ry', prefix);
  const growVar = '--_ripple-grow';
  const ripplingAttr = dataAttr('rippling', prefix);
  const pointerFocusAttr = dataAttr('pointer-focus', prefix);
  const activeEls = new Set<HTMLElement>();
  let pointerInput = false;

  // Pending touch ripple (deferred 65ms so touch-scrolling never flashes stuck ripples)
  let pendingTouch: {
    el: HTMLElement;
    id: number;
    sx: number;
    sy: number;
    timer: ReturnType<typeof setTimeout>;
  } | null = null;

  /** The title of a fold is off when the whole fold is. */
  const isOff = (el: Element) => (el.localName === 'summary' ? [el, el.parentElement] : [el]).some((one) => one?.getAttribute('aria-disabled') === 'true');

  const isDisabledEl = (el: HTMLElement) => {
    if (el.hasAttribute('disabled') || isOff(el)) return true;
    try {
      return el.matches(':state(disabled)');
    } catch {
      return false;
    }
  };

  /** The component under the event, unless the event belongs to a control nested in it (a chip's remove button). */
  const rippleHost = (e: Event): HTMLElement | null => {
    const target = e.target as Element | null;
    // The one that covers a card presses all of it
    const over = target?.closest?.<HTMLElement>(cardAction);
    if (over) return isDisabledEl(over) ? null : over.closest<HTMLElement>(sel('card', prefix));
    const el = target?.closest?.<HTMLElement>(targetSelector) ?? null;
    if (!el || isDisabledEl(el)) return null;
    const control = target!.closest('a, button, input, select, textarea');
    return control && control !== el && el.contains(control) ? null : el;
  };

  const triggerRipple = (el: HTMLElement) => {
    el.setAttribute(ripplingAttr, '');
    activeEls.add(el);
    // Pressed again before the last ripple has gone: this one also starts small
    if (Date.now() < (goneAt.get(el) ?? 0)) {
      el.style.setProperty(growVar, '0');
      el.style.setProperty('--_ripple-time', '--_ 0s');
      void el.offsetWidth;
      el.style.removeProperty(growVar);
      el.style.removeProperty('--_ripple-time');
    }
    goneAt.set(el, Date.now() + SHORTEST_PRESS + FADE);
    const prevTimer = rippleTimers.get(el);
    if (prevTimer) clearTimeout(prevTimer);
    rippleTimers.set(
      el,
      setTimeout(() => {
        el.removeAttribute(ripplingAttr);
        rippleTimers.delete(el);
        activeEls.delete(el);
      }, SHORTEST_PRESS),
    );
  };

  const cancelPendingTouch = () => {
    if (!pendingTouch) return;
    clearTimeout(pendingTouch.timer);
    pendingTouch = null;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!pendingTouch || e.pointerId !== pendingTouch.id) return;
    if (Math.hypot(e.clientX - pendingTouch.sx, e.clientY - pendingTouch.sy) > 8) {
      cancelPendingTouch();
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    const host = rippleHost(e);
    if (host) goneAt.set(host, Math.max(goneAt.get(host) ?? 0, Date.now() + FADE));
    if (!pendingTouch || e.pointerId !== pendingTouch.id) return;
    const el = pendingTouch.el;
    cancelPendingTouch();
    triggerRipple(el);
  };

  const onPointerCancel = (e: PointerEvent) => {
    if (pendingTouch && e.pointerId === pendingTouch.id) cancelPendingTouch();
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerInput = true;
    if (!isRippleOn() || isForcedColors()) return;
    if (e.isTrusted && e.isPrimary === false) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType !== 'touch' && e.buttons && e.buttons !== 1) return;
    const el = rippleHost(e);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const zoom = getEffectiveZoom(el);
    const rx = ((e.clientX / zoom - rect.left / zoom) / (rect.width / zoom)) * 100;
    const ry = ((e.clientY / zoom - rect.top / zoom) / (rect.height / zoom)) * 100;
    el.style.setProperty(rxVar, `${Math.max(0, Math.min(100, rx)).toFixed(1)}%`);
    el.style.setProperty(ryVar, `${Math.max(0, Math.min(100, ry)).toFixed(1)}%`);

    if (e.pointerType === 'touch') {
      cancelPendingTouch();
      const timer = setTimeout(() => {
        if (pendingTouch?.el === el) {
          pendingTouch = null;
          triggerRipple(el);
        }
      }, 65);
      pendingTouch = { el, id: e.pointerId, sx: e.clientX, sy: e.clientY, timer };
      return;
    }

    triggerRipple(el);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    pointerInput = false;
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = rippleHost(e);
    if (!el) return;
    el.style.setProperty(rxVar, '50%');
    el.style.setProperty(ryVar, '50%');
  };

  // Browsers match `:focus-visible` on a text field however it gets the focus. With this mark, only the keyboard
  // shows the ring
  const onFocusIn = (e: FocusEvent) => {
    const el = e.target as Element | null;
    if (pointerInput && el?.matches?.('input, textarea, select')) el.setAttribute(pointerFocusAttr, '');
  };

  const onFocusOut = (e: FocusEvent) => {
    const el = e.target as Element | null;
    // The field is still the active element when only the window loses focus
    if (el !== document.activeElement) el?.removeAttribute?.(pointerFocusAttr);
  };

  const onClick = (e: MouseEvent) => {
    const el = (e.target as Element | null)?.closest?.(`${targetSelector}, ${cardAction}`);
    if (!el || (!isOff(el) && el.getAttribute('aria-busy') !== 'true')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  // The window hears it before any listener of the page
  window.addEventListener('click', onClick, true);
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointercancel', onPointerCancel, { passive: true });
  document.addEventListener('scroll', cancelPendingTouch, { passive: true, capture: true });
  document.addEventListener('keydown', onKeyDown, { passive: true });
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);

  return () => {
    cancelPendingTouch();
    for (const el of activeEls) {
      const t = rippleTimers.get(el);
      if (t) clearTimeout(t);
      rippleTimers.delete(el);
      el.removeAttribute(ripplingAttr);
    }
    activeEls.clear();
    window.removeEventListener('click', onClick, true);
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerCancel);
    document.removeEventListener('scroll', cancelPendingTouch, true);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
  };
}
