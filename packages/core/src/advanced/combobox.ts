/** Text field with a list to choose from, with the ARIA 1.2 combobox pattern. */
import { announce, nameList, optionsOf } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState, emitValue, type OpenDetail } from '../events.ts';
import { bindFormValue, type ValueHandle } from '../forms/value.ts';
import { bindTapSelect } from '../gestures/tap.ts';
import { type AnchorHandle, positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabel, getPrefix, nextId, optionsAvailable, sel } from '../prefix.ts';
import { fold, markMatches } from './match.ts';

export interface ComboboxOptions extends EnhanceOptions {
  /** What the list shows while typing. `none` leaves the filter to the page. By default, `contains`. */
  filterMode?: 'contains' | 'starts-with' | 'none';
  /** Only the options count: any other text is undone on leaving. */
  requireSelection?: boolean;
  /** The first option that fits is ready for Enter while typing. */
  autoActivate?: boolean;
  /** Several options can be chosen. */
  multiple?: boolean;
  /** Opens as a bottom sheet on phones. */
  mobileSheet?: boolean;
  /** Selected value or values. By default, those of the options with `aria-selected="true"`. */
  value?: string | readonly string[];
  /** Name in the form. By default, the one of the input. */
  name?: string;
  /** What is chosen has changed. */
  onChange?: (detail: ComboboxDetail) => void;
  onOpenChange?: (detail: OpenDetail) => void;
}

/** `detail` of the `change` event. */
export interface ComboboxDetail {
  /** Value of the option just chosen, or the text itself if it is not one of them. */
  value: string;
  label: string;
  /** Everything selected. */
  values: string[];
  labels: string[];
}

export type ComboboxHandle = ValueHandle<string, string | readonly string[]> & {
  /** Every selected value, for `multiple`. */
  getValues: () => string[];
};

/**
 * Turns an input and a list of options into a combobox.
 *
 * The input shows the text of the option and the form receives its value (`data-mn-value`). Options can
 * be added or replaced at any time; put `aria-busy="true"` on the list while they load.
 */
export function enhanceCombobox(container: HTMLElement, options: ComboboxOptions = {}): ComboboxHandle {
  const prefix = options.prefix ?? getPrefix();
  const inert = Object.assign(() => {}, { getValue: () => '', setValue: () => {}, getValues: () => [] });
  const input = container.querySelector<HTMLInputElement>('input');
  const listbox = container.querySelector<HTMLElement>(sel('listbox', prefix));
  if (!input || !listbox || !claim(container, 'combobox')) return inert;

  const da = (n: string) => dataAttr(n, prefix);
  const { filterMode, requireSelection, autoActivate, multiple, mobileSheet, ...given } = readOptions(
    container,
    options,
    { filterMode: 'contains', requireSelection: false, autoActivate: false, multiple: false, mobileSheet: false, value: String, name: String },
    prefix,
  );
  const openEventName = `${prefix}:combobox-open`;

  if (!listbox.id) listbox.id = nextId('lb', prefix);
  listbox.setAttribute('role', 'listbox');
  if (multiple) listbox.setAttribute('aria-multiselectable', 'true');
  if (!listbox.hasAttribute('popover')) listbox.setAttribute('popover', 'manual');
  nameList(listbox, input, input.labels?.[0], prefix);

  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('autocomplete', 'off');

  const openAttr = da('open');
  const emptyAttr = da('empty');
  const valAttr = da('value');
  const sheetAttr = da('mobile-sheet');

  type Choice = { value: string; label: string };
  const allOptions = () => optionsOf(listbox, 'option', prefix);
  const labelOf = (o: HTMLElement) => (o.textContent ?? '').trim();
  const valOf = (o: HTMLElement) => o.getAttribute(valAttr) ?? o.dataset.value ?? labelOf(o);
  const isEnabled = (o: HTMLElement) => o.getAttribute('aria-disabled') !== 'true';
  const choiceOf = (o: HTMLElement): Choice => ({ value: valOf(o), label: labelOf(o) });

  let isOpen = false;
  let activeOpt: HTMLElement | null = null;
  /** What is selected. It outlives the options, which can be replaced while someone searches. */
  let chosen: Choice[] = [];
  let disposeAnchor: AnchorHandle | null = null;

  const selectedLabel = () => chosen.map((c) => c.label).join(', ');

  const isOff = () => input.disabled || input.readOnly;
  /** The button that empties the box is only there when it has something to do. */
  const clearBtn = container.querySelector<HTMLElement>(`[${da('clear')}]`);
  const syncClear = () => {
    if (clearBtn) clearBtn.hidden = input.value === '';
  };
  const showChosen = () => {
    input.value = selectedLabel();
    syncClear();
  };

  let optionCount = 0;
  /** Prepares the options, also the ones that arrive later. */
  const syncOptions = () => {
    const opts = allOptions();
    // What was chosen before its option arrived only had the value; now it has a text to show
    const shown = selectedLabel();
    chosen = chosen.map((c) => {
      const opt = opts.find((o) => valOf(o) === c.value);
      return opt ? choiceOf(opt) : c;
    });
    if (selectedLabel() !== shown && input.value.trim() === shown) showChosen();
    const values = new Set(chosen.map((c) => c.value));
    for (const opt of opts) {
      if (!opt.id) opt.id = `${listbox.id}-opt-${optionCount++}`;
      const selected = String(values.has(valOf(opt)));
      if (opt.getAttribute('aria-selected') !== selected) opt.setAttribute('aria-selected', selected);
    }
  };

  const visibleEnabled = () => allOptions().filter((o) => !o.hidden && isEnabled(o));
  const chosenOption = () => visibleEnabled().find((o) => o.getAttribute('aria-selected') === 'true');

  const setActive = (opt: HTMLElement | null) => {
    if (activeOpt) activeOpt.removeAttribute(dataAttr('active', prefix));
    activeOpt = opt;
    if (opt) {
      opt.setAttribute(dataAttr('active', prefix), '');
      input.setAttribute('aria-activedescendant', opt.id);
      opt.scrollIntoView?.({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const ownNotice = listbox.querySelector<HTMLElement>(`[${emptyAttr}]`);
  const emptyNotice = ownNotice ?? document.createElement('div');
  const emptyText = emptyNotice.textContent || getLabel('noResults', 'No results');
  emptyNotice.setAttribute(emptyAttr, '');
  emptyNotice.setAttribute('role', 'status');
  emptyNotice.hidden = true;
  if (!emptyNotice.textContent) emptyNotice.textContent = emptyText;

  /** What is being typed: the chosen text itself filters nothing, so the whole list shows on opening. */
  const query = () => {
    const text = input.value.trim();
    if (text === selectedLabel()) return '';
    return multiple ? text.slice(text.lastIndexOf(',') + 1).trim() : text;
  };

  const filter = (announceCount = false) => {
    const typed = query();
    const q = fold(typed);
    const opts = allOptions();
    let count = 0;
    for (const opt of opts) {
      const txt = fold(labelOf(opt));
      const match =
        filterMode === 'none' ||
        !q ||
        (filterMode === 'starts-with' ? txt.startsWith(q) : txt.includes(q));
      opt.hidden = !match;
      if (match) count++;
    }
    // Written back when the options were replaced and took the notice with them
    if (!emptyNotice.isConnected) listbox.append(emptyNotice);
    const busy = listbox.getAttribute('aria-busy') === 'true';
    const notice = busy ? getLabel('loading', 'Loading') : emptyText;
    if (emptyNotice.textContent !== notice) emptyNotice.textContent = notice;
    emptyNotice.hidden = count > 0;
    const marked = opts.filter((opt) => opt.getAttribute('aria-selected') !== 'true');
    markMatches(container, marked, filterMode === 'none' ? [] : [typed], prefix, filterMode === 'starts-with');

    const enabled = visibleEnabled();
    if (autoActivate) setActive((q && enabled[0]) || null);
    else if (activeOpt && (activeOpt.hidden || !activeOpt.isConnected)) setActive(null);

    if (announceCount) {
      announce(count === 0 ? notice : getLabel('optionsAvailable', optionsAvailable)(count), 'polite');
    }
    if (isOpen) disposeAnchor?.update();
  };

  const open = () => {
    if (isOpen || isOff()) return;
    isOpen = true;
    // Close any other open combobox instance across the document
    document.dispatchEvent(new CustomEvent(openEventName, { detail: container }));
    filter(false);
    const isMobile = mobileSheet && typeof window !== 'undefined' && window.innerWidth < 600;
    listbox.toggleAttribute(sheetAttr, isMobile);
    listbox.setAttribute(openAttr, '');
    try { listbox.showPopover(); } catch {}
    if (!isMobile) {
      disposeAnchor = positionAnchored(input.closest(sel('field-box', prefix)) ?? input, listbox, {
        placement: 'bottom-start',
        offset: 4,
        matchAnchorWidth: true,
        repositionStrategy: 'resize',
      });
    } else {
      for (const prop of ['top', 'left', 'min-width', 'max-width', 'max-height', 'overflow-y']) listbox.style.removeProperty(prop);
    }
    input.setAttribute('aria-expanded', 'true');
    input.setAttribute('aria-controls', listbox.id);
    chosenOption()?.scrollIntoView?.({ block: 'nearest' });
    emitState(container, 'openchange', { open: true }, options.onOpenChange);
  };

  const hideList = () => {
    if (!isOpen) return;
    isOpen = false;
    disposeAnchor?.();
    disposeAnchor = null;
    listbox.removeAttribute(openAttr);
    try { listbox.hidePopover(); } catch {}
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-controls');
    setActive(null);
    markMatches(container, [], [], prefix);
    emitState(container, 'openchange', { open: false }, options.onOpenChange);
  };

  // A custom element speaks for itself; in plain HTML, the input is the field
  const speaker = container.localName.includes('-') ? container : input;
  const announceChange = ({ value, label }: Choice) => {
    form.sync();
    const values = chosen.map((c) => c.value);
    const labels = chosen.map((c) => c.label);
    emitValue<ComboboxDetail>(speaker, 'change', { value, label, values, labels }, options.onChange);
  };

  const choose = (next: Choice[]) => {
    // In the order of the list, as a `<select multiple>`; whatever is no longer in it goes first
    const order = allOptions().map(valOf);
    chosen = next.toSorted((a, b) => order.indexOf(a.value) - order.indexOf(b.value));
    showChosen();
    syncOptions();
  };

  /** Someone left the box with a text that no option gave: an option written in full, or a text of their own. */
  const settleText = () => {
    const text = input.value.trim();
    if (text === selectedLabel()) return;
    const typed = fold(query());
    const match = typed && allOptions().find((o) => isEnabled(o) && fold(labelOf(o)) === typed);
    if (match && !chosen.some((c) => c.value === valOf(match))) {
      choose(multiple ? [...chosen, choiceOf(match)] : [choiceOf(match)]);
      announceChange(choiceOf(match));
    } else if (match || multiple || requireSelection) {
      showChosen();
    } else {
      const own = { value: text, label: text };
      choose(text ? [own] : []);
      announceChange(own);
    }
  };

  const close = () => {
    hideList();
    settleText();
  };

  const commitOption = (opt: HTMLElement) => {
    if (!isEnabled(opt)) return;
    const choice = choiceOf(opt);
    if (multiple) {
      const rest = chosen.filter((c) => c.value !== choice.value);
      choose(rest.length < chosen.length ? rest : [...chosen, choice]);
      filter(false);
      setActive(opt);
    } else {
      choose([choice]);
      hideList();
    }
    announceChange(choice);
  };

  const onOtherOpen = (e: Event) => {
    if ((e as CustomEvent).detail !== container) close();
  };

  const onClearMouseDown = (e: MouseEvent) => {
    if (e.button === 0) e.preventDefault();
  };
  const onClearClick = () => {
    choose([]);
    filter(false);
    announceChange({ value: '', label: '' });
    input.focus();
  };

  const isOutside = (n: Node | null) => Boolean(n && !container.contains(n) && !listbox.contains(n));
  const onFocus = () => open();
  const onClick = () => { if (!isOpen) open(); };
  const onInput = () => { syncClear(); if (!isOpen) open(); filter(true); };
  const onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    // Nothing takes the focus on leaving the last control of the page. It also happens, but with the box
    // still active, when the whole window loses it; and on phones, on hiding the keyboard to see the sheet.
    const left = next ? isOutside(next) : document.activeElement !== input && !listbox.hasAttribute(sheetAttr);
    if (left) close();
  };
  /** The parts of the list that are not options, like a title or the scrollbar, leave the focus in the box. */
  const onListMouseDown = (e: Event) => e.preventDefault();
  const onDocClick = (e: MouseEvent) => { if (isOpen && isOutside(e.target as Node | null)) close(); };
  /** The browser's own `change` knows the text but not the value: `settleText` sends the good one. */
  const onNativeChange = (e: Event) => {
    if (e.target !== input || (e as CustomEvent).detail) return;
    e.stopImmediatePropagation();
    if (!isOpen) settleText();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    // Writing in Japanese or Chinese, these keys choose the letters
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.key === 'ArrowUp' && e.altKey) { close(); return; }
      open();
      const list = visibleEnabled();
      if (!list.length) return;
      const down = e.key === 'ArrowDown';
      // The first press goes to what is chosen, or to the end it comes from
      if (!activeOpt) setActive(chosenOption() ?? list.at(down ? 0 : -1)!);
      else setActive(list[(list.indexOf(activeOpt) + (down ? 1 : list.length - 1)) % list.length]!);
    } else if (e.key === 'Enter') {
      if (isOpen && activeOpt) {
        e.preventDefault();
        commitOption(activeOpt);
      } else {
        // The key can also send the form, which has to find the value already settled
        close();
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close();
    }
  };

  const disposeTapSelect = bindTapSelect(listbox, sel('option', prefix), (opt) => commitOption(opt), {
    preserveFocus: true,
  });

  const offs: Array<() => void> = [];
  const on = (el: EventTarget | null, ev: string, fn: EventListener, capture = false) => {
    if (!el) return;
    el.addEventListener(ev, fn, capture);
    offs.push(() => el.removeEventListener(ev, fn, capture));
  };
  on(input, 'focus', onFocus);
  on(input, 'click', onClick);
  on(input, 'input', onInput);
  on(input, 'focusout', onFocusOut as EventListener);
  on(listbox, 'mousedown', onListMouseDown);
  on(input, 'keydown', onKeyDown as EventListener);
  on(container, 'change', onNativeChange, true);
  on(document, 'click', onDocClick as EventListener);
  on(document, openEventName, onOtherOpen);
  on(clearBtn, 'mousedown', onClearMouseDown as EventListener);
  on(clearBtn, 'click', onClearClick);

  const setValue = (value: string | readonly string[]) => {
    const wanted = (typeof value === 'string' ? [value] : value).filter(Boolean);
    const opts = allOptions();
    const known = wanted.map((v) => {
      const opt = opts.find((o) => valOf(o) === v);
      return opt ? choiceOf(opt) : { value: v, label: v };
    });
    choose(multiple ? known : known.slice(0, 1));
    form.sync();
  };

  const marked = allOptions().filter((o) => o.getAttribute('aria-selected') === 'true').map(choiceOf);
  const written = input.value.trim();
  const byText = allOptions().find((o) => labelOf(o) === written);

  // The hidden inputs take the name over: they send the value and the visible input only shows the text
  const ownName = input.getAttribute('name');
  const name = given.name ?? ownName;
  if (ownName) input.removeAttribute('name');
  const form = bindFormValue(
    container,
    // Empty, a single choice still sends its name, as a text field; several send nothing, as a `<select multiple>`
    () => (multiple ? chosen.map((c) => [name, c.value]) : [[name, chosen[0]?.value ?? '']]),
    () => {
      choose(first);
      form.sync();
    },
    input,
  );

  if (given.value?.length) setValue(given.value);
  else if (marked.length > 0) choose(marked);
  else if (written) choose([byText ? choiceOf(byText) : { value: written, label: written }]);
  else syncOptions();
  form.sync();
  syncClear();
  const first = [...chosen];

  const observer =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver((records) => {
          if (isOpen && isOff()) close();
          const changed = records.some(
            (r) =>
              r.type === 'attributes' ||
              (r.target !== emptyNotice && [...r.addedNodes, ...r.removedNodes].some((n) => n !== emptyNotice)),
          );
          if (!changed) return;
          syncOptions();
          if (isOpen) filter(true);
        });
  observer?.observe(listbox, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
  observer?.observe(input, { attributes: true, attributeFilter: ['disabled', 'readonly'] });

  return Object.assign(
    () => {
      release(container, 'combobox');
      hideList();
      observer?.disconnect();
      disposeTapSelect();
      offs.forEach((f) => f());
      if (!ownNotice) emptyNotice.remove();
      form.dispose();
      if (ownName) input.setAttribute('name', ownName);
    },
    {
      getValue: () => chosen[0]?.value ?? '',
      getValues: () => chosen.map((c) => c.value),
      setValue,
    },
  );
}
