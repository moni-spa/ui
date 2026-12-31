# Snackbar

Short notices on the screen, with an optional action.

Snackbars confirm what just happened with a short message, without interrupting or asking for an answer.

- Shows at the bottom, above the navigation and the floating button.
- Stays a few seconds. With an action, it waits until you use it or close it.
- Takes a single action, such as Undo or Retry.
- Shows one at a time: if several arrive, they wait their turn.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

A single function shows a notice. If several arrive, each one waits its turn.

**JavaScript**

```ts
import { showSnackbar } from '@moni-labs/ui';

// It leaves after 4 seconds
showSnackbar('Photo saved');

// It waits until you use the action or close it
showSnackbar('Photo deleted', {
  actionLabel: 'Undo',
  onAction: () => restore(photo),
});
```

## Examples

### Content

One or two lines of text. It can carry an action and a button to close it sooner.

```ts
import { showSnackbar } from '@moni-labs/ui';

// Only text: it leaves after 4 seconds
showSnackbar('Photo saved');

// With an action: it waits until you use it or close it
showSnackbar('Album archived', {
  actionLabel: 'Undo',
  onAction: () => restore(album),
});

// With a button to close it sooner
showSnackbar('You’re offline. Photos will upload later.', {
  closeButton: true,
});
```

### Try it

Save a photo, archive the album, or upload all three. Notices appear at the edge of the window.

```ts
import { showSnackbar } from '@moni-labs/ui';

showSnackbar('Album archived', {
  actionLabel: 'Undo',
  onAction: () => restore(album),
});

// Each notice waits until the last one is gone
showSnackbar('Photo 1 of 3 uploaded');
showSnackbar('Photo 2 of 3 uploaded');
showSnackbar('Photo 3 of 3 uploaded');
```

### Position

At the bottom, it stands above the navigation and the floating button. At the top, if the bottom is taken.

```ts
import { showSnackbar } from '@moni-labs/ui';

// At the bottom, as usual. It stays clear of bars and FABs
showSnackbar('Photo saved');

// At the top, if the bottom is taken
showSnackbar('Changes saved', { position: 'top' });
```

### Delete once it can’t be undone

`onClose` says why it closed. If it wasn’t the action, nobody pressed Undo.

```ts
import { showSnackbar } from '@moni-labs/ui';

hide(photo);
showSnackbar('Photo deleted', {
  actionLabel: 'Undo',
  onAction: () => show(photo),
  onClose: (reason) => {
    if (reason !== 'action') deleteForever(photo);
  },
});
```

### One that stays

With `durationMs: 0` it doesn’t leave on its own. `showSnackbar()` returns how to close it.

```ts
import { showSnackbar } from '@moni-labs/ui';

const { dismiss } = showSnackbar('You’re offline', { durationMs: 0 });
addEventListener('online', dismiss, { once: true });
```

### One that makes the last one outdated

It takes the place of the one on the screen and of the ones that wait.

```ts
import { showSnackbar } from '@moni-labs/ui';

showSnackbar('You’re back online', { immediate: true });
```

### Somewhere else

In a wide window it can go to one side. If the bottom has a bar of your own, leave room for it.

```css
@media (min-width: 840px) {
  .mn-snackbar {
    margin-inline: 24px auto;
  }
}

.mn-snackbar {
  inset-block-end: 96px;
}
```

### In React

It’s the same function: there is nothing to put in the page.

```tsx
import { Button, showSnackbar } from '@moni-labs/ui-react';

export function ArchiveButton({ album }: { album: Album }) {
  const archive = () => {
    hide(album);
    showSnackbar('Album archived', {
      actionLabel: 'Undo',
      onAction: () => show(album),
    });
  };

  return (
    <Button variant="tonal" onClick={archive}>
      Archive
    </Button>
  );
}
```

### In Vue

The same function too.

```vue
<script setup lang="ts">
import { Button, showSnackbar } from '@moni-labs/ui-vue';

const { album } = defineProps<{ album: Album }>();

function archive() {
  hide(album);
  showSnackbar('Album archived', {
    actionLabel: 'Undo',
    onAction: () => show(album),
  });
}
</script>

<template>
  <Button variant="tonal" @click="archive">Archive</Button>
</template>
```

## Classes and attributes

- `.mn-snackbar` (`class`): The notice. `showSnackbar()` writes it: you only need it to change it with CSS.
- `.mn-snackbar-action` (`class`): Its action.
- `.mn-snackbar-close` (`class`): The button that closes it.
- `data-mn-position` (`"top"`): On `.mn-snackbar`. The one at the top has it.

## JavaScript

- `showSnackbar(message, options?)` (`{ dismiss, dismissed }`): Shows a notice, or puts it in the queue. Options: `actionLabel`, `onAction`, `durationMs`, `closeButton`, `closeLabel`, `position`, `immediate`, and `onClose`. Returns `dismiss()`, which closes it, and the promise `dismissed`, which resolves once it is gone.
- `actionLabel` (`string`): The text of its action.
- `onAction` (`() => void`): The action was pressed. The notice closes right after.
- `durationMs` (`number`, default `4000`): How long it stays. With 0 it doesn’t leave on its own. With an action it doesn’t either, unless another one is waiting.
- `closeButton` (`boolean`): A button to close it. If you say nothing, the ones that don’t leave on their own have it.
- `closeLabel` (`string`, default `"Close"`): The name of that button.
- `position` (`"bottom" | "top"`, default `"bottom"`): The edge of the window where it shows.
- `immediate` (`boolean`, default `false`): It takes the place of the one on the screen and of the ones that wait.
- `onClose` (`(reason) => void`): It closed, and why: `"action"`, `"dismiss"`, `"timeout"`, or `"escape"`.
- `clearSnackbars()` (`void`): Closes the one on the screen and forgets the ones that wait.

## Notes

- It stands above `.mn-nav-bar`, `.mn-toolbar`, and `.mn-fab`, and above the keyboard of a phone. At the top, it stands below `.mn-app-bar`.
- The time stops while the pointer or the focus is on the notice, and while the tab is hidden.
- With a dialog open it shows inside it, so that it can be used, and it goes on in the page when the dialog closes.
- The text is cut after the second line. If you need more, use a dialog.
- If you import the CSS by component: overlays.min.css.

## Accessibility

| Key | What it does |
| --- | --- |
| `Alt + G` | Takes the focus to the first button of the notice. |
| `Tab` | Goes from one button to the other. |
| `Escape` | With the focus in the notice, closes it. If it has no action and no dialog is open, closes it from anywhere. |

- It doesn’t take the focus when it appears. When it closes, the focus goes back to where it was.
- Its buttons are 40px and respond to touch in 48px.
- The text, the action, and the icon contrast with the background at least 4.5:1.
- With prefers-reduced-motion, the notice only fades in: it doesn’t grow.
- A notice that leaves on its own can go unnoticed. Say the same next to what was pressed: “Save” turns into “Saved”.
- If something has to be decided before going on, use a dialog.
- Alt + G isn’t shown anywhere: mention it in the help of your app.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `.mn-snackbar` | 48px | With two lines, 68px |
| Width | `inline-size` | 344px | At least. At most, 672px. On a narrow phone it leaves 16px on each side |
| Inner margin | `padding` | 16px | At the end, 8px after an action and 4px after the close button |
| Between the text and the buttons | `gap` | 8px | - |
| Action and close button | `.mn-snackbar-action` | 40px | They respond to touch in 48px |
| To the edge of the window | `inset-block-end` | 20px | Or the safe area of the phone, if it is larger |
| To a bar or a FAB | `.mn-nav-bar` | 12px | The same with `.mn-toolbar`, `.mn-fab`, and `.mn-app-bar` |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Container | `--mn-color-inverse-surface / --mn-color-inverse-on-surface` | background / text | - |
| Action | `--mn-color-inverse-primary` | color | - |
| Shadow | `--mn-elevation-3` | shadow | - |
| Corners | `--mn-shape-xs` | 4px | - |
| Type | `--mn-type-body-medium-size` | 14px | The action is a little bolder |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Appearing | `:popover-open` | 150 ms | It grows from its edge as it fades in |
| Leaving | `.mn-snackbar` | 75 ms | It only fades out |
| Its buttons, on hover and on press | `:hover / :active` | 8% / 10% | In the color of their text |
| Its buttons, with the focus | `:focus-visible` | 3px | A ring in the color of the action |
| High contrast | `forced-colors` | border | In place of the shadow |
