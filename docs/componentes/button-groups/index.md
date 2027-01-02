# Button groups

Buttons that belong together: related actions, or options to choose from.

A group gathers related buttons: actions that belong together, or a choice among a few options.

- Standard: separate buttons that stretch and give way when pressed.
- Connected: a single control to choose from. Replaces segmented buttons.
- No selection, one option, or several at once.
- Four styles, five sizes, and in a row or in a column.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/button.min.css`.

## Use

The group gives its buttons their size. Its JavaScript looks after the arrow keys, what stays chosen, and sending it with a form.

**Web Component**

```html
<mn-button-group
  variant="connected"
  name="order"
  value="date"
  aria-label="Sort by"
>
  <button class="mn-button" data-mn-variant="tonal" value="date">Date</button>
  <button class="mn-button" data-mn-variant="tonal" value="price">Price</button>
</mn-button-group>
```

**HTML**

```html
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-name="order"
  aria-label="Sort by"
>
  <button class="mn-button" value="date" aria-pressed="true">Date</button>
  <button class="mn-button" value="price" aria-pressed="false">Price</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceButtonGroup } from '@moni-labs/ui';

const order = enhanceButtonGroup(element, {
  selectionRequired: true,
  onChange: ({ values }) => sortBy(values[0]),
});

order.setValue('price');
order.getValue(); // ['price']
```

## Examples

### Types

Standard gathers actions; connected is for choosing. Press both and compare.

```html
<!-- 1. Standard -->
<div class="mn-button-group" data-mn-size="m" aria-label="Order actions">
  <button class="mn-button">Reorder</button>
  <button class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Share">
    <svg>...</svg>
  </button>
</div>

<!-- 2. Connected -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-size="m"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Variants

The same choice in four styles: what changes is how much it stands out.

```html
<!-- filled, tonal, elevated, or outlined, the same in all of them -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Sizes

From XS to XL. The group sets the size and all of its buttons follow.

```html
<!-- xs, s, m, l, or xl -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-size="m"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Shape

The ends can be round or square; the active option is always a pill.

```html
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-shape="square"
  data-mn-size="m"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Orientation

In a row or in a column. The arrow keys work in both.

```html
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-orientation="vertical"
  data-mn-size="m"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Selection

Three rules: none, one option, or several. Change the order and watch the summary.

```html
<!-- 1. None: it only gathers actions -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-selectable="false"
  aria-label="Order actions"
>
  <button class="mn-button" data-mn-variant="tonal">Reorder</button>
  <button class="mn-button" data-mn-variant="tonal">Share</button>
</div>

<!-- 2. One option -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-selection-required
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>

<!-- 3. Several -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-multiple
  aria-label="Extras"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">Oat milk</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">Honey</button>
</div>
```

### Adapting

Small on narrow screens, large on wide ones, or spread across the full width.

```html
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-resizing="flexible"
  aria-label="Call view"
>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="true">Gallery</button>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="false">Speaker</button>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="false">Screen</button>
</div>
```

### Density

Each step trims the height. The area that responds to a finger stays the same.

```html
<!-- 0, -1, -2, or -3 -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  style="--mn-density: -1"
  aria-label="Cup size"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>
```

### Overflow

Adjust the container width: buttons that do not fit fold into a menu while keeping their state.

```html
<div
  class="mn-button-group"
  data-mn-overflow
  data-mn-overflow-label="More formatting"
  data-mn-selectable
  data-mn-multiple
  aria-label="Text formatting"
>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Bold</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Italic</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Underline</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Code</button>
</div>
```

### Several in a form

Each chosen button is sent with the same name.

```html
<form action="/search">
  <mn-button-group name="type" variant="connected" multiple aria-label="Type">
    <button class="mn-button" value="photo" aria-pressed="true">Photos</button>
    <button class="mn-button" value="video" aria-pressed="true">Videos</button>
  </mn-button-group>
  <button class="mn-button">Search</button>
</form>

<!-- /search?type=photo&type=video -->
```

### In React

Without `value`, it remembers on its own what is chosen.

```tsx
import { Button, ButtonGroup } from '@moni-labs/ui-react';

export function SortBy({ onSort }: { onSort: (order?: string) => void }) {
  return (
    <ButtonGroup
      variant="connected"
      selectionRequired
      defaultValue="date"
      aria-label="Sort by"
      onChange={(event) => onSort(event.detail.values[0])}
    >
      <Button variant="tonal" value="date">
        Date
      </Button>
      <Button variant="tonal" value="price">
        Price
      </Button>
    </ButtonGroup>
  );
}
```

### In Vue

`v-model` holds the value of the chosen button. With `multiple`, use `v-model:values`.

```vue
<script setup lang="ts">
import { Button, ButtonGroup } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const order = ref('date');
</script>

<template>
  <ButtonGroup
    v-model="order"
    variant="connected"
    selection-required
    aria-label="Sort by"
  >
    <Button variant="tonal" value="date">Date</Button>
    <Button variant="tonal" value="price">Price</Button>
  </ButtonGroup>
</template>
```

### Overflow menu

With `overflow`, buttons beyond the available width fold into an automatic dropdown menu.

```html
<mn-button-group overflow overflow-label="More formatting" selectable multiple aria-label="Text formatting">
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Bold</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Italic</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Underline</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Code</button>
</mn-button-group>
```

## Custom elements

### `<mn-button-group>`

Buttons that go together. When they can be chosen it fires `change` with a `ButtonGroupDetail`, and a form receives the `value` of the pressed ones.

- `value` (`string`): `value` of the chosen one, or its text.
- `values` (property, `string[]`): All of them, with `multiple`.
- `multiple` (`boolean`): Several can be chosen at once.
- `selection-required` (`boolean`): One always stays chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `variant` (`"standard" | "connected"`): Separate buttons, or joined in one piece.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`): Height of the buttons.
- `shape` (`"square" | "round"`): Corners of the buttons.
- `orientation` (`"horizontal" | "vertical"`): In a row or in a column.
- `resizing` (`"standard" | "flexible"`): Each button as wide as its text, or all sharing the width.
- `selectable` (`boolean`): A button stays pressed until another one is. With a `name` or a value it is so already.
- `overflow` (`boolean`): Collapses buttons that do not fit into an automatic overflow menu.
- `overflow-label` (`string`): Accessible label for the overflow trigger button.
- `change` (event, `CustomEvent<ButtonGroupDetail>`): A button has been pressed or released.

## React and Vue

### `<ButtonGroup>`

Buttons that go together. With `selectable`, a `name` or a value, one of them stays pressed.

- `value`, `defaultValue` (`string`): `value` of the chosen one, or its text.
- `values`, `defaultValues` (`readonly string[]`): All of them, with `multiple`.
- `multiple` (`boolean`): Several can be chosen at once.
- `selectionRequired` (`boolean`): One always stays chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `variant` (`"standard" | "connected"`): Separate buttons, or joined in one piece.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`): Height of the buttons.
- `shape` (`"square" | "round"`): Corners of the buttons.
- `orientation` (`"horizontal" | "vertical"`): In a row or in a column.
- `resizing` (`"standard" | "flexible"`): Each button as wide as its text, or all sharing the width.
- `selectable` (`boolean`): A button stays pressed until another one is. With a `name` or a value it is so already.
- `overflow` (`boolean`): Collapses buttons that do not fit into an automatic overflow menu.
- `overflowLabel` (`string`): Accessible label for the overflow trigger button.
- `onChange` (event, `CustomEvent<ButtonGroupDetail>`): A button has been pressed or released.

In Vue, also: `v-model`, `v-model:value`, `v-model:values`.

## Classes and attributes

- `.mn-button-group` (`class`): What joins the buttons. An `aria-label` says what they are for.
- `data-mn-variant` (`"standard" | "connected"`, default `"standard"`): Separate buttons, or joined in one piece.
- `data-mn-size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"s"`): The size of all its buttons. One of them can have its own.
- `data-mn-shape` (`"round" | "square"`, default `"round"`): The two ends of a connected one. In separate ones, each button has its own shape.
- `data-mn-orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): In a row or in a column.
- `data-mn-resizing` (`"standard" | "flexible"`, default `"standard"`): Each button is as wide as its text, or they share the whole width equally.
- `data-mn-selectable` (`boolean`): A button stays chosen until another one is pressed. If it is connected, or has a name, it is so already. With `"false"`, it only gathers actions.
- `data-mn-multiple` (`boolean`): Several can be chosen.
- `data-mn-selection-required` (`boolean`): One always stays chosen.
- `data-mn-name` (`text`): The name in the form.
- `data-mn-overflow` (`boolean`): Folds buttons that do not fit into an automatic overflow menu.
- `data-mn-overflow-label` (`text`, default `"More"`): Accessible label for the overflow menu button.
- `aria-pressed` (`"true" | "false"`): On each button. Whether it is chosen. The group changes it, and turns it into `aria-checked` when only one can be.
- `value`, `data-mn-value` (`text`, default `its text`): On each button. What is sent with the form.

## JavaScript

- `enhanceButtonGroup(el, options?)` (`ButtonGroupHandle`): Options: `selectable`, `multiple`, `selectionRequired`, `overflow`, `overflowLabel`, `name`, and `onChange`. It returns how to remove it, with `getValue()` and `setValue(values)`.

## Events

- `change` (`CustomEvent<ButtonGroupDetail>`): A button has been chosen or left. `{ button, pressed, values }`

## Notes

- Without JavaScript, the pressed button also grows and its neighbors shrink.
- A button that opens a menu, or that is a link, does not count as chosen.
- If you import the CSS by component: button.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the chosen button, or to the first one, and then out of the group: it is a single stop. |
| `← / → / ↑ / ↓` | Goes from one button to another without choosing it. In RTL, ← and → are the other way around. |
| `Home / End` | Goes to the first or the last one. |
| `Letters` | Goes to the button that starts that way. |
| `Enter / Space` | Presses it: it is chosen, or does its action. |

- A 3px ring goes around the button, and its neighbors do not cover it.
- Each button responds in an area 48px tall, and small ones leave room not to press the one next to them.
- What is chosen can be told by its color and also by its shape.
- With prefers-reduced-motion, the pressed one does not grow and the corners change without movement.
- From two to five buttons, with texts of a similar length. What does not fit goes in a menu at the end.
- In a connected one, do not mix buttons with text and buttons with only an icon.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Gap | `data-mn-variant="standard"` | 12px | In XS, 18px. In M, L, and XL, 8px |
| Gap, connected | `data-mn-variant="connected"` | 2px | In every size |
| Height | `data-mn-size` | 40px | In XS, 32px. In M, 56px. In L, 96px. In XL, 136px |
| Smallest width of a button | `min-inline-size` | 48px | In connected ones and in those that share the width |
| How much the pressed one grows | `:active` | 15% | Its neighbors give it. In connected ones the width does not change |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Ends and chosen button | `border-radius` | round | Half the height |
| Inner corners | `--mn-shape-sm` | 8px | In XS, 4px. In L, 16px. In XL, 20px |
| Inner corners, when pressed | `--mn-shape-xs` | 4px | In L, 12px. In XL, 16px |
| Density | `--mn-density` | 0 | Each step, down to −3, takes 4px off the height. In XS, 2px |
| Motion | `--mn-motion-spatial-fast` | 326 ms | The width, the corners, and the color |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Chosen | `aria-pressed="true"` | round | With the color that chosen buttons have in their style |
| Focused | `:focus-visible` | 3px | A ring, above the buttons next to it |
| High contrast | `forced-colors` | border | The chosen one is filled |
