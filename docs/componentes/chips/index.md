# Chips

Compact labels to filter a list or keep what you have added.

A chip is a small label you tap: it filters a list or keeps something you have added.

- There are two types: filter chips, to choose, and input chips, for what you add.
- Picking a filter rounds its corners and shows a check.
- They can carry an icon, a photo, or a cross to remove them.
- They come in groups: they can go on to another line or slide sideways.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/controls.min.css`.

## Use

A chip set is a single stop of the Tab key. It takes care of choosing, of removing, and of sending what is chosen in a form.

**Web Component**

```html
<mn-chip-set name="route" multiple aria-label="The route has">
  <button type="button" class="mn-chip" value="water">Water</button>
  <button type="button" class="mn-chip" value="shade" aria-pressed="true">Shade</button>
</mn-chip-set>
```

**HTML**

```html
<div class="mn-chip-set" data-mn-name="route" data-mn-multiple aria-label="The route has">
  <button type="button" class="mn-chip" value="water">Water</button>
  <button type="button" class="mn-chip" value="shade" aria-pressed="true">Shade</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceChipSet } from '@moni-labs/ui';

const filters = enhanceChipSet(chips, {
  multiple: true,
  onChange: ({ values }) => showRoutes(values),
});

filters.getValue(); // ['shade']
filters.setValue(['water', 'shade']);
```

## Examples

### Types

A hike with both: choose what the route is like and decide who comes.

```html
<!-- Filter -->
<div class="mn-chip-set" data-mn-multiple aria-label="Which route">
  <button type="button" class="mn-chip" aria-pressed="true">Easy</button>
  <button type="button" class="mn-chip" aria-pressed="false">Water</button>
</div>

<!-- Input -->
<div class="mn-chip-set" aria-label="Guests">
  <div class="mn-chip">
    <img src="elena.webp" alt="" />
    <span>Elena Gil</span>
    <button type="button" class="mn-chip-remove" aria-label="Remove Elena Gil"><svg>...</svg></button>
  </div>
</div>
```

### Selection

Difficulty takes a single answer; everything else adds up.

```html
<!-- One at a time -->
<div class="mn-chip-set" aria-label="Difficulty">
  <button type="button" class="mn-chip" aria-checked="true">Easy</button>
  <button type="button" class="mn-chip" aria-checked="false">Medium</button>
</div>

<!-- Several at once -->
<div class="mn-chip-set" data-mn-multiple aria-label="The route has">
  <button type="button" class="mn-chip" aria-pressed="false">Water</button>
  <button type="button" class="mn-chip" aria-pressed="true">Dogs OK</button>
</div>
```

### Content

An icon or a photo helps recognize the chip before reading it.

```html
<button type="button" class="mn-chip" aria-pressed="false">
  <svg>...</svg> <span>Nearby</span>
</button>

<button type="button" class="mn-chip" popovertarget="order">
  <span>Shortest</span> <svg>...</svg>
</button>

<div class="mn-chip">
  <span>Water</span>
  <button type="button" class="mn-chip-remove" aria-label="Remove “Water”"><svg>...</svg></button>
</div>
```

### Color

Picking one changes its color and its shape together.

```html
<button type="button" class="mn-chip" aria-pressed="false">Water</button>
<button type="button" class="mn-chip" data-mn-elevated aria-pressed="false">Water</button>
<button type="button" class="mn-chip" data-mn-variant="filled" aria-pressed="false">Water</button>
<button type="button" class="mn-chip" data-mn-variant="tonal" aria-pressed="false">Water</button>
```

### States

A picked filter is recognized by its shape, not only by its color.

```html
<button type="button" class="mn-chip" aria-pressed="true">Dogs OK</button>
<button type="button" class="mn-chip" aria-pressed="false" disabled>Dogs OK</button>

<!-- While it is dragged -->
<button type="button" class="mn-chip" aria-pressed="true" data-mn-dragging>Dogs OK</button>
```

### Scrolling

In a single row, the ones that do not fit peek over the edge and slide. Leave a way to see them all, too.

```html
<div class="mn-chip-set" data-mn-multiple aria-label="Filters"
  style="flex-wrap: nowrap; overflow-x: auto; padding-block: 6px">
  <button type="button" class="mn-chip" aria-pressed="false">Water</button>
  <button type="button" class="mn-chip" aria-pressed="false">Shade</button>
  <button type="button" class="mn-chip" aria-pressed="false">Dogs OK</button>
</div>
```

### Actions

To reply or do something with a tap, use an extra-small button instead of a chip.

```html
<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">I’m in</button>

<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">
  <svg>...</svg> Add to calendar
</button>
```

### Just one option

Without `multiple`, choosing a chip leaves the one before. With `selection-required` one always stays.

```html
<mn-chip-set name="level" selection-required aria-label="Difficulty">
  <button type="button" class="mn-chip" value="easy" aria-checked="true">Easy</button>
  <button type="button" class="mn-chip" value="medium">Medium</button>
  <button type="button" class="mn-chip" value="hard">Hard</button>
</mn-chip-set>
```

### Chips that can be removed

With their cross, or with Delete or Backspace. The ones that stay are sent in the form.

```html
<mn-chip-set name="guests" aria-label="Guests">
  <div class="mn-chip" data-mn-value="elena">
    <img src="elena.webp" alt="" />
    <span>Elena Gil</span>
    <button type="button" class="mn-chip-remove" aria-label="Remove Elena Gil"><svg>...</svg></button>
  </div>
</mn-chip-set>
```

### One that cannot be removed

`remove` arrives before it goes, and can be stopped.

```ts
guests.addEventListener('remove', (event) => {
  if (event.detail.value === host) event.preventDefault();
});
```

## Custom elements

### `<mn-chip-set>`

Chips that go together, to choose from them or to take them away. It fires `change` with a `ChipSetDetail`, and a form receives the `value` of the chosen ones and of the ones that can be removed.

- `value` (`string`): `value` of the chosen one, or its text.
- `values` (property, `string[]`): All of them, with `multiple`.
- `multiple` (`boolean`): Several can be chosen at once.
- `selection-required` (`boolean`): One always stays chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `selectable` (`boolean`): Its chips can be chosen. With a `name` or a value, or when any of them has `aria-pressed`, it is so already.
- `change` (event, `CustomEvent<ChipSetDetail>`): A chip has been chosen or left, or it has gone.
- `remove` (event, `CustomEvent<ChipRemoveDetail>`): The cross of a chip has been pressed.

## React and Vue

### `<ChipSet>`

Chips that go together: filters to choose from, or things that were added and can be taken away.

- `value`, `defaultValue` (`string`): `value` of the chosen one, or its text.
- `values`, `defaultValues` (`readonly string[]`): All of them, with `multiple`.
- `multiple` (`boolean`): Several can be chosen at once.
- `selectionRequired` (`boolean`): One always stays chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `selectable` (`boolean`): Its chips can be chosen. With a `name` or a value, or when any of them has `aria-pressed`, it is so already.
- `onChange` (event, `CustomEvent<ChipSetDetail>`): A chip has been chosen or left, or it has gone.
- `onRemove` (event, `CustomEvent<ChipRemoveDetail>`): The cross of a chip has been pressed.

In Vue, also: `v-model`, `v-model:value`, `v-model:values`.

### `<Chip>`

A small option: a filter, a suggestion or something that was added.

- `leading` (`content`): An icon or a photo before the text.
- `value` (`string`): What it stands for in a `ChipSet`. By default, its text.
- `selected` (`boolean`): With it, the chip can be chosen, and says whether it is.
- `variant` (`"filled" | "tonal"`): With color instead of a border.
- `elevated` (`boolean`): With a shadow.
- `removable` (`boolean`): Adds a cross that takes it away. A `ChipSet` hears it as `onRemove`.
- `onRemove` (event, `(event: Event) => void`): The cross has been pressed. It also adds it.
- `removeLabel` (`string`): What the cross does, for screen readers.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-chip` (`class`): A chip: a `<button>` or, if it has a cross in it, a `<div>`.
- `data-mn-variant` (`"filled" | "tonal"`): On `.mn-chip`. With a background and no border.
- `data-mn-elevated` (`boolean`): On `.mn-chip`. With a shadow, to put it over a photo.
- `data-mn-dragging` (`boolean`): On `.mn-chip`. What it looks like while it is dragged.
- `aria-pressed`, `aria-checked` (`"true" | "false"`): On `.mn-chip`. Whether it is chosen. The set changes it, and uses `aria-checked` when only one can be.
- `value`, `data-mn-value` (`text`, default `its text`): On `.mn-chip`. What is sent in the form.
- `.mn-chip-remove` (`class`): The cross: a `<button>` in the chip, with an `aria-label` that says what it removes.
- `.mn-chip-set` (`class`): The chips that go together.
- `data-mn-selectable` (`boolean`): On `.mn-chip-set`. Its chips can be chosen. If it has a name, or any of them says with `aria-pressed` whether it is, it is so already.
- `data-mn-multiple` (`boolean`): On `.mn-chip-set`. Several can be chosen.
- `data-mn-selection-required` (`boolean`): On `.mn-chip-set`. One always stays chosen.
- `data-mn-name` (`text`): On `.mn-chip-set`. The name in the form.
- `disabled`, `aria-disabled` (`boolean / "true"`): Turns a chip off. With `aria-disabled` on the set, all of them.

## JavaScript

- `enhanceChipSet(el, options?)` (`ChipSetHandle`): Options: `selectable`, `multiple`, `selectionRequired`, `name`, `onChange`, and `onRemove`. If `onRemove` returns `false`, the chip stays. Returns how to remove it, with `getValue()` and `setValue(values)`.

## Events

- `change` (`CustomEvent<ChipSetDetail>`): A chip has been chosen, left, or removed. `{ chip, selected, values }`
- `remove` (`CustomEvent<ChipRemoveDetail>`): The cross of one has been pressed. With `preventDefault()`, it stays. `{ chip, value }`

## Notes

- The set finds out on its own about the chips that the page adds or removes.
- A chip that opens a menu, or that is a link, does not count as chosen.
- If you import the CSS by component: controls.min.css.
- In a row that slides, leave 6 pixels above and below: without them the outline of the focus gets cut.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes into the set and out of it: it is a single stop. |
| `← / → / ↑ / ↓` | Goes from one chip to another. In RTL, ← and → go the other way. |
| `Home / End` | Goes to the first or to the last one. |
| `Letters` | Goes to the chip that starts with them. |
| `Enter / Space` | Chooses the chip or leaves it. On a cross, removes it. |
| `Delete / Backspace` | Removes the chip that has the focus, if it has a cross. |

- The chip with the focus has a 3-pixel outline, slightly apart.
- When one is removed, the focus goes to the one that takes its place; if none is left, to the set.
- The chip and its cross can be tapped in 48 pixels, even if they look smaller.
- What is chosen shows in the shape and in the check too, not only in the color.
- With forced colors, what is chosen uses Highlight.
- With prefers-reduced-motion, the shape and the check change right away.
- If they do not all fit in a row, offer a way to see them at once: sliding sideways is hard with the keyboard and with a zoomed screen.
- One or two words for each chip. More than 20 letters are too many.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `.mn-chip` | 32px | 2px less at each level of density, down to 28px |
| Room to press | `--mn-touch-target` | 48px | At least, even when the chip is smaller |
| At the sides | `padding-inline` | 16px | Next to an icon, 8px. Next to a picture, 4px |
| Between its parts | `gap` | 4px | - |
| Icon | `.mn-chip > svg` | 18px | A picture, 24px |
| With a button to remove it | `.mn-chip-remove` | 88px | Wide, at least |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| At rest | `--mn-color-outline-variant / --mn-color-on-surface-variant` | border / text | - |
| Chosen, and Tonal | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / text | - |
| Filled | `--mn-color-surface-container-highest` | background | - |
| With a shadow | `--mn-color-surface-container-low / --mn-elevation-1` | background / shadow | With `data-mn-elevated` |
| Corners | `--mn-shape-md` | 12px | Chosen, or with a picture, round |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | When pressed, the corners close to 8px |
| With the focus | `:focus-visible` | 3px | 2px away from the chip |
| Chosen | `aria-pressed` | color | With a check before the text |
| While it is dragged | `data-mn-dragging` | 16% | With the highest shadow |
| Disabled | `:disabled` | 12% / 38% | The border or the background, and the text |
| High contrast | `forced-colors` | color | The chosen one takes the selection color of the system |
