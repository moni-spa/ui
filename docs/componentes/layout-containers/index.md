# Layouts

One screen that shares out its content according to the width it has.

Layouts divide content into panes that adapt to the space available, from phone to desktop.

- Three layouts: list and detail, supporting pane and feed.
- Where two panes fit, both show; where they do not, one at a time.
- A divider lets people share out the space as they like.
- The header and the actions stay in view while the content scrolls.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/base.min.css`.

## Use

The shell and the layouts are CSS only. The panes, the strip that slides and the drawer work with `enhanceAll()`.

**Shell**

```html
<div class="mn-shell">
  <nav class="mn-nav-rail" aria-label="Sections">...</nav>
  <header class="mn-app-bar">...</header>
  <main>
    <!-- "list-detail", "supporting-pane", "three-pane" or "feed" -->
    <div class="mn-scaffold" data-mn-layout="list-detail">
      <section aria-label="List">...</section>
      <section aria-label="Detail">...</section>
    </div>
  </main>
  <nav class="mn-nav-bar" aria-label="Sections">...</nav>
</div>
```

**Panes**

```html
<div class="mn-split-pane" data-mn-value="40" data-mn-detents="30 50 70">
  <section aria-label="List">...</section>
  <div class="mn-drag-handle" aria-label="Resize panes"></div>
  <section aria-label="Detail">...</section>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Strip that slides**

```html
<div class="mn-slide-group" role="group" aria-label="Folders">
  <div class="mn-slide-group-track">
    <button type="button" class="mn-chip" aria-pressed="true">All</button>
    <button type="button" class="mn-chip" aria-pressed="false">Travel</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Drawer**

```html
<div class="mn-drawer-container" id="mail">
  <nav class="mn-nav-drawer" aria-label="Sections">...</nav>
  <div>
    <button type="button" class="mn-button" commandfor="mail" command="--toggle">Sections</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceDrawerContainer, enhanceSplitPane } from '@moni-labs/ui';

const mail = document.querySelector<HTMLElement>('.mn-split-pane')!;
const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

const panes = enhanceSplitPane(mail, {
  value: 40,
  detents: [30, 50, 70],
  onSizeChange: ({ value, moving }) => console.log(value, moving),
});
panes.setValue(30);

const drawer = enhanceDrawerContainer(app, {
  onOpenChange: ({ open }) => console.log(open),
});
drawer.toggle(); // also open() and close()
```

## Examples

### Layout

Pick a layout and change the window width: navigation and panes rearrange themselves.

```html
<div class="mn-shell">
  <nav class="mn-nav-rail">...</nav>
  <main>
    <!-- "list-detail", "supporting-pane" or "feed" -->
    <div class="mn-scaffold" data-mn-layout="list-detail">
      <section>...</section>
      <section>...</section>
    </div>
  </main>
  <nav class="mn-nav-bar">...</nav>
</div>
```

### Panes

Drag the divider, or use the arrow keys, to give more room to the photo or to the note.

```html
<div class="mn-split-pane" data-mn-detents="50">
  <section>...</section>
  <div class="mn-drag-handle" aria-label="Resize panes"></div>
  <section>...</section>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

### Sliding filters

Pick a folder. If they do not all fit, the arrows lead to the rest.

```html
<div class="mn-slide-group" role="group" aria-label="Folders"
     data-mn-prev-label="Previous folders" data-mn-next-label="More folders">
  <div class="mn-slide-group-track">
    <button type="button" class="mn-chip" aria-pressed="true">All</button>
    <button type="button" class="mn-chip" aria-pressed="false">Travel</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

### Fixed header and footer

Scroll the recipe and tick what you have: the count and the button never leave the screen.

```html
<section style="display: flex; flex-direction: column; block-size: 100%">
  <header>...</header>
  <div tabindex="0" role="region" aria-label="Recipe" style="flex: 1 1 auto; min-block-size: 0; overflow-y: auto">
    <div class="mn-scroll-fade-top"></div>
    ...
    <div class="mn-scroll-fade-bottom"></div>
  </div>
  <footer>...</footer>
</section>
```

### Scrollbar

Scroll the list or drag the side thumb: it shows while moving and fades out when idle.

```html
<div class="mn-scrollbar" style="block-size: 260px">
  <div class="mn-list" data-mn-variant="segmented">...</div>
</div>

<!-- Always visible -->
<div class="mn-scrollbar" data-mn-fade="false" style="block-size: 260px">...</div>
```

### Remember how the panes were split

`sizechange` tells while the divider is dragged and when it is released. Save the value when `moving` is `false`.

```ts
import { enhanceSplitPane } from '@moni-labs/ui';

const mail = document.querySelector<HTMLElement>('.mn-split-pane')!;

enhanceSplitPane(mail, {
  value: Number(localStorage.getItem('panes') ?? 40),
  detents: [0, 30, 50],
  onSizeChange: ({ value, moving }) => {
    if (!moving) localStorage.setItem('panes', String(value));
  },
});
```

### Change something with the width of the window

The layouts change columns on their own. For the rest, `observeWindowSizeClass()` tells the class of the window at first and every time it changes. Here, the filters start folded on a phone.

```ts
import { observeWindowSizeClass } from '@moni-labs/ui';

const filters = document.querySelector<HTMLDetailsElement>('#filters')!;

const stop = observeWindowSizeClass((size) => {
  filters.open = size !== 'compact';
});
```

### Drawer with a fixed header and footer

Only the content scrolls: its box needs `min-block-size: 0` to be able to shrink.

```html
<div class="mn-drawer-container" id="mail" style="block-size: 100dvh">
  <nav class="mn-nav-drawer" aria-label="Sections">...</nav>
  <div style="display: flex; flex-direction: column; min-block-size: 0">
    <header class="mn-app-bar">
      <button type="button" class="mn-button mn-icon-button" commandfor="mail"
              command="--toggle" aria-label="Sections"><svg>...</svg></button>
      <h1 class="mn-app-bar-title">Mail</h1>
    </header>
    <main style="flex: 1 1 auto; min-block-size: 0; overflow-y: auto">
      <div class="mn-scroll-fade-top"></div>
      ...
      <div class="mn-scroll-fade-bottom"></div>
    </main>
    <footer>...</footer>
  </div>
</div>
```

### Interactive scrollbar

`enhanceScrollbar()` draws the overlay thumb and lets people drag it or click anywhere on the track.

```ts
import { enhanceScrollbar } from '@moni-labs/ui';

const box = document.querySelector<HTMLElement>('.mn-scrollbar')!;
const sb = enhanceScrollbar(box, { fadeDelay: 400 });
sb.update(); // if content changes
```

### In React

```tsx
import { SplitPane } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Mail() {
  const [size, setSize] = useState(40);

  return (
    <SplitPane
      label="Resize panes"
      value={size}
      detents={[30, 50, 70]}
      onSizeChange={(event) => setSize(event.detail.value)}
      start={<section aria-label="List">...</section>}
      end={<section aria-label="Detail">...</section>}
    />
  );
}
```

### In Vue

The drawer goes in its `slot`; the rest is the content.

```vue
<script setup lang="ts">
import { Button, DrawerContainer, NavDrawer, NavDrawerItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <DrawerContainer v-model:open="open">
    <template #drawer>
      <NavDrawer label="Sections">
        <NavDrawerItem href="/inbox" current>Inbox</NavDrawerItem>
        <NavDrawerItem href="/sent">Sent</NavDrawerItem>
      </NavDrawer>
    </template>
    <Button variant="text" @click="open = !open">Sections</Button>
  </DrawerContainer>
</template>
```

## React and Vue

### `<SplitPane>`

Two panes with a divider that can be dragged.

- `start` (required, `content`): The first pane.
- `end` (required, `content`): The second one.
- `label` (`string`): What the divider does, for screen readers.
- `value`, `defaultValue` (`number`): Part of the room that the first pane takes, in percent.
- `min` (`number`): The least that the first pane can take, in percent.
- `max` (`number`): The most that the first pane can take, in percent.
- `detents` (`readonly number[]`): Places where the divider settles when it is let go near them, in percent: `[30, 50, 70]`.
- `orientation` (`"horizontal" | "vertical" | "auto"`): One pane beside the other or, with `vertical`, over it. By default, `auto`: over it when it is narrower than `breakpoint`.
- `breakpoint` (`number`): In pixels. By default, 600.
- `onSizeChange` (event, `CustomEvent<SplitPaneDetail>`): The divider has moved: `detail` has `value`, and `moving` until it is let go.

In Vue, also: `v-model`, `v-model:value`.

### `<SlideGroup>`

A row that slides sideways, with an arrow at each end while there is more to see.

- `stepRatio` (`number`): Part of what is in view that each arrow slides. By default, 0.75.

### `<DrawerContainer>`

A screen with a drawer that sits beside the content where there is room, and over it where there is not.

- `drawer` (required, `content`): The `NavDrawer`, without its `open`: the container is what opens it and closes it.
- `mode` (`"auto" | "side" | "push" | "over"`): Beside the content, pushing it or over it. By default, `auto`, which chooses by the room there is.
- `breakpoint` (`number`): Width from which `auto` puts it beside the content, in pixels. By default, 840.
- `open` (`boolean`): Whether the drawer is open. Without it, it opens by itself where it does not cover the content.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): The drawer has opened or closed: `detail` says whether it is `open`.

In Vue, also: `v-model`, `v-model:open`.

### `<Scrollbar>`

Scrollable container with a Material 3 interactive overlay scrollbar.

- `orientation` (`"horizontal" | "vertical"`, default `"vertical"`): Scroll axis.
- `fade` (`boolean`, default `"true"`): Auto-fades when idle.
- `fadeDelay` (`number`, default `400`): Idle delay in ms before fading out.
- `thumbMinLength` (`number`, default `24`): Minimum thumb length in px.

## Classes and attributes

- `.mn-shell` (`class`): Shell of the app. It puts the top bar, the rail, `main`, `aside`, `footer` and the bottom bar in their place.
- `data-mn-force` (`boolean`): On the rail, the drawer or the bottom bar of a `.mn-shell`. It always shows, however wide the shell is.
- `data-mn-edge` (`"end"`): On the rail or the drawer of a `.mn-shell`. It goes on the other side.
- `data-mn-slot` (`"top"`): On a child of `.mn-shell`. It goes over the header: a notice, for example.
- `.mn-scaffold` (`class`): Splits its children into columns according to the layout.
- `data-mn-layout` (`"list-detail" | "supporting-pane" | "three-pane" | "feed"`): On `.mn-scaffold`. One column under 840px; from there, two, or as many as fit in `feed`. `three-pane` has the third one from 1600px.
- `.mn-split-pane` (`class`): Two panes with a `.mn-drag-handle` between them.
- `data-mn-value` (`number`, default `50`): On `.mn-split-pane`. Percent that the first pane takes. At 0 or 100, one of the two is put away.
- `data-mn-min`, `data-mn-max` (`number`, default `0 / 100`): On `.mn-split-pane`. The least and the most that the first pane can take.
- `data-mn-detents` (`list`): On `.mn-split-pane`. Places where it stays when released near them: `"30 50 70"`.
- `data-mn-orientation` (`"horizontal" | "vertical" | "auto"`, default `"auto"`): On `.mn-split-pane`. Side by side or one over the other. `auto` puts one over the other when they are narrower than `data-mn-breakpoint`.
- `data-mn-breakpoint` (`number`, default `600 / 840`): On `.mn-split-pane` and `.mn-drawer-container`. Pixels from which `auto` puts them side by side.
- `.mn-slide-group` (`class`): Row that slides, with its `.mn-slide-group-track` inside. The arrows only show when they are needed.
- `data-mn-step-ratio` (`number`, default `0.75`): On `.mn-slide-group`. Part of what is in view that each arrow moves.
- `data-mn-prev-label`, `data-mn-next-label` (`text`): On `.mn-slide-group`. What a screen reader says of each arrow.
- `.mn-drawer-container` (`class`): The content and its `.mn-nav-drawer`.
- `data-mn-mode` (`"side" | "push" | "over" | "auto"`, default `"auto"`): On `.mn-drawer-container`. The drawer sits beside the content, pushes it or covers it. `auto` puts it beside if it fits and, if not, over it.
- `data-mn-open` (`boolean`): On `.mn-drawer-container`. It starts open. Without it, `auto` opens it where it does not cover the content.
- `.mn-scroll-fade-top`, `.mn-scroll-fade-bottom` (`class`): At the start and at the end of a box that scrolls. They fade the edge where there is more to see.
- `.mn-scrollbar` (`class`): Scrollable container with an interactive overlay scrollbar.
- `data-mn-fade` (`boolean`, default `true`): On `.mn-scrollbar`. Auto-fades the scrollbar when idle; set `"false"` to keep it visible.
- `data-mn-fade-delay` (`number`, default `400`): On `.mn-scrollbar`. Idle delay in milliseconds before fading out.
- `data-mn-thumb-min-length` (`number`, default `24`): On `.mn-scrollbar`. Minimum thumb length in pixels.
- `data-mn-thumb-max-length-fraction` (`number`, default `0.9`): On `.mn-scrollbar`. Maximum fraction of the track that the thumb can occupy.
- `.mn-only-compact`, `.mn-only-medium`, `.mn-only-expanded`, `.mn-only-large`, `.mn-only-extra-large` (`class`): It only shows in that window class. With `hide` instead of `only`, in all the others.

## JavaScript

- `enhanceSplitPane(el, options?)` (`SplitPaneHandle`): Options: `value`, `min`, `max`, `detents`, `orientation`, `breakpoint` and `onSizeChange`. Returns how to undo it, with `getValue()` and `setValue(value)`.
- `enhanceSlideGroup(el, options?)` (`() => void`): Options: `stepRatio`, `prevLabel` and `nextLabel`. Returns how to undo it.
- `enhanceDrawerContainer(el, options?)` (`DrawerContainerHandle`): Options: `mode`, `breakpoint`, `open` and `onOpenChange`. Returns how to undo it, with `open()`, `close()` and `toggle()`.
- `enhanceScrollbar(el, options?)` (`ScrollbarHandle`): Options: `orientation`, `fade`, `fadeDelay`, `thumbMinLength` and `thumbMaxLengthFraction`. Returns how to undo it, with `update()`.
- `getWindowSizeClass(width)` (`WindowSizeClass`): The class of a width: `compact`, `medium`, `expanded`, `large` or `extra-large`.
- `observeWindowSizeClass(callback)` (`() => void`): Tells the class and the width of the window, at first and every time it moves into another class. Returns how to stop listening.

## Events

- `sizechange` (`CustomEvent<SplitPaneDetail>`): The panes have been split another way: `{ value, moving }`. `moving` is `false` once released. It does not bubble.
- `openchange` (`CustomEvent<OpenDetail>`): The drawer has opened or closed: `{ open }`. It does not bubble.

## Notes

- Window classes: `compact`, under 600px; `medium`, up to 839px; `expanded`, up to 1199px; `large`, up to 1599px, and `extra-large` from there on.
- A `.mn-scaffold` on its own looks at the width of the window; inside a `.mn-shell`, at that of the shell.
- A button with `commandfor` and `command="--toggle"`, `"--open"` or `"--close"` works the drawer and says whether it is open.
- If you load the styles in parts, the strip that slides is in `extras.min.css`; the rest, in `base.min.css`.

## Accessibility

| Key | What it does |
| --- | --- |
| `← / → / ↑ / ↓` | On the divider, moves 5%; with Shift, 10%. |
| `Home / End` | On the divider, takes it to one end. |
| `Enter` | On the divider, goes to the next of its `data-mn-detents`. |
| `Tab` | In the strip, goes through what it holds; what takes the focus slides into view. |
| `Escape` | Closes the drawer that covers the content. |

- A pane that is put away is `inert`: neither Tab nor a screen reader enters it.
- The arrows of the strip go away when everything fits. At an end they turn off, without losing the focus.
- The drawer that covers the content takes the focus and leaves the rest `inert`. When it closes, the focus goes back to where it was.
- The divider can be touched across 48px, although the bar is 4 wide.
- Under 840px there is a single column: with the page at 400% it reads without scrolling sideways.
- With prefers-reduced-motion, the panes, the drawer and the strip change place without sliding.
- Say what the divider does in its `aria-label`: “Resize panes”.
- A box that scrolls and holds nothing that takes the focus needs `tabindex="0"`, `role="region"` and a name: that way it also moves with the keyboard.
- Give a name to each `<nav>` and each `<aside>` when there is more than one on the screen.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Rail or bottom bar | `.mn-shell` | 600px | By the width of the shell, not of the window |
| Margins of main | `.mn-shell > main` | 16px / 24px | At the sides, 24px from 600px |
| Between panes | `.mn-scaffold` | 16px / 24px | 24px from 840px |
| list-detail | `≥ 840px` | 280–360px + the rest | The list, from 320 to 412px from 1200px |
| supporting-pane | `≥ 840px` | the rest + 336–380px | - |
| three-pane | `≥ 1600px` | 280–360px + the rest + 280–360px | Two panes from 840px |
| feed | `≥ 840px` | columns of 280px or more | - |
| Divider | `.mn-drag-handle` | 4×48px | It takes 24px and can be touched across 48px |
| The least a pane measures | `.mn-split-pane` | 200px or 25% | Whichever is less. One over the other, 120px or 25% |
| Drawer | `.mn-drawer-container` | 360px | Beside the content from 840px; narrower, over it |
| Edge that fades | `.mn-scroll-fade-top` | 32px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Shell | `--mn-color-surface` | color | Text in `--mn-color-on-surface` |
| Divider | `--mn-color-outline` | color | In use, `--mn-color-on-surface` |
| What the drawer covers | `--mn-color-scrim` | 32% | - |
| Edge that fades | `--mn-color-surface` | color | Change it if the box has another background |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Divider in use | `:hover / :focus-visible / [data-mn-dragging]` | 12×52px | With 12px corners |
| Pane put away | `[data-mn-collapsed="start" \| "end"]` | 0px, inert | With the value at 2 or less, or at 98 or more |
| One over the other | `[data-mn-orientation="vertical"]` | 1 column | With auto, when they are narrower than 600px |
| Arrows of the strip | `[hidden] / [aria-disabled]` | — | None if everything fits; off at an end |
| High contrast | `forced-colors` | color | While it is used, the divider takes the selection color of the system |
