/** Themes made in the page: whose colors each part gets, with every level of contrast. */
import type { Page } from 'playwright';
import { generateThemeTokens, type ThemeOptions } from '../../packages/theme/src/index.ts';
import { same, type Check } from './check.ts';

const SWATCH = '<style>i { display: block; block-size: 20px; background: var(--mn-color-primary) }</style>';

/** The main color of a theme, as `light` or `dark`. */
const primary = (options: ThemeOptions, scheme: 'light' | 'dark' = 'light') => generateThemeTokens(options)[scheme].primary!.toLowerCase();
/** The color that is seen in each of these places. */
const seen = (page: Page, ...ids: string[]) =>
  page.evaluate(
    (ids) =>
      ids.map((id) => {
        const inside = document.getElementById('host')?.shadowRoot?.getElementById(id);
        const [r, g, b] = getComputedStyle(inside ?? document.getElementById(id)!).backgroundColor.match(/\d+/g)!.map(Number);
        return `#${[r, g, b].map((n) => n!.toString(16).padStart(2, '0')).join('')}`;
      }),
    ids,
  );
const mark = (page: Page, selector: string, name: string, value: string | null) =>
  page.locator(selector).evaluate((el, [name, value]) => (value === null ? el.removeAttribute(name!) : el.setAttribute(name!, value!)), [name, value]);

const [teal, red] = ['#006874', '#8C1D18'];

export const THEME_CHECKS: Check[] = [
  {
    name: 'theme · the level of contrast reaches each theme, and each part can have its own',
    body: `${SWATCH}
      <i id="page"></i>
      <div data-mn-contrast="high"><i id="high"></i></div>
      <div id="zone"><i id="zoned"></i><div data-mn-contrast="medium"><i id="inner"></i></div></div>`,
    options: {
      script: `
        import { applyTheme } from '@moni-labs/ui-theme';
        window.undo = [applyTheme({ seed: '${teal}' }), applyTheme({ seed: '${red}', target: document.getElementById('zone') })];`,
    },
    async run(page) {
      const all = () => seen(page, 'page', 'high', 'zoned', 'inner');
      const [high, medium] = [primary({ seed: teal, contrast: 'high' }), primary({ seed: red, contrast: 'medium' })];
      same(await all(), [primary({ seed: teal }), high, primary({ seed: red }), medium], 'each one with its colors');
      await mark(page, 'html', 'data-mn-contrast', 'high');
      same(await all(), [high, high, primary({ seed: red, contrast: 'high' }), medium], 'the level of the page reaches the theme of a part');
      await mark(page, '#zone', 'data-mn-contrast', 'standard');
      same(await all(), [high, high, primary({ seed: red }), medium], 'unless the part says its own');
      await mark(page, 'html', 'data-mn-scheme', 'dark');
      same(await seen(page, 'page', 'zoned'), [primary({ seed: teal, contrast: 'high' }, 'dark'), primary({ seed: red }, 'dark')], 'and in dark');

      for (const [selector, name] of [['html', 'data-mn-scheme'], ['html', 'data-mn-contrast'], ['#zone', 'data-mn-contrast']] as const) await mark(page, selector, name, null);
      await page.emulateMedia({ contrast: 'more' });
      same(await all(), [high, high, primary({ seed: red, contrast: 'high' }), medium], 'the preference of the system asks for the high one');
      await mark(page, 'html', 'data-mn-contrast', 'standard');
      same((await seen(page, 'page'))[0], primary({ seed: teal }), 'and the page can say no');
      await mark(page, 'html', 'data-mn-contrast', null);
      await page.emulateMedia({ contrast: 'no-preference' });

      await page.evaluate(() => (window as any).undo[1]());
      same(await all(), [primary({ seed: teal }), high, primary({ seed: teal }), primary({ seed: teal, contrast: 'medium' })], 'without its theme, the part takes that of the page');
      await page.evaluate(() => (window as any).undo[0]());
      same(await seen(page, 'page', 'high'), [primary({}), primary({ contrast: 'high' })], 'and without any, the one of the library');
    },
  },
  {
    name: 'theme · with its tag, and inside a shadow root',
    body: `${SWATCH}
      <i id="page"></i>
      <mn-theme seed="${teal}" scheme="dark" contrast="0.3"><i id="tagged"></i></mn-theme>
      <div id="host" data-mn-density="-1"></div>`,
    options: {
      script: `
        import { applyTheme, defineThemeElement } from '@moni-labs/ui-theme';
        defineThemeElement();
        const shadow = document.getElementById('host').attachShadow({ mode: 'open' });
        shadow.innerHTML = '${SWATCH}<i id="shaded"></i>';
        window.undo = applyTheme({ seed: '${red}', contrast: 'medium', target: shadow });`,
    },
    async run(page) {
      same(
        await seen(page, 'page', 'tagged', 'shaded'),
        [primary({}), primary({ seed: teal, contrast: 0.3 }, 'dark'), primary({ seed: red, contrast: 'medium' })],
        'each one with its colors, and the page with those of the library',
      );
      await mark(page, 'html', 'data-mn-contrast', 'high');
      same(await seen(page, 'tagged', 'shaded'), [primary({ seed: teal, contrast: 0.3 }, 'dark'), primary({ seed: red, contrast: 'medium' })], 'both say their own level');
      await page.locator('mn-theme').evaluate((el: any) => Object.assign(el, { seed: '#8C1D18', scheme: 'light', contrast: null }));
      same(await seen(page, 'tagged'), [primary({ seed: red, contrast: 'high' })], 'the tag follows its attributes, and without a level that of the page');
      await page.evaluate(() => (window as any).undo());
      same([await seen(page, 'shaded'), await page.locator('#host').evaluate((el) => el.getAttributeNames())], [[primary({ contrast: 'high' })], ['id', 'data-mn-density']], 'and the shadow root goes back');
    },
  },
];
