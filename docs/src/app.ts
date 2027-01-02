/** The web of the docs: its navigation, the page of each address, the search and the panel of the theme. */

import { assertValidPrefix, configureMoni, DEFAULT_LABELS, enhanceAll, showSnackbar, LABELS_ES } from '../../packages/core/src/index.ts';
import { defineElements } from '../../packages/elements/src/index.ts';
import {
  applyTheme,
  defineThemeElement,
  extractSeedFromImage,
  generateThemeCss,
  generateThemeTokens,
  THEME_VARIANTS,
  type ThemeScheme,
  type ThemeContrast,
  type ThemeVariant,
} from '../../packages/theme/src/index.ts';
import { componentMenu, isComponentGroup } from './docs/component-order.ts';
import { getLang, initLang, setLang, t, translateCategory, translateSection, translateTab, type I18nKey } from './docs/i18n.ts';
import {
  getLocalizedComponentTitle,
  getLocalizedPageGroup,
  getLocalizedPageShortTitle,
  getLocalizedPageTitle,
} from './docs/i18n-content.ts';
import { mountOfficial } from './docs/official/index.ts';
import {
  ALL_COMPONENTS,
  getPrevNext,
  getSectionPages,
  PRIMARY_SECTIONS,
  resolveRoute,
  type ResolvedRoute,
} from './docs/registry.ts';
import { renderGuidePager } from './docs/guide/kit.ts';
import { markMatches, searchDocs } from './docs/search-index.ts';
import {
  bindTemplateInteractions,
  escapeHtml,
  flashCopiedButton,
  renderComponentPage,
  renderComponentTabBody,
  renderComponentsOverview,
  renderM3Footer,
  renderPager,
  routeHref,
  slugifyHeading,
  syncAllCodeBlocks,
} from './docs/templates.ts';
import { restoreBackdrop } from './docs/backdrops.ts';
import {
  type DocSectionId,
  type DocsContext,
  type SearchEntry,
  type SearchEntryKind,
} from './docs/types.ts';
import { icon, ICONS } from './icons.ts';

defineElements();
defineThemeElement();
initLang();

/** What the components say on their own, in the language of the page. */
const syncLabels = () => configureMoni({ labels: getLang() === 'en' ? DEFAULT_LABELS : LABELS_ES });
syncLabels();

const docEl = document.documentElement;
const shellEl = document.getElementById('doc-shell')!;
const railEl = document.getElementById('doc-rail')!;
const railNavEl = document.getElementById('doc-rail-nav')!;
const railWorkbenchLink = document.getElementById('rail-workbench') as HTMLAnchorElement | null;
const railDrawerToggle = document.getElementById('doc-rail-drawer-toggle') as HTMLButtonElement;
const railLangBtn = document.getElementById('doc-rail-lang') as HTMLButtonElement;
const mobileLangBtn = document.getElementById('doc-mobile-lang') as HTMLButtonElement;
const bottomNavEl = document.getElementById('doc-bottom-nav')!;
const subnavEl = document.getElementById('doc-subnav')!;
const subnavTitleEl = document.getElementById('doc-subnav-title')!;
const subnavBodyEl = document.getElementById('doc-subnav-body')!;
const subnavFilterInput = document.getElementById('doc-subnav-filter') as HTMLInputElement;
const subnavExpandBtn = document.getElementById('doc-subnav-expand-all') as HTMLButtonElement;
const subnavCloseBtn = document.getElementById('doc-subnav-close') as HTMLButtonElement;
const subnavBackdrop = document.getElementById('doc-subnav-backdrop')!;
const breadcrumbEl = document.getElementById('doc-breadcrumb')!;
const prefixBadgeEl = document.getElementById('doc-prefix-badge')!;
const prefixBadgeLink = document.getElementById('doc-prefix-badge-link') as HTMLAnchorElement;
const prefixBadgeReset = document.getElementById('doc-prefix-badge-reset') as HTMLButtonElement;
const viewEl = document.getElementById('doc-view')!;
const mobileDrawer = document.getElementById('doc-mobile-drawer') as HTMLDialogElement;
const mobileNavEl = document.getElementById('doc-mobile-nav')!;
const mobileNavFilter = document.getElementById('doc-mobile-nav-filter') as HTMLInputElement;
const studioSheet = document.getElementById('doc-studio-sheet') as HTMLDialogElement;
const searchDialog = document.getElementById('doc-search-dialog') as HTMLDialogElement;
const searchInput = document.getElementById('doc-search-input') as HTMLInputElement;
const searchClearBtn = document.getElementById('doc-search-clear') as HTMLButtonElement;
const searchFiltersEl = document.getElementById('doc-search-filters')!;
const searchStatus = document.getElementById('doc-search-status')!;
const searchPos = document.getElementById('doc-search-pos')!;
const searchResultsEl = document.getElementById('doc-search-results')!;
const toolModalScrim = document.getElementById('doc-tool-modal-scrim')!;

const THEME_STORAGE_KEY = 'moni-ui-docs-theme-v2';
const PREFIX_STORAGE_KEY = 'moni-ui-docs-prefix-v1';

const DEFAULT_THEME_STATE = {
  seed: '#6750A4',
  variant: 'tonal-spot' as ThemeVariant,
  contrast: 'standard' as ThemeContrast,
  scheme: 'auto' as ThemeScheme,
  motion: 'expressive' as 'expressive' | 'standard' | 'reduced',
  density: '0' as '0' | '-1' | '-2' | '-3',
  rtl: false,
  strongFocus: false,
};

let themeState = { ...DEFAULT_THEME_STATE };
let codePrefix = 'mn';
let activeRouteSection: DocSectionId = 'home';
let activeNavRoute = '';
let drawerSection: DocSectionId | null = null;
let drawerTriggerEl: HTMLElement | null = null;
let subnavPinned = false;
let heroDisposers: Array<() => void> = [];
let pageDisposers: Array<() => void> = [];
let activeComponentView: {
  slug: string;
  lang: 'es' | 'en';
  heroEl: HTMLElement;
  tabsNav: HTMLElement;
  breadcrumbsEl: HTMLElement | null;
  editorialWrap: HTMLElement;
} | null = null;
let allCompGroupsExpanded = false;
let hoverCloseTimer: ReturnType<typeof setTimeout> | undefined;

/* ============================================================================
 * PREFIX PERSISTENCE (localStorage + ?prefix=...)
 * ============================================================================ */

function syncPrefixBadge() {
  if (codePrefix !== 'mn') {
    prefixBadgeLink.textContent = t('shell.prefixBadge', { prefix: codePrefix });
    prefixBadgeEl.hidden = false;
  } else {
    prefixBadgeEl.hidden = true;
  }
}

function loadSavedPrefix() {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlPrefix = params.get('prefix');
    if (urlPrefix) {
      codePrefix = assertValidPrefix(urlPrefix);
      return;
    }
    const saved = localStorage.getItem(PREFIX_STORAGE_KEY);
    if (saved) codePrefix = assertValidPrefix(saved);
  } catch {
    codePrefix = 'mn';
  }
}

function persistPrefix(next: string) {
  try {
    if (next === 'mn') localStorage.removeItem(PREFIX_STORAGE_KEY);
    else localStorage.setItem(PREFIX_STORAGE_KEY, next);
  } catch {
    // ignore
  }
}

/* ============================================================================
 * THEME STATE, URL HYDRATION, PALETTE PREVIEW & EXPORTS
 * ============================================================================ */

function loadSavedTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<typeof themeState>;
      if (typeof parsed.seed === 'string' && /^#[0-9a-f]{6}$/i.test(parsed.seed)) themeState.seed = parsed.seed.toUpperCase();
      if (parsed.variant && THEME_VARIANTS.includes(parsed.variant)) themeState.variant = parsed.variant;
      if (parsed.contrast === 'standard' || parsed.contrast === 'medium' || parsed.contrast === 'high') themeState.contrast = parsed.contrast;
      if (parsed.scheme === 'auto' || parsed.scheme === 'light' || parsed.scheme === 'dark') themeState.scheme = parsed.scheme;
      if (parsed.motion === 'expressive' || parsed.motion === 'standard' || parsed.motion === 'reduced') themeState.motion = parsed.motion;
      if (parsed.density === '0' || parsed.density === '-1' || parsed.density === '-2' || parsed.density === '-3') themeState.density = parsed.density;
      if (typeof parsed.rtl === 'boolean') themeState.rtl = parsed.rtl;
      if (typeof parsed.strongFocus === 'boolean') themeState.strongFocus = parsed.strongFocus;
    }
  } catch {
    // storage unavailable
  }

  // URL share parameters override localStorage cleanly
  try {
    const params = new URLSearchParams(window.location.search);
    const seed = params.get('seed');
    if (seed && /^#[0-9a-f]{6}$/i.test(seed)) themeState.seed = seed.toUpperCase();
    const variant = params.get('variant') as ThemeVariant | null;
    if (variant && THEME_VARIANTS.includes(variant)) themeState.variant = variant;
    const contrast = params.get('contrast');
    if (contrast === 'standard' || contrast === 'medium' || contrast === 'high') themeState.contrast = contrast;
    const scheme = params.get('scheme');
    if (scheme === 'auto' || scheme === 'light' || scheme === 'dark') themeState.scheme = scheme;
    const motion = params.get('motion');
    if (motion === 'expressive' || motion === 'standard' || motion === 'reduced') themeState.motion = motion;
    const density = params.get('density');
    if (density === '0' || density === '-1' || density === '-2' || density === '-3') themeState.density = density;
    if (params.get('rtl') === '1') themeState.rtl = true;
    if (params.get('focus') === '1') themeState.strongFocus = true;
  } catch {
    // ignore malformed query
  }
}

function saveTheme() {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themeState));
  } catch {
    // ignore
  }
}

const darkSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

function isEffectiveDark(): boolean {
  return themeState.scheme === 'dark' || (themeState.scheme === 'auto' && darkSchemeMedia.matches);
}

const seedHexEl = document.getElementById('st-seed-hex')!;
const palettePreviewEl = document.getElementById('st-palette-preview')!;

function updatePalettePreview() {
  const tokens = generateThemeTokens({
    seed: themeState.seed,
    variant: themeState.variant,
    contrast: themeState.contrast,
  });
  const mode = isEffectiveDark() ? tokens.dark : tokens.light;
  const items: ReadonlyArray<{ label: string; color: string }> = [
    { label: 'Primary', color: mode.primary ?? '#6750A4' },
    { label: 'Secondary', color: mode.secondary ?? '#625B71' },
    { label: 'Tertiary', color: mode.tertiary ?? '#7D5260' },
    { label: 'Surface', color: mode['surface-container'] ?? '#F3EDF7' },
    { label: 'Error', color: mode.error ?? '#B3261E' },
  ];
  seedHexEl.textContent = themeState.seed.toUpperCase();
  palettePreviewEl.innerHTML = items
    .map(
      (it) => `
        <div class="doc-studio-pal-chip" title="${it.label}: ${it.color}">
          <span class="doc-studio-pal-dot" style="background:${it.color}"></span>
          <span style="font-weight:600">${it.label}</span>
          <code style="font-size:0.62rem;opacity:0.8">${it.color}</code>
        </div>
      `,
    )
    .join('');
}

function getToolIframe(): HTMLIFrameElement | null {
  const iframe = document.getElementById('doc-tool-iframe');
  return iframe instanceof HTMLIFrameElement ? iframe : null;
}

function postToToolIframe(message: Record<string, unknown>) {
  const iframe = getToolIframe();
  if (!iframe?.contentWindow) return;
  const targetOrigin = window.location.origin === 'null' ? '*' : window.location.origin;
  iframe.contentWindow.postMessage(message, targetOrigin);
}

function postThemeSyncToToolIframe() {
  postToToolIframe({
    source: 'mn-docs',
    type: 'theme-sync',
    seed: themeState.seed,
    variant: themeState.variant,
    scheme: isEffectiveDark() ? 'dark' : 'light',
    contrast: themeState.contrast,
    density: themeState.density,
    dir: themeState.rtl ? 'rtl' : 'ltr',
  });
}

/* ============================================================================
 * EMBEDDED TOOL MODAL SCRIM (Workbench modal <dialog> in iframe)
 * A native dialog ::backdrop only covers the iframe viewport. The tool bridge
 * posts `modal-state`; we dim all Docs chrome outside the iframe rect with
 * matching scrim tokens and optionally forward clicks/Escape as `modal-dismiss`.
 * ============================================================================ */

let toolModalOpen = false;
let toolModalCount = 0;
let toolModalScrimRaf: number | null = null;
const toolModalChromePanes: HTMLElement[] = [];
const TOOL_SCRIM_CHROME_SELECTORS = ['#doc-prefix-badge', '.doc-bottom-nav'] as const;

function updateToolModalScrimGeometry() {
  const iframe = getToolIframe();
  if (!iframe) return;
  const rect = iframe.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const left = Math.max(0, Math.min(vw, rect.left));
  const top = Math.max(0, Math.min(vh, rect.top));
  const right = Math.max(left, Math.min(vw, rect.right));
  const bottom = Math.max(top, Math.min(vh, rect.bottom));

  toolModalScrim.style.setProperty('--_scrim-top', `${top}px`);
  toolModalScrim.style.setProperty('--_scrim-bottom', `${bottom}px`);
  toolModalScrim.style.setProperty('--_scrim-left', `${left}px`);
  toolModalScrim.style.setProperty('--_scrim-right', `${right}px`);

  // Fixed Docs controls that overlap the iframe hole (prefix pill, mobile bottom nav)
  const chromeRects: Array<{ left: number; top: number; width: number; height: number }> = [];
  for (const selector of TOOL_SCRIM_CHROME_SELECTORS) {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el || el.hidden) continue;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const ix1 = Math.max(left, r.left, 0);
    const iy1 = Math.max(top, r.top, 0);
    const ix2 = Math.min(right, r.right, vw);
    const iy2 = Math.min(bottom, r.bottom, vh);
    if (ix2 - ix1 > 0.5 && iy2 - iy1 > 0.5) {
      chromeRects.push({ left: ix1, top: iy1, width: ix2 - ix1, height: iy2 - iy1 });
    }
  }
  while (toolModalChromePanes.length < chromeRects.length) {
    const pane = document.createElement('div');
    pane.className = 'doc-tool-modal-scrim-pane';
    pane.dataset.pane = 'chrome';
    toolModalChromePanes.push(pane);
    toolModalScrim.appendChild(pane);
  }
  toolModalChromePanes.forEach((pane, idx) => {
    const r = chromeRects[idx];
    if (!r) {
      pane.hidden = true;
      return;
    }
    pane.hidden = false;
    pane.style.left = `${r.left}px`;
    pane.style.top = `${r.top}px`;
    pane.style.width = `${r.width}px`;
    pane.style.height = `${r.height}px`;
  });
}

function stopToolModalScrimLoop() {
  if (toolModalScrimRaf !== null) {
    cancelAnimationFrame(toolModalScrimRaf);
    toolModalScrimRaf = null;
  }
}

function setToolModalState(open: boolean, count = 1) {
  const nextOpen = Boolean(open) && count > 0;
  const safeCount = nextOpen ? Math.max(1, Math.trunc(Number(count) || 1)) : 0;
  if (nextOpen === toolModalOpen && safeCount === toolModalCount) return;
  toolModalOpen = nextOpen;
  toolModalCount = safeCount;
  toolModalScrim.dataset.open = String(toolModalOpen);
  if (toolModalOpen) {
    // An unpinned slide-over subnav overlaps the iframe rect; close it so the scrim stays continuous.
    if (!subnavPinned && shellEl.getAttribute('data-subnav-open') === 'true') closeSubnav(false, false);
    updateToolModalScrimGeometry();
    if (toolModalScrimRaf === null) {
      const tick = () => {
        toolModalScrimRaf = null;
        if (!toolModalOpen) return;
        updateToolModalScrimGeometry();
        toolModalScrimRaf = requestAnimationFrame(tick);
      };
      toolModalScrimRaf = requestAnimationFrame(tick);
    }
  } else {
    stopToolModalScrimLoop();
  }
}

function dismissToolIframeModal(reason: 'backdrop' | 'escape' = 'backdrop') {
  postToToolIframe({ source: 'mn-docs', type: 'modal-dismiss', reason });
}

window.addEventListener('message', (e: MessageEvent) => {
  const data = e.data as { source?: unknown; type?: unknown; open?: unknown; count?: unknown } | null;
  if (!data || data.type !== 'modal-state') return;
  if (data.source !== 'mn-wb') return;
  const iframe = getToolIframe();
  if (!iframe || e.source !== iframe.contentWindow) return;
  const sameOrigin =
    window.location.origin === 'null' || e.origin === window.location.origin || e.origin === 'null';
  if (!sameOrigin) return;
  const count = Number(data.count ?? 0);
  setToolModalState(Boolean(data.open), count);
});

toolModalScrim.addEventListener('click', (e) => {
  if (!toolModalOpen) return;
  const target = e.target as Element | null;
  if (!target?.closest?.('.doc-tool-modal-scrim-pane')) return;
  dismissToolIframeModal('backdrop');
});

/** Every stage starts in the scheme of the page, and its button offers the other one. */
function syncStageSchemes(root: ParentNode = viewEl): void {
  const effectiveScheme = isEffectiveDark() ? 'dark' : 'light';
  root
    .querySelectorAll<HTMLElement>('.doc-m3-comp-art, .doc-showcase-frame > .doc-stage-shell')
    .forEach((el) => {
      const stage = el.matches('[data-doc-stage]') ? el : el.querySelector<HTMLElement>('[data-doc-stage]');
      if (stage?.hasAttribute('data-doc-scheme-pinned')) return;
      el.setAttribute('data-mn-scheme', effectiveScheme);
      if (stage && stage !== el) stage.setAttribute('data-mn-scheme', effectiveScheme);
      const btn = (el.closest('.doc-showcase-frame') ?? el).querySelector<HTMLButtonElement>('[data-doc-stage-scheme]');
      if (btn) {
        btn.setAttribute('aria-pressed', String(effectiveScheme === 'dark'));
        btn.innerHTML = icon(effectiveScheme === 'dark' ? ICONS.light : ICONS.dark, 18);
      }
    });
}

function syncTheme() {
  applyTheme({
    seed: themeState.seed,
    variant: themeState.variant,
    contrast: themeState.contrast,
    scheme: themeState.scheme,
  });
  if (themeState.motion === 'reduced') {
    docEl.setAttribute('data-mn-motion', 'standard');
    docEl.setAttribute('data-mn-reduced-motion', 'true');
  } else {
    docEl.setAttribute('data-mn-motion', themeState.motion);
    docEl.removeAttribute('data-mn-reduced-motion');
  }
  if (themeState.density === '0') docEl.removeAttribute('data-mn-density');
  else docEl.setAttribute('data-mn-density', themeState.density);
  docEl.dir = themeState.rtl ? 'rtl' : 'ltr';
  docEl.toggleAttribute('data-mn-strong-focus', themeState.strongFocus);
  saveTheme();
  syncStageSchemes();
  syncMotionButton();
  syncModeButtons();
  updatePalettePreview();
  postThemeSyncToToolIframe();
}

const ctx: DocsContext = {
  getCodePrefix: () => codePrefix,
  setCodePrefix: (next) => {
    codePrefix = next;
    persistPrefix(codePrefix);
    syncAllCodeBlocks(viewEl, codePrefix);
    syncPrefixBadge();
  },
  navigate: (route) => {
    const targetHash = routeHref(route);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      mountRoute(targetHash);
    }
  },
  refreshCodeBlocks: () => syncAllCodeBlocks(viewEl, codePrefix),
  openThemeStudio: () => {
    updatePalettePreview();
    if (!studioSheet.open) studioSheet.showModal();
  },
  openSearch: () => openSearchDialog(),
  getEffectiveScheme: () => (isEffectiveDark() ? 'dark' : 'light'),
  getThemeVariant: () => themeState.variant,
  setThemeVariant: (variant) => {
    themeState.variant = variant;
    syncStudioControlsFromState();
    syncTheme();
  },
  getLang: () => getLang(),
  setLang: (next) => switchLanguage(next),
};

/* ============================================================================
 * I18N SHELL SYNCHRONIZATION (ES / EN preserving current route)
 * ============================================================================ */

function syncStaticShellI18n() {
  const lang = getLang();
  const nextLabel = lang.toUpperCase();
  railLangBtn.textContent = nextLabel;
  railLangBtn.setAttribute('aria-label', `${t('shell.languageToggle')}, ${nextLabel}`);
  railLangBtn.title = `${t('shell.languageToggle')} (${lang === 'es' ? 'English' : 'Español'})`;
  mobileLangBtn.textContent = nextLabel;
  mobileLangBtn.setAttribute('aria-label', `${t('shell.languageToggle')}, ${nextLabel}`);

  const skipEl = document.getElementById('doc-skip-link');
  if (skipEl) skipEl.textContent = t('shell.skipToContent');
  railEl.setAttribute('aria-label', t('shell.primaryNavAria'));
  bottomNavEl.setAttribute('aria-label', t('shell.mobileNavAria'));
  subnavEl.setAttribute('aria-label', t('shell.sectionNavAria'));
  subnavFilterInput.placeholder = t('shell.filterMenuPlaceholder');
  subnavFilterInput.setAttribute('aria-label', t('shell.filterMenuPlaceholder'));
  mobileNavFilter.placeholder = t('shell.filterMobilePlaceholder');
  mobileNavFilter.setAttribute('aria-label', t('shell.filterMobilePlaceholder'));
  railDrawerToggle.setAttribute('aria-label', t('shell.openSectionIndex'));
  railDrawerToggle.title = t('shell.openSectionIndex');
  subnavCloseBtn.setAttribute('aria-label', t('shell.closePanel'));
  subnavCloseBtn.title = `${t('shell.close')} (Esc)`;
  subnavExpandBtn.setAttribute('aria-label', t('shell.toggleGroups'));
  subnavExpandBtn.title = t('shell.toggleGroups');
  prefixBadgeReset.setAttribute('aria-label', t('shell.prefixResetAria'));
  prefixBadgeReset.title = t('shell.prefixResetAria');

  const railSearchBtn = document.getElementById('doc-rail-search');
  if (railSearchBtn) {
    railSearchBtn.setAttribute('aria-label', t('search.openAria'));
    railSearchBtn.title = t('search.openTitle');
  }
  const mobileSearchBtn = document.getElementById('doc-search-trigger');
  if (mobileSearchBtn) {
    mobileSearchBtn.setAttribute('aria-label', t('search.openAria'));
    mobileSearchBtn.title = t('search.openTitle');
  }
  const mobileMenuBtn = document.getElementById('doc-mobile-menu-btn');
  if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-label', t('shell.openMenu'));
  mobileDrawer.setAttribute('aria-label', t('shell.fullMenuAria'));
  const mobileDrawerCloseBtn = document.getElementById('doc-mobile-drawer-close');
  if (mobileDrawerCloseBtn) mobileDrawerCloseBtn.setAttribute('aria-label', t('shell.closeMenu'));
  const railStudioBtn = document.getElementById('doc-rail-studio');
  if (railStudioBtn) {
    railStudioBtn.setAttribute('aria-label', t('studio.openAria'));
    railStudioBtn.title = t('studio.title');
  }
  const mobileStudioBtn = document.getElementById('doc-mobile-studio');
  if (mobileStudioBtn) {
    mobileStudioBtn.setAttribute('aria-label', t('studio.openAria'));
    mobileStudioBtn.title = t('studio.title');
  }
  const searchCloseBtn = document.getElementById('doc-search-close');
  if (searchCloseBtn) searchCloseBtn.setAttribute('aria-label', t('search.closeAria'));
  const studioCloseBtn = document.getElementById('st-close');
  if (studioCloseBtn) studioCloseBtn.setAttribute('aria-label', t('studio.closeAria'));
  const studioResetBtn = document.getElementById('st-reset');
  if (studioResetBtn) studioResetBtn.title = t('studio.resetDefaults');
  const studioSeedInput = document.getElementById('st-seed');
  if (studioSeedInput) studioSeedInput.setAttribute('aria-label', t('studio.seedColor'));

  document.querySelectorAll<HTMLElement>('[data-shell-i18n]').forEach((el) => {
    const key = el.dataset.shellI18n as I18nKey | undefined;
    if (key) el.textContent = t(key);
  });

  searchDialog.setAttribute('aria-label', t('search.dialogAria'));
  searchInput.placeholder = t('search.placeholder');
  searchInput.setAttribute('aria-label', t('search.dialogAria'));
  searchClearBtn.setAttribute('aria-label', t('search.clearAria'));
  searchFiltersEl.setAttribute('aria-label', t('search.filterGroupAria'));
  searchResultsEl.setAttribute('aria-label', t('search.resultsAria'));
  const hNav = document.getElementById('doc-search-hint-nav');
  const hOpen = document.getElementById('doc-search-hint-open');
  const hClose = document.getElementById('doc-search-hint-close');
  if (hNav) hNav.textContent = t('search.shortcutNavigate');
  if (hOpen) hOpen.textContent = t('search.shortcutOpen');
  if (hClose) hClose.textContent = t('search.shortcutClose');

  const filterLabels: Record<string, string> = {
    all: t('search.filter.all'),
    component: t('search.filter.components'),
    page: t('search.filter.guides'),
    token: t('search.filter.tokens'),
    tool: t('search.filter.tools'),
    api: t('search.filter.api'),
  };
  searchFiltersEl.querySelectorAll<HTMLButtonElement>('[data-search-kind]').forEach((btn) => {
    const k = btn.dataset.searchKind ?? 'all';
    if (filterLabels[k]) btn.textContent = filterLabels[k];
  });

  // Theme Studio labels, options & image extraction controls
  const setTxt = (id: string, text: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setTxt('st-title', t('studio.title'));
  setTxt('st-reset', t('studio.resetDefaults'));
  setTxt('st-label-palette', t('studio.palettePreview'));
  setTxt('st-label-seed', t('studio.seedColor'));
  setTxt('st-label-image', t('studio.imageSection'));
  setTxt('st-image-drop-label', t('studio.imageDropLabel'));
  setTxt('st-image-drop-hint', t('studio.imageDropHint'));
  setTxt('st-image-sample-label', t('studio.imageSampleLabel'));
  setTxt('st-img-sample-sunset', t('studio.imageSampleSunset'));
  setTxt('st-img-sample-forest', t('studio.imageSampleForest'));
  setTxt('st-img-sample-ocean', t('studio.imageSampleOcean'));
  setTxt('st-image-apply', t('studio.imageApply'));
  setTxt('st-image-clear', t('studio.imageClear'));
  setTxt('st-label-variant', t('studio.variant'));
  setTxt('st-label-scheme', t('studio.scheme'));
  setTxt('st-opt-scheme-auto', t('studio.scheme.auto'));
  setTxt('st-opt-scheme-light', t('studio.scheme.light'));
  setTxt('st-opt-scheme-dark', t('studio.scheme.dark'));
  setTxt('st-label-contrast', t('studio.contrast'));
  setTxt('st-opt-contrast-standard', t('studio.contrast.standard'));
  setTxt('st-opt-contrast-medium', t('studio.contrast.medium'));
  setTxt('st-opt-contrast-high', t('studio.contrast.high'));
  setTxt('st-label-motion', t('studio.motion'));
  setTxt('st-opt-motion-expressive', t('studio.motion.expressive'));
  setTxt('st-opt-motion-standard', t('studio.motion.standard'));
  setTxt('st-opt-motion-reduced', t('studio.motion.reduced'));
  setTxt('st-label-density', t('studio.density'));
  setTxt('st-opt-density-0', t('studio.density.0'));
  setTxt('st-opt-density-1', t('studio.density.-1'));
  setTxt('st-opt-density-2', t('studio.density.-2'));
  setTxt('st-opt-density-3', t('studio.density.-3'));
  setTxt('st-label-rtl', t('studio.rtl'));
  setTxt('st-label-focus', t('studio.strongFocus'));
  setTxt('st-label-export', t('studio.exportSection'));
  setTxt('st-export-css', t('studio.exportCss'));
  setTxt('st-export-json', t('studio.exportJson'));
  setTxt('st-export-tw', t('studio.exportTailwind'));
  setTxt('st-copy-url', t('studio.copyShareUrl'));
  setTxt('st-prefix-link', t('studio.configurePrefix'));

  syncMotionButton();
  syncPrefixBadge();
}

function switchLanguage(next: 'es' | 'en') {
  setLang(next);
  syncLabels();
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    history.replaceState(null, '', `${url.pathname}${url.search}${window.location.hash}`);
  } catch {
    // ignore
  }
  syncStaticShellI18n();
  syncModeButtons();
  renderPrimaryNavigation();
  renderMobileDrawerTree();
  if (drawerSection) populateSubnav(drawerSection);
  mountRoute(currentRoute());
  showSnackbar(t('shell.langSwitched'), { durationMs: 1600, immediate: true });
}

railLangBtn.addEventListener('click', () => switchLanguage(getLang() === 'es' ? 'en' : 'es'));
mobileLangBtn.addEventListener('click', () => switchLanguage(getLang() === 'es' ? 'en' : 'es'));

/* ============================================================================
 * PRIMARY RAIL, ACCESSIBLE SLIDE-OVER DRAWER & MOBILE DRAWER
 * ============================================================================ */

function renderPrimaryNavigation() {
  railNavEl.innerHTML = PRIMARY_SECTIONS.map((s) => {
    const label = translateSection(s.id);
    return `
      <a href="${routeHref(s.route)}" class="mn-nav-item" data-nav-section="${s.id}" aria-current="false" title="${escapeHtml(label)}">
        <span class="mn-nav-item-pill">${icon(s.icon, 22)}</span>
        <span>${escapeHtml(label)}</span>
      </a>
    `;
  }).join('');

  // Consistent labels on mobile bottom nav
  bottomNavEl.innerHTML = PRIMARY_SECTIONS.map((s) => {
    const label = translateSection(s.id);
    return `
      <a href="${routeHref(s.route)}" class="mn-nav-item" data-nav-section="${s.id}" aria-current="false">
        <span class="mn-nav-item-pill">${icon(s.icon, 20)}</span>
        <span>${escapeHtml(label)}</span>
      </a>
    `;
  }).join('');
}

/** Marks the link of the open page and unfolds the group it is in. */
function markCurrentLink(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>('[data-nav-route]').forEach((el) => {
    const match = el.dataset.navRoute === activeNavRoute;
    el.setAttribute('aria-current', match ? 'page' : 'false');
    const group = match && el.closest<HTMLDetailsElement>('details');
    if (group) group.open = true;
  });
}

/** Component links in the order of the official menu; `open` unfolds the families. */
function renderComponentMenu(components: typeof ALL_COMPONENTS, open: boolean): string {
  const lang = getLang();
  const link = (c: (typeof ALL_COMPONENTS)[number]) =>
    `<a href="${routeHref(`componentes/${c.slug}`)}" class="doc-subnav-link" data-nav-route="componentes/${c.slug}">${escapeHtml(getLocalizedComponentTitle(c, lang))}</a>`;
  return componentMenu(components)
    .map((entry) =>
      isComponentGroup(entry)
        ? `
          <details class="doc-subnav-group doc-subnav-group--family" ${open ? 'open' : ''}>
            <summary>${escapeHtml(t(`compGroup.${entry.id}`))}</summary>
            <div class="doc-subnav-group-list">${entry.components.map(link).join('')}</div>
          </details>
        `
        : link(entry),
    )
    .join('');
}

function renderMobileDrawerTree(filterText = '') {
  const lang = getLang();
  const q = filterText.trim().toLowerCase();
  const isFiltering = q.length > 0;
  const blocks: string[] = [
    `<a href="#/" class="mn-nav-drawer-item" data-nav-route="">${icon(ICONS.home, 20)} ${escapeHtml(translateSection('home'))}</a>`,
  ];

  for (const sec of ['empezar', 'desarrollar', 'estilos'] as const) {
    const pages = getSectionPages(sec).filter((p) => {
      if (!isFiltering) return true;
      const locTitle = getLocalizedPageTitle(p, lang);
      const locShort = getLocalizedPageShortTitle(p, lang);
      return `${locTitle} ${locShort} ${p.title} ${p.summary} ${p.summaryEn ?? ''}`.toLowerCase().includes(q);
    });
    if (isFiltering && pages.length === 0) continue;
    const isOpen = isFiltering || activeRouteSection === sec;
    blocks.push(`
      <details class="mn-nav-drawer-section" data-mobile-sec="${sec}" ${isOpen ? 'open' : ''}>
        <summary>${escapeHtml(translateSection(sec))} (${pages.length})</summary>
        <div class="mn-stack" style="gap: 2px; padding-inline-start: 8px">
          ${pages
            .map(
              (p) =>
                `<a href="${routeHref(p.route)}" class="doc-subnav-link" data-nav-route="${p.route}">${escapeHtml(getLocalizedPageShortTitle(p, lang))}</a>`,
            )
            .join('')}
        </div>
      </details>
    `);
  }

  const matchingComps = ALL_COMPONENTS.filter((c) => {
    if (!isFiltering) return true;
    const locTitle = getLocalizedComponentTitle(c, lang);
    return `${locTitle} ${c.title} ${c.slug} ${c.category} ${translateCategory(c.category, lang)} ${c.keywords.join(' ')}`.toLowerCase().includes(q);
  });
  if (!isFiltering || matchingComps.length > 0) {
    const compOpen = isFiltering || activeRouteSection === 'componentes';
    blocks.push(`
      <details class="mn-nav-drawer-section" data-mobile-sec="componentes" ${compOpen ? 'open' : ''}>
        <summary>${escapeHtml(translateSection('componentes'))} (${matchingComps.length})</summary>
        <div class="mn-stack" style="gap: 2px; padding-inline-start: 8px">
          ${!isFiltering ? `<a href="#/componentes" class="doc-subnav-link" data-nav-route="componentes">${escapeHtml(t('catalog.title'))}</a>` : ''}
          ${renderComponentMenu(matchingComps, isFiltering)}
        </div>
      </details>
    `);
  }

  mobileNavEl.innerHTML = blocks.join('');
  markCurrentLink(mobileNavEl);
}

mobileNavFilter.addEventListener('input', () => renderMobileDrawerTree(mobileNavFilter.value));

function populateSubnav(section: DocSectionId, filterText = '') {
  const lang = getLang();
  drawerSection = section;
  subnavTitleEl.textContent = translateSection(section);
  subnavExpandBtn.hidden = section !== 'componentes';
  const q = filterText.trim().toLowerCase();

  if (section === 'componentes') {
    const matching = ALL_COMPONENTS.filter((c) => {
      if (!q) return true;
      const locTitle = getLocalizedComponentTitle(c, lang);
      return `${locTitle} ${c.title} ${c.slug} ${c.category} ${translateCategory(c.category, lang)} ${c.keywords.join(' ')}`.toLowerCase().includes(q);
    });
    subnavBodyEl.innerHTML = `
      ${!q ? `<a href="#/componentes" class="doc-subnav-link" data-nav-route="componentes"><span class="mn-truncate">${escapeHtml(t('catalog.title'))}</span><span class="doc-subnav-count">${ALL_COMPONENTS.length}</span></a>` : ''}
      ${renderComponentMenu(matching, allCompGroupsExpanded || q.length > 0)}
    `;
  } else {
    const pages = getSectionPages(section).filter((p) => {
      if (!q) return true;
      const locTitle = getLocalizedPageTitle(p, lang);
      const locShort = getLocalizedPageShortTitle(p, lang);
      const locGroup = getLocalizedPageGroup(p, lang) ?? '';
      return `${locTitle} ${locShort} ${locGroup} ${p.title} ${p.summary} ${p.summaryEn ?? ''}`.toLowerCase().includes(q);
    });
    // Group by localized group when multiple groups exist
    const groups = new Map<string, typeof pages>();
    for (const p of pages) {
      const g = getLocalizedPageGroup(p, lang) ?? translateSection(section);
      const list = groups.get(g) ?? [];
      groups.set(g, [...list, p]);
    }
    if (groups.size > 1) {
      const parts: string[] = [];
      for (const [gName, items] of groups) {
        parts.push(`
          <details class="doc-subnav-group" open>
            <summary>${escapeHtml(gName)}</summary>
            <div class="doc-subnav-group-list">
              ${items
                .map(
                  (p) =>
                    `<a href="${routeHref(p.route)}" class="doc-subnav-link" data-nav-route="${p.route}">${escapeHtml(getLocalizedPageShortTitle(p, lang))}</a>`,
                )
                .join('')}
            </div>
          </details>
        `);
      }
      subnavBodyEl.innerHTML = parts.join('');
    } else {
      subnavBodyEl.innerHTML = pages
        .map(
          (p) =>
            `<a href="${routeHref(p.route)}" class="doc-subnav-link" data-nav-route="${p.route}">${escapeHtml(getLocalizedPageShortTitle(p, lang))}</a>`,
        )
        .join('');
    }
  }

  markCurrentLink(subnavBodyEl);
}

function openSubnavFor(section: DocSectionId, focusSearch = false, pin = false) {
  clearTimeout(hoverCloseTimer);
  const targetSec: DocSectionId = section === 'home' ? 'componentes' : section;
  if (drawerSection !== targetSec) {
    subnavFilterInput.value = '';
    populateSubnav(targetSec);
  }
  if (pin) {
    subnavPinned = true;
    shellEl.setAttribute('data-subnav-pinned', 'true');
  }
  shellEl.setAttribute('data-subnav-open', 'true');
  railDrawerToggle.setAttribute('aria-expanded', 'true');
  if (focusSearch) {
    requestAnimationFrame(() => subnavFilterInput.focus());
  }
}

function closeSubnav(restoreFocus = false, forceUnpin = true) {
  clearTimeout(hoverCloseTimer);
  if (forceUnpin) {
    subnavPinned = false;
    shellEl.removeAttribute('data-subnav-pinned');
  }
  if (subnavPinned) return;
  shellEl.setAttribute('data-subnav-open', 'false');
  railDrawerToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus && drawerTriggerEl?.isConnected) {
    drawerTriggerEl.focus();
    drawerTriggerEl = null;
  }
}

function scheduleCloseSubnav() {
  if (subnavPinned) return;
  clearTimeout(hoverCloseTimer);
  hoverCloseTimer = setTimeout(() => closeSubnav(false, false), 200);
}

// Accessible click toggle on rail button (pins drawer open until explicitly closed!)
railDrawerToggle.addEventListener('click', () => {
  const isOpen = shellEl.getAttribute('data-subnav-open') === 'true';
  if (isOpen && subnavPinned) {
    closeSubnav(false, true);
  } else {
    drawerTriggerEl = railDrawerToggle;
    openSubnavFor(activeRouteSection === 'home' ? 'componentes' : activeRouteSection, true, true);
  }
});

// Desktop hover open on rail items + click-to-toggle if clicking currently active section + ArrowRight keyboard open
let hoverOpenTimer: ReturnType<typeof setTimeout> | undefined;
railNavEl.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse' || e.buttons !== 0 || document.querySelector('[data-mn-dragging]')) return;
  const link = (e.target as Element | null)?.closest?.<HTMLElement>('[data-nav-section]');
  const sec = link?.dataset.navSection as DocSectionId | undefined;
  if (!sec) return;
  clearTimeout(hoverOpenTimer);
  if (sec === 'home') {
    if (!subnavPinned) closeSubnav(false, false);
  } else {
    const alreadyOpen = shellEl.getAttribute('data-subnav-open') === 'true';
    if (alreadyOpen) {
      openSubnavFor(sec, false, false);
    } else {
      hoverOpenTimer = setTimeout(() => {
        if (!document.querySelector('[data-mn-dragging]')) openSubnavFor(sec, false, false);
      }, 120);
    }
  }
});

railEl.addEventListener('pointerleave', () => clearTimeout(hoverOpenTimer));

railNavEl.addEventListener('click', (e) => {
  const link = (e.target as Element | null)?.closest?.<HTMLElement>('[data-nav-section]');
  const sec = link?.dataset.navSection as DocSectionId | undefined;
  if (!sec || sec === 'home') return;
  // Clicking the active section icon pins/unpins its section drawer directly!
  if (sec === activeRouteSection) {
    e.preventDefault();
    drawerTriggerEl = link ?? null;
    if (shellEl.getAttribute('data-subnav-open') === 'true' && subnavPinned && drawerSection === sec) {
      closeSubnav(false, true);
    } else {
      openSubnavFor(sec, true, true);
    }
  }
});

railNavEl.addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowRight') return;
  const link = (e.target as Element | null)?.closest?.<HTMLElement>('[data-nav-section]');
  const sec = link?.dataset.navSection as DocSectionId | undefined;
  if (!sec || sec === 'home') return;
  e.preventDefault();
  drawerTriggerEl = link ?? null;
  openSubnavFor(sec, true, true);
});

railEl.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse' && !subnavPinned && !subnavEl.contains(document.activeElement)) {
    scheduleCloseSubnav();
  }
});

subnavEl.addEventListener('pointerenter', () => clearTimeout(hoverCloseTimer));
subnavEl.addEventListener('pointerleave', (e) => {
  if (e.pointerType === 'mouse' && !subnavPinned && !subnavEl.contains(document.activeElement)) {
    scheduleCloseSubnav();
  }
});

subnavFilterInput.addEventListener('input', () => {
  if (drawerSection) populateSubnav(drawerSection, subnavFilterInput.value);
});

subnavBackdrop.addEventListener('click', () => {
  if (!subnavPinned) closeSubnav(false, false);
});
subnavCloseBtn.addEventListener('click', () => closeSubnav(true, true));
subnavEl.addEventListener('click', (e) => {
  if (!subnavPinned && (e.target as Element | null)?.closest?.('a[href^="#/"]')) {
    closeSubnav(false, false);
  }
});

subnavExpandBtn.addEventListener('click', () => {
  allCompGroupsExpanded = !allCompGroupsExpanded;
  subnavBodyEl.querySelectorAll<HTMLDetailsElement>('.doc-subnav-group').forEach((d) => {
    d.open = allCompGroupsExpanded;
  });
  subnavExpandBtn.innerHTML = icon(allCompGroupsExpanded ? ICONS.unfoldLess : ICONS.unfoldMore, 18);
});

/* ============================================================================
 * LAYOUT COMPOSER: BREADCRUMBS + HERO + EDITORIAL + DESKTOP & MOBILE H2/H3 TOC
 * ============================================================================ */

function buildBreadcrumbsHtml(resolved: ResolvedRoute): string {
  const lang = getLang();
  if (resolved.kind === 'doc' && resolved.page.section === 'home') return '';
  const items: string[] = [`<a href="#/">${escapeHtml(t('shell.breadcrumbHome'))}</a>`];

  if (resolved.kind === 'components-overview') {
    items.push(`<span aria-hidden="true">/</span>`, `<span aria-current="page">${escapeHtml(translateSection('componentes'))}</span>`);
  } else if (resolved.kind === 'doc') {
    const secLabel = translateSection(resolved.page.section);
    const pageTitle = getLocalizedPageTitle(resolved.page, lang);
    if (resolved.page.route === resolved.page.section) {
      items.push(`<span aria-hidden="true">/</span>`, `<span aria-current="page">${escapeHtml(secLabel)}</span>`);
    } else {
      items.push(
        `<span aria-hidden="true">/</span>`,
        `<a href="${routeHref(resolved.page.section)}">${escapeHtml(secLabel)}</a>`,
        `<span aria-hidden="true">/</span>`,
        `<span aria-current="page">${escapeHtml(pageTitle)}</span>`,
      );
    }
  } else {
    const compTitle = getLocalizedComponentTitle(resolved.component, lang);
    items.push(
      `<span aria-hidden="true">/</span>`,
      `<a href="#/componentes">${escapeHtml(translateSection('componentes'))}</a>`,
      `<span aria-hidden="true">/</span>`,
      `<a href="${routeHref(`componentes/${resolved.component.slug}`)}">${escapeHtml(compTitle)}</a>`,
      `<span aria-hidden="true">/</span>`,
      `<span aria-current="page">${escapeHtml(translateTab(resolved.tab))}</span>`,
    );
  }

  return `<nav class="doc-breadcrumbs" aria-label="${escapeHtml(t('shell.breadcrumbAria'))}">${items.join('')}</nav>`;
}

function buildEditorialSection(
  bodyNodes: Node[],
  pageTitle: string,
  hideToc: boolean,
  pagerHtml: string,
  breadcrumbsHtml: string,
): { breadcrumbsEl: HTMLElement | null; editorialWrap: HTMLElement; tocDispose: (() => void) | null } {
  const editorialWrap = document.createElement('div');
  editorialWrap.className = 'doc-editorial-wrap';
  editorialWrap.setAttribute('data-toc', 'hidden');

  const editorialMain = document.createElement('div');
  editorialMain.className = 'doc-editorial-main';
  for (const node of bodyNodes) editorialMain.appendChild(node);

  if (pagerHtml) {
    const pagerFrag = document.createElement('div');
    pagerFrag.innerHTML = pagerHtml;
    while (pagerFrag.firstChild) editorialMain.appendChild(pagerFrag.firstChild);
  }

  const tocAside = document.createElement('aside');
  tocAside.id = 'doc-toc';
  tocAside.className = 'doc-toc';
  tocAside.setAttribute('aria-label', t('toc.heading'));
  tocAside.hidden = true;

  const mobileToc = document.createElement('details');
  mobileToc.className = 'doc-mobile-toc';
  mobileToc.hidden = true;

  editorialWrap.append(editorialMain, tocAside);

  let breadcrumbsEl: HTMLElement | null = null;
  if (breadcrumbsHtml) {
    const crumbWrap = document.createElement('div');
    crumbWrap.innerHTML = breadcrumbsHtml;
    breadcrumbsEl = crumbWrap.firstElementChild as HTMLElement | null;
  }

  if (hideToc) return { breadcrumbsEl, editorialWrap, tocDispose: null };

  const headings = Array.from(editorialMain.querySelectorAll<HTMLElement>('h2, h3')).filter(
    (h) =>
      (h.textContent ?? '').trim().length > 0 &&
      !h.closest('dialog, [popover], .doc-stage, .doc-comp-card, .doc-pager, .doc-demo-app'),
  );

  if (headings.length < 2) return { breadcrumbsEl, editorialWrap, tocDispose: null };

  tocAside.hidden = false;
  mobileToc.hidden = false;
  editorialWrap.setAttribute('data-toc', 'visible');

  const eyebrow = document.createElement('span');
  eyebrow.className = 'doc-toc-eyebrow';
  eyebrow.textContent = t('toc.heading');

  const titleSpan = document.createElement('span');
  titleSpan.className = 'doc-toc-page-title';
  titleSpan.textContent = pageTitle;

  const list = document.createElement('ul');
  list.id = 'doc-toc-list';
  list.className = 'doc-toc-list';

  const mobileSummary = document.createElement('summary');
  mobileSummary.textContent = `${t('toc.heading')} (${headings.length})`;
  const mobileList = document.createElement('ul');
  mobileList.className = 'doc-toc-list';

  const btnByHeading = new Map<HTMLElement, HTMLButtonElement>();
  const usedIds = new Set<string>();

  headings.forEach((h, idx) => {
    const parentSec = h.closest<HTMLElement>('section[id]');
    let id = h.id || (h.tagName === 'H2' && parentSec?.id ? parentSec.id : '');
    if (!id) {
      const base = slugifyHeading(h.textContent ?? '') || `sec-${idx}`;
      id = usedIds.has(base) ? `${base}-${idx}` : base;
      h.id = id;
    }
    usedIds.add(id);

    const level = h.tagName === 'H3' ? '3' : '2';
    const label = (h.textContent ?? '').trim();

    const makeBtn = (closeMobile: boolean) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'doc-toc-btn';
      btn.dataset.level = level;
      btn.textContent = label;
      if (idx === 0) btn.setAttribute('aria-current', 'location');
      btn.addEventListener('click', () => {
        if (closeMobile) mobileToc.open = false;
        const target = document.getElementById(id) ?? h;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // The address leads to this section, to share it
        history.replaceState(null, '', `${currentRoute().split('?')[0]}?s=${id}`);
      });
      return btn;
    };

    const liDesktop = document.createElement('li');
    const desktopBtn = makeBtn(false);
    liDesktop.appendChild(desktopBtn);
    list.appendChild(liDesktop);
    btnByHeading.set(h, desktopBtn);

    const liMobile = document.createElement('li');
    liMobile.appendChild(makeBtn(true));
    mobileList.appendChild(liMobile);
  });

  tocAside.append(eyebrow, titleSpan, list);
  mobileToc.append(mobileSummary, mobileList);
  editorialMain.prepend(mobileToc);

  if (typeof IntersectionObserver === 'undefined') return { breadcrumbsEl, editorialWrap, tocDispose: null };

  const io = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (!visible) return;
      for (const [h, btn] of btnByHeading) {
        if (h === visible.target) btn.setAttribute('aria-current', 'location');
        else btn.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-48px 0px -70% 0px', threshold: 0 },
  );

  headings.forEach((h) => io.observe(h));
  return { breadcrumbsEl, editorialWrap, tocDispose: () => io.disconnect() };
}

function buildPageDom(
  rawHtml: string,
  pageTitle: string,
  hideToc: boolean,
  pagerHtml: string,
  breadcrumbsHtml: string,
): { topNodes: Element[]; breadcrumbsEl: HTMLElement | null; editorialWrap: HTMLElement; tocDispose: (() => void) | null } {
  const scratch = document.createElement('div');
  scratch.innerHTML = rawHtml;

  const topNodes: Element[] = [];
  const bodyNodes: Node[] = [];
  while (scratch.firstChild) {
    const node = scratch.firstChild;
    scratch.removeChild(node);
    if (node instanceof Element && node.hasAttribute('data-doc-hero')) {
      topNodes.push(node);
    } else {
      bodyNodes.push(node);
    }
  }

  const { breadcrumbsEl, editorialWrap, tocDispose } = buildEditorialSection(
    bodyNodes,
    pageTitle,
    hideToc,
    pagerHtml,
    breadcrumbsHtml,
  );

  const mountedNodes: Node[] = [...topNodes];
  if (breadcrumbsEl) mountedNodes.push(breadcrumbsEl);
  mountedNodes.push(editorialWrap);
  viewEl.toggleAttribute('data-guide', topNodes.some((node) => node.matches('.guide-cover')));
  viewEl.replaceChildren(...mountedNodes);

  const footerHost = document.createElement('div');
  footerHost.innerHTML = renderM3Footer();
  while (footerHost.firstChild) viewEl.appendChild(footerHost.firstChild);

  return { topNodes, breadcrumbsEl, editorialWrap, tocDispose };
}

/* ============================================================================
 * ROUTE MOUNTING & LIFECYCLE
 * ============================================================================ */

function getRouteSection(resolved: ResolvedRoute): DocSectionId {
  if (resolved.kind === 'doc') return resolved.page.section;
  return 'componentes';
}

function updateActiveLinks(section: DocSectionId, navRoute: string) {
  activeRouteSection = section;
  activeNavRoute = navRoute;

  const isWorkbenchRoute = navRoute === 'desarrollar/workbench';
  const isToolRoute = isWorkbenchRoute;

  document.querySelectorAll<HTMLElement>('[data-nav-section]').forEach((el) => {
    el.setAttribute('aria-current', !isToolRoute && el.dataset.navSection === section ? 'page' : 'false');
  });

  railWorkbenchLink?.setAttribute('aria-current', isWorkbenchRoute ? 'page' : 'false');

  markCurrentLink(document);
}

function renderMobileBreadcrumbs(resolved: ResolvedRoute) {
  const lang = getLang();
  if (resolved.kind === 'doc' && resolved.page.section === 'home') {
    breadcrumbEl.innerHTML = `<span class="mn-title-medium mn-emphasized">Moni UI docs</span>`;
    return;
  }
  if (resolved.kind === 'doc') {
    breadcrumbEl.innerHTML = `<span class="mn-title-small mn-emphasized mn-truncate">${escapeHtml(getLocalizedPageShortTitle(resolved.page, lang))}</span>`;
    return;
  }
  if (resolved.kind === 'components-overview') {
    breadcrumbEl.innerHTML = `<span class="mn-title-medium mn-emphasized mn-truncate">${escapeHtml(translateSection('componentes'))}</span>`;
    return;
  }
  const compTitle = getLocalizedComponentTitle(resolved.component, lang);
  breadcrumbEl.innerHTML = `<span class="mn-title-small mn-emphasized mn-truncate">${escapeHtml(compTitle)}</span>`;
}

/**
 * Moves a demo to its next state. `data-doc-run="2000"` waits that long (idle → busy → done), and with `data-doc-busy`
 * what is busy is the button;
 * `data-doc-flip="busy idle"` alternates between the two it names.
 */
function moveDemoState(trigger: HTMLElement): void {
  const host = trigger.closest<HTMLElement>('[data-doc-state]');
  if (!host) return;
  const flip = trigger.dataset.docFlip?.split(' ');
  if (flip) {
    host.dataset.docState = host.dataset.docState === flip[0] ? flip[1]! : flip[0]!;
    return;
  }
  if (host.dataset.docState === 'busy') return;
  const waits = trigger.hasAttribute('data-doc-busy') ? trigger : host;
  host.dataset.docState = 'busy';
  waits.setAttribute('aria-busy', 'true');
  window.setTimeout(() => {
    host.dataset.docState = 'done';
    waits.removeAttribute('aria-busy');
  }, Number(trigger.dataset.docRun) || 2000);
}

/** The page of the address: its hash, or the one that a page with its own URL (`componentes/buttons/`) is about. */
function currentRoute(): string {
  const { hash } = window.location;
  return hash.length > 1 ? hash : `#/${docEl.dataset.docInitialRoute ?? ''}`;
}

/** Files named from the root of the docs (`./media/…`, `./workbench.html`), seen from a page that is deeper. */
function atDocRoot(html: string): string {
  const root = docEl.dataset.docRoot;
  return root ? html.replace(/^\.\/|(\s(?:src|href)="|url\((?:['"]|&quot;|&#39;)?)\.\/(?!#)/g, `$1${root}`) : html;
}

function runDisposers(list: Array<() => void>) {
  for (const dispose of list) dispose();
  list.length = 0;
}

function mountInteractiveContainer(container: HTMLElement, slug: string, disposers: Array<() => void>) {
  // Still pictures are hidden from screen readers, and the keyboard has to skip them too
  for (const picture of container.querySelectorAll<HTMLElement>(':is(div, nav)[aria-hidden="true"]')) picture.inert = true;
  disposers.push(enhanceAll(container));
  disposers.push(bindTemplateInteractions(container, ctx.getCodePrefix, ctx.getEffectiveScheme));

  const onDelegatedClicks = (e: MouseEvent) => {
    const target = e.target as Element | null;
    const toggleBtn = target?.closest?.<HTMLElement>('[data-doc-toggle]');
    if (toggleBtn && container.contains(toggleBtn)) {
      toggleBtn.setAttribute('aria-pressed', String(toggleBtn.getAttribute('aria-pressed') !== 'true'));
      return;
    }
    const stateBtn = target?.closest?.<HTMLElement>('[data-doc-run], [data-doc-flip]');
    if (stateBtn && container.contains(stateBtn)) {
      moveDemoState(stateBtn);
      return;
    }
    const gotoEl = target?.closest?.<HTMLElement>('[data-goto]');
    if (gotoEl?.dataset.goto && container.contains(gotoEl)) {
      ctx.navigate(gotoEl.dataset.goto);
      return;
    }
    if (target?.closest?.('[data-open-studio]')) {
      ctx.openThemeStudio();
    }
  };
  container.addEventListener('click', onDelegatedClicks);
  disposers.push(() => container.removeEventListener('click', onDelegatedClicks));

  disposers.push(mountOfficial(container, slug));
  syncStageSchemes(container);
}

function mountRoute(rawHash: string) {
  const lang = getLang();
  const resolved = resolveRoute(rawHash);
  const section = getRouteSection(resolved);

  // Navigation/unmount resets any cross-document tool modal scrim so it can never stick.
  setToolModalState(false, 0);

  const reuseHero =
    resolved.kind === 'component' &&
    activeComponentView !== null &&
    activeComponentView.slug === resolved.component.slug &&
    activeComponentView.lang === lang &&
    activeComponentView.heroEl.isConnected &&
    activeComponentView.tabsNav.isConnected;

  runDisposers(pageDisposers);

  let pageTitle = 'mn';
  let navRoute = resolved.canonicalRoute;
  const { prev, next } = getPrevNext(resolved.canonicalRoute, lang);

  if (reuseHero && resolved.kind === 'component' && activeComponentView) {
    shellEl.removeAttribute('data-tool-fullbleed');
    pageTitle = getLocalizedComponentTitle(resolved.component, lang);
    navRoute = `componentes/${resolved.component.slug}`;
    document.title = `${pageTitle} (${translateTab(resolved.tab)}) · Moni UI docs`;

    const expectedHref = resolved.tab === 'resumen' ? routeHref(navRoute) : routeHref(`${navRoute}/${resolved.tab}`);
    activeComponentView.tabsNav.querySelectorAll<HTMLAnchorElement>('.doc-pill-tab').forEach((tabEl) => {
      const isCurrent = tabEl.dataset.tab
        ? tabEl.dataset.tab === resolved.tab
        : tabEl.getAttribute('href') === expectedHref;
      tabEl.setAttribute('aria-current', isCurrent ? 'page' : 'false');
    });

    const scratch = document.createElement('div');
    scratch.innerHTML = atDocRoot(renderComponentTabBody(resolved.component, resolved.tab, ctx));
    const bodyNodes: Node[] = [];
    while (scratch.firstChild) {
      const node = scratch.firstChild;
      scratch.removeChild(node);
      bodyNodes.push(node);
    }

    const { breadcrumbsEl, editorialWrap, tocDispose } = buildEditorialSection(
      bodyNodes,
      pageTitle,
      false,
      renderPager(prev, next),
      buildBreadcrumbsHtml(resolved),
    );
    if (tocDispose) pageDisposers.push(tocDispose);

    activeComponentView.breadcrumbsEl?.remove();
    activeComponentView.editorialWrap.remove();
    const toInsert: Node[] = [];
    if (breadcrumbsEl) toInsert.push(breadcrumbsEl);
    toInsert.push(editorialWrap);
    activeComponentView.tabsNav.after(...toInsert);
    activeComponentView.breadcrumbsEl = breadcrumbsEl;
    activeComponentView.editorialWrap = editorialWrap;

    if (codePrefix !== 'mn') syncAllCodeBlocks(editorialWrap, codePrefix);
    mountInteractiveContainer(editorialWrap, resolved.component.slug, pageDisposers);

    if (resolved.component.mount) {
      const dispose = resolved.component.mount(viewEl, resolved.tab, ctx);
      if (typeof dispose === 'function') pageDisposers.push(dispose);
    }
  } else {
    runDisposers(heroDisposers);
    activeComponentView = null;

    let html = '';
    let hideToc = false;

    if (resolved.kind === 'doc') {
      html = resolved.page.render(ctx);
      hideToc = Boolean(resolved.page.hideToc);
      pageTitle = getLocalizedPageTitle(resolved.page, lang);
      document.title = resolved.page.route
        ? `${pageTitle} · Moni UI docs`
        : t('shell.docTitle');
    } else if (resolved.kind === 'components-overview') {
      html = renderComponentsOverview(ALL_COMPONENTS);
      hideToc = true;
      pageTitle = translateSection('componentes');
      document.title = `${pageTitle} · Moni UI docs`;
    } else {
      html = renderComponentPage(resolved.component, resolved.tab, ctx);
      hideToc = false; // TOC now visible on ALL 4 tabs including Especificaciones!
      pageTitle = getLocalizedComponentTitle(resolved.component, lang);
      navRoute = `componentes/${resolved.component.slug}`;
      document.title = `${pageTitle} (${translateTab(resolved.tab)}) · Moni UI docs`;
    }

    const isToolFullbleed = resolved.canonicalRoute === 'desarrollar/workbench';
    if (isToolFullbleed) {
      shellEl.setAttribute('data-tool-fullbleed', 'true');
    } else {
      shellEl.removeAttribute('data-tool-fullbleed');
    }

    const { topNodes, breadcrumbsEl, editorialWrap, tocDispose } = buildPageDom(
      atDocRoot(html),
      pageTitle,
      hideToc,
      html.includes('guide-cover') ? renderGuidePager(prev, next) : renderPager(prev, next),
      buildBreadcrumbsHtml(resolved),
    );
    if (tocDispose) pageDisposers.push(tocDispose);

    if (isToolFullbleed) {
      const toolIframe = viewEl.querySelector<HTMLIFrameElement>('#doc-tool-iframe');
      if (toolIframe) {
        const onToolLoad = () => {
          setToolModalState(false, 0);
          postThemeSyncToToolIframe();
        };
        toolIframe.addEventListener('load', onToolLoad);
        pageDisposers.push(() => toolIframe.removeEventListener('load', onToolLoad));
      }
    }

    if (codePrefix !== 'mn') syncAllCodeBlocks(viewEl, codePrefix);

    if (resolved.kind === 'component') {
      const heroEl = topNodes.find((el) => el.matches('header.doc-m3-hero--comp')) as HTMLElement | undefined;
      const tabsNav = topNodes.find((el) => el.matches('nav.doc-comp-tabs')) as HTMLElement | undefined;
      if (heroEl && tabsNav) {
        activeComponentView = {
          slug: resolved.component.slug,
          lang,
          heroEl,
          tabsNav,
          breadcrumbsEl,
          editorialWrap,
        };
        mountInteractiveContainer(heroEl, resolved.component.slug, heroDisposers);
        mountInteractiveContainer(editorialWrap, resolved.component.slug, pageDisposers);
      } else {
        mountInteractiveContainer(viewEl, resolved.component.slug, pageDisposers);
      }

      if (resolved.component.mount) {
        const dispose = resolved.component.mount(viewEl, resolved.tab, ctx);
        if (typeof dispose === 'function') pageDisposers.push(dispose);
      }
    } else {
      mountInteractiveContainer(viewEl, '', pageDisposers);
      if (resolved.kind === 'doc' && resolved.page.mount) {
        const dispose = resolved.page.mount(viewEl, ctx);
        if (typeof dispose === 'function') pageDisposers.push(dispose);
      }
    }
  }

  renderMobileBreadcrumbs(resolved);
  updateActiveLinks(section, navRoute);
  renderMobileDrawerTree(mobileNavFilter.value);
  if (drawerSection === section) populateSubnav(section, subnavFilterInput.value);

  if (mobileDrawer.open) mobileDrawer.close();
  if (studioSheet.open) studioSheet.close();
  if (searchDialog.open) searchDialog.close();
  if (!subnavPinned) closeSubnav(false, false);
  const wanted = new URLSearchParams(rawHash.split('?')[1]).get('s');
  const wantedSection = wanted ? document.getElementById(wanted) : null;
  if (wantedSection) {
    wantedSection.scrollIntoView({ block: 'start', behavior: 'instant' });
  } else if (!reuseHero) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  } else if (activeComponentView && window.scrollY > 0 && activeComponentView.tabsNav.getBoundingClientRect().top <= 0) {
    const targetTop = Math.max(
      0,
      window.scrollY + activeComponentView.editorialWrap.getBoundingClientRect().top - activeComponentView.tabsNav.offsetHeight,
    );
    window.scrollTo({ top: targetTop, behavior: 'instant' });
  }
}

/* ============================================================================
 * SEARCH
 * ============================================================================ */

let activeSearchIdx = 0;
let currentSearchMatches: SearchEntry[] = [];
let activeSearchKind: SearchEntryKind | 'all' = 'all';

const SEARCH_SUGGESTIONS = {
  es: ['botones', 'formularios', 'modo oscuro', 'enhanceSlider', 'color-primary'],
  en: ['buttons', 'forms', 'dark mode', 'enhanceSlider', 'color-primary'],
} as const;

function activateSearchEntry(pick: SearchEntry) {
  searchDialog.close();
  searchInput.value = '';
  searchClearBtn.hidden = true;
  if (pick.route === '__open_studio__') {
    ctx.openThemeStudio();
    return;
  }
  if (pick.externalHref) {
    window.location.href = atDocRoot(pick.externalHref);
    return;
  }
  ctx.navigate(pick.route);
}

function renderSearchMatches(query: string) {
  const q = query.trim();
  searchClearBtn.hidden = q.length === 0;

  const found = searchDocs(q, activeSearchKind, getLang());
  const matches = found.slice(0, q ? 60 : 20);
  currentSearchMatches = matches;
  activeSearchIdx = 0;

  searchStatus.textContent = q
    ? found.length === 1
      ? t('search.statusOne', { count: 1 })
      : t('search.statusMany', { count: found.length })
    : t('search.entriesCount', { count: found.length });

  searchPos.textContent = matches.length > 0 ? `1 / ${matches.length}` : '';

  if (matches.length === 0) {
    searchInput.removeAttribute('aria-activedescendant');
    searchResultsEl.innerHTML = `
      <div class="mn-body-medium mn-text-muted" style="padding: 24px 16px; text-align: center">
        <div>${escapeHtml(t('search.empty', { query }))}</div>
        <div class="mn-label-small" style="margin-block-start: 14px">${escapeHtml(t('search.suggestionsLabel'))}</div>
        <div class="doc-search-suggestions">
          ${SEARCH_SUGGESTIONS[getLang()].map(
            (s) => `<button type="button" class="mn-chip" data-search-suggest="${escapeHtml(s)}">${escapeHtml(s)}</button>`,
          ).join('')}
        </div>
      </div>
    `;
    return;
  }

  const grouped = new Map<string, Array<{ entry: SearchEntry; flatIdx: number }>>();
  matches.forEach((entry, flatIdx) => {
    const key = entry.section;
    const list = grouped.get(key) ?? [];
    list.push({ entry, flatIdx });
    grouped.set(key, list);
  });

  const parts: string[] = [];
  for (const [sec, items] of grouped) {
    parts.push(`<div class="doc-search-group-label">${escapeHtml(sec)}</div>`);
    for (const { entry, flatIdx } of items) {
      const optId = `doc-search-opt-${flatIdx}`;
      parts.push(`
        <button
          id="${optId}"
          type="button"
          class="mn-menu-item doc-search-item"
          role="option"
          aria-selected="${flatIdx === 0 ? 'true' : 'false'}"
          data-search-idx="${flatIdx}"
          data-active="${flatIdx === 0 ? 'true' : 'false'}"
          style="inline-size: 100%"
        >
          ${icon(entry.icon, 18)}
          <span class="mn-stack" style="gap: 0; text-align: start; min-inline-size: 0; flex: 1">
            <span class="mn-label-large">${markMatches(entry.title, query)}</span>
            <span class="mn-label-small mn-text-muted mn-truncate">${markMatches(entry.summary, query)}</span>
          </span>
          <span class="doc-pill-tag mn-label-small">${escapeHtml(entry.group)}</span>
        </button>
      `);
    }
  }

  searchResultsEl.innerHTML = parts.join('');
  searchInput.setAttribute('aria-activedescendant', 'doc-search-opt-0');
}

function updateActiveSearchRow() {
  searchResultsEl.querySelectorAll<HTMLButtonElement>('[data-search-idx]').forEach((btn) => {
    const active = Number(btn.dataset.searchIdx) === activeSearchIdx;
    btn.dataset.active = String(active);
    btn.setAttribute('aria-selected', String(active));
    if (active) {
      searchInput.setAttribute('aria-activedescendant', btn.id);
      btn.scrollIntoView({ block: 'nearest' });
    }
  });
  searchPos.textContent = currentSearchMatches.length > 0 ? `${activeSearchIdx + 1} / ${currentSearchMatches.length}` : '';
}

function openSearchDialog() {
  closeSubnav(false, false);
  if (!searchDialog.open) searchDialog.showModal();
  renderSearchMatches(searchInput.value);
  requestAnimationFrame(() => {
    searchInput.focus();
    searchInput.select();
  });
}

document.getElementById('doc-rail-search')?.addEventListener('click', openSearchDialog);
document.getElementById('doc-search-trigger')?.addEventListener('click', openSearchDialog);

searchInput.addEventListener('input', () => renderSearchMatches(searchInput.value));

searchClearBtn.addEventListener('click', () => {
  searchInput.value = '';
  renderSearchMatches('');
  searchInput.focus();
});

searchFiltersEl.addEventListener('click', (e) => {
  const chip = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-search-kind]');
  if (!chip) return;
  activeSearchKind = (chip.dataset.searchKind as SearchEntryKind | 'all') ?? 'all';
  searchFiltersEl.querySelectorAll<HTMLButtonElement>('[data-search-kind]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b === chip));
  });
  renderSearchMatches(searchInput.value);
  searchInput.focus();
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Single Escape ALWAYS closes cleanly (never requires double Escape!)
    e.preventDefault();
    searchDialog.close();
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (currentSearchMatches.length > 0) {
      activeSearchIdx = (activeSearchIdx + 1) % currentSearchMatches.length;
      updateActiveSearchRow();
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (currentSearchMatches.length > 0) {
      activeSearchIdx = (activeSearchIdx - 1 + currentSearchMatches.length) % currentSearchMatches.length;
      updateActiveSearchRow();
    }
  } else if (e.key === 'Enter') {
    const pick = currentSearchMatches[activeSearchIdx];
    if (pick) {
      e.preventDefault();
      activateSearchEntry(pick);
    }
  }
});

searchResultsEl.addEventListener('click', (e) => {
  const target = e.target as Element | null;
  const suggest = target?.closest?.<HTMLButtonElement>('[data-search-suggest]');
  if (suggest?.dataset.searchSuggest) {
    activeSearchKind = 'all';
    searchFiltersEl.querySelectorAll<HTMLButtonElement>('[data-search-kind]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.searchKind === 'all'));
    });
    searchInput.value = suggest.dataset.searchSuggest;
    renderSearchMatches(searchInput.value);
    searchInput.focus();
    return;
  }

  const btn = target?.closest?.<HTMLButtonElement>('[data-search-idx]');
  if (btn) {
    const pick = currentSearchMatches[Number(btn.dataset.searchIdx)];
    if (pick) activateSearchEntry(pick);
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && toolModalOpen) {
    e.preventDefault();
    dismissToolIframeModal('escape');
    return;
  }
  if (e.key === 'Escape' && shellEl.getAttribute('data-subnav-open') === 'true') {
    closeSubnav(true);
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearchDialog();
    return;
  }
  if (
    e.key === '/' &&
    !searchDialog.open &&
    !(document.activeElement instanceof HTMLInputElement) &&
    !(document.activeElement instanceof HTMLTextAreaElement) &&
    !(document.activeElement as HTMLElement | null)?.isContentEditable
  ) {
    e.preventDefault();
    openSearchDialog();
  }
});

prefixBadgeReset.addEventListener('click', () => {
  ctx.setCodePrefix('mn');
  showSnackbar(t('shell.prefixResetSnackbar'), { durationMs: 1600, immediate: true });
});

/* ============================================================================
 * 3-STATE SCHEME CYCLE (AUTO -> LIGHT -> DARK) & THEME STUDIO CONTROLS
 * ============================================================================ */

const railMotionBtn = document.getElementById('doc-rail-motion') as HTMLButtonElement | null;
const railModeBtn = document.getElementById('doc-rail-mode')!;
const quickModeBtn = document.getElementById('doc-quick-mode')!;

function syncMotionButton() {
  if (!railMotionBtn) return;
  const reduced = themeState.motion === 'reduced';
  railMotionBtn.setAttribute('aria-pressed', String(reduced));
  railMotionBtn.setAttribute('aria-label', t('studio.motionToggleAria'));
  railMotionBtn.title = t(reduced ? 'studio.motionReducedOn' : 'studio.motionReducedOff');
  railMotionBtn.innerHTML = icon(reduced ? ICONS.play : ICONS.pause, 18);
}

railMotionBtn?.addEventListener('click', () => {
  const next = themeState.motion === 'reduced' ? 'expressive' : 'reduced';
  themeState.motion = next;
  const select = document.getElementById('st-motion') as HTMLSelectElement | null;
  if (select) select.value = next;
  syncTheme();
  showSnackbar(t(next === 'reduced' ? 'studio.motionReducedOn' : 'studio.motionReducedOff'), {
    durationMs: 1600,
    immediate: true,
  });
});

function syncModeButtons() {
  const dark = isEffectiveDark();
  const svg = icon(dark ? ICONS.light : ICONS.dark, 19);
  const label = t(dark ? 'studio.switchToLight' : 'studio.switchToDark');
  for (const btn of [railModeBtn, quickModeBtn]) {
    btn.innerHTML = svg;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }
}

function toggleQuickScheme() {
  const next: ThemeScheme = isEffectiveDark() ? 'light' : 'dark';
  themeState.scheme = next;
  const select = document.getElementById('st-scheme') as HTMLSelectElement | null;
  if (select) select.value = themeState.scheme;
  syncTheme();
  const msgKey = next === 'light' ? 'studio.schemeCycle.light' : 'studio.schemeCycle.dark';
  showSnackbar(t(msgKey), { durationMs: 1600, immediate: true });
}

railModeBtn.addEventListener('click', toggleQuickScheme);
quickModeBtn.addEventListener('click', toggleQuickScheme);
darkSchemeMedia.addEventListener('change', () => {
  syncTheme();
});

const variantSel = document.getElementById('st-variant') as HTMLSelectElement;
for (const v of THEME_VARIANTS) {
  const opt = document.createElement('option');
  opt.value = v;
  opt.textContent = v;
  variantSel.appendChild(opt);
}

const seedInput = document.getElementById('st-seed') as HTMLInputElement;
const schemeSel = document.getElementById('st-scheme') as HTMLSelectElement;
const contrastSel = document.getElementById('st-contrast') as HTMLSelectElement;
const motionSel = document.getElementById('st-motion') as HTMLSelectElement;
const densitySel = document.getElementById('st-density') as HTMLSelectElement;
const rtlToggle = document.getElementById('st-rtl') as HTMLInputElement;
const focusToggle = document.getElementById('st-focus') as HTMLInputElement;

function syncStudioControlsFromState() {
  seedInput.value = themeState.seed;
  variantSel.value = themeState.variant;
  schemeSel.value = themeState.scheme;
  contrastSel.value = themeState.contrast;
  motionSel.value = themeState.motion;
  densitySel.value = themeState.density;
  rtlToggle.checked = themeState.rtl;
  focusToggle.checked = themeState.strongFocus;
}

loadSavedPrefix();
loadSavedTheme();
restoreBackdrop();
syncStudioControlsFromState();
syncTheme();
syncModeButtons();
syncStaticShellI18n();

seedInput.addEventListener('input', () => {
  themeState.seed = seedInput.value.toUpperCase();
  syncTheme();
});

document.querySelectorAll<HTMLButtonElement>('[data-st-swatch]').forEach((btn) => {
  btn.addEventListener('click', () => {
    themeState.seed = btn.dataset.stSwatch!.toUpperCase();
    seedInput.value = themeState.seed;
    syncTheme();
  });
});

/* ============================================================================
 * THEME STUDIO — EXTRACT SEED FROM IMAGE (extractSeedFromImage)
 * ============================================================================ */

const stImageInput = document.getElementById('st-image-input') as HTMLInputElement | null;
const stImageDropzone = document.getElementById('st-image-dropzone') as HTMLLabelElement | null;
const stImagePreviewWrap = document.getElementById('st-image-preview-wrap') as HTMLElement | null;
const stImageThumb = document.getElementById('st-image-thumb') as HTMLImageElement | null;
const stImageSwatch = document.getElementById('st-image-swatch') as HTMLElement | null;
const stImageHex = document.getElementById('st-image-hex') as HTMLElement | null;
const stImageApply = document.getElementById('st-image-apply') as HTMLButtonElement | null;
const stImageClear = document.getElementById('st-image-clear') as HTMLButtonElement | null;
const stImageStatus = document.getElementById('st-image-status') as HTMLElement | null;

let extractedImageSeed: string | null = null;
let activePreviewObjectUrl: string | null = null;

function clearExtractedImageState() {
  extractedImageSeed = null;
  if (activePreviewObjectUrl) {
    URL.revokeObjectURL(activePreviewObjectUrl);
    activePreviewObjectUrl = null;
  }
  if (stImagePreviewWrap) stImagePreviewWrap.hidden = true;
  if (stImageThumb) stImageThumb.removeAttribute('src');
  if (stImageInput) stImageInput.value = '';
  if (stImageStatus) stImageStatus.textContent = '';
}

async function decodeImageForSeed(blob: Blob): Promise<HTMLImageElement> {
  return await new Promise<HTMLImageElement>((resolveImg, rejectImg) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      resolveImg(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      rejectImg(new Error('Image decode failed'));
    };
    img.src = url;
  });
}

async function handleImageSeedBlob(blob: Blob, previewDataUrl?: string) {
  try {
    let hex: string;
    let previewUrl: string;
    if (previewDataUrl) {
      const img = await decodeImageForSeed(blob);
      hex = (await extractSeedFromImage(img)).toUpperCase();
      URL.revokeObjectURL(img.src);
      previewUrl = previewDataUrl;
    } else {
      const img = await decodeImageForSeed(blob);
      hex = (await extractSeedFromImage(img)).toUpperCase();
      if (activePreviewObjectUrl) URL.revokeObjectURL(activePreviewObjectUrl);
      activePreviewObjectUrl = img.src;
      previewUrl = img.src;
    }
    extractedImageSeed = hex;
    if (stImageThumb) stImageThumb.src = previewUrl;
    if (stImageSwatch) stImageSwatch.style.background = hex;
    if (stImageHex) stImageHex.textContent = hex;
    if (stImagePreviewWrap) stImagePreviewWrap.hidden = false;
    if (stImageStatus) stImageStatus.textContent = t('studio.imageExtracted', { hex });
  } catch {
    if (stImageStatus) stImageStatus.textContent = t('studio.imageError');
    showSnackbar(t('studio.imageError'), { durationMs: 2200, immediate: true });
  }
}

stImageInput?.addEventListener('change', () => {
  const file = stImageInput.files?.[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('image/')) {
    if (stImageStatus) stImageStatus.textContent = t('studio.imageError');
    return;
  }
  void handleImageSeedBlob(file);
});

if (stImageDropzone) {
  const setDrag = (on: boolean) => stImageDropzone.setAttribute('data-dragging', String(on));
  stImageDropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    setDrag(true);
  });
  stImageDropzone.addEventListener('dragleave', () => setDrag(false));
  stImageDropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    if (file.type && !file.type.startsWith('image/')) {
      if (stImageStatus) stImageStatus.textContent = t('studio.imageError');
      return;
    }
    void handleImageSeedBlob(file);
  });
}

const SAMPLE_IMAGE_PALETTES: Readonly<Record<string, readonly [string, string, string]>> = {
  sunset: ['#D84315', '#FF8F00', '#FFD54F'],
  forest: ['#1B5E20', '#2E7D32', '#81C784'],
  ocean: ['#01579B', '#00838F', '#4DD0E1'],
};

document.querySelectorAll<HTMLButtonElement>('[data-st-sample-img]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.stSampleImg ?? 'sunset';
    const colors = SAMPLE_IMAGE_PALETTES[key] ?? SAMPLE_IMAGE_PALETTES.sunset!;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${colors[0]}"/><stop offset="55%" stop-color="${colors[1]}"/><stop offset="100%" stop-color="${colors[2]}"/></linearGradient></defs><rect width="128" height="128" fill="url(#g)"/><circle cx="92" cy="36" r="24" fill="${colors[2]}" opacity="0.85"/><path d="M0 96 Q42 64 84 86 T128 82 L128 128 L0 128 Z" fill="${colors[0]}" opacity="0.72"/></svg>`;
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    void handleImageSeedBlob(blob, dataUrl);
  });
});

stImageApply?.addEventListener('click', () => {
  if (!extractedImageSeed) return;
  themeState.seed = extractedImageSeed;
  seedInput.value = extractedImageSeed;
  syncTheme();
  showSnackbar(t('studio.imageApplied', { hex: extractedImageSeed }), { durationMs: 2000, immediate: true });
});

stImageClear?.addEventListener('click', () => clearExtractedImageState());

variantSel.addEventListener('change', () => {
  themeState.variant = variantSel.value as ThemeVariant;
  syncTheme();
});

schemeSel.addEventListener('change', () => {
  themeState.scheme = schemeSel.value as ThemeScheme;
  syncTheme();
  syncModeButtons();
});

contrastSel.addEventListener('change', () => {
  themeState.contrast = contrastSel.value as ThemeContrast;
  syncTheme();
});

motionSel.addEventListener('change', () => {
  themeState.motion = motionSel.value as typeof themeState.motion;
  syncTheme();
});

densitySel.addEventListener('change', () => {
  themeState.density = densitySel.value as typeof themeState.density;
  syncTheme();
});

rtlToggle.addEventListener('change', () => {
  themeState.rtl = rtlToggle.checked;
  syncTheme();
});

focusToggle.addEventListener('change', () => {
  themeState.strongFocus = focusToggle.checked;
  syncTheme();
});

// Reset Theme Studio defaults
document.getElementById('st-reset')?.addEventListener('click', () => {
  themeState = { ...DEFAULT_THEME_STATE };
  clearExtractedImageState();
  syncStudioControlsFromState();
  syncTheme();
  syncModeButtons();
  try {
    const url = new URL(window.location.href);
    for (const k of ['seed', 'variant', 'contrast', 'scheme', 'motion', 'density', 'rtl', 'focus']) {
      url.searchParams.delete(k);
    }
    history.replaceState(null, '', `${url.pathname}${url.search}${window.location.hash}`);
  } catch {
    // ignore
  }
  showSnackbar(t('studio.resetSnackbar'), { durationMs: 1800, immediate: true });
});

async function copyStudioPayload(btn: HTMLButtonElement | null, payload: string, label: string) {
  try {
    await navigator.clipboard.writeText(payload);
    if (btn) flashCopiedButton(btn);
    showSnackbar(t('studio.exportCopied', { format: label }), { durationMs: 1800, immediate: true });
  } catch {
    showSnackbar(t('code.copyError'), { durationMs: 2000, immediate: true });
  }
}

document.getElementById('st-export-css')?.addEventListener('click', (e) => {
  const css = generateThemeCss({
    seed: themeState.seed,
    variant: themeState.variant,
    contrast: themeState.contrast,
    prefix: codePrefix,
  });
  void copyStudioPayload(e.currentTarget as HTMLButtonElement, css, 'CSS');
});

document.getElementById('st-export-json')?.addEventListener('click', (e) => {
  const tokens = generateThemeTokens({
    seed: themeState.seed,
    variant: themeState.variant,
    contrast: themeState.contrast,
  });
  const json = JSON.stringify({ config: themeState, prefix: codePrefix, tokens }, null, 2);
  void copyStudioPayload(e.currentTarget as HTMLButtonElement, json, 'JSON');
});

document.getElementById('st-export-tw')?.addEventListener('click', (e) => {
  const { seed, variant, contrast } = themeState;
  const css = generateThemeCss({ seed, variant, contrast, prefix: codePrefix });
  const imports = `@layer theme, base, ${codePrefix}, components, utilities;\n@import 'tailwindcss';\n@import '@moni-labs/ui/styles';\n@import '@moni-labs/ui/styles/tailwind';`;
  void copyStudioPayload(e.currentTarget as HTMLButtonElement, `${imports}\n\n${css}`, 'Tailwind CSS');
});

document.getElementById('st-copy-url')?.addEventListener('click', (e) => {
  const url = new URL(window.location.href);
  url.searchParams.set('seed', themeState.seed);
  url.searchParams.set('variant', themeState.variant);
  url.searchParams.set('contrast', themeState.contrast);
  url.searchParams.set('scheme', themeState.scheme);
  url.searchParams.set('motion', themeState.motion);
  if (themeState.density !== '0') url.searchParams.set('density', themeState.density);
  else url.searchParams.delete('density');
  if (themeState.rtl) url.searchParams.set('rtl', '1');
  else url.searchParams.delete('rtl');
  if (themeState.strongFocus) url.searchParams.set('focus', '1');
  else url.searchParams.delete('focus');
  if (codePrefix !== 'mn') url.searchParams.set('prefix', codePrefix);
  void copyStudioPayload(e.currentTarget as HTMLButtonElement, url.toString(), 'URL');
});

/* ============================================================================
 * BOOTSTRAP
 * ============================================================================ */

renderPrimaryNavigation();
renderMobileDrawerTree();
enhanceAll(document.body);

// A new hash also fires `popstate`: with this one alone, each page is drawn once
window.addEventListener('hashchange', () => mountRoute(currentRoute()));
mountRoute(currentRoute());
