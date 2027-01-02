# Shapes

Corners for containers and 35 shapes that change into one another.

## Corners

From straight to pill. Click one to copy it.

`--mn-shape-none`, `--mn-shape-xs`, `--mn-shape-sm`, `--mn-shape-md`, `--mn-shape-lg`, `--mn-shape-lg-inc`, `--mn-shape-xl`, `--mn-shape-xl-inc`, `--mn-shape-xxl`, `--mn-shape-full`, `.mn-circle`

`.mn-round-top`, `.mn-round-bottom`, `.mn-round-start`, `.mn-round-end`

**Round** The usual one: a quarter circle.

**Squircle** A softer curve, where the browser supports it.

- `--mn-shape-lg` (`length`): Each corner above is a variable. If you change one, the components that use it change too.
- `--mn-shape-lg-top` (`length`): Rounds one side only. There are also `--mn-shape-xs-top`, `--mn-shape-xl-top`, `--mn-shape-lg-start` and `--mn-shape-lg-end`.
- `--mn-corner-family` (`round | squircle`): The curve of the corners of buttons and cards. Default: `round`

**Concentric corners**

When you put one corner inside another, take away the gap between them: in a 28px card with 12px of padding, the photo gets 16px.

## 35 shapes

Choose one and watch the last one turn into it.

`circle`, `square`, `slanted`, `arch`, `fan`, `arrow`, `semicircle`, `oval`, `pill`, `triangle`, `diamond`, `clamshell`, `pentagon`, `gem`, `sunny`, `very-sunny`, `cookie-4`, `cookie-6`, `cookie-7`, `cookie-9`, `cookie-12`, `ghostish`, `clover-4`, `clover-8`, `burst`, `soft-burst`, `boom`, `soft-boom`, `flower`, `puffy`, `puffy-diamond`, `pixel-circle`, `pixel-triangle`, `bun`, `heart`

## With something inside

A portrait, an icon or a price: the shape crops whatever is inside.

```html
<div class="mn-shape" data-mn-shape="clover-4">
  <img src="/marta.webp" alt="Marta Gómez">
</div>

<!-- Larger and in another color -->
<div
  class="mn-shape"
  data-mn-shape="soft-burst"
  style="--mn-shape-size: 104px; background-color: var(--mn-color-tertiary-container)"
>
  −20%
</div>

<!-- Turns slowly, and what is inside stays upright -->
<div class="mn-shape mn-shape-spin" data-mn-shape="sunny">
  <svg>...</svg>
</div>
```

## Classes and attributes

- `.mn-shape` (`class`): The shape. A photo inside fills it.
- `data-mn-shape` (`name`): One of the 35. When it changes, the shape turns into the new one.
- `--mn-shape-size` (`length`): Its side. Default: `3rem`
- `.mn-shape-spin` (`class`): Next to `.mn-shape`. Makes it turn. With prefers-reduced-motion it stays still.

## From one shape to another

Move the slider to see the steps in between, or let a spring make the trip.

```html
import { morphShapesToPolygon, morphShapesToSvgPath } from '@moni-labs/ui';

// Half way between the two
photo.style.clipPath = morphShapesToPolygon('soft-burst', 'heart', 0.5);

// The same, for a <path> in a box of 100 × 100
path.setAttribute('d', morphShapesToSvgPath('soft-burst', 'heart', 0.5));
```

## JavaScript

You only need it to drive the movement yourself, for example while dragging.

- `morphShapesToPolygon(from, to, progress, inset?)` (`string`): A `polygon()` for `clip-path`. Progress goes from 0 to 1, and may go a little beyond for a bounce. `inset` leaves room around: `0.05` is 5%.
- `morphShapesToSvgPath(from, to, progress, inset?)` (`string`): The same for the `d` attribute of a `<path>`.
- `M3E_SHAPE_NAMES` (`readonly string[]`): The 35 names.
- `M3E_SHAPES` (`Record<M3EShapeName, M3EShapeData>`): The data of each one: `M3E_SHAPES.heart.path` is its `d` for a `<path>`, in a box of 100 × 100.

## Web component

From `@moni-labs/ui-elements`. Every attribute is a property of the element too: `value-start` is `valueStart`.

**`<mn-shape>`One of the 35 expressive shapes.**

- `shape` (`"circle" | "square" | "slanted" | "arch" | "fan" | "arrow" | "semicircle" | "oval" | "pill" | "triangle" | "diamond" | "clamshell" | "pentagon" | "gem" | "sunny" | "very-sunny" | "cookie-4" | "cookie-6" | "cookie-7" | "cookie-9" | "cookie-12" | "ghostish" | "clover-4" | "clover-8" | "burst" | "soft-burst" | "boom" | "soft-boom" | "flower" | "puffy" | "puffy-diamond" | "pixel-circle" | "pixel-triangle" | "bun" | "heart"`): Name of the shape. Default: `"soft-burst"`
- `size` (`string`): Any CSS length.
- `spin` (`boolean`): Turns slowly.

## React and Vue

From `@moni-labs/ui-react` and `@moni-labs/ui-vue`, with the same names. In Vue, `onChange` is `@change`, and whatever takes content can go in its slot.

**`<Shape>`One of the 35 expressive shapes. What is inside is cut out with it.**

- `shape` (`"square" | "circle" | "slanted" | "arch" | "fan" | "arrow" | "semicircle" | "oval" | "pill" | "triangle" | "diamond" | "clamshell" | "pentagon" | "gem" | "sunny" | "very-sunny" | "cookie-4" | "cookie-6" | "cookie-7" | "cookie-9" | "cookie-12" | "ghostish" | "clover-4" | "clover-8" | "burst" | "soft-burst" | "boom" | "soft-boom" | "flower" | "puffy" | "puffy-diamond" | "pixel-circle" | "pixel-triangle" | "bun" | "heart"`): Name of the shape. Default: `"soft-burst"`
- `size` (`string`): Any CSS length.
- `spin` (`boolean`): Turns slowly.
- `as` (`tag or component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.
