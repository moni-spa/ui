/** The stylesheets themselves: that every browser understands them, and the values that depend on the page. */
import { same, type Check } from './check.ts';

export const STYLE_CHECKS: Check[] = [
  {
    // A selector that a browser does not know takes the whole rule with it, and nothing says so
    name: 'styles · no rule gets lost on the way',
    body: '',
    options: { script: '' },
    async run(page) {
      const lost = await page.evaluate(async () => {
        const styles = '/packages/core/dist/styles/';
        const files = ['moni-ui.css', 'components/media.css', 'components/grid-12.css', 'components/utilities.css', 'components/prose.css'];
        const sheet = new CSSStyleSheet();
        const found: string[] = [];
        for (const file of files) {
          const css = (await (await fetch(styles + file)).text()).replace(/\/\*[\s\S]*?\*\//g, '');
          const rules = [...css.matchAll(/^\s*([^@\s{}][^{}]*) \{$/gm)].map(([, selector]) => selector!).filter((selector) => !/^(from|to|[\d.]+%)/.test(selector));
          if (rules.length < 3) found.push(`${file} has no rules`);
          for (const selector of new Set(rules)) {
            sheet.replaceSync(`a { ${selector} { color: red } }`);
            if ((sheet.cssRules[0] as CSSGroupingRule | undefined)?.cssRules.length !== 1) found.push(selector);
          }
        }
        return found;
      });
      same(lost, [], 'every selector is understood');
    },
  },
  {
    name: 'styles · taller lines for the scripts that need them, also in a part of the page',
    body: `
      <p class="mn-body-large">one</p>
      <p class="mn-body-large" lang="ja">日本語</p>
      <div lang="ar" dir="rtl"><p class="mn-body-large">مرحبا</p></div>
      <p class="mn-body-large" lang="ur-PK">سلام</p>
      <p class="mn-body-large" lang="ur" data-mn-script-height="small">سلام</p>
      <div data-mn-script-height="large"><p class="mn-body-large">one</p></div>`,
    options: { script: '' },
    async run(page) {
      const lines = () => page.locator('p').evaluateAll((all) => all.map((p) => Math.round(parseFloat(getComputedStyle(p).lineHeight))));
      same(await lines(), [24, 27, 27, 44, 24, 31], 'each one with its own');
      await page.evaluate(() => (document.documentElement.lang = 'zh-Hant'));
      same((await lines())[0], 27, 'and the whole page');
    },
  },
];
