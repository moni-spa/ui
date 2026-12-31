import { barIcons } from './common.ts';
import { G, type NavItem, appBar, box, btn, col, cover, duo, fab, grow, ib, map, menu, more, mute, nav, panel, phone, pic, rail, railMenu, row, tablet, tabs, tag, thumb, tone, tr, tx, uid, veil } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
const music = (): readonly NavItem[] => [[tr('Inicio', 'Home'), G.home], [tr('Explorar', 'Browse'), G.explore], ['Radio', G.radio], [tr('Biblioteca', 'Library'), G.library]];
const TRACKS = ['summer air', 'slow down', 'fahrenheit', 'complications', 'family tree', 'hooper', 'still', 'moire', 'low tide', 'paper boat'];
const track = (i: number, by = 'water house') => row([tx('title-medium', String(i + 1), 'inline-size: 18px'), col([tx('body-large', TRACKS[i % TRACKS.length]!), mute('body-medium', by)], 0, 'flex: 1'), more({ v: 'tonal', w: 'narrow' })], 16, 'padding: 8px 4px');
const tracks = (from = 0, n = 3) => Array.from({ length: n }, (_, i) => track(i + from)).join('');
const player = () => row([btn(tr('Reproducir', 'Play'), { s: 'm', i: G.play, style: 'flex: 1' }), ib(tr('Aleatorio', 'Shuffle'), G.shuffle, { v: 'tonal', s: 'm', style: tone('tertiary') }), more({ v: 'tonal', s: 'm', w: 'narrow', style: tone('primary') })], 8);
const app = (dock: string, body = tracks(0, 4), o: PhoneOptions = {}) => phone(body, { w: 400, gap: 4, pad: '16px 20px 0', dock, ...o });
const news = (paper: string, color: string, title: string, photo: PhotoMediaKey) =>
  box(row([col([tx('title-medium', paper, `color: ${color}; font-weight: 800`), tx('title-medium', title)], 4, 'flex: 1'), thumb(photo, 92, 16)], 12, 'align-items: flex-start') + row([tag(tr('Para ti · hace 2 horas', 'Personalized · 2 hours ago'), 'secondary'), grow, more({ s: 'xs', v: 'tonal' }), ib(tr('Compartir', 'Share'), G.share, { s: 'xs', v: 'tonal' })], 6), 'display: flex; flex-direction: column; gap: 12px; padding: 14px; border-radius: 20px; background: var(--mn-color-surface-bright)');
const travel = (n = 3, marks: readonly (string | true | undefined)[] = []): readonly NavItem[] =>
  ([[tr('Explorar', 'Explore'), G.explore], [tr('Ir', 'Go'), G.car], [tr('Guardado', 'Saved'), G.bookmark], [tr('Avisos', 'News'), G.notifications]] as const).slice(0, n).map(([label, path], i) => [label, path, marks[i]]);
/** Bar with nothing around it. */
const bare = (items: readonly NavItem[], on = 0, w = 340, a = '') => box(nav(items, on, { a }), `inline-size: ${w}px; max-inline-size: calc(100% - 24px)`);
const albums = () => {
  const one = (p: PhotoMediaKey, a: string, b: string) => col([pic(p, { h: 130, r: 14 }), tx('title-small', a), mute('body-small', b)], 2, 'flex: 1');
  return row([one('botanicalStudio', tr('Explosión floral', 'Floral Explosion'), 'Dream House'), one('oceanWaves', tr('Pradera astral', 'Astral Meadow'), 'Space Walk')], 10) + row([one('ceramicMug', 'Traveler', 'metro nome'), one('mountainDawn', tr('Escalera a la luna', 'Moon Ladder'), 'Lonely Mountain')], 10);
};

/* ---------- rail ---------- */

const clock = (on = 2, names: readonly string[] = [tr('Alarma', 'Alarm'), tr('Reloj', 'Clock'), tr('Temporizador', 'Timer'), tr('Cronómetro', 'Stopwatch')]): [readonly NavItem[], number] => [[G.alarm, G.schedule, G.hourglass, G.timer].map((g, i) => [names[i]!, g] as const), on];
const addTimer = () => fab(tr('Añadir', 'Add timer'), G.hourglass, { text: tr('Añadir', 'Add timer'), v: 'primary-container' });
const watch = (o: { open?: boolean; fab?: boolean; on?: number; menu?: boolean; foot?: string; lead?: string; a?: string; style?: string; names?: readonly string[] } = {}) => {
  const [items, on] = clock(o.on ?? 2, o.names);
  const id = uid('rail');
  return rail(items, on, { expanded: o.open, top: `${o.lead ?? ''}${o.menu === false ? '' : railMenu(id)}${o.fab === false ? '' : addTimer()}`, foot: o.foot, a: `id="${id}" ${o.a ?? ''}`, style: `--mn-nav-rail-expanded-width: 220px${o.style ? `; ${o.style}` : ''}` });
};
const hour = (extra = '') => `<div class="of-hour"><span>8:46</span>${extra}</div>`;
/** Tablet with a rail beside the big clock. */
const clockApp = (side: string, o: PhoneOptions = {}, body = hour()) => phone(body, { at: 'top', w: 700, pad: '48px 20px 0 0', status: false, side, ...o });
const railOnly = (side: string, o: PhoneOptions = {}) => clockApp(side, { w: 300, at: 'mid', pad: '20px 20px 20px 0', ...o });

export const navigationBar: OfficialGuide = {
  slug: 'navigation-bar',
  cover: () =>
    cover('navigation', phone(news(tr('The Daily', 'The Daily'), 'var(--mn-color-tertiary)', tr('El largo viaje de los coyotes por Norteamérica', 'The long journey of Coyotes in North America'), 'desertDunes') + news('Tomorrow Today', '#4a5de8', tr('El código genético de los árboles más famosos de California', 'Genetic code for California’s iconic trees uncovered'), 'forestTrail'), { w: 420, gap: 8, pad: '10px 12px', bg: 'var(--mn-color-surface-container-low)', dock: nav([[tr('Noticias', 'News'), G.doc], ['Global', G.globe], [tr('Para ti', 'For you'), G.star], [tr('Tendencias', 'Trending'), G.trending]], 2) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(861, 'Se adapta al ancho: en pantallas medianas, icono y texto van juntos.', 'It adapts to different breakpoints: on medium screens, icon and label go side by side.', () => `<div class="of-duo" style="gap: 16px; --of-small: 0.68">${app(nav(music(), 0, { a: 'data-of-snug' }), player() + tracks(0, 5), { w: 340 })}${app(nav(music()), tracks(1, 7), { w: 620 })}</div>`, { h: 380 }),
      fig(862, 'De tres a cinco destinos.', 'It can have three to five destinations.', () => app(nav(music())), { h: 320, wide: false }),
      fig(863, 'Para las secciones principales, en el móvil o en la tableta.', 'For top-level destinations, on mobile or tablet.', () => app(nav(music()), tracks(3, 4), { w: 700 }), { h: 320 }),
      no(865, 'Más de cinco destinos no caben.', 'Avoid putting more than five items.', () => app(nav([...music(), [tr('Listas', 'Playlists'), G.bullets], [tr('Favoritos', 'Favs'), G.favorite], [tr('Más', 'More'), G.moreVert]]), ''), { h: 300 }),
      no(866, 'No quites las etiquetas.', 'Don’t remove the labels.', () => app(nav(music(), 0, { a: 'data-of-mute' })), { h: 300 }),
      no(867, 'Para menos de tres destinos, usa pestañas.', 'For fewer than three destinations, use tabs instead.', () => app(nav([music()[1]!, music()[3]!])), { h: 300 }),
      no(869, 'Los destinos no se mueven ni se desplazan.', 'Destinations have fixed positions: don’t scroll them.', () => app(nav(music(), 0, { a: 'data-of-astray-bar' }), tracks(1, 4)), { h: 300 }),
      fig(868, 'La barra cambia de página; las pestañas, de contenido dentro de ella.', 'Use navigation for distinct pages and tabs for related content within a page.', () => phone(albums() + albums(), { at: 'full', w: 380, pad: '12px 14px', gap: 10, top: appBar(tr('Biblioteca de Sam', 'Sam’s Library'), { end: barIcons('more') }) + tabs([tr('Listas', 'Playlists'), tr('Artistas', 'Artists'), tr('Discos', 'Albums'), tr('Canciones', 'Songs')], 2), dock: nav(music(), 3) }), { h: 760 }),
    ),
    part(
      'Iconos e indicador',
      'Icons and active indicator',
      yes(873, 'Icono relleno en el destino activo.', 'Use filled icons when the item is active.', () => bare(travel()), { bg: 'dots', h: 260 }),
      care(874, 'Si no hay versión rellena, que sea más grueso.', 'If there’s no filled version, the icon’s weight must increase.', () => bare([[tr('Recientes', 'Recents'), G.schedule], [tr('Contactos', 'Contacts'), G.group], [tr('Buzón', 'Voicemail'), G.at]], 2), { bg: 'dots', h: 260 }),
      no(875, 'No uses varios colores: cuesta ver cuál está activo.', 'Don’t use multiple or low-contrast colors: they hide the active item.', () => app(nav(music(), 0, { a: 'data-of-rainbow' })), { h: 300 }),
      yes(876, 'El indicador, solo en el destino activo.', 'Use the active indicator only for the active destination.', () => bare(travel(4), 0, 380), { bg: 'dots', dark: true, h: 260 }),
      no(877, 'No lo pongas en más de uno a la vez.', 'Don’t use it for more than one destination at a time.', () => bare(travel(4), 0, 380).replaceAll('class="mn-nav-item">', 'class="mn-nav-item" aria-current="page">'), { bg: 'dots', dark: true, h: 260 }),
    ),
    part(
      'Etiquetas y avisos',
      'Labels and badges',
      fig(878, 'Etiquetas cortas y claras.', 'Label text must be brief and clear.', () => phone(albums(), { w: 400, pad: '14px', dock: nav(music(), 3) }), { h: 340 }),
      yes(879, 'Una palabra que diga a dónde va.', 'Identify the purpose of a destination briefly.', () => app(nav(music())), { h: 300 }),
      no(880, 'No la cortes ni la partas en dos líneas.', 'Don’t wrap or truncate text.', () => app(nav([[tr('Catálogo musical', 'Music Catalog'), G.home], ...music().slice(1)], 0, { a: 'data-of-tight' })), { h: 300 }),
      no(881, 'Tampoco la encojas para que quepa.', 'Don’t shrink longer text to fit on a single line.', () => app(nav([[tr('Catálogo musical', 'Music Catalog'), G.home], ...music().slice(1)], 0, { a: 'data-of-small' }).replace('class="mn-nav-item"', 'class="mn-nav-item" data-of-long')), { h: 300 }),
      fig(882, 'Un punto avisa de algo nuevo; un número dice cuánto.', 'A small badge indicates an update; a large one, the amount.', () => bare(travel(3, [undefined, true, '3']), 0, 360), { bg: 'dots', dark: true, h: 260, wide: false }),
      fig(883, 'En horizontal también van sobre el icono.', 'They overlap the icon in horizontal items too.', () => box(nav(travel(3, [undefined, true, '3']), 0), 'inline-size: 620px; flex-shrink: 0; zoom: calc(0.72 * var(--of-fit, 1))'), { bg: 'dots', dark: true, h: 260, wide: false }),
    ),
    part(
      'Dónde va',
      'Placement',
      yes(884, 'El FAB, encima y a la derecha.', 'The FAB should be right-aligned above the navigation bar.', () => phone(albums(), { w: 400, pad: '14px', dock: nav(music(), 3), float: fab(tr('Buscar', 'Search'), G.search, { v: 'primary-container' }) }), { h: 340 }),
      no(885, 'No tapes la barra con él.', 'Don’t cover the navigation bar with a FAB.', () => phone(albums(), { w: 400, pad: '14px', dock: nav(music(), 3), float: fab(tr('Buscar', 'Search'), G.search, { v: 'primary-container', style: 'translate: -92px 62px' }) }), { h: 340 }),
      no(889, 'En el escritorio, mejor un riel o pestañas.', 'Don’t use it for desktop layouts: use a navigation rail or tabs.', () => tablet(row([col([tx('title-medium', tr('Biblioteca de Sam', 'Sam’s library')), albums()], 10, 'inline-size: 260px; padding: 14px; border-radius: 20px; background: var(--mn-color-surface-container-low)'), col([row([pic('alpineCamp', { w: 130, h: 110, r: 14 }), col([tx('headline-medium', 'Concrete Movements'), mute('body-medium', tr('Lista de Sam', 'Playlist by Sam')), row([btn(tr('Reproducir', 'Play'), { i: G.play }), ib(tr('Aleatorio', 'Shuffle'), G.shuffle, { v: 'tonal' })], 8)], 6)], 16), tracks(0, 4)], 10, 'flex: 1')], 20, 'align-items: flex-start'), { at: 'full', w: 740, pad: '16px', status: false, dock: nav(music(), 3) }), { wide: true, h: 460 }),
      fig(893, 'Se esconde al bajar y vuelve al subir. Desplázate.', 'Scrolling down can hide it; scrolling up reveals it. Give it a scroll.', () => phone(tracks(0, 10), { at: 'full', w: 380, gap: 4, pad: '16px 20px 90px', status: false, scroll: true, dock: nav(music(), 3, { a: 'data-of-hides data-of-scroll="hide"' }) }), { h: 420 }),
    ),
    part(
      'Riel de navegación',
      'Navigation rail',
      fig(952, 'Lo mismo, en vertical, para pantallas medianas y grandes.', 'The same idea, vertical, for medium and large screens.', () => phone('', { at: 'mid', w: 720, side: rail([[tr('Explorar', 'Explore'), G.explore], [tr('Sitios', 'Places'), G.store], [tr('Guardado', 'Saved'), G.bookmark], [tr('Aportar', 'Contribute'), G.add], [tr('Avisos', 'Notifications'), G.notifications, true]], 0, { top: fab(tr('Cómo llegar', 'Directions'), G.directions, { v: 'tertiary-container' }), style: 'padding-block: 20px 12px' }) }).replace('<div class="of-screen" style="padding: 16px; gap: 12px">', `<div class="of-screen" style="padding: 0">${map('100%', [[62, 78]])}`), { h: 480 }),
      fig(957, 'El botón de menú lo abre y lo cierra. Púlsalo.', 'The menu icon expands and collapses it. Tap it.', () => duo(clockApp(watch(), { w: 320 }), clockApp(watch({ open: true }), { w: 370 }), 14), { h: 520 }),
      fig(958, 'Plegado, es la única navegación a la vista.', 'Collapsed, it’s the only visible navigation element.', () => clockApp(watch(), { w: 680 }), { h: 580 }),
      fig(959, 'Desplegado, ocupa su sitio en pantallas grandes o va por encima en las pequeñas.', 'Expanded, it sits beside content on large screens or over it on small ones.', () =>
        duo(
          clockApp(watch({ open: true }), { w: 330 }),
          phone(hour(), { at: 'top', w: 350, status: false, pad: '16px', over: veil(watch({ open: true, a: 'data-of-panel="rail"', style: 'background: var(--mn-color-surface-container); border-radius: 0 16px 16px 0; margin-inline-end: auto' }), { panel: 'rail', align: 'stretch', pad: '0' }) }),
          14,
        ), { h: 464 }),
      fig(962, 'Siempre en el lado donde empieza la lectura.', 'Place it on the leading edge of the window.', () => duo(`<div class="of-duo" dir="rtl" style="flex: 0 0 358px; inline-size: 358px; margin-inline: -14px">${railOnly(watch({ menu: false, fab: false, names: ['אזעקה', 'שעון', 'טיימר', 'סטופר'] }), { w: 330 })}</div>`, railOnly(watch({ menu: false, fab: false }), { w: 330 }), 20), { h: 420 }),
      no(963, 'No lo pongas en horizontal: para eso está la barra.', 'Don’t use it horizontally: use a navigation bar instead.', () => phone(hour().replace('class="of-hour"', 'class="of-hour" style="font-size: 110px"') + row([btn('+1:00', { s: 'm' }), ib(tr('Borrar', 'Delete'), G.delete, { v: 'filled', s: 'm' }), grow, ib(tr('Parar', 'Stop'), G.pause, { v: 'tonal', s: 'l' })], 8), { at: 'full', w: 400, top: nav(clock()[0], 2, { style: 'background: transparent', a: 'data-of-snug' }) }), { h: 480 }),
      fig(964, 'Los destinos, arriba o centrados.', 'Destinations can be top or center aligned.', () => duo(...([ '', 'data-mn-centered'].map((a) => clockApp(watch({ open: true, a, style: '--mn-nav-rail-expanded-width: 176px' }), { w: 194, at: 'full', home: false }, '')) as [string, string]), 14), { h: 620, wide: false }),
    ),
    part(
      'FAB e indicador del riel',
      'Rail: FAB and active indicator',
      yes(966, 'El FAB, arriba.', 'A top-aligned FAB.', () => clockApp(watch(), { w: 360 }, ''), { h: 580 }),
      no(967, 'Debajo de los destinos, no.', 'Avoid placing the FAB below navigation items.', () => clockApp(watch({ fab: false, foot: fab(tr('Añadir', 'Add timer'), G.hourglass, { v: 'primary-container', style: 'margin-block-start: 24px' }) }), { w: 360 }, ''), { h: 580 }),
      care(968, 'Un logotipo se puede confundir con un botón.', 'Logos might be confused with an action or destination.', () => clockApp(watch({ lead: `<span aria-hidden="true" style="display: grid; place-items: center; inline-size: 28px; block-size: 28px; border: 2px solid var(--mn-color-primary); border-radius: 50%; color: var(--mn-color-primary); font-weight: 800; font-size: 14px">M</span>` }), { w: 400 }), { h: 580 }),
      yes(969, 'El indicador marca solo la página abierta.', 'Use the active indicator only for the current page.', () => railOnly(watch({ menu: false, fab: false }), { w: 360 }), { h: 380 }),
      no(970, 'Marcar varias confunde.', 'Don’t use it for more than one item at a time.', () => railOnly(watch({ menu: false, fab: false }), { w: 360 }).replaceAll('class="mn-nav-item">', 'class="mn-nav-item" aria-current="page">'), { h: 380 }),
      fig(971, 'Desplegado, el indicador se ajusta al contenido.', 'The indicator hugs contents in the expanded rail.', () => railOnly(watch({ open: true, menu: false, fab: false, on: 1 }), { w: 330 }).replace('<div class="of-main">', '<div class="of-main" style="border-inline-start: 1px solid var(--mn-color-outline-variant)">').replace(hour(), ''), { h: 380, wide: false }),
      fig(972, 'O llena todo el ancho, si lo prefieres.', 'Or it can fill the container.', () => railOnly(watch({ open: true, menu: false, fab: false, on: 1, a: 'data-mn-indicator="full"' }), { w: 330 }).replace('<div class="of-main">', '<div class="of-main" style="border-inline-start: 1px solid var(--mn-color-outline-variant)">').replace(hour(), ''), { h: 380, wide: false }),
      fig(974, 'El activo lleva indicador, icono relleno y un color más marcado.', 'Selected items have an active indicator, a filled icon, and a more prominent color.', () => box(nav([[tr('Alarma', 'Alarm'), G.alarm], [tr('Reloj', 'Clock'), G.schedule]], 0, { a: 'data-of-mute' }), 'inline-size: 300px; max-inline-size: calc(100% - 24px)'), { bg: 'dots', h: 180 }),
    ),
    part(
      'Etiquetas y tamaños del riel',
      'Rail: labels and sizes',
      yes(975, 'Etiquetas claras y breves.', 'Write clear and concise labels.', () => railOnly(watch({ menu: false, fab: false }), { w: 340 }).replace(hour(), ''), { dark: true, h: 360 }),
      care(976, 'Si no hay otra, parte la frase en dos líneas.', 'Break up longer phrases into two lines if necessary.', () => railOnly(watch({ menu: false, fab: false, on: 1, names: [tr('Alarma', 'Alarm'), tr('Zonas horarias', 'World time zones'), tr('Temporizador', 'Timer'), tr('Cronómetro', 'Stopwatch')], a: 'data-of-two' }), { w: 340 }).replace(hour(), ''), { dark: true, h: 360 }),
      no(977, 'No la cortes con puntos suspensivos.', 'Don’t truncate the label.', () => railOnly(watch({ menu: false, fab: false, on: 1, names: [tr('Alarma', 'Alarm'), tr('Zonas horarias', 'World time zones'), tr('Temporizador', 'Timer'), tr('Cronómetro', 'Stopwatch')], a: 'data-of-tight' }), { w: 340 }).replace(hour(), ''), { dark: true, h: 360 }),
      no(978, 'Ni reduzcas la letra.', 'Don’t reduce the type size.', () => railOnly(watch({ menu: false, fab: false, on: 1, names: [tr('Alarma', 'Alarm'), tr('Zonas horarias', 'World time zones'), tr('Temporizador', 'Timer'), tr('Cronómetro', 'Stopwatch')], a: 'data-of-small' }).replace('aria-current="page"', 'aria-current="page" data-of-long'), { w: 340 }).replace(hour(), ''), { dark: true, h: 360 }),
      fig(979, 'Punto, número o número con tope.', 'A small badge, a number, or a maximum count.', () => {
        const items = (): readonly NavItem[] => ([undefined, true, '3', '123'] as const).map((m) => [tr('Texto', 'Label'), G.star, m] as const);
        return duo(railOnly(rail(items(), 0), { w: 300 }).replace(hour(), ''), railOnly(rail(items(), 0, { expanded: true, style: '--mn-nav-rail-expanded-width: 220px' }), { w: 340 }).replace(hour(), ''), 20);
      }, { h: 380 }),
      fig(980, 'Un divisor lo separa del contenido.', 'A divider makes the rail distinct from other content.', () => phone('', { at: 'mid', w: 700, side: watch({ open: true, menu: false, fab: false, on: 1, style: 'border-inline-end: 1px solid var(--mn-color-outline-variant)' }) }).replace('<div class="of-screen" style="padding: 16px; gap: 12px">', `<div class="of-screen" style="padding: 0">${map('100%', [[45, 60]])}`), { h: 380 }),
      fig(982, 'Barra en pantallas pequeñas; riel en las grandes.', 'On smaller devices, a navigation bar. On larger displays, a rail.', () =>
        duo(
          phone(hour().replace('class="of-hour"', 'class="of-hour" style="font-size: 100px"') + row([btn('+1:00', { s: 'm' }), ib(tr('Borrar', 'Delete'), G.delete, { v: 'filled', s: 'm' }), grow, ib(tr('Añadir', 'Add'), G.add, { v: 'tonal', s: 'm' })], 8), { w: 384, pad: '0 14px 12px', dock: nav(clock()[0], 2, { a: 'data-of-snug' }) }),
          clockApp(watch(), { w: 290 }),
          16,
        ), { h: 520 }),
    ),
  ],
};
