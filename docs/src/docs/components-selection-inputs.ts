/**
 * Component documentation barrel (selection) — re-exports disjoint per-shard modules.
 */

import type { ComponentDocDef } from './types.ts';
import { SHARD_13_COMPONENTS } from './shards/13-checkbox-switch-chips.ts';
import { SHARD_14_COMPONENTS } from './shards/14-menus-sliders-pickers.ts';
import { SHARD_15_COMPONENTS } from './shards/15-inputs-combobox-search.ts';
import { SHARD_16_COMPONENTS } from './shards/16-app-widgets.ts';

export const SELECTION_INPUT_COMPONENTS: readonly ComponentDocDef[] = [
  ...SHARD_13_COMPONENTS,
  ...SHARD_14_COMPONENTS,
  ...SHARD_15_COMPONENTS,
  ...SHARD_16_COMPONENTS,
];
