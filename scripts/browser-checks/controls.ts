/** Controls that are not a native one: select, toolbar and icons. */
import { box, count, events, focused, focusedName, focusOn, isOpen, listen, same, sent, settled, still, type Check } from './check.ts';

const option = (text: string, attributes = '') => `<div class="mn-option" role="option" ${attributes}>${text}</div>`;
const trip = `
  <form>
    <button type="button" id="before">Before</button>
    <div class="mn-select" id="trip" data-mn-name="trip">
      <button type="button" class="mn-select-trigger" id="trigger" role="combobox" aria-label="Trip"><span class="mn-select-value"></span></button>
      <div class="mn-listbox" id="list" role="listbox" popover="manual">
        ${option('Lake')}
        ${option('<svg viewBox="0 0 24 24" aria-hidden="true"></svg> Long walk', 'data-mn-value="walk"')}
        ${option('Coast', 'aria-disabled="true"')}
        ${option('Última cima', 'data-mn-value="peak"')}
        ${option('Old town')}
      </div>
    </div>
    <button type="button" id="after">After</button>
  </form>`;

const CITIES = '<div role="option" data-mn-value="lim">Lima</div><div role="option" data-mn-value="mad">Madrid</div><div role="option" data-mn-value="mal" aria-disabled="true">Malé</div><div role="option" data-mn-value="agp">Málaga</div>';

/** An icon as it comes from Lucide, from Google and from Font Awesome. */
const ICONS = [
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" /></svg>',
  '<svg width="24px" height="24px" viewBox="0 0 24 24" fill="#1f1f1f"><path d="M4 4h16v16H4z" /></svg>',
  '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z" /></svg>',
];
const ICON_PLACES = [
  'avatar', 'breadcrumb', 'button', 'callout-icon', 'chip', 'command-header', 'command-item', 'dialog-icon', 'empty-state-icon', 'fab',
  'fab-menu-item', 'field-box', 'field-file-add', 'list-item', 'list-item-trailing', 'menu-item', 'nav-drawer-item', 'nav-item', 'option',
  'search-bar', 'search-view', 'shape', 'snackbar-close', 'step-dot', 'swipe-action', 'tab', 'table-sort', 'tree-row',
];

export const CONTROL_CHECKS: Check[] = [
  {
    name: 'combobox · keys, pointer, and the button that empties it',
    body: `<form><button type="button" id="before">Before</button>
      <mn-combobox name="city" label="City" value="mad" clearable>${CITIES}</mn-combobox>
      <button type="button" id="after">After</button></form>`,
    async run(page) {
      await still(page);
      const input = page.getByRole('combobox', { name: 'City' });
      const state = () =>
        page.evaluate(() => {
          const input = document.querySelector<HTMLInputElement>('mn-combobox input')!;
          const active = document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent ?? '';
          return [document.querySelector('mn-combobox .mn-listbox')!.matches(':popover-open'), input.value, active, document.activeElement === input];
        });
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return state();
      };
      same(await input.inputValue(), 'Madrid', 'it shows the text of its value');
      await page.locator('#before').press('Tab');
      same(await state(), [true, 'Madrid', '', true], 'it opens with the focus, and nothing is marked yet');
      same(await page.getByRole('listbox', { name: 'City' }).getByRole('option').count(), 4, 'the whole list, with the name of the field');
      same(await press('ArrowDown'), [true, 'Madrid', 'Madrid', true], 'the first arrow goes to the chosen one');
      same(await press('ArrowDown'), [true, 'Madrid', 'Málaga', true], 'the next one skips what is off');
      same(await press('Escape'), [false, 'Madrid', '', true], 'Escape closes it, and nothing changes');
      same(await press('ArrowDown', 'ArrowDown', 'Enter'), [false, 'Málaga', '', true], 'Enter chooses');
      same(await sent(page), 'city=agp', 'and the form sends its value');

      await input.fill('ma');
      same(await page.locator('mn-combobox [role="option"]:visible').allTextContents(), ['Lima', 'Madrid', 'Malé', 'Málaga'], 'with or without accents');
      await input.fill('mal');
      same(await page.locator('mn-combobox [role="option"]:visible').allTextContents(), ['Malé', 'Málaga'], 'fewer with each letter');
      same(await state(), [true, 'mal', '', true], 'and none is marked by itself');
      await page.getByRole('option', { name: 'Málaga' }).click();
      same(await state(), [false, 'Málaga', '', true], 'pressing one chooses it, and the focus stays in the field');

      const clear = page.getByRole('button', { name: 'Clear' });
      await clear.click();
      same([await input.inputValue(), await sent(page), await clear.isVisible()], ['', 'city=', false], 'the button empties it and goes away');
      same((await state())[3], true, 'and the focus goes back to the field');
      await input.fill('Lim');
      const turn = (name: string, on: boolean) => input.evaluate((el, [name, on]) => el.toggleAttribute(name, on), [name, on] as const);
      for (const off of ['disabled', 'readonly']) {
        await turn(off, true);
        await page.waitForFunction(() => !document.querySelector('mn-combobox [role="listbox"]')!.matches(':popover-open'));
        same(await clear.isVisible(), false, `with ${off}, the list closes and there is nothing to empty`);
        await turn(off, false);
        same(await clear.isVisible(), true, 'and it comes back');
        await input.click();
      }
      await input.fill('Narnia');
      await page.keyboard.press('Alt+ArrowUp');
      same([await state(), await sent(page)], [[false, 'Narnia', '', true], 'city=Narnia'], 'a text of their own also counts');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      same(await focused(page), 'after', 'Tab goes on through the page');
    },
  },
  {
    name: 'combobox · several, from a server, and in a form that needs it',
    body: `<form data-mn-validate>
      <mn-combobox id="many" name="to" label="Cities" multiple>${CITIES}</mn-combobox>
      <mn-combobox id="far" name="from" label="From" filter-mode="none" helper="Where you are now" required></mn-combobox>
      <button type="submit" id="send">Send</button></form>`,
    async run(page) {
      await still(page);
      const many = page.getByRole('combobox', { name: 'Cities' });
      await many.click();
      await page.getByRole('option', { name: 'Málaga' }).click();
      await page.getByRole('option', { name: 'Lima' }).click();
      same([await many.inputValue(), await sent(page)], ['Lima, Málaga', 'to=lim&to=agp&from='], 'several, in the order of the list');
      same(await page.getByRole('listbox', { name: 'Cities' }).isVisible(), true, 'and the list stays open');
      await page.getByRole('option', { name: 'Lima' }).click();
      same(await sent(page), 'to=agp&from=', 'pressed again, it goes away');
      await page.keyboard.press('Escape');

      await page.click('#send');
      const far = page.getByRole('combobox', { name: 'From' });
      same([await far.getAttribute('aria-invalid'), await far.evaluate((el) => el === document.activeElement)], ['true', true], 'what is missing gets the focus');
      same(await page.locator('#far .mn-field-supporting').innerText().then((text) => text.trim().length > 0), true, 'and says so');

      await page.evaluate(() => {
        const box = document.querySelector<any>('#far');
        box.addEventListener('input', (event: any) => {
          const text = event.target.value;
          box.loading = true;
          setTimeout(() => {
            if (event.target.value !== text) return;
            box.options = [{ value: 'mad', label: 'Madrid' }, { value: 'agp', label: 'Málaga' }];
            box.loading = false;
          }, 60);
        });
      });
      await far.pressSequentially('ma');
      await page.getByRole('option', { name: 'Madrid' }).waitFor();
      same([await far.inputValue(), await page.locator('#far [role="option"]').count()], ['ma', 2], 'the options arrive while it is being written');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      same([await far.inputValue(), await sent(page), await far.getAttribute('aria-invalid')], ['Madrid', 'to=agp&from=mad', null], 'and one can be chosen');
    },
  },
  {
    name: 'select · keyboard',
    body: trip,
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        document.getElementById('trip')!.addEventListener('change', (e) => log.push((e as CustomEvent).detail.label));
      });
      const log = () => page.evaluate(() => (window as any).log.splice(0) as string[]);
      const active = () => page.evaluate(() => document.getElementById(document.getElementById('trigger')!.getAttribute('aria-activedescendant') ?? '')?.textContent?.trim() ?? '');
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return active();
      };

      await page.focus('#trigger');
      same([await press('ArrowDown'), await isOpen(page, 'list')], ['Lake', true], 'an arrow opens it, on the first one');
      same(await page.getByRole('combobox', { name: 'Trip', expanded: true }).count(), 1, 'it says that it is open');
      same([await press('ArrowUp'), await press('End'), await press('ArrowDown')], ['Lake', 'Old town', 'Old town'], 'it stops at the ends');
      same([await press('Home'), await press('ArrowDown'), await press('ArrowDown')], ['Lake', 'Long walk', 'Última cima'], 'one that is off is skipped');
      same([await press('l'), await press('l')], ['Lake', 'Long walk'], 'the same letter goes through the ones that start with it');
      await page.waitForTimeout(700);
      same([await press('o'), await press('l'), await press('d'), await press('Space'), await press('t')], Array(5).fill('Old town'), 'a space is one more letter of a word');
      same(await isOpen(page, 'list'), true, 'and does not choose');
      await page.keyboard.press('Escape');
      same([await isOpen(page, 'list'), await focused(page), await sent(page), await log()], [false, 'trigger', 'trip=', []], 'Escape changes nothing');

      await page.waitForTimeout(700);
      await press('ArrowDown', 'ArrowDown', 'Enter');
      same([await isOpen(page, 'list'), await sent(page), await log()], [false, 'trip=walk', ['Long walk']], 'Enter chooses, and the text has no icon');
      same(await page.locator('#trigger').innerText(), 'Long walk', 'what it shows');
      same(await press('Enter'), 'Long walk', 'it opens on the chosen one');
      await press('ArrowDown', 'Tab');
      same([await isOpen(page, 'list'), await focused(page), await sent(page), await log()], [false, 'after', 'trip=peak', ['Última cima']], 'Tab chooses and goes on');
      await page.focus('#trigger');
      await press('ArrowDown', 'End', 'Alt+ArrowUp');
      same([await isOpen(page, 'list'), await sent(page), await log()], [false, 'trip=Old town', ['Old town']], 'and so does Alt + up arrow');
      await press('u');
      same([await isOpen(page, 'list'), await sent(page), await log()], [false, 'trip=peak', ['Última cima']], 'closed, a letter chooses right away, without accents');
    },
  },
  {
    name: 'select · pointer',
    body: trip,
    async run(page) {
      await still(page);
      await page.click('#trigger');
      same([await isOpen(page, 'list'), await focused(page)], [true, 'trigger'], 'pressing it opens it, and the keys go to it');
      await page.keyboard.press('ArrowDown');
      await page.getByRole('option', { name: 'Coast' }).click({ force: true });
      same([await isOpen(page, 'list'), await sent(page)], [true, 'trip='], 'one that is off does nothing');
      await page.getByRole('option', { name: 'Última cima' }).click();
      same([await isOpen(page, 'list'), await focused(page), await sent(page)], [false, 'trigger', 'trip=peak'], 'choosing gives the focus back');
      await page.click('#trigger');
      await page.mouse.click(900, 800);
      same([await isOpen(page, 'list'), await sent(page)], [false, 'trip=peak'], 'pressing outside closes it');
      await page.click('#trigger');
      await page.focus('#before');
      same(await isOpen(page, 'list'), false, 'and so does the focus on leaving');
    },
  },
  {
    name: 'button · busy or off, it takes no presses',
    body: `
      <form id="trip"><input id="name" aria-label="Name" /><button class="mn-button" id="save">Save</button></form>
      <a class="mn-button" id="help" href="#help">Help</a>`,
    async run(page) {
      await page.evaluate(() => {
        const heard: string[] = ((window as any).heard = []);
        document.querySelector('#trip')!.addEventListener('submit', (e) => (e.preventDefault(), heard.push('submit')));
        document.querySelector('#save')!.addEventListener('click', () => heard.push('click'));
      });
      const set = (state: string, value: string | null) =>
        page.evaluate(([state, value]) => {
          for (const el of document.querySelectorAll('#save, #help')) value === null ? el.removeAttribute(state) : el.setAttribute(state, value);
        }, [state, value] as const);
      const all = async () => {
        await page.focus('#name');
        await page.keyboard.press('Enter');
        await page.focus('#save');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');
        await page.click('#save', { force: true });
        const at = await focused(page);
        await page.focus('#help');
        await page.keyboard.press('Enter');
        const { hash } = await page.evaluate(() => ({ hash: location.hash }));
        await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
        return [await page.evaluate(() => (window as any).heard.splice(0).length), hash, at];
      };
      const [free] = await all();
      same(free, 8, 'each press is heard, and sends the form');
      for (const state of ['aria-busy', 'aria-disabled']) {
        await set(state, 'true');
        same((await all()).slice(0, 2), [0, ''], `${state}: none`);
        await page.focus('#save');
        same(await focused(page), 'save', `${state}: the focus can still get there`);
        await set(state, null);
      }
      same((await all()).slice(0, 2), [8, '#help'], 'and all of them again');
    },
  },
  {
    name: 'button group · what it says, the arrows and the room of the pressed one',
    body: `
      <button type="button" id="before">Before</button>
      <div class="mn-button-group" id="view" data-mn-variant="connected" data-mn-selection-required aria-label="View">
        <button type="button" class="mn-button">Day</button><button type="button" class="mn-button" aria-pressed="true">Week</button><button type="button" class="mn-button">Whole month</button>
      </div>
      <div class="mn-button-group" id="actions" data-mn-size="m" aria-label="Actions">
        <button type="button" class="mn-button">Copy</button><button type="button" class="mn-button">Duplicate</button><button type="button" class="mn-button" data-mn-size="s">Send</button><button type="button" class="mn-button">More of them</button>
      </div>
      <div style="inline-size: 420px"><div class="mn-button-group" id="wide" data-mn-variant="connected" data-mn-resizing="flexible" aria-label="Where">
        <button type="button" class="mn-button" aria-pressed="true">All</button><button type="button" class="mn-button">Only here</button><button type="button" class="mn-button">Me</button>
      </div></div>`,
    async run(page) {
      const names = () => page.evaluate(() => document.activeElement!.textContent);
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return names();
      };
      const view = page.getByRole('radiogroup', { name: 'View' });
      same([await view.getByRole('radio').count(), await view.getByRole('radio', { checked: true }).textContent()], [3, 'Week'], 'only one can be chosen: they are radio buttons');
      await page.focus('#before');
      same([await press('Tab'), await press('ArrowRight'), await press('ArrowDown'), await press('End')], ['Week', 'Whole month', 'Day', 'Whole month'], 'Tab goes to the chosen one, and the arrows go around');
      same(await view.getByRole('radio', { checked: true }).textContent(), 'Week', 'moving does not choose');
      await page.keyboard.press('Space');
      same(await view.getByRole('radio', { checked: true }).textContent(), 'Whole month', 'the space bar does');
      same(await page.getByRole('group', { name: 'Actions' }).getByRole('button').count(), 4, 'actions are buttons, not options');

      const sizes = (id: string, side: 'width' | 'height' = 'width') =>
        page.evaluate(([id, side]) => [...document.querySelectorAll(`#${id} > button`)].map((b) => Math.round(b.getBoundingClientRect()[side as 'width'])), [id, side] as const);
      same(await sizes('actions', 'height'), [56, 56, 40, 56], 'the group gives its size to the buttons that have none');
      const rest = await sizes('actions');
      const hold = async (selector: string, id: string) => {
        await page.hover(selector);
        await page.mouse.down();
        await page.waitForTimeout(700);
        const now = await sizes(id);
        await page.mouse.up();
        await page.waitForTimeout(700);
        return now;
      };
      const grown = await hold('#actions > :nth-child(2)', 'actions');
      const gain = grown[1]! - rest[1]!;
      if (Math.abs(gain - rest[1]! * 0.15) > 1.5) throw new Error(`the pressed one grows a 15%: ${rest} -> ${grown}`);
      if (Math.abs(rest[0]! - grown[0]! - gain / 2) > 1.5 || Math.abs(rest[2]! - grown[2]! - gain / 2) > 1.5 || grown[3] !== rest[3]) throw new Error(`the ones beside it give it, half each: ${rest} -> ${grown}`);
      same(await sizes('actions'), rest, 'and everything goes back');

      const [first, ...others] = await sizes('wide');
      if (others.some((width) => Math.abs(width - first!) > 1)) throw new Error(`they share the width: ${[first, ...others]}`);
      const before = await sizes('view');
      same([await hold('#view > :nth-child(1)', 'view'), await sizes('view')], [before, before], 'in a connected group nothing changes its width');
      same(await view.getByRole('radio', { checked: true }).textContent(), 'Day', 'with the mouse too');
    },
  },
  {
    // Safari does not move the corners nor the size of an element while one of its variables moves
    name: 'what is pressed · its corners move while the ripple grows, and the width of a rail too',
    body: `
      <button type="button" class="mn-button" id="button">Button</button>
      <button type="button" class="mn-fab" id="fab" aria-label="Add"><svg viewBox="0 0 24 24"><path d="M11 5h2v14h-2z"/></svg></button>
      <button type="button" class="mn-chip" id="chip">Chip</button>
      <div class="mn-list" style="inline-size: 300px"><button type="button" class="mn-list-item" id="row">Row</button></div>
      <button type="button" class="mn-card" data-mn-interactive id="card" style="inline-size: 200px">Card</button>
      <nav class="mn-nav-rail" id="rail" aria-label="Main" style="block-size: 200px"><a class="mn-nav-item" href="#home"><span class="mn-nav-item-pill"></span><span>Home</span></a></nav>`,
    async run(page) {
      /** How far along each frame is, from 0 to 1, for the corner of a piece and for its ripple. */
      const press = async (id: string, layer = '') => {
        await page.evaluate(
          ([id, layer]) => {
            const el = document.getElementById(id!)!;
            const frames: [number, number][] = [];
            Object.assign(window, { frames, seen: false });
            const read = () => {
              const style = getComputedStyle(el);
              frames.push([parseFloat(style.borderTopLeftRadius), Number((layer ? getComputedStyle(el, layer) : style).getPropertyValue('--_ripple-grow'))]);
            };
            read();
            document.addEventListener('pointerdown', () => { const start = performance.now(); const step = () => { read(); const time = performance.now() - start; if (time < 440 || (time < 1500 && frames.at(-1)![1] < 0.995)) requestAnimationFrame(step); else Object.assign(window, { seen: true }); }; requestAnimationFrame(step); }, { capture: true, once: true });
          },
          [id, layer],
        );
        await page.hover(`#${id}`);
        await page.mouse.down();
        // Until it has grown: on a busy machine it starts later
        await page.waitForFunction(() => (window as unknown as { seen: boolean }).seen);
        await page.waitForTimeout(80);
        await page.mouse.up();
        return page.evaluate(() => (window as unknown as { frames: [number, number][] }).frames);
      };
      const between = (values: number[]) => values.filter((v) => Math.abs(v - values[0]!) > 0.5 && Math.abs(v - values.at(-1)!) > 0.5).length;
      for (const [id, layer] of [['button', '::before'], ['fab', '::before'], ['chip'], ['row'], ['card', '::after']] as const) {
        let frames = await press(id, layer);
        // With the machine busy, the first frame can come when a short movement has already ended
        for (let tries = 0; tries < 3 && between(frames.map(([corner]) => corner)) < 2; tries += 1) {
          await page.waitForTimeout(700);
          frames = await press(id, layer);
        }
        if (between(frames.map(([corner]) => corner)) < 2) throw new Error(`the corners of ${id} jump: ${frames.map(([corner]) => corner.toFixed(1))}`);
        const grown = frames.map(([, grow]) => grow);
        if (grown[0] !== 0 || grown.at(-1)! < 0.99 || grown.filter((g) => g > 0.05 && g < 0.95).length < 2) throw new Error(`the ripple of ${id} does not grow: ${grown.map((g) => g.toFixed(2))}`);
        // Pressed again while it fades: small again
        let again = [1];
        for (let tries = 0; tries < 3 && Math.min(...again) > 0.6; tries += 1) {
          await page.waitForTimeout(60);
          again = (await press(id, layer)).slice(1).map(([, grow]) => grow);
        }
        if (Math.min(...again) > 0.6) throw new Error(`the second ripple of ${id} does not start again: ${again.map((g) => g.toFixed(2))}`);
        await page.waitForTimeout(400);
      }
      const open = () => page.evaluate(async () => {
        const rail = document.getElementById('rail')!;
        rail.removeAttribute('data-mn-expanded');
        await Promise.allSettled(rail.getAnimations({ subtree: true }).map((move) => move.finished));
        const seen = [rail.offsetWidth];
        rail.setAttribute('data-mn-expanded', '');
        for (const start = performance.now(); performance.now() - start < 600; ) {
          await new Promise(requestAnimationFrame);
          seen.push(rail.offsetWidth);
        }
        return seen;
      });
      let widths = await open();
      for (let tries = 0; tries < 3 && between(widths) < 3; tries += 1) widths = await open();
      same([widths[0], widths.at(-1)], [96, 256], 'a rail closed and open');
      if (between(widths) < 3) throw new Error(`the rail jumps: ${widths}`);
    },
  },
  {
    name: 'card · pressed as a whole, chosen, off, and with another button in it',
    body: `<style>.mn-card { inline-size: 240px; margin-block-end: 12px }</style>
      <article class="mn-card" id="card">
        <button type="button" class="mn-card-action" aria-label="Lake" aria-pressed="false"></button>
        <div class="mn-card-body" id="text">Two nights by the lake</div>
        <div class="mn-card-actions"><button type="button" class="mn-button" id="share">Share</button></div>
      </article>
      <a class="mn-card" href="#there" id="link">Hut</a>
      <article class="mn-card" id="off"><button type="button" class="mn-card-action" aria-label="Bridge" disabled></button>Bridge</article>`,
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        const heard: string[] = Object.assign(window, { heard: [] as string[] }).heard;
        const over = document.querySelector('#card .mn-card-action')!;
        over.addEventListener('click', () => (heard.push('card'), over.setAttribute('aria-pressed', String(over.getAttribute('aria-pressed') !== 'true'))));
        document.getElementById('share')!.addEventListener('click', () => heard.push('share'));
      });
      const heard = () => page.evaluate(() => (window as unknown as { heard: string[] }).heard.splice(0));
      /** Its corners, and whether it has the ripple. */
      const look = (id: string) =>
        page.evaluate((id) => {
          const card = document.getElementById(id)!;
          return [getComputedStyle(card).borderTopLeftRadius, getComputedStyle(card, '::after').getPropertyValue('--_ripple-grow')];
        }, id);
      const press = async (selector: string, id: string) => {
        await page.hover(selector, { force: true });
        await page.mouse.down();
        const pressed = await look(id);
        await page.mouse.up();
        return pressed;
      };
      same(await look('card'), ['12px', '0'], 'at rest');
      same([await press('#text', 'card'), await heard()], [['8px', '1'], ['card']], 'a press on the text is a press on all the card');
      const chosen = () => page.evaluate(() => [getComputedStyle(document.getElementById('card')!, '::after').borderTopWidth, ...['::before', '::after'].map((layer) => getComputedStyle(document.querySelector('#card .mn-card-action')!, layer).opacity)]);
      same(await chosen(), ['2px', '1', '1'], 'chosen, it has a border and a check');
      await page.waitForTimeout(300);
      same([await press('#share', 'card'), await heard()], [['12px', '0'], ['share']], 'another button in it is pressed on its own');
      await page.keyboard.press('Shift+Tab');
      same(await focusedName(page), 'Lake', 'the card is a stop of the Tab key');
      await page.keyboard.press(' ');
      same([(await chosen()).slice(1), await heard()], [['0', '0'], ['card']], 'left with the keyboard');
      same(await press('#link', 'link'), ['8px', '1'], 'a card that is a link does it on its own');
      same(await page.evaluate(() => { const { opacity, pointerEvents } = getComputedStyle(document.getElementById('off')!); return [opacity, pointerEvents]; }), ['0.38', 'none'], 'off, all of it is off');
    },
  },
  {
    name: 'toolbar · Tab and arrows',
    body: `
      <button type="button" id="before">Before</button>
      <div class="mn-toolbar" id="bar" aria-label="Text">
        <button type="button" class="mn-button mn-icon-button" id="bold" aria-label="Bold">B</button>
        <button type="button" class="mn-button mn-icon-button" disabled aria-label="Off">O</button>
        <div class="mn-button-group" data-mn-selectable aria-label="Align">
          <button type="button" class="mn-button" id="start">Start</button><button type="button" class="mn-button" id="end">End</button>
        </div>
        <button type="button" class="mn-button mn-icon-button" id="more" aria-label="More" popovertarget="menu" aria-haspopup="menu">M</button>
        <div class="mn-menu" id="menu" popover="auto" role="menu"><button type="button" class="mn-menu-item" role="menuitem">Copy</button></div>
      </div>
      <button type="button" id="after">After</button>`,
    async run(page) {
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      same(await page.getByRole('toolbar', { name: 'Text' }).count(), 1, 'its role');
      await page.focus('#before');
      same([await press('Tab'), await press('Tab'), await press('Tab'), await press('Tab')], ['bold', 'start', 'more', 'after'], 'Tab stops at each action');
      await page.focus('#bold');
      same([await press('ArrowRight'), await press('ArrowRight')], ['start', 'end'], 'the arrows too, and a group inside keeps its own');
      await page.focus('#more');
      same([await press('ArrowRight'), await press('ArrowLeft'), await press('Home'), await press('End')], ['bold', 'more', 'bold', 'more'], 'around, Home and End');
      await page.keyboard.press('ArrowDown');
      await focusOn(page, 'Copy', 'its menu opens as anywhere else');
      await page.keyboard.press('Escape');
      await page.evaluate(() => (document.documentElement.dir = 'rtl'));
      await page.focus('#bold');
      same(await press('ArrowLeft'), 'end', 'from right to left');
    },
  },
  {
    name: 'icons · copied from anywhere, in every place',
    body: ICONS.map((icon) => `
      ${ICON_PLACES.map((name) => `<div class="${name === 'list-item-trailing' ? 'mn-list-item' : ''}"><span class="mn-${name}" data-place="${name}">${icon}</span></div>`).join('')}
      <details class="mn-accordion"><summary data-place="accordion">${icon}</summary></details>`).join(''),
    // Only the styles: these are not whole pieces
    options: { script: '' },
    async run(page) {
      const found = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-place]')].map((place) => {
          const { fill, color, width, height } = getComputedStyle(place.querySelector('svg')!);
          return { name: place.dataset.place!, look: fill === 'none' ? 'lines' : fill === color ? 'filled' : fill, fits: width === height && parseFloat(width) >= 16 && parseFloat(width) <= 32 };
        }),
      );
      for (const name of [...ICON_PLACES, 'accordion']) {
        const looks = found.filter((icon) => icon.name === name).flatMap(({ look, fits }) => [look, fits]);
        same(looks, ['lines', true, 'filled', true, 'filled', true], `drawn with lines, with a color of its own and with nothing, in ${name}`);
      }
    },
  },
  {
    name: 'tabs · keyboard',
    body: ['open', 'manual']
      .map(
        (id) => `<div class="mn-tabs" id="${id}" ${id === 'manual' ? 'data-mn-activation="manual"' : ''} aria-label="${id}">
          ${['Mail', 'Meet', 'Photos'].map((name, i) => `<button type="button" class="mn-tab" id="${id}-${name}" aria-controls="${id}-panel-${i}" ${i ? '' : 'aria-selected="true"'}>${name}</button>`).join('')}
        </div>
        ${[0, 1, 2].map((i) => `<div id="${id}-panel-${i}">Panel ${i}</div>`).join('')}`,
      )
      .join(''),
    async run(page) {
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      same(await page.getByRole('tabpanel', { name: 'Mail' }).count(), 2, 'a panel is called as its tab');
      await listen(page, '#open');
      await page.focus('#open-Mail');
      same([await press('ArrowRight'), await press('End'), await press('ArrowRight'), await press('m'), await press('m')], ['open-Meet', 'open-Photos', 'open-Mail', 'open-Meet', 'open-Mail'], 'the arrows, End and the letters');
      same([await page.locator('#open-panel-0').isVisible(), await page.locator('#open-panel-1').isVisible(), (await events(page)).length], [true, false, 5], 'open them on the way');
      await page.focus('#manual-Mail');
      same([await press('ArrowRight'), await page.locator('#manual-panel-1').isVisible()], ['manual-Meet', false], 'with `manual`, they only move');
      await page.keyboard.press('Enter');
      same([await page.locator('#manual-panel-0').isVisible(), await page.locator('#manual-panel-1').isVisible()], [false, true], 'and Enter opens them');
      await page.keyboard.press('Shift+Tab');
      if (page.context().browser()?.browserType().name() !== 'webkit') same(await focused(page), 'open-Mail', 'Tab stops once in each');
    },
  },
  {
    name: 'slider · keyboard, mouse and form',
    body: `
      <form style="display: grid; gap: 16px; justify-items: start">
        <div class="mn-slider" id="volume" style="inline-size: 300px"><input type="range" name="volume" value="40" aria-label="Volume" /></div>
        <div class="mn-slider" id="price" data-mn-mode="range" data-mn-name-start="from" data-mn-name-end="to" data-mn-value-start="20" data-mn-value-end="60" data-mn-step="5" aria-label="Price" style="inline-size: 300px"></div>
        <div class="mn-slider" id="light" data-mn-mode="centered" data-mn-name="light" data-mn-min="-50" data-mn-max="50" data-mn-value="0" aria-label="Light" dir="rtl" style="inline-size: 300px"></div>
        <div class="mn-slider" id="zoom" data-mn-orientation="vertical" data-mn-name="zoom" data-mn-value="50" aria-label="Zoom" style="block-size: 220px"></div>
      </form>`,
    async run(page) {
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return sent(page);
      };
      const from = page.getByRole('group', { name: 'Price' }).getByRole('slider').first();
      same(await sent(page), 'volume=40&from=20&to=60&light=0&zoom=50', 'at first');
      await page.getByRole('slider', { name: 'Volume' }).focus();
      same(await press('ArrowRight', 'ArrowUp'), 'volume=42&from=20&to=60&light=0&zoom=50', 'the one of the browser');

      await listen(page, '#price');
      await from.focus();
      same(await press('ArrowRight', 'Alt+ArrowRight', 'Control+ArrowRight'), 'volume=42&from=25&to=60&light=0&zoom=50', 'one step, and what is with Alt or Control is not for it');
      same(await events(page), ['input', 'change'], 'its events');
      same(await press('PageUp'), 'volume=42&from=60&to=60&light=0&zoom=50', 'an end does not go past the other');
      same(await press('Home', 'Shift+ArrowRight'), 'volume=42&from=50&to=60&light=0&zoom=50', 'Home, and ten steps');

      await page.getByRole('slider', { name: 'Light' }).focus();
      same(await press('ArrowLeft', 'ArrowLeft', 'ArrowRight'), 'volume=42&from=50&to=60&light=1&zoom=50', 'from right to left');
      const zoom = page.getByRole('slider', { name: 'Zoom' });
      await zoom.focus();
      same([await press('ArrowUp'), await zoom.getAttribute('aria-orientation')], ['volume=42&from=50&to=60&light=1&zoom=51', 'vertical'], 'upright');

      // The nearest handle goes where the track is pressed, and follows the mouse
      const { left, right, top, bottom } = await box(page, '#price');
      const at = (ratio: number): [number, number] => [left + (right - left) * ratio, (top + bottom) / 2];
      await page.mouse.move(...at(0.1));
      await page.mouse.down();
      await page.mouse.move(...at(0.3), { steps: 3 });
      await page.mouse.up();
      await page.mouse.click(...at(0.9));
      same(await sent(page), 'volume=42&from=30&to=90&light=1&zoom=51', 'the mouse');
      await page.evaluate(() => document.querySelector('form')!.reset());
      await page.waitForTimeout(30);
      same(await sent(page), 'volume=40&from=20&to=60&light=0&zoom=50', 'the form goes back to how it was');
    },
  },
  {
    name: 'seekbar · keyboard, mouse and sound',
    body: `
      <audio id="song"></audio>
      <div class="mn-seekbar" id="bar" data-mn-for="song" style="inline-size: 400px"></div>
      <div class="mn-seekbar" id="alone" data-mn-value="60" data-mn-max="3725" aria-label="Film" style="inline-size: 400px"></div>`,
    async run(page) {
      const text = (id: string) => page.locator(`#${id}`).getAttribute('aria-valuetext');
      same(await page.getByRole('slider', { name: 'Film' }).count(), 1, 'its role');
      same(await text('alone'), '1:00 of 1:02:05', 'it says the time, and not a number');
      await listen(page, '#alone');
      await page.focus('#alone');
      for (const key of ['ArrowRight', 'Shift+ArrowUp', 'PageUp', 'Alt+ArrowRight']) await page.keyboard.press(key);
      same([await text('alone'), await events(page)], ['7:32 of 1:02:05', ['input', 'change', 'input', 'change', 'input', 'change']], 'the keys move it');
      await page.keyboard.press('Home');
      same(await text('alone'), '0:00 of 1:02:05', 'Home');
      const { left, right, top, bottom } = await box(page, '#alone');
      await page.mouse.move(left + 40, (top + bottom) / 2);
      await page.mouse.down();
      await page.mouse.move((left + right) / 2, (top + bottom) / 2, { steps: 3 });
      same(await page.locator('#alone').getAttribute('data-mn-seeking'), '', 'while it is held');
      await page.mouse.up();
      same([await text('alone'), await page.locator('#alone').getAttribute('data-mn-seeking')], ['31:02 of 1:02:05', null], 'the mouse');

      // Silence of 20 seconds. The WebKit of Windows plays no sound
      if (page.context().browser()?.browserType().name() === 'webkit') return;
      await page.evaluate(async () => {
        const rate = 8000;
        const bytes = new Uint8Array(44 + rate * 20).fill(128);
        const view = new DataView(bytes.buffer);
        const word = (at: number, text: string) => [...text].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
        word(0, 'RIFF');
        view.setUint32(4, bytes.length - 8, true);
        word(8, 'WAVEfmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, rate, true);
        view.setUint32(28, rate, true);
        view.setUint16(32, 1, true);
        view.setUint16(34, 8, true);
        word(36, 'data');
        view.setUint32(40, rate * 20, true);
        const song = document.getElementById('song') as HTMLAudioElement;
        song.src = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
        await new Promise((ready) => song.addEventListener('loadedmetadata', ready, { once: true }));
      });
      await settled(page);
      same([await text('bar'), await page.getByRole('slider', { name: 'Playback position' }).count()], ['0:00 of 0:20', 1], 'it follows a sound, and has a name');
      await page.focus('#bar');
      await page.keyboard.press('ArrowRight');
      same([await text('bar'), await page.evaluate(() => (document.getElementById('song') as HTMLAudioElement).currentTime)], ['0:05 of 0:20', 5], 'and takes it to another moment');
    },
  },
  {
    name: 'one-time code · typing, pasting and keys',
    body: `<form><p id="what">Code of the bank</p><div class="mn-otp-input" id="code" data-mn-length="4" data-mn-name="pin" aria-labelledby="what"></div></form>`,
    async run(page) {
      const cells = () => page.locator('.mn-otp-input-cell').evaluateAll((els) => els.map((el) => (el as HTMLInputElement).value).join('-'));
      same(await page.getByRole('textbox', { name: 'Code of the bank, 2 of 4' }).count(), 1, 'each cell says which one it is');
      await listen(page, '#code');
      await page.locator('.mn-otp-input-cell').first().focus();
      await page.keyboard.type('1a2');
      same([await cells(), await focused(page)], ['1-2--', 'Code of the bank, 3 of 4'], 'typing goes on by itself, and only takes digits');
      await page.keyboard.press('Backspace');
      same([await cells(), await focused(page)], ['1---', 'Code of the bank, 2 of 4'], 'deleting goes back');
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('9');
      same(await cells(), '9---', 'a digit takes the place of the one there');
      await page.locator('.mn-otp-input-cell').nth(1).evaluate((el) => {
        const clipboardData = new DataTransfer();
        clipboardData.setData('text', '12 34');
        // Firefox takes the text on its own
        el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, data: '12 34', dataType: 'text/plain', bubbles: true, cancelable: true } as ClipboardEventInit));
      });
      same([await cells(), await sent(page), await focused(page)], ['1-2-3-4', 'pin=1234', 'Code of the bank, 4 of 4'], 'a whole code pasted anywhere');
      same(count(await events(page), 'change') > 0, true, 'and it says so');
    },
  },
  {
    name: 'command palette · keyboard',
    body: `
      <button type="button" id="before">Before</button>
      <div class="mn-command-palette" id="palette">
        <div role="option" data-mn-value="new">New document</div>
        <div role="option" data-mn-value="open">Open file</div>
        <div role="option" data-mn-value="photos" data-mn-keywords="pictures">Photos</div>
      </div>`,
    async run(page) {
      const active = () => page.evaluate(() => document.getElementById(document.activeElement?.getAttribute('aria-activedescendant') ?? '')?.textContent ?? '');
      const open = () => page.locator('#palette dialog').evaluate((el) => (el as HTMLDialogElement).open);
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        document.getElementById('palette')!.addEventListener('select', (e) => log.push((e as CustomEvent).detail.id));
      });
      await page.focus('#before');
      await page.keyboard.press('Control+k');
      same([await open(), await active(), await page.getByRole('combobox').count()], [true, 'New document', 1], 'Ctrl+K opens it');
      same([await (async () => (await page.keyboard.press('ArrowDown'), active()))(), await (async () => (await page.keyboard.press('ArrowUp'), await page.keyboard.press('ArrowUp'), active()))()], ['Open file', 'Photos'], 'the arrows go around');
      await page.keyboard.type('PICT');
      same([await active(), await page.getByRole('option').count()], ['Photos', 1], 'typing filters, also by other words');
      await page.keyboard.press('Enter');
      same([await open(), await events(page), await focused(page)], [false, ['photos'], 'before'], 'Enter chooses, and the focus goes back');
      await page.keyboard.press('Control+k');
      await page.keyboard.type('zzz');
      same([await active(), await page.locator('.mn-command-empty').isVisible()], ['', true], 'nothing found');
      await page.keyboard.press('Escape');
      if (await open()) await page.keyboard.press('Escape');
      same([await open(), await focused(page)], [false, 'before'], 'Escape');
      await page.evaluate(() => document.getElementById('before')!.addEventListener('keydown', (e) => e.preventDefault()));
      await page.keyboard.press('Control+k');
      same(await open(), false, 'a page that uses the same keys goes first');
    },
  },
  {
    name: 'command palette · a dialog that a button opens',
    body: `
      <button type="button" id="opener" commandfor="commands" command="show-modal">Commands</button>
      <dialog class="mn-command-palette" id="commands">
        <div role="option" data-mn-value="new" data-mn-group="Create">New note</div>
        <div role="option" data-mn-value="share" data-mn-group="This note">Share</div>
        <div role="option" data-mn-value="list" data-mn-group="Create">New list</div>
      </dialog>`,
    async run(page) {
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        const palette = document.getElementById('commands')!;
        palette.addEventListener('select', (e) => log.push((e as CustomEvent).detail.id));
        palette.addEventListener('openchange', (e) => log.push((e as CustomEvent).detail.open ? 'open' : 'closed'));
      });
      const inGroup = (name: string) => page.getByRole('group', { name }).getByRole('option').allInnerTexts();
      await page.focus('#opener');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Type a command', 'the box has the focus');
      same([await inGroup('Create'), await inGroup('This note')], [['New note', 'New list'], ['Share']], 'each one with the others of its group');
      await page.keyboard.type('share');
      same(await page.getByRole('option').allInnerTexts(), ['Share'], 'it finds');
      await page.keyboard.press('Escape');
      if (await isOpen(page, 'commands')) await page.keyboard.press('Escape');
      await focusOn(page, 'opener', 'Escape closes it, and the focus goes back');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Type a command', 'it opens again');
      same([await page.getByRole('combobox').inputValue(), await page.getByRole('option').count()], ['', 3], 'from the start');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await focusOn(page, 'opener', 'Enter chooses and closes');
      same(await events(page), ['open', 'closed', 'open', 'list', 'closed'], 'what it says');
    },
  },
  {
    name: 'stepper · keyboard',
    body: `<ol class="mn-stepper" id="steps">${['Address', 'Payment', 'Summary'].map((name, i) => `<li class="mn-step" ${i === 1 ? 'aria-current="step"' : ''}><button type="button" class="mn-step-button"><span class="mn-step-dot">${i + 1}</span>${name}</button></li>`).join('')}</ol>`,
    async run(page) {
      await still(page);
      const look = () => page.locator('.mn-step-dot').evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
      const [done, now, later] = await look();
      same(new Set([done, now, later]).size, 3, 'done, now and later look different');
      await page.locator('.mn-step-button').nth(1).focus();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      same([await focused(page), await page.locator('.mn-step-button').evaluateAll((els) => els.map((el) => [el.getAttribute('aria-current'), el.getAttribute('aria-description')]))], ['3Summary', [[null, 'Completed'], [null, 'Completed'], ['step', null]]], 'the one pressed is the current one');
      same(await look(), [done, done, now], 'and looks like it');
      await page.evaluate(() => document.querySelector('.mn-step')!.setAttribute('data-mn-error', ''));
      same(await page.locator('.mn-step-button').first().getAttribute('aria-description'), 'Has an error', 'one that the page marks as wrong says so');
    },
  },
  {
    name: 'FAB menu · keyboard',
    body: `
      <div style="position: fixed; inset: auto 24px 24px auto"><button type="button" class="mn-fab" id="add" data-mn-fab-menu="new" aria-label="Create">+</button></div>
      <button type="button" id="after">After</button>
      <div class="mn-fab-menu" id="new"><button type="button" class="mn-fab-menu-item" id="photo">Photo</button><button type="button" class="mn-fab-menu-item" id="note">Note</button></div>`,
    async run(page) {
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      await page.focus('#add');
      same([await press('Enter'), await page.locator('#add').getAttribute('aria-expanded')], ['add', 'true'], 'it opens, and the focus stays on the button');
      same(await page.getByRole('menu', { name: 'Create' }).count(), 1, 'the menu is called as the button');
      same([await press('ArrowUp'), await press('ArrowUp'), await press('ArrowUp'), await press('n')], ['note', 'photo', 'note', 'note'], 'the arrows and the letters');
      same([await press('Escape'), await page.locator('#add').getAttribute('aria-expanded')], ['add', 'false'], 'Escape');
      await press('ArrowDown');
      same(await focused(page), 'photo', 'the arrows open it too');
      await page.focus('#after');
      same(await page.locator('#add').getAttribute('aria-expanded'), 'false', 'leaving it closes it');
    },
  },
];
