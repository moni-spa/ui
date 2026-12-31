/** Typing the first letters of an option to reach it, in menus, lists, trees and tabs. */

/** What a screen reader says of an element: its label, or its text without what is hidden from it. */
export function readableText(el: Element): string {
  const label = el.getAttribute('aria-label');
  if (label) return label;
  let text = '';
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === 3) text += node.textContent;
    else if (node.nodeType === 1 && (node as Element).getAttribute('aria-hidden') !== 'true') text += readableText(node as Element);
  }
  return text;
}

export interface Typeahead {
  /**
   * The option that a key leads to: the next one that starts with what has been typed, going back to the
   * first one after the last. `-1` when none does, and `null` when the key is not for typing.
   */
  find(event: KeyboardEvent, items: readonly Element[], current: number): number | null;
  /** Forgets what has been typed. */
  reset(): void;
}

/** Without accents or capital letters: with `u` one gets to «Último». */
const startsWith = (text: string, typed: string): boolean =>
  text.trim().slice(0, typed.length).localeCompare(typed, undefined, { sensitivity: 'base' }) === 0;

export function createTypeahead(textOf: (item: Element) => string = readableText): Typeahead {
  let typed = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  const reset = () => {
    clearTimeout(timer);
    typed = '';
  };
  return {
    reset,
    find(event, items, current) {
      const { key } = event;
      // A space is one more letter in the middle of a word. On its own, it presses the option
      if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey || (key === ' ' && !typed)) return null;
      typed += key.toLowerCase();
      clearTimeout(timer);
      timer = setTimeout(reset, 600);
      // The same letter again and again goes through the ones that start with it
      const word = Array.from(typed).every((letter) => letter === typed[0]) ? typed[0]! : typed;
      const start = word.length === 1 ? current + 1 : Math.max(current, 0);
      for (let i = 0; i < items.length; i += 1) {
        const at = (start + i) % items.length;
        if (startsWith(textOf(items[at]!), word)) return at;
      }
      return -1;
    },
  };
}
