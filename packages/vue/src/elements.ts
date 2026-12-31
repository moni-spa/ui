/** The web components, with Vue props, events, and `v-model` bindings. */
import * as bindings from '@moni-labs/ui-elements/frameworks';
import { element } from './client.ts';
import type { ChoiceModel, GivenModel, Model, OpenModel, Web } from './types.ts';

/** Buttons that go together. Supports `v-model`, `v-model:value`, and `v-model:values`. */
export const ButtonGroup = /* @__PURE__ */ element(bindings.buttonGroupBinding, 'ButtonGroup') as Web<bindings.ButtonGroupProps, ChoiceModel>;
/**
 * Chips that go together: filters to choose from, or things that were added and can be taken away. Supports `v-model`,
 * `v-model:value`, and `v-model:values`.
 */
export const ChipSet = /* @__PURE__ */ element(bindings.chipSetBinding, 'ChipSet') as Web<bindings.ChipSetProps, ChoiceModel>;
/** A value in a range. Supports `v-model`, `v-model:value`, `v-model:valueStart`, and `v-model:valueEnd`. */
export const Slider = /* @__PURE__ */ element(bindings.sliderBinding, 'Slider') as Web<
  bindings.SliderProps,
  GivenModel<string | number> & {
    'onUpdate:valueStart'?: ((value: number) => void) | undefined;
    'onUpdate:valueEnd'?: ((value: number) => void) | undefined;
  }
>;
/** A short list that turns like a wheel. Supports `v-model`. */
export const ScrollField = /* @__PURE__ */ element(bindings.scrollFieldBinding, 'ScrollField') as Web<
  bindings.ScrollFieldProps,
  Model<string> & { 'onUpdate:value'?: ((value: string) => void) | undefined }
>;
/** A calendar to choose a day or a range of days. Supports `v-model`, `v-model:valueStart`, and `v-model:valueEnd`. */
export const DatePicker = /* @__PURE__ */ element(bindings.datePickerBinding, 'DatePicker') as Web<
  bindings.DatePickerProps,
  Model<string> & {
    'onUpdate:value'?: ((value: string) => void) | undefined;
    'onUpdate:valueStart'?: ((value: string) => void) | undefined;
    'onUpdate:valueEnd'?: ((value: string) => void) | undefined;
  }
>;
/** A clock to choose an hour and its minutes. Supports `v-model`. */
export const TimePicker = /* @__PURE__ */ element(bindings.timePickerBinding, 'TimePicker') as Web<
  bindings.TimePickerProps,
  Model<string> & { 'onUpdate:value'?: ((value: string) => void) | undefined }
>;
/** How far a song or a video has played. Supports `v-model`. */
export const Seekbar = /* @__PURE__ */ element(bindings.seekbarBinding, 'Seekbar') as Web<
  bindings.SeekbarProps,
  Model<number> & { 'onUpdate:value'?: ((value: number) => void) | undefined }
>;
/** A line or a ring that fills up, flat or wavy. */
export const Progress = /* @__PURE__ */ element(bindings.progressBinding, 'Progress') as Web<bindings.ProgressProps>;
/** A shape that keeps changing during short waits. */
export const LoadingIndicator = /* @__PURE__ */ element(bindings.loadingIndicatorBinding, 'LoadingIndicator') as Web<bindings.LoadingIndicatorProps>;
/** A box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. Supports `v-model` and `v-model:open`. */
export const CommandPalette = /* @__PURE__ */ element(bindings.commandPaletteBinding, 'CommandPalette') as Web<
  bindings.CommandPaletteProps,
  OpenModel
>;
