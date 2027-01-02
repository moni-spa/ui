# CSS

One stylesheet for everything, or only the pieces you use.

## What to import

The usual one is the first. The weight is compressed, as it reaches the browser.

- `@moni-labs/ui/styles` (45 KB): Every component.
- `@moni-labs/ui/styles/base` (9.1 KB): The colors, the type and the surfaces, without components. It is the base to go piece by piece.
- `@moni-labs/ui/styles/tokens` (4.4 KB): Only the values: it paints nothing. To use the colors and the shapes in your own components.
- `@moni-labs/ui/styles/scoped`: Everything, but only inside `.mn-scope`. For [an existing site](../../empezar/arquitectura/index.md).
- `@moni-labs/ui/styles/tailwind`: The values as [Tailwind classes](../tailwind/index.md).

## Piece by piece

Import the base and the families you use. The ones marked “apart” are not in the whole stylesheet.

```js
import '@moni-labs/ui/styles/base';
import '@moni-labs/ui/styles/components/button.min.css';
import '@moni-labs/ui/styles/components/field.min.css';
import '@moni-labs/ui/styles/components/overlays.min.css';
```

| File | What it dresses | Weighs |
| --- | --- | --- |
| `button.min.css` | Buttons, groups, and split button | 2.3 KB |
| `fab-toolbar.min.css` | Floating button and toolbars | 2.1 KB |
| `containment.min.css` | Cards, lists, tables, avatars, and badges | 4.8 KB |
| `overlays.min.css` | Dialogs, sheets, menus, tooltips, and snackbars | 4.2 KB |
| `navigation.min.css` | App bar, tabs, and navigation | 4.5 KB |
| `controls.min.css` | Checkboxes, switches, sliders, and chips | 4.2 KB |
| `field.min.css` | Text fields and verification code | 3.1 KB |
| `select.min.css` | Select and combobox | 1.0 KB |
| `search.min.css` | Search bar and search view | 1.5 KB |
| `progress.min.css` | Progress and loading indicator | 4.0 KB |
| `pickers.min.css` | Calendar, clock, and scroll field | 4.1 KB |
| `carousel.min.css` | Carousel | 1.2 KB |
| `seekbar.min.css` | Seekbar | 0.9 KB |
| `extras.min.css` | Steps, tree, breadcrumbs, paginator, and skeletons | 2.2 KB |
| `prose.min.css` | Articles | 0.7 KB |
| `elements.min.css` | The place of each tag until its code arrives | 0.7 KB |
| `media.min.css` | Photos and glass effect | 0.7 KB |
| `grid-12.min.css` | 12-column grid | 0.5 KB |
| `utilities.min.css` | Utilities for color, shape, and spacing | 0.8 KB |

## Change what you want

Write plain CSS on the class: [it always wins](../../empezar/arquitectura/index.md) over that of Moni UI. With the `--mn-*` variables you change everything that uses them at once, in the page or in a part.

```css
/* Every button */
.mn-button {
  text-transform: uppercase;
}

/* Squarer corners in the whole page */
:root {
  --mn-shape-lg: 8px;
  --mn-shape-xl: 12px;
}

/* Another color only in this part */
.checkout {
  --mn-color-primary: #0b6b3a;
  --mn-color-on-primary: #ffffff;
}
```

- The values of each thing are in Styles.
- The variables that start with `--_` belong to each component, and can change in any version.
- For a whole palette, better [a theme](../../empezar/temas/index.md): it takes care of the contrast.

## With other layers

The styles of Moni UI go in layers that start with `mn.`, always in this order. If your CSS uses layers too, say first in which order they go: the last one wins.

```css
/* Inside Moni UI: reset, tokens, base, surfaces, components, variants, utilities */
@layer reset, mn, components;

@import '@moni-labs/ui/styles';
```
