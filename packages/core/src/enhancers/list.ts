/** Lists whose rows can be chosen (ARIA listbox), navigated with arrows, or reordered by pointer and keyboard. */
import { announce, createRovingTabindex, readableText } from '../a11y/index.ts';
import { emitValue } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { type ChoiceHandle, createChoice } from './choice.ts';
import { claim, release } from './claim.ts';

export interface ListOptions extends EnhanceOptions {
  /** Its rows can be chosen. */
  selectable?: boolean;
  /** Several can be chosen at once. */
  multiple?: boolean;
  /** One always stays chosen: with `multiple`, the last one cannot be left. */
  selectionRequired?: boolean;
  /** Rows can be reordered by dragging (or `.mn-list-drag-handle`) and with `Alt+ArrowUp` / `Alt+ArrowDown`. */
  reorderable?: boolean;
  /** Name in the form, which receives the value of each chosen row. */
  name?: string;
  /** A row has been chosen or left. */
  onChange?: (detail: ListDetail) => void;
  /** A row has been moved to a new index. */
  onReorder?: (detail: ListReorderDetail) => void;
}

/** Detail of the `change` event of a list. */
export interface ListDetail {
  /** Row that has just been chosen or left. */
  item: HTMLElement;
  selected: boolean;
  /** Values of every chosen row. */
  values: string[];
}

/** Detail of the `reorder` event of a list. */
export interface ListReorderDetail {
  /** Row that was moved. */
  item: HTMLElement;
  /** Original 0-based index before the move. */
  from: number;
  /** New 0-based index after the move. */
  to: number;
  /** Values (or labels) of the rows in their new order. */
  order: string[];
}

export type ListHandle = ChoiceHandle;

/** What a row can hold that does something. What has arrows of its own keeps them. */
const ACTIONS = ':is(a[href], button, summary, input:not([type="radio"], [type="range"], [type="hidden"]), [role="button"])';

/**
 * Makes a `.mn-list` a single stop of the Tab key, with the arrows, Home, End and letters to go through it. With
 * `selectable` its rows are chosen, as in a listbox; with `reorderable` they can be dragged or moved with Alt+Arrows.
 */
export function enhanceList(list: HTMLElement, options: ListOptions = {}): ListHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(list, 'list')) return Object.assign(() => {}, { getValue: () => [], setValue: () => {} });
  const itemSel = `${sel('list-item', prefix)}:not(label)`;
  const headlineSel = sel('list-item-headline', prefix);
  const handleSel = sel('list-drag-handle', prefix);

  const rows = () => Array.from(list.querySelectorAll<HTMLElement>(itemSel));
  /** Direct sortable child wrapper (`<li>` if rows live in `<li>`, otherwise the row itself). */
  const slotOf = (row: HTMLElement) => (row.parentElement && row.parentElement !== list && row.parentElement.parentElement === list ? row.parentElement : row);
  const nameOf = (row: Element) => readableText(row.querySelector(headlineSel) ?? row);
  const isOff = (el: Element) => el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true';
  /** What the user has in front to choose. */
  const within = () => rows().filter((row) => !row.hidden && !isOff(row));
  const rules = () =>
    readOptions(list, options, { selectable: false, multiple: false, selectionRequired: false, reorderable: false, name: String }, prefix);
  const { selectable } = rules();
  const role = list.getAttribute('role');

  const markAttr = dataAttr('selected', prefix);
  const dragAttr = dataAttr('dragging', prefix);
  const reorderingAttr = dataAttr('reordering', prefix);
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

  const emitReorder = (item: HTMLElement, from: number, to: number) => {
    if (from === to) return;
    const all = rows();
    const detail: ListReorderDetail = { item, from, to, order: all.map((r) => choice.valueOf(r)) };
    announce(`${nameOf(item)}, ${getLabels().position(to + 1, all.length)}`, 'polite');
    emitValue(list, 'reorder', detail, options.onReorder);
  };

  /** Moves `item` from its current index to `targetIndex` inside `list`. */
  const moveRow = (item: HTMLElement, targetIndex: number): boolean => {
    const all = rows();
    const from = all.indexOf(item);
    const to = Math.max(0, Math.min(all.length - 1, targetIndex));
    if (from < 0 || from === to) return false;
    const srcSlot = slotOf(item);
    const dstSlot = slotOf(all[to]!);
    if (srcSlot.parentElement !== dstSlot.parentElement) return false;
    if (to < from) dstSlot.before(srcSlot);
    else dstSlot.after(srcSlot);
    return true;
  };

  /* ------------------------------------------------------------------------------- Reordering (pointer + keyboard) */
  let drag: {
    row: HTMLElement;
    pointerId: number;
    startY: number;
    originIndex: number;
    active: boolean;
    snapshot: HTMLElement[];
  } | null = null;
  let suppressClick = false;

  const endDrag = (cancel: boolean) => {
    if (!drag) return;
    const { row, originIndex, active, snapshot } = drag;
    drag = null;
    window.removeEventListener('pointermove', onDragMove);
    window.removeEventListener('pointerup', onDragUp);
    window.removeEventListener('pointercancel', onDragCancel);
    window.removeEventListener('keydown', onDragKey);
    if (!active) return;
    row.removeAttribute(dragAttr);
    row.style.removeProperty('translate');
    list.removeAttribute(reorderingAttr);
    if (cancel) {
      const parent = slotOf(row).parentElement;
      if (parent) for (const node of snapshot) parent.append(node);
      return;
    }
    const to = rows().indexOf(row);
    if (to >= 0) emitReorder(row, originIndex, to);
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, 0);
  };

  const onDragMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dy = e.clientY - drag.startY;
    if (!drag.active) {
      if (Math.abs(dy) < 5) return;
      drag.active = true;
      window.getSelection?.()?.removeAllRanges();
      drag.row.setAttribute(dragAttr, '');
      list.setAttribute(reorderingAttr, '');
    }
    drag.row.style.translate = `0 ${dy}px`;
    const all = rows();
    const curIdx = all.indexOf(drag.row);
    if (curIdx < 0) return;
    const prev = all[curIdx - 1];
    const next = all[curIdx + 1];
    if (prev) {
      const r = prev.getBoundingClientRect();
      if (e.clientY < r.top + r.height / 2) {
        slotOf(prev).before(slotOf(drag.row));
        drag.startY = e.clientY;
        drag.row.style.translate = '0 0px';
        return;
      }
    }
    if (next) {
      const r = next.getBoundingClientRect();
      if (e.clientY > r.top + r.height / 2) {
        slotOf(next).after(slotOf(drag.row));
        drag.startY = e.clientY;
        drag.row.style.translate = '0 0px';
      }
    }
  };

  const onDragUp = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.pointerId) endDrag(false);
  };
  const onDragCancel = (e: PointerEvent) => {
    if (drag && e.pointerId === drag.pointerId) endDrag(true);
  };
  const onDragKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      endDrag(true);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!rules().reorderable || drag) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const target = e.target as Element | null;
    const row = rowOf(target);
    if (!row) return;
    const hasHandle = row.querySelector(handleSel) !== null;
    const onHandle = Boolean(target?.closest(handleSel));
    if (hasHandle && !onHandle) return;
    if (!onHandle) {
      const inner = target?.closest('a, button, input, select, textarea');
      if (inner && !inner.contains(row)) return;
    }
    const all = rows();
    const originIndex = all.indexOf(row);
    if (originIndex < 0) return;
    drag = {
      row,
      pointerId: e.pointerId,
      startY: e.clientY,
      originIndex,
      active: false,
      snapshot: all.map(slotOf),
    };
    window.addEventListener('pointermove', onDragMove, { passive: true });
    window.addEventListener('pointerup', onDragUp, { passive: true });
    window.addEventListener('pointercancel', onDragCancel, { passive: true });
    window.addEventListener('keydown', onDragKey);
  };

  /* ------------------------------------------------------------------------------- Selection & keyboard */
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
    if (suppressClick) return;
    if (!selectable) return;
    const row = rowOf(e.target);
    // A button that the page has put in a row does its own thing
    const inner = (e.target as Element).closest('a, button, input, select, textarea');
    if (row && (!inner || inner.contains(row))) choose(row, e.shiftKey);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const row = rowOf(e.target);
    if (!row || e.defaultPrevented) return;
    // Accessible keyboard reordering: Alt+ArrowUp / Alt+ArrowDown
    if (rules().reorderable && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const all = rows();
      const from = all.indexOf(row);
      const to = from + (e.key === 'ArrowUp' ? -1 : 1);
      if (moveRow(row, to)) {
        e.preventDefault();
        (e.target as HTMLElement).focus?.();
        emitReorder(row, from, to);
      }
      return;
    }
    if (!selectable || e.target !== row || e.altKey) return;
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
  observer.observe(list, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['aria-selected', markAttr, dataAttr('multiple', prefix), dataAttr('reorderable', prefix)],
  });
  list.addEventListener('pointerdown', onPointerDown, { passive: true });
  list.addEventListener('click', onClick);
  list.addEventListener('keydown', onKeyDown);
  const stopKeys = createRovingTabindex(list, selectable || rules().reorderable ? itemSel : ACTIONS, {
    orientation: 'both',
    textOf: (item) => nameOf(item.closest(sel('list-item', prefix)) ?? item),
  });
  const dispose = () => {
    endDrag(true);
    observer.disconnect();
    choice.dispose();
    stopKeys();
    list.removeEventListener('pointerdown', onPointerDown);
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
      for (const line of list.querySelectorAll('hr')) (line.closest('li') ?? line).removeAttribute('aria-hidden');
    }
    release(list, 'list');
  };
  return Object.assign(dispose, { getValue: choice.getValue, setValue: choice.setValue });
}
