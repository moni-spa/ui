/** The box to look for something, over the page and inside it. */
import type { Page } from 'playwright';
import { box, focused, focusOn, isOpen, same, settled, still, type Check } from './check.ts';

const cross = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg>';
const row = (title: string, more = '', attributes = '') =>
  `<button type="button" class="mn-list-item" ${attributes}><span class="mn-list-item-body"><span class="mn-list-item-headline">${title}</span>${more && `<span class="mn-list-item-supporting">${more}</span>`}</span></button>`;
const inside = (results: string) => `
  <div class="mn-search-view-header">
    <button type="button" class="mn-button mn-icon-button" id="back" aria-label="Back">${cross}</button>
    <input type="search" id="box" placeholder="Look in the mail" />
    <button type="button" class="mn-button mn-icon-button" id="clear" data-mn-clear hidden aria-label="Clear">${cross}</button>
  </div>
  <div class="mn-search-view-results">${results}</div>`;
const MAIL = `
  <div class="mn-list" data-mn-recent aria-label="Recent">${row('lisbon')}${row('bill')}</div>
  <div class="mn-list" id="mail" aria-label="Mail">
    ${row('Trip to Lisbon', 'Your tickets')}
    ${row('Bill of March', 'The lights of the trip', 'data-mn-value="7"')}
    <div class="mn-list-item"><a href="#summer">Málaga in summer</a><button type="button" id="star" aria-label="Star">${cross}</button></div>
  </div>`;

/** Writes down what the view tells the page, and what a screen reader would say. */
const listen = (page: Page) =>
  page.evaluate(() => {
    const log: string[] = ((window as any).log = []);
    const said: string[] = ((window as any).said = []);
    const view = document.getElementById('view')!;
    for (const type of ['input', 'change', 'select']) document.addEventListener(type, (e) => log.push(`${type} ${(e as CustomEvent).detail?.value}`));
    view.addEventListener('close', () => log.push('close'));
    const own = (Element.prototype as any).ariaNotify;
    if (own) {
      (Element.prototype as any).ariaNotify = function (this: Element, text: string, ...rest: unknown[]) {
        said.push(`${this.id} ${text}`);
        return own.call(this, text, ...rest);
      };
    }
    new MutationObserver((changes) => {
      const region = document.querySelector('[data-mn-live-region]');
      if (region?.textContent && changes.some(({ target }) => region.contains(target))) said.push(`${region.parentElement!.id} ${region.textContent}`);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
const log = (page: Page) => page.evaluate(() => (window as any).log.splice(0) as string[]);
const said = async (page: Page) => {
  await settled(page);
  return page.evaluate(() => (window as any).said.splice(0) as string[]);
};
const rows = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.mn-list-item')].filter((el) => el.checkVisibility()).map((el) => el.querySelector('.mn-list-item-headline, a')!.textContent));
const marked = (page: Page) => page.evaluate(() => [...(CSS.highlights.get('mn-match') ?? [])].map(String));

export const SEARCH_CHECKS: Check[] = [
  {
    name: 'search view · keyboard, over the page',
    body: `<button type="button" id="open" onclick="view.showModal()">Open</button><dialog class="mn-search-view" id="view">${inside(MAIL)}</dialog>`,
    async run(page) {
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return page.evaluate(() => document.activeElement!.id || document.activeElement!.querySelector('.mn-list-item-headline')?.textContent || document.activeElement!.textContent);
      };
      const text = () => page.locator('#box').inputValue();
      await still(page);
      await listen(page);
      await page.focus('#open');
      await page.keyboard.press('Enter');
      await focusOn(page, 'box', 'it opens ready to write');
      same([await page.getByRole('dialog', { name: 'Look in the mail' }).count(), await page.getByRole('searchbox', { name: 'Look in the mail' }).count()], [1, 1], 'their names');
      same([await rows(page), await marked(page)], [['lisbon', 'bill'], []], 'what was looked for before');
      await page.keyboard.type('trip');
      same([await rows(page), await marked(page), (await log(page)).at(-1)], [['Trip to Lisbon', 'Bill of March'], ['Trip', 'trip'], 'input trip'], 'every row that has the word, which is marked');
      same((await said(page)).at(-1), 'view 2 results', 'a screen reader says how many');

      same([await press('ArrowDown'), await press('ArrowDown'), await press('ArrowDown')], ['Trip to Lisbon', 'Bill of March', 'Bill of March'], 'down to the results');
      same([await press('Home'), await press('End'), await press('ArrowUp', 'ArrowUp')], ['Trip to Lisbon', 'Bill of March', 'box'], 'Home, End and back up');
      await press('ArrowDown', 's');
      same([await focused(page), await text(), await rows(page)], ['box', 'trips', []], 'a letter on a result goes on writing');
      same([(await said(page)).at(-1), await page.locator('[data-mn-empty]').innerText()], ['view No results', 'No results'], 'nothing matches');
      await press('Backspace', 'ArrowDown', 'Backspace');
      same([await focused(page), await text()], ['box', 'tri'], 'and so does deleting');
      await press('ArrowDown', 'Tab');
      same(await focused(page) === 'box', false, 'Tab goes on through the results');

      await page.focus('#box');
      await page.fill('#box', 'march');
      await log(page);
      await press('ArrowDown', 'Enter');
      await focusOn(page, 'open', 'Enter chooses one, and the focus goes back');
      await page.waitForTimeout(50);
      same([await log(page), await isOpen(page, 'view'), await marked(page)], [['change march', 'select 7', 'close'], false, []], 'it closes, and the marks go with it');
      await page.keyboard.press('Enter');
      await focusOn(page, 'box', 'open again');
      same([await text(), await rows(page), await marked(page)], ['march', ['Bill of March'], ['March']], 'as it was');
      // Some browsers empty the box first
      await page.keyboard.press('Escape');
      if (await isOpen(page, 'view')) await page.keyboard.press('Escape');
      same(await isOpen(page, 'view'), false, 'Escape closes it');
    },
  },
  {
    name: 'search view · pointer, and a row with a button',
    body: `<button type="button" id="open" onclick="view.showModal()">Open</button><dialog class="mn-search-view" id="view">${inside(MAIL)}</dialog>`,
    async run(page) {
      await still(page);
      await listen(page);
      await page.click('#open');
      await page.getByRole('button', { name: 'bill', exact: true }).click();
      same([await page.locator('#box').inputValue(), await focused(page), await rows(page), await log(page)], ['bill', 'box', ['Bill of March'], ['input bill', 'change bill']], 'a recent search is written');
      await page.click('#clear');
      same([await page.locator('#box').inputValue(), await focused(page), await page.locator('#clear').isVisible(), await log(page)], ['', 'box', false, ['input ', 'change ']], 'its button empties it');

      await page.keyboard.type('malaga');
      same([await rows(page), await marked(page)], [['Málaga in summer'], ['Málaga']], 'without its accent');
      await log(page);
      await page.click('#star');
      same([await isOpen(page, 'view'), await log(page)], [true, ['change malaga']], 'the button of a row is not its result');
      await page.evaluate(() => document.getElementById('view')!.addEventListener('select', (e) => (e as CustomEvent).detail && e.preventDefault(), { once: true }));
      await page.click('[href="#summer"]');
      same([await isOpen(page, 'view'), await log(page), new URL(page.url()).hash], [true, ['select Málaga in summer'], '#summer'], 'the page can keep it open, and a link goes on being one');
      await page.click('[href="#summer"]');
      await page.waitForTimeout(50);
      same([await isOpen(page, 'view'), await log(page)], [false, ['select Málaga in summer', 'close']], 'or not');

      await page.click('#open');
      await page.mouse.click(5, 400);
      same(await isOpen(page, 'view'), false, 'a press outside closes it');

      const { width, height } = page.viewportSize()!;
      const size = async () => {
        const { left, right, top, bottom } = await box(page, '#view');
        return [right - left, bottom - top];
      };
      await page.click('#open');
      const [wide] = await size();
      same(wide! >= 360 && wide! <= 720, true, `docked, ${wide} px wide`);
      await page.setViewportSize({ width: 400, height: 700 });
      await settled(page);
      same(await size(), [400, 700], 'the whole screen of a phone');
      await page.setViewportSize({ width, height });
    },
  },
  {
    name: 'search view · in the page, with the results of a server',
    body: `<div class="mn-search-view" id="view" data-mn-filter-mode="none">${inside('<div class="mn-list" id="found" aria-label="Cities"></div>')}</div>`,
    options: {
      script: `
import { enhanceAll } from '@moni-labs/ui';
enhanceAll();
const results = document.querySelector('.mn-search-view-results');
let turn = 0;
document.getElementById('view').addEventListener('input', async (e) => {
  const mine = ++turn;
  results.setAttribute('aria-busy', 'true');
  await new Promise((done) => setTimeout(done, 60));
  if (mine !== turn) return;
  const found = e.detail.value === 'zzz' ? [] : ['Madrid', 'Porto', 'Lima'].slice(0, e.detail.value.length);
  document.getElementById('found').innerHTML = found.map((name) => '<button type="button" class="mn-list-item"><span class="mn-list-item-headline">' + name + '</span></button>').join('');
  results.removeAttribute('aria-busy');
});`,
    },
    async run(page) {
      await still(page);
      await listen(page);
      const { left, right, top } = await box(page, '#view');
      same([right - left > 300, top < 200, await page.locator('[data-mn-empty]').isVisible()], [true, true, false], 'it is part of the page, and says nothing yet');
      await page.focus('#box');
      await page.keyboard.type('ma');
      same([await rows(page), await page.locator('[data-mn-empty]').innerText()], [[], 'Loading'], 'on their way');
      await page.waitForTimeout(100);
      same([await rows(page), await page.locator('[data-mn-empty]').isVisible()], [['Madrid', 'Porto'], false], 'whatever they say');
      same(await said(page), [' 2 results'], 'once, when they are there');
      same(await marked(page), ['Ma'], 'with the marks');
      await page.fill('#box', 'zzz');
      await page.waitForTimeout(100);
      same([await rows(page), await said(page), await page.locator('[data-mn-empty]').innerText()], [[], [' No results'], 'No results'], 'and when there are none');
      await page.click('#clear');
      same([await focused(page), await page.locator('[data-mn-empty]').isVisible()], ['box', false], 'nothing is written');
    },
  },
  {
    name: 'search view · grows from its bar',
    body: `<button type="button" class="mn-search-bar" id="open" data-mn-morph-for="view" style="inline-size: 320px">Look in the mail</button><dialog class="mn-search-view" id="view">${inside(MAIL)}</dialog>`,
    async run(page) {
      await page.focus('#open');
      await page.keyboard.press('Enter');
      await focusOn(page, 'box', 'it opens ready to write');
      await page.waitForTimeout(500);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      same(await page.locator('#box').inputValue(), 'bill', 'a recent search');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await focusOn(page, 'open', 'it goes back to its bar');
      await page.waitForTimeout(500);
      same([await isOpen(page, 'view'), await page.locator('#open').isVisible(), await page.getAttribute('#view', 'data-mn-morph')], [false, true, null], 'and leaves nothing behind');
    },
  },
];
