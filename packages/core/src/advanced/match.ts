/** Finding what is typed in a text, whatever its accents and capitals, and marking it in the page. */

/** Lower case without accents, keeping every letter in its place. */
export const fold = (text: string): string =>
  text.toLowerCase().replace(/[\u00c0-\u024f]/g, (letter) => letter.normalize('NFD')[0]!);

/** What each component has marked, by the name of its highlight: the browser only has one set for each name. */
const marks = new Map<string, Map<HTMLElement, Range[]>>();

/**
 * Marks each of the `words` where they show in `items`, with the `::highlight()` of the styles. The text itself stays
 * as it was, so whoever has written it can go on doing so. Without words, `owner` takes its marks away.
 */
export function markMatches(
  owner: HTMLElement,
  items: Iterable<HTMLElement>,
  words: readonly string[],
  prefix: string,
  isStartOnly = false,
): void {
  if (typeof CSS === 'undefined' || !('highlights' in CSS) || typeof Highlight === 'undefined') return;
  const ranges: Range[] = [];
  const typed = words.map(fold).filter(Boolean);
  for (const item of typed.length > 0 ? items : []) {
    if (item.hidden) continue;
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      // The initials of an avatar are not part of what is read
      if (node.parentElement?.closest('[aria-hidden="true"]')) continue;
      const text = fold(node.textContent ?? '');
      for (const word of typed) {
        for (let at = text.indexOf(word); at !== -1 && !(isStartOnly && at > 0); at = text.indexOf(word, at + word.length)) {
          const range = document.createRange();
          range.setStart(node, at);
          range.setEnd(node, at + word.length);
          ranges.push(range);
        }
      }
    }
  }

  const name = `${prefix}-match`;
  const all = marks.get(name) ?? new Map<HTMLElement, Range[]>();
  if (ranges.length > 0) marks.set(name, all.set(owner, ranges));
  else if (!all.delete(owner)) return;
  if (all.size === 0) return void CSS.highlights.delete(name);
  const highlight = new Highlight();
  for (const range of [...all.values()].flat()) highlight.add(range);
  CSS.highlights.set(name, highlight);
}
