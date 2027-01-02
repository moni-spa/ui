# Icon buttons

Icon buttons help people take minor actions with one tap.

An icon button sums up a familiar action in a single symbol, ideal when space is tight.

- Four styles by emphasis: filled, tonal, outlined, and standard.
- Five sizes and three widths, with a round or square shape.
- As a toggle, the icon goes from outlined to filled.
- Always has an accessible name, since there is no visible text.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/button.min.css`.

## Use

It is a `.mn-button` with one more class, `.mn-icon-button`. As it has no text, its name goes in `aria-label`.

**HTML**

```html
<button class="mn-button mn-icon-button" aria-label="Search">
  <svg>...</svg>
</button>
```

## Examples

### Variants

Four styles, from highest to lowest emphasis, depending on how much each action weighs.

```html
<button class="mn-button mn-icon-button" data-mn-variant="filled" aria-label="Edit">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Share">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" data-mn-variant="outlined" aria-label="Download">
  <svg>...</svg>
</button>

<button class="mn-button mn-icon-button" aria-label="More options">
  <svg>...</svg>
</button>
```

### Sizes

From XS to XL, the icon grows with the button: 20 to 40 px.

```html
<!-- xs, s, m, l or xl -->
<button
  class="mn-button mn-icon-button"
  data-mn-variant="filled"
  data-mn-size="xl"
  aria-label="Take photo"
>
  <svg>...</svg>
</button>
```

### Width

The same height in three widths. Change the size to compare them.

```html
<!-- narrow or wide -->
<button
  class="mn-button mn-icon-button"
  data-mn-variant="tonal"
  data-mn-size="l"
  data-mn-width="wide"
  aria-label="Share"
>
  <svg>...</svg>
</button>
```

### Shape

Round or square at rest. Press and hold one and its corners tighten.

```html
<button
  class="mn-button mn-icon-button"
  data-mn-variant="filled"
  data-mn-size="l"
  data-mn-shape="square"
  aria-label="Save"
>
  <svg>...</svg>
</button>
```

### Selection

The symbol follows the state: outlined to filled, or play to pause. Give them a tap.

```html
<button class="mn-button mn-icon-button" aria-pressed="false" aria-label="Favorite">
  <!-- The icon of each state -->
  <svg data-mn-when="off">...</svg>
  <svg data-mn-when="on">...</svg>
</button>

<script>
  const button = document.querySelector('.mn-icon-button');

  button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
  });
</script>
```

### States

A photo downloads, waits, or gets deleted: the button shows each situation.

```html
<!-- Loading -->
<button class="mn-button mn-icon-button" aria-busy="true" aria-label="Download">
  <svg>...</svg>
</button>

<!-- Disabled -->
<button class="mn-button mn-icon-button" disabled aria-label="Download">
  <svg>...</svg>
</button>

<!-- Error -->
<button class="mn-button mn-icon-button" data-mn-variant="error" aria-label="Delete">
  <svg>...</svg>
</button>
```

### With its name in sight

A tooltip shows it on hover, with the focus, or on press and hold.

```html
<button class="mn-button mn-icon-button" aria-label="Download">
  <svg>...</svg>
</button>
<mn-tooltip>Download</mn-tooltip>
```

### In React

The same, with `Tooltip`.

```tsx
import { Icon, IconButton, Tooltip } from '@moni-labs/ui-react';

export function DownloadButton({ onDownload }: { onDownload: () => void }) {
  return (
    <Tooltip
      trigger={
        <IconButton label="Download" onClick={onDownload}>
          <Icon name="download" />
        </IconButton>
      }
    >
      Download
    </Tooltip>
  );
}
```

### In Vue

A button that remembers whether it is chosen.

```vue
<script setup lang="ts">
import { Icon, IconButton } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const favorite = ref(false);
</script>

<template>
  <IconButton label="Favorite" :pressed="favorite" @click="favorite = !favorite">
    <Icon name="favorite" />
  </IconButton>
</template>
```

## React and Vue

### `<IconButton>`

A button with only an icon inside.

- `label` (required, `string`): What it does, for screen readers.
- `variant` (`"standard" | "error" | "outlined" | "filled" | "tonal"`): How much it stands out. By default, `standard`, without a background.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): Height: 32, 40, 56, 96 or 136 px.
- `width` (`"narrow" | "wide"`): Narrower or wider than it is tall.
- `shape` (`"square" | "round"`): Corners at rest.
- `pressed` (`boolean`): With it, the button stays pressed or released, and says so.
- `loading` (`boolean`): Something is on its way: it shows the loading indicator and takes no more clicks.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-icon-button` (`class`): Together with `.mn-button`, on a `<button>` or an `<a>`.
- `aria-label` (`text`): What it does. It is always needed.
- `data-mn-variant` (`"standard" | "filled" | "tonal" | "outlined" | "error"`, default `"standard"`): How much it stands out. `standard` has no background.
- `data-mn-size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): It is 32, 40, 56, 96 or 136px tall.
- `data-mn-width` (`"narrow" | "wide"`): Narrower or wider. Without it, it is as wide as it is tall.
- `data-mn-shape` (`"round" | "square"`, default `"round"`): Its corners at rest.
- `data-mn-shape-motion` (`"spatial" | "effects"`, default `"spatial"`): Curve of its corners when changing: `effects` changes without bounce.
- `aria-pressed` (`"true" | "false"`): Makes it a button that stays chosen. It then changes color and shape. Your page changes it.
- `data-mn-when` (`"on" | "off"`): On an icon of the button. With `on` it only shows while it is chosen; with `off`, the rest of the time.
- `aria-busy` (`"true"`): It is busy: the loading indicator takes the place of its icon.
- `disabled` (`boolean`): It cannot be used, and the keyboard skips it.
- `aria-disabled` (`"true"`): It cannot be used, but the keyboard gets to it. It helps to explain why.

## Notes

- The icon can come from any collection: it takes the size and the color of the button.
- JavaScript is optional, the same as in buttons.
- If you import the CSS by component: button.min.css, and progress.min.css for busy buttons.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the button. It skips one with `disabled`, but not one with `aria-disabled`. |
| `Enter / Space` | Presses it. |

- A 3px ring goes around the button. On the error one, it has the error color.
- It responds in at least 48 × 48px, even when it is smaller.
- Small ones need room between them, so as not to press the one beside: put them together in a `.mn-button-group`.
- The icon has a contrast of 3:1 or more with the colors of the theme.
- With prefers-reduced-motion, the shape changes without movement. The loading indicator stays still and slowly fades.
- `title` is not enough: on a touch screen it does not show.
- Do not change the name of a button that stays chosen: `aria-pressed` already says whether it is.
- If it does not stay chosen but changes its symbol, such as play and pause, change its name too.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| XS | `data-mn-size="xs"` | 32px | Its width, 28, 32 or 40px. Icon of 20px |
| S | `data-mn-size="s"` | 40px | Its width, 32, 40 or 52px. Icon of 24px |
| M | `data-mn-size="m"` | 56px | Its width, 48, 56 or 72px. Icon of 24px |
| L | `data-mn-size="l"` | 96px | Its width, 64, 96 or 128px. Icon of 32px |
| XL | `data-mn-size="xl"` | 136px | Its width, 104, 136 or 184px. Icon of 40px |
| Border of the outlined style | `data-mn-variant="outlined"` | 1px | In L, 2px. In XL, 3px |
| Area that responds | `--mn-touch-target` | 48px | At least, in height and in width |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Standard | `--mn-color-on-surface-variant` | icon | - |
| Filled | `--mn-color-primary / --mn-color-on-primary` | background / icon | - |
| Tonal | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / icon | - |
| Outlined | `--mn-color-outline-variant / --mn-color-on-surface-variant` | border / icon | - |
| Error | `--mn-color-error / --mn-color-on-error` | background / icon | - |
| Corners, square | `--mn-shape-md` | 12px | In M, 16px. In L and XL, 28px |
| Corners, on pressing | `--mn-shape-sm` | 8px | In M, 12px. In L and XL, 16px |
| Motion | `--mn-motion-spatial-fast` | 326 ms | The change of shape and color |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and on pressing | `:hover / :active` | 8% / 10% | Of the color of the icon |
| With the focus | `:focus-visible` | 3px | A ring, 2px from the button |
| Not chosen | `--mn-color-surface-container` | background | The one of filled. The others do not change |
| Chosen, standard and filled | `--mn-color-primary` | icon / background | - |
| Chosen, tonal | `--mn-color-secondary` | background | - |
| Chosen, outlined | `--mn-color-inverse-surface` | background | - |
| Disabled | `:disabled` | 10% / 38% | The background and the icon, of `--mn-color-on-surface` |
| High contrast | `forced-colors` | border | The chosen one is filled, and the disabled one is gray |
