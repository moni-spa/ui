/** Pages of the lists, and of the accordion and the dividers. */

import { enhanceSwipeReveal, type ListDetail, showSnackbar } from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';

const DRAG_ICON = 'M9 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM9 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM9 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, appCard, caption, marked, markedRow, mediaRow, optionGroup, sizeLadder, slot, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';


function copyText(es: string, en: string): string {
  return (document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : es;
}

/* Messages */

/** First three faces show who writes; the rest use an initial. */
interface Chat {
  name: string;
  text: string;
  time: string;
  photo?: MediaKey;
  initial?: string;
  tone?: 'secondary' | 'tertiary';
}

const CHATS: readonly Chat[] = [
  { name: 'Elena Gil', text: 'Sábado genial, llevo café', time: '9:24', photo: 'portraitStudio1' },
  { name: 'Tomás Vega', text: 'Te paso las fotos', time: '8:10', photo: 'portraitStudio2' },
  { name: 'Club de lectura', text: '¿Quedamos el jueves?', time: 'Ayer', initial: 'C', tone: 'tertiary' },
  { name: 'Biblioteca', text: 'Dos libros vencen hoy', time: 'Mié', initial: 'B', tone: 'secondary' },
];

const face = (chat: Chat, eager = false): string =>
  chat.photo
    ? `<span class="mn-avatar">${mediaImg(chat.photo, '', { eager })}</span>`
    : `<span class="mn-avatar" aria-hidden="true" style="background: var(--mn-color-${chat.tone}-container); color: var(--mn-color-on-${chat.tone}-container)">${chat.initial}</span>`;

const thumb = (photo: MediaKey): string => mediaImg(photo, '', { className: 'mn-list-item-media', style: 'inline-size: 56px; block-size: 56px' });

interface RowOptions {
  /** Icon, avatar or thumbnail before the text. */
  lead?: string;
  over?: string;
  text?: string;
  /** Time, arrow or control after the text. */
  end?: string;
  tag?: 'div' | 'button' | 'label' | 'summary';
  attrs?: string;
}

/** One row of a list. */
function listRow(title: string, { lead = '', over, text, end = '', tag = 'div', attrs = '' }: RowOptions = {}): string {
  return `<${tag}${tag === 'button' ? ' type="button"' : ''} class="mn-list-item"${attrs ? ` ${attrs}` : ''}>${lead}<span class="mn-list-item-body">${over ? `<span class="mn-list-item-overline">${over}</span>` : ''}<span class="mn-list-item-headline mn-truncate">${title}</span>${text ? `<span class="mn-list-item-supporting mn-truncate">${text}</span>` : ''}</span>${end}</${tag}>`;
}

const endText = (text: string): string => `<span class="mn-list-item-trailing">${text}</span>`;

const chatRow = (chat: Chat, opts: RowOptions = {}, eager = false): string =>
  listRow(chat.name, { lead: face(chat, eager), text: chat.text, end: endText(chat.time), ...opts });

/** Row people can pick; the list it belongs to decides whether one or several stay on. */
const option = (on: boolean): RowOptions => ({ tag: 'button', attrs: on ? 'data-mn-selected' : '' });

/** Separate rows: white tiles for tonal backgrounds, tonal ones for white backgrounds. */
const tiles = (rows: string, attrs = '', tone: 'surface' | 'container' = 'surface'): string =>
  `<div class="mn-list" data-mn-variant="segmented"${tone === 'surface' ? ' data-mn-surface="surface"' : ''}${attrs ? ` ${attrs}` : ''}>${rows}</div>`;

/** Tonal ground and the tiles that stand out on it, in light and in dark. */
const TONAL = 'background: light-dark(var(--mn-color-surface-container), var(--mn-color-surface-container-low)); --mn-color-surface: light-dark(var(--doc-demo-card), var(--mn-color-surface-container-high))';

/** Screen that holds a list: white, or tonal so the white tiles stand out. */
function listScreen(title: string, body: string, opts: { tonal?: boolean; end?: string; inset?: number } = {}): string {
  return `
    <div class="doc-mini-app" style="max-inline-size: none; border-radius: 22px; ${opts.tonal ? TONAL : 'background: var(--doc-demo-card)'}">
      <div class="mn-row mn-justify-between" style="align-items: baseline; flex-wrap: nowrap; padding: 16px 20px 10px"><span class="mn-title-medium mn-emphasized">${title}</span>${opts.end ?? ''}</div>
      <div style="padding: 0 ${opts.inset ?? 12}px 12px">${body}</div>
    </div>`;
}

const checkBox = (attrs: string): string => `<span class="mn-checkbox" style="margin-inline-end: -12px"><input type="checkbox" ${attrs} /></span>`;

/** Row in the middle of a gesture, with the action it uncovers (still picture). */
function swipeStill(side: 'leading' | 'trailing', chat: Chat): string {
  const [label, path, shift] = side === 'leading' ? (['Archivar', ICONS.archive, 132] as const) : (['Borrar', ICONS.delete, 118] as const);
  const [from, to] = side === 'leading' ? ['start', 'end'] : ['end', 'start'];
  return `
    <div class="mn-swipe-reveal" data-mn-manual aria-hidden="true" style="inline-size: 100%; pointer-events: none; --mn-color-surface-container-low: var(--doc-demo-card)">
      <div class="mn-swipe-actions" data-mn-side="${side}"><span class="mn-swipe-action"${side === 'trailing' ? ' data-mn-destructive' : ''}>${icon(path, 20)}<span>${label}</span></span></div>
      <div class="mn-swipe-content" style="margin-inline-${from}: ${shift}px; margin-inline-${to}: -${shift}px">${chatRow(chat)}</div>
    </div>`;
}

const swipeRow = (chat: Chat): string => `
  <div class="mn-swipe-reveal" data-mn-manual data-list-swipe>
    <div class="mn-swipe-actions" data-mn-side="leading"><button type="button" class="mn-swipe-action" data-mn-squished data-mn-dismiss data-mn-action="archive">${icon(ICONS.archive, 20)}<span>Archivar</span></button></div>
    <div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action" data-mn-squished data-mn-destructive data-mn-dismiss data-mn-action="delete">${icon(ICONS.delete, 20)}<span>Borrar</span></button></div>
    <div class="mn-swipe-content" role="group" aria-label="${chat.name}">${chatRow(chat)}</div>
  </div>`;

/* Order 2041 */

const ORDER = [
  { photo: 'coffeePour', name: 'Café en grano', meta: '1 kg', price: '28 €' },
  { photo: 'ceramicMug', name: 'Tazas de barro', meta: '2 unidades', price: '24 €' },
  { photo: 'matchaCeremonial', name: 'Té matcha', meta: 'Lata de 30 g', price: '18 €' },
] as const satisfies readonly { photo: MediaKey; name: string; meta: string; price: string }[];

const orderRow = (at: number, opts: { size?: number; eager?: boolean } = {}): string => {
  const item = ORDER[at]!;
  return mediaRow(item.photo, item.name, item.meta, `<span class="mn-label-large" style="white-space: nowrap; font-variant-numeric: tabular-nums">${item.price}</span>`, opts);
};

/** Fold-out section: the title stays, the detail comes and goes. */
const foldout = (title: string, body: string, attrs = '', end = ''): string =>
  `<details class="mn-accordion"${attrs ? ` ${attrs}` : ''}><summary><span style="flex: 1 1 auto">${title}</span>${end}</summary><div class="mn-accordion-body">${body}</div></details>`;

const WHITE_FOLDOUTS = '--mn-color-surface-container-low: var(--doc-demo-card)';

const LINE = '<hr class="mn-divider" aria-hidden="true" />';
/** Starts where the text does: past the photo and its margins. */
const TEXT_LINE = '<hr class="mn-divider" data-mn-inset="start" aria-hidden="true" style="margin-inline-start: 72px" />';
const MID_LINE = '<hr class="mn-divider" data-mn-inset aria-hidden="true" />';

const orderCard = (parts: readonly string[], padding = '14px 16px', height = 0): string =>
  `<div class="doc-mini-app" style="max-inline-size: none; ${height ? `min-block-size: ${height}px; ` : ''}border-radius: 18px; background: var(--doc-demo-card)">${parts.map((part) => (part.startsWith('<hr') ? part : `<div style="flex: 1 1 auto; display: grid; align-content: center; padding: ${padding}">${part}</div>`)).join('')}</div>`;

const stat = (value: string, label: string): string =>
  `<span class="mn-stack" style="flex: 1 1 0; align-items: center; gap: 2px; min-inline-size: 0"><strong class="mn-title-medium mn-emphasized" style="font-variant-numeric: tabular-nums">${value}</strong><span class="mn-body-small mn-text-muted">${label}</span></span>`;

const blockTitle = (title: string, end = ''): string =>
  `<div class="mn-row mn-justify-between" style="align-items: baseline; flex-wrap: nowrap"><span class="mn-title-small mn-emphasized">${title}</span><span class="mn-body-small mn-text-muted">${end}</span></div>`;

const FOLDER_ROWS =
  listRow('Recibidos', { lead: icon(ICONS.mail, 24), ...option(true) }) +
  listRow('Destacados', { lead: icon(ICONS.star, 24), ...option(false) }) +
  listRow('Enviados', { lead: icon(ICONS.send, 24), ...option(false) });

/** Three rows on a tonal card: the scene of most guides. */
const guideList = (rows: string): string => `
  <div aria-hidden="true" style="inline-size: min(320px, 100%); pointer-events: none">
    <div class="doc-mini-app" style="max-inline-size: none; border-radius: 24px; ${TONAL}; padding: 10px">${tiles(rows)}</div>
  </div>`;

const guideCard = (body: string): string =>
  `<div aria-hidden="true" style="inline-size: min(312px, 100%); pointer-events: none">${appCard(body, { padding: '18px', gap: 14 })}</div>`;

const guideFolds = (folds: string): string =>
  `<div aria-hidden="true" style="inline-size: min(312px, 100%); pointer-events: none">${appCard(folds, { padding: '14px', gap: 8 })}</div>`;

export const SHARD_09_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'lists',
    title: 'Listas',
    category: 'Contención',
    icon: ICONS.list,
    summary: 'Filas de texto e imágenes para leer, elegir y ordenar.',
    keywords: [
      'list',
      'lista',
      'segmented',
      'swipe-reveal',
      'swipe',
      'gesto',
      'archivar',
      'eliminar',
      'seleccion',
      'leading',
      'trailing',
    ],
    cssModule: 'containment.min.css',
    cardPreview: `
      <div aria-hidden="true" style="inline-size: min(304px, 100%); pointer-events: none; --mn-density: -2; --mn-color-surface: var(--doc-demo-card, var(--mn-color-surface))">
        ${tiles(CHATS.slice(0, 2).map((chat, i) => chatRow(chat, i === 1 ? { attrs: 'data-mn-selected' } : {})).join(''))}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Una lista reúne filas parecidas para encontrar algo de un vistazo y actuar sobre ello.',
      introFigure: {
        preview: `
          <div style="inline-size: 100%; max-inline-size: 320px">
            ${listScreen(
              'Avisos',
              tiles(
                [
                  listRow('Mensajes nuevos', { lead: icon(ICONS.mail, 24), text: 'Con sonido', end: checkBox('checked'), tag: 'label' }),
                  listRow('Menciones', { lead: icon(ICONS.group, 24), text: 'Solo en tus grupos', end: checkBox('checked'), tag: 'label' }),
                  listRow('Resumen del día', { lead: icon(ICONS.schedule, 24), text: 'A las 20:00', end: checkBox(''), tag: 'label' }),
                ].join(''),
                'data-mn-selectable',
                'container',
              ),
            )}
          </div>
        `,
        caption:
          'Marca una fila: cambia de color y redondea sus cuatro esquinas.',
      },
      highlights: [
        'Filas de la misma altura, fáciles de recorrer de arriba abajo.',
        'Delante, una imagen que ayuda a reconocerlas; detrás, un dato o un control.',
        'En una sola superficie o en tarjetas separadas por un hueco fino.',
        'Se elige una fila o varias, y también se pueden deslizar para archivar o borrar.',
      ],
      examples: [
        {
          id: 'cmp-list-style',
          title: 'Tipos',
          description: 'La misma bandeja en una sola superficie o en tarjetas separadas. Toca una fila para elegirla.',
          preview: markedRow(
            [
              marked(1, slot(364, listScreen('Mensajes', `<div class="mn-list" data-mn-selectable aria-label="Lista continua" style="gap: 2px">${CHATS.map((chat, i) => chatRow(chat, option(i === 1))).join('')}</div>`, { inset: 4 }))),
              marked(2, slot(364, listScreen('Mensajes', tiles(CHATS.map((chat, i) => chatRow(chat, option(i === 1))).join(''), 'data-mn-selectable aria-label="Lista en tarjetas"'), { tonal: true }))),
            ],
            '24px 28px',
          ),
          code: `<!-- 1. Continua -->
<div class="mn-list" data-mn-selectable aria-label="Mensajes">
  <button type="button" class="mn-list-item" data-mn-selected>
    <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="" /></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Elena Gil</span>
      <span class="mn-list-item-supporting">Sábado genial, llevo café</span>
    </span>
    <span class="mn-list-item-trailing">9:24</span>
  </button>
</div>

<!-- 2. En tarjetas; con data-mn-surface="surface" las filas son blancas -->
<div class="mn-list" data-mn-variant="segmented" data-mn-surface="surface" data-mn-selectable aria-label="Mensajes">
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>`,
          legend: [
            { num: 1, label: 'Continua', detail: '· lecturas largas y paneles laterales' },
            { num: 2, label: 'En tarjetas', detail: '· bandejas, ajustes y grupos cortos' },
          ],
        },
        {
          id: 'cmp-list-lines',
          title: 'Líneas',
          description: 'Una para el nombre solo, dos para añadir un detalle y tres para dar contexto.',
          backdrop: 'tone',
          preview: sizeLadder(
            [
              listRow('Archivados', { lead: icon(ICONS.archive, 24), end: endText('12') }),
              chatRow(CHATS[0]!),
              listRow('Ruta del sábado', { lead: thumb('forestTrail'), over: 'Tomás Vega', text: '24 fotos nuevas', end: endText('8:10') }),
            ].map((row) => `<div style="flex: 1 1 280px; min-inline-size: 0; max-inline-size: 440px">${tiles(row)}</div>`),
            { notes: [56, 72, 88].map((height) => `<span class="mn-label-small mn-text-muted" data-list-height>${height} px</span>`), attrs: 'id="cmp-list-lines-demo" style="--mn-color-surface: var(--doc-demo-card)"' },
          ),
          controls: optionGroup('Altura', 'data-list-density', [['0', 'Normal'], ['-2', 'Compacta']]),
          code: `<div class="mn-list" data-mn-variant="segmented">
  <div class="mn-list-item">
    <svg>...</svg>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Archivados</span>
    </span>
  </div>
  <div class="mn-list-item">
    <img class="mn-list-item-media" src="./media/forest-trail.webp" alt="" />
    <span class="mn-list-item-body">
      <span class="mn-list-item-overline">Tomás Vega</span>
      <span class="mn-list-item-headline">Ruta del sábado</span>
      <span class="mn-list-item-supporting">24 fotos nuevas</span>
    </span>
  </div>
</div>

<!-- Compacta -->
<div class="mn-list" style="--mn-density: -2">...</div>`,
          legend: [
            { num: 1, label: 'Una línea', detail: '· carpetas, ajustes y opciones' },
            { num: 2, label: 'Dos líneas', detail: '· lo habitual: nombre y detalle' },
            { num: 3, label: 'Tres líneas', detail: '· cuando hace falta saber de quién es' },
          ],
        },
        {
          id: 'cmp-list-content',
          title: 'Contenido',
          description: 'Delante va lo que ayuda a reconocer la fila; detrás, un dato o un control.',
          backdrop: 'tone',
          preview: `
              ${markedRow(
                [
                  listRow('Archivados', { lead: icon(ICONS.archive, 24), text: '12 mensajes' }) + listRow('Silenciados', { lead: icon(ICONS.volumeOff, 24), text: '3 grupos' }),
                  listRow('Elena Gil', { lead: face(CHATS[0]!), text: 'En línea' }) + listRow('Club de lectura', { lead: face(CHATS[2]!), text: '8 personas' }),
                  listRow('Ruta del sábado', { lead: thumb('forestTrail'), text: '24 fotos' }) + listRow('Día de playa', { lead: thumb('oceanWaves'), text: '9 fotos' }),
                  listRow('Tomás Vega', { text: 'Te paso las fotos', end: endText('8:10') }) + listRow('Biblioteca', { text: 'Dos libros vencen hoy', end: endText('Mié') }),
                  listRow('Avisos', { text: 'Con sonido', end: icon(ICONS.chevronRight, 24) }) + listRow('Privacidad', { text: 'Solo contactos', end: icon(ICONS.chevronRight, 24) }),
                  listRow('Vista previa', { text: 'Siempre visible', end: '<mn-switch checked aria-label="Vista previa"></mn-switch>' }) + listRow('Vibración', { text: 'En silencio', end: '<mn-switch aria-label="Vibración"></mn-switch>' }),
                ].map((rows, i) => marked(i + 1, slot(240, tiles(rows, i === 2 ? 'style="--mn-density: -1"' : '')))),
                '26px 24px',
                'center',
                { style: '--mn-color-surface: var(--doc-demo-card)' },
              )}
          `,
          code: `<!-- 1. Icono -->
<div class="mn-list-item"><svg>...</svg><span class="mn-list-item-body">...</span></div>

<!-- 2. Foto o inicial -->
<div class="mn-list-item"><span class="mn-avatar">C</span><span class="mn-list-item-body">...</span></div>

<!-- 3. Miniatura -->
<div class="mn-list-item"><img class="mn-list-item-media" src="..." alt="" /><span class="mn-list-item-body">...</span></div>

<!-- 4. Dato -->
<div class="mn-list-item"><span class="mn-list-item-body">...</span><span class="mn-list-item-trailing">8:10</span></div>

<!-- 6. Interruptor -->
<div class="mn-list-item">
  <span class="mn-list-item-body">...</span>
  <mn-switch checked aria-label="Vista previa"></mn-switch>
</div>`,
          legend: [
            { num: 1, label: 'Icono', detail: '· carpetas y ajustes' },
            { num: 2, label: 'Foto o inicial', detail: '· personas y grupos' },
            { num: 3, label: 'Miniatura', detail: '· fotos y vídeos' },
            { num: 4, label: 'Dato', detail: '· hora, cantidad o precio' },
            { num: 5, label: 'Flecha', detail: '· lleva a otra pantalla' },
            { num: 6, label: 'Interruptor', detail: '· el cambio es inmediato' },
          ],
        },
        {
          id: 'cmp-list-selection',
          title: 'Selección',
          description: 'Cada lista usa un solo modo. Prueba las dos últimas: con el teclado, las flechas pasan de fila y Espacio la elige.',
          preview: markedRow(
            [
              listScreen(
                'Club de lectura',
                tiles(
                  listRow('Creado', { lead: icon(ICONS.calendar, 24), end: endText('3 may') }) +
                    listRow('Personas', { lead: icon(ICONS.group, 24), end: endText('8') }) +
                    listRow('Fotos', { lead: icon(ICONS.image, 24), end: endText('124') }),
                ),
                { tonal: true, inset: 10 },
              ),
              listScreen(
                'Mostrar',
                tiles(
                  listRow('Todos', { lead: icon(ICONS.mail, 24), ...option(false) }) +
                    listRow('No leídos', { lead: icon(ICONS.notifications, 24), ...option(true) }) +
                    listRow('Grupos', { lead: icon(ICONS.group, 24), ...option(false) }),
                  'data-mn-selectable data-mn-check="end" aria-label="Mostrar"',
                ),
                { tonal: true, inset: 10 },
              ),
              listScreen(
                'Añadir',
                tiles(
                  listRow('Elena Gil', { lead: face(CHATS[0]!), ...option(true) }) +
                    listRow('Tomás Vega', { lead: face(CHATS[1]!), ...option(true) }) +
                    listRow('Nora Ruiz', { lead: face({ name: 'Nora Ruiz', text: '', time: '', initial: 'N', tone: 'tertiary' }), ...option(false) }),
                  'data-mn-selectable data-mn-multiple data-mn-check="end" aria-label="Añadir" data-list-tally style="--mn-density: -1"',
                ),
                { tonal: true, inset: 10, end: '<span class="mn-label-medium mn-text-muted" data-list-count aria-live="polite">2 personas</span>' },
              ),
            ].map((card, i) => marked(i + 1, slot(244, card))),
            '26px 22px',
          ),
          code: `<!-- 2. Una -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-check="end" aria-label="Mostrar">
  <button type="button" class="mn-list-item">...</button>
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>

<!-- 3. Varias -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-multiple data-mn-check="end" aria-label="Añadir">
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
  <button type="button" class="mn-list-item" data-mn-selected>...</button>
</div>`,
          legend: [
            { num: 1, label: 'Ninguna', detail: '· filas que solo se leen' },
            { num: 2, label: 'Una', detail: '· al elegir otra, la anterior se suelta' },
            { num: 3, label: 'Varias', detail: '· cada fila va por su cuenta' },
          ],
        },
        {
          id: 'cmp-list-tone',
          title: 'Color',
          description: 'Las filas se distinguen por contraste con el fondo. Elige otra para comparar la selección.',
          preview: markedRow(
            [
              listScreen('Carpetas', tiles(FOLDER_ROWS, 'data-mn-selectable aria-label="Filas claras"'), { tonal: true, inset: 10 }),
              listScreen('Carpetas', tiles(FOLDER_ROWS, 'data-mn-selectable aria-label="Filas con tono"', 'container'), { inset: 10 }),
              listScreen('Carpetas', tiles(FOLDER_ROWS, 'data-mn-selection-tone="primary" data-mn-selectable aria-label="Selección intensa"', 'container'), { inset: 10 }),
            ].map((card, i) => marked(i + 1, slot(244, card))),
            '26px 22px',
          ),
          code: `<!-- 1. Filas claras sobre un fondo con tono -->
<div class="mn-list" data-mn-variant="segmented" data-mn-surface="surface">...</div>

<!-- 2. Filas con tono sobre un fondo blanco -->
<div class="mn-list" data-mn-variant="segmented">...</div>

<!-- 3. Selección intensa -->
<div class="mn-list" data-mn-variant="segmented" data-mn-selection-tone="primary">...</div>`,
          legend: [
            { num: 1, label: 'Filas claras', detail: '· sobre un fondo con tono' },
            { num: 2, label: 'Filas con tono', detail: '· sobre un fondo blanco' },
            { num: 3, label: 'Selección intensa', detail: '· si es lo primero que debe verse' },
          ],
        },
        {
          id: 'cmp-list-states',
          title: 'Estados',
          description: 'Las esquinas se abren según te acercas, enfocas o pulsas la fila.',
          backdrop: 'tone',
          preview: `
            <div class="doc-side-caps" style="--mn-color-surface: var(--doc-demo-card)">
              <div>${[1, 2, 3, 4, 5, 6].map((n) => caption(n)).join('')}</div>
              ${tiles(
                [
                  ['Recibidos', ICONS.mail, ''],
                  ['Destacados', ICONS.star, 'style="border-radius: 12px; background-color: color-mix(in srgb, var(--_lbg), currentColor var(--mn-state-hover))"'],
                  ['Enviados', ICONS.send, 'style="border-radius: 16px; background-color: color-mix(in srgb, var(--_lbg), currentColor var(--mn-state-focus)); outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: -3px"'],
                  ['Guardados', ICONS.bookmark, 'style="border-radius: 16px; background-color: color-mix(in srgb, var(--_lbg), currentColor calc(var(--mn-state-press) * 1.6))"'],
                  ['Archivados', ICONS.archive, 'data-mn-dragging style="z-index: 1; position: relative"'],
                  ['Papelera', ICONS.delete, 'aria-disabled="true"'],
                ]
                  .map(([name, path, attrs]) => listRow(name!, { lead: icon(path!, 24), attrs }))
                  .join(''),
                'aria-hidden="true" style="pointer-events: none"',
              )}
            </div>
          `,
          code: `<div class="mn-list" data-mn-variant="segmented">
  <button type="button" class="mn-list-item">...</button>
  <button type="button" class="mn-list-item" disabled>...</button>
</div>

<!-- Mientras se arrastra para reordenar -->
<div class="mn-list-item" data-mn-dragging>...</div>`,
          legend: [
            { num: 1, label: 'En reposo' },
            { num: 2, label: 'Con el cursor' },
            { num: 3, label: 'Con el foco' },
            { num: 4, label: 'Al pulsar' },
            { num: 5, label: 'Al arrastrar', detail: '· se eleva sobre las demás' },
            { num: 6, label: 'Deshabilitada' },
          ],
        },
        {
          id: 'cmp-list-expand',
          title: 'Desplegable',
          description: 'Toca un grupo para ver lo que guarda sin salir de la lista.',
          preview: `
            <div style="inline-size: min(420px, 100%)">
              ${listScreen(
                'Mensajes',
                tiles(
                  `${chatRow(CHATS[0]!, { tag: 'button' })}
                  <details class="mn-list-expand" open>${listRow('Grupos', { lead: icon(ICONS.group, 24), tag: 'summary' })}${chatRow(CHATS[2]!, { tag: 'button' })}${listRow('Viaje a la sierra', { lead: face({ name: '', text: '', time: '', initial: 'V', tone: 'secondary' }), text: 'Falta reservar el refugio', end: endText('Lun'), tag: 'button' })}</details>
                  <details class="mn-list-expand">${listRow('Archivados', { lead: icon(ICONS.archive, 24), tag: 'summary' })}${chatRow(CHATS[3]!, { tag: 'button' })}</details>`,
                ),
                { tonal: true },
              )}
            </div>
          `,
          code: `<div class="mn-list" data-mn-variant="segmented">
  <details class="mn-list-expand" open>
    <summary class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Grupos</span></span>
    </summary>
    <button type="button" class="mn-list-item">...</button>
    <button type="button" class="mn-list-item">...</button>
  </details>
</div>`,
        },
        {
          id: 'cmp-list-swipe',
          title: 'Deslizar',
          description: 'Arrastra una fila hacia un lado. Con el teclado, usa las flechas izquierda y derecha.',
          preview: `
            <div class="mn-row" style="inline-size: 100%; justify-content: center; align-items: center; gap: 28px">
              <div class="mn-stack" style="gap: 20px; flex: 0 1 344px; min-inline-size: 0">
                ${marked(1, swipeStill('leading', CHATS[0]!))}
                ${marked(2, swipeStill('trailing', CHATS[2]!))}
              </div>
              <div id="cmp-list-swipe-demo" style="flex: 0 1 380px; min-inline-size: 0">
                ${listScreen(
                  'Mensajes',
                  `${tiles(CHATS.map(swipeRow).join(''))}
                  <div data-swipe-empty hidden><div class="mn-stack" style="align-items: center; gap: 8px; padding-block: 96px"><span class="mn-body-large">Bandeja al día</span><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-swipe-restore>Recuperar</button></div></div>`,
                  { tonal: true, inset: 8 },
                )}
              </div>
            </div>
          `,
          code: `<ul class="mn-list" data-mn-variant="segmented">
  <li class="mn-swipe-reveal" data-mn-dismissible="both">
    <div class="mn-swipe-actions" data-mn-side="leading">
      <button type="button" class="mn-swipe-action" data-mn-squished data-mn-dismiss data-mn-action="archive">Archivar</button>
    </div>
    <div class="mn-swipe-actions" data-mn-side="trailing">
      <button type="button" class="mn-swipe-action" data-mn-squished data-mn-destructive data-mn-action="delete">Borrar</button>
    </div>
    <div class="mn-swipe-content">
      <div class="mn-list-item">...</div>
    </div>
  </li>
</ul>`,
          legend: [
            { num: 1, label: 'Hacia la derecha', detail: '· archivar, que se puede deshacer' },
            { num: 2, label: 'Hacia la izquierda', detail: '· borrar' },
          ],
        },
        {
          id: 'cmp-list-reorder',
          title: 'Reordenar',
          description: 'Arrastra una fila por su tirador, o muévela con el teclado usando Alt y las flechas arriba y abajo.',
          preview: `
            <div style="flex: 0 1 380px; inline-size: min(380px, 100%)">
              ${listScreen(
                'Prioridades',
                `<div class="mn-list" data-mn-variant="segmented" data-mn-reorderable aria-label="Prioridades">${(
                  [
                    ['tickets', 'Confirmar billetes', 'Vuelo de ida y vuelta'],
                    ['hut', 'Reservar refugio', 'Dos noches en montaña'],
                    ['pack', 'Preparar mochila', 'Botas y capa de lluvia'],
                    ['weather', 'Revisar previsión', 'Tiempo del fin de semana'],
                  ] as const
                )
                  .map(
                    ([value, title, sub]) =>
                      `<div class="mn-list-item" data-mn-value="${value}"><span class="mn-list-drag-handle" aria-hidden="true">${icon(DRAG_ICON, 20)}</span><span class="mn-list-item-body"><span class="mn-list-item-headline">${title}</span><span class="mn-list-item-supporting">${sub}</span></span></div>`,
                  )
                  .join('')}</div>`,
                { tonal: true, inset: 8 },
              )}
            </div>
          `,
          code: `<div class="mn-list" data-mn-variant="segmented" data-mn-reorderable aria-label="Prioridades">
  <div class="mn-list-item" data-mn-value="tickets">
    <span class="mn-list-drag-handle" aria-hidden="true"><svg>...</svg></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Confirmar billetes</span>
    </span>
  </div>
  <div class="mn-list-item" data-mn-value="hut">
    <span class="mn-list-drag-handle" aria-hidden="true"><svg>...</svg></span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Reservar refugio</span>
    </span>
  </div>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Alinea los nombres',
          caption: 'Con el mismo tamaño delante, forman una columna que se recorre sola.',
          preview: guideList(CHATS.slice(0, 3).map((chat) => chatRow(chat, { end: '' })).join('')),
        },
        {
          kind: 'dont',
          title: 'No mezcles tamaños delante',
          caption: 'Cada nombre empieza en un sitio y la vista tiene que buscarlo.',
          preview: guideList(
            listRow('Archivados', { lead: icon(ICONS.archive, 24), text: '12 mensajes' }) + chatRow(CHATS[0]!, { end: '' }) + listRow('Ruta del sábado', { lead: thumb('forestTrail'), text: '24 fotos' }),
          ),
        },
        {
          kind: 'do',
          title: 'Pon un control por fila',
          caption: 'Así se sabe qué va a pasar antes de tocarla.',
          preview: guideList(
            [['Vista previa', 'Siempre visible', true], ['Vibración', 'En silencio', false], ['Menciones', 'Solo en tus grupos', true]]
              .map(([name, text, on]) => listRow(String(name), { text: String(text), end: `<mn-switch${on ? ' checked' : ''} aria-label="${name}"></mn-switch>` }))
              .join(''),
          ),
        },
        {
          kind: 'dont',
          title: 'No juntes casilla e interruptor',
          caption: 'Dos controles en la misma fila hacen dudar de cuál manda.',
          preview: guideList(
            [['Vista previa', 'Siempre visible', true], ['Vibración', 'En silencio', false], ['Menciones', 'Solo en tus grupos', true]]
              .map(([name, text, on]) =>
                listRow(String(name), {
                  lead: `<span class="mn-checkbox" style="margin-inline: -12px -4px"><input type="checkbox"${on ? '' : ' checked'} aria-label="${name}" /></span>`,
                  text: String(text),
                  end: `<mn-switch${on ? ' checked' : ''} aria-label="${name}"></mn-switch>`,
                }),
              )
              .join(''),
          ),
        },
        {
          kind: 'do',
          title: 'Separa con un hueco',
          caption: 'Un espacio fino distingue las filas sin añadir ruido.',
          preview: guideList(CHATS.slice(0, 3).map((chat) => chatRow(chat)).join('')),
        },
        {
          kind: 'caution',
          title: 'Usa pocas líneas',
          caption: 'Una en cada fila cansa. Resérvalas para cambiar de grupo.',
          preview: `
            <div aria-hidden="true" style="inline-size: min(320px, 100%); pointer-events: none">
              <div class="doc-mini-app" style="max-inline-size: none; border-radius: 18px; background: var(--doc-demo-card)"><div class="mn-list">${CHATS.slice(0, 3).map((chat) => chatRow(chat)).join('<hr class="mn-divider" />')}</div></div>
            </div>
          `,
        },
      ],
    },
    develop: {
      intro:
        'Una lista es HTML y CSS. Con `data-mn-selectable` sus filas se eligen, con `data-mn-arrows` las flechas pasan de una acción a otra, y dentro de `.mn-swipe-reveal` se deslizan. De todo eso se ocupa `enhanceAll()`.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<ul class="mn-list" data-mn-variant="segmented">
  <li class="mn-list-item">
    <span class="mn-avatar">E</span>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Elena Gil</span>
      <span class="mn-list-item-supporting">Sábado genial, llevo café</span>
    </span>
    <span class="mn-list-item-trailing">9:24</span>
  </li>
</ul>`,
        },
        {
          label: 'Para elegir',
          lang: 'HTML',
          code: `<div class="mn-list" data-mn-variant="segmented" data-mn-selectable data-mn-check="end" aria-label="Carpetas">
  <button type="button" class="mn-list-item" data-mn-value="inbox" data-mn-selected>
    <svg>...</svg>
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Bandeja principal</span>
      <span class="mn-list-item-supporting">8 mensajes sin leer</span>
    </span>
  </button>
  <button type="button" class="mn-list-item" data-mn-value="starred">
    <span class="mn-list-item-body"><span class="mn-list-item-headline">Favoritos</span></span>
  </button>
</div>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceList, enhanceSwipeReveal } from '@moni-labs/ui';

const folders = enhanceList(list, {
  selectable: true,
  onChange: ({ values }) => showFolder(values[0]),
});
folders.setValue('starred');

const swipe = enhanceSwipeReveal(row, {
  dismissible: 'trailing',
  onAction: ({ action }) => console.log(action),
});
swipe.reveal('trailing'); // enseña las acciones de un lado
swipe.reset(); // cierra la fila, o la trae de vuelta`,
        },
      ],
      examples: [
        {
          title: 'Con casillas',
          description: 'Si cada fila es un `<label>` con una casilla o una opción dentro, elige el navegador: la fila se pinta sola y el formulario envía su valor.',
          lang: 'HTML',
          code: `<div class="mn-list" data-mn-variant="segmented" data-mn-selectable role="group" aria-label="Avisos">
  <label class="mn-list-item">
    <span class="mn-list-item-body">
      <span class="mn-list-item-headline">Menciones</span>
      <span class="mn-list-item-supporting">Solo en tus grupos</span>
    </span>
    <span class="mn-checkbox"><input type="checkbox" name="alerts" value="mentions" checked /></span>
  </label>
</div>`,
        },
        {
          title: 'Enlaces y acciones',
          description: 'Con `data-mn-arrows`, el tabulador entra una sola vez en la lista y las flechas pasan de una fila a otra.',
          lang: 'HTML',
          code: `<ul class="mn-list" data-mn-variant="segmented" data-mn-arrows>
  <li>
    <a class="mn-list-item" href="/albums/forest">
      <span class="mn-list-item-body"><span class="mn-list-item-headline">El bosque</span></span>
    </a>
  </li>
  <li>
    <a class="mn-list-item" href="/albums/beach">
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Día de playa</span></span>
    </a>
  </li>
</ul>`,
        },
        {
          title: 'Borrar deslizando, con vuelta atrás',
          description: 'La fila se va y un aviso deja recuperarla con `reset()`.',
          lang: 'TS',
          code: `import { enhanceSwipeReveal, showSnackbar } from '@moni-labs/ui';

const swipe = enhanceSwipeReveal(row, {
  dismissible: 'both',
  onDismiss: () => {
    showSnackbar('Mensaje borrado', { actionLabel: 'Deshacer', onAction: () => swipe.reset() });
  },
});`,
        },
        {
          title: 'Reordenar filas',
          description: 'Con `reorderable`, cada cambio dispara `reorder` con los índices y el orden actual.',
          lang: 'TS',
          code: `import { enhanceList } from '@moni-labs/ui';

const list = document.querySelector<HTMLElement>('.mn-list')!;
enhanceList(list, {
  reorderable: true,
  onReorder: ({ from, to, order }) => saveOrder(from, to, order),
});`,
        },
      ],
      attributes: [
        { name: '.mn-list', type: 'clase', description: 'Las filas, una debajo de otra. Puede ser un <ul>, un <div> o un <nav>.' },
        { name: '.mn-list-item', type: 'clase', description: 'Una fila: un <li> o un <div> para leer, un <button> o un <a> para pulsar, y un <label> si lleva una casilla.' },
        { name: '.mn-list-item-body', type: 'clase', description: 'Los textos de la fila: .mn-list-item-headline es el título, .mn-list-item-supporting el detalle y .mn-list-item-overline una línea pequeña encima.' },
        { name: '.mn-list-item-media', type: 'clase', description: 'Miniatura delante del texto. Con data-mn-media="video", apaisada.' },
        { name: '.mn-list-item-trailing', type: 'clase', description: 'Un dato al final: la hora, una cantidad o un precio.' },
        { name: 'data-mn-variant', type: '"segmented"', description: 'En .mn-list. Cada fila en su propia tarjeta, con un hueco fino entre ellas.' },
        { name: 'data-mn-surface', type: '"surface"', description: 'En .mn-list. Tarjetas claras, para un fondo con tono.' },
        { name: 'data-mn-selectable', type: 'booleano', description: 'En .mn-list. Sus filas se pueden elegir. Necesita un aria-label.' },
        { name: 'data-mn-multiple', type: 'booleano', description: 'En .mn-list. Se pueden elegir varias. Con Mayús y un clic, todas las que hay en medio.' },
        { name: 'data-mn-selection-required', type: 'booleano', description: 'En .mn-list con varias. La última no se puede soltar.' },
        { name: 'data-mn-name', type: 'texto', description: 'En .mn-list. Nombre con el que el formulario recibe el valor de cada fila elegida.' },
        { name: 'data-mn-check', type: '"start" | "end"', description: 'En .mn-list. Una marca en las filas elegidas, para que el color no sea la única señal.' },
        { name: 'data-mn-selection-tone', type: '"primary"', description: 'En .mn-list. Las elegidas, en un color más intenso.' },
        { name: 'data-mn-arrows', type: 'booleano', description: 'En .mn-list. Las flechas pasan de una acción a otra, y el tabulador solo para una vez.' },
        { name: 'data-mn-reorderable', type: 'booleano', description: 'En .mn-list. Permite reordenar filas arrastrando o con `Alt+↑` y `Alt+↓`.' },
        { name: '.mn-list-drag-handle', type: 'clase', description: 'Tirador opcional dentro de una fila para iniciar el arrastre sin bloquear el resto.' },
        { name: 'data-mn-value', type: 'texto', description: 'En cada fila. Su valor. Sin él, vale su título.' },
        { name: 'data-mn-selected', type: 'booleano', description: 'En cada fila. Elegida desde el principio.' },
        { name: 'data-mn-lines', type: '"3"', description: 'En cada fila. La altura de tres líneas, si el detalle ocupa dos.' },
        { name: 'data-mn-dragging', type: 'booleano', description: 'En cada fila. Mientras se arrastra para cambiarla de sitio.' },
        { name: '.mn-list-expand', type: 'clase', description: 'Un <details> con más filas dentro. La que siempre se ve es su <summary>.' },
        { name: '.mn-swipe-reveal', type: 'clase', description: 'Una fila que se desliza. Lleva dentro `.mn-swipe-content` y, a uno o a los dos lados, `.mn-swipe-actions` con cada `.mn-swipe-action`.' },
        { name: 'data-mn-dismissible', type: '"none" | "leading" | "trailing" | "both"', defaultVal: '"none"', description: 'En .mn-swipe-reveal. Lados por los que un gesto largo se lleva la fila.' },
        { name: 'data-mn-threshold', type: 'número', defaultVal: '0.5', description: 'En .mn-swipe-reveal. Parte de las acciones que tiene que verse para que la fila se quede abierta.' },
        { name: 'data-mn-overshoot', type: 'número', defaultVal: '12', description: 'En .mn-swipe-reveal. Píxeles que puede pasar de sus acciones.' },
        { name: 'data-mn-side', type: '"leading" | "trailing"', description: 'En .mn-swipe-actions. A qué lado de la fila están.' },
        { name: 'data-mn-action', type: 'texto', description: 'En cada .mn-swipe-action. Nombre con el que llega al evento action. Sin él, su texto.' },
        { name: 'data-mn-dismiss', type: 'booleano', description: 'En cada .mn-swipe-action. Al pulsarla, la fila se va.' },
        { name: 'data-mn-destructive', type: 'booleano', description: 'En cada .mn-swipe-action. Lo mismo, y además en color de error.' },
        { name: 'data-mn-squished', type: 'booleano', description: 'En cada .mn-swipe-action. Se ensancha según se desliza la fila.' },
      ],
      jsApi: [
        {
          name: 'enhanceList(list, options?)',
          type: 'ListHandle',
          description: 'Opciones: `selectable`, `multiple`, `selectionRequired`, `reorderable`, `name`, `onChange` y `onReorder`. Devuelve cómo quitarlo, con `getValue()` y `setValue(values)`.',
        },
        {
          name: 'enhanceSwipeReveal(row, options?)',
          type: 'SwipeRevealHandle',
          description: 'Opciones: `dismissible`, `threshold`, `overshoot`, `onReveal`, `onAction` y `onDismiss`. Devuelve cómo quitarlo, con `reveal(side)`, que sin lado la cierra, y `reset()`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<ListDetail>', description: 'En la lista. Se ha elegido o soltado una fila: `{ item, selected, values }`.' },
        { name: 'reorder', type: 'CustomEvent<ListReorderDetail>', description: 'En la lista. Se ha movido una fila a otra posición: `{ item, from, to, order }`.' },
        { name: 'reveal', type: 'CustomEvent<SwipeRevealDetail>', description: 'En la fila que se desliza. Se ven las acciones de un lado: `{ side }`. Al esconderse llega `null`.' },
        { name: 'action', type: 'CustomEvent<SwipeActionDetail>', description: 'Se ha pulsado una acción: `{ action, button, side }`. Con `preventDefault()` la fila sigue abierta.' },
        { name: 'dismiss', type: 'CustomEvent<SwipeDismissDetail>', description: 'La fila se va: `{ side, finished }`. Con `preventDefault()` se queda.' },
      ],
      notes: [
        'La fila que se ha ido sigue en la página, plegada. Quítala cuando se cumpla la promesa `finished`, o tráela de vuelta con `reset()`.',
        'Si importas el CSS por componentes: containment.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de una lista',
        caption: 'Solo hace falta el título. Lo demás se pone si ayuda a reconocer la fila.',
        markup: `<svg viewBox="0 -12 680 258" role="img" aria-label="Partes de una lista: fila, icono, miniatura, título, detalle, dato, control y separación">
          <path d="M168 38 H512 A16 16 0 0 1 528 54 V92 A4 4 0 0 1 524 96 H156 A4 4 0 0 1 152 92 V54 A16 16 0 0 1 168 38 Z" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <circle cx="182" cy="67" r="14" fill="var(--mn-color-primary-container)"/>
          <text x="182" y="71" text-anchor="middle" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="700" fill="var(--mn-color-on-primary-container)">E</text>
          <rect x="210" y="56" width="114" height="8" rx="4" fill="var(--mn-color-on-surface)" opacity="0.62"/>
          <rect x="210" y="71" width="154" height="6" rx="3" fill="var(--mn-color-on-surface-variant)" opacity="0.45"/>
          <text x="512" y="71" text-anchor="end" font-family="var(--mn-font-mono)" font-size="10.5" fill="var(--mn-color-on-surface-variant)">100+</text>

          <rect x="152" y="98" width="376" height="58" rx="16" fill="var(--mn-color-secondary-container)"/>
          <circle cx="182" cy="127" r="10" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="1.8" opacity="0.78"/>
          <rect x="210" y="116" width="128" height="8" rx="4" fill="var(--mn-color-on-secondary-container)" opacity="0.86"/>
          <rect x="210" y="131" width="102" height="6" rx="3" fill="var(--mn-color-on-secondary-container)" opacity="0.58"/>
          <rect x="494" y="118" width="18" height="18" rx="3" fill="var(--mn-color-primary)"/>
          <path d="M498.5 127.2 l3 3 l5.5 -6" fill="none" stroke="var(--mn-color-on-primary)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>

          <path d="M156 158 H524 A4 4 0 0 1 528 162 V214 A16 16 0 0 1 512 230 H168 A16 16 0 0 1 152 214 V162 A4 4 0 0 1 156 158 Z" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <rect x="168" y="172" width="36" height="36" rx="9" fill="var(--mn-color-tertiary-container)"/>
          <path d="M168 198 L178 188 L188 196 L196 186 L204 198 V208 H168 Z" fill="var(--mn-color-tertiary)" opacity="0.65"/>
          <rect x="216" y="172" width="64" height="5" rx="2.5" fill="var(--mn-color-on-surface-variant)" opacity="0.55"/>
          <rect x="216" y="184" width="136" height="8" rx="4" fill="var(--mn-color-on-surface)" opacity="0.62"/>
          <rect x="216" y="199" width="166" height="6" rx="3" fill="var(--mn-color-on-surface-variant)" opacity="0.45"/>
          <path d="M500 189 l5 5 l-5 5" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>

          <line x1="92" y1="54" x2="152" y2="54" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="152" cy="54" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(80, 54, 1)}

          <line x1="92" y1="127" x2="170" y2="127" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="170" cy="127" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(80, 127, 2)}

          <line x1="92" y1="190" x2="168" y2="190" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="168" cy="190" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(80, 190, 3)}

          <line x1="258" y1="24" x2="258" y2="55" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="258" cy="55" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(258, 16, 4)}

          <line x1="340" y1="24" x2="340" y2="70" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="340" cy="70" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(340, 16, 5)}

          <line x1="518" y1="67" x2="588" y2="67" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="518" cy="67" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(600, 67, 6)}

          <line x1="514" y1="127" x2="588" y2="127" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="514" cy="127" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(600, 127, 7)}

          <line x1="528" y1="157" x2="588" y2="190" stroke="var(--mn-color-on-surface)" stroke-width="1.15"/>
          <circle cx="528" cy="157" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(600, 190, 8)}
        </svg>`,
        parts: [
          { num: 1, label: 'Fila', detail: '· una cosa, una acción' },
          { num: 2, label: 'Icono', detail: '· o una casilla' },
          { num: 3, label: 'Miniatura', detail: '· una foto de 56px' },
          { num: 4, label: 'Título', detail: '· en una línea' },
          { num: 5, label: 'Detalle', detail: '· una línea o dos' },
          { num: 6, label: 'Dato', detail: '· la hora o una cantidad' },
          { num: 7, label: 'Control', detail: '· uno por fila' },
          { num: 8, label: 'Separación', detail: '· en la lista con tarjetas' },
        ],
      },
      measurements: [
        { property: 'Fila', tokenOrAttr: '.mn-list-item', value: '56px', note: 'De alto. Con un detalle, 72px. Con tres líneas, 88px' },
        { property: 'Más compacta', tokenOrAttr: 'data-mn-density', value: '4px', note: 'Lo que baja en cada nivel, hasta 44px' },
        { property: 'A los lados', tokenOrAttr: 'padding-inline', value: '16px', note: 'Entre sus partes, 12px' },
        { property: 'Icono', tokenOrAttr: '.mn-list-item > svg', value: '20px' },
        { property: 'Miniatura', tokenOrAttr: '.mn-list-item-media', value: '56 × 56px', note: 'La de un vídeo, 114 × 64px' },
        { property: 'Entre tarjetas', tokenOrAttr: 'data-mn-variant="segmented"', value: '2px' },
        { property: 'Acción al deslizar', tokenOrAttr: '.mn-swipe-action', value: '72px', note: 'De ancho, como mínimo' },
      ],
      tokens: [
        { property: 'Textos', tokenOrAttr: '--mn-color-on-surface / --mn-color-on-surface-variant', value: 'título / detalle' },
        { property: 'Tarjeta', tokenOrAttr: '--mn-color-surface-container-low', value: 'color', note: 'O `surface`, con `data-mn-surface`' },
        { property: 'Elegida', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / texto', note: 'O los de `primary-container`, con `data-mn-selection-tone`' },
        { property: 'Mientras se arrastra', tokenOrAttr: '--mn-color-tertiary-container / --mn-elevation-4', value: 'fondo / sombra' },
        { property: 'Acción de borrar', tokenOrAttr: '--mn-color-error / --mn-color-on-error', value: 'fondo / texto', note: 'Las demás, los de `secondary-container`' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg / --mn-shape-xs', value: '16px / 4px', note: 'En los extremos de la lista, y entre tarjetas' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Las esquinas se abren a 12px y a 16px' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un borde por dentro' },
        { property: 'Elegida', tokenOrAttr: 'aria-selected', value: '16px', note: 'Las cuatro esquinas, y su color' },
        { property: 'Mientras se arrastra', tokenOrAttr: 'data-mn-dragging', value: '16%' },
        { property: 'Deshabilitada', tokenOrAttr: ':disabled', value: '38%' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'La elegida toma el color de selección del sistema, y cada tarjeta lleva un borde' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Entra una sola vez en una lista para elegir o con data-mn-arrows. En las demás, pasa por cada acción.' },
        { keys: '↑ / ↓', action: 'Pasa a la fila siguiente o a la anterior.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Letras', action: 'Va a la fila que empieza así.' },
        { keys: 'Enter / Espacio', action: 'Elige la fila, o hace lo que hace su botón o su enlace.' },
        { keys: 'Ctrl + A', action: 'Donde se pueden elegir varias, las elige todas o ninguna.' },
        { keys: '← / →', action: 'En una fila que se desliza, enseña las acciones de ese lado y pasa de una a otra.' },
        { keys: 'Escape', action: 'Esconde las acciones, y el foco vuelve a la fila.' },
      ],
      focus: [
        'La fila con el foco lleva un borde de 3 píxeles por dentro.',
        'Con la fila cerrada, el tabulador se salta sus acciones. Un lector de pantalla sí las encuentra, y al llegar a una la fila se abre.',
        'Cuando una fila se va, el foco pasa a la que ocupa su sitio.',
      ],
      aria: [
        { part: 'Lista para elegir', role: 'listbox y option', attributes: 'aria-selected, aria-multiselectable', state: 'Los pone la librería. El nombre va en aria-label' },
        { part: 'Lista para leer', role: 'list y listitem', attributes: '<ul> y <li>' },
        { part: 'Filas con casilla', role: 'checkbox o radio', attributes: '<label>', state: 'Se leen como cualquier casilla' },
        { part: 'Acciones escondidas', role: 'button', attributes: 'tabindex="-1"', state: 'Hasta que se ven' },
      ],
      touchAndContrast: [
        'Una fila mide 56 píxeles de alto, y nunca menos de 44. Las acciones ocupan todo el alto.',
        'Con colores forzados, la fila elegida usa el color de resaltado del sistema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, las filas se abren, se van y redondean sus esquinas sin moverse.',
      verified: [
        'En Chrome, Firefox y Safari: elegir una o varias, teclas, filas con casilla (scripts/browser-checks/choosing.ts) y deslizar con el ratón y con el teclado (scripts/browser-checks/layouts.ts).',
      ],
      considerations: [
        'Que una fila se desliza no se ve. Ofrece lo mismo en un botón o en un menú.',
        'Si algo se borra, enseña un aviso que lo pueda deshacer.',
        'Un solo control por fila: con dos, no se sabe cuál manda.',
      ],
    },
    knownIssues: [
      'Un grupo solo se abre con animación en Chrome y Edge, desde la versión 131. En los demás navegadores, de golpe.',
    ],
    captureSpecimen: 'list-standard',
    workbenchStory: 'list',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const on = <K extends keyof HTMLElementEventMap>(el: EventTarget | null, type: K, handler: (event: HTMLElementEventMap[K]) => void) => {
        if (!el) return;
        el.addEventListener(type, handler as EventListener);
        disposers.push(() => el.removeEventListener(type, handler as EventListener));
      };
      const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => root.querySelector<T>(selector);
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));

      // 1. How many people are chosen
      const people = (count: number) => copyText(`${count} ${count === 1 ? 'persona' : 'personas'}`, `${count} ${count === 1 ? 'person' : 'people'}`);
      one('[data-list-tally]')?.addEventListener('change', (event) => {
        one('[data-list-count]')!.textContent = people((event as CustomEvent<ListDetail>).detail.values.length);
      });

      // 2. Row height
      const lines = one('#cmp-list-lines-demo');
      const heights = () => all('[data-list-height]').forEach((label) => (label.textContent = `${Math.round(label.closest('.doc-cap')!.parentElement!.querySelector<HTMLElement>('.mn-list-item')!.offsetHeight)} px`));
      all<HTMLButtonElement>('[data-list-density]').forEach((button, _, group) =>
        on(button, 'click', () => {
          group.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
          lines?.style.setProperty('--mn-density', button.dataset.listDensity!);
          heights();
        }),
      );

      // 3. Rows that slide
      const inbox = one('#cmp-list-swipe-demo');
      const none = one('[data-swipe-empty]');
      if (inbox && none) {
        const rows = all('[data-list-swipe]', inbox);
        const sync = () => (none.hidden = rows.some((row) => !row.hasAttribute('data-mn-dismissed')));
        const handles = rows.map((row) => {
          const handle = enhanceSwipeReveal(row, {
            dismissible: 'both',
            onDismiss: ({ side, finished }) => {
              void finished.then(sync);
              showSnackbar(side === 'trailing' ? copyText('Mensaje borrado', 'Message deleted') : copyText('Mensaje archivado', 'Message archived'), {
                actionLabel: copyText('Deshacer', 'Undo'),
                onAction: () => {
                  handle.reset();
                  sync();
                },
              });
            },
          });
          return handle;
        });
        on(one('[data-swipe-restore]', inbox), 'click', () => {
          handles.forEach((handle) => handle.reset());
          sync();
        });
        disposers.push(...handles);
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  {
    slug: 'accordion-divider',
    title: 'Acordeón y divisores',
    category: 'Contención',
    icon: ICONS.unfoldMore,
    summary: 'Secciones que se abren y se cierran, y líneas que separan.',
    keywords: ['accordion', 'acordeon', 'details', 'summary', 'divider', 'divisor', 'inset', 'vertical', 'subheader', 'name'],
    cssModule: 'containment.min.css',
    cardPreview: `
      <div class="mn-stack" aria-hidden="true" style="gap: 6px; inline-size: min(248px, 100%); pointer-events: none">
        ${foldout('¿Cuándo llega?', 'Mañana, antes de las 14 h.', 'open')}
        ${foldout('Devoluciones', '')}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'El acordeón guarda los detalles hasta que alguien los pide. El divisor separa grupos con una línea fina.',
      introFigure: {
        preview: `
          <div class="mn-stack" style="gap: 8px; inline-size: 100%; max-inline-size: 320px; ${WHITE_FOLDOUTS}">
            ${foldout('¿Cuándo llega?', 'Mañana, entre las 9 y las 14 h.', 'name="cmp-acc-key" open')}
            ${foldout('¿Puedo cambiar la dirección?', 'Sí, hasta que salga del almacén.', 'name="cmp-acc-key"')}
            ${foldout('¿Cómo lo devuelvo?', 'Pide la recogida y pasamos a por él.', 'name="cmp-acc-key"')}
          </div>
        `,
        caption:
          'Los títulos quedan a la vista; la respuesta se abre debajo, en su sitio.',
      },
      highlights: [
        'Abre una sección cada vez, o deja varias abiertas para compararlas.',
        'La línea va de lado a lado entre grupos y con sangría dentro de cada uno.',
        'También en vertical, entre columnas o entre datos de una misma fila.',
      ],
      examples: [
        {
          id: 'cmp-acc-exclusive',
          title: 'Apertura',
          description: 'Abre otra pregunta: la anterior se cierra sola. Con «Varias», se quedan abiertas.',
          preview: `
            <div id="cmp-acc-group" class="mn-stack" style="gap: 8px; inline-size: min(520px, 100%); ${WHITE_FOLDOUTS}">
              ${foldout('¿Cuándo llega?', 'Mañana, entre las 9 y las 14 h. Te avisamos en cuanto salga a reparto.', 'name="cmp-acc-demo" open')}
              ${foldout('¿Puedo cambiar la dirección?', 'Sí, hasta que el pedido salga del almacén. Después, puedes recogerlo en la tienda.', 'name="cmp-acc-demo"')}
              ${foldout('¿Cómo lo devuelvo?', 'Tienes 30 días. Pide la recogida y pasamos a por él, sin coste.', 'name="cmp-acc-demo"')}
              <details class="mn-accordion" aria-disabled="true"><summary><span style="flex: 1 1 auto">Factura</span><span class="mn-label-medium">Tras la entrega</span></summary></details>
            </div>
          `,
          controls: optionGroup('Abiertas', 'data-acc-mode', [['one', 'De una en una'], ['many', 'Varias']]),
          code: `<!-- De una en una: mismo name -->
<details class="mn-accordion" name="help" open>
  <summary>¿Cuándo llega?</summary>
  <div class="mn-accordion-body">Mañana, entre las 9 y las 14 h.</div>
</details>
<details class="mn-accordion" name="help">
  <summary>¿Cómo lo devuelvo?</summary>
  <div class="mn-accordion-body">Tienes 30 días.</div>
</details>

<!-- Varias a la vez: sin name -->
<details class="mn-accordion">...</details>`,
        },
        {
          id: 'cmp-div-variants',
          title: 'Ancho',
          description: 'Cuanto más corta es la línea, más juntas parecen las dos filas.',
          preview: markedRow(
            [LINE, TEXT_LINE, MID_LINE].map((line, i) => marked(i + 1, slot(244, orderCard([orderRow(0), line, orderRow(1)])))),
            '26px 22px',
          ),
          code: `<!-- 1. Completo -->
<hr class="mn-divider" aria-hidden="true" />

<!-- 2. Con sangría: empieza donde el texto -->
<hr class="mn-divider" data-mn-inset="start" style="margin-inline-start: 72px" aria-hidden="true" />

<!-- 3. Centrado: 16 px a cada lado -->
<hr class="mn-divider" data-mn-inset aria-hidden="true" />`,
          legend: [
            { num: 1, label: 'Completo', detail: '· separa bloques distintos' },
            { num: 2, label: 'Con sangría', detail: '· filas con foto o icono' },
            { num: 3, label: 'Centrado', detail: '· filas de un mismo grupo' },
          ],
        },
        {
          id: 'cmp-div-orientation-thickness',
          title: 'Orientación',
          description: 'Tumbada entre filas, de pie entre datos y más gruesa entre bloques grandes.',
          preview: markedRow(
            [
              orderCard([amountRow('Productos', '70 €'), LINE, amountRow('Envío', 'Gratis'), LINE, amountRow('Total', '70 €')], '0 18px', 152),
              orderCard(
                [`<div class="mn-row" style="flex-wrap: nowrap; align-items: stretch; margin-inline: -10px">${[stat('4', 'piezas'), stat('2 kg', 'de peso'), stat('30', 'días')].join('<hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true" />')}</div>`],
                undefined,
                152,
              ),
              orderCard(
                [
                  `${blockTitle('Entrega', 'Mañana')}<span class="mn-body-small mn-text-muted">Calle del Olmo, 8</span>`,
                  '<hr class="mn-divider" aria-hidden="true" style="block-size: 6px" />',
                  `${blockTitle('Pago', '70 €')}<span class="mn-body-small mn-text-muted">Tarjeta acabada en 42</span>`,
                ],
                '0 18px',
                152,
              ),
            ].map((card, i) => marked(i + 1, slot(244, card))),
            '26px 22px',
          ),
          code: `<!-- 1. Horizontal -->
<hr class="mn-divider" aria-hidden="true" />

<!-- 2. Vertical, dentro de una fila flex -->
<hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true" />

<!-- 3. Gruesa -->
<hr class="mn-divider" style="block-size: 6px" aria-hidden="true" />`,
          legend: [
            { num: 1, label: 'Horizontal', detail: '· entre filas' },
            { num: 2, label: 'Vertical', detail: '· entre datos o columnas' },
            { num: 3, label: 'Gruesa', detail: '· entre bloques grandes' },
          ],
        },
        {
          id: 'cmp-div-subheader',
          title: 'En contexto',
          description: 'El pedido entero: líneas para ordenar lo que se lee y un acordeón para lo que se consulta.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 720px; margin-inline: auto; border-radius: 24px; background: var(--mn-color-outline-variant)">
              <div style="display: flex; flex-wrap: wrap; gap: 1px">
                <div style="flex: 1 1 320px; min-inline-size: 0; padding-block: 22px 8px; background: var(--doc-demo-card)">
                  <div class="mn-stack" style="gap: 2px; padding: 0 20px 10px"><span class="mn-headline-small">Pedido 2041</span><span class="mn-body-medium mn-text-muted">Llega mañana</span></div>
                  ${ORDER.map((_, i) => `<div style="padding: 12px 20px">${orderRow(i, { size: 52 })}</div>`).join('<hr class="mn-divider" data-mn-inset="start" aria-hidden="true" style="margin-inline-start: 84px" />')}
                </div>
                <div class="mn-stack" style="flex: 1 1 280px; min-inline-size: 0; gap: 0; background: var(--doc-demo-card)">
                  <div class="mn-stack" style="gap: 4px; padding: 22px 20px 16px">${blockTitle('Entrega', 'De 9 a 14 h')}<span class="mn-body-medium mn-text-muted">Calle del Olmo, 8</span></div>
                  ${LINE}
                  <div class="mn-stack" style="gap: 8px; padding: 16px 20px 18px">${amountRow('Productos', '70 €')}${amountRow('Envío', 'Gratis')}<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-small mn-emphasized">Total</span><span class="mn-title-large mn-emphasized">70 €</span></div></div>
                  <div class="mn-stack" style="gap: 8px; padding: 0 14px 16px; margin-block-start: auto">
                    ${foldout('Devoluciones', 'Tienes 30 días. La recogida es gratis.', 'name="cmp-acc-order"')}
                    ${foldout('Ayuda', 'Escríbenos y respondemos hoy mismo.', 'name="cmp-acc-order"')}
                  </div>
                </div>
              </div>
            </div>
          `,
          code: `<section>
  <h3>Entrega</h3>
  <p>Calle del Olmo, 8</p>
</section>
<hr class="mn-divider" aria-hidden="true" />
<section>
  <h3>Total</h3>
  <p>70 €</p>
</section>
<details class="mn-accordion" name="order">
  <summary>Devoluciones</summary>
  <div class="mn-accordion-body">Tienes 30 días.</div>
</details>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Titula con lo que hay dentro',
          caption: 'Se decide qué abrir sin tener que probar.',
          preview: guideFolds(foldout('Entrega', 'Mañana, de 9 a 14 h.', 'open') + foldout('Devoluciones', '') + foldout('Factura', '')),
        },
        {
          kind: 'dont',
          title: 'No metas uno dentro de otro',
          caption: 'Con dos niveles plegados, el contenido se pierde.',
          preview: guideFolds(foldout('Ayuda', foldout('Entrega', foldout('Horario', ''), 'open'), 'open')),
        },
        {
          kind: 'do',
          title: 'Deja fuera lo importante',
          caption: 'El total se ve siempre; el acordeón solo guarda el detalle.',
          preview: guideFolds(
            `<div class="mn-row mn-justify-between" style="align-items: baseline; padding: 4px 6px 6px"><span class="mn-title-medium mn-emphasized">Total</span><span class="mn-title-large mn-emphasized">70 €</span></div>${foldout('Ver el desglose', '')}${foldout('Devoluciones', '')}`,
          ),
        },
        {
          kind: 'dont',
          title: 'No escondas lo imprescindible',
          caption: 'Quien no abra la sección no sabrá cuánto va a pagar.',
          preview: guideFolds(foldout('Importe', '') + foldout('Entrega', '') + foldout('Devoluciones', '')),
        },
        {
          kind: 'do',
          title: 'Separa grupos, no filas',
          caption: 'Una línea entre bloques ordena más que una en cada fila.',
          preview: guideCard(`${orderRow(0)}${orderRow(1)}${LINE}<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-small mn-emphasized">Total</span><span class="mn-title-medium mn-emphasized">52 €</span></div>`),
        },
        {
          kind: 'caution',
          title: 'Cuidado con tanta línea',
          caption: 'Si todo está separado, nada parece ir junto.',
          preview: guideCard(`${LINE}${orderRow(0)}${LINE}${orderRow(1)}${LINE}<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-small mn-emphasized">Total</span><span class="mn-title-medium mn-emphasized">52 €</span></div>${LINE}`),
        },
      ],
    },
    develop: {
      intro: 'No hace falta JavaScript: el acordeón es un <details> del navegador y el divisor, un <hr>.',
      usageTabs: [
        {
          label: 'Acordeón',
          lang: 'HTML',
          code: `<!-- Con el mismo name, al abrir una se cierra la otra -->
<details class="mn-accordion" name="help" open>
  <summary>¿Cuándo llega?</summary>
  <div class="mn-accordion-body">Mañana, entre las 9 y las 14 h.</div>
</details>
<details class="mn-accordion" name="help">
  <summary>¿Cómo lo devuelvo?</summary>
  <div class="mn-accordion-body">Tienes 30 días.</div>
</details>`,
        },
        {
          label: 'Divisor',
          lang: 'HTML',
          code: `<p>Envío: gratis</p>
<hr class="mn-divider" aria-hidden="true" />
<p>Total: 70 €</p>`,
        },
      ],
      examples: [
        {
          title: 'Saber cuál se abre',
          description: 'El navegador lanza `toggle` en cada sección, cuando ya se ha abierto o cerrado.',
          lang: 'TS',
          code: `const sections = document.querySelectorAll<HTMLDetailsElement>('.mn-accordion');

sections.forEach((section) => {
  section.addEventListener('toggle', () => {
    if (section.open) console.log(section.querySelector('summary')?.textContent);
  });
});`,
        },
        {
          title: 'Una sección que aún no se abre',
          description: 'Se ve apagada, y no se abre con un clic ni con el teclado.',
          lang: 'HTML',
          code: `<details class="mn-accordion" aria-disabled="true">
  <summary>Factura</summary>
</details>`,
        },
        {
          title: 'Entre dos datos',
          description: 'La línea de pie toma la altura de la fila, que tiene que ser flex.',
          lang: 'HTML',
          code: `<div style="display: flex; gap: 12px">
  <span>4 piezas</span>
  <hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true" />
  <span>2 kg</span>
</div>`,
        },
      ],
      attributes: [
        { name: '.mn-accordion', type: 'clase', description: 'Un <details>: su <summary> es el título, que siempre se ve.' },
        { name: '.mn-accordion-body', type: 'clase', description: 'Lo que se abre debajo del título.' },
        { name: 'name', type: 'texto', description: 'En .mn-accordion. Entre varios con el mismo, solo queda uno abierto.' },
        { name: 'open', type: 'booleano', description: 'En .mn-accordion. Abierto desde el principio.' },
        { name: 'aria-disabled', type: '"true"', description: 'En .mn-accordion. Se ve apagado y no se abre.' },
        { name: '.mn-divider', type: 'clase', description: 'Una línea fina, en un <hr>.' },
        { name: 'data-mn-inset', type: 'booleano | "start"', description: 'En .mn-divider. Deja 16 píxeles a cada lado, o solo al principio.' },
        { name: 'data-mn-orientation', type: '"vertical"', description: 'En .mn-divider. De pie, tan alta como la fila en la que está.' },
      ],
      events: [
        { name: 'toggle', type: 'ToggleEvent', description: 'En cada <details>. Se ha abierto o cerrado: `newState` dice cómo ha quedado. No sube por la página.' },
      ],
      notes: ['Si cargas los estilos por partes, los dos están en `containment.min.css`.'],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un acordeón y de los divisores',
        caption: 'Un acordeón abierto, una línea entre filas y otra entre botones.',
        markup: `<svg viewBox="0 8 680 236" role="img" aria-label="Partes de un acordeón abierto y de los divisores">
          <rect x="160" y="24" width="360" height="122" rx="16" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.4"/>
          <rect x="180" y="45" width="168" height="8" rx="4" fill="var(--mn-color-on-surface)" opacity="0.65"/>
          <path d="M492 52 l5 -5 l5 5" fill="none" stroke="var(--mn-color-on-surface)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="180" y="84" width="248" height="7" rx="3.5" fill="var(--mn-color-on-surface-variant)" opacity="0.45"/>
          <rect x="180" y="101" width="196" height="7" rx="3.5" fill="var(--mn-color-on-surface-variant)" opacity="0.45"/>
          <rect x="180" y="118" width="136" height="7" rx="3.5" fill="var(--mn-color-on-surface-variant)" opacity="0.45"/>

          <rect x="160" y="166" width="270" height="62" rx="14" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <rect x="176" y="178" width="96" height="7" rx="3.5" fill="var(--mn-color-on-surface)" opacity="0.5"/>
          <line x1="176" y1="197" x2="414" y2="197" stroke="var(--mn-color-outline-variant)" stroke-width="2"/>
          <rect x="176" y="209" width="132" height="7" rx="3.5" fill="var(--mn-color-on-surface)" opacity="0.5"/>

          <rect x="444" y="166" width="76" height="62" rx="14" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <rect x="457" y="190" width="14" height="14" rx="4" fill="var(--mn-color-on-surface)" opacity="0.45"/>
          <line x1="482" y1="181" x2="482" y2="213" stroke="var(--mn-color-outline-variant)" stroke-width="2"/>
          <rect x="493" y="190" width="14" height="14" rx="4" fill="var(--mn-color-on-surface)" opacity="0.45"/>

          <g stroke="var(--mn-color-on-surface)" stroke-width="1.15"><path d="M100 104H160M100 49H180M100 197H176M505 49H580M428 88H580M482 197H580"/></g>
          ${svgCallout(88, 104, 1)}${svgCallout(88, 49, 2)}${svgCallout(592, 49, 3)}${svgCallout(592, 88, 4)}${svgCallout(88, 197, 5)}${svgCallout(592, 197, 6)}
        </svg>`,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· sus esquinas se abren con él' },
          { num: 2, label: 'Título', detail: '· siempre a la vista' },
          { num: 3, label: 'Flecha', detail: '· se da la vuelta al abrirlo' },
          { num: 4, label: 'Cuerpo', detail: '· lo que se abre' },
          { num: 5, label: 'Línea tumbada', detail: '· entre filas o bloques' },
          { num: 6, label: 'Línea de pie', detail: '· entre datos' },
        ],
      },
      measurements: [
        { property: 'Título', tokenOrAttr: '.mn-accordion > summary', value: '48px', note: 'De alto, como mínimo. Con 20px a los lados' },
        { property: 'Cuerpo', tokenOrAttr: '.mn-accordion-body', value: '20px', note: 'A los lados. Debajo, 16px' },
        { property: 'Entre sus partes', tokenOrAttr: 'gap', value: '12px', note: 'Si el título lleva un icono o un dato' },
        { property: 'Línea', tokenOrAttr: '.mn-divider', value: '1px', note: 'Más gruesa, con `block-size`' },
        { property: 'Con sangría', tokenOrAttr: 'data-mn-inset', value: '16px', note: 'A cada lado. Con `start`, solo al principio' },
      ],
      tokens: [
        { property: 'Acordeón', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-outline-variant', value: 'fondo / borde' },
        { property: 'Textos', tokenOrAttr: '--mn-color-on-surface / --mn-color-on-surface-variant', value: 'título / cuerpo' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-md / --mn-shape-lg', value: '12px / 16px', note: 'Cerrado y abierto' },
        { property: 'Línea', tokenOrAttr: '--mn-color-outline-variant', value: 'color', note: 'Solo es decoración: no llega a un contraste de 3:1' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un borde por dentro del título' },
        { property: 'Abierto', tokenOrAttr: '[open]', value: '16px', note: 'Las esquinas. El cuerpo se despliega' },
        { property: 'Deshabilitado', tokenOrAttr: '[aria-disabled="true"]', value: '38%', note: 'No se abre' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En el acordeón y en las líneas' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por cada título, y por lo que hay dentro de una sección abierta.' },
        { keys: 'Enter / Espacio', action: 'Abre o cierra la sección.' },
      ],
      focus: [
        'El título con el foco lleva un borde de 3 píxeles por dentro.',
        'Los divisores no reciben el foco.',
      ],
      aria: [
        { part: 'Sección', role: 'group', attributes: '<details>', state: 'El navegador dice si está abierta o cerrada' },
        { part: 'Divisor', role: 'separator', attributes: '<hr>', state: 'Con aria-hidden="true", si solo es decoración' },
      ],
      touchAndContrast: [
        'El título se pulsa entero, y mide 48 píxeles de alto o más.',
        'Con colores forzados, las líneas usan el color del texto del sistema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, las secciones se abren sin moverse.',
      verified: [
        'En Chrome, Firefox y Safari: abrir con el ratón y con el teclado, una sola abierta y saltar la que está apagada (scripts/browser-checks/layouts.ts).',
        'Nombres y contraste, con axe, en claro, en oscuro y con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'No pongas botones en el título: al pulsarlos, la sección también se abriría.',
        'Pon aria-hidden="true" en las líneas que solo decoran, o un lector de pantalla las leerá una por una.',
      ],
    },
    knownIssues: [
      'La altura solo se anima en Chrome y Edge, desde la versión 131. En los demás navegadores, la sección se abre de golpe.',
      'Firefox cierra las demás secciones con el mismo `name` desde la versión 130.',
    ],
    captureSpecimen: 'accordion-open',
    workbenchStory: 'accordion',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const group = container.querySelector<HTMLElement>('#cmp-acc-group');
      const modes = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-acc-mode]'));
      if (!group) return;
      const panels = Array.from(group.querySelectorAll<HTMLDetailsElement>('details'));
      const setMode = (event: Event) => {
        const chosen = event.currentTarget as HTMLButtonElement;
        const single = chosen.dataset.accMode === 'one';
        modes.forEach((button) => button.setAttribute('aria-pressed', String(button === chosen)));
        // Back to one at a time: the first open section stays
        if (single) panels.filter((panel) => panel.open).slice(1).forEach((panel) => (panel.open = false));
        panels.forEach((panel) => panel.setAttribute('name', single ? 'cmp-acc-demo' : ''));
      };
      modes.forEach((button) => button.addEventListener('click', setMode));
      return () => modes.forEach((button) => button.removeEventListener('click', setMode));
    },
  },
];
