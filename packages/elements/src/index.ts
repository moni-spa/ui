/**
 * @moni-labs/ui-elements — Web components for Material 3 Expressive, without dependencies.
 *
 * - They use the styles and behaviors of `@moni-labs/ui` right in the page: there is no shadow DOM to pierce.
 * - The ones with a value take part in forms, validation and reset as the native controls do.
 * - Each one is registered by its own function, so a bundler leaves out the rest: `defineSwitch()`.
 * - The prefix of the tags can be changed: `defineSwitch({ prefix: 'acme' })` gives `<acme-switch>`.
 */
import { assertValidPrefix, getPrefix, tagName } from '@moni-labs/ui';
import { define, type DefineOptions } from './define.ts';
import { createButtonGroup } from './elements/button-group.ts';
import { createCarousel } from './elements/carousel.ts';
import { createChipSet } from './elements/chip-set.ts';
import { createCombobox } from './elements/combobox.ts';
import { createCommandPalette } from './elements/command-palette.ts';
import { createDataTable } from './elements/data-table.ts';
import { createDateField } from './elements/date-field.ts';
import { createDatePicker } from './elements/date-picker.ts';
import { createFabMenu } from './elements/fab-menu.ts';
import { createIcon } from './elements/icon.ts';
import { createLoadingIndicator } from './elements/loading-indicator.ts';
import { createNumberField } from './elements/number-field.ts';
import { createOtpInput } from './elements/otp-input.ts';
import { createProgress } from './elements/progress.ts';
import { createScrollField } from './elements/scroll-field.ts';
import { createSeekbar } from './elements/seekbar.ts';
import { createSelect } from './elements/select.ts';
import { createShape } from './elements/shape.ts';
import { createSlider } from './elements/slider.ts';
import { createSwitch } from './elements/switch.ts';
import { createTabs } from './elements/tabs.ts';
import { createTimePicker } from './elements/time-picker.ts';
import { createTooltip } from './elements/tooltip.ts';

export type { DefineOptions } from './define.ts';
export type { FormMembers } from './form.ts';
export type { Choice } from './options.ts';
export { defineButtonGroup, type MoniButtonGroupElement } from './elements/button-group.ts';
export { defineCarousel, type MoniCarouselElement } from './elements/carousel.ts';
export { defineChipSet, type MoniChipSetElement } from './elements/chip-set.ts';
export { defineCombobox, type MoniComboboxElement } from './elements/combobox.ts';
export { defineCommandPalette, type MoniCommandPaletteElement } from './elements/command-palette.ts';
export { defineDataTable, type MoniDataTableElement } from './elements/data-table.ts';
export { defineDateField, type MoniDateFieldElement } from './elements/date-field.ts';
export { defineDatePicker, type MoniDatePickerElement } from './elements/date-picker.ts';
export { defineFabMenu, type MoniFabMenuElement } from './elements/fab-menu.ts';
export { defineIcon, type MoniIconElement } from './elements/icon.ts';
export { defineLoadingIndicator, type MoniLoadingIndicatorElement } from './elements/loading-indicator.ts';
export { defineNumberField, type MoniNumberFieldElement } from './elements/number-field.ts';
export { defineOtpInput, type MoniOtpInputElement } from './elements/otp-input.ts';
export { defineProgress, type MoniProgressElement } from './elements/progress.ts';
export { defineScrollField, type MoniScrollFieldElement } from './elements/scroll-field.ts';
export { defineSeekbar, type MoniSeekbarElement } from './elements/seekbar.ts';
export { defineSelect, type MoniSelectElement } from './elements/select.ts';
export { defineShape, type MoniShapeElement } from './elements/shape.ts';
export { defineSlider, type MoniSliderElement } from './elements/slider.ts';
export { defineSwitch, type MoniSwitchElement } from './elements/switch.ts';
export { defineTabs, type MoniTabsElement } from './elements/tabs.ts';
export { defineTimePicker, type MoniTimePickerElement } from './elements/time-picker.ts';
export { defineTooltip, type MoniTooltipElement } from './elements/tooltip.ts';

/** Every element, by the name that follows the prefix in its tag. */
export const ELEMENT_KEYS = [
  'shape',
  'icon',
  'loading-indicator',
  'progress',
  'seekbar',
  'switch',
  'slider',
  'scroll-field',
  'number-field',
  'date-field',
  'date-picker',
  'time-picker',
  'carousel',
  'tabs',
  'combobox',
  'select',
  'otp-input',
  'data-table',
  'command-palette',
  'fab-menu',
  'button-group',
  'chip-set',
  'tooltip',
] as const;

export type ElementKey = (typeof ELEMENT_KEYS)[number];

const ELEMENTS: Record<ElementKey, (prefix: string) => CustomElementConstructor> = {
  shape: createShape,
  icon: createIcon,
  'loading-indicator': createLoadingIndicator,
  progress: createProgress,
  seekbar: createSeekbar,
  switch: createSwitch,
  slider: createSlider,
  'scroll-field': createScrollField,
  'number-field': createNumberField,
  'date-field': createDateField,
  'date-picker': createDatePicker,
  'time-picker': createTimePicker,
  carousel: createCarousel,
  tabs: createTabs,
  combobox: createCombobox,
  select: createSelect,
  'otp-input': createOtpInput,
  'data-table': createDataTable,
  'command-palette': createCommandPalette,
  'fab-menu': createFabMenu,
  'button-group': createButtonGroup,
  'chip-set': createChipSet,
  tooltip: createTooltip,
};

export interface DefineElementsOptions extends DefineOptions {
  /** Registers only these. It does not make the bundle lighter: for that, use `defineSwitch()` and the like. */
  include?: readonly ElementKey[];
}

/**
 * Registers every element, or the ones in `include`, and returns the tags that are new. It can be called
 * again without harm, and does nothing on a server.
 */
export function defineElements(options: DefineElementsOptions = {}): string[] {
  if (typeof customElements === 'undefined' || typeof HTMLElement === 'undefined') return [];
  const prefix = assertValidPrefix(options.prefix ?? getPrefix());
  return (options.include ?? ELEMENT_KEYS)
    .filter((key) => !customElements.get(tagName(key, prefix)))
    .map((key) => define(key, ELEMENTS[key], { prefix }));
}
