# Navigation bar & rail

The main sections of the app, always at hand and in the same place.

The navigation bar takes people to the main sections of the app; in wide windows the rail takes its place at the side.

- Three to five destinations, each with its icon and its label.
- The open destination is filled in, so people always know where they are.
- A badge says there is something new without having to go in.
- The rail can expand to place the labels beside the icons.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/navigation.min.css`.

## Use

It is HTML with classes. The code makes the rail expand and collapse, and the bar hide on scrolling down.

**HTML**

```html
<nav class="mn-nav-rail" id="rail" aria-label="Sections">
  <button
    class="mn-button mn-icon-button"
    aria-label="Menu"
    commandfor="rail"
    command="--toggle"
  >
    <svg>...</svg>
  </button>
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill"><svg>...</svg></span>
    <span>Home</span>
  </a>
  <a class="mn-nav-item" href="/explore">
    <span class="mn-nav-item-pill"><svg>...</svg></span>
    <span>Explore</span>
  </a>
</nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceNavRail } from '@moni-labs/ui';

const rail = enhanceNavRail(nav, {
  onOpenChange: ({ open }) => {
    localStorage.setItem('rail', open ? 'open' : 'closed');
  },
});

if (localStorage.getItem('rail') === 'open') rail.open();
```

## Examples

### Orientation

On narrow screens the label goes under the icon; on wide ones, beside it. Try three to five destinations.

```html
<!-- Depending on its width, the label goes under the icon or beside it -->
<nav class="mn-nav-bar" aria-label="Sections">
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill">
      <!-- The outlined icon, and the filled one for when you are there -->
      <svg data-mn-when="off">...</svg>
      <svg data-mn-when="on">...</svg>
    </span>
    <span>Home</span>
  </a>
  <a class="mn-nav-item" href="/explore">
    <span class="mn-nav-item-pill">
      <svg data-mn-when="off">...</svg>
      <svg data-mn-when="on">...</svg>
    </span>
    <span>Explore</span>
  </a>
  ...
</nav>
```

### Badges

Open a destination with a badge: once you are in, it goes away.

```html
<!-- A dot -->
<a class="mn-nav-item" href="/explore" aria-label="Explore, something new">
  <span class="mn-nav-item-pill">
    <span class="mn-badge-anchor">
      <svg>...</svg>
      <span class="mn-badge" data-mn-position="top-end" data-mn-dot></span>
    </span>
  </span>
  <span>Explore</span>
</a>

<!-- A number. What it counts goes in the aria-label -->
<a class="mn-nav-item" href="/friends" aria-label="Friends, 3 messages">
  <span class="mn-nav-item-pill">
    <span class="mn-badge-anchor">
      <svg>...</svg>
      <span class="mn-badge" data-mn-position="top-end">3</span>
    </span>
  </span>
  <span>Friends</span>
</a>
```

### Rail

Expand it with the menu button. The button at the top creates a playlist wherever you are.

```html
<!-- With data-mn-centered, the destinations go in the middle -->
<nav class="mn-nav-rail" id="rail" aria-label="Sections">
  <!-- Expands and collapses the rail -->
  <button
    class="mn-button mn-icon-button"
    aria-label="Menu"
    commandfor="rail"
    command="--toggle"
  >
    <svg data-mn-when="off">...</svg>
    <svg data-mn-when="on">...</svg>
  </button>
  <button class="mn-fab">
    <svg>...</svg>
    <span>New playlist</span>
  </button>

  <!-- This title only shows while the rail is expanded -->
  <span class="mn-nav-rail-section">Music</span>
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill">
      <svg>...</svg>
    </span>
    <span>Home</span>
  </a>
  ...
</nav>
```

### In every window

Change the width: the bar gives way to the rail, and the rail expands when there is room to spare.

```html
<!-- Shows the bar or the rail depending on its width, never both -->
<div class="mn-shell">
  <nav class="mn-nav-rail" aria-label="Sections">...</nav>
  <main>...</main>
  <nav class="mn-nav-bar" aria-label="Sections">...</nav>
</div>
```

### Expanded where there is room

In a large window, the rail expands by itself.

```ts
import { enhanceNavRail, observeWindowSizeClass } from '@moni-labs/ui';

const rail = enhanceNavRail(nav);

observeWindowSizeClass((size) => {
  if (size === 'large' || size === 'extra-large') rail.open();
  else rail.close();
});
```

### Over the page

In a `<dialog>`, the rail comes in from one side, always expanded.

```html
<button
  class="mn-button mn-icon-button"
  commandfor="places"
  command="show-modal"
  aria-label="Menu"
>
  <svg>...</svg>
</button>

<dialog class="mn-nav-rail" id="places" closedby="any" aria-label="Sections">
  <a class="mn-nav-item" href="/" aria-current="page">...</a>
  <a class="mn-nav-item" href="/explore">...</a>
</dialog>
```

### A bar that hides

It leaves on scrolling down the page and comes back on scrolling up.

```html
<nav class="mn-nav-bar" data-mn-scroll-behavior="hide" aria-label="Sections">
  ...
</nav>
```

### In React

Your component knows whether it is expanded. The floating button folds with the rail.

```tsx
import { useState } from 'react';
import { Fab, Icon, IconButton, NavItem, NavRail } from '@moni-labs/ui-react';

export function Places({ places, path, onCompose }) {
  const [open, setOpen] = useState(false);

  return (
    <NavRail label="Sections" expanded={open}>
      <IconButton label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </IconButton>
      <Fab icon={<Icon name="edit" />} onClick={onCompose}>
        Compose
      </Fab>
      {places.map((place) => (
        <NavItem
          key={place.path}
          href={place.path}
          current={place.path === path}
          icon={<Icon name={place.icon} />}
        >
          {place.name}
        </NavItem>
      ))}
    </NavRail>
  );
}
```

### In Vue

With `:badge="true"` a dot shows; with a number, the number.

```vue
<script setup lang="ts">
import { Icon, NavBar, NavItem } from '@moni-labs/ui-vue';

defineProps<{ places: Place[]; path: string }>();
</script>

<template>
  <NavBar label="Sections" scroll-behavior="hide">
    <NavItem
      v-for="place in places"
      :key="place.path"
      :href="place.path"
      :current="place.path === path"
      :badge="place.news"
    >
      <template #icon>
        <Icon :name="place.icon" />
      </template>
      {{ place.name }}
    </NavItem>
  </NavBar>
</template>
```

## React and Vue

### `<NavBar>`

The main places of an app, at the bottom of a phone.

- `label` (required, `string`): What it goes through, for screen readers.
- `scrollBehavior` (`"hide"`): With `hide`, it leaves as the page is scrolled down and comes back as it is scrolled up.
- `scrollTarget` (`string`): `id` of what is scrolled. By default, the box around the bar that scrolls, or the page.

### `<NavRail>`

The main places of an app, at the side of a wide screen. With `open` it goes over the page, and `onClose` says that it has closed.

- `label` (required, `string`): What it goes through, for screen readers.
- `expanded` (`boolean`): Wider, with the text beside each icon.
- `open` (`boolean`): With it, the rail opens over the page, always wide, and closes. Without it, it is always part of the page.
- `centered` (`boolean`): Puts the places in the middle of its height.
- `indicator` (`"hug" | "full"`, default `"hug"`): While it is wide, the background of the current place goes around its text or from side to side.
- `edge` (`"start" | "end"`, default `"start"`): Side of the page.

In Vue, also: `v-model`, `v-model:open`.

### `<NavRailSection>`

Title of a group of places. It only shows while the rail is wide.

- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<NavItem>`

A place in a `NavBar` or a `NavRail`. Its name goes inside.

- `icon` (required, `content`): Its icon.
- `badge` (`content`): A number or a very short text over the icon. `true` is only a dot.
- `current` (`boolean`): It is where the user is.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-nav-bar` (`class`): The bar, in a `<nav>`. Depending on its width, it puts the label under the icon or beside it.
- `.mn-nav-rail` (`class`): The rail, in a `<nav>`. In a `<dialog>` it goes over the page, always expanded.
- `.mn-nav-item` (`class`): A destination, in a link or a button.
- `.mn-nav-item-pill` (`class`): Goes around the icon. It is what fills in when you are at that destination.
- `.mn-nav-rail-section` (`class`): The title of a group of destinations. It only shows while the rail is expanded.
- `aria-current` (`"page"`): On the destination where you are. Your page sets it.
- `aria-disabled` (`"true"`): On a destination. It shows, but cannot be pressed.
- `data-mn-when` (`"on" | "off"`): On an icon of a destination or of a button. With `on` it only shows when you are there, or when the button is chosen or open; with `off`, the rest of the time.
- `data-mn-expanded` (`boolean`): On `.mn-nav-rail`. It is expanded, with the labels beside the icons.
- `data-mn-centered` (`boolean`): On `.mn-nav-rail`. The destinations go in the middle of its height.
- `data-mn-indicator` (`"hug" | "full"`, default `"hug"`): On `.mn-nav-rail`. While it is expanded, the background of the destination hugs its text (`hug`) or goes from side to side (`full`).
- `data-mn-edge` (`"start" | "end"`, default `"start"`): On `.mn-nav-rail`. The side where it goes in an `.mn-shell`, or where it comes from if it is a `<dialog>`.
- `data-mn-scroll-behavior` (`"hide"`): On `.mn-nav-bar`. It leaves on scrolling down the page and comes back on scrolling up.
- `data-mn-scroll-target` (`id`): On `.mn-nav-bar`. What scrolls. Without it, the box around the bar or the page.
- `data-mn-force` (`boolean`): On the bar or the rail of an `.mn-shell`. It always shows, whatever the width.
- `--mn-nav-rail-expanded-width` (`length`, default `256px`): The width of the expanded rail, from 220px to 360px.

## JavaScript

- `enhanceNavRail(el, options?)` (`NavRailHandle`): Options: `onOpenChange`. Returns how to undo it, with `open()`, `close()` and `toggle()`.
- `enhanceNavBar(el, options?)` (`() => void`): Options: `scrollBehavior` and `scrollTarget` (an element, `window` or an `id`). Returns how to undo it.

## Events

- `openchange` (`CustomEvent<OpenDetail>`): On the rail. It has expanded or collapsed: `{ open }`. It does not bubble.

## Notes

- The button that expands the rail can be anywhere in the page: `commandfor` has the `id` of the rail, and `command`, `--toggle`, `--open` or `--close`.
- An `.mn-fab` inside the rail folds and unfolds with it.
- Inside an `.mn-shell`, either the bar or the rail shows, depending on its width.
- If you import the CSS by component: navigation.min.css and, for the buttons of the rail, button.min.css and fab-toolbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tabulador` | Goes through the buttons and the destinations, one by one. |
| `Enter` | Goes to the destination. |
| `Enter / Espacio` | On the menu button, expands and collapses the rail. |

- When the rail expands and collapses, the focus stays on its button.
- The bar that hides on scrolling down comes back when the keyboard reaches it.
- Each destination responds in 48px or more. In the rail, from side to side.
- The destination where you are stands out by its background, its color and its filled icon, not only by its color.
- With prefers-reduced-motion, the rail expands and the bar hides without moving.
- The name of the menu button does not change: `aria-expanded`, which the library sets, already says whether the rail is expanded.
- A badge is only a number: say what it counts in the `aria-label` of the destination.
- If there is more than one `<nav>` in the page, give each one a different name.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Bar | `.mn-nav-bar` | 64px | In an `.mn-shell`, on a phone held sideways, 48px |
| Rail | `.mn-nav-rail` | 96px | Expanded, 256px |
| Indicator | `.mn-nav-item-pill` | 56 × 32px | With the label at its side, 40px tall in the bar and 56px in the rail |
| Icon | `.mn-nav-item-pill > svg` | 24px | 4px from the label. In the expanded rail, 8px |
| Destination of the rail | `.mn-nav-item` | 64px | Tall, with 4px between them. Expanded, 56px |
| Above the destinations | `margin-block-end` | 40px | From the buttons of the rail |
| Label at the side | `.mn-nav-bar` | 600px | From that width of the bar |
| Bar or rail | `.mn-shell` | 600px | Narrower, the bar. From there, the rail |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Bar | `--mn-color-surface-container / --mn-color-on-surface-variant` | background / text | - |
| Rail | `--mn-color-surface-container-low / --mn-color-outline-variant` | background / line | - |
| Rail over the page | `--mn-color-surface-container / --mn-elevation-2` | background / shadow | - |
| Destination where you are | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / icon | - |
| Its label | `--mn-color-secondary` | color | Beside the icon, the same color as the icon |
| Badge | `--mn-color-error / --mn-color-on-error` | background / text | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and on press | `:hover / :active` | 8% / 10% | - |
| With the focus | `:focus-visible` | 3px | - |
| Destination where you are | `[aria-current="page"]` | color | The background opens from the middle |
| Disabled | `[aria-disabled="true"]` | 38% | - |
| High contrast | `forced-colors` | color | The destination where you are takes the selection color of the system |
