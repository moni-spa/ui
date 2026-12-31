/**
 * @moni-labs/ui-elements/form — What the elements with a value share: they take part in a `<form>` as a native
 * control does, with `name`, `disabled`, `required`, validation, reset and restored values.
 */
import { dataAttr, sel } from '@moni-labs/ui';
import { messageFor, nextId } from '@moni-labs/ui/internal';
import { baseElement, type BaseElement } from './base.ts';

/** Members that every element with a value has, as in the native controls. */
export interface FormMembers {
  /** Name of the value in the form. */
  name: string;
  /** It cannot be changed, and the form does not send it. */
  disabled: boolean;
  /** The form is not sent without a value. */
  required: boolean;
  /** Form it belongs to. */
  readonly form: HTMLFormElement | null;
  /** Every `<label>` that names it. */
  readonly labels: NodeList;
  /** The form will check it before it is sent. */
  readonly willValidate: boolean;
  /** What is wrong with the value, if anything. */
  readonly validity: ValidityState;
  /** Text that says it. */
  readonly validationMessage: string;
  /** Whether the value is right, without showing anything. */
  checkValidity(): boolean;
  /** Whether the value is right; if not, it shows the error. */
  reportValidity(): boolean;
  /** Marks it as wrong with this text, or right again with an empty one. */
  setCustomValidity(message: string): void;
}

/** What is wrong with a value, and the message that says it. */
export type Problem = [flags: ValidityStateFlags, message: string];

/** Whether an element is one to write or choose in, and not a set of buttons. */
const isField = (el: HTMLElement | null) => el?.matches('input, [role="combobox"]') ?? false;

/** The form whose button has just been pressed: what is wrong with it is shown, unlike when a page asks `checkValidity()`. */
let sending: HTMLFormElement | null = null;
let watching = false;
function watchForms(): void {
  if (watching) return;
  watching = true;
  document.addEventListener(
    'click',
    (e) => {
      const button = (e.target as Element | null)?.closest?.<HTMLInputElement>('button, input');
      if (button?.type !== 'submit' && button?.type !== 'image') return;
      sending = button.form;
      setTimeout(() => (sending = null));
    },
    true,
  );
}

export declare abstract class FormElement extends BaseElement implements FormMembers {
  static readonly formAssociated: true;
  name: string;
  disabled: boolean;
  required: boolean;
  get form(): HTMLFormElement | null;
  get labels(): NodeList;
  get willValidate(): boolean;
  get validity(): ValidityState;
  get validationMessage(): string;
  checkValidity(): boolean;
  reportValidity(): boolean;
  setCustomValidity(message: string): void;

  protected _internals: ElementInternals | null;
  /** The user has changed it, or it has been checked: from now on errors show. */
  protected _touched: boolean;
  /** Control inside the element that takes the focus and next to which the browser shows its message. */
  protected _anchor: HTMLElement | null;
  /** Disabled by itself or by a `<fieldset>` around it. */
  protected get _off(): boolean;

  /** Text that the form sends, or `null` to send nothing. */
  protected abstract formValue(): string | FormData | null;
  /** Goes back to the first value. */
  protected abstract restart(): void;
  /** Takes the value that the browser kept, for example on going back a page. */
  protected abstract restore(state: string): void;
  /** What the browser keeps to give it back later. */
  protected formState(): string;
  /** Rules of the element. By default, `required`. */
  protected problem(): Problem | null;
  /** Enables or disables what is inside. */
  protected applyDisabled(off: boolean): void;
  /** Tells the form the value and what is wrong with it. */
  protected syncForm(): void;
}

/** Attributes that every element with a value observes. */
export const formProps = { name: '', disabled: false, required: false } as const;

export function formElement(prefix: string): typeof FormElement {
  const errorAttr = dataAttr('error', prefix);

  abstract class Form extends baseElement(prefix) {
    static formAssociated = true;
    declare disabled: boolean;
    declare required: boolean;

    _internals: ElementInternals | null = this.attachInternals?.() ?? null;
    _touched = false;
    _anchor: HTMLElement | null = null;
    #customError = '';
    #fieldsetOff = false;
    #showsError = false;
    #silent = false;

    constructor() {
      super();
      watchForms();
      this.addEventListener('invalid', () => {
        if (this.#silent || !sending || sending !== this.form) return;
        this._touched = true;
        this.syncForm();
      });
      // Pressing its `<label>` reaches the element, which cannot take the focus itself
      this.addEventListener('click', (e) => {
        if (e.target === this && isField(this._anchor)) this.focus();
      });
    }

    override focus(options?: FocusOptions): void {
      if (this._anchor) this._anchor.focus(options);
      else super.focus(options);
    }

    get form(): HTMLFormElement | null {
      return this._internals?.form ?? this.closest('form');
    }
    get labels(): NodeList {
      return this._internals?.labels ?? document.querySelectorAll(`label[for="${this.id}"]`);
    }
    get willValidate(): boolean {
      return this._internals?.willValidate ?? !this._off;
    }
    get validity(): ValidityState {
      const problem = this.#problem();
      return this._internals?.validity ?? ({ ...problem?.[0], valid: !problem } as ValidityState);
    }
    get validationMessage(): string {
      return this.#problem()?.[1] ?? '';
    }
    get _off(): boolean {
      return this.#fieldsetOff || this.disabled;
    }

    checkValidity(): boolean {
      this.syncForm();
      this.#silent = true;
      const right = this._internals?.checkValidity() ?? !this.#problem();
      this.#silent = false;
      return right;
    }
    reportValidity(): boolean {
      this._touched = true;
      this.syncForm();
      return this._internals?.reportValidity() ?? !this.#problem();
    }
    setCustomValidity(message: string): void {
      this.#customError = message;
      this.syncForm();
    }

    formResetCallback(): void {
      this._touched = false;
      this.#customError = '';
      this.restart();
      this.syncForm();
    }
    formDisabledCallback(off: boolean): void {
      this.#fieldsetOff = off && !this.disabled;
      this.syncForm();
    }
    formStateRestoreCallback(state: unknown): void {
      if (typeof state !== 'string') return;
      this._touched = true;
      this.restore(state);
      this.syncForm();
    }

    abstract formValue(): string | FormData | null;
    abstract restart(): void;
    abstract restore(state: string): void;

    formState(): string {
      return String(this.formValue() ?? '');
    }
    problem(): Problem | null {
      return this.required && !this.formState() ? [{ valueMissing: true }, messageFor('input', { required: '' })] : null;
    }
    applyDisabled(_off: boolean): void {}

    #problem(): Problem | null {
      if (this._off) return null;
      return this.#customError ? [{ customError: true }, this.#customError] : this.problem();
    }

    syncForm(): void {
      const off = this._off;
      this.applyDisabled(off);
      const problem = this.#problem();
      const showsError = this._touched && problem !== null;
      // An error written by the author in the HTML stays
      if (showsError !== this.#showsError) this.#paint(showsError);
      const internals = this._internals;
      if (!internals) return;
      internals.setFormValue(this.formValue(), this.formState());
      if (problem) internals.setValidity(problem[0], problem[1], this._anchor ?? undefined);
      else internals.setValidity({});
      this.setState('disabled', off);
      this.setState('invalid', problem !== null);
    }

    #paint(wrong: boolean): void {
      this.#showsError = wrong;
      for (const el of [this, this.querySelector(sel('field', prefix))]) el?.toggleAttribute(errorAttr, wrong);
      if (!wrong) this._anchor?.removeAttribute('aria-invalid');
      else if (isField(this._anchor)) this._anchor!.setAttribute('aria-invalid', 'true');
    }

    override cleanup(): void {
      super.cleanup();
      // What is inside can be drawn again, and it gets the error again then
      if (this.#showsError) this.#paint(false);
    }

    /** Custom state for the styles: `:state(invalid)`. */
    setState(name: string, on: boolean): void {
      if (on) this._internals?.states?.add(name);
      else this._internals?.states?.delete(name);
    }
  }

  return Form as unknown as typeof FormElement;
}

/** Controls whose name comes from here; one written by the author on the control itself is left alone. */
const namedControls = new WeakSet<HTMLElement>();

/**
 * Names the control inside a form element, or the element itself, after the `aria-label` or `label` of the
 * element, the `<label>` that points to it or, failing those, `fallback`: a text or the node that holds it. Nodes
 * go by reference, so their text can arrive or change later.
 */
export function syncControlName(
  host: HTMLElement,
  control: HTMLElement,
  labels: Iterable<Node>,
  fallback: HTMLElement | string,
  prefix: string,
): void {
  const own = (host !== control && host.getAttribute('aria-label')) || host.getAttribute('label');
  if (!own && !namedControls.has(control) && (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby'))) return;
  namedControls.add(control);

  let refs = own ? [] : (Array.from(labels) as HTMLElement[]);
  if (!own && refs.length === 0 && typeof fallback !== 'string') refs = [fallback];
  for (const el of refs) el.id ||= nextId('label', prefix);
  const text = own || String(fallback);
  if (refs.length > 0) control.setAttribute('aria-labelledby', refs.map((el) => el.id).join(' '));
  else control.removeAttribute('aria-labelledby');
  if (refs.length === 0 && text) control.setAttribute('aria-label', text);
  else control.removeAttribute('aria-label');
}
