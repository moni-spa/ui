import { getWindowSizeClass, type WindowSizeClass } from '@moni-labs/ui';
import type {
  ColumnGridConfig,
  DevicePreset,
  GlobalThemeState,
  GridSettings,
  MatrixPreset,
} from './types.ts';

export interface M3ColumnGridSpec {
  readonly windowClass: WindowSizeClass;
  readonly label: string;
  readonly columns: number;
  readonly margin: number;
  readonly gutter: number;
  readonly badgeColor: string;
}

/**
 * Official Material Design 3 Responsive Layout Grid & Window Size Class specifications.
 */
export const M3_WINDOW_CLASS_SPECS: Record<WindowSizeClass, M3ColumnGridSpec> = {
  compact: {
    windowClass: 'compact',
    label: 'Compact',
    columns: 4,
    margin: 16,
    gutter: 16,
    badgeColor: '#ff6b8b',
  },
  medium: {
    windowClass: 'medium',
    label: 'Medium',
    columns: 8,
    margin: 24,
    gutter: 16,
    badgeColor: '#ffb74d',
  },
  expanded: {
    windowClass: 'expanded',
    label: 'Expanded',
    columns: 12,
    margin: 24,
    gutter: 24,
    badgeColor: '#4dd0e1',
  },
  large: {
    windowClass: 'large',
    label: 'Large',
    columns: 12,
    margin: 24,
    gutter: 24,
    badgeColor: '#81c784',
  },
  'extra-large': {
    windowClass: 'extra-large',
    label: 'Extra-Large',
    columns: 12,
    margin: 32,
    gutter: 24,
    badgeColor: '#b388ff',
  },
};

export function resolveColumnGrid(widthPx: number, config: ColumnGridConfig): {
  columns: number;
  margin: number;
  gutter: number;
  windowClass: WindowSizeClass;
} {
  const windowClass = getWindowSizeClass(widthPx);
  if (config.autoM3) {
    const spec = M3_WINDOW_CLASS_SPECS[windowClass];
    return {
      columns: spec.columns,
      margin: spec.margin,
      gutter: spec.gutter,
      windowClass,
    };
  }
  return {
    columns: Math.max(1, Math.min(24, Math.round(config.columns))),
    margin: Math.max(0, Math.min(160, Math.round(config.margin))),
    gutter: Math.max(0, Math.min(96, Math.round(config.gutter))),
    windowClass,
  };
}

/** Breakpoint snap lines for interactive artboard resizing */
export const M3_BREAKPOINT_SNAPS = [320, 360, 390, 480, 600, 768, 840, 1024, 1200, 1440, 1600] as const;

export const DEVICE_PRESETS: readonly DevicePreset[] = [
  { id: 'mini-phone', label: 'Small Phone (320)', width: 320, height: 640, category: 'phone', windowClass: 'compact' },
  { id: 'm3-compact', label: 'M3 Compact (360)', width: 360, height: 800, category: 'phone', windowClass: 'compact' },
  { id: 'iphone-15', label: 'iPhone 15 (390)', width: 390, height: 844, category: 'phone', windowClass: 'compact' },
  { id: 'iphone-landscape', label: 'Phone Landscape (844×390)', width: 844, height: 390, category: 'phone', windowClass: 'expanded' },
  { id: 'se-landscape', label: 'Compact Landscape (667×375)', width: 667, height: 375, category: 'phone', windowClass: 'medium' },
  { id: 'large-phone', label: 'Phone Plus (430)', width: 430, height: 932, category: 'phone', windowClass: 'compact' },
  { id: 'm3-medium', label: 'M3 Medium (600)', width: 600, height: 900, category: 'tablet', windowClass: 'medium' },
  { id: 'tablet-port', label: 'Tablet Portrait (768)', width: 768, height: 1024, category: 'tablet', windowClass: 'medium' },
  { id: 'm3-expanded', label: 'M3 Expanded (840)', width: 840, height: 960, category: 'tablet', windowClass: 'expanded' },
  { id: 'laptop', label: 'Laptop (1024)', width: 1024, height: 768, category: 'desktop', windowClass: 'expanded' },
  { id: 'm3-large', label: 'M3 Large (1280)', width: 1280, height: 800, category: 'desktop', windowClass: 'large' },
  { id: 'desktop-wide', label: 'Desktop Wide (1440)', width: 1440, height: 900, category: 'desktop', windowClass: 'large' },
  { id: 'm3-xl', label: 'M3 Extra-Large (1680)', width: 1680, height: 960, category: 'desktop', windowClass: 'extra-large' },
];

export const MATRIX_PRESETS: readonly MatrixPreset[] = [
  {
    id: 'm3-4up',
    label: 'M3 4-Class Matrix',
    description: 'Compact 360 · Medium 640 · Expanded 960 · Large 1280 lado a lado',
    artboards: [
      { label: 'Compact Phone', width: 360, height: 780, autoHeight: false, deviceChrome: true },
      { label: 'Medium Foldable', width: 640, height: 840, autoHeight: false, deviceChrome: false },
      { label: 'Expanded Tablet', width: 960, height: 760, autoHeight: false, deviceChrome: false },
      { label: 'Large Desktop', width: 1280, height: 800, autoHeight: false, deviceChrome: false },
    ],
  },
  {
    id: 'single-responsive',
    label: 'Single Artboard',
    description: 'Un viewport redimensionable enfocado (arrastra los bordes libremente)',
    artboards: [
      { label: 'Responsive Frame', width: 412, height: 820, autoHeight: false, deviceChrome: false },
    ],
  },
  {
    id: 'mobile-desktop',
    label: 'Mobile + Desktop',
    description: 'Comparación rápida Compact (375) + Large Desktop (1280)',
    artboards: [
      { label: 'Mobile Compact', width: 375, height: 812, autoHeight: false, deviceChrome: true },
      { label: 'Desktop Large', width: 1280, height: 800, autoHeight: false, deviceChrome: false },
    ],
  },
  {
    id: 'mobile-stress',
    label: 'Mobile Stress (3-Up)',
    description: 'Estrés móvil extremo: 320px · 360px · 430px',
    artboards: [
      { label: 'Narrow 320', width: 320, height: 640, autoHeight: false, deviceChrome: true },
      { label: 'Canonical 360', width: 360, height: 800, autoHeight: false, deviceChrome: true },
      { label: 'Plus 430', width: 430, height: 932, autoHeight: false, deviceChrome: true },
    ],
  },
  {
    id: 'light-vs-dark',
    label: 'Light vs Dark',
    description: 'Compara contraste y elevación Light y Dark simultáneamente',
    artboards: [
      { label: 'Light · 412px', width: 412, height: 800, autoHeight: false, deviceChrome: false, override: { scheme: 'light' } },
      { label: 'Dark · 412px', width: 412, height: 800, autoHeight: false, deviceChrome: false, override: { scheme: 'dark' } },
      { label: 'Light · 1024px', width: 1024, height: 760, autoHeight: false, deviceChrome: false, override: { scheme: 'light' } },
      { label: 'Dark · 1024px', width: 1024, height: 760, autoHeight: false, deviceChrome: false, override: { scheme: 'dark' } },
    ],
  },
  {
    id: 'ltr-vs-rtl',
    label: 'LTR vs RTL',
    description: 'Verifica propiedades lógicas CSS e íconos espejados',
    artboards: [
      { label: 'LTR · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { dir: 'ltr' } },
      { label: 'RTL · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { dir: 'rtl' } },
    ],
  },
  {
    id: 'contrast-tiers',
    label: 'Contrast Tiers (3-Up)',
    description: 'Compara contraste Standard · Medium · High simultáneamente',
    artboards: [
      { label: 'Standard · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { contrast: 'standard' } },
      { label: 'Medium · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { contrast: 'medium' } },
      { label: 'High · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { contrast: 'high' } },
    ],
  },
  {
    id: 'density-scale',
    label: 'Density Scale (0 to -3)',
    description: 'Verifica densidad 0, -1, -2 y -3 manteniendo áreas táctiles 48dp',
    artboards: [
      { label: 'Density 0', width: 390, height: 780, autoHeight: false, deviceChrome: false, override: { density: '0' } },
      { label: 'Density -1', width: 390, height: 780, autoHeight: false, deviceChrome: false, override: { density: '-1' } },
      { label: 'Density -2', width: 390, height: 780, autoHeight: false, deviceChrome: false, override: { density: '-2' } },
      { label: 'Density -3', width: 390, height: 780, autoHeight: false, deviceChrome: false, override: { density: '-3' } },
    ],
  },
  {
    id: 'wcag-200',
    label: 'WCAG 200% Text Zoom',
    description: 'Prueba WCAG 1.4.4 Resize Text: 100% vs 150% vs 200% + RTL',
    artboards: [
      { label: '100% · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { textScale: '1' } },
      { label: '150% · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { textScale: '1.5' } },
      { label: '200% · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { textScale: '2' } },
      { label: '200% RTL · 390px', width: 390, height: 800, autoHeight: false, deviceChrome: false, override: { textScale: '2', dir: 'rtl' } },
    ],
  },
  {
    id: 'landscape-low',
    label: 'Landscape Low-Height',
    description: 'Prueba altura reducida (<500px): iPhone 844×390 · SE 667×375',
    artboards: [
      { label: 'iPhone Landscape 844×390', width: 844, height: 390, autoHeight: false, deviceChrome: false },
      { label: 'Compact Landscape 667×375', width: 667, height: 375, autoHeight: false, deviceChrome: false },
    ],
  },
  {
    id: 'orientations',
    label: 'Portrait vs Landscape',
    description: 'Compara el mismo móvil en Vertical (390×844) y Horizontal (844×390)',
    artboards: [
      { label: 'Portrait · 390×844', width: 390, height: 844, autoHeight: false, deviceChrome: true },
      { label: 'Landscape · 844×390', width: 844, height: 390, autoHeight: false, deviceChrome: false },
    ],
  },
];

export const SAFE_AREA_INSETS = {
  none: { label: 'Sin Safe-Area', top: 0, bottom: 0, left: 0, right: 0 },
  'iphone-portrait': { label: 'iPhone Portrait (59/34)', top: 59, bottom: 34, left: 0, right: 0 },
  android: { label: 'Android Gesture (24/24)', top: 24, bottom: 24, left: 0, right: 0 },
  'landscape-notch': { label: 'Landscape Notch (48/21)', top: 0, bottom: 21, left: 48, right: 48 },
} as const;

export const SEED_SWATCHES = [
  { name: 'Violeta M3', hex: '#6750A4' },
  { name: 'Turquesa', hex: '#006874' },
  { name: 'Carmesí', hex: '#B3261E' },
  { name: 'Bosque', hex: '#2E6C00' },
  { name: 'Cobalto', hex: '#005AC1' },
  { name: 'Ámbar', hex: '#9A4522' },
  { name: 'Magenta', hex: '#984061' },
] as const;

export const GRID_COLOR_PRESETS = ['#ff2d55', '#00a3ff', '#8b5cf6', '#10b981', '#f59e0b'] as const;

export function createDefaultGridSettings(): GridSettings {
  return {
    visible: true,
    rulers: true,
    pixelGrid: true,
    keylines: false,
    snapToGrid: true,
    snapStep: 8,
    columns: {
      enabled: true,
      autoM3: true,
      columns: 12,
      margin: 24,
      gutter: 24,
      color: '#ff2d55',
      opacity: 0.14,
    },
    spacing: {
      enabled: true,
      step: 8,
      color: '#00a3ff',
      opacity: 0.16,
    },
    baseline: {
      enabled: false,
      step: 8,
      color: '#8b5cf6',
      opacity: 0.18,
    },
  };
}

export function createDefaultGlobalTheme(): GlobalThemeState {
  return {
    seed: '#6750A4',
    variant: 'expressive',
    scheme: 'light',
    contrast: 'standard',
    motion: 'expressive',
    motionSpeed: '1',
    dir: 'ltr',
    density: '0',
    textScale: '1',
    vision: 'none',
    overlay: 'none',
    safeArea: 'none',
    forcedColors: false,
    stateMatrix: false,
    prefixPreview: 'mn',
  };
}
