import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { beProgressBar } from './progress-value.ts';

export interface LoadingIndicatorOptions extends EnhanceOptions {
  /** Determinate progress (`0` to `max`). Omit or pass `null` for indeterminate morphing. */
  value?: number | null;
  /** Value at which the determinate morph completes. By default, `100`. */
  max?: number;
}

export type LoadingIndicatorHandle = (() => void) & {
  getValue: () => number | null;
  setValue: (value: number | null) => void;
};

/**
 * Readies an `.mn-loading-indicator`: puts the shape inside, tells screen readers that something is loading,
 * and drives the determinate Circle -> SoftBurst morph when `data-<prefix>-value` (or `options.value`) is set.
 */
export function enhanceLoadingIndicator(el: HTMLElement, options: LoadingIndicatorOptions = {}): LoadingIndicatorHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(el, 'loading')) {
    return Object.assign(() => {}, { getValue: () => null, setValue: () => {} });
  }
  const valueAttr = dataAttr('value', prefix);
  const maxAttr = dataAttr('max', prefix);
  beProgressBar(el, getLabels().loading);
  let made: HTMLElement | null = null;
  if (!el.querySelector(sel('loading-indicator-shape', prefix))) {
    made = document.createElement('span');
    made.className = cls('loading-indicator-shape', prefix);
    el.append(made);
  }

  const readMax = () => {
    const raw = el.getAttribute(maxAttr);
    const parsed = raw !== null ? Number.parseFloat(raw) : (options.max ?? 100);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 100;
  };

  let current: number | null = null;
  const sync = () => {
    const raw = el.getAttribute(valueAttr);
    const parsed = raw !== null && raw.trim() !== '' ? Number.parseFloat(raw) : null;
    const max = readMax();
    if (parsed !== null && Number.isFinite(parsed)) {
      const clamped = Math.max(0, Math.min(max, parsed));
      current = clamped;
      el.style.setProperty('--_value', String(clamped / max));
      el.setAttribute('aria-valuemin', '0');
      el.setAttribute('aria-valuemax', String(max));
      el.setAttribute('aria-valuenow', String(clamped));
    } else {
      current = null;
      el.style.removeProperty('--_value');
      el.removeAttribute('aria-valuemin');
      el.removeAttribute('aria-valuemax');
      el.removeAttribute('aria-valuenow');
    }
  };

  if (options.max !== undefined) el.setAttribute(maxAttr, String(options.max));
  if (options.value !== undefined) {
    if (options.value === null) el.removeAttribute(valueAttr);
    else el.setAttribute(valueAttr, String(options.value));
  }
  sync();

  const observer = new MutationObserver(sync);
  observer.observe(el, { attributes: true, attributeFilter: [valueAttr, maxAttr] });

  const dispose = () => {
    observer.disconnect();
    made?.remove();
    el.style.removeProperty('--_value');
    release(el, 'loading');
  };

  return Object.assign(dispose, {
    getValue: () => current,
    setValue: (value: number | null) => {
      if (value === null || !Number.isFinite(value)) el.removeAttribute(valueAttr);
      else el.setAttribute(valueAttr, String(value));
      sync();
    },
  });
}
