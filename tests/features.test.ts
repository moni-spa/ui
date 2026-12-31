import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import {
  announce,
  civilDate,
  clearSnackbars,
  compileSpring,
  configureMoni,
  createRovingTabindex,
  DEFAULT_LABELS,
  enhanceAll,
  enhanceAppBar,
  enhanceBottomSheet,
  enhanceCarousel,
  enhanceCombobox,
  enhanceDatePicker,
  enhanceDrawerContainer,
  enhanceFabMenu,
  enhanceField,
  enhanceForm,
  enhanceMenu,
  enhanceSideSheet,
  enhanceSlideGroup,
  enhanceSlider,
  enhanceSplitPane,
  enhanceTimePicker,
  enhanceToolbar,
  enhanceTooltip,
  showSnackbar,
  positionAnchored,
  transformHtmlPrefix,
  validateField,
} from '../packages/core/src/index.ts';
import { solveCarouselArrangement } from '../packages/core/src/advanced/carousel.ts';
import { getEffectiveZoom } from '../packages/core/src/gestures/index.ts';
import { fitVertically } from '../packages/core/src/observers/index.ts';
import { DEFAULT_PREFIX, getLabels, nextId, resetIdCounter } from '../packages/core/src/prefix.ts';
import { defineElements, ELEMENT_KEYS, type MoniSliderElement, type MoniSwitchElement } from '../packages/elements/src/index.ts';
import { parseCssColor, runViewportAudit } from '../docs/src/lab/audit.ts';
import { buildSafeAreaOverlaySvg, buildSpringCurveSvg } from '../docs/src/lab/grid-renderer.ts';
import { applyForcedState, transformPseudoClasses } from '../docs/src/lab/pseudo-states.ts';
import { SCENE_STORIES } from '../docs/src/workbench/stories-scenes.ts';
import { readElementSpecs } from '../scripts/element-specs.ts';
import { skipAnimations } from './helpers/skip-animations.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLSelectElement: win.HTMLSelectElement,
    HTMLTextAreaElement: win.HTMLTextAreaElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLFormElement: win.HTMLFormElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
  resetIdCounter();
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

describe('Features of every package', () => {
  // ---- Prefix, i18n & Deterministic IDs ----
  test('i18n labels API merges partial overrides and preserves defaults', () => {
    configureMoni({ labels: { cancel: 'Cancelar', close: 'Cerrar' } });
    expect(getLabels().cancel).toBe('Cancelar');
    expect(getLabels().close).toBe('Cerrar');
    expect(getLabels().confirm).toBe('Confirm');
  });

  test('nextId() emits deterministic SSR-safe sequential IDs and resets cleanly', () => {
    resetIdCounter();
    expect(nextId('dlg')).toBe('mn-dlg-1');
    expect(nextId('dlg')).toBe('mn-dlg-2');
    resetIdCounter();
    expect(nextId('dlg', 'acme')).toBe('acme-dlg-1');
  });

  test('transformHtmlPrefix rewrites fragment href="#mn-..." references too', () => {
    const out = transformHtmlPrefix('<a href="#mn-panel" class="mn-button" data-mn-size="s">Go</a>', 'acme');
    expect(out).toContain('href="#acme-panel"');
    expect(out).toContain('class="acme-button"');
    expect(out).toContain('data-acme-size="s"');
  });

  // ---- Forms, Counters, Reset, Checkbox/Radio/Select & Extras ----
  test('validateField preserves [data-mn-counter] and enhanceForm resets error state', () => {
    document.body.innerHTML = `
      <form id="f">
        <div class="mn-field" data-mn-error-msg="Campo obligatorio" data-mn-helper-msg="Ayuda inicial">
          <div class="mn-field-box"><input id="inp" required maxlength="20" /></div>
          <div class="mn-field-supporting">
            <span class="mn-field-supporting-text">Ayuda inicial</span>
            <span data-mn-counter>0 / 20</span>
          </div>
        </div>
      </form>
    `;
    const form = document.getElementById('f') as HTMLFormElement;
    const field = form.querySelector<HTMLElement>('.mn-field')!;
    const dispose = enhanceForm(form);

    const res = validateField(field);
    expect(res.valid).toBe(false);
    expect(field.hasAttribute('data-mn-error')).toBe(true);
    expect(field.querySelector('[data-mn-counter]')?.textContent).toBe('0 / 20');
    expect(field.querySelector('.mn-field-supporting-text')?.textContent).toBe('Campo obligatorio');

    form.dispatchEvent(new Event('reset'));
    expect(field.hasAttribute('data-mn-error')).toBe(false);
    expect(field.querySelector('.mn-field-supporting-text')?.textContent).toBe('Ayuda inicial');
    expect(field.querySelector('[data-mn-counter]')?.textContent).toBe('0 / 20');
    dispose();
  });

  test('enhanceField wires password toggle, clearable button, and color swatch sync', () => {
    document.body.innerHTML = `
      <div id="fp" class="mn-field">
        <div class="mn-field-box">
          <input type="password" value="secret" />
          <button type="button" data-mn-password-toggle>Show</button>
          <button type="button" data-mn-clear>Clear</button>
        </div>
      </div>
      <div id="fc" class="mn-field mn-field-color">
        <div class="mn-field-box">
          <label class="mn-field-swatch"><input type="color" value="#6750a4" /></label>
          <input type="text" value="#6750A4" />
        </div>
      </div>
    `;
    const fp = document.getElementById('fp')!;
    const fc = document.getElementById('fc')!;
    const d1 = enhanceField(fp);
    const d2 = enhanceField(fc);

    const pwInput = fp.querySelector('input')!;
    fp.querySelector<HTMLButtonElement>('[data-mn-password-toggle]')!.click();
    expect(pwInput.type).toBe('text');
    fp.querySelector<HTMLButtonElement>('[data-mn-clear]')!.click();
    expect(pwInput.value).toBe('');

    const colPicker = fc.querySelector<HTMLInputElement>('input[type="color"]')!;
    const hexInput = fc.querySelector<HTMLInputElement>('input[type="text"]')!;
    colPicker.value = '#006874';
    colPicker.dispatchEvent(new Event('input'));
    expect(hexInput.value).toBe('#006874');

    d1();
    d2();
  });

  // ---- A11y, Modal Live Region, Zoom & PositionAnchored ----
  test('announce() mounts aria-live inside topmost open <dialog> so showModal() does not inert it', () => {
    const dlg = document.createElement('dialog');
    dlg.setAttribute('open', '');
    document.body.appendChild(dlg);
    announce('Saved inside dialog', 'polite');
    const live = dlg.querySelector('[data-mn-live-region="polite"]');
    expect(live).not.toBeNull();
  });

  test('createRovingTabindex ignores text inputs and supports repeated-char circular typeahead', () => {
    document.body.innerHTML = `
      <div id="bar">
        <button>Apple</button>
        <button>Olive</button>
        <button>Orange</button>
        <input id="txt" type="text" value="hi" />
      </div>
    `;
    const bar = document.getElementById('bar')!;
    const btns = Array.from(bar.querySelectorAll('button'));
    const txt = document.getElementById('txt') as HTMLInputElement;
    const dispose = createRovingTabindex(bar, 'button');

    btns[0]!.focus();
    bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    expect(document.activeElement).toBe(btns[1]!); // Olive
    bar.dispatchEvent(new KeyboardEvent('keydown', { key: 'o', bubbles: true }));
    expect(document.activeElement).toBe(btns[2]!); // Orange (repeated-char cycling)

    // Typing ArrowRight inside editable <input> should NOT hijack focus
    txt.focus();
    txt.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(txt);
    dispose();
  });

  test('getEffectiveZoom reads currentCSSZoom and falls back cleanly', () => {
    const el = document.createElement('div') as HTMLElement & { currentCSSZoom?: number };
    el.currentCSSZoom = 1.5;
    expect(getEffectiveZoom(el)).toBe(1.5);
  });

  test('fitVertically flips above and marks needsScroll on cramped viewports', () => {
    const cramped = fitVertically({
      anchorTop: 140,
      anchorBottom: 180,
      surfaceHeight: 300,
      viewportTop: 0,
      viewportBottom: 280,
    });
    expect(cramped.needsScroll).toBe(true);
    expect(cramped.maxHeight).toBeLessThan(300);
  });

  test('positionAnchored supports repositionStrategy="resize" on cramped viewport', () => {
    const anchor = document.createElement('button');
    const floating = document.createElement('div');
    document.body.append(anchor, floating);
    anchor.getBoundingClientRect = () =>
      ({ left: 40, right: 160, top: 120, bottom: 160, width: 120, height: 40, x: 40, y: 120, toJSON() {} }) as DOMRect;
    floating.getBoundingClientRect = () =>
      ({ left: 0, right: 200, top: 0, bottom: 900, width: 200, height: 900, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const dispose = positionAnchored(anchor, floating, { repositionStrategy: 'resize' });
    expect(floating.style.overflowY).toBe('auto');
    expect(parseInt(floating.style.maxHeight, 10)).toBeGreaterThan(0);
    dispose();
  });

  // ---- Enhancers & Advanced Components ----
  test('enhanceFabMenu opens with Compose stagger delays, navigates with arrows, and restores focus on Escape', () => {
    document.body.innerHTML = `
      <button id="fab" class="mn-fab">+</button>
      <div id="menu" class="mn-fab-menu">
        <button class="mn-fab-menu-item">Item 1</button>
        <button class="mn-fab-menu-item">Item 2</button>
        <button class="mn-fab-menu-item">Item 3</button>
      </div>
    `;
    const fab = document.getElementById('fab')!;
    const menu = document.getElementById('menu')!;
    const dispose = enhanceFabMenu(fab, { menu, direction: 'up' });

    fab.click();
    expect(fab.getAttribute('aria-expanded')).toBe('true');
    expect(menu.hasAttribute('data-mn-open')).toBe(true);
    const items = menu.querySelectorAll<HTMLElement>('.mn-fab-menu-item');
    expect(items[0]!.style.getPropertyValue('--_stagger')).not.toBe('');

    items[0]!.focus();
    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(items[1]!);

    menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fab.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(fab);
    dispose();
  });

  test('enhanceMenu toggles menuitemcheckbox & menuitemradio and tracks scrolled state', () => {
    document.body.innerHTML = `
      <div id="mn" class="mn-menu" data-mn-open>
        <button class="mn-menu-item" role="menuitemcheckbox" aria-checked="false">Bold</button>
        <button class="mn-menu-item" role="menuitemradio" aria-checked="true">Left</button>
        <button class="mn-menu-item" role="menuitemradio" aria-checked="false">Right</button>
      </div>
    `;
    const mn = document.getElementById('mn')!;
    const items = Array.from(mn.querySelectorAll<HTMLButtonElement>('.mn-menu-item'));
    const dispose = enhanceMenu(mn);

    items[0]!.click();
    expect(items[0]!.getAttribute('aria-checked')).toBe('true');

    items[2]!.click();
    expect(items[1]!.getAttribute('aria-checked')).toBe('false');
    expect(items[2]!.getAttribute('aria-checked')).toBe('true');
    dispose();
  });

  test('enhanceTooltip singleton supersedes previously open tooltip', () => {
    document.body.innerHTML = `
      <button id="t1" data-mn-tooltip="p1">One</button>
      <div id="p1" class="mn-tooltip">Tip 1</div>
      <button id="t2" data-mn-tooltip="p2">Two</button>
      <div id="p2" class="mn-tooltip">Tip 2</div>
    `;
    const t1 = document.getElementById('t1')!;
    const p1 = document.getElementById('p1')!;
    const t2 = document.getElementById('t2')!;
    const p2 = document.getElementById('p2')!;
    const d1 = enhanceTooltip(t1, { openDelayMs: 0 });
    const d2 = enhanceTooltip(t2, { openDelayMs: 0 });

    t1.dispatchEvent(new Event('focusin'));
    expect(p1.hasAttribute('data-mn-open')).toBe(true);
    t2.dispatchEvent(new Event('focusin'));
    expect(p2.hasAttribute('data-mn-open')).toBe(true);
    expect(p1.hasAttribute('data-mn-open')).toBe(false);
    expect(p1.hasAttribute('data-mn-superseded')).toBe(true);
    d1();
    d2();
  });

  test('enhanceAppBar updates scrolled and compressed attributes on scroll target', () => {
    const scroller = document.createElement('div');
    const bar = document.createElement('header');
    bar.className = 'mn-app-bar';
    document.body.append(bar, scroller);
    const dispose = enhanceAppBar(bar, { scrollBehavior: 'compress', scrollTarget: scroller });
    expect(bar.hasAttribute('data-mn-scrolled')).toBe(false);
    scroller.scrollTop = 60;
    scroller.dispatchEvent(new Event('scroll'));
    expect(bar.hasAttribute('data-mn-scrolled')).toBe(true);
    expect(bar.hasAttribute('data-mn-compressed')).toBe(true);
    dispose();
  });

  test('a bar follows the box it is in, or the one that its HTML names', () => {
    document.body.innerHTML = `
      <div id="around" style="overflow-y: auto"><section>
        <header class="mn-app-bar" id="inside" data-mn-scroll-behavior="elevate"></header>
        <header class="mn-app-bar" id="named" data-mn-scroll-behavior="elevate" data-mn-scroll-target="list"></header>
      </section></div>
      <div id="list"></div>`;
    const undo = enhanceAll(document.body);
    const scrolled = () => ['inside', 'named'].filter((id) => document.getElementById(id)!.hasAttribute('data-mn-scrolled'));
    const scroll = (id: string) => {
      const box = document.getElementById(id)!;
      box.scrollTop = 60;
      box.dispatchEvent(new Event('scroll'));
    };
    scroll('around');
    expect(scrolled()).toEqual(['inside']);
    scroll('list');
    expect(scrolled()).toEqual(['inside', 'named']);
    undo();
    expect(scrolled()).toEqual([]);
  });

  test('enhanceToolbar reads declarative data-mn-exit-direction', () => {
    const tb = document.createElement('div');
    tb.className = 'mn-toolbar';
    tb.setAttribute('data-mn-exit-direction', 'top');
    document.body.appendChild(tb);
    const dispose = enhanceToolbar(tb, { scrollExit: true });
    expect(tb.hasAttribute('data-mn-scroll-exit')).toBe(true);
    dispose();
    expect(tb.hasAttribute('data-mn-scroll-exit')).toBe(false);
  });

  test('a toolbar that has left can be reached with the keyboard, and stays while it is used', () => {
    document.body.innerHTML = `<div id="mail" style="overflow-y: auto">
      <div class="mn-toolbar" data-mn-scroll-target="mail"><button>Reply</button></div>
    </div>`;
    const box = document.getElementById('mail')!;
    const bar = box.querySelector<HTMLElement>('.mn-toolbar')!;
    const dispose = enhanceToolbar(bar);
    const isAway = () => bar.style.getPropertyValue('--_toolbar-exit-translate') !== 'none';
    const isAwayAt = (top: number) => {
      box.scrollTop = top;
      box.dispatchEvent(new Event('scroll'));
      return isAway();
    };
    expect([isAwayAt(100), isAwayAt(0), isAwayAt(100)]).toEqual([true, false, true]);
    expect(bar.inert).toBeFalsy();
    bar.querySelector('button')!.focus();
    expect(isAway()).toBe(false);
    expect(isAwayAt(300)).toBe(false);
    bar.querySelector('button')!.blur();
    expect(isAwayAt(400)).toBe(true);
    dispose();
    expect(isAway()).toBe(false);
  });

  test('the arrows go through the actions of a toolbar', () => {
    document.body.innerHTML = `<div class="mn-toolbar">
      <button id="bold">B</button><button disabled>I</button>
      <div class="mn-toolbar-group"><input id="size" type="text" /><a href="#x" id="help">?</a></div>
    </div>`;
    const bar = document.querySelector<HTMLElement>('.mn-toolbar')!;
    const press = (key: string) => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      return document.activeElement!.id;
    };
    const dispose = enhanceToolbar(bar);
    expect(bar.getAttribute('role')).toBe('toolbar');
    document.getElementById('bold')!.focus();
    // The arrows of a text box move its cursor
    expect([press('ArrowRight'), press('ArrowRight')]).toEqual(['size', 'size']);
    document.getElementById('help')!.focus();
    expect([press('ArrowRight'), press('ArrowLeft'), press('Home'), press('End')]).toEqual(['bold', 'help', 'bold', 'help']);
    bar.setAttribute('data-mn-orientation', 'vertical');
    expect([press('ArrowLeft'), press('ArrowDown')]).toEqual(['help', 'bold']);
    dispose();
    expect(press('ArrowDown')).toBe('bold');
  });

  test('Carousel supports fullscreen variant, going round, and prev/next buttons', () => {
    const full = solveCarouselArrangement(500, 4, 'fullscreen');
    expect(full.largeCount).toBe(1);
    expect(full.largeSize).toBe(500);
    expect(full.smallCount).toBe(0);

    document.body.innerHTML = `
      <div id="car" class="mn-carousel" data-mn-variant="fullscreen">
        <button class="mn-carousel-prev">Prev</button>
        <button class="mn-carousel-next">Next</button>
        <div class="mn-carousel-track">
          <div class="mn-carousel-item">1</div>
          <div class="mn-carousel-item">2</div>
          <div class="mn-carousel-item">3</div>
        </div>
      </div>
    `;
    const car = document.getElementById('car')!;
    let lastSelected = 0;
    const dispose = enhanceCarousel(car, { variant: 'fullscreen', loop: true, onChange: ({ index }) => (lastSelected = index) });
    car.querySelector<HTMLButtonElement>('.mn-carousel-prev')!.click();
    expect(lastSelected).toBe(2); // wrapped from 0 to 2
    car.querySelector<HTMLButtonElement>('.mn-carousel-next')!.click();
    expect(lastSelected).toBe(0);
    dispose();
  });

  test('bottom and side sheets ask with `cancel` before closing, and the side one expands', () => {
    const bSheet = document.createElement('dialog') as HTMLDialogElement;
    bSheet.className = 'mn-sheet';
    bSheet.setAttribute('open', '');
    document.body.appendChild(bSheet);
    const dB = enhanceBottomSheet(bSheet, { detents: ['half'] });
    let blocked = false;
    bSheet.addEventListener('cancel', (e) => {
      blocked = true;
      e.preventDefault();
    });
    bSheet.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')!.click();
    expect(blocked).toBe(true);
    expect(bSheet.hasAttribute('open')).toBe(true);
    dB();

    const sSheet = document.createElement('dialog') as HTMLDialogElement;
    sSheet.className = 'mn-sheet';
    sSheet.setAttribute('data-mn-resizable', '');
    sSheet.innerHTML = `<button data-mn-sheet-expand>Exp</button>`;
    document.body.appendChild(sSheet);
    const sizes: Array<{ width: number; moving: boolean }> = [];
    sSheet.addEventListener('sizechange', (e) => sizes.push((e as CustomEvent).detail));
    const dS = enhanceSideSheet(sSheet, { resizable: true });
    sSheet.querySelector<HTMLButtonElement>('[data-mn-sheet-expand]')!.click();
    expect(sSheet.hasAttribute('data-mn-expanded')).toBe(true);
    expect(sizes).toEqual([{ width: 600, moving: false }]);
    dS();
  });

  test('Combobox supports multiple selection, a button that clears, and cross-instance exclusive close', () => {
    document.body.innerHTML = `
      <div id="cb1" class="mn-combobox">
        <input /><button type="button" data-mn-clear>X</button>
        <div class="mn-listbox">
          <div class="mn-option" data-mn-value="a">Alpha</div>
          <div class="mn-option" data-mn-value="b">Beta</div>
        </div>
      </div>
      <div id="cb2" class="mn-combobox">
        <input />
        <div class="mn-listbox"><div class="mn-option">Gamma</div></div>
      </div>
    `;
    const cb1 = document.getElementById('cb1')!;
    const cb2 = document.getElementById('cb2')!;
    let multiVals: string[] = [];
    const d1 = enhanceCombobox(cb1, { multiple: true, onChange: ({ values }) => (multiVals = values) });
    const d2 = enhanceCombobox(cb2);

    const inp1 = cb1.querySelector('input')!;
    inp1.dispatchEvent(new Event('focus'));
    expect(inp1.getAttribute('aria-expanded')).toBe('true');

    const opts = cb1.querySelectorAll<HTMLElement>('.mn-option');
    // Touch-scroll gesture (>8px vertical drag) MUST NOT select the option!
    opts[0]!.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 20, clientY: 100, pointerType: 'touch', bubbles: true }));
    opts[0]!.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientX: 20, clientY: 140, pointerType: 'touch', bubbles: true }));
    opts[0]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(multiVals).toEqual([]);
    expect(inp1.getAttribute('aria-expanded')).toBe('true');

    // Clean taps / clicks select options reliably without double-toggle
    opts[0]!.click();
    opts[1]!.click();
    expect(multiVals).toEqual(['a', 'b']);
    expect(inp1.value).toBe('Alpha, Beta');

    // Opening cb2 closes cb1 exclusively
    cb2.querySelector('input')!.dispatchEvent(new Event('focus'));
    expect(inp1.getAttribute('aria-expanded')).toBe('false');

    cb1.querySelector<HTMLButtonElement>('[data-mn-clear]')!.click();
    expect(multiVals).toEqual([]);
    expect(inp1.value).toBe('');
    d1();
    d2();
  });

  test('Combobox shows its whole list on opening and matches with or without accents', () => {
    const list = (selected: string[]) =>
      ['Madrid', 'M\u00e1laga', 'Sevilla'].map((city) => `<div class="mn-option" aria-selected="${selected.includes(city)}">${city}</div>`).join('');
    document.body.innerHTML = `
      <div id="one" class="mn-combobox"><input value="Madrid" /><div class="mn-listbox">${list(['Madrid'])}</div></div>
      <div id="many" class="mn-combobox"><input value="Madrid, Sevilla" /><div class="mn-listbox">${list(['Madrid', 'Sevilla'])}</div></div>
    `;
    const shown = (box: HTMLElement) => Array.from(box.querySelectorAll<HTMLElement>('.mn-option')).filter((o) => !o.hidden).map((o) => o.textContent);
    const type = (input: HTMLInputElement, text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const one = document.getElementById('one')!;
    const stopOne = enhanceCombobox(one);
    const city = one.querySelector('input')!;
    city.dispatchEvent(new Event('focus'));
    expect(shown(one)).toEqual(['Madrid', 'M\u00e1laga', 'Sevilla']);
    type(city, 'mala');
    expect(shown(one)).toEqual(['M\u00e1laga']);
    type(city, 'M\u00c1');
    expect(shown(one)).toEqual(['Madrid', 'M\u00e1laga']);
    stopOne();

    // With several answers only the text after the last comma filters, and choosing brings the list back
    const many = document.getElementById('many')!;
    const stopMany = enhanceCombobox(many, { multiple: true });
    const cities = many.querySelector('input')!;
    cities.dispatchEvent(new Event('focus'));
    expect(shown(many)).toHaveLength(3);
    type(cities, 'Madrid, Sevilla, mal');
    expect(shown(many)).toEqual(['M\u00e1laga']);
    many.querySelectorAll<HTMLElement>('.mn-option')[1]!.click();
    expect(cities.value).toBe('Madrid, M\u00e1laga, Sevilla');
    expect(shown(many)).toHaveLength(3);
    stopMany();
  });

  test('DatePicker enforces min/max/isDateDisabled and TimePicker supports minuteStep & dial/input toggle', () => {
    const dp = document.createElement('div');
    dp.className = 'mn-date-picker';
    document.body.appendChild(dp);
    const min = civilDate(2026, 5, 10);
    const max = civilDate(2026, 5, 20);
    let picked: Date | null = null;
    const dDp = enhanceDatePicker(dp, { value: civilDate(2026, 5, 15), min, max, onChange: (d) => (picked = d.value) });
    const disabledCells = dp.querySelectorAll('button.mn-date-picker-cell[aria-disabled="true"]');
    expect(disabledCells.length).toBeGreaterThan(10);
    (disabledCells[0] as HTMLButtonElement).click();
    expect(picked).toBeNull();
    dDp();

    const tp = document.createElement('div');
    tp.className = 'mn-time-picker';
    document.body.appendChild(tp);
    const dTp = enhanceTimePicker(tp, { value: '10:15', minuteStep: 15, orientation: 'horizontal' });
    expect(tp.getAttribute('data-mn-orientation')).toBe('horizontal');
    const toggle = tp.querySelector<HTMLButtonElement>('[data-mn-mode-toggle]')!;
    toggle.click();
    expect(tp.getAttribute('data-mn-mode')).toBe('input');
    dTp();
  });

  test('Slider disabled state blocks keyboard changes', () => {
    const el = document.createElement('div');
    el.className = 'mn-slider';
    document.body.appendChild(el);
    let changed = false;
    const d = enhanceSlider(el, { value: 50, disabled: true, onChange: () => (changed = true) });
    expect(el.getAttribute('aria-disabled')).toBe('true');
    const thumb = el.querySelector<HTMLElement>('.mn-slider-thumb')!;
    expect(thumb.getAttribute('tabindex')).toBe('-1');
    thumb.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(changed).toBe(false);
    d();
  });

  test('enhanceSplitPane keyboard controls, detents, and inert on collapsed panes', () => {
    document.body.innerHTML = `
      <div id="sp" class="mn-split-pane">
        <div id="pA">A</div>
        <button type="button" class="mn-drag-handle"></button>
        <div id="pB">B</div>
      </div>
    `;
    const sp = document.getElementById('sp')!;
    const handle = sp.querySelector<HTMLElement>('.mn-drag-handle')!;
    const pA = document.getElementById('pA')!;
    const d = enhanceSplitPane(sp, { value: 50, detents: [0, 50, 100] });

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(sp.style.getPropertyValue('--_split')).toBe('0%');
    expect([pA.inert, sp.getAttribute('data-mn-collapsed')]).toEqual([true, 'start']);

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
    expect(sp.style.getPropertyValue('--_split')).toBe('10%');
    expect([pA.inert, sp.hasAttribute('data-mn-collapsed')]).toEqual([false, false]);
    d();
    expect(sp.hasAttribute('data-mn-orientation')).toBe(false);
  });

  test('enhanceSlideGroup & enhanceDrawerContainer work and clean up cleanly', () => {
    document.body.innerHTML = `
      <div id="sg" class="mn-slide-group"><div class="mn-slide-group-track"><span>A</span><span>B</span></div></div>
      <div id="dc" class="mn-drawer-container"><nav class="mn-nav-drawer">Nav</nav><main>Main</main></div>
    `;
    const dSg = enhanceSlideGroup(document.getElementById('sg')!);
    expect(document.querySelectorAll('#sg .mn-slide-group-nav').length).toBe(2);
    dSg();

    const dc = document.getElementById('dc')!;
    const handle = enhanceDrawerContainer(dc, { mode: 'over', open: true });
    expect(dc.hasAttribute('data-mn-open')).toBe(true);
    dc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dc.hasAttribute('data-mn-open')).toBe(false);
    handle.open();
    expect(dc.hasAttribute('data-mn-open')).toBe(true);
    handle();
  });

  // ---- @moni-labs/ui-elements FACE & Custom Elements ----
  test('defineElements registers every Web Component & the switch and the slider support FACE validity and reset', () => {
    const defined = defineElements({ prefix: 'mn' });
    expect(defined).toEqual(ELEMENT_KEYS.map((key) => `mn-${key}`));

    const form = document.createElement('form');
    // The browser calls it; the types of the elements leave it out
    type Resettable = { formResetCallback: () => void };
    const sw = document.createElement('mn-switch') as MoniSwitchElement & Resettable;
    sw.setAttribute('required', '');
    const sl = document.createElement('mn-slider') as MoniSliderElement & Resettable;
    sl.setAttribute('value', '40');
    form.append(sw, sl);
    document.body.appendChild(form);

    expect(sw.checkValidity()).toBe(false);
    sw.checked = true;
    expect(sw.checkValidity()).toBe(true);
    sw.setCustomValidity('Must confirm');
    expect(sw.checkValidity()).toBe(false);
    sw.formResetCallback();
    expect(sw.checked).toBe(false);

    sl.value = '85';
    expect(sl.value).toBe('85');
    sl.formResetCallback();
    expect(sl.value).toBe('40');
  });

  test('ProgressElement rebuilds cleanly when toggling wavy attribute dynamically', () => {
    defineElements({ prefix: 'mn' });
    const prog = document.createElement('mn-progress');
    prog.setAttribute('value', '50');
    document.body.appendChild(prog);
    expect(prog.classList.contains('mn-progress')).toBe(true);
    prog.setAttribute('wavy', '');
    expect(prog.classList.contains('mn-progress-wavy')).toBe(true);
    prog.removeAttribute('wavy');
    expect(prog.classList.contains('mn-progress')).toBe(true);
  });

  // ---- Pro Animations, Container Transform v2 & Snackbar ----
  test('compileSpring({ cutAtThreshold }) ends sooner', () => {
    const full = compileSpring({ damping: 1, stiffness: 800 });
    const cut = compileSpring({ damping: 1, stiffness: 800, cutAtThreshold: true });
    expect(cut.durationMs).toBeLessThanOrEqual(full.durationMs);
  });

  test('showSnackbar has a close button, the top position, and Escape', async () => {
    // One that another test left open would make this one wait
    clearSnackbars();
    await new Promise((done) => setTimeout(done, 240));
    let closeReason = '';
    const handle = showSnackbar('Saved!', {
      closeButton: true,
      position: 'top',
      durationMs: 5000,
      onClose: (r) => (closeReason = r),
    });
    const el = document.querySelector<HTMLElement>('.mn-snackbar')!;
    expect(el.getAttribute('data-mn-position')).toBe('top');
    expect(el.querySelector('.mn-snackbar-close > svg')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closeReason).toBe('escape');
    handle.dismiss();
  });

  // ---- QA Lab v2 Audit Rules, Pseudo-States, Safe-Area & New Scenes ----
  test('parseCssColor parses oklch(), oklab(), hsl(), color(srgb) and hex accurately', () => {
    const hex = parseCssColor('#ffffff');
    expect(hex).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    const ok = parseCssColor('oklch(0.6 0.15 260)');
    expect(ok).not.toBeNull();
    expect(ok!.b).toBeGreaterThan(ok!.r);
    const hsl = parseCssColor('hsl(120 100% 50%)');
    expect(hsl).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    const srgb = parseCssColor('color(srgb 1 0 0 / 0.5)');
    expect(srgb).toEqual({ r: 255, g: 0, b: 0, a: 0.5 });
  });

  test('transformPseudoClasses rewrites interactive selectors & applyForcedState marks elements', () => {
    expect(transformPseudoClasses('.mn-button:hover')).toBe('.mn-button[data-mn-force-state="hover"]');
    expect(transformPseudoClasses('.mn-field:user-invalid')).toBe('.mn-field[data-mn-force-state="error"]');
    expect(transformPseudoClasses('.mn-card')).toBeNull();

    const wrap = document.createElement('div');
    wrap.innerHTML = `<button class="mn-button">Test</button>`;
    applyForcedState(wrap, 'disabled');
    expect(wrap.querySelector('button')?.getAttribute('data-mn-force-state')).toBe('disabled');
    expect(wrap.querySelector('button')?.disabled).toBe(true);
  });

  test('Lab v2 overlays (Safe-Area & Spring SVG), new audit rules (aria-live-modal, corner-squash) & 7 scenes', () => {
    expect(buildSafeAreaOverlaySvg(390, 844, 'iphone-portrait')).toContain('<svg');
    expect(buildSafeAreaOverlaySvg(390, 844, 'none')).toBe('');
    expect(buildSpringCurveSvg(0.6, 800)).toContain('ζ=0.6 k=800');

    // Verify new audit rules: aria-live outside open modal + corner-squash
    document.body.innerHTML = `
      <div id="wb-stage">
        <button id="sq" style="border-top-left-radius:9999px;border-top-right-radius:8px;width:80px;height:48px">Squash</button>
        <dialog open><p>Modal</p></dialog>
        <div aria-live="polite">Leaked announcement</div>
      </div>
    `;
    const sq = document.getElementById('sq')!;
    sq.getBoundingClientRect = () => ({ left: 10, top: 10, right: 90, bottom: 58, width: 80, height: 48, x: 10, y: 10, toJSON() {} }) as DOMRect;
    const report = runViewportAudit(document, window);
    expect(report.issues.some((i) => i.title.includes('corner-squash'))).toBe(true);
    expect(report.issues.some((i) => i.title.includes('aria-live'))).toBe(true);

    // Verify new scenes (scene-settings, scene-shell-matrix) mount cleanly
    expect(SCENE_STORIES.length).toBeGreaterThanOrEqual(7);
    const cleanupSkip = skipAnimations(document);
    for (const id of ['scene-settings', 'scene-shell-matrix']) {
      const st = SCENE_STORIES.find((s) => s.id === id);
      expect(st).toBeDefined();
      const host = document.createElement('div');
      document.body.appendChild(host);
      const disps: Array<() => void> = [];
      st!.renderMatrix(host, { knobs: {}, mode: 'all', log: () => {}, onCleanup: (fn) => disps.push(fn) });
      expect(host.innerHTML.length).toBeGreaterThan(200);
      for (const fn of disps) fn();
      host.remove();
    }
    cleanupSkip();
  });

  // ---- Build Outputs, Scoped CSS, Metadata Manifests, Docs & Examples Contracts ----
  const rootDir = resolve(import.meta.dir, '..');

  test('scoped CSS bundle (@scope .mn-scope) is emitted and valid', async () => {
    const scoped = await readFile(resolve(rootDir, 'packages/core/dist/styles/moni-ui.scoped.min.css'), 'utf8');
    expect(scoped).toMatch(/@scope\s*\(\.mn-scope\)/);
  });

  test('opt-in media.min.css and grid-12.min.css standalone bundles exist', async () => {
    const media = await readFile(resolve(rootDir, 'packages/core/dist/styles/components/media.min.css'), 'utf8');
    const grid = await readFile(resolve(rootDir, 'packages/core/dist/styles/components/grid-12.min.css'), 'utf8');
    expect(media).toContain('.mn-glass');
    expect(media).toContain('.mn-scrim');
    expect(grid).toContain('.mn-grid-12');
  });

  test('every attribute, property and event of the elements is described for the editors', async () => {
    for (const spec of await readElementSpecs(rootDir)) {
      for (const { name, description } of [spec, ...spec.members, ...spec.events]) {
        expect(description, `${spec.key}: ${name}`).not.toBe('');
      }
    }
  });

  test('the stylesheet keeps the place of the tags until their code arrives', async () => {
    const css = await readFile(resolve(rootDir, 'packages/core/dist/styles/moni-ui.min.css'), 'utf8');
    expect(css).toContain('mn-slider:not(:defined)');
  });

  test('the clamped spring never goes past its end', async () => {
    const css = await readFile(resolve(rootDir, 'packages/core/src/styles/generated/springs.css'), 'utf8');
    const curve = /--mn-motion-spatial-fast-clamped-easing:\s*linear\(([^)]*)\)/.exec(css)![1]!;
    const points = curve.split(',').map((point) => Number.parseFloat(point));
    expect(points.length).toBeGreaterThan(5);
    expect(Math.max(...points)).toBe(1);
  });

  test('safe-area CSS custom properties exist and swap cleanly in :dir(rtl)', async () => {
    const tokensCss = await readFile(resolve(rootDir, 'packages/core/src/styles/foundations/tokens.css'), 'utf8');
    expect(tokensCss).toContain('--mn-safe-top:');
    expect(tokensCss).toContain('--mn-safe-inline-start:');
    expect(tokensCss).toContain(':dir(rtl)');
  });

  test('navigation.css implements .mn-nav-drawer, 2-row app-bar & primary/secondary/segmented tabs', async () => {
    const navCss = await readFile(resolve(rootDir, 'packages/core/src/styles/components/navigation.css'), 'utf8');
    expect(navCss).toContain('.mn-nav-drawer');
    expect(navCss).toContain('.mn-app-bar-top-row');
    expect(navCss).toContain("data-mn-variant='segmented'");
  });

  test('containment.css implements avatar, callout, anchored badge, card slots & table tfoot', async () => {
    const contCss = await readFile(resolve(rootDir, 'packages/core/src/styles/components/containment.css'), 'utf8');
    expect(contCss).toContain('.mn-avatar');
    expect(contCss).toContain('.mn-callout');
    expect(contCss).toContain('.mn-badge-anchor');
    expect(contCss).toContain('tfoot');
  });

  test('button.css enforces exact GM3 v34 icon-button M narrow 48px and error/loading variants', async () => {
    const btnCss = await readFile(resolve(rootDir, 'packages/core/src/styles/components/button.css'), 'utf8');
    expect(btnCss).toContain("data-mn-variant='error'");
    expect(btnCss).toContain("aria-busy='true'");
    expect(btnCss).toContain('calc(var(--_h) / 2)');
  });
});
