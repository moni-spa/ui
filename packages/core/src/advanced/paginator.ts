/** Goes through a long list, page by page. */
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { muteInnerEvents } from '../forms/value.ts';
import { ICON_NEXT, ICON_PREV, svgIcon } from '../icons/svg.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix } from '../prefix.ts';
import { clamp } from './math.ts';
import { iconBtn } from './picker-parts.ts';
import { pageCountOf, pageNumbers, resized, sizesOf } from './table-model.ts';

export interface PaginatorState {
  /** From 1. */
  page: number;
  /** Things on each page. By default, 10. */
  pageSize: number;
  /** How many there are in all. */
  count: number;
}

export interface PaginatorOptions extends EnhanceOptions, Partial<PaginatorState> {
  /** Sizes of page to choose from: `[10, 25, 50]`; in HTML, `"10 25 50"`. */
  pageSizes?: readonly number[];
  /** Shows the numbers of the pages too, to jump to one. */
  numbers?: boolean;
  /** Another page, or another size. */
  onChange?: (detail: PaginatorDetail) => void;
}

/** Detail of the `change` event of a paginator. */
export interface PaginatorDetail extends PaginatorState {
  pageCount: number;
}

export type PaginatorHandle = (() => void) & {
  getState: () => PaginatorState;
  /** Changes what it is told, and leaves the rest. Fires no event. */
  setState: (state: Partial<PaginatorState>) => void;
};

/**
 * Fills a `.mn-paginator`: what is in view, the buttons to go on and back, and, if asked for, the numbers of the
 * pages and the sizes to choose from. It fires `change` with a `PaginatorDetail`.
 */
export function enhancePaginator(el: HTMLElement, options: PaginatorOptions = {}): PaginatorHandle {
  const prefix = options.prefix ?? getPrefix();
  const { numbers, ...given } = readOptions(
    el,
    options,
    { page: 1, pageSize: 10, count: 0, pageSizes: Array, numbers: false },
    prefix,
  );
  let state: PaginatorState = { page: given.page, pageSize: given.pageSize, count: given.count };
  if (!claim(el, 'paginator')) return Object.assign(() => {}, { getState: () => state, setState: () => {} });

  const labels = getLabels();
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, ...inside: Array<Node | string>): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);
    node.append(...inside);
    return node;
  };
  const range = make('span');
  range.setAttribute('aria-live', 'polite');

  const go = (change: Partial<PaginatorState>) => {
    state = { ...state, ...change };
    render();
    emitValue<PaginatorDetail>(el, 'change', { ...state, pageCount: pageCountOf(state.count, state.pageSize) }, options.onChange);
  };
  const turn = (icon: string, label: string, step: number) => {
    const btn = iconBtn(prefix, 's', label);
    btn.append(svgIcon(icon, true));
    // At the end it stays where it is, off: a button that went away would take the focus with it
    btn.addEventListener('click', () => btn.getAttribute('aria-disabled') !== 'true' && go({ page: state.page + step }));
    return btn;
  };
  const before = turn(ICON_PREV, labels.prevPage, -1);
  const after = turn(ICON_NEXT, labels.nextPage, 1);
  const list = make('span');
  list.className = cls('paginator-pages', prefix);
  const controls = make('div', range, before, ...(numbers ? [list] : []), after);
  controls.className = cls('paginator-controls', prefix);
  const buttons = new Map<number, HTMLButtonElement>();
  const numberOf = (page: number) => {
    let btn = buttons.get(page);
    if (!btn) {
      btn = iconBtn(prefix, 's', labels.page(page));
      btn.textContent = String(page);
      btn.addEventListener('click', () => page !== state.page && go({ page }));
      buttons.set(page, btn);
    }
    const isCurrent = page === state.page;
    btn.setAttribute(dataAttr('variant', prefix), isCurrent ? 'tonal' : 'standard');
    if (isCurrent) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
    return btn;
  };

  const sizes = sizesOf(given.pageSizes, state.pageSize);
  const select = make('select');
  const stops: Array<() => void> = [];
  if (sizes.length > 1) {
    select.append(...sizes.map((size) => make('option', String(size))));
    select.addEventListener('change', () => go(resized(state, Number(select.value))));
    stops.push(muteInnerEvents(select));
  }

  function render() {
    const { count, pageSize } = state;
    const pageCount = pageCountOf(count, pageSize);
    const page = clamp(state.page, 1, pageCount);
    state = { ...state, page };
    const text = labels.pageRange(count ? (page - 1) * pageSize + 1 : 0, Math.min(count, page * pageSize), count);
    if (range.textContent !== text) range.textContent = text;
    before.setAttribute('aria-disabled', String(page <= 1));
    after.setAttribute('aria-disabled', String(page >= pageCount));
    select.value = String(pageSize);
    if (!numbers) return;
    const hadFocus = list.contains(document.activeElement);
    list.replaceChildren(
      ...pageNumbers(page, pageCount).map((number) => {
        if (number) return numberOf(number);
        const gap = make('span', '…');
        gap.setAttribute('aria-hidden', 'true');
        return gap;
      }),
    );
    if (hadFocus) buttons.get(page)!.focus({ preventScroll: true });
  }

  const nodes = [...(sizes.length > 1 ? [make('label', make('span', labels.perPage), select)] : []), controls];
  el.append(...nodes);
  render();

  return Object.assign(
    () => {
      for (const stop of stops) stop();
      for (const node of nodes) node.remove();
      release(el, 'paginator');
    },
    {
      getState: () => state,
      setState: (next: Partial<PaginatorState>) => {
        state = { ...state, ...next };
        render();
      },
    },
  );
}
