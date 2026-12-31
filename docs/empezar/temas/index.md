# Themes and configuration

Start from one color, or from a photo, and get the whole palette.

## Your color

One color gives the 61 that the library uses, in light and dark. From the terminal it is only CSS; with JavaScript it can change while the page is in use.

```sh
# It writes src/theme.css. Import it after the styles
npx @moni-labs/ui-cli theme --seed=#006874 --out=src/theme.css
```

```ts
// npm install @moni-labs/ui-theme
import { applyTheme } from '@moni-labs/ui-theme';

applyTheme({ seed: '#006874' });
```

```tsx
import { applyTheme } from '@moni-labs/ui-theme';
import { useEffect } from 'react';

export function useTheme(seed: string) {
  useEffect(() => applyTheme({ seed }), [seed]);
}
```

```ts
import { applyTheme } from '@moni-labs/ui-theme';
import { type Ref, watchEffect } from 'vue';

export function useTheme(seed: Ref<string>) {
  watchEffect((onCleanup) => onCleanup(applyTheme({ seed: seed.value })));
}
```

```html
<!-- Without a color of your own: one of the nine palettes -->
<html data-mn-theme="vibrant">

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui/styles/themes/vibrant.min.css';
</script>
```

- `seed` (`string`): The color that everything comes from. Default: `"#6750A4"`
- `variant` (`"expressive" | "vibrant" | "neutral"…`): How the palette comes out of that color. [The nine of them, side by side](../../estilos/color/index.md). Default: `"expressive"`
- `scheme` (`"auto" | "light" | "dark"`): Sets the mode. Without it, the current one stays.
- `contrast` (`"standard" | "medium" | "high" | number`): How far text stands from its background. A number goes from 0 to 1.
- `colors` (`Record<string, string>`): Colors of your own that match the rest: `{ promo: "#ff0066" }` creates the roles `promo`, `on-promo`, `promo-container` and `on-promo-container`.

## From a photo

The cover of an album, a product or a portrait will do as a start too.

```ts
import { applyTheme, extractSeedFromImage } from '@moni-labs/ui-theme';

const cover = document.querySelector<HTMLImageElement>('#cover')!;

applyTheme({ seed: await extractSeedFromImage(cover) });
```

> If the photo comes from another site, put `crossorigin` on the image: without it, the browser does not let its colors be read.

## Everything in @moni-labs/ui-theme

They all take the options above. They work on the server too, except for the ones that paint or read the page.

- `applyTheme(options?)` (`() => void`): Paints the page. With `target`, only an element or a shadow DOM. Returns how to undo it.
- `generateThemeCss(options?)` (`string`): The same theme as text, to keep it in a `.css` file. With `selector`, only for that part.
- `generateThemeTokens(options?)` (`ThemeTokens`): The 61 colors as data: `{ light, dark }`.
- `extractSeedFromImage(image)` (`Promise<string>`): The color of an `<img>`, an `ImageBitmap` or a file.
- `extractSeedFromRgba(pixels)` (`string`): The same from the pixels of a `<canvas>`.
- `defineThemeElement(options?)` (`string`): Registers `<mn-theme seed="#006874">`, which gives its theme to what is inside.
- `THEME_VARIANTS` (`readonly string[]`): The names of the nine palettes.

## Light, contrast and size

Without doing anything it follows what each person chose in their system. These attributes change it on `<html>` or in one area.

```html
<section class="mn-surface" data-mn-scheme="light">...</section>
```

## Remembering the mode

If you let people choose, store it and apply it in `<head>`, before the styles. That way the page does not flash when it opens.

```html
<script>
  document.documentElement.dataset.mnScheme = localStorage.getItem('scheme') ?? 'auto';
</script>
```

```html
<div id="mode" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required>
  <button class="mn-button" data-mn-value="light">Light</button>
  <button class="mn-button" data-mn-value="dark">Dark</button>
  <button class="mn-button" data-mn-value="auto">Automatic</button>
</div>

<script type="module">
  document.querySelector('#mode').addEventListener('change', (event) => {
    const [scheme] = event.detail.values;
    document.documentElement.dataset.mnScheme = scheme;
    localStorage.setItem('scheme', scheme);
  });
</script>
```

## Texts and defaults

The library says a few things on its own, most of them for the screen reader: “Close”, “3 results”. They come in English, and any of them can be changed. Call it before anything else.

```ts
import { configureMoni } from '@moni-labs/ui';

configureMoni({
  labels: { noResults: 'Nothing here' },
});
```

- `labels` (`Partial<MoniLabels>`): The texts. Change the ones you want.
- `defaults` (`ComponentDefaults`): In React and Vue, what buttons, cards, fields and toolbars take when they do not say otherwise: `{ button: { variant: "tonal" } }`.
- `ripple` (`boolean`): The ripple starts where it is pressed. With `false`, from the center. Default: `true`
- `prefix` (`string`): How the classes, the tags and the variables start: [your prefix](../../desarrollar/prefijo/index.md). Default: `"mn"`

**The 61 texts**

| Name | DEFAULT_LABELS | LABELS_ES |
| --- | --- | --- |
| `loading` | Loading | Cargando |
| `required` | Required | Obligatorio |
| `cancel` | Cancel | Cancelar |
| `confirm` | Confirm | Confirmar |
| `close` | Close | Cerrar |
| `clear` | Clear | Borrar |
| `remove` | Remove | Quitar |
| `previous` | Previous | Anterior |
| `next` | Next | Siguiente |
| `noResults` | No results | Sin resultados |
| `optionsAvailable` | 3 options available | 3 opciones disponibles |
| `resultsFound` | 3 results | 3 resultados |
| `prevMonth` | Previous month | Mes anterior |
| `nextMonth` | Next month | Mes siguiente |
| `prevYear` | Previous year | Año anterior |
| `nextYear` | Next year | Año siguiente |
| `chooseDate` | Choose date | Elegir fecha |
| `dateUnavailable` | That date is not available | Esa fecha no está disponible |
| `increase` | Increase | Aumentar |
| `decrease` | Decrease | Disminuir |
| `hourAndMinute` | Hour and minute | Hora y minutos |
| `amPm` | AM or PM | a. m. o p. m. |
| `am` | AM | a. m. |
| `pm` | PM | p. m. |
| `hour` | Hour 3 | Hora 3 |
| `minute` | Minute 3 | Minuto 3 |
| `toggleDialInputMode` | Switch input mode | Cambiar la forma de elegir la hora |
| `min` | Minimum | Mínimo |
| `max` | Maximum | Máximo |
| `value` | Value | Valor |
| `carousel` | Carousel | Carrusel |
| `slide` | Slide | Diapositiva |
| `position` | 2 of 5 | 2 de 5 |
| `actionsRevealed` | Actions revealed | Acciones a la vista |
| `itemDismissed` | Item dismissed | Elemento descartado |
| `changeSheetHeight` | Change sheet height | Cambiar la altura de la hoja |
| `sheetPosition` | Sheet at 3% | Hoja al 3 % |
| `resizeSideSheet` | Resize or close side sheet | Cambiar el ancho o cerrar la hoja lateral |
| `sideSheetClosed` | Side sheet closed | Hoja lateral cerrada |
| `resizePanes` | Resize panes | Cambiar el tamaño de los paneles |
| `resizeTextarea` | Resize text area | Cambiar el tamaño del campo |
| `playbackPosition` | Playback position | Posición de la reproducción |
| `completed` | Completed | Completado |
| `hasError` | Has an error | Tiene un error |
| `addFile` | Add file | Añadir archivo |
| `noFileSelected` | No file chosen | Ningún archivo elegido |
| `dataTable` | Data table | Tabla de datos |
| `filterRows` | Filter rows | Filtrar filas |
| `rowsFound` | 3 rows | 3 filas |
| `selectAllRows` | Select all rows | Seleccionar todas las filas |
| `selectRow` | Select 3 | Seleccionar 3 |
| `columns` | Columns | Columnas |
| `prevPage` | Previous page | Página anterior |
| `nextPage` | Next page | Página siguiente |
| `page` | Page 3 | Página 3 |
| `pageRange` | 1–10 of 95 | 1–10 de 95 |
| `perPage` | Per page | Por página |
| `breadcrumb` | Breadcrumb | Ruta |
| `commandPalette` | Command palette | Paleta de comandos |
| `typeCommand` | Type a command | Escribe un comando |
| `verificationCode` | Verification code | Código de verificación |
