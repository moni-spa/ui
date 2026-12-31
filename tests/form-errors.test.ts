/** Checks of a form: which text is shown, where, and what is left when it is fixed. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  configureMoni,
  enhanceField,
  enhanceForm,
  LABELS_ES,
  validateField,
  validateForm,
} from '../packages/core/src/index.ts';
import { errorText } from '../packages/core/src/forms/validate.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { wait } from './helpers/wait.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    HTMLInputElement: win.HTMLInputElement,
    Event: win.Event,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX });
});
afterEach(async () => {
  await win.happyDOM.close();
});

const $ = <T extends Element = HTMLInputElement>(selector: string) => document.querySelector<T>(selector)!;
const field = (control: string, below = '', attributes = '') =>
  `<div class="mn-field" ${attributes}><div class="mn-field-box">${control}</div>${below}</div>`;
const write = (selector: string, value: string, type = 'input') => {
  $(selector).value = value;
  $(selector).dispatchEvent(new Event(type, { bubbles: true }));
};
/** Sends the form and tells whether the page has heard it. */
function send(form = $<HTMLFormElement>('form'), submitter?: HTMLElement): boolean {
  let heard = false;
  const hear = () => (heard = true);
  form.addEventListener('submit', hear);
  const event = new Event('submit', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'submitter', { value: submitter ?? null });
  form.dispatchEvent(event);
  form.removeEventListener('submit', hear);
  return heard;
}

describe('Fields', () => {
  test('the message follows what is wrong, and the line goes back to what it said', () => {
    document.body.innerHTML = field('<input id="mail" type="email" required />', '<div class="mn-field-supporting">For the <b>receipt</b></div>');
    const line = $('.mn-field-supporting');
    const mail = $('#mail');

    mail.setCustomValidity('Empty');
    expect(validateField($('.mn-field')).message).toBe('Empty');
    mail.setCustomValidity('Not an address');
    expect(validateField(mail).message).toBe('Not an address');
    expect(line.textContent).toBe('Not an address');
    expect(mail.getAttribute('aria-describedby')).toBe(line.id);

    mail.setCustomValidity('');
    mail.value = 'ana@example.com';
    expect(validateField(mail)).toMatchObject({ valid: true, message: '' });
    expect(line.innerHTML).toBe('For the <b>receipt</b>');
    expect([mail, $('.mn-field')].map((el) => el.hasAttribute('aria-invalid') || el.hasAttribute('data-mn-error'))).toEqual([false, false]);
  });

  test('the text of the page goes first, except when it says something else from code', () => {
    document.body.innerHTML = field('<input required />', '<div class="mn-field-supporting"><span data-mn-error-msg>Write a name</span></div>');
    const line = $('[data-mn-error-msg]');
    expect(validateField($('input')).message).toBe('Write a name');
    $('input').setCustomValidity('Somebody has it');
    expect(validateField($('input')).message).toBe('Somebody has it');
    expect(line.textContent).toBe('Somebody has it');
    $('input').setCustomValidity('');
    expect(validateField($('input')).message).toBe('Write a name');
    expect(line.textContent).toBe('Write a name');
  });

  test('without a line under it, the field gets one while it is wrong', () => {
    document.body.innerHTML = field('<input required />');
    validateField($('input'));
    const line = $<HTMLElement>('.mn-field > .mn-field-supporting');
    expect(line.textContent).not.toBe('');
    expect(line.hidden).toBe(false);
    $('input').value = 'Ada';
    validateField($('input'));
    expect([line.hidden, line.textContent]).toEqual([true, '']);
    $('input').value = '';
    validateField($('input'));
    expect(document.querySelectorAll('.mn-field-supporting').length).toBe(1);
    expect(line.hidden).toBe(false);
  });

  test('a required value is asked for with the label of the page, if it has one', () => {
    document.body.innerHTML = '<input id="a" required /><input id="b" required />';
    $('#b').setCustomValidity('Only in capitals');
    const { labels } = configureMoni({ labels: { required: LABELS_ES.required } });
    expect(labels.required).toBe('Obligatorio');
    expect(errorText($<HTMLInputElement>('#a'))).toBe('Obligatorio');
    configureMoni({ labels: { required: undefined } as never });
    expect(errorText($<HTMLInputElement>('#a'))).not.toBe('Obligatorio');
  });

  test('the help is read with its field, and the counter works without a form', () => {
    document.body.innerHTML =
      field('<input id="one" maxlength="20" value="Ada" />', '<div class="mn-field-supporting">Help <span data-mn-counter></span></div>') +
      field('<input id="two" aria-describedby="mine" />', '<div class="mn-field-supporting">Help</div>');
    const undo = Array.from(document.querySelectorAll<HTMLElement>('.mn-field'), (el) => enhanceField(el));
    expect($('#one').getAttribute('aria-describedby')).toBe($('.mn-field-supporting').id);
    expect($('#two').getAttribute('aria-describedby')).toBe('mine');
    expect($('[data-mn-counter]').textContent).toBe('3 / 20');
    write('#one', 'Ada L.');
    expect($('[data-mn-counter]').textContent).toBe('6 / 20');
    for (const stop of undo) stop();
    write('#one', '');
    expect($('[data-mn-counter]').textContent).toBe('6 / 20');
  });
});

describe('Forms', () => {
  test('the page only hears `submit` when everything is right', () => {
    document.body.innerHTML = `<form>${field('<input id="name" required />')}<label class="mn-checkbox"><input id="terms" type="checkbox" required /> Terms</label><p data-mn-error-msg></p><button id="draft" formnovalidate>Save</button></form>`;
    const form = $<HTMLFormElement>('form');
    const stop = enhanceForm(form);
    expect(form.noValidate).toBe(true);
    expect(send()).toBe(false);
    expect(document.activeElement).toBe($('#name') as Element);
    expect([$('.mn-field'), $('.mn-checkbox')].map((el) => el.hasAttribute('data-mn-error'))).toEqual([true, true]);
    expect($('p').hasAttribute('data-mn-error')).toBe(true);
    expect($('#terms').getAttribute('aria-describedby')).toBe($('p').id);

    const draft = $<HTMLButtonElement>('#draft');
    Object.defineProperty(draft, 'formNoValidate', { value: true });
    expect(send(form, draft)).toBe(true);

    write('#name', 'Ada');
    $('#terms').checked = true;
    $('#terms').dispatchEvent(new Event('change', { bubbles: true }));
    expect(document.querySelectorAll('[data-mn-error]').length).toBe(0);
    expect(send()).toBe(true);

    stop();
    expect(form.noValidate).toBe(false);
    write('#name', '');
    expect(send()).toBe(true);
  });

  test('a group of radios is a single question', () => {
    document.body.innerHTML = `<form><fieldset>
      <label class="mn-radio"><input type="radio" name="plan" value="a" required /> A</label>
      <label class="mn-radio"><input type="radio" name="plan" value="b" /> B</label>
      ${field('<input id="other" />', '<div class="mn-field-supporting"><span data-mn-error-msg>Of the field</span></div>')}
      <p data-mn-error-msg>Choose one</p></fieldset></form>`;
    enhanceForm($<HTMLFormElement>('form'));
    // happy-dom only finds it missing in the radio that has the attribute
    expect(send()).toBe(false);
    expect($('p').hasAttribute('data-mn-error')).toBe(true);
    expect($('.mn-field [data-mn-error-msg]').textContent).toBe('Of the field');
    expect(document.querySelectorAll('.mn-radio[data-mn-error]').length).toBe(2);
  });

  test('a page that cancels `invalid` shows it in its own way', () => {
    document.body.innerHTML = `<form>${field('<input required />')}</form>`;
    $('input').addEventListener('invalid', (e) => e.preventDefault());
    enhanceForm($<HTMLFormElement>('form'));
    expect(send()).toBe(false);
    expect($('.mn-field').hasAttribute('data-mn-error')).toBe(false);
    expect(document.querySelector('.mn-field-supporting')).toBeNull();
    expect(document.activeElement).toBe($('input') as Element);
  });

  test('one step of a form can be checked on its own', () => {
    document.body.innerHTML = `<form><fieldset id="first">${field('<input id="a" required />')}</fieldset><fieldset id="second">${field('<input id="b" required />')}</fieldset></form>`;
    const [first, second] = [$<HTMLFieldSetElement>('#first'), $<HTMLFieldSetElement>('#second')];
    $('#a').value = 'Ada';
    if (!first.elements) for (const el of [first, second]) Object.defineProperty(el, 'elements', { get: () => el.querySelectorAll('input') });
    expect(validateForm(first)).toBe(true);
    expect(document.querySelectorAll('[data-mn-error]').length).toBe(0);
    expect(validateForm(second)).toBe(false);
    expect(document.activeElement).toBe($('#b') as Element);
  });

  test('an error that came with the page goes away with the value it was about', async () => {
    document.body.innerHTML = `<form>
      ${field('<input id="mail" value="ana@example.com" />', '<div class="mn-field-supporting"><span data-mn-error-msg>Already taken</span></div>', 'data-mn-error')}
      ${field('<input id="name" />')}</form>`;
    enhanceForm($<HTMLFormElement>('form'));
    write('#name', 'Ada');
    expect($('.mn-field').hasAttribute('data-mn-error')).toBe(true);
    write('#mail', 'ada@example.com');
    expect([$('.mn-field').hasAttribute('data-mn-error'), $('[data-mn-error-msg]').textContent]).toEqual([false, '']);
    await wait();
  });
});
