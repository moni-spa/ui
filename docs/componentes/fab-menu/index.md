# FAB menu

FAB menus expand two to six related actions from a FAB.

The FAB menu unfolds two to six related actions from a FAB.

- Two to six actions, always with text.
- It opens from a FAB of any size and takes on its color.
- The options cascade out, starting with the one closest to the FAB.
- It closes when you choose, tap outside, or press Esc.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/fab-toolbar.min.css`.

## Use

A FAB that opens a few actions. `<mn-fab-menu>` wraps them; in HTML they are joined by the `id` of the menu.

**Web Component**

```html
<mn-fab-menu>
  <button class="mn-fab" aria-label="Create">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">
    <button class="mn-fab-menu-item"><svg>...</svg> Note</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Folder</button>
  </div>
</mn-fab-menu>
```

**HTML**

```html
<button class="mn-fab" aria-label="Create" data-mn-fab-menu="create-menu">
  <svg>...</svg>
</button>

<div class="mn-fab-menu" id="create-menu">
  <button class="mn-fab-menu-item"><svg>...</svg> Note</button>
  <button class="mn-fab-menu-item"><svg>...</svg> Folder</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>
```

**JavaScript**

```
import { enhanceFabMenu } from '@moni-labs/ui';

enhanceFabMenu(button, {
  menu,
  onOpenChange: ({ open }) => {
    main.classList.toggle('dimmed', open);
  },
});
```

## Examples

### In context

Open the menu and pick what to create: it will land at the top of the list.

```html
<mn-fab-menu>
  <button class="mn-fab" aria-label="Create">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">
    <button class="mn-fab-menu-item"><svg>...</svg> Folder</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Document</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Photo</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Scan</button>
  </div>
</mn-fab-menu>
```

### Color

The options take the soft tone of the FAB; the close button takes the solid one.

```html
<mn-fab-menu>
  <button class="mn-fab" data-mn-variant="secondary-container" aria-label="Create">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">...</div>
</mn-fab-menu>
```

### Sizes

The menu is the same with any FAB; the larger ones shrink as it opens.

```html
<mn-fab-menu>
  <button class="mn-fab" data-mn-size="m" aria-label="Create">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">...</div>
</mn-fab-menu>
```

### Downward

For a FAB at the top. It opens to a side too.

```html
<mn-fab-menu direction="down">...</mn-fab-menu>

<!-- In HTML -->
<div class="mn-fab-menu" id="create-menu" data-mn-direction="down">...</div>
```

### In React

The FAB goes in `trigger`, and the actions, inside.

```tsx
import { Fab, FabMenu, FabMenuItem, Icon } from '@moni-labs/ui-react';

export function CreateMenu({ onCreate }: { onCreate: (what: string) => void }) {
  return (
    <FabMenu trigger={<Fab label="Create" icon={<Icon name="add" />} />}>
      <FabMenuItem onClick={() => onCreate('note')}>
        <Icon name="edit" /> Note
      </FabMenuItem>
      <FabMenuItem onClick={() => onCreate('event')}>
        <Icon name="calendar" /> Event
      </FabMenuItem>
    </FabMenu>
  );
}
```

### In Vue

With `href`, the actions are links.

```vue
<script setup lang="ts">
import { Fab, FabMenu, FabMenuItem, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <FabMenu>
    <template #trigger>
      <Fab label="Create">
        <template #icon><Icon name="add" /></template>
      </Fab>
    </template>
    <FabMenuItem href="/notes/new"><Icon name="edit" /> Note</FabMenuItem>
    <FabMenuItem href="/events/new"><Icon name="calendar" /> Event</FabMenuItem>
  </FabMenu>
</template>
```

## Custom elements

### `<mn-fab-menu>`

A floating button that opens a few actions. It wraps the button and the menu.

- `direction` (`"up" | "down" | "start" | "end"`, default `"up"`): Where the actions open.
- `offset` (`number`, default `8`): Pixels between the button and the actions.
- `openchange` (event, `CustomEvent<OpenDetail>`): It opens, or it starts to close.

## React and Vue

### `<FabMenu>`

A floating button that opens a few actions.

- `trigger` (required, `content`): The button that opens it: a `Fab`.
- `direction` (`"up" | "down" | "start" | "end"`, default `"up"`): Where the actions open.
- `offset` (`number`, default `8`): Pixels between the button and the actions.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): It opens, or it starts to close.

### `<FabMenuItem>`

One of the actions of a `FabMenu`.

- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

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

- `data-mn-fab-menu` (`id`): On the FAB. The `id` of its menu.
- `.mn-fab-menu` (`class`): The actions, from two to six.
- `.mn-fab-menu-item` (`class`): Each action, on a `<button>` or an `<a>`.
- `data-mn-direction` (`"up" | "down" | "start" | "end"`, default `"up"`): On `.mn-fab-menu`. Where it opens to, if there is room.
- `data-mn-offset` (`number`, default `8`): On `.mn-fab-menu`. Pixels to the FAB.
- `data-mn-variant` (`"primary" | "secondary" | "tertiary"`): On `.mn-fab-menu`. The color of the actions. Without it, the one of its FAB.

## JavaScript

- `enhanceFabMenu(el, options?)` (`() => void`): Joins a FAB with its menu. Options: `menu`, `direction`, `offset` and `onOpenChange`. Returns how to undo it.

## Events

- `openchange` (`CustomEvent<OpenDetail>`): On `.mn-fab-menu` or on `<mn-fab-menu>`. It opens, or it starts to close. `{ open }`. It does not bubble.
- `click` (`MouseEvent`): On the action that is chosen. The menu closes right after.

## Notes

- When it opens, a medium or large FAB shrinks to 56px, toward its corner.
- If you import the CSS by component: fab-toolbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Enter / Space` | On the FAB, opens or closes the menu. On an action, chooses it. |
| `↑ / ↓` | Opens the menu and goes from one action to another. |
| `Home / End` | Goes to the first or the last one. |
| `Letters` | Goes to the action that starts with them. |
| `Tab` | Goes from the FAB to the actions. On leaving them, the menu closes. |
| `Escape` | Closes the menu. |

- On opening, it stays on the FAB, which now closes the menu.
- On choosing an action or with Escape, it goes back to it.
- Each action is 56px tall.
- The text has a contrast of 4.5:1 or more with the colors of the theme.
- With prefers-reduced-motion, all the actions show at once and without movement.
- All the actions have text.
- What is under them can still be used: do not cover another control completely.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Action | `.mn-fab-menu-item` | 56px | Its height. Padding of 24px. Icon of 24px, 8px from the text |
| Between actions | `.mn-fab-menu` | 4px | - |
| To the button | `data-mn-offset` | 8px | - |
| Close button | `aria-expanded="true"` | 56px | With a 20px icon |
| If they do not fit | `.mn-fab-menu` | it scrolls | The ones next to the button stay in view |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Actions, primary | `--mn-color-primary-container / --mn-color-on-primary-container` | background / text | - |
| Actions, secondary | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / text | - |
| Actions, tertiary | `--mn-color-tertiary-container / --mn-color-on-tertiary-container` | background / text | - |
| Close button | `--mn-color-primary / --mn-color-on-primary` | background / icon | Or the solid one of its color |
| Corners | `--mn-shape-full` | round | - |
| Type | `--mn-type-title-medium-size` | 16px | - |
| On opening | `--mn-motion-spatial-fast-easing` | 300 ms | One after another, from the one closest to the button. On closing, 140 ms |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and on pressing | `:hover / :active` | 8% / 10% | Of the color of the text |
| With the focus | `:focus-visible` | 3px | A ring, 2px from the action |
| Disabled | `:disabled` | 12% / 38% | The background and the text, of `--mn-color-on-surface` |
| High contrast | `forced-colors` | border | - |
