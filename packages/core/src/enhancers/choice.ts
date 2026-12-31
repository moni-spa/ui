/** What is chosen among things that go together: the same rules for buttons, chips and rows. */
import { readableText } from '../a11y/typeahead.ts';
import { bindFormValue, type FormBinding, type ValueHandle } from '../forms/value.ts';
import { dataAttr } from '../prefix.ts';

/** Several values as a list; one alone can go as a text. */
export type ChoiceHandle = ValueHandle<string[], string | readonly string[]>;

export interface ChoiceRules {
  /** Several can be chosen at once. */
  multiple: boolean;
  /** One always stays chosen. */
  selectionRequired: boolean;
  /** Name in the form. */
  name: string | undefined;
}

export interface Choice extends FormBinding, Pick<ChoiceHandle, 'getValue' | 'setValue'> {
  isOn(item: Element): boolean;
  valueOf(item: Element): string;
  /** Chooses an item or, if it already was, leaves it. It says whether the rules let it. */
  toggle(item: HTMLElement): boolean;
}

export interface ChoiceOptions {
  /** The things to choose from, in order. One that is hidden for now still counts. */
  items(): HTMLElement[];
  /** Attribute that says whether one is chosen. */
  state(): 'aria-pressed' | 'aria-checked' | 'aria-selected';
  /** Read each time: a page can change them while it is in use. */
  rules(): ChoiceRules;
  prefix: string;
  /** What names an item that has no value of its own. */
  textOf?(item: Element): string;
  /** Whether it counts without being chosen. */
  always?(item: Element): boolean;
}

/** What opens something or leads somewhere is not one of the things to choose from. */
export const canBeChosen = (item: Element): boolean => !item.matches('a, [popovertarget], [commandfor], [aria-haspopup]');

/**
 * What a screen reader hears. When only one can be chosen they are radio buttons; when several can, buttons that
 * stay pressed. Either way the page writes `aria-pressed`, and it turns into what it has to be.
 */
export function syncRoles(container: HTMLElement, items: readonly HTMLElement[], multiple: boolean): void {
  const role = container.getAttribute('role');
  const next = items.length > 0 && !multiple ? 'radiogroup' : 'group';
  if (role !== next && (!role || role === 'group' || role === 'radiogroup')) container.setAttribute('role', next);
  const [now, before] = multiple ? ['aria-pressed', 'aria-checked'] : ['aria-checked', 'aria-pressed'];
  for (const item of items) {
    if (!multiple) item.setAttribute('role', 'radio');
    else if (item.getAttribute('role') === 'radio') item.removeAttribute('role');
    if (item.hasAttribute(before) || !item.hasAttribute(now)) item.setAttribute(now, item.getAttribute(before) ?? 'false');
    item.removeAttribute(before);
  }
}

/** Keeps what is chosen in the HTML, and sends it with the form around it. */
export function createChoice(container: HTMLElement, { items, state, rules, prefix, textOf = readableText, always }: ChoiceOptions): Choice {
  const isOn = (item: Element) => item.getAttribute(state()) === 'true';
  const put = (item: Element, on: boolean) => {
    // What is there only to be pressed is never «not chosen»
    if (!always?.(item) && (on || item.hasAttribute(state()))) item.setAttribute(state(), String(on));
  };
  const valueOf = (item: Element) => item.getAttribute(dataAttr('value', prefix)) ?? item.getAttribute('value') ?? textOf(item).trim();
  const getValue = () => items().filter((item) => isOn(item) || always?.(item)).map(valueOf);
  /** Values that nothing has yet: what goes with them can arrive later. */
  let awaited: string[] = [];
  const setValue = (value: string | readonly string[]) => {
    awaited = typeof value === 'string' ? [value] : [...value];
    for (const item of items()) put(item, awaited.includes(valueOf(item)));
    sync();
  };
  const sync = () => {
    if (awaited.length > 0) {
      const found = items().filter((item) => awaited.includes(valueOf(item)));
      for (const item of found) if (!isOn(item)) put(item, true);
      const values = found.map(valueOf);
      awaited = awaited.filter((value) => !values.includes(value));
    }
    form.sync();
  };

  const first = getValue();
  const form = bindFormValue(
    container,
    () => {
      const { name } = rules();
      return getValue().map((value) => [name, value]);
    },
    () => setValue(first),
  );

  return {
    sync,
    dispose: form.dispose,
    isOn,
    valueOf,
    getValue,
    setValue,
    toggle(item) {
      const { multiple, selectionRequired } = rules();
      const on = !isOn(item);
      const every = items();
      if (!on && selectionRequired && every.filter(isOn).length < 2) return false;
      if (on && !multiple) {
        awaited = [];
        for (const other of every) put(other, false);
      }
      put(item, on);
      form.sync();
      return true;
    },
  };
}
