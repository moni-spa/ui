/** What makes room, opens on a side or slides away: bottom sheet, panes, drawer, rows and filters. */
import type { Page } from 'playwright';
import { box, focused, focusOn, same, settled, still, type Check } from './check.ts';

/** Writes down the events of an element, with what each one says. */
const hear = (page: Page, selector: string, types: string[]) =>
  page.evaluate(
    ([selector, types]) => {
      const log: unknown[] = ((window as any).log = []);
      for (const type of types) {
        document.querySelector(selector)!.addEventListener(type, (e) => {
          const { button, ...detail } = ((e as CustomEvent).detail || {}) as Record<string, unknown>;
          log.push([type, ...Object.values(detail)].join(' '));
        });
      }
    },
    [selector, types] as const,
  );
const heard = (page: Page) => page.evaluate(() => (window as any).log.splice(0) as string[]);

const drag = async (page: Page, from: [number, number], to: [number, number]) => {
  await page.mouse.move(...from);
  await page.mouse.down();
  for (let i = 1; i <= 5; i += 1) await page.mouse.move(from[0] + ((to[0] - from[0]) * i) / 5, from[1] + ((to[1] - from[1]) * i) / 5);
  // At rest when it is let go
  await page.waitForTimeout(130);
  await page.mouse.up();
};

export const LAYOUT_CHECKS: Check[] = [
  {
    name: 'bottom sheet · heights',
    body: `
      <button type="button" class="mn-button" id="open" commandfor="sheet" command="show-modal">Open</button>
      <dialog class="mn-sheet" id="sheet" data-mn-edge="bottom" data-mn-detents="half full" aria-label="Filters">
        <div class="mn-sheet-content"><button type="button" class="mn-button" id="inside">Apply</button></div>
      </dialog>`,
    async run(page) {
      await still(page);
      await page.setViewportSize({ width: 600, height: 872 });
      await hear(page, '#sheet', ['detentchange', 'cancel', 'close']);
      const top = async () => (await box(page, '#sheet')).top;
      await page.focus('#open');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Change sheet height', 'the focus lands on the handle');
      same([await top(), await heard(page)], [472, ['detentchange 0 half']], 'it opens at the first height');
      await page.keyboard.press('Enter');
      same(await top(), 72, 'Enter goes to the next one');
      await page.keyboard.press('Space');
      same(await top(), 472, 'and from the last one to the first');
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowUp');
      same([await top(), await heard(page)], [72, ['detentchange 1 full', 'detentchange 0 half', 'detentchange 1 full']], 'the arrows stop at the ends');
      await page.keyboard.press('Home');
      await page.setViewportSize({ width: 600, height: 672 });
      await settled(page);
      same(await top(), 372, 'it keeps its height when the window changes');

      await drag(page, [300, 392], [300, 120]);
      same(await top(), 72, 'dragged up');
      await page.evaluate(() => document.getElementById('sheet')!.addEventListener('cancel', (e) => e.preventDefault(), { once: true }));
      await heard(page);
      await drag(page, [300, 92], [300, 640]);
      same([await top(), await heard(page)], [72, ['cancel']], 'dragged away, the page can keep it');
      await drag(page, [300, 92], [300, 640]);
      same([await page.locator('#sheet').evaluate((el) => (el as HTMLDialogElement).open), await heard(page)], [false, ['cancel', 'close']], 'or let it go');
      await focusOn(page, 'open', 'and the focus goes back');
    },
  },
  {
    name: 'app bar · shrinks and leaves with the box that scrolls',
    body: `
      <div id="show" style="block-size: 300px; overflow-y: auto">
        <header class="mn-app-bar" id="tall" data-mn-variant="large" data-mn-scroll-behavior="compress">
          <div class="mn-app-bar-top-row"><button type="button" class="mn-button mn-icon-button" aria-label="Back">x</button><span class="mn-app-bar-title" aria-hidden="true" id="small">Coast</span></div>
          <div class="mn-app-bar-bottom-row" id="row"><h1 class="mn-app-bar-title">Coast</h1></div>
        </header>
        <div style="block-size: 1600px"></div>
      </div>
      <header class="mn-app-bar" id="flat" data-mn-scroll-behavior="hide" data-mn-scroll-target="list"><button type="button" id="menu">Menu</button></header>
      <div id="list" style="block-size: 200px; overflow-y: auto"><div style="block-size: 1600px"></div></div>
      <nav class="mn-nav-bar" id="places" data-mn-scroll-behavior="hide" data-mn-scroll-target="list" aria-label="Main"><button type="button" class="mn-nav-item" id="home">Home</button></nav>`,
    async run(page) {
      await still(page);
      const look = () =>
        page.evaluate(() => {
          const css = (id: string) => getComputedStyle(document.getElementById(id)!);
          return [css('small').opacity, css('row').visibility, css('small').fontSize, css('tall').blockSize];
        });
      const scroll = async (id: string, top: number) => {
        await page.locator(`#${id}`).evaluate((el, y) => (el.scrollTop = y), top);
        await settled(page);
      };
      const color = () => page.locator('#tall').evaluate((el) => getComputedStyle(el).backgroundColor);
      const before = await color();
      same((await look()).slice(0, 3), ['0', 'visible', '22px'], 'a single title at first');
      await scroll('show', 200);
      same([await look(), (await color()) === before], [['1', 'hidden', '22px', '64px'], false], 'further down, the small one, with its color');
      await scroll('show', 0);
      same((await look()).slice(0, 2), ['0', 'visible'], 'and back');

      const places = async () => {
        const list = await box(page, '#list');
        return [(await box(page, '#flat')).bottom - list.top, (await box(page, '#places')).top - list.bottom];
      };
      same(await places(), [0, 0], 'they are there, the one above and the one below');
      await scroll('list', 200);
      same(await places(), [-64, 64], 'they leave with the list they are given');
      await page.focus('#menu');
      same(await places(), [0, 64], 'the one above comes back with the focus');
      await page.focus('#home');
      same(await places(), [-64, 0], 'and so does the one below');
      await scroll('list', 100);
      same(await places(), [0, 0], 'both, on scrolling up');
    },
  },
  {
    name: 'app bar · the title in the middle, and a search bar in its place',
    body: `<div id="all" style="inline-size: 412px">${(() => {
      const button = '<button type="button" class="mn-button mn-icon-button" aria-label="x">x</button>';
      const photo = '<span class="mn-avatar" data-mn-size="s">A</span>';
      const title = (text = 'Coast') => `<h1 class="mn-app-bar-title">${text}</h1>`;
      const both = `<div class="mn-app-bar-titles">${title()}<p class="mn-app-bar-subtitle">12 episodes</p></div>`;
      const long = title('A title that is much longer than the room there is for it');
      const bar = (inside: string, attributes = 'data-mn-centered') => `<header class="mn-app-bar" ${attributes}>${inside}</header>`;
      const tall = (end: string) => bar(`<div class="mn-app-bar-top-row">${button}${title()}${end}</div>`, 'data-mn-variant="medium" data-mn-centered');
      return [
        ...[button + title() + button, title() + button, button + both, button + both + button + button, button + title() + button + button + photo, button + both + '<button type="button" class="mn-button">Save</button>'].map((inside) => bar(inside)),
        ...[button, button + button].map((end) => tall(end)),
        ...[button + long + button, button + long + button + button].map((inside) => bar(inside)),
        bar(`${button}<label class="mn-search-bar"><input type="search" placeholder="Search" aria-label="Search" /></label>${photo}`, ''),
        bar(`${button}<button type="button" class="mn-search-bar">Search</button>${button}${photo}`, ''),
      ].join('');
    })()}</div>`,
    async run(page) {
      const bars = await page.evaluate(() =>
        [...document.querySelectorAll('.mn-app-bar')].map((bar) => {
          const frame = bar.getBoundingClientRect();
          const row = bar.querySelector('.mn-app-bar-top-row') ?? bar;
          const middle = (el: Element) => {
            const { left, right } = el.getBoundingClientRect();
            return (left + right) / 2 - frame.left;
          };
          const text = document.createRange();
          const title = row.querySelector('.mn-app-bar-title');
          if (title) text.selectNodeContents(title);
          const words = text.getBoundingClientRect();
          return {
            title: title ? Math.round((words.left + words.right) / 2 - frame.left) : 0,
            sides: [...row.children].filter((el) => el.matches('.mn-icon-button, .mn-avatar')).map((el) => Math.round(middle(el))),
            height: Math.round(frame.height),
            search: [...row.querySelectorAll('.mn-search-bar')].map((el) => [Math.round(el.getBoundingClientRect().left - frame.left), Math.round(frame.right - el.getBoundingClientRect().right)]).flat(),
          };
        }),
      );
      for (const [i, { title }] of bars.slice(0, 8).entries()) same(Math.abs(title - 206) <= 1, true, `title ${i + 1}, in the middle: ${title}`);
      same(bars[3]!.sides, [28, 336, 384], 'the buttons, at 28px from the edge and 48px apart');
      same(bars[4]!.sides, [28, 288, 336, 384], 'and an avatar takes the room of one');
      same(bars.slice(8, 10).map((bar) => bar.sides), [[28, 384], [28, 336, 384]], 'a long title pushes no button');
      same(bars.slice(10).map((bar) => [bar.height, bar.sides, bar.search]), [[64, [28, 384], [60, 60]], [64, [28, 336, 384], [60, 108]]], 'a search bar between them');
    },
  },
  {
    name: 'toolbar · leaves on scrolling down, and its actions can be reached',
    body: `
      <button type="button" id="before">Before</button>
      <div id="mail" style="block-size: 300px; inline-size: 320px; overflow-y: auto; position: relative">
        <div style="block-size: 1600px"></div>
        <div class="mn-toolbar" id="bar" data-mn-scroll-exit aria-label="Mail" style="position: sticky; inset-block-end: 16px">
          <button type="button" class="mn-button mn-icon-button" id="reply" aria-label="Reply">R</button>
          <button type="button" class="mn-button mn-icon-button" id="delete" aria-label="Delete">D</button>
        </div>
        <div style="block-size: 100px"></div>
      </div>
      <div class="mn-toolbar" id="own" aria-label="Photos"><button type="button" class="mn-button" id="share">Share</button></div>`,
    async run(page) {
      const scroll = (top: number) => page.locator('#mail').evaluate((el, y) => (el.scrollTop = y), top);
      const away = () => page.locator('#bar').evaluate((el) => parseFloat(getComputedStyle(el).translate.split(' ')[1] ?? '0'));
      const until = async (isAway: boolean, what: string) => {
        for (let i = 0; i < 40 && (isAway ? (await away()) < 80 : (await away()) !== 0); i++) await page.waitForTimeout(50);
        same((await away()) >= 80, isAway, what);
      };
      await until(false, 'it is there');
      await scroll(300);
      await until(true, 'down, it leaves');
      await scroll(250);
      await until(false, 'up, it comes back');
      await scroll(600);
      await until(true, 'down again');
      await page.focus('#before');
      await page.keyboard.press('Tab');
      if ((await focused(page)) !== 'reply') await page.keyboard.press('Tab'); // The box that scrolls is a stop too
      same(await focused(page), 'reply', 'the Tab key gets to it');
      await until(false, 'and brings it back');
      await scroll(900);
      await page.waitForTimeout(400);
      same(await away(), 0, 'it stays while the keyboard is in it');

      const isThere = () => page.getByRole('button', { name: 'Share' }).count();
      same(await isThere(), 1, 'one that the page hides');
      await page.locator('#own').evaluate((el) => el.setAttribute('data-mn-hidden', ''));
      await page.waitForTimeout(500);
      same(await isThere(), 0, 'is out of reach');
    },
  },
  {
    name: 'rail · opens with its button, and its floating button with it',
    body: `
      <nav class="mn-nav-rail" id="rail" aria-label="Main">
        <button type="button" class="mn-button mn-icon-button" id="menu" commandfor="rail" command="--toggle" aria-label="Menu">
          <svg viewBox="0 0 24 24" id="shut" data-mn-when="off"><path d="M3 6h18v2H3z"/></svg><svg viewBox="0 0 24 24" id="open" data-mn-when="on"><path d="M3 6h9v2H3z"/></svg>
        </button>
        <button type="button" class="mn-fab" id="fab"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg><span>Compose</span></button>
        <a class="mn-nav-item" id="here" href="#home" aria-current="page"><span class="mn-nav-item-pill">
          <svg viewBox="0 0 24 24" id="line" data-mn-when="off"><path d="M3 6h18"/></svg><svg viewBox="0 0 24 24" id="full" data-mn-when="on"><path d="M3 6h18v9z"/></svg></span><span>Home</span></a>
      </nav>`,
    async run(page) {
      await still(page);
      const seen = () =>
        page.evaluate(() => {
          const rail = document.getElementById('rail')!.getBoundingClientRect();
          const fab = document.getElementById('fab')!.getBoundingClientRect();
          const shown = (id: string) => getComputedStyle(document.getElementById(id)!).display !== 'none';
          return {
            rail: Math.round(rail.width),
            fab: [Math.round(fab.left - rail.left + 28), fab.width > 60],
            icons: ['shut', 'open', 'line', 'full'].filter(shown).join(' '),
            says: document.getElementById('menu')!.getAttribute('aria-expanded'),
            flat: getComputedStyle(document.getElementById('fab')!).boxShadow === getComputedStyle(document.getElementById('here')!).boxShadow,
          };
        });
      same(await seen(), { rail: 96, fab: [48, false], icons: 'shut full', says: 'false', flat: true }, 'closed, with only the icons');
      await page.locator('#menu').click();
      await page.waitForTimeout(150);
      const wide = await seen();
      same([wide.rail, wide.fab, wide.icons, wide.says], [256, [48, true], 'open full', 'true'], 'open, with the labels at the side');
      await page.locator('#menu').press('Enter');
      await page.waitForTimeout(150);
      same((await seen()).rail, 96, 'closed again from the keyboard');
    },
  },
  {
    name: 'app shell · each piece in its place',
    body: `
      <div class="mn-shell" id="app">
        <nav class="mn-nav-rail" id="rail" aria-label="Main"><a class="mn-nav-item" href="#home">Home</a></nav>
        <p data-mn-slot="top" id="note" style="margin: 0">Update ready</p>
        <header class="mn-app-bar" id="head"><h1 class="mn-app-bar-title">Notes</h1></header>
        <main id="text">Trip to Lisbon</main>
        <aside id="about">About this note</aside>
        <footer id="foot">Saved</footer>
        <nav class="mn-nav-bar" id="bar" aria-label="Main"><a class="mn-nav-item" href="#home">Home</a></nav>
      </div>`,
    async run(page) {
      await still(page);
      const places = async (width: number) => {
        await page.setViewportSize({ width, height: 700 });
        await settled(page);
        const at: Record<string, { left: number; right: number; top: number; bottom: number }> = {};
        for (const id of ['app', 'rail', 'note', 'head', 'text', 'about', 'foot', 'bar']) at[id] = await box(page, `#${id}`);
        return at;
      };
      for (const width of [1000, 700]) {
        const at = await places(width);
        same([at.rail!.left, at.rail!.right, at.about!.right], [at.app!.left, at.text!.left, at.app!.right], `${width}: the rail at one side and the rest at the other`);
        same([at.note!.top, at.head!.top, at.text!.top, at.foot!.top], [at.app!.top, at.note!.bottom, at.head!.bottom, at.text!.bottom], `${width}: and the content in between, from top to bottom`);
        same(await page.locator('#bar').isVisible(), false, `${width}: without the bottom bar`);
      }
      const at = await places(400);
      const { left, right } = at.app!;
      same([at.text!.left, at.text!.right, at.about!.left, at.about!.right], [left, right, left, right], 'on a phone, one column');
      same([at.about!.top, at.foot!.top, at.bar!.bottom], [at.text!.bottom, at.about!.bottom, 700], 'what was at the side goes under the content, and the bar at the bottom');
      same(await page.locator('#rail').isVisible(), false, 'without the rail');
    },
  },
  {
    name: 'split pane · keyboard and mouse',
    body: `
      <div class="mn-split-pane" id="mail" data-mn-value="40" data-mn-detents="40 60" data-mn-max="100" style="inline-size: 800px; block-size: 300px">
        <div id="list"><button type="button">Inbox</button></div>
        <div class="mn-drag-handle"></div>
        <div id="text"><button type="button" id="reply">Reply</button></div>
      </div>`,
    async run(page) {
      await still(page);
      await page.setViewportSize({ width: 1000, height: 700 });
      const handle = page.getByRole('separator', { name: 'Resize panes' });
      const value = () => handle.getAttribute('aria-valuenow');
      await hear(page, '#mail', ['sizechange']);
      same([await handle.count(), await value()], [1, '40'], 'its name and its place');
      await handle.focus();
      const before = (await box(page, '#text')).left;
      await page.keyboard.press('ArrowRight');
      same([await value(), (await box(page, '#text')).left > before + 30], ['45', true], 'the arrows move it');
      await page.keyboard.press('Enter');
      same(await value(), '60', 'Enter goes to the next place');
      await page.keyboard.press('End');
      same([await value(), await page.locator('#text').evaluate((el) => (el as HTMLElement).inert)], ['100', true], 'End hides the other one, also for the keyboard');
      same([(await box(page, '#mail > .mn-drag-handle')).right, await page.locator('#reply').isVisible()], [(await box(page, '#mail')).right, false], 'and puts it away');
      await page.keyboard.press('Enter');
      same([await value(), await heard(page)], ['40', [45, 60, 100, 40].map((value) => `sizechange ${value} false`)], 'and it says so');

      const { left, right, top, bottom } = await box(page, '#mail > .mn-drag-handle');
      const [x, y] = [(left + right) / 2, (top + bottom) / 2];
      await drag(page, [x, y], [x + 140, y]);
      const log = await heard(page);
      same([await value(), log.at(-1), log.slice(0, -1).every((line) => line.endsWith('true'))], ['60', 'sizechange 60 false', true], 'let go near a place, it stops there');

      await page.locator('#mail').evaluate((el) => (el.style.inlineSize = '320px'));
      await settled(page);
      const [over, under] = [await box(page, '#list'), await box(page, '#text')];
      same([under.top - over.bottom, under.left === over.left], [24, true], 'where they do not fit, one goes over the other');
      const { bottom: before2 } = over;
      await handle.focus();
      await page.keyboard.press('ArrowUp');
      same((await box(page, '#list')).bottom < before2, true, 'and up and down move it');
    },
  },
  {
    name: 'accordion · one open at a time',
    body: `
      <details class="mn-accordion" name="help" id="when" open><summary>When?</summary><div class="mn-accordion-body">Tomorrow. <button type="button" id="inside">Track</button></div></details>
      <details class="mn-accordion" name="help" id="price"><summary>How much?</summary><div class="mn-accordion-body">Free.</div></details>
      <details class="mn-accordion" aria-disabled="true" id="invoice"><summary>Invoice</summary><div class="mn-accordion-body">Soon.</div></details>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await still(page);
      const open = () => page.evaluate(() => [...document.querySelectorAll('details[open]')].map(({ id }) => id).join());
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return open();
      };
      same(await page.locator('summary').evaluateAll((titles) => titles.every((title) => title.getBoundingClientRect().height >= 48)), true, 'titles of 48 px or more');
      await page.focus('#when summary');
      await page.keyboard.press('Tab');
      same(await focused(page), 'inside', 'Tab goes into the open one');
      await page.click('#price summary');
      same(await open(), 'price', 'opening one closes the other');
      await page.focus('#when summary');
      same([await press('Enter'), await press('Space')], ['when', ''], 'Enter and Space open it and close it');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      same(await page.evaluate(() => document.activeElement?.parentElement?.id), 'invoice', 'what is inside a closed one is skipped, and one that is off can be reached');
      same([await press('Enter'), await press('Space')], ['', ''], 'one that is off does not open with the keyboard');
      const { left, top } = await box(page, '#invoice');
      await page.mouse.click(left + 40, top + 24);
      same(await open(), '', 'nor with a click');
      await page.focus('#invoice summary');
      await page.keyboard.press('Tab');
      same(await focused(page), 'after', 'and Tab goes on');
    },
  },
  {
    name: 'swipe rows · keyboard and mouse',
    body: `
      <div id="rows">
        ${['one', 'two']
          .map(
            (id) => `<div class="mn-swipe-reveal" id="${id}">
              <div class="mn-swipe-actions" data-mn-side="leading"><button type="button" class="mn-swipe-action" data-mn-action="archive" data-mn-dismiss>Archive</button></div>
              <div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action" data-mn-action="flag">Flag</button><button type="button" class="mn-swipe-action" data-mn-action="delete" data-mn-destructive>Delete</button></div>
              <div class="mn-swipe-content"><a class="mn-list-item" id="${id}-link" href="#${id}"><span class="mn-list-item-body">Message ${id}</span></a></div>
            </div>`,
          )
          .join('')}
      </div>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await still(page);
      await hear(page, '#rows', ['reveal', 'action']);
      const press = async (key: string) => {
        await page.keyboard.press(key);
        return focused(page);
      };
      same(await page.getByRole('button', { name: 'Delete' }).count(), 2, 'a screen reader finds the actions that are hidden');
      await page.focus('#one-link');
      if (page.context().browser()?.browserType().name() !== 'webkit') same([await press('Tab'), await press('Shift+Tab')], ['two-link', 'one-link'], 'Tab skips them');
      same([await press('ArrowLeft'), await press('ArrowLeft') === 'Flag', await press('Escape')], ['Flag', false, 'one-link'], 'the arrow opens them, and Escape closes them');
      same(await heard(page), ['reveal trailing', 'reveal '], 'it says so');
      same([await press('ArrowLeft'), await press('ArrowRight'), await press('ArrowLeft'), await press('ArrowLeft'), await press('ArrowRight')], ['Flag', 'Delete', 'Flag', 'one-link', 'Archive'], 'the arrows go through both sides');
      same(await press('Enter'), 'two-link', 'Enter does it, and the focus goes on in the next row');
      same([(await heard(page)).at(-1), await page.locator('#one').getAttribute('data-mn-dismissed')], ['action archive leading', ''], 'the row goes away');

      const { left, right, top, bottom } = await box(page, '#two');
      const y = (top + bottom) / 2;
      await drag(page, [right - 40, y], [right - 240, y]);
      same([await heard(page), await page.evaluate(() => location.hash)], [['reveal trailing'], ''], 'a link can be dragged, and is not followed');
      await page.getByRole('button', { name: 'Flag' }).last().click();
      same(await heard(page), ['action flag trailing', 'reveal '], 'pressing one closes the row');
      await drag(page, [left + 60, y], [left + 70, y + 2]);
      same(await heard(page), [], 'a short drag does nothing');
    },
  },
  {
    name: 'swipe rows · one that leaves',
    body: `<div id="rows">${['one', 'two', 'three']
      .map(
        (id) => `<div class="mn-swipe-reveal" id="${id}" data-mn-dismissible="trailing">
          <div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action" data-mn-destructive>Delete</button></div>
          <div class="mn-swipe-content"><button type="button" class="mn-list-item" id="${id}-open">Message ${id}</button></div>
        </div>`,
      )
      .join('')}</div>`,
    options: {
      script: `
import { enhanceAll } from '@moni-labs/ui';
enhanceAll();
document.getElementById('rows').addEventListener('dismiss', ({ target, detail }) => {
  if (target.id === 'three') return;
  detail.finished.then(() => target.remove());
});
document.getElementById('three').addEventListener('dismiss', (e) => e.preventDefault());`,
    },
    async run(page) {
      const gone = await page.evaluate(async () => {
        const row = document.getElementById('one')!;
        const content = row.querySelector('.mn-swipe-content')!;
        const full = row.offsetHeight;
        document.getElementById('one-open')!.focus();
        row.querySelector<HTMLElement>('.mn-swipe-action')!.click();
        const seen: Array<[number, number]> = [];
        const until = performance.now() + 3000;
        while (row.isConnected && performance.now() < until) {
          seen.push([row.offsetHeight, content.getBoundingClientRect().right]);
          await new Promise(requestAnimationFrame);
        }
        const heights = seen.map(([height]) => height);
        // How much of its height it still had once its content was out of the way
        const out = seen.find(([, right]) => right < innerWidth * 0.4);
        return {
          isSmooth: heights.some((height) => height > 0 && height < full) && heights.every((height, i) => !i || height <= heights[i - 1]!),
          slidesFirst: Boolean(out && out[0] > full * 0.5),
          isGone: !row.isConnected,
          focus: document.activeElement!.id,
          top: Math.round(document.getElementById('two')!.getBoundingClientRect().top - document.getElementById('rows')!.getBoundingClientRect().top),
        };
      });
      same(gone, { isSmooth: true, slidesFirst: true, isGone: true, focus: 'two-open', top: 0 }, 'it slides away, its place closes, and then the page takes it out');

      const { right, top, bottom } = await box(page, '#two');
      await drag(page, [right - 20, (top + bottom) / 2], [right - (right * 3) / 4, (top + bottom) / 2]);
      await page.locator('#two').waitFor({ state: 'detached', timeout: 3000 });
      const last = await box(page, '#three');
      await drag(page, [last.right - 20, (last.top + last.bottom) / 2], [last.right / 4, (last.top + last.bottom) / 2]);
      await page.waitForTimeout(500);
      same([(await box(page, '#three-open')).left, await page.locator('#three').isVisible()], [last.left, true], 'one that the page keeps comes back');
    },
  },
  {
    name: 'swipe rows · corners in a separate list',
    body: `
      <ul class="mn-list" data-mn-variant="segmented" id="links">${['a', 'b', 'c'].map((id) => `<li><a class="mn-list-item" href="#${id}">Row ${id}</a></li>`).join('')}</ul>
      <div class="mn-list" data-mn-variant="segmented" id="rows">${['d', 'e', 'f']
        .map(
          (id) => `<div class="mn-swipe-reveal" id="${id}" data-mn-dismissible="trailing">
            <div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action" data-mn-destructive>Delete</button></div>
            <div class="mn-swipe-content"><button type="button" class="mn-list-item">Message ${id}</button></div>
          </div>`,
        )
        .join('')}</div>`,
    async run(page) {
      await still(page);
      const corners = (selector: string) =>
        page.locator(selector).evaluateAll((rows) =>
          rows.map((row) => {
            const { borderStartStartRadius, borderEndEndRadius } = getComputedStyle(row);
            return `${parseInt(borderStartStartRadius)}/${parseInt(borderEndEndRadius)}`;
          }),
        );
      await page.mouse.move(600, 600);
      same(await corners('#links a'), ['16/4', '4/4', '4/16'], 'links inside a <li> are cards of the same list');
      same(await corners('#rows > :not([data-mn-dismissed])'), ['16/4', '4/4', '4/16'], 'and so are the rows that slide');
      const height = async () => (await box(page, '#rows')).bottom - (await box(page, '#rows')).top;
      const full = await height();
      await page.locator('#d .mn-swipe-action').evaluate((action: HTMLElement) => action.click());
      await settled(page);
      same(await corners('#rows > :not([data-mn-dismissed])'), ['16/4', '4/16'], 'when the first one leaves, the next one takes its corners');
      same(await height(), ((full - 4) / 3) * 2 + 2, 'and it leaves no gap');
    },
  },
  {
    name: 'drawer · beside the content and over it',
    body: `
      <div class="mn-drawer-container" id="app" style="block-size: 400px">
        <nav class="mn-nav-drawer" aria-label="Mail"><a class="mn-nav-drawer-item" href="#inbox" id="inbox">Inbox</a><a class="mn-nav-drawer-item" href="#sent" id="sent" aria-current="page">Sent</a></nav>
        <div style="padding: 24px"><button type="button" class="mn-button" id="menu" commandfor="app" command="--toggle">Menu</button></div>
      </div>`,
    async run(page) {
      await still(page);
      await page.setViewportSize({ width: 1100, height: 700 });
      await hear(page, '#app', ['openchange']);
      const state = () => page.evaluate(() => [document.getElementById('app')!.dataset.mnMode, document.getElementById('app')!.hasAttribute('data-mn-open'), document.getElementById('menu')!.getAttribute('aria-expanded')]);
      same(await state(), ['side', true, 'true'], 'with room, it is open beside the content');
      await page.setViewportSize({ width: 600, height: 700 });
      await settled(page);
      same([await state(), await heard(page)], [['over', false, 'false'], ['openchange false']], 'without it, it does not cover the content on its own');
      await page.focus('#menu');
      await page.keyboard.press('Enter');
      await focusOn(page, 'sent', 'it opens with the focus on the current page');
      await page.mouse.click(560, 300);
      same([await state(), await focused(page)], [['over', false, 'false'], 'menu'], 'a press outside closes it, and the focus goes back');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Escape');
      same([await state(), await focused(page)], [['over', false, 'false'], 'menu'], 'and so does Escape');
      await page.setViewportSize({ width: 1100, height: 700 });
      await settled(page);
      same([await state(), await focused(page)], [['side', true, 'true'], 'menu'], 'with room again, it is back, and the focus stays');
    },
  },
  {
    name: 'drawer · at the end, in both directions',
    body: ['ltr', 'rtl']
      .map(
        (dir) => `
      <div class="mn-drawer-container" id="${dir}" dir="${dir}" style="block-size: 330px; inline-size: 800px">
        <nav class="mn-nav-drawer" id="${dir}-nav" data-mn-edge="end" aria-label="More" style="inline-size: 300px"><a class="mn-nav-drawer-item" href="#">One</a></nav>
        <div id="${dir}-text">Text</div>
      </div>`,
      )
      .join(''),
    async run(page) {
      await still(page);
      await page.setViewportSize({ width: 1000, height: 800 });
      for (const dir of ['ltr', 'rtl']) {
        const places = async () => {
          const [app, nav, text] = [await box(page, `#${dir}`), await box(page, `#${dir}-nav`), await box(page, `#${dir}-text`)];
          const atEnd = dir === 'ltr' ? nav.right === app.right : nav.left === app.left;
          return [atEnd, nav.right - nav.left, text.right - text.left, text.top === app.top];
        };
        await page.locator(`#${dir}`).evaluate((el) => (window as any).moni.enhanceDrawerContainer(el));
        const press = () => page.locator(`#${dir}`).evaluate((el) => el.dispatchEvent(new CustomEvent('command', { detail: { command: '--open' } })));
        await press();
        same(await places(), [true, 300, 800, true], `${dir}: over the content, which keeps its room`);
        await page.locator(`#${dir}`).evaluate((el) => (el.style.inlineSize = '900px'));
        await settled(page);
        await press();
        same(await places(), [true, 300, 600, true], `${dir}: beside it`);
      }
    },
  },
  {
    name: 'slide group · with tabs inside',
    body: `
      <div class="mn-slide-group" id="places" style="inline-size: 420px"><div class="mn-slide-group-track">
        <div class="mn-tabs" data-mn-scrollable aria-label="Places">
          ${['Lisbon', 'Porto', 'Braga', 'Evora', 'Faro', 'Sintra', 'Coimbra', 'Aveiro'].map((name, i) => `<button type="button" class="mn-tab" aria-selected="${!i}">${name}</button>`).join('')}
        </div>
      </div></div>`,
    async run(page) {
      const at = () => page.locator('.mn-slide-group-track').evaluate((el) => Math.round(el.scrollLeft));
      const next = page.getByRole('button', { name: 'Next' });
      same([await at(), await next.isVisible()], [0, true], 'the arrows know that there is more');
      await next.click();
      await page.waitForTimeout(500);
      same((await at()) > 100, true, 'and slide the tabs');
      await page.getByRole('tab', { name: 'Lisbon' }).focus();
      await page.keyboard.press('End');
      await page.waitForTimeout(1000);
      const [tab, track] = [await box(page, '.mn-tab:last-child'), await box(page, '.mn-slide-group-track')];
      same([await focused(page), tab.right <= track.right, await next.getAttribute('aria-disabled')], ['Aveiro', true, 'true'], 'the one that is opened comes into view');
    },
  },
  {
    name: 'slide group · the arrows keep the focus',
    body: `
      <div class="mn-slide-group" id="filters" style="inline-size: 360px"><div class="mn-slide-group-track">
        ${Array.from({ length: 12 }, (_, i) => `<button type="button" class="mn-chip" id="c${i}">Filter ${i}</button>`).join('')}
      </div></div>`,
    async run(page) {
      const [back, next] = [page.getByRole('button', { name: 'Previous' }), page.getByRole('button', { name: 'Next' })];
      const off = async () => [await back.getAttribute('aria-disabled'), await next.getAttribute('aria-disabled')];
      same(await off(), ['true', null], 'at the start');
      await next.focus();
      for (let i = 0; i < 12 && !(await next.getAttribute('aria-disabled')); i += 1) {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(450);
      }
      same([await off(), await focused(page)], [[null, 'true'], 'Next'], 'at the end, the arrow is off and keeps the focus');
      await page.evaluate(() => (document.documentElement.dir = 'rtl'));
      await page.reload();
      await page.evaluate(() => (document.documentElement.dir = 'rtl'));
      await next.click();
      await page.waitForTimeout(600);
      same((await page.locator('.mn-slide-group-track').evaluate((el) => el.scrollLeft)) < 0, true, 'from right to left');
    },
  },
  {
    name: 'panel · it leaves little by little when it is hidden, and comes back the same way',
    body: '<div class="mn-panel" id="panel" data-mn-transition="slide-up">Results</div>',
    async run(page) {
      // Firefox shows how it comes in, but takes away at once what is hidden
      const stays = page.context().browser()!.browserType().name() !== 'firefox';
      /** What is seen as soon as `hidden` changes, and when nothing moves any more. */
      const turn = (hidden: boolean) =>
        page.locator('#panel').evaluate(async (el, hidden) => {
          const look = () => {
            const { display, opacity } = getComputedStyle(el);
            return [display, Number(opacity)] as const;
          };
          (el as HTMLElement).hidden = hidden;
          const [[display, opacity], moves] = [look(), el.getAnimations().length > 1];
          await Promise.allSettled(el.getAnimations().map((move) => move.finished));
          // By the time it is read, it may already have moved a little: it only has to be nearer to where it starts
          return [[display, Math.round(opacity)], moves, look()];
        }, hidden);
      same(await turn(true), [stays ? ['block', 1] : ['none', 0], stays, ['none', 0]], 'it is still there when it starts to leave');
      same(await turn(false), [['block', 0], true, ['block', 1]], 'and it comes in from nothing');
      await page.emulateMedia({ reducedMotion: 'reduce' });
      same((await turn(true))[2], ['none', 0], 'with less movement');
    },
  },
  {
    name: 'scrim · the text stays inside its veil, on the edge that is asked for',
    body: `
      <link rel="stylesheet" href="/packages/core/dist/styles/components/media.min.css" />
      <style>figure { position: relative; inline-size: 300px; block-size: 200px; margin: 0; background: white } a { color: inherit }</style>
      ${['ltr', 'rtl'].map((dir) => `<div dir="${dir}">${['', 'top', 'start', 'end'].map((edge) => `<figure id="${dir}-${edge || 'bottom'}"><div class="mn-scrim" ${edge && `data-mn-edge="${edge}"`}><p>Atacama</p><a href="#x">Go</a></div></figure>`).join('')}</div>`).join('')}`,
    async run(page) {
      const places = () =>
        page.evaluate(() =>
          Object.fromEntries(
            [...document.querySelectorAll('figure')].map((figure) => {
              const [out, veil, text] = [figure, figure.firstElementChild!, figure.querySelector('p')!].map((el) => el.getBoundingClientRect()) as [DOMRect, DOMRect, DOMRect];
              const sides = [veil.top - out.top, out.right - veil.right, out.bottom - veil.bottom, veil.left - out.left].map(Math.round);
              const holds = text.top >= veil.top && text.bottom <= veil.bottom;
              return [figure.id, [sides.map((space) => (space ? '+' : '0')).join(''), holds]];
            }),
          ),
        );
      same(
        await places(),
        {
          'ltr-bottom': ['+000', true], 'ltr-top': ['00+0', true], 'ltr-start': ['0+00', true], 'ltr-end': ['000+', true],
          'rtl-bottom': ['+000', true], 'rtl-top': ['00+0', true], 'rtl-start': ['000+', true], 'rtl-end': ['0+00', true],
        },
        'top, right, bottom and left: what is left without veil',
      );
      same(
        await page.evaluate(() => {
          const at = (x: number, y: number) => {
            const { left, top } = document.getElementById('ltr-bottom')!.getBoundingClientRect();
            return document.elementFromPoint(left + x, top + y)?.localName;
          };
          const link = document.querySelector('a')!.getBoundingClientRect();
          const { left, top } = document.getElementById('ltr-bottom')!.getBoundingClientRect();
          return [at(250, 190), at(link.left - left + 4, link.top - top + 8)];
        }),
        ['figure', 'a'],
        'the veil lets the picture be pressed, and what is inside can be pressed too',
      );
    },
  },
];
