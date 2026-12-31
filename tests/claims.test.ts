import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { enhanceAll, enhanceDrawerContainer, enhanceNavRail, enhanceSplitPane, enhanceStepper, enhanceTabs } from '../packages/core/src/index.ts';

let win: Window;
beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Element: win.Element,
    MutationObserver: win.MutationObserver,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
});
afterEach(async () => {
  await win.happyDOM.close();
});

const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const press = (el: Element, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

describe('Who looks after an element', () => {
  test('a call of the page, with its options, takes the place of enhanceAll()', () => {
    document.body.innerHTML = `
      <ol class="mn-stepper">
        <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button">Address</button></li>
        <li class="mn-step"><button type="button" class="mn-step-button">Payment</button></li>
      </ol>`;
    const stepper = one('.mn-stepper');
    const undoAll = enhanceAll(document.body);
    const seen: number[] = [];
    const mine = enhanceStepper(stepper, { onChange: ({ index }) => seen.push(index) });
    one('li:last-child button').click();
    expect(seen).toEqual([1]);
    expect(mine.getIndex()).toBe(1);
    // The step that is done says so, on what has the focus
    expect(one('li:first-child button').getAttribute('aria-description')).toBe('Completed');
    expect(one('li:last-child button').getAttribute('aria-current')).toBe('step');

    // Undoing what enhanceAll() did leaves alone what the page took over
    undoAll();
    one('li:first-child button').click();
    expect(seen).toEqual([1, 0]);
    mine();
    one('li:last-child button').click();
    expect(seen).toEqual([1, 0]);
  });

  test('enhanceAll() leaves alone what the page already has, and does nothing twice', () => {
    document.body.innerHTML = `
      <div class="mn-tabs" role="tablist">
        <button type="button" class="mn-tab" role="tab" aria-selected="true">One</button>
        <button type="button" class="mn-tab" role="tab">Two</button>
      </div>`;
    const tabs = one('.mn-tabs');
    const seen: number[] = [];
    tabs.addEventListener('change', (e) => seen.push((e as CustomEvent<{ index: number }>).detail.index));
    const mine = enhanceTabs(tabs);
    const undo = enhanceAll(document.body);
    const undoAgain = enhanceAll(document.body);
    one('.mn-tab:last-child').click();
    expect(seen).toEqual([1]);
    undo();
    undoAgain();
    one('.mn-tab:first-child').click();
    expect(seen).toEqual([1, 0]);
    mine();
  });
});

describe('Layouts written in HTML', () => {
  test('split pane: its options come from the attributes, it has a name, and it says where it is', () => {
    document.body.innerHTML = `
      <div class="mn-split-pane" data-mn-value="40" data-mn-min="20" data-mn-max="80" data-mn-detents="30 60">
        <div>List</div><div class="mn-drag-handle"></div><div>Mail</div>
      </div>`;
    const undo = enhanceAll(document.body);
    const pane = one('.mn-split-pane');
    const handle = one('.mn-drag-handle');
    const seen: unknown[] = [];
    pane.addEventListener('sizechange', (e) => seen.push((e as CustomEvent).detail));
    expect(['role', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax'].map((name) => handle.getAttribute(name))).toEqual([
      'separator', 'Resize panes', '40', '20', '80',
    ]);
    press(handle, 'Enter');
    press(handle, 'Enter');
    press(handle, 'End');
    press(handle, 'End');
    expect(seen).toEqual([60, 30, 80].map((value) => ({ value, moving: false })));
    undo();
    expect(handle.hasAttribute('aria-label')).toBe(false);

    const mine = enhanceSplitPane(pane, { value: 25 });
    expect(mine.getValue()).toBe(25);
    mine.setValue(5);
    expect(mine.getValue()).toBe(20);
    mine();
  });

  test('drawer: a button opens it, and it takes the focus and gives it back', () => {
    document.body.innerHTML = `
      <div class="mn-drawer-container" id="app" data-mn-mode="over">
        <nav class="mn-nav-drawer"><a href="#a">Inbox</a><a href="#b" aria-current="page">Sent</a></nav>
        <main><button type="button" id="menu" commandfor="app" command="--toggle">Menu</button></main>
      </div>`;
    const undo = enhanceAll(document.body);
    const app = one('#app');
    const menu = one('#menu');
    const seen: unknown[] = [];
    app.addEventListener('openchange', (e) => seen.push((e as CustomEvent).detail));
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    menu.focus();
    menu.click();
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.textContent).toBe('Sent');
    expect(one('main').inert).toBe(true);
    press(document.activeElement!, 'Escape');
    expect(document.activeElement === menu).toBe(true);
    expect(one('main').inert).toBe(false);
    expect(seen).toEqual([{ open: true }, { open: false }]);
    undo();
    enhanceDrawerContainer(app, { mode: 'side', open: true })();
  });

  test('rail: any button of the page opens it, and says so', () => {
    document.body.innerHTML = `
      <nav class="mn-nav-rail" id="rail" aria-label="Main">
        <button type="button" id="menu" commandfor="rail" command="--toggle">Menu</button>
        <a class="mn-nav-item" href="#a" aria-current="page">Home</a>
      </nav>
      <button type="button" id="hide" commandfor="rail" command="--close">Hide</button>
      <dialog class="mn-nav-rail" id="over" aria-label="Main"></dialog>`;
    const rail = one('#rail');
    const menu = one('#menu');
    const seen: unknown[] = [];
    rail.addEventListener('openchange', (e) => seen.push((e as CustomEvent).detail));
    const undo = enhanceAll(document.body);
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    menu.click();
    expect(rail.hasAttribute('data-mn-expanded')).toBe(true);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    one('#hide').click();
    one('#hide').click();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(one('#hide').hasAttribute('aria-expanded')).toBe(false);
    expect(seen).toEqual([{ open: true }, { open: false }]);

    // The page takes it over, with its own function
    const mine: boolean[] = [];
    const handle = enhanceNavRail(rail, { onOpenChange: ({ open }) => mine.push(open) });
    handle.open();
    handle.open();
    handle.toggle();
    expect(mine).toEqual([true, false]);
    handle();
    undo();
    menu.click();
    expect(rail.hasAttribute('data-mn-expanded')).toBe(false);
  });
});
