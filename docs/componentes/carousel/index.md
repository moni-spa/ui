# Carousel

Images in a row that change size as you swipe.

Carousels show a series of photos or cards that you browse sideways.

- Photos change width as they move: large, medium, and small.
- Drag with a finger, or use the wheel, the keyboard, and the buttons.
- When it reaches the end, it can start over.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/carousel.min.css`.

## Use

With the classes it’s already a row that slides. `<mn-carousel>` or `enhanceAll()` add the change of size, the momentum when released, and the keyboard.

**Web Component**

```html
<mn-carousel variant="hero" aria-label="Near you">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Lighthouse Cove</div>
        <div class="mn-body-small">Coast · 20 min away</div>
      </div>
    </a>
    <!-- The other places -->
  </div>
</mn-carousel>
```

**HTML**

```html
<div class="mn-carousel" data-mn-variant="hero" aria-label="Near you">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Lighthouse Cove</div>
        <div class="mn-body-small">Coast · 20 min away</div>
      </div>
    </a>
    <!-- The other places -->
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceCarousel } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-carousel')!;

const places = enhanceCarousel(row, {
  variant: 'hero',
  onChange: ({ index }) => console.log(index),
});
places.goTo(3);
places.getIndex(); // 3
```

## Examples

### Layout

Drag the photos, or use the buttons. Switch layouts to see how they share the space.

```html
<!-- multi-browse, hero, hero-centered, uncontained, or fullscreen -->
<div class="mn-carousel" data-mn-variant="hero" aria-label="Near you">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Lighthouse Cove</div>
        <div class="mn-body-small">Coast · 20 min away</div>
      </div>
    </a>
    <!-- The other places -->
  </div>
  <button class="mn-button mn-icon-button mn-carousel-prev"
          data-mn-variant="tonal" aria-label="Previous">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button mn-carousel-next"
          data-mn-variant="tonal" aria-label="Next">
    <svg>...</svg>
  </button>
</div>
```

### Aspect ratios

Photos of different shapes in one row, each one whole and at the same height.

```html
<div class="mn-carousel" data-mn-variant="uncontained-multi-aspect" aria-label="Album">
  <div class="mn-carousel-track">
    <!-- 16:9, 3:4, 1:1, or 9:16 -->
    <div class="mn-carousel-item" data-mn-aspect="16:9">
      <img class="mn-carousel-media" src="cove.webp" alt="Cove at sunset" />
    </div>
    <div class="mn-carousel-item" data-mn-aspect="3:4">
      <img class="mn-carousel-media" src="trail.webp" alt="Path among oaks" />
    </div>
  </div>
</div>
```

### Endless

With `infinite`, the row scrolls endlessly in both directions and photos come back without rewinding.

```html
<mn-carousel variant="hero-centered" item-width="420" infinite aria-label="Tour">
  <div class="mn-carousel-track">...</div>
</mn-carousel>
<button class="mn-button mn-icon-button" aria-label="Play">
  <svg>...</svg>
</button>

<script type="module">
  const tour = document.querySelector('mn-carousel');
  const play = document.querySelector('.mn-icon-button');

  play.addEventListener('click', () => {
    const start = tour.autoplayMs === null;
    tour.autoplayMs = start ? 3000 : null;
    play.setAttribute('aria-label', start ? 'Pause' : 'Play');
  });
</script>
```

### States

Each photo can be a link: it responds to hover, focus, and press.

```html
<div class="mn-carousel" aria-label="Near you">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/lake">
      <img class="mn-carousel-media" src="lake.webp" alt="Pine Lake" />
    </a>
    <button class="mn-carousel-item" disabled>
      <img class="mn-carousel-media" src="dunes.webp" alt="Western Dunes" />
    </button>
  </div>
</div>
```

### With buttons

They go below the photos, and each one turns off when there’s nothing left on its side.

```html
<mn-carousel aria-label="Near you">
  <div class="mn-carousel-track">...</div>
  <button class="mn-button mn-icon-button mn-carousel-prev" aria-label="Previous">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button mn-carousel-next" aria-label="Next">
    <svg>...</svg>
  </button>
</mn-carousel>
```

### Saying which one is in front

`change` tells each time another one arrives, and `index` starts at 0.

```html
<mn-carousel variant="hero" aria-label="Near you">...</mn-carousel>
<p><span id="place">1</span> of 8</p>

<script type="module">
  const carousel = document.querySelector('mn-carousel');
  const place = document.querySelector('#place');

  carousel.addEventListener('change', () => {
    place.textContent = String(carousel.index + 1);
  });
</script>
```

### From top to bottom

One photo or video at a time, filling the screen. A swipe goes to the next one, and it never stops halfway.

```html
<mn-carousel variant="fullscreen" orientation="vertical" aria-label="Videos"
              style="block-size: 100dvh">
  <div class="mn-carousel-track">...</div>
</mn-carousel>
```

### Another height and other corners

They change with ordinary CSS. With `padding-inline`, the first photo lines up with the text and the others reach the edge.

```css
.places {
  block-size: 320px;
  padding-inline: 16px;
}
.places .mn-carousel-item {
  border-radius: 16px;
}
```

### In React

`controls` adds the buttons. With `href`, the photo is a link.

```tsx
import { Carousel, CarouselCaption, CarouselItem, CarouselMedia } from '@moni-labs/ui-react';

interface Place {
  id: string;
  name: string;
  photo: string;
}

export function Nearby({ places }: { places: Place[] }) {
  return (
    <Carousel aria-label="Near you" controls>
      {places.map(({ id, name, photo }) => (
        <CarouselItem key={id} href={'/places/' + id}>
          <CarouselMedia src={photo} alt="" />
          <CarouselCaption className="mn-title-medium">{name}</CarouselCaption>
        </CarouselItem>
      ))}
    </Carousel>
  );
}
```

### In Vue

`v-model` keeps which one is in front.

```vue
<script setup lang="ts">
import { Carousel, CarouselCaption, CarouselItem, CarouselMedia } from '@moni-labs/ui-vue';

defineProps<{ places: { id: string; name: string; photo: string }[] }>();
const front = defineModel<number>({ default: 0 });
</script>

<template>
  <Carousel v-model="front" aria-label="Near you" controls>
    <CarouselItem v-for="place in places" :key="place.id" :href="'/places/' + place.id">
      <CarouselMedia :src="place.photo" alt="" />
      <CarouselCaption class="mn-title-medium">{{ place.name }}</CarouselCaption>
    </CarouselItem>
  </Carousel>
</template>
```

## Custom elements

### `<mn-carousel>`

Pictures or cards that slide past. It fires `change` with a `CarouselDetail`.

- `index` (`number`, default `0`): Position of the item in front. Setting it slides there, and fires no event.
- `goTo(index: number, how?: { instant?: boolean; silent?: boolean; })` (method): Slides to an item, or jumps to it with `instant`. It fires `change` unless `silent`.
- `variant` (`"multi-browse" | "hero" | "hero-centered" | "uncontained" | "uncontained-multi-aspect" | "fullscreen"`, default `"multi-browse"`): How many items show at once and how large each one is.
- `orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): Slides to the sides or up and down. `vertical` is only for `fullscreen`.
- `loop` (`boolean`): After the last one comes the first.
- `infinite` (`boolean`): Scrolls endlessly in both directions, repeating items seamlessly.
- `autoplay-ms` (`number`): Milliseconds between slides. Without it, it only moves when asked to.
- `item-width` (`number`, default `280`): Width to aim for in the large items, in pixels.
- `gap` (`number`): Pixels between items. By default, 8, and 16 with `fullscreen`.
- `friction` (`number`, default `2.6`): How soon a flick stops: more is sooner.
- `wheel` (`boolean`, default `true`): It moves with the trackpad, and with the wheel and Shift. By default, it does.
- `change` (event, `CustomEvent<CarouselDetail>`): Another item is in front.

## React and Vue

### `<Carousel>`

Pictures or cards that slide past.

- `controls` (`boolean`): Adds a row below with a button to go back and another to go forward.
- `index`, `defaultIndex` (`number`, default `0`): Position of the item in front. Setting it slides there, and fires no event.
- `variant` (`"multi-browse" | "hero" | "hero-centered" | "uncontained" | "uncontained-multi-aspect" | "fullscreen"`, default `"multi-browse"`): How many items show at once and how large each one is.
- `orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): Slides to the sides or up and down. `vertical` is only for `fullscreen`.
- `loop` (`boolean`): After the last one comes the first.
- `infinite` (`boolean`): Scrolls endlessly in both directions, repeating items seamlessly.
- `autoplayMs` (`number`): Milliseconds between slides. Without it, it only moves when asked to.
- `itemWidth` (`number`, default `280`): Width to aim for in the large items, in pixels.
- `gap` (`number`): Pixels between items. By default, 8, and 16 with `fullscreen`.
- `friction` (`number`, default `2.6`): How soon a flick stops: more is sooner.
- `wheel` (`boolean`): It moves with the trackpad, and with the wheel and Shift. By default, it does.
- `onChange` (event, `CustomEvent<CarouselDetail>`): Another item is in front.

In Vue, also: `v-model`, `v-model:index`.

### `<CarouselItem>`

One of the things that slide past in a `Carousel`.

- `aspect` (`"16:9" | "9:16" | "1:1" | "3:4"`): Ratio of its picture, with the variant `uncontained-multi-aspect`.
- `interactive` (`boolean`): Makes it a button. A link is so already.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CarouselMedia>`

The picture of a `CarouselItem`.

- `src` (`string`): Address of the picture. Without it, it holds whatever goes inside.
- `alt` (`string`): What the picture shows. Empty if it is only decoration.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<CarouselCaption>`

The text over the picture of a `CarouselItem`.

- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-carousel` (`class`): The carousel. Its name goes in `aria-label`.
- `data-mn-variant` (`"multi-browse" | "hero" | "hero-centered" | "uncontained" | "uncontained-multi-aspect" | "fullscreen"`, default `"multi-browse"`): On `.mn-carousel`. How many photos show at once and how large each one is.
- `data-mn-orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): On `.mn-carousel`. With `"vertical"` it goes from top to bottom. Only in full-screen.
- `data-mn-index` (`number`, default `0`): On `.mn-carousel`. The photo in front at the start.
- `data-mn-item-width` (`number`, default `280`): On `.mn-carousel`. The width the large photos aim for, in pixels.
- `data-mn-gap` (`number`, default `8`): On `.mn-carousel`. Pixels between photos. In full-screen, 16.
- `data-mn-loop` (`boolean`): On `.mn-carousel`. After the last one comes the first.
- `data-mn-infinite` (`boolean`): On `.mn-carousel`. Scrolls endlessly in both directions, repeating photos seamlessly without rewinding.
- `data-mn-autoplay-ms` (`number`): On `.mn-carousel`. It moves on its own every so many milliseconds, 1200 at least.
- `data-mn-friction` (`number`, default `2.6`): On `.mn-carousel`. How soon it stops once released: more is sooner.
- `data-mn-wheel` (`"true" | "false"`, default `"true"`): On `.mn-carousel`. It moves with the trackpad, and with the wheel and Shift.
- `.mn-carousel-track` (`class`): The row that slides, with the photos inside.
- `.mn-carousel-item` (`class`): Each photo. It can be a link or a button.
- `data-mn-aspect` (`"16:9" | "9:16" | "1:1" | "3:4"`, default `"1:1"`): On `.mn-carousel-item`. Its ratio, with `"uncontained-multi-aspect"`.
- `disabled`, `aria-disabled` (`boolean / "true"`): On `.mn-carousel-item`. It fades and can’t be pressed.
- `.mn-carousel-media` (`class`): The image, or what holds it. It’s cropped to fill its space.
- `.mn-carousel-caption` (`class`): The text over the photo. It goes away when the photo gets small.
- `.mn-carousel-prev`, `.mn-carousel-next` (`class`): The buttons to go back and forward. They go directly in `.mn-carousel`.

## JavaScript

- `enhanceCarousel(el, options?)` (`CarouselHandle`): Options: `variant`, `orientation`, `index`, `itemWidth`, `gap`, `loop`, `infinite`, `autoplayMs`, `friction`, `wheel`, and `onChange`. Returns how to remove it, with `goTo(index)` and `getIndex()`.
- `goTo(index, { instant, silent }?)` (`void`): Brings a photo to the front. With `instant`, at once; with `silent`, without telling.

## Events

- `change` (`CustomEvent<CarouselDetail>`): Another photo is in front: `{ index }`.

## Notes

- It’s 220px tall, and 268px with the buttons. To change it, use `block-size`.
- You can add or remove photos at any time.
- It only responds to sideways gestures, so the page scrolls as usual even with a finger on it.
- If you import the CSS by component: carousel.min.css.
- With `loop`, going from the last one to the first rewinds across the whole row; use `infinite` for a seamless endless loop in both directions.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes to the photo in front, and then leaves the carousel. If the photos have links inside, it goes from one to the next. |
| `← / →` | Goes to the photo beside it. If it moves from top to bottom, with ↑ and ↓. |
| `Home / End` | Goes to the first or the last one. |
| `Enter / Space` | Presses the photo, if it’s a button. A link, only with Enter. |

- The focus goes to a photo, not to the carousel, and brings it into view.
- The ring has two colors, so that it stands out on any photo.
- It can be browsed without dragging: with the buttons, the keyboard, or the wheel.
- The text can be read over any photo: behind it there’s always at least 56% black.
- With prefers-reduced-motion, all the photos have the same size, the row changes at once, and it doesn’t move on its own.
- If the page scrolls down, add a “Show all” button that opens all the photos, so that no one has to swipe sideways.
- If it moves on its own, add a button to stop it. It also stops with the pointer over it or with the focus inside.
- When the text already says what is seen, leave `alt` empty.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `block-size` | 220px | With the buttons, 268px |
| Large photo | `data-mn-item-width` | 280px | The width it aims for: it adjusts so that the row is full |
| Small photo | `data-mn-variant` | 40–56px | In Multi-browse, Hero, and Center hero |
| Between photos | `data-mn-gap` | 8px | In full-screen, 16px |
| At the sides | `padding-inline` | 16px | As Material says. The page sets it |
| Text margin | `.mn-carousel-caption` | 16px | From the edge of the photo |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Corners | `--mn-shape-xl` | 28px | When pressed, 16px. In full-screen from top to bottom, square |
| While the photo loads | `--mn-color-surface-container-highest` | color | - |
| Text | `--mn-color-scrim / --mn-color-on-scrim` | background / text | The background fades out upwards |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and when pressed | `:hover / :active` | 8% / 10% | Only if it’s a link or a button. On hover, also a shadow |
| With the focus | `:focus-visible` | 3px | Drawn inside, so that all of it shows |
| Disabled | `:disabled` | 38% | The photo and its text |
| High contrast | `forced-colors` | border | The text goes over a plain background |
