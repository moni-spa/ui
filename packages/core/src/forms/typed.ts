/** Text boxes whose text stands for something else: it is read as a date or as a number, and shown again as the language writes it. */
import { emitValue } from '../events.ts';
import { whenReleased } from '../observers/index.ts';
import { cls, dataAttr, nextId, sel } from '../prefix.ts';
import { describe, hushField, validateField } from './validate.ts';
import { bindFormValue } from './value.ts';

export interface TypedRules<Value, Detail> {
  prefix: string;
  /** The value at the start, which also comes back when the form is reset. */
  first: Value;
  /** The value while nothing is written. */
  empty: Value;
  /** An example of what can be written: the browser shows it with the message of a text that is something else. */
  hint: string;
  /** Shows it all the time too: under the field or, if there is another help there, inside. */
  helps?: boolean;
  /** Keys that a phone shows. */
  inputMode: string;
  /** What a text says, or `undefined` if it says something else. */
  read: (text: string) => Value | undefined;
  /** How a value shows. */
  write: (value: Value) => string;
  /** How it shows while the user is in the field, if it is easier to correct in another way. */
  edit?: (value: Value) => string;
  /** The value in a text that is the same in every language. Empty without a value. */
  keyOf: (value: Value) => string;
  /** What is wrong with a value, or nothing. */
  problem: (value: Value) => string;
  /** What the form sends. `name` is the one that the input had. */
  fields: (value: Value, name: string) => ReadonlyArray<readonly [name: string, value: string]>;
  detail: (value: Value) => Detail;
  onChange?: ((detail: Detail) => void) | undefined;
  /** With it, what is being written already counts, and there is an `input` event with every key. */
  onInput?: ((detail: Detail) => void) | undefined;
}

export interface TypedField<Value> {
  readonly value: Value;
  /** The whole field, if there is one. */
  readonly field: HTMLElement | null;
  /** What the user sees as the box to write in. */
  readonly box: HTMLElement;
  /** Id of what names it. */
  readonly labelId: string | null;
  /** Writes an attribute, or takes it away, until the field stops being one. */
  set: (el: Element, name: string, value: string | null) => void;
  /** Puts something in the page until then. */
  add: <El extends HTMLElement>(el: El, where: (el: El) => void) => El;
  /** What else to undo. */
  undo: (run: () => void) => void;
  /** Tells the value, and whether the field is off, now and every time that one of them changes. */
  watch: (tell: (value: Value, off: boolean) => void) => void;
  /** Shows a value that the user is going through, with an `input` event. */
  pass: (value: Value) => void;
  /** The user stays with a value, which can be the one that it already shows. */
  choose: (value: Value) => void;
  /** A value that comes from the page. */
  setValue: (value: Value) => void;
  /** Checks it again. */
  refresh: () => void;
  dispose: () => void;
}

/**
 * Takes charge of `input`, which is the whole control or what `container` has inside. When the user leaves it, or
 * presses Enter, the text is read, shown as it should be and told with a `change` event.
 */
export function typedField<Value, Detail>(container: HTMLElement, input: HTMLInputElement, rules: TypedRules<Value, Detail>): TypedField<Value> {
  const { prefix, hint, keyOf, onInput: hear } = rules;
  const attr = (name: string) => dataAttr(name, prefix);
  const undo: Array<() => void> = [];
  const set: TypedField<Value>['set'] = (el, name, value) => {
    const before = el.getAttribute(name);
    undo.push(() => (before === null ? el.removeAttribute(name) : el.setAttribute(name, before)));
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  };
  const add: TypedField<Value>['add'] = (el, where) => {
    where(el);
    undo.push(() => el.remove());
    return el;
  };

  const ownName = input.name;
  if (ownName) set(input, 'name', null);
  if (input.type !== 'text') set(input, 'type', 'text');
  if (!input.hasAttribute('inputmode')) set(input, 'inputmode', rules.inputMode);
  if (!input.hasAttribute('autocomplete')) set(input, 'autocomplete', 'off');

  const field = input.closest<HTMLElement>(sel('field', prefix));
  const box = input.closest<HTMLElement>(sel('field-box', prefix)) ?? input;
  let below = field?.querySelector<HTMLElement>(sel('field-supporting', prefix));
  const isExtra = (node: Node) => node instanceof Element && node.matches(`[${attr('error-msg')}], [${attr('counter')}]`);
  const hasHelp = [...(below?.childNodes ?? [])].some((node) => node.textContent?.trim() && !isExtra(node));
  const isBelow = Boolean(rules.helps && field && !hasHelp);
  if (field && isBelow) {
    if (!below) {
      below = document.createElement('div');
      below.className = cls('field-supporting', prefix);
      add(below, (el) => field.append(el));
    }
    const help = document.createElement('span');
    help.setAttribute(attr('helper-msg'), '');
    help.textContent = hint;
    add(help, (el) => below!.prepend(el));
  }
  if (below) {
    set(input, 'aria-describedby', input.getAttribute('aria-describedby'));
    describe(input, below, prefix);
  }
  const label = input.labels?.[0];
  const labelId = label ? (label.id ||= nextId('label', prefix)) : input.getAttribute('aria-labelledby');
  // The label knows from the placeholder whether the field is empty
  if (!input.placeholder.trim()) set(input, 'placeholder', rules.helps && !isBelow ? hint : ' ');

  let value = rules.empty;
  /** The text that has already been read. */
  let read = '';
  /** It says something that is not a value. */
  let isWrong = false;
  /** The last value that the page knows, and whether it also knows that something was wrong. */
  let told = '';
  let wasWrong = false;
  /** When it told something that the text does not show as it is. */
  let toldAt = Number.NEGATIVE_INFINITY;
  let isIn = document.activeElement === input;

  /** The button that empties the field is only there when it has something to do. */
  const clear = container.querySelector<HTMLButtonElement>(`[${attr('clear')}]`);
  const isOff = () => input.disabled || input.readOnly;
  const syncClear = () => {
    if (clear) clear.hidden = input.value === '';
  };
  const watchers: Array<(value: Value, off: boolean) => void> = [syncClear];
  /** Whoever depends on the value finds out: the form, and the buttons of the field. */
  const sync = () => {
    form.sync();
    for (const tell of watchers) tell(value, isOff());
  };

  const title = input.getAttribute('title');
  set(input, 'pattern', null);
  set(input, 'title', title);
  const check = (found: Value | undefined) => {
    isWrong = found === undefined;
    // No text fits this pattern: each browser says in its own words that it expects another format
    if (isWrong) input.pattern = '(?!)';
    else input.removeAttribute('pattern');
    const tip = isWrong ? hint : title;
    if (tip) input.title = tip;
    else input.removeAttribute('title');
    input.setCustomValidity(found === undefined ? '' : rules.problem(found));
  };
  const readText = () => {
    const now = input.value.trim();
    return now ? rules.read(now) : rules.empty;
  };
  const show = (next: Value) => {
    value = next;
    const text = (isIn && rules.edit ? rules.edit : rules.write)(next);
    // Written again, it would lose the place of the cursor
    if (input.value !== text) input.value = text;
    read = text;
    check(next);
    sync();
  };

  // A custom element speaks for itself; in plain HTML, the input is the field
  const speaker = container.localName.includes('-') ? container : input;
  const tell = (type: 'input' | 'change', callback?: (detail: Detail) => void) => {
    if (isWrong || type === 'input') toldAt = performance.now();
    emitValue<Detail>(speaker, type, rules.detail(value), callback);
  };
  const settleOn = () => {
    // Whoever shows what is wrong has to look again, also when the text goes away or is another wrong one
    const isNew = keyOf(value) !== told || isWrong || wasWrong;
    told = keyOf(value);
    wasWrong = isWrong;
    if (isNew) tell('change', rules.onChange);
  };

  /** A form that shows its own errors does it with every field. Without one, this one says what is wrong with its text. */
  let isSaid = false;
  const say = () => {
    const { valid, valueMissing } = input.validity;
    if (!field || field.hasAttribute(attr('manual')) || input.form?.noValidate || !(isSaid || !(valid || valueMissing))) return;
    whenReleased(() => {
      isSaid = !validateField(field, { prefix }).valid;
    }, container);
  };
  /** The page has put a value, so what the user had written wrong is not there any more. */
  const hush = () => {
    if (isSaid && field) hushField(field, prefix);
    isSaid = false;
  };
  const start = (next: Value) => {
    show(next);
    told = keyOf(next);
    wasWrong = false;
    hush();
  };

  /** The user has left the field, or has pressed Enter. */
  const settle = () => {
    if (input.value.trim() === read.trim()) return;
    const found = readText();
    if (found === undefined) {
      value = rules.empty;
      read = input.value;
      check(found);
      sync();
    } else show(found);
    settleOn();
    say();
  };

  const onNativeChange = (e: Event) => {
    // The browser's own event knows the text, but not what it means
    if (e.target !== input || (e as CustomEvent).detail) return;
    e.stopImmediatePropagation();
    settle();
  };
  const onNativeInput = (e: Event) => {
    if (e.target !== input || typeof (e as CustomEvent).detail === 'object') return;
    syncClear();
    const found = readText();
    // What was wrong stops being so as soon as it is right, without waiting until the user leaves
    const { valid, valueMissing } = input.validity;
    if (!valid && !valueMissing && (found !== undefined || !isWrong)) check(found);
    if (hear) {
      e.stopImmediatePropagation();
      value = found ?? rules.empty;
      sync();
      tell('input', hear);
    }
    if (!valid && input.validity.valid) say();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // The key can also send the form, which has to find the value already read
    if (e.key === 'Enter' && !e.isComposing) settle();
  };
  /** Another text for whoever is going to write, and the final one afterwards. */
  const onFocus = () => {
    if (isOff()) return;
    isIn = true;
    // A page that calls `select()` selects the text once it has the focus, and has to find it like that
    queueMicrotask(() => {
      if (!isIn || isWrong || input.value !== read) return;
      const isAll = input.selectionStart === 0 && input.selectionEnd === input.value.length;
      show(value);
      if (isAll) input.select();
    });
  };
  const onBlur = () => {
    // Only the window has lost the focus
    if (!isIn || document.activeElement === input) return;
    settle();
    isIn = false;
    if (!isWrong) show(value);
  };
  const onClear = () => {
    show(rules.empty);
    input.focus();
    settleOn();
    say();
  };

  const events: ReadonlyArray<[EventTarget | null | undefined, string, (e: never) => void, boolean?]> = [
    [container, 'change', onNativeChange, true],
    [container, 'input', onNativeInput, true],
    [input, 'keydown', onKeyDown],
    [rules.edit && input, 'focus', onFocus],
    [rules.edit && input, 'blur', onBlur],
    [clear, 'click', onClear],
  ];
  for (const [el, type, listener, capture] of events) el?.addEventListener(type, listener as EventListener, capture);

  const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync);
  observer?.observe(input, { attributes: true, attributeFilter: ['disabled', 'readonly'] });

  const form = bindFormValue(container, () => rules.fields(value, ownName), () => start(rules.first), input);
  start(rules.first);

  return {
    get value() {
      return value;
    },
    field,
    box,
    labelId,
    set,
    add,
    undo: (run) => void undo.push(run),
    watch: (tell) => {
      watchers.push(tell);
      tell(value, isOff());
    },
    pass: (next) => {
      show(next);
      tell('input', hear);
    },
    choose: (next) => {
      show(next);
      settleOn();
      say();
    },
    setValue: (next) => {
      // A page that keeps the value gives back what it has just been told, and the user still needs the text to correct it
      const isAnswer = performance.now() - toldAt < 100;
      const isThere = !isWrong && input.value === read;
      if (keyOf(next) === keyOf(value) && (isThere || isAnswer)) return;
      start(next);
    },
    refresh: () => check(isWrong ? undefined : value),
    dispose: () => {
      observer?.disconnect();
      for (const [el, type, listener, capture] of events) el?.removeEventListener(type, listener as EventListener, capture);
      const key = keyOf(value);
      form.dispose();
      input.setCustomValidity('');
      for (const back of undo.reverse()) back();
      // As it was written: the ones of the browser only understand `2026-12-21` and `1234.5`
      input.value = key;
    },
  };
}
