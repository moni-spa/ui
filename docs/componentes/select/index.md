# Select

A field that opens a list to choose a single option.

A select keeps several options in the room of one. It opens, you choose, and it closes.

- It looks like a text field, with its two styles and its heights.
- With the keyboard, typing the first letter of an option is enough.
- The form receives the chosen value, as with the list of the browser.
- If the list does not fit below, it opens upwards.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/select.min.css`.

## Use

A field with its list. The options go inside, and the form receives the value of the chosen one.

**Web Component**

```html
<mn-select name="delivery" label="Delivery" value="std">
  <div role="option" data-mn-value="std">Standard · 3 days</div>
  <div role="option" data-mn-value="fast">Fast · tomorrow</div>
</mn-select>
```

**HTML**

```html
<div class="mn-select" data-mn-name="delivery" data-mn-value="std">
  <div class="mn-field">
    <div class="mn-field-box">
      <button type="button" class="mn-field-input mn-select-trigger">
        <span class="mn-select-value"></span>
      </button>
      <span class="mn-field-label">Delivery</span>
    </div>
  </div>
  <div class="mn-listbox">
    <div class="mn-option" data-mn-value="std">Standard · 3 days</div>
    <div class="mn-option" data-mn-value="fast">Fast · tomorrow</div>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceSelect } from '@moni-labs/ui';

const delivery = enhanceSelect(element, {
  onChange: ({ value, label }) => showTotal(value),
});

delivery.setValue('fast');
delivery.getValue(); // 'fast'
```

## Examples

### Types

Use the same style as the other fields of the form.

```html
<mn-select name="delivery" label="Delivery" value="std" variant="filled">
  <div role="option" data-mn-value="std">Standard · 3 days</div>
  <div role="option" data-mn-value="fast">Fast · tomorrow</div>
  <div role="option" data-mn-value="shop">Pick up in the shop</div>
</mn-select>

<mn-select name="delivery" label="Delivery" value="std">...</mn-select>

<mn-select name="delivery" label="Delivery">...</mn-select>
```

### In a form

Change the delivery and look at the total.

```js
const delivery = document.querySelector('mn-select');

delivery.addEventListener('change', (event) => {
  showTotal(event.detail.value); // 'fast'
});
```

### States

Choose an option in the second one and the warning goes away.

```html
<form data-mn-validate>
  <mn-select name="delivery" label="Delivery" value="std" helper="Leaves tomorrow morning">
    ...
  </mn-select>

  <!-- If it is missing, the field says so when the form is sent -->
  <mn-select name="delivery" label="Delivery" required>...</mn-select>

  <mn-select name="delivery" label="Delivery" value="shop" disabled>...</mn-select>
</form>
```

### Options from your data

They can change at any time, and what was chosen stays.

```js
const delivery = document.querySelector('mn-select');

delivery.options = [
  { value: 'std', label: 'Standard · 3 days' },
  { value: 'fast', label: 'Fast · tomorrow' },
  { value: 'shop', label: 'Pick up in the shop', disabled: true },
];
```

### The list of the browser

On phones, it is the one of the system. In React and Vue it is `NativeSelect`.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <select id="delivery" name="delivery" class="mn-field-input">
      <option value="std">Standard · 3 days</option>
      <option value="fast">Fast · tomorrow</option>
    </select>
    <label class="mn-field-label" for="delivery">Delivery</label>
  </div>
</div>
```

### In React

```tsx
import { Select, SelectOption } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Delivery() {
  const [delivery, setDelivery] = useState('std');

  return (
    <Select
      name="delivery"
      label="Delivery"
      helper="Leaves tomorrow morning"
      value={delivery}
      onChange={(event) => setDelivery(event.detail.value)}
    >
      <SelectOption value="std">Standard · 3 days</SelectOption>
      <SelectOption value="fast">Fast · tomorrow</SelectOption>
    </Select>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Select } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const delivery = ref('std');
const options = [
  { value: 'std', label: 'Standard · 3 days' },
  { value: 'fast', label: 'Fast · tomorrow' },
];
</script>

<template>
  <Select v-model="delivery" name="delivery" label="Delivery" :options="options" />
</template>
```

## Custom elements

### `<mn-select>`

A field that opens a list to choose one option. It fires `change` with a `SelectDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `label` (`string`): Name of the field, which moves up once there is something in it.
- `helper` (`string`): Help under the field.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With an outline, or filled.
- `value` (`string`): Value of the chosen option.
- `placeholder` (`string`): What it shows while nothing is chosen.
- `options` (property, `readonly Choice[]`): What it offers. By default, what is written inside it.
- `show()` (method): Opens the list.
- `close()` (method): Closes it.
- `change` (event, `CustomEvent<SelectDetail>`): Another option has been chosen.
- `openchange` (event, `CustomEvent<OpenDetail>`): The list has opened or closed.

## React and Vue

### `<Select>`

A field that opens a list to choose one option.

- `options` (`readonly Choice[]`): What can be chosen. `SelectOption` can also go inside.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `helper` (`content`): Help under the field.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `onChange` (event, `CustomEvent<SelectDetail>`): Another option has been chosen.
- `value`, `defaultValue` (`string`): Value of the chosen option.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `placeholder` (`string`): What it shows while nothing is chosen.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): The list has opened or closed.

In Vue, also: `v-model`, `v-model:value`.

### `<SelectOption>`

One of the options of a `Select`.

- `value` (`string`): What the form sends. By default, its text.
- `disabled` (`boolean`): It shows, but cannot be chosen.

### `<NativeSelect>`

A field to choose one of a few options, with the list of the browser.

- `options` (`readonly Choice[]`): What can be chosen. `<option>` can also go inside.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `helper` (`content`): Help under the field.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-select` (`class`): The field and its list, together.
- `data-mn-name` (`text`): On `.mn-select`. Its name in the form.
- `data-mn-value` (`text`): On `.mn-select`, the chosen value. On `.mn-option`, what is sent when it is chosen; without it, its text.
- `data-mn-placeholder` (`text`): On `.mn-select`. What it says while nothing is chosen.
- `.mn-select-trigger` (`class`): The button of the field, next to `.mn-field-input`. It takes the name of the field, and `disabled` turns it off.
- `.mn-select-value` (`class`): Inside the button: the chosen text goes there.
- `.mn-listbox` (`class`): The list. It takes no room until the field opens it.
- `.mn-option` (`class`): An option. With `aria-selected="true"` it starts chosen; with `aria-disabled="true"` it shows, but cannot be chosen.

## JavaScript

- `enhanceSelect(el, options?)` (`SelectHandle`): Options: `name`, `value`, `placeholder`, `onChange`, and `onOpenChange`. It returns how to remove it, with `getValue()`, `setValue(value)`, `open()`, and `close()`.

## Events

- `change` (`CustomEvent<SelectDetail>`): Another option has been chosen: `{ value, label }`.
- `openchange` (`CustomEvent<OpenDetail>`): The list has opened or closed: `{ open }`. It does not bubble.

## Notes

- Changing the value from code does not fire `change`.
- Options can be added, changed, or removed at any time.
- The tag `<mn-select>` checks that it is not empty when it is required, and so does `Select` in React and Vue.
- If you import the CSS by component: `select.min.css` and `field.min.css`.
- Only one option can be chosen. For several, use a combobox with `multiple`.

## Accessibility

| Key | What it does |
| --- | --- |
| `↑ / ↓` | Opens the list. Inside, goes from one option to another and skips the disabled ones. |
| `Home / End` | Goes to the first or the last one, and opens the list if it is closed. |
| `Page Up / Page Down` | With the list open, moves ten at a time. |
| `Letters` | Goes to the option that starts like that. With the list closed, chooses it. |
| `Enter / Space` | Opens the list. Inside, chooses the option. |
| `Tab` | With the list open, chooses the option and goes on through the page. |
| `Escape` | Closes the list and leaves what was there. |

- Focus does not leave the field, not even with the list open.
- After choosing or closing, it is still there.
- Options are 48 pixels tall, and never less than 44.
- The chosen one also stands out by its shape, not only by color.
- With forced colors, the list has a border.
- With prefers-reduced-motion, the list comes and goes without moving, with a short fade.
- The field needs a name: `label` on the tag, or `.mn-field-label` inside the field.
- Start with the most likely option, or leave the field empty if there is none.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Field height | `--mn-density` | 56px | 52px with density -1 and 48px with density -2 |
| Arrow | `.mn-select-arrow` | 24px | 16px from the edge |
| From the field to the list | `.mn-listbox` | 4px | - |
| List width | `.mn-listbox` | the one of the field | 180px at least |
| Maximum list height | `.mn-listbox` | 280px | It scrolls from there on |
| Option height | `.mn-option` | 48px | With less density, 44px at least |
| Between options | `.mn-listbox` | 2px | And 4px to the edge of the list |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| List | `--mn-color-surface-container` | color | - |
| Chosen option | `--mn-color-tertiary-container` | color | - |
| Text of the chosen option | `--mn-color-on-tertiary-container` | color | - |
| Field corners | `--mn-field-radius` | 16px | - |
| List corners | `--mn-shape-lg` | 16px | - |
| Option corners | `--mn-shape-xs` | 4px | The first, the last, and the chosen one: 12px |
| List shadow | `--mn-elevation-3` | shadow | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Pointer over it, or with the arrow keys | `--mn-state-hover` | 8% | Of the text color, over the option |
| While pressed | `--mn-state-press` | 10% | - |
| With an error | `--mn-color-error` | color | The border, the name, and the message |
| Disabled option | `aria-disabled="true"` | 38% | Opacity |
| While opening | `--mn-motion-spatial-fast` | 326ms | The list grows from the field and the arrow turns |
