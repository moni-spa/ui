# App bars

Shows which screen you are on, how to go back and what you can do there.

The top app bar tells people which screen they are on, how to go back and what they can do there.

- Four types: search, small, medium and large.
- The subtitle is optional, and the title can sit at the start or in the middle.
- As people scroll down it takes a color, shrinks or leaves.
- One key action; the ones that do not fit go in a menu.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/navigation.min.css`.

## Use

It is HTML with classes. The code makes it react as people scroll down the page.

**HTML**

```html
<header class="mn-app-bar" data-mn-scroll-behavior="elevate">
  <button class="mn-button mn-icon-button" aria-label="Menu"><svg>...</svg></button>
  <h1 class="mn-app-bar-title">My shows</h1>
  <button class="mn-button mn-icon-button" aria-label="Search"><svg>...</svg></button>
</header>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceAppBar } from '@moni-labs/ui';

enhanceAppBar(bar, { scrollBehavior: 'elevate' });
```

## Examples

### Types

The taller the bar, the more weight the title has. Center it or take its subtitle out.

```html
<!-- With a search -->
<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Menu">
    <svg>...</svg>
  </button>
  <label class="mn-search-bar">
    <input type="search" placeholder="Search shows" aria-label="Search shows">
  </label>
  <span class="mn-avatar" data-mn-size="s">AM</span>
</header>

<!-- Small, with its title in the middle -->
<header class="mn-app-bar" data-mn-centered>
  <button class="mn-button mn-icon-button" aria-label="Back">
    <svg>...</svg>
  </button>
  <div class="mn-app-bar-titles">
    <h1 class="mn-app-bar-title">Downloads</h1>
    <p class="mn-app-bar-subtitle">6 episodes</p>
  </div>
  <button class="mn-button mn-icon-button" aria-label="Search">
    <svg>...</svg>
  </button>
</header>

<!-- Medium or large -->
<header class="mn-app-bar" data-mn-variant="large">
  <div class="mn-app-bar-top-row">
    <button class="mn-button mn-icon-button" aria-label="Menu">
      <svg>...</svg>
    </button>
  </div>
  <div class="mn-app-bar-bottom-row">
    <h1 class="mn-app-bar-title">My library</h1>
    <p class="mn-app-bar-subtitle">4 shows</p>
  </div>
</header>
```

### Scrolling

Choose what the bar does, then scroll the page.

```html
<!-- compress, elevate, transparent, hide or float -->
<header class="mn-app-bar" data-mn-variant="large" data-mn-scroll-behavior="compress">
  <div class="mn-app-bar-top-row">
    <button class="mn-button mn-icon-button" aria-label="Back">
      <svg>...</svg>
    </button>
    <!-- Shows once the bar shrinks -->
    <span class="mn-app-bar-title" aria-hidden="true">Coastal voices</span>
    <button class="mn-button mn-icon-button" aria-label="Follow">
      <svg>...</svg>
    </button>
  </div>
  <div class="mn-app-bar-bottom-row">
    <h1 class="mn-app-bar-title">Coastal voices</h1>
    <p class="mn-app-bar-subtitle">12 episodes</p>
  </div>
</header>
```

### Actions

Save the playlist and watch the bar change. On the other screen, open the menu.

```html
<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Discard">
    <svg>...</svg>
  </button>
  <h1 class="mn-app-bar-title">New playlist</h1>
  <button class="mn-button">Save</button>
</header>

<!-- What people use less, in a menu -->
<header class="mn-app-bar">
  <h1 class="mn-app-bar-title">Alpine diary</h1>
  <button class="mn-button mn-icon-button" popovertarget="show-menu" aria-label="More actions">
    <svg>...</svg>
  </button>
</header>

<div class="mn-menu" id="show-menu" data-mn-placement="bottom-end">
  <button class="mn-menu-item">Download all</button>
  <button class="mn-menu-item">Mark as played</button>
</div>
```

### Overflow

Narrow the screen: the leading button and title stay visible while trailing actions fold into a menu.

```html
<header class="mn-app-bar" data-mn-overflow data-mn-overflow-label="More actions">
  <button type="button" class="mn-button mn-icon-button" aria-label="Back"><svg>...</svg></button>
  <h1 class="mn-app-bar-title">Downloads</h1>
  <button type="button" class="mn-button mn-icon-button" aria-label="Search"><svg>...</svg></button>
  <button type="button" class="mn-button mn-icon-button" aria-label="Archive"><svg>...</svg></button>
  <button type="button" class="mn-button mn-icon-button" aria-label="Delete"><svg>...</svg></button>
</header>
```

### With a logo

It takes the place of the text and is 28px tall. Its `alt` is the title of the page.

```html
<header class="mn-app-bar" data-mn-centered>
  <button class="mn-button mn-icon-button" aria-label="Menu"><svg>...</svg></button>
  <h1 class="mn-app-bar-title"><img src="logo.svg" alt="Coastal voices"></h1>
  <button class="mn-button mn-icon-button" aria-label="Save"><svg>...</svg></button>
</header>
```

### A search that opens on top

The bar is a button, and the search grows from it.

```html
<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Menu"><svg>...</svg></button>
  <button class="mn-search-bar" data-mn-morph-for="search">Search shows</button>
</header>

<dialog class="mn-search-view" id="search" aria-label="Search shows">
  <div class="mn-search-view-header">
    <input type="search" placeholder="Search shows" aria-label="Search shows">
  </div>
  <div class="mn-search-view-results">...</div>
</dialog>
```

### Outside what scrolls

When the bar sits beside the content instead of inside it, tell it which one it is.

```html
<header
  class="mn-app-bar"
  data-mn-scroll-behavior="elevate"
  data-mn-scroll-target="episodes"
>
  <h1 class="mn-app-bar-title">My shows</h1>
</header>
<main id="episodes" style="overflow-y: auto">...</main>
```

### In React

With `compress`, the component adds the small title.

```tsx
import { AppBar, Icon, IconButton } from '@moni-labs/ui-react';

export function ShowBar({ show, onBack, onFollow }) {
  return (
    <AppBar
      variant="large"
      scrollBehavior="compress"
      title={show.name}
      subtitle={show.summary}
      leading={
        <IconButton label="Back" onClick={onBack}>
          <Icon name="arrow-back" />
        </IconButton>
      }
      trailing={
        <IconButton label="Follow" onClick={onFollow}>
          <Icon name="favorite" />
        </IconButton>
      }
    />
  );
}
```

### In Vue

A `SearchBar` inside, with no title, turns it into a search bar.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { AppBar, Avatar, Icon, IconButton, SearchBar } from '@moni-labs/ui-vue';

const query = ref('');
</script>

<template>
  <AppBar scroll-behavior="elevate">
    <template #leading>
      <IconButton label="Menu">
        <Icon name="menu" />
      </IconButton>
    </template>
    <SearchBar v-model="query" :leading="false" placeholder="Search shows" />
    <template #trailing>
      <Avatar size="s" src="ana.webp" alt="Ana Mora" />
    </template>
  </AppBar>
</template>
```

### Trailing actions that fold away

With `overflow`, trailing actions that do not fit in the bar move into an automatic menu.

```ts
import { enhanceAppBar } from '@moni-labs/ui';

const bar = document.querySelector<HTMLElement>('.mn-app-bar')!;
enhanceAppBar(bar, {
  overflow: true,
  overflowLabel: 'More actions',
});
```

## React and Vue

### `<AppBar>`

The bar at the top of a screen. With a `SearchBar` inside and no title, it is a search bar.

- `title` (`content`): Title of the screen, or its logo.
- `subtitle` (`content`): Text under the title.
- `leading` (`content`): The button before the title: back, or the menu.
- `trailing` (`content`): The actions at the end.
- `variant` (`"small" | "medium" | "large"`, default `"small"`): With `medium` and `large` it is taller, and the title has a row of its own.
- `centered` (`boolean`): The title goes in the middle.
- `scrollBehavior` (`"elevate" | "transparent" | "float" | "hide" | "compress"`): What it does as the page is scrolled: it takes a color (`elevate`), it has none until then (`transparent`), only its buttons take it (`float`), it leaves and comes back (`hide`) or it shrinks into a small one (`compress`).
- `scrollTarget` (`string`): `id` of what is scrolled. By default, the box around the bar that scrolls, or the page.
- `overflow` (`boolean`): Collapses trailing actions that do not fit into an automatic overflow menu.
- `overflowLabel` (`string`): Accessible label for the overflow trigger button.

## Classes and attributes

- `.mn-app-bar` (`class`): The bar. It stays at the top on scrolling down. Inside go the buttons and the title, or a `.mn-search-bar` in its place.
- `.mn-app-bar-title` (`class`): The title, in an `<h1>`. It can also be a logo.
- `.mn-app-bar-subtitle` (`class`): A line under the title.
- `.mn-app-bar-titles` (`class`): Holds the title and the subtitle together in a small bar.
- `.mn-app-bar-top-row`, `.mn-app-bar-bottom-row` (`class`): The two rows of a medium or large bar: the buttons, and the title.
- `data-mn-variant` (`"small" | "medium" | "large"`, default `"small"`): On `.mn-app-bar`. The taller, the larger the title.
- `data-mn-centered` (`boolean`): On `.mn-app-bar`. The title goes in the middle.
- `data-mn-scroll-behavior` (`"elevate" | "transparent" | "float" | "hide" | "compress"`): On `.mn-app-bar`. On scrolling down it takes a color (`elevate`), it has none until then (`transparent`), only its buttons take it (`float`), it leaves and comes back on scrolling up (`hide`) or it shrinks into a small one (`compress`).
- `data-mn-scroll-target` (`id`): On `.mn-app-bar`. What scrolls. Without it, the box around the bar or the page.
- `data-mn-threshold` (`number`, default `8`): On `.mn-app-bar`. How many pixels down it takes to notice.
- `data-mn-overflow` (`boolean`): On `.mn-app-bar`. Folds trailing actions that do not fit into an automatic overflow menu.
- `data-mn-overflow-label` (`text`, default `"More"`): On `.mn-app-bar`. Accessible label for the overflow trigger button.

## JavaScript

- `enhanceAppBar(el, options?)` (`() => void`): Options: `scrollBehavior`, `scrollTarget` (an element, `window` or an `id`), `threshold`, `overflow` and `overflowLabel`. Returns how to undo it.

## Notes

- With `compress`, repeat the title in the top row with `aria-hidden="true"`: it is the one that shows once the bar shrinks.
- Further down it has `data-mn-scrolled`, `data-mn-hidden` or `data-mn-compressed`, in case you want to change something else with CSS.
- Without JavaScript it neither shrinks nor leaves.
- If you import the CSS by component: button.min.css, navigation.min.css and, for the search, search.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tabulador` | Goes through its buttons, from the first to the last. |
| `Enter / Espacio` | Presses the button. |

- The one that leaves on scrolling down comes back when the keyboard reaches one of its buttons.
- When not everything fits, the title is cut with an ellipsis and the buttons keep their size.
- Each button responds in 48px.
- In high contrast, a line shows under it on scrolling down.
- With prefers-reduced-motion, it shrinks, leaves and comes back without moving.
- A single `<h1>` per page: the title of the bar.
- With `hide`, its buttons are out of sight while people scroll down. If one of them is always needed, use `elevate`.
- On a photo, give the icons a background so that they show on any picture.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Small | `.mn-app-bar` | 64px | With a 22px title |
| Medium | `data-mn-variant="medium"` | 112px | With a 28px title. With a subtitle, 136px |
| Large | `data-mn-variant="large"` | 120px | With a 36px title. With a subtitle, 152px |
| Search | `.mn-search-bar` | 56px | Up to half as wide as the bar. In a narrow one, 312px |
| Logo | `.mn-app-bar-title > img` | 28px | Tall |
| To the edge | `padding-inline` | 16px | On screens under 400px, 12px |
| Between parts | `gap` | 12px | On screens under 400px, 8px |
| On a phone held sideways | `max-height: 500px` | 56px | Medium and large ones |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Bar | `--mn-color-surface / --mn-color-on-surface` | background / text | - |
| Bar, on scrolling down | `--mn-color-surface-container` | color | - |
| Subtitle | `--mn-color-on-surface-variant` | color | - |
| Search | `--mn-color-surface-container / --mn-color-on-surface-variant` | background / text | - |
| Search, on scrolling down | `--mn-color-surface-container-highest` | color | Also the buttons with `float` |
| Layer | `--mn-z-sticky` | 10 | Above the content |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Takes a color | `[data-mn-scrolled]` | 8px | Below the start |
| Shrinks | `[data-mn-compressed]` | 40px | Below the start. It stays at 64px |
| Leaves | `[data-mn-hidden]` | 64px | Below the start. It comes back as soon as people scroll up |
| High contrast | `forced-colors` | border | Under the bar, instead of the color |
