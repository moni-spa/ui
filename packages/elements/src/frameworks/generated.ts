/** Written by scripts/generate-frameworks.ts from the web components. Do not edit it by hand. */
import type { ButtonGroupDetail, CarouselDetail, ChipRemoveDetail, ChipSetDetail, ComboboxDetail, CommandItem, CommandPaletteDetail, DateFieldDetail, DatePickerDetail, NumberFieldDetail, OpenDetail, OtpInputDetail, ScrollFieldDetail, SeekbarDetail, SelectDetail, SliderDetail, TimePickerDetail } from '@moni-labs/ui';
import type { Choice } from '../options.ts';
import type { ElementBinding, ElementEvent } from './bind.ts';
import { defineLoadingIndicator, type MoniLoadingIndicatorElement } from '../elements/loading-indicator.ts';
import { defineProgress, type MoniProgressElement } from '../elements/progress.ts';
import { defineSeekbar, type MoniSeekbarElement } from '../elements/seekbar.ts';
import { defineSlider, type MoniSliderElement } from '../elements/slider.ts';
import { defineScrollField, type MoniScrollFieldElement } from '../elements/scroll-field.ts';
import { defineNumberField, type MoniNumberFieldElement } from '../elements/number-field.ts';
import { defineDateField, type MoniDateFieldElement } from '../elements/date-field.ts';
import { defineDatePicker, type MoniDatePickerElement } from '../elements/date-picker.ts';
import { defineTimePicker, type MoniTimePickerElement } from '../elements/time-picker.ts';
import { defineCarousel, type MoniCarouselElement } from '../elements/carousel.ts';
import { defineCombobox, type MoniComboboxElement } from '../elements/combobox.ts';
import { defineSelect, type MoniSelectElement } from '../elements/select.ts';
import { defineOtpInput, type MoniOtpInputElement } from '../elements/otp-input.ts';
import { defineCommandPalette, type MoniCommandPaletteElement } from '../elements/command-palette.ts';
import { defineFabMenu, type MoniFabMenuElement } from '../elements/fab-menu.ts';
import { defineButtonGroup, type MoniButtonGroupElement } from '../elements/button-group.ts';
import { defineChipSet, type MoniChipSetElement } from '../elements/chip-set.ts';
import { defineTooltip, type MoniTooltipElement } from '../elements/tooltip.ts';

/** Props of `<mn-loading-indicator>`: a shape that keeps changing during short waits, or morphs with `value`. */
export interface LoadingIndicatorProps {
  /** Inside a tinted circle. */
  contained?: boolean | undefined;
  /** Determinate progress (`0` to `max`). Omit for indeterminate morphing. */
  value?: number | undefined;
  /** Value at which determinate progress is complete. By default, `100`. */
  max?: number | undefined;
  /** How wide it is, from 24 to 240 px: any CSS length. */
  size?: string | undefined;
  /** Text for screen readers. By default, the one of the language in use. */
  label?: string | undefined;
}
export const loadingIndicatorBinding: ElementBinding = {
  key: 'loading-indicator',
  define: defineLoadingIndicator,
  class: 'loading-indicator',
  props: ['value', 'max', 'size', 'label'],
  flags: ['contained'],
  on: [],
  objects: [],
  model: [],
  events: [],
};

/** Props of `<mn-progress>`: a line or a ring that fills up, flat or wavy. */
export interface ProgressProps {
  /** How much is done. Without it, the wait has no known end. */
  value?: number | undefined;
  /** Value at which it is full. By default, `100`. */
  max?: number | undefined;
  /** What is ready beyond the value, like the part of a video already downloaded. Only in the flat line. */
  buffered?: number | undefined;
  /** A line, or a ring. By default, `linear`. */
  variant?: 'linear' | 'circular' | undefined;
  /** Draws the full part as a wave. */
  wavy?: boolean | undefined;
  /** Keeps moving, for waits with no known end. */
  indeterminate?: boolean | undefined;
  /** A thicker line: 8 px instead of 4. */
  thick?: boolean | undefined;
  /** How wide the ring is, from 24 to 240 px: any CSS length. What it draws grows with it. The line takes all the width it is given. */
  size?: string | undefined;
  /** Writes the percentage. */
  showValue?: boolean | undefined;
}
export const progressBinding: ElementBinding = {
  key: 'progress',
  define: defineProgress,
  props: ['value', 'max', 'buffered', 'variant', 'size'],
  flags: ['wavy', 'indeterminate', 'thick', 'showValue'],
  on: [],
  objects: [],
  model: [],
  events: [],
};

/** Props of `<mn-seekbar>`: how far a song or a video has played. It fires `input` while seeking and `change` on letting go, both with a `SeekbarDetail`. */
export interface SeekbarProps {
  /** Position, in seconds. By default, `0`. */
  value?: number | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: number | undefined;
  /** Length, in seconds. By default, `180`. */
  max?: number | undefined;
  /** Part already downloaded, in seconds. */
  buffered?: number | undefined;
  /** Without `for`, the wave moves while this is on. */
  playing?: boolean | undefined;
  /** Color of the played part. */
  color?: 'primary' | 'secondary' | 'tertiary' | 'error' | undefined;
  /** `id` of the `<audio>` or `<video>` to follow and control. */
  for?: string | undefined;
  /** The handle moves. */
  onInput?: ((event: ElementEvent<MoniSeekbarElement, CustomEvent<SeekbarDetail>>) => void) | undefined;
  /** The handle has been released. */
  onChange?: ((event: ElementEvent<MoniSeekbarElement, CustomEvent<SeekbarDetail>>) => void) | undefined;
}
export const seekbarBinding: ElementBinding = {
  key: 'seekbar',
  define: defineSeekbar,
  class: 'seekbar',
  props: ['value', 'max', 'buffered', 'color', 'for'],
  flags: ['playing'],
  on: [],
  objects: [],
  model: ['value'],
  events: ['input', 'change'],
};

/** Props of `<mn-slider>`: a value in a range, or the two ends of one. It fires `input` while it moves and `change` when it is released, both with a `SliderDetail`. */
export interface SliderProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Current value as text. In a range, `start/end`. */
  value?: string | number | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | number | undefined;
  /** Lower end of a range. */
  valueStart?: number | undefined;
  /** Its first `valueStart`, when the component keeps it by itself. */
  defaultValueStart?: number | undefined;
  /** Upper end of a range. */
  valueEnd?: number | undefined;
  /** Its first `valueEnd`, when the component keeps it by itself. */
  defaultValueEnd?: number | undefined;
  /** Lowest value. By default, `0`. */
  min?: number | undefined;
  /** Highest value. By default, `100`. */
  max?: number | undefined;
  /** Distance between two values. By default, `1`. */
  step?: number | undefined;
  /** Fills from the edge, between two handles, or from the center. By default, `standard`. */
  mode?: 'standard' | 'range' | 'centered' | undefined;
  /** Lying down or upright. By default, `horizontal`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Marks every step. */
  ticks?: boolean | undefined;
  /** Thickness of the track. */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl' | undefined;
  /** Color of the filled part. */
  color?: 'primary' | 'secondary' | 'tertiary' | 'error' | undefined;
  /** Name of the icon inside the track, in the sizes `m`, `l` and `xl`. */
  icon?: string | undefined;
  /** Text for screen readers. */
  label?: string | undefined;
  /** How a value is written in the bubble, and what screen readers say: `(value) => value + ' €'`. Only in JavaScript. */
  formatValue?: ((value: number) => string) | undefined;
  /** Name in the form of the lower end, when it is not `name`. */
  nameStart?: string | undefined;
  /** Name in the form of the upper end, when it is not `name`. */
  nameEnd?: string | undefined;
  /** The handle moves. */
  onInput?: ((event: ElementEvent<MoniSliderElement, CustomEvent<SliderDetail>>) => void) | undefined;
  /** The handle has been released. */
  onChange?: ((event: ElementEvent<MoniSliderElement, CustomEvent<SliderDetail>>) => void) | undefined;
}
export const sliderBinding: ElementBinding = {
  key: 'slider',
  define: defineSlider,
  class: 'slider',
  props: ['name', 'value', 'valueStart', 'valueEnd', 'min', 'max', 'step', 'mode', 'orientation', 'size', 'color', 'icon', 'label', 'nameStart', 'nameEnd'],
  flags: ['disabled', 'required', 'ticks'],
  on: [],
  objects: ['formatValue'],
  model: ['value', 'valueStart', 'valueEnd'],
  events: ['input', 'change'],
};

/** Props of `<mn-scroll-field>`: a short list that turns like a wheel. It fires `change` with a `ScrollFieldDetail`. */
export interface ScrollFieldProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Texts to choose from, separated by commas. By default, `00,15,30,45`. */
  items?: string | undefined;
  /** Text of the chosen one. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** Position of the one it starts with, when there is no `value`. By default, `0`. */
  index?: number | undefined;
  /** After the last one comes the first. By default, it does. */
  loop?: boolean | undefined;
  /** Text for screen readers. */
  label?: string | undefined;
  /** Another one has been chosen. */
  onChange?: ((event: ElementEvent<MoniScrollFieldElement, CustomEvent<ScrollFieldDetail>>) => void) | undefined;
}
export const scrollFieldBinding: ElementBinding = {
  key: 'scroll-field',
  define: defineScrollField,
  class: 'scroll-field',
  props: ['name', 'items', 'value', 'index', 'label'],
  flags: ['disabled', 'required', 'loop'],
  on: ['loop'],
  objects: [],
  model: ['value'],
  events: ['change'],
};

/** Props of `<mn-number-field>`: a field for a number, which it shows as the language writes it, with two buttons to go up and down. It fires `input` with every key and every step, and `change` when the user is done, both with a `NumberFieldDetail`. */
export interface NumberFieldProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Name of the field, which moves up once there is something in it. */
  label?: string | undefined;
  /** Help under the field. */
  helper?: string | undefined;
  /** With an outline, or filled. By default, `outlined`. */
  variant?: 'outlined' | 'filled' | undefined;
  /** The number, or `null` while there is none. */
  value?: number | null | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: number | null | undefined;
  /** The smallest number that is right. */
  min?: number | undefined;
  /** The largest number that is right. */
  max?: number | undefined;
  /** Which numbers are right, counting from `min`: with `0.5`, only wholes and halves; with `any`, all of them. By default, `1`; with a `currency`, its smallest coin. */
  step?: number | "any" | undefined;
  /** How much each press adds or takes away. By default, `step`; without one, `1`. */
  increment?: number | undefined;
  /** The number is money, in this currency: `EUR`. */
  currency?: string | undefined;
  /** The number is a quantity of this unit, by its name in `Intl`: `kilogram`, `percent`. */
  unit?: string | undefined;
  /** Language of the number. By default, the one of the page. */
  locale?: string | undefined;
  /** With two buttons, to go down and up. */
  buttons?: boolean | undefined;
  /** Any other look, with the options of `Intl.NumberFormat`. */
  formatOptions?: Intl.NumberFormatOptions | undefined;
  /** Each number that the user goes through, also while writing it. */
  onInput?: ((event: ElementEvent<MoniNumberFieldElement, CustomEvent<NumberFieldDetail>>) => void) | undefined;
  /** The number that the user stays with. */
  onChange?: ((event: ElementEvent<MoniNumberFieldElement, CustomEvent<NumberFieldDetail>>) => void) | undefined;
}
export const numberFieldBinding: ElementBinding = {
  key: 'number-field',
  define: defineNumberField,
  class: 'number-field',
  props: ['name', 'label', 'helper', 'variant', 'value', 'min', 'max', 'step', 'increment', 'currency', 'unit', 'locale'],
  flags: ['disabled', 'required', 'buttons'],
  on: ['buttons'],
  objects: ['formatOptions'],
  model: ['value'],
  events: ['input', 'change'],
};

/** Props of `<mn-date-field>`: a field to write a date, with a button that opens a calendar to choose it. It fires `change` with a `DateFieldDetail` when the user leaves the field, presses Enter or chooses a day. */
export interface DateFieldProps {
  /** `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** First day of a range. */
  valueStart?: string | undefined;
  /** Its first `valueStart`, when the component keeps it by itself. */
  defaultValueStart?: string | undefined;
  /** Last day of a range. */
  valueEnd?: string | undefined;
  /** Its first `valueEnd`, when the component keeps it by itself. */
  defaultValueEnd?: string | undefined;
  /** First day that can be chosen, as `2026-03-15`. */
  min?: string | undefined;
  /** Last day that can be chosen. */
  max?: string | undefined;
  /** One day, or a range of days. By default, `single`. */
  mode?: 'range' | 'single' | undefined;
  /** Language of the texts. By default, the one of the page. */
  locale?: string | undefined;
  /** First day of the week, from 0 (Sunday) to 6. By default, the one of the language. */
  firstDay?: number | undefined;
  /** Name in the form of the first day, when it is not `name`. */
  nameStart?: string | undefined;
  /** Name in the form of the last day, when it is not `name`. */
  nameEnd?: string | undefined;
  /** Returns `true` for the days that cannot be chosen. */
  isDateDisabled?: ((date: Date) => boolean) | undefined;
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Name of the field, which moves up once there is something in it. */
  label?: string | undefined;
  /** Help under the field. */
  helper?: string | undefined;
  /** With an outline, or filled. By default, `outlined`. */
  variant?: 'outlined' | 'filled' | undefined;
  /** With a button that empties the field. */
  clearable?: boolean | undefined;
  /** With buttons to cancel and to accept: until then, the calendar changes nothing. */
  confirm?: boolean | undefined;
  /** There is another date, or none any more. */
  onChange?: ((event: ElementEvent<MoniDateFieldElement, CustomEvent<DateFieldDetail>>) => void) | undefined;
  /** The calendar has opened or closed. */
  onOpenChange?: ((event: ElementEvent<MoniDateFieldElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
export const dateFieldBinding: ElementBinding = {
  key: 'date-field',
  define: defineDateField,
  class: 'date-field',
  props: ['value', 'valueStart', 'valueEnd', 'min', 'max', 'mode', 'locale', 'firstDay', 'nameStart', 'nameEnd', 'name', 'label', 'helper', 'variant'],
  flags: ['disabled', 'required', 'clearable', 'confirm'],
  on: [],
  objects: ['isDateDisabled'],
  model: ['value', 'valueStart', 'valueEnd'],
  events: ['change', 'openchange'],
};

/** Props of `<mn-date-picker>`: a calendar to choose a day or a range of days. It fires `input` with every pick and `change` when the value is complete, both with a `DatePickerDetail`. */
export interface DatePickerProps {
  /** `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** First day of a range. */
  valueStart?: string | undefined;
  /** Its first `valueStart`, when the component keeps it by itself. */
  defaultValueStart?: string | undefined;
  /** Last day of a range. */
  valueEnd?: string | undefined;
  /** Its first `valueEnd`, when the component keeps it by itself. */
  defaultValueEnd?: string | undefined;
  /** First day that can be chosen, as `2026-03-15`. */
  min?: string | undefined;
  /** Last day that can be chosen. */
  max?: string | undefined;
  /** One day, or a range of days. By default, `single`. */
  mode?: 'range' | 'single' | undefined;
  /** Language of the texts. By default, the one of the page. */
  locale?: string | undefined;
  /** First day of the week, from 0 (Sunday) to 6. By default, the one of the language. */
  firstDay?: number | undefined;
  /** Name in the form of the first day, when it is not `name`. */
  nameStart?: string | undefined;
  /** Name in the form of the last day, when it is not `name`. */
  nameEnd?: string | undefined;
  /** Returns `true` for the days that cannot be chosen. */
  isDateDisabled?: ((date: Date) => boolean) | undefined;
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** For a dialog, or to hang from a field, with menus for the month and the year. By default, `modal`. */
  variant?: 'modal' | 'docked' | undefined;
  /** With buttons to cancel and to accept, which close the dialog that it is in. */
  confirm?: boolean | undefined;
  /** A day has been picked, also the first one of a range. */
  onInput?: ((event: ElementEvent<MoniDatePickerElement, CustomEvent<DatePickerDetail>>) => void) | undefined;
  /** The day or the whole range has been chosen. */
  onChange?: ((event: ElementEvent<MoniDatePickerElement, CustomEvent<DatePickerDetail>>) => void) | undefined;
}
export const datePickerBinding: ElementBinding = {
  key: 'date-picker',
  define: defineDatePicker,
  class: 'date-picker',
  props: ['value', 'valueStart', 'valueEnd', 'min', 'max', 'mode', 'locale', 'firstDay', 'nameStart', 'nameEnd', 'name', 'variant'],
  flags: ['disabled', 'required', 'confirm'],
  on: [],
  objects: ['isDateDisabled'],
  model: ['value', 'valueStart', 'valueEnd'],
  events: ['input', 'change'],
};

/** Props of `<mn-time-picker>`: a clock to choose an hour and its minutes. It fires `input` while the hand moves and `change` when it is released, both with a `TimePickerDetail`. */
export interface TimePickerProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Time in 24 hours: `18:45`. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** Minutes between two choices. By default, `1`. */
  minuteStep?: number | undefined;
  /** Clock of 24 hours, without AM and PM. */
  is24h?: boolean | undefined;
  /** Starts with the clock, or with two boxes to type in. By default, `dial`. */
  mode?: 'dial' | 'input' | undefined;
  /** Time above the clock or beside it. `auto` depends on the room there is. */
  orientation?: 'horizontal' | 'vertical' | 'auto' | undefined;
  /** With buttons to cancel and to accept, which close the dialog that it is in. */
  confirm?: boolean | undefined;
  /** The hand of the clock moves. */
  onInput?: ((event: ElementEvent<MoniTimePickerElement, CustomEvent<TimePickerDetail>>) => void) | undefined;
  /** The time has been chosen. */
  onChange?: ((event: ElementEvent<MoniTimePickerElement, CustomEvent<TimePickerDetail>>) => void) | undefined;
}
export const timePickerBinding: ElementBinding = {
  key: 'time-picker',
  define: defineTimePicker,
  class: 'time-picker',
  props: ['name', 'value', 'minuteStep', 'mode', 'orientation'],
  flags: ['disabled', 'required', 'is24h', 'confirm'],
  on: [],
  objects: [],
  model: ['value'],
  events: ['input', 'change'],
};

/** Props of `<mn-carousel>`: pictures or cards that slide past. It fires `change` with a `CarouselDetail`. */
export interface CarouselProps {
  /** Position of the item in front. Setting it slides there, and fires no event. By default, `0`. */
  index?: number | undefined;
  /** Its first `index`, when the component keeps it by itself. */
  defaultIndex?: number | undefined;
  /** How many items show at once and how large each one is. By default, `multi-browse`. */
  variant?: 'multi-browse' | 'hero' | 'hero-centered' | 'uncontained' | 'uncontained-multi-aspect' | 'fullscreen' | undefined;
  /** Slides to the sides or up and down. `vertical` is only for `fullscreen`. By default, `horizontal`. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** After the last one comes the first. */
  loop?: boolean | undefined;
  /** Scrolls endlessly in both directions, repeating items seamlessly. */
  infinite?: boolean | undefined;
  /** Milliseconds between slides. Without it, it only moves when asked to. */
  autoplayMs?: number | undefined;
  /** Width to aim for in the large items, in pixels. By default, `280`. */
  itemWidth?: number | undefined;
  /** Pixels between items. By default, 8, and 16 with `fullscreen`. */
  gap?: number | undefined;
  /** How soon a flick stops: more is sooner. By default, `2.6`. */
  friction?: number | undefined;
  /** It moves with the trackpad, and with the wheel and Shift. By default, it does. */
  wheel?: boolean | undefined;
  /** Another item is in front. */
  onChange?: ((event: ElementEvent<MoniCarouselElement, CustomEvent<CarouselDetail>>) => void) | undefined;
}
export const carouselBinding: ElementBinding = {
  key: 'carousel',
  define: defineCarousel,
  class: 'carousel',
  props: ['index', 'variant', 'orientation', 'autoplayMs', 'itemWidth', 'gap', 'friction'],
  flags: ['loop', 'infinite', 'wheel'],
  on: ['wheel'],
  objects: [],
  model: ['index'],
  events: ['change'],
};

/** Props of `<mn-combobox>`: a text field with a list to choose from. It fires `change` with a `ComboboxDetail`. */
export interface ComboboxProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Name of the field, which moves up once there is something in it. */
  label?: string | undefined;
  /** Help under the field. */
  helper?: string | undefined;
  /** With an outline, or filled. By default, `outlined`. */
  variant?: 'outlined' | 'filled' | undefined;
  /** Value of the chosen option. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** Every chosen value, with `multiple`. */
  values?: readonly string[] | undefined;
  /** Its first `values`, when the component keeps it by itself. */
  defaultValues?: readonly string[] | undefined;
  /** What it offers. By default, what is written inside it. */
  options?: readonly Choice[] | undefined;
  /** With a button that empties the field. */
  clearable?: boolean | undefined;
  /** What the list shows while typing. `none` leaves the filter to the page. By default, `contains`. */
  filterMode?: 'contains' | 'starts-with' | 'none' | undefined;
  /** Only the options count: any other text is undone on leaving. */
  requireSelection?: boolean | undefined;
  /** The first option that fits is ready for Enter while typing. */
  autoActivate?: boolean | undefined;
  /** Several options can be chosen. */
  multiple?: boolean | undefined;
  /** Opens as a bottom sheet on phones. */
  mobileSheet?: boolean | undefined;
  /** The options are on their way. */
  loading?: boolean | undefined;
  /** The chosen options have changed. */
  onChange?: ((event: ElementEvent<MoniComboboxElement, CustomEvent<ComboboxDetail>>) => void) | undefined;
  /** The list has opened or closed. */
  onOpenChange?: ((event: ElementEvent<MoniComboboxElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
export const comboboxBinding: ElementBinding = {
  key: 'combobox',
  define: defineCombobox,
  class: 'combobox',
  props: ['name', 'label', 'helper', 'variant', 'value', 'filterMode'],
  flags: ['disabled', 'required', 'clearable', 'requireSelection', 'autoActivate', 'multiple', 'mobileSheet', 'loading'],
  on: [],
  objects: ['values', 'options'],
  model: ['value', 'values'],
  events: ['change', 'openchange'],
};

/** Props of `<mn-select>`: a field that opens a list to choose one option. It fires `change` with a `SelectDetail`. */
export interface SelectProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Name of the field, which moves up once there is something in it. */
  label?: string | undefined;
  /** Help under the field. */
  helper?: string | undefined;
  /** With an outline, or filled. By default, `outlined`. */
  variant?: 'outlined' | 'filled' | undefined;
  /** Value of the chosen option. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** What it shows while nothing is chosen. */
  placeholder?: string | undefined;
  /** What it offers. By default, what is written inside it. */
  options?: readonly Choice[] | undefined;
  /** Another option has been chosen. */
  onChange?: ((event: ElementEvent<MoniSelectElement, CustomEvent<SelectDetail>>) => void) | undefined;
  /** The list has opened or closed. */
  onOpenChange?: ((event: ElementEvent<MoniSelectElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
export const selectBinding: ElementBinding = {
  key: 'select',
  define: defineSelect,
  class: 'select',
  props: ['name', 'label', 'helper', 'variant', 'value', 'placeholder'],
  flags: ['disabled', 'required'],
  on: [],
  objects: ['options'],
  model: ['value'],
  events: ['change', 'openchange'],
};

/** Props of `<mn-otp-input>`: one box for each character of a code that arrives by message, or of a PIN. It fires `input` with each character, `change` when the user is done and `complete` when every box is full, with an `OtpInputDetail`. */
export interface OtpInputProps {
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** What is written in the boxes. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** How many characters, from 2 to 12. By default, `6`. */
  length?: number | undefined;
  /** Only digits, or letters too. By default, `numeric`. */
  type?: 'numeric' | 'alphanumeric' | undefined;
  /** Hides what is written, like a password. */
  mask?: boolean | undefined;
  /** Text for screen readers. By default, the one of the language in use. */
  label?: string | undefined;
  /** A character has been written or deleted. */
  onInput?: ((event: ElementEvent<MoniOtpInputElement, CustomEvent<OtpInputDetail>>) => void) | undefined;
  /** The code is complete, or the user has left it with another value. */
  onChange?: ((event: ElementEvent<MoniOtpInputElement, CustomEvent<OtpInputDetail>>) => void) | undefined;
  /** Every box is full. */
  onComplete?: ((event: ElementEvent<MoniOtpInputElement, CustomEvent<OtpInputDetail>>) => void) | undefined;
}
export const otpInputBinding: ElementBinding = {
  key: 'otp-input',
  define: defineOtpInput,
  class: 'otp-input',
  props: ['name', 'value', 'length', 'type', 'label'],
  flags: ['disabled', 'required', 'mask'],
  on: [],
  objects: [],
  model: ['value'],
  events: ['input', 'change', 'complete'],
};

/** Props of `<mn-command-palette>`: a box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. It fires `select` with a `CommandPaletteDetail`. */
export interface CommandPaletteProps {
  /** Whether it is open. */
  open?: boolean | undefined;
  /** Its first `open`, when the component keeps it by itself. */
  defaultOpen?: boolean | undefined;
  /** Key that opens it with Ctrl, or with ⌘ on a Mac. With `false`, none. By default, `k`. */
  shortcut?: string | undefined;
  /** Text of the empty box. */
  placeholder?: string | undefined;
  /** What it says when it finds nothing. */
  emptyText?: string | undefined;
  /** What it offers. By default, the `[role="option"]` inside it. */
  items?: readonly CommandItem[] | undefined;
  /** A command has been chosen. */
  onSelect?: ((event: ElementEvent<MoniCommandPaletteElement, CustomEvent<CommandPaletteDetail>>) => void) | undefined;
  /** It has opened or closed, also with the keys. */
  onOpenChange?: ((event: ElementEvent<MoniCommandPaletteElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
export const commandPaletteBinding: ElementBinding = {
  key: 'command-palette',
  define: defineCommandPalette,
  class: 'command-palette',
  props: ['shortcut', 'placeholder', 'emptyText'],
  flags: ['open'],
  on: [],
  objects: ['items'],
  model: ['open'],
  events: ['select', 'openchange'],
};

/** Props of `<mn-fab-menu>`: a floating button that opens a few actions. It wraps the button and the menu. */
export interface FabMenuProps {
  /** Where the actions open. By default, `up`. */
  direction?: 'up' | 'down' | 'start' | 'end' | undefined;
  /** Pixels between the button and the actions. By default, `8`. */
  offset?: number | undefined;
  /** It opens, or it starts to close. */
  onOpenChange?: ((event: ElementEvent<MoniFabMenuElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
export const fabMenuBinding: ElementBinding = {
  key: 'fab-menu',
  define: defineFabMenu,
  props: ['direction', 'offset'],
  flags: [],
  on: [],
  objects: [],
  model: [],
  events: ['openchange'],
};

/** Props of `<mn-button-group>`: buttons that go together. When they can be chosen it fires `change` with a `ButtonGroupDetail`, and a form receives the `value` of the pressed ones. */
export interface ButtonGroupProps {
  /** `value` of the chosen one, or its text. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** All of them, with `multiple`. */
  values?: readonly string[] | undefined;
  /** Its first `values`, when the component keeps it by itself. */
  defaultValues?: readonly string[] | undefined;
  /** Several can be chosen at once. */
  multiple?: boolean | undefined;
  /** One always stays chosen. */
  selectionRequired?: boolean | undefined;
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Separate buttons, or joined in one piece. */
  variant?: 'standard' | 'connected' | undefined;
  /** Height of the buttons. */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl' | undefined;
  /** Corners of the buttons. */
  shape?: 'square' | 'round' | undefined;
  /** In a row or in a column. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Each button as wide as its text, or all sharing the width. */
  resizing?: 'standard' | 'flexible' | undefined;
  /** A button stays pressed until another one is. With a `name` or a value it is so already. */
  selectable?: boolean | undefined;
  /** Collapses buttons that do not fit into an automatic overflow menu. */
  overflow?: boolean | undefined;
  /** Accessible label for the overflow trigger button. */
  overflowLabel?: string | undefined;
  /** A button has been pressed or released. */
  onChange?: ((event: ElementEvent<MoniButtonGroupElement, CustomEvent<ButtonGroupDetail>>) => void) | undefined;
}
export const buttonGroupBinding: ElementBinding = {
  key: 'button-group',
  define: defineButtonGroup,
  class: 'button-group',
  props: ['value', 'name', 'variant', 'size', 'shape', 'orientation', 'resizing', 'overflowLabel'],
  flags: ['multiple', 'selectionRequired', 'disabled', 'required', 'selectable', 'overflow'],
  on: [],
  objects: ['values'],
  model: ['value', 'values'],
  events: ['change'],
};

/** Props of `<mn-chip-set>`: chips that go together, to choose from them or to take them away. It fires `change` with a `ChipSetDetail`, and a form receives the `value` of the chosen ones and of the ones that can be removed. */
export interface ChipSetProps {
  /** `value` of the chosen one, or its text. */
  value?: string | undefined;
  /** Its first `value`, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /** All of them, with `multiple`. */
  values?: readonly string[] | undefined;
  /** Its first `values`, when the component keeps it by itself. */
  defaultValues?: readonly string[] | undefined;
  /** Several can be chosen at once. */
  multiple?: boolean | undefined;
  /** One always stays chosen. */
  selectionRequired?: boolean | undefined;
  /** Name of the value in the form. */
  name?: string | undefined;
  /** It cannot be changed, and the form does not send it. */
  disabled?: boolean | undefined;
  /** The form is not sent without a value. */
  required?: boolean | undefined;
  /** Its chips can be chosen. With a `name` or a value, or when any of them has `aria-pressed`, it is so already. */
  selectable?: boolean | undefined;
  /** A chip has been chosen or left, or it has gone. */
  onChange?: ((event: ElementEvent<MoniChipSetElement, CustomEvent<ChipSetDetail>>) => void) | undefined;
  /** The cross of a chip has been pressed. */
  onRemove?: ((event: ElementEvent<MoniChipSetElement, CustomEvent<ChipRemoveDetail>>) => void) | undefined;
}
export const chipSetBinding: ElementBinding = {
  key: 'chip-set',
  define: defineChipSet,
  class: 'chip-set',
  props: ['value', 'name'],
  flags: ['multiple', 'selectionRequired', 'disabled', 'required', 'selectable'],
  on: [],
  objects: ['values'],
  model: ['value', 'values'],
  events: ['change', 'remove'],
};

/** Props of `<mn-tooltip>`: what a control does, on hover, focus or press and hold. */
export interface TooltipProps {
  /** `plain` gives a name in a word or two. `rich` explains, with room for a title, a sentence and buttons. By default, `plain`. */
  variant?: 'plain' | 'rich' | undefined;
  /** `id` of the control. By default, the element right before. */
  for?: string | undefined;
  /** Side of the control where it shows. */
  placement?: 'top' | 'bottom' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end' | undefined;
  /** Pixels to the control. By default, `4`. */
  offset?: number | undefined;
  /** Milliseconds until it opens on hover. By default, `350`. */
  openDelayMs?: number | undefined;
  /** Milliseconds it stays once the pointer or the focus leave. By default, `1500`. */
  closeDelayMs?: number | undefined;
  /** It opens when its button is pressed, and stays until the answer or a press outside. */
  persistent?: boolean | undefined;
}
export const tooltipBinding: ElementBinding = {
  key: 'tooltip',
  define: defineTooltip,
  class: 'tooltip',
  props: ['variant', 'for', 'placement', 'offset', 'openDelayMs', 'closeDelayMs'],
  flags: ['persistent'],
  on: [],
  objects: [],
  model: [],
  events: [],
};
