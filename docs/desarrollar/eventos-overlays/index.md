# What opens on top

Dialogs, menus and notices, each one on top of the right one.

## One on top of another

Share the album, open the menu of the dialog and press Escape: only the last thing you opened closes.

```html
<button class="mn-button" commandfor="share" command="show-modal">Share</button>

<dialog class="mn-dialog" id="share" closedby="any" aria-labelledby="share-title">
  <h2 class="mn-dialog-title" id="share-title">Share the album</h2>
  <div class="mn-dialog-body">
    <button class="mn-button" popovertarget="who">Only guests</button>

    <!-- The menu of a dialog is written inside it -->
    <div class="mn-menu" id="who" popover>
      <button class="mn-menu-item">Only guests</button>
      <button class="mn-menu-item">Just me</button>
    </div>
  </div>
  <div class="mn-dialog-actions">
    <button class="mn-button" commandfor="share" command="close">Done</button>
  </div>
</dialog>
```

## Which one stays on top

- The last one to open, wherever it is in the page.
- Escape closes only the top one. A press outside closes the menus, and also the dialogs with `closedby="any"`.
- With a dialog open, what is outside cannot be used: its menus and its help go inside it.
- Notices and questions take their place on their own, also on top of a dialog.

## What opens each one

What is in the HTML goes on the button that opens it.

| What | In the HTML | From your code |
| --- | --- | --- |
| Dialog and sheet | `commandfor="id" command="show-modal"` | `dialog.showModal()` |
| Menu | `popovertarget="id"` | `menu.showPopover()` |
| Right-click menu | `data-mn-context-menu="id"` | `enhanceContextMenu()` |
| Drawer and rail | `commandfor="id" command="--toggle"` | `drawer.toggle()` |
| A button that turns into what it opens | `data-mn-morph-for="id"` | `openMorph()` |
| Help of a control | `data-mn-tooltip="id"` | `enhanceTooltip()` |
| Notice | — | `showSnackbar()` |
| Question | — | `confirmDialog()` |

## Notices and questions

There is nothing to write in the page. If several notices arrive, each one waits its turn.

```ts
import { confirmDialog, showSnackbar } from '@moni-labs/ui';

showSnackbar('Photo archived', {
  actionLabel: 'Undo',
  onAction: () => restore(photo),
});

const sure = await confirmDialog({
  title: 'Delete the album?',
  body: 'Its 12 photos will be deleted too.',
  confirmLabel: 'Delete',
  destructive: true,
});
if (sure) remove(album);
```

## Knowing when it opens and closes

- `close` (`dialog, sheet`): It has closed. `dialog.returnValue` says with which button.
- `cancel` (`dialog, sheet`): It is about to close, with Escape or a press outside. With `event.preventDefault()` it stays open.
- `toggle` (`menu`): It has opened or closed: `event.newState` is `open` or `closed`.
- `openchange` (`the rest`): It has opened or closed: `event.detail.open` says how it is.

```js
dialog.addEventListener('cancel', (event) => {
  if (hasChanges) event.preventDefault(); // it stays open
});

rail.addEventListener('openchange', (event) => {
  localStorage.setItem('rail', event.detail.open);
});
```
