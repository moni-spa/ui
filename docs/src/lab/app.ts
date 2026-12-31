/**
 * Material Design 3 Expressive — Figma-Grade Visual, Grid & Responsive Lab.
 *
 * Features:
 * - Real same-origin iframe artboards for 100% authentic responsive emulation (@media, @container, vw/dvh, window.innerWidth, top-layer dialogs/popovers)
 * - Multi-artboard Figma canvas + single interactive drag-resizable viewport
 * - Continuous cursor-anchored zoom (15%–800%), Space/Middle/Hand panning, Shift+1 Fit
 * - Dynamic high-DPI Top & Left pixel rulers calibrated to active artboard + drag-to-create guides
 * - Stackable Figma Layout Grids: M3 auto 4/8/12 columns, 4dp/8dp square grid, baseline rows, keylines, >=300% pixel grid
 * - Figma Dev-Mode Inspect tool (box model, W×H, red distance calipers, computed styles, touch-target check, ARIA)
 * - Automated live Responsive & Accessibility QA Auditor (horizontal overflow, <48dp touch targets, clipped text)
 */

import { enhanceAll, showSnackbar, getWindowSizeClass, M3E_SPRINGS } from '@moni-labs/ui';
import { defineElements } from '@moni-labs/ui-elements';
import {
  applyTheme,
  defineThemeElement,
  generateThemeCss,
  THEME_VARIANTS,
  type ThemeContrast,
  type ThemeVariant,
} from '@moni-labs/ui-theme';
import { initEmbeddedModalBridge, type ModalDismissReason } from '../embedded-modal-bridge.ts';
import { ADVANCED_STORIES } from '../workbench/stories-advanced.ts';
import { CORE_STORIES } from '../workbench/stories-core.ts';
import { SCENE_STORIES } from '../workbench/stories-scenes.ts';
import type { ComponentStory, KnobValues } from '../workbench/types.ts';
import { inspectElementAtPoint, runViewportAudit } from './audit.ts';
import {
  clampZoom,
  computeRulerTicks,
  fitBoundsToViewport,
  screenToWorld,
  snapToBreakpoints,
  snapValue,
  stepZoom,
  zoomAtPoint,
} from './camera.ts';
import {
  buildGridOverlaySvg,
  buildGuidesMarkup,
  buildInspectOverlaySvg,
  buildSafeAreaOverlaySvg,
  buildSpringCurveSvg,
} from './grid-renderer.ts';
import {
  createDefaultGlobalTheme,
  createDefaultGridSettings,
  DEVICE_PRESETS,
  GRID_COLOR_PRESETS,
  M3_BREAKPOINT_SNAPS,
  M3_WINDOW_CLASS_SPECS,
  MATRIX_PRESETS,
  resolveColumnGrid,
  SAFE_AREA_INSETS,
  SEED_SWATCHES,
} from './presets.ts';
import type {
  ArtboardConfig,
  AuditIssueCategory,
  AuditReport,
  BatchQaRow,
  CameraState,
  GlobalThemeState,
  GridSettings,
  InspectedElement,
  LabMotionMode,
  MotionSpeed,
  PreviewMode,
  QaOverlayMode,
  RectBox,
  RulerGuide,
  SafeAreaPreset,
  StudioTheme,
  TextScale,
  ToolMode,
  VisionSimMode,
  WorkbenchBridgeHandle,
  WorkbenchSyncPayload,
} from './types.ts';

const ALL_STORIES: readonly ComponentStory[] = [...SCENE_STORIES, ...CORE_STORIES, ...ADVANCED_STORIES];
const COMPONENT_CATEGORIES = [
  'Acciones',
  'Contención',
  'Overlays',
  'Navegación',
  'Selección & Entradas',
  'Progreso & Media',
  'Pickers & Gestos',
  'Layout, Formas & Tema',
] as const;

const DOCS_PAGES = [
  { id: 'overview', title: 'Inicio', desc: 'Resumen e inicio rápido' },
  { id: 'colors', title: 'Color', desc: 'Roles SPEC 2025' },
  { id: 'typography', title: 'Tipografía', desc: 'Escala tipográfica' },
  { id: 'shapes', title: 'Formas', desc: '35 formas' },
  { id: 'motion', title: 'Movimiento', desc: 'Resortes linear()' },
  { id: 'buttons', title: 'Botones', desc: 'Buttons, grupos y split' },
  { id: 'fabs-toolbars', title: 'FABs y toolbars', desc: 'FAB, menú y barras' },
  { id: 'fields', title: 'Campos', desc: 'Outlined, Filled y Search' },
  { id: 'selection', title: 'Selección', desc: 'Checks, switches y chips' },
  { id: 'navigation', title: 'Navegación', desc: 'Tabs, nav bar y app bar' },
  { id: 'containment', title: 'Contención', desc: 'Cards, listas y tabla' },
  { id: 'overlays', title: 'Overlays', desc: 'Dialogs, sheets y menús' },
  { id: 'progress', title: 'Progreso', desc: 'Loading y progress' },
  { id: 'sliders-v2', title: 'Sliders v2', desc: 'Range, centered y vertical' },
  { id: 'pickers', title: 'Pickers', desc: 'Fecha, hora y scroll field' },
  { id: 'carousel-swipe', title: 'Carousel y gestos', desc: 'Carrusel, swipe y sheet' },
  { id: 'combobox-search', title: 'Formularios', desc: 'Combobox y validación' },
  { id: 'media-wavy', title: 'Wavy y seekbar', desc: 'Circular wavy y seekbar' },
  { id: 'extras', title: 'Extras', desc: 'Stepper, tree, skeleton' },
  { id: 'prefix-lab', title: 'Prefijo', desc: 'Prefijo personalizado' },
] as const;

const ARTBOARD_GAP = 64;

interface ArtboardRuntime {
  el: HTMLElement;
  headEl: HTMLElement;
  dimsEl: HTMLElement;
  wcEl: HTMLElement;
  healthEl: HTMLElement;
  bodyEl: HTMLElement;
  screenEl: HTMLElement;
  iframe: HTMLIFrameElement;
  gridEl: HTMLElement;
  inspectEl: HTMLElement;
  guidesEl: HTMLElement;
  ready: boolean;
  frameKind: 'story' | 'docs';
  audit: AuditReport | null;
}

// ============================================================================
// Application State
// ============================================================================
let studioTheme: StudioTheme = 'dark';
let leftTab: 'scenes' | 'components' | 'docs' = 'scenes';
let rightTab: 'design' | 'grid' | 'motion' | 'inspect' | 'qa' = 'design';
let selectedSpringKey = 'expressive.spatial.fast';
let lastFrameProbe: string = '';
let targetKind: 'story' | 'docs' = 'story';
let activeStoryId = 'scene-workspace';
let activeDocsPage = 'overview';
let previewMode: PreviewMode = 'all';
let knobState: KnobValues = {};
let globalTheme: GlobalThemeState = createDefaultGlobalTheme();
let gridSettings: GridSettings = createDefaultGridSettings();
let activeMatrixId = 'm3-4up';
let artboards: ArtboardConfig[] = [];
let activeArtboardId = '';
let toolMode: ToolMode = 'interact';
let spacePressed = false;
let camera: CameraState = { x: 40, y: 56, zoom: 0.75 };
let guidesByArtboard = new Map<string, RulerGuide[]>();
let runtimes = new Map<string, ArtboardRuntime>();
let hoveredInspect: { artboardId: string; el: InspectedElement } | null = null;
let pinnedInspect: { artboardId: string; el: InspectedElement } | null = null;
let highlightRectByArtboard = new Map<string, RectBox>();
let showIssuePins = false;
let showFocusOrder = false;
let syncScrollEnabled = false;
let issueCategoryFilter: AuditIssueCategory | 'all' = 'all';
let sweepRafId: number | null = null;
let batchRunning = false;
let batchCancelFlag = false;
let batchProgress = { done: 0, total: 0, label: '' };
let batchScope:
  | 'scenes'
  | 'docs'
  | 'all'
  | 'Acciones'
  | 'Contención'
  | 'Overlays'
  | 'Navegación'
  | 'Selección & Entradas'
  | 'Progreso & Media'
  | 'Pickers & Gestos'
  | 'Layout, Formas & Tema' = 'scenes';
let batchMatrixMode: 'responsive' | 'light-dark' | 'landscape' = 'responsive';
let batchStatusFilter: 'all' | 'pass' | 'warn' | 'fail' = 'all';
let batchResults: BatchQaRow[] = [];
let eventLog: string[] = [];
let artboardSeq = 0;
let guideSeq = 0;
/** Open modal counts reported by child artboard workbench iframes, keyed by their window. */
const artboardModalStates = new Map<Window, number>();
let labModalBridge: ReturnType<typeof initEmbeddedModalBridge> | null = null;

function pruneArtboardModalStates(): boolean {
  const active = new Set<Window>();
  for (const rt of runtimes.values()) {
    try {
      const win = rt.iframe.contentWindow;
      if (win) active.add(win);
    } catch {
      // ignore inaccessible frame
    }
  }
  let changed = false;
  for (const key of Array.from(artboardModalStates.keys())) {
    if (!active.has(key)) {
      artboardModalStates.delete(key);
      changed = true;
    }
  }
  return changed;
}

function getNestedModalCount(): number {
  pruneArtboardModalStates();
  let total = 0;
  for (const count of artboardModalStates.values()) total += count;
  return total;
}

function clearArtboardModalState(rt: ArtboardRuntime) {
  try {
    const win = rt.iframe.contentWindow;
    let changed = false;
    if (win && artboardModalStates.delete(win)) changed = true;
    if (pruneArtboardModalStates()) changed = true;
    if (changed) labModalBridge?.sync();
  } catch {
    // ignore cross-origin or unloading frame
  }
}

function dismissNestedArtboardModal(reason: ModalDismissReason): boolean {
  let target: Window | null = null;
  for (const rt of runtimes.values()) {
    try {
      const win = rt.iframe.contentWindow;
      if (win && (artboardModalStates.get(win) ?? 0) > 0) target = win;
    } catch {
      // ignore
    }
  }
  if (!target) return false;
  try {
    target.postMessage({ source: 'mn-docs', type: 'modal-dismiss', reason }, '*');
    return true;
  } catch {
    return false;
  }
}
let pointerClientX = -1;
let pointerClientY = -1;
let auditTimer: number | null = null;

const PREFS_KEY = 'moni-ui-lab-prefs-v2';
const DOCS_THEME_KEY = 'moni-ui-docs-theme-v2';
const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
const isDocsEmbed = new URLSearchParams(window.location.search).get('embed') === 'docs';

let disposeCatalogEnhancers: (() => void) | null = null;
let disposeLayerEnhancers: (() => void) | null = null;
let disposeRightEnhancers: (() => void) | null = null;

function setToggleButtonState(btn: HTMLButtonElement, pressed: boolean) {
  btn.setAttribute('aria-pressed', String(pressed));
  btn.setAttribute('data-mn-variant', pressed ? 'tonal' : 'outlined');
}

function syncTabListState(selector: string, key: 'leftTab' | 'rightTab', activeValue: string) {
  document.querySelectorAll<HTMLButtonElement>(selector).forEach((b) => {
    const active = b.dataset[key] === activeValue;
    b.setAttribute('aria-selected', String(active));
    b.setAttribute('tabindex', active ? '0' : '-1');
  });
}

function setRightPanelHtml(html: string) {
  disposeRightEnhancers?.();
  disposeRightEnhancers = null;
  rightBodyEl.innerHTML = html;
  disposeRightEnhancers = enhanceAll(rightBodyEl);
}

function renderM3SelectField(
  id: string,
  label: string,
  optionsHtml: string,
  opts?: { disabled?: boolean; extraClass?: string; extraStyle?: string; ariaLabel?: string },
): string {
  const cls = `mn-field${opts?.extraClass ? ` ${opts.extraClass}` : ''}${label ? '' : ' lab-field-no-label'}`;
  const styleAttr = opts?.extraStyle ? ` style="${opts.extraStyle}"` : '';
  const ariaAttr = opts?.ariaLabel ? ` aria-label="${escapeHtml(opts.ariaLabel)}"` : '';
  const disAttr = opts?.disabled ? ' disabled' : '';
  return `<div class="${cls}"${styleAttr}><div class="mn-field-box"><select id="${id}" class="mn-field-input"${ariaAttr}${disAttr}>${optionsHtml}</select>${label ? `<label class="mn-field-label" for="${id}">${escapeHtml(label)}</label>` : ''}</div></div>`;
}

function resolveThemeHex(seed: string): string {
  return HEX_COLOR_RE.test(seed) ? seed.toUpperCase() : '#6750A4';
}

function applyStudioTheme() {
  const safeSeed = resolveThemeHex(globalTheme.seed);
  document.documentElement.setAttribute('data-lab-theme', studioTheme);
  document.documentElement.setAttribute('data-mn-scheme', studioTheme);
  btnStudioTheme.textContent = studioTheme === 'dark' ? '☀' : '☾';
  applyTheme({
    seed: safeSeed,
    variant: globalTheme.variant,
    contrast: 'standard',
    scheme: studioTheme,
  });
  drawRulers();
}

function resolveCssColor(varName: string, fallback: string): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  if (!raw) return fallback;
  if (raw.startsWith('light-dark(') && raw.endsWith(')')) {
    const inner = raw.slice('light-dark('.length, -1);
    let depth = 0;
    let splitIdx = -1;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        splitIdx = i;
        break;
      }
    }
    if (splitIdx !== -1) {
      const lightVal = inner.slice(0, splitIdx).trim();
      const darkVal = inner.slice(splitIdx + 1).trim();
      const picked = studioTheme === 'dark' ? darkVal : lightVal;
      if (picked && !picked.startsWith('var(') && !picked.startsWith('color-mix(')) return picked;
    }
    return fallback;
  }
  if (raw.startsWith('var(') || raw.startsWith('color-mix(')) return fallback;
  return raw;
}
function savePrefs() {
  try {
    localStorage.setItem(
      PREFS_KEY,
      JSON.stringify({
        studioTheme,
        gridVisible: gridSettings.visible,
        rulers: gridSettings.rulers,
        syncScrollEnabled,
        safeArea: globalTheme.safeArea,
        forcedColors: globalTheme.forcedColors,
        prefixPreview: globalTheme.prefixPreview,
      }),
    );
  } catch {
    // ignore storage errors
  }
}
function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY) ?? localStorage.getItem('moni-ui-lab-prefs-v1');
    if (!raw) return;
    const p = JSON.parse(raw) as Record<string, unknown>;
    if (p.studioTheme === 'light' || p.studioTheme === 'dark') studioTheme = p.studioTheme;
    if (typeof p.gridVisible === 'boolean') gridSettings.visible = p.gridVisible;
    if (typeof p.rulers === 'boolean') gridSettings.rulers = p.rulers;
    if (typeof p.syncScrollEnabled === 'boolean') syncScrollEnabled = p.syncScrollEnabled;
    if (typeof p.safeArea === 'string' && p.safeArea in SAFE_AREA_INSETS) {
      globalTheme.safeArea = p.safeArea as SafeAreaPreset;
    }
    if (typeof p.forcedColors === 'boolean') globalTheme.forcedColors = p.forcedColors;
    if (p.prefixPreview === 'mn' || p.prefixPreview === 'acme') globalTheme.prefixPreview = p.prefixPreview;
  } catch {
    // ignore malformed storage
  }
}

// ============================================================================
// DOM References
// ============================================================================
const appEl = document.getElementById('lab-app')!;
const workspaceEl = document.getElementById('lab-workspace')!;
const viewportEl = document.getElementById('lab-viewport')!;
const worldEl = document.getElementById('lab-world')!;
const rulerCornerEl = document.getElementById('lab-ruler-corner')!;
const rulerXCanvas = document.getElementById('lab-ruler-x') as HTMLCanvasElement;
const rulerYCanvas = document.getElementById('lab-ruler-y') as HTMLCanvasElement;

const catalogEl = document.getElementById('lab-catalog')!;
const searchEl = document.getElementById('inp-catalog-search') as HTMLInputElement;
const layerListEl = document.getElementById('lab-layer-list')!;
const abCountEl = document.getElementById('lbl-ab-count')!;
const rightBodyEl = document.getElementById('lab-right-body')!;

const matrixSel = document.getElementById('sel-matrix') as HTMLSelectElement;
const zoomSel = document.getElementById('sel-zoom') as HTMLSelectElement;
const hudTargetEl = document.getElementById('hud-target-name')!;
const hudZoomEl = document.getElementById('hud-zoom-readout')!;
const resizeHudEl = document.getElementById('lab-resize-hud')!;

const btnGridToggle = document.getElementById('btn-grid-toggle') as HTMLButtonElement;
const btnFocusOrder = document.getElementById('btn-focus-order') as HTMLButtonElement;
const btnSyncScroll = document.getElementById('btn-sync-scroll') as HTMLButtonElement;
const btnSweep = document.getElementById('btn-sweep') as HTMLButtonElement;
const btnStudioTheme = document.getElementById('btn-studio-theme') as HTMLButtonElement;
const btnToggleLeft = document.getElementById('btn-toggle-left') as HTMLButtonElement;
const btnToggleRight = document.getElementById('btn-toggle-right') as HTMLButtonElement;

// ============================================================================
// Helpers
// ============================================================================
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

function getStoryById(id: string): ComponentStory {
  return ALL_STORIES.find((s) => s.id === id) ?? ALL_STORIES[0]!;
}

function defaultKnobsFor(story: ComponentStory): KnobValues {
  const out: KnobValues = {};
  for (const k of story.knobs ?? []) out[k.key] = k.defaultValue;
  return out;
}

function getActiveArtboard(): ArtboardConfig | undefined {
  return artboards.find((a) => a.id === activeArtboardId) ?? artboards[0];
}

function showToast(message: string) {
  showSnackbar(message, { durationMs: 2200, position: 'top', immediate: true });
}

function pushLog(line: string) {
  eventLog.unshift(line);
  if (eventLog.length > 30) eventLog.pop();
  if (rightTab === 'inspect') {
    const el = document.getElementById('lab-event-log-box');
    if (el) el.innerHTML = eventLog.slice(0, 12).map((l) => `<div>${escapeHtml(l)}</div>`).join('');
  }
}

function getArtboardWorldX(id: string): number {
  let x = 0;
  for (const ab of artboards) {
    if (ab.id === id) return x;
    x += ab.width + (ab.deviceChrome ? 24 : 0) + ARTBOARD_GAP;
  }
  return 0;
}

function getWorldBounds() {
  if (!artboards.length) return { minX: 0, minY: 0, maxX: 400, maxY: 800 };
  let x = 0;
  let maxH = 0;
  for (let i = 0; i < artboards.length; i++) {
    const ab = artboards[i]!;
    const chromePad = ab.deviceChrome ? 24 : 0;
    const w = ab.width + chromePad;
    const h = ab.height + chromePad;
    x += w + (i < artboards.length - 1 ? ARTBOARD_GAP : 0);
    if (h > maxH) maxH = h;
  }
  return { minX: -20, minY: -44, maxX: x + 20, maxY: maxH + 24 };
}

function getIframeBridge(rt: ArtboardRuntime): WorkbenchBridgeHandle | null {
  try {
    const win = rt.iframe.contentWindow as unknown as { __WB__?: WorkbenchBridgeHandle } | null;
    return win?.__WB__ ?? null;
  } catch {
    return null;
  }
}

function buildIframeUrl(ab: ArtboardConfig): string {
  const scheme = ab.override?.scheme ?? globalTheme.scheme;
  const dir = ab.override?.dir ?? globalTheme.dir;
  const contrast = ab.override?.contrast ?? globalTheme.contrast;
  const density = ab.override?.density ?? globalTheme.density;
  const textScale = ab.override?.textScale ?? globalTheme.textScale;

  if (targetKind === 'docs') {
    return `./index.html#${activeDocsPage}`;
  }

  const p = new URLSearchParams({
    comp: activeStoryId,
    isolate: '1',
    embed: 'lab',
    artboard: ab.id,
    mode: previewMode,
    scheme,
    contrast,
    variant: globalTheme.variant,
    motion: globalTheme.motion,
    speed: globalTheme.motionSpeed,
    dir,
    density,
    textScale,
    overlay: globalTheme.overlay,
    seed: globalTheme.seed,
  });
  return `./workbench.html?${p.toString()}`;
}

function syncArtboard(ab: ArtboardConfig, forceReload = false) {
  const rt = runtimes.get(ab.id);
  if (!rt) return;

  const scheme = ab.override?.scheme ?? globalTheme.scheme;
  const dir = ab.override?.dir ?? globalTheme.dir;
  const contrast = ab.override?.contrast ?? globalTheme.contrast;
  const density = ab.override?.density ?? globalTheme.density;
  const textScale = ab.override?.textScale ?? globalTheme.textScale;

  workspaceEl.setAttribute('data-vision', globalTheme.vision);

  if (forceReload || rt.frameKind !== targetKind) {
    rt.ready = false;
    rt.frameKind = targetKind;
    rt.iframe.src = buildIframeUrl(ab);
    return;
  }

  if (targetKind === 'docs') {
    try {
      const win = rt.iframe.contentWindow;
      const doc = rt.iframe.contentDocument;
      if (win && doc) {
        if (win.location.hash !== `#${activeDocsPage}`) {
          win.location.hash = `#${activeDocsPage}`;
        }
        const docEl = doc.documentElement;
        docEl.setAttribute('data-mn-scheme', scheme);
        docEl.setAttribute('data-mn-contrast', contrast);
        docEl.setAttribute('data-mn-motion', globalTheme.motion === 'standard' ? 'standard' : 'expressive');
        docEl.setAttribute('dir', dir);
        docEl.setAttribute('data-mn-density', density);
        docEl.style.fontSize = textScale === '1' ? '' : `${Math.round(Number(textScale) * 100)}%`;

        let styleEl = doc.getElementById('moni-ui-lab-docs-theme') as HTMLStyleElement | null;
        if (!styleEl) {
          styleEl = doc.createElement('style');
          styleEl.id = 'moni-ui-lab-docs-theme';
          doc.head.appendChild(styleEl);
        }
        const reducedCss =
          globalTheme.motion === 'reduced'
            ? '\n*,*::before,*::after{animation-duration:0.001ms !important;transition-duration:0.001ms !important;}'
            : '';
        styleEl.textContent =
          generateThemeCss({
            seed: globalTheme.seed,
            variant: globalTheme.variant,
            contrast,
          }) + reducedCss;
      }
    } catch {
      // ignore while loading
    }
    scheduleAudit();
    return;
  }

  const bridge = getIframeBridge(rt);
  if (bridge) {
    const payload: WorkbenchSyncPayload = {
      comp: activeStoryId,
      mode: previewMode,
      knobs: knobState,
      seed: globalTheme.seed,
      variant: globalTheme.variant,
      scheme,
      contrast,
      motion: globalTheme.motion,
      motionSpeed: globalTheme.motionSpeed,
      dir,
      density,
      textScale,
      overlay: globalTheme.overlay,
      safeArea: globalTheme.safeArea,
      forcedColors: globalTheme.forcedColors,
      stateMatrix: globalTheme.stateMatrix,
      prefixPreview: globalTheme.prefixPreview,
    };
    bridge.syncLabState(payload);
    renderArtboardOverlays(ab, rt);
    scheduleAudit();
  }
}

function syncAllArtboards(forceReload = false) {
  for (const ab of artboards) syncArtboard(ab, forceReload);
}

// ============================================================================
// Camera, Transform & High-DPI Pixel Rulers
// ============================================================================
function applyCameraTransform() {
  worldEl.style.transform = `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.zoom})`;

  const pct = Math.round(camera.zoom * 100);
  hudZoomEl.textContent = `${pct}%`;

  // Sync zoom select (add custom option or pick closest)
  let matched = false;
  for (const opt of Array.from(zoomSel.options)) {
    if (Math.abs(Number(opt.value) - camera.zoom) < 0.015) {
      zoomSel.value = opt.value;
      matched = true;
      break;
    }
  }
  if (!matched) {
    let dyn = zoomSel.querySelector<HTMLOptionElement>('option[data-custom-zoom]');
    if (!dyn) {
      dyn = document.createElement('option');
      dyn.dataset.customZoom = '1';
      zoomSel.appendChild(dyn);
    }
    dyn.value = String(camera.zoom);
    dyn.textContent = `${pct}%`;
    zoomSel.value = dyn.value;
  }

  // Keep artboard header labels readable even when zoomed out, without colliding across sibling artboards
  const headScale = Math.min(2.2, Math.max(0.75, 1 / Math.max(0.45, camera.zoom)));
  for (const ab of artboards) {
    const rt = runtimes.get(ab.id);
    if (!rt) continue;
    const maxScaleForWidth = (ab.width + ARTBOARD_GAP - 16) / 290;
    const abScale = Math.min(headScale, Math.max(0.75, maxScaleForWidth));
    rt.headEl.style.setProperty('--_head-scale', abScale.toFixed(3));
    renderArtboardOverlays(ab, rt);
  }

  drawRulers();
}

function drawRulers() {
  if (!gridSettings.rulers) return;
  const activeAb = getActiveArtboard();
  const originWorldX = activeAb ? getArtboardWorldX(activeAb.id) + (activeAb.deviceChrome ? 12 : 0) : 0;
  const originWorldY = activeAb && activeAb.deviceChrome ? 12 : 0;

  const originScreenX = originWorldX * camera.zoom + camera.x;
  const originScreenY = originWorldY * camera.zoom + camera.y;

  const dpr = window.devicePixelRatio || 1;
  const isDark = studioTheme === 'dark';
  const bg = resolveCssColor('--mn-color-surface-container', isDark ? '#211f26' : '#f3edf7');
  const tickCol = resolveCssColor('--mn-color-outline-variant', isDark ? '#49454f' : '#cac4d0');
  const textCol = resolveCssColor('--mn-color-on-surface-variant', isDark ? '#cac4d0' : '#49454f');
  const accent = resolveCssColor('--mn-color-primary', isDark ? '#d0bcff' : '#6750a4');

  const vpRect = viewportEl.getBoundingClientRect();

  // Horizontal Top Ruler
  const rxW = Math.max(1, Math.floor(rulerXCanvas.clientWidth));
  const rxH = Math.max(1, Math.floor(rulerXCanvas.clientHeight));
  if (rulerXCanvas.width !== Math.round(rxW * dpr) || rulerXCanvas.height !== Math.round(rxH * dpr)) {
    rulerXCanvas.width = Math.round(rxW * dpr);
    rulerXCanvas.height = Math.round(rxH * dpr);
  }
  const ctxX = rulerXCanvas.getContext('2d');
  if (ctxX) {
    ctxX.save();
    ctxX.scale(dpr, dpr);
    ctxX.fillStyle = bg;
    ctxX.fillRect(0, 0, rxW, rxH);

    // Highlight active artboard span on ruler (M3E primary tint)
    if (activeAb) {
      const spanStart = originScreenX;
      const spanW = activeAb.width * camera.zoom;
      ctxX.save();
      ctxX.globalAlpha = isDark ? 0.16 : 0.12;
      ctxX.fillStyle = accent;
      ctxX.fillRect(spanStart, 0, spanW, rxH);
      ctxX.restore();
    }

    const { ticks } = computeRulerTicks(camera.zoom, originScreenX, rxW);
    ctxX.strokeStyle = tickCol;
    ctxX.fillStyle = textCol;
    ctxX.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace';
    ctxX.beginPath();
    for (const t of ticks) {
      const x = Math.round(t.screenPos) + 0.5;
      const h = t.major ? 10 : 5;
      ctxX.moveTo(x, rxH - h);
      ctxX.lineTo(x, rxH);
      if (t.major && t.label !== undefined) {
        ctxX.fillText(t.label, x + 3, 10);
      }
    }
    ctxX.stroke();

    // Pointer cursor hairline
    if (pointerClientX >= vpRect.left && pointerClientX <= vpRect.right) {
      const px = pointerClientX - vpRect.left;
      ctxX.strokeStyle = accent;
      ctxX.beginPath();
      ctxX.moveTo(px + 0.5, 0);
      ctxX.lineTo(px + 0.5, rxH);
      ctxX.stroke();
    }
    ctxX.restore();
  }

  // Vertical Left Ruler
  const ryW = Math.max(1, Math.floor(rulerYCanvas.clientWidth));
  const ryH = Math.max(1, Math.floor(rulerYCanvas.clientHeight));
  if (rulerYCanvas.width !== Math.round(ryW * dpr) || rulerYCanvas.height !== Math.round(ryH * dpr)) {
    rulerYCanvas.width = Math.round(ryW * dpr);
    rulerYCanvas.height = Math.round(ryH * dpr);
  }
  const ctxY = rulerYCanvas.getContext('2d');
  if (ctxY) {
    ctxY.save();
    ctxY.scale(dpr, dpr);
    ctxY.fillStyle = bg;
    ctxY.fillRect(0, 0, ryW, ryH);

    if (activeAb) {
      const spanStart = originScreenY;
      const spanH = activeAb.height * camera.zoom;
      ctxY.save();
      ctxY.globalAlpha = isDark ? 0.16 : 0.12;
      ctxY.fillStyle = accent;
      ctxY.fillRect(0, spanStart, ryW, spanH);
      ctxY.restore();
    }

    const { ticks } = computeRulerTicks(camera.zoom, originScreenY, ryH);
    ctxY.strokeStyle = tickCol;
    ctxY.fillStyle = textCol;
    ctxY.font = '500 9.5px "JetBrains Mono", ui-monospace, monospace';
    ctxY.beginPath();
    for (const t of ticks) {
      const y = Math.round(t.screenPos) + 0.5;
      const w = t.major ? 10 : 5;
      ctxY.moveTo(ryW - w, y);
      ctxY.lineTo(ryW, y);
      if (t.major && t.label !== undefined) {
        ctxY.save();
        ctxY.translate(10, y + 3);
        ctxY.rotate(-Math.PI / 2);
        ctxY.fillText(t.label, 0, 0);
        ctxY.restore();
      }
    }
    ctxY.stroke();

    if (pointerClientY >= vpRect.top && pointerClientY <= vpRect.bottom) {
      const py = pointerClientY - vpRect.top;
      ctxY.strokeStyle = accent;
      ctxY.beginPath();
      ctxY.moveTo(0, py + 0.5);
      ctxY.lineTo(ryW, py + 0.5);
      ctxY.stroke();
    }
    ctxY.restore();
  }
}

function fitAllArtboards() {
  const rect = viewportEl.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;
  camera = fitBoundsToViewport(getWorldBounds(), rect.width, rect.height, 56);
  applyCameraTransform();
}

function resetZoom100() {
  const rect = viewportEl.getBoundingClientRect();
  const activeAb = getActiveArtboard();
  if (activeAb) {
    const wx = getArtboardWorldX(activeAb.id) + activeAb.width / 2;
    const wy = activeAb.height / 2;
    camera = {
      zoom: 1,
      x: Math.round(rect.width / 2 - wx),
      y: Math.round(Math.max(48, rect.height / 2 - wy)),
    };
  } else {
    camera = { x: 40, y: 56, zoom: 1 };
  }
  applyCameraTransform();
}

function zoomAroundCenter(nextZoom: number) {
  const rect = viewportEl.getBoundingClientRect();
  camera = zoomAtPoint(camera, nextZoom, rect.width / 2, rect.height / 2);
  applyCameraTransform();
}

// ============================================================================
// Artboard Rendering, Layout & Overlays
// ============================================================================
function renderArtboardOverlays(ab: ArtboardConfig, rt: ArtboardRuntime) {
  rt.gridEl.innerHTML =
    buildGridOverlaySvg(ab.width, ab.height, gridSettings, camera.zoom, ab.id) +
    buildSafeAreaOverlaySvg(ab.width, ab.height, globalTheme.safeArea);

  const guides = guidesByArtboard.get(ab.id) ?? [];
  rt.guidesEl.innerHTML = buildGuidesMarkup(guides, camera.zoom);

  const hovered = hoveredInspect?.artboardId === ab.id ? hoveredInspect.el : null;
  const pinned = pinnedInspect?.artboardId === ab.id ? pinnedInspect.el : null;
  const hl = highlightRectByArtboard.get(ab.id) ?? null;

  rt.inspectEl.innerHTML = buildInspectOverlaySvg({
    width: ab.width,
    height: ab.height,
    zoom: camera.zoom,
    hovered,
    pinned,
    highlightRect: hl,
    issues: rt.audit?.issues ?? [],
    showIssuePins,
    focusOrder: rt.audit?.focusOrder ?? [],
    showFocusOrder,
  });
}

function updateArtboardGeometry(ab: ArtboardConfig, rt: ArtboardRuntime) {
  const x = getArtboardWorldX(ab.id);
  rt.el.style.left = `${x}px`;
  rt.el.toggleAttribute('data-chrome', ab.deviceChrome);
  rt.el.classList.toggle('is-active', ab.id === activeArtboardId);
  rt.screenEl.style.width = `${ab.width}px`;
  rt.screenEl.style.height = `${ab.height}px`;
  rt.iframe.style.width = `${ab.width}px`;
  rt.iframe.style.height = `${ab.height}px`;

  const wc = getWindowSizeClass(ab.width);
  const spec = M3_WINDOW_CLASS_SPECS[wc];
  const colSpec = resolveColumnGrid(ab.width, gridSettings.columns);
  rt.dimsEl.textContent = `${ab.width} × ${ab.height} · ${colSpec.columns}c`;
  rt.wcEl.textContent = spec.label;
  rt.wcEl.style.background = spec.badgeColor;

  renderArtboardOverlays(ab, rt);
}

function layoutAllArtboards() {
  for (const ab of artboards) {
    const rt = runtimes.get(ab.id);
    if (rt) updateArtboardGeometry(ab, rt);
  }
  drawRulers();
  renderLayerList();
}

function updateHealthBadge(ab: ArtboardConfig, rt: ArtboardRuntime) {
  const rep = rt.audit;
  if (!rep) {
    rt.healthEl.textContent = '…';
    rt.healthEl.className = 'lab-ab-health';
    return;
  }
  const errors = rep.issues.filter((i) => i.severity === 'error').length;
  const warns = rep.issues.filter((i) => i.severity === 'warning').length;
  if (errors > 0) {
    rt.healthEl.textContent = `${rep.score} · ✕${errors}`;
    rt.healthEl.className = 'lab-ab-health is-err';
    rt.healthEl.title = `Score ${rep.score}/100 · ${errors} errores, ${warns} advertencias (clic para ver QA)`;
  } else if (warns > 0) {
    rt.healthEl.textContent = `${rep.score} · ⚠${warns}`;
    rt.healthEl.className = 'lab-ab-health is-warn';
    rt.healthEl.title = `Score ${rep.score}/100 · ${warns} advertencias (clic para ver QA)`;
  } else {
    rt.healthEl.textContent = `${rep.score} ✓`;
    rt.healthEl.className = 'lab-ab-health is-ok';
    rt.healthEl.title = `Score 100/100 · 0 overflow · ${rep.interactiveCount} controles · ${rep.focusOrder.length} tab stops`;
  }
}

function createArtboardNode(ab: ArtboardConfig): ArtboardRuntime {
  const el = document.createElement('div');
  el.className = 'lab-artboard';
  el.dataset.artboardId = ab.id;

  const overrideTags: string[] = [];
  if (ab.override?.scheme) overrideTags.push(ab.override.scheme.toUpperCase());
  if (ab.override?.dir) overrideTags.push(ab.override.dir.toUpperCase());
  if (ab.override?.contrast) overrideTags.push(ab.override.contrast);
  if (ab.override?.density) overrideTags.push(`d:${ab.override.density}`);
  if (ab.override?.textScale && ab.override.textScale !== '1') {
    overrideTags.push(`${Math.round(Number(ab.override.textScale) * 100)}%`);
  }

  el.innerHTML = `
    <div class="lab-artboard-head" data-ab-select>
      <span class="lab-ab-title">${escapeHtml(ab.label)}</span>
      <span class="lab-ab-dims"></span>
      <span class="lab-wc-pill"></span>
      ${overrideTags.length ? `<span class="lab-ab-override">${escapeHtml(overrideTags.join(' · '))}</span>` : ''}
      <span class="lab-ab-health" data-ab-audit-jump>…</span>
    </div>
    <div class="lab-artboard-body">
      <div class="lab-artboard-screen">
        <iframe class="lab-artboard-iframe" title="${escapeHtml(ab.label)}" loading="eager"></iframe>
        <div class="lab-grid-layer"></div>
        <div class="lab-artboard-shield" data-ab-shield="${ab.id}"></div>
        <div class="lab-inspect-layer"></div>
        <div class="lab-guides-layer" data-ab-guides="${ab.id}"></div>
      </div>
      <div class="lab-resize-r" data-resize="r" title="Arrastra para cambiar ancho (Alt = sin imán)"></div>
      <div class="lab-resize-b" data-resize="b" title="Arrastra para cambiar alto"></div>
      <div class="lab-resize-br" data-resize="br" title="Arrastra para cambiar ancho y alto"></div>
    </div>
  `;

  const headEl = el.querySelector<HTMLElement>('.lab-artboard-head')!;
  const dimsEl = el.querySelector<HTMLElement>('.lab-ab-dims')!;
  const wcEl = el.querySelector<HTMLElement>('.lab-wc-pill')!;
  const healthEl = el.querySelector<HTMLElement>('.lab-ab-health')!;
  const bodyEl = el.querySelector<HTMLElement>('.lab-artboard-body')!;
  const screenEl = el.querySelector<HTMLElement>('.lab-artboard-screen')!;
  const iframe = el.querySelector<HTMLIFrameElement>('.lab-artboard-iframe')!;
  const gridEl = el.querySelector<HTMLElement>('.lab-grid-layer')!;
  const inspectEl = el.querySelector<HTMLElement>('.lab-inspect-layer')!;
  const guidesEl = el.querySelector<HTMLElement>('.lab-guides-layer')!;
  const shieldEl = el.querySelector<HTMLElement>('.lab-artboard-shield')!;

  const rt: ArtboardRuntime = {
    el,
    headEl,
    dimsEl,
    wcEl,
    healthEl,
    bodyEl,
    screenEl,
    iframe,
    gridEl,
    inspectEl,
    guidesEl,
    ready: false,
    frameKind: targetKind,
    audit: null,
  };

  headEl.addEventListener('click', (e) => {
    selectActiveArtboard(ab.id);
    if ((e.target as Element).closest('[data-ab-audit-jump]')) {
      setRightTab('inspect');
      runAuditForArtboard(ab.id);
    }
  });

  // Resize handles (right, bottom, corner)
  el.querySelectorAll<HTMLElement>('[data-resize]').forEach((handle) => {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      selectActiveArtboard(ab.id);
      const axis = handle.dataset.resize as 'r' | 'b' | 'br';
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = ab.width;
      const startH = ab.height;
      workspaceEl.setAttribute('data-shield', 'active');

      const onMove = (ev: PointerEvent) => {
        const dx = (ev.clientX - startX) / camera.zoom;
        const dy = (ev.clientY - startY) / camera.zoom;
        let snappedTo: number | null = null;

        if (axis === 'r' || axis === 'br') {
          const rawW = Math.max(280, Math.min(2400, startW + dx));
          if (!ev.altKey) {
            const snap = snapToBreakpoints(rawW, M3_BREAKPOINT_SNAPS, 10 / Math.max(0.5, camera.zoom));
            ab.width = snap.value;
            snappedTo = snap.snappedTo;
          } else {
            ab.width = Math.round(rawW);
          }
        }
        if (axis === 'b' || axis === 'br') {
          ab.autoHeight = false;
          ab.height = Math.max(300, Math.min(2400, Math.round(startH + dy)));
        }

        layoutAllArtboards();

        const wc = getWindowSizeClass(ab.width);
        const spec = M3_WINDOW_CLASS_SPECS[wc];
        const wInp = rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-w');
        const hInp = rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-h');
        const wcBadge = rightBodyEl.querySelector<HTMLElement>('#rp-ab-wc');
        if (wInp) wInp.value = String(ab.width);
        if (hInp) hInp.value = String(ab.height);
        if (wcBadge) {
          wcBadge.textContent = spec.label;
          wcBadge.style.background = spec.badgeColor;
        }
        resizeHudEl.hidden = false;
        resizeHudEl.classList.toggle('is-snapped', snappedTo !== null);
        resizeHudEl.textContent = `${ab.width} × ${ab.height} · ${spec.label.toUpperCase()} (${spec.columns}c)${snappedTo ? ' · SNAP' : ''}`;
        resizeHudEl.style.left = `${ev.clientX + 14}px`;
        resizeHudEl.style.top = `${ev.clientY + 14}px`;
      };

      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        workspaceEl.removeAttribute('data-shield');
        resizeHudEl.hidden = true;
        renderRightPanel();
        scheduleAudit(160);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    });
  });

  // Inspect hover & click via shield (when tool === 'inspect')
  shieldEl.addEventListener('pointermove', (e) => {
    if (toolMode !== 'inspect' || spacePressed) return;
    const rect = screenEl.getBoundingClientRect();
    const localX = (e.clientX - rect.left) / camera.zoom;
    const localY = (e.clientY - rect.top) / camera.zoom;
    const info = inspectInArtboard(rt, localX, localY);
    if (info) {
      hoveredInspect = { artboardId: ab.id, el: info };
    } else {
      hoveredInspect = null;
    }
    renderArtboardOverlays(ab, rt);
  });

  shieldEl.addEventListener('pointerleave', () => {
    if (hoveredInspect?.artboardId === ab.id) {
      hoveredInspect = null;
      renderArtboardOverlays(ab, rt);
    }
  });

  shieldEl.addEventListener('click', (e) => {
    if (toolMode !== 'inspect' || spacePressed) return;
    e.stopPropagation();
    selectActiveArtboard(ab.id);
    const rect = screenEl.getBoundingClientRect();
    const localX = (e.clientX - rect.left) / camera.zoom;
    const localY = (e.clientY - rect.top) / camera.zoom;
    const info = inspectInArtboard(rt, localX, localY);
    pinnedInspect = info ? { artboardId: ab.id, el: info } : null;
    renderArtboardOverlays(ab, rt);
    setRightTab('inspect');
    renderRightPanel();
  });

  // Custom Guide dragging & double-click deletion
  guidesEl.addEventListener('pointerdown', (e) => {
    const guideNode = (e.target as Element).closest<HTMLElement>('[data-guide-id]');
    if (!guideNode || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    selectActiveArtboard(ab.id);
    const gid = guideNode.dataset.guideId!;
    const list = guidesByArtboard.get(ab.id) ?? [];
    const guide = list.find((g) => g.id === gid);
    if (!guide) return;

    workspaceEl.setAttribute('data-shield', 'active');
    guideNode.classList.add('is-dragging');
    const rect = screenEl.getBoundingClientRect();

    const onMove = (ev: PointerEvent) => {
      const raw = guide.axis === 'x' ? (ev.clientX - rect.left) / camera.zoom : (ev.clientY - rect.top) / camera.zoom;
      const max = guide.axis === 'x' ? ab.width : ab.height;
      guide.position = Math.max(0, Math.min(max, snapValue(raw, gridSettings.snapStep, gridSettings.snapToGrid && !ev.altKey)));
      renderArtboardOverlays(ab, rt);
      resizeHudEl.hidden = false;
      resizeHudEl.classList.remove('is-snapped');
      resizeHudEl.textContent = `${guide.axis.toUpperCase()} = ${guide.position}px`;
      resizeHudEl.style.left = `${ev.clientX + 12}px`;
      resizeHudEl.style.top = `${ev.clientY + 12}px`;
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      workspaceEl.removeAttribute('data-shield');
      resizeHudEl.hidden = true;
      if (rightTab === 'grid') renderRightPanel();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  guidesEl.addEventListener('dblclick', (e) => {
    const guideNode = (e.target as Element).closest<HTMLElement>('[data-guide-id]');
    if (!guideNode) return;
    e.stopPropagation();
    const gid = guideNode.dataset.guideId!;
    const list = guidesByArtboard.get(ab.id) ?? [];
    guidesByArtboard.set(
      ab.id,
      list.filter((g) => g.id !== gid),
    );
    renderArtboardOverlays(ab, rt);
    if (rightTab === 'grid') renderRightPanel();
  });

  iframe.addEventListener('load', () => {
    rt.ready = true;
    clearArtboardModalState(rt);
    syncArtboard(ab, false);
    if (targetKind === 'docs') {
      try {
        const iwin = rt.iframe.contentWindow;
        iwin?.addEventListener(
          'wheel',
          (ev) => {
            if (ev.ctrlKey || ev.metaKey) {
              ev.preventDefault();
              const vpRect = viewportEl.getBoundingClientRect();
              const screenRect = rt.screenEl.getBoundingClientRect();
              const anchorX = screenRect.left - vpRect.left + ev.clientX * camera.zoom;
              const anchorY = screenRect.top - vpRect.top + ev.clientY * camera.zoom;
              camera = zoomAtPoint(camera, camera.zoom * Math.exp(-ev.deltaY * 0.0022), anchorX, anchorY);
              applyCameraTransform();
            }
          },
          { passive: false },
        );
      } catch {
        // ignore if inaccessible
      }
    }
    if (ab.autoHeight) applyAutoHeight(ab, rt);
    scheduleAudit(260);
  });

  iframe.src = buildIframeUrl(ab);
  worldEl.appendChild(el);
  return rt;
}

function applyAutoHeight(ab: ArtboardConfig, rt: ArtboardRuntime) {
  if (!ab.autoHeight) return;
  try {
    const bridge = getIframeBridge(rt);
    const nextH = bridge
      ? bridge.getContentHeight()
      : Math.max(320, rt.iframe.contentDocument?.documentElement.scrollHeight ?? ab.height);
    if (Math.abs(nextH - ab.height) > 4) {
      ab.height = Math.min(2400, Math.max(320, nextH));
      layoutAllArtboards();
    }
  } catch {
    // ignore
  }
}

function rebuildArtboards(configs: readonly Omit<ArtboardConfig, 'id'>[], autoFit = true) {
  worldEl.innerHTML = '';
  runtimes.clear();
  artboardModalStates.clear();
  labModalBridge?.sync();
  guidesByArtboard.clear();
  highlightRectByArtboard.clear();
  hoveredInspect = null;
  pinnedInspect = null;

  artboards = configs.map((c) => ({
    ...c,
    id: `ab-${++artboardSeq}`,
  }));
  activeArtboardId = artboards[0]?.id ?? '';

  for (const ab of artboards) {
    const rt = createArtboardNode(ab);
    runtimes.set(ab.id, rt);
  }

  layoutAllArtboards();
  renderRightPanel();
  if (autoFit) {
    requestAnimationFrame(() => fitAllArtboards());
  }
}

function addArtboard(presetIdx?: number) {
  const cycleOrder = [1, 4, 6, 8, 10, 0]; // 360, 600, 840, 1280, 1680, 320
  const chosenIdx =
    presetIdx ??
    cycleOrder.find((idx) => !artboards.some((a) => a.width === DEVICE_PRESETS[idx]!.width)) ??
    cycleOrder[artboards.length % cycleOrder.length]!;
  const preset = DEVICE_PRESETS[chosenIdx] ?? DEVICE_PRESETS[1]!;
  const ab: ArtboardConfig = {
    id: `ab-${++artboardSeq}`,
    label: preset.label,
    width: preset.width,
    height: preset.height,
    autoHeight: false,
    deviceChrome: preset.category === 'phone',
  };
  artboards.push(ab);
  const rt = createArtboardNode(ab);
  runtimes.set(ab.id, rt);
  activeArtboardId = ab.id;
  layoutAllArtboards();
  renderRightPanel();
  fitAllArtboards();
}

function removeArtboard(id: string) {
  if (artboards.length <= 1) {
    showToast('Debe permanecer al menos 1 artboard activo.');
    return;
  }
  const rt = runtimes.get(id);
  if (rt) clearArtboardModalState(rt);
  rt?.el.remove();
  runtimes.delete(id);
  guidesByArtboard.delete(id);
  highlightRectByArtboard.delete(id);
  artboards = artboards.filter((a) => a.id !== id);
  if (activeArtboardId === id) {
    activeArtboardId = artboards[0]?.id ?? '';
  }
  layoutAllArtboards();
  renderRightPanel();
}

function selectActiveArtboard(id: string) {
  if (activeArtboardId === id) return;
  activeArtboardId = id;
  for (const ab of artboards) {
    const rt = runtimes.get(ab.id);
    if (rt) rt.el.classList.toggle('is-active', ab.id === activeArtboardId);
  }
  drawRulers();
  renderLayerList();
  renderRightPanel();
}

// ============================================================================
// Inspection & QA Audit Engine
// ============================================================================
function inspectInArtboard(rt: ArtboardRuntime, x: number, y: number): InspectedElement | null {
  try {
    const bridge = getIframeBridge(rt);
    if (bridge) return bridge.inspectAt(x, y);
    if (rt.iframe.contentDocument && rt.iframe.contentWindow) {
      return inspectElementAtPoint(rt.iframe.contentDocument, rt.iframe.contentWindow, x, y);
    }
  } catch {
    // ignore cross-origin or unloading frame
  }
  return null;
}

function runAuditForArtboard(id: string): AuditReport | null {
  const ab = artboards.find((a) => a.id === id);
  const rt = runtimes.get(id);
  if (!ab || !rt) return null;
  try {
    const bridge = getIframeBridge(rt);
    const rep = bridge
      ? bridge.runAudit()
      : rt.iframe.contentDocument && rt.iframe.contentWindow
        ? runViewportAudit(rt.iframe.contentDocument, rt.iframe.contentWindow)
        : null;
    if (rep) {
      rt.audit = rep;
      updateHealthBadge(ab, rt);
      if (showIssuePins || showFocusOrder) renderArtboardOverlays(ab, rt);
      if ((rightTab === 'inspect' && id === activeArtboardId) || rightTab === 'qa') {
        renderRightPanel();
      }
      return rep;
    }
  } catch {
    // ignore while frame loads
  }
  return null;
}

function runAuditAll() {
  for (const ab of artboards) runAuditForArtboard(ab.id);
  if (rightTab === 'inspect' || rightTab === 'qa') renderRightPanel();
}

function scheduleAudit(delayMs = 280) {
  if (auditTimer !== null) window.clearTimeout(auditTimer);
  auditTimer = window.setTimeout(() => {
    auditTimer = null;
    runAuditAll();
  }, delayMs);
}

// ============================================================================
// Left Sidebar Catalog & Layer List
// ============================================================================
function renderCatalog() {
  const q = searchEl.value.trim().toLowerCase();
  let html = '';

  if (leftTab === 'scenes') {
    const list = SCENE_STORIES.filter(
      (s) => !q || s.title.toLowerCase().includes(q) || s.description.toLowerCase().includes(q) || s.id.includes(q),
    );
    for (const st of list) {
      const active = targetKind === 'story' && activeStoryId === st.id;
      html += `<button type="button" class="mn-nav-drawer-item" data-select-story="${st.id}" aria-current="${active ? 'page' : 'false'}" title="${escapeHtml(st.description)}"><span>${escapeHtml(st.title)}</span></button>`;
    }
  } else if (leftTab === 'components') {
    for (const cat of COMPONENT_CATEGORIES) {
      const items = ALL_STORIES.filter(
        (s) =>
          s.category === cat &&
          (!q || s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
      );
      if (!items.length) continue;
      html += `<div class="lab-cat-head">${escapeHtml(cat)}</div>`;
      for (const st of items) {
        const active = targetKind === 'story' && activeStoryId === st.id;
        html += `<button type="button" class="mn-nav-drawer-item" data-select-story="${st.id}" aria-current="${active ? 'page' : 'false'}" title="${escapeHtml(st.description)}"><span>${escapeHtml(st.title)}</span></button>`;
      }
    }
  } else {
    const list = DOCS_PAGES.filter((p) => !q || p.title.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    for (const p of list) {
      const active = targetKind === 'docs' && activeDocsPage === p.id;
      html += `<button type="button" class="mn-nav-drawer-item" data-select-docs="${p.id}" aria-current="${active ? 'page' : 'false'}" title="${escapeHtml(p.desc)}"><span>${escapeHtml(p.title)}</span></button>`;
    }
  }

  disposeCatalogEnhancers?.();
  disposeCatalogEnhancers = null;
  catalogEl.innerHTML = html || `<div style="padding:12px;color:var(--lab-text-muted)">Sin coincidencias.</div>`;
  disposeCatalogEnhancers = enhanceAll(catalogEl);
}

function renderLayerList() {
  abCountEl.textContent = String(artboards.length);
  disposeLayerEnhancers?.();
  disposeLayerEnhancers = null;
  layerListEl.innerHTML = artboards
    .map((ab) => {
      const active = ab.id === activeArtboardId;
      return `
        <div class="lab-layer-row">
          <button type="button" class="mn-nav-drawer-item lab-layer-btn" data-layer-ab="${ab.id}" aria-current="${active ? 'page' : 'false'}">
            <span class="lab-layer-name">${escapeHtml(ab.label)}</span>
            <span class="lab-layer-dim">${ab.width}×${ab.height}</span>
          </button>
          ${artboards.length > 1 ? `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" data-del-ab="${ab.id}" title="Eliminar artboard" aria-label="Eliminar ${escapeHtml(ab.label)}">×</button>` : ''}
        </div>
      `;
    })
    .join('');
  disposeLayerEnhancers = enhanceAll(layerListEl);
}

function selectTargetStory(id: string) {
  const story = getStoryById(id);
  const prevKind = targetKind;
  targetKind = 'story';
  activeStoryId = story.id;
  knobState = defaultKnobsFor(story);
  hudTargetEl.textContent = story.title;
  document.title = `${story.title} · Moni UI Lab`;
  pinnedInspect = null;
  hoveredInspect = null;
  highlightRectByArtboard.clear();
  renderCatalog();
  renderRightPanel();
  syncAllArtboards(prevKind !== 'story');
}

function selectTargetDocs(pageId: string) {
  const prevKind = targetKind;
  targetKind = 'docs';
  activeDocsPage = pageId;
  const page = DOCS_PAGES.find((p) => p.id === pageId) ?? DOCS_PAGES[0]!;
  hudTargetEl.textContent = page.title;
  document.title = `${page.title} · Moni UI Lab`;
  pinnedInspect = null;
  hoveredInspect = null;
  highlightRectByArtboard.clear();
  renderCatalog();
  renderRightPanel();
  syncAllArtboards(prevKind !== 'docs');
}

// ============================================================================
// Right Inspector Panel (Design & Theme · Grid & Guides · Inspect & QA)
// ============================================================================
function setRightTab(tab: 'design' | 'grid' | 'motion' | 'inspect' | 'qa') {
  rightTab = tab;
  syncTabListState('[data-right-tab]', 'rightTab', tab);
  renderRightPanel();
}

function renderRightPanel() {
  if (rightTab === 'design') renderDesignTab();
  else if (rightTab === 'grid') renderGridTab();
  else if (rightTab === 'motion') renderMotionTab();
  else if (rightTab === 'inspect') renderInspectTab();
  else renderQaSuiteTab();
}

function renderMotionTab() {
  const ab = getActiveArtboard();
  const rt = ab ? runtimes.get(ab.id) : null;
  const bridge = rt ? getIframeBridge(rt) : null;
  const liveAnims = bridge?.getLiveAnimations?.() ?? [];

  const springEntries: Array<{ key: string; label: string; damping: number; stiffness: number }> = [];
  for (const scheme of ['expressive', 'standard'] as const) {
    for (const cat of ['spatial', 'effects'] as const) {
      for (const speed of ['fast', 'default', 'slow'] as const) {
        const sp = M3E_SPRINGS[scheme][cat][speed];
        springEntries.push({
          key: `${scheme}.${cat}.${speed}`,
          label: `${scheme} · ${cat} · ${speed}`,
          damping: sp.damping,
          stiffness: sp.stiffness,
        });
      }
    }
  }
  const activeSp = springEntries.find((e) => e.key === selectedSpringKey) ?? springEntries[0]!;

  setRightPanelHtml(`
    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title"><span>12 Resortes Analíticos (linear())</span></div>
      ${renderM3SelectField(
        'mot-spring-sel',
        'Token de resorte',
        springEntries.map((e) => `<option value="${e.key}" ${e.key === activeSp.key ? 'selected' : ''}>${e.label}</option>`).join(''),
      )}
      <div style="background:var(--lab-panel);border:1px solid var(--lab-border);border-radius:12px;padding:8px;display:grid;place-items:center">
        ${buildSpringCurveSvg(activeSp.damping, activeSp.stiffness)}
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Animaciones Activas (${liveAnims.length})</span>
        <button id="mot-refresh" type="button" class="mn-button mn-icon-button" data-mn-variant="text" data-mn-size="xs" aria-label="Refrescar animaciones">↻</button>
      </div>
      <label class="lab-field">
        <span>Scrubber (0% → 100%)</span>
        <input id="mot-scrub" type="range" min="0" max="100" value="0" />
      </label>
      <div class="lab-row">
        <button id="mot-replay" type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs" style="flex:1">Replay @starting-style</button>
        <button id="mot-probe" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" style="flex:1">measure() rAF</button>
      </div>
      ${lastFrameProbe ? `<div style="font-family:var(--lab-font-mono);font-size:10.5px;color:var(--lab-ok)">${escapeHtml(lastFrameProbe)}</div>` : ''}
      <div style="display:flex;flex-direction:column;gap:4px;max-block-size:220px;overflow-y:auto">
        ${
          liveAnims.length
            ? liveAnims
                .map(
                  (a) => `<div class="lab-guide-item" style="justify-content:space-between">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(a.name)} · ${escapeHtml(a.target)}</span>
                    <span style="color:var(--lab-text-muted)">${a.durationMs}ms</span>
                  </div>`,
                )
                .join('')
            : '<div style="font-size:11px;color:var(--lab-text-muted)">Sin animaciones en ejecución en el artboard activo.</div>'
        }
      </div>
    </section>
  `);

  rightBodyEl.querySelector<HTMLSelectElement>('#mot-spring-sel')?.addEventListener('change', (e) => {
    selectedSpringKey = (e.target as HTMLSelectElement).value;
    renderMotionTab();
  });
  rightBodyEl.querySelector('#mot-refresh')?.addEventListener('click', () => renderMotionTab());
  rightBodyEl.querySelector<HTMLInputElement>('#mot-scrub')?.addEventListener('input', (e) => {
    bridge?.scrubAnimations?.(Number((e.target as HTMLInputElement).value) / 100);
  });
  rightBodyEl.querySelector('#mot-replay')?.addEventListener('click', () => {
    bridge?.replayAnimations?.();
    showToast('Animaciones y @starting-style reiniciadas.');
    setTimeout(() => {
      if (rightTab === 'motion') renderMotionTab();
    }, 120);
  });
  rightBodyEl.querySelector('#mot-probe')?.addEventListener('click', async () => {
    const res = await bridge?.measureFrame?.();
    if (res) {
      lastFrameProbe = `2×rAF: ${res.frameMs}ms · ${res.domNodes} nodos · ${res.runningAnimations} anims`;
      renderMotionTab();
    }
  });
}

function renderDesignTab() {
  const ab = getActiveArtboard();
  const story = targetKind === 'story' ? getStoryById(activeStoryId) : null;
  const wc = ab ? getWindowSizeClass(ab.width) : 'compact';
  const wcSpec = M3_WINDOW_CLASS_SPECS[wc];

  const knobsHtml =
    story && story.knobs?.length
      ? `
      <section class="mn-card" data-mn-variant="filled">
        <div class="lab-card-title"><span>Knobs · ${escapeHtml(story.title)}</span></div>
        ${story.knobs
          .map((k) => {
            const val = knobState[k.key] ?? k.defaultValue;
            if (k.type === 'select') {
              const kid = `rp-knob-${k.key}`;
              return `<div class="mn-field"><div class="mn-field-box"><select id="${escapeHtml(kid)}" class="mn-field-input" data-lab-knob="${escapeHtml(k.key)}">${k.options
                .map((o) => `<option value="${escapeHtml(o)}" ${o === val ? 'selected' : ''}>${escapeHtml(o)}</option>`)
                .join('')}</select><label class="mn-field-label" for="${escapeHtml(kid)}">${escapeHtml(k.label)}</label></div></div>`;
            }
            if (k.type === 'boolean') {
              return `<label class="mn-checkbox lab-check-row"><span>${escapeHtml(k.label)}</span><input type="checkbox" data-lab-knob="${escapeHtml(k.key)}" ${val ? 'checked' : ''} /></label>`;
            }
            if (k.type === 'range') {
              return `<label class="lab-field"><span>${escapeHtml(k.label)}: <strong>${val}</strong></span><input type="range" min="${k.min}" max="${k.max}" step="${k.step ?? 1}" value="${val}" data-lab-knob="${escapeHtml(k.key)}" /></label>`;
            }
            const kid = `rp-knob-${k.key}`;
            return `<div class="mn-field"><div class="mn-field-box"><input id="${escapeHtml(kid)}" type="text" class="mn-field-input" placeholder=" " value="${escapeHtml(String(val))}" data-lab-knob="${escapeHtml(k.key)}" /><label class="mn-field-label" for="${escapeHtml(kid)}">${escapeHtml(k.label)}</label></div></div>`;
          })
          .join('')}
      </section>
    `
      : '';

  setRightPanelHtml(`
    ${
      ab
        ? `
      <section class="mn-card" data-mn-variant="filled">
        <div class="lab-card-title">
          <span>Artboard</span>
          <span id="rp-ab-wc" class="lab-wc-pill" style="background:${wcSpec.badgeColor}">${wcSpec.label}</span>
        </div>

        ${renderM3SelectField(
          'rp-device-preset',
          '',
          `<option value="">Personalizado (${ab.width}×${ab.height})</option>${DEVICE_PRESETS.map(
            (d) =>
              `<option value="${d.id}" ${d.width === ab.width && d.height === ab.height ? 'selected' : ''}>${escapeHtml(d.label)}</option>`,
          ).join('')}`,
          { ariaLabel: 'Dispositivo' },
        )}

        <div class="lab-row" style="justify-content:space-between;flex-wrap:nowrap">
          <div class="mn-field lab-num">
            <div class="mn-field-box">
              <input id="rp-ab-w" type="number" class="mn-field-input" placeholder=" " min="280" max="2400" value="${ab.width}" />
              <label class="mn-field-label" for="rp-ab-w">W</label>
            </div>
          </div>
          <div class="mn-field lab-num">
            <div class="mn-field-box">
              <input id="rp-ab-h" type="number" class="mn-field-input" placeholder=" " min="300" max="2400" value="${ab.height}" />
              <label class="mn-field-label" for="rp-ab-h">H</label>
            </div>
          </div>
          <button id="rp-ab-rotate" type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="xs" title="Rotar W ↔ H" aria-label="Rotar dimensiones">↻</button>
        </div>

        <div class="lab-field-grid">
          <label class="mn-checkbox lab-check-row"><span>Auto-H</span><input id="rp-ab-auto-h" type="checkbox" ${ab.autoHeight ? 'checked' : ''} /></label>
          <label class="mn-checkbox lab-check-row"><span>Marco</span><input id="rp-ab-chrome" type="checkbox" ${ab.deviceChrome ? 'checked' : ''} /></label>
        </div>

        <details class="lab-details" ${ab.override ? 'open' : ''}>
          <summary>Overrides</summary>
          <div class="lab-field-grid">
            ${renderM3SelectField(
              'rp-ab-ov-scheme',
              'Esquema',
              `<option value="" ${!ab.override?.scheme ? 'selected' : ''}>Global</option><option value="light" ${ab.override?.scheme === 'light' ? 'selected' : ''}>Light</option><option value="dark" ${ab.override?.scheme === 'dark' ? 'selected' : ''}>Dark</option>`,
            )}
            ${renderM3SelectField(
              'rp-ab-ov-dir',
              'Dirección',
              `<option value="" ${!ab.override?.dir ? 'selected' : ''}>Global</option><option value="ltr" ${ab.override?.dir === 'ltr' ? 'selected' : ''}>LTR</option><option value="rtl" ${ab.override?.dir === 'rtl' ? 'selected' : ''}>RTL</option>`,
            )}
            ${renderM3SelectField(
              'rp-ab-ov-contrast',
              'Contraste',
              `<option value="" ${!ab.override?.contrast ? 'selected' : ''}>Global</option><option value="standard" ${ab.override?.contrast === 'standard' ? 'selected' : ''}>Standard</option><option value="medium" ${ab.override?.contrast === 'medium' ? 'selected' : ''}>Medium</option><option value="high" ${ab.override?.contrast === 'high' ? 'selected' : ''}>High</option>`,
            )}
            ${renderM3SelectField(
              'rp-ab-ov-text',
              'Texto',
              `<option value="" ${!ab.override?.textScale ? 'selected' : ''}>Global</option><option value="1" ${ab.override?.textScale === '1' ? 'selected' : ''}>100%</option><option value="1.5" ${ab.override?.textScale === '1.5' ? 'selected' : ''}>150%</option><option value="2" ${ab.override?.textScale === '2' ? 'selected' : ''}>200%</option>`,
            )}
          </div>
        </details>
      </section>
    `
        : ''
    }

    ${knobsHtml}

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Tema</span>
        <div class="lab-row" style="gap:5px">
          <input id="rp-seed" type="color" value="${globalTheme.seed}" aria-label="Color semilla" style="inline-size:20px;block-size:20px;border:0;background:none;cursor:pointer;padding:0" />
          <code style="font-size:10.5px;color:var(--lab-text)">${globalTheme.seed.toUpperCase()}</code>
        </div>
      </div>

      <div class="lab-swatch-row">
        ${SEED_SWATCHES.map(
          (sw) =>
            `<button type="button" class="lab-swatch-btn ${globalTheme.seed.toLowerCase() === sw.hex.toLowerCase() ? 'is-active' : ''}" data-seed-swatch="${sw.hex}" style="background:${sw.hex}" title="${sw.name}" aria-label="${sw.name}"></button>`,
        ).join('')}
      </div>

      <div class="lab-field-grid">
        ${renderM3SelectField(
          'rp-variant',
          'Variante',
          THEME_VARIANTS.map((v) => `<option value="${v}" ${v === globalTheme.variant ? 'selected' : ''}>${v}</option>`).join(''),
        )}
        ${renderM3SelectField(
          'rp-scheme',
          'Esquema',
          `<option value="light" ${globalTheme.scheme === 'light' ? 'selected' : ''}>Light</option><option value="dark" ${globalTheme.scheme === 'dark' ? 'selected' : ''}>Dark</option>`,
        )}
        ${renderM3SelectField(
          'rp-contrast',
          'Contraste',
          `<option value="standard" ${globalTheme.contrast === 'standard' ? 'selected' : ''}>Standard</option><option value="medium" ${globalTheme.contrast === 'medium' ? 'selected' : ''}>Medium</option><option value="high" ${globalTheme.contrast === 'high' ? 'selected' : ''}>High</option>`,
        )}
        ${renderM3SelectField(
          'rp-density',
          'Densidad',
          `<option value="0" ${globalTheme.density === '0' ? 'selected' : ''}>0</option><option value="-1" ${globalTheme.density === '-1' ? 'selected' : ''}>-1</option><option value="-2" ${globalTheme.density === '-2' ? 'selected' : ''}>-2</option><option value="-3" ${globalTheme.density === '-3' ? 'selected' : ''}>-3</option>`,
        )}
        ${renderM3SelectField(
          'rp-motion',
          'Motion',
          `<option value="expressive" ${globalTheme.motion === 'expressive' ? 'selected' : ''}>Expressive</option><option value="standard" ${globalTheme.motion === 'standard' ? 'selected' : ''}>Standard</option><option value="reduced" ${globalTheme.motion === 'reduced' ? 'selected' : ''}>Reduced</option>`,
        )}
        ${renderM3SelectField(
          'rp-dir',
          'Dirección',
          `<option value="ltr" ${globalTheme.dir === 'ltr' ? 'selected' : ''}>LTR</option><option value="rtl" ${globalTheme.dir === 'rtl' ? 'selected' : ''}>RTL</option>`,
        )}
      </div>

      <details class="lab-details" ${globalTheme.motionSpeed !== '1' || globalTheme.textScale !== '1' || globalTheme.vision !== 'none' || globalTheme.overlay !== 'none' || previewMode !== 'all' ? 'open' : ''}>
        <summary>Simulación</summary>
        <div class="lab-field-grid">
          ${renderM3SelectField(
            'rp-speed',
            'Velocidad',
            `<option value="1" ${globalTheme.motionSpeed === '1' ? 'selected' : ''}>1×</option><option value="0.5" ${globalTheme.motionSpeed === '0.5' ? 'selected' : ''}>0.5×</option><option value="0.25" ${globalTheme.motionSpeed === '0.25' ? 'selected' : ''}>0.25×</option><option value="0.1" ${globalTheme.motionSpeed === '0.1' ? 'selected' : ''}>0.1×</option>`,
          )}
          ${renderM3SelectField(
            'rp-text-scale',
            'Texto',
            `<option value="1" ${globalTheme.textScale === '1' ? 'selected' : ''}>100%</option><option value="1.25" ${globalTheme.textScale === '1.25' ? 'selected' : ''}>125%</option><option value="1.5" ${globalTheme.textScale === '1.5' ? 'selected' : ''}>150%</option><option value="2" ${globalTheme.textScale === '2' ? 'selected' : ''}>200%</option>`,
          )}
          ${renderM3SelectField(
            'rp-vision',
            'Visión',
            `<option value="none" ${globalTheme.vision === 'none' ? 'selected' : ''}>Normal</option><option value="protanopia" ${globalTheme.vision === 'protanopia' ? 'selected' : ''}>Protanopía</option><option value="deuteranopia" ${globalTheme.vision === 'deuteranopia' ? 'selected' : ''}>Deuteranopía</option><option value="tritanopia" ${globalTheme.vision === 'tritanopia' ? 'selected' : ''}>Tritanopía</option><option value="achromatopsia" ${globalTheme.vision === 'achromatopsia' ? 'selected' : ''}>Acromatopsia</option>`,
            { extraStyle: 'grid-column:1 / -1' },
          )}

          ${
            targetKind === 'story'
              ? `
            ${renderM3SelectField(
              'rp-mode',
              'Modo',
              `<option value="all" ${previewMode === 'all' ? 'selected' : ''}>Todo</option><option value="interactive" ${previewMode === 'interactive' ? 'selected' : ''}>Interactive</option><option value="matrix" ${previewMode === 'matrix' ? 'selected' : ''}>Matrix</option>`,
            )}
            ${renderM3SelectField(
              'rp-overlay',
              'Overlay',
              `<option value="none" ${globalTheme.overlay === 'none' ? 'selected' : ''}>Ninguno</option><option value="boxes" ${globalTheme.overlay === 'boxes' ? 'selected' : ''}>Boxes</option><option value="touch" ${globalTheme.overlay === 'touch' ? 'selected' : ''}>Touch 48dp</option>`,
            )}
          `
              : ''
          }

          ${renderM3SelectField(
            'rp-safe-area',
            'Safe-Area (Notch / Home Bar)',
            (Object.keys(SAFE_AREA_INSETS) as SafeAreaPreset[])
              .map((k) => `<option value="${k}" ${globalTheme.safeArea === k ? 'selected' : ''}>${SAFE_AREA_INSETS[k].label}</option>`)
              .join(''),
            { extraStyle: 'grid-column:1 / -1' },
          )}
          ${renderM3SelectField(
            'rp-prefix-preview',
            'Prefijo en vivo',
            `<option value="mn" ${globalTheme.prefixPreview === 'mn' ? 'selected' : ''}>mn (default)</option><option value="acme" ${globalTheme.prefixPreview === 'acme' ? 'selected' : ''}>acme (custom)</option>`,
          )}

          <div style="display:flex;flex-direction:column;justify-content:flex-end;gap:4px">
            <label class="mn-checkbox lab-check-row"><span>Forced Colors (HCM)</span><input id="rp-hcm" type="checkbox" ${globalTheme.forcedColors ? 'checked' : ''} /></label>
            <label class="mn-checkbox lab-check-row"><span>Matriz 7 Estados</span><input id="rp-state-matrix" type="checkbox" ${globalTheme.stateMatrix ? 'checked' : ''} /></label>
          </div>
        </div>
        <hr class="mn-divider" />
        <div class="lab-row" style="margin-top:2px">
          <button id="rp-copy-html" type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs" style="flex:1">Copiar HTML</button>
          <button id="rp-late-upgrade" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" style="flex:1">Late-Upgrade</button>
        </div>
      </details>
    </section>
  `);

  // Bind Artboard controls
  if (ab) {
    rightBodyEl.querySelector<HTMLSelectElement>('#rp-device-preset')?.addEventListener('change', (e) => {
      const pid = (e.target as HTMLSelectElement).value;
      const preset = DEVICE_PRESETS.find((d) => d.id === pid);
      if (!preset) return;
      ab.width = preset.width;
      ab.height = preset.height;
      ab.label = preset.label;
      ab.autoHeight = false;
      const rt = runtimes.get(ab.id);
      if (rt) rt.headEl.querySelector('.lab-ab-title')!.textContent = ab.label;
      layoutAllArtboards();
      renderRightPanel();
      scheduleAudit(200);
    });

    rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-w')?.addEventListener('change', (e) => {
      ab.width = Math.max(280, Math.min(2400, Number((e.target as HTMLInputElement).value) || ab.width));
      layoutAllArtboards();
      renderRightPanel();
      scheduleAudit(200);
    });

    rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-h')?.addEventListener('change', (e) => {
      ab.autoHeight = false;
      ab.height = Math.max(300, Math.min(2400, Number((e.target as HTMLInputElement).value) || ab.height));
      layoutAllArtboards();
      renderRightPanel();
      scheduleAudit(200);
    });

    rightBodyEl.querySelector('#rp-ab-rotate')?.addEventListener('click', () => {
      const tmp = ab.width;
      ab.width = Math.max(280, Math.min(2400, ab.height));
      ab.height = Math.max(300, Math.min(2400, tmp));
      ab.autoHeight = false;
      layoutAllArtboards();
      renderRightPanel();
      scheduleAudit(200);
    });

    rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-auto-h')?.addEventListener('change', (e) => {
      ab.autoHeight = (e.target as HTMLInputElement).checked;
      const rt = runtimes.get(ab.id);
      if (ab.autoHeight && rt) applyAutoHeight(ab, rt);
    });

    rightBodyEl.querySelector<HTMLInputElement>('#rp-ab-chrome')?.addEventListener('change', (e) => {
      ab.deviceChrome = (e.target as HTMLInputElement).checked;
      layoutAllArtboards();
    });

    const updateOverride = (key: 'scheme' | 'dir' | 'contrast' | 'textScale', val: string) => {
      ab.override = { ...(ab.override ?? {}) };
      if (!val) delete ab.override[key];
      else (ab.override as Record<string, string>)[key] = val;
      if (!Object.keys(ab.override).length) delete ab.override;
      syncArtboard(ab, false);
      const rt = runtimes.get(ab.id);
      if (rt) {
        const existing = rt.headEl.querySelector('.lab-ab-override');
        const tags = [
          ab.override?.scheme?.toUpperCase(),
          ab.override?.dir?.toUpperCase(),
          ab.override?.contrast,
          ab.override?.density ? `d:${ab.override.density}` : '',
          ab.override?.textScale && ab.override.textScale !== '1'
            ? `${Math.round(Number(ab.override.textScale) * 100)}%`
            : '',
        ].filter(Boolean);
        if (tags.length) {
          if (existing) existing.textContent = tags.join(' · ');
          else {
            const sp = document.createElement('span');
            sp.className = 'lab-ab-override';
            sp.textContent = tags.join(' · ');
            rt.healthEl.before(sp);
          }
        } else {
          existing?.remove();
        }
      }
    };

    rightBodyEl.querySelector<HTMLSelectElement>('#rp-ab-ov-scheme')?.addEventListener('change', (e) => {
      updateOverride('scheme', (e.target as HTMLSelectElement).value);
    });
    rightBodyEl.querySelector<HTMLSelectElement>('#rp-ab-ov-dir')?.addEventListener('change', (e) => {
      updateOverride('dir', (e.target as HTMLSelectElement).value);
    });
    rightBodyEl.querySelector<HTMLSelectElement>('#rp-ab-ov-contrast')?.addEventListener('change', (e) => {
      updateOverride('contrast', (e.target as HTMLSelectElement).value);
    });
    rightBodyEl.querySelector<HTMLSelectElement>('#rp-ab-ov-text')?.addEventListener('change', (e) => {
      updateOverride('textScale', (e.target as HTMLSelectElement).value);
    });
  }

  // Bind Story Knobs
  rightBodyEl.querySelectorAll<HTMLElement>('[data-lab-knob]').forEach((inp) => {
    const key = inp.dataset.labKnob!;
    inp.addEventListener('input', () => {
      if (inp instanceof HTMLInputElement && inp.type === 'checkbox') knobState[key] = inp.checked;
      else if (inp instanceof HTMLInputElement && inp.type === 'range') {
        knobState[key] = Number(inp.value);
        const strong = inp.previousElementSibling?.querySelector('strong');
        if (strong) strong.textContent = inp.value;
      } else if (inp instanceof HTMLSelectElement || inp instanceof HTMLInputElement) {
        knobState[key] = inp.value;
      }
      syncAllArtboards(false);
    });
  });

  // Bind Global M3E Theme Controls
  const bindGlobal = () => {
    syncAllArtboards(false);
  };

  rightBodyEl.querySelector<HTMLInputElement>('#rp-seed')?.addEventListener('input', (e) => {
    globalTheme.seed = (e.target as HTMLInputElement).value;
    const code = (e.target as HTMLElement).nextElementSibling;
    if (code) code.textContent = globalTheme.seed.toUpperCase();
    applyStudioTheme();
    bindGlobal();
  });

  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-seed-swatch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      globalTheme.seed = btn.dataset.seedSwatch!;
      applyStudioTheme();
      renderRightPanel();
      bindGlobal();
    });
  });

  rightBodyEl.querySelector<HTMLSelectElement>('#rp-variant')?.addEventListener('change', (e) => {
    globalTheme.variant = (e.target as HTMLSelectElement).value as ThemeVariant;
    applyStudioTheme();
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-scheme')?.addEventListener('change', (e) => {
    globalTheme.scheme = (e.target as HTMLSelectElement).value as 'light' | 'dark';
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-contrast')?.addEventListener('change', (e) => {
    globalTheme.contrast = (e.target as HTMLSelectElement).value as ThemeContrast;
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-motion')?.addEventListener('change', (e) => {
    globalTheme.motion = (e.target as HTMLSelectElement).value as LabMotionMode;
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-dir')?.addEventListener('change', (e) => {
    globalTheme.dir = (e.target as HTMLSelectElement).value as 'ltr' | 'rtl';
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-density')?.addEventListener('change', (e) => {
    globalTheme.density = (e.target as HTMLSelectElement).value as GlobalThemeState['density'];
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-speed')?.addEventListener('change', (e) => {
    globalTheme.motionSpeed = (e.target as HTMLSelectElement).value as MotionSpeed;
    bindGlobal();
    showToast(`Velocidad de animaciones: ${globalTheme.motionSpeed}×`);
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-text-scale')?.addEventListener('change', (e) => {
    globalTheme.textScale = (e.target as HTMLSelectElement).value as TextScale;
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-vision')?.addEventListener('change', (e) => {
    globalTheme.vision = (e.target as HTMLSelectElement).value as VisionSimMode;
    workspaceEl.setAttribute('data-vision', globalTheme.vision);
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-mode')?.addEventListener('change', (e) => {
    previewMode = (e.target as HTMLSelectElement).value as PreviewMode;
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-overlay')?.addEventListener('change', (e) => {
    globalTheme.overlay = (e.target as HTMLSelectElement).value as QaOverlayMode;
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-safe-area')?.addEventListener('change', (e) => {
    globalTheme.safeArea = (e.target as HTMLSelectElement).value as SafeAreaPreset;
    savePrefs();
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#rp-prefix-preview')?.addEventListener('change', (e) => {
    globalTheme.prefixPreview = (e.target as HTMLSelectElement).value as 'mn' | 'acme';
    savePrefs();
    bindGlobal();
    showToast(`Prefijo en vivo: ${globalTheme.prefixPreview}-*`);
  });
  rightBodyEl.querySelector<HTMLInputElement>('#rp-hcm')?.addEventListener('change', (e) => {
    globalTheme.forcedColors = (e.target as HTMLInputElement).checked;
    savePrefs();
    bindGlobal();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#rp-state-matrix')?.addEventListener('change', (e) => {
    globalTheme.stateMatrix = (e.target as HTMLInputElement).checked;
    bindGlobal();
  });
  rightBodyEl.querySelector('#rp-copy-html')?.addEventListener('click', async () => {
    const rt = ab ? runtimes.get(ab.id) : null;
    const html = rt ? getIframeBridge(rt)?.getStageHtml?.() : '';
    if (!html) return;
    try {
      await navigator.clipboard.writeText(html);
      showToast('HTML del componente copiado al portapapeles.');
    } catch {
      showToast('HTML preparado (portapapeles bloqueado).');
    }
  });
  rightBodyEl.querySelector('#rp-late-upgrade')?.addEventListener('click', () => {
    const rt = ab ? runtimes.get(ab.id) : null;
    if (rt) getIframeBridge(rt)?.simulateLateUpgrade?.();
    showToast('Simulando Late-Upgrade (SSR → hidratación 600ms)…');
  });
}

function renderGridTab() {
  const ab = getActiveArtboard();
  const resolved = ab ? resolveColumnGrid(ab.width, gridSettings.columns) : resolveColumnGrid(360, gridSettings.columns);
  const guides = ab ? guidesByArtboard.get(ab.id) ?? [] : [];

  setRightPanelHtml(`
    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title"><span>Lienzo</span></div>
      <label class="mn-checkbox lab-check-row"><span>Layout Grid</span><input id="gr-vis" type="checkbox" ${gridSettings.visible ? 'checked' : ''} /></label>
      <label class="mn-checkbox lab-check-row"><span>Reglas</span><input id="gr-rulers" type="checkbox" ${gridSettings.rulers ? 'checked' : ''} /></label>
      <label class="mn-checkbox lab-check-row"><span>Pixel Grid (≥ 300%)</span><input id="gr-pixel" type="checkbox" ${gridSettings.pixelGrid ? 'checked' : ''} /></label>
      <label class="mn-checkbox lab-check-row"><span>Keylines</span><input id="gr-keylines" type="checkbox" ${gridSettings.keylines ? 'checked' : ''} /></label>
      <div class="lab-row" style="justify-content:space-between;flex-wrap:nowrap">
        <label class="mn-checkbox lab-check-row" style="flex:1"><span>Snap</span><input id="gr-snap" type="checkbox" ${gridSettings.snapToGrid ? 'checked' : ''} /></label>
        ${renderM3SelectField(
          'gr-snap-step',
          '',
          `<option value="4" ${gridSettings.snapStep === 4 ? 'selected' : ''}>4dp</option><option value="8" ${gridSettings.snapStep === 8 ? 'selected' : ''}>8dp</option>`,
          { extraStyle: 'inline-size:76px;flex-shrink:0', ariaLabel: 'Paso de snap' },
        )}
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Columnas</span>
        <label class="mn-checkbox lab-check-inline">
          <input id="gr-col-en" type="checkbox" aria-label="Activar columnas" ${gridSettings.columns.enabled ? 'checked' : ''} />
        </label>
      </div>
      <label class="mn-checkbox lab-check-row">
        <span>Auto M3</span>
        <input id="gr-col-auto" type="checkbox" ${gridSettings.columns.autoM3 ? 'checked' : ''} />
      </label>
      <div id="gr-col-summary" style="font-family:var(--lab-font-mono);font-size:10.5px;color:var(--lab-text-muted)">
        <strong>${resolved.columns}c</strong> · m${resolved.margin} · g${resolved.gutter}
      </div>
      ${
        !gridSettings.columns.autoM3
          ? `
        <div class="lab-field-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          <div class="mn-field"><div class="mn-field-box"><input id="gr-col-n" type="number" class="mn-field-input" placeholder=" " min="1" max="24" value="${gridSettings.columns.columns}" /><label class="mn-field-label" for="gr-col-n">Cols</label></div></div>
          <div class="mn-field"><div class="mn-field-box"><input id="gr-col-m" type="number" class="mn-field-input" placeholder=" " min="0" max="160" value="${gridSettings.columns.margin}" /><label class="mn-field-label" for="gr-col-m">Margin</label></div></div>
          <div class="mn-field"><div class="mn-field-box"><input id="gr-col-g" type="number" class="mn-field-input" placeholder=" " min="0" max="96" value="${gridSettings.columns.gutter}" /><label class="mn-field-label" for="gr-col-g">Gutter</label></div></div>
        </div>
      `
          : ''
      }
      <div class="lab-row" style="justify-content:space-between">
        <div class="lab-swatch-row">
          ${GRID_COLOR_PRESETS.map(
            (c) =>
              `<button type="button" class="lab-swatch-btn ${gridSettings.columns.color === c ? 'is-active' : ''}" data-col-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`,
          ).join('')}
        </div>
        <input id="gr-col-op" type="range" min="0.04" max="0.4" step="0.02" value="${gridSettings.columns.opacity}" style="inline-size:84px" aria-label="Opacidad columnas" />
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Espaciado</span>
        <label class="mn-checkbox lab-check-inline">
          <input id="gr-sp-en" type="checkbox" aria-label="Activar espaciado" ${gridSettings.spacing.enabled ? 'checked' : ''} />
        </label>
      </div>
      <div class="lab-field-grid">
        ${renderM3SelectField(
          'gr-sp-step',
          'Paso',
          [4, 8, 12, 16, 24].map((s) => `<option value="${s}" ${gridSettings.spacing.step === s ? 'selected' : ''}>${s}px</option>`).join(''),
        )}
        <label class="lab-field">
          <span>Opacidad</span>
          <input id="gr-sp-op" type="range" min="0.04" max="0.45" step="0.02" value="${gridSettings.spacing.opacity}" />
        </label>
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Baseline</span>
        <label class="mn-checkbox lab-check-inline">
          <input id="gr-bl-en" type="checkbox" aria-label="Activar baseline" ${gridSettings.baseline.enabled ? 'checked' : ''} />
        </label>
      </div>
      <div class="lab-field-grid">
        ${renderM3SelectField(
          'gr-bl-step',
          'Ritmo',
          [4, 8, 16, 24, 48].map((s) => `<option value="${s}" ${gridSettings.baseline.step === s ? 'selected' : ''}>${s}px</option>`).join(''),
        )}
        <label class="lab-field">
          <span>Opacidad</span>
          <input id="gr-bl-op" type="range" min="0.05" max="0.5" step="0.03" value="${gridSettings.baseline.opacity}" />
        </label>
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Guías (${guides.length})</span>
        <div class="lab-row" style="gap:4px">
          <button id="gr-add-x" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">+ X</button>
          <button id="gr-add-y" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">+ Y</button>
          ${guides.length ? `<button id="gr-clear-guides" type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Limpiar</button>` : ''}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px">
        ${guides
          .map(
            (g) => `
          <div class="lab-guide-item">
            <strong style="color:var(--lab-guide-text);inline-size:16px">${g.axis.toUpperCase()}</strong>
            <div class="mn-field lab-guide-num">
              <div class="mn-field-box">
                <input type="number" class="mn-field-input" data-edit-guide="${g.id}" value="${g.position}" aria-label="Posición guía ${g.axis.toUpperCase()}" />
              </div>
            </div>
            <span>px</span>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" data-rm-guide="${g.id}" aria-label="Eliminar guía">×</button>
          </div>
        `,
          )
          .join('')}
      </div>
    </section>
  `);

  const redrawAllGrids = () => {
    workspaceEl.setAttribute('data-rulers', String(gridSettings.rulers));
    setToggleButtonState(btnGridToggle, gridSettings.visible);
    layoutAllArtboards();
  };

  rightBodyEl.querySelector<HTMLInputElement>('#gr-vis')?.addEventListener('change', (e) => {
    gridSettings.visible = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-rulers')?.addEventListener('change', (e) => {
    gridSettings.rulers = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-pixel')?.addEventListener('change', (e) => {
    gridSettings.pixelGrid = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-keylines')?.addEventListener('change', (e) => {
    gridSettings.keylines = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-snap')?.addEventListener('change', (e) => {
    gridSettings.snapToGrid = (e.target as HTMLInputElement).checked;
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#gr-snap-step')?.addEventListener('change', (e) => {
    gridSettings.snapStep = Number((e.target as HTMLSelectElement).value);
  });

  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-en')?.addEventListener('change', (e) => {
    gridSettings.columns.enabled = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-auto')?.addEventListener('change', (e) => {
    gridSettings.columns.autoM3 = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
    renderGridTab();
  });
  const updateColSummary = () => {
    const sum = rightBodyEl.querySelector('#gr-col-summary');
    if (!sum) return;
    const curAb = getActiveArtboard();
    const res = resolveColumnGrid(curAb ? curAb.width : 360, gridSettings.columns);
    sum.innerHTML = `Activo: <strong>${res.columns} cols</strong> · margin ${res.margin}px · gutter ${res.gutter}px`;
  };
  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-n')?.addEventListener('input', (e) => {
    gridSettings.columns.columns = Math.max(1, Math.min(24, Number((e.target as HTMLInputElement).value) || 12));
    updateColSummary();
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-m')?.addEventListener('input', (e) => {
    gridSettings.columns.margin = Math.max(0, Math.min(160, Number((e.target as HTMLInputElement).value) || 0));
    updateColSummary();
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-g')?.addEventListener('input', (e) => {
    gridSettings.columns.gutter = Math.max(0, Math.min(96, Number((e.target as HTMLInputElement).value) || 0));
    updateColSummary();
    redrawAllGrids();
  });
  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-col-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      gridSettings.columns.color = btn.dataset.colColor!;
      redrawAllGrids();
      renderGridTab();
    });
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-col-op')?.addEventListener('input', (e) => {
    gridSettings.columns.opacity = Number((e.target as HTMLInputElement).value);
    redrawAllGrids();
  });

  rightBodyEl.querySelector<HTMLInputElement>('#gr-sp-en')?.addEventListener('change', (e) => {
    gridSettings.spacing.enabled = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#gr-sp-step')?.addEventListener('change', (e) => {
    gridSettings.spacing.step = Number((e.target as HTMLSelectElement).value);
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-sp-op')?.addEventListener('input', (e) => {
    gridSettings.spacing.opacity = Number((e.target as HTMLInputElement).value);
    redrawAllGrids();
  });

  rightBodyEl.querySelector<HTMLInputElement>('#gr-bl-en')?.addEventListener('change', (e) => {
    gridSettings.baseline.enabled = (e.target as HTMLInputElement).checked;
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#gr-bl-step')?.addEventListener('change', (e) => {
    gridSettings.baseline.step = Number((e.target as HTMLSelectElement).value);
    redrawAllGrids();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#gr-bl-op')?.addEventListener('input', (e) => {
    gridSettings.baseline.opacity = Number((e.target as HTMLInputElement).value);
    redrawAllGrids();
  });

  if (ab) {
    const addGuide = (axis: 'x' | 'y') => {
      const list = guidesByArtboard.get(ab.id) ?? [];
      const pos = Math.round((axis === 'x' ? ab.width : ab.height) / 2);
      list.push({ id: `g-${++guideSeq}`, axis, position: pos });
      guidesByArtboard.set(ab.id, list);
      redrawAllGrids();
      renderGridTab();
    };
    rightBodyEl.querySelector('#gr-add-x')?.addEventListener('click', () => addGuide('x'));
    rightBodyEl.querySelector('#gr-add-y')?.addEventListener('click', () => addGuide('y'));
    rightBodyEl.querySelector('#gr-clear-guides')?.addEventListener('click', () => {
      guidesByArtboard.set(ab.id, []);
      redrawAllGrids();
      renderGridTab();
    });
    rightBodyEl.querySelectorAll<HTMLInputElement>('[data-edit-guide]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const list = guidesByArtboard.get(ab.id) ?? [];
        const g = list.find((item) => item.id === inp.dataset.editGuide);
        if (g) {
          g.position = Math.max(0, Number(inp.value) || 0);
          redrawAllGrids();
        }
      });
    });
    rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-rm-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = guidesByArtboard.get(ab.id) ?? [];
        guidesByArtboard.set(
          ab.id,
          list.filter((item) => item.id !== btn.dataset.rmGuide),
        );
        redrawAllGrids();
        renderGridTab();
      });
    });
  }
}

function renderInspectTab() {
  const ab = getActiveArtboard();
  const rt = ab ? runtimes.get(ab.id) : undefined;
  const audit = rt?.audit ?? null;
  const inspected = pinnedInspect?.el ?? null;

  const inspectSection = inspected
    ? `
      <section class="mn-card" data-mn-variant="filled">
        <div class="lab-card-title">
          <span>Elemento Seleccionado</span>
          <button id="ins-clear-pin" type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Limpiar</button>
        </div>
        <div style="font-family:var(--lab-font-mono);font-size:11px;font-weight:500;color:var(--lab-accent);word-break:break-all">${escapeHtml(inspected.selector)}</div>

        <div class="lab-boxmodel" title="Margin (naranja) · Padding (verde) · Tamaño (azul)">
          <div>m: ${inspected.margin.top} ${inspected.margin.right} ${inspected.margin.bottom} ${inspected.margin.left}</div>
          <div class="lab-boxmodel-pad">
            <div>p: ${inspected.padding.top} ${inspected.padding.right} ${inspected.padding.bottom} ${inspected.padding.left}</div>
            <div class="lab-boxmodel-content">${Math.round(inspected.rect.width)} × ${Math.round(inspected.rect.height)} px</div>
          </div>
        </div>

        <dl class="lab-kv">
          <dt>Posición</dt><dd>x:${Math.round(inspected.rect.x)} y:${Math.round(inspected.rect.y)} (${escapeHtml(inspected.position)})</dd>
          <dt>Display</dt><dd>${escapeHtml(inspected.display)}</dd>
          <dt>Tipografía</dt><dd>${escapeHtml(inspected.typography.fontSize)} / ${escapeHtml(inspected.typography.lineHeight)} · w${escapeHtml(inspected.typography.fontWeight)}</dd>
          <dt>Fuente</dt><dd>${escapeHtml(inspected.typography.fontFamily)}</dd>
          <dt>Radius</dt><dd>${escapeHtml(inspected.borderRadius)}</dd>
          <dt>Color</dt><dd><span style="display:inline-block;inline-size:9px;block-size:9px;border-radius:2px;background:${escapeHtml(inspected.colors.color)};border:1px solid var(--lab-border);vertical-align:middle;margin-inline-end:4px"></span>${escapeHtml(inspected.colors.color)}</dd>
          <dt>Fondo</dt><dd><span style="display:inline-block;inline-size:9px;block-size:9px;border-radius:2px;background:${escapeHtml(inspected.colors.backgroundColor)};border:1px solid var(--lab-border);vertical-align:middle;margin-inline-end:4px"></span>${escapeHtml(inspected.colors.backgroundColor)}</dd>
          ${
            inspected.contrast
              ? `<dt>Contraste</dt><dd style="color:${inspected.contrast.passesAA ? 'var(--lab-ok)' : 'var(--lab-danger)'}">${inspected.contrast.ratio}:1 ${inspected.contrast.passesAAA ? 'AAA ✓' : inspected.contrast.passesAA ? 'AA ✓' : 'FAIL ✕'}</dd>`
              : ''
          }
          ${
            inspected.touchTarget.interactive
              ? `<dt>Touch 48dp</dt><dd style="color:${inspected.touchTarget.passes ? 'var(--lab-ok)' : 'var(--lab-warn)'}">${inspected.touchTarget.width}×${inspected.touchTarget.height}px ${inspected.touchTarget.passes ? '✓ OK' : '⚠ <48dp'}${inspected.touchTarget.viaPseudo ? ' (::after)' : ''}</dd>`
              : ''
          }
        </dl>
        ${
          Object.keys(inspected.aria).length
            ? `<div style="font-family:var(--lab-font-mono);font-size:10px;color:var(--lab-text-muted);display:flex;flex-wrap:wrap;gap:4px">${Object.entries(inspected.aria)
                .map(([k, v]) => `<span style="padding:2px 7px;border-radius:var(--mn-shape-full);background:var(--lab-panel)">${escapeHtml(k)}="${escapeHtml(v)}"</span>`)
                .join('')}</div>`
            : ''
        }
      </section>
    `
    : `
      <section class="mn-card" data-mn-variant="filled">
        <div class="lab-card-title"><span>Inspect</span></div>
        <div style="color:var(--lab-text-muted);font-size:11px">Selecciona un elemento en el lienzo.</div>
        <button id="ins-enable-tool" type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs">Activar Inspect</button>
      </section>
    `;

  const scoreCls = audit ? (audit.score >= 90 ? 'is-ok' : audit.score >= 70 ? 'is-warn' : 'is-err') : '';
  const filteredIssues = audit
    ? issueCategoryFilter === 'all'
      ? audit.issues
      : audit.issues.filter((i) => i.category === issueCategoryFilter)
    : [];
  const catLabels: Array<[AuditIssueCategory | 'all', string]> = [
    ['all', 'Todos'],
    ['overflow', 'Overflow'],
    ['touch-target', 'Touch'],
    ['contrast', 'Contraste'],
    ['a11y', 'A11y'],
    ['overlap', 'Overlap'],
    ['text-clip', 'Clip'],
  ];

  const auditSection = audit
    ? `
      <section class="mn-card" data-mn-variant="filled">
        <div class="lab-card-title">
          <span>Auditoría · ${escapeHtml(ab?.label ?? '')}</span>
          <div class="lab-row" style="gap:4px">
            <span class="lab-qa-score ${scoreCls}">${audit.score}/100</span>
            <button id="ins-reaudit" type="button" class="mn-button mn-icon-button" data-mn-variant="text" data-mn-size="xs" aria-label="Re-auditar">↻</button>
          </div>
        </div>

        <dl class="lab-kv">
          <dt>Viewport</dt><dd>${audit.viewportWidth} × ${audit.viewportHeight}px (${audit.windowSizeClass})</dd>
          <dt>Overflow X</dt><dd style="color:${audit.overflowX > 1 ? 'var(--lab-danger)' : 'var(--lab-ok)'}">${audit.overflowX > 1 ? `+${audit.overflowX}px ✕` : '0px ✓'}</dd>
          <dt>Tab Stops</dt><dd>${audit.focusOrder.length} enfocables · ${audit.interactiveCount} controles</dd>
          <dt>Scroll H</dt><dd>${audit.scrollHeight}px · ${audit.componentCount} Moni UI</dd>
        </dl>

        <label class="mn-checkbox lab-check-row">
          <span>Resaltar incidencias</span>
          <input id="ins-show-pins" type="checkbox" ${showIssuePins ? 'checked' : ''} />
        </label>
        <label class="mn-checkbox lab-check-row">
          <span>Orden de foco Tab</span>
          <input id="ins-show-focus" type="checkbox" ${showFocusOrder ? 'checked' : ''} />
        </label>

        ${
          audit.issues.length
            ? `
          <div class="lab-row" style="gap:4px">
            ${catLabels
              .filter(([cat]) => cat === 'all' || (audit.summary[cat] ?? 0) > 0)
              .map(([cat, label]) => {
                const count = cat === 'all' ? audit.issues.length : audit.summary[cat] ?? 0;
                return `<button type="button" class="mn-chip" data-mn-variant="filter" data-issue-cat="${cat}" aria-pressed="${issueCategoryFilter === cat}">${label} (${count})</button>`;
              })
              .join('')}
          </div>
          <div style="display:flex;flex-direction:column;gap:5px">${filteredIssues
            .map(
              (iss) => `
            <button type="button" class="lab-issue-btn is-${iss.severity}" data-audit-id="${iss.id}">
              <strong style="font-size:11px">${escapeHtml(iss.title)}</strong>
              <span style="font-size:10.5px;color:var(--lab-text-muted)">${escapeHtml(iss.detail)}</span>
            </button>
          `,
            )
            .join('')}</div>`
            : `<div style="padding:8px 12px;border-radius:12px;background:color-mix(in srgb, var(--lab-ok) 14%, transparent);color:var(--lab-ok);font-weight:600;font-size:11px">✓ 100/100 · Sin incidencias</div>`
        }
      </section>
    `
    : `<section class="mn-card" data-mn-variant="filled"><div class="lab-card-title"><span>Auditoría</span></div><button id="ins-reaudit" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Auditar</button></section>`;

  setRightPanelHtml(`
    ${inspectSection}
    ${auditSection}
    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title"><span>Eventos</span></div>
      <div id="lab-event-log-box" class="lab-log-list">
        ${eventLog.length ? eventLog.slice(0, 12).map((l) => `<div>${escapeHtml(l)}</div>`).join('') : '<div>Sin eventos.</div>'}
      </div>
    </section>
  `);

  rightBodyEl.querySelector('#ins-enable-tool')?.addEventListener('click', () => setToolMode('inspect'));
  rightBodyEl.querySelector('#ins-clear-pin')?.addEventListener('click', () => {
    pinnedInspect = null;
    layoutAllArtboards();
    renderRightPanel();
  });
  rightBodyEl.querySelector('#ins-reaudit')?.addEventListener('click', () => {
    runAuditAll();
    showToast('Auditoría QA actualizada en todos los artboards.');
  });
  rightBodyEl.querySelector<HTMLInputElement>('#ins-show-pins')?.addEventListener('change', (e) => {
    showIssuePins = (e.target as HTMLInputElement).checked;
    layoutAllArtboards();
  });
  rightBodyEl.querySelector<HTMLInputElement>('#ins-show-focus')?.addEventListener('change', (e) => {
    setFocusOrderOverlay((e.target as HTMLInputElement).checked);
  });
  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-issue-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      issueCategoryFilter = btn.dataset.issueCat as AuditIssueCategory | 'all';
      renderInspectTab();
    });
  });

  if (ab && rt && audit) {
    rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-audit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iss = audit.issues.find((i) => i.id === btn.dataset.auditId);
        if (!iss) return;
        const bridge = getIframeBridge(rt);
        bridge?.scrollRectIntoView(iss.rect);
        const fresh = runAuditForArtboard(ab.id);
        const matched = fresh?.issues.find((i) => i.selector === iss.selector && i.category === iss.category) ?? iss;
        highlightRectByArtboard.set(ab.id, matched.rect);
        renderArtboardOverlays(ab, rt);
      });
    });
  }
}

// ============================================================================
// QA Suite Tab: Multi-Artboard Scoreboard + Batch QA Matrix Runner + Export
// ============================================================================
function buildBatchMarkdownReport(rows: readonly BatchQaRow[]): string {
  const pass = rows.filter((r) => r.errors === 0 && r.warnings === 0).length;
  const warn = rows.filter((r) => r.errors === 0 && r.warnings > 0).length;
  const fail = rows.filter((r) => r.errors > 0).length;
  const lines = [
    `# Moni UI QA Batch Report`,
    `- **Checks:** ${rows.length} · **PASS:** ${pass} · **WARN:** ${warn} · **FAIL:** ${fail}`,
    '',
    '| Story | Width | Scheme | Score | Errors | Warnings | Overflow X |',
    '| --- | ---: | --- | ---: | ---: | ---: | ---: |',
    ...rows.map(
      (r) => `| ${r.title} (\`${r.storyId}\`) | ${r.width}px | ${r.scheme} | ${r.score}/100 | ${r.errors} | ${r.warnings} | ${r.overflowX}px |`,
    ),
  ];
  const failing = rows.filter((r) => r.issues.length > 0);
  if (failing.length) {
    lines.push('', '## Detalle de Incidencias');
    for (const r of failing.slice(0, 20)) {
      lines.push(`### ${r.title} (${r.width}px · ${r.scheme})`);
      for (const iss of r.issues.slice(0, 6)) {
        lines.push(`- **[${iss.severity.toUpperCase()} · ${iss.category}]** ${iss.title} — ${iss.detail}`);
      }
    }
  }
  return lines.join('\n');
}

async function runBatchQaSuite() {
  if (batchRunning) {
    batchCancelFlag = true;
    return;
  }
  const stories =
    batchScope === 'scenes'
      ? SCENE_STORIES
      : batchScope === 'docs'
        ? []
        : batchScope === 'all'
          ? ALL_STORIES
          : ALL_STORIES.filter((s) => s.category === batchScope);

  const profiles: Array<{ width: number; height: number; scheme: 'light' | 'dark' }> =
    batchMatrixMode === 'light-dark'
      ? [
          { width: 360, height: 800, scheme: 'light' },
          { width: 360, height: 800, scheme: 'dark' },
        ]
      : batchMatrixMode === 'landscape'
        ? [
            { width: 844, height: 390, scheme: globalTheme.scheme },
            { width: 667, height: 375, scheme: globalTheme.scheme },
          ]
        : [
            { width: 320, height: 640, scheme: globalTheme.scheme },
            { width: 360, height: 800, scheme: globalTheme.scheme },
            { width: 844, height: 390, scheme: globalTheme.scheme },
            { width: 840, height: 900, scheme: globalTheme.scheme },
          ];

  const totalTargets = batchScope === 'docs' ? DOCS_PAGES.length : stories.length;
  batchRunning = true;
  batchCancelFlag = false;
  batchStatusFilter = 'all';
  batchResults = [];
  batchProgress = { done: 0, total: totalTargets * profiles.length, label: 'Iniciando runner QA…' };
  renderQaSuiteTab();

  const runnerFrame = document.createElement('iframe');
  runnerFrame.style.cssText = 'position:fixed;left:-9999px;top:0;border:0;visibility:hidden;pointer-events:none';
  runnerFrame.width = '360';
  runnerFrame.height = '800';
  document.body.appendChild(runnerFrame);

  const waitForLoad = (url: string) =>
    new Promise<void>((resolve) => {
      const done = () => {
        runnerFrame.removeEventListener('load', onLoad);
        window.clearTimeout(timer);
        setTimeout(resolve, 90);
      };
      const onLoad = () => done();
      const timer = window.setTimeout(done, 2500);
      runnerFrame.addEventListener('load', onLoad, { once: true });
      runnerFrame.src = url;
    });

  try {
    if (batchScope === 'docs') {
      const p0 = profiles[0]!;
      runnerFrame.style.width = `${p0.width}px`;
      runnerFrame.style.height = `${p0.height}px`;
      await waitForLoad(`./index.html#${DOCS_PAGES[0]!.id}`);
      for (const page of DOCS_PAGES) {
        for (const prof of profiles) {
          if (batchCancelFlag) break;
          batchProgress.label = `Docs · ${page.title} · ${prof.width}px`;
          runnerFrame.style.width = `${prof.width}px`;
          runnerFrame.style.height = `${prof.height}px`;
          const docWin = runnerFrame.contentWindow;
          const docDoc = runnerFrame.contentDocument;
          if (docWin && docDoc) {
            docWin.location.hash = `#${page.id}`;
            docDoc.documentElement.setAttribute('data-mn-scheme', prof.scheme);
            docDoc.documentElement.setAttribute('dir', globalTheme.dir);
            if (docDoc.fonts?.ready) {
              await Promise.race([docDoc.fonts.ready, new Promise((r) => setTimeout(r, 120))]);
            }
            await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 45))));
            const rep = runViewportAudit(docDoc, docWin);
            batchResults.push({
              storyId: `docs:${page.id}`,
              title: `Docs · ${page.title}`,
              category: 'Docs',
              width: prof.width,
              scheme: prof.scheme,
              score: rep.score,
              errors: rep.issues.filter((i) => i.severity === 'error').length,
              warnings: rep.issues.filter((i) => i.severity === 'warning').length,
              overflowX: rep.overflowX,
              issues: rep.issues,
            });
          }
          batchProgress.done++;
          if (rightTab === 'qa') renderQaSuiteTab();
        }
        if (batchCancelFlag) break;
      }
    } else {
    const first = stories[0];
    if (first) {
      const p0 = profiles[0]!;
      runnerFrame.style.width = `${p0.width}px`;
      runnerFrame.style.height = `${p0.height}px`;
      await waitForLoad(
        `./workbench.html?comp=${encodeURIComponent(first.id)}&isolate=1&embed=lab&scheme=${p0.scheme}&contrast=${globalTheme.contrast}&dir=${globalTheme.dir}&density=${globalTheme.density}&textScale=${globalTheme.textScale}&seed=${encodeURIComponent(globalTheme.seed)}`,
      );
    }

    for (const story of stories) {
      for (const prof of profiles) {
        if (batchCancelFlag) break;
        batchProgress.label = `${story.title} · ${prof.width}px (${prof.scheme})`;
        runnerFrame.style.width = `${prof.width}px`;
        runnerFrame.style.height = `${prof.height}px`;

        const win = runnerFrame.contentWindow as unknown as { __WB__?: WorkbenchBridgeHandle } | null;
        if (win?.__WB__) {
          win.__WB__.syncLabState({
            comp: story.id,
            mode: 'all',
            scheme: prof.scheme,
            contrast: globalTheme.contrast,
            variant: globalTheme.variant,
            dir: globalTheme.dir,
            density: globalTheme.density,
            textScale: globalTheme.textScale,
            seed: globalTheme.seed,
          });
          const frameDoc = runnerFrame.contentDocument;
          if (frameDoc?.fonts?.ready) {
            await Promise.race([frameDoc.fonts.ready, new Promise((r) => setTimeout(r, 120))]);
          }
          await new Promise<void>((r) =>
            requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 35))),
          );
          const rep = win.__WB__.runAudit();
          const errors = rep.issues.filter((i) => i.severity === 'error').length;
          const warnings = rep.issues.filter((i) => i.severity === 'warning').length;
          batchResults.push({
            storyId: story.id,
            title: story.title,
            category: story.category,
            width: prof.width,
            scheme: prof.scheme,
            score: rep.score,
            errors,
            warnings,
            overflowX: rep.overflowX,
            issues: rep.issues,
          });
        }

        batchProgress.done++;
        if (rightTab === 'qa') renderQaSuiteTab();
      }
      if (batchCancelFlag) break;
    }
    }
  } finally {
    runnerFrame.remove();
    batchRunning = false;
    batchProgress.label = batchCancelFlag ? 'Cancelado' : 'Completado';
    if (rightTab === 'qa') renderQaSuiteTab();
    showToast(batchCancelFlag ? 'Batch QA cancelado.' : `Batch QA finalizado (${batchResults.length} checks).`);
  }
}

function renderQaSuiteTab() {
  const passCount = batchResults.filter((r) => r.errors === 0 && r.warnings === 0).length;
  const warnCount = batchResults.filter((r) => r.errors === 0 && r.warnings > 0).length;
  const failCount = batchResults.filter((r) => r.errors > 0).length;
  const pct = batchProgress.total > 0 ? Math.round((batchProgress.done / batchProgress.total) * 100) : 0;

  const matchesBatchFilter = (r: BatchQaRow): boolean => {
    if (batchStatusFilter === 'pass') return r.errors === 0 && r.warnings === 0;
    if (batchStatusFilter === 'warn') return r.errors === 0 && r.warnings > 0;
    if (batchStatusFilter === 'fail') return r.errors > 0;
    return true;
  };
  const sortedBatch = batchResults
    .filter(matchesBatchFilter)
    .sort((a, b) => a.score - b.score || b.errors - a.errors);

  setRightPanelHtml(`
    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Artboards en Lienzo</span>
        <button id="qa-recheck-all" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Auditar</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:5px">
        ${artboards
          .map((ab) => {
            const rep = runtimes.get(ab.id)?.audit;
            const cls = !rep ? '' : rep.score >= 90 ? 'is-ok' : rep.score >= 70 ? 'is-warn' : 'is-err';
            return `
              <button type="button" class="lab-batch-row" data-qa-jump-ab="${ab.id}">
                <span class="lab-batch-row-title">${escapeHtml(ab.label)} <span style="color:var(--lab-text-muted)">(${ab.width}px)</span></span>
                <span class="lab-qa-score ${cls}">${rep ? `${rep.score}/100` : '…'}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </section>

    <section class="mn-card" data-mn-variant="filled">
      <div class="lab-card-title">
        <span>Batch QA</span>
      </div>

      <div class="lab-field-grid">
        ${renderM3SelectField(
          'qa-batch-scope',
          'Alcance',
          `<option value="scenes" ${batchScope === 'scenes' ? 'selected' : ''}>Escenas (${SCENE_STORIES.length})</option>
          <option value="Acciones" ${batchScope === 'Acciones' ? 'selected' : ''}>Acciones</option>
          <option value="Contención" ${batchScope === 'Contención' ? 'selected' : ''}>Contención</option>
          <option value="Overlays" ${batchScope === 'Overlays' ? 'selected' : ''}>Overlays</option>
          <option value="Navegación" ${batchScope === 'Navegación' ? 'selected' : ''}>Navegación</option>
          <option value="Selección & Entradas" ${batchScope === 'Selección & Entradas' ? 'selected' : ''}>Entradas</option>
          <option value="Progreso & Media" ${batchScope === 'Progreso & Media' ? 'selected' : ''}>Progreso & Media</option>
          <option value="Pickers & Gestos" ${batchScope === 'Pickers & Gestos' ? 'selected' : ''}>Pickers & Gestos</option>
          <option value="Layout, Formas & Tema" ${batchScope === 'Layout, Formas & Tema' ? 'selected' : ''}>Layout, Formas & Tema</option>
          <option value="docs" ${batchScope === 'docs' ? 'selected' : ''}>Docs (${DOCS_PAGES.length} páginas)</option>
          <option value="all" ${batchScope === 'all' ? 'selected' : ''}>Todo (${ALL_STORIES.length})</option>`,
          { disabled: batchRunning },
        )}
        ${renderM3SelectField(
          'qa-batch-mode',
          'Matriz',
          `<option value="responsive" ${batchMatrixMode === 'responsive' ? 'selected' : ''}>320 · 360 · 844×390 · 840px</option>
          <option value="light-dark" ${batchMatrixMode === 'light-dark' ? 'selected' : ''}>360px Light + Dark</option>
          <option value="landscape" ${batchMatrixMode === 'landscape' ? 'selected' : ''}>Landscape Low (844·667)</option>`,
          { disabled: batchRunning },
        )}
      </div>

      <div class="lab-row">
        <button id="qa-batch-run" type="button" class="mn-button" data-mn-variant="${batchRunning ? 'outlined' : 'filled'}" data-mn-size="xs" style="flex:1">
          ${batchRunning ? 'Detener' : 'Ejecutar'}
        </button>
      </div>

      ${
        batchRunning || batchResults.length
          ? `
        <mn-progress value="${pct}" max="100"${batchRunning && batchProgress.total === 0 ? ' indeterminate' : ''} aria-label="Progreso Batch QA"></mn-progress>
        <div style="font-size:10.5px;color:var(--lab-text-muted);display:flex;justify-content:space-between;gap:6px">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(batchProgress.label)}</span>
          <span style="font-family:var(--lab-font-mono)">${batchProgress.done}/${batchProgress.total}</span>
        </div>
      `
          : ''
      }

      ${
        batchResults.length
          ? `
        <div class="lab-row" style="justify-content:space-between;gap:4px">
          <div class="lab-row" style="gap:4px" role="group" aria-label="Filtrar resultados Batch QA">
            <button type="button" class="mn-chip" data-mn-variant="filter" data-batch-filter="all" aria-pressed="${batchStatusFilter === 'all'}">Todos (${batchResults.length})</button>
            <button type="button" class="mn-chip" data-mn-variant="filter" data-batch-filter="pass" aria-pressed="${batchStatusFilter === 'pass'}"><span style="color:var(--lab-ok)">✓</span> Pass (${passCount})</button>
            <button type="button" class="mn-chip" data-mn-variant="filter" data-batch-filter="warn" aria-pressed="${batchStatusFilter === 'warn'}"><span style="color:var(--lab-warn)">⚠</span> Warn (${warnCount})</button>
            <button type="button" class="mn-chip" data-mn-variant="filter" data-batch-filter="fail" aria-pressed="${batchStatusFilter === 'fail'}"><span style="color:var(--lab-danger)">✕</span> Fail (${failCount})</button>
          </div>
          <div class="lab-row" style="gap:4px">
            <button id="qa-copy-md" type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">MD</button>
            <button id="qa-dl-json" type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">JSON</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:4px;max-block-size:320px;overflow-y:auto">
          ${
            sortedBatch.length
              ? sortedBatch
                  .map((r, i) => {
                    const cls = r.errors > 0 ? 'is-err' : r.warnings > 0 ? 'is-warn' : 'is-ok';
                    return `
                <button type="button" class="lab-batch-row" data-batch-idx="${i}" title="Clic para abrir ${escapeHtml(r.title)} a ${r.width}px en el lienzo">
                  <span class="lab-batch-row-title">${escapeHtml(r.title)} <span style="color:var(--lab-text-muted)">${r.width}px · ${r.scheme}</span></span>
                  <span class="lab-qa-score ${cls}">${r.score}</span>
                </button>
              `;
                  })
                  .join('')
              : `<div style="padding:8px;font-size:11px;color:var(--lab-text-muted);text-align:center">Sin resultados para este filtro.</div>`
          }
        </div>
      `
          : ''
      }
    </section>
  `);

  rightBodyEl.querySelector('#qa-recheck-all')?.addEventListener('click', () => {
    runAuditAll();
    showToast('Auditoría QA actualizada.');
  });
  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-qa-jump-ab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.qaJumpAb!;
      selectActiveArtboard(id);
      setRightTab('inspect');
    });
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#qa-batch-scope')?.addEventListener('change', (e) => {
    batchScope = (e.target as HTMLSelectElement).value as typeof batchScope;
  });
  rightBodyEl.querySelector<HTMLSelectElement>('#qa-batch-mode')?.addEventListener('change', (e) => {
    batchMatrixMode = (e.target as HTMLSelectElement).value as typeof batchMatrixMode;
  });
  rightBodyEl.querySelector('#qa-batch-run')?.addEventListener('click', () => {
    void runBatchQaSuite();
  });
  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-batch-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      batchStatusFilter = btn.dataset.batchFilter as typeof batchStatusFilter;
      renderQaSuiteTab();
    });
  });
  rightBodyEl.querySelector('#qa-copy-md')?.addEventListener('click', async () => {
    const md = buildBatchMarkdownReport(batchResults);
    try {
      await navigator.clipboard.writeText(md);
      showToast('Reporte QA Markdown copiado al portapapeles.');
    } catch {
      showToast('No se pudo copiar al portapapeles.');
    }
  });
  rightBodyEl.querySelector('#qa-dl-json')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ generatedAt: new Date().toISOString(), results: batchResults }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mn-qa-report-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  rightBodyEl.querySelectorAll<HTMLButtonElement>('[data-batch-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = sortedBatch[Number(btn.dataset.batchIdx)];
      if (!row) return;
      globalTheme.scheme = row.scheme;
      selectTargetStory(row.storyId);
      const ab = getActiveArtboard();
      if (ab) {
        ab.width = row.width;
        layoutAllArtboards();
      }
      setRightTab('inspect');
      scheduleAudit(260);
    });
  });
}

function setFocusOrderOverlay(next: boolean) {
  showFocusOrder = next;
  setToggleButtonState(btnFocusOrder, showFocusOrder);
  if (showFocusOrder) runAuditAll();
  layoutAllArtboards();
  if (rightTab === 'inspect') renderInspectTab();
}

function stopBreakpointSweep() {
  if (sweepRafId !== null) {
    cancelAnimationFrame(sweepRafId);
    sweepRafId = null;
  }
  setToggleButtonState(btnSweep, false);
  resizeHudEl.hidden = true;
}

function toggleBreakpointSweep() {
  if (sweepRafId !== null) {
    stopBreakpointSweep();
    scheduleAudit(150);
    return;
  }
  const ab = getActiveArtboard();
  if (!ab) return;
  setToggleButtonState(btnSweep, true);
  let curW = 320;
  let dir = 1;
  let lastTs = performance.now();

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    curW += dir * dt * 260;
    if (curW >= 1440) {
      curW = 1440;
      dir = -1;
    } else if (curW <= 320) {
      curW = 320;
      dir = 1;
    }
    ab.width = Math.round(curW);
    layoutAllArtboards();
    const wc = getWindowSizeClass(ab.width);
    const spec = M3_WINDOW_CLASS_SPECS[wc];
    resizeHudEl.hidden = false;
    resizeHudEl.classList.toggle('is-snapped', M3_BREAKPOINT_SNAPS.some((b) => Math.abs(ab.width - b) <= 6));
    resizeHudEl.textContent = `SWEEP ${ab.width}px · ${spec.label.toUpperCase()} (${spec.columns}c)`;
    resizeHudEl.style.left = '50%';
    resizeHudEl.style.top = '58px';
    sweepRafId = requestAnimationFrame(tick);
  };
  sweepRafId = requestAnimationFrame(tick);
}

// ============================================================================
// Tool Modes, Pan, Zoom & Ruler Drag-to-Create Guides
// ============================================================================
function setToolMode(next: ToolMode) {
  toolMode = next;
  workspaceEl.setAttribute('data-tool', next);
  document.querySelectorAll<HTMLButtonElement>('[data-tool-btn]').forEach((b) => {
    const active = b.dataset.toolBtn === next;
    b.setAttribute('aria-pressed', String(active));
    b.setAttribute('tabindex', active ? '0' : '-1');
  });
  if (next !== 'inspect' && hoveredInspect) {
    hoveredInspect = null;
    layoutAllArtboards();
  }
}

function setSpacePan(down: boolean) {
  if (spacePressed === down) return;
  spacePressed = down;
  workspaceEl.setAttribute('data-panning', String(down));
  if (down) workspaceEl.setAttribute('data-shield', 'active');
  else workspaceEl.removeAttribute('data-shield');
}

function startPan(e: PointerEvent) {
  e.preventDefault();
  const startX = e.clientX;
  const startY = e.clientY;
  const origX = camera.x;
  const origY = camera.y;
  workspaceEl.setAttribute('data-shield', 'active');
  workspaceEl.setAttribute('data-dragging-pan', 'true');

  const onMove = (ev: PointerEvent) => {
    camera.x = Math.round(origX + (ev.clientX - startX));
    camera.y = Math.round(origY + (ev.clientY - startY));
    applyCameraTransform();
  };

  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    workspaceEl.removeAttribute('data-dragging-pan');
    if (!spacePressed) workspaceEl.removeAttribute('data-shield');
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

viewportEl.addEventListener('pointerdown', (e) => {
  const onBg = e.target === viewportEl || e.target === worldEl;
  const isMiddle = e.button === 1;
  const isPanAction = isMiddle || spacePressed || toolMode === 'pan' || (onBg && e.button === 0);
  if (isPanAction) {
    startPan(e);
  }
});

viewportEl.addEventListener(
  'wheel',
  (e) => {
    const rect = viewportEl.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0022);
      camera = zoomAtPoint(camera, camera.zoom * factor, e.clientX - rect.left, e.clientY - rect.top);
      applyCameraTransform();
    } else if (e.target === viewportEl || e.target === worldEl || toolMode !== 'interact') {
      e.preventDefault();
      camera.x = Math.round(camera.x - e.deltaX);
      camera.y = Math.round(camera.y - e.deltaY);
      applyCameraTransform();
    }
  },
  { passive: false },
);

workspaceEl.addEventListener('pointermove', (e) => {
  pointerClientX = e.clientX;
  pointerClientY = e.clientY;
  drawRulers();
});

// Drag from Top/Left Rulers to create custom Figma guides on the active artboard!
function startRulerGuideDrag(axis: 'x' | 'y', e: PointerEvent) {
  const ab = getActiveArtboard();
  const rt = ab ? runtimes.get(ab.id) : undefined;
  if (!ab || !rt || e.button !== 0) return;

  e.preventDefault();
  const guide: RulerGuide = { id: `g-${++guideSeq}`, axis, position: 0 };
  const list = guidesByArtboard.get(ab.id) ?? [];
  list.push(guide);
  guidesByArtboard.set(ab.id, list);

  workspaceEl.setAttribute('data-shield', 'active');
  const screenRect = rt.screenEl.getBoundingClientRect();

  const onMove = (ev: PointerEvent) => {
    const raw = axis === 'x' ? (ev.clientX - screenRect.left) / camera.zoom : (ev.clientY - screenRect.top) / camera.zoom;
    const max = axis === 'x' ? ab.width : ab.height;
    guide.position = Math.max(0, Math.min(max, snapValue(raw, gridSettings.snapStep, gridSettings.snapToGrid && !ev.altKey)));
    renderArtboardOverlays(ab, rt);
    resizeHudEl.hidden = false;
    resizeHudEl.textContent = `Nueva guía ${axis.toUpperCase()} = ${guide.position}px`;
    resizeHudEl.style.left = `${ev.clientX + 12}px`;
    resizeHudEl.style.top = `${ev.clientY + 12}px`;
  };

  const onUp = (ev: PointerEvent) => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    workspaceEl.removeAttribute('data-shield');
    resizeHudEl.hidden = true;

    const vpRect = viewportEl.getBoundingClientRect();
    const droppedOutside = axis === 'y' ? ev.clientY < vpRect.top : ev.clientX < vpRect.left;
    if (droppedOutside) {
      guidesByArtboard.set(
        ab.id,
        (guidesByArtboard.get(ab.id) ?? []).filter((g) => g.id !== guide.id),
      );
      renderArtboardOverlays(ab, rt);
    } else if (rightTab === 'grid') {
      renderRightPanel();
    }
  };

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

rulerXCanvas.addEventListener('pointerdown', (e) => startRulerGuideDrag('y', e));
rulerYCanvas.addEventListener('pointerdown', (e) => startRulerGuideDrag('x', e));
rulerCornerEl.addEventListener('click', fitAllArtboards);

// ============================================================================
// Keyboard Shortcuts (Figma-Compatible) & Iframe Message Forwarding
// ============================================================================
function handleShortcut(code: string, key: string, shiftKey: boolean, ctrlKey: boolean, metaKey: boolean): boolean {
  const mod = ctrlKey || metaKey;

  if (shiftKey && code === 'Digit1') {
    fitAllArtboards();
    return true;
  }
  if ((shiftKey || mod) && code === 'Digit0') {
    resetZoom100();
    return true;
  }
  if (shiftKey && code === 'KeyG') {
    gridSettings.visible = !gridSettings.visible;
    setToggleButtonState(btnGridToggle, gridSettings.visible);
    savePrefs();
    layoutAllArtboards();
    if (rightTab === 'grid') renderRightPanel();
    return true;
  }
  if (shiftKey && code === 'KeyR') {
    gridSettings.rulers = !gridSettings.rulers;
    workspaceEl.setAttribute('data-rulers', String(gridSettings.rulers));
    drawRulers();
    savePrefs();
    if (rightTab === 'grid') renderRightPanel();
    return true;
  }
  if (shiftKey && code === 'KeyF') {
    setFocusOrderOverlay(!showFocusOrder);
    return true;
  }
  if (key === '+' || key === '=' || (mod && code === 'Equal')) {
    zoomAroundCenter(stepZoom(camera.zoom, 1));
    return true;
  }
  if (key === '-' || (mod && code === 'Minus')) {
    zoomAroundCenter(stepZoom(camera.zoom, -1));
    return true;
  }
  if (!mod && !shiftKey) {
    if (code === 'KeyV') {
      setToolMode('interact');
      return true;
    }
    if (code === 'KeyH') {
      setToolMode('pan');
      return true;
    }
    if (code === 'KeyI') {
      setToolMode('inspect');
      return true;
    }
    if (code === 'Escape') {
      if (appEl.getAttribute('data-mobile-left') === 'true' || appEl.getAttribute('data-mobile-right') === 'true') {
        closeMobileDrawers();
        return true;
      }
      stopBreakpointSweep();
      pinnedInspect = null;
      highlightRectByArtboard.clear();
      setToolMode('interact');
      layoutAllArtboards();
      if (rightTab === 'inspect') renderRightPanel();
      return true;
    }
  }
  return false;
}

window.addEventListener('keydown', (e) => {
  const tag = (e.target as Element | null)?.tagName;
  const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable;
  if (isTyping) return;
  if (e.code === 'Space') {
    e.preventDefault();
    setSpacePan(true);
    return;
  }
  if (handleShortcut(e.code, e.key, e.shiftKey, e.ctrlKey, e.metaKey)) {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') setSpacePan(false);
});

// Listen to host Docs theme-sync and forwarded zoom/space/log messages from embedded iframes
window.addEventListener('message', (e) => {
  const data = e.data as Record<string, unknown> | null;
  if (!data) return;

  if (data.source === 'mn-docs' && data.type === 'theme-sync') {
    if (typeof data.seed === 'string' && HEX_COLOR_RE.test(data.seed)) {
      globalTheme.seed = data.seed.toUpperCase();
    }
    if (typeof data.variant === 'string' && THEME_VARIANTS.includes(data.variant as ThemeVariant)) {
      globalTheme.variant = data.variant as ThemeVariant;
    }
    if (data.scheme === 'dark' || data.scheme === 'light' || data.scheme === 'auto') {
      studioTheme = data.scheme === 'dark' ? 'dark' : 'light';
      globalTheme.scheme = studioTheme;
    }
    if (data.contrast === 'standard' || data.contrast === 'medium' || data.contrast === 'high') {
      globalTheme.contrast = data.contrast;
    }
    applyStudioTheme();
    syncAllArtboards(false);
    if (rightTab === 'design') renderRightPanel();
    return;
  }

  // Forward modal state reported by embedded workbench artboard iframes (dialogs/sheets/morph)
  // so the Docs host can extend its scrim when Lab itself is embedded via ?embed=docs.
  if (data.source === 'mn-wb' && data.type === 'modal-state') {
    const sourceWindow = e.source as Window | null;
    let isArtboardFrame = false;
    if (sourceWindow) {
      for (const artRt of runtimes.values()) {
        try {
          if (artRt.iframe.contentWindow === sourceWindow) {
            isArtboardFrame = true;
            break;
          }
        } catch {
          // ignore inaccessible frame
        }
      }
    }
    if (sourceWindow && isArtboardFrame) {
      const open = Boolean(data.open);
      const rawCount = Number(data.count ?? 0);
      const count = open ? Math.max(1, Number.isFinite(rawCount) ? Math.trunc(rawCount) : 1) : 0;
      if (count > 0) artboardModalStates.set(sourceWindow, count);
      else artboardModalStates.delete(sourceWindow);
      labModalBridge?.sync();
    }
    return;
  }

  if (data.source !== 'mn-wb') return;

  const abId = String(data.artboardId ?? '');
  const ab = artboards.find((a) => a.id === abId);
  const rt = runtimes.get(abId);

  if (data.type === 'ready' || data.type === 'rendered') {
    if (ab && rt) {
      rt.ready = true;
      if (ab.autoHeight && typeof data.contentHeight === 'number') {
        ab.height = Math.min(2400, Math.max(320, Math.round(data.contentHeight)));
        layoutAllArtboards();
      }
      scheduleAudit(200);
    }
  } else if (data.type === 'log' && typeof data.message === 'string') {
    pushLog(`${ab ? `[${ab.width}px]` : ''} ${data.message}`);
  } else if (data.type === 'wheel-zoom' && ab && rt) {
    const vpRect = viewportEl.getBoundingClientRect();
    const screenRect = rt.screenEl.getBoundingClientRect();
    const anchorX = screenRect.left - vpRect.left + Number(data.clientX ?? 0) * camera.zoom;
    const anchorY = screenRect.top - vpRect.top + Number(data.clientY ?? 0) * camera.zoom;
    const factor = Math.exp(-Number(data.deltaY ?? 0) * 0.0022);
    camera = zoomAtPoint(camera, camera.zoom * factor, anchorX, anchorY);
    applyCameraTransform();
  } else if (data.type === 'space') {
    setSpacePan(Boolean(data.down));
  } else if (data.type === 'shortcut') {
    handleShortcut(
      String(data.code ?? ''),
      String(data.key ?? ''),
      Boolean(data.shiftKey),
      Boolean(data.ctrlKey),
      Boolean(data.metaKey),
    );
  } else if (data.type === 'scroll' && ab && rt) {
    if (highlightRectByArtboard.has(ab.id) || pinnedInspect?.artboardId === ab.id) {
      highlightRectByArtboard.delete(ab.id);
      if (pinnedInspect?.artboardId === ab.id) pinnedInspect = null;
      renderArtboardOverlays(ab, rt);
    }
    if (syncScrollEnabled && typeof data.scrollY === 'number') {
      const sy = data.scrollY;
      for (const other of artboards) {
        if (other.id === ab.id) continue;
        const ort = runtimes.get(other.id);
        if (!ort) continue;
        const ob = getIframeBridge(ort);
        if (ob?.setScroll) ob.setScroll(sy);
        else ort.iframe.contentWindow?.scrollTo({ top: sy, behavior: 'auto' });
      }
    }
  }
});

// ============================================================================
// Wire Static Toolbar & Sidebar Controls
// ============================================================================
matrixSel.innerHTML = MATRIX_PRESETS.map(
  (m) => `<option value="${m.id}" title="${escapeHtml(m.description)}">${escapeHtml(m.label)}</option>`,
).join('');

matrixSel.addEventListener('change', () => {
  const preset = MATRIX_PRESETS.find((m) => m.id === matrixSel.value);
  if (!preset) return;
  activeMatrixId = preset.id;
  rebuildArtboards(preset.artboards, true);
});

document.getElementById('btn-add-ab-mini')!.addEventListener('click', () => addArtboard());

const compTabBtn = document.querySelector<HTMLButtonElement>('[data-left-tab="components"]');
if (compTabBtn) compTabBtn.textContent = `Comp (${CORE_STORIES.length + ADVANCED_STORIES.length})`;

document.querySelectorAll<HTMLButtonElement>('[data-tool-btn]').forEach((btn) => {
  btn.addEventListener('click', () => setToolMode(btn.dataset.toolBtn as ToolMode));
});

btnGridToggle.addEventListener('click', () => {
  gridSettings.visible = !gridSettings.visible;
  setToggleButtonState(btnGridToggle, gridSettings.visible);
  savePrefs();
  layoutAllArtboards();
  if (rightTab === 'grid') renderRightPanel();
});

btnFocusOrder.addEventListener('click', () => setFocusOrderOverlay(!showFocusOrder));

btnSyncScroll.addEventListener('click', () => {
  syncScrollEnabled = !syncScrollEnabled;
  setToggleButtonState(btnSyncScroll, syncScrollEnabled);
  savePrefs();
  showToast(syncScrollEnabled ? 'Scroll sincronizado' : 'Scroll independiente');
});

btnSweep.addEventListener('click', toggleBreakpointSweep);

document.getElementById('btn-zoom-in')!.addEventListener('click', () => zoomAroundCenter(stepZoom(camera.zoom, 1)));
document.getElementById('btn-zoom-out')!.addEventListener('click', () => zoomAroundCenter(stepZoom(camera.zoom, -1)));
document.getElementById('btn-zoom-fit')!.addEventListener('click', fitAllArtboards);
hudZoomEl.addEventListener('click', resetZoom100);

zoomSel.addEventListener('change', () => {
  zoomAroundCenter(clampZoom(Number(zoomSel.value)));
});

btnStudioTheme.addEventListener('click', () => {
  studioTheme = studioTheme === 'dark' ? 'light' : 'dark';
  applyStudioTheme();
  savePrefs();
});

function closeMobileDrawers() {
  appEl.setAttribute('data-mobile-left', 'false');
  appEl.setAttribute('data-mobile-right', 'false');
  if (window.innerWidth <= 720) {
    btnToggleLeft.setAttribute('aria-pressed', 'false');
    btnToggleRight.setAttribute('aria-pressed', 'false');
  }
}

document.getElementById('btn-close-left')?.addEventListener('click', closeMobileDrawers);
document.getElementById('btn-close-right')?.addEventListener('click', closeMobileDrawers);

if (window.innerWidth <= 720) {
  btnToggleLeft.setAttribute('aria-pressed', 'false');
  btnToggleRight.setAttribute('aria-pressed', 'false');
}

btnToggleLeft.addEventListener('click', () => {
  if (window.innerWidth <= 720) {
    const open = appEl.getAttribute('data-mobile-left') === 'true';
    appEl.setAttribute('data-mobile-left', String(!open));
    if (!open) {
      appEl.setAttribute('data-mobile-right', 'false');
      btnToggleRight.setAttribute('aria-pressed', 'false');
    }
    btnToggleLeft.setAttribute('aria-pressed', String(!open));
    return;
  }
  const hidden = appEl.getAttribute('data-hide-left') === 'true';
  appEl.setAttribute('data-hide-left', String(!hidden));
  btnToggleLeft.setAttribute('aria-pressed', String(hidden));
  requestAnimationFrame(drawRulers);
});

btnToggleRight.addEventListener('click', () => {
  if (window.innerWidth <= 720) {
    const open = appEl.getAttribute('data-mobile-right') === 'true';
    appEl.setAttribute('data-mobile-right', String(!open));
    if (!open) {
      appEl.setAttribute('data-mobile-left', 'false');
      btnToggleLeft.setAttribute('aria-pressed', 'false');
    }
    btnToggleRight.setAttribute('aria-pressed', String(!open));
    return;
  }
  const hidden = appEl.getAttribute('data-hide-right') === 'true';
  appEl.setAttribute('data-hide-right', String(!hidden));
  btnToggleRight.setAttribute('aria-pressed', String(hidden));
  requestAnimationFrame(drawRulers);
});

document.getElementById('btn-share-url')!.addEventListener('click', async () => {
  const u = new URL(window.location.href);
  u.searchParams.set('matrix', activeMatrixId);
  if (targetKind === 'docs') {
    u.searchParams.delete('comp');
    u.searchParams.set('docs', activeDocsPage);
  } else {
    u.searchParams.delete('docs');
    u.searchParams.set('comp', activeStoryId);
  }
  u.searchParams.set('scheme', globalTheme.scheme);
  u.searchParams.set('variant', globalTheme.variant);
  u.searchParams.set('contrast', globalTheme.contrast);
  u.searchParams.set('dir', globalTheme.dir);
  u.searchParams.set('density', globalTheme.density);
  u.searchParams.set('textScale', globalTheme.textScale);
  u.searchParams.set('speed', globalTheme.motionSpeed);
  if (globalTheme.vision !== 'none') u.searchParams.set('vision', globalTheme.vision);
  else u.searchParams.delete('vision');
  u.searchParams.set('seed', globalTheme.seed);
  u.searchParams.set('grid', gridSettings.visible ? '1' : '0');
  window.history.replaceState(null, '', u.toString());
  try {
    await navigator.clipboard.writeText(u.toString());
    showToast('Enlace del Lab copiado al portapapeles.');
  } catch {
    showToast('URL actualizada en la barra de direcciones.');
  }
});

// Left tabs & catalog clicks
document.querySelectorAll<HTMLButtonElement>('[data-left-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    leftTab = btn.dataset.leftTab as 'scenes' | 'components' | 'docs';
    syncTabListState('[data-left-tab]', 'leftTab', leftTab);
    renderCatalog();
  });
});

searchEl.addEventListener('input', () => {
  if (searchEl.value.trim() && leftTab === 'scenes') {
    // Keep searching scenes, or auto-switch if no scene matched and components match
    const matchScene = SCENE_STORIES.some((s) => s.title.toLowerCase().includes(searchEl.value.trim().toLowerCase()));
    if (!matchScene) {
      leftTab = 'components';
      syncTabListState('[data-left-tab]', 'leftTab', leftTab);
    }
  }
  renderCatalog();
});

catalogEl.addEventListener('click', (e) => {
  const stBtn = (e.target as Element).closest<HTMLButtonElement>('[data-select-story]');
  if (stBtn?.dataset.selectStory) {
    selectTargetStory(stBtn.dataset.selectStory);
    if (window.innerWidth <= 720) closeMobileDrawers();
    return;
  }
  const docBtn = (e.target as Element).closest<HTMLButtonElement>('[data-select-docs]');
  if (docBtn?.dataset.selectDocs) {
    selectTargetDocs(docBtn.dataset.selectDocs);
    if (window.innerWidth <= 720) closeMobileDrawers();
  }
});

layerListEl.addEventListener('click', (e) => {
  const delBtn = (e.target as Element).closest<HTMLButtonElement>('[data-del-ab]');
  if (delBtn?.dataset.delAb) {
    e.stopPropagation();
    removeArtboard(delBtn.dataset.delAb);
    return;
  }
  const row = (e.target as Element).closest<HTMLElement>('[data-layer-ab]');
  if (row?.dataset.layerAb) {
    selectActiveArtboard(row.dataset.layerAb);
    // Center camera gently on selected artboard
    const ab = getActiveArtboard();
    if (ab) {
      const vp = viewportEl.getBoundingClientRect();
      const wx = getArtboardWorldX(ab.id) + ab.width / 2;
      const wy = ab.height / 2;
      camera.x = Math.round(vp.width / 2 - wx * camera.zoom);
      camera.y = Math.round(vp.height / 2 - wy * camera.zoom);
      applyCameraTransform();
    }
  }
});

document.querySelectorAll<HTMLButtonElement>('[data-right-tab]').forEach((btn) => {
  btn.addEventListener('click', () =>
    setRightTab(btn.dataset.rightTab as 'design' | 'grid' | 'motion' | 'inspect' | 'qa'),
  );
});

window.addEventListener('resize', () => {
  if (window.innerWidth > 720) {
    btnToggleLeft.setAttribute('aria-pressed', String(appEl.getAttribute('data-hide-left') !== 'true'));
    btnToggleRight.setAttribute('aria-pressed', String(appEl.getAttribute('data-hide-right') !== 'true'));
  }
  drawRulers();
});

// ============================================================================
// Bootstrap from LocalStorage + URL Params + Real M3E Runtime
// ============================================================================
defineElements();
defineThemeElement();
if (isDocsEmbed) {
  document.documentElement.setAttribute('data-lab-embed', 'docs');
}
loadPrefs();
workspaceEl.setAttribute('data-rulers', String(gridSettings.rulers));
setToggleButtonState(btnGridToggle, gridSettings.visible);
setToggleButtonState(btnFocusOrder, showFocusOrder);
setToggleButtonState(btnSyncScroll, syncScrollEnabled);
setToggleButtonState(btnSweep, false);
const initParams = new URLSearchParams(window.location.search);
const urlSeed = initParams.get('seed');
const urlVariant = initParams.get('variant');
if (!urlSeed || !urlVariant) {
  try {
    const docsRaw = localStorage.getItem(DOCS_THEME_KEY);
    if (docsRaw) {
      const docsTheme = JSON.parse(docsRaw) as { seed?: unknown; variant?: unknown };
      if (!urlSeed && typeof docsTheme.seed === 'string' && HEX_COLOR_RE.test(docsTheme.seed)) {
        globalTheme.seed = docsTheme.seed.toUpperCase();
      }
      if (!urlVariant && typeof docsTheme.variant === 'string' && THEME_VARIANTS.includes(docsTheme.variant as ThemeVariant)) {
        globalTheme.variant = docsTheme.variant as ThemeVariant;
      }
    }
  } catch {
    // ignore malformed docs theme storage
  }
}
if (initParams.get('scheme') === 'dark') globalTheme.scheme = 'dark';
if (urlVariant && THEME_VARIANTS.includes(urlVariant as ThemeVariant)) {
  globalTheme.variant = urlVariant as ThemeVariant;
}
if (initParams.get('contrast')) globalTheme.contrast = initParams.get('contrast') as ThemeContrast;
if (initParams.get('dir') === 'rtl') globalTheme.dir = 'rtl';
if (initParams.get('density')) globalTheme.density = initParams.get('density') as GlobalThemeState['density'];
if (initParams.get('textScale')) globalTheme.textScale = initParams.get('textScale') as TextScale;
if (initParams.get('speed')) globalTheme.motionSpeed = initParams.get('speed') as MotionSpeed;
if (initParams.get('vision')) {
  globalTheme.vision = initParams.get('vision') as VisionSimMode;
  workspaceEl.setAttribute('data-vision', globalTheme.vision);
}
if (urlSeed && HEX_COLOR_RE.test(urlSeed)) globalTheme.seed = urlSeed.toUpperCase();
if (initParams.get('grid') === '0') {
  gridSettings.visible = false;
  setToggleButtonState(btnGridToggle, false);
}
applyStudioTheme();
document.fonts?.ready.then(() => drawRulers()).catch(() => {});

if (initParams.get('docs')) {
  targetKind = 'docs';
  activeDocsPage = initParams.get('docs')!;
  leftTab = 'docs';
} else if (initParams.get('comp')) {
  const st = getStoryById(initParams.get('comp')!);
  activeStoryId = st.id;
  knobState = defaultKnobsFor(st);
  leftTab = st.category === 'Escenas Responsive' ? 'scenes' : 'components';
} else {
  const st = getStoryById('scene-workspace');
  activeStoryId = st.id;
  knobState = defaultKnobsFor(st);
}

const disposeAppEnhancers = enhanceAll(appEl);
window.addEventListener('beforeunload', () => {
  labModalBridge?.dispose();
  disposeAppEnhancers();
  disposeCatalogEnhancers?.();
  disposeLayerEnhancers?.();
  disposeRightEnhancers?.();
});
syncTabListState('[data-left-tab]', 'leftTab', leftTab);
syncTabListState('[data-right-tab]', 'rightTab', rightTab);

const reqMatrix = initParams.get('matrix') ?? initParams.get('preset');
const defaultMatrixId = !reqMatrix && window.innerWidth < 600 ? 'mobile-stress' : undefined;
const initialMatrix =
  MATRIX_PRESETS.find((m) => m.id === (reqMatrix ?? defaultMatrixId)) ?? MATRIX_PRESETS[0]!;
activeMatrixId = initialMatrix.id;
matrixSel.value = activeMatrixId;

hudTargetEl.textContent =
  targetKind === 'docs'
    ? (DOCS_PAGES.find((p) => p.id === activeDocsPage)?.title ?? 'Docs Live')
    : getStoryById(activeStoryId).title;

renderCatalog();
if (window.parent !== window) {
  labModalBridge = initEmbeddedModalBridge({
    source: 'mn-lab',
    getNestedCount: getNestedModalCount,
    dismissNested: dismissNestedArtboardModal,
  });
}
rebuildArtboards(initialMatrix.artboards, true);

// Keep screenToWorld referenced cleanly for external inspection handle
(window as unknown as Record<string, unknown>).__MONI_LAB__ = {
  getCamera: () => ({ ...camera }),
  screenToWorld: (sx: number, sy: number) => screenToWorld(camera, sx, sy),
  getArtboards: () => artboards.map((a) => ({ ...a })),
  fitAll: fitAllArtboards,
  runAuditAll,
};
