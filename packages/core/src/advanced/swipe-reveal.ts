/** Rows that slide sideways to show their actions, also with the keyboard. */
import { announce, getFocusableElements, isRtl } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { askFirst, emitValue } from '../events.ts';
import { createGestureRecognizer } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { whenGone } from '../overlays/gone.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { rubberBandOffset } from './math.ts';

export type SwipeSide = 'leading' | 'trailing';

export interface SwipeRevealOptions extends EnhanceOptions {
  /** How far it goes past its actions, in pixels. By default, 12. */
  overshoot?: number;
  /** Part of the actions that has to show for the row to stay open when it is let go. By default, 0.5. */
  threshold?: number;
  /** Sides on which a long swipe takes the row away. By default, `none`. */
  dismissible?: 'none' | SwipeSide | 'both';
  /** The actions of a side show, or they hide. */
  onReveal?: (detail: SwipeRevealDetail) => void;
  /** The row goes away. Return `false` to keep it. */
  onDismiss?: (detail: SwipeDismissDetail) => boolean | void;
  /** An action has been pressed. Return `false` to keep the row open. */
  onAction?: (detail: SwipeActionDetail) => boolean | void;
}

/** Detail of the `reveal` event. `side` is null when the row closes. */
export interface SwipeRevealDetail {
  side: SwipeSide | null;
}

/** Detail of the `dismiss` event. */
export interface SwipeDismissDetail {
  side: SwipeSide;
  /** Resolves once the row has slid away and its place has closed: the moment to take it out of the page. */
  finished: Promise<void>;
}

/** Detail of the `action` event. `action` is the `data-mn-action` of the button, or its text. */
export interface SwipeActionDetail {
  action: string;
  button: HTMLElement;
  side: SwipeSide;
}

export type SwipeRevealHandle = (() => void) & {
  /** Opens the actions of a side, or closes them with `null`. */
  reveal: (side: SwipeSide | null) => void;
  /** Closes the row, or brings it back after being dismissed, to use it again. */
  reset: () => void;
};

/**
 * Makes a `.mn-swipe-reveal` row work. The left and right arrows open the actions of each side and go through them,
 * and Escape closes them. It fires `reveal`, `action` and `dismiss`; canceling `action` keeps the row open, and
 * canceling `dismiss` keeps the row. A button with `data-mn-destructive` or `data-mn-dismiss` takes the row away.
 */
export function enhanceSwipeReveal(container: HTMLElement, options: SwipeRevealOptions = {}): SwipeRevealHandle {
  const prefix = options.prefix ?? getPrefix();
  const attr = (name: string) => dataAttr(name, prefix);
  const content = container.querySelector<HTMLElement>(sel('swipe-content', prefix));
  if (!content || !claim(container, 'swipe-reveal')) return Object.assign(() => {}, { reveal: () => {}, reset: () => {} });

  const actionsSel = sel('swipe-actions', prefix);
  const actionSel = sel('swipe-action', prefix);
  const panels = {
    leading: container.querySelector<HTMLElement>(`${actionsSel}[${attr('side')}="leading"]`),
    trailing: container.querySelector<HTMLElement>(`${actionsSel}[${attr('side')}="trailing"]`),
  };
  const buttonsOf = (side: SwipeSide) => Array.from(panels[side]?.querySelectorAll<HTMLElement>(actionSel) ?? []);
  const { overshoot, threshold, dismissible } = readOptions(
    container,
    options,
    { overshoot: 12, threshold: 0.5, dismissible: 'none' },
    prefix,
  );
  const canDismiss = (side: SwipeSide) => dismissible === 'both' || dismissible === side;
  const squished = attr('squished');

  // The arrows need somewhere to be pressed
  const ownStop = !content.matches('a, button, [tabindex]') && getFocusableElements(content).length === 0;
  if (ownStop) content.tabIndex = 0;

  let revealed: SwipeSide | null = null;
  let currentX = 0;

  // Measure each squished action at its natural (unsquished) width once, then feed it back through
  // `--_w` so CSS never clamps pills to a hard-coded fallback that clips labels like "Archivar".
  // Panel widths are cached from those base widths because reading live `scrollWidth` while
  // `--_squish` animates creates a feedback loop (and collapses to the padding when at rest).
  const measureActionBase = (btn: HTMLElement): number => {
    const hadSquished = btn.hasAttribute(squished);
    const prevW = btn.style.getPropertyValue('--_w');
    if (hadSquished) btn.removeAttribute(squished);
    btn.style.removeProperty('--_w');
    const w = btn.getBoundingClientRect().width;
    if (hadSquished) btn.setAttribute(squished, '');
    if (prevW) btn.style.setProperty('--_w', prevW);
    return w > 0 ? w : 0;
  };

  const measureSide = (side: SwipeSide): number => {
    const el = panels[side];
    const actions = buttonsOf(side);
    if (!el || actions.length === 0) return 0;
    const style = getComputedStyle(el);
    const paddingStart = parseFloat(style.paddingInlineStart || style.paddingLeft) || 0;
    const paddingEnd = parseFloat(style.paddingInlineEnd || style.paddingRight) || 0;
    const gap = parseFloat(style.columnGap || style.gap) || 0;
    let total = paddingStart + paddingEnd + gap * (actions.length - 1);
    for (const btn of actions) {
      const base = measureActionBase(btn);
      if (base <= 0) return 0;
      if (btn.hasAttribute(squished)) btn.style.setProperty('--_w', `${base}px`);
      total += base;
    }
    return total;
  };

  let widths: Partial<Record<SwipeSide, number>> = {};
  const sideWidth = (side: SwipeSide): number => {
    const el = panels[side];
    if (!el) return 0;
    const known = widths[side] || measureSide(side);
    if (known > 0) widths[side] = known;
    // Without a layout (or with a side that is not shown), a width of its own instead of 0
    return known || Math.max(76, el.scrollWidth || el.offsetWidth || 88);
  };

  const syncSide = (side: SwipeSide, signed: number) => {
    const el = panels[side];
    if (!el) return;
    const w = sideWidth(side);
    const ratio = w > 0 ? Math.min(1, Math.max(0, signed / w)) : 0;
    el.style.setProperty('--_reveal-opacity', String(ratio));
    for (const btn of buttonsOf(side)) {
      btn.style.setProperty('--_squish', ratio.toFixed(3));
      // Out of the way of Tab while they are hidden, though a screen reader still finds them
      if (btn.matches('a, button')) btn.tabIndex = ratio > 0.01 ? 0 : -1;
    }
  };

  const applyX = (x: number) => {
    currentX = x;
    const dir = isRtl(container) ? -1 : 1;
    content.style.setProperty('--_swipe-x', `${(x * dir).toFixed(1)}px`);
    syncSide('leading', x);
    syncSide('trailing', -x);
  };

  const setRevealed = (side: SwipeSide | null) => {
    const next = side && panels[side] ? side : null;
    applyX(next ? sideWidth(next) * (next === 'leading' ? 1 : -1) : 0);
    if (next === revealed) return;
    revealed = next;
    emitValue<SwipeRevealDetail>(container, 'reveal', { side: next }, options.onReveal);
  };

  const goneAttr = attr('dismissed');
  /** Closes the place of the row, or opens it again. The styles need both heights, and nobody has written the one it has. */
  const setGone = (isGone: boolean, then: () => void) => {
    const { style } = container;
    if (!isGone) container.removeAttribute(goneAttr);
    const height = `${container.offsetHeight}px`;
    style.maxBlockSize = isGone ? height : '0px';
    void container.offsetHeight;
    if (isGone) {
      style.removeProperty('max-block-size');
      container.setAttribute(goneAttr, '');
    } else style.maxBlockSize = height;
    whenGone(container, then);
  };

  const dismiss = (side: SwipeSide) => {
    // The focus goes on in the row that takes its place, or in the last one
    const near = container.contains(document.activeElement) && (container.nextElementSibling ?? container.previousElementSibling);
    const { promise: finished, resolve } = Promise.withResolvers<void>();
    if (!askFirst<SwipeDismissDetail>(container, 'dismiss', { side, finished }, options.onDismiss)) return setRevealed(null);
    revealed = null;
    applyX((side === 'leading' ? 1 : -1) * container.clientWidth);
    setGone(true, resolve);
    announce(getLabels().itemDismissed);
    if (near) getFocusableElements(near)[0]?.focus();
  };

  const dragAttr = attr('dragging');
  let startX = 0;
  const disposeGesture = createGestureRecognizer(content, {
    axis: 'x',
    suppressClickAfterDrag: true,
    shouldStart: (e) => !(e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable]'),
    onStart: () => {
      startX = currentX;
      container.setAttribute(dragAttr, '');
    },
    onMove: (d) => {
      const raw = startX + d.dx * (isRtl(container) ? -1 : 1);
      const side = raw > 0 ? 'leading' : 'trailing';
      if (!raw || !panels[side]) return applyX(0);
      const mag = Math.abs(raw);
      const reach = canDismiss(side) ? Math.min(mag, container.clientWidth || 320) : rubberBandOffset(mag, sideWidth(side), overshoot);
      applyX(Math.sign(raw) * reach);
    },
    onEnd: (d) => {
      container.removeAttribute(dragAttr);
      const vx = d.vx * (isRtl(container) ? -1 : 1);
      const cw = container.clientWidth || 320;
      const side = currentX > 0 ? 'leading' : 'trailing';
      if (!currentX || !panels[side]) return setRevealed(null);
      const mag = Math.abs(currentX);
      const w = sideWidth(side);
      if (canDismiss(side) && mag >= Math.max(cw * 0.5, w * 1.35)) return dismiss(side);
      const isOpen = (side === 'leading' ? vx : -vx) > 320 || mag >= w * threshold;
      if (isOpen && revealed !== side) announce(getLabels().actionsRevealed);
      setRevealed(isOpen ? side : null);
    },
    onCancel: () => {
      container.removeAttribute(dragAttr);
      setRevealed(revealed);
    },
  });

  /** What had the focus when the keys opened the row. */
  let opener: HTMLElement | null = null;
  const closeWithKeys = () => {
    setRevealed(null);
    (opener ?? content).focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'Escape') {
      if (!revealed) return;
      e.preventDefault();
      closeWithKeys();
      return;
    }
    const target = e.target as HTMLElement;
    const step = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (isRtl(container) ? -1 : 1);
    if (!step || target.closest('input, textarea, select, [contenteditable]')) return;

    if (content.contains(target)) {
      const side = step > 0 ? 'leading' : 'trailing';
      if (!panels[side]) return;
      e.preventDefault();
      opener = target;
      setRevealed(side);
      // The one next to the content
      buttonsOf(side).at(side === 'leading' ? -1 : 0)?.focus();
      return;
    }
    const side = panels.leading?.contains(target) ? 'leading' : 'trailing';
    const next = buttonsOf(side)[buttonsOf(side).indexOf(target) + step];
    e.preventDefault();
    if (next) next.focus();
    else if (step === (side === 'leading' ? 1 : -1)) closeWithKeys();
  };

  /** A screen reader can lead to an action that is hidden. */
  const onFocusIn = (e: FocusEvent) => {
    const side = (['leading', 'trailing'] as const).find((name) => panels[name]?.contains(e.target as Node));
    if (side && side !== revealed) setRevealed(side);
  };
  const onFocusOut = (e: FocusEvent) => {
    if (revealed && e.relatedTarget && !container.contains(e.relatedTarget as Node)) setRevealed(null);
  };

  const onActionClick = (e: MouseEvent) => {
    const button = (e.target as Element | null)?.closest?.<HTMLElement>(actionSel);
    if (!button || !container.contains(button)) return;
    const side: SwipeSide = panels.leading?.contains(button) ? 'leading' : 'trailing';
    const action = button.getAttribute(attr('action')) ?? (button.textContent ?? '').trim();
    if (!askFirst<SwipeActionDetail>(container, 'action', { action, button, side }, options.onAction)) return;
    if (button.hasAttribute(attr('destructive')) || button.hasAttribute(attr('dismiss'))) dismiss(side);
    else setRevealed(null);
  };

  // Re-measure natural action widths when the row resizes or webfonts settle, then re-align an open reveal.
  let disposed = false;
  const refreshMetrics = () => {
    if (disposed) return;
    widths = {};
    if (revealed && !container.hasAttribute(dragAttr)) setRevealed(revealed);
  };
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(refreshMetrics);
  ro?.observe(container);
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (fonts?.ready) void fonts.ready.then(refreshMetrics);

  container.addEventListener('click', onActionClick);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  container.addEventListener('focusout', onFocusOut);
  applyX(0);

  const dispose = () => {
    disposed = true;
    disposeGesture();
    ro?.disconnect();
    container.removeEventListener('click', onActionClick);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusin', onFocusIn);
    container.removeEventListener('focusout', onFocusOut);
    if (ownStop) content.removeAttribute('tabindex');
    release(container, 'swipe-reveal');
  };
  return Object.assign(dispose, {
    reveal: setRevealed,
    reset: () => {
      if (container.hasAttribute(goneAttr)) {
        setGone(false, () => container.hasAttribute(goneAttr) || container.style.removeProperty('max-block-size'));
      }
      setRevealed(null);
    },
  });
}
