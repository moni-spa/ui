/**
 * What the controls tell the page: the fields a `<form>` sends, the way back on reset, and one
 * `input` / `change` event per change, with the value in `detail`.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  configureMoni,
  enhanceAll,
  enhanceCarousel,
  enhanceCombobox,
  enhanceDatePicker,
  enhanceScrollField,
  enhanceSlider,
  enhanceStepper,
  enhanceTabs,
  enhanceTimePicker,
  enhanceTree,
  parseIsoDate,
  toIsoDate,
  type TreeDetail,
} from '../packages/core/src/index.ts';
import { firstWeekday } from '../packages/core/src/advanced/dates.ts';
import { parseIsoTime } from '../packages/core/src/advanced/time-picker.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  // `prefers-reduced-motion` settles the wheels in one frame
  win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLInputElement: win.HTMLInputElement,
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

/** Puts `html` in a form and returns the form with its first element. */
function inForm(html: string): { form: HTMLFormElement; el: HTMLElement } {
  document.body.innerHTML = `<form>${html}</form>`;
  const form = document.querySelector('form')!;
  return { form, el: form.firstElementChild as HTMLElement };
}

/** Fields the form would send, as text. */
const sent = (form: HTMLFormElement) =>
  Array.from(new FormData(form).entries(), ([name, value]) => `${name}=${String(value)}`).join('&');

/** Records every `input` and `change` that reaches `el`, with or without a value. */
function record(el: HTMLElement): Array<{ type: string; detail: unknown }> {
  const seen: Array<{ type: string; detail: unknown }> = [];
  for (const type of ['input', 'change']) {
    el.addEventListener(type, (e) => seen.push({ type, detail: (e as CustomEvent).detail ?? null }));
  }
  return seen;
}

const reset = async (form: HTMLFormElement) => {
  form.reset();
  await wait();
};

const key = (el: Element, name: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));

/** Off, but the keyboard still goes through it. */
const isOff = (el: Element) => el.getAttribute('aria-disabled') === 'true';
const day = (root: HTMLElement, n: number) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.mn-date-picker-cell:not([data-mn-outside])')).find(
    (c) => c.textContent === String(n),
  )!;

const weekdays = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.mn-date-picker-weekdays > *')).map((w) => w.textContent);

describe('Combobox', () => {
  const list = `
    <div class="mn-listbox">
      <div class="mn-option" data-mn-value="ar">Argentina</div>
      <div class="mn-option" data-mn-value="cl">Chile</div>
      <div class="mn-option" data-mn-value="pe">Perú</div>
    </div>`;
  const options = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('.mn-option'));

  test('the form gets the value of the option, not its text', () => {
    const { form, el } = inForm(`<div class="mn-combobox"><input name="country">${list}</div>`);
    const box = enhanceCombobox(el);
    const input = el.querySelector('input')!;
    input.focus();
    options(el)[2]!.click();
    expect(input.value).toBe('Perú');
    expect(sent(form)).toBe('country=pe');
    expect(box.getValue()).toBe('pe');

    // Without the enhancer, the input is a plain text field again
    box();
    expect(input.name).toBe('country');
    expect(sent(form)).toBe('country=Perú');
  });

  test('fires one change per choice, always with its value', () => {
    const { el } = inForm(`<div class="mn-combobox"><input name="country">${list}</div>`);
    const box = enhanceCombobox(el);
    const seen = record(el);
    const input = el.querySelector('input')!;
    input.focus();
    options(el)[1]!.click();
    // The browser fires its own `change` when the field loses the focus
    input.dispatchEvent(new Event('change', { bubbles: true }));
    input.blur();
    expect(seen).toEqual([
      { type: 'change', detail: { value: 'cl', label: 'Chile', values: ['cl'], labels: ['Chile'] } },
    ]);
    box();
  });

  test('a text that matches an option selects it; another one stays as it is, unless only options are allowed', () => {
    const type = (input: HTMLInputElement, text: string) => {
      input.focus();
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      document.body.click();
    };

    const free = inForm(`<div class="mn-combobox"><input name="country">${list}</div>`);
    const freeBox = enhanceCombobox(free.el);
    type(free.el.querySelector('input')!, 'peru');
    expect(sent(free.form)).toBe('country=pe');
    expect(free.el.querySelector('input')!.value).toBe('Perú');
    type(free.el.querySelector('input')!, 'Bolivia');
    expect(sent(free.form)).toBe('country=Bolivia');
    freeBox();

    const strict = inForm(`<div class="mn-combobox" data-mn-require-selection data-mn-value="cl"><input name="country">${list}</div>`);
    const strictBox = enhanceCombobox(strict.el);
    const seen = record(strict.el);
    type(strict.el.querySelector('input')!, 'Bolivia');
    expect(strict.el.querySelector('input')!.value).toBe('Chile');
    expect(sent(strict.form)).toBe('country=cl');
    expect(seen.filter((e) => e.type === 'change')).toEqual([]);
    strictBox();
  });

  test('several values repeat the name, in the order of the list', () => {
    const { form, el } = inForm(`<div class="mn-combobox" data-mn-multiple><input name="country">${list}</div>`);
    const box = enhanceCombobox(el);
    el.querySelector('input')!.focus();
    options(el)[2]!.click();
    options(el)[0]!.click();
    expect(sent(form)).toBe('country=ar&country=pe');
    expect(box.getValues()).toEqual(['ar', 'pe']);
    options(el)[2]!.click();
    expect(sent(form)).toBe('country=ar');
    box();
  });

  test('keeps the choice while a search replaces the options', async () => {
    const { form, el } = inForm(`<div class="mn-combobox" data-mn-filter="none"><input name="country">${list}</div>`);
    const box = enhanceCombobox(el, { filterMode: 'none' });
    const input = el.querySelector('input')!;
    const listbox = el.querySelector<HTMLElement>('.mn-listbox')!;
    input.focus();
    options(el)[1]!.click();

    input.click();
    listbox.setAttribute('aria-busy', 'true');
    listbox.replaceChildren();
    await wait();
    expect(listbox.querySelector('[role="status"]')!.textContent).toBe('Loading');

    listbox.innerHTML = '<div class="mn-option" data-mn-value="uy">Uruguay</div>';
    listbox.removeAttribute('aria-busy');
    await wait();
    const uruguay = options(el)[0]!;
    expect([uruguay.getAttribute('role'), uruguay.getAttribute('aria-selected')]).toEqual(['option', 'false']);
    expect(sent(form)).toBe('country=cl');
    uruguay.click();
    expect(sent(form)).toBe('country=uy');
    box();
  });

  test('shows the text of its value when the options arrive later', async () => {
    document.body.innerHTML = `<div class="mn-combobox" data-mn-value="pe"><input><div class="mn-listbox"></div></div>`;
    const combo = document.querySelector<HTMLElement>('.mn-combobox')!;
    const input = combo.querySelector('input')!;
    const dispose = enhanceCombobox(combo);
    const list = combo.querySelector('.mn-listbox')!;
    list.innerHTML = '<div class="mn-option" data-mn-value="pe">Perú</div>';
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect([input.value, dispose.getValue()]).toEqual(['Perú', 'pe']);
    // What someone is typing is left alone
    input.value = 'Chi';
    list.innerHTML = '<div class="mn-option" data-mn-value="pe">Peru</div>';
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect([input.value, dispose.getValue()]).toEqual(['Chi', 'pe']);
    dispose();
  });

  test('starts from its marked option and goes back to it on reset', async () => {
    const { form, el } = inForm(
      `<div class="mn-combobox"><input name="country">${list.replace('data-mn-value="cl"', 'data-mn-value="cl" aria-selected="true"')}</div>`,
    );
    const box = enhanceCombobox(el);
    const input = el.querySelector('input')!;
    expect([input.value, sent(form)]).toEqual(['Chile', 'country=cl']);
    box.setValue('ar');
    expect([input.value, sent(form)]).toEqual(['Argentina', 'country=ar']);
    await reset(form);
    expect([input.value, sent(form)]).toEqual(['Chile', 'country=cl']);
    box();
  });
});

describe('Date picker', () => {
  test('reads and writes dates without time zones', () => {
    expect(toIsoDate(parseIsoDate('2026-03-15')!)).toBe('2026-03-15');
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('15/03/2026')).toBeNull();
    expect(parseIsoDate('')).toBeNull();
  });

  test('takes everything from the HTML: value, limits, language and name', async () => {
    const { form, el } = inForm(`
      <div class="mn-date-picker" data-mn-locale="es" data-mn-value="2026-03-15"
        data-mn-min="2026-03-10" data-mn-max="2026-03-20" data-mn-name="day"></div>`);
    const stop = enhanceAll(document.body);
    expect(sent(form)).toBe('day=2026-03-15');
    expect(isOff(day(el, 9))).toBe(true);
    expect(isOff(day(el, 10))).toBe(false);
    expect(isOff(day(el, 21))).toBe(true);

    const seen = record(el);
    day(el, 18).click();
    expect(sent(form)).toBe('day=2026-03-18');
    expect(seen.map((e) => [e.type, (e.detail as { iso: string }).iso])).toEqual([
      ['input', '2026-03-18'],
      ['change', '2026-03-18'],
    ]);

    await reset(form);
    expect(sent(form)).toBe('day=2026-03-15');
    expect(el.querySelector('[aria-selected="true"]')!.textContent).toBe('15');
    stop();
    expect(sent(form)).toBe('');
  });

  test('a range sends both dates and only fires change once it is complete', () => {
    const { form, el } = inForm(`
      <div class="mn-date-picker" data-mn-mode="range" data-mn-value-start="2026-03-10" data-mn-value-end="2026-03-12"
        data-mn-name-start="from" data-mn-name-end="to"></div>`);
    const picker = enhanceDatePicker(el);
    expect(sent(form)).toBe('from=2026-03-10&to=2026-03-12');
    const seen = record(el);
    day(el, 16).click();
    expect(seen.map((e) => e.type)).toEqual(['input']);
    day(el, 20).click();
    expect(seen.map((e) => e.type)).toEqual(['input', 'input', 'change']);
    expect(sent(form)).toBe('from=2026-03-16&to=2026-03-20');
    expect(picker.getValue()).toBe('2026-03-16/2026-03-20');

    picker.setValue(['2026-04-01', '2026-04-03']);
    expect(sent(form)).toBe('from=2026-04-01&to=2026-04-03');
    expect(seen).toHaveLength(3);
    picker();
  });

  test('starts empty when no date is given', () => {
    const { form, el } = inForm('<div class="mn-date-picker" data-mn-name="day"></div>');
    const picker = enhanceDatePicker(el);
    expect(el.querySelectorAll('[aria-selected="true"]')).toHaveLength(0);
    expect([picker.getValue(), sent(form)]).toEqual(['', 'day=']);
    picker();
  });

  test('the week starts on the day of each country', () => {
    expect([firstWeekday('en-US'), firstWeekday('es-ES'), firstWeekday('pt-BR'), firstWeekday('ar-EG')]).toEqual([0, 1, 0, 6]);
    const { el } = inForm('<div class="mn-date-picker" data-mn-locale="en-US"></div>');
    const us = enhanceDatePicker(el);
    expect(weekdays(el)[0]).toBe('S');
    us();
    const monday = enhanceDatePicker(el, { firstDay: 1 });
    expect(weekdays(el)[0]).toBe('M');
    monday();
  });
});

describe('Time picker', () => {
  test('sends the time in 24 hours and goes back on reset', async () => {
    expect([parseIsoTime('18:45'), parseIsoTime('18:45:30'), parseIsoTime('24:00'), parseIsoTime('nine')]).toEqual([[18, 45], [18, 45], null, null]);
    const { form, el } = inForm('<div class="mn-time-picker" data-mn-value="18:45" data-mn-name="hour"></div>');
    const picker = enhanceTimePicker(el);
    expect(sent(form)).toBe('hour=18:45');
    const seen = record(el);
    el.querySelector<HTMLButtonElement>('.mn-time-picker-period button')!.click();
    expect(sent(form)).toBe('hour=06:45');
    expect(seen.map((e) => e.type)).toEqual(['input', 'change']);
    expect(seen.at(-1)!.detail).toEqual({ hour: 6, minute: 45, formatted: '06:45 AM', value: '06:45' });
    picker.setValue('21:05');
    expect(picker.getValue()).toBe('21:05');
    expect(seen).toHaveLength(2);
    await reset(form);
    expect(sent(form)).toBe('hour=18:45');
    picker();
  });

  test('typing the time fires no nameless events', () => {
    const { el } = inForm('<div class="mn-time-picker" data-mn-value="09:30" data-mn-is-24h></div>');
    const picker = enhanceTimePicker(el, { mode: 'input' });
    const seen = record(el);
    const hour = el.querySelector('input')!;
    hour.value = '14';
    hour.dispatchEvent(new Event('input', { bubbles: true }));
    hour.dispatchEvent(new Event('change', { bubbles: true }));
    expect(picker.getValue()).toBe('14:30');
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((e) => (e.detail as { value?: string } | null)?.value === '14:30')).toBe(true);
    picker();
  });
});

describe('Pickers with `confirm`', () => {
  const buttons = (el: HTMLElement) => [...el.querySelectorAll<HTMLButtonElement>('[class$="-picker-actions"] > button:not([data-mn-mode-toggle])')];
  const day = (el: HTMLElement, label: string) => el.querySelector<HTMLButtonElement>(`[role="gridcell"][aria-label*="${label}"]`)!;

  test('a day does not count until it is accepted, and Cancel brings the one before back', async () => {
    const { form, el } = inForm('<div class="mn-date-picker" lang="en-US" data-mn-confirm data-mn-name="day" data-mn-value="2026-12-21"></div>');
    const seen = record(el);
    const picker = enhanceDatePicker(el);
    const [cancel, accept] = buttons(el) as [HTMLButtonElement, HTMLButtonElement];
    expect([cancel.textContent, accept.textContent, accept.disabled]).toEqual(['Cancel', 'Confirm', false]);

    day(el, 'December 24, 2026').click();
    expect(seen.map((e) => e.type)).toEqual(['input']);
    expect([picker.getValue(), sent(form)]).toEqual(['2026-12-21', 'day=2026-12-21']);
    cancel.click();
    expect([day(el, 'December 21, 2026').getAttribute('aria-selected'), picker.getValue()]).toEqual(['true', '2026-12-21']);

    day(el, 'December 25, 2026').click();
    accept.click();
    expect(seen.map((e) => e.type)).toEqual(['input', 'input', 'change']);
    expect((seen.at(-1)!.detail as { iso: string }).iso).toBe('2026-12-25');
    expect([picker.getValue(), sent(form)]).toEqual(['2026-12-25', 'day=2026-12-25']);

    // Pressing again the one that is chosen accepts it too
    day(el, 'December 30, 2026').click();
    day(el, 'December 30, 2026').click();
    expect(picker.getValue()).toBe('2026-12-30');
    await reset(form);
    expect([picker.getValue(), sent(form)]).toEqual(['2026-12-21', 'day=2026-12-21']);
    picker();
    expect(buttons(el)).toHaveLength(0);
  });

  test('half a range cannot be accepted', () => {
    const { el } = inForm('<div class="mn-date-picker" lang="en-US" data-mn-confirm data-mn-mode="range"></div>');
    const picker = enhanceDatePicker(el, { min: '2026-12-01', max: '2026-12-31' });
    const accept = buttons(el)[1]!;
    expect(accept.disabled).toBe(true);
    day(el, 'December 21, 2026').click();
    expect(accept.disabled).toBe(true);
    day(el, 'December 28, 2026').click();
    expect([accept.disabled, picker.getValue()]).toEqual([false, '']);
    accept.click();
    expect(picker.getValue()).toBe('2026-12-21/2026-12-28');
    picker();
  });

  test('a time closes its dialog and, if it was not accepted, starts again as it was', async () => {
    const { el: dialog, form } = inForm('<dialog class="mn-dialog"><div class="mn-time-picker" data-mn-confirm data-mn-is-24h data-mn-name="hour" data-mn-value="18:45"></div></dialog>');
    const el = dialog.firstElementChild as HTMLElement;
    const seen = record(el);
    const picker = enhanceTimePicker(el);
    const face = el.querySelector<HTMLElement>('[role="slider"]')!;
    const press = (key: string) => face.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const [cancel] = buttons(el) as [HTMLButtonElement];

    (dialog as HTMLDialogElement).showModal();
    press('ArrowUp');
    press('Enter');
    press('ArrowUp');
    expect([face.getAttribute('aria-label'), picker.getValue(), sent(form)]).toEqual(['Minute', '18:45', 'hour=18:45']);
    cancel.click();
    await wait();
    expect((dialog as HTMLDialogElement).open).toBe(false);
    expect([face.getAttribute('aria-label'), face.getAttribute('aria-valuenow')]).toEqual(['Hour', '18']);

    (dialog as HTMLDialogElement).showModal();
    press('ArrowUp');
    press('Enter');
    press('Enter');
    expect([(dialog as HTMLDialogElement).open, picker.getValue(), sent(form)]).toEqual([false, '19:45', 'hour=19:45']);
    expect(seen.filter((e) => e.type === 'change').map((e) => (e.detail as { value: string }).value)).toEqual(['19:45']);
    picker();
  });
});

describe('Scroll field', () => {
  test('takes its items from the HTML and sends the selected one', async () => {
    const { form, el } = inForm(
      '<div class="mn-scroll-field" data-mn-items="S,M,L" data-mn-value="M" data-mn-name="size"></div>',
    );
    const stop = enhanceAll(document.body);
    expect(sent(form)).toBe('size=M');
    const seen = record(el);
    key(el, 'ArrowDown');
    await wait(40);
    expect(sent(form)).toBe('size=L');
    expect(seen).toEqual([{ type: 'change', detail: { index: 2, value: 'L' } }]);
    await reset(form);
    expect(sent(form)).toBe('size=M');
    stop();
  });

  test('stays quiet when it settles on the same item', async () => {
    const { el } = inForm('<div class="mn-scroll-field"></div>');
    const field = enhanceScrollField(el, { items: ['1', '2', '3'], loop: false });
    const seen = record(el);
    key(el, 'ArrowUp');
    await wait(40);
    expect(seen).toEqual([]);
    field.setValue('3');
    expect([field.getValue(), seen.length]).toEqual(['3', 0]);
    field();
  });
});

describe('Slider', () => {
  test('a range sends one field per handle', async () => {
    const { form, el } = inForm('<div class="mn-slider" data-mn-name-start="min" data-mn-name-end="max"></div>');
    const slider = enhanceSlider(el, { mode: 'range', valueStart: 20, valueEnd: 80 });
    expect(sent(form)).toBe('min=20&max=80');
    const seen = record(el);
    key(el.querySelectorAll('.mn-slider-thumb')[1]!, 'ArrowLeft');
    expect(sent(form)).toBe('min=20&max=79');
    expect(seen).toEqual([
      { type: 'input', detail: { value: 79, start: 20, end: 79 } },
      { type: 'change', detail: { value: 79, start: 20, end: 79 } },
    ]);
    slider.setValue([5, 10]);
    expect([slider.getValue(), sent(form), seen.length]).toEqual([[5, 10], 'min=5&max=10', 2]);
    await reset(form);
    expect(sent(form)).toBe('min=20&max=80');
    slider();
  });

  test('the same name goes twice, and a single slider sends one value', () => {
    const range = inForm('<div class="mn-slider" data-mn-name="price"></div>');
    const both = enhanceSlider(range.el, { mode: 'range', valueStart: 10, valueEnd: 30 });
    expect(sent(range.form)).toBe('price=10&price=30');
    both();
    const one = inForm('<div class="mn-slider"></div>');
    const single = enhanceSlider(one.el, { mode: 'centered', value: 40, name: 'level' });
    expect(sent(one.form)).toBe('level=40');
    one.el.setAttribute('aria-disabled', 'true');
    single();
  });

  test('a disabled control sends nothing', async () => {
    const { form, el } = inForm('<div class="mn-slider" data-mn-name="level"></div>');
    const slider = enhanceSlider(el, { value: 40, disabled: true });
    expect(sent(form)).toBe('');
    el.removeAttribute('aria-disabled');
    await wait();
    expect(sent(form)).toBe('level=40');
    slider();
  });
});

describe('Selection', () => {
  test('tabs announce the one the user picks, with its panel', () => {
    document.body.innerHTML = `
      <div class="mn-tabs">
        <button class="mn-tab" aria-controls="a">A</button>
        <button class="mn-tab" aria-controls="b">B</button>
        <button class="mn-tab">C</button>
      </div>
      <div id="a"></div><div id="b"></div>`;
    const strip = document.querySelector<HTMLElement>('.mn-tabs')!;
    const tabs = strip.querySelectorAll<HTMLElement>('.mn-tab');
    const handle = enhanceTabs(strip);
    const seen = record(strip);
    tabs[1]!.click();
    tabs[1]!.click();
    expect(seen).toEqual([{ type: 'change', detail: { index: 1, tab: tabs[1], panel: document.getElementById('b') } }]);
    expect(document.getElementById('a')!.hidden).toBe(true);
    tabs[1]!.focus();
    key(tabs[1]!, 'ArrowRight');
    expect(seen.at(-1)!.detail).toEqual({ index: 2, tab: tabs[2], panel: null });

    handle.select(0);
    expect([handle.getIndex(), seen.length]).toEqual([0, 2]);
    handle();
  });

  test('a carousel announces the item that takes the front', async () => {
    document.body.innerHTML = `
      <div class="mn-carousel"><div class="mn-carousel-track">${'<div class="mn-carousel-item"></div>'.repeat(7)}</div></div>`;
    const el = document.querySelector<HTMLElement>('.mn-carousel')!;
    Object.defineProperty(el, 'clientWidth', { value: 640 });
    const picked: number[] = [];
    const stop = enhanceCarousel(el, { onChange: ({ index }) => picked.push(index) });
    const seen = record(el);
    el.querySelector<HTMLElement>('.mn-carousel-item')!.focus();
    key(el.querySelector('.mn-carousel-item')!, 'ArrowRight');
    await wait(40);
    expect(picked).toEqual([1]);
    expect(seen).toEqual([{ type: 'change', detail: { index: 1 } }]);
    stop();
  });

  test('trees and steppers fire change only on a new choice', () => {
    document.body.innerHTML = `
      <ul class="mn-tree"><li class="mn-tree-item"><div class="mn-tree-row">One</div></li></ul>
      <div class="mn-stepper">${'<div class="mn-step"><button class="mn-step-button">Step</button></div>'.repeat(2)}</div>`;
    const tree = document.querySelector<HTMLElement>('.mn-tree')!;
    const stopTree = enhanceTree(tree);
    const inTree = record(tree);
    tree.querySelector<HTMLElement>('.mn-tree-row')!.click();
    tree.querySelector<HTMLElement>('.mn-tree-row')!.click();
    expect(inTree.map(({ type, detail }) => [type, (detail as TreeDetail).value])).toEqual([['change', 'One']]);
    expect((inTree[0]!.detail as TreeDetail).item === tree.querySelector('.mn-tree-item')).toBe(true);
    stopTree();

    const stepper = document.querySelector<HTMLElement>('.mn-stepper')!;
    const stopStepper = enhanceStepper(stepper);
    const inStepper = record(stepper);
    stepper.querySelectorAll<HTMLElement>('.mn-step-button')[1]!.click();
    stepper.querySelectorAll<HTMLElement>('.mn-step-button')[1]!.click();
    expect(inStepper).toEqual([{ type: 'change', detail: { index: 1 } }]);
    stopStepper();
  });
});
