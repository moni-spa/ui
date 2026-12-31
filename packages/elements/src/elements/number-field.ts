import { cls, enhanceNumberField, type NumberFieldDetail, type NumberFieldHandle } from '@moni-labs/ui';
import { numberLimits, numberProblem } from '@moni-labs/ui/internal';
import { define, type DefineOptions } from '../define.ts';
import { type FieldMembers, fieldProps, type InnerField, innerField } from '../field.ts';
import { formElement, type FormMembers, formProps, type Problem } from '../form.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-number-field>`: a field for a number, which it shows as the language writes it, with two buttons to go up and
 * down. It fires `input` with every key and every step, and `change` when the user is done, both with a
 * `NumberFieldDetail`.
 */
export type MoniNumberFieldElement = Emits<{
  /** Each number that the user goes through, also while writing it. */
  input: CustomEvent<NumberFieldDetail>;
  /** The number that the user stays with. */
  change: CustomEvent<NumberFieldDetail>;
}> &
  HTMLElement &
  FormMembers &
  FieldMembers & {
    /** The number, or `null` while there is none. */
    value: number | null;
    /** The smallest number that is right. */
    min: number | null;
    /** The largest number that is right. */
    max: number | null;
    /**
     * Which numbers are right, counting from `min`: with `0.5`, only wholes and halves; with `any`, all of them. By
     * default, `1`; with a `currency`, its smallest coin.
     */
    step: number | 'any' | null;
    /** How much each press adds or takes away. By default, `step`; without one, `1`. */
    increment: number | null;
    /** The number is money, in this currency: `EUR`. */
    currency: string | null;
    /** The number is a quantity of this unit, by its name in `Intl`: `kilogram`, `percent`. */
    unit: string | null;
    /** Language of the number. By default, the one of the page. */
    locale: string | null;
    /** With two buttons, to go down and up. */
    buttons: boolean;
    /** Any other look, with the options of `Intl.NumberFormat`. */
    formatOptions: Intl.NumberFormatOptions | null;
  };

const numberOf = (value: unknown): number | null => (value === null || value === '' || Number.isNaN(Number(value)) ? null : Number(value));

export function createNumberField(prefix: string): new () => MoniNumberFieldElement {
  return class extends formElement(prefix) {
    static override props = {
      ...formProps,
      ...fieldProps,
      value: Number,
      min: Number,
      max: Number,
      step: String,
      increment: Number,
      currency: String,
      unit: String,
      locale: String,
      buttons: true,
    };

    declare label: string;
    declare helper: string;
    declare variant: 'outlined' | 'filled';
    declare min: number | null;
    declare max: number | null;
    declare increment: number | null;
    declare currency: string | null;
    declare unit: string | null;
    declare locale: string | null;
    declare buttons: boolean;

    private _handle: NumberFieldHandle | null = null;
    private _field: InnerField | null = null;
    /** The one of the user or of the page; until then, the one of the HTML counts. */
    private _value: number | null | undefined;
    /** The one that the page wrote in its own input. */
    private _first: number | null = null;
    private _format: Intl.NumberFormatOptions | null = null;

    get value(): number | null {
      return this._value === undefined ? (this.numberIn('value') ?? this._first) : this._value;
    }
    set value(value: number | null) {
      this._value = numberOf(value ?? null);
      this._handle?.setValue(this._value);
      this.syncForm();
    }
    get step(): number | 'any' | null {
      const text = this.getAttribute('step');
      return text === 'any' ? text : numberOf(text);
    }
    set step(step: number | 'any' | null) {
      if (step === null || step === undefined) this.removeAttribute('step');
      else this.setAttribute('step', String(step));
    }
    get formatOptions(): Intl.NumberFormatOptions | null {
      return this._format;
    }
    set formatOptions(options: Intl.NumberFormatOptions | null) {
      this._format = options;
      this.rebuild();
    }

    protected setup(): void {
      this.classList.add(cls('number-field', prefix));
      const field = innerField(this, this._field, prefix);
      this._field = field;
      this._anchor = field.input;
      const take = ({ value }: NumberFieldDetail) => {
        this._value = value;
        this.syncForm();
      };
      const handle = enhanceNumberField(this, {
        // Without one, it is read from the input
        ...((this.value !== null || this._value === null) && { value: this.value }),
        min: this.min,
        max: this.max,
        step: this.step,
        increment: this.increment ?? undefined,
        currency: this.currency ?? undefined,
        unit: this.unit ?? undefined,
        locale: this.locale ?? undefined,
        formatOptions: this._format ?? undefined,
        buttons: this.buttons,
        // The element sends the value, so the control does not have to
        name: '',
        onInput: take,
        onChange: (detail) => {
          this._touched = true;
          take(detail);
        },
        prefix,
      });
      if (this._value === undefined && !this.hasAttribute('value')) this._first = handle.getValue();
      this._handle = handle;
      this._disposers.push(() => {
        handle();
        this._handle = null;
        field.dispose();
      });
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'value') {
        this.restart();
        this.syncForm();
      } else if (name === 'disabled' || name === 'required' || name === 'name') this.syncForm();
      else this.rebuild();
    }
    protected formValue(): string | FormData | null {
      const name = this._field?.name;
      const text = this.formState();
      if (this.name || !name) return text;
      const data = new FormData();
      data.append(name, text);
      return data;
    }
    protected override formState(): string {
      return String(this.value ?? '');
    }
    protected restart(): void {
      this._value = undefined;
      this._handle?.setValue(this.value);
    }
    protected restore(state: string): void {
      this.value = numberOf(state);
    }
    protected override problem(): Problem | null {
      const ofValue = () => super.problem() ?? numberProblem(this.value, numberLimits(this._anchor, this));
      return this._field ? this._field.problem(ofValue) : ofValue();
    }
    protected override applyDisabled(off: boolean): void {
      this._field?.turn(off, this.required);
    }
  };
}

/** Registers `<mn-number-field>`. */
export const defineNumberField = (options?: DefineOptions): string => define('number-field', createNumberField, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-number-field': MoniNumberFieldElement;
  }
}
