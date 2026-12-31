# Dialogs

Windows that ask for a decision before going on.

A dialog interrupts to ask for a decision or a detail, then leaves as soon as you answer.

- Basic for short questions; full screen for filling in several fields on a phone.
- It grows with its content: just text, an icon, or a list of options.
- It closes with its buttons, with Escape, or with a tap outside.
- It can grow out of a card or a button and return to them when it closes.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

The dialog is a `<dialog>` with its classes, and a button with `commandfor` opens it. For a quick question, `confirmDialog()` is enough.

**HTML**

```html
<button type="button" class="mn-button" commandfor="delete-file" command="show-modal">
  Delete
</button>

<dialog class="mn-dialog" id="delete-file" closedby="any" aria-labelledby="delete-title">
  <h2 class="mn-dialog-title" id="delete-title">Delete the file?</h2>
  <p class="mn-dialog-body">It will be moved to the trash.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="delete-file" command="close">Cancel</button>
    <button type="button" class="mn-button"
            commandfor="delete-file" command="close" value="yes">Delete</button>
  </div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**A question**

```ts
import { confirmDialog } from '@moni-labs/ui';

const isSure = await confirmDialog({
  title: 'Delete the file?',
  body: 'It will be moved to the trash.',
  confirmLabel: 'Delete',
  destructive: true,
});
```

**From a button**

```html
<button type="button" class="mn-button" data-mn-morph-for="new-note">New note</button>

<dialog class="mn-dialog" id="new-note" closedby="any" aria-labelledby="note-title">
  <h2 class="mn-dialog-title" id="note-title">New note</h2>
  <div class="mn-dialog-body">...</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

## Examples

### Types

A basic dialog floats over the screen; a full-screen one takes it over. Open them both.

```html
<button type="button" class="mn-button" commandfor="sound" command="show-modal">
  Alert sound
</button>

<!-- Basic -->
<dialog class="mn-dialog" id="sound" closedby="any" aria-labelledby="sound-title">
  <h2 class="mn-dialog-title" id="sound-title">Alert sound</h2>
  <div class="mn-dialog-body">...</div>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="sound" command="close">Cancel</button>
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="sound" command="close" value="ok">OK</button>
  </div>
</dialog>

<!-- Full screen on a phone; with more room, in the middle -->
<dialog class="mn-dialog" id="timer" data-mn-fullscreen aria-labelledby="timer-title">
  ...
</dialog>
```

### Content

A title is enough for many questions. Add an icon or a list only if it helps people decide.

```html
<dialog class="mn-dialog" id="muted" closedby="any" aria-labelledby="muted-title">
  <!-- The icon centers the title -->
  <span class="mn-dialog-icon" aria-hidden="true"><svg>...</svg></span>
  <h2 class="mn-dialog-title" id="muted-title">No sound</h2>
  <p class="mn-dialog-body">Your phone is on silent, so the alert will only vibrate.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text">Not now</button>
    <button type="button" class="mn-button" data-mn-variant="filled">Turn on sound</button>
  </div>
</dialog>

<!-- Before and after a list, from edge to edge -->
<hr class="mn-divider" aria-hidden="true" />
```

### Actions

Two short answers fit in a row. With three, or with long labels, they stack.

```html
<div class="mn-dialog-actions">
  <button type="button" class="mn-button" data-mn-variant="text">Discard</button>
  <button type="button" class="mn-button" data-mn-variant="filled">Save</button>
</div>

<!-- Stacked, using the whole width -->
<div class="mn-dialog-actions" style="flex-direction: column; align-items: stretch">
  <button type="button" class="mn-button" data-mn-variant="filled">Save</button>
  <button type="button" class="mn-button" data-mn-variant="tonal">Save as new</button>
  <button type="button" class="mn-button" data-mn-variant="text">Discard</button>
</div>
```

### Try it

Delete a timer: it asks before you lose it. Cancel, and nothing changes.

```ts
import { confirmDialog } from '@moni-labs/ui';

const ok = await confirmDialog({
  title: 'Delete “Pasta”?',
  body: 'You won’t be able to get it back.',
  confirmLabel: 'Delete',
  cancelLabel: 'Cancel',
  destructive: true,
});
if (ok) row.remove();
```

### Opening

Three ways in and out. Answer on each screen, or replay all three at once.

```html
<dialog class="mn-dialog from-below">...</dialog>

<style>
  /* The way in is already done: here only where it comes from changes */
  .from-below[open] {
    @starting-style { scale: 1; translate: 0 60%; }
  }
  .fade[open] {
    @starting-style { scale: 1; translate: none; }
  }
</style>
```

### From a card

Tap the card: it grows into the dialog and, once saved, returns to its place with the new value.

```html
<button type="button" class="mn-card" data-mn-interactive data-mn-morph-for="focus">
  Focus · 25 min
</button>

<dialog class="mn-dialog" id="focus" data-mn-blur-content closedby="any"
        aria-labelledby="focus-title">
  <h2 class="mn-dialog-title" id="focus-title">Focus</h2>
  <div class="mn-dialog-body">...</div>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" commandfor="focus" command="close">Save</button>
  </div>
</dialog>
```

### From a button

For quick choices: the button opens into a panel without dimming the rest.

```html
<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-morph-for="more-time">
  Add time
</button>

<div class="mn-card" id="more-time" popover>
  <span class="mn-title-medium">How much more?</span>
  <button type="button" class="mn-chip" popovertarget="more-time" popovertargetaction="hide">
    5 min
  </button>
</div>
```

### Know what has been chosen

`returnValue` is the `value` of the button that closes it. Opening it again does not clear it: empty it after reading it.

```ts
const dialog = document.querySelector<HTMLDialogElement>('#delete-file')!;

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'yes') deleteFile();
  dialog.returnValue = '';
});
```

### A question that needs an answer

With `closedby="none"` only its buttons close it. `role="alertdialog"` makes a screen reader read the text too.

```html
<dialog class="mn-dialog" id="full" role="alertdialog" closedby="none"
        aria-labelledby="full-title" aria-describedby="full-text">
  <h2 class="mn-dialog-title" id="full-title">There is no space left</h2>
  <p class="mn-dialog-body" id="full-text">Delete something to keep recording.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button"
            commandfor="full" command="close">Free up space</button>
  </div>
</dialog>
```

### Full screen on a phone

To fill in several things. Close and Save go at the top, in the same row as the title.

```html
<dialog class="mn-dialog" id="timer" data-mn-fullscreen aria-labelledby="timer-title">
  <div class="mn-row" style="align-items: center; margin-block-end: 16px">
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="timer" command="close" aria-label="Close">
      <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
    </button>
    <h2 class="mn-title-large mn-m-0 mn-grow" id="timer-title">New timer</h2>
    <button type="button" class="mn-button" commandfor="timer" command="close" value="save">
      Save
    </button>
  </div>
  <div class="mn-dialog-body">...</div>
</dialog>
```

### A panel next to its button

With `data-mn-placement`, what opens stays next to the button instead of covering it.

```html
<button type="button" class="mn-button" data-mn-morph-for="quick-note">New note</button>

<div class="mn-card" id="quick-note" data-mn-placement="top-start" popover>
  <strong class="mn-title-medium mn-emphasized">Quick note</strong>
  <p class="mn-body-small mn-text-muted">It closes with Escape or with a press outside.</p>
</div>
```

### Open it from your code

`openMorph()` takes it out of any element, and it goes back to it when it closes.

```ts
import { openMorph } from '@moni-labs/ui';

const card = document.querySelector<HTMLElement>('#trip')!;
const dialog = document.querySelector<HTMLDialogElement>('#trip-details')!;

openMorph(card, dialog, { blurContent: true });
dialog.close(); // goes back to the card
```

### In React

```tsx
import { Button, Dialog } from '@moni-labs/ui-react';
import { useState } from 'react';

export function DeleteFile({ onDelete }: { onDelete: () => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Delete</Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Delete the file?"
        actions={
          <>
            <Button variant="text" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={onDelete}>Delete</Button>
          </>
        }
      >
        It will be moved to the trash.
      </Dialog>
    </>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Button, Dialog } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const isOpen = ref(false);
const emit = defineEmits<{ delete: [] }>();
</script>

<template>
  <Button @click="isOpen = true">Delete</Button>
  <Dialog v-model="isOpen" title="Delete the file?">
    It will be moved to the trash.
    <template #actions>
      <Button variant="text" @click="isOpen = false">Cancel</Button>
      <Button @click="emit('delete')">Delete</Button>
    </template>
  </Dialog>
</template>
```

## React and Vue

### `<Dialog>`

A question or a task over the page, which waits until it is done. `onClose` says that it has closed.

- `open` (required, `boolean`): Whether it shows.
- `title` (`content`): What it asks or says, in a few words.
- `icon` (`content`): An icon over the title.
- `actions` (`content`): Its buttons.
- `closedby` (`"none" | "any" | "closerequest"`, default `"any"`): What closes it besides its buttons: also a press outside, only the Escape key, or nothing.
- `fullscreen` (`boolean`): Takes the whole screen on a phone.
- `morphFrom` (`string`): `id` of the button, the card or the FAB that it grows from when it opens, and goes back to.

In Vue, also: `v-model`, `v-model:open`.

## Classes and attributes

- `.mn-dialog` (`class`): The dialog, on a `<dialog>`. A button or `showModal()` opens it.
- `.mn-dialog-icon`, `.mn-dialog-title`, `.mn-dialog-body`, `.mn-dialog-actions` (`class`): Its parts, in this order: the icon, the title, the text, and the buttons. Use only the ones you need.
- `commandfor`, `command` (`id / "show-modal" | "close" | "request-close"`): On a button. The dialog it is about and what it does with it. `request-close` asks first, with `cancel`.
- `closedby` (`"any" | "closerequest" | "none"`, default `"closerequest"`): On `.mn-dialog`. What closes it besides its buttons: also a press outside, only Escape, or nothing.
- `data-mn-fullscreen` (`boolean`): On `.mn-dialog`. It takes the whole screen when the window is narrower than 600px.
- `data-mn-morph-for` (`id`): On a button or a card. The `<dialog>` or the panel that comes out of it.
- `data-mn-placement` (`"bottom-start" | "bottom-end" | "top-start" | "top-end"`): On what comes out of a button. It goes next to it, instead of in the middle of the window or over the button.
- `data-mn-blur-content` (`boolean`): On what comes out of a button. Its content comes into focus while it grows.
- `data-mn-hide-trigger` (`boolean`): On what comes out of a button. The button is not seen while it is open.
- `data-mn-no-scroll-lock` (`boolean`): On `<body>`. On touch screens, the page can scroll even with a dialog open.

## JavaScript

- `confirmDialog(options)` (`Promise<boolean>`): Asks something and waits for the answer: `true` with the button that accepts, and `false` in any other way. Options: `title`, `body`, `confirmLabel`, `cancelLabel`, and `destructive`.
- `enhanceMorph(trigger, options?)` (`() => void`): A button, a card, or a FAB turns into what it opens. Options: `target`, `placement`, `blurContent`, and `hideTrigger`. It returns how to remove it.
- `openMorph(trigger, target, options?)` (`() => void`): Opens it right then. Options: `placement`, `blurContent`, and `hideTrigger`. It returns how to undo it, in case you take what is open out of the page.

## Events

- `cancel` (`Event`): It is going to close because of Escape or a press outside. With `preventDefault()` it stays open.
- `close` (`Event`): It has closed. `returnValue` says with which button.

## Notes

- Current browsers understand `commandfor` and `closedby` without JavaScript; `enhanceAll()` makes them work in earlier ones too.
- If the text does not fit, only `.mn-dialog-body` scrolls: the title and the buttons stay in view.
- A calendar or a clock with `confirm` can go alone inside a `.mn-dialog`.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through what is in the dialog, without leaving it. |
| `Escape` | Closes it, except with `closedby="none"`. If there is a menu open inside, it closes the menu first. |
| `Enter / Space` | Presses the button that has the focus. |

- When it opens, the focus goes to its first control or to the one with `autofocus`. In `confirmDialog()`, to Cancel.
- When it closes, the focus goes back to where it was. What is behind does not answer while it is open.
- The buttons can be touched in 48px, even if they measure 40.
- At the end of the text, the page behind does not scroll.
- With prefers-reduced-motion, nothing grows or moves: it appears and disappears in its place.
- Always give it a title, and link it with `aria-labelledby`. If none can be seen, use `aria-label`.
- Do not open a dialog over another. For something long, use a sheet or a whole screen.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Width | `.mn-dialog` | 280–560px | With 16px free on each side of the window |
| Height | `.mn-dialog` | that of its content | At most, the one of the window minus 32px |
| Around | `padding` | 24px | Full screen, 16px |
| Corners | `--mn-shape-xl` | 28px | Full screen, 0 |
| Icon | `.mn-dialog-icon` | 24px | With 16px below |
| From the title to the text | `.mn-dialog-title` | 16px | - |
| From the text to the buttons | `.mn-dialog-body` | 24px | - |
| Between the buttons | `.mn-dialog-actions` | 8px | If they do not fit in a row they stack, with the last one on top |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Background | `--mn-color-surface-container-high` | color | - |
| Shadow | `--mn-elevation-3` | level 3 | - |
| What is behind | `--mn-color-scrim` | 32% | - |
| Icon | `--mn-color-secondary` | color | - |
| Title | `--mn-type-headline-small-size` | 24px | In `--mn-color-on-surface` |
| Text | `--mn-type-body-medium-size` | 14px | In `--mn-color-on-surface-variant` |
| Lines when the text scrolls | `--mn-color-outline-variant` | 1px | On the side where there is more to read |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| When it opens | `--mn-motion-spatial-default` | 373ms | It grows from 90% and goes up 16px |
| When it closes | `--mn-motion-effects-fast` | 121ms | - |
| From a button | `[data-mn-morph]` | 373ms / 326ms | On the way out and back, with the shape and the color of the button |
| Full screen | `[data-mn-fullscreen]` | < 600px | It depends on the width of the window |
| High contrast | `forced-colors` | border | Instead of the shadow |
