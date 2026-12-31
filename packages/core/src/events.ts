/** How a component tells the page what happens in it: an event, and the option of the same name, with the same detail. */

/** Detail of the `openchange` event of what opens and closes. */
export interface OpenDetail {
  open: boolean;
}

/** What the user does with it: `input`, `change`, `select`… */
export function emitValue<Detail>(el: HTMLElement, type: string, detail: Detail, handler?: (detail: Detail) => void): void {
  handler?.(detail);
  el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));
}

/**
 * What is about to happen. It says whether the page lets it: a `false` from the option, or a canceled event, stops it.
 */
export function askFirst<Detail>(el: HTMLElement, type: string, detail: Detail, handler?: (detail: Detail) => boolean | void): boolean {
  return handler?.(detail) !== false && el.dispatchEvent(new CustomEvent(type, { bubbles: true, cancelable: true, detail }));
}

/** How it is now: open, or at another size. It does not bubble, or one inside another would speak for both. */
export function emitState<Detail>(el: HTMLElement, type: string, detail: Detail, handler?: (detail: Detail) => void): void {
  handler?.(detail);
  el.dispatchEvent(new CustomEvent(type, { detail }));
}
