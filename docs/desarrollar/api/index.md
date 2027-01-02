# API

Everything that can be imported from each package. Each name leads to the page that explains it.

## Functions

The ones of `@moni-labs/ui`: they bring the HTML to life and do things from your code.

```ts
import { enhanceSlider, showSnackbar } from '@moni-labs/ui';
import type { SliderDetail } from '@moni-labs/ui';
```

- [Motion](../../estilos/movimiento/index.md): `advanceSpring`, `compileSpring`, `M3E_SPRINGS`, `prefersReducedMotion`
- [To build your own](../layout-observadores/index.md): `announce`, `bindFormValue`, `bindTapSelect`, `createFocusTrap`, `createGestureRecognizer`, `createRovingTabindex`, `createTypeahead`, `getWindowSizeClass`, `observeColorScheme`, `observeReducedMotion`, `observeWindowSizeClass`, `positionAnchored`
- [Your prefix](../prefijo/index.md): `assertValidPrefix`, `cls`, `cssVar`, `dataAttr`, `getPrefix`, `sel`, `tagName`, `transformCssPrefix`, `transformHtmlPrefix`
- [Date & time](../../componentes/date-time-pickers/index.md): `civilDate`, `enhanceDateField`, `enhanceDatePicker`, `enhanceScrollField`, `enhanceTimePicker`, `parseIsoDate`, `toIsoDate`
- [Snackbar](../../componentes/snackbar/index.md): `clearSnackbars`, `showSnackbar`
- [Themes and configuration](../../empezar/temas/index.md): `configureMoni`, `DEFAULT_LABELS`, `LABELS_ES`
- [Dialogs](../../componentes/dialogs/index.md): `confirmDialog`, `enhanceMorph`, `openMorph`
- [Icons](../../estilos/iconos/index.md): `createIconElement`, `getIconPath`, `listRegisteredIcons`, `registerIcons`
- [Forms](../formularios/index.md): `createMask`, `enhanceMaskedField`
- [JavaScript](../enhancers/index.md): `enhanceAll`, `installPolyfills`, `installPress`
- [App bars](../../componentes/app-bars/index.md): `enhanceAppBar`
- [Sheets](../../componentes/sheets/index.md): `enhanceBottomSheet`, `enhanceSideSheet`
- [Button groups](../../componentes/button-groups/index.md): `enhanceButtonGroup`
- [Carousel](../../componentes/carousel/index.md): `enhanceCarousel`
- [Chips](../../componentes/chips/index.md): `enhanceChipSet`
- [Combobox](../../componentes/combobox/index.md): `enhanceCombobox`
- [Command palette](../../componentes/command-palette/index.md): `enhanceCommandPalette`, `openCommandPalette`
- [Menus](../../componentes/menus/index.md): `enhanceContextMenu`, `enhanceMenu`
- [Data table](../../componentes/data-table/index.md): `enhanceDataTable`
- [Navigation drawer](../../componentes/navigation-drawer/index.md): `enhanceDrawerContainer`
- [FAB menu](../../componentes/fab-menu/index.md): `enhanceFabMenu`
- [Text fields](../../componentes/text-fields/index.md): `enhanceField`, `enhanceNumberField`
- [Forms](../formularios/index.md): `enhanceForm`, `validateField`, `validateForm`
- [Lists](../../componentes/lists/index.md): `enhanceList`, `enhanceSwipeReveal`
- [Progress & loading](../../componentes/progress-indicators/index.md): `enhanceLoadingIndicator`, `enhanceProgress`, `enhancePullToRefresh`
- [Navigation bar & rail](../../componentes/navigation-bar/index.md): `enhanceNavBar`, `enhanceNavRail`
- [Verification code](../../componentes/otp-input/index.md): `enhanceOtpInput`
- [Breadcrumb & stepper](../../componentes/navigation-extras/index.md): `enhancePaginator`, `enhanceStepper`, `enhanceTree`
- [Layouts](../../componentes/layout-containers/index.md): `enhanceScrollbar`, `enhanceSlideGroup`, `enhanceSplitPane`
- [Search](../../componentes/search/index.md): `enhanceSearchView`
- [Sliders](../../componentes/sliders/index.md): `enhanceSeekbar`, `enhanceSlider`
- [Select](../../componentes/select/index.md): `enhanceSelect`
- [Split buttons](../../componentes/split-buttons/index.md): `enhanceSplitButton`
- [Tabs](../../componentes/tabs/index.md): `enhanceTabs`
- [Toolbars](../../componentes/toolbars/index.md): `enhanceToolbar`
- [Tooltips](../../componentes/tooltips/index.md): `enhanceTooltip`
- [Shapes](../../estilos/formas/index.md): `M3E_SHAPE_NAMES`, `M3E_SHAPES`, `morphShapesToPolygon`, `morphShapesToSvgPath`

**Types**

- [To build your own](../layout-observadores/index.md): `AnchorHandle`, `AnchorPlacement`, `AnchorPositionOptions`, `FormBinding`, `GestureAxis`, `GestureEventDetail`, `GestureOptions`, `RovingOptions`, `TapSelectOptions`, `Typeahead`, `WindowSizeClass`
- [App bars](../../componentes/app-bars/index.md): `AppBarOptions`
- [Sheets](../../componentes/sheets/index.md): `BottomSheetDetail`, `BottomSheetOptions`, `SheetDetent`, `SideSheetDetail`, `SideSheetOptions`
- [Button groups](../../componentes/button-groups/index.md): `ButtonGroupDetail`, `ButtonGroupHandle`, `ButtonGroupOptions`
- [Carousel](../../componentes/carousel/index.md): `CarouselDetail`, `CarouselHandle`, `CarouselOptions`, `CarouselVariant`
- [Chips](../../componentes/chips/index.md): `ChipRemoveDetail`, `ChipSetDetail`, `ChipSetHandle`, `ChipSetOptions`
- [Combobox](../../componentes/combobox/index.md): `ComboboxDetail`, `ComboboxHandle`, `ComboboxOptions`
- [Command palette](../../componentes/command-palette/index.md): `CommandItem`, `CommandPaletteDetail`, `CommandPaletteHandle`, `CommandPaletteOptions`
- [Motion](../../estilos/movimiento/index.md): `CompiledSpring`, `MotionScheme`, `SpringCategory`, `SpringSpec`, `SpringSpeed`, `SpringState`
- [Themes and configuration](../../empezar/temas/index.md): `ComponentDefaults`, `MoniConfig`, `MoniLabels`
- [Dialogs](../../componentes/dialogs/index.md): `ConfirmDialogOptions`, `MorphOptions`
- [Menus](../../componentes/menus/index.md): `ContextMenuDetail`, `ContextMenuOptions`, `MenuDetail`, `MenuOptions`
- [Data table](../../componentes/data-table/index.md): `DataTableColumn`, `DataTableDetail`, `DataTableHandle`, `DataTableOptions`, `DataTableReason`, `DataTableRow`, `DataTableState`, `SortDirection`
- [Date & time](../../componentes/date-time-pickers/index.md): `DateFieldDetail`, `DateFieldHandle`, `DateFieldOptions`, `DateInput`, `DatePickerDetail`, `DatePickerHandle`, `DatePickerOptions`, `ScrollFieldDetail`, `ScrollFieldHandle`, `ScrollFieldOptions`, `TimePickerDetail`, `TimePickerHandle`, `TimePickerOptions`
- [Navigation drawer](../../componentes/navigation-drawer/index.md): `DrawerContainerHandle`, `DrawerContainerOptions`
- [JavaScript](../enhancers/index.md): `EnhanceOptions`, `OpenDetail`, `ValueHandle`
- [FAB menu](../../componentes/fab-menu/index.md): `FabMenuOptions`
- [Forms](../formularios/index.md): `FieldValidationResult`
- [Icons](../../estilos/iconos/index.md): `IconOptions`
- [Lists](../../componentes/lists/index.md): `ListDetail`, `ListHandle`, `ListOptions`, `ListReorderDetail`, `SwipeActionDetail`, `SwipeDismissDetail`, `SwipeRevealDetail`, `SwipeRevealHandle`, `SwipeRevealOptions`, `SwipeSide`
- [Progress & loading](../../componentes/progress-indicators/index.md): `LoadingIndicatorHandle`, `LoadingIndicatorOptions`, `PullToRefreshHandle`, `PullToRefreshOptions`
- [Shapes](../../estilos/formas/index.md): `M3EShapeData`, `M3EShapeName`
- [Forms](../formularios/index.md): `Mask`
- [Text fields](../../componentes/text-fields/index.md): `MaskedFieldDetail`, `MaskedFieldHandle`, `MaskedFieldOptions`, `NumberFieldDetail`, `NumberFieldHandle`, `NumberFieldOptions`, `NumberLimits`
- [Navigation bar & rail](../../componentes/navigation-bar/index.md): `NavBarOptions`, `NavRailHandle`, `NavRailOptions`
- [Verification code](../../componentes/otp-input/index.md): `OtpInputDetail`, `OtpInputHandle`, `OtpInputOptions`
- [Breadcrumb & stepper](../../componentes/navigation-extras/index.md): `PaginatorDetail`, `PaginatorHandle`, `PaginatorOptions`, `PaginatorState`, `StepperDetail`, `StepperHandle`, `StepperOptions`, `TreeDetail`, `TreeHandle`, `TreeOpenDetail`, `TreeOptions`
- [Layouts](../../componentes/layout-containers/index.md): `ScrollbarHandle`, `ScrollbarOptions`, `SlideGroupOptions`, `SplitPaneDetail`, `SplitPaneHandle`, `SplitPaneOptions`
- [Search](../../componentes/search/index.md): `SearchViewDetail`, `SearchViewHandle`, `SearchViewInputDetail`, `SearchViewOptions`
- [Sliders](../../componentes/sliders/index.md): `SeekbarDetail`, `SeekbarOptions`, `SliderDetail`, `SliderHandle`, `SliderOptions`
- [Select](../../componentes/select/index.md): `SelectDetail`, `SelectHandle`, `SelectOptions`
- [Snackbar](../../componentes/snackbar/index.md): `SnackbarCloseReason`, `SnackbarOptions`
- [Tabs](../../componentes/tabs/index.md): `TabsDetail`, `TabsHandle`, `TabsOptions`
- [Toolbars](../../componentes/toolbars/index.md): `ToolbarOptions`
- [Tooltips](../../componentes/tooltips/index.md): `TooltipOptions`

## React and Vue

Both packages give the same names.

```ts
import { Button, Dialog } from '@moni-labs/ui-react';
```

```ts
import { Button, Dialog } from '@moni-labs/ui-vue';
```

- [Accordion & dividers](../../componentes/accordion-divider/index.md): `Accordion`, `Divider`
- [App bars](../../componentes/app-bars/index.md): `AppBar`
- [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md): `Avatar`, `AvatarGroup`, `Callout`, `EmptyState`, `Skeleton`
- [Badges](../../componentes/badges/index.md): `Badge`
- [Breadcrumb & stepper](../../componentes/navigation-extras/index.md): `Breadcrumb`, `BreadcrumbItem`, `Stepper`, `Tree`, `TreeItem`
- [Buttons](../../componentes/buttons/index.md): `Button`
- [Button groups](../../componentes/button-groups/index.md): `ButtonGroup`
- [Cards](../../componentes/cards/index.md): `Card`, `CardAction`, `CardActions`, `CardBody`, `CardMedia`
- [Carousel](../../componentes/carousel/index.md): `Carousel`, `CarouselCaption`, `CarouselItem`, `CarouselMedia`
- [Checkbox & radio](../../componentes/checkbox/index.md): `Checkbox`, `Fieldset`, `Radio`
- [Chips](../../componentes/chips/index.md): `Chip`, `ChipSet`
- [Snackbar](../../componentes/snackbar/index.md): `clearSnackbars`, `showSnackbar`
- [Combobox](../../componentes/combobox/index.md): `Combobox`, `ComboboxOption`
- [Command palette](../../componentes/command-palette/index.md): `CommandPalette`
- [Themes and configuration](../../empezar/temas/index.md): `configureMoni`, `LABELS_ES`
- [Dialogs](../../componentes/dialogs/index.md): `confirmDialog`, `Dialog`
- [Menus](../../componentes/menus/index.md): `ContextMenu`, `Menu`, `MenuDivider`, `MenuGroup`, `MenuItem`
- [Data table](../../componentes/data-table/index.md): `DataTable`, `Paginator`, `Table`
- [Date & time](../../componentes/date-time-pickers/index.md): `DateField`, `DatePicker`, `ScrollField`, `TimePicker`
- [Layouts](../../componentes/layout-containers/index.md): `DrawerContainer`, `Scrollbar`, `SlideGroup`, `SplitPane`
- [FABs](../../componentes/fabs/index.md): `Fab`
- [FAB menu](../../componentes/fab-menu/index.md): `FabMenu`, `FabMenuItem`
- [Icons](../../estilos/iconos/index.md): `Icon`, `registerIcons`
- [Icon buttons](../../componentes/icon-buttons/index.md): `IconButton`
- [Lists](../../componentes/lists/index.md): `List`, `ListExpand`, `ListItem`, `ListItemMedia`, `SwipeAction`, `SwipeReveal`
- [Progress & loading](../../componentes/progress-indicators/index.md): `LoadingIndicator`, `Progress`, `PullToRefresh`
- [Text fields](../../componentes/text-fields/index.md): `MaskedField`, `NumberField`, `TextField`
- [Select](../../componentes/select/index.md): `NativeSelect`, `Select`, `SelectOption`
- [Navigation bar & rail](../../componentes/navigation-bar/index.md): `NavBar`, `NavItem`, `NavRail`, `NavRailSection`
- [Navigation drawer](../../componentes/navigation-drawer/index.md): `NavDrawer`, `NavDrawerGroup`, `NavDrawerItem`
- [Verification code](../../componentes/otp-input/index.md): `OtpInput`
- [Search](../../componentes/search/index.md): `SearchBar`, `SearchView`
- [Sliders](../../componentes/sliders/index.md): `Seekbar`, `Slider`
- [Shapes](../../estilos/formas/index.md): `Shape`
- [Sheets](../../componentes/sheets/index.md): `Sheet`
- [Split buttons](../../componentes/split-buttons/index.md): `SplitButton`
- [Switch](../../componentes/switch/index.md): `Switch`
- [Tabs](../../componentes/tabs/index.md): `Tab`, `TabList`, `TabPanel`, `Tabs`
- [Toolbars](../../componentes/toolbars/index.md): `Toolbar`, `ToolbarGroup`
- [Tooltips](../../componentes/tooltips/index.md): `Tooltip`
- [React, Vue and others](../frameworks/index.md): `useEnhancer`

**Types**

- [Dialogs](../../componentes/dialogs/index.md): `ConfirmDialogOptions`
- [Data table](../../componentes/data-table/index.md): `DataTableColumn`, `DataTableDetail`, `DataTableState`
- [React, Vue and others](../frameworks/index.md): `ElementEvent`
- [Themes and configuration](../../empezar/temas/index.md): `MoniLabels`
- [Snackbar](../../componentes/snackbar/index.md): `SnackbarOptions`

## Tags

One function for each: `defineSlider()` registers `<mn-slider>`.

```js
import { defineSlider } from '@moni-labs/ui-elements';
```

- [Button groups](../../componentes/button-groups/index.md): `defineButtonGroup`
- [Carousel](../../componentes/carousel/index.md): `defineCarousel`
- [Chips](../../componentes/chips/index.md): `defineChipSet`
- [Combobox](../../componentes/combobox/index.md): `defineCombobox`
- [Command palette](../../componentes/command-palette/index.md): `defineCommandPalette`
- [Data table](../../componentes/data-table/index.md): `defineDataTable`
- [Date & time](../../componentes/date-time-pickers/index.md): `defineDateField`, `defineDatePicker`, `defineScrollField`, `defineTimePicker`
- [Web components](../web-components/index.md): `defineElements`, `ELEMENT_KEYS`
- [FAB menu](../../componentes/fab-menu/index.md): `defineFabMenu`
- [Icons](../../estilos/iconos/index.md): `defineIcon`
- [Progress & loading](../../componentes/progress-indicators/index.md): `defineLoadingIndicator`, `defineProgress`
- [Text fields](../../componentes/text-fields/index.md): `defineNumberField`
- [Verification code](../../componentes/otp-input/index.md): `defineOtpInput`
- [Sliders](../../componentes/sliders/index.md): `defineSeekbar`, `defineSlider`
- [Select](../../componentes/select/index.md): `defineSelect`
- [Shapes](../../estilos/formas/index.md): `defineShape`
- [Switch](../../componentes/switch/index.md): `defineSwitch`
- [Tabs](../../componentes/tabs/index.md): `defineTabs`
- [Tooltips](../../componentes/tooltips/index.md): `defineTooltip`

**Types**

- [Select](../../componentes/select/index.md): `Choice`, `MoniSelectElement`
- [Web components](../web-components/index.md): `DefineElementsOptions`, `DefineOptions`, `ElementKey`, `FormMembers`
- [Button groups](../../componentes/button-groups/index.md): `MoniButtonGroupElement`
- [Carousel](../../componentes/carousel/index.md): `MoniCarouselElement`
- [Chips](../../componentes/chips/index.md): `MoniChipSetElement`
- [Combobox](../../componentes/combobox/index.md): `MoniComboboxElement`
- [Command palette](../../componentes/command-palette/index.md): `MoniCommandPaletteElement`
- [Data table](../../componentes/data-table/index.md): `MoniDataTableElement`
- [Date & time](../../componentes/date-time-pickers/index.md): `MoniDateFieldElement`, `MoniDatePickerElement`, `MoniScrollFieldElement`, `MoniTimePickerElement`
- [FAB menu](../../componentes/fab-menu/index.md): `MoniFabMenuElement`
- [Icons](../../estilos/iconos/index.md): `MoniIconElement`
- [Progress & loading](../../componentes/progress-indicators/index.md): `MoniLoadingIndicatorElement`, `MoniProgressElement`
- [Text fields](../../componentes/text-fields/index.md): `MoniNumberFieldElement`
- [Verification code](../../componentes/otp-input/index.md): `MoniOtpInputElement`
- [Sliders](../../componentes/sliders/index.md): `MoniSeekbarElement`, `MoniSliderElement`
- [Shapes](../../estilos/formas/index.md): `MoniShapeElement`
- [Switch](../../componentes/switch/index.md): `MoniSwitchElement`
- [Tabs](../../componentes/tabs/index.md): `MoniTabsElement`
- [Tooltips](../../componentes/tooltips/index.md): `MoniTooltipElement`

## Themes

A whole palette from one color.

```js
import { applyTheme } from '@moni-labs/ui-theme';
```

- [Themes and configuration](../../empezar/temas/index.md): `applyTheme`, `defineThemeElement`, `extractSeedFromImage`, `extractSeedFromRgba`, `generateThemeCss`, `generateThemeTokens`, `THEME_VARIANTS`

**Types**

- [Themes and configuration](../../empezar/temas/index.md): `ApplyThemeOptions`, `MoniThemeElement`, `ThemeContrast`, `ThemeCssOptions`, `ThemeOptions`, `ThemeScheme`, `ThemeTokens`, `ThemeVariant`

## Icons

Icon packs, and the catalog of Material Symbols by name.

```js
import { registerIconPack, MEDIA_ICONS } from '@moni-labs/ui-icons';
```

- [Icons](../../estilos/iconos/index.md): `ACTION_ICONS`, `ALL_ICON_PACKS`, `COMMUNICATION_ICONS`, `FILE_ICONS`, `loadMaterialSymbols`, `MEDIA_ICONS`, `NAVIGATION_ICONS`, `registerAllIcons`, `registerIconifyCollection`, `registerIconPack`, `SOCIAL_COMMERCE_ICONS`, `STATUS_ICONS`

**Types**

- [Icons](../../estilos/iconos/index.md): `BuiltinPackIconName`, `IconifyCollection`, `IconifyIconData`, `MaterialSymbolsLoadOptions`

## Imported without names

They do their job when imported, or are a data file.

- `@moni-labs/ui/styles`: The styles. The other stylesheets are in [CSS](../estilos-css/index.md).
- `@moni-labs/ui/autoload`: Looks after all the HTML of the page, also the one that comes later. [JavaScript](../enhancers/index.md)
- `@moni-labs/ui-elements/autoload`: Registers each tag when it first appears. [Web components](../web-components/index.md)
- `@moni-labs/ui-elements/register`: Registers all 23 at once.
- `@moni-labs/ui-elements/register/slider`: Registers only that one, with the name of the one you want.
- `@moni-labs/ui/tokens/catalogue.json`: The names of every color and variant, for your own tools.
- `@moni-labs/ui/web-types.json`, `@moni-labs/ui/html-custom-data.json`, `@moni-labs/ui/css-custom-data.json`: The classes, the attributes and the variables, for your editor. [Editors and assistants](../mcp/index.md)
- `@moni-labs/ui-elements/web-types.json`, `@moni-labs/ui-elements/html-custom-data.json`, `@moni-labs/ui-elements/custom-elements.json`: The tags, for your editor and for other tools.

> `@moni-labs/ui/internal` and `@moni-labs/ui-elements/frameworks` are for the other Moni UI packages: they can change in any version.
