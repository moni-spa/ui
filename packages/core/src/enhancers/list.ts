/** Lists whose rows can be chosen, with the ARIA listbox pattern, and lists of actions that the arrows go through. */
import { createRovingTabindex, readableText } from '../a11y/index.ts';
import { emitValue } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { type ChoiceHandle, createChoice } from './choice.ts';
import { claim, release } from './claim.ts';

export interface ListOptions extends EnhanceOptions {
  /** Its rows can be chosen. */
  selectable?: boolean;
  /** Several can be chosen at once. */
  multiple?: boolean;
  /** One always stays chosen: with `multiple`, the last one cannot be left. */
  selectionRequired?: boolean;
  /** Name in the form, which receives the value of each chosen row. */
  name?: string;
  /** A row has been chosen or left. */
  onChange?: (detail: ListDetail) => void;
}

/** Detail of the `change` event of a list. */
export interface ListDetail {
  /** Row that has just been chosen or left. */
  item: HTMLElement;
  selected: boolean;
  /** Values of every chosen row. */
  values: string[];
}

export type ListHandle = ChoiceHandle;

/** What a row can hold that does something. What has arrows of its own keeps them. */
const ACTIONS = ':is(a[href], button, summary, input:not([type="radio"], [type="range"], [type="hidden"]), [role="button"])';

/**
 * Makes a `.mn-list` a single stop of the Tab key, with the arrows, Home, End and letters to go through it. With
 * `selectable` its rows are chosen, as in a listbox; without it, the keys go from one of its actions to the next. The
 * rows that are the `<label>` of a native checkbox or radio button are left to the browser.
 */
export function enhanceList(list: HTMLElement, options: ListOptions = {}): ListHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(list, 'list')) return Object.assign(() => {}, { getValue: () => [], setValue: () => {} });
  const itemSel = `${sel('list-item', prefix)}:not(label)`;
  const headlineSel = sel('list-item-headline', prefix);

  const rows = () => Array.from(list.querySelectorAll<HTMLElement>(itemSel));
  const nameOf = (row: Element) => readableText(row.querySelector(headlineSel) ?? row);
  const isOff = (el: Element) => el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
  /** What the user has in front to choose. */
  const within = () => rows().filter((row) => !row.hidden && !isOff(row));
  const rules = () =>
    readOptions(list, options, { selectable: false, multiple: false, selectionRequired: false, name: String }, prefix);
  const { selectable } = rules();
  const role = list.getAttribute('role');

  const markAttr = dataAttr('selected', prefix);
  const sync = () => {
    const every = rows();
    if (!selectable || every.length === 0) return;
    list.setAttribute('role', 'listbox');
    if (rules().multiple) list.setAttribute('aria-multiselectable', 'true');
    else list.removeAttribute('aria-multiselectable');
    for (const row of every) {
      row.setAttribute('role', 'option');
      if (row.hasAttribute(markAttr)) row.setAttribute('aria-selected', 'true');
      else if (!row.hasAttribute('aria-selected')) row.setAttribute('aria-selected', 'false');
      row.removeAttribute(markAttr);
    }
    // Nothing but options fits in a listbox: the lines between them are only to be seen
    for (const line of list.querySelectorAll('hr')) (line.closest('li') ?? line).setAttribute('aria-hidden', 'true');
  };
  sync();

  const choice = createChoice(list, {
    items: rows,
    state: () => 'aria-selected',
    // One alone is changed for another, but not left
    rules: () => ({ ...rules(), selectionRequired: rules().selectionRequired || !rules().multiple }),
    prefix,
    textOf: nameOf,
  });

  const rowOf = (el: EventTarget | null) => {
    const row = (el as Element | null)?.closest<HTMLElement>(itemSel) ?? null;
    return row && list.contains(row) && !isOff(row) && !isOff(list) ? row : null;
  };
  const changed = (item: HTMLElement) =>
    emitValue<ListDetail>(list, 'change', { item, selected: choice.isOn(item), values: choice.getValue() }, options.onChange);
  /** Where a group chosen with Shift starts. */
  let anchor: HTMLElement | null = null;
  const choose = (row: HTMLElement, upTo = false) => {
    const every = within();
    const from = upTo && rules().multiple && anchor ? every.indexOf(anchor) : -1;
    if (from < 0) {
      if (!choice.toggle(row)) return;
      anchor = row;
    } else {
      const to = every.indexOf(row);
      const between = every.slice(Math.min(from, to), Math.max(from, to) + 1);
      choice.setValue([...choice.getValue(), ...between.map(choice.valueOf)]);
    }
    changed(row);
  };

  const onClick = (e: MouseEvent) => {
    const row = rowOf(e.target);
    // A button that the page has put in a row does its own thing
    const inner = (e.target as Element).closest('a, button, input, select, textarea');
    if (row && (!inner || inner.contains(row))) choose(row, e.shiftKey);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const row = rowOf(e.target);
    if (!row || e.target !== row || e.defaultPrevented || e.altKey) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && rules().multiple) {
      e.preventDefault();
      const every = within();
      const values = every.map(choice.valueOf);
      const chosen = choice.getValue();
      const isWhole = every.every(choice.isOn) && !rules().selectionRequired;
      choice.setValue(isWhole ? chosen.filter((value) => !values.includes(value)) : [...chosen, ...values]);
      changed(row);
    } else if (e.key === 'Enter' || e.key === ' ') {
      // A button already does it on its own
      if (row.localName === 'button') return;
      e.preventDefault();
      if (!e.repeat) choose(row, e.shiftKey);
    }
  };

  const observer = new MutationObserver(() => {
    sync();
    choice.sync();
  });
  observer.observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', markAttr, dataAttr('multiple', prefix)] });
  if (selectable) {
    list.addEventListener('click', onClick);
    list.addEventListener('keydown', onKeyDown);
  }
  const stopKeys = createRovingTabindex(list, selectable ? itemSel : ACTIONS, {
    orientation: 'both',
    textOf: (item) => nameOf(item.closest(sel('list-item', prefix)) ?? item),
  });
  const dispose = () => {
    observer.disconnect();
    choice.dispose();
    stopKeys();
    list.removeEventListener('click', onClick);
    list.removeEventListener('keydown', onKeyDown);
    // A page can stop choosing and go back to a plain list, which still shows what was chosen
    if (selectable && role !== 'listbox') {
      // The page may have written another one meanwhile
      if (list.getAttribute('role') === 'listbox') {
        if (role) list.setAttribute('role', role);
        else list.removeAttribute('role');
      }
      list.removeAttribute('aria-multiselectable');
      for (const row of rows()) {
        row.toggleAttribute(markAttr, choice.isOn(row));
        for (const name of ['role', 'aria-selected']) row.removeAttribute(name);
      }
    }
    release(list, 'list');
  };
  return Object.assign(dispose, { getValue: choice.getValue, setValue: choice.setValue });
}
