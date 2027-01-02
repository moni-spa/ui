<div align="center">

# Moni UI

**Material Design 3 Expressive for the web.**<br>
38 components with their shapes, colors, and motion — for HTML, Web Components, React, Vue, or whatever you use.<br>
Zero dependencies in core.

[![npm](https://img.shields.io/npm/v/@moni-labs/ui?style=flat-square&color=6750A4&label=npm)](https://www.npmjs.com/package/@moni-labs/ui)
[![CI](https://img.shields.io/github/actions/workflow/status/moni-spa/ui/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/moni-spa/ui/actions/workflows/ci.yml)
[![CSS Size](https://img.shields.io/badge/CSS_full-45.1_KB_brotli-625B71?style=flat-square)](https://moni-spa.github.io/ui/desarrollar/rendimiento/)
[![Dependencies](https://img.shields.io/badge/dependencies-0-7D5260?style=flat-square)](packages/core/package.json)
[![License: MIT](https://img.shields.io/npm/l/@moni-labs/ui?style=flat-square&color=4F378B)](LICENSE)

**English** · [Español](README.es.md)

[Documentation](https://moni-spa.github.io/ui/?lang=en) · [Components](https://moni-spa.github.io/ui/componentes/?lang=en) · [Color & Themes](https://moni-spa.github.io/ui/estilos/color/?lang=en) · [Demos](https://moni-spa.github.io/ui/desarrollar/demos/?lang=en) · [llms.txt](docs/llms.txt)

<br>

<a href="https://moni-spa.github.io/ui/?lang=en">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-hero-dark.webp">
    <img src="assets/preview-hero-light.webp" alt="Moni UI landing page — Material 3 Expressive for the web, with live mini-apps, shapes, colors, motion, and install command" width="100%">
  </picture>
</a>

</div>

<br>

## Why Moni UI

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>CSS-first, 38 components</strong><br>
      Everything looks and works with semantic HTML and <code>@layer</code> CSS — no JavaScript required for styling, and your own CSS always wins without <code>!important</code>.
    </td>
    <td width="50%" valign="top">
      <strong>23 Light-DOM Web Components</strong><br>
      <code>&lt;mn-*&gt;</code> tags with zero Shadow DOM. They participate natively in forms, labels, validation, and global stylesheets across any framework.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Dynamic Color Engine</strong><br>
      Generate all 61 Material color roles from a single hex color or a photo — light &amp; dark schemes, 3 contrast levels, and 9 HCT variants.
    </td>
    <td width="50%" valign="top">
      <strong>35 Morphing Shapes &amp; CSS Springs</strong><br>
      Official Material 3 Expressive shapes that morph smoothly into one another, paired with physics-based spring curves running directly in CSS.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Modular &amp; Zero Dependencies</strong><br>
      Import the entire stylesheet (<code>45.1 KB</code> Brotli) or compose from the <code>9.1 KB</code> base. Autoloaders fetch interactive JS only for elements present on the page.
    </td>
    <td width="50%" valign="top">
      <strong>Accessible &amp; Custom Prefix</strong><br>
      Built for WCAG 2.2 AA: keyboard navigation, screen readers, RTL, forced colors, and reduced motion. Ship under your own prefix (e.g. <code>acme-</code>) or scope inside legacy apps.
    </td>
  </tr>
</table>

<br>

## One color changes everything

Pick a seed color — or extract one from a photo — and Moni UI derives the complete light and dark palette with guaranteed contrast across every surface, container, and role.

<a href="https://moni-spa.github.io/ui/estilos/color/?lang=en">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-color-dark.webp">
    <img src="assets/preview-color-light.webp" alt="Moni UI dynamic color system repainting a full travel app and 6 palette roles from one seed color" width="100%">
  </picture>
</a>

<br>

## 38 components, built for real apps

From expressive buttons, split buttons, FAB menus, wavy progress indicators, and connected button groups to date/time pickers, carousels, data tables, comboboxes, and command palettes — every component documented in English and Spanish with live demos, specs, and accessibility guidance.

<a href="https://moni-spa.github.io/ui/componentes/?lang=en">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-components-dark.webp">
    <img src="assets/preview-components-light.webp" alt="Moni UI component showcase featuring buttons, loading indicator, FAB menu, date range picker, button groups, sliders, switches, carousel, and vibrant toolbar" width="100%">
  </picture>
</a>

<br>

## Made to express

Everything introduced by Material 3 Expressive, ready to drop into any web app: **35 morphing shapes**, **physics-based springs in CSS**, and **30 type styles** (15 standard + 15 emphasized).

<a href="https://moni-spa.github.io/ui/estilos/formas/?lang=en">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-expressive-dark.webp">
    <img src="assets/preview-expressive-light.webp" alt="Moni UI expressive foundations: 35 morphing shapes, expressive vs standard spring curves, and 30 variable typography styles" width="100%">
  </picture>
</a>

<br>

## Quick start

```bash
# npm · bun · pnpm · yarn
npm install @moni-labs/ui
```

Or scaffold a theme and starter config straight from your terminal:

```bash
npx @moni-labs/ui-cli init --seed=#6750A4
```

> Add `@moni-labs/ui-elements` for `<mn-*>` tags, `@moni-labs/ui-react` for React, or `@moni-labs/ui-vue` for Vue.

### HTML

Each `autoload` entry only downloads the code for components actually present on the page:

```html
<label class="mn-switch">
  <input type="checkbox" role="switch" checked>
  News
</label>
<button type="button" class="mn-button">Save</button>

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui/autoload';
</script>
```

### Web Components

```html
<mn-switch checked>News</mn-switch>
<mn-slider value="40" aria-label="Volume"></mn-slider>
<button type="button" class="mn-button">Save</button>

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui-elements/autoload';
</script>
```

### React

```tsx
import '@moni-labs/ui/styles';
import { Button, Switch, TextField } from '@moni-labs/ui-react';

export function Profile() {
  return (
    <form>
      <TextField name="name" label="Name" required />
      <Switch name="news" defaultChecked>News</Switch>
      <Button type="submit">Save</Button>
    </form>
  );
}
```

### Vue

```vue
<script setup lang="ts">
import '@moni-labs/ui/styles';
import { ref } from 'vue';
import { Button, Slider } from '@moni-labs/ui-vue';

const volume = ref(40);
</script>

<template>
  <Slider v-model="volume" aria-label="Volume" />
  <Button @click="volume = 0">Mute</Button>
</template>
```

<details>
<summary><strong>More ways to use it: Svelte, CDN (no bundler), and modular CSS</strong></summary>

<br>

**Svelte**

```svelte
<script>
  import '@moni-labs/ui/styles';
  let news = $state(true);
</script>

<label class="mn-switch">
  <input type="checkbox" role="switch" bind:checked={news}>
  News
</label>
<button class="mn-button">Save</button>
```

**CDN (no bundler)**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moni-labs/ui@1/dist/styles/moni-ui.min.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@moni-labs/ui-elements@1/dist/cdn/autoload.js"></script>

<button type="button" class="mn-button">Save</button>
```

**Modular CSS (load only what you use)**

```css
@import '@moni-labs/ui/styles/base';                  /* 9.1 KB brotli — tokens, type, motion */
@import '@moni-labs/ui/styles/components/button.min.css';   /* 2.3 KB */
@import '@moni-labs/ui/styles/components/field.min.css';    /* 3.1 KB */
@import '@moni-labs/ui/styles/components/overlays.min.css'; /* 4.2 KB */
```

</details>

<br>

**Runnable examples:** [Next.js](examples/next) · [Vite + React](examples/vite-react) · [Vite + Vue](examples/vite-vue) · [CDN HTML](examples/cdn.html) · [Import Map](examples/import-map.html)

<br>

## Packages

| Package | Description |
| :--- | :--- |
| [`@moni-labs/ui`](packages/core) | Core CSS (`45.1 KB` full / `9.1 KB` base Brotli), tokens, 35 shapes, CSS springs, and progressive behaviors |
| [`@moni-labs/ui-elements`](packages/elements) | 23 Light-DOM `<mn-*>` web components with native form support and on-demand autoloader |
| [`@moni-labs/ui-react`](packages/react) | Typed components for React 18 & 19 with SSR and Server Components support |
| [`@moni-labs/ui-vue`](packages/vue) | Typed components for Vue 3.5+ with `v-model`, slots, and SSR |
| [`@moni-labs/ui-theme`](packages/theme) | Dynamic HCT theme generator from a seed color or photo, plus `<mn-theme>` |
| [`@moni-labs/ui-icons`](packages/icons) | SVG icons in 7 packs plus an on-demand loader for Material Symbols |
| [`@moni-labs/ui-cli`](packages/cli) | `moni-ui init`, `add`, `theme`, `styles`, and `doctor` |

<br>

## Browsers & AI docs

- **Browser support:** Chrome & Edge 125+, Firefox 128+, Safari 17.5+.
- **AI-ready documentation:** Available as plain Markdown for coding agents and LLMs at [docs/llms.txt](docs/llms.txt) and [docs/llms-full.txt](docs/llms-full.txt), and bundled directly inside `@moni-labs/ui`.

<br>

## Development

```bash
bun install
bun run build       # builds all packages and documentation
bun run dev         # local docs server at http://localhost:4321
bun run test        # unit test suite
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for all verification scripts and API conventions, [CHANGELOG.md](CHANGELOG.md) for release notes, and [SECURITY.md](SECURITY.md) to report a vulnerability.

> [!NOTE]
> Moni UI succeeds `@moni-labs/moni-ui`, which remains available. Both can coexist on the same page: the previous generation uses the `moni-` prefix, and this one uses `mn-`.

<br>

## Acknowledgments & License

Inspired by and learned from [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [floor/material](https://github.com/floor/material), and [matraic/m3e](https://github.com/matraic/m3e).

Released under the [MIT License](LICENSE). Shapes, icons, and color algorithms derive from work by Google under the Apache 2.0 License — see [NOTICE](NOTICE). Not a Google product, nor endorsed by Google.
