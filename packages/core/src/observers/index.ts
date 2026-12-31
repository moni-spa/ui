/** What the window and the system ask for (width, colors, movement), and how to place one thing next to another. */

import { dataAttr } from '../prefix.ts';

export type WindowSizeClass = 'compact' | 'medium' | 'expanded' | 'large' | 'extra-large';

/** The class of a width: `compact` under 600px, `medium` under 840, `expanded` under 1200, `large` under 1600, and `extra-large`. */
export function getWindowSizeClass(widthPx: number): WindowSizeClass {
  if (widthPx < 600) return 'compact';
  if (widthPx < 840) return 'medium';
  if (widthPx < 1200) return 'expanded';
  if (widthPx < 1600) return 'large';
  return 'extra-large';
}

/** Calls `callback` now, and again whenever the window goes from one class of width to another. Returns how to stop. */
export function observeWindowSizeClass(
  callback: (sizeClass: WindowSizeClass, width: number) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};
  let current = getWindowSizeClass(window.innerWidth);
  callback(current, window.innerWidth);

  const onResize = () => {
    const next = getWindowSizeClass(window.innerWidth);
    if (next !== current) {
      current = next;
      callback(current, window.innerWidth);
    }
  };
  window.addEventListener('resize', onResize, { passive: true });
  return () => window.removeEventListener('resize', onResize);
}

function observeMediaQuery(query: string, callback: (matches: boolean) => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mql = window.matchMedia(query);
  callback(mql.matches);
  const handler = (e: MediaQueryListEvent) => callback(e.matches);
  mql.addEventListener('change', handler);
  return () => mql.removeEventListener('change', handler);
}

/** Calls `callback` now with the colors that the system asks for, and again when they change. Returns how to stop. */
export function observeColorScheme(callback: (scheme: 'dark' | 'light') => void): () => void {
  return observeMediaQuery('(prefers-color-scheme: dark)', (dark) =>
    callback(dark ? 'dark' : 'light'),
  );
}

/** Calls `callback` now with whether the person wants less motion, and again when that changes. Returns how to stop. */
export function observeReducedMotion(callback: (reduced: boolean) => void): () => void {
  return observeMediaQuery('(prefers-reduced-motion: reduce)', callback);
}

export interface VerticalFitInput {
  anchorTop: number;
  anchorBottom: number;
  surfaceHeight: number;
  viewportTop: number;
  viewportBottom: number;
  preferAbove?: boolean;
  offset?: number;
  padding?: number;
}

export interface VerticalFitResult {
  top: number;
  maxHeight: number;
  flipped: boolean;
  needsScroll: boolean;
}

/** Pure vertical placement solver: chooses below vs above, flips on overflow, and caps maxHeight cleanly. */
export function fitVertically(input: VerticalFitInput): VerticalFitResult {
  const offset = input.offset ?? 6;
  const pad = input.padding ?? 8;
  const availBelow = Math.max(0, input.viewportBottom - pad - (input.anchorBottom + offset));
  const availAbove = Math.max(0, input.anchorTop - offset - (input.viewportTop + pad));
  const preferAbove = Boolean(input.preferAbove);

  let placeAbove = preferAbove;
  if (!preferAbove && input.surfaceHeight > availBelow && availAbove > availBelow) {
    placeAbove = true;
  } else if (preferAbove && input.surfaceHeight > availAbove && availBelow > availAbove) {
    placeAbove = false;
  }

  const avail = placeAbove ? availAbove : availBelow;
  const needsScroll = input.surfaceHeight > avail;
  const usedH = Math.min(input.surfaceHeight, Math.max(64, avail));
  const rawTop = placeAbove
    ? input.anchorTop - offset - usedH
    : input.anchorBottom + offset;
  const top = Math.max(input.viewportTop + pad, Math.min(input.viewportBottom - pad - usedH, rawTop));

  return {
    top,
    maxHeight: Math.max(64, Math.floor(avail)),
    flipped: placeAbove !== preferAbove,
    needsScroll,
  };
}

function getViewportBounds(useVisual = false): { top: number; bottom: number; left: number; right: number } {
  const vv = useVisual && typeof window !== 'undefined' ? window.visualViewport : null;
  if (vv && vv.width > 0 && vv.height > 0) {
    return { top: vv.offsetTop, left: vv.offsetLeft, right: vv.offsetLeft + vv.width, bottom: vv.offsetTop + vv.height };
  }
  const de = typeof document !== 'undefined' ? document.documentElement : null;
  return {
    top: 0,
    left: 0,
    right: de && de.clientWidth > 0 ? de.clientWidth : window.innerWidth,
    bottom: de && de.clientHeight > 0 ? de.clientHeight : window.innerHeight,
  };
}

/**
 * Runs `run` once no button is being pressed. What appears as a control loses the focus would move the button
 * that takes it from under the pointer, and the press would be lost. `around` is what does not count: a
 * control is also being pressed when a key changes it.
 */
export function whenReleased(run: () => void, around: Element): void {
  const pressed = [...document.querySelectorAll(':active')].pop();
  if (!pressed || pressed.contains(around) || around.contains(pressed)) run();
  else window.addEventListener('pointerup', () => setTimeout(run), { once: true });
}

/** Resolves the tightest visible bounding box clipping an element (viewport intersected with overflow ancestors). */
export function getVisibleBoundary(el: Element): { top: number; bottom: number; left: number; right: number } {
  const b = getViewportBounds();
  if (typeof getComputedStyle === 'function') {
    let cur = el.parentElement;
    while (cur && cur !== document.documentElement && cur !== document.body) {
      const cs = getComputedStyle(cur);
      if (/(hidden|clip|auto|scroll)/.test(`${cs.overflowX} ${cs.overflowY}`)) {
        const r = cur.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          b.top = Math.max(b.top, r.top);
          b.left = Math.max(b.left, r.left);
          b.right = Math.min(b.right, r.right);
          b.bottom = Math.min(b.bottom, r.bottom);
        }
      }
      cur = cur.parentElement;
    }
  }
  return b;
}

/** Under or over the anchor and lined up with one of its ends, or next to it: `end` is its right when one reads from left to right. */
export type AnchorPlacement = 'bottom-start' | 'bottom-end' | 'bottom' | 'top-start' | 'top-end' | 'top' | 'start' | 'end';

export interface AnchorPositionOptions {
  placement?: AnchorPlacement;
  offset?: number;
  padding?: number;
  /** Keep floating element min-width synced to anchor width & clamped to viewport on resize. */
  matchAnchorWidth?: boolean;
  /** Intersect viewport bounds with scrollable/clipped ancestors (`overflow: hidden|auto|scroll`). */
  clipToAncestors?: boolean;
  /** `'move'` clamps inside bounds; `'resize'` also caps `maxHeight` with internal scroll when cramped. */
  repositionStrategy?: 'move' | 'resize';
  /** Prefix override for the `data-<prefix>-placed` attribute (defaults to `getPrefix()`). */
  prefix?: string;
}

export type AnchorHandle = (() => void) & { update: () => void };

/**
 * Progressive CSS Anchor Positioning helper with zero-dependency geometric flip fallback.
 * Computes collision-aware visual-viewport placement (`flip-block` & `flip-inline`), accounts for
 * mobile virtual keyboards & real scrollbar dimensions, respects RTL direction, and supports resize fallback.
 */
export function positionAnchored(
  anchor: HTMLElement,
  floating: HTMLElement,
  options: AnchorPositionOptions = {},
): AnchorHandle {
  const placement = options.placement ?? 'bottom-start';
  const offset = options.offset ?? 6;
  const padding = options.padding ?? 8;
  const matchAnchorWidth = options.matchAnchorWidth ?? false;
  const clipToAncestors = options.clipToAncestors ?? false;
  const strategy = options.repositionStrategy ?? 'move';

  const update = () => {
    const a = anchor.getBoundingClientRect();
    const vp = getViewportBounds(true);
    const bounds = clipToAncestors ? getVisibleBoundary(anchor) : vp;
    if (clipToAncestors) {
      bounds.top = Math.max(bounds.top, vp.top);
      bounds.left = Math.max(bounds.left, vp.left);
      bounds.right = Math.min(bounds.right, vp.right);
      bounds.bottom = Math.min(bounds.bottom, vp.bottom);
    }
    const vw = bounds.right - bounds.left;
    const maxW = Math.max(80, vw - padding * 2);
    // Geometry is in viewport px; what the surface measures and gets written is in its own px when an ancestor sets `zoom`
    const zoom = (floating as HTMLElement & { currentCSSZoom?: number }).currentCSSZoom || 1;

    floating.style.position = 'fixed';
    floating.style.inset = 'auto';
    floating.style.margin = '0';
    // Preserve tighter stylesheet max-width/max-inline-size (e.g. Tooltip 320px, Menu 280px) while clamping to viewport
    floating.style.removeProperty('max-width');
    const cssMaxW =
      typeof getComputedStyle === 'function' ? Number.parseFloat(getComputedStyle(floating).maxWidth) : Number.NaN;
    if (!Number.isFinite(cssMaxW) || cssMaxW * zoom > maxW) {
      floating.style.maxWidth = `${maxW / zoom}px`;
    }
    if (matchAnchorWidth) {
      floating.style.minWidth = `${Math.min(Math.round(a.width), maxW) / zoom}px`;
    }

    // Measure natural height cleanly before re-evaluating maxHeight constraint
    const prevScrollTop = strategy === 'resize' ? floating.scrollTop : 0;
    if (strategy === 'resize') {
      floating.style.removeProperty('max-height');
    }

    const fRect = floating.getBoundingClientRect();
    const fw = Math.min(maxW, floating.offsetWidth * zoom || fRect.width || 220);
    const fh = floating.offsetHeight * zoom || fRect.height || 160;

    const ownDir = floating.getAttribute('dir') || floating.style.direction;
    const csDir = (el: HTMLElement) => (typeof getComputedStyle === 'function' ? getComputedStyle(el).direction : '');
    const isRtl =
      ownDir === 'rtl' ||
      (ownDir !== 'ltr' &&
        (csDir(floating) === 'rtl' || csDir(anchor) === 'rtl' || (floating.closest('[dir]') ?? anchor.closest('[dir]'))?.getAttribute('dir') === 'rtl'));

    let top: number;
    let left: number;
    let maxHeight: number;
    let needsScroll: boolean;
    let placed: string;
    let origin: string;
    if (placement === 'start' || placement === 'end') {
      // Next to the anchor, with the top edges in line. Without room on that side it goes to the other one
      const roomRight = bounds.right - padding - a.right - offset;
      const roomLeft = a.left - offset - bounds.left - padding;
      const asked = (placement === 'end') !== isRtl;
      const right = (asked ? roomRight : roomLeft) >= fw || (roomRight >= roomLeft) === asked ? asked : !asked;
      left = right ? a.right + offset : a.left - offset - fw;
      maxHeight = Math.max(64, bounds.bottom - bounds.top - padding * 2);
      needsScroll = fh > maxHeight;
      // On a phone it fits on neither side: it goes under the anchor, so as not to cover it
      const covers = Math.max(roomRight, roomLeft) < fw;
      const lowest = bounds.bottom - padding - Math.min(fh, maxHeight);
      top = Math.max(bounds.top + padding, Math.min(lowest, covers ? a.bottom : a.top));
      placed = right !== isRtl ? 'end' : 'start';
      origin = `top ${right ? 'left' : 'right'}`;
    } else {
      const fit = fitVertically({
        anchorTop: a.top,
        anchorBottom: a.bottom,
        surfaceHeight: fh,
        viewportTop: bounds.top,
        viewportBottom: bounds.bottom,
        preferAbove: placement.startsWith('top'),
        offset,
        padding,
      });
      ({ top, maxHeight, needsScroll } = fit);
      const isCentered = !placement.includes('-');
      const alignRight = !isCentered && placement.endsWith('end') !== isRtl;
      left = isCentered ? a.left + (a.width - fw) / 2 : alignRight ? a.right - fw : a.left;
      // Effective placement after vertical collision flip (logical start/end preserved; RTL resolves the physical origin).
      const above = placement.startsWith('top') !== fit.flipped;
      const side = isCentered ? '' : placement.slice(placement.indexOf('-'));
      placed = `${above ? 'top' : 'bottom'}${side}`;
      origin = `${above ? 'bottom' : 'top'} ${isCentered ? 'center' : alignRight ? 'right' : 'left'}`;
    }
    left = Math.max(bounds.left + padding, Math.min(bounds.right - fw - padding, left));

    if (strategy === 'resize') {
      if (needsScroll) {
        floating.style.maxHeight = `${maxHeight / zoom}px`;
        floating.style.overflowY = 'auto';
        // Removing max-height briefly to measure can clamp scrollTop to 0; restore it across repositioning.
        if (prevScrollTop > 0) {
          floating.scrollTop = Math.min(prevScrollTop, Math.max(0, floating.scrollHeight - floating.clientHeight));
        }
      } else {
        floating.style.removeProperty('max-height');
        floating.style.removeProperty('overflow-y');
      }
    }

    floating.style.top = `${Math.round(top) / zoom}px`;
    floating.style.left = `${Math.round(left) / zoom}px`;
    floating.style.transformOrigin = origin;
    floating.setAttribute(dataAttr('placed', options.prefix), placed);
  };

  // Ignore internal scrolling inside the floating surface itself (avoids thrashing while touch-scrolling listboxes)
  const onScroll = (e: Event) => {
    const t = e.target as Node | null;
    if (t && (t === floating || floating.contains(t))) return;
    update();
  };

  const vv = window.visualViewport;
  const toggleListeners = (on: boolean) => {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    window[fn]('scroll', onScroll, on ? { passive: true, capture: true } : true);
    window[fn]('resize', update, on ? { passive: true } : undefined);
    vv?.[fn]('resize', update);
    vv?.[fn]('scroll', update);
  };

  update();
  toggleListeners(true);

  // Its place and its height stay: what is leaving must not move or grow, and the next time they are worked out again
  const dispose = (() => toggleListeners(false)) as AnchorHandle;
  dispose.update = update;
  return dispose;
}
