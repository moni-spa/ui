/**
 * Component documentation barrel (actions) — re-exports disjoint per-shard modules.
 */

import type { ComponentDocDef } from './types.ts';
import { SHARD_01_COMPONENTS } from './shards/01-buttons-icons.ts';
import { SHARD_02_COMPONENTS } from './shards/02-split-groups.ts';
import { SHARD_03_COMPONENTS } from './shards/03-fabs.ts';
import { SHARD_04_COMPONENTS } from './shards/04-toolbars-badges.ts';
import { SHARD_05_COMPONENTS } from './shards/05-progress.ts';
import { SHARD_06_COMPONENTS } from './shards/06-snackbar-tooltips.ts';

export const ACTIONS_COMM_COMPONENTS: readonly ComponentDocDef[] = [
  ...SHARD_01_COMPONENTS,
  ...SHARD_02_COMPONENTS,
  ...SHARD_03_COMPONENTS,
  ...SHARD_04_COMPONENTS,
  ...SHARD_05_COMPONENTS,
  ...SHARD_06_COMPONENTS,
];
