import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window } from 'happy-dom';
import { ADVANCED_PAGES } from '../docs/src/pages-advanced.ts';
import { COMPONENT_PAGES } from '../docs/src/pages-components.ts';
import { FOUNDATION_PAGES } from '../docs/src/pages-foundations.ts';
import { computeContrastRatio, parseCssColor, runViewportAudit } from '../docs/src/lab/audit.ts';
import {
  clampZoom,
  computeRulerTicks,
  fitBoundsToViewport,
  MAX_ZOOM,
  MIN_ZOOM,
  screenToWorld,
  snapToBreakpoints,
  snapValue,
  stepZoom,
  worldToScreen,
  zoomAtPoint,
} from '../docs/src/lab/camera.ts';
import { buildGridOverlaySvg, buildGuidesMarkup, buildInspectOverlaySvg } from '../docs/src/lab/grid-renderer.ts';
import {
  createDefaultGridSettings,
  DEVICE_PRESETS,
  M3_BREAKPOINT_SNAPS,
  MATRIX_PRESETS,
  resolveColumnGrid,
} from '../docs/src/lab/presets.ts';
import { SCENE_STORIES } from '../docs/src/workbench/stories-scenes.ts';
import { configureMoni } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

describe('Visual & Responsive Lab — Camera, Rulers & Snapping', () => {
  test('zoomAtPoint keeps the world point under cursor strictly stationary', () => {
    const start = { x: 120, y: -45, zoom: 1.0 };
    const anchorX = 480;
    const anchorY = 310;
    const before = screenToWorld(start, anchorX, anchorY);

    const zoomedIn = zoomAtPoint(start, 2.5, anchorX, anchorY);
    const afterIn = screenToWorld(zoomedIn, anchorX, anchorY);
    expect(afterIn.x).toBeCloseTo(before.x, 1);
    expect(afterIn.y).toBeCloseTo(before.y, 1);

    const zoomedOut = zoomAtPoint(zoomedIn, 0.4, anchorX, anchorY);
    const afterOut = screenToWorld(zoomedOut, anchorX, anchorY);
    expect(afterOut.x).toBeCloseTo(before.x, 1);
    expect(afterOut.y).toBeCloseTo(before.y, 1);

    const roundtrip = worldToScreen(zoomedOut, afterOut.x, afterOut.y);
    expect(roundtrip.x).toBeCloseTo(anchorX, 1);
    expect(roundtrip.y).toBeCloseTo(anchorY, 1);
  });

  test('clampZoom, stepZoom, fitBoundsToViewport & ruler ticks behave predictably', () => {
    expect(clampZoom(0.01)).toBe(MIN_ZOOM);
    expect(clampZoom(99)).toBe(MAX_ZOOM);
    expect(stepZoom(1, 1)).toBeGreaterThan(1);
    expect(stepZoom(1, -1)).toBeLessThan(1);

    const fitted = fitBoundsToViewport({ minX: 0, minY: 0, maxX: 3200, maxY: 900 }, 1200, 700, 48);
    expect(fitted.zoom).toBeGreaterThanOrEqual(MIN_ZOOM);
    expect(fitted.zoom).toBeLessThanOrEqual(1);

    const r1 = computeRulerTicks(1, 100, 800);
    expect(r1.majorStep).toBeGreaterThanOrEqual(50);
    expect(r1.ticks.some((t) => t.worldPos === 0 && t.major)).toBe(true);

    const r4 = computeRulerTicks(4, 50, 800);
    expect(r4.majorStep).toBeLessThan(r1.majorStep);

    expect(snapValue(13, 8, true)).toBe(16);
    expect(snapValue(13, 8, false)).toBe(13);
    expect(snapToBreakpoints(594, M3_BREAKPOINT_SNAPS, 10)).toEqual({ value: 600, snappedTo: 600 });
    expect(snapToBreakpoints(540, M3_BREAKPOINT_SNAPS, 10)).toEqual({ value: 540, snappedTo: null });
  });
});

describe('Visual & Responsive Lab — M3 Layout Grids & Overlays', () => {
  test('resolveColumnGrid matches all 5 official M3 Window Size Classes & manual override', () => {
    const autoCfg = createDefaultGridSettings().columns;
    expect(resolveColumnGrid(360, autoCfg)).toEqual({ columns: 4, margin: 16, gutter: 16, windowClass: 'compact' });
    expect(resolveColumnGrid(600, autoCfg)).toEqual({ columns: 8, margin: 24, gutter: 16, windowClass: 'medium' });
    expect(resolveColumnGrid(840, autoCfg)).toEqual({ columns: 12, margin: 24, gutter: 24, windowClass: 'expanded' });
    expect(resolveColumnGrid(1280, autoCfg)).toEqual({ columns: 12, margin: 24, gutter: 24, windowClass: 'large' });
    expect(resolveColumnGrid(1680, autoCfg)).toEqual({ columns: 12, margin: 32, gutter: 24, windowClass: 'extra-large' });

    const manual = resolveColumnGrid(360, { ...autoCfg, autoM3: false, columns: 6, margin: 12, gutter: 8 });
    expect(manual).toEqual({ columns: 6, margin: 12, gutter: 8, windowClass: 'compact' });
  });

  test('buildGridOverlaySvg renders M3 columns, spacing grid, baseline, keylines & >=300% pixel grid', () => {
    const settings = createDefaultGridSettings();
    settings.baseline.enabled = true;
    settings.keylines = true;

    const svg1x = buildGridOverlaySvg(360, 800, settings, 1, 'ab1');
    expect(svg1x).toContain('lab-grid-cols');
    expect(svg1x).toContain('lab-grid-keylines');
    expect(svg1x).toContain('id="sp-ab1"');
    expect(svg1x).toContain('id="bl-ab1"');
    expect(svg1x).not.toContain('id="px-ab1"');

    const svg4x = buildGridOverlaySvg(360, 800, settings, 4, 'ab1');
    expect(svg4x).toContain('id="px-ab1"');

    settings.visible = false;
    expect(buildGridOverlaySvg(360, 800, settings, 1, 'ab1')).toBe('');
  });

  test('buildInspectOverlaySvg and buildGuidesMarkup produce valid Figma annotations', () => {
    const svg = buildInspectOverlaySvg({
      width: 360,
      height: 800,
      zoom: 1,
      hovered: null,
      pinned: {
        selector: 'button.mn-button',
        tagName: 'button',
        classes: ['mn-button'],
        rect: { x: 24, y: 40, width: 120, height: 48 },
        margin: { top: 8, right: 8, bottom: 8, left: 8 },
        border: { top: 0, right: 0, bottom: 0, left: 0 },
        padding: { top: 0, right: 16, bottom: 0, left: 16 },
        typography: { fontFamily: 'Roboto', fontSize: '14px', lineHeight: '20px', fontWeight: '500', letterSpacing: '0px' },
        colors: { color: '#fff', backgroundColor: '#6750A4', borderColor: 'transparent' },
        borderRadius: '24px',
        boxShadow: 'none',
        display: 'inline-flex',
        position: 'relative',
        touchTarget: { interactive: true, width: 120, height: 48, passes: true, viaPseudo: false },
        aria: {},
        textPreview: 'Save',
      },
      highlightRect: null,
    });
    expect(svg).toContain('120 × 48');
    expect(svg).toContain('#ff2d55');

    const guidesHtml = buildGuidesMarkup(
      [
        { id: 'g1', axis: 'x', position: 24 },
        { id: 'g2', axis: 'y', position: 64 },
      ],
      1,
    );
    expect(guidesHtml).toContain('lab-guide-x');
    expect(guidesHtml).toContain('lab-guide-y');
    expect(guidesHtml).toContain('24px');
    expect(guidesHtml).toContain('64px');

    expect(DEVICE_PRESETS.length).toBeGreaterThanOrEqual(10);
    expect(MATRIX_PRESETS.some((m) => m.id === 'm3-4up' && m.artboards.length === 4)).toBe(true);
    expect(MATRIX_PRESETS.some((m) => m.id === 'contrast-tiers' && m.artboards.length === 3)).toBe(true);
    expect(MATRIX_PRESETS.some((m) => m.id === 'density-scale' && m.artboards.length === 4)).toBe(true);
    expect(MATRIX_PRESETS.some((m) => m.id === 'wcag-200' && m.artboards.length === 4)).toBe(true);

    const focusSvg = buildInspectOverlaySvg({
      width: 360,
      height: 800,
      zoom: 1,
      hovered: null,
      pinned: null,
      highlightRect: null,
      showFocusOrder: true,
      focusOrder: [
        { index: 1, selector: 'button#a', rect: { x: 16, y: 16, width: 100, height: 48 }, label: 'A' },
        { index: 2, selector: 'button#b', rect: { x: 130, y: 16, width: 100, height: 48 }, label: 'B' },
      ],
    });
    expect(focusSvg).toContain('lab-focus-stop');
    expect(focusSvg).toContain('<polyline');
  });
});

describe('Visual & Responsive Lab — Audit Engine & Responsive Scenes', () => {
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

  test('all 7 full-bleed responsive M3E scenes mount and clean up cleanly', () => {
    expect(SCENE_STORIES.length).toBe(7);
    for (const scene of SCENE_STORIES) {
      expect(scene.fullBleed).toBe(true);
      const host = document.createElement('div');
      document.body.appendChild(host);
      const cleanups: Array<() => void> = [];
      const defaultKnobs: Record<string, string | boolean | number> = {};
      for (const k of scene.knobs ?? []) defaultKnobs[k.key] = k.defaultValue;

      scene.renderMatrix(host, {
        knobs: defaultKnobs,
        mode: 'all',
        log: () => {},
        onCleanup: (fn) => cleanups.push(fn),
      });

      expect(host.innerHTML.length).toBeGreaterThan(200);
      for (const fn of cleanups) fn();
      host.remove();
    }
  });

  test('every Lab DOCS_PAGES entry resolves to a real documentation page ID', async () => {
    const labApp = await readFile(resolve(import.meta.dir, '../docs/src/lab/app.ts'), 'utf8');
    const block = labApp.match(/const DOCS_PAGES = \[([\s\S]*?)\] as const;/);
    expect(block).not.toBeNull();
    const labIds = Array.from(block![1]!.matchAll(/id:\s*'([^']+)'/g), (m) => m[1]!);
    const validIds = new Set([...FOUNDATION_PAGES, ...COMPONENT_PAGES, ...ADVANCED_PAGES].map((p) => p.id));
    expect(labIds.length).toBeGreaterThanOrEqual(20);
    for (const id of labIds) {
      expect(validIds.has(id)).toBe(true);
    }
  });
});
