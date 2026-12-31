import { announce, createTypeahead, nameList, optionsOf, readableText } from '../a11y/index.ts';
import { emitState, emitValue, type OpenDetail } from '../events.ts';
import { bindFormValue, type ValueHandle } from '../forms/value.ts';
import { ICON_DROP, svgIcon } from '../icons/svg.ts';
import { positionAnchored, type AnchorHandle } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from '../enhancers/claim.ts';

export interface SelectDetail {
  value: string;
  label: string;
}

export interface SelectOptions extends EnhanceOptions {
  /** Name in the form. */
  name?: string;
  /** The chosen value. By default, the one of the option with `aria-selected="true"`. */
  value?: string;
  /** What it shows while nothing is chosen. */
  placeholder?: string;
  /** Another option has been chosen. */
  onChange?: (detail: SelectDetail) => void;
  onOpenChange?: (detail: OpenDetail) => void;
}

export type SelectHandle = ValueHandle<string> & {
  open: () => void;
  close: () => void;
};

/**
 * Makes a `.mn-select` work as the `<select>` of the browser: the button of its field opens the list, the keys and
 * the first letters go through it, and the form gets the chosen value. The options can change at any time.
 */
export function enhanceSelect(container: HTMLElement, options: SelectOptions = {}): SelectHandle {
  const prefix = options.prefix ?? getPrefix();
  const noop = Object.assign(() => {}, {
    getValue: () => '',
    setValue: () => {},
    open: () => {},
    close: () => {},
  });
  if (!claim(container, 'select')) return noop;

  const valAttr = dataAttr('value', prefix);
  const openAttr = dataAttr('open', prefix);
  const filledAttr = dataAttr('filled', prefix);
  const trigger =
    container.querySelector<HTMLElement>('[role="combobox"]') ??
    container.querySelector<HTMLElement>(sel('select-trigger', prefix)) ??
    container.querySelector<HTMLElement>('button');
  const listbox =
    container.querySelector<HTMLElement>('[role="listbox"]') ?? container.querySelector<HTMLElement>(sel('listbox', prefix));

  if (!trigger || !listbox) {
    release(container, 'select');
    return noop;
  }

  const given = readOptions(container, options, { name: String, value: String, placeholder: '' }, prefix);
  listbox.id ||= nextId('select-list', prefix);
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', listbox.id);

  const valueDisplay =
    trigger.querySelector<HTMLElement>(sel('select-value', prefix)) ??
    trigger.querySelector<HTMLElement>(`[${dataAttr('select-value', prefix)}]`);
  const arrow = valueDisplay && !trigger.querySelector(`${sel('select-arrow', prefix)}, svg`) ? svgIcon(ICON_DROP) : null;
  if (arrow) {
    arrow.classList.add(cls('select-arrow', prefix));
    trigger.append(arrow);
  }
  const field = trigger.closest<HTMLElement>(sel('field', prefix));
  // The list is as wide as the whole field, not as the text inside
  const box = trigger.closest<HTMLElement>(sel('field-box', prefix)) ?? trigger;

  // The label of the field is the name of the button and of its list, unless they have their own
  const label = field?.querySelector<HTMLElement>(sel('field-label', prefix));
  if (label && !trigger.matches('[aria-label], [aria-labelledby]')) trigger.setAttribute('aria-labelledby', (label.id ||= nextId('label', prefix)));
  nameList(listbox, trigger, label, prefix);
  listbox.setAttribute('role', 'listbox');
  if (!listbox.hasAttribute('popover')) listbox.setAttribute('popover', 'manual');

  const getOptions = () => optionsOf(listbox, 'option', prefix).filter((o) => !o.hidden);
  /** The ones that can be chosen, which are the ones that the keyboard goes through. */
  const enabled = () => getOptions().filter((o) => !isDisabledOption(o));
  const isOff = () => trigger.hasAttribute('disabled') || trigger.getAttribute('aria-disabled') === 'true';
  const isDisabledOption = (opt: HTMLElement) =>
    opt.getAttribute('aria-disabled') === 'true' || opt.hasAttribute('disabled');
  // Without its icons, and in one line, as the text of an `<option>`
  const labelOf = (opt: HTMLElement) => readableText(opt).trim().replace(/\s+/g, ' ');
  const valueOf = (opt: HTMLElement) => opt.getAttribute(valAttr) ?? labelOf(opt);

  let isOpen = false;
  let active: HTMLElement | undefined;
  let currentValue = given.value ?? '';
  let anchorHandle: AnchorHandle | null = null;
  const typeahead = createTypeahead(labelOf as (opt: Element) => string);

  const syncVisuals = () => {
    const opts = getOptions();
    let matched: HTMLElement | null = null;
    for (const opt of opts) {
      const selected = currentValue !== '' && valueOf(opt) === currentValue;
      opt.setAttribute('aria-selected', String(selected));
      if (selected) matched = opt;
    }
    const text = matched ? labelOf(matched) : given.placeholder;
    if (valueDisplay) valueDisplay.textContent = text;
    else if (trigger.childElementCount === 0) trigger.textContent = text;
    // With nothing to show, the label rests in the middle, like the one of an empty text field
    field?.toggleAttribute(filledAttr, text !== '');
    container.toggleAttribute(filledAttr, Boolean(matched));
  };

  const setActive = (opt: HTMLElement | undefined) => {
    active?.removeAttribute(dataAttr('active', prefix));
    active = opt;
    if (opt) {
      opt.setAttribute(dataAttr('active', prefix), '');
      opt.id ||= nextId('option', prefix);
      trigger.setAttribute('aria-activedescendant', opt.id);
      opt.scrollIntoView?.({ block: 'nearest' });
    } else {
      trigger.removeAttribute('aria-activedescendant');
    }
  };

  /** The chosen option, or the first one that can be chosen. */
  const setFirstActive = () => {
    const opts = enabled();
    setActive(opts.find((o) => currentValue !== '' && valueOf(o) === currentValue) ?? opts[0]);
  };

  const open = () => {
    if (isOpen || isOff()) return;
    isOpen = true;
    container.setAttribute(openAttr, '');
    trigger.setAttribute('aria-expanded', 'true');
    try { listbox.showPopover(); } catch {}
    listbox.setAttribute(openAttr, '');
    const { width } = box.getBoundingClientRect();
    if (width > 0) listbox.style.minInlineSize = `${width}px`;
    anchorHandle?.();
    anchorHandle = positionAnchored(box, listbox, { placement: 'bottom-start', offset: 4 });
    setFirstActive();
    // Safari does not give the focus to a button on pressing it, and the keys go to the one that has it
    trigger.focus({ preventScroll: true });
    emitState(container, 'openchange', { open: true }, options.onOpenChange);
  };

  const close = (restoreFocus = false) => {
    if (!isOpen) return;
    isOpen = false;
    container.removeAttribute(openAttr);
    trigger.setAttribute('aria-expanded', 'false');
    setActive(undefined);
    typeahead.reset();
    listbox.removeAttribute(openAttr);
    try { listbox.hidePopover(); } catch {}
    anchorHandle?.();
    anchorHandle = null;
    if (restoreFocus) trigger.focus();
    emitState(container, 'openchange', { open: false }, options.onOpenChange);
  };

  const choose = (opt: HTMLElement) => {
    if (isDisabledOption(opt)) return;
    const nextVal = valueOf(opt);
    const nextLabel = labelOf(opt);
    const changed = nextVal !== currentValue;
    currentValue = nextVal;
    syncVisuals();
    form.sync();
    close(true);
    if (changed) {
      emitValue<SelectDetail>(container, 'change', { value: nextVal, label: nextLabel }, options.onChange);
      announce(nextLabel);
    }
  };

  // One already marked in the HTML
  currentValue ||= getOptions().filter((o) => o.getAttribute('aria-selected') === 'true').map(valueOf)[0] ?? '';

  const initialValue = currentValue;
  const form = bindFormValue(
    container,
    () => [[given.name, currentValue]],
    () => {
      currentValue = initialValue;
      syncVisuals();
    },
  );

  syncVisuals();
  form.sync();

  // With other options, the text of the chosen one can change, and the arrows can be on one that is gone
  const observer =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => {
          syncVisuals();
          if (isOpen && !active?.isConnected) setFirstActive();
        });
  observer?.observe(listbox, { childList: true, characterData: true, subtree: true });

  const onTriggerClick = (e: MouseEvent) => {
    e.preventDefault();
    if (isOpen) close(true);
    else open();
  };

  /** The keys of a `<select>`: closed, a letter chooses; open, nothing is chosen until Enter, Space, Tab or Alt + up arrow. */
  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (isOff() || e.defaultPrevented) return;
    const { key } = e;
    const opts = enabled();
    const last = opts.length - 1;
    const at = opts.findIndex((o) => (isOpen ? o === active : valueOf(o) === currentValue));
    const typed = typeahead.find(e, opts, at);
    if (typed !== null) {
      if (typed < 0) return e.preventDefault();
      if (isOpen) setActive(opts[typed]);
      else choose(opts[typed]!);
    } else if (!isOpen) {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) return;
      open();
      if (key === 'Home' || key === 'End') setActive(opts[key === 'Home' ? 0 : last]);
    } else if (key === 'Enter' || key === ' ' || key === 'Tab' || (key === 'ArrowUp' && e.altKey)) {
      if (active) choose(active);
      else close(true);
      // Tab goes on to the next field
      if (key === 'Tab') return;
    } else if (key === 'Escape') close(true);
    else if (key === 'ArrowDown') setActive(opts[Math.min(at + 1, last)]);
    else if (key === 'ArrowUp') setActive(opts[Math.max(at - 1, 0)]);
    else if (key === 'PageDown') setActive(opts[Math.min(at + 10, last)]);
    else if (key === 'PageUp') setActive(opts[Math.max(at - 10, 0)]);
    else if (key === 'Home') setActive(opts[0]);
    else if (key === 'End') setActive(opts[last]);
    else return;
    e.preventDefault();
  };
  const onTriggerBlur = () => {
    // When the whole window loses the focus, the trigger is still the active element
    if (document.activeElement !== trigger) close(false);
  };
  /** Pressing the list, or its scrollbar, leaves the focus in the trigger. */
  const onListMouseDown = (e: Event) => e.preventDefault();

  const onListClick = (e: MouseEvent) => {
    const opt = (e.target as Element | null)?.closest<HTMLElement>('[role="option"]');
    if (opt && listbox.contains(opt)) choose(opt);
  };

  const onDocPointerDown = (e: Event) => {
    if (!isOpen) return;
    const target = e.target as Node | null;
    if (target && !container.contains(target) && !listbox.contains(target)) close(false);
  };

  trigger.addEventListener('click', onTriggerClick);
  trigger.addEventListener('keydown', onTriggerKeyDown);
  trigger.addEventListener('blur', onTriggerBlur);
  listbox.addEventListener('mousedown', onListMouseDown);
  listbox.addEventListener('click', onListClick);
  document.addEventListener('pointerdown', onDocPointerDown, true);

  const dispose = () => {
    close(false);
    observer?.disconnect();
    trigger.removeEventListener('click', onTriggerClick);
    trigger.removeEventListener('keydown', onTriggerKeyDown);
    trigger.removeEventListener('blur', onTriggerBlur);
    listbox.removeEventListener('mousedown', onListMouseDown);
    listbox.removeEventListener('click', onListClick);
    document.removeEventListener('pointerdown', onDocPointerDown, true);
    form.dispose();
    arrow?.remove();
    release(container, 'select');
  };

  return Object.assign(dispose, {
    getValue: () => currentValue,
    setValue: (value: string) => {
      currentValue = value;
      syncVisuals();
      form.sync();
    },
    open,
    close: () => close(false),
  });
}
