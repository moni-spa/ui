/** The box to look for something, the tree that keeps one item, and the row that leaves. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  configureMoni,
  DEFAULT_LABELS,
  enhanceAll,
  enhanceSearchView,
  enhanceSwipeReveal,
  enhanceTree,
  type SearchViewDetail,
  type SearchViewInputDetail,
  type SearchViewOptions,
  type SwipeDismissDetail,
} from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLInputElement: win.HTMLInputElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    MouseEvent: win.MouseEvent,
    KeyboardEvent: win.KeyboardEvent,
    MutationObserver: win.MutationObserver,
    matchMedia: win.matchMedia.bind(win),
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
    cancelAnimationFrame: win.cancelAnimationFrame.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {}, labels: { ...DEFAULT_LABELS } });
});

afterEach(async () => {
  await win.happyDOM.close();
});

const all = (selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(selector));
const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document) => root.querySelector<T>(selector)!;
const click = (el: Element) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const key = (el: Element, name: string, more: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more });
  el.dispatchEvent(event);
  return event;
};
/** The texts of the rows that show. */
const shown = () => all('.mn-list-item').filter((row) => !row.closest('[hidden]')).map((row) => row.textContent!.trim());
const focused = () => (document.activeElement as HTMLElement | null)?.textContent?.trim() || document.activeElement?.tagName;
const said = () => all('[aria-live], [role="status"]').map((el) => el.textContent).join('');

const row = (title: string, attributes = '') => `<button type="button" class="mn-list-item" ${attributes}>${title}</button>`;
const VIEW = (results: string, more = '') => `<dialog class="mn-search-view" ${more}>
    <div class="mn-search-view-header"><input type="search" placeholder="Look in the mail"><button type="button" class="mn-icon-button" data-mn-clear hidden aria-label="Clear">x</button></div>
    <div class="mn-search-view-results">${results}</div>
  </dialog>`;
const MAIL = row('Trip to Lisbon') + row('Electricity bill', 'data-mn-value="bill" data-mn-keywords="receipt money"') + row('Málaga in summer');

function start(html: string, options?: SearchViewOptions) {
  document.body.innerHTML = html;
  const view = one<HTMLDialogElement>('.mn-search-view');
  const heard: Array<[string, string]> = [];
  for (const type of ['input', 'change'] as const) {
    document.addEventListener(type, (event) => heard.push([type, (event as CustomEvent<SearchViewInputDetail>).detail?.value]));
  }
  view.addEventListener('select', (event) => heard.push(['select', (event as CustomEvent<SearchViewDetail>).detail?.value]));
  const input = one<HTMLInputElement>('input', view);
  const type = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return { view, input, type, heard, handle: enhanceSearchView(view, options) };
}

describe('Search view', () => {
  test('the results that have every word stay, whatever their accents and in any order', () => {
    const { type, heard } = start(VIEW(MAIL));
    expect(shown()).toEqual(['Trip to Lisbon', 'Electricity bill', 'Málaga in summer']);
    type('lisbon trip');
    expect(shown()).toEqual(['Trip to Lisbon']);
    type('MALAGA');
    expect(shown()).toEqual(['Málaga in summer']);
    // Words that are not written in the row
    type('receipt');
    expect(shown()).toEqual(['Electricity bill']);
    expect(heard).toEqual([['input', 'lisbon trip'], ['input', 'MALAGA'], ['input', 'receipt']]);
  });

  test('says how many results are left, or that there are none', async () => {
    const { type } = start(VIEW(MAIL));
    const notice = one('[data-mn-empty]');
    expect(notice.hidden).toBe(true);
    type('i');
    await wait(150);
    expect(said()).toBe('3 results');
    type('zebra');
    await wait(150);
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toBe(DEFAULT_LABELS.noResults);
    expect(said()).toBe(DEFAULT_LABELS.noResults);
  });

  test('shows what was looked for before until something is written, and a press writes it', () => {
    const { view, input, type, heard } = start(VIEW(`<div data-mn-recent>${row('lisbon')}${row('bill')}</div>${MAIL}`));
    expect(shown()).toEqual(['lisbon', 'bill']);
    type('trip');
    expect(shown()).toEqual(['Trip to Lisbon']);
    type('');
    expect(shown()).toEqual(['lisbon', 'bill']);
    view.showModal();
    click(all('[data-mn-recent] .mn-list-item')[1]!);
    expect(input.value).toBe('bill');
    expect(document.activeElement === input).toBe(true);
    expect(shown()).toEqual(['Electricity bill']);
    expect(view.open).toBe(true);
    expect(heard.slice(-2)).toEqual([['input', 'bill'], ['change', 'bill']]);
  });

  test('a result closes the dialog, unless the page wants it open', () => {
    const { view, heard } = start(VIEW(MAIL));
    view.showModal();
    click(all('.mn-list-item')[1]!);
    expect(view.open).toBe(false);
    expect(heard).toEqual([['select', 'bill']]);

    let given: SearchViewDetail | undefined;
    const next = start(VIEW(MAIL), { onSelect: (detail) => ((given = detail), false) });
    next.view.showModal();
    click(all('.mn-list-item')[0]!);
    expect(next.view.open).toBe(true);
    expect([given!.value, given!.label, given!.item === all('.mn-list-item')[0]]).toEqual(['Trip to Lisbon', 'Trip to Lisbon', true]);

    next.handle();
    next.view.addEventListener('select', (event) => event.preventDefault());
    enhanceSearchView(next.view);
    click(all('.mn-list-item')[0]!);
    expect(next.view.open).toBe(true);
  });

  test('a row with several controls is chosen with the first one', () => {
    const rows = `<div class="mn-list-item"><a href="#lisbon"><span class="mn-list-item-headline">Trip to Lisbon</span> tomorrow</a><button type="button" id="star">Star</button></div>
      <div class="mn-list-item" aria-disabled="true"><a href="#off">Off</a></div>`;
    const { heard, input } = start(VIEW(rows));
    click(one('#star'));
    click(one('[href="#off"]'));
    expect(heard).toEqual([]);
    click(one('.mn-list-item-headline'));
    expect(heard).toEqual([['select', 'Trip to Lisbon']]);
    // The arrows only stop at what chooses
    key(input, 'ArrowDown');
    expect((document.activeElement as HTMLAnchorElement).getAttribute('href')).toBe('#lisbon');
    key(document.activeElement!, 'ArrowDown');
    expect((document.activeElement as HTMLAnchorElement).getAttribute('href')).toBe('#lisbon');
  });

  test('the arrows go from the box to the results and back, and a letter goes on writing', () => {
    const { input, type } = start(VIEW(MAIL));
    input.focus();
    expect(key(input, 'ArrowDown').defaultPrevented).toBe(true);
    expect(focused()).toBe('Trip to Lisbon');
    key(document.activeElement!, 'ArrowDown');
    expect(focused()).toBe('Electricity bill');
    key(document.activeElement!, 'End');
    expect(focused()).toBe('Málaga in summer');
    key(document.activeElement!, 'Home');
    expect(focused()).toBe('Trip to Lisbon');
    key(document.activeElement!, 'ArrowUp');
    expect(document.activeElement === input).toBe(true);
    // Those of the box are for its text
    expect(key(input, 'Home').defaultPrevented).toBe(false);
    key(input, 'ArrowDown');
    expect(key(document.activeElement!, 'a').defaultPrevented).toBe(false);
    expect(document.activeElement === input).toBe(true);
    key(input, 'ArrowDown');
    key(document.activeElement!, 'c', { ctrlKey: true });
    expect(focused()).toBe('Trip to Lisbon');
    // Only what shows
    type('mala');
    input.focus();
    key(input, 'ArrowDown');
    expect(focused()).toBe('Málaga in summer');
  });

  test('its button empties the box, and shows only while there is something', () => {
    const { input, type, heard } = start(VIEW(MAIL));
    const clear = one('[data-mn-clear]');
    expect(clear.hidden).toBe(true);
    type('bill');
    expect(clear.hidden).toBe(false);
    click(clear);
    expect(input.value).toBe('');
    expect(clear.hidden).toBe(true);
    expect(document.activeElement === input).toBe(true);
    expect(shown()).toHaveLength(3);
    expect(heard.slice(-2)).toEqual([['input', ''], ['change', '']]);
  });

  test('the notice can have a button of its own to start again', () => {
    const { input, type } = start(VIEW(`${MAIL}<div data-mn-empty>Nothing <button type="button" data-mn-clear id="again">Start again</button></div>`));
    const notice = one('[data-mn-empty]');
    type('zzz');
    expect(notice.hidden).toBe(false);
    expect(one('#again').hidden).toBe(false);
    click(one('#again'));
    expect(input.value).toBe('');
    expect(document.activeElement === input).toBe(true);
    expect(notice.hidden).toBe(true);
    expect(shown()).toHaveLength(3);
  });

  test('the button of a search bar on its own empties it too', () => {
    document.body.innerHTML = `
      <label class="mn-search-bar" id="with"><input type="search" value="mug"><button type="button" class="mn-icon-button" data-mn-clear>x</button></label>
      <label class="mn-search-bar" id="without"><input type="search" value="mug"></label>`;
    const undo = enhanceAll();
    const heard: string[] = [];
    for (const type of ['input', 'change']) document.addEventListener(type, (e) => heard.push(`${type} ${(e.target as HTMLInputElement).value}`));
    const clear = one('#with button');
    expect(clear.hidden).toBe(false);
    click(clear);
    expect(one<HTMLInputElement>('#with input').value).toBe('');
    expect(heard).toEqual(['input ', 'change ']);
    expect(clear.hidden).toBe(true);
    undo();
  });

  test('takes the results that the page brings, and waits for them', async () => {
    const { view, type } = start(VIEW('<div id="found"></div>', 'data-mn-filter-mode="none"'));
    const results = one('.mn-search-view-results');
    const notice = one('[data-mn-empty]');
    results.setAttribute('aria-busy', 'true');
    type('madrid');
    await wait(150);
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toBe(DEFAULT_LABELS.loading);
    expect(said()).toBe('');
    // They do not have to say what was typed
    one('#found').innerHTML = row('Capital of Spain') + row('Prado');
    results.removeAttribute('aria-busy');
    await wait(150);
    expect(shown()).toEqual(['Capital of Spain', 'Prado']);
    expect(notice.hidden).toBe(true);
    expect(said()).toBe('2 results');
    // And also when everything inside is replaced
    results.innerHTML = '';
    await wait();
    expect(all('[data-mn-empty]')).toHaveLength(1);
    expect(one('[data-mn-empty]').hidden).toBe(false);
    expect(view.contains(one('[data-mn-empty]'))).toBe(true);
  });

  test('hides the groups that are left without results', () => {
    const group = (name: string, rows: string) => `<div role="group" aria-label="${name}"><span class="mn-menu-label">${name}</span>${rows}</div>`;
    const { type } = start(VIEW(group('Trips', row('Lisbon') + row('Malaga')) + group('Bills', row('Electricity'))));
    type('electricity');
    expect(all('[role="group"]').map((el) => el.hidden)).toEqual([true, false]);
    type('');
    expect(all('[role="group"]').map((el) => el.hidden)).toEqual([false, false]);
  });

  test('says its own notice when the page has written one', async () => {
    const { type } = start(VIEW(`${MAIL}<div data-mn-empty hidden>Nothing here. <b>Try with fewer words</b></div>`));
    type('zebra');
    await wait(150);
    expect(one('[data-mn-empty]').hidden).toBe(false);
    expect(one('[data-mn-empty]').innerHTML).toBe('Nothing here. <b>Try with fewer words</b>');
    expect(said()).toBe('Nothing here. Try with fewer words');
  });

  test('`starts-with` looks only at the start of the title', () => {
    const rows = `<div class="mn-list-item"><button type="button"><span class="mn-list-item-headline">Lima</span> Trip of March</button></div><div class="mn-list-item"><button type="button"><span class="mn-list-item-headline">Trip to Lima</span></button></div>`;
    const { type } = start(VIEW(rows), { filterMode: 'starts-with' });
    type('trip');
    expect(all('.mn-list-item').map((el) => el.hidden)).toEqual([true, false]);
    type('trip to');
    expect(all('.mn-list-item').map((el) => el.hidden)).toEqual([true, false]);
  });

  test('its handle reads and writes the text without telling anyone', () => {
    const { handle, heard, input } = start(VIEW(MAIL));
    handle.setValue('bill');
    expect(handle.getValue()).toBe('bill');
    expect(input.value).toBe('bill');
    expect(shown()).toEqual(['Electricity bill']);
    expect(heard).toEqual([]);
  });

  test('a dialog opens ready to write in it, with a name', () => {
    const { view, input } = start(VIEW(MAIL));
    expect(input.autofocus).toBe(true);
    expect(view.getAttribute('aria-label')).toBe('Look in the mail');
    expect(view.getAttribute('closedby')).toBe('any');
    // What the page has written stays
    const own = start(VIEW(MAIL, 'aria-label="Mail" closedby="none"'));
    expect([own.view.getAttribute('aria-label'), own.view.getAttribute('closedby')]).toEqual(['Mail', 'none']);
  });

  test('works in a page that has it always in view, and is left as it was', () => {
    document.body.innerHTML = VIEW(MAIL).replaceAll('dialog', 'div');
    const undo = enhanceAll();
    const input = one<HTMLInputElement>('input');
    input.value = 'bill';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(shown()).toEqual(['Electricity bill']);
    expect(one('.mn-search-view').hasAttribute('closedby')).toBe(false);
    undo();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(shown()).toEqual(['Electricity bill']);
    expect(all('[data-mn-empty]')).toHaveLength(0);
  });
});

describe('Tree', () => {
  const TREE = `<ul class="mn-tree"><li class="mn-tree-item" aria-expanded="false"><div class="mn-tree-row">Photos</div>
      <ul><li class="mn-tree-item" data-mn-value="summer"><div class="mn-tree-row">Summer</div></li></ul></li>
    <li class="mn-tree-item"><div class="mn-tree-row">Music</div></li></ul>`;
  const marked = () => all('.mn-tree-item[aria-selected="true"]').map((item) => one('.mn-tree-row', item).textContent);

  test('its handle reads and marks an item without opening its branch or telling anyone', () => {
    document.body.innerHTML = TREE;
    const heard: string[] = [];
    const handle = enhanceTree(one('.mn-tree'), { onChange: ({ value }) => void heard.push(value) });
    expect(handle.getValue()).toBe('');
    handle.setValue('summer');
    expect(handle.getValue()).toBe('summer');
    expect(marked()).toEqual(['Summer']);
    expect(one('.mn-tree-item').getAttribute('aria-expanded')).toBe('false');
    expect(heard).toEqual([]);
    click(all('.mn-tree-row')[2]!);
    expect(handle.getValue()).toBe('Music');
    expect(heard).toEqual(['Music']);
    handle.setValue('');
    expect(marked()).toEqual([]);
  });

  test('a value waits for an item that comes later', async () => {
    document.body.innerHTML = TREE;
    const handle = enhanceTree(one('.mn-tree'));
    handle.setValue('winter');
    expect(marked()).toEqual([]);
    one('.mn-tree ul').insertAdjacentHTML('beforeend', '<li class="mn-tree-item" data-mn-value="winter"><div class="mn-tree-row">Winter</div></li>');
    await wait();
    expect(marked()).toEqual(['Winter']);
    expect(handle.getValue()).toBe('winter');
  });
});

describe('Swipe rows', () => {
  const ROW = `<div class="mn-swipe-reveal"><div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action" data-mn-action="delete" data-mn-dismiss>Delete</button></div>
    <div class="mn-swipe-content">Message</div></div>`;

  test('a row that leaves says when its place has closed', async () => {
    document.body.innerHTML = ROW;
    const el = one('.mn-swipe-reveal');
    let given: SwipeDismissDetail | undefined;
    enhanceSwipeReveal(el, { dismissible: 'trailing', onDismiss: (detail) => void (given = detail) });
    click(one('.mn-swipe-action'));
    expect(given?.side).toBe('trailing');
    expect(el.hasAttribute('data-mn-dismissed')).toBe(true);
    let isDone = false;
    void given!.finished.then(() => (isDone = true));
    expect(isDone).toBe(false);
    await given!.finished;
    expect(isDone).toBe(true);
  });
});
