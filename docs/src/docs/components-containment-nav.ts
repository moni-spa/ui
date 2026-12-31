/**
 * Component documentation barrel (containment) — re-exports disjoint per-shard modules.
 */

import type { ComponentDocDef } from './types.ts';
import { SHARD_07_COMPONENTS } from './shards/07-cards-carousel.ts';
import { SHARD_08_COMPONENTS } from './shards/08-dialogs-sheets.ts';
import { SHARD_09_COMPONENTS } from './shards/09-lists-accordion.ts';
import { SHARD_10_COMPONENTS } from './shards/10-tables-layouts.ts';
import { SHARD_11_COMPONENTS } from './shards/11-appbars-navbar.ts';
import { SHARD_12_COMPONENTS } from './shards/12-drawer-tabs-extras.ts';

export const CONTAINMENT_NAV_COMPONENTS: readonly ComponentDocDef[] = [
  ...SHARD_07_COMPONENTS,
  ...SHARD_08_COMPONENTS,
  ...SHARD_09_COMPONENTS,
  ...SHARD_10_COMPONENTS,
  ...SHARD_11_COMPONENTS,
  ...SHARD_12_COMPONENTS,
];
