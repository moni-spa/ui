# Command palette

A window with a search box to do anything without leaving the keyboard.

It gathers everything that can be done in one search box: create, open, or change something. It opens with Ctrl + K, or with ⌘ + K on a Mac.

- It opens with the keyboard from anywhere on the page.
- It finds commands with or without accents, and by similar words too.
- Commands can go in groups, with a description and their shortcut.
- After choosing one, the window closes and focus goes back to its place.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

Commands are written in HTML or passed in a list. One palette per page is enough.

**Web Component**

```html
<button class="mn-button" id="open">Commands</button>

<mn-command-palette id="commands">
  <div role="option" data-mn-value="new" data-mn-group="Create">New note</div>
  <div role="option" data-mn-value="share" data-mn-keywords="send">Share this note</div>
</mn-command-palette>

<script type="module">
  const palette = document.querySelector('#commands');

  document.querySelector('#open').addEventListener('click', () => palette.show());
  palette.addEventListener('select', (event) => runCommand(event.detail.id));
</script>
```

**HTML**

```html
<button class="mn-button" commandfor="commands" command="show-modal">Commands</button>

<dialog class="mn-command-palette" id="commands">
  <div role="option" data-mn-value="new" data-mn-group="Create">New note</div>
  <div role="option" data-mn-value="share" data-mn-keywords="send">Share this note</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();

  const palette = document.querySelector('#commands');
  palette.addEventListener('select', (event) => runCommand(event.detail.id));
</script>
```

**JavaScript**

```ts
import { enhanceCommandPalette } from '@moni-labs/ui';

const palette = enhanceCommandPalette(element, {
  items: [{ id: 'new', label: 'New note', group: 'Create' }],
  onSelect: ({ id }) => runCommand(id),
});

palette.open();
```

## Examples

### In use

Open it, type “note”, and choose with the arrow keys and Enter.

```js
const palette = document.querySelector('mn-command-palette');

palette.items = [
  { id: 'new', label: 'New note', group: 'Create', shortcut: 'Ctrl+N' },
  { id: 'share', label: 'Share this note', group: 'This note', keywords: ['send'] },
];

palette.addEventListener('select', (event) => {
  runCommand(event.detail.id);
});
```

### Content

Each command says what it does; the rest is optional.

```js
palette.items = [
  {
    id: 'garden',
    label: 'Garden ideas',
    group: 'Open',
    description: '2 days ago',
    keywords: ['plants'],
  },
];
```

### Search

The first match is marked, ready for Enter.

```html
<mn-command-palette placeholder="Search or create" empty-text="Nothing matches"></mn-command-palette>
```

### Ask and go on

It opens just once, waits for the answer, and goes away.

```ts
import { openCommandPalette } from '@moni-labs/ui';

const folder = await openCommandPalette({
  placeholder: 'Move the note to…',
  items: folders.map(({ id, name }) => ({ id, label: name })),
});

if (folder) moveNote(folder.id);
```

### In React

It opens with the keyboard or with a button of the page.

```tsx
import { useState } from 'react';
import { Button, CommandPalette } from '@moni-labs/ui-react';

const COMMANDS = [{ id: 'new', label: 'New note', group: 'Create' }];

export function Commands() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Commands</Button>
      <CommandPalette
        items={COMMANDS}
        open={isOpen}
        onOpenChange={(event) => setIsOpen(event.detail.open)}
        onSelect={(event) => runCommand(event.detail.id)}
      />
    </>
  );
}
```

### In Vue

v-model says whether it is open.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, CommandPalette } from '@moni-labs/ui-vue';

const isOpen = ref(false);
const commands = [{ id: 'new', label: 'New note', group: 'Create' }];
</script>

<template>
  <Button @click="isOpen = true">Commands</Button>
  <CommandPalette
    v-model="isOpen"
    :items="commands"
    @select="runCommand($event.detail.id)"
  />
</template>
```

## Custom elements

### `<mn-command-palette>`

A box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. It fires `select` with a `CommandPaletteDetail`.

- `open` (`boolean`): Whether it is open.
- `shortcut` (`string`, default `"k"`): Key that opens it with Ctrl, or with ⌘ on a Mac. With `false`, none.
- `placeholder` (`string`): Text of the empty box.
- `empty-text` (`string`): What it says when it finds nothing.
- `items` (property, `readonly CommandItem[]`): What it offers. By default, the `[role="option"]` inside it.
- `show()` (method): Opens it.
- `close()` (method): Closes it.
- `select` (event, `CustomEvent<CommandPaletteDetail>`): A command has been chosen.
- `openchange` (event, `CustomEvent<OpenDetail>`): It has opened or closed, also with the keys.

## React and Vue

### `<CommandPalette>`

A box that finds the commands of a page, and opens with Ctrl + K or ⌘ K.

- `open`, `defaultOpen` (`boolean`): Whether it is open.
- `shortcut` (`string`, default `"k"`): Key that opens it with Ctrl, or with ⌘ on a Mac. With `false`, none.
- `placeholder` (`string`): Text of the empty box.
- `emptyText` (`string`): What it says when it finds nothing.
- `items` (`readonly CommandItem[]`): What it offers. By default, the `[role="option"]` inside it.
- `onSelect` (event, `CustomEvent<CommandPaletteDetail>`): A command has been chosen.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): It has opened or closed, also with the keys.

In Vue, also: `v-model`, `v-model:open`.

## Classes and attributes

- `.mn-command-palette` (`class`): The palette. In a `<dialog>`, any button with `command="show-modal"` opens it.
- `data-mn-shortcut` (`text`, default `"k"`): On `.mn-command-palette`. The key that opens it together with Ctrl or ⌘. With `"false"`, none.
- `data-mn-placeholder` (`text`, default `the one of the language`): On `.mn-command-palette`. What the empty search box says.
- `data-mn-empty-text` (`text`, default `the one of the language`): On `.mn-command-palette`. What it says when nothing matches.
- `role="option"` (`attribute`): A command. With `aria-disabled="true"` it shows, but it cannot be chosen.
- `data-mn-value` (`text`, default `its text`): On a command. The `id` that arrives when it is chosen.
- `data-mn-group` (`text`): On a command. The title it goes under, with the others of its group.
- `data-mn-keywords` (`text`): On a command. Other words that find it.
- `.mn-command-item-label` (`class`): The name, in a command that has something else.
- `.mn-command-item-desc` (`class`): The description of a command.
- `.mn-command-shortcut` (`class`): The keys of a command, for people who want to learn them.

## JavaScript

- `enhanceCommandPalette(el, options?)` (`CommandPaletteHandle`): Options: `items`, `shortcut`, `placeholder`, `emptyText`, `onSelect`, and `onOpenChange`. It returns how to remove it, with `open()`, `close()`, `isOpen()`, `setQuery(text)`, and `setItems(items)`.
- `openCommandPalette(options)` (`Promise<CommandItem | null>`): Opens it once. Options: `items`, `placeholder`, and `emptyText`. It gives `null` if it closes without a choice.
- `CommandItem` (`type`): A command: `id` and `label`; and, if needed, `group`, `description`, `shortcut`, `keywords`, and `disabled`.

## Events

- `select` (`CustomEvent<CommandPaletteDetail>`): A command has been chosen. `{ id, label, group, item }`; `item` is the one of the list, if one was passed.
- `openchange` (`CustomEvent<OpenDetail>`): It has opened or closed. `{ open }`. It does not bubble.

## Notes

- It looks in the name, the description, the group, and the `keywords`, in any order and with or without accents.
- The `shortcut` of a command only shows: your page listens to those keys.
- If your page already uses Ctrl + K and calls `preventDefault()`, the palette does not open.
- If you import the CSS by component: overlays.min.css.
- If the focus is not in the page, Ctrl + K belongs to the browser and goes to the address bar.

## Accessibility

| Key | What it does |
| --- | --- |
| `Ctrl + K / ⌘ + K` | Opens the palette, and closes it too. |
| `↑ / ↓` | Marks the previous or the next command. From the last one it goes to the first. |
| `Home / End` | Marks the first or the last one. |
| `Enter` | Chooses the marked one and closes. |
| `Escape` | Closes without choosing. |

- Focus stays in the search box while it is open.
- On closing, it goes back to where it was.
- Commands are at least 44px tall.
- In high contrast, the window and the marked command have a border.
- With prefers-reduced-motion, it shows up without growing.
- While typing, a screen reader hears how many commands are left.
- Check that the shortcut does not take away another one your users need.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Width | `.mn-command-palette-dialog` | 560px | On phones it leaves 16px on each side |
| Maximum height | `.mn-command-palette-dialog` | 520px | Or 72% of the screen, if that is less |
| Search box | `.mn-command-input` | 64px | With a 24px icon |
| Command | `.mn-command-item` | 44px | It grows if the text takes more lines |
| Between groups | `.mn-command-list` | 8px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Background | `--mn-color-surface-container-high` | color | - |
| Corners | `--mn-shape-xl` | 28px | - |
| Marked command | `--mn-color-secondary-container` | color | - |
| Text of the marked one | `--mn-color-on-secondary-container` | color | - |
| Corners of a command | `--mn-shape-md` | 12px | - |
| Background of the shortcut | `--mn-color-surface-container-highest` | color | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Marked | `[data-mn-active]` | background color | The arrow keys and the mouse move it |
| Disabled | `[aria-disabled="true"]` | 38% | The arrow keys skip it |
| On opening | `openchange` | grows and fades in | With the search box empty and the first command marked |
| High contrast | `forced-colors` | border | Around the marked command too |
