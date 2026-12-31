/**
 * @moni-labs/ui-theme — The whole palette out of one color, or of a photo, with the color engine of Material 3.
 *
 * - `applyTheme()` colors the page, or a part of it, and returns how to go back.
 * - `generateThemeCss()` writes it as CSS, to keep it in a file or to send it from a server.
 * - `generateThemeTokens()` gives the colors one by one.
 * - `extractSeedFromImage()` finds the color to start from in a photo.
 */

import {
  argbFromHex,
  Blend,
  DynamicScheme,
  Hct,
  hexFromArgb,
  QuantizerCelebi,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeFruitSalad,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeRainbow,
  SchemeTonalSpot,
  SchemeVibrant,
  Score,
} from '@material/material-color-utilities';
import { assertValidPrefix, type EnhanceOptions, getPrefix } from '@moni-labs/ui';

export type ThemeVariant =
  | 'expressive'
  | 'tonal-spot'
  | 'vibrant'
  | 'neutral'
  | 'monochrome'
  | 'fidelity'
  | 'content'
  | 'rainbow'
  | 'fruit-salad';

export type ThemeContrast = 'standard' | 'medium' | 'high';
export type ThemeScheme = 'auto' | 'light' | 'dark';

export interface ThemeOptions {
  /** The color it starts from, in hexadecimal. By default, `#6750A4`. */
  seed?: string;
  /** How the palette comes out of that color. By default, `expressive`. */
  variant?: ThemeVariant;
  /** How far texts are from their background: one of the three levels, or a number from 0 to 1. By default, `standard`. */
  contrast?: ThemeContrast | number;
  /**
   * Colors of your own, apart from those of the theme: `{ promo: '#ff0066' }` gives `promo`, `on-promo`,
   * `promo-container` and `on-promo-container`. `success`, `warning` and `info` come with a color, which can be another.
   */
  colors?: Record<string, string>;
  /** Prefix of the variables. By default, that of the page. */
  prefix?: string;
}

/** The colors by the name of their role: `on-primary`, `surface-container`… */
export interface ThemeTokens {
  readonly light: Record<string, string>;
  readonly dark: Record<string, string>;
}

const DEFAULT_SEED = '#6750A4';

const OWN_COLORS = { success: '#007B5A', warning: '#DD6D06', info: '#0061A4' };

export const THEME_VARIANTS: readonly ThemeVariant[] = [
  'expressive',
  'tonal-spot',
  'vibrant',
  'neutral',
  'monochrome',
  'fidelity',
  'content',
  'rainbow',
  'fruit-salad',
] as const;

const SCHEME_CTORS = {
  expressive: SchemeExpressive,
  'tonal-spot': SchemeTonalSpot,
  vibrant: SchemeVibrant,
  neutral: SchemeNeutral,
  monochrome: SchemeMonochrome,
  fidelity: SchemeFidelity,
  content: SchemeContent,
  rainbow: SchemeRainbow,
  'fruit-salad': SchemeFruitSalad,
} as const;

/**
 * The engine works out the same few hundred tones thousands of times, and they are what takes long. With a memory, a
 * theme is ready in a third of the time, soon enough to follow a finger over a color picker.
 */
const workOut = Hct.from;
const known = new Map<string, number>();
Hct.from = (hue: number, chroma: number, tone: number): Hct => {
  const key = `${hue},${chroma},${tone}`;
  let color = known.get(key);
  if (color === undefined) {
    if (known.size > 5000) known.clear();
    color = workOut.call(Hct, hue, chroma, tone).toInt();
    known.set(key, color);
  }
  return Hct.fromInt(color);
};

const LEVELS: Record<ThemeContrast, number> = { standard: 0, medium: 0.5, high: 1 };

const levelOf = (contrast: ThemeContrast | number): number =>
  typeof contrast === 'number' ? Math.min(1, Math.max(0, contrast)) : (LEVELS[contrast] ?? 0);

/** The engine only knows hexadecimal colors, and would make something up out of any other */
function parseColor(color: string): number {
  const hex = color.trim();
  if (!/^#?(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) {
    throw new Error(`"${color}" is not a hexadecimal color, such as "${DEFAULT_SEED}".`);
  }
  return argbFromHex(hex);
}

/** A color of its own, which leans a little towards that of the theme */
function ownRoles(name: string, color: string, primary: number, isDark: boolean, level: number): Record<string, string> {
  if (!/^[a-z][a-z\d-]*$/.test(name)) throw new Error(`"${name}" cannot be the name of a color: use lowercase letters, numbers and hyphens.`);
  const scheme = new SchemeTonalSpot(Hct.fromInt(Blend.harmonize(parseColor(color), primary)), isDark, level, '2025');
  return {
    [name]: hexFromArgb(scheme.primary),
    [`on-${name}`]: hexFromArgb(scheme.onPrimary),
    [`${name}-container`]: hexFromArgb(scheme.primaryContainer),
    [`on-${name}-container`]: hexFromArgb(scheme.onPrimaryContainer),
  };
}

function rolesOf(scheme: DynamicScheme): Record<string, string> {
  // Official snackbars and tooltips keep the baseline inverse tones (20/95 light, 90/20 dark) in M3 Expressive too.
  // The 2025 palettes move them to near-black with mid-grey text, which reads as disabled; same palettes, baseline tones.
  const inverse = new DynamicScheme({ ...scheme, specVersion: '2021' });

  return {
    primary: hexFromArgb(scheme.primary),
    'primary-dim': hexFromArgb(scheme.primaryDim),
    'on-primary': hexFromArgb(scheme.onPrimary),
    'primary-container': hexFromArgb(scheme.primaryContainer),
    'on-primary-container': hexFromArgb(scheme.onPrimaryContainer),
    'primary-fixed': hexFromArgb(scheme.primaryFixed),
    'primary-fixed-dim': hexFromArgb(scheme.primaryFixedDim),
    'on-primary-fixed': hexFromArgb(scheme.onPrimaryFixed),
    'on-primary-fixed-variant': hexFromArgb(scheme.onPrimaryFixedVariant),

    secondary: hexFromArgb(scheme.secondary),
    'secondary-dim': hexFromArgb(scheme.secondaryDim),
    'on-secondary': hexFromArgb(scheme.onSecondary),
    'secondary-container': hexFromArgb(scheme.secondaryContainer),
    'on-secondary-container': hexFromArgb(scheme.onSecondaryContainer),
    'secondary-fixed': hexFromArgb(scheme.secondaryFixed),
    'secondary-fixed-dim': hexFromArgb(scheme.secondaryFixedDim),
    'on-secondary-fixed': hexFromArgb(scheme.onSecondaryFixed),
    'on-secondary-fixed-variant': hexFromArgb(scheme.onSecondaryFixedVariant),

    tertiary: hexFromArgb(scheme.tertiary),
    'tertiary-dim': hexFromArgb(scheme.tertiaryDim),
    'on-tertiary': hexFromArgb(scheme.onTertiary),
    'tertiary-container': hexFromArgb(scheme.tertiaryContainer),
    'on-tertiary-container': hexFromArgb(scheme.onTertiaryContainer),
    'tertiary-fixed': hexFromArgb(scheme.tertiaryFixed),
    'tertiary-fixed-dim': hexFromArgb(scheme.tertiaryFixedDim),
    'on-tertiary-fixed': hexFromArgb(scheme.onTertiaryFixed),
    'on-tertiary-fixed-variant': hexFromArgb(scheme.onTertiaryFixedVariant),

    error: hexFromArgb(scheme.error),
    'error-dim': hexFromArgb(scheme.errorDim),
    'on-error': hexFromArgb(scheme.onError),
    'error-container': hexFromArgb(scheme.errorContainer),
    'on-error-container': hexFromArgb(scheme.onErrorContainer),

    surface: hexFromArgb(scheme.surface),
    'surface-dim': hexFromArgb(scheme.surfaceDim),
    'surface-bright': hexFromArgb(scheme.surfaceBright),
    'surface-container-lowest': hexFromArgb(scheme.surfaceContainerLowest),
    'surface-container-low': hexFromArgb(scheme.surfaceContainerLow),
    'surface-container': hexFromArgb(scheme.surfaceContainer),
    'surface-container-high': hexFromArgb(scheme.surfaceContainerHigh),
    'surface-container-highest': hexFromArgb(scheme.surfaceContainerHighest),
    'on-surface': hexFromArgb(scheme.onSurface),
    'on-surface-variant': hexFromArgb(scheme.onSurfaceVariant),
    outline: hexFromArgb(scheme.outline),
    'outline-variant': hexFromArgb(scheme.outlineVariant),

    'inverse-surface': hexFromArgb(inverse.inverseSurface),
    'inverse-on-surface': hexFromArgb(inverse.inverseOnSurface),
    'inverse-primary': hexFromArgb(inverse.inversePrimary),
    scrim: hexFromArgb(scheme.scrim),
    shadow: hexFromArgb(scheme.shadow),
  };
}

/** The colors of the theme, in light and in dark: the 49 official roles and four for each one of `colors`. */
export function generateThemeTokens(options: ThemeOptions = {}): ThemeTokens {
  const seed = Hct.fromInt(parseColor(options.seed ?? DEFAULT_SEED));
  const variant = options.variant ?? 'expressive';
  const Scheme = SCHEME_CTORS[variant];
  if (!Scheme) throw new Error(`"${variant}" is not a variant. Choose one of: ${THEME_VARIANTS.join(', ')}.`);
  const level = levelOf(options.contrast ?? 'standard');
  const roles = (isDark: boolean): Record<string, string> => {
    const scheme = new Scheme(seed, isDark, level, '2025');
    const own = Object.entries({ ...OWN_COLORS, ...options.colors });
    return Object.assign(rolesOf(scheme), ...own.map(([name, color]) => ownRoles(name, color, scheme.primary, isDark, level)));
  };
  return { light: roles(false), dark: roles(true) };
}

/** Both modes in one declaration, so that changing from one to the other needs no script */
function declarations({ light, dark }: ThemeTokens, prefix: string): string {
  return Object.entries(light)
    .map(([role, color]) => `--${prefix}-color-${role}: ${color === dark[role] ? color : `light-dark(${color}, ${dark[role]})`};`)
    .join('\n');
}

const block = (selector: string, body: string): string => `${selector} {\n${body.replace(/^/gm, '  ')}\n}`;

export interface ThemeCssOptions extends ThemeOptions {
  /** What it colors: `:root`, or your own, such as `.brand`. By default, `:root`. */
  selector?: string;
}

/**
 * The theme as CSS. It brings the three levels of contrast, for `data-mn-contrast` and for those who ask their system
 * for more contrast.
 */
export function generateThemeCss(options: ThemeCssOptions = {}): string {
  const prefix = assertValidPrefix(options.prefix ?? getPrefix());
  const contrast = options.contrast ?? 'standard';
  const attribute = `data-${prefix}-contrast`;
  const at = (level: ThemeContrast): string => `[${attribute}='${level}']`;
  // By the commas between selectors, and not those of `:is(a, b)`
  const parts = (options.selector ?? ':root').split(/,(?![^([]*[)\]])/).map((part) => part.trim());
  const root = (part: string): boolean => part === ':root' || part === ':host';
  const that = (part: string, test: string): string => (part === ':host' ? `:host(${test})` : `${part}${test}`);
  const forEach = (selectors: (part: string) => string[]): string => parts.flatMap(selectors).join(', ');
  // The level can be on what has the theme, on something inside it, or on something around it
  const levelled = (level: ThemeContrast): string =>
    forEach((part) => [
      that(part, at(level)),
      ...(root(part) ? [at(level)] : [`${part} ${at(level)}`, `${at(level)} ${part}:not([${attribute}])`]),
    ]);
  const [normal, medium] = [at('standard'), at('medium')];
  const asked = forEach((part) => [that(part, `:not(${root(part) ? `${normal}, ${medium}` : `${normal}, ${medium}, ${normal} *, ${medium} *`})`)]);

  const colors = (level: ThemeContrast | number): string => declarations(generateThemeTokens({ ...options, contrast: level }), prefix);
  const high = colors('high');
  // A number takes the place of the standard level
  const usual = contrast === 'standard' || typeof contrast === 'number';
  const css = [
    block(usual ? `${parts.join(', ')}, ${levelled('standard')}` : parts.join(', '), colors(contrast)),
    ...(usual ? [] : [block(levelled('standard'), colors('standard'))]),
    block(levelled('medium'), colors('medium')),
    block(levelled('high'), high),
    block('@media (prefers-contrast: more)', block(asked, high)),
  ];
  const layers = ['reset', 'tokens', 'base', 'surfaces', 'components', 'variants', 'utilities'].map((layer) => `${prefix}.${layer}`);
  return `@layer ${layers.join(', ')};\n\n${block(`@layer ${prefix}.tokens`, css.join('\n\n'))}\n`;
}

interface Applied {
  css: string;
  /** Attributes of the page that came with the theme: what they were before the first one, and what they are now */
  before: Map<string, string | null>;
  now: Map<string, string | null>;
}

interface ThemeSheet {
  sheet?: CSSStyleSheet;
  style?: HTMLStyleElement;
  themes: Map<string, Applied>;
}

const sheets = new WeakMap<Node, ThemeSheet>();

/** Everything that is applied to a page goes in one stylesheet, with the theme of the page before those of its parts */
function write(root: Document | ShadowRoot, own: ThemeSheet, prefix: string): void {
  const whole = (key: string): number => Number(/ :(?:root|host)$/.test(key));
  const css = [...own.themes]
    .sort(([a], [b]) => whole(b) - whole(a))
    .map(([, theme]) => theme.css)
    .join('\n');

  if (typeof CSSStyleSheet !== 'undefined' && 'adoptedStyleSheets' in root) {
    if (!own.sheet) {
      own.sheet = new CSSStyleSheet();
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, own.sheet];
    }
    own.sheet.replaceSync(css);
    return;
  }
  if (!own.style) {
    own.style = document.createElement('style');
    own.style.setAttribute(`data-${prefix}-theme-runtime`, '');
    ('head' in root ? root.head : root).append(own.style);
  }
  own.style.textContent = css;
}

let scopes = 0;

export interface ApplyThemeOptions extends ThemeOptions {
  /** What it colors: the page, an element with everything inside, or a shadow root. By default, the page. */
  target?: Document | ShadowRoot | HTMLElement;
  /** Light, dark, or what the system says. Without it, the mode stays as it was. */
  scheme?: ThemeScheme;
}

/**
 * Colors the page, or a part of it, with the palette of a color. It can be called as many times as needed: the last
 * theme takes the place of the one before. Returns how to go back to the look of the stylesheet.
 */
export function applyTheme(options: ApplyThemeOptions = {}): () => void {
  if (typeof document === 'undefined') return () => {};
  const prefix = assertValidPrefix(options.prefix ?? getPrefix());
  const target = options.target ?? document;
  const scoped = 'tagName' in target;
  const host = scoped ? target : 'host' in target ? (target.host as HTMLElement) : target.documentElement;
  // An element that is not in the page yet will be in that of its document
  const home = scoped ? target.getRootNode() : target;
  const root = (home.nodeType === 9 || (home.nodeType === 11 && 'host' in home) ? home : host.ownerDocument) as Document | ShadowRoot;

  const scope = `data-${prefix}-theme-scope`;
  if (scoped && !host.hasAttribute(scope)) host.setAttribute(scope, `s${++scopes}`);
  const selector = scoped ? `[${scope}='${host.getAttribute(scope)}']` : 'host' in target ? ':host' : ':root';
  const key = `${prefix} ${selector}`;

  const own = sheets.get(root) ?? { themes: new Map<string, Applied>() };
  sheets.set(root, own);
  const last = own.themes.get(key);
  const { scheme, contrast } = options;
  // An attribute says the level. With a number it is in the colors themselves, and also in a shadow root, because the
  // styles of the page win over those of `:host`
  const inColors = selector === ':host' || typeof contrast === 'number';
  const theme: Applied = {
    css: generateThemeCss({ ...options, contrast: (inColors && contrast) || 'standard', prefix, selector }),
    before: last?.before ?? new Map(),
    now: last?.now ?? new Map(),
  };
  const put = (name: string, value: string | null): void => (value === null ? host.removeAttribute(name) : host.setAttribute(name, value));
  const mark = (name: string, value: string | null): void => {
    if (!theme.before.has(name)) theme.before.set(name, host.getAttribute(name));
    theme.now.set(name, value);
    put(name, value);
  };
  if (scheme) mark(`data-${prefix}-scheme`, scheme === 'auto' ? null : scheme);
  if (contrast !== undefined && selector !== ':host') mark(`data-${prefix}-contrast`, typeof contrast === 'number' ? 'standard' : contrast);

  own.themes.set(key, theme);
  write(root, own, prefix);

  return () => {
    if (own.themes.get(key) !== theme) return;
    own.themes.delete(key);
    write(root, own, prefix);
    if (scoped) host.removeAttribute(scope);
    // What the page has changed since then stays
    for (const [name, value] of theme.before) if (host.getAttribute(name) === theme.now.get(name)) put(name, value);
  };
}

/** The color to start a theme from, out of the pixels of a picture (`ImageData.data`). For a server, or a worker. */
export function extractSeedFromRgba(pixels: Uint8ClampedArray): string {
  const colors: number[] = [];
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] === 255) colors.push(((255 << 24) | (pixels[i]! << 16) | (pixels[i + 1]! << 8) | pixels[i + 2]!) >>> 0);
  }
  const [best] = Score.score(QuantizerCelebi.quantize(colors, 128), { fallbackColorARGB: parseColor(DEFAULT_SEED) });
  return hexFromArgb(best!);
}

/**
 * The color to start a theme from, out of a photo. A photo of another site needs `crossorigin` and the permission of
 * that site: without them, browsers do not let its pixels be read.
 */
export async function extractSeedFromImage(source: HTMLImageElement | ImageBitmap | Blob): Promise<string> {
  const image = source instanceof Blob ? await createImageBitmap(source) : source;
  if ('decode' in image) await image.decode();
  const [width, height] = 'naturalWidth' in image ? [image.naturalWidth, image.naturalHeight] : [image.width, image.height];
  const small = Math.min(1, 128 / Math.max(width, height, 1));
  const canvas = new OffscreenCanvas(Math.max(1, Math.round(width * small)), Math.max(1, Math.round(height * small)));
  const context = canvas.getContext('2d')!;
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  if (source instanceof Blob) (image as ImageBitmap).close();
  return extractSeedFromRgba(context.getImageData(0, 0, canvas.width, canvas.height).data);
}

/** `<mn-theme>`: everything inside takes the palette of a color. It has no box of its own. */
export interface MoniThemeElement extends HTMLElement {
  /** The color it starts from, in hexadecimal. By default, `#6750A4`. */
  seed: string | null;
  /** How the palette comes out of that color. By default, `expressive`. */
  variant: ThemeVariant | null;
  /** One of the three levels, or a number from 0 to 1. Without it, that of the page. */
  contrast: ThemeContrast | string | null;
  /** Light, dark, or what the system says. Without it, the mode of the page. */
  scheme: ThemeScheme | null;
  /** It colors the whole page, and not only what is inside. */
  global: boolean;
}

declare global {
  interface HTMLElementTagNameMap {
    'mn-theme': MoniThemeElement;
  }
}

/** Registers `<mn-theme>` and returns its tag. */
export function defineThemeElement(options: EnhanceOptions = {}): string {
  const prefix = assertValidPrefix(options.prefix ?? getPrefix());
  const tag = `${prefix}-theme`;
  if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined' || customElements.get(tag)) return tag;

  const texts = ['seed', 'variant', 'contrast', 'scheme'] as const;
  class ThemeElement extends HTMLElement {
    static observedAttributes = [...texts, 'global'];
    #undo?: () => void;

    get global(): boolean {
      return this.hasAttribute('global');
    }
    set global(on: boolean) {
      this.toggleAttribute('global', on);
    }

    connectedCallback(): void {
      this.style.display = 'contents';
      this.#apply();
    }

    disconnectedCallback(): void {
      this.#undo?.();
      this.#undo = undefined;
    }

    attributeChangedCallback(): void {
      if (this.isConnected) this.#apply();
    }

    #apply(): void {
      const [seed, variant, contrast, scheme] = texts.map((name) => this.getAttribute(name) || undefined);
      const level = Number(contrast);
      this.#undo?.();
      this.#undo = applyTheme({
        seed,
        variant: variant as ThemeVariant | undefined,
        contrast: contrast === undefined || Number.isNaN(level) ? (contrast as ThemeContrast | undefined) : level,
        scheme: scheme as ThemeScheme | undefined,
        prefix,
        target: this.global ? document : this,
      });
    }
  }
  for (const name of texts) {
    Object.defineProperty(ThemeElement.prototype, name, {
      configurable: true,
      enumerable: true,
      get(this: HTMLElement) {
        return this.getAttribute(name);
      },
      set(this: HTMLElement, value: string | null | undefined) {
        if (value === null || value === undefined) this.removeAttribute(name);
        else this.setAttribute(name, String(value));
      },
    });
  }

  customElements.define(tag, ThemeElement);
  return tag;
}
