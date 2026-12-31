/** Every component of the docs, in the order of the official menu. */
import { sortComponents } from './component-order.ts';
import { ACTIONS_COMM_COMPONENTS } from './components-actions-comm.ts';
import { CONTAINMENT_NAV_COMPONENTS } from './components-containment-nav.ts';
import { SELECTION_INPUT_COMPONENTS } from './components-selection-inputs.ts';
import type { ComponentDocDef } from './types.ts';

export const ALL_COMPONENTS: readonly ComponentDocDef[] = sortComponents([
  ...ACTIONS_COMM_COMPONENTS,
  ...CONTAINMENT_NAV_COMPONENTS,
  ...SELECTION_INPUT_COMPONENTS,
]);
