/** Texts with a shape: how the mask reads them and what the field does while the user writes. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, createMask, enhanceMaskedField, type MaskedFieldDetail } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

describe('Masks', () => {
  test('they put the marks, and also give the text without them', () => {
    const date = createMask('00/00/0000');
    expect(date.format('21122026')).toBe('21/12/2026');
    expect(date.format('21/12/2026')).toBe('21/12/2026');
    expect(date.format('21-12-2026 ')).toBe('21/12/2026');
    expect(date.unmask('21/12/2026')).toBe('21122026');
    // The mark waits for what comes after it, unless it is written
    expect([date.format('21'), date.format('21/'), date.format('211')]).toEqual(['21', '21/', '21/1']);
    expect([date.isComplete('21/12/2026'), date.isComplete('21/12/20'), date.isComplete('')]).toEqual([true, false, false]);
  });

  test('the end of the mask comes on its own', () => {
    expect(createMask('(00) 00%').format('1234')).toBe('(12) 34%');
    expect(createMask('(00) 00%').format('123')).toBe('(12) 3');
  });

  test('what can be empty is left behind by the mark that follows', () => {
    const ip = createMask('099.099.099.099');
    expect(ip.format('10.0.0.1')).toBe('10.0.0.1');
    expect(ip.format('192168001001')).toBe('192.168.001.001');
    expect([ip.isComplete('10.0.0.1'), ip.isComplete('10.0.0')]).toEqual([true, false]);
    const zip = createMask('00000-9999');
    expect([zip.isComplete('12345'), zip.isComplete('12345-'), zip.isComplete('12345-6789')]).toEqual([true, false, true]);
  });

  test('letters, capitals and the ones that stand for themselves', () => {
    const plate = createMask('>LL-000');
    expect(plate.format('ab429')).toBe('AB-429');
    expect(plate.format('4ab42')).toBe('AB-42');
    expect(createMask('\\# >L').format('a')).toBe('# A');
    expect(createMask('<AAAA').format('AbC1')).toBe('abc1');
    expect(createMask('LLL').format('ñáé')).toBe('ñáé');
  });

  test('a prefix can be written or not', () => {
    const phone = createMask('+56 \\9 0000 0000');
    for (const text of ['12345678', '912345678', '56912345678', '+56912345678', '+56 9 1234 5678']) {
      expect([text, phone.format(text)]).toEqual([text, '+56 9 1234 5678']);
    }
    expect(phone.unmask('+56 9 1234 5678')).toBe('12345678');
  });

  test('of several masks, the one that fits counts', () => {
    const phone = createMask('000-0000||000-000-0000');
    expect([phone.format('5551234'), phone.format('5551234567')]).toEqual(['555-1234', '555-123-4567']);
    const tax = createMask('000.000.000-00||00.000.000/0000-00');
    expect(tax.format('12345678901')).toBe('123.456.789-01');
    expect(tax.format('123.456.789-012')).toBe('12.345.678/9012');
    const lines = createMask('+56 \\9 0000 0000||+56 2 0000 0000');
    expect([lines.format('2'), lines.format('9'), lines.format('+56 2 1')]).toEqual(['+56 2', '+56 9', '+56 2 1']);
  });

  test('its pattern is good for an input', () => {
    for (const mask of ['00/00/0000', '(00) 00%', '099.099.099.099', '>LL-000', '#99', '000-0000||000-000-0000', '00000-9999', '&&/CC', '[0]{0}|0^$*+?\\\\']) {
      expect(() => new RegExp(`^(?:${createMask(mask).pattern})$`, 'v')).not.toThrow();
    }
  });
});

describe('Masked field', () => {
  let win: Window;

  beforeEach(() => {
    win = new Window({ url: 'http://localhost/' });
    Object.assign(globalThis, { window: win, document: win.document, HTMLElement: win.HTMLElement, Event: win.Event });
    configureMoni({ prefix: DEFAULT_PREFIX, defaults: {}, labels: {} });
  });
  afterEach(async () => {
    await win.happyDOM.close();
  });

  function field(mask: string, value = ''): HTMLInputElement {
    document.body.innerHTML = `<form><input data-mn-mask="${mask}" value="${value}"></form>`;
    return document.querySelector('input')!;
  }
  const fire = (el: HTMLInputElement, name: string, inputType = '', isComposing = false) =>
    el.dispatchEvent(Object.assign(new Event(name, { bubbles: true }), { inputType, isComposing }));

  /** Does what a browser does with a key or a paste. */
  function edit(el: HTMLInputElement, inputType: string, text = ''): void {
    fire(el, 'beforeinput', inputType);
    let [from, to] = [el.selectionStart!, el.selectionEnd!];
    if (from === to && inputType === 'deleteContentBackward') from = Math.max(0, from - 1);
    if (from === to && inputType === 'deleteContentForward') to++;
    el.value = el.value.slice(0, from) + text + el.value.slice(to);
    el.setSelectionRange(from + text.length, from + text.length);
    fire(el, 'input', inputType);
  }
  const write = (el: HTMLInputElement, text: string) => {
    for (const char of text) edit(el, 'insertText', char);
  };
  const place = (el: HTMLInputElement, from: number, to = from) => {
    el.focus();
    el.setSelectionRange(from, to);
  };
  /** The text, with the cursor in it. */
  const see = (el: HTMLInputElement) => `${el.value.slice(0, el.selectionStart!)}|${el.value.slice(el.selectionStart!)}`;

  test('the marks appear while the user writes, and what does not fit does not', () => {
    const el = field('00/00/0000');
    enhanceMaskedField(el);
    place(el, 0);
    write(el, '2a1');
    expect(see(el)).toBe('21|');
    write(el, '1');
    expect(see(el)).toBe('21/1|');
    write(el, '2/20267');
    expect(see(el)).toBe('21/12/2026|');
  });

  test('the cursor stays where the user is', () => {
    const el = field('0000 0000 0000', '1234 5678');
    enhanceMaskedField(el);
    place(el, 2);
    write(el, '9');
    expect(see(el)).toBe('129|3 4567 8');
    write(el, '99');
    expect(see(el)).toBe('1299 9|345 678');
    edit(el, 'deleteContentBackward');
    expect(see(el)).toBe('1299 |3456 78');
    edit(el, 'deleteContentBackward');
    expect(see(el)).toBe('1299| 3456 78');
    edit(el, 'deleteContentForward');
    expect(see(el)).toBe('1299 |3456 78');
    edit(el, 'deleteContentForward');
    expect(see(el)).toBe('1299 |4567 8');
  });

  test('a full field takes nothing more, as with `maxlength`', () => {
    const el = field('00/00', '12/34');
    enhanceMaskedField(el);
    place(el, 1);
    write(el, '9');
    expect(see(el)).toBe('1|2/34');
    place(el, 0, 2);
    write(el, '9');
    expect(see(el)).toBe('9|3/4');
    place(el, 0, 4);
    edit(el, 'insertFromPaste', '31129999');
    expect(see(el)).toBe('31/12|');
  });

  test('taking a letter away does not take the rest with it', () => {
    const el = field('>LL-000', 'ab-123');
    enhanceMaskedField(el);
    expect(el.value).toBe('AB-123');
    place(el, 1);
    edit(el, 'deleteContentBackward');
    expect(see(el)).toBe('|B-123');
    // There is no room for a number there
    write(el, '7');
    expect(see(el)).toBe('|B-123');
    write(el, 'x');
    expect(see(el)).toBe('X|B-123');
  });

  test('without what the user wrote, the marks go away too', () => {
    const el = field('99 %', '5 %');
    enhanceMaskedField(el);
    place(el, 1);
    edit(el, 'deleteContentBackward');
    expect(el.value).toBe('');
  });

  test('a letter that is written in several steps is left to finish', () => {
    const el = field('>LL-000');
    const seen: MaskedFieldDetail[] = [];
    enhanceMaskedField(el, { onInput: (detail) => seen.push(detail) });
    place(el, 0);
    fire(el, 'compositionstart');
    el.value = 'á';
    el.setSelectionRange(1, 1);
    fire(el, 'input', 'insertCompositionText', true);
    expect(el.value).toBe('á');
    fire(el, 'compositionend');
    expect(el.value).toBe('Á');
    expect(seen.at(-1)).toEqual({ value: 'Á', unmasked: 'Á', complete: false });
  });

  test('it says what is written, whole or not', () => {
    const el = field('00/00');
    const seen: Array<[string, MaskedFieldDetail]> = [];
    enhanceMaskedField(el, { onInput: (detail) => seen.push(['input', detail]), onChange: (detail) => seen.push(['change', detail]) });
    place(el, 0);
    write(el, '123');
    fire(el, 'change');
    write(el, '4');
    expect(seen.slice(-2)).toEqual([
      ['change', { value: '12/3', unmasked: '123', complete: false }],
      ['input', { value: '12/34', unmasked: '1234', complete: true }],
    ]);
  });

  test('the browser knows the shape, and a phone the keys', () => {
    const el = field('00/00');
    const undo = enhanceMaskedField(el);
    expect([el.pattern, el.inputMode]).toEqual(['[0-9][0-9]\\/[0-9][0-9]', 'numeric']);
    undo();
    expect([el.hasAttribute('pattern'), el.hasAttribute('inputmode')]).toEqual([false, false]);

    const keysOf = (mask: string) => {
      const input = field(mask);
      enhanceMaskedField(input);
      return input.getAttribute('inputmode');
    };
    // A dot has to be written to go on
    expect(keysOf('099.099')).toBeNull();
    expect(keysOf('00000-9999')).toBe('numeric');
    expect(keysOf('LL-00')).toBeNull();
  });

  test('what the page writes also gets its marks, on asking for it and with a reset', async () => {
    const el = field('00/00', '1231');
    const mask = enhanceMaskedField(el);
    expect(el.value).toBe('12/31');
    el.value = '0101';
    mask.refresh();
    expect(el.value).toBe('01/01');
    // One that does not fit is not cut without a word
    el.value = '010101';
    mask.refresh();
    expect(el.value).toBe('010101');
    el.form!.reset();
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(el.value).toBe('12/31');
  });
});
