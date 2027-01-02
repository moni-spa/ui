/** Menus, sliders, and date and time pickers. */

import {
  civilDate,
  type DatePickerDetail,
  type DatePickerHandle,
  type DatePickerOptions,
  enhanceContextMenu,
  enhanceDatePicker,
  enhanceMenu,
  enhanceSeekbar,
  enhanceSlider,
  enhanceTimePicker,
  positionAnchored,
  showSnackbar,
  type TimePickerDetail,
  type TimePickerHandle,
  toIsoDate,
} from '../../../../packages/core/src/index.ts';
import type { MoniScrollFieldElement } from '../../../../packages/elements/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, appCard, filling, iconBtn, marked, markedRow, marker, mediaRow, optionGroup, photoBlock, sizeLadder, slot, snackAt, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

const ICON_CALENDAR =
  'M5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Zm0-2h14V10H5v10Z';
const ICON_MORE_VERT =
  'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm0 6a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z';
const ICON_KEYBOARD =
  'M4 6h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm2 3v2h2V9H6Zm4 0v2h2V9h-2Zm4 0v2h2V9h-2Zm4 0v2h2V9h-2ZM6 13v2h2v-2H6Zm4 0v2h8v-2h-8Z';
const NOW = new Date();
const TODAY = civilDate(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
const addDays = (date: Date, days: number): Date => civilDate(date.getFullYear(), date.getMonth(), date.getDate() + days);
/** That day of this month, or of the next one if it is almost gone. */
const upcoming = (day: number): Date => civilDate(TODAY.getFullYear(), TODAY.getMonth() + (TODAY.getDate() + 2 > day ? 1 : 0), day);

/** Headline of a calendar in a dialog: what it is for and, in large type, the chosen date. */
const dateHeadline = (label: string, date = ''): string => `<div class="mn-date-picker-headline"><span>${label}</span><output>${date}</output></div>`;

function isEnglishDoc(): boolean {
  return (document.documentElement.lang || '').toLowerCase().startsWith('en');
}

/* Photo album: the menu changes the photo it belongs to */

const ICON_FLIP =
  'M15 21h2v-2h-2v2zm4-12h2V7h-2v2zM3 5v14c0 1.1.9 2 2 2h4v-2H5V5h4V3H5c-1.1 0-2 .9-2 2zm16-2v2h2c0-1.1-.9-2-2-2zm-8 20h2V1h-2v22zm8-6h2v-2h-2v2zM15 5h2V3h-2v2zm4 8h2v-2h-2v2zm0 8c1.1 0 2-.9 2-2h-2v2z';
const ICON_BLACK_WHITE = 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16l-7-8v8H5l7-8V5h7v14z';

interface MenuEntry {
  path?: string;
  note?: string;
  /** Text or glyph at the end: a shortcut, an arrow. */
  end?: string;
  role?: 'menuitemcheckbox' | 'menuitemradio';
  on?: boolean;
  attrs?: string;
}

const menuItem = (label: string, o: MenuEntry = {}): string =>
  `<button type="button" class="mn-menu-item" role="${o.role ?? 'menuitem'}"${o.role ? ` aria-checked="${Boolean(o.on)}"` : o.on ? ' aria-selected="true"' : ''}${o.attrs ? ` ${o.attrs}` : ''}>${o.path ? icon(o.path, 20) : ''}${o.note ? `<span><span style="display: block">${label}</span><span class="mn-menu-item-supporting">${o.note}</span></span>` : `<span>${label}</span>`}${o.end ? `<span class="mn-menu-item-trailing">${o.end}</span>` : ''}</button>`;

interface MenuOptions {
  label: string;
  width?: number;
  vibrant?: boolean;
  /** Groups split by a line instead of a gap. */
  line?: boolean;
  /** Opens from a button; without it the menu stays in the page. */
  popover?: 'bottom-start' | 'bottom-end';
  still?: boolean;
  attrs?: string;
  style?: string;
}

const menuBox = (groups: readonly (readonly string[])[], o: MenuOptions): string => {
  const body = groups.length === 1 ? groups[0]!.join('') : o.line ? groups.map((group) => group.join('')).join('<hr class="mn-menu-divider" />') : groups.map((group) => `<div class="mn-menu-group" role="group">${group.join('')}</div>`).join('');
  const place = o.popover ? ` popover="auto" data-mn-placement="${o.popover}" style="inline-size: ${o.width ?? 220}px"` : ` data-mn-open style="position: static; inline-size: ${o.width ?? 220}px; max-inline-size: 100%; max-block-size: none; margin: 0; ${o.vibrant ? '' : '--_bg: light-dark(var(--mn-color-surface-container-low), var(--mn-color-surface-container-high)); '}${o.style ?? ''}"`;
  return `<div class="mn-menu" data-mn-manual${o.still ? ' inert' : ' data-menu-live'} role="menu" aria-label="${o.label}"${o.vibrant ? ' data-mn-variant="vibrant"' : ''}${place}${o.attrs ? ` ${o.attrs}` : ''}>${body}</div>`;
};

/** What can be done with a photo; every entry shows on the photo itself. */
const DO_STAR = menuItem('Favorita', { path: ICONS.star, role: 'menuitemcheckbox', attrs: 'data-menu-do="star"' });
const DO_GRAY = menuItem('Blanco y negro', { path: ICON_BLACK_WHITE, role: 'menuitemcheckbox', attrs: 'data-menu-do="gray"' });
const DO_FLIP = menuItem('Voltear', { path: ICON_FLIP, role: 'menuitemcheckbox', attrs: 'data-menu-do="flip"' });
const DO_DELETE = menuItem('Eliminar', { path: ICONS.delete, attrs: 'data-menu-do="gone"' });

const livePhoto = (photo: MediaKey, height: number, opts: { radius?: number; eager?: boolean } = {}): string => `
  <div data-menu-image style="position: relative; overflow: hidden; block-size: ${height}px; border-radius: ${opts.radius ?? 16}px; background: var(--mn-color-surface-container-highest)">${mediaImg(photo, '', { eager: opts.eager })}<span data-menu-star aria-hidden="true">${icon(ICONS.star, 18)}</span><div data-menu-gone><span class="mn-title-small">Foto eliminada</span><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-menu-undo>Deshacer</button></div></div>`;

/** Caption of a photo with the button that opens its menu. */
const photoCaption = (title: string, meta: string, button: string): string =>
  `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap; padding: 8px 4px 8px 12px"><span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-medium mn-emphasized mn-truncate">${title}</span><span class="mn-body-small mn-text-muted mn-truncate">${meta}</span></span>${button}</div>`;

const menuPhotoCard = (photo: MediaKey, title: string, meta: string, id: string, menu: string): string => `
  <div data-menu-photo style="inline-size: 100%">
    <div class="doc-mini-app" style="max-inline-size: none; border-radius: 24px; background: var(--doc-demo-card)"><div style="padding: 8px 8px 0">${livePhoto(photo, 196)}${photoCaption(title, meta, iconBtn('Más acciones', ICON_MORE_VERT, { attrs: `id="${id}-trigger" popovertarget="${id}" aria-haspopup="menu"` }))}</div></div>
    ${menu}
  </div>`;

interface AlbumPhoto {
  photo: MediaKey;
  name: string;
  place: string;
  date: string;
  /** Position from oldest to newest. */
  age: number;
}
const ALBUM: readonly AlbumPhoto[] = [
  { photo: 'coastalSunset', name: 'Atardecer', place: 'La costa', date: '18 jun', age: 4 },
  { photo: 'pineLake', name: 'Lago', place: 'El valle', date: '14 jun', age: 3 },
  { photo: 'alpineCamp', name: 'Campamento', place: 'El refugio', date: '12 jun', age: 2 },
  { photo: 'mountainDawn', name: 'Cumbre', place: 'La montaña', date: '9 jun', age: 1 },
];

/** Photo with its menu open, for the guides (still picture). */
const menuScene = (menu: string, photo: MediaKey = 'pineLake'): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center"><div class="doc-mini-app" style="position: relative; max-inline-size: 328px; block-size: 252px; border-radius: 22px">${mediaImg(photo, '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}<div style="position: absolute; inset-block: 12px; inset-inline-end: 12px; display: flex; flex-direction: column; justify-content: center">${menu}</div></div></div>`;

/* Photo editor: every slider changes the photo beside it */

interface SlideOptions {
  mode?: 'standard' | 'centered' | 'range';
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  start?: number;
  end?: number;
  ticks?: boolean;
  vertical?: boolean;
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  color?: 'secondary' | 'tertiary' | 'error';
  off?: boolean;
  /** What it changes in the photo of its card (`--sl-<key>`). */
  key?: string;
  /** How its value reads. */
  unit?: '%' | 'signed' | 'px';
  attrs?: string;
}

/** Slider whose settings travel with it; the mount turns it on. */
const slide = (label: string, o: SlideOptions = {}): string => {
  const { size, color, attrs, ...setup } = o;
  return `<div class="mn-slider" data-mn-manual data-sl='${JSON.stringify(setup)}' data-mn-size="${size ?? 's'}"${color ? ` data-mn-color="${color}"` : ''} aria-label="${label}"${attrs ? ` ${attrs}` : ''}></div>`;
};

/** Slider with its name and its value on top. */
const slideField = (label: string, o: SlideOptions = {}, n?: number): string =>
  `<div data-sl-field class="mn-stack" style="gap: 0"><div class="mn-row mn-justify-between" style="flex-wrap: nowrap"><span class="mn-row" style="gap: 10px; flex-wrap: nowrap; align-items: center">${marker(n)}<span class="mn-label-large">${label}</span></span><span class="mn-label-large mn-text-muted mn-tabular-nums" data-sl-out></span></div>${slide(label, o)}</div>`;

const editPhoto = (photo: MediaKey, height: string, opts: { radius?: number; eager?: boolean } = {}): string =>
  `<div data-sl-image style="position: relative; overflow: hidden; block-size: ${height}; border-radius: ${opts.radius ?? 0}px">${mediaImg(photo, '', { eager: opts.eager, style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}</div>`;

/** Editor for the guides (still picture). */
const editScene = (controls: string, photo: MediaKey = 'coastalSunset'): string =>
  `<div aria-hidden="true" inert data-sl-photo style="inline-size: 100%; display: grid; justify-items: center"><div class="doc-mini-app" style="max-inline-size: 328px; block-size: 268px; border-radius: 22px; background: var(--doc-demo-card)">${editPhoto(photo, '112px')}<div class="mn-stack" style="flex: 1 1 auto; justify-content: center; gap: 4px; padding: 10px 20px 12px">${controls}</div></div></div>`;

/* A trip: every date and time belongs to it */

/** A date field, as a page writes it. */
const dateField = (label: string, id: string, attrs = ''): string =>
  `<div class="mn-date-field" style="inline-size: 100%"${attrs ? ` ${attrs}` : ''}><div class="mn-field" data-mn-variant="filled"><div class="mn-field-box"><input id="${id}" type="date" class="mn-field-input" /><label class="mn-field-label" for="${id}">${label}</label></div></div></div>`;

/** The same one in a picture: nothing looks after it. */
const stillDateField = (label: string, date: string): string =>
  `<div class="mn-field" data-mn-variant="filled" data-mn-manual><div class="mn-field-box"><input class="mn-field-input mn-tabular-nums" value="${date}" placeholder=" " aria-label="${label}" /><span class="mn-field-label">${label}</span><button type="button" class="mn-button mn-icon-button" data-mn-size="s" aria-label="Elegir la fecha">${icon(ICON_CALENDAR, 24)}</button></div></div>`;

/** Calendar with the date in large type and its buttons. In a range, it counts the nights. */
const dateDialog = (id: string, label: string, range = false): string =>
  `<div class="mn-date-picker" id="${id}" data-mn-manual data-mn-confirm${range ? ' data-mn-mode="range"' : ''}>${dateHeadline(label)}${range ? '<div class="mn-date-picker-actions" style="align-items: center"><span class="mn-label-large mn-text-muted mn-tabular-nums" data-pk-nights style="margin-inline: 12px auto"></span></div>' : ''}</div>`;

/** Clock with its buttons. */
const clock = (time: string, is24h: boolean): string =>
  `<div class="mn-time-picker" data-mn-manual data-mn-confirm data-mn-value="${time}"${is24h ? ' data-mn-is-24h' : ''} data-pk-clock></div>`;

/** Row that opens the dialog of a date or of a time, and shows what was accepted. */
const whenRow = (dialog: string, glyph: string, label: string): string =>
  `<button type="button" class="mn-list-item" commandfor="${dialog}" command="show-modal" aria-haspopup="dialog">${icon(glyph, 24)}<span class="mn-list-item-body"><span class="mn-list-item-headline">${label}</span></span><span class="mn-list-item-trailing mn-label-large mn-tabular-nums" id="${dialog}-out"></span></button>`;

const wheel = (label: string, items: readonly string[], index: number, o: { loop?: boolean; attrs?: string } = {}): string =>
  `<mn-scroll-field items="${items.join(',')}" value="${items[index]}" loop="${o.loop ?? false}" label="${label}"${o.attrs ? ` ${o.attrs}` : ''}></mn-scroll-field>`;

const numbers = (from: number, to: number, step = 1, digits = 1): string[] =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => String(from + i * step).padStart(digits, '0'));

const textButton = (label: string, attrs: string, variant = 'text'): string =>
  `<button type="button" class="mn-button" data-mn-variant="${variant}" data-mn-size="s" ${attrs}>${label}</button>`;

/** Card with wheels in the middle and its buttons at the bottom. */
const wheelCard = (title: string, meta: string, wheels: string, foot: string, attrs = ''): string =>
  `<div class="doc-mini-app"${attrs ? ` ${attrs}` : ''} style="flex: 1 1 auto; inline-size: 100%; border-radius: 26px; background: var(--mn-color-surface-container-high)"><div class="mn-stack" style="gap: 2px; padding: 18px 22px 6px"><span class="mn-title-large">${title}</span><span class="mn-body-medium mn-text-muted">${meta}</span></div><div style="flex: 1 1 auto; display: grid; place-items: center; padding: 10px 16px">${wheels}</div><div class="mn-row" style="gap: 6px; flex-wrap: nowrap; align-items: center; justify-content: flex-end; padding: 8px 16px 14px 22px">${foot}</div></div>`;

const cameraWheel = (n: number, label: string, items: readonly string[], index: number, width: number, attrs: string): string =>
  `<div class="mn-stack" style="gap: 8px; align-items: center; min-inline-size: 0"><div class="doc-sf-exp">${wheel(label, items, index, { attrs: `${attrs} style="min-inline-size: ${width}px"` })}</div>${marker(n)}</div>`;

/** Dialog of the guides (still picture, cut at the bottom like a screen). */
const dateScene = (body: string, overlay = ''): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center"><div class="doc-mini-app" style="position: relative; max-inline-size: 304px; block-size: 286px; border-radius: 26px; background: var(--mn-color-surface-container-high)">${body}${overlay}</div></div>`;

/** Budget wheel of the guides (still picture). */
const wheelScene = (values: readonly string[]): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center"><div style="display: grid; inline-size: 100%; max-inline-size: 304px; block-size: 286px">${wheelCard('Presupuesto', 'Por noche, en euros', wheel('Presupuesto', values, Math.floor(values.length / 2), { attrs: 'data-mn-digits="3"' }), `${textButton('Cancelar', '')}${textButton('Aceptar', '')}`)}</div></div>`;

const stillCalendar = (days: 'far' | 'busy' | 'open', headline = ''): string =>
  `<div class="mn-date-picker" data-mn-manual data-pk-still="${days}" style="--_cell: 40px; inline-size: 304px; border-radius: 0; box-shadow: none">${headline}</div>`;

export const SHARD_14_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'menus',
    title: 'Menús',
    category: 'Selección',
    icon: ICONS.menu,
    summary: 'Listas que se abren sobre la pantalla con las acciones u opciones de algo.',
    keywords: ['menu', 'menus', 'popover', 'context-menu', 'menu contextual', 'clic derecho', 'right click', 'shift+f10', 'enhanceMenu', 'enhanceContextMenu', 'menuitemcheckbox', 'menuitemradio', 'vibrant', 'vibrante', 'menu-gap', 'densidad', 'submenu'],
    cssModule: 'overlays.min.css',
    cardPreview: `<div aria-hidden="true">${menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Favorita', { path: ICONS.star, on: true })], [menuItem('Eliminar', { path: ICONS.delete })]], { label: 'Acciones', width: 184, still: true })}</div>`,
    heroPreview: '',
    overview: {
      introLead: 'Un menú guarda las acciones que no caben a la vista. Se abre donde se toca y se cierra al elegir.',
      introFigure: {
        preview: `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center"><div class="doc-mini-app" style="position: relative; max-inline-size: 328px; block-size: 316px; border-radius: 24px">${mediaImg('pineLake', '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}<div class="mn-stack" style="position: absolute; inset: 14px 14px auto auto; gap: 8px; align-items: flex-end"><span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICON_MORE_VERT, 24)}</span>${menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Descargar', { path: ICONS.download }), menuItem('Favorita', { path: ICONS.star, on: true })], [menuItem('Eliminar', { path: ICONS.delete })]], { label: 'Acciones', width: 212, still: true })}</div></div></div>`,
        caption: 'El menú nace junto a su botón y deja aparte lo que no tiene vuelta atrás.',
      },
      highlights: [
        'Se abre junto al botón que lo llama y nunca se sale de la pantalla.',
        'Los grupos se separan con un hueco o con una línea.',
        'Puede marcar opciones: una sola o varias a la vez.',
        'También se abre con el botón derecho, justo donde apuntas.',
      ],
      examples: [
        {
          id: 'mn-prueba',
          title: 'Pruébalo',
          description: 'Abre el menú de cada foto: lo que elijas se ve en ella al momento.',
          preview: markedRow(
            [
              slot(364, menuPhotoCard('pineLake', 'Lago de los pinos', '14 de junio', 'cmp-mn-standard', menuBox([[DO_STAR, DO_GRAY, DO_FLIP], [DO_DELETE]], { label: 'Acciones de la foto', popover: 'bottom-end', attrs: 'id="cmp-mn-standard"' }))),
              slot(364, menuPhotoCard('coastalSunset', 'Atardecer en la costa', '18 de junio', 'cmp-mn-vibrant', menuBox([[DO_STAR, DO_GRAY, DO_FLIP], [DO_DELETE]], { label: 'Acciones de la foto', vibrant: true, popover: 'bottom-end', attrs: 'id="cmp-mn-vibrant"' }))),
            ].map((card, i) => marked(i + 1, card)),
            '28px',
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· discreto, para el día a día' },
            { num: 2, label: 'Vibrante', detail: '· con color, para lucirse más' },
          ],
          code: `<button type="button" class="mn-button mn-icon-button" popovertarget="photo-menu" aria-haspopup="menu" aria-label="Más acciones">...</button>

<div class="mn-menu" id="photo-menu" data-mn-placement="bottom-end" popover="auto" role="menu">
  <div class="mn-menu-group" role="group">
    <button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="false"><svg>...</svg> Favorita</button>
  </div>
  <div class="mn-menu-group" role="group">
    <button type="button" class="mn-menu-item" role="menuitem"><svg>...</svg> Eliminar</button>
  </div>
</div>

<!-- Vibrante -->
<div class="mn-menu" data-mn-variant="vibrant" popover="auto" role="menu">...</div>`,
        },
        {
          id: 'mn-grupos',
          title: 'Grupos',
          description: 'Dos maneras de apartar lo que no va junto.',
          preview: markedRow(
            [false, true].map((line, i) =>
              marked(i + 1, menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Descargar', { path: ICONS.download }), menuItem('Copiar enlace', { path: ICONS.link })], [menuItem('Eliminar', { path: ICONS.delete })]], { label: 'Acciones', width: 240, line, still: true })),
            ),
            '28px 56px',
          ),
          legend: [
            { num: 1, label: 'Hueco', detail: '· cada grupo es su propia tarjeta' },
            { num: 2, label: 'Línea', detail: '· todo en la misma tarjeta' },
          ],
          code: `<!-- Hueco -->
<div class="mn-menu" role="menu">
  <div class="mn-menu-group" role="group">...</div>
  <div class="mn-menu-group" role="group">...</div>
</div>

<!-- Línea -->
<div class="mn-menu" role="menu">
  <button type="button" class="mn-menu-item" role="menuitem">Copiar enlace</button>
  <hr class="mn-menu-divider" />
  <button type="button" class="mn-menu-item" role="menuitem">Eliminar</button>
</div>`,
        },
        {
          id: 'mn-contenido',
          title: 'Contenido',
          description: 'Un icono acelera la lectura; una segunda línea explica lo que no se adivina.',
          preview: markedRow(
            [
              menuBox([[menuItem('Renombrar'), menuItem('Duplicar'), menuItem('Ver detalles')]], { label: 'Solo texto', width: 208, still: true }),
              menuBox([[menuItem('Copiar', { path: ICONS.copy, end: 'Ctrl C' }), menuItem('Voltear', { path: ICON_FLIP, end: 'V' }), menuItem('Descargar', { path: ICONS.download, end: 'Ctrl S' })]], { label: 'Con atajos', width: 232, still: true }),
              menuBox([[menuItem('Original', { path: ICONS.image, note: 'Pesa 8 MB' }), menuItem('Para compartir', { path: ICONS.send, note: 'Pesa 1 MB' })]], { label: 'Con explicación', width: 232, still: true }),
            ].map((menu, i) => marked(i + 1, menu)),
            '28px 32px',
          ),
          legend: [
            { num: 1, label: 'Solo texto', detail: '· para listas cortas' },
            { num: 2, label: 'Icono y atajo', detail: '· para lo que se repite mucho' },
            { num: 3, label: 'Segunda línea', detail: '· aclara la diferencia' },
          ],
          code: `<button type="button" class="mn-menu-item" role="menuitem">
  <svg>...</svg>
  <span>Copiar</span>
  <span class="mn-menu-item-trailing">Ctrl C</span>
</button>

<button type="button" class="mn-menu-item" role="menuitem">
  <svg>...</svg>
  <span>Original <span class="mn-menu-item-supporting">Pesa 8 MB</span></span>
</button>`,
        },
        {
          id: 'mn-seleccionables',
          title: 'Selección',
          description: 'Un menú también puede guardar opciones: aquí ordenan y completan el álbum.',
          preview: `<div id="cmp-mn-album" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 28px 32px; inline-size: 100%">
            <div class="doc-pair">${marked(1, menuBox([[menuItem('Nombre', { role: 'menuitemcheckbox', on: true, attrs: 'data-menu-show="name"' }), menuItem('Lugar', { role: 'menuitemcheckbox', on: true, attrs: 'data-menu-show="place"' }), menuItem('Fecha', { role: 'menuitemcheckbox', attrs: 'data-menu-show="date"' })]], { label: 'Mostrar', width: 176 }))}
            ${marked(2, menuBox([[menuItem('Más recientes', { role: 'menuitemradio', on: true, attrs: 'data-menu-sort="new"' }), menuItem('Más antiguas', { role: 'menuitemradio', attrs: 'data-menu-sort="old"' }), menuItem('Por nombre', { role: 'menuitemradio', attrs: 'data-menu-sort="name"' })]], { label: 'Ordenar', width: 176 }))}</div>
            ${slot(352, appCard(`<div data-menu-grid style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">${ALBUM.map((shot) => `<div data-menu-age="${shot.age}" class="mn-stack" style="gap: 6px; min-block-size: 146px">${photoBlock(shot.photo, 88, { radius: 14 })}<span class="mn-stack" style="gap: 0; min-inline-size: 0"><span class="mn-title-small mn-emphasized" data-menu-line="name">${shot.name}</span><span class="mn-body-small mn-text-muted" data-menu-line="place">${shot.place}</span><span class="mn-body-small mn-text-muted" data-menu-line="date" hidden>${shot.date}</span></span></div>`).join('')}</div>`, { width: 352, padding: '14px' }))}
          </div>`,
          legend: [
            { num: 1, label: 'Varias', detail: '· qué se lee en cada foto' },
            { num: 2, label: 'Una sola', detail: '· en qué orden van' },
          ],
          code: `<!-- Varias -->
<button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="true">Lugar</button>
<button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="false">Fecha</button>

<!-- Una sola -->
<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">Más recientes</button>
<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">Más antiguas</button>

<script type="module">
  menu.addEventListener('change', (event) => {
    console.log(event.detail.item, event.detail.checked);
  });
</script>`,
        },
        {
          id: 'mn-submenu',
          title: 'Submenú',
          description: 'Las entradas con flecha abren otro menú al lado, sin tapar el primero.',
          preview: `<div id="cmp-mn-cascade" data-look="natural" class="mn-row" style="gap: 24px 8px; align-items: flex-start; justify-content: center; inline-size: 100%">
            <div style="inline-size: 280px; max-inline-size: 100%; margin-inline-end: 20px">${appCard(`<div data-menu-image style="overflow: hidden; block-size: 176px; border-radius: 14px">${mediaImg('mountainDawn', '', {})}</div><span class="mn-stack" style="gap: 1px; padding: 0 6px 4px"><span class="mn-title-medium mn-emphasized">Cumbre al alba</span>${([['north', 'En Viaje al norte'], ['family', 'En Familia'], ['wall', 'En Fondos de pantalla']] as const).map(([key, text], i) => `<span class="mn-body-small mn-text-muted" data-menu-album="${key}"${i ? ' hidden' : ''}>${text}</span>`).join('')}</span>`, { width: 280, padding: '8px', gap: 10 })}</div>
            ${menuBox([[menuItem('Mover a', { path: ICONS.folder, end: icon(ICONS.chevronRight, 20), attrs: 'data-menu-opens="move" data-menu-here aria-expanded="true"' }), menuItem('Aspecto', { path: ICONS.palette, end: icon(ICONS.chevronRight, 20), attrs: 'data-menu-opens="look" aria-expanded="false"' })]], { label: 'Acciones de la foto', width: 200 })}
            <div data-menu-sub="move">${menuBox([(['Viaje al norte', 'Familia', 'Fondos de pantalla'] as const).map((text, i) => menuItem(text, { role: 'menuitemradio', on: i === 0, attrs: `data-menu-move="${['north', 'family', 'wall'][i]}"` }))], { label: 'Mover a', width: 208 })}</div>
            <div data-menu-sub="look" hidden>${menuBox([(['Natural', 'Cálido', 'Blanco y negro'] as const).map((text, i) => menuItem(text, { role: 'menuitemradio', on: i === 0, attrs: `data-menu-look="${['natural', 'warm', 'gray'][i]}"` }))], { label: 'Aspecto', width: 208 })}</div>
          </div>`,
          code: `<div class="mn-menu" id="photo-menu" popover="auto" role="menu">
  <button type="button" class="mn-menu-item" role="menuitem" popovertarget="move-menu" aria-haspopup="menu">
    <span>Mover a</span>
    <span class="mn-menu-item-trailing"><svg>...</svg></span>
  </button>
</div>

<div class="mn-menu" id="move-menu" popover="auto" role="menu">
  <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true">Viaje al norte</button>
  <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false">Familia</button>
</div>`,
        },
        {
          id: 'mn-densidad',
          title: 'Altura',
          description: 'Con ratón, un menú largo puede apretarse un poco para enseñar más.',
          preview: markedRow(
            ['', '--mn-density: -2'].map((style, i) =>
              marked(i + 1, menuBox([[menuItem('Copiar', { path: ICONS.copy }), menuItem('Descargar', { path: ICONS.download }), menuItem('Copiar enlace', { path: ICONS.link }), menuItem('Voltear', { path: ICON_FLIP }), menuItem('Eliminar', { path: ICONS.delete })]], { label: 'Acciones', width: 240, still: true, style })),
            ),
            '28px 56px',
            'flex-start',
          ),
          legend: [
            { num: 1, label: 'Normal', detail: '· cómoda para el dedo' },
            { num: 2, label: 'Compacta', detail: '· para ratón y listas largas' },
          ],
          code: `<div class="mn-menu" role="menu" style="--mn-density: -2">
  <button type="button" class="mn-menu-item" role="menuitem">Copiar</button>
</div>`,
        },
        {
          id: 'mn-horizontal',
          title: 'Acciones rápidas',
          description: 'Un grupo horizontal coloca acciones frecuentes en fila: las flechas izquierda y derecha las recorren y abajo salta al resto.',
          preview: `
            <div class="mn-menu" data-mn-open role="menu" aria-label="Acciones rápidas" style="position: static; inline-size: 268px; max-inline-size: 100%; max-block-size: none; margin: 0; --_bg: light-dark(var(--mn-color-surface-container-low), var(--mn-color-surface-container-high))">
              <div class="mn-menu-group" data-mn-orientation="horizontal" role="group" aria-label="Edición">
                <button type="button" class="mn-menu-item" role="menuitem">${icon(ICONS.copy, 20)}<span>Copiar</span></button>
                <button type="button" class="mn-menu-item" role="menuitem">${icon(ICONS.share, 20)}<span>Compartir</span></button>
                <button type="button" class="mn-menu-item" role="menuitem">${icon(ICONS.download, 20)}<span>Guardar</span></button>
              </div>
              <div class="mn-menu-group" role="group" aria-label="Más acciones">
                <button type="button" class="mn-menu-item" role="menuitem">${icon(ICONS.edit, 20)}<span>Renombrar</span></button>
                <button type="button" class="mn-menu-item" role="menuitem">${icon(ICONS.delete, 20)}<span>Eliminar</span></button>
              </div>
            </div>
          `,
          code: `<div class="mn-menu" id="item-menu" popover role="menu">
  <div class="mn-menu-group" data-mn-orientation="horizontal" role="group" aria-label="Edición">
    <button type="button" class="mn-menu-item" role="menuitem">Copiar</button>
    <button type="button" class="mn-menu-item" role="menuitem">Compartir</button>
    <button type="button" class="mn-menu-item" role="menuitem">Guardar</button>
  </div>
  <div class="mn-menu-group" role="group" aria-label="Más acciones">
    <button type="button" class="mn-menu-item" role="menuitem">Renombrar</button>
    <button type="button" class="mn-menu-item" role="menuitem">Eliminar</button>
  </div>
</div>`,
        },
        {
          id: 'mn-context-menu',
          title: 'Botón derecho',
          description: 'Haz clic derecho en cualquier punto de la foto: el menú se abre justo ahí.',
          preview: `<div data-menu-photo style="position: relative; inline-size: min(640px, 100%)">
            <div id="cmp-mn-ctx-zone" tabindex="0" role="group" aria-label="Foto de un camino en el bosque" style="border-radius: 24px; cursor: context-menu">${livePhoto('forestTrail', 320, { radius: 24 })}</div>
            <div style="position: absolute; inset: 14px 14px auto auto">${iconBtn('Abrir el menú de la foto', ICON_MORE_VERT, { variant: 'tonal', attrs: 'id="cmp-mn-ctx-open" aria-haspopup="menu"' })}</div>
            ${menuBox([[DO_STAR, DO_GRAY, DO_FLIP], [DO_DELETE]], { label: 'Acciones de la foto', width: 200, popover: 'bottom-start', attrs: 'id="cmp-mn-ctx"' })}
          </div>`,
          code: `<img src="trail.jpg" alt="Camino en el bosque" tabindex="0" data-mn-context-menu="photo-menu" />

<div class="mn-menu" id="photo-menu" popover>
  <button type="button" class="mn-menu-item">Voltear</button>
  <button type="button" class="mn-menu-item">Eliminar</button>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Lo que borra, aparte',
          caption: 'Primero lo de todos los días. Eliminar va al final y en su propio grupo.',
          preview: menuScene(menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Descargar', { path: ICONS.download })], [menuItem('Eliminar', { path: ICONS.delete })]], { label: 'Acciones', width: 208, still: true })),
        },
        {
          kind: 'dont',
          title: 'Todo revuelto',
          caption: 'Eliminar queda entre dos acciones normales y se toca sin querer.',
          preview: menuScene(menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Eliminar', { path: ICONS.delete }), menuItem('Descargar', { path: ICONS.download })]], { label: 'Acciones', width: 208, still: true })),
        },
        {
          kind: 'do',
          title: 'Iconos en todas o en ninguna',
          caption: 'Los textos empiezan en la misma línea y se recorren rápido.',
          preview: menuScene(menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Copiar enlace', { path: ICONS.link }), menuItem('Descargar', { path: ICONS.download })]], { label: 'Acciones', width: 208, still: true }), 'coastalSunset'),
        },
        {
          kind: 'dont',
          title: 'Iconos solo en algunas',
          caption: 'Los textos bailan y parece que unas acciones valen más que otras.',
          preview: menuScene(menuBox([[menuItem('Compartir', { path: ICONS.share }), menuItem('Copiar enlace'), menuItem('Descargar', { path: ICONS.download })]], { label: 'Acciones', width: 208, still: true }), 'coastalSunset'),
        },
        {
          kind: 'do',
          title: 'Acciones sobre lo que ves',
          caption: 'Cada entrada empieza por lo que hará con la foto.',
          preview: menuScene(menuBox([[menuItem('Añadir a favoritas'), menuItem('Voltear la foto'), menuItem('Ver detalles')]], { label: 'Acciones', width: 208, still: true }), 'forestTrail'),
        },
        {
          kind: 'caution',
          title: 'Un menú para cambiar de página',
          caption: 'Esconde el camino. Para moverse por la app, mejor una barra de navegación.',
          preview: menuScene(menuBox([[menuItem('Ir a inicio'), menuItem('Ir a álbumes'), menuItem('Ir a mi perfil')]], { label: 'Ir a', width: 208, still: true }), 'forestTrail'),
        },
      ],
    },
    develop: {
      intro: 'Un menú es un popover con sus opciones. El botón lo abre con popovertarget; con enhanceAll() o el autocargador tiene sus teclas y su sitio.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" popovertarget="note-menu">Opciones</button>

<div class="mn-menu" id="note-menu" popover>
  <button type="button" class="mn-menu-item">Editar</button>
  <button type="button" class="mn-menu-item">Duplicar</button>
</div>`,
        },
        {
          label: 'Botón derecho',
          lang: 'HTML',
          code: `<ul class="mn-list" data-mn-context-menu="file-menu">...</ul>

<div class="mn-menu" id="file-menu" popover>
  <button type="button" class="mn-menu-item">Editar</button>
  <button type="button" class="mn-menu-item">Duplicar</button>
</div>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceContextMenu, enhanceMenu } from '@moni-labs/ui';

enhanceMenu(menu);

// Este no necesita enhanceMenu()
enhanceContextMenu(list, { menu: fileMenu });`,
        },
      ],
      examples: [
        {
          title: 'Saber sobre qué se ha pulsado',
          description: 'La zona avisa con openchange justo antes de abrir su menú, a tiempo de cambiar lo que dice.',
          lang: 'TS',
          code: `let file: Element | null = null;

list.addEventListener('openchange', ({ detail }) => {
  if (detail.open) file = detail.target.closest('li');
});
renameItem.addEventListener('click', () => rename(file));`,
        },
        {
          title: 'Que siga abierto al elegir',
          description: 'Las casillas ya lo dejan abierto. Para lo demás, data-mn-keep-open.',
          lang: 'HTML',
          code: `<div class="mn-menu" id="zoom-menu" popover>
  <button type="button" class="mn-menu-item" data-mn-keep-open>Acercar</button>
  <button type="button" class="mn-menu-item" data-mn-keep-open>Alejar</button>
  <hr class="mn-menu-divider" />
  <button type="button" class="mn-menu-item" role="menuitemcheckbox" aria-checked="true">Ver la regla</button>
</div>`,
        },
        {
          title: 'Fila horizontal de acciones',
          description: 'Con `data-mn-orientation="horizontal"`, un `.mn-menu-group` se dispone en fila y responde a las flechas izquierda y derecha.',
          lang: 'HTML',
          code: `<div class="mn-menu" id="quick-menu" popover role="menu">
  <div class="mn-menu-group" data-mn-orientation="horizontal" role="group" aria-label="Edición">
    <button type="button" class="mn-menu-item" role="menuitem">Copiar</button>
    <button type="button" class="mn-menu-item" role="menuitem">Compartir</button>
    <button type="button" class="mn-menu-item" role="menuitem">Guardar</button>
  </div>
  <div class="mn-menu-group" role="group" aria-label="Más acciones">
    <button type="button" class="mn-menu-item" role="menuitem">Eliminar</button>
  </div>
</div>`,
        },
      ],
      attributes: [
        { name: '.mn-menu', type: 'clase', description: 'El menú. Con popover, está cerrado hasta que lo abre su botón.' },
        { name: '.mn-menu-item', type: 'clase', description: 'Una opción: un `<button>` o un `<a>`, con su icono y su texto.' },
        { name: '.mn-menu-item-supporting / .mn-menu-item-trailing', type: 'clase', description: 'En una opción: una segunda línea, dentro de su texto, y lo que va al final, como unas teclas.' },
        { name: '.mn-menu-label', type: 'clase', description: 'El título de las opciones que lo siguen.' },
        { name: '.mn-menu-group', type: 'clase', description: 'Un grupo de opciones en su propia tarjeta. Con `data-mn-orientation="horizontal"`, fila segmentada de acciones rápidas.' },
        { name: '.mn-menu-divider / .mn-menu-gap', type: 'clase', description: 'Una línea, o un hueco que se vuelve línea al desplazar la lista.' },
        { name: 'data-mn-variant', type: '"standard" | "vibrant"', defaultVal: '"standard"', description: 'En .mn-menu. El vibrante lleva más color.' },
        {
          name: 'data-mn-placement',
          type: '"bottom-start" | "bottom-end" | "bottom" | "top-start" | "top-end" | "top" | "start" | "end"',
          defaultVal: '"bottom-start"',
          description: 'En .mn-menu. De qué lado del botón sale; si no cabe, pasa al otro. Un submenú sale al lado, con `end`.',
        },
        { name: 'data-mn-keep-open', type: 'booleano', description: 'En una opción. El menú sigue abierto al elegirla.' },
        { name: 'data-mn-radio-group', type: 'texto', description: 'En una opción `menuitemradio`. Con cuáles se turna; sin él, con todas las del menú.' },
        { name: 'data-mn-manual', type: 'booleano', description: 'En una opción que se marca. La marca la cambia la página, y no el menú.' },
        { name: 'data-mn-context-menu', type: 'id', description: 'En una zona. El menú que abre el botón derecho.' },
        { name: 'data-mn-padding', type: 'número', defaultVal: '8', description: 'En esa zona. Los píxeles que deja hasta el borde de la ventana.' },
        { name: 'data-mn-anchored', type: 'booleano', description: 'En .mn-menu. Lo coloca el CSS, sin JavaScript, en los navegadores que saben hacerlo.' },
      ],
      jsApi: [
        {
          name: 'enhanceMenu(menu, options?)',
          type: '() => void',
          description: 'Le da sus teclas, sus submenús, sus casillas y su sitio junto al botón. Opciones: `placement` y `onChange`. Devuelve cómo quitarlo.',
        },
        {
          name: 'enhanceContextMenu(area, options?)',
          type: '() => void',
          description: 'Abre el menú donde se pulsa con el botón derecho, o con Mayús + F10. Opciones: `menu`, `padding` y `onOpenChange`. Devuelve cómo quitarlo.',
        },
        {
          name: 'positionAnchored(anchor, floating, options?)',
          type: 'AnchorHandle',
          description: 'Para algo tuyo: lo pone junto a su botón y lo mantiene en la ventana. Opciones: `placement`, `offset`, `padding`, `matchAnchorWidth`, `clipToAncestors` y `repositionStrategy`. Devuelve cómo soltarlo, con `update()`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<MenuDetail>', description: 'En el menú: se ha marcado o desmarcado una opción. `{ item, checked }`' },
        { name: 'openchange', type: 'CustomEvent<ContextMenuDetail>', description: 'En la zona: su menú va a abrirse, o se ha cerrado. No sube por la página. `{ open, target }`' },
      ],
      notes: [
        'Un submenú es otro menú, y su opción lo abre con popovertarget. También se abre al dejar el puntero encima.',
        'Para filtrar un menú largo, pon un campo dentro: con ↑ y ↓ se pasa a las opciones.',
        'En el iPhone no hay botón derecho. Ofrece también un botón que abra ese menú.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un menú',
        caption: 'Acciones cortas, con lo que ayude a reconocerlas.',
        markup: `
          <svg viewBox="0 8 640 233" role="img" aria-label="Partes de un menú: acción, acción elegida, atajo y separador">
            <rect x="190" y="24" width="260" height="201" rx="16" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-outline-variant)" stroke-width="1.5" />
            <rect x="194" y="28" width="252" height="44" rx="12" fill="var(--mn-color-tertiary-container)" />
            <circle cx="216" cy="50" r="8" fill="none" stroke="var(--mn-color-on-tertiary-container)" stroke-width="1.8" />
            <text x="234" y="55" fill="var(--mn-color-on-tertiary-container)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Fijar</text>
            <text x="434" y="55" text-anchor="end" fill="var(--mn-color-on-tertiary-container)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">⌘P</text>
            <circle cx="216" cy="98" r="8" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" />
            <text x="234" y="103" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Duplicar</text>
            <text x="434" y="103" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">⌘D</text>
            <line x1="202" y1="124.5" x2="438" y2="124.5" stroke="var(--mn-color-outline-variant)" stroke-width="1" />
            <circle cx="216" cy="151" r="8" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" />
            <text x="234" y="156" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Compartir</text>
            <path d="M424 146 L429 151 L424 156" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <text x="206" y="204" fill="var(--mn-color-on-surface)" opacity="0.38" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Eliminar</text>

            <line x1="158" y1="40" x2="190" y2="40" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(144, 40, 1)}

            <line x1="158" y1="98" x2="204" y2="98" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(144, 98, 2)}

            <line x1="446" y1="50" x2="482" y2="50" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(496, 50, 3)}

            <line x1="438" y1="98" x2="482" y2="98" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(496, 98, 4)}

            <line x1="438" y1="124.5" x2="484" y2="142" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(496, 146, 5)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· por encima de la página' },
          { num: 2, label: 'Acción', detail: '· icono y texto' },
          { num: 3, label: 'Acción elegida', detail: '· en otro color' },
          { num: 4, label: 'Atajo', detail: '· o la flecha de un submenú' },
          { num: 5, label: 'Separador', detail: '· o grupos aparte' },
        ],
      },
      measurements: [
        { property: 'Ancho', tokenOrAttr: '.mn-menu', value: '112px', note: 'Como mínimo. Como mucho, 280px' },
        { property: 'Alto', tokenOrAttr: 'max-block-size', value: '420px', note: 'Como mucho, o media pantalla. Si hay más, se desplaza' },
        { property: 'Acción', tokenOrAttr: '.mn-menu-item', value: '44px', note: 'De alto, con 4px entre una y otra' },
        { property: 'A los lados', tokenOrAttr: 'padding-inline', value: '12px', note: 'De cada acción. Entre el icono y el texto, 8px' },
        { property: 'Icono', tokenOrAttr: '.mn-menu-item > svg', value: '20px' },
        { property: 'Entre grupos', tokenOrAttr: '.mn-menu-group', value: '2px' },
      ],
      tokens: [
        { property: 'Standard', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-on-surface', value: 'fondo / texto' },
        { property: 'Vibrant', tokenOrAttr: '--mn-color-tertiary-container / --mn-color-on-tertiary-container', value: 'fondo / texto' },
        { property: 'Elegida', tokenOrAttr: '--mn-color-tertiary-container / --mn-color-on-tertiary-container', value: 'fondo / texto', note: 'En Vibrant, `--mn-color-tertiary` y `--mn-color-on-tertiary`' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg / --mn-shape-sm', value: '16px / 8px', note: 'Por fuera, y entre un grupo y otro' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-2', value: 'sombra' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un borde por dentro' },
        { property: 'Deshabilitada', tokenOrAttr: '[aria-disabled="true"]', value: '38%', note: 'Se lee, pero no se elige' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'El menú lleva un borde, y la elegida toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Enter / Espacio / ↓', action: 'En el botón, abre el menú y va a la primera opción. Con ↑, a la última.' },
        { keys: '↑ / ↓', action: 'Pasa de una opción a otra, y al llegar al final vuelve a empezar.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Letras', action: 'Va a la opción que empieza así.' },
        { keys: '→ / ←', action: 'Abre un submenú y vuelve de él. En RTL, al revés.' },
        { keys: 'Tab', action: 'Cierra el menú y sigue por la página.' },
        { keys: 'Escape', action: 'Cierra el menú, y el foco vuelve a su botón.' },
        { keys: 'Tecla Menú / Mayús + F10', action: 'Abre el menú de la zona, junto a lo que tiene el foco.' },
      ],
      focus: [
        'La opción con el foco lleva un borde de 3 píxeles por dentro.',
        'Al cerrarse, el foco vuelve a donde estaba.',
      ],
      aria: [
        { part: 'Botón', role: 'button', attributes: 'aria-haspopup="menu"' },
        { part: 'Menú', role: 'menu', attributes: 'aria-labelledby', state: 'El nombre de su botón, si no tiene otro' },
        { part: 'Opciones', role: 'menuitem / menuitemcheckbox / menuitemradio', attributes: 'aria-checked, aria-disabled, aria-haspopup' },
      ],
      touchAndContrast: [
        'Hay una opción cada 48 píxeles, contando su separación.',
        'Con colores forzados, un borde ocupa el lugar de la sombra.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, aparece y se va sin moverse, con un fundido corto.',
      verified: [
        'En Chrome, Firefox y Safari: teclas, submenús, puntero y botón derecho (scripts/browser-checks/menus.ts).',
      ],
      considerations: [
        'Es para acciones y opciones. Los enlaces a otras páginas van en un <nav>.',
      ],
    },
    knownIssues: [
      'Con data-mn-anchored, un menú que pasa al otro lado porque no cabe sigue creciendo desde la esquina de antes. Con enhanceMenu() no ocurre.',
    ],
    captureSpecimen: 'menu-standard',
    workbenchStory: 'menu',
    mount: (container) => {
      const disposers: Array<() => void> = [];
      const on = (el: EventTarget | null, type: string, handler: (event: Event) => void) => {
        if (!el) return;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      };
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));
      const itemOf = (event: Event, selector: string) => (event.target as Element | null)?.closest<HTMLElement>(selector);

      all('.mn-menu[data-menu-live]').forEach((menu) => disposers.push(enhanceMenu(menu)));

      // Photos: each entry of the menu shows on its photo
      all('[data-menu-photo]').forEach((card) => {
        on(card, 'click', (event) => {
          if (itemOf(event, '[data-menu-undo]')) card.removeAttribute('data-gone');
          const item = itemOf(event, '[data-menu-do]');
          if (!item) return;
          const what = item.dataset.menuDo!;
          card.toggleAttribute(`data-${what}`, what === 'gone' || item.getAttribute('aria-checked') === 'true');
          const menu = item.closest<HTMLElement>('[popover]');
          if (menu && what === 'gone') menu.hidePopover();
        });
      });

      // Album that shows and sorts what its two menus say
      const album = container.querySelector<HTMLElement>('#cmp-mn-album');
      if (album) {
        const grid = album.querySelector<HTMLElement>('[data-menu-grid]')!;
        on(album, 'change', (event) => {
          const item = (event as CustomEvent<{ item: HTMLElement; checked: boolean }>).detail?.item;
          if (!item) return;
          const line = item.dataset.menuShow;
          if (line) all(`[data-menu-line="${line}"]`, grid).forEach((text) => (text.hidden = item.getAttribute('aria-checked') !== 'true'));
          const by = item.dataset.menuSort;
          if (by) grid.append(...all('[data-menu-age]', grid).sort((a, b) => (by === 'name' ? a.textContent!.trim().localeCompare(b.textContent!.trim()) : (by === 'new' ? -1 : 1) * (Number(a.dataset.menuAge) - Number(b.dataset.menuAge)))));
        });
      }

      // Cascade: an entry opens its own menu beside it
      const cascade = container.querySelector<HTMLElement>('#cmp-mn-cascade');
      if (cascade) {
        const openers = all('[data-menu-opens]', cascade);
        const subs = all('[data-menu-sub]', cascade);
        openers.forEach((opener) =>
          on(opener, 'click', () => {
            openers.forEach((other) => {
              other.setAttribute('aria-expanded', String(other === opener));
              other.toggleAttribute('data-menu-here', other === opener);
            });
            subs.forEach((sub) => (sub.hidden = sub.dataset.menuSub !== opener.dataset.menuOpens));
          }),
        );
        on(cascade, 'change', (event) => {
          const item = (event as CustomEvent<{ item: HTMLElement; checked: boolean }>).detail?.item;
          if (!item) return;
          if (item.dataset.menuLook) cascade.dataset.look = item.dataset.menuLook;
          if (item.dataset.menuMove) all('[data-menu-album]', cascade).forEach((name) => (name.hidden = name.dataset.menuAlbum !== item.dataset.menuMove));
        });
      }

      // Right click anywhere on the photo
      const zone = container.querySelector<HTMLElement>('#cmp-mn-ctx-zone');
      const zoneMenu = container.querySelector<HTMLElement>('#cmp-mn-ctx');
      if (zone && zoneMenu) {
        disposers.push(enhanceContextMenu(zone, { menu: zoneMenu }));
        on(container.querySelector('#cmp-mn-ctx-open'), 'click', (event) => {
          const { right, bottom } = (event.currentTarget as HTMLElement).getBoundingClientRect();
          zone.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: right - 200, clientY: bottom + 6 }));
        });
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  {
    slug: 'sliders',
    title: 'Sliders',
    category: 'Selección',
    icon: ICONS.tune,
    summary: 'Una barra para subir o bajar un valor, como el brillo o el volumen, y ver el cambio al arrastrar.',
    keywords: ['slider', 'sliders', 'range', 'rango', 'centered', 'centrado', 'vertical', 'ticks', 'marcas', 'inset', 'icono interior', 'seekbar', 'wavy', 'media', 'mn-slider', 'mn-seekbar'],
    elements: ['mn-slider', 'mn-seekbar'],
    cssModule: 'controls.min.css',
    cardPreview: `
      <mn-slider value="62" min="0" max="100" size="m" icon="volume-up" aria-label="Volumen" style="inline-size: 188px; pointer-events: none"></mn-slider>
    `,
    heroPreview: '',
    overview: {
      introLead: 'Un deslizador ajusta un valor arrastrando. El cambio se ve mientras lo mueves, sin confirmar nada.',
      introFigure: {
        preview: `<div aria-hidden="true" inert data-sl-photo style="inline-size: 100%; display: grid; justify-items: center"><div class="doc-mini-app" style="max-inline-size: 328px; border-radius: 24px; background: var(--doc-demo-card)">${editPhoto('coastalSunset', '136px')}<div class="mn-stack" style="gap: 8px; padding: 16px 22px 18px">${slideField('Luz', { mode: 'centered', min: -50, max: 50, value: 20, unit: 'signed', size: 'm', key: 'light' })}${slideField('Calidez', { value: 45, unit: '%', size: 'm', key: 'warm' })}</div></div></div>`,
        caption: 'La parte llena es el valor: puede crecer desde el centro o desde el borde.',
      },
      highlights: [
        'El valor cambia mientras se arrastra, con el dedo, el ratón o las flechas.',
        'Puede empezar en el borde, en el centro o marcar un tramo entre dos puntos.',
        'Hay cinco grosores; desde el mediano cabe un icono dentro.',
        'También sirve de barra de reproducción, con una onda que se mueve.',
      ],
      examples: [
        {
          id: 'sl-configuracion',
          title: 'Tipos',
          description: 'Mueve cada uno y mira la foto: la barra se llena de una manera distinta.',
          preview: `<div class="doc-mini-app" data-sl-photo style="flex-flow: row wrap; max-inline-size: 744px; border-radius: 24px; background: var(--doc-demo-card)">
            <div style="flex: 999 1 340px; min-inline-size: 0">${editPhoto('pineLake', '312px')}</div>
            <div class="mn-stack" style="flex: 1 1 320px; justify-content: center; gap: 14px; padding: 22px 26px; box-sizing: border-box">${slideField('Calidez', { value: 40, unit: '%', key: 'warm' }, 1)}${slideField('Luz', { mode: 'centered', min: -50, max: 50, value: 15, unit: 'signed', key: 'light' }, 2)}${slideField('Tonos', { mode: 'range', start: 10, end: 90, step: 1, key: 'tone' }, 3)}</div>
          </div>`,
          legend: [
            { num: 1, label: 'Desde el borde', detail: '· de nada a todo' },
            { num: 2, label: 'Desde el centro', detail: '· para subir o bajar' },
            { num: 3, label: 'Rango', detail: '· un tramo entre dos puntos' },
          ],
          code: `<mn-slider value="40" label="Calidez"></mn-slider>

<mn-slider mode="centered" min="-50" max="50" value="15" label="Luz"></mn-slider>

<mn-slider mode="range" value-start="10" value-end="90" label="Tonos"></mn-slider>`,
        },
        {
          id: 'sl-tamanos',
          title: 'Tamaños',
          description: 'Cuanto más importa el ajuste en la pantalla, más gruesa puede ser la barra.',
          preview: sizeLadder((['xs', 's', 'm', 'l', 'xl'] as const).map((size) => `<div style=\"flex: 1 1 260px; min-inline-size: 0; max-inline-size: 460px\">${slide(size.toUpperCase(), { value: 60, size })}</div>`)),
          legend: [
            { num: 1, label: 'XS', detail: '· el habitual' },
            { num: 2, label: 'S', detail: '· un poco más visible' },
            { num: 3, label: 'M', detail: '· ya cabe un icono' },
            { num: 4, label: 'L', detail: '· para paneles rápidos' },
            { num: 5, label: 'XL', detail: '· el protagonista de la pantalla' },
          ],
          code: `<mn-slider size="xs" value="60" label="Luz"></mn-slider>
<mn-slider size="s" value="60" label="Luz"></mn-slider>
<mn-slider size="m" value="60" label="Luz"></mn-slider>
<mn-slider size="l" value="60" label="Luz"></mn-slider>
<mn-slider size="xl" value="60" label="Luz"></mn-slider>`,
        },
        {
          id: 'sl-icono-inset',
          title: 'Icono',
          description: 'El icono dice qué se ajusta. Baja un valor al mínimo y salta al otro lado.',
          preview: appCard(
            `<span class="mn-title-large" style="padding-block-end: 4px">Música para dormir</span>${([['volume-up', 'Volumen', 72, 'l'], ['schedule', 'Minutos', 6, 'l']] as const).map(([glyph, label, value, size], i) => `<div class="mn-row" style="gap: 16px; flex-wrap: nowrap; align-items: center">${marker(i + 1)}<mn-slider value="${value}" min="0" max="100" size="${size}" icon="${glyph}" label="${label}" style="flex: 1 1 auto; min-inline-size: 0"></mn-slider></div>`).join('')}`,
            { width: 480, padding: '22px 24px 24px', gap: 10 },
          ),
          legend: [
            { num: 1, label: 'Con sitio', detail: '· dentro de la parte llena' },
            { num: 2, label: 'Casi vacío', detail: '· pasa a la parte libre' },
          ],
          code: `<mn-slider value="72" size="l" icon="volume-up" label="Volumen"></mn-slider>
<mn-slider value="6" size="l" icon="schedule" label="Minutos"></mn-slider>`,
        },
        {
          id: 'sl-stops',
          title: 'Pasos',
          description: 'Con marcas, el valor salta de una en una; sin ellas, corre libre.',
          preview: `<div id="cmp-sl-export" data-sl-photo style="inline-size: min(440px, 100%)">${appCard(
            `<div>${mediaRow('mountainDawn', 'Cumbre al alba', '4.032 × 3.024 px', '', { size: 52 })}</div>
            ${slideField('Calidad', { value: 80, unit: '%', key: 'quality', min: 10 }, 1)}
            ${slideField('Tamaño', { value: 75, step: 25, min: 25, ticks: true, unit: '%', key: 'size' }, 2)}
            ${amountRow('Peso al exportar', '<span data-sl-weight></span>', true)}`,
            { width: 440, padding: '22px 24px', gap: 14 },
          )}</div>`,
          legend: [
            { num: 1, label: 'Continuo', detail: '· cualquier valor' },
            { num: 2, label: 'Con marcas', detail: '· solo los que están señalados' },
          ],
          code: `<mn-slider value="80" min="10" max="100" label="Calidad"></mn-slider>

<mn-slider value="75" min="25" max="100" step="25" ticks label="Tamaño"></mn-slider>`,
        },
        {
          id: 'sl-colores-disabled',
          title: 'Color',
          description: 'El color acompaña a lo que se ajusta; deshabilitado, el valor sigue a la vista.',
          preview: sizeLadder(([{}, { color: 'secondary' }, { color: 'tertiary' }, { color: 'error' }, { off: true }] as const).map((look, i) => `<div style="flex: 1 1 260px; min-inline-size: 0; max-inline-size: 400px">${slide('Color', { ...look, value: [64, 52, 72, 88, 44][i]! })}</div>`)),
          legend: [
            { num: 1, label: 'Primario', detail: '· el habitual' },
            { num: 2, label: 'Secundario', detail: '· más discreto' },
            { num: 3, label: 'Terciario', detail: '· para un toque distinto' },
            { num: 4, label: 'Error', detail: '· cuando el valor es un riesgo' },
            { num: 5, label: 'Deshabilitado', detail: '· se lee, pero no se mueve' },
          ],
          code: `<mn-slider value="64" label="Luz"></mn-slider>
<mn-slider value="52" color="secondary" label="Luz"></mn-slider>
<mn-slider value="72" color="tertiary" label="Luz"></mn-slider>
<mn-slider value="88" color="error" label="Luz"></mn-slider>
<mn-slider value="44" disabled label="Luz"></mn-slider>`,
        },
        {
          id: 'sl-vertical',
          title: 'Orientación',
          description: 'De pie ocupa poco ancho y encaja junto a la foto, como el zoom de una cámara.',
          preview: `<div class="doc-mini-app" data-sl-photo style="max-inline-size: 520px; border-radius: 24px; background: var(--doc-demo-card)">
            <div class="mn-row" style="gap: 0; flex-wrap: nowrap; align-items: stretch">
              <div style="flex: 1 1 auto; min-inline-size: 0">${editPhoto('alpineCamp', '272px')}</div>
              <div class="mn-stack" style="gap: 10px; align-items: center; justify-content: center; padding: 16px 20px; box-sizing: border-box">${slide('Zoom', { vertical: true, value: 20, key: 'zoom', attrs: 'style="block-size: 196px"' })}${marker(2)}</div>
            </div>
            <div style="padding: 14px 24px 16px">${slideField('Contraste', { mode: 'centered', min: -50, max: 50, value: 0, unit: 'signed', key: 'contrast' }, 1)}</div>
          </div>`,
          legend: [
            { num: 1, label: 'Horizontal', detail: '· con nombre y valor encima' },
            { num: 2, label: 'Vertical', detail: '· crece de abajo arriba' },
          ],
          code: `<mn-slider orientation="vertical" value="20" label="Zoom" style="block-size: 196px"></mn-slider>`,
        },
        {
          id: 'sl-seekbar',
          title: 'Reproducción',
          description: 'Pausa la canción y la onda se aplana; arrástrala para ir a otro momento.',
          preview: appCard(
            `<div class="mn-row" style="gap: 16px; flex-wrap: nowrap; align-items: center"><span class="doc-mini-media" style="inline-size: 80px; block-size: 80px; aspect-ratio: 1; border-radius: 18px; flex-shrink: 0">${mediaImg('vinylTurntable', '')}</span><span class="mn-stack" style="gap: 2px; min-inline-size: 0; flex: 1 1 auto"><span class="mn-title-large" style="line-height: 1.2">Tarde sin prisa</span><span class="mn-body-medium mn-text-muted mn-truncate">Marea baja</span></span><button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="m" id="cmp-sl-play-btn" style="flex-shrink: 0"><span data-sl-face="pause" role="img" aria-label="Pausar" style="line-height: 0">${icon(ICONS.pause, 24)}</span><span data-sl-face="play" role="img" aria-label="Reproducir" style="line-height: 0" hidden>${icon(ICONS.play, 24)}</span></button></div>
            <div class="mn-stack" style="gap: 2px"><div id="cmp-sl-seek" class="mn-seekbar" data-mn-manual data-mn-value="72" data-mn-max="214" data-mn-buffered="168" data-mn-playing aria-label="Momento de la canción" style="inline-size: 100%"></div><div class="mn-row mn-justify-between mn-label-medium mn-text-muted mn-tabular-nums"><span id="cmp-sl-seek-out">1:12</span><span>3:34</span></div></div>`,
            { width: 480, padding: '20px 24px 18px', gap: 12 },
          ),
          code: `<audio id="song" src="song.mp3"></audio>

<mn-seekbar for="song" aria-label="Momento de la canción"></mn-seekbar>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Con nombre y valor',
          caption: 'Se sabe qué cambia y cuánto antes de tocar nada.',
          preview: editScene(`${slideField('Luz', { mode: 'centered', min: -50, max: 50, value: 18, unit: 'signed', key: 'light' })}${slideField('Calidez', { value: 30, unit: '%', key: 'warm' })}`),
        },
        {
          kind: 'dont',
          title: 'Barras sin nombre',
          caption: 'Hay que moverlas para descubrir qué hace cada una.',
          preview: editScene(`${slide('Luz', { mode: 'centered', min: -50, max: 50, value: 18, key: 'light' })}${slide('Calidez', { value: 30, key: 'warm' })}`),
        },
        {
          kind: 'do',
          title: 'Desde el centro si va a los dos lados',
          caption: 'En cero no hay nada lleno: la foto está como al principio.',
          preview: editScene(slideField('Luz', { mode: 'centered', min: -50, max: 50, value: 0, unit: 'signed', size: 'm' }), 'mountainDawn'),
        },
        {
          kind: 'dont',
          title: 'Desde el borde para subir y bajar',
          caption: 'Sin haber tocado nada, media barra llena parece un cambio.',
          preview: editScene(slideField('Luz', { min: -50, max: 50, value: 0, unit: 'signed', size: 'm' }), 'mountainDawn'),
        },
        {
          kind: 'do',
          title: 'Un campo para la cifra exacta',
          caption: 'La barra acerca y el campo clava el número.',
          preview: editScene(`<span class="mn-label-large">Ancho</span><div class="mn-row" style="gap: 16px; flex-wrap: nowrap; align-items: center"><div style="flex: 1 1 auto; min-inline-size: 0">${slide('Ancho', { max: 4000, value: 1920 })}</div><div class="mn-field" style="inline-size: 112px; flex-shrink: 0"><div class="mn-field-box"><input class="mn-field-input" placeholder=" " value="1.920" readonly /><label class="mn-field-label">Píxeles</label></div></div></div>`, 'pineLake'),
        },
        {
          kind: 'caution',
          title: 'Un recorrido enorme',
          caption: 'Cada milímetro salta decenas de píxeles: acertar con 1.920 es cuestión de suerte.',
          preview: editScene(slideField('Ancho', { max: 4000, value: 1937, unit: 'px', size: 'm' }), 'pineLake'),
        },
      ],
    },
    develop: {
      intro: 'Una sola etiqueta para todos los tipos. Va en un formulario con su name, como un control del navegador.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-slider name="volume" value="70" size="l" icon="volume-up" label="Volumen"></mn-slider>

<mn-slider name="price" mode="range" value-start="20" value-end="75" step="5" ticks label="Precio"></mn-slider>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-slider">
  <input type="range" name="volume" value="70" aria-label="Volumen" />
</div>

<div class="mn-slider" data-mn-name="price" data-mn-mode="range" data-mn-value-start="20" data-mn-value-end="75" aria-label="Precio"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceSlider } from '@moni-labs/ui';

const price = enhanceSlider(priceSlider, {
  mode: 'range',
  valueStart: 20,
  valueEnd: 75,
  formatValue: (value) => \`\${value} €\`,
  onChange: ({ start, end }) => search(start, end),
});

price.getValue(); // [20, 75]
price.setValue([30, 60]);`,
        },
      ],
      examples: [
        {
          title: 'Leer el valor',
          description: '`input` llega mientras se arrastra y `change`, al soltar.',
          lang: 'TS',
          code: `volume.addEventListener('input', ({ detail }) => {
  audio.volume = detail.value / 100;
});

volume.addEventListener('change', ({ detail }) => save(detail.value));`,
        },
        {
          title: 'Un rango en un formulario',
          description: 'Cada extremo se envía con su nombre.',
          lang: 'HTML',
          code: `<form action="/search">
  <mn-slider mode="range" name-start="from" name-end="to" max="500" value-start="80" value-end="240" label="Precio"></mn-slider>
</form>

<!-- /search?from=80&to=240 -->`,
        },
        {
          title: 'Una canción',
          description: 'Con `for`, la barra sigue a un <audio> o un <video> y lo mueve.',
          lang: 'HTML',
          code: `<audio id="song" src="song.mp3"></audio>

<!-- Con el Web Component -->
<mn-seekbar for="song" aria-label="Momento de la canción"></mn-seekbar>

<!-- Con HTML -->
<div class="mn-seekbar" data-mn-for="song" aria-label="Momento de la canción"></div>`,
        },
      ],
      attributes: [
        { name: '.mn-slider', type: 'clase', description: 'Un deslizador. Con un <input type="range"> dentro, usa los suyos: `name`, `value`, `min`, `max` y `step`.' },
        { name: 'data-mn-value', type: 'número', defaultVal: 'la mitad', description: 'El valor al empezar.' },
        { name: 'data-mn-value-start / data-mn-value-end', type: 'número', description: 'En un rango, los dos extremos.' },
        { name: 'data-mn-min / data-mn-max', type: 'número', defaultVal: '0 / 100', description: 'Desde dónde y hasta dónde llega.' },
        { name: 'data-mn-step', type: 'número', defaultVal: '1', description: 'De cuánto en cuánto va. Con 0, cualquier valor.' },
        { name: 'data-mn-mode', type: '"standard" | "range" | "centered"', defaultVal: '"standard"', description: 'Se llena desde el borde, entre dos puntos o desde el centro.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: 'Tumbado o de pie.' },
        { name: 'data-mn-ticks', type: 'booleano', description: 'Marca cada paso, hasta 60.' },
        { name: 'data-mn-size', type: '"xs" | "s" | "m" | "l" | "xl"', defaultVal: '"xs"', description: 'El grosor: 16, 24, 40, 56 o 96 píxeles.' },
        { name: 'data-mn-color', type: '"secondary" | "tertiary" | "error"', description: 'Otro color para la parte llena.' },
        { name: '.mn-slider-icon', type: 'clase', description: 'Un <span> con un icono, dentro de la barra. Desde el tamaño `m`; cambia de lado cuando no cabe.' },
        { name: 'data-mn-name', type: 'texto', description: 'El nombre en el formulario.' },
        { name: 'data-mn-name-start / data-mn-name-end', type: 'texto', defaultVal: 'data-mn-name', description: 'En un rango, un nombre para cada extremo.' },
        { name: 'aria-disabled', type: '"true"', description: 'Lo apaga: se lee, pero no se mueve ni se envía. Con un <input>, basta su `disabled`.' },
        { name: '.mn-seekbar', type: 'clase', description: 'La barra de una canción o de un vídeo.' },
        { name: 'data-mn-for', type: 'id', description: 'En .mn-seekbar. El <audio> o el <video> que sigue.' },
        { name: 'data-mn-value / data-mn-max', type: 'número', defaultVal: '0 / 100', description: 'En .mn-seekbar, sin `for`. Por dónde va y cuánto dura, en segundos.' },
        { name: 'data-mn-buffered', type: 'número', description: 'En .mn-seekbar. Hasta dónde está cargada.' },
        { name: 'data-mn-playing', type: 'booleano', description: 'En .mn-seekbar. La onda se mueve.' },
      ],
      jsApi: [
        {
          name: 'enhanceSlider(el, options?)',
          type: 'SliderHandle',
          description: 'Opciones: `mode`, `orientation`, `min`, `max`, `step`, `value`, `valueStart`, `valueEnd`, `ticks`, `disabled`, `name`, `nameStart`, `nameEnd`, `formatValue`, `onInput` y `onChange`. Devuelve cómo quitarlo, con `getValue()` y `setValue(value)`; en un rango, una lista con los dos extremos.',
        },
        {
          name: 'formatValue',
          type: '(value: number) => string',
          description: 'Cómo se escribe el valor: 45 €, 3 estrellas… También lo dicen los lectores de pantalla.',
        },
        {
          name: 'enhanceSeekbar(el, options?)',
          type: '() => void',
          description: 'Opciones: `media`, `value`, `max`, `buffered`, `playing`, `onInput` y `onChange`. Con `media`, un <audio> o un <video>, lo demás sobra. Devuelve cómo quitarlo.',
        },
      ],
      events: [
        { name: 'input', type: 'CustomEvent<SliderDetail | SeekbarDetail>', description: 'Mientras se mueve. En el deslizador, `{ value }`, y en un rango también `start` y `end`; en la canción, `{ value, max }`.' },
        { name: 'change', type: 'CustomEvent<SliderDetail | SeekbarDetail>', description: 'Al soltarlo, con lo mismo.' },
      ],
      notes: [
        'Sin JavaScript, el <input type="range"> sigue valiendo: es el del navegador.',
        'Si importas el CSS por componentes: controls.min.css y, para la barra de una canción, seekbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un slider',
        caption: 'El valor sale encima mientras se mueve.',
        markup: `
          <svg viewBox="0 12 640 192" role="img" aria-label="Partes de un slider: valor, icono, parte llena, tirador, parte vacía y marcas">
            <rect x="330" y="28" width="52" height="32" rx="16" fill="var(--mn-color-inverse-surface)" />
            <text x="356" y="44" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="13" font-weight="600">62</text>

            <path d="M122 92 H342 Q344 92 344 94 V126 Q344 128 342 128 H122 Q110 128 110 116 V104 Q110 92 122 92 Z" fill="var(--mn-color-primary)" />
            <g transform="translate(120 100) scale(0.84)" fill="var(--mn-color-on-primary)">
              <path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02Z" />
            </g>

            <rect x="353" y="82" width="6" height="56" rx="3" fill="var(--mn-color-primary)" />

            <path d="M370 92 H518 Q530 92 530 104 V116 Q530 128 518 128 H370 Q368 128 368 126 V94 Q368 92 370 92 Z" fill="var(--mn-color-secondary-container)" />
            <circle cx="420" cy="110" r="2.5" fill="var(--mn-color-on-secondary-container)" />
            <circle cx="468" cy="110" r="2.5" fill="var(--mn-color-on-secondary-container)" />
            <circle cx="516" cy="110" r="2.5" fill="var(--mn-color-on-secondary-container)" />

            <line x1="382" y1="44" x2="412" y2="44" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(426, 44, 1)}

            <line x1="130" y1="62" x2="130" y2="92" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(130, 48, 2)}

            <line x1="236" y1="128" x2="236" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(236, 176, 3)}

            <line x1="356" y1="138" x2="356" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(356, 176, 4)}

            <line x1="444" y1="128" x2="444" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(444, 176, 5)}

            <line x1="516" y1="62" x2="516" y2="105" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(516, 48, 6)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Valor', detail: '· mientras se mueve' },
          { num: 2, label: 'Icono', detail: '· desde el tamaño M' },
          { num: 3, label: 'Parte llena', detail: '· hasta el valor' },
          { num: 4, label: 'Tirador', detail: '· se estrecha al moverlo' },
          { num: 5, label: 'Parte vacía', detail: '· hasta el máximo' },
          { num: 6, label: 'Marcas', detail: '· el final, o cada paso' },
        ],
      },
      measurements: [
        { property: 'XS', tokenOrAttr: 'data-mn-size="xs"', value: '16px', note: 'De grueso. El tirador, 44px de alto' },
        { property: 'S', tokenOrAttr: 'data-mn-size="s"', value: '24px', note: 'El tirador, 44px' },
        { property: 'M', tokenOrAttr: 'data-mn-size="m"', value: '40px', note: 'El tirador, 52px' },
        { property: 'L', tokenOrAttr: 'data-mn-size="l"', value: '56px', note: 'El tirador, 68px' },
        { property: 'XL', tokenOrAttr: 'data-mn-size="xl"', value: '96px', note: 'El tirador, 108px' },
        { property: 'Tirador', tokenOrAttr: '.mn-slider-handle', value: '4px', note: 'De ancho. Mientras se mueve, 2px. A cada lado quedan 6px libres' },
        { property: 'De pie', tokenOrAttr: 'data-mn-orientation="vertical"', value: '220px', note: 'De alto. Se cambia con `block-size`' },
        { property: 'Barra de reproducción', tokenOrAttr: '.mn-seekbar', value: '48px', note: 'De alto. El tirador, 28px' },
      ],
      tokens: [
        { property: 'Parte llena y tirador', tokenOrAttr: '--mn-color-primary', value: 'color', note: 'Con `data-mn-color`: `secondary`, `tertiary` o `error`' },
        { property: 'Parte vacía', tokenOrAttr: '--mn-color-secondary-container', value: 'color' },
        { property: 'Valor', tokenOrAttr: '--mn-color-inverse-surface / --mn-color-inverse-on-surface', value: 'fondo / texto' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-sm', value: '8px', note: 'En M, 12px. En L, 16px. En XL, 28px. Junto al tirador, 2px' },
      ],
      states: [
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Alrededor del tirador' },
        { property: 'Mientras se mueve', tokenOrAttr: ':active', value: '2px', note: 'El tirador. El valor sale encima' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'La parte vacía, y la llena con su tirador' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'La parte llena toma el color de selección del sistema, y la vacía lleva un borde' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: '← / → / ↑ / ↓', action: 'Un paso menos o más. En RTL, ← y → van al revés.' },
        { keys: 'Re Pág / Av Pág', action: 'Un salto mayor: la décima parte del recorrido o, en un rango, diez pasos.' },
        { keys: 'Mayús + flechas', action: 'Diez pasos, cuando los tiradores no son los del navegador: rangos, centrados, verticales y con marcas.' },
        { keys: 'Inicio / Fin', action: 'El mínimo y el máximo. En un rango, cada tirador llega hasta el otro.' },
        { keys: '← / →', action: 'En una canción, 5 segundos; con Mayús, 15.' },
      ],
      focus: [
        'El tirador con el foco lleva un borde y enseña su valor encima.',
        'En un rango, cada tirador recibe el foco por separado.',
      ],
      aria: [
        { part: 'Tirador', role: 'slider', attributes: 'aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext, aria-orientation', state: 'Con el nombre del deslizador' },
        { part: 'Rango', role: 'group', attributes: 'aria-label', state: 'Sus tiradores se llaman Mínimo y Máximo' },
        { part: 'Canción', role: 'slider', attributes: 'aria-label, aria-valuetext', state: 'Dice por dónde va y cuánto dura' },
      ],
      touchAndContrast: [
        'El tirador se agarra en 48 píxeles, aunque se vea más fino.',
        'Con colores forzados, la parte llena usa Highlight y la otra, un borde.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la onda de la canción se queda plana y quieta.',
      verified: [
        'Las teclas, el arrastre, los rangos, el formulario y RTL, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts).',
        'Las marcas siguen redondas con cualquier ancho y zoom, y a la vista con colores forzados.',
      ],
      considerations: [
        'Si hace falta una cifra exacta, pon un campo de número al lado.',
      ],
    },
    captureSpecimen: 'slider-s',
    workbenchStory: 'slider',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const locale = isEnglishDoc() ? 'en-US' : 'es-ES';
      const number = (value: number, digits = 0) => value.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: 'always' });

      // Every slider carries its settings, shows its value and moves the photo of its card
      container.querySelectorAll<HTMLElement>('[data-sl]').forEach((el) => {
        const setup = JSON.parse(el.dataset.sl!) as SlideOptions;
        const out = el.closest('[data-sl-field]')?.querySelector<HTMLElement>('[data-sl-out]');
        const photo = el.closest<HTMLElement>('[data-sl-photo]');
        const read = (value: number) => (setup.unit === '%' ? `${value}%` : setup.unit === 'px' ? `${number(value)} px` : setup.unit === 'signed' && value > 0 ? `+${value}` : String(value).replace('-', '−'));
        const show = (detail: { value: number; start?: number; end?: number }) => {
          const range = setup.mode === 'range';
          if (out) out.textContent = range ? `${read(detail.start ?? 0)} – ${read(detail.end ?? 0)}` : read(detail.value);
          if (!setup.key) return;
          if (range) {
            photo?.style.setProperty(`--sl-${setup.key}-start`, String(detail.start));
            photo?.style.setProperty(`--sl-${setup.key}-end`, String(detail.end));
          } else photo?.style.setProperty(`--sl-${setup.key}`, String(detail.value));
          photo?.dispatchEvent(new CustomEvent('sl-change'));
        };
        disposers.push(
          enhanceSlider(el, {
            mode: setup.mode ?? 'standard',
            orientation: setup.vertical ? 'vertical' : 'horizontal',
            min: setup.min ?? 0,
            max: setup.max ?? 100,
            step: setup.step ?? 1,
            value: setup.value,
            valueStart: setup.start,
            valueEnd: setup.end,
            ticks: setup.ticks ?? false,
            disabled: setup.off ?? false,
            formatValue: read,
            onInput: show,
          }),
        );
        show({ value: setup.value ?? 0, start: setup.start, end: setup.end });
      });

      // Weight of the exported photo
      const shot = container.querySelector<HTMLElement>('#cmp-sl-export');
      const weight = shot?.querySelector('[data-sl-weight]');
      if (shot && weight) {
        const weigh = () => {
          const scale = Number(shot.style.getPropertyValue('--sl-size')) / 100;
          const quality = Number(shot.style.getPropertyValue('--sl-quality')) / 100;
          weight.textContent = `${number(Math.max(0.1, 9.6 * scale * scale * quality), 1)} MB`;
        };
        shot.addEventListener('sl-change', weigh);
        disposers.push(() => shot.removeEventListener('sl-change', weigh));
        weigh();
      }

      // Player: the wave moves while it plays and lies flat on pause
      const seek = container.querySelector<HTMLElement>('#cmp-sl-seek');
      const play = container.querySelector<HTMLButtonElement>('#cmp-sl-play-btn');
      const time = container.querySelector<HTMLElement>('#cmp-sl-seek-out');
      if (seek && play && time) {
        const max = 214;
        let now = 72;
        let playing = true;
        const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, '0')}`;
        const paint = () => {
          seek.setAttribute('data-mn-value', String(now));
          time.textContent = clock(now);
        };
        disposers.push(
          enhanceSeekbar(seek, {
            value: now,
            max,
            buffered: 168,
            playing,
            onInput: ({ value }) => {
              now = value;
              time.textContent = clock(now);
            },
          }),
        );
        paint();
        const timer = window.setInterval(() => {
          if (!playing) return;
          now = now >= max ? 0 : now + 1;
          paint();
        }, 1000);
        const toggle = () => {
          playing = !playing;
          seek.toggleAttribute('data-mn-playing', playing);
          play.querySelectorAll<HTMLElement>('[data-sl-face]').forEach((face) => (face.hidden = (face.dataset.slFace === 'pause') !== playing));
          paint();
        };
        play.addEventListener('click', toggle);
        disposers.push(() => {
          window.clearInterval(timer);
          play.removeEventListener('click', toggle);
        });
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  {
    slug: 'date-time-pickers',
    title: 'Fecha y hora',
    category: 'Selección',
    icon: ICONS.widgets,
    summary: 'Calendarios, relojes y ruedas para elegir un día, un tramo de días o una hora.',
    keywords: ['date-field', 'date-picker', 'time-picker', 'scroll-field', 'date-input', 'fecha', 'hora', 'calendar', 'calendario', 'campo de fecha', 'dial', 'reloj', 'rueda', 'rango', 'range', 'docked', 'modal', 'confirm', 'civilDate', 'enhanceDateField', 'enhanceDatePicker', 'enhanceTimePicker', 'enhanceScrollField', 'mn-date-field', 'mn-date-picker', 'mn-time-picker', 'mn-scroll-field'],
    elements: ['mn-date-field', 'mn-date-picker', 'mn-time-picker', 'mn-scroll-field'],
    cssModule: 'pickers.min.css',
    cardPreview: `
      <div class="mn-date-picker" data-mn-manual style="inline-size: 192px; padding: 10px; gap: 5px; pointer-events: none; box-shadow: none; border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 70%, transparent); border-radius: 18px">
        <div class="mn-row mn-justify-between" style="padding-inline: 4px">
          <span class="mn-label-small mn-emphasized">Abr 2026</span>
          <span style="display: inline-flex; gap: 6px; color: var(--mn-color-on-surface-variant)" aria-hidden="true">${icon(ICONS.chevronLeft, 14)}${icon(ICONS.chevronRight, 14)}</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; text-align: center; font-size: 9px; color: var(--mn-color-on-surface-variant)">
          <span>L</span><span>M</span><span>X</span><span>J</span><span>V</span><span>S</span><span>D</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(7, 1fr); row-gap: 3px; text-align: center; font-size: 10px; font-variant-numeric: tabular-nums; line-height: 22px">
          <span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span><span>12</span>
          <span>13</span><span style="background: linear-gradient(90deg, transparent 50%, var(--mn-color-secondary-container) 50%); display: grid; place-items: center"><span style="display: grid; place-items: center; inline-size: 22px; block-size: 22px; background: var(--mn-color-primary); color: var(--mn-color-on-primary); border-radius: 99px">14</span></span><span style="background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)">15</span><span style="background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)">16</span><span style="background: linear-gradient(90deg, var(--mn-color-secondary-container) 50%, transparent 50%); display: grid; place-items: center"><span style="display: grid; place-items: center; inline-size: 22px; block-size: 22px; background: var(--mn-color-primary); color: var(--mn-color-on-primary); border-radius: 99px">17</span></span><span>18</span><span>19</span>
        </div>
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead: 'La fecha se escribe en su campo o se toca en el calendario. La hora, en un reloj o en una rueda.',
      introFigure: {
        preview: dateScene(`<div class="mn-stack" style="gap: 8px; padding: 24px 20px 0">${stillDateField('Día de llegada', '31/12/2026')}<div class="mn-date-picker" data-mn-manual data-mn-variant="docked" data-pk-still="field" style="--_cell: 36px"></div></div>`),
        caption: 'El calendario cuelga del campo: se puede usar o seguir escribiendo.',
      },
      highlights: [
        'El campo entiende la fecha como se escriba: 5/1, 5-1-27 o 05012027.',
        'Sirve para un solo día o para varios seguidos, como las noches de un viaje.',
        'El calendario y el reloj también se abren en un diálogo, con Cancelar y Confirmar.',
        'Las ruedas son para valores cortos: los minutos de una alarma o los grados.',
      ],
      examples: [
        {
          id: 'pk-date-field',
          title: 'Campo de fecha',
          description: 'Escribe «5/1» y sal del campo: la fecha se completa sola. O tócala en el calendario.',
          preview: appCard(
            `<span class="mn-title-large">Prepara el viaje</span>
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: flex-start">${dateField('Vuelo de ida', 'cmp-df-flight', `data-mn-value="${toIsoDate(upcoming(12))}" data-mn-min="${toIsoDate(TODAY)}"`)}<span style="padding-block-start: 18px">${marker(1)}</span></div>
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: flex-start">${dateField('Noches de hotel', 'cmp-df-hotel', `data-mn-mode="range" data-mn-value-start="${toIsoDate(upcoming(12))}" data-mn-value-end="${toIsoDate(addDays(upcoming(12), 6))}" data-mn-min="${toIsoDate(TODAY)}" data-mn-confirm`)}<span style="padding-block-start: 18px">${marker(2)}</span></div>`,
            { width: 420, padding: '22px 20px 20px 24px', gap: 16 },
          ),
          legend: [
            { num: 1, label: 'Un día', detail: '· desde hoy en adelante' },
            { num: 2, label: 'Varios días', detail: '· la llegada y la salida, en el mismo campo' },
          ],
          code: `<div class="mn-date-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="flight" name="flight" type="date" class="mn-field-input" min="2026-12-29" />
      <label class="mn-field-label" for="flight">Vuelo de ida</label>
    </div>
  </div>
</div>

<div class="mn-date-field" data-mn-mode="range" data-mn-confirm>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="nights" name="nights" type="date" class="mn-field-input" />
      <label class="mn-field-label" for="nights">Noches de hotel</label>
    </div>
  </div>
</div>`,
        },
        {
          id: 'pk-date-variants',
          title: 'Calendario',
          description: 'El acoplado cuelga de un campo. El de diálogo enseña la fecha en grande y va bien en el móvil.',
          preview: markedRow([
            marked(1, '<div class="mn-date-picker" id="cmp-pk-docked" data-mn-manual data-mn-variant="docked" data-mn-confirm></div>'),
            marked(2, dateDialog('cmp-pk-modal', 'Llegada')),
          ], '28px', 'start'),
          legend: [
            { num: 1, label: 'Acoplado', detail: '· con menús de mes y de año' },
            { num: 2, label: 'Diálogo', detail: '· con la fecha en grande' },
          ],
          code: `<div class="mn-date-picker" data-mn-variant="docked" data-mn-confirm></div>

<div class="mn-date-picker" data-mn-confirm>
  <div class="mn-date-picker-headline">
    <span>Llegada</span>
    <output>¿Qué día?</output>
  </div>
</div>`,
        },
        {
          id: 'pk-date',
          title: 'Selección',
          description: 'Toca un día, o dos para marcar varios seguidos. Hoy lleva siempre un aro.',
          preview: markedRow([marked(1, dateDialog('cmp-pk-single', 'Visita guiada')), marked(2, dateDialog('cmp-pk-range', 'Estancia', true))], '28px', 'start'),
          legend: [
            { num: 1, label: 'Un día', detail: '· los que no se pueden elegir se apagan' },
            { num: 2, label: 'Varios días', detail: '· una banda une la llegada y la salida' },
          ],
          controls: `
            <div class="mn-row" style="gap: 10px 16px; align-items: center; flex-wrap: wrap">
              <button type="button" id="cmp-pk-limit" class="mn-chip" aria-pressed="true">Solo las próximas dos semanas</button>
              ${optionGroup('La semana empieza en', 'data-pk-dow', [['1', 'Lunes'], ['0', 'Domingo']])}
            </div>
          `,
          code: `<div class="mn-date-picker" data-mn-min="2026-12-29" data-mn-max="2027-01-12"></div>

<div class="mn-date-picker" data-mn-mode="range" data-mn-first-day="1"></div>`,
        },
        {
          id: 'pk-time',
          title: 'Reloj',
          description: 'Primero la hora y luego los minutos; con el botón del teclado se escribe.',
          preview: markedRow([marked(1, clock('09:30', false)), marked(2, clock('18:45', true))], '28px 36px', 'start'),
          legend: [
            { num: 1, label: '12 horas', detail: '· un anillo, con mañana y tarde aparte' },
            { num: 2, label: '24 horas', detail: '· dos anillos: las de la tarde, dentro' },
          ],
          controls: `
            <div class="mn-row" style="gap: 10px 16px; align-items: center; flex-wrap: wrap">
              ${optionGroup('Minutos', 'data-pk-step', [['1', 'De uno en uno'], ['5', 'De 5 en 5'], ['15', 'De 15 en 15']], 1)}
              ${optionGroup('Forma', 'data-pk-lay', [['vertical', 'Vertical'], ['horizontal', 'Apaisado']])}
            </div>
          `,
          code: `<mn-time-picker value="09:30" minute-step="5" confirm></mn-time-picker>

<mn-time-picker value="18:45" minute-step="5" is-24h confirm></mn-time-picker>`,
        },
        {
          id: 'pk-dialogs',
          title: 'En un diálogo',
          description: 'Toca el día o la hora: se abre lo suyo y nada cambia hasta confirmar.',
          preview: `<div id="cmp-pk-dinner" style="inline-size: min(420px, 100%)">${appCard(
            `<div class="mn-stack" style="gap: 2px; padding: 4px 8px 6px"><span class="mn-title-large">Cena en Alfama</span><span class="mn-body-medium mn-text-muted">Mesa para cuatro</span></div>
            <div class="mn-list" data-mn-variant="segmented" data-mn-manual>${whenRow('cmp-pk-day', ICON_CALENDAR, 'Día')}${whenRow('cmp-pk-hour', ICONS.schedule, 'Hora')}</div>`,
            { width: 420, padding: '18px 16px 16px', gap: 10 },
          )}
            <dialog class="mn-dialog" id="cmp-pk-day" closedby="any" aria-label="Día de la cena"><div class="mn-date-picker" data-mn-confirm data-mn-value="${toIsoDate(upcoming(21))}" data-mn-min="${toIsoDate(TODAY)}">${dateHeadline('Día de la cena')}</div></dialog>
            <dialog class="mn-dialog" id="cmp-pk-hour" closedby="any" aria-label="Hora de la cena"><div class="mn-time-picker" data-mn-confirm data-mn-value="20:30" data-mn-minute-step="5"></div></dialog>
          </div>`,
          code: `<button type="button" class="mn-button" commandfor="time" command="show-modal">20:30</button>

<dialog class="mn-dialog" id="time" closedby="any" aria-label="Hora de la cena">
  <mn-time-picker value="20:30" confirm></mn-time-picker>
</dialog>`,
        },
        {
          id: 'pk-scroll-field',
          title: 'Ruedas',
          description: 'Arrastra o gira la rueda; si tocas el valor del centro, puedes escribirlo.',
          preview: `
            ${markedRow([filling(1, wheelCard(
                  'Salón',
                  'Calefacción hasta las 21:30',
                  `<div class="mn-row" style="gap: 14px; justify-content: center; flex-wrap: nowrap">${wheel('Temperatura', numbers(16, 28), 5, { attrs: 'id="cmp-pk-sf-h"' })}${wheel('Unidad', ['°C', '°F'], 0, { attrs: 'id="cmp-pk-sf-m"' })}</div>`,
                  `<span class="mn-label-large mn-text-muted mn-tabular-nums" id="cmp-pk-sf-out" style="margin-inline-end: auto">21 °C</span>${textButton('Cancelar', 'data-pk-cancel')}${textButton('Aplicar', 'data-pk-ok', 'filled')}`,
                  'id="cmp-pk-heat"',
                ), 316), filling(2, wheelCard(
                  'Alarma',
                  'Todos los días',
                  `<div class="mn-scroll-time-picker">${wheel('Hora', numbers(1, 12, 1, 2), 6, { loop: true })}<span class="mn-time-picker-sep" aria-hidden="true">:</span>${wheel('Minutos', numbers(0, 59, 1, 2), 0, { loop: true })}<div class="mn-scroll-time-picker-controls"><div class="mn-time-picker-period" role="radiogroup" aria-label="Mañana o tarde"><button type="button" role="radio" aria-checked="true" data-pk-half="AM">AM</button><button type="button" role="radio" aria-checked="false" data-pk-half="PM">PM</button></div><button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" id="cmp-pk-sft-kb" aria-label="Escribir la hora">${icon(ICON_KEYBOARD, 20)}</button></div></div>`,
                  `<span class="mn-label-large mn-text-muted mn-tabular-nums" id="cmp-pk-sft-out" style="margin-inline-end: auto">07:00 AM</span>${textButton('Cancelar', 'data-pk-cancel')}${textButton('Guardar', 'data-pk-ok', 'filled')}`,
                  'id="cmp-pk-alarm"',
                ), 324)], '28px', 'stretch')}
          `,
          legend: [
            { num: 1, label: 'Con tope', detail: '· acaba en el primer y el último valor' },
            { num: 2, label: 'Sin fin', detail: '· tras las 12 vuelve la 1' },
          ],
          code: `<mn-scroll-field items="18,19,20,21,22,23,24" value="21" loop="false" label="Temperatura"></mn-scroll-field>

<!-- La hora y los minutos, juntos -->
<div class="mn-scroll-time-picker">
  <mn-scroll-field items="01,02,03,04,05,06,07,08,09,10,11,12" value="07" label="Hora"></mn-scroll-field>
  <span class="mn-time-picker-sep" aria-hidden="true">:</span>
  <mn-scroll-field items="00,15,30,45" value="00" label="Minutos"></mn-scroll-field>
</div>`,
        },
        {
          id: 'pk-scroll-sizing',
          title: 'Tamaños',
          description: 'El ancho sale del número de cifras; arriba y abajo asoman los valores vecinos.',
          preview: markedRow([
            ['Viajeros', wheel('Viajeros', numbers(1, 12), 3)],
            ['Kilómetros', wheel('Kilómetros', numbers(300, 600, 10), 15, { attrs: 'data-mn-digits="3"' })],
            ['Presupuesto', wheel('Presupuesto', numbers(1000, 3000, 100), 5, { attrs: 'data-mn-digits="4"' })],
          ]
            .map(([label, field], i) => marked(i + 1, `<div class="mn-stack" style="gap: 10px; align-items: center"><span class="mn-label-large mn-text-muted">${label}</span>${field}</div>`))),
          legend: [
            { num: 1, label: 'Pequeña', detail: '· una o dos cifras' },
            { num: 2, label: 'Mediana', detail: '· tres cifras' },
            { num: 3, label: 'Grande', detail: '· cuatro cifras' },
          ],
          code: `<mn-scroll-field items="2,3,4,5,6" value="4" loop="false" label="Viajeros"></mn-scroll-field>
<mn-scroll-field items="430,440,450,460,470" value="450" loop="false" label="Kilómetros" data-mn-digits="3"></mn-scroll-field>
<mn-scroll-field items="1300,1400,1500,1600,1700" value="1500" loop="false" label="Presupuesto" data-mn-digits="4"></mn-scroll-field>`,
        },
        {
          id: 'pk-scroll-exposure',
          title: 'En contexto',
          description: 'Tres ruedas se reparten la luz de una foto: gira una y mira cómo se aclara u oscurece.',
          preview: `
            <style>
              .doc-sf-exp .mn-scroll-field-row { font-size: clamp(1.2rem, 4.4vw, 2rem); }
              .doc-sf-exp .mn-scroll-field-row[data-mn-selected] { font-size: clamp(1.45rem, 5.4vw, 2.3rem); }
            </style>
            <div class="doc-mini-app" id="cmp-pk-camera" style="max-inline-size: 492px; border-radius: 26px; background: var(--mn-color-surface-container-high)">
              <div style="position: relative; block-size: 232px; overflow: hidden">${mediaImg('alpineCamp', 'Una tienda de campaña junto a un lago', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; transition: filter 240ms' })}</div>
              <div class="mn-row" style="gap: 12px; align-items: flex-end; justify-content: center; flex-wrap: nowrap; padding: 18px 14px 6px">
                ${cameraWheel(1, 'Sensibilidad', ['200', '250', '320', '400', '500', '640', '800'], 3, 92, 'data-pk-cam="iso"')}
                ${cameraWheel(2, 'Velocidad', ['1/60', '1/125', '1/250', '1/500', '1/1000'], 2, 132, 'data-pk-cam="speed"')}
                ${cameraWheel(3, 'Apertura', ['f/2.8', 'f/3.5', 'f/4', 'f/5.6', 'f/8'], 2, 92, 'data-pk-cam="aperture"')}
              </div>
              <div class="mn-row mn-justify-between" style="flex-wrap: nowrap; padding: 6px 16px 14px 24px">
                <span class="mn-label-large mn-text-muted" role="status"><span data-pk-verdict="even">Luz equilibrada</span><span data-pk-verdict="dark" hidden>Foto oscura</span><span data-pk-verdict="bright" hidden>Foto muy clara</span></span>
                ${textButton('Restablecer', 'id="cmp-pk-sfe-reset"')}
              </div>
            </div>
          `,
          legend: [
            { num: 1, label: 'Sensibilidad', detail: '· más alta, más clara' },
            { num: 2, label: 'Velocidad', detail: '· más rápida, más oscura' },
            { num: 3, label: 'Apertura', detail: '· cuánta luz deja pasar' },
          ],
          code: `<mn-scroll-field items="200,250,320,400,500,640,800" value="400" loop="false" label="Sensibilidad"></mn-scroll-field>
<mn-scroll-field items="1/60,1/125,1/250,1/500,1/1000" value="1/250" loop="false" label="Velocidad"></mn-scroll-field>
<mn-scroll-field items="f/2.8,f/3.5,f/4,f/5.6,f/8" value="f/4" loop="false" label="Apertura"></mn-scroll-field>`,
        },
        {
          id: 'pk-native-date',
          title: 'Del sistema',
          description: 'Los campos de fecha y hora del propio dispositivo, con el aspecto de los demás.',
          preview: markedRow([
            filling(1, '<div class="mn-field" style="inline-size: 100%"><div class="mn-field-box"><input id="cmp-di-date" type="date" class="mn-field-input mn-tabular-nums" value="' + toIsoDate(upcoming(21)) + '" /><label class="mn-field-label" for="cmp-di-date">Día de llegada</label></div></div>'),
            filling(2, '<div class="mn-field" data-mn-variant="filled" style="inline-size: 100%"><div class="mn-field-box"><input id="cmp-di-time" type="time" class="mn-field-input mn-tabular-nums" value="16:30" /><label class="mn-field-label" for="cmp-di-time">Hora de llegada</label></div></div>'),
          ]),
          legend: [
            { num: 1, label: 'Fecha', detail: '· abre el calendario del dispositivo' },
            { num: 2, label: 'Hora', detail: '· abre su reloj' },
          ],
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <input id="arrival" type="date" class="mn-field-input" />
    <label class="mn-field-label" for="arrival">Día de llegada</label>
  </div>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Fechas lejanas, escritas',
          caption: 'Un cumpleaños se teclea en un momento.',
          preview: dateScene(`<div class="mn-stack" style="gap: 18px; padding: 24px"><span class="mn-title-large">Tus datos</span><div class="mn-field" data-mn-variant="filled"><div class="mn-field-box"><input class="mn-field-input" value="Nora Silva" placeholder=" " aria-label="Nombre" /><span class="mn-field-label">Nombre</span></div></div>${stillDateField('Fecha de nacimiento', '15/06/1985')}</div>`),
        },
        {
          kind: 'dont',
          title: 'Fechas lejanas, mes a mes',
          caption: 'Hasta 1985 hay cientos de toques en la flecha.',
          preview: dateScene(stillCalendar('far', dateHeadline('Fecha de nacimiento', '¿Qué día?'))),
        },
        {
          kind: 'do',
          title: 'Los días ocupados, apagados',
          caption: 'Se ve de un vistazo cuáles quedan libres.',
          preview: dateScene(stillCalendar('busy')),
        },
        {
          kind: 'dont',
          title: 'Avisar después de elegir',
          caption: 'Hay que probar un día tras otro hasta dar con uno libre.',
          preview: dateScene(stillCalendar('open'), snackAt('Ese día está completo', 'Otro')),
        },
        {
          kind: 'do',
          title: 'Saltos que ayudan',
          caption: 'De 50 en 50 se llega enseguida.',
          preview: wheelScene(numbers(350, 550, 50)),
        },
        {
          kind: 'caution',
          title: 'Una rueda con cientos de valores',
          caption: 'De uno en uno, llegar a 600 cansa. Mejor un campo para escribirlo.',
          preview: wheelScene(numbers(440, 460)),
        },
      ],
    },
    develop: {
      intro: 'Un campo de fecha, un calendario, un reloj y una rueda. Los cuatro van en un formulario con su nombre: las fechas se envían como 2026-03-15 y las horas como 18:45, igual que en los campos del navegador.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-date-field name="arrival" label="Día de llegada" min="2026-03-01"></mn-date-field>

<mn-date-picker name="day" value="2026-03-15"></mn-date-picker>

<mn-time-picker name="time" value="18:45" minute-step="5" is-24h></mn-time-picker>

<mn-scroll-field name="minutes" items="00,15,30,45" value="30" label="Minutos"></mn-scroll-field>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-date-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="arrival" name="arrival" type="date" class="mn-field-input" min="2026-03-01" />
      <label class="mn-field-label" for="arrival">Día de llegada</label>
    </div>
  </div>
</div>

<div class="mn-date-picker" data-mn-name="day" data-mn-value="2026-03-15"></div>

<div class="mn-time-picker" data-mn-name="time" data-mn-value="18:45" data-mn-minute-step="5" data-mn-is-24h></div>

<div class="mn-scroll-field" data-mn-name="minutes" data-mn-items="00,15,30,45" data-mn-value="30" aria-label="Minutos"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceDateField, enhanceDatePicker, enhanceScrollField, enhanceTimePicker } from '@moni-labs/ui';

const arrival = enhanceDateField(arrivalField, {
  min: new Date(),
  onChange: ({ iso }) => {},
});
arrival.setValue('2026-03-20');

enhanceDatePicker(calendar, { mode: 'range', onInput: ({ start, end }) => {} });
enhanceTimePicker(clock, { minuteStep: 5, onChange: ({ value }) => {} });
enhanceScrollField(wheel, { items: ['00', '15', '30', '45'], loop: false });`,
        },
      ],
      examples: [
        {
          title: 'Varias noches en un formulario',
          description: 'Cada fecha se envía con su nombre.',
          lang: 'HTML',
          code: `<form action="/book">
  <mn-date-field mode="range" name-start="arrival" name-end="departure" label="Noches" required></mn-date-field>
</form>

<!-- /book?arrival=2026-12-30&departure=2027-01-05 -->`,
        },
        {
          title: 'Días que no se pueden elegir',
          description: 'min y max marcan los límites; una función decide sobre los demás. Si su respuesta cambia, pídelo con refresh().',
          lang: 'TS',
          code: `import { enhanceDateField } from '@moni-labs/ui';

let full = new Set<string>();
const visit = enhanceDateField(visitField, {
  // Cierra los domingos y los días completos
  isDateDisabled: (day) => day.getDay() === 0 || full.has(day.toLocaleDateString('sv')),
});

full = new Set(await loadFullDays());
visit.refresh();`,
        },
        {
          title: 'Un reloj en su diálogo',
          description: 'Con confirm, los botones cierran el diálogo. change llega al confirmar; si se cancela, vuelve la hora de antes.',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" id="open" commandfor="time" command="show-modal">18:45</button>

<dialog class="mn-dialog" id="time" closedby="any" aria-label="Hora de salida">
  <div class="mn-time-picker" data-mn-confirm data-mn-value="18:45"></div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
  document.querySelector('#time').addEventListener('change', (event) => {
    document.querySelector('#open').textContent = event.detail.formatted;
  });
</script>`,
        },
      ],
      attributes: [
        { name: '.mn-date-field', type: 'clase', description: 'Envuelve un campo de texto y le añade el botón del calendario. Usa name, value, min, max y required de su <input>.' },
        { name: 'data-mn-calendar-toggle', type: 'atributo', description: 'En un botón que ya tiene la página: abre el calendario, y el campo no dibuja otro.' },
        { name: 'data-mn-clear', type: 'atributo', description: 'En un botón del campo: lo vacía.' },
        { name: '.mn-date-picker', type: 'clase', description: 'El calendario.' },
        { name: 'data-mn-variant', type: '"modal" | "docked"', defaultVal: '"modal"', description: 'En .mn-date-picker. Para un diálogo, o para colgar de un campo, con menús de mes y de año.' },
        { name: '.mn-date-picker-headline', type: 'clase', description: 'Dentro del calendario, encima: un texto y un <output> con la fecha elegida.' },
        { name: 'data-mn-mode', type: '"single" | "range"', defaultVal: '"single"', description: 'En un campo de fecha o un calendario. Un día o varios seguidos.' },
        { name: 'data-mn-value', type: 'texto', description: 'Lo elegido: 2026-03-15, 18:45 o el texto de la rueda. En varios días, 2026-03-15/2026-03-20.' },
        { name: 'data-mn-value-start / data-mn-value-end', type: 'texto', description: 'El primer día y el último, por separado.' },
        { name: 'data-mn-min / data-mn-max', type: 'texto', description: 'El primer día y el último que se pueden elegir.' },
        { name: 'data-mn-locale', type: 'idioma', defaultVal: 'el de la página', description: 'En un campo de fecha o un calendario. Cómo se escriben las fechas: es-ES, en-US.' },
        { name: 'data-mn-first-day', type: '0–6', defaultVal: 'el del idioma', description: 'El día en que empieza la semana. 0 es domingo.' },
        { name: 'data-mn-confirm', type: 'booleano', description: 'Con Cancelar y Confirmar: hasta confirmar no cambia nada. En un diálogo, los dos lo cierran.' },
        { name: 'data-mn-name', type: 'texto', description: 'El nombre en el formulario.' },
        { name: 'data-mn-name-start / data-mn-name-end', type: 'texto', defaultVal: 'data-mn-name', description: 'En varios días, un nombre para cada fecha.' },
        { name: '.mn-time-picker', type: 'clase', description: 'El reloj.' },
        { name: 'data-mn-is-24h', type: 'booleano', description: 'En .mn-time-picker. Un reloj de 24 horas, sin AM ni PM.' },
        { name: 'data-mn-minute-step', type: 'número', defaultVal: '1', description: 'En .mn-time-picker. Los minutos van de tantos en tantos.' },
        { name: 'data-mn-mode', type: '"dial" | "input"', defaultVal: '"dial"', description: 'En .mn-time-picker. Empieza con el reloj o con dos casillas para escribir.' },
        { name: 'data-mn-orientation', type: '"vertical" | "horizontal" | "auto"', defaultVal: '"vertical"', description: 'En .mn-time-picker. La hora encima del reloj o a su lado; auto, según el sitio que haya.' },
        { name: '.mn-date-picker-actions / .mn-time-picker-actions', type: 'clase', description: 'La fila de abajo, para poner algo más junto a los botones.' },
        { name: '.mn-scroll-field', type: 'clase', description: 'La rueda. Lleva un aria-label.' },
        { name: 'data-mn-items', type: 'lista', description: 'En .mn-scroll-field. Sus valores, separados por comas.' },
        { name: 'data-mn-index', type: 'número', defaultVal: '0', description: 'En .mn-scroll-field. El que está elegido al empezar, si no hay data-mn-value.' },
        { name: 'data-mn-loop', type: '"false"', description: 'En .mn-scroll-field. Se detiene en el primero y en el último.' },
        { name: 'data-mn-digits', type: '"3" | "4"', description: 'En .mn-scroll-field. Más ancha, para tres o cuatro cifras.' },
        { name: '.mn-scroll-time-picker', type: 'clase', description: 'Dos ruedas juntas, la hora y los minutos, con un `.mn-time-picker-sep` en medio.' },
        { name: '.mn-scroll-time-picker-controls', type: 'clase', description: 'Junto a esas dos ruedas: lo que cambia entre AM y PM, o un botón para escribir la hora.' },
        { name: 'aria-disabled', type: '"true"', description: 'Apaga un calendario, un reloj o una rueda: se ve, pero no se cambia ni se envía.' },
      ],
      jsApi: [
        {
          name: 'enhanceDateField(el, options?)',
          type: 'DateFieldHandle',
          description: 'Opciones: locale, mode, value, valueStart, valueEnd, min, max, isDateDisabled, firstDay, name, nameStart, nameEnd, confirm, onChange y onOpenChange. Devuelve cómo quitarlo, con getValue(), setValue(value), refresh(), open() y close().',
        },
        {
          name: 'enhanceDatePicker(el, options?)',
          type: 'DatePickerHandle',
          description: 'Opciones: locale, mode, variant, value, valueStart, valueEnd, min, max, isDateDisabled, firstDay, name, nameStart, nameEnd, confirm, onInput y onChange. Devuelve cómo quitarlo, con getValue(), setValue(value) y refresh().',
        },
        {
          name: 'enhanceTimePicker(el, options?)',
          type: 'TimePickerHandle',
          description: 'Opciones: value, name, minuteStep, is24h, mode, orientation, confirm, onInput y onChange. Devuelve cómo quitarlo, con getValue() y setValue(value).',
        },
        {
          name: 'enhanceScrollField(el, options?)',
          type: 'ScrollFieldHandle',
          description: 'Opciones: items, index, value, loop, name y onChange. Devuelve cómo quitarlo, con getValue() y setValue(value).',
        },
        { name: 'civilDate(year, month, day)', type: 'Date', description: 'Un día sin hora, a salvo de los cambios de horario. Los meses van de 0 a 11, como en Date.' },
        { name: 'parseIsoDate(text) / toIsoDate(date)', type: 'Date | null / string', description: 'De 2026-03-15 a una fecha, y al revés.' },
      ],
      events: [
        { name: 'input', type: 'CustomEvent<DatePickerDetail | TimePickerDetail>', description: 'En el calendario, con cada día que se toca; en el reloj, mientras se mueve la aguja.' },
        { name: 'change', type: 'CustomEvent<DateFieldDetail | …>', description: 'Al terminar de elegir o, con confirm, al confirmar. En las fechas, { value, start, end, iso }; en el reloj, { hour, minute, formatted, value }; en la rueda, { index, value }.' },
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'En el campo de fecha: el calendario se ha abierto o cerrado, { open }. No sube por la página.' },
      ],
      notes: [
        'La función de las fechas, isDateDisabled, solo se pone desde JavaScript.',
        'Sin JavaScript, el <input type="date"> del campo sigue valiendo: el navegador pone su calendario.',
        'Si importas el CSS por componentes: pickers.min.css y, para el campo, field.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un calendario',
        caption: 'Un rango elegido, y el día de hoy.',
        markup: `
          <svg viewBox="0 8 660 232" role="img" aria-label="Partes de un calendario: mes y año, días, día elegido, rango y hoy">
            <rect x="182" y="24" width="296" height="200" rx="22" fill="var(--mn-color-surface-container-high)" stroke="var(--mn-color-outline-variant)" stroke-width="1.5" />
            <text x="206" y="56" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="14" font-weight="600">Abr 2026</text>
            <path d="M280 49l5 5 5-5Z" fill="var(--mn-color-on-surface-variant)" />
            <path d="${ICONS.chevronLeft}" transform="translate(412 41.5) scale(0.8)" fill="var(--mn-color-on-surface-variant)" />
            <path d="${ICONS.chevronRight}" transform="translate(440 41.5) scale(0.8)" fill="var(--mn-color-on-surface-variant)" />

            <text x="216" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">L</text>
            <text x="254" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">M</text>
            <text x="292" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">X</text>
            <text x="330" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">J</text>
            <text x="368" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">V</text>
            <text x="406" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">S</text>
            <text x="444" y="88" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11">D</text>

            <rect x="216" y="108" width="152" height="32" rx="16" fill="var(--mn-color-secondary-container)" />
            <circle cx="216" cy="124" r="16" fill="var(--mn-color-primary)" />
            <circle cx="368" cy="124" r="16" fill="var(--mn-color-primary)" />
            <text x="216" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">13</text>
            <text x="254" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-mono)" font-size="12">14</text>
            <text x="292" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-mono)" font-size="12">15</text>
            <text x="330" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-mono)" font-size="12">16</text>
            <text x="368" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">17</text>
            <text x="406" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">18</text>
            <text x="444" y="124" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">19</text>

            <circle cx="216" cy="168" r="15" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.2" />
            <text x="216" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">20</text>
            <text x="254" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">21</text>
            <text x="292" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">22</text>
            <text x="330" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">23</text>
            <text x="368" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">24</text>
            <text x="406" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">25</text>
            <text x="444" y="168" text-anchor="middle" dominant-baseline="central" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12">26</text>

            <line x1="156" y1="52" x2="182" y2="52" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(142, 52, 1)}

            <line x1="478" y1="84" x2="504" y2="84" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(518, 84, 2)}

            <line x1="156" y1="124" x2="200" y2="124" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(142, 124, 3)}

            <line x1="311" y1="140" x2="311" y2="202" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <line x1="311" y1="202" x2="504" y2="202" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(518, 202, 4)}

            <line x1="156" y1="168" x2="201" y2="168" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(142, 168, 5)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Mes y año', detail: '· se cambian al pulsarlos' },
          { num: 2, label: 'Días', detail: '· en siete columnas' },
          { num: 3, label: 'Día elegido', detail: '· un círculo lleno' },
          { num: 4, label: 'Rango', detail: '· una banda de un día a otro' },
          { num: 5, label: 'Hoy', detail: '· un círculo vacío' },
        ],
      },
      measurements: [
        { property: 'Calendario', tokenOrAttr: '.mn-date-picker', value: '360px', note: 'De ancho. En una pantalla más estrecha, a 12px de cada lado' },
        { property: 'Día', tokenOrAttr: '.mn-date-picker-cell', value: '48px', note: 'El círculo, 40px' },
        { property: 'Año', tokenOrAttr: '.mn-date-picker-year', value: '72 × 36px', note: 'En tres columnas' },
        { property: 'Hora y minuto', tokenOrAttr: '.mn-time-picker-box', value: '100 × 120px', note: 'Con 24 horas, 132px de ancho' },
        { property: 'Reloj', tokenOrAttr: '.mn-dial-face', value: '256px' },
        { property: 'Rueda', tokenOrAttr: '.mn-scroll-field', value: '120px', note: 'De alto. Junto a otra, para la hora, 136px' },
      ],
      tokens: [
        { property: 'Contenedor', tokenOrAttr: '--mn-color-surface-container-high / --mn-elevation-3', value: 'fondo / sombra' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xl', value: '28px', note: 'El calendario que sale de su campo, 16px' },
        { property: 'Elegido', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / texto', note: 'El día, el año y el número del reloj' },
        { property: 'Rango', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / texto' },
        { property: 'Hora que se cambia', tokenOrAttr: '--mn-color-surface-container-lowest / --mn-color-primary', value: 'fondo / borde' },
        { property: 'Hora con error', tokenOrAttr: '--mn-color-error-container / --mn-color-error', value: 'fondo / borde' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'En el día, alrededor de su círculo' },
        { property: 'Hoy', tokenOrAttr: '[aria-current="date"]', value: '1px', note: 'Un círculo vacío. Elegido, lleno' },
        { property: 'Fuera de los límites', tokenOrAttr: 'data-mn-min / data-mn-max', value: '38%', note: 'Se lee con las flechas, pero no se elige' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Lo elegido toma el color de selección del sistema, y el rango va a rayas' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Enter', action: 'En el campo, lee lo escrito y lo deja como una fecha. Al salir de él pasa lo mismo.' },
        { keys: 'Enter / Espacio', action: 'En su botón, abre el calendario en el día elegido. En un día, lo elige.' },
        { keys: '← / → / ↑ / ↓', action: 'En el calendario, un día o una semana. En RTL, ← y → van al revés.' },
        { keys: 'Inicio / Fin', action: 'El primer día del mes y el último.' },
        { keys: 'Re Pág / Av Pág', action: 'El mes anterior y el siguiente; con Mayús, el año.' },
        { keys: 'Mayús + M / Mayús + Y', action: 'La lista de los meses, en el acoplado, y la de los años. Escribir en ellas lleva a lo que empieza así.' },
        { keys: 'Escape', action: 'Cierra esa lista sin cambiar nada y, si no hay ninguna, el calendario.' },
        { keys: '↑ / ↓', action: 'En el reloj, una hora o un paso de minutos. En la rueda, el valor de al lado.' },
        { keys: 'Re Pág / Av Pág', action: 'En el reloj, tres horas o cinco minutos. En la rueda, cinco valores.' },
        { keys: 'Enter / Espacio', action: 'En el reloj, pasa de la hora a los minutos y, si hay botones, confirma. En la rueda, deja escribir el valor.' },
        { keys: 'Letras y cifras', action: 'En la rueda, escriben el valor: Enter lo acepta y Escape lo deja como estaba.' },
      ],
      focus: [
        'El calendario se abre con el foco en el día elegido y, al cerrarse, vuelve a su botón.',
        'De todos los días solo uno está en el orden del tabulador; a los demás se llega con las flechas.',
      ],
      aria: [
        { part: 'Botón del campo', role: 'button', attributes: 'aria-haspopup="dialog", aria-expanded, aria-controls' },
        { part: 'Calendario', role: 'grid / row / gridcell', attributes: 'aria-label, aria-selected, aria-current="date", aria-disabled', state: 'Cada día dice su fecha entera' },
        { part: 'Meses y años', role: 'listbox / option', attributes: 'aria-label, aria-selected' },
        { part: 'Reloj', role: 'slider', attributes: 'aria-label, aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext', state: '«Hora, 7 de 12»' },
        { part: 'AM y PM', role: 'radiogroup / radio', attributes: 'aria-checked' },
        { part: 'Rueda', role: 'spinbutton', attributes: 'aria-label, aria-valuemin, aria-valuemax, aria-valuenow, aria-valuetext' },
      ],
      touchAndContrast: [
        'Los días, los años, AM y PM y los números del reloj tienen al menos 48 píxeles para tocar.',
        'Con colores forzados, lo elegido usa Highlight y el tramo entre dos fechas, un borde discontinuo.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el mes, la aguja y la rueda cambian al momento.',
      verified: [
        'Las teclas, el foco, los límites y los diálogos, en Chrome, Firefox y Safari (scripts/browser-checks/pickers.ts).',
        'Sin fallos de axe en claro y en oscuro: el campo abierto, y el calendario y el reloj en un diálogo.',
        'Las fechas se cuentan sin hora, así que un cambio de horario no las mueve.',
      ],
      considerations: [
        'Para una fecha que se sabe de memoria, como un cumpleaños, pon un campo: escribirla es más rápido que buscarla.',
        'El campo no va poniendo barras mientras se escribe. Eso confunde a quien usa un lector de pantalla; la fecha se arregla al salir.',
      ],
    },
    knownIssues: [
      'El calendario cuenta los años y los meses como el gregoriano, también en los idiomas que usan otro.',
    ],
    captureSpecimen: 'date-picker-single',
    workbenchStory: 'date-picker',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const on = (el: EventTarget | null, type: string, handler: (event: Event) => void) => {
        if (!el) return;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      };
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));
      const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => root.querySelector<T>(selector);
      const isEn = isEnglishDoc();
      const say = (es: string, en: string) => (isEn ? en : es);
      const locale = isEn ? 'en-US' : 'es-ES';
      const withDay = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
      const capital = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
      const done = (text: string) => showSnackbar(capital(text), { durationMs: 1600 });
      let firstDay = isEn ? 0 : 1;

      /** A calendar that says what was accepted. Returns how to draw it again, with the same dates. */
      const calendar = (id: string, options: () => DatePickerOptions): (() => void) => {
        const el = one(id);
        if (!el) return () => {};
        const nights = one('[data-pk-nights]', el);
        let picker: DatePickerHandle | null = null;
        const count = (start: Date | null, end: Date | null) => {
          if (!nights) return;
          const total = start && end ? Math.round((end.getTime() - start.getTime()) / 864e5) : 0;
          nights.textContent = total ? `${total} ${total === 1 ? say('noche', 'night') : say('noches', 'nights')}` : '';
        };
        const show = ({ start, end }: DatePickerDetail) => count(start, end);
        const draw = () => {
          const value = picker?.getValue();
          picker?.();
          picker = enhanceDatePicker(el, {
            firstDay,
            ...options(),
            onInput: show,
            onChange: ({ value: day }) => done(one<HTMLOutputElement>('output', el)?.value ?? (day ? withDay.format(day) : '')),
          });
          if (value) picker.setValue(value);
          const [start, end] = picker.getValue().split('/').map((date) => (date ? new Date(date) : null));
          count(start ?? null, end ?? null);
        };
        disposers.push(() => picker?.());
        draw();
        return draw;
      };

      calendar('#cmp-pk-docked', () => ({ value: upcoming(10) }));
      calendar('#cmp-pk-modal', () => ({ value: upcoming(10) }));

      // One day, only of the next ones if it is limited, and several
      let limited = true;
      const redraw = [
        calendar('#cmp-pk-single', () => ({ value: addDays(TODAY, 2), ...(limited ? { min: TODAY, max: addDays(TODAY, 14) } : {}) })),
        calendar('#cmp-pk-range', () => ({ valueStart: upcoming(13), valueEnd: addDays(upcoming(13), 9) })),
      ];
      const week = all<HTMLButtonElement>('[data-pk-dow]');
      const showWeek = () => week.forEach((button) => button.setAttribute('aria-pressed', String(Number(button.dataset.pkDow) === firstDay)));
      showWeek();
      week.forEach((button) =>
        on(button, 'click', () => {
          firstDay = Number(button.dataset.pkDow);
          showWeek();
          redraw.forEach((draw) => draw());
        }),
      );
      const limit = one<HTMLButtonElement>('#cmp-pk-limit');
      on(limit, 'click', () => {
        limited = !limited;
        limit!.setAttribute('aria-pressed', String(limited));
        redraw[0]!();
      });

      // Clocks
      const clockLook = { minuteStep: 5, orientation: 'vertical' as 'vertical' | 'horizontal' };
      const clocks = new Map<HTMLElement, TimePickerHandle>();
      const drawClocks = () => {
        for (const el of all('[data-pk-clock]')) {
          const before = clocks.get(el);
          const value = before?.getValue();
          before?.();
          clocks.set(el, enhanceTimePicker(el, { ...clockLook, value, onChange: ({ formatted }) => done(say(`Hora elegida: ${formatted}`, `Chosen time: ${formatted}`)) }));
        }
      };
      disposers.push(() => clocks.forEach((stop) => stop()));
      drawClocks();
      const pickLook = (attr: string, apply: (value: string) => void) => {
        const buttons = all<HTMLButtonElement>(`[${attr}]`);
        buttons.forEach((button) =>
          on(button, 'click', () => {
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            apply(button.getAttribute(attr)!);
            drawClocks();
          }),
        );
      };
      pickLook('data-pk-step', (value) => (clockLook.minuteStep = Number(value)));
      pickLook('data-pk-lay', (value) => (clockLook.orientation = value as 'vertical' | 'horizontal'));

      // Dinner: each row shows what its dialog has accepted
      const day = one('#cmp-pk-day-out');
      const hour = one('#cmp-pk-hour-out');
      if (day && hour) {
        const clockText = (h: number, m: number) => new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 1, h, m));
        day.textContent = capital(withDay.format(upcoming(21)));
        hour.textContent = clockText(20, 30);
        on(one('#cmp-pk-day'), 'change', (event) => {
          const { value } = (event as CustomEvent<DatePickerDetail>).detail;
          if (value) day.textContent = capital(withDay.format(value));
        });
        on(one('#cmp-pk-hour'), 'change', (event) => {
          const time = (event as CustomEvent<TimePickerDetail>).detail;
          hour.textContent = clockText(time.hour, time.minute);
        });
      }

      const wheelsIn = (root: ParentNode) => all<MoniScrollFieldElement>('mn-scroll-field', root);
      /** Puts every wheel back where it was. */
      const rewind = (root: ParentNode) => wheelsIn(root).forEach((el) => (el.value = el.getAttribute('value')!));

      // Thermostat: the number follows its unit
      const heat = one('#cmp-pk-heat');
      const out = one('#cmp-pk-sf-out');
      if (heat && out) {
        const [degrees, unit] = wheelsIn(heat) as [MoniScrollFieldElement, MoniScrollFieldElement];
        let shown = unit.value;
        const read = () => (out.textContent = `${degrees.value} ${shown}`);
        const change = (to: string, value: number) => {
          shown = to;
          degrees.setAttribute('items', (to === '°F' ? numbers(61, 82) : numbers(16, 28)).join(','));
          degrees.value = String(value);
        };
        on(heat, 'change', () => {
          const now = Number(degrees.value);
          if (unit.value !== shown) change(unit.value, Math.round(shown === '°C' ? now * 1.8 + 32 : (now - 32) / 1.8));
          read();
        });
        on(one('[data-pk-cancel]', heat), 'click', () => {
          unit.value = '°C';
          change('°C', 21);
          read();
        });
        on(one('[data-pk-ok]', heat), 'click', () => done(say(`Salón a ${out.textContent}`, `Living room at ${out.textContent}`)));
      }

      // Alarm
      const alarm = one('#cmp-pk-alarm');
      const alarmOut = one('#cmp-pk-sft-out');
      if (alarm && alarmOut) {
        const halves = all<HTMLButtonElement>('[data-pk-half]', alarm);
        let half = 'AM';
        const read = () => {
          halves.forEach((button) => {
            button.setAttribute('aria-checked', String(button.dataset.pkHalf === half));
            button.tabIndex = button.dataset.pkHalf === half ? 0 : -1;
          });
          alarmOut.textContent = `${wheelsIn(alarm).map((el) => el.value).join(':')} ${half}`;
        };
        halves.forEach((button, i) => {
          on(button, 'click', () => {
            half = button.dataset.pkHalf!;
            read();
          });
          on(button, 'keydown', (event) => {
            if (!(event as KeyboardEvent).key.startsWith('Arrow')) return;
            event.preventDefault();
            halves[1 - i]!.click();
            halves[1 - i]!.focus();
          });
        });
        on(alarm, 'change', read);
        on(one('#cmp-pk-sft-kb'), 'click', () => {
          const [first] = wheelsIn(alarm) as [MoniScrollFieldElement];
          first.focus();
          first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        });
        on(one('[data-pk-cancel]', alarm), 'click', () => {
          half = 'AM';
          rewind(alarm);
          read();
        });
        on(one('[data-pk-ok]', alarm), 'click', () => done(say(`Alarma a las ${alarmOut.textContent}`, `Alarm at ${alarmOut.textContent}`)));
        read();
      }

      // Camera: the three wheels share out the light of the photo
      const camera = one('#cmp-pk-camera');
      if (camera) {
        const photo = one<HTMLImageElement>('img', camera);
        const verdict = all('[data-pk-verdict]', camera);
        const develop = () => {
          const [iso, speed, aperture] = wheelsIn(camera).map((el) => el.value) as [string, string, string];
          const stops = Math.log2(Number(iso) / 400) + Math.log2(250 / Number(speed.slice(2))) + 2 * Math.log2(4 / Number(aperture.slice(2)));
          if (photo) photo.style.filter = `brightness(${(2 ** (stops * 0.34)).toFixed(2)}) contrast(${stops > 1 ? 0.92 : 1})`;
          const look = stops < -0.8 ? 'dark' : stops > 0.8 ? 'bright' : 'even';
          verdict.forEach((text) => (text.hidden = text.dataset.pkVerdict !== look));
        };
        on(camera, 'change', develop);
        on(one('#cmp-pk-sfe-reset'), 'click', () => {
          rewind(camera);
          develop();
        });
        develop();
      }

      // Pictures: still calendars
      all('[data-pk-still]').forEach((el) => {
        const busy = [2, 3, 6, 7, 8, 13, 16, 17, 20, 21, 22, 24, 28, 29];
        const month = upcoming(1);
        const kind = el.dataset.pkStill;
        const chosen = kind === 'far' ? null : kind === 'field' ? '2026-12-31' : civilDate(month.getFullYear(), month.getMonth(), kind === 'open' ? 13 : 11);
        disposers.push(enhanceDatePicker(el, { firstDay: isEn ? 0 : 1, value: chosen, isDateDisabled: (d) => kind === 'busy' && busy.includes(d.getDate()) }));
      });

      return () => {
        for (const d of disposers) d();
      };
    },
  },
];
