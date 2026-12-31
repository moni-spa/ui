# Data table

Rows and columns to compare data, sort it and pick several at once.

A data table gathers many records in rows and columns so people can compare them, sort them and act on several at once.

- Every column sorts with a tap on its header, and a search box filters the rows.
- Pick several rows and act on all of them at once.
- The header and the total stay in view while the table scrolls.
- Three row heights, plus alternating bands to follow the line in wide tables.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

CSS alone already gives you the table. The component adds sorting, search, selection, columns, and pages.

**Web Component**

```html
<mn-data-table aria-label="Customers" searchable selectable page-size="10"></mn-data-table>

<script type="module">
  import { defineElements } from '@moni-labs/ui-elements';
  defineElements();

  const table = document.querySelector('mn-data-table');
  table.columns = [
    { key: 'name', label: 'Customer' },
    { key: 'spent', label: 'Purchases', numeric: true },
  ];
  table.rows = [
    { id: 1, name: 'Elena Gil', spent: 312 },
    { id: 2, name: 'Tomás Vega', spent: 86.5 },
  ];
</script>
```

**HTML**

```html
<div class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-page-size="10">
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Customers">
    <table class="mn-table">
      <thead>
        <tr><th scope="col">Customer</th><th scope="col" class="mn-table-num">Purchases</th></tr>
      </thead>
      <tbody>
        <tr data-mn-value="1"><td>Elena Gil</td><td class="mn-table-num">€312.00</td></tr>
        <tr data-mn-value="2"><td>Tomás Vega</td><td class="mn-table-num">€86.50</td></tr>
      </tbody>
    </table>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceDataTable } from '@moni-labs/ui';

const table = enhanceDataTable(element, {
  columns: [
    { key: 'name', label: 'Customer' },
    { key: 'spent', label: 'Purchases', numeric: true },
  ],
  rows: customers,
  searchable: true,
  pageSizes: [10, 25, 50],
  onChange: ({ reason, page }) => {},
});

table.setState({ sortKey: 'spent', sortDirection: 'descending' });
table.getState().selected; // the chosen rows, by their id
```

**CSS only**

```html
<div class="mn-table-container" tabindex="0" role="region" aria-label="Customers">
  <table class="mn-table">
    <thead>
      <tr><th scope="col">Customer</th><th scope="col" class="mn-table-num">Purchases</th></tr>
    </thead>
    <tbody>
      <tr><td>Elena Gil</td><td class="mn-table-num">€312.00</td></tr>
    </tbody>
  </table>
</div>
```

## Examples

### Sorting and selection

Tap a header to sort. Pick several orders and send them all together.

```html
<div class="mn-data-table" data-mn-selectable>
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Orders">
    <table class="mn-table">
      <thead>
        <tr>
          <th scope="col">Customer</th>
          <th scope="col">Date</th>
          <th scope="col" class="mn-table-num">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr data-mn-value="2046">
          <td>Elena Gil</td>
          <td data-mn-value="2026-06-12">Jun 12</td>
          <td class="mn-table-num">€48.00</td>
        </tr>
      </tbody>
      <tfoot>
        <tr><td>Total</td><td></td><td class="mn-table-num">€48.00</td></tr>
      </tfoot>
    </table>
  </div>
</div>
```

### Search, pages and columns

Type “gra” to see the ones from Granada. The button on top puts columns away, and what you pick stays when the page changes.

```html
<div class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-column-menu data-mn-page-sizes="4 8">
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Customers">
    <table class="mn-table">
      <thead>
        <tr><th scope="col">Customer</th><th scope="col">City</th><th scope="col" class="mn-table-num">Purchases</th></tr>
      </thead>
      <tbody>
        <tr data-mn-value="elena"><td>Elena Gil</td><td>Granada</td><td class="mn-table-num">€312.00</td></tr>
        <tr data-mn-value="tomas"><td>Tomás Vega</td><td>Bilbao</td><td class="mn-table-num">€86.50</td></tr>
      </tbody>
    </table>
  </div>
</div>
```

### Height

More or less room between rows. Alternating bands help you keep your place.

```html
<!-- 1. Compact -->
<table class="mn-table" data-mn-spacing="compact">...</table>

<!-- 2. Normal -->
<table class="mn-table">...</table>

<!-- 3. Roomy -->
<table class="mn-table" data-mn-spacing="spacious">...</table>

<!-- With alternating bands -->
<table class="mn-table" data-mn-striped>...</table>
```

### States

The header stays the same while data arrives and when there is none yet.

```html
<!-- 2. Loading -->
<div class="mn-data-table" data-mn-loading>
  <table class="mn-table">
    <thead>...</thead>
    <tbody></tbody>
  </table>
</div>

<!-- 3. Empty -->
<tbody>
  <tr data-mn-empty-row>
    <td colspan="2">
      <div class="mn-empty-state">
        <svg>...</svg>
        <span class="mn-body-medium">No products yet</span>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Add</button>
      </div>
    </td>
  </tr>
</tbody>
```

### Scrolling

Scroll through the twelve months: the header and the total stay put.

```html
<div class="mn-table-container" tabindex="0" role="region" aria-label="Sales this year" style="max-block-size: 316px">
  <table class="mn-table" data-mn-striped>
    <thead>...</thead>
    <tbody>...</tbody>
    <tfoot>...</tfoot>
  </table>
</div>
```

### Do something with the chosen rows

There is a single event, `change`, and it always brings how the whole table is.

```ts
const table = document.querySelector('mn-data-table');

table.addEventListener('change', ({ detail }) => {
  sendButton.disabled = detail.selected.length === 0;
});

sendButton.addEventListener('click', () => {
  send(table.getState().selected);
  table.setState({ selected: [] });
});
```

### Cells your own way

`render` says what the cell shows: a text or an element. It sorts by the value, or by what `value` says.

```ts
import { enhanceDataTable } from '@moni-labs/ui';

enhanceDataTable<Customer>(element, {
  rows: customers,
  columns: [
    { key: 'name', label: 'Customer' },
    {
      key: 'joined',
      label: 'Joined',
      render: ({ joined }) => new Date(joined).toLocaleDateString('en'),
    },
    {
      key: 'profile',
      label: 'Profile',
      sortable: false,
      render: ({ id }) => {
        const link = document.createElement('a');
        link.href = `/customers/${id}`;
        link.textContent = 'See profile';
        return link;
      },
    },
  ],
});
```

### Rows that come from a server

With `total`, the table neither searches nor sorts: it says what is needed and waits. While someone types, it asks once they stop.

```ts
import { type DataTableState, enhanceDataTable } from '@moni-labs/ui';

const table = enhanceDataTable(element, {
  columns,
  searchable: true,
  pageSize: 25,
  total: 0,
  loading: true,
  onChange: (detail) => {
    if (['search', 'sort', 'page'].includes(detail.reason)) load(detail);
  },
});

let last = 0;
async function load({ query, sortKey, sortDirection, page, pageSize }: DataTableState) {
  const turn = ++last;
  const search = new URLSearchParams({
    query,
    sortKey,
    sortDirection,
    page: String(page),
    pageSize: String(pageSize),
  });
  const response = await fetch(`/api/customers?${search}`);
  const { rows, total } = await response.json();
  // Only the last answer counts
  if (turn === last) table.setRows(rows, total);
}
load(table.getState());
```

### With React

The state can be yours. `render` returns whatever you want: another component, for example.

```tsx
import { useState } from 'react';
import { DataTable, type DataTableColumn, type DataTableState } from '@moni-labs/ui-react';

const COLUMNS: DataTableColumn<Customer>[] = [
  {
    key: 'name',
    label: 'Customer',
    render: ({ id, name }) => <a href={`/customers/${id}`}>{name}</a>,
  },
  { key: 'spent', label: 'Purchases', numeric: true },
];

export function Customers() {
  const [state, setState] = useState<Partial<DataTableState>>({ pageSize: 25 });
  // Whatever you use to ask for data
  const { rows, total, isLoading } = useCustomers(state);

  return (
    <DataTable
      label="Customers"
      columns={COLUMNS}
      rows={rows}
      total={total}
      loading={isLoading}
      searchable
      state={state}
      onChange={(event) => setState(event.detail)}
    />
  );
}
```

### With Vue

The state goes in `v-model:state`, and each column has a slot for its cells.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { DataTable, type DataTableColumn } from '@moni-labs/ui-vue';

defineProps<{ rows: Customer[] }>();

const columns: DataTableColumn<Customer>[] = [
  { key: 'name', label: 'Customer' },
  { key: 'spent', label: 'Purchases', numeric: true },
];
const state = ref({ pageSize: 25 });
</script>

<template>
  <DataTable label="Customers" :columns="columns" :rows="rows" searchable v-model:state="state">
    <template #cell-name="{ row }">
      <a :href="'/customers/' + row.id">{{ row.name }}</a>
    </template>
  </DataTable>
</template>
```

## Custom elements

### `<mn-data-table>`

A table that sorts, searches, goes page by page, and lets the user choose rows and columns. The table goes inside, or it is made from `columns` and `rows`. When the user does something, it fires `change` with a `DataTableDetail`.

- `columns` (property, `readonly DataTableColumn<DataTableRow>[]`): The columns, when the table is not in the HTML.
- `rows` (property, `readonly DataTableRow[]`): The rows, when the table is not in the HTML.
- `row-key` (`string`, default `"id"`): What tells a row from the rest. By default, its `id`.
- `searchable` (`boolean`): Puts a search bar over it.
- `search-placeholder` (`string`): Text of the empty search bar.
- `selectable` (`boolean`): Puts a checkbox on each row, and one for all of them.
- `page-size` (`number`, default `0`): Rows on each page. By default, all of them.
- `page-sizes` (`string`): Sizes of page to choose from, as in `10 25 50`.
- `column-menu` (`boolean`): Puts a button with the list of columns, to put some away.
- `total` (`number`): How many rows there are on a server that searches, sorts and cuts them.
- `loading` (`boolean`): The rows are on their way.
- `empty-text` (`string`): Text without any row to show.
- `getState()` (method, `DataTableState`): How it is now: the search, the order, the page, and the chosen rows and columns.
- `setState(state: Partial<DataTableState>)` (method): Changes what it is told, and leaves the rest. Fires no event.
- `refresh()` (method): Looks at the rows again, after changing the ones of the HTML.
- `change` (event, `CustomEvent<DataTableDetail>`): The user has searched, sorted, chosen rows, put a column away or gone to another page.

## React and Vue

### `<DataTable>`

A table that sorts, searches, goes page by page, and lets the user choose rows and columns.

- `label` (required, `string`): What the table is about, for screen readers.
- `columns` (required, `readonly TableColumn<Row, ReactNode>[]`): Its columns, in order: `key`, `label` and, if needed, `numeric`, `sortable`, `hideable`, `value(row)` and `render(row)`.
- `rows` (required, `readonly Row[]`): What it shows: an object for each row.
- `rowKey` (`string`): What tells a row from the rest. By default, its `id`; without one, its position does.
- `searchable` (`boolean`): Puts a search bar over it.
- `searchPlaceholder` (`string`): Text of the empty search bar.
- `selectable` (`boolean`): Puts a checkbox on each row, and one for all of them.
- `columnMenu` (`boolean`): Puts a button with the list of columns, to put some away.
- `pageSize` (`number`): Rows on each page. By default, the first of `pageSizes`, or all of them.
- `pageSizes` (`readonly number[]`): Sizes of page to choose from: `[10, 25, 50]`.
- `total` (`number`): How many rows there are on a server that searches, sorts and cuts them. The table then shows `rows` as they come.
- `loading` (`boolean`): The rows are on their way. By default, with `total`, from what the user does until there are other `rows`.
- `locale` (`string`): Language to sort by. By default, the one of the page.
- `empty` (`content`): What it shows without any row. By default, a short text.
- `actions` (`content`): What else goes over the table, at the end of the search bar.
- `state`, `defaultState` (`Partial<DataTableState>`): How the table is, when the page keeps it: `query`, `sortKey`, `page`, `selected`… What is left out, the table keeps by itself.
- `onChange` (event, `CustomEvent<DataTableDetail>`): The user has searched, sorted, chosen… `detail` is how the table is now, with the `reason`, `count` and `pageCount`.

In Vue, also: `v-model:state`.

### `<Table>`

A table that slides sideways when it does not fit. `<thead>` and `<tbody>` go inside.

- `label` (required, `string`): What the table is about, for screen readers.
- `striped` (`boolean`): Every other row with a little color.
- `spacing` (`"compact" | "spacious"`): Rows closer together or further apart.

### `<Paginator>`

Goes through a long list, page by page.

- `count` (required, `number`): How many things there are in all.
- `page`, `defaultPage` (`number`): The page in view, from 1.
- `pageSize`, `defaultPageSize` (`number`): Things on each page.
- `pageSizes` (`readonly number[]`): Sizes of page to choose from: `[10, 25, 50]`.
- `numbers` (`boolean`): Shows the numbers of the pages too, to jump to one. A phone has no room for them.
- `label` (`string`): What it goes through, for screen readers. With it, it is one of the places to go to in the page.
- `onChange` (event, `CustomEvent<PaginatorDetail>`): Another page, or another size: `detail` has `page`, `pageSize`, `count` and `pageCount`.

In Vue, also: `v-model`, `v-model:page`, `v-model:pageSize`.

## Classes and attributes

- `.mn-data-table` (`class`): Holds the table, and adds everything else to it.
- `data-mn-searchable` (`boolean`): On `.mn-data-table`. A search box on top. It ignores accents and capital letters.
- `data-mn-search-placeholder` (`text`): On `.mn-data-table`. What the empty search box says.
- `data-mn-selectable` (`boolean`): On `.mn-data-table`. A checkbox on each row, and another one for all of them.
- `data-mn-page-size` (`number`, default `0`): On `.mn-data-table`. Rows on each page. With 0, all of them together.
- `data-mn-page-sizes` (`list`): On `.mn-data-table`. Page sizes to choose from: 10 25 50.
- `data-mn-column-menu` (`boolean`): On `.mn-data-table`. A button with the list of columns, to put some away.
- `data-mn-total` (`number`): On `.mn-data-table`. How many rows the server has, when it is the one that searches, sorts, and hands out the pages.
- `data-mn-loading` (`boolean`): On `.mn-data-table`. The rows are on their way.
- `data-mn-empty-text` (`text`): On `.mn-data-table`. What it says without any row.
- `data-mn-row-key` (`text`, default `"id"`): On `.mn-data-table`. The value that tells each row from the rest, when they come from JavaScript.
- `.mn-data-table-toolbar` (`class`): The bar on top. Write it yourself to add your own buttons to it.
- `data-mn-key` (`text`): On each `<th>`. Name of the column. Without it, its text.
- `data-mn-sortable` (`"false"`): On each `<th>`. It does not sort the table.
- `data-mn-hideable` (`"false"`): On each `<th>`. It cannot be put away.
- `data-mn-value` (`text`): On each `<tr>`, what tells it from the rest. On each `<td>`, the value it sorts by, when it is not its text.
- `data-mn-empty-row` (`boolean`): On a `<tr>`. What is there without any row, instead of the text.
- `.mn-table-container` (`class`): The border, and the scrolling sideways when the table does not fit.
- `.mn-table` (`class`): The table. It is enough when it is only for reading.
- `.mn-table-num` (`class`): On `<th>` and `<td>`. Figures aligned at the end, all with the same width.
- `data-mn-striped` (`boolean`): On `.mn-table`. Alternating bands.
- `data-mn-spacing` (`"compact" | "spacious"`): On `.mn-table`. Rows closer together or further apart.
- `data-mn-col` (`"min"`): On `<th>` and `<td>`. The column takes only what it needs.

## JavaScript

- `enhanceDataTable(el, options?)` (`DataTableHandle`): Options: `columns`, `rows`, `rowKey`, `searchable`, `searchPlaceholder`, `selectable`, `pageSize`, `pageSizes`, `columnMenu`, `total`, `loading`, `emptyText`, `state`, and `onChange`. Returns how to undo it, with `getState()`, `setState(state)`, `setRows(rows, total?)`, `setLoading(loading)`, and `refresh()`.
- `DataTableColumn` (`interface`): A column: `key`, `label`, `numeric`, `sortable`, `hideable`, `value(row)`, and `render(row)`.
- `DataTableState` (`interface`): How the table is: `query`, `sortKey`, `sortDirection`, `selected`, `page`, `pageSize`, and `hiddenColumns`.

## Events

- `change` (`CustomEvent<DataTableDetail>`): On `.mn-data-table`. Brings the whole state, with `count` and `pageCount`, and in `reason` what has just been done: `search`, `sort`, `select`, `page`, or `columns`.

## Notes

- Give each row an `id`, or a `data-mn-value` in HTML. Without it, what is chosen is remembered by its position.
- When the rows change, the order, the search, and what is chosen stay. If they are written in HTML, call `refresh()` afterwards.
- Figures are read in the language of the page: in English, 1,250.50 is one thousand two hundred and fifty and a half.
- Rows written in HTML are all in the page, also the ones that are not in view. With several thousands, pass them in `rows` or ask the server for each page.
- A row with merged cells (`colspan`) does not sort well, because its cells do not match the columns.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through the search box, the list of columns, the table, the headers that sort, the checkboxes, and the pages. |
| `Enter / Space` | On a header, sorts: first from lowest to highest, then the other way around, and the third time it goes back to how it was. |
| `Space` | On a checkbox, chooses the row or lets it go. |
| `← / →` | With the focus on the table, scroll it when it does not fit. |

- The table, the headers, and the checkboxes show the focus with a 3-pixel border.
- After sorting, the focus stays on the same header, and on the same row if it was on one.
- A header that sorts can be pressed along 44 pixels of height.
- With forced colors, the chosen row uses the system’s highlight color.
- With prefers-reduced-motion, the line that announces the wait does not move.
- Say what the table is about with an `aria-label` on its container, or with a `<caption>`.
- If the first column names the row, write it with `<th scope="row">`.
- Do not leave a status to a color alone: give it a word too.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Cell | `th, td` | 14 × 16px | Above and at the sides. 2px less above at each level of density |
| Compact | `data-mn-spacing="compact"` | 6 × 12px | - |
| Roomier | `data-mn-spacing="spacious"` | 18 × 20px | - |
| Arrow of the order | `.mn-table-sort` | 18px | The button is the whole header, 44px tall |
| Waiting for rows | `aria-busy` | 4px | A line that moves over the header |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Frame | `--mn-color-surface / --mn-color-outline-variant` | background / border | - |
| Header | `--mn-color-surface-container / --mn-color-on-surface-variant` | background / text | The footer, the same background and `--mn-color-on-surface` |
| Chosen row | `--mn-color-primary` | 12% | - |
| Striped rows | `--mn-color-on-surface` | 3.5% | With `data-mn-striped` |
| Corners | `--mn-shape-lg` | 16px | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover | `:hover` | 8% | The whole row |
| With the focus | `:focus-visible` | 3px | The frame, to scroll it with the arrows |
| Sorted column | `aria-sort` | arrow | Up, from less to more |
| High contrast | `forced-colors` | color | The chosen row takes the selection color of the system |
