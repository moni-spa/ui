/**
 * The HTML of each component, written once for every framework: which props it has, where each one goes and
 * what it needs to work. React and Vue draw them with their own nodes.
 */
import {
  type BottomSheetDetail,
  type ComponentDefaults,
  type ContextMenuDetail,
  dataAttr,
  type DataTableDetail,
  type DataTableRow,
  type DataTableState,
  getIconPath,
  type ListDetail,
  type ListReorderDetail,
  type M3EShapeName,
  type OpenDetail,
  type PaginatorDetail,
  type SearchViewDetail,
  type SearchViewInputDetail,
  sel,
  type SheetDetent,
  type SideSheetDetail,
  type SplitPaneDetail,
  type StepperDetail,
  type SwipeActionDetail,
  type SwipeDismissDetail,
  type SwipeRevealDetail,
  type TreeDetail,
  type TreeOpenDetail,
} from '@moni-labs/ui';
import {
  emitValue,
  getComponentDefaults,
  getLabels,
  ICON_ADD,
  ICON_CALENDAR,
  ICON_CHECK,
  ICON_CLOSE,
  ICON_COLUMNS,
  ICON_DOWN,
  ICON_DROP,
  ICON_NEXT,
  ICON_PREV,
  ICON_REMOVE,
  ICON_SEARCH,
  ICON_SORT,
  nextSort,
  pageCountOf,
  pageNumbers,
  requestClose,
  resized,
  sizesOf,
  toggled,
  valueOf,
} from '@moni-labs/ui/internal';
import { type Choice, choices } from '../options.ts';
import type { ElementBinding, ElementEvent } from './bind.ts';
import {
  carouselBinding,
  comboboxBinding,
  dateFieldBinding,
  fabMenuBinding,
  numberFieldBinding,
  otpInputBinding,
  selectBinding,
  tooltipBinding,
} from './generated.ts';
import * as live from './live.ts';
import { type KeptTable, startTable, type TableColumn, tableOf } from './table.ts';

/** What can go inside: each framework has its own type of node. */
export type Content = unknown;

/** Heights that the buttons share, from 32 to 136 px. */
export type Size = 'xs' | 's' | 'm' | 'l' | 'xl';

export interface NodeAttributes {
  /** Classes without the prefix, separated by spaces: `list-item-body`. */
  class?: string | undefined;
  /** Written as `data-mn-*`. What is off or missing is not written. */
  data?: Readonly<Record<string, string | number | boolean | null | undefined>>;
  /** Takes the `ref` and everything else that the page writes on the component: `id`, `onClick`, `aria-label`… */
  main?: boolean;
  /** Takes the `class` and the `style` that the page writes, in a part that is `boxed`. */
  box?: boolean;
  style?: Readonly<Record<string, string | number>>;
  /** As in HTML: `for`, `popovertarget`, `aria-pressed`… */
  [attribute: string]: unknown;
}

/** How a framework creates its nodes. */
export interface Draw {
  (tag: string | ElementBinding, attributes: NodeAttributes, ...children: Content[]): Content;
  /** Another component. */
  part<Props extends object>(part: Part<Props>, props: NoInfer<Props> & Record<string, unknown>, ...children: Content[]): Content;
  /** Several nodes, one after another. */
  group(...nodes: Content[]): Content;
  /** The same node with something else written on it. */
  extend(node: Content, attributes: Readonly<Record<string, unknown>>): Content;
  /** For a busy control not to be pressed, not even with the keyboard. It draws nothing. */
  busy(): Content;
  /** What the page writes on it for its main node, such as its `value`: the one it has now, or the first one. */
  given: Readonly<Record<string, unknown>>;
}

export interface Part<Props extends object = object> {
  /** `ListItem` */
  name: string;
  /** Props with a text or a number. */
  text?: ReadonlyArray<keyof Props & string>;
  /** Props that are only on or off. */
  flags?: ReadonlyArray<keyof Props & string>;
  /** Props with lists. */
  objects?: ReadonlyArray<keyof Props & string>;
  /** Events of its own, besides the ones of the browser: `detentchange` for `onDetentChange`. */
  events?: readonly string[];
  /** Props that hold content. In Vue they are also slots. */
  slots?: ReadonlyArray<keyof Props & string>;
  /** Where the defaults of `configureMoni` are. */
  defaults?: keyof ComponentDefaults;
  /** The `class` and the `style` of the page do not go to the main node, but to the one around it. */
  boxed?: boolean;
  /** Uses an `id` to tie its pieces together. */
  ids?: boolean;
  /** What `v-model` ties to, and with which event. */
  model?: 'value' | 'checked' | 'open';
  /**
   * Props that `v-model:<prop>` ties to, read from the detail of `change`. Without a `model`, the first one is also the
   * plain `v-model`, or `values` when the page works with a list.
   */
  models?: Partial<Record<keyof Props & string, (detail: never) => unknown>>;
  /** The event that the `models` are read from, when it is not `change`. */
  modelsOn?: string;
  /** In Vue, each cell has a slot: `#cell-name="{ row }"`. */
  cells?: boolean;
  /** What it keeps by itself between one time and the next, to start with. */
  remember?(props: Props): unknown;
  draw(h: Draw, props: Props & { children?: Content }, id: string, memory: live.Memory<never>): Content;
  /** Makes it work once it is in the page. Without it, the component needs no JavaScript in the browser. */
  live?: live.Live<Props>;
}

/** Whether there is something to draw. A list of the page can be empty. */
const some = (content: Content): boolean =>
  Array.isArray(content) ? content.some(some) : content !== undefined && content !== null && content !== false && content !== '';

/** The defaults of the page, under what each component says. */
export const withDefaults = <Props extends object>(part: Part<Props>, props: Props): Props =>
  part.defaults ? { ...(getComponentDefaults(part.defaults) as Partial<Props>), ...props } : props;

// No part is made by a function: a bundler cannot leave out what comes from a call

/** For the controls of its own: only the event of the component goes further up. */
const hush = (event: Event) => event.stopPropagation();

/** A box with a class, and little else. */
const box = (h: Draw, props: { children?: Content }, className: string, tag = 'div') =>
  h(tag, { main: true, class: className }, props.children);

/** An icon of 24 × 24 as an `<svg>`. */
const svg = (h: Draw, path: string | undefined, attributes: NodeAttributes = {}) =>
  h(
    'svg',
    { viewBox: '0 0 24 24', width: 24, height: 24, fill: 'currentColor', 'aria-hidden': 'true', ...attributes },
    path && h('path', { d: path }),
  );

const ICON_BACK = 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z';

/* ------------------------------------------------------------------------------------------- Icons */

export interface IconProps {
  /** Name of a registered icon. */
  name?: string | undefined;
  /** The drawing itself, for a 24 × 24 box. It needs no registration, and only that icon travels. */
  path?: string | undefined;
  /** Pixels on each side. By default, 24. */
  size?: number | undefined;
  /** Text for screen readers. Without it the icon is only decoration. */
  label?: string | undefined;
  /** Looks the other way in languages that are written from right to left. */
  flipRtl?: boolean | undefined;
}
/** An icon, drawn right in the page. */
export const icon: Part<IconProps> = {
  name: 'Icon',
  text: ['name', 'path', 'size', 'label'],
  flags: ['flipRtl'],
  draw: (h, p) =>
    svg(h, p.path ?? (p.name && getIconPath(p.name)), {
      main: true,
      width: p.size ?? 24,
      height: p.size ?? 24,
      style: { flexShrink: 0 },
      data: { 'flip-rtl': p.flipRtl },
      ...(p.label ? { role: 'img', 'aria-label': p.label, 'aria-hidden': undefined } : {}),
    }),
};

export interface ShapeProps {
  /** Name of the shape. By default, `soft-burst`. */
  shape?: M3EShapeName | undefined;
  /** Any CSS length. */
  size?: string | undefined;
  /** Turns slowly. */
  spin?: boolean | undefined;
}
/** One of the 35 expressive shapes. What is inside is cut out with it. */
export const shape: Part<ShapeProps> = {
  name: 'Shape',
  text: ['shape', 'size'],
  flags: ['spin'],
  draw: (h, p) =>
    h(
      'span',
      {
        main: true,
        class: p.spin ? 'shape shape-spin' : 'shape',
        data: { shape: p.shape ?? 'soft-burst' },
        style: p.size ? { '--_size': p.size } : {},
      },
      p.children,
    ),
};

/* ----------------------------------------------------------------------------------------- Actions */

/** What everything that can be pressed has. */
export interface Pressable {
  /** Makes it a link. */
  href?: string | undefined;
  /** It shows, but cannot be pressed. */
  disabled?: boolean | undefined;
}
const tagOf = (p: Pressable) => (p.href === undefined ? 'button' : 'a');
const pressable = (p: Pressable) => {
  if (p.href === undefined) return { type: 'button', disabled: p.disabled || undefined };
  // A link has no `disabled` of its own: without an address, it goes nowhere
  return p.disabled ? { role: 'link', 'aria-disabled': 'true' } : { href: p.href };
};

export interface ButtonProps extends Pressable {
  /** How much it stands out. By default, `filled`. */
  variant?: 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text' | 'error' | undefined;
  /** Height: 32, 40, 56, 96 or 136 px. By default, `s`. */
  size?: Size | undefined;
  /** Corners at rest. */
  shape?: 'round' | 'square' | undefined;
  /** Motion curve for corner morphing: `effects` matches Compose without bounce. */
  shapeMotion?: 'spatial' | 'effects' | undefined;
  /** With it, the button stays pressed or released, and says so. */
  pressed?: boolean | undefined;
  /** Something is on its way: it shows the loading indicator and takes no more clicks. */
  loading?: boolean | undefined;
}

/** A button, or a link that looks like one. */
export const button: Part<ButtonProps> = {
  name: 'Button',
  text: ['variant', 'size', 'shape', 'shapeMotion', 'href'],
  flags: ['disabled', 'pressed', 'loading'],
  defaults: 'button',
  draw: (h, p) =>
    h(
      tagOf(p),
      {
        main: true,
        class: 'button',
        data: { variant: p.variant, size: p.size, shape: p.shape, 'shape-motion': p.shapeMotion },
        ...pressable(p),
        'aria-pressed': p.pressed,
        'aria-busy': p.loading || undefined,
      },
      p.children,
      ...(p.loading ? [h.busy()] : []),
    ),
};

export interface IconButtonProps extends Pressable {
  /** What it does, for screen readers. */
  label: string;
  /** How much it stands out. By default, `standard`, without a background. */
  variant?: 'standard' | 'filled' | 'tonal' | 'outlined' | 'error' | undefined;
  /** Height: 32, 40, 56, 96 or 136 px. By default, `s`. */
  size?: Size | undefined;
  /** Narrower or wider than it is tall. */
  width?: 'narrow' | 'wide' | undefined;
  /** Corners at rest. */
  shape?: 'round' | 'square' | undefined;
  /** With it, the button stays pressed or released, and says so. */
  pressed?: boolean | undefined;
  /** Something is on its way: it shows the loading indicator and takes no more clicks. */
  loading?: boolean | undefined;
}
/** A button with only an icon inside. */
export const iconButton: Part<IconButtonProps> = {
  name: 'IconButton',
  text: ['label', 'variant', 'size', 'width', 'shape', 'href'],
  flags: ['disabled', 'pressed', 'loading'],
  draw: (h, p) =>
    h(
      tagOf(p),
      {
        main: true,
        class: 'button icon-button',
        data: { variant: p.variant, size: p.size, width: p.width, shape: p.shape },
        ...pressable(p),
        'aria-label': p.label,
        'aria-pressed': p.pressed,
        'aria-busy': p.loading || undefined,
      },
      p.children,
      ...(p.loading ? [h.busy()] : []),
    ),
};

export interface SplitButtonProps<Node = Content> {
  /** The items of its menu. */
  menu: Node;
  /** What the second button opens, for screen readers. */
  menuLabel: string;
  /** How much it stands out. By default, `filled`. */
  variant?: 'filled' | 'tonal' | 'elevated' | 'outlined' | undefined;
  /** Height: 32, 40, 56, 96 or 136 px. By default, `s`. */
  size?: Size | undefined;
}
/** A button with a second one beside it that opens more options. */
export const splitButton: Part<SplitButtonProps> = {
  name: 'SplitButton',
  boxed: true,
  text: ['menuLabel', 'variant', 'size'],
  slots: ['menu'],
  ids: true,
  live: live.splitButton,
  draw: (h, p, id) =>
    h.group(
      h(
        'div',
        { box: true, class: 'split-button', data: { variant: p.variant, size: p.size, manual: true } },
        h('button', { main: true, type: 'button', class: 'button' }, p.children),
        h(
          'button',
          {
            type: 'button',
            class: 'button',
            popovertarget: `${id}-menu`,
            'aria-haspopup': 'menu',
            'aria-expanded': 'false',
            'aria-label': p.menuLabel,
          },
          svg(h, ICON_DOWN),
        ),
      ),
      h('div', { id: `${id}-menu`, class: 'menu', popover: 'auto', role: 'menu', data: { placement: 'bottom-end', manual: true } }, p.menu),
    ),
};

export interface FabProps<Node = Content> extends Pressable {
  /** Its icon. The text goes inside, and may be missing. */
  icon?: Node;
  /** What it does, for screen readers. It is needed when there is no text. */
  label?: string | undefined;
  /** Its color, soft or solid. By default, `primary-container`. */
  variant?: 'primary-container' | 'secondary-container' | 'tertiary-container' | 'primary' | 'secondary' | 'tertiary' | undefined;
  /** Height: 56, 80 or 96 px. By default, `s`. */
  size?: 's' | 'm' | 'l' | undefined;
  /** Closer to the page, with less shadow. */
  lowered?: boolean | undefined;
  /** Hides the text and leaves the icon. */
  collapsed?: boolean | undefined;
}
/** The floating button of a screen. With text inside, it is the wide one. */
export const fab: Part<FabProps> = {
  name: 'Fab',
  text: ['label', 'variant', 'size', 'href'],
  flags: ['disabled', 'lowered', 'collapsed'],
  slots: ['icon'],
  draw: (h, p) =>
    h(
      tagOf(p),
      {
        main: true,
        class: 'fab',
        data: { variant: p.variant, size: p.size, lowered: p.lowered, collapsed: p.collapsed },
        ...pressable(p),
        'aria-label': p.label,
      },
      p.icon,
      some(p.children) && h('span', {}, p.children),
    ),
};

/** What goes in a `FabMenu`, besides its actions. */
export interface FabMenuContent<Node = Content> {
  /** The button that opens it: a `Fab`. */
  trigger: Node;
}
/** A floating button that opens a few actions. */
export const fabMenu: Part<FabMenuContent> = {
  name: 'FabMenu',
  slots: ['trigger'],
  draw: (h, p) =>
    h(fabMenuBinding, { main: true }, p.trigger, h('div', { class: 'fab-menu', popover: 'manual', role: 'menu' }, p.children)),
};

export type FabMenuItemProps = Pressable;
/** One of the actions of a floating menu. */
export const fabMenuItem: Part<FabMenuItemProps> = {
  name: 'FabMenuItem',
  text: ['href'],
  flags: ['disabled'],
  draw: (h, p) => h(tagOf(p), { main: true, class: 'fab-menu-item', ...pressable(p), role: 'menuitem' }, p.children),
};

export interface ToolbarProps {
  /** What its actions are for, for screen readers. */
  label: string;
  /** `vibrant` stands out more. */
  variant?: 'standard' | 'vibrant' | undefined;
  /** In a row or in a column. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** As wide as the page, at its edge, instead of floating. */
  docked?: boolean | undefined;
  /** Lower, with only the icons. */
  collapsed?: boolean | undefined;
  /** Without a shadow. */
  flat?: boolean | undefined;
  /** Leaves on scrolling down and comes back on scrolling up. */
  scrollExit?: boolean | undefined;
  /** `id` of what is scrolled. By default, the box around the toolbar that scrolls, or the page. */
  scrollTarget?: string | undefined;
  /** Side by which it leaves. By default, `bottom`. */
  exitDirection?: 'bottom' | 'top' | 'start' | 'end' | undefined;
  /** Collapses actions that do not fit into an automatic overflow menu. */
  overflow?: boolean | undefined;
  /** Accessible label for the overflow trigger button. */
  overflowLabel?: string | undefined;
}
/** A bar with the actions of a screen. */
export const toolbar: Part<ToolbarProps> = {
  name: 'Toolbar',
  text: ['label', 'variant', 'orientation', 'scrollTarget', 'exitDirection', 'overflowLabel'],
  flags: ['docked', 'collapsed', 'flat', 'scrollExit', 'overflow'],
  defaults: 'toolbar',
  live: live.toolbar,
  draw: (h, p) =>
    h(
      'div',
      {
        main: true,
        class: 'toolbar',
        role: 'toolbar',
        'aria-label': p.label,
        'aria-orientation': p.orientation,
        data: {
          variant: p.variant,
          orientation: p.orientation,
          docked: p.docked,
          collapsed: p.collapsed,
          flat: p.flat,
          'scroll-exit': p.scrollExit,
          'scroll-target': p.scrollTarget,
          'exit-direction': p.exitDirection,
          overflow: p.overflow,
          'overflow-label': p.overflowLabel,
          manual: true,
        },
      },
      p.children,
    ),
};
/** Actions of a toolbar that go together. */
export const toolbarGroup: Part = { name: 'ToolbarGroup', draw: (h, p) => box(h, p, 'toolbar-group') };

/* ------------------------------------------------------------------------------------- Containment */

export interface CardProps {
  /** With a shadow, with color or with a border. By default, `elevated`. */
  variant?: 'elevated' | 'filled' | 'outlined' | undefined;
  /** `horizontal` puts the picture beside the text. */
  orientation?: 'vertical' | 'horizontal' | undefined;
  /** It answers to the pointer. A card that is a link or a button, or that has a `CardAction`, does it on its own. */
  interactive?: boolean | undefined;
}
/** A box with everything about one thing. */
export const card: Part<CardProps> = {
  name: 'Card',
  text: ['variant', 'orientation'],
  flags: ['interactive'],
  defaults: 'card',
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'card', data: { variant: p.variant, orientation: p.orientation, interactive: p.interactive } },
      p.children,
    ),
};

export interface MediaProps {
  /** Address of the picture. Without it, it holds whatever goes inside. */
  src?: string | undefined;
  /** What the picture shows. Empty if it is only decoration. */
  alt?: string | undefined;
}
const MEDIA_TEXT = ['src', 'alt'] as const;
const media = (h: Draw, p: MediaProps & { children?: Content }, className: string) =>
  p.src === undefined ? box(h, p, className) : h('img', { main: true, class: className, src: p.src, alt: p.alt ?? '' });
/** The picture of a card, from edge to edge. */
export const cardMedia: Part<MediaProps> = { name: 'CardMedia', text: MEDIA_TEXT, draw: (h, p) => media(h, p, 'card-media') };
/** The text of a card. */
export const cardBody: Part = { name: 'CardBody', draw: (h, p) => box(h, p, 'card-body') };

export interface CardActionsProps {
  /** At the end of the row. */
  end?: boolean | undefined;
}
/** The buttons of a card. */
export const cardActions: Part<CardActionsProps> = {
  name: 'CardActions',
  flags: ['end'],
  draw: (h, p) => h('div', { main: true, class: 'card-actions', data: { end: p.end } }, p.children),
};

export interface CardActionProps extends Pressable {
  /** What it does or where it goes, for screen readers. */
  label: string;
  /** With it, the card can be chosen, and says whether it is. */
  pressed?: boolean | undefined;
}
/** Covers a card, so that all of it is a button or a link. */
export const cardAction: Part<CardActionProps> = {
  name: 'CardAction',
  text: ['label', 'href'],
  flags: ['disabled', 'pressed'],
  draw: (h, p) => h(tagOf(p), { main: true, class: 'card-action', 'aria-label': p.label, 'aria-pressed': p.pressed, ...pressable(p) }),
};

export interface ChipProps<Node = Content> extends Pressable {
  /** An icon or a photo before the text. */
  leading?: Node;
  /** What it stands for in a `ChipSet`. By default, its text. */
  value?: string | undefined;
  /** With it, the chip can be chosen, and says whether it is. */
  selected?: boolean | undefined;
  /** With color instead of a border. */
  variant?: 'filled' | 'tonal' | undefined;
  /** With a shadow. */
  elevated?: boolean | undefined;
  /** Adds a cross that takes it away. A `ChipSet` hears it as `onRemove`. */
  removable?: boolean | undefined;
  /** The cross has been pressed. It also adds it. */
  onRemove?: ((event: Event) => void) | undefined;
  /** What the cross does, for screen readers. */
  removeLabel?: string | undefined;
}
/** A small option: a filter, a suggestion or something that was added. */
export const chip: Part<ChipProps> = {
  name: 'Chip',
  text: ['value', 'variant', 'removeLabel', 'href'],
  flags: ['disabled', 'selected', 'elevated', 'removable'],
  objects: ['onRemove'],
  slots: ['leading'],
  draw: (h, p) => {
    const look = { class: 'chip', data: { value: p.value, variant: p.variant, elevated: p.elevated } };
    const inside = [p.leading, h('span', {}, p.children)];
    if (!p.onRemove && !p.removable) return h(tagOf(p), { main: true, ...look, ...pressable(p), 'aria-pressed': p.selected }, ...inside);
    return h(
      'div',
      { main: true, ...look, role: 'group' },
      ...inside,
      h(
        'button',
        { type: 'button', class: 'chip-remove', 'aria-label': p.removeLabel ?? getLabels().remove, onClick: p.onRemove },
        svg(h, ICON_CLOSE),
      ),
    );
  },
};

export interface BadgeProps<Node = Content> {
  /** What it says: a number or a very short text. Without it, and without `dot`, nothing shows. */
  content?: Node;
  /** Corner where it goes, around what is inside. By default, `top-end`. */
  position?: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start' | undefined;
  /** Only a dot, without text. */
  dot?: boolean | undefined;
  /** `l` is 20 px tall instead of 16. */
  size?: 'l' | undefined;
  /** With a ring of the color of the page around it. */
  outlined?: boolean | undefined;
}
/**
 * A notice over an icon or a photo. It is not read aloud: whatever it says also has to be in the text of
 * the control.
 */
export const badge: Part<BadgeProps> = {
  name: 'Badge',
  text: ['position', 'size'],
  flags: ['dot', 'outlined'],
  slots: ['content'],
  draw: (h, p) => {
    const over = some(p.children);
    const look = {
      class: 'badge',
      'aria-hidden': 'true',
      hidden: p.dot || some(p.content) ? undefined : true,
      data: {
        position: p.position ?? (over ? 'top-end' : undefined),
        dot: p.dot,
        size: p.size,
        outlined: p.outlined,
      },
    };
    const text = p.dot ? undefined : p.content;
    return over ? h('span', { main: true, class: 'badge-anchor' }, p.children, h('span', look, text)) : h('span', { main: true, ...look }, text);
  },
};

export interface AvatarProps {
  /** Address of the photo. Without it, it shows what goes inside: initials or an icon. */
  src?: string | undefined;
  /** Name of the person. */
  alt?: string | undefined;
  /** 32 px with `s` or 56 with `l`. By default, 40. */
  size?: 's' | 'l' | undefined;
  /** A square with round corners instead of a circle. */
  shape?: 'square' | undefined;
  /** Color behind the initials or the icon. By default, the main one of the theme. */
  variant?: 'secondary' | 'tertiary' | 'surface' | undefined;
}
/** The photo or the initials of someone. */
export const avatar: Part<AvatarProps> = {
  name: 'Avatar',
  text: ['src', 'alt', 'size', 'shape', 'variant'],
  draw: (h, p) =>
    h(
      'span',
      { main: true, class: 'avatar', data: { size: p.size, shape: p.shape, variant: p.variant } },
      p.src === undefined ? p.children : h('img', { src: p.src, alt: p.alt ?? '' }),
    ),
};
/** Several avatars, each one over part of the one before. */
export const avatarGroup: Part = { name: 'AvatarGroup', draw: (h, p) => box(h, p, 'avatar-group') };

export interface CalloutProps<Node = Content> {
  /** Its color, by what it says. */
  variant?: 'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info' | undefined;
  /** An icon beside the text. */
  icon?: Node;
  /** What happens, in a few words. The rest goes inside. */
  title?: Node;
  /** Buttons with what can be done about it. */
  actions?: Node;
  /** An `IconButton` to close it, at the other end. */
  close?: Node;
}
/** A notice inside the page, next to what it is about. */
export const callout: Part<CalloutProps> = {
  name: 'Callout',
  text: ['variant'],
  slots: ['icon', 'title', 'actions', 'close'],
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'callout', data: { variant: p.variant } },
      some(p.icon) && h('span', { class: 'callout-icon', 'aria-hidden': 'true' }, p.icon),
      some(p.title) && h('strong', { class: 'title-small emphasized' }, p.title),
      some(p.children) && h('div', { class: 'body-medium' }, p.children),
      some(p.actions) && h('div', { class: 'callout-actions' }, p.actions),
      some(p.close) && h('span', { class: 'callout-close' }, p.close),
    ),
};

export interface SkeletonProps {
  /** `circle` for a photo, `rect` for a picture. By default, a line. */
  shape?: 'circle' | 'rect' | undefined;
  /** How it moves. By default, a light that crosses it. */
  animation?: 'pulse' | 'none' | undefined;
  /** What was missing has arrived: it fades out. */
  loaded?: boolean | undefined;
}
/** Holds the place of something that is still loading. */
export const skeleton: Part<SkeletonProps> = {
  name: 'Skeleton',
  text: ['shape', 'animation'],
  flags: ['loaded'],
  draw: (h, p) =>
    h('span', { main: true, class: 'skeleton', 'aria-hidden': 'true', data: { shape: p.shape, animation: p.animation, loaded: p.loaded } }),
};

export interface DividerProps {
  /** Upright, between things in a row. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** Leaves 16 px on both sides, or only at the `start`. */
  inset?: boolean | 'start' | undefined;
}
/** A thin line between two things. */
export const divider: Part<DividerProps> = {
  name: 'Divider',
  text: ['orientation', 'inset'],
  draw: (h, p) =>
    p.orientation === 'vertical'
      ? h('span', { main: true, class: 'divider', role: 'separator', 'aria-orientation': 'vertical', data: { orientation: 'vertical', inset: p.inset } })
      : h('hr', { main: true, class: 'divider', data: { inset: p.inset } }),
};

export interface AccordionProps<Node = Content> {
  /** What always shows. */
  summary: Node;
  /** It looks off and does not open. */
  disabled?: boolean | undefined;
}
/** A title that opens and closes its text. Several with the same `name` only leave one open. */
export const accordion: Part<AccordionProps> = {
  name: 'Accordion',
  flags: ['disabled'],
  slots: ['summary'],
  draw: (h, p) =>
    h(
      'details',
      { main: true, class: 'accordion', 'aria-disabled': p.disabled ? 'true' : undefined },
      h('summary', {}, p.summary),
      h('div', { class: 'accordion-body' }, p.children),
    ),
};

export interface ListProps {
  /** What the rows are, for screen readers. It is needed when they can be chosen. */
  label?: string | undefined;
  /** `segmented` gives each row a surface of its own. */
  variant?: 'standard' | 'segmented' | undefined;
  /** Its rows can be chosen, with a click or with the keyboard. */
  selectable?: boolean | undefined;
  /** Several can be chosen at once. */
  multiple?: boolean | undefined;
  /** With `multiple`, the last one cannot be left. */
  selectionRequired?: boolean | undefined;
  /** `value` of the chosen row. */
  value?: string | undefined;
  /** `value` of every chosen row, with `multiple`. */
  values?: readonly string[] | undefined;
  /** Its first `value`, when the list keeps it by itself. */
  defaultValue?: string | undefined;
  /** Its first `values`, when the list keeps them by itself. */
  defaultValues?: readonly string[] | undefined;
  /** Name in the form, which receives the `value` of each chosen row. */
  name?: string | undefined;
  /** A check in the chosen rows, before or after their content, so that color is not the only sign. */
  check?: 'start' | 'end' | undefined;
  /** Color of the chosen rows. By default, `secondary`. */
  selectionTone?: 'secondary' | 'primary' | undefined;
  /** For rows that do something: the arrows go from one to another, and the Tab key only stops once. */
  arrows?: boolean | undefined;
  /** Rows can be reordered by dragging or with `Alt+ArrowUp` and `Alt+ArrowDown`. */
  reorderable?: boolean | undefined;
  /** A row has been chosen or left: `detail` has `item`, `selected` and the `values` of every chosen row. */
  onChange?: ((event: ElementEvent<HTMLElement, CustomEvent<ListDetail>>) => void) | undefined;
  /** A row has been moved to a new position: `detail` has `item`, `from`, `to` and `order`. */
  onReorder?: ((event: ElementEvent<HTMLElement, CustomEvent<ListReorderDetail>>) => void) | undefined;
}
/** Rows of the same kind. */
export const list: Part<ListProps> = {
  name: 'List',
  text: ['label', 'variant', 'value', 'defaultValue', 'name', 'check', 'selectionTone'],
  flags: ['selectable', 'multiple', 'selectionRequired', 'arrows', 'reorderable'],
  objects: ['values', 'defaultValues'],
  events: ['change', 'reorder'],
  models: { value: ({ values }: ListDetail) => values[0] ?? '', values: ({ values }: ListDetail) => values },
  live: live.list,
  remember: live.startChoice,
  draw: (h, p) =>
    h(
      'div',
      {
        main: true,
        class: 'list',
        // The behavior says that they are options once they are so
        role: p.label && !p.selectable ? 'group' : undefined,
        'aria-label': p.label,
        data: {
          variant: p.variant,
          selectable: p.selectable,
          multiple: p.multiple,
          'selection-required': p.selectionRequired,
          name: p.name,
          check: p.check,
          'selection-tone': p.selectionTone,
          arrows: p.arrows,
          reorderable: p.reorderable,
        },
      },
      p.children,
    ),
};

/** What a row says around its title. */
export interface RowContent<Node = Content> {
  /** An icon, an avatar or a photo before the text. */
  leading?: Node;
  /** Small text over the title. */
  overline?: Node;
  /** Text under the title. */
  supporting?: Node;
  /** What goes at the end: a date, an icon or a control. */
  trailing?: Node;
}
const ROW_SLOTS = ['leading', 'overline', 'supporting', 'trailing'] as const;
const rowOf = (h: Draw, p: RowContent, title: Content) => [
  p.leading,
  h(
    'span',
    { class: 'list-item-body' },
    some(p.overline) && h('span', { class: 'list-item-overline' }, p.overline),
    h('span', { class: 'list-item-headline' }, title),
    some(p.supporting) && h('span', { class: 'list-item-supporting' }, p.supporting),
  ),
  some(p.trailing) && h('span', { class: 'list-item-trailing' }, p.trailing),
];

export interface ListItemProps<Node = Content> extends Pressable, RowContent<Node> {
  /** What it stands for in a `List` to choose from. By default, its title. */
  value?: string | undefined;
  /** It is the chosen one. In a list that chooses, its `value` or its `values` say so. */
  selected?: boolean | undefined;
  /** Makes it a button. A link is so already. */
  interactive?: boolean | undefined;
}
/** A row of a list. Its title goes inside. */
export const listItem: Part<ListItemProps> = {
  name: 'ListItem',
  text: ['href', 'value'],
  flags: ['disabled', 'selected', 'interactive'],
  slots: ROW_SLOTS,
  draw: (h, p) => {
    const acts = p.href !== undefined || p.interactive;
    return h(
      acts ? tagOf(p) : 'div',
      {
        main: true,
        class: 'list-item',
        data: { value: p.value, selected: p.selected },
        ...(acts ? pressable(p) : { 'aria-disabled': p.disabled ? 'true' : undefined }),
      },
      ...rowOf(h, p, p.children),
    );
  },
};
/** The photo of a row. */
export const listItemMedia: Part<MediaProps> = { name: 'ListItemMedia', text: MEDIA_TEXT, draw: (h, p) => media(h, p, 'list-item-media') };

export interface ListExpandProps<Node = Content> extends RowContent<Node> {
  /** Title of the row that always shows. */
  summary: Node;
}
/** A row that opens more rows under it. Several with the same `name` only leave one open. */
export const listExpand: Part<ListExpandProps> = {
  name: 'ListExpand',
  slots: ['summary', ...ROW_SLOTS],
  draw: (h, p) =>
    h('details', { main: true, class: 'list-expand' }, h('summary', { class: 'list-item' }, ...rowOf(h, p, p.summary)), p.children),
};

export interface SwipeRevealProps<Node = Content> {
  /** The `SwipeAction` that show when it slides towards the end. */
  leading?: Node;
  /** The `SwipeAction` that show when it slides towards the start. */
  trailing?: Node;
  /** Sides on which a long swipe takes the row away. By default, `none`. */
  dismissible?: 'none' | 'leading' | 'trailing' | 'both' | undefined;
  /** How far it goes past its actions, in pixels. By default, 12. */
  overshoot?: number | undefined;
  /** Part of the actions that has to show for the row to stay open when it is let go. By default, 0.5. */
  threshold?: number | undefined;
  /** The actions of a side show, or they hide: `detail` has the `side`, or `null`. */
  onReveal?: ((event: ElementEvent<HTMLDivElement, CustomEvent<SwipeRevealDetail>>) => void) | undefined;
  /** An action has been pressed: `detail` has `action`, `button` and `side`. With `preventDefault()` the row stays open. */
  onAction?: ((event: ElementEvent<HTMLDivElement, CustomEvent<SwipeActionDetail>>) => void) | undefined;
  /**
   * The row goes away: `detail` has `side`, and `finished`, a promise for the moment to take it out of the page. With
   * `preventDefault()` it stays.
   */
  onDismiss?: ((event: ElementEvent<HTMLDivElement, CustomEvent<SwipeDismissDetail>>) => void) | undefined;
}
/** A row that slides sideways to show its actions. */
export const swipeReveal: Part<SwipeRevealProps> = {
  name: 'SwipeReveal',
  text: ['dismissible', 'overshoot', 'threshold'],
  slots: ['leading', 'trailing'],
  events: ['reveal', 'action', 'dismiss'],
  live: live.swipeReveal,
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'swipe-reveal' },
      some(p.leading) && h('div', { class: 'swipe-actions', data: { side: 'leading' } }, p.leading),
      some(p.trailing) && h('div', { class: 'swipe-actions', data: { side: 'trailing' } }, p.trailing),
      h('div', { class: 'swipe-content' }, p.children),
    ),
};

export interface SwipeActionProps {
  /** What it is called in `onAction`. By default, its text. */
  action?: string | undefined;
  /** It deletes something: it is red, and the row goes away. */
  destructive?: boolean | undefined;
  /** The row goes away too, without the red: to archive, for example. */
  dismiss?: boolean | undefined;
}
/** One of the actions of a `SwipeReveal`. */
export const swipeAction: Part<SwipeActionProps> = {
  name: 'SwipeAction',
  text: ['action'],
  flags: ['destructive', 'dismiss'],
  draw: (h, p) =>
    h(
      'button',
      { main: true, type: 'button', class: 'swipe-action', data: { action: p.action, destructive: p.destructive, dismiss: p.dismiss } },
      p.children,
    ),
};

export interface TreeProps {
  /** What it goes through, for screen readers. */
  label: string;
  /** `value` of the chosen item. */
  value?: string | undefined;
  /** Its first `value`, when the tree keeps it by itself. */
  defaultValue?: string | undefined;
  /** Another item has been chosen: `detail` has `value`, `label` and `item`. */
  onChange?: ((event: ElementEvent<HTMLUListElement, CustomEvent<TreeDetail>>) => void) | undefined;
  /** A branch has opened or closed: `detail` also says whether it is `open`. */
  onOpenChange?: ((event: ElementEvent<HTMLUListElement, CustomEvent<TreeOpenDetail>>) => void) | undefined;
}
/** Things inside other things, like folders and files. */
export const tree: Part<TreeProps> = {
  name: 'Tree',
  text: ['label', 'value', 'defaultValue'],
  events: ['change', 'openchange'],
  models: { value: ({ value }: TreeDetail) => value },
  live: live.tree,
  remember: live.startValue,
  draw: (h, p) => h('ul', { main: true, class: 'tree', 'aria-label': p.label }, p.children),
};

export interface TreeItemProps<Node = Content> {
  /** What it says: a text, or a link. The items of its branch go inside. */
  label: Node;
  /** An icon before the text. */
  leading?: Node;
  /** What goes at the end: a number or a button. */
  trailing?: Node;
  /** What it stands for in the `Tree`. By default, its text. */
  value?: string | undefined;
  /**
   * Whether its branch is open. From then on the user opens it and closes it, as with `<details>`. An item without
   * others inside that has it is a branch too: its items can come when it opens.
   */
  open?: boolean | undefined;
  /** It shows, but does not answer. */
  disabled?: boolean | undefined;
}
/** One of the things of a `Tree`. */
export const treeItem: Part<TreeItemProps> = {
  name: 'TreeItem',
  text: ['value'],
  flags: ['open', 'disabled'],
  slots: ['label', 'leading', 'trailing'],
  draw: (h, p) => {
    const holds = some(p.children);
    const isBranch = holds || p.open !== undefined;
    return h(
      'li',
      {
        main: true,
        class: 'tree-item',
        'aria-expanded': isBranch ? Boolean(p.open) : undefined,
        'aria-disabled': p.disabled ? 'true' : undefined,
        data: { value: p.value },
      },
      h(
        'div',
        { class: 'tree-row' },
        isBranch && h('span', { class: 'tree-chevron', 'aria-hidden': 'true' }, svg(h, ICON_NEXT, { width: 16, height: 16 })),
        p.leading,
        p.label,
        some(p.trailing) && h('span', { class: 'tree-trailing' }, p.trailing),
      ),
      holds && h('ul', {}, p.children),
    );
  },
};

export interface SplitPaneProps<Node = Content> {
  /** The first pane. */
  start: Node;
  /** The second one. */
  end: Node;
  /** What the divider does, for screen readers. */
  label?: string | undefined;
  /** Part of the room that the first pane takes, in percent. */
  value?: number | undefined;
  /** Its first `value`, when the component keeps it by itself. By default, 50. */
  defaultValue?: number | undefined;
  /** The least that the first pane can take, in percent. */
  min?: number | undefined;
  /** The most that the first pane can take, in percent. */
  max?: number | undefined;
  /** Places where the divider settles when it is let go near them, in percent: `[30, 50, 70]`. */
  detents?: readonly number[] | undefined;
  /** One pane beside the other or, with `vertical`, over it. By default, `auto`: over it when it is narrower than `breakpoint`. */
  orientation?: 'horizontal' | 'vertical' | 'auto' | undefined;
  /** In pixels. By default, 600. */
  breakpoint?: number | undefined;
  /** The divider has moved: `detail` has `value`, and `moving` until it is let go. */
  onSizeChange?: ((event: ElementEvent<HTMLDivElement, CustomEvent<SplitPaneDetail>>) => void) | undefined;
}
/** Two panes with a divider that can be dragged. */
export const splitPane: Part<SplitPaneProps> = {
  name: 'SplitPane',
  text: ['label', 'value', 'defaultValue', 'min', 'max', 'orientation', 'breakpoint'],
  objects: ['detents'],
  slots: ['start', 'end'],
  events: ['sizechange'],
  models: { value: ({ value }: SplitPaneDetail) => value },
  modelsOn: 'sizechange',
  live: live.splitPane,
  remember: live.startValue,
  draw: (h, p, _id, memory) => {
    const { now } = memory as live.Memory<live.KeptPane>;
    // Also here, for the page to have its shape before the script comes
    const value = (now.moving ? now.value : (p.value ?? now.value)) ?? 50;
    return h(
      'div',
      {
        main: true,
        class: 'split-pane',
        style: { '--_split': `${Math.min(p.max ?? 100, Math.max(p.min ?? 0, value))}%` },
        data: { orientation: p.orientation === 'auto' ? undefined : p.orientation },
      },
      h('div', {}, p.start),
      h('div', { class: 'drag-handle', 'aria-label': p.label }),
      h('div', {}, p.end),
    );
  },
};

export interface SlideGroupProps {
  /** Part of what is in view that each arrow slides. By default, 0.75. */
  stepRatio?: number | undefined;
}
/** A row that slides sideways, with an arrow at each end while there is more to see. */
export const slideGroup: Part<SlideGroupProps> = {
  name: 'SlideGroup',
  text: ['stepRatio'],
  live: live.slideGroup,
  draw: (h, p) => h('div', { main: true, class: 'slide-group' }, h('div', { class: 'slide-group-track' }, p.children)),
};

export interface EmptyStateProps<Node = Content> {
  /** An icon or a picture over the text. */
  icon?: Node;
  /** What is missing, in a few words. What can be done about it goes inside. */
  title?: Node;
  /** Its buttons. */
  actions?: Node;
}
/** What shows where there is nothing yet. */
export const emptyState: Part<EmptyStateProps> = {
  name: 'EmptyState',
  slots: ['icon', 'title', 'actions'],
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'empty-state' },
      some(p.icon) && h('span', { class: 'empty-state-icon', 'aria-hidden': 'true' }, p.icon),
      some(p.title) && h('span', { class: 'empty-state-title title-medium' }, p.title),
      some(p.children) && h('span', { class: 'body-medium' }, p.children),
      some(p.actions) && h('div', { class: 'empty-state-actions' }, p.actions),
    ),
};

/** What goes in a `Carousel`, besides its items. */
export interface CarouselContent {
  /** Adds a row below with a button to go back and another to go forward. */
  controls?: boolean | undefined;
}
/** Pictures or cards that slide past. */
export const carousel: Part<CarouselContent> = {
  name: 'Carousel',
  flags: ['controls'],
  draw: (h, p) => {
    const step = (className: string, label: string, icon: string) =>
      h.part(iconButton, { class: className, label, variant: 'tonal' }, svg(h, icon, { data: { 'flip-rtl': true } }));
    return h(
      carouselBinding,
      { main: true },
      h('div', { class: 'carousel-track' }, p.children),
      p.controls && step('carousel-prev', getLabels().previous, ICON_PREV),
      p.controls && step('carousel-next', getLabels().next, ICON_NEXT),
    );
  },
};

export interface CarouselItemProps extends Pressable {
  /** Ratio of its picture, with the variant `uncontained-multi-aspect`. */
  aspect?: '16:9' | '9:16' | '1:1' | '3:4' | undefined;
  /** Makes it a button. A link is so already. */
  interactive?: boolean | undefined;
}
/** One of the things that slide past. */
export const carouselItem: Part<CarouselItemProps> = {
  name: 'CarouselItem',
  text: ['aspect', 'href'],
  flags: ['disabled', 'interactive'],
  draw: (h, p) => {
    const acts = p.href !== undefined || p.interactive;
    return h(
      acts ? tagOf(p) : 'div',
      {
        main: true,
        class: 'carousel-item',
        data: { aspect: p.aspect },
        ...(acts ? pressable(p) : { 'aria-disabled': p.disabled ? 'true' : undefined }),
      },
      p.children,
    );
  },
};
/** The picture of an item. */
export const carouselMedia: Part<MediaProps> = { name: 'CarouselMedia', text: MEDIA_TEXT, draw: (h, p) => media(h, p, 'carousel-media') };
/** The text over the picture of an item. */
export const carouselCaption: Part = { name: 'CarouselCaption', draw: (h, p) => box(h, p, 'carousel-caption') };

export interface TableProps {
  /** What the table is about, for screen readers. */
  label: string;
  /** Every other row with a little color. */
  striped?: boolean | undefined;
  /** Rows closer together or further apart. */
  spacing?: 'compact' | 'spacious' | undefined;
}
/** A table that slides sideways when it does not fit. `<thead>` and `<tbody>` go inside. */
export const table: Part<TableProps> = {
  name: 'Table',
  boxed: true,
  text: ['label', 'spacing'],
  flags: ['striped'],
  draw: (h, p) =>
    h(
      'div',
      { box: true, class: 'table-container', role: 'region', tabindex: 0, 'aria-label': p.label },
      h('table', { main: true, class: 'table', data: { striped: p.striped, spacing: p.spacing } }, p.children),
    ),
};

interface Pages {
  page: number;
  pageSize: number;
  count: number;
  pageSizes?: readonly number[] | undefined;
  numbers?: boolean | undefined;
}
/** What is in view of a long list, and the buttons to go on and back. */
const pagesOf = (
  h: Draw,
  p: Pages,
  { tag = 'div', ...attributes }: NodeAttributes & { tag?: string },
  go: (at: Element, next: { page: number; pageSize: number }) => void,
) => {
  const labels = getLabels();
  const { count, pageSize } = p;
  const pageCount = pageCountOf(count, pageSize);
  const page = Math.min(Math.max(1, p.page), pageCount);
  const sizes = sizesOf(p.pageSizes, pageSize);
  const turn = (label: string, to: number, icon: string) => {
    // At the end it stays where it is, off: a button that went away would take the focus with it
    const isOff = to < 1 || to > pageCount;
    return h(
      'button',
      {
        type: 'button',
        class: 'button icon-button',
        data: { variant: 'standard', size: 's' },
        'aria-label': label,
        'aria-disabled': String(isOff),
        onClick: (event: Event) => isOff || go(event.currentTarget as Element, { page: to, pageSize }),
      },
      svg(h, icon, { data: { 'flip-rtl': true } }),
    );
  };
  const pick = (event: Event) => {
    hush(event);
    const select = event.currentTarget as HTMLSelectElement;
    go(select, resized({ page, pageSize }, Number(select.value)));
  };
  return h(
    tag,
    { ...attributes, class: 'paginator' },
    sizes.length > 1 &&
      h(
        'label',
        {},
        h('span', {}, labels.perPage),
        h('select', { value: String(pageSize), onInput: hush, onChange: pick }, ...sizes.map((size) => h('option', { key: size, value: String(size) }, String(size)))),
      ),
    h(
      'div',
      { class: 'paginator-controls' },
      h('span', { 'aria-live': 'polite' }, labels.pageRange(count > 0 ? (page - 1) * pageSize + 1 : 0, Math.min(count, page * pageSize), count)),
      turn(labels.prevPage, page - 1, ICON_PREV),
      p.numbers &&
        h(
          'span',
          { class: 'paginator-pages' },
          ...pageNumbers(page, pageCount).map((number, i) =>
            number
              ? h(
                  'button',
                  {
                    key: number,
                    type: 'button',
                    class: 'button icon-button',
                    data: { variant: number === page ? 'tonal' : 'standard', size: 's' },
                    'aria-label': labels.page(number),
                    'aria-current': number === page ? 'page' : undefined,
                    onClick: (event: Event) => number === page || go(event.currentTarget as Element, { page: number, pageSize }),
                  },
                  String(number),
                )
              : h('span', { key: `gap-${i}`, 'aria-hidden': 'true' }, '…'),
          ),
        ),
      turn(labels.nextPage, page + 1, ICON_NEXT),
    ),
  );
};

export interface PaginatorProps {
  /** How many things there are in all. */
  count: number;
  /** The page in view, from 1. */
  page?: number | undefined;
  /** Its first `page`, when the component keeps it by itself. */
  defaultPage?: number | undefined;
  /** Things on each page. */
  pageSize?: number | undefined;
  /** Its first `pageSize`, when the component keeps it by itself. By default, the first of `pageSizes`, or 10. */
  defaultPageSize?: number | undefined;
  /** Sizes of page to choose from: `[10, 25, 50]`. */
  pageSizes?: readonly number[] | undefined;
  /** Shows the numbers of the pages too, to jump to one. A phone has no room for them. */
  numbers?: boolean | undefined;
  /** What it goes through, for screen readers. With it, it is one of the places to go to in the page. */
  label?: string | undefined;
  /** Another page, or another size: `detail` has `page`, `pageSize`, `count` and `pageCount`. */
  onChange?: ((event: ElementEvent<HTMLElement, CustomEvent<PaginatorDetail>>) => void) | undefined;
}
type KeptPages = { page: number; pageSize: number };
/** Goes through a long list, page by page. */
export const paginator: Part<PaginatorProps> = {
  name: 'Paginator',
  text: ['count', 'page', 'defaultPage', 'pageSize', 'defaultPageSize', 'label'],
  flags: ['numbers'],
  objects: ['pageSizes'],
  events: ['change'],
  models: { page: ({ page }: PaginatorDetail) => page, pageSize: ({ pageSize }: PaginatorDetail) => pageSize },
  remember: (p): KeptPages => ({ page: p.defaultPage ?? 1, pageSize: p.defaultPageSize ?? p.pageSizes?.[0] ?? 10 }),
  draw(h, p, _id, memory) {
    const { now, set } = memory as live.Memory<KeptPages>;
    const pages = { ...p, page: p.page ?? now.page, pageSize: p.pageSize ?? now.pageSize };
    return pagesOf(h, pages, { main: true, tag: p.label === undefined ? 'div' : 'nav', 'aria-label': p.label }, (at, next) => {
      set(next);
      emitValue<PaginatorDetail>(at.closest<HTMLElement>(sel('paginator'))!, 'change', { ...next, count: p.count, pageCount: pageCountOf(p.count, next.pageSize) });
    });
  },
};

export interface DataTableProps<Row extends object = DataTableRow, Node = Content> {
  /** What the table is about, for screen readers. */
  label: string;
  /** Its columns, in order: `key`, `label` and, if needed, `numeric`, `sortable`, `hideable`, `value(row)` and `render(row)`. */
  columns: readonly TableColumn<Row, Node>[];
  /** What it shows: an object for each row. */
  rows: readonly Row[];
  /** What tells a row from the rest. By default, its `id`; without one, its position does. */
  rowKey?: string | undefined;
  /** Puts a search bar over it. */
  searchable?: boolean | undefined;
  /** Text of the empty search bar. */
  searchPlaceholder?: string | undefined;
  /** Puts a checkbox on each row, and one for all of them. */
  selectable?: boolean | undefined;
  /** Puts a button with the list of columns, to put some away. */
  columnMenu?: boolean | undefined;
  /** Rows on each page. By default, the first of `pageSizes`, or all of them. */
  pageSize?: number | undefined;
  /** Sizes of page to choose from: `[10, 25, 50]`. */
  pageSizes?: readonly number[] | undefined;
  /** How many rows there are on a server that searches, sorts and cuts them. The table then shows `rows` as they come. */
  total?: number | undefined;
  /** The rows are on their way. By default, with `total`, from what the user does until there are other `rows`. */
  loading?: boolean | undefined;
  /** Language to sort by. By default, the one of the page. */
  locale?: string | undefined;
  /** What it shows without any row. By default, a short text. */
  empty?: Node;
  /** What else goes over the table, at the end of the search bar. */
  actions?: Node;
  /** How the table is, when the page keeps it: `query`, `sortKey`, `page`, `selected`… What is left out, the table keeps by itself. */
  state?: Partial<DataTableState> | undefined;
  /** How it starts, when the table keeps it by itself. */
  defaultState?: Partial<DataTableState> | undefined;
  /** The user has searched, sorted, chosen… `detail` is how the table is now, with the `reason`, `count` and `pageCount`. */
  onChange?: ((event: ElementEvent<HTMLDivElement, CustomEvent<DataTableDetail>>) => void) | undefined;
}
/** A table that sorts, searches, goes page by page, and lets the user choose rows and columns. */
export const dataTable: Part<DataTableProps & { cell?: (key: string, row: object) => Content }> = {
  name: 'DataTable',
  text: ['label', 'rowKey', 'searchPlaceholder', 'pageSize', 'total', 'locale'],
  flags: ['searchable', 'selectable', 'columnMenu', 'loading'],
  objects: ['columns', 'rows', 'pageSizes', 'state', 'defaultState'],
  events: ['change'],
  slots: ['empty', 'actions'],
  cells: true,
  ids: true,
  models: { state: (detail: DataTableDetail) => detail },
  live: live.dataTable,
  remember: startTable,
  draw(h, p, id, memory) {
    const labels = getLabels();
    const { state, view, isLoading, idOf, text, act, type } = tableOf(p, memory as live.Memory<KeptTable>);
    const { shown, matching, count } = view;
    const columns = p.columns.filter(({ key }) => !state.hiddenColumns.includes(key));
    const chosen = new Set(state.selected);
    const chosenHere = p.selectable ? matching.filter((row) => chosen.has(idOf(row))).length : 0;
    const isWaiting = isLoading && shown.length === 0;

    const check = (label: string, checked: boolean, rows: readonly object[], data?: NodeAttributes['data']) =>
      h(
        'label',
        { class: 'checkbox' },
        h('input', {
          type: 'checkbox',
          checked,
          'aria-label': label,
          ...(data && { data }),
          onInput: hush,
          onChange(event: Event) {
            hush(event);
            const input = event.currentTarget as HTMLInputElement;
            act(input, 'select', { selected: toggled(state.selected, rows.map(idOf), input.checked) });
          },
        }),
      );
    const header = ({ key, label, numeric, sortable }: TableColumn) => {
      const sorts = sortable !== false && label !== '';
      return h(
        'th',
        {
          key,
          scope: 'col',
          class: numeric ? 'table-num' : undefined,
          'aria-sort': sorts ? (key === state.sortKey ? state.sortDirection : 'none') : undefined,
        },
        sorts
          ? h(
              'button',
              { type: 'button', class: 'table-sort', onClick: (event: Event) => act(event.currentTarget as Element, 'sort', nextSort(state, key)) },
              label,
              svg(h, ICON_SORT),
            )
          : label,
      );
    };
    const cell = (row: DataTableRow, column: TableColumn) => {
      const own = p.cell?.(column.key, row);
      if (own !== undefined) return own;
      if (column.render) return column.render(row);
      const value = valueOf(row, column);
      // A node of the framework goes in as it is
      return typeof value === 'object' && value !== null && !(value instanceof Date) ? value : String(value ?? '');
    };
    const line = (row: DataTableRow) => {
      const key = idOf(row);
      const isChosen = chosen.has(key);
      const [first] = columns;
      const name = first ? valueOf(row, first) : undefined;
      return h(
        'tr',
        { key: `row-${key}`, 'aria-selected': p.selectable || isChosen ? String(isChosen) : undefined },
        p.selectable && h('td', { class: 'data-table-check-cell' }, check(labels.selectRow(String(name || key)), isChosen, [row])),
        ...columns.map((column) => h('td', { key: column.key, class: column.numeric ? 'table-num' : undefined }, cell(row, column))),
      );
    };
    const lines = columns.length + (p.selectable ? 1 : 0);
    const option = ({ key, label }: TableColumn) => {
      const isOn = !state.hiddenColumns.includes(key);
      // The last one stays: a table without columns says nothing
      const isLast = isOn && columns.length === 1;
      return h(
        'button',
        {
          key,
          type: 'button',
          class: 'menu-item',
          role: 'menuitemcheckbox',
          'aria-checked': String(isOn),
          'aria-disabled': String(isLast),
          data: { manual: true },
          onClick: (event: Event) =>
            isLast || act(event.currentTarget as Element, 'columns', { hiddenColumns: toggled(state.hiddenColumns, [key], isOn) }),
        },
        label,
      );
    };
    const placeholder = p.searchPlaceholder ?? labels.filterRows;

    return h(
      'div',
      { main: true, class: 'data-table', data: { manual: true } },
      (p.searchable || p.columnMenu || some(p.actions)) &&
        h(
          'div',
          { class: 'data-table-toolbar' },
          p.searchable &&
            h(
              'label',
              { class: 'search-bar' },
              svg(h, ICON_SEARCH),
              h('input', {
                type: 'search',
                placeholder,
                'aria-label': placeholder,
                value: text,
                onChange: hush,
                onInput(event: Event) {
                  hush(event);
                  type(event.currentTarget as Element, (event.currentTarget as HTMLInputElement).value);
                },
              }),
              h('span', { class: 'data-table-count', role: 'status' }, state.query && !isLoading ? (count > 0 ? labels.rowsFound(count) : labels.noResults) : ''),
            ),
          p.actions,
          p.columnMenu &&
            h(
              'button',
              {
                type: 'button',
                class: 'button icon-button',
                data: { variant: 'standard', size: 's' },
                'aria-label': labels.columns,
                'aria-haspopup': 'menu',
                popovertarget: `${id}-columns`,
              },
              svg(h, ICON_COLUMNS),
            ),
          p.columnMenu &&
            h(
              'div',
              { id: `${id}-columns`, class: 'menu', popover: 'auto', role: 'menu', data: { columns: true, placement: 'bottom-end', manual: true } },
              ...p.columns.filter(({ label, hideable }) => label !== '' && hideable !== false).map(option),
            ),
        ),
      h(
        'div',
        { class: 'table-container', role: 'region', tabindex: 0, 'aria-label': p.label, 'aria-busy': isLoading ? 'true' : undefined },
        h(
          'table',
          { class: 'table' },
          h(
            'thead',
            {},
            h(
              'tr',
              {},
              p.selectable &&
                h(
                  'th',
                  { scope: 'col', class: 'data-table-check-cell' },
                  check(labels.selectAllRows, chosenHere > 0 && chosenHere === matching.length, matching, {
                    chosen: chosenHere === 0 ? 'none' : chosenHere === matching.length ? 'all' : 'some',
                  }),
                ),
              ...columns.map(header),
            ),
          ),
          h(
            'tbody',
            {},
            ...shown.map(line),
            ...(isWaiting
              ? Array.from({ length: Math.min(state.pageSize || 5, 8) }, (_, i) =>
                  h(
                    'tr',
                    { key: `wait-${i}`, 'aria-hidden': 'true' },
                    ...Array.from({ length: lines }, (_, i) =>
                      h('td', { key: i, class: p.selectable && i === 0 ? 'data-table-check-cell' : undefined }, h('span', { class: 'skeleton' })),
                    ),
                  ),
                )
              : []),
            shown.length === 0 && !isWaiting && h('tr', { key: 'empty' }, h('td', { class: 'data-table-empty', colspan: lines }, p.empty ?? labels.noResults)),
          ),
        ),
      ),
      state.pageSize > 0 &&
        pagesOf(h, { page: view.page, pageSize: state.pageSize, count, pageSizes: p.pageSizes }, {}, (at, next) => act(at, 'page', next)),
    );
  },
};

/* -------------------------------------------------------------------------------------- Navigation */

export interface AppBarProps<Node = Content> {
  /** Title of the screen, or its logo. */
  title?: Node;
  /** Text under the title. */
  subtitle?: Node;
  /** The button before the title: back, or the menu. */
  leading?: Node;
  /** The actions at the end. */
  trailing?: Node;
  /** With `medium` and `large` it is taller, and the title has a row of its own. By default, `small`. */
  variant?: 'small' | 'medium' | 'large' | undefined;
  /** The title goes in the middle. */
  centered?: boolean | undefined;
  /**
   * What it does as the page is scrolled: it takes a color (`elevate`), it has none until then (`transparent`), only its
   * buttons take it (`float`), it leaves and comes back (`hide`) or it shrinks into a small one (`compress`).
   */
  scrollBehavior?: 'elevate' | 'transparent' | 'float' | 'hide' | 'compress' | undefined;
  /** `id` of what is scrolled. By default, the box around the bar that scrolls, or the page. */
  scrollTarget?: string | undefined;
  /** Collapses trailing actions that do not fit into an automatic overflow menu. */
  overflow?: boolean | undefined;
  /** Accessible label for the overflow trigger button. */
  overflowLabel?: string | undefined;
}
/** The bar at the top of a screen. With a `SearchBar` inside and no title, it is a search bar. */
export const appBar: Part<AppBarProps> = {
  name: 'AppBar',
  text: ['variant', 'scrollBehavior', 'scrollTarget', 'overflowLabel'],
  flags: ['centered', 'overflow'],
  slots: ['title', 'subtitle', 'leading', 'trailing'],
  live: live.appBar,
  draw: (h, p) => {
    const tall = p.variant === 'medium' || p.variant === 'large';
    const titles = [
      some(p.title) && h('h1', { class: 'app-bar-title' }, p.title),
      some(p.subtitle) && h('p', { class: 'app-bar-subtitle' }, p.subtitle),
    ];
    return h(
      'header',
      {
        main: true,
        class: 'app-bar',
        data: {
          variant: tall ? p.variant : undefined,
          centered: p.centered,
          'scroll-behavior': p.scrollBehavior,
          'scroll-target': p.scrollTarget,
          overflow: p.overflow,
          'overflow-label': p.overflowLabel,
          manual: true,
        },
      },
      ...(tall
        ? [
            h(
              'div',
              { class: 'app-bar-top-row' },
              p.leading,
              // On shrinking, the title goes up to the first row
              p.scrollBehavior === 'compress'
                ? h('span', { class: 'app-bar-title', 'aria-hidden': 'true' }, p.title)
                : h('span', { style: { flex: 1 } }),
              p.trailing,
            ),
            h('div', { class: 'app-bar-bottom-row' }, ...titles),
          ]
        : // What goes inside takes the place of the title
          [p.leading, (titles.some(Boolean) || !some(p.children)) && h('div', { class: 'app-bar-titles' }, ...titles), p.children, p.trailing]),
      tall && p.children,
    );
  },
};

export interface NavBarProps {
  /** What it goes through, for screen readers. */
  label: string;
  /** With `hide`, it leaves as the page is scrolled down and comes back as it is scrolled up. */
  scrollBehavior?: 'hide' | undefined;
  /** `id` of what is scrolled. By default, the box around the bar that scrolls, or the page. */
  scrollTarget?: string | undefined;
}
/** The main places of an app, at the bottom of a phone. */
export const navBar: Part<NavBarProps> = {
  name: 'NavBar',
  text: ['label', 'scrollBehavior', 'scrollTarget'],
  live: live.navBar,
  draw: (h, p) =>
    h(
      'nav',
      {
        main: true,
        class: 'nav-bar',
        'aria-label': p.label,
        data: { 'scroll-behavior': p.scrollBehavior, 'scroll-target': p.scrollTarget, manual: p.scrollBehavior !== undefined },
      },
      p.children,
    ),
};

export interface NavRailProps {
  /** What it goes through, for screen readers. */
  label: string;
  /** Wider, with the text beside each icon. */
  expanded?: boolean | undefined;
  /** With it, the rail opens over the page, always wide, and closes. Without it, it is always part of the page. */
  open?: boolean | undefined;
  /** Puts the places in the middle of its height. */
  centered?: boolean | undefined;
  /** While it is wide, the background of the current place goes around its text or from side to side. By default, `hug`. */
  indicator?: 'hug' | 'full' | undefined;
  /** Side of the page. By default, `start`. */
  edge?: 'start' | 'end' | undefined;
}
/** The main places of an app, at the side of a wide screen. */
export const navRail: Part<NavRailProps> = {
  name: 'NavRail',
  text: ['label', 'edge', 'indicator'],
  flags: ['expanded', 'open', 'centered'],
  model: 'open',
  live: live.modal,
  draw: (h, p) =>
    h(
      p.open === undefined ? 'nav' : 'dialog',
      {
        main: true,
        class: 'nav-rail',
        'aria-label': p.label,
        data: { expanded: p.expanded, centered: p.centered, indicator: p.indicator, edge: p.edge },
        closedby: p.open === undefined ? undefined : 'any',
      },
      p.children,
    ),
};
/** Title of a group of places. It only shows while the rail is wide. */
export const navRailSection: Part = { name: 'NavRailSection', draw: (h, p) => box(h, p, 'nav-rail-section', 'span') };

export interface NavItemProps<Node = Content> extends Pressable {
  /** Its icon. */
  icon: Node;
  /** A number or a very short text over the icon. `true` is only a dot. */
  badge?: Node;
  /** It is where the user is. */
  current?: boolean | undefined;
}
/** A place in a `NavBar` or a `NavRail`. Its name goes inside. */
export const navItem: Part<NavItemProps> = {
  name: 'NavItem',
  text: ['href'],
  flags: ['disabled', 'current'],
  slots: ['icon', 'badge'],
  draw: (h, p) =>
    h(
      tagOf(p),
      { main: true, class: 'nav-item', ...pressable(p), 'aria-current': p.current ? 'page' : undefined },
      h('span', { class: 'nav-item-pill' }, some(p.badge) ? h.part(badge, { content: p.badge, dot: p.badge === true }, p.icon) : p.icon),
      h('span', {}, p.children),
    ),
};

export interface NavDrawerProps<Node = Content> {
  /** What it goes through, for screen readers. */
  label: string;
  /** What goes at the top. */
  header?: Node;
  /** Side of the page. By default, `start`. */
  edge?: 'start' | 'end' | undefined;
  /** With it, the drawer opens over the page and closes. Without it, it is always part of the page. */
  open?: boolean | undefined;
}
/** Every place of an app in a panel at the side. */
export const navDrawer: Part<NavDrawerProps> = {
  name: 'NavDrawer',
  text: ['label', 'edge'],
  flags: ['open'],
  slots: ['header'],
  model: 'open',
  live: live.modal,
  draw: (h, p) =>
    h(
      p.open === undefined ? 'nav' : 'dialog',
      { main: true, class: 'nav-drawer', 'aria-label': p.label, data: { edge: p.edge }, closedby: p.open === undefined ? undefined : 'any' },
      some(p.header) && h('div', { class: 'nav-drawer-header' }, p.header),
      p.children,
    ),
};

export interface DrawerContainerProps<Node = Content> {
  /** The `NavDrawer`, without its `open`: the container is what opens it and closes it. */
  drawer: Node;
  /** Beside the content, pushing it or over it. By default, `auto`, which chooses by the room there is. */
  mode?: 'side' | 'push' | 'over' | 'auto' | undefined;
  /** Width from which `auto` puts it beside the content, in pixels. By default, 840. */
  breakpoint?: number | undefined;
  /** Whether the drawer is open. Without it, it opens by itself where it does not cover the content. */
  open?: boolean | undefined;
  /** The drawer has opened or closed: `detail` says whether it is `open`. */
  onOpenChange?: ((event: ElementEvent<HTMLDivElement, CustomEvent<OpenDetail>>) => void) | undefined;
}
/** A screen with a drawer that sits beside the content where there is room, and over it where there is not. */
export const drawerContainer: Part<DrawerContainerProps> = {
  name: 'DrawerContainer',
  text: ['mode', 'breakpoint'],
  flags: ['open'],
  slots: ['drawer'],
  events: ['openchange'],
  models: { open: ({ open }: OpenDetail) => open },
  modelsOn: 'openchange',
  live: live.drawerContainer,
  draw: (h, p) => h('div', { main: true, class: 'drawer-container' }, p.drawer, p.children),
};

export interface NavDrawerItemProps<Node = Content> extends Pressable {
  /** Its icon. */
  icon?: Node;
  /** What goes at the end: a number or a short text. */
  trailing?: Node;
  /** It is where the user is. */
  current?: boolean | undefined;
}
/** A place in a `NavDrawer`. Its name goes inside. */
export const navDrawerItem: Part<NavDrawerItemProps> = {
  name: 'NavDrawerItem',
  text: ['href'],
  flags: ['disabled', 'current'],
  slots: ['icon', 'trailing'],
  draw: (h, p) =>
    h(
      tagOf(p),
      { main: true, class: 'nav-drawer-item', ...pressable(p), 'aria-current': p.current ? 'page' : undefined },
      p.icon,
      h('span', { style: { flex: 1, textAlign: 'start' } }, p.children),
      some(p.trailing) && h('span', {}, p.trailing),
    ),
};

export interface NavDrawerGroupProps<Node = Content> {
  /** What always shows. */
  summary: Node;
}
/** Places of a `NavDrawer` that open and close together. */
export const navDrawerGroup: Part<NavDrawerGroupProps> = {
  name: 'NavDrawerGroup',
  slots: ['summary'],
  draw: (h, p) => h('details', { main: true }, h('summary', {}, p.summary), h('div', { class: 'nav-drawer-section' }, p.children)),
};

export interface TabListProps {
  /** What the tabs go through, for screen readers. */
  label: string;
  /** With an icon on top, only with text, or in one piece like a pill. By default, `primary`. */
  variant?: 'primary' | 'secondary' | 'segmented' | undefined;
  /** Slides sideways when the tabs do not fit. */
  scrollable?: boolean | undefined;
  /** The arrows open the tabs on the way (`automatic`, by default), or they only open with Enter or Space. */
  activation?: 'automatic' | 'manual' | undefined;
}
/** The row of tabs, inside `Tabs`. */
export const tabList: Part<TabListProps> = {
  name: 'TabList',
  text: ['label', 'variant', 'activation'],
  flags: ['scrollable'],
  live: live.tabList,
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'tabs', role: 'tablist', 'aria-label': p.label, data: { variant: p.variant, scrollable: p.scrollable, manual: true } },
      p.children,
    ),
};

/** What a tab and its panel know from the `Tabs` around them. */
export interface TabState {
  /** Ties each tab to its panel. */
  value: string;
  group: string;
  active: boolean;
}
/** An `id` cannot have spaces: `aria-controls` would take it for several. */
const tabId = (p: TabState, piece: string) => `${p.group}-${piece}-${p.value.replace(/\s+/g, '-')}`;
/** One of the tabs. An icon can go before its text. */
export const tab: Part<TabState & Pick<Pressable, 'disabled'>> = {
  name: 'Tab',
  text: ['value', 'group'],
  flags: ['active', 'disabled'],
  draw: (h, p) =>
    h(
      'button',
      {
        main: true,
        type: 'button',
        class: 'tab',
        role: 'tab',
        id: tabId(p, 'tab'),
        tabindex: p.active ? 0 : -1,
        disabled: p.disabled || undefined,
        'aria-selected': p.active ? 'true' : 'false',
        'aria-controls': tabId(p, 'panel'),
      },
      p.children,
    ),
};
/** What shows with a tab. */
export const tabPanel: Part<TabState> = {
  name: 'TabPanel',
  text: ['value', 'group'],
  flags: ['active'],
  draw: (h, p) =>
    h(
      'div',
      { main: true, role: 'tabpanel', id: tabId(p, 'panel'), 'aria-labelledby': tabId(p, 'tab'), hidden: p.active ? undefined : true },
      p.children,
    ),
};

export interface BreadcrumbProps {
  /** What it is, for screen readers. By default, the word of the language in use. */
  label?: string | undefined;
}
/** The way to where the user is. */
export const breadcrumb: Part<BreadcrumbProps> = {
  name: 'Breadcrumb',
  text: ['label'],
  draw: (h, p) => h('nav', { main: true, 'aria-label': p.label ?? getLabels().breadcrumb }, h('ol', { class: 'breadcrumb' }, p.children)),
};

export interface BreadcrumbItemProps {
  /** Where it goes. The last one, where the user is, has none. */
  href?: string | undefined;
}
/** One of the steps of the way. */
export const breadcrumbItem: Part<BreadcrumbItemProps> = {
  name: 'BreadcrumbItem',
  boxed: true,
  text: ['href'],
  draw: (h, p) =>
    h(
      'li',
      { box: true },
      p.href === undefined
        ? h('span', { main: true, 'aria-current': 'page' }, p.children)
        : h('a', { main: true, href: p.href }, p.children),
    ),
};

export interface StepperProps {
  /** What its steps are for, for screen readers. */
  label?: string | undefined;
  /** Name of each step. One with `error` shows that something is wrong with it. */
  steps: ReadonlyArray<string | { label: string; error?: boolean }>;
  /** Position of the one the user is in, from 0. The ones before are done. */
  current: number;
  /** In a row or in a column. */
  orientation?: 'horizontal' | 'vertical' | undefined;
  /** With it, each step is a button, and this says which one has been pressed. */
  onChange?: ((event: ElementEvent<HTMLOListElement, CustomEvent<StepperDetail>>) => void) | undefined;
}
/** The page hears it as any other event, and so does whoever listens further up. */
function pressStep(event: Event, index: number, onChange: NonNullable<StepperProps['onChange']>): void {
  const list = (event.currentTarget as Element).closest<HTMLOListElement>(sel('stepper'))!;
  list.addEventListener('change', onChange as EventListener, { once: true });
  emitValue<StepperDetail>(list, 'change', { index });
}
/** The steps of something long, and which ones are done. */
export const stepper: Part<StepperProps> = {
  name: 'Stepper',
  text: ['label', 'current', 'orientation'],
  objects: ['steps'],
  events: ['change'],
  draw(h, p) {
    const { completed, hasError } = getLabels();
    return h(
      'ol',
      { main: true, class: 'stepper', 'aria-label': p.label, data: { orientation: p.orientation } },
      ...p.steps.map((step, i) => {
        const { label, error = false } = typeof step === 'string' ? { label: step } : step;
        const done = i < p.current;
        const inside = [
          h('span', { class: 'step-dot', 'aria-hidden': error ? 'true' : undefined }, error ? '!' : done ? svg(h, ICON_CHECK, { width: 16, height: 16 }) : String(i + 1)),
          h('span', {}, label),
          ...(error || done ? [h('span', { class: 'sr-only' }, `, ${error ? hasError : completed}`)] : []),
        ];
        const now = i === p.current ? 'step' : undefined;
        return h(
          'li',
          { key: i, class: 'step', data: { error, completed: done }, 'aria-current': p.onChange ? undefined : now },
          p.onChange
            ? h('button', { type: 'button', class: 'step-button', 'aria-current': now, onClick: (event: Event) => pressStep(event, i, p.onChange!) }, ...inside)
            : h('span', { class: 'step-button' }, ...inside),
        );
      }),
    );
  },
};

/* ------------------------------------------------------------------------------------------ Inputs */

interface FieldLook<Node> {
  /** Its name, which moves up to leave room for the text. */
  label?: Node;
  /** Help under the field. */
  helper?: Node;
  /** What is wrong with it. Without it, the browser says it when the form is sent. */
  error?: Node;
  /** With a border or with color. By default, `outlined`. */
  variant?: 'outlined' | 'filled' | undefined;
  /** Classic Compose styling: `4px` corners with notched outline or filled bottom indicator. */
  classic?: boolean | undefined;
  /** An icon or a button before the text. */
  leading?: Node;
  /** An icon or a button after the text. */
  trailing?: Node;
}

export interface TextFieldProps<Node = Content> extends FieldLook<Node> {
  /** Short text that is always before what is written, like `$`. */
  prefix?: string | undefined;
  /** Short text that is always after what is written, like `kg`. */
  suffix?: string | undefined;
  /** Counts the letters, up to `maxLength` if there is one. */
  counter?: boolean | undefined;
  /** Several lines. It grows with the text. */
  /** For a long text, in several lines. */
  multiline?: boolean | undefined;
}

/** What a field has around its control. */
const field = (
  h: Draw,
  p: FieldLook<Content> & { prefix?: Content; suffix?: Content },
  id: string,
  control: Content,
  counter?: Content,
  place: NodeAttributes = { box: true },
) =>
  h(
    'div',
    {
      ...place,
      class: 'field',
      data: { ...place.data, variant: p.variant, style: p.classic ? 'classic' : undefined, error: some(p.error), manual: true },
    },
    h(
      'div',
      { class: 'field-box' },
      p.leading,
      some(p.prefix) && h('span', { class: 'field-prefix' }, p.prefix),
      control,
      some(p.label) && h('label', { class: 'field-label', for: id }, p.label),
      some(p.suffix) && h('span', { class: 'field-suffix' }, p.suffix),
      p.trailing,
    ),
    h(
      'div',
      { class: 'field-supporting', id: `${id}-help` },
      some(p.helper) && h('span', { data: { 'helper-msg': true } }, p.helper),
      h('span', { data: { 'error-msg': true }, role: 'alert' }, p.error),
      counter,
    ),
  );
const FIELD_SLOTS = ['label', 'helper', 'error', 'leading', 'trailing'] as const;
const fieldControl = (p: FieldLook<Content>, id: string) => ({
  main: true,
  id,
  class: 'field-input',
  'aria-describedby': `${id}-help`,
  'aria-invalid': some(p.error) ? 'true' : undefined,
});

/** A box to write in. */
export const textField: Part<TextFieldProps> = {
  name: 'TextField',
  boxed: true,
  text: ['variant', 'prefix', 'suffix'],
  flags: ['classic', 'counter', 'multiline'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  model: 'value',
  live: live.field,
  draw: (h, p, id) =>
    field(
      h,
      p,
      id,
      h(p.multiline ? 'textarea' : 'input', { placeholder: ' ', ...fieldControl(p, id) }),
      p.counter && h('span', { data: { counter: true } }),
    ),
};

export interface MaskedFieldProps<Node = Content> extends Omit<TextFieldProps<Node>, 'multiline'> {
  /** The shape of the text, as in `createMask`: `00/00/0000`. */
  mask: string;
}
/** A box for a text with a shape: a phone, a card, the plate of a car. */
export const maskedField: Part<MaskedFieldProps> = {
  name: 'MaskedField',
  boxed: true,
  text: ['variant', 'prefix', 'suffix', 'mask'],
  flags: ['counter'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  model: 'value',
  live: live.maskedField,
  draw: (h, p, id) =>
    field(h, p, id, h('input', { placeholder: ' ', ...fieldControl(p, id) }), p.counter && h('span', { data: { counter: true } })),
};

/** The list that a field opens. */
const listbox = (h: Draw, options: readonly Choice[] | undefined, option: Part<OptionProps>, children: Content) =>
  h(
    'div',
    { class: 'listbox', popover: 'manual', role: 'listbox' },
    ...choices(options).map(({ value, label, disabled }) => h.part(option, { key: value, value, disabled }, label)),
    children,
  );

export interface NativeSelectProps<Node = Content> extends FieldLook<Node> {
  /** What can be chosen. `<option>` can also go inside. */
  options?: readonly Choice[] | undefined;
}
/** A field to choose one of a few options, with the list of the browser. */
export const nativeSelect: Part<NativeSelectProps> = {
  name: 'NativeSelect',
  boxed: true,
  text: ['variant'],
  objects: ['options'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  model: 'value',
  live: live.field,
  draw: (h, p, id) =>
    field(
      h,
      p,
      id,
      h(
        'select',
        fieldControl(p, id),
        ...choices(p.options).map(({ value, label, disabled }) => h('option', { key: value, value, disabled }, label)),
        p.children,
      ),
    ),
};

/** A button at the end of a field. */
const fieldButton = (h: Draw, name: string, path: string, label: string | undefined) =>
  h('button', { type: 'button', class: 'button icon-button', data: { [name]: true }, 'aria-label': label }, svg(h, path));

/** What goes in a `Combobox`, besides its options. */
export interface ComboboxContent<Node = Content> extends FieldLook<Node> {
  /** What can be chosen. `ComboboxOption` can also go inside. */
  options?: readonly Choice[] | undefined;
  /** With a button that empties the field. */
  clearable?: boolean | undefined;
}
/** A text field with a list to choose from. */
export const combobox: Part<ComboboxContent> = {
  name: 'Combobox',
  text: ['variant'],
  flags: ['clearable'],
  objects: ['options'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  live: live.field,
  draw: (h, p, id) => {
    const trailing = p.clearable ? h.group(fieldButton(h, 'clear', ICON_CLOSE, getLabels().clear), p.trailing) : p.trailing;
    const control = h('input', { ...fieldControl(p, id), main: false, placeholder: ' ', autocomplete: 'off' });
    return h(
      comboboxBinding,
      { main: true },
      field(h, { ...p, trailing }, id, control, undefined, {}),
      listbox(h, p.options, comboboxOption, p.children),
    );
  },
};

export interface OptionProps {
  /** What the form sends. By default, its text. */
  value?: string | undefined;
  /** It shows, but cannot be chosen. */
  disabled?: boolean | undefined;
}
const drawOption: Part<OptionProps>['draw'] = (h, p) =>
  h('div', { main: true, class: 'option', role: 'option', data: { value: p.value }, 'aria-disabled': p.disabled || undefined }, p.children);

/** One of the options of a `Combobox`. */
export const comboboxOption: Part<OptionProps> = { name: 'ComboboxOption', text: ['value'], flags: ['disabled'], draw: drawOption };

/** What goes in a `Select`, besides its value. */
export interface SelectContent<Node = Content> extends FieldLook<Node> {
  /** What can be chosen. `SelectOption` can also go inside. */
  options?: readonly Choice[] | undefined;
}
/** A field that opens a list to choose one option. */
export const select: Part<SelectContent> = {
  name: 'Select',
  text: ['variant'],
  objects: ['options'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  live: live.field,
  draw: (h, p, id) => {
    const name = some(p.label) ? `${id}-name` : undefined;
    // Also here, for the page to have its text before the script comes
    const chosen = choices(p.options).find(({ value }) => value === h.given.value)?.label;
    const text = chosen ?? h.given.placeholder;
    const control = h(
      'button',
      { ...fieldControl(p, id), main: false, type: 'button', class: 'field-input select-trigger', role: 'combobox', 'aria-labelledby': name },
      h('span', { class: 'select-value' }, text),
      svg(h, ICON_DROP, { class: 'select-arrow' }),
    );
    return h(
      selectBinding,
      { main: true, data: { filled: some(chosen) } },
      field(h, { ...p, label: name && h('span', { id: name }, p.label) }, id, control, undefined, { data: { filled: some(text) } }),
      listbox(h, p.options, selectOption, p.children),
    );
  },
};

/** One of the options of a `Select`. */
export const selectOption: Part<OptionProps> = { name: 'SelectOption', text: ['value'], flags: ['disabled'], draw: drawOption };

/** What goes in a `NumberField`, besides its number. */
export interface NumberFieldContent<Node = Content> extends FieldLook<Node> {
  /** Short text that is always before the number. */
  prefix?: string | undefined;
  /** Short text that is always after the number. */
  suffix?: string | undefined;
  /** With a button to go down and another one to go up. By default, `true`. */
  buttons?: boolean | undefined;
}
/** A field for a number, which it shows as the language writes it. */
export const numberField: Part<NumberFieldContent> = {
  name: 'NumberField',
  text: ['variant', 'prefix', 'suffix'],
  flags: ['buttons'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  live: live.field,
  draw: (h, p, id) => {
    const trailing = h.group(
      p.trailing,
      ...(p.buttons === false
        ? []
        : [fieldButton(h, 'step-down', ICON_REMOVE, getLabels().decrease), fieldButton(h, 'step-up', ICON_ADD, getLabels().increase)]),
    );
    const control = h('input', { ...fieldControl(p, id), main: false, placeholder: ' ', autocomplete: 'off' });
    // They are already here, if they have to be
    return h(numberFieldBinding, { main: true, buttons: false }, field(h, { ...p, trailing }, id, control, undefined, {}), p.children);
  },
};

/** What goes in a `DateField`, besides its date. */
export interface DateFieldContent<Node = Content> extends FieldLook<Node> {
  /** With a button that empties the field. */
  clearable?: boolean | undefined;
}
/** A field to write a date in, or to choose it in the calendar that its button opens. */
export const dateField: Part<DateFieldContent> = {
  name: 'DateField',
  text: ['variant'],
  flags: ['clearable'],
  slots: FIELD_SLOTS,
  defaults: 'field',
  ids: true,
  live: live.field,
  draw: (h, p, id) => {
    const trailing = h.group(
      p.clearable && fieldButton(h, 'clear', ICON_CLOSE, getLabels().clear),
      p.trailing,
      fieldButton(h, 'calendar-toggle', ICON_CALENDAR, getLabels().chooseDate),
    );
    const control = h('input', { ...fieldControl(p, id), main: false, placeholder: ' ', autocomplete: 'off' });
    return h(dateFieldBinding, { main: true }, field(h, { ...p, trailing }, id, control, undefined, {}));
  },
};

export interface OtpInputContent {
  /** Something is wrong with it. */
  error?: boolean | undefined;
}
/** One box for each character of a code that arrives by message, or of a PIN. */
export const otpInput: Part<OtpInputContent> = {
  name: 'OtpInput',
  flags: ['error'],
  draw: (h, p) => h(otpInputBinding, { main: true, data: { error: p.error } }),
};

export interface CheckboxProps {
  /** Neither on nor off: only some of what it covers is. */
  indeterminate?: boolean | undefined;
  /** Something is wrong with it. */
  error?: boolean | undefined;
}
/** Something that can be on or off, on its own. Its text goes inside. */
export const checkbox: Part<CheckboxProps> = {
  name: 'Checkbox',
  boxed: true,
  flags: ['indeterminate', 'error'],
  model: 'checked',
  live: live.checkbox,
  draw: (h, p) =>
    h('label', { box: true, class: 'checkbox', data: { error: p.error } }, h('input', { main: true, type: 'checkbox' }), p.children),
};

export interface RadioProps {
  /** Something is wrong with it. */
  error?: boolean | undefined;
}
/** One option of several. The ones that go together have the same `name`. Its text goes inside. */
export const radio: Part<RadioProps> = {
  name: 'Radio',
  boxed: true,
  flags: ['error'],
  model: 'checked',
  draw: (h, p) => h('label', { box: true, class: 'radio', data: { error: p.error } }, h('input', { main: true, type: 'radio' }), p.children),
};

export interface SwitchProps {
  /** Icons in the handle: a check when it is on, or also a cross when it is off. */
  icons?: 'selected' | 'both' | undefined;
  /** The text goes first, and the switch at the end of the row. */
  end?: boolean | undefined;
  /** Something is wrong with it. */
  error?: boolean | undefined;
}
/** Turns one thing on or off, right away. Its text goes inside. */
export const switchPart: Part<SwitchProps> = {
  name: 'Switch',
  boxed: true,
  text: ['icons'],
  flags: ['end', 'error'],
  model: 'checked',
  draw: (h, p) =>
    h(
      'label',
      { box: true, class: 'switch', data: { icons: p.icons, label: p.end ? 'end' : undefined, error: p.error } },
      h('input', { main: true, type: 'checkbox', role: 'switch' }),
      p.children,
    ),
};

export interface FieldsetProps<Node = Content> {
  /** What the group asks for. */
  legend: Node;
}
/** Controls that answer the same question. */
export const fieldset: Part<FieldsetProps> = {
  name: 'Fieldset',
  slots: ['legend'],
  draw: (h, p) => h('fieldset', { main: true, class: 'fieldset' }, h('legend', {}, p.legend), p.children),
};

export interface SearchBarProps<Node = Content> {
  /** What it looks for, for screen readers. By default, its `placeholder`. */
  label?: string | undefined;
  /** What shows while nothing is written. */
  placeholder?: string | undefined;
  /** An icon or a button before the text. It draws a magnifying glass if you say nothing, and nothing with `false`. */
  leading?: Node;
  /** A button or a photo after the text. */
  trailing?: Node;
  /** It is a button with the text of `placeholder`, which opens a `SearchView`. */
  interactive?: boolean | undefined;
}
/** A box to look for something. */
export const searchBar: Part<SearchBarProps> = {
  name: 'SearchBar',
  boxed: true,
  text: ['label', 'placeholder'],
  flags: ['interactive'],
  slots: ['leading', 'trailing'],
  model: 'value',
  draw: (h, p) => {
    const leading = p.leading ?? svg(h, ICON_SEARCH);
    return p.interactive
      ? h('button', { main: true, box: true, type: 'button', class: 'search-bar', 'aria-label': p.label }, leading, p.placeholder, p.trailing)
      : h('label', { box: true, class: 'search-bar' }, leading, h('input', { main: true, type: 'search', placeholder: p.placeholder, 'aria-label': p.label }), p.trailing);
  },
};

export interface SearchViewProps<Node = Content> {
  /** Whether it shows. */
  open: boolean;
  /** Where it looks. It shows while nothing is written, and screen readers say it. */
  label: string;
  /** What is written. */
  value?: string | undefined;
  /** What it starts with, when the component keeps it by itself. */
  defaultValue?: string | undefined;
  /**
   * Which results stay while typing: the ones that have every word, or the ones that start with the text. With `none`
   * they all stay, because the page brings the right ones. By default, `contains`.
   */
  filterMode?: 'contains' | 'starts-with' | 'none' | undefined;
  /** `divided` puts the box and the results on the same surface, with a line between them. */
  variant?: 'contained' | 'divided' | undefined;
  /** The results are on their way. */
  loading?: boolean | undefined;
  /** What goes before the text. By default, a button that closes it. */
  leading?: Node;
  /** What goes after the text: a button to speak, for example. */
  trailing?: Node;
  /** What was looked for before, which shows while nothing is written. Pressing a row writes it. */
  recent?: Node;
  /** What shows when nothing matches. By default, a short text. */
  empty?: Node;
  /** What closes it: also a press outside, only the Escape key, or nothing. By default, `any`. */
  closedby?: 'any' | 'closerequest' | 'none' | undefined;
  /** `id` of the button that it grows from when it opens, and goes back to. */
  morphFrom?: string | undefined;
  /** The text has changed, even by one letter: `detail` has its `value`. */
  onInput?: ((event: ElementEvent<HTMLDialogElement, CustomEvent<SearchViewInputDetail>>) => void) | undefined;
  /** The text is settled: with Enter, on leaving the box, with a recent search or with the button that empties it. */
  onChange?: ((event: ElementEvent<HTMLDialogElement, CustomEvent<SearchViewInputDetail>>) => void) | undefined;
  /** A result has been chosen: `detail` has `value`, `label` and `item`. With `preventDefault()` the view stays open. */
  onSelect?: ((event: ElementEvent<HTMLDialogElement, CustomEvent<SearchViewDetail>>) => void) | undefined;
}
/** A box to look for something, over the page, with the results under it. `onClose` says that it has closed. */
export const searchView: Part<SearchViewProps> = {
  name: 'SearchView',
  text: ['label', 'value', 'defaultValue', 'filterMode', 'variant', 'closedby', 'morphFrom'],
  flags: ['open', 'loading'],
  events: ['input', 'change', 'select'],
  slots: ['leading', 'trailing', 'recent', 'empty'],
  model: 'open',
  models: { value: ({ value }: SearchViewInputDetail) => value },
  modelsOn: 'input',
  live: live.searchView,
  remember: live.startValue,
  draw: (h, p) => {
    const labels = getLabels();
    const close = (event: Event) => (event.currentTarget as Element).closest('dialog')!.close();
    return h(
      'dialog',
      { main: true, class: 'search-view', 'aria-label': p.label, closedby: p.closedby ?? 'any', data: { variant: p.variant } },
      h(
        'div',
        { class: 'search-view-header', role: 'search' },
        p.leading ?? h.part(iconButton, { label: labels.close, onClick: close }, svg(h, ICON_BACK, { data: { 'flip-rtl': true } })),
        h('input', { type: 'search', placeholder: p.label, 'aria-label': p.label, autocomplete: 'off', enterkeyhint: 'search' }),
        h.part(iconButton, { label: labels.clear, hidden: true, [dataAttr('clear')]: '' }, svg(h, ICON_CLOSE)),
        p.trailing,
      ),
      h(
        'div',
        { class: 'search-view-results', 'aria-busy': p.loading ? 'true' : undefined },
        some(p.recent) && h('div', { data: { recent: true } }, p.recent),
        p.children,
        h('div', { data: { empty: true }, hidden: true }, p.empty),
      ),
    );
  },
};

/* ------------------------------------------------------------------------------------------- Menus */

export interface MenuProps<Node = Content> {
  /** The button that opens it. */
  trigger?: Node;
  /** With the third color of the theme. */
  variant?: 'standard' | 'vibrant' | undefined;
  /** Where it opens, around its button. By default, `bottom-start`; inside another menu, `end`, next to its option. */
  placement?: 'bottom-start' | 'bottom-end' | 'bottom' | 'top-start' | 'top-end' | 'top' | 'start' | 'end' | undefined;
}
/** Options that open from a button. It closes once one is chosen. */
export const menu: Part<MenuProps> = {
  name: 'Menu',
  text: ['variant', 'placement'],
  slots: ['trigger'],
  ids: true,
  live: live.menu,
  draw: (h, p, id) =>
    h.group(
      some(p.trigger) && h.extend(p.trigger, { popovertarget: id, 'aria-haspopup': 'menu' }),
      h('div', { main: true, id, class: 'menu', popover: 'auto', role: 'menu', data: { variant: p.variant, placement: p.placement, manual: true } }, p.children),
    ),
};

export interface ContextMenuProps<Node = Content> {
  /** The items of the menu. */
  menu: Node;
  /** With the third color of the theme. */
  variant?: 'standard' | 'vibrant' | undefined;
  /** Pixels left up to the edges of the window. By default, 8. */
  padding?: number | undefined;
  /** The menu is about to open, or it has closed: `detail` has `open`, and `target`, what has been pressed. */
  onOpenChange?: ((event: ElementEvent<HTMLElement, CustomEvent<ContextMenuDetail>>) => void) | undefined;
}
/** An area with a menu of its own: with the right button, with press and hold, or with Shift + F10. */
export const contextMenu: Part<ContextMenuProps> = {
  name: 'ContextMenu',
  text: ['variant', 'padding'],
  slots: ['menu'],
  events: ['openchange'],
  live: live.contextMenu,
  draw: (h, p) =>
    h.group(
      h('div', { main: true }, p.children),
      h('div', { class: 'menu', popover: 'auto', role: 'menu', data: { variant: p.variant, manual: true } }, p.menu),
    ),
};

export interface MenuItemProps<Node = Content> extends Pressable {
  /** An icon before the text. */
  leading?: Node;
  /** Smaller text under the main one. */
  supporting?: Node;
  /** What goes at the end: a key or an icon. */
  trailing?: Node;
  /** With it, the item can be on or off, and the menu stays open. */
  checked?: boolean | undefined;
  /** The menu stays open when it is chosen. */
  keepOpen?: boolean | undefined;
}
/** One of the options of a menu. */
export const menuItem: Part<MenuItemProps> = {
  name: 'MenuItem',
  text: ['href'],
  flags: ['disabled', 'checked', 'keepOpen'],
  slots: ['leading', 'supporting', 'trailing'],
  draw: (h, p) =>
    h(
      tagOf(p),
      {
        main: true,
        class: 'menu-item',
        // The page says whether it is on, so the menu does not switch it
        data: { 'keep-open': p.keepOpen, manual: p.checked !== undefined },
        ...pressable(p),
        // An option that is off can still be read with the arrows: the menu is what does not let it be chosen
        disabled: undefined,
        'aria-disabled': p.disabled ? 'true' : undefined,
        role: p.checked === undefined ? 'menuitem' : 'menuitemcheckbox',
        'aria-checked': p.checked,
      },
      p.leading,
      h(
        'span',
        {},
        some(p.supporting) ? h('span', { style: { display: 'block' } }, p.children) : p.children,
        some(p.supporting) && h('span', { class: 'menu-item-supporting' }, p.supporting),
      ),
      some(p.trailing) && h('span', { class: 'menu-item-trailing' }, p.trailing),
    ),
};

export interface MenuGroupProps {
  /** Title of the group. */
  label?: string | undefined;
  /** Stack vertically, or lay out horizontally as a segmented quick-action row. */
  orientation?: 'vertical' | 'horizontal' | undefined;
}
/** Options that go together, on a surface of their own. */
export const menuGroup: Part<MenuGroupProps> = {
  name: 'MenuGroup',
  text: ['label', 'orientation'],
  draw: (h, p) =>
    h(
      'div',
      { main: true, class: 'menu-group', role: 'group', 'aria-label': p.label, data: { orientation: p.orientation } },
      p.label && h('span', { class: 'menu-label', 'aria-hidden': 'true' }, p.label),
      p.children,
    ),
};

export interface PullToRefreshProps {
  /** Whether a refresh is currently active. */
  refreshing?: boolean | undefined;
  /** Adjusted pull distance (px) before refreshing starts. By default, `80`. */
  threshold?: number | undefined;
  /** Disables the pull gesture. */
  disabled?: boolean | undefined;
  /** `id` of the scrollable element inside. By default, the container itself. */
  scrollTarget?: string | undefined;
  /** Fired when the user releases past `threshold`. */
  onRefresh?: ((event: ElementEvent<HTMLElement>) => void) | undefined;
}
/** Pulls down a contained loading indicator from the top to refresh content. */
export const pullToRefresh: Part<PullToRefreshProps> = {
  name: 'PullToRefresh',
  text: ['threshold', 'scrollTarget'],
  flags: ['refreshing', 'disabled'],
  events: ['refresh'],
  live: live.pullToRefresh,
  draw: (h, p) =>
    h(
      'div',
      {
        main: true,
        class: 'pull-to-refresh',
        data: { refreshing: p.refreshing, threshold: p.threshold, disabled: p.disabled, 'scroll-target': p.scrollTarget, manual: true },
      },
      p.children,
    ),
};

export interface ScrollbarProps {
  /** Scroll axis. By default, `vertical`. */
  orientation?: 'vertical' | 'horizontal' | undefined;
  /** Auto-fades when idle. By default, `true`. */
  fade?: boolean | undefined;
  /** Idle delay in ms before fading out. By default, `400`. */
  fadeDelay?: number | undefined;
  /** Minimum thumb length in px. By default, `24`. */
  thumbMinLength?: number | undefined;
}
/** Scrollable container with a Material 3 interactive overlay scrollbar. */
export const scrollbar: Part<ScrollbarProps> = {
  name: 'Scrollbar',
  text: ['orientation', 'fadeDelay', 'thumbMinLength'],
  flags: ['fade'],
  live: live.scrollbar,
  draw: (h, p) =>
    h(
      'div',
      {
        main: true,
        class: 'scrollbar',
        data: { orientation: p.orientation, fade: p.fade, 'fade-delay': p.fadeDelay, 'thumb-min-length': p.thumbMinLength, manual: true },
      },
      p.children,
    ),
};
/** A line between two options. */
export const menuDivider: Part = {
  name: 'MenuDivider',
  draw: (h) => h('hr', { main: true, class: 'menu-divider' }),
};

/** What goes in a `Tooltip`, besides its text. */
export interface TooltipContent<Node = Content> {
  /** The control that it explains. Without it, the one right before, or the one of `for`. */
  trigger?: Node;
  /** A title over the text. With it, the tooltip is `rich`. */
  title?: Node;
  /** One or two text buttons. With them, the tooltip is `rich`. */
  actions?: Node;
}
/** What a control does, on hover, on focus or on press and hold. */
export const tooltip: Part<TooltipContent> = {
  name: 'Tooltip',
  slots: ['trigger', 'title', 'actions'],
  draw: (h, p) =>
    h.group(
      p.trigger,
      h(
        tooltipBinding,
        some(p.title) || some(p.actions) ? { main: true, variant: 'rich' } : { main: true },
        some(p.title) && h('div', { class: 'tooltip-title' }, p.title),
        p.children,
        some(p.actions) && h('div', { class: 'tooltip-actions' }, p.actions),
      ),
    ),
};

/* ------------------------------------------------------------------------------- Dialogs and sheets */

export interface DialogProps<Node = Content> {
  /** Whether it shows. */
  open: boolean;
  /** What it asks or says, in a few words. */
  title?: Node;
  /** An icon over the title. */
  icon?: Node;
  /** Its buttons. */
  actions?: Node;
  /** What closes it besides its buttons: also a press outside, only the Escape key, or nothing. By default, `any`. */
  closedby?: 'any' | 'closerequest' | 'none' | undefined;
  /** Takes the whole screen on a phone. */
  fullscreen?: boolean | undefined;
  /** `id` of the button, the card or the FAB that it grows from when it opens, and goes back to. */
  morphFrom?: string | undefined;
}
/** A question or a task over the page, which waits until it is done. `onClose` says that it has closed. */
export const dialog: Part<DialogProps> = {
  name: 'Dialog',
  text: ['closedby', 'morphFrom'],
  flags: ['open', 'fullscreen'],
  slots: ['title', 'icon', 'actions'],
  ids: true,
  model: 'open',
  live: live.modal,
  draw: (h, p, id) =>
    h(
      'dialog',
      {
        main: true,
        class: 'dialog',
        closedby: p.closedby ?? 'any',
        'aria-labelledby': some(p.title) ? `${id}-title` : undefined,
        data: { fullscreen: p.fullscreen },
      },
      some(p.icon) && h('span', { class: 'dialog-icon', 'aria-hidden': 'true' }, p.icon),
      some(p.title) && h('h2', { id: `${id}-title`, class: 'dialog-title' }, p.title),
      some(p.children) && h('div', { class: 'dialog-body' }, p.children),
      some(p.actions) && h('div', { class: 'dialog-actions' }, p.actions),
    ),
};

export interface SheetProps<Node = Content> {
  /** Whether it shows. */
  open: boolean;
  /** Its title. */
  title?: Node;
  /** Its buttons, which stay in place while the rest scrolls. */
  footer?: Node;
  /** With a button that closes it, next to its title. By default, the ones at a side and the `standard` ones have it. */
  closeButton?: boolean | undefined;
  /** Side of the screen it comes from. By default, `bottom`. */
  edge?: 'bottom' | 'top' | 'start' | 'end' | undefined;
  /** `standard` sits beside the page and does not cover it. */
  variant?: 'modal' | 'standard' | undefined;
  /** Away from the edge, with every corner round. */
  detached?: boolean | undefined;
  /** Heights where one from the bottom stops, from the lowest to the tallest: `half`, `full`, `40%`, `320px`. */
  detents?: readonly SheetDetent[] | undefined;
  /** The height it opens at. By default, the lowest. */
  detent?: SheetDetent | undefined;
  /** With `detents`, it closes when it is dragged down. By default, it does. */
  hideable?: boolean | undefined;
  /** With `detents`, it has opened at a height or changed to another. */
  onDetentChange?: ((event: ElementEvent<HTMLDialogElement, CustomEvent<BottomSheetDetail>>) => void) | undefined;
  /** One at the side can be made wider or narrower. */
  resizable?: boolean | undefined;
  /** Narrowest it gets with `resizable`, in pixels. By default, 260. */
  minWidth?: number | undefined;
  /** Widest it gets with `resizable`, in pixels. By default, 640. */
  maxWidth?: number | undefined;
  /** With `resizable`, its width has changed. */
  onSizeChange?: ((event: ElementEvent<HTMLDialogElement, CustomEvent<SideSheetDetail>>) => void) | undefined;
  /**
   * What closes it besides its buttons: also a press outside, only the Escape key, or nothing. A `standard` one stays
   * until the page closes it. By default, `any`.
   */
  closedby?: 'any' | 'closerequest' | 'none' | undefined;
}
/** A panel that comes from an edge of the screen. `onClose` says that it has closed. */
export const sheet: Part<SheetProps> = {
  name: 'Sheet',
  text: ['edge', 'variant', 'closedby', 'detent', 'minWidth', 'maxWidth'],
  flags: ['open', 'closeButton', 'detached', 'hideable', 'resizable'],
  objects: ['detents'],
  events: ['detentchange', 'sizechange'],
  slots: ['title', 'footer'],
  ids: true,
  model: 'open',
  live: live.modal,
  draw: (h, p, id) => {
    const closes = p.closeButton ?? (p.variant === 'standard' || p.edge === 'start' || p.edge === 'end');
    const close = (event: Event) => requestClose((event.currentTarget as Element).closest('dialog')!);
    return h(
      'dialog',
      {
        main: true,
        class: 'sheet',
        closedby: p.closedby ?? (p.variant === 'standard' ? undefined : 'any'),
        'aria-labelledby': some(p.title) ? `${id}-title` : undefined,
        data: {
          edge: p.edge ?? 'bottom',
          variant: p.variant === 'standard' ? 'standard' : undefined,
          detached: p.detached,
          detents: p.detents?.join(' '),
          resizable: p.resizable,
          manual: true,
        },
      },
      (some(p.title) || closes) &&
        h(
          'div',
          { class: 'sheet-header' },
          some(p.title) && h('h2', { id: `${id}-title`, class: 'title-large', style: { margin: 0 } }, p.title),
          closes && h.part(iconButton, { label: getLabels().close, onClick: close, style: { marginInlineStart: 'auto' } }, svg(h, ICON_CLOSE)),
        ),
      h('div', { class: 'sheet-content' }, p.children),
      some(p.footer) && h('div', { class: 'sheet-footer' }, p.footer),
    );
  },
};
