/**
 * Core TypeScript contracts for the Moni UI documentation site.
 * Each component has the sections and the tabs of the official guide.
 */

import type { ThemeVariant } from '@moni-labs/ui-theme';

export type DocSectionId = 'home' | 'empezar' | 'desarrollar' | 'estilos' | 'componentes';

export type ComponentCategory =
  | 'Acciones'
  | 'Comunicación'
  | 'Contención'
  | 'Navegación'
  | 'Selección'
  | 'Entradas de texto';

export type ComponentTabId = 'resumen' | 'guia' | 'desarrollo' | 'especificaciones' | 'accesibilidad';

export const COMPONENT_TABS: ReadonlyArray<{ id: ComponentTabId; label: string }> = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'guia', label: 'Guía' },
  { id: 'desarrollo', label: 'Desarrollo' },
  { id: 'especificaciones', label: 'Especificaciones' },
  { id: 'accesibilidad', label: 'Accesibilidad' },
] as const;

export type DocLang = 'es' | 'en';

export interface DocsContext {
  getCodePrefix: () => string;
  setCodePrefix: (prefix: string) => void;
  navigate: (route: string) => void;
  refreshCodeBlocks: () => void;
  openThemeStudio: () => void;
  openSearch: () => void;
  getEffectiveScheme: () => 'light' | 'dark';
  /** The palette of these docs, which stays when the page changes. */
  getThemeVariant?: () => ThemeVariant;
  setThemeVariant?: (variant: ThemeVariant) => void;
  getLang?: () => DocLang;
  setLang?: (lang: DocLang) => void;
}

export interface DocPage {
  /** Clean route path without leading `#`, e.g. `empezar/instalacion`, `estilos/color`. */
  readonly route: string;
  readonly section: DocSectionId;
  /** Optional drawer subgroup heading (e.g. `Fundamentos`, `Guías`). */
  readonly group?: string;
  readonly groupEn?: string;
  readonly title: string;
  readonly titleEn?: string;
  readonly shortTitle?: string;
  readonly shortTitleEn?: string;
  readonly icon: string;
  readonly summary: string;
  readonly summaryEn?: string;
  readonly keywords: readonly string[];
  readonly keywordsEn?: readonly string[];
  /** Hide right-hand "En esta página" TOC on hubs or wide matrices. */
  readonly hideToc?: boolean;
  readonly render: (ctx: DocsContext) => string;
  readonly mount?: (container: HTMLElement, ctx: DocsContext) => void | (() => void);
}

export interface ShowcaseLegendItem {
  readonly num: number;
  readonly label: string;
  readonly detail?: string;
}

export interface GuidelineItem {
  readonly kind: 'do' | 'dont' | 'caution';
  readonly title: string;
  readonly caption: string;
  readonly preview: string;
}

export interface AnatomyDiagram {
  readonly title?: string;
  readonly caption?: string;
  readonly markup: string;
  readonly parts: readonly ShowcaseLegendItem[];
}

export interface PropertyExample {
  readonly id?: string;
  readonly title: string;
  readonly description?: string;
  /** Real interactive Moni UI HTML rendered inside the stage. */
  readonly preview: string;
  /** Copyable prefix-aware code snippet. */
  readonly code: string;
  readonly controls?: string;
  /** Center items in flex-wrap row (default true) or render full-width block. */
  readonly centered?: boolean;
  /** Optional language label for code toggle (default `HTML`). */
  readonly lang?: string;
  /** Open the code block expanded by default instead of collapsed. */
  readonly openCode?: boolean;
  /** Backdrop: loose components lie on a `sheet`; apps, photos and windows on the plain tone. Taken from the preview by default. */
  readonly backdrop?: 'sheet' | 'tone';
  /** Optional numbered legend displayed below the showcase stage. */
  readonly legend?: readonly ShowcaseLegendItem[];
}

export interface CodeVariantTab {
  readonly label: string;
  readonly lang?: string;
  readonly code: string;
}

export interface ApiRow {
  readonly name: string;
  /** What it is, when the type alone does not say it: a method, an event… */
  readonly kind?: string;
  readonly type?: string;
  readonly defaultVal?: string;
  readonly description: string;
}

export interface SpecRow {
  readonly property: string;
  readonly tokenOrAttr: string;
  readonly value: string;
  readonly note?: string;
}

export interface A11yKeyboardRow {
  readonly keys: string;
  readonly action: string;
}

export interface A11yAriaRow {
  readonly part: string;
  readonly role: string;
  readonly attributes: string;
  readonly state?: string;
}

export interface ComponentDocDef {
  /** URL slug under `/componentes/<slug>`, e.g. `buttons`, `text-fields`, `dialogs`. */
  readonly slug: string;
  readonly title: string;
  readonly category: ComponentCategory;
  readonly icon: string;
  readonly summary: string;
  readonly keywords: readonly string[];
  /** Optional Web Component tag(s), e.g. `['mn-switch']`. */
  readonly elements?: readonly string[];
  /** Optional modular CSS bundle name, e.g. `button.min.css`. */
  readonly cssModule: string;
  /** Small live Moni UI preview rendered inside `/componentes` catalog cards (no static images). */
  readonly cardPreview: string;
  /** Hero interactive preview rendered in the top right of the component header. */
  readonly heroPreview: string;

  /** Tab 1 — Resumen (Overview): concise bullets + labeled property examples. */
  readonly overview: {
    readonly introLead?: string;
    readonly introFigure?: {
      readonly preview: string;
      readonly caption: string;
    };
    readonly highlights: readonly string[];
    readonly examples: readonly PropertyExample[];
    readonly guidelines?: readonly GuidelineItem[];
  };

  /** Tab 2 — Desarrollo (Develop): usage tabs, code examples, CSS/JS/WC API reference. */
  readonly develop: {
    readonly intro?: string;
    readonly usageTabs: readonly CodeVariantTab[];
    readonly examples?: readonly { title: string; description?: string; code: string; lang?: string }[];
    readonly attributes: readonly ApiRow[];
    readonly jsApi?: readonly ApiRow[];
    readonly events?: readonly ApiRow[];
    readonly notes?: readonly string[];
  };

  /** Tab 3 — Especificaciones (Specs): measurements, tokens, sizes/variants matrix. */
  readonly specs: {
    readonly anatomy?: AnatomyDiagram;
    readonly measurements: readonly SpecRow[];
    readonly tokens: readonly SpecRow[];
    readonly states?: readonly SpecRow[];
  };

  /** Tab 4 — Accesibilidad (Accessibility): keyboard, focus, ARIA, touch, contrast, motion, verification. */
  readonly accessibility: {
    readonly keyboard: readonly A11yKeyboardRow[];
    readonly focus: readonly string[];
    readonly aria: readonly A11yAriaRow[];
    readonly touchAndContrast: readonly string[];
    readonly reducedMotion: string;
    readonly verified: readonly string[];
    readonly considerations?: readonly string[];
  };

  /** Optional Known Issues / browser caveats documented transparently for implementers. */
  readonly knownIssues?: readonly string[];

  /** Optional specimen ID for direct link to `capture.html?comp=<id>&preview=1`. */
  readonly captureSpecimen?: string;

  /** Optional story ID for direct link to `workbench.html?comp=<id>`. */
  readonly workbenchStory?: string;

  /** Optional interactive mount hook invoked after rendering (receives active tab & container). */
  readonly mount?: (container: HTMLElement, tab: ComponentTabId, ctx: DocsContext) => void | (() => void);
}

export type SearchEntryKind = 'page' | 'component' | 'token' | 'tool' | 'api';

export interface SearchEntry {
  readonly route: string;
  readonly title: string;
  readonly section: string;
  readonly group: string;
  readonly summary: string;
  readonly icon: string;
  readonly searchText: string;
  readonly kind?: SearchEntryKind;
  readonly externalHref?: string;
  readonly tokenName?: string;
}

export interface PagerLink {
  readonly route: string;
  readonly label: string;
  readonly meta: string;
}

/** Structured English editorial overlay for a `ComponentDocDef`, applied by `localizeComponentDef()`. */
export interface ComponentDocEnOverlay {
  readonly title: string;
  readonly summary: string;
  readonly keywords?: readonly string[];
  readonly overview: {
    readonly introLead?: string;
    readonly introCaption?: string;
    readonly highlights: readonly string[];
    readonly examples: readonly {
      readonly title: string;
      readonly description?: string;
      readonly controls?: string;
      readonly legend?: readonly { readonly label?: string; readonly detail?: string }[];
    }[];
    readonly guidelines?: readonly { readonly title?: string; readonly caption?: string }[];
  };
  readonly develop: {
    readonly intro?: string;
    readonly usageTabLabels?: readonly string[];
    readonly examples?: readonly { readonly title: string; readonly description?: string }[];
    readonly attributes: readonly string[];
    readonly jsApi?: readonly string[];
    readonly events?: readonly string[];
    readonly notes?: readonly string[];
  };
  readonly specs: {
    readonly anatomy?: {
      readonly title?: string;
      readonly caption?: string;
      readonly parts?: readonly { readonly label?: string; readonly detail?: string }[];
    };
    readonly measurements: readonly { readonly property: string; readonly value?: string; readonly note?: string }[];
    readonly tokens: readonly { readonly property: string; readonly value?: string; readonly note?: string }[];
    readonly states?: readonly { readonly property: string; readonly value?: string; readonly note?: string }[];
  };
  readonly accessibility: {
    readonly keyboard: readonly { readonly keys?: string; readonly action: string }[];
    readonly focus: readonly string[];
    readonly aria: readonly { readonly part: string; readonly role?: string; readonly attributes?: string; readonly state?: string }[];
    readonly touchAndContrast: readonly string[];
    readonly reducedMotion: string;
    readonly verified: readonly string[];
    readonly considerations?: readonly string[];
  };
  readonly knownIssues?: readonly string[];
  /** Optional exact `[es, en]` replacements applied to preview/controls HTML strings in EN mode. */
  readonly htmlReplacements?: readonly (readonly [string, string])[];
}
