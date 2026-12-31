# FABs

FABs help people take primary actions.

The FAB carries the most important action on the screen: create, compose, or add.

- One action per screen, always visible and within reach of the thumb.
- Three sizes: 56, 80, and 96 px. Medium works almost anywhere.
- Six color styles: three tonal and three solid.
- Icon only. If the symbol leaves room for doubt, use an extended FAB.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/fab-toolbar.min.css`.

## Use

It is HTML with a class. Your page places it in its corner.

**HTML**

```html
<button class="mn-fab" data-mn-size="m" aria-label="New entry">
  <svg>...</svg>
</button>
```

## Examples

### Color

Three soft tones and three solid ones. Pick whichever stands out over your content.

```html
<button class="mn-fab" aria-label="New entry">
  <svg>...</svg>
</button>

<!-- secondary-container, tertiary-container, primary, secondary or tertiary -->
<button class="mn-fab" data-mn-variant="tertiary-container" aria-label="New entry">
  <svg>...</svg>
</button>
```

### Sizes

Three sizes: the more room and the less competition, the larger.

```html
<button class="mn-fab" aria-label="New entry">
  <svg>...</svg>
</button>

<button class="mn-fab" data-mn-size="m" aria-label="New entry">
  <svg>...</svg>
</button>

<button class="mn-fab" data-mn-size="l" aria-label="New entry">
  <svg>...</svg>
</button>
```

### States

Point at the third one, press it, or reach it with the Tab key.

```html
<!-- Lowered -->
<button class="mn-fab" data-mn-lowered aria-label="New entry">
  <svg>...</svg>
</button>

<!-- Disabled -->
<button class="mn-fab" disabled aria-label="New entry">
  <svg>...</svg>
</button>
```

### In its corner

Fixed, 16px from the edges. The content leaves room below, so that all of it can be seen.

```html
<button class="mn-fab create" data-mn-size="m" aria-label="New entry">
  <svg>...</svg>
</button>
<main>...</main>

<style>
  .create {
    position: fixed;
    inset-block-end: 16px;
    inset-inline-end: 16px;
  }

  main {
    padding-block-end: 112px;
  }
</style>
```

### In React

The icon goes in `icon`.

```tsx
import { Fab, Icon } from '@moni-labs/ui-react';

export function NewEntry({ onCreate }: { onCreate: () => void }) {
  return (
    <Fab
      className="create"
      size="m"
      label="New entry"
      icon={<Icon name="edit" />}
      onClick={onCreate}
    />
  );
}
```

### In Vue

With `href` it is a link.

```vue
<script setup lang="ts">
import { Fab, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <Fab class="create" size="m" label="New entry" href="/entries/new">
    <template #icon><Icon name="edit" /></template>
  </Fab>
</template>
```

## React and Vue

### `<Fab>`

The floating button of a screen. With text inside, it is the wide one.

- `icon` (`content`): Its icon. The text goes inside, and may be missing.
- `label` (`string`): What it does, for screen readers. It is needed when there is no text.
- `variant` (`"primary" | "secondary" | "tertiary" | "primary-container" | "secondary-container" | "tertiary-container"`, default `"primary-container"`): Its color, soft or solid.
- `size` (`"s" | "m" | "l"`, default `"s"`): Height: 56, 80 or 96 px.
- `lowered` (`boolean`): Closer to the page, with less shadow.
- `collapsed` (`boolean`): Hides the text and leaves the icon.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-fab` (`class`): On a `<button>` or an `<a>`.
- `aria-label` (`text`): What it does. It is needed whenever there is no text.
- `data-mn-variant` (`"primary-container" | "secondary-container" | "tertiary-container" | "primary" | "secondary" | "tertiary"`, default `"primary-container"`): Its color. The first three are soft, and the others, solid.
- `data-mn-size` (`"s" | "m" | "l"`, default `"s"`): It is 56, 80 or 96px.
- `data-mn-lowered` (`boolean`): With less shadow, to go on something that already has its own.
- `disabled` (`boolean`): It cannot be used.

## Notes

- If it needs text, use an extended FAB. If it gathers several actions, a FAB menu.
- If you import the CSS by component: fab-toolbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the button. |
| `Enter / Space` | Presses it. |

- A 3px ring goes around the button.
- Write it before the content, so that the keyboard gets to it soon.
- It is at least 56px, more than the 48 Material asks for.
- The icon has a contrast of 4.5:1 or more with the colors of the theme.
- With prefers-reduced-motion, the shape changes without movement.
- If its action is not available, take it away instead of disabling it.
- Leave room at the end of the page: what has the focus cannot be covered.
- Show its name in a tooltip, for whoever does not know the symbol.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| S | `.mn-fab` | 56px | Icon of 24px. Corners of 16px |
| M | `data-mn-size="m"` | 80px | Icon of 28px. Corners of 20px |
| L | `data-mn-size="l"` | 96px | Icon of 36px. Corners of 28px |
| To the edge | `inset` | 16px | Your page sets it |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Primary container | `--mn-color-primary-container / --mn-color-on-primary-container` | background / icon | - |
| Secondary container | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / icon | - |
| Tertiary container | `--mn-color-tertiary-container / --mn-color-on-tertiary-container` | background / icon | - |
| Primary | `--mn-color-primary / --mn-color-on-primary` | background / icon | - |
| Secondary | `--mn-color-secondary / --mn-color-on-secondary` | background / icon | - |
| Tertiary | `--mn-color-tertiary / --mn-color-on-tertiary` | background / icon | - |
| Shadow | `--mn-elevation-3` | shadow | With `data-mn-lowered`, the first one |
| Corners | `--mn-shape-lg` | 16px | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover | `:hover` | 8% | Of the color of the icon. The shadow grows one level |
| On pressing | `:active` | 10% | The corners close to two thirds |
| With the focus | `:focus-visible` | 3px | A ring, 2px from the button |
| Disabled | `:disabled` | 12% / 38% | The background and the icon, of `--mn-color-on-surface`. Without a shadow |
| High contrast | `forced-colors` | border | Instead of the shadow |
