/**
 * Material Symbols, from the package `@iconify-json/material-symbols` or downloaded when
 * they are needed, for the icons of `@moni-labs/ui`.
 *
 * These icons are one filled shape in a box of 24 × 24, like the ones of Material Symbols and `mdi`. One drawn
 * with lines (Lucide, Tabler…) goes right in the page as an `<svg>`: every component takes it.
 */
import { registerIcons } from '@moni-labs/ui';

export interface IconifyIconData {
  body: string;
  width?: number;
  height?: number;
}

export interface IconifyCollection {
  prefix: string;
  icons: Record<string, IconifyIconData>;
  aliases?: Record<string, { parent: string; rotate?: number; hFlip?: boolean; vFlip?: boolean }>;
  width?: number;
  height?: number;
}

export interface MaterialSymbolsLoadOptions {
  /** Where they come from. By default, `https://api.iconify.design`. */
  endpoint?: string;
  /** Set of icons: `material-symbols` (by default), `material-symbols-light`, `mdi` or another one of filled 24 × 24 icons. */
  collection?: string;
  /** Another `fetch`, for a server, a proxy or tests. */
  fetch?: typeof globalThis.fetch;
  /** Name under which `localStorage` keeps them, or `false` to download them every time. */
  cacheKey?: string | false;
}

type Attributes = Record<string, string | undefined>;

const round = (value: number) => Math.round(value * 1000) / 1000;

/** Each shape of SVG written as a path. */
const SHAPES: Record<string, (a: Attributes) => string | undefined> = {
  path: ({ d }) => d?.trim(),
  circle: ({ cx, cy, r }) => ellipse(cx, cy, r, r),
  ellipse: ({ cx, cy, rx, ry }) => ellipse(cx, cy, rx ?? ry, ry ?? rx),
  rect: ({ x, y, width, height, rx, ry }) => {
    const [w, h] = [Number(width), Number(height)];
    const a = Math.min(Number(rx ?? ry ?? 0), w / 2);
    const b = Math.min(Number(ry ?? rx ?? 0), h / 2);
    const start = `M${round(Number(x ?? 0) + a)} ${Number(y ?? 0)}`;
    if (!a || !b) return `${start}h${w}v${h}h${-w}Z`;
    const corner = (dx: number, dy: number) => `a${a} ${b} 0 0 1 ${dx} ${dy}`;
    const [across, down] = [round(w - 2 * a), round(h - 2 * b)];
    return `${start}h${across}${corner(a, b)}v${down}${corner(-a, b)}h${-across}${corner(-a, -b)}v${-down}${corner(a, -b)}Z`;
  },
  polygon: ({ points }) => points && `M${points.trim()}Z`,
};
const ellipse = (cx = '0', cy = '0', rx = '0', ry = '0') => {
  const width = round(Number(rx) * 2);
  return `M${round(Number(cx) - Number(rx))} ${cy}a${rx} ${ry} 0 1 0 ${width} 0a${rx} ${ry} 0 1 0 ${-width} 0Z`;
};

/** What a single filled path cannot draw. */
const BEYOND_A_PATH = /\s(?:transform|mask|clip-path|filter|opacity|fill-opacity|fill-rule)=|\sstroke=(?!["']none)|<(?:line|polyline|text|use|image|animate|mask|clipPath|[a-z]+Gradient)\b/i;

/** The body of an SVG as the data of one filled path, or `null` when it needs more than that. */
export function extractSvgPath(body: string): string | null {
  if (BEYOND_A_PATH.test(body)) return null;
  const parts: string[] = [];
  /** The `fill` of each open group: what has none is not seen. */
  const fills: Array<string | undefined> = [];
  for (const [, closes, name, text, alone] of body.matchAll(/<(\/?)([a-z]+)\b((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi)) {
    if (closes) {
      if (name === 'g') fills.pop();
      continue;
    }
    const attributes: Attributes = Object.fromEntries([...text!.matchAll(/([\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map(([, key, a, b]) => [key, a ?? b]));
    const fill = attributes.fill ?? fills.at(-1);
    if (name === 'g' && !alone) fills.push(fill);
    const d = fill !== 'none' && SHAPES[name!]?.(attributes);
    if (d) parts.push(d);
  }
  return parts.length > 0 ? parts.join(' ') : null;
}

/** The path of an icon of a set, or `null` when it is not one filled shape of 24 × 24. */
function pathOf(collection: IconifyCollection, name: string): string | null | undefined {
  const alias = collection.aliases?.[name];
  if (alias) return alias.rotate || alias.hFlip || alias.vFlip ? null : pathOf(collection, alias.parent);
  const icon = collection.icons[name];
  if (!icon) return undefined;
  // A set that does not say its size is of 16 × 16
  const { width = collection.width ?? 16, height = collection.height ?? 16 } = icon;
  return width === 24 && height === 24 ? extractSvgPath(icon.body) : null;
}

/** Registers the icons that can be, warns about the rest, and returns the paths of the former. */
function register(collection: IconifyCollection, names: readonly string[]): Record<string, string> {
  const paths: Record<string, string> = {};
  const left: string[] = [];
  for (const name of names) {
    const d = pathOf(collection, name);
    if (d) paths[name] = d;
    else if (d === null) left.push(name);
  }
  registerIcons(paths);
  if (left.length > 0) {
    // Allowed console: an icon left out in silence is hard to find
    console.warn(
      `[moni-ui] ${left.length} icons of "${collection.prefix}" are not one filled shape of 24 × 24 and were not registered (${left.slice(0, 5).join(', ')}${left.length > 5 ? '…' : ''}). Put their <svg> right in the page.`,
    );
  }
  return paths;
}

/**
 * Registers icons of a set of Iconify, such as `@iconify-json/material-symbols/icons.json`, and returns the names
 * that are ready. With `include`, only those: the whole set takes several megabytes.
 */
export function registerIconifyCollection(collection: IconifyCollection, include?: readonly string[]): string[] {
  return Object.keys(register(collection, include ?? [...Object.keys(collection.icons), ...Object.keys(collection.aliases ?? {})]));
}

/** `localStorage` can be missing, full or forbidden: then the icons are only downloaded again. */
function stored(key: string, value?: string): string | null {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch {
    // nothing to do
  }
  return null;
}

/**
 * Downloads icons of Material Symbols and registers them, so that `<mn-icon name="…">` and `<Icon name="…">`
 * draw them. Returns the names that are ready.
 */
export async function loadMaterialSymbols(names: readonly string[], options: MaterialSymbolsLoadOptions = {}): Promise<string[]> {
  const collection = options.collection ?? 'material-symbols';
  const endpoint = (options.endpoint ?? 'https://api.iconify.design').replace(/\/+$/, '');
  const cache = options.cacheKey === false ? null : `${options.cacheKey ?? 'mn-icons'}:${collection}:`;

  const ready: Record<string, string> = {};
  const missing: string[] = [];
  for (const name of new Set(names.map((n) => n.trim()).filter(Boolean))) {
    const path = cache && stored(cache + name);
    if (path) ready[name] = path;
    else missing.push(name);
  }
  registerIcons(ready);
  if (missing.length === 0) return Object.keys(ready);

  const url = `${endpoint}/${encodeURIComponent(collection)}.json?icons=${encodeURIComponent(missing.join(','))}`;
  const response = await (options.fetch ?? globalThis.fetch)(url);
  if (!response.ok) throw new Error(`[moni-ui] The icons did not load from ${url} (HTTP ${response.status})`);
  const loaded = register((await response.json()) as IconifyCollection, missing);
  if (cache) for (const [name, path] of Object.entries(loaded)) stored(cache + name, path);
  return [...Object.keys(ready), ...Object.keys(loaded)];
}
