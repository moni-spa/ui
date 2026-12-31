/** The search of the docs: what it knows, and what it gives first. */
import { describe, expect, test } from 'bun:test';
import { getSearchIndex, markMatches, searchDocs } from '../docs/src/docs/search-index.ts';
import { ALL_COMPONENTS, resolveRoute } from '../docs/src/docs/registry.ts';
import type { DocLang } from '../docs/src/docs/types.ts';

const first = (query: string, lang: DocLang = 'es') => searchDocs(query, 'all', lang)[0]?.route;

describe('Search of the docs', () => {
  test('what is written leads first to the page that explains it', () => {
    expect(first('slider')).toBe('componentes/sliders');
    expect(first('sliders', 'en')).toBe('componentes/sliders');
    expect(first('boton')).toBe('componentes/buttons');
    expect(first('Botón')).toBe('componentes/buttons');
    expect(first('tipografia')).toBe('estilos/tipografia');
    expect(first('typography', 'en')).toBe('estilos/tipografia');
    expect(first('tailwind')).toBe('desarrollar/tailwind');
    expect(first('createFocusTrap')).toStartWith('desarrollar/layout-observadores');
    expect(first('--mn-color-primary')).toBe('estilos/color');
    expect(searchDocs('mascara', 'all', 'es').some(({ route }) => route.startsWith('desarrollar/formularios'))).toBe(true);
    expect(searchDocs('mn-date-field', 'component', 'en')[0]?.route).toBe('componentes/date-time-pickers');
    expect(searchDocs('zzzz', 'all', 'es')).toEqual([]);
  });

  test('it knows every component, color and tool, and leads to pages that exist', () => {
    for (const lang of ['es', 'en'] as const) {
      const index = getSearchIndex(lang);
      expect(index.filter(({ kind }) => kind === 'component').length).toBe(ALL_COMPONENTS.length);
      expect(index.filter(({ tokenName }) => tokenName?.startsWith('--mn-color-')).length).toBe(62);
      expect(index.filter(({ kind }) => kind === 'tool').length).toBe(5);
      const lost = index.filter(({ route }) => !route.startsWith('__') && !resolveRoute(`#/${route}`).canonicalRoute);
      expect(lost.map(({ title }) => title)).toEqual([]);
    }
  });

  test('it marks what was searched, whatever its accents and capitals', () => {
    expect(markMatches('Botones con <icono>', 'BOTON')).toBe('<mark class="doc-search-mark">Boton</mark>es con &lt;icono&gt;');
    expect(markMatches('Máscaras', 'mascara')).toBe('<mark class="doc-search-mark">Máscara</mark>s');
  });
});
