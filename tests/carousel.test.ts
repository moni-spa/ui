import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, enhanceCarousel, type CarouselVariant } from '../packages/core/src/index.ts';
import { solveCarouselArrangement } from '../packages/core/src/advanced/carousel.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineElements, type MoniCarouselElement } from '../packages/elements/src/index.ts';

let win: Window;
let rafQueue: Array<{ id: number; cb: FrameRequestCallback }> = [];
let rafSeq = 0;
let fakeNow = 1000;
let origPerfNow: () => number;

function flushFrames(count = 120, stepMs = 16) {
  for (let i = 0; i < count && rafQueue.length > 0; i++) {
    fakeNow += stepMs;
    const batch = rafQueue.splice(0, rafQueue.length);
    for (const item of batch) item.cb(fakeNow);
  }
}

function makeCarousel(itemCount = 7, variant: CarouselVariant = 'multi-browse', width = 640): HTMLElement {
  const car = document.createElement('div');
  car.className = 'mn-carousel';
  car.setAttribute('data-mn-variant', variant);
  Object.defineProperty(car, 'clientWidth', { configurable: true, value: width });
  car.innerHTML = `
    <button type="button" class="mn-carousel-prev">Prev</button>
    <button type="button" class="mn-carousel-next">Next</button>
    <div class="mn-carousel-track">
      ${Array.from({ length: itemCount }, (_, i) => `<div class="mn-carousel-item"><div class="mn-carousel-media"></div><div class="mn-carousel-caption">Slide ${i + 1}</div></div>`).join('')}
    </div>
  `;
  document.body.appendChild(car);
  return car;
}

function parseTx(track: HTMLElement): number {
  const m = /translate3d\(\s*(-?[\d.]+)px/.exec(track.style.transform);
  return m ? Number(m[1]) : 0;
}

function pointerEvt(type: string, clientX: number, clientY = 50, pointerId = 1): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX,
    clientY,
    pointerId,
    isPrimary: true,
    pointerType: 'mouse',
    button: 0,
  });
}

beforeEach(() => {
  win = new Window();
  rafQueue = [];
  rafSeq = 0;
  fakeNow = 1000;
  origPerfNow = performance.now.bind(performance);
  performance.now = () => fakeNow;
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLButtonElement: win.HTMLButtonElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    WheelEvent: win.WheelEvent,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => {
      const id = ++rafSeq;
      rafQueue.push({ id, cb });
      return id;
    },
    cancelAnimationFrame: (id: number) => {
      rafQueue = rafQueue.filter((r) => r.id !== id);
    },
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

afterEach(async () => {
  performance.now = origPerfNow;
  rafQueue = [];
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

describe('Expressive Carousel continuous physics & keyline morphing', () => {
  test('solveCarouselArrangement preserves contract and enforces medium hierarchy with preferMedium', () => {
    const std = solveCarouselArrangement(720, 6, 'multi-browse', 280, 8);
    expect(std.largeCount).toBeGreaterThanOrEqual(1);
    expect(std.largeSize).toBeGreaterThan(std.mediumSize);
    expect(std.smallSize).toBeGreaterThanOrEqual(40);

    for (const vw of [480, 560, 640, 720, 820, 960, 1080]) {
      const mb = solveCarouselArrangement(vw, 8, 'multi-browse', 280, 8, true);
      expect(mb.largeCount).toBeGreaterThanOrEqual(1);
      expect(mb.mediumCount).toBe(1);
      expect(mb.smallCount).toBe(1);
      expect(mb.largeSize).toBeGreaterThan(mb.mediumSize);
      expect(mb.mediumSize).toBeGreaterThan(mb.smallSize);
    }
  });

  test('Single continuous drag crosses multiple items with smooth fractional morphing', () => {
    const car = makeCarousel(8, 'multi-browse', 560);
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const items = Array.from(car.querySelectorAll<HTMLElement>('.mn-carousel-item'));
    const selected: number[] = [];

    const handle = enhanceCarousel(car, {
      variant: 'multi-browse',
      itemWidth: 280,
      onChange: ({ index }) => selected.push(index),
    });

    // At rest (vw=560, pref=280): 1 Large (~289), 1 Medium (~199), 1 Small (56)
    const w0Initial = parseFloat(items[0]!.style.width);
    const w1Initial = parseFloat(items[1]!.style.width);
    const w2Initial = parseFloat(items[2]!.style.width);
    expect(w0Initial).toBeGreaterThan(w1Initial);
    expect(w1Initial).toBeGreaterThan(w2Initial);

    // Drag leftward slowly across ~2.6 items (760px) in one continuous gesture
    car.dispatchEvent(pointerEvt('pointerdown', 800));
    fakeNow += 20;
    window.dispatchEvent(pointerEvt('pointermove', 720));
    expect(car.hasAttribute('data-mn-dragging')).toBe(true);

    // Mid-item morph check: item 0 shrunk between L and S, item 1 grew between M and L
    const w0Mid = parseFloat(items[0]!.style.width);
    const w1Mid = parseFloat(items[1]!.style.width);
    expect(w0Mid).toBeLessThan(w0Initial);
    expect(w0Mid).toBeGreaterThan(w2Initial);
    expect(w1Mid).toBeGreaterThan(w1Initial);
    expect(w1Mid).toBeLessThan(w0Initial);

    // Continue dragging well past 2 full items in the same gesture
    for (let x = 640; x >= 40; x -= 80) {
      fakeNow += 80;
      window.dispatchEvent(pointerEvt('pointermove', x));
    }
    // Pause >120ms so release velocity is zero (pure positional drag, no fling)
    fakeNow += 140;
    window.dispatchEvent(pointerEvt('pointerup', 40));
    expect(car.hasAttribute('data-mn-dragging')).toBe(false);

    flushFrames(120);
    expect(handle.getIndex()).toBeGreaterThanOrEqual(2);
    expect(selected.at(-1)).toBe(handle.getIndex());
    expect(parseTx(track)).toBeLessThan(0);
    handle();
  });

  test('High-velocity flick projects across multiple slides via decay and settles on an anchor', () => {
    const car = makeCarousel(8, 'multi-browse', 560);
    const selected: number[] = [];
    const handle = enhanceCarousel(car, {
      variant: 'multi-browse',
      itemWidth: 280,
      friction: 2.2,
      onChange: ({ index }) => selected.push(index),
    });

    // Quick 140px flick over ~32ms -> high negative vx (~ -4000 px/s)
    car.dispatchEvent(pointerEvt('pointerdown', 400));
    fakeNow += 16;
    window.dispatchEvent(pointerEvt('pointermove', 330));
    fakeNow += 16;
    window.dispatchEvent(pointerEvt('pointermove', 260));
    window.dispatchEvent(pointerEvt('pointerup', 260));

    // Animation should be queued in rAF
    expect(rafQueue.length).toBeGreaterThan(0);
    flushFrames(200);

    // Should advance multiple slides from a single short flick
    expect(handle.getIndex()).toBeGreaterThanOrEqual(2);
    expect(selected.at(-1)).toBe(handle.getIndex());
    expect(rafQueue.length).toBe(0);
    handle();
  });

  test('Edge rubber-band resists overscroll and springs back to boundary', () => {
    const car = makeCarousel(6, 'multi-browse', 560);
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const selected: number[] = [];
    const handle = enhanceCarousel(car, {
      variant: 'multi-browse',
      onChange: ({ index }) => selected.push(index),
    });

    // Drag right at index 0 (overscroll past start)
    car.dispatchEvent(pointerEvt('pointerdown', 100));
    fakeNow += 20;
    window.dispatchEvent(pointerEvt('pointermove', 360));
    const overTx = parseTx(track);
    expect(overTx).toBeGreaterThan(0);
    expect(overTx).toBeLessThan(120); // bounded rubber-band, much less than raw 260px drag

    fakeNow += 140;
    window.dispatchEvent(pointerEvt('pointerup', 360));
    flushFrames(120);

    expect(parseTx(track)).toBe(0);
    expect(handle.getIndex()).toBe(0);
    // onChange must NOT fire when returning to the same slide
    expect(selected).toEqual([]);
    handle();
  });

  test('Horizontal wheel scrolls carousel while vertical wheel does not hijack page scroll', async () => {
    const car = makeCarousel(6, 'hero', 600);
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const handle = enhanceCarousel(car, { variant: 'hero', itemWidth: 420 });

    // Pure vertical wheel should NOT be prevented
    const vertEvt = new WheelEvent('wheel', { deltaY: 120, deltaX: 0, cancelable: true, bubbles: true });
    car.dispatchEvent(vertEvt);
    expect(vertEvt.defaultPrevented).toBe(false);
    expect(parseTx(track)).toBe(0);

    // Horizontal wheel should be consumed and move the track
    const horizEvt = new WheelEvent('wheel', { deltaX: 360, deltaY: 0, cancelable: true, bubbles: true });
    car.dispatchEvent(horizEvt);
    expect(horizEvt.defaultPrevented).toBe(true);
    expect(parseTx(track)).toBeLessThan(0);

    // Wait for wheel settle debounce + flush spring
    await new Promise((r) => setTimeout(r, 170));
    flushFrames(120);
    expect(handle.getIndex()).toBeGreaterThanOrEqual(1);
    handle();
  });

  test('RTL flips drag direction, keyboard arrows, and track translation', () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const car = makeCarousel(6, 'multi-browse', 560);
    car.style.direction = 'rtl';
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const handle = enhanceCarousel(car, { variant: 'multi-browse', itemWidth: 280 });

    // In RTL, ArrowLeft advances to index 1
    const [first, second] = Array.from(car.querySelectorAll<HTMLElement>('.mn-carousel-item'));
    first!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(document.activeElement === second).toBe(true);
    flushFrames(120);
    expect(handle.getIndex()).toBe(1);
    expect(parseTx(track)).toBeGreaterThan(0);

    // Dragging RIGHT (+dx) in RTL advances further
    car.dispatchEvent(pointerEvt('pointerdown', 100));
    fakeNow += 50;
    window.dispatchEvent(pointerEvt('pointermove', 420));
    fakeNow += 140;
    window.dispatchEvent(pointerEvt('pointerup', 420));
    flushFrames(120);
    expect(handle.getIndex()).toBeGreaterThanOrEqual(2);

    handle();
    document.documentElement.removeAttribute('dir');
  });

  test('Reduced motion keeps drag functional with instant snap and no animation frames', () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = ((q: string) => ({
      matches: q.includes('reduce'),
      media: q,
      onchange: null,
      addListener() {},
      removeListener() {},
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    const car = makeCarousel(6, 'multi-browse', 560);
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const selected: number[] = [];
    const handle = enhanceCarousel(car, {
      variant: 'multi-browse',
      itemWidth: 280,
      autoplayMs: 1500,
      onChange: ({ index }) => selected.push(index),
    });

    // Drag across 2 items under reduced motion -> still tracks and snaps immediately!
    car.dispatchEvent(pointerEvt('pointerdown', 650));
    fakeNow += 20;
    window.dispatchEvent(pointerEvt('pointermove', 50));
    expect(parseTx(track)).toBeLessThan(0);
    window.dispatchEvent(pointerEvt('pointerup', 50));

    // No animation frames scheduled under reduced motion, yet slide updated immediately
    expect(rafQueue.length).toBe(0);
    expect(handle.getIndex()).toBeGreaterThanOrEqual(2);
    expect(selected.at(-1)).toBe(handle.getIndex());

    handle();
    window.matchMedia = origMatchMedia;
  });

  test('All 5 variants (multi-browse, hero, hero-centered, uncontained, fullscreen) work properly', () => {
    // hero-centered: index 1 centers large item between 2 flanking small items
    const hc = makeCarousel(5, 'hero-centered', 670);
    const hcItems = Array.from(hc.querySelectorAll<HTMLElement>('.mn-carousel-item'));
    const hcHandle = enhanceCarousel(hc, { variant: 'hero-centered', itemWidth: 280 });
    hcHandle.goTo(1, { instant: true });
    const w0 = parseFloat(hcItems[0]!.style.width);
    const w1 = parseFloat(hcItems[1]!.style.width);
    const w2 = parseFloat(hcItems[2]!.style.width);
    expect(w1).toBeGreaterThan(w0 * 4);
    expect(Math.abs(w0 - w2)).toBeLessThan(1);
    hcHandle();

    // uncontained: uniform item width & free inertial scroll
    const unc = makeCarousel(6, 'uncontained', 600);
    const uncItems = Array.from(unc.querySelectorAll<HTMLElement>('.mn-carousel-item'));
    const uncTrack = unc.querySelector<HTMLElement>('.mn-carousel-track')!;
    const uncHandle = enhanceCarousel(unc, { variant: 'uncontained', itemWidth: 240 });
    expect(parseFloat(uncItems[0]!.style.width)).toBe(240);
    expect(parseFloat(uncItems[1]!.style.width)).toBe(240);
    unc.dispatchEvent(pointerEvt('pointerdown', 400));
    fakeNow += 16;
    window.dispatchEvent(pointerEvt('pointermove', 250));
    fakeNow += 140;
    window.dispatchEvent(pointerEvt('pointerup', 250));
    expect(parseTx(uncTrack)).toBeLessThan(-100);
    uncHandle();

    // fullscreen: items fill full viewport width
    const fs = makeCarousel(4, 'fullscreen', 500);
    const fsItems = Array.from(fs.querySelectorAll<HTMLElement>('.mn-carousel-item'));
    const fsHandle = enhanceCarousel(fs, { variant: 'fullscreen' });
    expect(parseFloat(fsItems[0]!.style.width)).toBe(500);
    fsHandle.goTo(2, { instant: true });
    expect(fsHandle.getIndex()).toBe(2);
    fsHandle();
  });

  test('let go past the edge, it stays where the mouse had it, even if the browser has scrolled it since', () => {
    const car = makeCarousel(7, 'uncontained-multi-aspect');
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    Array.from(track.children).forEach((item, i) => Object.defineProperty(item, 'offsetLeft', { value: i * 200 }));
    Object.defineProperty(track, 'scrollWidth', { value: 1400 });
    Object.defineProperty(track, 'clientWidth', { value: 640 });
    const to: number[] = [];
    track.scrollTo = ((where: ScrollToOptions) => to.push(where.left!)) as typeof track.scrollTo;
    const handle = enhanceCarousel(car);
    track.scrollLeft = 400;
    car.dispatchEvent(pointerEvt('pointerdown', 300));
    window.dispatchEvent(pointerEvt('pointermove', 500));
    window.dispatchEvent(pointerEvt('pointermove', 700));
    fakeNow += 150;
    track.scrollLeft = 200;
    window.dispatchEvent(pointerEvt('pointerup', 700));
    expect(to).toEqual([0]);
    handle();
  });

  test('dispose() cleans up listeners, timers, attributes, and rAF loops', () => {
    const car = makeCarousel(6, 'multi-browse', 560);
    const selected: number[] = [];
    const handle = enhanceCarousel(car, {
      variant: 'multi-browse',
      onChange: ({ index }) => selected.push(index),
    });

    expect(car.hasAttribute('data-mn-enhanced')).toBe(true);
    handle.goTo(3);
    expect(rafQueue.length).toBeGreaterThan(0);

    // Dispose mid-animation
    handle();
    expect(rafQueue.length).toBe(0);
    expect(car.hasAttribute('data-mn-enhanced')).toBe(false);
    expect(car.hasAttribute('data-mn-dragging')).toBe(false);

    const beforeCount = selected.length;
    car.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    car.dispatchEvent(pointerEvt('pointerdown', 400));
    window.dispatchEvent(pointerEvt('pointermove', 100));
    window.dispatchEvent(pointerEvt('pointerup', 100));
    expect(selected.length).toBe(beforeCount);
    expect(rafQueue.length).toBe(0);
  });

  test('links keep their role and their text, and everything goes back at the end', () => {
    const car = document.createElement('div');
    car.className = 'mn-carousel';
    car.setAttribute('aria-labelledby', 'title');
    car.innerHTML = `<div class="mn-carousel-track">
      <a class="mn-carousel-item" href="#lake">Lake</a>
      <div class="mn-carousel-item"><img alt="Snowy peak" /></div>
      <div class="mn-carousel-item" aria-label="Coast"></div>
      <div class="mn-carousel-item"></div>
    </div>`;
    document.body.appendChild(car);
    const before = car.innerHTML;
    const read = () =>
      Array.from(car.querySelectorAll('.mn-carousel-item'), (item) =>
        ['role', 'aria-roledescription', 'aria-label', 'aria-description'].map((name) => item.getAttribute(name)),
      );
    const handle = enhanceCarousel(car);
    expect([car.getAttribute('role'), car.hasAttribute('aria-label')]).toEqual(['region', false]);
    expect(read()).toEqual([
      [null, null, null, '1 of 4'],
      ['group', 'Slide', 'Snowy peak, 2 of 4', null],
      ['group', 'Slide', 'Coast', '3 of 4'],
      ['group', 'Slide', '4 of 4', null],
    ]);
    handle();
    expect(car.innerHTML.replace(/ style=""/g, '')).toBe(before.replace(/ style=""/g, ''));
    expect(car.hasAttribute('role')).toBe(false);
  });

  test('it can start at any item, without an event', () => {
    const seen: number[] = [];
    const html = makeCarousel(7);
    html.setAttribute('data-mn-index', '2');
    html.addEventListener('change', (e) => seen.push((e as CustomEvent<{ index: number }>).detail.index));
    const fromHtml = enhanceCarousel(html);
    const script = makeCarousel(7);
    const fromScript = enhanceCarousel(script, { index: 2 });
    expect([fromHtml.getIndex(), fromScript.getIndex(), seen]).toEqual([2, 2, []]);
    const track = (car: HTMLElement) => parseTx(car.querySelector<HTMLElement>('.mn-carousel-track')!);
    // Two small ones have gone by, with their gaps
    expect(track(html)).toBe(-96);
    expect(track(script)).toBe(track(html));
    // Past the end, it stays at the last one that can be in front
    const far = enhanceCarousel(makeCarousel(4), { index: 90 });
    expect(far.getIndex()).toBeLessThan(4);
    for (const stop of [fromHtml, fromScript, far]) stop();
  });

  test('<mn-carousel> supports reactive item-width, friction, wheel="false" and imperative goTo()', () => {
    defineElements({ include: ['carousel'] });
    const el = document.createElement('mn-carousel') as unknown as MoniCarouselElement;
    el.setAttribute('variant', 'multi-browse');
    el.setAttribute('item-width', '260');
    el.setAttribute('friction', '3.0');
    el.setAttribute('wheel', 'false');
    Object.defineProperty(el, 'clientWidth', { configurable: true, value: 600 });
    el.innerHTML = `<div class="mn-carousel-track">${Array.from({ length: 5 }, (_, i) => `<div class="mn-carousel-item">${i + 1}</div>`).join('')}</div>`;
    document.body.appendChild(el);

    const changes: number[] = [];
    el.addEventListener('change', (e) => changes.push((e as CustomEvent<{ index: number }>).detail.index));

    // The page takes the wheel back
    const wEvt = new WheelEvent('wheel', { deltaX: 200, cancelable: true, bubbles: true });
    el.dispatchEvent(wEvt);
    expect(wEvt.defaultPrevented).toBe(false);

    // Imperative goTo fires change event and updates index getter
    el.goTo(2, { instant: true });
    expect(el.index).toBe(2);
    expect(changes).toEqual([2]);

    // Calling goTo with same index does NOT fire duplicate change event
    el.goTo(2, { instant: true });
    expect(changes).toEqual([2]);
    el.remove();
  });

  test('touch drag ignores bubbling lostpointercapture from child item during capture handoff', () => {
    const car = makeCarousel(6, 'hero');
    const item = car.querySelector<HTMLElement>('.mn-carousel-item')!;
    const handle = enhanceCarousel(car);

    const pe = (type: string, x: number) =>
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: 'touch',
        isPrimary: true,
        clientX: x,
        clientY: 100,
      });

    item.dispatchEvent(pe('pointerdown', 400));
    window.dispatchEvent(pe('pointermove', 370));
    expect(car.hasAttribute('data-mn-dragging')).toBe(true);

    // Browser releases implicit touch capture on the child when container claims capture
    item.dispatchEvent(pe('lostpointercapture', 350));
    expect(car.hasAttribute('data-mn-dragging')).toBe(true);

    window.dispatchEvent(pe('pointermove', 120));
    window.dispatchEvent(pe('pointerup', 120));
    expect(handle.getIndex()).toBeGreaterThan(0);

    // Real lostpointercapture on the carousel container itself still cancels a drag
    item.dispatchEvent(pe('pointerdown', 400));
    window.dispatchEvent(pe('pointermove', 370));
    expect(car.hasAttribute('data-mn-dragging')).toBe(true);
    car.dispatchEvent(pe('lostpointercapture', 350));
    expect(car.hasAttribute('data-mn-dragging')).toBe(false);

    handle();
    car.remove();
  });

  test('infinite mode scrolls seamlessly forward and backward forever using cyclic CSS order', async () => {
    const car = makeCarousel(6, 'multi-browse', 600);
    const items = [...car.querySelectorAll<HTMLElement>('.mn-carousel-item')];
    const track = car.querySelector<HTMLElement>('.mn-carousel-track')!;
    const handle = enhanceCarousel(car, { variant: 'multi-browse', infinite: true });

    // 6 items > visible slots -> zero DOM clones created
    expect(car.querySelectorAll('.mn-carousel-item').length).toBe(6);

    const pe = (type: string, x: number) =>
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: x, clientY: 100 });

    // Drag backward past 0 -> wraps seamlessly to item 5 without rubber-band wall
    items[0]!.dispatchEvent(pe('pointerdown', 100));
    fakeNow += 200;
    window.dispatchEvent(pe('pointermove', 380));
    // Item 5 is now placed at visual order 0 on the left
    expect(items[5]!.style.order).toBe('0');
    fakeNow += 120;
    window.dispatchEvent(pe('pointerup', 380));
    expect(handle.getIndex()).toBe(5);

    // Drag forward across multiple full cycles (> 6 items)
    handle.goTo(5, { instant: true });
    expect(handle.getIndex()).toBe(5);
    expect(items[5]!.style.order).toBe('0');
    expect(items[0]!.style.order).toBe('1');

    // Clicking next from last item advances forward to index 0 (not rewinding)
    const nextBtn = car.querySelector<HTMLButtonElement>('.mn-carousel-next')!;
    expect(nextBtn.hasAttribute('aria-disabled')).toBe(false);
    // Clear the post-drag click suppression window before clicking the control button
    await new Promise((r) => setTimeout(r, 90));
    nextBtn.click();
    flushFrames();
    expect(handle.getIndex()).toBe(0);
    expect(items[0]!.style.order).toBe('0');
    expect(Number.isFinite(parseTx(track))).toBe(true);

    // High-velocity flick forward past the end crosses the seam seamlessly
    handle.goTo(5, { instant: true });
    items[5]!.dispatchEvent(pe('pointerdown', 500));
    fakeNow += 16;
    window.dispatchEvent(pe('pointermove', 360));
    fakeNow += 16;
    window.dispatchEvent(pe('pointermove', 180));
    window.dispatchEvent(pe('pointerup', 180));
    flushFrames();
    expect(handle.getIndex()).not.toBe(5);

    // Dispose cleans up order styles completely
    handle();
    for (const item of items) expect(item.style.order).toBe('');
    car.remove();
  });

  test('infinite mode creates id-free aria-hidden clones only when item count fits in viewport and cleans up on dispose', () => {
    const car = makeCarousel(3, 'multi-browse', 900);
    const items = [...car.querySelectorAll<HTMLElement>('.mn-carousel-item')];
    items.forEach((el, i) => { el.id = `slide-${i}`; });
    let clicked = 0;
    items[0]!.addEventListener('click', () => { clicked += 1; });

    const handle = enhanceCarousel(car, { variant: 'multi-browse', infinite: true });
    const all = [...car.querySelectorAll<HTMLElement>('.mn-carousel-item')];
    expect(all.length).toBeGreaterThan(3);

    // Clones have no duplicate ids, are aria-hidden, and forward clicks to source
    const clones = all.filter((el) => !items.includes(el));
    expect(clones.length).toBeGreaterThan(0);
    for (const c of clones) {
      expect(c.hasAttribute('id')).toBe(false);
      expect(c.getAttribute('aria-hidden')).toBe('true');
      expect(c.tabIndex).toBe(-1);
    }
    clones[0]!.click();
    expect(clicked).toBe(1);

    // Dispose removes all clones and restores original items cleanly
    handle();
    expect(car.querySelectorAll('.mn-carousel-item').length).toBe(3);
    car.remove();
  });

  test('<mn-carousel infinite> supports endless scrolling via attribute and property', () => {
    defineElements({ include: ['carousel'] });
    const el = document.createElement('mn-carousel') as unknown as MoniCarouselElement;
    el.setAttribute('variant', 'hero-centered');
    el.setAttribute('infinite', '');
    Object.defineProperty(el, 'clientWidth', { configurable: true, value: 600 });
    el.innerHTML = `<div class="mn-carousel-track">${Array.from({ length: 5 }, (_, i) => `<div class="mn-carousel-item">${i + 1}</div>`).join('')}</div>`;
    document.body.appendChild(el);

    expect(el.infinite).toBe(true);
    el.goTo(4, { instant: true });
    expect(el.index).toBe(4);
    el.goTo(5, { instant: true });
    expect(el.index).toBe(0);
    el.remove();
  });
});
