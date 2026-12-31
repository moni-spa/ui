# Icons

There are 28 included, and you can paste those of any other collection.

Click an icon to copy `<mn-icon name="..."></mn-icon>`.

`check`, `close`, `add`, `remove`, `chevron-down`, `chevron-left`, `chevron-right`, `search`, `menu`, `calendar`, `schedule`, `play`, `pause`, `volume-up`, `delete`, `archive`, `star`, `error`, `info`, `warning`, `home`, `edit`, `favorite`, `arrow-back`, `arrow-forward`, `more-vert`, `upload`, `download`

## Right to left

Arrows turn around on their own in Arabic or Hebrew; the magnifier stays as it is.

```html
<!-- On any <svg> -->
<svg data-mn-flip-rtl>...</svg>

<!-- On the tag -->
<mn-icon name="chevron-right" flip-rtl></mn-icon>
```

## Using an icon

Paste the `<svg>` of any collection: it takes the color and the size of the component it is in. The included ones can also be asked for by name.

```html
<button class="mn-button">
  <svg>...</svg>
  Save
</button>
```

```html
<button class="mn-button">
  <mn-icon name="check"></mn-icon>
  Save
</button>
```

```tsx
import { Button, Icon } from '@moni-labs/ui-react';

<Button>
  <Icon name="check" />
  Save
</Button>
```

```vue
<script setup lang="ts">
import { Button, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <Button>
    <Icon name="check" />
    Save
  </Button>
</template>
```

## More icons by name

Register them once, before you use them. `@moni-labs/ui-icons` brings seven packs, and downloads any of Material Symbols.

```ts
import { registerIcons } from '@moni-labs/ui';

// The d attribute of a 24 × 24 drawing
registerIcons({
  bolt: 'M11 21h-1l1-7H7.5L13 3h1l-1 7h3.5Z',
});
```

```ts
import { FILE_ICONS, MEDIA_ICONS, registerIconPack } from '@moni-labs/ui-icons';

registerIconPack(FILE_ICONS, MEDIA_ICONS);
```

```ts
import { loadMaterialSymbols } from '@moni-labs/ui-icons';

// Downloads them once and keeps them in the browser
await loadMaterialSymbols(['rocket-launch', 'rocket-launch-outline']);
```

## Attributes and functions

- `data-mn-flip-rtl` (`boolean`): On an `<svg>`. It looks the other way in languages written from right to left.
- `data-mn-when` (`"on" | "off"`): On an icon inside a button or a destination. With `on` it only shows while it is chosen; with `off`, the rest of the time.
- `registerIcons(icons)` (`void`): From `@moni-labs/ui`. Adds icons, each with its name and its drawing. If the drawing is not valid, it throws.
- `createIconElement(name, options?)` (`SVGSVGElement | null`): From `@moni-labs/ui`. Creates the `<svg>` from JavaScript. Options: `size`, `label` and `flipRtl`.
- `getIconPath(name)` (`string | undefined`): From `@moni-labs/ui`. The drawing of a registered icon.
- `listRegisteredIcons()` (`string[]`): From `@moni-labs/ui`. The names of all the registered ones.
- `registerIconPack(...packs)` (`number`): From `@moni-labs/ui-icons`. Registers whole packs: `NAVIGATION_ICONS`, `ACTION_ICONS`, `COMMUNICATION_ICONS`, `MEDIA_ICONS`, `FILE_ICONS`, `STATUS_ICONS` and `SOCIAL_COMMERCE_ICONS`.
- `registerAllIcons()` (`number`): From `@moni-labs/ui-icons`. The seven packs at once, which are in `ALL_ICON_PACKS` too.
- `loadMaterialSymbols(names, options?)` (`Promise<string[]>`): From `@moni-labs/ui-icons`. Options: `collection`, `endpoint`, `cacheKey` and `fetch`. Returns the names that can be used.
- `registerIconifyCollection(collection, names?)` (`string[]`): From `@moni-labs/ui-icons`. The same from an installed package, with nothing to download: `@iconify-json/material-symbols`.

## Web component

From `@moni-labs/ui-elements`. Every attribute is a property of the element too: `value-start` is `valueStart`.

**`<mn-icon>`One of the registered icons, drawn as SVG.**

- `name` (`string`): Name of the icon in the registry.
- `size` (`number`): Pixels on each side. Default: `24`
- `label` (`string`): Text for screen readers. Without it the icon is only decoration.
- `flip-rtl` (`boolean`): Looks the other way in languages that are written from right to left.

## React and Vue

From `@moni-labs/ui-react` and `@moni-labs/ui-vue`, with the same names. In Vue, `onChange` is `@change`, and whatever takes content can go in its slot.

**`<Icon>`An icon, drawn right in the page.**

- `name` (`string`): Name of a registered icon.
- `path` (`string`): The drawing itself, for a 24 × 24 box. It needs no registration, and only that icon travels.
- `size` (`number`): Pixels on each side. By default, 24.
- `label` (`string`): Text for screen readers. Without it the icon is only decoration.
- `flipRtl` (`boolean`): Looks the other way in languages that are written from right to left.
