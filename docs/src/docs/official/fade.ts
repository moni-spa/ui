/**
 * Puts a scene in another state without a jump: a picture of how it was stays on top for a moment and
 * fades away. What has not changed looks the same all the time.
 */
const MS = 340;
const pictures = new WeakMap<HTMLElement, HTMLElement>();

const calm = () => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-mn-reduced-motion');
const seen = (el: HTMLElement) => {
  const box = el.getBoundingClientRect();
  return box.height > 0 && box.bottom > 0 && box.top < innerHeight;
};
const all = (root: HTMLElement) => [root, ...root.querySelectorAll<HTMLElement>('*')];
const moving = (root: HTMLElement) => (typeof root.getAnimations === 'function' ? root.getAnimations({ subtree: true }) : []);
const endless = (motion: Animation) => motion.effect?.getComputedTiming().endTime === Infinity;
/** Which animation of the scene it is, the same in the scene and in its picture. */
const nameOf = (motion: Animation, list: readonly Element[]) => {
  const effect = motion.effect as KeyframeEffect | null;
  return `${effect?.target ? list.indexOf(effect.target) : -1} ${effect?.pseudoElement ?? ''} ${(motion as CSSAnimation).animationName ?? ''}`;
};
/** Everything that moves and has an end, at its end. */
const finish = (motions: readonly Animation[]) => {
  for (const motion of motions) if (motion.timeline === document.timeline && !endless(motion) && motion.playState !== 'finished') motion.finish();
};

/** Copy of the scene as it looks now, over it. Nobody can use it. */
function picture(stage: HTMLElement): HTMLElement {
  const copy = stage.cloneNode(true) as HTMLElement;
  const [from, to] = [all(stage), all(copy)];
  copy.classList.add('of-ghost');
  copy.inert = true;
  copy.setAttribute('aria-hidden', 'true');
  copy.removeAttribute('aria-busy');
  Object.assign(copy.style, { left: `${stage.offsetLeft}px`, top: `${stage.offsetTop}px`, inlineSize: `${stage.offsetWidth}px`, blockSize: `${stage.offsetHeight}px` });
  const slid = from.flatMap((el, i) => (el.scrollTop || el.scrollLeft ? [[to[i]!, el.scrollTop, el.scrollLeft] as const] : []));
  from.forEach((el, i) => {
    const twin = to[i]!;
    // Two groups of radios with one name would be a single group
    if (el instanceof HTMLInputElement) {
      twin.removeAttribute('name');
      (twin as HTMLInputElement).indeterminate = el.indeterminate;
    }
    if (el instanceof HTMLImageElement) (twin as HTMLImageElement).decoding = 'sync';
  });
  const times = new Map(moving(stage).filter(endless).map((motion) => [nameOf(motion, from), motion.currentTime]));
  for (const dot of copy.querySelectorAll('.of-touch')) dot.remove();
  stage.after(copy);
  for (const [el, top, left] of slid) el.scrollTo({ top, left, behavior: 'instant' });
  // Nothing comes in again in the copy, and what goes round goes on from the same point
  for (const motion of moving(copy)) if (endless(motion)) motion.currentTime = times.get(nameOf(motion, to)) ?? motion.currentTime;
  finish(moving(copy));
  return copy;
}

/** Takes the picture away at once. */
export function unveil(stage: HTMLElement): void {
  pictures.get(stage)?.remove();
  pictures.delete(stage);
}

/** Makes `change` in `stage` behind a picture of how it was, which then fades away. */
export function fade(stage: HTMLElement, change: () => void): void {
  unveil(stage);
  if (calm() || document.hidden || !stage.isConnected || !seen(stage) || typeof stage.animate !== 'function') return change();
  const copy = picture(stage);
  pictures.set(stage, copy);
  const before = new Set(moving(stage));
  // The menus of the browser's top layer are over the picture: they leave on their own
  const settle = () => finish(moving(stage).filter((motion) => !before.has(motion) && !((motion.effect as KeyframeEffect | null)?.target?.closest('[popover]') ?? false)));
  change();
  settle();
  // Some components finish their change a frame later
  requestAnimationFrame(() => {
    settle();
    requestAnimationFrame(() => {
      if (pictures.get(stage) !== copy) return;
      settle();
      const motion = copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MS, easing: 'linear', fill: 'forwards' });
      motion.onfinish = () => pictures.get(stage) === copy && unveil(stage);
    });
  });
}
