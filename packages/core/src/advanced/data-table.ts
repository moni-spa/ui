/** Table that sorts, searches, goes page by page, and lets the user choose rows and columns. */
import { claim, release } from '../enhancers/claim.ts';
import { enhanceMenu } from '../enhancers/menu.ts';
import { emitValue } from '../events.ts';
import { muteInnerEvents } from '../forms/value.ts';
import { ICON_COLUMNS, ICON_SEARCH, ICON_SORT, svgIcon } from '../icons/svg.ts';
import { localeOf } from '../locale.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, nextId, sel } from '../prefix.ts';
import { enhancePaginator, type PaginatorHandle } from './paginator.ts';
import { iconBtn } from './picker-parts.ts';
import { changed, type DataTableState, exact, FIRST_STATE, nextSort, readerOf, type RowReader, toggled, type TableView, valueOf, viewOf } from './table-model.ts';

export type { DataTableState, SortDirection } from './table-model.ts';

/** A row, with a value for the `key` of each column. */
export type DataTableRow = Record<string, unknown>;

export interface DataTableColumn<Row extends object = DataTableRow> {
  /** Tells the column from the rest, and names its value in each row. */
  key: string;
  label: string;
  /** Its header sorts the rows. By default, it does. */
  sortable?: boolean;
  /** Its values are numbers: they line up at the end, and sort by amount. */
  numeric?: boolean;
  /** The user can put it away, with `columnMenu`. By default, they can. */
  hideable?: boolean;
  /** What it sorts and searches by, when it is not the value in `key`. */
  value?: (row: Row) => unknown;
  /** What goes in the cell, when it is not that value as it is: a text, or a node. */
  render?: (row: Row) => string | Node | null | undefined;
}

/** What the user has just done. */
export type DataTableReason = 'search' | 'sort' | 'select' | 'page' | 'columns';

/** Detail of the `change` event of a table: how it is now, and why. */
export interface DataTableDetail extends DataTableState {
  reason: DataTableReason;
  /** Rows that match, on every page. */
  count: number;
  pageCount: number;
}

export interface DataTableOptions<Row extends object = DataTableRow> extends EnhanceOptions {
  /** The columns and the rows, when the table is not in the HTML. */
  columns?: readonly DataTableColumn<Row>[];
  rows?: readonly Row[];
  /** What tells a row from the rest. By default, its `id`; without one, its position does. */
  rowKey?: string;
  /** Puts a search bar over it. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Puts a checkbox on each row, and one for all of them. */
  selectable?: boolean;
  /** Rows on each page. By default, the first of `pageSizes`, or all of them. */
  pageSize?: number;
  /** Sizes of page to choose from: `[10, 25, 50]`; in HTML, `"10 25 50"`. */
  pageSizes?: readonly number[];
  /** Puts a button with the list of columns, to put some away. */
  columnMenu?: boolean;
  /**
   * How many rows there are on a server that searches, sorts and cuts them. The table then shows the ones it is
   * given, and `change` says which ones to bring.
   */
  total?: number;
  /** The rows are on their way. */
  loading?: boolean;
  /** Text without any row to show. */
  emptyText?: string;
  /** Where to start. */
  state?: Partial<DataTableState>;
  onChange?: (detail: DataTableDetail) => void;
}

export type DataTableHandle<Row extends object = DataTableRow> = (() => void) & {
  getState: () => DataTableState;
  /** Changes what it is told, and leaves the rest. Fires no event. */
  setState: (state: Partial<DataTableState>) => void;
  /** Other rows for a table made from `columns`; with `total`, how many the server has. What the user has done stays. */
  setRows: (rows: readonly Row[], total?: number) => void;
  setLoading: (loading: boolean) => void;
  /** Looks at the rows again: the ones of the HTML, or what `render` gives. */
  refresh: () => void;
};

/** A row: an element of the page, or a value to make it from. */
interface Item<Row> {
  id: string;
  tr?: HTMLTableRowElement;
  row?: Row;
}

const textOf = (el: Element | undefined): string => (el?.textContent ?? '').trim();
/** Its rows, also in the pages of a test, where a part of a table may not know them. */
const rowsIn = (part: Element | null) => Array.from(part?.children ?? []) as HTMLTableRowElement[];

/**
 * Makes a `.mn-data-table` work, with the table inside it or with one made from `columns` and `rows`. It fires a
 * single event, `change`, with a `DataTableDetail`.
 *
 * In HTML, `data-mn-value` is the id of a `<tr>` or what a `<td>` sorts by, `data-mn-key` names the column of a
 * `<th>`, and `data-mn-sortable="false"` or `data-mn-hideable="false"` leave it out.
 */
export function enhanceDataTable<Row extends object = DataTableRow>(
  container: HTMLElement,
  options: DataTableOptions<Row> = {},
): DataTableHandle<Row> {
  const prefix = options.prefix ?? getPrefix();
  const inert = Object.assign(() => {}, {
    getState: (): DataTableState => ({ ...FIRST_STATE }),
    setState: () => {},
    setRows: () => {},
    setLoading: () => {},
    refresh: () => {},
  });
  const inHtml = container.querySelector('table');
  const columns = inHtml ? null : (options.columns ?? []);
  if (!(inHtml?.tBodies[0] || columns?.length) || !claim(container, 'data-table')) return inert;

  const labels = getLabels();
  const attr = (name: string) => dataAttr(name, prefix);
  const valueAttr = attr('value');
  const emptyAttr = attr('empty-row');
  const waitAttr = attr('waiting-row');
  const { total, loading, searchable, searchPlaceholder, selectable, pageSizes, columnMenu, emptyText, rowKey, pageSize } = readOptions(
    container,
    options,
    {
      rowKey: 'id',
      searchable: false,
      searchPlaceholder: String,
      selectable: false,
      pageSize: 0,
      pageSizes: Array,
      columnMenu: false,
      total: Number,
      loading: false,
      emptyText: String,
    },
    prefix,
  );

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...inside: Array<Node | string>): HTMLElementTagNameMap[K] => {
    const el = document.createElement(tag);
    if (className) el.className = className.split(' ').map((name) => cls(name, prefix)).join(' ');
    el.append(...inside);
    return el;
  };
  /** What has to be undone, in the order it was done. */
  const undo: Array<() => void> = [];
  /** Something of its own, that leaves with it. */
  const own = <El extends Element>(el: El): El => {
    undo.push(() => el.remove());
    return el;
  };
  const on = (el: HTMLElement, type: string, listener: (e: Event) => void) => {
    el.addEventListener(type, listener);
    undo.push(() => el.removeEventListener(type, listener));
  };

  /* The table: the one of the HTML, or one made from the columns */

  let table = inHtml!;
  if (columns) {
    const head = make('tr');
    for (const { key, label, numeric, sortable, hideable } of columns) {
      const th = make('th', numeric ? 'table-num' : '', label);
      th.scope = 'col';
      th.setAttribute(attr('key'), key);
      if (sortable === false) th.setAttribute(attr('sortable'), 'false');
      if (hideable === false) th.setAttribute(attr('hideable'), 'false');
      head.append(th);
    }
    table = make('table', 'table', make('thead', '', head), make('tbody'));
    const region = own(make('div', 'table-container', table));
    region.setAttribute('role', 'region');
    region.tabIndex = 0;
    const name = container.getAttribute('aria-label');
    region.setAttribute('aria-label', name || labels.dataTable);
    // Only something with a role can have a name
    if (name && !container.hasAttribute('role')) {
      container.setAttribute('role', 'group');
      undo.push(() => container.removeAttribute('role'));
    }
    container.append(region);
  }
  const tbody = table.tBodies[0]!;
  const region = table.closest<HTMLElement>(sel('table-container', prefix)) ?? table;
  const [headRow] = rowsIn(table.tHead);
  const headers = Array.from(headRow?.cells ?? []);
  const keyOf = (th: HTMLElement) => th.getAttribute(attr('key')) || textOf(th);
  const keys = headers.map(keyOf);
  const names = headers.map(textOf);

  /* The rows */

  let items: Item<Row>[] = [];
  let remote = total;
  let isLoading = loading;
  const checks = new WeakMap<HTMLTableRowElement, HTMLInputElement>();
  const cellsOf = (tr: HTMLTableRowElement) => Array.from(tr.cells).slice(checks.has(tr) ? 1 : 0);
  const isRow = (tr: HTMLTableRowElement) => !tr.hasAttribute(emptyAttr) && !tr.hasAttribute(waitAttr);

  const newCheck = (tag: 'td' | 'th', label: string) => {
    const check = make('input');
    check.type = 'checkbox';
    check.setAttribute('aria-label', label);
    return { check, cell: make(tag, 'data-table-check-cell', make('label', 'checkbox', check)) };
  };
  const addCheck = (item: Item<Row>) => {
    const tr = item.tr!;
    if (!selectable || checks.has(tr)) return;
    const { check, cell } = newCheck('td', labels.selectRow(textOf(tr.cells[0]) || item.id));
    tr.prepend(cell);
    checks.set(tr, check);
  };

  const data = columns && readerOf(columns);
  const isNumeric = (key: string) => headers[keys.indexOf(key)]?.classList.contains(cls('table-num', prefix)) ?? false;
  const reader: RowReader<Item<Row>> = data
    ? { ...data, value: ({ row }, key) => data.value(row!, key), texts: ({ row }) => data.texts(row!) }
    : {
        keys,
        isNumeric,
        value({ tr }, key) {
          const cell = cellsOf(tr!)[keys.indexOf(key)];
          const given = cell?.getAttribute(valueAttr);
          return given ? (isNumeric(key) ? exact(given) : given) : textOf(cell);
        },
        texts: ({ tr }) => cellsOf(tr!).map(textOf),
      };

  /** Writes the cells of a row made from a value. One that has not changed stays as it is, with whatever has the focus. */
  const written = new WeakMap<HTMLTableRowElement, Row>();
  const write = (item: Item<Row>) => {
    if (!columns) return;
    const tr = (item.tr ??= make('tr'));
    if (written.get(tr) === item.row) return;
    written.set(tr, item.row!);
    const cells = cellsOf(tr);
    columns.forEach((column, i) => {
      const cell = cells[i] ?? tr.insertCell();
      if (column.numeric) cell.className = cls('table-num', prefix);
      const content = column.render ? column.render(item.row!) : valueOf(item.row!, column);
      if (content instanceof Node) cell.replaceChildren(content);
      else {
        const text = content === undefined || content === null ? '' : String(content);
        if (cell.childElementCount > 0 || cell.textContent !== text) cell.textContent = text;
      }
    });
  };
  /** The rows of the HTML. They may be sorted now: the known ones keep the place they had at first, and the new ones go last. */
  const readRows = () => {
    const rows = rowsIn(tbody).filter(isRow);
    const known = new Map(items.map((item) => [item.tr, item]));
    const used = new Set(rows.map((tr) => known.get(tr)?.id));
    let next = 0;
    const idOf = (tr: HTMLTableRowElement) => {
      let id = tr.getAttribute(valueAttr) || tr.id;
      while (!id || used.has(id)) id = String(next++);
      used.add(id);
      return id;
    };
    const found = rows.map((tr) => known.get(tr) ?? { id: idOf(tr), tr });
    // The order of a server is the one they come in
    if (remote === undefined) items = [...items.filter((item) => found.includes(item)), ...found.filter(({ tr }) => !known.has(tr))];
    else items = found;
    items.forEach(addCheck);
  };
  /** Other values. A row that stays keeps its element. */
  const takeRows = (rows: readonly Row[]) => {
    const before = new Map(items.map(({ id, tr }) => [id, tr]));
    items = rows.map((row, i) => {
      const id = String((row as DataTableRow)[rowKey] ?? i);
      const tr = before.get(id);
      before.delete(id);
      return { id, row, tr };
    });
    for (const tr of before.values()) tr?.remove();
  };
  if (columns) takeRows(options.rows ?? []);
  else readRows();

  let checkAll: HTMLInputElement | null = null;
  if (selectable && headRow) {
    const { check, cell } = newCheck('th', labels.selectAllRows);
    cell.scope = 'col';
    headRow.prepend(own(cell));
    checkAll = check;
    for (const row of rowsIn(table.tFoot)) row.prepend(own(make('td')));
  }

  /* What the user has done so far */

  let state: DataTableState = {
    ...FIRST_STATE,
    pageSize: pageSize || Number(pageSizes?.[0] ?? 0),
    selected: items.filter(({ tr }) => tr?.getAttribute('aria-selected') === 'true').map(({ id }) => id),
    hiddenColumns: headers.flatMap((th, i) => (th.hidden ? keys[i]! : [])),
    ...options.state,
  };
  let view: TableView<Item<Row>>;

  /* Over the table: the search bar, how many match, and the list of columns */

  const search = searchable ? make('input') : null;
  const status = make('span', 'data-table-count');
  status.setAttribute('role', 'status');
  const menu = columnMenu ? make('div', 'menu') : null;
  if (search || menu) {
    const given = container.querySelector(sel('data-table-toolbar', prefix));
    const bar = given ?? own(make('div', 'data-table-toolbar'));
    if (!given) container.prepend(bar);
    if (search) {
      search.type = 'search';
      search.placeholder = searchPlaceholder ?? labels.filterRows;
      search.setAttribute('aria-label', search.placeholder);
      search.value = state.query;
      undo.push(muteInnerEvents(search));
      bar.prepend(own(make('label', 'search-bar', svgIcon(ICON_SEARCH), search, status)));
    }
    if (menu) {
      const button = iconBtn(prefix, 's', labels.columns);
      button.append(svgIcon(ICON_COLUMNS));
      menu.id = nextId('columns', prefix);
      menu.setAttribute('popover', 'auto');
      menu.setAttribute(attr('placement'), 'bottom-end');
      button.setAttribute('popovertarget', menu.id);
      menu.append(
        ...headers.flatMap((th, i) => {
          if (!names[i] || th.getAttribute(attr('hideable')) === 'false') return [];
          const item = make('button', 'menu-item', names[i]!);
          item.type = 'button';
          item.setAttribute('role', 'menuitemcheckbox');
          item.setAttribute(valueAttr, keys[i]!);
          return item;
        }),
      );
      bar.append(own(button), own(menu));
      undo.push(
        enhanceMenu(menu, {
          prefix,
          onChange: ({ item, checked }) => act('columns', { hiddenColumns: toggled(state.hiddenColumns, [item.getAttribute(valueAttr)!], !checked) }),
        }),
        muteInnerEvents(menu),
      );
    }
  }

  /* Under it: the pages */

  const foot = make('div', 'paginator');
  let pages: PaginatorHandle | null = null;
  const syncPages = () => {
    const { pageSize } = state;
    foot.hidden = pageSize <= 0;
    if (foot.hidden) return;
    if (!pages) {
      container.append(own(foot));
      pages = enhancePaginator(foot, { prefix, pageSizes, pageSize, onChange: ({ page, pageSize }) => act('page', { page, pageSize }) });
      undo.push(pages, muteInnerEvents(foot));
    }
    pages.setState({ page: view.page, pageSize, count: view.count });
  };

  /* Instead of the rows: that there are none, or that they are on their way */

  const lines = headers.length + (checkAll ? 1 : 0);
  let emptyRow = tbody.querySelector<HTMLTableRowElement>(`[${emptyAttr}]`);
  if (emptyRow) {
    const { hidden } = emptyRow;
    undo.push(() => (last.hidden = hidden));
  } else {
    const cell = make('td', 'data-table-empty', emptyText ?? labels.noResults);
    cell.colSpan = Math.max(1, lines);
    emptyRow = own(make('tr', '', cell));
    emptyRow.setAttribute(emptyAttr, '');
    tbody.append(emptyRow);
  }
  const last = emptyRow;
  let waiting: HTMLTableRowElement[] = [];
  const showWaiting = (count: number) => {
    if (waiting.length === count) return;
    for (const tr of waiting) tr.remove();
    waiting = Array.from({ length: count }, () => {
      const tr = make('tr', '', ...Array.from({ length: lines }, (_, i) => make('td', checkAll && i === 0 ? 'data-table-check-cell' : '', make('span', 'skeleton'))));
      tr.setAttribute(waitAttr, '');
      tr.setAttribute('aria-hidden', 'true');
      return tr;
    });
    last.before(...waiting);
  };

  const syncSelection = () => {
    const chosen = new Set(state.selected);
    for (const { id, tr } of items) {
      if (!tr || !(selectable || tr.hasAttribute('aria-selected') || chosen.has(id))) continue;
      tr.setAttribute('aria-selected', String(chosen.has(id)));
      const check = checks.get(tr);
      if (check) check.checked = chosen.has(id);
    }
    if (!checkAll) return;
    const count = view.matching.filter(({ id }) => chosen.has(id)).length;
    checkAll.checked = count > 0 && count === view.matching.length;
    checkAll.indeterminate = count > 0 && count < view.matching.length;
  };

  /** Puts the rows in that order. Moving one takes the focus away from what is inside, so it is given back. */
  const place = (rows: HTMLTableRowElement[]) => {
    const focused = tbody.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    let after: Element = last;
    for (const tr of rows.reverse()) {
      if (tr.nextElementSibling !== after) tbody.insertBefore(tr, after);
      after = tr;
    }
    if (focused?.isConnected && focused !== document.activeElement) focused.focus({ preventScroll: true });
  };

  /** The columns that each row has put away, so as not to go through all of its cells every time. */
  const cutAs = new WeakMap<HTMLTableRowElement, string>();
  const hideCells = () => {
    const cut = state.hiddenColumns.join();
    for (const tr of [...items.flatMap(({ tr }) => tr ?? []), ...waiting, ...rowsIn(table.tFoot)]) {
      // One with cells that take several columns is of the page
      if ((cutAs.get(tr) ?? '') === cut || tr.cells.length !== lines) continue;
      cutAs.set(tr, cut);
      headers.forEach((th, i) => (tr.cells[i + (checkAll ? 1 : 0)]!.hidden = th.hidden));
    }
  };

  function render() {
    view = viewOf(items, state, reader, { locale: localeOf(container), total: remote });
    const { shown, matching, count } = view;
    // Without rows yet, there is no knowing whether the page it was asked for exists
    if (count > 0 && !isLoading) state = { ...state, page: view.page };
    const isShown = new Set(shown);
    showWaiting(isLoading && shown.length === 0 ? Math.min(state.pageSize || 5, 8) : 0);
    if (columns) {
      for (const item of items) {
        if (isShown.has(item)) continue;
        item.tr?.remove();
        item.tr = undefined;
      }
      for (const item of shown) {
        write(item);
        addCheck(item);
      }
      place(shown.map(({ tr }) => tr!));
    } else {
      const matches = new Set(matching);
      for (const item of items) item.tr!.hidden = !isShown.has(item);
      place([...matching, ...items.filter((item) => !matches.has(item))].map(({ tr }) => tr!));
    }
    last.hidden = shown.length > 0 || waiting.length > 0;
    if (isLoading) region.setAttribute('aria-busy', 'true');
    else region.removeAttribute('aria-busy');

    headers.forEach((th, i) => {
      th.hidden = state.hiddenColumns.includes(keys[i]!);
      if (th.querySelector(sel('table-sort', prefix))) th.setAttribute('aria-sort', keys[i] === state.sortKey ? state.sortDirection : 'none');
    });
    hideCells();
    const shownColumns = headers.filter((th) => !th.hidden);
    for (const item of menu?.children ?? []) {
      const isOn = !state.hiddenColumns.includes(item.getAttribute(valueAttr)!);
      item.setAttribute('aria-checked', String(isOn));
      // The last one stays: a table without columns says nothing
      item.setAttribute('aria-disabled', String(isOn && shownColumns.length === 1));
    }

    const found = state.query && !isLoading ? (count > 0 ? labels.rowsFound(count) : labels.noResults) : '';
    if (status.textContent !== found) status.textContent = found;
    if (search && search.value.trim() !== state.query) search.value = state.query;
    syncPages();
    syncSelection();
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const act = (reason: DataTableReason, change: Partial<DataTableState>) => {
    state = { ...state, ...change };
    const isAsking = remote !== undefined && reason !== 'select' && reason !== 'columns';
    if (isAsking) isLoading = true;
    render();
    const tell = () => emitValue<DataTableDetail>(container, 'change', { ...state, reason, count: view.count, pageCount: view.pageCount }, options.onChange);
    clearTimeout(timer);
    // A server is not asked at each letter
    if (isAsking && reason === 'search') timer = setTimeout(tell, 250);
    else tell();
  };
  undo.push(() => clearTimeout(timer));

  /* What the user does */

  headers.forEach((th, i) => {
    if (!names[i] || th.getAttribute(attr('sortable')) === 'false' || th.querySelector('button, a, input, select')) return;
    const arrow = svgIcon(ICON_SORT);
    const button = make('button', 'table-sort', ...th.childNodes, arrow);
    button.type = 'button';
    th.append(button);
    button.addEventListener('click', () => act('sort', nextSort(state, keys[i]!)));
    undo.push(() => {
      arrow.remove();
      button.replaceWith(...button.childNodes);
      th.removeAttribute('aria-sort');
    });
  });
  if (search) {
    on(search, 'input', () => {
      const query = search.value.trim();
      if (query !== state.query) act('search', { query, page: 1 });
    });
  }

  // The checkboxes keep their own events: the table fires one `change` for all of them
  const onCheck = (e: Event) => {
    const check = e.target as HTMLInputElement;
    const item = items.find(({ tr }) => tr && checks.get(tr) === check);
    if (!item && check !== checkAll) return;
    e.stopPropagation();
    if (e.type === 'change') act('select', { selected: toggled(state.selected, (item ? [item] : view.matching).map(({ id }) => id), check.checked) });
  };
  on(table, 'input', onCheck);
  on(table, 'change', onCheck);

  render();

  /** A row that is no longer there cannot be chosen; one of a server may be on another page. */
  const forget = () => {
    if (remote !== undefined) return;
    const present = new Set(items.map(({ id }) => id));
    state = { ...state, selected: state.selected.filter((id) => present.has(id)) };
  };

  return Object.assign(
    () => {
      for (const stop of undo.splice(0).reverse()) stop();
      showWaiting(0);
      region.removeAttribute('aria-busy');
      for (const { tr } of items) {
        if (!tr) continue;
        checks.get(tr)?.closest('td')?.remove();
        tr.hidden = false;
        for (const cell of tr.cells) cell.hidden = false;
      }
      for (const th of headers) th.hidden = false;
      release(container, 'data-table');
    },
    {
      getState: () => state,
      setState: (next: Partial<DataTableState>) => {
        state = changed(state, next);
        render();
      },
      setRows: (rows: readonly Row[], total?: number) => {
        if (!columns) return;
        takeRows(rows);
        if (total !== undefined) remote = total;
        isLoading = false;
        forget();
        render();
      },
      setLoading: (loading: boolean) => {
        isLoading = loading;
        render();
      },
      refresh: () => {
        const inHtml = Number(container.getAttribute(attr('total')) || Number.NaN);
        if (!Number.isNaN(inHtml)) remote = inHtml;
        if (columns) for (const { tr } of items) tr && written.delete(tr);
        else readRows();
        isLoading = false;
        forget();
        render();
      },
    },
  );
}
