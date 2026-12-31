/** One box for each character of a code that arrives by message or email, or of a PIN. */
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { bindFormValue, muteInnerEvents, type ValueHandle } from '../forms/value.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix } from '../prefix.ts';
import { clamp } from './math.ts';
import { bindEvents, inertHandle } from './picker-parts.ts';

/** Detail of the events of a code. */
export interface OtpInputDetail {
  value: string;
  /** Every box has its character. */
  complete: boolean;
}

export interface OtpInputOptions extends EnhanceOptions {
  /** How many characters, from 2 to 12. By default, 6. */
  length?: number;
  /** Only digits (by default), or letters too. */
  type?: 'numeric' | 'alphanumeric';
  /** Hides what is written, like a password. */
  mask?: boolean;
  /** What it starts with. */
  value?: string;
  /** Name in the form. */
  name?: string;
  /** The form is not sent until every box is full. */
  required?: boolean;
  /** A character has been written or deleted. */
  onInput?: (detail: OtpInputDetail) => void;
  /** The code is complete, or the user has left it with another value. */
  onChange?: (detail: OtpInputDetail) => void;
  /** Every box is full. */
  onComplete?: (detail: OtpInputDetail) => void;
}

/** Reads and sets the code. */
export type OtpInputHandle = ValueHandle<string> & {
  /** Puts the focus in the first empty box, or in the last one. */
  focus: () => void;
};

/**
 * Makes an `.mn-otp-input` work: one box for each character. It goes on to the next box by itself, takes a whole
 * code at once, pasted or suggested by the phone, and the arrows, Home, End and Backspace go through it. It fires
 * `input`, `change` and `complete` with an `OtpInputDetail`. Its name, for a screen reader, is the `aria-label` of the
 * element; `aria-disabled="true"` turns it off, and `data-mn-error` says that the code is not right.
 */
export function enhanceOtpInput(container: HTMLElement, options: OtpInputOptions = {}): OtpInputHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'otp-input')) return Object.assign(inertHandle(''), { focus: () => {} });
  const { type, mask, name, required, ...given } = readOptions(
    container,
    options,
    { length: 6, type: 'numeric', mask: false, value: '', name: String, required: false },
    prefix,
  );

  if (!container.hasAttribute('role')) container.setAttribute('role', 'group');
  const ownName = !container.matches('[aria-label], [aria-labelledby]');
  if (ownName) container.setAttribute('aria-label', getLabels().verificationCode);
  const named = (container.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent?.trim());
  const label = named.filter(Boolean).join(' ') || container.getAttribute('aria-label');

  const generated: HTMLInputElement[] = [];
  let inputs = Array.from(container.querySelectorAll<HTMLInputElement>('input'));
  if (inputs.length === 0) {
    const length = clamp(Math.floor(given.length), 2, 12);
    for (let i = 0; i < length; i++) generated.push(document.createElement('input'));
    container.append(...generated);
    inputs = generated;
  }
  inputs.forEach((input, i) => {
    input.classList.add(cls('otp-input-cell', prefix));
    input.type = mask ? 'password' : 'text';
    input.inputMode = type === 'numeric' ? 'numeric' : 'text';
    input.autocomplete = i === 0 ? 'one-time-code' : 'off';
    input.setAttribute('aria-label', `${label}, ${getLabels().position(i + 1, inputs.length)}`);
    if (required) input.required = true;
  });

  /** Turned off as a whole, its boxes are too, but for the ones that were off on their own. */
  const ownOff = new Set(inputs.filter((input) => input.disabled));
  const errorAttr = dataAttr('error', prefix);
  let wasWrong = false;
  const syncState = () => {
    const off = container.getAttribute('aria-disabled') === 'true';
    const isWrong = container.hasAttribute(errorAttr);
    for (const input of inputs) {
      input.disabled = off || ownOff.has(input);
      if (isWrong) input.setAttribute('aria-invalid', 'true');
      else if (wasWrong) input.removeAttribute('aria-invalid');
    }
    wasWrong = isWrong;
  };
  syncState();
  const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(syncState);
  observer?.observe(container, { attributes: true, attributeFilter: ['aria-disabled', errorAttr] });

  const allowed = type === 'alphanumeric' ? /[a-z0-9]/gi : /\d/g;
  const sanitize = (text: string) => (text.match(allowed) ?? []).slice(0, inputs.length).join('');
  const getValue = () => inputs.map((input) => input.value).join('');
  const detailOf = (value: string): OtpInputDetail => ({ value, complete: value.length === inputs.length });
  /** What the page knows: the last value it was told of, and the last one that was final. */
  let told = '';
  let settled = '';

  const sync = () => {
    for (const input of inputs) input.toggleAttribute(dataAttr('filled', prefix), input.value !== '');
    form.sync();
  };
  const settle = () => {
    if (told === settled) return;
    settled = told;
    emitValue(container, 'change', detailOf(settled), options.onChange);
  };
  /** The user has written something. */
  const report = () => {
    sync();
    const value = getValue();
    if (value === told) return;
    told = value;
    const detail = detailOf(value);
    emitValue(container, 'input', detail, options.onInput);
    if (!detail.complete) return;
    settle();
    emitValue(container, 'complete', detail, options.onComplete);
  };
  const setValue = (value: string) => {
    const chars = sanitize(value);
    inputs.forEach((input, i) => (input.value = chars[i] ?? ''));
    told = settled = getValue();
    sync();
  };

  const form = bindFormValue(container, () => [[name, getValue()]], () => setValue(given.value));
  setValue(given.value);

  const goTo = (index: number) => inputs[clamp(index, 0, inputs.length - 1)]!.focus();
  /** Several characters at once, pasted or filled in by the phone. A whole code starts at the first box. */
  const insert = (at: number, chars: string) => {
    const start = chars.length >= inputs.length ? 0 : at;
    [...chars].slice(0, inputs.length - start).forEach((char, i) => (inputs[start + i]!.value = char));
    report();
    goTo(start + chars.length);
  };

  const onInput = (e: Event) => {
    const input = e.target as HTMLInputElement;
    const at = inputs.indexOf(input);
    if (at === -1) return;
    // There is no `maxLength`: it would cut the whole code that a phone writes in the first box
    const chars = sanitize(input.value);
    const typed = (e as InputEvent).data;
    if (chars.length > 1 && typed?.length !== 1) return insert(at, chars);
    // One more key in a box that already had one takes its place
    input.value = chars.length > 1 ? sanitize(typed!) || chars[0]! : chars;
    report();
    if (input.value) goTo(at + 1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const input = e.target as HTMLInputElement;
    const at = inputs.indexOf(input);
    if (at === -1 || e.altKey || e.ctrlKey || e.metaKey) return;
    let to: number;
    if (e.key === 'Backspace' && !input.value && at > 0) {
      to = at - 1;
      inputs[to]!.value = '';
      report();
    } else if (e.key === 'ArrowLeft') to = at - 1;
    else if (e.key === 'ArrowRight') to = at + 1;
    else if (e.key === 'Home') to = 0;
    else if (e.key === 'End') to = inputs.length - 1;
    else return;
    e.preventDefault();
    goTo(to);
  };
  const onPaste = (e: ClipboardEvent) => {
    const at = inputs.indexOf(e.target as HTMLInputElement);
    const chars = sanitize(e.clipboardData?.getData('text') ?? '');
    if (at === -1 || !chars) return;
    e.preventDefault();
    insert(at, chars);
  };
  const onFocusIn = (e: FocusEvent) => {
    if (inputs.includes(e.target as HTMLInputElement)) (e.target as HTMLInputElement).select();
  };
  const onFocusOut = (e: FocusEvent) => {
    if (!container.contains(e.relatedTarget as Node | null)) settle();
  };
  const stops = [
    bindEvents([
      ...inputs.map((input): [EventTarget, string, EventListener] => [input, 'input', onInput]),
      [container, 'keydown', onKeyDown as EventListener],
      [container, 'paste', onPaste as EventListener],
      [container, 'focusin', onFocusIn as EventListener],
      [container, 'focusout', onFocusOut as EventListener],
    ]),
    // The code fires its own events, not one for each box
    ...inputs.map(muteInnerEvents),
  ];

  const dispose = () => {
    for (const stop of stops) stop();
    observer?.disconnect();
    form.dispose();
    if (ownName) container.removeAttribute('aria-label');
    for (const input of generated) input.remove();
    release(container, 'otp-input');
  };
  return Object.assign(dispose, {
    getValue,
    setValue,
    focus: () => (inputs.find((input) => !input.value) ?? inputs.at(-1))?.focus(),
  });
}
