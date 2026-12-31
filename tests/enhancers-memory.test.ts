import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, enhanceAll, enhanceFabMenu, enhanceSplitPane } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

let win: Window;

beforeEach(() => {
  win = new Window();
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLFormElement: win.HTMLFormElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('Memory & Listener Leak Hygiene (enhanceAll / dispose cycles)', () => {
  test('repeated enhanceAll() + dispose() cycles leak zero document/window listeners', () => {
    let docActive = 0;
    let winActive = 0;

    const origDocAdd = document.addEventListener.bind(document);
    const origDocRem = document.removeEventListener.bind(document);
    const origWinAdd = window.addEventListener.bind(window);
    const origWinRem = window.removeEventListener.bind(window);

    document.addEventListener = ((...args: unknown[]) => {
      docActive++;
      return (origDocAdd as (...a: unknown[]) => void)(...args);
    }) as unknown as Document['addEventListener'];
    document.removeEventListener = ((...args: unknown[]) => {
      docActive--;
      return (origDocRem as (...a: unknown[]) => void)(...args);
    }) as unknown as Document['removeEventListener'];
    window.addEventListener = ((...args: unknown[]) => {
      winActive++;
      return (origWinAdd as (...a: unknown[]) => void)(...args);
    }) as unknown as typeof window.addEventListener;
    window.removeEventListener = ((...args: unknown[]) => {
      winActive--;
      return (origWinRem as (...a: unknown[]) => void)(...args);
    }) as unknown as typeof window.removeEventListener;

    document.body.innerHTML = `
      <header class="mn-app-bar" data-mn-scroll-behavior="elevate"><h1 class="mn-app-bar-title">Title</h1></header>
      <div class="mn-tabs">
        <button class="mn-tab" aria-selected="true">T1</button>
        <button class="mn-tab" aria-selected="false">T2</button>
      </div>
      <div class="mn-slider"><input type="range" min="0" max="100" value="50" /></div>
      <div class="mn-button-group" data-mn-variant="connected">
        <button class="mn-button" aria-pressed="true">A</button>
        <button class="mn-button" aria-pressed="false">B</button>
      </div>
      <div class="mn-menu" id="m-leak" popover><button class="mn-menu-item">Item</button></div>
      <button class="mn-button" data-mn-tooltip="tip-leak">Tip</button>
      <div class="mn-tooltip" id="tip-leak">Hello</div>
      <button class="mn-fab" data-mn-fab-menu="fm-leak">+</button>
      <div class="mn-fab-menu" id="fm-leak"><button class="mn-fab-menu-item">Action</button></div>
      <div class="mn-combobox"><input /><div class="mn-listbox"><div class="mn-option">Alpha</div></div></div>
      <form data-mn-validate>
        <div class="mn-field"><div class="mn-field-box"><input required /></div><div class="mn-field-supporting"></div></div>
      </form>
    `;

    for (let cycle = 0; cycle < 5; cycle++) {
      const dispose = enhanceAll(document.body);
      expect(docActive).toBeGreaterThan(0);
      dispose();
      expect(docActive).toBe(0);
      expect(winActive).toBe(0);
    }
  });

  test('calling enhanceAll() twice simultaneously is idempotent and cleans up cleanly', () => {
    document.body.innerHTML = `
      <div id="sp" class="mn-split-pane">
        <div>Pane A</div>
        <button type="button" class="mn-drag-handle"></button>
        <div>Pane B</div>
      </div>
      <button id="ft" class="mn-fab">+</button>
      <div id="fm" class="mn-fab-menu"><button class="mn-fab-menu-item">One</button></div>
    `;
    const sp = document.getElementById('sp')!;
    const ft = document.getElementById('ft')!;
    const fm = document.getElementById('fm')!;

    const d1 = enhanceSplitPane(sp, { value: 40 });
    const d2 = enhanceSplitPane(sp, { value: 60 }); // idempotent no-op
    expect(sp.style.getPropertyValue('--_split')).toBe('40%');

    const f1 = enhanceFabMenu(ft, { menu: fm });
    const f2 = enhanceFabMenu(ft, { menu: fm });
    ft.click();
    expect(ft.getAttribute('aria-expanded')).toBe('true');

    d2();
    d1();
    f2();
    f1();
    expect(ft.getAttribute('aria-expanded')).toBe('false');
  });
});
