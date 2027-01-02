import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { computeContrastRatio, parseCssColor, runViewportAudit } from '../docs/src/workbench/audit.ts';
import { configureMoni } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

describe('Workbench — Audit Engine', () => {
  let win: Window;

  beforeEach(() => {
    win = new Window({ width: 360, height: 800 });
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      HTMLButtonElement: win.HTMLButtonElement,
      HTMLInputElement: win.HTMLInputElement,
      HTMLFormElement: win.HTMLFormElement,
      HTMLDialogElement: win.HTMLDialogElement,
      HTMLSelectElement: win.HTMLSelectElement,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      MouseEvent: win.MouseEvent,
      PointerEvent: win.PointerEvent,
      ResizeObserver: class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
      getComputedStyle: win.getComputedStyle.bind(win),
      MutationObserver: win.MutationObserver,
      requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
      cancelAnimationFrame: (id: number) => clearTimeout(id),
    });
    configureMoni({ prefix: DEFAULT_PREFIX });
  });

  afterEach(async () => {
    await win.happyDOM.close();
    configureMoni({ prefix: DEFAULT_PREFIX });
  });

  test('runViewportAudit detects horizontal overflow and undersized touch targets', () => {
    document.body.innerHTML = `
      <div id="wb-stage">
        <button id="tiny-btn" class="mn-button">Tiny</button>
        <button id="good-btn" class="mn-button">Good</button>
        <div id="wide-box" class="mn-card">Wide</div>
      </div>
    `;

    const tiny = document.getElementById('tiny-btn')!;
    const good = document.getElementById('good-btn')!;
    const wide = document.getElementById('wide-box')!;

    tiny.getBoundingClientRect = () => ({ left: 10, top: 10, right: 34, bottom: 34, width: 24, height: 24, x: 10, y: 10, toJSON() {} } as DOMRect);
    good.getBoundingClientRect = () => ({ left: 10, top: 50, right: 130, bottom: 98, width: 120, height: 48, x: 10, y: 50, toJSON() {} } as DOMRect);
    wide.getBoundingClientRect = () => ({ left: 0, top: 120, right: 440, bottom: 200, width: 440, height: 80, x: 0, y: 120, toJSON() {} } as DOMRect);

    Object.defineProperty(document.documentElement, 'scrollWidth', { value: 440, configurable: true });
    Object.defineProperty(document.documentElement, 'clientWidth', { value: 360, configurable: true });

    const report = runViewportAudit(document, window);
    expect(report.windowSizeClass).toBe('compact');
    expect(report.overflowX).toBe(80);
    expect(report.componentCount).toBe(3);
    expect(report.issues.some((i) => i.category === 'overflow' && i.selector.includes('wide-box'))).toBe(true);
    expect(report.issues.some((i) => i.category === 'touch-target' && i.selector.includes('tiny-btn'))).toBe(true);
    expect(report.issues.some((i) => i.selector.includes('good-btn'))).toBe(false);
    expect(report.score).toBeLessThan(100);
    expect(report.focusOrder.length).toBeGreaterThanOrEqual(2);
  });

  test('WCAG contrast ratio & a11y/overlap/duplicate-id auditor detects real issues accurately', () => {
    expect(computeContrastRatio(parseCssColor('#000000')!, parseCssColor('#ffffff')!)).toBe(21);
    expect(computeContrastRatio(parseCssColor('rgb(255, 255, 255)')!, parseCssColor('rgb(255, 255, 255)')!)).toBe(1);
    expect(computeContrastRatio(parseCssColor('color(srgb 0 0 0 / 1)')!, parseCssColor('#fff')!)).toBe(21);

    document.body.innerHTML = `
      <div id="wb-stage" style="background-color: rgb(255, 255, 255)">
        <button id="unlabeled-btn" class="mn-button" style="color: rgb(220, 220, 220); background-color: rgb(255, 255, 255)"></button>
        <button id="dup-id" class="mn-button" style="color: rgb(220, 220, 220); background-color: rgb(255, 255, 255)">Low Contrast</button>
        <button id="dup-id" class="mn-button">Colliding</button>
        <img id="no-alt-img" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
      </div>
    `;

    const b1 = document.getElementById('unlabeled-btn')!;
    const [d1, d2] = Array.from(document.querySelectorAll('#dup-id'));
    const img = document.getElementById('no-alt-img')!;
    b1.getBoundingClientRect = () => ({ left: 10, top: 10, right: 90, bottom: 58, width: 80, height: 48, x: 10, y: 10, toJSON() {} } as DOMRect);
    d1!.getBoundingClientRect = () => ({ left: 10, top: 80, right: 130, bottom: 128, width: 120, height: 48, x: 10, y: 80, toJSON() {} } as DOMRect);
    d2!.getBoundingClientRect = () => ({ left: 20, top: 84, right: 140, bottom: 132, width: 120, height: 48, x: 20, y: 84, toJSON() {} } as DOMRect);
    img.getBoundingClientRect = () => ({ left: 10, top: 150, right: 110, bottom: 200, width: 100, height: 50, x: 10, y: 150, toJSON() {} } as DOMRect);

    const report = runViewportAudit(document, window);
    expect(report.issues.some((i) => i.category === 'contrast')).toBe(true);
    expect(report.issues.some((i) => i.category === 'a11y' && i.title.includes('sin nombre accesible'))).toBe(true);
    expect(report.issues.some((i) => i.category === 'a11y' && i.title.includes('alt'))).toBe(true);
    expect(report.issues.some((i) => i.category === 'a11y' && i.title.includes('ID duplicado'))).toBe(true);
    expect(report.issues.some((i) => i.category === 'overlap')).toBe(true);
  });

});
