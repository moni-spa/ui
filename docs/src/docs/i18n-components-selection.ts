/**
 * English editorial overlay barrel (selection) — re-exports disjoint per-shard overlays.
 */

import type { ComponentDocEnOverlay } from './types.ts';
import { SHARD_13_EN } from './shards/13-checkbox-switch-chips.en.ts';
import { SHARD_14_EN } from './shards/14-menus-sliders-pickers.en.ts';
import { SHARD_15_EN } from './shards/15-inputs-combobox-search.en.ts';
import { SHARD_16_EN } from './shards/16-app-widgets.en.ts';

export const SELECTION_INPUTS_EN: Readonly<Record<string, ComponentDocEnOverlay>> = {
  ...SHARD_13_EN,
  ...SHARD_14_EN,
  ...SHARD_15_EN,
  ...SHARD_16_EN,
};
