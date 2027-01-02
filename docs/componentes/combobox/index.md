# Combobox

A field with its list: type a few letters and choose among what matches.

A combobox joins a field and a list. It helps choose among many options without going through them all.

- The list gets shorter while typing, with or without accents.
- People can choose one option or several.
- The cursor stays in the field: the arrow keys go through the list.
- On phones, the list can come up from the bottom.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/select.min.css`.

## Use

A text field with its list. The options go inside, and the form receives the value of the chosen one.

**Web Component**

```html
<mn-combobox name="city" label="City" value="mad" clearable>
  <div role="option" data-mn-value="mad">Madrid</div>
  <div role="option" data-mn-value="lpz">La Paz</div>
</mn-combobox>
```

**HTML**

```html
<div class="mn-combobox" data-mn-name="city" data-mn-value="mad">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="city" class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="city">City</label>
      <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Clear">
        <svg>...</svg>
      </button>
    </div>
  </div>
  <div class="mn-listbox">
    <div class="mn-option" data-mn-value="mad">Madrid</div>
    <div class="mn-option" data-mn-value="lpz">La Paz</div>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceCombobox } from '@moni-labs/ui';

const city = enhanceCombobox(element, {
  requireSelection: true,
  onChange: ({ value, label }) => showTrips(value),
});

city.setValue('lpz');
city.getValue(); // 'lpz'
```

## Examples

### Types

It has the same styles as a text field; the list is the same in both.

```html
<mn-combobox name="area" label="Area" value="terrace" variant="filled" clearable>
  <div role="option" data-mn-value="terrace">Terrace</div>
  <div role="option" data-mn-value="hall">Main room</div>
  <div role="option" data-mn-value="bar">Bar</div>
</mn-combobox>

<mn-combobox name="area" label="Area" value="terrace" clearable>...</mn-combobox>
```

### Search

Clear the city and type “ma”: the ones that have it stay, with the letters marked.

```html
<!-- With filter-mode="starts-with", only at the start -->
<mn-combobox name="city" label="City" value="mad" require-selection clearable>
  <div role="option" data-mn-value="mad">Madrid</div>
  <div role="option" data-mn-value="agp">Málaga</div>
  <div role="option" data-mn-value="svq">Sevilla</div>
  <div data-mn-empty>No tables there yet</div>
</mn-combobox>
```

### Several options

Mark as many as needed: the list stays open and each one shows below.

```html
<!-- On phones, mobile-sheet brings the list up from the bottom -->
<mn-combobox name="allergies" label="Allergies" multiple mobile-sheet>
  <div role="option" data-mn-value="nuts">Tree nuts</div>
  <div role="option" data-mn-value="gluten">Gluten</div>
  <div role="option" data-mn-value="shellfish">Shellfish</div>
</mn-combobox>
```

### States

Choose an area in the second one and the warning goes away.

```html
<form data-mn-validate>
  <mn-combobox name="area" label="Area" value="hall" helper="The terrace has no roof">
    ...
  </mn-combobox>

  <!-- If it’s missing, the field says so when the form is sent -->
  <mn-combobox name="area" label="Area" required>...</mn-combobox>

  <mn-combobox name="area" label="Area" value="terrace" disabled>...</mn-combobox>
</form>
```

### Several at once

Each one is sent with the same name, as in a `<select multiple>`.

```html
<form action="/trips">
  <mn-combobox name="city" label="Cities" multiple>
    <div role="option" data-mn-value="mad">Madrid</div>
    <div role="option" data-mn-value="lpz">La Paz</div>
  </mn-combobox>
</form>

<!-- /trips?city=mad&city=lpz -->
```

### Only what is in the list

With `require-selection`, any other text is undone on leaving. With `required`, it isn’t sent empty.

```html
<form data-mn-validate>
  <mn-combobox name="city" label="City" require-selection required>...</mn-combobox>
</form>
```

### Options that come from the server

With `filter-mode="none"`, the list shows whatever you put in it. While it arrives, `loading` says so.

```js
const city = document.querySelector('mn-combobox');

city.addEventListener('input', async (event) => {
  const text = event.target.value;
  city.loading = true;
  const found = await search(text);
  if (event.target.value !== text) return; // something else has been typed
  city.options = found; // [{ value: 'mad', label: 'Madrid' }]
  city.loading = false;
});
```

### In React

```tsx
import { Combobox } from '@moni-labs/ui-react';
import { useState } from 'react';

const cities = [
  { value: 'mad', label: 'Madrid' },
  { value: 'lpz', label: 'La Paz' },
];

export function Destination() {
  const [city, setCity] = useState('mad');

  return (
    <Combobox
      name="city"
      label="City"
      options={cities}
      value={city}
      onChange={(event) => setCity(event.detail.value)}
      clearable
    />
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Combobox } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const city = ref('mad');
const cities = [
  { value: 'mad', label: 'Madrid' },
  { value: 'lpz', label: 'La Paz' },
];
</script>

<template>
  <Combobox v-model="city" name="city" label="City" :options="cities" clearable />
</template>
```

## Custom elements

### `<mn-combobox>`

A text field with a list to choose from. It fires `change` with a `ComboboxDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `label` (`string`): Name of the field, which moves up once there is something in it.
- `helper` (`string`): Help under the field.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With an outline, or filled.
- `value` (`string`): Value of the chosen option.
- `values` (property, `string[]`): Every chosen value, with `multiple`.
- `options` (property, `readonly Choice[]`): What it offers. By default, what is written inside it.
- `clearable` (`boolean`): With a button that empties the field.
- `filter-mode` (`"contains" | "starts-with" | "none"`, default `"contains"`): What the list shows while typing. `none` leaves the filter to the page.
- `require-selection` (`boolean`): Only the options count: any other text is undone on leaving.
- `auto-activate` (`boolean`): The first option that fits is ready for Enter while typing.
- `multiple` (`boolean`): Several options can be chosen.
- `mobile-sheet` (`boolean`): Opens as a bottom sheet on phones.
- `loading` (`boolean`): The options are on their way.
- `change` (event, `CustomEvent<ComboboxDetail>`): The chosen options have changed.
- `openchange` (event, `CustomEvent<OpenDetail>`): The list has opened or closed.

## React and Vue

### `<Combobox>`

A text field with a list to choose from.

- `options` (`readonly Choice[]`): What can be chosen. `ComboboxOption` can also go inside.
- `clearable` (`boolean`): With a button that empties the field.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `helper` (`content`): Help under the field.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `onChange` (event, `CustomEvent<ComboboxDetail>`): The chosen options have changed.
- `value`, `defaultValue` (`string`): Value of the chosen option.
- `values`, `defaultValues` (`readonly string[]`): Every chosen value, with `multiple`.
- `multiple` (`boolean`): Several options can be chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): The list has opened or closed.
- `filterMode` (`"contains" | "starts-with" | "none"`, default `"contains"`): What the list shows while typing. `none` leaves the filter to the page.
- `requireSelection` (`boolean`): Only the options count: any other text is undone on leaving.
- `autoActivate` (`boolean`): The first option that fits is ready for Enter while typing.
- `mobileSheet` (`boolean`): Opens as a bottom sheet on phones.
- `loading` (`boolean`): The options are on their way.

In Vue, also: `v-model`, `v-model:value`, `v-model:values`.

### `<ComboboxOption>`

One of the options of a `Combobox`.

- `value` (`string`): What the form sends. By default, its text.
- `disabled` (`boolean`): It shows, but cannot be chosen.

## Classes and attributes

- `.mn-combobox` (`class`): The field and its list, together.
- `data-mn-name` (`text`): On `.mn-combobox`. Its name in the form.
- `data-mn-value` (`text`): On `.mn-combobox`, the chosen value. On `.mn-option`, what is sent when it’s chosen; without it, its text.
- `data-mn-filter-mode` (`"contains" | "starts-with" | "none"`, default `"contains"`): On `.mn-combobox`. What the list shows while typing. With `none`, your page decides.
- `data-mn-require-selection` (`boolean`): On `.mn-combobox`. Only the options count: any other text is undone on leaving.
- `data-mn-multiple` (`boolean`): On `.mn-combobox`. Several can be chosen.
- `data-mn-auto-activate` (`boolean`): On `.mn-combobox`. While typing, the first one that matches is marked, ready for Enter.
- `data-mn-mobile-sheet` (`boolean`): On `.mn-combobox`. In windows narrower than 600px, the list comes up from the bottom.
- `data-mn-clear` (`attribute`): On a button of the field: empties it. It’s hidden while there’s nothing to clear.
- `.mn-listbox` (`class`): The list. With `aria-busy="true"`, its options are on their way.
- `.mn-option` (`class`): An option. With `aria-selected="true"` it starts chosen; with `aria-disabled="true"` it shows, but can’t be chosen.
- `data-mn-empty` (`attribute`): On an element of the list: what it says when nothing matches. If it’s missing, it’s created.

## JavaScript

- `enhanceCombobox(el, options?)` (`ComboboxHandle`): Options: `filterMode`, `requireSelection`, `autoActivate`, `multiple`, `mobileSheet`, `value`, `name`, `onChange`, and `onOpenChange`. Returns how to remove it, with `getValue()`, `getValues()`, and `setValue(value)`.

## Events

- `change` (`CustomEvent<ComboboxDetail>`): Something has been chosen, removed, or cleared: `{ value, label, values, labels }`. What has just changed and all that is chosen.
- `openchange` (`CustomEvent<OpenDetail>`): The list has opened or closed: `{ open }`. It doesn’t bubble.

## Notes

- Without `require-selection`, a text that isn’t in the list is a value too.
- Changing the value from code doesn’t fire `change`.
- Options can be added, changed, or removed at any time. What is being typed stays as it is.
- If you import the CSS by component: `select.min.css` and `field.min.css`.
- Firefox marks the matching letters since version 140. Earlier ones filter just the same, without marking them.

## Accessibility

| Key | What it does |
| --- | --- |
| `Letters` | The list keeps what matches. |
| `↑ / ↓` | Open the list and go from one option to another. They start at the chosen one. |
| `Enter` | Chooses the marked option. If there is none, closes the list and leaves the text. |
| `Escape` | Closes the list. So does Alt + ↑. |
| `Tab` | Closes the list and goes on through the page. |

- The focus stays in the field, also with the list open.
- It’s still there after choosing or clearing.
- Options are 48 pixels tall, and never under 44.
- The chosen one also stands out by its shape, not only by its color.
- With forced colors, the list has an edge and the marked option, an outline.
- With prefers-reduced-motion, the list comes and goes without moving, with a short fade.
- The field needs a name: `label` on the tag, or `.mn-field-label` inside the field.
- With several options, show each one outside the field: that way one goes without opening the list.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height of the field | `--mn-density` | 56px | 52px with density -1 and 48px with density -2 |
| From the field to the list | `.mn-listbox` | 4px | - |
| Width of the list | `.mn-listbox` | the field’s | At least 180px |
| Maximum height of the list | `.mn-listbox` | 280px | It scrolls from there on |
| The list on phones, from the bottom | `data-mn-mobile-sheet` | 70% | Of the height of the window, at most |
| Height of an option | `.mn-option` | 48px | With less density, at least 44px |
| Between two options | `.mn-listbox` | 2px | And 4px to the edge of the list |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| List | `--mn-color-surface-container` | color | - |
| Chosen option | `--mn-color-tertiary-container / --mn-color-on-tertiary-container` | background / text | - |
| Matching letters | `--mn-color-primary-container / --mn-color-on-primary-container` | background / text | - |
| Notice that there is nothing | `--mn-color-on-surface-variant` | color | - |
| Corners of the field | `--mn-field-radius` | 16px | - |
| Corners of the list | `--mn-shape-lg` | 16px | The top ones, 28px if it comes up from the bottom |
| Corners of an option | `--mn-shape-xs` | 4px | The first, the last, and the chosen one: 12px |
| Shadow of the list | `--mn-elevation-3` | shadow | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Under the pointer or with the arrows | `--mn-state-hover` | 8% | Of the text color, over the option |
| While pressed | `--mn-state-press` | 10% | - |
| With an error | `--mn-color-error` | color | The edge, the name, and the message |
| Disabled option | `aria-disabled="true"` | 38% | Opacity |
| On opening | `--mn-motion-spatial-fast` | 326ms | The list grows from the field |
