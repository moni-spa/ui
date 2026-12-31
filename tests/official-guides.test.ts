/**
 * Guidelines tab: every picture of m3.material.io recreated with real components.
 * Checks the markup of all of them; how they look is checked against the photos by eye.
 */
import { afterAll, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { setLang } from '../docs/src/docs/i18n.ts';
import { OFFICIAL_GUIDES, renderFigure, renderGuide } from '../docs/src/docs/official/index.ts';
import { guidePlays, PLAYS } from '../docs/src/docs/official/plays.ts';
import { ALL_COMPONENTS, getPrevNext, resolveRoute } from '../docs/src/docs/registry.ts';

const parse = (html: string) => {
  const { document } = new Window();
  document.body.innerHTML = html;
  return document.body;
};
const figures = OFFICIAL_GUIDES.flatMap((guide) => guide.sections.flatMap((section) => section.figures.map((figure) => ({ guide, figure, name: `${guide.slug} #${figure.id}` }))));

afterAll(() => setLang('es'));

describe('Official guidelines', () => {
  test('each guide belongs to a component, has a cover and shows no picture twice', () => {
    const slugs = new Set(ALL_COMPONENTS.map((component) => component.slug));
    expect(OFFICIAL_GUIDES.filter((guide) => !slugs.has(guide.slug)).map((guide) => guide.slug)).toEqual([]);
    expect(OFFICIAL_GUIDES.filter((guide) => !guide.cover).map((guide) => guide.slug)).toEqual([]);
    for (const guide of OFFICIAL_GUIDES) {
      const ids = guide.sections.flatMap((section) => section.figures.map((figure) => figure.id));
      expect(ids.length, guide.slug).toBeGreaterThan(0);
      expect(new Set(ids).size, guide.slug).toBe(ids.length);
    }
  });

  test('the circle only plays pictures that exist, and there is a button to stop it where something moves', () => {
    expect(Object.keys(PLAYS).sort()).toEqual(OFFICIAL_GUIDES.map((guide) => guide.slug).sort());
    for (const guide of OFFICIAL_GUIDES) {
      const ids = new Set(guide.sections.flatMap((section) => section.figures.map((figure) => String(figure.id))));
      expect(Object.keys(PLAYS[guide.slug]!).filter((id) => id !== 'cover' && !ids.has(id)), guide.slug).toEqual([]);
      expect(parse(renderGuide(guide.slug)).querySelectorAll('[data-of-motion]').length, guide.slug).toBe(guidePlays(guide.slug) ? 1 : 0);
    }
  });

  test('every figure is made of real components, never of one flat picture', () => {
    setLang('en');
    const flat = figures.filter(({ figure }) => !/\bmn-(?!text|font|color|body|label|title|headline|display)[a-z]/.test(figure.scene())).map(({ name }) => name);
    // A screen that needs no FAB, the shapes an item takes as it shrinks, and a page without the carousel snap
    expect(flat).toEqual(['fabs #255', 'carousel #448', 'carousel #451']);
  });

  for (const lang of ['es', 'en'] as const) {
    test(`every figure renders complete in ${lang}`, () => {
      setLang(lang);
      const broken = figures.filter(({ figure }) => /undefined|NaN|\[object |\bnull\b/.test(renderFigure(figure))).map(({ name }) => name);
      expect(broken).toEqual([]);
      const empty = figures.filter(({ figure }) => !figure[lang].trim()).map(({ name }) => name);
      expect(empty).toEqual([]);
    });
  }

  test('ids never repeat inside a page and every control has a name', () => {
    setLang('en');
    const repeated: string[] = [];
    const nameless: string[] = [];
    for (const guide of OFFICIAL_GUIDES) {
      const page = parse(renderGuide(guide.slug) + guide.cover!());
      const ids = [...page.querySelectorAll('[id]')].map((element) => element.id);
      repeated.push(...ids.filter((id, index) => ids.indexOf(id) !== index).map((id) => `${guide.slug} ${id}`));
      for (const control of page.querySelectorAll('button, a[href], input, textarea, select')) {
        const label = control.closest('label')?.textContent || control.closest('.mn-field, .mn-list-item')?.textContent;
        const named = control.getAttribute('aria-label') || control.getAttribute('aria-labelledby') || ['aria-label', 'label'].map((name) => control.querySelector(`[${name}]`)?.getAttribute(name)).find(Boolean) || control.textContent.trim() || label?.trim();
        if (!named) nameless.push(`${guide.slug} #${control.closest('[data-figure]')?.getAttribute('data-figure')} ${control.outerHTML.slice(0, 90)}`);
      }
    }
    expect(repeated).toEqual([]);
    expect(nameless).toEqual([]);
  });

  test('Do and Don’t keep the official verdict bar', () => {
    setLang('en');
    const bar = (kind: string) => figures.find(({ figure }) => figure.kind === kind)!.figure;
    for (const [kind, word] of [['do', 'Do'], ['dont', 'Don'], ['caution', 'Caution']] as const) {
      expect(renderFigure(bar(kind)).replace(/\s+/g, ' ')).toMatch(new RegExp(`doc-guideline-bar--${kind}">.*?<span>${word}`));
    }
  });

  test('the tab has its own route, only where there is a guide', () => {
    const route = resolveRoute('#/componentes/buttons/guia');
    expect(route.kind).toBe('component');
    expect(getPrevNext('componentes/buttons', 'es').next?.label).toContain('Botones');
    expect(renderGuide('data-table')).toBe('');
  });
});
