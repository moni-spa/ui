/** What opens over the page: side sheet, notices and tooltips. */
import type { Page } from 'playwright';
import { box, focused, focusOn, isOpen, same, settled, still, type Check } from './check.ts';

/** The text of the notices on the screen. */
const notices = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('.mn-snackbar:popover-open')].map((el) => el.querySelector('span')!.textContent));
/** Waits until the notices on the screen are these. A busy machine has three times as long. */
const noticesAre = async (page: Page, expected: string[], within: number, what: string) => {
  const until = Date.now() + within * 3;
  while (Date.now() < until && (await notices(page)).join() !== expected.join()) await page.waitForTimeout(20);
  same(await notices(page), expected, what);
};
/** Shows a notice, and writes down why it closes. */
const notify = (page: Page, message: string, options: Record<string, unknown> = {}) =>
  page.evaluate(
    ([message, options]) => {
      const { moni } = window as any;
      const log: string[] = ((window as any).reasons ??= []);
      moni.showSnackbar(message, { ...options, onClose: (reason: string) => log.push(`${message}: ${reason}`) });
    },
    [message, options] as const,
  );
const reasons = (page: Page) => page.evaluate(() => ((window as any).reasons as string[]).splice(0));

export const OVERLAY_CHECKS: Check[] = [
  {
    name: 'side sheet · its handle, with the keyboard and the pointer',
    body: `
      <button type="button" id="open">Details</button>
      <dialog class="mn-sheet" id="sheet" data-mn-edge="end" data-mn-resizable aria-label="Details">
        <div class="mn-sheet-header"><button type="button" class="mn-icon-button" id="close" aria-label="Close">×</button></div>
        <div class="mn-sheet-content">Text</div>
      </dialog>`,
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        const sheet = document.getElementById('sheet') as HTMLDialogElement;
        document.getElementById('open')!.addEventListener('click', () => sheet.showModal());
      });
      await page.click('#open');
      const handle = page.getByRole('separator');
      const says = async () => {
        const width = Math.round((await page.locator('#sheet').boundingBox())!.width);
        same(await handle.getAttribute('aria-valuenow'), String(width), 'the width it says is the one it has');
        return width;
      };
      await handle.focus();
      const start = await says();
      same([await handle.getAttribute('aria-valuemin'), await handle.getAttribute('aria-valuemax')], ['260', '640'], 'how far it goes');
      await page.keyboard.press('ArrowLeft');
      same(await says(), start + 24, 'an arrow away from its edge makes it wider');
      await page.keyboard.press('ArrowRight');
      same(await says(), start, 'and the other one, narrower');
      await page.keyboard.press('End');
      same(await says(), 640, 'End, the widest');
      await page.keyboard.press('Home');
      same(await says(), 260, 'Home, the narrowest');
      await page.keyboard.press('Enter');
      same(await says(), 600, 'Enter opens it wide');

      const { left, top } = await box(page, '.mn-sheet-side-handle');
      await page.mouse.move(left + 4, top + 30);
      await page.mouse.down();
      await page.mouse.move(left + 60, top + 30, { steps: 4 });
      await page.mouse.move(left + 104, top + 30, { steps: 4 });
      const dragged = await says();
      same(dragged < 520 && dragged > 480, true, `follows the pointer (${dragged})`);
      await page.mouse.up();
      same([await says(), await isOpen(page, 'sheet')], [dragged, true], 'and stays where it was left, however quick');
      await settled(page);
      const at = (await box(page, '.mn-sheet-side-handle')).left;
      await page.mouse.move(at + 4, top + 30);
      await page.mouse.down();
      await page.mouse.move(1000, top + 30, { steps: 8 });
      await page.waitForTimeout(150);
      await page.mouse.up();
      same(await isOpen(page, 'sheet'), false, 'taken to its edge, it closes');
      await page.waitForTimeout(400);
      await page.click('#open');
      same(await says(), dragged, 'and opens again with the width it had');
    },
  },
  {
    name: 'snackbar · one with an action waits for the user',
    body: '<button type="button" id="delete">Delete</button><button type="button" id="other">Other</button>',
    async run(page) {
      await page.focus('#delete');
      await notify(page, 'Deleted', { actionLabel: 'Undo' });
      same(await focused(page), 'delete', 'it does not take the focus');
      await page.waitForTimeout(4600);
      same(await notices(page), ['Deleted'], 'it does not leave on its own');
      same(await page.getByRole('button', { name: 'Close' }).count(), 1, 'so it can be closed');
      await page.keyboard.press('Escape');
      same(await notices(page), ['Deleted'], 'Escape is not for it while the focus is elsewhere');
      await page.keyboard.press('Alt+g');
      same(await focused(page), 'Undo', 'Alt+G goes to its action');
      await page.keyboard.press('Tab');
      same(await focused(page), 'Close', 'and Tab, to the next button');
      await page.keyboard.press('Escape');
      same([await focused(page), await reasons(page)], ['delete', ['Deleted: escape']], 'Escape closes it, and the focus is back');
      await notify(page, 'Moved', { actionLabel: 'Undo' });
      await noticesAre(page, ['Moved'], 1000, 'another one');
      await page.getByRole('button', { name: 'Undo' }).click();
      same(await reasons(page), ['Moved: action'], 'its action');
    },
  },
  {
    name: 'snackbar · over a dialog, it can be used',
    body: `
      <button type="button" id="open" onclick="photo.showModal()">Open</button>
      <dialog class="mn-dialog" id="photo"><h2 class="mn-dialog-title">Photo</h2><button type="button" id="star">Star</button></dialog>`,
    async run(page) {
      await page.click('#open');
      await notify(page, 'Starred', { actionLabel: 'Undo' });
      await page.getByRole('button', { name: 'Undo' }).click();
      same(await reasons(page), ['Starred: action'], 'its button works');
      await page.waitForTimeout(300);
      await notify(page, 'Copied', { actionLabel: 'See' });
      await noticesAre(page, ['Copied'], 1000, 'another one');
      await page.focus('#star');
      await page.keyboard.press('Alt+g');
      same(await focused(page), 'See', 'Alt+G goes to it');
      await page.keyboard.press('Escape');
      same(await page.evaluate(() => (document.getElementById('photo') as HTMLDialogElement).open), true, 'Escape closes the notice and not the dialog');
      await page.waitForTimeout(300);
      await notify(page, 'Saved', { actionLabel: 'View' });
      await noticesAre(page, ['Saved'], 1000, 'one more');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
      same(await page.evaluate(() => (document.getElementById('photo') as HTMLDialogElement).open), false, 'the dialog closes');
      same(await notices(page), ['Saved'], 'and the notice stays');
      await page.getByRole('button', { name: 'View' }).click();
      same((await reasons(page)).at(-1), 'Saved: action', 'still working');
    },
  },
  {
    name: 'snackbar · next to the bars and the floating buttons, never over them',
    body: `
      <header class="mn-app-bar" id="top" style="position: fixed; inset: 0 0 auto"><h1 class="mn-app-bar-title">Photos</h1></header>
      <button type="button" class="mn-fab" id="fab" aria-label="New" style="position: fixed; inset: auto 16px 96px auto">+</button>
      <nav class="mn-nav-bar" id="bar" aria-label="Main" style="position: fixed; inset: auto 0 0">
        <a class="mn-nav-item" href="#a" aria-current="page"><span class="mn-nav-label">Photos</span></a>
        <a class="mn-nav-item" href="#b"><span class="mn-nav-label">Albums</span></a>
      </nav>`,
    async run(page) {
      await still(page);
      const gaps = async () => {
        const notice = await box(page, '.mn-snackbar');
        const [top, fab, bar] = [await box(page, '#top'), await box(page, '#fab'), await box(page, '#bar')];
        return { top: notice.top - top.bottom, fab: fab.top - notice.bottom, bar: bar.top - notice.bottom };
      };
      const resize = async (width: number) => {
        await page.setViewportSize({ width, height: 800 });
        await settled(page);
      };
      await resize(390);
      await notify(page, 'Saved', { durationMs: 0 });
      same((await gaps()).fab, 12, 'on a phone, over the floating button');
      await resize(1100);
      same((await gaps()).bar, 12, 'in a wide window the button is not under it, and the bar is');
      await page.evaluate(() => document.getElementById('bar')!.setAttribute('hidden', ''));
      await resize(1101);
      same(800 - (await box(page, '.mn-snackbar')).bottom, 20, 'without a bar, next to the edge');
      await page.evaluate(() => {
        const bar = document.getElementById('bar')!;
        bar.removeAttribute('hidden');
        bar.dispatchEvent(new Event('transitionend', { bubbles: true }));
      });
      same((await gaps()).bar, 12, 'the bar comes back under it');

      // There is no keyboard here: this is what a phone says when it shows it
      await page.evaluate(() => {
        Object.defineProperty(visualViewport!, 'height', { configurable: true, value: 500 });
        visualViewport!.dispatchEvent(new Event('resize'));
      });
      same((await box(page, '.mn-snackbar')).bottom, 480, 'over the keyboard of a phone');
      await page.evaluate(() => {
        delete (visualViewport as unknown as { height?: number }).height;
        visualViewport!.dispatchEvent(new Event('resize'));
      });
      same((await gaps()).bar, 12, 'and back when it goes');

      await page.evaluate(() => (window as any).moni.clearSnackbars());
      await noticesAre(page, [], 1000, 'it leaves');
      await page.waitForTimeout(300);
      await notify(page, 'Copied', { durationMs: 0, position: 'top' });
      same((await gaps()).top, 12, 'at the top, under the bar');
    },
  },
  {
    name: 'snackbar · one after another, never one over another',
    body: '<p>Page</p>',
    async run(page) {
      await page.evaluate(() => {
        // Writes down if there are ever two at once
        const seen = ((window as any).most = [0]);
        const look = () => {
          seen[0] = Math.max(seen[0]!, document.querySelectorAll('.mn-snackbar').length);
          requestAnimationFrame(look);
        };
        look();
      });
      await notify(page, 'Saved', { durationMs: 700 });
      await notify(page, 'Sent', { actionLabel: 'See' });
      await notify(page, 'Copied', { durationMs: 700 });
      same(await notices(page), ['Saved'], 'the first one');
      await noticesAre(page, ['Sent'], 1600, 'then the second one');
      await page.waitForTimeout(2500);
      same(await notices(page), ['Sent'], 'which stays long enough to be read');
      await noticesAre(page, ['Copied'], 3500, 'and gives way, because another one waits');
      await noticesAre(page, [], 1800, 'the last one leaves too');
      same(await reasons(page), ['Saved: timeout', 'Sent: timeout', 'Copied: timeout'], 'why they closed');
      same(await page.evaluate(() => (window as any).most[0]), 1, 'at most at the same time');

      await notify(page, 'Reading', { durationMs: 600 });
      await noticesAre(page, ['Reading'], 1000, 'it shows');
      await page.locator('.mn-snackbar').hover();
      await page.waitForTimeout(900);
      same(await notices(page), ['Reading'], 'under the pointer it stays');
      await page.mouse.move(5, 5);
      await noticesAre(page, [], 1500, 'and it leaves afterwards');
      await notify(page, 'Offline');
      await noticesAre(page, ['Offline'], 1000, 'without an action');
      await page.keyboard.press('Escape');
      await noticesAre(page, [], 500, 'Escape closes it from anywhere');
    },
  },
  {
    name: 'tooltip · keyboard, pointer and what a screen reader reads',
    body: `
      <p id="note">Costs nothing</p>
      <button type="button" id="save" aria-label="Save" data-mn-tooltip="save-tip">S</button>
      <button type="button" id="plan" aria-describedby="note" data-mn-tooltip="plan-tip">Plan</button>
      <button type="button" id="last">Last</button>
      <div class="mn-tooltip" id="save-tip">Save</div>
      <div class="mn-tooltip" id="plan-tip" data-mn-variant="rich">Everything in it <div class="mn-tooltip-actions"><button type="button" class="mn-button" id="more">More</button></div></div>`,
    async run(page) {
      same(await page.getAttribute('#save', 'aria-describedby'), null, 'the same text is not read twice');
      same(await page.getAttribute('#plan', 'aria-describedby'), 'note plan-tip', 'it is added to what already described it');
      await page.keyboard.press('Tab');
      same([await focused(page), await isOpen(page, 'save-tip')], ['save', true], 'the focus opens it');
      const [button, tip] = [await box(page, '#save'), await box(page, '#save-tip')];
      same(tip.bottom <= button.top, true, 'above its button');
      await page.keyboard.press('Escape');
      same([await focused(page), await isOpen(page, 'save-tip')], ['save', false], 'Escape closes it, and the focus stays');
      await page.keyboard.press('Tab');
      same([await isOpen(page, 'save-tip'), await isOpen(page, 'plan-tip')], [false, true], 'the next one');
      await page.focus('#more');
      await page.waitForTimeout(1700);
      same(await isOpen(page, 'plan-tip'), true, 'with the focus in one of its buttons it stays');
      await page.focus('#last');
      await page.waitForTimeout(700);
      same(await isOpen(page, 'plan-tip'), true, 'and a while after leaving it');
      await page.waitForTimeout(1200);
      same(await isOpen(page, 'plan-tip'), false, 'then it closes');

      await page.hover('#save');
      same(await isOpen(page, 'save-tip'), false, 'the pointer that only goes past does not open it');
      await page.waitForTimeout(500);
      same(await isOpen(page, 'save-tip'), true, 'the one that stops does');
      await page.mouse.down();
      same(await isOpen(page, 'save-tip'), false, 'pressing the button closes it');
      await page.mouse.up();
      await page.waitForTimeout(500);
      same(await isOpen(page, 'save-tip'), false, 'and it does not come back');
    },
  },
  {
    name: 'tooltip · written after its button, its own buttons come next',
    body: `
      <button type="button" id="plan" data-mn-tooltip="plan-tip">Plan</button>
      <div class="mn-tooltip" id="plan-tip" data-mn-variant="rich"><p>Everything in it</p><button type="button" class="mn-button" id="more">More</button></div>
      <button type="button" id="last">Last</button>`,
    async run(page) {
      await page.focus('#plan');
      await page.keyboard.press('Tab');
      await focusOn(page, 'more', 'the one inside');
      await page.keyboard.press('Tab');
      await focusOn(page, 'last', 'and then the rest of the page');
    },
  },
  {
    name: 'tooltip · from its button to the ones inside it with Tab, wherever it is',
    // Its place in the order of the page comes from the option `source` of showPopover()
    not: ['firefox', 'webkit'],
    body: `
      <button type="button" id="plan" data-mn-tooltip="plan-tip">Plan</button>
      <button type="button" id="last">Last</button>
      <div class="mn-tooltip" id="plan-tip" data-mn-variant="rich">Everything in it <button type="button" class="mn-button" id="more">More</button></div>`,
    async run(page) {
      await page.focus('#plan');
      await page.keyboard.press('Tab');
      await focusOn(page, 'more', 'its button comes next');
      await page.keyboard.press('Tab');
      await focusOn(page, 'last', 'and then the rest of the page');
    },
  },
  {
    name: 'tooltip · one that stays until the user answers',
    body: `
      <button type="button" id="plan" data-mn-tooltip="plan-tip">Plan</button>
      <button type="button" id="last">Last</button>
      <div class="mn-tooltip" id="plan-tip" data-mn-variant="rich" data-mn-persistent>
        <strong class="mn-tooltip-title">What is in it</strong>Everything
        <button type="button" class="mn-button" id="more">More</button>
      </div>`,
    async run(page) {
      await page.hover('#plan');
      await page.waitForTimeout(500);
      same(await isOpen(page, 'plan-tip'), false, 'going over its button does not open it');
      await page.click('#plan');
      same(await isOpen(page, 'plan-tip'), true, 'pressing it does');
      same(await page.getByRole('dialog', { name: 'What is in it' }).count(), 1, 'it is called as its title');
      same(await page.getAttribute('#plan', 'popovertarget'), 'plan-tip', 'and the browser itself says of the button whether it is open');
      await page.mouse.move(5, 5);
      await page.waitForTimeout(1700);
      same(await isOpen(page, 'plan-tip'), true, 'it stays');
      await page.focus('#more');
      await page.keyboard.press('Escape');
      same([await isOpen(page, 'plan-tip'), await focused(page)], [false, 'plan'], 'Escape closes it, and the focus is back');
      await page.click('#plan');
      await page.mouse.click(500, 400);
      same(await isOpen(page, 'plan-tip'), false, 'and so does pressing the page');
    },
  },
  {
    name: 'morph · out of its button and back to it',
    body: `
      <button type="button" class="mn-button" id="compose" data-mn-morph-for="mail">Compose</button>
      <button type="button" class="mn-button" id="filter" data-mn-morph-for="filters" style="margin: 200px 0 0 300px">Filter</button>
      <button type="button" class="mn-button" id="add" data-mn-morph-for="more">Add</button>
      <dialog class="mn-dialog" id="mail" aria-label="Mail"><h2 class="mn-dialog-title">Mail</h2><button type="button" class="mn-button" id="send">Send</button></dialog>
      <div class="mn-card" id="filters" popover style="inline-size: 260px; border-radius: 24px"><button type="button" class="mn-button" id="unread">Unread</button></div>
      <div class="mn-card" id="more" popover data-mn-placement="bottom-start" style="inline-size: 200px"><button type="button" class="mn-button" id="file">File</button></div>`,
    async run(page) {
      // So slow that a busy machine still finds it halfway. What has to be at its end is taken there
      const slow = ['spatial-default', 'spatial-fast', 'effects-default', 'effects-fast'].map((name) => `--mn-motion-${name}-duration: 20s`);
      await page.addStyleTag({ content: `:root { ${slow.join('; ')} }` });
      /** Whether it covers its button at an end of its movement. */
      const covers = (id: string, trigger: string, end: 'start' | 'finish') =>
        page.evaluate(
          ([id, trigger, end]) => {
            const [el, button] = [document.getElementById(id)!, document.getElementById(trigger)!];
            const moves = el.getAnimations().filter((move) => (move as CSSTransition).transitionProperty);
            for (const move of moves) {
              move.pause();
              move.currentTime = end === 'start' ? 0 : Number(move.effect!.getComputedTiming().endTime) - 0.1;
            }
            const [a, b] = [el.getBoundingClientRect(), button.getBoundingClientRect()];
            const over = (['left', 'top', 'width', 'height'] as const).map((side) => Math.round(Math.abs(a[side] - b[side]) / 2));
            for (const move of moves) move.play();
            return moves.length > 0 && over.every((distance) => distance === 0);
          },
          [id, trigger, end] as const,
        );
      const rest = async () => {
        for (let i = 0; i < 3; i++) {
          await page.evaluate(() => {
            for (const move of document.getAnimations()) if (Number.isFinite(move.effect?.getComputedTiming().endTime)) move.finish();
          });
          await page.waitForTimeout(60);
        }
      };

      await page.click('#compose');
      same(await covers('mail', 'compose', 'start'), true, 'the dialog starts where its button is');
      await rest();
      const { left, right } = await box(page, '#mail');
      same([Math.abs(left + right - (await page.evaluate(() => innerWidth))) < 3, await isOpen(page, 'mail')], [true, true], 'and ends in the middle');
      await page.keyboard.press('Escape');
      same(await covers('mail', 'compose', 'finish'), true, 'it goes back to it');
      await rest();
      same(
        [await isOpen(page, 'mail'), await focused(page), await page.getAttribute('#mail', 'data-mn-morph'), await page.locator('#mail').isVisible()],
        [false, 'compose', null, false],
        'and leaves nothing behind',
      );

      await page.click('#filter');
      same(await covers('filters', 'filter', 'start'), true, 'a panel too');
      await focusOn(page, 'unread', 'the focus goes to what is inside');
      same(await page.getByRole('button', { name: 'Filter', expanded: true }).count(), 1, 'its button says that it is open');
      await rest();
      const [button, panel] = [await box(page, '#filter'), await box(page, '#filters')];
      same([panel.left, panel.top], [button.left, button.top], 'it opens over its button');
      await page.mouse.click(20, 20);
      same([await isOpen(page, 'filters'), await covers('filters', 'filter', 'finish')], [false, true], 'pressing the page takes it back');
      await rest();

      await page.click('#add');
      await rest();
      same((await box(page, '#more')).top, (await box(page, '#add')).bottom + 8, 'beside its button, if it asks for it');
      await page.click('#add');
      await rest();
      same(await isOpen(page, 'more'), false, 'its button closes it, and does not open it again');

      await page.click('#compose');
      await page.waitForTimeout(90);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(60);
      await page.click('#compose');
      await rest();
      same([await isOpen(page, 'mail'), (await box(page, '#mail')).left], [true, left], 'opened again halfway, it gets to its place');
      await page.keyboard.press('Escape');
      await rest();
      same(await page.locator('#mail').isVisible(), false, 'and it leaves');
    },
  },
  {
    name: 'confirmDialog · its answer and the focus',
    body: '<button type="button" class="mn-button" id="ask">Delete</button>',
    async run(page) {
      await page.evaluate(() => {
        const { moni } = window as any;
        const answers = ((window as any).answers = [] as boolean[]);
        document.getElementById('ask')!.addEventListener('click', async () =>
          answers.push(await moni.confirmDialog({ title: 'Delete it?', confirmLabel: 'Delete', destructive: true })),
        );
      });
      const dialog = page.getByRole('dialog', { name: 'Delete it?' });
      const ask = async (answer: () => Promise<void>) => {
        await page.focus('#ask');
        await page.keyboard.press('Enter');
        same([await dialog.count(), await focused(page)], [1, 'Cancel'], 'it opens on the button that loses nothing');
        await answer();
        await page.waitForFunction(() => !document.querySelector('dialog'), undefined, { timeout: 3000 });
        return [await page.evaluate(() => (window as any).answers.splice(0)), await focused(page)];
      };
      same(await ask(() => page.keyboard.press('Escape')), [[false], 'ask'], 'Escape');
      same(await ask(() => page.keyboard.press('Enter')), [[false], 'ask'], 'Cancel');
      same(await ask(() => page.mouse.click(4, 400)), [[false], 'ask'], 'a press outside');
      same(await ask(() => dialog.getByRole('button', { name: 'Delete' }).click()), [[true], 'ask'], 'Delete');
    },
  },
  {
    name: 'everything that opens leaves with its movement',
    body: `
      <div style="block-size: 200px"></div>
      <dialog class="mn-dialog" id="dialog" aria-label="Dialog"><h2 class="mn-dialog-title">Dialog</h2>
        <button type="button" class="mn-button" id="options" popovertarget="inner">Options</button>
        <div class="mn-menu" id="inner" popover><button type="button" class="mn-menu-item">One</button></div>
      </dialog>
      <dialog class="mn-sheet" id="side" data-mn-edge="end" aria-label="Side">Side</dialog>
      <dialog class="mn-sheet" id="bottom" data-mn-edge="bottom" aria-label="Bottom">Bottom</dialog>
      <dialog class="mn-sheet" id="heights" data-mn-detents="half full" aria-label="Heights">Heights</dialog>
      <dialog class="mn-nav-drawer" id="drawer" aria-label="Drawer"><a class="mn-nav-drawer-item" href="#">Home</a></dialog>
      <dialog class="mn-nav-rail" id="rail" aria-label="Rail"><a class="mn-nav-item" href="#">Home</a></dialog>
      <button type="button" class="mn-button" id="menu-button" popovertarget="menu">Menu</button>
      <div class="mn-menu" id="menu" popover><button type="button" class="mn-menu-item">One</button></div>
      <button type="button" class="mn-button" data-mn-tooltip="tip">Tip</button><div class="mn-tooltip" id="tip">A tip</div>
      <mn-select id="select" label="City"><div class="mn-option" role="option" data-mn-value="a">A</div></mn-select>`,
    async run(page) {
      const found = await page.evaluate(async () => {
        const { moni } = window as any;
        const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
        const by = (id: string) => document.getElementById(id) as any;
        const wrong: string[] = [];
        /** Closes it, and looks at whether it is still in its place, on its way out, and gone later. */
        const leave = async (name: string, el: HTMLElement, close: () => void) => {
          await wait(500);
          const before = [el.getAttribute('style'), JSON.stringify(el.getBoundingClientRect())];
          close();
          const moves = el.getAnimations().filter((move) => /opacity|translate|scale/.test((move as CSSTransition).transitionProperty ?? ''));
          if (moves.length === 0) wrong.push(`${name} leaves at once`);
          else if (JSON.stringify(el.getBoundingClientRect()) !== before[1]) wrong.push(`${name} jumps`);
          await wait(550);
          if (el.isConnected && getComputedStyle(el).display !== 'none') wrong.push(`${name} stays`);
          if (el.isConnected && el.getAttribute('style') !== before[0]) wrong.push(`${name} keeps ${el.getAttribute('style')}`);
        };
        by('dialog').showModal();
        by('options').click();
        await leave('a menu in a dialog', by('inner'), () => by('inner').hidePopover());
        for (const id of ['dialog', 'side', 'bottom', 'heights', 'drawer', 'rail']) {
          if (!by(id).open) by(id).showModal();
          await leave(id, by(id), () => by(id).close());
        }
        by('menu-button').click();
        await leave('menu', by('menu'), () => by('menu').hidePopover());
        by('tip').showPopover();
        await leave('tooltip', by('tip'), () => by('tip').hidePopover());
        by('select').show();
        await leave('select', by('select').querySelector('[role=listbox]'), () => by('select').close());
        moni.showSnackbar('Saved', { durationMs: 0 });
        await leave('snackbar', document.querySelector('.mn-snackbar')!, () => moni.clearSnackbars());
        void moni.openCommandPalette({ items: [{ id: 'a', label: 'A' }] });
        const palette = document.querySelector<HTMLDialogElement>('dialog[open]')!;
        await leave('palette', palette, () => palette.close());
        if (palette.isConnected) wrong.push('the palette is still in the page');
        return wrong;
      });
      same(found, [], 'how they leave');
    },
  },
];
