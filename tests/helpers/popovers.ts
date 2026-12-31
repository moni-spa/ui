import type { Window } from 'happy-dom';

/** happy-dom knows no popovers. These open and close, and their `toggle` arrives a moment later, as in browsers. */
export function installPopovers(win: Window): void {
  const shown = new WeakSet<object>();
  const change = (el: HTMLElement, now: boolean) => {
    if (shown.has(el) === now) throw new win.DOMException('Already so', 'InvalidStateError');
    const fire = (type: string) =>
      el.dispatchEvent(
        Object.assign(new win.Event(type) as unknown as Event, { oldState: now ? 'closed' : 'open', newState: now ? 'open' : 'closed' }),
      );
    fire('beforetoggle');
    if (now) shown.add(el);
    else shown.delete(el);
    setTimeout(() => fire('toggle'));
  };
  const proto = win.HTMLElement.prototype as unknown as HTMLElement;
  const matches = proto.matches;
  Object.assign(proto, {
    showPopover(this: HTMLElement) {
      change(this, true);
    },
    hidePopover(this: HTMLElement) {
      change(this, false);
    },
    matches(this: HTMLElement, selector: string) {
      return selector === ':popover-open' ? shown.has(this) : matches.call(this, selector);
    },
  });
  // A button opens the one it names
  win.document.addEventListener('click', (e) => {
    const button = (e.target as unknown as Element).closest<HTMLButtonElement>('button[popovertarget]');
    const popup = button && !button.disabled && document.getElementById(button.getAttribute('popovertarget')!);
    if (popup) change(popup, !shown.has(popup));
  });
}
