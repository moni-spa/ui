/** Pages of the tables, of the avatars and what goes with them, and of the containers of a layout. */

import { enhanceDataTable, enhanceSlideGroup, enhanceSplitPane, showSnackbar } from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, appCard, appScreen, filling, glyphRow, heroPhone, iconBtn, marked, markedRow, marker, navDock, optionGroup, photoBlock, px, slot, svgCallout, toggleGlyph } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';


function isEnDocument(): boolean {
  return (document.documentElement.lang || '').toLowerCase().startsWith('en');
}

function copyText(es: string, en: string): string {
  return isEnDocument() ? en : es;
}

/* Shop: products, orders and sales */

interface Product {
  name: string;
  photo: MediaKey;
  units: number;
  price: number;
}

const PRODUCTS: readonly Product[] = [
  { name: 'Taza de barro', photo: 'ceramicMug', units: 24, price: 12 },
  { name: 'Jarrón alto', photo: 'ceramicVases', units: 6, price: 34 },
  { name: 'Té matcha', photo: 'matchaCeremonial', units: 2, price: 18.5 },
  { name: 'Café de filtro', photo: 'coffeePour', units: 15, price: 14 },
  { name: 'Pan rústico', photo: 'artisanBread', units: 9, price: 6.5 },
];

type OrderState = 'new' | 'sent' | 'done' | 'back';

interface Order {
  id: number;
  name: string;
  day: number;
  state: OrderState;
  amount: number;
}

const ORDERS: readonly Order[] = [
  { id: 2046, name: 'Elena Gil', day: 12, state: 'new', amount: 48 },
  { id: 2045, name: 'Tomás Vega', day: 12, state: 'new', amount: 126.5 },
  { id: 2044, name: 'Nora Díaz', day: 11, state: 'sent', amount: 32 },
  { id: 2043, name: 'Leo Martín', day: 10, state: 'sent', amount: 74.5 },
  { id: 2042, name: 'Iris Soto', day: 9, state: 'done', amount: 18.5 },
  { id: 2041, name: 'Hugo Rey', day: 8, state: 'back', amount: 95 },
];

const ORDER_STATE: Record<OrderState, readonly [es: string, en: string, tone: string, ink: string]> = {
  new: ['Nuevo', 'New', 'primary-container', 'on-primary-container'],
  sent: ['Enviado', 'Sent', 'secondary-container', 'on-secondary-container'],
  done: ['Entregado', 'Delivered', 'surface-container-highest', 'on-surface-variant'],
  back: ['Devuelto', 'Returned', 'error-container', 'on-error-container'],
};

const CLIENTS: readonly (readonly [name: string, city: string, spent: number])[] = [
  ['Elena Gil', 'Granada', 312],
  ['Tomás Vega', 'Bilbao', 86.5],
  ['Nora Díaz', 'Granada', 1240],
  ['Leo Martín', 'Sevilla', 74.5],
  ['Iris Soto', 'Valencia', 418],
  ['Hugo Rey', 'Granada', 95],
  ['Alba Ruiz', 'Bilbao', 203.5],
  ['Marc Pons', 'Valencia', 57],
  ['Sara Lago', 'Sevilla', 640],
];

const grouped = (units: number | string, en = false): string => String(units).replace(/\B(?=(\d{3})+$)/g, en ? ',' : '.');
const money = (amount: number, en = false): string => {
  const [units, cents] = amount.toFixed(2).split('.') as [string, string];
  return en ? `€${grouped(units, en)}.${cents}` : `${grouped(units)},${cents}\u00a0€`;
};

const statePill = (state: OrderState, en = false): string => {
  const [es, english, tone, ink] = ORDER_STATE[state];
  return `<span class="mn-label-medium" style="display: inline-block; padding: 4px 10px; border-radius: 8px; white-space: nowrap; background: var(--mn-color-${tone}); color: var(--mn-color-${ink})">${en ? english : es}</span>`;
};

interface ColumnOptions {
  num?: boolean;
  /** Its name in the state of the table. */
  key?: string;
  /** Leaves the table when there is no room for it. */
  roomy?: boolean;
  marker?: number;
}

const columnAttrs = (opts: ColumnOptions): string => `${opts.num ? ' class="mn-table-num"' : ''}${opts.roomy ? ' data-doc-roomy' : ''}`;

const head = (label: string, opts: ColumnOptions = {}): string =>
  `<th scope="col"${columnAttrs(opts)}${opts.key ? ` data-mn-key="${opts.key}"` : ''}>${opts.marker ? `${marker(opts.marker)}<span>${label}</span>` : label}</th>`;

/** `value` is what it sorts by, when it is not its text. */
const cell = (content: string, opts: ColumnOptions = {}, value = ''): string => `<td${columnAttrs(opts)}${value ? ` data-mn-value="${value}"` : ''}>${content}</td>`;

interface TableOptions {
  /** Names a table people can scroll. */
  label?: string;
  attrs?: string;
  style?: string;
  wrap?: string;
}

/** Table that fills its card from side to side. */
const plainTable = (content: string, opts: TableOptions = {}): string =>
  `<div class="mn-table-container"${opts.label ? ` tabindex="0" role="region" aria-label="${opts.label}"` : ''} style="border: 0; border-radius: 0; background: transparent${opts.wrap ? `; ${opts.wrap}` : ''}"><table class="mn-table"${opts.attrs ? ` ${opts.attrs}` : ''}${opts.style ? ` style="${opts.style}"` : ''}>${content}</table></div>`;

/** The same, with what the library adds to it. */
const dataTable = (attrs: string, content: string, opts: TableOptions = {}): string => `<div class="mn-data-table"${attrs ? ` ${attrs}` : ''}>${plainTable(content, opts)}</div>`;

/** Title of a table; while rows are picked it counts them and offers what to do. */
const tableBar = (title: string, note: string, actions: string, n?: number): string => `
  <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; min-block-size: 56px; padding-inline: 20px 8px">
    <span class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 8px"><span class="mn-title-large" data-tbl-title aria-live="polite">${title}</span>${marker(n)}</span>
    <span data-tbl-idle class="mn-label-medium mn-text-muted" style="padding-inline-end: 12px; white-space: nowrap">${note}</span>
    <span data-tbl-picked hidden><span class="mn-row" style="gap: 4px; flex-wrap: nowrap">${actions}${iconBtn('Quitar la selección', ICONS.close, { attrs: 'data-tbl-clear' })}</span></span>
  </div>`;

/** Card that holds a table; `wide` ones shrink whole on phones. The header keeps its own tone in dark. */
const tableCard = (content: string, opts: { width?: number; attrs?: string; wide?: boolean } = {}): string =>
  `<div class="doc-mini-app${opts.wide ? ' doc-mini-app--window' : ''}"${opts.attrs ? ` ${opts.attrs}` : ''} style="max-inline-size: ${opts.width ? `${opts.width}px` : 'none'}; border-radius: 20px; background: var(--doc-demo-card); --mn-color-surface-container: light-dark(var(--mn-color-surface-container-high), var(--mn-color-surface-container-highest))">${content}</div>`;

const productRows = (from = 0, to = 4): string => PRODUCTS.slice(from, to).map((product) => `<tr>${cell(product.name)}${cell(money(product.price), { num: true })}</tr>`).join('');
const PRODUCT_HEAD = `<thead><tr>${head('Producto')}${head('Precio', { num: true })}</tr></thead>`;

/** Product and price, for comparing one property of the table at a time. */
const priceTable = (attrs = '', body = `<tbody>${productRows()}</tbody>`): string => tableCard(plainTable(PRODUCT_HEAD + body, { attrs }));

const SALES: readonly (readonly [month: string, mugs: number, vases: number, tea: number, coffee: number])[] = [
  ['Enero', 38, 12, 21, 64],
  ['Febrero', 34, 9, 24, 58],
  ['Marzo', 41, 14, 19, 61],
  ['Abril', 45, 16, 22, 55],
  ['Mayo', 52, 21, 18, 49],
  ['Junio', 42, 18, 24, 46],
  ['Julio', 36, 15, 12, 38],
  ['Agosto', 29, 11, 9, 31],
  ['Septiembre', 44, 17, 20, 52],
  ['Octubre', 49, 19, 27, 63],
  ['Noviembre', 58, 26, 31, 71],
  ['Diciembre', 83, 42, 36, 88],
];
const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0);
const salesRow = (label: string, values: readonly number[], tag: 'th' | 'td' = 'td'): string =>
  `<tr><${tag}${tag === 'th' ? ' scope="row"' : ''}>${label}</${tag}>${values.map((value) => cell(String(value), { num: true })).join('')}${cell(`<strong class="mn-emphasized">${grouped(sum(values))}</strong>`, { num: true })}</tr>`;

/** Three orders for the usage guides. */
const guideTable = (second: string, rows: readonly (readonly [name: string, value: string])[], num = false): string =>
  tableCard(plainTable(`<thead><tr>${head('Cliente')}${head(second, { num })}</tr></thead><tbody>${rows.map(([name, value]) => `<tr>${cell(name)}${cell(value, { num })}</tr>`).join('')}</tbody>`), { width: 312 });

/* Team behind an exhibition */

type Presence = 'free' | 'away' | 'busy' | 'off';

const PRESENCE: Record<Presence, readonly [label: string, role: string]> = {
  free: ['Disponible', 'success'],
  away: ['Ausente', 'warning'],
  busy: ['No molestar', 'error'],
  off: ['Sin conexión', 'outline'],
};

interface Person {
  name: string;
  task: string;
  presence: Presence;
  photo?: MediaKey;
  tone?: 'primary' | 'secondary' | 'tertiary';
}

const TEAM: readonly Person[] = [
  { name: 'Elena Gil', task: 'Fotografía', presence: 'free', photo: 'portraitStudio1' },
  { name: 'Tomás Vega', task: 'Diseño', presence: 'busy', photo: 'portraitStudio2' },
  { name: 'Nora Díaz', task: 'Coordinación', presence: 'away', tone: 'tertiary' },
  { name: 'Leo Martín', task: 'Montaje', presence: 'off', tone: 'secondary' },
  { name: 'Iris Soto', task: 'Textos', presence: 'free', tone: 'primary' },
  { name: 'Hugo Rey', task: 'Luces', presence: 'free', tone: 'tertiary' },
  { name: 'Ana Ríos', task: 'Sonido', presence: 'away', tone: 'secondary' },
];

interface AvatarOptions {
  size?: 32 | 40 | 56;
  /** Dot that says whether the person can be reached. */
  presence?: boolean;
  eager?: boolean;
  attrs?: string;
}

const avatarSize = (size: number): string => (size === 32 ? ' data-mn-size="s"' : size === 56 ? ' data-mn-size="l"' : '');

/** Photo or initial of a person. */
function avatar(person: Person, { size = 40, presence, eager, attrs = '' }: AvatarOptions = {}): string {
  const tone = person.tone && person.tone !== 'primary' ? ` data-mn-variant="${person.tone}"` : '';
  const face = `<span class="mn-avatar"${avatarSize(size)}${tone}${person.photo ? '' : ' aria-hidden="true"'}${attrs ? ` ${attrs}` : ''}>${person.photo ? mediaImg(person.photo, '', { eager }) : person.name.charAt(0)}</span>`;
  if (!presence) return face;
  const dot = size === 56 ? 14 : size === 40 ? 12 : 10;
  const color = `var(--mn-color-${PRESENCE[person.presence][1]})`;
  const fill = person.presence === 'off' ? `background: var(--doc-demo-card); box-shadow: inset 0 0 0 3px ${color}` : `background: ${color}`;
  return `<span class="mn-badge-anchor">${face}<span class="mn-badge" data-mn-outlined data-mn-position="bottom-end" aria-hidden="true" style="--mn-badge-dot-size: ${dot}px; --mn-badge-ring-color: var(--doc-demo-card); ${fill}"></span></span>`;
}

/** Faces that overlap, over a white card. */
const faces = (inside: string, style = ''): string => `<span class="mn-avatar-group" style="--mn-avatar-ring-color: var(--doc-demo-card)${style ? `; ${style}` : ''}">${inside}</span>`;

/** Someone without a profile. */
const guest = (size = ''): string => `<span class="mn-avatar"${size} data-mn-variant="surface" aria-hidden="true">${icon(ICONS.person, size ? 28 : 22)}</span>`;

/** Row of a person: avatar, two lines and what comes after. */
const personRow = (person: Person, end = '', opts: AvatarOptions = {}): string => `
  <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 14px; min-block-size: 56px">
    ${avatar(person, opts)}
    <span class="mn-stack" style="gap: 1px; flex: 1 1 auto; min-inline-size: 0"><span class="mn-title-small mn-emphasized mn-truncate">${person.name}</span><span class="mn-body-small mn-text-muted mn-truncate">${person.task}</span></span>
    ${end}
  </div>`;

const presenceText = (person: Person): string => `<span class="mn-label-medium mn-text-muted" style="white-space: nowrap">${PRESENCE[person.presence][0]}</span>`;

const line = (width: string, height = 12): string => `<span class="mn-skeleton" aria-hidden="true" style="inline-size: ${width}; block-size: ${height}px"></span>`;

/** The place a person takes while the list arrives. */
const personBone = (first: string, second: string): string => `
  <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 14px; min-block-size: 56px">
    <span class="mn-skeleton" data-mn-shape="circle" aria-hidden="true" style="inline-size: 40px; block-size: 40px; flex-shrink: 0"></span>
    <span class="mn-stack" style="gap: 8px; flex: 1 1 auto; min-inline-size: 0">${line(first)}${line(second, 10)}</span>
  </div>`;

type NoticeTone = 'info' | 'success' | 'warning' | 'error' | 'primary' | 'secondary' | 'tertiary';

/** Message that stays next to what it talks about. */
const notice = (tone: NoticeTone, path: string, title: string, text: string, opts: { action?: string; attrs?: string; close?: boolean } = {}): string => `
  <div class="mn-callout" data-mn-variant="${tone}"${opts.attrs ? ` ${opts.attrs}` : ''}>
    ${path ? `<span class="mn-callout-icon" aria-hidden="true">${icon(path, 24)}</span>` : ''}
    <strong class="mn-title-small mn-emphasized">${title}</strong>
    <span class="mn-body-medium">${text}</span>
    ${opts.action ? `<div class="mn-callout-actions"><button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">${opts.action}</button></div>` : ''}
    ${opts.close ? `<span class="mn-callout-close">${iconBtn('Cerrar el aviso', ICONS.close, { size: 'xs', attrs: 'data-notice-close' })}</span>` : ''}
  </div>`;

/** What a screen says while there is nothing in it. */
const emptyState = (path: string, title: string, text: string, action: string, variant: 'tonal' | 'outlined'): string => `
  <div class="mn-empty-state" style="margin-block: auto">
    <span class="mn-empty-state-icon" aria-hidden="true">${icon(path, 40)}</span>
    <span class="mn-empty-state-title mn-title-medium">${title}</span>
    <span class="mn-body-medium">${text}</span>
    <div class="mn-empty-state-actions"><button type="button" class="mn-button" data-mn-variant="${variant}">${action}</button></div>
  </div>`;

/** The same news card twice, one over the other: its bones and what they stand for. */
const newsCard = (attrs = ''): string => `
  <div class="doc-mini-app" ${attrs} style="max-inline-size: none; border-radius: 22px; background: var(--doc-demo-card)">
    <div style="display: grid; padding: 14px">
      <div class="mn-stack" data-news-bones style="grid-area: 1 / 1; gap: 14px">
        <span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true" style="block-size: 148px; border-radius: 14px"></span>
        ${personBone('46%', '30%')}
        <span class="mn-stack" style="gap: 10px; padding-block: 5px">${line('100%')}${line('72%')}</span>
      </div>
      <div class="mn-stack" data-news-body style="grid-area: 1 / 1; gap: 14px; transition: opacity 240ms ease">
        ${photoBlock('modernPavilion', 148, { radius: 14 })}
        ${personRow(TEAM[0]!).replace('Fotografía', 'Hace 2 h')}
        <span class="mn-body-medium" style="min-block-size: 44px">La primera sala ya está lista. Faltan las luces y dos marcos.</span>
      </div>
    </div>
  </div>`;

/* Notes app that fits every window */

interface Note {
  key: string;
  photo: MediaKey;
  title: string;
  /** Folder and day. */
  meta: string;
  text: string;
  items: readonly string[];
}

const NOTES: readonly Note[] = [
  { key: 'lake', photo: 'pineLake', title: 'Lago de montaña', meta: 'Viajes · 12 jun', text: 'Salir antes de las siete y llevar abrigo.', items: ['Botas', 'Termo con café', 'Mapa de la ruta'] },
  { key: 'bread', photo: 'artisanBread', title: 'Pan del domingo', meta: 'Recetas · 9 jun', text: 'La masa reposa toda la noche en la nevera.', items: ['500 g de harina', '350 g de agua', '10 g de sal'] },
  { key: 'plants', photo: 'botanicalStudio', title: 'Plantas del salón', meta: 'Casa · 5 jun', text: 'Regar los martes y girar las macetas.', items: ['Abono', 'Tierra nueva', 'Dos macetas'] },
  { key: 'coast', photo: 'coastalSunset', title: 'Paseo por la costa', meta: 'Viajes · 1 jun', text: 'Cinco kilómetros, casi todo llano.', items: ['Agua', 'Gorra', 'Bocadillos'] },
];

const noteThumb = (photo: MediaKey, eager = false): string => mediaImg(photo, '', { className: 'mn-list-item-media', style: 'inline-size: 48px; block-size: 48px; border-radius: 12px', eager });

/** Notes to choose from; the first one is open. `still` ones are only a picture. */
const noteList = (count = NOTES.length, opts: { eager?: boolean; still?: boolean } = {}): string => `
  <div class="mn-list" data-mn-variant="segmented" style="--mn-density: -2">${NOTES.slice(0, count)
    .map((note, i) => {
      const body = `${noteThumb(note.photo, opts.eager)}<span class="mn-list-item-body"><span class="mn-list-item-headline mn-truncate">${note.title}</span><span class="mn-list-item-supporting mn-truncate">${note.meta}</span></span>`;
      return opts.still
        ? `<div class="mn-list-item"${i === 0 ? ' data-mn-selected' : ''}>${body}</div>`
        : `<button type="button" class="mn-list-item" data-note-pick="${note.key}"${i === 0 ? ' data-mn-selected aria-current="true"' : ''}>${body}</button>`;
    })
    .join('')}</div>`;

const noteTask = (item: string): string => `<label class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 12px; cursor: pointer"><span class="mn-checkbox" style="min-inline-size: 24px; min-block-size: 24px"><input type="checkbox" aria-label="${item}" /></span><span class="mn-body-medium">${item}</span></label>`;

/** Every note, with only the open one in view. */
const noteViews = (photoHeight: number, opts: { count?: number; eager?: boolean; tasks?: boolean } = {}): string =>
  NOTES.slice(0, opts.count ?? NOTES.length)
    .map(
      (note, i) => `
      <div data-note-view="${note.key}"${i ? ' hidden' : ''}>
        <div class="mn-stack" style="gap: 12px">
          ${photoBlock(note.photo, photoHeight, { radius: 18, eager: opts.eager })}
          <span class="mn-stack" style="gap: 2px"><span class="mn-title-large">${note.title}</span><span class="mn-body-small mn-text-muted">${note.meta}</span></span>
          <span class="mn-body-medium">${note.text}</span>
          ${opts.tasks === false ? '' : `<div class="mn-stack" style="gap: 12px">${note.items.map(noteTask).join('')}</div>`}
        </div>
      </div>`,
    )
    .join('');

/** Way back to the list; it only shows where a single pane fits. */
const paneBack = `<div data-pane-back style="margin: 0 0 6px -8px">${iconBtn('Volver a las notas', ICONS.arrowBack)}</div>`;

const paneTitle = (title: string): string => `<div class="mn-title-large" style="padding: 6px 6px 14px">${title}</div>`;

const SHELF: readonly (readonly [photo: MediaKey, title: string, folder: string])[] = [
  ['pineLake', 'Lago de montaña', 'travel'],
  ['artisanBread', 'Pan del domingo', 'food'],
  ['botanicalStudio', 'Plantas del salón', 'home'],
  ['coastalSunset', 'Paseo por la costa', 'travel'],
  ['ceramicMug', 'Taller de barro', 'ideas'],
  ['vinylTurntable', 'Discos por oír', 'music'],
  ['coffeePour', 'Café para dos', 'food'],
  ['alpineCamp', 'Primera acampada', 'travel'],
  ['modernPavilion', 'Casa de verano', 'ideas'],
  ['concertStage', 'Prueba de sonido', 'work'],
  ['ceramicVases', 'Para Nora', 'gifts'],
  ['forestTrail', 'Sendero corto', 'sport'],
];
const FOLDERS: readonly (readonly [key: string, label: string])[] = [
  ['all', 'Todas'],
  ['travel', 'Viajes'],
  ['food', 'Recetas'],
  ['home', 'Casa'],
  ['ideas', 'Ideas'],
  ['music', 'Música'],
  ['work', 'Trabajo'],
  ['gifts', 'Regalos'],
  ['sport', 'Deporte'],
];

const shelfCard = ([photo, title, folder]: (typeof SHELF)[number], height = 104): string =>
  `<div data-shelf="${folder}"><div class="mn-stack" style="gap: 8px">${photoBlock(photo, height, { radius: 16 })}<span class="mn-title-small mn-emphasized mn-truncate">${title}</span></div></div>`;

const RAIL: readonly (readonly [path: string, label: string])[] = [
  [ICONS.edit, 'Notas'],
  [ICONS.folder, 'Carpetas'],
  [ICONS.star, 'Favoritas'],
];
const railItems = RAIL.map(([path, label], i) => `<span class="mn-nav-item"${i === 0 ? ' aria-current="page"' : ''}><span class="mn-nav-item-pill">${icon(path, 24)}</span><span>${label}</span></span>`).join('');

/** Outline of a screen: rounded bars stand for text. */
const bar = (width: string, height = 6): string => `<span style="display: block; inline-size: ${width}; block-size: ${height}px; border-radius: 999px; background: color-mix(in srgb, var(--mn-color-on-surface) 16%, transparent)"></span>`;
const sketchPhoto = (photo: MediaKey, style: string): string => `<span style="display: block; overflow: hidden; flex-shrink: 0; ${style}">${mediaImg(photo, '')}</span>`;
const sketchRow = (photo: MediaKey, first: string, second: string, on = false): string =>
  `<span style="display: flex; align-items: center; gap: 8px; padding: 6px; border-radius: 10px; background: ${on ? 'var(--mn-color-secondary-container)' : 'var(--mn-color-surface-container)'}">${sketchPhoto(photo, 'inline-size: 28px; block-size: 28px; border-radius: 8px')}<span style="display: grid; gap: 6px; flex: 1 1 auto">${bar(first)}${bar(second, 5)}</span></span>`;
const sketchDot = (on = false): string => `<span style="inline-size: 18px; block-size: 10px; border-radius: 999px; background: ${on ? 'var(--mn-color-secondary-container)' : 'color-mix(in srgb, var(--mn-color-on-surface) 12%, transparent)'}"></span>`;
const DEVICE = 'border: 4px solid color-mix(in srgb, var(--mn-color-on-surface) 26%, var(--mn-color-surface)); background: var(--mn-color-surface); box-sizing: border-box; overflow: hidden; box-shadow: var(--mn-elevation-2)';

/** One app on a tablet, with two panes, and on a phone, with one. */
const devices = `
  <div aria-hidden="true" style="display: flex; align-items: flex-end">
    <div style="${DEVICE}; display: grid; grid-template-columns: 34px 112px minmax(0, 1fr); inline-size: 276px; block-size: 196px; border-radius: 20px">
      <span style="display: grid; align-content: start; justify-items: center; gap: 12px; padding-block: 18px">${sketchDot(true)}${sketchDot()}${sketchDot()}</span>
      <span style="display: grid; align-content: start; gap: 4px; padding: 12px 4px 0 0">${sketchRow('pineLake', '88%', '56%', true)}${sketchRow('artisanBread', '70%', '48%')}${sketchRow('botanicalStudio', '80%', '40%')}${sketchRow('coastalSunset', '64%', '52%')}</span>
      <span style="display: grid; align-content: start; gap: 9px; padding: 12px 12px 0 8px">${sketchPhoto('pineLake', 'inline-size: 100%; block-size: 88px; border-radius: 12px')}${bar('62%', 8)}${bar('54%')}${bar('44%')}</span>
    </div>
    <div style="${DEVICE}; position: relative; display: flex; flex-direction: column; justify-content: space-between; inline-size: 104px; block-size: 184px; margin: 0 0 -22px -46px; border-radius: 20px">
      <span style="display: grid; gap: 4px; padding: 12px 6px 0">${sketchRow('pineLake', '88%', '56%', true)}${sketchRow('artisanBread', '70%', '48%')}${sketchRow('botanicalStudio', '80%', '40%')}</span>
      <span style="display: flex; justify-content: space-around; padding: 9px 8px">${sketchDot(true)}${sketchDot()}${sketchDot()}</span>
    </div>
  </div>`;

/** Desktop window drawn smaller, for the guides. */
const smallWindow = (body: string): string => `
  <div aria-hidden="true" class="doc-mini-app" style="max-inline-size: 328px; block-size: 216px; border-radius: 16px; background: var(--doc-demo-card)">
    <div style="zoom: 0.54; flex: 1 1 auto; min-block-size: 0; overflow: hidden">${body}</div>
  </div>`;
const FOOT = 'display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-shrink: 0; padding: 10px 12px 10px 20px; border-block-start: 1px solid var(--mn-color-outline-variant)';
const LONG_TEXT =
  'La masa se prepara la tarde anterior. Mezcla la harina con el agua, espera media hora y añade la sal. Dobla la masa cuatro veces, con media hora de descanso entre una y otra, y déjala toda la noche en la nevera. Por la mañana, calienta el horno con la olla dentro, haz un corte en el centro y hornea el pan tapado durante veinticinco minutos.';

export const SHARD_10_COMPONENTS: readonly ComponentDocDef[] = [
  /* ==========================================================================
   * 1. DATA TABLE
   * ======================================================================== */
  {
    slug: 'data-table',
    title: 'Tabla de datos',
    category: 'Contención',
    icon: ICONS.grid,
    summary: 'Filas y columnas para comparar datos, ordenarlos y elegir varios a la vez.',
    keywords: [
      'table',
      'tabla',
      'data-table',
      'sticky',
      'striped',
      'compact',
      'comfortable',
      'spacious',
      'tabular-nums',
      'aria-sort',
      'seleccion',
      'densidad',
      'filtro',
      'paginas',
      'mn-data-table',
      'enhanceDataTable',
    ],
    elements: ['mn-data-table'],
    cssModule: 'containment.min.css',
    cardPreview: `
      <div aria-hidden="true" style="inline-size: min(244px, 100%); pointer-events: none">
        ${tableCard(plainTable(`${PRODUCT_HEAD}<tbody>${productRows(0, 3).replace('<tr>', '<tr aria-selected="true">')}</tbody>`, { attrs: 'data-mn-spacing="compact"' }))}
      </div>
    `,
    heroPreview: heroPhone(
      tableBar('Productos', '5 en la tienda', `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-tbl-restock>${icon(ICONS.add, 20)}<span>Reponer</span></button>`) +
        dataTable(
          'data-mn-selectable',
          `<thead><tr>${head('Producto', { key: 'name' })}${head('Unidades', { key: 'units', num: true })}${head('Precio', { key: 'price', num: true, roomy: true })}</tr></thead>
          <tbody>${PRODUCTS.map(
            (product) =>
              `<tr data-mn-value="${product.photo}">${cell(`<span class="mn-row" style="align-items: center; gap: 12px; flex-wrap: nowrap"><span class="doc-mini-media" style="inline-size: 36px; block-size: 36px; aspect-ratio: 1; border-radius: 10px; flex-shrink: 0">${mediaImg(product.photo, '', { eager: true })}</span><span>${product.name}</span></span>`)}${cell(`<span data-tbl-units${product.units <= 5 ? ' data-low' : ''}>${product.units}</span>`, { num: true })}${cell(money(product.price), { num: true, roomy: true })}</tr>`,
          ).join('')}</tbody>`,
          { label: 'Productos', style: '--mn-density: -3' },
        ),
      { live: true, width: 480, padding: '14px 0 0', attrs: 'id="cmp-tbl-hero"' },
    ),
    overview: {
      introLead:
        'Una tabla de datos reúne muchos registros en filas y columnas para compararlos, ordenarlos y actuar sobre varios a la vez.',
      introFigure: {
        preview: `
          <div style="inline-size: 100%; max-inline-size: 328px">
            ${tableCard(
              `<div class="mn-title-medium mn-emphasized" style="padding: 16px 16px 12px">Ventas de junio</div>${plainTable(
                `<thead><tr>${head('Producto')}${head('Uds.', { num: true })}${head('Importe', { num: true })}</tr></thead>
                <tbody>${(
                  [
                    ['Taza de barro', 42, 504],
                    ['Jarrón alto', 18, 612],
                    ['Té matcha', 24, 444],
                  ] as const
                )
                  .map(([name, units, amount]) => `<tr>${cell(name)}${cell(String(units), { num: true })}${cell(`${amount}\u00a0€`, { num: true })}</tr>`)
                  .join('')}</tbody>
                <tfoot><tr>${cell('Total')}${cell('84', { num: true })}${cell('1.560\u00a0€', { num: true })}</tr></tfoot>`,
              )}`,
            )}
          </div>
        `,
        caption:
          'Las cifras se alinean al final para compararlas de un vistazo, y el total cierra la tabla.',
      },
      highlights: [
        'Cada columna se ordena con un toque en su cabecera, y un buscador filtra las filas.',
        'Se eligen varias filas y se actúa sobre todas a la vez.',
        'La cabecera y el total siguen a la vista mientras se recorre la tabla.',
        'Tres alturas de fila, y bandas alternas para seguir la línea en tablas anchas.',
      ],
      examples: [
        {
          id: 'cmp-tbl-select',
          title: 'Orden y selección',
          description: 'Toca una cabecera para ordenar. Elige varios pedidos y envíalos todos juntos.',
          preview: tableCard(
            tableBar('Pedidos', 'Esta semana', `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-tbl-send>${icon(ICONS.send, 20)}<span>Enviar</span></button>`, 2) +
              dataTable(
                'data-mn-selectable',
                `<thead><tr>${head('Pedido', { key: 'id', roomy: true })}${head('Cliente', { key: 'name', marker: 1 })}${head('Fecha', { key: 'day', roomy: true })}${head('Estado', { key: 'state' })}${head('Importe', { key: 'amount', num: true })}</tr></thead>
                <tbody>${ORDERS.map(
                  (order) =>
                    `<tr data-mn-value="${order.id}">${cell(String(order.id), { roomy: true })}${cell(order.name)}${cell(`${order.day} jun`, { roomy: true }, `2026-06-${String(order.day).padStart(2, '0')}`)}${cell(`<span data-tbl-state>${statePill(order.state)}</span>`)}${cell(money(order.amount), { num: true })}</tr>`,
                ).join('')}</tbody>
                <tfoot><tr>${cell('', { roomy: true })}${cell(`<span class="mn-row" style="align-items: center; gap: 8px; flex-wrap: nowrap"><span data-tbl-label aria-live="polite">Total</span>${marker(3)}</span>`)}${cell('', { roomy: true })}<td></td><td class="mn-table-num" data-tbl-total>${money(sum(ORDERS.map((order) => order.amount)))}</td></tr></tfoot>`,
                { label: 'Pedidos', style: '--mn-density: -1' },
              ),
            { width: 720, attrs: 'id="cmp-tbl-orders"', wide: true },
          ),
          code: `<div class="mn-data-table" data-mn-selectable>
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Pedidos">
    <table class="mn-table">
      <thead>
        <tr>
          <th scope="col">Cliente</th>
          <th scope="col">Fecha</th>
          <th scope="col" class="mn-table-num">Importe</th>
        </tr>
      </thead>
      <tbody>
        <tr data-mn-value="2046">
          <td>Elena Gil</td>
          <td data-mn-value="2026-06-12">12 jun</td>
          <td class="mn-table-num">48,00 €</td>
        </tr>
      </tbody>
      <tfoot>
        <tr><td>Total</td><td></td><td class="mn-table-num">48,00 €</td></tr>
      </tfoot>
    </table>
  </div>
</div>`,
          legend: [
            { num: 1, label: 'Cabecera', detail: '· otro toque invierte el orden' },
            { num: 2, label: 'Título', detail: '· cuenta los elegidos y ofrece qué hacer' },
            { num: 3, label: 'Total', detail: '· suma solo lo que eliges' },
          ],
        },
        {
          id: 'cmp-tbl-filter',
          title: 'Buscador, páginas y columnas',
          description: 'Escribe «gra» para ver los de Granada. El botón de arriba esconde columnas, y lo elegido se guarda al cambiar de página.',
          preview: tableCard(
            `<div style="padding: 16px">
              <div id="cmp-tbl-data" class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-column-menu data-mn-page-sizes="4 8">
                <div class="mn-table-container" tabindex="0" role="region" aria-label="Clientes">
                  <table class="mn-table">
                    <thead><tr>${head('Cliente', { key: 'name' })}${head('Ciudad', { key: 'city' })}${head('Compras', { key: 'spent', num: true })}</tr></thead>
                    <tbody>${CLIENTS.map(([name, city, spent]) => `<tr>${cell(name)}${cell(city)}${cell(money(spent), { num: true })}</tr>`).join('')}</tbody>
                  </table>
                </div>
              </div>
            </div>`,
            { width: 640 },
          ),
          code: `<div class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-column-menu data-mn-page-sizes="4 8">
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Clientes">
    <table class="mn-table">
      <thead>
        <tr><th scope="col">Cliente</th><th scope="col">Ciudad</th><th scope="col" class="mn-table-num">Compras</th></tr>
      </thead>
      <tbody>
        <tr data-mn-value="elena"><td>Elena Gil</td><td>Granada</td><td class="mn-table-num">312,00 €</td></tr>
        <tr data-mn-value="tomas"><td>Tomás Vega</td><td>Bilbao</td><td class="mn-table-num">86,50 €</td></tr>
      </tbody>
    </table>
  </div>
</div>`,
        },
        {
          id: 'cmp-tbl-spacing',
          title: 'Altura',
          description: 'Más o menos aire entre filas. Las bandas alternas ayudan a no perder la línea.',
          preview: `
            <div id="cmp-tbl-heights" style="inline-size: 100%">
              ${markedRow([priceTable('data-mn-spacing="compact"'), priceTable(), priceTable('data-mn-spacing="spacious"')].map((table, i) => marked(i + 1, slot(244, table))), '26px 24px')}
            </div>
          `,
          controls: optionGroup('Filas', 'data-tbl-rows', [['plain', 'Lisas'], ['striped', 'Alternas']]),
          code: `<!-- 1. Compacta -->
<table class="mn-table" data-mn-spacing="compact">...</table>

<!-- 2. Normal -->
<table class="mn-table">...</table>

<!-- 3. Amplia -->
<table class="mn-table" data-mn-spacing="spacious">...</table>

<!-- Con bandas alternas -->
<table class="mn-table" data-mn-striped>...</table>`,
          legend: [
            { num: 1, label: 'Compacta', detail: '· muchas filas a la vista' },
            { num: 2, label: 'Normal', detail: '· la medida habitual' },
            { num: 3, label: 'Amplia', detail: '· pocas filas, leídas con calma' },
          ],
        },
        {
          id: 'cmp-tbl-states',
          title: 'Estados',
          description: 'La cabecera no cambia mientras llegan los datos ni cuando todavía no hay ninguno.',
          preview: markedRow(
            [
              tableCard(dataTable('', `${PRODUCT_HEAD}<tbody>${productRows(0, 5)}</tbody>`)),
              tableCard(dataTable('data-mn-loading', `${PRODUCT_HEAD}<tbody></tbody>`, { label: 'Productos en camino' })),
              tableCard(
                dataTable(
                  'data-tbl-shop',
                  `${PRODUCT_HEAD}<tbody><tr data-mn-empty-row><td colspan="2" style="block-size: 264px; box-sizing: border-box; padding: 0 16px"><div class="mn-empty-state" style="padding: 0; gap: 10px"><span aria-hidden="true" style="color: var(--mn-color-primary)">${icon(ICONS.cart, 32)}</span><span class="mn-body-medium">Aún no hay productos</span><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-tbl-fill>Añadir</button></div></td></tr></tbody>
                  <tfoot hidden><tr><td colspan="2" style="padding-block: 10px; text-align: center"><button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-tbl-void>Vaciar</button></td></tr></tfoot>`,
                ) + `<template data-tbl-stock>${productRows()}</template>`,
              ),
            ].map((table, i) => marked(i + 1, slot(244, table))),
            '26px 24px',
          ),
          code: `<!-- 2. Cargando -->
<div class="mn-data-table" data-mn-loading>
  <table class="mn-table">
    <thead>...</thead>
    <tbody></tbody>
  </table>
</div>

<!-- 3. Vacía -->
<tbody>
  <tr data-mn-empty-row>
    <td colspan="2">
      <div class="mn-empty-state">
        <svg>...</svg>
        <span class="mn-body-medium">Aún no hay productos</span>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Añadir</button>
      </div>
    </td>
  </tr>
</tbody>`,
          legend: [
            { num: 1, label: 'Con datos', detail: '· lo habitual' },
            { num: 2, label: 'Cargando', detail: '· un hueco donde irá cada dato' },
            { num: 3, label: 'Vacía', detail: '· dice qué falta y cómo empezar' },
          ],
        },
        {
          id: 'cmp-tbl-scroll',
          title: 'Desplazamiento',
          description: 'Recorre los doce meses: la cabecera y el total no se mueven de su sitio.',
          preview: tableCard(
            `<div class="mn-title-large" style="padding: 16px 20px 12px">Ventas del año</div>${plainTable(
              `<thead><tr><th scope="col"><span class="mn-row" style="align-items: center; gap: 8px; flex-wrap: nowrap"><span>Mes</span>${marker(1)}</span></th>${head('Tazas', { num: true })}${head('Jarrones', { num: true })}${head('Té', { num: true })}${head('Café', { num: true })}${head('Total', { num: true })}</tr></thead>
              <tbody>${SALES.map(([month, ...units]) => salesRow(month, units)).join('')}</tbody>
              <tfoot>${salesRow(`<span class="mn-row" style="align-items: center; gap: 8px; flex-wrap: nowrap"><span>Año</span>${marker(2)}</span>`, [1, 2, 3, 4].map((column) => sum(SALES.map((month) => month[column] as number))))}</tfoot>`,
              { label: 'Ventas del año', attrs: 'data-mn-striped', wrap: 'max-block-size: 316px' },
            )}`,
            { width: 640, wide: true },
          ),
          code: `<div class="mn-table-container" tabindex="0" role="region" aria-label="Ventas del año" style="max-block-size: 316px">
  <table class="mn-table" data-mn-striped>
    <thead>...</thead>
    <tbody>...</tbody>
    <tfoot>...</tfoot>
  </table>
</div>`,
          legend: [
            { num: 1, label: 'Cabecera', detail: '· siempre se sabe qué es cada columna' },
            { num: 2, label: 'Total', detail: '· siempre en la última línea visible' },
          ],
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Cifras al final, con los mismos decimales',
          caption: 'Las unidades quedan una debajo de otra y la cantidad mayor se ve sin leer.',
          preview: guideTable('Importe', [['Elena Gil', '48,00\u00a0€'], ['Tomás Vega', '126,50\u00a0€'], ['Nora Díaz', '32,00\u00a0€']], true),
        },
        {
          kind: 'dont',
          title: 'Cada cifra a su manera',
          caption: 'Sin alinear y con decimales distintos, hay que leerlas una por una.',
          preview: guideTable('Importe', [['Elena Gil', '48\u00a0€'], ['Tomás Vega', '126,50\u00a0€'], ['Nora Díaz', '32,0\u00a0€']]),
        },
        {
          kind: 'do',
          title: 'Una palabra por estado',
          caption: 'Se recorre la columna entera sin parar en cada fila.',
          preview: guideTable('Estado', [['Elena Gil', statePill('new')], ['Tomás Vega', statePill('sent')], ['Nora Díaz', statePill('done')]]),
        },
        {
          kind: 'dont',
          title: 'Frases dentro de una celda',
          caption: 'Las filas crecen y dejan de compararse. El detalle va en la ficha del pedido.',
          preview: guideTable('Estado', [['Elena Gil', 'Falta llamar al mensajero'], ['Tomás Vega', 'Salió ayer y llegará el jueves por la tarde'], ['Nora Díaz', 'Entregado en la puerta']]),
        },
        {
          kind: 'do',
          title: 'En el móvil, una lista',
          caption: 'Con poco ancho, cada registro se lee mejor como una fila de dos líneas.',
          preview: appScreen(
            `<span class="mn-title-medium mn-emphasized">Pedidos</span>${ORDERS.slice(0, 3)
              .map((order) => `<div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 12px"><span class="mn-stack" style="gap: 2px; flex: 1 1 auto; min-inline-size: 0"><span class="mn-title-small mn-emphasized">${order.name}</span><span class="mn-body-small mn-text-muted">${ORDER_STATE[order.state][0]} · ${order.day} jun</span></span><span class="mn-label-large" style="font-variant-numeric: tabular-nums">${money(order.amount)}</span></div>`)
              .join('')}`,
            { width: 264, gap: 16, padding: '18px 18px 20px' },
          ),
        },
        {
          kind: 'caution',
          title: 'Columnas que no caben',
          caption: 'Deja solo las que ayudan a decidir; el resto se consulta al abrir la fila.',
          preview: tableCard(
            plainTable(
              `<thead><tr>${['Pedido', 'Cliente', 'Fecha', 'Estado', 'Envío', 'Importe'].map((label) => `<th scope="col"><span class="mn-truncate" style="display: block">${label}</span></th>`).join('')}</tr></thead>
              <tbody>${ORDERS.slice(0, 3)
                .map((order) => `<tr>${[String(order.id), order.name, `${order.day} jun`, ORDER_STATE[order.state][0], 'Mensajero', money(order.amount)].map((text) => `<td><span class="mn-truncate" style="display: block">${text}</span></td>`).join('')}</tr>`)
                .join('')}</tbody>`,
              { attrs: 'data-mn-spacing="compact"', style: 'table-layout: fixed' },
            ),
            { width: 312 },
          ),
        },
      ],
    },
    develop: {
      intro: 'Con solo CSS ya tienes la tabla. El componente le añade el orden, la búsqueda, la selección, las columnas y las páginas.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-data-table aria-label="Clientes" searchable selectable page-size="10"></mn-data-table>

<script type="module">
  import { defineElements } from '@moni-labs/ui-elements';
  defineElements();

  const table = document.querySelector('mn-data-table');
  table.columns = [
    { key: 'name', label: 'Cliente' },
    { key: 'spent', label: 'Compras', numeric: true },
  ];
  table.rows = [
    { id: 1, name: 'Elena Gil', spent: 312 },
    { id: 2, name: 'Tomás Vega', spent: 86.5 },
  ];
</script>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-page-size="10">
  <div class="mn-table-container" tabindex="0" role="region" aria-label="Clientes">
    <table class="mn-table">
      <thead>
        <tr><th scope="col">Cliente</th><th scope="col" class="mn-table-num">Compras</th></tr>
      </thead>
      <tbody>
        <tr data-mn-value="1"><td>Elena Gil</td><td class="mn-table-num">312,00 €</td></tr>
        <tr data-mn-value="2"><td>Tomás Vega</td><td class="mn-table-num">86,50 €</td></tr>
      </tbody>
    </table>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceDataTable } from '@moni-labs/ui';

const table = enhanceDataTable(element, {
  columns: [
    { key: 'name', label: 'Cliente' },
    { key: 'spent', label: 'Compras', numeric: true },
  ],
  rows: customers,
  searchable: true,
  pageSizes: [10, 25, 50],
  onChange: ({ reason, page }) => {},
});

table.setState({ sortKey: 'spent', sortDirection: 'descending' });
table.getState().selected; // las filas elegidas, por su id`,
        },
        {
          label: 'Solo CSS',
          lang: 'HTML',
          code: `<div class="mn-table-container" tabindex="0" role="region" aria-label="Clientes">
  <table class="mn-table">
    <thead>
      <tr><th scope="col">Cliente</th><th scope="col" class="mn-table-num">Compras</th></tr>
    </thead>
    <tbody>
      <tr><td>Elena Gil</td><td class="mn-table-num">312,00 €</td></tr>
    </tbody>
  </table>
</div>`,
        },
      ],
      examples: [
        {
          title: 'Hacer algo con las filas elegidas',
          description: 'Hay un solo evento, `change`, y siempre trae cómo está la tabla entera.',
          lang: 'TS',
          code: `const table = document.querySelector('mn-data-table');

table.addEventListener('change', ({ detail }) => {
  sendButton.disabled = detail.selected.length === 0;
});

sendButton.addEventListener('click', () => {
  send(table.getState().selected);
  table.setState({ selected: [] });
});`,
        },
        {
          title: 'Celdas a tu manera',
          description: '`render` dice qué se ve en la celda: un texto o un elemento. Se ordena por el valor, o por lo que diga `value`.',
          lang: 'TS',
          code: `import { enhanceDataTable } from '@moni-labs/ui';

enhanceDataTable<Customer>(element, {
  rows: customers,
  columns: [
    { key: 'name', label: 'Cliente' },
    {
      key: 'joined',
      label: 'Alta',
      render: ({ joined }) => new Date(joined).toLocaleDateString('es'),
    },
    {
      key: 'profile',
      label: 'Ficha',
      sortable: false,
      render: ({ id }) => {
        const link = document.createElement('a');
        link.href = \`/customers/\${id}\`;
        link.textContent = 'Ver ficha';
        return link;
      },
    },
  ],
});`,
        },
        {
          title: 'Filas que vienen de un servidor',
          description: 'Con `total`, la tabla no busca ni ordena: dice qué hace falta y espera. Al escribir, pregunta cuando se deja de teclear.',
          lang: 'TS',
          code: `import { type DataTableState, enhanceDataTable } from '@moni-labs/ui';

const table = enhanceDataTable(element, {
  columns,
  searchable: true,
  pageSize: 25,
  total: 0,
  loading: true,
  onChange: (detail) => {
    if (['search', 'sort', 'page'].includes(detail.reason)) load(detail);
  },
});

let last = 0;
async function load({ query, sortKey, sortDirection, page, pageSize }: DataTableState) {
  const turn = ++last;
  const search = new URLSearchParams({
    query,
    sortKey,
    sortDirection,
    page: String(page),
    pageSize: String(pageSize),
  });
  const response = await fetch(\`/api/customers?\${search}\`);
  const { rows, total } = await response.json();
  // Solo cuenta la última respuesta
  if (turn === last) table.setRows(rows, total);
}
load(table.getState());`,
        },
        {
          title: 'Con React',
          description: 'El estado puede ser tuyo. `render` devuelve lo que quieras: otro componente, por ejemplo.',
          lang: 'TSX',
          code: `import { useState } from 'react';
import { DataTable, type DataTableColumn, type DataTableState } from '@moni-labs/ui-react';

const COLUMNS: DataTableColumn<Customer>[] = [
  {
    key: 'name',
    label: 'Cliente',
    render: ({ id, name }) => <a href={\`/customers/\${id}\`}>{name}</a>,
  },
  { key: 'spent', label: 'Compras', numeric: true },
];

export function Customers() {
  const [state, setState] = useState<Partial<DataTableState>>({ pageSize: 25 });
  // Lo que uses para pedir datos
  const { rows, total, isLoading } = useCustomers(state);

  return (
    <DataTable
      label="Clientes"
      columns={COLUMNS}
      rows={rows}
      total={total}
      loading={isLoading}
      searchable
      state={state}
      onChange={(event) => setState(event.detail)}
    />
  );
}`,
        },
        {
          title: 'Con Vue',
          description: 'El estado va en `v-model:state`, y cada columna tiene un hueco para sus celdas.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { ref } from 'vue';
import { DataTable, type DataTableColumn } from '@moni-labs/ui-vue';

defineProps<{ rows: Customer[] }>();

const columns: DataTableColumn<Customer>[] = [
  { key: 'name', label: 'Cliente' },
  { key: 'spent', label: 'Compras', numeric: true },
];
const state = ref({ pageSize: 25 });
</script>

<template>
  <DataTable label="Clientes" :columns="columns" :rows="rows" searchable v-model:state="state">
    <template #cell-name="{ row }">
      <a :href="'/customers/' + row.id">{{ row.name }}</a>
    </template>
  </DataTable>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-data-table', type: 'clase', description: 'Lleva la tabla dentro y le añade todo lo demás.' },
        { name: 'data-mn-searchable', type: 'booleano', description: 'En .mn-data-table. Un buscador encima. No distingue tildes ni mayúsculas.' },
        { name: 'data-mn-search-placeholder', type: 'texto', description: 'En .mn-data-table. Lo que pone el buscador vacío.' },
        { name: 'data-mn-selectable', type: 'booleano', description: 'En .mn-data-table. Una casilla en cada fila, y otra para todas.' },
        { name: 'data-mn-page-size', type: 'número', defaultVal: '0', description: 'En .mn-data-table. Filas por página. Con 0, todas juntas.' },
        { name: 'data-mn-page-sizes', type: 'lista', description: 'En .mn-data-table. Tamaños de página para elegir: 10 25 50.' },
        { name: 'data-mn-column-menu', type: 'booleano', description: 'En .mn-data-table. Un botón con la lista de columnas, para esconder las que sobran.' },
        { name: 'data-mn-total', type: 'número', description: 'En .mn-data-table. Cuántas filas hay en el servidor, si es él quien busca, ordena y reparte las páginas.' },
        { name: 'data-mn-loading', type: 'booleano', description: 'En .mn-data-table. Las filas están en camino.' },
        { name: 'data-mn-empty-text', type: 'texto', description: 'En .mn-data-table. Lo que pone cuando no hay ninguna fila.' },
        { name: 'data-mn-row-key', type: 'texto', defaultVal: '"id"', description: 'En .mn-data-table. El dato que distingue a cada fila, si vienen de JavaScript.' },
        { name: '.mn-data-table-toolbar', type: 'clase', description: 'La barra de encima. Ponla tú para añadirle tus botones.' },
        { name: 'data-mn-key', type: 'texto', description: 'En cada <th>. Nombre de la columna. Sin él, su texto.' },
        { name: 'data-mn-sortable', type: '"false"', description: 'En cada <th>. No se ordena por ella.' },
        { name: 'data-mn-hideable', type: '"false"', description: 'En cada <th>. No se puede esconder.' },
        { name: 'data-mn-value', type: 'texto', description: 'En cada <tr>, lo que la distingue de las demás. En cada <td>, el valor por el que se ordena, si no es su texto.' },
        { name: 'data-mn-empty-row', type: 'booleano', description: 'En un <tr>. Lo que se ve cuando no hay filas, en lugar del texto.' },
        { name: '.mn-table-container', type: 'clase', description: 'El borde y el desplazamiento de lado, si la tabla no cabe.' },
        { name: '.mn-table', type: 'clase', description: 'La tabla. Basta con ella si solo es para leer.' },
        { name: '.mn-table-num', type: 'clase', description: 'En <th> y <td>. Cifras alineadas al final, todas igual de anchas.' },
        { name: 'data-mn-striped', type: 'booleano', description: 'En .mn-table. Bandas alternas.' },
        { name: 'data-mn-spacing', type: '"compact" | "spacious"', description: 'En .mn-table. Filas más juntas o más separadas.' },
        { name: 'data-mn-col', type: '"min"', description: 'En <th> y <td>. La columna ocupa lo justo.' },
      ],
      jsApi: [
        {
          name: 'enhanceDataTable(el, options?)',
          type: 'DataTableHandle',
          description:
            'Opciones: `columns`, `rows`, `rowKey`, `searchable`, `searchPlaceholder`, `selectable`, `pageSize`, `pageSizes`, `columnMenu`, `total`, `loading`, `emptyText`, `state` y `onChange`. Devuelve cómo quitarlo, con `getState()`, `setState(state)`, `setRows(rows, total?)`, `setLoading(loading)` y `refresh()`.',
        },
        { name: 'DataTableColumn', type: 'interface', description: 'Una columna: `key`, `label`, `numeric`, `sortable`, `hideable`, `value(row)` y `render(row)`.' },
        { name: 'DataTableState', type: 'interface', description: 'Cómo está la tabla: `query`, `sortKey`, `sortDirection`, `selected`, `page`, `pageSize` y `hiddenColumns`.' },
      ],
      events: [
        {
          name: 'change',
          type: 'CustomEvent<DataTableDetail>',
          description: 'En .mn-data-table. Trae el estado entero, con `count` y `pageCount`, y en `reason` lo que se acaba de hacer: `search`, `sort`, `select`, `page` o `columns`.',
        },
      ],
      notes: [
        'Da un `id` a cada fila, o un `data-mn-value` en HTML. Sin él, lo elegido se recuerda por su posición.',
        'Al cambiar las filas se conservan el orden, la búsqueda y lo elegido. Si están escritas en HTML, llama después a `refresh()`.',
        'Las cifras se leen en el idioma de la página: en español, 1.250,50 es mil doscientos cincuenta y medio.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de una tabla',
        caption: 'La cabecera y el pie se quedan a la vista al desplazarla.',
        markup: `<svg viewBox="0 8 640 224" role="img" aria-label="Partes de una tabla: cabecera, fila elegida, número, pie y marco">
          <defs><clipPath id="tbl-anat-clip"><rect x="108" y="24" width="424" height="192" rx="16"/></clipPath></defs>
          <g clip-path="url(#tbl-anat-clip)" font-family="var(--mn-font-plain)">
            <rect x="108" y="24" width="424" height="192" fill="var(--mn-color-surface)"/>
            <rect x="108" y="24" width="424" height="40" fill="var(--mn-color-surface-container)"/>
            <rect x="128" y="37" width="14" height="14" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.5"/>
            <text x="158" y="48" fill="var(--mn-color-on-surface-variant)" font-size="12" font-weight="600">Cliente</text>
            <text x="310" y="48" fill="var(--mn-color-on-surface-variant)" font-size="12" font-weight="600">Fecha</text>
            <path d="M356 45.500l4.500 -4.500l4.500 4.500M360.500 41V50" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="512" y="48" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-size="12" font-weight="600">Importe</text>

            <rect x="108" y="64" width="424" height="38" fill="var(--mn-color-primary)" opacity="0.12"/>
            <rect x="128" y="76" width="14" height="14" rx="3" fill="var(--mn-color-primary)"/><path d="M131 83l2.4 2.4 4.8-5" fill="none" stroke="var(--mn-color-on-primary)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="158" y="87" fill="var(--mn-color-on-surface)" font-size="12">Elena Gil</text>
            <text x="310" y="87" fill="var(--mn-color-on-surface)" font-size="12">12 jun</text>
            <text x="512" y="87" text-anchor="end" fill="var(--mn-color-on-surface)" font-size="12">48,00 €</text>
            <rect x="128" y="114" width="14" height="14" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.5"/>
            <text x="158" y="125" fill="var(--mn-color-on-surface)" font-size="12">Tomás Vega</text>
            <text x="310" y="125" fill="var(--mn-color-on-surface)" font-size="12">14 jun</text>
            <text x="512" y="125" text-anchor="end" fill="var(--mn-color-on-surface)" font-size="12">86,50 €</text>
            <rect x="128" y="152" width="14" height="14" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.5"/>
            <text x="158" y="163" fill="var(--mn-color-on-surface)" font-size="12">Lucía Prado</text>
            <text x="310" y="163" fill="var(--mn-color-on-surface)" font-size="12">20 jun</text>
            <text x="512" y="163" text-anchor="end" fill="var(--mn-color-on-surface)" font-size="12">23,90 €</text>

            <rect x="108" y="178" width="424" height="38" fill="var(--mn-color-surface-container)"/>
            <text x="158" y="201" fill="var(--mn-color-on-surface)" font-size="12" font-weight="600">Total</text>
            <text x="512" y="201" text-anchor="end" fill="var(--mn-color-on-surface)" font-size="12" font-weight="600">158,40 €</text>
            <path d="M108 64H532M108 102H532M108 140H532M108 178H532" stroke="var(--mn-color-outline-variant)"/>
          </g>
          <rect x="108" y="24" width="424" height="192" rx="16" fill="none" stroke="var(--mn-color-outline-variant)" stroke-width="1.5"/>
          <path d="M76 44H108M76 83H124M516 83H564M532 197H564M76 159H108" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgCallout(64, 44, 1)}${svgCallout(64, 83, 2)}${svgCallout(576, 83, 3)}${svgCallout(576, 197, 4)}${svgCallout(64, 159, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Cabecera', detail: '· ordena al pulsarla' },
          { num: 2, label: 'Fila elegida', detail: '· con su casilla' },
          { num: 3, label: 'Número', detail: '· alineado al final' },
          { num: 4, label: 'Pie', detail: '· totales, o lo elegido' },
          { num: 5, label: 'Marco', detail: '· se desplaza si no cabe' },
        ],
      },
      measurements: [
        { property: 'Celda', tokenOrAttr: 'th, td', value: '14 × 16px', note: 'Arriba y a los lados. 2px menos de alto en cada nivel de densidad' },
        { property: 'Compacta', tokenOrAttr: 'data-mn-spacing="compact"', value: '6 × 12px' },
        { property: 'Con más aire', tokenOrAttr: 'data-mn-spacing="spacious"', value: '18 × 20px' },
        { property: 'Flecha del orden', tokenOrAttr: '.mn-table-sort', value: '18px', note: 'El botón es toda la cabecera, de 44px de alto' },
        { property: 'Esperando filas', tokenOrAttr: 'aria-busy', value: '4px', note: 'Una línea que se mueve sobre la cabecera' },
      ],
      tokens: [
        { property: 'Marco', tokenOrAttr: '--mn-color-surface / --mn-color-outline-variant', value: 'fondo / borde' },
        { property: 'Cabecera', tokenOrAttr: '--mn-color-surface-container / --mn-color-on-surface-variant', value: 'fondo / texto', note: 'El pie, el mismo fondo y `--mn-color-on-surface`' },
        { property: 'Fila elegida', tokenOrAttr: '--mn-color-primary', value: '12%' },
        { property: 'Filas alternas', tokenOrAttr: '--mn-color-on-surface', value: '3.5%', note: 'Con `data-mn-striped`' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg', value: '16px' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%', note: 'La fila entera' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'El marco, para desplazarla con las flechas' },
        { property: 'Columna ordenada', tokenOrAttr: 'aria-sort', value: 'flecha', note: 'Hacia arriba, de menos a más' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'La fila elegida toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por el buscador, la lista de columnas, la tabla, los títulos que ordenan, las casillas y las páginas.' },
        { keys: 'Enter / Espacio', action: 'En un título, ordena: primero de menor a mayor, luego al revés, y a la tercera vuelve a como estaba.' },
        { keys: 'Espacio', action: 'En una casilla, elige la fila o la suelta.' },
        { keys: '← / →', action: 'Con el foco en la tabla, la desplazan si no cabe.' },
      ],
      focus: [
        'La tabla, los títulos y las casillas enseñan el foco con un borde de 3 píxeles.',
        'Al ordenar, el foco sigue en el mismo título, y en la misma fila si estaba en una.',
      ],
      aria: [
        { part: 'Contenedor', role: 'region', attributes: 'tabindex="0", aria-label', state: 'Lo escribes tú. En una tabla hecha con columns, lo pone la librería' },
        { part: 'Título que ordena', role: 'columnheader', attributes: 'aria-sort', state: 'ascending, descending o none' },
        { part: 'Fila elegida', role: 'row', attributes: 'aria-selected', state: 'true o false' },
        { part: 'Cuántas coinciden', role: 'status', attributes: 'Ninguno', state: 'Se lee al buscar' },
        { part: 'Tabla que espera', role: 'region', attributes: 'aria-busy', state: 'true hasta que llegan las filas' },
      ],
      touchAndContrast: [
        'El título que ordena se pulsa en 44 píxeles de alto.',
        'Con colores forzados, la fila elegida usa el color de resaltado del sistema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la línea que avisa de la espera no se mueve.',
      verified: [
        'En Chrome, Firefox y Safari: teclado, orden, columnas, páginas, elección y filas de un servidor (scripts/browser-checks/data.ts).',
        'Nombres, papeles y contraste, con axe, en claro, en oscuro y con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Di de qué es la tabla con un aria-label en su contenedor, o con un <caption>.',
        'Si la primera columna da nombre a la fila, escríbela con <th scope="row">.',
        'No dejes un estado solo en un color: ponle también una palabra.',
      ],
    },
    knownIssues: [
      'Las filas escritas en HTML están todas en la página, también las que no se ven. Con varios miles, pásalas en `rows` o pide cada página al servidor.',
      'Una fila con celdas unidas (`colspan`) no se ordena bien, porque sus celdas no casan con las columnas.',
    ],
    captureSpecimen: 'table',
    workbenchStory: 'data-table',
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
      const chosen = (count: number) => copyText(`${count} ${count === 1 ? 'elegido' : 'elegidos'}`, `${count} selected`);

      /** The title counts the chosen rows, and offers what to do with them. */
      const follow = (root: HTMLElement, changed?: (selected: readonly string[]) => void) => {
        const title = one('[data-tbl-title]', root)!;
        const heading = title.textContent ?? '';
        const show = (selected: readonly string[]) => {
          title.textContent = selected.length ? chosen(selected.length) : heading;
          one('[data-tbl-idle]', root)!.hidden = selected.length > 0;
          one('[data-tbl-picked]', root)!.hidden = selected.length === 0;
          changed?.(selected);
        };
        const table = enhanceDataTable(one('.mn-data-table', root)!, { onChange: ({ selected }) => show(selected) });
        disposers.push(table);
        const clear = () => {
          table.setState({ selected: [] });
          show([]);
        };
        on(one('[data-tbl-clear]', root), 'click', () => {
          clear();
          one('thead input', root)!.focus({ preventScroll: true });
        });
        return { table, clear, rowOf: (id: string) => one(`tr[data-mn-value="${id}"]`, root)! };
      };

      // 1. Hero: more units of the chosen products
      const shelf = one('#cmp-tbl-hero');
      if (shelf) {
        const { table, clear, rowOf } = follow(shelf);
        const restock = (ids: readonly string[], units: number) => {
          for (const id of ids) {
            const out = one('[data-tbl-units]', rowOf(id))!;
            const total = Number(out.textContent) + units;
            out.textContent = String(total);
            out.toggleAttribute('data-low', total <= 5);
          }
          table.refresh();
        };
        on(one('[data-tbl-restock]', shelf), 'click', () => {
          const { selected } = table.getState();
          restock(selected, 20);
          clear();
          showSnackbar(
            copyText(selected.length === 1 ? '20 unidades más' : `20 unidades más de ${selected.length} productos`, selected.length === 1 ? '20 more units' : `20 more units of ${selected.length} products`),
            { actionLabel: copyText('Deshacer', 'Undo'), onAction: () => restock(selected, -20) },
          );
        });
      }

      // 2. Orders: the total of the chosen ones, and sending them
      const orders = one('#cmp-tbl-orders');
      if (orders) {
        const label = one('[data-tbl-label]', orders)!;
        const total = one('[data-tbl-total]', orders)!;
        const idle = label.textContent ?? '';
        const { table, clear, rowOf } = follow(orders, (selected) => {
          const count = selected.length;
          label.textContent = count ? copyText(count === 1 ? '1 pedido' : `${count} pedidos`, count === 1 ? '1 order' : `${count} orders`) : idle;
          total.textContent = money(sum(ORDERS.filter(({ id }) => !count || selected.includes(String(id))).map(({ amount }) => amount)), isEnDocument());
        });
        const states = new Map(ORDERS.map(({ id, state }) => [String(id), state]));
        const mark = (id: string, state: OrderState) => {
          states.set(id, state);
          one('[data-tbl-state]', rowOf(id))!.innerHTML = statePill(state, isEnDocument());
          table.refresh();
        };
        on(one('[data-tbl-send]', orders), 'click', () => {
          const before = table.getState().selected.map((id) => [id, states.get(id)!] as const);
          before.forEach(([id]) => mark(id, 'sent'));
          clear();
          showSnackbar(copyText(before.length === 1 ? 'Pedido enviado' : `${before.length} pedidos enviados`, before.length === 1 ? 'Order sent' : `${before.length} orders sent`), {
            actionLabel: copyText('Deshacer', 'Undo'),
            onAction: () => before.forEach(([id, state]) => mark(id, state)),
          });
        });
      }

      // 3. Plain or striped rows
      all<HTMLButtonElement>('[data-tbl-rows]').forEach((button, _, group) =>
        on(button, 'click', () => {
          group.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
          all('#cmp-tbl-heights table').forEach((table) => table.toggleAttribute('data-mn-striped', button.dataset.tblRows === 'striped'));
        }),
      );

      // 4. The empty table fills up, and back
      const shop = one('[data-tbl-shop]');
      if (shop) {
        const table = enhanceDataTable(shop);
        disposers.push(table);
        const body = one('tbody', shop)!;
        const fill = (rows: readonly Node[]) => {
          all('tr:not([data-mn-empty-row])', body).forEach((row) => row.remove());
          body.prepend(...rows);
          one('tfoot', shop)!.hidden = rows.length === 0;
          table.refresh();
          one(rows.length ? '[data-tbl-void]' : '[data-tbl-fill]', shop)?.focus({ preventScroll: true });
        };
        on(one('[data-tbl-fill]', shop), 'click', () => fill([...one<HTMLTemplateElement>('[data-tbl-stock]')!.content.cloneNode(true).childNodes]));
        on(one('[data-tbl-void]', shop), 'click', () => fill([]));
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  /* ==========================================================================
   * 2. AVATAR, CALLOUT & SKELETON
   * ======================================================================== */
  {
    slug: 'avatar-callout',
    title: 'Avatar, callout y skeleton',
    category: 'Contención',
    icon: ICONS.info,
    summary: 'Personas reconocibles, avisos junto a lo que afectan y huecos mientras algo carga.',
    keywords: ['avatar', 'callout', 'skeleton', 'shimmer', 'pulse', 'info', 'warning', 'error', 'success', 'presencia', 'apilado'],
    cssModule: 'containment.min.css',
    cardPreview: `
      <div aria-hidden="true" class="mn-stack" style="inline-size: min(236px, 100%); gap: 10px; pointer-events: none">
        <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 12px; padding: 12px 14px; border-radius: 18px; background: var(--doc-demo-card, var(--mn-color-surface)); box-shadow: var(--mn-elevation-1)">
          ${faces(TEAM.slice(0, 3).map((person) => avatar(person)).join(''))}
          <span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-small mn-emphasized">Equipo</span><span class="mn-body-small mn-text-muted">7 personas</span></span>
        </div>
        ${notice('success', '', 'Sala lista', 'Ya se puede visitar.')}
      </div>
    `,
    heroPreview: heroPhone(
      `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; min-block-size: 48px; margin-block-end: 6px; padding-inline-start: 4px">
        <span class="mn-title-large">Equipo</span>
        ${iconBtn('Actualizar', ICONS.refresh, { attrs: 'data-hero-refresh' })}
      </div>
      <div data-hero-note><div style="padding-block-end: 8px">${notice('tertiary', ICONS.schedule, 'Reunión a las 10:00', 'En la sala grande', { close: true })}</div></div>
      <div>
        <div data-hero-team>${TEAM.slice(0, 4).map((person) => personRow(person, presenceText(person), { presence: true, eager: true })).join('')}</div>
        <div data-hero-bones hidden>${personBone('52%', '34%')}${personBone('46%', '26%')}${personBone('48%', '40%')}${personBone('54%', '28%')}</div>
      </div>`,
      { live: true, padding: '18px 16px 0', attrs: 'id="cmp-av-hero"' },
    ),
    overview: {
      introLead:
        'Los avatares muestran quién es cada persona, los avisos cuentan algo importante y los huecos de carga adelantan lo que está por llegar. Si no hay nada que enseñar, el estado vacío lo dice y propone qué hacer.',
      introFigure: {
        preview: `
          <div style="inline-size: 100%; max-inline-size: 328px">
            ${appCard(
              `<span class="mn-title-medium mn-emphasized">Hoy en la sala</span>
              <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; text-align: center">${TEAM.slice(0, 3)
                .map((person) => `<span class="mn-stack" style="align-items: center; gap: 2px">${avatar(person, { size: 56, presence: true })}<span class="mn-title-small mn-emphasized" style="margin-block-start: 8px">${person.name.split(' ')[0]}</span><span class="mn-body-small mn-text-muted" style="white-space: nowrap">${PRESENCE[person.presence][0]}</span></span>`)
                .join('')}</div>`,
              { width: 328, padding: '20px 18px 22px', gap: 18 },
            )}
          </div>
        `,
        caption:
          'La foto dice quién es; el punto y su texto, si se le puede escribir ahora.',
      },
      highlights: [
        'Una foto, una inicial o un icono, en tres tamaños.',
        'En los grupos, cada cara cubre una parte de la anterior, y un contador guarda al resto.',
        'Un aviso se queda junto a lo que afecta hasta que se cierra o se resuelve.',
        'Los huecos de carga tienen la forma de lo que viene: nada salta al llegar.',
        'Un estado vacío explica qué falta y cómo empezar.',
      ],
      examples: [
        {
          id: 'cmp-av-avatars',
          title: 'Avatares',
          description: 'Una foto si la hay. Si no, algo que distinga a esa persona o a ese grupo de los demás.',
          preview: markedRow(
            (
              [
                [avatar(TEAM[0]!, { size: 56 }), 'Elena Gil', 'Fotografía'],
                [avatar(TEAM[2]!, { size: 56 }), 'Nora Díaz', 'Coordinación'],
                [guest(' data-mn-size="l"'), 'Invitado', 'Sin perfil'],
                [`<span class="mn-avatar" data-mn-size="l" data-mn-shape="square">${mediaImg('modernPavilion', '')}</span>`, 'Sala Norte', 'Espacio'],
              ] as const
            ).map(([face, name, note], i) =>
              marked(
                i + 1,
                slot(176, appCard(`<span class="mn-stack" style="align-items: center; gap: 2px; text-align: center">${face}<span class="mn-title-small mn-emphasized" style="margin-block-start: 12px">${name}</span><span class="mn-body-small mn-text-muted">${note}</span></span>`, { padding: '22px 12px 20px' })),
              ),
            ),
            '26px 24px',
          ),
          code: `<!-- 1. Foto -->
<span class="mn-avatar" data-mn-size="l"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>

<!-- 2. Inicial -->
<span class="mn-avatar" data-mn-size="l" data-mn-variant="tertiary" role="img" aria-label="Nora Díaz">N</span>

<!-- 3. Icono -->
<span class="mn-avatar" data-mn-size="l" data-mn-variant="surface" role="img" aria-label="Invitado"><svg>...</svg></span>

<!-- 4. Cuadrado -->
<span class="mn-avatar" data-mn-size="l" data-mn-shape="square"><img src="./media/modern-pavilion.webp" alt="Sala Norte" /></span>`,
          legend: [
            { num: 1, label: 'Foto', detail: '· la primera opción' },
            { num: 2, label: 'Inicial', detail: '· cuando no hay foto' },
            { num: 3, label: 'Icono', detail: '· cuentas todavía sin nombre' },
            { num: 4, label: 'Cuadrado', detail: '· espacios, empresas y marcas' },
          ],
        },
        {
          id: 'cmp-av-sizes',
          title: 'Tamaños',
          description: 'Cuanto más importa la persona en la pantalla, más grande es su avatar.',
          preview: markedRow(
            [
              appCard(
                `<div class="mn-row" style="align-items: flex-start; flex-wrap: nowrap; gap: 10px">${avatar(TEAM[0]!, { size: 32 })}<span class="mn-body-medium" style="padding: 8px 14px; border-radius: 4px 18px 18px; background: var(--mn-color-surface-container-highest)">¿Movemos la tercera foto?</span></div>
                <div class="mn-row" style="align-items: flex-start; flex-wrap: nowrap; gap: 10px">${avatar(TEAM[2]!, { size: 32 })}<span class="mn-body-medium" style="padding: 8px 14px; border-radius: 4px 18px 18px; background: var(--mn-color-surface-container-highest)">Sí, junto a la ventana</span></div>`,
                { height: 152, padding: '18px 16px', gap: 14 },
              ),
              appCard(personRow(TEAM[1]!) + personRow(TEAM[3]!), { height: 152, padding: '14px 16px', gap: 8 }),
              appCard(
                `<div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 14px">${avatar(TEAM[1]!, { size: 56 })}<span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-medium mn-emphasized">Tomás Vega</span><span class="mn-body-small mn-text-muted">Diseño</span></span></div>
                <div class="mn-stack" style="gap: 6px">${amountRow('Tareas de hoy', '3')}${amountRow('Próxima reunión', '10:00')}</div>`,
                { height: 152, padding: '18px 16px', gap: 16 },
              ),
            ].map((card, i) => marked(i + 1, slot(244, card), px([32, 40, 56][i]!))),
            '26px 24px',
          ),
          code: `<span class="mn-avatar" data-mn-size="s">...</span>
<span class="mn-avatar">...</span>
<span class="mn-avatar" data-mn-size="l">...</span>`,
          legend: [
            { num: 1, label: 'Pequeño', detail: '· mensajes y comentarios' },
            { num: 2, label: 'Mediano', detail: '· listas y barras' },
            { num: 3, label: 'Grande', detail: '· perfiles' },
          ],
        },
        {
          id: 'cmp-av-groups',
          title: 'Grupos y disponibilidad',
          description: 'Toca el contador para ver a todo el equipo. El punto siempre va con su texto.',
          preview: markedRow(
            [
              appCard(
                `${photoBlock('modernPavilion', 132, { radius: 14 })}
                <span class="mn-stack" style="gap: 1px"><span class="mn-title-medium mn-emphasized">Exposición de otoño</span><span class="mn-body-small mn-text-muted">7 personas en el equipo</span></span>
                ${faces(`${TEAM.map((person, i) => avatar(person, { attrs: i > 2 ? 'data-team-rest hidden' : '' })).join('')}<button type="button" class="mn-avatar" data-mn-variant="surface" data-team-more aria-expanded="false" aria-label="Ver 4 más">+4</button>`, 'min-block-size: 40px')}`,
                { width: 364, height: 288, padding: '16px', gap: 14 },
              ),
              appCard(TEAM.slice(0, 4).map((person) => personRow(person, presenceText(person), { presence: true })).join(''), { width: 364, height: 288, padding: '16px 20px', gap: 10 }),
            ].map((card, i) => marked(i + 1, slot(364, card))),
            '26px 28px',
          ),
          code: `<!-- 1. Grupo -->
<div class="mn-avatar-group">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-avatar"><img src="./media/portrait-studio-2.webp" alt="Tomás Vega" /></span>
  <button type="button" class="mn-avatar" data-mn-variant="surface" aria-label="Ver 4 más">+4</button>
</div>

<!-- 2. Disponibilidad -->
<span class="mn-badge-anchor">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-badge" data-mn-outlined data-mn-position="bottom-end" aria-hidden="true"
        style="--mn-badge-dot-size: 12px; background: var(--mn-color-success)"></span>
</span>
<span>Disponible</span>`,
          legend: [
            { num: 1, label: 'Grupo', detail: '· tres caras y un contador' },
            { num: 2, label: 'Disponibilidad', detail: '· a quién se puede escribir' },
          ],
        },
        {
          id: 'cmp-av-callouts',
          title: 'Avisos',
          description: 'El color, el icono y el título dicen lo mismo. Ciérralos o responde a lo que piden.',
          preview: `
            ${markedRow([
                notice('info', ICONS.info, 'La sala abre a las 9:00', 'Trae el material antes de esa hora.', { close: true }),
                notice('success', ICONS.check, 'Permiso concedido', 'Ya se pueden colgar los carteles.', { close: true }),
                notice('warning', ICONS.warning, 'Faltan dos respuestas', 'Nora y Leo aún no han confirmado.', { action: 'Recordar' }),
                notice('error', ICONS.errorOutline, 'La invitación no se envió', 'Revisa la conexión y prueba otra vez.', { action: 'Reintentar' }),
              ]
                .map((box, i) => filling(i + 1, box, 270)), '26px 24px', 'start', { cols: 2, attrs: 'id="cmp-av-notices"' })}
          `,
          controls: `<div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-notice-reset disabled>${icon(ICONS.undo, 20)}<span>Volver al principio</span></button></div>`,
          code: `<!-- 1. Con un botón para cerrarlo -->
<div class="mn-callout" data-mn-variant="info">
  <span class="mn-callout-icon" aria-hidden="true"><svg>...</svg></span>
  <strong class="mn-title-small mn-emphasized">La sala abre a las 9:00</strong>
  <span class="mn-body-medium">Trae el material antes de esa hora.</span>
  <span class="mn-callout-close">
    <button type="button" class="mn-button mn-icon-button" data-mn-size="xs" aria-label="Cerrar el aviso"><svg>...</svg></button>
  </span>
</div>

<!-- 3. Con lo que se puede hacer -->
<div class="mn-callout" data-mn-variant="warning">
  ...
  <div class="mn-callout-actions">
    <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Recordar</button>
  </div>
</div>

<!-- 4. Un error que aparece se lee en voz alta -->
<div class="mn-callout" data-mn-variant="error" role="alert">...</div>`,
          legend: [
            { num: 1, label: 'Información', detail: '· conviene saberlo' },
            { num: 2, label: 'Confirmación', detail: '· algo ha salido bien' },
            { num: 3, label: 'Atención', detail: '· hay algo pendiente' },
            { num: 4, label: 'Error', detail: '· algo ha fallado, y cómo arreglarlo' },
          ],
        },
        {
          id: 'cmp-av-tones',
          title: 'Avisos con los colores del tema',
          description: 'Para lo que no es ni bueno ni malo: novedades, recordatorios y consejos.',
          preview: markedRow(
            [
              notice('primary', ICONS.sparkles, 'Nueva sala', 'Abre el viernes'),
              notice('tertiary', ICONS.schedule, 'Hoy, a las 10:00', 'Reunión de equipo'),
              notice('secondary', ICONS.image, 'Mejor en horizontal', 'Para el catálogo'),
            ].map((box, i) => filling(i + 1, box, 176)),
            '26px 24px',
          ),
          code: `<div class="mn-callout" data-mn-variant="primary">...</div>
<div class="mn-callout" data-mn-variant="tertiary">...</div>
<div class="mn-callout" data-mn-variant="secondary">...</div>`,
          legend: [
            { num: 1, label: 'Principal', detail: '· novedades' },
            { num: 2, label: 'Terciario', detail: '· recordatorios' },
            { num: 3, label: 'Secundario', detail: '· consejos' },
          ],
        },
        {
          id: 'cmp-av-skeleton',
          title: 'Carga',
          description: 'Los huecos ocupan lo mismo que el contenido. Vuelve a cargar la segunda tarjeta: nada se mueve.',
          preview: markedRow([newsCard('data-news="bones"'), newsCard('data-news="ready"')].map((card, i) => marked(i + 1, slot(300, card))), '26px 36px'),
          controls: `<div class="mn-row" style="align-items: center; gap: 12px 20px"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-news-reload>${icon(ICONS.refresh, 20)}<span>Volver a cargar</span></button>${optionGroup('Animación', 'data-news-motion', [['shimmer', 'Brillo'], ['pulse', 'Pulso'], ['none', 'Ninguna']])}</div>`,
          code: `<div aria-busy="true">
  <span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true"></span>
  <span class="mn-skeleton" data-mn-shape="circle" aria-hidden="true"></span>
  <span class="mn-skeleton" style="inline-size: 46%; block-size: 12px" aria-hidden="true"></span>
</div>

<!-- Pulso, o sin animación -->
<span class="mn-skeleton" data-mn-animation="pulse" aria-hidden="true"></span>
<span class="mn-skeleton" data-mn-animation="none" aria-hidden="true"></span>

<!-- Al terminar, el hueco se desvanece -->
<span class="mn-skeleton" data-mn-loaded aria-hidden="true"></span>`,
          legend: [
            { num: 1, label: 'Mientras carga', detail: '· foto, persona y texto, en su sitio' },
            { num: 2, label: 'Al terminar', detail: '· el contenido aparece encima' },
          ],
        },
        {
          id: 'cmp-av-empty',
          title: 'Cuando no hay nada',
          description: 'Dice qué falta y ofrece el siguiente paso. Dos frases y un botón bastan.',
          preview: markedRow(
            [
              appCard(emptyState(ICONS.image, 'Aún no hay álbumes', 'Crea el primero para guardar tus fotos juntas.', 'Crear álbum', 'tonal'), { width: 340, height: 272, padding: '0' }),
              appCard(emptyState(ICONS.search, 'Nada con «sillas»', 'Prueba con otra palabra o quita algún filtro.', 'Quitar filtros', 'outlined'), { width: 340, height: 272, padding: '0' }),
            ].map((card, i) => marked(i + 1, slot(340, card))),
            '26px 28px',
            'flex-end',
            { still: true },
          ),
          code: `<div class="mn-empty-state">
  <span class="mn-empty-state-icon" aria-hidden="true"><svg>...</svg></span>
  <span class="mn-empty-state-title mn-title-medium">Aún no hay álbumes</span>
  <span class="mn-body-medium">Crea el primero para guardar tus fotos juntas.</span>
  <div class="mn-empty-state-actions">
    <button type="button" class="mn-button" data-mn-variant="tonal">Crear álbum</button>
  </div>
</div>`,
          legend: [
            { num: 1, label: 'Todavía vacío', detail: '· cómo empezar' },
            { num: 2, label: 'Sin resultados', detail: '· qué probar' },
          ],
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una inicial si falta la foto',
          caption: 'Con la letra y el color, cada persona sigue siendo fácil de encontrar.',
          preview: appCard([TEAM[0]!, TEAM[2]!, TEAM[3]!].map((person) => personRow(person)).join(''), { width: 296, padding: '12px 20px', gap: 4 }),
        },
        {
          kind: 'dont',
          title: 'La misma silueta para todos',
          caption: 'Si no distingue a nadie, el avatar solo ocupa sitio.',
          preview: appCard(
            [TEAM[0]!, TEAM[2]!, TEAM[3]!]
              .map((person) => personRow(person).replace(/<span class="mn-avatar"[\s\S]*?<\/span>/, guest()))
              .join(''),
            { width: 296, padding: '12px 20px', gap: 4 },
          ),
        },
        {
          kind: 'do',
          title: 'Un aviso, junto a lo que afecta',
          caption: 'Se entiende enseguida a qué se refiere y qué falta por hacer.',
          preview: appScreen(
            `<span class="mn-title-medium mn-emphasized">Invitaciones</span>${notice('warning', ICONS.warning, 'Falta una respuesta', 'Nora aún no ha confirmado.')}<div class="mn-stack" style="gap: 0">${personRow(TEAM[2]!)}${personRow(TEAM[1]!)}</div>`,
            { width: 296, height: 264, padding: '18px 16px', gap: 12 },
          ),
        },
        {
          kind: 'dont',
          title: 'Avisos apilados',
          caption: 'Si todo avisa, nada destaca, y el contenido queda fuera de la pantalla.',
          preview: appScreen(
            `<span class="mn-title-medium mn-emphasized">Invitaciones</span>${notice('info', ICONS.info, 'La sala abre a las 9:00', 'Trae el material antes.')}${notice('warning', ICONS.warning, 'Falta una respuesta', 'Nora aún no ha confirmado.')}${notice('primary', ICONS.sparkles, 'Nueva sala', 'Abre el viernes.')}`,
            { width: 296, height: 264, padding: '18px 16px', gap: 8 },
          ),
        },
        {
          kind: 'do',
          title: 'Huecos con la forma de lo que viene',
          caption: 'Se adivina la lista antes de leerla y la pantalla no salta.',
          preview: appCard(personBone('56%', '36%') + personBone('48%', '30%') + personBone('52%', '26%'), { width: 296, padding: '12px 20px', gap: 4 }),
        },
        {
          kind: 'caution',
          title: 'Un bloque genérico',
          caption: 'No adelanta nada y, al llegar la lista, todo cambia de sitio. Úsalo solo para imágenes.',
          preview: appCard(`<span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true" style="block-size: 176px; border-radius: 14px"></span>`, { width: 296, padding: '12px', gap: 4 }),
        },
      ],
    },
    develop: {
      intro: 'No hace falta JavaScript: cada uno es HTML con su clase.',
      usageTabs: [
        {
          label: 'Avatares',
          lang: 'HTML',
          code: `<span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
<span class="mn-avatar" data-mn-variant="tertiary" role="img" aria-label="Nora Díaz">N</span>

<!-- Varios, y un botón con los que faltan -->
<div class="mn-avatar-group">
  <span class="mn-avatar"><img src="./media/portrait-studio-1.webp" alt="Elena Gil" /></span>
  <span class="mn-avatar"><img src="./media/portrait-studio-2.webp" alt="Tomás Vega" /></span>
  <button type="button" class="mn-avatar" data-mn-variant="surface" aria-label="Ver 4 más">+4</button>
</div>`,
        },
        {
          label: 'Aviso',
          lang: 'HTML',
          code: `<div class="mn-callout" data-mn-variant="warning">
  <span class="mn-callout-icon" aria-hidden="true"><svg>...</svg></span>
  <strong class="mn-title-small mn-emphasized">Falta una respuesta</strong>
  <span class="mn-body-medium">Nora aún no ha confirmado.</span>
  <div class="mn-callout-actions">
    <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Recordar</button>
  </div>
  <span class="mn-callout-close">
    <button type="button" class="mn-button mn-icon-button" data-mn-size="xs" aria-label="Cerrar el aviso"><svg>...</svg></button>
  </span>
</div>`,
        },
        {
          label: 'Carga',
          lang: 'HTML',
          code: `<section id="news" aria-label="Noticias" aria-busy="true">
  <span class="mn-skeleton" data-mn-shape="rect" aria-hidden="true"></span>
  <span class="mn-skeleton" style="inline-size: 60%" aria-hidden="true"></span>
</section>`,
        },
        {
          label: 'Estado vacío',
          lang: 'HTML',
          code: `<div class="mn-empty-state">
  <span class="mn-empty-state-icon" aria-hidden="true"><svg>...</svg></span>
  <span class="mn-empty-state-title mn-title-medium">Aún no hay álbumes</span>
  <span class="mn-body-medium">Crea el primero para guardar tus fotos juntas.</span>
  <div class="mn-empty-state-actions">
    <button type="button" class="mn-button">Crear álbum</button>
  </div>
</div>`,
        },
      ],
      examples: [
        {
          title: 'Cerrar un aviso',
          description: 'El botón que tenía el foco desaparece con él: pásalo a lo que sigue.',
          lang: 'TS',
          code: `const notice = document.querySelector<HTMLElement>('.mn-callout')!;
const next = document.querySelector<HTMLElement>('#guests')!;

notice.querySelector('.mn-callout-close button')!.addEventListener('click', () => {
  notice.remove();
  next.focus();
});`,
        },
        {
          title: 'De los huecos al contenido',
          description: 'Mientras carga, `aria-busy` dice que falta algo. Quítalo cuando llegue.',
          lang: 'TS',
          code: `const news = document.querySelector<HTMLElement>('#news')!;
const items: { title: string }[] = await (await fetch('/api/news')).json();

news.replaceChildren(
  ...items.map(({ title }) => {
    const card = document.createElement('article');
    card.textContent = title;
    return card;
  }),
);
news.removeAttribute('aria-busy');`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Avatar, AvatarGroup, Button, Callout, EmptyState, Skeleton } from '@moni-labs/ui-react';

interface Person {
  name: string;
  photo: string;
}

export function Team({ people }: { people?: Person[] }) {
  if (!people) return <Skeleton shape="rect" />;
  if (!people.length) {
    return (
      <EmptyState title="Aún no hay nadie" actions={<Button>Invitar</Button>}>
        Invita a quien vaya a trabajar contigo.
      </EmptyState>
    );
  }
  return (
    <>
      <AvatarGroup>
        {people.map(({ name, photo }) => (
          <Avatar key={name} src={photo} alt={name} />
        ))}
      </AvatarGroup>
      <Callout variant="warning" title="Falta una respuesta">
        Nora aún no ha confirmado.
      </Callout>
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'El icono, los botones y el cierre van cada uno en su `slot`.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, Callout, Icon, IconButton } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(true);
</script>

<template>
  <Callout v-if="open" variant="warning" title="Falta una respuesta">
    Nora aún no ha confirmado.
    <template #actions>
      <Button variant="text" size="xs">Recordar</Button>
    </template>
    <template #close>
      <IconButton size="xs" aria-label="Cerrar el aviso" @click="open = false"><Icon name="close" /></IconButton>
    </template>
  </Callout>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-avatar', type: 'clase', description: 'Una foto, una inicial o un icono. También puede ser un <button> o un enlace.' },
        { name: 'data-mn-size', type: '"s" | "l"', description: 'En .mn-avatar. 32 o 56 píxeles; sin él, 40.' },
        { name: 'data-mn-shape', type: '"square"', description: 'En .mn-avatar. Un cuadrado de esquinas redondas.' },
        { name: 'data-mn-variant', type: '"secondary" | "tertiary" | "surface"', description: 'En .mn-avatar. Color de fondo de la inicial o del icono; sin él, el principal del tema.' },
        { name: '.mn-avatar-group', type: 'clase', description: 'Varios avatares, cada uno encima de una parte del anterior.' },
        { name: '--mn-avatar-ring-color', type: 'color', description: 'En .mn-avatar-group. El anillo que separa las caras. Ponle el color de lo que hay detrás.' },
        { name: '--mn-badge-dot-size', type: 'medida', description: 'En el punto de disponibilidad, un .mn-badge. Cuánto mide: 12 píxeles van bien con un avatar normal.', defaultVal: '6px' },
        { name: '.mn-callout', type: 'clase', description: 'Un aviso, con una barra de color al principio.' },
        { name: 'data-mn-variant', type: '"primary" | "secondary" | "tertiary" | "info" | "success" | "warning" | "error"', description: 'En .mn-callout. Su color, según lo que dice.' },
        { name: '.mn-callout-icon', type: 'clase', description: 'El icono, junto a la barra.' },
        { name: '.mn-callout-actions', type: 'clase', description: 'Los botones, debajo del texto.' },
        { name: '.mn-callout-close', type: 'clase', description: 'El botón que lo cierra, en la otra punta.' },
        { name: '.mn-skeleton', type: 'clase', description: 'El hueco de algo que está cargando: una línea, que puede medir lo que quieras.' },
        { name: 'data-mn-shape', type: '"circle" | "rect"', description: 'En .mn-skeleton. Un círculo de 48 píxeles, para una foto, o un rectángulo, para una imagen.' },
        { name: 'data-mn-animation', type: '"pulse" | "none"', description: 'En .mn-skeleton. Late, o se queda quieto; sin él, lo cruza una luz.' },
        { name: 'data-mn-loaded', type: 'booleano', description: 'En .mn-skeleton. Ya ha llegado lo que faltaba: el hueco se desvanece.' },
        { name: '.mn-empty-state', type: 'clase', description: 'Lo que se enseña cuando no hay nada, centrado.' },
        { name: '.mn-empty-state-icon / .mn-empty-state-title / .mn-empty-state-actions', type: 'clase', description: 'Dentro de .mn-empty-state: el icono, la frase principal y los botones.' },
      ],
      notes: ['Si cargas los estilos por partes, los avatares y los avisos están en `containment.min.css`; los huecos de carga y el estado vacío, en `extras.min.css`.'],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de avatar, aviso y hueco de carga',
        caption: 'Un grupo de avatares, un aviso, y lo que se ve mientras algo carga.',
        markup: `<svg viewBox="4 22 640 198" role="img" aria-label="Partes de un grupo de avatares, de un aviso y de un hueco de carga">
          <circle cx="62" cy="88" r="24" fill="var(--mn-color-primary-container)"/>
          <text x="62" y="93" text-anchor="middle" fill="var(--mn-color-on-primary-container)" font-size="12.5" font-weight="700">AL</text>
          <circle cx="79" cy="105" r="5" fill="var(--mn-color-success)" stroke="var(--mn-color-surface)" stroke-width="2"/>

          <circle cx="112" cy="88" r="18" fill="var(--mn-color-tertiary-container)" stroke="var(--mn-color-surface)" stroke-width="2.5"/>
          <text x="112" y="92" text-anchor="middle" fill="var(--mn-color-on-tertiary-container)" font-size="10.5" font-weight="700">CR</text>
          <circle cx="141" cy="88" r="18" fill="var(--mn-color-secondary-container)" stroke="var(--mn-color-surface)" stroke-width="2.5"/>
          <text x="141" y="92" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-size="10.5" font-weight="700">MS</text>
          <circle cx="170" cy="88" r="18" fill="var(--mn-color-surface-container-highest)" stroke="var(--mn-color-surface)" stroke-width="2.5"/>
          <text x="170" y="92" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-size="10.5" font-weight="700">+4</text>

          <rect x="210" y="38" width="224" height="108" rx="12" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-outline-variant)" stroke-width="1.3"/>
          <rect x="218" y="46" width="4" height="92" rx="2" fill="var(--mn-color-primary)"/>
          <text x="236" y="70" fill="var(--mn-color-on-surface)" font-size="13.5" font-weight="700">Mañana cerramos</text>
          <text x="236" y="94" fill="var(--mn-color-on-surface-variant)" font-size="12">Los pedidos de hoy salen</text>
          <text x="236" y="112" fill="var(--mn-color-on-surface-variant)" font-size="12">el lunes por la mañana.</text>

          <rect x="466" y="38" width="144" height="108" rx="14" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <circle cx="494" cy="66" r="14" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="516" y="56" width="78" height="9" rx="4.5" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="516" y="71" width="58" height="8" rx="4" fill="var(--mn-color-surface-container-high)"/>
          <rect x="480" y="92" width="116" height="40" rx="8" fill="var(--mn-color-surface-container-high)"/>

          <line x1="108" y1="110" x2="108" y2="180" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="108" cy="110" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(108, 192, 1)}

          <line x1="220" y1="138" x2="220" y2="180" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="220" cy="138" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(220, 192, 2)}

          <line x1="342" y1="146" x2="342" y2="180" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="342" cy="146" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(342, 192, 3)}

          <line x1="538" y1="146" x2="538" y2="180" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="538" cy="146" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(538, 192, 4)}
        </svg>`,
        parts: [
          { num: 1, label: 'Avatares', detail: '· cada uno tapa un poco del anterior' },
          { num: 2, label: 'Barra', detail: '· del color del aviso' },
          { num: 3, label: 'Aviso', detail: '· un título y una frase' },
          { num: 4, label: 'Hueco de carga', detail: '· con la forma de lo que llega' },
        ],
      },
      measurements: [
        { property: 'Avatar', tokenOrAttr: '.mn-avatar', value: '40px', note: 'Con `data-mn-size="s"`, 32px. Con `"l"`, 56px' },
        { property: 'Avatares en grupo', tokenOrAttr: '.mn-avatar-group', value: '20%', note: 'Lo que tapa cada uno del anterior, con un anillo de 2px entre ellos' },
        { property: 'Punto de disponibilidad', tokenOrAttr: '--mn-badge-dot-size', value: '6px', note: 'En las imágenes, de 10 a 14px según el avatar' },
        { property: 'Aviso', tokenOrAttr: '.mn-callout', value: '16px', note: 'Por dentro. Al principio, 24px, o 60px con un icono' },
        { property: 'Barra del aviso', tokenOrAttr: '.mn-callout::before', value: '4px', note: 'De ancho, a 8px de los bordes' },
        { property: 'Hueco de una línea', tokenOrAttr: '.mn-skeleton', value: '16px', note: 'De alto, con todo el ancho' },
        { property: 'Hueco redondo o de bloque', tokenOrAttr: 'data-mn-shape', value: '48px / 120px', note: 'De alto. Se cambia con `block-size`' },
        { property: 'Estado vacío', tokenOrAttr: '.mn-empty-state', value: '448px', note: 'De ancho, como mucho. Entre sus partes, 12px' },
      ],
      tokens: [
        { property: 'Avatar', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / texto' },
        { property: 'Avatar cuadrado', tokenOrAttr: '--mn-shape-md', value: '12px' },
        { property: 'Anillo del grupo', tokenOrAttr: '--mn-avatar-ring-color', value: 'color', note: 'El de la página, si no se dice otro' },
        { property: 'Aviso', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-primary', value: 'fondo / barra', note: 'Con `data-mn-variant`, los del color que se elija' },
        { property: 'Disponibilidad', tokenOrAttr: '--mn-color-success', value: 'color', note: 'Ausente, `warning`. Ocupado, `error`. Sin conexión, `outline`' },
        { property: 'Hueco de carga', tokenOrAttr: '--mn-color-primary', value: '12% / 20%', note: 'El fondo, y la luz que lo cruza' },
      ],
      states: [
        { property: 'Avatar que se pulsa', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Si es un enlace o un botón' },
        { property: 'Mientras carga', tokenOrAttr: 'data-mn-animation', value: '1,4s', note: 'Una luz que cruza, un latido o nada' },
        { property: 'Ya cargado', tokenOrAttr: 'data-mn-loaded', value: '0%', note: 'El hueco se desvanece, y deja pasar los clics' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En los avatares, los avisos y los huecos' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por los botones: el contador de un grupo, lo que se puede hacer con un aviso y su cierre.' },
        { keys: 'Enter / Espacio', action: 'Pulsa el que tiene el foco.' },
      ],
      focus: [
        'Un avatar que es un botón o un enlace lleva el mismo borde de foco que los demás botones.',
        'Al cerrar un aviso, su botón desaparece: pasa el foco a lo que sigue.',
      ],
      aria: [
        { part: 'Avatar con foto', role: 'img', attributes: 'alt con el nombre de la persona', state: 'alt="", si el nombre ya se lee al lado' },
        { part: 'Avatar sin foto', role: 'img', attributes: 'role="img" y aria-label con el nombre', state: 'aria-hidden="true", si el nombre ya se lee al lado' },
        { part: 'Contador', role: 'button', attributes: 'aria-label: «Ver 4 más»', state: 'aria-expanded, si los enseña ahí mismo' },
        { part: 'Punto de disponibilidad', role: '—', attributes: 'aria-hidden="true"', state: 'Lo que dice va también en texto' },
        { part: 'Aviso que aparece', role: 'status / alert', attributes: 'role="status", o role="alert" si es un error', state: 'Nada, si ya estaba al abrir la página' },
        { part: 'Hueco de carga', role: '—', attributes: 'aria-hidden="true", con aria-busy="true" en lo que lo contiene', state: 'Quita aria-busy al terminar' },
      ],
      touchAndContrast: [
        'El texto de los siete avisos se lee bien sobre su fondo: 4,5:1 o más, en claro y en oscuro.',
        'Con colores forzados, avatares, avisos y huecos llevan un borde.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, los huecos de carga se quedan quietos.',
      verified: [
        'Contraste de cada fondo con su texto, en todos los temas de la librería (tests/theme.test.ts).',
        'Nombres y contraste, con axe, en claro, en oscuro y con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'No dejes que el color del punto lo diga todo: acompáñalo de un texto.',
        'role="alert" interrumpe lo que se está leyendo. Déjalo para los errores.',
      ],
    },
    captureSpecimen: 'skeleton-circle',
    workbenchStory: 'extras',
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
      const later = (run: () => void, ms: number) => {
        const timer = window.setTimeout(run, ms);
        disposers.push(() => window.clearTimeout(timer));
      };

      /** Closes the room a notice takes, or gives it back. */
      const fold = (box: HTMLElement, out: boolean) => {
        const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 240;
        box.hidden = false;
        const full = { blockSize: `${box.offsetHeight}px`, opacity: 1 };
        const none = { blockSize: '0', opacity: 0 };
        box.style.overflow = 'hidden';
        const move = box.animate(out ? [full, none] : [none, full], { duration: time, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
        move.onfinish = () => {
          box.style.overflow = '';
          box.hidden = out;
        };
      };

      // 1. Hero: close the notice; refreshing brings the team and the notice back
      const hero = one('#cmp-av-hero');
      if (hero) {
        const note = one('[data-hero-note]', hero)!;
        const ready = one('[data-hero-team]', hero)!;
        const bones = one('[data-hero-bones]', hero)!;
        const again = one<HTMLButtonElement>('[data-hero-refresh]', hero)!;
        on(one('[data-notice-close]', hero), 'click', () => {
          fold(note, true);
          again.focus({ preventScroll: true });
        });
        on(again, 'click', () => {
          if (!bones.hidden) return;
          ready.hidden = true;
          bones.hidden = false;
          ready.parentElement!.setAttribute('aria-busy', 'true');
          later(() => {
            bones.hidden = true;
            ready.hidden = false;
            ready.parentElement!.removeAttribute('aria-busy');
            ready.animate([{ opacity: 0 }, { opacity: 1 }], 200);
            if (note.hidden) fold(note, false);
          }, 1300);
        });
      }

      // 2. Group: the counter shows the rest
      const more = one<HTMLButtonElement>('[data-team-more]');
      on(more, 'click', () => {
        const open = more!.getAttribute('aria-expanded') !== 'true';
        const rest = all('[data-team-rest]');
        rest.forEach((face, i) => {
          face.hidden = !open;
          if (open) face.animate([{ opacity: 0, translate: '-12px 0' }, { opacity: 1, translate: '0 0' }], { duration: 220, delay: i * 40, fill: 'backwards', easing: 'cubic-bezier(0.2, 0, 0, 1)' });
        });
        more!.setAttribute('aria-expanded', String(open));
        more!.setAttribute('aria-label', open ? copyText('Ver menos', 'Show fewer') : copyText(`Ver ${rest.length} más`, `Show ${rest.length} more`));
        more!.innerHTML = open ? icon(ICONS.remove, 18) : `+${rest.length}`;
      });

      // 3. Notices: close them, answer them, bring them back
      const board = one('#cmp-av-notices');
      const back = one<HTMLButtonElement>('[data-notice-reset]');
      if (board && back) {
        const first = board.innerHTML;
        const rewrite = (box: HTMLElement, tone: NoticeTone, path: string, title: string, text: string) => {
          const fresh = document.createElement('div');
          fresh.innerHTML = notice(tone, path, title, text);
          box.replaceWith(fresh.firstElementChild!);
        };
        on(board, 'click', (event) => {
          const button = (event.target as Element).closest<HTMLButtonElement>('button');
          const box = button?.closest<HTMLElement>('.mn-callout');
          if (!button || !box) return;
          back.disabled = false;
          if (button.matches('[data-notice-close]')) {
            box.style.visibility = 'hidden';
            box.animate([{ opacity: 1, visibility: 'visible' }, { opacity: 0, visibility: 'visible' }], 160);
            back.focus({ preventScroll: true });
          } else if (box.dataset.mnVariant === 'warning') {
            rewrite(box, 'info', ICONS.schedule, copyText('Recordatorio enviado', 'Reminder sent'), copyText('Te avisaremos cuando respondan.', 'We will tell you when they answer.'));
          } else {
            button.disabled = true;
            button.textContent = copyText('Enviando…', 'Sending…');
            later(() => box.isConnected && rewrite(box, 'success', ICONS.check, copyText('Invitación enviada', 'Invitation sent'), copyText('Llegará en unos segundos.', 'It will arrive in a few seconds.')), 1100);
          }
        });
        on(back, 'click', () => {
          board.innerHTML = first;
          back.disabled = true;
        });
      }

      // 4. Loading: the bones fade where the content appears
      const settle = (card: HTMLElement, ready: boolean) => {
        card.toggleAttribute('aria-busy', !ready);
        if (!ready) card.setAttribute('aria-busy', 'true');
        all('.mn-skeleton', card).forEach((bone) => bone.toggleAttribute('data-mn-loaded', ready));
        one('[data-news-body]', card)!.style.opacity = ready ? '1' : '0';
        one('[data-news-body]', card)!.inert = !ready;
      };
      const cards = all('[data-news]');
      cards.forEach((card) => settle(card, card.dataset.news === 'ready'));
      const reload = one<HTMLButtonElement>('[data-news-reload]');
      on(reload, 'click', () => {
        const card = cards.find((other) => other.dataset.news === 'ready')!;
        settle(card, false);
        reload!.disabled = true;
        later(() => {
          settle(card, true);
          reload!.disabled = false;
        }, 1500);
      });
      all<HTMLButtonElement>('[data-news-motion]').forEach((button, _, group) =>
        on(button, 'click', () => {
          group.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
          const motion = button.dataset.newsMotion!;
          cards.forEach((card) =>
            all('.mn-skeleton', card).forEach((bone) => (motion === 'shimmer' ? bone.removeAttribute('data-mn-animation') : bone.setAttribute('data-mn-animation', motion))),
          );
        }),
      );

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  /* ==========================================================================
   * 3. LAYOUT CONTAINERS & CONTENT PANE
   * ======================================================================== */
  {
    slug: 'layout-containers',
    title: 'Layouts',
    category: 'Contención',
    icon: ICONS.grid,
    summary: 'Una misma pantalla que reparte su contenido según el ancho que tiene.',
    keywords: [
      'shell',
      'scaffold',
      'split-pane',
      'slide-group',
      'drawer-container',
      'content-pane',
      'sticky',
      'header',
      'footer',
      'scroll',
      'observeWindowSizeClass',
      'list-detail',
      'supporting-pane',
      'feed',
      'window-size-class',
      'compact',
      'medium',
      'expanded',
    ],
    cssModule: 'base.min.css',
    cardPreview: `
      <div aria-hidden="true" style="zoom: 0.72; padding-block-end: 22px">${devices}</div>
    `,
    heroPreview: heroPhone(
      `<div class="mn-split-pane" id="cmp-lay-hero-split" data-doc-panes style="block-size: 100%; min-block-size: 0">
        <div data-pane="list" style="min-inline-size: 0; overflow: hidden; padding: 18px 0 0 14px">${paneTitle('Notas')}${noteList(4, { eager: true })}</div>
        <div class="mn-drag-handle" aria-label="Repartir el espacio"></div>
        <div data-pane="detail" style="min-inline-size: 0; overflow: hidden; padding: 18px 18px 0 0">${paneBack}${noteViews(152, { eager: true })}</div>
      </div>`,
      { live: true, width: 560, padding: '0', attrs: 'id="cmp-lay-hero"' },
    ),
    overview: {
      introLead:
        'Los layouts reparten el contenido en paneles que se adaptan al ancho disponible, del móvil al escritorio.',
      introFigure: {
        preview: `<div style="padding-block-end: 22px">${devices}</div>`,
        caption:
          'La misma app: dos paneles en la tableta y uno solo en el móvil.',
      },
      highlights: [
        'Tres distribuciones: lista y detalle, panel de apoyo y galería.',
        'Donde caben dos paneles se ven juntos; donde no, uno cada vez.',
        'Un separador deja que cada persona reparta el espacio a su gusto.',
        'La cabecera y las acciones se quedan a la vista mientras el contenido se desplaza.',
      ],
      examples: [
        {
          id: 'cmp-lay-canonical',
          title: 'Distribución',
          description: 'Elige una distribución y cambia el ancho de la ventana: la navegación y los paneles se recolocan.',
          preview: `
            <div style="inline-size: 100%">
              <div id="cmp-lay-window" data-doc-window class="doc-mini-app" style="max-inline-size: none; margin-inline: auto; inline-size: 860px; zoom: 0.9; border-radius: 24px; background: var(--doc-demo-card); --mn-color-surface: var(--doc-demo-card); transition: inline-size 420ms cubic-bezier(0.2, 0, 0, 1)">
                <div class="mn-shell" style="min-block-size: 0; block-size: 508px">
                  <nav class="mn-nav-rail" aria-hidden="true" style="position: static; block-size: 100%; padding-block: 24px 12px; pointer-events: none">${railItems}</nav>
                  <div data-lay-main style="grid-area: main; min-inline-size: 0; min-block-size: 0; overflow-y: auto; padding: 16px 20px 20px">
                    <div data-lay-view="list"><div class="mn-scaffold" data-mn-layout="list-detail">
                      <div data-pane="list" style="min-inline-size: 0">${paneTitle('Notas')}${noteList()}</div>
                      <div data-pane="detail" style="min-inline-size: 0">${paneBack}${noteViews(208)}</div>
                    </div></div>
                    <div data-lay-view="support" hidden><div class="mn-scaffold" data-mn-layout="supporting-pane">
                      <div class="mn-stack" style="gap: 12px; min-inline-size: 0">${photoBlock('pineLake', 240, { radius: 18 })}<span class="mn-title-large">Lago de montaña</span><span class="mn-body-medium">Salir antes de las siete y llevar abrigo.</span><div class="mn-stack" style="gap: 12px">${NOTES[0]!.items.map(noteTask).join('')}</div></div>
                      <div class="mn-stack" style="gap: 18px; padding: 20px; border-radius: 20px; background: var(--mn-color-surface-container)"><span class="mn-title-medium mn-emphasized">Sobre esta nota</span>${glyphRow(ICONS.folder, 'Viajes', 'Carpeta')}${glyphRow(ICONS.calendar, '12 jun', 'Último cambio')}${glyphRow(ICONS.group, 'Elena y Tomás', 'Pueden verla')}</div>
                    </div></div>
                    <div data-lay-view="feed" hidden>${paneTitle('Notas')}<div class="mn-scaffold" data-mn-layout="feed">${SHELF.slice(0, 6).map((note) => shelfCard(note, 148)).join('')}</div></div>
                  </div>
                  <nav class="mn-nav-bar" aria-hidden="true" style="inline-size: 100%; pointer-events: none">${railItems}</nav>
                </div>
              </div>
            </div>
          `,
          controls: `<div class="mn-row" style="align-items: center; gap: 12px 24px">${optionGroup('Contenido', 'data-lay-layout', [['list', '<span class="doc-marker" data-doc-marker="1" aria-hidden="true">1</span><span>Lista y detalle</span>'], ['support', '<span class="doc-marker" data-doc-marker="2" aria-hidden="true">2</span><span>Panel de apoyo</span>'], ['feed', '<span class="doc-marker" data-doc-marker="3" aria-hidden="true">3</span><span>Galería</span>']])}${optionGroup('Ventana', 'data-lay-window', [['phone', 'Móvil'], ['tablet', 'Tableta'], ['desktop', 'Escritorio']], 2)}</div>`,
          code: `<div class="mn-shell">
  <nav class="mn-nav-rail">...</nav>
  <main>
    <!-- "list-detail", "supporting-pane" o "feed" -->
    <div class="mn-scaffold" data-mn-layout="list-detail">
      <section>...</section>
      <section>...</section>
    </div>
  </main>
  <nav class="mn-nav-bar">...</nav>
</div>`,
          legend: [
            { num: 1, label: 'Lista y detalle', detail: '· elegir y leer sin cambiar de pantalla' },
            { num: 2, label: 'Panel de apoyo', detail: '· datos que acompañan al contenido' },
            { num: 3, label: 'Galería', detail: '· muchas piezas del mismo tamaño' },
          ],
        },
        {
          id: 'cmp-lay-split',
          title: 'Paneles',
          description: 'Arrastra el separador, o usa las flechas del teclado, para dar más sitio a la foto o a la nota.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 700px; border-radius: 24px; background: var(--doc-demo-card)">
              <div id="cmp-lay-split-el" class="mn-split-pane" style="block-size: 372px; min-block-size: 0">
                <div style="min-inline-size: 0; min-block-size: 0; padding: 12px; box-sizing: border-box"><div class="doc-mini-media" style="aspect-ratio: auto; block-size: 100%; border-radius: 16px">${mediaImg('artisanBread', '')}</div></div>
                <div class="mn-drag-handle" aria-label="Repartir el espacio"></div>
                <div tabindex="0" role="region" aria-label="Nota" style="min-inline-size: 0; min-block-size: 0; overflow-y: auto; padding: 20px 24px 20px 12px">
                  <div class="mn-stack" style="gap: 14px">
                    <span class="mn-stack" style="gap: 2px"><span class="mn-title-large">Pan del domingo</span><span class="mn-body-small mn-text-muted">Recetas · 9 jun</span></span>
                    <span class="mn-body-medium">La masa reposa toda la noche en la nevera.</span>
                    <div class="mn-stack" style="gap: 12px">${NOTES[1]!.items.map(noteTask).join('')}</div>
                    <span class="mn-body-medium">Por la mañana, hornea el pan tapado durante veinticinco minutos.</span>
                  </div>
                </div>
              </div>
            </div>
          `,
          controls: optionGroup('Paneles', 'data-lay-split', [['horizontal', '<span class="doc-marker" data-doc-marker="1" aria-hidden="true">1</span><span>Lado a lado</span>'], ['vertical', '<span class="doc-marker" data-doc-marker="2" aria-hidden="true">2</span><span>Uno sobre otro</span>']]),
          code: `<div class="mn-split-pane" data-mn-detents="50">
  <section>...</section>
  <div class="mn-drag-handle" aria-label="Repartir el espacio"></div>
  <section>...</section>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
          legend: [
            { num: 1, label: 'Lado a lado', detail: '· ventanas anchas' },
            { num: 2, label: 'Uno sobre otro', detail: '· ventanas altas y estrechas' },
          ],
        },
        {
          id: 'cmp-lay-slide',
          title: 'Filtros que se deslizan',
          description: 'Elige una carpeta. Si no caben todas, las flechas llevan al resto.',
          preview: `
            <div id="cmp-lay-shelf" class="doc-mini-app" style="max-inline-size: 640px; border-radius: 24px; background: var(--doc-demo-card)">
              <div class="mn-row mn-justify-between" style="align-items: baseline; flex-wrap: nowrap; padding: 20px 24px 10px"><span class="mn-title-large">Notas</span><span class="mn-label-medium mn-text-muted" data-shelf-count aria-live="polite">12 notas</span></div>
              <div style="padding-inline: 12px"><div class="mn-slide-group" id="cmp-lay-slide-el" role="group" aria-label="Carpetas"><div class="mn-slide-group-track" style="padding: 4px 8px">${FOLDERS.map(([key, label], i) => `<button type="button" class="mn-chip" data-shelf-filter="${key}" aria-pressed="${i === 0}">${label}</button>`).join('')}</div></div></div>
              <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(156px, 44%), 1fr)); align-content: start; gap: 18px 16px; min-block-size: 288px; padding: 16px 24px 24px">${SHELF.map((note, i) => shelfCard(note).replace('<div data-shelf', `<div${i > 5 ? ' hidden' : ''} data-shelf`)).join('')}</div>
            </div>
          `,
          code: `<div class="mn-slide-group" role="group" aria-label="Carpetas"
     data-mn-prev-label="Carpetas anteriores" data-mn-next-label="Más carpetas">
  <div class="mn-slide-group-track">
    <button type="button" class="mn-chip" aria-pressed="true">Todas</button>
    <button type="button" class="mn-chip" aria-pressed="false">Viajes</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          id: 'cmp-lay-content-pane',
          title: 'Cabecera y pie fijos',
          description: 'Baja por la receta y marca lo que ya tienes: la cuenta y el botón no se pierden de vista.',
          preview: `
            <div id="cmp-lay-page" class="doc-mini-app" style="max-inline-size: 440px; block-size: 456px; border-radius: 24px; background: var(--doc-demo-card); --mn-color-surface: var(--doc-demo-card)">
              <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 8px; flex-shrink: 0; min-block-size: 56px; padding: 4px 8px 4px 20px; border-block-end: 1px solid var(--mn-color-outline-variant)"><span class="mn-title-large">Pan del domingo</span>${marker(1)}<span style="margin-inline-start: auto">${iconBtn('Favorita', ICONS.star, { attrs: 'aria-pressed="true" data-doc-toggle', glyph: toggleGlyph(ICONS.star, 24) })}</span></div>
              <div tabindex="0" role="region" aria-label="Receta" style="flex: 1 1 auto; min-block-size: 0; overflow-y: auto; padding-inline: 20px">
                <div class="mn-scroll-fade-top"></div>
                <div class="mn-stack" style="gap: 14px; padding-block: 18px">
                  ${photoBlock('artisanBread', 156, { radius: 16 })}
                  <span class="mn-row" style="align-items: center; gap: 8px"><span class="mn-title-medium mn-emphasized">Ingredientes</span>${marker(2)}</span>
                  <div class="mn-stack" style="gap: 12px">${['500 g de harina', '350 g de agua', '100 g de masa madre', '10 g de sal'].map(noteTask).join('')}</div>
                  <span class="mn-title-medium mn-emphasized" style="margin-block-start: 6px">Pasos</span>
                  <ol class="mn-body-medium" style="display: grid; gap: 10px; margin: 0; padding-inline-start: 20px"><li>Mezcla la harina con el agua y espera media hora.</li><li>Añade la masa madre y la sal, y dobla la masa cuatro veces.</li><li>Déjala toda la noche en la nevera.</li><li>Hornea el pan tapado durante veinticinco minutos.</li></ol>
                </div>
                <div class="mn-scroll-fade-bottom"></div>
              </div>
              <div style="${FOOT}"><span class="mn-row" style="align-items: center; gap: 8px"><span class="mn-label-large" data-page-ready aria-live="polite">0 de 4 listos</span>${marker(3)}</span><button type="button" class="mn-button" data-mn-size="s" data-page-save disabled>Empezar</button></div>
            </div>
          `,
          code: `<section style="display: flex; flex-direction: column; block-size: 100%">
  <header>...</header>
  <div tabindex="0" role="region" aria-label="Receta" style="flex: 1 1 auto; min-block-size: 0; overflow-y: auto">
    <div class="mn-scroll-fade-top"></div>
    ...
    <div class="mn-scroll-fade-bottom"></div>
  </div>
  <footer>...</footer>
</section>`,
          legend: [
            { num: 1, label: 'Cabecera', detail: '· dónde estás' },
            { num: 2, label: 'Contenido', detail: '· lo único que se mueve' },
            { num: 3, label: 'Pie', detail: '· cómo vas y qué hacer después' },
          ],
        },
        {
          id: 'cmp-lay-scrollbar',
          title: 'Barra de desplazamiento',
          description: 'Desplaza la lista o arrastra el tirador lateral: aparece al moverse y se atenúa en reposo.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 400px; border-radius: 24px; background: var(--doc-demo-card)">
              <div class="mn-scrollbar" tabindex="0" role="region" aria-label="Notas recientes" style="block-size: 264px; padding: 10px 18px 10px 12px">
                <div class="mn-list" data-mn-variant="segmented">${SHELF.map(
                  ([, title, folder]) =>
                    `<div class="mn-list-item"><span class="mn-list-item-body"><span class="mn-list-item-headline">${title}</span><span class="mn-list-item-supporting">${FOLDERS.find(([k]) => k === folder)?.[1] ?? folder}</span></span></div>`,
                ).join('')}</div>
              </div>
            </div>
          `,
          code: `<div class="mn-scrollbar" style="block-size: 260px">
  <div class="mn-list" data-mn-variant="segmented">...</div>
</div>

<!-- Siempre visible -->
<div class="mn-scrollbar" data-mn-fade="false" style="block-size: 260px">...</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Un panel cada vez en el móvil',
          caption: 'La lista ocupa todo el ancho y la nota se abre en su lugar.',
          preview: appScreen(`${paneTitle('Notas')}${noteList(3, { still: true })}`, { width: 256, height: 304, padding: '12px 10px', gap: 0, dock: navDock(RAIL) }),
        },
        {
          kind: 'dont',
          title: 'Dos columnas apretadas',
          caption: 'Los títulos se cortan y el texto cae en una tira: no se lee ni lo uno ni lo otro.',
          preview: appScreen(
            `<div style="display: grid; grid-template-columns: 116px minmax(0, 1fr); gap: 10px"><div>${paneTitle('Notas')}${noteList(3, { still: true })}</div><div class="mn-stack" style="gap: 8px; min-inline-size: 0">${photoBlock('pineLake', 84, { radius: 12 })}<span class="mn-title-medium">Lago de montaña</span><span class="mn-body-medium">Salir antes de las siete y llevar abrigo.</span></div></div>`,
            { width: 256, height: 304, padding: '12px 10px', gap: 0, dock: navDock(RAIL) },
          ),
        },
        {
          kind: 'do',
          title: 'Líneas fáciles de leer',
          caption: 'El texto se queda en una columna cómoda aunque sobre ventana.',
          preview: smallWindow(`<div class="mn-stack" style="gap: 12px; max-inline-size: 360px; margin-inline: auto; padding-block: 40px"><span class="mn-headline-small">Pan del domingo</span><span class="mn-body-large">${LONG_TEXT}</span></div>`),
        },
        {
          kind: 'dont',
          title: 'Texto de lado a lado',
          caption: 'En líneas muy largas cuesta encontrar el principio de la siguiente.',
          preview: smallWindow(`<div class="mn-stack" style="gap: 12px; padding: 40px 18px"><span class="mn-headline-small">Pan del domingo</span><span class="mn-body-large">${LONG_TEXT}</span></div>`),
        },
        {
          kind: 'do',
          title: 'La acción principal, siempre a mano',
          caption: 'Un pie fijo evita tener que llegar al final para continuar.',
          preview: appScreen(
            `${photoBlock('artisanBread', 108, { radius: 14 })}<span class="mn-title-large">Pan del domingo</span><div class="mn-stack" style="gap: 8px">${NOTES[1]!.items.map((item) => `<span class="mn-body-medium">${item}</span>`).join('')}</div><span class="mn-body-medium">La masa reposa toda la noche en la nevera.</span>`,
            { width: 264, height: 304, dock: `<div aria-hidden="true" style="${FOOT}"><span class="mn-label-large">3 de 4 listos</span><span class="mn-button" data-mn-size="s">Empezar</span></div>` },
          ),
        },
        {
          kind: 'caution',
          title: 'Demasiadas barras fijas',
          caption: 'Entre barras, filtros y pie apenas queda sitio para el contenido. Fija solo lo imprescindible.',
          preview: appScreen(
            `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-large">Notas</span>${icon(ICONS.search, 24)}</div>
            <div class="mn-row" style="flex-wrap: nowrap; gap: 8px">${['Todas', 'Viajes', 'Casa'].map((label, i) => `<button type="button" class="mn-chip" aria-pressed="${i === 0}">${label}</button>`).join('')}</div>
            <div class="mn-row" style="flex-wrap: nowrap; gap: 0; margin-inline: -16px; border-block-end: 1px solid var(--mn-color-outline-variant)">${['Mías', 'Compartidas'].map((label, i) => `<span class="mn-label-large" style="flex: 1 1 0; padding: 10px 0; text-align: center; border-block-end: 3px solid ${i ? 'transparent; color: var(--mn-color-on-surface-variant)' : 'var(--mn-color-primary); color: var(--mn-color-primary)'}">${label}</span>`).join('')}</div>
            ${noteList(1, { still: true })}`,
            { width: 264, height: 304, padding: '12px 16px', gap: 10, dock: `<div aria-hidden="true" style="${FOOT}; padding-block: 6px"><span class="mn-label-large">12 notas</span><span class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Ordenar</span></div>${navDock(RAIL)}` },
          ),
        },
      ],
    },
    develop: {
      intro:
        'El armazón y las distribuciones son solo CSS. Los paneles, la fila que se desliza y el cajón funcionan con `enhanceAll()`.',
      usageTabs: [
        {
          label: 'Armazón',
          lang: 'HTML',
          code: `<div class="mn-shell">
  <nav class="mn-nav-rail" aria-label="Secciones">...</nav>
  <header class="mn-app-bar">...</header>
  <main>
    <!-- "list-detail", "supporting-pane", "three-pane" o "feed" -->
    <div class="mn-scaffold" data-mn-layout="list-detail">
      <section aria-label="Lista">...</section>
      <section aria-label="Detalle">...</section>
    </div>
  </main>
  <nav class="mn-nav-bar" aria-label="Secciones">...</nav>
</div>`,
        },
        {
          label: 'Paneles',
          lang: 'HTML',
          code: `<div class="mn-split-pane" data-mn-value="40" data-mn-detents="30 50 70">
  <section aria-label="Lista">...</section>
  <div class="mn-drag-handle" aria-label="Repartir el espacio"></div>
  <section aria-label="Detalle">...</section>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Fila que se desliza',
          lang: 'HTML',
          code: `<div class="mn-slide-group" role="group" aria-label="Carpetas">
  <div class="mn-slide-group-track">
    <button type="button" class="mn-chip" aria-pressed="true">Todas</button>
    <button type="button" class="mn-chip" aria-pressed="false">Viajes</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Cajón',
          lang: 'HTML',
          code: `<div class="mn-drawer-container" id="mail">
  <nav class="mn-nav-drawer" aria-label="Secciones">...</nav>
  <div>
    <button type="button" class="mn-button" commandfor="mail" command="--toggle">Secciones</button>
    ...
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceDrawerContainer, enhanceSplitPane } from '@moni-labs/ui';

const mail = document.querySelector<HTMLElement>('.mn-split-pane')!;
const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

const panes = enhanceSplitPane(mail, {
  value: 40,
  detents: [30, 50, 70],
  onSizeChange: ({ value, moving }) => console.log(value, moving),
});
panes.setValue(30);

const drawer = enhanceDrawerContainer(app, {
  onOpenChange: ({ open }) => console.log(open),
});
drawer.toggle(); // también open() y close()`,
        },
      ],
      examples: [
        {
          title: 'Recordar cómo se han repartido los paneles',
          description:
            '`sizechange` avisa mientras se arrastra y al soltar. Guarda el valor cuando `moving` es `false`.',
          lang: 'TS',
          code: `import { enhanceSplitPane } from '@moni-labs/ui';

const mail = document.querySelector<HTMLElement>('.mn-split-pane')!;

enhanceSplitPane(mail, {
  value: Number(localStorage.getItem('panes') ?? 40),
  detents: [0, 30, 50],
  onSizeChange: ({ value, moving }) => {
    if (!moving) localStorage.setItem('panes', String(value));
  },
});`,
        },
        {
          title: 'Cambiar algo según el ancho de la ventana',
          description:
            'Las distribuciones cambian de columnas solas. Para lo demás, `observeWindowSizeClass()` dice la clase de la ventana al empezar y cada vez que cambia. Aquí, los filtros empiezan plegados en el móvil.',
          lang: 'TS',
          code: `import { observeWindowSizeClass } from '@moni-labs/ui';

const filters = document.querySelector<HTMLDetailsElement>('#filters')!;

const stop = observeWindowSizeClass((size) => {
  filters.open = size !== 'compact';
});`,
        },
        {
          title: 'Cajón con cabecera y pie fijos',
          description:
            'Solo se desplaza el contenido: su caja necesita `min-block-size: 0` para poder encoger.',
          lang: 'HTML',
          code: `<div class="mn-drawer-container" id="mail" style="block-size: 100dvh">
  <nav class="mn-nav-drawer" aria-label="Secciones">...</nav>
  <div style="display: flex; flex-direction: column; min-block-size: 0">
    <header class="mn-app-bar">
      <button type="button" class="mn-button mn-icon-button" commandfor="mail"
              command="--toggle" aria-label="Secciones"><svg>...</svg></button>
      <h1 class="mn-app-bar-title">Correo</h1>
    </header>
    <main style="flex: 1 1 auto; min-block-size: 0; overflow-y: auto">
      <div class="mn-scroll-fade-top"></div>
      ...
      <div class="mn-scroll-fade-bottom"></div>
    </main>
    <footer>...</footer>
  </div>
</div>`,
        },
        {
          title: 'Barra de desplazamiento interactiva',
          description: '`enhanceScrollbar()` dibuja el tirador superpuesto y permite arrastrarlo o pulsar en cualquier punto de la pista.',
          lang: 'TS',
          code: `import { enhanceScrollbar } from '@moni-labs/ui';

const box = document.querySelector<HTMLElement>('.mn-scrollbar')!;
const sb = enhanceScrollbar(box, { fadeDelay: 400 });
sb.update(); // si cambia el contenido`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { SplitPane } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Mail() {
  const [size, setSize] = useState(40);

  return (
    <SplitPane
      label="Repartir el espacio"
      value={size}
      detents={[30, 50, 70]}
      onSizeChange={(event) => setSize(event.detail.value)}
      start={<section aria-label="Lista">...</section>}
      end={<section aria-label="Detalle">...</section>}
    />
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'El cajón va en su `slot`; lo demás es el contenido.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, DrawerContainer, NavDrawer, NavDrawerItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <DrawerContainer v-model:open="open">
    <template #drawer>
      <NavDrawer label="Secciones">
        <NavDrawerItem href="/inbox" current>Recibidos</NavDrawerItem>
        <NavDrawerItem href="/sent">Enviados</NavDrawerItem>
      </NavDrawer>
    </template>
    <Button variant="text" @click="open = !open">Secciones</Button>
  </DrawerContainer>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-shell', type: 'clase', description: 'Armazón de la app. Pone en su sitio la barra de arriba, el riel, `main`, `aside`, `footer` y la barra de abajo.' },
        { name: 'data-mn-force', type: 'booleano', description: 'En el riel, el cajón o la barra de abajo de un .mn-shell. Se ve siempre, mida lo que mida el armazón.' },
        { name: 'data-mn-edge', type: '"end"', description: 'En el riel o el cajón de un .mn-shell. Va al otro lado.' },
        { name: 'data-mn-slot', type: '"top"', description: 'En un hijo de .mn-shell. Va encima de la cabecera: un aviso, por ejemplo.' },
        { name: '.mn-scaffold', type: 'clase', description: 'Reparte sus hijos en columnas según la distribución.' },
        { name: 'data-mn-layout', type: '"list-detail" | "supporting-pane" | "three-pane" | "feed"', description: 'En .mn-scaffold. Una columna por debajo de 840px; desde ahí, dos, o las que quepan en `feed`. `three-pane` tiene la tercera desde 1600px.' },
        { name: '.mn-split-pane', type: 'clase', description: 'Dos paneles con un .mn-drag-handle en medio.' },
        { name: 'data-mn-value', type: 'número', defaultVal: '50', description: 'En .mn-split-pane. Tanto por ciento que ocupa el primer panel. Con 0 o 100, uno de los dos se recoge.' },
        { name: 'data-mn-min / data-mn-max', type: 'número', defaultVal: '0 / 100', description: 'En .mn-split-pane. Lo menos y lo más que puede ocupar el primer panel.' },
        { name: 'data-mn-detents', type: 'lista', description: 'En .mn-split-pane. Sitios en los que se queda al soltarlo cerca: `"30 50 70"`.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical" | "auto"', defaultVal: '"auto"', description: 'En .mn-split-pane. Lado a lado o uno sobre otro. `auto` los pone uno sobre otro si miden menos de `data-mn-breakpoint`.' },
        { name: 'data-mn-breakpoint', type: 'número', defaultVal: '600 / 840', description: 'En .mn-split-pane y en .mn-drawer-container. Píxeles desde los que `auto` los pone lado a lado.' },
        { name: '.mn-slide-group', type: 'clase', description: 'Fila que se desliza, con su .mn-slide-group-track dentro. Las flechas salen solo si hacen falta.' },
        { name: 'data-mn-step-ratio', type: 'número', defaultVal: '0.75', description: 'En .mn-slide-group. Parte de lo que se ve que avanza cada flecha.' },
        { name: 'data-mn-prev-label / data-mn-next-label', type: 'texto', description: 'En .mn-slide-group. Lo que un lector de pantalla dice de cada flecha.' },
        { name: '.mn-drawer-container', type: 'clase', description: 'El contenido y su .mn-nav-drawer.' },
        { name: 'data-mn-mode', type: '"side" | "push" | "over" | "auto"', defaultVal: '"auto"', description: 'En .mn-drawer-container. El cajón va al lado del contenido, lo empuja o lo cubre. `auto` lo pone al lado si cabe y, si no, encima.' },
        { name: 'data-mn-open', type: 'booleano', description: 'En .mn-drawer-container. Empieza abierto. Sin él, `auto` lo abre donde no tapa el contenido.' },
        { name: '.mn-scroll-fade-top / .mn-scroll-fade-bottom', type: 'clase', description: 'Al principio y al final de una caja que se desplaza. Funden el borde por el que queda contenido.' },
        { name: '.mn-scrollbar', type: 'clase', description: 'Caja con barra de desplazamiento interactiva superpuesta.' },
        { name: 'data-mn-fade', type: 'booleano', defaultVal: 'true', description: 'En `.mn-scrollbar`. Atenúa la barra cuando no se desplaza; usa `"false"` para mantenerla siempre visible.' },
        { name: 'data-mn-fade-delay', type: 'número', defaultVal: '400', description: 'En `.mn-scrollbar`. Milisegundos en reposo antes de atenuarla.' },
        { name: 'data-mn-thumb-min-length', type: 'número', defaultVal: '24', description: 'En `.mn-scrollbar`. Longitud mínima en píxeles del tirador.' },
        { name: 'data-mn-thumb-max-length-fraction', type: 'número', defaultVal: '0.9', description: 'En `.mn-scrollbar`. Fracción máxima de la pista que puede ocupar el tirador.' },
        { name: '.mn-only-compact / .mn-only-medium / .mn-only-expanded / .mn-only-large / .mn-only-extra-large', type: 'clase', description: 'Se ve solo en esa clase de ventana. Con `hide` en lugar de `only`, en todas las demás.' },
      ],
      jsApi: [
        { name: 'enhanceSplitPane(el, options?)', type: 'SplitPaneHandle', description: 'Opciones: `value`, `min`, `max`, `detents`, `orientation`, `breakpoint` y `onSizeChange`. Devuelve cómo quitarlo, con `getValue()` y `setValue(value)`.' },
        { name: 'enhanceSlideGroup(el, options?)', type: '() => void', description: 'Opciones: `stepRatio`, `prevLabel` y `nextLabel`. Devuelve cómo quitarlo.' },
        { name: 'enhanceDrawerContainer(el, options?)', type: 'DrawerContainerHandle', description: 'Opciones: `mode`, `breakpoint`, `open` y `onOpenChange`. Devuelve cómo quitarlo, con `open()`, `close()` y `toggle()`.' },
        { name: 'enhanceScrollbar(el, options?)', type: 'ScrollbarHandle', description: 'Opciones: `orientation`, `fade`, `fadeDelay`, `thumbMinLength` y `thumbMaxLengthFraction`. Devuelve cómo quitarlo, con `update()`.' },
        { name: 'getWindowSizeClass(width)', type: 'WindowSizeClass', description: 'La clase de un ancho: `compact`, `medium`, `expanded`, `large` o `extra-large`.' },
        { name: 'observeWindowSizeClass(callback)', type: '() => void', description: 'Dice la clase y el ancho de la ventana, al empezar y cada vez que cambia de clase. Devuelve cómo dejar de escuchar.' },
      ],
      events: [
        { name: 'sizechange', type: 'CustomEvent<SplitPaneDetail>', description: 'Los paneles se han repartido de otra manera: `{ value, moving }`. `moving` es `false` al soltar. No sube por la página.' },
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'El cajón se ha abierto o cerrado: `{ open }`. No sube por la página.' },
      ],
      notes: [
        'Clases de ventana: `compact`, menos de 600px; `medium`, hasta 839px; `expanded`, hasta 1199px; `large`, hasta 1599px, y `extra-large`, de ahí en adelante.',
        'Un `.mn-scaffold` suelto mira el ancho de la ventana; dentro de un `.mn-shell`, el del armazón.',
        'Un botón con `commandfor` y `command="--toggle"`, `"--open"` o `"--close"` maneja el cajón y dice si está abierto.',
        'Si cargas los estilos por partes, la fila que se desliza está en `extras.min.css`; lo demás, en `base.min.css`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de una pantalla con dos paneles',
        caption:
          'El armazón, con su cabecera y su riel, y dos paneles con un separador de 4×48px que se puede tocar en 48px de ancho.',
        markup: `<svg viewBox="-26 8 640 238" role="img" aria-label="Pantalla con cabecera, riel a un lado, primer panel, separador de 4 por 48 píxeles y segundo panel">
          <rect x="84" y="24" width="472" height="168" rx="18" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.5"/>
          <!-- Cabecera -->
          <rect x="96" y="36" width="448" height="26" rx="9" fill="var(--mn-color-surface-container)"/>
          <text x="112" y="53" fill="var(--mn-color-on-surface)" font-size="11" font-weight="700">Cabecera</text>
          <!-- Riel -->
          <rect x="96" y="70" width="52" height="110" rx="12" fill="var(--mn-color-surface-container)"/>
          <rect x="108" y="82" width="28" height="16" rx="8" fill="var(--mn-color-secondary-container)"/>
          <circle cx="122" cy="112" r="6" fill="var(--mn-color-outline-variant)"/>
          <circle cx="122" cy="134" r="6" fill="var(--mn-color-outline-variant)"/>
          <text x="122" y="166" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-size="10" font-weight="700">Riel</text>
          <!-- Primer panel -->
          <rect x="158" y="70" width="160" height="110" rx="12" fill="var(--mn-color-surface-container-low)"/>
          <text x="238" y="118" text-anchor="middle" fill="var(--mn-color-on-surface)" font-size="13" font-weight="600">Primer panel</text>
          <text x="238" y="136" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10">data-mn-value</text>
          <!-- Separador, con lo que se puede tocar -->
          <rect x="312" y="74" width="48" height="102" rx="6" fill="var(--mn-color-primary)" opacity="0.1" stroke="var(--mn-color-primary)" stroke-width="1" stroke-dasharray="3 3"/>
          <rect x="334" y="101" width="4" height="48" rx="2" fill="var(--mn-color-primary)"/>
          <!-- Segundo panel -->
          <rect x="354" y="70" width="190" height="110" rx="12" fill="var(--mn-color-primary-container)" opacity="0.45"/>
          <text x="449" y="118" text-anchor="middle" fill="var(--mn-color-on-surface)" font-size="13" font-weight="600">Segundo panel</text>
          <text x="449" y="136" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10">lo que queda</text>

          <line x1="56" y1="49" x2="96" y2="49" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="96" cy="49" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(44, 49, 1)}

          <line x1="122" y1="180" x2="122" y2="206" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="122" cy="180" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(122, 218, 2)}

          <line x1="238" y1="180" x2="238" y2="206" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="238" cy="180" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(238, 218, 3)}

          <line x1="336" y1="150" x2="336" y2="206" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="336" cy="150" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(336, 218, 4)}

          <line x1="449" y1="180" x2="449" y2="206" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          <circle cx="449" cy="180" r="2.5" fill="var(--mn-color-on-surface)"/>
          ${svgCallout(449, 218, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Armazón', detail: '· .mn-shell, con la cabecera arriba' },
          { num: 2, label: 'Riel', detail: '· desde 600px; por debajo, la barra de abajo' },
          { num: 3, label: 'Primer panel', detail: '· la lista, o lo que mida en un .mn-split-pane' },
          { num: 4, label: 'Separador', detail: '· 4×48px, y 48px de ancho para tocarlo' },
          { num: 5, label: 'Segundo panel', detail: '· el detalle, con lo que queda' },
        ],
      },
      measurements: [
        { property: 'Riel o barra de abajo', tokenOrAttr: '.mn-shell', value: '600px', note: 'Según el ancho del armazón, no el de la ventana' },
        { property: 'Márgenes de main', tokenOrAttr: '.mn-shell > main', value: '16px / 24px', note: 'A los lados, 24px desde 600px' },
        { property: 'Entre paneles', tokenOrAttr: '.mn-scaffold', value: '16px / 24px', note: '24px desde 840px' },
        { property: 'list-detail', tokenOrAttr: '≥ 840px', value: '280–360px + el resto', note: 'La lista, de 320 a 412px desde 1200px' },
        { property: 'supporting-pane', tokenOrAttr: '≥ 840px', value: 'el resto + 336–380px' },
        { property: 'three-pane', tokenOrAttr: '≥ 1600px', value: '280–360px + el resto + 280–360px', note: 'Dos paneles desde 840px' },
        { property: 'feed', tokenOrAttr: '≥ 840px', value: 'columnas de 280px o más' },
        { property: 'Separador', tokenOrAttr: '.mn-drag-handle', value: '4×48px', note: 'Ocupa 24px y se puede tocar en 48px' },
        { property: 'Lo menos que mide un panel', tokenOrAttr: '.mn-split-pane', value: '200px o el 25%', note: 'Lo que sea menos. Uno sobre otro, 120px o el 25%' },
        { property: 'Cajón', tokenOrAttr: '.mn-drawer-container', value: '360px', note: 'Al lado desde 840px; por debajo, encima del contenido' },
        { property: 'Borde que se funde', tokenOrAttr: '.mn-scroll-fade-top', value: '32px' },
      ],
      tokens: [
        { property: 'Armazón', tokenOrAttr: '--mn-color-surface', value: 'color', note: 'Texto en --mn-color-on-surface' },
        { property: 'Separador', tokenOrAttr: '--mn-color-outline', value: 'color', note: 'Al usarlo, --mn-color-on-surface' },
        { property: 'Lo que tapa el cajón', tokenOrAttr: '--mn-color-scrim', value: '32%' },
        { property: 'Borde que se funde', tokenOrAttr: '--mn-color-surface', value: 'color', note: 'Cámbialo si la caja tiene otro fondo' },
      ],
      states: [
        { property: 'Separador en uso', tokenOrAttr: ':hover / :focus-visible / [data-mn-dragging]', value: '12×52px', note: 'Con esquinas de 12px' },
        { property: 'Panel recogido', tokenOrAttr: '[data-mn-collapsed="start" | "end"]', value: '0px, inert', note: 'Con el valor en 2 o menos, o en 98 o más' },
        { property: 'Uno sobre otro', tokenOrAttr: '[data-mn-orientation="vertical"]', value: '1 columna', note: 'Con auto, si miden menos de 600px' },
        { property: 'Flechas de la fila', tokenOrAttr: '[hidden] / [aria-disabled]', value: '—', note: 'Sin ellas si todo cabe; apagadas al llegar a un extremo' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Mientras se usa, el separador toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: '← / → / ↑ / ↓', action: 'En el separador, mueve un 5%; con Mayús, un 10%.' },
        { keys: 'Inicio / Fin', action: 'En el separador, lo lleva a un extremo.' },
        { keys: 'Enter', action: 'En el separador, pasa al siguiente de sus `data-mn-detents`.' },
        { keys: 'Tabulador', action: 'En la fila, recorre lo que contiene; lo que recibe el foco se desliza a la vista.' },
        { keys: 'Escape', action: 'Cierra el cajón que cubre el contenido.' },
      ],
      focus: [
        'Un panel recogido queda `inert`: ni el tabulador ni un lector de pantalla entran en él.',
        'Las flechas de la fila desaparecen si todo cabe. Al llegar a un extremo se apagan, sin perder el foco.',
        'El cajón que cubre el contenido recibe el foco y deja el resto `inert`. Al cerrarse, el foco vuelve a donde estaba.',
      ],
      aria: [
        { part: 'Separador', role: 'separator', attributes: 'aria-valuenow, aria-valuemin, aria-valuemax, aria-orientation', state: 'Lo que ocupa el primer panel' },
        { part: 'Flechas de la fila', role: 'button', attributes: 'aria-label', state: 'aria-disabled en los extremos' },
        { part: 'Botón del cajón', role: 'button', attributes: 'commandfor, command', state: 'aria-expanded' },
        { part: 'Zonas de la pantalla', role: 'banner, navigation, main, complementary', attributes: '<header>, <nav>, <main> y <aside>; aria-label si hay más de una igual', state: '—' },
      ],
      touchAndContrast: [
        'El separador se puede tocar en 48px, aunque la barra mida 4.',
        'Por debajo de 840px hay una sola columna: con la página al 400% se lee sin desplazarse a los lados.',
      ],
      reducedMotion:
        'Con prefers-reduced-motion, los paneles, el cajón y la fila cambian de sitio sin deslizarse.',
      verified: [
        'Las piezas del armazón, los paneles, la fila y el cajón, con teclado y ratón, en Chromium, Firefox y WebKit (scripts/browser-checks/layouts.ts).',
        'Los paneles y el cajón, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Di qué hace el separador en su `aria-label`: «Repartir el espacio».',
        'Una caja que se desplaza y no tiene nada que reciba el foco necesita `tabindex="0"`, `role="region"` y un nombre: así también se mueve con el teclado.',
        'Pon un nombre a cada `<nav>` y a cada `<aside>` cuando haya más de uno en la pantalla.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'card-outlined',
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
      const press = (group: readonly HTMLElement[], chosen: HTMLElement) => group.forEach((other) => other.setAttribute('aria-pressed', String(other === chosen)));

      /** Opens the note you choose; where only one pane fits, it takes the place of the list. */
      const bindNotes = (root: HTMLElement) => {
        on(root, 'click', (event) => {
          const target = event.target as Element;
          const pick = target.closest<HTMLElement>('[data-note-pick]');
          if (pick) {
            all('[data-note-pick]', root).forEach((row) => {
              row.toggleAttribute('data-mn-selected', row === pick);
              if (row === pick) row.setAttribute('aria-current', 'true');
              else row.removeAttribute('aria-current');
            });
            all('[data-note-view]', root).forEach((view) => (view.hidden = view.dataset.noteView !== pick.dataset.notePick));
            root.toggleAttribute('data-open', true);
            const back = one('[data-pane-back] button', root);
            if (back?.offsetParent) back.focus({ preventScroll: true });
          } else if (target.closest('[data-pane-back]')) {
            root.removeAttribute('data-open');
            one('[data-note-pick][aria-current]', root)?.focus({ preventScroll: true });
          }
        });
      };

      // 1. Hero
      const hero = one('#cmp-lay-hero-split');
      if (hero) {
        bindNotes(hero);
        disposers.push(enhanceSplitPane(hero, { value: 48, detents: [48] }));
      }

      // 2. A window that changes its width; the library decides what fits
      const frame = one('#cmp-lay-window');
      const room = frame?.parentElement;
      if (frame && room) {
        const WIDTH = { phone: 360, tablet: 640, desktop: 860 } as const;
        const sizes = all<HTMLButtonElement>('[data-lay-window]');
        const layouts = all<HTMLButtonElement>('[data-lay-layout]');
        let size: keyof typeof WIDTH = room.clientWidth < 600 ? 'phone' : 'desktop';
        const fit = () => {
          const space = room.clientWidth;
          const widest = space < 600 ? WIDTH[size] : WIDTH.desktop;
          frame.style.zoom = String(Math.min(1, space / widest));
          frame.style.inlineSize = `${WIDTH[size]}px`;
        };
        const choose = (button: HTMLButtonElement) => {
          size = button.dataset.layWindow as keyof typeof WIDTH;
          press(sizes, button);
          frame.removeAttribute('data-open');
          fit();
        };
        sizes.forEach((button) => on(button, 'click', () => choose(button)));
        layouts.forEach((button) =>
          on(button, 'click', () => {
            press(layouts, button);
            frame.removeAttribute('data-open');
            all('[data-lay-view]', frame).forEach((view) => (view.hidden = view.dataset.layView !== button.dataset.layLayout));
            one('[data-lay-main]', frame)!.scrollTop = 0;
          }),
        );
        bindNotes(frame);
        choose(sizes.find((button) => button.dataset.layWindow === size)!);
        const observer = new ResizeObserver(fit);
        observer.observe(room);
        disposers.push(() => observer.disconnect());
      }

      // 3. Panes with a divider, side by side or stacked
      const split = one('#cmp-lay-split-el');
      if (split) {
        let undo = () => {};
        const place = (way: string) => {
          undo();
          split.removeAttribute('data-mn-orientation');
          undo = enhanceSplitPane(split, { detents: [50], min: 25, max: 75, orientation: way === 'vertical' ? 'vertical' : 'auto', breakpoint: 460 });
        };
        place('horizontal');
        disposers.push(() => undo());
        all<HTMLButtonElement>('[data-lay-split]').forEach((button, _, group) =>
          on(button, 'click', () => {
            press(group, button);
            place(button.dataset.laySplit!);
          }),
        );
      }

      // 4. Filters that slide
      const strip = one('#cmp-lay-slide-el');
      if (strip) {
        disposers.push(enhanceSlideGroup(strip, { prevLabel: copyText('Filtros anteriores', 'Previous filters'), nextLabel: copyText('Más filtros', 'More filters') }));
        const cards = all('[data-shelf]');
        const tally = one('[data-shelf-count]')!;
        all<HTMLButtonElement>('[data-shelf-filter]', strip).forEach((chip, _, group) =>
          on(chip, 'click', () => {
            press(group, chip);
            const folder = chip.dataset.shelfFilter!;
            const kept = cards.filter((card) => folder === 'all' || card.dataset.shelf === folder);
            cards.forEach((card) => (card.hidden = !kept.slice(0, 6).includes(card)));
            tally.textContent = copyText(kept.length === 1 ? '1 nota' : `${kept.length} notas`, kept.length === 1 ? '1 note' : `${kept.length} notes`);
            chip.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
          }),
        );
      }

      // 5. Header and footer that stay
      const page = one('#cmp-lay-page');
      if (page) {
        const boxes = all<HTMLInputElement>('input', page);
        const ready = one('[data-page-ready]', page)!;
        const save = one<HTMLButtonElement>('[data-page-save]', page)!;
        on(page, 'change', () => {
          const done = boxes.filter((box) => box.checked).length;
          ready.textContent = copyText(`${done} de ${boxes.length} listos`, `${done} of ${boxes.length} ready`);
          save.disabled = done < boxes.length;
        });
        on(save, 'click', () => showSnackbar(copyText('Todo listo para la masa', 'All set for the dough')));
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },
];
