import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { Window } from 'happy-dom';
import { mountAutoplay, motionButton, sceneMotion } from '../docs/src/docs/official/autoplay.ts';
import { officialCover, renderGuide } from '../docs/src/docs/official/index.ts';
import { setLang, t } from '../docs/src/docs/i18n.ts';
import { ALL_COMPONENTS } from '../docs/src/docs/registry.ts';
import { renderComponentPage, renderComponentTabBody } from '../docs/src/docs/templates.ts';
import type { DocsContext } from '../docs/src/docs/types.ts';

const noopCtx: DocsContext = {
  getCodePrefix: () => 'mn',
  setCodePrefix: () => {},
  navigate: () => {},
  refreshCodeBlocks: () => {},
  openThemeStudio: () => {},
  openSearch: () => {},
  getEffectiveScheme: () => 'light',
};

const trusted = (event: Event): Event => {
  Object.defineProperty(event, 'isTrusted', { value: true });
  return event;
};

describe('Component hero persistence & autoplay synchronization', () => {
  let win: Window;
  let ioCallbacks: Array<(entries: IntersectionObserverEntry[]) => void>;
  let savedGlobals: Record<string, unknown>;

  beforeEach(() => {
    setLang('es');
    ioCallbacks = [];
    win = new Window({ url: 'http://localhost/', width: 1200, height: 900 });
    savedGlobals = {
      window: globalThis.window,
      document: globalThis.document,
      HTMLElement: globalThis.HTMLElement,
      Element: globalThis.Element,
      Node: globalThis.Node,
      Text: globalThis.Text,
      HTMLInputElement: globalThis.HTMLInputElement,
      HTMLTextAreaElement: globalThis.HTMLTextAreaElement,
      HTMLSelectElement: globalThis.HTMLSelectElement,
      HTMLImageElement: globalThis.HTMLImageElement,
      Event: globalThis.Event,
      PointerEvent: globalThis.PointerEvent,
      KeyboardEvent: globalThis.KeyboardEvent,
      MutationObserver: globalThis.MutationObserver,
      IntersectionObserver: globalThis.IntersectionObserver,
      localStorage: globalThis.localStorage,
      matchMedia: globalThis.matchMedia,
      requestAnimationFrame: globalThis.requestAnimationFrame,
      cancelAnimationFrame: globalThis.cancelAnimationFrame,
    };

    class FakeIntersectionObserver {
      constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
        ioCallbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    const fakeMatchMedia = () =>
      ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList;

    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      Node: win.Node,
      Text: win.Text,
      HTMLInputElement: win.HTMLInputElement,
      HTMLTextAreaElement: win.HTMLTextAreaElement,
      HTMLSelectElement: win.HTMLSelectElement,
      HTMLImageElement: win.HTMLImageElement,
      Event: win.Event,
      PointerEvent: win.PointerEvent,
      KeyboardEvent: win.KeyboardEvent,
      MutationObserver: win.MutationObserver,
      IntersectionObserver: FakeIntersectionObserver,
      localStorage: win.localStorage,
      matchMedia: fakeMatchMedia,
      requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
      cancelAnimationFrame: (id: number) => clearTimeout(id),
    });

    localStorage.removeItem('moni-ui-docs-scene-motion');
    Object.assign(win, { matchMedia: fakeMatchMedia });
  });

  afterEach(async () => {
    await win.happyDOM.close();
    Object.assign(globalThis, savedGlobals);
    setLang('es');
  });

  const makeRect = () =>
    ({ left: 0, top: 0, width: 320, height: 240, right: 320, bottom: 240, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;

  test('renderComponentTabBody matches the tab body of renderComponentPage and tabs carry data-tab', () => {
    const buttons = ALL_COMPONENTS.find((c) => c.slug === 'buttons')!;
    for (const tab of ['resumen', 'guia', 'desarrollo', 'especificaciones', 'accesibilidad'] as const) {
      const full = renderComponentPage(buttons, tab, noopCtx);
      const body = renderComponentTabBody(buttons, tab, noopCtx);
      const norm = (s: string) => s.replace(/doc-ct-\d+/g, 'doc-ct-N').replace(/of-split-\d+/g, 'of-split-N').trim();
      expect(norm(full)).toContain(norm(body));
      expect(full).toContain(`data-tab="${tab}"`);
      expect(full).toContain(`data-tab="${tab}"\n              aria-current="page"`);
    }
  });

  test('pressing outside a [data-of] stage (tabs, chrome) does not abort hero autoplay, while pressing inside does', async () => {
    const heroEl = document.createElement('header');
    heroEl.innerHTML = `${officialCover('buttons')!}<div class="doc-stage-tools">${motionButton(false)}</div>`;
    const tabsNav = document.createElement('nav');
    tabsNav.className = 'doc-comp-tabs';
    tabsNav.innerHTML = `<a href="#/componentes/buttons/guia" class="doc-pill-tab" data-tab="guia">Guía</a>`;
    document.body.append(heroEl, tabsNav);

    const stage = heroEl.querySelector<HTMLElement>('[data-of]')!;
    stage.getBoundingClientRect = makeRect;
    const targetBtn = stage.querySelector<HTMLElement>('.mn-button')!;
    targetBtn.getBoundingClientRect = makeRect;
    Object.defineProperty(targetBtn, 'offsetHeight', { value: 40 });
    Object.defineProperty(document, 'elementFromPoint', { value: () => targetBtn, configurable: true });

    const dispose = mountAutoplay(heroEl, 'buttons', () => {});
    try {
      // Simulate the stage entering the viewport
      ioCallbacks[0]!([
        {
          target: stage,
          isIntersecting: true,
          intersectionRatio: 1,
          intersectionRect: makeRect(),
        } as unknown as IntersectionObserverEntry,
      ]);

      // Wait past the initial 900ms quiet window + 120ms soon() delay
      await new Promise((r) => setTimeout(r, 1200));
      expect(stage.hasAttribute('aria-busy')).toBe(true);
      expect(stage.querySelector('.of-touch')).not.toBeNull();

      // Clicking or pressing Enter on a tab outside [data-of] MUST NOT abort hero playback
      const tabLink = tabsNav.querySelector<HTMLAnchorElement>('.doc-pill-tab')!;
      tabLink.dispatchEvent(trusted(new PointerEvent('pointerdown', { bubbles: true })));
      tabLink.dispatchEvent(trusted(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
      expect(stage.hasAttribute('aria-busy')).toBe(true);
      expect(stage.querySelector('.of-touch')).not.toBeNull();

      // Pressing inside the stage itself MUST stop the animation so the user can interact
      targetBtn.dispatchEvent(trusted(new PointerEvent('pointerdown', { bubbles: true })));
      await new Promise((r) => setTimeout(r, 50));
      expect(stage.hasAttribute('aria-busy')).toBe(false);
    } finally {
      dispose();
    }
  });

  test('toggling [data-of-motion] syncs hero and guide buttons without double-toggling localStorage', () => {
    const heroEl = document.createElement('header');
    heroEl.innerHTML = `${officialCover('buttons')!}<div class="doc-stage-tools">${motionButton(false)}</div>`;
    const guideEl = document.createElement('div');
    guideEl.className = 'doc-tab-body';
    guideEl.innerHTML = renderGuide('buttons');
    document.body.append(heroEl, guideEl);

    const heroBtn = heroEl.querySelector<HTMLButtonElement>('[data-of-motion]')!;
    const guideBtn = guideEl.querySelector<HTMLButtonElement>('[data-of-motion]')!;
    expect(heroBtn.getAttribute('aria-label')).toBe(t('comp.guideline.pause'));
    expect(guideBtn.textContent?.trim()).toBe(t('comp.guideline.pause'));

    const spy = spyOn(Object.getPrototypeOf(localStorage), 'setItem');

    const disposeHero = mountAutoplay(heroEl, 'buttons', () => {});
    const disposeGuide = mountAutoplay(guideEl, 'buttons', () => {});
    try {
      // Toggle off from guide tab
      guideBtn.click();
      expect(spy.mock.calls).toEqual([['moni-ui-docs-scene-motion', 'off']]);
      expect(sceneMotion()).toBe(false);
      expect(heroBtn.getAttribute('aria-label')).toBe(t('comp.guideline.play'));
      expect(guideBtn.textContent?.trim()).toBe(t('comp.guideline.play'));

      // Toggle back on from hero cover
      heroBtn.click();
      expect(spy.mock.calls).toEqual([
        ['moni-ui-docs-scene-motion', 'off'],
        ['moni-ui-docs-scene-motion', 'on'],
      ]);
      expect(sceneMotion()).toBe(true);
      expect(heroBtn.getAttribute('aria-label')).toBe(t('comp.guideline.pause'));
      expect(guideBtn.textContent?.trim()).toBe(t('comp.guideline.pause'));
    } finally {
      spy.mockRestore();
      disposeHero();
      disposeGuide();
    }
  });
});
