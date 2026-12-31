/**
 * Isolated Capture Stage controller (`docs/capture.html`).
 *
 * Renders ONE bare specimen (no sidebar, topbar, section titles, cell labels or notes),
 * measures its visual bounds and exposes a tiny camera bridge (`window.__CAPTURE__`)
 * so the headless Playwright recorder can frame it at `normal`, `cerca` and `muy-cerca`.
 *
 * Query params:
 *   ?comp=button-filled&zoom=cerca&scheme=light&seed=%236750A4&variant=expressive&overlay=xray&preview=1
 *
 * `variant` is the theme variant (expressive/standard); `overlay` selects the capture variant
 * (`clean` default, `xray` or `reglas`) rendered above the camera by `layout-overlay.ts`.
 */

import { enhanceAll } from '@moni-labs/ui';
import { defineElements } from '@moni-labs/ui-elements';
import {
  applyTheme,
  defineThemeElement,
  THEME_VARIANTS,
  type ThemeScheme,
  type ThemeContrast,
  type ThemeVariant,
} from '@moni-labs/ui-theme';
import {
  CAPTURE_VARIANTS,
  SPECIMENS,
  SPECIMEN_BY_ID,
  ZOOM_LEVELS,
  type CaptureBridge,
  type CaptureGeometry,
  type Specimen,
  type VariantId,
  type ZoomLevel,
} from './specimens.ts';
import { measureLayoutModel } from './layout-model.ts';
import { clearLayoutOverlay, renderLayoutOverlay, type OverlayVariant } from './layout-overlay.ts';

const WORLD = { width: 1920, height: 1080 } as const;
const FIT_PAD_X = 160;
const FIT_PAD_Y = 96;

const THEME_STORAGE_KEY = 'moni-ui-docs-theme-v2';

const params = new URLSearchParams(window.location.search);
const previewMode = params.get('preview') === '1';
const compId = params.get('comp') ?? SPECIMENS[0]!.id;
const scheme = (params.get('scheme') as ThemeScheme) || 'light';
const rawSeedParam = params.get('seed');
const rawVariantParam = params.get('variant');
let seed = rawSeedParam || '#6750A4';
let variant: ThemeVariant =
  rawVariantParam && THEME_VARIANTS.includes(rawVariantParam as ThemeVariant)
    ? (rawVariantParam as ThemeVariant)
    : 'expressive';

if (previewMode && !rawSeedParam) {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as { seed?: unknown; variant?: unknown };
      if (typeof parsed.seed === 'string' && /^#[0-9a-f]{6}$/i.test(parsed.seed)) {
        seed = parsed.seed.toUpperCase();
      }
      if (
        !rawVariantParam &&
        typeof parsed.variant === 'string' &&
        THEME_VARIANTS.includes(parsed.variant as ThemeVariant)
      ) {
        variant = parsed.variant as ThemeVariant;
      }
    }
  } catch {
    // storage unavailable or malformed JSON
  }
}

const contrast = (params.get('contrast') as ThemeContrast) || 'standard';
const motion = params.get('motion') === 'standard' ? 'standard' : 'expressive';
const initialZoom = (params.get('zoom') as ZoomLevel) || 'normal';
const overlayParam = params.get('overlay');
const overlayVariant: VariantId = CAPTURE_VARIANTS.some((v) => v.id === overlayParam) ? (overlayParam as VariantId) : 'clean';

const spec: Specimen = SPECIMEN_BY_ID.get(compId) ?? SPECIMENS[0]!;

const stage = document.getElementById('cap-stage') as HTMLElement;
const camera = document.getElementById('cap-camera') as HTMLElement;
const host = document.getElementById('cap-specimen') as HTMLElement;

// 0. Measuring guard: freeze transitions/animations so @starting-style offsets
//    (sheet translate 100%, snackbar scaleY(.2), dialog scale .92…) do not skew bounds.
const guard = document.createElement('style');
guard.id = 'cap-measure-guard';
guard.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
document.head.appendChild(guard);

// 1. Theme + globals (same defaults as the QA Workbench: seed #6750A4, expressive, SPEC_2025)
defineElements();
defineThemeElement();
applyTheme({ seed, variant, contrast, scheme });
const docEl = document.documentElement;
docEl.setAttribute('data-mn-scheme', scheme);
docEl.setAttribute('data-mn-motion', motion);
docEl.setAttribute('dir', 'ltr');
docEl.setAttribute('data-mn-reduced-motion', 'false');

// 2. Mount bare specimen
const content = document.createElement('div');
content.id = 'cap-content';
content.dataset.comp = spec.id;
content.innerHTML = spec.html;
host.replaceChildren(content);

let setupError: string | null = null;
let setupCleanup: (() => void) | void;
try {
  setupCleanup = spec.setup?.(content);
} catch (err) {
  setupError = err instanceof Error ? err.message : String(err);
  console.error(`[capture] setup failed for "${spec.id}":`, err);
}

const disposeEnhance = enhanceAll(content);

// 3. Geometry + camera
interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function measureRect(): Rect {
  camera.style.transform = 'none';
  const selectors = (spec.measure ?? '#cap-content')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  let found = false;

  for (const sel of selectors) {
    const els = sel === '#cap-content' ? [content] : Array.from(document.querySelectorAll<HTMLElement>(sel));
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) continue;
      found = true;
      left = Math.min(left, r.left);
      top = Math.min(top, r.top);
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    }
  }
  if (!found) return { x: 0, y: 0, width: WORLD.width, height: WORLD.height };
  return { x: left, y: top, width: right - left, height: bottom - top };
}

function selectorFocus(selector?: string): [number, number] | null {
  if (!selector) return null;
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width < 0.5 || r.height < 0.5) return null;
  return [(r.left + r.width / 2 - baseRect.x) / baseRect.width, (r.top + r.height / 2 - baseRect.y) / baseRect.height];
}

const maxFit = spec.maxFit ?? 5;
let baseRect: Rect = { x: 0, y: 0, width: 1, height: 1 };
let fitScale = 1;
let cercaFocus: [number, number] = [0.5, 0.5];
let deepFocus: [number, number] = [0.5, 0.5];
let currentZoom: ZoomLevel = initialZoom;
let layoutModel: ReturnType<typeof measureLayoutModel> | null = null;
let current: CaptureGeometry = {
  rect: baseRect,
  fitScale,
  maxFit,
  focus: [0.5, 0.5],
  zoom: initialZoom,
  scale: 1,
  tx: 0,
  ty: 0,
};

// Layout overlay host (only for xray / reglas variants; clean captures stay pixel-identical).
let overlayHost: HTMLDivElement | null = null;
if (overlayVariant !== 'clean') {
  overlayHost = document.createElement('div');
  overlayHost.id = 'cap-overlay';
  overlayHost.className = 'cap-lay';
  overlayHost.hidden = true;
  stage.append(overlayHost);
}

function recomputeGeometry() {
  baseRect = measureRect();
  fitScale = Math.max(
    0.05,
    Math.min(
      (WORLD.width - FIT_PAD_X * 2) / Math.max(1, baseRect.width),
      (WORLD.height - FIT_PAD_Y * 2) / Math.max(1, baseRect.height),
      maxFit,
    ),
  );
  cercaFocus = selectorFocus(spec.focusSelector) ?? spec.focus ?? [0.5, 0.5];
  deepFocus = selectorFocus(spec.deepFocusSelector) ?? spec.deepFocus ?? cercaFocus;
}

function applyZoom(level: ZoomLevel): CaptureGeometry {
  const def = ZOOM_LEVELS.find((z) => z.id === level) ?? ZOOM_LEVELS[0]!;
  const scale = fitScale * def.factor;
  const focus: [number, number] = level === 'normal' ? [0.5, 0.5] : level === 'muy-cerca' ? deepFocus : cercaFocus;
  const [fx, fy] = focus;
  const cx = baseRect.x + baseRect.width * fx;
  const cy = baseRect.y + baseRect.height * fy;
  const tx = WORLD.width / 2 - cx * scale;
  const ty = WORLD.height / 2 - cy * scale;
  camera.style.transform = `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${scale.toFixed(6)})`;
  currentZoom = level;
  current = { rect: baseRect, fitScale, maxFit, focus, zoom: level, scale, tx, ty };
  if (overlayHost && layoutModel && (overlayVariant === 'xray' || overlayVariant === 'reglas')) {
    renderLayoutOverlay(overlayHost, layoutModel, current, overlayVariant as OverlayVariant, spec);
  }
  return current;
}

function remeasureLayout() {
  // Temporarily remove preview scaling and flex-centering so getBoundingClientRect()
  // reads pure 1920×1080 world coordinates (non-preview mode stays untouched).
  const wasPreview = previewMode && docEl.classList.contains('cap-preview');
  const prevScale = stage.style.scale;
  if (previewMode) {
    stage.style.scale = '';
    if (wasPreview) docEl.classList.remove('cap-preview');
    docEl.classList.add('cap-measuring');
  }
  // measureRect() leaves the camera transform at `none`, so rects are in world coordinates.
  recomputeGeometry();
  layoutModel = measureLayoutModel(content, spec, baseRect);
  if (previewMode) {
    docEl.classList.remove('cap-measuring');
    if (wasPreview) docEl.classList.add('cap-preview');
    stage.style.scale = prevScale;
  }
}

remeasureLayout();
applyZoom(currentZoom);

// 4. Preview mode (manual browsing outside the recorder)
function applyPreviewScale() {
  if (!previewMode) return;
  const k = Math.min(window.innerWidth / WORLD.width, window.innerHeight / WORLD.height);
  stage.style.scale = String(k);
}

function buildUpdatedPreviewUrl(updates: Record<string, string>): string {
  const u = new URL(window.location.href);
  u.searchParams.set('preview', '1');
  for (const [k, v] of Object.entries(updates)) {
    u.searchParams.set(k, v);
  }
  return u.toString();
}

function mountPreviewHud() {
  const hud = document.createElement('nav');
  hud.id = 'cap-preview-hud';
  hud.className = 'cap-preview-hud';
  hud.setAttribute('aria-label', 'Controles de vista previa de captura');

  const back = document.createElement('a');
  back.className = 'cap-hud-link';
  back.href = './index.html#/desarrollar/herramientas';
  back.textContent = '← Docs';

  const wbLink = document.createElement('a');
  wbLink.className = 'cap-hud-link cap-hud-link-surface';
  wbLink.href = './workbench.html';
  wbLink.textContent = 'Workbench';

  const labLink = document.createElement('a');
  labLink.className = 'cap-hud-link cap-hud-link-surface';
  labLink.href = './lab.html';
  labLink.textContent = 'Lab';

  const sep1 = document.createElement('span');
  sep1.className = 'cap-hud-sep';
  sep1.setAttribute('aria-hidden', 'true');

  const compSelect = document.createElement('select');
  compSelect.className = 'cap-hud-select';
  compSelect.setAttribute('aria-label', 'Seleccionar espécimen');
  const byCategory = new Map<string, Specimen[]>();
  for (const item of SPECIMENS) {
    const group = byCategory.get(item.category);
    if (group) group.push(item);
    else byCategory.set(item.category, [item]);
  }
  for (const [category, items] of byCategory) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = category;
    for (const item of items) {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = `${item.id} — ${item.title}`;
      opt.selected = item.id === spec.id;
      optgroup.appendChild(opt);
    }
    compSelect.appendChild(optgroup);
  }
  compSelect.addEventListener('change', () => {
    window.location.assign(buildUpdatedPreviewUrl({ comp: compSelect.value, zoom: currentZoom }));
  });

  const sep2 = document.createElement('span');
  sep2.className = 'cap-hud-sep';
  sep2.setAttribute('aria-hidden', 'true');

  const zoomGroup = document.createElement('div');
  zoomGroup.className = 'cap-hud-seg';
  zoomGroup.setAttribute('role', 'group');
  zoomGroup.setAttribute('aria-label', 'Nivel de zoom');
  const zoomButtons = new Map<ZoomLevel, HTMLButtonElement>();
  for (const z of ZOOM_LEVELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cap-hud-btn';
    btn.textContent = z.label;
    btn.title = z.hint;
    btn.setAttribute('aria-pressed', String(z.id === currentZoom));
    btn.addEventListener('click', () => {
      applyZoom(z.id);
      for (const [id, b] of zoomButtons) b.setAttribute('aria-pressed', String(id === z.id));
      window.history.replaceState(null, '', buildUpdatedPreviewUrl({ zoom: z.id }));
    });
    zoomButtons.set(z.id, btn);
    zoomGroup.appendChild(btn);
  }

  const sep3 = document.createElement('span');
  sep3.className = 'cap-hud-sep';
  sep3.setAttribute('aria-hidden', 'true');

  const overlaySelect = document.createElement('select');
  overlaySelect.className = 'cap-hud-select';
  overlaySelect.setAttribute('aria-label', 'Overlay de inspección');
  overlaySelect.style.maxInlineSize = '112px';
  for (const v of CAPTURE_VARIANTS) {
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.textContent = v.label;
    opt.selected = v.id === overlayVariant;
    overlaySelect.appendChild(opt);
  }
  overlaySelect.addEventListener('change', () => {
    window.location.assign(buildUpdatedPreviewUrl({ overlay: overlaySelect.value, zoom: currentZoom }));
  });

  const schemeBtn = document.createElement('button');
  schemeBtn.type = 'button';
  schemeBtn.className = 'cap-hud-btn cap-hud-scheme';
  const nextScheme: ThemeScheme = scheme === 'dark' ? 'light' : 'dark';
  schemeBtn.textContent = scheme === 'dark' ? '☾ Dark' : '☀ Light';
  schemeBtn.title = `Cambiar a esquema ${nextScheme}`;
  schemeBtn.setAttribute('aria-label', `Cambiar a esquema ${nextScheme}`);
  schemeBtn.addEventListener('click', () => {
    window.location.assign(buildUpdatedPreviewUrl({ scheme: nextScheme, zoom: currentZoom }));
  });

  hud.append(back, wbLink, labLink, sep1, compSelect, sep2, zoomGroup, sep3, overlaySelect, schemeBtn);
  document.body.appendChild(hud);
}

if (previewMode) {
  docEl.classList.add('cap-preview');
  applyPreviewScale();
  mountPreviewHud();
  window.addEventListener('resize', applyPreviewScale);
}

// 5. Bridge
const bridge: Omit<CaptureBridge, 'ready'> & { ready: boolean } = {
  ready: false,
  comp: spec.id,
  variant: overlayVariant,
  world: WORLD,
  specimens: SPECIMENS.map(({ id, family, title, category, description }) => ({ id, family, title, category, description })),
  info: () => current,
  layout: () => layoutModel,
  setZoom: (level: ZoomLevel) => applyZoom(level),
  resetCamera: () => {
    camera.style.transform = 'none';
    if (overlayHost) clearLayoutOverlay(overlayHost);
  },
  state: () => ({
    comp: spec.id,
    zoom: currentZoom,
    variant: overlayVariant,
    overlay: overlayVariant,
    geometry: current,
    setupError,
    activeElement: document.activeElement?.tagName ?? null,
    scroll: [window.scrollX, window.scrollY],
  }),
};

(window as unknown as { __CAPTURE__: typeof bridge }).__CAPTURE__ = bridge;

// 6. Ready: wait for fonts + data-URI images, release the guard, re-measure and settle two frames
//    so the first recorded paint is already final.
const images = Array.from(content.querySelectorAll('img'));
Promise.all([
  document.fonts?.ready ?? Promise.resolve(),
  ...images.map((img) => (typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve())),
]).then(() => {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      remeasureLayout();
      applyZoom(currentZoom);
      guard.remove();
      if (previewMode) applyPreviewScale();
      bridge.ready = true;
    });
  });
});

window.addEventListener('pagehide', () => {
  try {
    disposeEnhance();
    if (typeof setupCleanup === 'function') setupCleanup();
  } catch {
    // ignore teardown errors
  }
});
