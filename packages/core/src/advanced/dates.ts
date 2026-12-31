/** A `Date`, or its text as in `<input type="date">`: `2026-03-15`. */
export type DateInput = Date | string | null;

/** A day without hours, at local midnight. Also for the years 0 to 99, which `new Date()` moves to 1900. */
export function civilDate(year: number, month0: number, day: number): Date {
  const d = new Date(0);
  d.setFullYear(year, month0, day);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** `2026-03-15` → that day at local midnight, or `null` if there is no such day. */
export function parseIsoDate(text: string | null | undefined): Date | null {
  const m = /^(\d{4,6})-(\d{2})-(\d{2})$/.exec(text?.trim() ?? '');
  if (!m) return null;
  const month0 = Number(m[2]) - 1;
  const date = civilDate(Number(m[1]), month0, Number(m[3]));
  return date.getMonth() === month0 ? date : null;
}

/** The day of a date, whatever its hour. */
export const dayOf = (date: DateInput | undefined): Date | null =>
  date instanceof Date ? civilDate(date.getFullYear(), date.getMonth(), date.getDate()) : parseIsoDate(date);

/** Writes a date as `<input type="date">` does: `2026-03-15`. */
export function toIsoDate(date: Date): string {
  const pad = (n: number, size = 2) => String(n).padStart(size, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Regions that do not start the week on Monday (Unicode CLDR), for browsers without `getWeekInfo()`
const SUNDAY_FIRST =
  'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';

const SATURDAY_FIRST = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';

/** First day of the week in a locale, from 0 (Sunday) to 6 (Saturday). */
export function firstWeekday(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const day = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
    if (day) return day % 7;
    const region = info.maximize().region ?? '';
    return SUNDAY_FIRST.includes(region) ? 0 : SATURDAY_FIRST.includes(region) ? 6 : 1;
  } catch {
    return 1;
  }
}

export function sameDay(a: Date | null, b: Date | null): boolean {
  return Boolean(
    a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(),
  );
}

/** Overflow-safe month arithmetic (e.g. Jan 31 + 1 month -> Feb 28/29). */
export function addMonths(date: Date, delta: number): Date {
  const y = date.getFullYear();
  const m = date.getMonth() + delta;
  const maxDay = civilDate(y, m + 1, 0).getDate();
  return civilDate(y, m, Math.min(date.getDate(), maxDay));
}
