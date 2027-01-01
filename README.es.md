# Moni UI

[![npm](https://img.shields.io/npm/v/@moni-labs/ui)](https://www.npmjs.com/package/@moni-labs/ui) [![Licencia: MIT](https://img.shields.io/npm/l/@moni-labs/ui)](LICENSE)

[English](README.md) · **Español**

Material Design 3 Expressive para cualquier web. El CSS funciona sin JavaScript; los comportamientos, las etiquetas `<mn-*>` y los componentes de React y Vue se añaden cuando hacen falta. El núcleo no tiene dependencias.

**[Ver la documentación](https://moni-spa.github.io/ui/)**

<a href="https://moni-spa.github.io/ui/"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/preview-dark.webp">
  <img src="assets/preview-light.webp" alt="Portada de la documentación de Moni UI, con botones, un buscador, un interruptor y una tarjeta de instalación">
</picture></a>

## Qué incluye

- **Componentes** documentados en 38 páginas, en español e inglés.
- **23 etiquetas** `<mn-*>` sin shadow DOM. Las que tienen un valor se envían y se validan con el formulario.
- **Color**: 61 roles, claro y oscuro, 3 niveles de contraste y 9 variantes, a partir de un color o de una foto.
- **Movimiento y formas**: los resortes oficiales en CSS y 35 formas que se transforman unas en otras.
- **Accesibilidad**: teclado, lectores de pantalla, colores forzados, movimiento reducido y escritura de derecha a izquierda.
- **Prefijo propio**: las clases, las etiquetas y las variables pueden empezar por `acme-` en lugar de `mn-`.

## Paquetes

| Paquete | Qué es |
| --- | --- |
| [`@moni-labs/ui`](packages/core) | El CSS, los tokens, las formas, los resortes y los comportamientos |
| [`@moni-labs/ui-elements`](packages/elements) | Las 23 etiquetas `<mn-*>` |
| [`@moni-labs/ui-react`](packages/react) | Componentes para React 18 y 19, con renderizado en el servidor y Server Components |
| [`@moni-labs/ui-vue`](packages/vue) | Componentes para Vue 3.5 o superior, con `v-model`, slots y renderizado en el servidor |
| [`@moni-labs/ui-theme`](packages/theme) | Temas a partir de un color o de una foto, y `<mn-theme>` |
| [`@moni-labs/ui-icons`](packages/icons) | Iconos en SVG, en siete grupos, y un cargador para el resto de Material Symbols |
| [`@moni-labs/ui-cli`](packages/cli) | `moni-ui init`, `add`, `theme`, `styles` y `doctor` |

## Empezar

```bash
npm install @moni-labs/ui @moni-labs/ui-elements
```

Con React, instala `@moni-labs/ui` y `@moni-labs/ui-react`; con Vue, `@moni-labs/ui` y `@moni-labs/ui-vue`.

### HTML

Cada `autoload` descarga solo lo que la página usa:

```js
import '@moni-labs/ui/styles';
import '@moni-labs/ui/autoload'; // comportamientos
import '@moni-labs/ui-elements/autoload'; // etiquetas <mn-*>
```

```html
<button type="button" class="mn-button">Guardar</button>
<mn-slider value="40" label="Volumen"></mn-slider>
```

### React

```tsx
import '@moni-labs/ui/styles';
import { Button, TextField } from '@moni-labs/ui-react';

export function Profile() {
  return (
    <form>
      <TextField name="name" label="Nombre" required />
      <Button type="submit">Guardar</Button>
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
  <Slider v-model="volume" label="Volumen" />
  <Button @click="volume = 0">Silenciar</Button>
</template>
```

Más ejemplos en [examples](examples): [Next.js](examples/next), [Vite con React](examples/vite-react), [Vite con Vue](examples/vite-vue), [HTML sin empaquetador](examples/cdn.html) e [import map](examples/import-map.html).

## Navegadores

Chrome y Edge 125, Firefox 128 y Safari 17.5, o más recientes.

## Trabajar en el proyecto

```bash
bun install
bun run build       # compila los paquetes y la documentación
bun run dev         # documentación en http://localhost:4321
bun run test        # tests unitarios
```

El resto de comandos y las normas están en [CONTRIBUTING.md](CONTRIBUTING.md), y los cambios de cada versión, en [CHANGELOG.md](CHANGELOG.md), en inglés. Para avisar de una vulnerabilidad, mira [SECURITY.md](SECURITY.md).

La documentación también viene como texto para asistentes de IA: [docs/llms.txt](docs/llms.txt).

> [!NOTE]
> Moni UI continúa a `@moni-labs/moni-ui`, que sigue disponible. Las dos pueden estar en la misma página: aquella usa el prefijo `moni-`, y esta, `mn-`.

## Gracias

A [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [floor/material](https://github.com/floor/material) y [matraic/m3e](https://github.com/matraic/m3e), de las que ha aprendido esta librería.

## Licencia

[MIT](LICENSE). Las formas, los iconos y el cálculo de los colores derivan de trabajos de Google con licencia Apache 2.0: mira [NOTICE](NOTICE). No es un producto de Google ni cuenta con su respaldo.
