# Sliders

A bar to raise or lower a value, like brightness or volume, and see the change while dragging.

A slider sets a value by dragging. The change shows while you move it, with nothing to confirm.

- The value changes while dragging, with a finger, the mouse, or the arrow keys.
- It can start at the edge, at the center, or mark a stretch between two points.
- There are five thicknesses; from medium up, an icon fits inside.
- It also works as a playback bar, with a wave that moves.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/controls.min.css`.

## Use

One tag for every type. It goes in a form with its name, like a control of the browser.

**Web Component**

```html
<mn-slider name="volume" value="70" size="l" icon="volume-up" label="Volume"></mn-slider>

<mn-slider name="price" mode="range" value-start="20" value-end="75" step="5" ticks label="Price"></mn-slider>
```

**HTML**

```html
<div class="mn-slider">
  <input type="range" name="volume" value="70" aria-label="Volume" />
</div>

<div class="mn-slider" data-mn-name="price" data-mn-mode="range" data-mn-value-start="20" data-mn-value-end="75" aria-label="Price"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceSlider } from '@moni-labs/ui';

const price = enhanceSlider(priceSlider, {
  mode: 'range',
  valueStart: 20,
  valueEnd: 75,
  formatValue: (value) => `€${value}`,
  onChange: ({ start, end }) => search(start, end),
});

price.getValue(); // [20, 75]
price.setValue([30, 60]);
```

## Examples

### Types

Move each one and watch the photo: the bar fills up in a different way.

```html
<mn-slider value="40" label="Warmth"></mn-slider>

<mn-slider mode="centered" min="-50" max="50" value="15" label="Light"></mn-slider>

<mn-slider mode="range" value-start="10" value-end="90" label="Tones"></mn-slider>
```

### Sizes

The more the setting matters on the screen, the thicker the bar can be.

```html
<mn-slider size="xs" value="60" label="Light"></mn-slider>
<mn-slider size="s" value="60" label="Light"></mn-slider>
<mn-slider size="m" value="60" label="Light"></mn-slider>
<mn-slider size="l" value="60" label="Light"></mn-slider>
<mn-slider size="xl" value="60" label="Light"></mn-slider>
```

### Icon

The icon says what is being set. Lower a value to the minimum and it jumps across.

```html
<mn-slider value="72" size="l" icon="volume-up" label="Volume"></mn-slider>
<mn-slider value="6" size="l" icon="schedule" label="Minutes"></mn-slider>
```

### Steps

With marks, the value jumps from one to the next; without them, it runs free.

```html
<mn-slider value="80" min="10" max="100" label="Quality"></mn-slider>

<mn-slider value="75" min="25" max="100" step="25" ticks label="Size"></mn-slider>
```

### Color

The color goes with what is being set; when disabled, the value stays in view.

```html
<mn-slider value="64" label="Light"></mn-slider>
<mn-slider value="52" color="secondary" label="Light"></mn-slider>
<mn-slider value="72" color="tertiary" label="Light"></mn-slider>
<mn-slider value="88" color="error" label="Light"></mn-slider>
<mn-slider value="44" disabled label="Light"></mn-slider>
```

### Orientation

Upright it takes little width and fits beside the photo, like the zoom of a camera.

```html
<mn-slider orientation="vertical" value="20" label="Zoom" style="block-size: 196px"></mn-slider>
```

### Playback

Pause the song and the wave goes flat; drag it to jump to another moment.

```html
<audio id="song" src="song.mp3"></audio>

<mn-seekbar for="song" aria-label="Moment of the song"></mn-seekbar>
```

### Read the value

`input` arrives while dragging and `change`, on release.

```ts
volume.addEventListener('input', ({ detail }) => {
  audio.volume = detail.value / 100;
});

volume.addEventListener('change', ({ detail }) => save(detail.value));
```

### A range in a form

Each end is sent with its own name.

```html
<form action="/search">
  <mn-slider mode="range" name-start="from" name-end="to" max="500" value-start="80" value-end="240" label="Price"></mn-slider>
</form>

<!-- /search?from=80&to=240 -->
```

### A song

With `for`, the bar follows an `<audio>` or a `<video>` and moves it.

```html
<audio id="song" src="song.mp3"></audio>

<!-- With the Web Component -->
<mn-seekbar for="song" aria-label="Moment of the song"></mn-seekbar>

<!-- With HTML -->
<div class="mn-seekbar" data-mn-for="song" aria-label="Moment of the song"></div>
```

## Custom elements

### `<mn-slider>`

A value in a range, or the two ends of one. It fires `input` while it moves and `change` when it is released, both with a `SliderDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value` (`string`): Current value as text. In a range, `start/end`.
- `valueAsNumber` (property, `number`): Current value as a number. In a range, the upper end.
- `value-start` (`number`): Lower end of a range.
- `value-end` (`number`): Upper end of a range.
- `min` (`number`, default `0`): Lowest value.
- `max` (`number`, default `100`): Highest value.
- `step` (`number`, default `1`): Distance between two values.
- `mode` (`"standard" | "range" | "centered"`, default `"standard"`): Fills from the edge, between two handles, or from the center.
- `orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): Lying down or upright.
- `ticks` (`boolean`): Marks every step.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`): Thickness of the track.
- `color` (`"primary" | "secondary" | "tertiary" | "error"`): Color of the filled part.
- `icon` (`string`): Name of the icon inside the track, in the sizes `m`, `l` and `xl`.
- `label` (`string`): Text for screen readers.
- `formatValue` (property, `(value: number) => string`): How a value is written in the bubble, and what screen readers say: `(value) => value + ' €'`. Only in JavaScript.
- `name-start` (`string`): Name in the form of the lower end, when it is not `name`.
- `name-end` (`string`): Name in the form of the upper end, when it is not `name`.
- `input` (event, `CustomEvent<SliderDetail>`): The handle moves.
- `change` (event, `CustomEvent<SliderDetail>`): The handle has been released.

### `<mn-seekbar>`

How far a song or a video has played. It fires `input` while seeking and `change` on letting go, both with a `SeekbarDetail`.

- `value` (`number`, default `0`): Position, in seconds.
- `max` (`number`, default `180`): Length, in seconds.
- `buffered` (`number`): Part already downloaded, in seconds.
- `playing` (`boolean`): Without `for`, the wave moves while this is on.
- `color` (`"primary" | "secondary" | "tertiary" | "error"`): Color of the played part.
- `for` (`string`): `id` of the `<audio>` or `<video>` to follow and control.
- `input` (event, `CustomEvent<SeekbarDetail>`): The handle moves.
- `change` (event, `CustomEvent<SeekbarDetail>`): The handle has been released.

## React and Vue

### `<Slider>`

A value in a range. `onInput` hears it move, and `onChange` where it stays.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value`, `defaultValue` (`string | number`): Current value as text. In a range, `start/end`.
- `valueStart`, `defaultValueStart` (`number`): Lower end of a range.
- `valueEnd`, `defaultValueEnd` (`number`): Upper end of a range.
- `min` (`number`, default `0`): Lowest value.
- `max` (`number`, default `100`): Highest value.
- `step` (`number`, default `1`): Distance between two values.
- `mode` (`"standard" | "range" | "centered"`, default `"standard"`): Fills from the edge, between two handles, or from the center.
- `orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): Lying down or upright.
- `ticks` (`boolean`): Marks every step.
- `size` (`"xs" | "s" | "m" | "l" | "xl"`): Thickness of the track.
- `color` (`"primary" | "secondary" | "tertiary" | "error"`): Color of the filled part.
- `icon` (`string`): Name of the icon inside the track, in the sizes `m`, `l` and `xl`.
- `label` (`string`): Text for screen readers.
- `formatValue` (`(value: number) => string`): How a value is written in the bubble, and what screen readers say: `(value) => value + ' €'`. Only in JavaScript.
- `nameStart` (`string`): Name in the form of the lower end, when it is not `name`.
- `nameEnd` (`string`): Name in the form of the upper end, when it is not `name`.
- `onInput` (event, `CustomEvent<SliderDetail>`): The handle moves.
- `onChange` (event, `CustomEvent<SliderDetail>`): The handle has been released.

In Vue, also: `v-model`, `v-model:value`, `v-model:valueStart`, `v-model:valueEnd`.

### `<Seekbar>`

How far a song or a video has played.

- `value`, `defaultValue` (`number`, default `0`): Position, in seconds.
- `max` (`number`, default `180`): Length, in seconds.
- `buffered` (`number`): Part already downloaded, in seconds.
- `playing` (`boolean`): Without `for`, the wave moves while this is on.
- `color` (`"primary" | "secondary" | "tertiary" | "error"`): Color of the played part.
- `for` (`string`): `id` of the `<audio>` or `<video>` to follow and control.
- `onInput` (event, `CustomEvent<SeekbarDetail>`): The handle moves.
- `onChange` (event, `CustomEvent<SeekbarDetail>`): The handle has been released.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-slider` (`class`): A slider. With an `<input type="range">` in it, it uses its own: `name`, `value`, `min`, `max`, and `step`.
- `data-mn-value` (`number`, default `la mitad`): The value it starts with.
- `data-mn-value-start`, `data-mn-value-end` (`number`): In a range, both ends.
- `data-mn-min`, `data-mn-max` (`number`, default `0 / 100`): Where it starts and where it ends.
- `data-mn-step` (`number`, default `1`): How far apart its values are. With 0, any value.
- `data-mn-mode` (`"standard" | "range" | "centered"`, default `"standard"`): Fills from the edge, between two points, or from the center.
- `data-mn-orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): Lying down or upright.
- `data-mn-ticks` (`boolean`): Marks every step, up to 60.
- `data-mn-size` (`"xs" | "s" | "m" | "l" | "xl"`, default `"xs"`): The thickness: 16, 24, 40, 56, or 96 pixels.
- `data-mn-color` (`"secondary" | "tertiary" | "error"`): Another color for the filled part.
- `.mn-slider-icon` (`class`): A `<span>` with an icon, inside the bar. From size `m` up; it changes sides when it does not fit.
- `data-mn-name` (`text`): The name in the form.
- `data-mn-name-start`, `data-mn-name-end` (`text`, default `data-mn-name`): In a range, a name for each end.
- `aria-disabled` (`"true"`): Turns it off: it can be read, but not moved or sent. With an `<input>`, its `disabled` is enough.
- `.mn-seekbar` (`class`): The bar of a song or of a video.
- `data-mn-for` (`id`): On `.mn-seekbar`. The `<audio>` or the `<video>` it follows.
- `data-mn-value`, `data-mn-max` (`number`, default `0 / 100`): On `.mn-seekbar`, without `for`. Where it is and how long it lasts, in seconds.
- `data-mn-buffered` (`number`): On `.mn-seekbar`. How far it has loaded.
- `data-mn-playing` (`boolean`): On `.mn-seekbar`. The wave moves.

## JavaScript

- `enhanceSlider(el, options?)` (`SliderHandle`): Options: `mode`, `orientation`, `min`, `max`, `step`, `value`, `valueStart`, `valueEnd`, `ticks`, `disabled`, `name`, `nameStart`, `nameEnd`, `formatValue`, `onInput`, and `onChange`. Returns how to remove it, with `getValue()` and `setValue(value)`; in a range, a list with both ends.
- `formatValue` (`(value: number) => string`): How the value is written: €45, 3 stars… Screen readers say it too.
- `enhanceSeekbar(el, options?)` (`() => void`): Options: `media`, `value`, `max`, `buffered`, `playing`, `onInput`, and `onChange`. With `media`, an `<audio>` or a `<video>`, the rest is not needed. Returns how to remove it.

## Events

- `input` (`CustomEvent<SliderDetail | SeekbarDetail>`): While it moves. On the slider, `{ value }`, and in a range `start` and `end` too; on the song, `{ value, max }`.
- `change` (`CustomEvent<SliderDetail | SeekbarDetail>`): On release, with the same.

## Notes

- Without JavaScript, the `<input type="range">` still works: it is the one of the browser.
- If you import the CSS by component: controls.min.css and, for the bar of a song, seekbar.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `← / → / ↑ / ↓` | One step less or more. In RTL, ← and → go the other way. |
| `Page Up / Page Down` | A bigger jump: a tenth of the way or, in a range, ten steps. |
| `Shift + arrows` | Ten steps, when the handles are not the ones of the browser: ranges, centered, vertical, and with marks. |
| `Home / End` | The minimum and the maximum. In a range, each handle goes as far as the other one. |
| `← / →` | In a song, 5 seconds; with Shift, 15. |

- The handle with the focus has an outline and shows its value on top.
- In a range, each handle takes the focus on its own.
- The handle can be grabbed in 48 pixels, even if it looks thinner.
- With forced colors, the filled part uses Highlight and the other one, a border.
- With prefers-reduced-motion, the wave of the song stays flat and still.
- If an exact number is needed, put a number field next to it.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| XS | `data-mn-size="xs"` | 16px | Thick. The handle, 44px tall |
| S | `data-mn-size="s"` | 24px | The handle, 44px |
| M | `data-mn-size="m"` | 40px | The handle, 52px |
| L | `data-mn-size="l"` | 56px | The handle, 68px |
| XL | `data-mn-size="xl"` | 96px | The handle, 108px |
| Handle | `.mn-slider-handle` | 4px | Wide. While it moves, 2px. 6px stay free on each side |
| Vertical | `data-mn-orientation="vertical"` | 220px | Tall. Change it with `block-size` |
| Playback bar | `.mn-seekbar` | 48px | Tall. The handle, 28px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Filled part and handle | `--mn-color-primary` | color | With `data-mn-color`: `secondary`, `tertiary`, or `error` |
| Empty part | `--mn-color-secondary-container` | color | - |
| Value | `--mn-color-inverse-surface / --mn-color-inverse-on-surface` | background / text | - |
| Corners | `--mn-shape-sm` | 8px | In M, 12px. In L, 16px. In XL, 28px. Next to the handle, 2px |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| With the focus | `:focus-visible` | 3px | Around the handle |
| While it moves | `:active` | 2px | The handle. The value comes out on top |
| Disabled | `:disabled` | 12% / 38% | The empty part, and the filled one with its handle |
| High contrast | `forced-colors` | color | The filled part takes the selection color of the system, and the empty one has a border |
