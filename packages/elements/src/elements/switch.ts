import { cls, dataAttr } from '@moni-labs/ui';
import { messageFor } from '@moni-labs/ui/internal';
import { define, type DefineOptions } from '../define.ts';
import { formElement, formProps, syncControlName, type FormMembers, type Problem } from '../form.ts';
import type { Emits } from '../types.ts';

/** `<mn-switch>`: turns one thing on or off. It fires `change` when it does. */
export type MoniSwitchElement = Emits<{
  /** It has been turned on or off. */
  change: Event;
}> &
  HTMLElement &
  FormMembers & {
    /** It is on. */
    checked: boolean;
    /** What the form sends when it is on. */
    value: string;
    /** Icons in the handle: a check when on, or also a cross when off. */
    icons: 'selected' | 'both' | null;
  };

export function createSwitch(prefix: string): new () => MoniSwitchElement {
  return class extends formElement(prefix) {
    static override props = { ...formProps, checked: false, value: 'on', icons: String, ariaLabel: String };

    declare checked: boolean;
    declare value: string;
    declare icons: 'selected' | 'both' | null;
    protected declare _anchor: HTMLInputElement | null;
    private _first = false;

    protected setup(): void {
      this.classList.add(cls('switch', prefix));
      this.syncIcons();
      if (!this._touched) this._first = this.checked;

      let input = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (!input) {
        input = document.createElement('input');
        input.type = 'checkbox';
        input.setAttribute('role', 'switch');
        this.prepend(input);
      }
      const control = input;
      this._anchor = control;

      const onChange = (e: Event) => {
        e.stopPropagation();
        this._touched = true;
        this.checked = control.checked;
        this.syncForm();
        this.dispatchEvent(new Event('change', { bubbles: true }));
      };
      const onHostClick = (e: MouseEvent) => {
        if (e.target === control || this._off || this.getAttribute('aria-disabled') === 'true') return;
        // Only controls inside the switch: a <label> around it does toggle it
        const inner = (e.target as Element | null)?.closest?.('a, button, label');
        if (inner && this.contains(inner)) return;
        control.click();
      };
      control.addEventListener('change', onChange);
      this.addEventListener('click', onHostClick);
      this._disposers.push(() => {
        control.removeEventListener('change', onChange);
        this.removeEventListener('click', onHostClick);
      });
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'icons') this.syncIcons();
      else this.syncForm();
    }

    private syncIcons(): void {
      this.reflect('icons');
      if (this.icons === ('' as string)) this.setAttribute(dataAttr('icons', prefix), 'both');
    }

    protected formValue(): string | null {
      return this.checked ? this.value : null;
    }
    protected override formState(): string {
      return String(this.checked);
    }
    protected restart(): void {
      this.checked = this._first;
    }
    protected restore(state: string): void {
      this.checked = state === 'true';
    }
    protected override problem(): Problem | null {
      return this.required && !this.checked ? [{ valueMissing: true }, messageFor('input', { type: 'checkbox', required: '' })] : null;
    }

    protected override syncForm(): void {
      super.syncForm();
      this._internals?.states?.[this.checked ? 'add' : 'delete']('checked');
      const input = this._anchor;
      if (!input) return;
      input.checked = this.checked;
      input.required = this.required;
      input.setCustomValidity?.(this.validationMessage);
      syncControlName(this, input, this.labels, this, prefix);
    }
    protected override applyDisabled(off: boolean): void {
      if (this._anchor) this._anchor.disabled = off;
    }
  };
}

/** Registers `<mn-switch>`. */
export const defineSwitch = (options?: DefineOptions): string => define('switch', createSwitch, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-switch': MoniSwitchElement;
  }
}
