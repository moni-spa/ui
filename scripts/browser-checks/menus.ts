/** Menus: keyboard, submenus, right click and split button. */
import { box, focused, focusOn, isOpen, same, still, type Check } from './check.ts';

const item = (text: string, attributes = '') => `<button type="button" class="mn-menu-item" role="menuitem" ${attributes}>${text}</button>`;
const photo = `
  <button type="button" id="options" class="mn-button" popovertarget="photo">Options</button>
  <button type="button" id="next" class="mn-button">Next</button>
  <div class="mn-menu" id="photo" popover="auto" role="menu">
    ${item('Copy')}
    ${item('<svg viewBox="0 0 24 24" aria-hidden="true"></svg> Share')}
    ${item('Move to', 'id="move" popovertarget="folders" aria-haspopup="menu"')}
    ${item('Rename', 'aria-disabled="true"')}
    ${item('Última copia')}
    ${item('Save as…')}
    ${item('Save')}
  </div>
  <div class="mn-menu" id="folders" popover="auto" role="menu">
    ${item('North')}
    ${item('Family')}
  </div>`;

export const MENU_CHECKS: Check[] = [
  {
    name: 'menu · opens, moves and closes with the keyboard',
    body: photo,
    async run(page) {
      await page.evaluate(() => {
        const heard: string[] = ((window as any).heard = []);
        document.addEventListener('click', (e) => heard.push((e.target as Element).textContent!.trim()));
      });
      await page.focus('#options');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Copy', 'the first option takes the focus');
      same(await page.getByRole('menu', { name: 'Options' }).count(), 1, 'its name is the one of its button');
      await page.keyboard.press('ArrowDown');
      same(await focused(page), 'Share', 'after an arrow');
      await page.keyboard.press('End');
      same(await focused(page), 'Save', 'the last one');
      await page.keyboard.press('ArrowDown');
      same(await focused(page), 'Copy', 'after the last one comes the first');
      await page.keyboard.press('u');
      same(await focused(page), 'Última copia', 'a letter, without its accent');
      await page.waitForTimeout(700);
      await page.keyboard.press('s');
      same(await focused(page), 'Save as…', 'the next one that starts with that letter');
      await page.keyboard.press('s');
      same(await focused(page), 'Save', 'the same letter again');
      await page.waitForTimeout(700);
      await page.keyboard.type('save a');
      same([await focused(page), await isOpen(page, 'photo')], ['Save as…', true], 'a space in the middle of a word does not press the option');
      await page.waitForTimeout(700);
      await page.keyboard.press('r');
      await page.keyboard.press('Enter');
      same([await focused(page), await isOpen(page, 'photo')], ['Rename', true], 'one that is off can be read but not chosen');
      await page.keyboard.press('Escape');
      await focusOn(page, 'options', 'Escape gives the focus back');
      await page.keyboard.press('ArrowUp');
      await focusOn(page, 'Save', 'its button opens it with the arrow up, by the last one');
      await page.keyboard.press('Tab');
      await focusOn(page, 'next', 'Tab leaves the menu');
      same(await isOpen(page, 'photo'), false, 'and closes it');
      await page.focus('#options');
      await page.keyboard.press('ArrowDown');
      await focusOn(page, 'Copy', 'and with the arrow down, by the first one');
      await page.keyboard.press('Enter');
      await focusOn(page, 'options', 'choosing gives the focus back');
      same(await isOpen(page, 'photo'), false, 'and closes the menu');
      same(await page.evaluate(() => (window as any).heard), ['Options', 'Copy'], 'the clicks that the page hears');
    },
  },
  {
    name: 'menu · with the pointer there is no focus ring',
    body: photo,
    async run(page) {
      await page.click('#options');
      await focusOn(page, 'Copy', 'the first option takes the focus');
      same(await page.evaluate(() => document.activeElement!.matches(':focus-visible')), false, 'without its ring');
    },
  },
  {
    name: 'menu · submenus with the keyboard',
    body: photo,
    async run(page) {
      const open = async () => [await isOpen(page, 'photo'), await isOpen(page, 'folders')];
      await page.focus('#options');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Copy', 'the menu');
      await page.keyboard.press('m');
      await page.keyboard.press('ArrowRight');
      await focusOn(page, 'North', 'the arrow to the right goes into the submenu');
      same(await open(), [true, true], 'both are open');
      await page.waitForSelector('#move[aria-expanded="true"]');
      await page.keyboard.press('ArrowLeft');
      await focusOn(page, 'move', 'the arrow to the left comes back');
      same(await open(), [true, false], 'only the submenu closes');
      await page.keyboard.press('Enter');
      await focusOn(page, 'North', 'Enter also goes into it');
      await page.keyboard.press('Escape');
      await focusOn(page, 'move', 'Escape comes back to its option');
      same(await open(), [true, false], 'and closes only the submenu');
      await page.keyboard.press('Enter');
      await focusOn(page, 'North', 'in the submenu again');
      await page.keyboard.press('Tab');
      await focusOn(page, 'next', 'Tab leaves both');
      same(await open(), [false, false], 'and closes them');
      await page.focus('#options');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Copy', 'the menu again');
      await page.keyboard.press('m');
      await page.keyboard.press('ArrowRight');
      await focusOn(page, 'North', 'the submenu again');
      await page.keyboard.press('Enter');
      await focusOn(page, 'options', 'choosing in it gives the focus back to the button');
      same(await open(), [false, false], 'and closes both');
    },
  },
  {
    name: 'menu · submenus with the pointer, next to their option',
    body: photo,
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        const heard: string[] = ((window as any).heard = []);
        document.querySelector('#move')!.addEventListener('click', () => heard.push('move'));
      });
      await page.click('#options');
      await page.hover('#move');
      await page.waitForFunction(() => document.querySelector('#folders')!.matches(':popover-open'));
      const [option, submenu] = [await box(page, '#move'), await box(page, '#folders')];
      same([submenu.left, submenu.top], [option.right, option.top], 'it starts where its option ends');
      same(await page.evaluate(() => (window as any).heard), [], 'the page hears no click');
      await page.click('#move');
      same(await isOpen(page, 'folders'), true, 'a click on the option leaves it open');
      await page.getByRole('menuitem', { name: 'Share' }).hover();
      await page.waitForFunction(() => !document.querySelector('#folders')!.matches(':popover-open'));
      same(await isOpen(page, 'photo'), true, 'going to another option closes only the submenu');
      // Straight to the submenu, over the option below
      await page.hover('#move');
      await page.waitForFunction(() => document.querySelector('#folders')!.matches(':popover-open'));
      const from = await box(page, '#move');
      const to = await box(page, '#folders');
      const steps = 12;
      for (let i = 0; i <= steps; i += 1) {
        await page.mouse.move(from.left + 20 + ((to.left + 30 - from.left - 20) * i) / steps, from.top + 20 + ((to.bottom - 20 - from.top - 20) * i) / steps);
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(400);
      same(await isOpen(page, 'folders'), true, 'crossing another option on the way does not close it');
      await page.getByRole('menuitem', { name: 'Family' }).click();
      same([await isOpen(page, 'photo'), await isOpen(page, 'folders')], [false, false], 'choosing closes both');
      // Pressed at once, before the pointer has rested on it
      await page.click('#options');
      await page.evaluate(() => {
        const turns: string[] = ((window as any).turns = []);
        document.querySelector('#folders')!.addEventListener('beforetoggle', (e) => turns.push((e as ToggleEvent).newState));
      });
      await page.click('#move');
      await page.waitForTimeout(250);
      same([await page.evaluate(() => (window as any).turns), await focused(page)], [['open'], 'North'], 'it opens once, and keeps the focus');
    },
  },
  {
    name: 'menu · submenus from right to left and on a phone',
    body: `<div dir="rtl" style="padding-inline-start: 40px">${photo}</div>`,
    async run(page) {
      await still(page);
      const show = async () => {
        await page.click('#options');
        await page.click('#move');
        await page.waitForFunction(() => document.querySelector('#move')!.getAttribute('aria-expanded') === 'true');
        const boxes = [await box(page, '#move'), await box(page, '#folders')] as const;
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => document.querySelector('#move')!.getAttribute('aria-expanded') === 'false');
        return boxes;
      };
      const [option, submenu] = await show();
      same([submenu.right, submenu.top], [option.left, option.top], 'from right to left it opens on the left');
      await page.evaluate(() => document.querySelector('[dir]')!.removeAttribute('dir'));
      await page.setViewportSize({ width: 280, height: 700 });
      const [narrow, under] = await show();
      same([under.top, under.left >= 8, under.right <= 272], [narrow.bottom, true, true], 'without room on either side it goes under its option');
    },
  },
  {
    name: 'menu · one that is always out is a single stop of the Tab key',
    body: `<button type="button" id="before">Before</button>
      <div class="mn-menu" role="menu" aria-label="Actions" data-mn-open style="inline-size: 200px">${item('Copy')}${item('Share')}</div>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await page.focus('#before');
      await page.keyboard.press('Tab');
      same(await focused(page), 'Copy', 'the first option');
      await page.keyboard.press('ArrowDown');
      same(await focused(page), 'Share', 'the arrows go through it');
      await page.keyboard.press('Tab');
      same(await focused(page), 'after', 'Tab goes on');
      await page.keyboard.press('Shift+Tab');
      same(await focused(page), 'Share', 'and comes back to the same option');
    },
  },
  {
    name: 'menu · right click and Shift + F10',
    body: `<div id="zone" style="inline-size: 400px; block-size: 200px"><button type="button" id="inside" style="margin: 80px 0 0 120px">Photo</button></div>
      <button type="button" id="elsewhere">Elsewhere</button>
      <div class="mn-menu" id="context">${item('Copy')}${item('Share')}</div>`,
    async run(page) {
      await still(page);
      await page.evaluate(() => (window as any).moni.enhanceContextMenu(document.querySelector('#zone'), { menu: document.querySelector('#context') }));
      await page.click('#zone', { button: 'right', position: { x: 30, y: 30 } });
      await focusOn(page, 'Copy', 'the first option takes the focus');
      const [zone, menu] = [await box(page, '#zone'), await box(page, '#context')];
      same([menu.left, menu.top], [zone.left + 30, zone.top + 30], 'it opens where it was pressed');
      await page.keyboard.press('ArrowDown');
      same(await focused(page), 'Share', 'its keys work on their own');
      await page.keyboard.press('Escape');
      await page.focus('#inside');
      await page.keyboard.press('Shift+F10');
      await focusOn(page, 'Copy', 'from the keyboard');
      const [button, second] = [await box(page, '#inside'), await box(page, '#context')];
      same([second.left >= button.left && second.left <= button.right, second.top >= button.top && second.top <= button.bottom], [true, true], 'next to what had the focus');
      await page.keyboard.press('Escape');
      await focusOn(page, 'inside', 'the focus comes back');
    },
  },
  {
    name: 'split button · says whether its menu is open',
    body: `<div class="mn-split-button">
        <button type="button" class="mn-button">Save</button>
        <button type="button" class="mn-button" id="more" aria-label="More ways to save" popovertarget="ways">▾</button>
      </div>
      <div class="mn-menu" id="ways" popover="auto" role="menu">${item('Save as…')}${item('Save a copy')}</div>`,
    async run(page) {
      await still(page);
      await page.focus('#more');
      same(await page.locator('#more').getAttribute('aria-expanded'), 'false', 'closed');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Save as…', 'the first option');
      same(await page.locator('#more').getAttribute('aria-expanded'), 'true', 'open');
      const [whole, menu] = [await box(page, '.mn-split-button'), await box(page, '#ways')];
      same([menu.left, menu.top], [whole.left, whole.bottom + 4], 'under the whole button');
      await page.keyboard.press('Escape');
      await focusOn(page, 'more', 'the focus comes back');
    },
  },
];
