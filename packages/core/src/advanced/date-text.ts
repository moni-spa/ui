/** Dates as people write them, and what is wrong with them. */
import { messageFor } from '../forms/validate.ts';
import { plainDigits } from '../locale.ts';
import { getLabel } from '../prefix.ts';
import { civilDate, toIsoDate } from './dates.ts';

export interface DateLimits {
  min?: Date | null;
  max?: Date | null;
  isDateDisabled?: ((date: Date) => boolean) | null | undefined;
}

export interface DateText {
  /** How a date is written, with the letters of the language: `DD/MM/YYYY`. */
  readonly hint: string;
  /** `21/12/2026` */
  write: (date: Date) => string;
  /**
   * The `count` dates of a text, in order, or `null` if it says something else. They go with any mark between the
   * numbers, or without one; the year may have only two figures or not be there, and then it is the nearest one
   * that fits in `limits`.
   */
  read: (text: string, count: 1 | 2, limits?: DateLimits) => Date[] | null;
}

const FIGURES = { day: 2, month: 2, year: 4 } as const;
type Part = keyof typeof FIGURES;

export function dateTextOf(locale: string): DateText {
  const format = new Intl.DateTimeFormat(locale, { calendar: 'gregory', day: '2-digit', month: '2-digit', year: 'numeric' });
  const partsOf = (date: Date) => format.formatToParts(date).filter(({ type }) => type in FIGURES);
  const sample = format.formatToParts(civilDate(2026, 11, 21));
  const order = sample.map(({ type }) => type).filter((type) => type in FIGURES) as Part[];
  const mark = /[/.-]/.exec(sample.map(({ type, value }) => (type === 'literal' ? value : '')).join(''))?.[0] ?? '/';
  const plain = plainDigits(locale);

  /** `21 - 12 - 2026` and `21122026` are the same three numbers. */
  const numbersIn = (text: string): string[] => {
    return (plain(text).match(/\d+/g) ?? []).flatMap((run) => {
      const length = [8, 6].find((figures) => run.length % figures === 0);
      if (!length) return [run];
      const cut: string[] = [];
      for (let at = 0; at < run.length; ) {
        for (const part of order) cut.push(run.slice(at, (at += length === 6 ? 2 : FIGURES[part])));
      }
      return cut;
    });
  };

  const dateOf = (numbers: string[], { min, max }: DateLimits): Date | null => {
    const [first = '', , last = ''] = numbers;
    let names: Part[] = order;
    if (numbers.length < 3) names = order.filter((part) => part !== 'year');
    // `2026-12-21` is the same everywhere and, where the year goes first, `21/12/2026` can only be read in one way
    else if (first.length > 2) names = ['year', 'month', 'day'];
    else if (last.length > 2 && order[0] === 'year') names = ['day', 'month', 'year'];
    const at = (part: Part) => numbers[names.indexOf(part)] ?? '';
    let day = Number(at('day'));
    let month = Number(at('month'));
    if (month > 12) [day, month] = [month, day];

    const year = at('year');
    const now = new Date().getFullYear();
    let years = year.length === 4 ? [Number(year)] : [];
    if (year.length === 2) {
      // The one of this century, unless it is far ahead: `95` is 1995
      const near = now - (now % 100) + Number(year);
      years = near > now + 20 ? [near - 100, near] : [near, near - 100];
    } else if (!year) years = [now, now + 1, now - 1];
    const dates = years.map((y) => civilDate(y, month - 1, day)).filter((date) => date.getMonth() === month - 1 && date.getDate() === day);
    return dates.find((date) => !(min && date < min) && !(max && date > max)) ?? dates[0] ?? null;
  };

  return {
    hint: hintOf(locale, order, mark),
    write: (date) => partsOf(date).map(({ value }) => value).join(mark),
    read: (text, count, limits = {}) => {
      const numbers = numbersIn(text);
      const each = numbers.length / count;
      if (each !== 2 && each !== 3) return null;
      const dates: Date[] = [];
      for (let i = 0; i < numbers.length; i += each) {
        // The second one comes after the first: `28/12 – 3/1` goes into the next year
        const date = dateOf(numbers.slice(i, i + each), i ? { ...limits, min: dates[0]! } : limits);
        if (!date) return null;
        dates.push(date);
      }
      return dates.sort((a, b) => a.getTime() - b.getTime());
    },
  };
}

/** `TT.MM.JJJJ` in German: the letters are the ones that each language calls the day, the month and the year by. */
function hintOf(locale: string, order: Part[], mark: string): string {
  let nameOf = (part: Part): string => part;
  try {
    const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
    nameOf = (part) => names.of(part) ?? part;
  } catch {
    // Without the names in that language, the ones in English
  }
  const words = order.map(nameOf);
  const letters = words.map((word) => [...word][0]!.toLocaleUpperCase(locale));
  // Without capitals, or with two that start with the same one, only the whole words say it
  const isClear = new Set(letters).size === order.length && letters.every((letter) => letter !== letter.toLocaleLowerCase(locale));
  return order.map((part, i) => (isClear ? letters[i]!.repeat(FIGURES[part]) : words[i]!)).join(mark);
}

/** Why a date cannot be: it is before the first one, after the last one or off. The browser says the first two in its own words. */
export function dateProblem(
  dates: ReadonlyArray<Date | null>,
  { min, max, isDateDisabled }: DateLimits,
): [flags: ValidityStateFlags, message: string] | null {
  const [first, last = first] = dates.filter((date) => date !== null);
  if (!first || !last) return null;
  const say = (side: 'min' | 'max', limit: Date, date: Date, name: string) =>
    messageFor('input', { type: 'date', [side]: toIsoDate(limit), value: toIsoDate(date) }, `${name}: ${toIsoDate(limit)}`);
  if (min && first < min) return [{ rangeUnderflow: true }, say('min', min, first, getLabel('min', 'Minimum'))];
  if (max && last > max) return [{ rangeOverflow: true }, say('max', max, last, getLabel('max', 'Maximum'))];
  if (![first, last].some((date) => isDateDisabled?.(date))) return null;
  return [{ customError: true }, getLabel('dateUnavailable', 'That date is not available')];
}
