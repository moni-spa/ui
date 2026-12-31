import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { scrollerOf } from '../scroller.ts';
import { claim, release } from './claim.ts';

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
}

/**
 * Makes an `.mn-app-bar` follow the scroll of the page, or of the box that holds the content. The one that shrinks can
 * have a second title in its first row, which shows once the big one has gone.
 */
export function enhanceAppBar(bar: HTMLElement, options: AppBarOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(bar, 'app-bar')) return () => {};
  const { scrollBehavior: behavior, threshold } = readOptions(bar, options, { scrollBehavior: 'elevate', threshold: 8 }, prefix);
  // The styles read it from here, also when it comes as an option
  bar.setAttribute(dataAttr('scroll-behavior', prefix), behavior);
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
  return () => {
    scrollTarget.removeEventListener('scroll', onScroll);
    restoreAnchor?.();
    bar.removeAttribute(scrolledAttr);
    bar.removeAttribute(hiddenAttr);
    bar.removeAttribute(compressedAttr);
    bar.style.removeProperty('animation-name');
    release(bar, 'app-bar');
  };
}
