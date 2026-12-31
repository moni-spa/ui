import { afterEach, beforeAll, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  clearSnackbars,
  type ContextMenuDetail,
  enhanceContextMenu,
  enhanceFabMenu,
  enhanceMorph,
  enhanceTooltip,
  openMorph,
  showSnackbar,
} from '../packages/core/src/index.ts';

beforeAll(() => {
  const window = new Window({ url: 'https://localhost' });
  Object.assign(globalThis, {
    window,
    document: window.document,
    Element: window.Element,
    HTMLElement: window.HTMLElement,
    HTMLButtonElement: window.HTMLButtonElement,
    HTMLDialogElement: window.HTMLDialogElement,
    HTMLSlotElement: window.HTMLSlotElement,
    Event: window.Event,
    CustomEvent: window.CustomEvent,
    MouseEvent: window.MouseEvent,
    KeyboardEvent: window.KeyboardEvent,
    getComputedStyle: window.getComputedStyle.bind(window),
    requestAnimationFrame: window.requestAnimationFrame.bind(window),
    innerWidth: 1024,
    innerHeight: 768,
    CSS: undefined,
  });
});

const page = (html: string) => {
  document.body.innerHTML = html;
  // The test page knows no popovers
  for (const el of document.querySelectorAll<HTMLElement>('[popover], [data-panel]')) {
    let open = false;
    const toggle = (now: boolean) => {
      if (open === now) return;
      open = now;
      const states = { oldState: now ? 'closed' : 'open', newState: now ? 'open' : 'closed' };
      el.dispatchEvent(Object.assign(new Event('beforetoggle'), states));
      el.dispatchEvent(Object.assign(new Event('toggle'), states));
    };
    el.showPopover = () => toggle(true);
    el.hidePopover = () => toggle(false);
    const matches = el.matches.bind(el);
    el.matches = (selector: string) => (selector === ':popover-open' ? open : matches(selector));
  }
  return <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
};
const settled = () => new Promise((done) => setTimeout(done, 5));

afterEach(async () => {
  clearSnackbars();
  // The last notice needs this long to go
  await new Promise((done) => setTimeout(done, 230));
  document.body.innerHTML = '';
});

describe('A dialog or a panel that grows from its button', () => {
  test('a dialog opens modal, and closes however the page closes it', async () => {
    const at = page('<button id="card">Edit</button><dialog class="mn-dialog" id="edit">Text</dialog>');
    const [card, dialog] = [at('card'), at<HTMLDialogElement>('edit')];
    const dispose = enhanceMorph(card, { target: dialog });
    expect(card.getAttribute('aria-haspopup')).toBe('dialog');

    card.click();
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('data-mn-morph')).toBe('');
    expect(dialog.style.getPropertyValue('--_morph')).not.toBe('');
    dialog.close();
    expect(dialog.open).toBe(false);
    await settled();
    expect(dialog.hasAttribute('data-mn-morph')).toBe(false);

    dispose();
    expect(card.hasAttribute('aria-haspopup')).toBe(false);
    card.click();
    expect(dialog.open).toBe(false);
  });

  test('a panel says whose it is and whether it is open, and its button also closes it', () => {
    const at = page('<button id="add" data-mn-morph-for="more">Add time</button><div id="more" data-panel><button id="five">5 min</button></div>');
    const [button, panel] = [at('add'), at('more')];
    const dispose = enhanceMorph(button);
    expect([panel.getAttribute('popover'), panel.getAttribute('role'), panel.getAttribute('aria-labelledby')]).toEqual(['auto', 'dialog', 'add']);
    expect([button.getAttribute('aria-controls'), button.getAttribute('aria-expanded')]).toEqual(['more', 'false']);

    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement?.id).toBe('five');
    button.click();
    expect(button.getAttribute('aria-expanded')).toBe('false');
    dispose();
    expect(button.hasAttribute('aria-expanded')).toBe(false);
  });

  test('openMorph() opens it right then, and its options can also be in the HTML', () => {
    const at = page('<button id="fab">New</button><dialog class="mn-dialog" id="new" data-mn-hide-trigger>Text</dialog>');
    openMorph(at('fab'), at<HTMLDialogElement>('new'));
    expect(at<HTMLDialogElement>('new').open).toBe(true);
    expect(at('fab').style.opacity).toBe('0');
  });
});

describe('A menu with the right button', () => {
  const rightClick = (el: HTMLElement) =>
    el.dispatchEvent(new MouseEvent('contextmenu', { clientX: 9999, clientY: 9999, button: 2, bubbles: true, cancelable: true }));

  test('is joined in the HTML, and the area says what was pressed', () => {
    const at = page(`
      <ul id="files" data-mn-context-menu="actions" data-mn-padding="20"><li id="a">A</li><li id="b">B</li></ul>
      <div class="mn-menu" id="actions" popover><button class="mn-menu-item">Rename</button></div>`);
    const told: string[] = [];
    const dispose = enhanceContextMenu(at('files'), { onOpenChange: ({ open, target }) => told.push(`${open}: ${target.id}`) });
    at('files').addEventListener('openchange', (e) => {
      const { open, target } = (e as CustomEvent<ContextMenuDetail>).detail;
      told.push(`event ${open}: ${target.id}`);
    });

    rightClick(at('b'));
    // Inside the window, with the space that was asked for
    expect([at('actions').style.left, at('actions').style.top]).toEqual([`${1024 - 200 - 20}px`, `${768 - 160 - 20}px`]);
    at('actions').hidePopover();
    expect(told).toEqual(['true: b', 'event true: b', 'false: b', 'event false: b']);

    dispose();
    rightClick(at('a'));
    expect(told).toHaveLength(4);
  });
});

describe('Options of what opens, in its HTML', () => {
  test('a FAB menu tells when it opens and closes', () => {
    const at = page(`
      <button class="mn-fab" id="fab" data-mn-fab-menu="new">+</button>
      <div class="mn-fab-menu" id="new" data-mn-direction="down" popover="manual"><button class="mn-fab-menu-item">Note</button></div>`);
    const told: boolean[] = [];
    at('new').addEventListener('openchange', (e) => told.push((e as CustomEvent<{ open: boolean }>).detail.open));
    const dispose = enhanceFabMenu(at('fab'), { onOpenChange: ({ open }) => told.push(open) });
    expect(at('fab').getAttribute('data-mn-direction')).toBe('down');
    at('fab').click();
    at('fab').click();
    expect(told).toEqual([true, true, false, false]);
    dispose();
  });

  test('a tooltip that asks opens with its button and is a dialog', () => {
    const at = page(`
      <button id="info" data-mn-tooltip="data" aria-label="Mobile data">i</button>
      <div class="mn-tooltip" id="data" data-mn-variant="rich" data-mn-persistent popover>
        <div class="mn-tooltip-title">Upload without Wi-Fi</div>
      </div>`);
    const dispose = enhanceTooltip(at('info'));
    expect([at('info').getAttribute('popovertarget'), at('info').getAttribute('aria-haspopup')]).toEqual(['data', 'dialog']);
    expect([at('data').getAttribute('popover'), at('data').getAttribute('role')]).toEqual(['auto', 'dialog']);
    // Its title names it, and nothing describes the button
    expect(at('data').getAttribute('aria-labelledby')).toBe(document.querySelector('.mn-tooltip-title')!.id);
    expect(at('info').hasAttribute('aria-describedby')).toBe(false);
    at('data').showPopover();
    expect(at('data').getAttribute('data-mn-placed')).toBe('bottom');
    dispose();
    expect(at('info').hasAttribute('popovertarget')).toBe(false);
  });
});

test('A notice goes inside the open dialog, and stays in the page when the dialog closes', () => {
  const at = page('<dialog id="share">Text</dialog>');
  const dialog = at<HTMLDialogElement>('share');
  dialog.showModal();
  showSnackbar('Link copied', { actionLabel: 'See' });
  const notice = document.querySelector('.mn-snackbar')!;
  expect(notice.parentElement === dialog).toBe(true);
  dialog.close();
  expect(notice.parentElement === document.body).toBe(true);
});
