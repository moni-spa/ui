import { cls, enhanceCombobox, installPolyfills, sel, type ComboboxDetail, type ComboboxHandle, type OpenDetail } from '@moni-labs/ui';
import { define, type DefineOptions } from '../define.ts';
import { type FieldMembers, fieldProps, type InnerField, innerField } from '../field.ts';
import { formElement, formProps, type FormMembers } from '../form.ts';
import { type Choice, type InnerList, innerList } from '../options.ts';
import type { Emits } from '../types.ts';

/** `<mn-combobox>`: a text field with a list to choose from. It fires `change` with a `ComboboxDetail`. */
export type MoniComboboxElement = Emits<{
  /** The chosen options have changed. */
  change: CustomEvent<ComboboxDetail>;
  /** The list has opened or closed. */
  openchange: CustomEvent<OpenDetail>;
}> &
  HTMLElement &
  FormMembers &
  FieldMembers & {
    /** Value of the chosen option. */
    value: string;
    /** Every chosen value, with `multiple`. */
    values: string[];
    /** What it offers. By default, what is written inside it. */
    options: readonly Choice[] | null;
    /** With a button that empties the field. */
    clearable: boolean;
    /** What the list shows while typing. `none` leaves the filter to the page. */
    filterMode: 'contains' | 'starts-with' | 'none';
    /** Only the options count: any other text is undone on leaving. */
    requireSelection: boolean;
    /** The first option that fits is ready for Enter while typing. */
    autoActivate: boolean;
    /** Several options can be chosen. */
    multiple: boolean;
    /** Opens as a bottom sheet on phones. */
    mobileSheet: boolean;
    /** The options are on their way. */
    loading: boolean;
  };

export function createCombobox(prefix: string): new () => MoniComboboxElement {
  return class extends formElement(prefix) {
    static override props = {
      ...formProps,
      ...fieldProps,
      value: '',
      clearable: false,
      filterMode: 'contains',
      requireSelection: false,
      autoActivate: false,
      multiple: false,
      mobileSheet: false,
      loading: false,
    };

    declare label: string;
    declare helper: string;
    declare variant: 'outlined' | 'filled';
    declare clearable: boolean;
    declare filterMode: 'contains' | 'starts-with' | 'none';
    declare requireSelection: boolean;
    declare autoActivate: boolean;
    declare multiple: boolean;
    declare mobileSheet: boolean;
    declare loading: boolean;

    private _handle: ComboboxHandle | null = null;
    private _field: InnerField | null = null;
    private _list: InnerList | null = null;
    private _options: readonly Choice[] | null = null;
    private _values: string[] | null = null;
    /** The ones marked in the HTML. */
    private _first: string[] = [];

    get values(): string[] {
      return this._handle?.getValues() ?? this._values ?? [this.getAttribute('value') ?? ''].filter(Boolean);
    }
    set values(values: string[]) {
      this._values = [...values];
      this._handle?.setValue(this._values);
      this.syncForm();
    }
    get value(): string {
      return this.values[0] ?? '';
    }
    set value(value: string) {
      this.values = value ? [value] : [];
    }

    get options(): readonly Choice[] | null {
      return this._options;
    }
    set options(options: readonly Choice[] | null) {
      this._options = options ? [...options] : null;
      // What was chosen stays, and so does the text that is being written
      this._list?.fill(this._options);
    }

    protected setup(): void {
      this._disposers.push(installPolyfills());
      this.classList.add(cls('combobox', prefix));
      const field = innerField(this, this._field, prefix);
      const list = innerList(this, field.input, this._options, prefix);
      this._field = field;
      this._list = list;
      this._anchor = field.input;
      const { filterMode, requireSelection, autoActivate, multiple, mobileSheet } = this;
      const handle = enhanceCombobox(this, {
        // The element sends the value, so the control does not have to
        name: '',
        value: this._values ?? this.getAttribute('value') ?? undefined,
        filterMode,
        requireSelection,
        autoActivate,
        multiple,
        mobileSheet,
        onChange: () => {
          this._touched = true;
          this.syncForm();
        },
        prefix,
      });
      this._handle = handle;
      if (!this._touched && !this._values) this._first = handle.getValues();
      this._disposers.push(() => {
        if (this._touched || this._values) this._values = handle.getValues();
        handle();
        this._handle = null;
        this._list = null;
        list.dispose();
        field.dispose();
      });
      this.syncLoading();
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'value') this.value = this.getAttribute('value') ?? '';
      else if (name === 'loading') this.syncLoading();
      else if (name === 'name' || name === 'disabled' || name === 'required') this.syncForm();
      else this.rebuild();
    }

    private syncLoading(): void {
      const list = this.querySelector(sel('listbox', prefix));
      if (this.loading) list?.setAttribute('aria-busy', 'true');
      else list?.removeAttribute('aria-busy');
    }

    protected formValue(): string | FormData | null {
      const name = this.name || this._field?.name;
      if (!this.multiple && this.name) return this.value;
      const data = new FormData();
      if (name) for (const value of this.multiple ? this.values : [this.value]) data.append(name, value);
      return data;
    }
    protected override formState(): string {
      return this.values.join('\n');
    }
    protected restart(): void {
      this._values = null;
      this._handle?.setValue(this.hasAttribute('value') ? this.getAttribute('value')! : this._first);
    }
    protected restore(state: string): void {
      this.values = state.split('\n').filter(Boolean);
    }
    protected override applyDisabled(off: boolean): void {
      this._field?.turn(off, this.required);
    }
  };
}

/** Registers `<mn-combobox>`. */
export const defineCombobox = (options?: DefineOptions): string => define('combobox', createCombobox, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-combobox': MoniComboboxElement;
  }
}
