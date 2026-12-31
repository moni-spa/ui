/** Row that slides sideways, with an arrow at each end while there is more to see. */
import { isRtl, prefersReducedMotion } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { ICON_NEXT, ICON_PREV, svgIcon } from '../icons/svg.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';

export interface SlideGroupOptions extends EnhanceOptions {
  /** Part of what is in view that each arrow slides. By default, 0.75. */
  stepRatio?: number;
  /** What a screen reader says of each arrow. */
  prevLabel?: string;
  nextLabel?: string;
}

/**
 * Puts the arrows in a `.mn-slide-group`, around its `.mn-slide-group-track`. The page can bring its own buttons:
 * `.mn-slide-group-nav` with `data-mn-dir="prev"` or `"next"`.
 */
export function enhanceSlideGroup(container: HTMLElement, options: SlideGroupOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  const track = container.querySelector<HTMLElement>(sel('slide-group-track', prefix));
  if (!track || !claim(container, 'slide-group')) return () => {};
  const { previous, next: following } = getLabels();
  const { stepRatio, prevLabel, nextLabel } = readOptions(
    container,
    options,
    { stepRatio: 0.75, prevLabel: previous, nextLabel: following },
    prefix,
  );
  const dirAttr = dataAttr('dir', prefix);
  const added: HTMLElement[] = [];

  const arrow = (dir: 'prev' | 'next', label: string): HTMLButtonElement => {
    const own = container.querySelector<HTMLButtonElement>(`${sel('slide-group-nav', prefix)}[${dirAttr}="${dir}"]`);
    if (own) return own;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = ['button', 'icon-button', 'slide-group-nav'].map((name) => cls(name, prefix)).join(' ');
    button.setAttribute(dataAttr('variant', prefix), 'standard');
    button.setAttribute(dataAttr('size', prefix), 'xs');
    button.setAttribute(dirAttr, dir);
    button.setAttribute('aria-label', label);
    button.appendChild(svgIcon(dir === 'prev' ? ICON_PREV : ICON_NEXT, true));
    if (dir === 'prev') container.prepend(button);
    else container.append(button);
    added.push(button);
    return button;
  };
  const prev = arrow('prev', prevLabel);
  const next = arrow('next', nextLabel);

  /** Off, but it keeps the focus of who has just got to the end with it. */
  const setOff = (button: HTMLElement, off: boolean) => {
    if (off) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
  };
  const sync = () => {
    const room = track.scrollWidth - track.clientWidth;
    const at = Math.abs(track.scrollLeft);
    prev.hidden = next.hidden = room <= 2;
    setOff(prev, at <= 2);
    setOff(next, at >= room - 2);
  };

  const slide = (dir: -1 | 1) => {
    const by = Math.max(120, Math.round((track.clientWidth || 300) * stepRatio));
    track.scrollBy({ left: by * dir * (isRtl(track) ? -1 : 1), behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  };
  const onPrev = () => slide(-1);
  const onNext = () => slide(1);
  prev.addEventListener('click', onPrev);
  next.addEventListener('click', onNext);
  track.addEventListener('scroll', sync, { passive: true });

  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync);
  ro?.observe(track);
  const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync);
  mo?.observe(track, { childList: true });
  sync();

  return () => {
    prev.removeEventListener('click', onPrev);
    next.removeEventListener('click', onNext);
    track.removeEventListener('scroll', sync);
    ro?.disconnect();
    mo?.disconnect();
    for (const button of added) button.remove();
    release(container, 'slide-group');
  };
}
