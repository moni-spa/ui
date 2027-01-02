import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { scrollerOf } from '../scroller.ts';
import { claim, release } from './claim.ts';
import { attachOverflow, type OverflowHandle } from './overflow.ts';

export interface AppBarOptions extends EnhanceOptions {
  /**
   * What it does as the page is scrolled: it takes a color (`elevate`, by default), it has none until then
   * (`transparent`), it leaves and comes back (`hide`), it shrinks into a small one (`compress`) or only its buttons
   * take a color (`float`).
   */
  scrollBehavior?: 'elevate' | 'transparent' | 'hide' | 'compress' | 'float';
  /** What is scrolled, or its id. By default, the box around the bar that scrolls, or the page. */
  scrollTarget?: HTMLElement | Window | string;
  /** Pixels until it counts as scrolled. By default, 8. */
  threshold?: number;
  /** Collapses trailing action buttons that do not fit into an automatic overflow menu (as in Compose `AppBarRow`). */
  overflow?: boolean;
  /** Accessible label for the overflow trigger button. By default, `"More"`. */
  overflowLabel?: string;
}

/**
 * Makes an `.mn-app-bar` follow the scroll of the page, or of the box that holds the content, and optionally
 * collapses overflowing trailing actions into a menu when `data-<prefix>-overflow` is set.
 */
export function enhanceAppBar(bar: HTMLElement, options: AppBarOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(bar, 'app-bar')) return () => {};
  const scrollAttr = dataAttr('scroll-behavior', prefix);
  const { scrollBehavior, threshold, overflow, overflowLabel } = readOptions(
    bar,
    options,
    { scrollBehavior: String, threshold: 8, overflow: false, overflowLabel: String },
    prefix,
  );
  const wantsScroll =
    options.scrollBehavior !== undefined ||
    options.scrollTarget !== undefined ||
    bar.hasAttribute(scrollAttr) ||
    !overflow;
  const behavior = (scrollBehavior as AppBarOptions['scrollBehavior']) ?? 'elevate';

  const stops: Array<() => void> = [];

  if (wantsScroll) {
    // The styles read it from here, also when it comes as an option
    bar.setAttribute(scrollAttr, behavior);
    const { target: scrollTarget, top } = scrollerOf(bar, options.scrollTarget, prefix);
    const scrolledAttr = dataAttr('scrolled', prefix);
    const hiddenAttr = dataAttr('hidden', prefix);
    const compressedAttr = dataAttr('compressed', prefix);

    let lastY = top();

    const onScroll = () => {
      const y = top();
      const delta = y - lastY;
      lastY = y;
      const isScrolled = y > threshold;
      bar.toggleAttribute(scrolledAttr, isScrolled);
      if (behavior === 'hide') {
        if (y > 64 && delta > 4) bar.setAttribute(hiddenAttr, '');
        else if (delta < -4 || y <= threshold) bar.removeAttribute(hiddenAttr);
      } else if (behavior === 'compress') {
        bar.toggleAttribute(compressedAttr, y > 40);
      }
    };

    // Compress animates the sticky bar's own in-flow height; browser scroll anchoring would absorb the
    // height delta into scrollTop/scrollY and push the position back across the 40px threshold, causing
    // an expand/collapse flicker loop. Disable anchoring on the inner scroller or the root scroller.
    let restoreAnchor: (() => void) | null = null;
    if (behavior === 'compress') {
      // The stylesheet ties its color to the scroll of the page, for when there is no script
      bar.style.animationName = 'none';
      const anchorEls =
        scrollTarget === window
          ? [document.documentElement, document.body].filter((el): el is HTMLElement => Boolean(el))
          : [scrollTarget as HTMLElement];
      const prevAnchors = anchorEls.map((el) => el.style.overflowAnchor);
      for (const el of anchorEls) el.style.overflowAnchor = 'none';
      restoreAnchor = () => {
        anchorEls.forEach((el, i) => {
          el.style.overflowAnchor = prevAnchors[i] ?? '';
        });
      };
    }

    onScroll();
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });
    stops.push(() => {
      scrollTarget.removeEventListener('scroll', onScroll);
      restoreAnchor?.();
      bar.removeAttribute(scrolledAttr);
      bar.removeAttribute(hiddenAttr);
      bar.removeAttribute(compressedAttr);
      bar.style.removeProperty('animation-name');
    });
  }

  let overflowCtrl: OverflowHandle | null = null;
  if (overflow) {
    const row = bar.querySelector<HTMLElement>(sel('app-bar-top-row', prefix)) ?? bar;
    const titleSel = `:is(${sel('app-bar-title', prefix)}, ${sel('app-bar-titles', prefix)}, ${sel('search-bar', prefix)})`;
    const btnSel = sel('button', prefix);
    const trailingActions = () => {
      const children = Array.from(row.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
      const titleIdx = children.findIndex((el) => el.matches(titleSel));
      const slice = titleIdx >= 0 ? children.slice(titleIdx + 1) : children;
      return slice.filter((el) => el.matches(btnSel));
    };
    overflowCtrl = attachOverflow(row, {
      items: trailingActions,
      reserve: () => {
        const children = Array.from(row.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
        const actions = new Set(trailingActions());
        const gap = Number.parseFloat(getComputedStyle(row).columnGap || getComputedStyle(row).gap) || 0;
        let reserved = 0;
        for (const el of children) {
          if (actions.has(el) || el === overflowCtrl?.trigger || el === overflowCtrl?.menu || el.hidden) continue;
          // Reserve leading controls and at least a readable minimum (120px) for the title
          const w = el.matches(titleSel) ? Math.min(el.offsetWidth || 120, 140) : el.offsetWidth;
          reserved += w + gap;
        }
        return reserved;
      },
      label: overflowLabel,
      prefix,
    });
    stops.push(overflowCtrl.dispose);
  }

  return () => {
    for (const stop of stops) stop();
    release(bar, 'app-bar');
  };
}
