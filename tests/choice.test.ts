/** Things to choose from: chips that filter or that were added, and the rows of a list. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  type ChipRemoveDetail,
  type ChipSetDetail,
  configureMoni,
  enhanceAll,
  enhanceChipSet,
  enhanceList,
  type ListDetail,
} from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineChipSet } from '../packages/elements/src/index.ts';
import { installElementInternals, sentBy } from './helpers/element-internals.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  installElementInternals(win);
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    customElements: win.customElements,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    MouseEvent: win.MouseEvent,
    KeyboardEvent: win.KeyboardEvent,
    FormData: win.FormData,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
    cancelAnimationFrame: win.cancelAnimationFrame.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {}, labels: {} });
});

afterEach(async () => {
  await win.happyDOM.close();
});

const all = (selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(selector));
const one = (selector: string, root: ParentNode = document) => root.querySelector<HTMLElement>(selector)!;
const put = (html: string): HTMLElement => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};
const key = (el: Element, name: string, more: KeyboardEventInit = {}) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
const click = (el: Element, more: MouseEventInit = {}) => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...more }));
/** Text of the one that has the focus. */
const focused = () => document.activeElement?.closest('.mn-chip, .mn-list-item, .mn-chip-set')?.textContent?.trim();
const states = (selector: string, attribute: string) => all(selector).map((el) => el.getAttribute(attribute));

const chip = (text: string, attributes = '') => `<button type="button" class="mn-chip" ${attributes}>${text}</button>`;
const added = (text: string, attributes = '') =>
  `<div class="mn-chip" ${attributes}><span>${text}</span><button type="button" class="mn-chip-remove" aria-label="Remove ${text}">x</button></div>`;

describe('Chip set', () => {
  test('several filters: each one is pressed on its own, and the event says which ones are', () => {
    const set = put(`<div class="mn-chip-set" data-mn-multiple aria-label="Kinds">
      ${chip('Songs', 'aria-pressed="true"')}${chip('Albums')}${chip('Lists', 'data-mn-value="playlists"')}</div>`);
    const heard: Array<{ chip: string; selected: boolean; values: string[] }> = [];
    const same: boolean[] = [];
    let given: ChipSetDetail | undefined;
    const handle = enhanceChipSet(set, { onChange: (detail) => (given = detail) });
    set.addEventListener('change', (event) => {
      const { detail } = event as CustomEvent<ChipSetDetail>;
      heard.push({ ...detail, chip: detail.chip.textContent! });
      same.push(detail === given);
    });

    expect([set.getAttribute('role'), states('.mn-chip', 'aria-pressed')]).toEqual(['group', ['true', 'false', 'false']]);
    all('.mn-chip')[2]!.click();
    all('.mn-chip')[0]!.click();
    expect(heard).toEqual([
      { chip: 'Lists', selected: true, values: ['Songs', 'playlists'] },
      { chip: 'Songs', selected: false, values: ['playlists'] },
    ]);
    expect(same).toEqual([true, true]);
    expect(handle.getValue()).toEqual(['playlists']);
    handle.setValue(['Songs', 'Albums']);
    expect([states('.mn-chip', 'aria-pressed'), heard.length]).toEqual([['true', 'true', 'false'], 2]);
  });

  test('one alone: they are radio buttons, and pressing the chosen one leaves it', () => {
    const set = put(`<div class="mn-chip-set" aria-label="When">${chip('Today', 'aria-pressed="true"')}${chip('Week', 'aria-pressed="false"')}</div>`);
    const handle = enhanceChipSet(set);
    const [today, week] = all('.mn-chip') as [HTMLElement, HTMLElement];
    expect([set.getAttribute('role'), states('.mn-chip', 'role'), states('.mn-chip', 'aria-checked')]).toEqual([
      'radiogroup',
      ['radio', 'radio'],
      ['true', 'false'],
    ]);
    expect(states('.mn-chip', 'aria-pressed')).toEqual([null, null]);
    week.click();
    expect(handle.getValue()).toEqual(['Week']);
    week.click();
    expect(handle.getValue()).toEqual([]);

    set.setAttribute('data-mn-selection-required', '');
    today.click();
    today.click();
    expect(handle.getValue()).toEqual(['Today']);
  });

  test('the ones that open something, lead somewhere or are off are not chosen', () => {
    const set = put(`<div class="mn-chip-set" data-mn-multiple aria-label="Filters">
      ${chip('Open now')}${chip('Price', 'popovertarget="menu" aria-haspopup="menu"')}<a class="mn-chip" href="#map">Map</a>${chip('Closed', 'disabled')}</div>`);
    const handle = enhanceChipSet(set);
    for (const el of all('.mn-chip')) click(el);
    expect([states('.mn-chip', 'aria-pressed'), handle.getValue()]).toEqual([['true', null, null, 'false'], ['Open now']]);
  });

  test('without anything to choose they only share the keys', () => {
    const set = put(`<div class="mn-chip-set" aria-label="Actions">${chip('Call')}${chip('Share')}${chip('Save')}</div>`);
    enhanceChipSet(set);
    const [call, share, save] = all('.mn-chip') as [HTMLElement, HTMLElement, HTMLElement];
    call.click();
    expect([set.getAttribute('role'), states('.mn-chip', 'aria-pressed'), states('.mn-chip', 'tabindex')]).toEqual(['group', [null, null, null], ['0', '-1', '-1']]);
    call.focus();
    key(call, 'ArrowRight');
    expect(focused()).toBe('Share');
    key(share, 'ArrowDown');
    expect(focused()).toBe('Save');
    key(save, 'ArrowRight');
    expect(focused()).toBe('Call');
    key(call, 'End');
    expect(focused()).toBe('Save');
    expect(states('.mn-chip', 'tabindex')).toEqual(['-1', '-1', '0']);
    key(save, 's');
    expect(focused()).toBe('Share');
  });

  test('the cross takes a chip away, unless the page says no', async () => {
    const set = put(`<div class="mn-chip-set" data-mn-name="to" aria-label="To">${added('Ana', 'data-mn-value="ana@x.cl"')}${added('Bruno')}${added('Carla')}</div>`);
    const heard: string[] = [];
    const handle = enhanceChipSet(set, {
      onRemove: ({ chip, value }) => {
        heard.push(`ask ${value} ${chip.isConnected}`);
        return value !== 'Bruno';
      },
      onChange: ({ selected, values }) => heard.push(`${selected} ${values.join()}`),
    });
    expect([handle.getValue(), set.getAttribute('role')]).toEqual([['ana@x.cl', 'Bruno', 'Carla'], 'group']);
    all('.mn-chip-remove')[1]!.click();
    expect(heard.splice(0)).toEqual(['ask Bruno true']);
    all('.mn-chip-remove')[0]!.click();
    expect(heard.splice(0)).toEqual(['ask ana@x.cl true', 'false Bruno,Carla']);

    // The page can also say no in the event
    const values: string[] = [];
    set.addEventListener('remove', (event) => {
      values.push((event as CustomEvent<ChipRemoveDetail>).detail.value);
      event.preventDefault();
    });
    all('.mn-chip-remove')[1]!.click();
    expect([values, handle.getValue(), heard.splice(0)]).toEqual([['Carla'], ['Bruno', 'Carla'], ['ask Carla true']]);
  });

  test('Delete and Backspace take away the one with the focus, which goes to the next', async () => {
    const set = put(`<div class="mn-chip-set" aria-label="To">${added('Ana')}${added('Bruno')}${added('Carla')}</div>`);
    enhanceChipSet(set);
    const at = () => focused()?.replace(/x$/, '');
    all('.mn-chip-remove')[1]!.focus();
    key(document.activeElement!, 'Delete');
    await wait();
    expect([at(), all('.mn-chip').length]).toEqual(['Carla', 2]);
    key(document.activeElement!, 'Backspace');
    await wait();
    expect([at(), all('.mn-chip').length]).toEqual(['Ana', 1]);
    key(document.activeElement!, 'Delete');
    await wait();
    expect([document.activeElement === set, all('.mn-chip').length]).toEqual([true, 0]);
    set.blur();
    expect(set.hasAttribute('tabindex')).toBe(false);
  });

  test('a form gets the values, and goes back to the first ones', async () => {
    const form = put(`<form><div class="mn-chip-set" data-mn-multiple data-mn-name="kind" aria-label="Kinds">
      ${chip('Songs', 'value="song" aria-pressed="true"')}${chip('Albums', 'value="album"')}</div></form>`) as HTMLFormElement;
    enhanceChipSet(one('.mn-chip-set'));
    const sent = () => new FormData(form).getAll('kind');
    expect(sent()).toEqual(['song']);
    all('.mn-chip')[1]!.click();
    expect(sent()).toEqual(['song', 'album']);
    form.reset();
    await wait();
    expect([sent(), states('.mn-chip', 'aria-pressed')]).toEqual([['song'], ['true', 'false']]);
  });

  test('chips that arrive later, or that the page marks by hand, follow the same rules', async () => {
    const set = put(`<div class="mn-chip-set" data-mn-selectable data-mn-name="when" aria-label="When">${chip('Today', 'aria-pressed="true"')}</div>`);
    const handle = enhanceChipSet(set);
    set.insertAdjacentHTML('beforeend', chip('Week') + chip('Month'));
    await wait();
    expect([states('.mn-chip', 'role'), states('.mn-chip', 'aria-checked')]).toEqual([
      ['radio', 'radio', 'radio'],
      ['true', 'false', 'false'],
    ]);
    all('.mn-chip')[0]!.setAttribute('aria-pressed', 'false');
    all('.mn-chip')[2]!.setAttribute('aria-pressed', 'true');
    await wait();
    expect([handle.getValue(), one('input[type=hidden]').getAttribute('value') ?? (one('input[type=hidden]') as HTMLInputElement).value]).toEqual([['Month'], 'Month']);
  });

  test('it starts on its own, and once undone the Tab key reaches every chip', () => {
    put(`<div class="mn-chip-set" data-mn-multiple aria-label="Kinds">${chip('Songs')}${chip('Albums')}</div>`);
    const undo = enhanceAll(document.body);
    all('.mn-chip')[1]!.click();
    expect([states('.mn-chip', 'aria-pressed'), states('.mn-chip', 'tabindex')]).toEqual([
      ['false', 'true'],
      ['0', '-1'],
    ]);
    undo();
    all('.mn-chip')[0]!.click();
    expect([states('.mn-chip', 'aria-pressed'), states('.mn-chip', 'tabindex')]).toEqual([
      ['false', 'true'],
      [null, null],
    ]);
  });
});

describe('<mn-chip-set>', () => {
  test('its value, its form and its rules', async () => {
    defineChipSet();
    put(`<form><mn-chip-set name="kind" multiple required aria-label="Kinds">${chip('Songs', 'value="song"')}${chip('Albums', 'value="album"')}</mn-chip-set></form>`);
    const set = one('mn-chip-set') as HTMLElementTagNameMap['mn-chip-set'];
    const heard: string[][] = [];
    set.addEventListener('change', (event) => heard.push((event as CustomEvent<ChipSetDetail>).detail.values));
    await wait();
    expect([set.className, set.checkValidity(), sentBy(set)]).toEqual(['mn-chip-set', false, '']);
    all('.mn-chip')[1]!.click();
    expect([set.checkValidity(), set.value, set.values, heard]).toEqual([true, 'album', ['album'], [['album']]]);
    set.values = ['song', 'album'];
    expect([sentBy(set), heard.length]).toEqual(['kind=song&kind=album', 1]);

    set.disabled = true;
    all('.mn-chip')[0]!.click();
    expect([set.values.length, states('.mn-chip', 'disabled').every((value) => value !== null)]).toEqual([2, true]);
    set.disabled = false;
    expect(states('.mn-chip', 'disabled')).toEqual([null, null]);
  });

  test('a value that comes before its chips is chosen once they arrive', async () => {
    defineChipSet();
    const set = document.createElement('mn-chip-set') as HTMLElementTagNameMap['mn-chip-set'];
    set.setAttribute('name', 'when');
    set.setAttribute('value', 'week');
    document.body.replaceChildren(set);
    expect([set.value, set.getAttribute('role')]).toEqual(['', 'group']);
    set.innerHTML = chip('Today', 'value="today"') + chip('Week', 'value="week"');
    await wait();
    expect([set.value, sentBy(set), set.getAttribute('role')]).toEqual(['week', 'when=week', 'radiogroup']);
  });

  test('with a value and without several, its chips are radio buttons', async () => {
    defineChipSet();
    put(`<mn-chip-set name="when" value="week" aria-label="When">${chip('Today', 'value="today"')}${chip('Week', 'value="week"')}</mn-chip-set>`);
    const set = one('mn-chip-set') as HTMLElementTagNameMap['mn-chip-set'];
    await wait();
    expect([set.getAttribute('role'), states('.mn-chip', 'aria-checked'), set.value]).toEqual(['radiogroup', ['false', 'true'], 'week']);
  });
});

const row = (text: string, attributes = '', more = '') =>
  `<div class="mn-list-item" ${attributes}><span class="mn-list-item-body"><span class="mn-list-item-headline">${text}</span><span class="mn-list-item-supporting">${text} text</span></span>${more}</div>`;

describe('List', () => {
  test('one row alone: it is changed for another one, but not left', () => {
    const list = put(`<div class="mn-list" data-mn-selectable aria-label="Folders">
      ${row('Inbox', 'data-mn-selected')}<hr class="mn-divider">${row('Sent', 'data-mn-value="sent"')}${row('Drafts', 'aria-disabled="true"')}</div>`);
    const heard: Array<{ item: string; selected: boolean; values: string[] }> = [];
    const handle = enhanceList(list, { onChange: (detail: ListDetail) => heard.push({ ...detail, item: detail.item.querySelector('.mn-list-item-headline')!.textContent! }) });
    const [inbox, sent, drafts] = all('.mn-list-item') as [HTMLElement, HTMLElement, HTMLElement];
    expect([list.getAttribute('role'), states('.mn-list-item', 'role'), states('.mn-list-item', 'aria-selected')]).toEqual([
      'listbox',
      ['option', 'option', 'option'],
      ['true', 'false', 'false'],
    ]);
    expect([inbox.hasAttribute('data-mn-selected'), one('hr').getAttribute('aria-hidden'), handle.getValue()]).toEqual([false, 'true', ['Inbox']]);
    expect(states('.mn-list-item', 'tabindex')).toEqual(['0', '-1', null]);

    click(inbox);
    click(drafts);
    expect(heard).toEqual([]);
    click(one('.mn-list-item-supporting', sent));
    expect([heard.splice(0), states('.mn-list-item', 'aria-selected')]).toEqual([[{ item: 'Sent', selected: true, values: ['sent'] }], ['false', 'true', 'false']]);

    inbox.focus();
    key(inbox, 'ArrowDown');
    expect([focused()?.startsWith('Sent'), heard.length]).toEqual([true, 0]);
    key(sent, 'ArrowUp');
    key(inbox, 'Enter');
    expect(heard.splice(0)).toEqual([{ item: 'Inbox', selected: true, values: ['Inbox'] }]);
  });

  test('several: one by one, up to another with Shift, and all of them with Ctrl + A', () => {
    const list = put(`<div class="mn-list" data-mn-selectable data-mn-multiple aria-label="Photos">
      ${['One', 'Two', 'Three', 'Four', 'Five'].map((text) => row(text)).join('')}</div>`);
    const handle = enhanceList(list);
    let changes = 0;
    list.addEventListener('change', () => changes++);
    const rows = all('.mn-list-item');
    expect(list.getAttribute('aria-multiselectable')).toBe('true');
    click(rows[1]!);
    click(rows[3]!, { shiftKey: true });
    expect([handle.getValue(), changes]).toEqual([['Two', 'Three', 'Four'], 2]);
    click(rows[2]!);
    expect(handle.getValue()).toEqual(['Two', 'Four']);
    rows[4]!.focus();
    key(rows[4]!, ' ', { shiftKey: true });
    expect(handle.getValue()).toEqual(['Two', 'Three', 'Four', 'Five']);
    key(rows[4]!, 'a', { ctrlKey: true });
    expect(handle.getValue().length).toBe(5);
    key(rows[4]!, 'a', { metaKey: true });
    expect([handle.getValue(), changes]).toEqual([[], 6]);

    list.setAttribute('data-mn-selection-required', '');
    click(rows[0]!);
    click(rows[0]!);
    expect([handle.getValue(), changes]).toEqual([['One'], 7]);
  });

  test('a control in a row does its own thing, and the rows of native controls are left to the browser', () => {
    const list = put(`<div class="mn-list" data-mn-selectable data-mn-multiple aria-label="Songs">
      ${row('Mix', '', '<button type="button" id="play">Play</button>')}
      <button type="button" class="mn-list-item"><span class="mn-list-item-headline">Radio</span></button>
      <label class="mn-list-item"><span class="mn-list-item-headline">Podcast</span><span class="mn-checkbox"><input type="checkbox"></span></label></div>`);
    const handle = enhanceList(list);
    one('#play').click();
    one('label.mn-list-item input').click();
    expect([handle.getValue(), one('label.mn-list-item').hasAttribute('role')]).toEqual([[], false]);
    one('button.mn-list-item').click();
    expect(handle.getValue()).toEqual(['Radio']);
    // The browser presses a button with these keys on its own
    key(one('button.mn-list-item'), 'Enter');
    expect(handle.getValue()).toEqual(['Radio']);
  });

  test('of a list of actions, the Tab key stops at one, and the arrows go from one to the next', () => {
    const list = put(`<ul class="mn-list" data-mn-arrows aria-label="Files">
      <li><a class="mn-list-item" href="#a"><span class="mn-list-item-headline">Budget</span></a><button type="button" id="more">More</button></li>
      <li><a class="mn-list-item" href="#b"><span class="mn-list-item-headline">Notes</span></a></li></ul>`);
    enhanceAll(document.body);
    expect([list.getAttribute('role'), all('a, button').map((el) => el.getAttribute('tabindex'))]).toEqual([null, ['0', '-1', '-1']]);
    one('a').focus();
    key(one('a'), 'ArrowRight');
    expect(document.activeElement!.id).toBe('more');
    key(document.activeElement!, 'ArrowDown');
    expect(focused()).toBe('Notes');
    key(document.activeElement!, 'b');
    expect(focused()).toBe('Budget');
  });

  test('a form gets the values, and rows that arrive later can be chosen', async () => {
    const form = put(`<form><div class="mn-list" data-mn-selectable data-mn-name="folder" aria-label="Folders">${row('Inbox', 'data-mn-selected')}${row('Sent')}</div></form>`) as HTMLFormElement;
    const handle = enhanceList(one('.mn-list'));
    const sent = () => new FormData(form).getAll('folder');
    one('.mn-list-item:nth-child(2)').insertAdjacentHTML('afterend', row('Spam'));
    await wait();
    expect([states('.mn-list-item', 'role'), sent()]).toEqual([['option', 'option', 'option'], ['Inbox']]);
    click(all('.mn-list-item')[2]!);
    expect(sent()).toEqual(['Spam']);
    form.reset();
    await wait();
    expect([sent(), handle.getValue()]).toEqual([['Inbox'], ['Inbox']]);
  });

  test('what the page has asked for waits for its row, and one that is hidden still counts', async () => {
    const list = put(`<div class="mn-list" data-mn-selectable data-mn-multiple aria-label="Photos">${row('One')}${row('Two')}${row('Three')}</div>`);
    const handle = enhanceList(list);
    handle.setValue(['One', 'Four']);
    expect(handle.getValue()).toEqual(['One']);
    list.insertAdjacentHTML('beforeend', row('Four'));
    await wait();
    expect(handle.getValue()).toEqual(['One', 'Four']);

    // As a search that leaves out some of them
    const [first, second, third, fourth] = all('.mn-list-item') as [HTMLElement, HTMLElement, HTMLElement, HTMLElement];
    first.hidden = true;
    third.hidden = true;
    key(second, 'a', { ctrlKey: true });
    expect(handle.getValue()).toEqual(['One', 'Two', 'Four']);
    key(fourth, 'a', { ctrlKey: true });
    expect(handle.getValue()).toEqual(['One']);
    click(second);
    click(fourth, { shiftKey: true });
    expect([handle.getValue(), third.getAttribute('aria-selected')]).toEqual([['One', 'Two', 'Four'], 'false']);
  });

  test('once undone it is a plain list again, which still shows what was chosen', () => {
    const list = put(`<div class="mn-list" data-mn-selectable data-mn-multiple aria-label="Photos">${row('One')}${row('Two')}</div>`);
    const before = list.outerHTML;
    const undo = enhanceList(list);
    click(all('.mn-list-item')[1]!);
    undo();
    expect([list.getAttribute('role'), all('[role], [aria-selected], [tabindex]').length, states('.mn-list-item', 'data-mn-selected')]).toEqual([null, 0, [null, '']]);
    click(all('.mn-list-item')[0]!);
    all('.mn-list-item')[1]!.removeAttribute('data-mn-selected');
    expect(list.outerHTML).toBe(before);
  });
});
