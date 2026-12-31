/** Chips that go together: filters to choose from, or things that were added and can be taken away. */
import { createRovingTabindex } from '../a11y/index.ts';
import { askFirst, emitValue } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { canBeChosen, type ChoiceHandle, createChoice, syncRoles } from './choice.ts';
import { claim, release } from './claim.ts';

export interface ChipSetOptions extends EnhanceOptions {
  /** Its chips can be chosen. By default, when it has a `name` or a value, or any of them says with `aria-pressed` whether it is. */
  selectable?: boolean;
  /** Several can be chosen at once. */
  multiple?: boolean;
  /** One always stays chosen. */
  selectionRequired?: boolean;
  /** Name in the form, which receives the value of each chosen chip and of each one that can be removed. */
  name?: string;
  /** A chip has been chosen or left, or it has gone. */
  onChange?: (detail: ChipSetDetail) => void;
  /** The cross of a chip has been pressed. With `false` the chip stays. */
  onRemove?: (detail: ChipRemoveDetail) => boolean | void;
}

/** Detail of the `change` event of a chip set. */
export interface ChipSetDetail {
  /** Chip that has just changed. */
  chip: HTMLElement;
  selected: boolean;
  /** Values of the chosen chips and of the ones that can be removed. */
  values: string[];
}

/** Detail of its `remove` event. If the page cancels it, the chip stays. */
export interface ChipRemoveDetail {
  chip: HTMLElement;
  value: string;
}

export type ChipSetHandle = ChoiceHandle;

/**
 * Makes the chips of a `.mn-chip-set` work together: one stop of the Tab key, arrows to go from one to another, and
 * the ones that can be chosen or taken away. When only one can be chosen they are radio buttons.
 */
export function enhanceChipSet(container: HTMLElement, options: ChipSetOptions = {}): ChipSetHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'chip-set')) return Object.assign(() => {}, { getValue: () => [], setValue: () => {} });
  const chipSel = sel('chip', prefix);
  const crossSel = sel('chip-remove', prefix);

  const chips = () => Array.from(container.querySelectorAll<HTMLElement>(chipSel));
  const chipOf = (el: EventTarget | null) => (el as Element | null)?.closest<HTMLElement>(chipSel) ?? null;
  const crossOf = (chip: Element) => chip.querySelector<HTMLElement>(crossSel);
  const isOff = (el: Element) => el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
  const isOption = (chip: Element) => chip.localName === 'button' && canBeChosen(chip);
  /** Whoever has said what is chosen has something to choose from. */
  let isTold = false;
  const rules = () => {
    const given = readOptions(container, options, { selectable: Boolean, multiple: false, selectionRequired: false, name: String }, prefix);
    const { selectable = given.multiple || Boolean(given.name) || isTold || container.querySelector(`${chipSel}:is([aria-pressed], [aria-checked])`) !== null } = given;
    return { ...given, selectable };
  };
  const state = () => (rules().multiple ? 'aria-pressed' : 'aria-checked');

  /** The ones in view, in the order they had: to know who takes the place of one that goes. */
  let known: HTMLElement[] = [];
  const sync = () => {
    const { selectable, multiple } = rules();
    known = chips().filter((chip) => !chip.hidden);
    syncRoles(container, selectable ? chips().filter(isOption) : [], multiple);
  };
  sync();

  /** Its text, without what its cross says. */
  const textOf = (chip: Element) => Array.from(chip.childNodes, (node) => (node === crossOf(chip) ? '' : (node.textContent ?? ''))).join('');
  const choice = createChoice(container, {
    items: () => chips().filter((chip) => crossOf(chip) ?? isOption(chip)),
    state,
    rules,
    prefix,
    textOf,
    always: (chip) => crossOf(chip) !== null,
  });
  const changed = (chip: HTMLElement, selected: boolean) =>
    emitValue<ChipSetDetail>(container, 'change', { chip, selected, values: choice.getValue() }, options.onChange);

  const remove = (chip: HTMLElement) => {
    if (!askFirst<ChipRemoveDetail>(container, 'remove', { chip, value: choice.valueOf(chip) }, options.onRemove)) return;
    chip.remove();
    choice.sync();
    changed(chip, false);
  };

  const onClick = (e: MouseEvent) => {
    const chip = chipOf(e.target);
    if (!chip || !container.contains(chip) || isOff(chip) || isOff(container)) return;
    if ((e.target as Element).closest(crossSel)) remove(chip);
    else if (rules().selectable && isOption(chip) && choice.toggle(chip)) changed(chip, choice.isOn(chip));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
    const chip = chipOf(e.target);
    const cross = chip && crossOf(chip);
    if (!cross) return;
    e.preventDefault();
    // As if it was pressed: whoever listens to it finds out as well
    cross.click();
  };

  /** Chip that has the focus. */
  let focused: HTMLElement | null = null;
  const onFocusIn = (e: FocusEvent) => {
    focused = chipOf(e.target);
  };
  const onFocusOut = () =>
    queueMicrotask(() => {
      if (focused?.isConnected && !focused.contains(document.activeElement)) focused = null;
    });
  const observer = new MutationObserver(() => {
    const at = focused ? known.indexOf(focused) : -1;
    sync();
    choice.sync();
    if (!focused || focused.isConnected || document.activeElement !== document.body) return;
    // The one with the focus has gone: it goes on in the one that takes its place, or in the group when none is left
    const next = known[Math.min(at, known.length - 1)];
    focused = null;
    if (next) return (crossOf(next) ?? next).focus();
    container.tabIndex = -1;
    container.focus();
    container.addEventListener('blur', () => container.removeAttribute('tabindex'), { once: true });
  });
  observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', dataAttr('multiple', prefix)] });

  container.addEventListener('click', onClick);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  container.addEventListener('focusout', onFocusOut);
  const stopKeys = createRovingTabindex(container, `${chipSel}:is(button, a), ${crossSel}`, {
    orientation: 'both',
    textOf: (item) => textOf(chipOf(item) ?? item),
  });
  const dispose = () => {
    observer.disconnect();
    choice.dispose();
    stopKeys();
    container.removeEventListener('click', onClick);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusin', onFocusIn);
    container.removeEventListener('focusout', onFocusOut);
    release(container, 'chip-set');
  };
  const setValue: ChipSetHandle['setValue'] = (value) => {
    isTold = true;
    sync();
    choice.setValue(value);
  };
  return Object.assign(dispose, { getValue: choice.getValue, setValue });
}
