# Installation

Choose how you want to use it. Everything else is the same.

## Choose your way

They give the same result, and can be mixed on the same page.

```html
<!-- npm install @moni-labs/ui -->
<button class="mn-button">Save</button>

<script type="module">
  import '@moni-labs/ui/styles';
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>
```

```html
<!-- npm install @moni-labs/ui @moni-labs/ui-elements -->
<mn-slider aria-label="Volume" value="60"></mn-slider>

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui-elements/autoload';
</script>
```

```tsx
// npm install @moni-labs/ui @moni-labs/ui-react
import '@moni-labs/ui/styles';
import { Button, Switch } from '@moni-labs/ui-react';

export function Settings() {
  return (
    <>
      <Switch name="news">News</Switch>
      <Button>Save</Button>
    </>
  );
}
```

```vue
<!-- npm install @moni-labs/ui @moni-labs/ui-vue -->
<script setup lang="ts">
import '@moni-labs/ui/styles';
import { Button, Switch } from '@moni-labs/ui-vue';
</script>

<template>
  <Switch name="news">News</Switch>
  <Button>Save</Button>
</template>
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moni-labs/ui@1/dist/styles/moni-ui.min.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@moni-labs/ui-elements@1/dist/cdn/autoload.js"></script>

<button class="mn-button">Save</button>
```

> Svelte, Angular, Solid, Astro… use HTML or the tags. [React, Vue and others](../../desarrollar/frameworks/index.md) says how.

## The packages

Only the first one is a must. None of them brings dependencies of others.

- `@moni-labs/ui`: The styles and the behavior of every component.
- `@moni-labs/ui-elements`: 23 tags, such as `<mn-select>` or `<mn-data-table>`, that work anywhere.
- `@moni-labs/ui-react`, `@moni-labs/ui-vue`: The same components, with the ways and the types of each one.
- `@moni-labs/ui-theme`: The whole palette from one color or from a photo.
- `@moni-labs/ui-icons`: More icons, in groups.
- `@moni-labs/ui-cli`: Prepares the project from the terminal.

## The font

The library downloads none. It uses Google Sans Flex, Roboto Flex or Roboto, the first one it finds; otherwise, that of the system. More in [Typography](../../estilos/tipografia/index.md).

```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400..700&display=swap"
>
```

```css
/* npm install @fontsource-variable/google-sans-flex */
@import '@fontsource-variable/google-sans-flex';

:root {
  --mn-font-brand: 'Google Sans Flex Variable', sans-serif;
  --mn-font-plain: 'Google Sans Flex Variable', sans-serif;
}
```

## From the terminal

It recognizes whether your project is React, Next, Vue or HTML, writes the stylesheet with your color, and says what to install.

```sh
npx @moni-labs/ui-cli init --seed=#006874
```

- `init`: Writes `moni-ui.css`, with the styles and your theme, and `moni-ui.json`, with what you chose.
- `add dialog`: Copies an example into your project, to change it as you like. `add --list` says which ones there are.
- `theme --seed=#006874`: Writes the theme only.
- `doctor`: Looks for anything missing.

## Before you ship

- All the styles together are 45 KB. With a few components, you can import [only theirs](../../desarrollar/estilos-css/index.md).
- From a CDN, write the whole version (`@1.0.1`): that way nothing changes until you decide it.
- It works from Chrome 125, Firefox 128 and Safari 17.5. [What changes in each one](../soporte-faq/index.md).
