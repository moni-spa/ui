/** What the page asks of a component, in the call or in its HTML. */
import { dataAttr } from './prefix.ts';

/** What an option takes: its value when nobody gives one, or only its type. */
type Kind = string | number | boolean | typeof String | typeof Number | typeof Boolean | typeof Array;

type Given<Value, K> = K extends typeof String | typeof Number | typeof Boolean | typeof Array ? Value | undefined : NonNullable<Value>;

/** `valueStart` → `value-start`, `is24h` → `is-24h` */
export const kebabCase = (name: string): string => name.replace(/[A-Z]|\d+/g, (part) => `-${part.toLowerCase()}`);

/**
 * Reads the options of a component: the ones of the call, and if not the ones of the HTML, where `valueStart` is
 * `data-mn-value-start`. Something that is on or off is off with `"false"`, and on with any other text. The items of a
 * list go with commas between them, or with spaces.
 */
export function readOptions<Options extends object, const Kinds extends { [Name in keyof Options]?: Kind }>(
  el: HTMLElement,
  options: Options,
  kinds: Kinds,
  prefix: string,
): { [Name in keyof Kinds & keyof Options]: Given<Options[Name], Kinds[Name]> } {
  const read = (name: string, kind: Kind) => {
    const text = el.getAttribute(dataAttr(kebabCase(name), prefix));
    const initial = typeof kind === 'function' ? undefined : kind;
    if (text === null) return initial;
    if (typeof kind === 'boolean' || kind === Boolean) return text !== 'false';
    if (kind === Array) return text.split(text.includes(',') ? ',' : /\s+/).map((item) => item.trim()).filter(Boolean);
    if (kind !== Number && typeof kind !== 'number') return text || initial;
    return text.trim() === '' || Number.isNaN(Number(text)) ? initial : Number(text);
  };
  const entries = Object.entries(kinds as Record<string, Kind>).map(([name, kind]) => [
    name,
    (options as Record<string, unknown>)[name] ?? read(name, kind),
  ]);
  return Object.fromEntries(entries);
}
