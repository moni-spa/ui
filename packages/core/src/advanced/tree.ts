/** Tree of folders and files, with the ARIA tree pattern. */
import { createTypeahead, isRtl, readableText } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState, emitValue } from '../events.ts';
import type { ValueHandle } from '../forms/value.ts';
import { dataAttr, type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { inertHandle } from './picker-parts.ts';

export interface TreeOptions extends EnhanceOptions {
  /** Another item has been chosen. */
  onChange?: (detail: TreeDetail) => void;
  /** A branch has opened or closed. */
  onOpenChange?: (detail: TreeOpenDetail) => void;
}

/** What the `change` event of a tree carries. */
export interface TreeDetail {
  /** The item that has been chosen. */
  item: HTMLElement;
  /** Its `data-mn-value` or, without one, its text. */
  value: string;
  label: string;
}

/** What its `openchange` event carries. Like the `toggle` of `<details>`, it does not bubble. */
export interface TreeOpenDetail extends TreeDetail {
  open: boolean;
}

/** Reads and sets the value of the chosen item. */
export type TreeHandle = ValueHandle<string>;

/**
 * Gives the tree its roles, a single stop of the Tab key and its keys: arrows, Home, End, letters, and Enter
 * to choose. Items can arrive later: `openchange` tells when a branch opens, and one with `aria-expanded` and
 * nothing inside yet is a branch too.
 */
export function enhanceTree(tree: HTMLElement, options: TreeOptions = {}): TreeHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(tree, 'tree')) return inertHandle('');
  const itemSel = sel('tree-item', prefix);

  const all = () => Array.from(tree.querySelectorAll<HTMLElement>(itemSel));
  const childOf = (item: Element, selector: string) => Array.from(item.children).find((el) => el.matches(selector)) as HTMLElement | undefined;
  const rowOf = (item: Element) => childOf(item, sel('tree-row', prefix)) ?? (item as HTMLElement);
  const itemOf = (el: EventTarget | null) => (el as Element | null)?.closest?.<HTMLElement>(itemSel) ?? null;
  const parentOf = (item: Element) => {
    const parent = item.parentElement?.closest<HTMLElement>(itemSel);
    return parent && tree.contains(parent) ? parent : null;
  };
  const isBranch = (item: Element) => item.hasAttribute('aria-expanded');
  const isOpen = (item: Element) => item.getAttribute('aria-expanded') === 'true';
  const isOff = (item: Element) => [item, rowOf(item)].some((el) => el.getAttribute('aria-disabled') === 'true');
  /** The branch furthest up that hides it, if any does. */
  const hiddenBy = (item: Element): HTMLElement | null => {
    let by: HTMLElement | null = null;
    for (let up = parentOf(item); up; up = parentOf(up)) if (!isOpen(up)) by = up;
    return by;
  };
  const visible = () => all().filter((item) => !hiddenBy(item));
  const detailOf = (item: HTMLElement): TreeDetail => {
    const label = readableText(rowOf(item)).trim();
    return { item, value: item.getAttribute(dataAttr('value', prefix)) ?? label, label };
  };

  const chosen = () => all().find((item) => item.getAttribute('aria-selected') === 'true');
  /** Asked for before its item came. */
  let awaited: string | null = null;
  const mark = (item: HTMLElement | undefined) => {
    for (const el of all()) {
      const isChosen = String(el === item);
      if (el.getAttribute('aria-selected') !== isChosen) el.setAttribute('aria-selected', isChosen);
    }
  };
  const setValue = (value: string) => {
    const item = value === '' ? undefined : all().find((el) => detailOf(el).value === value);
    awaited = item || value === '' ? null : value;
    mark(item);
  };

  /** Where the Tab key stops. */
  let stop: HTMLElement | null = null;
  const stopAt = (item: HTMLElement | null) => {
    stop = item;
    for (const el of all()) {
      const tabIndex = el === item ? 0 : -1;
      if (el.tabIndex !== tabIndex || !el.hasAttribute('tabindex')) el.tabIndex = tabIndex;
    }
  };

  const sync = () => {
    tree.setAttribute('role', 'tree');
    const items = all();
    for (const item of items) {
      item.setAttribute('role', 'treeitem');
      const branch = childOf(item, 'ul');
      const row = rowOf(item);
      // One stop of the Tab key for the whole tree: Enter follows the link of its item
      row.querySelector('a[href]')?.setAttribute('tabindex', '-1');
      if (!branch) continue;
      branch.setAttribute('role', 'group');
      if (!isBranch(item)) item.setAttribute('aria-expanded', 'false');
      if (row === item || item.hasAttribute('aria-label') || item.hasAttribute('aria-labelledby')) continue;
      // Otherwise its name would be the one of everything inside
      row.id ||= nextId('tree-row', prefix);
      item.setAttribute('aria-labelledby', row.id);
    }
    if (awaited !== null) setValue(awaited);
    const first = chosen() ?? items[0] ?? null;
    const last = stop && items.includes(stop) ? stop : first;
    stopAt(last && (hiddenBy(last) ?? last));
  };
  sync();

  const setOpen = (item: HTMLElement, open: boolean) => {
    if (!isBranch(item) || isOpen(item) === open) return;
    item.setAttribute('aria-expanded', String(open));
    emitState<TreeOpenDetail>(tree, 'openchange', { ...detailOf(item), open }, options.onOpenChange);
  };
  const choose = (item: HTMLElement) => {
    if (isOff(item)) return;
    setOpen(item, !isOpen(item));
    const isNew = item !== chosen();
    awaited = null;
    mark(item);
    if (isNew) emitValue(tree, 'change', detailOf(item), options.onChange);
  };

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element;
    const item = itemOf(target);
    // A button that the page has put in a row does its own thing
    if (!item || target.closest('button, input, select, textarea')) return;
    stopAt(item);
    if (target.closest(sel('tree-chevron', prefix)) && isBranch(item)) {
      if (!isOff(item)) setOpen(item, !isOpen(item));
    } else choose(item);
  };

  const typeahead = createTypeahead((item) => readableText(rowOf(item)));
  const onKeyDown = (e: KeyboardEvent) => {
    const item = e.target as HTMLElement;
    if (e.defaultPrevented || itemOf(item) !== item || e.altKey || e.ctrlKey || e.metaKey) return;
    const items = visible();
    const at = items.indexOf(item);
    const [inwards, outwards] = isRtl(tree) ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    let to: HTMLElement | null | undefined;

    if (e.key === 'ArrowDown') to = items[at + 1];
    else if (e.key === 'ArrowUp') to = items[at - 1];
    else if (e.key === 'Home') to = items[0];
    else if (e.key === 'End') to = items.at(-1);
    else if (e.key === inwards) {
      if (isOpen(item)) to = item.querySelector<HTMLElement>(itemSel);
      else if (!isOff(item)) setOpen(item, true);
    } else if (e.key === outwards) {
      if (!isOpen(item)) to = parentOf(item);
      else if (!isOff(item)) setOpen(item, false);
    } else if (e.key === '*') {
      for (const el of all()) if (parentOf(el) === parentOf(item) && !isOff(el)) setOpen(el, true);
    } else {
      const found = typeahead.find(e, items, at);
      if (found !== null) to = items[found];
      else if (e.key === 'Enter' || e.key === ' ') {
        const link = rowOf(item).querySelector<HTMLElement>('a[href]');
        if (link && !isOff(item)) link.click();
        else choose(item);
      } else return;
    }
    e.preventDefault();
    to?.focus();
  };
  const onFocusIn = (e: FocusEvent) => {
    const item = itemOf(e.target);
    if (item && item !== stop) stopAt(item);
  };

  tree.addEventListener('click', onClick);
  tree.addEventListener('keydown', onKeyDown);
  tree.addEventListener('focusin', onFocusIn);
  const observer = new MutationObserver(sync);
  observer.observe(tree, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-expanded'] });
  const dispose = () => {
    observer.disconnect();
    typeahead.reset();
    tree.removeEventListener('click', onClick);
    tree.removeEventListener('keydown', onKeyDown);
    tree.removeEventListener('focusin', onFocusIn);
    release(tree, 'tree');
  };
  return Object.assign(dispose, {
    getValue: () => {
      const item = chosen();
      return item ? detailOf(item).value : (awaited ?? '');
    },
    setValue: (value: string) => {
      stop = null;
      setValue(value);
      sync();
    },
  });
}
