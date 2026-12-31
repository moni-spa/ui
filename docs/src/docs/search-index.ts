/** What the search of the docs looks in, and in which order it gives what it finds. */

import { ICONS } from '../icons.ts';
import { apiModule } from './api-names.ts';
import { CSS_CLASSES, CSS_VARIABLES } from './css-names.ts';
import { translateCategory, translateSection } from './i18n.ts';
import {
  getLocalizedComponentSummary,
  getLocalizedComponentTitle,
  getLocalizedPageGroup,
  getLocalizedPageSummary,
  getLocalizedPageTitle,
} from './i18n-content.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES, resolveRoute } from './registry.ts';
import { escapeHtml } from './templates.ts';
import type { DocLang, SearchEntry, SearchEntryKind } from './types.ts';

/** Without capitals or accents. */
const fold = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function buildSearchIndex(lang: DocLang): readonly SearchEntry[] {
  const en = lang === 'en';
  const entries: SearchEntry[] = [];
  const add = (entry: Omit<SearchEntry, 'searchText'>, ...words: readonly (string | undefined)[]) =>
    entries.push({ ...entry, searchText: fold([entry.title, entry.group, entry.summary, entry.route, ...words].filter(Boolean).join(' ')) });

  for (const page of ALL_DOC_PAGES) {
    if (!page.route) continue;
    const section = translateSection(page.section, lang);
    add(
      {
        kind: 'page',
        route: page.route,
        title: getLocalizedPageTitle(page, lang),
        section,
        group: getLocalizedPageGroup(page, lang) ?? section,
        summary: getLocalizedPageSummary(page, lang),
        icon: page.icon,
      },
      page.title,
      page.titleEn,
      ...page.keywords,
      ...(page.keywordsEn ?? []),
    );
  }

  const components = translateSection('componentes', lang);
  add({
    kind: 'page',
    route: 'componentes',
    title: components,
    section: components,
    group: components,
    summary: en ? `All ${ALL_COMPONENTS.length}, in the order of Material 3.` : `Los ${ALL_COMPONENTS.length}, en el orden de Material 3.`,
    icon: ICONS.widgets,
  });
  for (const component of ALL_COMPONENTS) {
    const { develop, specs } = component;
    add(
      {
        kind: 'component',
        route: `componentes/${component.slug}`,
        title: getLocalizedComponentTitle(component, lang),
        section: components,
        group: translateCategory(component.category, lang),
        summary: getLocalizedComponentSummary(component, lang),
        icon: component.icon,
      },
      component.title,
      component.cssModule,
      ...(component.elements ?? []),
      ...[...develop.attributes, ...(develop.jsApi ?? []), ...(develop.events ?? [])].map((row) => row.name),
      ...specs.tokens.map((token) => token.tokenOrAttr),
      ...component.keywords,
    );
  }

  // The names of the code lead to the page that explains them
  const about = (route: string) => {
    const found = resolveRoute(route);
    return found.kind === 'component' ? getLocalizedComponentTitle(found.component, lang) : found.kind === 'doc' ? getLocalizedPageTitle(found.page, lang) : '';
  };
  const known = new Set<string>();
  for (const path of ['@moni-labs/ui', '@moni-labs/ui-react', '@moni-labs/ui-elements', '@moni-labs/ui-theme', '@moni-labs/ui-icons']) {
    const { values, types } = apiModule(path);
    const tagged = path === '@moni-labs/ui-react';
    for (const { name, route } of [...values, ...types]) {
      if (known.has(name)) continue;
      known.add(name);
      add({
        kind: 'api',
        route,
        title: /^[a-z]/.test(name) ? `${name}()` : tagged && values.some((value) => value.name === name) ? `<${name}>` : name,
        section: en ? 'Code' : 'Código',
        group: tagged ? 'React, Vue' : path,
        summary: about(route),
        icon: ICONS.code,
      });
    }
  }

  const section = en ? 'Styles' : 'Estilos';
  const iconOf = (route: string) => ALL_DOC_PAGES.find((page) => page.route === route)?.icon ?? ICONS.widgets;
  const style = (name: string, route: string, summary: string) =>
    add({ kind: 'token', route, title: name, tokenName: name, section, group: about(route), summary: summary.replaceAll('`', ''), icon: iconOf(route) }, name.replaceAll('-', ' '));
  for (const variable of CSS_VARIABLES) style(variable.name, variable.route, en ? variable.en : variable.es);
  for (const { group, rows } of CSS_CLASSES) {
    for (const row of rows) for (const name of row.names) style(name, 'estilos/clases-y-variables', (en ? row.en : row.es) ?? row.css ?? (en ? group.titleEn : group.title));
  }

  const apart = en ? 'To try things' : 'Para probar';
  add(
    {
      kind: 'tool',
      route: '__open_studio__',
      title: 'Theme Studio',
      section: apart,
      group: en ? 'Theme' : 'Tema',
      summary: en ? 'Colors, contrast, density and mode of these docs, and their CSS.' : 'Colores, contraste, densidad y modo de esta web, y su CSS.',
      icon: ICONS.palette,
    },
    'theme tema semilla seed imagen image variante variant oscuro dark rtl exportar export json tailwind',
  );
  const files: ReadonlyArray<readonly [href: string, title: string, summary: string, glyph: string, words: string]> = [
    ['./capture.html?comp=button-filled&preview=1', en ? 'One piece, enlarged' : 'Una pieza ampliada', en ? 'A single component, with its measures on top.' : 'Un solo componente, con sus medidas encima.', ICONS.zoomIn, 'capture medidas zoom'],
    ['./demo-inbox.html', en ? 'Demo: Mail' : 'Demo: Correo', en ? 'A small mail app with search, filters and undo.' : 'Una app de correo pequeña, con búsqueda, filtros y deshacer.', ICONS.mail, 'demo inbox email'],
    ['./demo-settings.html', en ? 'Demo: Settings' : 'Demo: Ajustes', en ? 'A settings panel that adapts as you change it.' : 'Un panel de ajustes que se adapta mientras lo cambias.', ICONS.settings, 'demo settings'],
    ['./demo-player.html', en ? 'Demo: Music' : 'Demo: Música', en ? 'A music player with a wavy bar, volume and a list of songs.' : 'Un reproductor con barra ondulada, volumen y lista de canciones.', ICONS.play, 'demo player'],
  ];
  for (const [externalHref, title, summary, glyph, words] of files) {
    const route = words.startsWith('demo') ? 'desarrollar/demos' : 'desarrollar/herramientas';
    add({ kind: 'tool', route, externalHref, title, section: apart, group: words.startsWith('demo') ? 'Demos' : about(route), summary, icon: glyph }, words);
  }
  return entries;
}

const indexes = new Map<DocLang, readonly SearchEntry[]>();
export function getSearchIndex(lang: DocLang): readonly SearchEntry[] {
  const index = indexes.get(lang) ?? buildSearchIndex(lang);
  indexes.set(lang, index);
  return index;
}

/** How well an entry answers one word; 0 when it has nothing to do with it. */
function points(entry: SearchEntry, word: string): number {
  const title = fold(entry.title).replace(/^[<.]|[()>]+$/g, '');
  if (title === word) return entry.kind === 'component' || entry.kind === 'page' ? 160 : 150;
  const last = entry.route.split('/').at(-1)!;
  const page = entry.kind === 'component' || entry.kind === 'page';
  if (page && (last === word || last === `${word}s`)) return 155;
  if (page && last.startsWith(word)) return 120;
  if (title.startsWith(word)) return page ? 110 : 95;
  if (title.includes(word)) return page ? 80 : 70;
  if (page && last.includes(word)) return 60;
  if (fold(entry.summary).includes(word)) return 24;
  return entry.searchText.includes(word) ? 12 : 0;
}

/** What answers every word, the best first. */
export function searchDocs(query: string, kind: SearchEntryKind | 'all', lang: DocLang): readonly SearchEntry[] {
  const pool = getSearchIndex(lang).filter((entry) => kind === 'all' || entry.kind === kind);
  const text = fold(query.trim());
  if (!text) return pool;
  const words = text.split(/\s+/);
  return pool
    .map((entry) => {
      const each = words.map((word) => points(entry, word));
      return { entry, score: each.includes(0) ? 0 : each.reduce((sum, one) => sum + one, 0) / each.length + (words.length > 1 && fold(entry.title).includes(text) ? 60 : 0) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}

/** A text with the words that were searched marked in it. */
export function markMatches(text: string, query: string): string {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const folded = fold(text);
  if (folded.length !== text.length) return escapeHtml(text);
  let html = '';
  let done = 0;
  while (words.length) {
    let start = -1;
    let end = -1;
    for (const word of words) {
      const at = folded.indexOf(word, done);
      if (at !== -1 && (start === -1 || at < start)) [start, end] = [at, at + word.length];
    }
    if (start === -1) break;
    html += `${escapeHtml(text.slice(done, start))}<mark class="doc-search-mark">${escapeHtml(text.slice(start, end))}</mark>`;
    done = end;
  }
  return html + escapeHtml(text.slice(done));
}
