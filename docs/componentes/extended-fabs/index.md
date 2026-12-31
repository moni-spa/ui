# Extended FABs

Extended FABs pair an icon and label for the primary action.

The extended FAB adds text to the icon: it says what the main action on the screen does.

- Use it when an icon alone could be read two ways.
- One or two words, with or without an icon.
- The same sizes and colors as the FAB.
- Scrolling down folds it away and leaves just the icon.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/fab-toolbar.min.css`.

## Use

It is the same `.mn-fab`, with its text in a `<span>`.

**HTML**

```html
<button class="mn-fab">
  <svg>...</svg>
  <span>Directions</span>
</button>
```

## Examples

### Color

Three soft tones and three solid ones, just like the FAB.

```html
<button class="mn-fab">
  <svg>...</svg>
  <span>Add stop</span>
</button>

<!-- secondary-container, tertiary-container, primary, secondary or tertiary -->
<button class="mn-fab" data-mn-variant="tertiary-container">
  <svg>...</svg>
  <span>Add stop</span>
</button>
```

### On scroll

Scroll down the itinerary: the text folds away to make room and returns on the way up.

```html
<button class="mn-fab" id="add-stop">
  <svg>...</svg>
  <span>Add stop</span>
</button>

<script>
  const fab = document.querySelector('#add-stop');
  let last = 0;

  addEventListener('scroll', () => {
    fab.toggleAttribute('data-mn-collapsed', scrollY > last);
    last = scrollY;
  }, { passive: true });
</script>
```

### Sizes

The same three sizes as the FAB; the text grows with the button.

```html
<!-- s, m or l -->
<button class="mn-fab" data-mn-size="m">
  <svg>...</svg>
  <span>Add</span>
</button>
```

### Content

The icon goes first, last, or not at all. The text is always there.

```html
<button class="mn-fab">
  <svg>...</svg>
  <span>Add stop</span>
</button>

<button class="mn-fab">
  <span>Continue</span>
  <svg>...</svg>
</button>

<button class="mn-fab">
  <span>Book</span>
</button>
```

### In React

On scrolling down it folds, and only the icon is left.

```tsx
import { Fab, Icon } from '@moni-labs/ui-react';
import { useEffect, useState } from 'react';

export function AddStop() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      setCollapsed(scrollY > last);
      last = scrollY;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Fab icon={<Icon name="add" />} collapsed={collapsed}>
      Add stop
    </Fab>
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
  <Fab size="m" href="/stops/new">
    <template #icon><Icon name="add" /></template>
    Add stop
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

- `.mn-fab` (`class`): On a `<button>` or an `<a>`, with the text in a `<span>`.
- `data-mn-collapsed` (`boolean`): Folds the text and leaves the icon. Your page puts it on and takes it off.
- `data-mn-variant` (`"primary-container" | "secondary-container" | "tertiary-container" | "primary" | "secondary" | "tertiary"`, default `"primary-container"`): Its color. The first three are soft, and the others, solid.
- `data-mn-size` (`"s" | "m" | "l"`, default `"s"`): It is 56, 80 or 96px tall.
- `data-mn-lowered` (`boolean`): With less shadow, to go on something that already has its own.
- `disabled` (`boolean`): It cannot be used.

## Notes

- The icon goes before or after the text, in the order you write them.
- Folded, it keeps its name: it does not need `aria-label`.
- If you import the CSS by component: fab-toolbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the button. |
| `Enter / Space` | Presses it. |

- A 3px ring goes around the button, also when folded.
- Write it before the content, so that the keyboard gets to it soon.
- It is at least 56px, more than the 48 Material asks for.
- The text has a contrast of 4.5:1 or more with the colors of the theme.
- With prefers-reduced-motion, it folds without movement.
- If its action is not available, take it away instead of disabling it.
- Show it unfolded when the page opens: folded, only a symbol can be seen.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| S | `.mn-fab` | 56px | Padding of 16px. Icon of 24px, 8px from the text. Corners of 16px |
| M | `data-mn-size="m"` | 80px | Padding of 26px. Icon of 28px, 12px from the text. Corners of 20px |
| L | `data-mn-size="l"` | 96px | Padding of 28px. Icon of 36px, 16px from the text. Corners of 28px |
| Folded | `data-mn-collapsed` | 56, 80, 96px | As wide as it is tall. The icon does not move |
| To the edge | `inset` | 16px | Your page sets it |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Colors | `--mn-color-primary-container / --mn-color-on-primary-container` | background / text | The others are the same as those of the FAB |
| Shadow | `--mn-elevation-3` | shadow | With `data-mn-lowered`, the first one |
| Corners | `--mn-shape-lg` | 16px | - |
| Type | `--mn-type-title-medium-size` | 16px | In M, 22px. In L, 24px |
| Motion | `--mn-motion-spatial-fast` | 326 ms | How long it takes to fold |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover | `:hover` | 8% | Of the color of the text. The shadow grows one level |
| On pressing | `:active` | 10% | The corners close to two thirds |
| With the focus | `:focus-visible` | 3px | A ring, 2px from the button |
| Disabled | `:disabled` | 12% / 38% | The background and the text, of `--mn-color-on-surface`. Without a shadow |
| High contrast | `forced-colors` | border | Instead of the shadow |
