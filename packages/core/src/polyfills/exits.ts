/**
 * What closes goes away with its movement also in Firefox and Safari. They take it off the screen at once, because
 * they do not know `overlay` in a transition: here, it stays where it was until its transitions end.
 */
import { whenGone } from '../overlays/gone.ts';
import { shared } from '../shared.ts';

/** What it loses when it closes. */
const KEPT = ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'pointer-events'] as const;
/** With one of these, an element places what it has inside, also what is `fixed`, and may cut it. */
const BOXING = ['transform', 'translate', 'scale', 'rotate', 'perspective', 'filter', 'backdrop-filter', 'clip-path'] as const;

const leaving = new WeakMap<Element, () => void>();

/** Whether, out of the top layer, it would jump to another place. */
function isBoxed(el: Element): boolean {
  for (let up = el.parentElement; up; up = up.parentElement) {
    const looks = getComputedStyle(up);
    if (BOXING.some((name) => !['none', ''].includes(looks.getPropertyValue(name)))) return true;
    if (/size|layout|paint|strict|content|transform|filter|perspective/.test(`${looks.containerType} ${looks.contain} ${looks.willChange}`)) return true;
  }
  return false;
}

/** The backdrop goes with the top layer: one of the same color, if it has any, fades out in its place. */
function fadeBackdrop(el: Element): void {
  const { backgroundColor, opacity, transitionDuration } = getComputedStyle(el, '::backdrop');
  if (/^(|transparent|rgba\(0, 0, 0, 0\))$/.test(backgroundColor)) return;
  const shade = document.createElement('div');
  shade.style.cssText = `position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; background: ${backgroundColor}`;
  el.before(shade);
  const fade = shade.animate({ opacity: [opacity, '0'] }, { duration: parseFloat(transitionDuration) * 1000 || 0, fill: 'forwards' });
  // It can take longer than what it was behind of
  fade.onfinish = () => shade.remove();
}

const onBeforeToggle = (e: Event) => {
  const el = e.target as HTMLElement;
  leaving.get(el)?.();
  if ((e as ToggleEvent).newState !== 'closed') return;
  const looks = getComputedStyle(el);
  const isOnTop = el.matches(':modal') || el.matches(':popover-open');
  if (!looks.transitionProperty.includes('overlay') || (isOnTop && isBoxed(el))) return;

  const { style } = el;
  const isBare = !el.hasAttribute('style');
  const before = KEPT.map((name) => [name, style.getPropertyValue(name), style.getPropertyPriority(name)] as const);
  const now = KEPT.map((name) => looks.getPropertyValue(name));
  now[6] = '2147483647';
  now[7] = 'none';
  KEPT.forEach((name, i) => style.setProperty(name, now[i]!, 'important'));
  if (isOnTop) fadeBackdrop(el);

  const stop = () => {
    if (!leaving.delete(el)) return;
    for (const [name, value, priority] of before) style.setProperty(name, value, priority);
    // Safari only writes the attribute when somebody reads it, and before that there is nothing to remove
    if (isBare && !el.getAttribute('style')) el.removeAttribute('style');
  };
  leaving.set(el, stop);
  // It has not closed yet
  setTimeout(() => whenGone(el, () => leaving.get(el) === stop && stop()));
};

export const installExits = shared('exits', () => {
  if (typeof CSS === 'undefined' || !CSS.supports || CSS.supports('overlay', 'auto')) return () => {};
  document.addEventListener('beforetoggle', onBeforeToggle, true);
  return () => document.removeEventListener('beforetoggle', onBeforeToggle, true);
});
