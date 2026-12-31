/**
 * English editorial overlay barrel (containment) — re-exports disjoint per-shard overlays.
 */

import type { ComponentDocEnOverlay } from './types.ts';
import { SHARD_07_EN } from './shards/07-cards-carousel.en.ts';
import { SHARD_08_EN } from './shards/08-dialogs-sheets.en.ts';
import { SHARD_09_EN } from './shards/09-lists-accordion.en.ts';
import { SHARD_10_EN } from './shards/10-tables-layouts.en.ts';
import { SHARD_11_EN } from './shards/11-appbars-navbar.en.ts';
import { SHARD_12_EN } from './shards/12-drawer-tabs-extras.en.ts';

export const CONTAINMENT_NAV_EN: Readonly<Record<string, ComponentDocEnOverlay>> = {
  ...SHARD_07_EN,
  ...SHARD_08_EN,
  ...SHARD_09_EN,
  ...SHARD_10_EN,
  ...SHARD_11_EN,
  ...SHARD_12_EN,
};
