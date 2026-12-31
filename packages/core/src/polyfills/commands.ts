/** `<button commandfor command>` and `<dialog closedby>`, where the browser does not know them yet. */
import { requestClose } from '../a11y/index.ts';
import { getPrefix } from '../prefix.ts';
import { shared } from '../shared.ts';

/** What a `<button command>` does to its target. */
function runCommand(target: HTMLElement, command: string, source: HTMLElement): void {
  if (command === 'show-modal' && target instanceof HTMLDialogElement) {
    if (!target.open) target.showModal();
  } else if ((command === 'close' || command === 'request-close') && target instanceof HTMLDialogElement) {
    if (!target.open) return;
    const value = source.getAttribute('value') ?? undefined;
    if (command === 'request-close') requestClose(target, value);
    else target.close(value);
  } else if (command === 'toggle-popover' && 'togglePopover' in target) {
    target.togglePopover();
  } else if (command === 'show-popover' && 'showPopover' in target) {
    target.showPopover();
  } else if (command === 'hide-popover' && 'hidePopover' in target) {
    target.hidePopover();
  } else if (command.startsWith('--')) {
    const detail = { command, source, prefix: getPrefix() };
    target.dispatchEvent(new CustomEvent('command', { bubbles: false, cancelable: true, detail }));
  }
}

const onCommandClick = (e: MouseEvent) => {
  if (e.defaultPrevented) return;
  const trigger = (e.target as Element | null)?.closest?.<HTMLButtonElement>('button[commandfor][command]');
  const target = trigger && !trigger.disabled && document.getElementById(trigger.getAttribute('commandfor')!);
  if (target) runCommand(target, trigger.getAttribute('command')!, trigger);
};

/** The dialog whose backdrop is under the pointer: it is the target, but the press falls outside its box. */
const backdropUnder = (e: MouseEvent): HTMLDialogElement | null => {
  const dialog = e.target;
  if (!(dialog instanceof HTMLDialogElement) || !dialog.open || dialog.getAttribute('closedby') !== 'any') return null;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return e.clientX >= left && e.clientX <= right && e.clientY >= top && e.clientY <= bottom ? null : dialog;
};
let backdropDown: HTMLDialogElement | null = null;
const onBackdropDown = (e: PointerEvent) => {
  backdropDown = backdropUnder(e);
};
const onBackdropClick = (e: MouseEvent) => {
  const dialog = backdropUnder(e);
  // A drag that starts inside, like the one that selects a text, is not a press outside
  if (!dialog || dialog !== backdropDown) return;
  requestClose(dialog);
};

/** With `closedby="none"`, only the page can close it: its own events are not trusted. */
const onCancel = (e: Event) => {
  if (e.isTrusted && e.target instanceof HTMLDialogElement && e.target.getAttribute('closedby') === 'none') e.preventDefault();
};

export const installCommands = shared('commands', () => {
  const commands = !('commandForElement' in HTMLButtonElement.prototype);
  const backdrops = !('closedBy' in HTMLDialogElement.prototype);
  const listen = (on: 'addEventListener' | 'removeEventListener') => {
    if (commands) document[on]('click', onCommandClick as EventListener);
    if (!backdrops) return;
    document[on]('pointerdown', onBackdropDown as EventListener);
    document[on]('click', onBackdropClick as EventListener);
    document[on]('cancel', onCancel, true);
  };
  listen('addEventListener');
  return () => listen('removeEventListener');
});
