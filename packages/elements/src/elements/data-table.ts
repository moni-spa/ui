import {
  cls,
  type DataTableColumn,
  type DataTableDetail,
  type DataTableHandle,
  type DataTableRow,
  type DataTableState,
  enhanceDataTable,
} from '@moni-labs/ui';
import { FIRST_STATE } from '@moni-labs/ui/internal';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-data-table>`: a table that sorts, searches, goes page by page, and lets the user choose rows and columns.
 * The table goes inside, or it is made from `columns` and `rows`. When the user does something, it fires `change`
 * with a `DataTableDetail`.
 */
export type MoniDataTableElement = Emits<{
  /** The user has searched, sorted, chosen rows, put a column away or gone to another page. */
  change: CustomEvent<DataTableDetail>;
}> &
  HTMLElement & {
    /** The columns, when the table is not in the HTML. */
    columns: readonly DataTableColumn[] | null;
    /** The rows, when the table is not in the HTML. */
    rows: readonly DataTableRow[] | null;
    /** What tells a row from the rest. By default, its `id`. */
    rowKey: string;
    /** Puts a search bar over it. */
    searchable: boolean;
    /** Text of the empty search bar. */
    searchPlaceholder: string | null;
    /** Puts a checkbox on each row, and one for all of them. */
    selectable: boolean;
    /** Rows on each page. By default, all of them. */
    pageSize: number;
    /** Sizes of page to choose from, as in `10 25 50`. */
    pageSizes: string | null;
    /** Puts a button with the list of columns, to put some away. */
    columnMenu: boolean;
    /** How many rows there are on a server that searches, sorts and cuts them. */
    total: number | null;
    /** The rows are on their way. */
    loading: boolean;
    /** Text without any row to show. */
    emptyText: string | null;
    /** How it is now: the search, the order, the page, and the chosen rows and columns. */
    getState(): DataTableState;
    /** Changes what it is told, and leaves the rest. Fires no event. */
    setState(state: Partial<DataTableState>): void;
    /** Looks at the rows again, after changing the ones of the HTML. */
    refresh(): void;
  };

export function createDataTable(prefix: string): new () => MoniDataTableElement {
  return class extends baseElement(prefix) {
    static override props = {
      rowKey: 'id',
      searchable: false,
      searchPlaceholder: String,
      selectable: false,
      pageSize: 0,
      pageSizes: String,
      columnMenu: false,
      total: Number,
      loading: false,
      emptyText: String,
    };

    declare rowKey: string;
    declare searchable: boolean;
    declare searchPlaceholder: string | null;
    declare selectable: boolean;
    declare pageSize: number;
    declare pageSizes: string | null;
    declare columnMenu: boolean;
    declare total: number | null;
    declare loading: boolean;
    declare emptyText: string | null;

    private _columns: readonly DataTableColumn[] | null = null;
    private _rows: readonly DataTableRow[] | null = null;
    private _handle: DataTableHandle | null = null;
    /** What the user had done, when it has to be set up again, or what the page asks for before it is. */
    private _state: Partial<DataTableState> = {};

    get columns(): readonly DataTableColumn[] | null {
      return this._columns;
    }
    set columns(value: readonly DataTableColumn[] | null) {
      this._columns = value;
      this.rebuild();
    }

    get rows(): readonly DataTableRow[] | null {
      return this._rows;
    }
    set rows(value: readonly DataTableRow[] | null) {
      this._rows = value;
      // They have arrived
      this.loading = false;
      this._handle?.setRows(value ?? [], this.total ?? undefined);
    }

    getState(): DataTableState {
      return this._handle?.getState() ?? { ...FIRST_STATE, ...this._state };
    }
    setState(state: Partial<DataTableState>): void {
      this._state = { ...this._state, ...state };
      this._handle?.setState(state);
    }
    refresh(): void {
      this._handle?.refresh();
    }

    protected setup(): void {
      this.classList.add(cls('data-table', prefix));
      const handle = enhanceDataTable(this, {
        prefix,
        columns: this._columns ?? undefined,
        rows: this._rows ?? undefined,
        rowKey: this.rowKey,
        searchable: this.searchable,
        searchPlaceholder: this.searchPlaceholder ?? undefined,
        selectable: this.selectable,
        pageSize: this.pageSize,
        pageSizes: this.pageSizes?.split(/[\s,]+/).map(Number),
        columnMenu: this.columnMenu,
        total: this.total ?? undefined,
        loading: this.loading,
        emptyText: this.emptyText ?? undefined,
        state: this._state,
      });
      this._handle = handle;
      this._disposers.push(() => {
        this._state = handle.getState();
        handle();
        this._handle = null;
      });
    }

    protected override update(name: string): void {
      // Starting over would take the focus away from the search bar
      if (name === 'loading') this._handle?.setLoading(this.loading);
      else if (name === 'page-size') this.setState({ pageSize: this.pageSize, page: 1 });
      else if (name === 'total' && this._columns && this.total !== null) this._handle?.setRows(this._rows ?? [], this.total);
      else this.rebuild();
    }
  };
}

/** Registers `<mn-data-table>`. */
export const defineDataTable = (options?: DefineOptions): string => define('data-table', createDataTable, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-data-table': MoniDataTableElement;
  }
}
