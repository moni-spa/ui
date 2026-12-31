import { announce, optionsOf } from '../a11y/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState, emitValue, type OpenDetail } from '../events.ts';
import { muteInnerEvents } from '../forms/value.ts';
import { ICON_SEARCH, svgIcon } from '../icons/svg.ts';
import { whenGone } from '../overlays/gone.ts';

export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  description?: string;
  shortcut?: string;
  keywords?: readonly string[];
  disabled?: boolean;
}

/** Detail of the `select` event of a command palette. */
export interface CommandPaletteDetail {
  id: string;
  label: string;
  group: string;
  item?: CommandItem;
}

export interface CommandPaletteOptions extends EnhanceOptions {
  /** Key that opens it with Ctrl, or with ⌘ on a Mac. By default, `k`. With `false`, none. */
  shortcut?: string | false;
  /** Text of the empty box. */
  placeholder?: string;
  /** What it offers. By default, the `[role="option"]` inside it, together by their `data-mn-group`. */
  items?: readonly CommandItem[];
  /** What it says when it finds nothing. */
  emptyText?: string;
  /** A command has been chosen. */
  onSelect?: (detail: CommandPaletteDetail) => void;
  /** It has opened or closed, also with the keys. */
  onOpenChange?: (detail: OpenDetail) => void;
}

export type CommandPaletteHandle = (() => void) & {
  open: () => void;
  close: () => void;
  isOpen: () => boolean;
  setQuery: (query: string) => void;
  setItems: (items: readonly CommandItem[]) => void;
};

const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/**
 * A box that finds the commands of a page: a `.mn-command-palette`, which gets its `<dialog>`, or a
 * `<dialog class="mn-command-palette">`, which a button can open with `command="show-modal"`. It opens with
 * Ctrl + K, or ⌘ K on a Mac, finds the words in any order and with or without their accents, and the arrows, Home,
 * End and Enter go through what is left. It fires `select` with a `CommandPaletteDetail`, and `openchange`.
 */
export function enhanceCommandPalette(container: HTMLElement, options: CommandPaletteOptions = {}): CommandPaletteHandle {
  const prefix = options.prefix ?? getPrefix();
  const noop = Object.assign(() => {}, {
    open: () => {},
    close: () => {},
    isOpen: () => false,
    setQuery: () => {},
    setItems: () => {},
  });
  if (!claim(container, 'command-palette')) return noop;

  const valAttr = dataAttr('value', prefix);
  const groupAttr = dataAttr('group', prefix);
  const keywordsAttr = dataAttr('keywords', prefix);
  const activeAttr = dataAttr('active', prefix);
  const { typeCommand, noResults, commandPalette } = getLabels();
  const { shortcut, placeholder, emptyText } = readOptions(
    container,
    options as { shortcut?: string; placeholder?: string; emptyText?: string },
    { shortcut: 'k', placeholder: typeCommand, emptyText: noResults },
    prefix,
  );
  const key = String(shortcut) === 'false' ? '' : shortcut.toLowerCase();

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = ''): HTMLElementTagNameMap[K] => {
    const el = document.createElement(tag);
    el.className = cls(name, prefix);
    el.textContent = text;
    return el;
  };

  const generated: Element[] = [];
  const ownDialog = container instanceof HTMLDialogElement ? container : container.querySelector('dialog');
  const dialog = ownDialog ?? make('dialog', 'dialog');
  dialog.classList.add(cls('dialog', prefix), cls('command-palette-dialog', prefix));
  if (!dialog.hasAttribute('closedby')) dialog.setAttribute('closedby', 'any');
  if (!dialog.hasAttribute('aria-label')) dialog.setAttribute('aria-label', commandPalette);

  // The commands that are already in the HTML
  const written = optionsOf(container, 'command-item', prefix);
  const ownInput = dialog.querySelector<HTMLInputElement>(sel('command-input', prefix)) ?? dialog.querySelector('input');
  const ownList = dialog.querySelector<HTMLElement>('[role="listbox"]');
  const isDrawn = !ownInput || !ownList;
  const input = isDrawn ? make('input', 'command-input') : ownInput;
  const list = isDrawn ? make('div', 'command-list') : ownList;
  const emptyEl = isDrawn ? make('div', 'command-empty', emptyText) : dialog.querySelector<HTMLElement>(sel('command-empty', prefix));

  if (isDrawn) {
    const header = make('div', 'command-header');
    input.type = 'search';
    input.placeholder = placeholder;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', placeholder);
    header.append(svgIcon(ICON_SEARCH), input);
    list.setAttribute('role', 'listbox');
    emptyEl!.hidden = true;
    generated.push(header, list, emptyEl!);
    dialog.append(...generated);
  }
  list.id ||= nextId('commands', prefix);
  if (!list.hasAttribute('aria-label')) list.setAttribute('aria-label', dialog.getAttribute('aria-label')!);
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-controls', list.id);

  if (!ownDialog) {
    container.append(dialog);
    generated.push(dialog);
  }

  const itemMap = new WeakMap<HTMLElement, CommandItem>();
  let activeIndex = -1;

  const nameItem = (el: HTMLElement, i: number) => (el.id ||= `${list.id}-${i}`);
  /** Puts the commands in the list, each one with the others of its group. */
  const place = (commands: readonly HTMLElement[]) => {
    const groups = new Map<string, HTMLElement>();
    commands.forEach((el, i) => {
      nameItem(el, i);
      const name = el.getAttribute(groupAttr) ?? '';
      let group = groups.get(name);
      if (!group) {
        groups.set(name, (group = make('div', 'command-group')));
        group.setAttribute('role', 'group');
        if (name) {
          group.setAttribute('aria-label', name);
          const heading = make('div', 'command-group-label', name);
          heading.setAttribute('aria-hidden', 'true');
          group.append(heading);
        }
      }
      group.append(el);
    });
    list.replaceChildren(...groups.values());
  };
  const draw = (item: CommandItem): HTMLElement => {
    const { id, label, group, description, shortcut: keys, keywords, disabled } = item;
    const el = make('div', 'command-item');
    el.setAttribute('role', 'option');
    el.setAttribute(valAttr, id);
    if (group) el.setAttribute(groupAttr, group);
    if (keywords?.length) el.setAttribute(keywordsAttr, keywords.join(' '));
    if (disabled) el.setAttribute('aria-disabled', 'true');
    el.append(make('span', 'command-item-label', label));
    if (description) el.append(make('span', 'command-item-desc', description));
    if (keys) el.append(make('kbd', 'command-shortcut', keys));
    itemMap.set(el, item);
    return el;
  };

  if (options.items) place(options.items.map(draw));
  else if (isDrawn) place(written);
  else written.forEach(nameItem);

  const allOptions = () => optionsOf(list, 'command-item', prefix);
  const visibleOptions = () =>
    allOptions().filter((el) => !el.hidden && el.getAttribute('aria-disabled') !== 'true');

  const setActive = (idx: number, reveal = true) => {
    const visible = visibleOptions();
    activeIndex = visible.length === 0 ? -1 : Math.max(0, Math.min(idx, visible.length - 1));
    allOptions().forEach((el) => el.removeAttribute(activeAttr));
    const current = activeIndex >= 0 ? visible[activeIndex] : undefined;
    if (current) {
      current.setAttribute(activeAttr, '');
      current.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', current.id);
      if (reveal) current.scrollIntoView?.({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
    for (const el of allOptions()) {
      if (el !== current) el.setAttribute('aria-selected', 'false');
    }
  };

  const applyFilter = (raw: string) => {
    const q = plain(raw.trim());
    const tokens = q ? q.split(/\s+/) : [];
    let visibleCount = 0;

    for (const el of allOptions()) {
      const haystack = plain(
        [
          el.textContent ?? '',
          el.getAttribute(valAttr) ?? '',
          el.getAttribute(groupAttr) ?? '',
          el.getAttribute(keywordsAttr) ?? '',
        ].join(' '),
      );
      const match = tokens.every((tok) => haystack.includes(tok));
      el.hidden = !match;
      if (match) visibleCount++;
    }

    // A group with nothing left takes its name away too
    for (const group of list.querySelectorAll<HTMLElement>('[role="group"]')) {
      const hasVisible = Array.from(group.querySelectorAll<HTMLElement>('[role="option"]')).some((o) => !o.hidden);
      group.hidden = !hasVisible;
    }

    if (emptyEl) emptyEl.hidden = visibleCount > 0;
    setActive(visibleCount > 0 ? 0 : -1);
    if (q) announce(visibleCount > 0 ? getLabels().optionsAvailable(visibleCount) : emptyText);
  };

  const selectOption = (el: HTMLElement) => {
    if (el.getAttribute('aria-disabled') === 'true') return;
    const item = itemMap.get(el);
    const labelEl = el.querySelector(sel('command-item-label', prefix));
    const detail: CommandPaletteDetail = {
      id: item?.id ?? el.getAttribute(valAttr) ?? (labelEl?.textContent ?? el.textContent ?? '').trim(),
      label: item?.label ?? (labelEl?.textContent ?? el.textContent ?? '').trim(),
      group: item?.group ?? el.getAttribute(groupAttr) ?? '',
      ...(item ? { item } : {}),
    };
    dialog.close();
    emitValue(container, 'select', detail, options.onSelect);
    look();
  };

  let isShown = false;
  /** Looks at whether it is open. The `close` event of the browser comes later, when it may be open again. */
  const look = () => {
    if (dialog.open === isShown) return;
    isShown = dialog.open;
    if (isShown) {
      input.value = '';
      applyFilter('');
      input.focus();
    }
    emitState(container, 'openchange', { open: isShown }, options.onOpenChange);
  };
  const open = () => {
    if (dialog.open) return;
    look();
    dialog.showModal();
    look();
  };
  const close = () => {
    if (dialog.open) dialog.close();
    look();
  };
  // Escape closes it, and a button can also open it, with `command="show-modal"`
  const observer = new MutationObserver(look);
  observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });

  const onInput = () => applyFilter(input.value);

  const onKeyDown = (e: KeyboardEvent) => {
    // The one that ends a composed word is not for the list
    if (e.isComposing) return;
    const visible = visibleOptions();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (visible.length) setActive((activeIndex + 1) % visible.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (visible.length) setActive((activeIndex - 1 + visible.length) % visible.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (visible.length) setActive(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (visible.length) setActive(visible.length - 1);
    } else if (e.key === 'Enter') {
      const active = activeIndex >= 0 ? visible[activeIndex] : undefined;
      if (active) {
        e.preventDefault();
        selectOption(active);
      }
    }
  };

  const onListClick = (e: MouseEvent) => {
    const opt = (e.target as Element | null)?.closest<HTMLElement>('[role="option"]');
    if (opt && list.contains(opt)) selectOption(opt);
  };

  // Not `pointerover`: it also fires when the keys scroll the list under a still pointer
  const onListMove = (e: PointerEvent) => {
    const opt = (e.target as Element | null)?.closest<HTMLElement>('[role="option"]');
    const idx = opt ? visibleOptions().indexOf(opt) : -1;
    if (idx >= 0 && idx !== activeIndex) setActive(idx, false);
  };

  const onGlobalKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.altKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== key) return;
    e.preventDefault();
    if (dialog.open) close();
    else open();
  };

  // Marking the text of the box fires a native `select`, which is not the one of a command
  const onNativeSelect = (e: Event) => e.stopPropagation();

  input.addEventListener('input', onInput);
  input.addEventListener('keydown', onKeyDown);
  input.addEventListener('select', onNativeSelect);
  const unmute = muteInnerEvents(input);
  list.addEventListener('click', onListClick);
  list.addEventListener('pointermove', onListMove);
  if (key) document.addEventListener('keydown', onGlobalKeyDown);

  applyFilter('');

  const dispose = () => {
    observer.disconnect();
    close();
    input.removeEventListener('input', onInput);
    input.removeEventListener('keydown', onKeyDown);
    input.removeEventListener('select', onNativeSelect);
    unmute();
    list.removeEventListener('click', onListClick);
    list.removeEventListener('pointermove', onListMove);
    document.removeEventListener('keydown', onGlobalKeyDown);
    if (isDrawn) container.append(...written);
    for (const el of generated.splice(0)) el.remove();
    release(container, 'command-palette');
  };

  return Object.assign(dispose, {
    open,
    close,
    isOpen: () => dialog.open,
    setQuery: (q: string) => {
      input.value = q;
      applyFilter(q);
    },
    setItems: (items: readonly CommandItem[]) => {
      place(items.map(draw));
      applyFilter(input.value);
    },
  });
}

/** Opens a palette once and says what has been chosen, or `null` if it closes without an answer. */
export function openCommandPalette(
  options: Omit<CommandPaletteOptions, 'onSelect' | 'onOpenChange' | 'shortcut'> & { items: readonly CommandItem[] },
): Promise<CommandItem | null> {
  const prefix = options.prefix ?? getPrefix();
  return new Promise((resolve) => {
    const host = document.createElement('div');
    host.className = cls('command-palette', prefix);
    document.body.appendChild(host);
    let settled = false;
    let handle: CommandPaletteHandle | null = null;
    const finish = (item: CommandItem | null) => {
      if (settled) return;
      settled = true;
      whenGone(host.querySelector('dialog')!, () => {
        handle?.();
        host.remove();
      });
      resolve(item);
    };
    handle = enhanceCommandPalette(
      host,
      {
        ...options,
        shortcut: false,
        onSelect: (detail) => finish(detail.item ?? { id: detail.id, label: detail.label, group: detail.group }),
        onOpenChange: ({ open }) => open || finish(null),
        prefix,
      },
    );
    handle.open();
  });
}
