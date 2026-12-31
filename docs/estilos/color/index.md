# Color

Every color has a role. Pick the role and the theme does the rest, in light and dark.

## What each one is for

Three accents to guide the eye and four colors that always say the same thing.

**Primary** The most important thing on screen.

**Secondary** What is selected or plays along.

**Tertiary** A different note that stands out.

## In your CSS

Every background has its text color: the same name with “on” in front. Together they always read well.

```css
.price {
  background: var(--mn-color-tertiary-container);
  color: var(--mn-color-on-tertiary-container);
}
```

```html
<span class="bg-tertiary-container text-on-tertiary-container">$12</span>
```

- `primary`, `on-primary`: Strong, for what stands out the most. There are `secondary`, `tertiary`, `error`, `success`, `warning` and `info` too.
- `primary-container`, `on-primary-container`: Soft, for larger areas: a card, a notice, what is selected.
- `surface`, `on-surface`: The background of the page and its text. `on-surface-variant` is for the secondary one.
- `surface-container-lowest … surface-container-highest`: Five backgrounds to place one on top of another without lines or shadows.
- `outline`, `outline-variant`: Borders that must be seen, such as that of a field, and lines that only separate.
- `inverse-surface`, `inverse-on-surface`: The opposite of the page, for short notices. Their links use `inverse-primary`.
- `primary-fixed`, `on-primary-fixed`: They stay light in dark mode too.

## Every role

Click a swatch to copy it.

### Accents

`--mn-color-primary`, `--mn-color-primary-container`, `--mn-color-primary-dim`, `--mn-color-secondary`, `--mn-color-secondary-container`, `--mn-color-secondary-dim`, `--mn-color-tertiary`, `--mn-color-tertiary-container`, `--mn-color-tertiary-dim`, `--mn-color-error`, `--mn-color-error-container`, `--mn-color-error-dim`, `--mn-color-on-primary`, `--mn-color-on-primary-container`, `--mn-color-on-secondary`, `--mn-color-on-secondary-container`, `--mn-color-on-tertiary`, `--mn-color-on-tertiary-container`, `--mn-color-on-error`, `--mn-color-on-error-container`

### Fixed: light in dark mode too

`--mn-color-primary-fixed`, `--mn-color-primary-fixed-dim`, `--mn-color-secondary-fixed`, `--mn-color-secondary-fixed-dim`, `--mn-color-tertiary-fixed`, `--mn-color-tertiary-fixed-dim`, `--mn-color-on-primary-fixed`, `--mn-color-on-primary-fixed-variant`, `--mn-color-on-secondary-fixed`, `--mn-color-on-secondary-fixed-variant`, `--mn-color-on-tertiary-fixed`, `--mn-color-on-tertiary-fixed-variant`

### Surfaces

`--mn-color-surface`, `--mn-color-surface-dim`, `--mn-color-surface-bright`, `--mn-color-surface-container-lowest`, `--mn-color-surface-container-low`, `--mn-color-surface-container`, `--mn-color-surface-container-high`, `--mn-color-surface-container-highest`, `--mn-color-inverse-surface`, `--mn-color-scrim`, `--mn-color-shadow`, `--mn-color-on-surface`, `--mn-color-on-surface-variant`, `--mn-color-inverse-on-surface`, `--mn-color-inverse-primary`, `--mn-color-outline`, `--mn-color-outline-variant`

### States

`--mn-color-success`, `--mn-color-success-container`, `--mn-color-warning`, `--mn-color-warning-container`, `--mn-color-info`, `--mn-color-info-container`, `--mn-color-on-success`, `--mn-color-on-success-container`, `--mn-color-on-warning`, `--mn-color-on-warning-container`, `--mn-color-on-info`, `--mn-color-on-info-container`

## A theme inside another

One area can have its own color and leave the rest of the page alone.

```html
<!-- With CSS alone: close to your color -->
<section class="mn-surface-container-low" data-mn-seed-tint style="--mn-seed: #006874">
  <h2>Pottery workshop</h2>
  <button class="mn-button">Book</button>
</section>

<!-- With its tag, from @moni-labs/ui-theme: the whole palette -->
<mn-theme seed="#006874" variant="vibrant" scheme="dark">
  <section class="mn-surface-container-low">
    <h2>Evening concert</h2>
    <button class="mn-button">Buy ticket</button>
  </section>
</mn-theme>
```

## Light, dark and contrast

Without doing anything, the page follows what each person chose in their system. To change that, say so on `<html>` or on one area.

```html
<html data-mn-scheme="dark" data-mn-contrast="medium">
```

- `data-mn-scheme` (`"auto" | "light" | "dark"`): Light, dark, or that of the system. Default: `"auto"`
- `data-mn-contrast` (`"standard" | "medium" | "high"`): How far text stands from its background. People who ask their system for more contrast get the high one; with `standard` or `medium` on `<html>`, the one you say.
- `light-dark()` (CSS): One color for each mode in your own: `light-dark(white, black)`.
- `--mn-color-on-scrim`: White in both modes, for text on a darkened photo.

## Nine variants

The same color gives nine palettes. Apply one to see it across these docs; [Themes](../../empezar/temas/index.md) says how to take it to your project.

`expressive`

Lively colors that move away from the original. The default.

`tonal-spot`

Soft and balanced, the Material You classic.

`vibrant`

The chosen color, turned up.

`neutral`

Almost gray, with a hint of color.

`monochrome`

Black, white and grays only.

`fidelity`

The chosen color, exactly as it is.

`content`

For colors taken from a photo or a cover.

`rainbow`

A different accent for each use.

`fruit-salad`

Playful accents, far from one another.
