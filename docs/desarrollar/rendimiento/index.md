# Weight and performance

The page is painted with CSS alone, and every file has a weight limit.

## At a glance

Compressed, as it reaches the browser.

### 45 KB

All the CSS. The base alone, with the colors and the type, is 9.1 KB.

### 9.0 KB

The JavaScript that is downloaded first. Then, only that of what is on the page.

### 2.6 KB

One tag alone, such as `<mn-switch>`.

## Ship only what you use

In React and Vue it already works that way: each component brings what it needs and nothing else. Everywhere else, import the pieces or let them arrive on their own.

```js
import '@moni-labs/ui/autoload'; // the code of each class, when it appears
import '@moni-labs/ui-elements/autoload'; // each tag, when it appears
```

```js
import { enhanceTabs } from '@moni-labs/ui';

enhanceTabs(document.querySelector('.mn-tabs'));
```

```js
import '@moni-labs/ui-elements/register/switch';
import '@moni-labs/ui-elements/register/slider';
```

```js
import '@moni-labs/ui/styles/base';
import '@moni-labs/ui/styles/components/button.min.css';
import '@moni-labs/ui/styles/components/field.min.css';
```

> The weight of each stylesheet is in [CSS](../estilos-css/index.md).

## What each part weighs

Each one is measured on its own, with everything it needs: several together weigh less than their sum.

| Part | Gzip | Brotli |
| --- | --- | --- |
| @moni-labs/ui/autoload | 10.0 KB | 9.0 KB |
| Without a bundler: classes, tags, and notices | 17 KB | 15 KB |
| enhanceAll(): every component | 76 KB | 65 KB |
| Tabs | 2.6 KB | 2.3 KB |
| Menu | 5.2 KB | 4.7 KB |
| Split button | 5.3 KB | 4.8 KB |
| FAB menu | 4.3 KB | 3.8 KB |
| Button group | 3.8 KB | 3.4 KB |
| Chip set | 3.7 KB | 3.3 KB |
| List to choose from | 3.6 KB | 3.3 KB |
| Tooltip | 3.5 KB | 3.1 KB |
| Slider | 5.2 KB | 4.7 KB |
| Combobox | 6.5 KB | 5.9 KB |
| Search view | 3.9 KB | 3.5 KB |
| Number field | 7.5 KB | 6.8 KB |
| Date field | 14 KB | 13 KB |
| Date picker | 7.1 KB | 6.3 KB |
| Time picker | 5.4 KB | 4.8 KB |
| Scroll field | 3.8 KB | 3.5 KB |
| Carousel | 7.4 KB | 6.7 KB |
| Swipe to reveal | 5.1 KB | 4.6 KB |
| Data table | 12 KB | 11 KB |
| Paginator | 2.8 KB | 2.5 KB |
| Tree | 2.1 KB | 1.9 KB |
| Select | 5.2 KB | 4.7 KB |
| Verification code | 3.2 KB | 2.9 KB |
| Command palette | 4.4 KB | 3.9 KB |
| Bottom sheet | 3.9 KB | 3.5 KB |
| Side sheet | 4.0 KB | 3.6 KB |
| Dialog that grows from its button | 4.0 KB | 3.6 KB |
| Snackbar | 3.2 KB | 2.8 KB |
| Seekbar | 3.9 KB | 3.5 KB |
| Progress, flat or wavy | 5.6 KB | 5.0 KB |
| Forms | 7.3 KB | 6.5 KB |
| Masked field | 2.1 KB | 1.9 KB |
| Built-in icons | 2.0 KB | 1.7 KB |
| Springs | 1.3 KB | 1.2 KB |
| One web component: <mn-switch> | 3.0 KB | 2.6 KB |
| Every web component | 93 KB | 78 KB |
| Themes from a color | 25 KB | 21 KB |

## What it does to be fast

- It is painted without JavaScript: the buttons, the fields, the cards and almost everything else are only CSS.
- A single function looks after the ripples of every button.
- The animations that never end stop when they are not seen.
- The springs of the motion are CSS curves, already worked out.
- When a component leaves the page, it leaves nothing in memory.

## Measure it yourself

In the repository, these commands fail if something goes over its limit or leaves memory behind.

```sh
bun run build
bun run size
bun run check:heap
```
