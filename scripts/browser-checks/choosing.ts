/** Things to choose from: chips that filter or that were added, and the rows of a list. */
import { box, focused, focusOn, same, sent, soon, still, type Check } from './check.ts';

const chip = (text: string, attributes = '') => `<button type="button" class="mn-chip" ${attributes}><span>${text}</span></button>`;
const added = (text: string) =>
  `<div class="mn-chip" role="group"><span>${text}</span><button type="button" class="mn-chip-remove" aria-label="Remove ${text}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" /></svg></button></div>`;
const row = (text: string, attributes = '') =>
  `<div class="mn-list-item" id="${text.toLowerCase()}" ${attributes}><span class="mn-list-item-body"><span class="mn-list-item-headline">${text}</span></span></div>`;

export const CHOOSING_CHECKS: Check[] = [
  {
    name: 'chips · filters',
    body: `<form>
      <button type="button" id="before">Before</button>
      <div class="mn-chip-set" data-mn-multiple data-mn-name="kind" aria-label="Kinds">
        ${chip('Songs', 'id="songs" value="song"')}${chip('Albums', 'id="albums" value="album" aria-pressed="true"')}${chip('Off', 'disabled')}${chip('Lists', 'id="lists" value="list"')}</div>
      <div class="mn-chip-set" data-mn-name="when" data-mn-selection-required aria-label="When">
        ${chip('Today', 'id="today" value="today" aria-pressed="true"')}${chip('Week', 'id="week" value="week"')}</div>
      <button type="button" id="after">After</button></form>`,
    async run(page) {
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      await still(page);
      same([await page.getByRole('group', { name: 'Kinds' }).getByRole('button').count(), await page.getByRole('radiogroup', { name: 'When' }).getByRole('radio').count()], [4, 2], 'their roles');
      await page.focus('#before');
      same([await press('Tab'), await press('Tab'), await press('Tab')], ['songs', 'today', 'after'], 'Tab stops once at each group');
      await page.focus('#songs');
      same([await press('ArrowRight'), await press('ArrowRight'), await press('ArrowRight'), await press('End'), await press('Home'), await press('a')], ['albums', 'lists', 'songs', 'lists', 'songs', 'albums'], 'the arrows go around and skip the ones that are off, and a letter leads to its chip');
      await page.keyboard.press('Space');
      await page.click('#lists');
      await page.click('#week');
      await page.click('#week');
      same(await sent(page), 'kind=list&when=week', 'the space bar and the mouse choose');
      same([await press('Shift+Tab'), await press('Shift+Tab')], ['lists', 'before'], 'coming back leads to the last one used');

      const look = (id: string) =>
        page.evaluate((id) => {
          const el = document.getElementById(id)!;
          const check = getComputedStyle(el, '::before');
          return [Math.round(el.getBoundingClientRect().height), check.inlineSize, check.backgroundColor === getComputedStyle(el).color];
        }, id);
      same([await look('lists'), (await look('songs'))[1]], [[32, '18px', true], '0px'], 'a check of 18 px in the chosen one');
      const chosen = await box(page, '#lists');
      const text = await box(page, '#lists > span');
      same([text.left - chosen.left, chosen.right - text.right], [30, 16], 'the room around it');
      await page.evaluate(() => (document.documentElement.dir = 'rtl'));
      await page.focus('#songs');
      same(await press('ArrowLeft'), 'albums', 'from right to left');
    },
  },
  {
    name: 'chips · added ones go away',
    body: `<form><div class="mn-chip-set" id="to" data-mn-name="to" aria-label="To">${['Ana', 'Bruno', 'Carla', 'Diego'].map(added).join('')}</div><button type="button" id="after">After</button></form>`,
    async run(page) {
      const count = () => page.locator('.mn-chip').count();
      same([await page.getByRole('group', { name: 'To' }).count(), await sent(page)], [1, 'to=Ana&to=Bruno&to=Carla&to=Diego'], 'a group, and what the form gets');
      await page.focus('[aria-label="Remove Bruno"]');
      await page.keyboard.press('Delete');
      await focusOn(page, 'Remove Carla', 'the focus goes to the one that takes its place');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Backspace');
      await focusOn(page, 'Remove Carla', 'or to the last one');
      await page.evaluate(() => document.getElementById('to')!.addEventListener('remove', (e) => (e as CustomEvent).detail.value === 'Ana' && e.preventDefault()));
      await page.click('[aria-label="Remove Ana"]');
      same([await count(), await sent(page)], [2, 'to=Ana&to=Carla'], 'the page can say no');
      await page.focus('[aria-label="Remove Carla"]');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Remove Ana', 'as with any button');
      await page.evaluate(() => document.querySelector('.mn-chip')!.remove());
      await focusOn(page, 'to', 'without any left, it goes to the group');
      await page.keyboard.press('Tab');
      same([await focused(page), await page.evaluate(() => document.getElementById('to')!.hasAttribute('tabindex'))], ['after', false], 'which is not a stop afterwards');
    },
  },
  {
    name: 'list · choosing',
    body: `<form>
      <button type="button" id="before">Before</button>
      <div class="mn-list" id="list" data-mn-variant="segmented" data-mn-selectable data-mn-multiple data-mn-check="end" data-mn-name="photo" aria-label="Photos">
        ${row('One')}${row('Two')}${row('Three', 'aria-disabled="true"')}${row('Four')}${row('Five')}</div>
      <button type="button" id="after">After</button></form>`,
    async run(page) {
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      await still(page);
      same(await page.getByRole('listbox', { name: 'Photos' }).getByRole('option').count(), 5, 'its roles');
      await page.focus('#before');
      same([await press('Tab'), await press('ArrowDown'), await press('ArrowDown'), await press('f'), await press('Tab')], ['one', 'two', 'four', 'five', 'after'], 'Tab stops once, and the keys go through the rows');
      await page.click('#two');
      await page.click('#five', { modifiers: ['Shift'] });
      same([await sent(page), await page.evaluate(() => String(getSelection()))], ['photo=Two&photo=Four&photo=Five', ''], 'with Shift, all the ones in between, and no text is marked');
      await page.keyboard.press('ControlOrMeta+a');
      same(await sent(page), 'photo=One&photo=Two&photo=Four&photo=Five', 'all of them');
      await page.focus('#one');
      await page.keyboard.press('Space');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      same(await sent(page), 'photo=Four&photo=Five', 'the space bar and Enter leave the ones that were chosen');

      const look = (id: string) =>
        page.evaluate((id) => {
          const style = getComputedStyle(document.getElementById(id)!);
          return [style.borderStartStartRadius, style.borderEndEndRadius, getComputedStyle(document.getElementById(id)!, '::after').scale];
        }, id);
      await page.mouse.move(0, 0);
      await page.focus('#after');
      same([await look('one'), await look('two'), await look('five')], [['16px', '4px', '0'], ['4px', '4px', '0'], ['16px', '16px', '1']], 'its corners, and the check of the chosen ones');
      await page.click('#five');
      await page.mouse.move(0, 0);
      await page.focus('#after');
      same(await look('five'), ['4px', '16px', '0'], 'the last one is so even with the inputs of the form behind');
    },
  },
  {
    name: 'list · rows with a native control, and rows that do something',
    body: `
      <div class="mn-list" data-mn-selectable role="radiogroup" aria-label="Sizes">
        ${['Small', 'Large'].map((text, i) => `<label class="mn-list-item" id="${text.toLowerCase()}"><span class="mn-list-item-body"><span class="mn-list-item-headline">${text}</span></span><span class="mn-radio"><input type="radio" name="size" ${i ? '' : 'checked'}></span></label>`).join('')}</div>
      <ul class="mn-list" data-mn-arrows aria-label="Files">
        <li><a class="mn-list-item" id="budget" href="#a"><span class="mn-list-item-headline">Budget</span></a></li>
        <li><a class="mn-list-item" id="notes" href="#b"><span class="mn-list-item-headline">Notes</span></a></li></ul>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await still(page);
      const color = (id: string) => page.evaluate((id) => getComputedStyle(document.getElementById(id)!).backgroundColor, id);
      const [chosen, other] = [await color('small'), await color('large')];
      same(chosen === other, false, 'the chosen one has its color without any code');
      await page.click('#large');
      await page.mouse.move(0, 0);
      await soon(page, async () => [await color('small'), await color('large'), await page.getByRole('option').count(), await page.getByRole('radio', { name: 'Large', checked: true }).count()], [other, chosen, 0, 1], 'and the browser chooses');

      await page.focus('#budget');
      await page.keyboard.press('ArrowDown');
      same(await focused(page), 'notes', 'the arrows go from one action to the next');
      await page.keyboard.press('Tab');
      same([await focused(page), await page.getByRole('list', { name: 'Files' }).getByRole('listitem').count()], ['after', 2], 'Tab leaves, and it is still a list');
    },
  },
];
