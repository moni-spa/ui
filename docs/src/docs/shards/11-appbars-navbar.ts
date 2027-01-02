/** App bars, navigation bar and rail. */

import { enhanceAppBar, enhanceNavRail, type AppBarOptions } from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { appScreen, figurePhone, iconBtn, marked, markedRow, marker, mediaRow, optionGroup, outlineGlyph, photoBlock, slot, svgAnchorDot, svgCallout, toggleGlyph } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/** Text a demo writes while it runs, in the language of the page. */
function copyText(es: string, en: string): string {
  return (document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : es;
}

/* Podcast app: every bar says where you are, how to go back and what to do there */

interface Show {
  key: string;
  photo: MediaKey;
  title: string;
  meta: string;
  episodes: readonly (readonly [title: string, length: string])[];
}

const SHOWS: readonly Show[] = [
  { key: 'coast', photo: 'oceanWaves', title: 'Voces de costa', meta: '12 episodios', episodes: [['La marea baja', '32 min'], ['El faro de noche', '28 min'], ['Barcas de madera', '41 min'], ['Una casa en la duna', '36 min'], ['El último ferri', '25 min']] },
  { key: 'alpine', photo: 'alpineCamp', title: 'Diario alpino', meta: '8 episodios', episodes: [['Salida a las seis', '24 min'], ['El refugio', '30 min'], ['Dos mapas', '27 min'], ['Niebla en el collado', '33 min'], ['Bajada con sol', '21 min']] },
  { key: 'cup', photo: 'coffeePour', title: 'La primera taza', meta: '24 episodios', episodes: [['Moler en casa', '12 min'], ['Tres filtros', '15 min'], ['Tueste claro', '18 min'], ['El agua justa', '14 min'], ['Una barra pequeña', '16 min']] },
  { key: 'stage', photo: 'concertStage', title: 'Sala pequeña', meta: '16 episodios', episodes: [['Prueba de sonido', '22 min'], ['La última fila', '35 min'], ['Cables y maletas', '26 min'], ['Un bis más', '19 min'], ['Luces apagadas', '31 min']] },
];

/** The twelve episodes of the first show, each with its photo. */
const COAST: readonly (readonly [photo: MediaKey, title: string, length: string])[] = [
  ['oceanWaves', 'La marea baja', '32 min'],
  ['coastalSunset', 'El faro de noche', '28 min'],
  ['pineLake', 'Barcas de madera', '41 min'],
  ['desertDunes', 'Una casa en la duna', '36 min'],
  ['mountainDawn', 'El último ferri', '25 min'],
  ['modernPavilion', 'La plaza del puerto', '34 min'],
  ['artisanBread', 'Pan para el viaje', '22 min'],
  ['ceramicVases', 'Barro y sal', '29 min'],
  ['coffeePour', 'Café en el muelle', '18 min'],
  ['botanicalStudio', 'El jardín del farero', '27 min'],
  ['vinylTurntable', 'Canciones de mar', '30 min'],
  ['forestTrail', 'Volver a casa', '38 min'],
];

interface BarParts {
  lead?: string;
  title: string;
  meta?: string;
  end?: string;
  /** The tall ones keep the title in a row of its own. */
  variant?: 'medium' | 'large';
  /** Repeats the title beside the buttons, for when the bar shrinks. */
  shrinks?: boolean;
  attrs?: string;
}

const appBar = ({ lead = '', title, meta, end = '', variant, shrinks, attrs = 'style="position: static"' }: BarParts): string => {
  const words = `<span class="mn-app-bar-title">${title}</span>${meta ? `<span class="mn-app-bar-subtitle">${meta}</span>` : ''}`;
  return variant
    ? `<header class="mn-app-bar" data-mn-variant="${variant}" ${attrs}><div class="mn-app-bar-top-row">${lead}${shrinks ? `<span class="mn-app-bar-title" aria-hidden="true">${title}</span>` : '<span class="mn-grow"></span>'}${end}</div><div class="mn-app-bar-bottom-row">${words}</div></header>`
    : `<header class="mn-app-bar" ${attrs}>${lead}<div class="mn-app-bar-titles">${words}</div>${end}</header>`;
};

/** Search bar: the field takes the place of the title. */
const searchBar = (hint: string): string => `<header class="mn-app-bar" style="position: static">${stillIcon(ICONS.menu)}<div class="mn-search-bar">${hint}</div><span class="mn-avatar" data-mn-size="s">${mediaImg('portraitStudio1', '')}</span></header>`;

/** Icon button of a still picture. */
function stillIcon(path: string, variant = 'standard'): string {
  return `<span class="mn-button mn-icon-button" data-mn-variant="${variant}" data-mn-size="s">${icon(path, 24)}</span>`;
}

const BAR_CARD = 'border-radius: 22px; background: var(--doc-demo-card); --mn-color-surface: var(--doc-demo-card); --mn-color-surface-container: light-dark(var(--mn-color-surface-container-high), var(--mn-color-surface-container-highest))';

/** Still screen whose bar touches the edges; what does not fit is cut. */
const barScreen = (bar: string, body: string, o: { width?: number; height?: number } = {}): string => `
  <div class="doc-mini-app" aria-hidden="true" style="max-inline-size: ${o.width ?? 296}px; block-size: ${o.height ?? 212}px; ${BAR_CARD}; pointer-events: none">
    ${bar}
    <div class="mn-stack" style="flex: 1 1 auto; min-block-size: 0; overflow: hidden; gap: 12px; padding: 4px 16px 0">${body}</div>
  </div>`;

const cover = (photo: MediaKey, title: string, height: number, eager = false): string => `<div class="mn-stack" style="gap: 6px; min-inline-size: 0">${photoBlock(photo, height, { radius: 14, eager })}<span class="mn-label-large mn-truncate">${title}</span></div>`;
const covers = (height: number, order: readonly number[]): string => `<div style="display: grid; grid-template-columns: repeat(${order.length}, minmax(0, 1fr)); gap: 16px 12px">${order.map((i) => cover(SHOWS[i]!.photo, SHOWS[i]!.title, height)).join('')}</div>`;
const episodeRows = (from: number, count: number): string => COAST.slice(from, from + count).map(([photo, title, length]) => mediaRow(photo, title, length)).join('');
/** First episodes of a show, one per photo. */
const showRows = (show: number, photos: readonly MediaKey[]): string => photos.map((photo, i) => mediaRow(photo, ...SHOWS[show]!.episodes[i]!)).join('');

const heartToggle = (label: string, variant: 'standard' | 'tonal' = 'standard'): string => iconBtn(label, ICONS.favorite, { variant, attrs: 'aria-pressed="false" data-doc-toggle', glyph: toggleGlyph(ICONS.favorite, 24) });
const saveToggle = (label: string): string => iconBtn(label, ICONS.download, { attrs: 'aria-pressed="false" data-doc-toggle', glyph: toggleGlyph(ICONS.download, 24, ICONS.check) });

/** Row of the playlist being put together, or already saved. */
const listPick = ([photo, title, length]: (typeof COAST)[number], i: number): string =>
  `<label class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 12px; cursor: pointer"><span class="mn-checkbox"><input type="checkbox" data-list-pick="${i}" aria-label="${title}"${i < 2 ? ' checked' : ''} /></span><span style="flex: 1 1 auto; min-inline-size: 0">${mediaRow(photo, title, length)}</span></label>`;

/** Phone with its two rows of buttons over a photo. */
const overPhoto = (photo: MediaKey, variant: string): string => `
  <div class="doc-mini-app" aria-hidden="true" style="max-inline-size: 296px; block-size: 212px; ${BAR_CARD}; pointer-events: none">
    <div style="position: relative; flex-shrink: 0">${photoBlock(photo, 148, { radius: 0 })}<div class="mn-app-bar" style="position: absolute; inset: 0 0 auto; background: none">${stillIcon(ICONS.arrowBack, variant)}<span class="mn-grow"></span>${stillIcon(ICONS.download, variant)}${stillIcon(ICONS.favorite, variant)}</div></div>
    <div class="mn-stack" style="gap: 1px; padding: 10px 16px"><span class="mn-title-medium mn-emphasized">Sala pequeña</span><span class="mn-body-small mn-text-muted">16 episodios</span></div>
  </div>`;

/* Music app: the same places at the bottom of a phone or beside a wide window */

interface Place {
  key: string;
  path: string;
  label: string;
}

const PLACES: readonly Place[] = [
  { key: 'home', path: ICONS.home, label: 'Inicio' },
  { key: 'explore', path: ICONS.sparkles, label: 'Explorar' },
  { key: 'faves', path: ICONS.favorite, label: 'Favoritos' },
  { key: 'lists', path: ICONS.folder, label: 'Listas' },
  { key: 'friends', path: ICONS.group, label: 'Amigos' },
];

/** What waits in a place: a number, or nothing but a dot. `say` is how it is read aloud. */
type Badges = Readonly<Record<string, readonly [count: string, say: string]>>;

/** Contour at rest, solid once you are there. */
const placeGlyph = (path: string): string => outlineGlyph(path, 24).replace('<svg', '<svg data-mn-when="off"') + icon(path, 24).replace('<svg', '<svg data-mn-when="on"');

/** Destinations of a bar or a rail; the first one is open, unless they come after others. `still` ones are only a picture and those past `shown` wait hidden. */
const placeItems = (items: readonly Place[], opts: { badges?: Badges; still?: boolean; after?: boolean; shown?: number } = {}): string =>
  items
    .map((place, i) => {
      const [count, say] = opts.badges?.[place.key] ?? [];
      const glyph = placeGlyph(place.path);
      const badge = count === undefined ? glyph : `<span class="mn-badge-anchor">${glyph}<span class="mn-badge"${count ? '' : ' data-mn-dot'} data-mn-position="top-end" aria-hidden="true">${count}</span></span>`;
      const inner = `<span class="mn-nav-item-pill">${badge}</span><span>${place.label}</span>`;
      const here = i === 0 && !opts.after ? ' aria-current="page"' : '';
      return opts.still
        ? `<span class="mn-nav-item"${here}>${inner}</span>`
        : `<button type="button" class="mn-nav-item" data-nav-go="${place.key}"${say ? ` data-nav-say="${say}" aria-label="${say}"` : ''}${here}${i >= (opts.shown ?? items.length) ? ' hidden' : ''}>${inner}</button>`;
    })
    .join('');

const placeBar = (items: readonly Place[], attrs: string, opts: { badges?: Badges; shown?: number } = {}): string => `<nav class="mn-nav-bar" ${attrs}>${placeItems(items, opts)}</nav>`;

/** Albums of a place. */
const ALBUMS: Readonly<Record<string, readonly (readonly [photo: MediaKey, title: string])[]>> = {
  home: [['matchaCeremonial', 'Mezcla matinal'], ['desertDunes', 'Viaje de tarde'], ['pineLake', 'Enfoque'], ['vinylTurntable', 'Cara B'], ['ceramicMug', 'Sobremesa']],
  explore: [['concertStage', 'Jazz'], ['alpineCamp', 'Folk'], ['modernPavilion', 'Clásica'], ['oceanWaves', 'Ambiente']],
};
/** Rows of a place: photo, title and a second line. */
const TRACKS: Readonly<Record<string, readonly (readonly [photo: MediaKey, title: string, meta: string])[]>> = {
  faves: [['coastalSunset', 'Cielo abierto', 'Mar Ibarra'], ['ceramicVases', 'Calle larga', 'Olmo'], ['mountainDawn', 'Nieve en mayo', 'Iris Soto'], ['botanicalStudio', 'Luz de agosto', 'Norte']],
  lists: [['coffeePour', 'Domingo tranquilo', '18 canciones'], ['forestTrail', 'Para correr', '32 canciones'], ['artisanBread', 'Cena con amigos', '24 canciones'], ['ceramicMug', 'Lluvia', '15 canciones']],
  friends: [['portraitStudio1', 'Elena Gil', 'Te ha enviado una lista'], ['portraitStudio2', 'Tomás Vega', 'Te ha enviado un disco'], ['portraitStudio1', 'Elena Gil', 'Te ha enviado una canción']],
};
const HEADINGS: Readonly<Record<string, string>> = { home: 'Buenos días', explore: 'Explorar', faves: 'Favoritos', lists: 'Listas', friends: 'Amigos' };

/** What a place shows: albums fill the width in as many columns as fit, and so do the rows. */
function placeView(key: string, opts: { cover: number; lead?: number; column?: number; eager?: boolean }): string {
  // The first album already opens the screen when there is a large photo.
  const albums = opts.lead ? ALBUMS[key]?.slice(-4) : ALBUMS[key]?.slice(0, 4);
  const lead =
    key === 'home' && opts.lead
      ? `${photoBlock('matchaCeremonial', opts.lead, { radius: 18, eager: opts.eager })}<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; gap: 12px"><span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-medium mn-emphasized mn-truncate">Mezcla matinal</span><span class="mn-body-small mn-text-muted">25 canciones</span></span>${iconBtn('Reproducir la mezcla', ICONS.play, { variant: 'tonal', attrs: 'aria-pressed="false" data-doc-toggle', glyph: toggleGlyph(ICONS.play, 24, ICONS.pause) })}</div>`
      : '';
  const heart = iconBtn('Favorita', ICONS.favorite, { attrs: 'aria-pressed="true" data-doc-toggle', glyph: toggleGlyph(ICONS.favorite, 24) });
  const body = albums
    ? `<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(${opts.column ?? 124}px, 44%), 1fr)); gap: 14px 12px">${albums.map(([photo, title]) => cover(photo, title, opts.cover, opts.eager)).join('')}</div>`
    : `<div data-nav-rows style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr)); gap: 12px 24px">${TRACKS[key]!.map(([photo, title, meta]) => mediaRow(photo, title, meta, key === 'faves' ? heart : '', { round: key === 'friends', size: 48 })).join('')}</div>`;
  return `<div class="mn-stack" style="gap: 14px"><span class="mn-headline-small">${HEADINGS[key]}</span>${lead}${body}</div>`;
}

/** Every place of an app, with only the open one in view. */
const placeViews = (items: readonly Place[], opts: Parameters<typeof placeView>[1]): string => items.map((place, i) => `<div data-nav-view="${place.key}"${i ? ' hidden' : ''}>${placeView(place.key, { ...opts, eager: opts.eager && i === 0 })}</div>`).join('');

/** Same white card as other demos in light, and one step below the bars in dark. */
const PLACE_SCREEN = 'border-radius: 24px; background: light-dark(var(--doc-demo-card), var(--mn-color-surface))';

/** Screen that ends in its navigation bar. */
const dockedScreen = (items: readonly Place[], label: string, o: { width: number; height: number; cover: number; badges?: Badges; shown?: number }): string => `
  <div class="doc-mini-app" style="max-inline-size: ${o.width}px; block-size: ${o.height}px; ${PLACE_SCREEN}">
    <div class="doc-app-scroll" tabindex="0" role="group" aria-label="Pantalla de la app" style="padding: 20px">${placeViews(items, { cover: o.cover })}</div>
    ${placeBar(items, `aria-label="${label}" style="flex-shrink: 0; inline-size: 100%"`, o)}
  </div>`;

/** Still phone screen for the guides, with the bar under discussion. */
const placeScreen = (bar: string): string => appScreen(placeView('explore', { cover: 84 }), { width: 320, height: 284, padding: '18px 18px 0', dock: `<div class="mn-nav-bar" aria-hidden="true" style="inline-size: 100%; flex-shrink: 0; pointer-events: none">${bar}</div>` });

/** Still desktop window drawn smaller, with its rail and, if asked, the bar as well. */
const placeWindow = (both = false): string => `
  <div aria-hidden="true" class="doc-mini-app" style="max-inline-size: 328px; block-size: 244px; ${PLACE_SCREEN}; border-radius: 16px; pointer-events: none">
    <div style="zoom: 0.62; display: grid; grid-template-columns: auto minmax(0, 1fr); block-size: 394px">
      <div class="mn-nav-rail" style="position: static; block-size: 100%; padding-block: 24px 0">${placeItems(PLACES.slice(0, 4), { still: true })}</div>
      <div style="display: flex; flex-direction: column; min-inline-size: 0; min-block-size: 0"><div style="flex: 1 1 auto; min-block-size: 0; overflow: hidden; padding: 24px 24px 0">${placeView('explore', { cover: 124 })}</div>${both ? `<div class="mn-nav-bar" style="flex-shrink: 0">${placeItems(PLACES.slice(0, 4), { still: true })}</div>` : ''}</div>
    </div>
  </div>`;

/** Outline of the app on a tablet and on a phone, with its navigation drawn for real. */
const navSketch = ((): string => {
  const line = (width: string, height = 6) => `<span style="display: block; inline-size: ${width}; block-size: ${height}px; border-radius: 999px; background: color-mix(in srgb, var(--mn-color-on-surface) 16%, transparent)"></span>`;
  const spots = PLACES.slice(0, 4)
    .map(
      (place, i) =>
        `<span style="display: grid; justify-items: center; gap: 4px"><span style="display: grid; place-items: center; inline-size: 34px; block-size: 20px; border-radius: 999px; ${i ? 'color: var(--mn-color-on-surface-variant)' : 'background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)'}">${i ? outlineGlyph(place.path, 15) : icon(place.path, 15)}</span>${line(i % 2 ? '20px' : '16px', 4)}</span>`,
    )
    .join('');
  const tile = (photo: MediaKey, height: number) => `<span style="display: grid; gap: 6px"><span style="display: block; block-size: ${height}px; border-radius: 10px; overflow: hidden">${mediaImg(photo, '')}</span>${line('64%', 5)}</span>`;
  const device = 'border: 4px solid color-mix(in srgb, var(--mn-color-on-surface) 26%, var(--mn-color-surface)); background: var(--mn-color-surface); box-sizing: border-box; overflow: hidden; box-shadow: var(--mn-elevation-2)';
  return `
  <div aria-hidden="true" style="display: flex; align-items: flex-end">
    <div style="${device}; display: grid; grid-template-columns: 52px minmax(0, 1fr); inline-size: 268px; block-size: 212px; border-radius: 20px">
      <span style="display: grid; align-content: start; gap: 14px; padding-block: 18px; background: var(--mn-color-surface-container)">${spots}</span>
      <span style="display: grid; align-content: start; gap: 12px; padding: 16px 14px 0">${line('46%', 9)}<span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 10px">${tile('concertStage', 58)}${tile('alpineCamp', 58)}${tile('modernPavilion', 58)}${tile('oceanWaves', 58)}</span></span>
    </div>
    <div style="${device}; position: relative; display: flex; flex-direction: column; justify-content: space-between; inline-size: 148px; block-size: 226px; margin: 0 0 -26px -66px; border-radius: 22px">
      <span style="display: grid; gap: 10px; min-block-size: 0; overflow: hidden; padding: 16px 12px 0">${line('56%', 9)}<span style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 8px">${tile('concertStage', 50)}${tile('alpineCamp', 50)}${tile('modernPavilion', 50)}${tile('oceanWaves', 50)}</span></span>
      <span style="display: flex; justify-content: space-around; flex-shrink: 0; padding: 9px 2px 10px; background: var(--mn-color-surface-container)">${spots}</span>
    </div>
  </div>`;
})();

/** A height drawn beside a bar, with its number. */
const heightMark = (x: number, from: number, to: number, label: string): string =>
  `<path d="M${x - 5} ${from}h10m-5 0V${to}m-5 0h10" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.3"/><text x="${x - 12}" y="${(from + to) / 2 + 4}" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">${label}</text>`;
/** An icon of 24px by its center. */
const glyphAt = (path: string, x: number, y: number, color = 'on-surface-variant'): string => `<path d="${path}" transform="translate(${x - 12} ${y - 12})" fill="var(--mn-color-${color})"/>`;
const barText = (x: number, y: number, size: number, color: string, text: string, anchor = 'start'): string => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="var(--mn-color-${color})" font-family="var(--mn-font-brand)" font-size="${size}">${text}</text>`;
const pointer = (d: string): string => `<path d="${d}" fill="none" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>`;
const barBox = (x: number, y: number, width: number, height: number): string => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="4" fill="var(--mn-color-surface-container)" stroke="var(--mn-color-outline-variant)"/>`;

/** A small bar and a medium one, at their real size. */
const BAR_ANATOMY = `<svg viewBox="4 -12 680 316" role="img" aria-label="Una barra pequeña y otra mediana, con sus partes numeradas" xmlns="http://www.w3.org/2000/svg">
  ${barBox(134, 48, 412, 64)}${heightMark(112, 48, 112, '64px')}
  ${glyphAt(ICONS.arrowBack, 162, 80)}${barText(194, 88, 22, 'on-surface', 'Descargas')}${glyphAt(ICONS.search, 470, 80)}${glyphAt(ICONS.moreVert, 518, 80)}
  ${barBox(134, 152, 412, 136)}${heightMark(112, 152, 288, '136px')}
  ${glyphAt(ICONS.arrowBack, 162, 184)}<circle cx="510" cy="184" r="20" fill="var(--mn-color-secondary-container)"/>${glyphAt(ICONS.favorite, 510, 184, 'on-secondary-container')}
  ${barText(150, 248, 28, 'on-surface', 'Voces de costa')}${barText(150, 271, 14, 'on-surface-variant', '12 episodios')}
  ${pointer('M546 80h50')}${svgAnchorDot(546, 80)}${svgCallout(608, 80, 1)}
  ${pointer('M162 28v34')}${svgAnchorDot(162, 62)}${svgCallout(162, 16, 2)}
  ${pointer('M456 62h76M494 28v34')}${svgCallout(494, 16, 3)}
  ${pointer('M374 238h222')}${svgAnchorDot(374, 238)}${svgCallout(608, 238, 4)}
  ${pointer('M244 266h352')}${svgAnchorDot(244, 266)}${svgCallout(608, 266, 5)}
</svg>`;

/** A rail, closed and open, and a bar, at their real size. */
const NAV_ANATOMY = ((): string => {
  const pill = (x: number, y: number, width = 56, height = 32) => `<rect x="${x - width / 2}" y="${y - height / 2}" width="${width}" height="${height}" rx="${height / 2}" fill="var(--mn-color-secondary-container)"/>`;
  /** A destination, by the center of its icon, with its label under it. */
  const place = (path: string, x: number, y: number, label: string, here = false) =>
    `${here ? pill(x, y) : ''}${glyphAt(path, x, y, here ? 'on-secondary-container' : 'on-surface-variant')}${barText(x, y + 32, 12, here ? 'secondary' : 'on-surface-variant', label, 'middle')}`;
  const side = (y: number, height: number, width: number, x: number) =>
    `<path d="M${x} ${y}h${width}v${height}h${-width}z" fill="var(--mn-color-surface-container-low)"/><path d="M${x + width} ${y}v${height}" stroke="var(--mn-color-outline-variant)"/>`;
  return `<svg viewBox="0 -12 680 396" role="img" aria-label="Un riel cerrado, una barra y un riel abierto, con sus partes numeradas" xmlns="http://www.w3.org/2000/svg">
  ${side(4, 364, 96, 76)}
  ${glyphAt(ICONS.menu, 124, 76)}<rect x="96" y="108" width="56" height="56" rx="16" fill="var(--mn-color-primary-container)"/>${glyphAt(ICONS.add, 124, 136, 'on-primary-container')}
  ${place(ICONS.home, 124, 226, 'Inicio', true)}${place(ICONS.folder, 124, 294, 'Listas')}
  ${pointer('M46 76h64')}${svgAnchorDot(110, 76)}${svgCallout(34, 76, 1)}
  ${pointer('M46 136h50')}${svgAnchorDot(96, 136)}${svgCallout(34, 136, 2)}
  ${pointer('M46 340h30')}${svgAnchorDot(76, 340)}${svgCallout(34, 340, 3)}
  ${barBox(244, 72, 372, 64)}
  ${place(ICONS.home, 306, 94, 'Inicio', true)}${place(ICONS.sparkles, 430, 94, 'Explorar')}<rect x="432" y="80" width="16" height="16" rx="8" fill="var(--mn-color-error)"/>${barText(440, 92, 11, 'on-error', '3', 'middle')}${place(ICONS.folder, 554, 94, 'Listas')}
  ${pointer('M616 104h18')}${svgAnchorDot(616, 104)}${svgCallout(646, 104, 4)}
  ${pointer('M306 40v38')}${svgAnchorDot(306, 78)}${svgCallout(306, 28, 5)}
  ${pointer('M440 40v37')}${svgAnchorDot(440, 77)}${svgCallout(440, 28, 6)}
  ${pointer('M526 52h56M554 40v12')}${svgCallout(554, 28, 7)}
  ${side(188, 180, 256, 244)}
  ${barText(280, 224, 14, 'on-surface-variant', 'Música')}
  <rect x="264" y="238" width="108" height="56" rx="28" fill="var(--mn-color-secondary-container)"/>${glyphAt(ICONS.home, 292, 266, 'on-secondary-container')}${barText(312, 271, 14, 'on-secondary-container', 'Inicio')}
  ${glyphAt(ICONS.folder, 292, 322)}${barText(312, 327, 14, 'on-surface-variant', 'Listas')}
  ${pointer('M334 219h300')}${svgAnchorDot(334, 219)}${svgCallout(646, 219, 8)}
</svg>`;
})();

export const SHARD_11_COMPONENTS: readonly ComponentDocDef[] = [
  /* ==========================================================================
   * 1. TOP APP BAR (`app-bars`)
   * ========================================================================== */
  {
    slug: 'app-bars',
    title: 'App bars',
    category: 'Navegación',
    icon: ICONS.nav,
    summary: 'Dice en qué pantalla estás, cómo volver y qué puedes hacer en ella.',
    keywords: [
      'app-bar',
      'app bars',
      'top app bar',
      'header',
      'small',
      'medium',
      'large',
      'search',
      'centered',
      'compress',
      'elevate',
      'transparent',
      'hide',
      'subtitle',
      'overflow',
      'expressive',
    ],
    cssModule: 'navigation.min.css',
    cardPreview: `
      <div aria-hidden="true" style="inline-size: min(280px, 100%); overflow: hidden; border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 58%, transparent); box-shadow: var(--mn-elevation-1); ${BAR_CARD}">
        ${appBar({ lead: stillIcon(ICONS.menu), title: 'Mi biblioteca', meta: '4 programas', end: stillIcon(ICONS.search) })}
        <div style="padding: 4px 16px 16px">${mediaRow('oceanWaves', 'La marea baja', '32 min')}</div>
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'La barra superior dice en qué pantalla estás, cómo volver y qué puedes hacer en ella.',
      introFigure: {
        preview: figurePhone(
          `<div class="mn-app-bar" data-mn-variant="medium" style="position: static; padding-block-start: 18px">
            <div class="mn-app-bar-top-row" style="gap: 4px">${stillIcon(ICONS.arrowBack)}${marker(1)}<span class="mn-grow"></span>${marker(3)}<span style="inline-size: 4px"></span>${stillIcon(ICONS.favorite, 'tonal')}</div>
            <div class="mn-app-bar-bottom-row"><span class="mn-row" style="align-items: center; flex-wrap: nowrap; gap: 8px"><span class="mn-app-bar-title">Voces de costa</span>${marker(2)}</span><span class="mn-app-bar-subtitle">12 episodios</span></div>
          </div>
          <div class="mn-stack" style="gap: 14px; padding-inline: 16px">${photoBlock('oceanWaves', 104, { radius: 14 })}${episodeRows(1, 1)}</div>`,
          { padding: '0 0 12px', width: 288 },
        ),
        caption: 'Volver (1), el título de la pantalla (2) y una acción a mano (3).',
      },
      highlights: [
        'Cuatro tipos: con búsqueda, pequeña, mediana y grande.',
        'El subtítulo es opcional, y el título puede ir al inicio o centrado.',
        'Al bajar por la página toma color, encoge o se va.',
        'Una acción destacada; las que no caben, en un menú.',
      ],
      examples: [
        {
          id: 'cmp-bar-variants',
          title: 'Tipos',
          description: 'Cuanto más alta es la barra, más peso tiene el título. Céntralo o quítale el subtítulo.',
          preview: `<div id="cmp-bar-types">${markedRow(
            [
              marked(1, slot(364, barScreen(searchBar('Buscar programas'), `<span class="mn-title-medium mn-emphasized">Para hoy</span>${covers(120, [3, 1, 2])}`, { width: 364, height: 284 }))),
              marked(2, slot(364, barScreen(appBar({ lead: stillIcon(ICONS.arrowBack), title: 'Descargas', meta: '6 episodios', end: stillIcon(ICONS.search) }), episodeRows(5, 4), { width: 364, height: 284 }))),
              marked(3, slot(364, barScreen(appBar({ variant: 'medium', lead: stillIcon(ICONS.arrowBack), title: 'La primera taza', meta: '24 episodios', end: stillIcon(ICONS.favorite, 'tonal') }), showRows(2, ['coffeePour', 'ceramicMug', 'matchaCeremonial']), { width: 364, height: 284 }))),
              marked(4, slot(364, barScreen(appBar({ variant: 'large', lead: stillIcon(ICONS.menu), title: 'Mi biblioteca', meta: '4 programas', end: stillIcon(ICONS.search) }), covers(92, [1, 2, 3]), { width: 364, height: 284 }))),
            ],
            '28px',
          )}</div>`,
          controls: `<div class="mn-row" style="align-items: center; gap: 12px 24px">${optionGroup('Título', 'data-bar-align', [['start', 'Al inicio'], ['center', 'Centrado']])}${optionGroup('Subtítulo', 'data-bar-meta', [['on', 'Con'], ['off', 'Sin']])}</div>`,
          code: `<!-- Con búsqueda -->
<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Menú">
    <svg>...</svg>
  </button>
  <label class="mn-search-bar">
    <input type="search" placeholder="Buscar programas" aria-label="Buscar programas">
  </label>
  <span class="mn-avatar" data-mn-size="s">AM</span>
</header>

<!-- Pequeña, con el título centrado -->
<header class="mn-app-bar" data-mn-centered>
  <button class="mn-button mn-icon-button" aria-label="Volver">
    <svg>...</svg>
  </button>
  <div class="mn-app-bar-titles">
    <h1 class="mn-app-bar-title">Descargas</h1>
    <p class="mn-app-bar-subtitle">6 episodios</p>
  </div>
  <button class="mn-button mn-icon-button" aria-label="Buscar">
    <svg>...</svg>
  </button>
</header>

<!-- Mediana (medium) o grande (large) -->
<header class="mn-app-bar" data-mn-variant="large">
  <div class="mn-app-bar-top-row">
    <button class="mn-button mn-icon-button" aria-label="Menú">
      <svg>...</svg>
    </button>
  </div>
  <div class="mn-app-bar-bottom-row">
    <h1 class="mn-app-bar-title">Mi biblioteca</h1>
    <p class="mn-app-bar-subtitle">4 programas</p>
  </div>
</header>`,
          legend: [
            { num: 1, label: 'Con búsqueda', detail: '· pantallas donde lo primero es buscar' },
            { num: 2, label: 'Pequeña', detail: '· pantallas llenas de contenido' },
            { num: 3, label: 'Mediana', detail: '· títulos con algo más de sitio' },
            { num: 4, label: 'Grande', detail: '· la portada de una sección' },
          ],
        },
        {
          id: 'cmp-bar-scroll',
          title: 'Desplazamiento',
          description: 'Elige qué hace la barra y baja por la página.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 640px; border-radius: 24px">
              <div id="cmp-bar-scroll-box" tabindex="0" role="region" aria-label="Voces de costa" style="block-size: 424px; overflow-y: auto">
                ${appBar({ title: 'Voces de costa', meta: '12 episodios', end: `${saveToggle('Descargar')}${heartToggle('Seguir')}`, variant: 'large', shrinks: true, attrs: 'id="cmp-bar-scroll-el" data-mn-scroll-behavior="compress" data-mn-manual' })}
                <div data-bar-banner hidden style="position: relative; block-size: 236px; margin-block: -64px 16px">${mediaImg('coastalSunset', '')}<span style="position: absolute; inset: 0; background: linear-gradient(color-mix(in srgb, var(--mn-color-surface) 84%, transparent), color-mix(in srgb, var(--mn-color-surface) 56%, transparent) 64px, transparent 132px)"></span></div>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(240px, 100%), 1fr)); gap: 16px 24px; padding: 4px 16px 24px">${COAST.map(([photo, title, length]) => mediaRow(photo, title, length, '', { size: 56 })).join('')}</div>
                <div class="mn-stack" style="gap: 12px; padding: 4px 16px 24px"><span class="mn-title-medium mn-emphasized">Te puede gustar</span>${covers(120, [1, 2, 3])}</div>
              </div>
            </div>
          `,
          controls: `<div class="mn-row" style="align-items: center; gap: 12px 24px">${optionGroup('Barra', 'data-scroll-mode', [['compress', `${marker(1)}<span>Encoge</span>`], ['elevate', `${marker(2)}<span>Toma color</span>`], ['transparent', `${marker(3)}<span>Transparente</span>`], ['hide', `${marker(4)}<span>Se va</span>`]])}${optionGroup('Página', 'data-bar-place', [['top', 'Arriba'], ['end', 'Abajo']])}</div>`,
          lang: 'HTML',
          code: `<!-- compress, elevate, transparent, hide o float -->
<header class="mn-app-bar" data-mn-variant="large" data-mn-scroll-behavior="compress">
  <div class="mn-app-bar-top-row">
    <button class="mn-button mn-icon-button" aria-label="Volver">
      <svg>...</svg>
    </button>
    <!-- Se ve cuando la barra encoge -->
    <span class="mn-app-bar-title" aria-hidden="true">Voces de costa</span>
    <button class="mn-button mn-icon-button" aria-label="Seguir">
      <svg>...</svg>
    </button>
  </div>
  <div class="mn-app-bar-bottom-row">
    <h1 class="mn-app-bar-title">Voces de costa</h1>
    <p class="mn-app-bar-subtitle">12 episodios</p>
  </div>
</header>`,
          legend: [
            { num: 1, label: 'Encoge', detail: '· el título sube junto a los botones' },
            { num: 2, label: 'Toma color', detail: '· se separa de lo que pasa por debajo' },
            { num: 3, label: 'Transparente', detail: '· deja ver la foto hasta que bajas' },
            { num: 4, label: 'Se va', detail: '· más sitio para leer; vuelve al subir' },
          ],
        },
        {
          id: 'cmp-bar-actions',
          title: 'Acciones',
          description: 'Guarda la lista y mira cómo cambia la barra. En la otra pantalla, abre el menú.',
          preview: `
            ${markedRow(
              [
                marked(
                  1,
                  slot(
                    364,
                    `<div id="cmp-bar-list" class="doc-mini-app" style="block-size: 384px; ${BAR_CARD}">
                      <div data-list-face="edit">
                        ${appBar({ lead: iconBtn('Descartar', ICONS.close, { attrs: 'data-list-clear' }), title: 'Nueva lista', end: '<button type="button" class="mn-button" data-mn-size="s" data-list-save>Guardar</button>' })}
                        <div class="mn-stack" style="gap: 12px; padding: 4px 16px 16px">
                          <div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="cmp-bar-list-input" type="text" placeholder=" " value="Domingo tranquilo" /><label class="mn-field-label" for="cmp-bar-list-input">Nombre</label></div></div>
                          ${COAST.slice(0, 4).map(listPick).join('')}
                        </div>
                      </div>
                      <div data-list-face="view" hidden>
                        <header class="mn-app-bar" style="position: static"><div class="mn-app-bar-titles"><span class="mn-app-bar-title" data-list-name>Domingo tranquilo</span><span class="mn-app-bar-subtitle" data-list-count>2 episodios</span></div>${iconBtn('Editar la lista', ICONS.edit, { variant: 'tonal', attrs: 'data-list-edit' })}</header>
                        <div class="mn-stack" style="gap: 12px; padding: 4px 16px 16px">${COAST.slice(0, 4).map(([photo, title, length]) => `<div data-list-row>${mediaRow(photo, title, length, '', { size: 56 })}</div>`).join('')}</div>
                      </div>
                    </div>`,
                  ),
                ),
                marked(
                  2,
                  slot(
                    364,
                    `<div class="doc-mini-app" style="block-size: 384px; ${BAR_CARD}">
                      ${appBar({ title: 'Diario alpino', meta: '5 episodios', end: `${heartToggle('Seguir')}${iconBtn('Más acciones', ICONS.moreVert, { attrs: 'id="cmp-bar-overflow-trigger" popovertarget="cmp-bar-overflow-menu" aria-haspopup="menu" aria-expanded="false"' })}` })}
                      <div data-ep-rows class="mn-stack" style="gap: 12px; padding: 4px 16px 16px">${(['alpineCamp', 'forestTrail', 'pineLake', 'mountainDawn', 'desertDunes'] as const)
                        .map((photo, i) => {
                          const [title, length] = SHOWS[1]!.episodes[i]!;
                          return `<div data-ep="${parseInt(length)}">${mediaRow(photo, title, `${length}<span data-ep-saved hidden> · descargado</span><span data-ep-heard hidden> · oído</span>`)}</div>`;
                        })
                        .join('')}</div>
                    </div>`,
                  ),
                ),
              ],
              '28px',
            )}
            <div id="cmp-bar-overflow-menu" class="mn-menu" data-mn-placement="bottom-end" popover="auto" role="menu" aria-label="Más acciones">${(
              [
                ['saved', ICONS.download, 'Descargar todo', 'Borrar descargas'],
                ['heard', ICONS.check, 'Marcar como oído', 'Marcar como no oído'],
                ['sort', ICONS.filterList, 'Ordenar por duración', 'Ordenar por fecha'],
              ] as const
            )
              .map(([key, path, now, next]) => `<button type="button" class="mn-menu-item" role="menuitem" data-ep-do="${key}">${icon(path, 20)}<span><span data-ep-label>${now}</span><span data-ep-label hidden>${next}</span></span></button>`)
              .join('')}</div>
          `,
          code: `<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Descartar">
    <svg>...</svg>
  </button>
  <h1 class="mn-app-bar-title">Nueva lista</h1>
  <button class="mn-button">Guardar</button>
</header>

<!-- Lo que se usa menos, en un menú -->
<header class="mn-app-bar">
  <h1 class="mn-app-bar-title">Diario alpino</h1>
  <button class="mn-button mn-icon-button" popovertarget="show-menu" aria-label="Más acciones">
    <svg>...</svg>
  </button>
</header>

<div class="mn-menu" id="show-menu" data-mn-placement="bottom-end">
  <button class="mn-menu-item">Descargar todo</button>
  <button class="mn-menu-item">Marcar como oído</button>
</div>`,
          legend: [
            { num: 1, label: 'Acción destacada', detail: '· una sola: la que termina la tarea' },
            { num: 2, label: 'Menú', detail: '· lo que se usa de vez en cuando' },
          ],
        },
        {
          id: 'cmp-bar-overflow',
          title: 'Desbordamiento',
          description: 'Estrecha la pantalla: el botón inicial y el título permanecen visibles mientras las acciones finales pasan a un menú.',
          centered: false,
          preview: `
            <div style="display: grid; justify-items: center; inline-size: 100%">
              <div id="cmp-bar-ov-box" style="inline-size: min(300px, 100%); max-inline-size: 100%; border-radius: 18px; overflow: hidden; border: 1px solid var(--mn-color-outline-variant); background: var(--doc-demo-card)">
                <header class="mn-app-bar" data-mn-overflow data-mn-overflow-label="Más acciones" style="position: static">
                  <button type="button" class="mn-button mn-icon-button" aria-label="Volver">${icon(ICONS.arrowBack, 20)}</button>
                  <h2 class="mn-app-bar-title">Descargas</h2>
                  <button type="button" class="mn-button mn-icon-button" aria-label="Buscar">${icon(ICONS.search, 20)}</button>
                  <button type="button" class="mn-button mn-icon-button" aria-label="Destacar">${icon(ICONS.star, 20)}</button>
                  <button type="button" class="mn-button mn-icon-button" aria-label="Archivar">${icon(ICONS.archive, 20)}</button>
                  <button type="button" class="mn-button mn-icon-button" aria-label="Eliminar">${icon(ICONS.delete, 20)}</button>
                </header>
              </div>
            </div>
          `,
          controls: `<mn-slider id="cmp-bar-ov-slider" value="300" min="220" max="460" aria-label="Ancho de la barra"></mn-slider>`,
          code: `<header class="mn-app-bar" data-mn-overflow data-mn-overflow-label="Más acciones">
  <button type="button" class="mn-button mn-icon-button" aria-label="Volver"><svg>...</svg></button>
  <h1 class="mn-app-bar-title">Descargas</h1>
  <button type="button" class="mn-button mn-icon-button" aria-label="Buscar"><svg>...</svg></button>
  <button type="button" class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button type="button" class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</header>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Títulos cortos',
          caption: 'Una o dos palabras bastan para saber dónde estás.',
          preview: barScreen(appBar({ lead: stillIcon(ICONS.arrowBack), title: 'Descargas', meta: '6 episodios', end: stillIcon(ICONS.search) }), episodeRows(5, 3)),
        },
        {
          kind: 'dont',
          title: 'Títulos que no caben',
          caption: 'Si el título se corta, la barra deja de decir qué pantalla es.',
          preview: barScreen(appBar({ lead: stillIcon(ICONS.arrowBack), title: 'Todos los episodios que has descargado', end: `${stillIcon(ICONS.search)}${stillIcon(ICONS.moreVert)}` }), episodeRows(5, 3)),
        },
        {
          kind: 'do',
          title: 'Un solo botón relleno',
          caption: 'La acción que termina la tarea destaca sobre todo lo demás.',
          preview: barScreen(appBar({ lead: stillIcon(ICONS.close), title: 'Nueva lista', end: '<span class="mn-button" data-mn-size="s">Guardar</span>' }), episodeRows(0, 3)),
        },
        {
          kind: 'dont',
          title: 'Varios botones rellenos',
          caption: 'Compiten entre sí y le quitan sitio al título.',
          preview: barScreen(appBar({ lead: stillIcon(ICONS.close), title: 'Nueva lista', end: `${stillIcon(ICONS.share, 'tonal')}${stillIcon(ICONS.download, 'filled')}<span class="mn-button" data-mn-size="s">Guardar</span>` }), episodeRows(0, 3)),
        },
        {
          kind: 'do',
          title: 'Iconos con fondo sobre una foto',
          caption: 'El fondo los mantiene a la vista sea cual sea la imagen.',
          preview: overPhoto('concertStage', 'tonal'),
        },
        {
          kind: 'caution',
          title: 'Iconos sueltos sobre una foto',
          caption: 'En las zonas oscuras o con mucho detalle se pierden. Comprueba que se ven en todas tus fotos.',
          preview: overPhoto('concertStage', 'standard'),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con clases. El código hace que reaccione al bajar por la página.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<header class="mn-app-bar" data-mn-scroll-behavior="elevate">
  <button class="mn-button mn-icon-button" aria-label="Menú"><svg>...</svg></button>
  <h1 class="mn-app-bar-title">Mis programas</h1>
  <button class="mn-button mn-icon-button" aria-label="Buscar"><svg>...</svg></button>
</header>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceAppBar } from '@moni-labs/ui';

enhanceAppBar(bar, { scrollBehavior: 'elevate' });`,
        },
      ],
      examples: [
        {
          title: 'Con un logotipo',
          description: 'Ocupa el lugar del texto y mide 28px de alto. Su `alt` es el título de la página.',
          lang: 'HTML',
          code: `<header class="mn-app-bar" data-mn-centered>
  <button class="mn-button mn-icon-button" aria-label="Menú"><svg>...</svg></button>
  <h1 class="mn-app-bar-title"><img src="logo.svg" alt="Voces de costa"></h1>
  <button class="mn-button mn-icon-button" aria-label="Guardar"><svg>...</svg></button>
</header>`,
        },
        {
          title: 'Una búsqueda que se abre encima',
          description: 'La barra es un botón, y la búsqueda crece desde ella.',
          lang: 'HTML',
          code: `<header class="mn-app-bar">
  <button class="mn-button mn-icon-button" aria-label="Menú"><svg>...</svg></button>
  <button class="mn-search-bar" data-mn-morph-for="search">Buscar programas</button>
</header>

<dialog class="mn-search-view" id="search" aria-label="Buscar programas">
  <div class="mn-search-view-header">
    <input type="search" placeholder="Buscar programas" aria-label="Buscar programas">
  </div>
  <div class="mn-search-view-results">...</div>
</dialog>`,
        },
        {
          title: 'Fuera de lo que se desplaza',
          description: 'Si la barra está al lado del contenido y no dentro, dile cuál es.',
          lang: 'HTML',
          code: `<header
  class="mn-app-bar"
  data-mn-scroll-behavior="elevate"
  data-mn-scroll-target="episodes"
>
  <h1 class="mn-app-bar-title">Mis programas</h1>
</header>
<main id="episodes" style="overflow-y: auto">...</main>`,
        },
        {
          title: 'En React',
          description: 'Con `compress`, el título pequeño lo pone el componente.',
          lang: 'TSX',
          code: `import { AppBar, Icon, IconButton } from '@moni-labs/ui-react';

export function ShowBar({ show, onBack, onFollow }) {
  return (
    <AppBar
      variant="large"
      scrollBehavior="compress"
      title={show.name}
      subtitle={show.summary}
      leading={
        <IconButton label="Volver" onClick={onBack}>
          <Icon name="arrow-back" />
        </IconButton>
      }
      trailing={
        <IconButton label="Seguir" onClick={onFollow}>
          <Icon name="favorite" />
        </IconButton>
      }
    />
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Un `SearchBar` dentro, sin título, la convierte en una barra de búsqueda.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { ref } from 'vue';
import { AppBar, Avatar, Icon, IconButton, SearchBar } from '@moni-labs/ui-vue';

const query = ref('');
</script>

<template>
  <AppBar scroll-behavior="elevate">
    <template #leading>
      <IconButton label="Menú">
        <Icon name="menu" />
      </IconButton>
    </template>
    <SearchBar v-model="query" :leading="false" placeholder="Buscar programas" />
    <template #trailing>
      <Avatar size="s" src="ana.webp" alt="Ana Mora" />
    </template>
  </AppBar>
</template>`,
        },
        {
          title: 'Acciones que se recogen solas',
          description: 'Con `overflow`, las acciones finales que no caben en la barra pasan automáticamente a un menú.',
          lang: 'TS',
          code: `import { enhanceAppBar } from '@moni-labs/ui';

const bar = document.querySelector<HTMLElement>('.mn-app-bar')!;
enhanceAppBar(bar, {
  overflow: true,
  overflowLabel: 'Más acciones',
});`,
        },
      ],
      attributes: [
        { name: '.mn-app-bar', type: 'clase', description: 'La barra. Se queda arriba al bajar. Dentro van los botones y el título, o un `.mn-search-bar` en su lugar.' },
        { name: '.mn-app-bar-title', type: 'clase', description: 'El título, en un `<h1>`. También puede ser un logotipo.' },
        { name: '.mn-app-bar-subtitle', type: 'clase', description: 'Una línea debajo del título.' },
        { name: '.mn-app-bar-titles', type: 'clase', description: 'Junta el título y el subtítulo en una barra pequeña.' },
        { name: '.mn-app-bar-top-row / .mn-app-bar-bottom-row', type: 'clase', description: 'Las dos filas de una barra mediana o grande: los botones, y el título.' },
        { name: 'data-mn-variant', type: '"small" | "medium" | "large"', defaultVal: '"small"', description: 'En `.mn-app-bar`. Cuanto más alta, más grande es el título.' },
        { name: 'data-mn-centered', type: 'booleano', description: 'En `.mn-app-bar`. El título va en el centro.' },
        { name: 'data-mn-scroll-behavior', type: '"elevate" | "transparent" | "float" | "hide" | "compress"', description: 'En `.mn-app-bar`. Al bajar toma color (`elevate`), no tiene ninguno hasta entonces (`transparent`), solo lo toman sus botones (`float`), se va y vuelve al subir (`hide`) o encoge hasta ser pequeña (`compress`).' },
        { name: 'data-mn-scroll-target', type: 'id', description: 'En `.mn-app-bar`. Lo que se desplaza. Si no se dice, es la caja que la rodea o la página.' },
        { name: 'data-mn-threshold', type: 'número', defaultVal: '8', description: 'En `.mn-app-bar`. Cuántos píxeles hay que bajar para que se note.' },
        { name: 'data-mn-overflow', type: 'booleano', description: 'En `.mn-app-bar`. Recoge las acciones finales que no caben en un menú automático.' },
        { name: 'data-mn-overflow-label', type: 'texto', defaultVal: '"More"', description: 'En `.mn-app-bar`. Nombre accesible del botón de desbordamiento.' },
      ],
      jsApi: [
        { name: 'enhanceAppBar(el, options?)', type: '() => void', description: 'Opciones: `scrollBehavior`, `scrollTarget` (un elemento, `window` o un `id`), `threshold`, `overflow` y `overflowLabel`. Devuelve cómo quitarlo.' },
      ],
      notes: [
        'Con `compress`, repite el título en la fila de arriba con `aria-hidden="true"`: es el que se ve cuando la barra encoge.',
        'Al bajar lleva `data-mn-scrolled`, `data-mn-hidden` o `data-mn-compressed`, por si quieres cambiar algo más con CSS.',
        'Sin JavaScript no encoge ni se va.',
        'Si importas el CSS por componentes: button.min.css, navigation.min.css y, para el buscador, search.min.css.',
      ],
    },

    specs: {
      anatomy: {
        title: 'Anatomía de una barra superior',
        caption: 'Arriba, una pequeña. Abajo, una mediana con subtítulo.',
        markup: BAR_ANATOMY,
        parts: [
          { num: 1, label: 'Barra', detail: '· de lado a lado' },
          { num: 2, label: 'Botón inicial', detail: '· volver o el menú' },
          { num: 3, label: 'Acciones', detail: '· una o dos, a 48px' },
          { num: 4, label: 'Título', detail: '· una línea, o dos si es alta' },
          { num: 5, label: 'Subtítulo', detail: '· si hace falta' },
        ],
      },
      measurements: [
        { property: 'Pequeña', tokenOrAttr: '.mn-app-bar', value: '64px', note: 'Con el título de 22px' },
        { property: 'Mediana', tokenOrAttr: 'data-mn-variant="medium"', value: '112px', note: 'Con el título de 28px. Con subtítulo, 136px' },
        { property: 'Grande', tokenOrAttr: 'data-mn-variant="large"', value: '120px', note: 'Con el título de 36px. Con subtítulo, 152px' },
        { property: 'Buscador', tokenOrAttr: '.mn-search-bar', value: '56px', note: 'De ancho, hasta la mitad de la barra. En una estrecha, 312px' },
        { property: 'Logotipo', tokenOrAttr: '.mn-app-bar-title > img', value: '28px', note: 'De alto' },
        { property: 'Hasta el borde', tokenOrAttr: 'padding-inline', value: '16px', note: 'Con menos de 400px de pantalla, 12px' },
        { property: 'Entre partes', tokenOrAttr: 'gap', value: '12px', note: 'Con menos de 400px de pantalla, 8px' },
        { property: 'En un móvil en horizontal', tokenOrAttr: 'max-height: 500px', value: '56px', note: 'La mediana y la grande' },
      ],
      tokens: [
        { property: 'Barra', tokenOrAttr: '--mn-color-surface / --mn-color-on-surface', value: 'fondo / texto' },
        { property: 'Barra, al bajar', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Subtítulo', tokenOrAttr: '--mn-color-on-surface-variant', value: 'color' },
        { property: 'Buscador', tokenOrAttr: '--mn-color-surface-container / --mn-color-on-surface-variant', value: 'fondo / texto' },
        { property: 'Buscador, al bajar', tokenOrAttr: '--mn-color-surface-container-highest', value: 'color', note: 'También los botones con `float`' },
        { property: 'Capa', tokenOrAttr: '--mn-z-sticky', value: '10', note: 'Por encima del contenido' },
      ],
      states: [
        { property: 'Toma color', tokenOrAttr: '[data-mn-scrolled]', value: '8px', note: 'Más abajo del principio' },
        { property: 'Encoge', tokenOrAttr: '[data-mn-compressed]', value: '40px', note: 'Más abajo del principio. Se queda en 64px' },
        { property: 'Se va', tokenOrAttr: '[data-mn-hidden]', value: '64px', note: 'Más abajo del principio. Vuelve en cuanto se sube' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'Debajo de la barra, en lugar del color' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por sus botones, del primero al último.' },
        { keys: 'Enter / Espacio', action: 'Pulsa el botón.' },
      ],
      focus: [
        'La que se va al bajar vuelve cuando el teclado llega a uno de sus botones.',
        'Si no cabe todo, el título se corta con puntos suspensivos y los botones no encogen.',
      ],
      aria: [
        { part: 'Barra', role: 'banner', attributes: '`<header>`' },
        { part: 'Título', role: 'heading', attributes: '`<h1>`' },
        { part: 'Título pequeño de la que encoge', role: '—', attributes: 'aria-hidden="true"' },
        { part: 'Botón solo con icono', role: 'button', attributes: 'aria-label' },
      ],
      touchAndContrast: ['Cada botón responde en 48px.', 'En alto contraste, al bajar sale una línea debajo.'],
      reducedMotion: 'Con prefers-reduced-motion, encoge, se va y vuelve sin animarse.',
      verified: [
        'Cómo encoge, se va y vuelve, y el centro del título, en Chromium, Firefox y WebKit (scripts/browser-checks/layouts.ts).',
        'Nombres, roles y contraste, en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Un solo `<h1>` por página: el título de la barra.',
        'Con `hide`, sus botones no se ven mientras se baja. Si alguno hace falta siempre, usa `elevate`.',
        'Sobre una foto, da fondo a los iconos para que se vean en cualquier imagen.',
      ],
    },
    knownIssues: [],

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
      const press = (group: readonly HTMLElement[], chosen: HTMLElement | undefined) => group.forEach((other) => other.setAttribute('aria-pressed', String(other === chosen)));

      // 1. The four types, with the title at the start or in the center
      const types = one('#cmp-bar-types');
      if (types) {
        const aligns = all('[data-bar-align]');
        const metas = all('[data-bar-meta]');
        aligns.forEach((button) =>
          on(button, 'click', () => {
            press(aligns, button);
            const centered = button.dataset.barAlign === 'center';
            all('.mn-app-bar:not(:has(> .mn-search-bar))', types).forEach((bar) => bar.toggleAttribute('data-mn-centered', centered));
          }),
        );
        metas.forEach((button) =>
          on(button, 'click', () => {
            press(metas, button);
            all('.mn-app-bar-subtitle', types).forEach((line) => (line.hidden = button.dataset.barMeta === 'off'));
          }),
        );
      }

      // 2. What the bar does while the page moves
      const page = one('#cmp-bar-scroll-box');
      const bar = one('#cmp-bar-scroll-el');
      if (page && bar) {
        const tall = one('.mn-app-bar-bottom-row', bar)!;
        const small = one('.mn-app-bar-top-row > .mn-app-bar-title', bar)!;
        const banner = one('[data-bar-banner]', page)!;
        const modes = all<HTMLButtonElement>('[data-scroll-mode]');
        const places = all<HTMLButtonElement>('[data-bar-place]');
        let undo = () => {};
        const apply = (mode: NonNullable<AppBarOptions['scrollBehavior']>) => {
          undo();
          page.scrollTop = 0;
          const shrinks = mode === 'compress';
          bar.toggleAttribute('data-mn-variant', shrinks);
          if (shrinks) bar.setAttribute('data-mn-variant', 'large');
          tall.hidden = !shrinks;
          small.setAttribute('aria-hidden', String(shrinks));
          banner.hidden = mode !== 'transparent';
          undo = enhanceAppBar(bar, { scrollBehavior: mode, scrollTarget: page });
        };
        apply('compress');
        disposers.push(() => undo());
        modes.forEach((button) =>
          on(button, 'click', () => {
            press(modes, button);
            apply(button.dataset.scrollMode as NonNullable<AppBarOptions['scrollBehavior']>);
          }),
        );
        places.forEach((button) => on(button, 'click', () => page.scrollTo({ top: button.dataset.barPlace === 'end' ? page.scrollHeight : 0, behavior: 'smooth' })));
        on(page, 'scroll', () => press(places, places[page.scrollTop > 8 ? 1 : 0]));
      }

      // 3a. The main action changes the page, and the bar with it
      const list = one('#cmp-bar-list');
      if (list) {
        const faces = all('[data-list-face]', list);
        const name = one<HTMLInputElement>('input[type="text"]', list)!;
        const picks = all<HTMLInputElement>('[data-list-pick]', list);
        const save = one<HTMLButtonElement>('[data-list-save]', list)!;
        const show = (face: string) => faces.forEach((el) => (el.hidden = el.dataset.listFace !== face));
        const check = () => (save.disabled = !name.value.trim() || !picks.some((pick) => pick.checked));
        on(list, 'input', check);
        on(save, 'click', () => {
          const chosen = picks.filter((pick) => pick.checked);
          one('[data-list-name]', list)!.textContent = name.value.trim();
          one('[data-list-count]', list)!.textContent = copyText(chosen.length === 1 ? '1 episodio' : `${chosen.length} episodios`, chosen.length === 1 ? '1 episode' : `${chosen.length} episodes`);
          all('[data-list-row]', list).forEach((row, i) => (row.hidden = !picks[i]!.checked));
          show('view');
          one('[data-list-edit]', list)!.focus({ preventScroll: true });
        });
        on(one('[data-list-edit]', list), 'click', () => {
          show('edit');
          name.focus({ preventScroll: true });
        });
        on(one('[data-list-clear]', list), 'click', () => {
          name.value = '';
          picks.forEach((pick) => (pick.checked = false));
          check();
          name.focus({ preventScroll: true });
        });
      }

      // 3b. The rest wait in a menu
      const menu = one('#cmp-bar-overflow-menu');
      const opener = one('#cmp-bar-overflow-trigger');
      const rows = one('[data-ep-rows]');
      if (menu && opener && rows) {
        const episodes = all('[data-ep]', rows);
        on(menu, 'toggle' as 'click', () => opener.setAttribute('aria-expanded', String(menu.matches(':popover-open'))));
        on(menu, 'click', (event) => {
          const item = (event.target as Element).closest<HTMLElement>('[data-ep-do]');
          if (!item) return;
          const [now, next] = Array.from(item.querySelectorAll<HTMLElement>('[data-ep-label]'));
          const done = next!.hidden;
          now!.hidden = done;
          next!.hidden = !done;
          if (item.dataset.epDo === 'sort') {
            const sorted = done ? [...episodes].sort((a, b) => Number(a.dataset.ep) - Number(b.dataset.ep)) : episodes;
            rows.append(...sorted);
          } else {
            all(`[data-ep-${item.dataset.epDo}]`, rows).forEach((mark) => (mark.hidden = !done));
          }
          menu.hidePopover();
          opener.focus({ preventScroll: true });
        });
      }

      const ovBox = one('#cmp-bar-ov-box');
      const ovSlider = one<HTMLElement & { valueAsNumber: number }>('#cmp-bar-ov-slider');
      on(ovSlider, 'input', () => {
        if (ovBox && ovSlider) ovBox.style.inlineSize = `min(${ovSlider.valueAsNumber}px, 100%)`;
      });

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  /* ==========================================================================
   * 2. NAVIGATION BAR & RAIL (`navigation-bar`)
   * ========================================================================== */
  {
    slug: 'navigation-bar',
    title: 'Navigation bar y rail',
    category: 'Navegación',
    icon: ICONS.nav,
    summary: 'Las secciones principales de la app, siempre a mano y en el mismo sitio.',
    keywords: [
      'navigation-bar',
      'nav-bar',
      'navigation-rail',
      'nav-rail',
      'riel',
      'expandable',
      'horizontal',
      'vertical',
      '64dp',
      '96px',
      '256px',
      'bottom nav',
      'container query',
      'responsive',
      'adaptive',
      'pill',
      'badge',
      'fab',
    ],
    cssModule: 'navigation.min.css',
    cardPreview: `
      <div class="mn-nav-bar" aria-hidden="true" style="inline-size: min(244px, 100%); border-radius: 18px">${placeItems(PLACES.slice(0, 3), { still: true, badges: { explore: ['3', ''], faves: ['', ''] } })}</div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'La barra de navegación lleva a las secciones principales de la app; en ventanas anchas la sustituye el riel, a un lado.',
      introFigure: {
        preview: `<div style="padding-block-end: 26px">${navSketch}</div>`,
        caption: 'Los mismos destinos: a un lado en la tableta y abajo en el móvil.',
      },
      highlights: [
        'De tres a cinco destinos, cada uno con su icono y su etiqueta.',
        'El destino abierto se rellena, así siempre se sabe dónde estás.',
        'Una insignia avisa de que hay algo nuevo sin tener que entrar.',
        'El riel puede abrirse para poner las etiquetas al lado de los iconos.',
      ],
      examples: [
        {
          id: 'cmp-nbar-responsive',
          title: 'Orientación',
          description: 'En pantallas estrechas la etiqueta va bajo el icono; en las anchas, a su lado. Prueba de tres a cinco destinos.',
          preview: `<div id="cmp-nbar-widths" class="mn-stack" style="align-items: center; gap: 28px; inline-size: 100%">
            ${marked(1, slot(392, dockedScreen(PLACES, 'Secciones en vertical', { width: 392, height: 256, cover: 96, shown: 4 })))}
            ${marked(2, `<div data-nav-wide style="inline-size: 680px">${dockedScreen(PLACES, 'Secciones en horizontal', { width: 680, height: 256, cover: 96, shown: 4 })}</div>`)}
          </div>`,
          controls: optionGroup('Destinos', 'data-nav-count', [['3', '3'], ['4', '4'], ['5', '5']], 1),
          code: `<!-- Según su ancho, pone la etiqueta bajo el icono o a su lado -->
<nav class="mn-nav-bar" aria-label="Secciones">
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill">
      <!-- El icono de contorno, y el relleno para cuando estás en él -->
      <svg data-mn-when="off">...</svg>
      <svg data-mn-when="on">...</svg>
    </span>
    <span>Inicio</span>
  </a>
  <a class="mn-nav-item" href="/explore">
    <span class="mn-nav-item-pill">
      <svg data-mn-when="off">...</svg>
      <svg data-mn-when="on">...</svg>
    </span>
    <span>Explorar</span>
  </a>
  ...
</nav>`,
          legend: [
            { num: 1, label: 'Vertical', detail: '· móviles y ventanas estrechas' },
            { num: 2, label: 'Horizontal', detail: '· tabletas y ventanas anchas' },
          ],
        },
        {
          id: 'cmp-nbar-badges',
          title: 'Insignias',
          description: 'Entra en un destino con insignia: al abrirlo, desaparece.',
          preview: `<div id="cmp-nbar-news">${markedRow(
            [
              marked(1, slot(364, dockedScreen(PLACES.slice(0, 4), 'Secciones con un punto', { width: 364, height: 296, cover: 104, badges: { explore: ['', 'Explorar, hay novedades'] } }))),
              marked(2, slot(364, dockedScreen([PLACES[0]!, PLACES[3]!, PLACES[4]!], 'Secciones con un número', { width: 364, height: 296, cover: 104, badges: { friends: ['3', 'Amigos, 3 mensajes'] } }))),
            ],
            '28px',
          )}</div>`,
          controls: `<div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-nav-again>${icon(ICONS.refresh, 18)}<span>Volver a mostrarlas</span></button></div>`,
          code: `<!-- Un punto -->
<a class="mn-nav-item" href="/explore" aria-label="Explorar, hay novedades">
  <span class="mn-nav-item-pill">
    <span class="mn-badge-anchor">
      <svg>...</svg>
      <span class="mn-badge" data-mn-position="top-end" data-mn-dot></span>
    </span>
  </span>
  <span>Explorar</span>
</a>

<!-- Un número. Lo que cuenta va en el aria-label -->
<a class="mn-nav-item" href="/friends" aria-label="Amigos, 3 mensajes">
  <span class="mn-nav-item-pill">
    <span class="mn-badge-anchor">
      <svg>...</svg>
      <span class="mn-badge" data-mn-position="top-end">3</span>
    </span>
  </span>
  <span>Amigos</span>
</a>`,
          legend: [
            { num: 1, label: 'Punto', detail: '· hay algo nuevo' },
            { num: 2, label: 'Número', detail: '· cuántas cosas te esperan' },
          ],
        },
        {
          id: 'cmp-rail-demo',
          title: 'Riel',
          description: 'Ábrelo con el botón de menú. El botón de arriba crea una lista estés donde estés.',
          preview: `
            <div id="cmp-rail-app" class="doc-mini-app" style="max-inline-size: 760px; block-size: 568px; flex-direction: row; ${PLACE_SCREEN}">
              <nav class="mn-nav-rail" id="cmp-rail-live" aria-label="Secciones de la app" style="position: relative; block-size: 100%; padding-block-start: 16px">
                <button type="button" class="mn-button mn-icon-button" commandfor="cmp-rail-live" command="--toggle" aria-label="Menú">${toggleGlyph(ICONS.menu, 24, ICONS.menuOpen)}</button>
                <button type="button" class="mn-fab" id="cmp-rail-fab">${icon(ICONS.add, 24)}<span>Nueva lista</span></button>
                <span class="mn-nav-rail-section">Música</span>${placeItems(PLACES.slice(0, 4))}<span class="mn-nav-rail-section">Gente</span>${placeItems(PLACES.slice(4), { after: true })}
              </nav>
              <div class="doc-app-scroll" tabindex="0" role="group" aria-label="Pantalla de la app" style="min-inline-size: 200px; padding: 28px">${placeViews(PLACES, { cover: 104, lead: 264, column: 100 })}</div>
            </div>
          `,
          controls: `<div class="mn-row" style="align-items: center; gap: 12px 24px">${optionGroup('Riel', 'data-rail-open', [['closed', `${marker(1)}<span>Cerrado</span>`], ['open', `${marker(2)}<span>Abierto</span>`]])}${optionGroup('Destinos', 'data-rail-align', [['top', 'Arriba'], ['center', 'Centrados']])}</div>`,
          code: `<!-- Con data-mn-centered, los destinos van en el centro -->
<nav class="mn-nav-rail" id="rail" aria-label="Secciones">
  <!-- Abre y cierra el riel -->
  <button
    class="mn-button mn-icon-button"
    aria-label="Menú"
    commandfor="rail"
    command="--toggle"
  >
    <svg data-mn-when="off">...</svg>
    <svg data-mn-when="on">...</svg>
  </button>
  <button class="mn-fab">
    <svg>...</svg>
    <span>Nueva lista</span>
  </button>

  <!-- Este título solo se ve con el riel abierto -->
  <span class="mn-nav-rail-section">Música</span>
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill">
      <svg>...</svg>
    </span>
    <span>Inicio</span>
  </a>
  ...
</nav>`,
          legend: [
            { num: 1, label: 'Cerrado', detail: '· deja casi todo el ancho al contenido' },
            { num: 2, label: 'Abierto', detail: '· etiquetas al lado y grupos con título' },
          ],
        },
        {
          id: 'cmp-nav-adaptive',
          title: 'En cada ventana',
          description: 'Cambia el ancho: la barra deja paso al riel, y el riel se abre cuando sobra sitio.',
          preview: `
            <div style="inline-size: 100%">
              <div id="cmp-nav-window" class="doc-mini-app" style="max-inline-size: none; margin-inline: auto; inline-size: 860px; zoom: 0.9; ${PLACE_SCREEN}; transition: inline-size 420ms cubic-bezier(0.2, 0, 0, 1)">
                <div class="mn-shell" style="background: none; min-block-size: 0; block-size: 484px">
                  <nav class="mn-nav-rail" aria-label="Secciones, a un lado" style="position: static; block-size: 100%; padding-block: 24px 12px">${placeItems(PLACES.slice(0, 4))}</nav>
                  <div class="doc-app-scroll" tabindex="0" role="group" aria-label="Pantalla de la app" style="grid-area: main; min-inline-size: 0; padding: 24px">${placeViews(PLACES.slice(0, 4), { cover: 104, lead: 188 })}</div>
                  ${placeBar(PLACES.slice(0, 4), 'aria-label="Secciones, abajo" style="inline-size: 100%"')}
                </div>
              </div>
            </div>
          `,
          controls: optionGroup('Ventana', 'data-nav-window', [['phone', `${marker(1)}<span>Móvil</span>`], ['tablet', `${marker(2)}<span>Tableta</span>`], ['desktop', `${marker(3)}<span>Escritorio</span>`]], 2),
          code: `<!-- Enseña la barra o el riel según su ancho, nunca los dos -->
<div class="mn-shell">
  <nav class="mn-nav-rail" aria-label="Secciones">...</nav>
  <main>...</main>
  <nav class="mn-nav-bar" aria-label="Secciones">...</nav>
</div>`,
          legend: [
            { num: 1, label: 'Móvil', detail: '· barra abajo, al alcance del pulgar' },
            { num: 2, label: 'Tableta', detail: '· riel cerrado, a un lado' },
            { num: 3, label: 'Escritorio', detail: '· riel abierto' },
          ],
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'De tres a cinco destinos',
          caption: 'Todos caben con su icono y su etiqueta, y se aciertan a la primera.',
          preview: placeScreen(placeItems(PLACES.slice(0, 4), { still: true })),
        },
        {
          kind: 'dont',
          title: 'Seis o más',
          caption: 'Las etiquetas se cortan y los iconos quedan demasiado juntos.',
          preview: placeScreen(placeItems([...PLACES, { key: 'saved', path: ICONS.bookmark, label: 'Guardado' }, { key: 'setup', path: ICONS.settings, label: 'Ajustes' }], { still: true }).replaceAll('class="mn-nav-item"', 'class="mn-nav-item" style="min-inline-size: 0; padding-inline: 0"').replaceAll('class="mn-nav-item-pill"', 'class="mn-nav-item-pill" style="inline-size: 36px"')),
        },
        {
          kind: 'do',
          title: 'Etiquetas de una palabra',
          caption: 'Se leen de un vistazo, sin pararse a pensar.',
          preview: placeScreen(placeItems([PLACES[0]!, PLACES[1]!, PLACES[2]!], { still: true })),
        },
        {
          kind: 'dont',
          title: 'Frases como etiqueta',
          caption: 'No caben en su sitio y terminan en puntos suspensivos.',
          preview: placeScreen(placeItems([{ ...PLACES[0]!, label: 'Volver al inicio' }, { ...PLACES[1]!, label: 'Explorar música' }, { ...PLACES[2]!, label: 'Mis canciones favoritas' }], { still: true })),
        },
        {
          kind: 'do',
          title: 'Un solo sitio para navegar',
          caption: 'En una ventana ancha, el riel ocupa el lugar de la barra.',
          preview: placeWindow(),
        },
        {
          kind: 'dont',
          title: 'Barra y riel a la vez',
          caption: 'Son los mismos destinos dos veces: quitan sitio y hacen dudar.',
          preview: placeWindow(true),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con clases. El código hace que el riel se abra y se cierre, y que la barra se esconda al bajar.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<nav class="mn-nav-rail" id="rail" aria-label="Secciones">
  <button
    class="mn-button mn-icon-button"
    aria-label="Menú"
    commandfor="rail"
    command="--toggle"
  >
    <svg>...</svg>
  </button>
  <a class="mn-nav-item" href="/" aria-current="page">
    <span class="mn-nav-item-pill"><svg>...</svg></span>
    <span>Inicio</span>
  </a>
  <a class="mn-nav-item" href="/explore">
    <span class="mn-nav-item-pill"><svg>...</svg></span>
    <span>Explorar</span>
  </a>
</nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceNavRail } from '@moni-labs/ui';

const rail = enhanceNavRail(nav, {
  onOpenChange: ({ open }) => {
    localStorage.setItem('rail', open ? 'open' : 'closed');
  },
});

if (localStorage.getItem('rail') === 'open') rail.open();`,
        },
      ],
      examples: [
        {
          title: 'Abierto donde sobra sitio',
          description: 'En una ventana grande, el riel se abre solo.',
          lang: 'TS',
          code: `import { enhanceNavRail, observeWindowSizeClass } from '@moni-labs/ui';

const rail = enhanceNavRail(nav);

observeWindowSizeClass((size) => {
  if (size === 'large' || size === 'extra-large') rail.open();
  else rail.close();
});`,
        },
        {
          title: 'Por encima de la página',
          description: 'En un `<dialog>`, el riel sale por un lado, siempre abierto.',
          lang: 'HTML',
          code: `<button
  class="mn-button mn-icon-button"
  commandfor="places"
  command="show-modal"
  aria-label="Menú"
>
  <svg>...</svg>
</button>

<dialog class="mn-nav-rail" id="places" closedby="any" aria-label="Secciones">
  <a class="mn-nav-item" href="/" aria-current="page">...</a>
  <a class="mn-nav-item" href="/explore">...</a>
</dialog>`,
        },
        {
          title: 'Una barra que se esconde',
          description: 'Se va al bajar por la página y vuelve al subir.',
          lang: 'HTML',
          code: `<nav class="mn-nav-bar" data-mn-scroll-behavior="hide" aria-label="Secciones">
  ...
</nav>`,
        },
        {
          title: 'En React',
          description: 'Si está abierto lo sabe tu componente. El botón flotante se pliega con el riel.',
          lang: 'TSX',
          code: `import { useState } from 'react';
import { Fab, Icon, IconButton, NavItem, NavRail } from '@moni-labs/ui-react';

export function Places({ places, path, onCompose }) {
  const [open, setOpen] = useState(false);

  return (
    <NavRail label="Secciones" expanded={open}>
      <IconButton label="Menú" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="menu" />
      </IconButton>
      <Fab icon={<Icon name="edit" />} onClick={onCompose}>
        Redactar
      </Fab>
      {places.map((place) => (
        <NavItem
          key={place.path}
          href={place.path}
          current={place.path === path}
          icon={<Icon name={place.icon} />}
        >
          {place.name}
        </NavItem>
      ))}
    </NavRail>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Con `:badge="true"` sale un punto; con un número, el número.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Icon, NavBar, NavItem } from '@moni-labs/ui-vue';

defineProps<{ places: Place[]; path: string }>();
</script>

<template>
  <NavBar label="Secciones" scroll-behavior="hide">
    <NavItem
      v-for="place in places"
      :key="place.path"
      :href="place.path"
      :current="place.path === path"
      :badge="place.news"
    >
      <template #icon>
        <Icon :name="place.icon" />
      </template>
      {{ place.name }}
    </NavItem>
  </NavBar>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-nav-bar', type: 'clase', description: 'La barra, en un `<nav>`. Según su ancho, pone la etiqueta bajo el icono o a su lado.' },
        { name: '.mn-nav-rail', type: 'clase', description: 'El riel, en un `<nav>`. En un `<dialog>` sale por encima de la página, siempre abierto.' },
        { name: '.mn-nav-item', type: 'clase', description: 'Un destino, en un enlace o un botón.' },
        { name: '.mn-nav-item-pill', type: 'clase', description: 'Rodea el icono. Es lo que se rellena cuando estás en ese destino.' },
        { name: '.mn-nav-rail-section', type: 'clase', description: 'El título de un grupo de destinos. Solo se ve con el riel abierto.' },
        { name: 'aria-current', type: '"page"', description: 'En el destino en el que estás. Lo pone tu página.' },
        { name: 'aria-disabled', type: '"true"', description: 'En un destino. Se ve, pero no se puede pulsar.' },
        { name: 'data-mn-when', type: '"on" | "off"', description: 'En un icono de un destino o de un botón. Con `on` solo se ve cuando estás en él, o cuando el botón está elegido o abierto; con `off`, el resto del tiempo.' },
        { name: 'data-mn-expanded', type: 'booleano', description: 'En `.mn-nav-rail`. Está abierto, con las etiquetas al lado de los iconos.' },
        { name: 'data-mn-centered', type: 'booleano', description: 'En `.mn-nav-rail`. Los destinos van en el centro de su alto.' },
        { name: 'data-mn-indicator', type: '"hug" | "full"', defaultVal: '"hug"', description: 'En `.mn-nav-rail`. Abierto, el fondo del destino se ajusta a su texto (`hug`) o va de lado a lado (`full`).' },
        { name: 'data-mn-edge', type: '"start" | "end"', defaultVal: '"start"', description: 'En `.mn-nav-rail`. El lado en el que va dentro de un `.mn-shell`, o por el que sale si es un `<dialog>`.' },
        { name: 'data-mn-scroll-behavior', type: '"hide"', description: 'En `.mn-nav-bar`. Se va al bajar por la página y vuelve al subir.' },
        { name: 'data-mn-scroll-target', type: 'id', description: 'En `.mn-nav-bar`. Lo que se desplaza. Si no se dice, es la caja que la rodea o la página.' },
        { name: 'data-mn-force', type: 'booleano', description: 'En la barra o el riel de un `.mn-shell`. Se ve siempre, mida lo que mida.' },
        { name: '--mn-nav-rail-expanded-width', type: 'medida', defaultVal: '256px', description: 'El ancho del riel abierto, entre 220px y 360px.' },
      ],
      jsApi: [
        { name: 'enhanceNavRail(el, options?)', type: 'NavRailHandle', description: 'Opciones: `onOpenChange`. Devuelve cómo quitarlo, con `open()`, `close()` y `toggle()`.' },
        { name: 'enhanceNavBar(el, options?)', type: '() => void', description: 'Opciones: `scrollBehavior` y `scrollTarget` (un elemento, `window` o un `id`). Devuelve cómo quitarlo.' },
      ],
      events: [
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'En el riel. Se ha abierto o cerrado: `{ open }`. No sube por la página.' },
      ],
      notes: [
        'El botón que abre el riel puede estar en cualquier sitio de la página: `commandfor` lleva el `id` del riel, y `command`, `--toggle`, `--open` o `--close`.',
        'Un `.mn-fab` dentro del riel se pliega y se despliega con él.',
        'Dentro de un `.mn-shell` se ve la barra o el riel, según su ancho.',
        'Si importas el CSS por componentes: navigation.min.css y, para los botones del riel, button.min.css y fab-toolbar.min.css.',
      ],
    },

    specs: {
      anatomy: {
        title: 'Anatomía de la barra y del riel',
        caption: 'A la izquierda, un riel cerrado. A la derecha, una barra y un riel abierto.',
        markup: NAV_ANATOMY,
        parts: [
          { num: 1, label: 'Botón de menú', detail: '· abre el riel' },
          { num: 2, label: 'Botón flotante', detail: '· si hace falta' },
          { num: 3, label: 'Riel', detail: '· a un lado' },
          { num: 4, label: 'Barra', detail: '· abajo' },
          { num: 5, label: 'Indicador', detail: '· dónde estás' },
          { num: 6, label: 'Insignia', detail: '· un número o un punto' },
          { num: 7, label: 'Destino', detail: '· icono y etiqueta' },
          { num: 8, label: 'Título de un grupo', detail: '· en el riel abierto' },
        ],
      },
      measurements: [
        { property: 'Barra', tokenOrAttr: '.mn-nav-bar', value: '64px', note: 'En un `.mn-shell`, con el móvil en horizontal, 48px' },
        { property: 'Riel', tokenOrAttr: '.mn-nav-rail', value: '96px', note: 'Abierto, 256px' },
        { property: 'Indicador', tokenOrAttr: '.mn-nav-item-pill', value: '56 × 32px', note: 'Con la etiqueta al lado, 40px de alto en la barra y 56px en el riel' },
        { property: 'Icono', tokenOrAttr: '.mn-nav-item-pill > svg', value: '24px', note: 'A 4px de la etiqueta. En el riel abierto, a 8px' },
        { property: 'Destino del riel', tokenOrAttr: '.mn-nav-item', value: '64px', note: 'De alto, con 4px entre uno y otro. Abierto, 56px' },
        { property: 'Encima de los destinos', tokenOrAttr: 'margin-block-end', value: '40px', note: 'Desde los botones del riel' },
        { property: 'Etiqueta al lado', tokenOrAttr: '.mn-nav-bar', value: '600px', note: 'Desde ese ancho de la barra' },
        { property: 'Barra o riel', tokenOrAttr: '.mn-shell', value: '600px', note: 'Más estrecho, la barra. Desde ahí, el riel' },
      ],
      tokens: [
        { property: 'Barra', tokenOrAttr: '--mn-color-surface-container / --mn-color-on-surface-variant', value: 'fondo / texto' },
        { property: 'Riel', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-outline-variant', value: 'fondo / línea' },
        { property: 'Riel por encima', tokenOrAttr: '--mn-color-surface-container / --mn-elevation-2', value: 'fondo / sombra' },
        { property: 'Destino en el que estás', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / icono' },
        { property: 'Su etiqueta', tokenOrAttr: '--mn-color-secondary', value: 'color', note: 'Al lado del icono, el mismo color que él' },
        { property: 'Insignia', tokenOrAttr: '--mn-color-error / --mn-color-on-error', value: 'fondo / texto' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px' },
        { property: 'Destino en el que estás', tokenOrAttr: '[aria-current="page"]', value: 'color', note: 'El fondo se abre desde el centro' },
        { property: 'Deshabilitado', tokenOrAttr: '[aria-disabled="true"]', value: '38%' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'El destino en el que estás toma el color de selección del sistema' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por los botones y los destinos, uno a uno.' },
        { keys: 'Enter', action: 'Va al destino.' },
        { keys: 'Enter / Espacio', action: 'En el botón de menú, abre y cierra el riel.' },
      ],
      focus: [
        'Al abrir y cerrar el riel, el foco se queda en su botón.',
        'La barra que se esconde al bajar vuelve cuando el teclado llega a ella.',
      ],
      aria: [
        { part: 'Barra o riel', role: 'navigation', attributes: '`<nav>`, aria-label' },
        { part: 'Destino en el que estás', role: 'link', attributes: 'aria-current="page"' },
        { part: 'Destino con insignia', role: 'link', attributes: 'aria-label' },
        { part: 'Botón de menú', role: 'button', attributes: 'aria-label, aria-expanded' },
      ],
      touchAndContrast: [
        'Cada destino responde en 48px o más. En el riel, de lado a lado.',
        'El destino en el que estás se distingue por el fondo, el color y el icono relleno, no solo por el color.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el riel se abre y la barra se esconde sin animarse.',
      verified: [
        'Cómo se abre el riel, con su botón flotante y sus iconos, y cómo se esconde la barra, en Chromium, Firefox y WebKit (scripts/browser-checks/layouts.ts).',
        'Nombres, roles y contraste, en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'El nombre del botón de menú no cambia: si el riel está abierto ya lo dice `aria-expanded`, que pone la librería.',
        'Una insignia es solo un número: di qué cuenta en el `aria-label` del destino.',
        'Si hay más de un `<nav>` en la página, da a cada uno un nombre distinto.',
      ],
    },
    knownIssues: [],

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

      /** Opens a place in every bar and screen of a demo. Once inside, its badge has done its job. */
      const bindPlaces = (root: HTMLElement) => {
        const go = (key: string) => {
          all('[data-nav-go]', root).forEach((item) => {
            if (item.dataset.navGo !== key) return item.removeAttribute('aria-current');
            item.setAttribute('aria-current', 'page');
            item.removeAttribute('aria-label');
            const badge = one('.mn-badge', item);
            if (badge) badge.hidden = true;
          });
          all('[data-nav-view]', root).forEach((view) => {
            view.hidden = view.dataset.navView !== key;
            if (!view.hidden) view.parentElement!.scrollTop = 0;
          });
        };
        on(root, 'click', (event) => {
          const item = (event.target as Element).closest<HTMLElement>('[data-nav-go]');
          if (item) go(item.dataset.navGo!);
        });
        return go;
      };

      // 1. The same bar, narrow and wide, with three to five places
      const widths = one('#cmp-nbar-widths');
      if (widths) {
        const go = bindPlaces(widths);
        // A wide bar only makes sense at its width: on a phone the picture shrinks instead.
        const wide = one('[data-nav-wide]', widths)!;
        const shrink = new ResizeObserver(() => (wide.style.zoom = String(Math.min(1, widths.clientWidth / 680))));
        shrink.observe(widths);
        disposers.push(() => shrink.disconnect());
        const counts = all('[data-nav-count]');
        counts.forEach((button) =>
          on(button, 'click', () => {
            press(counts, button);
            const count = Number(button.dataset.navCount);
            all('.mn-nav-bar', widths).forEach((bar) =>
              all('[data-nav-go]', bar).forEach((item, i) => {
                item.hidden = i >= count;
                if (item.hidden && item.hasAttribute('aria-current')) go('home');
              }),
            );
          }),
        );
      }

      // 2. Badges leave as you enter, and can be brought back
      const news = one('#cmp-nbar-news');
      if (news) {
        const screens = all('.doc-mini-app', news).map(bindPlaces);
        on(one('[data-nav-again]'), 'click', () => {
          screens.forEach((go) => go('home'));
          all('[data-nav-say]', news).forEach((item) => {
            item.setAttribute('aria-label', item.dataset.navSay!);
            one('.mn-badge', item)!.hidden = false;
          });
        });
      }

      // 3. A rail that opens, with a button of its own
      const rail = one('#cmp-rail-live');
      const railApp = one('#cmp-rail-app');
      if (rail && railApp) {
        const go = bindPlaces(railApp);
        const fab = one('#cmp-rail-fab', rail)!;
        const states = all('[data-rail-open]');
        const live = enhanceNavRail(rail, { onOpenChange: ({ open }) => press(states, states[open ? 1 : 0]!) });
        disposers.push(live);
        // On a phone it opens over the screen, so choosing a place or tapping outside closes it
        on(railApp, 'click', (event) => {
          const at = event.target as Element;
          if (getComputedStyle(rail).position === 'absolute' && (!rail.contains(at) || at.closest('[data-nav-go], #cmp-rail-fab'))) live.close();
        });
        states.forEach((button) => on(button, 'click', () => (button.dataset.railOpen === 'open' ? live.open() : live.close())));
        const aligns = all('[data-rail-align]');
        aligns.forEach((button) =>
          on(button, 'click', () => {
            press(aligns, button);
            rail.toggleAttribute('data-mn-centered', button.dataset.railAlign === 'center');
          }),
        );
        let made = 0;
        on(fab, 'click', () => {
          const rows = one('[data-nav-view="lists"] [data-nav-rows]', railApp)!;
          const row = rows.firstElementChild!.cloneNode(true) as HTMLElement;
          const [title, meta] = Array.from(row.querySelectorAll<HTMLElement>('.mn-truncate'));
          made += 1;
          title!.textContent = copyText(`Lista nueva ${made}`, `New playlist ${made}`);
          meta!.textContent = copyText('Sin canciones', 'No songs yet');
          rows.prepend(row);
          go('lists');
        });
      }

      // 4. A window that changes its width; the library decides which navigation it gets
      const frame = one('#cmp-nav-window');
      const room = frame?.parentElement;
      if (frame && room) {
        const WIDTH = { phone: 360, tablet: 640, desktop: 860 } as const;
        const sizes = all<HTMLButtonElement>('[data-nav-window]');
        bindPlaces(frame);
        let size: keyof typeof WIDTH = room.clientWidth < 600 ? 'phone' : 'desktop';
        const fit = () => {
          const space = room.clientWidth;
          frame.style.zoom = String(Math.min(1, space / (space < 600 ? WIDTH[size] : WIDTH.desktop)));
          frame.style.inlineSize = `${WIDTH[size]}px`;
          one('.mn-nav-rail', frame)!.toggleAttribute('data-mn-expanded', size === 'desktop');
        };
        const choose = (button: HTMLButtonElement) => {
          size = button.dataset.navWindow as keyof typeof WIDTH;
          press(sizes, button);
          fit();
        };
        sizes.forEach((button) => on(button, 'click', () => choose(button)));
        choose(sizes.find((button) => button.dataset.navWindow === size)!);
        const observer = new ResizeObserver(fit);
        observer.observe(room);
        disposers.push(() => observer.disconnect());
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },
];

