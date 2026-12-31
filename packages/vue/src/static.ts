/** Components without behavior: HTML and styles, ready for server rendering. */
import * as parts from '@moni-labs/ui-elements/frameworks';
import { component } from './draw.ts';
import type { CheckedModel, Fixed, Flexible, GivenModel, Model, Press, SlotOptional, VueNode } from './types.ts';

type Plain = object;

/* Icons */

/** An icon, drawn right in the page. */
export const Icon = /* @__PURE__ */ component(parts.icon) as Fixed<parts.IconProps, 'svg'>;
/** One of the 35 expressive shapes. What is inside is cut out with it. */
export const Shape = /* @__PURE__ */ component(parts.shape) as Flexible<parts.ShapeProps, 'span'>;

/* Actions */

/** A button, or a link that looks like one. */
export const Button = /* @__PURE__ */ component(parts.button) as Press<parts.ButtonProps>;
/** A button with only an icon inside. */
export const IconButton = /* @__PURE__ */ component(parts.iconButton) as Press<parts.IconButtonProps>;
/** The floating button of a screen. With text inside, it is the wide one. */
export const Fab = /* @__PURE__ */ component(parts.fab) as Press<parts.FabProps<VueNode>>;
/** One of the actions of a `FabMenu`. */
export const FabMenuItem = /* @__PURE__ */ component(parts.fabMenuItem) as Press<parts.FabMenuItemProps>;
/** Actions of a `Toolbar` that go together. */
export const ToolbarGroup = /* @__PURE__ */ component(parts.toolbarGroup) as Flexible<Plain, 'div'>;

/* Containment */

/** A box with everything about one thing. */
export const Card = /* @__PURE__ */ component(parts.card) as Flexible<parts.CardProps, 'div'>;
/** The picture of a card, from edge to edge. Without `src`, it holds whatever goes inside. */
export const CardMedia = /* @__PURE__ */ component(parts.cardMedia) as Flexible<parts.MediaProps, 'img'>;
/** The text of a card. */
export const CardBody = /* @__PURE__ */ component(parts.cardBody) as Flexible<Plain, 'div'>;
/** The buttons of a card. */
export const CardActions = /* @__PURE__ */ component(parts.cardActions) as Flexible<parts.CardActionsProps, 'div'>;
/** Covers a card, so that all of it is a button or a link. */
export const CardAction = /* @__PURE__ */ component(parts.cardAction) as Press<parts.CardActionProps>;
/** A small option: a filter, a suggestion or something that was added. */
export const Chip = /* @__PURE__ */ component(parts.chip) as Press<parts.ChipProps<VueNode>>;
/**
 * A notice over an icon or a photo. It is not read aloud: whatever it says also has to be in the text of the
 * control.
 */
export const Badge = /* @__PURE__ */ component(parts.badge) as Fixed<parts.BadgeProps<VueNode>, 'span'>;
/** The photo or the initials of someone. */
export const Avatar = /* @__PURE__ */ component(parts.avatar) as Flexible<parts.AvatarProps, 'span'>;
/** Several avatars, each one over part of the one before. */
export const AvatarGroup = /* @__PURE__ */ component(parts.avatarGroup) as Flexible<Plain, 'div'>;
/** A notice inside the page, next to what it is about. */
export const Callout = /* @__PURE__ */ component(parts.callout) as Flexible<parts.CalloutProps<VueNode>, 'div'>;
/** Holds the place of something that is still loading. */
export const Skeleton = /* @__PURE__ */ component(parts.skeleton) as Fixed<parts.SkeletonProps, 'span'>;
/** A thin line between two things. */
export const Divider = /* @__PURE__ */ component(parts.divider) as Fixed<parts.DividerProps, 'hr'>;
/** A title that opens and closes its text. Several with the same `name` only leave one open. */
export const Accordion = /* @__PURE__ */ component(parts.accordion) as Fixed<SlotOptional<parts.AccordionProps<VueNode>, 'summary'>, 'details'>;
/** A row of a list. Its title goes inside. */
export const ListItem = /* @__PURE__ */ component(parts.listItem) as Press<parts.ListItemProps<VueNode>>;
/** A row that opens more rows under it. Several with the same `name` only leave one open. */
export const ListExpand = /* @__PURE__ */ component(parts.listExpand) as Fixed<SlotOptional<parts.ListExpandProps<VueNode>, 'summary'>, 'details'>;
/** One of the actions of a `SwipeReveal`. */
export const SwipeAction = /* @__PURE__ */ component(parts.swipeAction) as Fixed<parts.SwipeActionProps, 'button'>;
/** The photo of a row. */
export const ListItemMedia = /* @__PURE__ */ component(parts.listItemMedia) as Flexible<parts.MediaProps, 'img'>;
/** One of the things that slide past in a `Carousel`. */
export const CarouselItem = /* @__PURE__ */ component(parts.carouselItem) as Press<parts.CarouselItemProps>;
/** The picture of a `CarouselItem`. */
export const CarouselMedia = /* @__PURE__ */ component(parts.carouselMedia) as Flexible<parts.MediaProps, 'img'>;
/** The text over the picture of a `CarouselItem`. */
export const CarouselCaption = /* @__PURE__ */ component(parts.carouselCaption) as Flexible<Plain, 'div'>;
/** A table that slides sideways when it does not fit. `<thead>` and `<tbody>` go inside. */
export const Table = /* @__PURE__ */ component(parts.table) as Fixed<parts.TableProps, 'table'>;
/** What shows where there is nothing yet. */
export const EmptyState = /* @__PURE__ */ component(parts.emptyState) as Fixed<parts.EmptyStateProps<VueNode>, 'div'>;

/* Navigation */

/** Title of a group of places. It only shows while the rail is wide. */
export const NavRailSection = /* @__PURE__ */ component(parts.navRailSection) as Flexible<Plain, 'span'>;
/** A place in a `NavBar` or a `NavRail`. Its name goes inside. */
export const NavItem = /* @__PURE__ */ component(parts.navItem) as Press<SlotOptional<parts.NavItemProps<VueNode>, 'icon'>>;
/** A place in a `NavDrawer`. Its name goes inside. */
export const NavDrawerItem = /* @__PURE__ */ component(parts.navDrawerItem) as Press<parts.NavDrawerItemProps<VueNode>>;
/** Places of a `NavDrawer` that open and close together. */
export const NavDrawerGroup = /* @__PURE__ */ component(parts.navDrawerGroup) as Fixed<SlotOptional<parts.NavDrawerGroupProps<VueNode>, 'summary'>, 'details'>;
/** The way to where the user is. */
export const Breadcrumb = /* @__PURE__ */ component(parts.breadcrumb) as Fixed<parts.BreadcrumbProps, 'nav'>;
/** One of the steps of the way. */
export const BreadcrumbItem = /* @__PURE__ */ component(parts.breadcrumbItem) as Flexible<parts.BreadcrumbItemProps, 'a'>;
/** One of the things of a `Tree`. The ones of its branch go inside. */
export const TreeItem = /* @__PURE__ */ component(parts.treeItem) as Fixed<SlotOptional<parts.TreeItemProps<VueNode>, 'label'>, 'li'>;
/** The steps of something long, and which ones are done. */
export const Stepper = /* @__PURE__ */ component(parts.stepper) as Fixed<parts.StepperProps, 'ol'>;

/* Inputs */

/** One option of several. Supports `v-model` across a radio group. */
export const Radio = /* @__PURE__ */ component(parts.radio) as Fixed<
  parts.RadioProps,
  'input',
  Omit<GivenModel<string | number | boolean>, 'onUpdate:value'>
>;
/** Turns one thing on or off, right away. Supports `v-model`, also with a list that several of them share. */
export const Switch = /* @__PURE__ */ component(parts.switchPart) as Fixed<
  parts.SwitchProps,
  'input',
  CheckedModel
>;
/** Controls that answer the same question. */
export const Fieldset = /* @__PURE__ */ component(parts.fieldset) as Fixed<SlotOptional<parts.FieldsetProps<VueNode>, 'legend'>, 'fieldset'>;
/** A box to look for something. Supports `v-model`. */
export const SearchBar = /* @__PURE__ */ component(parts.searchBar) as Fixed<parts.SearchBarProps<VueNode>, 'input', Model<string>>;
/** One of the options of a `Combobox`. */
export const ComboboxOption = /* @__PURE__ */ component(parts.comboboxOption) as Fixed<parts.OptionProps, 'div'>;
/** One of the options of a `Select`. */
export const SelectOption = /* @__PURE__ */ component(parts.selectOption) as Fixed<parts.OptionProps, 'div'>;

/* Menus */

/** One of the options of a `Menu`. */
export const MenuItem = /* @__PURE__ */ component(parts.menuItem) as Press<parts.MenuItemProps<VueNode>>;
/** Options that go together, on a surface of their own. */
export const MenuGroup = /* @__PURE__ */ component(parts.menuGroup) as Fixed<parts.MenuGroupProps, 'div'>;
/** A line between two options. */
export const MenuDivider = /* @__PURE__ */ component(parts.menuDivider) as Fixed<Plain, 'hr'>;
