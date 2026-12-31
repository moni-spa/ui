/** The web components as someone uses them: attributes, properties, events and forms. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, dataAttr } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import * as elements from '../packages/elements/src/index.ts';
import { defineElements, defineSwitch, ELEMENT_KEYS } from '../packages/elements/src/index.ts';
import { installElementInternals, internalsOf, sentBy } from './helpers/element-internals.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
  installElementInternals(win);
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    customElements: win.customElements,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    FocusEvent: win.FocusEvent,
    FormData: win.FormData,
    MutationObserver: win.MutationObserver,
    matchMedia: win.matchMedia.bind(win),
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
    cancelAnimationFrame: win.cancelAnimationFrame.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

afterEach(async () => {
  await win.happyDOM.close();
});

/**
 * Writes `html` in the page and returns its first `tag`. It goes through a loose element because happy-dom
 * connects each element before its children; browsers do it once the whole text is parsed.
 */
function put<K extends keyof HTMLElementTagNameMap>(tag: K, html: string): HTMLElementTagNameMap[K] {
  const loose = document.createElement('div');
  loose.innerHTML = html;
  document.body.replaceChildren(...loose.childNodes);
  return document.querySelector(tag)!;
}

test('a shape, a wait and a ring take their size from an attribute, and give it back', () => {
  defineElements();
  for (const tag of ['mn-shape', 'mn-loading-indicator', 'mn-progress'] as const) {
    const el = put(tag, `<${tag} size="72px"></${tag}>`);
    expect(el.style.getPropertyValue('--_size')).toBe('72px');
    el.size = '4rem';
    expect(el.style.getPropertyValue('--_size')).toBe('4rem');
    el.size = null;
    expect(el.style.getPropertyValue('--_size')).toBe('');
  }
});

function record(el: HTMLElement): Array<{ type: string; detail: unknown }> {
  const seen: Array<{ type: string; detail: unknown }> = [];
  for (const type of ['input', 'change']) {
    el.addEventListener(type, (e) => seen.push({ type, detail: (e as CustomEvent).detail ?? null }));
  }
  return seen;
}

/** What the browser does when the form is reset, a `<fieldset>` is disabled or the page is restored. */
const browser = (el: HTMLElement) =>
  el as unknown as {
    formResetCallback: () => void;
    formDisabledCallback: (off: boolean) => void;
    formStateRestoreCallback: (state: string) => void;
  };

/** Off, but the keyboard still goes through it. */
const isOff = (el: Element) => el.getAttribute('aria-disabled') === 'true';
const day = (root: HTMLElement, n: number) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.mn-date-picker-cell:not([data-mn-outside])')).find(
    (c) => c.textContent === String(n),
  )!;

const OPTIONS = `
  <input name="country">
  <div class="mn-listbox">
    <div class="mn-option" data-mn-value="cl">Chile</div>
    <div class="mn-option" data-mn-value="pe">Perú</div>
  </div>`;

describe('Registration', () => {
  test('each element has a function of its own that registers only that one', () => {
    expect(defineSwitch()).toBe('mn-switch');
    expect(defineSwitch({ prefix: 'acme' })).toBe('acme-switch');
    expect(customElements.get('mn-switch')).not.toBe(customElements.get('acme-switch'));
    expect(ELEMENT_KEYS.filter((key) => customElements.get(`mn-${key}`))).toEqual(['switch']);
    // Again, without harm
    expect(defineSwitch()).toBe('mn-switch');
    expect(defineElements({ include: ['switch', 'icon'] })).toEqual(['mn-icon']);
  });

  test('every element is exported by its name', () => {
    const names = ELEMENT_KEYS.map((key) => `define${key.replace(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase())}`);
    expect(names.filter((name) => typeof (elements as Record<string, unknown>)[name] !== 'function')).toEqual([]);
  });

  test('nothing happens on a server', () => {
    const { HTMLElement: El, customElements: registry } = globalThis;
    Object.assign(globalThis, { HTMLElement: undefined, customElements: undefined });
    expect(defineElements()).toEqual([]);
    expect(defineSwitch()).toBe('mn-switch');
    Object.assign(globalThis, { HTMLElement: El, customElements: registry });
  });
});

describe('Attributes and properties', () => {
  test('every attribute has a property, so frameworks can bind either', () => {
    defineElements();
    const missing: string[] = [];
    for (const key of ELEMENT_KEYS) {
      const type = customElements.get(`mn-${key}`)! as CustomElementConstructor & { observedAttributes: string[] };
      const el = document.createElement(`mn-${key}`);
      for (const attr of type.observedAttributes) {
        const prop = attr.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
        if (attr !== 'aria-label' && attr !== 'defer-hydration' && !(prop in el)) missing.push(`${key}.${prop}`);
      }
    }
    expect(missing).toEqual([]);
  });

  test('properties read and write their attribute, with its type', async () => {
    defineElements();
    const progress = put('mn-progress', '<mn-progress value="30"></mn-progress>');
    expect([progress.value, progress.max, progress.wavy]).toEqual([30, 100, false]);
    progress.wavy = true;
    expect(progress.classList.contains('mn-progress-wavy')).toBe(true);
    // Vue and Angular write `false`, which as an attribute would mean the opposite
    progress.wavy = false;
    expect(progress.hasAttribute('wavy')).toBe(false);
    progress.value = null;
    expect(progress.hasAttribute('data-mn-indeterminate')).toBe(true);
    progress.value = 60;
    await wait();
    expect(progress.getAttribute('aria-valuenow')).toBe('60');

    const picker = put('mn-time-picker', '<mn-time-picker is-24h></mn-time-picker>');
    expect(picker.is24h).toBe(true);
    picker.is24h = false;
    expect(picker.querySelector('.mn-time-picker-period')).not.toBeNull();
  });

  test('properties given before the element is registered count', () => {
    document.body.innerHTML = '<mn-switch></mn-switch><mn-date-picker></mn-date-picker>';
    const toggle = document.querySelector('mn-switch')!;
    const picker = document.querySelector('mn-date-picker')!;
    Object.assign(toggle, { checked: true });
    Object.assign(picker, { value: '2026-03-15' });
    defineElements();
    customElements.upgrade(document.body);
    // happy-dom puts an upgraded element in place of the old one; browsers keep it and its properties
    const upgraded = document.createElement('mn-switch');
    Object.defineProperty(upgraded, 'checked', { value: true, configurable: true, writable: true });
    document.body.append(upgraded);
    expect(Object.hasOwn(upgraded, 'checked')).toBe(false);
    expect(upgraded.querySelector('input')!.checked).toBe(true);
  });

  test('moving an element keeps what the user chose', () => {
    defineElements();
    document.body.innerHTML = '<div id="a"><mn-date-picker value="2026-03-15"></mn-date-picker></div><div id="b"></div>';
    const picker = document.querySelector('mn-date-picker')!;
    day(picker, 20).click();
    document.getElementById('b')!.append(picker);
    expect(picker.value).toBe('2026-03-20');
    expect(picker.querySelector('[aria-selected="true"]')!.textContent).toBe('20');
  });
});

describe('Forms', () => {
  test('the date picker sends its day, checks its limits and goes back on reset', () => {
    defineElements();
    const picker = put(
      'mn-date-picker',
      '<form><mn-date-picker name="day" value="2026-03-15" min="2026-03-10" max="2026-03-20" required></mn-date-picker></form>',
    );
    expect(sentBy(picker)).toBe('day=2026-03-15');
    expect([isOff(day(picker, 9)), isOff(day(picker, 10))]).toEqual([true, false]);

    const seen = record(picker);
    day(picker, 18).click();
    expect(sentBy(picker)).toBe('day=2026-03-18');
    expect(seen.map((e) => e.type)).toEqual(['input', 'change']);

    picker.value = '2026-04-01';
    expect(picker.checkValidity()).toBe(false);
    expect(picker.validity.rangeOverflow).toBe(true);
    picker.value = '';
    expect(internalsOf(picker).flags).toEqual({ valueMissing: true });
    browser(picker).formResetCallback();
    expect([picker.value, sentBy(picker), picker.checkValidity()]).toEqual(['2026-03-15', 'day=2026-03-15', true]);
    expect(seen).toHaveLength(2);
  });

  test('a range of dates sends each end under its name', () => {
    defineElements();
    const picker = put(
      'mn-date-picker',
      '<mn-date-picker mode="range" name="trip" name-start="from" name-end="to" value-start="2026-03-10" value-end="2026-03-12"></mn-date-picker>',
    );
    expect(sentBy(picker)).toBe('from=2026-03-10&to=2026-03-12');
    const seen = record(picker);
    day(picker, 16).click();
    expect([picker.value, picker.valueStart, seen.map((e) => e.type)]).toEqual(['', '2026-03-16', ['input']]);
    day(picker, 14).click();
    expect(picker.value).toBe('2026-03-14/2026-03-16');
    expect(seen.at(-1)!.type).toBe('change');

    // One end at a time, as a framework does
    picker.value = '';
    picker.valueStart = '2026-05-01';
    picker.valueEnd = '2026-05-04';
    expect(sentBy(picker)).toBe('from=2026-05-01&to=2026-05-04');
  });

  test('time picker, scroll field and button group send their value', async () => {
    defineElements();
    const time = put('mn-time-picker', '<mn-time-picker name="at" value="18:45"></mn-time-picker>');
    expect(sentBy(time)).toBe('at=18:45');
    time.querySelector<HTMLElement>('.mn-time-picker-period button')!.click();
    expect(sentBy(time)).toBe('at=06:45');
    browser(time).formResetCallback();
    expect(sentBy(time)).toBe('at=18:45');

    const field = put('mn-scroll-field', '<mn-scroll-field name="size" items="S,M,L" value="M"></mn-scroll-field>');
    expect(sentBy(field)).toBe('size=M');
    const seen = record(field);
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await wait(40);
    expect(sentBy(field)).toBe('size=L');
    expect(seen).toEqual([{ type: 'change', detail: { index: 2, value: 'L' } }]);

    const group = put(
      'mn-button-group',
      `<mn-button-group name="view" variant="connected">
        <button class="mn-button" value="day" aria-pressed="true">Day</button><button class="mn-button" value="week">Week</button>
      </mn-button-group>`,
    );
    expect(sentBy(group)).toBe('view=day');
    const inGroup = record(group);
    group.querySelectorAll('button')[1]!.click();
    expect([group.value, sentBy(group), inGroup.length]).toEqual(['week', 'view=week', 1]);
    browser(group).formResetCallback();
    expect(sentBy(group)).toBe('view=day');
  });

  test('the combobox sends the value of the option, once per choice', () => {
    defineElements();
    const box = put('mn-combobox', `<mn-combobox name="country" value="cl" required>${OPTIONS}</mn-combobox>`);
    const input = box.querySelector('input')!;
    expect([input.value, box.value, sentBy(box)]).toEqual(['Chile', 'cl', 'country=cl']);
    const seen = record(box);
    input.focus();
    box.querySelectorAll<HTMLElement>('.mn-option')[1]!.click();
    input.blur();
    expect([box.value, sentBy(box)]).toEqual(['pe', 'country=pe']);
    expect(seen).toEqual([
      { type: 'change', detail: { value: 'pe', label: 'Perú', values: ['pe'], labels: ['Perú'] } },
    ]);
    box.value = '';
    expect(internalsOf(box).flags).toEqual({ valueMissing: true });
    browser(box).formResetCallback();
    expect(sentBy(box)).toBe('country=cl');

    // The name can also be the one of the input
    const inner = put('mn-combobox', `<mn-combobox value="pe">${OPTIONS}</mn-combobox>`);
    expect(sentBy(inner)).toBe('country=pe');
    const many = put('mn-combobox', `<mn-combobox name="to" multiple>${OPTIONS}</mn-combobox>`);
    many.values = ['pe', 'cl'];
    expect(sentBy(many)).toBe('to=cl&to=pe');
  });

  test('the combobox and the select make their field and their list with what is inside, and leave it as it was', async () => {
    defineElements();
    for (const tag of ['mn-combobox', 'mn-select'] as const) {
      const el = put(tag, `<${tag} name="country" label="Country" value="pe"><div role="option" data-mn-value="cl">Chile</div><div class="mn-option" data-mn-value="pe">Perú</div></${tag}>`);
      const shown = () => el.querySelector('input')?.value ?? el.querySelector('.mn-select-value')!.textContent;
      const offered = () => [...el.querySelectorAll('.mn-listbox > [role="option"]')].map((option) => option.textContent);
      expect([el.children.length, el.querySelector('.mn-field-label')!.textContent]).toEqual([2, 'Country']);
      expect([shown(), sentBy(el), offered()]).toEqual(['Perú', 'country=pe', ['Chile', 'Perú']]);

      // One that a framework adds later goes with the rest
      el.append(Object.assign(document.createElement('div'), { className: 'mn-option', textContent: 'Cuba' }));
      await wait();
      expect([el.children.length, offered()]).toEqual([2, ['Chile', 'Perú', 'Cuba']]);

      el.options = [{ value: 'pe', label: 'Peru' }, { value: 'uy', label: 'Uruguay', disabled: true }, 'Bolivia'];
      await wait();
      expect([shown(), el.value, offered()]).toEqual(['Peru', 'pe', ['Peru', 'Uruguay', 'Bolivia']]);
      expect(el.querySelector('[data-mn-value="uy"]')!.getAttribute('aria-disabled')).toBe('true');
      el.options = null;
      await wait();
      expect([shown(), offered()]).toEqual(['Perú', ['Chile', 'Perú', 'Cuba']]);

      el.remove();
      expect([...el.children].map((child) => [child.className, child.textContent])).toEqual([['mn-option', 'Chile'], ['mn-option', 'Perú'], ['mn-option', 'Cuba']]);
      document.body.append(el);
      expect([shown(), el.children.length, offered()]).toEqual(['Perú', 2, ['Chile', 'Perú', 'Cuba']]);
    }
  });

  test('what the user writes in a combobox stays while its options arrive, and a button empties it', async () => {
    defineElements();
    const box = put('mn-combobox', '<mn-combobox name="city" label="City" filter-mode="none" clearable></mn-combobox>');
    const input = box.querySelector('input')!;
    const clear = box.querySelector<HTMLButtonElement>('[data-mn-clear]')!;
    expect([clear.hidden, clear.getAttribute('aria-label'), input.getAttribute('aria-label')]).toEqual([true, 'Clear', 'City']);
    input.focus();
    input.value = 'ma';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    box.options = [{ value: 'mad', label: 'Madrid' }, { value: 'agp', label: 'Málaga' }];
    await wait();
    expect([input.value, clear.hidden, box.querySelectorAll('.mn-option:not([hidden])').length]).toEqual(['ma', false, 2]);
    box.querySelector<HTMLElement>('[data-mn-value="agp"]')!.click();
    expect([input.value, box.value, sentBy(box)]).toEqual(['Málaga', 'agp', 'city=agp']);
    clear.click();
    expect([input.value, box.value, clear.hidden]).toEqual(['', '', true]);

    // In a field of the page, next to what it already has
    const own = put('mn-date-field', '<mn-date-field clearable><div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" aria-label="Day" value="2026-03-15"></div></div></mn-date-field>');
    expect([...own.querySelectorAll('.mn-field-box button')].map((button) => button.getAttribute('aria-label'))).toEqual(['Clear', 'Choose date']);
    own.clearable = false;
    expect(own.querySelectorAll('.mn-field-box button')).toHaveLength(1);
  });

  test('a combobox that is turned off closes its list, and does not open until it is on again', async () => {
    defineElements();
    const box = put('mn-combobox', `<mn-combobox name="country" label="Country" value="cl">${OPTIONS}</mn-combobox>`);
    const input = box.querySelector('input')!;
    const isOpen = () => input.getAttribute('aria-expanded') === 'true';
    input.focus();
    expect(isOpen()).toBe(true);
    box.disabled = true;
    await wait();
    expect([isOpen(), input.value]).toEqual([false, 'Chile']);
    box.disabled = false;
    input.readOnly = true;
    input.click();
    expect(isOpen()).toBe(false);
    input.readOnly = false;
    input.click();
    expect(isOpen()).toBe(true);
    box.querySelectorAll<HTMLElement>('.mn-option')[1]!.click();
    expect(sentBy(box)).toBe('country=pe');
  });

  test('a group with a value is one to choose from, and keeps it when something else changes', () => {
    defineElements();
    const roles = (el: HTMLElement) => [el.getAttribute('role'), ...Array.from(el.querySelectorAll('button'), (b) => `${b.getAttribute('role')} ${b.getAttribute('aria-checked')}`)];
    for (const [tag, item] of [['mn-button-group', 'mn-button'], ['mn-chip-set', 'mn-chip']] as const) {
      const inside = `<button type="button" class="${item}" value="s">S</button><button type="button" class="${item}" value="m">M</button>`;
      const given = put(tag, `<${tag} aria-label="Size" value="s">${inside}</${tag}>`);
      expect(roles(given)).toEqual(['radiogroup', 'radio true', 'radio false']);
      given.value = 'm';
      given.setAttribute('selection-required', '');
      expect([given.value, roles(given)]).toEqual(['m', ['radiogroup', 'radio false', 'radio true']]);
      browser(given).formResetCallback();
      expect(given.value).toBe('s');

      const empty = put(tag, `<${tag} aria-label="Size">${inside}</${tag}>`);
      empty.values = [];
      expect(roles(empty)).toEqual(['radiogroup', 'radio false', 'radio false']);
    }

    // The ones that only do something stay so, also when the form around them starts again
    const actions = put('mn-button-group', '<mn-button-group aria-label="Text"><button type="button" class="mn-button">Cut</button></mn-button-group>');
    actions.setAttribute('size', 'l');
    browser(actions).formResetCallback();
    expect(roles(actions)).toEqual(['group', 'null null']);
  });

  test('one slider for every kind', () => {
    defineElements();
    const single = put('mn-slider', '<mn-slider name="level" value="40" label="Level"></mn-slider>');
    expect(sentBy(single)).toBe('level=40');
    const input = single.querySelector('input')!;
    const seen = record(single);
    input.value = '55';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect([single.value, sentBy(single), single.style.getPropertyValue('--_pct')]).toEqual(['55', 'level=55', '55.00%']);
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen.map((e) => e.type)).toEqual(['input', 'change']);
    browser(single).formResetCallback();
    expect([single.value, sentBy(single)]).toEqual(['40', 'level=40']);

    const range = put('mn-slider', '<mn-slider mode="range" name="price" value-start="10" value-end="30" label="Price"></mn-slider>');
    expect(sentBy(range)).toBe('price=10&price=30');
    expect([range.getAttribute('role'), range.getAttribute('aria-label')]).toEqual(['group', 'Price']);
    const inRange = record(range);
    const [low] = range.querySelectorAll<HTMLElement>('[role="slider"]');
    low!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect([range.valueStart, range.value, sentBy(range)]).toEqual([11, '11/30', 'price=11&price=30']);
    expect(inRange).toEqual([
      { type: 'input', detail: { value: 30, start: 11, end: 30 } },
      { type: 'change', detail: { value: 30, start: 11, end: 30 } },
    ]);

    // From one kind to the other, with the same value
    range.mode = 'standard';
    expect([range.querySelectorAll('input').length, range.querySelectorAll('[role="slider"]').length]).toEqual([1, 0]);
    const up = put('mn-slider', '<mn-slider orientation="vertical" value="70" label="Volume"></mn-slider>');
    const thumb = up.querySelector('[role="slider"]')!;
    expect([thumb.getAttribute('aria-label'), thumb.getAttribute('aria-valuenow')]).toEqual(['Volume', '70']);
  });

  test('a <fieldset> disables its elements and enables them again', () => {
    defineElements();
    const toggle = put('mn-switch', '<mn-switch name="wifi"></mn-switch>');
    browser(toggle).formDisabledCallback(true);
    expect([toggle.disabled, toggle.querySelector('input')!.disabled]).toEqual([false, true]);
    browser(toggle).formDisabledCallback(false);
    expect(toggle.querySelector('input')!.disabled).toBe(false);

    const field = put('mn-scroll-field', '<mn-scroll-field disabled></mn-scroll-field>');
    expect(field.getAttribute('aria-disabled')).toBe('true');
    field.disabled = false;
    expect(field.hasAttribute('aria-disabled')).toBe(false);
  });

  test('the browser can give the value back', () => {
    defineElements();
    const toggle = put('mn-switch', '<mn-switch name="wifi" checked></mn-switch>');
    toggle.checked = false;
    const kept = internalsOf(toggle).state!;
    toggle.checked = true;
    browser(toggle).formStateRestoreCallback(kept);
    expect(toggle.checked).toBe(false);

    const range = put('mn-slider', '<mn-slider mode="range" name="price"></mn-slider>');
    browser(range).formStateRestoreCallback('15/35');
    expect(sentBy(range)).toBe('price=15&price=35');
  });

  test('an error written in the HTML stays, and the ones of the rules show only after a check', () => {
    defineElements();
    const error = dataAttr('error');
    expect(put('mn-switch', `<mn-switch ${error}></mn-switch>`).hasAttribute(error)).toBe(true);
    const toggle = put('mn-switch', '<mn-switch required></mn-switch>');
    expect(toggle.hasAttribute(error)).toBe(false);
    toggle.reportValidity();
    expect(toggle.hasAttribute(error)).toBe(true);
    toggle.checked = true;
    expect(toggle.hasAttribute(error)).toBe(false);
  });
});

describe('Frameworks', () => {
  test('an element waits until its framework has recognized the HTML of the server', () => {
    defineElements();
    const slider = put('mn-slider', '<mn-slider defer-hydration name="volume" value="20"></mn-slider>');
    expect([slider.childElementCount, slider.className]).toEqual([0, '']);
    // What is set meanwhile counts from the start
    slider.value = '70';
    slider.removeAttribute('defer-hydration');
    expect(slider.querySelector('input')!.value).toBe('70');
    expect([slider.valueAsNumber, sentBy(slider)]).toEqual([70, 'volume=70']);
    // Taken off twice, or on an element that has left the page, it does nothing
    const input = slider.querySelector('input');
    slider.removeAttribute('defer-hydration');
    expect(slider.querySelector('input')).toBe(input);
  });

  test('the content can change at any time', async () => {
    defineElements();
    const tabs = put(
      'mn-tabs',
      `<mn-tabs><button class="mn-tab" aria-controls="p1">A</button><button class="mn-tab" aria-controls="p2">B</button></mn-tabs>
       <div id="p1"></div><div id="p2"></div>`,
    );
    const seen = record(tabs);
    const added = document.createElement('button');
    added.className = 'mn-tab';
    added.setAttribute('aria-controls', 'p3');
    const panel = document.createElement('div');
    panel.id = 'p3';
    document.body.append(panel);
    tabs.append(added);
    await wait();
    expect([added.getAttribute('role'), added.getAttribute('aria-selected'), panel.hidden]).toEqual(['tab', 'false', true]);
    // Without the active one, the first takes its place
    tabs.firstElementChild!.remove();
    await wait();
    expect([tabs.index, document.getElementById('p2')!.hidden, seen.length]).toEqual([0, false, 0]);
  });

  test('a carousel can start empty, at any item, and grow', async () => {
    defineElements();
    const slides = (n: number) => '<div class="mn-carousel-item"></div>'.repeat(n);
    const carousel = put('mn-carousel', `<mn-carousel><div class="mn-carousel-track"></div></mn-carousel>`);
    const seen = record(carousel);
    const track = carousel.firstElementChild!;
    track.innerHTML = slides(6);
    await wait();
    expect(track.lastElementChild!.getAttribute('aria-label')).toBe('6 of 6');
    carousel.index = 2;
    expect([carousel.index, seen.length]).toEqual([2, 0]);
    carousel.goTo(3, { instant: true });
    expect(seen).toEqual([{ type: 'change', detail: { index: 3 } }]);
    // With fewer items it stays inside, and nobody has chosen anything
    while (track.childElementCount > 2) track.lastElementChild!.remove();
    await wait();
    expect([carousel.index, seen.length]).toEqual([1, 1]);

    expect(put('mn-carousel', `<mn-carousel index="2"><div class="mn-carousel-track">${slides(6)}</div></mn-carousel>`).index).toBe(2);
  });

  test('the calendar asks again which days are free, without drawing them again', () => {
    defineElements();
    const picker = put('mn-date-picker', '<mn-date-picker value="2026-03-15"></mn-date-picker>');
    const cell = day(picker, 10);
    cell.focus();
    picker.isDateDisabled = (date) => date.getDate() === 12;
    expect([isOff(day(picker, 12)), day(picker, 10) === cell, document.activeElement === cell]).toEqual([true, true, true]);
    picker.isDateDisabled = null;
    expect(isOff(day(picker, 12))).toBe(false);
  });
});

describe('Tabs, carousel and seekbar', () => {
  test('tabs can be read and set by position', () => {
    defineElements();
    const tabs = put(
      'mn-tabs',
      '<mn-tabs index="1"><button class="mn-tab">A</button><button class="mn-tab">B</button><button class="mn-tab">C</button></mn-tabs>',
    );
    expect(tabs.index).toBe(1);
    const seen = record(tabs);
    tabs.querySelectorAll('button')[2]!.click();
    expect([tabs.index, seen.length]).toEqual([2, 1]);
    tabs.index = 0;
    expect([tabs.querySelector('[aria-selected="true"]')!.textContent, seen.length]).toEqual(['A', 1]);
  });

  test('the seekbar announces where it is taken and does not jump back when it plays', () => {
    defineElements();
    const bar = put('mn-seekbar', '<mn-seekbar value="40" max="180"></mn-seekbar>');
    const seen = record(bar);
    bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(seen).toEqual([
      { type: 'input', detail: { value: 45, max: 180 } },
      { type: 'change', detail: { value: 45, max: 180 } },
    ]);
    bar.playing = true;
    expect(bar.value).toBe(45);
  });
});
