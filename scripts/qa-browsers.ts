/**
 * Checks the components in real browsers: what a form receives, validation, keyboard, pointer and events.
 *
 *   bun run test:browsers                            # Chromium, Firefox and WebKit
 *   bun run test:browsers -- --browsers=firefox
 *   bun run test:browsers -- --only=slider,menu
 *   bun run test:browsers -- --part=1/2              # half of them, to run both halves at once
 */
import { LABELS_ES } from '../packages/core/src/index.ts';
import { bundle, launch, servePages, type BrowserName } from './browser-page.ts';
import { count, events, listen, same, sent, type Check } from './browser-checks/check.ts';
import { CHOOSING_CHECKS } from './browser-checks/choosing.ts';
import { CONTROL_CHECKS } from './browser-checks/controls.ts';
import { DATA_CHECKS } from './browser-checks/data.ts';
import { FORM_CHECKS } from './browser-checks/forms.ts';
import { FRAMEWORK_CHECKS } from './browser-checks/frameworks.ts';
import { LAYOUT_CHECKS } from './browser-checks/layouts.ts';
import { LOADING_CHECKS } from './browser-checks/loading.ts';
import { MENU_CHECKS } from './browser-checks/menus.ts';
import { MOVING_CHECKS } from './browser-checks/moving.ts';
import { OVERLAY_CHECKS } from './browser-checks/overlays.ts';
import { PICKER_CHECKS } from './browser-checks/pickers.ts';
import { POLICY_CHECKS } from './browser-checks/policy.ts';
import { SEARCH_CHECKS } from './browser-checks/search.ts';
import { STYLE_CHECKS } from './browser-checks/styles.ts';
import { THEME_CHECKS } from './browser-checks/themes.ts';
import { TYPED_CHECKS } from './browser-checks/typed.ts';

const option = (name: string) => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];
const browsers = (option('browsers')?.split(',') ?? ['chromium', 'firefox', 'webkit']) as BrowserName[];
const only = option('only')?.split(',');
const [part = 1, parts = 1] = option('part')?.split('/').map(Number) ?? [];

const combobox = (attributes: string) => `
  <mn-combobox ${attributes}>
    <div class="mn-field"><div class="mn-field-box">
      <input class="mn-field-input" id="country" placeholder=" " /><label class="mn-field-label" for="country">Country</label>
    </div></div>
    <div class="mn-listbox" role="listbox">
      <div class="mn-option" role="option" data-mn-value="cl">Chile</div>
      <div class="mn-option" role="option" data-mn-value="pe">Perú</div>
      <div class="mn-option" role="option" data-mn-value="uy">Uruguay</div>
    </div>
  </mn-combobox>`;

const buttons = `
  <button type="button" class="mn-button" value="s">Small</button>
  <button type="button" class="mn-button" value="m" aria-pressed="true">Medium</button>`;

/** A field of each kind, at every density. */
const densityFields = () => {
  const field = (name: string, control: string, attributes = '', label = true) =>
    `<div class="mn-field" data-kind="${name}" ${attributes}><div class="mn-field-box">${control}${label ? '<label class="mn-field-label">City</label>' : ''}</div></div>`;
  const input = (attributes = '') => `<input class="mn-field-input" placeholder=" " aria-label="City" ${attributes} />`;
  return ['0', '-1', '-2', '-3']
    .map(
      (density) => `<div data-mn-density="${density}" style="inline-size: 280px">
        ${field('empty', input())}
        ${field('outlined', input('value="Lima"'))}
        ${field('filled', input('value="Lima"'), 'data-mn-variant="filled"')}
        ${field('no label', input('value="Lima"'), '', false)}
        ${field('prefix', `<span class="mn-field-prefix">$</span>${input('value="20"')}`)}
        ${field('select', '<select class="mn-field-input" aria-label="City"><option>Lima</option></select>')}
        <div class="mn-field mn-field-file" data-kind="file" data-mn-variant="filled" data-mn-file-enhanced><div class="mn-field-box">
          <input type="file" class="mn-field-input" aria-label="City" /><span class="mn-field-file-value">photo.png</span><label class="mn-field-label">City</label>
        </div></div>
      </div>`,
    )
    .join('');
};

const BASIC_CHECKS: Check[] = [
  {
    name: 'field · the density changes its height and keeps the label in place',
    body: densityFields(),
    async run(page) {
      await page.addStyleTag({ content: '*, ::before { transition: none !important }' });
      const found = await page.evaluate(() =>
        [...document.querySelectorAll('.mn-field')].map((field) => {
          const box = field.querySelector('.mn-field-box')!.getBoundingClientRect();
          const label = field.querySelector('.mn-field-label')?.getBoundingClientRect();
          return {
            density: (field.parentElement as HTMLElement).dataset.mnDensity!,
            kind: (field as HTMLElement).dataset.kind!,
            height: Math.round(box.height),
            above: label ? Math.round(label.top - box.top) : null,
            below: label ? Math.round(box.bottom - label.bottom) : null,
          };
        }),
      );
      const heights: Record<string, number> = { '0': 56, '-1': 52, '-2': 48, '-3': 48 };
      for (const { density, kind, height, above, below } of found) {
        const what = `${kind} at density ${density}`;
        same(height, heights[density], `the height of ${what}`);
        if (kind === 'empty') same(above, below, `the label in the middle of ${what}`);
        else if (above !== null) same(above, (heights[density]! - 40) / 2, `the space above the label of ${what}`);
      }
      same(found.length, 28, 'the fields measured');
    },
  },
  {
    name: 'form · every element sends its value',
    body: `<form>
      <mn-switch name="wifi" checked aria-label="Wi-Fi"></mn-switch>
      <mn-switch name="bluetooth" aria-label="Bluetooth"></mn-switch>
      <mn-slider name="volume" value="30" label="Volume"></mn-slider>
      <mn-slider mode="range" name-start="from" name-end="to" value-start="20" value-end="80" label="Price"></mn-slider>
      <mn-date-picker name="day" value="2026-03-15"></mn-date-picker>
      <mn-date-picker mode="range" name-start="in" name-end="out" value="2026-03-10/2026-03-12"></mn-date-picker>
      <mn-date-field name="due" label="Due" value="2026-03-20"></mn-date-field>
      <mn-time-picker name="time" value="18:45"></mn-time-picker>
      <mn-scroll-field name="minutes" items="00,15,30,45" value="30" label="Minutes"></mn-scroll-field>
      ${combobox('name="country" value="pe"')}
      <mn-select name="role" label="Role" value="editor">
        <div class="mn-option" role="option" data-mn-value="viewer">Viewer</div>
        <div class="mn-option" role="option" data-mn-value="editor">Editor</div>
      </mn-select>
      <mn-otp-input name="pin" length="4" value="1234" label="PIN"></mn-otp-input>
      <mn-button-group name="size">${buttons}</mn-button-group>
    </form>`,
    async run(page) {
      same(
        await sent(page),
        'wifi=on&volume=30&from=20&to=80&day=2026-03-15&in=2026-03-10&out=2026-03-12&due=2026-03-20&time=18:45&minutes=30&country=pe&role=editor&pin=1234&size=m',
        'what the form sends',
      );
      // A real submission, not only FormData
      await Promise.all([page.waitForURL(/\?/), page.evaluate(() => document.querySelector('form')!.requestSubmit())]);
      same(new URL(page.url()).searchParams.get('country'), 'pe', 'the address after sending it');
    },
  },
  {
    name: 'form · the same without web components',
    body: `<form>
      <div class="mn-slider" data-mn-name="price" data-mn-mode="range" data-mn-value-start="20" data-mn-value-end="80" aria-label="Price"></div>
      <div class="mn-date-picker" data-mn-name="day" data-mn-value="2026-03-15"></div>
      <div class="mn-date-field"><div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="date" name="due" value="2026-03-20" aria-label="Due"></div></div></div>
      <div class="mn-button-group" data-mn-name="size">${buttons}</div>
      <div class="mn-combobox" data-mn-name="country" data-mn-value="uy">
        <div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="c" placeholder=" " /><label class="mn-field-label" for="c">Country</label></div></div>
        <div class="mn-listbox" role="listbox"><div class="mn-option" role="option" data-mn-value="uy">Uruguay</div></div>
      </div>
    </form>`,
    async run(page) {
      same(await sent(page), 'price=20&price=80&day=2026-03-15&due=2026-03-20&size=m&country=uy', 'what the form sends');
    },
  },
  {
    name: 'form · required, reset and fieldset',
    body: `<form><fieldset>
      <mn-switch name="terms" required aria-label="Terms"></mn-switch>
      <mn-date-picker name="day" required></mn-date-picker>
      <mn-slider name="volume" value="30" label="Volume"></mn-slider>
    </fieldset></form>`,
    async run(page) {
      const valid = () => page.evaluate(() => document.querySelector('form')!.checkValidity());
      const wrong = () => page.evaluate(() => [...document.querySelectorAll('mn-switch, mn-date-picker, mn-slider')].filter((el) => el.matches(':invalid')).map((el) => el.localName));
      same(await valid(), false, 'an empty form is valid');
      same(await wrong(), ['mn-switch', 'mn-date-picker'], 'what is missing');

      await page.evaluate(() => {
        document.querySelector('mn-switch')!.checked = true;
        document.querySelector('mn-date-picker')!.value = '2026-03-15';
        document.querySelector('mn-slider')!.value = '75';
      });
      same([await valid(), await sent(page)], [true, 'terms=on&day=2026-03-15&volume=75'], 'filled from code');

      await page.evaluate(() => document.querySelector('form')!.reset());
      same(await sent(page), 'day=&volume=30', 'after a reset');

      await page.evaluate(() => void (document.querySelector('fieldset')!.disabled = true));
      same([await valid(), await sent(page)], [true, ''], 'disabled by its fieldset');
      await page.evaluate(() => void (document.querySelector('fieldset')!.disabled = false));
      same([await valid(), await sent(page)], [false, 'day=&volume=30'], 'enabled again');
    },
  },
  {
    name: 'form · reportValidity takes the focus to the field',
    body: `<form><mn-date-picker name="day" required></mn-date-picker></form>`,
    async run(page) {
      const shown = await page.evaluate(() => {
        const picker = document.querySelector('mn-date-picker')!;
        const result = document.querySelector('form')!.reportValidity();
        return [result, picker.contains(document.activeElement), picker.validationMessage !== ''];
      });
      same(shown, [false, true, true], 'the message of an empty calendar');
    },
  },
  {
    name: 'switch · pointer, keyboard and label',
    body: `<form><label><mn-switch name="wifi"></mn-switch> Wi-Fi</label></form>`,
    async run(page) {
      await listen(page, 'mn-switch');
      const changes = async () => count(await events(page), 'change');
      await page.locator('mn-switch').click();
      same([await sent(page), await changes()], ['wifi=on', 1], 'after a click');
      // Safari does not focus a control on clicking it
      await page.getByRole('switch').focus();
      await page.keyboard.press('Space');
      same([await sent(page), await changes()], ['', 2], 'after the space bar');
      await page.getByText('Wi-Fi').click();
      same([await sent(page), await changes()], ['wifi=on', 3], 'after a click on its label');
      same(await page.getByRole('switch', { name: 'Wi-Fi' }).count(), 1, 'the name for screen readers');
    },
  },
  {
    name: 'slider · arrows and drag',
    body: `<form><mn-slider name="volume" value="50" label="Volume" style="inline-size: 300px"></mn-slider></form>`,
    async run(page) {
      await listen(page, 'mn-slider');
      await page.getByRole('slider', { name: 'Volume' }).focus();
      await page.keyboard.press('ArrowRight');
      same(await sent(page), 'volume=51', 'after an arrow');
      const box = (await page.locator('mn-slider').boundingBox())!;
      const y = box.y + box.height / 2;
      const before = await events(page);
      await page.mouse.move(box.x + box.width * 0.51, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.6, y, { steps: 4 });
      await page.mouse.move(box.x + box.width * 0.75, y, { steps: 4 });
      await page.mouse.up();
      const log = (await events(page)).slice(before.length);
      const value = Number((await sent(page)).split('=')[1]);
      same([value > 70 && value < 80, count(log, 'input') > 1, count(log, 'change')], [true, true, 1], `after dragging to ${value}`);
    },
  },
  {
    name: 'slider · range, center and vertical',
    body: `<form>
      <mn-slider mode="range" name="price" value-start="20" value-end="60" label="Price" style="inline-size: 300px"></mn-slider>
      <mn-slider mode="centered" name="light" min="-50" max="50" value="0" label="Light"></mn-slider>
      <mn-slider orientation="vertical" name="zoom" value="20" label="Zoom"></mn-slider>
    </form>`,
    async run(page) {
      same(await sent(page), 'price=20&price=60&light=0&zoom=20', 'at the start');
      await listen(page, 'mn-slider');
      const box = (await page.locator('mn-slider').first().boundingBox())!;
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + box.width * 0.6, y);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.85, y, { steps: 5 });
      await page.mouse.up();
      const [start, end] = await page.evaluate(() => {
        const slider = document.querySelector('mn-slider')!;
        return [slider.valueStart, slider.valueEnd];
      });
      const log = await events(page);
      same([start, end! > 78 && end! < 92, count(log, 'change')], [20, true, 1], `after dragging the upper end to ${end}`);

      await page.locator('mn-slider[name="light"] [role="slider"]').focus();
      await page.keyboard.press('ArrowLeft');
      await page.locator('mn-slider[name="zoom"] [role="slider"]').focus();
      await page.keyboard.press('ArrowUp');
      same((await sent(page)).split('&').slice(2), ['light=-1', 'zoom=21'], 'after the arrows');
    },
  },
  {
    name: 'date picker · a range with the pointer and the keyboard',
    body: `<form><mn-date-picker mode="range" name="stay" value="2026-03-10/2026-03-12" locale="en-US"></mn-date-picker></form>`,
    async run(page) {
      await listen(page, 'mn-date-picker');
      const day = (n: number) => page.locator('mn-date-picker .mn-date-picker-cell:not([data-mn-outside])', { hasText: new RegExp(`^\\s*${n}\\s*$`) }).first();
      await day(17).click();
      await day(20).click();
      same([await sent(page), await events(page)], ['stay=2026-03-17&stay=2026-03-20', ['input', 'input', 'change']], 'after two clicks');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      const [start] = (await sent(page)).split('&');
      same(start, 'stay=2026-03-21', 'after an arrow and Enter');
    },
  },
  {
    name: 'time picker · keyboard',
    body: `<form><mn-time-picker name="time" value="18:45" mode="input" is-24h></mn-time-picker></form>`,
    async run(page) {
      const box = page.locator('mn-time-picker input').first();
      await box.fill('07');
      await box.press('Tab');
      same(await sent(page), 'time=07:45', 'after typing the hour');
    },
  },
  {
    name: 'combobox · type and choose',
    body: `<form>${combobox('name="country" require-selection')}</form>`,
    async run(page) {
      await listen(page, 'mn-combobox');
      const input = page.getByRole('combobox');
      await input.click();
      await input.pressSequentially('per');
      same(await page.locator('mn-combobox [role="option"]:visible').allTextContents(), ['Perú'], 'what the list shows');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      const log = await events(page);
      same([await sent(page), await input.inputValue(), count(log, 'change')], ['country=pe', 'Perú', 1], 'after Enter');
      await input.fill('nothing like that');
      await input.press('Tab');
      same([await sent(page), await input.inputValue()], ['country=pe', 'Perú'], 'after leaving a text that is not in the list');
    },
  },
  {
    name: 'button group · one or several',
    body: `<form><mn-button-group name="size">${buttons}</mn-button-group></form>`,
    async run(page) {
      await listen(page, 'mn-button-group');
      await page.getByRole('radio', { name: 'Small' }).click();
      same([await sent(page), await events(page)], ['size=s', ['change']], 'after a click');
    },
  },
  {
    name: 'tabs · keyboard, panels and events',
    body: `<mn-tabs>
      <button class="mn-tab" role="tab" aria-controls="p1" aria-selected="true">Photos</button>
      <button class="mn-tab" role="tab" aria-controls="p2" aria-selected="false">Albums</button>
    </mn-tabs>
    <div id="p1" role="tabpanel">Photos here</div>
    <div id="p2" role="tabpanel" hidden>Albums here</div>`,
    async run(page) {
      await listen(page, 'mn-tabs');
      await page.getByRole('tab', { name: 'Photos' }).focus();
      await page.keyboard.press('ArrowRight');
      same(
        [await page.evaluate(() => document.querySelector('mn-tabs')!.index), await page.getByText('Albums here').isVisible(), await events(page)],
        [1, true, ['change']],
        'after an arrow',
      );
    },
  },
  {
    name: 'carousel · change',
    body: `<mn-carousel style="inline-size: 400px"><div class="mn-carousel-track">
      ${[1, 2, 3, 4].map((n) => `<div class="mn-carousel-item" style="block-size: 160px">${n}</div>`).join('')}
    </div></mn-carousel>`,
    async run(page) {
      await listen(page, 'mn-carousel');
      await page.evaluate(() => document.querySelector('mn-carousel')!.goTo(2));
      await page.waitForFunction(() => document.querySelector('mn-carousel')!.index === 2);
      same(count(await events(page), 'change') >= 1, true, 'the event of the carousel');
    },
  },
  {
    name: 'back · the browser gives back what was chosen',
    // It does not keep the values of custom elements
    not: ['webkit'],
    body: `<form><mn-switch name="wifi" aria-label="Wi-Fi"></mn-switch><mn-slider name="volume" value="30" label="Volume"></mn-slider></form>`,
    async run(page) {
      await page.locator('mn-switch').click();
      await page.evaluate(() => {
        const slider = document.querySelector('mn-slider')!;
        slider.value = '80';
      });
      const chosen = await sent(page);
      await page.goto('about:blank');
      await page.goBack();
      await page.waitForSelector('html[data-ready]');
      same(await sent(page), chosen, 'after going back a page');
    },
  },
  {
    name: 'autoload without a bundler · downloads only the tags of the page',
    body: `<mn-switch checked aria-label="Wi-Fi"></mn-switch><div id="later"></div>`,
    options: { script: `import '/packages/elements/dist/cdn/autoload.js';\nObject.assign(window, { files: () => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length });` },
    async run(page) {
      const files = () => page.evaluate(() => (window as any).files() as number);
      await page.waitForFunction(() => customElements.get('mn-switch'));
      const first = await files();
      same([first < 20, await page.evaluate(() => Boolean(customElements.get('mn-tabs')))], [true, false], `files for a switch: ${first}`);
      await page.evaluate(() => void (document.querySelector('#later')!.innerHTML = '<p><mn-slider value="20" label="Volume"></mn-slider></p>'));
      await page.waitForFunction(() => customElements.get('mn-slider'));
      same(await page.getByRole('slider', { name: 'Volume' }).inputValue(), '20', 'a slider that arrived later');
    },
  },
  {
    name: 'autoload without a bundler · one file for classes, tags and calls, also next to another copy of the library',
    body: `
      <div class="mn-tabs" aria-label="Trip">
        <button class="mn-tab">Flights</button>
        <button class="mn-tab">Hotels</button>
        <button class="mn-tab">Cars</button>
      </div>
      <mn-date-field label="Day" name="day"></mn-date-field>`,
    options: {
      script: `
        import { configureMoni, LABELS_ES, showSnackbar } from '/packages/elements/dist/cdn/autoload.js';
        import { enhanceTabs } from '/packages/core/dist/index.js';
        configureMoni({ labels: LABELS_ES });
        showSnackbar('Saved');
        Object.assign(window, { own: () => (window.tabs = enhanceTabs(document.querySelector('.mn-tabs'))) });`,
    },
    async run(page) {
      await page.locator('[role=tablist]').waitFor();
      await page.getByRole('button', { name: LABELS_ES.chooseDate }).waitFor();
      same(await page.locator('.mn-snackbar').innerText(), 'Saved', 'the notice');
      // Set up by both, an arrow would move two tabs
      await page.evaluate(() => void (window as any).own());
      await page.getByRole('tab', { name: 'Flights' }).press('ArrowRight');
      same(await page.evaluate(() => (window as any).tabs.getIndex()), 1, 'one arrow, one tab');
    },
  },
  {
    name: 'autoload of the core · downloads only the code of the page',
    body: `
      <div class="mn-tabs" role="tablist" aria-label="Sections">
        <button type="button" class="mn-tab" role="tab" aria-selected="true" aria-controls="a">One</button>
        <button type="button" class="mn-tab" role="tab" aria-selected="false" aria-controls="b">Two</button>
      </div>
      <div id="a" role="tabpanel">First</div>
      <div id="b" role="tabpanel" hidden>Second</div>
      <div id="later"></div>`,
    options: { script: `import '@moni-labs/ui/autoload.js';\nObject.assign(window, { files: () => performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).length });` },
    async run(page) {
      const files = () => page.evaluate(() => (window as any).files() as number);
      await page.waitForFunction(() => document.querySelector('[role=tab]')?.getAttribute('tabindex') === '0');
      const first = await files();
      // One more where what closes needs help to be seen leaving
      same(first <= 10, true, `files for some tabs: ${first}`);
      await page.getByRole('tab', { name: 'Two' }).click();
      same(await page.getByText('Second').isVisible(), true, 'the second panel');
      await page.evaluate(() => {
        document.querySelector('#later')!.innerHTML =
          '<div class="mn-slider"><input type="range" aria-label="Volume" min="0" max="10" value="5"></div>';
      });
      await page.waitForFunction(() => document.querySelector<HTMLElement>('#later .mn-slider')!.style.length > 0);
      const later = await files();
      same(later > first, true, `files with a slider too: ${later}`);
    },
  },
];

const CHECKS = [...BASIC_CHECKS, ...CONTROL_CHECKS, ...CHOOSING_CHECKS, ...MENU_CHECKS, ...FORM_CHECKS, ...DATA_CHECKS, ...MOVING_CHECKS, ...LOADING_CHECKS, ...PICKER_CHECKS, ...TYPED_CHECKS, ...SEARCH_CHECKS, ...LAYOUT_CHECKS, ...STYLE_CHECKS, ...THEME_CHECKS, ...OVERLAY_CHECKS, ...FRAMEWORK_CHECKS, ...POLICY_CHECKS];

const server = servePages();
/** The pages with React or Vue, which are the same for every browser. */
const apps = new Map<Check, Promise<string>>();
async function pageOf(check: Check): Promise<string> {
  if (!check.app) return server.page(check.body, check.options);
  if (!apps.has(check)) apps.set(check, bundle(check.app));
  return server.page('<div id="app"></div>', { ...check.options, script: await apps.get(check)! });
}

let failures = 0;
const checks = CHECKS.filter((check) => !only || only.some((name) => check.name.includes(name))).filter((_, i) => i % parts === part - 1);

/** The machines of GitHub draw in fits and starts, which a check of a movement may notice. A real fault fails both times. */
const TRIES = process.env.CI ? 2 : 1;

async function runIn(name: BrowserName): Promise<string[]> {
  const lines: string[] = [];
  const browser = await launch(name);
  const page = await browser.newPage({ viewport: { width: 1024, height: 900 }, locale: 'en-US' });
  page.setDefaultTimeout(5000);
  let errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  for (const check of checks) {
    if (check.not?.includes(name)) {
      lines.push(`  ----  ${check.name}`);
      continue;
    }
    for (let attempt = 1; attempt <= TRIES; attempt++) {
      errors = [];
      try {
        // They all share the tab: what one asks of the browser must not reach the next
        await page.setViewportSize({ width: 1024, height: 900 });
        await page.mouse.move(0, 0);
        await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference', forcedColors: 'none', contrast: 'no-preference' });
        await page.goto(await pageOf(check));
        await page.waitForSelector('html[data-ready]', { state: 'attached' });
        await check.run(page);
        same(errors, [], 'errors in the console');
        lines.push(`  PASS  ${check.name}`);
        break;
      } catch (error) {
        const isLast = attempt === TRIES;
        if (isLast) failures++;
        lines.push(`  ${isLast ? 'FAIL ' : 'AGAIN'} ${check.name}\n    ${(error as Error).message}${errors.length ? `\n    console: ${errors.join(' | ')}` : ''}`);
      }
    }
  }
  await browser.close();
  return lines;
}

// Two browsers at most at the same time
const queue = [...browsers];
await Promise.all(
  Array.from({ length: Math.min(2, queue.length) }, async () => {
    for (let name = queue.shift(); name; name = queue.shift()) {
      const lines = await runIn(name);
      console.log(`${name}\n${lines.join('\n')}\n`);
    }
  }),
);
server.stop();
console.log(failures ? `${failures} checks FAILED` : `All checks passed: ${checks.length} in ${browsers.join(', ')}`);
process.exit(failures ? 1 : 0);
