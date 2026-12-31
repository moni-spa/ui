# Split buttons

Split buttons pair a primary action with a menu of related options.

A split button offers the most likely action and keeps its variations in a menu.

- The leading half acts right away; the trailing half opens the menu.
- They share style and size, so they read as a single control.
- When the menu opens, the arrow turns and its half rounds off.
- Four styles and five sizes, from XS to XL.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/button.min.css`.

## Use

It is two buttons: the first one does the action and the second one opens a menu. The style and the size go on what joins them.

**HTML**

```html
<div class="mn-split-button">
  <button class="mn-button">Publish</button>
  <button
    class="mn-button"
    popovertarget="publish-menu"
    aria-label="More ways to publish"
  >
    <svg>...</svg>
  </button>
</div>

<div
  id="publish-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Schedule</button>
  <button class="mn-menu-item">Save draft</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>
```

## Examples

### Variants

Four styles shared by both halves. Open any of the menus.

```html
<!-- filled, tonal, elevated, or outlined -->
<div class="mn-split-button" data-mn-variant="tonal">
  <button class="mn-button">Share</button>
  <button
    class="mn-button"
    popovertarget="share-menu"
    aria-label="More ways to share"
  >
    <svg>...</svg>
  </button>
</div>

<div
  id="share-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Copy link</button>
  <button class="mn-menu-item">Send by email</button>
</div>
```

### Sizes

From XS to XL. The arrow grows along with the label.

```html
<!-- xs, s, m, l, or xl -->
<div class="mn-split-button" data-mn-size="l">
  <button class="mn-button">Add</button>
  <button
    class="mn-button"
    popovertarget="add-menu"
    aria-label="More ways to buy"
  >
    <svg>...</svg>
  </button>
</div>
```

### Content

Icon and text, text only, or icon only. The other half always shows the arrow.

```html
<!-- 1. Icon and text -->
<div class="mn-split-button" data-mn-size="m">
  <button class="mn-button">
    <svg>...</svg>
    Edit
  </button>
  <button
    class="mn-button"
    popovertarget="edit-menu"
    aria-label="More ways to edit"
  >
    <svg>...</svg>
  </button>
</div>

<!-- 3. Icon only: the first button -->
<button class="mn-button mn-icon-button" aria-label="Share">
  <svg>...</svg>
</button>
```

### States

With the menu open, the arrow points up and its half rounds off. Tap the second one.

```html
<div class="mn-split-button" data-mn-size="m">
  <button class="mn-button" disabled>Sold out</button>
  <button class="mn-button" disabled aria-label="More ways to buy">
    <svg>...</svg>
  </button>
</div>
```

### In context

The usual, one tap away; the rest, in the menu. Switch direction to see it mirrored.

```html
<article class="mn-card">
  <h3>Winter catalog</h3>
  <button class="mn-button" data-mn-variant="text">Discard</button>
  <div class="mn-split-button">
    <button class="mn-button">Publish</button>
    <button
      class="mn-button"
      popovertarget="publish-menu"
      aria-label="More ways to publish"
    >
      <svg>...</svg>
    </button>
  </div>
</article>

<div
  id="publish-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Schedule</button>
  <button class="mn-menu-item">Save draft</button>
</div>
```

### In React

What it is given goes to the first button. The options of the menu go in `menu`.

```tsx
import { MenuItem, SplitButton } from '@moni-labs/ui-react';

interface Props {
  onPublish: () => void;
  onSchedule: () => void;
}

export function PublishButton({ onPublish, onSchedule }: Props) {
  return (
    <SplitButton
      menuLabel="More ways to publish"
      menu={<MenuItem onClick={onSchedule}>Schedule</MenuItem>}
      onClick={onPublish}
    >
      Publish
    </SplitButton>
  );
}
```

### In Vue

The options of the menu go in the `menu` slot.

```vue
<script setup lang="ts">
import { MenuItem, SplitButton } from '@moni-labs/ui-vue';

const emit = defineEmits<{ publish: []; schedule: [] }>();
</script>

<template>
  <SplitButton menu-label="More ways to publish" @click="emit('publish')">
    Publish
    <template #menu>
      <MenuItem @click="emit('schedule')">Schedule</MenuItem>
    </template>
  </SplitButton>
</template>
```

## React and Vue

### `<SplitButton>`

A button with a second one beside it that opens more options.

- `menu` (required, `content`): The items of its menu.
- `menuLabel` (required, `string`): What the second button opens, for screen readers.
- `variant` (`"outlined" | "filled" | "tonal" | "elevated"`, default `"filled"`): How much it stands out.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): Height: 32, 40, 56, 96 or 136 px.

## Classes and attributes

- `.mn-split-button` (`class`): What joins the two buttons, which are `.mn-button`.
- `data-mn-variant` (`"filled" | "tonal" | "elevated" | "outlined"`, default `"filled"`): The style of both.
- `data-mn-size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): The size of both.
- `popovertarget` (`id`): On the second button. The menu it opens.
- `aria-label` (`text`): On the second button, which only has an arrow. It says what is in the menu.
- `data-mn-placement` (`"bottom-start" | "bottom-end" | "top-start" | "top-end"`, default `"bottom-start"`): On the menu. With `"bottom-end"` it comes out on the side of the arrow.

## JavaScript

- `enhanceSplitButton(el, options?)` (`() => void`): It sets the menu up, and says on the second button whether it is open. It returns how to remove it.

## Events

- `click` (`MouseEvent`): On the first button, or on the option of the menu that is chosen. After that, the menu closes.

## Notes

- The page about menus tells what its menu can have: icons, dividers, checkboxes.
- When printing, the second button is left out.
- If you import the CSS by component: button.min.css and overlays.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the first button and then to the second one. |
| `Enter / Space` | On the first one, it does the action. On the second one, it opens the menu and goes to its first option. |
| `↑ / ↓` | On the second one, it opens the menu at the last or the first option. Inside, it goes from one option to another. |
| `Escape` | Closes the menu, and the focus goes back to the second button. |

- A 3px ring goes around the button, and the other one does not cover it.
- Each button responds in an area 48px tall, and the second one is at least 48px wide.
- That the menu is open can be told by the shape and the arrow, and not only by the color.
- With prefers-reduced-motion, the arrow and the corners change without movement.
- The name of the second button says what else there is, like “More ways to publish”.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Gap | `.mn-split-button` | 2px | In every size |
| Height | `data-mn-size` | 40px | In XS, 32px. In M, 56px. In L, 96px. In XL, 136px |
| Padding of the first button | `padding-inline` | 16px / 12px | Outside and inside. In XS, 12px and 10px. In M, 24px. In L, 48px. In XL, 64px |
| Width of the second button | `min-inline-size` | 48px | In XS too. In the others, the same as its height |
| Arrow | `svg` | 22px | In M, 26px. In L, 38px. In XL, 50px |
| How much closer the arrow is | `padding-inline` | 1px | In M, 2px. In L, 3px. In XL, 6px. With the menu open, nothing |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Inner corners | `--mn-shape-xs` | 4px | In L, 8px. In XL, 12px |
| Inner corners, when in use | `--mn-shape-md` | 12px | Hovered, focused, or pressed. In XS, 8px. In L and XL, 20px |
| Colors | `--mn-color-primary / --mn-color-on-primary` | background / text | Those of a button of its style |
| Turn of the arrow | `--mn-duration-short4` | 200 ms | No bounce |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| With the menu open | `aria-expanded="true"` | 10% | Of the text color. The second button rounds off and the arrow points up |
| Hovered and pressed | `:hover / :active` | 8% / 10% | Of the text color |
| Focused | `:focus-visible` | 3px | A ring, above the other button |
| Disabled | `:disabled` | 10% / 38% | One of them, or both |
| High contrast | `forced-colors` | border | Each button has its own |
