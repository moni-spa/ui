/** A long list of names with a box to search in it: the page of the API and the one of the CSS. */

import { icon, ICONS } from '../icons.ts';
import { translator } from './i18n.ts';
import { routeHref } from './templates.ts';
import type { DocsContext } from './types.ts';

/** `mn-focus trap` finds `createFocusTrap`: only letters and numbers count. */
export const plain = (text: string): string =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');

/** What a search finds: an item for each name, inside the `<section>` of its group. */
export const find = (...texts: readonly string[]): string => `data-find="${texts.map(plain).join(' ')}"`;

/** Names in columns, each with a link to the page that explains it. */
export const nameList = (names: readonly { readonly name: string; readonly route: string }[]): string => `
  <ul class="doc-names">
    ${names.map(({ name, route }) => `<li ${find(name)}><a href="${routeHref(route)}"><code>${name}</code></a></li>`).join('')}
  </ul>`;

/** An index with its box on top. What is given is one `<section>` for each group. */
export const nameIndex = (label: string, sections: string): string => `
  <div class="doc-index mn-stack">
    <div class="mn-stack mn-gap-2">
      <label class="mn-search-bar">
        ${icon(ICONS.search, 24)}
        <input type="search" placeholder="${label}" autocomplete="off" spellcheck="false" />
      </label>
      <p class="doc-index-count mn-body-medium mn-text-muted mn-m-0" role="status"></p>
    </div>
    ${sections}
  </div>`;

/** Hides what does not have what is searched, with the groups that are left empty. */
export function mountNameIndex(container: HTMLElement, ctx: DocsContext): () => void {
  const tr = translator(ctx);
  const index = container.querySelector<HTMLElement>('.doc-index')!;
  const search = index.querySelector('input')!;
  const count = index.querySelector<HTMLElement>('.doc-index-count')!;
  const look = () => {
    const wanted = plain(search.value);
    const shown = new Set<string>();
    index.toggleAttribute('data-finding', Boolean(wanted));
    for (const group of index.querySelectorAll('section')) {
      let any = false;
      for (const item of group.querySelectorAll<HTMLElement>('[data-find]')) {
        const found = item.dataset.find!.includes(wanted);
        item.hidden = !found;
        if (!found) continue;
        any = true;
        shown.add(item.dataset.find!);
      }
      group.hidden = Boolean(wanted) && !any;
      // A card, a fold or a subtitle with nothing found under it goes too.
      for (const part of group.querySelectorAll<HTMLElement>('dl, details, [data-part]')) {
        part.hidden = Boolean(wanted) && !part.querySelector('[data-find]:not([hidden])');
      }
      for (const fold of group.querySelectorAll('details')) fold.open = Boolean(wanted);
    }
    count.textContent = !wanted ? '' : shown.size ? tr(`${shown.size} con ese nombre`, `${shown.size} with that name`) : tr('Nada con ese nombre', 'Nothing with that name');
  };
  search.addEventListener('input', look);
  return () => search.removeEventListener('input', look);
}
