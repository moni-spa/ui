/** What the `DataTable` of React and Vue works out. Its HTML is in `parts.ts`. */
import { type DataTableColumn, type DataTableDetail, type DataTableReason, type DataTableRow, type DataTableState, sel } from '@moni-labs/ui';
import { emitValue, FIRST_STATE, localeOf, readerOf, type TableView, viewOf } from '@moni-labs/ui/internal';
import type { Memory } from './live.ts';

/** A column whose cells can hold a node of the framework. */
export type TableColumn<Row extends object = DataTableRow, Node = unknown> = Omit<DataTableColumn<Row>, 'render'> & {
  /** What goes in the cell, when it is not that value as it is. */
  render?: ((row: Row) => Node) | undefined;
};

/** What decides which rows show. */
export interface TableSource<Row extends object = DataTableRow> {
  columns: readonly TableColumn<Row>[];
  rows: readonly Row[];
  rowKey?: string | undefined;
  pageSize?: number | undefined;
  pageSizes?: readonly number[] | undefined;
  total?: number | undefined;
  loading?: boolean | undefined;
  state?: Partial<DataTableState> | undefined;
  defaultState?: Partial<DataTableState> | undefined;
  locale?: string | undefined;
}

/** What a table remembers. */
export interface KeptTable {
  state: DataTableState;
  /** The `pageSize` of the page the last time that the user did something: another one goes first. */
  pageSize: number | undefined;
  /** The search bar as it was written, with its spaces. */
  typed?: string | undefined;
  /** A server is not asked at each letter: the last ones are still to be told. */
  isTyping?: boolean | undefined;
  /** The rows there were when a server was asked for others. */
  asked?: { rows: readonly object[]; copy: readonly object[] } | undefined;
  /** The language of the page. A server does not know it. */
  locale?: string | undefined;
}

/** What is given, without what is `undefined`. */
const given = <Value extends object>(value: Value | undefined): Partial<Value> =>
  Object.fromEntries(Object.entries(value ?? {}).filter(([, item]) => item !== undefined)) as Partial<Value>;

export const startTable = ({ pageSize, pageSizes, defaultState }: TableSource): KeptTable => ({
  state: { ...FIRST_STATE, pageSize: pageSize ?? pageSizes?.[0] ?? 0, ...given(defaultState) },
  pageSize,
});

/** How the table is now, and how to change it. */
export function tableOf(p: TableSource, { now, set }: Memory<KeptTable>) {
  const { columns, total } = p;
  const rows = p.rows ?? [];
  const isRemote = total !== undefined;
  const ids = new Map(rows.map((row, i) => [row, String(row[p.rowKey ?? 'id'] ?? i)]));
  const state: DataTableState = {
    ...now.state,
    ...(p.pageSize !== undefined && p.pageSize !== now.pageSize && { pageSize: p.pageSize, page: 1 }),
    ...given(p.state),
  };
  if (!isRemote && state.selected.length > 0) {
    // One that is no longer there cannot be chosen; one of a server may be on another page
    const present = new Set(ids.values());
    state.selected = state.selected.filter((id) => present.has(id));
  }
  const reader = readerOf(columns);
  const look = (state: DataTableState, locale = p.locale ?? now.locale): TableView<DataTableRow> => viewOf(rows, state, reader, { locale, total });
  const { asked } = now;
  // A list that is changed in place is another one too
  const isAsked = asked !== undefined && asked.rows === rows && asked.copy.length === rows.length && rows.every((row, i) => row === asked.copy[i]);

  /** The user has done something. `at` is any element of the table. */
  const act = (at: Element, reason: DataTableReason, change: Partial<DataTableState>, typed = now.typed) => {
    const main = at.closest<HTMLElement>(sel('data-table'))!;
    const locale = localeOf(main, p.locale);
    const next = { ...state, ...change };
    const { count, page, pageCount } = look(next, locale);
    const asks = isRemote && reason !== 'select' && reason !== 'columns';
    set({
      state: next,
      pageSize: p.pageSize,
      locale,
      asked: asks ? { rows, copy: [...rows] } : asked,
      typed,
      isTyping: now.isTyping && reason !== 'search',
    });
    emitValue<DataTableDetail>(main, 'change', { ...next, page, reason, count, pageCount });
  };
  /** Another text in the search bar. */
  const search = (at: Element, typed: string) => {
    const query = typed.trim();
    if (query === state.query) set({ ...now, typed, isTyping: false });
    else act(at, 'search', { query, page: 1 }, typed);
  };

  return {
    state,
    view: look(state),
    isLoading: p.loading ?? isAsked,
    idOf: (row: object) => ids.get(row as DataTableRow)!,
    /** What the search bar shows. */
    text: now.typed !== undefined && (now.isTyping || now.typed.trim() === state.query) ? now.typed : state.query,
    act,
    search,
    type: (at: Element, typed: string) => (isRemote ? set({ ...now, typed, isTyping: true }) : search(at, typed)),
  };
}
