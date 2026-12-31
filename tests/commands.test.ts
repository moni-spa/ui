/** `<button command>` and `<dialog closedby>` in a browser that does not know them, which is what this DOM is. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { enhanceAll } from '../packages/core/src/index.ts';

const one = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
let win: Window;
let undo: () => void;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLInputElement: win.HTMLInputElement,
    Element: win.Element,
    MutationObserver: win.MutationObserver,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
  });
  document.body.innerHTML = `
    <button type="button" id="open" commandfor="ask" command="show-modal">Open</button>
    <dialog id="ask" closedby="none">
      <button type="button" id="yes" commandfor="ask" command="close" value="yes">Yes</button>
      <button type="button" id="no" commandfor="ask" command="close">No</button>
      <button type="button" id="later" commandfor="ask" command="request-close" value="later">Later</button>
    </dialog>`;
  undo = enhanceAll(document.body);
});
afterEach(async () => {
  undo();
  await win.happyDOM.close();
});

describe('Buttons that open and close a dialog', () => {
  test('the one that closes it says what has been chosen', () => {
    const dialog = one<HTMLDialogElement>('#ask');
    one('#open').click();
    expect(dialog.open).toBe(true);
    one('#yes').click();
    expect([dialog.open, dialog.returnValue]).toEqual([false, 'yes']);
    one('#open').click();
    one('#no').click();
    expect(dialog.open).toBe(false);
  });

  test('request-close asks first', () => {
    const dialog = one<HTMLDialogElement>('#ask');
    let isDirty = true;
    dialog.addEventListener('cancel', (e) => isDirty && e.preventDefault());
    one('#open').click();
    one('#later').click();
    expect(dialog.open).toBe(true);
    isDirty = false;
    one('#later').click();
    expect([dialog.open, dialog.returnValue]).toEqual([false, 'later']);
  });

  test('with closedby="none", Escape leaves it open', () => {
    const dialog = one<HTMLDialogElement>('#ask');
    /** What the browser fires on its own. */
    const escape = () => {
      const event = new Event('cancel', { cancelable: true });
      Object.defineProperty(event, 'isTrusted', { value: true });
      return dialog.dispatchEvent(event);
    };
    expect(escape()).toBe(false);
    dialog.setAttribute('closedby', 'closerequest');
    expect(escape()).toBe(true);
  });
});
