/** What every progress indicator does with its value: reads it, writes the percentage and tells screen readers. */
import { clamp } from '../advanced/math.ts';
import { svgEl } from '../advanced/wave.ts';
import { localeOf } from '../locale.ts';
import { observeReducedMotion } from '../observers/index.ts';
import { cls, cssVar, dataAttr } from '../prefix.ts';

export interface ProgressState {
  /** From 0 to 1. */
  ratio: number;
  /** What is ready beyond the value, like the part of a video already downloaded. From 0 to 1. */
  buffered: number;
  /** The wait has no known end. */
  endless: boolean;
  /** 8 px instead of 4. */
  thick: boolean;
}

/**
 * Tells screen readers that it is a progress indicator, with this name if the page gave it none. In a button without a
 * name of its own it is only a picture: the button already says what it does.
 */
export function beProgressBar(el: HTMLElement, name?: string): void {
  const named = el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby');
  if (!named && el.parentElement?.closest('button, [role="button"]')) {
    el.setAttribute('aria-hidden', 'true');
    return;
  }
  if (!el.hasAttribute('role')) el.setAttribute('role', 'progressbar');
  if (!named && name) el.setAttribute('aria-label', name);
}

/**
 * Runs `draw` now and each time the page changes something. The value is `data-mn-value`, or else the `aria-valuenow`
 * of the page; without any, the wait has no known end. `painted` when the page paints it with `--mn-progress-value`.
 */
export function followProgress(el: HTMLElement, prefix: string, draw: (state: ProgressState) => void, painted = false): () => void {
  const [valueAttr, maxAttr, bufferedAttr, endlessAttr, thickAttr, showAttr] = ['value', 'max', 'buffered', 'indeterminate', 'thick', 'show-value'].map(
    (name) => dataAttr(name, prefix),
  ) as [string, string, string, string, string, string];
  let label: HTMLElement | null = null;
  /** The `aria-valuenow` that the page wrote, and the last one written here. */
  let own: string | null = null;
  let wrote: string | null = null;
  /** Without a value it is this who says that the wait has no known end. */
  let marked = false;
  beProgressBar(el);

  const sync = () => {
    const max = el.getAttribute(maxAttr) ?? el.getAttribute('aria-valuemax') ?? '100';
    const part = (value: unknown, of: unknown) => clamp(Number(value) / Number(of) || 0, 0, 1);
    const said = el.getAttribute('aria-valuenow');
    let value = el.getAttribute(valueAttr);
    if (value !== null) own = null;
    else if (said !== wrote) own = said;
    value ??= own;
    const ratio = painted ? part(el.style.getPropertyValue(cssVar('progress-value', prefix)), 1) : part(value, max);
    if (painted) value ??= String(Math.round(ratio * Number(max)));

    const asked = el.hasAttribute(endlessAttr) && !marked;
    const endless = asked || value === null;
    marked = endless && !asked;
    el.toggleAttribute(endlessAttr, endless);
    wrote = endless ? null : value;
    if (wrote === null) el.removeAttribute('aria-valuenow');
    else if (wrote !== said) el.setAttribute('aria-valuenow', wrote);
    if (max !== (el.getAttribute('aria-valuemax') ?? '100')) el.setAttribute('aria-valuemax', max);

    if (el.hasAttribute(showAttr)) {
      if (!label) {
        label = el.querySelector<HTMLElement>(`:scope > .${cls('progress-value', prefix)}`) ?? document.createElement('span');
        label.className = cls('progress-value', prefix);
        label.setAttribute('aria-hidden', 'true');
        el.append(label);
      }
      label.hidden = endless;
      label.textContent = new Intl.NumberFormat(localeOf(el), { style: 'percent' }).format(ratio);
    } else {
      label?.remove();
      label = null;
    }
    draw({ ratio, buffered: part(el.getAttribute(bufferedAttr), max), endless, thick: el.hasAttribute(thickAttr) });
    observer?.takeRecords();
  };
  const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync);
  sync();
  observer?.observe(el, {
    attributes: true,
    attributeFilter: [valueAttr, maxAttr, bufferedAttr, endlessAttr, thickAttr, showAttr, 'aria-valuenow', 'aria-valuemax', ...(painted ? ['style'] : [])],
  });
  return () => {
    observer?.disconnect();
    label?.remove();
    if (marked) el.removeAttribute(endlessAttr);
  };
}

/** Puts the picture of a ring in its place, behind what the page may have inside, like an icon. */
export function ringOf(el: HTMLElement, prefix: string, ...parts: Element[]): Element {
  const ring = svgEl('svg', { class: cls('progress-ring', prefix), 'aria-hidden': 'true' });
  ring.append(...parts);
  el.prepend(ring);
  return ring;
}

/** Takes the drawing to a new value little by little, as the flat ones do with a transition. */
export function createGlide(): (to: number, seconds: number, atOnce: boolean) => number {
  let shown: number | null = null;
  return (to, seconds, atOnce) => {
    shown = shown === null || atOnce || Math.abs(to - shown) < 0.002 ? to : shown + (to - shown) * (1 - Math.exp(-seconds * 12));
    return shown;
  };
}

/** Runs `frame` on every frame while it asks for another one and the element can be seen. */
export function animate(el: HTMLElement, frame: (now: number) => boolean): { wake: () => void; stop: () => void } {
  let id = 0;
  let visible = true;
  const run = (now: number) => {
    if (frame(now) && visible) id = requestAnimationFrame(run);
  };
  const wake = () => {
    cancelAnimationFrame(id);
    id = requestAnimationFrame(run);
  };
  const seen =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) wake();
          else cancelAnimationFrame(id);
        });
  seen?.observe(el);
  const sized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(wake);
  sized?.observe(el);
  const stopMotion = observeReducedMotion(wake);
  wake();
  return {
    wake,
    stop: () => {
      stopMotion();
      cancelAnimationFrame(id);
      seen?.disconnect();
      sized?.disconnect();
    },
  };
}
