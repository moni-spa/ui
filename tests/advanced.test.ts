import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import {
  civilDate,
  clearSnackbars,
  configureMoni,
  confirmDialog,
  createIconElement,
  enhanceAll,
  enhanceButtonGroup,
  enhanceCarousel,
  enhanceCombobox,
  enhanceDatePicker,
  enhanceSeekbar,
  enhanceScrollField,
  enhanceSlider,
  enhanceSwipeReveal,
  enhanceTree,
  showSnackbar,
  getWindowSizeClass,
  positionAnchored,
  registerIcons,
} from '../packages/core/src/index.ts';
import { solveCarouselArrangement } from '../packages/core/src/advanced/carousel.ts';
import {
  circularWavyMotion,
  circularWavyPath,
  createCircularWavyGeometry,
} from '../packages/core/src/advanced/circular-wavy.ts';
import { addMonths } from '../packages/core/src/advanced/dates.ts';
import { rubberBandOffset } from '../packages/core/src/advanced/math.ts';
import { computeFabMenuStagger } from '../packages/core/src/advanced/stagger.ts';
import { shortestArcAngle } from '../packages/core/src/advanced/time-picker.ts';
import { cubicEasing, WavyAmplitude } from '../packages/core/src/advanced/wave.ts';
import { DEFAULT_PREFIX, getComponentDefaults } from '../packages/core/src/prefix.ts';
import { sliderMarks, sliderPosition } from '../packages/core/src/enhancers/slider-handles.ts';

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
    NodeFilter: win.NodeFilter,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    MutationObserver: win.MutationObserver,
    KeyboardEvent: win.KeyboardEvent,
    WheelEvent: win.WheelEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

afterEach(async () => {
  clearSnackbars();
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

describe('Iteration 2: Advanced M3 Expressive Math & Engines', () => {
  test('computeFabMenuStagger matches exact Compose M3 reference vectors for count=6', () => {
    expect(computeFabMenuStagger(6, true)).toEqual([114, 114, 81, 60, 43, 26]);
    expect(computeFabMenuStagger(6, false)).toEqual([0, 26, 43, 60, 81, 114]);
    expect(computeFabMenuStagger(1, true)).toEqual([0]);
    expect(computeFabMenuStagger(0, true)).toEqual([]);
  });

  test('Circular Wavy Progress geometry produces matched cubics & algebraic anti-folding bound', () => {
    const geo = createCircularWavyGeometry(9);
    expect(geo.waves).toBe(9);
    expect(geo.circle.length).toBe(geo.star.length);
    expect(geo.maxDeformation).toBeGreaterThan(1);

    const path = circularWavyPath(48, 4, 1.6, 9);
    expect(path.startsWith('M')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    expect(path).not.toContain('NaN');

    const motion = circularWavyMotion(1.5, 9);
    expect(motion.sweep).toBeGreaterThan(150);
    expect(motion.rotation).toBeGreaterThan(300);

    const amp = new WavyAmplitude({ flattenDuration: 0.2 });
    amp.setTarget(4, 0);
    expect(amp.value).toBe(4); // first call snaps
    amp.setTarget(0, 1);
    expect(amp.animating).toBe(true);
    amp.sample(1.1);
    expect(amp.value).toBeGreaterThan(0);
    expect(amp.value).toBeLessThan(4);
    amp.sample(1.25);
    expect(amp.value).toBe(0);
    expect(amp.animating).toBe(false);
    expect(cubicEasing(0.5, 0.2, 0, 0, 1)).toBeGreaterThan(0.7);
  });

  test('A slider keeps its handles and marks inside the track, and the ends of a range do not cross', () => {
    expect(sliderPosition(0)).toBe('calc(0.00% + 6.00px)');
    expect(sliderPosition(1)).toBe('calc(100.00% + -6.00px)');
    expect(sliderMarks(10).split(' ').length).toBe(22);

    const el = document.createElement('div');
    document.body.appendChild(el);
    const dispose = enhanceSlider(el, { mode: 'range', min: 0, max: 100, valueStart: 25, valueEnd: 75, ticks: true });
    const thumbs = el.querySelectorAll<HTMLElement>('[role="slider"]');
    expect(thumbs.length).toBe(2);
    expect(thumbs[0]!.getAttribute('aria-valuenow')).toBe('25');
    expect(thumbs[0]!.getAttribute('aria-valuemax')).toBe('75');
    expect(thumbs[1]!.getAttribute('aria-valuemin')).toBe('25');
    expect(thumbs[1]!.getAttribute('aria-valuenow')).toBe('75');
    dispose();
  });

  test('Pickers: shortest-arc angle, overflow-safe civil dates, Calendar 42-cell grid & Scroll Field', () => {
    expect(shortestArcAngle(350, 10)).toBe(370);
    expect(shortestArcAngle(10, 350)).toBe(-10);

    const jan31 = civilDate(2026, 0, 31);
    const feb = addMonths(jan31, 1);
    expect(feb.getFullYear()).toBe(2026);
    expect(feb.getMonth()).toBe(1);
    expect(feb.getDate()).toBe(28);

    const cal = document.createElement('div');
    document.body.appendChild(cal);
    const disposeCal = enhanceDatePicker(cal, { mode: 'single', value: civilDate(2026, 3, 15) });
    expect(cal.querySelectorAll('[role="gridcell"]').length).toBe(42);
    disposeCal();

    const sf = document.createElement('div');
    sf.setAttribute('aria-label', 'Min');
    document.body.appendChild(sf);
    const disposeSf = enhanceScrollField(sf, { items: ['00', '15', '30', '45'], index: 2 });
    expect(sf.getAttribute('role')).toBe('spinbutton');
    expect(sf.getAttribute('aria-valuetext')).toBe('30');
    expect(sf.querySelectorAll('.mn-scroll-field-row').length).toBe(5);
    // The wheel turns it, unless the page was already scrolling when the field came under the pointer
    const wheel = (at: Element) => {
      const event = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
      at.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(wheel(sf)).toBe(true);
    expect(wheel(document.body)).toBe(false);
    expect(wheel(sf)).toBe(false);
    disposeSf();
  });

  test('Carousel Compose Arrangement cost solver & Swipe Reveal WCAG keyboard fallback', () => {
    const arr = solveCarouselArrangement(720, 6, 'multi-browse', 280, 8);
    expect(arr.largeCount).toBeGreaterThanOrEqual(1);
    expect(arr.largeSize).toBeGreaterThan(arr.mediumSize);
    expect(arr.smallSize).toBeGreaterThanOrEqual(40);
    expect(rubberBandOffset(140, 80, 12)).toBeLessThan(92);

    document.body.innerHTML = `
      <div id="sr" class="mn-swipe-reveal">
        <div class="mn-swipe-actions" data-mn-side="trailing"><button class="mn-swipe-action">Del</button></div>
        <div class="mn-swipe-content">Row</div>
      </div>
    `;
    const sr = document.getElementById('sr')!;
    const content = sr.querySelector<HTMLElement>('.mn-swipe-content')!;
    const del = sr.querySelector<HTMLButtonElement>('.mn-swipe-action')!;
    const seen: string[] = [];
    for (const type of ['reveal', 'action', 'dismiss']) {
      sr.addEventListener(type, (e) => {
        const { side, action } = (e as CustomEvent<{ side: string | null; action?: string }>).detail;
        seen.push([type, String(side), action].filter((part) => part !== undefined).join(' '));
      });
    }
    const key = (el: Element, name: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    const dispose = enhanceSwipeReveal(sr);

    // Hidden, it is out of the way of Tab, but a screen reader still finds it
    expect(content.tabIndex).toBe(0);
    expect(del.tabIndex).toBe(-1);
    content.focus();
    key(content, 'ArrowLeft');
    expect(del.tabIndex).toBe(0);
    expect(document.activeElement === del).toBe(true);
    key(del, 'Escape');
    expect(del.tabIndex).toBe(-1);
    expect(document.activeElement === content).toBe(true);
    expect(seen).toEqual(['reveal trailing', 'reveal null']);

    // Pressed while it is hidden, as a screen reader does: canceling the event leaves the row as it is
    seen.length = 0;
    const stop = (e: Event) => e.preventDefault();
    sr.addEventListener('dismiss', stop);
    del.setAttribute('data-mn-destructive', '');
    del.click();
    expect(sr.hasAttribute('data-mn-dismissed')).toBe(false);
    sr.removeEventListener('dismiss', stop);
    del.click();
    expect(sr.hasAttribute('data-mn-dismissed')).toBe(true);
    expect(seen).toEqual(['action trailing Del', 'dismiss trailing', 'action trailing Del', 'dismiss trailing']);
    dispose.reset();
    expect(sr.hasAttribute('data-mn-dismissed')).toBe(false);
    dispose();
    expect(content.hasAttribute('tabindex')).toBe(false);
  });

  test('Combobox ARIA 1.2 Light-DOM filtering, Tree View, Native Validator, Icons & Window Size Classes', () => {
    document.body.innerHTML = `
      <div id="cb" class="mn-combobox">
        <input id="cb-in" />
        <div class="mn-listbox">
          <div class="mn-option">Astro</div>
          <div class="mn-option">React 19</div>
          <div class="mn-option">Svelte 5</div>
        </div>
      </div>
    `;
    const cb = document.getElementById('cb')!;
    const inp = document.getElementById('cb-in') as HTMLInputElement;
    const disposeCb = enhanceCombobox(cb);

    expect(inp.getAttribute('role')).toBe('combobox');
    inp.dispatchEvent(new Event('focus'));
    inp.value = 'sve';
    inp.dispatchEvent(new Event('input'));
    const visible = Array.from(cb.querySelectorAll<HTMLElement>('.mn-option')).filter((o) => !o.hidden);
    expect(visible.length).toBe(1);
    expect(visible[0]!.textContent).toBe('Svelte 5');
    const press = (key: string) => inp.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    press('ArrowDown');
    press('Enter');
    expect(inp.value).toBe('Svelte 5');
    // The arrows go first to what is chosen
    press('ArrowDown');
    expect(document.getElementById(inp.getAttribute('aria-activedescendant')!)!.textContent).toBe('Svelte 5');
    // Without choosing one, the text stays as it is
    inp.value = 'rea';
    inp.dispatchEvent(new Event('input'));
    press('Escape');
    expect(inp.value).toBe('rea');
    disposeCb();

    // With the first one ready, Enter is enough
    const disposeReady = enhanceCombobox(cb, { autoActivate: true });
    inp.dispatchEvent(new Event('focus'));
    expect(inp.hasAttribute('aria-activedescendant')).toBe(false);
    inp.value = 'ast';
    inp.dispatchEvent(new Event('input'));
    press('Enter');
    expect(inp.value).toBe('Astro');
    disposeReady();

    // Window Size Classes
    expect(getWindowSizeClass(400)).toBe('compact');
    expect(getWindowSizeClass(720)).toBe('medium');
    expect(getWindowSizeClass(1000)).toBe('expanded');
    expect(getWindowSizeClass(1400)).toBe('large');
    expect(getWindowSizeClass(1700)).toBe('extra-large');

    // Icon Registry XSS guard + a11y
    expect(() => registerIcons({ bad: 'M0 0"><script>alert(1)</script>' })).toThrow();
    const svg = createIconElement('star', { label: 'Favorito' });
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Favorito');
    const decorative = createIconElement('check');
    expect(decorative?.getAttribute('aria-hidden')).toBe('true');

    // Global Component Defaults
    configureMoni({ defaults: { button: { variant: 'tonal', size: 'm' } } });
    expect(getComponentDefaults('button').variant).toBe('tonal');

    // Tree View
    document.body.innerHTML = `<ul id="tr" class="mn-tree"><li class="mn-tree-item"><div class="mn-tree-row">Root</div><ul><li class="mn-tree-item"><div class="mn-tree-row">Leaf</div></li></ul></li></ul>`;
    const tr = document.getElementById('tr')!;
    const disposeTr = enhanceTree(tr);
    const rootItem = tr.querySelector('.mn-tree-item')!;
    expect(tr.getAttribute('role')).toBe('tree');
    expect(rootItem.getAttribute('aria-expanded')).toBe('false');
    disposeTr();
  });

  test('QA regressions: enhancer idempotency, RTL positionAnchored, snackbar stale dismiss, confirmDialog ARIA & seekbar reactivity', async () => {
    // 1. Idempotency: calling enhanceButtonGroup + enhanceAll never double-toggles multi-select or skips arrow keys
    document.body.innerHTML = `
      <div id="bg" class="mn-button-group" data-mn-variant="connected" data-mn-multiple>
        <button type="button" class="mn-button" aria-pressed="true">A</button>
        <button type="button" class="mn-button" aria-pressed="false">B</button>
        <button type="button" class="mn-button" aria-pressed="false">C</button>
      </div>
    `;
    const bg = document.getElementById('bg')!;
    const d1 = enhanceButtonGroup(bg);
    const dAll = enhanceAll(document.body);
    const btns = Array.from(bg.querySelectorAll<HTMLButtonElement>('.mn-button'));
    btns[1]!.click();
    expect(btns[1]!.getAttribute('aria-pressed')).toBe('true');
    btns[0]!.focus();
    bg.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(btns[1]!);
    dAll();
    d1();

    // 2. Stale snackbar dismiss cannot close a newer active snackbar
    const s1 = showSnackbar('Primero', { durationMs: 5000 });
    const s2 = showSnackbar('Segundo', { immediate: true, durationMs: 5000 });
    s1.dismiss();
    // The next one waits until the one before has left
    expect(document.querySelector('.mn-snackbar[data-mn-open]')).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 260));
    expect(Array.from(document.querySelectorAll('.mn-snackbar'), (el) => el.textContent)).toEqual(['Segundo']);
    s2.dismiss();

    // 3. confirmDialog sets aria-labelledby & aria-describedby
    const pending = confirmDialog({ title: 'Título QA', body: 'Detalle QA' });
    const dlg = document.querySelector<HTMLDialogElement>('dialog.mn-dialog')!;
    const lblId = dlg.getAttribute('aria-labelledby');
    const descId = dlg.getAttribute('aria-describedby');
    expect(lblId).toBeTruthy();
    expect(descId).toBeTruthy();
    expect(document.getElementById(lblId!)?.textContent).toBe('Título QA');
    expect(document.getElementById(descId!)?.textContent).toBe('Detalle QA');
    dlg.querySelector<HTMLButtonElement>('[data-mn-variant="filled"]')?.click();
    expect(await pending).toBe(true);

    // 4. positionAnchored flips start/end in RTL and applies matchAnchorWidth
    document.documentElement.setAttribute('dir', 'rtl');
    const anchor = document.createElement('button');
    anchor.style.direction = 'rtl';
    const floating = document.createElement('div');
    document.body.append(anchor, floating);
    anchor.getBoundingClientRect = () =>
      ({ left: 200, right: 320, top: 100, bottom: 140, width: 120, height: 40, x: 200, y: 100, toJSON() {} }) as DOMRect;
    floating.getBoundingClientRect = () =>
      ({ left: 0, right: 180, top: 0, bottom: 120, width: 180, height: 120, x: 0, y: 0, toJSON() {} }) as DOMRect;
    const disposePos = positionAnchored(anchor, floating, { placement: 'bottom-end', offset: 6, matchAnchorWidth: true });
    expect(floating.style.left).toBe('200px');
    expect(floating.style.minWidth).toBe('120px');
    disposePos();
    document.documentElement.removeAttribute('dir');

    // 5. hero-centered arrangement uses 1 centered large hero + 2 flanking small slots
    const heroCentered = solveCarouselArrangement(670, 5, 'hero-centered', 280, 8);
    expect(heroCentered.largeCount).toBe(1);
    expect(heroCentered.smallCount).toBe(2);
    expect(Math.round(heroCentered.largeSize + 2 * heroCentered.smallSize + 16)).toBe(670);

    // 6. Carousel under reduced-motion still lays out visible item widths (>0px)
    const origMatchMedia = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia;
    const car = document.createElement('div');
    car.className = 'mn-carousel';
    car.innerHTML = `<div class="mn-carousel-track"><div class="mn-carousel-item">1</div><div class="mn-carousel-item">2</div><div class="mn-carousel-item">3</div></div>`;
    document.body.appendChild(car);
    const disposeCar = enhanceCarousel(car, { variant: 'multi-browse' });
    const firstSlide = car.querySelector<HTMLElement>('.mn-carousel-item')!;
    expect(parseFloat(firstSlide.style.width)).toBeGreaterThan(100);
    disposeCar();
    window.matchMedia = origMatchMedia;

    // 7. Seekbar reacts to dynamic data-mn-value changes and binds <audio> events
    const sb = document.createElement('div');
    sb.className = 'mn-seekbar';
    sb.setAttribute('data-mn-value', '20');
    sb.setAttribute('data-mn-max', '100');
    document.body.appendChild(sb);
    const fakeMedia = document.createElement('div') as unknown as HTMLMediaElement;
    Object.assign(fakeMedia, { duration: 100, currentTime: 25, paused: false, ended: false, seeking: false, buffered: { length: 0 } });
    const disposeSb = enhanceSeekbar(sb, { media: fakeMedia });
    await new Promise((r) => setTimeout(r, 15));
    expect(sb.getAttribute('aria-valuenow')).toBe('25');
    (fakeMedia as unknown as { currentTime: number }).currentTime = 60;
    fakeMedia.dispatchEvent(new Event('timeupdate'));
    await new Promise((r) => setTimeout(r, 15));
    expect(sb.getAttribute('aria-valuenow')).toBe('60');
    disposeSb();
  });
});
