/**
 * @moni-labs/ui — Material Design 3 Expressive for any page.
 *
 * Everything here is in the documentation, and stays as it is until the next major version. What the other packages
 * of the library share is in `@moni-labs/ui/internal`, which can change at any time.
 */

/* Settings, texts and names */
export {
  assertValidPrefix,
  cls,
  type ComponentDefaults,
  configureMoni,
  cssVar,
  dataAttr,
  DEFAULT_LABELS,
  type EnhanceOptions,
  getPrefix,
  type MoniConfig,
  type MoniLabels,
  sel,
  tagName,
  transformCssPrefix,
  transformHtmlPrefix,
} from './prefix.ts';
export { LABELS_ES } from './labels.ts';
export { installPolyfills } from './polyfills/index.ts';

/* What makes the HTML of each component work */
export type { OpenDetail } from './events.ts';
export type { ValueHandle } from './forms/value.ts';
export { enhanceAll } from './enhancers/all.ts';
export { type AppBarOptions, enhanceAppBar } from './enhancers/app-bar.ts';
export { type BottomSheetDetail, type BottomSheetOptions, enhanceBottomSheet, type SheetDetent } from './advanced/bottom-sheet.ts';
export {
  type ButtonGroupDetail,
  type ButtonGroupHandle,
  type ButtonGroupOptions,
  enhanceButtonGroup,
} from './enhancers/button-group.ts';
export {
  type CarouselDetail,
  type CarouselHandle,
  type CarouselOptions,
  type CarouselVariant,
  enhanceCarousel,
} from './advanced/carousel.ts';
export {
  type ChipRemoveDetail,
  type ChipSetDetail,
  type ChipSetHandle,
  type ChipSetOptions,
  enhanceChipSet,
} from './enhancers/chip-set.ts';
export { type ComboboxDetail, type ComboboxHandle, type ComboboxOptions, enhanceCombobox } from './advanced/combobox.ts';
export {
  type CommandItem,
  type CommandPaletteDetail,
  type CommandPaletteHandle,
  type CommandPaletteOptions,
  enhanceCommandPalette,
  openCommandPalette,
} from './advanced/command-palette.ts';
export { type ContextMenuDetail, type ContextMenuOptions, enhanceContextMenu } from './overlays/context-menu.ts';
export {
  type DataTableColumn,
  type DataTableDetail,
  type DataTableHandle,
  type DataTableOptions,
  type DataTableReason,
  type DataTableRow,
  type DataTableState,
  enhanceDataTable,
  type SortDirection,
} from './advanced/data-table.ts';
export { type DateFieldDetail, type DateFieldHandle, type DateFieldOptions, enhanceDateField } from './advanced/date-field.ts';
export { type DatePickerDetail, type DatePickerHandle, type DatePickerOptions, enhanceDatePicker } from './advanced/date-picker.ts';
export { type DrawerContainerHandle, type DrawerContainerOptions, enhanceDrawerContainer } from './advanced/drawer-container.ts';
export { enhanceFabMenu, type FabMenuOptions } from './enhancers/fab-menu.ts';
export { enhanceList, type ListDetail, type ListHandle, type ListOptions, type ListReorderDetail } from './enhancers/list.ts';
export {
  enhanceLoadingIndicator,
  type LoadingIndicatorHandle,
  type LoadingIndicatorOptions,
} from './enhancers/loading-indicator.ts';
export { enhanceMenu, type MenuDetail, type MenuOptions } from './enhancers/menu.ts';
export { enhanceMorph, type MorphOptions, openMorph } from './overlays/morph.ts';
export { enhanceNavBar, type NavBarOptions } from './enhancers/nav-bar.ts';
export { enhanceNavRail, type NavRailHandle, type NavRailOptions } from './enhancers/nav-rail.ts';
export {
  enhanceNumberField,
  type NumberFieldDetail,
  type NumberFieldHandle,
  type NumberFieldOptions,
  type NumberLimits,
} from './advanced/number-field.ts';
export { enhanceOtpInput, type OtpInputDetail, type OtpInputHandle, type OtpInputOptions } from './advanced/otp-input.ts';
export {
  enhancePaginator,
  type PaginatorDetail,
  type PaginatorHandle,
  type PaginatorOptions,
  type PaginatorState,
} from './advanced/paginator.ts';
export { enhanceProgress } from './enhancers/progress.ts';
export {
  enhancePullToRefresh,
  type PullToRefreshHandle,
  type PullToRefreshOptions,
} from './advanced/pull-to-refresh.ts';
export {
  enhanceScrollbar,
  type ScrollbarHandle,
  type ScrollbarOptions,
} from './advanced/scrollbar.ts';
export { installPress } from './enhancers/press.ts';
export {
  enhanceScrollField,
  type ScrollFieldDetail,
  type ScrollFieldHandle,
  type ScrollFieldOptions,
} from './advanced/scroll-field.ts';
export {
  enhanceSearchView,
  type SearchViewDetail,
  type SearchViewHandle,
  type SearchViewInputDetail,
  type SearchViewOptions,
} from './advanced/search-view.ts';
export { enhanceSeekbar, type SeekbarDetail, type SeekbarOptions } from './advanced/seekbar.ts';
export { enhanceSelect, type SelectDetail, type SelectHandle, type SelectOptions } from './advanced/select.ts';
export { enhanceSideSheet, type SideSheetDetail, type SideSheetOptions } from './overlays/side-sheet.ts';
export { enhanceSlideGroup, type SlideGroupOptions } from './advanced/slide-group.ts';
export { enhanceSlider, type SliderDetail, type SliderHandle, type SliderOptions } from './enhancers/slider.ts';
export { enhanceSplitButton } from './enhancers/split-button.ts';
export { enhanceSplitPane, type SplitPaneDetail, type SplitPaneHandle, type SplitPaneOptions } from './advanced/split-pane.ts';
export { enhanceStepper, type StepperDetail, type StepperHandle, type StepperOptions } from './advanced/stepper.ts';
export {
  enhanceSwipeReveal,
  type SwipeActionDetail,
  type SwipeDismissDetail,
  type SwipeRevealDetail,
  type SwipeRevealHandle,
  type SwipeRevealOptions,
  type SwipeSide,
} from './advanced/swipe-reveal.ts';
export { enhanceTabs, type TabsDetail, type TabsHandle, type TabsOptions } from './enhancers/tabs.ts';
export { enhanceTimePicker, type TimePickerDetail, type TimePickerHandle, type TimePickerOptions } from './advanced/time-picker.ts';
export { enhanceToolbar, type ToolbarOptions } from './advanced/toolbar.ts';
export { enhanceTooltip, type TooltipOptions } from './enhancers/tooltip.ts';
export { enhanceTree, type TreeDetail, type TreeHandle, type TreeOpenDetail, type TreeOptions } from './advanced/tree.ts';

/* Forms */
export { enhanceField, enhanceForm, type FieldValidationResult, validateField, validateForm } from './forms/index.ts';
export {
  createMask,
  enhanceMaskedField,
  type Mask,
  type MaskedFieldDetail,
  type MaskedFieldHandle,
  type MaskedFieldOptions,
} from './forms/mask.ts';
export { bindFormValue, type FormBinding } from './forms/value.ts';
export { civilDate, type DateInput, parseIsoDate, toIsoDate } from './advanced/dates.ts';

/* What opens from code */
export { confirmDialog, type ConfirmDialogOptions } from './overlays/confirm-dialog.ts';
export { clearSnackbars, showSnackbar, type SnackbarCloseReason, type SnackbarOptions } from './overlays/snackbar.ts';

/* Shapes, icons and motion */
export {
  M3E_SHAPE_NAMES,
  M3E_SHAPES,
  type M3EShapeData,
  type M3EShapeName,
  morphShapesToPolygon,
  morphShapesToSvgPath,
} from './shapes/index.ts';
export { createIconElement, getIconPath, listRegisteredIcons, type IconOptions, registerIcons } from './icons/index.ts';
export {
  advanceSpring,
  type CompiledSpring,
  compileSpring,
  M3E_SPRINGS,
  type MotionScheme,
  type SpringCategory,
  type SpringSpec,
  type SpringSpeed,
  type SpringState,
} from './springs.ts';

/* To make components of your own */
export {
  announce,
  createFocusTrap,
  createRovingTabindex,
  createTypeahead,
  prefersReducedMotion,
  type RovingOptions,
  type Typeahead,
} from './a11y/index.ts';
export {
  bindTapSelect,
  createGestureRecognizer,
  type GestureAxis,
  type GestureEventDetail,
  type GestureOptions,
  type TapSelectOptions,
} from './gestures/index.ts';
export {
  type AnchorHandle,
  type AnchorPlacement,
  type AnchorPositionOptions,
  getWindowSizeClass,
  observeColorScheme,
  observeReducedMotion,
  observeWindowSizeClass,
  positionAnchored,
  type WindowSizeClass,
} from './observers/index.ts';
