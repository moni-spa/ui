/**
 * Shard 12 — Navigation: drawer, tabs, and what tells people where they are: path, steps, tree, pages and index.
 * Its facts come from `styles/components/{navigation,extras}.css` and `advanced/{stepper,tree,paginator}.ts`.
 */

import {
  enhanceDrawerContainer,
  enhanceStepper,
  enhanceTabs,
  enhanceTree,
  type PaginatorDetail,
  prefersReducedMotion,
} from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, figurePhone, glyphRow, heroPhone, iconBtn, marked, markedRow, marker, mediaRow, navDock, optionGroup, outlineGlyph, photoBlock, slot } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/** SVG anatomy numbered pin with crisp circular background. */
function svgPin(x: number, y: number, n: number): string {
  return `<circle cx="${x}" cy="${y}" r="12" fill="var(--mn-color-inverse-surface)"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">${n}</text>`;
}

/** SVG anatomy leader line ending in a crisp hollow anchor dot. */
function svgLeader(x1: number, y1: number, x2: number, y2: number, dashed = false): string {
  const dash = dashed ? ' stroke-dasharray="2.5 2.5"' : '';
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--mn-color-on-surface)" stroke-width="1.2"${dash}/><circle cx="${x2}" cy="${y2}" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>`;
}

/* Files app: the same sections in a panel beside the files or over them */

interface Section {
  key: string;
  path: string;
  label: string;
  count?: number;
}

const SECTIONS: readonly Section[] = [
  { key: 'files', path: ICONS.folder, label: 'Mis archivos', count: 24 },
  { key: 'shared', path: ICONS.group, label: 'Compartidos', count: 3 },
  { key: 'recent', path: ICONS.schedule, label: 'Recientes' },
  { key: 'starred', path: ICONS.star, label: 'Destacados' },
  { key: 'trash', path: ICONS.delete, label: 'Papelera' },
];
const FOLDERS: readonly Section[] = [
  { key: 'trips', path: ICONS.flight, label: 'Viajes' },
  { key: 'house', path: ICONS.home, label: 'Casa' },
  { key: 'recipes', path: ICONS.cafe, label: 'Recetas' },
];

type FileTile = readonly [photo: MediaKey, title: string, meta: string];
const FILES: Readonly<Record<string, readonly FileTile[]>> = {
  files: [['pineLake', 'Ruta del lago', 'Hoy'], ['modernPavilion', 'Casa nueva', 'Ayer'], ['artisanBread', 'Recetario', '9 jun'], ['coastalSunset', 'Vacaciones', '2 jun'], ['ceramicVases', 'Cerámica', '28 may'], ['vinylTurntable', 'Vinilos', '20 may']],
  shared: [['concertStage', 'Boda de Marta', 'De Elena'], ['alpineCamp', 'Acampada', 'De Tomás'], ['portraitStudio2', 'Retratos', 'De Elena']],
  recent: [['pineLake', 'Ruta del lago', 'Hace 5 min'], ['alpineCamp', 'Acampada', 'Hace 1 h'], ['modernPavilion', 'Casa nueva', 'Ayer'], ['coffeePour', 'Curso de café', 'Ayer']],
  starred: [['coastalSunset', 'Vacaciones', '2 jun'], ['artisanBread', 'Recetario', '9 jun'], ['portraitStudio2', 'Retratos', '14 may']],
  trash: [['desertDunes', 'Dunas movidas', 'Quedan 12 días'], ['forestTrail', 'Foto repetida', 'Quedan 20 días']],
  trips: [['pineLake', 'Ruta del lago', 'Hoy'], ['alpineCamp', 'Acampada', '6 jun'], ['coastalSunset', 'Vacaciones', '2 jun'], ['desertDunes', 'Dunas', '3 may']],
  house: [['modernPavilion', 'Casa nueva', 'Ayer'], ['botanicalStudio', 'Plantas', '30 may'], ['ceramicVases', 'Cerámica', '28 may']],
  recipes: [['artisanBread', 'Recetario', '9 jun'], ['matchaCeremonial', 'Té matcha', '1 jun'], ['coffeePour', 'Curso de café', '18 may']],
};

/** Contour at rest, solid once you are there. The clock is already a contour. */
const sectionGlyph = (path: string): string =>
  path === ICONS.schedule ? icon(path, 24) : outlineGlyph(path, 24).replace('<svg', '<svg data-mn-when="off"') + icon(path, 24).replace('<svg', '<svg data-mn-when="on"');

/** Rows of the panel; `at` is the open one and `still` ones are only a picture. */
const sectionRows = (items: readonly Section[], opts: { at?: string; still?: boolean; counts?: boolean } = {}): string =>
  items
    .map(({ key, path, label, count }) => {
      const here = key === (opts.at ?? 'files') ? ' aria-current="page"' : '';
      const inner = `${sectionGlyph(path)}<span class="mn-truncate">${label}</span>${count && opts.counts !== false ? `<span style="margin-inline-start: auto; font-variant-numeric: tabular-nums">${count}</span>` : ''}`;
      return opts.still ? `<span class="mn-nav-drawer-item"${here}>${inner}</span>` : `<button type="button" class="mn-nav-drawer-item" data-ndr-go="${key}"${here}>${inner}</button>`;
    })
    .join('');

const PANEL_LINE = '<hr class="mn-divider" data-mn-inset style="margin-block: 6px" />';
const panelGroup = (text: string): string => `<div class="mn-title-small" style="padding: 10px 16px 6px; color: var(--mn-color-on-surface-variant)">${text}</div>`;
const panelTitle = (text: string): string => `<div class="mn-nav-drawer-header"><strong class="mn-title-medium mn-emphasized mn-grow">${text}</strong></div>`;
const allSections = (still = false): string => `${panelTitle('Archivos')}${sectionRows(SECTIONS, { still })}${PANEL_LINE}${panelGroup('Carpetas')}${sectionRows(FOLDERS, { still })}`;

/** Files of a section, in as many columns as fit. */
const fileTiles = (files: readonly FileTile[], opts: { height?: number; column?: number; eager?: boolean } = {}): string =>
  `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(${opts.column ?? 132}px, 44%), 1fr)); gap: 16px 12px">${files
    .map(
      ([photo, title, meta]) =>
        `<span class="mn-stack" style="gap: 8px; min-inline-size: 0">${photoBlock(photo, opts.height ?? 104, { radius: 14, eager: opts.eager })}<span class="mn-stack" style="gap: 1px; min-inline-size: 0; padding-inline: 2px"><span class="mn-title-small mn-emphasized mn-truncate">${title}</span><span class="mn-body-small mn-text-muted mn-truncate">${meta}</span></span></span>`,
    )
    .join('')}</div>`;

/** Heading and files of every section, with only the open one in view. */
const fileViews = (part: 'heading' | 'files', height = 104, eager = false): string =>
  [...SECTIONS, ...FOLDERS]
    .map(({ key, label }, i) =>
      part === 'heading'
        ? `<span data-ndr-view="${key}" class="mn-title-large mn-truncate"${i ? ' hidden' : ''}>${label}</span>`
        : `<div data-ndr-view="${key}"${i ? ' hidden' : ''}>${fileTiles(FILES[key]!, { height, eager: eager && i === 0 })}</div>`,
    )
    .join('');

/** Bar with the menu button that opens the panel, over the files of the open section. */
const filesPage = (menuAttrs: string, opts: { height?: number; eager?: boolean } = {}): string => `
  <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 4px; padding: 10px 16px 8px 8px">${iconBtn('Menú', ICONS.menu, { attrs: menuAttrs })}<span class="mn-grow" style="min-inline-size: 0">${fileViews('heading')}</span><span class="mn-avatar" data-mn-size="s" aria-hidden="true">${mediaImg('portraitStudio1', '', { eager: opts.eager })}</span></div>
  <div style="padding: 4px 16px 20px">${fileViews('files', opts.height, opts.eager)}</div>`;

/** The whole app: panel and files in a drawer container. */
const filesApp = (opts: { attrs: string; menuAttrs: string; label: string; panel: number; height?: number; eager?: boolean }): string => `
  <div class="mn-drawer-container" ${opts.attrs} data-mn-open style="inline-size: 100%; block-size: 100%; min-block-size: 0">
    <nav class="mn-nav-drawer" aria-label="${opts.label}" style="inline-size: ${opts.panel}px; block-size: auto; max-block-size: none; padding-block: 4px 16px; border-radius: 0; scrollbar-width: none; --mn-density: -2">${allSections()}</nav>
    <div style="grid-column: 2; min-inline-size: 0; overflow: hidden; background: var(--mn-color-surface)">${filesPage(opts.menuAttrs, opts)}</div>
  </div>`;

/** Loose panel, as tall as what it holds. */
const panel = (body: string, opts: { width?: number; label?: string; attrs?: string } = {}): string =>
  `<${opts.label ? `nav aria-label="${opts.label}"` : 'div aria-hidden="true"'} class="mn-nav-drawer" ${opts.attrs ?? ''} style="inline-size: ${opts.width ?? 244}px; max-inline-size: 100%; block-size: auto; max-block-size: none; padding-block: 8px 12px; border-radius: 20px; box-shadow: var(--mn-elevation-1); background: light-dark(var(--mn-color-surface-container-low), var(--mn-color-surface-container))${opts.label ? '' : '; pointer-events: none'}">${body}</div>`.replace(/<\/div>$/, opts.label ? '</nav>' : '</div>');

/** Still window for the guides: the panel beside the files, or over them when it is a phone. */
const filesWindow = (rows: string, opts: { count?: number; dock?: string } = {}): string => `
  <div aria-hidden="true" class="doc-mini-app" style="max-inline-size: 336px; block-size: 248px; border-radius: 16px; background: var(--mn-color-surface); pointer-events: none">
    <div style="zoom: 0.62; display: grid; grid-template-columns: 232px minmax(0, 1fr); block-size: 400px">
      <div class="mn-nav-drawer" style="inline-size: 232px; block-size: 100%; padding-block: 4px 0; border-radius: 0; --mn-density: -2">${panelTitle('Archivos')}${rows}</div>
      <div style="min-inline-size: 0; overflow: hidden; padding: 22px 20px 0"><div class="mn-stack" style="gap: 14px"><span class="mn-title-large">Mis archivos</span>${fileTiles(FILES.files!.slice(0, opts.count ?? 4), { height: 96, column: 110 })}</div></div>
    </div>
  </div>`;

const filesPhone = (dock = ''): string => `
  <div aria-hidden="true" class="doc-mini-app" style="position: relative; max-inline-size: 300px; block-size: 316px; border-radius: 22px; background: var(--mn-color-surface); pointer-events: none">
    <div style="flex: 1 1 auto; min-block-size: 0; overflow: hidden; padding: 16px"><div class="mn-stack" style="gap: 12px"><span class="mn-title-large">Mis archivos</span>${fileTiles(FILES.files!.slice(0, 4), { height: 84 })}</div></div>
    ${dock}
    <span style="position: absolute; inset: 0; background: color-mix(in srgb, var(--mn-color-scrim) 32%, transparent)"></span>
    <div class="mn-nav-drawer" style="position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 218px; block-size: auto; padding-block: 4px 0; box-shadow: var(--mn-elevation-1); --mn-density: -2">${panelTitle('Archivos')}${sectionRows(SECTIONS.slice(0, 4), { still: true })}</div>
  </div>`;

/** Folders inside folders: `[key, label, children]`. */
type Branch = readonly [key: string, label: string, inside?: readonly Branch[]];
const TREE: readonly Branch[] = [
  ['trips', 'Viajes', [['lake', 'Lago'], ['coast', 'Costa'], ['desert', 'Desierto']]],
  ['house', 'Casa', [['works', 'Obra', [['plans', 'Planos'], ['tiles', 'Azulejos']]], ['plants', 'Plantas']]],
  ['recipes', 'Recetas', [['bread', 'Panes'], ['drinks', 'Bebidas']]],
];
const TREE_FILES: Readonly<Record<string, readonly FileTile[]>> = {
  trips: FILES.trips!,
  lake: [['pineLake', 'Ruta del lago', 'Hoy'], ['mountainDawn', 'Amanecer', '8 jun'], ['alpineCamp', 'Acampada', '6 jun'], ['forestTrail', 'Sendero', '6 jun']],
  coast: [['coastalSunset', 'Vacaciones', '2 jun'], ['oceanWaves', 'La cala', '1 jun']],
  desert: [['desertDunes', 'Dunas', '3 may']],
  house: FILES.house!,
  works: [['modernPavilion', 'Fachada', 'Ayer'], ['ceramicVases', 'Muestras', '28 may']],
  plans: [['modernPavilion', 'Fachada', 'Ayer']],
  tiles: [['ceramicVases', 'Muestras', '28 may'], ['ceramicMug', 'Esmaltes', '26 may']],
  plants: [['botanicalStudio', 'Salón', '30 may'], ['forestTrail', 'Jardín', '12 may']],
  recipes: FILES.recipes!,
  bread: [['artisanBread', 'Pan de campo', '9 jun']],
  drinks: [['matchaCeremonial', 'Té matcha', '1 jun'], ['coffeePour', 'Café de filtro', '18 may']],
};
const OPEN_BRANCH = 'lake';
const branchRow = ([key, label, inside]: Branch): string =>
  `<li class="mn-tree-item" data-ndr-branch="${key}" aria-selected="${key === OPEN_BRANCH}"${inside ? ` aria-expanded="${key === 'trips'}"` : ''}><div class="mn-tree-row">${inside ? `<span class="mn-tree-chevron">${icon(ICONS.chevronRight, 16)}</span>` : ''}<span>${label}</span></div>${inside ? `<ul>${inside.map(branchRow).join('')}</ul>` : ''}</li>`;
const branchViews = (branches: readonly Branch[], path = ''): string =>
  branches
    .map(
      ([key, label, inside]) =>
        `<div data-ndr-branch-view="${key}"${key === OPEN_BRANCH ? '' : ' hidden'}><div class="mn-stack" style="gap: 14px"><span class="mn-stack" style="gap: 2px"><span class="mn-body-small mn-text-muted">${path || '<span>Carpetas</span>'}</span><span class="mn-headline-small">${label}</span></span>${fileTiles(TREE_FILES[key]!, { height: 112 })}</div></div>${inside ? branchViews(inside, `${path ? `${path} › ` : ''}<span>${label}</span>`) : ''}`,
    )
    .join('');

/* Trip app: one weekend in Lisbon, seen from its tabs */

interface TripTab {
  key: string;
  path: string;
  label: string;
}

const TRIP: readonly TripTab[] = [
  { key: 'flights', path: ICONS.flight, label: 'Vuelos' },
  { key: 'stay', path: ICONS.home, label: 'Casa' },
  { key: 'places', path: ICONS.place, label: 'Lugares' },
  { key: 'food', path: ICONS.cafe, label: 'Comer' },
];
const LISBON: readonly FileTile[] = [['coastalSunset', 'Mirador del río', 'Al atardecer'], ['modernPavilion', 'Museo de la luz', 'Hasta las 18:00'], ['forestTrail', 'Bosque de Sintra', 'A 40 min'], ['oceanWaves', 'Playa grande', 'A 25 min']];

/** Rows with their own air: photo or icon, two lines and a last word at the end. */
const tripRows = (rows: readonly (readonly [photo: MediaKey, title: string, meta: string, end?: string])[]): string =>
  `<div class="mn-stack" style="gap: 14px">${rows.map(([photo, title, meta, end]) => mediaRow(photo, title, meta, end ? `<span class="mn-label-medium mn-text-muted">${end}</span>` : '', { size: 48 })).join('')}</div>`;

const tripPanel = (key: string, photo = 132): string =>
  ({
    flights: `<div class="mn-stack" style="gap: 16px">${glyphRow(ICONS.flight, 'Madrid – Lisboa', 'Vie 14 may · 08:05', '<span class="mn-label-large">12A</span>', { size: 48, tone: 'primary', round: true })}${glyphRow(ICONS.flight, 'Lisboa – Madrid', 'Lun 17 may · 19:40', '<span class="mn-label-large">9C</span>', { size: 48, tone: 'tertiary', round: true })}</div>`,
    stay: `<div class="mn-stack" style="gap: 12px">${photoBlock('botanicalStudio', photo, { radius: 16 })}<span class="mn-stack" style="gap: 1px"><span class="mn-title-small mn-emphasized">Casa con patio</span><span class="mn-body-small mn-text-muted">3 noches · entrada a las 15:00</span></span></div>`,
    places: fileTiles(LISBON, { height: 96 }),
    food: tripRows([['artisanBread', 'Horno de Luz', 'Desayuno a las 9:00'], ['coffeePour', 'Café del patio', 'Junto a la casa'], ['matchaCeremonial', 'Casa de té', 'Mejor con reserva']]),
  })[key]!;

interface TabBarOptions {
  /** Prefix of the panels it opens. Without it, the bar is only a picture. */
  id?: string;
  label?: string;
  variant?: 'secondary' | 'segmented';
  face?: 'text' | 'both' | 'icon';
  at?: number;
  /** What waits in a tab: a number, or nothing but a dot. `say` is how it is read aloud. */
  badges?: Readonly<Record<string, readonly [count: string, say: string]>>;
  style?: string;
}

/** Tabs with their icon in contour at rest and solid once open. */
function tripTabs(items: readonly TripTab[], o: TabBarOptions = {}): string {
  const face = o.face ?? 'text';
  const tabs = items
    .map((item, i) => {
      const open = i === (o.at ?? 0);
      const [count, say] = o.badges?.[item.key] ?? [];
      const inner = `${face === 'text' ? '' : sectionGlyph(item.path)}${face === 'icon' ? '' : `<span>${item.label}</span>`}${count === undefined ? '' : `<span class="mn-badge"${count ? '' : ' data-mn-dot'} aria-hidden="true">${count}</span>`}`;
      const name = say ?? (face === 'icon' ? item.label : '');
      return o.id
        ? `<button type="button" class="mn-tab" role="tab" aria-selected="${open}" aria-controls="${o.id}-${item.key}"${name ? ` aria-label="${name}"` : ''} tabindex="${open ? 0 : -1}">${inner}</button>`
        : `<span class="mn-tab" aria-selected="${open}">${inner}</span>`;
    })
    .join('');
  return `<div class="mn-tabs"${o.variant ? ` data-mn-variant="${o.variant}"` : ''} data-mn-manual ${o.id ? `data-tab-bar aria-label="${o.label}"` : 'role="presentation"'} style="flex-shrink: 0${o.style ? `; ${o.style}` : ''}">${tabs}</div>`;
}

/** What each tab opens. */
const tripPanels = (id: string, bodies: readonly (readonly [key: string, body: string])[], at = 0, padding = '16px'): string =>
  bodies.map(([key, body], i) => `<div id="${id}-${key}" role="tabpanel"${i === at ? '' : ' hidden'} style="padding: ${padding}">${body}</div>`).join('');

/** App screen on the plain surface the tabs are drawn on. */
const tabScreen = (body: string, o: { width: number; height: number; title?: string; still?: boolean }): string => `
  <div class="doc-mini-app"${o.still ? ' aria-hidden="true"' : ''} style="max-inline-size: ${o.width}px; block-size: ${o.height}px; border-radius: 22px; background: var(--mn-color-surface)${o.still ? '; pointer-events: none' : ''}">
    ${o.title ? `<span class="mn-title-medium mn-emphasized" style="padding: 16px 16px 6px">${o.title}</span>` : ''}${body}
  </div>`;

const DAYS: readonly TripTab[] = [
  { key: 'fri', path: '', label: 'Vie 14' },
  { key: 'sat', path: '', label: 'Sáb 15' },
  { key: 'sun', path: '', label: 'Dom 16' },
];
const DAY_PLANS: readonly (readonly [key: string, body: string])[] = [
  ['fri', tripRows([['botanicalStudio', 'Llegar a casa', '15:00'], ['coastalSunset', 'Mirador del río', '19:30'], ['concertStage', 'Cena con música', '21:30']])],
  ['sat', tripRows([['forestTrail', 'Bosque de Sintra', '9:30'], ['artisanBread', 'Comida en el pueblo', '14:00'], ['oceanWaves', 'Playa grande', '17:00']])],
  ['sun', tripRows([['modernPavilion', 'Museo de la luz', '11:00'], ['ceramicVases', 'Taller de cerámica', '16:30']])],
];
const PHOTO_SETS: readonly TripTab[] = [
  { key: 'all', path: '', label: 'Todas' },
  { key: 'mine', path: '', label: 'Mías' },
  { key: 'group', path: '', label: 'Grupo' },
];
const photoGrid = (photos: readonly MediaKey[]): string => `<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">${photos.map((photo) => photoBlock(photo, 88, { radius: 12 })).join('')}</div>`;

/** Districts of the guide: more than a bar can show at once. */
const DISTRICTS: readonly (readonly [key: string, name: string, photo: MediaKey, text: string])[] = [
  ['alfama', 'Alfama', 'coastalSunset', 'Cuestas, ropa tendida y el mejor atardecer sobre el río.'],
  ['baixa', 'Baixa', 'modernPavilion', 'Calles rectas, plazas abiertas y tranvías a todas horas.'],
  ['chiado', 'Chiado', 'coffeePour', 'Librerías antiguas y cafés donde pasar la tarde.'],
  ['belem', 'Belém', 'oceanWaves', 'Paseo junto al agua, jardines y museos.'],
  ['graca', 'Graça', 'mountainDawn', 'El barrio más alto: sube temprano y verás salir el sol.'],
  ['estrela', 'Estrela', 'forestTrail', 'Un jardín con sombra para descansar a mediodía.'],
  ['marvila', 'Marvila', 'vinylTurntable', 'Naves reconvertidas en talleres, salas y tiendas de discos.'],
  ['alcantara', 'Alcântara', 'concertStage', 'Conciertos y terrazas bajo el puente.'],
];

/* Recipe site: where a recipe lives, how to publish one and how to move around it */

type Recipe = readonly [key: string, title: string, meta: string, photo: MediaKey, inside?: readonly Recipe[]];
const COOKBOOK: Recipe = [
  'home',
  'Recetas',
  '5 recetas',
  'artisanBread',
  [
    ['drinks', 'Bebidas', '3 recetas', 'coffeePour', [['hot', 'Calientes', '2 recetas', 'ceramicMug', [['coffee', 'Café de filtro', '10 min · fácil', 'coffeePour'], ['chocolate', 'Chocolate caliente', '20 min · fácil', 'ceramicMug']]], ['matcha', 'Té matcha', '5 min · fácil', 'matchaCeremonial']]],
    ['breads', 'Panes', '1 receta', 'artisanBread', [['country', 'Pan de campo', '3 h · con paciencia', 'artisanBread']]],
    ['garden', 'Del huerto', '1 receta', 'botanicalStudio', [['salad', 'Ensalada de hojas', '15 min · fácil', 'botanicalStudio']]],
  ],
];
const START_RECIPE = 'coffee';

/** One page per recipe or group: tiles that lead inside, or the photo of the recipe. `trail` adds the path on top. */
const recipePages = (node: Recipe, trail = true, above: readonly Recipe[] = []): string => {
  const [key, title, meta, photo, inside] = node;
  const path = trail
    ? `<nav aria-label="Ruta"><ol class="mn-breadcrumb" style="margin-inline-start: -8px">${above.map((step) => `<li><a href="#/componentes/navigation-extras" data-nx-go="${step[0]}">${step[1]}</a></li>`).join('')}<li><span aria-current="page">${title}</span></li></ol></nav>`
    : '';
  const body = inside
    ? `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(150px, 44%), 1fr)); gap: 12px">${inside.map((child) => `<button type="button" class="mn-card" data-mn-interactive data-nx-go="${child[0]}" style="gap: 8px; padding: 8px 8px 12px; min-inline-size: 0">${photoBlock(child[3], 104, { radius: 10 })}<span class="mn-stack" style="gap: 1px; min-inline-size: 0; padding-inline: 4px"><span class="mn-title-small mn-emphasized mn-truncate">${child[1]}</span><span class="mn-body-small mn-text-muted mn-truncate">${child[2]}</span></span></button>`).join('')}</div>`
    : photoBlock(photo, 196, { radius: 18 });
  return `
    <div data-nx-page="${key}"${key === START_RECIPE ? '' : ' hidden'}><div class="mn-stack" style="gap: 14px">${path}<span class="mn-stack" style="gap: 2px"><span class="mn-headline-small">${title}</span><span class="mn-body-medium mn-text-muted">${meta}</span></span>${body}</div></div>
    ${(inside ?? []).map((child) => recipePages(child, trail, [...above, node])).join('')}`;
};

const recipeBranch = ([key, title, , , inside]: Recipe): string =>
  `<li class="mn-tree-item" data-mn-value="${key}" aria-selected="${key === START_RECIPE}"${inside ? ` aria-expanded="${key === 'drinks' || key === 'hot'}"` : ''}><div class="mn-tree-row">${inside ? `<span class="mn-tree-chevron">${icon(ICONS.chevronRight, 16)}</span>` : ''}<span>${title}</span></div>${inside ? `<ul>${inside.map(recipeBranch).join('')}</ul>` : ''}</li>`;

/** Steps of a wizard; `at` is the current one and `failed` the one with a problem. */
const stepList = (names: readonly string[], o: { at?: number; failed?: number; attrs?: string; still?: boolean; wide?: boolean } = {}): string =>
  `${o.wide ? '' : '<div style="container-type: inline-size">'}<ol class="mn-stepper" data-mn-manual ${o.attrs ?? ''}>${names
    .map((name, i) => {
      const at = o.at ?? 0;
      const dot = `<span class="mn-step-dot">${i === o.failed ? '!' : i < at ? icon(ICONS.check, 16) : i + 1}</span><span>${name}</span>`;
      return `<li class="mn-step"${i < at ? ' data-mn-completed' : ''}${i === at ? ' aria-current="step"' : ''}${i === o.failed ? ' data-mn-error' : ''}>${o.still ? `<span class="mn-step-button">${dot}</span>` : `<button type="button" class="mn-step-button">${dot}</button>`}</li>`;
    })
    .join('')}</ol>${o.wide ? '' : '</div>'}`;

const RECIPE_PHOTOS: readonly (readonly [photo: MediaKey, label: string])[] = [['artisanBread', 'Pan con higos'], ['coffeePour', 'Café recién hecho'], ['ceramicMug', 'Taza blanca']];

/** Wizard that works: a name that is required, a photo to pick and a summary to publish. */
const recipeWizard = (id: string, o: { photo: number; wide?: boolean }): string => `
  <div data-nx-wizard class="mn-stack" style="gap: 16px; block-size: 100%">
    <div${o.wide ? ' data-nx-split' : ''} class="mn-stack" style="gap: 16px; flex: 1 1 auto; min-block-size: 0">
      ${stepList(['Datos', 'Foto', 'Revisar'], { attrs: 'aria-label="Pasos para publicar"', wide: o.wide })}
      <div style="flex: 1 1 auto; min-inline-size: 0">
        <div data-nx-step>
          <div class="mn-stack" style="gap: 12px">
            <span class="mn-title-medium mn-emphasized">¿Qué has cocinado?</span>
            <div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="${id}-name" placeholder=" " value="Pan de campo" autocomplete="off" aria-describedby="${id}-note" /><label class="mn-field-label" for="${id}-name">Nombre</label></div><div class="mn-field-supporting" id="${id}-note"><span data-nx-note="ok">Así la verán los demás</span><span data-nx-note="empty" hidden>Escribe un nombre para seguir</span></div></div>
          </div>
        </div>
        <div data-nx-step hidden>
          <div class="mn-stack" style="gap: 12px">
            <span class="mn-title-medium mn-emphasized">Elige la portada</span>
            <div role="group" aria-label="Portada" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">${RECIPE_PHOTOS.map(([photo, label], i) => `<button type="button" class="mn-card" data-mn-interactive data-nx-photo aria-pressed="${i === 0}" aria-label="${label}" style="padding: 0; border-radius: 14px">${photoBlock(photo, o.photo, { radius: 14 })}</button>`).join('')}</div>
          </div>
        </div>
        <div data-nx-step hidden>
          <div class="mn-stack" style="gap: 12px">
            <span class="mn-title-medium mn-emphasized">Todo listo</span>
            <div class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 14px">${RECIPE_PHOTOS.map(([photo], i) => `<span data-nx-cover${i ? ' hidden' : ''}><span style="display: block; inline-size: 88px">${photoBlock(photo, 88, { radius: 14 })}</span></span>`).join('')}<span class="mn-stack" style="gap: 2px; min-inline-size: 0"><span class="mn-title-medium mn-emphasized mn-truncate" data-nx-title>Pan de campo</span><span class="mn-body-small mn-text-muted">De Elena Gil</span></span></div>
          </div>
        </div>
        <div data-nx-step hidden>
          <div role="status" class="mn-stack" style="gap: 10px; align-items: center; text-align: center; padding-block: 12px"><span aria-hidden="true" style="display: grid; place-items: center; inline-size: 56px; block-size: 56px; border-radius: 50%; background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)">${icon(ICONS.check, 28)}</span><span class="mn-title-medium mn-emphasized">Receta publicada</span></div>
        </div>
      </div>
    </div>
    <div class="mn-row mn-justify-between" style="flex-wrap: nowrap; flex-shrink: 0">
      <button type="button" class="mn-button" data-mn-variant="text" data-nx-back disabled>Atrás</button>
      <button type="button" class="mn-button" data-mn-variant="filled" data-nx-next><span data-nx-say="go">Siguiente</span><span data-nx-say="end" hidden>Publicar</span><span data-nx-say="again" hidden>Otra receta</span></button>
    </div>
  </div>`;

/** Results split into pages. */
const DISHES: readonly (readonly [title: string, time: string, path: string])[] = [
  ['Pan de campo', '3 h', ICONS.restaurant],
  ['Café de filtro', '10 min', ICONS.cafe],
  ['Crema de calabaza', '40 min', ICONS.restaurant],
  ['Ensalada de higos', '15 min', ICONS.restaurant],
  ['Té helado', '10 min', ICONS.cafe],
  ['Risotto de setas', '35 min', ICONS.restaurant],
  ['Galletas de avena', '25 min', ICONS.restaurant],
  ['Chocolate caliente', '20 min', ICONS.cafe],
  ['Tortilla de patata', '30 min', ICONS.restaurant],
  ['Bizcocho de limón', '45 min', ICONS.restaurant],
  ['Limonada con menta', '5 min', ICONS.cafe],
  ['Sopa fría de tomate', '20 min', ICONS.restaurant],
];

/** Parts of a recipe that is long enough to need an index. */
const PARTS: readonly (readonly [key: string, title: string, text: string])[] = [
  ['items', 'Ingredientes', 'Medio kilo de harina de fuerza, 350 gramos de agua, 10 de sal y 100 de masa madre activa. Pesa todo antes de empezar: el pan perdona las prisas, pero no las medidas a ojo.'],
  ['dough', 'La masa', 'Mezcla la harina con el agua y espera media hora. Añade la masa madre y la sal, y dobla la masa sobre sí misma cuatro veces, con media hora de descanso entre una y otra.'],
  ['rest', 'El reposo', 'Dale forma redonda, ponla en un cesto con harina y déjala toda la noche en la nevera. El frío le da sabor y hace que sea más fácil de cortar por la mañana.'],
  ['oven', 'Al horno', 'Calienta el horno con la olla dentro a 250 grados. Vuelca la masa, haz un corte en el centro y hornea veinte minutos con tapa y veinticinco sin ella, hasta que se dore.'],
  ['serve', 'Para servir', 'Espera una hora antes de cortarlo, aunque cueste. Con higos, un hilo de aceite y sal gruesa no necesita nada más.'],
];

/** Page of the site, on the plain surface. */
const siteCard = (body: string, width: number, extra = ''): string => `<div class="doc-mini-app" style="max-inline-size: ${width}px; border-radius: 24px; background: var(--mn-color-surface); ${extra}">${body}</div>`;

/** Still path or steps for the guides, over the page they belong to. */
const siteScreen = (top: string, body: string): string => `
  <div aria-hidden="true" class="doc-mini-app" style="max-inline-size: 336px; block-size: 236px; border-radius: 22px; background: var(--mn-color-surface); pointer-events: none"><div class="mn-stack" style="gap: 14px; padding: 18px">${top}${body}</div></div>`;
const stillPath = (names: readonly string[]): string => `<ol class="mn-breadcrumb" style="margin-inline-start: -8px">${names.map((name, i) => `<li><span${i === names.length - 1 ? ' aria-current="page"' : ''}>${name}</span></li>`).join('')}</ol>`;
const stillField = (label: string, value: string, note = '', failed = false): string =>
  `<div class="mn-field"${failed ? ' data-mn-error' : ''}><div class="mn-field-box"><input class="mn-field-input" placeholder=" " value="${value}" tabindex="-1" readonly /><label class="mn-field-label">${label}</label></div>${note ? `<div class="mn-field-supporting"><span>${note}</span></div>` : ''}</div>`;

export const SHARD_12_COMPONENTS: readonly ComponentDocDef[] = [
  /* ======================================================================== *
   * 1. NAVIGATION DRAWER
   * ======================================================================== */
  {
    slug: 'navigation-drawer',
    title: 'Navigation drawer',
    category: 'Navegación',
    icon: ICONS.menuOpen,
    summary: 'Un panel lateral con todas las secciones de la app, junto al contenido o abierto sobre él.',
    keywords: [
      'navigation-drawer',
      'nav-drawer',
      'nav-menu',
      'menu de navegacion',
      'jerarquico',
      'drawer',
      'modal drawer',
      'drawer-container',
      'mn-nav-drawer-section',
      'mn-tree',
      'enhanceTree',
      'sidebar',
    ],
    cssModule: 'navigation.min.css',
    cardPreview: `<div style="zoom: 0.86">${panel(`${sectionRows(SECTIONS.slice(0, 3), { still: true })}`, { width: 252 })}</div>`,
    heroPreview: '',
    overview: {
      introLead:
        'El panel de navegación reúne en una columna todas las secciones de la app, junto al contenido o sobre él.',
      introFigure: {
        preview: `<div style="padding-block: 24px">${slot(300, filesPhone())}</div>`,
        caption: 'En el móvil, el panel se abre sobre la pantalla y el resto queda en sombra.',
      },
      highlights: [
        'Pensado para cinco secciones o más; con menos, basta una barra o un riel.',
        'La sección abierta se rellena de color, de un lado a otro.',
        'Para una app nueva, Material aconseja el riel ancho: hace lo mismo y se adapta mejor.',
        'Las líneas y los títulos separan grupos, y las carpetas pueden desplegarse.',
      ],
      examples: [
        {
          id: 'cmp-ndr-container',
          title: 'Tipos',
          description: 'Abre y cierra el panel con el botón de menú, y elige una sección en cada tipo.',
          preview: `<div style="inline-size: 100%; min-inline-size: 0"><div id="cmp-ndr-window" class="doc-mini-app" style="max-inline-size: none; block-size: 512px; border-radius: 24px">${filesApp({ attrs: 'id="cmp-ndr-wrap" data-mn-mode="side"', menuAttrs: 'id="cmp-ndr-toggle" data-ndr-menu aria-expanded="true" aria-controls="cmp-ndr-wrap"', label: 'Secciones de ejemplo', panel: 248, height: 128 })}</div></div>`,
          controls: `
            <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" id="cmp-ndr-mode" role="group" aria-label="Tipo de panel">
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-m="side" aria-pressed="true">${marker(1)}<span>Estándar</span></button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-m="over" aria-pressed="false">${marker(2)}<span>Modal</span></button>
            </div>`,
          code: `<div id="app" class="mn-drawer-container">
  <nav class="mn-nav-drawer" aria-label="Secciones">
    <div class="mn-nav-drawer-header"><strong>Archivos</strong></div>
    <a href="/" class="mn-nav-drawer-item" aria-current="page">
      <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
      <span>Mis archivos</span>
      <span style="margin-inline-start: auto">24</span>
    </a>
    <a href="/compartidos" class="mn-nav-drawer-item">...</a>
  </nav>
  <main>
    <button type="button" class="mn-button mn-icon-button" commandfor="app" command="--toggle" aria-label="Menú">...</button>
  </main>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
          legend: [
            { num: 1, label: 'Estándar', detail: '· junto al contenido, en ventanas anchas' },
            { num: 2, label: 'Modal', detail: '· sobre el contenido, en ventanas estrechas' },
          ],
          centered: false,
        },
        {
          id: 'cmp-ndr-plates',
          title: 'Contenido',
          description: 'De una lista sencilla a un panel con grupos y con la cuenta de quien lo usa.',
          preview: markedRow(
            [
              marked(1, panel(`${sectionRows(SECTIONS, { counts: false })}`, { label: 'Lista sencilla', attrs: 'data-ndr-alone' })),
              marked(2, panel(`${sectionRows(SECTIONS.slice(0, 2), { counts: false })}${PANEL_LINE}${panelGroup('Carpetas')}${sectionRows(FOLDERS.slice(0, 2))}`, { label: 'Lista con grupos', attrs: 'data-ndr-alone' })),
              marked(3, panel(`<div style="padding: 12px 12px 14px">${mediaRow('portraitStudio1', 'Elena Gil', '12 GB de 15 GB', '', { round: true })}</div>${sectionRows(SECTIONS.slice(0, 4))}`, { label: 'Lista con cuenta', attrs: 'data-ndr-alone' })),
            ],
            '24px 22px',
            'flex-start',
          ),
          code: `<nav class="mn-nav-drawer" aria-label="Secciones">
  <a href="/" class="mn-nav-drawer-item" aria-current="page">...</a>
  <a href="/compartidos" class="mn-nav-drawer-item">...</a>

  <!-- Una línea y un título abren otro grupo -->
  <hr class="mn-divider" data-mn-inset />
  <h2 class="mn-title-small">Carpetas</h2>
  <a href="/viajes" class="mn-nav-drawer-item">...</a>
</nav>`,
          legend: [
            { num: 1, label: 'Lista sencilla', detail: '· todas las secciones al mismo nivel' },
            { num: 2, label: 'Con grupos', detail: '· una línea y un título abren el segundo' },
            { num: 3, label: 'Con cuenta', detail: '· quién eres y cuánto hay en cada sección' },
          ],
        },
        {
          id: 'cmp-ndr-density-icons',
          title: 'Altura',
          description: 'Compara las dos alturas de fila y quita los iconos si las etiquetas se bastan solas.',
          preview: markedRow(
            [
              marked(1, panel(sectionRows(SECTIONS), { width: 292, label: 'Filas altas', attrs: 'data-ndr-alone' })),
              marked(2, panel(sectionRows(SECTIONS), { width: 292, label: 'Filas bajas', attrs: 'data-ndr-alone data-ndr-low' })),
            ],
            '28px 32px',
            'flex-start',
            { attrs: 'id="cmp-ndr-heights"' },
          ),
          controls: optionGroup('Iconos', 'data-ndr-icons', [['on', 'Con'], ['off', 'Sin']]),
          code: `<!-- Filas de 56 px -->
<nav class="mn-nav-drawer" aria-label="Secciones">...</nav>

<!-- Filas de 48 px -->
<nav class="mn-nav-drawer" aria-label="Secciones" style="--mn-density: -2">...</nav>`,
          legend: [
            { num: 1, label: 'Cómoda', detail: '· pocas secciones y uso con el dedo' },
            { num: 2, label: 'Compacta', detail: '· listas largas y ratón' },
          ],
        },
        {
          id: 'cmp-ndr-modal-demo',
          title: 'Apertura',
          description: 'Abre el panel sobre toda la página. Se cierra al elegir, al pulsar fuera o con Escape.',
          preview: `<div style="display: grid; justify-items: center; inline-size: 100%">
            <div id="cmp-ndr-phone" class="doc-mini-app" style="max-inline-size: 360px; block-size: 412px; border-radius: 24px; background: light-dark(var(--doc-demo-card), var(--mn-color-surface))">${filesPage('data-ndr-open aria-haspopup="dialog"', { height: 112 })}</div>
            <dialog id="cmp-ndr-modal" class="mn-nav-drawer" closedby="any" aria-label="Secciones sobre la página">${allSections()}</dialog>
          </div>`,
          controls: `<div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ndr-open aria-haspopup="dialog">${icon(ICONS.menu, 18)}<span>Abrir el panel</span></button></div>`,
          code: `<button type="button" class="mn-button mn-icon-button" aria-label="Menú"
        commandfor="secciones" command="show-modal">...</button>

<dialog id="secciones" class="mn-nav-drawer" closedby="any" aria-label="Secciones">
  <div class="mn-nav-drawer-header"><strong>Archivos</strong></div>
  <a href="/" class="mn-nav-drawer-item" aria-current="page">...</a>
  <a href="/compartidos" class="mn-nav-drawer-item">...</a>
</dialog>`,
        },
        {
          id: 'cmp-ndr-nav-menu',
          title: 'Niveles',
          description: 'Despliega una carpeta y elige otra de dentro. También responde a las flechas del teclado.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 760px; flex-flow: row wrap; border-radius: 24px; background: var(--mn-color-surface)">
              <nav class="mn-nav-drawer" aria-label="Carpetas" style="flex: 1 1 232px; inline-size: auto; block-size: auto; padding-block: 4px 16px; border-radius: 0">${panelTitle('Carpetas')}<ul class="mn-tree" id="cmp-nm-tree" data-mn-manual aria-label="Carpetas y subcarpetas">${TREE.map(branchRow).join('')}</ul></nav>
              <div style="flex: 999 1 300px; min-inline-size: 0; min-block-size: 440px; padding: 24px 20px">${branchViews(TREE)}</div>
            </div>`,
          controls: `<div class="mn-row mn-gap-2"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ndr-tree="open">${icon(ICONS.unfoldMore, 18)}<span>Abrir todas</span></button><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ndr-tree="close">${icon(ICONS.unfoldLess, 18)}<span>Cerrar todas</span></button></div>`,
          code: `<nav class="mn-nav-drawer" aria-label="Carpetas">
  <ul class="mn-tree" aria-label="Carpetas">
    <li class="mn-tree-item" aria-expanded="true">
      <div class="mn-tree-row"><span class="mn-tree-chevron">...</span>Viajes</div>
      <ul>
        <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row">Lago</div></li>
        <li class="mn-tree-item"><div class="mn-tree-row">Costa</div></li>
      </ul>
    </li>
  </ul>
</nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
          centered: false,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Cinco secciones o más',
          caption: 'El panel aprovecha el alto de la ventana y las deja todas a la vista.',
          preview: filesWindow(`${sectionRows(SECTIONS, { still: true })}${PANEL_LINE}${sectionRows(FOLDERS.slice(0, 1), { still: true })}`),
        },
        {
          kind: 'dont',
          title: 'Un panel para dos secciones',
          caption: 'Ocupa un tercio de la ventana casi vacío. Un riel da para lo mismo.',
          preview: filesWindow(sectionRows(SECTIONS.slice(0, 2), { still: true })),
        },
        {
          kind: 'do',
          title: 'Una línea entre grupos',
          caption: 'Separa de un vistazo las secciones de las carpetas.',
          preview: panel(`${sectionRows(SECTIONS.slice(0, 2), { still: true })}${PANEL_LINE}${sectionRows(FOLDERS.slice(0, 2), { still: true })}`, { width: 280 }),
        },
        {
          kind: 'dont',
          title: 'Una línea en cada fila',
          caption: 'Con tantos cortes, la lista se lee a trozos y ningún grupo destaca.',
          preview: panel([...SECTIONS.slice(0, 2), ...FOLDERS.slice(0, 2)].map((item) => sectionRows([item], { still: true })).join(PANEL_LINE), { width: 280 }),
        },
        {
          kind: 'do',
          title: 'El panel, solo',
          caption: 'En el móvil no hace falta nada más para llegar a cualquier sección.',
          preview: filesPhone(),
        },
        {
          kind: 'caution',
          title: 'Panel y barra a la vez',
          caption: 'Úsalos juntos solo si la barra lleva a otros sitios; si no, repiten lo mismo.',
          preview: filesPhone(navDock([[ICONS.folder, 'Archivos'], [ICONS.group, 'Compartidos'], [ICONS.settings, 'Ajustes']])),
        },
      ],
    },
    develop: {
      intro: 'El panel es solo CSS. Junto al contenido va en un `.mn-drawer-container`, y `enhanceAll()` lo pone al lado o encima según el sitio que haya. El que cubre toda la página es un `<dialog>`.',
      usageTabs: [
        {
          label: 'Junto al contenido',
          lang: 'HTML',
          code: `<div class="mn-drawer-container" id="files">
  <nav class="mn-nav-drawer" aria-label="Secciones">
    <div class="mn-nav-drawer-header"><strong class="mn-title-medium">Archivos</strong></div>
    <a class="mn-nav-drawer-item" href="/" aria-current="page">Mis archivos</a>
    <a class="mn-nav-drawer-item" href="/shared">Compartidos</a>
  </nav>
  <main>
    <button type="button" class="mn-button" commandfor="files" command="--toggle">Secciones</button>
    ...
  </main>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Sobre la página',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" commandfor="sections" command="show-modal">Secciones</button>

<dialog class="mn-nav-drawer" id="sections" closedby="any" aria-label="Secciones">
  <div class="mn-nav-drawer-header"><strong class="mn-title-medium">Archivos</strong></div>
  <a class="mn-nav-drawer-item" href="/" aria-current="page">Mis archivos</a>
  <a class="mn-nav-drawer-item" href="/shared">Compartidos</a>
</dialog>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceDrawerContainer } from '@moni-labs/ui';

const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

const drawer = enhanceDrawerContainer(app, {
  mode: 'auto', // 'side', 'push' o 'over'
  breakpoint: 840,
  onOpenChange: ({ open }) => console.log(open),
});
drawer.toggle(); // también open() y close()`,
        },
      ],
      examples: [
        {
          title: 'Secciones que se despliegan',
          description: 'Agrupa páginas en un `<details>`, con ellas en un `.mn-nav-drawer-section`.',
          lang: 'HTML',
          code: `<nav class="mn-nav-drawer" aria-label="Secciones">
  <a class="mn-nav-drawer-item" href="/" aria-current="page">Mis archivos</a>
  <hr class="mn-divider" data-mn-inset />
  <details open>
    <summary>Carpetas</summary>
    <div class="mn-nav-drawer-section">
      <a class="mn-nav-drawer-item" href="/trips">Viajes</a>
      <a class="mn-nav-drawer-item" href="/house">Casa</a>
    </div>
  </details>
</nav>`,
        },
        {
          title: 'Recordar si estaba abierto',
          description: '`openchange` avisa al abrirse y al cerrarse, también con Escape o al pulsar fuera.',
          lang: 'TS',
          code: `import { enhanceDrawerContainer } from '@moni-labs/ui';

const app = document.querySelector<HTMLElement>('.mn-drawer-container')!;

enhanceDrawerContainer(app, {
  open: localStorage.getItem('drawer') !== 'closed',
  onOpenChange: ({ open }) => localStorage.setItem('drawer', open ? 'open' : 'closed'),
});`,
        },
        {
          title: 'En React',
          description: 'Con `DrawerContainer`, el panel va al lado del contenido o encima según el sitio que haya.',
          lang: 'TSX',
          code: `import { Button, DrawerContainer, NavDrawer, NavDrawerGroup, NavDrawerItem } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Files() {
  const [open, setOpen] = useState(true);

  return (
    <DrawerContainer
      open={open}
      onOpenChange={(event) => setOpen(event.detail.open)}
      drawer={
        <NavDrawer label="Secciones">
          <NavDrawerItem href="/" trailing="24" current>Mis archivos</NavDrawerItem>
          <NavDrawerItem href="/shared">Compartidos</NavDrawerItem>
          <NavDrawerGroup summary="Carpetas">
            <NavDrawerItem href="/trips">Viajes</NavDrawerItem>
          </NavDrawerGroup>
        </NavDrawer>
      }
    >
      <Button variant="text" onClick={() => setOpen(!open)}>Secciones</Button>
    </DrawerContainer>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Con `v-model:open`, el panel se abre sobre la página.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, NavDrawer, NavDrawerItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const open = ref(false);
</script>

<template>
  <Button variant="text" @click="open = true">Secciones</Button>
  <NavDrawer v-model:open="open" label="Secciones">
    <NavDrawerItem href="/" trailing="24" current>Mis archivos</NavDrawerItem>
    <NavDrawerItem href="/shared">Compartidos</NavDrawerItem>
  </NavDrawer>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-nav-drawer', type: 'clase', description: 'El panel. Va en un <nav> o, si se abre sobre la página, en un <dialog>.' },
        { name: 'data-mn-edge', type: '"start" | "end"', defaultVal: '"start"', description: 'En .mn-nav-drawer. Lado en el que está.' },
        { name: '.mn-nav-drawer-header', type: 'clase', description: 'Arriba del todo: el título y, si hace falta, un botón.' },
        { name: '.mn-nav-drawer-item', type: 'clase', description: 'Cada sección, en un <a> o un <button>. La actual lleva `aria-current="page"`.' },
        { name: '.mn-nav-drawer-section', type: 'clase', description: 'Las secciones de un grupo, dentro de un <details>.' },
        { name: '--mn-density', type: 'número', defaultVal: '0', description: 'En .mn-nav-drawer. Con -2, las filas miden 48px en lugar de 56.' },
        { name: '.mn-drawer-container', type: 'clase', description: 'El panel y, a su lado, un solo elemento con todo el contenido.' },
        { name: 'data-mn-mode', type: '"side" | "push" | "over" | "auto"', defaultVal: '"auto"', description: 'En .mn-drawer-container. El panel va al lado del contenido, lo empuja o lo cubre. `auto` lo pone al lado si cabe y, si no, encima.' },
        { name: 'data-mn-breakpoint', type: 'número', defaultVal: '840', description: 'En .mn-drawer-container. Píxeles desde los que `auto` lo pone al lado.' },
        { name: 'data-mn-open', type: 'booleano', description: 'En .mn-drawer-container. Empieza abierto. Sin él, `auto` lo abre donde no tapa el contenido.' },
      ],
      jsApi: [
        { name: 'enhanceDrawerContainer(el, options?)', type: 'DrawerContainerHandle', description: 'Opciones: `mode`, `breakpoint`, `open` y `onOpenChange`. Devuelve cómo quitarlo, con `open()`, `close()` y `toggle()`.' },
      ],
      events: [
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'En .mn-drawer-container. El panel se ha abierto o cerrado: `{ open }`. No sube por la página.' },
        { name: 'cancel / close', type: 'Event', description: 'En el panel que es un <dialog>. Va a cerrarse, y se ha cerrado.' },
      ],
      notes: [
        'Un botón con `commandfor` y `command="--toggle"`, `"--open"` o `"--close"` maneja el panel y dice si está abierto.',
        'Si la ventana se estrecha, el panel se cierra en lugar de quedarse tapando el contenido.',
        'Para carpetas dentro de carpetas, pon un `.mn-tree` en el panel: está en la página Breadcrumb y stepper. Si cargas los estilos por partes, va en `extras.min.css`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía del panel de navegación',
        caption: 'Abierto sobre la página: 360px de ancho como mucho, filas de 56px y el resto en sombra.',
        markup: `<svg viewBox="-10 -2 680 349" role="img" aria-label="Panel de navegación: contenedor, cabecera, nombre, sección actual, número al final, sombra sobre la página e icono">
          <!-- Outer tablet bezel with 32% scrim -->
          <rect x="86" y="64" width="494" height="240" rx="22" fill="var(--mn-color-on-surface)" opacity="0.28" stroke="var(--mn-color-outline)" stroke-width="2" />
          <!-- Modal drawer surface (360dp scaled, 16px trailing radius) -->
          <path d="M106 66 H328 A16 16 0 0 1 344 82 V286 A16 16 0 0 1 328 302 H106 A20 20 0 0 1 88 282 V86 A20 20 0 0 1 106 66 Z" fill="var(--mn-color-surface-container-low)" />
          <!-- Headline dotted target -->
          <rect x="108" y="84" width="56" height="22" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1" stroke-dasharray="2.5 2" />
          <text x="114" y="99" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="600">Correo</text>
          <!-- Active indicator pill (56dp scaled to 40px) -->
          <rect x="98" y="116" width="234" height="40" rx="20" fill="var(--mn-color-secondary-container)" />
          <!-- Icon dotted box -->
          <rect x="112" y="125" width="22" height="22" rx="3" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="1" stroke-dasharray="2 2" />
          <g transform="translate(115 128) scale(0.67)" fill="var(--mn-color-on-secondary-container)"><path d="${ICONS.mail}"/></g>
          <!-- Label dotted box -->
          <rect x="142" y="126" width="64" height="20" rx="3" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="147" y="140" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="700">Bandeja</text>
          <!-- Badge dotted box -->
          <rect x="296" y="126" width="24" height="20" rx="3" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="308" y="140" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-mono)" font-size="11.5" font-weight="700">24</text>
          <!-- Inactive rows -->
          <g transform="translate(115 170) scale(0.67)" fill="var(--mn-color-on-surface-variant)"><path d="${ICONS.share}"/></g>
          <text x="147" y="182" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Enviados</text>
          <g transform="translate(115 204) scale(0.67)" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="2"><path d="${ICONS.favorite}"/></g>
          <text x="147" y="216" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Favoritos</text>
          <!-- Inset divider + section label -->
          <line x1="112" y1="238" x2="322" y2="238" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <text x="114" y="260" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="11" font-weight="600">Etiquetas</text>
          <g transform="translate(115 270) scale(0.67)" fill="var(--mn-color-on-surface-variant)"><path d="${ICONS.book}"/></g>
          <text x="147" y="282" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Trabajo</text>
          <!-- Dimension caption (360dp) -->
          <line x1="88" y1="316" x2="344" y2="316" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.1" />
          <line x1="88" y1="311" x2="88" y2="321" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.1" />
          <line x1="344" y1="311" x2="344" y2="321" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.1" />
          <text x="216" y="328" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">360px</text>
          <!-- Callout 1: Container -->
          ${svgLeader(100, 38, 100, 74)}
          ${svgPin(100, 26, 1)}
          <!-- Callout 2: Header -->
          ${svgLeader(136, 38, 136, 84, true)}
          ${svgPin(136, 26, 2)}
          <!-- Callout 3: Label -->
          ${svgLeader(174, 38, 174, 126, true)}
          ${svgPin(174, 26, 3)}
          <!-- Callout 4: Active indicator -->
          ${svgLeader(254, 38, 254, 136)}
          ${svgPin(254, 26, 4)}
          <!-- Callout 5: Badge label text -->
          ${svgLeader(308, 38, 308, 126, true)}
          ${svgPin(308, 26, 5)}
          <!-- Callout 6: Scrim -->
          ${svgLeader(614, 184, 520, 184)}
          ${svgPin(626, 184, 6)}
          <!-- Callout 7: Icon -->
          ${svgLeader(46, 136, 112, 136, true)}
          ${svgPin(34, 136, 7)}
        </svg>`,
        parts: [
          { num: 1, label: 'Panel', detail: '· 360px de ancho, o el 86% de la ventana si no caben' },
          { num: 2, label: 'Cabecera', detail: '· 56px de alto' },
          { num: 3, label: 'Nombre', detail: '· label-large' },
          { num: 4, label: 'Sección actual', detail: '· una píldora de 56px, de lado a lado' },
          { num: 5, label: 'Número', detail: '· al final de la fila' },
          { num: 6, label: 'Sombra', detail: '· cubre la página al 32%' },
          { num: 7, label: 'Icono', detail: '· 24px, a 12px del nombre' },
        ],
      },
      measurements: [
        { property: 'Panel', tokenOrAttr: '.mn-nav-drawer', value: '360px', note: 'O el 86% de la ventana, lo que sea menos' },
        { property: 'Por dentro', tokenOrAttr: 'padding', value: '16px 12px 28px' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg', value: '16px', note: 'Solo en el lado del contenido' },
        { property: 'Cabecera', tokenOrAttr: '.mn-nav-drawer-header', value: '56px' },
        { property: 'Fila', tokenOrAttr: '.mn-nav-drawer-item', value: '56px', note: '48px con --mn-density: -2' },
        { property: 'Por dentro de la fila', tokenOrAttr: 'padding-inline', value: '16px 24px', note: 'Y 12px entre el icono y el nombre' },
        { property: 'Icono', tokenOrAttr: '.mn-nav-drawer-item > svg', value: '24px' },
        { property: 'Título de un grupo', tokenOrAttr: 'summary', value: '48px' },
        { property: 'Al lado del contenido', tokenOrAttr: 'data-mn-breakpoint', value: '840px', note: 'Más estrecho, encima' },
      ],
      tokens: [
        { property: 'Panel', tokenOrAttr: '--mn-color-surface-container-low', value: 'color', note: 'Con una línea de 1px, --mn-color-outline-variant' },
        { property: 'Sección', tokenOrAttr: '--mn-color-on-surface-variant', value: 'color' },
        { property: 'Sección actual', tokenOrAttr: '--mn-color-secondary-container', value: 'color', note: 'Texto en --mn-color-on-secondary-container' },
        { property: 'Sombra del panel', tokenOrAttr: '--mn-elevation-1', value: 'sombra', note: 'Sobre la página. Sobre el contenido, --mn-elevation-3' },
        { property: 'Lo que queda debajo', tokenOrAttr: '--mn-color-scrim', value: '32%' },
      ],
      states: [
        { property: 'Cerrado', tokenOrAttr: '[data-mn-mode="over"]:not([data-mn-open])', value: 'display: none; inert' },
        { property: 'Abierto sobre la página', tokenOrAttr: 'dialog.mn-nav-drawer[open]', value: '373ms al entrar', note: 'Al salir, 121ms' },
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del texto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Por dentro de la fila' },
        { property: 'Sección que no se puede abrir', tokenOrAttr: '[aria-disabled="true"]', value: '38%' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'La sección actual toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por cada sección y por los títulos que se despliegan.' },
        { keys: 'Enter', action: 'Va a la sección.' },
        { keys: 'Enter / Espacio', action: 'En el título de un grupo, lo abre y lo cierra.' },
        { keys: 'Escape', action: 'Cierra el panel si cubre el contenido.' },
      ],
      focus: [
        'Al abrirse sobre el contenido, el foco va a la sección actual; en un <dialog>, a lo primero del panel. Al cerrarse, vuelve al botón.',
        'Cerrado, ni el tabulador ni un lector de pantalla entran en él.',
      ],
      aria: [
        { part: 'Panel', role: 'navigation', attributes: 'aria-label' },
        { part: 'Panel sobre la página', role: 'dialog', attributes: 'aria-label, closedby="any"' },
        { part: 'Sección actual', role: 'link', attributes: 'aria-current="page"' },
        { part: 'Botón que lo abre', role: 'button', attributes: 'commandfor, command', state: 'aria-expanded' },
      ],
      touchAndContrast: [
        'Cada fila mide 48px o más, también en la versión compacta.',
        'La sección actual se distingue por el fondo; con alto contraste, por el color de resalte del sistema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el panel aparece y desaparece sin deslizarse.',
      verified: [
        'El panel al lado del contenido y encima, a los dos lados y en los dos sentidos de escritura, en Chromium, Firefox y WebKit (scripts/browser-checks/layouts.ts).',
        'El panel, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Pon `aria-label` al panel: si la página tiene más de una navegación, así se distinguen.',
        'Un número al final de la fila se lee tal cual: «Mis archivos 24». Si no se entiende, escribe el nombre entero en el `aria-label` de la fila.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'nav-drawer',
    workbenchStory: 'nav-drawer',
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

      /** Marks the section you pick and shows its files. */
      const bindSections = (root: HTMLElement, picked?: () => void) =>
        on(root, 'click', (event) => {
          const row = (event.target as Element).closest<HTMLElement>('[data-ndr-go]');
          if (!row) return;
          all('[data-ndr-go]', root).forEach((other) => (other === row ? other.setAttribute('aria-current', 'page') : other.removeAttribute('aria-current')));
          all('[data-ndr-view]', root).forEach((view) => (view.hidden = view.dataset.ndrView !== row.dataset.ndrGo));
          picked?.();
        });

      type Mode = NonNullable<Parameters<typeof enhanceDrawerContainer>[1]>;
      /** Panel that opens with the menu button; over the files, it closes as soon as you pick. */
      const bindApp = (app: HTMLElement, options: () => Mode) => {
        const menu = one('[data-ndr-menu]', app)!;
        const over = () => app.getAttribute('data-mn-mode') === 'over';
        const start = () => enhanceDrawerContainer(app, { ...options(), onOpenChange: ({ open }) => menu.setAttribute('aria-expanded', String(open)) });
        let drawer = start();
        on(menu, 'click', () => drawer.toggle());
        bindSections(app, () => over() && drawer.close());
        disposers.push(() => drawer());
        return () => {
          drawer();
          drawer = start();
        };
      };

      // 1. The same panel, beside or over
      const app = one('#cmp-ndr-wrap');
      const frame = one('#cmp-ndr-window');
      if (app && frame) {
        const modes = all('#cmp-ndr-mode [data-m]');
        let mode: 'side' | 'over' = 'side';
        const restart = bindApp(app, () => ({ mode, open: true }));
        modes.forEach((button) =>
          on(button, 'click', () => {
            press(modes, button);
            mode = button.dataset.m as typeof mode;
            restart();
          }),
        );
        // Below this width the window shrinks as a picture would.
        const room = frame.parentElement!;
        const fit = () => {
          const width = Math.max(room.clientWidth, 540);
          frame.style.inlineSize = `${width}px`;
          frame.style.zoom = String(room.clientWidth / width);
        };
        fit();
        const observer = new ResizeObserver(fit);
        observer.observe(room);
        disposers.push(() => observer.disconnect());
      }

      // 2. What a panel can hold
      all('[data-ndr-alone]').forEach((alone) => bindSections(alone));

      // 3. Row height, with and without icons
      const heights = one('#cmp-ndr-heights');
      if (heights) {
        const icons = all('[data-ndr-icons]');
        icons.forEach((button) =>
          on(button, 'click', () => {
            press(icons, button);
            heights.toggleAttribute('data-ndr-bare', button.dataset.ndrIcons === 'off');
          }),
        );
      }

      // 4. Real modal panel over the whole page
      const phone = one('#cmp-ndr-phone');
      const modal = one<HTMLDialogElement>('#cmp-ndr-modal');
      if (phone && modal) {
        const page = phone.parentElement!;
        bindSections(page, () => modal.close());
        let opener: HTMLElement | null = null;
        all('[data-ndr-open]').forEach((button) =>
          on(button, 'click', () => {
            opener = button;
            modal.showModal();
            one('[aria-current="page"]', modal)?.focus();
          }),
        );
        on(modal, 'close', () => opener?.focus());
        disposers.push(() => modal.close());
      }

      // 5. Folders inside folders
      const tree = one('#cmp-nm-tree');
      if (tree) {
        disposers.push(
          enhanceTree(tree, {
            onChange: ({ item }) => {
              const chosen = item.dataset.ndrBranch;
              if (chosen) all('[data-ndr-branch-view]').forEach((view) => (view.hidden = view.dataset.ndrBranchView !== chosen));
            },
          }),
        );
        all('[data-ndr-tree]').forEach((button) =>
          on(button, 'click', () => all('[aria-expanded]', tree).forEach((branch) => branch.setAttribute('aria-expanded', String(button.dataset.ndrTree === 'open')))),
        );
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  /* ======================================================================== *
   * 2. TABS
   * ======================================================================== */
  {
    slug: 'tabs',
    title: 'Tabs',
    category: 'Navegación',
    icon: ICONS.nav,
    summary: 'Vistas del mismo nivel que se cambian con un toque, sin salir de la pantalla.',
    keywords: ['tabs', 'pestañas', 'primary', 'secondary', 'segmented', 'scrollable', 'anchor positioning', 'mn-tabs'],
    elements: ['mn-tabs'],
    cssModule: 'navigation.min.css',
    cardPreview: `<div aria-hidden="true" style="inline-size: min(252px, 100%)">${tabScreen(`${tripTabs(TRIP.slice(0, 3), { face: 'both' })}<div style="padding: 14px">${glyphRow(ICONS.flight, 'Madrid – Lisboa', 'Vie 14 may · 08:05', '', { tone: 'primary', round: true })}</div>`, { width: 252, height: 138, still: true })}</div>`,
    heroPreview: '',
    overview: {
      introLead:
        'Las pestañas reparten el contenido de una pantalla en vistas del mismo nivel y dejan pasar de una a otra con un toque.',
      introFigure: {
        preview: figurePhone(
          `<span class="mn-title-medium mn-emphasized" style="padding: 14px 16px 0">Viaje a Lisboa</span>
          ${tripTabs(TRIP.slice(0, 3), { face: 'both', at: 2 })}
          <div style="padding: 4px 16px 0">${fileTiles(LISBON.slice(0, 2), { height: 92, column: 110 })}</div>`,
          { padding: '0 0 14px', width: 288 },
        ),
        caption: 'La línea señala la pestaña abierta y se desliza hasta la siguiente.',
      },
      highlights: [
        'Primarias para las secciones de una pantalla y secundarias para dividir una de ellas.',
        'Segmentadas para cambiar de vista en poco espacio.',
        'Con texto, con icono o con los dos, y con insignia si hay algo nuevo.',
        'Si no caben todas, la fila se desplaza a un lado.',
      ],
      examples: [
        {
          id: 'cmp-tab-variants',
          title: 'Tipos',
          description: 'Toca las pestañas de cada tipo, o muévete entre ellas con las flechas del teclado.',
          preview: markedRow(
            [
              marked(1, slot(244, tabScreen(`${tripTabs([TRIP[3]!, TRIP[0]!, TRIP[2]!], { id: 'cmp-tab-t1', label: 'Secciones del viaje' })}${tripPanels('cmp-tab-t1', [['food', tripPanel('food')], ['flights', tripPanel('flights')], ['places', tripRows(LISBON.slice(0, 3))]])}`, { width: 244, height: 304, title: 'Viaje a Lisboa' }))),
              marked(2, slot(244, tabScreen(`${tripTabs(DAYS, { id: 'cmp-tab-t2', label: 'Días del viaje', variant: 'secondary' })}${tripPanels('cmp-tab-t2', DAY_PLANS)}`, { width: 244, height: 304, title: 'Plan' }))),
              marked(3, slot(244, tabScreen(`<div style="padding: 4px 6px 0">${tripTabs(PHOTO_SETS, { id: 'cmp-tab-t3', label: 'Fotos del viaje', variant: 'segmented', style: 'inline-size: 100%' })}</div>${tripPanels('cmp-tab-t3', [['all', photoGrid(['coastalSunset', 'coffeePour', 'forestTrail', 'concertStage'])], ['mine', photoGrid(['coffeePour', 'oceanWaves'])], ['group', photoGrid(['concertStage', 'forestTrail', 'artisanBread'])]])}`, { width: 244, height: 304, title: 'Fotos' }))),
            ],
            '24px 22px',
          ),
          code: `<!-- Primarias -->
<div class="mn-tabs" aria-label="Viaje">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="food">Comer</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="flights">Vuelos</button>
</div>
<div id="food" role="tabpanel">...</div>
<div id="flights" role="tabpanel" hidden>...</div>

<!-- Secundarias -->
<div class="mn-tabs" data-mn-variant="secondary" aria-label="Días">...</div>

<!-- Segmentadas -->
<div class="mn-tabs" data-mn-variant="segmented" aria-label="Fotos">...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
          legend: [
            { num: 1, label: 'Primarias', detail: '· las secciones de una pantalla' },
            { num: 2, label: 'Secundarias', detail: '· partes de una sección' },
            { num: 3, label: 'Segmentadas', detail: '· otra manera de ver lo mismo' },
          ],
        },
        {
          id: 'cmp-tab-primary',
          title: 'Dos niveles',
          description: 'Las primarias eligen la sección; dentro de Lugares, las secundarias filtran la lista.',
          preview: tabScreen(
            `${tripTabs(TRIP, { id: 'cmp-tab-top', label: 'Secciones', face: 'both', at: 2 })}
            <div class="doc-app-scroll">${tripPanels(
              'cmp-tab-top',
              [
                ['flights', tripPanel('flights')],
                ['stay', tripPanel('stay')],
                [
                  'places',
                  `${tripTabs([{ key: 'every', path: '', label: 'Todos' }, { key: 'next', path: '', label: 'Por ver' }, { key: 'seen', path: '', label: 'Vistos' }], { id: 'cmp-tab-sub', label: 'Lugares', variant: 'secondary' })}${tripPanels('cmp-tab-sub', [['every', fileTiles(LISBON, { height: 116 })], ['next', fileTiles(LISBON.slice(1), { height: 116 })], ['seen', fileTiles(LISBON.slice(0, 1), { height: 116 })]], 0, '20px')}`,
                ],
                ['food', tripPanel('food')],
              ],
              2,
              '20px',
            ).replace(/(id="cmp-tab-top-places"[^>]*style="padding: )20px/, '$10')}</div>`,
            { width: 640, height: 362, title: 'Viaje a Lisboa' },
          ),
          code: `<div class="mn-tabs" aria-label="Secciones">
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="flights">
    <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
    <span>Vuelos</span>
  </button>
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="places">...</button>
</div>

<div id="places" role="tabpanel">
  <div class="mn-tabs" data-mn-variant="secondary" aria-label="Lugares">
    <button type="button" class="mn-tab" aria-selected="true" aria-controls="all">Todos</button>
    <button type="button" class="mn-tab" aria-selected="false" aria-controls="next">Por ver</button>
  </div>
  <div id="all" role="tabpanel">...</div>
  <div id="next" role="tabpanel" hidden>...</div>
</div>`,
        },
        {
          id: 'cmp-tab-icons',
          title: 'Contenido',
          description: 'Solo texto, texto con icono o solo el icono, si se entiende sin ayuda.',
          preview: markedRow(
            [
              marked(1, slot(244, tabScreen(`${tripTabs(TRIP.slice(0, 3), { id: 'cmp-tab-c1', label: 'Pestañas con texto' })}${tripPanels('cmp-tab-c1', TRIP.slice(0, 3).map(({ key }) => [key, key === 'places' ? tripRows(LISBON.slice(0, 2)) : tripPanel(key, 60)] as const))}`, { width: 244, height: 212 }))),
              marked(2, slot(244, tabScreen(`${tripTabs(TRIP.slice(0, 3), { id: 'cmp-tab-c2', label: 'Pestañas con texto e icono', face: 'both' })}${tripPanels('cmp-tab-c2', TRIP.slice(0, 3).map(({ key }) => [key, key === 'places' ? tripRows(LISBON.slice(0, 2)) : tripPanel(key, 60)] as const))}`, { width: 244, height: 212 }))),
              marked(3, slot(244, tabScreen(`${tripTabs(TRIP.slice(0, 3), { id: 'cmp-tab-c3', label: 'Pestañas con icono', face: 'icon' })}${tripPanels('cmp-tab-c3', TRIP.slice(0, 3).map(({ key }) => [key, key === 'places' ? tripRows(LISBON.slice(0, 2)) : tripPanel(key, 60)] as const))}`, { width: 244, height: 212 }))),
            ],
            '24px 22px',
          ),
          code: `<!-- Texto e icono -->
<button type="button" class="mn-tab" aria-selected="true">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
  <span>Vuelos</span>
</button>

<!-- Solo icono: necesita un nombre -->
<button type="button" class="mn-tab" aria-selected="false" aria-label="Vuelos">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
</button>`,
          legend: [
            { num: 1, label: 'Texto', detail: '· lo más claro' },
            { num: 2, label: 'Texto e icono', detail: '· fácil de reconocer de un vistazo' },
            { num: 3, label: 'Icono', detail: '· donde falta sitio' },
          ],
        },
        {
          id: 'cmp-tab-badges',
          title: 'Insignias',
          description: 'Abre una pestaña con insignia: al entrar, desaparece.',
          preview: `<div id="cmp-tab-news">${markedRow(
            [
              marked(1, slot(364, tabScreen(`${tripTabs([TRIP[0]!, TRIP[2]!, TRIP[3]!], { id: 'cmp-tab-b1', label: 'Pestañas con número', badges: { places: ['4', 'Lugares, 4 nuevos'] } })}${tripPanels('cmp-tab-b1', [['flights', tripPanel('flights')], ['places', tripRows(LISBON.slice(0, 2))], ['food', tripRows([['artisanBread', 'Horno de Luz', 'Desayuno a las 9:00'], ['coffeePour', 'Café del patio', 'Junto a la casa']])]])}`, { width: 364, height: 212 }))),
              marked(2, slot(364, tabScreen(`${tripTabs([TRIP[0]!, TRIP[1]!, TRIP[2]!], { id: 'cmp-tab-b2', label: 'Pestañas con punto', face: 'both', badges: { stay: ['', 'Casa, hay cambios'] } })}${tripPanels('cmp-tab-b2', [['flights', tripPanel('flights')], ['stay', tripRows([['botanicalStudio', 'Casa con patio', 'Entrada a las 14:00', 'Nuevo']])], ['places', tripRows(LISBON.slice(0, 2))]])}`, { width: 364, height: 212 }))),
            ],
            '28px',
          )}</div>`,
          controls: `<div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-tab-again>${icon(ICONS.refresh, 18)}<span>Volver a mostrarlas</span></button></div>`,
          code: `<button type="button" class="mn-tab" aria-selected="false" aria-label="Lugares, 4 nuevos">
  <span>Lugares</span>
  <!-- Para un punto: data-mn-dot y sin texto -->
  <span class="mn-badge" aria-hidden="true">4</span>
</button>`,
          legend: [
            { num: 1, label: 'Número', detail: '· junto al texto' },
            { num: 2, label: 'Punto', detail: '· en la esquina del icono' },
          ],
        },
        {
          id: 'cmp-tab-scrollable',
          title: 'Desplazamiento',
          description: 'Arrastra la fila o usa las flechas del teclado: la pestaña que eliges siempre queda a la vista.',
          preview: tabScreen(
            `<div class="mn-tabs" data-mn-scrollable data-mn-manual data-tab-bar aria-label="Barrios" style="flex-shrink: 0">${DISTRICTS.map(([key, name], i) => `<button type="button" class="mn-tab" role="tab" aria-selected="${i === 0}" aria-controls="cmp-tab-d-${key}" tabindex="${i ? -1 : 0}"><span>${name}</span></button>`).join('')}</div>
            ${DISTRICTS.map(([key, name, photo, text], i) => `<div id="cmp-tab-d-${key}" role="tabpanel"${i ? ' hidden' : ''} style="padding: 20px"><div class="mn-stack" style="gap: 14px">${photoBlock(photo, 208, { radius: 20 })}<span class="mn-stack" style="gap: 2px"><span class="mn-title-large">${name}</span><span class="mn-body-medium mn-text-muted">${text}</span></span></div></div>`).join('')}`,
            { width: 560, height: 424, title: 'Barrios de Lisboa' },
          ),
          code: `<div class="mn-tabs" data-mn-scrollable aria-label="Barrios">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="alfama">Alfama</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="baixa">Baixa</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="chiado">Chiado</button>
  ...
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Etiquetas de una palabra',
          caption: 'Caben enteras y se comparan de un vistazo.',
          preview: tabScreen(`${tripTabs(TRIP.slice(0, 3))}<div style="padding: 16px">${tripPanel('flights')}</div>`, { width: 328, height: 236, title: 'Viaje a Lisboa', still: true }),
        },
        {
          kind: 'dont',
          title: 'Frases como etiqueta',
          caption: 'Se salen de la pantalla y esconden las pestañas que siguen.',
          preview: tabScreen(`${tripTabs([{ ...TRIP[0]!, label: 'Mis vuelos de ida y vuelta' }, { ...TRIP[1]!, label: 'Casa donde dormimos' }, { ...TRIP[2]!, label: 'Lugares que ver' }])}<div style="padding: 16px">${tripPanel('flights')}</div>`, { width: 328, height: 236, title: 'Viaje a Lisboa', still: true }),
        },
        {
          kind: 'do',
          title: 'Vistas del mismo nivel',
          caption: 'Se pueden abrir en cualquier orden y ninguna depende de otra.',
          preview: tabScreen(`${tripTabs(DAYS, { variant: 'secondary', at: 1 })}<div style="padding: 16px">${tripRows([['forestTrail', 'Bosque de Sintra', '9:30'], ['artisanBread', 'Comida en el pueblo', '14:00']])}</div>`, { width: 328, height: 236, title: 'Plan', still: true }),
        },
        {
          kind: 'dont',
          title: 'Pasos de un proceso',
          caption: 'Si van en orden, no son pestañas: usa pasos numerados.',
          preview: tabScreen(`${tripTabs([{ key: '1', path: '', label: '1. Fechas' }, { key: '2', path: '', label: '2. Datos' }, { key: '3', path: '', label: '3. Pago' }], { variant: 'secondary', at: 1 })}<div class="mn-stack" style="gap: 12px; padding: 16px">${amountRow('Vuelo de ida', '48,00\u00a0€')}${amountRow('Vuelo de vuelta', '52,00\u00a0€')}${amountRow('Total', '100,00\u00a0€', true)}</div>`, { width: 328, height: 236, title: 'Reservar', still: true }),
        },
        {
          kind: 'do',
          title: 'Deja asomar la siguiente',
          caption: 'Una etiqueta a medias dice que la fila sigue.',
          preview: tabScreen(`<div class="mn-tabs" role="presentation" style="flex-shrink: 0; overflow: hidden">${['Alfama', 'Baixa', 'Chiado', 'Belém'].map((name, i) => `<span class="mn-tab" aria-selected="${!i}" style="flex: 0 0 96px">${name}</span>`).join('')}</div><div style="padding: 16px">${photoBlock('coastalSunset', 112, { radius: 14 })}</div>`, { width: 328, height: 236, title: 'Barrios de Lisboa', still: true }),
        },
        {
          kind: 'caution',
          title: 'Cortar justo en el borde',
          caption: 'Si la fila encaja exacta, nadie sabe que hay más barrios.',
          preview: tabScreen(`<div class="mn-tabs" role="presentation" style="flex-shrink: 0; overflow: hidden">${['Alfama', 'Baixa', 'Chiado'].map((name, i) => `<span class="mn-tab" aria-selected="${!i}">${name}</span>`).join('')}</div><div style="padding: 16px">${photoBlock('coastalSunset', 112, { radius: 14 })}</div>`, { width: 328, height: 236, title: 'Barrios de Lisboa', still: true }),
        },
      ],
    },
    develop: {
      intro: 'Con las clases ya se ven bien. `<mn-tabs>` o `enhanceAll()` añaden el teclado y muestran el panel de cada una.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-tabs aria-label="Viaje">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="flights">Vuelos</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="places">Lugares</button>
</mn-tabs>

<div id="flights" role="tabpanel">...</div>
<div id="places" role="tabpanel" hidden>...</div>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-tabs" aria-label="Viaje">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="flights">Vuelos</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="places">Lugares</button>
</div>

<div id="flights" role="tabpanel">...</div>
<div id="places" role="tabpanel" hidden>...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceTabs } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-tabs')!;

const tabs = enhanceTabs(row, {
  onChange: ({ index, panel }) => console.log(index, panel?.id),
});
tabs.select(1);
tabs.getIndex(); // 1`,
        },
      ],
      examples: [
        {
          title: 'Guardar la pestaña en la dirección',
          description: 'Así se puede compartir la página con la pestaña ya abierta.',
          lang: 'TS',
          code: `import { enhanceTabs } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-tabs')!;

const tabs = enhanceTabs(row, {
  onChange: ({ panel }) => history.replaceState(null, '', '#' + panel!.id),
});

const names = Array.from(row.children, (tab) => '#' + tab.getAttribute('aria-controls'));
if (names.includes(location.hash)) tabs.select(names.indexOf(location.hash));`,
        },
        {
          title: 'Con icono y número',
          description: 'El icono va suelto dentro de la pestaña. Lo que quiere decir el número va en `aria-label`.',
          lang: 'HTML',
          code: `<button type="button" class="mn-tab" aria-selected="true" aria-controls="places"
        aria-label="Lugares, 4 nuevos">
  <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
  <span>Lugares</span>
  <span class="mn-badge" aria-hidden="true">4</span>
</button>`,
        },
        {
          title: 'Con flechas a los lados',
          description: 'Para quien usa ratón, mete en un `.mn-slide-group` la fila que no cabe.',
          lang: 'HTML',
          code: `<div class="mn-slide-group">
  <div class="mn-slide-group-track">
    <div class="mn-tabs" data-mn-scrollable aria-label="Barrios">
      <button type="button" class="mn-tab" aria-selected="true" aria-controls="alfama">Alfama</button>
      <button type="button" class="mn-tab" aria-selected="false" aria-controls="baixa">Baixa</button>
      ...
    </div>
  </div>
</div>`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-react';

export function Trip() {
  return (
    <Tabs defaultValue="flights">
      <TabList label="Viaje">
        <Tab value="flights">Vuelos</Tab>
        <Tab value="places">Lugares</Tab>
      </TabList>
      <TabPanel value="flights">...</TabPanel>
      <TabPanel value="places">...</TabPanel>
    </Tabs>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const part = ref('flights');
</script>

<template>
  <Tabs v-model="part">
    <TabList label="Viaje">
      <Tab value="flights">Vuelos</Tab>
      <Tab value="places">Lugares</Tab>
    </TabList>
    <TabPanel value="flights">...</TabPanel>
    <TabPanel value="places">...</TabPanel>
  </Tabs>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-tabs', type: 'clase', description: 'La fila. Necesita un `aria-label`.' },
        { name: 'data-mn-variant', type: '"primary" | "secondary" | "segmented"', defaultVal: '"primary"', description: 'En .mn-tabs. Las secciones de una pantalla, partes de una sección u otra manera de ver lo mismo.' },
        { name: 'data-mn-scrollable', type: 'booleano', description: 'En .mn-tabs. La fila se desliza cuando no caben todas.' },
        { name: 'data-mn-activation', type: '"automatic" | "manual"', defaultVal: '"automatic"', description: 'En .mn-tabs. Con `manual`, las flechas solo mueven el foco, y la pestaña se abre con Enter o Espacio. Va bien si los paneles tardan en cargar.' },
        { name: '.mn-tab', type: 'clase', description: 'Cada pestaña, en un <button>. Su <svg> va suelto dentro, antes del texto.' },
        { name: 'aria-selected', type: '"true" | "false"', description: 'En .mn-tab. La que empieza abierta.' },
        { name: 'aria-controls', type: 'id', description: 'En .mn-tab. El panel que se ve con ella. Los demás se ocultan.' },
        { name: 'aria-disabled', type: '"true"', description: 'En .mn-tab. Se ve apagada y no se puede abrir.' },
      ],
      jsApi: [
        { name: 'enhanceTabs(el, options?)', type: 'TabsHandle', description: 'Opciones: `activation` y `onChange`. Devuelve cómo quitarlo, con `getIndex()` y `select(index)`, que no avisa.' },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<TabsDetail>', description: 'Se ha abierto otra pestaña: `{ index, tab, panel }`.' },
      ],
      notes: [
        'Puedes añadir y quitar pestañas en cualquier momento.',
        'La línea se desliza donde el navegador admite CSS Anchor Positioning. En los demás, aparece bajo la pestaña nueva.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de las pestañas',
        caption: 'Primarias de 48px, o de 64px con icono; secundarias de 48px y segmentadas de 40px.',
        markup: `<svg viewBox="-16 -6 680 356" role="img" aria-label="Pestañas primarias, secundarias y segmentadas: fila, insignia, icono, texto, línea de la pestaña abierta, línea de la fila y pestaña segmentada">
          <!-- PRIMARY BAR (64px) -->
          <text x="116" y="20" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">PRIMARIAS</text>
          <rect x="116" y="74" width="448" height="64" rx="4" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <!-- Divider line inside bottom of container -->
          <line x1="116" y1="138" x2="564" y2="138" stroke="var(--mn-color-outline-variant)" stroke-width="1.4" />
          <!-- Tab 1 active: icon + badge + label + 3px rounded indicator -->
          <g transform="translate(179 83) scale(0.9)" fill="var(--mn-color-primary)"><path d="${ICONS.rocket}"/></g>
          <rect x="195" y="82" width="16" height="16" rx="8" fill="var(--mn-color-error)" />
          <text x="203" y="93.5" text-anchor="middle" fill="var(--mn-color-on-error)" font-family="var(--mn-font-plain)" font-size="9.5" font-weight="700">3</text>
          <text x="190" y="124" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="500">Vuelos</text>
          <path d="M171 138 A3 3 0 0 1 174 135 H206 A3 3 0 0 1 209 138 Z" fill="var(--mn-color-primary)" />
          <!-- Tab 2 inactive: icon dotted box + label -->
          <rect x="328" y="83" width="24" height="24" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1" stroke-dasharray="2 2" />
          <g transform="translate(330 85) scale(0.84)" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="2"><path d="${ICONS.home}"/></g>
          <text x="340" y="124" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12.5">Estancias</text>
          <!-- Tab 3 inactive: icon + label dotted box -->
          <g transform="translate(478 85) scale(0.84)" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="2"><path d="${ICONS.star}"/></g>
          <rect x="460" y="111" width="58" height="18" rx="3" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1" stroke-dasharray="2 2" />
          <text x="489" y="124" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12.5">Lugares</text>
          <!-- Primary 64px height bracket -->
          <line x1="576" y1="74" x2="576" y2="138" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="571" y1="74" x2="581" y2="74" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="571" y1="138" x2="581" y2="138" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <text x="588" y="110" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">64px</text>

          <!-- SECONDARY BAR (48px) -->
          <text x="116" y="200" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">SECUNDARIAS</text>
          <rect x="116" y="208" width="448" height="48" rx="4" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <line x1="116" y1="256" x2="564" y2="256" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <rect x="116" y="254" width="224" height="2" fill="var(--mn-color-primary)" />
          <text x="228" y="236" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="500">Resumen</text>
          <text x="452" y="236" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12.5">Especificaciones</text>
          <!-- Secondary 48px height bracket -->
          <line x1="576" y1="208" x2="576" y2="256" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="571" y1="208" x2="581" y2="208" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="571" y1="256" x2="581" y2="256" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <text x="588" y="236" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">48px</text>

          <!-- SEGMENTED PILL BAR (40px visual / 48px touch) -->
          <text x="180" y="282" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">SEGMENTADAS</text>
          <rect x="180" y="290" width="320" height="44" rx="22" fill="var(--mn-color-surface-container)" />
          <rect x="184" y="294" width="102" height="36" rx="18" fill="var(--mn-color-secondary-container)" />
          <text x="235" y="317" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="12" font-weight="500">Día</text>
          <text x="340" y="317" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Semana</text>
          <text x="444" y="317" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Mes</text>

          <!-- Clean orthogonal non-crossing callouts -->
          ${svgLeader(60, 106, 126, 106)}
          ${svgPin(48, 106, 1)}
          ${svgLeader(203, 54, 203, 82, true)}
          ${svgPin(203, 42, 2)}
          ${svgLeader(340, 54, 340, 83, true)}
          ${svgPin(340, 42, 3)}
          ${svgLeader(190, 154, 190, 138)}
          ${svgPin(190, 166, 5)}
          ${svgLeader(394, 154, 394, 138)}
          ${svgPin(394, 166, 6)}
          ${svgLeader(489, 154, 489, 129, true)}
          ${svgPin(489, 166, 4)}
          ${svgLeader(132, 312, 184, 312)}
          ${svgPin(120, 312, 7)}
        </svg>`,
        parts: [
          { num: 1, label: 'Fila', detail: '· 48px de alto, o 64px con icono y texto' },
          { num: 2, label: 'Insignia', detail: '· un punto de 6px o un número de 16px' },
          { num: 3, label: 'Icono', detail: '· 24px' },
          { num: 4, label: 'Texto', detail: '· title-small, en una línea' },
          { num: 5, label: 'Línea de la abierta', detail: '· 3px en las primarias y 2px en las secundarias' },
          { num: 6, label: 'Línea de la fila', detail: '· 1px' },
          { num: 7, label: 'Segmentada abierta', detail: '· una píldora de 40px' },
        ],
      },
      measurements: [
        { property: 'Primarias', tokenOrAttr: '.mn-tab', value: '48px', note: '64px con icono y texto; solo con icono, 48px' },
        { property: 'Secundarias', tokenOrAttr: 'data-mn-variant="secondary"', value: '48px' },
        { property: 'Segmentadas', tokenOrAttr: 'data-mn-variant="segmented"', value: '40px', note: 'Con 4px alrededor; se tocan en 48px' },
        { property: 'A los lados del texto', tokenOrAttr: 'padding-inline', value: '16px' },
        { property: 'Línea de las primarias', tokenOrAttr: '.mn-tabs::after', value: '3px', note: 'Tan ancha como el texto, y nunca menos de 24px' },
        { property: 'Línea de las secundarias', tokenOrAttr: '.mn-tabs::after', value: '2px', note: 'Tan ancha como la pestaña' },
        { property: 'Fila que se desliza', tokenOrAttr: 'data-mn-scrollable', value: '52px', note: 'Al principio; 16px en el móvil. Cada pestaña mide 90px o más' },
        { property: 'Insignia', tokenOrAttr: '.mn-badge', value: '4px', note: 'De separación con el texto' },
      ],
      tokens: [
        { property: 'Línea y primaria abierta', tokenOrAttr: '--mn-color-primary', value: 'color' },
        { property: 'Secundaria abierta', tokenOrAttr: '--mn-color-on-surface', value: 'color' },
        { property: 'Las demás', tokenOrAttr: '--mn-color-on-surface-variant', value: 'color' },
        { property: 'Fondo de las segmentadas', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Segmentada abierta', tokenOrAttr: '--mn-color-secondary-container', value: 'color', note: 'Texto en --mn-color-on-secondary-container' },
        { property: 'Línea de la fila', tokenOrAttr: '--mn-color-outline-variant', value: 'color' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color de su texto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Por dentro de la pestaña' },
        { property: 'Al cambiar de pestaña', tokenOrAttr: '--mn-motion-spatial-fast', value: '326ms', note: 'Lo que tarda la línea en llegar' },
        { property: 'Apagada', tokenOrAttr: '[aria-disabled="true"]', value: '38%' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'La línea y la segmentada abierta toman el de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Llega a la pestaña abierta y, desde ella, sale de la fila.' },
        { keys: '← / →', action: 'Abre la pestaña de al lado, también de derecha a izquierda.' },
        { keys: 'Inicio / Fin', action: 'Abre la primera o la última.' },
        { keys: 'Letras', action: 'Abre la que empieza por lo que escribes.' },
        { keys: 'Enter / Espacio', action: 'Con `data-mn-activation="manual"`, abre la que tiene el foco.' },
      ],
      focus: ['La pestaña que recibe el foco se desliza a la vista si estaba fuera.'],
      aria: [
        { part: 'Fila', role: 'tablist', attributes: 'aria-label' },
        { part: 'Pestaña', role: 'tab', attributes: 'aria-controls', state: 'aria-selected' },
        { part: 'Panel', role: 'tabpanel', attributes: 'aria-labelledby', state: 'hidden' },
      ],
      touchAndContrast: [
        'Todas se pueden tocar en 48px, también las segmentadas, que miden 40.',
        'La abierta se distingue por la línea o por la píldora, no solo por el color del texto.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la línea cambia de sitio sin deslizarse.',
      verified: [
        'Los papeles, el nombre de cada panel, las flechas, las letras y una sola parada del tabulador, en Chromium, Firefox y WebKit (scripts/browser-checks/controls.ts).',
        'Los tres tipos, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Pon `aria-label` a la fila, sobre todo si hay más de una en la misma pantalla.',
        'Cuando se desliza, deja una pestaña cortada en el borde: así se ve que hay más.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'tabs',
    workbenchStory: 'tabs',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      container.querySelectorAll<HTMLElement>('[data-tab-bar]').forEach((bar) => disposers.push(enhanceTabs(bar)));

      // Opening a tab reads what was waiting there; the button brings the badges back.
      const news = container.querySelector<HTMLElement>('#cmp-tab-news');
      const again = container.querySelector<HTMLElement>('[data-tab-again]');
      if (news && again) {
        const names = new Map(Array.from(news.querySelectorAll<HTMLElement>('.mn-tab:has(.mn-badge)'), (item) => [item, item.getAttribute('aria-label')!] as const));
        const show = (item: HTMLElement, on: boolean) => {
          item.querySelector<HTMLElement>('.mn-badge')!.hidden = !on;
          if (on) item.setAttribute('aria-label', names.get(item)!);
          else item.removeAttribute('aria-label');
        };
        const observer = new MutationObserver(() => names.forEach((_, item) => item.getAttribute('aria-selected') === 'true' && show(item, false)));
        observer.observe(news, { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
        const restore = () => {
          news.querySelectorAll<HTMLElement>('[data-tab-bar]').forEach((bar) => bar.querySelector<HTMLElement>('.mn-tab')!.click());
          // The observer runs first, so this has the last word.
          setTimeout(() => names.forEach((_, item) => show(item, true)));
        };
        again.addEventListener('click', restore);
        disposers.push(() => {
          observer.disconnect();
          again.removeEventListener('click', restore);
        });
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  /* ======================================================================== *
   * 3. NAVIGATION EXTRAS
   * ======================================================================== */
  {
    slug: 'navigation-extras',
    title: 'Breadcrumb y stepper',
    category: 'Navegación',
    icon: ICONS.chevronRight,
    summary: 'Rutas, pasos, árboles, páginas e índices para no perderse en sitios grandes.',
    keywords: [
      'breadcrumb',
      'stepper',
      'wizard',
      'pasos',
      'tree',
      'treeitem',
      'paginator',
      'paginacion',
      'toc',
      'tabla de contenidos',
      'table of contents',
      'scroll-spy',
      'intersectionobserver',
      'jerarquía',
      'enhanceStepper',
      'enhanceTree',
      'data-mn-error',
    ],
    cssModule: 'extras.min.css',
    cardPreview: `<div aria-hidden="true" style="inline-size: min(252px, 100%)">${siteCard(`<div class="mn-stack" style="gap: 6px; padding: 10px 14px 12px">${stillPath(['Recetas', 'Panes'])}${stepList(['', '', ''], { at: 1, still: true })}</div>`, 252)}</div>`,
    heroPreview: heroPhone(
      `<div class="mn-stack" style="gap: 14px; block-size: 100%"><span class="mn-title-large">Nueva receta</span><div style="flex: 1 1 auto; min-block-size: 0">${recipeWizard('cmp-nex-hero', { photo: 92 })}</div></div>`,
      { live: true, rise: true, width: 360, height: 400, padding: '12px 20px 20px' },
    ),
    overview: {
      introLead:
        'Cinco piezas para orientarse en sitios grandes: la ruta, los pasos, el árbol, las páginas y el índice.',
      introFigure: {
        preview: figurePhone(
          `${stillPath(['Recetas', 'Panes', 'Pan de campo'])}
          ${photoBlock('artisanBread', 128, { radius: 16 })}
          <span class="mn-title-large">Pan de campo</span>
          ${stepList(['Masa', 'Reposo', 'Horno'], { at: 1, still: true })}`,
          { padding: '16px 16px 18px', width: 336 },
        ),
        caption: 'La ruta dice dónde estás; los pasos, por dónde vas.',
      },
      highlights: [
        'La ruta deja volver a cualquier nivel anterior con un toque.',
        'Los pasos dicen qué has terminado, qué toca ahora y dónde hay un error.',
        'El árbol guarda grupos dentro de grupos y se recorre con las flechas.',
        'Las páginas reparten listas largas y el índice sigue la lectura.',
      ],
      examples: [
        {
          id: 'cmp-nex-breadcrumb',
          title: 'Ruta',
          description: 'Vuelve a cualquier nivel desde la ruta y entra en otra receta desde las fotos.',
          preview: `<div id="cmp-nex-path" style="display: grid; justify-items: center; inline-size: 100%">${siteCard(`<div style="padding: 14px 24px 24px; min-block-size: 330px">${recipePages(COOKBOOK)}</div>`, 600)}</div>`,
          code: `<nav aria-label="Ruta">
  <ol class="mn-breadcrumb">
    <li><a href="/">Recetas</a></li>
    <li><a href="/bebidas">Bebidas</a></li>
    <li><a href="/bebidas/calientes">Calientes</a></li>
    <li><span aria-current="page">Café de filtro</span></li>
  </ol>
</nav>`,
        },
        {
          id: 'cmp-nex-stepper',
          title: 'Pasos',
          description: 'Publica una receta. Si dejas el nombre vacío, el primer paso avisa del error.',
          preview: siteCard(`<div style="padding: 24px; block-size: 326px; box-sizing: border-box">${recipeWizard('cmp-nex-wizard', { photo: 120, wide: true })}</div>`, 600),
          controls: optionGroup('Pasos', 'data-nx-way', [['row', 'En fila'], ['column', 'En columna']]),
          code: `<!-- En columna: data-mn-orientation="vertical" -->
<ol class="mn-stepper" aria-label="Pasos para publicar">
  <!-- Hecho -->
  <li class="mn-step" data-mn-completed>
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">1</span>Datos
    </button>
  </li>
  <!-- El actual -->
  <li class="mn-step">
    <button type="button" class="mn-step-button" aria-current="step">
      <span class="mn-step-dot">2</span>Foto
    </button>
  </li>
  <!-- Con un error -->
  <li class="mn-step" data-mn-error>
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">!</span>Revisar
    </button>
  </li>
</ol>`,
        },
        {
          id: 'cmp-nex-tree',
          title: 'Árbol',
          description: 'Despliega los grupos y elige una receta, con el ratón o con las flechas del teclado.',
          preview: siteCard(
            `<div style="flex: 1 1 248px; padding: 16px 12px"><ul class="mn-tree" id="cmp-nex-tree-el" aria-label="Recetas por grupo">${COOKBOOK[4]!.map(recipeBranch).join('')}</ul></div>
            <div id="cmp-nex-tree-view" style="flex: 999 1 280px; min-inline-size: 0; min-block-size: 312px; margin-inline-start: -1px; padding: 22px 24px 24px; border-inline-start: 1px solid var(--mn-color-outline-variant)">${COOKBOOK[4]!.map((group) => recipePages(group, false)).join('')}</div>`,
            720,
            'flex-flow: row wrap',
          ),
          code: `<ul class="mn-tree" aria-label="Recetas por grupo">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row"><span class="mn-tree-chevron">...</span>Bebidas</div>
    <ul>
      <li class="mn-tree-item" aria-selected="true">
        <div class="mn-tree-row">Té matcha</div>
      </li>
    </ul>
  </li>
</ul>`,
        },
        {
          id: 'cmp-nex-paginator',
          title: 'Páginas',
          description: 'Pasa de página, salta a un número o cambia cuántas recetas se ven a la vez.',
          preview: siteCard(
            `<div id="cmp-nex-results">
              <span class="mn-title-large" style="display: block; padding: 20px 24px 12px">Todas las recetas</span>
              <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(232px, 100%), 1fr)); align-content: start; gap: 14px 24px; min-block-size: 154px; padding: 4px 24px 18px">${DISHES.map(([title, time, path], i) => `<div data-nx-row${i < 6 ? '' : ' hidden'}>${glyphRow(path, title, time, '', { tone: path === ICONS.cafe ? 'tertiary' : 'secondary' })}</div>`).join('')}</div>
              <nav class="mn-paginator" id="cmp-nex-pages" aria-label="Páginas de recetas" data-mn-count="${DISHES.length}" data-mn-page-size="6" data-mn-page-sizes="4 6 12" data-mn-numbers style="justify-content: space-between; gap: 8px 16px; padding: 10px 16px 12px 24px; border-block-start: 1px solid var(--mn-color-outline-variant)"></nav>
            </div>`,
            600,
          ),
          code: `<nav class="mn-paginator" aria-label="Páginas de recetas" data-mn-count="12"
     data-mn-page-size="6" data-mn-page-sizes="4 6 12" data-mn-numbers></nav>`,
        },
        {
          id: 'cmp-nex-toc',
          title: 'Índice',
          description: 'Desplaza la receta y el índice marca la parte que lees; tócalo para saltar a otra.',
          preview: siteCard(
            `<nav aria-label="En esta receta" style="flex: 1 1 184px; padding: 20px 12px"><span class="mn-title-small" style="display: block; padding: 0 16px 8px; color: var(--mn-color-on-surface-variant)">En esta receta</span><div class="mn-list" style="background: none; padding: 0">${PARTS.map(([key, title], i) => `<button type="button" class="mn-list-item" data-nx-part="${key}"${i ? '' : ' data-mn-selected aria-current="location"'} style="min-block-size: 44px"><span class="mn-list-item-body"><span class="mn-list-item-headline">${title}</span></span></button>`).join('')}</div></nav>
            <div id="cmp-nex-article" tabindex="0" role="region" aria-label="Pan de campo" style="position: relative; flex: 999 1 320px; min-inline-size: 0; block-size: 348px; overflow-y: auto; padding: 24px; box-sizing: border-box; scrollbar-width: thin"><div class="mn-stack" style="gap: 24px">${photoBlock('artisanBread', 148, { radius: 18 })}${PARTS.map(([key, title, text]) => `<div data-nx-text="${key}" class="mn-stack" style="gap: 6px"><span class="mn-title-large">${title}</span><p class="mn-body-large mn-text-muted" style="margin: 0">${text}</p></div>`).join('')}</div></div>`,
            720,
            'flex-flow: row wrap',
          ),
          code: `<nav aria-label="En esta receta">
  <div class="mn-list">
    <a class="mn-list-item" href="#ingredientes" aria-current="location" data-mn-selected>Ingredientes</a>
    <a class="mn-list-item" href="#masa">La masa</a>
  </div>
</nav>

<script type="module">
  const links = document.querySelectorAll('.mn-list-item');

  const reading = new IntersectionObserver((entries) => {
    const part = entries.find((entry) => entry.isIntersecting);
    if (!part) return;
    for (const link of links) {
      const isHere = link.hash === '#' + part.target.id;
      link.toggleAttribute('data-mn-selected', isHere);
      if (isHere) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('h2[id]').forEach((title) => reading.observe(title));
</script>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Rutas que caben en una línea',
          caption: 'Con tres o cuatro niveles se lee de un vistazo dónde estás.',
          preview: siteScreen(stillPath(['Recetas', 'Panes', 'Pan de campo']), `${photoBlock('artisanBread', 120, { radius: 14 })}<span class="mn-title-medium mn-emphasized">Pan de campo</span>`),
        },
        {
          kind: 'dont',
          title: 'Rutas con demasiados niveles',
          caption: 'Se parten en varias líneas y empujan el contenido hacia abajo.',
          preview: siteScreen(stillPath(['Inicio', 'Cocina', 'Recetas', 'Panes', 'Masa madre', 'Pan de campo']), `${photoBlock('artisanBread', 120, { radius: 14 })}<span class="mn-title-medium mn-emphasized">Pan de campo</span>`),
        },
        {
          kind: 'do',
          title: 'Señala el paso que falla',
          caption: 'El error se ve en el paso y también junto al campo que hay que corregir.',
          preview: siteScreen(stepList(['Datos', 'Foto', 'Revisar'], { at: 0, failed: 0, still: true }), `<span class="mn-title-medium mn-emphasized">¿Qué has cocinado?</span>${stillField('Nombre', '', 'Escribe un nombre para seguir', true)}`),
        },
        {
          kind: 'dont',
          title: 'Seguir con un error atrás',
          caption: 'Quien publica llega al final y no sabe qué tiene que arreglar.',
          preview: siteScreen(stepList(['Datos', 'Foto', 'Revisar'], { at: 2, failed: 0, still: true }), `<span class="mn-title-medium mn-emphasized">Todo listo</span>${mediaRow('artisanBread', 'Sin nombre', 'De Elena Gil', '', { size: 72 })}`),
        },
        {
          kind: 'do',
          title: 'De tres a cinco pasos',
          caption: 'Se ve el camino entero antes de empezar.',
          preview: siteScreen(stepList(['Masa', 'Reposo', 'Horno'], { at: 1, still: true }), `${photoBlock('artisanBread', 96, { radius: 14 })}<span class="mn-title-medium mn-emphasized">Una noche en la nevera</span>`),
        },
        {
          kind: 'caution',
          title: 'Un paso para cada cosa',
          caption: 'Si no caben en la fila, junta los que se hacen a la vez.',
          preview: siteScreen(stepList(['Pesar', 'Mezclar', 'Doblar', 'Formar', 'Hornear'], { at: 2, still: true }), `${photoBlock('artisanBread', 96, { radius: 14 })}<span class="mn-title-medium mn-emphasized">Dobla la masa</span>`),
        },
      ],
    },
    develop: {
      intro:
        'La ruta y el índice son solo CSS. Los pasos, el árbol y las páginas funcionan con `enhanceAll()`.',
      usageTabs: [
        {
          label: 'Ruta',
          lang: 'HTML',
          code: `<nav aria-label="Ruta">
  <ol class="mn-breadcrumb">
    <li><a href="/">Recetas</a></li>
    <li><a href="/breads">Panes</a></li>
    <li><span aria-current="page">Pan de campo</span></li>
  </ol>
</nav>`,
        },
        {
          label: 'Pasos',
          lang: 'HTML',
          code: `<ol class="mn-stepper" aria-label="Pasos para publicar">
  <li class="mn-step">
    <button type="button" class="mn-step-button" aria-current="step">
      <span class="mn-step-dot">1</span>Datos
    </button>
  </li>
  <li class="mn-step">
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">2</span>Foto
    </button>
  </li>
</ol>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Árbol',
          lang: 'HTML',
          code: `<ul class="mn-tree" aria-label="Recetas por grupo">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row">
      <span class="mn-tree-chevron"><svg viewBox="0 0 24 24" aria-hidden="true">...</svg></span>
      Panes
    </div>
    <ul>
      <li class="mn-tree-item" data-mn-value="bread" aria-selected="true">
        <div class="mn-tree-row">Pan de campo</div>
      </li>
    </ul>
  </li>
</ul>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Páginas',
          lang: 'HTML',
          code: `<nav class="mn-paginator" aria-label="Páginas de recetas"
     data-mn-count="24" data-mn-page-size="6" data-mn-numbers></nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhancePaginator, enhanceStepper, enhanceTree } from '@moni-labs/ui';

const [stepper, tree, pages] = ['.mn-stepper', '.mn-tree', '.mn-paginator'].map(
  (selector) => document.querySelector<HTMLElement>(selector)!,
);

const steps = enhanceStepper(stepper!, {
  onChange: ({ index }) => console.log(index),
});
steps.select(1);
steps.getIndex(); // 1

const recipes = enhanceTree(tree!, {
  onChange: ({ value }) => console.log(value),
});
recipes.setValue('bread');
recipes.getValue(); // 'bread'

const paging = enhancePaginator(pages!, {
  count: 24,
  pageSize: 6,
  onChange: ({ page }) => console.log(page),
});
paging.setState({ page: 2 });
paging.getState(); // { page: 2, pageSize: 6, count: 24 }`,
        },
      ],
      examples: [
        {
          title: 'No dejar pasar con un error',
          description: 'El paso se marca con `data-mn-error`, y `select()` devuelve a él.',
          lang: 'TS',
          code: `import { enhanceStepper } from '@moni-labs/ui';

const stepper = document.querySelector<HTMLElement>('.mn-stepper')!;
const nameInput = document.querySelector<HTMLInputElement>('#recipe-name')!;

const steps = enhanceStepper(stepper, {
  onChange: ({ index }) => {
    const isMissing = index > 0 && !nameInput.value;
    stepper.children[0]!.toggleAttribute('data-mn-error', isMissing);
    if (isMissing) steps.select(0);
  },
});`,
        },
        {
          title: 'Un árbol de enlaces',
          description: 'Toda la fila lleva a la página. Al final de una fila puede ir un número o un botón.',
          lang: 'HTML',
          code: `<ul class="mn-tree" aria-label="Documentación">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row">
      <span class="mn-tree-chevron"><svg viewBox="0 0 24 24" aria-hidden="true">...</svg></span>
      Guías
      <span class="mn-tree-trailing">2</span>
    </div>
    <ul>
      <li class="mn-tree-item" aria-selected="true">
        <div class="mn-tree-row"><a href="/start">Primeros pasos</a></div>
      </li>
      <li class="mn-tree-item">
        <div class="mn-tree-row"><a href="/themes">Temas</a></div>
      </li>
    </ul>
  </li>
</ul>`,
        },
        {
          title: 'Una rama que se carga al abrirla',
          description: 'Basta con que su elemento lleve `aria-expanded="false"`. Lo que llega después también entra en el árbol.',
          lang: 'TS',
          code: `import { enhanceTree } from '@moni-labs/ui';

const tree = document.querySelector<HTMLElement>('.mn-tree')!;

enhanceTree(tree, {
  onOpenChange: async ({ item, value, open }) => {
    if (!open || item.querySelector('ul')) return;
    const branch = document.createElement('ul');
    item.append(branch);
    branch.append(...(await loadItems(value)));
  },
});`,
        },
        {
          title: 'Páginas que vienen de un servidor',
          description: '`setState()` cambia el total, o cualquier otro dato, sin que salte `change`.',
          lang: 'TS',
          code: `import { enhancePaginator } from '@moni-labs/ui';

const nav = document.querySelector<HTMLElement>('.mn-paginator')!;

const paging = enhancePaginator(nav, {
  pageSize: 6,
  onChange: ({ page }) => showPage(page),
});

async function showPage(page: number) {
  const { recipes, total } = await loadRecipes(page);
  drawRecipes(recipes);
  paging.setState({ count: total });
}

showPage(1);`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Breadcrumb, BreadcrumbItem, Paginator, Stepper, Tree, TreeItem } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Recipes() {
  const [step, setStep] = useState(0);
  const [recipe, setRecipe] = useState('bread');
  const [page, setPage] = useState(1);

  return (
    <>
      <Breadcrumb label="Ruta">
        <BreadcrumbItem href="/">Recetas</BreadcrumbItem>
        <BreadcrumbItem>Panes</BreadcrumbItem>
      </Breadcrumb>

      <Stepper
        label="Pasos para publicar"
        steps={['Datos', 'Foto', 'Revisar']}
        current={step}
        onChange={(event) => setStep(event.detail.index)}
      />

      <Tree
        label="Recetas por grupo"
        value={recipe}
        onChange={(event) => setRecipe(event.detail.value)}
      >
        <TreeItem label="Panes" open>
          <TreeItem label="Pan de campo" value="bread" />
        </TreeItem>
      </Tree>

      <Paginator
        label="Páginas de recetas"
        count={24}
        page={page}
        pageSize={6}
        onChange={(event) => setPage(event.detail.page)}
      />
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Breadcrumb, BreadcrumbItem, Paginator, Stepper, Tree, TreeItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const step = ref(0);
const recipe = ref('bread');
const page = ref(1);
</script>

<template>
  <Breadcrumb label="Ruta">
    <BreadcrumbItem href="/">Recetas</BreadcrumbItem>
    <BreadcrumbItem>Panes</BreadcrumbItem>
  </Breadcrumb>

  <Stepper
    label="Pasos para publicar"
    :steps="['Datos', 'Foto', 'Revisar']"
    :current="step"
    @change="step = $event.detail.index"
  />

  <Tree v-model="recipe" label="Recetas por grupo">
    <TreeItem label="Panes" open>
      <TreeItem label="Pan de campo" value="bread" />
    </TreeItem>
  </Tree>

  <Paginator v-model="page" label="Páginas de recetas" :count="24" :page-size="6" />
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-breadcrumb', type: 'clase', description: 'La ruta: una lista de enlaces dentro de un <nav>. El último nivel es un <span> con `aria-current="page"`.' },
        { name: '.mn-stepper', type: 'clase', description: 'La lista de pasos. Necesita un `aria-label`.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: 'En .mn-stepper. En fila o en columna.' },
        { name: '.mn-step', type: 'clase', description: 'Cada paso. Dentro va su .mn-step-button, con el número en un .mn-step-dot.' },
        { name: 'aria-current', type: '"step"', description: 'En .mn-step-button. El paso en el que se empieza.' },
        { name: 'data-mn-completed', type: 'booleano', description: 'En .mn-step. Un paso hecho. La función lo pone en los que van antes del actual.' },
        { name: 'data-mn-error', type: 'booleano', description: 'En .mn-step. Algo falla en ese paso. Lo pone y lo quita tu página.' },
        { name: '.mn-tree', type: 'clase', description: 'El árbol. Necesita un `aria-label`.' },
        { name: '.mn-tree-item', type: 'clase', description: 'Cada elemento, con su .mn-tree-row. Los de su rama van en un <ul>, después de la fila.' },
        { name: 'aria-expanded', type: '"true" | "false"', defaultVal: '"false"', description: 'En .mn-tree-item. Su rama está abierta o cerrada.' },
        { name: 'aria-selected', type: '"true" | "false"', description: 'En .mn-tree-item. El elegido.' },
        { name: 'data-mn-value', type: 'texto', defaultVal: 'su texto', description: 'En .mn-tree-item. El valor que llega en los eventos.' },
        { name: '.mn-tree-chevron / .mn-tree-trailing', type: 'clase', description: 'En .mn-tree-row. La flecha que abre la rama, y lo que va al final de la fila.' },
        { name: 'aria-disabled', type: '"true"', description: 'En .mn-step-button y en .mn-tree-item. Se ve apagado y no responde.' },
        { name: '.mn-paginator', type: 'clase', description: 'Las páginas. Sus botones se dibujan solos.' },
        { name: 'data-mn-count', type: 'número', description: 'En .mn-paginator. Cuántas cosas hay en total. Con él, `enhanceAll()` lo pone en marcha.' },
        { name: 'data-mn-page / data-mn-page-size', type: 'número', defaultVal: '1 / 10', description: 'En .mn-paginator. La página que se ve y cuántas cosas caben en ella.' },
        { name: 'data-mn-page-sizes', type: 'lista', description: 'En .mn-paginator. Tamaños de página para elegir: `"10 25 50"`.' },
        { name: 'data-mn-numbers', type: 'booleano', description: 'En .mn-paginator. Añade los números, para saltar a una página. En un móvil no caben, y no salen.' },
      ],
      jsApi: [
        { name: 'enhanceStepper(el, options?)', type: 'StepperHandle', description: 'Opciones: `onChange`. Devuelve cómo quitarlo, con `getIndex()` y `select(index)`, que no avisa.' },
        { name: 'enhanceTree(el, options?)', type: 'TreeHandle', description: 'Opciones: `onChange` y `onOpenChange`. Devuelve cómo quitarlo, con `getValue()` y `setValue(value)`.' },
        { name: 'enhancePaginator(el, options?)', type: 'PaginatorHandle', description: 'Opciones: `page`, `pageSize`, `count`, `pageSizes`, `numbers` y `onChange`. Devuelve cómo quitarlo, con `getState()` y `setState(state)`.' },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<StepperDetail>', description: 'En los pasos. Se ha elegido otro: `{ index }`.' },
        { name: 'change', type: 'CustomEvent<TreeDetail>', description: 'En el árbol. Se ha elegido otro elemento: `{ item, value, label }`.' },
        { name: 'openchange', type: 'CustomEvent<TreeOpenDetail>', description: 'En el árbol. Una rama se ha abierto o cerrado: `{ item, value, label, open }`. No sube por la página.' },
        { name: 'change', type: 'CustomEvent<PaginatorDetail>', description: 'En las páginas. Se ha elegido otra página u otro tamaño: `{ page, pageSize, count, pageCount }`.' },
      ],
      notes: [
        'Pulsar una fila del árbol la elige y abre su rama; la flecha solo la abre. Un botón dentro de la fila hace lo suyo.',
        'Puedes añadir y quitar elementos del árbol en cualquier momento.',
        'El índice es una lista normal: marca la parte que se lee con `data-mn-selected` y `aria-current="location"`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de la ruta, los pasos, el árbol y las páginas',
        caption: 'Los enlaces de la ruta se tocan en 48×48px, los puntos miden 28px y las filas del árbol, 44px.',
        markup: `<svg viewBox="4 2 680 316" role="img" aria-label="Ruta con enlaces, pasos con el segundo como actual, árbol con una fila elegida y páginas con sus números y sus flechas">
          <!-- TOP LEFT: BREADCRUMB -->
          <text x="84" y="28" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">RUTA</text>
          <rect x="84" y="38" width="234" height="44" rx="14" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <rect x="92" y="42" width="52" height="36" rx="8" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.1" stroke-dasharray="3 2.5" opacity="0.8" />
          <text x="118" y="64" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Inicio</text>
          <text x="154" y="64" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" opacity="0.45" font-family="var(--mn-font-plain)" font-size="12">/</text>
          <text x="184" y="64" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Recetas</text>
          <text x="214" y="64" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" opacity="0.45" font-family="var(--mn-font-plain)" font-size="12">/</text>
          <text x="260" y="64" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="12" font-weight="700">Panes</text>

          <!-- TOP RIGHT: STEPPER -->
          <text x="372" y="28" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">PASOS</text>
          <rect x="372" y="38" width="244" height="44" rx="14" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <!-- Step 1 completed -->
          <circle cx="408" cy="60" r="14" fill="var(--mn-color-primary-container)" />
          <g transform="translate(401 53) scale(0.58)" fill="var(--mn-color-on-primary-container)"><path d="${ICONS.check}"/></g>
          <line x1="426" y1="60" x2="472" y2="60" stroke="var(--mn-color-primary)" stroke-width="2.2" />
          <!-- Step 2 active (8px radius morph) -->
          <rect x="478" y="46" width="28" height="28" rx="8" fill="var(--mn-color-primary)" />
          <text x="492" y="64" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="700">2</text>
          <line x1="512" y1="60" x2="558" y2="60" stroke="var(--mn-color-outline-variant)" stroke-width="2" />
          <!-- Step 3 upcoming -->
          <circle cx="578" cy="60" r="14" fill="var(--mn-color-surface-container-highest)" />
          <text x="578" y="64" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="600">3</text>

          <!-- BOTTOM LEFT: TREE VIEW -->
          <text x="84" y="130" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">ÁRBOL</text>
          <rect x="84" y="140" width="278" height="128" rx="16" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <g transform="translate(100 156) scale(0.68)" fill="var(--mn-color-on-surface-variant)"><path d="${ICONS.chevronDown}"/></g>
          <text x="122" y="168" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="600">Panes</text>
          <!-- 1px indent guide -->
          <line x1="112" y1="178" x2="112" y2="252" stroke="var(--mn-color-outline-variant)" stroke-width="1.4" />
          <!-- Selected row -->
          <rect x="128" y="182" width="218" height="32" rx="10" fill="var(--mn-color-secondary-container)" />
          <text x="142" y="202" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="12" font-weight="600">Pan de campo</text>
          <!-- Second child row -->
          <text x="142" y="240" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Pan de higos</text>

          <!-- BOTTOM RIGHT: PAGINATOR -->
          <text x="394" y="130" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">PÁGINAS</text>
          <rect x="394" y="140" width="222" height="128" rx="16" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
          <rect x="410" y="158" width="190" height="22" rx="8" fill="var(--mn-color-surface-container-low)" />
          <rect x="410" y="186" width="150" height="22" rx="8" fill="var(--mn-color-surface-container-low)" />
          <line x1="406" y1="220" x2="604" y2="220" stroke="var(--mn-color-outline-variant)" stroke-width="1" />
          <text x="414" y="246" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">1–6 de 24</text>
          <g transform="translate(490 232) scale(0.84)" fill="var(--mn-color-on-surface-variant)" opacity="0.38"><path d="${ICONS.chevronLeft}"/></g>
          <rect x="516" y="229" width="26" height="26" rx="13" fill="var(--mn-color-secondary-container)" />
          <text x="529" y="246" text-anchor="middle" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="11" font-weight="700">1</text>
          <text x="555" y="246" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="11">2</text>
          <text x="575" y="246" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="11">3</text>
          <g transform="translate(586 232) scale(0.84)" fill="var(--mn-color-on-surface-variant)"><path d="${ICONS.chevronRight}"/></g>

          <!-- Clean orthogonal non-crossing callouts -->
          ${svgLeader(46, 60, 92, 60)}
          ${svgPin(34, 60, 1)}
          ${svgLeader(492, 98, 492, 74)}
          ${svgPin(492, 108, 2)}
          ${svgLeader(46, 214, 112, 214)}
          ${svgPin(34, 214, 3)}
          ${svgLeader(236, 282, 236, 214)}
          ${svgPin(236, 290, 4)}
          ${svgLeader(642, 242, 604, 242)}
          ${svgPin(654, 242, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Enlace de la ruta', detail: '· se toca en 48×48px' },
          { num: 2, label: 'Punto del paso', detail: '· 28×28px; el actual tiene esquinas de 8px' },
          { num: 3, label: 'Nivel del árbol', detail: '· 24px hacia dentro, con una línea de 1px' },
          { num: 4, label: 'Fila del árbol', detail: '· 44px de alto, y 48px para tocarla' },
          { num: 5, label: 'Páginas', detail: '· lo que se ve, las flechas y los números' },
        ],
      },
      measurements: [
        { property: 'Enlace de la ruta', tokenOrAttr: '.mn-breadcrumb a', value: '48×48px', note: 'O más, según su texto. Entre uno y otro va una «/»' },
        { property: 'Punto del paso', tokenOrAttr: '.mn-step-dot', value: '28×28px', note: '24px si los pasos tienen menos de 480px' },
        { property: 'Botón del paso', tokenOrAttr: '.mn-step-button', value: '48px', note: 'De alto' },
        { property: 'Línea entre pasos', tokenOrAttr: '.mn-step::after', value: '2px', note: 'Llena el hueco; en columna mide 20px' },
        { property: 'Fila del árbol', tokenOrAttr: '.mn-tree-row', value: '44px', note: 'Con `--mn-density`, hasta 40px. Se toca en 48px' },
        { property: 'Nivel del árbol', tokenOrAttr: '.mn-tree ul', value: '24px' },
        { property: 'Páginas', tokenOrAttr: '.mn-paginator', value: '8px 16px', note: 'Alrededor, con 16px entre sus partes' },
        { property: 'Botones de las páginas', tokenOrAttr: '.mn-paginator-controls', value: '40×40px', note: 'Con 4px entre uno y otro; se tocan en 48px' },
      ],
      tokens: [
        { property: 'Paso actual', tokenOrAttr: '--mn-color-primary', value: 'color', note: 'Su número, en --mn-color-on-primary' },
        { property: 'Paso hecho', tokenOrAttr: '--mn-color-primary-container', value: 'color', note: 'Su número, en --mn-color-on-primary-container' },
        { property: 'Paso con un error', tokenOrAttr: '--mn-color-error', value: 'color', note: 'Su número, en --mn-color-on-error' },
        { property: 'Fila elegida', tokenOrAttr: '--mn-color-secondary-container', value: 'color', note: 'Texto en --mn-color-on-secondary-container' },
        { property: 'Línea del árbol', tokenOrAttr: '--mn-color-outline-variant', value: 'color' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%', note: 'De --mn-color-on-surface' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Por dentro en las filas del árbol; por fuera en lo demás' },
        { property: 'Al abrir una rama', tokenOrAttr: '--mn-motion-spatial-fast', value: '326ms', note: 'Lo que tarda la flecha en girar' },
        { property: 'Apagado', tokenOrAttr: '[aria-disabled="true"]', value: '38%' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Lo actual y lo elegido toman el de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Los pasos y el árbol son una sola parada cada uno. La ruta y las páginas se recorren enlace a enlace y botón a botón.' },
        { keys: '← / →', action: 'En los pasos, va de uno a otro. En el árbol, → abre la rama o entra en ella, y ← la cierra o vuelve al elemento de arriba.' },
        { keys: '↑ / ↓', action: 'En el árbol, va de fila en fila. En los pasos en columna, de uno a otro.' },
        { keys: 'Inicio / Fin', action: 'Va al primero o al último.' },
        { keys: 'Letras', action: 'En el árbol, va al que empieza por lo que escribes.' },
        { keys: '*', action: 'En el árbol, abre todas las ramas de ese nivel.' },
        { keys: 'Enter / Espacio', action: 'Elige el paso o el elemento. Si la fila lleva un enlace, lo sigue.' },
      ],
      focus: [
        'Al llegar a la última página, la flecha se apaga sin perder el foco.',
      ],
      aria: [
        { part: 'Ruta', role: 'navigation, list', attributes: 'aria-label', state: 'aria-current="page" en el último nivel' },
        { part: 'Pasos', role: 'list', attributes: 'aria-label', state: 'aria-current="step", y «Completado» o «Tiene un error»' },
        { part: 'Árbol', role: 'tree, treeitem, group', attributes: 'aria-label, aria-labelledby', state: 'aria-expanded, aria-selected, aria-disabled' },
        { part: 'Páginas', role: 'navigation', attributes: 'aria-label', state: 'aria-current="page" en el número; lo que se ve se lee al cambiar' },
      ],
      touchAndContrast: [
        'Los enlaces de la ruta, los pasos, las filas del árbol y los botones de las páginas se tocan en 48px, también con la densidad más baja.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la flecha del árbol y el punto de los pasos cambian sin animación.',
      verified: [
        'Las teclas de los pasos, y las teclas, los nombres y las ramas que llegan después en el árbol, en Chromium, Firefox y WebKit (scripts/browser-checks/controls.ts y data.ts).',
        'Los pasos, el árbol y las páginas, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Al cambiar de paso, lleva el foco al título del panel nuevo o al campo que hay que corregir.',
        'Da a cada <nav> su propio `aria-label`, para que se distingan.',
      ],
    },
    knownIssues: ['Una ruta que no cabe pasa a la línea siguiente: no se acorta sola con puntos suspensivos.'],
    captureSpecimen: 'stepper',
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

      // 1. Wizards: hero and showcase
      all('[data-nx-wizard]').forEach((wizard) => {
        const stepper = one('.mn-stepper', wizard)!;
        const steps = all('.mn-step', stepper);
        const panels = all('[data-nx-step]', wizard);
        const name = one<HTMLInputElement>('.mn-field-input', wizard)!;
        const field = one('.mn-field', wizard)!;
        const back = one<HTMLButtonElement>('[data-nx-back]', wizard)!;
        const next = one<HTMLButtonElement>('[data-nx-next]', wizard)!;
        let at = 0;
        const missing = () => !name.value.trim();
        const paint = (failed = false) => {
          field.toggleAttribute('data-mn-error', failed);
          name.setAttribute('aria-invalid', String(failed));
          all('[data-nx-note]', field).forEach((note) => (note.hidden = (note.dataset.nxNote === 'empty') !== failed));
          steps.forEach((step, i) => {
            step.toggleAttribute('data-mn-error', failed && i === 0);
            one('.mn-step-dot', step)!.innerHTML = failed && i === 0 ? '!' : i < at ? icon(ICONS.check, 16) : String(i + 1);
          });
          process.select(at);
          panels.forEach((panel, i) => (panel.hidden = i !== at));
          one('[data-nx-title]', wizard)!.textContent = name.value.trim();
          back.disabled = at === 0 || at === 3;
          const say = at === 3 ? 'again' : at === 2 ? 'end' : 'go';
          all('[data-nx-say]', next).forEach((label) => (label.hidden = label.dataset.nxSay !== say));
        };
        /** Nobody gets past the first step without a name. */
        const go = (to: number) => {
          const stop = to > 0 && missing();
          at = stop ? 0 : to;
          paint(stop);
          if (stop) name.focus();
        };
        const process = enhanceStepper(stepper, { onChange: ({ index }) => go(index) });
        disposers.push(process);
        on(back, 'click', () => go(at - 1));
        on(next, 'click', () => go(at === 3 ? 0 : at + 1));
        on(name, 'input', () => paint(false));
        const photos = all('[data-nx-photo]', wizard);
        photos.forEach((photo, i) =>
          on(photo, 'click', () => {
            photos.forEach((other) => other.setAttribute('aria-pressed', String(other === photo)));
            all('[data-nx-cover]', wizard).forEach((cover, j) => (cover.hidden = j !== i));
          }),
        );
      });

      // 2. Steps in a row or in a column
      const split = one('[data-nx-split]');
      const ways = all('[data-nx-way]');
      if (split)
        ways.forEach((button) =>
          on(button, 'click', () => {
            ways.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            const column = button.dataset.nxWay === 'column';
            split.style.flexDirection = column ? 'row' : '';
            split.style.gap = column ? '32px' : '16px';
            const stepper = one('.mn-stepper', split)!;
            if (column) stepper.setAttribute('data-mn-orientation', 'vertical');
            else stepper.removeAttribute('data-mn-orientation');
          }),
        );

      // 3. Paths: every link opens its page
      const show = (root: HTMLElement, key: string) => all('[data-nx-page]', root).forEach((page) => (page.hidden = page.dataset.nxPage !== key));
      const site = one('#cmp-nex-path');
      if (site)
        on(site, 'click', (event) => {
          const link = (event.target as Element).closest<HTMLElement>('[data-nx-go]');
          if (!link) return;
          event.preventDefault();
          show(site, link.dataset.nxGo!);
          // Keep the keyboard inside the page that has just opened.
          one('[data-nx-page]:not([hidden]) :is(a, button)', site)?.focus({ preventScroll: true });
        });

      // 4. Tree and the page it opens
      const tree = one('#cmp-nex-tree-el');
      const treeView = one('#cmp-nex-tree-view');
      if (tree && treeView) {
        const recipes = enhanceTree(tree, { onChange: ({ value }) => show(treeView, value) });
        disposers.push(recipes);
        on(treeView, 'click', (event) => {
          const key = (event.target as Element).closest<HTMLElement>('[data-nx-go]')?.dataset.nxGo;
          if (!key) return;
          recipes.setValue(key);
          const item = one(`[data-mn-value="${key}"]`, tree)!;
          for (let up = item.parentElement?.closest('.mn-tree-item'); up; up = up.parentElement?.closest('.mn-tree-item')) up.setAttribute('aria-expanded', 'true');
          show(treeView, key);
        });
      }

      // 5. Pages of results
      const results = one('#cmp-nex-results');
      const rows = all('[data-nx-row]', results ?? undefined);
      on(one('#cmp-nex-pages'), 'change', (event) => {
        const { page, pageSize } = (event as unknown as CustomEvent<PaginatorDetail>).detail;
        rows.forEach((row, i) => (row.hidden = Math.floor(i / pageSize) !== page - 1));
      });

      // 6. Index that follows the reading
      const article = one('#cmp-nex-article');
      if (article) {
        const links = all('[data-nx-part]');
        const parts = all('[data-nx-text]', article);
        const mark = (key: string) =>
          links.forEach((link) => {
            const here = link.dataset.nxPart === key;
            link.toggleAttribute('data-mn-selected', here);
            if (here) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        // While it travels to the part you picked, the index already shows it.
        let going = '';
        const read = () => {
          const top = article.getBoundingClientRect().top;
          const end = article.scrollTop + article.clientHeight >= article.scrollHeight - 4;
          const here = end ? parts.at(-1)! : (parts.filter((part) => part.getBoundingClientRect().top - top < 72).at(-1) ?? parts[0]!);
          if (going && here.dataset.nxText !== going && !end) return;
          mark(going || here.dataset.nxText!);
          going = '';
        };
        on(article, 'scroll', read);
        on(article, 'wheel', () => (going = ''));
        links.forEach((link) =>
          on(link, 'click', () => {
            going = link.dataset.nxPart!;
            mark(going);
            const part = parts.find((item) => item.dataset.nxText === going)!;
            article.scrollTo({ top: part.offsetTop - 20, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
          }),
        );
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },
];
