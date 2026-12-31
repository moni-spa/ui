'use client';

/** The web components, with the props and the events that React expects. */
import type {
  MoniButtonGroupElement,
  MoniChipSetElement,
  MoniCommandPaletteElement,
  MoniDatePickerElement,
  MoniLoadingIndicatorElement,
  MoniProgressElement,
  MoniScrollFieldElement,
  MoniSeekbarElement,
  MoniSliderElement,
  MoniTimePickerElement,
} from '@moni-labs/ui-elements';
import * as bindings from '@moni-labs/ui-elements/frameworks';
import { element } from './client.ts';
import type { Web } from './types.ts';

/** Buttons that go together. With `selectable`, a `name` or a value, one of them stays pressed. */
export const ButtonGroup = /* @__PURE__ */ element(bindings.buttonGroupBinding, 'ButtonGroup') as Web<
  bindings.ButtonGroupProps,
  MoniButtonGroupElement
>;
/** Chips that go together: filters to choose from, or things that were added and can be taken away. */
export const ChipSet = /* @__PURE__ */ element(bindings.chipSetBinding, 'ChipSet') as Web<bindings.ChipSetProps, MoniChipSetElement>;
/** A value in a range. `onInput` hears it move, and `onChange` where it stays. */
export const Slider = /* @__PURE__ */ element(bindings.sliderBinding, 'Slider') as Web<bindings.SliderProps, MoniSliderElement>;
/** A short list that turns like a wheel. */
export const ScrollField = /* @__PURE__ */ element(bindings.scrollFieldBinding, 'ScrollField') as Web<
  bindings.ScrollFieldProps,
  MoniScrollFieldElement
>;
/** A calendar to choose a day or a range of days. */
export const DatePicker = /* @__PURE__ */ element(bindings.datePickerBinding, 'DatePicker') as Web<
  bindings.DatePickerProps,
  MoniDatePickerElement
>;
/** A clock to choose an hour and its minutes. */
export const TimePicker = /* @__PURE__ */ element(bindings.timePickerBinding, 'TimePicker') as Web<
  bindings.TimePickerProps,
  MoniTimePickerElement
>;
/** How far a song or a video has played. */
export const Seekbar = /* @__PURE__ */ element(bindings.seekbarBinding, 'Seekbar') as Web<bindings.SeekbarProps, MoniSeekbarElement>;
/** A line or a ring that fills up, flat or wavy. */
export const Progress = /* @__PURE__ */ element(bindings.progressBinding, 'Progress') as Web<bindings.ProgressProps, MoniProgressElement>;
/** A shape that keeps changing during short waits. */
export const LoadingIndicator = /* @__PURE__ */ element(bindings.loadingIndicatorBinding, 'LoadingIndicator') as Web<
  bindings.LoadingIndicatorProps,
  MoniLoadingIndicatorElement
>;
/** A box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. */
export const CommandPalette = /* @__PURE__ */ element(bindings.commandPaletteBinding, 'CommandPalette') as Web<
  bindings.CommandPaletteProps,
  MoniCommandPaletteElement
>;
