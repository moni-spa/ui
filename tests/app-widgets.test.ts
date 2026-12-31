import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import type { CommandPaletteDetail, DataTableDetail, DataTableOptions, OtpInputDetail, PaginatorDetail, SelectDetail } from '../packages/core/src/index.ts';
import type {
  MoniCommandPaletteElement,
  MoniDataTableElement,
  MoniOtpInputElement,
  MoniSelectElement,
} from '../packages/elements/src/index.ts';
import { installElementInternals, internalsOf } from './helpers/element-internals.ts';

const win = new Window({ url: 'http://localhost/' });
win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
installElementInternals(win);
const names = [
  'document',
  'navigator',
  'HTMLElement',
  'HTMLButtonElement',
  'HTMLDialogElement',
  'HTMLInputElement',
  'HTMLTableElement',
  'HTMLTableRowElement',
  'Element',
  'Node',
  'customElements',
  'Event',
  'CustomEvent',
  'KeyboardEvent',
  'MouseEvent',
  'PointerEvent',
  'FocusEvent',
  'InputEvent',
  'FormData',
  'MutationObserver',
] as const;
const globals = () => {
  Object.assign(globalThis, { window: win });
  for (const name of names) Object.assign(globalThis, { [name]: win[name as keyof Window] });
  for (const name of ['matchMedia', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'] as const) {
    Object.assign(globalThis, { [name]: (win[name] as (...args: never[]) => unknown).bind(win) });
  }
};
globals();

const { configureMoni, DEFAULT_LABELS, enhanceCommandPalette, enhanceDataTable, enhancePaginator, enhanceSelect, LABELS_ES } = await import(
  '../packages/core/src/index.ts'
);
const { pageNumbers } = await import('../packages/core/src/internal.ts');
const { decimalMark, readNumber } = await import('../packages/core/src/advanced/read-number.ts');
const elements = await import('../packages/elements/src/index.ts');
elements.defineElements();

let host: HTMLElement;
const disposers: Array<() => void> = [];

beforeEach(() => {
  globals();
  host = document.createElement('div');
  document.body.replaceChildren(host);
});
afterEach(() => {
  for (const stop of disposers.splice(0)) stop();
});

describe('DataTable (enhanceDataTable & <mn-data-table>)', () => {
  const COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'size', label: 'KB', numeric: true },
  ];
  const ROWS = [
    { id: 'r1', name: 'Zeta', size: 120 },
    { id: 'r2', name: 'Árbol', size: 9 },
    { id: 'r3', name: 'Beta', size: 42 },
  ];
  const rowsOf = (box: ParentNode) =>
    [...box.querySelectorAll<HTMLTableRowElement>('tbody tr')].filter((tr) => !tr.hidden && !tr.matches('[data-mn-empty-row], [data-mn-waiting-row]'));
  /** The text of each cell in view, without the one of the checkbox. */
  const grid = (box: ParentNode) => rowsOf(box).map((tr) => [...tr.cells].filter((td) => !td.hidden && !td.querySelector('input')).map((td) => td.textContent));
  const firsts = (box: ParentNode) => grid(box).map(([first]) => first);
  const check = (input: HTMLInputElement, on = true) => {
    input.checked = on;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const type = (box: ParentNode, text: string) => {
    const search = box.querySelector<HTMLInputElement>('input[type="search"]')!;
    search.value = text;
    search.dispatchEvent(new Event('input', { bubbles: true }));
    return search;
  };
  const listen = (box: HTMLElement) => {
    const heard: DataTableDetail[] = [];
    box.addEventListener('change', (e) => heard.push((e as CustomEvent<DataTableDetail>).detail));
    return heard;
  };

  const made = <Row extends object>(options: DataTableOptions<Row>, attributes = '') => {
    host.innerHTML = `<div class="mn-data-table" ${attributes}></div>`;
    const box = host.firstElementChild as HTMLElement;
    const handle = enhanceDataTable<Row>(box, options);
    disposers.push(handle);
    return { box, handle, heard: listen(box) };
  };
  const authored = (rows: string, attributes = '', price = 'Price', more = '') => {
    host.innerHTML = `<div class="mn-data-table" ${attributes}><table class="mn-table">
      <thead><tr><th>Name</th><th class="mn-table-num">${price}</th></tr></thead><tbody>${rows}</tbody>${more}</table></div>`;
    const box = host.firstElementChild as HTMLElement;
    const handle = enhanceDataTable(box);
    disposers.push(handle);
    return { box, handle, heard: listen(box), names: () => firsts(box) };
  };
  const row = (name: string, price = '') => `<tr><td>${name}</td><td>${price}</td></tr>`;

  test('sorts text and amounts, searches without minding the accents, goes page by page and selects', () => {
    const el = document.createElement('mn-data-table') as MoniDataTableElement;
    Object.assign(el, { ariaLabel: 'Packages', searchable: true, selectable: true, pageSize: 2, columns: COLUMNS, rows: ROWS });
    host.append(el);
    const heard = listen(el);
    expect(firsts(el)).toEqual(['Zeta', 'Árbol']);

    const [byName, bySize] = el.querySelectorAll<HTMLButtonElement>('thead button');
    bySize!.click();
    expect(firsts(el)).toEqual(['Árbol', 'Beta']);
    expect(heard.at(-1)).toEqual({
      ...{ query: '', sortKey: 'size', sortDirection: 'ascending', selected: [], page: 1, pageSize: 2, hiddenColumns: [] },
      ...{ reason: 'sort', count: 3, pageCount: 2 },
    });
    // Up, down, and as they came
    bySize!.click();
    expect(firsts(el)).toEqual(['Zeta', 'Beta']);
    bySize!.click();
    expect(el.getState().sortKey).toBe('');
    byName!.click();
    el.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.click();
    expect(firsts(el)).toEqual(['Zeta']);
    expect(heard.at(-1)).toMatchObject({ reason: 'page', page: 2 });

    type(el, 'arbol');
    expect(firsts(el)).toEqual(['Árbol']);
    expect(heard.at(-1)).toMatchObject({ reason: 'search', query: 'arbol', page: 1, count: 1 });
    expect(el.querySelector('[role="status"]')!.textContent).toBe('1 row');
    type(el, 'nothing like it');
    expect(firsts(el)).toEqual([]);
    expect(el.querySelector<HTMLElement>('[data-mn-empty-row]')!.hidden).toBe(false);

    el.setState({ query: '', selected: ['r1', 'r3'] });
    const all = el.querySelector<HTMLInputElement>('thead input')!;
    expect(all.indeterminate).toBe(true);
    check(all);
    expect(el.getState().selected.toSorted()).toEqual(['r1', 'r2', 'r3']);
    check(all, false);
    expect(el.getState().selected).toEqual([]);
  });

  test('a cell can hold anything, and sorts and searches by its own value', () => {
    const { box, handle } = made({
      columns: [
        { key: 'who', label: 'Who', value: (row) => row.last, render: (row) => Object.assign(document.createElement('b'), { textContent: `${row.first} ${row.last}` }) },
        { key: 'since', label: 'Since', render: ({ since }) => (since ? String(since.getUTCFullYear()) : null) },
        { key: 'actions', label: '', render: () => Object.assign(document.createElement('button'), { textContent: 'Edit' }) },
      ],
      rows: [
        { id: 1, first: 'Ana', last: 'Zamora', since: new Date('2021-05-01') },
        { id: 2, first: 'Zoe', last: 'Arias', since: null },
        { id: 3, first: 'Eva', last: 'Mora', since: new Date('2019-05-01') },
      ],
    });
    expect(box.querySelector('td b')!.textContent).toBe('Ana Zamora');
    // A column without a name has nothing to press
    expect(box.querySelectorAll('thead button')).toHaveLength(2);
    handle.setState({ sortKey: 'who' });
    expect(firsts(box)).toEqual(['Zoe Arias', 'Eva Mora', 'Ana Zamora']);
    // What is missing goes last, either way
    handle.setState({ sortKey: 'since' });
    expect(grid(box).map((cells) => cells[1])).toEqual(['2019', '2021', '']);
    handle.setState({ sortKey: 'since', sortDirection: 'descending' });
    expect(grid(box).map((cells) => cells[1])).toEqual(['2021', '2019', '']);
    handle.setState({ query: 'zam' });
    expect(firsts(box)).toEqual(['Ana Zamora']);
    // Every word, in any order and in any column, and what is seen instead of the whole date
    handle.setState({ query: '2019 mora' });
    expect(firsts(box)).toEqual(['Eva Mora']);
    handle.setState({ query: 'gmt' });
    expect(firsts(box)).toEqual([]);
  });

  test('rows that stay keep their element, and what has the focus in it', () => {
    let drawn = 0;
    const columns = [{ key: 'name', label: 'Name', render: (row: { name: string }) => (drawn++, Object.assign(document.createElement('button'), { textContent: row.name })) }];
    const rows = [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Eva' }];
    const { box, handle } = made({ columns, rows });
    const eva = box.querySelectorAll<HTMLButtonElement>('tbody button')[1]!;
    eva.focus();
    handle.setRows([rows[1]!, { id: 'c', name: 'Leo' }]);
    expect(box.querySelector('tbody button') === eva).toBe(true);
    expect(document.activeElement === eva).toBe(true);
    expect(drawn).toBe(3);
    // The same row with something else in it
    handle.setRows([{ id: 'b', name: 'Evita' }]);
    expect(firsts(box)).toEqual(['Evita']);
  });

  test('columns can be put away, except the last one', () => {
    const { box, heard } = made({ columns: [...COLUMNS, { key: 'kind', label: 'Kind', hideable: false }], rows: ROWS.map((row) => ({ ...row, kind: 'x' })), columnMenu: true, searchable: true });
    const items = [...box.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]')];
    expect(items.map((item) => item.textContent)).toEqual(['Name', 'KB']);
    items[0]!.click();
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ reason: 'columns', hiddenColumns: ['name'] });
    expect(items[0]!.getAttribute('aria-checked')).toBe('false');
    expect(box.querySelector<HTMLElement>('th')!.hidden).toBe(true);
    expect(grid(box)[0]).toEqual(['120', 'x']);
    // It is not searched while nobody sees it
    type(box, 'zeta');
    expect(grid(box)).toEqual([]);
    items[0]!.click();
    expect(grid(box)).toEqual([['Zeta', '120', 'x']]);
  });

  test('the last column in view cannot be put away', () => {
    const { box, handle } = made({ columns: COLUMNS, rows: ROWS, columnMenu: true, state: { hiddenColumns: ['size'] } });
    const [name, size] = box.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]');
    expect(name!.getAttribute('aria-disabled')).toBe('true');
    name!.click();
    expect(handle.getState().hiddenColumns).toEqual(['size']);
    size!.click();
    expect(handle.getState().hiddenColumns).toEqual([]);
    expect(name!.getAttribute('aria-disabled')).toBe('false');
  });

  test('with `total`, a server does the work and the table asks for it', async () => {
    const { box, handle, heard } = made({ columns: COLUMNS, rows: ROWS.slice(0, 2), searchable: true, pageSize: 2, total: 5 });
    const region = box.querySelector('[role="region"]')!;
    expect(box.querySelector('[aria-live]')!.textContent).toBe('1–2 of 5');
    box.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!.click();
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ reason: 'page', page: 2, count: 5, pageCount: 3 });
    expect(region.getAttribute('aria-busy')).toBe('true');
    // The ones before stay in view until the new ones arrive, as they come
    expect(firsts(box)).toEqual(['Zeta', 'Árbol']);
    handle.setRows([ROWS[2]!, ROWS[0]!]);
    expect(region.hasAttribute('aria-busy')).toBe(false);
    expect(firsts(box)).toEqual(['Beta', 'Zeta']);

    // It is not asked at each letter
    for (const text of ['a', 'ar', 'árb']) type(box, text);
    expect(heard).toHaveLength(1);
    await Bun.sleep(270);
    expect(heard).toHaveLength(2);
    expect(heard[1]).toMatchObject({ reason: 'search', query: 'árb', page: 1 });
    handle.setRows([ROWS[1]!], 1);
    expect(box.querySelector('[role="status"]')!.textContent).toBe('1 row');
    expect(box.querySelector('[aria-live]')!.textContent).toBe('1–1 of 1');
  });

  test('a server can be asked for a page before anyone knows how many there are', () => {
    const { box, handle } = made({ columns: COLUMNS, total: 0, loading: true, pageSize: 2, state: { page: 3 } });
    expect(box.querySelectorAll('[data-mn-waiting-row]')).toHaveLength(2);
    expect(box.querySelector<HTMLElement>('[data-mn-empty-row]')!.hidden).toBe(true);
    expect(handle.getState().page).toBe(3);
    handle.setRows([ROWS[0]!], 5);
    expect(box.querySelectorAll('[data-mn-waiting-row]')).toHaveLength(0);
    expect(box.querySelector('[aria-live]')!.textContent).toBe('5–5 of 5');
  });

  test('selecting with a server only counts the rows of the page, and remembers the others', () => {
    const { box, handle } = made({ columns: COLUMNS, rows: ROWS.slice(0, 2), selectable: true, pageSize: 2, total: 3 });
    const all = box.querySelector<HTMLInputElement>('thead input')!;
    check(all);
    expect(handle.getState().selected).toEqual(['r1', 'r2']);
    handle.setState({ page: 2 });
    handle.setRows([ROWS[2]!]);
    expect(handle.getState().selected).toEqual(['r1', 'r2']);
    expect(all.checked).toBe(false);
  });

  test('sizes of page to choose from: what was first in view still is', () => {
    const { box, handle, heard } = made({ columns: COLUMNS, rows: Array.from({ length: 9 }, (_, i) => ({ id: i, name: `n${i}`, size: i })), pageSizes: [2, 4] });
    expect(handle.getState().pageSize).toBe(2);
    handle.setState({ page: 3 });
    expect(firsts(box)).toEqual(['n4', 'n5']);
    const select = box.querySelector('select')!;
    select.value = '4';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(firsts(box)).toEqual(['n4', 'n5', 'n6', 'n7']);
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ reason: 'page', page: 2, pageSize: 4 });
  });

  test('in HTML: rows without an id are told apart, also the ones added later', () => {
    const { box, handle } = authored(row('A') + row('B') + row('C'), 'data-mn-selectable');
    const boxes = () => [...box.querySelectorAll<HTMLInputElement>('tbody input')];
    check(boxes()[0]!);
    expect(boxes().map((input) => input.checked)).toEqual([true, false, false]);
    expect(boxes()[0]!.getAttribute('aria-label')).toBe('Select A');

    const added = document.createElement('tr');
    added.append(document.createElement('td'));
    box.querySelector('tbody')!.prepend(added);
    handle.refresh();
    expect(boxes()).toHaveLength(4);
    expect(new Set(box.querySelectorAll('tbody tr[aria-selected="true"]')).size).toBe(1);
    check(boxes().at(-1)!);
    expect(handle.getState().selected).toHaveLength(2);

    box.querySelector('tbody tr[aria-selected="true"]')!.remove();
    handle.refresh();
    expect(handle.getState().selected).toHaveLength(1);
  });

  test('in HTML: ids, values to sort by, columns that stay and rows chosen from the start', () => {
    const { box, handle } = authored(
      '<tr data-mn-value="feb" aria-selected="true"><td data-mn-value="2026-02">February</td><td>2</td></tr><tr data-mn-value="jan"><td data-mn-value="2026-01">January</td><td>10</td></tr>',
      'data-mn-selectable data-mn-column-menu',
      'Total',
      '<tfoot><tr><td>All</td><td class="mn-table-num">12</td></tr></tfoot>',
    );
    expect(handle.getState().selected).toEqual(['feb']);
    handle.setState({ sortKey: 'Name' });
    expect(firsts(box)).toEqual(['January', 'February']);
    // The foot lines up with the rest, also without a column
    const foot = () => [...box.querySelectorAll<HTMLElement>('tfoot td')].filter((td) => !td.hidden).map((td) => td.textContent);
    expect(foot()).toEqual(['', 'All', '12']);
    handle.setState({ hiddenColumns: ['Name'] });
    expect(foot()).toEqual(['', '12']);
    expect(grid(box)).toEqual([['10'], ['2']]);
  });

  test('numbers sort by amount in the language of the page, and the empty ones go last', () => {
    const prices = row('A', '1.200.000 €') + row('B', '950') + row('C', '') + row('D', '12.500') + row('E', '−3,5');
    host.lang = 'es';
    const { handle, names } = authored(prices);
    handle.setState({ sortKey: 'Price' });
    expect(names()).toEqual(['E', 'B', 'D', 'A', 'C']);
    handle.setState({ sortDirection: 'descending' });
    expect(names()).toEqual(['A', 'D', 'B', 'E', 'C']);
    host.removeAttribute('lang');
  });

  test('fires one `change` for what the user does, and none for what the code does', () => {
    const { box, handle } = authored(
      row('A') + row('B') + row('C'),
      'data-mn-selectable data-mn-searchable data-mn-column-menu data-mn-page-size="2" data-mn-page-sizes="2 5"',
    );
    const heard: string[] = [];
    for (const type of ['input', 'change', 'openchange']) {
      host.addEventListener(type, (e) => heard.push(`${type} ${(e as CustomEvent<DataTableDetail>).detail?.reason}`));
    }
    handle.setState({ sortKey: 'Name', query: 'a' });
    handle.setState({ query: '', page: 2, selected: [] });
    expect(heard).toEqual([]);

    check(box.querySelector('tbody input')!);
    expect(heard.splice(0)).toEqual(['change select']);
    type(box, 'b').dispatchEvent(new Event('change', { bubbles: true }));
    expect(heard.splice(0)).toEqual(['change search']);
    box.querySelector<HTMLButtonElement>('thead button')!.click();
    expect(heard.splice(0)).toEqual(['change sort']);
    const select = box.querySelector('select')!;
    select.value = '5';
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(heard.splice(0)).toEqual(['change page']);
    box.querySelector<HTMLElement>('[role="menuitemcheckbox"]')!.click();
    expect(heard).toEqual(['change columns']);
  });

  test('sorts with a real button, and leaves the HTML as it was', () => {
    const { box, handle } = authored(
      row('B', '2') + row('A', '1'),
      'data-mn-selectable data-mn-searchable data-mn-column-menu data-mn-page-size="1"',
      '<i>Price</i>',
    );
    const [th, price] = box.querySelectorAll<HTMLElement>('th:not(:has(input))');
    expect(th!.querySelector('button')!.textContent).toBe('Name');
    expect(th!.getAttribute('aria-sort')).toBe('none');
    th!.querySelector('button')!.click();
    expect(th!.getAttribute('aria-sort')).toBe('ascending');
    handle.setState({ hiddenColumns: ['Price'] });
    handle();
    expect(box.querySelectorAll('button, input, select, svg, [popover], [hidden], [aria-sort], [data-mn-empty-row]')).toHaveLength(0);
    expect([box.children.length, th!.innerHTML, price!.innerHTML]).toEqual([1, 'Name', '<i>Price</i>']);
  });

  test('new rows keep the search, the order, the page and the chosen ones', () => {
    const el = document.createElement('mn-data-table') as MoniDataTableElement;
    Object.assign(el, { searchable: true, selectable: true, columns: COLUMNS });
    el.rows = [{ id: 'a', name: 'ana', size: 3 }, { id: 'b', name: 'mariana', size: 1 }, { id: 'c', name: 'luis', size: 2 }];
    host.append(el);
    const search = type(el, 'ana');
    el.querySelectorAll<HTMLButtonElement>('thead button')[1]!.click();
    const chosen = el.querySelector<HTMLInputElement>('tbody input')!;
    check(chosen);
    chosen.focus();
    expect(firsts(el)).toEqual(['mariana', 'ana']);

    el.rows = [{ id: 'd', name: 'susana', size: 2 }, { id: 'a', name: 'ana', size: 9 }, { id: 'b', name: 'mariana', size: 1 }];
    expect(firsts(el)).toEqual(['mariana', 'susana', 'ana']);
    expect(el.querySelector('input[type="search"]') === search).toBe(true);
    expect(el.getState().selected).toEqual(['b']);
    expect(document.activeElement === chosen).toBe(true);

    // Another text in one of its attributes sets it up again, and it goes on where it was
    el.emptyText = 'Nobody';
    expect(firsts(el)).toEqual(['mariana', 'susana', 'ana']);
    expect(el.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('ana');
    expect(el.getState().selected).toEqual(['b']);
  });

  test('the web component takes the total, the size and that it is loading without starting over', () => {
    const el = document.createElement('mn-data-table') as MoniDataTableElement;
    Object.assign(el, { searchable: true, columns: COLUMNS, pageSize: 2, total: 0, loading: true });
    host.append(el);
    const search = el.querySelector('input')!;
    expect(el.querySelectorAll('[data-mn-waiting-row]')).toHaveLength(2);
    el.total = 3;
    el.rows = ROWS.slice(0, 2);
    expect(el.loading).toBe(false);
    expect(firsts(el)).toEqual(['Zeta', 'Árbol']);
    expect(el.querySelector('[aria-live]')!.textContent).toBe('1–2 of 3');
    el.pageSize = 3;
    expect(el.getState().pageSize).toBe(3);
    expect(el.querySelector('input') === search).toBe(true);
  });

  test('its name goes to what scrolls, and only something with a role can have one', () => {
    const { box, handle } = made({ columns: COLUMNS, rows: ROWS }, 'aria-label="Packages"');
    expect(box.querySelector('[role="region"]')!.getAttribute('aria-label')).toBe('Packages');
    expect(box.getAttribute('role')).toBe('group');
    handle();
    expect(box.hasAttribute('role')).toBe(false);
    expect(box.childElementCount).toBe(0);
  });
});

describe('Paginator (enhancePaginator)', () => {
  const made = (options = {}, attributes = '') => {
    host.innerHTML = `<nav class="mn-paginator" aria-label="Pages" ${attributes}></nav>`;
    const el = host.firstElementChild as HTMLElement;
    const heard: PaginatorDetail[] = [];
    const handle = enhancePaginator(el, { ...options, onChange: (detail) => heard.push(detail) });
    disposers.push(handle);
    const button = (label: string) => el.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
    const numbers = () => [...el.querySelectorAll('.mn-paginator-pages > *')].map((node) => node.textContent);
    return { el, handle, heard, button, numbers };
  };

  test('goes from page to page, and stops at both ends without losing the focus', () => {
    const { el, heard, button } = made({}, 'data-mn-count="25"');
    const range = el.querySelector('[aria-live]')!;
    expect(range.textContent).toBe('1–10 of 25');
    button('Previous page').click();
    expect(heard).toEqual([]);
    button('Next page').click();
    button('Next page').click();
    button('Next page').click();
    expect(heard).toEqual([{ page: 2, pageSize: 10, count: 25, pageCount: 3 }, { page: 3, pageSize: 10, count: 25, pageCount: 3 }]);
    expect(range.textContent).toBe('21–25 of 25');
    expect(button('Next page').getAttribute('aria-disabled')).toBe('true');
    expect(button('Next page').disabled).toBe(false);
  });

  test('the numbers jump to a page, and say which one is in view', () => {
    const { el, handle, heard, button, numbers } = made({ count: 120, numbers: true });
    expect(numbers()).toEqual(['1', '2', '3', '4', '5', '…', '12']);
    const five = button('Page 5');
    five.focus();
    five.click();
    expect(heard.at(-1)!.page).toBe(5);
    expect(numbers()).toEqual(['1', '…', '4', '5', '6', '…', '12']);
    expect(document.activeElement === five).toBe(true);
    expect([...el.querySelectorAll('[aria-current="page"]')].map((node) => node.textContent)).toEqual(['5']);
    handle.setState({ page: 99 });
    expect(handle.getState().page).toBe(12);
    expect(heard).toHaveLength(1);
    expect(numbers()).toEqual(['1', '…', '8', '9', '10', '11', '12']);
  });

  test('without anything to go through, it says so', () => {
    const { el, handle, button } = made({ count: 0, pageSizes: [5, 10] });
    expect(el.querySelector('[aria-live]')!.textContent).toBe('0–0 of 0');
    expect(['Previous page', 'Next page'].map((label) => button(label).getAttribute('aria-disabled'))).toEqual(['true', 'true']);
    expect([...el.querySelectorAll('option')].map((option) => option.value)).toEqual(['5', '10']);
    handle();
    expect(el.childElementCount).toBe(0);
  });

  test('pageNumbers always leaves the first and the last one', () => {
    expect([pageNumbers(1, 1), pageNumbers(3, 7), pageNumbers(4, 8), pageNumbers(5, 8), pageNumbers(5, 9)]).toEqual([
      [1],
      [1, 2, 3, 4, 5, 6, 7],
      [1, 2, 3, 4, 5, 0, 8],
      [1, 0, 4, 5, 6, 7, 8],
      [1, 0, 4, 5, 6, 0, 9],
    ]);
  });
});

test('readNumber reads what people write', () => {
  const read = (text: string, decimal?: string) => readNumber(text, decimal);
  expect([read('1,234.5'), read('$1,200'), read('12.500'), read('-3.5 %'), read('1e'), read('−$5')]).toEqual([1234.5, 1200, 12.5, -3.5, 1, -5]);
  expect([read('12.500', ','), read('1.234,5 €', ','), read('0.125', ','), read('3.5', ','), read('12 500', ','), read('1.200.000', ',')]).toEqual([12500, 1234.5, 0.125, 3.5, 12500, 1200000]);
  expect([read('10–20'), read('3 of 10'), read('A-12')]).toEqual([10, 3, 12]);
  expect(read('none')).toBeNaN();
  expect([decimalMark('es'), decimalMark('en'), decimalMark('not a language')]).toEqual([',', '.', decimalMark()]);
});

test('the texts of the new components follow the language', () => {
  configureMoni({ labels: LABELS_ES });
  try {
    for (const [tag, props] of [
      ['mn-data-table', { selectable: true, searchable: true, columns: [{ key: 'n', label: 'N' }], rows: [{ id: 'a', n: 'Ana' }] }],
      ['mn-command-palette', {}],
      ['mn-otp-input', { length: 2 }],
    ] as const) host.append(Object.assign(document.createElement(tag), props));
    const texts = [...host.querySelectorAll('[aria-label], [placeholder]')].flatMap((el) => [el.getAttribute('aria-label'), el.getAttribute('placeholder')]);
    expect(new Set(texts.filter(Boolean))).toEqual(
      new Set([
        'Tabla de datos',
        'Filtrar filas',
        'Seleccionar todas las filas',
        'Seleccionar Ana',
        'Paleta de comandos',
        'Escribe un comando',
        'Código de verificación',
        'Código de verificación, 1 de 2',
        'Código de verificación, 2 de 2',
      ]),
    );
  } finally {
    configureMoni({ labels: DEFAULT_LABELS });
  }
});

describe('Select (enhanceSelect & <mn-select>)', () => {
  test('notices on its own that the page has changed the options', async () => {
    host.innerHTML = `<div class="mn-select" data-mn-value="b"><button type="button" class="mn-select-trigger" aria-label="Letter"><span class="mn-select-value"></span></button>
      <div class="mn-listbox" popover="manual" role="listbox"><div class="mn-option" role="option" data-mn-value="a">A</div></div></div>`;
    const handle = enhanceSelect(host.firstElementChild as HTMLElement);
    const trigger = host.querySelector<HTMLButtonElement>('button')!;
    const list = host.querySelector('[role="listbox"]')!;
    const shown = () => trigger.querySelector('span')!.textContent;
    expect(shown()).toBe('');
    list.insertAdjacentHTML('beforeend', '<div class="mn-option" role="option" data-mn-value="b">B</div>');
    await new Promise((done) => setTimeout(done));
    expect([shown(), handle.getValue()]).toEqual(['B', 'b']);

    // The one that the arrows were on is gone: they go on from the first
    handle.open();
    list.lastElementChild!.remove();
    await new Promise((done) => setTimeout(done));
    expect([shown(), trigger.getAttribute('aria-activedescendant')]).toEqual(['', list.firstElementChild!.id]);
    handle();
  });

  test('opens, navigates with keyboard/typeahead, selects, and participates in forms', () => {
    const form = document.createElement('form');
    const el = document.createElement('mn-select') as unknown as MoniSelectElement;
    el.setAttribute('name', 'role');
    el.setAttribute('label', 'Role');
    el.setAttribute('required', '');
    el.options = [
      { value: 'viewer', label: 'Viewer' },
      { value: 'editor', label: 'Editor' },
      { value: 'admin', label: 'Administrator' },
      { value: 'locked', label: 'Locked', disabled: true },
    ];
    form.appendChild(el);
    host.appendChild(form);

    // Initially empty & invalid because required
    expect(el.value).toBe('');
    expect(el.validity.valueMissing).toBe(true);

    const changes: SelectDetail[] = [];
    el.addEventListener('change', (e: Event) => changes.push((e as CustomEvent<SelectDetail>).detail));

    const trigger = el.querySelector<HTMLButtonElement>('[role="combobox"]')!;
    // Open with ArrowDown, move down to Editor, confirm with Enter
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    expect(el.value).toBe('editor');
    expect(internalsOf(el).value).toBe('editor');
    expect(el.validity.valid).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(changes).toEqual([{ value: 'editor', label: 'Editor' }]);

    // Typeahead ("a" jumps straight to Administrator)
    trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(el.value).toBe('admin');
    expect(internalsOf(el).value).toBe('admin');

    // Disabled option cannot be chosen via click
    el.show();
    const locked = el.querySelector<HTMLElement>('[data-mn-value="locked"]')!;
    locked.click();
    expect(el.value).toBe('admin');
  });

  test('opens once it is enabled, shows where the arrows are, and takes new options without closing', () => {
    host.innerHTML = '<mn-select disabled label="Role"></mn-select>';
    const el = host.firstElementChild as MoniSelectElement;
    el.options = ['Viewer', 'Editor'];
    const trigger = el.querySelector<HTMLButtonElement>('[role="combobox"]')!;
    const press = (key: string) => trigger.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    el.show();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    el.disabled = false;
    el.show();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    press('ArrowDown');
    expect(el.querySelector('[data-mn-active]')!.textContent).toBe('Editor');

    el.options = ['Viewer', 'Editor', 'Admin'];
    expect(el.querySelector('[role="combobox"]')).toBe(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    press('End');
    press('Enter');
    expect(el.value).toBe('Admin');
    el.disabled = true;
    press('ArrowDown');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-label')).toBe('Role');
  });
});

describe('Options of a list', () => {
  const LISTS = {
    select: (options: string) => `<mn-select label="Letter">${options}</mn-select>`,
    'command palette': (options: string) => `<mn-command-palette>${options}</mn-command-palette>`,
    combobox: (options: string) => `<mn-combobox label="Letter">${options}</mn-combobox>`,
    'combobox with a field of the page': (options: string) =>
      `<mn-combobox><input aria-label="Letter" /><div class="mn-listbox">${options}</div></mn-combobox>`,
  };
  for (const [name, draw] of Object.entries(LISTS)) {
    test(`${name}: the role or the class is enough`, () => {
      const className = name === 'command palette' ? 'mn-command-item' : 'mn-option';
      // With its content already inside when it enters the page, as a browser does
      const loose = document.createElement('div');
      loose.innerHTML = draw(`<div role="option">A</div><div class="${className}">B</div>`);
      host.append(loose);
      expect([...host.querySelectorAll('[role="listbox"] [role="option"]')].map((el) => [el.textContent, el.className])).toEqual([
        ['A', className],
        ['B', className],
      ]);
    });
  }
});

describe('Help under a field', () => {
  for (const tag of ['mn-combobox', 'mn-select', 'mn-number-field', 'mn-date-field']) {
    test(`${tag} draws it, and a screen reader reads it with the field`, () => {
      host.innerHTML = `<${tag} label="Name" helper="As in your ID"></${tag}>`;
      const control = host.querySelector('.mn-field-input')!;
      expect(document.getElementById(control.getAttribute('aria-describedby')!)!.textContent).toBe('As in your ID');
      host.firstElementChild!.removeAttribute('helper');
      expect(host.textContent).not.toContain('As in your ID');
    });
  }
});

describe('CommandPalette (enhanceCommandPalette & <mn-command-palette>)', () => {
  test('opens via Ctrl+K, filters grouped items, navigates with arrows, and emits select', () => {
    const el = document.createElement('mn-command-palette') as unknown as MoniCommandPaletteElement;
    el.setAttribute('shortcut', 'k');
    el.items = [
      { id: 'dark', label: 'Toggle dark theme', group: 'Appearance', keywords: ['night', 'mode'] },
      { id: 'new', label: 'New document', group: 'Files', shortcut: 'N' },
      { id: 'disabled', label: 'Disabled action', group: 'Files', disabled: true },
    ];
    host.appendChild(el);

    const selected: CommandPaletteDetail[] = [];
    el.addEventListener('select', (e: Event) => selected.push((e as CustomEvent<CommandPaletteDetail>).detail));

    // Ctrl+K opens
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    const dialog = el.querySelector<HTMLDialogElement>('dialog')!;
    expect(dialog.open).toBe(true);

    // Filtering by keyword ("night") hides Files group and keeps Toggle dark theme
    const input = dialog.querySelector<HTMLInputElement>('input')!;
    input.value = 'night';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const visible = Array.from(dialog.querySelectorAll<HTMLElement>('[role="option"]')).filter((o) => !o.hidden);
    expect(visible).toHaveLength(1);
    expect(visible[0]!.getAttribute('data-mn-value')).toBe('dark');

    // Pressing Enter selects and closes
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(selected).toHaveLength(1);
    expect(selected[0]!.id).toBe('dark');
    expect(dialog.open).toBe(false);
  });

  test('knows that it is open when the keys open it', () => {
    const el = document.createElement('mn-command-palette') as unknown as MoniCommandPaletteElement;
    el.items = [{ id: 'a', label: 'A' }];
    host.append(el);
    const heard: unknown[] = [];
    for (const type of ['openchange', 'select', 'input']) el.addEventListener(type, (e) => heard.push((e as CustomEvent).detail?.open ?? type));
    const dialog = el.querySelector('dialog')!;
    const keys = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    keys();
    expect([dialog.open, el.open]).toEqual([true, true]);
    // Marking or writing the text of the box is nobody else's business
    dialog.querySelector('input')!.dispatchEvent(new Event('select', { bubbles: true }));
    dialog.querySelector('input')!.dispatchEvent(new Event('input', { bubbles: true }));
    el.close();
    expect([dialog.open, el.open]).toEqual([false, false]);
    keys();
    keys();
    expect([dialog.open, el.open]).toEqual([false, false]);
    expect(heard).toEqual([true, false, true, false]);
  });

  test('says each time that it closes and opens, however fast, and first what has been chosen', async () => {
    host.innerHTML = '<div class="mn-command-palette"></div>';
    const heard: string[] = [];
    const palette = enhanceCommandPalette(host.firstElementChild as HTMLElement, {
      items: [{ id: 'a', label: 'A' }],
      onSelect: ({ id }) => {
        heard.push(id);
        if (heard.length < 6) palette.open();
      },
      onOpenChange: ({ open }) => heard.push(open ? 'open' : 'closed'),
    });
    disposers.push(palette);
    const option = () => host.querySelector<HTMLElement>('[role="option"]')!;
    palette.open();
    palette.close();
    palette.open();
    expect(heard.splice(0)).toEqual(['open', 'closed', 'open']);
    // It can open again from what it has chosen, with other commands
    option().click();
    expect(heard).toEqual(['a', 'closed', 'open']);
    heard.push('…', '…');
    option().click();
    await new Promise((done) => setTimeout(done));
    expect(heard.slice(5)).toEqual(['a', 'closed']);
    expect(palette.isOpen()).toBe(false);
  });

  test('a dialog written in HTML gets its groups, starts again each time and is left as it was', async () => {
    const commands = `<div role="option" data-mn-value="new" data-mn-group="Create">New note</div>
      <div role="option" data-mn-value="share">Share</div>
      <div role="option" data-mn-value="list" data-mn-group="Create">New list</div>`;
    host.innerHTML = `<dialog class="mn-command-palette">${commands}</dialog>`;
    const dialog = host.querySelector('dialog')!;
    const heard: boolean[] = [];
    const handle = enhanceCommandPalette(dialog, { onOpenChange: ({ open }) => heard.push(open) });
    const groups = () => [...dialog.querySelectorAll<HTMLElement>('[role="group"]')].filter((el) => !el.hidden).map((el) => [el.getAttribute('aria-label'), el.querySelectorAll('[role="option"]').length]);
    expect(groups()).toEqual([['Create', 2], [null, 1]]);
    expect(dialog.querySelector('.mn-command-group-label')!.textContent).toBe('Create');
    expect(dialog.querySelector('[role="listbox"]')!.getAttribute('aria-label')).toBe('Command palette');

    // As a button with `command="show-modal"` does
    dialog.showModal();
    await new Promise((done) => setTimeout(done));
    const input = dialog.querySelector('input')!;
    input.value = 'share';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(groups()).toEqual([[null, 1]]);
    dialog.close();
    await new Promise((done) => setTimeout(done));
    dialog.showModal();
    await new Promise((done) => setTimeout(done));
    expect([input.value, groups().length, heard]).toEqual(['', 2, [true, false, true]]);

    handle();
    expect(dialog.querySelector('input, [role="group"]')).toBe(null);
    expect([...dialog.children].filter((el) => el.matches('[role="option"]')).map((el) => el.textContent)).toEqual(['New note', 'Share', 'New list']);
  });
});

describe('OtpInput (enhanceOtpInput & <mn-otp-input>)', () => {
  test('handles typing, auto-advance, backspace, paste, complete event, and form validation', () => {
    const form = document.createElement('form');
    const el = document.createElement('mn-otp-input') as unknown as MoniOtpInputElement;
    el.setAttribute('name', 'code');
    el.setAttribute('length', '4');
    el.setAttribute('required', '');
    form.appendChild(el);
    host.appendChild(form);

    const inputs = Array.from(el.querySelectorAll<HTMLInputElement>('input'));
    expect(inputs).toHaveLength(4);
    expect(inputs[0]!.autocomplete).toBe('one-time-code');
    expect(el.validity.valueMissing).toBe(true);

    const completes: OtpInputDetail[] = [];
    el.addEventListener('complete', (e: Event) => completes.push((e as CustomEvent<OtpInputDetail>).detail));

    // Type digits one by one (non-digits ignored)
    inputs[0]!.value = 'a';
    inputs[0]!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(inputs[0]!.value).toBe('');

    inputs[0]!.value = '4';
    inputs[0]!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(document.activeElement).toBe(inputs[1]!);

    // Multi-char autofill/paste fills all 4 cells and fires `complete`
    inputs[0]!.value = '9876';
    inputs[0]!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(el.value).toBe('9876');
    expect(internalsOf(el).value).toBe('9876');
    expect(el.validity.valid).toBe(true);
    expect(completes).toEqual([{ value: '9876', complete: true }]);

    // Backspace on empty cell clears previous cell
    inputs[3]!.value = '';
    inputs[3]!.dispatchEvent(new Event('input', { bubbles: true }));
    inputs[3]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }));
    expect(el.value).toBe('98');
    expect(document.activeElement).toBe(inputs[2]!);
  });

  test('takes a whole code at once, one key per cell, and fires one event for each', () => {
    const el = document.createElement('mn-otp-input') as unknown as MoniOtpInputElement;
    el.setAttribute('length', '4');
    host.append(el);
    const cells = [...el.querySelectorAll('input')];
    const shown = () => cells.map((cell) => cell.value || '·').join('');
    const heard: string[] = [];
    for (const type of ['input', 'change', 'complete']) host.addEventListener(type, (e) => heard.push(`${type} ${(e as CustomEvent).detail?.value}`));
    const write = (i: number, value: string, data: string | null) => {
      cells[i]!.value = value;
      cells[i]!.dispatchEvent(new InputEvent('input', { bubbles: true, data }));
      cells[i]!.dispatchEvent(new Event('change', { bubbles: true }));
    };
    // `maxlength` would cut the code that a phone fills in
    expect(cells.some((cell) => cell.hasAttribute('maxlength'))).toBe(false);
    write(0, '1', '1');
    // `change` waits for the whole code, or for the user to leave
    expect(heard.splice(0)).toEqual(['input 1']);
    write(0, '15', '5');
    expect(shown()).toBe('5···');
    write(1, '67', null);
    expect(shown()).toBe('567·');
    expect(document.activeElement).toBe(cells[3]!);
    heard.length = 0;
    write(2, '98765', null);
    expect(shown()).toBe('9876');
    expect(heard.splice(0)).toEqual(['input 9876', 'change 9876', 'complete 9876']);
    el.value = '12';
    el.value = '';
    expect(shown()).toBe('····');
    expect(heard).toEqual([]);
  });
});
