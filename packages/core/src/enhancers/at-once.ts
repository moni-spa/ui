import { dataAttr } from '../prefix.ts';

/** Paints the first look of an element at once, without going from the one it had before: only what changes later moves. */
export function paintAtOnce(el: HTMLElement, prefix: string): void {
  const attr = dataAttr('no-animate', prefix);
  const move = () => el.removeAttribute(attr);
  el.setAttribute(attr, '');
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(move));
  else move();
}
