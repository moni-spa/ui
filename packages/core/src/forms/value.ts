/**
 * @moni-labs/ui/forms/value — Values of the controls that are not native inputs.
 *
 * A calendar, a time dial or a range slider is plain HTML, so a `<form>` knows nothing about it.
 * Given a name, each of them keeps hidden inputs that the form sends, and goes back to its first
 * value when the form is reset.
 */

/** Cleanup function of a control, with its value in reach. */
export type ValueHandle<T, Input = T> = (() => void) & {
  getValue: () => T;
  /** Sets the value from code. As in a native input, that fires no event. */
  setValue: (value: Input) => void;
};

export interface FormBinding {
  /** Copies the current value to the hidden inputs. */
  sync: () => void;
  dispose: () => void;
}

/** Writes in a control as the user does: React puts a `value` of its own on each one, and ignores what goes through it. */
export function writeInto(control: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(control), 'value')?.set?.call(control, text);
}

/** Keeps the native `input` and `change` of an inner text box to itself: the control fires its own. */
export function muteInnerEvents(input: HTMLElement): () => void {
  const stop = (e: Event) => {
    if (e.target === input) e.stopPropagation();
  };
  input.addEventListener('input', stop);
  input.addEventListener('change', stop);
  return () => {
    input.removeEventListener('input', stop);
    input.removeEventListener('change', stop);
  };
}

/**
 * Sends the value of `control` with the form around it.
 *
 * @param read  Current fields, as `[name, value]`. A field without a name is left out.
 * @param reset Puts the first value back; it runs once the form has been reset.
 * @param box   Text box that shows the value, if it has one: while it is off, nothing is sent.
 */
export function bindFormValue(
  control: HTMLElement,
  read: () => ReadonlyArray<readonly [name: string | null | undefined, value: string]>,
  reset: () => void,
  box?: HTMLInputElement,
): FormBinding {
  const inputs: HTMLInputElement[] = [];

  const sync = () => {
    const fields = read().filter(([name]) => name);
    const disabled = control.getAttribute('aria-disabled') === 'true' || Boolean(box?.disabled);
    while (inputs.length > fields.length) inputs.pop()!.remove();
    fields.forEach(([name, value], i) => {
      let input = inputs[i];
      if (!input) {
        input = document.createElement('input');
        input.type = 'hidden';
        inputs.push(input);
        control.append(input);
      }
      input.name = name!;
      input.value = value;
      input.disabled = disabled;
    });
  };

  const onReset = (e: Event) => {
    // The event comes before the reset itself, and another listener can still cancel it
    setTimeout(() => {
      if (!e.defaultPrevented) reset();
    });
  };
  // The form lets a web component know on its own
  const form = control.localName.includes('-') ? null : control.closest('form');
  form?.addEventListener('reset', onReset);

  const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(sync);
  observer?.observe(control, { attributes: true, attributeFilter: ['aria-disabled'] });
  if (box) observer?.observe(box, { attributes: true, attributeFilter: ['disabled'] });
  sync();

  return {
    sync,
    dispose: () => {
      form?.removeEventListener('reset', onReset);
      observer?.disconnect();
      for (const input of inputs.splice(0)) input.remove();
    },
  };
}
