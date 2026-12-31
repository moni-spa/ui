/**
 * Configurable prefix system for Material Design 3 Expressive (`mn` by default).
 *
 * Allows design-system teams to rename CSS classes, CSS custom properties,
 * cascade layer names, data attributes, keyframes, and custom element tags
 * consistently at both build time (`bun run build -- --prefix=acme`) and
 * runtime (`configureMoni({ prefix: 'acme' })`).
 */

declare const __MONI_DEFAULT_PREFIX__: string | undefined;

export const DEFAULT_PREFIX =
  typeof __MONI_DEFAULT_PREFIX__ === 'string' && __MONI_DEFAULT_PREFIX__.length > 0
    ? __MONI_DEFAULT_PREFIX__
    : 'mn';

const PREFIX_PATTERN = /^[a-z](?:[a-z0-9-]{0,22}[a-z0-9])?$/;

export interface ComponentDefaults {
  button?: { variant?: 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text'; size?: 'xs' | 's' | 'm' | 'l' | 'xl'; shape?: 'round' | 'square' };
  card?: { variant?: 'elevated' | 'filled' | 'outlined' };
  field?: { variant?: 'outlined' | 'filled' };
  toolbar?: { variant?: 'standard' | 'vibrant' };
}

export interface MoniLabels {
  loading: string;
  /** Said of any value that is missing. While the page gives none, each browser says it in its own words. */
  required: string;
  cancel: string;
  confirm: string;
  close: string;
  clear: string;
  remove: string;
  previous: string;
  next: string;
  noResults: string;
  optionsAvailable: (count: number) => string;
  /** How many there are in a search view. */
  resultsFound: (count: number) => string;
  prevMonth: string;
  nextMonth: string;
  prevYear: string;
  nextYear: string;
  /** What the button of a date field does. */
  chooseDate: string;
  /** Said of a day that is written but cannot be chosen. */
  dateUnavailable: string;
  /** What the buttons of a number field do. */
  increase: string;
  decrease: string;
  hourAndMinute: string;
  amPm: string;
  am: string;
  pm: string;
  hour: (value: string) => string;
  minute: (value: string) => string;
  toggleDialInputMode: string;
  min: string;
  max: string;
  value: string;
  carousel: string;
  /** What each thing in a carousel is. */
  slide: string;
  /** Place of something among the others, or moment of a song. */
  position: (at: number | string, count: number | string) => string;
  actionsRevealed: string;
  itemDismissed: string;
  changeSheetHeight: string;
  sheetPosition: (pct: number) => string;
  resizeSideSheet: string;
  sideSheetClosed: string;
  resizePanes: string;
  resizeTextarea: string;
  playbackPosition: string;
  /** Said of a step that is done, and of one with something wrong. */
  completed: string;
  hasError: string;
  addFile: string;
  noFileSelected: string;
  dataTable: string;
  filterRows: string;
  rowsFound: (count: number) => string;
  selectAllRows: string;
  /** `name` is the text of its first cell. */
  selectRow: (name: string) => string;
  columns: string;
  prevPage: string;
  nextPage: string;
  page: (number: number) => string;
  /** Which part of a long list is in view: `11–20 of 240`. */
  pageRange: (from: number, to: number, count: number) => string;
  perPage: string;
  /** What the way to a page is called. */
  breadcrumb: string;
  commandPalette: string;
  typeCommand: string;
  verificationCode: string;
}

/** On its own so that the combobox does not bring every text with it. */
export const optionsAvailable = (n: number): string => (n === 1 ? '1 option available' : `${n} options available`);

export const DEFAULT_LABELS: MoniLabels = {
  loading: 'Loading',
  required: 'Required',
  cancel: 'Cancel',
  confirm: 'Confirm',
  close: 'Close',
  clear: 'Clear',
  remove: 'Remove',
  previous: 'Previous',
  next: 'Next',
  noResults: 'No results',
  optionsAvailable,
  resultsFound: (n) => (n === 1 ? '1 result' : `${n} results`),
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  prevYear: 'Previous year',
  nextYear: 'Next year',
  chooseDate: 'Choose date',
  dateUnavailable: 'That date is not available',
  increase: 'Increase',
  decrease: 'Decrease',
  hourAndMinute: 'Hour and minute',
  amPm: 'AM or PM',
  am: 'AM',
  pm: 'PM',
  hour: (v) => `Hour ${v}`,
  minute: (v) => `Minute ${v}`,
  toggleDialInputMode: 'Switch input mode',
  min: 'Minimum',
  max: 'Maximum',
  value: 'Value',
  carousel: 'Carousel',
  slide: 'Slide',
  position: (at, count) => `${at} of ${count}`,
  actionsRevealed: 'Actions revealed',
  itemDismissed: 'Item dismissed',
  changeSheetHeight: 'Change sheet height',
  sheetPosition: (pct) => `Sheet at ${pct}%`,
  resizeSideSheet: 'Resize or close side sheet',
  sideSheetClosed: 'Side sheet closed',
  resizePanes: 'Resize panes',
  resizeTextarea: 'Resize text area',
  playbackPosition: 'Playback position',
  completed: 'Completed',
  hasError: 'Has an error',
  addFile: 'Add file',
  noFileSelected: 'No file chosen',
  dataTable: 'Data table',
  filterRows: 'Filter rows',
  rowsFound: (n) => (n === 1 ? '1 row' : `${n} rows`),
  selectAllRows: 'Select all rows',
  selectRow: (name) => `Select ${name}`,
  columns: 'Columns',
  prevPage: 'Previous page',
  nextPage: 'Next page',
  page: (number) => `Page ${number}`,
  pageRange: (from, to, count) => `${from}–${to} of ${count}`,
  perPage: 'Per page',
  breadcrumb: 'Breadcrumb',
  commandPalette: 'Command palette',
  typeCommand: 'Type a command',
  verificationCode: 'Verification code',
};

/** What every function that works on an element takes. */
export interface EnhanceOptions {
  /** Prefix of the classes and attributes, when it is not the one of `configureMoni()`. */
  prefix?: string;
}

export interface MoniConfig {
  /** Prefix used for classes, CSS variables, data attributes, and element tags. Default: `"mn"`. */
  prefix: string;
  /** The ripple starts where the button is pressed. Without it, from its center. Default: `true`. */
  ripple: boolean;
  /** What the components of React and Vue take when they do not say otherwise. */
  defaults: ComponentDefaults;
  /** The texts that the library says on its own, in English by default. Any of them can be changed. */
  labels: MoniLabels;
}

const coreState: Omit<MoniConfig, 'labels'> = {
  prefix: DEFAULT_PREFIX,
  ripple: true,
  defaults: {},
};

let labelOverrides: Partial<MoniLabels> = {};
let idCounter = 0;

/** Deterministic SSR-safe ID generator (avoids Math.random() hydration mismatches). */
export function nextId(scope: string, prefix = coreState.prefix): string {
  idCounter += 1;
  return `${prefix}-${scope}-${idCounter}`;
}

/** Resets deterministic ID counter (primarily for SSR per-request isolation or tests). */
export function resetIdCounter(): void {
  idCounter = 0;
}

/** Validates a prefix (lowercase ASCII letters, digits, hyphens; must start with a letter). */
export function assertValidPrefix(prefix: string): string {
  const normalized = prefix.trim().toLowerCase();
  if (!PREFIX_PATTERN.test(normalized)) {
    throw new Error(
      `Invalid M3E prefix "${prefix}". Must match ${PREFIX_PATTERN.source} (e.g. "mn", "md", "acme").`,
    );
  }
  return normalized;
}

/** Changes how the whole library works: its prefix, its texts, what its components take by default. */
export function configureMoni(
  partial: Partial<Omit<MoniConfig, 'labels'>> & { labels?: Partial<MoniLabels> },
): Readonly<MoniConfig> {
  if (partial.prefix !== undefined) {
    coreState.prefix = assertValidPrefix(partial.prefix);
  }
  if (partial.ripple !== undefined) {
    coreState.ripple = partial.ripple;
  }
  if (partial.defaults !== undefined) {
    coreState.defaults = { ...coreState.defaults, ...partial.defaults };
  }
  if (partial.labels !== undefined) {
    labelOverrides = { ...labelOverrides, ...partial.labels };
  }
  return getMoniConfig();
}

/** Reads a single i18n label override with a tree-shakeable fallback (keeps standalone bundles minimal). */
export function getLabel<K extends keyof MoniLabels>(key: K, fallback: MoniLabels[K]): MoniLabels[K] {
  return (labelOverrides[key] ?? fallback) as MoniLabels[K];
}

/** Returns the active i18n label dictionary. */
export function getLabels(): Readonly<MoniLabels> {
  return { ...DEFAULT_LABELS, ...labelOverrides };
}

/** Reads global defaults for a specific component key. */
export function getComponentDefaults<K extends keyof ComponentDefaults>(
  component: K,
): Readonly<NonNullable<ComponentDefaults[K]>> {
  return (coreState.defaults[component] ?? {}) as Readonly<NonNullable<ComponentDefaults[K]>>;
}

/** Returns the active runtime configuration. */
export function getMoniConfig(): Readonly<MoniConfig> {
  return { ...coreState, labels: getLabels() };
}

/** Whether the ripple starts where the button is pressed, or from its center. */
export function isRippleOn(): boolean {
  return coreState.ripple;
}

/** Returns the currently configured prefix (default `"mn"`). */
export function getPrefix(): string {
  return coreState.prefix;
}

/** Builds a prefixed CSS class name (e.g. `cls('button')` -> `"mn-button"`). */
export function cls(name: string, prefix = coreState.prefix): string {
  return `${prefix}-${name}`;
}

/** Builds a prefixed CSS class selector (e.g. `sel('button')` -> `".mn-button"`). */
export function sel(name: string, prefix = coreState.prefix): string {
  return `.${prefix}-${name}`;
}

/** Builds a prefixed CSS custom property name (e.g. `cssVar('color-primary')` -> `"--mn-color-primary"`). */
export function cssVar(name: string, prefix = coreState.prefix): string {
  return `--${prefix}-${name}`;
}

/** Builds a prefixed data attribute name (e.g. `dataAttr('variant')` -> `"data-mn-variant"`). */
export function dataAttr(name: string, prefix = coreState.prefix): string {
  return `data-${prefix}-${name}`;
}

/** Builds a prefixed custom element tag name (e.g. `tagName('button')` -> `"mn-button"`). */
export function tagName(name: string, prefix = coreState.prefix): string {
  return `${prefix}-${name}`;
}

/**
 * Deterministically rewrites all canonical Moni UI identifiers inside a CSS string
 * to a custom target prefix:
 * - CSS custom properties: `--mn-*` -> `--<prefix>-*`
 * - Class selectors: `.mn-*` -> `.<prefix>-*`
 * - Attribute selectors: `[data-mn-*` -> `[data-<prefix>-*`
 * - Cascade layers: `@layer mn.*` -> `@layer <prefix>.*`
 * - Keyframes & animation names: `mn-*` -> `<prefix>-*`
 * - Anchor / view-transition names: `--mn-*` -> `--<prefix>-*`
 * - Custom element tag selectors: `mn-*` -> `<prefix>-*`
 *
 * Preserves string literals (like font names or URLs) untouched where safe.
 */
export function transformCssPrefix(css: string, targetPrefix: string, sourcePrefix = DEFAULT_PREFIX): string {
  const from = assertValidPrefix(sourcePrefix);
  const to = assertValidPrefix(targetPrefix);
  if (from === to) return css;

  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Single-pass tokenizer: skip comments, quoted strings and url(...), rewrite identifiers once
  // so prefixes containing `sourcePrefix` (e.g. `mn-ui`) are never double-rewritten.
  const tokenRe = new RegExp(
    [
      '\\/\\*[\\s\\S]*?\\*\\/',
      '"(?:\\\\.|[^"\\\\])*"',
      "'(?:\\\\.|[^'\\\\])*'",
      'url\\(\\s*(?:(?:"(?:\\\\.|[^"\\\\])*")|(?:\'(?:\\\\.|[^\'\\\\])*\')|[^)]*)\\)',
      `@layer\\s+[^{;]+`,
      `--${esc}-`,
      `data-${esc}-`,
      `(?<=[^a-zA-Z0-9_-]|^)\\.${esc}-`,
      `(?<=[^a-zA-Z0-9_/-]|^)${esc}-(?=[a-z])`,
    ].join('|'),
    'g',
  );
  const layerDotRe = new RegExp(`\\b${esc}\\.`, 'g');

  return css.replace(tokenRe, (m) => {
    if (m.startsWith('/*') || m.startsWith('"') || m.startsWith("'") || m.startsWith('url(')) {
      return m;
    }
    if (m.startsWith('@layer')) {
      return m.replace(layerDotRe, `${to}.`);
    }
    if (m.startsWith('--')) return `--${to}-`;
    if (m.startsWith('data-')) return `data-${to}-`;
    if (m.startsWith('.')) return `.${to}-`;
    return `${to}-`;
  });
}

/**
 * Rewrites the prefix in HTML, and in the code that goes with it: classes, tags, `data-` attributes, variables and
 * selectors.
 */
export function transformHtmlPrefix(html: string, targetPrefix: string, sourcePrefix = DEFAULT_PREFIX): string {
  const from = assertValidPrefix(sourcePrefix);
  const to = assertValidPrefix(targetPrefix);
  if (from === to) return html;
  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return html
    .replace(new RegExp(`--${esc}-`, 'g'), `--${to}-`)
    .replace(new RegExp(`data-${esc}-`, 'g'), `data-${to}-`)
    // A name in a class, a tag, an id or a selector of the code; not `./moni-ui-client`, which is a file
    .replace(new RegExp(`(?<=["'\`\\s<#.]|</|(?<!url)\\()${esc}-(?=[a-z'"\`])`, 'g'), `${to}-`);
}
