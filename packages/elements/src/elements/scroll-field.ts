import { cls, enhanceScrollField, type ScrollFieldDetail, type ScrollFieldHandle } from '@moni-labs/ui';
import { define, type DefineOptions } from '../define.ts';
import { formElement, formProps, syncControlName, type FormMembers } from '../form.ts';
import type { Emits } from '../types.ts';

/** `<mn-scroll-field>`: a short list that turns like a wheel. It fires `change` with a `ScrollFieldDetail`. */
export type MoniScrollFieldElement = Emits<{
  /** Another one has been chosen. */
  change: CustomEvent<ScrollFieldDetail>;
}> &
  HTMLElement &
  FormMembers & {
    /** Texts to choose from, separated by commas. */
    items: string;
    /** Text of the chosen one. */
    value: string;
    /** Position of the one it starts with, when there is no `value`. */
    index: number;
    /** After the last one comes the first. By default, it does. */
    loop: boolean;
    /** Text for screen readers. */
    label: string | null;
  };

export function createScrollField(prefix: string): new () => MoniScrollFieldElement {
  return class extends formElement(prefix) {
    static override props = { ...formProps, items: '00,15,30,45', value: '', index: 0, loop: true, label: String };

    declare items: string;
    declare index: number;
    declare loop: boolean;
    declare label: string | null;

    private _handle: ScrollFieldHandle | null = null;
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
      this.classList.add(cls('scroll-field', prefix));
      syncControlName(this, this, this.labels, '', prefix);
      const { index, loop } = this;
      const handle = enhanceScrollField(this, {
        items: this.items.split(',').map((item) => item.trim()).filter(Boolean),
        value: this._value ?? this.getAttribute('value') ?? undefined,
        index,
        loop,
        onChange: () => {
          this._touched = true;
          this.syncForm();
        },
        prefix,
      });
      this._handle = handle;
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
      this._touched = false;
      this.rebuild();
    }
    protected restore(state: string): void {
      this.value = state;
    }
    protected override applyDisabled(off: boolean): void {
      if (off) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  };
}

/** Registers `<mn-scroll-field>`. */
export const defineScrollField = (options?: DefineOptions): string => define('scroll-field', createScrollField, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-scroll-field': MoniScrollFieldElement;
  }
}
