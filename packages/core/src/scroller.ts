/** What is scrolled under a bar, and how far down it is. */
import { dataAttr } from './prefix.ts';

export interface Scroller {
  target: HTMLElement | Window;
  /** Pixels from the top. The bounce at the ends does not count. */
  top: () => number;
}

/** What the page says, with an element or its id. If it says nothing, the closest box around it that scrolls, or the page. */
export function scrollerOf(el: HTMLElement, given: HTMLElement | Window | string | undefined, prefix: string): Scroller {
  const id = typeof given === 'string' ? given : el.getAttribute(dataAttr('scroll-target', prefix));
  let target = typeof given === 'object' ? given : id && document.getElementById(id);
  if (!target) {
    let box = el.parentElement;
    while (box && box !== document.body && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    target = box && box !== document.body ? box : window;
  }
  const isPage = target === window;
  const inner = isPage ? document.documentElement : (target as HTMLElement);
  return {
    target,
    top: () => {
      const room = inner.scrollHeight - (isPage ? window.innerHeight : inner.clientHeight);
      const y = Math.max(0, isPage ? window.scrollY : inner.scrollTop);
      return room > 0 ? Math.min(room, y) : y;
    },
  };
}
