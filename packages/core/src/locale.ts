/** In which language to write dates and numbers, and to read them. */

/** `es_ES` → `es-ES`, and nothing for what is not a language. */
function tagOf(text: string | null | undefined): string | undefined {
  if (!text) return undefined;
  try {
    return Intl.getCanonicalLocales(text.replaceAll('_', '-'))[0];
  } catch {
    return undefined;
  }
}

/** The language that is given, the one of the nearest `lang` or the one of the browser. */
export const localeOf = (el: Element, given?: string): string =>
  tagOf(given) ??
  tagOf(el.closest('[lang]')?.getAttribute('lang')) ??
  tagOf(typeof navigator === 'undefined' ? undefined : navigator.language) ??
  'en';

/** Turns the digits of a language into the ones that JavaScript knows: `١٢` → `12`. */
export function plainDigits(locale: string): (text: string) => string {
  const digits = [...new Intl.NumberFormat(locale, { useGrouping: false }).format(9876543210)].reverse();
  return (text) => text.replace(/\p{Nd}/gu, (digit) => (digits.includes(digit) ? String(digits.indexOf(digit)) : digit));
}
