# Spacing & density

How much room to leave between things and how to lay them out on screen.

## Spacing scale

Thirteen sizes, almost all of them multiples of four. The classes have the same number as the variables.

| Variable | Size | Preview |
| --- | --- | --- |
| `--mn-space-0` | `0px` | - |
| `--mn-space-0-5` | `2px` | - |
| `--mn-space-1` | `4px` | - |
| `--mn-space-1-5` | `6px` | - |
| `--mn-space-2` | `8px` | - |
| `--mn-space-3` | `12px` | - |
| `--mn-space-4` | `16px` | - |
| `--mn-space-5` | `20px` | - |
| `--mn-space-6` | `24px` | - |
| `--mn-space-8` | `32px` | - |
| `--mn-space-10` | `40px` | - |
| `--mn-space-12` | `48px` | - |
| `--mn-space-16` | `64px` | - |

In the main stylesheet

`.mn-gap-0`, `.mn-gap-1`, `.mn-gap-2`, `.mn-gap-3`, `.mn-gap-4`, `.mn-gap-5`, `.mn-gap-6`, `.mn-gap-8`, `.mn-p-0`, `.mn-p-1`, `.mn-p-2`, `.mn-p-3`, `.mn-p-4`, `.mn-p-5`, `.mn-p-6`, `.mn-p-8`, `.mn-m-0`

In `@moni-labs/ui/styles/utilities`, which goes apart

`.mn-px-4`, `.mn-py-2`, `.mn-pt-3`, `.mn-ps-6`, `.mn-m-2`, `.mn-mt-4`, `.mn-mb-4`, `.mn-mx-auto`, `.mn-ms-auto`

## Rows, stacks, and grids

Three classes to put things in place. `gap` chooses the room between them.

```html
<!-- Side by side, and on another line when they do not fit -->
<div class="mn-row mn-gap-2">...</div>

<!-- One under another -->
<div class="mn-stack mn-gap-2">...</div>

<!-- As many columns as fit, none narrower than 200px -->
<div class="mn-grid" style="--mn-grid-min: 200px">...</div>
```

## Density

Each level takes 4 px off the height. The touch area never drops below 48 px.

```html
<section data-mn-density="-2">
  <button class="mn-button">Save</button>
  <button class="mn-chip">Friends</button>
</section>
```

- `data-mn-density` (`"0" | "-1" | "-2" | "-3"`): It applies to everything inside. On `<html>`, to the whole page. Default: `"0"`
- `--mn-density`: The same from your CSS, for example only with a mouse: `@media (pointer: fine)`. Default: `0`

## 12-column grid

The width is split in twelve and each block says how many parts it takes.

```html
<!-- Its stylesheet goes apart: @moni-labs/ui/styles/components/grid-12.min.css -->
<div class="mn-grid-12 mn-gap-2">
  <aside data-mn-span-medium="4" data-mn-span-large="3">Filters</aside>
  <main data-mn-span-medium="8" data-mn-span-large="9">Results</main>
</div>
```

- `.mn-grid-12` (`class`): Shares the width out into twelve equal parts.
- `data-mn-span` (`"1" – "12"`): On each block. How many of the twelve parts it takes. Default: `"12"`
- `data-mn-span-medium`, `data-mn-span-expanded`, `data-mn-span-large`, `data-mn-span-extra-large` (`"1" – "12"`): How many from 600, 840, 1200, and 1600px. Without them, it stays as in the size before.

## Window sizes

The wider the window, the more panes fit: one on a phone, up to three on large screens.

| Size | Width | Panes |
| --- | --- | --- |
| compact | less than 600px | 1 |
| medium | from 600 to 839px | 1 or 2 |
| expanded | from 840 to 1199px | 1 or 2 |
| large | from 1200 to 1599px | 1 or 2 |
| extra-large | from 1600px | 1 to 3 |

- `.mn-only-compact` (class): Shows only in that size. There is one for each.
- `.mn-hide-compact` (class): Shows in all of them but that one. There is one for each too.

## Edges and layers

The room that the camera and the bar of a phone take, and what goes on top of what.

```css
.checkout-bar {
  position: sticky;
  bottom: 0;
  padding-bottom: calc(12px + var(--mn-safe-bottom));
  z-index: var(--mn-z-sticky);
}
```

- `--mn-safe-top`, `--mn-safe-bottom`: What to leave free above and below. The classes `.mn-safe-top` and `.mn-safe-bottom` add it as padding.
- `--mn-safe-inline-start`, `--mn-safe-inline-end`: What to leave at the sides, with the phone lying down. They swap sides by themselves in languages written from right to left.
- `--mn-z-sticky`, `--mn-z-nav`, `--mn-z-fab`: The order of what stays in sight while the page scrolls: yours, the navigation, and the floating button. Menus, dialogs, and notices already come out on top of everything. Default: `10 / 15 / 20`
