/** A field for a number: it shows it as the language writes it, and goes up and down with the arrows or with two buttons. */
import { announce } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { typedField } from '../forms/typed.ts';
import { errorText } from '../forms/validate.ts';
import type { ValueHandle } from '../forms/value.ts';
import { ICON_ADD, ICON_REMOVE, svgIcon } from '../icons/svg.ts';
import { localeOf, plainDigits } from '../locale.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabel, getPrefix, nextId } from '../prefix.ts';
import { iconBtn, inertHandle } from './picker-parts.ts';
import { decimalMark, onlyNumber } from './read-number.ts';

export interface NumberLimits {
  /** The smallest number that is right. */
  min?: number | null | undefined;
  /** The largest number that is right. */
  max?: number | null | undefined;
  /**
   * Which numbers are right, counting from `min`: with `0.5`, only wholes and halves; with `any`, all of them. By
   * default, `1`; with a `currency`, its smallest coin.
   */
  step?: number | 'any' | null | undefined;
}

export interface NumberFieldOptions extends EnhanceOptions, NumberLimits {
  /** The number at the start. By default, the one of the input; so are `min`, `max` and `step`. */
  value?: number | null;
  /** How much each press adds or takes away. By default, `step`; without one, `1`. */
  increment?: number;
  /** The number is money, in this currency: `EUR`. */
  currency?: string;
  /** The number is a quantity of this unit, by its name in `Intl`: `kilogram`, `percent`. */
  unit?: string;
  /** Any other look, with the options of `Intl.NumberFormat`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Language of the number. By default, the one of the page. */
  locale?: string;
  /** Name of the number in the form. By default, the one of the input. */
  name?: string;
  /** Draws the two buttons, if the page has none. */
  buttons?: boolean;
  /** Each number that the user goes through, also while writing it. */
  onInput?: (detail: NumberFieldDetail) => void;
  /** The number that the user stays with. */
  onChange?: (detail: NumberFieldDetail) => void;
}

/** `detail` of the `input` and `change` events. */
export interface NumberFieldDetail {
  /** `null` while there is nothing, or something that is not a number. */
  value: number | null;
}

export type NumberFieldHandle = ValueHandle<number | null> & {
  /** Checks the number again. */
  refresh: () => void;
};

/** `0.25` has two, and `5` has none. */
function decimalsOf(value: number): number {
  const [digits = '', power = '0'] = String(value).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(power));
}

const numberIn = (text: string | null): number | null => (!text?.trim() || Number.isNaN(Number(text)) ? null : Number(text));

/** `0.01` for the euro, and `1` for the yen. */
function smallestCoin(currency: string): number {
  try {
    const { maximumFractionDigits } = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions();
    return Number(`1e-${maximumFractionDigits}`);
  } catch {
    return 1;
  }
}

/** The limits that the page gives, or the ones of the input. `press` is what each press adds, if nobody says it. */
export function numberLimits(
  input: Element | null | undefined,
  { min, max, step, currency }: NumberLimits & { currency?: string | null | undefined },
): NumberLimits & { step: number | 'any'; press: number } {
  const read = (name: string) => input?.getAttribute(name) ?? null;
  const asked = step ?? read('step');
  const own = asked === 'any' ? asked : Number(asked) > 0 ? Number(asked) : null;
  return {
    min: min ?? numberIn(read('min')),
    max: max ?? numberIn(read('max')),
    step: own ?? (currency ? smallestCoin(currency) : 1),
    press: typeof own === 'number' ? own : 1,
  };
}

/** Why a number cannot be, in the words of the browser. */
export function numberProblem(value: number | null, { min, max, step }: NumberLimits): [flags: ValidityStateFlags, message: string] | null {
  if (value === null) return null;
  const probe = document.createElement('input');
  probe.type = 'number';
  for (const [name, limit] of Object.entries({ min, max, step })) {
    if (typeof limit === 'number' || limit) probe.setAttribute(name, String(limit));
  }
  // As a property: in the attribute, it would be the number that the steps count from
  probe.value = String(value);
  const { valid, rangeUnderflow, rangeOverflow, stepMismatch } = probe.validity;
  return valid ? null : [{ rangeUnderflow, rangeOverflow, stepMismatch }, errorText(probe)];
}

/** How a language writes the numbers of a field, and how it reads them. */
export function numberTextOf(
  locale: string,
  { currency, unit, formatOptions, step }: Pick<NumberFieldOptions, 'currency' | 'unit' | 'formatOptions' | 'step'> = {},
) {
  const make = (look: Intl.NumberFormatOptions) => {
    const { minimumFractionDigits: usual = 0, style } = new Intl.NumberFormat(locale, look).resolvedOptions();
    // No decimal is hidden, and the ones that are always there, as the cents, are not when only whole numbers are right
    const { maximumFractionDigits = 20, minimumFractionDigits = Number.isInteger(step) ? 0 : Math.min(usual, maximumFractionDigits) } = look;
    return { format: new Intl.NumberFormat(locale, { ...look, minimumFractionDigits, maximumFractionDigits }), isPercent: style === 'percent' };
  };
  const look: Intl.NumberFormatOptions = {
    ...(currency ? { style: 'currency', currency } : unit ? { style: 'unit', unit } : {}),
    ...formatOptions,
  };
  let made: ReturnType<typeof make>;
  try {
    made = make(look);
  } catch {
    // A currency or a unit that does not exist
    made = make({});
  }
  const { format, isPercent } = made;
  const bare = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 20 });
  const plain = plainDigits(locale);
  const decimal = decimalMark(locale);
  // `kilo` and `kilos` can be two words
  const units = [0, 1, 2, 5, 1.5].flatMap((value) => format.formatToParts(value)).filter(({ type }) => /^(?:currency|unit)$/.test(type));
  const words = [...new Set([...units.map(({ value }) => value), ...(currency ? [currency] : [])])];
  /** With the style of the percentages, 0.25 is written as 25. */
  const times = (value: number, by: number) => (isPercent ? Number((value * by).toPrecision(15)) : value);
  return {
    /** `1.234,50 €` */
    write: (value: number | null) => (value === null ? '' : format.format(value)),
    /** `1234,5`, which is easier to correct. */
    edit: (value: number | null) => (value === null ? '' : bare.format(times(value, 100))),
    /** Any of the two, and what people write. It gives `undefined` with something else. */
    read: (text: string): number | undefined => {
      const value = onlyNumber(plain(text), decimal, words);
      return Number.isNaN(value) ? undefined : times(value, 0.01);
    },
  };
}

/**
 * Enhances `.mn-number-field`, which has a text field inside: what is written is read as the language writes it,
 * and shown in order when the user leaves the field. The arrows add and take away, and so do two buttons: the ones
 * that the page has, with `[data-mn-step-down]` and `[data-mn-step-up]`, or the ones that it draws in the field.
 *
 * The input can be `type="number"`: with its `name`, `value`, `min`, `max` and `step`, it works without JavaScript too.
 */
export function enhanceNumberField(container: HTMLElement, options: NumberFieldOptions = {}): NumberFieldHandle {
  const prefix = options.prefix ?? getPrefix();
  const inert = Object.assign(inertHandle<number | null>(null), { refresh: () => {} });
  const input = container.querySelector<HTMLInputElement>('input:not([type="hidden"])');
  if (!input || !claim(container, 'number-field')) return inert;

  const given = readOptions(
    container,
    options,
    {
      value: Number,
      min: Number,
      max: Number,
      step: String,
      increment: Number,
      currency: String,
      unit: String,
      locale: String,
      name: String,
      buttons: true,
    },
    prefix,
  );
  const limits = numberLimits(input, given);
  const { min, max, step } = limits;
  const increment = given.increment ?? limits.press;
  const text = numberTextOf(localeOf(container, given.locale), { ...given, formatOptions: options.formatOptions, step });

  // Written in the HTML, it is a number of HTML, whatever the language
  const written = input.value;
  const first = options.value === null ? null : (given.value ?? numberIn(written) ?? text.read(written) ?? null);
  const hasDecimals = step === 'any' || decimalsOf(step) > 0;

  const typed = typedField<number | null, NumberFieldDetail>(container, input, {
    prefix,
    first,
    empty: null,
    hint: text.edit(hasDecimals ? 1234.5 : 1234),
    // The keys for numbers of a phone have no sign
    inputMode: Number(min) < 0 ? 'text' : hasDecimals ? 'decimal' : 'numeric',
    read: text.read,
    write: text.write,
    edit: text.edit,
    keyOf: (value) => String(value ?? ''),
    problem: (value) => numberProblem(value, limits)?.[1] ?? '',
    fields: (value, ownName) => [[given.name ?? ownName, String(value ?? '')]],
    detail: (value) => ({ value }),
    onChange: options.onChange,
    onInput: options.onInput ?? (() => {}),
  });

  /** The number after this one, or before it, or `null` if there are no more. */
  const next = (way: 1 | -1, presses = 1): number | null => {
    const from = typed.value ?? 0;
    const start = min ?? 0;
    const digits = Math.max(...[from, increment, start, Number(step) || 0].map(decimalsOf));
    const round = (value: number) => Number(value.toFixed(Math.min(digits, 20)));
    let to = round(from + way * presses * increment);
    let last = max ?? Number.POSITIVE_INFINITY;
    if (step !== 'any') {
      const places = (value: number) => Number(((value - start) / step).toFixed(8));
      // One that is not in its place goes first to the nearest one that is
      if (!Number.isInteger(places(from))) to = round(start + Math[way > 0 ? 'ceil' : 'floor'](places(from)) * step);
      if (max !== null) last = round(start + Math.floor(places(last)) * step);
    }
    to = Math.max(Math.min(to, last), min ?? Number.NEGATIVE_INFINITY);
    return typed.value !== null && (to - from) * way <= 0 ? null : to;
  };
  const move = (way: 1 | -1, presses?: number) => {
    const to = next(way, presses);
    if (to !== null) typed.pass(to);
  };
  /** The user stays there, and has to hear where: the text has changed on its own. */
  const stay = () => {
    typed.choose(typed.value);
    announce(text.write(typed.value), 'assertive', container);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const isPage = e.key.startsWith('Page');
    const way = /^(?:Arrow|Page)Up$/.test(e.key) ? 1 : /^(?:Arrow|Page)Down$/.test(e.key) ? -1 : 0;
    if (!way || e.altKey || e.ctrlKey || e.metaKey || input.disabled || input.readOnly) return;
    e.preventDefault();
    move(way, isPage || e.shiftKey ? 10 : 1);
    stay();
  };
  input.addEventListener('keydown', onKeyDown);
  typed.undo(() => input.removeEventListener('keydown', onKeyDown));

  const wire = (name: string, label: string, path: string, way: 1 | -1) => {
    let button = container.querySelector<HTMLButtonElement>(`[${dataAttr(name, prefix)}]`);
    if (!button) {
      if (!given.buttons) return;
      button = typed.add(iconBtn(prefix, 's', label), (el) => {
        el.append(svgIcon(path));
        if (typed.labelId) {
          el.id = nextId(name, prefix);
          el.setAttribute('aria-labelledby', `${el.id} ${typed.labelId}`);
        }
        if (typed.box === input) input.after(el);
        else typed.box.append(el);
      });
    }
    const target = button;
    // The keyboard has the arrows
    typed.set(target, 'tabindex', '-1');
    typed.set(target, 'aria-disabled', null);
    typed.watch((_, off) => {
      target.disabled = off;
      if (next(way) === null) target.setAttribute('aria-disabled', 'true');
      else target.removeAttribute('aria-disabled');
    });

    let timer: ReturnType<typeof setTimeout> | undefined;
    let isHeld = false;
    const repeat = () => {
      isHeld = true;
      move(way);
      timer = setTimeout(repeat, 60);
    };
    const letGo = () => {
      clearTimeout(timer);
      if (timer !== undefined && isHeld) stay();
      timer = undefined;
    };
    const onDown = (e: PointerEvent) => {
      isHeld = false;
      if (e.button === 0) timer = setTimeout(repeat, 400);
    };
    const onClick = (e: MouseEvent) => {
      // After holding it, everything has already been told. A screen reader clicks without holding
      if (!isHeld || !e.detail) {
        move(way);
        stay();
      }
      isHeld = false;
    };
    // The field keeps the focus and, on a phone, its keys stay as they are
    const onMouseDown = (e: Event) => e.preventDefault();
    const onMenu = (e: Event) => {
      if (isHeld) e.preventDefault();
    };
    const events: ReadonlyArray<[string, (e: never) => void]> = [
      ['pointerdown', onDown],
      ['pointerup', letGo],
      ['pointerleave', letGo],
      ['pointercancel', letGo],
      ['click', onClick],
      ['mousedown', onMouseDown],
      ['contextmenu', onMenu],
    ];
    for (const [type, listener] of events) target.addEventListener(type, listener as EventListener);
    typed.undo(() => {
      clearTimeout(timer);
      for (const [type, listener] of events) target.removeEventListener(type, listener as EventListener);
    });
  };
  wire('step-down', getLabel('decrease', 'Decrease'), ICON_REMOVE, -1);
  wire('step-up', getLabel('increase', 'Increase'), ICON_ADD, 1);

  return Object.assign(
    () => {
      typed.dispose();
      release(container, 'number-field');
    },
    { getValue: () => typed.value, setValue: (value: number | null) => typed.setValue(value), refresh: typed.refresh },
  );
}
