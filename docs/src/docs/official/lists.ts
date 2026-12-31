import { SONGS, barIcons, mails } from './common.ts';
import { G, appBar, burger, check, col, cover, divider, duo, face, grow, ib, icon, li, list, more, mute, phone, pic, radio, row, say, seg, sw, tablet, thumb, tick, tone, tr, tx, uid, when } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type Row = readonly [title: string, text: string, date: string, photo: PhotoMediaKey];
const albums = (): readonly Row[] => [
  [tr('Festivales', 'Festivals'), tr('Comida, música, arte, tradición y cultura de fiestas de todo el mundo.', 'Food, music, arts, community, tradition, culture, and celebration – a collection of events around the world.'), tr('8 may', 'May 8'), 'concertStage'],
  [tr('Arte', 'Arts'), tr('Literatura, juegos, música y formas visuales: el arte que nos ha movido.', 'Literature, games, music, physical and visual forms – explore the art that has inspired and moved humanity.'), tr('7 may', 'May 7'), 'ceramicVases'],
  [tr('Familia y amigos', 'Family & friends'), tr('Los lazos que nos unen y nos hacen ser como somos.', 'The relationships that bring and bind us together and shape our world.'), tr('4 may', 'May 4'), 'portraitStudio1'],
  [tr('Naturaleza', 'Nature'), tr('El mundo que nos rodea, en fotos.', 'The world around us captured in pictures.'), tr('3 may', 'May 3'), 'forestTrail'],
  [tr('Podcasts', 'Podcast art'), tr('Portadas que suenan bien.', 'Covers that sound good.'), tr('1 may', 'May 1'), 'vinylTurntable'],
  [tr('Desayunos', 'Breakfasts'), tr('Mesas de fin de semana.', 'Weekend tables.'), tr('30 abr', 'Apr 30'), 'coffeePour'],
];
const albumRows = (n = 4, from = 0, size = 56) => albums().slice(from, from + n).map(([a, b, c, p]) => li(a, { lead: thumb(p, size), sup: b, meta: c }));
const clip = { a: 'data-of-clip' } as const;
/** Row that uncovers actions when it is dragged sideways. */
const swipe = (body: string, actions: string, open = false) =>
  `<div class="mn-swipe-reveal of-shrink"${open ? ' data-of-swiped' : ''} style="border-radius: 0; background: transparent; --mn-color-surface-container-low: var(--mn-color-surface)"><div class="mn-swipe-actions" data-mn-side="trailing" style="gap: 4px; padding: 6px 6px 6px 4px; align-items: center">${actions}</div><div class="mn-swipe-content">${body}</div></div>`;
const act = (label: string, path: string, solid = false) => ib(label, path, { v: solid ? 'filled' : 'tonal', w: 'narrow', s: 'm', line: !solid && path !== G.forward, style: 'min-inline-size: 42px; inline-size: 42px' });
const recipes = (): readonly (readonly [string, PhotoMediaKey])[] => [[tr('Pan recién hecho', 'Fresh baked breads'), 'artisanBread'], ['Tacos', 'matchaCeremonial'], [tr('Ensaladas', 'Salads'), 'botanicalStudio'], [tr('Cafés', 'Coffees'), 'coffeePour'], [tr('Vajilla', 'Tableware'), 'ceramicMug']];
const recipe = (i: number) => li(recipes()[i]![0], { lead: thumb(recipes()[i]![1], 56, 8), end: more({ s: 'xs' }) });
const samples = ['A', 'B', 'C', 'D'] as const;
const label = (i: number) => tr('Etiqueta', 'Label text') + (i ? ` ${i + 1}` : '');
const sample = (tone: 'primary' | 'tertiary', sup = '') => list(samples.map((s, i) => li(label(i), { lead: face(s, 40, tone), sup: sup || undefined })), { style: 'margin-inline: -8px' });
/** List on the bare stage. */
const loose = (rows: readonly string[], w = 340, o: Parameters<typeof list>[1] = {}) => list(rows, { seg: true, white: true, style: `inline-size: ${w}px; max-inline-size: calc(100% - 32px)`, ...o });
const pickRow = (text: string, on: boolean, control: 'check' | 'radio', name = '') => (control === 'check' ? check(text, on, { cls: 'mn-list-item' }) : radio(text, name, on, { cls: 'mn-list-item' }));
const endRow = (text: string, control: string) => li(text, { end: control });
const cart = (o: { middle?: boolean } = {}) =>
  phone(
    mute('body-large', tr('4 cosas en la cesta', '4 items in your cart')) +
      ([[tr('Taza', 'Mug'), 'ceramicMug', tr('9,50 €', '$9.50')], [tr('Jarrones', 'Vases'), 'ceramicVases', tr('7,50 €', '$7.50')], [tr('Té matcha', 'Matcha'), 'matchaCeremonial', tr('12 €', '$12')]] as const)
        .map(([name, photo, price]) => (o.middle ? row([col([tx('body-large', name), mute('body-medium', tr('Disponible', 'In stock'))], 0, 'flex: 1'), thumb(photo, 64), mute('body-medium', price, 'flex: 1; text-align: end')], 12, 'padding-block: 8px') : row([thumb(photo, 64), col([tx('body-large', name), mute('body-medium', tr('Disponible', 'In stock'))], 0), grow, mute('body-medium', price)], 16, 'padding-block: 8px')))
        .join(''),
    { at: 'top', w: 380, gap: 6, top: appBar(tr('Cesta', 'Cart'), { lead: burger() }) },
  );
const photosBar = () => appBar(tr('Fotos', 'Photos'), { lead: burger(), end: barIcons('search', 'more') });

export const lists: OfficialGuide = {
  slug: 'lists',
  cover: () =>
    cover(
      'containment',
      phone(
        list([recipe(0), swipe(recipe(1), act(tr('Destacar', 'Star'), G.star) + act(tr('Mover', 'Move'), G.forward) + act(tr('Editar', 'Edit'), G.edit, true), true), recipe(2), recipe(3), recipe(4)], { style: 'margin-block-start: -4px' }),
        { at: 'top', w: 400, pad: '0', top: appBar(tr('Recetas', 'Recipes'), { lead: burger(), end: [...barIcons('search'), ib(tr('Ajustes', 'Settings'), G.settings)] }) },
      ),
    ),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(693, 'La selección se ve más: color y esquinas.', 'Selection is easier to see: color and corners.', () => phone(tx('headline-small', tr('Mis tareas', 'My tasks')) + tx('label-large', tr('Fiesta', 'Party planning')) + list([tr('Enviar las invitaciones', 'Mail out invitations'), tr('Encargar un postre sin gluten para 12', 'Order a gluten free dessert for 12'), tr('Reservar el karaoke', 'Karaoke venue reservation'), tr('Hinchar los globos', 'Blow up balloons')].map((t, i) => pickRow(t, i === 0 || i === 2, 'check')), { seg: true, a: 'data-of-sel', style: '--mn-color-surface-container-low: var(--mn-color-surface)' }), { at: 'top', w: 420, gap: 14 }), { h: 380 }),
      fig(696, 'Caben muchas combinaciones de imágenes, iconos y textos.', 'Lists can include a range of layout combinations.', () =>
        col([
          loose([li(label(0), { lead: pic('mountainDawn', { w: 100, h: 56, r: 8 }), sup: tr('Texto de apoyo', 'Supporting text'), meta: '100+' })], 400),
          loose([li(label(0), { lead: icon(G.person, 24), sup: tr('Texto de apoyo', 'Supporting text'), end: ib(tr('Abrir', 'Open'), G.chevronRight, { s: 'xs' }) })], 400),
          loose([check(label(0), true, { bare: true })].map((c) => li(label(0), { lead: face('A', 40, 'primary'), sup: tr('Texto de apoyo', 'Supporting text'), end: c })), 400),
        ], 14, 'align-items: center; inline-size: 100%'), { h: 330 }),
      fig(697, 'Con una jerarquía clara se leen de un vistazo.', 'A clear visual hierarchy makes lists easy to scan.', () => loose((['circle', 'cookie-9', 'cookie-4'] as const).map((shape, i) => li(label(i), { lead: `<span class="mn-shape" data-mn-shape="${shape}" aria-hidden="true" style="--mn-shape-size: 44px; display: grid; place-items: center; flex-shrink: 0; font-weight: 700; ${tone((['tertiary', 'primary', 'secondary'] as const)[i]!)}">${samples[i]}</span>`, sup: tr('Texto de apoyo', 'Supporting text'), meta: ['100+', '78', '47'][i] })), 360), { h: 320 }),
      fig(698, 'Ordenan bien imágenes y textos para elegir.', 'An organized way to add imagery and text to a selection.', () => phone(tx('headline-small', tr('Elige colores', 'Color selection')) + list(([[tr('Lavanda', 'Periwinkle'), '#b69df8'], [tr('Malva', 'Mauve'), '#dfbcdf'], [tr('Ciruela', 'Plum'), '#6b3b63'], [tr('Coral', 'Coral'), '#ff8a7a']] as const).map(([name, color], i) => li(name, { lead: `<span aria-hidden="true" style="inline-size: 52px; block-size: 52px; border-radius: 10px; background: ${color}"></span>`, end: check(name, i === 0, { bare: true }) })), { seg: true, a: 'data-of-sel' }), { at: 'top', w: 420, gap: 16 }), { h: 380 }),
      fig(700, 'Una línea, dos o tres: el texto manda.', 'One, two, or three lines, depending on the text.', () =>
        duo(phone(sample('primary'), { at: 'top', w: 215, status: false }), duo(phone(sample('tertiary', tr('Texto de apoyo', 'Supporting text')), { at: 'top', w: 215, status: false }), phone(sample('primary', tr('Texto de apoyo que ocupa varias líneas', 'Supporting text that wraps to multiple lines')), { at: 'top', w: 215, status: false }), 12), 12), { h: 340 }),
    ),
    part(
      'Contenido',
      'Content',
      fig(702, 'Al arrastrarlo se levanta y toma color. Prueba a cambiar el orden.', 'It lifts and takes color while it’s dragged. Try changing the order.', () => phone(tx('display-small', tr('Favoritas', 'favorites'), 'color: light-dark(#d68fd6, #e2a9e0); font-weight: 700; text-align: center') + list(SONGS.map(([title, artist, photo], i) => li(title, { lead: thumb(photo), sup: artist, end: more({ s: 'xs' }), a: `tabindex="0" aria-label="${title}"${i === 1 ? ' data-mn-dragging' : ''}`, style: i === 1 ? 'translate: 14px -10px' : undefined })), { a: 'data-of-sort', style: 'margin-inline: -8px; --mn-color-tertiary-container: light-dark(#f9b9cf, #6b3350)' }), { at: 'mid', w: 360, gap: 12 }), { h: 420 }),
      fig(703, 'El texto de apoyo, de una a tres líneas.', 'Limit supporting text to one to three lines.', () => loose([li(tr('Arte', 'Art events'), { lead: thumb('ceramicVases'), sup: tr('Literatura, juegos, música y formas visuales: descubre el arte que nos mueve.', 'Literature, games, music, physical and visual forms – explore the art that’s around you.') })], 380), { h: 220 }),
      fig(704, 'El icono inicial va con el texto; el final dice su estado.', 'A leading icon relates to the label; a trailing icon shows status.', () => phone(list(([[tr('Ocio y espectáculos', 'Attractions & entertainment'), G.image, true], [tr('Restaurantes', 'Dining'), G.restaurant, false], [tr('Educación', 'Education'), G.book, false], [tr('Viajes', 'Travel'), G.flight, false]] as const).map(([t, g, pin]) => li(t, { lead: icon(g, 24), end: ib(tr('Fijar', 'Pin'), G.bookmark, { s: 'xs', on: pin, line: true }) })), { seg: true, white: true }), { at: 'top', w: 420, pad: '4px 10px', bg: 'var(--mn-color-surface-container)', top: appBar(tr('Temas', 'Topics'), { lead: burger(), end: barIcons('search', 'more'), style: 'background: transparent' }) }), { h: 330 }),
      yes(705, 'Las miniaturas, al principio de la fila.', 'Place thumbnails at the leading edge of a row.', () => cart(), { h: 380 }),
      care(706, 'En el centro cuestan más de recorrer.', 'In the center they make the list difficult to scan.', () => cart({ middle: true }), { h: 380 }),
      fig(707, 'Un avatar redondo para personas.', 'Use a circular avatar to represent a person.', () => phone(list((['Alejandro Ortega', 'Sofia Sacchi', 'Ana Russo', 'Carmen Villanueva'] as const).map((n, i) => li(n, { lead: face(i === 0 ? 2 : i === 1 ? 1 : n[0]!, 40, i === 2 ? 'primary' : 'tertiary') }))), { at: 'top', w: 400, pad: '0', top: appBar(tr('Contactos', 'Contacts'), { lead: burger(), end: barIcons('search', 'more') }) }), { h: 330 }),
      fig(709, 'Lo que más distingue, al principio; lo demás, al final.', 'The most distinguishing content goes first; the rest, last.', () => loose([li(tr('Entradas de concierto', 'Concert tickets'), { lead: face(2, 40), sup: tr('Acabo de ver que hay un par de conciertos buenos', 'I just saw there are a couple of good shows lined up'), meta: '15 min' })], 340, clip), { h: 260, wide: false }),
      fig(710, 'Al final, un precio, una cuenta o una fecha.', 'Use trailing text for a price, count, or date.', () => loose([li(tr('Entradas de concierto', 'Concert tickets'), { lead: thumb('concertStage'), sup: tr('Comida, música, arte y tradición', 'Food, music, arts, community'), meta: tr('17 nov', 'Nov 17') })], 340, clip), { h: 260, wide: false }),
      fig(711, 'También casillas, interruptores o botones de opción.', 'Also checkboxes, switches, or radio buttons.', () => {
        const name = uid('pick');
        const trio = (control: (i: number) => string) => phone(list([0, 1, 2].map((i) => endRow(`${tr('Fila', 'Item')} ${i + 1}`, control(i))), { seg: true, white: true, a: 'data-of-sel' }), { at: 'top', w: 215, pad: '6px', status: false, bg: 'var(--mn-color-surface-container)', top: '<span style="block-size: 20px"></span>' });
        const say = (i: number) => `${tr('Fila', 'Item')} ${i + 1}`;
        return duo(trio((i) => check(say(i), i === 1, { bare: true })), duo(trio((i) => sw(say(i), i === 1, { bare: true })), trio((i) => radio(say(i), name, i === 1, { bare: true })), 12), 12);
      }, { h: 300 }),
    ),
    part(
      'Separación y ancho',
      'Gaps and line length',
      yes(712, 'Huecos y fondo para agrupar una lista.', 'Use segmented gaps and filled items to define a group.', () => phone(tx('title-large', tr('Hoy', 'Today'), 'padding: 8px 8px 4px') + list(mails().slice(0, 4).map((m) => li(m.subject, { lead: face(m.face, 40), sup: m.text })), { seg: true, a: 'data-of-clip', style: '--mn-color-surface-container-low: var(--mn-color-surface-container)' }), { at: 'mid', w: 380, pad: '0 8px', top: appBar(tr('Recibidos', 'Inbox'), { lead: burger(), style: 'background: var(--mn-color-surface-container)' }) }), { h: 380 }),
      care(713, 'Los divisores, solo en listas sin fondo.', 'Limit the use of dividers to uncontained lists.', () => phone(['Atlanta', 'Johannesburgo', tr('Ciudad de México', 'Mexico City'), 'Milán', 'Winnipeg', 'Lima'].map((c) => li(c.replace('Johannesburgo', tr('Johannesburgo', 'Johannesburg')).replace('Milán', tr('Milán', 'Milan')))).join(divider()), { at: 'mid', w: 380, pad: '0', gap: 0, top: appBar(tr('Ciudades', 'Cities'), { style: 'background: var(--mn-color-surface-container)' }) }), { h: 380 }),
      yes(714, 'Ajusta los márgenes para que se lea cómodo.', 'Adjust margins for a comfortable line length.', () => tablet(list(albumRows(4)), { at: 'mid', w: 700, pad: '0 90px', top: appBar(tr('Fotos', 'Photos'), { lead: burger(), end: barIcons('search', 'more') }) }), { wide: true, h: 440 }),
      yes(715, 'O reparte la lista en columnas.', 'A multi-column layout can help break up content.', () => tablet(row([list(albumRows(3), { a: 'data-of-clip', style: 'flex: 1; min-inline-size: 0' }), list(albumRows(3, 3), { a: 'data-of-clip', style: 'flex: 1; min-inline-size: 0' })], 8), { at: 'top', w: 760, pad: '0', top: photosBar() }), { wide: true, h: 340 }),
      no(716, 'No dejes líneas tan largas en pantallas anchas.', 'Don’t scale the list without adjusting its line length.', () => tablet(list(albumRows(4)), { at: 'top', w: 760, pad: '0', top: photosBar() }), { wide: true, h: 340 }),
      fig(721, 'En pantallas grandes, lista y detalle a la vez.', 'On larger screens, a list-detail view can be more appropriate.', () => tablet(row([list(albumRows(4), { a: 'data-of-clip', style: 'flex: 1; min-inline-size: 0' }), col([pic('concertStage', { h: 220, r: 20 }), tx('title-medium', tr('Festivales', 'Festivals')), mute('body-medium', tr('Una colección de fiestas de todo el mundo.', 'A collection of events around the world.'))], 8, 'flex: 1.1; padding: 12px 16px; background: var(--mn-color-surface-container-low); border-radius: 24px 0 0 0')], 12, 'align-items: stretch'), { at: 'top', w: 740, pad: '0', top: appBar(tr('Fotos', 'Photos'), { lead: burger() }) }), { h: 440 }),
    ),
    part(
      'Tipos',
      'Types',
      fig(724, 'Elegir uno: botones de opción.', 'Single-select: use radio buttons.', () => { const name = uid('one'); return loose([0, 1, 2].map((i) => pickRow(`${tr('Fila', 'List item')} ${i + 1}`, i === 1, 'radio', name)), 340, { a: 'data-of-sel' }); }, { wide: false, h: 260, bg: 'deep' }),
      fig(725, 'Elegir varios: casillas o interruptores.', 'Multi-select: use checkboxes or switches.', () => loose([0, 1, 2].map((i) => pickRow(`${tr('Fila', 'List item')} ${i + 1}`, i > 0, 'check')), 340, { a: 'data-of-sel' }), { wide: false, h: 260, bg: 'deep' }),
      fig(726, 'Una sola acción en cada fila, como abrirla.', 'A single primary action, like navigation.', () => loose(albumRows(3), 380, clip), { h: 300, bg: 'deep' }),
      fig(727, 'Las acciones secundarias, al final.', 'Place secondary actions in the trailing position.', () => loose(SONGS.slice(0, 3).map(([t, a, p]) => li(t, { lead: thumb(p), sup: a, end: ib(tr('Guardar', 'Save'), G.bookmark, { s: 'xs', v: 'outlined', line: true, on: false }) + more({ s: 'xs' }) })), 400), { h: 320, bg: 'deep' }),
      fig(728, 'Sin acciones, si solo hay que leer.', 'Use non-interactive lists to make information easy to scan.', () => loose(([[tr('El primer ordenador (ENIAC)', 'The first computer (ENIAC)'), tr('14 feb 1946', 'Feb 14, 1946'), G.desktop], [tr('El Sputnik llega al espacio', 'Sputnik launched into space'), tr('4 oct 1957', 'Oct 4, 1957'), G.globe], [tr('El Apolo 11 aluniza', 'The Apollo 11 moon landing'), tr('20 jul 1969', 'Jul 20, 1969'), G.star]] as const).map(([t, m, g]) => li(t, { lead: icon(g, 24), meta: m, still: true })), 420), { h: 280, bg: 'deep' }),
      fig(730, 'Al deslizar una fila se archiva o salen más acciones.', 'When a list item is swiped, it can be archived or reveal more actions.', () => phone(list([swipe(recipe(0), act(tr('Compartir', 'Share'), G.share) + act(tr('Archivar', 'Archive'), G.archive, true), true), ...[1, 2, 3].map((i) => swipe(recipe(i), act(tr('Compartir', 'Share'), G.share) + act(tr('Archivar', 'Archive'), G.archive, true)))]), { at: 'top', w: 400, pad: '0', top: appBar(tr('Recetas', 'Recipes'), { end: barIcons('search', 'more') }) }), { h: 360 }),
      fig(731, 'Marca lo elegido con dos señales: color y una marca.', 'Use two visual cues to show an item is selected: a checkmark and color.', () => phone(list(([['Montreal', tr('La segunda más poblada', 'Second most populous city')], ['Vancouver', tr('La mayor de Columbia Británica', 'Major city in British Columbia')], ['Calgary', tr('Una ciudad de Alberta', 'A city in Alberta')], ['Winnipeg', tr('Capital de Manitoba', 'Capital of Manitoba')], ['Quebec', tr('Ciudad francófona', 'French speaking city')]] as const).map(([a, b], i) => li(a, { sup: b, on: i === 1 })), { pick: true, a: 'data-mn-check="start"', label: tr('Ciudades', 'Cities') }), { at: 'mid', w: 380, pad: '8px 10px' }), { h: 400 }),
    ),
  ],
};
