# Moni UI

[![npm](https://img.shields.io/npm/v/@moni-labs/ui)](https://www.npmjs.com/package/@moni-labs/ui) [![License: MIT](https://img.shields.io/npm/l/@moni-labs/ui)](LICENSE)

**English** · [Español](README.es.md)

Material Design 3 Expressive for any website. The CSS works without JavaScript; the behaviors, the `<mn-*>` tags and the React and Vue components are there when you need them. The core has no dependencies.

**[See the docs](https://moni-spa.github.io/ui/)**

<a href="https://moni-spa.github.io/ui/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.webp">
  <img src="assets/preview-light.webp" alt="Home page of the Moni UI docs, with buttons, a search field, a switch and an install card">
</picture></a>

## What is in it

- **Components** documented in 38 pages, in English and Spanish.
- **23 tags** `<mn-*>` with no shadow DOM. The ones with a value are sent and validated with their form.
- **Color**: 61 roles, light and dark, 3 levels of contrast and 9 variants, from one color or a photo.
- **Motion and shapes**: the official springs in CSS, and 35 shapes that turn into one another.
- **Accessibility**: keyboard, screen readers, forced colors, reduced motion and right-to-left writing.
- **Your own prefix**: classes, tags and variables can start with `acme-` instead of `mn-`.

## Packages

| Package | What it is |
| --- | --- |
| [`@moni-labs/ui`](packages/core) | The CSS, the tokens, the shapes, the springs and the behaviors |
| [`@moni-labs/ui-elements`](packages/elements) | The 23 `<mn-*>` tags |
| [`@moni-labs/ui-react`](packages/react) | Components for React 18 and 19, with server rendering and Server Components |
| [`@moni-labs/ui-vue`](packages/vue) | Components for Vue 3.5 or newer, with `v-model`, slots and server rendering |
| [`@moni-labs/ui-theme`](packages/theme) | Themes from one color or a photo, and `<mn-theme>` |
| [`@moni-labs/ui-icons`](packages/icons) | Icons as SVG, in seven groups, and a loader for the rest of Material Symbols |
| [`@moni-labs/ui-cli`](packages/cli) | `moni-ui init`, `add`, `theme`, `styles` and `doctor` |

## Getting started

```bash
npm install @moni-labs/ui @moni-labs/ui-elements
```

With React, install `@moni-labs/ui` and `@moni-labs/ui-react`; with Vue, `@moni-labs/ui` and `@moni-labs/ui-vue`.

### HTML

Each `autoload` only downloads what the page uses:

```js
import '@moni-labs/ui/styles';
import '@moni-labs/ui/autoload'; // behaviors
import '@moni-labs/ui-elements/autoload'; // <mn-*> tags
```

```html
<button type="button" class="mn-button">Save</button>
<mn-slider value="40" label="Volume"></mn-slider>
```

### React

```tsx
import '@moni-labs/ui/styles';
import { Button, TextField } from '@moni-labs/ui-react';

export function Profile() {
  return (
    <form>
      <TextField name="name" label="Name" required />
      <Button type="submit">Save</Button>
    </form>
  );
}
```

### Vue

```vue
<script setup>
import '@moni-labs/ui/styles';
import { ref } from 'vue';
import { Button, Slider } from '@moni-labs/ui-vue';

const volume = ref(40);
</script>

<template>
  <Slider v-model="volume" label="Volume" />
  <Button @click="volume = 0">Mute</Button>
</template>
```

More in [examples](examples): [Next.js](examples/next), [Vite with React](examples/vite-react), [Vite with Vue](examples/vite-vue), [HTML without a bundler](examples/cdn.html) and an [import map](examples/import-map.html).

## Browsers

Chrome and Edge 125, Firefox 128 and Safari 17.5, or newer.

## Working on it

```bash
bun install
bun run build       # the packages and the docs
bun run dev         # the docs, at http://localhost:4321
bun run test        # unit tests
```

The other commands and the rules are in [CONTRIBUTING.md](CONTRIBUTING.md), and what changes in each version, in [CHANGELOG.md](CHANGELOG.md). To report a vulnerability, see [SECURITY.md](SECURITY.md).

The docs also come as text for AI assistants: [docs/llms.txt](docs/llms.txt).

> [!NOTE]
> Moni UI follows `@moni-labs/moni-ui`, which is still available. Both can be in the same page: that one uses the prefix `moni-`, and this one, `mn-`.

## Thanks

To [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [floor/material](https://github.com/floor/material) and [matraic/m3e](https://github.com/matraic/m3e), which this library has learned from.

## License

[MIT](LICENSE). The shapes, the icons and the way the colors are worked out come from work by Google under Apache 2.0: see [NOTICE](NOTICE). Not a Google product, nor endorsed by Google.
