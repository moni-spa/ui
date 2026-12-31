# Sheets

Panels that come in from the bottom or the side with something extra.

A sheet shows extra content without taking you away: it rises from the bottom on phones or opens at the side on wider screens.

- Standard when what’s behind stays in use; modal when you have to choose first.
- The bottom sheet stops at three heights: low, medium, and full.
- The side sheet docks, floats, or opens on top, and you can widen it.
- Close it by dragging, with its button, or with Escape.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

The sheet is a `<dialog>` with the `.mn-sheet` class. With `data-mn-detents` it stops at several heights, and with `data-mn-resizable` it can be made wider.

**At the bottom**

```html
<button type="button" class="mn-button" commandfor="place" command="show-modal">
  View place
</button>

<dialog class="mn-sheet" id="place" closedby="any" aria-labelledby="place-name"
        data-mn-detents="collapsed half full" data-mn-detent="half">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="place-name">Mirador Bistro</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="place" command="close" aria-label="Close"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
  <div class="mn-sheet-footer">
    <button type="button" class="mn-button">Book</button>
  </div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**At a side**

```html
<button type="button" class="mn-button" commandfor="filters" command="show-modal">
  Filters
</button>

<dialog class="mn-sheet" id="filters" data-mn-edge="end" closedby="any"
        data-mn-resizable data-mn-min-width="280" aria-labelledby="filters-title">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="filters-title">Filters</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="filters" command="close" aria-label="Close"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceBottomSheet, enhanceSideSheet } from '@moni-labs/ui';

const place = document.querySelector<HTMLDialogElement>('#place')!;
const filters = document.querySelector<HTMLDialogElement>('#filters')!;

enhanceBottomSheet(place, {
  detents: ['collapsed', 'half', 'full'],
  detent: 'half',
  onDetentChange: ({ detent }) => console.log(detent),
});

enhanceSideSheet(filters, {
  resizable: true,
  minWidth: 280,
  onSizeChange: ({ width }) => console.log(width),
});
```

## Examples

### Types

A standard sheet lets you use what’s behind it; a modal one dims it until you choose. Open them both.

```html
<!-- Standard: it opens with show() and the page stays in use -->
<dialog class="mn-sheet" id="place" data-mn-variant="standard" aria-labelledby="place-name">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="place-name">Mirador Bistro</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="place" command="close" aria-label="Close"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<!-- Modal: the page darkens until you choose -->
<button type="button" class="mn-button" commandfor="sort" command="show-modal">Sort</button>

<dialog class="mn-sheet" id="sort" closedby="any" data-mn-detents="272px"
        aria-labelledby="sort-title">
  <h2 class="mn-title-large" id="sort-title">Sort by</h2>
  <div class="mn-sheet-content">...</div>
</dialog>
```

### Height

It rests at three heights, and each one shows a bit more. Pick where it opens, then drag it.

```html
<button type="button" class="mn-button" commandfor="place" command="show-modal">
  Open sheet
</button>

<dialog class="mn-sheet" id="place" closedby="any" aria-labelledby="place-name"
        data-mn-detents="collapsed half full" data-mn-detent="half">
  <div class="mn-sheet-header">...</div>
  <div class="mn-sheet-content">...</div>
</dialog>
```

### Content

A list of actions, people to share with, or a few options to pick from.

```html
<div class="mn-sheet-content">
  <div class="mn-list">
    <button type="button" class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Directions</span></span>
    </button>
    <button type="button" class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Save</span></span>
    </button>
  </div>
</div>

<!-- It stays at the bottom while the rest scrolls -->
<div class="mn-sheet-footer">
  <button type="button" class="mn-button">Book</button>
</div>
```

### Side sheets

Four ways to place one on a wide screen. Open one and drag its edge.

```html
<!-- Docked: it opens with show() -->
<dialog class="mn-sheet" data-mn-edge="end" data-mn-variant="standard">...</dialog>

<!-- Modal, with an edge that changes the width -->
<dialog class="mn-sheet" data-mn-edge="end" closedby="any" data-mn-resizable>
  <div class="mn-sheet-header">...</div>
  <div class="mn-sheet-content">...</div>
  <div class="mn-sheet-footer">...</div>
</dialog>

<!-- Detached -->
<dialog class="mn-sheet" data-mn-edge="end" closedby="any" data-mn-detached>...</dialog>
```

### In context

Check a filter and watch the list: it changes right away, without closing the sheet.

```html
<dialog class="mn-sheet" id="filters" data-mn-edge="end" data-mn-variant="standard"
        aria-label="Filters">
  <label class="mn-checkbox"><input type="checkbox" name="open" /> Open now</label>
  <label class="mn-checkbox"><input type="checkbox" name="terrace" /> Terrace</label>
</dialog>

<script>
  const filters = document.querySelector('#filters');
  filters.show();
  filters.addEventListener('change', filterList);
</script>
```

### Beside the page

It opens with `show()` and the page stays in use. It has no `closedby="any"`: any press on the page would close it.

```html
<dialog class="mn-sheet" id="details" data-mn-edge="end" data-mn-variant="standard"
        aria-labelledby="details-title">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="details-title">Properties</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="details" command="close" aria-label="Close"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<script>
  document.querySelector('#details').show();
</script>
```

### Ask before closing

Escape, a press outside, and dragging it away fire `cancel`. With `command="request-close"`, so does its button.

```ts
import { confirmDialog } from '@moni-labs/ui';

const sheet = document.querySelector<HTMLDialogElement>('#note')!;

sheet.addEventListener('cancel', async (event) => {
  if (!hasChanges()) return;
  event.preventDefault();
  if (await confirmDialog({ title: 'Discard the changes?' })) sheet.close();
});
```

### With a button to go back

`data-mn-has-back` leaves less room at the start, so the button lines up with the content.

```html
<dialog class="mn-sheet" id="format" data-mn-edge="end" data-mn-has-back closedby="any"
        aria-labelledby="format-title">
  <div class="mn-sheet-header">
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            aria-label="Back"><svg>...</svg></button>
    <h2 class="mn-title-large mn-m-0 mn-grow" id="format-title">Format</h2>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>
```

### In React

```tsx
import { Button, Sheet } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Place() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>View place</Button>
      <Sheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Mirador Bistro"
        detents={['collapsed', 'half', 'full']}
        detent="half"
        onDetentChange={(event) => console.log(event.detail.detent)}
        footer={<Button>Book</Button>}
      >
        ...
      </Sheet>
    </>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Button, Sheet } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const isOpen = ref(false);
</script>

<template>
  <Button @click="isOpen = true">Filters</Button>
  <Sheet v-model="isOpen" title="Filters" edge="end" resizable :min-width="280">
    ...
    <template #footer><Button>Apply</Button></template>
  </Sheet>
</template>
```

## React and Vue

### `<Sheet>`

A panel that comes from an edge of the screen. `onClose` says that it has closed.

- `open` (required, `boolean`): Whether it shows.
- `title` (`content`): Its title.
- `footer` (`content`): Its buttons, which stay in place while the rest scrolls.
- `closeButton` (`boolean`): With a button that closes it, next to its title. By default, the ones at a side and the `standard` ones have it.
- `edge` (`"start" | "end" | "bottom" | "top"`, default `"bottom"`): Side of the screen it comes from.
- `variant` (`"standard" | "modal"`): `standard` sits beside the page and does not cover it.
- `detached` (`boolean`): Away from the edge, with every corner round.
- `detents` (`readonly SheetDetent[]`): Heights where one from the bottom stops, from the lowest to the tallest: `half`, `full`, `40%`, `320px`.
- `detent` (`SheetDetent`): The height it opens at. By default, the lowest.
- `hideable` (`boolean`): With `detents`, it closes when it is dragged down. By default, it does.
- `onDetentChange` (event, `CustomEvent<BottomSheetDetail>`): With `detents`, it has opened at a height or changed to another.
- `resizable` (`boolean`): One at the side can be made wider or narrower.
- `minWidth` (`number`): Narrowest it gets with `resizable`, in pixels. By default, 260.
- `maxWidth` (`number`): Widest it gets with `resizable`, in pixels. By default, 640.
- `onSizeChange` (event, `CustomEvent<SideSheetDetail>`): With `resizable`, its width has changed.
- `closedby` (`"none" | "any" | "closerequest"`, default `"any"`): What closes it besides its buttons: also a press outside, only the Escape key, or nothing. A `standard` one stays until the page closes it.

In Vue, also: `v-model`, `v-model:open`.

## Classes and attributes

- `.mn-sheet` (`class`): The sheet, on a `<dialog>`. A button with `commandfor`, `showModal()`, or `show()` opens it.
- `.mn-sheet-header`, `.mn-sheet-content`, `.mn-sheet-footer` (`class`): Its parts, in this order: the title and its buttons, what scrolls, and the actions, which stay in place.
- `data-mn-edge` (`"bottom" | "top" | "start" | "end"`, default `"bottom"`): On `.mn-sheet`. Side of the screen it comes from.
- `data-mn-variant` (`"standard"`): On `.mn-sheet`. For the one that stays beside the page: without a shadow and with a line.
- `closedby` (`"any" | "closerequest" | "none"`, default `"closerequest"`): On a modal one. What closes it besides its buttons: also a press outside, only Escape, or nothing.
- `data-mn-detents` (`list`, default `"half full"`): On one at the bottom. Heights it stops at, from the lowest to the tallest: `collapsed`, `half`, `full`, `40%`, or `320px`.
- `data-mn-detent` (`text`, default `la menor`): On one at the bottom. The height it opens at. While it is open, it says which one it is at.
- `data-mn-hideable` (`"false"`): On one at the bottom. Dragging it down does not close it.
- `data-mn-resizable` (`boolean`): On one at a side. It gets a handle that changes its width.
- `data-mn-min-width`, `data-mn-max-width` (`number`, default `260 / 640`): On one at a side. The smallest width and the largest one, in pixels.
- `data-mn-expanded-width` (`number`, default `600`): On one at a side. The width it takes with two presses on the handle, in pixels.
- `data-mn-dismiss-threshold` (`number`, default `120`): On one at a side. How far it has to be dragged away to close, in pixels.
- `data-mn-sheet-expand` (`attribute`): On a button inside one at a side. It makes it wider, and takes it back to 400px.
- `data-mn-detached` (`boolean`): On one at a side. It stays clear of the edges. In a window narrower than 480px it takes the whole screen.
- `data-mn-has-back` (`boolean`): On `.mn-sheet`. Less room at the start, for a button to go back.

## JavaScript

- `enhanceBottomSheet(el, options?)` (`() => void`): Gives it the handle and the heights. Options: `detents`, `detent`, `hideable`, and `onDetentChange`. It returns how to remove it.
- `enhanceSideSheet(el, options?)` (`() => void`): Lets it be dragged and its width change. Options: `resizable`, `minWidth`, `maxWidth`, `expandedWidth`, `dismissThreshold`, and `onSizeChange`. It returns how to remove it.

## Events

- `cancel` (`Event`): It is going to close because of Escape, a press outside, or because it is dragged away. With `preventDefault()` it stays open.
- `close` (`Event`): It has closed.
- `detentchange` (`CustomEvent<BottomSheetDetail>`): It has stopped at a height: `{ index, detent }`. It does not go up through the page.
- `sizechange` (`CustomEvent<SideSheetDetail>`): Its width has changed: `{ width, moving }`. Once the handle is released, `moving` is `false`. It does not go up through the page.

## Notes

- The handle is added on its own. To give it another name, write the `.mn-sheet-handle-button` yourself with its `aria-label`.
- Every time it opens, it goes back to the height of `data-mn-detent`.
- A quick gesture takes it to the next height. It only closes from the lowest one, or if it is very quick.
- A sheet goes over the page. For the content to make room for it, use a supporting pane (`.mn-scaffold`).

## Accessibility

| Key | What it does |
| --- | --- |
| `↑ / ↓` | On the handle of the bottom sheet, one height up or down. |
| `Home / End` | On the handle, the lowest or the tallest height; on the side one, the smallest or the largest width. |
| `Enter / Space` | On the handle of the bottom sheet, the next height; from the tallest it goes back to the lowest. |
| `← / →` | On the side handle, 24px more or less; with Shift, 48px. |
| `Enter` | On the side handle, switches between 400px and the expanded width. |
| `Escape` | Closes a modal one, except with `closedby="none"` or if the page prevents it in `cancel`. |

- When a modal one opens, the focus goes to its first control; when it closes, it goes back to where it was.
- With one beside the page, the focus can leave it: the rest stays in use.
- Both handles can be touched in 48px, even if they look thinner.
- Everything that is done by dragging can also be done with a press on the handle or with a button.
- With prefers-reduced-motion, the sheet appears and leaves at once.
- Give it a title, and link it with `aria-labelledby`. If none can be seen, use `aria-label`.
- The ones at a side always have a button to close them: without it, nobody knows whether they are going to stay.
- If you prevent the closing in `cancel`, say why with a question or with a text.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Width, at the bottom | `[data-mn-edge="bottom"]` | up to 640px | If the window is wider than 640px, it leaves 56px free on each side |
| Height, at the bottom | `max-block-size` | up to 90% | If the window is wider than 640px, up to 56px from the top edge |
| Heights | `[data-mn-detents]` | 112px · 50% · 100% | collapsed, half, and full. The 100% leaves 72px free at the top |
| Width, at a side | `[data-mn-edge]` | 320px / 400px | At the start and at the end. At most, 86% and 90% of the window |
| Width that can change | `[data-mn-resizable]` | 260–640px | With two presses on the handle it goes from 400 to 600px, and back |
| Handle, at the bottom | `.mn-sheet-handle-button` | 32 × 4px | It can be touched in 48px of height |
| Handle, at a side | `.mn-sheet-side-handle` | 4 × 44px | It can be touched in 48 × 64px |
| Around | `padding` | 24px | With a handle, 16px at the top |
| Title and buttons | `.mn-sheet-header` | 12px | Between them and down to the content |
| Actions | `.mn-sheet-footer` | 16px | Above and below its line, with 8px between the buttons |
| Detached | `[data-mn-detached]` | 16px | Free around it. If the window is narrower than 480px, none |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Background | `--mn-color-surface-container-low` | color | - |
| Background, beside the page | `--mn-color-surface` | color | - |
| Lines | `--mn-color-outline-variant` | 1px | Above the actions, on the detached one, and on the one beside the page |
| Corners, at the bottom | `--mn-shape-xl` | 28px | The detached one, all four |
| Corners, at a side | `--mn-shape-lg` | 16px | Beside the page, 0 |
| Shadow | `--mn-elevation-1` | level 1 | The detached one, level 2. Beside the page, none |
| Handle | `--mn-color-on-surface-variant` | 40% | With the pointer over it, 70%. The one at a side takes the primary color |
| What is behind | `--mn-color-scrim` | 32% | Only with a modal one |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| When it opens | `--mn-motion-spatial-default` | 373ms | It comes in from its side of the screen |
| When it closes | `--mn-motion-effects-fast` | 121ms | It leaves the way it came in |
| While it is dragged | `[data-mn-dragging]` | no delay | It follows the finger. Past the tallest height, it resists |
| High contrast | `forced-colors` | border | Instead of the shadow, and the handle in the same color |
