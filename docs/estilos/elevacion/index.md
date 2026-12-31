# Elevation & surfaces

Tones and shadows say what sits on top and what can be touched.

## What goes on top

The higher something sits, the more shadow it has. Almost everything stays on the first three levels.

## Levels

From flat to very high, each one on the surface that suits it. Click a level to copy its class.

```html
<!-- A surface, and the shadow of its level -->
<div class="mn-surface-container-low mn-elevation-1 mn-round-md mn-p-4">Route of the day</div>
<div class="mn-surface-container-high mn-elevation-3 mn-round-lg mn-p-4">Floating panel</div>
```

## In your CSS

Each level pairs a shadow with the tone of its surface.

- `--mn-elevation-0` (`0dp`): On `--mn-color-surface`. No shadow.
- `--mn-elevation-1` (`1dp`): On `--mn-color-surface-container-low`. Shadow: `0 1px 2px · 0 1px 3px 1px`.
- `--mn-elevation-2` (`3dp`): On `--mn-color-surface-container`. Shadow: `0 1px 2px · 0 2px 6px 2px`.
- `--mn-elevation-3` (`6dp`): On `--mn-color-surface-container-high`. Shadow: `0 1px 3px · 0 4px 8px 3px`.
- `--mn-elevation-4` (`8dp`): On `--mn-color-surface-container-highest`. Shadow: `0 2px 3px · 0 6px 10px 4px`.
- `--mn-elevation-5` (`12dp`): On `--mn-color-surface-container-highest`. Shadow: `0 4px 4px · 0 8px 12px 6px`.

## Surfaces and colors

Ready-made backgrounds with their text color included. Click one to copy its class.

```html
<div class="mn-surface-container-low mn-round-md mn-p-3">Notes from the meeting</div>
<div class="mn-primary-container mn-round-md mn-p-3">Your train leaves at 17:05</div>

<!-- Only the text -->
<p class="mn-text-error">The card has expired</p>
```

## States

On hover, focus or press, a veil in the text color tints the background a little.

**At rest** No veil

**On hover** 8% veil

**With the focus** 10% veil

**On press** 10% veil

**While dragged** 16% veil

**Disabled** Background 12%, text 38%

```html
<!-- Yours reacts as well: veil, ripple, and focus ring -->
<button class="mn-interactive mn-focus-ring">Choose a table</button>

<!-- With the ring inside, when something around it would cut it -->
<button class="mn-interactive mn-focus-ring-inner">Table 4</button>

<!-- A ring that grows as it arrives, on the whole page -->
<html data-mn-strong-focus>
```

```ts
import { installPress } from '@moni-labs/ui';

// Ripples start under the finger. enhanceAll() already includes it.
const remove = installPress();
```

- `--mn-state-hover`: How much the veil tints on hover. Default: `8%`
- `--mn-state-focus`: How much it tints with the keyboard focus. Default: `10%`
- `--mn-state-press`: How much the ripple tints on press. Default: `10%`
- `--mn-state-drag`: How much something tints while it is dragged. Default: `16%`
- `--mn-state-disabled-container`: How much of the background shows when disabled. Default: `12%`
- `--mn-state-disabled-content`: How much of its text shows. Default: `38%`
- `--mn-focus-width`: How thick the focus ring is. Default: `3px`
- `--mn-focus-offset`: How far it stands from the control. Default: `2px`
- `--mn-focus-color`: Its color. Default: `--mn-color-secondary`
- `data-mn-strong-focus` (`boolean`): On `<html>` or on a part of the page. The ring grows as it arrives.
- `--mn-rx`, `--mn-ry`: The point where the ripple starts. `installPress()` writes them; without JavaScript it starts from the middle. Default: `50%`

## Text over photos

A translucent panel or a gradient is enough to read text over a photo.

```html
<!-- Its stylesheet goes apart: @moni-labs/ui/styles/components/media.min.css -->
<div class="mn-glass mn-round-md mn-p-4">Sunset on the coast</div>

<figure class="mn-round-md mn-m-0" style="position: relative">
  <img class="mn-media" data-mn-aspect="16:9" src="alpine-camp.webp" alt="Tents among mountains">
  <figcaption class="mn-scrim">Camp at 2,400 meters</figcaption>
</figure>
```

- `.mn-glass` (`class`): A pane of glass: it blurs what is behind it.
- `.mn-media` (`class`): A photo or a video that fills its place, cropped if needed.
- `.mn-scrim` (`class`): A text on a photo, which darkens under it so that it can be read.
- `data-mn-blur` (`"s" | "m" | "l"`): In `.mn-glass`. How blurred is what lies behind. Default: `"m"`
- `data-mn-edge` (`"bottom" | "top" | "start" | "end"`): In `.mn-scrim`. The side of the photo where the text goes. Default: `"bottom"`
- `data-mn-aspect` (`"16:9" | "4:3" | "1:1" | "3:4" | "9:16"`): In `.mn-media`. The ratio of the photo, which is cropped to fill it.
- `data-mn-shape` (`"circle"`): In `.mn-media`. A round photo.
