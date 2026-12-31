import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { enhanceSlider, type SliderDetail } from '../packages/core/src/index.ts';
import { kebabCase, readOptions } from '../packages/core/src/options.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window();
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLInputElement: win.HTMLInputElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
    CSS: undefined,
  });
});

afterEach(async () => {
  await win.happyDOM.close();
});

const put = (html: string): HTMLElement => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};
const key = (el: Element, name: string, init: KeyboardEventInit = {}): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init });
  el.dispatchEvent(event);
  return event;
};
const parts = (el: Element) => Array.from(el.children, (child) => child.className || child.tagName);

describe('Slider around a native range', () => {
  test('draws what is missing, and takes it away when it is removed', () => {
    const el = put('<div class="mn-slider"><input type="range" value="30" aria-label="Volume"></div>');
    const slider = enhanceSlider(el);
    expect(parts(el)).toEqual(['mn-slider-track', 'mn-slider-handle', 'mn-slider-bubble', 'INPUT']);
    expect([el.style.getPropertyValue('--_pct'), el.querySelector('.mn-slider-bubble')!.textContent]).toEqual(['30.00%', '30']);
    slider();
    expect(parts(el)).toEqual(['INPUT']);
  });

  test('leaves alone the parts that the page has written', () => {
    const el = put(
      '<div class="mn-slider"><div class="mn-slider-track"></div><div class="mn-slider-handle"></div><input type="range"></div>',
    );
    const slider = enhanceSlider(el);
    expect(parts(el)).toEqual(['mn-slider-track', 'mn-slider-handle', 'INPUT']);
    slider();
    expect(parts(el)).toEqual(['mn-slider-track', 'mn-slider-handle', 'INPUT']);
  });

  test('its options reach the input, and its callbacks say the value', () => {
    const el = put('<div class="mn-slider"><input type="range" aria-label="Price"></div>');
    const input = el.querySelector('input')!;
    const seen: Array<[string, SliderDetail]> = [];
    const slider = enhanceSlider(el, {
      min: 10,
      max: 60,
      step: 5,
      value: 20,
      name: 'price',
      formatValue: (value) => `€${value}`,
      onInput: (detail) => seen.push(['input', detail]),
      onChange: (detail) => seen.push(['change', detail]),
    });
    expect([input.min, input.max, input.step, input.value, input.name]).toEqual(['10', '60', '5', '20', 'price']);
    expect([el.querySelector('.mn-slider-bubble')!.textContent, input.getAttribute('aria-valuetext')]).toEqual(['€20', '€20']);
    input.value = '35';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen).toEqual([
      ['input', { value: 35 }],
      ['change', { value: 35 }],
    ]);
    expect([slider.getValue(), input.getAttribute('aria-valuetext')]).toEqual([35, '€35']);
    slider.setValue(50);
    expect([input.value, seen.length]).toEqual(['50', 2]);
    slider();
  });

  test('aria-disabled stops the keys, but not leaving it', () => {
    const el = put('<div class="mn-slider" aria-disabled="true"><input type="range"></div>');
    const input = el.querySelector('input')!;
    const slider = enhanceSlider(el);
    expect([key(input, 'ArrowRight').defaultPrevented, key(input, 'Tab').defaultPrevented]).toEqual([true, false]);
    el.removeAttribute('aria-disabled');
    expect(key(input, 'ArrowRight').defaultPrevented).toBe(false);
    slider();
  });

  test('a track without an input is only a drawing', () => {
    const el = put('<div class="mn-slider" aria-hidden="true"><div class="mn-slider-track"></div></div>');
    const html = el.innerHTML;
    enhanceSlider(el)();
    expect(el.innerHTML).toBe(html);
  });
});

describe('Slider with its own handles', () => {
  test('everything can be written in the HTML', () => {
    const el = put(`
      <div class="mn-slider" data-mn-mode="range" data-mn-min="0" data-mn-max="50" data-mn-step="5"
        data-mn-value-start="10" data-mn-value-end="30" data-mn-ticks aria-label="Price"></div>`);
    const slider = enhanceSlider(el);
    expect(slider.getValue()).toEqual([10, 30]);
    expect([el.getAttribute('role'), el.querySelectorAll('.mn-slider-ticks').length]).toEqual(['group', 2]);
    const [low, high] = Array.from(el.querySelectorAll('[role="slider"]')) as [Element, Element];
    key(low, 'End');
    expect(slider.getValue()).toEqual([30, 30]);
    key(high, 'ArrowRight');
    expect(slider.getValue()).toEqual([30, 35]);
    slider();
    expect([el.children.length, el.querySelectorAll('[role="slider"]').length]).toEqual([0, 0]);
  });

  test('its text is what screen readers say', () => {
    const el = put('<div class="mn-slider" aria-label="Balance"></div>');
    const slider = enhanceSlider(el, { mode: 'centered', min: -50, max: 50, value: 5, formatValue: (value) => (value > 0 ? `+${value}` : `${value}`) });
    const thumb = el.querySelector('[role="slider"]')!;
    expect([thumb.getAttribute('aria-label'), thumb.getAttribute('aria-valuetext'), thumb.textContent]).toEqual(['Balance', '+5', '+5']);
    slider();
  });

  test('it can be disabled and enabled while it is on the page', async () => {
    const el = put('<div class="mn-slider" data-mn-mode="centered" data-mn-value="20" aria-disabled="true"></div>');
    const slider = enhanceSlider(el);
    const thumb = el.querySelector<HTMLElement>('[role="slider"]')!;
    key(thumb, 'ArrowRight');
    expect([thumb.tabIndex, thumb.getAttribute('aria-disabled'), slider.getValue()]).toEqual([-1, 'true', 20]);
    el.setAttribute('aria-disabled', 'false');
    await wait();
    key(thumb, 'ArrowRight');
    expect([thumb.tabIndex, thumb.getAttribute('aria-disabled'), slider.getValue()]).toEqual([0, 'false', 21]);
    slider();
  });
});

describe('Options in the HTML', () => {
  test('a name in JavaScript is the same name in the HTML', () => {
    expect(['valueStart', 'is24h', 'min', 'maxResults'].map(kebabCase)).toEqual(['value-start', 'is-24h', 'min', 'max-results']);
  });

  test('the call goes first, then the HTML, then what it does by default', () => {
    const el = put('<div data-mn-step="5" data-mn-max="no" data-mn-loop="false" data-mn-ticks data-mn-mode="range"></div>');
    interface Options {
      min?: number;
      max?: number;
      step?: number;
      value?: number;
      loop?: boolean;
      ticks?: boolean;
      mode?: string;
      name?: string;
    }
    const given = readOptions(
      el,
      { step: 2, mode: undefined } as Options,
      { min: 0, max: 100, step: 1, value: Number, loop: true, ticks: false, mode: 'standard', name: String },
      'mn',
    );
    expect(given).toEqual({ min: 0, max: 100, step: 2, value: undefined, loop: false, ticks: true, mode: 'range', name: undefined });
  });
});
