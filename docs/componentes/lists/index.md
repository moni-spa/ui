# Lists

Rows of text and images to read, pick and sort.

A list gathers similar rows so people can find something at a glance and act on it.

- Rows of the same height, easy to scan from top to bottom.
- An image up front to recognize them by; a detail or a control at the end.
- On one continuous surface or as separate cards with a slim gap.
- Pick one row or several, or swipe them to archive or delete.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

A list is HTML and CSS. With `data-mn-selectable` its rows can be chosen, with `data-mn-arrows` the arrows go from one action to the next, and inside `.mn-swipe-reveal` they slide. `enhanceAll()` looks after all of that.

**HTML**

```html
<ul class="mn-list" data-mn-variant="segmented">
  <li class="mn-list-item">
    <span class="mn-avatar">E</span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Elena Gil</span>
      <span class="mn-list-item-supporting">Saturday works for me</span>
    </span>
    <span class="mn-list-item-trailing">9:24</span>
  </li>
</ul>
```

**To choose from**

```html
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-check="end" aria-label="Folders">
  <button type="button" class="mn-list-item" data-mn-value="inbox" data-mn-selected>
    <svg>...</svg>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Main inbox</span>
      <span class="mn-list-item-supporting">8 unread messages</span>
    </span>
  </button>
  <button type="button" class="mn-list-item" data-mn-value="starred">
    <span class="mn-list-item-body"><span class="mn-list-item-headline">Favorites</span></span>
  </button>
</div>
```

**JavaScript**

```ts
import { enhanceList, enhanceSwipeReveal } from '@moni-labs/ui';

const folders = enhanceList(list, {
  selectable: true,
  onChange: ({ values }) => showFolder(values[0]),
});
folders.setValue('starred');

const swipe = enhanceSwipeReveal(row, {
  dismissible: 'trailing',
  onAction: ({ action }) => console.log(action),
});
swipe.reveal('trailing'); // shows the actions of a side
swipe.reset(); // closes the row, or brings it back
```

## Examples

### Types

The same inbox on one continuous surface or as separate cards. Tap a row to select it.

```html
<!-- 1. Continuous -->
<div class="mn-list" data-mn-selectable aria-label="Messages">
  <button type="button" class="mn-list-item" data-mn-selected>
    <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="" /></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Elena Gil</span>
      <span class="mn-list-item-supporting">Saturday works for me</span>
    </span>
    <span class="mn-list-item-trailing">9:24</span>
  </button>
</div>

<!-- 2. As cards; with data-mn-surface="surface" the rows are white -->
<div class="mn-list" data-mn-variant="segmented" data-mn-surface="surface" data-mn-selectable aria-label="Messages">
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>
```

### Lines

One for the name alone, two to add a detail, and three to give context.

```html
<div class="mn-list" data-mn-variant="segmented">
  <div class="mn-list-item">
    <svg>...</svg>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Archived</span>
    </span>
  </div>
  <div class="mn-list-item">
    <img class="mn-list-item-media" src="./media/forest-trail.webp" alt="" />
    <span class="mn-list-item-body">
      <span class="mn-list-item-overline">Tomás Vega</span>
      <span class="mn-list-item-headline">Saturday hike</span>
      <span class="mn-list-item-supporting">24 new photos</span>
    </span>
  </div>
</div>

<!-- Compact -->
<div class="mn-list" style="--mn-density: -2">...</div>
```

### Content

What helps recognize the row goes first; a detail or a control goes last.

```html
<!-- 1. Icon -->
<div class="mn-list-item"><svg>...</svg><span class="mn-list-item-body">...</span></div>

<!-- 2. Photo or initial -->
<div class="mn-list-item"><span class="mn-avatar">B</span><span class="mn-list-item-body">...</span></div>

<!-- 3. Thumbnail -->
<div class="mn-list-item"><img class="mn-list-item-media" src="..." alt="" /><span class="mn-list-item-body">...</span></div>

<!-- 4. Figure -->
<div class="mn-list-item"><span class="mn-list-item-body">...</span><span class="mn-list-item-trailing">8:10</span></div>

<!-- 6. Switch -->
<div class="mn-list-item">
  <span class="mn-list-item-body">...</span>
  <mn-switch checked aria-label="Preview"></mn-switch>
</div>
```

### Selection

Each list uses a single mode. Try the last two: on a keyboard, the arrows go through the rows and Space picks one.

```html
<!-- 2. One -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-check="end" aria-label="Show">
  <button type="button" class="mn-list-item">...</button>
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>

<!-- 3. Several -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-multiple data-mn-check="end" aria-label="Add">
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>
```

### Color

Rows stand out by contrast with the background. Pick another to compare the selection.

```html
<!-- 1. Light rows on a tinted background -->
<div class="mn-list" data-mn-variant="segmented" data-mn-surface="surface">...</div>

<!-- 2. Tinted rows on a white background -->
<div class="mn-list" data-mn-variant="segmented">...</div>

<!-- 3. Strong selection -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selection-tone="primary">...</div>
```

### States

The corners open up as you hover, focus, or press the row.

```html
<div class="mn-list" data-mn-variant="segmented">
  <button type="button" class="mn-list-item">...</button>
  <button type="button" class="mn-list-item" disabled>...</button>
</div>

<!-- While it is dragged to another place -->
<div class="mn-list-item" data-mn-dragging>...</div>
```

### Expandable

Tap a group to see what it holds without leaving the list.

```html
<div class="mn-list" data-mn-variant="segmented">
  <details class="mn-list-expand" open>
    <summary class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Groups</span></span>
    </summary>
    <button type="button" class="mn-list-item">...</button>
    <button type="button" class="mn-list-item">...</button>
  </details>
</div>
```

### Swipe

Drag a row to one side. On a keyboard, use the left and right arrow keys.

```html
<ul class="mn-list" data-mn-variant="segmented">
  <li class="mn-swipe-reveal" data-mn-dismissible="both">
    <div class="mn-swipe-actions" data-mn-side="leading">
      <button type="button" class="mn-swipe-action" data-mn-squished data-mn-dismiss data-mn-action="archive">Archive</button>
    </div>
    <div class="mn-swipe-actions" data-mn-side="trailing">
      <button type="button" class="mn-swipe-action" data-mn-squished data-mn-destructive data-mn-action="delete">Delete</button>
    </div>
    <div class="mn-swipe-content">
      <div class="mn-list-item">...</div>
    </div>
  </li>
</ul>
```

### Reorder

Drag a row by its handle, or move it with the keyboard using Alt and the up and down arrow keys.

```html
<div class="mn-list" data-mn-variant="segmented" data-mn-reorderable aria-label="Priorities">
  <div class="mn-list-item" data-mn-value="tickets">
    <span class="mn-list-drag-handle" aria-hidden="true"><svg>...</svg></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Confirm tickets</span>
    </span>
  </div>
  <div class="mn-list-item" data-mn-value="hut">
    <span class="mn-list-drag-handle" aria-hidden="true"><svg>...</svg></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Book mountain hut</span>
    </span>
  </div>
</div>
```

### With checkboxes

When each row is a `<label>` with a checkbox or a radio button inside, the browser does the choosing: the row paints itself and the form sends its value.

```html
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable role="group" aria-label="Alerts">
  <label class="mn-list-item">
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Mentions</span>
      <span class="mn-list-item-supporting">In your groups only</span>
    </span>
    <span class="mn-checkbox"><input type="checkbox" name="alerts" value="mentions" checked /></span>
  </label>
</div>
```

### Links and actions

With `data-mn-arrows`, Tab enters the list just once and the arrows go from one row to the next.

```html
<ul class="mn-list" data-mn-variant="segmented" data-mn-arrows>
  <li>
    <a class="mn-list-item" href="/albums/forest">
      <span class="mn-list-item-body"><span class="mn-list-item-headline">The forest</span></span>
    </a>
  </li>
  <li>
    <a class="mn-list-item" href="/albums/beach">
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Beach day</span></span>
    </a>
  </li>
</ul>
```

### Delete with a swipe, and undo it

The row goes away, and a message lets people get it back with `reset()`.

```ts
import { enhanceSwipeReveal, showSnackbar } from '@moni-labs/ui';

const swipe = enhanceSwipeReveal(row, {
  dismissible: 'both',
  onDismiss: () => {
    showSnackbar('Message deleted', { actionLabel: 'Undo', onAction: () => swipe.reset() });
  },
});
```

### Reorder rows

With `reorderable`, each move fires `reorder` with the indices and the current order.

```ts
import { enhanceList } from '@moni-labs/ui';

const list = document.querySelector<HTMLElement>('.mn-list')!;
enhanceList(list, {
  reorderable: true,
  onReorder: ({ from, to, order }) => saveOrder(from, to, order),
});
```

## React and Vue

### `<List>`

Rows of the same kind. With `selectable` they are to choose from.

- `label` (`string`): What the rows are, for screen readers. It is needed when they can be chosen.
- `variant` (`"standard" | "segmented"`): `segmented` gives each row a surface of its own.
- `selectable` (`boolean`): Its rows can be chosen, with a click or with the keyboard.
- `multiple` (`boolean`): Several can be chosen at once.
- `selectionRequired` (`boolean`): With `multiple`, the last one cannot be left.
- `value`, `defaultValue` (`string`): `value` of the chosen row.
- `values`, `defaultValues` (`readonly string[]`): `value` of every chosen row, with `multiple`.
- `name` (`string`): Name in the form, which receives the `value` of each chosen row.
- `check` (`"start" | "end"`): A check in the chosen rows, before or after their content, so that color is not the only sign.
- `selectionTone` (`"primary" | "secondary"`, default `"secondary"`): Color of the chosen rows.
- `arrows` (`boolean`): For rows that do something: the arrows go from one to another, and the Tab key only stops once.
- `reorderable` (`boolean`): Rows can be reordered by dragging or with `Alt+ArrowUp` and `Alt+ArrowDown`.
- `onChange` (event, `CustomEvent<ListDetail>`): A row has been chosen or left: `detail` has `item`, `selected` and the `values` of every chosen row.
- `onReorder` (event, `CustomEvent<ListReorderDetail>`): A row has been moved to a new position: `detail` has `item`, `from`, `to` and `order`.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

In Vue, also: `v-model`, `v-model:value`, `v-model:values`.

### `<ListItem>`

A row of a list. Its title goes inside.

- `value` (`string`): What it stands for in a `List` to choose from. By default, its title.
- `selected` (`boolean`): It is the chosen one. In a list that chooses, its `value` or its `values` say so.
- `interactive` (`boolean`): Makes it a button. A link is so already.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `leading` (`content`): An icon, an avatar or a photo before the text.
- `overline` (`content`): Small text over the title.
- `supporting` (`content`): Text under the title.
- `trailing` (`content`): What goes at the end: a date, an icon or a control.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<ListItemMedia>`

The photo of a row.

- `src` (`string`): Address of the picture. Without it, it holds whatever goes inside.
- `alt` (`string`): What the picture shows. Empty if it is only decoration.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<ListExpand>`

A row that opens more rows under it. Several with the same `name` only leave one open.

- `summary` (required, `content`): Title of the row that always shows.
- `leading` (`content`): An icon, an avatar or a photo before the text.
- `overline` (`content`): Small text over the title.
- `supporting` (`content`): Text under the title.
- `trailing` (`content`): What goes at the end: a date, an icon or a control.

### `<SwipeReveal>`

A row that slides sideways to show its actions.

- `leading` (`content`): The `SwipeAction` that show when it slides towards the end.
- `trailing` (`content`): The `SwipeAction` that show when it slides towards the start.
- `dismissible` (`"leading" | "trailing" | "none" | "both"`, default `"none"`): Sides on which a long swipe takes the row away.
- `overshoot` (`number`): How far it goes past its actions, in pixels. By default, 12.
- `threshold` (`number`): Part of the actions that has to show for the row to stay open when it is let go. By default, 0.5.
- `onReveal` (event, `CustomEvent<SwipeRevealDetail>`): The actions of a side show, or they hide: `detail` has the `side`, or `null`.
- `onAction` (event, `CustomEvent<SwipeActionDetail>`): An action has been pressed: `detail` has `action`, `button` and `side`. With `preventDefault()` the row stays open.
- `onDismiss` (event, `CustomEvent<SwipeDismissDetail>`): The row goes away: `detail` has `side`, and `finished`, a promise for the moment to take it out of the page. With `preventDefault()` it stays.

### `<SwipeAction>`

One of the actions of a `SwipeReveal`.

- `action` (`string`): What it is called in `onAction`. By default, its text.
- `destructive` (`boolean`): It deletes something: it is red, and the row goes away.
- `dismiss` (`boolean`): The row goes away too, without the red: to archive, for example.

## Classes and attributes

- `.mn-list` (`class`): The rows, one under another. It can be a `<ul>`, a `<div>` or a `<nav>`.
- `.mn-list-item` (`class`): A row: a `<li>` or a `<div>` to read, a `<button>` or an `<a>` to press, and a `<label>` if it holds a checkbox.
- `.mn-list-item-body` (`class`): The texts of the row: `.mn-list-item-headline` is the title, `.mn-list-item-supporting` the detail and `.mn-list-item-overline` a small line above.
- `.mn-list-item-media` (`class`): Thumbnail before the text. With `data-mn-media="video"`, in landscape.
- `.mn-list-item-trailing` (`class`): A detail at the end: the time, a count or a price.
- `data-mn-variant` (`"segmented"`): On `.mn-list`. Each row on a card of its own, with a slim gap between them.
- `data-mn-surface` (`"surface"`): On `.mn-list`. Light cards, for a tinted background.
- `data-mn-selectable` (`boolean`): On `.mn-list`. Its rows can be chosen. It needs an `aria-label`.
- `data-mn-multiple` (`boolean`): On `.mn-list`. Several can be chosen. With Shift and a click, all the ones in between.
- `data-mn-selection-required` (`boolean`): On `.mn-list` with several. The last one cannot be left.
- `data-mn-name` (`text`): On `.mn-list`. Name the form receives the value of each chosen row with.
- `data-mn-check` (`"start" | "end"`): On `.mn-list`. A check in the chosen rows, so that color is not the only sign.
- `data-mn-selection-tone` (`"primary"`): On `.mn-list`. The chosen ones, in a stronger color.
- `data-mn-arrows` (`boolean`): On `.mn-list`. The arrows go from one action to the next, and Tab only stops once.
- `data-mn-reorderable` (`boolean`): On `.mn-list`. Lets users reorder rows by dragging or with `Alt+↑` and `Alt+↓`.
- `.mn-list-drag-handle` (`class`): Optional handle inside a row to start dragging without blocking the rest.
- `data-mn-value` (`text`): On each row. Its value. Without it, its title is used.
- `data-mn-selected` (`boolean`): On each row. Chosen from the start.
- `data-mn-lines` (`"3"`): On each row. The height of three lines, when the detail takes two.
- `data-mn-dragging` (`boolean`): On each row. While it is dragged to another place.
- `.mn-list-expand` (`class`): A `<details>` with more rows inside. The one that always shows is its `<summary>`.
- `.mn-swipe-reveal` (`class`): A row that slides. It holds `.mn-swipe-content` and, on one side or on both, `.mn-swipe-actions` with each `.mn-swipe-action`.
- `data-mn-dismissible` (`"none" | "leading" | "trailing" | "both"`, default `"none"`): On `.mn-swipe-reveal`. Sides on which a long swipe takes the row away.
- `data-mn-threshold` (`number`, default `0.5`): On `.mn-swipe-reveal`. Part of the actions that has to show for the row to stay open.
- `data-mn-overshoot` (`number`, default `12`): On `.mn-swipe-reveal`. Pixels it can go past its actions.
- `data-mn-side` (`"leading" | "trailing"`): On `.mn-swipe-actions`. Which side of the row they are on.
- `data-mn-action` (`text`): On each `.mn-swipe-action`. Name it has in the action event. Without it, its text.
- `data-mn-dismiss` (`boolean`): On each `.mn-swipe-action`. Pressing it takes the row away.
- `data-mn-destructive` (`boolean`): On each `.mn-swipe-action`. The same, and in the error color too.
- `data-mn-squished` (`boolean`): On each `.mn-swipe-action`. It gets wider as the row slides.

## JavaScript

- `enhanceList(list, options?)` (`ListHandle`): Options: `selectable`, `multiple`, `selectionRequired`, `reorderable`, `name`, `onChange` and `onReorder`. Returns how to undo it, with `getValue()` and `setValue(values)`.
- `enhanceSwipeReveal(row, options?)` (`SwipeRevealHandle`): Options: `dismissible`, `threshold`, `overshoot`, `onReveal`, `onAction` and `onDismiss`. Returns how to undo it, with `reveal(side)`, which closes it without a side, and `reset()`.

## Events

- `change` (`CustomEvent<ListDetail>`): On the list. A row has been chosen or left: `{ item, selected, values }`.
- `reorder` (`CustomEvent<ListReorderDetail>`): On the list. A row has been moved to a new index: `{ item, from, to, order }`.
- `reveal` (`CustomEvent<SwipeRevealDetail>`): On the row that slides. The actions of a side show: `{ side }`. When they hide, it is `null`.
- `action` (`CustomEvent<SwipeActionDetail>`): An action has been pressed: `{ action, button, side }`. With `preventDefault()` the row stays open.
- `dismiss` (`CustomEvent<SwipeDismissDetail>`): The row goes away: `{ side, finished }`. With `preventDefault()` it stays.

## Notes

- A row that has gone away is still in the page, folded. Remove it when the `finished` promise resolves, or bring it back with `reset()`.
- If you import the CSS by component: containment.min.css.
- A group only opens with an animation in Chrome and Edge, from version 131. In the other browsers, all at once.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Enters just once in a list to choose from, or in one with `data-mn-arrows`. In the others, it goes through each action. |
| `↑ / ↓` | Goes to the next row, or to the previous one. |
| `Home / End` | Goes to the first one, or to the last one. |
| `Letters` | Goes to the row that starts that way. |
| `Enter / Space` | Chooses the row, or does what its button or its link does. |
| `Ctrl + A` | Where several can be chosen, chooses all of them or none. |
| `← / →` | On a row that slides, shows the actions of that side and goes from one to the next. |
| `Escape` | Hides the actions, and the focus goes back to the row. |

- The row with the focus has a 3px border on the inside.
- While the row is closed, Tab skips its actions. A screen reader still finds them, and reaching one opens the row.
- When a row goes away, the focus goes to the one that takes its place.
- A row is 56 pixels tall, and never less than 44. The actions take the whole height.
- With forced colors, the chosen row uses the highlight color of the system.
- With prefers-reduced-motion, rows open, leave and round their corners without moving.
- Nothing shows that a row can slide. Offer the same in a button or in a menu.
- If something gets deleted, show a message that can undo it.
- A single control per row: with two, nobody knows which one counts.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Row | `.mn-list-item` | 56px | Tall. With a detail, 72px. With three lines, 88px |
| More compact | `data-mn-density` | 4px | What it loses at each level, down to 44px |
| At the sides | `padding-inline` | 16px | Between its parts, 12px |
| Icon | `.mn-list-item > svg` | 20px | - |
| Thumbnail | `.mn-list-item-media` | 56 × 56px | For a video, 114 × 64px |
| Between tiles | `data-mn-variant="segmented"` | 2px | - |
| Action of a swipe | `.mn-swipe-action` | 72px | Wide, at least |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Texts | `--mn-color-on-surface / --mn-color-on-surface-variant` | title / detail | - |
| Tile | `--mn-color-surface-container-low` | color | Or `surface`, with `data-mn-surface` |
| Chosen | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / text | Or the ones of `primary-container`, with `data-mn-selection-tone` |
| While it is dragged | `--mn-color-tertiary-container / --mn-elevation-4` | background / shadow | - |
| Action that deletes | `--mn-color-error / --mn-color-on-error` | background / text | The others, the ones of `secondary-container` |
| Corners | `--mn-shape-lg / --mn-shape-xs` | 16px / 4px | At the ends of the list, and between tiles |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | The corners open to 12px and to 16px |
| With the focus | `:focus-visible` | 3px | A border on the inside |
| Chosen | `aria-selected` | 16px | All four corners, and its color |
| While it is dragged | `data-mn-dragging` | 16% | - |
| Disabled | `:disabled` | 38% | - |
| High contrast | `forced-colors` | color | The chosen one takes the selection color of the system, and each tile has a border |
