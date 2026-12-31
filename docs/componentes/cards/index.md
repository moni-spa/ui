# Cards

Cards display content and actions about a single subject.

Cards bring together the photo, text, and actions of a single topic.

- A card covers a single topic.
- There are three types: Elevated, Filled, and Outlined.
- It takes a photo, title, text, and one or two actions.
- The whole card can be tapped, like one big button.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

It is only HTML and CSS. For all of it to be pressed, it has a button or a link inside that covers it.

**HTML**

```html
<article class="mn-card" data-mn-variant="outlined">
  <img class="mn-card-media" src="clay.webp" alt="Clay vases" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">Shapes in clay</h3>
    <p class="mn-body-medium">Three workshops still doing it by hand.</p>
  </div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Save</button>
    <button class="mn-button">Read</button>
  </div>
</article>
```

## Examples

### Types

The same card on three surfaces. Only the way it separates from the background changes.

```html
<!-- elevated, filled, or outlined -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="greenhouse.webp" alt="Dining room with plants" />
  <div class="mn-card-body">
    <span class="mn-label-medium">Interiors</span>
    <h3 class="mn-title-medium">Dining among plants</h3>
    <p class="mn-body-medium">A greenhouse that’s now a dining room.</p>
  </div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Save</button>
    <button class="mn-button">Read</button>
  </div>
</article>
```

### Content

From less to more: text only, with a photo, or with actions. Just enough to decide.

```html
<!-- 1. Text only -->
<article class="mn-card" data-mn-variant="filled">
  <h3 class="mn-title-medium">Small houses</h3>
  <p class="mn-body-medium">Twelve homes under 540 square feet.</p>
</article>

<!-- 2. With a photo -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="clay.webp" alt="Clay vases" />
  <div class="mn-card-body">...</div>
</article>

<!-- 3. With actions -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="coffee.webp" alt="Fresh coffee" />
  <div class="mn-card-body">...</div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Save</button>
    <button class="mn-button">Read</button>
  </div>
</article>
```

### Orientation

Upright, the photo leads. On its side it takes less height, so more cards fit.

```html
<article class="mn-card" data-mn-orientation="horizontal">
  <img class="mn-card-media" src="turntable.webp" alt="Turntable" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">The living room that sings</h3>
    <p class="mn-body-medium">Where to place your speakers for better sound.</p>
    <div class="mn-card-actions">
      <button class="mn-button" data-mn-variant="tonal">Listen</button>
    </div>
  </div>
</article>
```

### States

Cards you can tap respond to hover, focus, press, and drag.

```html
<!-- 1, 2, and 3. A link already responds to the pointer, the focus, and the finger -->
<a class="mn-card" href="/clay">...</a>

<!-- 4. While it is dragged -->
<a class="mn-card" href="/clay" data-mn-dragging>...</a>

<!-- 5. Disabled -->
<article class="mn-card">
  ...
  <button class="mn-card-action" aria-label="Shapes in clay" disabled></button>
</article>
```

### Selection

Pick your topics by tapping anywhere on the card. The last one isn’t available yet.

```html
<article class="mn-card" data-mn-variant="outlined">
  <img class="mn-card-media" src="house.webp" alt="" />
  <div class="mn-card-body">
    <strong class="mn-title-small">Architecture</strong>
    <span class="mn-body-small">24 articles</span>
  </div>
  <!-- It covers the card. When pressed, the page changes aria-pressed -->
  <button class="mn-card-action" aria-label="Architecture" aria-pressed="true"></button>
</article>
```

### In context

Cards in a group share type and spacing. The filter stays outside, above them.

```html
<div
  class="mn-chip-set"
  data-mn-selectable
  data-mn-selection-required
  aria-label="Filter the list"
>
  <button class="mn-chip" value="all" aria-checked="true">All</button>
  <button class="mn-chip" value="favorites">Favorites</button>
</div>

<div class="mn-grid" style="gap: 8px">
  <article class="mn-card" data-mn-variant="filled">...</article>
  <article class="mn-card" data-mn-variant="filled">...</article>
</div>
```

### Pressed as a whole

The link covers it, and its other buttons still work. If it has no others, the card can be the link: `<a class="mn-card">`.

```html
<article class="mn-card">
  <a class="mn-card-action" href="/clay" aria-label="Shapes in clay"></a>
  <img class="mn-card-media" src="clay.webp" alt="" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">Shapes in clay</h3>
    <p class="mn-body-medium">Three workshops still doing it by hand.</p>
  </div>
</article>
```

### Chosen

With `aria-pressed`, the chosen one has a border and a check. The page changes it when it is pressed.

```html
<article class="mn-card" data-mn-variant="outlined">
  <button class="mn-card-action" aria-label="Workshops" aria-pressed="false"></button>
  <h3 class="mn-title-medium">Workshops</h3>
</article>

<script type="module">
  const action = document.querySelector('.mn-card-action');

  action.addEventListener('click', () => {
    const chosen = action.getAttribute('aria-pressed') === 'true';
    action.setAttribute('aria-pressed', String(!chosen));
  });
</script>
```

### In React

What is not about the card, like `onClick`, goes in `CardAction`. With `as`, the card can be the link of a router.

```tsx
import { Card, CardAction, CardBody, CardMedia } from '@moni-labs/ui-react';

interface Props {
  name: string;
  photo: string;
  chosen: boolean;
  onToggle: () => void;
}

export function TopicCard({ name, photo, chosen, onToggle }: Props) {
  return (
    <Card variant="outlined">
      <CardAction label={name} pressed={chosen} onClick={onToggle} />
      <CardMedia src={photo} alt="" />
      <CardBody>
        <h3 className="mn-title-small">{name}</h3>
      </CardBody>
    </Card>
  );
}
```

### In Vue

The same pieces, with the same names.

```vue
<script setup lang="ts">
import { Card, CardAction, CardBody, CardMedia } from '@moni-labs/ui-vue';

defineProps<{ name: string; photo: string }>();
const chosen = defineModel<boolean>({ default: false });
</script>

<template>
  <Card variant="outlined">
    <CardAction :label="name" :pressed="chosen" @click="chosen = !chosen" />
    <CardMedia :src="photo" alt="" />
    <CardBody>
      <h3 class="mn-title-small">{{ name }}</h3>
    </CardBody>
  </Card>
</template>
```

## React and Vue

### `<Card>`

A box with everything about one thing.

- `variant` (`"outlined" | "filled" | "elevated"`, default `"elevated"`): With a shadow, with color or with a border.
- `orientation` (`"horizontal" | "vertical"`): `horizontal` puts the picture beside the text.
- `interactive` (`boolean`): It answers to the pointer. A card that is a link or a button, or that has a `CardAction`, does it on its own.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CardMedia>`

The picture of a card, from edge to edge. Without `src`, it holds whatever goes inside.

- `src` (`string`): Address of the picture. Without it, it holds whatever goes inside.
- `alt` (`string`): What the picture shows. Empty if it is only decoration.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CardBody>`

The text of a card.

- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CardActions>`

The buttons of a card.

- `end` (`boolean`): At the end of the row.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CardAction>`

Covers a card, so that all of it is a button or a link.

- `label` (required, `string`): What it does or where it goes, for screen readers.
- `pressed` (`boolean`): With it, the card can be chosen, and says whether it is.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-card` (`class`): The card. If it only has text, it needs nothing else.
- `data-mn-variant` (`"elevated" | "filled" | "outlined"`, default `"elevated"`): On `.mn-card`. With a shadow, with color, or with a border.
- `data-mn-orientation` (`"vertical" | "horizontal"`, default `"vertical"`): On `.mn-card`. With `"horizontal"`, the photo goes beside the text.
- `.mn-card-media` (`class`): The photo, from edge to edge. It can be the image, or what holds it.
- `.mn-card-body` (`class`): The text, when there is a photo or buttons.
- `.mn-card-actions` (`class`): The buttons.
- `data-mn-end` (`boolean`): On `.mn-card-actions`. Puts them at the end of the row.
- `.mn-card-action` (`class`): An empty button or link that covers the card. It needs an `aria-label`.
- `aria-pressed` (`"true" | "false"`): On `.mn-card-action`. The card can be chosen, and says whether it is.
- `disabled`, `aria-disabled` (`boolean / "true"`): On `.mn-card-action`. Turns off the whole card.
- `data-mn-dragging` (`boolean`): On `.mn-card`. How it looks while it is dragged.
- `data-mn-interactive` (`boolean`): On `.mn-card`. It answers to the pointer even if it is not a link and nothing covers it.

## Notes

- The ripple that starts at the finger comes from `enhanceAll()`. Without JavaScript, the card also changes its color and its corners when pressed.
- You don’t need to remove the margins of the headings and paragraphs in a card.
- If you import the CSS by component: containment.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the card, if all of it can be pressed, and to each of its buttons and links. |
| `Enter / Space` | Presses the card or the button that has the focus. A link, only with Enter. |

- A card that only gathers things does not take the focus: its buttons do.
- If all of it can be pressed, a 3px ring goes around it.
- When all of it can be pressed, the whole card responds.
- The chosen one is told apart by the border and the check, and not only by the color.
- With prefers-reduced-motion, the corners, the shadow, and the ripple change without movement.
- Write what covers it before its other buttons: the Tab key follows that order.
- Don’t put a button or a link inside an `<a class="mn-card">`.
- If it can be dragged, offer the same in a menu.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Margin | `--mn-space-4` | 16px | Around the text, and between the photo and the headline |
| Between texts | `--mn-space-2` | 8px | The same between buttons. Without `.mn-card-body`, 12px |
| Photo | `.mn-card-media` | 16 / 9 | It is cropped to fill the space |
| Photo beside the text | `data-mn-orientation` | 38% | At least 120px. As tall as the text |
| Between cards | `gap` | 8px | At most, according to Material. The page sets it |
| Check of the chosen one | `aria-pressed` | 28px | 8px from the corner. The border is 2px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Corners | `--mn-shape-md` | 12px | When pressed, 8px |
| Elevated | `--mn-color-surface-container-low / --mn-color-on-surface` | background / text | - |
| Filled | `--mn-color-surface-container-highest / --mn-color-on-surface` | background / text | - |
| Outlined | `--mn-color-surface / --mn-color-outline-variant` | background / border | - |
| Shadow | `--mn-elevation-1` | shadow | Only on Elevated. With the pointer over it, one level more on all three |
| Chosen | `--mn-color-primary` | color | The border and the check |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Hovered and pressed | `:hover / :active` | 8% / 10% | Of the text color, over everything, the photo too |
| Focused | `:focus-visible` | 3px | A ring around the card |
| While dragged | `data-mn-dragging` | 16% | With the highest shadow |
| Disabled | `:disabled` | 38% | The whole card |
| High contrast | `forced-colors` | border | On all three. The chosen one uses the highlight color of the system |
