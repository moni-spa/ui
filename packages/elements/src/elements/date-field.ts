import { cls, enhanceDateField, installPolyfills, type DateFieldDetail, type DateFieldHandle, type OpenDetail } from '@moni-labs/ui';
import { type DateLimits, dayOf } from '@moni-labs/ui/internal';
import { dateElement, dateProps, type DateMembers } from '../dates.ts';
import { define, type DefineOptions } from '../define.ts';
import { type FieldMembers, fieldProps, type InnerField, innerField } from '../field.ts';
import type { Problem } from '../form.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-date-field>`: a field to write a date, with a button that opens a calendar to choose it. It fires `change`
 * with a `DateFieldDetail` when the user leaves the field, presses Enter or chooses a day.
 */
export type MoniDateFieldElement = Emits<{
  /** There is another date, or none any more. */
  change: CustomEvent<DateFieldDetail>;
  /** The calendar has opened or closed. */
  openchange: CustomEvent<OpenDetail>;
}> &
  HTMLElement &
  DateMembers &
  FieldMembers & {
    /** With a button that empties the field. */
    clearable: boolean;
    /** With buttons to cancel and to accept: until then, the calendar changes nothing. */
    confirm: boolean;
    /** Opens the calendar. */
    show(): void;
    /** Closes it. */
    close(): void;
  };

export function createDateField(prefix: string): new () => MoniDateFieldElement {
  return class extends dateElement(prefix) {
    static override props = { ...dateProps, ...fieldProps, clearable: false, confirm: false };

    declare label: string;
    declare helper: string;
    declare variant: 'outlined' | 'filled';
    declare clearable: boolean;
    declare confirm: boolean;
    protected declare _handle: DateFieldHandle | null;
    private _field: InnerField | null = null;

    show(): void {
      this._handle?.open();
    }
    close(): void {
      this._handle?.close();
    }

    protected setup(): void {
      this._disposers.push(installPolyfills());
      this.classList.add(cls('date-field', prefix));
      const field = innerField(this, this._field, prefix);
      const { input } = field;
      this._field = field;
      this._anchor = input;
      const handle = enhanceDateField(this, {
        ...this.options(),
        confirm: this.confirm,
        // The element sends the value, so the control does not have to
        name: '',
        onChange: ({ iso }) => {
          this._touched = true;
          this._value = iso;
          this.syncForm();
        },
      });
      this._handle = handle;
      // What was wrong stops being so while it is written
      const onInput = () => this.syncForm();
      input.addEventListener('input', onInput);
      this._disposers.push(() => {
        input.removeEventListener('input', onInput);
        handle();
        this._handle = null;
        field.dispose();
      });
      this.syncForm();
    }

    protected override firstValue(): string {
      return super.firstValue() || (this._field?.value ?? '');
    }
    protected override formValue(): string | FormData | null {
      const name = this._field?.name;
      if (this.mode === 'range' || this.name || !name) return super.formValue();
      const data = new FormData();
      data.append(name, this.value);
      return data;
    }
    /** They can also be in the input of the page. */
    protected override limits(): DateLimits {
      const { min, max, ...rest } = super.limits();
      const read = (name: string) => dayOf(this._field?.input.getAttribute(name));
      return { ...rest, min: min ?? read('min'), max: max ?? read('max') };
    }
    protected override problem(): Problem | null {
      const ofValue = () => super.problem();
      return this._field ? this._field.problem(ofValue) : ofValue();
    }
    protected override applyDisabled(off: boolean): void {
      if (off) this._handle?.close();
      this._field?.turn(off, this.required);
    }
  };
}

/** Registers `<mn-date-field>`. */
export const defineDateField = (options?: DefineOptions): string => define('date-field', createDateField, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-date-field': MoniDateFieldElement;
  }
}
