/**
 * English editorial overlay barrel (actions) — re-exports disjoint per-shard overlays.
 */

import type { ComponentDocEnOverlay } from './types.ts';
import { SHARD_01_EN } from './shards/01-buttons-icons.en.ts';
import { SHARD_02_EN } from './shards/02-split-groups.en.ts';
import { SHARD_03_EN } from './shards/03-fabs.en.ts';
import { SHARD_04_EN } from './shards/04-toolbars-badges.en.ts';
import { SHARD_05_EN } from './shards/05-progress.en.ts';
import { SHARD_06_EN } from './shards/06-snackbar-tooltips.en.ts';

export const ACTIONS_COMM_EN: Readonly<Record<string, ComponentDocEnOverlay>> = {
  ...SHARD_01_EN,
  ...SHARD_02_EN,
  ...SHARD_03_EN,
  ...SHARD_04_EN,
  ...SHARD_05_EN,
  ...SHARD_06_EN,
};
