/**
 * Compile-time TypeScript Public API Contract Fixture (verified by `bun run typecheck`).
 * Ensures breaking changes to exported types, options, or return handles are caught at compile time.
 */

import type {
  AppBarOptions,
  CarouselOptions,
  CarouselVariant,
  ComboboxOptions,
  CommandPaletteOptions,
  DataTableOptions,
  DatePickerOptions,
  DrawerContainerHandle,
  DrawerContainerOptions,
  FabMenuOptions,
  MoniLabels,
  MorphOptions,
  OtpInputOptions,
  SelectOptions,
  SideSheetOptions,
  SlideGroupOptions,
  SliderOptions,
  SplitPaneOptions,
  SpringSpec,
  TimePickerOptions,
  ToolbarOptions,
  TooltipOptions,
} from '../../packages/core/src/index.ts';
import type { NumberFieldOptions } from '../../packages/core/src/advanced/number-field.ts';
import type { MaskedFieldOptions } from '../../packages/core/src/forms/mask.ts';
import type { DefineElementsOptions, ElementKey } from '../../packages/elements/src/index.ts';
import type { ThemeOptions, ThemeVariant } from '../../packages/theme/src/index.ts';

type AssertExtends<T, U> = T extends U ? true : never;

export const _typeChecks: {
  carouselHasFullscreen: AssertExtends<'fullscreen', CarouselVariant>;
  springHasCut: AssertExtends<{ cutAtThreshold?: boolean }, Pick<SpringSpec, 'cutAtThreshold'>>;
  toolbarHasExitDir: AssertExtends<{ exitDirection?: 'top' }, Pick<ToolbarOptions, 'exitDirection'>>;
  elementsHasNewKeys: AssertExtends<
    'slider' | 'combobox' | 'select' | 'otp-input' | 'data-table' | 'command-palette' | 'fab-menu' | 'button-group' | 'tooltip',
    ElementKey
  >;
  labelsHasClose: AssertExtends<{ close: string }, Pick<MoniLabels, 'close'>>;
  optionsShapeCheck: [
    AppBarOptions,
    CarouselOptions,
    ComboboxOptions,
    CommandPaletteOptions,
    DataTableOptions,
    DatePickerOptions,
    DrawerContainerHandle,
    DrawerContainerOptions,
    FabMenuOptions,
    MorphOptions,
    OtpInputOptions,
    SelectOptions,
    SideSheetOptions,
    SlideGroupOptions,
    SliderOptions,
    SplitPaneOptions,
    TimePickerOptions,
    TooltipOptions,
    MaskedFieldOptions,
    NumberFieldOptions,
    DefineElementsOptions,
    ThemeOptions,
    ThemeVariant,
  ] | null;
} = {
  carouselHasFullscreen: true,
  springHasCut: true,
  toolbarHasExitDir: true,
  elementsHasNewKeys: true,
  labelsHasClose: true,
  optionsShapeCheck: null,
};
