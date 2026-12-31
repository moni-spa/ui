import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import { configureMoni, enhanceFabMenu, positionAnchored } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

let win: Window;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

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

function fabFixture(count = 4): { fab: HTMLElement; menu: HTMLElement; items: HTMLElement[] } {
  document.body.innerHTML = `
    <button id="fab" class="mn-fab" aria-label="Acciones">+</button>
    <div id="menu" class="mn-fab-menu">
      ${Array.from({ length: count }, (_, i) => `<button class="mn-fab-menu-item">Item ${i + 1}</button>`).join('')}
    </div>
  `;
  const fab = document.getElementById('fab')!;
  const menu = document.getElementById('menu')!;
  const items = Array.from(menu.querySelectorAll<HTMLElement>('.mn-fab-menu-item'));
  return { fab, menu, items };
}

function stubPopover(menu: HTMLElement): { show: number; hide: number } {
  const calls = { show: 0, hide: 0 };
  menu.showPopover = () => {
    calls.show += 1;
  };
  menu.hidePopover = () => {
    calls.hide += 1;
  };
  return calls;
}

function setReducedMotion(enabled: boolean): void {
  win.matchMedia = ((query: string) =>
    ({
      matches: enabled && query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as unknown as MediaQueryList) as unknown as typeof win.matchMedia;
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
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
  });
  Object.defineProperty(win, 'innerWidth', { configurable: true, value: 1024 });
  Object.defineProperty(win, 'innerHeight', { configurable: true, value: 768 });
  Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => 1024 });
  Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => 768 });
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('FAB Menu CSS choreography & FAB state', () => {
  test('defines hidden/open per-item states, content-hugging pills, FAB color inversion and accessible media rules', async () => {
    const css = await readFile(
      resolve(import.meta.dir, '../packages/core/src/styles/components/fab-toolbar.css'),
      'utf8',
    );
    const compact = css.replace(/\s+/g, ' ');

    // Per-item hidden base state: shrunk toward the inline-end edge (no vertical travel).
    const baseItem = compact.match(/\.mn-fab-menu-item \{([^}]*)\}/)?.[1] ?? '';
    expect(baseItem).toContain('transform-origin: right;');
    expect(baseItem).toContain('opacity: 0;');
    expect(baseItem).toContain('scale: 0.55 0.75;');
    expect(baseItem).toContain('pointer-events: none;');
    expect(baseItem).not.toContain('--_fab-from');
    expect(baseItem).not.toContain('translate:');
    expect(baseItem).toContain('opacity 110ms var(--mn-motion-effects-fast-easing) calc(var(--_stagger, 0) * 0.1ms)');
    expect(baseItem).toContain('scale 110ms var(--mn-motion-effects-fast-easing) calc(var(--_stagger, 0) * 0.1ms)');

    // Open state expands in place from the inline-end edge with the bottom-up Compose stagger.
    const openItem = compact.match(/\.mn-fab-menu\[data-mn-open\] \.mn-fab-menu-item \{([^}]*)\}/)?.[1] ?? '';
    expect(openItem).toContain('opacity: 1;');
    expect(openItem).toContain('scale: 1 1;');
    expect(openItem).toContain('pointer-events: auto;');
    expect(openItem).toContain('opacity var(--mn-motion-effects-fast) calc(var(--_stagger, 0) * 1ms)');
    expect(openItem).toContain('scale 160ms var(--mn-motion-spatial-fast-easing) calc(var(--_stagger, 0) * 1ms)');

    // Content-hugging pills: container max-content + trailing-edge flex-end, ring-pad compensated by translate.
    const menuBase = compact.match(/\.mn-fab-menu \{([^}]*)\}/)?.[1] ?? '';
    expect(menuBase).toContain('align-items: flex-end;');
    expect(menuBase).toContain('inline-size: max-content;');
    expect(compact).toContain(".mn-fab-menu[data-mn-direction='start'] { --_fab-shift-x: calc(var(--_ring-pad) * -1); align-items: flex-start; }");
    expect(menuBase).toContain('padding: var(--_ring-pad);');
    expect(menuBase).toContain('translate: var(--_fab-shift-x) var(--_fab-shift-y);');
    expect(menuBase).not.toContain('opacity: 0');
    expect(menuBase).not.toContain('transition:');
    // No static max-block-size in the base rule: positionAnchored must measure the natural height
    // so crammed popovers get inline max-height + overflow-y:auto instead of spilling outside.
    expect(menuBase).not.toMatch(/max-block-size\s*:/);
    const staticFallback = compact.match(/\.mn-fab-menu\[data-mn-open\]:not\(:popover-open\) \{([^}]*)\}/)?.[1] ?? '';
    expect(staticFallback).toContain('max-block-size: calc(100dvh - 120px);');
    expect(staticFallback).toContain('overflow-y: auto;');

    // Four directions + RTL compensation for the menu box and pill expansion origin.
    expect(css).toContain(".mn-fab-menu[data-mn-direction='down']");
    expect(css).toContain(".mn-fab-menu[data-mn-direction='start']");
    expect(compact).toContain(".mn-fab-menu[data-mn-direction='start'] .mn-fab-menu-item, .mn-fab-menu:dir(rtl) .mn-fab-menu-item { transform-origin: left; }");
    expect(compact).toContain(".mn-fab-menu[data-mn-direction='start']:dir(rtl) .mn-fab-menu-item { transform-origin: right; }");

    // Expanded FAB: anchored shrink only for m/l (down to 56px), default stays 56px; color inversion,
    // circle radius and icon spring-in.
    expect(menuBase).not.toContain('--_fab-open-scale');
    expect(compact).toMatch(
      /\.mn-fab \{ --_size: 56px;[\s\S]*?--_fab-open-scale: 1;[\s\S]*?transform-origin: 100% 0%; scale: 1;/,
    );
    expect(compact).toMatch(
      /\.mn-fab\[data-mn-size='m'\] \{ --_size: 80px; --_radius: var\(--mn-shape-lg-inc\); --_icon: 28px; --_fab-open-scale: 0\.7; padding-inline: 24px;/,
    );
    expect(compact).toMatch(
      /\.mn-fab\[data-mn-size='l'\] \{ --_size: 96px; --_radius: var\(--mn-shape-xl\); --_icon: 36px; --_fab-open-scale: 0\.5833; padding-inline: 28px;/,
    );
    expect(compact).toMatch(/\.mn-fab\[aria-expanded='true'\] \{ --_fab-morph-duration: var\(--mn-duration-medium2\); border-radius: calc\(var\(--_size\) \/ 2\); scale: var\(--_fab-open-scale\); \}/);
    expect(compact).toMatch(/\.mn-fab\[aria-expanded='true'\] svg \{ rotate: 45deg; animation: mn-fab-icon-in var\(--_fab-morph-duration\) var\(--mn-motion-spatial-fast-easing\); \}/);
    expect(compact).toMatch(/@keyframes mn-fab-icon-in \{ from \{ rotate: 0deg; scale: 0\.4; \} to \{ rotate: 45deg; scale: 1; \} \}/);
    expect(compact).toContain(".mn-fab[data-mn-direction='start'] { transform-origin: 0% 0%; }");
    expect(compact).toContain(".mn-fab[data-mn-direction='down'] { transform-origin: 100% 100%; }");
    expect(compact).toContain('.mn-fab:dir(rtl) { transform-origin: 0% 0%; }');
    expect(compact).toContain(".mn-fab[data-mn-direction='start']:dir(rtl) { transform-origin: 100% 0%; }");
    expect(compact).toContain(".mn-fab[data-mn-direction='down']:dir(rtl) { transform-origin: 0% 100%; }");
    // Open, a soft color turns into its solid one
    expect(compact).toContain(
      ".mn-fab:is([data-mn-variant='primary'], [aria-expanded='true']) { --_bg: var(--mn-color-primary); --_fg: var(--mn-color-on-primary); }",
    );
    for (const color of ['secondary', 'tertiary']) {
      expect(compact).toContain(
        `.mn-fab:is([data-mn-variant='${color}'], [data-mn-variant='${color}-container'][aria-expanded='true']) { --_bg: var(--mn-color-${color}); --_fg: var(--mn-color-on-${color}); }`,
      );
    }

    // Reduced motion + forced colors + hygiene.
    const reducedStart = compact.indexOf('@media (prefers-reduced-motion: reduce)');
    const forcedStart = compact.indexOf('@media (forced-colors: active)');
    expect(reducedStart).toBeGreaterThan(-1);
    expect(forcedStart).toBeGreaterThan(reducedStart);
    const reduced = compact.slice(reducedStart, forcedStart);
    expect(reduced).toContain('.mn-fab-menu-item');
    expect(reduced).toContain('.mn-fab,');
    expect(reduced).toContain('transition-duration: 1ms;');
    expect(reduced).toContain('transition-delay: 0ms;');
    expect(reduced).toContain('.mn-fab[aria-expanded=\'true\'] svg { animation: none; }');
    expect(compact).toContain('forced-colors: active');
    expect(compact).toContain('ButtonFace');
    expect(css).not.toContain('!important');
  });
});

describe('enhanceFabMenu choreography', () => {
  test('applies open Compose stagger delays, direction attrs for FAB origin and no vertical travel', () => {
    const { fab, menu, items } = fabFixture(4);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.click();
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(fab.getAttribute('data-mn-direction')).toBe('up');
    expect(menu.hasAttribute('data-mn-open')).toBe(true);
    expect(menu.getAttribute('data-mn-direction')).toBe('up');
    expect(menu.getAttribute('role')).toBe('menu');
    expect(menu.getAttribute('popover')).toBe('manual');
    expect(items.every((item) => item.getAttribute('role') === 'menuitem')).toBe(true);

    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['95', '95', '60', '34']);
    expect(items.every((item) => item.style.getPropertyValue('--_fab-from') === '')).toBe(true);

    dispose();
    expect(fab.hasAttribute('data-mn-direction')).toBe(false);
  });

  test('cramped viewport clamps the menu with internal scroll and keeps the pills next to the FAB visible', () => {
    // Simulates 360x300 with the FAB near the bottom: only 184px fit above it for a 260px menu.
    Object.defineProperty(win, 'innerWidth', { configurable: true, value: 360 });
    Object.defineProperty(win, 'innerHeight', { configurable: true, value: 300 });
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => 360 });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => 300 });

    const { fab, menu, items } = fabFixture(4);
    fab.getBoundingClientRect = () => makeRect(152, 204, 56, 56);
    Object.defineProperty(menu, 'offsetWidth', { configurable: true, get: () => 184 });
    Object.defineProperty(menu, 'offsetHeight', { configurable: true, get: () => 260 });
    menu.getBoundingClientRect = () => makeRect(30, 14, 184, 184);
    let scrollTop = 0;
    Object.defineProperty(menu, 'scrollHeight', { configurable: true, get: () => 260 });
    Object.defineProperty(menu, 'clientHeight', { configurable: true, get: () => 184 });
    Object.defineProperty(menu, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (v: number) => {
        scrollTop = Math.max(0, Math.min(76, Number(v) || 0));
      },
    });
    items.forEach((item) => {
      Object.defineProperty(item, 'offsetHeight', { configurable: true, get: () => 56 });
      Object.defineProperty(item, 'offsetParent', { configurable: true, get: () => menu });
    });

    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });
    fab.click();

    // positionAnchored now measures the natural 260px height and enables scrolling at 188px (8dp M3E offset).
    expect(menu.style.maxHeight).toBe('188px');
    expect(menu.style.overflowY).toBe('auto');
    // Upper menu opens scrolled to the bottom so the pill next to the FAB is visible.
    expect(menu.scrollTop).toBe(76);
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['95', '95', '60', '34']);
    expect(fab.getAttribute('data-mn-direction')).toBe('up');

    // Closing keeps the cramped anchor + scroll position until the popover is hidden (no jump).
    fab.click();
    expect(menu.style.maxHeight).toBe('188px');
    expect(menu.style.overflowY).toBe('auto');
    expect(menu.scrollTop).toBe(76);
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['0', '34', '60', '95']);
    expect(calls.hide).toBe(0);
    dispose();
    expect(calls.hide).toBe(1);
    // While it leaves it neither moves nor grows
    expect([menu.style.maxHeight, menu.style.overflowY]).toEqual(['188px', 'auto']);
  });

  test('cramped lower menu keeps scroll at the top and mirrors direction on the FAB (down)', () => {
    Object.defineProperty(win, 'innerWidth', { configurable: true, value: 360 });
    Object.defineProperty(win, 'innerHeight', { configurable: true, value: 300 });
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => 360 });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => 300 });

    const { fab, menu, items } = fabFixture(4);
    fab.getBoundingClientRect = () => makeRect(152, 40, 56, 56);
    Object.defineProperty(menu, 'offsetWidth', { configurable: true, get: () => 184 });
    Object.defineProperty(menu, 'offsetHeight', { configurable: true, get: () => 260 });
    menu.getBoundingClientRect = () => makeRect(30, 102, 184, 184);
    let scrollTop = 0;
    Object.defineProperty(menu, 'scrollHeight', { configurable: true, get: () => 260 });
    Object.defineProperty(menu, 'clientHeight', { configurable: true, get: () => 184 });
    Object.defineProperty(menu, 'scrollTop', {
      configurable: true,
      get: () => scrollTop,
      set: (v: number) => {
        scrollTop = Math.max(0, Math.min(76, Number(v) || 0));
      },
    });
    items.forEach((item) => {
      Object.defineProperty(item, 'offsetHeight', { configurable: true, get: () => 56 });
      Object.defineProperty(item, 'offsetParent', { configurable: true, get: () => menu });
    });

    const dispose = enhanceFabMenu(fab, { menu, direction: 'down' });
    fab.click();

    expect(menu.style.maxHeight).toBe('188px');
    expect(menu.style.overflowY).toBe('auto');
    expect(menu.scrollTop).toBe(0);
    expect(fab.getAttribute('data-mn-direction')).toBe('down');
    expect(menu.style.getPropertyValue('--_fab-shift-y')).toBe('calc(var(--_ring-pad) * -1)');
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['95', '95', '60', '34']);
    dispose();
    expect(fab.hasAttribute('data-mn-direction')).toBe(false);
  });

  test('positionAnchored preserves internal scrollTop when re-measuring a cramped popover', () => {
    Object.defineProperty(win, 'innerWidth', { configurable: true, value: 360 });
    Object.defineProperty(win, 'innerHeight', { configurable: true, value: 300 });
    Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => 360 });
    Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => 300 });
    document.body.innerHTML = `<button id="anchor">A</button><div id="floating"></div>`;
    const anchor = document.getElementById('anchor')!;
    const floating = document.getElementById('floating')!;
    anchor.getBoundingClientRect = () => makeRect(152, 204, 56, 56);
    floating.getBoundingClientRect = () => makeRect(30, 8, 184, 184);
    let stored = 0;
    Object.defineProperty(floating, 'offsetWidth', { configurable: true, get: () => 184 });
    Object.defineProperty(floating, 'offsetHeight', {
      configurable: true,
      get: () => {
        // Simulate the browser clamping scrollTop to 0 while max-height is temporarily removed.
        if (!floating.style.maxHeight) stored = 0;
        return 260;
      },
    });
    Object.defineProperty(floating, 'scrollHeight', { configurable: true, get: () => 260 });
    Object.defineProperty(floating, 'clientHeight', {
      configurable: true,
      get: () => (floating.style.maxHeight ? 184 : 260),
    });
    Object.defineProperty(floating, 'scrollTop', {
      configurable: true,
      get: () => (floating.style.maxHeight ? stored : 0),
      set: (v: number) => {
        stored = Math.max(0, Math.min(floating.style.maxHeight ? 76 : 0, Number(v) || 0));
      },
    });

    const handle = positionAnchored(anchor, floating, {
      placement: 'top-end',
      offset: 12,
      repositionStrategy: 'resize',
    });
    expect(floating.style.maxHeight).toBe('184px');
    expect(floating.style.overflowY).toBe('auto');
    floating.scrollTop = 76;
    expect(floating.scrollTop).toBe(76);

    handle.update();
    expect(floating.style.maxHeight).toBe('184px');
    expect(floating.scrollTop).toBe(76);
    handle();
  });

  test('close() finishes fast (~140ms) before calling hidePopover()', async () => {
    const { fab, menu, items } = fabFixture(4);
    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.click();
    expect(calls.show).toBe(1);
    expect(calls.hide).toBe(0);

    fab.click();
    // Close starts immediately: trigger + items switch to closing state (CSS scales the stagger to 0.1ms).
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('data-mn-open')).toBe(false);
    expect(menu.hasAttribute('inert')).toBe(true);
    expect(calls.hide).toBe(0);
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['0', '34', '60', '95']);

    await sleep(90);
    expect(calls.hide).toBe(0);
    await sleep(120);
    expect(calls.hide).toBe(1);
    expect(menu.hasAttribute('inert')).toBe(false);

    dispose();
  });

  test('rapid reopen during the close cascade cancels the pending hidePopover()', async () => {
    const { fab, menu, items } = fabFixture(4);
    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.click();
    fab.click();
    expect(calls.hide).toBe(0);
    expect(menu.hasAttribute('data-mn-open')).toBe(false);

    // Reopen before the exit finishes.
    fab.click();
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hasAttribute('data-mn-open')).toBe(true);
    expect(menu.hasAttribute('inert')).toBe(false);
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['95', '95', '60', '34']);

    await sleep(220);
    expect(calls.hide).toBe(0);
    expect(menu.hasAttribute('data-mn-open')).toBe(true);
    expect(calls.show).toBe(1); // popover stayed open, no duplicate showPopover

    dispose();
    expect(calls.hide).toBe(1); // cleanup hides the open popover and clears any timer
  });

  test('respects prefers-reduced-motion by hiding the popover immediately on close', () => {
    setReducedMotion(true);
    const { fab, menu } = fabFixture(4);
    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.click();
    expect(menu.hasAttribute('data-mn-open')).toBe(true);

    fab.click();
    expect(menu.hasAttribute('data-mn-open')).toBe(false);
    expect(calls.hide).toBe(1);
    expect(menu.hasAttribute('inert')).toBe(false);
    dispose();
  });

  test('mirrors direction on the FAB trigger and keeps the open Compose stagger for all 4 directions', () => {
    for (const direction of ['up', 'down', 'start', 'end'] as const) {
      const fx = fabFixture(3);
      const dispose = enhanceFabMenu(fx.fab, { menu: fx.menu, direction });
      fx.fab.click();
      expect(fx.menu.getAttribute('data-mn-direction')).toBe(direction);
      expect(fx.fab.getAttribute('data-mn-direction')).toBe(direction);
      expect(fx.items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['80', '80', '43']);
      dispose();
      expect(fx.fab.hasAttribute('data-mn-direction')).toBe(false);
    }
  });

  test('keeps keyboard navigation (Arrow/Home/End/Escape), focus restoration and click-outside dismissal', () => {
    const { fab, menu, items } = fabFixture(3);
    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(items[2]!);

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(items[0]!);
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(items[2]!);
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(items[0]!);

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(fab);
    expect(calls.hide).toBe(0);

    // Reopen and dismiss via item click (restores focus) and outside pointerdown.
    fab.click();
    items[1]!.click();
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(fab);

    fab.click();
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('data-mn-open')).toBe(false);

    dispose();
    expect(calls.hide).toBeGreaterThan(0);
  });

  test('works with the acme prefix for classes, data attributes and item selection', () => {
    document.body.innerHTML = `
      <button id="fab" class="acme-fab">+</button>
      <div class="acme-fab-menu">
        <button class="acme-fab-menu-item">A</button>
        <button class="acme-fab-menu-item">B</button>
      </div>
    `;
    const fab = document.getElementById('fab')!;
    const menu = document.querySelector<HTMLElement>('.acme-fab-menu')!;
    const items = Array.from(menu.querySelectorAll<HTMLElement>('.acme-fab-menu-item'));
    const calls = stubPopover(menu);
    const dispose = enhanceFabMenu(fab, { menu, prefix: 'acme' });

    fab.click();
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hasAttribute('data-acme-open')).toBe(true);
    expect(menu.hasAttribute('data-mn-open')).toBe(false);
    expect(menu.getAttribute('data-acme-direction')).toBe('up');
    expect(fab.getAttribute('data-acme-direction')).toBe('up');
    expect(menu.id.startsWith('acme-fab-menu')).toBe(true);
    expect(items[0]!.getAttribute('role')).toBe('menuitem');
    expect(items.map((item) => item.style.getPropertyValue('--_stagger'))).toEqual(['59', '59']);

    items[1]!.click();
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(menu.hasAttribute('data-acme-open')).toBe(false);
    expect(calls.hide).toBe(0);
    dispose();
    expect(calls.hide).toBe(1);
    expect(fab.hasAttribute('data-acme-direction')).toBe(false);
  });
});
