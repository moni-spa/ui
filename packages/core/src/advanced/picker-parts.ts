/** What the pickers share. */
import { whenGone } from '../overlays/gone.ts';
import { cls, dataAttr, getLabel } from '../prefix.ts';

export const ICON_KB =
  'M20 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm-9 3h2v2h-2V8Zm0 3h2v2h-2v-2ZM8 8h2v2H8V8Zm0 3h2v2H8v-2Zm-1 2H5v-2h2v2Zm0-3H5V8h2v2Zm9 7H8v-2h8v2Zm0-4h-2v-2h2v2Zm0-3h-2V8h2v2Zm3 3h-2v-2h2v2Zm0-3h-2V8h2v2Z';

export const ICON_CLOCK = 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.3 14.7L11 12.4V7h2v4.6l3.7 3.7-1.4 1.4Z';

export function bindEvents(items: Array<[EventTarget | null, string, EventListener, AddEventListenerOptions?]>) {
  for (const [el, ev, fn, opts] of items) el?.addEventListener(ev, fn, opts);
  return () => { for (const [el, ev, fn] of items) el?.removeEventListener(ev, fn); };
}

/** Handle of a control that could not be set up, or that already was. */
export const inertHandle = <T>(value: T) => Object.assign(() => {}, { getValue: () => value, setValue: () => {} });

export function iconBtn(prefix: string, size: string, label?: string, variant = 'standard'): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = label ? `${cls('button', prefix)} ${cls('icon-button', prefix)}` : cls('button', prefix);
  b.setAttribute(dataAttr('variant', prefix), variant);
  b.setAttribute(dataAttr('size', prefix), size);
  if (label) b.setAttribute('aria-label', label);
  return b;
}

/** The dialog or the popover that a picker opens in, if it is in one. */
export const hostOf = (picker: HTMLElement): HTMLElement | null => picker.closest<HTMLElement>('dialog, [popover]');

export interface Confirm {
  /** Its button to accept can be pressed, or not. */
  allow: (can: boolean) => void;
  accept: () => void;
  dispose: () => void;
}

/**
 * Buttons to cancel and to accept, at the end of `row`. Both close what the picker opens in and, however that one
 * closes, `undo` leaves the picker as it was accepted the last time.
 */
export function confirmWith(picker: HTMLElement, row: Element, prefix: string, take: () => void, undo: () => void): Confirm {
  const host = hostOf(picker);
  const leave = () => {
    if (!host) undo();
    else if (host instanceof HTMLDialogElement) host.close();
    else host.hidePopover();
  };
  const accept = () => {
    if (ok.disabled) return;
    take();
    leave();
  };
  const button = (text: string, press: () => void) => {
    const b = iconBtn(prefix, 's', undefined, 'text');
    b.textContent = text;
    b.addEventListener('click', press);
    return b;
  };
  const ok = button(getLabel('confirm', 'Confirm'), accept);
  const cancel = button(getLabel('cancel', 'Cancel'), leave);
  row.append(cancel, ok);

  const onClose = (e: Event) => {
    // What closes can also be something inside
    if (e.target === host && (e as ToggleEvent).newState !== 'open') whenGone(host!, undo);
  };
  for (const type of ['close', 'toggle']) host?.addEventListener(type, onClose);

  return {
    allow: (can) => {
      ok.disabled = !can;
    },
    accept,
    dispose: () => {
      cancel.remove();
      ok.remove();
      for (const type of ['close', 'toggle']) host?.removeEventListener(type, onClose);
    },
  };
}
