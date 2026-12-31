# Navigation drawer

A side panel with every section of the app, beside the content or open over it.

The navigation drawer gathers every section of the app in one column, beside the content or over it.

- Meant for five sections or more; with fewer, a bar or a rail is enough.
- The open section is filled with color from edge to edge.
- For a new app, Material now recommends the wide rail: it does the same and adapts better.
- Lines and titles separate groups, and folders can unfold.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/navigation.min.css`.

## Use

The panel is CSS only. Next to the content it goes in an `.mn-drawer-container`, and `enhanceAll()` puts it beside or over it depending on the room there is. The one that covers the whole page is a `<dialog>`.

**Next to the content**

```html
<div class="mn-drawer-container" id="files">
  <nav class="mn-nav-drawer" aria-label="Sections">
    <div class="mn-nav-drawer-header"><strong class="mn-title-medium">Files</strong></div>
    <a class="mn-nav-drawer-item" href="/" aria-current="page">My files</a>
    <a class="mn-nav-drawer-item" href="/shared">Shared</a>
  </nav>
  <main>
    <button type="button" class="mn-button" commandfor="files" command="--toggle">Sections</button>
    ...
  </main>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Over the page**

```html
<button type="button" class="mn-button" commandfor="sections" command="show-modal">Sections</button>

<dialog class="mn-nav-drawer" id="sections" closedby="any" aria-label="Sections">
  <div class="mn-nav-drawer-header"><strong class="mn-title-medium">Files</strong></div>
  <a class="mn-nav-drawer-item" href="/" aria-current="page">My files</a>
  <a class="mn-nav-drawer-item" href="/shared">Shared</a>
</dialog>
```

**JavaScript**

```ts
import { enhanceDrawerContainer } from '@moni-labs/ui';

const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

const drawer = enhanceDrawerContainer(app, {
  mode: 'auto', // 'side', 'push' or 'over'
  breakpoint: 840,
  onOpenChange: ({ open }) => console.log(open),
});
drawer.toggle(); // also open() and close()
```

## Examples

### Types

Open and close the drawer with the menu button, and pick a section in each type.

```html
<div id="app" class="mn-drawer-container">
  <nav class="mn-nav-drawer" aria-label="Sections">
    <div class="mn-nav-drawer-header"><strong>Files</strong></div>
    <a href="/" class="mn-nav-drawer-item" aria-current="page">
      <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
      <span>My files</span>
      <span style="margin-inline-start: auto">24</span>
    </a>
    <a href="/compartidos" class="mn-nav-drawer-item">...</a>
  </nav>
  <main>
    <button type="button" class="mn-button mn-icon-button" commandfor="app" command="--toggle" aria-label="Menu">...</button>
  </main>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

### Content

From a simple list to a drawer with groups and the account of the person using it.

```html
<nav class="mn-nav-drawer" aria-label="Sections">
  <a href="/" class="mn-nav-drawer-item" aria-current="page">...</a>
  <a href="/compartidos" class="mn-nav-drawer-item">...</a>

  <!-- A line and a title start another group -->
  <hr class="mn-divider" data-mn-inset />
  <h2 class="mn-title-small">Folders</h2>
  <a href="/viajes" class="mn-nav-drawer-item">...</a>
</nav>
```

### Height

Compare both row heights, and drop the icons if the labels do well on their own.

```html
<!-- Rows of 56px -->
<nav class="mn-nav-drawer" aria-label="Sections">...</nav>

<!-- Rows of 48px -->
<nav class="mn-nav-drawer" aria-label="Sections" style="--mn-density: -2">...</nav>
```

### Opening

Open the drawer over the whole page. It closes when you pick, click outside, or press Escape.

```html
<button type="button" class="mn-button mn-icon-button" aria-label="Menu"
        commandfor="secciones" command="show-modal">...</button>

<dialog id="secciones" class="mn-nav-drawer" closedby="any" aria-label="Sections">
  <div class="mn-nav-drawer-header"><strong>Files</strong></div>
  <a href="/" class="mn-nav-drawer-item" aria-current="page">...</a>
  <a href="/compartidos" class="mn-nav-drawer-item">...</a>
</dialog>
```

### Levels

Unfold a folder and pick another one inside. The arrow keys work too.

```html
<nav class="mn-nav-drawer" aria-label="Folders">
  <ul class="mn-tree" aria-label="Folders">
    <li class="mn-tree-item" aria-expanded="true">
      <div class="mn-tree-row"><span class="mn-tree-chevron">...</span>Trips</div>
      <ul>
        <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row">Lake</div></li>
        <li class="mn-tree-item"><div class="mn-tree-row">Coast</div></li>
      </ul>
    </li>
  </ul>
</nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

### Sections that unfold

Group pages in a `<details>`, with them in an `.mn-nav-drawer-section`.

```html
<nav class="mn-nav-drawer" aria-label="Sections">
  <a class="mn-nav-drawer-item" href="/" aria-current="page">My files</a>
  <hr class="mn-divider" data-mn-inset />
  <details open>
    <summary>Folders</summary>
    <div class="mn-nav-drawer-section">
      <a class="mn-nav-drawer-item" href="/trips">Trips</a>
      <a class="mn-nav-drawer-item" href="/house">House</a>
    </div>
  </details>
</nav>
```

### Remember whether it was open

`openchange` tells when it opens and closes, also with Escape or a press outside.

```ts
import { enhanceDrawerContainer } from '@moni-labs/ui';

const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

enhanceDrawerContainer(app, {
  open: localStorage.getItem('drawer') !== 'closed',
  onOpenChange: ({ open }) => localStorage.setItem('drawer', open ? 'open' : 'closed'),
});
```

### In React

With `DrawerContainer`, the panel goes beside the content or over it depending on the room there is.

```tsx
import { Button, DrawerContainer, NavDrawer, NavDrawerGroup, NavDrawerItem } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Files() {
  const [open, setOpen] = useState(true);

  return (
    <DrawerContainer
      open={open}
      onOpenChange={(event) => setOpen(event.detail.open)}
      drawer={
        <NavDrawer label="Sections">
          <NavDrawerItem href="/" trailing="24" current>My files</NavDrawerItem>
          <NavDrawerItem href="/shared">Shared</NavDrawerItem>
          <NavDrawerGroup summary="Folders">
            <NavDrawerItem href="/trips">Trips</NavDrawerItem>
          </NavDrawerGroup>
        </NavDrawer>
      }
    >
      <Button variant="text" onClick={() => setOpen(!open)}>Sections</Button>
    </DrawerContainer>
  );
}
```

### In Vue

With `v-model:open`, the panel opens over the page.

```vue
<script setup lang="ts">
import { Button, NavDrawer, NavDrawerItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <Button variant="text" @click="open = true">Sections</Button>
  <NavDrawer v-model:open="open" label="Sections">
    <NavDrawerItem href="/" trailing="24" current>My files</NavDrawerItem>
    <NavDrawerItem href="/shared">Shared</NavDrawerItem>
  </NavDrawer>
</template>
```

## React and Vue

### `<NavDrawer>`

Every place of an app in a panel at the side. With `open` it goes over the page, and `onClose` says that it has closed.

- `label` (required, `string`): What it goes through, for screen readers.
- `header` (`content`): What goes at the top.
- `edge` (`"start" | "end"`, default `"start"`): Side of the page.
- `open` (`boolean`): With it, the drawer opens over the page and closes. Without it, it is always part of the page.

In Vue, also: `v-model`, `v-model:open`.

### `<NavDrawerItem>`

A place in a `NavDrawer`. Its name goes inside.

- `icon` (`content`): Its icon.
- `trailing` (`content`): What goes at the end: a number or a short text.
- `current` (`boolean`): It is where the user is.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<NavDrawerGroup>`

Places of a `NavDrawer` that open and close together.

- `summary` (required, `content`): What always shows.

### `<DrawerContainer>`

A screen with a drawer that sits beside the content where there is room, and over it where there is not.

- `drawer` (required, `content`): The `NavDrawer`, without its `open`: the container is what opens it and closes it.
- `mode` (`"auto" | "side" | "push" | "over"`): Beside the content, pushing it or over it. By default, `auto`, which chooses by the room there is.
- `breakpoint` (`number`): Width from which `auto` puts it beside the content, in pixels. By default, 840.
- `open` (`boolean`): Whether the drawer is open. Without it, it opens by itself where it does not cover the content.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): The drawer has opened or closed: `detail` says whether it is `open`.

In Vue, also: `v-model`, `v-model:open`.

## Classes and attributes

- `.mn-nav-drawer` (`class`): The panel. It goes in a `<nav>` or, if it opens over the page, in a `<dialog>`.
- `data-mn-edge` (`"start" | "end"`, default `"start"`): On `.mn-nav-drawer`. Side it is on.
- `.mn-nav-drawer-header` (`class`): At the very top: the title and, if needed, a button.
- `.mn-nav-drawer-item` (`class`): Each section, in an `<a>` or a `<button>`. The current one has `aria-current="page"`.
- `.mn-nav-drawer-section` (`class`): The sections of a group, inside a `<details>`.
- `--mn-density` (`number`, default `0`): On `.mn-nav-drawer`. With -2, the rows are 48px tall instead of 56.
- `.mn-drawer-container` (`class`): The panel and, next to it, a single element with all the content.
- `data-mn-mode` (`"side" | "push" | "over" | "auto"`, default `"auto"`): On `.mn-drawer-container`. The panel sits beside the content, pushes it or covers it. `auto` puts it beside if it fits and, if not, over it.
- `data-mn-breakpoint` (`number`, default `840`): On `.mn-drawer-container`. Pixels from which `auto` puts it beside.
- `data-mn-open` (`boolean`): On `.mn-drawer-container`. It starts open. Without it, `auto` opens it where it does not cover the content.

## JavaScript

- `enhanceDrawerContainer(el, options?)` (`DrawerContainerHandle`): Options: `mode`, `breakpoint`, `open` and `onOpenChange`. Returns how to undo it, with `open()`, `close()` and `toggle()`.

## Events

- `openchange` (`CustomEvent<OpenDetail>`): On `.mn-drawer-container`. The panel has opened or closed: `{ open }`. It does not bubble.
- `cancel`, `close` (`Event`): On the panel that is a `<dialog>`. It is about to close, and it has closed.

## Notes

- A button with `commandfor` and `command="--toggle"`, `"--open"` or `"--close"` works the panel and says whether it is open.
- If the window gets narrower, the panel closes instead of staying over the content.
- For folders inside folders, put an `.mn-tree` in the panel: it is on the Breadcrumb & stepper page. If you load the styles in parts, it is in `extras.min.css`.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through each section and the titles that unfold. |
| `Enter` | Goes to the section. |
| `Enter / Space` | On the title of a group, opens it and closes it. |
| `Escape` | Closes the panel if it covers the content. |

- On opening over the content, the focus goes to the current section; in a `<dialog>`, to the first thing of the panel. On closing, it goes back to the button.
- While it is closed, neither Tab nor a screen reader enters it.
- Every row is 48px tall or more, in the compact version too.
- The current section stands out by its background; with high contrast, by the highlight color of the system.
- With prefers-reduced-motion, the panel appears and goes away without sliding.
- Give the panel an `aria-label`: when a page has more than one navigation, it tells them apart.
- A number at the end of the row is read as it is: “My files 24”. If that is not clear, write the whole name in the `aria-label` of the row.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Panel | `.mn-nav-drawer` | 360px | Or 86% of the window, whichever is less |
| Inside | `padding` | 16px 12px 28px | - |
| Corners | `--mn-shape-lg` | 16px | Only on the side of the content |
| Header | `.mn-nav-drawer-header` | 56px | - |
| Row | `.mn-nav-drawer-item` | 56px | 48px with `--mn-density`: -2 |
| Inside the row | `padding-inline` | 16px 24px | And 12px between the icon and the name |
| Icon | `.mn-nav-drawer-item > svg` | 24px | - |
| Title of a group | `summary` | 48px | - |
| Beside the content | `data-mn-breakpoint` | 840px | Narrower, over it |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Panel | `--mn-color-surface-container-low` | color | With a 1px line, `--mn-color-outline-variant` |
| Section | `--mn-color-on-surface-variant` | color | - |
| Current section | `--mn-color-secondary-container` | color | Text in `--mn-color-on-secondary-container` |
| Shadow of the panel | `--mn-elevation-1` | shadow | Over the page. Over the content, `--mn-elevation-3` |
| What stays under it | `--mn-color-scrim` | 32% | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Closed | `[data-mn-mode="over"]:not([data-mn-open])` | display: none; inert | - |
| Open over the page | `dialog.mn-nav-drawer[open]` | 373ms to come in | 121ms to leave |
| Hovered and pressed | `:hover / :active` | 8% / 10% | Of the color of the text |
| With the focus | `:focus-visible` | 3px | Inside the row |
| Section that cannot be opened | `[aria-disabled="true"]` | 38% | - |
| High contrast | `forced-colors` | border | The current section takes the selection color of the system |
