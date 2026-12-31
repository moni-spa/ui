import { cls, enhanceOtpInput, type OtpInputDetail, type OtpInputHandle } from '@moni-labs/ui';
import { getLabels, messageFor } from '@moni-labs/ui/internal';
import { define, type DefineOptions } from '../define.ts';
import { formElement, formProps, syncControlName, type FormMembers, type Problem } from '../form.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-otp-input>`: one box for each character of a code that arrives by message, or of a PIN. It fires `input` with
 * each character, `change` when the user is done and `complete` when every box is full, with an `OtpInputDetail`.
 */
export type MoniOtpInputElement = Emits<{
  /** A character has been written or deleted. */
  input: CustomEvent<OtpInputDetail>;
  /** The code is complete, or the user has left it with another value. */
  change: CustomEvent<OtpInputDetail>;
  /** Every box is full. */
  complete: CustomEvent<OtpInputDetail>;
}> &
  HTMLElement &
  FormMembers & {
    /** What is written in the boxes. */
    value: string;
    /** How many characters, from 2 to 12. */
    length: number;
    /** Only digits, or letters too. */
    type: 'numeric' | 'alphanumeric';
    /** Hides what is written, like a password. */
    mask: boolean;
    /** Text for screen readers. By default, the one of the language in use. */
    label: string | null;
  };

export function createOtpInput(prefix: string): new () => MoniOtpInputElement {
  return class extends formElement(prefix) {
    static override props = {
      ...formProps,
      value: '',
      length: 6,
      type: 'numeric',
      mask: false,
      label: String,
    };

    declare length: number;
    declare type: 'numeric' | 'alphanumeric';
    declare mask: boolean;
    declare label: string | null;

    private _handle: OtpInputHandle | null = null;
    private _value: string | null = null;
    private _first = '';

    get value(): string {
      return this._handle?.getValue() ?? this._value ?? this.getAttribute('value') ?? '';
    }
    set value(next: string) {
      this._value = next ?? '';
      this._handle?.setValue(this._value);
      this.syncForm();
    }

    protected setup(): void {
      this.classList.add(cls('otp-input', prefix));
      syncControlName(this, this, this.labels, getLabels().verificationCode, prefix);
      const { length, type, mask } = this;
      const handle = enhanceOtpInput(this, {
        length,
        type,
        mask,
        value: this._value ?? this.getAttribute('value') ?? '',
        onInput: ({ value }) => {
          this._value = value;
          this.syncForm();
        },
        // Halfway through the code, what is missing is not an error yet
        onChange: () => {
          this._touched = true;
          this.syncForm();
        },
        prefix,
      });
      this._handle = handle;
      this._anchor = this.querySelector('input');
      if (!this._touched && this._value === null) this._first = handle.getValue();
      this._disposers.push(() => {
        if (this._touched || this._value !== null) this._value = handle.getValue();
        handle();
        this._handle = null;
      });
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'value') this.value = this.getAttribute('value') ?? '';
      else if (name === 'name' || name === 'disabled' || name === 'required') this.syncForm();
      else this.rebuild();
    }

    protected formValue(): string | null {
      return this.name ? this.value : null;
    }
    protected override formState(): string {
      return this.value;
    }
    protected override problem(): Problem | null {
      return this.required && this.value.length < this.length ? [{ valueMissing: true }, messageFor('input', { required: '' })] : null;
    }
    protected restart(): void {
      this._value = null;
      this._handle?.setValue(this.hasAttribute('value') ? this.getAttribute('value')! : this._first);
    }
    protected restore(state: string): void {
      this.value = state;
    }
    protected override applyDisabled(off: boolean): void {
      if (off) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
      if (this.required) this._anchor?.setAttribute('aria-required', 'true');
      else this._anchor?.removeAttribute('aria-required');
    }
  };
}

/** Registers `<mn-otp-input>`. */
export const defineOtpInput = (options?: DefineOptions): string => define('otp-input', createOtpInput, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-otp-input': MoniOtpInputElement;
  }
}
