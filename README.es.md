<div align="center">

# Moni UI

**Material Design 3 Expressive para la web.**<br>
38 componentes con sus formas, sus colores y su movimiento — para HTML, Web Components, React, Vue o lo que uses.<br>
Sin dependencias en el núcleo.

[![npm](https://img.shields.io/npm/v/@moni-labs/ui?style=flat-square&color=6750A4&label=npm)](https://www.npmjs.com/package/@moni-labs/ui)
[![CI](https://img.shields.io/github/actions/workflow/status/moni-spa/ui/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/moni-spa/ui/actions/workflows/ci.yml)
[![Peso CSS](https://img.shields.io/badge/CSS_completo-45.1_KB_brotli-625B71?style=flat-square)](https://moni-spa.github.io/ui/desarrollar/rendimiento/)
[![Dependencias](https://img.shields.io/badge/dependencias-0-7D5260?style=flat-square)](packages/core/package.json)
[![Licencia: MIT](https://img.shields.io/npm/l/@moni-labs/ui?style=flat-square&color=4F378B)](LICENSE)

[English](README.md) · **Español**

[Documentación](https://moni-spa.github.io/ui/) · [Componentes](https://moni-spa.github.io/ui/componentes/) · [Color y temas](https://moni-spa.github.io/ui/estilos/color/) · [Demos](https://moni-spa.github.io/ui/desarrollar/demos/) · [llms.txt](docs/llms.txt)

<br>

<a href="https://moni-spa.github.io/ui/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-hero-es-dark.webp">
    <img src="assets/preview-hero-es-light.webp" alt="Portada de Moni UI — Material 3 Expressive para la web, con apps en vivo, formas, colores, movimiento y comando de instalación" width="100%">
  </picture>
</a>

</div>

<br>

## Por qué Moni UI

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>CSS primero, 38 componentes</strong><br>
      Todo se ve y funciona con HTML semántico y CSS en <code>@layer</code> — sin necesidad de JavaScript para los estilos, y tu propio CSS siempre gana sin <code>!important</code>.
    </td>
    <td width="50%" valign="top">
      <strong>23 Web Components en Light DOM</strong><br>
      Etiquetas <code>&lt;mn-*&gt;</code> sin Shadow DOM. Participan de forma nativa en formularios, <code>&lt;label&gt;</code>, validación y hojas de estilos en cualquier framework.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Motor de color dinámico</strong><br>
      Genera los 61 roles de color de Material a partir de un solo color o de una foto — en modo claro y oscuro, con 3 niveles de contraste y 9 variantes HCT.
    </td>
    <td width="50%" valign="top">
      <strong>35 formas y resortes en CSS</strong><br>
      Las formas oficiales de Material 3 Expressive que se transforman unas en otras sin saltos, junto a resortes físicos ejecutados directamente en CSS.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>Modular y sin dependencias</strong><br>
      Importa la hoja completa (<code>45,1 KB</code> Brotli) o compón desde la base de <code>9,1 KB</code>. Los cargadores automáticos descargan JS solo para lo que aparece en la página.
    </td>
    <td width="50%" valign="top">
      <strong>Accesible y con prefijo propio</strong><br>
      Diseñada para WCAG 2.2 AA: teclado, lectores de pantalla, RTL, colores forzados y movimiento reducido. Compila con tu propio prefijo (<code>acme-</code>) o aísla con <code>.mn-scope</code>.
    </td>
  </tr>
</table>

<br>

## Un color lo cambia todo

Elige un color de partida — o extráelo de una foto — y Moni UI calcula toda la paleta en claro y en oscuro con contraste suficiente en cada superficie, contenedor y rol.

<a href="https://moni-spa.github.io/ui/estilos/color/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-color-es-dark.webp">
    <img src="assets/preview-color-es-light.webp" alt="Sistema de color dinámico de Moni UI cambiando una app completa de viajes y 6 roles de paleta a partir de un color" width="100%">
  </picture>
</a>

<br>

## 38 componentes, listos para apps reales

Desde botones expresivos, botones divididos, menús flotantes, progreso ondulado y grupos conectados hasta selectores de fecha y hora, carruseles, tablas de datos, combobox y paleta de comandos — cada componente documentado en español e inglés con ejemplos vivos, especificaciones y guía de accesibilidad.

<a href="https://moni-spa.github.io/ui/componentes/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-components-es-dark.webp">
    <img src="assets/preview-components-es-light.webp" alt="Muestra de componentes de Moni UI: botones, indicador de carga, menú flotante, calendario de rangos, grupos de botones, sliders, interruptores, carrusel y barra de herramientas" width="100%">
  </picture>
</a>

<br>

## Hecho para expresar

Todo lo que trae Material 3 Expressive, listo para usar en cualquier parte de tu web: **35 formas con morphing**, **resortes físicos en CSS** y **30 estilos de letra** (15 estándar + 15 con énfasis).

<a href="https://moni-spa.github.io/ui/estilos/formas/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/preview-expressive-es-dark.webp">
    <img src="assets/preview-expressive-es-light.webp" alt="Bases expresivas de Moni UI: 35 formas, curvas de resortes expresivos frente a estándar y 30 estilos de tipografía variable" width="100%">
  </picture>
</a>

<br>

## Empezar

```bash
# npm · bun · pnpm · yarn
npm install @moni-labs/ui
```

O prepara tu tema y configuración inicial desde la terminal:

```bash
npx @moni-labs/ui-cli init --seed=#6750A4
```

> Añade `@moni-labs/ui-elements` para etiquetas `<mn-*>`, `@moni-labs/ui-react` para React o `@moni-labs/ui-vue` para Vue.

### HTML

Cada `autoload` descarga únicamente el código de los componentes presentes en la página:

```html
<label class="mn-switch">
  <input type="checkbox" role="switch" checked>
  Novedades
</label>
<button type="button" class="mn-button">Guardar</button>

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui/autoload';
</script>
```

### Web Components

```html
<mn-switch checked>Novedades</mn-switch>
<mn-slider value="40" aria-label="Volumen"></mn-slider>
<button type="button" class="mn-button">Guardar</button>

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
      <TextField name="name" label="Nombre" required />
      <Switch name="news" defaultChecked>Novedades</Switch>
      <Button type="submit">Guardar</Button>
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
  <Slider v-model="volume" aria-label="Volumen" />
  <Button @click="volume = 0">Silenciar</Button>
</template>
```

<details>
<summary><strong>Más formas de usarla: Svelte, CDN (sin empaquetador) y CSS modular</strong></summary>

<br>

**Svelte**

```svelte
<script>
  import '@moni-labs/ui/styles';
  let news = $state(true);
</script>

<label class="mn-switch">
  <input type="checkbox" role="switch" bind:checked={news}>
  Novedades
</label>
<button class="mn-button">Guardar</button>
```

**CDN (sin empaquetador)**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moni-labs/ui@1/dist/styles/moni-ui.min.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@moni-labs/ui-elements@1/dist/cdn/autoload.js"></script>

<button type="button" class="mn-button">Guardar</button>
```

**CSS modular (carga solo lo que usas)**

```css
@import '@moni-labs/ui/styles/base';                       /* 9,1 KB brotli — tokens, letra y movimiento */
@import '@moni-labs/ui/styles/components/button.min.css';   /* 2,3 KB */
@import '@moni-labs/ui/styles/components/field.min.css';    /* 3,1 KB */
@import '@moni-labs/ui/styles/components/overlays.min.css'; /* 4,2 KB */
```

</details>

<br>

**Ejemplos listos para correr:** [Next.js](examples/next) · [Vite + React](examples/vite-react) · [Vite + Vue](examples/vite-vue) · [HTML con CDN](examples/cdn.html) · [Import Map](examples/import-map.html)

<br>

## Paquetes

| Paquete | Qué incluye |
| :--- | :--- |
| [`@moni-labs/ui`](packages/core) | CSS completo (`45,1 KB` / base `9,1 KB` Brotli), tokens, 35 formas, resortes en CSS y comportamientos progresivos |
| [`@moni-labs/ui-elements`](packages/elements) | 23 web components `<mn-*>` en Light DOM con soporte nativo de formularios y cargador bajo demanda |
| [`@moni-labs/ui-react`](packages/react) | Componentes tipados para React 18 y 19 con soporte SSR y Server Components |
| [`@moni-labs/ui-vue`](packages/vue) | Componentes tipados para Vue 3.5+ con `v-model`, slots y SSR |
| [`@moni-labs/ui-theme`](packages/theme) | Generador de temas dinámicos HCT desde un color o una foto, más `<mn-theme>` |
| [`@moni-labs/ui-icons`](packages/icons) | Iconos SVG en 7 grupos más un cargador bajo demanda para Material Symbols |
| [`@moni-labs/ui-cli`](packages/cli) | `moni-ui init`, `add`, `theme`, `styles` y `doctor` |

<br>

## Navegadores y documentación para IA

- **Navegadores compatibles:** Chrome y Edge 125+, Firefox 128+, Safari 17.5+.
- **Documentación para asistentes de IA:** disponible en texto plano en [docs/llms.txt](docs/llms.txt) y [docs/llms-full.txt](docs/llms-full.txt), e incluida también dentro de `@moni-labs/ui`.

<br>

## Trabajar en el proyecto

```bash
bun install
bun run build       # compila los paquetes y la documentación
bun run dev         # servidor de documentación en http://localhost:4321
bun run test        # suite de tests unitarios
```

El resto de comandos y convenciones están en [CONTRIBUTING.md](CONTRIBUTING.md), el historial de cambios en [CHANGELOG.md](CHANGELOG.md) (en inglés) y cómo reportar una vulnerabilidad en [SECURITY.md](SECURITY.md).

> [!NOTE]
> Moni UI continúa a `@moni-labs/moni-ui`, que sigue disponible. Ambas pueden convivir en la misma página: la generación anterior usa el prefijo `moni-` y esta usa `mn-`.

<br>

## Agradecimientos y licencia

Inspirada en y aprendida de [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [floor/material](https://github.com/floor/material) y [matraic/m3e](https://github.com/matraic/m3e).

Publicada bajo [licencia MIT](LICENSE). Las formas, los iconos y los algoritmos de color derivan de trabajos de Google bajo licencia Apache 2.0 — consulta [NOTICE](NOTICE). No es un producto de Google ni cuenta con su respaldo.
