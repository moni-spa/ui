/** Every page of the docs: its address, the older ones that lead to it, and which one comes before and after. */

import { ICONS } from '../icons.ts';
import { ALL_COMPONENTS } from './components.ts';
import { getLang, t, translateSection, translateTab } from './i18n.ts';
import { getLocalizedComponentTitle, getLocalizedPageTitle } from './i18n-content.ts';
import { hasGuide } from './official/index.ts';
import { CSS_NAMES_PAGE } from './pages-css-names.ts';
import { DEMO_PAGES } from './pages-demos.ts';
import { DEVELOP_PAGES } from './pages-develop.ts';
import { GET_STARTED_PAGES } from './pages-get-started.ts';
import { GUIDE_PAGES } from './pages-guides.ts';
import { HOME_PAGE } from './pages-home.ts';
import { STYLE_PAGES } from './pages-styles.ts';
import { TOOL_PAGES } from './pages-tools.ts';
import {
  COMPONENT_TABS,
  type ComponentDocDef,
  type ComponentTabId,
  type DocLang,
  type DocPage,
  type DocSectionId,
  type PagerLink,
} from './types.ts';

export interface PrimaryNavSection {
  readonly id: DocSectionId;
  readonly label: string;
  readonly shortLabel: string;
  readonly route: string;
  readonly icon: string;
}

export const PRIMARY_SECTIONS: readonly PrimaryNavSection[] = [
  { id: 'home', label: 'Inicio', shortLabel: 'Inicio', route: '', icon: ICONS.home },
  { id: 'empezar', label: 'Empezar', shortLabel: 'Empezar', route: 'empezar', icon: ICONS.rocket },
  { id: 'desarrollar', label: 'Desarrollar', shortLabel: 'Desarrollar', route: 'desarrollar', icon: ICONS.code },
  { id: 'estilos', label: 'Estilos', shortLabel: 'Estilos', route: 'estilos', icon: ICONS.palette },
  { id: 'componentes', label: 'Componentes', shortLabel: 'Componentes', route: 'componentes', icon: ICONS.widgets },
] as const;

export const ALL_DEVELOP_PAGES: readonly DocPage[] = [
  ...DEVELOP_PAGES,
  ...GUIDE_PAGES,
  ...TOOL_PAGES,
  ...DEMO_PAGES,
];

const ALL_STYLE_PAGES: readonly DocPage[] = [...STYLE_PAGES, CSS_NAMES_PAGE];

export { ALL_COMPONENTS };

export const COMPONENTS_BY_SLUG: ReadonlyMap<string, ComponentDocDef> = new Map(
  ALL_COMPONENTS.map((c) => [c.slug, c]),
);

export const ALL_DOC_PAGES: readonly DocPage[] = [
  HOME_PAGE,
  ...GET_STARTED_PAGES,
  ...ALL_DEVELOP_PAGES,
  ...ALL_STYLE_PAGES,
];

export const DOC_PAGES_BY_ROUTE: ReadonlyMap<string, DocPage> = new Map(
  ALL_DOC_PAGES.map((p) => [p.route, p]),
);

/** Older addresses and shorter ones, and the page they lead to. */
const LEGACY_ROUTE_ALIASES: Readonly<Record<string, string>> = {
  overview: '',
  colors: 'estilos/color',
  typography: 'estilos/tipografia',
  shapes: 'estilos/formas',
  motion: 'estilos/movimiento',
  helpers: 'estilos/espaciado-densidad',
  buttons: 'componentes/buttons',
  'fabs-toolbars': 'componentes/fabs',
  fields: 'componentes/text-fields',
  selection: 'componentes/switch',
  navigation: 'componentes/tabs',
  containment: 'componentes/cards',
  overlays: 'componentes/dialogs',
  progress: 'componentes/progress-indicators',
  'sliders-v2': 'componentes/sliders',
  pickers: 'componentes/date-time-pickers',
  'carousel-swipe': 'componentes/carousel',
  'combobox-search': 'componentes/combobox',
  'media-wavy': 'componentes/progress-indicators',
  extras: 'componentes/navigation-extras',
  'prefix-lab': 'desarrollar/prefijo',
  why: 'empezar/por-que-moni-ui',
  faq: 'empezar/soporte-faq',
  support: 'empezar/soporte-faq',
  changelog: 'empezar/changelog-roadmap',
  roadmap: 'empezar/changelog-roadmap',
  credits: 'empezar/creditos-privacidad',
  privacy: 'empezar/creditos-privacidad',
  'empezar/integracion': 'desarrollar/frameworks',
  upgrading: 'empezar/migracion',
  migration: 'empezar/migracion',
  migracion: 'empezar/migracion',
  frameworks: 'desarrollar/frameworks',
  react: 'desarrollar/frameworks',
  vue: 'desarrollar/frameworks',
  svelte: 'desarrollar/frameworks',
  solid: 'desarrollar/frameworks',
  ssr: 'desarrollar/ssr-seguridad',
  tailwind: 'desarrollar/tailwind',
  performance: 'desarrollar/rendimiento',
  bundle: 'desarrollar/rendimiento',
  mcp: 'desarrollar/mcp',
  herramientas: 'desarrollar/herramientas',
  tools: 'desarrollar/herramientas',
  workbench: 'desarrollar/workbench',
  lab: 'desarrollar/lab',
  demos: 'desarrollar/demos',
  ejemplos: 'desarrollar/demos',
  estados: 'desarrollar/galeria-estados',
  playground: 'desarrollar/galeria-estados',
  button: 'componentes/buttons',
  'icon-button': 'componentes/icon-buttons',
  'icon-buttons': 'componentes/icon-buttons',
  'button-group': 'componentes/button-groups',
  'segmented-button': 'componentes/button-groups',
  'segmented-buttons': 'componentes/button-groups',
  'split-button': 'componentes/split-buttons',
  'split-buttons': 'componentes/split-buttons',
  fab: 'componentes/fabs',
  'extended-fab': 'componentes/extended-fabs',
  'extended-fabs': 'componentes/extended-fabs',
  'fab-menu': 'componentes/fab-menu',
  'loading-indicator': 'componentes/progress-indicators',
  'navigation-rail': 'componentes/navigation-bar',
  radio: 'componentes/checkbox',
  select: 'componentes/select',
  otp: 'componentes/otp-input',
  'verification-code': 'componentes/otp-input',
  'command-palette': 'componentes/command-palette',
  table: 'componentes/data-table',
  'number-field': 'componentes/text-fields',
  'file-field': 'componentes/text-fields',
  'color-field': 'componentes/text-fields',
  dropdown: 'componentes/menus',
  'context-menu': 'componentes/menus',
  autocomplete: 'componentes/combobox',
  expansion: 'componentes/accordion-divider',
  datepicker: 'componentes/date-time-pickers',
  timepicker: 'componentes/date-time-pickers',
  'scroll-fields': 'componentes/date-time-pickers',
  'morph-modal': 'componentes/dialogs',
  'content-pane': 'componentes/layout-containers',
  stepper: 'componentes/navigation-extras',
  'nav-menu': 'componentes/navigation-drawer',
  toc: 'componentes/navigation-extras',
  'date-input': 'componentes/date-time-pickers',
  'date-field': 'componentes/date-time-pickers',
  'form-field': 'componentes/text-fields',
  autofill: 'componentes/text-fields',
  textarea: 'componentes/text-fields',
  ripple: 'estilos/elevacion',
  shape: 'estilos/formas',
  icon: 'estilos/iconos',
};

/** Components that are explained in the page of another one. */
const COMPONENT_SLUG_ALIASES: Readonly<Record<string, string>> = {
  button: 'componentes/buttons',
  'icon-button': 'componentes/icon-buttons',
  'button-group': 'componentes/button-groups',
  'segmented-button': 'componentes/button-groups',
  'segmented-buttons': 'componentes/button-groups',
  'split-button': 'componentes/split-buttons',
  fab: 'componentes/fabs',
  'extended-fab': 'componentes/extended-fabs',
  'loading-indicator': 'componentes/progress-indicators',
  'navigation-rail': 'componentes/navigation-bar',
  'morph-modal': 'componentes/dialogs',
  'context-menu': 'componentes/menus',
  'content-pane': 'componentes/layout-containers',
  stepper: 'componentes/navigation-extras',
  toc: 'componentes/navigation-extras',
  'nav-menu': 'componentes/navigation-drawer',
  radio: 'componentes/checkbox',
  'date-input': 'componentes/date-time-pickers',
  'date-field': 'componentes/date-time-pickers',
  otp: 'componentes/otp-input',
  table: 'componentes/data-table',
  'number-field': 'componentes/text-fields',
  'file-field': 'componentes/text-fields',
  'color-field': 'componentes/text-fields',
  'form-field': 'componentes/text-fields',
  autofill: 'componentes/text-fields',
  textarea: 'componentes/text-fields',
  typography: 'estilos/tipografia',
  ripple: 'estilos/elevacion',
  shape: 'estilos/formas',
  icon: 'estilos/iconos',
};

const TAB_ALIASES: Readonly<Record<string, ComponentTabId>> = {
  resumen: 'resumen',
  overview: 'resumen',
  guia: 'guia',
  guidelines: 'guia',
  directrices: 'guia',
  desarrollo: 'desarrollo',
  develop: 'desarrollo',
  especificaciones: 'especificaciones',
  specs: 'especificaciones',
  accesibilidad: 'accesibilidad',
  accessibility: 'accesibilidad',
};

/** Tab named in the address; components without a guide fall back to their overview. */
function tabFromPath(slug: string, raw?: string): ComponentTabId {
  const tab = (raw && TAB_ALIASES[raw.toLowerCase()]) || 'resumen';
  return tab === 'guia' && !hasGuide(slug) ? 'resumen' : tab;
}

export type ResolvedRoute =
  | { readonly kind: 'doc'; readonly page: DocPage; readonly canonicalRoute: string }
  | { readonly kind: 'components-overview'; readonly canonicalRoute: 'componentes' }
  | {
      readonly kind: 'component';
      readonly component: ComponentDocDef;
      readonly tab: ComponentTabId;
      readonly canonicalRoute: string;
    };

export function normalizeRawRoute(rawHash: string): string {
  const withoutQuery = rawHash.replace(/^#/, '').split('?')[0]!;
  const stripped = decodeURIComponent(withoutQuery).replace(/^\/+|\/+$/g, '');
  if (!stripped) return '';
  if (stripped in LEGACY_ROUTE_ALIASES) {
    return LEGACY_ROUTE_ALIASES[stripped]!;
  }
  return stripped;
}

export function resolveRoute(rawHash: string): ResolvedRoute {
  const path = normalizeRawRoute(rawHash);

  if (path === 'componentes' || path === 'components') {
    return { kind: 'components-overview', canonicalRoute: 'componentes' };
  }

  const direct = DOC_PAGES_BY_ROUTE.get(path);
  if (direct) {
    return { kind: 'doc', page: direct, canonicalRoute: direct.route };
  }

  const parts = path.split('/');
  if ((parts[0] === 'componentes' || parts[0] === 'components') && parts[1]) {
    const aliasTarget = COMPONENT_SLUG_ALIASES[parts[1]];
    if (aliasTarget) {
      if (aliasTarget.startsWith('componentes/')) {
        const targetSlug = aliasTarget.slice('componentes/'.length);
        const aliasedComp = COMPONENTS_BY_SLUG.get(targetSlug);
        if (aliasedComp) {
          const tab = tabFromPath(aliasedComp.slug, parts[2]);
          const canonicalRoute = tab === 'resumen' ? `componentes/${aliasedComp.slug}` : `componentes/${aliasedComp.slug}/${tab}`;
          return { kind: 'component', component: aliasedComp, tab, canonicalRoute };
        }
      } else {
        const aliasedPage = DOC_PAGES_BY_ROUTE.get(aliasTarget);
        if (aliasedPage) {
          return { kind: 'doc', page: aliasedPage, canonicalRoute: aliasedPage.route };
        }
      }
    }
    const comp = COMPONENTS_BY_SLUG.get(parts[1]);
    if (comp) {
      const tab = tabFromPath(comp.slug, parts[2]);
      const canonicalRoute = tab === 'resumen' ? `componentes/${comp.slug}` : `componentes/${comp.slug}/${tab}`;
      return { kind: 'component', component: comp, tab, canonicalRoute };
    }
  }

  return { kind: 'doc', page: HOME_PAGE, canonicalRoute: '' };
}

export function getSectionPages(section: DocSectionId): readonly DocPage[] {
  if (section === 'empezar') return GET_STARTED_PAGES;
  if (section === 'desarrollar') return ALL_DEVELOP_PAGES;
  if (section === 'estilos') return ALL_STYLE_PAGES;
  return [];
}

/** Builds the continuous reading chain for Previous / Next footer cards in the given language. */
function buildPagerChain(lang: DocLang): readonly PagerLink[] {
  const chain: PagerLink[] = [];

  for (const p of GET_STARTED_PAGES) {
    chain.push({ route: p.route, label: getLocalizedPageTitle(p, lang), meta: translateSection('empezar', lang) });
  }
  for (const p of ALL_DEVELOP_PAGES) {
    chain.push({ route: p.route, label: getLocalizedPageTitle(p, lang), meta: translateSection('desarrollar', lang) });
  }
  for (const p of ALL_STYLE_PAGES) {
    chain.push({ route: p.route, label: getLocalizedPageTitle(p, lang), meta: translateSection('estilos', lang) });
  }

  chain.push({
    route: 'componentes',
    label: t('catalog.title', undefined, lang),
    meta: translateSection('componentes', lang),
  });

  for (const comp of ALL_COMPONENTS) {
    const compTitle = getLocalizedComponentTitle(comp, lang);
    for (const tab of COMPONENT_TABS) {
      if (tab.id === 'guia' && !hasGuide(comp.slug)) continue;
      const route = tab.id === 'resumen' ? `componentes/${comp.slug}` : `componentes/${comp.slug}/${tab.id}`;
      const label = tab.id === 'resumen' ? compTitle : `${compTitle} · ${translateTab(tab.id, lang)}`;
      chain.push({ route, label, meta: translateSection('componentes', lang) });
    }
  }

  return chain;
}

const PAGER_CHAINS: Record<DocLang, readonly PagerLink[]> = {
  es: buildPagerChain('es'),
  en: buildPagerChain('en'),
};

const PAGER_INDEXES: Record<DocLang, ReadonlyMap<string, number>> = {
  es: new Map(PAGER_CHAINS.es.map((item, idx) => [item.route, idx])),
  en: new Map(PAGER_CHAINS.en.map((item, idx) => [item.route, idx])),
};

export function getPrevNext(
  canonicalRoute: string,
  lang: DocLang = getLang(),
): { prev: PagerLink | null; next: PagerLink | null } {
  const chain = PAGER_CHAINS[lang] ?? PAGER_CHAINS.es;
  const idx = (PAGER_INDEXES[lang] ?? PAGER_INDEXES.es).get(canonicalRoute);
  if (idx === undefined) return { prev: null, next: null };
  return {
    prev: idx > 0 ? (chain[idx - 1] ?? null) : null,
    next: idx < chain.length - 1 ? (chain[idx + 1] ?? null) : null,
  };
}
