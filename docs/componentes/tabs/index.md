# Tabs

Views at the same level that change with a tap, without leaving the screen.

Tabs split the content of a screen into views at the same level and let people move between them with a tap.

- Primary for the sections of a screen, secondary to divide one of them.
- Segmented to switch views in little space.
- With text, an icon, or both, plus a badge when there is something new.
- If they do not all fit, the row scrolls sideways.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/navigation.min.css`.

## Use

The classes alone already look right. `<mn-tabs>` or `enhanceAll()` add the keyboard and show the panel of each one.

**Web Component**

```html
<mn-tabs aria-label="Trip">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="flights">Flights</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="places">Places</button>
</mn-tabs>

<div id="flights" role="tabpanel">...</div>
<div id="places" role="tabpanel" hidden>...</div>
```

**HTML**

```html
<div class="mn-tabs" aria-label="Trip">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="flights">Flights</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="places">Places</button>
</div>

<div id="flights" role="tabpanel">...</div>
<div id="places" role="tabpanel" hidden>...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceTabs } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-tabs')!;

const tabs = enhanceTabs(row, {
  onChange: ({ index, panel }) => console.log(index, panel?.id),
});
tabs.select(1);
tabs.getIndex(); // 1
```

## Examples

### Types

Tap the tabs of each type, or move between them with the arrow keys.

```html
<!-- Primary -->
<div class="mn-tabs" aria-label="Trip">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="food">Food</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="flights">Flights</button>
</div>
<div id="food" role="tabpanel">...</div>
<div id="flights" role="tabpanel" hidden>...</div>

<!-- Secondary -->
<div class="mn-tabs" data-mn-variant="secondary" aria-label="Days">...</div>

<!-- Segmented -->
<div class="mn-tabs" data-mn-variant="segmented" aria-label="Photos">...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

### Two levels

Primary tabs pick the section; inside Places, secondary tabs filter the list.

```html
<div class="mn-tabs" aria-label="Sections">
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="flights">
    <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
    <span>Flights</span>
  </button>
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="places">...</button>
</div>

<div id="places" role="tabpanel">
  <div class="mn-tabs" data-mn-variant="secondary" aria-label="Places">
    <button type="button" class="mn-tab" aria-selected="true" aria-controls="all">All</button>
    <button type="button" class="mn-tab" aria-selected="false" aria-controls="next">To see</button>
  </div>
  <div id="all" role="tabpanel">...</div>
  <div id="next" role="tabpanel" hidden>...</div>
</div>
```

### Content

Text only, text with an icon, or just the icon when it speaks for itself.

```html
<!-- Text and icon -->
<button type="button" class="mn-tab" aria-selected="true">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
  <span>Flights</span>
</button>

<!-- Only an icon: it needs a name -->
<button type="button" class="mn-tab" aria-selected="false" aria-label="Flights">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
</button>
```

### Badges

Open a tab with a badge: once you are in, it goes away.

```html
<button type="button" class="mn-tab" aria-selected="false" aria-label="Places, 4 new">
  <span>Places</span>
  <!-- For a dot: data-mn-dot and no text -->
  <span class="mn-badge" aria-hidden="true">4</span>
</button>
```

### Scrolling

Drag the row or use the arrow keys: the tab you pick always stays in view.

```html
<div class="mn-tabs" data-mn-scrollable aria-label="Districts">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="alfama">Alfama</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="baixa">Baixa</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="chiado">Chiado</button>
  ...
</div>
```

### Keep the tab in the address

That way the page can be shared with the tab already open.

```ts
import { enhanceTabs } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-tabs')!;

const tabs = enhanceTabs(row, {
  onChange: ({ panel }) => history.replaceState(null, '', '#' + panel!.id),
});

const names = Array.from(row.children, (tab) => '#' + tab.getAttribute('aria-controls'));
if (names.includes(location.hash)) tabs.select(names.indexOf(location.hash));
```

### With an icon and a number

The icon goes loose inside the tab. What the number means goes in `aria-label`.

```html
<button type="button" class="mn-tab" aria-selected="true" aria-controls="places"
        aria-label="Places, 4 new">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
  <span>Places</span>
  <span class="mn-badge" aria-hidden="true">4</span>
</button>
```

### With arrows at the sides

For people with a mouse, put the row that does not fit in an `.mn-slide-group`.

```html
<div class="mn-slide-group">
  <div class="mn-slide-group-track">
    <div class="mn-tabs" data-mn-scrollable aria-label="Districts">
      <button type="button" class="mn-tab" aria-selected="true" aria-controls="alfama">Alfama</button>
      <button type="button" class="mn-tab" aria-selected="false" aria-controls="baixa">Baixa</button>
      ...
    </div>
  </div>
</div>
```

### In React

```tsx
import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-react';

export function Trip() {
  return (
    <Tabs defaultValue="flights">
      <TabList label="Trip">
        <Tab value="flights">Flights</Tab>
        <Tab value="places">Places</Tab>
      </TabList>
      <TabPanel value="flights">...</TabPanel>
      <TabPanel value="places">...</TabPanel>
    </Tabs>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const part = ref('flights');
</script>

<template>
  <Tabs v-model="part">
    <TabList label="Trip">
      <Tab value="flights">Flights</Tab>
      <Tab value="places">Places</Tab>
    </TabList>
    <TabPanel value="flights">...</TabPanel>
    <TabPanel value="places">...</TabPanel>
  </Tabs>
</template>
```

## Custom elements

### `<mn-tabs>`

A row of tabs, each with its panel. It fires `change` with a `TabsDetail`.

- `index` (`number`, default `0`): Position of the active tab.
- `variant` (`"primary" | "secondary" | "segmented"`): Look of the row.
- `scrollable` (`boolean`): Slides sideways when the tabs do not fit.
- `activation` (`"automatic" | "manual"`, default `"automatic"`): The arrows open the tabs on the way, or they only open with Enter or Space.
- `change` (event, `CustomEvent<TabsDetail>`): Another tab is active.

## React and Vue

### `<Tabs>`

Ties each `Tab` of a `TabList` to the `TabPanel` with the same `value`. It draws nothing on its own.

- `children` (`content`): A `TabList` and the panels.
- `onValueChange` (event, `(value: string) => void`): Another tab is active: it gives the `value` of its panel.
- `value`, `defaultValue` (`string`): The active tab, when the page keeps it.

In Vue, also: `v-model`.

### `<TabList>`

The row of tabs, inside `Tabs`.

- `label` (required, `string`): What the tabs go through, for screen readers.
- `variant` (`"primary" | "secondary" | "segmented"`, default `"primary"`): With an icon on top, only with text, or in one piece like a pill.
- `scrollable` (`boolean`): Slides sideways when the tabs do not fit.
- `activation` (`"manual" | "automatic"`): The arrows open the tabs on the way (`automatic`, by default), or they only open with Enter or Space.

### `<Tab>`

One of the tabs. An icon can go before its text.

- `value` (required, `string`): The same as the one of its panel.

### `<TabPanel>`

What shows with the `Tab` of the same `value`.

- `value` (required, `string`): The same as the one of its panel.

## Classes and attributes

- `.mn-tabs` (`class`): The row. It needs an `aria-label`.
- `data-mn-variant` (`"primary" | "secondary" | "segmented"`, default `"primary"`): On `.mn-tabs`. The sections of a screen, parts of a section, or another way to look at the same thing.
- `data-mn-scrollable` (`boolean`): On `.mn-tabs`. The row slides when they do not all fit.
- `data-mn-activation` (`"automatic" | "manual"`, default `"automatic"`): On `.mn-tabs`. With `manual`, the arrows only move the focus, and the tab opens with Enter or Space. Good for panels that take a while to load.
- `.mn-tab` (`class`): Each tab, in a `<button>`. Its `<svg>` goes loose inside, before the text.
- `aria-selected` (`"true" | "false"`): On `.mn-tab`. The one that starts open.
- `aria-controls` (`id`): On `.mn-tab`. The panel that shows with it. The others are hidden.
- `aria-disabled` (`"true"`): On `.mn-tab`. It looks off and cannot be opened.

## JavaScript

- `enhanceTabs(el, options?)` (`TabsHandle`): Options: `activation` and `onChange`. Returns how to undo it, with `getIndex()` and `select(index)`, which fires no event.

## Events

- `change` (`CustomEvent<TabsDetail>`): Another tab has opened: `{ index, tab, panel }`.

## Notes

- You can add and remove tabs at any time.
- The line slides where the browser supports CSS Anchor Positioning. In the others, it appears under the new tab.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Reaches the open tab and, from there, leaves the row. |
| `← / →` | Opens the tab next to it, also from right to left. |
| `Home / End` | Opens the first or the last one. |
| `Letters` | Opens the one that starts with what you type. |
| `Enter / Space` | With `data-mn-activation="manual"`, opens the one that has the focus. |

- The tab that takes the focus slides into view if it was out of it.
- All of them can be touched across 48px, the segmented ones too, which are 40 tall.
- The open one stands out by its line or its pill, not only by the color of its text.
- With prefers-reduced-motion, the line changes place without sliding.
- Give the row an `aria-label`, above all with more than one on the same screen.
- When it slides, leave a tab cut at the edge: that shows that there are more.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Primary | `.mn-tab` | 48px | 64px with icon and text; with only an icon, 48px |
| Secondary | `data-mn-variant="secondary"` | 48px | - |
| Segmented | `data-mn-variant="segmented"` | 40px | With 4px around; they can be touched across 48px |
| At the sides of the text | `padding-inline` | 16px | - |
| Line of the primary ones | `.mn-tabs::after` | 3px | As wide as the text, and never under 24px |
| Line of the secondary ones | `.mn-tabs::after` | 2px | As wide as the tab |
| Row that slides | `data-mn-scrollable` | 52px | At the start; 16px on a phone. Each tab is 90px wide or more |
| Badge | `.mn-badge` | 4px | Away from the text |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Line and open primary tab | `--mn-color-primary` | color | - |
| Open secondary tab | `--mn-color-on-surface` | color | - |
| The others | `--mn-color-on-surface-variant` | color | - |
| Background of the segmented ones | `--mn-color-surface-container` | color | - |
| Open segment | `--mn-color-secondary-container` | color | Text in `--mn-color-on-secondary-container` |
| Line of the row | `--mn-color-outline-variant` | color | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Hovered and pressed | `:hover / :active` | 8% / 10% | Of the color of its text |
| With the focus | `:focus-visible` | 3px | Inside the tab |
| On changing tabs | `--mn-motion-spatial-fast` | 326ms | What the line takes to get there |
| Off | `[aria-disabled="true"]` | 38% | - |
| High contrast | `forced-colors` | color | The line and the open segment take the selection one of the system |
