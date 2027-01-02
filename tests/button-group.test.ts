/** Buttons that go together: what is chosen, the keys, and the room that a pressed one takes from the others. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { type ButtonGroupDetail, configureMoni, enhanceButtonGroup } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { wait } from './helpers/wait.ts';

let win: Window;
let reduced = false;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  reduced = false;
  win.matchMedia = ((query: string) => ({ matches: reduced && query.includes('reduced-motion'), addEventListener() {}, removeEventListener() {} })) as never;
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {}, labels: {} });
});

afterEach(async () => {
  await win.happyDOM.close();
});

const all = (selector = '.mn-button') => Array.from(document.querySelectorAll<HTMLElement>(selector));
const states = (attribute: string) => all().map((el) => el.getAttribute(attribute));
const group = (attributes: string, ...buttons: string[]): HTMLElement => {
  document.body.innerHTML = `<div class="mn-button-group" ${attributes}>${buttons.map((b) => (b.startsWith('<') ? b : `<button class="mn-button">${b}</button>`)).join('')}</div>`;
  return document.body.firstElementChild as HTMLElement;
};
const button = (text: string, attributes = '') => `<button class="mn-button" ${attributes}>${text}</button>`;
const key = (el: Element, name: string, type = 'keydown') => el.dispatchEvent(new KeyboardEvent(type, { key: name, bubbles: true, cancelable: true }));

describe('Button group · what is chosen', () => {
  test('one alone: they are radio buttons, whatever the page wrote', () => {
    const el = group('data-mn-variant="connected"', button('Day', 'aria-pressed="true"'), button('Week', 'aria-pressed="false"'), button('Month', 'value="m"'));
    const heard: Array<Omit<ButtonGroupDetail, 'button'> & { button: string }> = [];
    let given: ButtonGroupDetail | undefined;
    const handle = enhanceButtonGroup(el, { onChange: (detail) => (given = detail) });
    el.addEventListener('change', (event) => {
      const { detail } = event as CustomEvent<ButtonGroupDetail>;
      expect(detail === given).toBe(true);
      heard.push({ ...detail, button: detail.button.textContent! });
    });
    expect([el.getAttribute('role'), states('role'), states('aria-checked'), states('aria-pressed')]).toEqual([
      'radiogroup',
      ['radio', 'radio', 'radio'],
      ['true', 'false', 'false'],
      [null, null, null],
    ]);
    all()[2]!.click();
    all()[2]!.click();
    expect(heard).toEqual([
      { button: 'Month', pressed: true, values: ['m'] },
      { button: 'Month', pressed: false, values: [] },
    ]);
    el.setAttribute('data-mn-selection-required', '');
    handle.setValue('Day');
    all()[0]!.click();
    expect([handle.getValue(), heard.length]).toEqual([['Day'], 2]);
  });

  test('several: buttons that stay pressed', async () => {
    const el = group('data-mn-multiple', button('Bold', 'aria-pressed="true"'), 'Italic', 'Underline');
    const handle = enhanceButtonGroup(el);
    all()[2]!.click();
    expect([el.getAttribute('role'), states('role'), states('aria-pressed'), handle.getValue()]).toEqual([
      'group',
      [null, null, null],
      ['true', 'false', 'true'],
      ['Bold', 'Underline'],
    ]);
    // The page changes its mind
    el.removeAttribute('data-mn-multiple');
    el.setAttribute('data-mn-selectable', '');
    await wait();
    expect([el.getAttribute('role'), states('role'), states('aria-pressed')]).toEqual(['radiogroup', ['radio', 'radio', 'radio'], [null, null, null]]);
  });

  test('actions are not chosen, nor what opens something or leads somewhere', () => {
    const plain = group('', 'Copy', button('Mute', 'aria-pressed="false"'));
    enhanceButtonGroup(plain);
    all()[0]!.click();
    all()[1]!.click();
    expect([plain.getAttribute('role'), states('aria-pressed'), states('role')]).toEqual(['group', [null, 'false'], [null, null]]);

    const off = group('data-mn-variant="connected" data-mn-selectable="false"', 'Open', 'Copy');
    enhanceButtonGroup(off);
    all()[0]!.click();
    expect([off.getAttribute('role'), states('aria-checked')]).toEqual(['group', [null, null]]);

    const mixed = group('data-mn-variant="connected"', 'List', '<a class="mn-button" href="#map">Map</a>', button('More', 'popovertarget="menu"'));
    const handle = enhanceButtonGroup(mixed);
    for (const el of all()) el.dispatchEvent(new Event('click', { bubbles: true, cancelable: true }));
    expect([states('role'), handle.getValue()]).toEqual([['radio', null, null], ['List']]);
  });

  test('one that is off is not chosen, and a role that the page gives stays', () => {
    const el = group('data-mn-variant="connected" role="toolbar"', 'A', button('B', 'disabled'), button('C', 'aria-disabled="true"'));
    const handle = enhanceButtonGroup(el);
    for (const b of all()) b.dispatchEvent(new Event('click', { bubbles: true }));
    expect([handle.getValue(), el.getAttribute('role')]).toEqual([['A'], 'toolbar']);
  });

  test('one stop of the Tab key, in the chosen one, and any arrow inside', () => {
    const el = group('data-mn-variant="connected" data-mn-orientation="vertical"', 'A', button('B', 'aria-pressed="true"'), 'C');
    enhanceButtonGroup(el);
    expect(states('tabindex')).toEqual(['-1', '0', '-1']);
    all()[1]!.focus();
    key(all()[1]!, 'ArrowDown');
    expect(document.activeElement?.textContent).toBe('C');
    key(all()[2]!, 'ArrowRight');
    expect(document.activeElement?.textContent).toBe('A');
    key(all()[0]!, 'End');
    expect([document.activeElement?.textContent, states('tabindex')]).toEqual(['C', ['-1', '-1', '0']]);
  });
});

describe('Button group · the pressed one takes room from the ones beside it', () => {
  const PADDING = 20;
  /** What each button gains or gives. */
  const moved = (side = '--_gx') => all().map((b) => b.style.getPropertyValue(side));
  const measure = (...widths: number[]) =>
    all().forEach((b, i) => {
      Object.defineProperty(b, 'offsetWidth', { configurable: true, value: widths[i] });
      Object.defineProperty(b, 'offsetHeight', { configurable: true, value: 40 });
      b.style.paddingInlineStart = `${PADDING}px`;
    });
  const press = (i: number, more: PointerEventInit = {}) => all()[i]!.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse', ...more }));
  const release = () => window.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));

  test('a 15%, only from its neighbors, and nothing is left behind', () => {
    const el = group('', 'A', 'B', 'C', 'D', 'E');
    measure(100, 120, 80, 140, 100);
    const stop = enhanceButtonGroup(el);
    press(2);
    expect(moved()).toEqual(['', '-6px', '12px', '-6px', '']);
    release();
    expect(moved()).toEqual(['', '', '', '', '']);
    press(0);
    expect(moved()).toEqual(['15px', '-15px', '', '', '']);
    press(4);
    expect(moved()).toEqual(['', '', '', '-15px', '15px']);
    stop();
    expect(moved()).toEqual(['', '', '', '', '']);
  });

  test('a neighbor gives at most the room around its text, and an icon what is beyond itself', () => {
    enhanceButtonGroup(group('', 'A', 'B'));
    measure(800, 60);
    press(0);
    expect(moved()).toEqual(['40px', '-40px']);

    enhanceButtonGroup(group('', 'A', 'B'));
    measure(200, 40);
    all()[1]!.style.paddingInlineStart = '0px';
    press(0);
    expect(moved()).toEqual(['12px', '-12px']);
  });

  test('flexible items trade flex-grow and restore their original weight', () => {
    const el = group('', 'A', 'B', 'C', 'D');
    measure(60, 60, 60, 120);
    all().forEach((b, i) => {
      b.style.flex = `${i === 3 ? 2 : 1} 1 0px`;
    });
    enhanceButtonGroup(el);
    press(1);
    expect(all().map((b) => Number(b.style.flexGrow))).toEqual([0.925, 1.15, 0.925, 2]);
    expect(moved()).toEqual(['', '', '', '']);
    release();
    expect(all().map((b) => b.style.flexGrow)).toEqual(['1', '1', '1', '2']);
    press(3);
    expect(all().map((b) => Number(b.style.flexGrow))).toEqual([1, 1, 0.7, 2.3]);
    release();
    expect(all().map((b) => b.style.flexGrow)).toEqual(['1', '1', '1', '2']);
  });

  test('in a column it is the height', () => {
    enhanceButtonGroup(group('data-mn-orientation="vertical"', 'A', 'B', 'C'));
    measure(100, 100, 100);
    press(1);
    expect([moved('--_gy'), moved()]).toEqual([
      ['-3px', '6px', '-3px'],
      ['', '', ''],
    ]);
  });

  test('with the keyboard too, until the key goes up or the focus leaves', () => {
    enhanceButtonGroup(group('', 'A', 'B'));
    measure(100, 100);
    const [a, b] = all() as [HTMLElement, HTMLElement];
    a.focus();
    key(a, 'Enter');
    expect(moved()).toEqual(['15px', '-15px']);
    key(a, 'Enter', 'keyup');
    expect(moved()).toEqual(['', '']);
    key(a, ' ');
    b.focus();
    expect(moved()).toEqual(['', '']);
  });

  test('not in a connected group, nor with less motion, nor with another button of the mouse', () => {
    enhanceButtonGroup(group('data-mn-variant="connected"', 'A', 'B'));
    measure(100, 100);
    press(0);
    expect(moved()).toEqual(['', '']);

    enhanceButtonGroup(group('', 'A', button('B', 'disabled')));
    measure(100, 100);
    press(0, { button: 2 });
    press(1);
    expect(moved()).toEqual(['', '']);
    reduced = true;
    press(0);
    expect(moved()).toEqual(['', '']);
  });
});
