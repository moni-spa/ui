/**
 * Standalone entry point for linkable M3E product demo pages:
 * - demo-inbox.html    (data-demo="inbox")
 * - demo-settings.html (data-demo="settings")
 * - demo-player.html   (data-demo="player")
 *
 * Reuses `renderStandaloneDemo` & `mountStandaloneDemo` from `pages-demos.ts`
 * with zero code duplication, hydrates `moni-ui-docs-theme-v2` + `moni-ui-docs-lang-v1`,
 * and renders a sleek responsive M3E top bar.
 */

import { enhanceAll } from '../../packages/core/src/index.ts';
import { defineElements } from '../../packages/elements/src/index.ts';
import {
  applyTheme,
  defineThemeElement,
  THEME_VARIANTS,
  type ThemeScheme,
  type ThemeContrast,
  type ThemeVariant,
} from '../../packages/theme/src/index.ts';
import { getLang, initLang, setLang } from './docs/i18n.ts';
import {
  mountStandaloneDemo,
  renderStandaloneDemo,
  type StandaloneDemoId,
} from './docs/pages-demos.ts';
import type { DocLang } from './docs/types.ts';
import { icon, ICONS } from './icons.ts';

defineElements();
defineThemeElement();
initLang();

const THEME_STORAGE_KEY = 'moni-ui-docs-theme-v2';
const VALID_DEMOS: readonly StandaloneDemoId[] = ['inbox', 'settings', 'player'];

interface StoredThemeState {
  seed: string;
  variant: ThemeVariant;
  contrast: ThemeContrast;
  scheme: ThemeScheme;
  motion: 'expressive' | 'standard' | 'reduced';
  density: '0' | '-1' | '-2' | '-3';
  rtl: boolean;
  strongFocus: boolean;
}

const DEFAULT_THEME_STATE: StoredThemeState = {
  seed: '#6750A4',
  variant: 'tonal-spot',
  contrast: 'standard',
  scheme: 'auto',
  motion: 'expressive',
  density: '0',
  rtl: false,
  strongFocus: false,
};

const DEMO_META: Record<
  StandaloneDemoId,
  { file: string; labelEs: string; labelEn: string; titleEs: string; titleEn: string }
> = {
  inbox: {
    file: 'demo-inbox.html',
    labelEs: 'Correo',
    labelEn: 'Mail',
    titleEs: 'Correo · Demo de Moni UI',
    titleEn: 'Mail · Moni UI demo',
  },
  settings: {
    file: 'demo-settings.html',
    labelEs: 'Ajustes',
    labelEn: 'Settings',
    titleEs: 'Ajustes · Demo de Moni UI',
    titleEn: 'Settings · Moni UI demo',
  },
  player: {
    file: 'demo-player.html',
    labelEs: 'Música',
    labelEn: 'Music',
    titleEs: 'Música · Demo de Moni UI',
    titleEn: 'Music · Moni UI demo',
  },
};

function resolveDemoId(): StandaloneDemoId {
  const params = new URLSearchParams(window.location.search);
  const queryDemo = (params.get('demo') ?? '').trim().toLowerCase();
  if ((VALID_DEMOS as readonly string[]).includes(queryDemo)) {
    return queryDemo as StandaloneDemoId;
  }
  const bodyDemo = (document.body.dataset.demo ?? '').trim().toLowerCase();
  if ((VALID_DEMOS as readonly string[]).includes(bodyDemo)) {
    return bodyDemo as StandaloneDemoId;
  }
  return 'inbox';
}

function loadThemeState(): StoredThemeState {
  const state: StoredThemeState = { ...DEFAULT_THEME_STATE };
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredThemeState>;
      if (typeof parsed.seed === 'string' && /^#[0-9a-f]{6}$/i.test(parsed.seed)) {
        state.seed = parsed.seed.toUpperCase();
      }
      if (parsed.variant && THEME_VARIANTS.includes(parsed.variant)) {
        state.variant = parsed.variant;
      }
      if (parsed.contrast === 'standard' || parsed.contrast === 'medium' || parsed.contrast === 'high') {
        state.contrast = parsed.contrast;
      }
      if (parsed.scheme === 'auto' || parsed.scheme === 'light' || parsed.scheme === 'dark') {
        state.scheme = parsed.scheme;
      }
      if (parsed.motion === 'expressive' || parsed.motion === 'standard' || parsed.motion === 'reduced') {
        state.motion = parsed.motion;
      }
      if (parsed.density === '0' || parsed.density === '-1' || parsed.density === '-2' || parsed.density === '-3') {
        state.density = parsed.density;
      }
      if (typeof parsed.rtl === 'boolean') state.rtl = parsed.rtl;
      if (typeof parsed.strongFocus === 'boolean') state.strongFocus = parsed.strongFocus;
    }
  } catch {
    // storage unavailable
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const seed = params.get('seed');
    if (seed && /^#[0-9a-f]{6}$/i.test(seed)) state.seed = seed.toUpperCase();
    const variant = params.get('variant') as ThemeVariant | null;
    if (variant && THEME_VARIANTS.includes(variant)) state.variant = variant;
    const scheme = params.get('scheme');
    if (scheme === 'auto' || scheme === 'light' || scheme === 'dark') state.scheme = scheme;
  } catch {
    // ignore malformed query
  }

  return state;
}

function saveThemeState(state: StoredThemeState): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable
  }
}

const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
const docEl = document.documentElement;
const demoId = resolveDemoId();
const themeState = loadThemeState();

function getEffectiveScheme(): 'light' | 'dark' {
  return themeState.scheme === 'dark' || (themeState.scheme === 'auto' && darkMedia.matches)
    ? 'dark'
    : 'light';
}

function applyStoredTheme(): void {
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
}

const headerEl = document.getElementById('standalone-header');
const mainEl = document.getElementById('standalone-main');

let disposeDemo: (() => void) | null = null;
let disposeEnhance: (() => void) | null = null;
let disposeHeaderEnhance: (() => void) | null = null;

function updateSchemeButton(): void {
  const btn = document.getElementById('sd-scheme-toggle');
  if (!btn) return;
  const dark = getEffectiveScheme() === 'dark';
  const en = getLang() === 'en';
  btn.innerHTML = icon(dark ? ICONS.light : ICONS.dark, 18);
  const label = dark
    ? en ? 'Switch to light mode' : 'Cambiar a modo claro'
    : en ? 'Switch to dark mode' : 'Cambiar a modo oscuro';
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
}

function renderAll(): void {
  const lang: DocLang = getLang();
  const en = lang === 'en';
  const meta = DEMO_META[demoId];
  const langQuery = en ? '?lang=en' : '';
  document.title = en ? meta.titleEn : meta.titleEs;

  if (headerEl) {
    disposeHeaderEnhance?.();
    headerEl.innerHTML = `
      <div class="sd-topbar-inner">
        <div class="sd-topbar-left">
          <a href="./index.html${langQuery}#/desarrollar/demos" class="mn-button" data-mn-variant="text" data-mn-size="s" style="padding-inline:12px">
            ${icon(ICONS.arrowBack, 18)} <span>Docs</span>
          </a>
          <span class="sd-divider" aria-hidden="true"></span>
          <strong class="mn-title-medium mn-emphasized sd-brand">${en ? meta.labelEn : meta.labelEs}</strong>
        </div>

        <nav class="sd-switcher" aria-label="${en ? 'Choose a demo' : 'Elegir otra demo'}">
          ${VALID_DEMOS.map((id) => {
            const m = DEMO_META[id];
            const active = id === demoId;
            return `<a href="./${m.file}${langQuery}" class="mn-button" data-mn-variant="${active ? 'filled' : 'tonal'}" data-mn-size="xs"${active ? ' aria-current="page"' : ''}>${en ? m.labelEn : m.labelEs}</a>`;
          }).join('')}
        </nav>

        <div class="sd-topbar-actions">
          <button type="button" id="sd-lang-toggle" class="mn-button" data-mn-variant="outlined" data-mn-size="xs" aria-label="${en ? 'Switch language to Spanish' : 'Cambiar idioma a inglés'}">
            ${icon(ICONS.translate, 16)} <span>${en ? 'ES' : 'EN'}</span>
          </button>
          <button type="button" id="sd-scheme-toggle" class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="xs"></button>
        </div>
      </div>
    `;
    disposeHeaderEnhance = enhanceAll(headerEl);
    updateSchemeButton();

    headerEl.querySelector<HTMLButtonElement>('#sd-lang-toggle')?.addEventListener('click', () => {
      const next: DocLang = getLang() === 'en' ? 'es' : 'en';
      setLang(next);
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('lang', next);
        window.history.replaceState(null, '', url.toString());
      } catch {
        // ignore history restrictions
      }
      renderAll();
    });

    headerEl.querySelector<HTMLButtonElement>('#sd-scheme-toggle')?.addEventListener('click', () => {
      const nextScheme: ThemeScheme = getEffectiveScheme() === 'dark' ? 'light' : 'dark';
      themeState.scheme = nextScheme;
      saveThemeState(themeState);
      applyStoredTheme();
      updateSchemeButton();
    });
  }

  if (mainEl) {
    disposeDemo?.();
    disposeEnhance?.();
    mainEl.innerHTML = renderStandaloneDemo(demoId, lang, 'mn');
    disposeEnhance = enhanceAll(mainEl);
    disposeDemo = mountStandaloneDemo(demoId, mainEl, getEffectiveScheme, lang);
  }
}

applyStoredTheme();
darkMedia.addEventListener('change', () => {
  if (themeState.scheme === 'auto') {
    applyStoredTheme();
    updateSchemeButton();
  }
});

renderAll();
