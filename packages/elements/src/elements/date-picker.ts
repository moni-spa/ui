import { cls, enhanceDatePicker, toIsoDate, type DatePickerDetail } from '@moni-labs/ui';
import { dateElement, dateProps, type DateMembers } from '../dates.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-date-picker>`: a calendar to choose a day or a range of days. It fires `input` with every pick and
 * `change` when the value is complete, both with a `DatePickerDetail`.
 */
export type MoniDatePickerElement = Emits<{
  /** A day has been picked, also the first one of a range. */
  input: CustomEvent<DatePickerDetail>;
  /** The day or the whole range has been chosen. */
  change: CustomEvent<DatePickerDetail>;
}> &
  HTMLElement &
  DateMembers & {
    /** For a dialog, or to hang from a field, with menus for the month and the year. */
    variant: 'modal' | 'docked';
    /** With buttons to cancel and to accept, which close the dialog that it is in. */
    confirm: boolean;
  };

export function createDatePicker(prefix: string): new () => MoniDatePickerElement {
  return class extends dateElement(prefix) {
    static override props = { ...dateProps, variant: 'modal', confirm: false };

    declare variant: 'modal' | 'docked';
    declare confirm: boolean;

    protected setup(): void {
      this.classList.add(cls('date-picker', prefix));
      const take = ({ value, start, end }: DatePickerDetail) => {
        this._touched = true;
        this._value = [value ?? start, end].map((date) => (date ? toIsoDate(date) : '')).join('/');
        this.syncForm();
      };
      const handle = enhanceDatePicker(this, {
        ...this.options(),
        variant: this.variant,
        confirm: this.confirm,
        // Without buttons, half a range is already there to be read
        [this.confirm ? 'onChange' : 'onInput']: take,
      });
      this._handle = handle;
      this._anchor = this.querySelector('button');
      this._disposers.push(() => {
        handle();
        this._handle = null;
      });
      this.syncForm();
    }

    protected override applyDisabled(off: boolean): void {
      this.inert = off;
      if (off) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  };
}

/** Registers `<mn-date-picker>`. */
export const defineDatePicker = (options?: DefineOptions): string => define('date-picker', createDatePicker, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-date-picker': MoniDatePickerElement;
  }
}
