# Buttons

Buttons prompt most actions in a UI.

A button starts an action with a tap. Its style, size, and shape show how much it matters.

- Five styles, from boldest to quietest: filled, tonal, elevated, outlined, and text.
- Five sizes, XS to XL, with a round or square shape.
- A one-off action, or a toggle that remembers whether it is on.
- Optional icon, plus loading, disabled, and error states.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/button.min.css`.

## Use

It is HTML with a class. JavaScript is optional: the color grows from the point you press, and a busy button does not respond.

**HTML**

```html
<button class="mn-button">Save</button>

<a class="mn-button" data-mn-variant="text" href="/help">Help</a>
```

**JavaScript**

```
import { enhanceAll } from '@moni-labs/ui';

enhanceAll();
```

## Examples

### Variants

Five styles, from highest to lowest emphasis. Each action wears the one it deserves.

```html
<button class="mn-button">Buy</button>
<button class="mn-button" data-mn-variant="tonal">Reserve</button>
<button class="mn-button" data-mn-variant="elevated">View map</button>
<button class="mn-button" data-mn-variant="outlined">Share</button>
<button class="mn-button" data-mn-variant="text">Not now</button>
```

### Sizes

From XS to XL: size up when the action deserves it. Density compacts the first three.

```html
<!-- xs, s, m, l or xl -->
<button class="mn-button" data-mn-size="xs">
  <svg>...</svg>
  <span>Play</span>
</button>

<!-- More compact: -1, -2 or -3 -->
<div style="--mn-density: -2">
  <button class="mn-button">Play</button>
</div>
```

### Shape

Round or square at rest. Press and hold one to see its corners tighten.

```html
<button class="mn-button" data-mn-size="l">Reserve</button>
<button class="mn-button" data-mn-size="l" data-mn-shape="square">Reserve</button>
```

### Icon

In front, the icon backs up the verb; behind, it hints at one more step.

```html
<button class="mn-button" data-mn-variant="tonal" data-mn-size="m">Reserve</button>

<button class="mn-button" data-mn-variant="tonal" data-mn-size="m">
  <svg>...</svg>
  <span>Directions</span>
</button>

<button class="mn-button" data-mn-size="m">
  <span>Choose seats</span>
  <svg>...</svg>
</button>
```

### Selection

A toggle remembers your choice through color, shape, and icon. Tap it to try.

```html
<button class="mn-button" data-mn-variant="tonal" data-mn-size="m" aria-pressed="false">
  <!-- The icon of each state -->
  <svg data-mn-when="off">...</svg>
  <svg data-mn-when="on">...</svg>
  <span>Interested</span>
</button>

<script>
  const button = document.querySelector('.mn-button');

  button.addEventListener('click', () => {
    button.ariaPressed = String(button.ariaPressed !== 'true');
  });
</script>
```

### States

The button tells you what is going on: ready, working, sold out, or no way back.

```html
<button class="mn-button" data-mn-size="m">Buy</button>
<button class="mn-button" data-mn-size="m" aria-busy="true">Buying</button>
<button class="mn-button" data-mn-size="m" disabled>Sold out</button>
<button class="mn-button" data-mn-size="m" data-mn-variant="error">Cancel order</button>
```

### Corner motion

Press and hold each button to compare the spring curve with slight bounce against `effects`, without bounce.

```html
<button type="button" class="mn-button" data-mn-size="m">With bounce</button>
<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" data-mn-shape-motion="effects">No bounce</button>
```

### Save and wait

While it is busy it cannot be pressed again.

```ts
const button = document.querySelector<HTMLButtonElement>('#save')!;

button.addEventListener('click', async () => {
  button.setAttribute('aria-busy', 'true');
  await saveProfile();
  button.removeAttribute('aria-busy');
});
```

### In React

The same, with `loading`.

```tsx
import { Button, Icon } from '@moni-labs/ui-react';
import { useState } from 'react';

export function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    await onSave();
    setSaving(false);
  }

  return (
    <Button loading={saving} onClick={save}>
      <Icon name="check" />
      Save
    </Button>
  );
}
```

### In Vue

A button that remembers whether it is chosen.

```vue
<script setup lang="ts">
import { Button, Icon } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const interested = ref(false);
</script>

<template>
  <Button variant="tonal" :pressed="interested" @click="interested = !interested">
    <Icon name="favorite" />
    Interested
  </Button>
</template>
```

## React and Vue

### `<Button>`

A button, or a link that looks like one.

- `variant` (`"error" | "text" | "outlined" | "filled" | "tonal" | "elevated"`, default `"filled"`): How much it stands out.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): Height: 32, 40, 56, 96 or 136 px.
- `shape` (`"square" | "round"`): Corners at rest.
- `shapeMotion` (`"spatial" | "effects"`): Motion curve for corner morphing: `effects` matches Compose without bounce.
- `pressed` (`boolean`): With it, the button stays pressed or released, and says so.
- `loading` (`boolean`): Something is on its way: it shows the loading indicator and takes no more clicks.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-button` (`class`): On a `<button>` or an `<a>`.
- `data-mn-variant` (`"filled" | "tonal" | "elevated" | "outlined" | "text" | "error"`, default `"filled"`): How much it stands out. `error` is for deleting or cancelling something.
- `data-mn-size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): It is 32, 40, 56, 96 or 136px tall.
- `data-mn-shape` (`"round" | "square"`, default `"round"`): Its corners at rest.
- `data-mn-shape-motion` (`"spatial" | "effects"`, default `"spatial"`): Curve of its corners when changing: `effects` changes without bounce.
- `aria-pressed` (`"true" | "false"`): Makes it a button that stays chosen. It then changes color and shape. Your page changes it.
- `data-mn-when` (`"on" | "off"`): On an icon of the button. With `on` it only shows while it is chosen; with `off`, the rest of the time.
- `aria-busy` (`"true"`): It is busy: the loading indicator takes the place of its icon.
- `disabled` (`boolean`): It cannot be used, and the keyboard skips it.
- `aria-disabled` (`"true"`): It cannot be used, but the keyboard gets to it. It helps to explain why.
- `--mn-density` (`number`, default `0`): On any element that contains it. `-1`, `-2` and `-3` make sizes XS, S and M shorter.

## JavaScript

- `installPress(options?)` (`() => void`): What `enhanceAll()` does with every button of the page: the color grows from the point you press, and one that is busy or has `aria-disabled` does not respond. Returns how to undo it.

## Notes

- Inside a form, a `<button>` sends it. If it is for something else, write `type="button"`. In React and Vue it is already there.
- If you import the CSS by component: button.min.css, and progress.min.css for busy buttons.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the button. It skips one with `disabled`, but not one with `aria-disabled`. |
| `Enter / Space` | Presses it. |

- A 3px ring goes around the button. On the error one, it has the error color.
- It responds in at least 48 × 48px, even when it is smaller.
- The text has a contrast of 4.5:1 or more with the colors of the theme.
- With prefers-reduced-motion, the shape changes without movement. The loading indicator stays still and slowly fades.
- Start with a verb: “Save”, “Pay €48”.
- Do not change the text of a button that stays chosen: `aria-pressed` already says whether it is.
- When the wait is over, tell the result with a snackbar or with `announce()`.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| XS | `data-mn-size="xs"` | 32px | Padding of 12px. Icon of 20px, 4px from the text |
| S | `data-mn-size="s"` | 40px | Padding of 16px. Icon of 20px, 8px from the text |
| M | `data-mn-size="m"` | 56px | Padding of 24px. Icon of 24px, 8px from the text |
| L | `data-mn-size="l"` | 96px | Padding of 48px. Icon of 32px, 12px from the text |
| XL | `data-mn-size="xl"` | 136px | Padding of 64px. Icon of 40px, 16px from the text |
| Padding of the text style | `data-mn-variant="text"` | 12px | In XS and S |
| Border of the outlined style | `data-mn-variant="outlined"` | 1px | In L, 2px. In XL, 3px |
| Area that responds | `--mn-touch-target` | 48px | At least, in height and in width |
| More compact | `--mn-density` | -1, -2, -3 | S and M lose 4px in each step, down to 32 and 48px. XS loses 2px, down to 28px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Filled | `--mn-color-primary / --mn-color-on-primary` | background / text | - |
| Tonal | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / text | - |
| Elevated | `--mn-color-surface-container-low / --mn-color-primary` | background / text | - |
| Outlined | `--mn-color-outline-variant / --mn-color-on-surface-variant` | border / text | - |
| Text | `--mn-color-primary` | text | - |
| Error | `--mn-color-error / --mn-color-on-error` | background / text | - |
| Shadow of elevated | `--mn-elevation-1` | shadow | On hover it grows one level |
| Corners, square | `--mn-shape-md` | 12px | In M, 16px. In L and XL, 28px |
| Corners, on pressing | `--mn-shape-sm` | 8px | In M, 12px. In L and XL, 16px |
| Type | `--mn-type-label-large-size` | 14px | In M, 16px. In L, 24px. In XL, 32px |
| Motion | `--mn-motion-spatial-fast` | 326 ms | The change of shape and color |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and on pressing | `:hover / :active` | 8% / 10% | Of the color of the text |
| With the focus | `:focus-visible` | 3px | A ring, 2px from the button |
| Not chosen | `--mn-color-surface-container` | background | The one of filled. The others do not change |
| Chosen, filled and elevated | `--mn-color-primary` | background | The round one becomes square, and the square one round |
| Chosen, tonal | `--mn-color-secondary` | background | - |
| Chosen, outlined | `--mn-color-inverse-surface` | background | - |
| Busy | `aria-busy="true"` | 650 ms | How long each shape of the loading indicator lasts |
| Disabled | `:disabled` | 10% / 38% | The background and the text, of `--mn-color-on-surface` |
| High contrast | `forced-colors` | border | The chosen one is filled, and the disabled one is gray |
