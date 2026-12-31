/** Figures that the pages quote, taken from the library itself so that they never go stale. */
import { listRegisteredIcons } from '../../../packages/core/src/icons/index.ts';
import { ELEMENT_KEYS } from '../../../packages/elements/src/index.ts';
import { version } from '../../../packages/core/package.json';
import type { Sizes } from '../../../scripts/sizes.ts';
import sizes from './sizes.json';

export const VERSION: string = version;
/** What a CDN is asked for: `1` is the last `1.x.y`. */
export const MAJOR = version.split('.')[0]!;

/** Where a CDN has a file of a package. */
export const cdn = (name: 'ui' | 'ui-elements', file: string): string => `https://cdn.jsdelivr.net/npm/@moni-labs/${name}@${MAJOR}/${file}`;

export const ELEMENT_COUNT = ELEMENT_KEYS.length;
export const ICON_COUNT = listRegisteredIcons().length;

/** Weights measured by the build. */
export const SIZES: Sizes = sizes;

/** `4,6` in Spanish and `4.6` in English. */
export const decimal = (value: number, en: boolean): string => value.toFixed(value < 10 ? 1 : 0).replace('.', en ? '.' : ',');

/** What a part weighs once compressed, as it reads in a sentence: `4,6 KB`. */
export function kb(id: string, en: boolean): string {
  const row = [...SIZES.css, ...SIZES.js, ...SIZES.start].find((entry) => entry.id === id);
  if (!row) throw new Error(`No size for "${id}" in scripts/sizes.ts`);
  return `${decimal(row.brotli, en)} KB`;
}
