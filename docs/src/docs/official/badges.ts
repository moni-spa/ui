import { inbox, mailNav } from './common.ts';
import { G, type NavItem, appBar, badge, badged, box, card, col, cover, drawer, fab, fav, grow, icon, mute, nav, phone, pic, rail, row, tabs, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const mailBar = (on = 1, o = {}) => nav(mailNav({ mail: '999+', chat: '10', rooms: true, meet: '3' }), on, o);
const corner = (items: readonly NavItem[], on: number, body = '', bg?: string) => phone(body, { w: 400, pad: body ? '14px 14px 0' : '0', dock: nav(items, on), ...(bg ? { bg } : {}) });
const photosNav = (badges: readonly [string | true, string | true, string | true] = ['1', true, '1'], o = {}) => nav([[tr('Fotos', 'Photos'), G.image, badges[0]], [tr('Álbumes', 'Albums'), G.layers, badges[1]], [tr('Recientes', 'Recent'), G.schedule, badges[2]]], 0, o);
const garden = (dock: string) => phone(row([pic('forestTrail', { w: 'auto', h: 110, r: '0 0 16px 16px', style: 'flex: 2' }), pic('portraitStudio1', { w: 'auto', h: 110, r: '0 0 16px 16px', style: 'flex: 1' })], 8) + pic('botanicalStudio', { h: 110, r: '110px 110px 0 0' }), { w: 400, pad: '0 12px', gap: 8, dock });
const libraryRail = (badges: readonly [string, string, string, string], wild = false) => {
  const html = rail(
    [[tr('Archivos', 'All files'), G.folder, badges[0] || undefined], [tr('Recientes', 'Recent'), G.schedule, wild ? true : undefined], [tr('Imágenes', 'Images'), G.image, badges[2] || undefined], [tr('Biblioteca', 'Library'), G.music, badges[3] || undefined]].map((item) => (item[2] === undefined ? [item[0], item[1]] : item)) as unknown as readonly NavItem[],
    1,
    { a: 'data-mn-centered' },
  );
  return html;
};
const railed = (side: string, extra = '') => phone(tx('label-large', tr('Agosto de 2026', 'August 2026')) + pic('ceramicVases', { h: 170, r: 14 }) + pic('botanicalStudio', { h: 120, r: 14 }) + extra, { at: 'mid', w: 400, side, pad: '10px 10px 0 4px' });
const favTab = (label: string, mark: string) => `<div style="zoom: calc(1.9 * var(--of-fit, 1))">${box(`<button type="button" class="mn-tab" aria-selected="true">${label}${mark}</button>`, '', `class="mn-tabs" data-mn-variant="secondary" aria-label="${tr('Favoritos', 'Favorites')}"`)}</div>`;

export const badges: OfficialGuide = {
  slug: 'badges',
  cover: () => cover('communication', phone(inbox(3), { w: 400, pad: '4px', float: fab(tr('Redactar', 'Compose'), G.edit, { s: 'm' }), dock: mailBar(0) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(55, 'Avisan de novedades y mensajes sin leer en un destino.', 'They show notifications and counts on a navigation item.', () => box(mailBar(0), 'inline-size: min(100% - 40px, 420px); align-self: center'), { bg: 'dots', h: 220 }),
      fig(56, 'Al entrar en la sección, la insignia se va. Pulsa una.', 'The badge goes away once you open the section. Tap one.', () => phone(inbox(3), { w: 400, pad: '4px', float: fab(tr('Redactar', 'Compose'), G.edit, { s: 'm' }), dock: mailBar(1) })),
      fig(57, 'La pequeña solo dice que hay algo nuevo.', 'A small badge just says there’s something new.', () => corner([[tr('Inicio', 'Home'), G.home], [tr('Mis sitios', 'My places'), G.map, true], [tr('Explorar', 'Explore'), G.explore]], 1), { wide: false }),
      fig(58, 'La grande dice cuánto.', 'A large badge says how much.', () => corner([[tr('Archivos', 'Files'), G.folder, '999+'], [tr('Recientes', 'Recent'), G.schedule], [tr('Favoritos', 'Favorites'), G.favorite]], 0), { wide: false }),
      fig(59, 'En la barra de navegación, desaparece al elegir el destino.', 'In navigation bars, hide the badge once the destination has been selected.', () =>
        phone(row([col([tx('headline-medium', tr('19 oct<br>– 23 oct', '19 Oct<br>– 23 Oct')), mute('body-small', tr('2 vuelos · Mañana, 24 h 30 min', '2 flights · Tomorrow, 24h 30m'))], 14, 'flex: 1'), card(row([col([mute('body-small', 'Johannesburgo'), tx('headline-small', 'JNB'), icon(G.arrowForward, 20), mute('body-small', 'Calgary'), tx('headline-small', 'YYC')], 4), grow, col([mute('body-small', '16:30'), box('', 'block-size: 60px'), mute('body-small', '18:30')], 8)], 8), { v: 'filled', style: 'flex: 1; padding: 14px' })], 16, 'align-items: flex-start'), { w: 440, dock: nav([[tr('Vuelos', 'Flights'), G.flight, true], [tr('Hoteles', 'Hotels'), G.bed], [tr('Eventos', 'Events'), G.calendar, '10']], 0) }), { dark: true }),
    ),
    part(
      'Contenedor',
      'Container',
      fig(61, 'La forma sola ya indica un cambio.', 'The small badge uses only shape to show a change.', () => corner([[tr('Inicio', 'Home'), G.home], [tr('Música', 'Music'), G.music, true], [tr('Explorar', 'Explore'), G.explore]], 1, pic('vinylTurntable', { h: 190, r: 0 })), { wide: false }),
      fig(62, 'Con número, da la cantidad.', 'With a number, it gives the quantity.', () => corner([[tr('Inicio', 'Home'), G.home], [tr('Música', 'Music'), G.music, '10'], [tr('Explorar', 'Explore'), G.explore]], 0, tx('title-medium', tr('Para Lee', 'Made for Lee')) + row([pic('desertDunes', { w: 'auto', h: 150, r: 8, style: 'flex: 1' }), pic('portraitStudio1', { w: 'auto', h: 150, r: 8, style: 'flex: 1' })], 10)), { wide: false }),
      yes(63, 'De derecha a izquierda, cambia de lado.', 'Change the position for right-to-left languages.', () => phone(box('', 'block-size: 100%'), { at: 'mid', w: 380, side: rail([['כל הקבצים', G.folder], ['אחרונים', G.schedule, true], ['תמונות', G.image, '3'], ['ספרייה', G.music]], 1, { style: 'justify-content: center' }) }), { rtl: true, h: 330 }),
      no(64, 'No la muevas de su sitio ni la pongas sobre el icono.', 'Don’t change its position or place it over the icon.', () => phone('', { at: 'mid', w: 380, a: 'data-of-astray', side: rail([[tr('Archivos', 'All files'), G.folder], [tr('Recientes', 'Recent'), G.schedule, true], [tr('Imágenes', 'Images'), G.image, '3'], [tr('Biblioteca', 'Library'), G.music, '999+']], 1, { style: 'justify-content: center' }) }), { h: 330 }),
      yes(65, 'Usa el color de siempre.', 'Use the default badge colour.', () => garden(photosNav())),
      no(66, 'Evita colores propios. Si no hay más remedio, contraste de 3:1.', 'Avoid custom colours. If you need them, keep a 3:1 contrast.', () => garden(photosNav(['1', true, '1'], { a: 'data-of-tinted' }))),
    ),
    part(
      'Texto',
      'Label text',
      fig(67, 'De uno a cuatro caracteres, contando el signo.', 'One to four characters, including the plus sign.', () => box(nav([[tr('Favoritos', 'Favorite'), G.star, '3'], [tr('Recientes', 'Recent'), G.schedule, '10'], [tr('Contactos', 'Contacts'), G.person, '99+'], [tr('Buzón', 'Voicemail'), G.mic, '999+']], -1), 'inline-size: min(100% - 40px, 460px); align-self: center'), { bg: 'dots', h: 220 }),
      yes(68, 'Recorta los números largos.', 'Truncate badge labels as needed.', () => railed(libraryRail(['999+', '', '', '123+'])), { h: 330 }),
      no(69, 'No dejes que se corte ni que choque con otra cosa.', 'Don’t let it get cut off or collide with another element.', () => railed(box(libraryRail(['99999+', '', '', '12345+']), 'inline-size: 78px; overflow: hidden; display: flex')), { h: 330 }),
    ),
    part(
      'Ubicación',
      'Placement',
      yes(70, 'Con sitio de sobra, usa la grande.', 'With room to spare, use a large badge.', () => phone('', { at: 'top', w: 400, bg: 'color-mix(in srgb, var(--mn-color-surface) 70%, #000)', status: false, side: drawer([[tr('Fotos', 'Photos'), G.image, badge('999+', { pos: false })], [tr('Tipografías', 'Fonts'), G.type], [tr('Documentos', 'Documents'), G.doc], [tr('Papelera', 'Delete'), G.delete]], 0, { title: tr('Archivos', 'Files'), w: 240, style: 'block-size: 100%; border-radius: 0' }) }), { h: 360 }),
      care(71, 'Con poco sitio, la pequeña: no llega al borde de la pantalla.', 'When space is tight, the small one: it won’t run into the edge.', () => phone(row([pic('portraitStudio1', { w: 'auto', h: 120, r: 14, style: 'flex: 1' }), pic('portraitStudio2', { w: 'auto', h: 120, r: 14, style: 'flex: 1' })], 8), { at: 'top', w: 400, top: appBar(tr('Mi colección', 'My collection'), { v: 'medium', end: [fav(), `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-label="${tr('Carpeta, con novedades', 'Folder, new items')}">${badged(icon(G.folder, 24))}</button>`] }) })),
      yes(72, 'Si después del icono hay texto, ponla al final.', 'When the icon is followed by text, place it at the trailing edge.', () => favTab(`${icon(G.favorite, 24)}<span>${tr('Favoritos', 'Favorites')}</span>`, badge('84', { pos: false })), { bg: 'plain', h: 240 }),
      no(73, 'No la pongas donde tape el texto.', 'Avoid placing it where it overlaps the text.', () => favTab(`<span class="mn-badge-anchor">${icon(G.favorite, 24)}${badge('84')}</span><span>${tr('Favoritos', 'Favorites')}</span>`, ''), { bg: 'plain', h: 240 }),
    ),
  ],
};
