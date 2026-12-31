/**
 * What `<mn-date-picker>` and `<mn-date-field>` share: a date, or the two ends of a range, that is read and
 * written as text and goes in the form.
 */
import { type DatePickerHandle, parseIsoDate } from '@moni-labs/ui';
import { type DateLimits, dateProblem, dayOf } from '@moni-labs/ui/internal';
import { formElement, formProps, type FormElement, type FormMembers, type Problem } from './form.ts';

export interface DateMembers extends FormMembers {
  /** `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen. */
  value: string;
  /** First day of a range. */
  valueStart: string;
  /** Last day of a range. */
  valueEnd: string;
  /** First day that can be chosen, as `2026-03-15`. */
  min: string | null;
  /** Last day that can be chosen. */
  max: string | null;
  /** One day, or a range of days. */
  mode: 'single' | 'range';
  /** Language of the texts. By default, the one of the page. */
  locale: string | null;
  /** First day of the week, from 0 (Sunday) to 6. By default, the one of the language. */
  firstDay: number | null;
  /** Name in the form of the first day, when it is not `name`. */
  nameStart: string | null;
  /** Name in the form of the last day, when it is not `name`. */
  nameEnd: string | null;
  /** Returns `true` for the days that cannot be chosen. */
  isDateDisabled: ((date: Date) => boolean) | null;
}

export const dateProps = {
  ...formProps,
  value: '',
  valueStart: '',
  valueEnd: '',
  min: String,
  max: String,
  mode: 'single',
  locale: String,
  firstDay: Number,
  nameStart: String,
  nameEnd: String,
} as const;

export declare abstract class DateElement extends FormElement implements DateMembers {
  value: string;
  valueStart: string;
  valueEnd: string;
  min: string | null;
  max: string | null;
  mode: 'single' | 'range';
  locale: string | null;
  firstDay: number | null;
  nameStart: string | null;
  nameEnd: string | null;
  isDateDisabled: ((date: Date) => boolean) | null;

  protected _handle: DatePickerHandle | null;
  /** Chosen by the user or from code, also half a range (`2026-03-15/`); until then, what is written in the HTML counts. */
  protected _value: string | null;
  /** Both ends, or only the first without a range. Whatever is not a date is left empty. */
  protected dates(): [start: string, end: string];
  /** The value written in the HTML. */
  protected firstValue(): string;
  protected formValue(): string | FormData | null;
  protected restart(): void;
  protected restore(state: string): void;
  protected limits(): DateLimits;
  /** Options that both take. */
  protected options(): {
    mode: 'single' | 'range';
    value?: string | undefined;
    valueStart?: string | undefined;
    valueEnd?: string | undefined;
    locale?: string | undefined;
    firstDay?: number | undefined;
    min: string | null;
    max: string | null;
    isDateDisabled: (date: Date) => boolean;
    prefix: string;
  };
}

export function dateElement(prefix: string): typeof DateElement {
  abstract class Dates extends formElement(prefix) {
    declare min: string | null;
    declare max: string | null;
    declare mode: 'single' | 'range';
    declare locale: string | null;
    declare firstDay: number | null;
    declare nameStart: string | null;
    declare nameEnd: string | null;

    _handle: DatePickerHandle | null = null;
    _value: string | null = null;
    #isDateDisabled: ((date: Date) => boolean) | null = null;

    get value(): string {
      const [start, end] = this.dates();
      return this.mode !== 'range' ? start : start && end ? `${start}/${end}` : '';
    }
    set value(value: string) {
      this._value = value ?? '';
      this.#show();
      this.syncForm();
    }
    get valueStart(): string {
      return this.dates()[0];
    }
    set valueStart(date: string) {
      this.value = `${date}/${this.valueEnd}`;
    }
    get valueEnd(): string {
      return this.dates()[1];
    }
    set valueEnd(date: string) {
      this.value = `${this.valueStart}/${date}`;
    }
    get isDateDisabled(): ((date: Date) => boolean) | null {
      return this.#isDateDisabled;
    }
    set isDateDisabled(test: ((date: Date) => boolean) | null) {
      this.#isDateDisabled = test;
      this._handle?.refresh();
      this.syncForm();
    }

    #show(): void {
      const dates = this.dates();
      this._handle?.setValue(this.mode === 'range' ? dates : dates[0]);
    }

    firstValue(): string {
      const attr = (name: string) => this.getAttribute(name) ?? '';
      return attr('value') || (attr('value-start') || attr('value-end') ? `${attr('value-start')}/${attr('value-end')}` : '');
    }

    dates(): [start: string, end: string] {
      const text = this._value ?? this.firstValue();
      const [start = '', end = ''] = text.split('/').map((date) => (parseIsoDate(date) ? date.trim() : ''));
      return end && end < start ? [end, start] : [start, end];
    }

    options(): ReturnType<DateElement['options']> {
      const range = this.mode === 'range';
      const [start, end] = this.dates();
      return {
        mode: this.mode,
        value: range ? undefined : start,
        valueStart: range ? start : undefined,
        valueEnd: range ? end : undefined,
        locale: this.locale ?? undefined,
        firstDay: this.firstDay ?? undefined,
        min: this.min,
        max: this.max,
        isDateDisabled: (date) => this.#isDateDisabled?.(date) ?? false,
        prefix,
      };
    }

    override update(name: string): void {
      if (name.startsWith('value')) {
        this.restart();
        this.syncForm();
      } else if (name === 'disabled' || name === 'required' || name.startsWith('name')) this.syncForm();
      else this.rebuild();
    }

    formValue(): string | FormData | null {
      if (this.mode !== 'range') return this.value;
      const data = new FormData();
      const names = [this.nameStart ?? this.name, this.nameEnd ?? this.name] as const;
      if (names[0]) data.append(names[0], this.valueStart);
      if (names[1]) data.append(names[1], this.valueEnd);
      return data;
    }
    override formState(): string {
      return this.value;
    }
    restart(): void {
      this._value = null;
      this.#show();
    }
    restore(state: string): void {
      this.value = state;
    }
    limits(): DateLimits {
      return { min: dayOf(this.min), max: dayOf(this.max), isDateDisabled: this.#isDateDisabled };
    }
    override problem(): Problem | null {
      return super.problem() ?? dateProblem(this.dates().map(dayOf), this.limits());
    }
  }

  return Dates as unknown as typeof DateElement;
}
