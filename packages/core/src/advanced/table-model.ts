/** What a table and a paginator show, worked out from their data. It knows nothing about the page. */
import { clamp } from './math.ts';
import { decimalMark, readNumber } from './read-number.ts';

export type SortDirection = 'ascending' | 'descending';

/** What the user has done with a table so far. */
export interface DataTableState {
  /** Text of the search bar. */
  query: string;
  /** `key` of the column it is sorted by, or an empty text for the order they came in. */
  sortKey: string;
  sortDirection: SortDirection;
  /** The chosen rows, by their id. */
  selected: string[];
  /** From 1. */
  page: number;
  /** Rows on each page; 0 for all of them together. */
  pageSize: number;
  /** `key` of the columns that have been put away. */
  hiddenColumns: string[];
}

export const FIRST_STATE: Readonly<DataTableState> = {
  query: '',
  sortKey: '',
  sortDirection: 'ascending',
  selected: [],
  page: 1,
  pageSize: 0,
  hiddenColumns: [],
};

/** How to read the rows, wherever they are. */
export interface RowReader<Row> {
  /** What a column sorts by. */
  value(row: Row, key: string): unknown;
  /** What a row says in each column, to search in it. */
  texts(row: Row): readonly string[];
  /** The columns, in the same order as the texts. */
  keys: readonly string[];
  isNumeric(key: string): boolean;
}

/** What has to be known of a column to read rows that come from data. */
export interface ColumnReader<Row> {
  key: string;
  numeric?: boolean | undefined;
  value?: ((row: Row) => unknown) | undefined;
  render?: ((row: Row) => unknown) | undefined;
}

/** What a row has in a column. */
export const valueOf = <Row extends object>(row: Row, { key, value }: ColumnReader<Row>): unknown =>
  value ? value(row) : (row as Record<string, unknown>)[key];

/** A number written as in code, `"12.50"`, is exact; with any other text, there is still to see which one it says. */
export const exact = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() !== '' && !Number.isNaN(Number(value)) ? Number(value) : value;

/** Reads rows that come from data. It searches in what the user sees, if it is a text, and if not in its value. */
export function readerOf<Row extends object>(columns: readonly ColumnReader<Row>[]): RowReader<Row> {
  const said = new WeakMap<Row, string[]>();
  const say = (row: Row, column: ColumnReader<Row>) => {
    const shown = column.render?.(row);
    if (typeof shown === 'string' || typeof shown === 'number') return String(shown);
    const value = valueOf(row, column);
    return value === undefined || value === null || value instanceof Date ? '' : String(value);
  };
  return {
    keys: columns.map(({ key }) => key),
    value(row, key) {
      const column = columns.find((column) => column.key === key);
      const value = column && valueOf(row, column);
      return column?.numeric ? exact(value) : value;
    },
    texts(row) {
      let texts = said.get(row);
      if (!texts) said.set(row, (texts = columns.map((column) => say(row, column))));
      return texts;
    },
    isNumeric: (key) => columns.some((column) => column.key === key && column.numeric),
  };
}

export interface TableView<Row> {
  /** The rows that match, in order. */
  matching: Row[];
  /** The ones of this page. */
  shown: Row[];
  /** How many match, also the ones that are still on the server. */
  count: number;
  page: number;
  pageCount: number;
}

export const pageCountOf = (count: number, pageSize: number): number => (pageSize > 0 ? Math.max(1, Math.ceil(count / pageSize)) : 1);

/** The sizes to choose from, with the one in use, from the smallest one. */
export const sizesOf = (sizes: readonly (number | string)[] | undefined, size: number): number[] =>
  [...new Set([...(sizes ?? []).map(Number), size])].filter((n) => n > 0).sort((a, b) => a - b);

/** Pages of another size: what was first in view still is. */
export const resized = ({ page, pageSize }: { page: number; pageSize: number }, size: number) => ({
  page: Math.floor(((page - 1) * pageSize) / size) + 1,
  pageSize: size,
});

/** The numbers that fit, always with the first and the last one. A 0 is a gap: `[1, 0, 4, 5, 6, 0, 12]`. */
export function pageNumbers(page: number, pageCount: number): number[] {
  const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pageCount <= 7) return run(1, pageCount);
  if (page <= 4) return [...run(1, 5), 0, pageCount];
  if (page >= pageCount - 3) return [1, 0, ...run(pageCount - 4, pageCount)];
  return [1, 0, ...run(page - 1, page + 1), 0, pageCount];
}

const plain = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Compares amounts with amounts and texts with texts. What is missing goes last, either way. */
function sorted<Row>(rows: Row[], { sortKey, sortDirection }: DataTableState, reader: RowReader<Row>, locale?: string): Row[] {
  const isNumeric = reader.isNumeric(sortKey);
  const decimal = isNumeric ? decimalMark(locale) : '.';
  const read = (value: unknown): number | string | null => {
    if (value instanceof Date || typeof value === 'boolean') value = Number(value);
    if (typeof value === 'string' && isNumeric) value = readNumber(value, decimal);
    if (typeof value === 'number') return Number.isNaN(value) ? null : value;
    return value === undefined || value === null || value === '' ? null : String(value);
  };
  let collator: Intl.Collator;
  try {
    collator = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  } catch {
    // A `lang` that is not a language
    collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
  }
  const values = new Map(rows.map((row) => [row, read(reader.value(row, sortKey))]));
  const factor = sortDirection === 'ascending' ? 1 : -1;
  return rows.sort((a, b) => {
    const x = values.get(a)!;
    const y = values.get(b)!;
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    return (typeof x === 'number' && typeof y === 'number' ? x - y : collator.compare(String(x), String(y))) * factor;
  });
}

/**
 * Searches, sorts and cuts the rows. A row matches when it has every word, in any order and in any column. With
 * `total` there is nothing to do: the server has already done it.
 */
export function viewOf<Row>(
  rows: readonly Row[],
  state: DataTableState,
  reader: RowReader<Row>,
  { locale, total }: { locale?: string | undefined; total?: number | undefined } = {},
): TableView<Row> {
  const isRemote = total !== undefined;
  const { pageSize } = state;
  let matching = [...rows];
  if (!isRemote) {
    const words = plain(state.query).split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      const isSeen = reader.keys.map((key) => !state.hiddenColumns.includes(key));
      matching = matching.filter((row) => {
        const text = plain(reader.texts(row).filter((_, i) => isSeen[i] ?? true).join('\n'));
        return words.every((word) => text.includes(word));
      });
    }
    if (state.sortKey) matching = sorted(matching, state, reader, locale);
  }
  const count = total ?? matching.length;
  const pageCount = pageCountOf(count, pageSize);
  const page = clamp(state.page, 1, pageCount);
  const start = (page - 1) * pageSize;
  return { matching, shown: isRemote || pageSize <= 0 ? matching : matching.slice(start, start + pageSize), count, page, pageCount };
}

/** What pressing the header of a column does: up, down, and back to the order they came in. */
export function nextSort({ sortKey, sortDirection }: DataTableState, key: string): Pick<DataTableState, 'sortKey' | 'sortDirection' | 'page'> {
  const isSame = sortKey === key;
  const isDown = isSame && sortDirection === 'descending';
  return { sortKey: isDown ? '' : key, sortDirection: isSame && !isDown ? 'descending' : 'ascending', page: 1 };
}

/** The state with what the page asks for. Other rows start on their first page. */
export function changed(state: DataTableState, next: Partial<DataTableState>): DataTableState {
  const isOther = next.query !== undefined || next.sortKey !== undefined;
  return { ...state, ...(isOther && { page: 1 }), ...next };
}

/** Adds some items to a list, or takes them off. */
export const toggled = (list: readonly string[], items: readonly string[], on: boolean): string[] => {
  const rest = list.filter((item) => !items.includes(item));
  return on ? [...rest, ...items] : rest;
};
