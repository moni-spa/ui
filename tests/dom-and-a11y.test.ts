import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import {
  configureMoni,
  installPress,
  enhanceDrawerContainer,
  enhanceSideSheet,
  enhanceSlider,
  enhanceTabs,
  enhanceTooltip,
  validateField,
} from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineElements } from '../packages/elements/src/index.ts';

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
    HTMLSlotElement: win.HTMLSlotElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
  });
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('DOM Enhancers, Accessibility & Prefixed Zero-Lit Elements', () => {
  test('enhanceTabs manages ARIA tablist/tab/tabpanel + keyboard roving tabindex', () => {
    document.body.innerHTML = `
      <div class="mn-tabs">
        <button class="mn-tab" aria-selected="true" aria-controls="p1">One</button>
        <button class="mn-tab" aria-selected="false" aria-controls="p2">Two</button>
      </div>
      <div id="p1">Panel 1</div>
      <div id="p2" hidden>Panel 2</div>
    `;
    const tabsEl = document.querySelector<HTMLElement>('.mn-tabs')!;
    const dispose = enhanceTabs(tabsEl);

    const [t1, t2] = Array.from(document.querySelectorAll<HTMLElement>('.mn-tab'));
    const p1 = document.getElementById('p1')!;
    const p2 = document.getElementById('p2')!;

    expect(tabsEl.getAttribute('role')).toBe('tablist');
    expect(t1!.getAttribute('tabindex')).toBe('0');
    expect(t2!.getAttribute('tabindex')).toBe('-1');
    expect(p1.hidden).toBe(false);
    expect(p2.hidden).toBe(true);

    t1!.focus();
    tabsEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(t2!.getAttribute('aria-selected')).toBe('true');
    expect(t2!.getAttribute('tabindex')).toBe('0');
    expect(p1.hidden).toBe(true);
    expect(p2.hidden).toBe(false);

    dispose();
  });

  test('enhanceSlider syncs input value into --_pct CSS custom property and value bubble', () => {
    document.body.innerHTML = `
      <div class="mn-slider">
        <div class="mn-slider-bubble"></div>
        <input type="range" min="0" max="200" value="50" />
      </div>
    `;
    const slider = document.querySelector<HTMLElement>('.mn-slider')!;
    const input = slider.querySelector<HTMLInputElement>('input')!;
    const bubble = slider.querySelector<HTMLElement>('.mn-slider-bubble')!;
    const dispose = enhanceSlider(slider);

    expect(slider.style.getPropertyValue('--_pct')).toBe('25.00%');
    expect(bubble.textContent).toBe('50');

    input.value = '150';
    input.dispatchEvent(new Event('input'));
    expect(slider.style.getPropertyValue('--_pct')).toBe('75.00%');
    expect(bubble.textContent).toBe('150');

    dispose();
  });

  test('enhanceSlider syncs the inset icon between active, inactive and hidden states', () => {
    document.body.innerHTML = `
      <div class="mn-slider" data-mn-size="m">
        <div class="mn-slider-track"></div>
        <span class="mn-slider-icon" aria-hidden="true"></span>
        <input type="range" min="0" max="100" value="70" />
      </div>
    `;
    const slider = document.querySelector<HTMLElement>('.mn-slider')!;
    slider.style.setProperty('--_icon-size', '24px');
    slider.style.setProperty('--_icon-pad', '6px');
    const track = slider.querySelector<HTMLElement>('.mn-slider-track')!;
    const input = slider.querySelector<HTMLInputElement>('input')!;
    let trackWidth = 560;
    Object.defineProperty(track, 'offsetWidth', { get: () => trackWidth });

    const dispose = enhanceSlider(slider);
    expect(slider.getAttribute('data-mn-icon')).toBe('active');

    input.value = '5';
    input.dispatchEvent(new Event('input'));
    expect(slider.getAttribute('data-mn-icon')).toBe('inactive');

    trackWidth = 50;
    input.value = '50';
    input.dispatchEvent(new Event('input'));
    expect(slider.getAttribute('data-mn-icon')).toBe('hidden');

    dispose();
  });

  test('mn-slider renders and updates the inset icon from the icon attribute', () => {
    defineElements({ prefix: 'mn' });
    const sl = document.createElement('mn-slider');
    sl.setAttribute('size', 'l');
    sl.setAttribute('value', '70');
    sl.setAttribute('icon', 'volume-up');
    document.body.appendChild(sl);

    const icon = sl.querySelector<HTMLElement>('.mn-slider-icon');
    expect(icon).toBeTruthy();
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(icon?.querySelector('svg path')?.getAttribute('d')).toContain('M3 9v6h4l5 5V4L7 9H3');

    sl.setAttribute('icon', 'not-a-real-icon');
    expect(sl.querySelector('.mn-slider-icon')).toBeNull();

    sl.setAttribute('icon', 'star');
    expect(sl.querySelector('.mn-slider-icon svg path')?.getAttribute('d')).toContain('M12 17.27');
  });

  test('installPress uses 1 delegated listener and ignores soft-disabled buttons', () => {
    document.body.innerHTML = `
      <button id="ok" class="mn-button">OK</button>
      <button id="dis" class="mn-button" aria-disabled="true">Disabled</button>
    `;
    const ok = document.getElementById('ok')!;
    const dis = document.getElementById('dis')!;
    ok.getBoundingClientRect = () => ({ left: 100, top: 50, width: 200, height: 40 } as DOMRect);
    dis.getBoundingClientRect = () => ({ left: 100, top: 50, width: 200, height: 40 } as DOMRect);

    const dispose = installPress();
    ok.dispatchEvent(new PointerEvent('pointerdown', { clientX: 150, clientY: 70, bubbles: true }));
    expect(ok.style.getPropertyValue('--mn-rx')).toBe('25.0%');
    expect(ok.style.getPropertyValue('--mn-ry')).toBe('50.0%');

    dis.dispatchEvent(new PointerEvent('pointerdown', { clientX: 150, clientY: 70, bubbles: true }));
    expect(dis.style.getPropertyValue('--mn-rx')).toBe('');

    dispose();
  });

  test('installPress: what is off or busy does nothing, and its form is not sent', () => {
    document.body.innerHTML = `
      <form><button class="mn-button" id="send">Send</button></form>
      <a class="mn-chip" href="#x" id="chip">Songs</a>
      <section aria-busy="true"><button class="mn-button" id="inside">Inside</button></section>`;
    const heard: string[] = [];
    for (const type of ['click', 'submit']) {
      // The one of a page that was here before
      document.body.addEventListener(type, (e) => {
        if (type === 'submit') e.preventDefault();
        heard.push(`${type} ${(e.target as HTMLElement).id}`);
      }, true);
    }
    const press = (id: string) => {
      heard.length = 0;
      const went = document.getElementById(id)!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      return [went, ...heard];
    };
    const undo = installPress();
    const send = document.getElementById('send')!;
    expect(press('send')).toContain('click send');
    for (const state of ['aria-busy', 'aria-disabled']) {
      send.setAttribute(state, 'true');
      expect(press('send')).toEqual([false]);
      send.setAttribute(state, 'false');
      expect(press('send')).toContain('click send');
    }
    document.getElementById('chip')!.setAttribute('aria-disabled', 'true');
    expect(press('chip')).toEqual([false]);
    // A part of the page that is loading does not turn off what is inside
    expect(press('inside')).toContain('click inside');
    undo();
    expect(press('chip')).toContain('click chip');
  });

  test('installPress covers every pressable component, but not a control nested in one', () => {
    document.body.innerHTML = `
      <div id="chip" class="mn-chip" role="group"><span>Ana</span><button id="remove" class="mn-chip-remove">x</button></div>
      <button id="tab" class="mn-tab">Tab</button>
      <a id="nav" class="mn-nav-item" href="#n">Nav</a>
      <label id="row" class="mn-list-item"><span id="text">Row</span></label>
      <div id="static" class="mn-list-item">Static</div>
      <article id="card" class="mn-card" data-mn-interactive><button id="action" class="mn-button">Open</button></article>
      <article id="covered" class="mn-card"><button id="over" class="mn-card-action"></button></article>
      <article id="off" class="mn-card"><button id="over-off" class="mn-card-action" aria-disabled="true"></button></article>
      <a id="link" class="mn-card" href="#l">Link</a>
    `;
    for (const el of document.querySelectorAll<HTMLElement>('[id]')) {
      el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 }) as DOMRect;
    }
    const rippling = (id: string) => document.getElementById(id)!.hasAttribute('data-mn-rippling');
    const press = (id: string) =>
      document
        .getElementById(id)!
        .dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, clientX: 50, clientY: 20, bubbles: true }));
    const dispose = installPress();

    press('remove');
    expect(rippling('chip')).toBe(false);
    press('action');
    expect(rippling('card')).toBe(false);
    expect(rippling('action')).toBe(true);
    press('static');
    expect(rippling('static')).toBe(false);
    press('text');
    expect(rippling('row')).toBe(true);
    for (const id of ['chip', 'tab', 'nav', 'card', 'link']) {
      press(id);
      expect(rippling(id)).toBe(true);
    }
    // What covers a card presses all of it
    press('over');
    expect(['over', 'covered'].map(rippling)).toEqual([false, true]);
    press('over-off');
    expect(['over-off', 'off'].map(rippling)).toEqual([false, false]);
    dispose();
  });

  test('installPress marks inputs focused with a pointer, not with the keyboard', () => {
    document.body.innerHTML = `<input id="field" class="mn-field-input" />`;
    const field = document.getElementById('field') as HTMLInputElement;
    const dispose = installPress();

    field.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    field.focus();
    expect(field.hasAttribute('data-mn-pointer-focus')).toBe(true);
    field.blur();
    expect(field.hasAttribute('data-mn-pointer-focus')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    field.focus();
    expect(field.hasAttribute('data-mn-pointer-focus')).toBe(false);
    dispose();
  });

  test('defineElements supports custom tag prefixes without Lit or Shadow DOM bloat', () => {
    configureMoni({ prefix: 'acme' });
    const tags = defineElements({ prefix: 'acme' });
    expect(tags).toContain('acme-switch');
    expect(tags).toContain('acme-slider');
    expect(tags).toContain('acme-shape');
    expect(tags).toContain('acme-loading-indicator');
    expect(tags).toContain('acme-progress');
    expect(tags).toContain('acme-tabs');

    document.body.innerHTML = `<acme-shape shape="heart" spin></acme-shape>`;
    const shape = document.querySelector('acme-shape')!;
    expect(shape.classList.contains('acme-shape')).toBe(true);
    expect(shape.classList.contains('acme-shape-spin')).toBe(true);
    expect(shape.getAttribute('data-acme-shape')).toBe('heart');
    expect(shape.shadowRoot).toBeNull(); // Zero nested Shadow DOM overhead!
  });

  test('enhanceTooltip wires aria-describedby and role=tooltip cleanly', () => {
    document.body.innerHTML = `
      <button id="t-btn" data-mn-tooltip="t-tip">Help</button>
      <div id="t-tip" class="mn-tooltip">Info</div>
    `;
    const btn = document.getElementById('t-btn')!;
    const tip = document.getElementById('t-tip')!;
    const dispose = enhanceTooltip(btn);
    expect(btn.getAttribute('aria-describedby')).toBe('t-tip');
    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.getAttribute('popover')).toBe('manual');
    dispose();
  });

  test('enhanceSideSheet adds a handle that the arrows move', () => {
    document.body.innerHTML = '<dialog id="s-sheet" class="mn-sheet" data-mn-edge="end" data-mn-resizable></dialog>';
    const sheet = document.getElementById('s-sheet') as HTMLDialogElement;
    const disposeSheet = enhanceSideSheet(sheet, { resizable: true, minWidth: 260, maxWidth: 600 });
    const handle = sheet.querySelector<HTMLButtonElement>('.mn-sheet-side-handle');
    expect(handle).not.toBeNull();
    handle!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(sheet.style.inlineSize).toBe('384px');
    disposeSheet();
  });

  test('Text Field CSS uses M3 Expressive 2025/2026 16px corners & interior floating label on Outlined & Filled', async () => {
    const css = await readFile(
      resolve(import.meta.dir, '../packages/core/src/styles/components/field.css'),
      'utf8',
    );
    // Outlined uses 16px (--mn-shape-lg) corners, surface-container-lowest fill, and ::before border ring
    expect(css).toContain('--_radius: var(--mn-field-radius, var(--mn-shape-lg));');
    expect(css).toContain(".mn-field:not([data-mn-variant='filled']) .mn-field-box::before");
    // Leading icon offset uses :where() so custom overrides remain clean
    expect(css).toContain('.mn-field:where(:has(.mn-field-box > :first-child:not(.mn-field-input, .mn-field-label)))');
    // Both outlined and filled share the interior floating label: 8px from the top, less when the density shrinks the field
    expect(css).toContain('--_fp: calc((var(--_fh) - 40px) / 2);');
    expect(css).toContain('--_ft: var(--_fp);');
    expect(css).toContain(".mn-field[data-mn-variant='filled'] .mn-field-box");
  });

  test('CSS private custom properties are initialized locally to prevent ancestor inheritance leaks', async () => {
    const readCss = (rel: string) => readFile(resolve(import.meta.dir, rel), 'utf8');
    const [shapes, layout, containment, pickers, nav] = await Promise.all([
      readCss('../packages/core/src/styles/generated/shapes.css'),
      readCss('../packages/core/src/styles/foundations/layout.css'),
      readCss('../packages/core/src/styles/components/containment.css'),
      readCss('../packages/core/src/styles/components/pickers.css'),
      readCss('../packages/core/src/styles/components/navigation.css'),
    ]);

    // .mn-shape must declare its own --_bg / --_fg / --_size so ancestor .mn-card cannot make shapes invisible
    expect(shapes).toMatch(/\.mn-shape\s*\{[^}]*--_size:\s*var\(--mn-shape-size, 3rem\);[^}]*--_bg:\s*var\(--mn-color-primary-container\);[^}]*--_fg:\s*var\(--mn-color-on-primary-container\);/s);

    // The page changes the gap of a row, a stack or a grid with `gap`, and one inside another does not take it
    expect(layout).toMatch(/\.mn-row\s*\{[^}]*[^-]gap:\s*var\(--mn-space-3\);/s);
    expect(layout).toMatch(/\.mn-stack\s*\{[^}]*[^-]gap:\s*var\(--mn-space-3\);/s);
    expect(layout).toMatch(/\.mn-grid\s*\{[^}]*[^-]gap:\s*var\(--mn-space-4\);[^}]*var\(--mn-grid-min, 240px\)/s);

    // A list inside another one does not take its background
    expect(containment).toMatch(/\.mn-list-item\s*\{[^}]*--_lbg:\s*var\(--_tile, transparent\);/s);

    // Calendar header .mn-row override lives in mn.utilities so it beats .mn-row
    expect(pickers).toMatch(/@layer mn\.utilities\s*\{\s*\.mn-date-picker-header > \.mn-row/s);

    // Navigation drawer horizontal items supported in navigation.css
    expect(nav).toContain('.mn-nav-drawer');
  });

  test('validateField preserves child error/helper spans and links aria-describedby', () => {
    document.body.innerHTML = `
      <div class="mn-field" id="vf">
        <div class="mn-field-box"><input required value="" /></div>
        <div class="mn-field-supporting">
          <span data-mn-helper-msg>Ayuda inicial</span>
          <span data-mn-error-msg>Campo obligatorio</span>
        </div>
      </div>
    `;
    const field = document.getElementById('vf')!;
    const input = field.querySelector<HTMLInputElement>('input')!;
    const res = validateField(field);

    expect(res.valid).toBe(false);
    expect(field.hasAttribute('data-mn-error')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const sup = field.querySelector<HTMLElement>('.mn-field-supporting')!;
    expect(sup.id).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toContain(sup.id);
    // Child helper & error spans are both preserved intact (never overwritten with textContent!)
    expect(sup.querySelector('[data-mn-helper-msg]')?.textContent).toBe('Ayuda inicial');
    expect(sup.querySelector('[data-mn-error-msg]')?.textContent).toBe('Campo obligatorio');

    input.value = 'ok';
    const res2 = validateField(field);
    expect(res2.valid).toBe(true);
    expect(field.hasAttribute('data-mn-error')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  test('<mn-switch> emits a single change event (no double emission from inner checkbox)', () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `<mn-switch id="sw">Notificaciones</mn-switch>`;
    const sw = document.getElementById('sw')!;
    const input = sw.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    let count = 0;
    sw.addEventListener('change', () => { count++; });
    input.checked = true;
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(count).toBe(1);
    expect(sw.hasAttribute('checked')).toBe(true);
  });

  test('<mn-switch> names its control after its aria-label or, by reference, its own text', () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `<mn-switch id="sw">Notificaciones</mn-switch>`;
    const sw = document.getElementById('sw')!;
    const input = sw.querySelector('input')!;
    expect(input.getAttribute('aria-labelledby')).toBe('sw');
    expect(input.hasAttribute('aria-label')).toBe(false);

    sw.setAttribute('aria-label', 'Avisos');
    expect(input.getAttribute('aria-label')).toBe('Avisos');
    expect(input.hasAttribute('aria-labelledby')).toBe(false);
  });

  test('<mn-slider> follows its label and aria-label after it is mounted', () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `<mn-slider id="sl" label="Brillo"></mn-slider><mn-slider id="plain"></mn-slider>`;
    const slider = document.getElementById('sl')!;
    const input = slider.querySelector('input')!;
    expect(input.getAttribute('aria-label')).toBe('Brillo');
    slider.setAttribute('label', 'Volumen');
    expect(input.getAttribute('aria-label')).toBe('Volumen');
    slider.setAttribute('aria-label', 'Volumen de la llamada');
    expect(input.getAttribute('aria-label')).toBe('Volumen de la llamada');
    expect(document.querySelector('#plain input')!.getAttribute('aria-label')).toBe('Slider');
  });

  test('a name written on the control inside <mn-switch> is left alone', () => {
    defineElements({ prefix: 'mn' });
    const sw = document.createElement('mn-switch');
    sw.innerHTML = '<input type="checkbox" role="switch" aria-label="Escrito a mano">';
    document.body.append(sw);
    const input = sw.querySelector('input')!;
    expect(input.getAttribute('aria-label')).toBe('Escrito a mano');
    expect(input.hasAttribute('aria-labelledby')).toBe(false);
    sw.setAttribute('checked', '');
    expect(input.getAttribute('aria-label')).toBe('Escrito a mano');
  });

  test('elements defined before the page is parsed are set up again once their content is there', () => {
    defineElements({ prefix: 'mn' });
    let state = 'loading';
    Object.defineProperty(document, 'readyState', { configurable: true, get: () => state });
    const tabs = document.createElement('mn-tabs');
    document.body.append(tabs);
    // The parser adds the children after the opening tag connected the element
    tabs.innerHTML = '<button class="mn-tab" aria-selected="true">Uno</button><button class="mn-tab">Dos</button>';
    expect(tabs.querySelector('[role="tab"]')).toBeNull();
    state = 'interactive';
    document.dispatchEvent(new Event('DOMContentLoaded'));
    expect(tabs.querySelectorAll('[role="tab"]')).toHaveLength(2);
  });

  test('<mn-switch> toggles from a <label> around it, but not from a link inside it', () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `
      <label>Wi-Fi <mn-switch id="wrapped"></mn-switch></label>
      <mn-switch id="link">Red <a href="#x">ayuda</a></mn-switch>
    `;
    // The browser turns a click on the text of the <label> into a click on the switch itself
    const wrapped = document.getElementById('wrapped')!;
    wrapped.dispatchEvent(new MouseEvent('click', { cancelable: true }));
    expect(wrapped.hasAttribute('checked')).toBe(true);

    const withLink = document.getElementById('link')!;
    withLink.querySelector('a')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(withLink.hasAttribute('checked')).toBe(false);
  });

  test('<mn-switch icons> reflects the icon mode as data-mn-icons', () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `<mn-switch id="sw" icons="selected">Wi-Fi</mn-switch>`;
    const sw = document.getElementById('sw')!;
    expect(sw.getAttribute('data-mn-icons')).toBe('selected');
    sw.setAttribute('icons', '');
    expect(sw.getAttribute('data-mn-icons')).toBe('both');
    sw.removeAttribute('icons');
    expect(sw.hasAttribute('data-mn-icons')).toBe(false);
  });

  test('installPress is reference-counted and cancels touch ripple when finger scrolls', () => {
    document.body.innerHTML = `<button id="r-btn" class="mn-button">Tap</button>`;
    const btn = document.getElementById('r-btn')!;
    btn.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 40 } as DOMRect);

    const d1 = installPress();
    const d2 = installPress();
    d1(); // still 1 active consumer -> listener remains active!

    // Touch gesture that moves > 8px before 65ms timer cancels ripple activation
    btn.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 20, clientY: 20, bubbles: true }));
    document.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch', clientX: 20, clientY: 45, bubbles: true }));
    expect(btn.hasAttribute('data-mn-rippling')).toBe(false);

    // Mouse pointer triggers ripple immediately while ref count > 0
    btn.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, clientX: 50, clientY: 20, bubbles: true }));
    expect(btn.style.getPropertyValue('--mn-rx')).toBe('50.0%');
    expect(btn.hasAttribute('data-mn-rippling')).toBe(true);

    d2(); // ref count drops to 0 -> listener removed
    btn.style.removeProperty('--mn-rx');
    btn.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, clientX: 10, clientY: 10, bubbles: true }));
    expect(btn.style.getPropertyValue('--mn-rx')).toBe('');
  });

  test('enhanceDrawerContainer syncs data-mn-open on both container and drawer', () => {
    document.body.innerHTML = `
      <div class="mn-drawer-container" data-mn-mode="over">
        <aside class="mn-nav-drawer"><button>Item</button></aside>
        <main class="mn-drawer-content">Body</main>
      </div>
    `;
    const container = document.querySelector<HTMLElement>('.mn-drawer-container')!;
    const drawer = container.querySelector<HTMLElement>('.mn-nav-drawer')!;
    const ctrl = enhanceDrawerContainer(container);
    ctrl.open();
    expect(container.hasAttribute('data-mn-open')).toBe(true);
    expect(drawer.hasAttribute('data-mn-open')).toBe(true);
    ctrl.close();
    expect(container.hasAttribute('data-mn-open')).toBe(false);
    expect(drawer.hasAttribute('data-mn-open')).toBe(false);
    ctrl();
  });

  test('moni-ui.scoped.min.css hoists @property/@keyframes outside @scope and maps :root to :scope', async () => {
    const scoped = await readFile(
      resolve(import.meta.dir, '../packages/core/dist/styles/moni-ui.scoped.min.css'),
      'utf8',
    );
    const match = scoped.match(/@scope\s*\(\.mn-scope\)/);
    expect(match).not.toBeNull();
    const scopeIdx = match!.index!;
    expect(scopeIdx).toBeGreaterThan(0);
    // @property and @keyframes appear BEFORE @scope (valid CSS Cascade 6)
    expect(scoped.slice(0, scopeIdx)).toContain('@property');
    expect(scoped.slice(0, scopeIdx)).toContain('@keyframes');
    const insideScope = scoped.slice(scopeIdx);
    expect(insideScope).not.toContain('@property');
    expect(insideScope).not.toContain('@keyframes');
    expect(insideScope).toContain(':scope');
  });
});
