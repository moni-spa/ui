import { cls, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { beProgressBar } from './progress-value.ts';

/**
 * Readies an `.mn-loading-indicator`: puts the shape inside and tells screen readers that something is loading. The
 * stylesheet moves it, so one written with its shape inside also works without this.
 */
export function enhanceLoadingIndicator(el: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(el, 'loading')) return () => {};
  beProgressBar(el, getLabels().loading);
  let made: HTMLElement | null = null;
  if (!el.querySelector(sel('loading-indicator-shape', prefix))) {
    made = document.createElement('span');
    made.className = cls('loading-indicator-shape', prefix);
    el.append(made);
  }
  return () => {
    made?.remove();
    release(el, 'loading');
  };
}
