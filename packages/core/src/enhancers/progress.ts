import { cls, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { flatProgress } from './progress-flat.ts';
import { wavyLine } from './progress-line.ts';
import { wavyRing } from './progress-ring.ts';

/**
 * Makes a progress indicator follow its value, whichever its class: `.mn-progress`, `-wavy`, `-circular` or
 * `-circular-wavy`. The value is `data-mn-value`, from 0 to `data-mn-max` or to 100 without it, and changing the
 * attribute is all it takes. Without a value, or with `data-mn-indeterminate`, the wait has no known end. It draws
 * what is not inside, tells screen readers, and writes the percentage with `data-mn-show-value`. The flat line can
 * also show what is ready beyond its value, with `data-mn-buffered`.
 */
export function enhanceProgress(el: HTMLElement, options: EnhanceOptions = {}): () => void {
  const is = (name: string) => el.classList.contains(cls(name, options.prefix ?? getPrefix()));
  if (is('progress-circular-wavy')) return wavyRing(el, options);
  return is('progress-wavy') ? wavyLine(el, options) : flatProgress(el, options);
}
