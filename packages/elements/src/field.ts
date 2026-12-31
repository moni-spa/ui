/** The field of `<mn-combobox>`, `<mn-date-field>`, `<mn-number-field>` and `<mn-select>`: the page can bring its own and, if not, they draw one. */
import { cls, dataAttr, sel } from '@moni-labs/ui';
import { errorText, getLabel, ICON_CLOSE, nextId, svgIcon } from '@moni-labs/ui/internal';
import { type FormElement, type Problem, syncControlName } from './form.ts';

export interface FieldMembers {
  /** Name of the field, which moves up once there is something in it. */
  label: string;
  /** Help under the field. */
  helper: string;
  /** With an outline, or filled. */
  variant: 'outlined' | 'filled';
}
export const fieldProps = { label: '', helper: '', variant: 'outlined' } as const;

export interface InnerField {
  readonly input: HTMLInputElement;
  /** What the page had written in the input: from now on it is the element who says it. */
  readonly name: string;
  readonly value: string;
  /** What is wrong with the text or, without a text of its own to look at, with the value of the element. */
  problem(ofValue: () => Problem | null): Problem | null;
  /** One that is disabled in the HTML itself is left as it is. */
  turn(off: boolean, required: boolean): void;
  dispose(): void;
}

/** `before` is the one from the last time that the element was set up, which knows what the page had written. */
export function innerField(host: FormElement & FieldMembers & { clearable?: boolean }, before: InnerField | null, prefix: string): InnerField {
  const own = host.querySelector<HTMLInputElement>('input:not([type="hidden"])');
  const input = own ?? document.createElement('input');
  const drawn = own ? null : drawField(host, input, prefix);
  if (drawn) host.prepend(drawn);
  const clearAttr = dataAttr('clear', prefix);
  const clear = host.clearable && !host.querySelector(`[${clearAttr}]`) ? document.createElement('button') : null;
  if (clear) {
    clear.type = 'button';
    clear.className = `${cls('button', prefix)} ${cls('icon-button', prefix)}`;
    clear.setAttribute(clearAttr, '');
    clear.setAttribute('aria-label', getLabel('clear', 'Clear'));
    clear.append(svgIcon(ICON_CLOSE));
    (input.closest(sel('field-box', prefix)) ?? host).append(clear);
  }
  const { name, value } = before ?? input;
  let wasOff = false;
  syncControlName(host, input, host.labels, '', prefix);
  return {
    input,
    name,
    value,
    problem(ofValue) {
      if (input.validity.patternMismatch) return [{ badInput: true }, errorText(input)];
      // A good one that is still being written is not the value of the element yet
      return input.value.trim() && input.validity.valid ? null : ofValue();
    },
    turn(off, required) {
      if (off !== wasOff) input.disabled = off;
      wasOff = off;
      if (required) input.setAttribute('aria-required', 'true');
      else input.removeAttribute('aria-required');
    },
    dispose() {
      clear?.remove();
      drawn?.remove();
    },
  };
}

/** A field around a control, with its name inside and its help under it. */
export function drawField(host: HTMLElement & FieldMembers, control: HTMLInputElement | HTMLButtonElement, prefix: string): HTMLElement {
  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = ''): HTMLElementTagNameMap[K] => {
    const el = document.createElement(tag);
    el.className = cls(name, prefix);
    el.textContent = text;
    return el;
  };
  const field = make('div', 'field');
  field.setAttribute(dataAttr('variant', prefix), host.variant);
  const box = make('div', 'field-box');
  control.classList.add(cls('field-input', prefix));
  box.append(control);
  if (host.label) {
    // Pressing the name of a button would press the button
    const isInput = 'placeholder' in control;
    const label = make(isInput ? 'label' : 'span', 'field-label', host.label);
    if (isInput) {
      // The label knows from the placeholder whether the field is empty
      control.placeholder = ' ';
      control.id = nextId('field', prefix);
      label.setAttribute('for', control.id);
    } else label.setAttribute('aria-hidden', 'true');
    box.append(label);
  }
  field.append(box);
  if (host.helper) {
    const below = make('div', 'field-supporting');
    const helper = document.createElement('span');
    helper.setAttribute(dataAttr('helper-msg', prefix), '');
    helper.textContent = host.helper;
    below.append(helper);
    below.id = nextId('field-help', prefix);
    control.setAttribute('aria-describedby', below.id);
    field.append(below);
  }
  return field;
}
