/** Forms: what is wrong, where it is said and what reaches the page. */
import type { Page } from 'playwright';
import { focused, same, type Check } from './check.ts';

const field = (id: string, control: string, below = '') => `
  <div class="mn-field">
    <div class="mn-field-box">${control}<label class="mn-field-label" for="${id}">${id}</label></div>
    ${below ? `<div class="mn-field-supporting">${below}</div>` : ''}
  </div>`;
const input = (id: string, rules = 'required') => `<input class="mn-field-input" id="${id}" name="${id}" placeholder=" " ${rules} />`;
const send = '<button type="submit" class="mn-button" id="send">Send</button>';

/** The line that a field, or what is around it, shows as an error. */
const said = (page: Page, control: string) =>
  page.evaluate((control) => {
    const el = document.querySelector(control)!;
    const place = el.closest('.mn-field') ?? el.closest('fieldset') ?? el.parentElement!;
    const line = [...place.querySelectorAll<HTMLElement>('[data-mn-error-msg]')].find((el) => el.checkVisibility());
    return line?.textContent ?? '';
  }, control);
const native = (page: Page, control: string) => page.evaluate((control) => (document.querySelector(control) as HTMLInputElement).validationMessage, control);
/** Counts what reaches the page. */
const hear = (page: Page) =>
  page.evaluate(() => {
    const sent: string[] = ((window as any).sent = []);
    document.addEventListener('submit', (e) => {
      sent.push((e.target as HTMLElement).id);
      e.preventDefault();
    });
  });
const heard = (page: Page) => page.evaluate(() => (window as any).sent.splice(0) as string[]);

/** Every control that can be required, and how to fill it from code as a user would. */
const REQUIRED: Record<string, [html: string, fill: string]> = {
  text: [field('t1', input('t1')), `type('#t1', 'Ada')`],
  lines: [field('t2', '<textarea class="mn-field-input" id="t2" name="t2" placeholder=" " required></textarea>'), `type('#t2', 'Ada')`],
  list: [field('t3', '<select class="mn-field-input" id="t3" name="t3" required><option value=""></option><option>Lima</option></select>'), `type('#t3', 'Lima')`],
  checkbox: ['<label class="mn-checkbox"><input type="checkbox" name="terms" required /> Terms</label>', `press('[name=terms]')`],
  radios: [
    '<fieldset class="mn-fieldset"><legend>Plan</legend><label class="mn-radio"><input type="radio" name="plan" value="a" required /> A</label><label class="mn-radio"><input type="radio" name="plan" value="b" /> B</label></fieldset>',
    `press('[value=b]')`,
  ],
  switch: ['<mn-switch name="on" required aria-label="On"></mn-switch>', `press('mn-switch input')`],
  select: ['<mn-select name="role" label="Role" required><div class="mn-option" role="option" data-mn-value="v">Viewer</div></mn-select>', `set('mn-select', 'v')`],
  combobox: [
    `<mn-combobox name="city" required>${field('c1', '<input class="mn-field-input" id="c1" placeholder=" " />')}<div class="mn-listbox" role="listbox" popover="manual"><div class="mn-option" role="option">Lima</div></div></mn-combobox>`,
    `set('mn-combobox', 'Lima')`,
  ],
  date: ['<mn-date-picker name="day" required></mn-date-picker>', `set('mn-date-picker', '2026-03-15')`],
  'date field': [field('d1', input('d1', 'type="date" required')).replace(/^/, '<div class="mn-date-field" lang="en-US">').concat('</div>'), `type('#d1', '3/15/2026')`],
  'date element': ['<mn-date-field name="when" label="When" required></mn-date-field>', `set('mn-date-field', '2026-03-15')`],
  number: [field('n1', input('n1', 'type="number" required')).replace(/^/, '<div class="mn-number-field">').concat('</div>'), `type('#n1', '3')`],
  'number element': ['<mn-number-field name="units" label="Units" required></mn-number-field>', `set('mn-number-field', 3)`],
  mask: [field('m1', input('m1', 'data-mn-mask="00/00" required')), `type('#m1', '1231')`],
  code: ['<mn-otp-input name="code" length="4" label="Code" required></mn-otp-input>', `set('mn-otp-input', '1234')`],
  group: [
    '<mn-button-group name="size" required aria-label="Size"><button type="button" class="mn-button" value="s">S</button><button type="button" class="mn-button" value="m">M</button></mn-button-group>',
    `press('mn-button-group button')`,
  ],
};
const FILL = `
  const type = (selector, value) => { const el = document.querySelector(selector); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
  const press = (selector) => document.querySelector(selector).click();
  const set = (selector, value) => { const el = document.querySelector(selector); el.value = value; el.dispatchEvent(new Event('change', { bubbles: true })); };`;

export const FORM_CHECKS: Check[] = [
  {
    name: 'form · nothing that is missing gets through',
    body: Object.entries(REQUIRED)
      .map(([id, [html]]) => `<form id="${id}" data-mn-validate>${html}<button type="submit">Send</button></form>`)
      .join(''),
    async run(page) {
      await hear(page);
      const ids = Object.keys(REQUIRED);
      const press = () =>
        page.evaluate((ids) => {
          for (const id of ids) (document.getElementById(id) as HTMLFormElement).requestSubmit();
        }, ids);
      await press();
      same(await heard(page), [], 'forms with nothing in them');
      same(
        await page.evaluate((ids) => ids.filter((id) => !document.getElementById(id)!.querySelector('[data-mn-error]')), ids),
        [],
        'forms without anything marked',
      );
      await page.evaluate(`{ ${FILL} ${Object.values(REQUIRED).map(([, fill]) => fill).join('; ')} }`);
      same(await page.evaluate(() => document.querySelectorAll('[data-mn-error], [aria-invalid]').length), 0, 'errors left once everything is filled in');
      await press();
      same(await heard(page), ids, 'forms filled in');
    },
  },
  {
    name: 'form · says what is wrong at each moment',
    body: `<form id="f" data-mn-validate>${field('mail', input('mail', 'type="email" required'), '<span data-mn-helper-msg>Only for the receipt</span>')}${field('zip', input('zip', 'pattern="\\d{5}" title="Five numbers" required'))}${send}</form>`,
    async run(page) {
      await hear(page);
      same(await page.getByRole('textbox', { name: 'mail', description: 'Only for the receipt' }).count(), 1, 'the help is read with the field');
      await page.click('#mail');
      await page.click('#zip');
      same(await said(page, '#mail'), '', 'a field that has only been passed through');
      await page.click('#send');
      same([await focused(page), await said(page, '#mail')], ['mail', await native(page, '#mail')], 'empty');
      same(await page.locator('[data-mn-helper-msg]').isVisible(), false, 'the message takes the place of the help');
      same(await said(page, '#zip'), await native(page, '#zip'), 'a field without a line under it gets one');
      const empty = await said(page, '#mail');
      await page.keyboard.type('ana');
      same([await said(page, '#mail'), empty === (await native(page, '#mail'))], [await native(page, '#mail'), false], 'with something that is not an address');
      same(await page.getByRole('textbox', { name: 'mail', description: await native(page, '#mail') }).getAttribute('aria-invalid'), 'true', 'a screen reader reads it');
      await page.keyboard.type('@example.com');
      same([await said(page, '#mail'), await page.locator('[data-mn-helper-msg]').isVisible()], ['', true], 'right, and the help comes back');
      await page.fill('#zip', '12');
      await page.click('#send');
      same([await focused(page), (await said(page, '#zip')).split('Five numbers').length], ['zip', 2], 'a pattern is explained by its title, once');
      await page.fill('#zip', '12345');
      same(await page.locator('.mn-field-supporting:visible').count(), 1, 'the line that was added goes away');
      await page.keyboard.press('Enter');
      same(await heard(page), ['f'], 'it is sent');
    },
  },
  {
    name: 'form · the page has the last word',
    body: `<form id="f" data-mn-validate>
      ${field('nick', input('nick'), '<span data-mn-error-msg role="alert">Write a <b>name</b></span>')}
      ${field('mail', input('mail', 'type="email" value="ana@example.com"'), '<span data-mn-error-msg>Already taken</span>').replace('class="mn-field"', 'class="mn-field" data-mn-error')}
      ${field('one', input('one', 'required value="abc"'))}${field('two', input('two', 'required value="abc"'))}${send}</form>`,
    async run(page) {
      await hear(page);
      await page.evaluate(() => {
        const [one, two] = ['one', 'two'].map((id) => document.getElementById(id) as HTMLInputElement) as [HTMLInputElement, HTMLInputElement];
        for (const el of [one, two]) el.addEventListener('input', () => two.setCustomValidity(one.value === two.value ? '' : 'They are different'));
      });
      await page.click('#send');
      same([await focused(page), await said(page, '#nick')], ['nick', 'Write a name'], 'its own text');
      await page.keyboard.type('Ada');
      await page.fill('#one', 'abcd');
      await page.click('#send');
      same([await focused(page), await said(page, '#two')], ['two', 'They are different'], 'setCustomValidity()');
      await page.fill('#one', 'abc');
      same(await said(page, '#two'), '', 'fixed from the other field');
      await page.evaluate(() => (document.getElementById('nick') as HTMLInputElement).setCustomValidity('Somebody has it'));
      await page.click('#send');
      same(await said(page, '#nick'), 'Somebody has it', 'a new reason goes before the text of the page');
      await page.evaluate(() => (document.getElementById('nick') as HTMLInputElement).setCustomValidity(''));
      await page.fill('#nick', '');
      await page.click('#send');
      same(await page.locator('.mn-field [data-mn-error-msg]').first().innerHTML(), 'Write a <b>name</b>', 'which comes back as it was');
      await page.fill('#nick', 'Ada');
      await page.click('#send');
      same(await heard(page), ['f'], 'an error of the server goes away on sending it again');
    },
  },
  {
    name: 'form · a code that is not right',
    // As in the docs of the code
    body: `<form id="f" data-mn-validate><mn-otp-input name="code" label="Code" length="4"></mn-otp-input><p data-mn-error-msg></p></form>`,
    options: {
      script: `import * as moni from '@moni-labs/ui'; import { defineElements } from '@moni-labs/ui-elements'; defineElements(); moni.enhanceAll();
        const code = document.querySelector('mn-otp-input');
        code.addEventListener('input', () => code.setCustomValidity(''));
        code.addEventListener('complete', async () => {
          await new Promise((done) => setTimeout(done, 20));
          if (code.value === '1234') return code.form.requestSubmit();
          code.setCustomValidity('That is not the code');
          moni.validateField(code);
        });`,
    },
    async run(page) {
      await hear(page);
      const boxes = page.locator('mn-otp-input input');
      const state = async () => [await said(page, 'mn-otp-input'), await boxes.evaluateAll((els) => els.filter((el) => el.getAttribute('aria-invalid') === 'true').length), await heard(page)];
      await boxes.first().focus();
      await page.keyboard.type('1235');
      await page.waitForTimeout(60);
      same(await state(), ['That is not the code', 4, []], 'it says so under the boxes, and in each of them');
      same(await page.locator('mn-otp-input').getAttribute('data-mn-error'), '', 'with its color');
      await page.keyboard.press('Backspace');
      same(await state(), ['', 0, []], 'and not once it is being written again');
      await page.keyboard.type('4');
      await page.waitForTimeout(60);
      same(await state(), ['', 0, ['f']], 'the right one is sent');
    },
  },
  {
    name: 'form · checkboxes and radios',
    body: `<form id="f" data-mn-validate>
      <fieldset class="mn-fieldset"><legend>Plan</legend>
        <label class="mn-radio"><input type="radio" name="plan" value="a" required /> A</label>
        <label class="mn-radio"><input type="radio" name="plan" value="b" /> B</label>
        <p data-mn-error-msg></p>
      </fieldset>
      <label class="mn-checkbox"><input type="checkbox" name="terms" id="terms" required /> Terms</label>
      <p data-mn-error-msg>You have to accept them</p>${send}</form>`,
    async run(page) {
      await hear(page);
      same(await page.locator('[data-mn-error-msg]:visible').count(), 0, 'messages before anything happens');
      await page.click('#send');
      same(await page.evaluate(() => (document.activeElement as HTMLInputElement).value), 'a', 'the first radio takes the focus');
      same(await page.locator('[data-mn-error-msg]:visible').allTextContents(), [await native(page, '[value=a]'), 'You have to accept them'], 'both messages');
      same(await page.locator('.mn-radio[data-mn-error]').count(), 2, 'radios in red');
      same(await page.getByRole('checkbox', { description: 'You have to accept them' }).getAttribute('aria-invalid'), 'true', 'the checkbox is read with its message');
      await page.click('[value=b]');
      same([await page.locator('.mn-radio[data-mn-error]').count(), await page.locator('[data-mn-error-msg]:visible').count()], [0, 1], 'choosing any of them is enough');
      await page.click('#terms');
      await page.click('#send');
      same(await heard(page), ['f'], 'it is sent');
    },
  },
  {
    name: 'form · a message does not take the button away from the pointer',
    body: `<form id="f" data-mn-validate>${field('mail', input('mail', 'type="email"'))}<button type="button" class="mn-button" id="help" style="display: block">Help</button></form>`,
    async run(page) {
      await page.evaluate(() => document.getElementById('help')!.addEventListener('click', () => ((window as any).pressed = true)));
      await page.click('#mail');
      await page.keyboard.type('ana');
      // By its upper edge, where it stops being as soon as something appears above it
      const { x, y } = (await page.locator('#help').boundingBox())!;
      await page.mouse.move(x + 20, y + 3);
      await page.mouse.down();
      await page.waitForTimeout(60);
      await page.mouse.up();
      await page.waitForTimeout(60);
      same([await page.evaluate(() => (window as any).pressed), await said(page, '#mail')], [true, await native(page, '#mail')], 'the button is pressed and then the message comes');
    },
  },
  {
    name: 'form · without checks, back to the start and undone',
    body: `<form id="f">${field('mail', input('mail', 'type="email" required value="ana" maxlength="20"'), '<span data-mn-helper-msg>Help</span><span data-mn-counter></span>')}
      <button type="submit" id="draft" formnovalidate>Save</button><button type="reset" id="reset">Reset</button>${send}</form>`,
    options: { script: `import * as moni from '@moni-labs/ui'; Object.assign(window, { moni }); window.stop = moni.enhanceForm(document.getElementById('f'));` },
    async run(page) {
      await hear(page);
      await page.click('#draft');
      same([await heard(page), await said(page, '#mail')], [['f'], ''], 'a button with formnovalidate');
      await page.fill('#mail', '');
      await page.click('#send');
      same([await heard(page), (await said(page, '#mail')) !== ''], [[], true], 'the normal one');
      await page.click('#reset');
      await page.waitForTimeout(30);
      same(
        [await said(page, '#mail'), await page.locator('[data-mn-counter]').textContent(), await page.locator('#mail').getAttribute('aria-invalid')],
        ['', '3 / 20', null],
        'after a reset',
      );
      same(await page.evaluate(() => [(document.getElementById('f') as HTMLFormElement).noValidate, ((window as any).stop(), (document.getElementById('f') as HTMLFormElement).noValidate)]), [true, false], 'the browser checks it again once it is undone');
      same(await page.evaluate(() => { const f = document.getElementById('f') as HTMLFormElement; (window as any).moni.enhanceForm(f); return (window as any).moni.validateForm(f); }), false, 'validateForm() on its own');
    },
  },
  {
    name: 'form · one without data-mn-validate',
    body: `<form id="f">${field('nick', input('nick', 'required value="Ada"'))}${REQUIRED.select![0]}${REQUIRED.switch![0]}${send}</form>`,
    async run(page) {
      await hear(page);
      const red = () => page.evaluate(() => [...document.querySelectorAll('mn-select .mn-field, mn-switch')].map((el) => el.hasAttribute('data-mn-error')));
      same(await page.evaluate(() => (document.getElementById('f') as HTMLFormElement).checkValidity()), false, 'the page asks');
      same(await red(), [false, false], 'and nothing shows');
      await page.click('#send');
      same([await heard(page), await red()], [[], [true, true]], 'on trying to send it');
      await page.evaluate(`{ ${FILL} set('mn-select', 'v'); press('mn-switch input') }`);
      same(await red(), [false, false], 'fixed');
      // With the keyboard: the bubble of Firefox can be over the button
      await page.press('#send', 'Enter');
      same(await heard(page), ['f'], 'it is sent');
    },
  },
];
