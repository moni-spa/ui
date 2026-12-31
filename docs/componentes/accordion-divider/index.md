# Accordion & dividers

Sections that open and close, and lines that separate.

An accordion keeps details folded away until someone asks. A divider separates groups with a thin line.

- Open one section at a time, or leave several open to compare them.
- Lines run edge to edge between groups and indented within each one.
- Vertical too, between columns or between facts on the same row.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

No JavaScript needed: the accordion is the browser’s own `<details>`, and the divider is an `<hr>`.

**Accordion**

```html
<!-- With the same name, opening one closes the other -->
<details class="mn-accordion" name="help" open>
  <summary>When will it arrive?</summary>
  <div class="mn-accordion-body">Tomorrow, between 9 a.m. and 2 p.m.</div>
</details>
<details class="mn-accordion" name="help">
  <summary>How do I return it?</summary>
  <div class="mn-accordion-body">You have 30 days.</div>
</details>
```

**Divider**

```html
<p>Shipping: free</p>
<hr class="mn-divider" aria-hidden="true" />
<p>Total: 70 €</p>
```

## Examples

### Opening

Open another question: the last one closes by itself. With “Several,” they stay open.

```html
<!-- One at a time: the same name -->
<details class="mn-accordion" name="help" open>
  <summary>When will it arrive?</summary>
  <div class="mn-accordion-body">Tomorrow, between 9 a.m. and 2 p.m.</div>
</details>
<details class="mn-accordion" name="help">
  <summary>How do I return it?</summary>
  <div class="mn-accordion-body">You have 30 days.</div>
</details>

<!-- Several at once: no name -->
<details class="mn-accordion">...</details>
```

### Width

The shorter the line, the closer the two rows seem.

```html
<!-- 1. Full -->
<hr class="mn-divider" aria-hidden="true" />

<!-- 2. Indented: starts where the text does -->
<hr class="mn-divider" data-mn-inset="start" style="margin-inline-start: 72px" aria-hidden="true" />

<!-- 3. Centered: 16 px on each side -->
<hr class="mn-divider" data-mn-inset aria-hidden="true" />
```

### Orientation

Lying flat between rows, upright between facts, and thicker between large blocks.

```html
<!-- 1. Horizontal -->
<hr class="mn-divider" aria-hidden="true" />

<!-- 2. Vertical, inside a flex row -->
<hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true" />

<!-- 3. Thick -->
<hr class="mn-divider" style="block-size: 6px" aria-hidden="true" />
```

### In context

The whole order: lines to arrange what is read, and an accordion for what is looked up.

```html
<section>
  <h3>Delivery</h3>
  <p>8 Elm Street</p>
</section>
<hr class="mn-divider" aria-hidden="true" />
<section>
  <h3>Total</h3>
  <p>$70</p>
</section>
<details class="mn-accordion" name="order">
  <summary>Returns</summary>
  <div class="mn-accordion-body">You have 30 days.</div>
</details>
```

### Know which one opens

The browser fires `toggle` on each section, once it has opened or closed.

```ts
const sections = document.querySelectorAll<HTMLDetailsElement>('.mn-accordion');

sections.forEach((section) => {
  section.addEventListener('toggle', () => {
    if (section.open) console.log(section.querySelector('summary')?.textContent);
  });
});
```

### A section that can’t open yet

It looks dimmed, and it does not open with a click or with the keyboard.

```html
<details class="mn-accordion" aria-disabled="true">
  <summary>Invoice</summary>
</details>
```

### Between two facts

The upright line takes the height of its row, which has to be a flex one.

```html
<div style="display: flex; gap: 12px">
  <span>4 pieces</span>
  <hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true" />
  <span>4 lb</span>
</div>
```

## React and Vue

### `<Accordion>`

A title that opens and closes its text. Several with the same `name` only leave one open.

- `summary` (required, `content`): What always shows.
- `disabled` (`boolean`): It looks off and does not open.

### `<Divider>`

A thin line between two things.

- `orientation` (`"horizontal" | "vertical"`): Upright, between things in a row.
- `inset` (`boolean | "start"`): Leaves 16 px on both sides, or only at the `start`.

## Classes and attributes

- `.mn-accordion` (`class`): A `<details>`: its `<summary>` is the title, always in view.
- `.mn-accordion-body` (`class`): What opens below the title.
- `name` (`text`): On `.mn-accordion`. Among several with the same one, only one stays open.
- `open` (`boolean`): On `.mn-accordion`. Open from the start.
- `aria-disabled` (`"true"`): On `.mn-accordion`. Looks dimmed and does not open.
- `.mn-divider` (`class`): A thin line, on an `<hr>`.
- `data-mn-inset` (`boolean | "start"`): On `.mn-divider`. Leaves 16 pixels on each side, or only at the start.
- `data-mn-orientation` (`"vertical"`): On `.mn-divider`. Upright, as tall as the row it is in.

## Events

- `toggle` (`ToggleEvent`): On each `<details>`. It has opened or closed: `newState` says how it ended up. Does not bubble.

## Notes

- If you load the styles in parts, both are in `containment.min.css`.
- The height is only animated in Chrome and Edge, from version 131. In other browsers, the section opens at once.
- Firefox closes the other sections with the same `name` from version 130.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through each title, and through what is inside an open section. |
| `Enter / Space` | Opens or closes the section. |

- The title with the focus has a 3-pixel border on the inside.
- Dividers never get the focus.
- The whole title can be pressed, and it is 48 pixels tall or more.
- With forced colors, the lines use the system’s text color.
- With prefers-reduced-motion, sections open without moving.
- Don’t put buttons in the title: pressing them would open the section too.
- Put `aria-hidden="true"` on lines that only decorate, or a screen reader will read them one by one.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Title | `.mn-accordion > summary` | 48px | Tall, at least. With 20px at the sides |
| Body | `.mn-accordion-body` | 20px | At the sides. Below, 16px |
| Between its parts | `gap` | 12px | When the title has an icon or a fact |
| Line | `.mn-divider` | 1px | Thicker, with `block-size` |
| Indented | `data-mn-inset` | 16px | On each side. With `start`, only at the beginning |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Accordion | `--mn-color-surface-container-low / --mn-color-outline-variant` | background / border | - |
| Texts | `--mn-color-on-surface / --mn-color-on-surface-variant` | title / body | - |
| Corners | `--mn-shape-md / --mn-shape-lg` | 12px / 16px | Closed and open |
| Line | `--mn-color-outline-variant` | color | Only decoration: it does not reach a contrast of 3:1 |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | - |
| With the focus | `:focus-visible` | 3px | A border inside the title |
| Open | `[open]` | 16px | The corners. The body unfolds |
| Disabled | `[aria-disabled="true"]` | 38% | It does not open |
| High contrast | `forced-colors` | border | On the accordion and on the lines |
