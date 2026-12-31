/**
 * @moni-labs/ui-icons — Material SVG icon packs and a loader of Material Symbols for `@moni-labs/ui`. A bundler leaves out
 * the packs that are not imported, not the single icons of one that is.
 */
import { registerIcons } from '@moni-labs/ui';
import { ALL_ICON_PACKS } from './packs.ts';

export {
  ACTION_ICONS,
  ALL_ICON_PACKS,
  COMMUNICATION_ICONS,
  FILE_ICONS,
  MEDIA_ICONS,
  NAVIGATION_ICONS,
  SOCIAL_COMMERCE_ICONS,
  STATUS_ICONS,
  type BuiltinPackIconName,
} from './packs.ts';
export {
  loadMaterialSymbols,
  registerIconifyCollection,
  type IconifyCollection,
  type IconifyIconData,
  type MaterialSymbolsLoadOptions,
} from './loader.ts';

/** Registers one or more icon packs (e.g. `registerIconPack(NAVIGATION_ICONS, ACTION_ICONS)`). */
export function registerIconPack(...packs: readonly Readonly<Record<string, string>>[]): number {
  let count = 0;
  for (const pack of packs) {
    registerIcons(pack as Record<string, string>);
    count += Object.keys(pack).length;
  }
  return count;
}

/** Registers every bundled icon pack in `@moni-labs/ui-icons`. */
export function registerAllIcons(): number {
  return registerIconPack(ALL_ICON_PACKS);
}
