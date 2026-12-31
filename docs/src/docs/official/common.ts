/** Pieces of apps that appear in several figures. */
import { G, type Html, type NavItem, appBar, back, box, btn, burger, card, check, chip, col, face, fav, grow, ib, icon, li, list, lorem, map, menu, more, mute, panel, phone, pic, playRing, row, seg, stars, tone, tr, tx, uid, when } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';

/** Dish with its price and whatever closes the card. */
export const dish = (actions: Html, o: { w?: number; photo?: number } = {}): Html =>
  `<div class="of-panel" style="align-self: flex-start; inline-size: ${o.w ?? 340}px; padding: 0; gap: 0; border-radius: 0 0 20px 20px; border-block-start: 0">${pic('artisanBread', { h: o.photo ?? 92, r: 0 })}<div class="of-col" style="gap: 10px; padding: 14px 18px 16px">${row([tx('headline-small', tr('Pan de masa madre', 'Sourdough loaf')), grow, tx('title-medium', tr('7,95 €', '$7.95'))])}${mute('body-medium', tr('Horneado cada mañana con harina de trigo y centeno. Es lo más pedido de la carta.', 'Baked every morning with wheat and rye flour. The most ordered item on the menu.'))}${row([actions], 8)}</div></div>`;

export const bin = (o = {}): Html => ib(tr('Eliminar', 'Delete'), G.delete, { v: 'tonal', ...o });

export type Song = readonly [title: string, artist: string, photo: PhotoMediaKey, time: string];
export const SONGS: readonly Song[] = [
  ['Shadow twin', 'Sole R. Rey', 'vinylTurntable', '3:22'],
  ['Long Walk', 'L.R. Coleman', 'desertDunes', '4:38'],
  ['Tide', 'Lonely Hunter', 'oceanWaves', '2:47'],
  ['Play it as it lays', 'Nora Vidal', 'concertStage', '3:05'],
];
export const song = ([title, artist, photo, time]: Song, o: { end?: Html; size?: number } = {}): Html =>
  li(title, { lead: pic(photo, { w: o.size ?? 56, h: o.size ?? 56, r: 8 }), sup: artist, meta: time, end: o.end ?? playRing() });
export const songs = (n = 2, from = 0): Html => list(SONGS.slice(from, from + n).map((s) => song(s)), { seg: true });

/** Total line of an order. */
export const totals = (rows: readonly (readonly [string, string])[]): Html =>
  col(rows.map(([a, b], i) => row(i === rows.length - 1 ? [tx('title-large', a), grow, tx('title-large', b)] : [mute('body-small', a), grow, mute('body-small', b)])), 4);

export interface Mail {
  readonly who: string;
  readonly face: 1 | 2 | string;
  readonly subject: string;
  readonly text: string;
  readonly when: string;
}
export const mails = (): readonly Mail[] => [
  { who: 'Alejandro Ortega', face: 1, subject: tr('Entradas para el concierto', 'Pre-sale concert tickets'), text: tr('Acabo de ver que hay un par de conciertos buenos', 'I just saw there are a couple of good shows lined up'), when: tr('2 min', '2 min') },
  { who: 'Sofia Sacchi', face: 2, subject: 'Bonjour de Paris', text: tr('¿Te acuerdas de aquella cafetería a la que fuimos?', 'Do you remember that cafe we went to a few years ago?'), when: tr('1 h', '1 h') },
  { who: 'Carmen Villanueva', face: 'C', subject: 'Graduación de Inés', text: tr('Hola, hija, aquí tienes unas fotos preciosas', 'Hola hija mía, aquí tienes unas fotos'), when: tr('Ayer', 'Yesterday') },
  { who: 'Ping, Haneul', face: 'P', subject: tr('Resumen del trimestre', 'Q3 performance summary'), text: tr('Hablaremos de los resultados de ventas', 'We will discuss our sales performance'), when: tr('Ayer', 'Yesterday') },
  { who: 'Renée Claes', face: 'R', subject: tr('Clase de cerámica', 'Pottery class'), text: tr('¿Quedamos el jueves a las siete?', 'Shall we meet on Thursday at seven?'), when: tr('Lun', 'Mon') },
];
export const mailRow = (m: Mail, o: { on?: boolean; end?: Html } = {}): Html =>
  li(m.who, { lead: face(m.face, 40), sup: `<strong style="color: var(--mn-color-on-surface); font-weight: 500">${m.subject}</strong><br>${m.text}`, meta: o.end ? undefined : m.when, end: o.end, ...(o.on === undefined ? {} : { on: o.on }) });
export const inbox = (n = 3, from = 0): Html => list(mails().slice(from, from + n).map((m) => mailRow(m)), { a: 'data-of-clip' });

export const mailNav = (o: { mail?: string; chat?: string; rooms?: string | true; meet?: string } = {}): readonly NavItem[] => [
  [tr('Correo', 'Mail'), G.mail, o.mail],
  ['Chat', G.chat, o.chat],
  [tr('Salas', 'Rooms'), G.group, o.rooms],
  ['Meet', G.videocam, o.meet],
];

/** Message open in a mail app. */
export const letter = (o: { photo?: PhotoMediaKey; who?: string; lines?: number } = {}): Html =>
  box(
    row([face('R', 36), col([tx('title-small', o.who ?? 'Renée Claes'), mute('body-small', tr('hace 10 min', '10 min ago'))], 0), grow, ib(tr('Destacar', 'Star'), G.star, { line: true, on: false })], 12) +
      tx('body-medium', tr('¡Es increíble!', 'amazing!!!!!')) +
      tx('body-medium', tr('¿Te acerco al refugio?', 'do you need a ride to the shelter?')) +
      (o.photo ? pic(o.photo, { h: 96, r: 12 }) : '') +
      (o.lines ? lorem(o.lines) : ''),
    'display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 20px; background: var(--mn-color-surface-container)',
  );

/** Product with its price and sizes. */
export const priceRow = (name: string, price: string): Html => row([tx('body-large', name), grow, mute('body-large', price)], 8, 'padding-block: 10px; border-block-end: 1px solid var(--mn-color-outline-variant)');

export const barIcons = (...names: ('search' | 'more' | 'attach' | 'calendar' | 'share' | 'fav')[]): Html[] =>
  names.map((name) =>
    name === 'more'
      ? more()
      : name === 'search'
        ? ib(tr('Buscar', 'Search'), G.search)
        : name === 'attach'
          ? ib(tr('Adjuntar', 'Attach'), G.attach)
          : name === 'calendar'
            ? ib(tr('Calendario', 'Calendar'), G.calendar)
            : name === 'share'
              ? ib(tr('Compartir', 'Share'), G.share)
              : ib(tr('Favorito', 'Favorite'), G.favorite, { on: false, line: true }),
  );
export { back, burger, btn, icon };

export interface Place {
  readonly name: string;
  readonly rate: number;
  readonly meta: string;
  readonly text: string;
  readonly photo: PhotoMediaKey;
}
export const places = (): readonly Place[] => [
  { name: 'Golden Pear', rate: 4.5, meta: tr('China · $$ · a 1,2 km', 'Chinese · $$ · 1.2 miles away'), text: tr('Cocina de Sichuan en un sitio acogedor', 'Contemporary Szechuan in a cozy setting'), photo: 'ceramicMug' },
  { name: 'Terracotta', rate: 4, meta: tr('Americana · $$ · a 2,3 km', 'American · $$ · 2.3 miles away'), text: tr('Del huerto a la mesa, con aire sureño', 'Farm-to-table fare with a Southern twist'), photo: 'artisanBread' },
  { name: 'Kantinen', rate: 4, meta: tr('Noruega · $ · a 0,8 km', 'Norwegian · $ · 0.8 miles away'), text: tr('Clásicos de Noruega en un local luminoso', 'Favorites from Norway in an airy space'), photo: 'matchaCeremonial' },
  { name: 'Alba', rate: 5, meta: tr('Café · $ · a 0,3 km', 'Coffee · $ · 0.3 miles away'), text: tr('Café de filtro y bollería del día', 'Filter coffee and pastries of the day'), photo: 'coffeePour' },
];
export const placeRow = (p: Place, end: Html = '', size = 56): Html =>
  row([pic(p.photo, { w: size, h: size, r: 10 }), col([row([tx('title-medium', p.name), stars(p.rate, 14)], 8), mute('body-small', p.meta), mute('body-small', p.text)], 1, 'flex: 1'), end], 12);
export const placeFav = (on = false): Html => fav(on, { s: 'xs' });

/** Podcast or album as shown in a downloads list. */
export const downloads = (n = 2): Html =>
  list(
    ([['21st Century Strangers', '68 MB', 'modernPavilion'], ['New Name', '72 MB', 'botanicalStudio'], ['Tide', '54 MB', 'oceanWaves']] as const).slice(0, n).map(([name, size, photo]) => li(name, { lead: pic(photo, { w: 56, h: 56, r: 8 }), sup: size, end: playRing() })),
    { seg: true },
  );
/** Row with a title and the price range that filters use. */
export const callTools = (o: { extra?: boolean; size?: 'xs' | 's' | 'm'; mic?: boolean } = {}): Html[] => {
  const s = o.size ?? 's';
  const lilac = tone('primary');
  return [
    ib(tr('Micrófono', 'Microphone'), G.mic, { v: 'tonal', s, style: o.mic ? undefined : lilac, ...(o.mic ? { on: true } : { on: false }) }),
    ib(tr('Cámara', 'Camera'), G.videocam, { v: 'tonal', s, style: lilac }),
    ib(tr('Reaccionar', 'React'), G.mood, { v: 'tonal', s, style: lilac }),
    ib(tr('Levantar la mano', 'Raise hand'), G.hand, { v: 'tonal', s, style: lilac }),
    ...(o.extra ? [ib(tr('Compartir pantalla', 'Share screen'), G.desktop, { v: 'tonal', s, style: lilac }), ib('Chat', G.chat, { v: 'tonal', s, style: lilac })] : [more({ v: 'tonal', s, w: 'narrow', style: lilac })]),
    ib(tr('Colgar', 'End call'), G.callEnd, { v: 'tonal', s, w: 'wide', style: tone('tertiary') }),
  ];
};

/** Paragraphs of a real text, for screens people read. */
export const story = (n = 2, o: { title?: boolean } = {}): Html =>
  (o.title ? tx('headline-small', 'Pesto') : '') +
  [
    tr('El pesto alla genovese nació en Génova, la capital de Liguria. Lleva piñones, albahaca, sal, ajo machacado y un queso curado, como el parmesano o el pecorino. Todo se mezcla con aceite de oliva.', 'Pesto alla genovese is a sauce which originated in Genoa, the capital city of Liguria, Italy. It has European pine nuts, basil, salt, crushed garlic and hard cheese such as Parmigiano-Reggiano or Pecorino Sardo. These are blended with olive oil.'),
    tr('Se cree que tiene dos antepasados que vienen de la antigua Roma. Uno era el moretum, una pasta verde de ajo, sal, queso, hierbas, aceite y vinagre.', 'Pesto is thought to have two predecessors in ancient times, going back as far as the Roman age. One was moretum, a green paste made by crushing garlic, salt, cheese, herbs, olive oil and vinegar.'),
    tr('En la Edad Media se hizo popular la agliata, un puré de ajo y nueces. El ajo era básico en la mesa de los ligures, sobre todo en la de la gente del mar.', 'During the Middle Ages, a popular sauce in Genoese cuisine was agliata, a mash of garlic and walnuts. Garlic was a staple of Ligurian cooking, especially for seafarers.'),
    tr('La albahaca, ingrediente principal del pesto de hoy, llegó más tarde. Hay quien dice que vino de la India.', 'The introduction of basil, the main ingredient of modern pesto, came later. Some say it first came from India.'),
    tr('Hoy se prepara en casa en diez minutos: un mortero, buen aceite y un poco de paciencia.', 'Today it takes ten minutes at home: a mortar, good oil and a little patience.'),
  ]
    .slice(0, n)
    .map((text) => tx('body-large', text))
    .join('');

/** Checklist rows. */
export const tasks = (items: readonly string[], on: readonly number[] = []): Html => list(items.map((text, i) => check(text, on.includes(i), { cls: 'mn-list-item', wrap: 'style="min-block-size: 64px"' })), { seg: true });
export const tasksNav = (): readonly NavItem[] => [[tr('Tareas', 'Tasks'), G.check], [tr('Notas', 'Notes'), G.sticky], [tr('Ajustes', 'Settings'), G.settings]];

/** Wall of photos: rows of [photo, flex, shape?]. */
export const wall = (rows: readonly (readonly (readonly [photo: PhotoMediaKey, flex: number, round?: boolean, grey?: boolean])[])[], h = 120): Html =>
  col(rows.map((items) => row(items.map(([photo, flex, round, grey]) => pic(photo, { w: 'auto', h, r: round ? '50%' : 4, style: `flex: ${flex} 1 0${grey ? '; filter: grayscale(1)' : ''}` })), 4)), 4);
export const gallery = (h = 120): Html =>
  wall([[['portraitStudio2', 1, true, true], ['coastalSunset', 1]], [['coffeePour', 1]], [['forestTrail', 1], ['portraitStudio1', 1, true]]], h);

/** Folder list with dates. */
export const files = (n = 5, o: { date?: boolean } = {}): Html =>
  ([[tr('Recetas', 'Recipes'), 30], [tr('Viajes', 'Trips'), 12], [tr('Música', 'Music'), 16], [tr('Voluntariado', 'Volunteering'), 1], [tr('Trabajo', 'Work'), 22], [tr('Escaneos', 'Scans'), 8], [tr('Facturas', 'Invoices'), 19]] as const)
    .slice(0, n)
    .map(([name, day]) => row([icon(G.folder, 22), tx('body-large', name), grow, o.date === false ? '' : mute('body-small', `${day} ${tr('ago', 'Aug')}`)], 14, 'padding: 12px 4px; border-block-end: 1px solid var(--mn-color-outline-variant)'))
    .join('');

/** Chip that opens a menu under it. */
export const chipMenu = (label: string, items: Parameters<typeof menu>[0], o: { name?: string; on?: boolean; open?: boolean; shows?: boolean; w?: number; i?: string } = {}) => {
  const name = o.name ?? uid('menu');
  return `<span style="position: relative; display: inline-flex">${chip(o.shows ? `<span data-of-shows="${name}">${label}</span>` : label, { i: o.i ?? (o.on ? G.check : undefined), end: G.chevronDown, a: `${o.on ? 'aria-pressed="true" ' : ''}data-of-open="${name}" aria-haspopup="menu" aria-expanded="${Boolean(o.open)}"` })}${menu(items, { w: o.w ?? 170, panel: name, hidden: !o.open, style: 'position: absolute; z-index: 5; inset-block-start: calc(100% + 4px); inset-inline-start: 0' })}</span>`;
};
export const sports = (on: number) => ([[tr('Correr', 'Running'), G.run], [tr('Caminar', 'Walking'), G.walk], [tr('Senderismo', 'Hiking'), G.explore], [tr('Bici', 'Cycling'), G.bike]] as const).map(([t, i], n) => ({ t, i, on: n === on, one: true }));
export const mapPage = (barTitle: string, items: readonly string[], o: Parameters<typeof phone>[1] & { close?: boolean } = {}) =>
  phone(map('100%', [[56, 66], [30, 40]]), { at: 'top', w: 400, pad: '0', ...o, top: appBar(barTitle, { center: true, lead: o.close ? ib(tr('Cerrar', 'Close'), G.close) : back(), end: barIcons(o.close ? 'more' : 'search') }) + box(row(items, 8), 'position: relative; z-index: 2; padding: 4px 14px 12px') });
