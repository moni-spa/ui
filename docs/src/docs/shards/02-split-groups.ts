/** Button groups and split buttons. */

import { showSnackbar } from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg } from '../media.ts';
import { appCard, iconBtn, marked, markedRow, mediaRow, sizeLadder, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

type ButtonSize = 'xs' | 's' | 'm' | 'l' | 'xl';
type ButtonStyle = 'filled' | 'tonal' | 'elevated' | 'outlined';
const SIZES = ['xs', 's', 'm', 'l', 'xl'] as const;

/** Official glyph scale of the split button: leading icon and menu arrow. */
const SPLIT_GLYPH: Readonly<Record<ButtonSize, readonly [lead: number, arrow: number]>> = {
  xs: [20, 22],
  s: [20, 22],
  m: [24, 26],
  l: [32, 38],
  xl: [40, 50],
};

interface SplitOptions {
  /** Accessible name of the half that opens the menu. */
  more: string;
  /** Id of the menu it opens; without it the button is a still picture. */
  menu?: string;
  variant?: ButtonStyle;
  size?: ButtonSize;
  glyph?: string;
  iconOnly?: boolean;
  /** Message shown after pressing the main half. */
  done?: string;
  trailAttrs?: string;
  disabled?: boolean;
}

/** Split button: the main action and the half that opens its variants. */
function splitButton(label: string, o: SplitOptions): string {
  const size = o.size ?? 'm';
  const [lead, arrow] = SPLIT_GLYPH[size];
  const glyph = o.glyph ? icon(o.glyph, lead) : '';
  const off = o.disabled ? ' disabled' : '';
  const done = o.done ? ` data-done="${o.done}"` : '';
  const main = o.iconOnly
    ? `<button type="button" class="mn-button mn-icon-button"${done}${off} aria-label="${label}">${glyph}</button>`
    : `<button type="button" class="mn-button"${done}${off}>${glyph}<span>${label}</span></button>`;
  const opens = o.menu ? ` popovertarget="${o.menu}" aria-haspopup="menu" aria-expanded="false"` : '';
  return `<div class="mn-split-button" data-mn-variant="${o.variant ?? 'filled'}" data-mn-size="${size}">${main}<button type="button" class="mn-button"${opens}${o.trailAttrs ? ` ${o.trailAttrs}` : ''}${off} aria-label="${o.more}">${icon(ICONS.chevronDown, arrow)}</button></div>`;
}

/** Menu of a split button; each item may carry the message it leaves behind. */
function splitMenu(id: string, items: readonly (string | readonly [label: string, done: string])[]): string {
  return `<div id="${id}" class="mn-menu" data-mn-placement="bottom-end" popover="auto" role="menu">${items
    .map((it) => (typeof it === 'string' ? `<button type="button" class="mn-menu-item" role="menuitem">${it}</button>` : `<button type="button" class="mn-menu-item" role="menuitem" data-done="${it[1]}">${it[0]}</button>`))
    .join('')}</div>`;
}

interface GroupOptions {
  size?: ButtonSize;
  variant?: ButtonStyle;
  /** `one` keeps a single choice, `many` marks each one apart, `none` runs plain actions. */
  select?: 'one' | 'many' | 'none';
  on?: readonly number[];
  attrs?: string;
}

/** Connected group whose options only differ in label and state. */
function connected(name: string, labels: readonly string[], o: GroupOptions = {}): string {
  const size = o.size ?? 's';
  const select = o.select ?? 'one';
  const rule = { one: 'data-mn-selection-required', many: 'data-mn-multiple', none: 'data-mn-selectable="false"' }[select];
  const on = o.on ?? [0];
  return `<div class="mn-button-group" data-mn-variant="connected" ${rule} data-mn-size="${size}"${o.attrs ? ` ${o.attrs}` : ''} aria-label="${name}">${labels
    .map((label, i) => `<button type="button" class="mn-button" data-mn-variant="${o.variant ?? 'tonal'}"${select === 'none' ? '' : ` aria-pressed="${on.includes(i)}"`}>${label}</button>`)
    .join('')}</div>`;
}

const CUPS = ['250 ml', '350 ml', '500 ml'] as const;

/** Video call bar: the same controls at the size each screen asks for. */
function callControls(size: 's' | 'l', name: string): string {
  const pad = size === 's' ? '12px 20px' : '18px 28px';
  return `<div style="background: var(--doc-demo-card); padding: ${pad}; border-radius: 999px; box-shadow: var(--mn-elevation-1)"><div class="mn-button-group" data-mn-size="${size}" data-mn-multiple aria-label="${name}">${iconBtn('Micrófono', ICONS.mic, { variant: 'tonal', size, attrs: 'aria-pressed="false"' })}${iconBtn('Cámara', ICONS.videocam, { variant: 'tonal', size, attrs: 'aria-pressed="false"' })}${iconBtn('Compartir pantalla', ICONS.share, { variant: 'tonal', size, attrs: 'aria-pressed="false"' })}${iconBtn('Colgar', ICONS.callEnd, { variant: 'error', size })}</div></div>`;
}

export const SHARD_02_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'button-groups',
    title: 'Grupos de botones',
    category: 'Acciones',
    icon: ICONS.grid,
    summary: 'Botones que van juntos: acciones de un mismo tema u opciones entre las que elegir.',
    keywords: ['button-group', 'connected', 'segmented', 'segmented-button', 'multi-select', 'flexible', 'vertical', 'density', 'mn-button-group', 'roving'],
    elements: ['mn-button-group'],
    cssModule: 'button.min.css',
    cardPreview: `
      <div class="mn-stack mn-gap-3 mn-items-center mn-justify-center" style="align-items: center; pointer-events: none">
        <div class="mn-button-group" data-mn-variant="connected" data-mn-size="xs">
          <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="true">250 ml</span>
          <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="false">350 ml</span>
          <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="false">500 ml</span>
        </div>
        <div class="mn-button-group" data-mn-size="xs">
          <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.accessibility, 18)}</span>
          <span class="mn-button" data-mn-variant="filled" data-mn-size="xs">Comenzar</span>
          <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.translate, 18)}</span>
        </div>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'Un grupo reúne botones relacionados: acciones que van juntas o una elección entre pocas opciones.',
      introFigure: {
        preview: `
          <div data-doc-intro-bleed="top" style="inline-size: 100%; max-inline-size: 312px; padding: 24px 16px 10px; border: 5px solid color-mix(in srgb, var(--mn-color-on-surface) 22%, var(--mn-color-surface)); border-block-start: 0; border-radius: 0 0 30px 30px; background: var(--mn-color-surface); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 18px">
            <strong style="font-family: var(--mn-font-brand); font-size: 2rem; line-height: 1.08; font-weight: 700; letter-spacing: -0.025em; color: var(--mn-color-primary)">Bienvenido</strong>
            <div class="mn-button-group" data-mn-size="m" role="group" aria-label="Acciones de bienvenida">
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="m" aria-label="Accesibilidad">${icon(ICONS.accessibility, 24)}</button>
              <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">Comenzar</button>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="m" aria-label="Idioma">${icon(ICONS.translate, 24)}</button>
            </div>
            <span class="doc-mini-home-bar" style="margin-block: 4px 0" aria-hidden="true"></span>
          </div>
        `,
        caption: 'Mantén pulsado un botón: se ensancha y sus vecinos le ceden espacio.',
      },
      highlights: [
        'Estándar: botones separados que se estiran y ceden al pulsarlos.',
        'Conectado: un solo control para elegir. Sustituye a los segmented buttons.',
        'Sin selección, con una opción o con varias a la vez.',
        'Cuatro estilos, cinco tamaños, y en fila o en columna.',
      ],
      examples: [
        {
          id: 'cmp-bg-kind',
          title: 'Tipos',
          description: 'El estándar reúne acciones; el conectado sirve para elegir. Pulsa ambos y compara.',
          preview: markedRow(
            [
              marked(
                1,
                `<div class="mn-button-group" data-mn-size="m" role="group" aria-label="Acciones del pedido">
                  <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">${icon(ICONS.refresh, 24)}<span>Repetir</span></button>
                  ${iconBtn('Favorito', ICONS.favorite, { variant: 'tonal', size: 'm' })}
                  ${iconBtn('Compartir', ICONS.share, { variant: 'tonal', size: 'm' })}
                </div>`,
              ),
              marked(2, connected('Tamaño del vaso', CUPS, { size: 'm', on: [1] })),
            ],
            '28px 44px',
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· acciones que van juntas' },
            { num: 2, label: 'Conectado', detail: '· una elección a la vista' },
          ],
          code: `<!-- 1. Estándar -->
<div class="mn-button-group" data-mn-size="m" aria-label="Acciones del pedido">
  <button class="mn-button">Repetir</button>
  <button class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Compartir">
    <svg>...</svg>
  </button>
</div>

<!-- 2. Conectado -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-size="m"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-variants',
          title: 'Variantes',
          description: 'La misma elección con cuatro estilos: cambia cuánto destaca del fondo.',
          preview: markedRow(
            (['filled', 'tonal', 'elevated', 'outlined'] as const).map((variant, i) =>
              marked(i + 1, connected(`Tamaño del vaso, ${variant}`, CUPS, { variant })),
            ),
            '26px 28px',
          ),
          legend: [
            { num: 1, label: 'Filled', detail: '· la opción activa manda' },
            { num: 2, label: 'Tonal', detail: '· el equilibrio habitual' },
            { num: 3, label: 'Elevated', detail: '· para separarse del fondo' },
            { num: 4, label: 'Outlined', detail: '· sobre superficies tranquilas' },
          ],
          code: `<!-- filled, tonal, elevated u outlined, el mismo en todos -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-sizes',
          title: 'Tamaños',
          description: 'De XS a XL. El grupo marca el tamaño y todos sus botones lo siguen.',
          centered: false,
          preview: sizeLadder(SIZES.map((size) => connected(`Tamaño del vaso, ${size.toUpperCase()}`, CUPS, { size }))),
          legend: [
            { num: 1, label: 'XS', detail: '· 32 px, filtros y barras' },
            { num: 2, label: 'S', detail: '· 40 px, el tamaño habitual' },
            { num: 3, label: 'M', detail: '· 56 px, una elección importante' },
            { num: 4, label: 'L', detail: '· 96 px, pantallas amplias' },
            { num: 5, label: 'XL', detail: '· 136 px, quioscos y pantallas táctiles' },
          ],
          code: `<!-- xs, s, m, l o xl -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-size="m"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-shape',
          title: 'Forma',
          description: 'Los extremos pueden ser redondos o cuadrados; la opción activa siempre es una píldora.',
          preview: markedRow(
            [
              marked(1, connected('Extremos redondos', CUPS, { size: 'm', on: [1] })),
              marked(2, connected('Extremos cuadrados', CUPS, { size: 'm', on: [1], attrs: 'data-mn-shape="square"' })),
            ],
            '28px 44px',
          ),
          legend: [
            { num: 1, label: 'Redondo', detail: '· la forma de partida' },
            { num: 2, label: 'Cuadrado', detail: '· combina con tarjetas y campos' },
          ],
          code: `<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-shape="square"
  data-mn-size="m"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-orientation',
          title: 'Orientación',
          description: 'En fila o en columna. Las flechas del teclado valen en las dos.',
          preview: markedRow(
            [
              marked(1, connected('Tamaño en fila', CUPS, { size: 'm' })),
              marked(2, connected('Tamaño en columna', CUPS, { size: 'm', attrs: 'data-mn-orientation="vertical"' })),
            ],
            '28px 64px',
            'center',
          ),
          legend: [
            { num: 1, label: 'Horizontal', detail: '· lo habitual' },
            { num: 2, label: 'Vertical', detail: '· donde falta ancho' },
          ],
          code: `<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-orientation="vertical"
  data-mn-size="m"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-selection',
          title: 'Selección',
          description: 'Tres reglas: ninguna, una opción o varias. Cambia el pedido y mira el resumen.',
          preview: `
            <div class="doc-board">
              ${markedRow(
                [
                  marked(1, connected('Acciones del pedido', ['Repetir', 'Compartir', 'Anular'], { select: 'none', attrs: 'id="cmp-bg-plain-group"' })),
                  marked(2, connected('Tamaño del vaso', CUPS, { attrs: 'id="cmp-bg-required-group"' })),
                  marked(3, connected('Extras', ['Avena', 'Miel', 'Hielo'], { select: 'many', on: [0, 1], attrs: 'id="cmp-bg-multi-group"' })),
                ],
                '24px 24px',
              )}
              <span id="cmp-bg-required-status" class="mn-title-small" role="status" aria-live="polite" style="text-align: center">Matcha de 250 ml con avena y miel</span>
            </div>
          `,
          legend: [
            { num: 1, label: 'Ninguna', detail: '· acciones que no quedan marcadas' },
            { num: 2, label: 'Una opción', detail: '· siempre hay una elegida' },
            { num: 3, label: 'Varias', detail: '· cada una se marca por separado' },
          ],
          code: `<!-- 1. Ninguna: solo reúne acciones -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-selectable="false"
  aria-label="Acciones del pedido"
>
  <button class="mn-button" data-mn-variant="tonal">Repetir</button>
  <button class="mn-button" data-mn-variant="tonal">Compartir</button>
</div>

<!-- 2. Una opción -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-selection-required
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>

<!-- 3. Varias -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-multiple
  aria-label="Extras"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">Avena</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">Miel</button>
</div>`,
        },
        {
          id: 'cmp-bg-resizing',
          title: 'Adaptación',
          description: 'Pequeño en pantallas estrechas, grande en las amplias o repartido por todo el ancho.',
          centered: false,
          preview: sizeLadder([
            callControls('s', 'Llamada en pantalla estrecha'),
            callControls('l', 'Llamada en pantalla amplia'),
            connected('Vista de la llamada', ['Mosaico', 'Orador', 'Pantalla'], { variant: 'outlined', attrs: 'data-mn-resizing="flexible" style="inline-size: 460px; max-inline-size: 100%"' }),
          ]),
          legend: [
            { num: 1, label: 'Pantalla estrecha', detail: '· tamaño S' },
            { num: 2, label: 'Pantalla amplia', detail: '· tamaño L' },
            { num: 3, label: 'Todo el ancho', detail: '· todos miden lo mismo' },
          ],
          code: `<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-resizing="flexible"
  aria-label="Vista de la llamada"
>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="true">Mosaico</button>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="false">Orador</button>
  <button class="mn-button" data-mn-variant="outlined" aria-pressed="false">Pantalla</button>
</div>`,
        },
        {
          id: 'cmp-bg-density',
          title: 'Densidad',
          description: 'Cada paso rebaja la altura. La zona que responde al dedo no cambia.',
          preview: markedRow(
            [0, -1, -2].map((step, i) =>
              marked(
                i + 1,
                connected(`Temperatura, densidad ${step}`, ['Frío', 'Tibio', 'Caliente'], { on: [2], attrs: `style="--mn-density: ${step}"` }),
                `<span class="mn-label-small mn-text-muted" style="font-variant-numeric: tabular-nums">${40 + step * 4}px</span>`,
              ),
            ),
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Normal', detail: '· la de partida' },
            { num: 2, label: 'Cómoda', detail: '· algo más compacta' },
            { num: 3, label: 'Compacta', detail: '· para paneles con mucha información' },
          ],
          code: `<!-- 0, -1, -2 o -3 -->
<div
  class="mn-button-group"
  data-mn-variant="connected"
  style="--mn-density: -1"
  aria-label="Tamaño del vaso"
>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="true">250 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">350 ml</button>
  <button class="mn-button" data-mn-variant="tonal" aria-pressed="false">500 ml</button>
</div>`,
        },
        {
          id: 'cmp-bg-overflow',
          title: 'Desbordamiento',
          description: 'Ajusta el ancho del contenedor: los botones que no caben pasan a un menú manteniendo su estado.',
          centered: false,
          preview: `
            <div style="display: grid; justify-items: center; inline-size: 100%">
              <div id="cmp-bg-ov-box" style="inline-size: min(340px, 100%); max-inline-size: 100%; padding: 14px 16px; border: 1px dashed var(--mn-color-outline-variant); border-radius: 16px; background: var(--doc-demo-card)">
                <div class="mn-button-group" data-mn-overflow data-mn-overflow-label="Más formato" data-mn-selectable data-mn-multiple aria-label="Formato del texto">
                  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Negrita</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Cursiva</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Subrayado</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Tachado</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Código</button>
                </div>
              </div>
            </div>
          `,
          controls: `<mn-slider id="cmp-bg-ov-slider" value="340" min="200" max="540" aria-label="Ancho disponible"></mn-slider>`,
          code: `<div
  class="mn-button-group"
  data-mn-overflow
  data-mn-overflow-label="Más formato"
  data-mn-selectable
  data-mn-multiple
  aria-label="Formato del texto"
>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Negrita</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Cursiva</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Subrayado</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Código</button>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Conectado para elegir',
          caption: 'Úsalo para ordenar, filtrar o cambiar de vista: pocas opciones y siempre a la vista.',
          preview: appCard(
            `
              <div class="mn-stack" style="gap: 8px"><span class="mn-label-large">Ordenar por</span>${connected('Ordenar resultados', ['Cercanía', 'Valoración'])}</div>
              <div class="mn-stack" style="gap: 8px"><span class="mn-label-large">Precio</span>${connected('Rango de precio', ['€', '€€', '€€€'], { select: 'many', on: [0, 1] })}</div>`,
            { gap: 16 },
          ),
        },
        {
          kind: 'dont',
          title: 'Estilos mezclados',
          caption: 'Si cada botón viste distinto, el grupo deja de leerse como un solo control.',
          preview: appCard(
            `
              <span class="mn-label-large">Tamaño del vaso</span>
              <div class="mn-button-group" data-mn-variant="connected" data-mn-size="s" role="group" aria-label="Ejemplo incorrecto">
                <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">250 ml</button>
                <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s">350 ml</button>
                <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s">500 ml</button>
              </div>`,
            { gap: 8 },
          ),
        },
        {
          kind: 'do',
          title: 'Destaca con color o ancho',
          caption: 'En un grupo estándar, mantén la misma forma y resalta la acción principal con color o ancho.',
          preview: appCard(
            `${mediaRow('matchaCeremonial', 'Matcha con avena', 'Último pedido · martes')}
            <div class="mn-button-group" data-mn-size="s" role="group" aria-label="Ejemplo correcto">
              ${iconBtn('Compartir', ICONS.share, { variant: 'tonal', width: 'narrow' })}
              ${iconBtn('Favorito', ICONS.favorite, { variant: 'tonal' })}
              <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" style="flex: 1">${icon(ICONS.refresh, 20)}<span>Repetir</span></button>
            </div>`,
            { gap: 14 },
          ),
        },
        {
          kind: 'caution',
          title: 'Formas distintas',
          caption: 'Cambia la forma solo para señalar lo elegido o lo principal, nunca como adorno.',
          preview: appCard(
            `${mediaRow('matchaCeremonial', 'Matcha con avena', 'Último pedido · martes')}
            <div class="mn-button-group" data-mn-size="s" role="group" aria-label="Ejemplo de precaución">
              ${iconBtn('Compartir', ICONS.share, { variant: 'tonal', square: true })}
              ${iconBtn('Favorito', ICONS.favorite, { variant: 'tonal' })}
              ${iconBtn('Guardar', ICONS.bookmark, { variant: 'tonal', square: true, width: 'wide' })}
              ${iconBtn('Repetir', ICONS.refresh, { variant: 'filled', width: 'wide' })}
            </div>`,
            { gap: 14 },
          ),
        },
      ],
    },
    develop: {
      intro: 'El grupo da el tamaño a sus botones. Su JavaScript se encarga de las flechas del teclado, de lo que queda elegido y de enviarlo en un formulario.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-button-group
  variant="connected"
  name="order"
  value="date"
  aria-label="Ordenar"
>
  <button class="mn-button" data-mn-variant="tonal" value="date">Fecha</button>
  <button class="mn-button" data-mn-variant="tonal" value="price">Precio</button>
</mn-button-group>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div
  class="mn-button-group"
  data-mn-variant="connected"
  data-mn-name="order"
  aria-label="Ordenar"
>
  <button class="mn-button" value="date" aria-pressed="true">Fecha</button>
  <button class="mn-button" value="price" aria-pressed="false">Precio</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceButtonGroup } from '@moni-labs/ui';

const order = enhanceButtonGroup(element, {
  selectionRequired: true,
  onChange: ({ values }) => sortBy(values[0]),
});

order.setValue('price');
order.getValue(); // ['price']`,
        },
      ],
      examples: [
        {
          title: 'Varios en un formulario',
          description: 'Cada botón elegido se envía con el mismo nombre.',
          lang: 'HTML',
          code: `<form action="/search">
  <mn-button-group name="type" variant="connected" multiple aria-label="Tipo">
    <button class="mn-button" value="photo" aria-pressed="true">Fotos</button>
    <button class="mn-button" value="video" aria-pressed="true">Vídeos</button>
  </mn-button-group>
  <button class="mn-button">Buscar</button>
</form>

<!-- /search?type=photo&type=video -->`,
        },
        {
          title: 'En React',
          description: 'Sin `value`, recuerda por su cuenta lo que se elige.',
          lang: 'TSX',
          code: `import { Button, ButtonGroup } from '@moni-labs/ui-react';

export function SortBy({ onSort }: { onSort: (order?: string) => void }) {
  return (
    <ButtonGroup
      variant="connected"
      selectionRequired
      defaultValue="date"
      aria-label="Ordenar"
      onChange={(event) => onSort(event.detail.values[0])}
    >
      <Button variant="tonal" value="date">
        Fecha
      </Button>
      <Button variant="tonal" value="price">
        Precio
      </Button>
    </ButtonGroup>
  );
}`,
        },
        {
          title: 'En Vue',
          description: '`v-model` lleva el valor del botón elegido. Con `multiple`, usa `v-model:values`.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, ButtonGroup } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const order = ref('date');
</script>

<template>
  <ButtonGroup
    v-model="order"
    variant="connected"
    selection-required
    aria-label="Ordenar"
  >
    <Button variant="tonal" value="date">Fecha</Button>
    <Button variant="tonal" value="price">Precio</Button>
  </ButtonGroup>
</template>`,
        },
        {
          title: 'Menú de desbordamiento',
          description: 'Con `overflow`, los botones que exceden el ancho disponible se agrupan en un menú desplegable automático.',
          lang: 'HTML',
          code: `<mn-button-group overflow overflow-label="Más formato" selectable multiple aria-label="Formato del texto">
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="true">Negrita</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Cursiva</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Subrayado</button>
  <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">Código</button>
</mn-button-group>`,
        },
      ],
      attributes: [
        { name: '.mn-button-group', type: 'clase', description: 'Lo que junta los botones. Un `aria-label` dice para qué son.' },
        { name: 'data-mn-variant', type: '"standard" | "connected"', defaultVal: '"standard"', description: 'Botones sueltos, o unidos en una pieza.' },
        { name: 'data-mn-size', type: '"xs" | "s" | "m" | "l" | "xl"', defaultVal: '"s"', description: 'El tamaño de todos sus botones. Alguno puede llevar el suyo.' },
        { name: 'data-mn-shape', type: '"round" | "square"', defaultVal: '"round"', description: 'Los dos extremos de uno conectado. En los sueltos, cada botón lleva su forma.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: 'En fila o en columna.' },
        { name: 'data-mn-resizing', type: '"standard" | "flexible"', defaultVal: '"standard"', description: 'Cada botón mide lo que su texto, o se reparten todo el ancho por igual.' },
        { name: 'data-mn-selectable', type: 'booleano', description: 'Un botón queda elegido hasta que se pulsa otro. Si está conectado, o si tiene nombre, ya es así. Con `"false"`, solo reúne acciones.' },
        { name: 'data-mn-multiple', type: 'booleano', description: 'Se pueden elegir varios.' },
        { name: 'data-mn-selection-required', type: 'booleano', description: 'Siempre queda uno elegido.' },
        { name: 'data-mn-name', type: 'texto', description: 'El nombre en el formulario.' },
        { name: 'data-mn-overflow', type: 'booleano', description: 'Recoge los botones que no caben en un menú desplegable automático.' },
        { name: 'data-mn-overflow-label', type: 'texto', defaultVal: '"More"', description: 'Nombre del botón de menú cuando hay botones desbordados.' },
        { name: 'aria-pressed', type: '"true" | "false"', description: 'En cada botón. Si está elegido. El grupo lo cambia, y lo convierte en `aria-checked` cuando solo vale uno.' },
        { name: 'value / data-mn-value', type: 'texto', defaultVal: 'su texto', description: 'En cada botón. Lo que se envía en el formulario.' },
      ],
      jsApi: [
        {
          name: 'enhanceButtonGroup(el, options?)',
          type: 'ButtonGroupHandle',
          description: 'Opciones: `selectable`, `multiple`, `selectionRequired`, `overflow`, `overflowLabel`, `name` y `onChange`. Devuelve cómo quitarlo, con `getValue()` y `setValue(values)`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<ButtonGroupDetail>', description: 'Se ha elegido o dejado un botón. `{ button, pressed, values }`' },
      ],
      notes: [
        'Sin JavaScript, el botón pulsado también crece y encoge a los de al lado.',
        'Un botón que abre un menú, o que es un enlace, no cuenta como elegido.',
        'Si importas el CSS por componentes: button.min.css.',
      ],
    },

    specs: {
      anatomy: {
        title: 'Anatomía de un grupo conectado',
        caption: 'El grupo no tiene color propio: solo coloca sus botones.',
        markup: `<svg viewBox="-31 0 680 222" role="img" aria-label="Un grupo con los botones Día, que está elegido, Semana y Mes">
          <rect x="114" y="76" width="452" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.65" />
          <rect x="122" y="84" width="142" height="56" rx="28" fill="var(--mn-color-primary)" />
          <text x="193" y="118" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="16" font-weight="600">Día</text>
          <rect x="268" y="84" width="144" height="56" rx="10" fill="var(--mn-color-secondary-container)" />
          <text x="340" y="118" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="16" font-weight="500">Semana</text>
          <path d="M416 94 a10 10 0 0 1 10 -10 h104 a28 28 0 0 1 28 28 a28 28 0 0 1 -28 28 h-104 a10 10 0 0 1 -10 -10 z" fill="var(--mn-color-secondary-container)" />
          <text x="486" y="118" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="16" font-weight="500">Mes</text>
          <rect x="264" y="84" width="4" height="56" fill="var(--mn-color-tertiary)" opacity="0.45" />
          <line x1="78" y1="112" x2="114" y2="112" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="114" cy="112" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(64, 112, 1)}
          <line x1="193" y1="42" x2="193" y2="84" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="193" cy="84" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(193, 28, 2)}
          <line x1="266" y1="140" x2="266" y2="180" stroke="var(--mn-color-tertiary)" stroke-width="1.4" />
          <circle cx="266" cy="140" r="3" fill="var(--mn-color-tertiary)" />
          ${svgCallout(266, 194, 3)}
          <line x1="418" y1="42" x2="418" y2="86" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="418" cy="86" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(418, 28, 4)}
          <line x1="544" y1="138" x2="544" y2="180" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="544" cy="138" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(544, 194, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Grupo', detail: '· sin fondo ni borde' },
          { num: 2, label: 'Botón elegido', detail: '· siempre redondo' },
          { num: 3, label: 'Separación', detail: '· de 2px' },
          { num: 4, label: 'Esquina de dentro', detail: '· de 8px' },
          { num: 5, label: 'Extremo', detail: '· redondo, o como las de dentro' },
        ],
      },
      measurements: [
        { property: 'Separación', tokenOrAttr: 'data-mn-variant="standard"', value: '12px', note: 'En XS, 18px. En M, L y XL, 8px' },
        { property: 'Separación, conectado', tokenOrAttr: 'data-mn-variant="connected"', value: '2px', note: 'En todos los tamaños' },
        { property: 'Alto', tokenOrAttr: 'data-mn-size', value: '40px', note: 'En XS, 32px. En M, 56px. En L, 96px. En XL, 136px' },
        { property: 'Ancho mínimo de un botón', tokenOrAttr: 'min-inline-size', value: '48px', note: 'En los conectados y en los que se reparten el ancho' },
        { property: 'Lo que crece el pulsado', tokenOrAttr: ':active', value: '15%', note: 'Se lo ceden los de al lado. En los conectados no cambia el ancho' },
      ],
      tokens: [
        { property: 'Extremos y botón elegido', tokenOrAttr: 'border-radius', value: 'redondas', note: 'La mitad del alto' },
        { property: 'Esquinas de dentro', tokenOrAttr: '--mn-shape-sm', value: '8px', note: 'En XS, 4px. En L, 16px. En XL, 20px' },
        { property: 'Esquinas de dentro, al pulsar', tokenOrAttr: '--mn-shape-xs', value: '4px', note: 'En L, 12px. En XL, 16px' },
        { property: 'Densidad', tokenOrAttr: '--mn-density', value: '0', note: 'Cada paso, hasta −3, quita 4px de alto. En XS, 2px' },
        { property: 'Movimiento', tokenOrAttr: '--mn-motion-spatial-fast', value: '326 ms', note: 'El ancho, las esquinas y el color' },
      ],
      states: [
        { property: 'Elegido', tokenOrAttr: 'aria-pressed="true"', value: 'redondo', note: 'Con el color de los botones elegidos de su estilo' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, por encima de los botones de al lado' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'El elegido va relleno' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Entra en el botón elegido, o en el primero, y sale del grupo: es una sola parada.' },
        { keys: '← / → / ↑ / ↓', action: 'Pasa de un botón a otro, sin elegirlo. En RTL, ← y → van al revés.' },
        { keys: 'Inicio / Fin', action: 'Va al primero o al último.' },
        { keys: 'Letras', action: 'Va al botón que empieza así.' },
        { keys: 'Enter / Espacio', action: 'Lo pulsa: lo elige, o hace su acción.' },
      ],
      focus: ['Un anillo de 3px rodea el botón, y los de al lado no lo tapan.'],
      aria: [
        { part: 'Grupo', role: 'group / radiogroup', attributes: 'aria-label', state: 'radiogroup si solo vale uno' },
        { part: 'Botón, si solo vale uno', role: 'radio', attributes: 'aria-checked', state: 'true / false' },
        { part: 'Botón, si valen varios', role: 'button', attributes: 'aria-pressed', state: 'true / false' },
        { part: 'Botón que solo hace algo', role: 'button', attributes: '—' },
      ],
      touchAndContrast: [
        'Cada botón responde en 48px de alto, y entre los pequeños hay sitio para no pulsar el de al lado.',
        'Lo elegido se nota por el color y también por la forma.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el pulsado no crece y las esquinas cambian sin movimiento.',
      verified: [
        'Las teclas, lo que oye un lector de pantalla y lo que crece el pulsado, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts).',
        'Lo que queda elegido en cada caso (tests/button-group.test.ts).',
      ],
      considerations: [
        'De dos a cinco botones, con textos parecidos de largo. Lo que no quepa va en un menú, al final.',
        'En uno conectado, no mezcles botones con texto y botones solo con icono.',
      ],
    },
    knownIssues: [],

    mount: (container) => {
      const isEn = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');

      // The summary reads the order back as a sentence
      const plainGroup = container.querySelector<HTMLElement>('#cmp-bg-plain-group');
      const cupGroup = container.querySelector<HTMLElement>('#cmp-bg-required-group');
      const extrasGroup = container.querySelector<HTMLElement>('#cmp-bg-multi-group');
      const summary = container.querySelector<HTMLElement>('#cmp-bg-required-status');
      const chosen = (group: HTMLElement | null): string[] =>
        Array.from(group?.querySelectorAll<HTMLElement>(':is([aria-pressed="true"], [aria-checked="true"])') ?? []).map((b) => b.textContent!.trim());

      const syncSummary = () => {
        if (!summary) return;
        const en = isEn();
        const cup = chosen(cupGroup)[0] ?? '';
        const extras = new Intl.ListFormat(en ? 'en' : 'es', { type: 'conjunction' }).format(chosen(extrasGroup).map((x) => x.toLowerCase()));
        const base = en ? `${cup} matcha` : `Matcha de ${cup}`;
        summary.textContent = extras ? `${base} ${en ? 'with' : 'con'} ${extras}` : base;
      };
      const onPlainClick = (e: MouseEvent) => {
        const label = (e.target as Element).closest('.mn-button')?.textContent?.trim();
        if (summary && label) summary.textContent = isEn() ? `${label}: done, nothing stays marked` : `${label}: hecho, nada queda marcado`;
      };

      plainGroup?.addEventListener('click', onPlainClick);
      cupGroup?.addEventListener('change', syncSummary);
      extrasGroup?.addEventListener('change', syncSummary);

      const ovBox = container.querySelector<HTMLElement>('#cmp-bg-ov-box');
      const ovSlider = container.querySelector<HTMLElement & { valueAsNumber: number }>('#cmp-bg-ov-slider');
      const onOvInput = () => {
        if (ovBox && ovSlider) ovBox.style.inlineSize = `min(${ovSlider.valueAsNumber}px, 100%)`;
      };
      ovSlider?.addEventListener('input', onOvInput);

      return () => {
        plainGroup?.removeEventListener('click', onPlainClick);
        cupGroup?.removeEventListener('change', syncSummary);
        extrasGroup?.removeEventListener('change', syncSummary);
        ovSlider?.removeEventListener('input', onOvInput);
      };
    },
  },

  {
    slug: 'split-buttons',
    title: 'Botones divididos',
    category: 'Acciones',
    icon: ICONS.chevronDown,
    summary: 'Una acción principal junto a un menú con alternativas relacionadas.',
    keywords: ['split-button', 'split', 'dropdown', 'menu', 'chevron', 'popover', 'enhanceSplitButton', 'chevron alignment', 'botones divididos'],
    cssModule: 'button.min.css',
    cardPreview: `
      <div class="mn-split-button" data-mn-variant="filled" data-mn-size="m" style="pointer-events: none">
        <span class="mn-button" data-mn-variant="filled" data-mn-size="m">${icon(ICONS.check, 22)}<span>Publicar</span></span>
        <span class="mn-button" data-mn-variant="filled" data-mn-size="m">${icon(ICONS.chevronDown, 26)}</span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'Un botón dividido ofrece la acción más probable y guarda sus variantes en un menú.',
      introFigure: {
        preview: `${appCard(
          `
            <div class="mn-row" style="align-items: center; gap: 12px; flex-wrap: nowrap">
              <span class="doc-mini-avatar" style="overflow: hidden">${mediaImg('portraitStudio1', '')}</span>
              <div class="mn-stack" style="gap: 1px">
                <strong class="mn-title-medium mn-emphasized">Sofía León</strong>
                <span class="mn-body-small mn-text-muted" data-split-status role="status" aria-live="polite">Respuesta sin enviar</span>
              </div>
            </div>
            <p class="mn-body-medium mn-m-0">Tu taza sale del horno el jueves. ¿Te la guardo en el estudio?</p>
            <div class="mn-row mn-justify-end">${splitButton('Enviar', { size: 's', glyph: ICONS.send, more: 'Más formas de enviar', menu: 'cmp-split-intro-menu', done: 'Enviado ahora mismo' })}</div>`,
          { width: 328, padding: '20px', gap: 16 },
        )}
        ${splitMenu('cmp-split-intro-menu', [
          ['Programar envío', 'Se enviará mañana a las 9:00'],
          ['Guardar borrador', 'Borrador guardado'],
        ])}`,
        caption: 'Envía con un toque, o abre el menú para programarlo.',
      },
      highlights: [
        'La mitad inicial actúa al instante; la final abre el menú.',
        'Comparten estilo y tamaño, así que se leen como un solo control.',
        'Al abrir el menú, la flecha gira y su mitad se redondea.',
        'Cuatro estilos y cinco tamaños, de XS a XL.',
      ],
      examples: [
        {
          id: 'cmp-split-variants',
          title: 'Variantes',
          description: 'Cuatro estilos que comparten las dos mitades. Abre cualquiera de los menús.',
          preview: `
            <div class="doc-labeled-grid" style="gap: 24px 28px">
              ${marked(1, splitButton('Publicar', { more: 'Más formas de publicar', menu: 'cmp-split-hero-menu' }))}
              ${marked(2, splitButton('Compartir', { variant: 'tonal', more: 'Más formas de compartir', menu: 'cmp-split-m-tonal' }))}
              ${marked(3, splitButton('Añadir foto', { variant: 'elevated', more: 'Más formas de añadir', menu: 'cmp-split-m-elevated' }))}
              ${marked(4, splitButton('Exportar', { variant: 'outlined', more: 'Más formatos', menu: 'cmp-split-m-outlined' }))}
            </div>
            ${splitMenu('cmp-split-hero-menu', ['Publicar ahora', 'Programar', 'Guardar borrador'])}
            ${splitMenu('cmp-split-m-tonal', ['Copiar enlace', 'Enviar por correo'])}
            ${splitMenu('cmp-split-m-elevated', ['Hacer una foto', 'Elegir de la galería'])}
            ${splitMenu('cmp-split-m-outlined', ['Documento PDF', 'Hoja de cálculo'])}
          `,
          legend: [
            { num: 1, label: 'Filled', detail: '· la acción principal' },
            { num: 2, label: 'Tonal', detail: '· una alternativa destacada' },
            { num: 3, label: 'Elevated', detail: '· para separarse del fondo' },
            { num: 4, label: 'Outlined', detail: '· una acción secundaria' },
          ],
          code: `<!-- filled, tonal, elevated u outlined -->
<div class="mn-split-button" data-mn-variant="tonal">
  <button class="mn-button">Compartir</button>
  <button
    class="mn-button"
    popovertarget="share-menu"
    aria-label="Más formas de compartir"
  >
    <svg>...</svg>
  </button>
</div>

<div
  id="share-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Copiar enlace</button>
  <button class="mn-menu-item">Enviar por correo</button>
</div>`,
        },
        {
          id: 'cmp-split-sizes',
          title: 'Tamaños',
          description: 'De XS a XL. La flecha crece al mismo ritmo que la etiqueta.',
          centered: false,
          preview: `
            ${sizeLadder(SIZES.map((size) => splitButton('Añadir', { size, more: 'Más formas de comprar', menu: `cmp-split-m-${size}` })))}
            ${SIZES.map((size) => splitMenu(`cmp-split-m-${size}`, ['Comprar ahora', 'Guardar en la lista'])).join('')}
          `,
          legend: [
            { num: 1, label: 'XS', detail: '· 32 px, barras compactas' },
            { num: 2, label: 'S', detail: '· 40 px, el tamaño habitual' },
            { num: 3, label: 'M', detail: '· 56 px, fichas y tarjetas' },
            { num: 4, label: 'L', detail: '· 96 px, un momento destacado' },
            { num: 5, label: 'XL', detail: '· 136 px, la acción protagonista' },
          ],
          code: `<!-- xs, s, m, l o xl -->
<div class="mn-split-button" data-mn-size="l">
  <button class="mn-button">Añadir</button>
  <button
    class="mn-button"
    popovertarget="add-menu"
    aria-label="Más formas de comprar"
  >
    <svg>...</svg>
  </button>
</div>`,
        },
        {
          id: 'cmp-split-anatomy-preview',
          title: 'Contenido',
          description: 'Icono y texto, solo texto o solo icono. La otra mitad siempre muestra la flecha.',
          preview: `
            <div class="doc-labeled-grid" style="gap: 24px 28px">
              ${marked(1, splitButton('Editar', { glyph: ICONS.edit, more: 'Más formas de editar', menu: 'cmp-split-m-anat-1' }))}
              ${marked(2, splitButton('Compartir', { more: 'Más formas de compartir', menu: 'cmp-split-m-anat-2' }))}
              ${marked(3, splitButton('Compartir', { glyph: ICONS.share, iconOnly: true, more: 'Más formas de compartir', menu: 'cmp-split-m-anat-3' }))}
            </div>
            ${splitMenu('cmp-split-m-anat-1', ['Cambiar la foto', 'Duplicar pieza'])}
            ${['2', '3'].map((id) => splitMenu(`cmp-split-m-anat-${id}`, ['Copiar enlace', 'Enviar por correo'])).join('')}
          `,
          legend: [
            { num: 1, label: 'Icono y texto', detail: '· lo más claro' },
            { num: 2, label: 'Solo texto', detail: '· una o dos palabras' },
            { num: 3, label: 'Solo icono', detail: '· si el símbolo no deja dudas' },
          ],
          code: `<!-- 1. Icono y texto -->
<div class="mn-split-button" data-mn-size="m">
  <button class="mn-button">
    <svg>...</svg>
    Editar
  </button>
  <button
    class="mn-button"
    popovertarget="edit-menu"
    aria-label="Más formas de editar"
  >
    <svg>...</svg>
  </button>
</div>

<!-- 3. Solo icono: el primer botón -->
<button class="mn-button mn-icon-button" aria-label="Compartir">
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-split-states',
          title: 'Estados',
          description: 'Con el menú abierto, la flecha apunta arriba y su mitad se redondea. Pulsa la segunda.',
          preview: markedRow(
            [
              marked(1, splitButton('Añadir', { more: 'Más formas de comprar' })),
              marked(2, splitButton('Añadir', { more: 'Abrir o cerrar el menú', trailAttrs: 'data-split-demo-expanded aria-haspopup="menu" aria-expanded="true"' })),
              marked(3, splitButton('Agotado', { more: 'Menú no disponible', disabled: true })),
            ],
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Habilitado', detail: '· listo para pulsar' },
            { num: 2, label: 'Menú abierto', detail: '· conserva el color' },
            { num: 3, label: 'Deshabilitado', detail: '· ninguna mitad responde' },
          ],
          code: `<div class="mn-split-button" data-mn-size="m">
  <button class="mn-button" disabled>Agotado</button>
  <button class="mn-button" disabled aria-label="Más formas de comprar">
    <svg>...</svg>
  </button>
</div>`,
        },
        {
          id: 'cmp-split-app',
          title: 'En contexto',
          description: 'Lo habitual, a un toque; lo demás, en el menú. Cambia la dirección para verlo reflejado.',
          preview: `
            <div id="cmp-split-app-card" class="doc-mini-app" dir="ltr" style="max-inline-size: 408px; border-radius: 20px; background: var(--doc-demo-card)">
              <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px">
                ${(['ceramicMug', 'ceramicVases', 'matchaCeremonial'] as const).map((photo) => `<span class="doc-mini-media" style="border-radius: 0; aspect-ratio: 4 / 3">${mediaImg(photo, '')}</span>`).join('')}
              </div>
              <div class="mn-stack" style="gap: 18px; padding: 18px 20px 20px">
                <div class="mn-stack" style="gap: 2px">
                  <strong class="mn-title-medium mn-emphasized">Catálogo de invierno</strong>
                  <span class="mn-body-medium mn-text-muted" data-split-status role="status" aria-live="polite">14 piezas · Borrador</span>
                </div>
                <div class="mn-row mn-gap-2" style="justify-content: flex-end; flex-wrap: nowrap">
                  <button type="button" class="mn-button" data-mn-variant="text" data-split-discard data-done="Sin cambios pendientes">Descartar</button>
                  ${splitButton('Publicar', { size: 's', more: 'Más formas de publicar', menu: 'cmp-split-app-menu', done: '14 piezas · Publicado' })}
                </div>
              </div>
              ${splitMenu('cmp-split-app-menu', [
                ['Programar', '14 piezas · Se publica el lunes'],
                ['Guardar borrador', '14 piezas · Borrador guardado'],
                ['Copiar enlace de revisión', '14 piezas · Enlace copiado'],
              ])}
            </div>
          `,
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
              <span class="mn-label-medium">Dirección del texto</span>
              <div id="cmp-split-rtl-toggle" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="Dirección del texto">
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-dir="ltr" aria-pressed="true">LTR</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-dir="rtl" aria-pressed="false">RTL</button>
              </div>
            </div>
          `,
          code: `<article class="mn-card">
  <h3>Catálogo de invierno</h3>
  <button class="mn-button" data-mn-variant="text">Descartar</button>
  <div class="mn-split-button">
    <button class="mn-button">Publicar</button>
    <button
      class="mn-button"
      popovertarget="publish-menu"
      aria-label="Más formas de publicar"
    >
      <svg>...</svg>
    </button>
  </div>
</article>

<div
  id="publish-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Programar</button>
  <button class="mn-menu-item">Guardar borrador</button>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'El menú nace junto a la flecha',
          caption: 'Alinéalo con la mitad que lo abre: así se entiende de dónde salen las opciones.',
          preview: `
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px">
              ${splitButton('Publicar', { size: 's', more: 'Menú abierto', trailAttrs: 'aria-haspopup="menu" aria-expanded="true"' })}
              <div class="mn-menu" data-mn-open role="menu" style="position: static; inline-size: 208px; max-block-size: none; margin: 0">
                <button type="button" class="mn-menu-item" role="menuitem">Publicar ahora</button>
                <button type="button" class="mn-menu-item" role="menuitem">Programar</button>
                <button type="button" class="mn-menu-item" role="menuitem">Guardar borrador</button>
              </div>
            </div>
          `,
        },
        {
          kind: 'dont',
          title: 'Mitades de distinto estilo',
          caption: 'Si no comparten variante y tamaño, parecen dos botones sueltos.',
          preview: `
            <div class="mn-split-button" data-mn-size="m">
              <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">Publicar</button>
              <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" aria-label="Más formas de publicar">${icon(ICONS.chevronDown, 22)}</button>
            </div>
          `,
        },
        {
          kind: 'caution',
          title: 'Solo icono',
          caption: 'Quita el texto si el símbolo no deja dudas. Si las deja, añade una palabra.',
          preview: `
            <div class="mn-row" style="align-items: center; justify-content: center; gap: 12px 16px; flex-wrap: wrap">
              ${splitButton('Compartir', { variant: 'tonal', size: 's', glyph: ICONS.share, iconOnly: true, more: 'Más formas de compartir' })}
              ${splitButton('Compartir', { variant: 'tonal', size: 's', glyph: ICONS.share, more: 'Más formas de compartir' })}
            </div>
          `,
        },
        {
          kind: 'dont',
          title: 'Etiquetas largas o sin flecha',
          caption: 'Una o dos palabras bastan. Y conserva la flecha: es la que anuncia el menú.',
          preview: `
            <div class="mn-split-button" data-mn-variant="tonal" data-mn-size="s" style="max-inline-size: 100%">
              <button type="button" class="mn-button" style="white-space: normal; text-align: start">Publicar el catálogo completo</button>
              <button type="button" class="mn-button" aria-label="Más formas de publicar">${icon(ICONS.refresh, 22)}</button>
            </div>
          `,
        },
      ],
    },
    develop: {
      intro: 'Son dos botones: el primero hace la acción y el segundo abre un menú. El estilo y el tamaño se ponen en lo que los junta.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-split-button">
  <button class="mn-button">Publicar</button>
  <button
    class="mn-button"
    popovertarget="publish-menu"
    aria-label="Más formas de publicar"
  >
    <svg>...</svg>
  </button>
</div>

<div
  id="publish-menu"
  class="mn-menu"
  data-mn-placement="bottom-end"
  popover
>
  <button class="mn-menu-item">Programar</button>
  <button class="mn-menu-item">Guardar borrador</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>`,
        },
      ],
      examples: [
        {
          title: 'En React',
          description: 'Lo que se le pasa va al primer botón. Las opciones del menú van en `menu`.',
          lang: 'TSX',
          code: `import { MenuItem, SplitButton } from '@moni-labs/ui-react';

interface Props {
  onPublish: () => void;
  onSchedule: () => void;
}

export function PublishButton({ onPublish, onSchedule }: Props) {
  return (
    <SplitButton
      menuLabel="Más formas de publicar"
      menu={<MenuItem onClick={onSchedule}>Programar</MenuItem>}
      onClick={onPublish}
    >
      Publicar
    </SplitButton>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Las opciones del menú van en la ranura `menu`.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { MenuItem, SplitButton } from '@moni-labs/ui-vue';

const emit = defineEmits<{ publish: []; schedule: [] }>();
</script>

<template>
  <SplitButton menu-label="Más formas de publicar" @click="emit('publish')">
    Publicar
    <template #menu>
      <MenuItem @click="emit('schedule')">Programar</MenuItem>
    </template>
  </SplitButton>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-split-button', type: 'clase', description: 'Lo que junta los dos botones, que son `.mn-button`.' },
        { name: 'data-mn-variant', type: '"filled" | "tonal" | "elevated" | "outlined"', defaultVal: '"filled"', description: 'El estilo de los dos.' },
        { name: 'data-mn-size', type: '"xs" | "s" | "m" | "l" | "xl"', defaultVal: '"s"', description: 'El tamaño de los dos.' },
        { name: 'popovertarget', type: 'id', description: 'En el segundo botón. El menú que abre.' },
        { name: 'aria-label', type: 'texto', description: 'En el segundo botón, que solo tiene una flecha. Dice qué hay en el menú.' },
        { name: 'data-mn-placement', type: '"bottom-start" | "bottom-end" | "top-start" | "top-end"', defaultVal: '"bottom-start"', description: 'En el menú. Con `"bottom-end"` sale del lado de la flecha.' },
      ],
      jsApi: [
        { name: 'enhanceSplitButton(el, options?)', type: '() => void', description: 'Pone en marcha el menú, y dice en el segundo botón si está abierto. Devuelve cómo quitarlo.' },
      ],
      events: [
        { name: 'click', type: 'MouseEvent', description: 'En el primer botón, o en la opción del menú que se elige. Después, el menú se cierra.' },
      ],
      notes: [
        'En la página de menús está lo que puede llevar el suyo: iconos, separadores, casillas.',
        'Al imprimir, el segundo botón no sale.',
        'Si importas el CSS por componentes: button.min.css y overlays.min.css.',
      ],
    },

    specs: {
      anatomy: {
        title: 'Anatomía de un botón dividido',
        caption: 'La flecha queda un poco más cerca del primer botón, para que se vea centrada.',
        markup: `<svg viewBox="-58 0 680 222" role="img" aria-label="Un botón dividido: Editar, con un lápiz, y a su lado una flecha">
          <path d="M196 84 h166 a8 8 0 0 1 8 8 v44 a8 8 0 0 1 -8 8 h-166 a30 30 0 0 1 0 -60 z" fill="var(--mn-color-primary)" />
          <path d="M226 121 v4 h4 l11.8 -11.8 l-4 -4 l-11.8 11.8 z M244.8 106.2 a1.1 1.1 0 0 0 0 -1.5 l-2.5 -2.5 a1.1 1.1 0 0 0 -1.5 0 l-2 2 l4 4 l2 -2 z" fill="var(--mn-color-on-primary)" />
          <text x="298" y="120" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="18" font-weight="600">Editar</text>
          <rect x="370" y="84" width="4" height="60" fill="var(--mn-color-tertiary)" opacity="0.45" />
          <path d="M382 84 h50 a30 30 0 0 1 0 60 h-50 a8 8 0 0 1 -8 -8 v-44 a8 8 0 0 1 8 -8 z" fill="var(--mn-color-primary)" />
          <path d="M405 110 l9 9 l9 -9" fill="none" stroke="var(--mn-color-on-primary)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
          <line x1="128" y1="114" x2="166" y2="114" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="166" cy="114" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(114, 114, 1)}
          <line x1="236" y1="42" x2="236" y2="84" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" stroke-dasharray="2 2" />
          <circle cx="236" cy="84" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(236, 28, 2)}
          <line x1="298" y1="42" x2="298" y2="84" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" stroke-dasharray="2 2" />
          <circle cx="298" cy="84" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(298, 28, 3)}
          <line x1="372" y1="144" x2="372" y2="180" stroke="var(--mn-color-tertiary)" stroke-width="1.4" />
          <circle cx="372" cy="144" r="3" fill="var(--mn-color-tertiary)" />
          ${svgCallout(372, 194, 4)}
          <line x1="414" y1="42" x2="414" y2="84" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.25" />
          <circle cx="414" cy="84" r="3" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(414, 28, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Primer botón', detail: '· la acción principal' },
          { num: 2, label: 'Icono', detail: '· puede faltar' },
          { num: 3, label: 'Texto', detail: '· una o dos palabras' },
          { num: 4, label: 'Separación', detail: '· de 2px' },
          { num: 5, label: 'Segundo botón', detail: '· abre el menú' },
        ],
      },
      measurements: [
        { property: 'Separación', tokenOrAttr: '.mn-split-button', value: '2px', note: 'En todos los tamaños' },
        { property: 'Alto', tokenOrAttr: 'data-mn-size', value: '40px', note: 'En XS, 32px. En M, 56px. En L, 96px. En XL, 136px' },
        { property: 'Relleno del primer botón', tokenOrAttr: 'padding-inline', value: '16px / 12px', note: 'Por fuera y por dentro. En XS, 12px y 10px. En M, 24px. En L, 48px. En XL, 64px' },
        { property: 'Ancho del segundo botón', tokenOrAttr: 'min-inline-size', value: '48px', note: 'En XS, también. En los demás, lo mismo que de alto' },
        { property: 'Flecha', tokenOrAttr: 'svg', value: '22px', note: 'En M, 26px. En L, 38px. En XL, 50px' },
        { property: 'Lo que se acerca la flecha', tokenOrAttr: 'padding-inline', value: '1px', note: 'En M, 2px. En L, 3px. En XL, 6px. Con el menú abierto, nada' },
      ],
      tokens: [
        { property: 'Esquinas de dentro', tokenOrAttr: '--mn-shape-xs', value: '4px', note: 'En L, 8px. En XL, 12px' },
        { property: 'Esquinas de dentro, al usarlo', tokenOrAttr: '--mn-shape-md', value: '12px', note: 'Con el cursor, el foco o al pulsar. En XS, 8px. En L y XL, 20px' },
        { property: 'Colores', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / texto', note: 'Los de un botón de su estilo' },
        { property: 'Giro de la flecha', tokenOrAttr: '--mn-duration-short4', value: '200 ms', note: 'Sin rebote' },
      ],
      states: [
        { property: 'Con el menú abierto', tokenOrAttr: 'aria-expanded="true"', value: '10%', note: 'Del color del texto. El segundo botón se redondea y la flecha mira hacia arriba' },
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del texto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, por encima del otro botón' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '10% / 38%', note: 'Uno de los dos, o los dos' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'Cada botón lleva el suyo' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va al primer botón y luego al segundo.' },
        { keys: 'Enter / Espacio', action: 'En el primero, hace la acción. En el segundo, abre el menú y va a su primera opción.' },
        { keys: '↑ / ↓', action: 'En el segundo, abre el menú por la última o por la primera. Dentro, pasa de una opción a otra.' },
        { keys: 'Escape', action: 'Cierra el menú, y el foco vuelve al segundo botón.' },
      ],
      focus: ['Un anillo de 3px rodea el botón, y el otro no lo tapa.'],
      aria: [
        { part: 'Primer botón', role: 'button', attributes: 'aria-label', state: 'Si solo tiene un icono' },
        { part: 'Segundo botón', role: 'button', attributes: 'aria-label, aria-haspopup="menu", aria-expanded', state: 'true / false' },
        { part: 'Menú', role: 'menu', attributes: 'aria-labelledby', state: 'El nombre del segundo botón' },
      ],
      touchAndContrast: [
        'Cada botón responde en 48px de alto, y el segundo mide como mínimo 48px de ancho.',
        'Que el menú está abierto se nota por la forma y por la flecha, y no solo por el color.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la flecha y las esquinas cambian sin movimiento.',
      verified: [
        'El menú, sus teclas y el sitio donde sale, en Chrome, Firefox y Safari (scripts/browser-checks/menus.ts).',
        'Los nombres y el contraste de sus estilos, también con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'El nombre del segundo botón dice qué más hay, como “Más formas de publicar”.',
      ],
    },
    knownIssues: [],

    mount: (container) => {
      /** What an action leaves behind: its own message beside the title, or a snackbar with its name. */
      const report = (el: HTMLElement) => {
        const message = el.dataset.done || el.textContent?.trim() || el.getAttribute('aria-label') || '';
        const scene = el.closest<HTMLElement>('.doc-mini-app, .doc-stage, .doc-intro-figure-stage');
        const status = scene?.querySelector<HTMLElement>('[data-split-status]');
        if (status) status.textContent = message;
        else showSnackbar(message, { durationMs: 1900, immediate: true });
      };

      // Mirrors the whole card, menu included
      const card = container.querySelector<HTMLElement>('#cmp-split-app-card');
      const rtlGroup = container.querySelector<HTMLElement>('#cmp-split-rtl-toggle');
      const onDirection = (e: Event) => {
        const dir = (e as CustomEvent<{ button: HTMLElement }>).detail?.button?.dataset.dir;
        if (dir) card?.setAttribute('dir', dir);
      };
      rtlGroup?.addEventListener('change', onDirection);

      const onClick = (e: MouseEvent) => {
        const target = e.target as Element | null;

        const open = target?.closest<HTMLElement>('[data-split-demo-expanded]');
        if (open) {
          open.setAttribute('aria-expanded', String(open.getAttribute('aria-expanded') !== 'true'));
          return;
        }

        const item = target?.closest<HTMLElement>('.mn-menu .mn-menu-item');
        if (item) {
          report(item);
          return;
        }

        const action = target?.closest<HTMLElement>('.mn-split-button > .mn-button:first-child, [data-split-discard]');
        if (action) report(action);
      };
      container.addEventListener('click', onClick);

      return () => {
        rtlGroup?.removeEventListener('change', onDirection);
        container.removeEventListener('click', onClick);
      };
    },
  },
];
