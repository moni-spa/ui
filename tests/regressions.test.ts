import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  configureMoni,
  enhanceDrawerContainer,
  enhanceContextMenu,
  enhanceFabMenu,
  enhanceMenu,
  enhanceSplitButton,
} from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

let win: Window;

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON() {
      return this;
    },
  } as DOMRect;
}

function setSize(el: HTMLElement, width: number, height: number): void {
  Object.defineProperty(el, 'offsetWidth', { configurable: true, get: () => width });
  Object.defineProperty(el, 'offsetHeight', { configurable: true, get: () => height });
}

function setViewport(width: number, height: number): void {
  Object.defineProperty(win, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(win, 'innerHeight', { configurable: true, value: height });
  Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => width });
  Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => height });
}

function fireToggle(el: HTMLElement, newState: 'open' | 'closed', source?: Element | null): void {
  const ev = new Event('toggle') as Event & { newState: string; source?: Element | null };
  Object.defineProperty(ev, 'newState', { value: newState });
  if (source !== undefined) {
    Object.defineProperty(ev, 'source', { value: source });
  }
  el.dispatchEvent(ev);
}

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    Node: win.Node,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLSlotElement: win.HTMLSlotElement,
    HTMLDialogElement: win.HTMLDialogElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
  });
  setViewport(1024, 768);
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('Regressions', () => {
  test('enhanceMenu anchors popover menu to its popovertarget trigger, cleans up on close, and respects enhanceContextMenu', () => {
    document.body.innerHTML = `
      <button id="menu-trigger" popovertarget="p-menu">Open Menu</button>
      <div id="zone">Context Zone</div>
      <div id="p-menu" class="mn-menu" popover>
        <button class="mn-menu-item">Edit</button>
        <button class="mn-menu-item">Delete</button>
      </div>
    `;
    const trigger = document.getElementById('menu-trigger')!;
    const zone = document.getElementById('zone')!;
    const menu = document.getElementById('p-menu')!;

    let triggerRect = makeRect(120, 200, 120, 40);
    trigger.getBoundingClientRect = () => triggerRect;
    setSize(menu, 180, 140);
    menu.showPopover = () => {
      fireToggle(menu, 'open');
    };
    menu.hidePopover = () => {
      fireToggle(menu, 'closed');
    };

    const disposeMenu = enhanceMenu(menu);

    // Clicking the popovertarget button records it and opening anchors right beneath it (offset 4px)
    trigger.click();
    fireToggle(menu, 'open');
    expect(menu.style.position).toBe('fixed');
    expect(menu.style.top).toBe('244px');
    expect(menu.style.left).toBe('120px');

    // Closing removes the anchor listeners, and leaves its height alone while it leaves
    menu.style.maxHeight = '100px';
    menu.style.overflowY = 'auto';
    fireToggle(menu, 'closed');
    expect([menu.style.maxHeight, menu.style.overflowY]).toEqual(['100px', 'auto']);

    triggerRect = makeRect(400, 300, 120, 40);
    window.dispatchEvent(new Event('resize'));
    expect(menu.style.top).toBe('244px');
    expect(menu.style.left).toBe('120px');

    // Opening via enhanceContextMenu preserves exact pointer coordinates (enhanceMenu must not overwrite)
    const disposeCtx = enhanceContextMenu(zone, { menu });
    zone.dispatchEvent(
      new MouseEvent('contextmenu', { clientX: 320, clientY: 150, bubbles: true, cancelable: true }),
    );
    expect(menu.hasAttribute('data-mn-context-open')).toBe(true);
    expect(menu.style.position).toBe('fixed');
    expect(menu.style.left).toBe('320px');
    expect(menu.style.top).toBe('150px');

    // Closing context menu clears data-mn-context-open so subsequent popovertarget opens re-anchor
    fireToggle(menu, 'closed');
    expect(menu.hasAttribute('data-mn-context-open')).toBe(false);

    trigger.click();
    fireToggle(menu, 'open');
    expect(menu.style.top).toBe('344px');
    expect(menu.style.left).toBe('400px');

    // Explicit CSS position-anchor skips JS auto-anchoring
    fireToggle(menu, 'closed');
    menu.style.setProperty('position-anchor', '--custom-anchor');
    menu.style.top = '50px';
    menu.style.left = '60px';
    fireToggle(menu, 'open', trigger);
    expect(menu.style.top).toBe('50px');
    expect(menu.style.left).toBe('60px');

    disposeCtx();
    disposeMenu();
  });

  test('enhanceSplitButton anchors its popover menu on open and syncs aria-haspopup & aria-expanded', () => {
    document.body.innerHTML = `
      <div class="mn-split-button">
        <button class="mn-button">Save</button>
        <button id="sp-trig" class="mn-button" popovertarget="sp-menu">v</button>
      </div>
      <div id="sp-menu" class="mn-menu" popover>
        <button class="mn-menu-item">Save draft</button>
      </div>
    `;
    const split = document.querySelector<HTMLElement>('.mn-split-button')!;
    const trigger = document.getElementById('sp-trig')!;
    const menu = document.getElementById('sp-menu')!;

    split.getBoundingClientRect = () => makeRect(80, 100, 160, 40);
    trigger.getBoundingClientRect = () => makeRect(200, 100, 40, 40);
    setSize(menu, 180, 120);

    const dispose = enhanceSplitButton(split);
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    fireToggle(menu, 'open', trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.style.position).toBe('fixed');
    expect(menu.style.top).toBe('144px');
    expect(menu.style.left).toBe('80px');

    fireToggle(menu, 'closed');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');

    dispose();
  });

  test('enhanceFabMenu inside an overflow:hidden small card is not clamped to the card height', () => {
    document.body.innerHTML = `
      <div id="card" class="doc-demo-card" style="overflow: hidden; height: 73px;">
        <button id="fab-trig" class="mn-fab">+</button>
        <div id="fab-menu" class="mn-fab-menu" popover="manual">
          <button class="mn-fab-menu-item">One</button>
          <button class="mn-fab-menu-item">Two</button>
          <button class="mn-fab-menu-item">Three</button>
          <button class="mn-fab-menu-item">Four</button>
        </div>
      </div>
    `;
    const card = document.getElementById('card')!;
    const trigger = document.getElementById('fab-trig')!;
    const menu = document.getElementById('fab-menu')!;

    card.getBoundingClientRect = () => makeRect(20, 200, 300, 73);
    trigger.getBoundingClientRect = () => makeRect(240, 210, 56, 56);
    setSize(menu, 200, 220);

    const dispose = enhanceFabMenu(trigger, { menu, direction: 'up' });
    trigger.click();

    expect(menu.hasAttribute('data-mn-open')).toBe(true);
    expect(menu.style.position).toBe('fixed');
    // Uses visual viewport bounds (768px tall), NOT the 73px overflow:hidden card
    expect(menu.style.maxHeight).toBe('');
    expect(menu.style.overflowY).toBe('');

    // Verify tall menu clamps against the visual viewport rather than 73px
    trigger.click();
    setSize(menu, 200, 600);
    trigger.click();
    expect(menu.style.maxHeight).toBe('486px');
    expect(menu.style.overflowY).toBe('auto');

    dispose();
  });

  test('enhanceDrawerContainer in over mode stays open when toggled by a button inside the container', async () => {
    document.body.innerHTML = `
      <div class="mn-drawer-container" data-mn-mode="over">
        <aside class="mn-nav-drawer"><button id="drawer-item">Item</button></aside>
        <main class="mn-drawer-content">
          <button id="toggle-btn">Menu</button>
          <div id="scrim-area">Outside</div>
        </main>
      </div>
    `;
    const container = document.querySelector<HTMLElement>('.mn-drawer-container')!;
    const drawer = container.querySelector<HTMLElement>('.mn-nav-drawer')!;
    const drawerItem = document.getElementById('drawer-item')!;
    const toggleBtn = document.getElementById('toggle-btn')!;
    const scrimArea = document.getElementById('scrim-area')!;

    const ctrl = enhanceDrawerContainer(container);
    toggleBtn.addEventListener('click', () => ctrl.toggle());

    expect(container.hasAttribute('data-mn-open')).toBe(false);
    expect(drawer.inert).toBe(true);

    // Synchronous click inside container opens drawer and MUST NOT immediately self-close on bubble
    toggleBtn.focus();
    toggleBtn.click();
    expect(container.hasAttribute('data-mn-open')).toBe(true);
    expect(drawer.hasAttribute('data-mn-open')).toBe(true);
    expect(drawer.inert).toBe(false);

    // Clicking inside the drawer keeps it open
    drawerItem.click();
    expect(container.hasAttribute('data-mn-open')).toBe(true);
    expect(drawer.inert).toBe(false);

    // The content waits under the scrim, so a press there lands on the container, and closes it
    expect(scrimArea.parentElement!.inert).toBe(true);
    container.click();
    expect(scrimArea.parentElement!.inert).toBe(false);
    expect(document.activeElement === toggleBtn).toBe(true);
    expect(container.hasAttribute('data-mn-open')).toBe(false);
    expect(drawer.hasAttribute('data-mn-open')).toBe(false);
    expect(drawer.inert).toBe(true);

    // Opening again and pressing Escape closes it cleanly
    toggleBtn.click();
    expect(container.hasAttribute('data-mn-open')).toBe(true);
    expect(drawer.inert).toBe(false);
    expect(document.activeElement === drawerItem).toBe(true);
    container.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(container.hasAttribute('data-mn-open')).toBe(false);
    expect(drawer.inert).toBe(true);

    ctrl();
  });
});
