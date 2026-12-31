/**
 * Isolated Component Workbench & QA Lab Controller.
 * Supports direct URL targeting AND seamless live embedding inside the M3E Visual & Responsive Lab (`lab.html`).
 *
 * Examples:
 *   /workbench.html?comp=button
 *   /workbench.html?comp=button&isolate=1&scheme=dark&dir=rtl&zoom=2
 *   /workbench.html?comp=scene-workspace&isolate=1&embed=lab
 */

import {
  enhanceAll,
  showSnackbar,
  positionAnchored,
  transformCssPrefix,
  transformHtmlPrefix,
} from '@moni-labs/ui';
import { defineElements } from '@moni-labs/ui-elements';
import {
  applyTheme,
  defineThemeElement,
  THEME_VARIANTS,
  type ThemeScheme,
  type ThemeContrast,
  type ThemeVariant,
} from '@moni-labs/ui-theme';
import { initEmbeddedModalBridge } from '../embedded-modal-bridge.ts';
import { buildShortSelector, inspectElementAtPoint, runViewportAudit } from '../lab/audit.ts';
import { SAFE_AREA_INSETS } from '../lab/presets.ts';
import { applyForcedState, installForcedPseudoStyles, SEVEN_STATES } from '../lab/pseudo-states.ts';
import type {
  FrameProbeResult,
  LabMotionMode,
  LiveAnimationInfo,
  MotionSpeed,
  PreviewMode,
  QaOverlayMode,
  RectBox,
  SafeAreaPreset,
  TextScale,
  WorkbenchBridgeHandle,
  WorkbenchSyncPayload,
} from '../lab/types.ts';
import { ADVANCED_STORIES } from './stories-advanced.ts';
import { CORE_STORIES } from './stories-core.ts';
import { SCENE_STORIES } from './stories-scenes.ts';
import type { ComponentStory, KnobValues } from './types.ts';

defineElements();
defineThemeElement();

const ALL_STORIES: readonly ComponentStory[] = [...SCENE_STORIES, ...CORE_STORIES, ...ADVANCED_STORIES];
const CATEGORIES = [
  'Escenas Responsive',
  'Acciones',
  'Contención',
  'Overlays',
  'Navegación',
  'Selección & Entradas',
  'Progreso & Media',
  'Pickers & Gestos',
  'Layout, Formas & Tema',
] as const;

const STORY_TO_DOCS_SLUG: Readonly<Record<string, string>> = {
  button: 'buttons',
  'icon-button': 'icon-buttons',
  'button-group': 'button-groups',
  'split-button': 'split-buttons',
  fab: 'fabs',
  'fab-menu': 'fab-menu',
  toolbar: 'toolbars',
  card: 'cards',
  badge: 'badges',
  divider: 'accordion-divider',
  list: 'lists',
  accordion: 'accordion-divider',
  table: 'data-table',
  dialog: 'dialogs',
  'morph-modal': 'dialogs',
  sheet: 'sheets',
  menu: 'menus',
  snackbar: 'snackbar',
  tooltip: 'tooltips',
  'app-bar': 'app-bars',
  'nav-bar': 'navigation-bar',
  'nav-rail': 'navigation-rail',
  tabs: 'tabs',
  'nav-drawer': 'navigation-drawer',
  'checkbox-radio': 'checkbox',
  switch: 'switch',
  slider: 'sliders',
  'slider-range': 'sliders',
  chips: 'chips',
  'text-field': 'text-fields',
  search: 'search',
  combobox: 'combobox',
  'data-table': 'data-table',
  select: 'select',
  'otp-input': 'otp-input',
  'command-palette': 'command-palette',
  'loading-indicator': 'loading-indicator',
  progress: 'progress-indicators',
  seekbar: 'progress-indicators',
  'date-picker': 'date-time-pickers',
  'time-picker': 'date-time-pickers',
  'carousel-swipe': 'carousel',
  extras: 'navigation-extras',
};

const STORY_TO_CAPTURE_SPECIMEN: Readonly<Record<string, string>> = {
  button: 'button-filled',
  'icon-button': 'icon-button-standard',
  'button-group': 'button-group-connected',
  'split-button': 'split-button-filled',
  fab: 'fab-default',
  'fab-menu': 'fab-menu',
  toolbar: 'toolbar-standard',
  card: 'card-elevated',
  badge: 'badge-dot',
  divider: 'divider-horizontal',
  list: 'list-standard',
  accordion: 'accordion-open',
  table: 'table',
  dialog: 'dialog',
  'morph-modal': 'morph-modal',
  sheet: 'sheet',
  menu: 'menu-standard',
  snackbar: 'snackbar',
  tooltip: 'tooltip-plain',
  'app-bar': 'app-bar-small',
  'nav-bar': 'nav-bar-compact',
  'nav-rail': 'nav-rail-collapsed',
  tabs: 'tabs',
  'nav-drawer': 'nav-drawer',
  'checkbox-radio': 'checkbox-unchecked',
  switch: 'switch-off',
  slider: 'slider-s',
  'slider-range': 'slider-range-range',
  chips: 'chips-assist',
  'text-field': 'text-field-outlined',
  search: 'search-bar',
  combobox: 'combobox',
  'data-table': 'table',
  select: 'select',
  'otp-input': 'otp-input',
  'command-palette': 'command-palette',
  'loading-indicator': 'loading-indicator-uncontained',
  progress: 'progress-linear',
  seekbar: 'seekbar-playing',
  'date-picker': 'date-picker-single',
  'time-picker': 'time-picker-12h',
  'carousel-swipe': 'carousel',
  extras: 'stepper',
};

const THEME_STORAGE_KEY = 'moni-ui-docs-theme-v2';
const DEFAULT_THEME = {
  seed: '#6750A4',
  variant: 'tonal-spot' as ThemeVariant,
  scheme: 'light' as ThemeScheme,
  contrast: 'standard' as ThemeContrast,
};

const docEl = document.documentElement;
const navEl = document.getElementById('wb-nav')!;
const filterEl = document.getElementById('wb-filter') as HTMLInputElement;
const titleEl = document.getElementById('wb-title')!;
const knobsEl = document.getElementById('wb-knobs')!;
const knobsDividerEl = document.getElementById('wb-knobs-divider');
const stageEl = document.getElementById('wb-stage')!;
const logEl = document.getElementById('wb-event-log')!;
const sidebarEl = document.getElementById('wb-sidebar-panel');
const topbarEl = document.querySelector<HTMLElement>('.wb-topbar');
const moreBtn = document.getElementById('wb-more-btn') as HTMLButtonElement;
const morePopover = document.getElementById('wb-more-popover')!;

const modeSel = document.getElementById('wb-mode') as HTMLSelectElement;
const schemeSel = document.getElementById('wb-scheme') as HTMLSelectElement;
const contrastSel = document.getElementById('wb-contrast') as HTMLSelectElement;
const motionSel = document.getElementById('wb-motion') as HTMLSelectElement;
const dirSel = document.getElementById('wb-dir') as HTMLSelectElement;
const densitySel = document.getElementById('wb-density') as HTMLSelectElement;
const zoomSel = document.getElementById('wb-zoom') as HTMLSelectElement;
const overlaySel = document.getElementById('wb-overlay') as HTMLSelectElement;
const seedIn = document.getElementById('wb-seed') as HTMLInputElement;
const seedHexEl = document.getElementById('wb-seed-hex');
const isolateBtn = document.getElementById('wb-isolate-btn') as HTMLButtonElement;
const copyUrlBtn = document.getElementById('wb-copy-url-btn') as HTMLButtonElement;
const docsLinkEl = document.getElementById('wb-docs-link') as HTMLAnchorElement;
const captureLinkEl = document.getElementById('wb-capture-link') as HTMLAnchorElement;
const sidebarToggleBtn = document.getElementById('wb-sidebar-toggle') as HTMLButtonElement;
const sidebarCloseBtn = document.getElementById('wb-sidebar-close') as HTMLButtonElement;
const sidebarBackdrop = document.querySelector<HTMLElement>('.wb-sidebar-backdrop');

function setMobileSidebarOpen(open: boolean) {
  docEl.setAttribute('data-wb-sidebar-open', String(open));
  sidebarToggleBtn.setAttribute('aria-expanded', String(open));
}
setMobileSidebarOpen(false);
sidebarToggleBtn.addEventListener('click', () => {
  setMobileSidebarOpen(docEl.getAttribute('data-wb-sidebar-open') !== 'true');
});
sidebarCloseBtn.addEventListener('click', () => setMobileSidebarOpen(false));
sidebarBackdrop?.addEventListener('click', () => setMobileSidebarOpen(false));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && docEl.getAttribute('data-wb-sidebar-open') === 'true') {
    setMobileSidebarOpen(false);
  }
});

const params = new URLSearchParams(window.location.search);
const isLabEmbed = params.get('embed') === 'lab';
const isDocsEmbed = params.get('embed') === 'docs';
const artboardId = params.get('artboard') ?? '';

if (isDocsEmbed) {
  docEl.setAttribute('data-wb-embed', 'docs');
  docsLinkEl.target = '_top';
  captureLinkEl.target = '_blank';
  captureLinkEl.rel = 'noopener noreferrer';
}

// When embedded (Docs or Lab iframe), report modal <dialog> state so the host can
// extend the scrim over chrome that lives outside this document's viewport.
if (window.parent !== window) {
  initEmbeddedModalBridge({ source: 'mn-wb' });
}

function isValidHexSeed(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

function isThemeVariant(value: unknown): value is ThemeVariant {
  return typeof value === 'string' && (THEME_VARIANTS as readonly string[]).includes(value);
}

function isContrast(value: unknown): value is ThemeContrast {
  return value === 'standard' || value === 'medium' || value === 'high';
}

function resolveSavedDocsTheme(): Partial<{
  seed: string;
  variant: ThemeVariant;
  scheme: 'light' | 'dark';
  contrast: ThemeContrast;
}> {
  if (isLabEmbed) return {};
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<{
      seed: string;
      variant: ThemeVariant;
      scheme: 'light' | 'dark';
      contrast: ThemeContrast;
    }> = {};
    if (isValidHexSeed(parsed.seed)) out.seed = parsed.seed.toUpperCase();
    if (isThemeVariant(parsed.variant)) out.variant = parsed.variant;
    if (isContrast(parsed.contrast)) out.contrast = parsed.contrast;
    if (parsed.scheme === 'light' || parsed.scheme === 'dark') {
      out.scheme = parsed.scheme;
    } else if (parsed.scheme === 'auto') {
      out.scheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return out;
  } catch {
    return {};
  }
}

const savedDocsTheme = resolveSavedDocsTheme();
const urlVariant = params.get('variant');

let activeStory: ComponentStory = ALL_STORIES.find((s) => s.id === 'button') ?? ALL_STORIES[0]!;
let activeVariant: ThemeVariant = isThemeVariant(urlVariant)
  ? urlVariant
  : (savedDocsTheme.variant ?? DEFAULT_THEME.variant);
let activeMotion: LabMotionMode = (params.get('motion') as LabMotionMode) || 'expressive';
let activeMotionSpeed: MotionSpeed = (params.get('speed') as MotionSpeed) || '1';
let activeTextScale: TextScale = (params.get('textScale') as TextScale) || '1';
let activeSafeArea: SafeAreaPreset = 'none';
let activeForcedColors = false;
let activeStateMatrix = false;
let activePrefixPreview: 'mn' | 'acme' = 'mn';
let knobState: KnobValues = {};
let disposers: Array<() => void> = [];
let disposeKnobs: (() => void) | null = null;
let disposeMoreAnchor: (() => void) | null = null;
let eventLog: string[] = [];
let suppressScrollSync = false;

let origAnimate: typeof Element.prototype.animate | null = null;
let animatePatched = false;

function ensureAnimatePatch(enable: boolean) {
  if (typeof Element === 'undefined' || typeof Element.prototype.animate !== 'function') return;
  if (enable && !animatePatched) {
    origAnimate = Element.prototype.animate;
    animatePatched = true;
    Element.prototype.animate = function patchedAnimate(...args: Parameters<typeof Element.prototype.animate>) {
      const anim = origAnimate!.apply(this, args);
      const rate = Number(activeMotionSpeed) || 1;
      if (rate !== 1) {
        try {
          anim.playbackRate = rate;
        } catch {
          // ignore
        }
      }
      return anim;
    };
  } else if (!enable && animatePatched && origAnimate) {
    Element.prototype.animate = origAnimate;
    animatePatched = false;
  }
}

function applyPlaybackRateAll(rate: number) {
  const applyOnRoot = (root: Document | ShadowRoot) => {
    if (typeof root.getAnimations === 'function') {
      for (const anim of root.getAnimations()) {
        try {
          anim.playbackRate = rate;
        } catch {
          // ignore immutable timelines
        }
      }
    }
    root.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) applyOnRoot(el.shadowRoot);
    });
  };
  applyOnRoot(document);
}

function applyMotionSpeed(speedStr: MotionSpeed) {
  const rate = Math.max(0.05, Math.min(2, Number(speedStr) || 1));
  const mult = 1 / rate;
  ensureAnimatePatch(rate !== 1);
  let styleEl = document.getElementById('wb-motion-speed-style') as HTMLStyleElement | null;
  if (rate === 1) {
    styleEl?.remove();
  } else {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'wb-motion-speed-style';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `
      :root, [data-mn-motion] {
        --mn-motion-spatial-fast: calc(var(--mn-motion-spatial-fast-duration) * ${mult.toFixed(2)}) var(--mn-motion-spatial-fast-easing);
        --mn-motion-spatial-fast-clamped: calc(var(--mn-motion-spatial-fast-duration) * ${mult.toFixed(2)}) var(--mn-motion-spatial-fast-clamped-easing);
        --mn-motion-spatial-default: calc(var(--mn-motion-spatial-default-duration) * ${mult.toFixed(2)}) var(--mn-motion-spatial-default-easing);
        --mn-motion-spatial-slow: calc(var(--mn-motion-spatial-slow-duration) * ${mult.toFixed(2)}) var(--mn-motion-spatial-slow-easing);
        --mn-motion-effects-fast: calc(var(--mn-motion-effects-fast-duration) * ${mult.toFixed(2)}) var(--mn-motion-effects-fast-easing);
        --mn-motion-effects-default: calc(var(--mn-motion-effects-default-duration) * ${mult.toFixed(2)}) var(--mn-motion-effects-default-easing);
        --mn-motion-effects-slow: calc(var(--mn-motion-effects-slow-duration) * ${mult.toFixed(2)}) var(--mn-motion-effects-slow-easing);
      }
    `;
  }
  applyPlaybackRateAll(rate);
}

function notifyParent(type: string, data?: Record<string, unknown>) {
  if (!isLabEmbed || window.parent === window) return;
  window.parent.postMessage({ source: 'mn-wb', artboardId, type, ...data }, '*');
}

function log(msg: string) {
  const stamp = new Date().toISOString().slice(11, 23);
  const line = `[${stamp}] ${msg}`;
  eventLog.unshift(line);
  if (eventLog.length > 20) eventLog.pop();
  logEl.textContent = eventLog.slice(0, 4).join('  ·  ');
  notifyParent('log', { message: line });
}

function applySafeArea(preset: SafeAreaPreset) {
  const ins = SAFE_AREA_INSETS[preset] ?? SAFE_AREA_INSETS.none;
  docEl.style.setProperty('--mn-safe-top', `${ins.top}px`);
  docEl.style.setProperty('--mn-safe-bottom', `${ins.bottom}px`);
  docEl.style.setProperty('--mn-safe-left', `${ins.left}px`);
  docEl.style.setProperty('--mn-safe-right', `${ins.right}px`);
  docEl.style.setProperty('--mn-safe-inline-start', `${ins.left}px`);
  docEl.style.setProperty('--mn-safe-inline-end', `${ins.right}px`);
}

function applyForcedColorsSim(enabled: boolean) {
  let styleEl = document.getElementById('wb-hcm-sim-style') as HTMLStyleElement | null;
  if (!enabled) {
    styleEl?.remove();
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'wb-hcm-sim-style';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = `
    :root {
      --mn-color-surface: #000000;
      --mn-color-surface-container: #000000;
      --mn-color-surface-container-low: #000000;
      --mn-color-surface-container-high: #000000;
      --mn-color-surface-container-highest: #000000;
      --mn-color-on-surface: #ffffff;
      --mn-color-on-surface-variant: #ffffff;
      --mn-color-primary: #ffff00;
      --mn-color-on-primary: #000000;
      --mn-color-primary-container: #000000;
      --mn-color-on-primary-container: #ffff00;
      --mn-color-secondary-container: #000000;
      --mn-color-on-secondary-container: #ffffff;
      --mn-color-outline: #ffffff;
      --mn-color-outline-variant: #ffffff;
      --mn-color-error: #ff6b6b;
    }
    :where(.mn-button, .mn-card, .mn-chip, .mn-fab, .mn-field-box, .mn-dialog, .mn-sheet, .mn-menu) {
      border: 1px solid #ffffff;
      box-shadow: none;
    }
  `;
}

function applyPrefixPreviewSheet(prefix: 'mn' | 'acme') {
  let styleEl = document.getElementById('wb-acme-prefix-style') as HTMLStyleElement | null;
  if (prefix === 'mn') {
    styleEl?.remove();
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'wb-acme-prefix-style';
    const chunks: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (sheet.cssRules) {
          for (const r of Array.from(sheet.cssRules)) chunks.push(r.cssText);
        }
      } catch {}
    }
    styleEl.textContent = transformCssPrefix(chunks.join('\n'), 'acme', 'mn');
    document.head.appendChild(styleEl);
  }
}

function syncUrlState() {
  if (isLabEmbed) return;
  const u = new URL(window.location.href);
  u.searchParams.set('comp', activeStory.id);
  u.searchParams.set('scheme', schemeSel.value);
  u.searchParams.set('dir', dirSel.value);
  u.searchParams.set('density', densitySel.value);
  u.searchParams.set('contrast', contrastSel.value);
  u.searchParams.set('motion', activeMotion);
  u.searchParams.set('zoom', zoomSel.value);
  u.searchParams.set('overlay', overlaySel.value);
  if (docEl.getAttribute('data-wb-isolate') === 'true') {
    u.searchParams.set('isolate', '1');
  } else {
    u.searchParams.delete('isolate');
  }
  u.searchParams.set('seed', seedIn.value || '#6750A4');
  window.history.replaceState(null, '', u.toString());
}

function updateStoryLinks(storyId: string) {
  const docsSlug = STORY_TO_DOCS_SLUG[storyId];
  docsLinkEl.href = docsSlug ? `./index.html#/componentes/${docsSlug}` : './index.html#/componentes';
  const specimen = STORY_TO_CAPTURE_SPECIMEN[storyId];
  captureLinkEl.href = specimen
    ? `./capture.html?comp=${encodeURIComponent(specimen)}&preview=1`
    : './capture.html?preview=1';
}

function normalizeMotionParam(raw: string | null): LabMotionMode {
  if (raw === 'standard' || raw === 'reduced' || raw === 'expressive') return raw;
  return 'expressive';
}

function applyGlobals(persistUrl = false) {
  const scheme = schemeSel.value as ThemeScheme;
  const contrast = contrastSel.value as ThemeContrast;
  const seed = (seedIn.value || DEFAULT_THEME.seed).toUpperCase();
  if (seedHexEl) seedHexEl.textContent = seed;
  docEl.setAttribute('data-mn-scheme', scheme);
  docEl.setAttribute('data-mn-contrast', contrast);
  docEl.setAttribute('data-mn-motion', activeMotion === 'standard' ? 'standard' : 'expressive');
  docEl.setAttribute('data-mn-reduced-motion', activeMotion === 'reduced' ? 'true' : 'false');
  docEl.setAttribute('data-mn-text-scale', activeTextScale);
  docEl.setAttribute('dir', dirSel.value);
  docEl.setAttribute('data-mn-density', densitySel.value);
  docEl.setAttribute('data-wb-overlay', overlaySel.value);
  docEl.setAttribute('data-wb-zoomed', zoomSel.value !== '1' ? 'true' : 'false');
  stageEl.style.transform = zoomSel.value === '1' ? '' : `scale(${zoomSel.value})`;
  applySafeArea(activeSafeArea);
  applyForcedColorsSim(activeForcedColors);
  applyPrefixPreviewSheet(activePrefixPreview);
  applyMotionSpeed(activeMotionSpeed);
  applyTheme({ seed, variant: activeVariant, contrast, scheme });
  if (persistUrl) syncUrlState();
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

function renderNav(filterText = '') {
  if (isLabEmbed) return;
  const q = filterText.trim().toLowerCase();
  let html = '';
  for (const cat of CATEGORIES) {
    const items = ALL_STORIES.filter(
      (s) =>
        s.category === cat &&
        (!q || s.title.toLowerCase().includes(q) || s.id.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)),
    );
    if (!items.length) continue;
    html += `<div class="wb-cat-title">${cat}</div>`;
    for (const st of items) {
      html += `<button type="button" class="mn-nav-drawer-item wb-nav-btn" data-story-id="${st.id}" aria-current="${st.id === activeStory.id ? 'page' : 'false'}"><span>${escapeHtml(st.title)}</span></button>`;
    }
  }
  navEl.innerHTML = html;
}

function defaultKnobsFor(story: ComponentStory): KnobValues {
  const out: KnobValues = {};
  for (const k of story.knobs ?? []) {
    out[k.key] = k.defaultValue;
  }
  return out;
}

function renderKnobs(story: ComponentStory) {
  disposeKnobs?.();
  disposeKnobs = null;
  if (isLabEmbed) return;
  const defs = story.knobs ?? [];
  if (!defs.length) {
    knobsEl.hidden = true;
    if (knobsDividerEl) knobsDividerEl.hidden = true;
    knobsEl.innerHTML = '';
    return;
  }
  knobsEl.hidden = false;
  if (knobsDividerEl) knobsDividerEl.hidden = false;
  knobsEl.innerHTML = defs
    .map((k) => {
      const val = knobState[k.key] ?? k.defaultValue;
      const keyAttr = escapeHtml(k.key);
      const labelHtml = escapeHtml(k.label);
      const fieldId = `wb-knob-${keyAttr}`;
      if (k.type === 'select') {
        return `<div class="mn-field wb-field wb-knob-field" data-mn-density="-3"><div class="mn-field-box"><select id="${fieldId}" class="mn-field-input" data-knob="${keyAttr}" aria-label="${labelHtml}">${k.options
          .map((o) => `<option value="${escapeHtml(o)}" ${o === val ? 'selected' : ''}>${escapeHtml(o)}</option>`)
          .join('')}</select><label class="mn-field-label" for="${fieldId}">${labelHtml}</label></div></div>`;
      }
      if (k.type === 'boolean') {
        return `<mn-switch class="wb-knob-switch" data-knob="${keyAttr}" aria-label="${labelHtml}" ${val ? 'checked' : ''}><span>${labelHtml}</span></mn-switch>`;
      }
      if (k.type === 'range') {
        return `<div class="wb-knob wb-knob-range"><span class="wb-knob-label">${labelHtml}</span><mn-slider class="wb-knob-slider" min="${k.min}" max="${k.max}" step="${k.step ?? 1}" value="${val}" aria-label="${labelHtml}" data-knob="${keyAttr}"></mn-slider><span class="wb-knob-val">${val}</span></div>`;
      }
      return `<div class="mn-field wb-field wb-knob-field wb-knob-text" data-mn-density="-3"><div class="mn-field-box"><input id="${fieldId}" type="text" class="mn-field-input" value="${escapeHtml(String(val))}" placeholder=" " data-knob="${keyAttr}" aria-label="${labelHtml}" /><label class="mn-field-label" for="${fieldId}">${labelHtml}</label></div></div>`;
    })
    .join('');

  knobsEl.querySelectorAll<HTMLElement>('[data-knob]').forEach((control) => {
    const key = control.dataset.knob!;
    const tag = control.tagName.toLowerCase();
    if (tag === 'mn-switch') {
      control.addEventListener('change', () => {
        const next = Boolean((control as HTMLElement & { checked: boolean }).checked);
        if (knobState[key] === next) return;
        knobState[key] = next;
        renderStage();
      });
    } else if (tag === 'mn-slider') {
      const syncSlider = () => {
        const next = Number((control as HTMLElement & { value: string }).value);
        const valSpan = control.closest('.wb-knob-range')?.querySelector('.wb-knob-val');
        if (valSpan) valSpan.textContent = String(next);
        if (knobState[key] === next) return;
        knobState[key] = next;
        renderStage();
      };
      control.addEventListener('input', syncSlider);
      control.addEventListener('change', syncSlider);
    } else if (control instanceof HTMLSelectElement) {
      control.addEventListener('change', () => {
        if (knobState[key] === control.value) return;
        knobState[key] = control.value;
        renderStage();
      });
    } else if (control instanceof HTMLInputElement) {
      control.addEventListener('input', () => {
        if (knobState[key] === control.value) return;
        knobState[key] = control.value;
        renderStage();
      });
    }
  });

  disposeKnobs = enhanceAll(knobsEl);
}

function disposeAll() {
  for (const d of disposers) {
    try {
      d();
    } catch {
      // ignore teardown errors
    }
  }
  disposers = [];
}

function getContentHeight(): number {
  const stageRect = stageEl.getBoundingClientRect();
  const bodyH = Math.max(docEl.scrollHeight, document.body.scrollHeight, Math.ceil(stageRect.height + (activeStory.fullBleed ? 0 : 40)));
  return Math.max(240, bodyH);
}

function renderStage() {
  disposeAll();
  stageEl.innerHTML = '';
  docEl.setAttribute('data-wb-fullbleed', activeStory.fullBleed ? 'true' : 'false');

  const mode = modeSel.value as PreviewMode;
  const ctx = {
    knobs: knobState,
    mode,
    log,
    onCleanup: (fn: () => void) => disposers.push(fn),
  };

  if (activeStateMatrix) {
    installForcedPseudoStyles(document);
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px';
    for (const st of SEVEN_STATES) {
      const card = document.createElement('section');
      card.className = 'mn-card wb-section';
      card.setAttribute('data-mn-variant', 'filled');
      card.style.margin = '0';
      const head = document.createElement('div');
      head.className = 'wb-section-head';
      head.innerHTML = `<span class="wb-section-title">${st.label}</span><span class="wb-section-desc">:${st.id}</span>`;
      const divider = document.createElement('hr');
      divider.className = 'mn-divider';
      divider.setAttribute('aria-hidden', 'true');
      const body = document.createElement('div');
      if (activeStory.renderInteractive) activeStory.renderInteractive(body, ctx);
      else activeStory.renderMatrix(body, ctx);
      applyForcedState(body, st.id);
      card.append(head, divider, body);
      grid.appendChild(card);
    }
    stageEl.appendChild(grid);
  } else {
    if (mode !== 'matrix' && activeStory.renderInteractive) {
      activeStory.renderInteractive(stageEl, ctx);
    }
    if (mode !== 'interactive' || !activeStory.renderInteractive) {
      activeStory.renderMatrix(stageEl, ctx);
    }
  }

  if (activePrefixPreview === 'acme') {
    applyPrefixPreviewSheet('acme');
    stageEl.innerHTML = transformHtmlPrefix(stageEl.innerHTML, 'acme', 'mn');
    disposers.push(enhanceAll(stageEl, { prefix: 'acme' }));
  } else {
    disposers.push(enhanceAll(stageEl));
  }
  requestAnimationFrame(() => {
    notifyParent('rendered', { comp: activeStory.id, contentHeight: getContentHeight() });
  });
}

function selectStory(id: string, syncUrl = true, customKnobs?: KnobValues) {
  const found = ALL_STORIES.find((s) => s.id === id) ?? ALL_STORIES[0]!;
  activeStory = found;
  knobState = customKnobs ? { ...defaultKnobsFor(found), ...customKnobs } : defaultKnobsFor(found);
  titleEl.textContent = found.title;
  document.title = `${found.title} · Moni UI QA Workbench`;
  updateStoryLinks(found.id);
  eventLog = [];
  logEl.textContent = 'Listo.';
  renderNav(filterEl.value);
  renderKnobs(found);
  renderStage();
  if (syncUrl && !isLabEmbed) {
    syncUrlState();
  }
}

function syncLabState(payload: WorkbenchSyncPayload) {
  let needsGlobals = false;
  let needsRerender = false;
  let storyChanged = false;

  if (payload.seed && payload.seed.toLowerCase() !== seedIn.value.toLowerCase()) {
    seedIn.value = payload.seed;
    needsGlobals = true;
  }
  if (payload.variant && payload.variant !== activeVariant) {
    activeVariant = payload.variant;
    needsGlobals = true;
  }
  if (payload.scheme && payload.scheme !== schemeSel.value) {
    schemeSel.value = payload.scheme;
    needsGlobals = true;
  }
  if (payload.contrast && payload.contrast !== contrastSel.value) {
    contrastSel.value = payload.contrast;
    needsGlobals = true;
  }
  if (payload.motion && payload.motion !== activeMotion) {
    activeMotion = normalizeMotionParam(payload.motion);
    motionSel.value = activeMotion;
    needsGlobals = true;
  }
  if (payload.motionSpeed && payload.motionSpeed !== activeMotionSpeed) {
    activeMotionSpeed = payload.motionSpeed;
    needsGlobals = true;
  }
  if (payload.textScale && payload.textScale !== activeTextScale) {
    activeTextScale = payload.textScale;
    needsGlobals = true;
  }
  if (payload.dir && payload.dir !== dirSel.value) {
    dirSel.value = payload.dir;
    needsGlobals = true;
  }
  if (payload.density && payload.density !== densitySel.value) {
    densitySel.value = payload.density;
    needsGlobals = true;
  }
  if (payload.overlay && payload.overlay !== overlaySel.value) {
    overlaySel.value = payload.overlay;
    needsGlobals = true;
  }
  if (payload.safeArea && payload.safeArea !== activeSafeArea) {
    activeSafeArea = payload.safeArea;
    needsGlobals = true;
  }
  if (typeof payload.forcedColors === 'boolean' && payload.forcedColors !== activeForcedColors) {
    activeForcedColors = payload.forcedColors;
    needsGlobals = true;
  }
  if (typeof payload.stateMatrix === 'boolean' && payload.stateMatrix !== activeStateMatrix) {
    activeStateMatrix = payload.stateMatrix;
    needsRerender = true;
  }
  if (payload.prefixPreview && payload.prefixPreview !== activePrefixPreview) {
    activePrefixPreview = payload.prefixPreview;
    needsGlobals = true;
    needsRerender = true;
  }
  if (payload.mode && payload.mode !== modeSel.value) {
    modeSel.value = payload.mode;
    needsRerender = true;
  }
  if (payload.comp && payload.comp !== activeStory.id) {
    storyChanged = true;
  }

  if (needsGlobals) applyGlobals();

  if (storyChanged && payload.comp) {
    selectStory(payload.comp, false, payload.knobs);
  } else if (payload.knobs) {
    const merged = { ...defaultKnobsFor(activeStory), ...payload.knobs };
    const changed = JSON.stringify(merged) !== JSON.stringify(knobState);
    if (changed || needsRerender) {
      knobState = merged;
      renderStage();
    }
  } else if (needsRerender) {
    renderStage();
  }
}

function scrollRectIntoView(rect: RectBox) {
  const targetY = Math.max(0, window.scrollY + rect.y - window.innerHeight * 0.25);
  const targetX = Math.max(0, window.scrollX + rect.x - 24);
  window.scrollTo({ top: targetY, left: targetX, behavior: 'auto' });
}

// Wire standalone controls
navEl.addEventListener('click', (e) => {
  const btn = (e.target as Element).closest<HTMLButtonElement>('[data-story-id]');
  if (btn?.dataset.storyId) {
    selectStory(btn.dataset.storyId);
    if (window.innerWidth <= 640) setMobileSidebarOpen(false);
  }
});
filterEl.addEventListener('input', () => renderNav(filterEl.value));

[schemeSel, contrastSel, dirSel, densitySel, zoomSel, overlaySel, seedIn].forEach((el) => {
  el.addEventListener('input', () => applyGlobals(true));
  el.addEventListener('change', () => applyGlobals(true));
});
motionSel.addEventListener('change', () => {
  activeMotion = normalizeMotionParam(motionSel.value);
  applyGlobals(true);
});
modeSel.addEventListener('change', renderStage);

morePopover.addEventListener('toggle', (e) => {
  const isOpen = (e as ToggleEvent).newState === 'open';
  moreBtn.setAttribute('aria-expanded', String(isOpen));
  disposeMoreAnchor?.();
  disposeMoreAnchor = null;
  if (isOpen) {
    disposeMoreAnchor = positionAnchored(moreBtn, morePopover, {
      placement: 'bottom-end',
      offset: 6,
      repositionStrategy: 'resize',
    });
  }
});

let copyFeedbackTimer: number | null = null;
copyUrlBtn.addEventListener('click', async () => {
  syncUrlState();
  const url = window.location.href;
  let copied = false;
  try {
    await navigator.clipboard.writeText(url);
    copied = true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      copied = document.execCommand('copy');
      ta.remove();
    } catch {
      copied = false;
    }
  }
  if (copyFeedbackTimer !== null) window.clearTimeout(copyFeedbackTimer);
  const message = copied ? 'URL copiada al portapapeles' : 'No se pudo copiar la URL';
  copyUrlBtn.textContent = copied ? 'Copiado' : 'Error al copiar';
  log(message);
  showSnackbar(message, { durationMs: 2200 });
  copyFeedbackTimer = window.setTimeout(() => {
    copyUrlBtn.textContent = 'Copiar URL';
    copyFeedbackTimer = null;
  }, 1800);
});

isolateBtn.addEventListener('click', () => {
  const next = docEl.getAttribute('data-wb-isolate') !== 'true';
  docEl.setAttribute('data-wb-isolate', String(next));
  isolateBtn.textContent = next ? 'Controles' : 'Aislar';
  syncUrlState();
});

// Forward Figma canvas gestures & shortcuts when embedded inside lab.html
if (isLabEmbed) {
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        notifyParent('wheel-zoom', { deltaY: e.deltaY, clientX: e.clientX, clientY: e.clientY });
      }
    },
    { passive: false },
  );

  window.addEventListener('keydown', (e) => {
    const tag = (e.target as Element | null)?.tagName;
    const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement | null)?.isContentEditable;
    if (e.code === 'Space' && !isTyping) {
      e.preventDefault();
      notifyParent('space', { down: true });
      return;
    }
    if (!isTyping && (e.shiftKey || e.ctrlKey || e.metaKey || ['KeyV', 'KeyH', 'KeyI', 'Escape'].includes(e.code))) {
      notifyParent('shortcut', {
        code: e.code,
        key: e.key,
        shiftKey: e.shiftKey,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
      });
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      notifyParent('space', { down: false });
    }
  });

  window.addEventListener('scroll', () => {
    if (suppressScrollSync) return;
    notifyParent('scroll', { scrollX: window.scrollX, scrollY: window.scrollY });
  }, { passive: true });
}

// Initialize from URL parameters (hydrating missing theme defaults from docs localStorage outside Lab embed)
const startIsolated = params.get('isolate') === '1' || isLabEmbed;
if (startIsolated) {
  docEl.setAttribute('data-wb-isolate', 'true');
  isolateBtn.textContent = 'Controles';
}
if (params.get('mode')) modeSel.value = params.get('mode')!;
const urlScheme = params.get('scheme');
if (urlScheme === 'light' || urlScheme === 'dark') {
  schemeSel.value = urlScheme;
} else {
  schemeSel.value = savedDocsTheme.scheme ?? DEFAULT_THEME.scheme;
}
const urlContrast = params.get('contrast');
if (isContrast(urlContrast)) {
  contrastSel.value = urlContrast;
} else {
  contrastSel.value = savedDocsTheme.contrast ?? DEFAULT_THEME.contrast;
}
if (params.get('motion')) {
  activeMotion = normalizeMotionParam(params.get('motion'));
  motionSel.value = activeMotion;
}
if (params.get('dir')) dirSel.value = params.get('dir')!;
if (params.get('density')) densitySel.value = params.get('density')!;
if (params.get('zoom')) zoomSel.value = params.get('zoom')!;
if (params.get('overlay')) overlaySel.value = params.get('overlay')!;
const urlSeed = params.get('seed');
if (isValidHexSeed(urlSeed)) {
  seedIn.value = urlSeed.toUpperCase();
} else {
  seedIn.value = savedDocsTheme.seed ?? DEFAULT_THEME.seed;
}

// Sync theme live from Docs host when embedded via ?embed=docs
if (isDocsEmbed) {
  window.addEventListener('message', (e: MessageEvent) => {
    const data = e.data as Partial<WorkbenchSyncPayload & { source?: string; type?: string }> | null;
    if (!data || data.source !== 'mn-docs' || data.type !== 'theme-sync') return;
    syncLabState({
      seed: isValidHexSeed(data.seed) ? data.seed.toUpperCase() : undefined,
      variant: isThemeVariant(data.variant) ? data.variant : undefined,
      scheme: data.scheme === 'light' || data.scheme === 'dark' ? data.scheme : undefined,
      contrast: isContrast(data.contrast) ? data.contrast : undefined,
      density:
        data.density === '0' || data.density === '-1' || data.density === '-2' || data.density === '-3'
          ? data.density
          : undefined,
      dir: data.dir === 'ltr' || data.dir === 'rtl' ? data.dir : undefined,
    });
  });
}

// Enhance Workbench chrome (sidebar & topbar) without double-enhancing #wb-stage
if (sidebarEl) enhanceAll(sidebarEl);
if (topbarEl) enhanceAll(topbarEl);

applyGlobals(false);
selectStory(params.get('comp') ?? 'button', false);

const bridge: WorkbenchBridgeHandle = {
  stories: ALL_STORIES.map((s) => ({
    id: s.id,
    title: s.title,
    category: s.category,
    description: s.description,
    fullBleed: s.fullBleed,
    knobs: s.knobs,
  })),
  select: (id: string, syncUrl = true) => selectStory(id, syncUrl),
  setGlobals: (opts) => {
    syncLabState({
      scheme: opts.scheme as 'light' | 'dark' | undefined,
      contrast: opts.contrast as ThemeContrast | undefined,
      motion: opts.motion as LabMotionMode | undefined,
      dir: opts.dir as 'ltr' | 'rtl' | undefined,
      density: opts.density as '0' | '-1' | '-2' | '-3' | undefined,
      overlay: opts.overlay as QaOverlayMode | undefined,
      seed: opts.seed,
      variant: opts.variant as ThemeVariant | undefined,
      mode: opts.mode as PreviewMode | undefined,
    });
    if (opts.zoom) {
      zoomSel.value = opts.zoom;
      applyGlobals();
    }
    if (opts.isolate) {
      docEl.setAttribute('data-wb-isolate', opts.isolate === '1' ? 'true' : 'false');
    }
  },
  syncLabState,
  getEventLog: () => [...eventLog],
  getContentHeight,
  runAudit: () => runViewportAudit(document, window),
  inspectAt: (x: number, y: number) => inspectElementAtPoint(document, window, x, y),
  scrollRectIntoView,
  setScroll: (y: number) => {
    suppressScrollSync = true;
    window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
    requestAnimationFrame(() => {
      suppressScrollSync = false;
    });
  },
  getStageHtml: () => stageEl.innerHTML,
  getLiveAnimations: (): LiveAnimationInfo[] => {
    if (typeof document.getAnimations !== 'function') return [];
    return document.getAnimations().slice(0, 24).map((a) => {
      const eff = a.effect as KeyframeEffect | null;
      const timing = eff?.getComputedTiming?.();
      const target = eff?.target instanceof Element ? buildShortSelector(eff.target) : 'document';
      const name = (a as CSSAnimation).animationName || (a as CSSTransition).transitionProperty || 'waapi';
      return {
        name,
        target,
        durationMs: typeof timing?.duration === 'number' ? Math.round(timing.duration) : 0,
        currentTimeMs: typeof a.currentTime === 'number' ? Math.round(a.currentTime) : 0,
        playState: a.playState,
      };
    });
  },
  scrubAnimations: (ratio: number) => {
    if (typeof document.getAnimations !== 'function') return;
    const clamped = Math.max(0, Math.min(1, ratio));
    for (const a of document.getAnimations()) {
      const dur = (a.effect as KeyframeEffect | null)?.getComputedTiming?.().duration;
      if (typeof dur === 'number' && dur > 0) {
        try {
          a.pause();
          a.currentTime = dur * clamped;
        } catch {}
      }
    }
  },
  replayAnimations: () => {
    renderStage();
  },
  simulateLateUpgrade: () => {
    const raw = stageEl.innerHTML;
    disposeAll();
    stageEl.innerHTML = raw;
    log('late-upgrade: rendered raw SSR HTML, upgrading in 600ms...');
    setTimeout(() => {
      disposers.push(enhanceAll(stageEl, { prefix: activePrefixPreview }));
      log('late-upgrade: hydration completed');
    }, 600);
  },
  measureFrame: (): Promise<FrameProbeResult> =>
    new Promise((resolve) => {
      const t0 = performance.now();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          resolve({
            frameMs: Math.round((performance.now() - t0) * 10) / 10,
            domNodes: stageEl.querySelectorAll('*').length,
            runningAnimations:
              typeof document.getAnimations === 'function'
                ? document.getAnimations().filter((a) => a.playState === 'running').length
                : 0,
          });
        });
      });
    }),
};

(window as unknown as Record<string, unknown>).__WB__ = bridge;
notifyParent('ready', { comp: activeStory.id, contentHeight: getContentHeight() });
