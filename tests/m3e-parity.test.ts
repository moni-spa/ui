import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import {
  configureMoni,
  enhanceAll,
  enhanceAppBar,
  enhanceButtonGroup,
  enhanceList,
  enhanceLoadingIndicator,
  enhanceMenu,
  enhancePullToRefresh,
  enhanceScrollbar,
  enhanceToolbar,
  type ListReorderDetail,
} from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineLoadingIndicator } from '../packages/elements/src/index.ts';

const ROOT = resolve(import.meta.dir, '..');

let win: Window;
let origGlobals: Record<string, unknown> = {};

function setMockWidth(el: HTMLElement, width: number, clientWidth = width) {
  Object.defineProperty(el, 'offsetWidth', { configurable: true, get: () => width });
  Object.defineProperty(el, 'clientWidth', { configurable: true, get: () => clientWidth });
}

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  const keys = [
    'window',
    'document',
    'HTMLElement',
    'HTMLButtonElement',
    'HTMLDialogElement',
    'HTMLInputElement',
    'HTMLSlotElement',
    'Element',
    'Node',
    'Event',
    'CustomEvent',
    'KeyboardEvent',
    'MouseEvent',
    'PointerEvent',
    'MutationObserver',
    'ResizeObserver',
    'customElements',
    'getComputedStyle',
    'requestAnimationFrame',
    'cancelAnimationFrame',
  ];
  origGlobals = {};
  for (const k of keys) origGlobals[k] = (globalThis as Record<string, unknown>)[k];
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Element: win.Element,
    Node: win.Node,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    ResizeObserver: win.ResizeObserver,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  Object.assign(globalThis, origGlobals);
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('1.1 Determinate LoadingIndicator & PullToRefresh', () => {
  test('enhanceLoadingIndicator supports determinate value/max and toggles back to indeterminate', () => {
    document.body.innerHTML = `<div class="mn-loading-indicator" data-mn-value="50" data-mn-max="200"></div>`;
    const el = document.querySelector<HTMLElement>('.mn-loading-indicator')!;
    const handle = enhanceLoadingIndicator(el);

    expect(el.querySelector('.mn-loading-indicator-shape')).not.toBeNull();
    expect(handle.getValue()).toBe(50);
    expect(el.style.getPropertyValue('--_value')).toBe('0.25');
    expect(el.getAttribute('aria-valuemin')).toBe('0');
    expect(el.getAttribute('aria-valuemax')).toBe('200');
    expect(el.getAttribute('aria-valuenow')).toBe('50');

    handle.setValue(300);
    expect(handle.getValue()).toBe(200);
    expect(el.style.getPropertyValue('--_value')).toBe('1');

    handle.setValue(null);
    expect(handle.getValue()).toBeNull();
    expect(el.hasAttribute('data-mn-value')).toBe(false);
    expect(el.hasAttribute('aria-valuenow')).toBe(false);
    expect(el.style.getPropertyValue('--_value')).toBe('');

    handle();
    expect(el.querySelector('.mn-loading-indicator-shape')).toBeNull();
  });

  test('<mn-loading-indicator> reflects determinate value and max props', () => {
    defineLoadingIndicator();
    document.body.innerHTML = `<mn-loading-indicator value="40" max="80" contained></mn-loading-indicator>`;
    const el = document.querySelector<HTMLElement & { value: number | null; max: number }>('mn-loading-indicator')!;
    expect(el.getAttribute('data-mn-value')).toBe('40');
    expect(el.getAttribute('data-mn-max')).toBe('80');
    expect(el.style.getPropertyValue('--_value')).toBe('0.5');

    el.value = null;
    expect(el.hasAttribute('data-mn-value')).toBe(false);
    expect(el.style.getPropertyValue('--_value')).toBe('');
  });

  test('generated loading.css contains determinate Circle -> SoftBurst morph with -180deg rotation', async () => {
    const css = await readFile(resolve(ROOT, 'packages/core/src/styles/generated/loading.css'), 'utf8');
    expect(css).toContain('@keyframes mn-loading-determinate');
    expect(css).toContain('rotate: calc(-180deg * clamp(0, var(--_value, 0), 1))');
    expect(css).toContain('.mn-loading-indicator[data-mn-value] > .mn-loading-indicator-shape');
  });

  test('enhancePullToRefresh drives determinate morph on pull and triggers refresh past threshold', () => {
    document.body.innerHTML = `<div class="mn-pull-to-refresh"><div>Feed content</div></div>`;
    const el = document.querySelector<HTMLElement>('.mn-pull-to-refresh')!;
    let refreshes = 0;
    const handle = enhancePullToRefresh(el, {
      threshold: 80,
      onRefresh: () => {
        refreshes++;
      },
    });
    const indicator = el.querySelector<HTMLElement>('.mn-loading-indicator')!;
    expect(indicator).not.toBeNull();
    expect(indicator.hasAttribute('data-mn-contained')).toBe(true);

    // Pull below threshold: 100px raw * 0.5 = 50px < 80px
    el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 50, clientY: 10, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 50, clientY: 110 }));
    expect(Number(indicator.getAttribute('data-mn-value'))).toBe(63);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 50, clientY: 110 }));
    expect(refreshes).toBe(0);
    expect(handle.isRefreshing()).toBe(false);

    // Pull past threshold: 200px raw * 0.5 = 100px > 80px
    el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, clientX: 50, clientY: 10, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientX: 50, clientY: 210 }));
    expect(Number(indicator.getAttribute('data-mn-value'))).toBe(100);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 2, clientX: 50, clientY: 210 }));
    expect(refreshes).toBe(1);
    expect(handle.isRefreshing()).toBe(true);
    expect(el.hasAttribute('data-mn-refreshing')).toBe(true);
    // Switches to indeterminate while refreshing
    expect(indicator.hasAttribute('data-mn-value')).toBe(false);

    // Finish refresh
    handle.setRefreshing(false);
    expect(handle.isRefreshing()).toBe(false);
    expect(el.hasAttribute('data-mn-refreshing')).toBe(false);

    handle();
    expect(el.querySelector('.mn-pull-to-refresh-indicator')).toBeNull();
  });

  test('enhancePullToRefresh ignores pull when scrolled down', () => {
    document.body.innerHTML = `<div class="mn-pull-to-refresh"><div>Feed</div></div>`;
    const el = document.querySelector<HTMLElement>('.mn-pull-to-refresh')!;
    el.scrollTop = 40;
    let refreshes = 0;
    const handle = enhancePullToRefresh(el, { threshold: 50, onRefresh: () => refreshes++ });
    el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 50, clientY: 10, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 50, clientY: 250 }));
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientX: 50, clientY: 250 }));
    expect(refreshes).toBe(0);
    handle();
  });
});

describe('1.2 Accessible Reorderable Lists', () => {
  test('keyboard Alt+ArrowDown and Alt+ArrowUp reorder rows and emit reorder event', () => {
    document.body.innerHTML = `
      <div class="mn-list" data-mn-reorderable>
        <div class="mn-list-item" data-mn-value="a">Alpha</div>
        <div class="mn-list-item" data-mn-value="b">Beta</div>
        <div class="mn-list-item" data-mn-value="c">Gamma</div>
      </div>`;
    const list = document.querySelector<HTMLElement>('.mn-list')!;
    const events: ListReorderDetail[] = [];
    const handle = enhanceList(list, { onReorder: (d) => events.push(d) });
    const first = list.querySelector<HTMLElement>('[data-mn-value="a"]')!;
    first.focus();

    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
    expect(events.length).toBe(1);
    expect(events[0]!.from).toBe(0);
    expect(events[0]!.to).toBe(1);
    expect(events[0]!.order).toEqual(['b', 'a', 'c']);

    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', altKey: true, bubbles: true, cancelable: true }));
    expect(events.length).toBe(2);
    expect(events[1]!.from).toBe(1);
    expect(events[1]!.to).toBe(0);
    expect(events[1]!.order).toEqual(['a', 'b', 'c']);

    handle();
  });

  test('pointer drag reorders rows and Escape cancels restoring original order', () => {
    document.body.innerHTML = `
      <div class="mn-list" data-mn-reorderable>
        <div class="mn-list-item" data-mn-value="a">Alpha</div>
        <div class="mn-list-item" data-mn-value="b">Beta</div>
        <div class="mn-list-item" data-mn-value="c">Gamma</div>
      </div>`;
    const list = document.querySelector<HTMLElement>('.mn-list')!;
    const rows = Array.from(list.querySelectorAll<HTMLElement>('.mn-list-item'));
    rows.forEach((row, idx) => {
      row.getBoundingClientRect = () =>
        ({ top: idx * 50, bottom: (idx + 1) * 50, height: 50, left: 0, right: 200, width: 200, x: 0, y: idx * 50, toJSON: () => {} }) as DOMRect;
    });

    const events: ListReorderDetail[] = [];
    const handle = enhanceList(list, { onReorder: (d) => events.push(d) });

    // Drag first item past midpoint of second item (y=75) and drop
    rows[0]!.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientY: 20, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientY: 85 }));
    expect(rows[0]!.hasAttribute('data-mn-dragging')).toBe(true);
    expect(list.hasAttribute('data-mn-reordering')).toBe(true);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientY: 85 }));
    expect(rows[0]!.hasAttribute('data-mn-dragging')).toBe(false);
    expect(list.hasAttribute('data-mn-reordering')).toBe(false);
    expect(events.length).toBe(1);
    expect(events[0]!.order).toEqual(['b', 'a', 'c']);

    // Drag again then press Escape to cancel
    const currentRows = Array.from(list.querySelectorAll<HTMLElement>('.mn-list-item'));
    currentRows.forEach((row, idx) => {
      row.getBoundingClientRect = () =>
        ({ top: idx * 50, bottom: (idx + 1) * 50, height: 50, left: 0, right: 200, width: 200, x: 0, y: idx * 50, toJSON: () => {} }) as DOMRect;
    });
    currentRows[0]!.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 2, clientY: 20, bubbles: true }));
    window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 2, clientY: 85 }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    const afterCancel = Array.from(list.querySelectorAll<HTMLElement>('.mn-list-item')).map((r) => r.getAttribute('data-mn-value'));
    expect(afterCancel).toEqual(['b', 'a', 'c']);
    expect(events.length).toBe(1);

    handle();
  });

  test('enhanceAll() picks up data-mn-reorderable lists automatically', () => {
    document.body.innerHTML = `
      <div class="mn-list" data-mn-reorderable>
        <div class="mn-list-item" data-mn-value="1">One</div>
        <div class="mn-list-item" data-mn-value="2">Two</div>
      </div>`;
    const stop = enhanceAll(document.body);
    const list = document.querySelector<HTMLElement>('.mn-list')!;
    const first = list.querySelector<HTMLElement>('[data-mn-value="1"]')!;
    let reordered = false;
    list.addEventListener('reorder', () => {
      reordered = true;
    });
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true, bubbles: true, cancelable: true }));
    expect(reordered).toBe(true);
    stop();
  });
});

describe('1.3 Automatic Overflow Menu in ButtonGroup, Toolbar, and AppBar', () => {
  test('ButtonGroup folds overflowing buttons into a menu and proxies clicks', () => {
    document.body.innerHTML = `
      <div class="mn-button-group" data-mn-overflow data-mn-selectable>
        <button type="button" class="mn-button" aria-pressed="true">Bold</button>
        <button type="button" class="mn-button" aria-pressed="false">Italic</button>
        <button type="button" class="mn-button" aria-pressed="false">Underline</button>
        <button type="button" class="mn-button" aria-pressed="false">Code</button>
      </div>`;
    const group = document.querySelector<HTMLElement>('.mn-button-group')!;
    const btns = Array.from(group.querySelectorAll<HTMLElement>('.mn-button'));
    setMockWidth(group, 200);
    for (const b of btns) setMockWidth(b, 80);

    let codeClicked = 0;
    btns[3]!.addEventListener('click', () => codeClicked++);

    const handle = enhanceButtonGroup(group);
    const trigger = group.querySelector<HTMLButtonElement>('.mn-overflow-trigger')!;
    const menu = group.querySelector<HTMLElement>('.mn-menu')!;

    expect(trigger).not.toBeNull();
    expect(trigger.hidden).toBe(false);
    // 200px total - 40px trigger = 160px budget -> 2 buttons (80+80) fit, 2 overflow
    expect(btns[0]!.hidden).toBe(false);
    expect(btns[1]!.hidden).toBe(false);
    expect(btns[2]!.hidden).toBe(true);
    expect(btns[3]!.hidden).toBe(true);
    expect(btns[2]!.hasAttribute('data-mn-overflowed')).toBe(true);

    const menuItems = Array.from(menu.querySelectorAll<HTMLButtonElement>('.mn-menu-item'));
    expect(menuItems.map((m) => m.textContent?.trim())).toEqual(['Underline', 'Code']);
    expect(menuItems[1]!.getAttribute('role')).toBe('menuitemcheckbox');

    menuItems[1]!.click();
    expect(codeClicked).toBe(1);

    handle();
    expect(btns[2]!.hidden).toBe(false);
    expect(btns[2]!.hasAttribute('data-mn-overflowed')).toBe(false);
    expect(group.querySelector('.mn-overflow-trigger')).toBeNull();
  });

  test('Toolbar and AppBar support data-mn-overflow cleanly', () => {
    document.body.innerHTML = `
      <div class="mn-toolbar" data-mn-overflow aria-label="Edit">
        <button type="button" class="mn-button">Cut</button>
        <button type="button" class="mn-button">Copy</button>
        <button type="button" class="mn-button">Paste</button>
      </div>
      <header class="mn-app-bar" data-mn-overflow>
        <button type="button" class="mn-button mn-icon-button" aria-label="Back">B</button>
        <h1 class="mn-app-bar-title">Inbox</h1>
        <button type="button" class="mn-button">Search</button>
        <button type="button" class="mn-button">Archive</button>
        <button type="button" class="mn-button">Delete</button>
      </header>`;
    const toolbar = document.querySelector<HTMLElement>('.mn-toolbar')!;
    setMockWidth(toolbar, 150);
    for (const b of toolbar.querySelectorAll<HTMLElement>('.mn-button')) setMockWidth(b, 70);

    const appBar = document.querySelector<HTMLElement>('.mn-app-bar')!;
    setMockWidth(appBar, 280);
    for (const el of appBar.querySelectorAll<HTMLElement>('*')) {
      setMockWidth(el, el.matches('.mn-app-bar-title') ? 120 : 60);
    }

    const stopToolbar = enhanceToolbar(toolbar);
    const stopAppBar = enhanceAppBar(appBar);

    expect(toolbar.querySelector<HTMLButtonElement>('.mn-overflow-trigger')!.hidden).toBe(false);
    expect(appBar.querySelector<HTMLButtonElement>('.mn-overflow-trigger')!.hidden).toBe(false);
    // Leading nav button & title must never be overflowed
    expect(appBar.querySelector<HTMLElement>('[aria-label="Back"]')!.hidden).toBe(false);
    expect(appBar.querySelector<HTMLElement>('.mn-app-bar-title')!.hidden).toBe(false);

    stopToolbar();
    stopAppBar();
  });
});

describe('1.4 Compose 1.6.0-alpha03 Features & Parity Options', () => {
  test('Horizontal segmented menu group supports ArrowRight/ArrowLeft and ArrowDown to next group', () => {
    document.body.innerHTML = `
      <div class="mn-menu" data-mn-open role="menu">
        <div class="mn-menu-group" data-mn-orientation="horizontal" role="group">
          <button type="button" class="mn-menu-item" role="menuitem">Cut</button>
          <button type="button" class="mn-menu-item" role="menuitem">Copy</button>
          <button type="button" class="mn-menu-item" role="menuitem">Paste</button>
        </div>
        <div class="mn-menu-group" role="group">
          <button type="button" class="mn-menu-item" role="menuitem">Delete</button>
        </div>
      </div>`;
    const menu = document.querySelector<HTMLElement>('.mn-menu')!;
    const stop = enhanceMenu(menu);
    try {
      const [cut, copy, paste, del] = Array.from(menu.querySelectorAll<HTMLButtonElement>('.mn-menu-item'));
      const pressKey = (key: string) =>
        (document.activeElement as HTMLElement).dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );

      cut!.focus();
      pressKey('ArrowRight');
      expect(document.activeElement === copy).toBe(true);

      pressKey('ArrowRight');
      expect(document.activeElement === paste).toBe(true);

      pressKey('ArrowLeft');
      expect(document.activeElement === copy).toBe(true);

      // ArrowDown jumps out of horizontal group to vertical group item
      pressKey('ArrowDown');
      expect(document.activeElement === del).toBe(true);

      // ArrowUp jumps back cleanly
      pressKey('ArrowUp');
      expect(document.activeElement === paste).toBe(true);
    } finally {
      stop();
    }
  });

  test('enhanceScrollbar computes thumb geometry, scrolls on drag/track press, and cleans up', () => {
    document.body.innerHTML = `<div class="mn-scrollbar" style="height: 200px"><div>Long content</div></div>`;
    const box = document.querySelector<HTMLElement>('.mn-scrollbar')!;
    Object.defineProperty(box, 'clientHeight', { configurable: true, get: () => 200 });
    Object.defineProperty(box, 'scrollHeight', { configurable: true, get: () => 1000 });

    const handle = enhanceScrollbar(box, { fade: false });
    const track = box.querySelector<HTMLElement>('.mn-scrollbar-track')!;
    const thumb = box.querySelector<HTMLElement>('.mn-scrollbar-thumb')!;
    expect(track).not.toBeNull();
    expect(track.hidden).toBe(false);
    expect(track.getAttribute('role')).toBe('scrollbar');
    expect(track.hasAttribute('data-mn-visible')).toBe(true);
    // Track is 200 - 4 = 196px; viewport/content = 0.2 -> thumb = 39.2px
    expect(Number.parseFloat(thumb.style.getPropertyValue('--_sb-thumb'))).toBeCloseTo(39.2, 1);

    // Scroll updates aria-valuenow
    box.scrollTop = 400;
    box.dispatchEvent(new Event('scroll'));
    expect(track.getAttribute('aria-valuenow')).toBe('50');

    // Track press jumps to clicked position
    track.getBoundingClientRect = () =>
      ({ top: 0, bottom: 196, height: 196, left: 0, right: 8, width: 8, x: 0, y: 0, toJSON: () => {} }) as DOMRect;
    track.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientY: 196, bubbles: true, cancelable: true }));
    expect(box.scrollTop).toBe(800);
    window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientY: 196 }));

    handle();
    expect(box.querySelector('.mn-scrollbar-track')).toBeNull();
  });

  test('Compose parity styles exist in button.css and field.css', async () => {
    const buttonCss = await readFile(resolve(ROOT, 'packages/core/src/styles/components/button.css'), 'utf8');
    const fieldCss = await readFile(resolve(ROOT, 'packages/core/src/styles/components/field.css'), 'utf8');
    expect(buttonCss).toContain(".mn-button[data-mn-shape-motion='effects']");
    expect(buttonCss).toContain('--mn-motion-effects-default');
    expect(fieldCss).toContain(".mn-field[data-mn-style='classic']");
    expect(fieldCss).toContain('--mn-field-notch-bg');
    expect(fieldCss).toContain('--mn-shape-xs-top');
  });
});
