/**
 * What each part weighs when it is used alone, with everything it needs, and the most it may weigh.
 * `bun run size` checks the budgets, and the build writes the figures that the docs show.
 */
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';

export interface SizeRow {
  id: string;
  es: string;
  en: string;
  /** In KB, like the rest. */
  raw: number;
  gzip: number;
  brotli: number;
  /** Most Brotli KB it may weigh. */
  budget: number;
}

export interface CssSizeRow extends SizeRow {
  /** Its name inside the styles folder: `components/button.min.css`. */
  file: string;
  /** The complete stylesheet does not bring it. */
  separate: boolean;
}

export interface Sizes {
  /** Each stylesheet, compressed on its own. */
  css: CssSizeRow[];
  /** What an app adds by importing only this. */
  js: SizeRow[];
  /** What a page without a bundler downloads before knowing what it has. */
  start: SizeRow[];
}

type Entry = readonly [id: string, es: string, en: string, file: string, budget: number];

// Containment also dresses the data table, and overlays the command palette.
// Budgets include M3E 1.6.0-alpha03 additions (determinate loading morph, PullToRefresh, InteractiveScrollbar,
// horizontal segmented menus, classic TextField, Button effects motion).
const CSS: readonly Entry[] = [
  ['css', 'Todo', 'Everything', 'moni-ui.min.css', 46.5],
  ['css-base', 'Colores, letra, espacios y movimiento', 'Colors, type, spacing, and motion', 'base.min.css', 9.2],
  ['css-tokens', 'Solo los valores: colores, letra, formas y movimiento', 'Only the values: colors, type, shapes, and motion', 'tokens.min.css', 4.8],
  ['css-shapes', 'Las 35 formas', 'The 35 shapes', 'shapes.min.css', 8.8],
  ['css-button', 'Botones, grupos y botón dividido', 'Buttons, groups, and split button', 'components/button.min.css', 3],
  ['css-fab', 'Botón flotante y barras de herramientas', 'Floating button and toolbars', 'components/fab-toolbar.min.css', 2.5],
  ['css-containment', 'Tarjetas, listas, tablas, avatares e insignias', 'Cards, lists, tables, avatars, and badges', 'components/containment.min.css', 5.2],
  ['css-overlays', 'Diálogos, hojas, menús, tooltips y avisos', 'Dialogs, sheets, menus, tooltips, and snackbars', 'components/overlays.min.css', 4.3],
  ['css-navigation', 'Barra superior, pestañas y navegación', 'App bar, tabs, and navigation', 'components/navigation.min.css', 4.9],
  ['css-controls', 'Casillas, interruptores, sliders y chips', 'Checkboxes, switches, sliders, and chips', 'components/controls.min.css', 4.4],
  ['css-field', 'Campos de texto y código de verificación', 'Text fields and verification code', 'components/field.min.css', 3.5],
  ['css-select', 'Select y combobox', 'Select and combobox', 'components/select.min.css', 1.2],
  ['css-search', 'Barra y vista de búsqueda', 'Search bar and search view', 'components/search.min.css', 1.6],
  ['css-progress', 'Progreso e indicador de carga', 'Progress and loading indicator', 'components/progress.min.css', 4.6],
  ['css-pickers', 'Calendario, reloj y rueda de valores', 'Calendar, clock, and scroll field', 'components/pickers.min.css', 4.5],
  ['css-carousel', 'Carrusel', 'Carousel', 'components/carousel.min.css', 1.4],
  ['css-seekbar', 'Barra de reproducción', 'Seekbar', 'components/seekbar.min.css', 1],
  ['css-extras', 'Pasos, árbol, migas, paginador y esqueletos', 'Steps, tree, breadcrumbs, paginator, and skeletons', 'components/extras.min.css', 2.6],
  ['css-prose', 'Artículos', 'Articles', 'components/prose.min.css', 0.8],
  ['css-elements', 'El sitio de cada etiqueta hasta que llega su código', 'The place of each tag until its code arrives', 'components/elements.min.css', 0.8],
  ['css-media', 'Fotos y efecto cristal', 'Photos and glass effect', 'components/media.min.css', 0.7],
  ['css-grid', 'Rejilla de 12 columnas', '12-column grid', 'components/grid-12.min.css', 0.5],
  ['css-utilities', 'Utilidades de color, forma y espacio', 'Utilities for color, shape, and spacing', 'components/utilities.min.css', 1],
];

// Budgets include M3E 1.6.0-alpha03 additions and seamless infinite carousel support (`data-mn-infinite`).
const JS: readonly Entry[] = [
  ['enhance-all', 'enhanceAll(): todos los componentes', 'enhanceAll(): every component', 'core/src/enhancers/all.ts', 71],
  ['tabs', 'Pestañas', 'Tabs', 'core/src/enhancers/tabs.ts', 2.4],
  ['menu', 'Menú', 'Menu', 'core/src/enhancers/menu.ts', 4.8],
  ['split-button', 'Botón dividido', 'Split button', 'core/src/enhancers/split-button.ts', 5],
  ['fab-menu', 'Menú flotante', 'FAB menu', 'core/src/enhancers/fab-menu.ts', 4],
  ['button-group', 'Grupo de botones', 'Button group', 'core/src/enhancers/button-group.ts', 5.3],
  ['chip-set', 'Grupo de chips', 'Chip set', 'core/src/enhancers/chip-set.ts', 3.4],
  ['list', 'Lista para elegir', 'List to choose from', 'core/src/enhancers/list.ts', 5.2],
  ['tooltip', 'Tooltip', 'Tooltip', 'core/src/enhancers/tooltip.ts', 3.2],
  ['slider', 'Slider', 'Slider', 'core/src/enhancers/slider.ts', 4.9],
  ['combobox', 'Combobox', 'Combobox', 'core/src/advanced/combobox.ts', 6],
  ['search-view', 'Vista de búsqueda', 'Search view', 'core/src/advanced/search-view.ts', 3.6],
  ['number-field', 'Campo numérico', 'Number field', 'core/src/advanced/number-field.ts', 7.1],
  ['date-field', 'Campo de fecha', 'Date field', 'core/src/advanced/date-field.ts', 13],
  ['date-picker', 'Selector de fecha', 'Date picker', 'core/src/advanced/date-picker.ts', 6.6],
  ['time-picker', 'Selector de hora', 'Time picker', 'core/src/advanced/time-picker.ts', 5.1],
  ['scroll-field', 'Rueda de valores', 'Scroll field', 'core/src/advanced/scroll-field.ts', 3.6],
  ['carousel', 'Carrusel', 'Carousel', 'core/src/advanced/carousel.ts', 7.8],
  ['swipe-reveal', 'Filas que se deslizan', 'Swipe to reveal', 'core/src/advanced/swipe-reveal.ts', 4.8],
  ['data-table', 'Tabla de datos', 'Data table', 'core/src/advanced/data-table.ts', 11.1],
  ['paginator', 'Paginador', 'Paginator', 'core/src/advanced/paginator.ts', 2.6],
  ['tree', 'Árbol', 'Tree', 'core/src/advanced/tree.ts', 2],
  ['select', 'Select', 'Select', 'core/src/advanced/select.ts', 4.8],
  ['otp-input', 'Código de verificación', 'Verification code', 'core/src/advanced/otp-input.ts', 3],
  ['command-palette', 'Paleta de comandos', 'Command palette', 'core/src/advanced/command-palette.ts', 4],
  ['bottom-sheet', 'Hoja inferior', 'Bottom sheet', 'core/src/advanced/bottom-sheet.ts', 3.6],
  ['side-sheet', 'Hoja lateral', 'Side sheet', 'core/src/overlays/side-sheet.ts', 3.7],
  ['morph', 'Diálogo que nace de su botón', 'Dialog that grows from its button', 'core/src/overlays/morph.ts', 3.8],
  ['snackbar', 'Snackbar', 'Snackbar', 'core/src/overlays/snackbar.ts', 3],
  ['seekbar', 'Barra de reproducción', 'Seekbar', 'core/src/advanced/seekbar.ts', 3.6],
  ['progress', 'Progreso, plano u ondulado', 'Progress, flat or wavy', 'core/src/enhancers/progress.ts', 5.5],
  ['forms', 'Formularios', 'Forms', 'core/src/forms/index.ts', 6.8],
  ['mask', 'Campo con máscara', 'Masked field', 'core/src/forms/mask.ts', 2],
  ['icons', 'Iconos incluidos', 'Built-in icons', 'core/src/icons/index.ts', 1.8],
  ['springs', 'Resortes', 'Springs', 'core/src/springs.ts', 1.4],
  ['element', 'Un web component: <mn-switch>', 'One web component: <mn-switch>', 'elements/src/elements/switch.ts', 2.7],
  ['elements', 'Todos los web components', 'Every web component', 'elements/src/index.ts', 83.5],
  ['theme', 'Temas a partir de un color', 'Themes from a color', 'theme/src/index.ts', 22.5],
];

const START: readonly Entry[] = [
  ['autoload', '@moni-labs/ui/autoload', '@moni-labs/ui/autoload', 'core/dist/autoload.js', 9.3],
  ['cdn', 'Sin empaquetador: clases, etiquetas y avisos', 'Without a bundler: classes, tags, and notices', 'elements/dist/cdn/autoload.js', 15],
];

function row([id, es, en, , budget]: Entry, parts: Uint8Array[]): SizeRow {
  const add = (size: (bytes: Uint8Array) => number) =>
    Math.round((parts.reduce((total, part) => total + size(part), 0) / 1024) * 100) / 100;
  return {
    id,
    es,
    en,
    raw: add((bytes) => bytes.byteLength),
    gzip: add((bytes) => gzipSync(bytes, { level: 9 }).byteLength),
    brotli: add((bytes) => brotliCompressSync(bytes).byteLength),
    budget,
  };
}

/** The file and what it imports from the start, without what it only asks for later. */
async function withImports(file: string, seen = new Map<string, Uint8Array>()): Promise<Map<string, Uint8Array>> {
  if (seen.has(file)) return seen;
  const bytes = await readFile(file);
  seen.set(file, bytes);
  for (const [, path] of bytes.toString('utf8').matchAll(/(?:\bfrom|\bimport)\s*"(\.[^"]+)"/g)) {
    await withImports(resolve(dirname(file), path!), seen);
  }
  return seen;
}

async function bundle(entry: string): Promise<Uint8Array> {
  const result = await Bun.build({ entrypoints: [entry], target: 'browser', minify: true });
  if (!result.success || !result.outputs[0]) throw new AggregateError(result.logs, `Could not bundle ${entry}`);
  return new Uint8Array(await result.outputs[0].arrayBuffer());
}

/** Needs the packages built. */
export async function measureSizes(root: string): Promise<Sizes> {
  const packages = resolve(root, 'packages');
  const styles = resolve(packages, 'core/dist/styles');
  const complete = await readFile(resolve(packages, 'core/src/styles/moni-ui.css'), 'utf8');
  return {
    css: await Promise.all(
      CSS.map(async (entry) => ({
        ...row(entry, [await readFile(resolve(styles, entry[3]))]),
        file: entry[3],
        separate: entry[3].startsWith('components/') && !complete.includes(`./${entry[3].replace('.min', '')}`),
      })),
    ),
    js: await Promise.all(JS.map(async (entry) => row(entry, [await bundle(resolve(packages, entry[3]))]))),
    start: await Promise.all(START.map(async (entry) => row(entry, [...(await withImports(resolve(packages, entry[3]))).values()]))),
  };
}
