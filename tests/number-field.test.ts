/** Numbers as people write them, and the field that reads them. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, enhanceNumberField, LABELS_ES, type NumberFieldDetail } from '../packages/core/src/index.ts';
import { numberLimits, numberProblem, numberTextOf } from '../packages/core/src/advanced/number-field.ts';
import { decimalMark, onlyNumber } from '../packages/core/src/advanced/read-number.ts';
import { DEFAULT_LABELS, DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineNumberField } from '../packages/elements/src/index.ts';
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
    customElements: win.customElements,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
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
  configureMoni({ labels: DEFAULT_LABELS });
  await win.happyDOM.close();
});

/** The spaces of the numbers are of several kinds. */
const plain = (text: string) => text.replace(/[\u00a0\u202f]/g, ' ');

describe('Numbers as people write them', () => {
  test('a whole text is one number, with its marks and what goes around it', () => {
    const read = (text: string) => onlyNumber(text, ',');
    const cases: Array<[text: string, value: number]> = [
      ['1200', 1200],
      ['1.200,50 €', 1200.5],
      ['1.200', 1200],
      ['1,5', 1.5],
      ['1.5', 1.5],
      [',5', 0.5],
      ['1 234,5', 1234.5],
      ['1.234.567,89', 1234567.89],
      ['1,234.5', 1234.5],
      ["1'234.50", 1234.5],
      ['12,34,567.8', 1234567.8],
      ['−3,5 %', -3.5],
      ['-€5', -5],
      ['$ 12', 12],
      ['0', 0],
      ['-0', 0],
      ['007', 7],
    ];
    for (const [text, value] of cases) expect([text, read(text)]).toEqual([text, value]);
    for (const text of ['', 'abc', '1 2', '1,234,56', '12.34.56', '1e5', '10-20', '12345,678.9', '5 m2', '10k', '12 kg', '1200,5mucho']) {
      expect([text, read(text)]).toEqual([text, Number.NaN]);
    }
    expect([onlyNumber('12 KG', ',', ['kg']), onlyNumber('S/ 5', '.', ['s/']), onlyNumber('5 kilogramos', ',', ['kilogramo', 'kilogramos'])]).toEqual([12, 5, 5]);
    expect(Object.is(read('-0'), 0)).toBe(true);
  });

  test('what it writes, it reads, in any language', () => {
    for (const locale of ['es', 'en-US', 'de-CH', 'fr', 'sv', 'pl', 'pt-BR', 'en-IN', 'ja', 'ar-EG', 'fa', 'he', 'hi', 'bn', 'my']) {
      for (const look of [{}, { currency: 'EUR' }, { unit: 'kilogram' }, { unit: 'percent' }, { formatOptions: { style: 'percent' as const } }]) {
        const text = numberTextOf(locale, { ...look, step: 'any' });
        for (const value of [0, 5, -5, 1234.5, -1234567.891, 0.07, 12_345_678]) {
          expect([locale, look, text.read(text.write(value))]).toEqual([locale, look, value]);
          expect([locale, look, text.read(text.edit(value))]).toEqual([locale, look, value]);
        }
      }
    }
  });

  test('it shows money and quantities, and hides no decimals', () => {
    const shown = (value: number, look: Parameters<typeof numberTextOf>[1]) => plain(numberTextOf('es', look).write(value));
    expect(shown(1234.5, { currency: 'EUR', step: 0.01 })).toBe('1234,50 €');
    expect(shown(12345.5, { currency: 'EUR', step: 0.01 })).toBe('12.345,50 €');
    // Only whole numbers are right, so the cents say nothing
    expect(shown(1200, { currency: 'EUR', step: 50 })).toBe('1200 €');
    expect(shown(25, { unit: 'percent' })).toBe('25 %');
    expect(shown(0.255, { formatOptions: { style: 'percent' } })).toBe('25,5 %');
    expect(shown(0.123456, {})).toBe('0,123456');
    expect(shown(3, { formatOptions: { minimumFractionDigits: 2 } })).toBe('3,00');
    expect(shown(5, { currency: 'NOPE' })).toBe('5');
    expect(numberTextOf('es', { currency: 'EUR' }).edit(12345.5)).toBe('12345,5');
    expect(decimalMark('es_ES')).toBeString();
  });

  test('the limits are the ones of the page, or the ones of the input', () => {
    const input = document.createElement('input');
    for (const [name, value] of Object.entries({ min: '1', max: '9', step: '0.5' })) input.setAttribute(name, value);
    expect(numberLimits(input, {})).toEqual({ min: 1, max: 9, step: 0.5, press: 0.5 });
    expect(numberLimits(input, { min: 2, step: 'any' })).toEqual({ min: 2, max: 9, step: 'any', press: 1 });
    expect(numberLimits(null, {})).toEqual({ min: null, max: null, step: 1, press: 1 });
    expect(numberLimits(null, { currency: 'EUR' })).toEqual({ min: null, max: null, step: 0.01, press: 1 });
    expect(numberLimits(null, { currency: 'JPY' }).step).toBe(1);
  });

  test('the browser says why a number cannot be', () => {
    expect(numberProblem(null, { min: 1 })).toBeNull();
    expect(numberProblem(5, { min: 1, max: 9, step: 1 })).toBeNull();
    expect(numberProblem(0, { min: 1 })?.[0]).toMatchObject({ rangeUnderflow: true });
    expect(numberProblem(10, { max: 9 })?.[0]).toMatchObject({ rangeOverflow: true });
  });
});

function draw(attributes = '', container = '', around = ''): HTMLElement {
  document.body.innerHTML = `<form><div class="mn-number-field" ${container}>${around}<div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="number" id="n" name="units" ${attributes}><label class="mn-field-label" for="n">Units</label></div></div></div></form>`;
  return document.querySelector<HTMLElement>('.mn-number-field')!;
}
const input = () => document.querySelector<HTMLInputElement>('.mn-field-input')!;
const button = (name: 'up' | 'down') => document.querySelectorAll<HTMLButtonElement>('.mn-number-field button')[name === 'up' ? 1 : 0]!;
const sent = () => new FormData(document.querySelector('form')!).get('units');
const press = (key: string, init: KeyboardEventInit = {}) =>
  input().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }));
function type(text: string): void {
  input().value = text;
  input().dispatchEvent(new Event('input', { bubbles: true }));
}
const commit = () => input().dispatchEvent(new Event('change', { bubbles: true }));

describe('Number field', () => {
  test('it takes the number of the input, writes it in its language and sends it as HTML does', () => {
    const el = draw('value="1234.5" step="0.5"', 'data-mn-locale="es" data-mn-currency="EUR"');
    const field = enhanceNumberField(el);
    expect(plain(input().value)).toBe('1234,50 €');
    expect([input().type, input().inputMode, input().getAttribute('name')]).toEqual(['text', 'decimal', null]);
    expect(sent()).toBe('1234.5');
    expect(field.getValue()).toBe(1234.5);

    field();
    expect([input().type, input().name, input().value]).toEqual(['number', 'units', '1234.5']);
    expect(el.querySelector('button')).toBeNull();
  });

  test('while the user is in it, the text is the plain number', async () => {
    enhanceNumberField(draw('value="12345.5" step="any"', 'data-mn-locale="es" data-mn-unit="kilogram"'));
    expect(plain(input().value)).toBe('12.345,5 kg');
    input().focus();
    await wait();
    expect(input().value).toBe('12345,5');
    input().blur();
    expect(plain(input().value)).toBe('12.345,5 kg');
  });

  test('every key fires `input` with the number, and leaving it fires `change` once', () => {
    const el = draw('', 'data-mn-locale="es"');
    const events: Array<[string, number | null]> = [];
    const hear = (e: Event) => events.push([e.type, (e as CustomEvent<NumberFieldDetail>).detail.value]);
    document.body.addEventListener('input', hear);
    document.body.addEventListener('change', hear);
    enhanceNumberField(el);
    input().focus();
    type('1');
    type('1.');
    type('1.2');
    type('1.200');
    commit();
    input().blur();
    expect(events).toEqual([['input', 1], ['input', 1], ['input', 1.2], ['input', 1200], ['change', 1200]]);
    expect([input().value, sent()]).toEqual(['1200', '1200']);
  });

  test('something that is not a number stays, and is wrong', () => {
    const field = enhanceNumberField(draw('', 'data-mn-locale="es"'));
    input().focus();
    type('doce');
    commit();
    expect([input().value, field.getValue(), sent()]).toEqual(['doce', null, '']);
    expect([input().validity.valid, input().title]).toEqual([false, '1234']);
    type('12');
    expect([input().validity.valid, input().title, field.getValue()]).toEqual([true, '', 12]);
  });

  test('one that is out of the limits stays too', () => {
    const field = enhanceNumberField(draw('min="1" max="9"'));
    input().focus();
    type('12');
    commit();
    expect([field.getValue(), sent()]).toEqual([12, '12']);
    expect(input().validity.customError).toBe(true);
    type('8');
    expect(input().validity.valid).toBe(true);
  });

  test('the arrows add and take away, by ten with Shift or a page, and stop at the ends', () => {
    const changes: Array<number | null> = [];
    const field = enhanceNumberField(draw('value="5" min="0" max="30" step="5"'), { onChange: ({ value }) => changes.push(value) });
    const after = (key: string, init?: KeyboardEventInit) => {
      press(key, init);
      return field.getValue();
    };
    expect(after('ArrowUp')).toBe(10);
    expect(after('ArrowDown')).toBe(5);
    expect(after('ArrowUp', { shiftKey: true })).toBe(30);
    expect(after('ArrowUp')).toBe(30);
    expect(after('PageDown')).toBe(0);
    expect(after('ArrowDown')).toBe(0);
    expect(changes).toEqual([10, 5, 30, 0]);
    // The ones of the text are of the text
    const home = new KeyboardEvent('keydown', { key: 'Home', cancelable: true, bubbles: true });
    input().dispatchEvent(home);
    expect(home.defaultPrevented).toBe(false);
  });

  test('from an empty field they start at zero, or at the first number that is right', () => {
    const field = enhanceNumberField(draw());
    press('ArrowUp');
    expect(field.getValue()).toBe(1);
    field.setValue(null);
    press('ArrowDown');
    expect(field.getValue()).toBe(-1);
    field();
    const other = enhanceNumberField(draw('min="18" max="99"'));
    press('ArrowUp');
    expect(other.getValue()).toBe(18);
  });

  test('a number between two steps goes to the next one, without crumbs in the decimals', () => {
    const field = enhanceNumberField(draw('value="12" min="0" max="100" step="5"'));
    press('ArrowUp');
    expect(field.getValue()).toBe(15);
    field.setValue(12);
    press('ArrowDown');
    expect(field.getValue()).toBe(10);
    field();

    const cents = enhanceNumberField(draw('value="0.1" step="0.1"'));
    press('ArrowUp');
    press('ArrowUp');
    expect(cents.getValue()).toBe(0.3);
    cents();

    // The last one that is right is before `max`
    const odd = enhanceNumberField(draw('value="8" min="0" max="10" step="4"'));
    press('ArrowUp');
    expect(odd.getValue()).toBe(8);
    odd();

    const money = enhanceNumberField(draw(), { currency: 'EUR', value: 1.5 });
    press('ArrowUp');
    expect(money.getValue()).toBe(2.5);
  });

  test('its buttons do the same, know where the numbers end and leave the focus alone', async () => {
    configureMoni({ labels: LABELS_ES });
    const field = enhanceNumberField(draw('value="8" min="0" max="9"'));
    expect(document.getElementById(button('up').getAttribute('aria-labelledby')!.split(' ')[1]!)?.textContent).toBe('Units');
    expect(['down', 'up'].map((way) => button(way as 'up').getAttribute('aria-label'))).toEqual(['Disminuir', 'Aumentar']);
    expect(button('up').tabIndex).toBe(-1);
    button('up').click();
    expect([field.getValue(), button('up').getAttribute('aria-disabled')]).toEqual([9, 'true']);
    button('up').click();
    expect(field.getValue()).toBe(9);
    button('down').click();
    expect([field.getValue(), button('up').hasAttribute('aria-disabled')]).toEqual([8, false]);

    const down = new Event('mousedown', { cancelable: true, bubbles: true });
    button('up').dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    input().disabled = true;
    await wait();
    expect(button('up').disabled).toBe(true);
    expect(sent()).toBeNull();
  });

  test('holding a button goes on, and `change` waits until it is released', async () => {
    const seen: string[] = [];
    const field = enhanceNumberField(draw('value="0"'), {
      onInput: ({ value }) => seen.push(`input ${value}`),
      onChange: ({ value }) => seen.push(`change ${value}`),
    });
    const fire = (name: string) => button('up').dispatchEvent(Object.assign(new Event(name, { bubbles: true }), { button: 0 }));
    fire('pointerdown');
    await wait(560);
    fire('pointerup');
    fire('pointerleave');
    button('up').dispatchEvent(Object.assign(new win.MouseEvent('click', { bubbles: true, detail: 1 }) as unknown as Event));
    const steps = field.getValue()!;
    expect(steps).toBeGreaterThan(1);
    expect(seen).toEqual([...Array.from({ length: steps }, (_, i) => `input ${i + 1}`), `change ${steps}`]);
    await wait(100);
    expect(field.getValue()).toBe(steps);
  });

  test('the page can have its own buttons, or none', () => {
    const own = `<button type="button" data-mn-step-up>More</button><button type="button" data-mn-step-down>Less</button>`;
    const field = enhanceNumberField(draw('value="3"', '', own));
    expect(document.querySelectorAll('button').length).toBe(2);
    document.querySelector<HTMLButtonElement>('[data-mn-step-up]')!.click();
    expect(field.getValue()).toBe(4);
    field();
    expect(document.querySelector('[data-mn-step-up]')!.hasAttribute('tabindex')).toBe(false);

    enhanceNumberField(draw('', 'data-mn-buttons="false"'));
    expect(document.querySelector('button')).toBeNull();
  });

  test('the page and the form put another number without an event', async () => {
    const seen: unknown[] = [];
    const field = enhanceNumberField(draw('value="3"'), { onChange: (detail) => seen.push(detail) });
    field.setValue(7);
    expect([input().value, sent()]).toEqual(['7', '7']);
    document.querySelector('form')!.reset();
    await wait(10);
    expect([field.getValue(), input().value, sent()]).toEqual([3, '3', '3']);
    field.setValue(null);
    expect([input().value, sent(), field.getValue()]).toEqual(['', '', null]);
    expect(seen).toEqual([]);
  });

  test('a page that keeps the number does not disturb who is writing it', () => {
    const el = draw('', 'data-mn-locale="es"');
    const field = enhanceNumberField(el, { onInput: ({ value }) => field.setValue(value) });
    input().focus();
    type('1,');
    expect(input().value).toBe('1,');
    type('1,50');
    expect([input().value, field.getValue()]).toEqual(['1,50', 1.5]);
  });

  test('a phone shows the keys that the number needs', () => {
    const keysOf = (attributes: string, options = {}) => {
      const field = enhanceNumberField(draw(attributes), options);
      const { inputMode } = input();
      field();
      return inputMode;
    };
    expect(keysOf('')).toBe('numeric');
    expect(keysOf('step="0.5"')).toBe('decimal');
    expect(keysOf('min="-10"')).toBe('text');
    expect(keysOf('', { currency: 'EUR' })).toBe('decimal');
    expect(keysOf('', { currency: 'JPY' })).toBe('numeric');
  });
});

describe('<mn-number-field>', () => {
  const put = (html: string) => {
    defineNumberField();
    const loose = document.createElement('div');
    loose.innerHTML = html;
    document.body.replaceChildren(...loose.childNodes);
    return document.querySelector('mn-number-field')!;
  };

  test('draws its field, sends its number and tells each step', () => {
    const el = put('<form><mn-number-field lang="es" name="price" label="Precio" currency="EUR" value="1234.5"></mn-number-field></form>');
    const box = el.querySelector('input')!;
    expect([plain(box.value), el.value, sentBy(el)]).toEqual(['1234,50 €', 1234.5, 'price=1234.5']);
    expect(el.querySelector('label')!.htmlFor).toBe(box.id);
    expect(el.querySelectorAll('button').length).toBe(2);

    const seen: Array<[string, number | null, number | null]> = [];
    for (const name of ['input', 'change'] as const) el.addEventListener(name, (e) => seen.push([name, e.detail.value, el.value]));
    box.focus();
    box.value = '99,9';
    box.dispatchEvent(new Event('input', { bubbles: true }));
    box.dispatchEvent(new Event('change', { bubbles: true }));
    expect(seen).toEqual([['input', 99.9, 99.9], ['change', 99.9, 99.9]]);
    expect(sentBy(el)).toBe('price=99.9');

    el.value = null;
    expect([box.value, el.value, sentBy(el), seen.length]).toEqual(['', null, 'price=', 2]);
  });

  test('knows what is wrong with it, also with the limits of its input', () => {
    const flags = ['valueMissing', 'badInput', 'rangeUnderflow', 'rangeOverflow', 'stepMismatch'] as const;
    const write = (el: ReturnType<typeof put>, text: string) => {
      const box = el.querySelector('input')!;
      box.value = text;
      box.dispatchEvent(new Event('change', { bubbles: true }));
      return flags.filter((flag) => el.validity[flag]);
    };
    const el = put('<mn-number-field lang="es" label="Unidades" required min="1" max="9"></mn-number-field>');
    expect(el.validity.valueMissing).toBe(true);
    expect([write(el, 'dos'), write(el, '0'), write(el, '12'), write(el, '3')]).toEqual([['badInput'], ['rangeUnderflow'], ['rangeOverflow'], []]);

    const own = put(`<form><mn-number-field><div class="mn-field"><div class="mn-field-box">
      <input class="mn-field-input" id="w" type="number" name="units" value="4" min="0" max="6" step="2"><label class="mn-field-label" for="w">Units</label>
    </div></div></mn-number-field></form>`);
    expect([own.value, sentBy(own), own.validity.valid]).toEqual([4, 'units=4', true]);
    expect(write(own, '8')).toEqual(['rangeOverflow']);
  });

  test('its attributes and its properties are the same thing, and what the user wrote survives them', () => {
    const el = put('<mn-number-field label="Peso" lang="es" step="0.5" value="2"></mn-number-field>');
    const text = () => plain(el.querySelector('input')!.value);
    expect([el.step, el.increment, el.min, el.buttons]).toEqual([0.5, null, null, true]);
    el.querySelectorAll('button')[1]!.click();
    expect([el.value, text()]).toEqual([2.5, '2,5']);
    el.setAttribute('unit', 'kilogram');
    expect([el.value, text()]).toEqual([2.5, '2,5 kg']);
    el.formatOptions = { minimumFractionDigits: 2 };
    expect(text()).toBe('2,50 kg');
    el.step = 'any';
    expect(el.getAttribute('step')).toBe('any');
    el.buttons = false;
    expect([el.getAttribute('buttons'), el.querySelector('button')]).toEqual(['false', null]);
    // Another value in the HTML counts again
    el.setAttribute('value', '7');
    expect([el.value, text()]).toEqual([7, '7,00 kg']);
  });
});
