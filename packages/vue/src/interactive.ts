/** Interactive Vue components with full `v-model`, slot, and SSR support. */
import type { DataTableRow, DataTableState } from '@moni-labs/ui';
import * as parts from '@moni-labs/ui-elements/frameworks';
import type { DefineSetupFnComponent, InputHTMLAttributes, TextareaHTMLAttributes } from 'vue';
import { clientComponent } from './client.ts';
import type { CheckedModel, ChoiceModel, Fixed, Flexible, GivenModel, Model, OpenModel, SlotOptional, VueNode, Web } from './types.ts';

/* Actions */

/** A button with a second one beside it that opens more options. */
export const SplitButton = /* @__PURE__ */ clientComponent(parts.splitButton) as Fixed<
  SlotOptional<parts.SplitButtonProps<VueNode>, 'menu'>,
  'button'
>;
/** A floating button that opens a few actions. */
export const FabMenu = /* @__PURE__ */ clientComponent(parts.fabMenu) as Web<
  SlotOptional<parts.FabMenuContent<VueNode>, 'trigger'> & parts.FabMenuProps
>;
/** A bar with the actions of a screen. */
export const Toolbar = /* @__PURE__ */ clientComponent(parts.toolbar) as Fixed<parts.ToolbarProps, 'div'>;

/* Containment */

/** Pictures or cards that slide past. Supports `v-model` and `v-model:index`. */
export const Carousel = /* @__PURE__ */ clientComponent(parts.carousel) as Web<
  parts.CarouselContent & parts.CarouselProps,
  Model<number> & { 'onUpdate:index'?: ((value: number) => void) | undefined }
>;

/** A row that slides sideways, with an arrow at each end while there is more to see. */
export const SlideGroup = /* @__PURE__ */ clientComponent(parts.slideGroup) as Fixed<parts.SlideGroupProps, 'div'>;
/** Rows of the same kind. With `selectable` they are to choose from. Supports `v-model`, `v-model:value`, and `v-model:values`. */
export const List = /* @__PURE__ */ clientComponent(parts.list) as Flexible<parts.ListProps, 'div', ChoiceModel>;

/** A row that slides sideways to show its actions, which go in the slots `#leading` and `#trailing`. */
export const SwipeReveal = /* @__PURE__ */ clientComponent(parts.swipeReveal) as Fixed<parts.SwipeRevealProps<VueNode>, 'div'>;
/** Two panes with a divider that can be dragged. They go in the slots `#start` and `#end`. Supports `v-model` and `v-model:value`. */
export const SplitPane = /* @__PURE__ */ clientComponent(parts.splitPane) as Fixed<
  SlotOptional<parts.SplitPaneProps<VueNode>, 'start' | 'end'>,
  'div',
  Model<number> & { 'onUpdate:value'?: ((value: number) => void) | undefined }
>;
/** Pulls down a contained loading indicator from the top to refresh content. */
export const PullToRefresh = /* @__PURE__ */ clientComponent(parts.pullToRefresh) as Fixed<parts.PullToRefreshProps, 'div'>;
/** Scrollable container with a Material 3 interactive overlay scrollbar. */
export const Scrollbar = /* @__PURE__ */ clientComponent(parts.scrollbar) as Fixed<parts.ScrollbarProps, 'div'>;

/** A column of a `DataTable`. For anything but text in its cells, there is the slot `#cell-<key>="{ row }"`, or `render`. */
export type DataTableColumn<Row extends object = DataTableRow> = parts.TableColumn<Row, VueNode>;
/**
 * A table that sorts, searches, goes page by page, and lets the user choose rows and columns. Supports `v-model:state`.
 * What goes in a cell can come in a slot: `#cell-name="{ row }"`.
 */
export const DataTable = /* @__PURE__ */ clientComponent(parts.dataTable) as Fixed<
  // Each page knows the type of its rows
  parts.DataTableProps<any, VueNode>,
  'div',
  Model<Partial<DataTableState>> & { 'onUpdate:state'?: ((value: DataTableState) => void) | undefined }
>;
/** Goes through a long list, page by page. Supports `v-model`, `v-model:page`, and `v-model:pageSize`. */
export const Paginator = /* @__PURE__ */ clientComponent(parts.paginator) as Fixed<
  parts.PaginatorProps,
  'nav',
  Model<number> & {
    'onUpdate:page'?: ((value: number) => void) | undefined;
    'onUpdate:pageSize'?: ((value: number) => void) | undefined;
  }
>;

/* Navigation */

/** The bar at the top of a screen. With a `SearchBar` inside and no title, it is a search bar. */
export const AppBar = /* @__PURE__ */ clientComponent(parts.appBar) as Fixed<parts.AppBarProps<VueNode>, 'header'>;
/** The main places of an app, at the bottom of a phone. */
export const NavBar = /* @__PURE__ */ clientComponent(parts.navBar) as Fixed<parts.NavBarProps, 'nav'>;
/** The main places of an app, at the side of a wide screen. Supports `v-model` and `v-model:open`, to show it over the page. */
export const NavRail = /* @__PURE__ */ clientComponent(parts.navRail) as Fixed<parts.NavRailProps, 'dialog', OpenModel>;
/** Every place of an app in a panel at the side. Supports `v-model` and `v-model:open`. */
export const NavDrawer = /* @__PURE__ */ clientComponent(parts.navDrawer) as Fixed<parts.NavDrawerProps<VueNode>, 'dialog', OpenModel>;
/**
 * A screen with a drawer that sits beside the content where there is room, and over it where there is not. The drawer
 * goes in the slot `#drawer`. Supports `v-model` and `v-model:open`.
 */
export const DrawerContainer = /* @__PURE__ */ clientComponent(parts.drawerContainer) as Fixed<
  SlotOptional<parts.DrawerContainerProps<VueNode>, 'drawer'>,
  'div',
  OpenModel
>;
/** Things inside other things, like folders and files. Supports `v-model` and `v-model:value`. */
export const Tree = /* @__PURE__ */ clientComponent(parts.tree) as Fixed<
  parts.TreeProps,
  'ul',
  GivenModel<string>
>;

/* Inputs */

type TextFieldProps = parts.TextFieldProps<VueNode> &
  Omit<GivenModel<string | number>, 'onUpdate:value'> &
  Omit<InputHTMLAttributes & TextareaHTMLAttributes, keyof parts.TextFieldProps>;
/** A box to write in. With `multiline`, of several lines. Supports `v-model`. */
export const TextField = /* @__PURE__ */ clientComponent(parts.textField) as DefineSetupFnComponent<TextFieldProps>;
/** A box for a text with a shape: a phone, a card, the plate of a car. Supports `v-model`. */
export const MaskedField = /* @__PURE__ */ clientComponent(parts.maskedField) as Fixed<
  parts.MaskedFieldProps<VueNode>,
  'input',
  Model<string>
>;
/** A field for a number, which it shows as the language writes it. Supports `v-model` and `v-model:value`. */
export const NumberField = /* @__PURE__ */ clientComponent(parts.numberField) as Web<
  parts.NumberFieldContent<VueNode> & Omit<parts.NumberFieldProps, 'label' | 'helper' | 'variant' | 'buttons'>,
  Model<number | null> & { 'onUpdate:value'?: ((value: number | null) => void) | undefined }
>;
/** A field to choose one of a few options, with the list of the browser. Supports `v-model`. */
export const NativeSelect = /* @__PURE__ */ clientComponent(parts.nativeSelect) as Fixed<
  parts.NativeSelectProps<VueNode>,
  'select',
  Omit<GivenModel<string>, 'onUpdate:value'>
>;
/** A field that opens a list to choose one option. Supports `v-model` and `v-model:value`. */
export const Select = /* @__PURE__ */ clientComponent(parts.select) as Web<
  parts.SelectContent<VueNode> & Omit<parts.SelectProps, 'label' | 'helper' | 'variant' | 'options'>,
  GivenModel<string>
>;
/** A text field with a list to choose from. Supports `v-model`, `v-model:value`, and `v-model:values`. */
export const Combobox = /* @__PURE__ */ clientComponent(parts.combobox) as Web<
  parts.ComboboxContent<VueNode> & Omit<parts.ComboboxProps, 'label' | 'helper' | 'variant' | 'options' | 'clearable'>,
  ChoiceModel
>;
/** A field to write a date in, or to choose it in a calendar. Supports `v-model`, `v-model:value`, `v-model:valueStart`, and `v-model:valueEnd`. */
export const DateField = /* @__PURE__ */ clientComponent(parts.dateField) as Web<
  parts.DateFieldContent<VueNode> & Omit<parts.DateFieldProps, 'label' | 'helper' | 'variant' | 'clearable'>,
  Model<string> & {
    'onUpdate:value'?: ((value: string) => void) | undefined;
    'onUpdate:valueStart'?: ((value: string) => void) | undefined;
    'onUpdate:valueEnd'?: ((value: string) => void) | undefined;
  }
>;
/** One box for each character of a code that arrives by message, or of a PIN. Supports `v-model`. */
export const OtpInput = /* @__PURE__ */ clientComponent(parts.otpInput) as Web<
  parts.OtpInputContent & parts.OtpInputProps,
  Model<string> & { 'onUpdate:value'?: ((value: string) => void) | undefined }
>;
/** A box to look for something, over the page, with the results under it. Supports `v-model`, `v-model:open`, and `v-model:value`. */
export const SearchView = /* @__PURE__ */ clientComponent(parts.searchView) as Fixed<
  SlotOptional<parts.SearchViewProps<VueNode>, 'open'>,
  'dialog',
  OpenModel & { 'onUpdate:value'?: ((value: string) => void) | undefined }
>;
/** Something that can be on or off, on its own. Supports `v-model`, also with a list that several of them share. */
export const Checkbox = /* @__PURE__ */ clientComponent(parts.checkbox) as Fixed<
  parts.CheckboxProps,
  'input',
  CheckedModel
>;

/* Menus, tooltips and dialogs */

/** Options that open from a button. It closes once one is chosen. */
export const Menu = /* @__PURE__ */ clientComponent(parts.menu) as Fixed<parts.MenuProps<VueNode>, 'div'>;
/** An area with a menu of its own, in the slot `#menu`: with the right button, with press and hold, or with Shift + F10. */
export const ContextMenu = /* @__PURE__ */ clientComponent(parts.contextMenu) as Flexible<
  SlotOptional<parts.ContextMenuProps<VueNode>, 'menu'>,
  'div'
>;
/** What a control does, on hover, on focus or on press and hold. */
export const Tooltip = /* @__PURE__ */ clientComponent(parts.tooltip) as Web<parts.TooltipContent<VueNode> & parts.TooltipProps>;
/** A question or a task over the page. Supports `v-model` and `v-model:open`. */
export const Dialog = /* @__PURE__ */ clientComponent(parts.dialog) as Fixed<SlotOptional<parts.DialogProps<VueNode>, 'open'>, 'dialog', OpenModel>;
/** A panel that comes from an edge of the screen. Supports `v-model` and `v-model:open`. */
export const Sheet = /* @__PURE__ */ clientComponent(parts.sheet) as Fixed<SlotOptional<parts.SheetProps<VueNode>, 'open'>, 'dialog', OpenModel>;
