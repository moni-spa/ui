import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { civilDate, configureMoni, enhanceDatePicker } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    HTMLElement: win.HTMLElement,
    KeyboardEvent: win.KeyboardEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

afterEach(async () => {
  await win.happyDOM.close();
});

const cell = (root: HTMLElement, day: number) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('.mn-date-picker-cell:not([data-mn-outside])')).find(
    (c) => c.textContent === String(day),
  )!;
const pressed = (root: HTMLElement) =>
  Array.from(root.querySelectorAll('.mn-date-picker-cell[aria-selected="true"]')).map((c) => c.textContent);

function mount(html = ''): HTMLElement {
  const el = document.createElement('div');
  el.className = 'mn-date-picker';
  el.innerHTML = html;
  document.body.appendChild(el);
  return el;
}

describe('Date picker', () => {
  test('keeps the author headline and actions around the calendar and updates the <output>', () => {
    const el = mount(`
      <div class="mn-date-picker-actions"><button>OK</button></div>
      <div class="mn-date-picker-headline"><span>Select date</span><output>Enter date</output></div>
    `);
    const dispose = enhanceDatePicker(el, { locale: 'en-US', value: null });
    expect(el.firstElementChild!.className).toBe('mn-date-picker-headline');
    expect(el.lastElementChild!.className).toBe('mn-date-picker-actions');
    expect(pressed(el)).toEqual([]);

    cell(el, 9).click();
    expect(pressed(el)).toEqual(['9']);
    expect(el.querySelector('output')!.value).toMatch(/^\w{3}, \w{3} 9$/);
    dispose();
  });

  test('range draws its band only between two different dates', () => {
    const el = mount();
    const seen: Array<[Date | null, Date | null]> = [];
    const dispose = enhanceDatePicker(el, {
      mode: 'range',
      valueStart: civilDate(2026, 7, 13),
      valueEnd: civilDate(2026, 7, 25),
      onInput: (d) => seen.push([d.start, d.end]),
    });
    expect(pressed(el)).toEqual(['13', '25']);
    expect(el.querySelectorAll('[data-mn-range="in"]').length).toBe(11);
    expect(cell(el, 13).getAttribute('data-mn-range')).toBe('start');
    expect(cell(el, 25).getAttribute('data-mn-range')).toBe('end');

    cell(el, 4).click();
    expect(pressed(el)).toEqual(['4']);
    expect(el.querySelectorAll('[data-mn-range]').length).toBe(0);

    cell(el, 4).click();
    expect(el.querySelectorAll('[data-mn-range]').length).toBe(0);
    expect(seen.at(-1)).toEqual([civilDate(2026, 7, 4), civilDate(2026, 7, 4)]);
    dispose();
  });

  test('the days are in rows of a week, and one with no days of the month is left out', () => {
    const el = mount();
    const dispose = enhanceDatePicker(el, { locale: 'en-US', value: civilDate(2026, 2, 15) });
    const weeks = Array.from(el.querySelectorAll('[role="grid"] > [role="row"]'));
    expect(weeks.map((week) => Array.from(week.children).filter((day) => day.getAttribute('role') === 'gridcell').length)).toEqual([7, 7, 7, 7, 7, 7]);
    // March 2026 starts on a Sunday and ends in its fifth week
    expect(weeks.map((week) => week.getAttribute('aria-hidden'))).toEqual([null, null, null, null, null, 'true']);
    expect(el.querySelector('.mn-date-picker-weekdays')!.getAttribute('aria-hidden')).toBe('true');
    dispose();
  });

  test('modal swaps the days for a year grid; Escape returns without changes', () => {
    const el = mount();
    const dispose = enhanceDatePicker(el, { locale: 'en-US', value: civilDate(2024, 1, 29) });
    const period = el.querySelector<HTMLButtonElement>('.mn-date-picker-header [aria-expanded]')!;
    period.click();
    expect(el.getAttribute('data-mn-view')).toBe('years');
    expect(el.querySelector('.mn-date-picker-grid')).toBeNull();
    const years = Array.from(el.querySelectorAll<HTMLButtonElement>('.mn-date-picker-year'));
    expect([years[0]!.textContent, years.at(-1)!.textContent]).toEqual(['1900', '2100']);

    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(el.hasAttribute('data-mn-view')).toBe(false);
    expect(document.activeElement).toBe(period);

    // 29 Feb falls back to the 28th in a common year
    period.click();
    Array.from(el.querySelectorAll<HTMLButtonElement>('.mn-date-picker-year')).find((y) => y.textContent === '2025')!.click();
    expect(period.textContent).toBe('February 2025');
    expect(document.activeElement!.textContent).toBe('28');
    dispose();
  });

  test('docked has month and year menus and disables months outside the limits', () => {
    const el = mount();
    const dispose = enhanceDatePicker(el, {
      locale: 'en-US',
      variant: 'docked',
      value: civilDate(2026, 7, 17),
      min: civilDate(2026, 5, 10),
      max: civilDate(2027, 2, 20),
    });
    expect(el.getAttribute('data-mn-variant')).toBe('docked');
    expect(el.querySelectorAll('[data-mn-nav]').length).toBe(4);
    const [monthBtn, yearBtn] = Array.from(el.querySelectorAll<HTMLButtonElement>('[aria-expanded]'));

    monthBtn!.click();
    expect(yearBtn!.disabled).toBe(true);
    const months = Array.from(el.querySelectorAll<HTMLButtonElement>('.mn-date-picker-option'));
    expect(months.length).toBe(12);
    expect(months.filter((m) => m.getAttribute('aria-disabled') === 'true').length).toBe(5);
    expect(months[7]!.getAttribute('aria-selected')).toBe('true');
    months[9]!.click();
    expect(monthBtn!.textContent).toBe('Oct');

    yearBtn!.click();
    expect(Array.from(el.querySelectorAll('.mn-date-picker-option')).map((y) => y.textContent)).toEqual(['2026', '2027']);
    el.querySelectorAll<HTMLButtonElement>('.mn-date-picker-option')[1]!.click();
    // October 2027 is past the limit: it stops at the last allowed date
    expect(monthBtn!.textContent + ' ' + yearBtn!.textContent).toBe('Mar 2027');
    dispose();
  });
});
