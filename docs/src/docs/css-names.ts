/**
 * The names of the CSS as the docs show them: in which group each one goes, and what it is, in both languages. What a
 * class does and the value of a variable are read from the stylesheets (`scripts/css-names.ts`).
 */

import { COLOR_GROUPS } from './color-roles.ts';
import names from './css-names.json';

/** The names of the JSON go without `.mn-` or `--mn-`. */
type Named = readonly [name: string, es: string, en: string, route?: string];

interface Group {
  readonly id: string;
  readonly title: string;
  readonly titleEn: string;
  /** The page that explains them. */
  readonly route: string;
}

/* -------------------------------------------------------------------------- */
/* Variables                                                                  */
/* -------------------------------------------------------------------------- */

const each = <T>(items: readonly T[], row: (item: T) => Named): Named[] => items.map(row);

export const TYPE_STYLES = ['display', 'headline', 'title', 'body', 'label'].flatMap((kind) => ['large', 'medium', 'small'].map((size) => `${kind}-${size}`));
const TYPE_PARTS: readonly Named[] = [
  ['size', 'Tamaño', 'Size'],
  ['line-height', 'Altura de línea', 'Line height'],
  ['tracking', 'Espacio entre letras', 'Room between letters'],
  ['weight', 'Grosor', 'Weight'],
  ['emphasized-weight', 'Grosor con énfasis', 'Emphasized weight'],
];
const SPRINGS = ['spatial-fast', 'spatial-default', 'spatial-slow', 'effects-fast', 'effects-default', 'effects-slow'];
const DURATIONS = ['short', 'medium', 'long', 'extra-long'].flatMap((kind) => [1, 2, 3, 4].map((step) => `${kind}${step}`));
const SPACES = ['0', '0-5', '1', '1-5', '2', '3', '4', '5', '6', '8', '10', '12', '16'];

/** What each color is for. The rest are said from these: `on-primary`, `primary-container`… */
const COLORS = new Map<string, readonly [es: string, en: string]>([
  ['primary', ['El acento principal', 'The main accent']],
  ['secondary', ['Un acento más tranquilo', 'A quieter accent']],
  ['tertiary', ['Un acento que contrasta', 'An accent that contrasts']],
  ['error', ['Un error, o algo que borra', 'An error, or something that deletes']],
  ['success', ['Algo que ha salido bien', 'Something that went well']],
  ['warning', ['Una advertencia', 'A warning']],
  ['info', ['Una información', 'A piece of information']],
  ['surface', ['El fondo de la página', 'The background of the page']],
  ['surface-dim', ['El fondo, más oscuro', 'The background, darker']],
  ['surface-bright', ['El fondo, más claro', 'The background, lighter']],
  ['surface-container-lowest', ['Fondo de un bloque, el que menos se nota', 'Background of a block, the one that shows the least']],
  ['surface-container-low', ['Fondo de un bloque: tarjetas y hojas', 'Background of a block: cards and sheets']],
  ['surface-container', ['Fondo de un bloque: menús y navegación', 'Background of a block: menus and navigation']],
  ['surface-container-high', ['Fondo de un bloque: diálogos y búsqueda', 'Background of a block: dialogs and search']],
  ['surface-container-highest', ['Fondo de un bloque, el que más se nota', 'Background of a block, the one that shows the most']],
  ['on-surface-variant', ['Texto secundario e iconos', 'Secondary text and icons']],
  ['outline', ['Bordes que se tienen que ver', 'Borders that have to be seen']],
  ['outline-variant', ['Líneas y bordes suaves', 'Soft lines and borders']],
  ['inverse-surface', ['Fondo con los colores al revés, como el de un aviso', 'Background with the colors the other way round, like that of a snackbar']],
  ['inverse-on-surface', ['Texto sobre inverse-surface', 'Text on inverse-surface']],
  ['inverse-primary', ['El acento sobre inverse-surface', 'The accent on inverse-surface']],
  ['scrim', ['Oscurece la página detrás de un diálogo', 'Darkens the page behind a dialog']],
  ['shadow', ['Las sombras', 'The shadows']],
]);
const colorSaid = (role: string): readonly [es: string, en: string] => {
  const said = COLORS.get(role);
  if (said) return said;
  const [, on, accent, kind] = /^(on-)?(.+?)(-container|-dim|-fixed|-fixed-dim|-fixed-variant)?$/.exec(role)!;
  if (on) {
    const under = `${accent}${kind === '-fixed-variant' ? '-fixed' : (kind ?? '')}`;
    return kind === '-fixed-variant' ? [`Texto secundario sobre ${under}`, `Secondary text on ${under}`] : [`Texto e iconos sobre ${under}`, `Text and icons on ${under}`];
  }
  if (kind === '-container') return [`Fondo suave, del color de ${accent}`, `Soft background, with the color of ${accent}`];
  if (kind === '-dim') return [`Como ${accent}, más apagado`, `Like ${accent}, more muted`];
  if (kind === '-fixed') return [`Fondo del color de ${accent}, claro también en el modo oscuro`, `Background with the color of ${accent}, light in dark mode too`];
  return [`Como ${accent}-fixed, más apagado`, `Like ${accent}-fixed, more muted`];
};

const valueOf = new Map(names.variables.map(([name, value]) => [name!, value!]));

export interface VariableGroup extends Group {
  readonly rows: readonly Named[];
  /** The ones that follow a pattern, and are many. */
  readonly folded?: { readonly title: string; readonly titleEn: string; readonly rows: readonly Named[] };
}

export const VARIABLE_GROUPS: readonly VariableGroup[] = [
  {
    id: 'variables-color',
    title: 'Color',
    titleEn: 'Color',
    route: 'estilos/color',
    rows: [
      ...COLOR_GROUPS.flatMap(({ roles }) => each(roles, ([role]) => [`color-${role}`, ...colorSaid(role)])),
      ['color-on-scrim', 'Texto sobre una foto oscurecida', 'Text on a darkened photo'],
      ['seed', 'El color del que sale un tema, solo con CSS', 'The color that a theme comes from, with CSS alone'],
    ],
  },
  {
    id: 'variables-texto',
    title: 'Texto',
    titleEn: 'Text',
    route: 'estilos/tipografia',
    rows: [
      ['font-brand', 'La letra de los títulos', 'The font of the titles'],
      ['font-plain', 'La letra del texto', 'The font of the text'],
      ['font-mono', 'La letra del código', 'The font of the code'],
      ['font-wdth', 'Anchura de una letra variable: 100 es la normal', 'Width of a variable font: 100 is the usual one'],
      ['font-grad', 'Grosor que no cambia el ancho del texto', 'Weight that does not change the width of the text'],
      ['font-rond', 'Puntas redondeadas, de 0 a 100', 'Rounded ends, from 0 to 100'],
      ['font-slnt', 'Inclinación, de 0 a -10', 'Slant, from 0 to -10'],
      ['line-height-scale', 'Multiplica la altura de todas las líneas', 'Multiplies the height of every line'],
      ['line-clamp', 'Líneas antes de cortar un texto', 'Lines before cutting a text'],
    ],
    folded: {
      title: 'Los quince estilos, uno a uno',
      titleEn: 'The fifteen styles, one by one',
      rows: TYPE_STYLES.flatMap((style) => each(TYPE_PARTS, ([part, es, en]) => [`type-${style}-${part}`, `${es} de ${style}`, `${en} of ${style}`])),
    },
  },
  {
    id: 'variables-formas',
    title: 'Formas',
    titleEn: 'Shapes',
    route: 'estilos/formas',
    rows: [
      ['shape-none', 'Esquinas rectas', 'Square corners'],
      ...each(['xs', 'sm', 'md', 'lg', 'lg-inc', 'xl', 'xl-inc', 'xxl'], (size): Named => [`shape-${size}`, `Esquinas de ${valueOf.get(`shape-${size}`)}`, `${valueOf.get(`shape-${size}`)} corners`]),
      ['shape-full', 'Esquinas redondas del todo', 'Fully round corners'],
      ['shape-xs-top', 'Solo las de arriba, de 4px', 'Only the top ones, of 4px'],
      ['shape-lg-top', 'Solo las de arriba, de 16px', 'Only the top ones, of 16px'],
      ['shape-xl-top', 'Solo las de arriba, de 28px', 'Only the top ones, of 28px'],
      ['shape-lg-start', 'Solo las del principio, de 16px', 'Only the ones at the start, of 16px'],
      ['shape-lg-end', 'Solo las del final, de 16px', 'Only the ones at the end, of 16px'],
      ['corner-family', 'Esquinas redondas o suavizadas: round, squircle', 'Round or smoothed corners: round, squircle'],
      ['shape-size', 'El tamaño de una forma', 'The size of a shape'],
    ],
  },
  {
    id: 'variables-movimiento',
    title: 'Movimiento',
    titleEn: 'Motion',
    route: 'estilos/movimiento',
    rows: [
      ['motion-spatial-fast', 'Lo que se mueve: controles e iconos', 'What moves: controls and icons'],
      ['motion-spatial-default', 'Lo que se mueve: menús, hojas y diálogos', 'What moves: menus, sheets and dialogs'],
      ['motion-spatial-slow', 'Lo que se mueve: pantallas enteras', 'What moves: whole screens'],
      ['motion-spatial-fast-clamped', 'Como spatial-fast, sin pasarse del final', 'Like spatial-fast, without going past its end'],
      ['motion-effects-fast', 'Colores y opacidad, rápido', 'Colors and opacity, fast'],
      ['motion-effects-default', 'Colores y opacidad', 'Colors and opacity'],
      ['motion-effects-slow', 'Colores y opacidad, despacio', 'Colors and opacity, slow'],
      ['easing-standard', 'Curva para lo pequeño', 'Curve for small things'],
      ['easing-standard-decelerate', 'La misma, para lo que entra', 'The same, for what comes in'],
      ['easing-standard-accelerate', 'La misma, para lo que se va', 'The same, for what goes out'],
      ['easing-emphasized', 'Curva para lo que llama la atención', 'Curve for what stands out'],
      ['easing-emphasized-decelerate', 'La misma, para lo que entra', 'The same, for what comes in'],
      ['easing-emphasized-accelerate', 'La misma, para lo que se va', 'The same, for what goes out'],
      ['easing-linear', 'Siempre igual de rápido', 'Always at the same speed'],
    ],
    folded: {
      title: 'Duraciones y curvas por separado',
      titleEn: 'Durations and curves apart',
      rows: [
        ...SPRINGS.flatMap((spring): Named[] => [
          [`motion-${spring}-duration`, `Cuánto dura ${spring}`, `How long ${spring} lasts`],
          [`motion-${spring}-easing`, `La curva de ${spring}`, `The curve of ${spring}`],
        ]),
        ['motion-spatial-fast-clamped-easing', 'La curva de spatial-fast-clamped', 'The curve of spatial-fast-clamped'],
        ...each(DURATIONS, (name): Named => [`duration-${name}`, 'Una duración de Material', 'A duration of Material']),
      ],
    },
  },
  {
    id: 'variables-elevacion',
    title: 'Elevación y estados',
    titleEn: 'Elevation and states',
    route: 'estilos/elevacion',
    rows: [
      ['elevation-0', 'Sin sombra', 'No shadow'],
      ['elevation-1', 'Sombra de tarjetas y hojas', 'Shadow of cards and sheets'],
      ['elevation-2', 'Sombra de menús', 'Shadow of menus'],
      ['elevation-3', 'Sombra de FAB, diálogos y avisos', 'Shadow of FABs, dialogs and snackbars'],
      ['elevation-4', 'Sombra de un FAB bajo el cursor', 'Shadow of a FAB under the pointer'],
      ['elevation-5', 'Sombra de lo que se arrastra', 'Shadow of what is dragged'],
      ['shadow-key', 'Color de la parte de la sombra que cae', 'Color of the part of the shadow that falls'],
      ['shadow-ambient', 'Color de la parte de la sombra que rodea', 'Color of the part of the shadow that surrounds'],
      ['state-hover', 'Cuánto tiñe el velo al pasar el cursor', 'How much the veil tints under the pointer'],
      ['state-focus', 'Cuánto tiñe con el foco del teclado', 'How much it tints with the keyboard focus'],
      ['state-press', 'Cuánto tiñe la onda al pulsar', 'How much the ripple tints when pressed'],
      ['state-drag', 'Cuánto tiñe lo que se arrastra', 'How much it tints what is dragged'],
      ['state-disabled-content', 'Cuánto se ve el texto de lo que está apagado', 'How much of the text of what is off shows'],
      ['state-disabled-container', 'Cuánto se ve su fondo', 'How much of its background shows'],
      ['focus-width', 'Grosor del anillo del foco', 'Width of the focus ring'],
      ['focus-offset', 'Separación del anillo del foco', 'Distance of the focus ring'],
      ['focus-color', 'Color del anillo del foco', 'Color of the focus ring'],
      ['rx', 'Dónde empieza la onda, de lado a lado', 'Where the ripple starts, from side to side'],
      ['ry', 'Dónde empieza la onda, de arriba abajo', 'Where the ripple starts, from top to bottom'],
    ],
  },
  {
    id: 'variables-espacio',
    title: 'Espacio y orden',
    titleEn: 'Room and order',
    route: 'estilos/espaciado-densidad',
    rows: [
      ...each(SPACES, (step): Named => [`space-${step}`, 'Espacio entre las cosas', 'Room between things']),
      ['density', 'De 0 a -3: más contenido en el mismo sitio', 'From 0 to -3: more content in the same place'],
      ['density-step', 'Lo que quita cada nivel de densidad', 'What each level of density takes off'],
      ['touch-target', 'La zona que recoge el dedo', 'The area that takes the finger'],
      ['grid-min', 'El ancho mínimo de cada columna', 'The minimum width of each column'],
      ['safe-top', 'El hueco de arriba, el de la cámara', 'The room at the top, that of the camera'],
      ['safe-bottom', 'El hueco de abajo, el de los gestos', 'The room at the bottom, that of the gestures'],
      ['safe-inline-start', 'El hueco del lado por el que se empieza a leer', 'The room on the side where reading starts'],
      ['safe-inline-end', 'El hueco del otro lado', 'The room on the other side'],
      ['safe-left', 'El hueco de la izquierda', 'The room on the left'],
      ['safe-right', 'El hueco de la derecha', 'The room on the right'],
      ['z-sticky', 'Lo tuyo que se queda a la vista', 'What you keep in sight'],
      ['z-nav', 'La navegación, por encima', 'The navigation, above it'],
      ['z-fab', 'El botón flotante, por encima de las dos', 'The floating button, above both'],
      ['scrollbar-thumb', 'Color de la barra de desplazamiento', 'Color of the scrollbar'],
      ['scrollbar-track', 'Color de su carril', 'Color of its track'],
    ],
  },
  {
    id: 'variables-componentes',
    title: 'De un componente',
    titleEn: 'Of one component',
    route: 'componentes',
    rows: [
      ['avatar-ring-color', 'El anillo entre los avatares de un grupo', 'The ring between the avatars of a group', 'componentes/avatar-callout'],
      ['badge-ring-color', 'El anillo que separa un badge de lo que tiene debajo', 'The ring that sets a badge apart from what is under it', 'componentes/badges'],
      ['badge-dot-size', 'El tamaño del punto', 'The size of the dot', 'componentes/badges'],
      ['field-radius', 'Las esquinas de los campos', 'The corners of the fields', 'componentes/text-fields'],
      ['field-notch-bg', 'Fondo detrás de la etiqueta en la muesca de un campo clásico', 'Background behind the notched label of a classic field', 'componentes/text-fields'],
      ['loading-indicator-size', 'El tamaño del indicador de carga', 'The size of the loading indicator', 'componentes/progress-indicators'],
      ['progress-size', 'El tamaño de un anillo de progreso', 'The size of a progress ring', 'componentes/progress-indicators'],
      ['progress-value', 'Por dónde va, de 0 a 1', 'How far it is, from 0 to 1', 'componentes/progress-indicators'],
      ['nav-rail-expanded-width', 'El ancho del riel abierto', 'The width of the open rail', 'componentes/navigation-bar'],
    ],
  },
];

export interface CssVariable {
  /** `--mn-shape-lg` */
  readonly name: string;
  /** Its value, unless it is a list of points or of fonts that says nothing by itself. */
  readonly value: string;
  readonly es: string;
  readonly en: string;
  readonly route: string;
}

const shown = (value = '') => (/^linear\(.+,|^'/.test(value) ? '' : value);
const variable = ([name, es, en, route]: Named, group: Group): CssVariable => ({ name: `--mn-${name}`, value: shown(valueOf.get(name)), es, en, route: route ?? group.route });

/** Every variable that a page can use or set, in the order of the page. */
export const CSS_VARIABLES: readonly CssVariable[] = VARIABLE_GROUPS.flatMap((group) => [...group.rows, ...(group.folded?.rows ?? [])].map((row) => variable(row, group)));

/* -------------------------------------------------------------------------- */
/* Utility classes                                                            */
/* -------------------------------------------------------------------------- */

/** What is better said than read in its CSS. */
const SAID = new Map<string, Named>(
  (
    [
      ['container', 'Ocupa el ancho hasta 75rem, y se queda en el centro', 'Takes the width up to 75rem, and stays in the middle'],
      ['row', 'Una al lado de otra y, si no caben, en otra línea', 'Side by side, and on another line when they do not fit'],
      ['stack', 'Una debajo de otra', 'One under another'],
      ['grid', 'Tantas columnas como quepan, ninguna más estrecha que `--mn-grid-min`', 'As many columns as fit, none narrower than `--mn-grid-min`'],
      ['grow', 'Ocupa el sitio que sobra', 'Takes the room that is left'],
      ['circle', 'Un círculo', 'A circle'],
      ['round-top', 'Solo las de arriba, de 16px', 'Only the top ones, of 16px'],
      ['round-bottom', 'Solo las de abajo, de 16px', 'Only the bottom ones, of 16px'],
      ['round-start', 'Solo las del principio, de 16px', 'Only the ones at the start, of 16px'],
      ['round-end', 'Solo las del final, de 16px', 'Only the ones at the end, of 16px'],
      ['elevation-0', 'La sombra de ese nivel', 'The shadow of that level'],
      ['emphasized', 'El mismo estilo, con más grosor', 'The same style, with more weight'],
      ['type-round', 'Letra de puntas redondas, si es variable', 'Letters with round ends, if the font is variable'],
      ['type-expressive', 'Aplica la anchura, el grosor y la inclinación de `--mn-font-…`', 'Applies the width, the weight and the slant of `--mn-font-…`'],
      ['display-fluid', 'Un titular que crece con la ventana', 'A headline that grows with the window'],
      ['text-trim', 'Sin el aire de encima y de debajo de las letras', 'Without the room above and below the letters'],
      ['tabular-nums', 'Cifras del mismo ancho, para que no bailen', 'Figures of the same width, so that they do not dance'],
      ['truncate', 'En una línea, con puntos suspensivos si no cabe', 'On one line, with an ellipsis when it does not fit'],
      ['line-clamp', 'En dos líneas, o en las que diga `--mn-line-clamp`', 'On two lines, or on as many as `--mn-line-clamp` says'],
      ['link', 'Un enlace dentro de un texto', 'A link inside a text'],
      ['scroll-fade-top', 'Lo que se desplaza se desvanece arriba', 'What scrolls fades out at the top'],
      ['scroll-fade-bottom', 'Lo que se desplaza se desvanece abajo', 'What scrolls fades out at the bottom'],
      ['only-compact', 'Solo se ve en las ventanas de ese tamaño', 'Only shows in windows of that size'],
      ['hide-compact', 'No se ve en las ventanas de ese tamaño', 'Does not show in windows of that size'],
    ] satisfies Named[]
  ).map((row) => [row[0], row]),
);

/** Classes that do something more than a few declarations. */
const BEHAVIORS: readonly Named[] = [
  ['interactive', 'Responde al cursor, al foco y al dedo con su velo y su onda', 'Answers to the pointer, the focus and the finger with its veil and its ripple'],
  ['focus-ring', 'El anillo del foco, al llegar con el teclado', 'The focus ring, when the keyboard gets to it'],
  ['focus-ring-inner', 'El mismo anillo, por dentro', 'The same ring, on the inside'],
  ['touch-target', 'Al menos 48px para el dedo, aunque se vea más pequeño', 'At least 48px for the finger, even if it looks smaller'],
  ['panel', 'Aparece y desaparece con suavidad al quitar y poner `hidden`', 'Comes and goes smoothly as `hidden` is removed and added'],
  ['sr-only', 'No se ve, pero los lectores de pantalla lo leen', 'It does not show, but screen readers read it'],
];

export interface ClassGroup extends Group {
  readonly match: RegExp;
}

export const CLASS_GROUPS: readonly ClassGroup[] = [
  {
    id: 'clases-filas',
    title: 'Filas, pilas y rejillas',
    titleEn: 'Rows, stacks and grids',
    route: 'estilos/espaciado-densidad',
    match: /^(?:container|row|stack|grid|justify-.+|items-.+|nowrap|grow|shrink-0|w-full|h-full|min-h-screen)$/,
  },
  { id: 'clases-espacio', title: 'Espacio', titleEn: 'Room', route: 'estilos/espaciado-densidad', match: /^(?:gap|[pm][xytbse]?|safe)-/ },
  {
    id: 'clases-colores',
    title: 'Colores',
    titleEn: 'Colors',
    route: 'estilos/elevacion',
    match: /^(?:text-)?(?:surface|primary|secondary|tertiary|error|success|warning|info|inverse-surface|muted|transparent)\b/,
  },
  { id: 'clases-esquinas', title: 'Esquinas, bordes y sombra', titleEn: 'Corners, borders and shadow', route: 'estilos/formas', match: /^(?:round|border|elevation)\b|^circle$/ },
  {
    id: 'clases-texto',
    title: 'Texto',
    titleEn: 'Text',
    route: 'estilos/tipografia',
    match: /^(?:display|headline|title|body|label|type)-|^text-(?:start|center|end|trim)$|^(?:emphasized|italic|underline|uppercase|tabular-nums|truncate|line-clamp|link)$/,
  },
  {
    id: 'clases-posicion',
    title: 'Posición y desplazamiento',
    titleEn: 'Position and scrolling',
    route: 'estilos/espaciado-densidad',
    match: /^(?:relative|absolute|sticky|fixed|inset-0|no-scrollbar)$|^(?:z|scroll|overflow|overscroll)-/,
  },
  {
    id: 'clases-visibilidad',
    title: 'Qué se ve y qué se pulsa',
    titleEn: 'What shows and what is pressed',
    route: 'estilos/espaciado-densidad',
    match: /^(?:only|hide|opacity)-|^(?:pointer|no-select|no-pointer)$/,
  },
];

export interface CssClass {
  /** The names of a family go together: `.mn-gap-0`, `.mn-gap-1`… */
  readonly names: readonly string[];
  /** What it does, in words… */
  readonly es?: string;
  readonly en?: string;
  /** …or in CSS: `gap: 0 / 4px / 8px`. */
  readonly css?: string;
  /** In `@moni-labs/ui/styles/utilities`, and not in the main stylesheet. */
  readonly apart: boolean;
}

/** `var(--mn-space-4)` → `16px`. The colors keep their name, which says more. */
const resolved = (css: string): string => css.replace(/var\(--mn-((?:space|shape|z)-[\w-]+)\)/g, (whole, name: string) => valueOf.get(name) ?? whole);

const typeOf = (style: string) => {
  const part = (name: string) => valueOf.get(`type-${style}-${name}`)!.replace(/^calc\((.+?) .*$/, '$1');
  const px = (name: string) => `${Number.parseFloat(part(name)) * 16}px`;
  return `${px('size')} / ${px('line-height')}, ${part('weight')}`;
};

const helpers = [...names.classes.map((row) => [...row, false] as const), ...names.utilities.map((row) => [...row, true] as const)].map(([name, css, apart]) => ({
  name: name as string,
  css: resolved(css as string),
  apart: apart as boolean,
}));

const STEP = /^(.+?)-(?:\d+|auto|none|xs|sm|md|lg|lg-inc|xl|xl-inc|xxl|full|start|center|end|between|baseline|stretch|sticky|nav|fab|compact|medium|expanded|large|extra-large)$/;

/** The rows of a group: a name with what it does, and those that only change a size or a side together in one. */
function rowsOf(match: RegExp): CssClass[] {
  const rows: { names: string[]; family?: string; property: string; values: string[]; said?: Named; css: string; apart: boolean }[] = [];
  for (const { name, css, apart } of helpers) {
    if (!match.test(name)) continue;
    const said = SAID.get(name);
    const [property = '', value = ''] = css.replace(/^@media .*?\{ (.*) \}$/, '$1').split(/: (.*)/);
    const family = TYPE_STYLES.includes(name) ? undefined : STEP.exec(name)?.[1];
    const same = family && !said && !css.includes(';') ? rows.find((row) => row.family === family && row.property === property && row.apart === apart) : undefined;
    if (same) {
      same.names.push(`.mn-${name}`);
      same.values.push(value);
    } else {
      rows.push({ names: [`.mn-${name}`], property, values: [value], css, apart, ...(family && { family }), ...(said && { said }) });
    }
  }
  return rows.map(({ names, property, values, said, css, apart }) => {
    const style = names[0]!.slice('.mn-'.length);
    if (said) return { names, es: said[1], en: said[2], apart };
    if (TYPE_STYLES.includes(style)) return { names, css: typeOf(style), apart };
    return { names, css: values.length > 1 ? `${property}: ${values.join(' / ')}` : css, apart };
  });
}

export const CSS_CLASSES: ReadonlyArray<{ readonly group: Group; readonly rows: readonly CssClass[] }> = [
  ...CLASS_GROUPS.map((group) => ({ group, rows: rowsOf(group.match) })),
  {
    group: { id: 'clases-estados', title: 'Estados', titleEn: 'States', route: 'estilos/elevacion' },
    rows: BEHAVIORS.map(([name, es, en]) => ({ names: [`.mn-${name}`], es, en, apart: false })),
  },
];

/** Which pages explain each class and each attribute, by its name. */
export const EXPLAINED: Readonly<Record<string, readonly string[]>> = names.explained;
/** The title of those pages, in Spanish and in English. */
export const PAGE_TITLES: Readonly<Record<string, readonly string[]>> = names.pages;
