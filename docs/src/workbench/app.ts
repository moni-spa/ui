/**
 * Isolated Component Workbench Controller.
 * Supports direct URL targeting and embedded rendering inside the Docs SPA (`?embed=docs`).
 *
 * Examples:
 *   /workbench.html?comp=button
 *   /workbench.html?comp=button&isolate=1&scheme=dark&dir=rtl&zoom=2
 */

import {
  enhanceAll,
  M3E_SHAPES,
  type M3EShapeName,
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
import { initLang } from '../docs/i18n.ts';
import { initEmbeddedModalBridge } from '../embedded-modal-bridge.ts';
import { ICONS, icon } from '../icons.ts';
import { buildShortSelector, inspectElementAtPoint, runViewportAudit } from './audit.ts';
import { applyForcedState, installForcedPseudoStyles, SEVEN_STATES } from './pseudo-states.ts';
import {
  SAFE_AREA_INSETS,
  type FrameProbeResult,
  type LiveAnimationInfo,
  type MotionSpeed,
  type PreviewMode,
  type QaOverlayMode,
  type RectBox,
  type SafeAreaPreset,
  type TextScale,
  type WorkbenchBridgeHandle,
  type WorkbenchMotionMode,
  type WorkbenchSyncPayload,
} from './audit-types.ts';
import { choice, escapeHtml, knobsHtml, listenKnobs } from './controls.ts';
import { ADVANCED_STORIES } from './stories-advanced.ts';
import { CORE_STORIES } from './stories-core.ts';
import type { ComponentStory, KnobValues } from './types.ts';
import { GROUPS, groupName, sayPair, storyLine, storyName, tr, VIEW, type ViewOption } from './words.ts';

defineElements();
defineThemeElement();

const ALL_STORIES: readonly ComponentStory[] = [...CORE_STORIES, ...ADVANCED_STORIES];
/** In the order of the list, which is also the one of “next” and “previous”. */
const IN_ORDER = GROUPS.flatMap((group) => ALL_STORIES.filter((story) => story.category === group.id));
/** Pieces that take all the width they are given: on a sheet of their own size they would be squeezed. */
const WIDE = new Set(['divider', 'list', 'accordion', 'table', 'data-table', 'app-bar', 'nav-bar', 'tabs', 'slider', 'slider-range', 'progress', 'seekbar', 'carousel-swipe', 'extras', 'foundations', 'elements-parity', 'fab-menu', 'menu', 'search']);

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
const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvasEl = el('wb-canvas');
const navEl = el('wb-nav');
const filterEl = el<HTMLInputElement>('wb-filter');
const titleEl = el('wb-title');
const knobsEl = el('wb-knobs');
const resetBtn = el<HTMLButtonElement>('wb-reset');
const stageEl = el('wb-stage');
const logEl = el('wb-event-log');
const sidebarEl = el('wb-sidebar-panel');
const sidebarToggleBtn = el<HTMLButtonElement>('wb-sidebar-toggle');
const schemeBtn = el<HTMLButtonElement>('wb-scheme');
const dirBtn = el<HTMLButtonElement>('wb-dir');
const copyBtn = el<HTMLButtonElement>('wb-copy');
const exitBtn = el<HTMLButtonElement>('wb-exit');
const seedsEl = el('wb-seeds');
const moreEl = el('wb-more');
const docsLinkEl = el<HTMLAnchorElement>('wb-docs-link');
const captureLinkEl = el<HTMLAnchorElement>('wb-capture-link');
const openLinkEl = el<HTMLAnchorElement>('wb-open');

initLang();
document.querySelectorAll<HTMLElement>('[data-en], [data-en-label], [data-en-placeholder]').forEach((node) => {
  const { en, enLabel, enPlaceholder } = node.dataset;
  if (en) node.textContent = tr(node.textContent!, en);
  if (enLabel) node.ariaLabel = tr(node.ariaLabel!, enLabel);
  if (enPlaceholder) (node as HTMLInputElement).placeholder = tr((node as HTMLInputElement).placeholder, enPlaceholder);
});

function setMobileSidebarOpen(open: boolean) {
  const was = docEl.getAttribute('data-wb-sidebar-open') === 'true';
  docEl.setAttribute('data-wb-sidebar-open', String(open));
  sidebarToggleBtn.setAttribute('aria-expanded', String(open));
  if (open) filterEl.focus();
  else if (was) sidebarToggleBtn.focus();
}
setMobileSidebarOpen(false);
sidebarToggleBtn.addEventListener('click', () => setMobileSidebarOpen(docEl.getAttribute('data-wb-sidebar-open') !== 'true'));
el('wb-sidebar-close').addEventListener('click', () => setMobileSidebarOpen(false));
document.querySelector('.wb-sidebar-backdrop')!.addEventListener('click', () => setMobileSidebarOpen(false));
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented) return;
  if (docEl.getAttribute('data-wb-sidebar-open') === 'true') setMobileSidebarOpen(false);
  else if (!exitBtn.hidden && !document.querySelector(':modal, :popover-open')) setIsolated(false);
});

const params = new URLSearchParams(window.location.search);
const isDocsEmbed = params.get('embed') === 'docs';

if (isDocsEmbed) {
  docEl.setAttribute('data-wb-embed', 'docs');
  docsLinkEl.target = '_top';
  captureLinkEl.target = '_blank';
  captureLinkEl.rel = 'noopener';
}

// When embedded in a Docs iframe, report modal <dialog> state so the host can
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

/** How the piece is seen. The address carries it, and so a link opens the same thing. */
const view = {
  mode: 'all' as PreviewMode,
  width: 'full',
  scheme: 'light' as 'light' | 'dark',
  contrast: DEFAULT_THEME.contrast,
  motion: 'expressive' as WorkbenchMotionMode,
  dir: 'ltr' as 'ltr' | 'rtl',
  density: '0',
  zoom: '1',
  overlay: 'none' as QaOverlayMode,
  seed: DEFAULT_THEME.seed,
};
const isOptionOf = (key: ViewOption['key'], value: unknown): value is string =>
  VIEW.find((one) => one.key === key)!.options.some(([id]) => id === value);

let activeMotionSpeed: MotionSpeed = (params.get('speed') as MotionSpeed) || '1';
let activeTextScale: TextScale = (params.get('textScale') as TextScale) || '1';
let activeSafeArea: SafeAreaPreset = 'none';
let activeForcedColors = false;
let activeStateMatrix = false;
let activePrefixPreview: 'mn' | 'acme' = 'mn';
let knobState: KnobValues = {};
let disposers: Array<() => void> = [];
let disposeKnobs: (() => void) | null = null;
let eventLog: string[] = [];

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

function log(msg: string) {
  const stamp = new Date().toISOString().slice(11, 23);
  eventLog.unshift(`[${stamp}] ${msg}`);
  if (eventLog.length > 20) eventLog.pop();
  showLog();
}

/** The last thing the piece has told, and the two before. */
function showLog() {
  const nothing = tr('Úsala y aquí verás lo que avisa', 'Use it, and see here what it tells');
  const lines = (eventLog.length ? eventLog.slice(0, 3) : [nothing]).map((line) => {
    const one = document.createElement('span');
    one.textContent = line.replace(/^\[[\d:.]+\] /, '');
    if (line !== nothing) one.title = line;
    return one;
  });
  logEl.toggleAttribute('data-new', false);
  logEl.replaceChildren(...lines);
  void logEl.offsetWidth;
  logEl.toggleAttribute('data-new', eventLog.length > 0);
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
  const u = new URL(window.location.href);
  u.searchParams.set('comp', activeStory.id);
  for (const key of ['scheme', 'dir', 'density', 'contrast', 'motion', 'zoom', 'overlay', 'seed'] as const) u.searchParams.set(key, view[key]);
  for (const [key, usual] of [['mode', 'all'], ['width', 'full']] as const) {
    if (view[key] === usual) u.searchParams.delete(key);
    else u.searchParams.set(key, view[key]);
  }
  if (docEl.getAttribute('data-wb-isolate') === 'true') u.searchParams.set('isolate', '1');
  else u.searchParams.delete('isolate');
  window.history.replaceState(null, '', u.toString());
  openLinkEl.href = ownAddress();
}

/** The address of what is on screen, outside the docs. */
function ownAddress(): string {
  const u = new URL(window.location.href);
  u.searchParams.set('comp', activeStory.id);
  u.searchParams.delete('embed');
  return u.toString();
}

function updateStoryLinks(storyId: string) {
  const docsSlug = STORY_TO_DOCS_SLUG[storyId];
  docsLinkEl.href = docsSlug ? `./index.html#/componentes/${docsSlug}` : './index.html#/componentes';
  const specimen = STORY_TO_CAPTURE_SPECIMEN[storyId];
  captureLinkEl.href = specimen
    ? `./capture.html?comp=${encodeURIComponent(specimen)}&preview=1`
    : './capture.html?preview=1';
  openLinkEl.href = ownAddress();
}

function normalizeMotionParam(raw: string | null): WorkbenchMotionMode {
  if (raw === 'standard' || raw === 'reduced' || raw === 'expressive') return raw;
  return 'expressive';
}

function applyGlobals(persistUrl = false) {
  const { scheme, contrast, motion } = view;
  const seed = view.seed.toUpperCase();
  docEl.setAttribute('data-mn-scheme', scheme);
  docEl.setAttribute('data-mn-contrast', contrast);
  docEl.setAttribute('data-mn-motion', motion === 'standard' ? 'standard' : 'expressive');
  docEl.setAttribute('data-mn-reduced-motion', motion === 'reduced' ? 'true' : 'false');
  docEl.setAttribute('data-mn-text-scale', activeTextScale);
  docEl.setAttribute('dir', view.dir);
  docEl.setAttribute('data-mn-density', view.density);
  docEl.setAttribute('data-wb-overlay', view.overlay);
  docEl.setAttribute('data-wb-zoomed', view.zoom !== '1' ? 'true' : 'false');
  if (view.width === 'full') canvasEl.style.removeProperty('--wb-width');
  else canvasEl.style.setProperty('--wb-width', `${view.width}px`);
  applySafeArea(activeSafeArea);
  applyForcedColorsSim(activeForcedColors);
  applyPrefixPreviewSheet(activePrefixPreview);
  applyMotionSpeed(activeMotionSpeed);
  applyTheme({ seed, variant: activeVariant, contrast, scheme });
  applyZoom();
  showView();
  if (persistUrl) syncUrlState();
}

/** The controls say what there is, whoever has changed it: a click, the address or the docs. */
function showView() {
  const isDark = view.scheme === 'dark';
  schemeBtn.innerHTML = icon(isDark ? ICONS.light : ICONS.dark, 24);
  schemeBtn.ariaLabel = isDark ? tr('Tema claro', 'Light theme') : tr('Tema oscuro', 'Dark theme');
  dirBtn.setAttribute('aria-pressed', String(view.dir === 'rtl'));
  const seed = view.seed.toUpperCase();
  canvasEl.style.setProperty('--wb-seed', seed);
  el('wb-seed-hex').textContent = seed;
  seedsEl.querySelectorAll<HTMLElement>('[data-seed]').forEach((one) => {
    const isIt = one.dataset.seed === seed;
    one.setAttribute('aria-pressed', String(isIt));
    one.querySelector('.mn-shape')!.setAttribute('data-mn-shape', isIt ? 'cookie-9' : 'circle');
  });
  for (const { key } of VIEW) {
    moreEl.querySelectorAll(`[data-choice="${key}"] > button`).forEach((one) => one.setAttribute('aria-checked', String((one as HTMLButtonElement).value === view[key])));
  }
}

let zoomSizes: ResizeObserver | null = null;
/** The piece gets larger without leaving its place: it is laid out in less width, and takes the height it needs. */
function applyZoom() {
  const zoom = Number(view.zoom) || 1;
  zoomSizes?.disconnect();
  const parts = stageEl.querySelectorAll<HTMLElement>('.wb-body, .wb-rest');
  for (const part of parts) part.style.cssText = zoom === 1 ? '' : `inline-size:${100 / zoom}%;max-inline-size:none;margin-inline:0;justify-self:start;transform:scale(${zoom});transform-origin:top ${view.dir === 'rtl' ? 'right' : 'left'}`;
  if (zoom === 1) return;
  zoomSizes = new ResizeObserver((entries) => {
    for (const { target } of entries) (target as HTMLElement).style.marginBlockEnd = `${(target as HTMLElement).offsetHeight * (zoom - 1)}px`;
  });
  for (const part of parts) zoomSizes.observe(part);
}

function renderNav(filterText = '') {
  const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const asked = plain(filterText.trim());
  const html = GROUPS.map((group) => {
    const items = IN_ORDER.filter(
      (story) => story.category === group.id && (!asked || plain(`${storyName(story)} ${storyLine(story)} ${story.id} ${story.title}`).includes(asked)),
    );
    if (!items.length) return '';
    return `<h2 class="wb-group" data-tone="${group.tone}"><span class="mn-shape" data-mn-shape="${group.shape}">${icon(ICONS[group.icon as keyof typeof ICONS], 16)}</span>${sayPair(group.name)}</h2>${items
      .map((story) => `<button type="button" class="mn-nav-drawer-item wb-nav-btn" data-story-id="${story.id}"><span>${escapeHtml(storyName(story))}</span></button>`)
      .join('')}`;
  }).join('');
  navEl.innerHTML = html || `<p class="wb-none">${tr('No hay ninguna pieza con ese nombre.', 'There is no piece with that name.')}</p>`;
  markCurrent();
}

/** Only the mark moves: whoever goes through the list with the keyboard stays where they were. */
function markCurrent() {
  navEl.querySelectorAll<HTMLElement>('[data-story-id]').forEach((one) => one.setAttribute('aria-current', one.dataset.storyId === activeStory.id ? 'page' : 'false'));
}

/** Brings the current one to the middle of the list. Only the list moves, and not the page. */
function revealCurrent() {
  const current = navEl.querySelector('[aria-current="page"]')?.getBoundingClientRect();
  const list = navEl.getBoundingClientRect();
  if (current && (current.top < list.top || current.bottom > list.bottom)) navEl.scrollTop += current.top - list.top - list.height / 2;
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
  knobsEl.innerHTML = knobsHtml(story.knobs ?? [], knobState);
  disposeKnobs = enhanceAll(knobsEl);
  showReset();
}

const showReset = () => resetBtn.toggleAttribute('data-idle', JSON.stringify(knobState) === JSON.stringify(defaultKnobsFor(activeStory)));

listenKnobs(knobsEl, (key, value) => {
  if (knobState[key] === value) return;
  knobState[key] = value;
  showReset();
  renderStage();
});
resetBtn.addEventListener('click', () => {
  knobState = defaultKnobsFor(activeStory);
  renderKnobs(activeStory);
  renderStage();
  knobsEl.querySelector<HTMLElement>('button, input, mn-switch, mn-slider')?.focus();
});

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
  return Math.max(240, docEl.scrollHeight, document.body.scrollHeight);
}

function renderStage() {
  disposeAll();
  canvasEl.toggleAttribute('data-wide', WIDE.has(activeStory.id));
  stageEl.innerHTML = '<div class="wb-live"><div class="wb-paper"><div class="wb-body"></div></div></div><div class="wb-rest"></div>';
  const live = stageEl.querySelector<HTMLElement>('.wb-body')!;
  const rest = stageEl.querySelector<HTMLElement>('.wb-rest')!;

  const { mode } = view;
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
    rest.appendChild(grid);
  } else {
    if (mode !== 'matrix' && activeStory.renderInteractive) {
      activeStory.renderInteractive(live, ctx);
    }
    if (mode !== 'interactive' || !activeStory.renderInteractive) {
      activeStory.renderMatrix(rest, ctx);
    }
  }

  if (!live.hasChildNodes()) live.closest('.wb-live')!.remove();
  if (!rest.hasChildNodes()) rest.remove();
  canvasEl.parentElement!.setAttribute('role', stageEl.querySelector('main') ? 'region' : 'main');
  canvasEl.dataset.parts = !live.isConnected ? 'rest' : rest.isConnected ? 'both' : 'live';

  if (activePrefixPreview === 'acme') {
    applyPrefixPreviewSheet('acme');
    stageEl.innerHTML = transformHtmlPrefix(stageEl.innerHTML, 'acme', 'mn');
    disposers.push(enhanceAll(stageEl, { prefix: 'acme' }));
  } else {
    disposers.push(enhanceAll(stageEl));
  }
  applyZoom();
}

/** How far the shapes behind the piece have turned: a little more with each one. */
let turn = 0;
function dressPage(story: ComponentStory) {
  const group = GROUPS.find((one) => one.id === story.category)!;
  const name = storyName(story);
  canvasEl.dataset.tone = group.tone;
  canvasEl.style.setProperty('--wb-turn', String(turn++));
  canvasEl.querySelectorAll('.wb-art path').forEach((path) => path.setAttribute('d', M3E_SHAPES[group.shape as M3EShapeName].path));
  el('wb-group').textContent = groupName(story.category);
  titleEl.textContent = name;
  titleEl.toggleAttribute('data-long', name.split(' ').some((word) => word.length > 11));
  el('wb-line').textContent = storyLine(story);
  document.title = `${name} · Workbench · Moni UI`;
}

function selectStory(id: string, syncUrl = true, customKnobs?: KnobValues) {
  const found = ALL_STORIES.find((s) => s.id === id) ?? ALL_STORIES[0]!;
  activeStory = found;
  knobState = customKnobs ? { ...defaultKnobsFor(found), ...customKnobs } : defaultKnobsFor(found);
  dressPage(found);
  updateStoryLinks(found.id);
  eventLog = [];
  showLog();
  markCurrent();
  renderKnobs(found);
  renderStage();
  if (syncUrl) {
    syncUrlState();
  }
}

function syncState(payload: WorkbenchSyncPayload) {
  let needsGlobals = false;
  let needsRerender = false;
  let storyChanged = false;

  if (payload.seed && payload.seed.toUpperCase() !== view.seed) {
    view.seed = payload.seed.toUpperCase();
    needsGlobals = true;
  }
  if (payload.variant && payload.variant !== activeVariant) {
    activeVariant = payload.variant;
    needsGlobals = true;
  }
  const change = <K extends keyof typeof view>(key: K, value: (typeof view)[K] | undefined) => {
    if (!value || value === view[key]) return;
    view[key] = value;
    needsGlobals = true;
  };
  change('scheme', payload.scheme);
  change('contrast', payload.contrast);
  change('motion', payload.motion && normalizeMotionParam(payload.motion));
  change('dir', payload.dir);
  change('density', payload.density);
  change('overlay', payload.overlay);
  if (payload.motionSpeed && payload.motionSpeed !== activeMotionSpeed) {
    activeMotionSpeed = payload.motionSpeed;
    needsGlobals = true;
  }
  if (payload.textScale && payload.textScale !== activeTextScale) {
    activeTextScale = payload.textScale;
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
  if (payload.mode && payload.mode !== view.mode) {
    view.mode = payload.mode;
    needsGlobals = true;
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
      renderKnobs(activeStory);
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

/* ---------- what can be pressed ---------- */

/** Goes to another piece. On a phone the list closes, and the page goes back to its start. */
function goTo(id: string) {
  selectStory(id);
  window.scrollTo({ top: 0 });
}
navEl.addEventListener('click', (e) => {
  const id = (e.target as Element).closest<HTMLElement>('[data-story-id]')?.dataset.storyId;
  if (!id) return;
  goTo(id);
  if (docEl.getAttribute('data-wb-sidebar-open') === 'true') setMobileSidebarOpen(false);
});
filterEl.addEventListener('input', () => renderNav(filterEl.value));
filterEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') navEl.querySelector<HTMLElement>('[data-story-id]')?.click();
});
for (const [id, step] of [['wb-prev', -1], ['wb-next', 1]] as const) {
  el(id).addEventListener('click', () => {
    goTo(IN_ORDER.at((IN_ORDER.indexOf(activeStory) + step) % IN_ORDER.length)!.id);
    revealCurrent();
  });
}

schemeBtn.addEventListener('click', () => {
  view.scheme = view.scheme === 'dark' ? 'light' : 'dark';
  applyGlobals(true);
});
dirBtn.addEventListener('click', () => {
  view.dir = view.dir === 'rtl' ? 'ltr' : 'rtl';
  applyGlobals(true);
});

const SEEDS: readonly (readonly [seed: string, es: string, en: string])[] = [
  ['#6750A4', 'Morado', 'Purple'],
  ['#006874', 'Petróleo', 'Teal'],
  ['#3A5BD9', 'Azul', 'Blue'],
  ['#3F8F3A', 'Verde', 'Green'],
  ['#E0A100', 'Ámbar', 'Amber'],
  ['#FF6B4A', 'Coral', 'Coral'],
  ['#C13584', 'Magenta', 'Magenta'],
];
const other = tr('Otro color', 'Another color');
seedsEl.innerHTML = `${SEEDS.map(([seed, es, en]) => `<button type="button" class="wb-seed" data-seed="${seed}" aria-label="${tr(es, en)}" title="${tr(es, en)}" style="--wb-swatch: ${seed}"><span class="mn-shape"></span></button>`).join('')}<label class="wb-seed" title="${other}"><input type="color" aria-label="${other}" /><span class="mn-shape" data-mn-shape="circle">${icon(ICONS.palette, 22)}</span></label>`;
seedsEl.addEventListener('click', (e) => {
  const seed = (e.target as Element).closest<HTMLElement>('[data-seed]')?.dataset.seed;
  if (!seed) return;
  view.seed = seed;
  applyGlobals(true);
});
seedsEl.addEventListener('input', (e) => {
  view.seed = (e.target as HTMLInputElement).value.toUpperCase();
  applyGlobals(true);
});

moreEl.insertAdjacentHTML('beforeend', VIEW.map(({ key, name, options }) => choice(key, sayPair(name), options.map(([id, text]) => [id, sayPair(text)] as const), view[key])).join(''));
listenKnobs(moreEl, (key, value) => {
  Object.assign(view, { [key]: value });
  applyGlobals(true);
  if (key === 'mode') renderStage();
});

// Each panel opens beside its button, and goes on beside it while the page scrolls
for (const [button, panel] of [['wb-color-btn', 'wb-color'], ['wb-more-btn', 'wb-more']] as const) {
  let release: (() => void) | null = null;
  el(panel).addEventListener('toggle', (e) => {
    const isOpen = (e as ToggleEvent).newState === 'open';
    el(button).setAttribute('aria-expanded', String(isOpen));
    release?.();
    release = isOpen ? positionAnchored(el(button), el(panel), { placement: 'bottom-end', offset: 12 }) : null;
  });
}

let copyTimer = 0;
copyBtn.addEventListener('click', async () => {
  syncUrlState();
  let copied = true;
  try {
    await navigator.clipboard.writeText(ownAddress());
  } catch {
    copied = false;
  }
  showSnackbar(copied ? tr('Enlace copiado', 'Link copied') : tr('No se pudo copiar el enlace', 'The link could not be copied'), { durationMs: 2200 });
  if (!copied) return;
  copyBtn.innerHTML = icon(ICONS.check, 24);
  window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copyBtn.innerHTML = icon(ICONS.link, 24);
  }, 1800);
});

/** Only the piece, with a button to come back. An address with `isolate=1` does not have it: it is for captures. */
function setIsolated(on: boolean) {
  docEl.setAttribute('data-wb-isolate', String(on));
  exitBtn.hidden = !on;
  syncUrlState();
  (on ? exitBtn : el('wb-isolate')).focus();
}
el('wb-isolate').addEventListener('click', () => setIsolated(true));
exitBtn.addEventListener('click', () => setIsolated(false));

/* ---------- how it starts: the address first, then what was chosen in the docs ---------- */

if (params.get('isolate') === '1') docEl.setAttribute('data-wb-isolate', 'true');
for (const { key } of VIEW) {
  const asked = params.get(key);
  if (isOptionOf(key, asked)) Object.assign(view, { [key]: asked });
}
const urlScheme = params.get('scheme');
view.scheme = urlScheme === 'light' || urlScheme === 'dark' ? urlScheme : (savedDocsTheme.scheme ?? 'light');
if (!isContrast(params.get('contrast'))) view.contrast = savedDocsTheme.contrast ?? DEFAULT_THEME.contrast;
if (params.get('dir') === 'rtl') view.dir = 'rtl';
const urlSeed = params.get('seed');
view.seed = (isValidHexSeed(urlSeed) ? urlSeed : (savedDocsTheme.seed ?? DEFAULT_THEME.seed)).toUpperCase();

// Sync theme live from Docs host when embedded via ?embed=docs
if (isDocsEmbed) {
  window.addEventListener('message', (e: MessageEvent) => {
    const data = e.data as Partial<WorkbenchSyncPayload & { source?: string; type?: string }> | null;
    if (!data || data.source !== 'mn-docs' || data.type !== 'theme-sync') return;
    syncState({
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

// Everything around the piece. What is inside of it is enhanced each time it is drawn
enhanceAll(sidebarEl);
for (const part of canvasEl.querySelectorAll<HTMLElement>('.wb-topbar, .wb-view, .wb-intro, .wb-knobs-head')) enhanceAll(part);

applyGlobals(false);
renderNav();
selectStory(params.get('comp') ?? 'button', false);
revealCurrent();

const bridge: WorkbenchBridgeHandle = {
  stories: ALL_STORIES.map((s) => ({
    id: s.id,
    title: s.title,
    category: s.category,
    description: s.description,
    knobs: s.knobs,
  })),
  select: (id: string, syncUrl = true) => selectStory(id, syncUrl),
  setGlobals: (opts) => {
    syncState({
      scheme: opts.scheme as 'light' | 'dark' | undefined,
      contrast: opts.contrast as ThemeContrast | undefined,
      motion: opts.motion as WorkbenchMotionMode | undefined,
      dir: opts.dir as 'ltr' | 'rtl' | undefined,
      density: opts.density as '0' | '-1' | '-2' | '-3' | undefined,
      overlay: opts.overlay as QaOverlayMode | undefined,
      seed: opts.seed,
      variant: opts.variant as ThemeVariant | undefined,
      mode: opts.mode as PreviewMode | undefined,
    });
    if (isOptionOf('zoom', opts.zoom)) {
      view.zoom = opts.zoom;
      applyGlobals();
    }
    if (opts.isolate) {
      docEl.setAttribute('data-wb-isolate', opts.isolate === '1' ? 'true' : 'false');
    }
  },
  syncState,
  getEventLog: () => [...eventLog],
  getContentHeight,
  runAudit: () => runViewportAudit(document, window),
  inspectAt: (x: number, y: number) => inspectElementAtPoint(document, window, x, y),
  scrollRectIntoView,
  setScroll: (y: number) => {
    window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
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
