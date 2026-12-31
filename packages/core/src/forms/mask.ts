/** Fields whose text has a shape: a phone, a card, the plate of a car. */
import { claim, release } from '../enhancers/claim.ts';
import { dataAttr, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { writeInto } from './value.ts';

/** What each letter of a mask takes, and whether it can be empty. Any other character stands for itself. */
const SLOTS: Readonly<Record<string, readonly [source: string, optional: boolean]>> = {
  0: ['[0-9]', false],
  9: ['[0-9]', true],
  '#': ['[0-9+\\-]', true],
  L: ['\\p{L}', false],
  '?': ['\\p{L}', true],
  A: ['[\\p{L}0-9]', false],
  a: ['[\\p{L}0-9]', true],
  '&': ['\\S', false],
  C: ['.', true],
};

/** A place for a character of the user or, without `test`, a mark that is always the same. */
interface Token {
  char: string;
  source: string;
  test?: RegExp;
  optional?: boolean;
  turn?: 'toUpperCase' | 'toLowerCase' | undefined;
}

function tokensOf(mask: string): Token[] {
  const tokens: Token[] = [];
  let turn: Token['turn'];
  for (let i = 0; i < mask.length; i++) {
    let char = mask[i]!;
    const slot = SLOTS[char];
    if (char === '>') turn = 'toUpperCase';
    else if (char === '<') turn = 'toLowerCase';
    else if (slot) tokens.push({ char, source: slot[0], optional: slot[1], test: new RegExp(`^${slot[0]}$`, 'u'), turn });
    else {
      if (char === '\\' && i + 1 < mask.length) char = mask[++i]!;
      tokens.push({ char, source: char.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&') });
    }
  }
  return tokens;
}

/** The texts that are whole. The marks after the last place that has to be filled are only there if something follows. */
function patternOf(tokens: readonly Token[]): string {
  const last = tokens.findLastIndex(({ test, optional }) => test && !optional);
  const each = ({ source, optional }: Token) => (optional ? `${source}?` : source);
  let rest = '';
  let hasSlots = false;
  for (const token of tokens.slice(last + 1).reverse()) {
    hasSlots ||= Boolean(token.test);
    rest = token.test ? each(token) + rest : `(?:${token.source}${hasSlots ? '(?!$)' : ''}${rest})?`;
  }
  return tokens.slice(0, last + 1).map(each).join('') + rest;
}

const isWord = (char: string) => /[\p{L}\p{N}]/u.test(char);

interface Fit {
  text: string;
  /** Only what the user writes. */
  unmasked: string;
  /** Where the cursor goes. */
  caret: number;
  /** The same, once it has jumped over the marks that come after it. */
  next: number;
  /** Where the letters and numbers that do not fit end. */
  lost: number[];
  /** How many of the mask nobody has written. */
  added: number;
}

function fitIn(tokens: readonly Token[], raw: string, caret: number): Fit {
  const fit: Fit = { text: '', unmasked: '', caret: 0, next: -1, lost: [], added: 0 };
  let at = 0;
  let end = 0;
  for (const char of raw) {
    end += char.length;
    const takes = ({ test, char: mark }: Token) => (test ? test.test(char) : mark === char);
    let to = at;
    // It goes in the first place that takes it, without leaving behind one that cannot be empty
    while (to < tokens.length && !takes(tokens[to]!) && (!tokens[to]!.test || tokens[to]!.optional)) to++;
    const token = tokens[to];
    if (!token || !takes(token)) {
      if (isWord(char)) fit.lost.push(end);
      continue;
    }
    for (const { test, char: mark } of tokens.slice(at, to)) {
      if (test) continue;
      fit.text += mark;
      if (isWord(mark)) fit.added++;
    }
    at = to + 1;
    if (token.test && end > caret && fit.next < 0) fit.next = fit.text.length;
    const put = token.turn ? char[token.turn]() : char;
    fit.text += put;
    if (token.test) fit.unmasked += put;
    if (end <= caret) fit.caret = fit.text.length;
  }
  if (fit.next < 0) fit.next = fit.caret;
  // With nothing else to write, what is left is the end of the mask
  const rest = tokens.slice(at);
  if (fit.text && !rest.some(({ test }) => test)) fit.text += rest.map(({ char }) => char).join('');
  return fit;
}

export interface Mask {
  /** For the `pattern` of an input: the browser says what is wrong while the text is not whole. */
  readonly pattern: string;
  /** Puts the marks in a text: `21122026` → `21/12/2026`. What does not fit is left out. */
  format: (text: string) => string;
  /** Only what the user writes: `21/12/2026` → `21122026`. */
  unmask: (text: string) => string;
  /** Nothing is missing. */
  isComplete: (text: string) => boolean;
}

function compile(mask: string) {
  const masks = mask.split('||').map((one) => tokensOf(one.trim()));
  const pattern = masks.map(patternOf).join('|');
  const whole = new RegExp(`^(?:${pattern})$`, 'u');
  /** The mask that loses the least, puts the least of its own and is whole or, if not, the shortest one. */
  const fit = (raw: string, caret = raw.length): Fit => {
    const ranked = masks.map((tokens) => {
      const found = fitIn(tokens, raw, caret);
      const slots = tokens.filter(({ test }) => test).length;
      return { found, rank: [found.lost.length, found.added, whole.test(found.text) ? 0 : 1, slots] };
    });
    ranked.sort((a, b) => a.rank.map((cost, i) => cost - b.rank[i]!).find((difference) => difference !== 0) ?? 0);
    return ranked[0]!.found;
  };
  /** Whether the keys for numbers of a phone are enough: they are not if a mark has to be written to go on. */
  const isNumeric = masks.every((tokens) => {
    const optional = tokens.findIndex((token) => token.optional);
    const mark = optional < 0 ? -1 : tokens.findIndex(({ test }, i) => i > optional && !test);
    return tokens.every(({ test, char }) => !test || char === '0' || char === '9') && !(mark >= 0 && tokens.slice(mark).some(({ test }) => test));
  });
  return { pattern, whole, fit, isNumeric };
}

/**
 * A mask on its own, to show or to check texts without a field. `0` is a digit, `L` a letter, `A` any of them and `&`
 * anything but a space; `9`, `?`, `a` and `C` are the same ones when they can be empty, and `#` is a digit or a sign.
 * After `>` letters turn into capitals, and after `<` into small ones. With `||` between several masks, the one that
 * fits best counts, and with `\` before it, a letter stands for itself.
 */
export function createMask(mask: string): Mask {
  const { pattern, whole, fit } = compile(mask);
  return {
    pattern,
    format: (text) => fit(text).text,
    unmask: (text) => fit(text).unmasked,
    isComplete: (text) => whole.test(fit(text).text),
  };
}

export interface MaskedFieldOptions extends EnhanceOptions {
  /** `00/00/0000`, as `createMask` takes it. By default, the one of `data-mn-mask`. */
  mask?: string;
  /** With every key. */
  onInput?: (detail: MaskedFieldDetail) => void;
  /** Once the user leaves the field. */
  onChange?: (detail: MaskedFieldDetail) => void;
}

export interface MaskedFieldDetail {
  /** The text as it shows, which is what the form sends. */
  value: string;
  /** Only what the user has written. */
  unmasked: string;
  /** Nothing is missing. */
  complete: boolean;
}

export type MaskedFieldHandle = (() => void) & {
  /** Puts the marks in what the page has just written in the input. */
  refresh: () => void;
};

/**
 * Enhances an `<input data-mn-mask="00/00/0000">`: it puts the marks while the user writes, leaves out what does not
 * fit and, until the text is whole, the browser says that it is wrong. It never takes away what was already written.
 */
export function enhanceMaskedField(input: HTMLInputElement, options: MaskedFieldOptions = {}): MaskedFieldHandle {
  const mask = options.mask ?? input.getAttribute(dataAttr('mask', options.prefix ?? getPrefix()));
  if (!mask || !claim(input, 'masked-field')) return Object.assign(() => {}, { refresh: () => {} });
  const { pattern, whole, fit, isNumeric } = compile(mask);

  const own = [['pattern', pattern], ...(isNumeric ? [['inputmode', 'numeric']] : [])].filter(([name]) => !input.hasAttribute(name!));
  for (const [name, value] of own) input.setAttribute(name!, value!);

  const refresh = () => {
    const { text, lost } = fit(input.value);
    // One that does not fit stays as the page wrote it, and is wrong
    if (!lost.length && text !== input.value) writeInto(input, text);
  };
  const detail = (): MaskedFieldDetail => ({
    value: input.value,
    unmasked: fit(input.value).unmasked,
    complete: whole.test(input.value),
  });

  /** The text and the selection before the last change. */
  let before: { text: string; start: number; end: number } | null = null;
  const remember = () => {
    const { value: text, selectionStart, selectionEnd } = input;
    before = { text, start: selectionStart ?? text.length, end: selectionEnd ?? text.length };
  };
  const onBeforeInput = (e: InputEvent) => {
    if (!e.isComposing) remember();
  };

  const write = (text: string, start: number, end = start) => {
    if (text === input.value) return;
    writeInto(input, text);
    // The ones of an e-mail or a number have no selection, and without the focus nobody needs it
    if (document.activeElement === input && input.selectionStart !== null) input.setSelectionRange(start, end);
  };
  const sync = (type: string) => {
    const raw = input.value;
    const place = input.selectionStart ?? raw.length;
    const { text, unmasked, caret, next, lost } = fit(raw, place);
    const isDeletion = type.startsWith('delete');
    // An event without a type is not of the keyboard: the browser has filled the field in
    const isTyped = Boolean(before) && (isDeletion || type.startsWith('insert'));
    const wasThere = (end: number) => isDeletion || end <= before!.start || end > place;
    if (isTyped && lost.some(wasThere)) {
      // What is deleted leaves a gap for the user to fill; what is typed does not come in
      if (!isDeletion) write(before!.text, before!.start, before!.end);
    } else if (isDeletion && !unmasked) write(text.slice(0, caret), caret);
    else write(text, type === 'deleteContentForward' ? next : caret);
    before = null;
  };

  const onInput = (e: Event) => {
    const { isComposing, inputType } = e as InputEvent;
    // Accents and the keyboards of some languages write a letter in several steps
    if (!isComposing) sync(inputType ?? '');
    options.onInput?.(detail());
  };
  const onComposed = () => {
    const raw = input.value;
    sync('insertText');
    // Nobody else hears of what has just changed
    if (input.value !== raw) input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const onChange = () => options.onChange?.(detail());
  // The input gets its first text back after the event
  const onReset = () => setTimeout(refresh);

  const { form } = input;
  // Before the listeners of the page, which have to find the text already in order
  const events: ReadonlyArray<[EventTarget | null, string, (e: never) => void]> = [
    [input, 'beforeinput', onBeforeInput],
    [input, 'compositionstart', remember],
    [input, 'compositionend', onComposed],
    [input, 'input', onInput],
    [input, 'change', onChange],
    [form, 'reset', onReset],
  ];
  for (const [el, type, listener] of events) el?.addEventListener(type, listener as EventListener, true);
  refresh();

  return Object.assign(
    () => {
      for (const [el, type, listener] of events) el?.removeEventListener(type, listener as EventListener, true);
      for (const [name] of own) input.removeAttribute(name!);
      release(input, 'masked-field');
    },
    { refresh },
  );
}
