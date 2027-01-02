# Progress & loading

Lines and rings that fill up, and a shape that keeps changing during a wait.

A progress indicator shows how much of a task is left, or simply that something is underway.

- Two variants: line and ring.
- Flat or wavy, thin or thick.
- With exact progress, or just as a sign that something is underway.
- For short waits, a loading indicator that moves through seven shapes.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/progress.min.css`.

## Use

The class says which one it is, and `data-mn-value` how much is done. Without a value, the wait has no known end.

**Web Component**

```html
<mn-progress value="40" aria-label="Album backup"></mn-progress>

<!-- As a ring, wavy, and with the percentage -->
<mn-progress
  variant="circular"
  value="40"
  wavy
  show-value
  aria-label="Album backup"
></mn-progress>

<!-- Nobody knows how much is left -->
<mn-progress aria-label="Looking for photos"></mn-progress>

<!-- For short waits -->
<mn-loading-indicator label="Opening the photo"></mn-loading-indicator>
```

**HTML**

```html
<!-- mn-progress, -wavy, -circular, or -circular-wavy -->
<div class="mn-progress" data-mn-value="40" aria-label="Album backup"></div>

<!-- Nobody knows how much is left -->
<div class="mn-progress" aria-label="Looking for photos"></div>

<!-- For short waits -->
<div class="mn-loading-indicator" aria-label="Opening the photo"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceProgress } from '@moni-labs/ui';

// For any of the four classes
const bar = document.querySelector<HTMLElement>('.mn-progress')!;
const stop = enhanceProgress(bar);

bar.dataset.mnValue = '80'; // how much is done
delete bar.dataset.mnValue; // no longer known

stop(); // when it leaves the page
```

## Examples

### Variants

The line runs across the whole card; the ring fits in a row or a button.

```html
<!-- Line -->
<div class="mn-progress" data-mn-value="72" aria-label="Map download"></div>

<!-- Ring -->
<div class="mn-progress-circular" data-mn-value="60" aria-label="Episode 12 download"></div>
```

### Shape

Flat to stay in the background; wavy to liven up a wait people are watching.

```html
<!-- Flat -->
<div class="mn-progress" data-mn-value="60"></div>
<div class="mn-progress-circular" data-mn-value="60"></div>

<!-- Wavy -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>
```

### Thickness

Two thicknesses for all of them, flat ones included.

```html
<!-- Thin -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>

<!-- Thick -->
<div class="mn-progress-wavy" data-mn-value="60" data-mn-thick></div>
<div class="mn-progress-circular-wavy" data-mn-value="60" data-mn-thick></div>
```

### Types

Show the progress if you know it; if you don’t, movement is enough.

```html
<!-- Determinate -->
<div class="mn-progress-wavy" data-mn-value="60"></div>
<div class="mn-progress-circular-wavy" data-mn-value="60"></div>

<!-- Indeterminate: without a value -->
<div class="mn-progress-wavy"></div>
<div class="mn-progress-circular-wavy"></div>
```

### Percentage

A figure helps people decide whether to wait. In a video, the pale band is what’s already downloaded.

```html
<!-- With the figure -->
<div class="mn-progress-wavy" data-mn-value="74" data-mn-show-value></div>
<div class="mn-progress-circular-wavy" data-mn-value="74" data-mn-thick data-mn-show-value></div>

<!-- With buffer: seconds played, downloaded, and in total -->
<div class="mn-progress" data-mn-value="84" data-mn-buffered="163" data-mn-max="220"></div>
```

### Try it

Move the progress and change the traits: the line and the ring keep pace.

```html
<mn-progress value="62" wavy thick show-value aria-label="Album backup"></mn-progress>

<mn-progress
  variant="circular"
  value="62"
  wavy
  thick
  show-value
  aria-label="Album backup"
></mn-progress>
```

### Loading indicator

For waits under five seconds, when there’s no need to know how much is left.

```html
<!-- Uncontained -->
<div class="mn-loading-indicator" aria-label="Preparing the album"></div>

<!-- Contained -->
<div class="mn-loading-indicator" data-mn-contained aria-label="Opening the photo"></div>
```

### Seven shapes

The loading indicator spins and moves from one to the next while the wait lasts. They can also be used on their own.

```html
<!-- soft-burst, cookie-9, pentagon, pill, sunny, cookie-4, or oval -->
<span class="mn-shape" data-mn-shape="soft-burst"></span>
```

### In context

Refresh the albums, download the photos, or save the changes: each wait shows up where it happens.

```html
<!-- Over the list -->
<div class="mn-loading-indicator" data-mn-contained aria-label="Checking for updates"></div>

<!-- In a button, with progress -->
<button class="mn-button" data-mn-variant="tonal">
  <span class="mn-progress-circular" data-mn-value="40"></span>
  Downloading…
</button>

<!-- In a button, with unknown progress -->
<button class="mn-button" aria-busy="true">Saving…</button>
```

### Determinate indicator

With a value, the shape morphs from circle to burst while rotating 180°. Move the slider to try it.

```html
<mn-loading-indicator value="65" label="Preparing album"></mn-loading-indicator>

<div class="mn-loading-indicator" data-mn-contained data-mn-value="65" aria-label="Preparing album"></div>
```

### Pull to refresh

Drag the list down to pull out the indicator and refresh the albums.

```html
<div class="mn-pull-to-refresh" id="albums">
  <div class="mn-list" data-mn-variant="segmented">...</div>
</div>

<script type="module">
  import { enhancePullToRefresh } from '@moni-labs/ui';

  const pull = enhancePullToRefresh(document.querySelector('#albums'), {
    onRefresh: async () => {
      await loadAlbums();
      pull.setRefreshing(false);
    },
  });
</script>
```

### Follow an upload

Start without a value and give it one as soon as you know. The percentage and what a screen reader hears follow it.

```ts
const bar = document.querySelector('mn-progress')!;
const request = new XMLHttpRequest();

request.upload.addEventListener('progress', ({ loaded, total }) => {
  bar.max = total;
  bar.value = loaded;
});
request.open('POST', '/photos');
request.send(photo);
```

### Another scale

The value goes from 0 to 100. With another maximum you can count files, seconds, or megabytes.

```html
<div class="mn-progress" data-mn-value="3" data-mn-max="12" aria-label="Photos"></div>

<mn-progress value="3" max="12" aria-label="Photos"></mn-progress>
```

### Only if it takes a while

Under 200ms there’s no need for it: a flicker distracts more than it helps.

```ts
async function refresh(list: HTMLElement, loading: HTMLElement) {
  const wait = setTimeout(() => (loading.hidden = false), 200);
  list.setAttribute('aria-busy', 'true');

  await loadAlbums();

  clearTimeout(wait);
  loading.hidden = true;
  list.removeAttribute('aria-busy');
}
```

### In a button

It takes the place of the icon, in the color of the text. If you don’t know the progress, `aria-busy` is enough.

```html
<button class="mn-button">
  <mn-progress variant="circular" value="40"></mn-progress>
  Downloading…
</button>

<button class="mn-button" aria-busy="true">Saving…</button>
```

### Something inside the ring

Whatever you put inside stays in the center.

```html
<div class="mn-progress-circular" data-mn-value="60" aria-label="Episode download">
  <svg>...</svg>
</div>
```

### Another size and another color

The ring and the loading indicator go from 24 to 240px, and everything they draw grows with them.

```css
.backup {
  --mn-progress-size: 120px;
  --mn-color-primary: var(--mn-color-tertiary);
  --mn-color-secondary-container: var(--mn-color-tertiary-container);
}
.opening {
  --mn-loading-indicator-size: 96px;
}
```

### Without JavaScript

Written in full, they come from the server already drawn: the flat ones with their progress, and the loading one in motion.

```html
<!-- The line -->
<div class="mn-progress" role="progressbar" aria-valuenow="72" aria-label="Map download"
     style="--mn-progress-value: 0.72">
  <div class="mn-progress-active"></div>
  <div class="mn-progress-track"></div>
</div>

<!-- The ring -->
<div class="mn-progress-circular" role="progressbar" aria-valuenow="72" aria-label="Map download"
     style="--mn-progress-value: 0.72">
  <svg class="mn-progress-ring" aria-hidden="true"><circle /><circle /></svg>
</div>

<!-- The loading indicator -->
<div class="mn-loading-indicator" role="progressbar" aria-label="Opening the photo">
  <span class="mn-loading-indicator-shape"></span>
</div>
```

### In React

Until `uploaded` arrives, the line moves without a value.

```tsx
import { LoadingIndicator, Progress } from '@moni-labs/ui-react';

interface Props {
  photos?: File[];
  uploaded?: number;
}

export function Upload({ photos, uploaded }: Props) {
  if (!photos) return <LoadingIndicator label="Opening the album" />;
  return (
    <Progress
      value={uploaded}
      max={photos.length}
      wavy
      showValue
      aria-label="Uploaded photos"
    />
  );
}
```

### In Vue

The same: without a value, it moves until the first one arrives.

```vue
<script setup lang="ts">
import { LoadingIndicator, Progress } from '@moni-labs/ui-vue';

defineProps<{ photos?: File[]; uploaded?: number }>();
</script>

<template>
  <LoadingIndicator v-if="!photos" label="Opening the album" />
  <Progress
    v-else
    :value="uploaded"
    :max="photos.length"
    wavy
    show-value
    aria-label="Uploaded photos"
  />
</template>
```

### Pull to refresh

With `enhancePullToRefresh()`, the gesture pulls out the contained indicator and calls `onRefresh`. Call `setRefreshing(false)` when done.

```ts
import { enhancePullToRefresh } from '@moni-labs/ui';

const feed = document.querySelector<HTMLElement>('#albums')!;
const pull = enhancePullToRefresh(feed, {
  threshold: 80,
  onRefresh: async () => {
    await loadAlbums();
    pull.setRefreshing(false);
  },
});
```

## Custom elements

### `<mn-progress>`

A line or a ring that fills up, flat or wavy.

- `value` (`number`): How much is done. Without it, the wait has no known end.
- `max` (`number`, default `100`): Value at which it is full.
- `buffered` (`number`): What is ready beyond the value, like the part of a video already downloaded. Only in the flat line.
- `variant` (`"linear" | "circular"`, default `"linear"`): A line, or a ring.
- `wavy` (`boolean`): Draws the full part as a wave.
- `indeterminate` (`boolean`): Keeps moving, for waits with no known end.
- `thick` (`boolean`): A thicker line: 8 px instead of 4.
- `size` (`string`): How wide the ring is, from 24 to 240 px: any CSS length. What it draws grows with it. The line takes all the width it is given.
- `show-value` (`boolean`): Writes the percentage.

### `<mn-loading-indicator>`

A shape that keeps changing during short waits, or morphs with `value`.

- `contained` (`boolean`): Inside a tinted circle.
- `value` (`number`): Determinate progress (`0` to `max`). Omit for indeterminate morphing.
- `max` (`number`, default `100`): Value at which determinate progress is complete.
- `size` (`string`): How wide it is, from 24 to 240 px: any CSS length.
- `label` (`string`): Text for screen readers. By default, the one of the language in use.

## React and Vue

### `<Progress>`

A line or a ring that fills up, flat or wavy.

- `value` (`number`): How much is done. Without it, the wait has no known end.
- `max` (`number`, default `100`): Value at which it is full.
- `buffered` (`number`): What is ready beyond the value, like the part of a video already downloaded. Only in the flat line.
- `variant` (`"linear" | "circular"`, default `"linear"`): A line, or a ring.
- `wavy` (`boolean`): Draws the full part as a wave.
- `indeterminate` (`boolean`): Keeps moving, for waits with no known end.
- `thick` (`boolean`): A thicker line: 8 px instead of 4.
- `size` (`string`): How wide the ring is, from 24 to 240 px: any CSS length. What it draws grows with it. The line takes all the width it is given.
- `showValue` (`boolean`): Writes the percentage.

### `<LoadingIndicator>`

A shape that keeps changing during short waits.

- `contained` (`boolean`): Inside a tinted circle.
- `value` (`number`): Determinate progress (`0` to `max`). Omit for indeterminate morphing.
- `max` (`number`, default `100`): Value at which determinate progress is complete.
- `size` (`string`): How wide it is, from 24 to 240 px: any CSS length.
- `label` (`string`): Text for screen readers. By default, the one of the language in use.

### `<PullToRefresh>`

Pulls down a contained loading indicator from the top to refresh content.

- `refreshing` (`boolean`): Whether a refresh is currently active.
- `threshold` (`number`, default `80`): Adjusted pull distance (px) before refreshing starts.
- `disabled` (`boolean`): Disables the pull gesture.
- `scrollTarget` (`string`): `id` of the scrollable element inside. By default, the container itself.
- `onRefresh` (event, `(event: ElementEvent<HTMLElement>) => void`): Fired when the user releases past `threshold`.

## Classes and attributes

- `.mn-progress`, `.mn-progress-wavy` (`class`): The line, flat or wavy. Its name goes in `aria-label`.
- `.mn-progress-circular`, `.mn-progress-circular-wavy` (`class`): The ring, flat or wavy. Whatever you put inside stays in the center.
- `data-mn-value` (`number`): How much is done. Without it, the wait has no known end.
- `data-mn-max` (`number`, default `100`): The value at which it’s full.
- `data-mn-buffered` (`number`): On `.mn-progress`. What’s ready beyond the value, like the downloaded part of a video.
- `data-mn-indeterminate` (`boolean`): It keeps moving, even if it has a value.
- `data-mn-thick` (`boolean`): 8px thick instead of 4.
- `data-mn-show-value` (`boolean`): Writes the percentage, below the line or inside the ring.
- `--mn-progress-size` (`length`, default `40px`): How wide the ring is, from 24 to 240px. In a button, as wide as its icon.
- `--mn-progress-value` (`number`): From 0 to 1. Draws the flat ones without JavaScript.
- `.mn-loading-indicator` (`class`): The loading indicator. Without `aria-label`, it says “Loading”.
- `data-mn-contained` (`boolean`): On `.mn-loading-indicator`. Inside a tinted circle.
- `--mn-loading-indicator-size` (`length`, default `48px`): How wide the loading indicator is, from 24 to 240px. In a button, as wide as its icon.
- `.mn-loading-indicator-shape` (`class`): The shape that changes. Write it yourself if the page doesn’t use JavaScript.
- `.mn-pull-to-refresh` (`class`): Container that pulls down a loading indicator from the top to refresh content.
- `data-mn-refreshing` (`boolean`): On `.mn-pull-to-refresh`. Keeps the indicator visible while refreshing.
- `data-mn-threshold` (`number`, default `80`): On `.mn-pull-to-refresh`. Adjusted pull distance in pixels before triggering a refresh.
- `data-mn-disabled` (`boolean`): On `.mn-pull-to-refresh`. Disables the pull-to-refresh gesture.
- `.mn-progress-active`, `.mn-progress-track`, `.mn-progress-ring` (`class`): The progress and the track of the line, and the drawing of the ring. They’re also created on their own; write them yourself if the page doesn’t use JavaScript.

## JavaScript

- `enhanceProgress(el, options?)` (`() => void`): For the line and the ring, flat or wavy. It draws what’s missing inside and follows the value. Returns how to remove it.
- `enhanceLoadingIndicator(el, options?)` (`LoadingIndicatorHandle`): Options: `value` and `max`. Adds the shape and the name, and drives determinate morphing. Returns how to remove it, with `getValue()` and `setValue(value)`.
- `enhancePullToRefresh(el, options?)` (`PullToRefreshHandle`): Options: `threshold`, `refreshing`, `disabled`, `scrollTarget` and `onRefresh`. Returns how to remove it, with `isRefreshing()` and `setRefreshing(on)`.

## Notes

- The line takes all the width it has. Give it at least 40px.
- In languages read from right to left, the line fills up the other way, except in Hebrew, as Material asks. Rings don’t change.
- If you import the CSS by component: progress.min.css. Buttons with `aria-busy` need it too.

## Accessibility

| Key | What it does |
| --- | --- |
| `None` | They only inform: there’s nothing to press. |

- They don’t take the focus: the Tab key goes past them.
- The progress has at least 3:1 contrast with the background.
- The end dot marks where the line ends when the track barely stands out from the background.
- With prefers-reduced-motion, nothing moves: the waves stay still, and the loading indicator keeps its first shape. Waits with no known end fade out and back every 2 s, so that they don’t look stuck.
- Say what’s loading: “Opening the album” helps more than “Loading”.
- Mark the area being updated with `aria-busy="true"`, and remove it when it’s done.
- Announce the result in a text with `role="status"`: people who can’t see the screen don’t notice that the indicator has gone.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Thickness | `data-mn-thick` | 4px | Thick, 8px |
| Height with the wave | `.mn-progress-wavy` | 10px | Thick, 14px |
| Width of the line | `inline-size` | 40px | At least. By default, all there is |
| Ring | `--mn-progress-size` | 40px | Thick, 44px. Wavy, 48 and 52px. With the percentage, 56 and 64px |
| Between the progress and the track | `.mn-progress-track` | 4px | In rings it grows with them, like the thickness |
| End dot | `.mn-progress-track` | 4px | Only when it’s known how much is left |
| Loading indicator | `--mn-loading-indicator-size` | 48px | The shape grows with it |
| Percentage | `data-mn-show-value` | 12px | In a ring, 11px, or a fifth of its size if it’s large |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Progress and end dot | `--mn-color-primary` | color | In a button, the one of its text |
| Track | `--mn-color-secondary-container` | color | Inside a button, the ring has none |
| Buffer | `--mn-color-primary` | 26% | Over the track |
| Percentage | `--mn-color-on-surface` | color | - |
| Loading indicator | `--mn-color-primary` | color | - |
| Contained | `--mn-color-primary-container / --mn-color-on-primary-container` | background / shape | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Another value arrives | `--mn-motion-spatial-default` | 373 ms | The progress grows little by little |
| With a wave | `.mn-progress-wavy` | 1 s | How long each wave takes to go by. At the start and at the end, the line flattens |
| Line with no known end | `data-mn-indeterminate` | 1.75 s | How long each pass takes |
| Ring with no known end | `data-mn-indeterminate` | 6 s | While it turns, it grows from 10% to 87% and back |
| Loading indicator | `.mn-loading-indicator` | 650 ms | How long each shape lasts. As it changes, it makes a quarter turn |
| High contrast | `forced-colors` | color | The progress uses the highlight color of the system, and the track gets a border |
