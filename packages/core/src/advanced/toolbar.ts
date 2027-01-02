/** Toolbar: the arrows go through its actions, overflowing items fold into a menu, and it can leave on scroll. */
import { isRtl, isTextEditable } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { attachOverflow } from '../enhancers/overflow.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { type Scroller, scrollerOf } from '../scroller.ts';
import { clamp } from './math.ts';

export interface ToolbarOptions extends EnhanceOptions {
  /** Leaves on scrolling down and comes back on scrolling up. By default, only with a `scrollTarget`. */
  scrollExit?: boolean;
  /** What is scrolled, or its id. By default, the box around the toolbar that scrolls, or the page. */
  scrollTarget?: HTMLElement | Window | string;
  /** Side by which it leaves. By default, `bottom`. */
  exitDirection?: 'bottom' | 'top' | 'start' | 'end';
  /** Collapses actions that do not fit into an automatic overflow menu. */
  overflow?: boolean;
  /** Accessible label for the overflow trigger button. By default, `"More"`. */
  overflowLabel?: string;
}

/** Where the arrows already do something. */
const OWN_ARROWS = 'select, input[type="range"], input[type="radio"], [role="slider"], [role="combobox"]';

/** The arrows go from one action to the next one. Tab also stops at each of them, as the guidelines ask. */
function followArrows(toolbar: HTMLElement, prefix: string): () => void {
  const isVertical = () =>
    toolbar.getAttribute(dataAttr('orientation', prefix)) === 'vertical' || toolbar.getAttribute('aria-orientation') === 'vertical';
  if (!toolbar.hasAttribute('role')) toolbar.setAttribute('role', 'toolbar');
  if (isVertical()) toolbar.setAttribute('aria-orientation', 'vertical');

  const onKeyDown = (e: KeyboardEvent) => {
    const from = e.target as HTMLElement;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || isTextEditable(from) || from.matches(OWN_ARROWS)) return;
    const actions = [...toolbar.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, [tabindex]')].filter(
      (el) => el.tabIndex >= 0 && !el.matches(':disabled') && (el.checkVisibility?.() ?? true),
    );
    const at = actions.indexOf(from);
    if (at < 0) return;
    const forward = isVertical() ? 'ArrowDown' : isRtl(toolbar) ? 'ArrowLeft' : 'ArrowRight';
    const back = isVertical() ? 'ArrowUp' : isRtl(toolbar) ? 'ArrowRight' : 'ArrowLeft';
    const to = { [forward]: at + 1, [back]: at - 1, Home: 0, End: -1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    actions.at(to % actions.length)!.focus();
  };
  toolbar.addEventListener('keydown', onKeyDown);
  return () => toolbar.removeEventListener('keydown', onKeyDown);
}

/**
 * Makes an `.mn-toolbar` work: the arrows go through its actions, and with `data-mn-scroll-exit` it leaves
 * on scrolling down, and comes back on scrolling up or when the focus gets to it.
 */
export function enhanceToolbar(toolbar: HTMLElement, options: ToolbarOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(toolbar, 'toolbar')) return () => {};
  const stops = [followArrows(toolbar, prefix)];
  const { scrollExit, exitDirection, overflow, overflowLabel } = readOptions(
    toolbar,
    options,
    {
      scrollExit: options.scrollTarget !== undefined || toolbar.hasAttribute(dataAttr('scroll-target', prefix)),
      exitDirection: 'bottom',
      overflow: false,
      overflowLabel: String,
    },
    prefix,
  );
  const isVertical =
    toolbar.getAttribute(dataAttr('orientation', prefix)) === 'vertical' || toolbar.getAttribute('aria-orientation') === 'vertical';
  if (overflow && !isVertical) {
    const group = toolbar.querySelector<HTMLElement>(sel('toolbar-group', prefix)) ?? toolbar;
    const btnSel = sel('button', prefix);
    const ctrl = attachOverflow(group, {
      items: () => Array.from(group.children).filter((el): el is HTMLElement => el instanceof HTMLElement && el.matches(btnSel)),
      label: overflowLabel,
      prefix,
    });
    stops.push(ctrl.dispose);
  }
  if (scrollExit) stops.push(leaveOnScroll(toolbar, scrollerOf(toolbar, options.scrollTarget, prefix), exitDirection, prefix));
  return () => {
    for (const stop of stops) stop();
    release(toolbar, 'toolbar');
  };
}

function leaveOnScroll(
  toolbar: HTMLElement,
  { target: scrollTarget, top: getScrollTop }: Scroller,
  dirMode: NonNullable<ToolbarOptions['exitDirection']>,
  prefix: string,
): () => void {
  const settlingAttr = dataAttr('settling', prefix);
  const exitAttr = dataAttr('scroll-exit', prefix);
  const added = !toolbar.hasAttribute(exitAttr);
  toolbar.setAttribute(exitAttr, '');

  let exitOffset = 0;
  let settling = false;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  let lastScrollTop = getScrollTop();

  const resolveEdge = (): 'bottom' | 'top' | 'left' | 'right' => {
    if (dirMode === 'start') return isRtl(toolbar) ? 'right' : 'left';
    if (dirMode === 'end') return isRtl(toolbar) ? 'left' : 'right';
    return dirMode;
  };

  const measureLimit = (): number => {
    const rect = toolbar.getBoundingClientRect();
    return dirMode === 'top' || dirMode === 'bottom' ? Math.max(rect.height + 24, 64) : Math.max(rect.width + 24, 64);
  };

  const applyOffset = (next: number) => {
    exitOffset = next;
    const edge = resolveEdge();
    let tx = 0;
    let ty = 0;
    if (edge === 'bottom') ty = next;
    else if (edge === 'top') ty = -next;
    else if (edge === 'right') tx = next;
    else tx = -next;

    toolbar.style.setProperty('--_toolbar-exit-translate', next === 0 ? 'none' : `${tx.toFixed(1)}px ${ty.toFixed(1)}px`);
  };

  const interruptSettle = (): number => {
    if (!settling) return exitOffset;
    const edge = resolveEdge();
    const parts = (getComputedStyle(toolbar).translate || '').split(' ').map((v) => parseFloat(v) || 0);
    const live = Math.abs(edge === 'top' || edge === 'bottom' ? (parts[1] ?? 0) : (parts[0] ?? 0));
    settling = false;
    toolbar.removeAttribute(settlingAttr);
    return live;
  };

  const glideTo = (next: number) => {
    // Flush layout before enabling settle transition so same-frame scrollend starts cleanly
    void toolbar.offsetWidth;
    if (Math.abs(exitOffset - next) >= 1) {
      settling = true;
      toolbar.setAttribute(settlingAttr, '');
    }
    applyOffset(next);
  };

  const settle = () => {
    const limit = measureLimit();
    if (exitOffset > 0 && exitOffset < limit) glideTo(exitOffset < limit / 2 ? 0 : limit);
  };

  const scheduleSettle = () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 280);
  };

  const onScroll = () => {
    clearTimeout(settleTimer);
    const top = getScrollTop();
    const delta = top - lastScrollTop;
    lastScrollTop = top;
    if (delta === 0 || hasFocus()) return;

    const current = interruptSettle();
    const limit = measureLimit();
    applyOffset(clamp(current + delta, 0, limit));
    scheduleSettle();
  };

  const onTransitionEnd = () => {
    settling = false;
    toolbar.removeAttribute(settlingAttr);
  };

  // Its actions can be reached all the time, as the guidelines ask: the keyboard brings it back
  const hasFocus = () => toolbar.querySelector(':focus-visible') !== null;
  const onFocusIn = () => {
    if (exitOffset === 0 || !hasFocus()) return;
    clearTimeout(settleTimer);
    glideTo(0);
  };

  scrollTarget.addEventListener('scroll', onScroll, { passive: true });
  scrollTarget.addEventListener('scrollend', scheduleSettle as EventListener, { passive: true });
  toolbar.addEventListener('transitionend', onTransitionEnd);
  toolbar.addEventListener('focusin', onFocusIn);

  return () => {
    clearTimeout(settleTimer);
    scrollTarget.removeEventListener('scroll', onScroll);
    scrollTarget.removeEventListener('scrollend', scheduleSettle as EventListener);
    toolbar.removeEventListener('transitionend', onTransitionEnd);
    toolbar.removeEventListener('focusin', onFocusIn);
    applyOffset(0);
    if (added) toolbar.removeAttribute(exitAttr);
  };
}
