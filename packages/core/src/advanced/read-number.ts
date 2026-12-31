/** `','` in Spanish, `'.'` in English. */
export function decimalMark(locale?: string): string {
  const mark = (tag?: string) => new Intl.NumberFormat(tag).formatToParts(1.5).find((part) => part.type === 'decimal')?.value ?? '.';
  try {
    return mark(locale);
  } catch {
    // A `lang` that is not a language
    return mark();
  }
}

/**
 * Reads a number as people write it: `1.200,50 €`, `12 500`, `−3.5 %`. `decimal` settles the ones that can be
 * read in two ways, such as `12.500`. Without a number inside, it gives `NaN`.
 */
export function readNumber(text: string, decimal = '.'): number {
  const found = /\d[\d.,'’\s]*/.exec(text);
  if (!found) return Number.NaN;
  // A space or an apostrophe belongs to the number only before a group of three
  let digits = /^[\d.,]+/.exec(found[0].replace(/['’\s](?=\d{3}(?!\d))/g, ''))![0].replace(/[.,]+$/, '');
  const last = Math.max(digits.lastIndexOf('.'), digits.lastIndexOf(','));
  if (last >= 0) {
    const mark = digits[last]!;
    const rest = digits.slice(0, last);
    const alone = !/[.,]/.test(rest);
    const grouped = rest.includes(mark) || (alone && mark !== decimal && digits.length - last === 4 && last <= 3 && digits[0] !== '0');
    digits = `${rest.replace(/[.,]/g, '')}${grouped ? '' : '.'}${digits.slice(last + 1)}`;
  }
  const negative = /(?:^|[\s(])[-−]\s*\p{Sc}?\s*$/u.test(text.slice(0, found.index));
  return Number(digits) * (negative ? -1 : 1);
}

/**
 * Reads a text that is one number: `1200`, `1.200,50 €`, `,5`. With two numbers, with groups that are not such or with
 * other words than `units`, it gives `NaN`: `10k` is not 10.
 */
export function onlyNumber(text: string, decimal = '.', units: readonly string[] = []): number {
  // Arabic has its own marks, and languages from right to left put invisible ones around the sign
  const plain = (part: string) => part.toLowerCase().replace(/[\u200e\u200f\u061c\u2066-\u2069]/g, '').replace(/٫/g, '.').replace(/٬/g, ',').trim();
  const bare = [...units].map(plain).filter(Boolean).sort((a, b) => b.length - a.length).reduce((rest, unit) => rest.replace(unit, ' '), plain(text));
  if (/\p{L}/u.test(bare)) return Number.NaN;
  const whole = bare.replace(/(?<![\d.,])(?=[.,]\d)/, '0');
  const [, before = '', run = ''] = /^(\D*)(\d(?:[\d.,'’\s]*\d)?)\D*$/.exec(whole) ?? [];
  const digits = run.replace(/['’\s](?=\d{3}(?!\d))/g, '');
  // One mark between the groups, and another one before the decimals
  if (!/^(?:\d+(?:[.,]\d+)?|\d{1,3}([.,])(?:\d{2,3}\1)*\d{3}(?:(?!\1)[.,]\d+)?)$/.test(digits)) return Number.NaN;
  return readNumber(digits, plain(decimal)) * (/[-−]/.test(before) ? -1 : 1) || 0;
}
