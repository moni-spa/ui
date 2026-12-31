import { cls, dataAttr, enhanceSelect, installPolyfills, sel, type OpenDetail, type SelectDetail, type SelectHandle } from '@moni-labs/ui';
import { messageFor } from '@moni-labs/ui/internal';
import { define, type DefineOptions } from '../define.ts';
import { drawField, type FieldMembers, fieldProps } from '../field.ts';
import { formElement, formProps, syncControlName, type FormMembers, type Problem } from '../form.ts';
import { type Choice, type InnerList, innerList } from '../options.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-select>`: a field that opens a list to choose one option. It fires `change` with a `SelectDetail`.
 */
export type MoniSelectElement = Emits<{
  /** Another option has been chosen. */
  change: CustomEvent<SelectDetail>;
  /** The list has opened or closed. */
  openchange: CustomEvent<OpenDetail>;
}> &
  HTMLElement &
  FormMembers &
  FieldMembers & {
    /** Value of the chosen option. */
    value: string;
    /** What it shows while nothing is chosen. */
    placeholder: string;
    /** What it offers. By default, what is written inside it. */
    options: readonly Choice[] | null;
    /** Opens the list. */
    show(): void;
    /** Closes it. */
    close(): void;
  };

export function createSelect(prefix: string): new () => MoniSelectElement {
  return class extends formElement(prefix) {
    static override props = {
      ...formProps,
      ...fieldProps,
      value: '',
      placeholder: '',
    };

    declare label: string;
    declare helper: string;
    declare placeholder: string;
    declare variant: 'outlined' | 'filled';

    private _handle: SelectHandle | null = null;
    /** The one that it draws when the page has not brought its own. */
    private _field: HTMLElement | null = null;
    private _list: InnerList | null = null;
    private _value: string | null = null;
    private _first = '';
    private _options: readonly Choice[] | null = null;

    get value(): string {
      return this._handle?.getValue() ?? this._value ?? this.getAttribute('value') ?? '';
    }
    set value(next: string) {
      this._value = next ?? '';
      this._handle?.setValue(this._value);
      this.syncForm();
    }

    get options(): readonly Choice[] | null {
      return this._options;
    }
    set options(options: readonly Choice[] | null) {
      this._options = options ? [...options] : null;
      if (!this._list || !this._handle) return;
      // The field keeps the focus, and the list stays open
      this._list.fill(this._options);
      this._handle.setValue(this._handle.getValue());
      this.syncForm();
    }

    show(): void {
      this._handle?.open();
    }
    close(): void {
      this._handle?.close();
    }

    /** The button, in a field with its name and its help. */
    private drawTrigger(): HTMLButtonElement {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = cls('select-trigger', prefix);
      const shown = document.createElement('span');
      shown.className = cls('select-value', prefix);
      trigger.append(shown);
      this._field = drawField(this, trigger, prefix);
      this._field.setAttribute(dataAttr('manual', prefix), '');
      this.prepend(this._field);
      return trigger;
    }

    protected setup(): void {
      this._disposers.push(installPolyfills());
      this.classList.add(cls('select', prefix));
      const trigger = this.querySelector<HTMLElement>(`[role="combobox"], ${sel('select-trigger', prefix)}`) ?? this.drawTrigger();
      const list = innerList(this, trigger, this._options, prefix);
      this._list = list;
      this._anchor = trigger;
      syncControlName(this, trigger, this.labels, this.placeholder, prefix);
      const initialVal = this._value ?? this.getAttribute('value') ?? '';
      const handle = enhanceSelect(this, {
        value: initialVal,
        placeholder: this.placeholder,
        onChange: ({ value }) => {
          this._touched = true;
          this._value = value;
          this.syncForm();
        },
        prefix,
      });
      this._handle = handle;
      if (!this._touched && this._value === null) this._first = handle.getValue();
      this._disposers.push(() => {
        if (this._touched || this._value !== null) this._value = handle.getValue();
        handle();
        this._handle = null;
        this._list = null;
        list.dispose();
        this._field?.remove();
        this._field = null;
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
      return this.required && !this.value ? [{ valueMissing: true }, messageFor('select', { required: '' })] : null;
    }
    protected restart(): void {
      this._value = null;
      this._handle?.setValue(this.hasAttribute('value') ? this.getAttribute('value')! : this._first);
    }
    protected restore(state: string): void {
      this.value = state;
    }
    protected override applyDisabled(off: boolean): void {
      if (off) this._handle?.close();
      if (this._anchor instanceof HTMLButtonElement) this._anchor.disabled = off;
      else if (this._anchor) {
        if (off) this._anchor.setAttribute('aria-disabled', 'true');
        else this._anchor.removeAttribute('aria-disabled');
      }
    }
  };
}

/** Registers `<mn-select>`. */
export const defineSelect = (options?: DefineOptions): string => define('select', createSelect, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-select': MoniSelectElement;
  }
}
