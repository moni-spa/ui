# Tooltips

A short explanation on hover or focus.

Tooltips say what a control does when you hover over it or reach it with the keyboard.

- There are two types: plain names, rich explains.
- It shows on hover, on keyboard focus, or on press and hold.
- Only one is open at a time, and Escape closes it.
- It supports the button’s accessible name; it doesn’t replace it.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

Write the tooltip right after its control. On hover, or when the keyboard gets there, it shows on its own.

**Web Component**

```html
<button class="mn-button mn-icon-button" aria-label="Search">
  <svg>...</svg>
</button>
<mn-tooltip>Search</mn-tooltip>

<!-- With a title and buttons, and somewhere else in the page -->
<button class="mn-button" id="export">Export</button>
<mn-tooltip for="export" variant="rich" placement="bottom-end">
  <div class="mn-tooltip-title">A copy on your computer</div>
  <p>It has the 12 photos, in their original quality.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">See settings</button>
  </div>
</mn-tooltip>
```

**HTML**

```html
<button class="mn-button mn-icon-button"
  aria-label="Search" data-mn-tooltip="tip-search">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-search">Search</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceTooltip } from '@moni-labs/ui';

const search = document.querySelector<HTMLElement>('#search')!;
const tooltip = document.querySelector<HTMLElement>('#tip-search')!;

const stop = enhanceTooltip(search, { tooltip, placement: 'bottom' });

stop(); // when it leaves the page
```

## Examples

### Types

Plain names an icon in a word or two. Rich adds a title, a sentence, and actions.

```html
<!-- Plain -->
<button class="mn-button mn-icon-button"
  aria-label="Share" data-mn-tooltip="tip-share">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-share">Share</div>

<!-- Rich, with actions -->
<button class="mn-button mn-icon-button"
  aria-label="Warm filter" data-mn-tooltip="tip-filter">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-filter" data-mn-variant="rich">
  <div class="mn-tooltip-title">Warm filter</div>
  <p>Brings out golden tones and leaves the rest of the photo alone.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Apply</button>
    <button class="mn-button" data-mn-variant="text">Not now</button>
  </div>
</div>
```

### Opening

The first shows on hover and leaves on its own. The second opens on click and waits.

```html
<!-- On hover -->
<button class="mn-button mn-icon-button"
  aria-label="What original quality means" data-mn-tooltip="tip-quality">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-quality" data-mn-variant="rich">
  <div class="mn-tooltip-title">Uncompressed</div>
  <p>Each photo is stored just as the camera took it.</p>
</div>

<!-- On click -->
<button class="mn-button mn-icon-button"
  aria-label="Use mobile data" data-mn-tooltip="tip-data">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-data" data-mn-variant="rich" data-mn-persistent>
  <div class="mn-tooltip-title">Upload without Wi-Fi</div>
  <p>Photos will also upload over mobile data.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Turn on</button>
  </div>
</div>
```

### Position

It opens above, centered. If it doesn’t fit, it goes to the other side.

```html
<!-- top, bottom, top-start, top-end, bottom-start or bottom-end -->
<button class="mn-button" data-mn-tooltip="tip-place">See photo</button>
<div class="mn-tooltip" id="tip-place" data-mn-placement="bottom-start">
  Lighthouse Cove
</div>
```

### In context

Move across the icons with the pointer or Tab: each tooltip replaces the last one.

```html
<header class="mn-app-bar">
  <h1 class="mn-app-bar-title">Photos</h1>

  <button class="mn-button mn-icon-button"
    aria-label="Search" data-mn-tooltip="tip-search">
    <svg>...</svg>
  </button>
  <div class="mn-tooltip" id="tip-search">Search</div>

  <button class="mn-button mn-icon-button"
    aria-label="Filter by place" data-mn-tooltip="tip-places">
    <svg>...</svg>
  </button>
  <div class="mn-tooltip" id="tip-places" data-mn-variant="rich">
    <div class="mn-tooltip-title">Filter by place</div>
    <p>Groups photos by where they were taken.</p>
  </div>
</header>
```

### One that asks

With `data-mn-persistent` it opens on click, and its buttons, Escape, or a press outside close it.

```html
<button class="mn-button" data-mn-tooltip="tip-export">Export</button>
<div class="mn-tooltip" id="tip-export" data-mn-variant="rich" data-mn-persistent>
  <div class="mn-tooltip-title">A copy on your computer</div>
  <p>It has the 12 photos, in their original quality.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Download</button>
    <button class="mn-button" data-mn-variant="text"
      popovertarget="tip-export" popovertargetaction="hide">Not now</button>
  </div>
</div>
```

### A text that changes

Change it whenever you want: the tooltip keeps no copy.

```ts
const mute = document.querySelector<HTMLButtonElement>('#mute')!;
const tooltip = document.querySelector<HTMLElement>('#tip-mute')!;

mute.addEventListener('click', () => {
  const muted = mute.getAttribute('aria-pressed') !== 'true';
  mute.setAttribute('aria-pressed', String(muted));
  tooltip.textContent = muted ? 'Unmute the group' : 'Mute the group';
});
```

### In React

`trigger` is the control. With `title` or `actions`, the tooltip becomes `rich`.

```tsx
import { Button, Icon, IconButton, Tooltip } from '@moni-labs/ui-react';

export function FilterButton({ onApply }: { onApply: () => void }) {
  return (
    <Tooltip
      trigger={
        <IconButton label="Warm filter">
          <Icon name="star" />
        </IconButton>
      }
      title="Warm filter"
      actions={
        <Button variant="text" onClick={onApply}>
          Apply
        </Button>
      }
    >
      Brings out golden tones and leaves the rest of the photo alone.
    </Tooltip>
  );
}
```

### In Vue

The control and the buttons go in `#trigger` and in `#actions`.

```vue
<script setup lang="ts">
import { Button, Icon, IconButton, Tooltip } from '@moni-labs/ui-vue';

const emit = defineEmits<{ apply: [] }>();
</script>

<template>
  <Tooltip title="Warm filter">
    <template #trigger>
      <IconButton label="Warm filter">
        <Icon name="star" />
      </IconButton>
    </template>
    Brings out golden tones and leaves the rest of the photo alone.
    <template #actions>
      <Button variant="text" @click="emit('apply')">Apply</Button>
    </template>
  </Tooltip>
</template>
```

## Custom elements

### `<mn-tooltip>`

What a control does, on hover, focus or press and hold.

- `variant` (`"plain" | "rich"`, default `"plain"`): `plain` gives a name in a word or two. `rich` explains, with room for a title, a sentence and buttons.
- `for` (`string`): `id` of the control. By default, the element right before.
- `placement` (`"top" | "bottom" | "top-start" | "top-end" | "bottom-start" | "bottom-end"`): Side of the control where it shows.
- `offset` (`number`, default `4`): Pixels to the control.
- `open-delay-ms` (`number`, default `350`): Milliseconds until it opens on hover.
- `close-delay-ms` (`number`, default `1500`): Milliseconds it stays once the pointer or the focus leave.
- `persistent` (`boolean`): It opens when its button is pressed, and stays until the answer or a press outside.

## React and Vue

### `<Tooltip>`

What a control does, on hover, on focus or on press and hold.

- `trigger` (`content`): The control that it explains. Without it, the one right before, or the one of `for`.
- `title` (`content`): A title over the text. With it, the tooltip is `rich`.
- `actions` (`content`): One or two text buttons. With them, the tooltip is `rich`.
- `variant` (`"plain" | "rich"`, default `"plain"`): `plain` gives a name in a word or two. `rich` explains, with room for a title, a sentence and buttons.
- `for` (`string`): `id` of the control. By default, the element right before.
- `placement` (`"bottom-start" | "bottom-end" | "bottom" | "top-start" | "top-end" | "top"`): Side of the control where it shows.
- `offset` (`number`, default `4`): Pixels to the control.
- `openDelayMs` (`number`, default `350`): Milliseconds until it opens on hover.
- `closeDelayMs` (`number`, default `1500`): Milliseconds it stays once the pointer or the focus leave.
- `persistent` (`boolean`): It opens when its button is pressed, and stays until the answer or a press outside.

## Classes and attributes

- `data-mn-tooltip` (`id`): On the control. The `id` of its tooltip.
- `.mn-tooltip` (`class`): The tooltip. Everything else is written on it.
- `data-mn-variant` (`"plain" | "rich"`, default `"plain"`): On `.mn-tooltip`. `rich` has room for a title, a sentence, and buttons.
- `data-mn-placement` (`"top" | "bottom" | "top-start" | "top-end" | "bottom-start" | "bottom-end"`, default `"top"`): On `.mn-tooltip`. The side where it shows. A `rich` one, and any in an app bar, shows below unless you say otherwise.
- `data-mn-persistent` (`boolean`): On `.mn-tooltip`. It opens on click and waits for the answer.
- `data-mn-open-delay-ms` (`number`, default `350`): On `.mn-tooltip`. How long it takes to show under the pointer. With the keyboard it shows at once.
- `data-mn-close-delay-ms` (`number`, default `1500`): On `.mn-tooltip`. How long it stays once the pointer or the focus leaves.
- `data-mn-offset` (`number`, default `4`): On `.mn-tooltip`. Pixels to the control. Next to a text without a border, 8 look better.
- `.mn-tooltip-title` (`class`): Its title.
- `.mn-tooltip-actions` (`class`): One or two text buttons.

## JavaScript

- `enhanceTooltip(control, options?)` (`() => void`): Joins a control with its tooltip. Options: `tooltip`, `placement`, `offset`, `openDelayMs`, `closeDelayMs`, and `persistent`. Returns how to undo it.

## Events

- `toggle` (`ToggleEvent`): On `.mn-tooltip`. It has opened or closed: `newState` says which. It doesn’t bubble.

## Notes

- On a touch screen it shows after holding for half a second. A normal tap only activates the control.
- Pressing the control closes its `plain` tooltip: whoever presses it already knows what it does.
- If you import the CSS by component: overlays.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | On reaching the control, the tooltip shows at once. If it has buttons, they come next. |
| `Enter / Space` | Activates the control. The one with `data-mn-persistent` opens like this. |
| `Escape` | Closes it, and the focus stays where it was. |

- A tooltip never takes the focus. If it has buttons, it stays open while the focus is on one of them.
- The text contrasts with the background at least 4.5:1 in both types.
- The buttons of a `rich` one are 40px and respond to touch in 48px.
- With prefers-reduced-motion, the tooltip only fades in: it doesn’t grow.
- Give an `aria-label` to every button that only has an icon. The tooltip shows it, but doesn’t replace it.
- Don’t hide something essential in a tooltip: on a phone, hardly anyone presses and holds.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `.mn-tooltip` | 24px | For a `plain` one with a single line |
| Width | `max-inline-size` | 200px | At most. A `rich` one, 320px |
| Inner margin | `padding` | 4px 8px | In a `rich` one, 16px at the sides, 12px at the top, and 8px under the buttons |
| To the control | `data-mn-offset` | 4px | Next to a text without a border, 8px look better |
| Under the title | `.mn-tooltip-title` | 4px | - |
| Over the buttons | `.mn-tooltip-actions` | 12px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Plain | `--mn-color-inverse-surface / --mn-color-inverse-on-surface` | background / text | - |
| Rich | `--mn-color-surface-container / --mn-color-on-surface-variant` | background / text | - |
| Shadow | `--mn-elevation-2` | shadow | Only on a `rich` one |
| Corners | `--mn-shape-xs` | 4px | On a `rich` one, 12px |
| Type | `--mn-type-body-small-size` | 12px | In a `rich` one, 14px |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Under the pointer | `data-mn-open-delay-ms` | 350 ms | How long it takes to show. With the keyboard it shows at once |
| On press and hold | `.mn-tooltip` | 500 ms | On a touch screen |
| On leaving it | `data-mn-close-delay-ms` | 1.5 s | Time enough to take the pointer to the tooltip |
| When another one opens | `.mn-tooltip` | 0 ms | The previous one leaves at once |
| High contrast | `forced-colors` | border | In place of the shadow |
