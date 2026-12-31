/** A box to look for something, with what was looked for before and the results that match. */
import { announce, readableText } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { askFirst, emitValue } from '../events.ts';
import { muteInnerEvents, type ValueHandle, writeInto } from '../forms/value.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { fold, markMatches } from './match.ts';

export interface SearchViewOptions extends EnhanceOptions {
  /**
   * Which results stay while typing: the ones that have every word, or the ones that start with the text. With `none`
   * they all stay, because the page brings the right ones. By default, `contains`.
   */
  filterMode?: 'contains' | 'starts-with' | 'none';
  /** The text has changed, even by one letter. */
  onInput?: (detail: SearchViewInputDetail) => void;
  /** The text is settled: with Enter, on leaving the box, with a recent search or with the button that empties it. */
  onChange?: (detail: SearchViewInputDetail) => void;
  /** A result has been chosen. Return `false` to keep the view open. */
  onSelect?: (detail: SearchViewDetail) => boolean | void;
}

/** Detail of the `input` and `change` events. */
export interface SearchViewInputDetail {
  /** What is written. */
  value: string;
}

/** Detail of the `select` event. */
export interface SearchViewDetail {
  /** The row that has been pressed. */
  item: HTMLElement;
  /** Its `data-mn-value` or, without one, its title. */
  value: string;
  label: string;
}

/** Reads and writes the text of the box. */
export type SearchViewHandle = ValueHandle<string>;

/**
 * Makes an `.mn-search-view` work: a box, and under it the rows to choose from. What goes in `data-mn-recent` shows
 * while nothing is written, and what goes in `data-mn-empty`, when nothing matches. The arrows go from one result to
 * another, and a letter goes back to the box. It fires `input`, `change` and `select`; in a `<dialog>`, a result closes
 * it, unless `select` is canceled.
 */
export function enhanceSearchView(view: HTMLElement, options: SearchViewOptions = {}): SearchViewHandle {
  const prefix = options.prefix ?? getPrefix();
  const attr = (name: string) => dataAttr(name, prefix);
  const input = view.querySelector<HTMLInputElement>('input');
  const results = view.querySelector<HTMLElement>(sel('search-view-results', prefix));
  if (!input || !results || !claim(view, 'search-view')) {
    return Object.assign(() => {}, { getValue: () => '', setValue: () => {} });
  }
  const { filterMode } = readOptions(view, options, { filterMode: 'contains' }, prefix);
  const labels = getLabels();
  const isDialog = view instanceof HTMLDialogElement;
  const rowSel = `:is(${sel('list-item', prefix)}, ${sel('menu-item', prefix)})`;
  const recentSel = `[${attr('recent')}]`;

  if (isDialog) {
    // It opens ready to write in it, and a press outside closes it
    if (!view.querySelector('[autofocus]')) input.autofocus = true;
    if (!view.hasAttribute('closedby')) view.setAttribute('closedby', 'any');
    if (!view.matches('[aria-label], [aria-labelledby]')) view.setAttribute('aria-label', input.getAttribute('aria-label') ?? input.placeholder);
  }
  if (!input.hasAttribute('autocomplete')) input.autocomplete = 'off';

  const rows = () => Array.from(results.querySelectorAll<HTMLElement>(rowSel));
  /** What is pressed in a row: the row itself, or its first control. */
  const pressOf = (row: HTMLElement) => (row.matches('a, button, [tabindex]') ? row : row.querySelector<HTMLElement>('a[href], button'));
  const isRecent = (row: Element) => Boolean(row.closest(recentSel));
  const labelOf = (row: HTMLElement) => readableText(row.querySelector(sel('list-item-headline', prefix)) ?? pressOf(row) ?? row).trim();
  const valueOf = (row: HTMLElement) => row.getAttribute(attr('value')) ?? labelOf(row);
  /** What the arrows go through. */
  const stops = () =>
    rows()
      .filter((row) => row.getAttribute('aria-disabled') !== 'true' && !row.closest('[hidden]'))
      .map(pressOf)
      .filter((stop) => stop !== null && !stop.matches(':disabled')) as HTMLElement[];

  const notice = results.querySelector<HTMLElement>(`[${attr('empty')}]`) ?? document.createElement('p');
  const isOwn = !notice.isConnected;
  notice.setAttribute(attr('empty'), '');
  /** The page has not said what to show without results. */
  const isPlain = notice.childNodes.length === 0;
  const clearSel = `[${attr('clear')}]`;
  /** The one next to the text. The notice can have another. */
  const clear = view.querySelector<HTMLElement>(clearSel);

  /** The text has changed, and the user does not know yet how many results are left. */
  let isPending = false;
  /** Shows what goes with the text: the recent searches, the results that match, or that there are none. */
  const sift = (isSettled = true) => {
    const text = fold(input.value.trim());
    const words = filterMode === 'starts-with' ? [text] : text.split(/\s+/);
    const isBusy = results.getAttribute('aria-busy') === 'true';
    const recent = results.querySelector<HTMLElement>(recentSel);
    if (recent) recent.hidden = text !== '';

    const found: HTMLElement[] = [];
    for (const row of rows()) {
      if (isRecent(row)) continue;
      let fits = !recent || text !== '';
      if (fits && filterMode !== 'none') {
        const said = fold(filterMode === 'starts-with' ? labelOf(row) : `${readableText(row)} ${row.getAttribute(attr('keywords')) ?? ''}`);
        fits = filterMode === 'starts-with' ? said.startsWith(text) : words.every((word) => said.includes(word));
      }
      if (row.hidden === fits) row.hidden = !fits;
      if (fits) found.push(row);
    }
    for (const group of results.querySelectorAll<HTMLElement>('[role="group"]')) {
      const isEmpty = !Array.from(group.querySelectorAll<HTMLElement>(rowSel)).some((row) => !row.hidden);
      if (group.hidden !== isEmpty) group.hidden = isEmpty;
    }

    // The page may have replaced everything, and the notice with it
    if (isOwn && !notice.isConnected) results.append(notice);
    const says = isBusy ? labels.loading : labels.noResults;
    if (isPlain && notice.textContent !== says) notice.textContent = says;
    const isQuiet = found.length > 0 || text === '' || (isBusy && !isPlain);
    if (notice.hidden !== isQuiet) notice.hidden = isQuiet;
    if (clear && !results.contains(clear)) clear.hidden = input.value === '' || input.disabled;
    markMatches(view, text ? found : [], words, prefix, filterMode === 'starts-with');

    if (!isPending || isBusy || !isSettled) return;
    isPending = false;
    if (text) announce(found.length > 0 ? labels.resultsFound(found.length) : readableText(notice).trim(), 'polite');
  };

  const tell = (type: 'input' | 'change') =>
    emitValue<SearchViewInputDetail>(view, type, { value: input.value }, type === 'input' ? options.onInput : options.onChange);
  const onInput = () => {
    isPending = true;
    // The ones that the page has to bring are still those of the text before
    sift(filterMode !== 'none');
    tell('input');
  };
  const onChange = () => tell('change');
  /** Writes in the box for the user, and leaves them in it. */
  const write = (text: string) => {
    writeInto(input, text);
    input.focus();
    onInput();
    onChange();
  };

  const onClick = (e: MouseEvent) => {
    const target = e.target as Element;
    if (target.closest(clearSel)) {
      e.preventDefault();
      write('');
      return;
    }
    const row = target.closest<HTMLElement>(rowSel);
    const press = row && results.contains(row) ? pressOf(row) : null;
    // Another button in the row does its own thing
    if (!row || !press?.contains(target) || row.getAttribute('aria-disabled') === 'true') return;
    if (isRecent(row)) {
      write(valueOf(row));
      return;
    }
    const isDone = askFirst<SearchViewDetail>(view, 'select', { item: row, value: valueOf(row), label: labelOf(row) }, options.onSelect);
    if (isDone && isDialog && view.open) view.close();
  };
  /** The box keeps the focus, and a phone its keyboard. */
  const onMouseDown = (e: MouseEvent) => (e.target as Element).closest(clearSel) && e.preventDefault();

  const onKeyDown = (e: KeyboardEvent) => {
    // The key that ends a composed word is not for the results
    if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const all = stops();
    const at = all.indexOf(e.target as HTMLElement);
    let to: HTMLElement | undefined;
    if (e.target === input) {
      if (e.key === 'ArrowDown') to = all[0];
    } else if (at < 0) return;
    else if (e.key === 'ArrowDown') to = all[at + 1];
    else if (e.key === 'ArrowUp') to = all[at - 1] ?? input;
    else if (e.key === 'Home') to = all[0];
    else if (e.key === 'End') to = all.at(-1);
    // Without stopping the key, which goes on to write in the box
    else if ((e.key.length === 1 && e.key !== ' ') || e.key === 'Backspace') return input.focus();
    if (!to) return;
    e.preventDefault();
    to.focus();
  };
  /** Selecting the text of the box fires a native `select`, which is not the one of a result. */
  const onNativeSelect = (e: Event) => e.stopPropagation();
  /** The page may have written in the box while it was closed. */
  const onFocus = () => sift();
  const onClose = () => markMatches(view, [], [], prefix);

  input.addEventListener('input', onInput);
  input.addEventListener('change', onChange);
  input.addEventListener('select', onNativeSelect);
  input.addEventListener('focus', onFocus);
  const unmute = muteInnerEvents(input);
  view.addEventListener('mousedown', onMouseDown);
  view.addEventListener('click', onClick);
  view.addEventListener('keydown', onKeyDown);
  view.addEventListener('close', onClose);
  // The results can come later, and the marks do not follow a text that has been written again
  const observer = new MutationObserver(() => sift());
  observer.observe(results, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['aria-busy'] });
  sift();

  return Object.assign(
    () => {
      observer.disconnect();
      input.removeEventListener('input', onInput);
      input.removeEventListener('change', onChange);
      input.removeEventListener('select', onNativeSelect);
      input.removeEventListener('focus', onFocus);
      unmute();
      view.removeEventListener('mousedown', onMouseDown);
      view.removeEventListener('click', onClick);
      view.removeEventListener('keydown', onKeyDown);
      view.removeEventListener('close', onClose);
      onClose();
      if (isOwn) notice.remove();
      release(view, 'search-view');
    },
    {
      getValue: () => input.value,
      setValue: (text: string) => {
        if (input.value !== text) writeInto(input, text);
        sift();
      },
    },
  );
}
