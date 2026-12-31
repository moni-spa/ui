/** What the docs say of the tags and of the components of React and Vue, read from the code by `scripts/reference.ts`. */
import { afterEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { setLang } from '../docs/src/docs/i18n.ts';
import spanish from '../docs/src/docs/reference-es.json';
import { COMPONENTS, COMPONENTS_OF, renderReference, TAGS } from '../docs/src/docs/reference.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES } from '../docs/src/docs/registry.ts';
import type { DocsContext } from '../docs/src/docs/types.ts';
import { readReference } from '../scripts/reference.ts';

const ctx: DocsContext = {
  getCodePrefix: () => 'mn',
  setCodePrefix: () => {},
  navigate: () => {},
  refreshCodeBlocks: () => {},
  openThemeStudio: () => {},
  openSearch: () => {},
  getEffectiveScheme: () => 'light',
};

/** Tags and components that the pages of styles explain. */
const styles = ALL_DOC_PAGES.filter((page) => ['estilos/iconos', 'estilos/formas'].includes(page.route))
  .map((page) => page.render(ctx))
  .join('');

const draw = (html: string) => {
  const { document } = new Window();
  document.body.innerHTML = html;
  return document.body;
};

afterEach(() => setLang('es'));

describe('Reference of tags and components', () => {
  test('every tag and every component is explained in some page', () => {
    const tags = new Set(ALL_COMPONENTS.flatMap((def) => def.elements ?? []));
    const components = new Set(Object.values(COMPONENTS_OF).flat());
    expect(Object.keys(TAGS).filter((tag) => !tags.has(`mn-${tag}`) && !styles.includes(`<code>&lt;mn-${tag}&gt;</code>`))).toEqual([]);
    expect(Object.keys(COMPONENTS).filter((name) => !components.has(name) && !styles.includes(`<code>&lt;${name}&gt;</code>`))).toEqual([]);
    expect(Object.keys(COMPONENTS_OF).filter((slug) => !ALL_COMPONENTS.some((def) => def.slug === slug))).toEqual([]);
  });

  test('it says what the code says now', async () => {
    const now = await readReference();
    const written = { tags: TAGS, components: COMPONENTS };
    const lines = ({ tags, components }: typeof written) =>
      Object.entries({ ...tags, ...components }).flatMap(([name, { about, models, rows }]) => [
        `${name}: ${about} ${models ?? ''}`,
        ...rows.map((row) => `${name} ${JSON.stringify(row)}`),
      ]);
    const [was, is] = [new Set(lines(written)), new Set(lines(now))];
    expect([...is].filter((line) => !was.has(line)), 'run "bun run generate"').toEqual([]);
    expect([...was].filter((line) => !is.has(line)), 'run "bun run generate"').toEqual([]);
    // It reads the types of four packages
  }, 60_000);

  test('every sentence says something, and has its Spanish', () => {
    const said = new Set([...Object.values(TAGS), ...Object.values(COMPONENTS)].flatMap(({ about, rows }) => [about, ...rows.map((row) => row.about)]));
    expect(said.has('')).toBe(false);
    expect([...said].filter((text) => !(text in spanish))).toEqual([]);
    expect(Object.keys(spanish).filter((text) => !said.has(text))).toEqual([]);
    // The names of the code are the same in both
    const code = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map(([, name]) => name).sort();
    expect(Object.entries(spanish).filter(([en, es]) => code(en).join() !== code(es).join())).toEqual([]);
  });

  test('it is written in the language of the page, with the prefix of the reader', () => {
    setLang('en');
    const body = draw(renderReference(['mn-date-field', 'mn-date-picker'], ['DateField'], 'acme'));
    const [field, picker, component] = body.querySelectorAll('details');
    expect(field?.querySelector('summary code')?.textContent).toBe('<acme-date-field>');
    expect(field?.textContent).toContain('A field to write a date');
    // Two of a kind stay folded; one alone is open
    expect([field, picker, component].map((fold) => fold?.open)).toEqual([false, false, true]);
    expect(component?.querySelector('.doc-reference-foot')?.textContent).toContain('v-model');

    setLang('es');
    expect(draw(renderReference(['mn-date-field'], [], 'mn')).textContent).toContain('Un campo para escribir una fecha');
    expect(() => renderReference(['mn-nothing'], [], 'mn')).toThrow('<mn-nothing>');
  });
});
