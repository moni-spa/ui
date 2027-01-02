# Classes and variables

Every CSS class, attribute, and variable in one searchable index.

## Where they are

Almost everything comes in the main stylesheet. What says “In another sheet” are utility classes that are imported apart, only if you use them.

```js
import '@moni-labs/ui/styles';
import '@moni-labs/ui/styles/utilities';
```

## Rows, stacks and grids

More in [Spacing & density](../espaciado-densidad/index.md).

- `.mn-container`: Takes the width up to 75rem, and stays in the middle
- `.mn-row`: Side by side, and on another line when they do not fit
- `.mn-stack`: One under another
- `.mn-grid`: As many columns as fit, none narrower than `--mn-grid-min`
- `.mn-justify-start`, `center`, `end`, `between`: `justify-content: flex-start / center / flex-end / space-between`
- `.mn-items-start`, `center`, `end`, `baseline`, `stretch`: `align-items: flex-start / center / flex-end / baseline / stretch`
- `.mn-nowrap`: `flex-wrap: nowrap`
- `.mn-grow`: Takes the room that is left
- `.mn-shrink-0`: `flex-shrink: 0`
- `.mn-w-full`: `inline-size: 100%`
- `.mn-h-full` (In another sheet): `block-size: 100%`
- `.mn-min-h-screen` (In another sheet): `min-block-size: 100dvh`

## Room

More in [Spacing & density](../espaciado-densidad/index.md).

- `.mn-gap-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`: `gap: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-p-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`: `padding: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-safe-top`: `padding-block-start: var(--mn-safe-top)`
- `.mn-safe-bottom`: `padding-block-end: var(--mn-safe-bottom)`
- `.mn-m-0`: `margin: 0`
- `.mn-px-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-inline: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-py-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-block: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-pt-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-block-start: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-pb-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-block-end: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-ps-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-inline-start: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-pe-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8` (In another sheet): `padding-inline-end: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px`
- `.mn-m-1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin: 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-mx-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-inline: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-my-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-block: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-mt-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-block-start: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-mb-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-block-end: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-ms-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-inline-start: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`
- `.mn-me-0`, `1`, `2`, `3`, `4`, `5`, `6`, `8`, `auto` (In another sheet): `margin-inline-end: 0 / 4px / 8px / 12px / 16px / 20px / 24px / 32px / auto`

## Colors

Each one paints the background with the color of its name, and the text with its own. The ones that start with `text-`, only the text.

`.mn-surface`, `.mn-surface-dim`, `.mn-surface-bright`, `.mn-surface-container-lowest`, `.mn-surface-container-low`, `.mn-surface-container`, `.mn-surface-container-high`, `.mn-surface-container-highest`, `.mn-inverse-surface`, `.mn-transparent`, `.mn-primary`, `.mn-secondary`, `.mn-tertiary`, `.mn-error`, `.mn-success`, `.mn-warning`, `.mn-info`, `.mn-primary-container`, `.mn-secondary-container`, `.mn-tertiary-container`, `.mn-error-container`, `.mn-success-container`, `.mn-warning-container`, `.mn-info-container`, `.mn-text-muted`, `.mn-text-primary`, `.mn-text-secondary`, `.mn-text-tertiary`, `.mn-text-error`, `.mn-text-success`, `.mn-text-warning`, `.mn-text-info`

## Corners, borders and shadow

More in [Shapes](../formas/index.md).

- `.mn-elevation-0`, `1`, `2`, `3`, `4`, `5`: The shadow of that level
- `.mn-round-none`, `xs`, `sm`, `md`, `lg`, `lg-inc`, `xl`, `xl-inc`, `xxl`, `full`: `border-radius: 0 / 4px / 8px / 12px / 16px / 20px / 28px / 32px / 48px / 9999px`
- `.mn-circle`: A circle
- `.mn-round-top`: Only the top ones, of 16px
- `.mn-round-bottom`: Only the bottom ones, of 16px
- `.mn-round-start`: Only the ones at the start, of 16px
- `.mn-round-end`: Only the ones at the end, of 16px
- `.mn-border`: `border: 1px solid var(--mn-color-outline-variant)`
- `.mn-border-0`: `border: 0`
- `.mn-border-strong` (In another sheet): `border: 1px solid var(--mn-color-outline)`
- `.mn-border-t` (In another sheet): `border-block-start: 1px solid var(--mn-color-outline-variant)`
- `.mn-border-b` (In another sheet): `border-block-end: 1px solid var(--mn-color-outline-variant)`
- `.mn-border-s` (In another sheet): `border-inline-start: 1px solid var(--mn-color-outline-variant)`
- `.mn-border-e` (In another sheet): `border-inline-end: 1px solid var(--mn-color-outline-variant)`

## Text

More in [Typography](../tipografia/index.md).

- `.mn-display-large`: `57px / 64px, 400`
- `.mn-display-medium`: `45px / 52px, 400`
- `.mn-display-small`: `36px / 44px, 400`
- `.mn-headline-large`: `32px / 40px, 400`
- `.mn-headline-medium`: `28px / 36px, 400`
- `.mn-headline-small`: `24px / 32px, 400`
- `.mn-title-large`: `22px / 28px, 400`
- `.mn-title-medium`: `16px / 24px, 500`
- `.mn-title-small`: `14px / 20px, 500`
- `.mn-body-large`: `16px / 24px, 400`
- `.mn-body-medium`: `14px / 20px, 400`
- `.mn-body-small`: `12px / 16px, 400`
- `.mn-label-large`: `14px / 20px, 500`
- `.mn-label-medium`: `12px / 16px, 500`
- `.mn-label-small`: `11px / 16px, 500`
- `.mn-type-expressive`: Applies the width, the weight and the slant of `--mn-font-…`
- `.mn-type-round`: Letters with round ends, if the font is variable
- `.mn-emphasized`: The same style, with more weight
- `.mn-text-trim`: Without the room above and below the letters
- `.mn-text-start`, `center`, `end`: `text-align: start / center / end`
- `.mn-italic`: `font-style: italic`
- `.mn-underline`: `text-decoration: underline; text-underline-offset: 0.18em`
- `.mn-uppercase`: `text-transform: uppercase; letter-spacing: 0.08em`
- `.mn-display-fluid`: A headline that grows with the window
- `.mn-tabular-nums`: Figures of the same width, so that they do not dance
- `.mn-truncate`: On one line, with an ellipsis when it does not fit
- `.mn-line-clamp`: On two lines, or on as many as `--mn-line-clamp` says
- `.mn-link`: A link inside a text

## Position and scrolling

More in [Spacing & density](../espaciado-densidad/index.md).

- `.mn-scroll-fade-top`: What scrolls fades out at the top
- `.mn-scroll-fade-bottom`: What scrolls fades out at the bottom
- `.mn-scroll-y` (In another sheet): `overflow-y: auto; overscroll-behavior-y: contain`
- `.mn-scroll-x` (In another sheet): `overflow-x: auto; overscroll-behavior-x: contain`
- `.mn-no-scrollbar` (In another sheet): `scrollbar-width: none`
- `.mn-overflow-hidden` (In another sheet): `overflow: hidden`
- `.mn-overflow-clip` (In another sheet): `overflow: clip`
- `.mn-overscroll-contain` (In another sheet): `overscroll-behavior: contain`
- `.mn-relative` (In another sheet): `position: relative`
- `.mn-absolute` (In another sheet): `position: absolute`
- `.mn-sticky` (In another sheet): `position: sticky; inset-block-start: 0`
- `.mn-fixed` (In another sheet): `position: fixed`
- `.mn-inset-0` (In another sheet): `inset: 0`
- `.mn-z-sticky`, `nav`, `fab` (In another sheet): `z-index: 10 / 15 / 20`

## What shows and what is pressed

More in [Spacing & density](../espaciado-densidad/index.md).

- `.mn-hide-compact`, `medium`, `expanded`, `large`, `extra-large`: Does not show in windows of that size
- `.mn-only-compact`, `medium`, `expanded`, `large`, `extra-large`: Only shows in windows of that size
- `.mn-opacity-0`, `38`, `60`, `100` (In another sheet): `opacity: 0 / 0.38 / 0.6 / 1`
- `.mn-pointer` (In another sheet): `cursor: pointer`
- `.mn-no-select` (In another sheet): `user-select: none`
- `.mn-no-pointer` (In another sheet): `pointer-events: none`

## States

More in [Elevation & surfaces](../elevacion/index.md).

- `.mn-interactive`: Answers to the pointer, the focus and the finger with its veil and its ripple
- `.mn-focus-ring`: The focus ring, when the keyboard gets to it
- `.mn-focus-ring-inner`: The same ring, on the inside
- `.mn-touch-target`: At least 48px for the finger, even if it looks smaller
- `.mn-panel`: Comes and goes smoothly as `hidden` is removed and added
- `.mn-sr-only`: It does not show, but screen readers read it

## Of the components

Each one leads to the page that explains it.

- [Accordion & dividers](../../componentes/accordion-divider/index.md): `.mn-accordion`, `.mn-accordion-body`, `.mn-divider`
- [App bars](../../componentes/app-bars/index.md): `.mn-app-bar`, `.mn-app-bar-bottom-row`, `.mn-app-bar-subtitle`, `.mn-app-bar-title`, `.mn-app-bar-titles`, `.mn-app-bar-top-row`
- [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md): `.mn-avatar`, `.mn-avatar-group`, `.mn-callout`, `.mn-callout-actions`, `.mn-callout-close`, `.mn-callout-icon`, `.mn-empty-state`, `.mn-empty-state-actions`, `.mn-empty-state-icon`, `.mn-empty-state-title`, `.mn-skeleton`
- [Badges](../../componentes/badges/index.md): `.mn-badge`, `.mn-badge-anchor`
- [Breadcrumb & stepper](../../componentes/navigation-extras/index.md): `.mn-breadcrumb`, `.mn-paginator`, `.mn-step`, `.mn-step-button`, `.mn-step-dot`, `.mn-stepper`, `.mn-tree`, `.mn-tree-chevron`, `.mn-tree-item`, `.mn-tree-row`, `.mn-tree-trailing`
- [Buttons](../../componentes/buttons/index.md): `.mn-button`
- [Button groups](../../componentes/button-groups/index.md): `.mn-button-group`
- [Cards](../../componentes/cards/index.md): `.mn-card`, `.mn-card-action`, `.mn-card-actions`, `.mn-card-body`, `.mn-card-media`
- [Carousel](../../componentes/carousel/index.md): `.mn-carousel`, `.mn-carousel-caption`, `.mn-carousel-item`, `.mn-carousel-media`, `.mn-carousel-next`, `.mn-carousel-prev`, `.mn-carousel-track`
- [Checkbox & radio](../../componentes/checkbox/index.md): `.mn-checkbox`, `.mn-fieldset`, `.mn-radio`
- [Chips](../../componentes/chips/index.md): `.mn-chip`, `.mn-chip-remove`, `.mn-chip-set`
- [Combobox](../../componentes/combobox/index.md): `.mn-combobox`, `.mn-listbox`, `.mn-option`
- [Command palette](../../componentes/command-palette/index.md): `.mn-command-item-desc`, `.mn-command-item-label`, `.mn-command-palette`, `.mn-command-shortcut`
- [Data table](../../componentes/data-table/index.md): `.mn-data-table`, `.mn-data-table-toolbar`, `.mn-table`, `.mn-table-container`, `.mn-table-num`
- [Date & time](../../componentes/date-time-pickers/index.md): `.mn-date-field`, `.mn-date-picker`, `.mn-date-picker-actions`, `.mn-date-picker-headline`, `.mn-scroll-field`, `.mn-scroll-time-picker`, `.mn-scroll-time-picker-controls`, `.mn-time-picker`, `.mn-time-picker-actions`, `.mn-time-picker-sep`
- [Dialogs](../../componentes/dialogs/index.md): `.mn-dialog`, `.mn-dialog-actions`, `.mn-dialog-body`, `.mn-dialog-icon`, `.mn-dialog-title`
- [Layouts](../../componentes/layout-containers/index.md): `.mn-drag-handle`, `.mn-scaffold`, `.mn-scrollbar`, `.mn-shell`, `.mn-slide-group`, `.mn-slide-group-track`, `.mn-split-pane`
- [Navigation drawer](../../componentes/navigation-drawer/index.md): `.mn-drawer-container`, `.mn-nav-drawer`, `.mn-nav-drawer-header`, `.mn-nav-drawer-item`, `.mn-nav-drawer-section`
- [Extended FABs](../../componentes/extended-fabs/index.md): `.mn-fab`
- [FAB menu](../../componentes/fab-menu/index.md): `.mn-fab-menu`, `.mn-fab-menu-item`
- [Text fields](../../componentes/text-fields/index.md): `.mn-field`, `.mn-field-box`, `.mn-field-file`, `.mn-field-file-add`, `.mn-field-file-value`, `.mn-field-group`, `.mn-field-label`, `.mn-field-prefix`, `.mn-field-suffix`, `.mn-field-supporting`, `.mn-field-swatch`, `.mn-number-field`
- [Select](../../componentes/select/index.md): `.mn-field-input`, `.mn-select`, `.mn-select-trigger`, `.mn-select-value`
- [Elevation & surfaces](../elevacion/index.md): `.mn-glass`, `.mn-media`, `.mn-scrim`
- [Spacing & density](../espaciado-densidad/index.md): `.mn-grid-12`
- [Icon buttons](../../componentes/icon-buttons/index.md): `.mn-icon-button`
- [Lists](../../componentes/lists/index.md): `.mn-list`, `.mn-list-drag-handle`, `.mn-list-expand`, `.mn-list-item`, `.mn-list-item-body`, `.mn-list-item-headline`, `.mn-list-item-media`, `.mn-list-item-overline`, `.mn-list-item-supporting`, `.mn-list-item-trailing`, `.mn-swipe-action`, `.mn-swipe-actions`, `.mn-swipe-content`, `.mn-swipe-reveal`
- [Progress & loading](../../componentes/progress-indicators/index.md): `.mn-loading-indicator`, `.mn-loading-indicator-shape`, `.mn-progress`, `.mn-progress-active`, `.mn-progress-circular`, `.mn-progress-circular-wavy`, `.mn-progress-ring`, `.mn-progress-track`, `.mn-progress-wavy`, `.mn-pull-to-refresh`
- [Menus](../../componentes/menus/index.md): `.mn-menu`, `.mn-menu-divider`, `.mn-menu-gap`, `.mn-menu-group`, `.mn-menu-item`, `.mn-menu-item-supporting`, `.mn-menu-item-trailing`, `.mn-menu-label`
- [Navigation bar & rail](../../componentes/navigation-bar/index.md): `.mn-nav-bar`, `.mn-nav-item`, `.mn-nav-item-pill`, `.mn-nav-rail`, `.mn-nav-rail-section`
- [Verification code](../../componentes/otp-input/index.md): `.mn-otp-input`
- [Typography](../tipografia/index.md): `.mn-prose`
- [Search](../../componentes/search/index.md): `.mn-search-bar`, `.mn-search-bar-avatar`, `.mn-search-view`, `.mn-search-view-header`, `.mn-search-view-results`
- [Sliders](../../componentes/sliders/index.md): `.mn-seekbar`, `.mn-slider`, `.mn-slider-icon`
- [Shapes](../formas/index.md): `.mn-shape`, `.mn-shape-spin`
- [Sheets](../../componentes/sheets/index.md): `.mn-sheet`, `.mn-sheet-content`, `.mn-sheet-footer`, `.mn-sheet-header`
- [Snackbar](../../componentes/snackbar/index.md): `.mn-snackbar`, `.mn-snackbar-action`, `.mn-snackbar-close`
- [Split buttons](../../componentes/split-buttons/index.md): `.mn-split-button`
- [Switch](../../componentes/switch/index.md): `.mn-switch`
- [Tabs](../../componentes/tabs/index.md): `.mn-tab`, `.mn-tabs`
- [Toolbars](../../componentes/toolbars/index.md): `.mn-toolbar`, `.mn-toolbar-group`
- [Tooltips](../../componentes/tooltips/index.md): `.mn-tooltip`, `.mn-tooltip-actions`, `.mn-tooltip-title`

## Attributes

The ones that you write, with the components that have them.

- `data-mn-action`: [Lists](../../componentes/lists/index.md)
- `data-mn-activation`: [Tabs](../../componentes/tabs/index.md)
- `data-mn-anchored`: [Menus](../../componentes/menus/index.md)
- `data-mn-animation`: [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md)
- `data-mn-arrows`: [Lists](../../componentes/lists/index.md)
- `data-mn-aspect`: [Carousel](../../componentes/carousel/index.md), [Elevation & surfaces](../elevacion/index.md)
- `data-mn-auto-activate`: [Combobox](../../componentes/combobox/index.md)
- `data-mn-autofilled`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-autoplay-ms`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-blur`: [Elevation & surfaces](../elevacion/index.md)
- `data-mn-blur-content`: [Dialogs](../../componentes/dialogs/index.md)
- `data-mn-breakpoint`: [Navigation drawer](../../componentes/navigation-drawer/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-buffered`: [Progress & loading](../../componentes/progress-indicators/index.md), [Sliders](../../componentes/sliders/index.md)
- `data-mn-buttons`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-calendar-toggle`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-centered`: [App bars](../../componentes/app-bars/index.md), [Navigation bar & rail](../../componentes/navigation-bar/index.md)
- `data-mn-check`: [Lists](../../componentes/lists/index.md)
- `data-mn-clear`: [Date & time](../../componentes/date-time-pickers/index.md), [Search](../../componentes/search/index.md), [Text fields](../../componentes/text-fields/index.md), [Combobox](../../componentes/combobox/index.md)
- `data-mn-close-delay-ms`: [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-col`: [Data table](../../componentes/data-table/index.md)
- `data-mn-collapsed`: [Extended FABs](../../componentes/extended-fabs/index.md), [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-color`: [Sliders](../../componentes/sliders/index.md)
- `data-mn-column-menu`: [Data table](../../componentes/data-table/index.md)
- `data-mn-completed`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md)
- `data-mn-confirm`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-contained`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-context-menu`: [Menus](../../componentes/menus/index.md)
- `data-mn-contrast`: [Color](../color/index.md)
- `data-mn-count`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md)
- `data-mn-counter`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-currency`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-density`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-destructive`: [Lists](../../componentes/lists/index.md)
- `data-mn-detached`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-detent`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-detents`: [Sheets](../../componentes/sheets/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-digits`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-direction`: [FAB menu](../../componentes/fab-menu/index.md)
- `data-mn-disabled`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-dismiss`: [Lists](../../componentes/lists/index.md)
- `data-mn-dismiss-threshold`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-dismissible`: [Lists](../../componentes/lists/index.md)
- `data-mn-docked`: [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-dot`: [Badges](../../componentes/badges/index.md)
- `data-mn-dragging`: [Cards](../../componentes/cards/index.md), [Chips](../../componentes/chips/index.md), [Lists](../../componentes/lists/index.md)
- `data-mn-edge`: [Navigation bar & rail](../../componentes/navigation-bar/index.md), [Navigation drawer](../../componentes/navigation-drawer/index.md), [Sheets](../../componentes/sheets/index.md), [Layouts](../../componentes/layout-containers/index.md), [Elevation & surfaces](../elevacion/index.md)
- `data-mn-elevated`: [Chips](../../componentes/chips/index.md)
- `data-mn-empty`: [Search](../../componentes/search/index.md), [Combobox](../../componentes/combobox/index.md)
- `data-mn-empty-row`: [Data table](../../componentes/data-table/index.md)
- `data-mn-empty-text`: [Command palette](../../componentes/command-palette/index.md), [Data table](../../componentes/data-table/index.md)
- `data-mn-end`: [Cards](../../componentes/cards/index.md)
- `data-mn-error`: [Checkbox & radio](../../componentes/checkbox/index.md), [Switch](../../componentes/switch/index.md), [Text fields](../../componentes/text-fields/index.md), [Breadcrumb & stepper](../../componentes/navigation-extras/index.md), [Verification code](../../componentes/otp-input/index.md)
- `data-mn-error-msg`: [Checkbox & radio](../../componentes/checkbox/index.md), [Text fields](../../componentes/text-fields/index.md)
- `data-mn-exit-direction`: [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-expandable`: [Search](../../componentes/search/index.md)
- `data-mn-expanded`: [Navigation bar & rail](../../componentes/navigation-bar/index.md)
- `data-mn-expanded-width`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-fab-menu`: [FAB menu](../../componentes/fab-menu/index.md)
- `data-mn-fade`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-fade-delay`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-filter-mode`: [Search](../../componentes/search/index.md), [Combobox](../../componentes/combobox/index.md)
- `data-mn-first-day`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-flat`: [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-flip-rtl`: [Icons](../iconos/index.md)
- `data-mn-for`: [Sliders](../../componentes/sliders/index.md)
- `data-mn-force`: [Navigation bar & rail](../../componentes/navigation-bar/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-friction`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-fullscreen`: [Dialogs](../../componentes/dialogs/index.md)
- `data-mn-gap`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-group`: [Command palette](../../componentes/command-palette/index.md)
- `data-mn-has-back`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-helper-msg`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-hidden`: [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-hide-trigger`: [Dialogs](../../componentes/dialogs/index.md)
- `data-mn-hideable`: [Sheets](../../componentes/sheets/index.md), [Data table](../../componentes/data-table/index.md)
- `data-mn-icons`: [Switch](../../componentes/switch/index.md)
- `data-mn-increment`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-indeterminate`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-index`: [Carousel](../../componentes/carousel/index.md), [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-indicator`: [Navigation bar & rail](../../componentes/navigation-bar/index.md)
- `data-mn-infinite`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-inset`: [Accordion & dividers](../../componentes/accordion-divider/index.md)
- `data-mn-interactive`: [Cards](../../componentes/cards/index.md)
- `data-mn-is-24h`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-item-width`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-items`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-keep-open`: [Menus](../../componentes/menus/index.md)
- `data-mn-key`: [Data table](../../componentes/data-table/index.md)
- `data-mn-keywords`: [Search](../../componentes/search/index.md), [Command palette](../../componentes/command-palette/index.md)
- `data-mn-label`: [Switch](../../componentes/switch/index.md)
- `data-mn-layout`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-length`: [Verification code](../../componentes/otp-input/index.md)
- `data-mn-lines`: [Lists](../../componentes/lists/index.md)
- `data-mn-loaded`: [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md)
- `data-mn-loading`: [Data table](../../componentes/data-table/index.md)
- `data-mn-locale`: [Date & time](../../componentes/date-time-pickers/index.md), [Text fields](../../componentes/text-fields/index.md)
- `data-mn-loop`: [Carousel](../../componentes/carousel/index.md), [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-lowered`: [Extended FABs](../../componentes/extended-fabs/index.md), [FABs](../../componentes/fabs/index.md)
- `data-mn-manual`: [Menus](../../componentes/menus/index.md)
- `data-mn-mask`: [Text fields](../../componentes/text-fields/index.md), [Verification code](../../componentes/otp-input/index.md)
- `data-mn-max`: [Date & time](../../componentes/date-time-pickers/index.md), [Progress & loading](../../componentes/progress-indicators/index.md), [Sliders](../../componentes/sliders/index.md), [Text fields](../../componentes/text-fields/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-max-width`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-media`: [Lists](../../componentes/lists/index.md)
- `data-mn-min`: [Date & time](../../componentes/date-time-pickers/index.md), [Sliders](../../componentes/sliders/index.md), [Text fields](../../componentes/text-fields/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-min-width`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-minute-step`: [Date & time](../../componentes/date-time-pickers/index.md)
- `data-mn-mobile-sheet`: [Combobox](../../componentes/combobox/index.md)
- `data-mn-mode`: [Date & time](../../componentes/date-time-pickers/index.md), [Navigation drawer](../../componentes/navigation-drawer/index.md), [Sliders](../../componentes/sliders/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-morph-for`: [Dialogs](../../componentes/dialogs/index.md), [Search](../../componentes/search/index.md)
- `data-mn-motion`: [Motion](../movimiento/index.md)
- `data-mn-multiple`: [Button groups](../../componentes/button-groups/index.md), [Chips](../../componentes/chips/index.md), [Lists](../../componentes/lists/index.md), [Combobox](../../componentes/combobox/index.md)
- `data-mn-name`: [Button groups](../../componentes/button-groups/index.md), [Chips](../../componentes/chips/index.md), [Date & time](../../componentes/date-time-pickers/index.md), [Lists](../../componentes/lists/index.md), [Sliders](../../componentes/sliders/index.md), [Text fields](../../componentes/text-fields/index.md), [Combobox](../../componentes/combobox/index.md), [Select](../../componentes/select/index.md), [Verification code](../../componentes/otp-input/index.md)
- `data-mn-name-end`: [Date & time](../../componentes/date-time-pickers/index.md), [Sliders](../../componentes/sliders/index.md)
- `data-mn-name-start`: [Date & time](../../componentes/date-time-pickers/index.md), [Sliders](../../componentes/sliders/index.md)
- `data-mn-next-label`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-no-animate`: [Motion](../movimiento/index.md)
- `data-mn-no-scroll-lock`: [Dialogs](../../componentes/dialogs/index.md)
- `data-mn-numbers`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md)
- `data-mn-offset`: [FAB menu](../../componentes/fab-menu/index.md), [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-open`: [Navigation drawer](../../componentes/navigation-drawer/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-open-delay-ms`: [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-orientation`: [Button groups](../../componentes/button-groups/index.md), [Cards](../../componentes/cards/index.md), [Carousel](../../componentes/carousel/index.md), [Date & time](../../componentes/date-time-pickers/index.md), [Accordion & dividers](../../componentes/accordion-divider/index.md), [Sliders](../../componentes/sliders/index.md), [Toolbars](../../componentes/toolbars/index.md), [Breadcrumb & stepper](../../componentes/navigation-extras/index.md), [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-outlined`: [Badges](../../componentes/badges/index.md)
- `data-mn-overflow`: [App bars](../../componentes/app-bars/index.md), [Button groups](../../componentes/button-groups/index.md), [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-overflow-label`: [App bars](../../componentes/app-bars/index.md), [Button groups](../../componentes/button-groups/index.md), [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-overshoot`: [Lists](../../componentes/lists/index.md)
- `data-mn-padding`: [Menus](../../componentes/menus/index.md)
- `data-mn-page`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md)
- `data-mn-page-size`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md), [Data table](../../componentes/data-table/index.md)
- `data-mn-page-sizes`: [Breadcrumb & stepper](../../componentes/navigation-extras/index.md), [Data table](../../componentes/data-table/index.md)
- `data-mn-password-toggle`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-persistent`: [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-placeholder`: [Command palette](../../componentes/command-palette/index.md), [Select](../../componentes/select/index.md)
- `data-mn-placement`: [Split buttons](../../componentes/split-buttons/index.md), [Dialogs](../../componentes/dialogs/index.md), [Menus](../../componentes/menus/index.md), [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-playing`: [Sliders](../../componentes/sliders/index.md)
- `data-mn-position`: [Badges](../../componentes/badges/index.md), [Snackbar](../../componentes/snackbar/index.md)
- `data-mn-prev-label`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-radio-group`: [Menus](../../componentes/menus/index.md)
- `data-mn-recent`: [Search](../../componentes/search/index.md)
- `data-mn-refreshing`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-reorderable`: [Lists](../../componentes/lists/index.md)
- `data-mn-require-selection`: [Combobox](../../componentes/combobox/index.md)
- `data-mn-required`: [Verification code](../../componentes/otp-input/index.md)
- `data-mn-resizable`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-resizing`: [Button groups](../../componentes/button-groups/index.md)
- `data-mn-row-key`: [Data table](../../componentes/data-table/index.md)
- `data-mn-scheme`: [Color](../color/index.md)
- `data-mn-script-height`: [Typography](../tipografia/index.md)
- `data-mn-scroll-behavior`: [App bars](../../componentes/app-bars/index.md), [Navigation bar & rail](../../componentes/navigation-bar/index.md)
- `data-mn-scroll-exit`: [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-scroll-target`: [App bars](../../componentes/app-bars/index.md), [Navigation bar & rail](../../componentes/navigation-bar/index.md), [Toolbars](../../componentes/toolbars/index.md)
- `data-mn-scrollable`: [Tabs](../../componentes/tabs/index.md)
- `data-mn-search-placeholder`: [Data table](../../componentes/data-table/index.md)
- `data-mn-searchable`: [Data table](../../componentes/data-table/index.md)
- `data-mn-seed-tint`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-selectable`: [Button groups](../../componentes/button-groups/index.md), [Chips](../../componentes/chips/index.md), [Lists](../../componentes/lists/index.md), [Data table](../../componentes/data-table/index.md)
- `data-mn-selected`: [Lists](../../componentes/lists/index.md)
- `data-mn-selection-required`: [Button groups](../../componentes/button-groups/index.md), [Chips](../../componentes/chips/index.md), [Lists](../../componentes/lists/index.md)
- `data-mn-selection-tone`: [Lists](../../componentes/lists/index.md)
- `data-mn-shape`: [Button groups](../../componentes/button-groups/index.md), [Buttons](../../componentes/buttons/index.md), [Icon buttons](../../componentes/icon-buttons/index.md), [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md), [Shapes](../formas/index.md), [Elevation & surfaces](../elevacion/index.md)
- `data-mn-shape-motion`: [Buttons](../../componentes/buttons/index.md), [Icon buttons](../../componentes/icon-buttons/index.md)
- `data-mn-sheet-expand`: [Sheets](../../componentes/sheets/index.md)
- `data-mn-shortcut`: [Command palette](../../componentes/command-palette/index.md)
- `data-mn-show-value`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-side`: [Lists](../../componentes/lists/index.md)
- `data-mn-size`: [Badges](../../componentes/badges/index.md), [Button groups](../../componentes/button-groups/index.md), [Buttons](../../componentes/buttons/index.md), [Extended FABs](../../componentes/extended-fabs/index.md), [FABs](../../componentes/fabs/index.md), [Icon buttons](../../componentes/icon-buttons/index.md), [Split buttons](../../componentes/split-buttons/index.md), [Sliders](../../componentes/sliders/index.md), [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md)
- `data-mn-slot`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-sortable`: [Data table](../../componentes/data-table/index.md)
- `data-mn-spacing`: [Data table](../../componentes/data-table/index.md)
- `data-mn-span`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-span-expanded`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-span-extra-large`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-span-large`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-span-medium`: [Spacing & density](../espaciado-densidad/index.md)
- `data-mn-squished`: [Lists](../../componentes/lists/index.md)
- `data-mn-step`: [Sliders](../../componentes/sliders/index.md), [Text fields](../../componentes/text-fields/index.md)
- `data-mn-step-down`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-step-ratio`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-step-up`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-striped`: [Data table](../../componentes/data-table/index.md)
- `data-mn-strong-focus`: [Elevation & surfaces](../elevacion/index.md)
- `data-mn-style`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-surface`: [Lists](../../componentes/lists/index.md)
- `data-mn-thick`: [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-threshold`: [App bars](../../componentes/app-bars/index.md), [Lists](../../componentes/lists/index.md), [Progress & loading](../../componentes/progress-indicators/index.md)
- `data-mn-thumb-max-length-fraction`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-thumb-min-length`: [Layouts](../../componentes/layout-containers/index.md)
- `data-mn-ticks`: [Sliders](../../componentes/sliders/index.md)
- `data-mn-tooltip`: [Tooltips](../../componentes/tooltips/index.md)
- `data-mn-total`: [Data table](../../componentes/data-table/index.md)
- `data-mn-transition`: [Motion](../movimiento/index.md)
- `data-mn-type`: [Verification code](../../componentes/otp-input/index.md)
- `data-mn-unit`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-validate`: [Text fields](../../componentes/text-fields/index.md)
- `data-mn-value`: [Button groups](../../componentes/button-groups/index.md), [Chips](../../componentes/chips/index.md), [Date & time](../../componentes/date-time-pickers/index.md), [Lists](../../componentes/lists/index.md), [Progress & loading](../../componentes/progress-indicators/index.md), [Search](../../componentes/search/index.md), [Sliders](../../componentes/sliders/index.md), [Text fields](../../componentes/text-fields/index.md), [Breadcrumb & stepper](../../componentes/navigation-extras/index.md), [Combobox](../../componentes/combobox/index.md), [Command palette](../../componentes/command-palette/index.md), [Data table](../../componentes/data-table/index.md), [Layouts](../../componentes/layout-containers/index.md), [Select](../../componentes/select/index.md), [Verification code](../../componentes/otp-input/index.md)
- `data-mn-value-end`: [Date & time](../../componentes/date-time-pickers/index.md), [Sliders](../../componentes/sliders/index.md)
- `data-mn-value-start`: [Date & time](../../componentes/date-time-pickers/index.md), [Sliders](../../componentes/sliders/index.md)
- `data-mn-variant`: [App bars](../../componentes/app-bars/index.md), [Button groups](../../componentes/button-groups/index.md), [Buttons](../../componentes/buttons/index.md), [Extended FABs](../../componentes/extended-fabs/index.md), [FAB menu](../../componentes/fab-menu/index.md), [FABs](../../componentes/fabs/index.md), [Icon buttons](../../componentes/icon-buttons/index.md), [Split buttons](../../componentes/split-buttons/index.md), [Cards](../../componentes/cards/index.md), [Carousel](../../componentes/carousel/index.md), [Chips](../../componentes/chips/index.md), [Date & time](../../componentes/date-time-pickers/index.md), [Lists](../../componentes/lists/index.md), [Menus](../../componentes/menus/index.md), [Search](../../componentes/search/index.md), [Sheets](../../componentes/sheets/index.md), [Tabs](../../componentes/tabs/index.md), [Text fields](../../componentes/text-fields/index.md), [Toolbars](../../componentes/toolbars/index.md), [Tooltips](../../componentes/tooltips/index.md), [Avatar, callout & skeleton](../../componentes/avatar-callout/index.md)
- `data-mn-wheel`: [Carousel](../../componentes/carousel/index.md)
- `data-mn-when`: [Buttons](../../componentes/buttons/index.md), [Icon buttons](../../componentes/icon-buttons/index.md), [Navigation bar & rail](../../componentes/navigation-bar/index.md), [Icons](../iconos/index.md)
- `data-mn-width`: [Icon buttons](../../componentes/icon-buttons/index.md)

## Variables · Color

More in [Color](../color/index.md).

### Accents

`--mn-color-primary`, `--mn-color-primary-container`, `--mn-color-primary-dim`, `--mn-color-secondary`, `--mn-color-secondary-container`, `--mn-color-secondary-dim`, `--mn-color-tertiary`, `--mn-color-tertiary-container`, `--mn-color-tertiary-dim`, `--mn-color-error`, `--mn-color-error-container`, `--mn-color-error-dim`, `--mn-color-on-primary`, `--mn-color-on-primary-container`, `--mn-color-on-secondary`, `--mn-color-on-secondary-container`, `--mn-color-on-tertiary`, `--mn-color-on-tertiary-container`, `--mn-color-on-error`, `--mn-color-on-error-container`

### Fixed: light in dark mode too

`--mn-color-primary-fixed`, `--mn-color-primary-fixed-dim`, `--mn-color-secondary-fixed`, `--mn-color-secondary-fixed-dim`, `--mn-color-tertiary-fixed`, `--mn-color-tertiary-fixed-dim`, `--mn-color-on-primary-fixed`, `--mn-color-on-primary-fixed-variant`, `--mn-color-on-secondary-fixed`, `--mn-color-on-secondary-fixed-variant`, `--mn-color-on-tertiary-fixed`, `--mn-color-on-tertiary-fixed-variant`

### Surfaces

`--mn-color-surface`, `--mn-color-surface-dim`, `--mn-color-surface-bright`, `--mn-color-surface-container-lowest`, `--mn-color-surface-container-low`, `--mn-color-surface-container`, `--mn-color-surface-container-high`, `--mn-color-surface-container-highest`, `--mn-color-inverse-surface`, `--mn-color-scrim`, `--mn-color-shadow`, `--mn-color-on-surface`, `--mn-color-on-surface-variant`, `--mn-color-inverse-on-surface`, `--mn-color-inverse-primary`, `--mn-color-outline`, `--mn-color-outline-variant`

### States

`--mn-color-success`, `--mn-color-success-container`, `--mn-color-warning`, `--mn-color-warning-container`, `--mn-color-info`, `--mn-color-info-container`, `--mn-color-on-success`, `--mn-color-on-success-container`, `--mn-color-on-warning`, `--mn-color-on-warning-container`, `--mn-color-on-info`, `--mn-color-on-info-container`

- `--mn-color-on-scrim` (`#ffffff`): Text on a darkened photo
- `--mn-seed` (`#6750a4`): The color that a theme comes from, with CSS alone

## Variables · Text

More in [Typography](../tipografia/index.md).

- `--mn-font-brand`: The font of the titles
- `--mn-font-plain`: The font of the text
- `--mn-font-mono`: The font of the code
- `--mn-font-wdth` (`100`): Width of a variable font: 100 is the usual one
- `--mn-font-grad` (`0`): Weight that does not change the width of the text
- `--mn-font-rond` (`0`): Rounded ends, from 0 to 100
- `--mn-font-slnt` (`0`): Slant, from 0 to -10
- `--mn-line-height-scale` (`1`): Multiplies the height of every line
- `--mn-line-clamp` (`2`): Lines before cutting a text

**The fifteen styles, one by one**

- `--mn-type-display-large-size`, `line-height`, `tracking`, `weight` (`3.5625rem / calc(4rem * var(--mn-line-height-scale)) / -0.015625rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-display-large-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-display-medium-size`, `line-height`, `tracking`, `weight` (`2.8125rem / calc(3.25rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-display-medium-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-display-small-size`, `line-height`, `tracking`, `weight` (`2.25rem / calc(2.75rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-display-small-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-large-size`, `line-height`, `tracking`, `weight` (`2rem / calc(2.5rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-large-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-medium-size`, `line-height`, `tracking`, `weight` (`1.75rem / calc(2.25rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-medium-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-small-size`, `line-height`, `tracking`, `weight` (`1.5rem / calc(2rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-headline-small-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-large-size`, `line-height`, `tracking`, `weight` (`1.375rem / calc(1.75rem * var(--mn-line-height-scale)) / 0rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-large-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-medium-size`, `line-height`, `tracking`, `weight` (`1rem / calc(1.5rem * var(--mn-line-height-scale)) / 0.009375rem / 500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-medium-emphasized-weight` (`600`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-small-size`, `line-height`, `tracking`, `weight` (`0.875rem / calc(1.25rem * var(--mn-line-height-scale)) / 0.00625rem / 500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-title-small-emphasized-weight` (`600`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-large-size`, `line-height`, `tracking`, `weight` (`1rem / calc(1.5rem * var(--mn-line-height-scale)) / 0.03125rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-large-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-medium-size`, `line-height`, `tracking`, `weight` (`0.875rem / calc(1.25rem * var(--mn-line-height-scale)) / 0.015625rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-medium-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-small-size`, `line-height`, `tracking`, `weight` (`0.75rem / calc(1rem * var(--mn-line-height-scale)) / 0.025rem / 400`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-body-small-emphasized-weight` (`500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-large-size`, `line-height`, `tracking`, `weight` (`0.875rem / calc(1.25rem * var(--mn-line-height-scale)) / 0.00625rem / 500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-large-emphasized-weight` (`600`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-medium-size`, `line-height`, `tracking`, `weight` (`0.75rem / calc(1rem * var(--mn-line-height-scale)) / 0.03125rem / 500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-medium-emphasized-weight` (`600`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-small-size`, `line-height`, `tracking`, `weight` (`0.6875rem / calc(1rem * var(--mn-line-height-scale)) / 0.03125rem / 500`): Size, line height, room between letters, weight and emphasized weight
- `--mn-type-label-small-emphasized-weight` (`600`): Size, line height, room between letters, weight and emphasized weight

## Variables · Shapes

More in [Shapes](../formas/index.md).

- `--mn-shape-none` (`0px`): Square corners
- `--mn-shape-xs` (`4px`): 4px corners
- `--mn-shape-sm` (`8px`): 8px corners
- `--mn-shape-md` (`12px`): 12px corners
- `--mn-shape-lg` (`16px`): 16px corners
- `--mn-shape-lg-inc` (`20px`): 20px corners
- `--mn-shape-xl` (`28px`): 28px corners
- `--mn-shape-xl-inc` (`32px`): 32px corners
- `--mn-shape-xxl` (`48px`): 48px corners
- `--mn-shape-full` (`9999px`): Fully round corners
- `--mn-shape-xs-top` (`4px 4px 0 0`): Only the top ones, of 4px
- `--mn-shape-lg-top` (`16px 16px 0 0`): Only the top ones, of 16px
- `--mn-shape-xl-top` (`28px 28px 0 0`): Only the top ones, of 28px
- `--mn-shape-lg-start` (`16px 0 0 16px`): Only the ones at the start, of 16px
- `--mn-shape-lg-end` (`0 16px 16px 0`): Only the ones at the end, of 16px
- `--mn-corner-family` (`round`): Round or smoothed corners: round, squircle
- `--mn-shape-size` (`3rem`): The size of a shape

## Variables · Motion

More in [Motion](../movimiento/index.md).

- `--mn-motion-spatial-fast` (`var(--mn-motion-spatial-fast-duration) var(--mn-motion-spatial-fast-easing)`): What moves: controls and icons
- `--mn-motion-spatial-default` (`var(--mn-motion-spatial-default-duration) var(--mn-motion-spatial-default-easing)`): What moves: menus, sheets and dialogs
- `--mn-motion-spatial-slow` (`var(--mn-motion-spatial-slow-duration) var(--mn-motion-spatial-slow-easing)`): What moves: whole screens
- `--mn-motion-spatial-fast-clamped` (`var(--mn-motion-spatial-fast-duration) var(--mn-motion-spatial-fast-clamped-easing)`): Like spatial-fast, without going past its end
- `--mn-motion-effects-fast` (`var(--mn-motion-effects-fast-duration) var(--mn-motion-effects-fast-easing)`): Colors and opacity, fast
- `--mn-motion-effects-default` (`var(--mn-motion-effects-default-duration) var(--mn-motion-effects-default-easing)`): Colors and opacity
- `--mn-motion-effects-slow` (`var(--mn-motion-effects-slow-duration) var(--mn-motion-effects-slow-easing)`): Colors and opacity, slow
- `--mn-easing-standard` (`cubic-bezier(0.2, 0, 0, 1)`): Curve for small things
- `--mn-easing-standard-decelerate` (`cubic-bezier(0, 0, 0, 1)`): The same, for what comes in
- `--mn-easing-standard-accelerate` (`cubic-bezier(0.3, 0, 1, 1)`): The same, for what goes out
- `--mn-easing-emphasized` (`linear(…)`): Curve for what stands out
- `--mn-easing-emphasized-decelerate` (`cubic-bezier(0.05, 0.7, 0.1, 1)`): The same, for what comes in
- `--mn-easing-emphasized-accelerate` (`cubic-bezier(0.3, 0, 0.8, 0.15)`): The same, for what goes out
- `--mn-easing-linear` (`linear`): Always at the same speed

**Durations and curves apart**

- `--mn-motion-spatial-fast-duration` (`326ms`): How long spatial-fast lasts
- `--mn-motion-spatial-fast-easing` (`linear(…)`): The curve of spatial-fast
- `--mn-motion-spatial-default-duration` (`373ms`): How long spatial-default lasts
- `--mn-motion-spatial-default-easing` (`linear(…)`): The curve of spatial-default
- `--mn-motion-spatial-slow-duration` (`514ms`): How long spatial-slow lasts
- `--mn-motion-spatial-slow-easing` (`var(--mn-motion-spatial-default-easing)`): The curve of spatial-slow
- `--mn-motion-effects-fast-duration` (`121ms`): How long effects-fast lasts
- `--mn-motion-effects-fast-easing` (`linear(…)`): The curve of effects-fast
- `--mn-motion-effects-default-duration` (`186ms`): How long effects-default lasts
- `--mn-motion-effects-default-easing` (`var(--mn-motion-effects-fast-easing)`): The curve of effects-default
- `--mn-motion-effects-slow-duration` (`263ms`): How long effects-slow lasts
- `--mn-motion-effects-slow-easing` (`var(--mn-motion-effects-fast-easing)`): The curve of effects-slow
- `--mn-motion-spatial-fast-clamped-easing` (`linear(…)`): The curve of spatial-fast-clamped
- `--mn-duration-short1`, `short2`, `short3`, `short4`, `medium1`, `medium2`, `medium3`, `medium4`, `long1`, `long2`, `long3`, `long4`, `extra-long1`, `extra-long2`, `extra-long3`, `extra-long4` (`50ms / 100ms / 150ms / 200ms / 250ms / 300ms / 350ms / 400ms / 450ms / 500ms / 550ms / 600ms / 700ms / 800ms / 900ms / 1000ms`): A duration of Material

## Variables · Elevation and states

More in [Elevation & surfaces](../elevacion/index.md).

- `--mn-elevation-0` (`none`): No shadow
- `--mn-elevation-1` (`0 1px 2px 0 var(--mn-shadow-key), 0 1px 3px 1px var(--mn-shadow-ambient)`): Shadow of cards and sheets
- `--mn-elevation-2` (`0 1px 2px 0 var(--mn-shadow-key), 0 2px 6px 2px var(--mn-shadow-ambient)`): Shadow of menus
- `--mn-elevation-3` (`0 1px 3px 0 var(--mn-shadow-key), 0 4px 8px 3px var(--mn-shadow-ambient)`): Shadow of FABs, dialogs and snackbars
- `--mn-elevation-4` (`0 2px 3px 0 var(--mn-shadow-key), 0 6px 10px 4px var(--mn-shadow-ambient)`): Shadow of a FAB under the pointer
- `--mn-elevation-5` (`0 4px 4px 0 var(--mn-shadow-key), 0 8px 12px 6px var(--mn-shadow-ambient)`): Shadow of what is dragged
- `--mn-shadow-key` (`hsl(from var(--mn-color-shadow) h s l / 30%)`): Color of the part of the shadow that falls
- `--mn-shadow-ambient` (`hsl(from var(--mn-color-shadow) h s l / 15%)`): Color of the part of the shadow that surrounds
- `--mn-state-hover` (`8%`): How much the veil tints under the pointer
- `--mn-state-focus` (`10%`): How much it tints with the keyboard focus
- `--mn-state-press` (`10%`): How much the ripple tints when pressed
- `--mn-state-drag` (`16%`): How much it tints what is dragged
- `--mn-state-disabled-content` (`38%`): How much of the text of what is off shows
- `--mn-state-disabled-container` (`12%`): How much of its background shows
- `--mn-focus-width` (`3px`): Width of the focus ring
- `--mn-focus-offset` (`2px`): Distance of the focus ring
- `--mn-focus-color` (`var(--mn-color-secondary)`): Color of the focus ring
- `--mn-rx` (`50%`): Where the ripple starts, from side to side
- `--mn-ry` (`50%`): Where the ripple starts, from top to bottom

## Variables · Room and order

More in [Spacing & density](../espaciado-densidad/index.md).

- `--mn-space-0`, `0-5`, `1`, `1-5`, `2`, `3`, `4`, `5`, `6`, `8`, `10`, `12`, `16` (`0px / 2px / 4px / 6px / 8px / 12px / 16px / 20px / 24px / 32px / 40px / 48px / 64px`): Room between things
- `--mn-density` (`0`): From 0 to -3: more content in the same place
- `--mn-density-step` (`4px`): What each level of density takes off
- `--mn-touch-target` (`48px`): The area that takes the finger
- `--mn-grid-min` (`240px`): The minimum width of each column
- `--mn-safe-top` (`env(safe-area-inset-top, 0px)`): The room at the top, that of the camera
- `--mn-safe-bottom` (`env(safe-area-inset-bottom, 0px)`): The room at the bottom, that of the gestures
- `--mn-safe-inline-start` (`var(--mn-safe-left)`): The room on the side where reading starts
- `--mn-safe-inline-end` (`var(--mn-safe-right)`): The room on the other side
- `--mn-safe-left` (`env(safe-area-inset-left, 0px)`): The room on the left
- `--mn-safe-right` (`env(safe-area-inset-right, 0px)`): The room on the right
- `--mn-z-sticky` (`10`): What you keep in sight
- `--mn-z-nav` (`15`): The navigation, above it
- `--mn-z-fab` (`20`): The floating button, above both
- `--mn-scrollbar-thumb` (`color-mix(in srgb, var(--mn-color-outline) 42%, transparent)`): Color of the scrollbar
- `--mn-scrollbar-track` (`transparent`): Color of its track

## Variables · Of one component

- `--mn-avatar-ring-color` (`var(--mn-color-surface)`): The ring between the avatars of a group
- `--mn-badge-ring-color` (`var(--mn-color-surface)`): The ring that sets a badge apart from what is under it
- `--mn-badge-dot-size` (`6px`): The size of the dot
- `--mn-field-radius` (`var(--mn-shape-lg)`): The corners of the fields
- `--mn-field-notch-bg` (`var(--mn-color-surface)`): Background behind the notched label of a classic field
- `--mn-loading-indicator-size` (`48px`): The size of the loading indicator
- `--mn-progress-size` (`40px`): The size of a progress ring
- `--mn-progress-value` (`0`): How far it is, from 0 to 1
- `--mn-nav-rail-expanded-width` (`256px`): The width of the open rail
