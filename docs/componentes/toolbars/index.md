# Toolbars

Toolbars display frequent actions relevant to the current page.

A toolbar gathers the actions people use most in the current view.

- Actions for the page, or for the current selection, always at hand.
- Two variants: docked edge to edge, or floating as a pill.
- Two color styles: standard and vibrant.
- Pairs with a FAB and can slide away on scroll.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/fab-toolbar.min.css`.

## Use

It is HTML with classes. The code adds the arrow keys and, if you ask for it, moves the bar aside on scrolling down.

**HTML**

```html
<div class="mn-toolbar" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
  <button class="mn-button">Reply</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceToolbar } from '@moni-labs/ui';

enhanceToolbar(element, { scrollExit: true });
```

## Examples

### Variants

Docked fills the bottom edge; floating stands apart and lets the content show.

```html
<!-- Docked -->
<div class="mn-toolbar" data-mn-docked aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</div>

<!-- Floating -->
<div class="mn-toolbar" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</div>
```

### Color

Press the star: active items stand out in both.

```html
<div class="mn-toolbar" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Star" aria-pressed="true">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
</div>

<div class="mn-toolbar" data-mn-variant="vibrant" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Star" aria-pressed="true">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
</div>
```

### Orientation

Floating toolbars can also go vertical, beside the edge of a wide screen.

```html
<div class="mn-toolbar" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</div>

<div class="mn-toolbar" data-mn-orientation="vertical" aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</div>
```

### Arrangement

Docked toolbars spread their actions, center them, or set one apart at the end.

```html
<div class="mn-toolbar" data-mn-docked aria-label="Message actions">
  <div class="mn-toolbar-group">
    <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
    <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
  </div>
  <button class="mn-button">Reply</button>
</div>
```

### With a FAB

A FAB alongside saves the most visible spot for the main action.

```html
<div class="mn-row mn-gap-2">
  <div class="mn-toolbar" data-mn-variant="vibrant" aria-label="Message actions">
    <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
    <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
  </div>
  <button class="mn-fab" data-mn-variant="tertiary-container" aria-label="Reply">
    <svg>...</svg>
  </button>
</div>
```

### Compact

Shorter and without labels, to give space back to the content.

```html
<div class="mn-toolbar" data-mn-collapsed aria-label="Message actions">
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button">
    <svg>...</svg>
    <span>Reply</span>
  </button>
</div>
```

### On scroll

Scroll through the email: the bar moves aside as you read. It returns on scrolling up, or when the keyboard gets to it.

```html
<main id="message" style="overflow-y: auto">...</main>

<div
  class="mn-toolbar"
  data-mn-variant="vibrant"
  data-mn-scroll-target="message"
  aria-label="Message actions"
>
  <button class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</div>
```

### Overflow

Move the slider to narrow the bar: actions that do not fit fold into a menu.

```html
<div class="mn-toolbar" data-mn-overflow data-mn-overflow-label="More actions" aria-label="Quick actions">
  <button type="button" class="mn-button" data-mn-variant="text">Copy</button>
  <button type="button" class="mn-button" data-mn-variant="text">Share</button>
  <button type="button" class="mn-button" data-mn-variant="text">Archive</button>
  <button type="button" class="mn-button" data-mn-variant="text">Delete</button>
</div>
```

### Only while something is chosen

With `data-mn-hidden` it leaves the screen, and nobody gets to its actions by mistake.

```html
<div class="mn-list" id="photos" data-mn-selectable data-mn-multiple>...</div>
<div class="mn-toolbar" id="actions" data-mn-hidden aria-label="Chosen photos">...</div>

<script type="module">
  const actions = document.querySelector('#actions');

  document.querySelector('#photos').addEventListener('change', (event) => {
    actions.toggleAttribute('data-mn-hidden', event.detail.values.length === 0);
  });
</script>
```

### In React

It moves aside on scrolling down the page.

```tsx
import { Button, Icon, IconButton, Toolbar } from '@moni-labs/ui-react';

export function MessageActions({ message }) {
  return (
    <Toolbar label="Message actions" scrollExit>
      <IconButton label="Archive" onClick={() => archive(message)}>
        <Icon name="archive" />
      </IconButton>
      <IconButton label="Delete" onClick={() => remove(message)}>
        <Icon name="delete" />
      </IconButton>
      <Button onClick={() => reply(message)}>Reply</Button>
    </Toolbar>
  );
}
```

### In Vue

A button stays pressed with `pressed`.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Icon, IconButton, Toolbar } from '@moni-labs/ui-vue';

const isStarred = ref(false);
</script>

<template>
  <Toolbar label="Message actions" scroll-exit>
    <IconButton label="Star" :pressed="isStarred" @click="isStarred = !isStarred">
      <Icon name="star" />
    </IconButton>
    <IconButton label="Archive" @click="archive">
      <Icon name="archive" />
    </IconButton>
  </Toolbar>
</template>
```

### Automatic overflow menu

With `data-mn-overflow`, the toolbar watches its width and folds actions that do not fit into a menu.

```ts
import { enhanceToolbar } from '@moni-labs/ui';

const toolbar = document.querySelector<HTMLElement>('.mn-toolbar')!;
enhanceToolbar(toolbar, {
  overflow: true,
  overflowLabel: 'More actions',
});
```

## React and Vue

### `<Toolbar>`

A bar with the actions of a screen.

- `label` (required, `string`): What its actions are for, for screen readers.
- `variant` (`"standard" | "vibrant"`): `vibrant` stands out more.
- `orientation` (`"horizontal" | "vertical"`): In a row or in a column.
- `docked` (`boolean`): As wide as the page, at its edge, instead of floating.
- `collapsed` (`boolean`): Lower, with only the icons.
- `flat` (`boolean`): Without a shadow.
- `scrollExit` (`boolean`): Leaves on scrolling down and comes back on scrolling up.
- `scrollTarget` (`string`): `id` of what is scrolled. By default, the box around the toolbar that scrolls, or the page.
- `exitDirection` (`"start" | "end" | "bottom" | "top"`, default `"bottom"`): Side by which it leaves.
- `overflow` (`boolean`): Collapses actions that do not fit into an automatic overflow menu.
- `overflowLabel` (`string`): Accessible label for the overflow trigger button.

### `<ToolbarGroup>`

Actions of a `Toolbar` that go together.

- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-toolbar` (`class`): The bar. It floats unless told otherwise. It needs an `aria-label`.
- `.mn-toolbar-group` (`class`): Several actions that go together.
- `data-mn-variant` (`"standard" | "vibrant"`, default `"standard"`): On `.mn-toolbar`. `vibrant` stands out more.
- `data-mn-orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): On `.mn-toolbar`. In a row or in a column.
- `data-mn-docked` (`boolean`): On `.mn-toolbar`. As wide as the page, at its edge.
- `data-mn-collapsed` (`boolean`): On `.mn-toolbar`. Lower, with only the icons. The texts inside a `<span>` are not seen, but they are still read aloud.
- `data-mn-flat` (`boolean`): On `.mn-toolbar`. Without a shadow.
- `data-mn-scroll-exit` (`boolean`): On `.mn-toolbar`. It moves aside on scrolling down. It returns on scrolling up, or when the keyboard gets to it.
- `data-mn-scroll-target` (`id`): On `.mn-toolbar`. What is scrolled; with it, `data-mn-scroll-exit` is not needed. Without it, the box around the bar that scrolls, or the page.
- `data-mn-exit-direction` (`"bottom" | "top" | "start" | "end"`, default `"bottom"`): On `.mn-toolbar`. Side by which it leaves.
- `data-mn-overflow` (`boolean`): On `.mn-toolbar`. Folds actions that do not fit into an automatic overflow menu.
- `data-mn-overflow-label` (`text`, default `"More"`): On `.mn-toolbar`. Accessible label for the overflow trigger button.
- `data-mn-hidden` (`boolean`): On `.mn-toolbar`. Your page hides it.

## JavaScript

- `enhanceToolbar(el, options?)` (`() => void`): Options: `scrollExit`, `scrollTarget` (an element, `window` or an `id`), `exitDirection`, `overflow` and `overflowLabel`. Returns how to undo it.

## Notes

- A floating bar does not place itself: put it where you want with `position: sticky` or `fixed`.
- When a button that stays pressed is clicked, your page changes its `aria-pressed`.
- Without JavaScript, add `role="toolbar"`: its `aria-label` is not read without it.
- If you import the CSS by component: button.min.css and fab-toolbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through each action. |
| `← / →` | Goes to the previous action or to the next one. From the last one it goes to the first one. If vertical, ↑ / ↓. |
| `Home / End` | Goes to the first one or to the last one. |
| `Enter / Space` | Presses the action. |

- If it had moved aside on scrolling down, it returns when the keyboard gets to it, and stays while it is used.
- In a text field inside the bar, the arrows move the cursor.
- Each action answers in 48px, in the compact one too.
- In high contrast, the bar and the pressed action have a border.
- With prefers-reduced-motion, it follows the scroll, but nothing moves once it ends.
- Say in `aria-label` what its actions are for: “Message actions”, not “Bar”.
- Do not put it next to a navigation bar: both want the same edge.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `.mn-toolbar` | 64px | With 8px of padding |
| Between actions | `.mn-toolbar` | 4px | - |
| Compact | `data-mn-collapsed` | 48px | - |
| Vertical | `data-mn-orientation="vertical"` | 64px | Its width. It grows with the widest button |
| Docked | `data-mn-docked` | 100% | Its width, with 16px at each end |
| Between actions, docked | `data-mn-docked` | 8px | On screens from 600px, 12px and centered |
| To the edge | `margin` | 16px | When floating. If vertical, 24px. Your page sets it |
| To the FAB | `gap` | 8px | Your page sets it |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Background | `--mn-color-surface-container` | color | - |
| Icons | `--mn-color-on-surface-variant` | color | - |
| Pressed action | `--mn-color-secondary-container` | color | - |
| Background, vibrant | `--mn-color-primary-container` | color | - |
| Icons, vibrant | `--mn-color-on-primary-container` | color | - |
| Pressed action, vibrant | `--mn-color-surface-container` | color | - |
| Shadow | `--mn-elevation-3` | shadow | None when docked |
| Corners | `--mn-shape-full` | round | Straight when docked |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Pressed action | `[aria-pressed="true"]` | background color | - |
| On scrolling down | `[data-mn-scroll-exit]` | follows the scroll | If it stops halfway, it finishes leaving or returns |
| Hidden | `[data-mn-hidden]` | off the screen | The keyboard does not get to it either |
| High contrast | `forced-colors` | border | Instead of the shadow |
