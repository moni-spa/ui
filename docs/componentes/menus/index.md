# Menus

Lists that open over the screen with the actions or options of something.

A menu holds the actions that do not fit in view. It opens where you tap and closes when you choose.

- It opens next to the button that calls it and never leaves the screen.
- Groups are split with a gap or with a line.
- It can keep options ticked: just one or several at once.
- It also opens with the right button, exactly where you point.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/overlays.min.css`.

## Use

A menu is a popover with its options. Its button opens it with popovertarget; with `enhanceAll()` or the autoloader it gets its keys and its place.

**HTML**

```html
<button type="button" class="mn-button" popovertarget="note-menu">Options</button>

<div class="mn-menu" id="note-menu" popover>
  <button type="button" class="mn-menu-item">Edit</button>
  <button type="button" class="mn-menu-item">Duplicate</button>
</div>
```

**Right click**

```html
<ul class="mn-list" data-mn-context-menu="file-menu">...</ul>

<div class="mn-menu" id="file-menu" popover>
  <button type="button" class="mn-menu-item">Edit</button>
  <button type="button" class="mn-menu-item">Duplicate</button>
</div>
```

**JavaScript**

```ts
import { enhanceContextMenu, enhanceMenu } from '@moni-labs/ui';

enhanceMenu(menu);

// This one needs no enhanceMenu()
enhanceContextMenu(list, { menu: fileMenu });
```

## Examples

### Try it

Open the menu of each photo: whatever you choose shows on it right away.

```html
<button type="button" class="mn-button mn-icon-button" popovertarget="photo-menu" aria-haspopup="menu" aria-label="More actions">...</button>

<div class="mn-menu" id="photo-menu" data-mn-placement="bottom-end" popover="auto" role="menu">
  <div class="mn-menu-group" role="group">
    <button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="false"><svg>...</svg> Favorite</button>
  </div>
  <div class="mn-menu-group" role="group">
    <button type="button" class="mn-menu-item" role="menuitem"><svg>...</svg> Delete</button>
  </div>
</div>

<!-- Vibrant -->
<div class="mn-menu" data-mn-variant="vibrant" popover="auto" role="menu">...</div>
```

### Groups

Two ways to set apart what does not belong together.

```html
<!-- Gap -->
<div class="mn-menu" role="menu">
  <div class="mn-menu-group" role="group">...</div>
  <div class="mn-menu-group" role="group">...</div>
</div>

<!-- Line -->
<div class="mn-menu" role="menu">
  <button type="button" class="mn-menu-item" role="menuitem">Copy link</button>
  <hr class="mn-menu-divider" />
  <button type="button" class="mn-menu-item" role="menuitem">Delete</button>
</div>
```

### Content

An icon speeds up reading; a second line explains what cannot be guessed.

```html
<button type="button" class="mn-menu-item" role="menuitem">
  <svg>...</svg>
  <span>Copy</span>
  <span class="mn-menu-item-trailing">Ctrl C</span>
</button>

<button type="button" class="mn-menu-item" role="menuitem">
  <svg>...</svg>
  <span>Original <span class="mn-menu-item-supporting">8 MB</span></span>
</button>
```

### Selection

A menu can also keep options: here they sort and complete the album.

```html
<!-- Several -->
<button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="true">Place</button>
<button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="false">Date</button>

<!-- Only one -->
<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">Newest</button>
<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">Oldest</button>

<script type="module">
  menu.addEventListener('change', (event) => {
    console.log(event.detail.item, event.detail.checked);
  });
</script>
```

### Submenu

Entries with an arrow open another menu beside them, without covering the first.

```html
<div class="mn-menu" id="photo-menu" popover="auto" role="menu">
  <button type="button" class="mn-menu-item" role="menuitem" popovertarget="move-menu" aria-haspopup="menu">
    <span>Move to</span>
    <span class="mn-menu-item-trailing"><svg>...</svg></span>
  </button>
</div>

<div class="mn-menu" id="move-menu" popover="auto" role="menu">
  <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">Trip north</button>
  <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">Family</button>
</div>
```

### Height

With a mouse, a long menu can tighten up a little to show more.

```html
<div class="mn-menu" role="menu" style="--mn-density: -2">
  <button type="button" class="mn-menu-item" role="menuitem">Copy</button>
</div>
```

### Quick actions

A horizontal group places frequent actions in a row: left and right arrows move across it, and down jumps to the rest.

```html
<div class="mn-menu" id="item-menu" popover role="menu">
  <div class="mn-menu-group" data-mn-orientation="horizontal" role="group" aria-label="Edit">
    <button type="button" class="mn-menu-item" role="menuitem">Copy</button>
    <button type="button" class="mn-menu-item" role="menuitem">Share</button>
    <button type="button" class="mn-menu-item" role="menuitem">Save</button>
  </div>
  <div class="mn-menu-group" role="group" aria-label="More actions">
    <button type="button" class="mn-menu-item" role="menuitem">Rename</button>
    <button type="button" class="mn-menu-item" role="menuitem">Delete</button>
  </div>
</div>
```

### Right click

Right-click anywhere on the photo: the menu opens right there.

```html
<img src="trail.jpg" alt="Forest trail" tabindex="0" data-mn-context-menu="photo-menu" />

<div class="mn-menu" id="photo-menu" popover>
  <button type="button" class="mn-menu-item">Flip</button>
  <button type="button" class="mn-menu-item">Delete</button>
</div>
```

### Knowing what was pressed

The area fires openchange right before its menu opens, in time to change what it says.

```ts
let file: Element | null = null;

list.addEventListener('openchange', ({ detail }) => {
  if (detail.open) file = detail.target.closest('li');
});
renameItem.addEventListener('click', () => rename(file));
```

### Staying open after a choice

Checkable options already leave it open. For the rest, `data-mn-keep-open`.

```html
<div class="mn-menu" id="zoom-menu" popover>
  <button type="button" class="mn-menu-item" data-mn-keep-open>Zoom in</button>
  <button type="button" class="mn-menu-item" data-mn-keep-open>Zoom out</button>
  <hr class="mn-menu-divider" />
  <button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="true">Show the ruler</button>
</div>
```

### Horizontal action row

With `data-mn-orientation="horizontal"`, an `.mn-menu-group` lays out in a row and responds to the left and right arrows.

```html
<div class="mn-menu" id="quick-menu" popover role="menu">
  <div class="mn-menu-group" data-mn-orientation="horizontal" role="group" aria-label="Edit">
    <button type="button" class="mn-menu-item" role="menuitem">Copy</button>
    <button type="button" class="mn-menu-item" role="menuitem">Share</button>
    <button type="button" class="mn-menu-item" role="menuitem">Save</button>
  </div>
  <div class="mn-menu-group" role="group" aria-label="More actions">
    <button type="button" class="mn-menu-item" role="menuitem">Delete</button>
  </div>
</div>
```

## React and Vue

### `<Menu>`

Options that open from a button. It closes once one is chosen.

- `trigger` (`content`): The button that opens it.
- `variant` (`"standard" | "vibrant"`): With the third color of the theme.
- `placement` (`"start" | "end" | "bottom-start" | "bottom-end" | "bottom" | "top-start" | "top-end" | "top"`): Where it opens, around its button. By default, `bottom-start`; inside another menu, `end`, next to its option.

### `<MenuItem>`

One of the options of a `Menu`.

- `leading` (`content`): An icon before the text.
- `supporting` (`content`): Smaller text under the main one.
- `trailing` (`content`): What goes at the end: a key or an icon.
- `checked` (`boolean`): With it, the item can be on or off, and the menu stays open.
- `keepOpen` (`boolean`): The menu stays open when it is chosen.
- `href` (`string`): Makes it a link.
- `disabled` (`boolean`): It shows, but cannot be pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<MenuGroup>`

Options that go together, on a surface of their own.

- `label` (`string`): Title of the group.
- `orientation` (`"horizontal" | "vertical"`): Stack vertically, or lay out horizontally as a segmented quick-action row.

### `<MenuDivider>`

A line between two options.

### `<ContextMenu>`

An area with a menu of its own: with the right button, with press and hold, or with Shift + F10.

- `menu` (required, `content`): The items of the menu.
- `variant` (`"standard" | "vibrant"`): With the third color of the theme.
- `padding` (`number`): Pixels left up to the edges of the window. By default, 8.
- `onOpenChange` (event, `CustomEvent<ContextMenuDetail>`): The menu is about to open, or it has closed: `detail` has `open`, and `target`, what has been pressed.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

## Classes and attributes

- `.mn-menu` (`class`): The menu. With popover, it stays closed until its button opens it.
- `.mn-menu-item` (`class`): An option: a `<button>` or an `<a>`, with its icon and its text.
- `.mn-menu-item-supporting`, `.mn-menu-item-trailing` (`class`): In an option: a second line, inside its text, and what goes at the end, like some keys.
- `.mn-menu-label` (`class`): The title of the options that follow it.
- `.mn-menu-group` (`class`): A group of options on its own card. With `data-mn-orientation="horizontal"`, a segmented quick-action row.
- `.mn-menu-divider`, `.mn-menu-gap` (`class`): A line, or a gap that turns into a line while the list scrolls.
- `data-mn-variant` (`"standard" | "vibrant"`, default `"standard"`): On `.mn-menu`. The vibrant one has more color.
- `data-mn-placement` (`"bottom-start" | "bottom-end" | "bottom" | "top-start" | "top-end" | "top" | "start" | "end"`, default `"bottom-start"`): On `.mn-menu`. The side of the button it opens on; if it doesn’t fit, it moves to the other one. A submenu opens beside it, with `end`.
- `data-mn-keep-open` (`boolean`): On an option. The menu stays open when it is chosen.
- `data-mn-radio-group` (`text`): On a `menuitemradio` option. The ones it takes turns with; without it, all the ones in the menu.
- `data-mn-manual` (`boolean`): On a checkable option. The page changes the mark, and not the menu.
- `data-mn-context-menu` (`id`): On an area. The menu that the right button opens.
- `data-mn-padding` (`number`, default `8`): On that area. The pixels left up to the edge of the window.
- `data-mn-anchored` (`boolean`): On `.mn-menu`. CSS places it, without JavaScript, in the browsers that know how to.

## JavaScript

- `enhanceMenu(menu, options?)` (`() => void`): Gives it its keys, its submenus, its checkable options, and its place next to the button. Options: `placement` and `onChange`. Returns how to remove it.
- `enhanceContextMenu(area, options?)` (`() => void`): Opens the menu where the right button is pressed, or with Shift + F10. Options: `menu`, `padding`, and `onOpenChange`. Returns how to remove it.
- `positionAnchored(anchor, floating, options?)` (`AnchorHandle`): For something of yours: puts it next to its button and keeps it in the window. Options: `placement`, `offset`, `padding`, `matchAnchorWidth`, `clipToAncestors`, and `repositionStrategy`. Returns how to let go of it, with `update()`.

## Events

- `change` (`CustomEvent<MenuDetail>`): On the menu: an option has been checked or unchecked. `{ item, checked }`
- `openchange` (`CustomEvent<ContextMenuDetail>`): On the area: its menu is about to open, or it has closed. It does not bubble. `{ open, target }`

## Notes

- A submenu is another menu, and its option opens it with popovertarget. It also opens when the pointer rests on it.
- To filter a long menu, put a field in it: ↑ and ↓ go to the options.
- iPhones have no right button. Offer a button that opens that menu too.
- With `data-mn-anchored`, a menu that moves to the other side because it doesn’t fit still grows from the corner it had. With `enhanceMenu()` it doesn’t happen.

## Accessibility

| Key | What it does |
| --- | --- |
| `Enter / Space / ↓` | On the button, opens the menu at the first option. With ↑, at the last one. |
| `↑ / ↓` | Goes from one option to the next, and starts again after the last one. |
| `Home / End` | Goes to the first or to the last one. |
| `Letters` | Goes to the option that starts with them. |
| `→ / ←` | Opens a submenu and comes back from it. The other way around in RTL. |
| `Tab` | Closes the menu and goes on through the page. |
| `Escape` | Closes the menu, and the focus goes back to its button. |
| `Menu key / Shift + F10` | Opens the menu of the area, next to what has the focus. |

- The option with the focus has a 3-pixel outline on the inside.
- When it closes, the focus goes back to where it was.
- There is an option every 48 pixels, spacing included.
- With forced colors, a border takes the place of the shadow.
- With prefers-reduced-motion, it comes and goes without moving, with a short fade.
- It is for actions and options. Links to other pages go in a `<nav>`.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Width | `.mn-menu` | 112px | At least. At most, 280px |
| Height | `max-block-size` | 420px | At most, or half the screen. If there is more, it scrolls |
| Action | `.mn-menu-item` | 44px | Tall, with 4px between them |
| At the sides | `padding-inline` | 12px | Of each action. Between the icon and the text, 8px |
| Icon | `.mn-menu-item > svg` | 20px | - |
| Between groups | `.mn-menu-group` | 2px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Standard | `--mn-color-surface-container-low / --mn-color-on-surface` | background / text | - |
| Vibrant | `--mn-color-tertiary-container / --mn-color-on-tertiary-container` | background / text | - |
| Chosen | `--mn-color-tertiary-container / --mn-color-on-tertiary-container` | background / text | In Vibrant, `--mn-color-tertiary` and `--mn-color-on-tertiary` |
| Corners | `--mn-shape-lg / --mn-shape-sm` | 16px / 8px | On the outside, and between groups |
| Shadow | `--mn-elevation-2` | shadow | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | - |
| With the focus | `:focus-visible` | 3px | A border on the inside |
| Disabled | `[aria-disabled="true"]` | 38% | It is read, but it cannot be chosen |
| High contrast | `forced-colors` | color | The menu has a border, and the chosen one takes the selection color of the system |
