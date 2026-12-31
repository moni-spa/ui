/**
 * happy-dom has no `attachInternals()`. This stand-in keeps what an element tells its form, so a test can
 * read it: the fields it sends, what is wrong with it and its custom states. Browsers are checked for
 * real in `scripts/qa-browsers.ts`.
 */
import type { Window } from 'happy-dom';

export interface FakeInternals {
  value: string | FormData | null;
  state: string | null;
  flags: ValidityStateFlags;
  message: string;
  states: Set<string>;
}

const internals = new WeakMap<object, FakeInternals>();

export function installElementInternals(win: Window): void {
  Object.defineProperty(win.HTMLElement.prototype, 'attachInternals', {
    configurable: true,
    value(this: HTMLElement) {
      const own: FakeInternals = { value: null, state: null, flags: {}, message: '', states: new Set() };
      internals.set(this, own);
      const isValid = () => !Object.values(own.flags).some(Boolean);
      const host = this;
      return {
        states: own.states,
        get form() {
          return host.closest('form');
        },
        get labels() {
          return host.id ? document.querySelectorAll(`label[for="${host.id}"]`) : [];
        },
        get willValidate() {
          return !host.hasAttribute('disabled');
        },
        get validity() {
          return { ...own.flags, valid: isValid() };
        },
        get validationMessage() {
          return own.message;
        },
        setFormValue(value: string | FormData | null, state?: string) {
          own.value = value;
          own.state = state ?? null;
        },
        setValidity(flags: ValidityStateFlags, message = '') {
          own.flags = flags;
          own.message = message;
        },
        checkValidity: isValid,
        reportValidity: isValid,
      };
    },
  });
}

/** What the element has told its form. */
export function internalsOf(el: Element): FakeInternals {
  return internals.get(el)!;
}

/** Fields the browser would send for this element. */
export function sentBy(el: Element): string {
  const { value } = internalsOf(el);
  const name = el.getAttribute('name');
  if (el.hasAttribute('disabled') || value === null) return '';
  if (typeof value === 'string') return name ? `${name}=${value}` : '';
  return Array.from(value.entries(), ([key, text]) => `${key}=${String(text)}`).join('&');
}
