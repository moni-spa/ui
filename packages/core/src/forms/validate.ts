/**
 * @moni-labs/ui/forms/validate — Says what is wrong with a form, each thing next to its control.
 *
 * The rules are the ones of HTML (`required`, `type`, `pattern`…), and so are the texts: every browser has
 * them in the language of its user. A field shows its message in the line under it. Any other control shows
 * it where the page has left room with `[data-mn-error-msg]` and, without one, in the bubble of the browser.
 */
import { describeBy, reannounceError } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { whenReleased } from '../observers/index.ts';
import { cls, dataAttr, type EnhanceOptions, getLabel, getPrefix, nextId, sel } from '../prefix.ts';

export interface FieldValidationResult {
  readonly valid: boolean;
  /** What is wrong, as it is shown. Empty if nothing is. */
  readonly message: string;
  readonly validity: ValidityState | null;
}

/** What the native controls and the elements with a value have in common. */
type Control = HTMLElement &
  Pick<HTMLInputElement, 'willValidate' | 'validity' | 'validationMessage' | 'checkValidity' | 'reportValidity'>;

/** What gets a single message: a field, the radios of a group, or a control on its own. */
interface Entry {
  /** Tells one from another. */
  host: HTMLElement;
  field: HTMLElement | null;
  controls: Control[];
}

/** The entries with an error shown from here, and the line that says it. */
const SHOWN = new WeakMap<HTMLElement, HTMLElement | null>();
/** What a line said before the message, and the message itself. */
const BEFORE = new WeakMap<HTMLElement, { nodes: ChildNode[]; text: string }>();
/** Lines that were not in the page. */
const ADDED = new WeakSet<HTMLElement>();

const isControl = (el: Element): el is Control => 'willValidate' in el && 'validity' in el;
const isRadio = (el: Element): el is HTMLInputElement & Control => el.matches('input[type="radio"][name]');
const words = (text: string | null) => (text ?? '').split(/\s+/).filter(Boolean);

/** The element that answers for a control it has drawn, as `<mn-select>` does for its button, or the control itself. */
function ownerOf(control: Control): Control {
  for (let el = control.parentElement; el; el = el.parentElement) {
    if (el.localName.includes('-') && isControl(el)) return el;
  }
  return control;
}

function entryOf(target: HTMLElement, prefix: string): Entry {
  const owner = isControl(target) ? ownerOf(target) : null;
  const from = owner ?? target;
  const field = from.closest<HTMLElement>(sel('field', prefix)) ?? from.querySelector<HTMLElement>(sel('field', prefix));
  if (field) {
    // An element around the field answers for all that is inside
    const around = ownerOf(field as Control);
    const controls = around === field ? [...field.querySelectorAll('*')].filter(isControl).map(ownerOf) : [around];
    return { host: field, field, controls: [...new Set(controls)] };
  }
  if (!owner) {
    const inner = [...target.querySelectorAll<HTMLElement>('*')].find(isControl);
    return inner ? entryOf(inner, prefix) : { host: target, field, controls: [] };
  }
  if (!isRadio(owner)) return { host: owner, field, controls: [owner] };
  const around = owner.form?.elements ?? (owner.getRootNode() as ParentNode).querySelectorAll('input');
  const radios = [...around].filter((el): el is typeof owner => isRadio(el) && el.name === owner.name && el.form === owner.form);
  return { host: radios[0] ?? owner, field, controls: radios };
}

/** What is painted red: the field, or the label with its checkbox. */
const paintedOf = ({ field, controls }: Entry, prefix: string): HTMLElement[] =>
  field
    ? [field]
    : controls.map((el) => el.closest<HTMLElement>(`:is(${sel('checkbox', prefix)}, ${sel('radio', prefix)}, ${sel('switch', prefix)})`) ?? el);

/** What a screen reader reads as wrong. A radio has no such state: its group does. */
const spokenOf = (control: Control): Element | null =>
  isRadio(control)
    ? control.closest('[role="radiogroup"]')
    : control.localName.includes('-')
      ? control.querySelector('input, textarea, select, [role="combobox"]')
      : control;

/** Has an element read together with what describes it. */
export function describe(el: Element, by: HTMLElement, prefix: string): void {
  by.id ||= nextId('field-msg', prefix);
  describeBy(el, by.id);
}

/** The line of a field that says what is wrong: the one written for it, its help text, or a new one. */
function lineOf(field: HTMLElement, prefix: string): HTMLElement {
  const errorAttr = dataAttr('error-msg', prefix);
  const own = field.querySelector<HTMLElement>(`[${errorAttr}]`);
  if (own) return own;

  let below = field.querySelector<HTMLElement>(sel('field-supporting', prefix));
  const helper = below?.querySelector(`[${dataAttr('helper-msg', prefix)}]`);
  if (below && !helper) {
    const text = below.querySelector<HTMLElement>(sel('field-supporting-text', prefix));
    const counter = below.querySelector(`[${dataAttr('counter', prefix)}]`);
    if (text || !counter) return text ?? below;
    // The counter stays where it is, and the text next to it gets a node of its own
    const span = document.createElement('span');
    span.className = cls('field-supporting-text', prefix);
    span.append(...[...below.childNodes].filter((node) => node !== counter));
    below.prepend(span);
    return span;
  }

  const line = document.createElement('span');
  line.setAttribute(errorAttr, '');
  if (helper) helper.after(line);
  else {
    below = document.createElement('div');
    below.className = cls('field-supporting', prefix);
    below.append(line);
    field.append(below);
    ADDED.add(below);
  }
  return line;
}

/** Where the page wants the message of a control that is not a field: linked to it, right after it, or in the group of the radios. */
function placeOf(control: Control, painted: HTMLElement, prefix: string): HTMLElement | null {
  const place = `[${dataAttr('error-msg', prefix)}]`;
  const linked = words(control.getAttribute('aria-describedby')).map((id) => document.getElementById(id));
  const group = isRadio(control) ? control.closest('fieldset, [role="radiogroup"]') : null;
  const near = [...linked, painted.nextElementSibling, ...(group?.querySelectorAll(place) ?? [])];
  return (near.find((el) => el?.matches(place) && !el.closest(sel('field', prefix))) as HTMLElement | undefined) ?? null;
}

/**
 * What is wrong with a control. For a value that is missing, the text of the page goes first, if it gave one
 * with `labels.required`; everything else is said by the browser, or by the page with `setCustomValidity()`.
 */
export function errorText(control: Pick<HTMLInputElement, 'validity' | 'validationMessage' | 'title'>): string {
  const { valueMissing, patternMismatch, customError } = control.validity;
  const text = (valueMissing && !customError && getLabel('required', '')) || control.validationMessage;
  // Only the page knows what a `pattern` asks for: HTML has it in `title`. Firefox already says it
  const { title } = control;
  return (patternMismatch && title && !text.includes(title) ? `${text} ${title}` : text) || getLabel('required', 'Required');
}

/**
 * What the browser says of a native control with these attributes: that way a component complains with the same
 * words, and in the same language, as the controls around it. `fallback` is for the browsers that do not know that
 * kind of control.
 */
export function messageFor(
  tag: 'input' | 'select',
  attributes: Record<string, string>,
  fallback = getLabel('required', 'Required'),
): string {
  const probe = document.createElement(tag) as HTMLInputElement;
  for (const [name, value] of Object.entries(attributes)) probe.setAttribute(name, value);
  return probe.validity.valid ? fallback : errorText(probe);
}

/** What the page says in a line, even with a message over it. If it has changed the line meanwhile, what it says now. */
function nodesOf(line: HTMLElement): ChildNode[] {
  const before = BEFORE.get(line);
  return before && before.text === line.textContent ? before.nodes : [...line.childNodes];
}
function write(line: HTMLElement, text: string): void {
  if (line.textContent === text) return;
  BEFORE.set(line, { nodes: nodesOf(line), text });
  line.replaceChildren(text);
}
function giveBack(line: HTMLElement): void {
  if (BEFORE.has(line)) line.replaceChildren(...nodesOf(line));
  BEFORE.delete(line);
}

function clear(entry: Entry, prefix: string): void {
  const errorAttr = dataAttr('error', prefix);
  const { host, field, controls } = entry;
  const painted = paintedOf(entry, prefix);
  if (!SHOWN.has(host) && !painted.some((el) => el.hasAttribute(errorAttr))) return;

  const line = SHOWN.get(host);
  if (line) {
    giveBack(line);
    line.removeAttribute('role');
    line.removeAttribute(errorAttr);
    if (line.parentElement && ADDED.has(line.parentElement)) line.parentElement.hidden = true;
  } else {
    // An error that came with the page, as the ones of a server do: it was about the value that has just changed
    field?.querySelector(`[${dataAttr('error-msg', prefix)}]`)?.replaceChildren();
  }
  SHOWN.delete(host);
  for (const el of painted) el.removeAttribute(errorAttr);
  for (const control of controls) spokenOf(control)?.removeAttribute('aria-invalid');
}

/** `fire` lets the page know with `invalid`, and `loud` has a screen reader say it at once. */
function check(entry: Entry, prefix: string, fire: boolean, loud: boolean): FieldValidationResult {
  const { host, field, controls } = entry;
  let ours = true;
  const hear = (e: Event) => {
    if (e.defaultPrevented) ours = false;
  };
  const wrong = controls.filter((control) => {
    if (!control.willValidate || !fire) return control.willValidate && !control.validity.valid;
    control.addEventListener('invalid', hear);
    const right = control.checkValidity();
    control.removeEventListener('invalid', hear);
    return !right;
  });
  const [control] = wrong;
  if (!control) {
    clear(entry, prefix);
    return { valid: true, message: '', validity: controls[0]?.validity ?? null };
  }
  const { validity } = control;
  // A page that cancels `invalid` shows it in its own way
  if (!ours) return { valid: false, message: errorText(control), validity };

  const painted = paintedOf(entry, prefix);
  const errorAttr = dataAttr('error', prefix);
  const line = field ? lineOf(field, prefix) : placeOf(control, painted[0]!, prefix);

  // A text written by the page is the one to show, unless it has just said something else with `setCustomValidity()`
  let message = errorText(control);
  if (line) {
    const messageAttr = dataAttr('error-msg', prefix);
    const written = line.hasAttribute(messageAttr) ? nodesOf(line).map((node) => node.textContent).join('').trim() : '';
    const own = field?.getAttribute(messageAttr) || written;
    if (own && !validity.customError) message = own;
    if (message === written) giveBack(line);
    else write(line, message);
    if (line.parentElement && ADDED.has(line.parentElement)) line.parentElement.hidden = false;
    if (!field) line.setAttribute(errorAttr, '');
    if (loud) reannounceError(line);
    else line.removeAttribute('role');
    const spoken = spokenOf(control) ?? control;
    describe(spoken, line.closest<HTMLElement>(sel('field-supporting', prefix)) ?? line, prefix);
  }
  SHOWN.set(host, line);
  for (const el of painted) el.setAttribute(errorAttr, '');
  for (const el of controls) {
    if (wrong.includes(el)) spokenOf(el)?.setAttribute('aria-invalid', 'true');
    else if (!isRadio(el)) spokenOf(el)?.removeAttribute('aria-invalid');
  }
  return { valid: false, message, validity };
}

/**
 * Checks a field, or any other control, and shows what is wrong with it: in the line under the field, or in
 * the `[data-mn-error-msg]` that a checkbox has after it or a group of radios has inside.
 */
export function validateField(field: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): FieldValidationResult {
  return check(entryOf(field, prefix), prefix, true, true);
}

/** Takes away what a field says is wrong, without checking it. */
export function hushField(field: HTMLElement, prefix: string): void {
  clear(entryOf(field, prefix), prefix);
}

/**
 * Checks a whole form, or the `<fieldset>` of one of its steps. It shows everything that is wrong and takes
 * the focus to the first thing. Returns whether all is right.
 */
export function validateForm(form: HTMLFormElement | HTMLFieldSetElement, { prefix = getPrefix() }: EnhanceOptions = {}): boolean {
  const seen = new Set<HTMLElement>();
  let first: Entry | undefined;
  for (const el of form.elements) {
    if (!isControl(el)) continue;
    const entry = entryOf(el, prefix);
    if (seen.has(entry.host)) continue;
    seen.add(entry.host);
    if (!check(entry, prefix, true, false).valid) first ??= entry;
  }
  if (!first) return true;

  const control = first.controls.find((el) => el.willValidate && !el.validity.valid)!;
  const line = SHOWN.get(first.host);
  // Without a place for its message, the browser shows its own next to it
  if (!line && SHOWN.has(first.host)) control.reportValidity();
  else {
    // It is read on taking the focus. If it already had it, it has to be said
    if (line && control.matches(':focus-within')) reannounceError(line);
    control.focus();
    if (!control.matches(':focus-within')) (spokenOf(control) as HTMLElement | null)?.focus();
  }
  return false;
}

/** Counts the letters of a field, up to `maxlength` if there is one. */
export function syncCounter(field: Element, prefix: string): void {
  const counter = field.querySelector(`[${dataAttr('counter', prefix)}]`);
  const input = field.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
  if (counter && input) counter.textContent = `${input.value.length}${input.maxLength > 0 ? ` / ${input.maxLength}` : ''}`;
}

/**
 * Shows what is wrong with a form in the page instead of in the bubbles of the browser: a field, once the
 * user has changed it; everything, on trying to send it. `submit` only reaches the page when all is right,
 * as in any form, and a button with `formnovalidate` skips the checks.
 */
export function enhanceForm(form: HTMLFormElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(form, 'form')) return () => {};
  const shown = `[${dataAttr('error', prefix)}]`;
  const { noValidate } = form;
  form.noValidate = true;

  const syncCounters = () => form.querySelectorAll(sel('field', prefix)).forEach((field) => syncCounter(field, prefix));
  syncCounters();

  const onInput = (e: Event) => {
    syncCounters();
    const target = e.target as HTMLElement;
    const isShown = (el: HTMLElement) => SHOWN.has(entryOf(el, prefix).host);
    // What is wrong with one can depend on another, as when a password is written twice
    const wrong = [...form.querySelectorAll<HTMLElement>(shown)].filter((el) => el.contains(target) || isShown(el));
    // An element takes its own mark away as soon as it is right, but not the message
    if (isShown(target)) wrong.push(target);
    for (const el of wrong) check(entryOf(el, prefix), prefix, false, false);
  };

  const onChange = (e: Event) => {
    const target = e.target as HTMLElement;
    if (!isControl(target)) return;
    const entry = entryOf(target, prefix);
    whenReleased(() => {
      if (entry.host.isConnected) check(entry, prefix, true, true);
    }, entry.host);
  };

  const onSubmit = (e: SubmitEvent) => {
    if ((e.submitter as HTMLButtonElement | null)?.formNoValidate || validateForm(form, { prefix })) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  const onReset = () => {
    for (const el of form.querySelectorAll<HTMLElement>(shown)) clear(entryOf(el, prefix), prefix);
    // The controls get their first value back after the event
    setTimeout(syncCounters);
  };

  form.addEventListener('input', onInput);
  form.addEventListener('change', onChange);
  form.addEventListener('submit', onSubmit, true);
  form.addEventListener('reset', onReset);

  return () => {
    form.noValidate = noValidate;
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onChange);
    form.removeEventListener('submit', onSubmit, true);
    form.removeEventListener('reset', onReset);
    release(form, 'form');
  };
}
