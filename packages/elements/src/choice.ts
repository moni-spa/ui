/** What `<mn-button-group>` and `<mn-chip-set>` share: what is chosen in them, and how a form gets it. */
import { type ButtonGroupHandle, cls, dataAttr } from '@moni-labs/ui';
import { kebabCase, messageFor } from '@moni-labs/ui/internal';
import type { PropType } from './base.ts';
import { formElement, formProps, type FormMembers, type Problem } from './form.ts';

export interface ChoiceMembers extends FormMembers {
  /** `value` of the chosen one, or its text. */
  value: string;
  /** All of them, with `multiple`. */
  values: string[];
  /** Several can be chosen at once. */
  multiple: boolean;
  /** One always stays chosen. */
  selectionRequired: boolean;
}

interface Group {
  /** `button-group` */
  name: string;
  /** What is turned off with it. */
  inner: string;
  /** Attributes that only change how it looks. */
  look: Record<string, PropType>;
  enhance(host: HTMLElement): ButtonGroupHandle;
}

export function choiceElement(prefix: string, { name, inner, look, enhance }: Group): new () => HTMLElement & ChoiceMembers & { selectable: boolean } {
  const selectableAttr = dataAttr('selectable', prefix);
  const reflected = [...Object.keys(look).map(kebabCase), 'multiple', 'selection-required'];

  return class extends formElement(prefix) {
    static override props = { ...formProps, value: '', ...look, selectable: false, multiple: false, selectionRequired: false };

    declare selectable: boolean;
    declare multiple: boolean;
    declare selectionRequired: boolean;

    private _handle: ButtonGroupHandle | null = null;
    /** What the page has said that is chosen. */
    private _given: string[] | null = null;
    /** What a form goes back to. */
    private _first: string[] | null = null;
    /** What was not disabled before the group was. */
    private _paused: HTMLElement[] = [];
    private _marked = false;

    get values(): string[] {
      return this._handle?.getValue() ?? this._given ?? [];
    }
    set values(values: string[]) {
      this._given = [...values];
      this._handle?.setValue(values);
      this.syncForm();
    }
    get value(): string {
      return this.values[0] ?? '';
    }
    set value(value: string) {
      this.values = value ? [value] : [];
    }

    protected setup(): void {
      this.classList.add(cls(name, prefix));
      this.reflect(...reflected);
      this.syncSelectable();
      const handle = enhance(this);
      this._handle = handle;
      const given = this._given ?? (this.hasAttribute('value') ? [this.getAttribute('value')!] : null);
      if (given && !this._touched) handle.setValue(given);
      this._anchor = this.querySelector(inner);
      // While the page arrives, what is inside can still be missing
      if (given || this._anchor) this._first ??= given ?? handle.getValue();
      const onChange = () => {
        this._touched = true;
        this.syncForm();
      };
      this.addEventListener('change', onChange, true);
      // The page can also change what is inside
      const observer = new MutationObserver(() => this.syncForm());
      observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked'] });
      this._disposers.push(() => {
        observer.disconnect();
        this.removeEventListener('change', onChange, true);
        handle();
        this._handle = null;
      });
      this.syncForm();
    }

    protected override update(attribute: string): void {
      if (attribute === 'value') this.value = this.getAttribute('value') ?? '';
      else if (reflected.includes(attribute)) this.rebuild();
      else {
        this.syncSelectable();
        this.syncForm();
      }
    }

    /** The attribute that the author writes on the group itself is left alone. */
    private syncSelectable(): void {
      const on = this.selectable || this.name !== '';
      if (on && !this.hasAttribute(selectableAttr)) this.setAttribute(selectableAttr, '');
      else if (!on && this._marked) this.removeAttribute(selectableAttr);
      else return;
      this._marked = on;
    }

    protected formValue(): FormData | null {
      if (!this.name) return null;
      const data = new FormData();
      for (const value of this.values) data.append(this.name, value);
      return data;
    }
    protected override formState(): string {
      return this.values.join('\n');
    }
    protected override problem(): Problem | null {
      return this.required && !this.value ? [{ valueMissing: true }, messageFor('select', { required: '' })] : null;
    }
    protected restart(): void {
      const first = this._first ?? [];
      // A group of actions has nothing to go back to
      if (first.length > 0 || this.values.length > 0) this.values = first;
    }
    protected restore(state: string): void {
      this.values = state.split('\n').filter(Boolean);
    }
    protected override applyDisabled(off: boolean): void {
      const attribute = (el: HTMLElement) => (el.localName === 'button' ? 'disabled' : 'aria-disabled');
      if (!off) {
        for (const el of this._paused.splice(0)) el.removeAttribute(attribute(el));
        return;
      }
      for (const el of this.querySelectorAll<HTMLElement>(inner)) {
        if (el.hasAttribute(attribute(el))) continue;
        el.setAttribute(attribute(el), 'true');
        this._paused.push(el);
      }
    }
  };
}
