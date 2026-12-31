# Avatar, callout & skeleton

People you recognize, notices next to what they affect and gaps while something loads.

Avatars show who each person is, callouts say something important, and skeletons hint at what is about to arrive. If there is nothing to show, the empty state says so and suggests what to do.

- A photo, an initial or an icon, in three sizes.
- In a group, each face covers part of the one before, and a counter holds the rest.
- A callout stays next to what it affects until it is closed or solved.
- Skeletons take the shape of what is coming: nothing jumps when it arrives.
- An empty state explains what is missing and how to start.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/containment.min.css`.

## Use

No JavaScript needed: each one is HTML with its class.

**Avatars**

```html
<span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
<span class="mn-avatar" data-mn-variant="tertiary" role="img" aria-label="Nora Díaz">N</span>

<!-- Several, and a button with the rest -->
<div class="mn-avatar-group">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-avatar"><img src="./media/portrait-studio-2.webp" alt="Tomás Vega" /></span>
  <button type="button" class="mn-avatar" data-mn-variant="surface" aria-label="Show 4 more">+4</button>
</div>
```

**Callout**

```html
<div class="mn-callout" data-mn-variant="warning">
  <span class="mn-callout-icon" aria-hidden="true"><svg>...</svg></span>
  <strong class="mn-title-small mn-emphasized">One reply missing</strong>
  <span class="mn-body-medium">Nora has not replied.</span>
  <div class="mn-callout-actions">
    <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Remind them</button>
  </div>
  <span class="mn-callout-close">
    <button type="button" class="mn-button mn-icon-button" data-mn-size="xs" aria-label="Close notice"><svg>...</svg></button>
  </span>
</div>
```

**Loading**

```html
<section id="news" aria-label="News" aria-busy="true">
  <span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true"></span>
  <span class="mn-skeleton" style="inline-size: 60%" aria-hidden="true"></span>
</section>
```

**Empty state**

```html
<div class="mn-empty-state">
  <span class="mn-empty-state-icon" aria-hidden="true"><svg>...</svg></span>
  <span class="mn-empty-state-title mn-title-medium">No albums yet</span>
  <span class="mn-body-medium">Create the first one to keep your photos together.</span>
  <div class="mn-empty-state-actions">
    <button type="button" class="mn-button">Create album</button>
  </div>
</div>
```

## Examples

### Avatars

A photo if there is one. If not, something that sets that person or group apart.

```html
<!-- 1. Photo -->
<span class="mn-avatar" data-mn-size="l"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>

<!-- 2. Initial -->
<span class="mn-avatar" data-mn-size="l" data-mn-variant="tertiary" role="img" aria-label="Nora Díaz">N</span>

<!-- 3. Icon -->
<span class="mn-avatar" data-mn-size="l" data-mn-variant="surface" role="img" aria-label="Guest"><svg>...</svg></span>

<!-- 4. Square -->
<span class="mn-avatar" data-mn-size="l" data-mn-shape="square"><img src="./media/modern-pavilion.webp" alt="North room" /></span>
```

### Sizes

The more a person matters on the screen, the larger their avatar.

```html
<span class="mn-avatar" data-mn-size="s">...</span>
<span class="mn-avatar">...</span>
<span class="mn-avatar" data-mn-size="l">...</span>
```

### Groups and availability

Tap the counter to see the whole team. The dot always comes with its text.

```html
<!-- 1. Group -->
<div class="mn-avatar-group">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-avatar"><img src="./media/portrait-studio-2.webp" alt="Tomás Vega" /></span>
  <button type="button" class="mn-avatar" data-mn-variant="surface" aria-label="Show 4 more">+4</button>
</div>

<!-- 2. Availability -->
<span class="mn-badge-anchor">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-badge" data-mn-outlined data-mn-position="bottom-end" aria-hidden="true"
        style="--mn-badge-dot-size: 12px; background: var(--mn-color-success)"></span>
</span>
<span>Available</span>
```

### Callouts

Color, icon and title say the same thing. Close them or answer what they ask.

```html
<!-- 1. With a button to close it -->
<div class="mn-callout" data-mn-variant="info">
  <span class="mn-callout-icon" aria-hidden="true"><svg>...</svg></span>
  <strong class="mn-title-small mn-emphasized">The hall opens at 9:00</strong>
  <span class="mn-body-medium">Bring the material before then.</span>
  <span class="mn-callout-close">
    <button type="button" class="mn-button mn-icon-button" data-mn-size="xs" aria-label="Close notice"><svg>...</svg></button>
  </span>
</div>

<!-- 3. With what can be done about it -->
<div class="mn-callout" data-mn-variant="warning">
  ...
  <div class="mn-callout-actions">
    <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Remind them</button>
  </div>
</div>

<!-- 4. An error that appears is read aloud -->
<div class="mn-callout" data-mn-variant="error" role="alert">...</div>
```

### Callouts in theme colors

For what is neither good nor bad: news, reminders and tips.

```html
<div class="mn-callout" data-mn-variant="primary">...</div>
<div class="mn-callout" data-mn-variant="tertiary">...</div>
<div class="mn-callout" data-mn-variant="secondary">...</div>
```

### Loading

Gaps take the same room as the content. Reload the second card: nothing moves.

```html
<div aria-busy="true">
  <span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true"></span>
  <span class="mn-skeleton" data-mn-shape="circle" aria-hidden="true"></span>
  <span class="mn-skeleton" style="inline-size: 46%; block-size: 12px" aria-hidden="true"></span>
</div>

<!-- A pulse, or no motion -->
<span class="mn-skeleton" data-mn-animation="pulse" aria-hidden="true"></span>
<span class="mn-skeleton" data-mn-animation="none" aria-hidden="true"></span>

<!-- When done, the skeleton fades out -->
<span class="mn-skeleton" data-mn-loaded aria-hidden="true"></span>
```

### When there is nothing

It says what is missing and offers the next step. Two sentences and a button are enough.

```html
<div class="mn-empty-state">
  <span class="mn-empty-state-icon" aria-hidden="true"><svg>...</svg></span>
  <span class="mn-empty-state-title mn-title-medium">No albums yet</span>
  <span class="mn-body-medium">Create the first one to keep your photos together.</span>
  <div class="mn-empty-state-actions">
    <button type="button" class="mn-button" data-mn-variant="tonal">Create album</button>
  </div>
</div>
```

### Closing a callout

The button that had the focus goes away with it: move the focus to what comes next.

```ts
const notice = document.querySelector<HTMLElement>('.mn-callout')!;
const next = document.querySelector<HTMLElement>('#guests')!;

notice.querySelector('.mn-callout-close button')!.addEventListener('click', () => {
  notice.remove();
  next.focus();
});
```

### From skeletons to content

While it loads, `aria-busy` says that something is missing. Remove it when it arrives.

```ts
const news = document.querySelector<HTMLElement>('#news')!;
const items: { title: string }[] = await (await fetch('/api/news')).json();

news.replaceChildren(
  ...items.map(({ title }) => {
    const card = document.createElement('article');
    card.textContent = title;
    return card;
  }),
);
news.removeAttribute('aria-busy');
```

### In React

```tsx
import { Avatar, AvatarGroup, Button, Callout, EmptyState, Skeleton } from '@moni-labs/ui-react';

interface Person {
  name: string;
  photo: string;
}

export function Team({ people }: { people?: Person[] }) {
  if (!people) return <Skeleton shape="rect" />;
  if (!people.length) {
    return (
      <EmptyState title="No one yet" actions={<Button>Invite</Button>}>
        Invite whoever is going to work with you.
      </EmptyState>
    );
  }
  return (
    <>
      <AvatarGroup>
        {people.map(({ name, photo }) => (
          <Avatar key={name} src={photo} alt={name} />
        ))}
      </AvatarGroup>
      <Callout variant="warning" title="One reply missing">
        Nora has not replied.
      </Callout>
    </>
  );
}
```

### In Vue

The icon, the buttons and the one that closes it each go in their own `slot`.

```vue
<script setup lang="ts">
import { Button, Callout, Icon, IconButton } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(true);
</script>

<template>
  <Callout v-if="open" variant="warning" title="One reply missing">
    Nora has not replied.
    <template #actions>
      <Button variant="text" size="xs">Remind them</Button>
    </template>
    <template #close>
      <IconButton size="xs" aria-label="Close notice" @click="open = false"><Icon name="close" /></IconButton>
    </template>
  </Callout>
</template>
```

## React and Vue

### `<Avatar>`

The photo or the initials of someone.

- `src` (`string`): Address of the photo. Without it, it shows what goes inside: initials or an icon.
- `alt` (`string`): Name of the person.
- `size` (`"s" | "l"`): 32 px with `s` or 56 with `l`. By default, 40.
- `shape` (`"square"`): A square with round corners instead of a circle.
- `variant` (`"secondary" | "tertiary" | "surface"`): Color behind the initials or the icon. By default, the main one of the theme.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<AvatarGroup>`

Several avatars, each one over part of the one before.

- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<Callout>`

A notice inside the page, next to what it is about.

- `variant` (`"primary" | "secondary" | "tertiary" | "error" | "success" | "warning" | "info"`): Its color, by what it says.
- `icon` (`content`): An icon beside the text.
- `title` (`content`): What happens, in a few words. The rest goes inside.
- `actions` (`content`): Buttons with what can be done about it.
- `close` (`content`): An `IconButton` to close it, at the other end.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<Skeleton>`

Holds the place of something that is still loading.

- `shape` (`"circle" | "rect"`): `circle` for a photo, `rect` for a picture. By default, a line.
- `animation` (`"none" | "pulse"`): How it moves. By default, a light that crosses it.
- `loaded` (`boolean`): What was missing has arrived: it fades out.

### `<EmptyState>`

What shows where there is nothing yet.

- `icon` (`content`): An icon or a picture over the text.
- `title` (`content`): What is missing, in a few words. What can be done about it goes inside.
- `actions` (`content`): Its buttons.

## Classes and attributes

- `.mn-avatar` (`class`): A photo, an initial or an icon. It can also be a `<button>` or a link.
- `data-mn-size` (`"s" | "l"`): On `.mn-avatar`. 32 or 56 pixels; without it, 40.
- `data-mn-shape` (`"square"`): On `.mn-avatar`. A square with round corners.
- `data-mn-variant` (`"secondary" | "tertiary" | "surface"`): On `.mn-avatar`. Color behind the initial or the icon; without it, the main one of the theme.
- `.mn-avatar-group` (`class`): Several avatars, each one over part of the one before.
- `--mn-avatar-ring-color` (`color`): On `.mn-avatar-group`. The ring between the faces. Give it the color of what is behind.
- `--mn-badge-dot-size` (`length`, default `6px`): On the dot that says who is available, a `.mn-badge`. How big it is: 12 pixels go well with a normal avatar.
- `.mn-callout` (`class`): A notice, with a colored bar at its start.
- `data-mn-variant` (`"primary" | "secondary" | "tertiary" | "info" | "success" | "warning" | "error"`): On `.mn-callout`. Its color, by what it says.
- `.mn-callout-icon` (`class`): The icon, next to the bar.
- `.mn-callout-actions` (`class`): The buttons, under the text.
- `.mn-callout-close` (`class`): The button that closes it, at the other end.
- `.mn-skeleton` (`class`): The place of something that is loading: a line, as long as you want.
- `data-mn-shape` (`"circle" | "rect"`): On `.mn-skeleton`. A 48-pixel circle, for a photo, or a rectangle, for a picture.
- `data-mn-animation` (`"pulse" | "none"`): On `.mn-skeleton`. It pulses, or stays still; without it, a light crosses it.
- `data-mn-loaded` (`boolean`): On `.mn-skeleton`. What was missing has arrived: the gap fades out.
- `.mn-empty-state` (`class`): What shows when there is nothing, centered.
- `.mn-empty-state-icon`, `.mn-empty-state-title`, `.mn-empty-state-actions` (`class`): Inside `.mn-empty-state`: the icon, the main sentence and the buttons.

## Notes

- If you load the styles in parts, avatars and callouts are in `containment.min.css`; skeletons and the empty state, in `extras.min.css`.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through the buttons: the counter of a group, what can be done about a callout and its close button. |
| `Enter / Space` | Presses the one with the focus. |

- An avatar that is a button or a link has the same focus ring as every other button.
- When a callout closes, its button goes away: move the focus to what comes next.
- The text of the seven callouts reads well on its background: 4.5:1 or more, in light and in dark.
- With forced colors, avatars, callouts and skeletons have a border.
- With prefers-reduced-motion, skeletons stay still.
- Do not let the color of the dot say it all: put some text next to it.
- `role="alert"` interrupts what is being read. Keep it for errors.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Avatar | `.mn-avatar` | 40px | With `data-mn-size="s"`, 32px. With `"l"`, 56px |
| Avatars in a group | `.mn-avatar-group` | 20% | What each one covers of the one before, with a 2px ring between them |
| Availability dot | `--mn-badge-dot-size` | 6px | In the pictures, from 10 to 14px, depending on the avatar |
| Callout | `.mn-callout` | 16px | Inside. At the start, 24px, or 60px with an icon |
| Callout bar | `.mn-callout::before` | 4px | Wide, 8px from the edges |
| Skeleton of a line | `.mn-skeleton` | 16px | Tall, with all the width |
| Round or block skeleton | `data-mn-shape` | 48px / 120px | Tall. Change it with `block-size` |
| Empty state | `.mn-empty-state` | 448px | Wide, at most. Between its parts, 12px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Avatar | `--mn-color-primary-container / --mn-color-on-primary-container` | background / text | - |
| Square avatar | `--mn-shape-md` | 12px | - |
| Ring of the group | `--mn-avatar-ring-color` | color | The one of the page, unless you say another |
| Callout | `--mn-color-surface-container-low / --mn-color-primary` | background / bar | With `data-mn-variant`, the ones of the color you choose |
| Availability | `--mn-color-success` | color | Away, `warning`. Busy, `error`. Offline, `outline` |
| Skeleton | `--mn-color-primary` | 12% / 20% | The background, and the light that crosses it |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Avatar that can be pressed | `:hover / :active` | 8% / 10% | When it is a link or a button |
| While it loads | `data-mn-animation` | 1.4s | A light that crosses, a pulse, or nothing |
| Loaded | `data-mn-loaded` | 0% | The skeleton fades away, and lets the clicks through |
| High contrast | `forced-colors` | border | On avatars, callouts, and skeletons |
