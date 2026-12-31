import { cls, enhanceTimePicker, type TimePickerDetail, type TimePickerHandle } from '@moni-labs/ui';
import { define, type DefineOptions } from '../define.ts';
import { formElement, formProps, type FormMembers } from '../form.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-time-picker>`: a clock to choose an hour and its minutes. It fires `input` while the hand moves and
 * `change` when it is released, both with a `TimePickerDetail`.
 */
export type MoniTimePickerElement = Emits<{
  /** The hand of the clock moves. */
  input: CustomEvent<TimePickerDetail>;
  /** The time has been chosen. */
  change: CustomEvent<TimePickerDetail>;
}> &
  HTMLElement &
  FormMembers & {
    /** Time in 24 hours: `18:45`. */
    value: string;
    /** Minutes between two choices. */
    minuteStep: number;
    /** Clock of 24 hours, without AM and PM. */
    is24h: boolean;
    /** Starts with the clock, or with two boxes to type in. */
    mode: 'dial' | 'input';
    /** Time above the clock or beside it. `auto` depends on the room there is. */
    orientation: 'vertical' | 'horizontal' | 'auto' | null;
    /** With buttons to cancel and to accept, which close the dialog that it is in. */
    confirm: boolean;
  };

export function createTimePicker(prefix: string): new () => MoniTimePickerElement {
  return class extends formElement(prefix) {
    static override props = { ...formProps, value: '', minuteStep: 1, is24h: false, mode: 'dial', orientation: String, confirm: false };

    declare minuteStep: number;
    declare is24h: boolean;
    declare mode: 'dial' | 'input';
    declare orientation: 'vertical' | 'horizontal' | 'auto' | null;
    declare confirm: boolean;

    private _handle: TimePickerHandle | null = null;
    private _value: string | null = null;

    get value(): string {
      return this._handle?.getValue() ?? this._value ?? this.getAttribute('value') ?? '';
    }
    set value(value: string) {
      this._value = value;
      this._handle?.setValue(value);
      this.syncForm();
    }

    protected setup(): void {
      this.classList.add(cls('time-picker', prefix));
      const { minuteStep, is24h, mode, confirm } = this;
      const handle = enhanceTimePicker(this, {
        value: this._value ?? this.getAttribute('value') ?? undefined,
        minuteStep,
        is24h,
        mode,
        orientation: this.orientation ?? undefined,
        confirm,
        [confirm ? 'onChange' : 'onInput']: () => {
          this._touched = true;
          this.syncForm();
        },
        prefix,
      });
      this._handle = handle;
      this._anchor = this.querySelector('button');
      this._disposers.push(() => {
        if (this._touched || this._value !== null) this._value = handle.getValue();
        handle();
        this._handle = null;
      });
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'value') this.restart();
      else if (name === 'name' || name === 'disabled' || name === 'required') this.syncForm();
      else this.rebuild();
    }

    protected formValue(): string {
      return this.value;
    }
    protected restart(): void {
      this._value = null;
      const first = this.getAttribute('value');
      if (first) this._handle?.setValue(first);
      else this.rebuild();
      this.syncForm();
    }
    protected restore(state: string): void {
      this.value = state;
    }
    protected override applyDisabled(off: boolean): void {
      this.inert = off;
      if (off) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  };
}

/** Registers `<mn-time-picker>`. */
export const defineTimePicker = (options?: DefineOptions): string => define('time-picker', createTimePicker, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-time-picker': MoniTimePickerElement;
  }
}
