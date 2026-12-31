# Badges

A dot or a number that says there is something new.

A badge tells people something is new: a dot or a number on top of an icon.

- A dot for news; a number when the amount matters.
- Four characters at most: from a thousand up, 999+.
- On the top corner of the icon, growing outward.
- Goes away when the destination opens or nothing is left.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

It is HTML with classes, without JavaScript. Your page writes the number.

**HTML**

```html
<button class="mn-button mn-icon-button" aria-label="Alerts, 5 unread">
  <span class="mn-badge-anchor">
    <svg>...</svg>
    <span class="mn-badge" data-mn-position="top-end">5</span>
  </span>
</button>
```

## Examples

### Sizes

The dot doesn’t say how many; the number, in two heights, does.

```html
<!-- Dot -->
<span class="mn-badge" data-mn-dot></span>

<!-- Number -->
<span class="mn-badge">3</span>

<!-- Large number -->
<span class="mn-badge" data-mn-size="l">3</span>
```

### Content

The number grows outward to keep the icon clear, up to four characters.

```html
<span class="mn-badge">3</span>
<span class="mn-badge">10</span>
<span class="mn-badge">99+</span>
<span class="mn-badge">999+</span>
```

### Color

Red is the default. Only change it when the alert means something else.

```html
<span class="mn-badge">3</span>
<span class="mn-badge calm">3</span>

<style>
  .calm {
    background: var(--mn-color-primary);
    color: var(--mn-color-on-primary);
  }
</style>
```

### Outline

A ring in the background color sets the badge apart from the button or photo.

```html
<div class="panel">
  <span class="mn-badge-anchor">
    <button class="mn-button mn-icon-button" aria-label="Messages, 7 unread">
      <svg>...</svg>
    </button>
    <span
      class="mn-badge"
      data-mn-position="top-end"
      data-mn-outlined
      aria-hidden="true"
    >7</span>
  </span>
</div>

<style>
  .panel {
    background: var(--mn-color-secondary-container);
    --mn-badge-ring-color: var(--mn-color-secondary-container);
  }
</style>
```

### In context

Open Messages, Alerts, or Favorites: its badge goes away as you enter.

```html
<nav class="mn-nav-bar" aria-label="Sections">
  <a class="mn-nav-item" href="/messages" aria-label="Messages, 6 unread">
    <span class="mn-nav-item-pill">
      <span class="mn-badge-anchor">
        <svg>...</svg>
        <span class="mn-badge" data-mn-position="top-end">6</span>
      </span>
    </span>
    <span>Messages</span>
  </a>
  ...
</nav>
```

### Position

Top end is the usual spot. Switch corners when something else is already there.

```html
<span class="mn-badge-anchor">
  <span class="mn-avatar">AR</span>
  <span class="mn-badge" data-mn-position="bottom-end" data-mn-outlined>4</span>
</span>
```

### Counter

Receive alerts and read them: the number grows, stops at 999+, and leaves at zero.

```ts
function setUnread(count: number) {
  badge.textContent = count > 999 ? '999+' : String(count);
  badge.hidden = count === 0;
  bell.setAttribute('aria-label', count ? `Alerts, ${count} unread` : 'Alerts');
}
```

### In React

Without `content` nothing shows, so there is no need to take it out.

```tsx
import { Badge, Icon, IconButton } from '@moni-labs/ui-react';

export function Favorites({ added }: { added: number }) {
  return (
    <IconButton label={added ? `Favorites, ${added} new` : 'Favorites'}>
      <Badge content={added > 0 && added}>
        <Icon name="favorite" />
      </Badge>
    </IconButton>
  );
}
```

### In Vue

A dot, without a number.

```vue
<script setup lang="ts">
import { Badge, Icon, IconButton } from '@moni-labs/ui-vue';

defineProps<{ hasNews: boolean }>();
</script>

<template>
  <IconButton :label="hasNews ? 'Favorites, something new' : 'Favorites'">
    <Badge :dot="hasNews">
      <Icon name="favorite" />
    </Badge>
  </IconButton>
</template>
```

## React and Vue

### `<Badge>`

A notice over an icon or a photo. It is not read aloud: whatever it says also has to be in the text of the control.

- `content` (`content`): What it says: a number or a very short text. Without it, and without `dot`, nothing shows.
- `position` (`"bottom-start" | "bottom-end" | "top-start" | "top-end"`, default `"top-end"`): Corner where it goes, around what is inside.
- `dot` (`boolean`): Only a dot, without text.
- `size` (`"l"`): `l` is 20 px tall instead of 16.
- `outlined` (`boolean`): With a ring of the color of the page around it.

## Classes and attributes

- `.mn-badge` (`class`): The badge, with its number inside. Empty, it is a dot.
- `.mn-badge-anchor` (`class`): Goes around an icon, a photo or a button and its badge, so that it sits on a corner.
- `data-mn-position` (`"top-end" | "top-start" | "bottom-end" | "bottom-start"`): On `.mn-badge`. The corner where it goes. Without it, it goes after, as one more text.
- `data-mn-dot` (`boolean`): On `.mn-badge`. Only a dot, without text.
- `data-mn-size` (`"l"`): On `.mn-badge`. It is 20px tall instead of 16.
- `data-mn-outlined` (`boolean`): On `.mn-badge`. A ring of the color of the page sets it apart from what is under it.
- `--mn-badge-ring-color` (`color`, default `--mn-color-surface`): The color of that ring. It applies to all the ones inside.
- `--mn-badge-dot-size` (`length`, default `6px`): The size of the dot.

## Notes

- Once nothing is pending, hide it with `hidden`: if you empty it, a dot shows.
- The number is not cut by itself: from a thousand on, write `999+`.
- Say the number in the `aria-label` of the button or the link too. If the badge is outside of it, add `aria-hidden="true"`.
- If you import the CSS by component: containment.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `None` | It is not a control. |

- The focus goes to the button or the link that has it.
- The number has a contrast of 4.5:1 or more with the colors of the theme.
- If you change the color, use a pair of the theme, such as `primary` and `on-primary`.
- It does not move.
- A dot does not say what has happened: say it in the `aria-label`.
- If the number changes while someone looks at the page, say it in a text with `role="status"` too.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Dot | `data-mn-dot` | 6px | - |
| Number | `.mn-badge` | 16px | Its height. With one digit it is a circle; with 999+ it is 34px wide |
| Large number | `data-mn-size="l"` | 20px | - |
| On an icon | `data-mn-position` | 12 × 14px | What it covers. The dot, 6 × 6px. The rest grows outward |
| On a photo | `.mn-avatar` | on its edge | On an icon button too |
| Ring | `data-mn-outlined` | 2px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Background | `--mn-color-error` | color | - |
| Text | `--mn-color-on-error` | color | - |
| Type | `--mn-type-label-small-size` | 11px | - |
| Ring | `--mn-badge-ring-color` | color | The one of the page, unless told otherwise |
| Corners | `--mn-shape-full` | round | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On pressing | `data-mn-position` | lets it through | The press gets to what is under it |
| High contrast | `forced-colors` | border | The dot is also filled |
