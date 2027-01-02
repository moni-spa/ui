'use client';

/** Components with behavior. In server components they are the border with the browser. */
import type { DataTableRow } from '@moni-labs/ui';
import type {
  MoniCarouselElement,
  MoniComboboxElement,
  MoniDateFieldElement,
  MoniFabMenuElement,
  MoniNumberFieldElement,
  MoniOtpInputElement,
  MoniSelectElement,
  MoniTooltipElement,
} from '@moni-labs/ui-elements';
import * as parts from '@moni-labs/ui-elements/frameworks';
import type { ComponentPropsWithRef, ReactElement, ReactNode } from 'react';
import { clientComponent } from './client.ts';
import type { Drawn, Fixed, Flexible, Web, With } from './types.ts';

/* Actions */

/** A button with a second one beside it that opens more options. */
export const SplitButton = /* @__PURE__ */ clientComponent(parts.splitButton) as Fixed<parts.SplitButtonProps<ReactNode>, 'button'>;
/** A floating button that opens a few actions. */
export const FabMenu = /* @__PURE__ */ clientComponent(parts.fabMenu) as Web<
  parts.FabMenuContent<ReactNode> & parts.FabMenuProps,
  MoniFabMenuElement
>;
/** A bar with the actions of a screen. */
export const Toolbar = /* @__PURE__ */ clientComponent(parts.toolbar) as Fixed<parts.ToolbarProps, 'div'>;

/* Containment */

/** Pictures or cards that slide past. */
export const Carousel = /* @__PURE__ */ clientComponent(parts.carousel) as Web<
  parts.CarouselContent & parts.CarouselProps,
  MoniCarouselElement
>;

/** A row that slides sideways, with an arrow at each end while there is more to see. */
export const SlideGroup = /* @__PURE__ */ clientComponent(parts.slideGroup) as Fixed<parts.SlideGroupProps, 'div'>;
/** Rows of the same kind. With `selectable` they are to choose from. */
export const List = /* @__PURE__ */ clientComponent(parts.list) as Flexible<parts.ListProps, 'div'>;
/** A row that slides sideways to show its actions. */
export const SwipeReveal = /* @__PURE__ */ clientComponent(parts.swipeReveal) as Fixed<parts.SwipeRevealProps<ReactNode>, 'div'>;
/** Two panes with a divider that can be dragged. */
export const SplitPane = /* @__PURE__ */ clientComponent(parts.splitPane) as Fixed<parts.SplitPaneProps<ReactNode>, 'div'>;
/** Pulls down a contained loading indicator from the top to refresh content. */
export const PullToRefresh = /* @__PURE__ */ clientComponent(parts.pullToRefresh) as Fixed<parts.PullToRefreshProps, 'div'>;
/** Scrollable container with a Material 3 interactive overlay scrollbar. */
export const Scrollbar = /* @__PURE__ */ clientComponent(parts.scrollbar) as Fixed<parts.ScrollbarProps, 'div'>;

/** A column of a `DataTable`. `render` gives what goes in each cell. */
export type DataTableColumn<Row extends object = DataTableRow> = parts.TableColumn<Row, ReactNode>;
type DataTableComponent = {
  <Row extends object = DataTableRow>(props: With<parts.DataTableProps<Row, ReactNode>, ComponentPropsWithRef<'div'>>): Drawn;
  displayName?: string;
};
/** A table that sorts, searches, goes page by page, and lets the user choose rows and columns. */
export const DataTable = /* @__PURE__ */ clientComponent(parts.dataTable) as DataTableComponent;
/** Goes through a long list, page by page. */
export const Paginator = /* @__PURE__ */ clientComponent(parts.paginator) as Fixed<parts.PaginatorProps, 'nav'>;

/* Navigation */

/** The bar at the top of a screen. With a `SearchBar` inside and no title, it is a search bar. */
export const AppBar = /* @__PURE__ */ clientComponent(parts.appBar) as Fixed<parts.AppBarProps<ReactNode>, 'header'>;
/** The main places of an app, at the bottom of a phone. */
export const NavBar = /* @__PURE__ */ clientComponent(parts.navBar) as Fixed<parts.NavBarProps, 'nav'>;
/** The main places of an app, at the side of a wide screen. With `open` it goes over the page, and `onClose` says that it has closed. */
export const NavRail = /* @__PURE__ */ clientComponent(parts.navRail) as Fixed<parts.NavRailProps, 'dialog'>;
/** Every place of an app in a panel at the side. With `open` it goes over the page, and `onClose` says that it has closed. */
export const NavDrawer = /* @__PURE__ */ clientComponent(parts.navDrawer) as Fixed<parts.NavDrawerProps<ReactNode>, 'dialog'>;
/** A screen with a drawer that sits beside the content where there is room, and over it where there is not. */
export const DrawerContainer = /* @__PURE__ */ clientComponent(parts.drawerContainer) as Fixed<
  parts.DrawerContainerProps<ReactNode>,
  'div'
>;
/** Things inside other things, like folders and files. */
export const Tree = /* @__PURE__ */ clientComponent(parts.tree) as Fixed<parts.TreeProps, 'ul'>;

/* Inputs */

type TextFieldComponent = {
  (
    props: Omit<parts.TextFieldProps<ReactNode>, 'multiline'> &
      (
        | ({ multiline: true } & Omit<ComponentPropsWithRef<'textarea'>, keyof parts.TextFieldProps>)
        | ({
            /** For a long text, in several lines. */
            multiline?: false | undefined;
          } & Omit<ComponentPropsWithRef<'input'>, keyof parts.TextFieldProps>)
      ),
  ): ReactElement | null;
  displayName?: string;
};
/** A box to write in. With `multiline`, of several lines. */
export const TextField = /* @__PURE__ */ clientComponent(parts.textField) as TextFieldComponent;
/** A box for a text with a shape: a phone, a card, the plate of a car. */
export const MaskedField = /* @__PURE__ */ clientComponent(parts.maskedField) as Fixed<parts.MaskedFieldProps<ReactNode>, 'input'>;
/** A field for a number, which it shows as the language writes it. */
export const NumberField = /* @__PURE__ */ clientComponent(parts.numberField) as Web<
  parts.NumberFieldContent<ReactNode> & Omit<parts.NumberFieldProps, 'label' | 'helper' | 'variant' | 'buttons'>,
  MoniNumberFieldElement
>;
/** A field to choose one of a few options, with the list of the browser. */
export const NativeSelect = /* @__PURE__ */ clientComponent(parts.nativeSelect) as Fixed<parts.NativeSelectProps<ReactNode>, 'select'>;
/** A field that opens a list to choose one option. */
export const Select = /* @__PURE__ */ clientComponent(parts.select) as Web<
  parts.SelectContent<ReactNode> & Omit<parts.SelectProps, 'label' | 'helper' | 'variant' | 'options'>,
  MoniSelectElement
>;
/** A text field with a list to choose from. */
export const Combobox = /* @__PURE__ */ clientComponent(parts.combobox) as Web<
  parts.ComboboxContent<ReactNode> & Omit<parts.ComboboxProps, 'label' | 'helper' | 'variant' | 'options' | 'clearable'>,
  MoniComboboxElement
>;
/** A field to write a date in, or to choose it in the calendar that its button opens. */
export const DateField = /* @__PURE__ */ clientComponent(parts.dateField) as Web<
  parts.DateFieldContent<ReactNode> & Omit<parts.DateFieldProps, 'label' | 'helper' | 'variant' | 'clearable'>,
  MoniDateFieldElement
>;
/** One box for each character of a code that arrives by message, or of a PIN. */
export const OtpInput = /* @__PURE__ */ clientComponent(parts.otpInput) as Web<
  parts.OtpInputContent & parts.OtpInputProps,
  MoniOtpInputElement
>;
/** A box to look for something, over the page, with the results under it. `onClose` says that it has closed. */
export const SearchView = /* @__PURE__ */ clientComponent(parts.searchView) as Fixed<parts.SearchViewProps<ReactNode>, 'dialog'>;
/** Something that can be on or off, on its own. Its text goes inside. */
export const Checkbox = /* @__PURE__ */ clientComponent(parts.checkbox) as Fixed<parts.CheckboxProps, 'input'>;

/* Menus, tooltips and dialogs */

/** Options that open from a button. It closes once one is chosen. */
export const Menu = /* @__PURE__ */ clientComponent(parts.menu) as Fixed<parts.MenuProps<ReactNode>, 'div'>;
/** An area with a menu of its own: with the right button, with press and hold, or with Shift + F10. */
export const ContextMenu = /* @__PURE__ */ clientComponent(parts.contextMenu) as Flexible<parts.ContextMenuProps<ReactNode>, 'div'>;
/** What a control does, on hover, on focus or on press and hold. */
export const Tooltip = /* @__PURE__ */ clientComponent(parts.tooltip) as Web<
  parts.TooltipContent<ReactNode> & parts.TooltipProps,
  MoniTooltipElement
>;
/** A question or a task over the page, which waits until it is done. `onClose` says that it has closed. */
export const Dialog = /* @__PURE__ */ clientComponent(parts.dialog) as Fixed<parts.DialogProps<ReactNode>, 'dialog'>;
/** A panel that comes from an edge of the screen. `onClose` says that it has closed. */
export const Sheet = /* @__PURE__ */ clientComponent(parts.sheet) as Fixed<parts.SheetProps<ReactNode>, 'dialog'>;
