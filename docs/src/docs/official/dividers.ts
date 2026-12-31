import { barIcons, mails } from './common.ts';
import { G, appBar, box, btn, burger, card, chip, chips, col, cover, divider, face, grow, ib, li, list, mute, phone, pic, row, thumb, tr, tx } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, care, part, type OfficialGuide } from './types.ts';

const inset = () => divider('72px');
const news = () => mails().map((m) => li(m.subject, { lead: face(m.face, 40), sup: `${m.who} – ${m.text}` }));
const inboxBar = () => appBar(tr('Recibidos', 'Inbox'), { lead: burger(), end: barIcons('search', 'more'), style: 'background: var(--mn-color-surface-container)' });
const plain = (rows: readonly string[], line: string) => list([rows.join(line)], { a: 'data-of-clip' });
const today = () => tx('title-large', tr('Hoy', 'Today'), 'padding: 14px 16px 6px');
const about = () => tx('body-medium', tr('Plantas raras y exóticas elegidas a mano, en macetas de cerámica artesanal. Elige suculentas, cactus o una mezcla.', 'Hand selected from a variety of rare and exotic desert plants presented in a locally crafted ceramics. Choose your preference between succulent or cacti only or a combination arrangement of both.'));
const pickChips = (title: string, options: readonly string[]) => tx('title-small', title) + `<div class="of-chips" data-of-one>${options.map((o, i) => chip(o, { a: `aria-pressed="${i === 1}"` })).join('')}</div>`;
const shows = (): readonly (readonly [string, string, string, PhotoMediaKey])[] => [[tr('Un año en Ecuador', 'A Year in Ecuador'), tr('10 episodios', '10 episodes'), '57 min', 'alpineCamp'], ['Wizards & Winona', tr('56 episodios', '56 episodes'), '46 min', 'coastalSunset'], [tr('Historias de canciones', 'Song Histories'), tr('38 episodios', '38 episodes'), '46 min', 'vinylTurntable'], [tr('El desglose', 'The Breakdown'), tr('58 episodios', '58 episodes'), '73 min', 'concertStage'], [tr('Miradas', 'Approaches'), tr('10 episodios', '10 episodes'), '68 min', 'modernPavilion']];
const show = ([a, b, c, p]: ReturnType<typeof shows>[number]) => li(a, { lead: pic(p, { w: 84, h: 44, r: 14 }), sup: b, meta: c });
const person = (name: string, who: string, f: 1 | 2 | string) => li(name, { lead: face(f, 40), sup: who, end: ib(tr('Información', 'Info'), G.info, { s: 'xs', line: true }) });

export const dividers: OfficialGuide = {
  slug: 'accordion-divider',
  cover: () => cover('containment', phone(today() + plain(news(), inset()), { at: 'top', w: 400, pad: '0', gap: 0, top: inboxBar() })),
  sections: [
    part(
      'Divisor',
      'Divider',
      fig(677, 'De lado a lado: separa grupos.', 'Full-width dividers separate larger sections.', () => phone(today() + plain(mails().map((m) => li(m.subject, { sup: m.text })), divider()), { at: 'top', w: 380, pad: '0', gap: 0, top: inboxBar() }), { h: 360, wide: false }),
      fig(679, 'Con sangría: separa cosas relacionadas.', 'Inset dividers separate related content.', () => phone(plain((['Glass & Grace', 'The Fortnightly', 'Song Histories', 'The Breakdown'] as const).map((t, i) => li(t, { lead: thumb((['oceanWaves', 'ceramicVases', 'portraitStudio1', 'vinylTurntable'] as const)[i]!, 48, 24), sup: [tr('Así se hizo «Eye»', 'Sound Check: Making of Eye …'), tr('¿Qué botones pulsan?', 'What Buttons Are They Pushing …'), tr('Entrevista de la semana', 'Interview of the week'), tr('Cinta a cinta', 'Tape by tape')][i] })), divider('16px')), { at: 'mid', w: 380, pad: '0', gap: 0, top: appBar(tr('Lista', 'Playlist'), { lead: ib(tr('Música', 'Music'), G.music), style: 'background: var(--mn-color-surface-container)' }) }), { h: 360, wide: false }),
    ),
    part(
      'De lado a lado',
      'Full-width dividers',
      yes(682, 'Para separar la parte con acciones del resto, como en una tarjeta.', 'Use them to separate interactive and non-interactive areas, such as in a card.', () => card(row([thumb('botanicalStudio', 80, 16), col([tx('title-large', 'The fortnightly'), mute('body-medium', tr('Cultivar con menos agua: lecciones de cuatro generaciones', 'How to farm with less water: lessons from a fourth-generation farmer'))], 4)], 16, 'padding: 16px') + divider() + box(btn(tr('Leer más', 'Read more'), { v: 'text' }), 'padding: 6px 4px'), { style: 'padding: 0; inline-size: 340px; max-inline-size: calc(100% - 32px)' }), { bg: 'dots', h: 300 }),
      care(683, 'Pocos: demasiadas líneas cargan la pantalla.', 'Use them sparingly: too many lines look cluttered.', () => phone(tx('title-large', tr('Tu pedido', 'Your order'), 'padding: 16px') + divider() + li(tr('Suculentas', 'Succulents'), { lead: thumb('botanicalStudio'), sup: tr('Vivero', 'Nursery'), still: true }) + divider() + li(tr('Regadera', 'Watering can'), { lead: thumb('ceramicMug'), sup: tr('Mediana, de latón', 'Medium, brass finish'), still: true }) + divider() + row([col([tx('body-large', 'Subtotal'), mute('body-small', tr('con impuestos', 'incl tax'))], 0), grow, tx('title-medium', tr('49 €', '$49'))], 8, 'padding: 14px 16px') + divider(), { at: 'mid', w: 380, pad: '0', gap: 0 }), { h: 300 }),
    ),
    part(
      'Con sangría',
      'Inset dividers',
      fig(684, 'Alineado con el contenido que separa.', 'Aligned with the content it separates.', () => phone(row([pic('botanicalStudio', { w: 220, h: 360, r: 0 }), col([about(), divider(), pickChips(tr('Elige el tamaño', 'Select size'), [tr('Pequeño', 'Small'), tr('Mediano', 'Medium'), tr('Grande', 'Large')]), btn(tr('Añadir a la cesta', 'Add to cart'), { v: 'outlined', w: '100%' })], 14, 'flex: 1; padding: 16px 24px')], 0, 'align-items: flex-start'), { at: 'mid', w: 620, pad: '0' }), { h: 380 }),
      fig(685, 'Entre cosas de la misma lista.', 'Inset dividers in a list of related items.', () => phone(plain(shows().slice(2).map(show), divider('28px').replace('margin-inline-start: 28px', 'margin-inline: 28px')), { w: 400, pad: '0', gap: 0 }), { h: 320 }),
      fig(686, 'También entre un texto y sus opciones.', 'They can separate body text from selection chips.', () => phone(row([pic('ceramicVases', { w: 'auto', h: 130, r: 28, style: 'flex: 1' }), pic('botanicalStudio', { w: 48, h: 130, r: 28 })], 8) + about() + divider() + pickChips(tr('Elige el tipo', 'Select type'), [tr('Suculenta', 'Succulent'), 'Cactus', tr('Mezcla', 'Blend')]), { at: 'mid', w: 400, gap: 16 }), { h: 400 }),
    ),
    part(
      'Los dos en la misma pantalla',
      'Both on the same screen',
      yes(687, 'Combínalos para mostrar la jerarquía.', 'Combine both to reflect the hierarchy of information.', () => phone(plain([person('Oli Ortega', tr('compañero', 'they/them, coworker'), 'O'), person('Sofia Sacchi', tr('compañera', 'she/her, coworker'), 1)], inset()) + divider() + tx('title-large', tr('Familia', 'Family'), 'padding: 14px 16px 6px') + plain([person('Alejandro Ortega', tr('pareja', 'he/him, partner'), 2), person('Ines Villanueva', tr('hija', 'she/her, child'), 'I'), person('Marty Reyes', tr('primo', 'he/him, cousin'), 'M')], inset()), { at: 'mid', w: 400, pad: '0', gap: 0 }), { h: 420 }),
      yes(688, 'A veces no hace falta ninguna línea.', 'Content may not require a divider line.', () => phone(box(row([pic('vinylTurntable', { w: 160, h: 620, r: 0 }), list(shows().map(show), { style: 'flex: 1; min-inline-size: 0' })], 0, 'align-items: flex-start'), 'zoom: 0.74'), { at: 'mid', w: 480, pad: '0', gap: 0 }), { h: 420 }),
      fig(689, 'En pantallas grandes, también en vertical.', 'A vertical divider in a large screen.', () => phone(row([pic('vinylTurntable', { w: 'auto', h: 260, r: 28, style: 'flex: 1' }), pic('concertStage', { w: 48, h: 260, r: 28 }), '<hr class="mn-divider" data-mn-orientation="vertical" aria-hidden="true">', col([row([face(1, 36), tx('label-large', tr('por Selen Zeynep', 'by Selen Zeynep'))], 10), tx('title-medium', tr('¿Qué botones pulsan los artistas cuando actúan en directo?', 'What Buttons are Artists Pushing When They Perform Live')), mute('body-medium', tr('Se suele pensar que solo pulsan botones al azar, pero ¿es cierto? En los campeonatos se ve que hay mucha técnica detrás.', 'The general consensus is that artists using digital turntables are just pushing random buttons when they perform live. But is that true?')), row([btn(tr('Favorito', 'Favorite'), { v: 'outlined', s: 'xs', i: G.favorite, on: false }), btn(tr('Añadir', 'Add'), { v: 'tonal', s: 'xs', i: G.bullets })], 8)], 12, 'flex: 1')], 16, 'align-items: stretch'), { at: 'mid', w: 720, pad: '20px' }), { h: 300 }),
    ),
  ],
};
