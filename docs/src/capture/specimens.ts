/**
 * Every piece on its own, to capture it without anything around.
 *
 * A family groups the pieces of one component: `button` has filled, tonal, elevated, outlined and text.
 */

import { ACTION_FAMILIES, ACTION_SPECIMENS } from './specimens-actions.ts';
import { CONTAINMENT_FAMILIES, CONTAINMENT_SPECIMENS } from './specimens-containment.ts';
import { EXTRA_FAMILIES, EXTRA_SPECIMENS } from './specimens-extras.ts';
import { INPUT_FAMILIES, INPUT_SPECIMENS } from './specimens-inputs.ts';
import { NAVIGATION_FAMILIES, NAVIGATION_SPECIMENS } from './specimens-navigation.ts';
import { OVERLAY_FAMILIES, OVERLAY_SPECIMENS } from './specimens-overlays.ts';
import { PROGRESS_PICKER_FAMILIES, PROGRESS_PICKER_SPECIMENS } from './specimens-progress-pickers.ts';
import type { FamilyDef, Specimen } from './types.ts';

export const FAMILIES: readonly FamilyDef[] = [
  ...ACTION_FAMILIES,
  ...CONTAINMENT_FAMILIES,
  ...OVERLAY_FAMILIES,
  ...NAVIGATION_FAMILIES,
  ...INPUT_FAMILIES,
  ...PROGRESS_PICKER_FAMILIES,
  ...EXTRA_FAMILIES,
];

export const FAMILY_BY_ID: ReadonlyMap<string, FamilyDef> = new Map(FAMILIES.map((f) => [f.id, f]));

export const SPECIMENS: readonly Specimen[] = [
  ...ACTION_SPECIMENS,
  ...CONTAINMENT_SPECIMENS,
  ...OVERLAY_SPECIMENS,
  ...NAVIGATION_SPECIMENS,
  ...INPUT_SPECIMENS,
  ...PROGRESS_PICKER_SPECIMENS,
  ...EXTRA_SPECIMENS,
];

export const SPECIMEN_BY_ID: ReadonlyMap<string, Specimen> = new Map(SPECIMENS.map((s) => [s.id, s]));

export { ZOOM_LEVELS, CAPTURE_VARIANTS } from './types.ts';
export type {
  BoxKind,
  CaptureBridge,
  CaptureGeometry,
  CaptureStep,
  FamilyDef,
  LayoutBoxModel,
  LayoutContentModel,
  LayoutManifest,
  LayoutModel,
  Specimen,
  VariantDef,
  VariantId,
  ZoomLevel,
  ZoomLevelDef,
} from './types.ts';
