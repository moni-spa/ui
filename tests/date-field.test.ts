/** Dates as people write them, the field that reads them and the calendar that hangs from it. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { civilDate, configureMoni, type DateFieldDetail, enhanceDateField, toIsoDate } from '../packages/core/src/index.ts';
import { dateProblem, type DateText, dateTextOf } from '../packages/core/src/advanced/date-text.ts';
import { localeOf } from '../packages/core/src/locale.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineDateField, defineDatePicker } from '../packages/elements/src/index.ts';
import { installElementInternals, sentBy } from './helpers/element-internals.ts';
import { installPopovers } from './helpers/popovers.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
  installElementInternals(win);
  installPopovers(win);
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
    KeyboardEvent: win.KeyboardEvent,
    FocusEvent: win.FocusEvent,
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

const isoOf = (dates: Date[] | null) => dates?.map(toIsoDate).join('/') ?? null;
const year = new Date().getFullYear();

describe('Dates as people write them', () => {
  test('each language says its own order, with its own letters', () => {
    const hints = ['es', 'en-US', 'de', 'sv', 'nl', 'ja'].map((locale) => dateTextOf(locale).hint);
    expect(hints).toEqual(['DD/MM/AAAA', 'MM/DD/YYYY', 'TT.MM.JJJJ', 'ÅÅÅÅ-MM-DD', 'DD-MM-JJJJ', '年/月/日']);
  });

  test('what it writes, it reads', () => {
    for (const locale of ['es', 'en-US', 'en-GB', 'de', 'sv', 'fr', 'ja', 'ko', 'ar-EG', 'fa', 'th', 'he']) {
      const text = dateTextOf(locale);
      for (const date of [civilDate(2026, 11, 5), civilDate(2024, 1, 29), civilDate(1999, 6, 31)]) {
        expect([locale, isoOf(text.read(text.write(date), 1))]).toEqual([locale, toIsoDate(date)]);
      }
    }
  });

  test('any mark is good, or none, and so are figures left out', () => {
    const es = dateTextOf('es');
    for (const written of ['21/12/2026', '21-12-2026', '21.12.2026', ' 21 12 2026 ', '21/12/26', '21122026', '211226', '2026-12-21', '12/21/2026']) {
      expect([written, isoOf(es.read(written, 1))]).toEqual([written, '2026-12-21']);
    }
    expect(isoOf(dateTextOf('en-US').read('3/4/2026', 1))).toBe('2026-03-04');
    expect(isoOf(es.read('3/4/2026', 1))).toBe('2026-04-03');
    expect(isoOf(es.read('1/2/95', 1))).toBe('1995-02-01');
    expect(isoOf(dateTextOf('sv').read('21/12/2026', 1))).toBe('2026-12-21');
  });

  test('without a year, it is the nearest one that fits', () => {
    const es = dateTextOf('es');
    expect(isoOf(es.read('5/1', 1))).toBe(`${year}-01-05`);
    expect(isoOf(es.read('5/1', 1, { min: civilDate(year, 5, 1) }))).toBe(`${year + 1}-01-05`);
    expect(isoOf(es.read('5/12', 1, { max: civilDate(year, 5, 1) }))).toBe(`${year - 1}-12-05`);
  });

  test('a day that does not exist, or another thing, is not a date', () => {
    const es = dateTextOf('es');
    for (const written of ['31/2/2026', '0/5/2026', '99/99/2026', 'mañana', '21', '1/2/3/4']) {
      expect([written, es.read(written, 1)]).toEqual([written, null]);
    }
  });

  test('a range has two, the second one after the first', () => {
    const es = dateTextOf('es');
    expect(isoOf(es.read('21/12/2026 – 03/01/2027', 2))).toBe('2026-12-21/2027-01-03');
    expect(isoOf(es.read('28/12 - 3/1', 2))).toBe(`${year}-12-28/${year + 1}-01-03`);
    expect(isoOf(es.read('2026-12-21/2026-12-28', 2))).toBe('2026-12-21/2026-12-28');
    expect(es.read('21/12/2026', 2)).toBeNull();
  });

  test('a date can be too early, too late or off', () => {
    const limits = { min: civilDate(2026, 5, 10), max: civilDate(2026, 5, 20), isDateDisabled: (date: Date) => date.getDay() === 0 };
    const flagOf = (day: number) => Object.keys(dateProblem([civilDate(2026, 5, day)], limits)?.[0] ?? {})[0];
    expect([9, 10, 14, 20, 21].map(flagOf)).toEqual(['rangeUnderflow', undefined, 'customError', undefined, 'rangeOverflow']);
    expect(dateProblem([], limits)).toBeNull();
  });

  test('a language that does not exist, or is written wrong, breaks nothing', () => {
    document.body.innerHTML = '<div lang="es_CL"><i></i></div><div lang="?"><b></b></div>';
    expect(localeOf(document.querySelector('i')!)).toBe('es-CL');
    expect(() => new Intl.DateTimeFormat(localeOf(document.querySelector('b')!))).not.toThrow();
    expect(localeOf(document.querySelector('i')!, 'de')).toBe('de');
  });
});

/** The field as a page writes it. */
function mount(input = '<input class="mn-field-input" id="when" type="date" name="when">', { attrs = '', below = '' } = {}) {
  document.body.innerHTML = `
    <form><div class="mn-date-field" lang="es" ${attrs}>
      <div class="mn-field"><div class="mn-field-box">${input}<label class="mn-field-label" for="when">Fecha</label></div>${below}</div>
    </div></form>`;
  const root = document.querySelector<HTMLElement>('.mn-date-field')!;
  const field = document.querySelector('form')!;
  const box = root.querySelector<HTMLInputElement>('.mn-field-input')!;
  return {
    root,
    form: field,
    input: box,
    popup: () => root.querySelector<HTMLElement>('.mn-date-picker')!,
    button: () => root.querySelector<HTMLButtonElement>('.mn-field-box button')!,
    /** The user writes and leaves the field. */
    write: (text: string) => {
      box.value = text;
      box.dispatchEvent(new Event('input', { bubbles: true }));
      box.dispatchEvent(new Event('change', { bubbles: true }));
    },
    sent: () => new FormData(field).getAll('when'),
  };
}
const day = (root: HTMLElement, n: number) =>
  [...root.querySelectorAll<HTMLButtonElement>('.mn-date-picker-cell:not([data-mn-outside])')].find((cell) => cell.textContent === String(n))!;
const press = (el: Element, key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('A field to write a date in', () => {
  test('takes over a native one, and gives it back as it was', () => {
    const page = mount('<input class="mn-field-input" id="when" type="date" value="2026-12-21" min="2026-12-01" name="when">');
    const before = document.body.innerHTML;
    const field = enhanceDateField(page.root);

    expect([page.input.type, page.input.value, page.input.name]).toEqual(['text', '21/12/2026', '']);
    expect(page.sent()).toEqual(['2026-12-21']);
    expect(field.getValue()).toBe('2026-12-21');
    expect(page.root.querySelector('[data-mn-helper-msg]')!.textContent).toBe('DD/MM/AAAA');
    expect(page.input.getAttribute('aria-describedby')).toBe(page.root.querySelector('.mn-field-supporting')!.id);
    expect(page.button().getAttribute('aria-label')).toBe('Choose date');
    expect(page.popup().getAttribute('aria-labelledby')).toBe(page.root.querySelector('label')!.id);
    expect(enhanceDateField(page.root).getValue()).toBe('');

    field();
    page.root.querySelector('label')!.removeAttribute('id');
    expect(document.body.innerHTML).toBe(before);
    expect(page.input.value).toBe('2026-12-21');
  });

  test('the help of the page stays, and the format goes inside the field', () => {
    const page = mount(undefined, { below: '<div class="mn-field-supporting">El día de la entrega</div>' });
    enhanceDateField(page.root);
    expect(page.root.querySelector('.mn-field-supporting')!.textContent).toBe('El día de la entrega');
    expect(page.input.placeholder).toBe('DD/MM/AAAA');
  });

  test('reads what is written on leaving it, or with Enter, and says it once', () => {
    const page = mount();
    const seen: Array<[string, string]> = [];
    page.form.addEventListener('change', (e) => seen.push(['event', (e as CustomEvent<DateFieldDetail>).detail.iso]));
    enhanceDateField(page.root, { onChange: ({ iso, value }) => seen.push(['callback', `${iso} ${value?.getDate()}`]) });

    page.write('5-1-27');
    expect(page.input.value).toBe('05/01/2027');
    expect(page.sent()).toEqual(['2027-01-05']);
    expect(seen).toEqual([['callback', '2027-01-05 5'], ['event', '2027-01-05']]);

    page.input.value = '06/01/2027';
    press(page.input, 'Enter');
    expect(page.sent()).toEqual(['2027-01-06']);
    expect(seen.length).toBe(4);
    // Leaving it afterwards changes nothing
    page.input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen.length).toBe(4);

    page.write('');
    expect(page.sent()).toEqual(['']);
    expect(seen.at(-1)).toEqual(['event', '']);
  });

  test('a text that is not a date is left there, with its error, and nothing is sent', () => {
    const page = mount();
    const field = enhanceDateField(page.root);
    page.write('mañana');
    const box = page.root.querySelector('.mn-field')!;
    expect([page.input.value, field.getValue()]).toEqual(['mañana', '']);
    expect(page.sent()).toEqual(['']);
    expect(page.input.title).toBe('DD/MM/AAAA');
    expect(box.hasAttribute('data-mn-error')).toBe(true);
    expect(page.input.getAttribute('aria-invalid')).toBe('true');

    // It goes as soon as there is a date, without leaving the field
    page.input.value = '1/2/2027';
    page.input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(box.hasAttribute('data-mn-error')).toBe(false);
    expect(page.input.hasAttribute('title')).toBe(false);

    page.write('nunca');
    field.setValue('2027-02-03');
    expect(box.hasAttribute('data-mn-error')).toBe(false);
    expect(page.input.value).toBe('03/02/2027');
  });

  test('a page that keeps the value does not take away a text that is not a date', async () => {
    const page = mount();
    const field = enhanceDateField(page.root, { onChange: ({ iso }) => field.setValue(iso) });
    page.write('mañana');
    expect(page.input.value).toBe('mañana');
    expect(page.root.querySelector('.mn-field')!.hasAttribute('data-mn-error')).toBe(true);
    // A button of the page that empties it, some time later
    await wait(120);
    field.setValue('');
    expect(page.input.value).toBe('');
    expect(page.root.querySelector('.mn-field')!.hasAttribute('data-mn-error')).toBe(false);
  });

  test('a date out of the limits is kept, but it is wrong', () => {
    const page = mount(undefined, { attrs: 'data-mn-min="2027-01-10" data-mn-max="2027-01-20"' });
    enhanceDateField(page.root, { isDateDisabled: (date) => date.getDate() === 15 });
    for (const [written, right] of [['9/1/2027', false], ['10/1/2027', true], ['15/1/2027', false], ['21/1/2027', false]] as const) {
      page.write(written);
      expect([written, page.input.validity.valid]).toEqual([written, right]);
    }
  });

  test('in a form that shows its own errors, or looks after its fields, it says nothing by itself', () => {
    const page = mount();
    page.form.noValidate = true;
    enhanceDateField(page.root);
    page.write('mañana');
    expect(page.root.querySelector('.mn-field')!.hasAttribute('data-mn-error')).toBe(false);
  });

  test('its button opens the calendar on the date, and a day closes it', async () => {
    const page = mount();
    const seen: string[] = [];
    page.root.addEventListener('openchange', (e) => seen.push(`open ${(e as CustomEvent<{ open: boolean }>).detail.open}`));
    enhanceDateField(page.root, { onChange: ({ iso }) => seen.push(iso) });
    page.write('21/12/2026');
    expect(page.popup().childElementCount).toBe(0);

    page.button().click();
    await wait();
    expect(page.popup().matches(':popover-open')).toBe(true);
    expect(page.button().getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(day(page.popup(), 21));

    day(page.popup(), 24).click();
    await wait();
    expect(page.popup().matches(':popover-open')).toBe(false);
    expect([page.input.value, ...page.sent()]).toEqual(['24/12/2026', '2026-12-24']);
    expect(seen).toEqual(['2026-12-21', 'open true', '2026-12-24', 'open false']);

    // What is written while it is closed is where it opens the next time
    page.write('3/2/2027');
    page.button().click();
    await wait();
    expect(document.activeElement).toBe(day(page.popup(), 3));
  });

  test('with `confirm`, only its button changes the date', async () => {
    const page = mount(undefined, { attrs: 'data-mn-confirm data-mn-value="2026-12-21"' });
    const field = enhanceDateField(page.root);
    const buttons = () => [...page.popup().querySelectorAll<HTMLButtonElement>('.mn-date-picker-actions button')];
    field.open();
    await wait();
    expect(buttons().map((button) => button.textContent)).toEqual(['Cancel', 'Confirm']);
    day(page.popup(), 24).click();
    expect(field.getValue()).toBe('2026-12-21');
    buttons()[0]!.click();
    await wait();
    expect([field.getValue(), page.popup().matches(':popover-open')]).toEqual(['2026-12-21', false]);

    field.open();
    await wait();
    expect(day(page.popup(), 21).getAttribute('aria-selected')).toBe('true');
    day(page.popup(), 25).click();
    buttons()[1]!.click();
    expect(field.getValue()).toBe('2026-12-25');
  });

  test('a range goes in the same field, with a name for each end', async () => {
    const page = mount('<input class="mn-field-input" id="when">', { attrs: 'data-mn-mode="range" data-mn-name-start="from" data-mn-name-end="to"' });
    const field = enhanceDateField(page.root, { valueStart: '2026-12-21', valueEnd: '2026-12-28' });
    expect(page.input.value).toBe('21/12/2026 – 28/12/2026');
    expect(page.root.querySelector('[data-mn-helper-msg]')!.textContent).toBe('DD/MM/AAAA – DD/MM/AAAA');
    const sent = () => [...new FormData(page.form)].map(([name, value]) => `${name}=${value}`).join('&');
    expect(sent()).toBe('from=2026-12-21&to=2026-12-28');

    page.write('1/2/2027 al 5/2/2027');
    expect(field.getValue()).toBe('2027-02-01/2027-02-05');

    field.open();
    await wait();
    day(page.popup(), 10).click();
    expect(page.popup().matches(':popover-open')).toBe(true);
    day(page.popup(), 8).click();
    expect(page.input.value).toBe('08/02/2027 – 10/02/2027');
  });

  test('a button of the page empties it, and the form puts back the first date', () => {
    const page = mount('<input class="mn-field-input" id="when" name="when" value="2026-12-21"><button type="button" data-mn-clear>×</button>');
    const field = enhanceDateField(page.root);
    const clear = page.root.querySelector<HTMLButtonElement>('[data-mn-clear]')!;
    expect(clear.hidden).toBe(false);
    clear.click();
    expect([page.input.value, field.getValue(), clear.hidden]).toEqual(['', '', true]);
    expect(document.activeElement).toBe(page.input);

    page.form.reset();
    page.form.dispatchEvent(new Event('reset'));
    return wait().then(() => {
      expect([page.input.value, field.getValue(), clear.hidden]).toEqual(['21/12/2026', '2026-12-21', false]);
    });
  });

  test('while it is off, its button is too and nothing is sent', async () => {
    const page = mount('<input class="mn-field-input" id="when" name="when" value="2026-12-21" disabled>');
    enhanceDateField(page.root);
    expect(page.button().disabled).toBe(true);
    page.input.disabled = false;
    await wait();
    expect(page.button().disabled).toBe(false);
    page.input.readOnly = true;
    await wait();
    expect(page.button().disabled).toBe(true);
  });

  test('a button of the page can open it', async () => {
    const page = mount('<input class="mn-field-input" id="when"><button type="button" data-mn-calendar-toggle>Calendario</button>');
    const field = enhanceDateField(page.root);
    expect(page.root.querySelectorAll('.mn-field-box button').length).toBe(1);
    page.button().click();
    await wait();
    expect(page.popup().matches(':popover-open')).toBe(true);
    field.close();
    field();
    expect(page.button().getAttributeNames()).toEqual(['type', 'data-mn-calendar-toggle']);
  });
});

describe('<mn-date-field>', () => {
  const put = (html: string) => {
    defineDatePicker();
    defineDateField();
    const loose = document.createElement('div');
    loose.innerHTML = html;
    document.body.replaceChildren(...loose.childNodes);
    return document.querySelector('mn-date-field')!;
  };

  test('draws its field and sends its value', async () => {
    const el = put('<form><mn-date-field lang="es" name="when" label="Fecha" value="2026-12-21"></mn-date-field></form>');
    const input = el.querySelector('input')!;
    expect(input.value).toBe('21/12/2026');
    expect(el.querySelector('label')!.htmlFor).toBe(input.id);
    expect(sentBy(el)).toBe('when=2026-12-21');

    const seen: string[] = [];
    el.addEventListener('change', (e) => seen.push(e.detail.iso));
    input.value = '5/1/27';
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect([el.value, sentBy(el), seen]).toEqual(['2027-01-05', 'when=2027-01-05', ['2027-01-05']]);

    el.value = '2027-02-03';
    expect(input.value).toBe('03/02/2027');
    expect(seen.length).toBe(1);

    el.show();
    await wait();
    expect(el.querySelector('[popover]')!.matches(':popover-open')).toBe(true);
    el.close();
    expect(el.querySelector('[popover]')!.matches(':popover-open')).toBe(false);
  });

  test('knows what is wrong with it', () => {
    const el = put('<mn-date-field lang="es" label="Fecha" required min="2027-01-10"></mn-date-field>');
    const input = el.querySelector('input')!;
    const write = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('change', { bubbles: true }));
      return (['valueMissing', 'badInput', 'rangeUnderflow', 'customError'] as const).filter((flag) => el.validity[flag]);
    };
    expect(el.validity.valueMissing).toBe(true);
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(write('mañana')).toEqual(['badInput']);
    expect(write('9/1/2027')).toEqual(['rangeUnderflow']);
    expect(write('10/1/2027')).toEqual([]);
    el.isDateDisabled = (date) => date.getDate() === 10;
    expect(el.validity.customError).toBe(true);
  });

  test('uses the field of the page, with its name', () => {
    const el = put(`<form><mn-date-field lang="es"><div class="mn-field"><div class="mn-field-box">
      <input class="mn-field-input" id="w" type="date" name="when" value="2026-12-21"><label class="mn-field-label" for="w">Fecha</label>
    </div></div></mn-date-field></form>`);
    expect(el.querySelectorAll('.mn-field').length).toBe(1);
    expect(el.value).toBe('2026-12-21');
    expect(el.querySelector('input')!.value).toBe('21/12/2026');
    expect(sentBy(el)).toBe('when=2026-12-21');

    // Another language draws it again, and the date is the same one
    el.locale = 'en-US';
    expect([el.value, el.querySelector('input')!.value]).toEqual(['2026-12-21', '12/21/2026']);
  });

  test('a range has two ends', () => {
    const el = put('<mn-date-field lang="es" mode="range" name-start="from" name-end="to" value="2026-12-21/2026-12-28"></mn-date-field>');
    expect([el.valueStart, el.valueEnd, el.querySelector('input')!.value]).toEqual(['2026-12-21', '2026-12-28', '21/12/2026 – 28/12/2026']);
    el.valueEnd = '2026-12-30';
    expect(el.value).toBe('2026-12-21/2026-12-30');
  });
});
