/** Fields that read what is written in them: numbers, and texts with a shape. */
import type { Page } from 'playwright';
import { box, count, events, listen, same, sent, type Check } from './check.ts';

const field = (id: string, attributes: string) =>
  `<div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="${id}" name="${id}" placeholder=" " ${attributes}><label class="mn-field-label" for="${id}">${id}</label></div></div>`;
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');
const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) await page.keyboard.press(key);
};
/** The text of the control with the focus, with a bar where the cursor is. */
const cursor = (page: Page) =>
  page.evaluate(() => {
    const input = document.activeElement as HTMLInputElement;
    return `${input.value.slice(0, input.selectionStart!)}|${input.value.slice(input.selectionEnd!)}`;
  });

export const TYPED_CHECKS: Check[] = [
  {
    name: 'number field · keys',
    body: `<form data-mn-validate lang="es"><div class="mn-number-field" data-mn-currency="EUR">${field('price', 'type="number" min="0" max="2000" step="0.01" value="1234.5"')}</div>
      <mn-number-field name="units" label="units" min="1" max="9" required></mn-number-field><button id="send">Send</button></form>`,
    async run(page) {
      await page.evaluate(() => {
        const heard: string[] = ((window as any).heard = []);
        const form = document.querySelector('form')!;
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          heard.push([...new FormData(form)].map(([name, value]) => `${name}=${value}`).join('&'));
        });
      });
      const price = page.getByRole('textbox', { name: 'price' });
      const units = page.getByRole('textbox', { name: 'units' });
      const shown = async () => plain(await price.inputValue());
      same([await shown(), await sent(page)], ['1234,50 €', 'price=1234.5&units='], 'it takes the number of the native field');
      await listen(page, '.mn-number-field');

      await price.focus();
      same(await shown(), '1234,5', 'while the user is in it, only the number');
      await press(page, 'ControlOrMeta+A');
      await page.keyboard.type('1.999,9');
      same([await sent(page), count(await events(page), 'input'), count(await events(page), 'change')], ['price=1999.9&units=', 7, 0], 'every key counts');
      await press(page, 'ArrowUp');
      same([await shown(), await sent(page), count(await events(page), 'change')], ['1999,91', 'price=1999.91&units=', 1], 'the arrows go by the step');
      await press(page, 'PageDown', 'Shift+ArrowUp', 'ArrowDown');
      same(await sent(page), 'price=1999.9&units=', 'by ten with a page or with Shift');
      await press(page, 'Tab');
      same(await shown(), '1999,90 €', 'and leaving it puts it in order');
      same(await units.evaluate((el) => el === document.activeElement), true, 'the buttons are not on the way of the keyboard');
      await press(page, 'Shift+Tab');
      await page.keyboard.type('50');
      same(await shown(), '50', 'coming back with the keyboard, what is written replaces what was there');
      await price.fill('1999.9');
      await press(page, 'Tab');

      await page.keyboard.type('12');
      await press(page, 'Enter');
      const said = (id: string) => page.evaluate((id) => document.getElementById(id)!.closest('.mn-field')!.querySelector('[data-mn-error-msg]')?.textContent ?? '', id);
      const id = (await units.getAttribute('id'))!;
      const native = await page.evaluate(() => Object.assign(document.createElement('input'), { type: 'number', max: '9', value: '12' }).validationMessage);
      same([await said(id), await page.evaluate(() => (window as any).heard.length)], [native, 0], 'one that is over the limit says so, as a native one, and the form waits');
      await press(page, 'Backspace');
      same(await said(id), '', 'a good one is right at once');
      await press(page, 'Enter');
      same(await page.evaluate(() => (window as any).heard), ['price=1999.9&units=1'], 'Enter reads the number and sends the form');

      await price.fill('mucho');
      await price.press('Tab');
      same([await shown(), (await said('price')).includes('1234,5'), await sent(page)], ['mucho', true, 'price=&units=1'], 'something else stays there, with an example of what goes');
    },
  },
  {
    name: 'number field · buttons',
    body: `<mn-number-field id="units" label="Units" value="5" min="0" max="60"></mn-number-field><button type="button" id="other">Other</button>`,
    async run(page) {
      await listen(page, '#units');
      const value = () => page.evaluate(() => (document.getElementById('units') as unknown as { value: number }).value);
      const up = page.getByRole('button', { name: 'Increase Units' });
      const down = page.getByRole('button', { name: 'Decrease Units' });
      await page.focus('#other');
      await up.click();
      same([await value(), await events(page), await page.evaluate(() => document.activeElement!.id)], [6, ['input', 'change'], 'other'], 'one press, one step, and the focus stays where it was');

      const { left, right, top, bottom } = await box(page, '#units button:last-of-type');
      await page.mouse.move((left + right) / 2, (top + bottom) / 2);
      await page.mouse.down();
      await page.waitForTimeout(900);
      await page.mouse.up();
      const held = await value();
      const log = await events(page);
      same([held > 9, count(log, 'input') === held - 5, count(log, 'change'), log.at(-1)], [true, true, 2, 'change'], 'held down, it goes on, and it is told at the end');
      await page.waitForTimeout(200);
      same(await value(), held, 'and it stops');

      await page.getByRole('textbox').fill('60');
      await page.waitForTimeout(50);
      same([await up.getAttribute('aria-disabled'), await down.getAttribute('aria-disabled')], ['true', null], 'there is nothing over the limit');
      await up.click({ force: true });
      same(await value(), 60, 'so it does nothing');
      await page.evaluate(() => document.getElementById('units')!.toggleAttribute('disabled', true));
      same([await up.isDisabled(), await page.getByRole('textbox').isDisabled()], [true, true], 'all of it can be off');
    },
  },
  {
    name: 'number and date fields · wrong and right again',
    body: ['', 'data-mn-validate']
      .map(
        (rules, i) => `<form ${rules} lang="en-US">
          <mn-number-field id="n${i}" label="Units" min="1" max="9" required></mn-number-field>
          <mn-date-field id="d${i}" label="Day" min="2026-12-01" required></mn-date-field>
          <div class="mn-number-field" id="p${i}">${field(`price${i}`, 'type="number" max="9" required')}</div>
          <div class="mn-date-field" id="w${i}">${field(`when${i}`, 'type="date" min="2026-12-01" required')}</div></form>`,
      )
      .join(''),
    async run(page) {
      const said = (id: string) =>
        page.evaluate((id) => {
          const field = document.querySelector(`#${id} .mn-field`)!;
          const line = [...field.querySelectorAll<HTMLElement>('[data-mn-error-msg]')].find((el) => el.checkVisibility());
          return [field.hasAttribute('data-mn-error'), Boolean(line?.textContent)];
        }, id);
      for (const id of ['n0', 'd0', 'p0', 'w0', 'n1', 'd1', 'p1', 'w1']) {
        const isDate = /[dw]/.test(id);
        const input = page.locator(`#${id} input:not([type="hidden"])`);
        for (const [text, what] of [['nothing', 'something else'], [isDate ? '11/30/2026' : '12', 'out of the limits']] as const) {
          await input.fill(text);
          same(await said(id), [false, false], `${id}: while it is written, nothing is said of ${what}`);
          await input.press('Tab');
          await page.waitForTimeout(20);
          same(await said(id), [true, true], `${id}: ${what} is wrong on leaving it`);
          await input.fill(isDate ? '12/3/2026' : '3');
          await page.waitForTimeout(20);
          same(await said(id), [false, false], `${id}: and right as soon as it is`);
          await input.press('Tab');
          same(await said(id), [false, false], `${id}: also on leaving it`);
        }
      }
    },
  },
  {
    name: 'masked field · cursor',
    body: field('card', 'data-mn-mask="0000 0000 0000"') + field('plate', 'data-mn-mask=">LL-000"') + field('date', 'data-mn-mask="00/00"'),
    async run(page) {
      await page.focus('#card');
      await page.keyboard.type('12345678x90');
      same(await cursor(page), '1234 5678 90|', 'the marks come on their own');
      await press(page, 'Home', 'ArrowRight', 'ArrowRight');
      await page.keyboard.type('55');
      same(await cursor(page), '1255| 3456 7890', 'in the middle, the rest makes room');
      await page.keyboard.type('5');
      same(await cursor(page), '1255| 3456 7890', 'a full one takes no more');
      await press(page, 'Backspace', 'Backspace');
      same(await cursor(page), '12|34 5678 90', 'Backspace');
      await press(page, 'ArrowRight', 'ArrowRight', 'Delete');
      same(await cursor(page), '1234 |5678 90', 'Delete goes over a mark');
      await press(page, 'Delete', 'Backspace', 'Backspace');
      same(await cursor(page), '123|6 7890', 'and so does Backspace');
      await press(page, 'ControlOrMeta+A');
      await page.keyboard.insertText('4111-2222-3333-4444');
      same(await cursor(page), '4111 2222 3333|', 'pasted with other marks, or too long');

      await page.focus('#plate');
      await page.keyboard.type('ab123');
      await press(page, 'Home', 'Delete');
      same(await cursor(page), '|B-123', 'a letter less, and the rest stays');
      await page.keyboard.type('7c');
      same(await cursor(page), 'C|B-123', 'until another one takes its place');

      await page.focus('#date');
      await page.keyboard.type('1');
      same(await page.locator('#date').evaluate((el) => (el as HTMLInputElement).validity.patternMismatch), true, 'half a text is wrong');
      await page.keyboard.type('231');
      same([await cursor(page), await page.locator('#date').evaluate((el) => (el as HTMLInputElement).checkValidity())], ['12/31|', true], 'a whole one is right');
    },
  },
  {
    name: 'number and masked fields · by touch',
    body: `<mn-number-field id="units" label="Units" value="5"></mn-number-field>${field('phone', 'type="tel" data-mn-mask="+56 \\9 0000 0000"')}`,
    async run(first) {
      const page = await first.context().browser()!.newPage({ hasTouch: true, locale: 'en-US' });
      await page.goto(first.url());
      await page.waitForSelector('html[data-ready]', { state: 'attached' });
      const up = page.getByRole('button', { name: 'Increase Units' });
      await up.tap();
      await up.tap();
      same(await page.evaluate(() => [(document.getElementById('units') as unknown as { value: number }).value, document.activeElement!.localName]), [7, 'body'], 'a tap is a step, and the keys do not open');
      await page.locator('#phone').tap();
      await page.keyboard.type('912345678');
      same(await cursor(page), '+56 9 1234 5678|', 'the prefix can be written or not');
      await page.close();
    },
  },
];
